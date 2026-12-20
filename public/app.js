const $ = (id) => document.getElementById(id),
  date = (y, m, d) => new Date(y, m, d, 12),
  add = (d, n) => date(d.getFullYear(), d.getMonth(), d.getDate() + n),
  key = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
  diff = (a, b) => Math.round((a - b) / 86400000),
  fmt = (d) => d.toLocaleDateString("ko-KR", { dateStyle: "full" }),
  nth = (y, m, n) => {
    let d = date(y, m, 1);
    return add(d, ((7 - d.getDay()) % 7) + 7 * (n - 1));
  };
let now = new Date(),
  selected = date(now.getFullYear(), now.getMonth(), now.getDate()),
  view = date(selected.getFullYear(), selected.getMonth(), 1),
  settings = JSON.parse(localStorage.getItem("jeolgi-settings") || "{}"),
  bulletins = {};
const colors = {
  purple: "#70204e",
  white: "#98712d",
  green: "#456d50",
  red: "#a83939",
};
function easter(y) {
  let a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    v = h + l - 7 * m + 114;
  return date(y, Math.floor(v / 31) - 1, (v % 31) + 1);
}
function advent(y) {
  let d = date(y, 10, 27);
  return add(d, (7 - d.getDay()) % 7);
}
const ordinal = (number) =>
  [
    "",
    "첫째",
    "둘째",
    "셋째",
    "넷째",
    "다섯째",
    "여섯째",
    "일곱째",
    "여덟째",
    "아홉째",
    "열째",
    "열한째",
    "열두째",
    "열셋째",
    "열넷째",
    "열다섯째",
    "열여섯째",
    "열일곱째",
    "열여덟째",
    "열아홉째",
    "스무째",
    "스물한째",
    "스물두째",
    "스물셋째",
    "스물넷째",
    "스물다섯째",
  ][number] || `제${number}`;

