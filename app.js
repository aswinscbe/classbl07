/* BL07, the redesign. Shares its data with the old design in classic/.
   Shared rules first, taken from classic/app.js as they are; the interface follows. */
(() => {
"use strict";
const KEYS={profile:"classbl07-nova-profile-v1",snapshot:"classbl07-nova-snapshot-v1",notifications:"classbl07-nova-notifications-v1",onboarded:"bl07_onboarded_v2",busRoute:"classbl07-nova-bus-route-v1",leavingSoon:"classbl07-nova-leaving-soon-v1",attendance:"classbl07-nova-attendance-v1",dishes:"classbl07-nova-dishes-v1",exams:"classbl07-nova-exams-v1",messNote:"classbl07-nova-mess-note-v1",trips:"classbl07-nova-trips-v1"};
const COURSE_COLORS={SM:"#4a90d9",DBST:"#3b4ea8",AIB:"#7c5cd6",OS:"#a855c7",CV:"#d1479b",PM:"#c2415c",POM:"#d4632f",CB:"#c8961a",SBM:"#8a9b2e",NWW:"#4fa54f",MAAS:"#1f7a4d",ACC:"#2fb896",IS:"#35b8c4",MBGAI:"#e3b65c",FSA:"#5ab0e8",MFSA:"#b88ae8",GC:"#ef7a66",SI:"#43bd94",EPIS:"#ec86bd"};
const HOLIDAYS=Object.freeze({"2026-08-15":"Independence Day",...(window.TERM4_HOLIDAYS||{})});
const SESSION_KINDS={
  lecture:{label:"Lecture",color:"#5b9fe3"},
  project:{label:"Team project",color:"#2fa882"},
  guest:{label:"Guest session",color:"#b586e0"},
  visit:{label:"Offsite",color:"#e0624f"},
  ceremony:{label:"Programme",color:"#8e97ad"}
};
/* Matched against the session title, most specific first: "Team Project Introduction"
   has to land on project rather than on the ceremony rule for "Introduction". */
function sessionKind(c){
  const t=String((c&&c.course)||"").toLowerCase();
  if(/company visit|site visit|winery|factory/.test(t))return"visit";
  if(/guest speaker|pre-placement|panel/.test(t))return"guest";
  if(/team project|group work|presentation/.test(t))return"project";
  if(/program(me)? (welcome|closing|opening)|welcome dinner|closing ceremony/.test(t))return"ceremony";
  return"lecture";
}
const kindOf=c=>SESSION_KINDS[sessionKind(c)]||SESSION_KINDS.lecture;
const APP_TZ="Asia/Kolkata";
/* Resolved per date rather than hardcoded: Spain is CEST (+02:00) during the
   module and CET (+01:00) once the clocks change on 25 October. */
/* Constructing an Intl.DateTimeFormat resolves locale and time-zone data and is one
   of the most expensive calls the platform offers. Every one of these used to be built
   fresh on each call, in the hottest paths in the app - tzOffsetMinutes runs for every
   date the app touches, which with a term of sessions and a full re-render is
   thousands of times. Built once per distinct option set instead. */
const _dtfCache=new Map();
function dtf(locale,opts,key){
  const k=key||locale+"|"+JSON.stringify(opts);
  let f=_dtfCache.get(k);
  if(!f){f=new Intl.DateTimeFormat(locale,opts);_dtfCache.set(k,f)}
  return f;
}
const ISO_FMT_OPTS={timeZone:APP_TZ,year:"numeric",month:"2-digit",day:"2-digit"};
/* The zone offset only changes at a daylight-saving boundary, and those fall on the
   hour, so one lookup per hour of real time is exact while collapsing thousands of
   calls into a handful. */
const _tzOffsetCache=new Map();
function tzOffsetMinutes(date){
  const hour=Math.floor(date.getTime()/3600000);
  const hit=_tzOffsetCache.get(hour);
  if(hit!==undefined)return hit;
  const p=dtf("en-US",{timeZone:APP_TZ,timeZoneName:"longOffset"},"tzoff").formatToParts(date).find(x=>x.type==="timeZoneName");
  const m=/GMT([+-])(\d{2}):?(\d{2})?/.exec(p?p.value:"");
  let mins=0;
  if(m){mins=Number(m[2])*60+Number(m[3]||0);if(m[1]==="-")mins=-mins}
  /* A term spans a few thousand hours; the cap only stops a tab left open for months
     from growing the map without bound. */
  if(_tzOffsetCache.size>8192)_tzOffsetCache.clear();
  _tzOffsetCache.set(hour,mins);
  return mins;
}
/* A real instant for a wall-clock time in Barcelona. Guess as UTC, then shift by
   the zone's offset at that instant. */
function zoned(iso,hhmm="12:00"){
  const guess=new Date(`${iso}T${hhmm}:00Z`);
  return new Date(guess.getTime()-tzOffsetMinutes(guess)*60000);
}
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function haptic(ms=12){try{navigator.vibrate?.(ms)}catch(e){}}
const canonical=c=>String(c||"").toUpperCase().replace(/^NWLB$/,"NWW").split("-")[0];
const colorFor=c=>COURSE_COLORS[canonical(c)]||"#7b8aa2";
const creditsFor=c=>((window.TERM4_COURSES||{})[canonical(c)]||{}).credits||0;
const venueOf=c=>c.venue||c.room||"Venue TBA";
function load(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch{return f}}
function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
function istParts(date=new Date()){const parts=dtf("en-CA",{timeZone:APP_TZ,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23",weekday:"long"},"istparts").formatToParts(date);return Object.fromEntries(parts.map(p=>[p.type,p.value]))}
function isoToday(){const p=istParts();return`${p.year}-${p.month}-${p.day}`}
function isoFromDate(d){const p=istParts(d);return`${p.year}-${p.month}-${p.day}`}
function weekdayKey(d=new Date()){return istParts(d).weekday.toLowerCase()}
function minutes(t){const[h,m]=String(t||"00:00").split(":").map(Number);return h*60+m}
function minsToTimeStr(m){return `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`}
function dateTime(c,w="startTime"){return zoned(c.dateIso,c[w]||c[w==="startTime"?"start":"end"])}
function fmtTime(t){const[h,m]=t.split(":").map(Number);return dtf("en-IN",{hour:"numeric",minute:"2-digit"},"hm").format(new Date(2026,0,1,h,m))}

function fmtDate(iso,o={weekday:"long",day:"numeric",month:"short"}){return dtf("en-IN",{...o,timeZone:APP_TZ}).format(zoned(iso,"12:00"))}
const EXAM_SLOT_LABELS={forenoon:"Forenoon",afternoon:"Afternoon",evening:"Evening"};
const examOn=iso=>examRows(iso).length>0;
function subjectSessions(code){const want=canonical(code);return state.classes.filter(c=>c.status!=="Cancelled"&&canonical(c.code)===want).sort((a,b)=>dateTime(a)-dateTime(b))}
/* The programme office numbers its own sessions and the feed carries that number, so
   it is used in preference to counting position in a list. The two agree today, but
   they stop agreeing the moment a session is inserted or cancelled — and the office's
   number is the one the attendance register uses. */
function subjectSessionOrdinal(c){
  if(!c||c.status==="Cancelled"||c.type==="General")return null;
  if(c.sessionNo)return c.sessionNo;
  const list=subjectSessions(c.code);const i=list.findIndex(x=>classIdentity(x)===classIdentity(c));
  return i<0?null:i+1;
}
function subjectSessionTotal(code){
  /* Counted from the timetable in use: the office adds and drops sessions through the term. */
  const l=subjectSessions(code);
  return Math.max(l.length,...l.map(c=>c.sessionNo||0))||((window.TERM4_COURSES||{})[canonical(code)]||{}).sessions||0;
}
function applyTermOverrides(list){
  const overrides=window.TERM4_OVERRIDES||[];
  if(!overrides.length)return list;
  return list.map(c=>{
    const hit=overrides.find(o=>
      canonical(o.code)===canonical(c.code)&&
      Number(o.sessionNo)===Number(c.sessionNo)&&
      (!o.dateIso||o.dateIso===c.dateIso));
    if(!hit)return c;
    return{...c,...(hit.status?{status:hit.status}:{}),...(hit.note?{overrideNote:hit.note}:{}),...(hit.faculty?{faculty:hit.faculty}:{})};
  });
}
function filteredClasses(){
  /* The standing quiz slot is a reserved hour with no course, faculty or room. It
     joins the day list so it blocks time like anything else, flagged so the renderers
     can draw it as an event rather than a session — and so course counts, progress and
     the faculty directory all ignore it. */
  /* A connected calendar wins: it is the reader's own enrolment and it is current.
     The compiled file is the fallback so an unconnected install still has a schedule
     rather than an empty app. The quiz slot is appended either way — it is batch-wide
     and does not appear as an invite. */
  const live=calSessions();
  return applyTermOverrides([...(live.length?live:(window.TERM4_CLASSES||[])),...(window.TERM4_EVENTS||[])])
    .slice()
    .sort((a,b)=>a.dateIso.localeCompare(b.dateIso)||minutes(a.startTime)-minutes(b.startTime)||String(a.code).localeCompare(String(b.code)));
}
const GOOGLE_CLIENT_ID="326019358906-4dpbtbmnp6rm6a7m8bikcir4a2pejiot.apps.googleusercontent.com";
const GOOGLE_CAL_SCOPE="https://www.googleapis.com/auth/calendar.readonly";
const GOOGLE_CAL_TOKEN_KEY="classbl07-nova-gcal-token-v1";
const GOOGLE_CAL_CACHE_KEY="classbl07-nova-gcal-schedule-v1";
/* ============ Schedule from the student's own Google Calendar ============
   The term schedule shipped as a compiled data file, which meant it was only ever
   this one student's timetable and only correct until the programme office changed
   something. Signing in reads the reader's own calendar instead, so the app works
   for any classmate on first open and stays current without a rebuild.

   Read-only scope, and nothing leaves the device: the events are parsed in the page,
   filtered down to class sessions, and cached in localStorage. Everything that is not
   a class session is discarded before anything is stored — a calendar holds a lot more
   than lectures and none of the rest is the app's business.

   The compiled file stays as the fallback, so an unconnected install still shows a
   schedule rather than an empty app. */
let _gcalTokenClient=null;
function getSavedCalToken(){
  try{
    const o=JSON.parse(localStorage.getItem(GOOGLE_CAL_TOKEN_KEY)||"null");
    if(o&&o.access_token&&(!o.expires_at||Date.now()<o.expires_at-60000))return o;
  }catch(e){}
  return null;
}
function loadCalCache(){try{return JSON.parse(localStorage.getItem(GOOGLE_CAL_CACHE_KEY)||"null")}catch(e){return null}}
function calSessions(){const c=loadCalCache();return c&&Array.isArray(c.sessions)?c.sessions:[]}

/* The programme office writes every invite the same way:
     "Session No: 7 - MBGAI(A)-SJ-(CR A3)"
   code, section, faculty initials and room, with the professor's name in the
   description. Anything that does not match this shape is not a class and is dropped
   on the spot. */
const GCAL_SESSION_RE=/^Session\s*No:\s*(\d+)\s*-\s*([A-Z0-9]+)\(([A-Z])\)-([A-Z]+)-\(([^)]*)\)/i;
function parseCalendarEvent(ev){
  const m=GCAL_SESSION_RE.exec(String(ev.summary||"").trim());
  if(!m)return null;
  if(!ev.start||!ev.start.dateTime||!ev.end||!ev.end.dateTime)return null;
  const [,sessionNo,code,section,,room]=m;
  const startParts=istParts(new Date(ev.start.dateTime)),endParts=istParts(new Date(ev.end.dateTime));
  const known=(window.TERM4_COURSES||{})[code.toUpperCase()]||{};
  /* Title case the organiser's shouty "ANUBHA SHEKHAR SINHA", but keep a name the
     term file already knows, since that one carries the full co-teacher credit. */
  const raw=String(ev.description||"").trim();
  const named=raw?"Prof. "+raw.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()):"";
  /* ...unless someone else is taking this session. */
  const faculty=!named||String(known.faculty||"").toLowerCase().includes(raw.toLowerCase())?known.faculty||named:named;
  return{
    dateIso:`${startParts.year}-${startParts.month}-${startParts.day}`,
    startTime:`${startParts.hour}:${startParts.minute}`,
    endTime:`${endParts.hour}:${endParts.minute}`,
    code:code.toUpperCase(),
    course:known.title||String(ev.organizer&&ev.organizer.displayName||code).replace(/^Term\s+\w+\s+/i,"").replace(/\s*\([A-Z]\)\s*$/,""),
    faculty,
    venue:`IIM Kozhikode \u00b7 ${room||"CR A3"}`,
    room:room||"CR A3",
    sessionNo:Number(sessionNo),
    type:"Elective",section:section.toUpperCase(),
    status:ev.status==="cancelled"?"Cancelled":"Scheduled"
  };
}
async function fetchCalendarSessions(token){
  const meta=window.TERM4_META||{};
  const timeMin=new Date(`${meta.startIso||"2026-10-26"}T00:00:00+05:30`).toISOString();
  const timeMax=new Date(`${meta.endIso||"2027-01-15"}T23:59:59+05:30`).toISOString();
  const out=[];let pageToken="";
  /* The API caps a page at 2500 and this term is ~120 events, but paging is cheap
     insurance against a busier calendar. */
  for(let guard=0;guard<10;guard++){
    const u=new URL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
    u.searchParams.set("timeMin",timeMin);u.searchParams.set("timeMax",timeMax);
    u.searchParams.set("singleEvents","true");u.searchParams.set("orderBy","startTime");
    u.searchParams.set("maxResults","2500");
    if(pageToken)u.searchParams.set("pageToken",pageToken);
    const r=await fetch(u,{headers:{Authorization:`Bearer ${token}`}});
    if(!r.ok){
      /* Google puts the actionable part in the body — "Calendar API has not been
         used in project N before or it is disabled", "insufficient scope", and so on.
         Swallowing it for a tidy message left nothing to act on. */
      let detail="";
      try{const b=await r.json();detail=(b&&b.error&&(b.error.message||b.error.status))||""}catch(e){}
      const err=new Error(detail||`HTTP ${r.status}`);
      err.status=r.status;err.detail=detail;
      throw err;
    }
    const d=await r.json();
    (d.items||[]).forEach(ev=>{const c=parseCalendarEvent(ev);if(c)out.push(c)});
    if(!d.nextPageToken)break;
    pageToken=d.nextPageToken;
  }
  /* Two calendars can carry the same session (the course calendar and the personal
     copy of its invite), so collapse on the identity the office gives it. */
  const seen=new Map();
  out.forEach(c=>seen.set(`${c.code}|${c.sessionNo}|${c.dateIso}|${c.startTime}`,c));
  return[...seen.values()].sort((a,b)=>a.dateIso.localeCompare(b.dateIso)||minutes(a.startTime)-minutes(b.startTime));
}
/* A change is worth interrupting for, including when the refresh that found it was a
   background one - that is the whole point of polling. The in-app bell always gets it;
   a system notification only goes out if permission was already granted for the
   leaving-soon alert, since silently asking for it here would be a poor trade. */
function announceScheduleChanges(changes){
  const first=changes[0];
  showToast(changes.length===1?`${first.title} · ${first.text}`:`${changes.length} schedule changes`);
  try{
    if(typeof Notification!=="undefined"&&Notification.permission==="granted"){
      new Notification(changes.length===1?first.title:`${changes.length} schedule changes`,
        {body:changes.length===1?first.text:changes.map(c=>c.title).join(", "),tag:"bl07-schedule",icon:"icons/icon-192.png"});
    }
  }catch(e){}
}
async function refreshCalendarSchedule({silent}={}){
  const tok=getSavedCalToken();
  if(!tok)return false;
  try{
    const sessions=await fetchCalendarSessions(tok.access_token);
    if(!sessions.length){if(!silent)showToast("No class sessions found in that calendar");return false}
    /* Every change the office makes now arrives through this fetch, so this is the only
       place that can notice one. Compared before the cache is overwritten. */
    const previous=(loadCalCache()||{}).sessions||[];
    const changes=diffSchedules(previous,sessions);
    localStorage.setItem(GOOGLE_CAL_CACHE_KEY,JSON.stringify({at:Date.now(),sessions}));
    if(changes.length){
      state.notifications=[...changes,...state.notifications].slice(0,40);
      save(KEYS.notifications,state.notifications);
    }
    state.classes=filteredClasses();renderAll();
    if(changes.length)announceScheduleChanges(changes);
    else if(!silent)showToast(`${sessions.length} sessions from your calendar`);
    return true;
  }catch(e){
    const d=String(e&&(e.detail||e.message)||"");
    /* 401 is an expired token and self-heals on reconnect, so it stays quiet. The
       rest are setup problems in the Google Cloud project that no amount of retrying
       will fix, so they are reported as they came. */
    if(!silent){
      if(e&&e.status===401)showToast("Calendar sign-in expired — connect again");
      else if(/has not been used|is disabled|SERVICE_DISABLED/i.test(d))showToast("Enable the Google Calendar API for this app's Cloud project");
      else if(/insufficient|scope|PERMISSION_DENIED|ACCESS_TOKEN_SCOPE/i.test(d))showToast("Calendar permission wasn't granted — reconnect and allow calendar access");
      else showToast(`Calendar: ${d.slice(0,90)||"unknown error"}`);
    }
    state.calError=d.slice(0,160);
    return false;
  }
}
/* prompt:"consent" forces the full Google consent screen every single time. That is
   right on a first connection and pure friction afterwards: the implicit flow issues
   no refresh token, so the hour-old token is simply gone the next day and picking up
   a schedule change meant sitting through consent again. A reconnect asks with
   prompt:"" instead, which Google answers with no UI at all when the person still has
   a session and has already granted access - the ordinary case. */
/* There is no silent token request in this flow, and chasing one was a mistake.
   Google Identity's token client answers requestAccessToken by opening a sign-in
   window; prompt:"" only means "do not force the consent screen again", not "do this
   invisibly". The old gapi.auth2 had an iframe-based prompt:"none", the current
   library does not. So a renewal attempted without the reader having just pressed
   something either opens a window out of nowhere or is blocked as a popup.

   Worse, the two bugs hid each other. The attempt at launch never ran at all, because
   app.js finishes before the async Google script defines window.google; fixing that
   race made the attempt start firing, and what it produced was the sign-in window on
   every open. The fix is not better timing - it is not asking. A token is requested
   only in direct response to a tap, and an expired one simply leaves the cached
   schedule on screen with the pill asking for a tap. */
function whenGoogleReady(timeout=8000){
  if(window.google&&window.google.accounts&&window.google.accounts.oauth2)return Promise.resolve(true);
  return new Promise(resolve=>{
    const deadline=Date.now()+timeout;
    const tick=()=>{
      if(window.google&&window.google.accounts&&window.google.accounts.oauth2)return resolve(true);
      if(Date.now()>deadline)return resolve(false);
      setTimeout(tick,100);
    };
    tick();
  });
}
async function connectGoogleCalendar({mode="consent",retry=false}={}){
  const ready=await whenGoogleReady(4000);
  return new Promise(resolve=>{
    let settled=false;
    const finish=v=>{if(!settled){settled=true;resolve(v)}};
    try{
      if(!ready){showToast("Google sign-in isn't available right now");return finish(false)}
      const client=window.google.accounts.oauth2.initTokenClient({
        client_id:GOOGLE_CLIENT_ID,
        scope:GOOGLE_CAL_SCOPE,
        callback:resp=>{
          if(resp.error){showToast(`Calendar sign-in: ${resp.error_description||resp.error}`);return finish(false)}
          /* Consent is per-scope and can be declined while still returning a token, so
             the granted list is the thing to check, not the presence of a token. */
          if(resp.scope&&resp.scope.indexOf("calendar")===-1){
            showToast("Calendar access wasn't granted — tick the calendar box when signing in");
            return finish(false);
          }
          localStorage.setItem(GOOGLE_CAL_TOKEN_KEY,JSON.stringify({access_token:resp.access_token,expires_at:Date.now()+resp.expires_in*1000}));
          finish(true);
        },
        error_callback:()=>finish(false)
      });
      /* "consent" re-shows the whole permission screen and is only right the first
         time. For a renewal, "" is tried first: where the browser still holds a Google
         session and the grant is already given, Google answers it by opening and
         closing its window without asking anything, so the day's first refresh costs a
         flash rather than a sign-in. It is only worth trying from inside a tap - a
         popup needs that - which is why this is not attempted at launch.

         When "" cannot be answered that way, the fallback runs inside the few seconds
         of activation the tap leaves behind, so its window is still allowed to open. */
      client.requestAccessToken({prompt:mode==="resume"&&!retry?"":mode==="resume"?"select_account":"consent"});
    }catch(err){
      if(mode==="consent")showToast("Calendar sign-in failed");
      finish(false);
    }
  });
}
function disconnectGoogleCalendar(){
  if(!confirm("Disconnect Google Calendar? The app will fall back to the built-in Term IV schedule."))return;
  const tok=getSavedCalToken();
  if(tok)fetch(`https://oauth2.googleapis.com/revoke?token=${tok.access_token}`,{method:"POST"}).catch(()=>{});
  localStorage.removeItem(GOOGLE_CAL_TOKEN_KEY);
  localStorage.removeItem(GOOGLE_CAL_CACHE_KEY);
  state.classes=filteredClasses();renderAll();
}
const compactAgo=ms=>{
  const mins=Math.max(0,Math.round(ms/60000));
  if(mins<1)return"just now";
  if(mins<60)return`${mins}m ago`;
  const hrs=Math.round(mins/60);
  if(hrs<24)return`${hrs}h ago`;
  const days=Math.round(hrs/24);
  return days===1?"yesterday":`${days}d ago`;
};
const CAL_POLL_MS=10*60e3;
let _calPollAt=0,_calPollInFlight=false;
async function maybeRefreshCalendar(){
  if(!calSessions().length)return;
  if(!getSavedCalToken())return;
  if(_calPollInFlight||Date.now()-_calPollAt<CAL_POLL_MS)return;
  _calPollInFlight=true;_calPollAt=Date.now();
  try{
    await refreshCalendarSchedule({silent:true})
  }finally{_calPollInFlight=false}
}
function enrolledCourses(){
  const map=window.TERM4_COURSES||{};
  const codes=[...new Set(state.classes.filter(isSession).map(c=>canonical(c.code)))];
  if(!codes.length)return Object.entries(map);
  return codes.sort().map(code=>[code,map[code]||{title:code,credits:0}]);
}
function classIdentity(c){return`${c.dateIso}|${c.startTime}|${canonical(c.code)}`}
const attendanceKey=c=>`${canonical(c.code)}|${c.sessionNo==null?c.dateIso:c.sessionNo}`;
function loadAttendance(){const v=load(KEYS.attendance,{});return v&&typeof v==="object"?v:{}}
function attendanceOf(c){return loadAttendance()[attendanceKey(c)]||null}
function setAttendance(c,value){
  const all=loadAttendance(),k=attendanceKey(c);
  if(value)all[k]=value;else delete all[k];
  save(KEYS.attendance,all);
  state.attendance=all;
}
function heldSessions(now=new Date()){
  return state.classes.filter(c=>isSession(c)&&c.status!=="Cancelled"&&dateTime(c,"endTime")<=now);
}
function attendanceFor(code,now=new Date()){
  const marks=loadAttendance();
  let held=0,attended=0,absent=0;
  heldSessions(now).forEach(c=>{
    if(code&&canonical(c.code)!==canonical(code))return;
    held++;
    const m=marks[attendanceKey(c)];
    if(m==="present")attended++;
    else if(m==="absent")absent++;
  });
  const marked=attended+absent;
  return{held,attended,absent,marked,unmarked:held-marked,pct:marked?Math.round(attended/marked*100):null};
}
const isSession=c=>c&&c.kind!=="event";
const scheduleKey=c=>`${canonical(c.code)}|${c.sessionNo==null?"":c.sessionNo}`;
function diffSchedules(oldList,newList){
  /* No previous reading means nothing has changed - it is a first load, and announcing
     120 "added" sessions would be noise, not news. */
  if(!oldList||!oldList.length)return[];
  const now=new Date();
  const label=c=>`${canonical(c.code)}${c.sessionNo?` S${c.sessionNo}`:""}`;
  const when=c=>`${fmtDate(c.dateIso,{weekday:"short",day:"numeric",month:"short"})} · ${fmtTime(c.startTime)}`;
  const mk=(type,c,title,text)=>({id:crypto.randomUUID(),classId:classIdentity(c),type,
    code:canonical(c.code),title,text,course:canonical(c.code),createdAt:Date.now(),read:false});
  const oldMap=new Map(oldList.filter(isSession).map(c=>[scheduleKey(c),c]));
  const out=[],seen=new Set();
  newList.filter(isSession).forEach(c=>{
    const k=scheduleKey(c);seen.add(k);
    /* Nothing useful to say about a session that has already finished. */
    if(dateTime(c,"endTime")<=now)return;
    const old=oldMap.get(k);
    if(!old){out.push(mk("added",c,`${label(c)} added`,when(c)));return}
    if(old.status!=="Cancelled"&&c.status==="Cancelled"){out.push(mk("cancelled",c,`${label(c)} cancelled`,when(c)));return}
    if(old.dateIso!==c.dateIso||old.startTime!==c.startTime){
      out.push(mk("moved",c,`${label(c)} moved`,`Was ${when(old)} — now ${when(c)}`));return;
    }
    if((old.room||"")!==(c.room||"")&&c.room)
      out.push(mk("venue",c,`${label(c)} room changed`,`${when(c)} · ${esc(old.room||"—")} → ${esc(c.room)}`));
  });
  /* Gone from the feed entirely. To the reader that is a cancellation. */
  oldMap.forEach((c,k)=>{
    if(seen.has(k)||c.status==="Cancelled"||dateTime(c,"endTime")<=now)return;
    out.push(mk("cancelled",c,`${label(c)} cancelled`,when(c)));
  });
  return out.slice(0,12);
}
function announceDataChanges(){
  /* Only for the built-in table. A connected calendar diffs inside
     refreshCalendarSchedule, against the previous read of that same calendar - running
     both would report every difference between the two sources as a change. */
  if(calSessions().length)return[];
  const current=state.classes.filter(isSession);
  const previous=load(KEYS.snapshot,[]);
  const changes=diffSchedules(previous,current);
  if(changes.length){
    state.notifications=[...changes,...state.notifications].slice(0,40);
    save(KEYS.notifications,state.notifications);
  }
  save(KEYS.snapshot,current);
  return changes;
}

const MEAL_WINDOWS=[
  {key:"breakfast",label:"Breakfast",from:8*60},
  {key:"lunch",label:"Lunch",from:13*60},
  {key:"dinner",label:"Dinner",from:20*60}
];
const MEAL_FOCUS_MINS=180;
/* The meal on right now: one that started within the last three hours. Null outside
   those stretches - before breakfast, between services, and late at night. */
const mealServingAt=mins=>[...MEAL_WINDOWS].reverse().find(m=>mins>=m.from&&mins<m.from+MEAL_FOCUS_MINS)||null;
const mealNextAt=mins=>MEAL_WINDOWS.find(m=>mins<m.from)||null;
/* The meal a moment belongs to, for tinting today's pill and marking the tab worth
   opening — before 8am that is the breakfast still to come. */
const mealContextAt=mins=>mealServingAt(mins)||mealNextAt(mins)||MEAL_WINDOWS[0];
/* The one dish that answers "what's for dinner": the day's special over the staples, and
   for breakfast (a plain list, no specials) simply the first thing on it. Shared by the
   Home strip, the meal tabs and the week grid so all three name the same dish. */
function icsEscape(t){return String(t||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")}
/* RFC 5545 caps a content line at 75 octets; folded continuation lines start with a
   single space. Long session titles go well past that. */
function icsFold(line){
  if(line.length<=73)return line;
  const out=[];let rest=line;
  out.push(rest.slice(0,73));rest=rest.slice(73);
  while(rest.length>72){out.push(" "+rest.slice(0,72));rest=rest.slice(72)}
  if(rest)out.push(" "+rest);
  return out.join("\r\n");
}
function icsStamp(iso,hhmm){return`${iso.replace(/-/g,"")}T${String(hhmm||"00:00").replace(":","")}00`}
function icsFrom(list){
  const now=new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//BL07//Term Planner//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:BL07 Term IV"];
  list.forEach((c,i)=>{
    const desc=[c.faculty,kindOf(c).label,c.notes].filter(Boolean).join(" \u00b7 ");
    lines.push("BEGIN:VEVENT",
      `UID:${c.dateIso}-${String(c.startTime).replace(":","")}-${i}@bl07`,
      `DTSTAMP:${now}`,
      `DTSTART:${icsStamp(c.dateIso,c.startTime)}`,
      `DTEND:${icsStamp(c.dateIso,c.endTime)}`,
      icsFold(`SUMMARY:${icsEscape(`${canonical(c.code)} \u00b7 ${c.course}`)}`),
      icsFold(`LOCATION:${icsEscape(venueOf(c))}`));
    if(desc)lines.push(icsFold(`DESCRIPTION:${icsEscape(desc)}`));
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
function downloadClassIcs(c){
  const text=icsFrom([c]);
  const blob=new Blob([text],{type:"text/calendar;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=`${canonical(c.code)}-${c.dateIso}.ics`;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  showToast("Added to your calendar app");
}
/* All-day entries: the sheet says forenoon or afternoon, not a clock time. */
function downloadExamIcs(){
  const now=new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z",flat=d=>d.replace(/-/g,""),L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//BL07//Term Planner//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:BL07 exams"];
  myExams().forEach(e=>L.push("BEGIN:VEVENT",`UID:exam-${e.date}-${e.slot}-${loose(e.subject).slice(0,24)}@bl07`,`DTSTAMP:${now}`,`DTSTART;VALUE=DATE:${flat(e.date)}`,`DTEND;VALUE=DATE:${flat(addDays(e.date,1))}`,icsFold(`SUMMARY:${icsEscape(`Exam (${slotName(e).toLowerCase()}): ${e.subject}`)}`),icsFold(`DESCRIPTION:${icsEscape("Be there 15 minutes early with your ID card. Time and room to be announced by the Programmes Office.")}`),"END:VEVENT"));
  const url=URL.createObjectURL(new Blob([[...L,"END:VCALENDAR"].join("\r\n")],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");
  a.href=url;a.download="BL07-exams.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);showToast("Exams saved for your calendar");
}
function busStopLabel(stop){
  if(stop==="Phase V Campus")return"Phase 5";
  if(stop==="PGP Auditorium")return"Auditorium";
  return stop;
}
/* A native select cannot ellipsise, it just cuts: at phone width the From box read
   "C&D Housir". Prose keeps the full name; the two pickers and the tightest chips use
   this shorter one, which is what people say out loud anyway. */
function busStopShort(stop){
  if(stop==="C&D Housing")return"C&D";
  if(stop==="Arjuna Statue")return"Arjuna";
  return busStopLabel(stop);
}

function routeStops(bus){
  if(bus.stops?.length)return bus.stops.map(s=>s.name);
  const from=bus.from;
  const to=bus.to;

  // Internal shuttle routes.
  if(from==="C&D Housing"&&to==="PGP Auditorium"){
    return["C&D Housing","Phase V Campus","PGP Auditorium"];
  }
  if(from==="PGP Auditorium"&&to==="C&D Housing"){
    return["PGP Auditorium","Phase V Campus","C&D Housing"];
  }
  if(from==="Main Gate"&&to==="PGP Auditorium"){
    return["Main Gate","C&D Housing","Phase V Campus","PGP Auditorium"];
  }
  if(from==="PGP Auditorium"&&to==="Main Gate"){
    return["PGP Auditorium","Phase V Campus","C&D Housing","Main Gate"];
  }

  // Safe fallback for any future timetable entry.
  const stops=[from];
  if(bus.via&&!stops.includes(bus.via)&&bus.via!==to)stops.push(bus.via);
  if(!stops.includes(to))stops.push(to);
  return stops;
}

/* The timetable only records one departure time per bus — its origin stop. A rider
   boarding further down the route (e.g. Phase V on a Main Gate service) shouldn't see
   that bus as "gone" the moment its origin time passes; it hasn't reached them yet.
   Estimated minutes-per-hop, since the source data has no real intermediate timings. */
/* How long each leg of the corridor takes, measured from the clock times the official
   sheet prints against intermediate stops: Main Gate to C&D Housing 5 minutes, C&D
   Housing to Phase V 5, Main Gate to Phase V 10 (which agrees with those two), PGP
   Auditorium to Phase V 5. Every adjacent leg is five minutes, in either direction.

   This used to be guessed from a stop's POSITION in the trip - the first hop of a
   four-stop trip was assumed to be the long one, at 10 minutes. That is not a property
   of position, and it was wrong: on a Main Gate service it put C&D Housing ten minutes
   out instead of five. The ordinary sheet hid it, because the stops it prints a time
   against are exactly the ones the estimate would have got wrong. The Inter-IIM sheet
   prints no intermediate times at all, so nothing hid it there, and every four-stop
   service on those days had its boarding time out by five to ten minutes. */
const BUS_LEG_MINUTES={
  "PGP Auditorium|Phase V Campus":5,
  "Phase V Campus|C&D Housing":5,
  "C&D Housing|Main Gate":5
};
function legMinutes(a,b){
  const v=BUS_LEG_MINUTES[`${a}|${b}`]??BUS_LEG_MINUTES[`${b}|${a}`];
  return v==null?5:v;
}
/* The clock time of an instant, in app time - for a departure that is computed rather
   than read off the sheet. */
function hhmmOf(date){const p=istParts(date);return`${p.hour}:${p.minute}`}
/* A service is shown at its own departure time, wherever you board it. The 3:30 from
   Main Gate is "the 3:30" to someone getting on at Phase V too - that is how the
   timetable is published and how people say it - so nothing is ever added to a
   service's printed time.

   This includes the twelve trips where the sheet prints a second clock time against an
   intermediate stop. Those are real published times, and an earlier version used them,
   but it meant the same bus was called 3:30 or 3:40 depending on which stop you had
   selected, which is worse than being a few minutes early. One service, one time.

   This is the single seam where that decision lives: everything that positions, orders
   or counts down to a departure goes through here. The printed intermediate times are
   still in campus-data.js if the rule is ever reversed. */
function stopOffsetMinutes(){return 0}
/* How long the ride itself takes, which is a different question from when to be at the
   stop. Used to work out whether a bus still gets you to a class in time, where
   assuming you arrive the moment you board would promise a class you would miss. */
/* A service that has just left its origin may not have reached the stop you are
   standing at yet, so the board reports when it left rather than calling it gone.

   What this deliberately does NOT do is claim the bus is still coming. The only thing
   known here is the printed departure from its origin; where the bus is now is a guess
   built on five minutes a leg, and a guess that runs slow tells you to wait for a bus
   that has already passed. Standing at a stop for nothing is a worse outcome than
   setting off walking, so the line states the fact and leaves the judgement to the
   rider, who can see the road.

   The window is short and fixed for the same reason - ten minutes at the outside,
   and never longer than the ride itself, so a one-stop hop does not advertise for ten
   minutes. Past that the service reads as gone, because by then it almost certainly
   is. Returns how many minutes ago it left, or 0 when the line does not apply. */
const ON_WAY_MAX_MINS=10;
function enRouteMinutes(bus,stop,now=new Date(),dayIso=null){
  if(!bus)return 0;
  const left=serviceDepartureAt(bus,stop,now,dayIso);
  const ride=travelMinutes(bus,bus.from,stop);
  if(bus.from!==stop&&!ride)return 0;
  /* From your own stop it is news for the full ten minutes: you want to know you just missed it. */
  const window=ride?Math.min(ride,ON_WAY_MAX_MINS):ON_WAY_MAX_MINS;
  const ago=(now-left)/60000;
  return ago>=0&&ago<window?Math.max(1,Math.floor(ago)):0;
}
function travelMinutes(bus,from,to){
  const stops=routeStops(bus),i=stops.indexOf(from),j=stops.indexOf(to);
  if(i<0||j<=i)return 0;
  let total=0;
  for(let k=i+1;k<=j;k++)total+=legMinutes(stops[k-1],stops[k]);
  return total;
}
function isMainGateService(bus){return bus.from==="Main Gate"||bus.to==="Main Gate"}
const BUS_STOPS=["C&D Housing","Phase V Campus","PGP Auditorium","Main Gate","Arjuna Statue"];
function serviceSupports(bus,from,to){
  const stops=routeStops(bus);
  const fromIndex=stops.indexOf(from);
  const toIndex=stops.indexOf(to);
  return fromIndex>=0&&toIndex>fromIndex;
}

/* ===== Which bus timetable is in force =====
   The institute replaces the whole campus timetable on an event day rather than adding
   to it, so a special day is a different list, not a modified one. Every reader of the
   bus data goes through here, because the day in question is not always today: the
   "leave by" line on Home is about the day the class is on. */
/* A bus timetable's day does not end at midnight. The 14 November sheet runs through to
   1:10am, and those small-hours services belong to the night of the 14th - not to the
   morning of the 14th, twenty-three hours earlier, which is where sorting them by clock
   time alone puts them. Reading a 12:10am service as "already gone" at 11pm is exactly
   the wrong answer on the one night people are out late.

   So the bus day runs 3am to 3am. Everything that asks which sheet is in force, which
   service is the last one, and when a service actually departs, measures from there. */
const BUS_DAY_START_MIN=180;
function busDayInfo(iso){return (window.CAMPUS_DATA?.busDays||{})[iso]||null}
function busServiceDateIso(now=new Date()){
  return dtf("en-CA",ISO_FMT_OPTS,"iso").format(new Date(now.getTime()-BUS_DAY_START_MIN*60000));
}
/* Where a service sits in its own day: a 1:10am run is minute 1510 of the day before,
   not minute 70 of this one. */
function serviceMinutes(bus){const m=minutes(bus.time);return m<BUS_DAY_START_MIN?m+1440:m}
/* ...and when it actually leaves, as an instant. Measured from midnight at the start of
   the bus day it belongs to, so it is right from either side of midnight: a 1:10am
   service on the 14th's sheet is the 15th at 1:10am whether you ask at 10pm or at
   half past midnight, and the 11:10pm service is the 14th either way. Patching clock
   dates with a "tomorrow" flag got the first of those right and the second wrong. */
function serviceDepartureAt(bus,stop,now=new Date(),dayIso=null){
  const iso=dayIso||busServiceDateIso(now);
  const at=serviceMinutes(bus)+stopOffsetMinutes(bus,stop);
  return new Date(zoned(iso,"00:00").getTime()+at*60000);
}
/* The bus day after this one - which on 15 November is a different sheet from the 14th,
   so "nothing left tonight, next one is..." has to be answered from the right list. */
function nextBusDayIso(iso){
  const d=zoned(iso,"12:00");d.setDate(d.getDate()+1);
  return dtf("en-CA",ISO_FMT_OPTS,"iso").format(d);
}
function busesForDate(iso){
  const special=(window.CAMPUS_DATA?.busByDate||{})[iso];
  return special&&special.length?special:(window.CAMPUS_DATA?.bus||[]);
}
function busesToday(){return busesForDate(busServiceDateIso())}
/* Last-departure-of-the-day flag, computed per route direction (from -> to) straight off
   the sorted bus array. Memoised per date, because a special day has its own last
   departures and a cache keyed on nothing would carry yesterday's answer into it. */
const _lastBusKeys=new Map();
function lastBusKeys(iso=busServiceDateIso()){
  const hit=_lastBusKeys.get(iso);
  if(hit)return hit;
  const byDirection=new Map();
  busesForDate(iso).forEach(b=>{
    const key=`${b.from}→${b.to}`,cur=byDirection.get(key);
    if(!cur||serviceMinutes(b)>serviceMinutes(cur))byDirection.set(key,b);
  });
  const set=new Set([...byDirection.values()].map(b=>`${b.time}|${b.from}|${b.to}`));
  _lastBusKeys.set(iso,set);
  return set;
}
function isLastBus(bus,iso=busServiceDateIso()){return lastBusKeys(iso).has(`${bus.time}|${bus.from}|${bus.to}`)}

/* =====================================================================
   Interface. Everything above is shared with the current app, unchanged:
   same storage keys, same calendar, attendance and bus rules.
   ===================================================================== */
const TABS=["today","schedule","mess","bus"];
const q=new URLSearchParams(location.search);
const state={tab:"today",view:"week",classes:[],profile:load(KEYS.profile,{name:""}),notifications:load(KEYS.notifications,[]),
  day:isoToday(),month:isoToday().slice(0,7),messDay:isoToday(),meal:null,calError:"",
  busFrom:load(KEYS.busRoute,{}).from||"C&D Housing",busTo:load(KEYS.busRoute,{}).to||"PGP Auditorium",
  weekMeal:"",attendance:null,lastToday:isoToday(),dishes:new Set([].concat(load(KEYS.dishes,[])).filter(x=>typeof x==="string")),shareUrl:"",shareBlob:null,shareKind:"day"};
const scrollAt={};
function showToast(message){
  const t=$("#toast");t.textContent=message;t.classList.add("on");
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove("on"),2800);
}
function renderAll(){render(true)}

/* ---- small helpers ---- */
const I={
  left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9.5 5 7 7-7 7"/>',down:'<path d="m6 9.5 6 6 6-6"/>',
  swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',refresh:'<path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/>',
  heart:'<path d="M12 20S4 15.2 4 9.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.4C20 15.2 12 20 12 20Z"/>',bus:'<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 17v2.5M16 17v2.5M8 14h.01M16 14h.01"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  book:'<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5zM5 20.5A2.5 2.5 0 0 0 7.5 21H19"/>',
  share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const addDays=(iso,n)=>{const d=zoned(iso,"12:00");d.setDate(d.getDate()+n);return isoFromDate(d)};
const mondayOf=iso=>addDays(iso,-((zoned(iso,"12:00").getDay()+6)%7));
const nowMins=()=>{const p=istParts();return Number(p.hour)*60+Number(p.minute)};
const dayKey=iso=>weekdayKey(zoned(iso,"12:00"));
const tidy=t=>{const m=/^(.*?)\s*([ap]m)$/i.exec(fmtTime(t));return m?[m[1],m[2].toLowerCase()]:[fmtTime(t),""]};
const longSpan=mins=>{mins=Math.max(1,Math.round(mins));if(mins<60)return`${mins} min`;const h=Math.floor(mins/60),m=mins%60;return m?`${h}h ${m}m`:`${h} hour${h===1?"":"s"}`};
const roomText=c=>c.room||(/cr\s+[\w-]+/i.exec(c.venue||"")||[""])[0];
const nameOf=c=>isSession(c)?c.course:c.title||c.course;
const onDay=iso=>state.classes.filter(c=>c.dateIso===iso);
/* End-term papers. Yours are the ones that match your courses, plus or minus what you tick. */
const examId=e=>`${e.date}|${e.slot}|${e.subject}`;
const loose=t=>String(t||"").toLowerCase().replace(/[^a-z]/g,"").replace(/s(?=analysis)/,"");
function isMine(e){
  const set=load(KEYS.exams,{})[examId(e)];if(typeof set==="boolean")return set;
  return state.classes.some(c=>isSession(c)&&((e.code&&canonical(c.code)===e.code)||loose(c.course)===loose(e.subject)));
}
const allExams=()=>(window.TERM4_EXAMS||[]);
const myExams=()=>allExams().filter(isMine);
const slotName=e=>EXAM_SLOT_LABELS[e.slot];
/* The sheet gives no clock times, so a paper counts as over only once its half of the day is. */
const examOver=(e,today=isoToday(),m=nowMins())=>e.date<today||(e.date===today&&m>=(e.slot==="forenoon"?780:1080));
const nextExam=()=>myExams().find(e=>!examOver(e))||null;
const daysTo=iso=>Math.round((zoned(iso,"12:00")-zoned(isoToday(),"12:00"))/864e5);
const inDays=iso=>{const k=daysTo(iso);return k<0?"Done":k===0?"Today":k===1?"Tomorrow":`In ${k} days`};
const examRows=iso=>{const old=(window.EXAM_DATA||[]).find(e=>e.date===iso);return[...(old?Object.entries(old.slots).map(([slot,x])=>({date:iso,slot,...x})):[]),...myExams().filter(e=>e.date===iso)]};
const examRow=e=>`<button class="row ${examOver(e)?"past":""}" data-sheet="exams"><span class="t exam">${slotName(e)==="Forenoon"?"Fore&shy;noon":"After&shy;noon"}</span><i style="background:${colorFor(e.code)}"></i><span class="x"><b>${esc(e.subject)}</b><span>End-term exam</span></span></button>`;
const phaseNow=()=>{const f=q.get("sky");if(["morning","afternoon","evening","night"].includes(f))return f;const m=nowMins();return m>=300&&m<660?"morning":m>=660&&m<1020?"afternoon":m>=1020&&m<1140?"evening":"night"};
/* Only touches the page when something really changed, so the clock can tick without
   disturbing a scroll, a focus ring or a finger already on its way down. */
function put(sel,html){const el=typeof sel==="string"?$(sel):sel;if(el&&el._h!==html){el._h=html;el.innerHTML=html}}

/* the dark pill in a row of choices slides to the one you picked */
function glide(sel,n,i){const e=$(sel);e.classList.add("glide");e.style.setProperty("--n",n);e.style.setProperty("--p",Math.max(0,i))}
/* Motion runs only when you do something. The class is taken off afterwards so the
   clock's own refreshes never replay it. */
function play(sel,cls){
  const el=typeof sel==="string"?$(sel):sel;if(!el)return;
  el.classList.remove("rise","from-l","from-r");void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el._p);el._p=setTimeout(()=>el.classList.remove(cls),750);
}
/* Digits that changed roll over, like a departure board. Unchanged ones stay still. */
const _roll={};
function roll(str,key){
  str=String(str);const old=_roll[key];_roll[key]=str;
  if(old==null||old===str||calm())return esc(str);
  const pad=str.length-old.length;
  return[...str].map((c,i)=>{const o=old[i-pad]||"";return/\d/.test(c)&&o!==c?`<span class="dg1" data-o="${/\d/.test(o)?o:""}">${c}</span>`:esc(c)}).join("");
}
/* numbers run up to their value the first time a page shows them */
function countUp(root){
  if(calm())return;$$("[data-n]",root).forEach(e=>{const to=+e.dataset.n,t0=performance.now();if(!(to>2))return;const f=t=>{const k=Math.min(1,(t-t0)/750);e.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1&&e.isConnected)requestAnimationFrame(f)};f(t0)});
}
/* a little burst where you tapped */
function burst(el,cols){
  if(calm()||!el||!el.animate)return;const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
  for(let i=0;i<12;i++){const p=document.createElement("i"),a=i/12*6.283,r=26+Math.random()*26;p.className="spk";p.style.cssText=`left:${x}px;top:${y}px;background:${cols[i%cols.length]}`;(sheet.open?sheet:document.body).append(p);
    p.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.2)`,opacity:0}],{duration:560,easing:"cubic-bezier(.15,.8,.3,1)"}).onfinish=()=>p.remove()}
}
/* ---- sky: follows the clock, light by day and dark from sunset ---- */
const BAR={morning:"#9DBFD9",afternoon:"#5BAAD4",evening:"#33265F",night:"#080D28"};
const skyMins=()=>({morning:500,afternoon:850,evening:1075,night:1290})[q.get("sky")]||nowMins();
/* Where the sun or the moon is, as a share of the picture. Up from behind the hills, over
   the tower, down behind the far roof: roughly half past six to ten past six here. */
function orb(m){
  const day=m>=300&&m<1140,n=m<300?m+1440:m,t=day?(m-390)/700:(n-1140)/600,k=Math.max(-.04,Math.min(1.04,t)),h=Math.max(0,Math.sin(Math.PI*Math.max(0,Math.min(1,k))));
  return{day,x:(day?150+k*162:228+k*96)/430*100,y:(k<0||k>1?262:246-118*Math.pow(h,.75))/350*100};
}
const LIGHTS=[[84,65],[21,67],[70,66],[46,73],[80,77],[34,78]];   /* where the campus lights come on, in order */
let _sky="";
function paintSky(){
  const p=phaseNow(),root=document.documentElement,m=skyMins(),o=orb(m),on=p==="evening"?Math.max(0,Math.min(7,Math.floor((m-1035)/13)+1)):0;
  if(root.dataset.sky!==p){
    /* the old sky melts into the new one */
    const v=$(`#tab-${state.tab} .view`);
    if(v&&!calm()&&!document.hidden){const c=v.cloneNode(true),st=getComputedStyle(v.querySelector(".land")).backgroundImage;c.classList.add("melt");c.querySelector(".land").style.backgroundImage=st;v.after(c);setTimeout(()=>c.remove(),1900)}
    root.dataset.sky=p;$('meta[name="theme-color"]').content=BAR[p];
  }
  const key=[p,o.x.toFixed(1),o.y.toFixed(1),on].join();if(key===_sky)return;
  const set=()=>{root.style.setProperty("--sx",o.x.toFixed(2)+"%");root.style.setProperty("--sy",o.y.toFixed(2)+"%");$$(".lit").forEach(l=>[...l.children].forEach((e,i)=>e.classList.toggle("on",i<on)))};
  if(!_sky&&!calm()){root.style.setProperty("--sx",(o.x-7).toFixed(2)+"%");root.style.setProperty("--sy","76%");requestAnimationFrame(()=>requestAnimationFrame(()=>{root.classList.add("alive");set()}))}
  else{root.classList.add("alive");set()}
  _sky=key;
}

/* ---- what changed, said on the class itself ---- */
const _usual=new WeakMap();
function usualRoom(c){
  let m=_usual.get(state.classes);
  if(!m){const n={};state.classes.filter(isSession).forEach(x=>{const k=canonical(x.code),r=roomText(x);if(r)((n[k]=n[k]||{})[r]=(n[k][r]||0)+1)});
    m={};for(const k in n){const [a,b]=Object.entries(n[k]).sort((x,y)=>y[1]-x[1]);if(!b||a[1]>=b[1]*2)m[k]=a[0]}_usual.set(state.classes,m)}
  return m[canonical(c.code)]||"";
}
function tagsOf(c){
  if(c.status==="Cancelled")return[["bad","Cancelled"]];
  if(!isSession(c)||dateTime(c,"endTime")<=new Date())return[];
  const id=classIdentity(c),mine=state.notifications.filter(n=>n.classId===id),out=[],mv=mine.find(n=>n.type==="moved"),was=mv&&/^Was (.+?) — now /.exec(mv.text);
  if(mv)out.push(["warn",was?`Moved, was ${was[1].replace(" · ",", ")}`:"Moved"]);
  const room=roomText(c),usual=usualRoom(c);
  if(room&&usual&&room!==usual)out.push(["warn",`In ${room}, not the usual ${usual}`]);
  else if(room&&mine.some(n=>n.type==="venue"))out.push(["warn",`Room changed to ${room}`]);
  if(!out.length&&mine.some(n=>n.type==="added"))out.push(["new","Newly added"]);
  return out;
}
const tagHtml=c=>{const t=tagsOf(c);return t.length?`<span class="tags">${t.map(([k,x])=>`<i class="tag ${k}">${esc(x)}</i>`).join("")}</span>`:""};

/* ---- Today ---- */
function nextUp(now){
  return state.classes.filter(c=>c.status!=="Cancelled"&&dateTime(c,"endTime")>now).sort((a,b)=>dateTime(a)-dateTime(b))[0]||null;
}
function dayWord(iso){
  const today=isoToday();
  return iso===today?"Today":iso===addDays(today,1)?"Tomorrow":fmtDate(iso,{weekday:"short",day:"numeric",month:"short"});
}
function markWord(c){const m=attendanceOf(c);return m==="present"?"Attended":m==="absent"?"Missed":"Done"}
function classRow(c,now){
  const [t,ap]=tidy(c.startTime),done=dateTime(c,"endTime")<=now,off=c.status==="Cancelled";
  const sub=done?(isSession(c)&&!off?markWord(c):off?roomText(c):"Done"):isSession(c)?[roomText(c),c.faculty].filter(Boolean).join(", "):`Until ${fmtTime(c.endTime)}`;
  return`<button class="row ${done||off?"past":""} ${off?"off":""}" data-class="${esc(classIdentity(c))}"><span class="t">${esc(t)}<small>${esc(ap)}</small></span><i style="background:${colorFor(c.code)}"></i><span class="x"><b>${esc(nameOf(c))}</b><span>${esc(sub)}</span>${tagHtml(c)}</span></button>`;
}
/* the day drawn to scale: coloured blocks are classes, the spaces between are yours */
function ribbon(list,now){
  const L=list.filter(c=>c.status!=="Cancelled");if(L.length<2)return"";
  const a=Math.min(...L.map(c=>minutes(c.startTime))),b=Math.max(...L.map(c=>minutes(c.endTime))),w=Math.max(1,b-a),pc=m=>((m-a)/w*100).toFixed(2);
  let at=a,h="";
  L.forEach(c=>{const s=minutes(c.startTime),e=minutes(c.endTime),wide=(e-s)/w*100,code=isSession(c)?canonical(c.code):"Quiz";
    if(s-at>=25)h+=`<span class="fr" style="left:${pc(at)}%;width:${((s-at)/w*100).toFixed(2)}%">${(s-at)/w>.15?`${longSpan(s-at)}${(s-at)/w>.27?" free":""}`:""}</span>`;
    h+=`<button class="bl ${dateTime(c,"endTime")<=now?"past":""} ${isSession(c)?"":"slot"}" style="left:${pc(s)}%;width:${wide.toFixed(2)}%;--c:${colorFor(c.code)}" data-class="${esc(classIdentity(c))}" aria-label="${esc(nameOf(c))}, ${esc(fmtTime(c.startTime))}">${wide*2.7>code.length*8+6?esc(code):""}</button>`;at=Math.max(at,e)});
  const m=nowMins(),mark=L[0].dateIso===isoToday()&&m>=a&&m<=b?`<i class="nw" style="left:${pc(m)}%"></i>`:"";
  return`<div class="rib"><div class="tr">${h}${mark}</div><p><span>${esc(fmtTime(minsToTimeStr(a)))}</span><span>${esc(fmtTime(minsToTimeStr(b)))}</span></p></div>`;
}
function dayCount(list){
  const L=list.filter(c=>c.status!=="Cancelled"),k=L.filter(isSession).length,z=L.length-k;
  return[k?`${k} class${k===1?"":"es"}`:"",z?`${k?"a ":"A "}quiz slot`:""].filter(Boolean).join(" and ")||"No classes";
}
function freeLine(list,now){
  const L=list.filter(c=>c.status!=="Cancelled"&&dateTime(c,"endTime")>now),n=L[0];
  return n&&dateTime(n)>now?`Free until ${fmtTime(n.startTime)}`:"";
}
/* The menu for a date: the weekly sheet, with any special meal announced for that day on top. */
function menuFor(iso){const base=CAMPUS_DATA.mess[dayKey(iso)],sp=(CAMPUS_DATA.messByDate||{})[iso];return sp?{...base,...sp}:base}
function mealMains(menu,key){
  const m=menu[key];if(m.special)return m.mains;
  if(key==="breakfast")return m.slice(0,2);
  if(key==="lunch")return[m.splVeg,m.fishEgg].filter(Boolean).length?[m.splVeg,m.fishEgg].filter(Boolean):[m.items[4],m.sweet].filter(Boolean);
  return[m.veg,m.nonVeg].filter(Boolean).length?[m.veg,m.nonVeg].filter(Boolean):[m.items[2],m.dessert].filter(Boolean);
}
const PIC={
  meal:'<svg class="pic" viewBox="0 0 64 56" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="steam"><path d="M22 20q-4-5 0-9t0-8"/><path d="M34 20q-4-5 0-9t0-8"/><path d="M46 20q-4-5 0-9t0-8"/></g><path d="M6 27h56a28 24 0 0 1-16 22H22A28 24 0 0 1 6 27Z" fill="currentColor"/><rect x="24" y="50" width="20" height="4" rx="2" fill="currentColor"/></svg>',
  bus:'<svg class="pic" viewBox="0 0 74 46" aria-hidden="true"><rect x="2" y="2" width="68" height="34" rx="8" fill="currentColor"/><g class="gls"><rect x="8" y="9" width="12" height="11" rx="2"/><rect x="24" y="9" width="12" height="11" rx="2"/><rect x="40" y="9" width="12" height="11" rx="2"/><path d="M56 9h9l3 11H56z"/></g><circle cx="18" cy="37" r="7" fill="currentColor"/><circle cx="54" cy="37" r="7" fill="currentColor"/><circle class="gls" cx="18" cy="37" r="3"/><circle class="gls" cx="54" cy="37" r="3"/></svg>'};
const joinDishes=a=>{const s=a.join(", ");return s.charAt(0)+s.slice(1).replace(/, ([A-Z])/g,(_,c)=>", "+c.toLowerCase())};
/* a special meal earns a row of its own until it is over */
function specialRows(iso,left){
  const menu=menuFor(iso),m=nowMins();
  return MEAL_WINDOWS.filter(w=>menu[w.key].special&&!(left&&m>=w.from+MEAL_FOCUS_MINS)).map(w=>{const[t,ap]=tidy(minsToTimeStr(w.from));return`<button class="row festrow" data-messgo="${iso}" data-mealgo="${w.key}"><span class="t">${t}<small>${ap}</small></span><i></i><span class="x"><b>${esc(menu[w.key].special)}</b><span>${esc(joinDishes(menu[w.key].mains))}</span></span></button>`}).join("");
}
function renderToday(){
  const now=new Date(),today=isoToday(),list=onDay(today),n=nextUp(now);
  put("#todayName",esc(fmtDate(today,{weekday:"long"})));put("#todayDate",esc(fmtDate(today,{day:"numeric",month:"long"})));
  let card,wash="";
  if(!n)card=`<b>Term classes are over</b><span>Nothing left on the timetable</span>`;
  else{
    const live=dateTime(n)<=now,mins=(dateTime(n)-now)/60000,sameDay=n.dateIso===today;
    const pill=live?`On now, ends ${fmtTime(n.endTime)}`:sameDay?`Next, in ${longSpan(mins)}`:`Next, ${n.dateIso===addDays(today,1)?"tomorrow":fmtDate(n.dateIso,{weekday:"long"})}`;
    const when=`${sameDay?"":fmtDate(n.dateIso,{day:"numeric",month:"short"})+", "}${tidy(n.startTime)[1]===tidy(n.endTime)[1]?tidy(n.startTime)[0]:fmtTime(n.startTime)} to ${fmtTime(n.endTime)}${isSession(n)&&roomText(n)?", "+roomText(n):""}`;
    const part=live?Math.round((now-dateTime(n))/(dateTime(n,"endTime")-dateTime(n))*100):0;
    card=`<em class="${live?"lv":""}">${roll(pill,"pill")}</em><b>${esc(nameOf(n))}</b><span>${esc(when)}</span>${isSession(n)&&n.faculty?`<small>${esc(n.faculty)}</small>`:""}${tagHtml(n)}${live?`<i class="prog"><u style="width:${part}%"></u></i>`:""}`;
    wash=colorFor(n.code);
  }
  /* the exam takes the top card once it comes before any class */
  const xe=nextExam(),exFirst=xe&&(!n||xe.date<n.dateIso);
  if(exFirst){card=`<em>${roll(daysTo(xe.date)>1?`Exam in ${daysTo(xe.date)} days`:`Exam ${inDays(xe.date).toLowerCase()}`,"pill")}</em><b>${esc(xe.subject)}</b><span>${esc(fmtDate(xe.date,{weekday:"long",day:"numeric",month:"long"}))}, ${slotName(xe).toLowerCase()}</span><small>Be there 15 minutes early, with your ID card</small>`;wash=colorFor(xe.code)}
  const nx=$("#nextCard");put(nx,card);if(exFirst)nx.dataset.sheet="exams";else delete nx.dataset.sheet;nx.dataset.class=n&&!exFirst?classIdentity(n):"";nx.disabled=!n&&!exFirst;nx.setAttribute("aria-label",nx.innerText.replace(/\s+/g," "));nx.style.setProperty("--c",wash||"var(--act)");
  const fresh=state.notifications.filter(x=>!x.read);
  put("#changeLine",fresh.length?`<button class="change" id="openChanges"><span>${fresh.length===1?`<b>${esc(fresh[0].title)}</b>`:`<b>${fresh.length} schedule changes</b>`}</span><u>See ${fresh.length===1?"it":"them"}</u></button>`:"");
  const exl=examRows(today),ex=exl.length?`<div class="surf">${exl.map(examRow).join("")}</div>`:"";
  const hol=HOLIDAYS[today]?`<p class="quiet">${esc(HOLIDAYS[today])}, institute holiday</p>`:"";
  /* once the day's last class ends, tomorrow comes first and today moves below it */
  const active=list.filter(c=>c.status!=="Cancelled"),over=(n||xe)&&!active.some(c=>dateTime(c,"endTime")>now)&&exl.every(e=>examOver(e)),rows=l=>`<div class="surf">${l.map(c=>classRow(c,now)).join("")}</div>`;
  const head=(t,u)=>`<h3 class="gh">${esc(t)}<u>${esc(u)}</u></h3>`;
  const spT=specialRows(today,true);
  const mine2=list.length?head(over?"Today":dayCount(list),over?dayCount(list):freeLine(list,now))+(over?"":ribbon(list,now))+ex+rows(list):ex?head("Today",`${exl.length} exam${exl.length===1?"":"s"}`)+ex:hol?"":`<p class="quiet">No classes today</p>`;
  let next2="";
  if(over){
    const t=addDays(today,1),tl=onDay(t),ta=tl.filter(c=>c.status!=="Cancelled"),bf=mealMains(menuFor(t),"breakfast");
    next2=head("Tomorrow",fmtDate(t,{weekday:"long",day:"numeric",month:"long"}))+(ta.length?ribbon(tl,now):"")+`<div class="surf"><button class="row" data-messgo="${t}"><span class="t">8:00<small>am</small></span><i style="background:#F0A63C"></i><span class="x"><b>Breakfast</b><span>${esc(joinDishes(bf))}</span></span></button>${specialRows(t)}${examRows(t).map(examRow).join("")}${tl.map(c=>classRow(c,now)).join("")}${ta.length||examOn(t)?"":`<p class="quiet">${HOLIDAYS[t]?esc(HOLIDAYS[t])+", institute holiday":"No classes tomorrow"}</p>`}</div>`;
  }
  const xk=xe?daysTo(xe.date):99,line=xe&&!exFirst&&xk<=30?`<button class="xline" data-sheet="exams"><span class="xn"><b>${xk}</b><small>day${xk===1?"":"s"}</small></span><span class="x"><b>${xe===myExams()[0]?"First exam":"Next exam"}</b><small>${esc(xe.subject)}</small><small>${esc(fmtDate(xe.date,{weekday:"short",day:"numeric",month:"long"}))}, ${slotName(xe).toLowerCase()}</small></span>${ic("right")}</button>`:"";
  put("#todayList",hol+(spT?`<div class="surf">${spT}</div>`:"")+(list.length?next2+mine2:mine2+next2)+line);
  /* meal: the one being served, else the next one */
  const m=nowMins(),serving=mealServingAt(m),ahead=mealNextAt(m),mt=serving||ahead||MEAL_WINDOWS[0],mIso=serving||ahead?today:addDays(today,1);
  const menu=menuFor(mIso);
  const bus=nextBus(now),gone=routeBuses(now).filter(x=>enRouteMinutes(x.b,state.busFrom,now)).pop();
  const loved=mealDishes(menu,mt.key).filter(isFav);
  put("#todayTiles",`<button class="tile meal ${menu[mt.key].special?"festt":""}" data-messgo="${mIso}">${PIC.meal}<span>${esc(menu[mt.key].special||mt.label)}, ${esc(fmtTime(minsToTimeStr(mt.from)))}</span><b>${esc(joinDishes(mealMains(menu,mt.key)))}</b>${loved.length?`<span class="fv">${ic("heart")}${esc(loved[0])}</span>`:""}</button>
    <button class="tile ride" data-go="bus">${PIC.bus}<span>${esc(busStopShort(state.busFrom))} to ${esc(busStopShort(state.busTo))}</span>${bus?`<b class="big">${roll(fmtTime(hhmmOf(bus.d)),"tile")}</b><span>From ${esc(busStopLabel(bus.b.from))}${bus.nextDay&&busServiceDateIso(now)===today?", tomorrow":""}</span>${gone?`<span class="gone">${esc(fmtTime(hhmmOf(gone.d)))} left ${enRouteMinutes(gone.b,state.busFrom,now)} min ago</span>`:""}`:`<b>No direct bus</b>`}</button>`);
  const cache=loadCalCache(),mine=calSessions().length;
  put("#syncLine",mine?`Your calendar, read ${esc(compactAgo(Date.now()-cache.at))} <button id="syncNow">Refresh</button>`:`Built-in timetable <button id="openProfile2">Connect your calendar</button>`);
}

/* ---- Schedule ---- */
const TINT=c=>isSession(c)?`--c:${colorFor(c.code)}`:"";
function classCard(c,now,small){
  const off=c.status==="Cancelled",done=dateTime(c,"endTime")<=now,m=attendanceOf(c),n=subjectSessionOrdinal(c);
  const sub=!isSession(c)?`Until ${fmtTime(c.endTime)}`:[n?`Session ${n} of ${subjectSessionTotal(c.code)}`:"",roomText(c)].filter(Boolean).join(", ");
  return`<button class="card ${isSession(c)?"":"slot"} ${done?"past":""} ${off?"off":""} ${small?"sm":""}" style="${TINT(c)}" data-class="${esc(classIdentity(c))}"><span><b>${esc(nameOf(c))}</b><small>${esc(sub)}</small>${tagHtml(c)}</span><span class="n">${esc(fmtTime(c.startTime))}${done&&m?`<small>${m==="present"?"Attended":"Missed"}</small>`:""}</span></button>`;
}
const backPill=on=>on?`<button class="pill" id="toToday">Go to today</button>`:"";
/* the day in front of you gets a headline; the ones after it stay quieter */
function dayHead(iso){
  const t=isoToday(),word=iso===t?"Today":iso===addDays(t,1)?"Tomorrow":fmtDate(iso,{weekday:"long"}),full=word==="Today"||word==="Tomorrow"?fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}):fmtDate(iso,{day:"numeric",month:"long"});
  return`<div class="dh"><div><h3>${esc(word)}</h3><p>${esc(full)}</p></div>${backPill(iso!==t)}<button class="round" data-share="day" aria-label="Share this day as a picture">${ic("share")}</button></div>`;
}
function weekLine(iso){
  const mon=mondayOf(iso),days=Array.from({length:7},(_,i)=>addDays(mon,i)),n=days.map(d=>onDay(d).filter(c=>isSession(c)&&c.status!=="Cancelled").length),k=n.reduce((a,b)=>a+b,0),xw=days.reduce((a,d)=>a+examRows(d).length,0),top=Math.max(...n),name=i=>fmtDate(days[i],{weekday:"long"});
  const busy=top>1&&n.filter(x=>x===top).length===1?`Busiest ${name(n.indexOf(top))}`:"",f=n.map((x,i)=>x||onDay(days[i]).some(c=>c.status!=="Cancelled")||examOn(days[i])?-1:i).filter(i=>i>=0),free=!f.length?"No free day":f.length>2?`${f.length} days free`:`${f.map(name).join(" and ")} free`;
  return`<button class="wk" data-share="week" aria-label="Share this week as a picture"><span class="bars" aria-hidden="true">${n.map((c,i)=>{const x=c+examRows(days[i]).length;return`<i class="${days[i]===isoToday()?"now":""}" style="height:${x?Math.round(8+Math.min(1,x/Math.max(top,2))*20):4}px"></i>`}).join("")}</span><span class="x"><b>${[k?`${k} class${k===1?"":"es"}`:"",xw?`${xw} exam${xw===1?"":"s"}`:""].filter(Boolean).join(" and ")||"No classes"} this week</b><small>${k||xw?esc([busy,free].filter(Boolean).join(", ")):"A clear week on the timetable"}</small></span>${ic("share")}</button>`;
}
function dayBlock(iso,now,small,lead){
  const list=onDay(iso),ex=examRows(iso),k=list.filter(c=>isSession(c)&&c.status!=="Cancelled").length;
  const head=lead?dayHead(iso):`<h3 class="gh">${esc(fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}))}<u>${iso===isoToday()?"Today":[k?`${k} class${k===1?"":"es"}`:"",ex.length?`${ex.length} exam${ex.length===1?"":"s"}`:""].filter(Boolean).join(", ")}</u></h3>`;
  const hol=HOLIDAYS[iso]?`<p class="quiet">${esc(HOLIDAYS[iso])}, institute holiday</p>`:"";
  return head+hol+ex.map(e=>`<button class="card xcard ${examOver(e)?"past":""}" style="--c:${colorFor(e.code)}" data-sheet="exams"><span><b>${esc(e.subject)}</b><small>End-term exam</small></span><span class="n">${slotName(e)}</span></button>`).join("")+(list.length?list.map(c=>classCard(c,now,small)).join(""):ex.length||hol?"":`<p class="quiet">No classes</p>`);
}
const dots=iso=>onDay(iso).filter(c=>c.status!=="Cancelled").map(c=>`<a style="background:${colorFor(c.code)}"></a>`).join("")+examRows(iso).map(()=>`<a class="xm"></a>`).join("");
/* today always wears the sun's colour, whichever day you are looking at */
function dayStrip(sel,attr,mark=()=>""){
  const mon=mondayOf(sel),today=isoToday();
  return Array.from({length:7},(_,i)=>{const iso=addDays(mon,i),t=iso===today;return`<button class="${iso===sel?"on":""} ${t?"now":""}" data-${attr}="${iso}" aria-pressed="${iso===sel}" aria-label="${t?"Today, ":""}${esc(fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}))}"><span>${t?"Today":esc(fmtDate(iso,{weekday:"short"}))}</span><b>${Number(iso.slice(8))}</b><p>${mark(iso)}</p></button>`}).join("");
}
function renderSchedule(){
  const now=new Date(),v=state.view;
  glide("#viewSeg",4,["week","month","courses","faculty"].indexOf(v));
  $$("#viewSeg button").forEach(b=>{const on=b.dataset.view===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  $("#schedTop").hidden=v==="courses"||v==="faculty";$("#tab-schedule .sheet").className=`sheet ${v==="week"?"under":v==="month"?"under-sm":"flat"} ${$("#tab-schedule .sheet").classList.contains("rise")?"rise":""}`;
  if(v==="week"){
    put("#schedTop",`<div class="bar glass days"><button class="nav" data-week="-7" aria-label="Previous week">${ic("left")}</button>${dayStrip(state.day,"day",dots)}<button class="nav" data-week="7" aria-label="Next week">${ic("right")}</button></div>`);
    const end=addDays(mondayOf(state.day),6),out=[weekLine(state.day),dayBlock(state.day,now,false,true)];
    for(let d=addDays(state.day,1);d<=end;d=addDays(d,1))if(onDay(d).length||examOn(d)||HOLIDAYS[d])out.push(dayBlock(d,now));
    if(out.length===2&&!examOn(state.day)){const xf=nextExam(),nx=state.classes.find(c=>c.dateIso>end&&c.status!=="Cancelled");if(nx)out.push(`<button class="jump" data-day="${nx.dateIso}">Next class is ${esc(fmtDate(nx.dateIso,{weekday:"long",day:"numeric",month:"long"}))}</button>`);else if(xf&&xf.date>end)out.push(`<button class="jump" data-day="${xf.date}">Exams start ${esc(fmtDate(xf.date,{weekday:"long",day:"numeric",month:"long"}))}</button>`)}
    put("#schedBody",out.join(""));
  }else if(v==="month"){
    const first=state.month+"-01",lead=(zoned(first,"12:00").getDay()+6)%7,[y,mo]=state.month.split("-").map(Number),len=new Date(Date.UTC(y,mo,0)).getUTCDate();
    put("#schedTop",`<div class="bar glass month"><button class="nav" data-month="-1" aria-label="Previous month">${ic("left")}</button><b>${esc(fmtDate(first,{month:"long",year:"numeric"}))}</b><button class="nav" data-month="1" aria-label="Next month">${ic("right")}</button></div>`);
    let h='<div class="cal">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<s>${d}</s>`).join("")+"<span></span>".repeat(lead);
    for(let d=1;d<=len;d++){const iso=`${state.month}-${String(d).padStart(2,"0")}`,ds=dots(iso);h+=`<button data-cal="${iso}" class="${iso===state.day?"on":""} ${ds||examOn(iso)?"has":""} ${iso===isoToday()?"now":""}" aria-label="${esc(fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}))}, ${onDay(iso).length} on the timetable">${d}<p>${ds}</p></button>`}
    put("#schedBody",h+"</div>"+(state.day.slice(0,7)===state.month?dayBlock(state.day,now,true,true):`<div class="dh"><p class="quiet x">Tap a date to see its classes</p>${backPill(true)}</div>`));
  }else if(v==="courses"){
    const by=courseList(now);
    put("#schedBody",termCard(now)+examCard()+by.map(g=>`<button class="course" data-course="${esc(g.code)}" style="--c:${colorFor(g.code)}"><b>${esc(g.title)}</b><span>${esc(g.when)}</span><i class="prog"><u style="width:${g.total?Math.min(100,g.held/g.total*100):0}%"></u></i><span class="two"><span>${g.held} held, ${g.total-g.held} left</span><span>${g.att.marked?`${g.att.attended} attended, ${g.att.absent} missed`:g.held?"Nothing marked yet":""}</span></span></button>`).join("")||`<p class="quiet">No courses found</p>`);
  }else{
    const by=new Map();state.classes.filter(isSession).forEach(c=>{const k=c.faculty||"Faculty to be announced",g=by.get(k)||{codes:new Map(),list:[]};g.codes.set(canonical(c.code),c.course);g.list.push(c);by.set(k,g)});
    put("#schedBody",[...by].sort((a,b)=>a[0].localeCompare(b[0])).map(([name,g])=>{const nx=g.list.find(c=>c.status!=="Cancelled"&&dateTime(c,"endTime")>now);return`<button class="fac" data-course="${esc([...g.codes.keys()][0])}" style="--c:${colorFor([...g.codes.keys()][0])}"><b>${esc(name)}</b><span>${esc([...g.codes.values()].join(", "))}</span><span>${nx?`Next: ${esc(dayWord(nx.dateIso))}, ${esc(fmtTime(nx.startTime))}`:"All sessions done"}</span></button>`}).join(""));
  }
}
function examCard(){
  const m=myExams(),x=nextExam();if(!m.length||!x)return"";
  return`<button class="xline" data-sheet="exams"><span class="xn"><b>${daysTo(x.date)}</b><small>days</small></span><span class="x"><b>Your ${m.length} end-term exam${m.length===1?"":"s"}</b><small>${esc(fmtDate(m[0].date,{day:"numeric",month:"long"}))} to ${esc(fmtDate(m[m.length-1].date,{day:"numeric",month:"long"}))}</small></span>${ic("right")}</button>`;
}
function termCard(now){
  const all=state.classes.filter(c=>isSession(c)&&c.status!=="Cancelled"),left=all.filter(c=>dateTime(c,"endTime")>now),meta=window.TERM4_META||{};
  if(!all.length)return"";
  const s=all[0].dateIso<(meta.startIso||"9")?all[0].dateIso:meta.startIso,lastC=all[all.length-1].dateIso,mx=myExams(),e=mx.length?mx[mx.length-1].date:meta.endIso&&meta.endIso>lastC?meta.endIso:lastC,t0=+zoned(s,"00:00"),t1=+zoned(e,"23:59"),pc=t=>Math.max(0,Math.min(100,(t-t0)/(t1-t0)*100)).toFixed(1);
  const today=isoToday(),pts=[...Object.entries(HOLIDAYS).filter(([d])=>d>=s&&d<=e).map(([d,n])=>[d,n,"#F0705A"]),[lastC,"Last class","var(--ink)"],...(mx.length?[[mx[0].date,"Exams begin","#B06CF0"],[e,"Exams end","var(--mu)"]]:e!==lastC?[[e,"Term ends","var(--mu)"]]:[])].sort((a,b)=>a[0].localeCompare(b[0]));
  return`<div class="tc"><h3>${left.length?`<span data-n="${left.length}">${left.length}</span> class${left.length===1?"":"es"} left this term`:"All classes are done"}</h3><p>${all.length-left.length} of ${all.length} held so far</p><div class="tl"><u style="width:${pc(+now)}%"></u>${pts.map(([d,,c])=>`<i style="left:${pc(+zoned(d,"12:00"))}%;background:${c}"></i>`).join("")}</div>${pts.filter(([d])=>d>=today).map(([d,n,c])=>{const k=Math.round((zoned(d,"12:00")-zoned(today,"12:00"))/864e5);return`<div class="mi"><i style="background:${c}"></i><b>${esc(n)}</b><span>${esc(fmtDate(d,{weekday:"short",day:"numeric",month:"short"}))}, ${k?`in ${k} day${k===1?"":"s"}`:"today"}</span></div>`}).join("")}</div>`;
}
function courseList(now){
  return enrolledCourses().map(([code,v])=>{
    const s=state.classes.filter(c=>isSession(c)&&canonical(c.code)===code&&c.status!=="Cancelled"),held=s.filter(c=>dateTime(c,"endTime")<=now).length,nx=s.find(c=>dateTime(c,"endTime")>now);
    return{code,title:v.title||s[0]?.course||code,held,total:s.length,att:attendanceFor(code,now),sessions:s,next:nx,
      when:nx?`${held?"Next":"Starts"}: ${dayWord(nx.dateIso)}, ${fmtTime(nx.startTime)}`:"All sessions done"};
  }).sort((a,b)=>(a.next?0:1)-(b.next?0:1)||(a.next&&b.next?dateTime(a.next)-dateTime(b.next):0));
}

/* ---- Mess ---- */
/* Hearts. A dish that is on the table most days gets none: there is nothing to wait for. */
const dishId=d=>String(d).toLowerCase().trim();
const isFav=d=>state.dishes.has(dishId(d));
const mealDishes=(menu,key)=>{const m=menu[key];return m.special?m.courses.flatMap(c=>c[1]):Array.isArray(m)?m:[...m.items,m.splVeg,m.fishEgg,m.veg,m.nonVeg,m.sweet,m.dessert].filter(Boolean)};
let _often=null;
function everyday(d){
  if(!_often){_often={};Object.values(CAMPUS_DATA.mess).forEach(day=>MEAL_WINDOWS.forEach(w=>mealDishes(day,w.key).forEach(x=>{const k=dishId(x);_often[k]=(_often[k]||0)+1})))}
  return _often[dishId(d)]>=4;
}
function nextServing(id){
  const today=isoToday(),m=nowMins();
  for(let i=0;i<8;i++){const iso=addDays(today,i),day=menuFor(iso);
    for(const w of MEAL_WINDOWS){if(!i&&m>=w.from+MEAL_FOCUS_MINS)continue;const hit=mealDishes(day,w.key).find(d=>dishId(d)===id);if(hit)return{iso,meal:w,dish:hit}}}
  return null;
}
const dayName=iso=>{const t=isoToday();return iso===t?"Today":iso===addDays(t,1)?"Tomorrow":fmtDate(iso,{weekday:"long"})};
const dishHtml=d=>`<button class="dish ${isFav(d)?"fav":""}" data-dish="${esc(d)}" aria-pressed="${isFav(d)}">${esc(d)}${ic("heart")}</button>`;
const dishes=v=>{const p=v.filter(everyday);return v.filter(d=>!everyday(d)).map(dishHtml).join(" ")+(p.length?` <span class="pl">${esc(joinDishes(p))}</span>`:"")};
function favList(){
  if(!state.dishes.size)return`<p class="quiet small">Tap a heart to keep a dish. The app then tells you when it is next on the menu.</p>`;
  const l=[...state.dishes].map(id=>({id,n:nextServing(id)})).sort((a,b)=>(a.n?0:1)-(b.n?0:1)||(a.n&&b.n?a.n.iso.localeCompare(b.n.iso)||a.n.meal.from-b.n.meal.from:0));
  return`<h3 class="gh">Your favourites</h3><div class="surf">${l.map(({id,n})=>`<button class="fvr" ${n?`data-messgo="${n.iso}" data-mealgo="${n.meal.key}"`:"disabled"}>${ic("heart")}<b>${esc(n?n.dish:id)}</b><span>${n?`${esc(dayName(n.iso))}, ${esc(n.meal.label.toLowerCase())}`:"Not on this menu"}</span></button>`).join("")}</div>`;
}
const VEG='<i class="vm v" role="img" aria-label="Veg"></i>',NON='<i class="vm nv" role="img" aria-label="Non-veg"></i>';
/* The sheet leaves gaps in some rows, so a dish is sorted by what it is called rather
   than by where it sat. Anything unrecognised is a curry or a vegetable. */
function dishGroups(items){
  const g={Sabzi:[],Dal:[],Rice:[],Bread:[],Sides:[],Curd:[]};
  items.forEach(d=>{const s=d.toLowerCase();
    (/curd|buttermilk|raith?a|lassi/.test(s)?g.Curd:/rice|pulao|biryani|\bbath\b|baath/.test(s)?g.Rice:/chapati|phulka|puri\b|roti|naan|paratha/.test(s)?g.Bread:/\bdal\b|pappu/.test(s)?g.Dal:/salad|sambh?ar|rasam|papp?ad|fryums|pickle|spicy boondi/.test(s)?g.Sides:g.Sabzi).push(d)});
  return Object.entries(g).filter(([,v])=>v.length);
}
function mealBody(menu,key){
  const m=menu[key],hi=(cls,label,dish,mark)=>`<button class="${cls} ${isFav(dish)?"fav":""}" data-dish="${esc(dish)}" aria-pressed="${isFav(dish)}"><span>${mark}${label}</span><b>${esc(dish)}</b>${ic("heart")}</button>`,line=(k,v)=>`<div class="ln"><span>${k}</span><b>${dishes(v)}</b></div>`;
  if(m.special)return`<div class="fest"><span class="bulbs" aria-hidden="true">${"<i></i>".repeat(13)}</span><b>${esc(m.special)}</b><small>${esc(m.note||"")}</small></div><div class="lines">${m.courses.map(([k,v])=>`<div class="ln"><span>${esc(k)}</span><b>${v.map(dishHtml).join(" ")}</b></div>`).join("")}</div>`;
  if(key==="breakfast"){
    if(m.length!==10)return`<div class="lines">${m.map(d=>`<div class="ln"><b>${dishes([d])}</b></div>`).join("")}</div>`;
    return`<div class="hi">${hi("a","Main",m[0],"")}${hi("a","Main",m[1],"")}</div><div class="lines">${line("With it",m.slice(2,4))}${line("Eggs",[m[4]])}${line("Cereal",[m[5]])}${line("Fruit",[m[7]])}${line("Every day",[m[6],m[8]])}${line("Drinks",[m[9]])}</div>`;
  }
  const v=key==="lunch"?m.splVeg:m.veg,n=key==="lunch"?m.fishEgg:m.nonVeg,tiles=[];
  if(v)tiles.push(hi("v",key==="lunch"?"Special veg":"Veg",v,VEG));if(n)tiles.push(hi("nv",key==="lunch"?"Fish / egg":"Non-veg",n,NON));
  const sweet=m.dessert||m.sweet;if(sweet&&tiles.length<2)tiles.push(hi("s",key==="lunch"?"Sweet":"Dessert",sweet,""));
  return`${tiles.length?`<div class="hi">${tiles.join("")}</div>`:""}<div class="lines">${dishGroups(m.items).map(([k,d])=>line(k,d)).join("")}${sweet&&(v&&n)?line(key==="lunch"?"Sweet":"Dessert",[sweet]):""}</div>`;
}
const MEAL_ICON={breakfast:0,lunch:1,dinner:3};
/* Every dish of the week, nothing folded away. The meal you filter to is all you see. */
function weekMenu(){
  const today=isoToday(),mon=mondayOf(state.messDay),only=state.weekMeal,now=nowMins();
  const mealOf=(iso,w)=>{const menu=menuFor(iso),m=menu[w.key],main=new Set(m.special?[]:mealMains(menu,w.key)),d=mealDishes(menu,w.key),live=iso===today&&mealServingAt(now)===w;
    return`<div class="wm ${m.special?"sp":""}"><h4>${PIC_P[MEAL_ICON[w.key]]}${esc(m.special||w.label)}${live?"<em>Now</em>":""}</h4><p>${[...d].sort((a,b)=>main.has(b)-main.has(a)).map(x=>`<span class="${main.has(x)?"mn":""} ${isFav(x)?"lv":""}">${isFav(x)?ic("heart"):""}${esc(x)}</span>`).join("")}</p></div>`};
  return`<div class="dh"><div><h3>The full week</h3><p>${esc(fmtDate(mon,{day:"numeric",month:"short"}))} to ${esc(fmtDate(addDays(mon,6),{day:"numeric",month:"short"}))}, every dish</p></div></div>
    <div class="fil">${[["","All meals"],...MEAL_WINDOWS.map(w=>[w.key,w.label])].map(([k,l])=>`<button data-wkmeal="${k}" class="${only===k?"on":""}" aria-pressed="${only===k}">${l}</button>`).join("")}</div>`
    +Array.from({length:7},(_,i)=>{const iso=addDays(mon,i),t=iso===today;return`<section class="wd ${t?"now":""}" id="wd-${iso}"><h3>${t?"Today":esc(fmtDate(iso,{weekday:"long"}))}<u>${esc(fmtDate(iso,{day:"numeric",month:"long"}))}</u></h3>${MEAL_WINDOWS.filter(w=>!only||w.key===only).map(w=>mealOf(iso,w)).join("")}</section>`}).join("");
}
function menuNote(){
  const meta=CAMPUS_DATA.messMeta||{},m=(meta.effectiveIso||"").slice(0,7),v=state.messDay.slice(0,7);
  return m&&v!==m?`${fmtDate(state.messDay,{month:"long"})}'s menu is not out yet. This is the ${meta.label} one.`:`${meta.label||""} menu. Items can change with what the market has.`;
}
function renderMess(){
  const m=nowMins(),today=isoToday(),serving=mealServingAt(m),week=state.meal==="week";
  const key=week?"week":state.meal||mealContextAt(m).key,menu=menuFor(state.messDay),w=MEAL_WINDOWS.find(x=>x.key===key),tabs=[...MEAL_WINDOWS,{key:"week",label:"Week"}];
  put("#messTop",`<div class="bar glass days">${dayStrip(state.messDay,"mess",iso=>{const x=menuFor(iso);return MEAL_WINDOWS.some(w=>x[w.key].special)?'<a class="sp"></a>':MEAL_WINDOWS.some(w=>mealDishes(x,w.key).some(isFav))?ic("heart"):""})}</div>`);
  glide("#mealSeg",tabs.length,tabs.findIndex(x=>x.key===key));
  put("#mealSeg",tabs.map(x=>`<button data-meal="${x.key}" class="${x.key===key?"on":""}" aria-pressed="${x.key===key}">${x.label}</button>`).join(""));
  const nt=(CAMPUS_DATA.messMeta||{}).notice,notice=nt&&state.messDay>=nt.from&&load(KEYS.messNote,"")!==nt.id?`<div class="mnote"><span class="x"><b>${esc(nt.title)}</b><small>${esc(nt.text)}</small></span><button id="noteOff" aria-label="Hide this notice">${ic("x")}</button></div>`:"";
  const foot=`<p class="quiet small">${esc(menuNote())}</p>`;
  if(week)return put("#messBody",notice+weekMenu()+foot);
  const live=serving&&serving.key===key&&state.messDay===today;
  const word=dayName(state.messDay),poss=`${word}'s ${w.label.toLowerCase()}`;
  put("#messBody",`${notice}<div class="dh"><div><h3>${esc(poss)}</h3><p>${live?"<em>Now</em>":""}From ${esc(fmtTime(minsToTimeStr(w.from)))}, ${esc(fmtDate(state.messDay,{weekday:word==="Today"||word==="Tomorrow"?"short":undefined,day:"numeric",month:"long"}))}</p></div>${backPill(state.messDay!==today)}</div>${mealBody(menu,key)}${favList()}${foot}`);
}

/* ---- Bus ---- */
function routeBuses(now,iso=busServiceDateIso(now)){
  return busesForDate(iso).filter(b=>serviceSupports(b,state.busFrom,state.busTo)).map(b=>({b,d:serviceDepartureAt(b,state.busFrom,now,iso)})).sort((a,b)=>a.d-b.d);
}
function nextBus(now){
  const n=routeBuses(now).find(x=>x.d>now);
  if(n)return n;
  const t=routeBuses(now,nextBusDayIso(busServiceDateIso(now)))[0];
  return t?{...t,nextDay:true}:null;
}
const PIC_P=['<svg viewBox="0 0 24 24"><path d="M5 17a7 7 0 0 1 14 0M2 20.5h20M12 3v4M4 9l2.4 2M20 9l-2.4 2"/></svg>','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/></svg>','<svg viewBox="0 0 24 24"><path d="M5 17a7 7 0 0 1 14 0M2 20.5h20M12 7V2.5M9.5 4.8 12 7.3l2.5-2.5"/></svg>','<svg viewBox="0 0 24 24"><path d="M19.5 14.5A8.2 8.2 0 0 1 9.5 4.5a8.2 8.2 0 1 0 10 10Z"/></svg>'];
const PERIODS=[["Morning",720],["Afternoon",1020],["Evening",1200],["Night",9999]];
const periodOf=b=>PERIODS.findIndex(([,end])=>serviceMinutes(b)<end);
/* The stop you live at is whichever end of your saved route is not the Auditorium. */
const homeStop=()=>state.busFrom==="PGP Auditorium"?state.busTo:state.busFrom;
/* Times are when a bus leaves its first stop, so its arrival counts the whole ride from there. */
function busesFor(c,now){
  const home=homeStop(),to="PGP Auditorium",at=dateTime(c);
  return busesForDate(c.dateIso).filter(b=>serviceSupports(b,home,to)).map(b=>({b,d:serviceDepartureAt(b,home,now,c.dateIso)}))
    .filter(o=>o.d>now&&+o.d+travelMinutes(o.b,o.b.from,to)*60000<=+at).sort((a,b)=>a.d-b.d);
}
function catchHtml(c){
  const now=new Date();if(!isSession(c)||c.status==="Cancelled"||dateTime(c)<=now)return"";
  const l=busesFor(c,now),o=l[l.length-1],p=l[l.length-2],home=homeStop(),t=x=>esc(fmtTime(hhmmOf(x.d)));
  return`<h4>Getting there from ${esc(busStopLabel(home))}</h4><${o?`button data-bus="${esc(busId(o,c.dateIso,home,"PGP Auditorium"))}"`:"div"} class="catch">${ic("bus")}<span class="x">${o?`<b>${t(o)} from ${esc(busStopShort(o.b.from))}${o.b.staff?", staff bus":""}</b><small>The last bus that gets you there in time.${p?` The one before is ${t(p)}.`:""}</small>`:`<b>No bus gets there in time</b><small>Nothing left on this route before ${esc(fmtTime(c.startTime))}</small>`}</span>${o?ic("right"):""}</${o?"button":"div"}>`;
}
/* ---- the bus board: the next twenty-four hours on your route ---- */
const busId=(o,iso,on=state.busFrom,off=state.busTo)=>[iso,o.b.time,o.b.from,o.b.to,on,off].join("|");
const tiny=s=>({"Main Gate":"Gate","PGP Auditorium":"Audi"})[s]||busStopShort(s);
function lineOf(b,full){
  const names=routeStops(b),n=Math.max(1,names.length-1),a=names.indexOf(state.busFrom),z=names.indexOf(state.busTo),me=i=>i===a||i===z?"me":"";
  return`<span class="rt"><span class="tk"><u style="left:${a/n*100}%;width:${(z-a)/n*100}%"></u>${names.map((_,i)=>`<i class="${me(i)}"></i>`).join("")}</span><span class="nm">${names.map((x,i)=>`<span class="${me(i)}">${esc(full?busStopShort(x):tiny(x))}</span>`).join("")}</span></span>`;
}
function busRow(o,iso,cls,note){
  const [t,ap]=tidy(hhmmOf(o.d));
  return`<button class="br ${cls}" data-bus="${esc(busId(o,iso))}" aria-label="${esc(`${t} ${ap} from ${busStopLabel(o.b.from)} to ${busStopLabel(o.b.to)}${note?", "+note:""}`)}"><i class="nd"></i><span class="tm"><b class="t">${esc(t)}<small> ${esc(ap)}</small></b>${note?`<em>${esc(note)}</em>`:""}</span>${lineOf(o.b)}</button>`;
}
/* The bus to catch: its time, its route, and a ring that empties over the last hour. */
function nextCard(o,iso,now,label,last){
  const [t,ap]=tidy(hhmmOf(o.d)),mins=Math.max(1,Math.round((o.d-now)/60000)),C=207.3,part=Math.min(1,mins/60),big=mins<60?mins:mins<600?`${Math.floor(mins/60)}:${String(mins%60).padStart(2,"0")}`:Math.round(mins/60);
  return`<button class="nx nb ${last?"last":""} ${mins<=5?"soon":""}" data-bus="${esc(busId(o,iso))}" aria-label="${esc(`${label}, ${t} ${ap} from ${busStopLabel(o.b.from)}, in ${longSpan(mins)}`)}"><span class="hd"><span class="x"><em>${esc(label)}</em><b class="t">${roll(t,"nx")}<small> ${esc(ap)}</small></b><small class="fr0">from ${esc(busStopLabel(o.b.from))}${o.b.staff?", staff bus":""}</small></span><span class="ring"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33"/><circle class="v" cx="38" cy="38" r="33" stroke-dasharray="${(part*C).toFixed(1)} ${C}"/></svg><span><b>${roll(big,"ring")}</b><small>${mins<60?"min":"hours"}</small></span></span></span>${lineOf(o.b,true)}</button>`;
}
const tripList=()=>[].concat(load(KEYS.trips,[])).filter(t=>t&&BUS_STOPS.includes(t.from)&&BUS_STOPS.includes(t.to));
/* the next bus between any two stops, whichever side of midnight it is */
function nextBetween(from,to,now){
  const get=iso=>busesForDate(iso).filter(b=>serviceSupports(b,from,to)).map(b=>({b,d:serviceDepartureAt(b,from,now,iso)})).filter(x=>x.d>now).sort((a,b)=>a.d-b.d)[0],svc=busServiceDateIso(now),a=get(svc);
  if(a)return{...a,iso:svc};const ti=nextBusDayIso(svc),b=get(ti);return b?{...b,iso:ti,nextDay:true}:null;
}
function tripBar(now){
  const l=tripList(),here=t=>t.from===state.busFrom&&t.to===state.busTo,known=l.some(t=>here(t)||(t.from===state.busTo&&t.to===state.busFrom));   /* the way back is already on the page */
  if(!l.length&&state.busFrom===state.busTo)return"";
  return`<div class="trips">${l.map((t,i)=>{const n=nextBetween(t.from,t.to,now),on=here(t);return`<span class="trip ${on?"on":""}"><button data-trip="${i}" aria-pressed="${on}"><b>${esc(tiny(t.from))} to ${esc(tiny(t.to))}</b><small>${n?esc(fmtTime(hhmmOf(n.d))):"No bus"}</small></button>${on?`<button class="tx" data-tripx="${i}" aria-label="Forget this trip">${ic("x")}</button>`:""}</span>`}).join("")}${known||!nextBetween(state.busFrom,state.busTo,now)?"":`<button class="trip add" id="tripSave"><b>${ic("plus")}Save this trip</b></button>`}</div>`;
}
function backCard(now){
  const n=nextBetween(state.busTo,state.busFrom,now);if(!n)return"";
  return`<button class="bk" data-swap aria-label="Show buses back, ${esc(busStopLabel(state.busTo))} to ${esc(busStopLabel(state.busFrom))}"><span class="bki">${ic("swap")}</span><span class="x"><small>Back, ${esc(busStopShort(state.busTo))} to ${esc(busStopShort(state.busFrom))}</small><b>${roll(fmtTime(hhmmOf(n.d)),"back")}<i>from ${esc(busStopShort(n.b.from))}</i></b></span><span class="bkm">${n.nextDay&&(n.d-now)>36e5*3?busServiceDateIso(now)===isoToday()?"Tomorrow":"Today":esc(longSpan((n.d-now)/60000))}</span></button>`;
}
/* The picture is of your ride, not of the real bus: it waits at the stop you chose,
   drives to where you are going and starts over. Nothing here is live tracking. */
const roadY=x=>24+2.4*Math.sin(x/58);
const roadPath=(a,b)=>{let d="";for(let x=a;x<=b;x+=6)d+=`${d?"L":"M"}${x.toFixed(1)} ${roadY(x).toFixed(1)}`;return d+`L${b.toFixed(1)} ${roadY(b).toFixed(1)}`};
function roadSvg(bus){
  const names=bus?routeStops(bus):[state.busFrom,state.busTo],n=names.length,x=i=>46+i*(292/Math.max(1,n-1));
  const a=x(Math.max(0,names.indexOf(state.busFrom))),b=x(Math.max(0,names.indexOf(state.busTo))),whole=roadPath(-10,400),ride=b>a?roadPath(a,b):"",go=bus&&ride&&!calm();
  const dur=(3.4+(b-a)/52).toFixed(1),ease=`calcMode="spline" keyTimes="0;.16;.82;1" keySplines="0 0 1 1;.45 .05 .4 1;0 0 1 1" dur="${dur}s" repeatCount="indefinite"`,turns=Math.round((b-a)/44)*360;
  const wheel=c=>`<g transform="translate(${c} 37)"><circle r="7" fill="#17211F"/><circle r="3.8" fill="#C9CFCB"/><path d="M-3.8 0H3.8M0-3.8V3.8" stroke="#5F6B68" stroke-width="1.3">${go?`<animateTransform attributeName="transform" type="rotate" values="0;0;${turns};${turns}" ${ease}/>`:""}</path></g>`;
  return`<svg viewBox="0 -34 390 90" aria-hidden="true"><defs><linearGradient id="by" x2="0" y2="1"><stop stop-color="#FFE48E"/><stop offset=".55" stop-color="#FFCB45"/><stop offset="1" stop-color="#EDA92B"/></linearGradient><linearGradient id="bw" x2="1" y2="1"><stop stop-color="#DDF3F7"/><stop offset=".48" stop-color="#8FC3D2"/><stop offset=".5" stop-color="#5E93A6"/><stop offset="1" stop-color="#4A7B90"/></linearGradient><radialGradient id="hl"><stop stop-color="#FFF3B8" stop-opacity=".85"/><stop offset="1" stop-color="#FFF3B8" stop-opacity="0"/></radialGradient></defs>
  <g fill="none"><path d="${whole}" stroke="#0E2A25" stroke-width="24" opacity=".35"/><path d="${whole}" stroke="#2B3A3C" stroke-width="20"/><path d="${whole}" stroke="#435557" stroke-width="17" transform="translate(0 -1)"/><path d="${whole}" stroke="#F2E7C4" stroke-width="1.5" stroke-dasharray="9 9" opacity=".6"/>${ride?`<path d="${ride}" stroke="#FFD35C" stroke-width="2.6" stroke-dasharray="9 9" class="flow"/>`:""}</g>
  ${names.map((s,i)=>{const on=s===state.busFrom||s===state.busTo;return`<g transform="translate(${x(i)} ${roadY(x(i))-1})">${on?'<circle r="13" fill="#FFD35C" opacity=".3" class="ping"/>':""}<circle r="${on?8:6}" fill="${on?"#FFD35C":"#fff"}" stroke="#12302A" stroke-width="2.6"/></g><text x="${x(i)}" y="51" class="${on?"on":""}">${esc(busStopShort(s))}</text>`}).join("")}
  ${bus?`<g ${go?"":`transform="translate(${a} ${roadY(a)})"`}>${go?`<animateMotion path="${ride}" keyPoints="0;0;1;1" ${ease}/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.06;.94;1" dur="${dur}s" repeatCount="indefinite"/>`:""}<g transform="translate(-36 -50)"><ellipse cx="36" cy="43" rx="38" ry="4" fill="#0A1C19" opacity=".45"/><g><circle cx="75" cy="29" r="15" fill="url(#hl)"/><rect x="1" y="1" width="70" height="36" rx="8" fill="url(#by)"/><path d="M8 1H64Q70 1 71 8H2Q2 1 8 1Z" fill="#FFF1BD" opacity=".7"/><rect x="6" y="9" width="45" height="13" rx="3" fill="#2A3F42"/><rect x="7.5" y="10.5" width="12.5" height="10" rx="1.6" fill="url(#bw)"/><rect x="22" y="10.5" width="12.5" height="10" rx="1.6" fill="url(#bw)"/><rect x="36.5" y="10.5" width="13" height="10" rx="1.6" fill="url(#bw)"/><path d="M55 9H67Q70 9 70.5 13L71 24H55Z" fill="#2A3F42"/><path d="M57 11H66Q68.4 11 68.8 14L69.4 22H57Z" fill="url(#bw)"/><rect x="1" y="26" width="70" height="3" fill="#C2452F"/><rect x="68" y="28.5" width="3.4" height="4.5" rx="1.4" fill="#FFF8DA"/>${go?'<animateTransform attributeName="transform" type="translate" values="0 0;0 -.8;0 0" dur=".42s" repeatCount="indefinite"/>':""}</g>${wheel(16)}${wheel(56)}</g></g>`:""}</svg>`;
}
function renderBus(){
  const now=new Date(),svc=busServiceDateIso(now),day=routeBuses(now),n=nextBus(now),at=x=>esc(fmtTime(hhmmOf(x.d)));
  put("#busTop",`<div class="bar glass pick"><button data-pick="from"><span>From</span><b>${esc(busStopLabel(state.busFrom))}${ic("down")}</b></button><button class="swap" data-swap aria-label="Swap From and To">${ic("swap")}</button><button data-pick="to"><span>To</span><b>${esc(busStopLabel(state.busTo))}${ic("down")}</b></button></div>`);
  const ti=nextBusDayIso(svc);
  put("#busBar",`<button data-pick="from" aria-label="From ${esc(busStopLabel(state.busFrom))}, change">${esc(busStopLabel(state.busFrom))}</button><button class="sw" data-swap aria-label="Swap From and To">${ic("swap")}</button><button data-pick="to" aria-label="To ${esc(busStopLabel(state.busTo))}, change">${esc(busStopLabel(state.busTo))}</button>${n?`<button class="dy" data-bus="${esc(busId(n,n.nextDay?ti:svc))}" aria-label="Next bus ${at(n)}">${at(n)}</button>`:""}`);
  put("#road",roadSvg(n&&n.b));
  if(!n){put("#busBody",tripBar(now)+`<div class="nobus"><b>No direct bus</b><span>${esc(state.busFrom===state.busTo?"From and To are the same stop.":"Nothing runs between these two stops. Try another pair.")}</span></div>`);return}
  const ahead=day.filter(x=>x.d>now),end=day[day.length-1],night=nowMins()>=1020||nowMins()<BUS_DAY_START_MIN,tw=svc===isoToday()?"tomorrow":"today",info=busDayInfo(svc),info2=busDayInfo(ti);
  let h=tripBar(now)+(info?`<div class="left"><span><b>${esc(info.label)}</b> special timetable</span></div>`:"");
  /* the ones you may just have missed, or that are still on their way to you */
  day.filter(x=>x.d<=now&&enRouteMinutes(x.b,state.busFrom,now)).forEach(x=>{
    const ago=enRouteMinutes(x.b,state.busFrom,now),here=x.b.from===state.busFrom;
    h+=`<button class="left" data-bus="${esc(busId(x,svc))}"><span><b>${at(x)}</b> ${now-x.d<60000?`is leaving ${esc(busStopLabel(x.b.from))} now`:`left ${esc(busStopLabel(x.b.from))} ${ago} min ago`}${x===end?`<small>${here?"That was the last bus":"This is the last bus"} ${night?"tonight":"today"}</small>`:""}</span></button>`;
  });
  h+=ahead.length?nextCard(ahead[0],svc,now,ahead.length===1?`Last bus ${night?"tonight":"today"}`:"Next bus",ahead.length===1):nextCard(n,ti,now,`First bus ${tw}`,false);
  h+=backCard(now);
  /* One line for the next twenty-four hours: the rest of today, then on into tomorrow up to
     this same time. The timetable is the same every day, so nothing is said twice. */
  const mark=(now-zoned(svc,"00:00"))/60000,rest=ahead.slice(1),later=routeBuses(now,ti).filter(x=>(info||info2||serviceMinutes(x.b)<=mark)&&!(n.nextDay&&x.b===n.b));
  let tl="",p=-1;
  const add=(x,iso,before)=>{
    const k=periodOf(x.b),wait=before?(x.d-before.d)/60000:0,last=iso===svc&&x===end;
    if(wait>=90)tl+=`<p class="gap"><i class="nd"></i>No bus for ${esc(longSpan(wait))}</p>`;
    if(k!==p){tl+=`<h3 class="pd"><i class="nd">${PIC_P[k]}</i>${PERIODS[k][0]}</h3>`;p=k}
    tl+=busRow(x,iso,last?"end":"",[x.b.staff?"Staff bus":"",last?"Last bus":""].filter(Boolean).join(", "));
  };
  rest.forEach((x,i)=>add(x,svc,i?rest[i-1]:ahead[0]));
  if(later.length){
    if(ahead.length)tl+=`<div class="nxt"><b>${tw==="today"?"Later today":"Tomorrow"}</b><span>${info2?esc(info2.label)+", special timetable":"Same times every day"}</span></div>`;
    p=-1;later.forEach((x,i)=>add(x,ti,i?later[i-1]:n.nextDay?n:null));
  }
  put("#busBody",h+(tl?`<div class="tml">${tl}</div>`:"")+`<p class="quiet small">Each time is when the bus leaves its first stop. Tap a bus to see its stops.</p>`);
}
/* the slim bar takes over once the big From and To have scrolled away */
function renderSlim(){
  if(state.tab==="bus")return;
  const step=(l,a,b)=>`<span class="stp"><button data-step="-1" aria-label="Previous ${l}">${ic("left")}</button><button data-step="1" aria-label="Next ${l}">${ic("right")}</button></span>`,v=state.view;let t="",x="";
  if(state.tab==="today"){const n=nextUp(new Date());t=fmtDate(isoToday(),{weekday:"long"});if(n)x=`<button class="dy" data-class="${esc(classIdentity(n))}">${esc(isSession(n)?canonical(n.code):"Quiz")}, ${dateTime(n)<=new Date()?"on now":n.dateIso===isoToday()?esc(fmtTime(n.startTime)):n.dateIso===addDays(isoToday(),1)?"tomorrow":esc(fmtDate(n.dateIso,{weekday:"short"}))}</button>`}
  else if(state.tab==="mess"){const k=state.meal||mealContextAt(nowMins()).key;if(k==="week")t="The full week";else{t=`${dayName(state.messDay)}'s ${k}`;x=step("day")}}
  else if(v==="week"){t=dayName(state.day)===fmtDate(state.day,{weekday:"long"})?fmtDate(state.day,{weekday:"short",day:"numeric",month:"short"}):dayName(state.day);x=step("day")}
  else if(v==="month"){t=fmtDate(state.month+"-01",{month:"long",year:"numeric"});x=step("month")}
  else t=v==="courses"?"Courses":"Faculty";
  put("#slim",`<button data-top class="x">${esc(t)}</button>${x}`);
}
function paintBusBar(){
  const bus=state.tab==="bus",m=bus?$("#busTop"):state.tab==="today"?$("#todayDate"):state.tab==="mess"?$("#messTop"):$("#schedTop").hidden?$("#tab-schedule h1"):$("#schedTop"),on=m.getBoundingClientRect().bottom<6;
  $("#busBar").classList.toggle("on",bus&&on);$("#slim").classList.toggle("on",!bus&&on);
}
/* the picture drifts slower than the page, and the title shrinks away into the slim bar */
let _raf=0;
function depth(){_raf=0;paintBusBar();if(calm())return;const y=Math.max(0,Math.min(scrollY,320)),t=$(`#tab-${state.tab}`);t.style.setProperty("--par",(y*.34).toFixed(1)+"px");t.style.setProperty("--far",Math.min(1,y/110).toFixed(3))}
const onScroll=()=>{_raf=_raf||requestAnimationFrame(depth)};
addEventListener("scroll",onScroll,{passive:true});
/* after a change made from the slim bar, the list starts again from its top */
function busChanged(dir="rise"){
  const up=$("#busBar").classList.contains("on");render();
  if(up)scrollTo(0,scrollY+$("#busBody").firstElementChild.getBoundingClientRect().top-$("#busBar").offsetHeight-12);
  paintBusBar();play("#busBody",dir);
}

/* ---- sheets ---- */
const sheet=$("#sheet"),sheetIn=$("#sheetIn");
let swipedAt=-1e9,sheetKind="",sheetArg=null,trail=[];
/* Opening one sheet from another leaves a way back; the cross always closes. */
function openSheet(kind,arg=null,from=null){
  if(!sheet.open||sheet.classList.contains("bye")){trail=[];showSheet(kind,arg,from);return}
  const l=trail[trail.length-1],back=l&&l[0]===kind&&l[1]===arg;back?trail.pop():(sheetKind!==kind||sheetArg!==arg)&&trail.push([sheetKind,sheetArg]);
  showSheet(kind,arg);play(sheetIn,back?"from-l":"from-r");
}
let closing=0,origin=null;
function showSheet(kind,arg,from=null){
  clearTimeout(closing);sheetKind=kind;sheetArg=arg;sheetIn.innerHTML=SHEETS[kind](arg);sheet.dataset.kind=kind;
  sheet.classList.remove("bye","shrink");sheetIn.style.transform="";sheet.style.removeProperty("--bd");
  if(!sheet.open){origin=from&&!calm()&&sheetIn.animate?{el:from,sel:["class","course","bus"].map(k=>from.dataset[k]?`[data-${k}="${CSS.escape(from.dataset[k])}"]`:"").join("")}:null;sheet.classList.toggle("morph",!!origin);sheet.showModal();if(origin)morph(origin.el,true)}
  sheetIn.scrollTop=0;countUp(sheetIn);
}
/* The card you tapped grows into the page, and the page folds back into the card. */
function morph(el,open){
  const o=el.getBoundingClientRect(),z=sheetIn.getBoundingClientRect(),cs=getComputedStyle(el),clear=cs.backgroundImage==="none"&&/, 0\)$|transparent/.test(cs.backgroundColor),g=document.createElement("div");
  g.className="ghost";g.innerHTML="<i></i>";
  if(el.matches(".card,.next,.nx,.course,.catch")){const k=el.cloneNode(true);k.removeAttribute("id");k.inert=true;Object.assign(k.style,{position:"absolute",left:0,top:0,margin:0,width:o.width+"px",height:o.height+"px",background:"none",boxShadow:"none"});g.append(k);k.animate(open?[{opacity:1},{opacity:0,offset:.32},{opacity:0}]:[{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:open?380:270,fill:"both"})}
  if(clear)g.style.background="var(--surf)";else{g.style.backgroundImage=cs.backgroundImage;g.style.backgroundColor=cs.backgroundColor}
  $$(".ghost",sheet).forEach(x=>x.remove());sheet.append(g);
  const px=(b,rad)=>({left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",borderRadius:rad}),A=px(o,parseFloat(cs.borderRadius)?cs.borderRadius:"18px"),B=px(z,"30px 30px 0px 0px"),T={duration:open?380:270,easing:"cubic-bezier(.22,.9,.24,1)",fill:"both"},fade=(e,k)=>e.animate(k,{...T,easing:"linear"});
  g.animate(open?[A,B]:[B,A],T);fade(g.firstChild,open?[{opacity:0},{opacity:1,offset:.5},{opacity:1}]:[{opacity:1},{opacity:0,offset:.8},{opacity:0}]);
  /* the page fades in on top of the solid card, so nothing behind ever shows through */
  const c=sheetIn.animate(open?[{opacity:0},{opacity:0,offset:.2},{opacity:1,offset:.72},{opacity:1}]:[{opacity:1},{opacity:0,offset:.4},{opacity:0}],{duration:T.duration,fill:open?"none":"forwards"}),f=c;
  f.onfinish=()=>{g.remove();if(!open)setTimeout(()=>c.cancel(),60)};
}
function backSheet(){const l=trail.pop();if(!l)return closeSheet();showSheet(l[0],l[1]);play(sheetIn,"from-l")}
function closeSheet(dragged=0){
  if(!sheet.open||sheet.classList.contains("bye"))return;trail=[];
  const end=()=>{sheet.close();sheet.classList.remove("bye","shrink","morph");sheetIn.style.transform="";sheet.style.removeProperty("--bd");origin=null};
  if(calm())return end();
  let el=null;if(origin&&!dragged){el=origin.el.isConnected?origin.el:$(`.tab.on ${origin.sel}`);const b=el&&el.getBoundingClientRect();if(!b||!b.width||b.bottom<20||b.top>innerHeight-90)el=null}
  sheet.classList.add("bye");
  if(el){sheet.classList.add("shrink");morph(el,false);closing=setTimeout(end,275);return}
  sheetIn.style.setProperty("--y0",dragged+"px");closing=setTimeout(end,190);
}
{ /* pull a sheet down to close it */
  let g=null;
  sheetIn.addEventListener("touchstart",e=>{const t=e.touches[0],box=e.target.closest(".shot");g=e.touches.length>1||e.target.closest("input")||sheetIn.scrollTop>0||(box&&box.scrollTop>0)?null:{x:t.clientX,y:t.clientY,at:e.timeStamp,dy:0,on:false}},{passive:true});
  sheetIn.addEventListener("touchmove",e=>{
    if(!g)return;const t=e.touches[0],dy=t.clientY-g.y,dx=t.clientX-g.x;
    if(!g.on){if(dy<-4||Math.abs(dx)>Math.abs(dy)+6){g=null;return}if(dy>0&&e.cancelable)e.preventDefault();if(dy<9)return;g.on=true;g.y+=9}
    if(e.cancelable)e.preventDefault();g.dy=Math.max(0,t.clientY-g.y);sheetIn.style.transition="none";sheetIn.style.transform=`translate3d(0,${g.dy}px,0)`;sheet.style.setProperty("--bd",Math.max(.15,1-g.dy/sheetIn.offsetHeight).toFixed(2));
  },{passive:false});
  const up=e=>{if(!g||!g.on){g=null;return}const v=g.dy/Math.max(1,e.timeStamp-g.at),d=g.dy;g=null;swipedAt=e.timeStamp;
    if(e.type==="touchend"&&(d>120||(v>.45&&d>30))){haptic(8);return closeSheet(d)}
    sheetIn.style.transition="transform .28s cubic-bezier(.2,.9,.3,1.15)";sheetIn.style.transform="";sheet.style.removeProperty("--bd");setTimeout(()=>{sheetIn.style.transition=""},290)};
  sheetIn.addEventListener("touchend",up,{passive:true});sheetIn.addEventListener("touchcancel",up,{passive:true});
}
const refreshSheet=()=>{if(sheet.open&&sheetKind){const y=sheetIn.scrollTop;sheetIn.innerHTML=SHEETS[sheetKind](sheetArg);sheetIn.scrollTop=y}};
const headOf=(t,sub="")=>`<header>${trail.length?`<button class="close back" data-back aria-label="Back">${ic("left")}</button>`:""}<div class="x"><h2>${t}</h2>${sub}</div><button class="close" data-close aria-label="Close">${ic("x")}</button></header>`;
function attButtons(c){
  const m=attendanceOf(c);
  return`<div class="at"><button data-att="present" class="yes ${m==="present"?"on":""}" aria-pressed="${m==="present"}">${m==="present"?ic("check"):""}Attended</button><button data-att="absent" class="no ${m==="absent"?"on":""}" aria-pressed="${m==="absent"}">${m==="absent"?ic("check"):""}Missed</button></div>`;
}
const sessRows=(list,held)=>list.length?`<div class="sess">${list.map(c=>{const m=attendanceOf(c);return`<button data-class="${esc(classIdentity(c))}"><b>${subjectSessionOrdinal(c)||""}</b><span>${esc(fmtDate(c.dateIso,{weekday:"short",day:"numeric",month:"short"}))}, ${esc(fmtTime(c.startTime))}</span>${held?`<em class="${m||""}">${m==="present"?"Attended":m==="absent"?"Missed":"Not marked"}</em>`:""}</button>`}).join("")}</div>`:"";
const SHEETS={
  class(id){
    const c=state.classes.find(x=>classIdentity(x)===id);if(!c)return headOf("This class has moved");
    const n=subjectSessionOrdinal(c),cr=creditsFor(c.code),done=dateTime(c,"endTime")<=new Date(),off=c.status==="Cancelled";
    const facts=isSession(c)?[[n?`Session ${n} of ${subjectSessionTotal(c.code)}`:"",roomText(c)].filter(Boolean).join(", "),c.faculty,cr?`${cr} credits`:""]:["Reserved hour for quizzes"];
    return headOf(esc(nameOf(c)),`<p class="when">${esc(fmtDate(c.dateIso,{weekday:"long",day:"numeric",month:"long"}))}, ${esc(fmtTime(c.startTime))} to ${esc(fmtTime(c.endTime))}</p>`)
      +`<p class="facts">${facts.filter(Boolean).map(esc).join("<br>")}</p>`
      +(off?`<p class="warn">${esc(c.overrideNote||"This class is cancelled")}</p>`:tagHtml(c))
      +catchHtml(c)
      +(isSession(c)&&!off?(done?`<h4>Were you there?</h4>${attButtons(c)}${attendanceOf(c)?`<p class="hint">Tap it again to clear.</p>`:""}`:`<p class="hint">You can mark attendance once the class is over.</p>`):"")
      +`<div class="acts">${isSession(c)?`<button class="wide" data-course="${esc(canonical(c.code))}">${ic("book")}Full course</button>`:""}<button class="wide" data-ics="${esc(id)}">${ic("cal")}Add to calendar</button></div>`;
  },
  stop(which){
    const cur=which==="from"?state.busFrom:state.busTo;
    return headOf(which==="from"?"Where from?":"Where to?")+`<div class="stops">${BUS_STOPS.map(s=>`<button data-stop="${esc(s)}" class="${s===cur?"on":""}" aria-pressed="${s===cur}">${esc(busStopLabel(s))}${s===cur?ic("check"):""}</button>`).join("")}</div>`;
  },
  bus(id){
    const [iso,time,from,to,on,off]=id.split("|"),b=busesForDate(iso).find(x=>x.time===time&&x.from===from&&x.to===to);if(!b)return headOf("This bus is not on the timetable");
    const now=new Date(),d=serviceDepartureAt(b,on,now,iso),names=routeStops(b),a=names.indexOf(on),z=names.indexOf(off),wait=travelMinutes(b,b.from,on),ride=travelMinutes(b,on,off),cal=isoFromDate(d),w=dayName(cal),mins=(d-now)/60000;
    const small=minutes(time)<BUS_DAY_START_MIN,when=mins<=0?`${longSpan(-mins)} ago`:small&&iso===busServiceDateIso(now)?(time==="00:00"?"Tonight at midnight":"Tonight, after midnight"):w==="Today"||w==="Tomorrow"?w:fmtDate(cal,{weekday:"long",day:"numeric",month:"long"});
    return headOf(`${esc(fmtTime(hhmmOf(d)))} from ${esc(busStopLabel(b.from))}`,`<p class="when">${esc(when)}</p>`)
      +`<div class="chips">${mins>0&&mins<720?`<span>Leaves in ${esc(longSpan(mins))}</span>`:mins<=0?"<span>Already left</span>":""}<span>About ${ride} min ride</span>${b.staff?"<span>Staff bus</span>":""}${isLastBus(b,iso)?"<span>Last one this way</span>":""}</div>`
      +`<div class="jr">${names.map((s,i)=>`<div class="${i===a||i===z?"me":""} ${i>=a&&i<z?"go":""} ${i<a||i>z?"off":""}"><i></i><b>${esc(busStopLabel(s))}</b><span>${i===a?(wait?`Get on, about ${wait} min after it starts`:"Get on here"):i===z?"Get off here":!i?`Starts ${esc(fmtTime(hhmmOf(d)))}`:""}</span></div>`).join("")}</div>`
      +`<button class="wide main" id="busSend" data-text="${esc(`Bus at ${fmtTime(hhmmOf(d))} from ${busStopLabel(b.from)}, every day. Get on at ${busStopLabel(on)}, get off at ${busStopLabel(off)}.`)}">${ic("share")}Send to a friend</button>`;
  },
  course(code){
    const now=new Date(),g=courseList(now).find(x=>x.code===code);if(!g)return headOf("Course not found");
    const blank=heldSessions(now).filter(c=>canonical(c.code)===code&&!attendanceOf(c)).length,a=g.att;
    const who=[...new Set(g.sessions.map(c=>c.faculty).filter(Boolean))].join(", "),cr=creditsFor(code),room=g.sessions[0]&&usualRoom(g.sessions[0]),stat=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`,x=g.next;
    return headOf(esc(g.title),`<p class="when">${esc([who,cr?`${cr} credits`:"",room].filter(Boolean).join(", "))}</p>`)
      +`<div class="stats" style="--c:${colorFor(code)}">${stat(`<span data-n="${g.held}">${g.held}</span>`,"held")}${stat(`<span data-n="${g.total-g.held}">${g.total-g.held}</span>`,"left")}${stat(a.pct==null?"–":a.pct+"%",a.marked?`attended, ${a.attended} of ${a.marked} marked`:"attended, none marked")}</div>`
      +myExams().filter(e=>e.code===code).map(e=>`<button class="xline" data-sheet="exams"><span class="xn"><b>${daysTo(e.date)<0?ic("check"):daysTo(e.date)}</b>${daysTo(e.date)<0?"":"<small>days</small>"}</span><span class="x"><b>End-term exam</b><small>${esc(fmtDate(e.date,{weekday:"long",day:"numeric",month:"long"}))}, ${slotName(e).toLowerCase()}</small></span></button>`).join("")
      +(x?`<h4>${dateTime(x)<=now?"On now":"Next class"}</h4>${classCard(x,now).replace("<b>"+esc(nameOf(x))+"</b>",`<b>${esc(dayName(x.dateIso))}${x.dateIso===isoToday()?"":", "+esc(fmtDate(x.dateIso,{day:"numeric",month:"short"}))}</b>`)}`:"")
      +(g.held?`<h4>Held so far</h4>`:"")
      +(blank?`<button class="wide" data-fill="${esc(code)}">Mark the ${blank} unmarked as attended</button>`:"")
      +sessRows(g.sessions.filter(c=>dateTime(c,"endTime")<=now).reverse(),true)
      +(g.next?`<h4>Coming up</h4>${sessRows(g.sessions.filter(c=>dateTime(c,"endTime")>now),false)}`:"");
  },
  exams(){
    const all=allExams(),m=myExams(),rest=all.filter(e=>!isMine(e)),day=e=>fmtDate(e.date,{weekday:"short",day:"numeric",month:"short"});
    const row=(e,on)=>`<div class="xr ${on&&examOver(e)?"past":""}" style="--c:${colorFor(e.code)}"><span class="xd"><b>${Number(e.date.slice(8))}</b><small>${esc(fmtDate(e.date,{weekday:"short"}))}</small></span><span class="x"><b>${esc(e.subject)}</b><small>${slotName(e)}${on?`, ${inDays(e.date).toLowerCase()}`:""}</small></span><button class="tk2 ${on?"on":""}" data-exam="${esc(examId(e))}" aria-pressed="${on}" aria-label="${on?"Remove from":"Add to"} your exams: ${esc(e.subject)}">${on?ic("check"):"Add"}</button></div>`;
    return headOf("End-term exams",`<p class="when">${m.length?`${m.length} papers, ${esc(day(m[0]))} to ${esc(day(m[m.length-1]))}`:"Pick your papers below"}</p>`)
      +(m.length?`<div class="xrs">${m.map(e=>row(e,true)).join("")}</div>`:"")
      +`<div class="rules"><b>From the Programmes Office</b><ul><li>Be there 15 minutes early. Nobody is let in after that.</li><li>Carry your institute ID card.</li><li>No phones, smart watches or programmable calculators.</li></ul><p>The office has not given exact times or rooms yet.</p></div>`
      +(m.length?`<button class="wide" id="examIcs">${ic("cal")}Add my exams to calendar</button>`:"")
      +(rest.length?`<h4>Other papers</h4><p class="hint">Taking one of these? Add it, and it joins your schedule.</p><div class="xrs">${rest.map(e=>row(e,false)).join("")}</div>`:"");
  },
  share(){
    const k=state.shareKind,can=state.shareBlob&&canShareFile();
    return headOf("Share as a picture")+`<div class="seg">${[["day","This day"],["week","This week"]].map(([v,l])=>`<button data-sharekind="${v}" class="${v===k?"on":""}" aria-pressed="${v===k}">${l}</button>`).join("")}</div><div class="shot">${state.shareUrl?`<img src="${state.shareUrl}" alt="Picture of the timetable">`:`<p class="quiet">Drawing your picture</p>`}</div><button class="wide main" id="shareGo" ${state.shareUrl?"":"disabled"}>${ic("share")}${can?"Share picture":"Save picture"}</button>`;
  },
  changes(){
    const l=state.notifications;
    return headOf("Schedule changes")+(l.length?`<div class="chg">${l.map(n=>`<div style="--c:${colorFor(n.course)}"><b>${esc(n.title)}</b><span>${esc(n.text)}</span></div>`).join("")}</div>`:`<p class="quiet">No changes so far. If the office moves or cancels a class, it shows up here.</p>`);
  },
  profile(){
    const cache=loadCalCache(),on=calSessions().length,meta=window.TERM4_META||{},t0=zoned(meta.startIso,"00:00"),t1=zoned((myExams().pop()||{}).date||meta.endIso,"23:59"),pct=Math.round(Math.max(0,Math.min(1,(Date.now()-t0)/(t1-t0)))*100),left=Math.max(0,Math.ceil((t1-Date.now())/864e5));
    const cr=enrolledCourses(),home=new URL("./",location.href).href;
    return headOf(esc(state.profile.name||"You"),`<p class="when">${esc(meta.term||"Term IV")}, ${cr.length} electives, ${cr.reduce((s,[,v])=>s+(v.credits||0),0)} credits</p>`)
      +`<div class="term"><i class="prog"><u style="width:${pct}%"></u></i><span class="two"><span>${pct}% of the term done</span><span>${left} days left</span></span></div>
      <section><h4>Google Calendar</h4><p class="hint">${on?`Connected. ${on} sessions, read ${esc(compactAgo(Date.now()-cache.at))}.`:"Not connected. You are seeing the built-in timetable. Connect your @iimk.ac.in account to follow your own electives and any changes."}</p>${state.calError?`<p class="warn">${esc(state.calError)}</p>`:""}
      ${on?`<div class="at"><button class="yes" id="syncNow2">${ic("refresh")}Refresh</button><button class="no" id="gOff">Disconnect</button></div>`:`<button class="wide main" id="gOn">${ic("cal")}Connect Google Calendar</button>`}</section>
      <section><h4>Your name</h4><form id="nameForm"><input id="nameIn" maxlength="60" autocomplete="name" value="${esc(state.profile.name||"")}" aria-label="Your name"><button>Save</button></form></section>
      <section><button class="line" data-sheet="exams">End-term exams<span>${myExams().length||"None"}</span></button><button class="line" data-sheet="changes">Schedule changes<span>${state.notifications.length||"None"}</span></button><button class="line" id="shareApp" data-url="${esc(home)}">Share BL07 with a classmate${ic("share")}</button></section>
      <p class="credit">Campus picture painted from <a href="https://commons.wikimedia.org/wiki/File:LIVE_at_IIMK_Campus.jpg" target="_blank" rel="noopener">a photo by Somebodywhoyouknow</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. The painted version is shared on the same terms.</p><button class="old" id="oldDesign">Use the old design</button>`;
  },
  hello(){return headOf("Welcome to BL07",`<p class="when">Your classes, the mess menu and campus buses.</p>`)+`<form id="nameForm" class="hello"><label for="nameIn">What should we call you?</label><input id="nameIn" maxlength="60" autocomplete="name" placeholder="Your name"><button class="wide main">Continue</button></form>`}
};

/* ---- the timetable as a picture ---- */
const shareFile=()=>new File([state.shareBlob],`BL07-${state.shareKind}-${state.day}.png`,{type:"image/png"});
function canShareFile(){try{return!!navigator.canShare&&navigator.canShare({files:[shareFile()]})}catch{return false}}
let _drawing=0;
async function openShare(kind){
  state.shareKind=kind;if(state.shareUrl)URL.revokeObjectURL(state.shareUrl);state.shareUrl="";state.shareBlob=null;
  if(sheet.open&&sheetKind==="share")refreshSheet();else openSheet("share");
  const id=++_drawing;
  try{const blob=await drawShare(kind);if(id!==_drawing)return;state.shareBlob=blob;state.shareUrl=URL.createObjectURL(blob);if(sheet.open&&sheetKind==="share")refreshSheet()}
  catch(e){if(id===_drawing){closeSheet();showToast("Couldn't draw the picture. Try again")}}
}
async function drawShare(kind){
  const W=1080,P=56,sky=phaseNow(),dark=sky==="evening"||sky==="night",css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();
  const mon=mondayOf(state.day),days=(kind==="day"?[state.day]:Array.from({length:7},(_,i)=>addDays(mon,i)).filter(d=>onDay(d).some(c=>c.status!=="Cancelled")||HOLIDAYS[d]||examOn(d))).map(iso=>({iso,list:[...examRows(iso).map(e=>({exam:e,code:e.code})),...onDay(iso).filter(c=>c.status!=="Cancelled")]}));
  const img=new Image();img.src=`sky-${sky}.webp?v=341`;
  await Promise.all([img.decode(),document.fonts.load("800 60px Jakarta"),document.fonts.load("600 30px Inter")]);
  const top=560,rowH=kind==="day"?148:118,gap=16,headH=kind==="day"?0:84;
  let H=top+40;days.forEach(d=>{H+=headH+Math.max(1,d.list.length)*(rowH+gap)+(kind==="day"?0:14)});if(!days.length)H+=140;H+=130;
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");
  const box=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const text=(t,x,y,font,fill,max)=>{g.font=font;g.fillStyle=fill;let s=t;if(max)while(g.measureText(s).width>max&&s.length>2)s=s.slice(0,-2).trimEnd()+"…";g.fillText(s,x,y);return g.measureText(s).width};
  g.fillStyle=v("--bg");g.fillRect(0,0,W,H);
  const ih=W*img.height/img.width;g.drawImage(img,0,top+30-ih,W,ih);if(top+30-ih>0){g.fillStyle=v("--top");g.fillRect(0,0,W,top+31-ih)}
  const ob=orb(skyMins()),ox=ob.x/100*W,oy=top+30-ih+ob.y/100*ih;
  if(ob.y<50){const og=g.createRadialGradient(ox,oy,0,ox,oy,300);og.addColorStop(0,dark?"rgba(190,205,255,.35)":"rgba(255,240,190,.75)");og.addColorStop(1,"rgba(255,240,190,0)");g.fillStyle=og;g.fillRect(0,0,W,oy+30);g.fillStyle=dark?"#F4F1DE":"#FFF6D0";g.beginPath();g.arc(ox,oy,dark?33:42,0,7);g.fill()}
  const glow=g.createRadialGradient(180,130,0,180,130,620);glow.addColorStop(0,dark?"rgba(12,12,44,.62)":"rgba(255,255,255,.72)");glow.addColorStop(1,dark?"rgba(12,12,44,0)":"rgba(255,255,255,0)");g.fillStyle=glow;g.fillRect(0,0,W,top);
  g.letterSpacing="-3px";text(kind==="day"?fmtDate(state.day,{weekday:"long"}):"Timetable",P,138,"800 98px Jakarta",v("--on"));g.letterSpacing="-0.5px";
  text(kind==="day"?fmtDate(state.day,{day:"numeric",month:"long"}):mon.slice(0,7)===addDays(mon,6).slice(0,7)?`${Number(mon.slice(8))} to ${fmtDate(addDays(mon,6),{day:"numeric",month:"long"})}`:`${fmtDate(mon,{day:"numeric",month:"short"})} to ${fmtDate(addDays(mon,6),{day:"numeric",month:"short"})}`,P,198,"700 44px Jakarta",v("--on"));
  box(0,top-10,W,H,[56,56,0,0],v("--bg"));
  let y=top+40;
  if(!days.length)text("No classes this week",P,y+60,"700 46px Jakarta",v("--ink"));
  days.forEach(d=>{
    if(kind!=="day"){text(fmtDate(d.iso,{weekday:"long"}),P,y+50,"800 44px Jakarta",v("--ink"));g.textAlign="right";text(fmtDate(d.iso,{day:"numeric",month:"long"}),W-P,y+50,"600 32px Inter",v("--mu"));g.textAlign="left";y+=headH}
    if(!d.list.length){box(P,y,W-2*P,rowH,34,v("--card"));text(HOLIDAYS[d.iso]?`${HOLIDAYS[d.iso]}, holiday`:"No classes",P+38,y+rowH/2+14,"700 40px Jakarta",v("--ink"));y+=rowH+gap}
    d.list.forEach(c=>{
      const xx=c.exam,slot=!xx&&!isSession(c),ink=slot?"#fff":"#10201F";box(P,y,W-2*P,rowH,34,slot?"#2F333F":colorFor(c.code));if(!slot)box(P,y,W-2*P,rowH,34,"rgba(255,255,255,.18)");
      g.textAlign="right";const tw=text(xx?slotName(xx):fmtTime(c.startTime),W-P-38,y+rowH/2+15,"800 44px Jakarta",ink);g.textAlign="left";
      const n=xx?null:subjectSessionOrdinal(c),sub=xx?"End-term exam":slot?`Until ${fmtTime(c.endTime)}`:[`Until ${fmtTime(c.endTime)}`,roomText(c),n?`session ${n}`:""].filter(Boolean).join(", ");
      text(xx?xx.subject:nameOf(c),P+38,y+rowH/2-6,"800 40px Jakarta",ink,W-2*P-tw-116);text(sub,P+38,y+rowH/2+38,"600 28px Inter",ink,W-2*P-tw-116);y+=rowH+gap;
    });
    if(kind!=="day")y+=14;
  });
  text("BL07 Planner",P,H-66,"800 32px Jakarta",v("--ink"));
  text("Campus picture painted from a photo by Somebodywhoyouknow, CC BY-SA 4.0",P,H-30,"500 21px Inter",v("--mu"));
  return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error("empty")),"image/png"));
}
async function shareGo(){
  if(!state.shareBlob)return;
  if(canShareFile()){try{await navigator.share({files:[shareFile()]});return}catch(e){if(e.name==="AbortError")return}}
  const a=document.createElement("a");a.href=state.shareUrl;a.download=shareFile().name;a.click();showToast("Picture saved");
}

/* ---- render + navigation ---- */
const RENDER={today:renderToday,schedule:renderSchedule,mess:renderMess,bus:renderBus};
function render(reload){
  if(reload)state.classes=filteredClasses();
  paintSky();
  const t=isoToday();
  if(t!==state.lastToday){state.lastToday=t;toToday()}          /* a new day always opens on itself */
  $$(".av").forEach(a=>{a.textContent=(String(state.profile.name||"").trim()[0]||"?").toUpperCase()});
  RENDER[state.tab]();renderSlim();
}
function toToday(){const t=isoToday();state.day=t;state.month=t.slice(0,7);state.messDay=t;state.meal=null}
function go(tab,dir="rise"){
  if(!TABS.includes(tab))tab="today";
  if(tab===state.tab&&$(`#tab-${tab}`).classList.contains("on")){scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});return}
  scrollAt[state.tab]=scrollY;state.tab=tab;toToday();scrollAt.schedule=scrollAt.mess=0;   /* tabs open on today */
  $$(".tab").forEach(s=>s.classList.toggle("on",s.id===`tab-${tab}`));
  $$("#nav button").forEach(b=>{const on=b.dataset.go===tab;b.classList.toggle("on",on);on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});
  $("#nav").style.setProperty("--i",TABS.indexOf(tab));
  scrollAt.bus=0;render();scrollTo(0,scrollAt[tab]||0);depth();play(`#tab-${tab} .sheet`,dir);
}
let _refreshing=false;
/* A Google window is only ever opened from a tap, exactly as in the current app. */
async function refreshSchedule(){
  if(_refreshing)return;_refreshing=true;state.calError="";
  try{
    if(!getSavedCalToken()){
      showToast("Checking your Google sign-in");
      let got=await connectGoogleCalendar({mode:"resume"});
      if(!got)got=await connectGoogleCalendar({mode:"resume",retry:true});
      if(!got){showToast("Couldn't renew calendar access. Tap Refresh once more");return}
    }
    showToast("Reading your calendar");
    await refreshCalendarSchedule();
  }finally{_refreshing=false;render(true);refreshSheet()}
}
function shiftDay(n){state.day=addDays(state.day,n);state.month=state.day.slice(0,7);render();play("#schedBody",n<0?"from-l":"from-r")}
function shiftMonth(n){const [y,m]=state.month.split("-").map(Number),d=new Date(Date.UTC(y,m-1+n,1));state.month=d.toISOString().slice(0,7);render();play("#schedBody",n<0?"from-l":"from-r")}
function setAtt(value){
  const c=state.classes.find(x=>classIdentity(x)===sheetArg);if(!c)return;
  setAttendance(c,attendanceOf(c)===value?null:value);haptic();if(value==="present"&&attendanceOf(c))burst($(`#sheetIn [data-att="present"]`),["#1E9A6C","#8CEBC4","#FFD35C"]);render();refreshSheet();
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button,a");
  if(!b){if(e.target===sheet)closeSheet();return}
  const d=b.dataset;
  if("close"in d)return closeSheet();
  if("back"in d)return backSheet();
  if("top"in d)return scrollTo({top:0,behavior:calm()?"auto":"smooth"});
  if(d.step){
    const n=Number(d.step),mess=state.tab==="mess",el=mess?"#messBody":"#schedBody";
    if(mess)state.messDay=addDays(state.messDay,n);else if(state.view==="month")shiftMonth(n);else{state.day=addDays(state.day,n);state.month=state.day.slice(0,7)}
    render();const seg=$(`#tab-${state.tab} .seg`).getBoundingClientRect();if(seg.bottom<0)scrollTo(0,scrollY+$(el).getBoundingClientRect().top-$("#slim").offsetHeight-2);
    return play(el,n<0?"from-l":"from-r");
  }
  if(d.go)return go(d.go);
  if(d.trip){const t=tripList()[+d.trip];if(!t)return;state.busFrom=t.from;state.busTo=t.to;save(KEYS.busRoute,{from:t.from,to:t.to});haptic();return busChanged("from-r")}
  if(d.tripx){const l=tripList();l.splice(+d.tripx,1);save(KEYS.trips,l);render();return showToast("Trip removed")}
  if("swap"in d){[state.busFrom,state.busTo]=[state.busTo,state.busFrom];save(KEYS.busRoute,{from:state.busFrom,to:state.busTo});haptic();return busChanged()}
  if(d.bus)return openSheet("bus",d.bus,b);
  if(d.messgo){const v=d.messgo,m=d.mealgo||(state.tab==="today"&&b.classList.contains("row")?"breakfast":null);if(state.tab!=="mess")go("mess");state.messDay=v;state.meal=m||(v===isoToday()?null:"breakfast");render();scrollTo(0,0);return play("#messBody","from-r")}
  if(d.dish){
    const id=dishId(d.dish),had=state.dishes.has(id);had?state.dishes.delete(id):state.dishes.add(id);save(KEYS.dishes,[...state.dishes]);haptic();if(!had)burst(b.querySelector(".ic")||b,["#EF5B5B","#FF9D8A","#FFD35C"]);render();
    if(had)return showToast("Removed from your favourites");
    const n=nextServing(id);return showToast(n?`Saved. Next up ${dayName(n.iso)==="Today"?"today":dayName(n.iso)==="Tomorrow"?"tomorrow":"on "+dayName(n.iso)}, ${n.meal.label.toLowerCase()}`:"Saved");
  }
  if(d.share)return void openShare(d.share);
  if(d.sharekind)return void(d.sharekind!==state.shareKind&&openShare(d.sharekind));
  if(b.classList.contains("av"))return openSheet("profile");
  if(d.class)return openSheet("class",d.class,b);
  if(d.att)return setAtt(d.att);
  if(d.view){state.view=d.view;if(d.view==="month")state.month=state.day.slice(0,7);render();countUp($("#schedBody"));return play("#schedBody","rise")}
  if(d.day){const back=d.day<state.day;state.view="week";state.day=d.day;state.month=d.day.slice(0,7);render();return play("#schedBody",back?"from-l":"from-r")}
  if(d.cal){state.day=d.cal;return render()}
  if(d.week)return shiftDay(Number(d.week));
  if(d.month)return shiftMonth(Number(d.month));
  if("wkmeal"in d){state.weekMeal=d.wkmeal;render();return play("#messBody","rise")}
  if(d.mess&&state.meal==="week"){const el=$(`#wd-${d.mess}`);state.messDay=d.mess;render();if(el)scrollTo({top:scrollY+$(`#wd-${d.mess}`).getBoundingClientRect().top-74,behavior:calm()?"auto":"smooth"});return}
  if(d.mess){const back=d.mess<state.messDay;state.messDay=d.mess;render();return play("#messBody",back?"from-l":"from-r")}
  if(d.meal){
    state.meal=d.meal;if(d.meal!=="week"){render();return play("#messBody","rise")}
    state.messDay=isoToday();render();play("#messBody","rise");const el=$(`#wd-${state.messDay}`);   /* the week opens on today */
    return scrollTo({top:scrollY+el.getBoundingClientRect().top-74,behavior:calm()?"auto":"smooth"});
  }
  if(d.pick)return openSheet("stop",d.pick);
  if(d.stop){
    const other=sheetArg==="from"?"busTo":"busFrom",mine=sheetArg==="from"?"busFrom":"busTo";
    if(state[other]===d.stop)state[other]=state[mine];          /* picking the other end swaps them */
    state[mine]=d.stop;save(KEYS.busRoute,{from:state.busFrom,to:state.busTo});closeSheet();return busChanged();
  }
  if(d.exam){const all=load(KEYS.exams,{}),e=allExams().find(x=>examId(x)===d.exam);if(!e)return;all[d.exam]=!isMine(e);save(KEYS.exams,all);haptic();render();return refreshSheet()}
  if(d.course)return openSheet("course",d.course,b);
  if(d.fill){
    const all=loadAttendance();let n=0;
    heldSessions().filter(c=>canonical(c.code)===d.fill).forEach(c=>{const k=attendanceKey(c);if(!all[k]){all[k]="present";n++}});
    if(!confirm(`Mark ${n} class${n===1?"":"es"} as attended?`))return;
    save(KEYS.attendance,all);render();refreshSheet();return showToast(`${n} marked attended`);
  }
  if(d.sheet)return d.sheet==="changes"?openChanges():openSheet(d.sheet);
  if(d.ics){const c=state.classes.find(x=>classIdentity(x)===d.ics);if(c)downloadClassIcs(c);return}
  switch(b.id){
    case"toToday":{const back=isoToday()<(state.tab==="mess"?state.messDay:state.day);toToday();render();scrollTo(0,0);return play(state.tab==="mess"?"#messBody":"#schedBody",back?"from-l":"from-r")}
    case"shareGo":return void shareGo();
    case"noteOff":save(KEYS.messNote,CAMPUS_DATA.messMeta.notice.id);return render();
    case"tripSave":{const l=tripList();if(l.length>5)l.shift();save(KEYS.trips,[...l,{from:state.busFrom,to:state.busTo}]);haptic();render();return showToast("Trip saved. It is one tap away now")}
    case"examIcs":return downloadExamIcs();
    case"busSend":{const text=d.text;if(navigator.share)navigator.share({text}).catch(()=>{});else navigator.clipboard?.writeText(text).then(()=>showToast("Copied. Paste it to a friend"));return}
    case"openChanges":return openChanges();
    case"openProfile2":return openSheet("profile");
    case"syncNow":case"syncNow2":return void refreshSchedule();
    case"gOn":state.calError="";return void connectGoogleCalendar().then(ok=>ok&&refreshCalendarSchedule()).then(()=>{render(true);refreshSheet()});
    case"oldDesign":localStorage.setItem("classbl07-design","classic");location.href="classic/";return;
    case"gOff":disconnectGoogleCalendar();return refreshSheet();
    case"shareApp":{const url=d.url;if(navigator.share)navigator.share({title:"BL07",text:"Our Term IV timetable, campus buses and the mess menu.",url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>showToast("Link copied"));return}
  }
});
function openChanges(){openSheet("changes");state.notifications.forEach(n=>n.read=true);save(KEYS.notifications,state.notifications);render()}
document.addEventListener("submit",e=>{
  if(e.target.id!=="nameForm")return;e.preventDefault();
  const name=$("#nameIn").value.trim();if(!name){$("#nameIn").focus();return}
  state.profile={...load(KEYS.profile,{}),name};save(KEYS.profile,state.profile);localStorage.setItem(KEYS.onboarded,"true");render();
  if(sheetKind==="hello")closeSheet();else{refreshSheet();showToast("Saved")}
});
sheet.addEventListener("cancel",e=>{e.preventDefault();backSheet()});
/* a sideways swipe on the day or month bar moves a week or a month */
let sx=null,sy=0;
$("#schedTop").addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
$("#schedTop").addEventListener("touchend",e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)<44||Math.abs(dy)>Math.abs(dx))return;state.view==="month"?shiftMonth(dx<0?1:-1):shiftDay(dx<0?7:-7)},{passive:true});
/* Swiping the page moves between tabs. The picture stays put and the page slides over it,
   while the yellow pill follows your finger. It keeps out of the way of scrolling, of the
   date strips (they have their own swipe), and of the phone's edge gesture. */
const pager=$("main"),navEl=$("#nav");let sw=null;
const swTargets=()=>[$(`#tab-${state.tab} .sheet`),...$$(`#tab-${state.tab} .hero>:is(h1,p,div:not(.sky))`)];
function swDone(){const s=sw;sw=null;if(!s||!s.on)return null;navEl.classList.remove("drag");s.els.forEach(e=>{e.style.transition="";e.style.transform="";e.style.opacity=""});return s}
pager.addEventListener("touchstart",e=>{
  swDone();const t=e.touches[0];
  if(e.touches.length>1||sheet.open||t.clientX<24||t.clientX>innerWidth-24||e.target.closest("#schedTop,#messTop,input,.tr,.trips,.fil"))return;
  sw={x:t.clientX,y:t.clientY,at:e.timeStamp,dx:0,on:false,i:TABS.indexOf(state.tab)};
},{passive:true});
pager.addEventListener("touchmove",e=>{
  if(!sw)return;if(e.touches.length>1){const i=sw.i;swDone();navEl.style.setProperty("--i",i);return}
  const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;
  if(!sw.on){if(Math.abs(dy)>10&&Math.abs(dy)*1.4>Math.abs(dx)){sw=null;return}if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.7)return;sw.on=true;sw.els=swTargets();navEl.classList.add("drag")}
  const edge=(dx>0&&!sw.i)||(dx<0&&sw.i===TABS.length-1),w=pager.clientWidth,x=edge?dx*.18:dx*.62;sw.dx=dx;sw.edge=edge;
  sw.els.forEach(el=>{el.style.transition="none";el.style.transform=`translate3d(${x}px,0,0)`;el.style.opacity=edge?1:Math.max(.25,1-Math.abs(dx)/w*.9)});
  navEl.style.setProperty("--i",sw.i-(edge?dx*.1:dx)/w);
},{passive:true});
function swEnd(e){
  if(!sw)return;if(!sw.on){sw=null;return}
  swipedAt=e.timeStamp;const fast=Math.abs(sw.dx)/Math.max(1,e.timeStamp-sw.at)>.28&&Math.abs(sw.dx)>36,w=pager.clientWidth,ok=e.type==="touchend"&&!sw.edge&&(fast||Math.abs(sw.dx)>w*.3),to=TABS[sw.i+(sw.dx<0?1:-1)],s=sw;
  if(ok){swDone();haptic(8);go(to,s.dx<0?"from-r":"from-l")}
  else{navEl.classList.remove("drag");navEl.style.setProperty("--i",s.i);s.els.forEach(el=>{el.style.transition="transform .3s cubic-bezier(.2,.9,.3,1.2),opacity .2s";el.style.transform="";el.style.opacity=""});sw=null;setTimeout(()=>s.els.forEach(el=>{if(!sw||!sw.on)el.style.transition=""}),320)}
}
pager.addEventListener("touchend",swEnd,{passive:true});pager.addEventListener("touchcancel",swEnd,{passive:true});
document.addEventListener("click",e=>{if(e.timeStamp-swipedAt<350&&e.target.closest("main,#sheetIn")){e.preventDefault();e.stopPropagation()}},true);
/* Pull the page down and the bus drives across while the app checks for anything new. */
const ptr=$("#ptr");let pl=null,pulling=false;
const pullTo=y=>{document.documentElement.style.setProperty("--pull",y+"px");const k=Math.min(1,y/62);ptr.style.setProperty("--k",k.toFixed(3));ptr.classList.toggle("on",y>4);ptr.classList.toggle("go",k>=1)};
pager.addEventListener("touchstart",e=>{pl=e.touches.length>1||pulling||sheet.open||scrollY>0||e.target.closest("input")?null:{x:e.touches[0].clientX,y:e.touches[0].clientY,on:false,d:0}},{passive:true});
pager.addEventListener("touchmove",e=>{
  if(!pl)return;if(e.touches.length>1||(sw&&sw.on)){if(pl.on)pullTo(0);pl=null;return}
  const dy=e.touches[0].clientY-pl.y,dx=e.touches[0].clientX-pl.x;
  if(!pl.on){if(dy<-3||Math.abs(dx)>14){pl=null;return}if(dy<12||dy<Math.abs(dx)*1.6)return;pl.on=true;sw=null;document.documentElement.classList.add("held")}
  const was=pl.d>=62;pl.d=Math.max(0,Math.min(84,(dy-12)*.46));if(pl.d>=62&&!was)haptic(8);pullTo(pl.d);
},{passive:true});
const letGo=e=>{const p=pl;pl=null;if(!p||!p.on)return;swipedAt=e.timeStamp;document.documentElement.classList.remove("held");const run=e.type==="touchend"&&p.d>=62;pullTo(0);if(run)pullRefresh()};
pager.addEventListener("touchend",letGo,{passive:true});pager.addEventListener("touchcancel",letGo,{passive:true});
async function pullRefresh(){
  if(pulling)return;pulling=true;ptr.classList.add("on","run");document.documentElement.style.setProperty("--pull","46px");$("#ptrT").textContent="";
  const wait=new Promise(ok=>setTimeout(ok,1300));let msg="Up to date",fresh=false;
  try{
    if(calSessions().length){
      if(getSavedCalToken())msg=await refreshCalendarSchedule({silent:true})?"Calendar updated":"Couldn't reach your calendar";
      else msg="Tap Refresh to sign in again";                    /* a pull never opens a Google window by itself */
    }
    const reg=await navigator.serviceWorker?.getRegistration();
    if(reg&&navigator.onLine){await Promise.race([reg.update(),new Promise(ok=>setTimeout(ok,4000))]);fresh=!!(reg.installing||reg.waiting)}
  }catch{if(!navigator.onLine)msg="You're offline"}
  if(!navigator.onLine)msg="You're offline";
  await wait;render(true);
  if(fresh){msg="New version, opening it";const go2=()=>location.reload();navigator.serviceWorker.addEventListener("controllerchange",go2,{once:true});setTimeout(go2,5000)}
  $("#ptrT").textContent=msg;ptr.classList.remove("run");ptr.classList.add("done");
  setTimeout(()=>{ptr.classList.remove("on","done");pullTo(0);pulling=false},1500);
}
window.addEventListener("storage",e=>{if(!e.key||e.key.startsWith("classbl07")){state.profile=load(KEYS.profile,{name:""});state.notifications=load(KEYS.notifications,[]);state.dishes=new Set(load(KEYS.dishes,[]));render(true)}});
let awayAt=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden)awayAt=Date.now();else{if(awayAt&&Date.now()-awayAt>10*60e3&&!sheet.open)toToday();render();maybeRefreshCalendar()}});
setInterval(()=>{if(!document.hidden){render();maybeRefreshCalendar()}},20000);

/* From Christmas to New Year the campus roofs are strung with lights. */
const FAIRY=(()=>{const t=isoToday().slice(5);if(!(t>="12-24"||t<="01-01"))return"";
  const line=(a,b,n)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)+Math.sin(i/(n-1)*Math.PI*3)**2*1.6]),P=[...line([2,207],[116,206],15),...line([204,187],[234,187],5),...line([252,233],[330,192],11),...line([352,186],[428,207],10)],C=["#FFD35C","#FF6B5E","#6FE3A1","#7CC4FF"];
  return P.map(([x,y],i)=>`<i style="left:${(x/4.3).toFixed(2)}%;top:${(y/3.5).toFixed(2)}%;--b:${C[i%4]};animation-delay:${-(i*.37%2.4).toFixed(2)}s"></i>`).join("")})();
/* a living sky: slow clouds and birds by day, stars after dark, light on the water */
$$(".hero").forEach(h=>h.insertAdjacentHTML("afterbegin",`<div class="sky" aria-hidden="true"><div class="view"><div class="land"></div><div class="lit">${LIGHTS.map(([x,y])=>`<i style="--m:radial-gradient(ellipse 17% 13% at ${x}% ${y}%,#000 45%,transparent)"></i>`).join("")}<i></i></div><div class="orbit"><span class="orb"></span></div>${FAIRY?`<div class="fairy">${FAIRY}</div>`:""}</div><i class="cl a"></i><i class="cl b"></i><svg class="birds" viewBox="0 0 60 24"><path d="M4 12q5-6 9 0q4-6 9 0M28 6q4-5 7 0q3-5 7 0M40 18q3-4 6 0q3-4 6 0"/></svg>${[[12,3],[28,2],[45,4],[55,5],[63,16],[78,7],[90,3],[52,24]].map(([x,y],i)=>`<i class="st" style="left:${x}%;top:${y}%;animation-delay:${-i*.7}s"></i>`).join("")}<i class="shoot"></i>${[[8,34],[24,22],[39,40],[52,28],[66,38],[80,24],[91,36]].map(([x,y],i)=>`<i class="gl" style="left:${x}%;bottom:${y}px;animation-delay:${-i*.55}s"></i>`).join("")}</div>`));

_sky="";state.classes=filteredClasses();announceDataChanges();
const start={today:"today",planner:"schedule",schedule:"schedule",bus:"bus",mess:"mess"}[q.get("shortcut")]||"today";
state.tab=start;$(`#tab-${start}`).classList.remove("on");go(start);
if(localStorage.getItem(KEYS.onboarded)!=="true"&&!load(KEYS.profile,null))openSheet("hello");
setTimeout(maybeRefreshCalendar,1200);
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("service-worker.js",{updateViaCache:"none"}).catch(()=>{});
})();
