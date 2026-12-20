import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import webpush from "npm:web-push@3.6.7";
import { normalizeAlertPreferences, normalizeCalendarSettings, dueEvents } from "./calendar.ts";
const origin = "https://jeolgi-calendar.vercel.app";
const url = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
const db = createClient(url, serviceKey, {auth:{persistSession:false,autoRefreshToken:false}});
const devTable = "jeolgi_push_devices", deliveryTable="jeolgi_push_deliveries";
const cors = {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"content-type","Vary":"Origin","Cache-Control":"no-store"};
const json = (obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8"}});
const fail=(code,status=400)=>json({ok:false,code},status);
const check=(result)=>{if(result.error)throw new Error("database-operation");return result.data};
const b64=(s,n)=>typeof s==="string"&&new RegExp("^[A-Za-z0-9_-]{"+n+"}$").test(s);
function safeEndpoint(s){
  if(typeof s!=="string"||s.length>2048)return false;
  try {
    const u=new URL(s);
    const host=u.hostname;
    return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!u.hash&&u.pathname.length>1&&(
      host==="fcm.googleapis.com" || host==="android.googleapis.com" ||
      host==="updates.push.services.mozilla.com" || host==="push.services.mozilla.com" ||
      host==="web.push.apple.com" || host.endsWith(".web.push.apple.com") ||
      host.endsWith(".notify.windows.com")
    );
  }catch{return false}
}
async function hashToken(token) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token)))).map(b=>b.toString(16).padStart(2,"0")).join("");
}
function validIdentity(id,token){
  return typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)&&typeof token==="string"&&/^[0-9a-f]{64}$/.test(token);
}
async function keys(){
  let data=check(await db.rpc("jeolgi_push_get_keys"));
  if(!data){
    const newKeys=webpush.generateVAPIDKeys();
    data=check(await db.rpc("jeolgi_push_get_keys",{candidate_public:newKeys.publicKey,candidate_private:newKeys.privateKey}));
  }
  if(!data?.publicKey||!data?.privateKey)throw new Error("keys-unavailable");
  return data;
}
async function sendPush(device,payload,keyPair){
  if(!safeEndpoint(device.endpoint))return 400;
  const detail=webpush.generateRequestDetails({endpoint:device.endpoint,keys:{p256dh:device.p256dh,auth:device.auth_key}},JSON.stringify(payload),{
    TTL:600,urgency:"normal",vapidDetails:{subject:origin,publicKey:keyPair.publicKey,privateKey:keyPair.privateKey}
  });
  const headers=new Headers(detail.headers);
  headers.delete("content-length");
  const response=await fetch(detail.endpoint,{method:detail.method,headers,body:new Uint8Array(detail.body),redirect:"error",signal:AbortSignal.timeout(10000)});
  // Do not store or log push endpoint response bodies.
  try {await response.body?.cancel()} catch {}
  return response.status;
}
function anyEnabled(prefs){return ["season","daily","sunday","meeting","bulletin"].some(k=>prefs[k].enabled)}
async function dispatch(){
  const now=Date.now();
  const devices=check(await db.from(devTable).select("id,endpoint,p256dh,auth_key,preferences,calendar_settings,activated_at").eq("active",true).limit(500));
  if(!devices.length)return {sent:0,failed:0};
  let bulletins=[];
  if(devices.some(d=>d.preferences?.bulletin?.enabled===true)){
    bulletins=check(await db.from("bulletins").select("id,service_date,created_at").gte("created_at",new Date(now-600000).toISOString()).lte("created_at",new Date(now).toISOString()).limit(100));
  }
  const pending=[];
  for(const device of devices){
    if(!device.activated_at)continue;
    for(const event of dueEvents(device.preferences,device.calendar_settings||{},now,Date.parse(device.activated_at),bulletins)){
      pending.push({device,event});
    }
  }
  if(!pending.length)return {sent:0,failed:0};
  const keyPair=await keys();
  let sent=0,failed=0;
  // Claims are atomic. Ignore previously delivered events and do not resend an uncertain in-flight request.
  for(let i=0;i<pending.length && i<1500;i+=12) {
    await Promise.all(pending.slice(i,i+12).map(async ({device,event})=>{
      try {
        const claimed=check(await db.rpc("jeolgi_push_claim",{p_id:device.id,p_event_key:event.key,p_scheduled_at:event.scheduledAt}));
        if(!claimed)return;
        let code=0;
        try{code=await sendPush(device,{title:"은혜로운 기도원 · "+event.title,body:event.body,tag:"jeolgi-"+event.key,url:"/"},keyPair)}catch{}
        if(code===404||code===410){check(await db.from(devTable).delete().eq("id",device.id).eq("endpoint",device.endpoint));failed++;return}
        const ok=code>=200&&code<300;
        check(await db.from(deliveryTable).update({state:ok?"sent":"failed",updated_at:new Date().toISOString()}).eq("device_id",device.id).eq("event_key",event.key));
        if(ok)sent++;else failed++;
      }catch{failed++}
    }));
    if(Date.now()-now>45000)break;
  }
  return {sent,failed};
}
async function parseLimited(req){
  if(!req.body)throw new Error("bad-body");
  const reader=req.body.getReader();let length=0;const parts=[];
  try {
    while(true){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>20000){await reader.cancel();throw new Error("large-body")}parts.push(value)}
  }finally{reader.releaseLock()}
  const bytes=new Uint8Array(length);let pos=0;for(const part of parts){bytes.set(part,pos);pos+=part.length}
  const data=JSON.parse(new TextDecoder().decode(bytes));
  if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("bad-body");
  return data;
}
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return req.headers.get("origin")===origin?new Response(null,{status:204,headers:cors}):fail("ORIGIN",403);
  if(req.method!=="POST")return fail("METHOD",405);
  let body;try{body=await parseLimited(req)}catch{return fail("INVALID_BODY")}
  try{
    if(body.action==="dispatch"){
      const token=req.headers.get("x-jeolgi-dispatch")||"";
      if(!/^[0-9a-f]{64}$/.test(token)||!check(await db.rpc("jeolgi_push_dispatch_ok",{candidate:token})))return fail("UNAUTHORIZED",401);
      return json({ok:true,...await dispatch()});
    }
    if(req.headers.get("origin")!==origin)return fail("ORIGIN",403);
    if(body.action==="key"){const pair=await keys();return json({ok:true,publicKey:pair.publicKey})}
    if(!validIdentity(body.id,body.token))return fail("IDENTITY",401);
    const hash=await hashToken(body.token);
    const owner=()=>db.from(devTable).select("id,active,preferences,endpoint,p256dh,auth_key,last_test_at").eq("id",body.id).eq("token_hash",hash);
    if(body.action==="register"){
      const sub=body.subscription;
      const p=sub?.keys?.p256dh?.replace(/=+$/,""), au=sub?.keys?.auth?.replace(/=+$/,"");
      if(!safeEndpoint(sub?.endpoint)||!b64(p,87)||!b64(au,22))return fail("SUBSCRIPTION");
      const registered=check(await db.rpc("jeolgi_push_register",{p_id:body.id,p_token_hash:hash,p_endpoint:sub.endpoint,p_p256dh:p,p_auth:au}));
      if(registered!=="registered")return fail(registered==="limited"?"LIMIT":registered==="conflict"?"CONFLICT":"IDENTITY",registered==="limited"?429:409);
      return json({ok:true,registered:true});
    }
    if(body.action==="status"){
      const device=check(await owner().maybeSingle());
      return json({ok:true,registered:!!device,active:device?.active||false});
    }
    if(body.action==="disconnect"){
      check(await db.from(devTable).delete().eq("id",body.id).eq("token_hash",hash));
      return json({ok:true});
    }
    if(body.action==="save"){
      const prefs=normalizeAlertPreferences(body.preferences), active=anyEnabled(prefs);
      const changed=check(await db.from(devTable).update({preferences:prefs,calendar_settings:normalizeCalendarSettings(body.settings),active,activated_at:active?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",body.id).eq("token_hash",hash).select("id").maybeSingle());
      if(!changed&&active)return fail("NOT_REGISTERED",404);
      return json({ok:true,active:!!changed&&active});
    }
    if(body.action==="test"){
      const device=check(await owner().maybeSingle());
      if(!device)return fail("NOT_REGISTERED",404);
      const limit=new Date(Date.now()-60000).toISOString();
      const claim=check(await db.from(devTable).update({last_test_at:new Date().toISOString()}).eq("id",body.id).eq("token_hash",hash).or("last_test_at.is.null,last_test_at.lt."+limit).select("id").maybeSingle());
      if(!claim)return fail("RATE",429);
      let code=0;try{code=await sendPush(device,{title:"은혜로운 기도원 · 서버 테스트 알림",body:"서버에서 발송한 푸시 알림입니다. 앱을 닫아도 알림을 받을 수 있는지 확인해 주세요.",tag:"jeolgi-server-test",url:"/"},await keys())}catch{}
      if(code===404||code===410){check(await db.from(devTable).delete().eq("id",device.id).eq("endpoint",device.endpoint));return fail("EXPIRED",410)}
      if(code<200||code>=300)return fail("PUSH_FAILED",502);
      return json({ok:true,accepted:true});
    }
    return fail("ACTION");
  }catch(e){console.error("jeolgi-push: action failed");return fail("SERVER_ERROR",500)}
});