function info(d) {
  const y = d.getFullYear();
  const e = easter(y);
  const a = advent(y);
  const p = add(e, 49);
  const s = add(d, -d.getDay());
  const n = diff(d, e);
  const isSunday = d.getDay() === 0;
  let name = "주현절기";
  let color = "green";
  let verse = "요한복음 15:5";
  let desc = "그리스도 안에서 믿음으로 살아가는 시간입니다.";
  let theme = "그리스도 안에 거하는 삶";
  let prayer = "믿음과 사랑으로 자라는 교회";
  let hymns = [];
  let reading = "";

  if (d >= a && d < date(y, 11, 25)) {
    const week = Math.floor(diff(d, a) / 7) + 1;
    name = `대림절 ${ordinal(week)} ${isSunday ? "주일" : "주간"}`;
    color = "purple";
    verse = [
      "이사야 2:1-5",
      "이사야 11:1-10",
      "이사야 35:1-10",
      "마태복음 1:18-25",
    ][week - 1];
    desc = "오실 그리스도를 기다리며 마음을 밝히는 시간입니다.";
    theme = "깨어 기다리는 소망";
    prayer = "평화의 길을 준비하는 교회";
    if (week === 1) {
      reading = "교독문 115번 · 구주강림(1)";
      hymns = [
        "104장 곧 오소서 임마누엘",
        "105장 오랫동안 기다리던",
        "115장 기쁘다 구주 오셨네",
      ];
    }
  } else if (key(d) === `${y}-12-25`) {
    name = "성탄절";
    color = "white";
    verse = "누가복음 2:1-20";
    desc = "우리에게 오신 예수 그리스도를 기뻐합니다.";
  } else if (d > date(y, 11, 25) || d < date(y, 0, 6)) {
    name = isSunday ? "주일" : "성탄절기";
    color = "white";
    verse = "누가복음 2:1-20";
    desc = "우리에게 오신 예수 그리스도를 기뻐합니다.";
  } else if (n >= -46 && n < 0) {
    const week = Math.max(1, Math.floor((n + 42) / 7) + 1);
    if (n === -46) name = "재의 수요일";
    else if (n === -7) name = "종려주일 · 고난주일";
    else if (n === -3) name = "성목요일";
    else if (n === -2) name = "성금요일";
    else if (n >= -7) name = "고난주간";
    else name = `사순절 ${ordinal(week)} ${isSunday ? "주일" : "주간"}`;
    color = "purple";
    verse = "이사야 53:4-6";
    desc = "예수 그리스도의 십자가를 묵상합니다.";
  } else if (n >= 0 && n < 49) {
    if (n === 0) name = "부활절";
    else if (n === 39) name = "승천일";
    else name = isSunday ? "주일" : "부활절기";
    color = "white";
    verse = "고린도전서 15:20-24";
    desc = "부활하신 예수 그리스도를 기뻐합니다.";
  } else if (n === 49) {
    name = "성령강림주일";
    color = "red";
    verse = "사도행전 2:1-4";
  } else if (d > p) {
    name = isSunday ? "주일" : "성령강림절 후 주간";
    if (diff(s, p) === 7 && isSunday) {
      name = "삼위일체주일";
      color = "white";
      verse = "마태복음 28:19";
    }
    if (key(s) === key(add(a, -7))) {
      name = isSunday ? "왕이신 그리스도의 주일" : "왕이신 그리스도의 주간";
      color = "white";
    }
  } else {
    const epiphany = date(y, 0, 6);
    const lastSunday = add(e, -49);
    if (key(d) === key(epiphany)) {
      name = "주현절";
      color = "white";
    } else if (isSunday && key(d) === key(lastSunday)) {
      name = "주님의 산상변모일";
      color = "white";
    } else if (isSunday) {
      name = "주일";
    } else {
      name = "주현절기";
    }
    verse = "마태복음 2:1-12";
  }

  const comm =
    key(d) === (settings[y]?.harvest || key(nth(y, 6, 1)))
      ? "맥추감사주일"
      : key(d) === (settings[y]?.thanks || key(nth(y, 10, 3)))
        ? "추수감사주일"
        : "";
  return { name, color, verse, desc, theme, prayer, hymns, reading, comm };
}
const fixed = {
  "01-01": "신정",
  "03-01": "삼일절",
  "05-05": "어린이날",
  "06-06": "현충일",
  "08-15": "광복절",
  "10-03": "개천절",
  "10-09": "한글날",
  "12-25": "성탄절",
};
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
// Christmas has its own bulletin every year, regardless of weekday.
function isChristmas(d) {
  return d.getMonth() === 11 && d.getDate() === 25;
}
function bulletinService(d) {
  if (isChristmas(d)) return "성탄절 예배";
  const weekday = d.getDay();
  return weekday === 0 ? "주일예배" : weekday === 4 ? "목요집회" : weekday === 6 ? "토요집회" : "";
}
function defaultBulletinTime(d) {
  if (isChristmas(d)) return "";
  return d.getDay() === 0 ? "11:00" : "20:00";
}
// Use the same detail markup for public bulletins and the administrator preview.
function bulletinDetailMarkup(d, bulletin = {}) {
  const v = info(d);
  const service = bulletinService(d);
  return `<small>${esc(fmt(d))}</small><h2>${esc(v.comm || v.name)}</h2><p>${esc(v.desc)}</p>${
    service
      ? `<div class="bulletin"><small>주보</small><h3>${esc(bulletin.name || service)}</h3><div class="fields">${[
          ["예배 시간", bulletin.time || defaultBulletinTime(d)],
          ["설교 제목", bulletin.title],
          ["본문 구절", bulletin.verse],
          ["설교자", bulletin.preacher],
          ["사회자", bulletin.leader],
          ["준비찬양", bulletin.praise],
          ["대표기도자", bulletin.prayer],
        ]
          .map(([label, value]) => `<div><small>${esc(label)}</small><strong>${esc(value || "등록 전")}</strong></div>`)
          .join("")}</div></div>`
      : ""
  }`;
}
function render() {
  let t = info(now);
  $("hero").style.setProperty("--season", colors[t.color]);
  $("hero").innerHTML =
    `<p class="eyebrow">장로교 공통 예배력 · ${fmt(now)}</p><h1>${t.name}</h1><p>${t.desc}</p><p>오늘의 말씀<br><strong>${t.verse}</strong></p>`;
  $("month").textContent = `${view.getFullYear()}년 ${view.getMonth() + 1}월`;
  $("calendar").innerHTML = ["일", "월", "화", "수", "목", "금", "토"]
    .map(
      (x, i) =>
        `<div class="weekday ${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${x}</div>`,
    )
    .join("");
  let start = add(view, -view.getDay());
  for (let i = 0; i < 42; i++) {
    let d = add(start, i),
      v = info(d),
      w = d.getDay(),
      h = fixed[key(d).slice(5)],
      b = document.createElement("button");
    b.className = `day ${w === 0 || h ? "sun" : w === 6 ? "sat" : ""} ${d.getMonth() !== view.getMonth() ? "other" : ""} ${key(d) === key(selected) ? "selected" : ""}`;
    b.innerHTML = `<span>${d.getDate()}</span>${h ? `<small>${h}</small>` : ""}${v.comm ? `<small style="color:#98712d">${v.comm}</small>` : ""}${isChristmas(d) ? `<small style="color:${colors.white}">성탄절 예배</small>` : w === 0 ? `<small style="color:${colors[v.color]}">${v.name}</small>` : w === 4 || w === 6 ? `<small style="color:${w === 4 ? "#436383" : "#79644e"}">${w === 4 ? "목요" : "토요"}집회</small>` : `<i style="background:${colors[v.color]}"></i>`}`;
    b.onclick = () => {
      selected = d;
      view = date(d.getFullYear(), d.getMonth(), 1);
      render();
    };
    $("calendar").append(b);
  }
  const v = info(selected);
  $("detail").style.setProperty("--detail", colors[v.color]);
  $("detail").innerHTML = bulletinDetailMarkup(selected, bulletins[key(selected)] || {}) +
    '<button type="button" id="detailAlertButton" style="margin-top:16px">절기 알림 설정</button>';
  $("detailAlertButton").onclick = openAlerts;
}
function modal(html) {
  const dialog = $("modal");
  const wasOpen = dialog.open;
  const scrollTop = dialog.scrollTop;
  dialog.innerHTML =
    '<button id="dialogClose" type="button" aria-label="창 닫기" style="float:right">닫기 ✕</button>' +
    html;
  $("dialogClose").onclick = () => {
    if (dialog.open) dialog.close();
  };
  if (!wasOpen) dialog.showModal();
  dialog.scrollTop = wasOpen ? scrollTop : 0;
}
$("prev").onclick = () => {
  view = date(view.getFullYear(), view.getMonth() - 1, 1);
  render();
};
$("next").onclick = () => {
  view = date(view.getFullYear(), view.getMonth() + 1, 1);
  render();
};
$("today").onclick = () => {
  selected = date(now.getFullYear(), now.getMonth(), now.getDate());
  view = date(now.getFullYear(), now.getMonth(), 1);
  render();
};
const mainTabs = Array.from(document.querySelectorAll("[data-tab]"));
function selectMainTab(id) {
  if (!mainTabs.some(button => button.dataset.tab === id)) return;
  mainTabs.forEach(button => {
    const active = button.dataset.tab === id;
    button.setAttribute("aria-pressed", String(active));
    const page = $(button.dataset.tab);
    if (page) page.classList.toggle("hidden", !active);
  });
  if (id === "noticesPage") loadNotices();
}
mainTabs.forEach(button => button.addEventListener("click", () => {
  selectMainTab(button.dataset.tab);
}));
if (mainTabs.length) selectMainTab("calendarPage");
$("search").oninput = () => {
  let q = $("search").value.trim();
  $("results").replaceChildren();
  if (!q) return;
  let y = view.getFullYear();
  for (let d = date(y, 0, 1); d.getFullYear() === y; d = add(d, 1)) {
    let v = info(d);
    if (
      (d.getDay() === 0 ||
        v.comm ||
        ["재의 수요일", "성금요일", "승천일", "성목요일"].includes(v.name)) &&
      (v.name + v.comm).includes(q)
    ) {
      let b = document.createElement("button");
      b.textContent = key(d) + " " + (v.comm || v.name);
      b.onclick = () => {
        selected = d;
        view = date(y, d.getMonth(), 1);
        $("search").value = "";
        $("results").replaceChildren();
        render();
      };
      $("results").append(b);
    }
  }
};
function save() {
  localStorage.setItem("jeolgi-settings", JSON.stringify(settings));
  render();
}
$("settings").onclick = () => {
  let y = view.getFullYear();
  modal(
    `<p class="eyebrow">교회별 맞춤 설정</p><h2>${y}년 달력 설정</h2><label>맥추감사주일<input type="date" id="harvest" value="${settings[y]?.harvest || key(nth(y, 6, 1))}"></label><label>추수감사주일<input type="date" id="thanks" value="${settings[y]?.thanks || key(nth(y, 10, 3))}"></label><button class="primary" id="saveSettings">날짜 저장</button> <button id="reset">기본값으로</button><h3>설정 백업</h3><button id="backup">백업 저장</button><label>백업 불러오기<input type="file" id="restore" accept="application/json"></label>`,
  );
  $("saveSettings").onclick = () => {
    if (
      ![$("harvest").value, $("thanks").value].every((x) =>
        x.startsWith(y + "-"),
      )
    )
      return alert("해당 연도 날짜를 선택하세요.");
    settings[y] = { harvest: $("harvest").value, thanks: $("thanks").value };
    save();
    $("modal").close();
  };
  $("reset").onclick = () => {
    delete settings[y];
    save();
    $("modal").close();
  };
  $("backup").onclick = () => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(settings)], { type: "application/json" }),
    );
    a.download = "jeolgi-settings.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  $("restore").onchange = async () => {
    try {
      let x = JSON.parse(await $("restore").files[0].text());
      if (
        !x ||
        typeof x !== "object" ||
        Array.isArray(x) ||
        !Object.entries(x).every(
          ([y, v]) =>
            /^\d{4}$/.test(y) &&
            v &&
            ["harvest", "thanks"].every(
              (k) =>
                typeof v[k] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v[k]),
            ),
        )
      )
        throw Error();
      settings = x;
      save();
      $("modal").close();
    } catch {
      alert("올바른 설정 파일이 아닙니다.");
    }
  };
};
// Notification preferences only; push delivery will be connected separately.
const alertStorageKey = "jeolgi-alert-preferences-v1";
const alertLeadMinutes = [10, 30, 60, 120, 180];
function normalizeAlertPreferences(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const flag = (value) => value === true;
  const time = (value, fallback) =>
    typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback;
  const lead = (value) => alertLeadMinutes.includes(value) ? value : 60;
  return {
    season: { enabled: flag(source.season?.enabled), day: source.season?.day === "same" ? "same" : "before", time: time(source.season?.time, "19:00") },
    sunday: { enabled: flag(source.sunday?.enabled), leadMinutes: lead(source.sunday?.leadMinutes) },
    meeting: { enabled: flag(source.meeting?.enabled), leadMinutes: lead(source.meeting?.leadMinutes) },
    daily: { enabled: flag(source.daily?.enabled), time: time(source.daily?.time, "07:00") },
    bulletin: { enabled: flag(source.bulletin?.enabled) },
    timezone: "Asia/Seoul"
  };
}
function readAlertPreferences() {
  try {
    return normalizeAlertPreferences(JSON.parse(localStorage.getItem(alertStorageKey) || "null"));
  } catch {
    return normalizeAlertPreferences(null);
  }
}
function alertLeadOptions(selected) {
  return alertLeadMinutes.map(minutes => `<option value="${minutes}" ${minutes === selected ? "selected" : ""}>${minutes >= 60 ? (minutes / 60) + "시간 전" : minutes + "분 전"}</option>`).join("");
}
// Remote Web Push uses a device-specific credential; no account login is required.
const pushApiUrl = "https://zxcxbdqusuwjetkgopet.supabase.co/functions/v1/jeolgi-push";
const pushIdentityKey = "jeolgi-push-device-v1";
function deviceNotificationSupported() {
  return window.isSecureContext && "Notification" in window &&
    typeof window.Notification.requestPermission === "function" &&
    "serviceWorker" in navigator && "PushManager" in window;
}
function activeNotificationWorker() {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("WORKER")), 10000);
    navigator.serviceWorker.ready.then(
      registration => { clearTimeout(timeout); resolve(registration); },
      error => { clearTimeout(timeout); reject(error); }
    );
  });
}
function pushIdentity(create=false) {
  let value;
  try { value=JSON.parse(localStorage.getItem(pushIdentityKey)||"null"); } catch {}
  if(value&&/^[0-9a-f-]{36}$/.test(value.id)&&/^[a-f0-9]{64}$/.test(value.token)) return value;
  if(!create)return null;
  value={id:crypto.randomUUID(),token:Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,"0")).join("")};
  localStorage.setItem(pushIdentityKey,JSON.stringify(value));
  return value;
}
async function pushRequest(action,identity=null,data={}) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  try {
    const response=await fetch(pushApiUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...(identity||{}),...data}),signal:controller.signal,cache:"no-store"});
    const result=await response.json().catch(()=>null);
    if(!response.ok||!result?.ok)throw new Error(result?.code||"SERVER");
    return result;
  }finally{clearTimeout(timer)}
}
function pushPublicKey(value){
  const base=value.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(value.length/4)*4,"=");
  return Uint8Array.from(atob(base),c=>c.charCodeAt(0));
}
function hasEnabledAlerts(prefs){return ["season","daily","sunday","meeting","bulletin"].some(k=>prefs[k]?.enabled===true)}
async function verifyPushWorker(registration) {
  const ready=()=>new Promise(resolve=>{
    if(!registration.active){resolve(false);return}
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(false)},500);
    channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data==="JEOLGI_PUSH_READY")};
    registration.active.postMessage("JEOLGI_PUSH_READY",[channel.port2]);
  });
  if(await ready())return;
  await registration.update().catch(()=>{});
  for(let i=0;i<8;i++){if(await ready())return;await new Promise(r=>setTimeout(r,350))}
  throw new Error("WORKER");
}
function pushErrorMessage(error) {
  const messages={RATE:"테스트 알림은 1분에 한 번 보낼 수 있습니다.",LIMIT:"기기 등록이 일시적으로 많습니다. 잠시 후 다시 시도해 주세요.",CONFLICT:"기기 구독 정보가 이전 등록과 다릅니다. 서버 연결 해제 후 다시 연결해 주세요.",EXPIRED:"기기 알림 구독이 만료되었습니다. 서버 연결 해제 후 다시 테스트해 주세요.",PUSH_FAILED:"푸시 서버가 알림을 수락하지 않았습니다. 잠시 후 다시 시도해 주세요.",WORKER:"앱 업데이트가 필요합니다. 앱을 닫았다가 다시 열어 주세요.",NOT_REGISTERED:"기기를 먼저 서버에 연결해 주세요.",IDENTITY:"기기 연결 정보가 올바르지 않습니다. 서버 연결을 해제한 뒤 다시 연결해 주세요."};
  return messages[error?.message]||"서버에 연결하지 못했습니다. 인터넷과 기기 알림 설정을 확인해 주세요.";
}
function setupDeviceNotificationPanel() {
  const permissionButton=$("enableDeviceNotification"),testButton=$("sendDeviceNotificationTest"),disconnectButton=$("disconnectDeviceNotification"),badge=$("deviceNotificationBadge"),help=$("deviceNotificationHelp"),status=$("deviceNotificationStatus");
  let busy=false,registered=false,active=false,prepared=null,preparePending=null;
  const supported=deviceNotificationSupported();
  function report(message,state=""){status.textContent=message;status.className="status "+state}
  function refresh(){
    const permission=supported?window.Notification.permission:"unsupported";
    permissionButton.disabled=busy||permission!=="default";
    testButton.disabled=busy||permission!=="granted";
    disconnectButton.disabled=busy||!pushIdentity();
    disconnectButton.hidden=!pushIdentity();
    permissionButton.textContent=permission==="granted"?"알림 허용됨":"알림 허용";
    badge.dataset.state=permission;
    badge.textContent=permission==="granted"?(active?"자동 알림 켜짐":registered?"서버 연결됨":"허용됨"):permission==="denied"?"차단됨":permission==="unsupported"?"지원 안 됨":"허용 전";
    help.textContent=permission==="granted"?(registered?"서버 테스트를 눌러 실제 푸시를 확인하세요. 자동 알림은 아래 설정을 저장하면 적용됩니다.":"서버 테스트 알림을 눌러 이 기기를 연결하세요. 아래 알림 설정을 저장해도 연결할 수 있습니다."):permission==="denied"?"기기 설정 > 알림에서 절기달력의 알림을 허용한 뒤 다시 열어 주세요.":permission==="unsupported"?"아이폰·아이패드는 홈 화면에 추가한 앱으로 실행해 주세요.":"알림 허용을 누르고 기기의 권한 요청을 승인하세요.";
  }
  function prepare(){
    if(prepared)return Promise.resolve(prepared);
    if(!preparePending) preparePending=Promise.all([activeNotificationWorker(),pushRequest("key")]).then(async ([registration,k])=>{
      if(!registration.pushManager||!k.publicKey)throw new Error("WORKER");
      await verifyPushWorker(registration);
      prepared={registration,publicKey:pushPublicKey(k.publicKey)};
      return prepared;
    }).finally(()=>{preparePending=null});
    return preparePending;
  }
  async function registerDevice(){
    if(!supported||window.Notification.permission!=="granted")throw new Error("PERMISSION");
    const identity=pushIdentity(true);
    const {registration,publicKey}=prepared||await prepare();
    let subscription=await registration.pushManager.getSubscription();
    if(subscription?.options?.applicationServerKey){
      const existing=new Uint8Array(subscription.options.applicationServerKey);
      if(existing.length!==publicKey.length||!existing.every((v,i)=>v===publicKey[i])){
        await subscription.unsubscribe();subscription=null;
      }
    }
    if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
    await pushRequest("register",identity,{subscription:subscription.toJSON()});
    registered=true;
    return identity;
  }
  permissionButton.addEventListener("click",async()=>{
    if(busy||!supported)return;
    busy=true;report("");
    try {
      const pending=window.Notification.requestPermission();
      refresh();
      const p=await pending;
      if(p==="granted"){report("알림이 허용되었습니다. 서버 테스트 알림을 눌러 주세요.","success");prepare().catch(()=>{})}
      else report(p==="denied"?"기기 알림 권한이 차단되었습니다.":"알림 권한이 허용되지 않았습니다.","error");
    }catch{report("권한을 요청하지 못했습니다. 홈 화면에서 실행했는지 확인해 주세요.","error")}
    finally{busy=false;refresh()}
  });
  testButton.addEventListener("click",async()=>{
    if(busy||!supported||window.Notification.permission!=="granted")return;
    busy=true;refresh();report("서버에 기기를 연결하고 테스트 알림을 보내는 중입니다…");
    try{const identity=await registerDevice();await pushRequest("test",identity);report("서버가 알림 발송을 수락했습니다. 이 기기의 알림 센터를 확인해 주세요.","success")}
    catch(error){report(pushErrorMessage(error),"error")}
    finally{busy=false;refresh()}
  });
  disconnectButton.addEventListener("click",async()=>{
    if(busy)return;
    busy=true;refresh();report("서버 알림을 해제하는 중입니다…");
    try{
      const identity=pushIdentity();
      if(identity)await pushRequest("disconnect",identity);
      registered=false;active=false;
      if(supported){
        const registration=await activeNotificationWorker();
        const subscription=await registration.pushManager.getSubscription();
        if(subscription)await subscription.unsubscribe();
      }
      localStorage.removeItem(pushIdentityKey);
      localStorage.setItem(alertStorageKey,JSON.stringify(normalizeAlertPreferences(null)));
      ["season","daily","sunday","meeting","bulletin"].forEach(k=>{const input=$("alert-"+k);if(input){input.checked=false;input.dispatchEvent(new Event("change"))}});
      report("이 기기의 서버 알림 연결을 해제했습니다.","success");
    }catch(error){report(pushErrorMessage(error),"error")}
    finally{busy=false;refresh()}
  });
  async function save(next) {
    if(busy)throw new Error("BUSY");
    busy=true;refresh();
    try{
      if(!hasEnabledAlerts(next)){
        const identity=pushIdentity();
        if(identity)await pushRequest("save",identity,{preferences:next,settings});
        active=false;
        return "알림 설정을 저장했습니다. 자동 알림은 모두 꺼져 있습니다.";
      }
      if(!supported||window.Notification.permission!=="granted")throw new Error("PERMISSION");
      const identity=await registerDevice();
      const result=await pushRequest("save",identity,{preferences:next,settings});
      active=result.active===true;
      return "서버에 알림 설정을 저장했습니다. 앱을 닫아도 선택한 알림을 받을 수 있습니다.";
    }finally{busy=false;refresh()}
  }
  refresh();
  if(supported){
    prepare().catch(()=>{});
    const identity=pushIdentity();
    if(identity)pushRequest("status",identity).then(result=>{registered=result.registered;active=result.active;refresh()}).catch(()=>{});
  }
  return {save};
}

