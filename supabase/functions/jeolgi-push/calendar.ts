const date=(y,m,d)=>new Date(Date.UTC(y,m,d,12));
const add=(d,n)=>date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+n);
const key=d=>`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
const diff=(a,b)=>Math.round((a-b)/86400000);
const nth=(y,m,n)=>{const d=date(y,m,1);return add(d,(7-d.getUTCDay())%7+7*(n-1))};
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
  return add(d, (7 - d.getUTCDay()) % 7);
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

function info(d, settings = {}) {
  const y = d.getUTCFullYear();
  const e = easter(y);
  const a = advent(y);
  const p = add(e, 49);
  const s = add(d, -d.getUTCDay());
  const n = diff(d, e);
  const isSunday = d.getUTCDay() === 0;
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


const majorNames = new Set(["주현절","주님의 산상변모일","재의 수요일","종려주일 · 고난주일","성목요일","성금요일","부활절","승천일","성령강림주일","삼위일체주일","왕이신 그리스도의 주일","대림절 첫째 주일","성탄절"]);
function normalizeCalendarSettings(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [year, item] of Object.entries(raw).slice(0, 30)) {
    if (!/^20[0-9]{2}$/.test(year) || !item || typeof item !== "object") continue;
    const valid = v => typeof v === "string" && v.startsWith(year+"-") && /^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v+"T12:00:00Z").toISOString().slice(0,10) === v;
    const obj = {};
    if (valid(item.harvest)) obj.harvest=item.harvest;
    if (valid(item.thanks)) obj.thanks=item.thanks;
    if (Object.keys(obj).length) out[year]=obj;
  }
  return out;
}
function kstDate(ms) {
  const d = new Date(ms + 9*3600000);
  return date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());
}
function at(d,time) {const [h,m]=time.split(":").map(Number);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),h-9,m)}
function dueEvents(prefs, settings, now, activatedAt, bulletins) {
  const p=normalizeAlertPreferences(prefs), dates=[add(kstDate(now),-1),kstDate(now)], out=[];
  const due=(kind,d,ms,title,body)=>{
    if (ms>now || ms<now-10*60000 || ms<activatedAt) return;
    out.push({key:kind+":"+key(d),scheduledAt:new Date(ms).toISOString(),title,body});
  };
  for (const day of dates) {
    const v=info(day,settings);
    if(p.daily.enabled)due("daily",day,at(day,p.daily.time),"오늘의 교회력",(v.comm||v.name)+" · "+v.verse);
    if(p.season.enabled) {
      const target=p.season.day==="before"?add(day,1):day;
      const s=info(target,settings);
      if(s.comm || majorNames.has(s.name)) due("season",target,at(day,p.season.time),p.season.day==="before"?"내일의 절기":"오늘의 절기",(s.comm||s.name)+" · "+s.verse);
    }
    const isChristmas=day.getUTCMonth()===11&&day.getUTCDate()===25;
    if(!isChristmas&&day.getUTCDay()===0&&p.sunday.enabled)due("sunday",day,at(day,"11:00")-p.sunday.leadMinutes*60000,"주일예배 안내","오전 11시 주일예배가 있습니다.");
    if(!isChristmas&&[4,6].includes(day.getUTCDay())&&p.meeting.enabled)due("meeting",day,at(day,"20:00")-p.meeting.leadMinutes*60000,day.getUTCDay()===4?"목요집회 안내":"토요집회 안내","오후 8시 집회가 있습니다.");
  }
  if(p.bulletin.enabled) for(const b of bulletins) {
    const t=Date.parse(b.created_at);
    if(Number.isFinite(t)&&t<=now&&t>=now-10*60000&&t>=activatedAt)out.push({key:"bulletin:"+b.id,scheduledAt:new Date(t).toISOString(),title:"새 주보 등록",body:b.service_date+" 주보가 등록되었습니다."});
  }
  return out;
}
export {normalizeAlertPreferences,normalizeCalendarSettings,dueEvents};