function openAlerts() {
  const prefs = readAlertPreferences();
  const check = (name, title, description) => `
    <label class="alert-switch-label" for="alert-${name}">
      <span><strong>${title}</strong><small>${description}</small></span>
      <input type="checkbox" role="switch" id="alert-${name}" aria-controls="alert-options-${name}" ${prefs[name].enabled ? "checked" : ""}>
    </label>`;
  const opts = (name, fields) => `<div class="alert-options" id="alert-options-${name}">${fields}</div>`;
  modal(`
    <div class="alert-settings">
      <h2>절기 알림 설정</h2>
      <div class="alert-notice" role="note"><strong>서버 자동 알림</strong><span>알림을 허용한 뒤 서버 테스트를 해 보세요. 원하는 항목을 켜고 설정을 저장하면 앱을 닫아도 자동 발송됩니다.</span></div>
      <section class="device-notification" aria-labelledby="deviceNotificationHeading">
        <div class="device-notification-header">
          <h3 id="deviceNotificationHeading">기기 알림</h3>
          <span id="deviceNotificationBadge" class="device-badge" role="status">확인 중</span>
        </div>
        <p id="deviceNotificationHelp" class="muted">이 기기의 알림 권한을 확인합니다.</p>
        <div class="device-notification-actions">
          <button type="button" id="enableDeviceNotification" class="primary">알림 허용</button>
          <button type="button" id="sendDeviceNotificationTest">서버 테스트 알림</button>
        </div>
        <p id="deviceNotificationStatus" class="status" role="status" aria-live="polite"></p><button type="button" id="disconnectDeviceNotification" class="danger" hidden>서버 연결 해제</button>
      </section>
      <form id="alertPreferencesForm">
        <fieldset class="alert-group">
          <legend>절기 및 말씀</legend>
          <div class="alert-item">
            ${check("season", "주요 기독교 절기", "성탄절·부활절 등 주요 절기")}
            ${opts("season", `<label>알림 날짜<select id="alert-season-day"><option value="before" ${prefs.season.day === "before" ? "selected" : ""}>절기 전날</option><option value="same" ${prefs.season.day === "same" ? "selected" : ""}>절기 당일</option></select></label><label>알림 시간<input type="time" id="alert-season-time" value="${prefs.season.time}" required></label>`)}
          </div>
          <div class="alert-item">
            ${check("daily", "매일의 교회력", "오늘의 절기와 말씀")}
            ${opts("daily", `<label>알림 시간<input type="time" id="alert-daily-time" value="${prefs.daily.time}" required></label>`)}
          </div>
        </fieldset>
        <fieldset class="alert-group">
          <legend>예배 및 집회</legend>
          <div class="alert-item">
            ${check("sunday", "주일예배", "주일 오전 11시 예배")}
            ${opts("sunday", `<label>예배 시작<select id="alert-sunday-lead">${alertLeadOptions(prefs.sunday.leadMinutes)}</select></label>`)}
          </div>
          <div class="alert-item">
            ${check("meeting", "목요·토요집회", "목요일·토요일 오후 8시 집회")}
            ${opts("meeting", `<label>집회 시작<select id="alert-meeting-lead">${alertLeadOptions(prefs.meeting.leadMinutes)}</select></label>`)}
          </div>
          <div class="alert-item">
            <label class="alert-switch-label" for="alert-bulletin"><span><strong>주보 등록</strong><small>새로운 주보가 등록될 때</small></span><input type="checkbox" role="switch" id="alert-bulletin" ${prefs.bulletin.enabled ? "checked" : ""}></label>
          </div>
        </fieldset>
        <p class="muted alert-timezone">모든 시간은 한국 표준시(KST) 기준입니다. 교회력 날짜를 변경한 경우 알림 설정도 다시 저장해 주세요.</p>
        <div class="alert-save-actions">
          <button class="primary" type="submit" id="saveAlertPreferences">설정 저장</button>
          <button type="button" id="closeAlertPreferences">닫기</button>
        </div>
        <p id="alertSaveStatus" class="status" role="status" aria-live="polite"></p>
      </form>
    </div>
  `);
  const devicePanel = setupDeviceNotificationPanel();
  const form = $("alertPreferencesForm");
  const sync = (name) => {
    const enabled = $("alert-" + name).checked;
    const options = $("alert-options-" + name);
    options.querySelectorAll("input,select").forEach(control => { control.disabled = !enabled; });
    options.classList.toggle("inactive", !enabled);
  };
  ["season", "daily", "sunday", "meeting"].forEach(name => {
    const toggle = $("alert-" + name);
    toggle.addEventListener("change", () => sync(name));
    sync(name);
  });
  form.addEventListener("change", () => {
    const status = $("alertSaveStatus");
    status.textContent = "";
    status.className = "status";
  });
  form.onsubmit = async (event) => {
    event.preventDefault();
    const status = $("alertSaveStatus");
    const next = normalizeAlertPreferences({
      season: { enabled: $("alert-season").checked, day: $("alert-season-day").value, time: $("alert-season-time").value },
      daily: { enabled: $("alert-daily").checked, time: $("alert-daily-time").value },
      sunday: { enabled: $("alert-sunday").checked, leadMinutes: Number($("alert-sunday-lead").value) },
      meeting: { enabled: $("alert-meeting").checked, leadMinutes: Number($("alert-meeting-lead").value) },
      bulletin: { enabled: $("alert-bulletin").checked }
    });
    const saveButton = $("saveAlertPreferences");
    saveButton.disabled = true;
    status.className = "status";
    status.textContent = "알림 설정을 저장하는 중입니다…";
    try {
      localStorage.setItem(alertStorageKey, JSON.stringify(next));
      try {
        status.textContent = await devicePanel.save(next);
        status.className = "status success";
      } catch(error) {
        status.className = "status error";
        status.textContent = "기기 설정만 저장됐습니다. 기존 서버 설정은 변경되지 않았을 수 있습니다. " + (error?.message==="PERMISSION"?"알림을 허용한 후 다시 저장해 주세요.":pushErrorMessage(error));
      }
    } catch {
      status.className = "status error";
      status.textContent = "설정을 저장하지 못했습니다. 브라우저의 저장 공간을 확인해 주세요.";
    } finally { saveButton.disabled = false; }
  };
  $("closeAlertPreferences").onclick = () => {
    if ($("modal").open) $("modal").close();
  };
}
$("alerts").onclick = openAlerts;
$("admin").onclick = () => {
  modal(
    "<h2>주보 관리</h2><p>관리자 인증 및 공유 데이터베이스 연결 후 활성화됩니다. 현재 공개 초안에서는 주보 수정이 비활성화되어 있습니다.</p>",
  );
};
render();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
async function loadYoutubeVideos() {
  const page = document.getElementById("youtubePage");
  if (!page) return;

  let container = document.getElementById("youtubeVideos");

  if (!container) {
    container = document.createElement("div");
    container.id = "youtubeVideos";
    page.appendChild(container);
  }

  container.innerHTML = "<p>영상을 불러오는 중입니다...</p>";

  try {
    const response = await fetch("/api/youtube");
    if (!response.ok) throw new Error("API 오류");

    const data = await response.json();

    if (!Array.isArray(data.videos)) {
      throw new Error("영상 정보 오류");
    }

    container.innerHTML = `
    
      <p>최신 설교 및 말씀 영상</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:20px;">
        ${data.videos
          .filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.id))
          .map(
            (v) => `
          <article style="border:1px solid #ddd;border-radius:14px;overflow:hidden;">
            <a href="https://www.youtube.com/watch?v=${v.id}"
               target="_blank" rel="noopener noreferrer">
              <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg"
                   loading="lazy"
                   style="width:100%;display:block;"
                   alt="${esc(v.title)}">
            </a>
            <div style="padding:14px;">
              <strong>${esc(v.title)}</strong>
              <p style="font-size:12px;opacity:0.7;">
                ${new Date(v.publishedAt).toLocaleDateString("ko-KR")}
              </p>
              <a href="https://www.youtube.com/watch?v=${v.id}"
                 target="_blank" rel="noopener noreferrer">
                ▶ 영상 시청하기
              </a>
            </div>
          </article>
        `,
          )
          .join("")}
      </div>
    `;
  } catch (error) {
    container.textContent =
      "영상을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
}

document.querySelectorAll('[data-tab="youtubePage"]').forEach((button) => {
  button.addEventListener("click", () => {
    loadYoutubeVideos();
  });
});

let supabaseClient = null;
let adminSession = null;

// Public notices and administrator-only notice management.
let noticeRequest = 0;
const noticeFields = "id,title,content,pinned,created_at";
function noticeDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric"
  });
}

function noticeQuery() {
  return supabaseClient.from("notices").select(noticeFields)
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
}
function renderNotices(items) {
  $("noticesList").innerHTML = items.length
    ? items.map(item => `<details class="notice-card"><summary><div>
        ${item.pinned ? '<span class="notice-pinned">중요 공지</span>' : ""}
        <span class="notice-title">${esc(item.title)}</span>
        <time class="notice-date" datetime="${esc(item.created_at)}">${esc(noticeDate(item.created_at))}</time>
      </div></summary><p class="notice-body">${esc(item.content)}</p></details>`).join("")
    : '<p class="notice-empty">등록된 공지사항이 없습니다.</p>';
}
async function loadNotices() {
  const req = ++noticeRequest;
  const list = $("noticesList");
  list.setAttribute("aria-busy", "true");
  list.innerHTML = '<p class="notice-empty">공지사항을 불러오는 중입니다…</p>';
  try {
    if (!supabaseClient) throw new Error("Not connected");
    const { data, error } = await noticeQuery();
    if (error) throw error;
    if (req === noticeRequest) renderNotices(data || []);
  } catch (error) {
    if (req === noticeRequest) list.innerHTML = '<p class="notice-empty">공지사항을 불러오지 못했습니다. 새로고침을 눌러 다시 시도해 주세요.</p>';
  } finally {
    if (req === noticeRequest) list.removeAttribute("aria-busy");
  }
}
function noticeStatus(message, type = "") {
  const status = $("noticeAdminStatus");
  if (!status) return;
  status.textContent = message;
  status.className = `status ${type}`.trim();
}
async function openNoticeAdmin(message = "") {
  if (!supabaseClient || !adminSession) { openAdmin(); return; }
  modal(`<h2>공지사항 관리</h2>
    <div class="actions"><button id="noticeBack" type="button">주보 관리</button></div>
    <div id="noticeAdminList" aria-live="polite"><p class="muted">관리 권한을 확인하는 중입니다…</p></div>
    <p class="status" id="noticeAdminStatus" role="status"></p>`);
  $("noticeBack").onclick = bulletinForm;
  $("modal").scrollTop = 0;
  const panel = $("noticeAdminList");
  const isCurrent = () => $("modal").open && $("noticeAdminList") === panel;
  try {
    const { data: allowed, error: permissionError } = await supabaseClient.rpc("can_manage_notices");
    if (permissionError || allowed !== true) {
      if (isCurrent()) panel.innerHTML = '<p class="status error">공지사항을 관리할 권한이 없습니다.</p>';
      return;
    }
    const { data, error } = await noticeQuery();
    if (error) throw error;
    if (!isCurrent()) return;
    panel.innerHTML = `<p><button class="primary" id="newNotice" type="button">＋ 새 공지사항</button></p>` +
      ((data || []).length ? data.map((item, index) => `<div class="notice-admin-item"><div>
        ${item.pinned ? '<span class="notice-pinned">중요 공지</span>' : ""}
        <span class="notice-title">${esc(item.title)}</span>
        <span class="notice-date">${esc(noticeDate(item.created_at))}</span>
      </div><button type="button" data-edit-notice="${index}">수정</button></div>`).join("")
      : '<p class="notice-empty">등록된 공지사항이 없습니다.</p>');
    $("newNotice").onclick = () => noticeEditor();
    panel.querySelectorAll("[data-edit-notice]").forEach(button => {
      button.onclick = () => noticeEditor(data[Number(button.dataset.editNotice)]);
    });
    if (message) noticeStatus(message, "success");
  } catch (error) {
    if (isCurrent()) panel.innerHTML = '<p class="status error">공지사항을 불러오지 못했습니다. 창을 닫고 다시 시도해 주세요.</p>';
  }
}
function noticeEditor(item = {}) {
  if (!adminSession) { openAdmin(); return; }
  modal(`<h2>${item.id ? "공지사항 수정" : "새 공지사항"}</h2>
    <p class="muted">저장하면 성도들이 바로 확인할 수 있습니다.</p>
    <form id="noticeEditor" class="notice-editor">
      <label>제목<input id="noticeTitle" maxlength="120" required value="${esc(item.title)}"></label>
      <label>내용<textarea id="noticeContent" maxlength="10000" required rows="7"></textarea></label>
      <label class="notice-pin-check"><input type="checkbox" id="noticePinned" ${item.pinned ? "checked" : ""}>중요 공지로 상단 고정</label>
      <div class="actions">
        <button id="saveNotice" class="primary" type="submit">${item.id ? "수정 저장" : "공지 등록"}</button>
        ${item.id ? '<button type="button" id="deleteNotice" class="danger">삭제</button>' : ""}
        <button type="button" id="cancelNotice">목록으로</button>
      </div>
      <p id="noticeAdminStatus" class="status" role="status" aria-live="polite"></p>
    </form>`);
  $("noticeContent").value = item.content || "";
  $("modal").scrollTop = 0;
  const form = $("noticeEditor");
  const isCurrent = () => $("modal").open && $("noticeEditor") === form;
  const buttons = Array.from(form.querySelectorAll("button"));
  const lock = value => buttons.forEach(button => { button.disabled = value; });
  $("cancelNotice").onclick = () => openNoticeAdmin();
  form.onsubmit = async event => {
    event.preventDefault();
    const payload = {
      title: $("noticeTitle").value.trim(),
      content: $("noticeContent").value.trim(),
      pinned: $("noticePinned").checked,
    };
    if (!payload.title || !payload.content) {
      noticeStatus("제목과 내용을 입력해 주세요.", "error");
      return;
    }
    lock(true);
    noticeStatus("저장 중입니다…");
    try {
      const table = supabaseClient.from("notices");
      const query = item.id ? table.update(payload).eq("id", item.id) : table.insert(payload);
      const { error } = await query.select("id").single();
      if (error) throw error;
      await loadNotices();
      if (isCurrent()) await openNoticeAdmin("공지사항을 저장했습니다.");
    } catch (error) {
      if (isCurrent()) { lock(false); noticeStatus(authMessage(error), "error"); }
    }
  };
  if ($("deleteNotice")) $("deleteNotice").onclick = async () => {
    if (!window.confirm("이 공지사항을 삭제하시겠습니까?")) return;
    lock(true);
    noticeStatus("삭제 중입니다…");
    try {
      const { error } = await supabaseClient.from("notices").delete().eq("id", item.id).select("id").single();
      if (error) throw error;
      await loadNotices();
      if (isCurrent()) await openNoticeAdmin("공지사항을 삭제했습니다.");
    } catch (error) {
      if (isCurrent()) { lock(false); noticeStatus(authMessage(error), "error"); }
    }
  };
}
$("refreshNotices").onclick = loadNotices;


function authMessage(error) {
  const message = String(error?.message || "");
  if (/invalid login credentials/i.test(message))
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  if (/email not confirmed/i.test(message))
    return "이메일 인증이 완료되지 않은 계정입니다.";
  if (/row-level security|permission denied|not allowed/i.test(message))
    return "관리 권한이 없는 계정입니다.";
  if (/failed to fetch|network/i.test(message))
    return "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";
  return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

function setAdminStatus(message, type = "") {
  const status = $("adminStatus");
  if (!status) return;
  status.textContent = message;
  status.className = `status ${type}`.trim();
}

function setAdminButton() {
  $("admin").textContent = adminSession ? "관리자" : "관리자 로그인";
}

async function loadBulletins() {
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("bulletins")
    .select(
      "id,service_date,name,time,title,verse,preacher,leader,praise,prayer,created_at",
    )
    .order("service_date", { ascending: true });

  if (error) {
    console.error("Bulletin read failed:", error.message);
    return;
  }

  Object.keys(bulletins).forEach((dateKey) => delete bulletins[dateKey]);
  data.forEach((item) => {
    bulletins[item.service_date] = item;
  });
  render();
}

function loginForm() {
  modal(`
    <p class="eyebrow">관리자 전용</p>
    <h2>관리자 로그인</h2>
    <p class="muted">Supabase에 등록된 관리자 이메일과 비밀번호를 입력하세요. 비밀번호는 이 앱에서 별도로 저장하지 않습니다.</p>
    <form id="loginForm">
      <label>이메일<input id="adminEmail" type="email" autocomplete="username" required></label>
      <label>비밀번호<input id="adminPassword" type="password" autocomplete="current-password" required></label>
      <button class="primary" id="loginButton" type="submit">로그인</button>
      <p id="adminStatus" class="status" role="status" aria-live="polite"></p>
    </form>
  `);

  $("loginForm").onsubmit = async (event) => {
    event.preventDefault();
    const button = $("loginButton");
    button.disabled = true;
    setAdminStatus("로그인 중입니다…");
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: $("adminEmail").value.trim(),
      password: $("adminPassword").value,
    });
    $("adminPassword").value = "";
    button.disabled = false;
    if (error) {
      setAdminStatus(authMessage(error), "error");
      return;
    }
    adminSession = data.session;
    setAdminButton();
    bulletinForm();
  };
}

// Reuse previously saved bulletin information without writing to the database.
const bulletinFieldKeys = ["name", "time", "title", "verse", "preacher", "leader", "praise", "prayer"];
const bulletinPersonFields = ["preacher", "leader", "prayer"];
function parseBulletinDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const [y, m, d] = value.split("-").map(Number);
  const parsed = date(y, m - 1, d);
  return key(parsed) === value ? parsed : null;
}
function bulletinHistory(before = "") {
  return Object.values(bulletins)
    .filter(item => item.id && parseBulletinDate(item.service_date) && (!before || item.service_date < before))
    .sort((a, b) => b.service_date.localeCompare(a.service_date));
}
function preferredBulletinSource(target, history) {
  const targetDate = parseBulletinDate(target);
  if (!targetDate) return "";
  const sameKind = history.filter(item => {
    const sourceDate = parseBulletinDate(item.service_date);
    if (!sourceDate) return false;
    return isChristmas(targetDate)
      ? isChristmas(sourceDate)
      : !isChristmas(sourceDate) && sourceDate.getDay() === targetDate.getDay();
  });
  return (sameKind.find(item => item.service_date === key(add(targetDate, -7))) || sameKind[0])?.service_date || "";
}
function personSearchKey(value) {
  return String(value || "").normalize("NFKC").toLocaleLowerCase("ko-KR").replace(/\s+/g, "");
}
function bulletinNameSuggestions(field, input) {
  const history = bulletinHistory();
  const query = personSearchKey(input);
  const seen = new Set();
  const result = [];
  // Prefer previously used names for this role, then include people from other roles.
  for (const role of [field, ...bulletinPersonFields.filter(name => name !== field)]) {
    for (const item of history) {
      const label = String(item[role] || "").trim();
      const normalized = personSearchKey(label);
      if (!normalized || normalized === query || !normalized.includes(query) || seen.has(normalized)) continue;
      seen.add(normalized);
      result.push(label);
      if (result.length === 6) return result;
    }
  }
  return result;
}
function renderBulletinField(id, label, value) {
  const person = bulletinPersonFields.includes(id);
  const input = `<label for="bulletin_${id}">${esc(label)}</label><input id="bulletin_${id}" maxlength="300" value="${esc(value)}"${person ? ' autocomplete="off" autocapitalize="off"' : ""}>`;
  return person
    ? `<div class="bulletin-person-field" id="person_${id}">${input}<div class="person-suggestions" id="suggestions_${id}" role="group" aria-label="${esc(label)} 추천 이름" hidden></div></div>`
    : `<div>${input}</div>`;
}
function setupBulletinNameSuggestions() {
  for (const field of bulletinPersonFields) {
    const input = $(`bulletin_${field}`);
    const group = $(`person_${field}`);
    const panel = $(`suggestions_${field}`);
    const show = () => {
      const values = bulletinNameSuggestions(field, input.value);
      panel.replaceChildren();
      panel.hidden = values.length === 0;
      for (const name of values) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = name;
        // Keep the input focused on touch devices until the suggestion is selected.
        button.addEventListener("pointerdown", event => event.preventDefault());
        button.onclick = () => {
          input.value = name;
          input.focus();
          panel.hidden = true;
        };
        panel.append(button);
      }
    };
    input.addEventListener("focus", show);
    input.addEventListener("input", show);
    group.addEventListener("focusout", event => {
      if (!group.contains(event.relatedTarget)) panel.hidden = true;
    });
    group.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) {
        event.preventDefault();
        event.stopPropagation();
        panel.hidden = true;
        input.focus();
        panel.hidden = true;
      }
    });
  }
}

// Open a second dialog rather than replacing the editor, so draft fields and the copy selection stay intact.
function openBulletinPreview() {
  const editor = $("bulletinForm");
  const save = $("saveBulletin");
  const dialog = $("bulletinPreviewDialog");
  if (!editor || !save || save.disabled || dialog.open || !editor.reportValidity()) return;
  const payload = bulletinPayload();
  const previewDate = parseBulletinDate(payload.service_date);
  if (!previewDate || payload.service_date !== editor.dataset.originalDate) {
    setAdminStatus("예배 날짜를 먼저 선택한 다음 미리보기를 열어 주세요.", "error");
    return;
  }
  const service = bulletinService(previewDate);
  const season = info(previewDate);
  $("bulletinPreviewCard").style.setProperty("--detail", colors[season.color]);
  $("bulletinPreviewCard").innerHTML = bulletinDetailMarkup(previewDate, payload);
  $("bulletinPreviewWarning").hidden = Boolean(service);
  const previewSave = $("previewSaveBulletin");
  previewSave.textContent = editor.dataset.bulletinId ? "수정 저장" : "주보 등록";
  previewSave.hidden = !service;
  previewSave.onclick = () => {
    if (!dialog.open) return;
    dialog.close();
    if ($("modal").open && $("bulletinForm") === editor && !save.disabled) {
      editor.requestSubmit(save);
    }
  };
  dialog.showModal();
  dialog.scrollTop = 0;
}

function bulletinForm() {
  const serviceDate = key(selected);
  const item = bulletins[serviceDate] || {};
  const history = bulletinHistory(serviceDate);
  const preferredSource = preferredBulletinSource(serviceDate, history);
  const fields = [
    ["name", "예배·집회 이름", item.name || (isChristmas(selected) ? "성탄절 예배" : "")],
    [
      "time",
      "예배 시간",
      item.time || defaultBulletinTime(selected),
    ],
    ["title", "설교 제목", item.title || ""],
    ["verse", "본문 구절", item.verse || ""],
    ["preacher", "설교자", item.preacher || ""],
    ["leader", "사회자", item.leader || ""],
    ["praise", "준비찬양", item.praise || ""],
    ["prayer", "대표기도자", item.prayer || ""],
  ];

  modal(`
    <p class="eyebrow">관리자 전용</p>
    <h2>주보 관리</h2>
    <p class="muted">로그인 계정: ${esc(adminSession?.user?.email || "")}</p>
    <button id="openNoticeAdmin" class="notice-admin-link" type="button">공지사항 관리 →</button>
    <form id="bulletinForm" data-bulletin-id="${item.id || ""}" data-original-date="${serviceDate}">
      <label>예배 날짜<input id="service_date" type="date" value="${serviceDate}" required></label>
      <div class="bulletin-copy">
        <h3>이전 주보 불러오기</h3>
        <label for="bulletinCopySource">복사할 주보</label>
        <div class="bulletin-copy-controls">
          <select id="bulletinCopySource" ${history.length ? "" : "disabled"}>
            <option value="">${history.length ? "이전 주보 선택" : "이전에 저장한 주보가 없습니다"}</option>
            ${history.map(source => {
              const sourceDate = parseBulletinDate(source.service_date);
              const label = source.name || bulletinService(sourceDate) || "예배";
              const sameWeek = key(add(selected, -7)) === source.service_date;
              return `<option value="${esc(source.service_date)}"${source.service_date === preferredSource ? " selected" : ""}>${esc(source.service_date + " · " + label + (sameWeek ? " (지난주)" : ""))}</option>`;
            }).join("")}
          </select>
          <button id="copyBulletin" type="button" ${preferredSource ? "" : "disabled"}>불러오기</button>
        </div>
        <p class="muted">선택한 예배 날짜는 유지됩니다. 불러온 내용을 확인하고 저장하세요.</p>
      </div>
      ${fields.map(([id, label, value]) => renderBulletinField(id, label, value)).join("")}
      <p class="muted bulletin-name-hint">설교자·사회자·대표기도자 입력란을 누르면 이전에 등록한 이름을 선택할 수 있습니다.</p>
      <div class="actions">
        <button class="bulletin-preview-button" id="previewBulletin" type="button" aria-haspopup="dialog">미리보기</button>
        <button class="primary" id="saveBulletin" type="submit">${item.id ? "수정 저장" : "주보 등록"}</button>
        ${item.id ? '<button class="danger" id="deleteBulletin" type="button">주보 삭제</button>' : ""}
        <button id="logoutAdmin" type="button">로그아웃</button>
        <button id="closeBulletin" type="button">닫기</button>
      </div>
      <p id="adminStatus" class="status" role="status" aria-live="polite"></p>
    </form>
  `);

  const initialValues = new Map(bulletinFieldKeys.map(field => [field, $(`bulletin_${field}`).value]));
  const edited = () => bulletinFieldKeys.some(field => $(`bulletin_${field}`).value !== initialValues.get(field));
  // Date changes select a different record, instead of silently moving or overwriting an existing record.
  $("service_date").addEventListener("change", () => {
    const value = $("service_date").value;
    const nextDate = parseBulletinDate(value);
    if (!nextDate || value === serviceDate) return;
    if (edited() && !window.confirm("저장하지 않은 주보 내용이 있습니다. 다른 날짜로 이동하시겠습니까?")) {
      $("service_date").value = serviceDate;
      return;
    }
    selected = nextDate;
    view = date(selected.getFullYear(), selected.getMonth(), 1);
    render();
    bulletinForm();
    $("modal").scrollTop = 0;
  });
  const sourceSelect = $("bulletinCopySource");
  const copyButton = $("copyBulletin");
  sourceSelect.addEventListener("change", () => { copyButton.disabled = !sourceSelect.value; });
  copyButton.onclick = () => {
    const source = history.find(record => record.service_date === sourceSelect.value);
    if (!source) return;
    if (item.id || edited()) {
      if (!window.confirm("현재 작성 중인 내용을 이전 주보 내용으로 바꾸시겠습니까? 저장하기 전까지 기존 주보는 변경되지 않습니다.")) return;
    }
    for (const field of bulletinFieldKeys) {
      $(`bulletin_${field}`).value = String(source[field] ?? "");
    }
    for (const field of bulletinPersonFields) $(`suggestions_${field}`).hidden = true;
    setAdminStatus(`${source.service_date} 주보를 불러왔습니다. 예배 날짜·시간과 내용을 확인한 다음 저장하세요.`, "success");
  };
  setupBulletinNameSuggestions();
  $("openNoticeAdmin").onclick = () => openNoticeAdmin();
  $("previewBulletin").onclick = openBulletinPreview;
  $("bulletinForm").onsubmit = saveBulletin;
  if ($("deleteBulletin")) $("deleteBulletin").onclick = deleteBulletin;
  $("logoutAdmin").onclick = logoutAdmin;
  $("closeBulletin").onclick = () => {
    if ($("modal").open) $("modal").close();
  };
}

function bulletinPayload() {
  const payload = { service_date: $("service_date").value };
  [
    "name",
    "time",
    "title",
    "verse",
    "preacher",
    "leader",
    "praise",
    "prayer",
  ].forEach((field) => {
    const value = $(`bulletin_${field}`).value.trim();
    payload[field] = value || null;
  });
  return payload;
}

async function saveBulletin(event) {
  event.preventDefault();
  const form = $("bulletinForm");
  const isCurrentForm = () => $("modal").open && $("bulletinForm") === form;
  const button = $("saveBulletin");
  if (button.disabled) return;
  button.disabled = true;
  setAdminStatus("저장 중입니다…");
  const payload = bulletinPayload();
  const existingId = form.dataset.bulletinId;
  const originalDate = form.dataset.originalDate;
  if (payload.service_date !== originalDate) {
    button.disabled = false;
    setAdminStatus("예배 날짜를 먼저 선택한 다음 주보를 저장해 주세요.", "error");
    return;
  }
  $("service_date").disabled = true;
  $("previewBulletin").disabled = true;
  let query;

  if (existingId) {
    query = supabaseClient
      .from("bulletins")
      .update(payload)
      .eq("id", existingId);
  } else {
    query = supabaseClient.from("bulletins").insert(payload);
  }

  const { data, error } = await query.select().single();
  button.disabled = false;
  if (isCurrentForm()) {
    $("service_date").disabled = false;
    $("previewBulletin").disabled = false;
  }
  if (error) {
    if (isCurrentForm()) setAdminStatus(authMessage(error), "error");
    return;
  }

  if (originalDate !== data.service_date) delete bulletins[originalDate];
  bulletins[data.service_date] = data;
  selected = date(
    ...data.service_date
      .split("-")
      .map((part, index) => (index === 1 ? Number(part) - 1 : Number(part))),
  );
  view = date(selected.getFullYear(), selected.getMonth(), 1);
  render();
  if (isCurrentForm()) {
    bulletinForm();
    setAdminStatus("주보를 저장했습니다.", "success");
  }
}

async function deleteBulletin() {
  const form = $("bulletinForm");
  const isCurrentForm = () => $("modal").open && $("bulletinForm") === form;
  const serviceDate = form.dataset.originalDate;
  const existingId = form.dataset.bulletinId;
  if (!existingId) return;
  if (!window.confirm(`${serviceDate} 주보를 삭제하시겠습니까?`)) return;

  const button = $("deleteBulletin");
  button.disabled = true;
  $("previewBulletin").disabled = true;
  $("saveBulletin").disabled = true;
  setAdminStatus("삭제 중입니다…");
  const { error } = await supabaseClient
    .from("bulletins")
    .delete()
    .eq("id", existingId);
  if (error) {
    button.disabled = false;
    if (isCurrentForm()) {
      $("previewBulletin").disabled = false;
      $("saveBulletin").disabled = false;
      setAdminStatus(authMessage(error), "error");
    }
    return;
  }

  delete bulletins[serviceDate];
  render();
  if (isCurrentForm()) {
    bulletinForm();
    setAdminStatus("주보를 삭제했습니다.", "success");
  }
}

async function logoutAdmin() {
  setAdminStatus("로그아웃 중입니다…");
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    setAdminStatus(authMessage(error), "error");
    return;
  }
  adminSession = null;
  setAdminButton();
  $("modal").close();
}

function openAdmin() {
  if (!supabaseClient) {
    modal(
      '<h2>주보 관리</h2><p class="status error">관리자 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.</p>',
    );
    return;
  }
  if (adminSession) bulletinForm();
  else loginForm();
}

async function initializeSupabase() {
  try {
    const response = await fetch("/api/config", {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Configuration unavailable");
    const config = await response.json();
    if (!config.url || !config.publishableKey || !window.supabase?.createClient)
      throw new Error("Invalid configuration");

    supabaseClient = window.supabase.createClient(
      config.url,
      config.publishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      },
    );
    const { data } = await supabaseClient.auth.getSession();
    adminSession = data.session;
    setAdminButton();
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      adminSession = session;
      setAdminButton();
    });
    if (!$("noticesPage").classList.contains("hidden")) await loadNotices();
    await loadBulletins();
  } catch (error) {
    console.error("Supabase initialization failed:", error.message);
    $("admin").title = "관리자 서버 연결 실패";
  }
}

$("admin").onclick = openAdmin;
initializeSupabase();


// Visitor map and address controls (separate from the administrator dialog).
const mapDialog = $("mapDialog");
const mapViewport = $("mapViewport");
let mapZoom = 1;
function setMapZoom(value) {
  const previous = mapZoom;
  const left = mapViewport.scrollLeft + mapViewport.clientWidth / 2;
  const top = mapViewport.scrollTop + mapViewport.clientHeight / 2;
  mapZoom = Math.max(1, Math.min(3, value));
  $("mapLarge").style.width = (mapZoom * 100) + "%";
  $("mapZoomOut").disabled = mapZoom === 1;
  $("mapZoomIn").disabled = mapZoom === 3;
  mapViewport.scrollLeft = mapZoom === 1 ? 0 : left * mapZoom / previous - mapViewport.clientWidth / 2;
  mapViewport.scrollTop = mapZoom === 1 ? 0 : top * mapZoom / previous - mapViewport.clientHeight / 2;
}
$("openMap")?.addEventListener("click", () => {
  if (mapDialog.open) return;
  mapDialog.showModal();
  setMapZoom(1);
});
$("mapZoomOut")?.addEventListener("click", () => setMapZoom(mapZoom - 0.5));
$("mapZoomIn")?.addEventListener("click", () => setMapZoom(mapZoom + 0.5));
$("copyAddress")?.addEventListener("click", async () => {
  const address = $("prayerAddress");
  const status = $("addressStatus");
  status.hidden = false;
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = "주소를 복사했습니다.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(address);
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "주소를 선택했습니다. 길게 눌러 복사하세요.";
  }
});

// Independent sub-navigation within the prayer center introduction.
const introTabs = Array.from(document.querySelectorAll("[data-intro-tab]"));
function selectIntroTab(id) {
  if (!introTabs.some(button => button.dataset.introTab === id)) return;
  introTabs.forEach(button => {
    const selected = button.dataset.introTab === id;
    button.setAttribute("aria-pressed", String(selected));
    const panel = $(button.dataset.introTab);
    if (panel) panel.hidden = !selected;
  });
}
introTabs.forEach(button => button.addEventListener("click", () => {
  selectIntroTab(button.dataset.introTab);
}));
if (introTabs.length) selectIntroTab("introWorship");
