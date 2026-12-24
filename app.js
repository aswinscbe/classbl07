/* BL07, the redesign. Shares its data with the old design in classic/.
   Shared rules first, taken from classic/app.js as they are; the interface follows. */
(() => {
"use strict";
const KEYS={profile:"classbl07-nova-profile-v1",snapshot:"classbl07-nova-snapshot-v1",notifications:"classbl07-nova-notifications-v1",onboarded:"bl07_onboarded_v2",busRoute:"classbl07-nova-bus-route-v1",leavingSoon:"classbl07-nova-leaving-soon-v1",attendance:"classbl07-nova-attendance-v1"};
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
function examOn(iso){return(window.EXAM_DATA||[]).find(e=>e.date===iso)}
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
  const known=((window.TERM4_COURSES||{})[canonical(code)]||{}).sessions;
  return known||subjectSessions(code).length;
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
    return{...c,...(hit.status?{status:hit.status}:{}),...(hit.note?{overrideNote:hit.note}:{})};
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
  const faculty=known.faculty||(raw?"Prof. "+raw.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()):"");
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
   is. Returns how many minutes ago it left, or 0 when the line does not apply -
   including for a service that starts where you are, which cannot be on its way to
   you. */
const ON_WAY_MAX_MINS=10;
function enRouteMinutes(bus,stop,now=new Date(),dayIso=null){
  if(!bus||bus.from===stop)return 0;
  const left=serviceDepartureAt(bus,stop,now,dayIso);
  const ride=travelMinutes(bus,bus.from,stop);
  if(!ride)return 0;
  const window=Math.min(ride,ON_WAY_MAX_MINS);
  const ago=(now-left)/60000;
  return ago>=0&&ago<window?Math.max(1,Math.round(ago)):0;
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
  day:isoToday(),month:isoToday().slice(0,7),messDay:isoToday(),meal:null,earlier:false,calError:"",
  busFrom:load(KEYS.busRoute,{}).from||"C&D Housing",busTo:load(KEYS.busRoute,{}).to||"PGP Auditorium",
  attendance:null,lastToday:isoToday()};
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
const examRows=iso=>{const e=examOn(iso);return e?Object.entries(e.slots).map(([slot,x])=>({slot:EXAM_SLOT_LABELS[slot],...x})):[]};
const phaseNow=()=>{const f=q.get("sky");if(["morning","afternoon","evening","night"].includes(f))return f;const m=nowMins();return m>=300&&m<660?"morning":m>=660&&m<1020?"afternoon":m>=1020&&m<1140?"evening":"night"};
/* Only touches the page when something really changed, so the clock can tick without
   disturbing a scroll, a focus ring or a finger already on its way down. */
function put(sel,html){const el=typeof sel==="string"?$(sel):sel;if(el&&el._h!==html){el._h=html;el.innerHTML=html}}

/* Motion runs only when you do something. The class is taken off afterwards so the
   clock's own refreshes never replay it. */
function play(sel,cls){
  const el=typeof sel==="string"?$(sel):sel;if(!el)return;
  el.classList.remove("rise","from-l","from-r");void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el._p);el._p=setTimeout(()=>el.classList.remove(cls),750);
}
/* ---- sky: follows the clock, light by day and dark from sunset ---- */
const BAR={morning:"#9DBFD9",afternoon:"#5BAAD4",evening:"#33265F",night:"#080D28"};
function paintSky(){
  const p=phaseNow(),r=document.documentElement;
  if(r.dataset.sky!==p){r.dataset.sky=p;$('meta[name="theme-color"]').content=BAR[p]}
}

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
  const sub=off?"Cancelled":done?(isSession(c)?markWord(c):"Done"):isSession(c)?[roomText(c),c.faculty].filter(Boolean).join(", "):`Until ${fmtTime(c.endTime)}`;
  return`<button class="row ${done||off?"past":""} ${off?"off":""}" data-class="${esc(classIdentity(c))}"><span class="t">${esc(t)}<small>${esc(ap)}</small></span><i style="background:${colorFor(c.code)}"></i><span class="x"><b>${esc(nameOf(c))}</b><span>${esc(sub)}</span></span></button>`;
}
function mealMains(menu,key){
  const m=menu[key];
  if(key==="breakfast")return m.slice(0,2);
  if(key==="lunch")return[m.splVeg,m.fishEgg].filter(Boolean).length?[m.splVeg,m.fishEgg].filter(Boolean):[m.items[4],m.sweet].filter(Boolean);
  return[m.veg,m.nonVeg].filter(Boolean).length?[m.veg,m.nonVeg].filter(Boolean):[m.items[2],m.dessert].filter(Boolean);
}
const joinDishes=a=>{const s=a.join(", ");return s.charAt(0)+s.slice(1).replace(/, ([A-Z])/g,(_,c)=>", "+c.toLowerCase())};
function renderToday(){
  const now=new Date(),today=isoToday(),list=onDay(today),n=nextUp(now);
  put("#todayName",esc(fmtDate(today,{weekday:"long"})));put("#todayDate",esc(fmtDate(today,{day:"numeric",month:"long"})));
  let card;
  if(!n)card=`<b>Term classes are over</b><span>Nothing left on the timetable</span>`;
  else{
    const live=dateTime(n)<=now,mins=(dateTime(n)-now)/60000,sameDay=n.dateIso===today;
    const pill=live?`On now, ends ${fmtTime(n.endTime)}`:sameDay?`Next, in ${longSpan(mins)}`:`Next, ${n.dateIso===addDays(today,1)?"tomorrow":fmtDate(n.dateIso,{weekday:"long"})}`;
    const when=`${sameDay?"":fmtDate(n.dateIso,{day:"numeric",month:"short"})+", "}${tidy(n.startTime)[1]===tidy(n.endTime)[1]?tidy(n.startTime)[0]:fmtTime(n.startTime)} to ${fmtTime(n.endTime)}${isSession(n)&&roomText(n)?", "+roomText(n):""}`;
    card=`<em>${esc(pill)}</em><b>${esc(nameOf(n))}</b><span>${esc(when)}</span>`;
  }
  const nx=$("#nextCard");put(nx,card);nx.dataset.class=n?classIdentity(n):"";nx.disabled=!n;
  const fresh=state.notifications.filter(x=>!x.read);
  put("#changeLine",fresh.length?`<button class="change" id="openChanges"><span>${fresh.length===1?`<b>${esc(fresh[0].title)}</b>`:`<b>${fresh.length} schedule changes</b>`}</span><u>See ${fresh.length===1?"it":"them"}</u></button>`:"");
  const ex=examRows(today).map(e=>`<div class="row"><span class="t exam">Exam</span><i style="background:${colorFor(e.code)}"></i><span class="x"><b>${esc(e.subject)}</b><span>${esc(e.slot)}</span></span></div>`).join("");
  const hol=HOLIDAYS[today]?`<p class="quiet">${esc(HOLIDAYS[today])}, institute holiday</p>`:"";
  put("#todayList",ex+hol+(list.length?list.map(c=>classRow(c,now)).join(""):ex||hol?"":`<p class="quiet">No classes today</p>`));
  /* meal: the one being served, else the next one */
  const m=nowMins(),serving=mealServingAt(m),ahead=mealNextAt(m),mt=serving||ahead||MEAL_WINDOWS[0],mIso=serving||ahead?today:addDays(today,1);
  const menu=CAMPUS_DATA.mess[dayKey(mIso)];
  const bus=nextBus(now);
  put("#todayTiles",`<button class="tile" data-go="mess"><span>${esc(mt.label)}, ${esc(fmtTime(minsToTimeStr(mt.from)))}</span><b>${esc(joinDishes(mealMains(menu,mt.key)))}</b></button>
    <button class="tile" data-go="bus"><span>${esc(busStopShort(state.busFrom))} to ${esc(busStopShort(state.busTo))}</span>${bus?`<b class="big">${esc(fmtTime(hhmmOf(bus.d)))}</b><span>From ${esc(busStopLabel(bus.b.from))}</span>`:`<b>No direct bus</b>`}</button>`);
  const cache=loadCalCache(),mine=calSessions().length;
  put("#syncLine",mine?`Your calendar, read ${esc(compactAgo(Date.now()-cache.at))} <button id="syncNow">Refresh</button>`:`Built-in timetable <button id="openProfile2">Connect your calendar</button>`);
}

/* ---- Schedule ---- */
const TINT=c=>isSession(c)?`--c:${colorFor(c.code)}`:"";
function classCard(c,now,small){
  const off=c.status==="Cancelled",done=dateTime(c,"endTime")<=now,m=attendanceOf(c),n=subjectSessionOrdinal(c);
  const sub=off?"Cancelled":!isSession(c)?`Until ${fmtTime(c.endTime)}`:[n?`Session ${n} of ${subjectSessionTotal(c.code)}`:"",roomText(c)].filter(Boolean).join(", ");
  return`<button class="card ${isSession(c)?"":"slot"} ${done?"past":""} ${off?"off":""} ${small?"sm":""}" style="${TINT(c)}" data-class="${esc(classIdentity(c))}"><span><b>${esc(nameOf(c))}</b><small>${esc(sub)}</small></span><span class="n">${esc(fmtTime(c.startTime))}${done&&m?`<small>${m==="present"?"Attended":"Missed"}</small>`:""}</span></button>`;
}
function dayBlock(iso,now,small){
  const list=onDay(iso),ex=examRows(iso),k=list.filter(c=>isSession(c)&&c.status!=="Cancelled").length;
  const head=`<h3 class="gh">${esc(fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}))}<u>${iso===isoToday()?"Today":k?`${k} class${k===1?"":"es"}`:""}</u></h3>`;
  const hol=HOLIDAYS[iso]?`<p class="quiet">${esc(HOLIDAYS[iso])}, institute holiday</p>`:"";
  return head+hol+ex.map(e=>`<div class="card slot"><span><b>${esc(e.subject)}</b><small>Exam</small></span><span class="n">${esc(e.slot)}</span></div>`).join("")+(list.length?list.map(c=>classCard(c,now,small)).join(""):ex.length||hol?"":`<p class="quiet">No classes</p>`);
}
const dots=iso=>onDay(iso).filter(c=>c.status!=="Cancelled").map(c=>`<a style="background:${colorFor(c.code)}"></a>`).join("");
function dayStrip(sel,attr){
  const mon=mondayOf(sel),today=isoToday();
  return Array.from({length:7},(_,i)=>{const iso=addDays(mon,i);return`<button class="${iso===sel?"on":""} ${iso===today?"now":""}" data-${attr}="${iso}" aria-pressed="${iso===sel}" aria-label="${esc(fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}))}"><span>${esc(fmtDate(iso,{weekday:"short"}))}</span><b>${Number(iso.slice(8))}</b></button>`}).join("");
}
function renderSchedule(){
  const now=new Date(),v=state.view;
  $$("#viewSeg button").forEach(b=>{const on=b.dataset.view===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  $("#schedTop").hidden=v==="courses"||v==="faculty";$("#tab-schedule .sheet").className=`sheet ${v==="week"?"under":v==="month"?"under-sm":""} ${$("#tab-schedule .sheet").classList.contains("rise")?"rise":""}`;
  if(v==="week"){
    put("#schedTop",`<div class="bar glass days"><button class="nav" data-week="-7" aria-label="Previous week">${ic("left")}</button>${dayStrip(state.day,"day")}<button class="nav" data-week="7" aria-label="Next week">${ic("right")}</button></div>`);
    const end=addDays(mondayOf(state.day),6),out=[dayBlock(state.day,now)];
    for(let d=addDays(state.day,1);d<=end;d=addDays(d,1))if(onDay(d).length||examOn(d)||HOLIDAYS[d])out.push(dayBlock(d,now));
    if(out.length===1){const nx=state.classes.find(c=>c.dateIso>end&&c.status!=="Cancelled");if(nx)out.push(`<button class="jump" data-day="${nx.dateIso}">Next class is ${esc(fmtDate(nx.dateIso,{weekday:"long",day:"numeric",month:"long"}))}</button>`)}
    put("#schedBody",out.join(""));
  }else if(v==="month"){
    const first=state.month+"-01",lead=(zoned(first,"12:00").getDay()+6)%7,[y,mo]=state.month.split("-").map(Number),len=new Date(Date.UTC(y,mo,0)).getUTCDate();
    put("#schedTop",`<div class="bar glass month"><button class="nav" data-month="-1" aria-label="Previous month">${ic("left")}</button><b>${esc(fmtDate(first,{month:"long",year:"numeric"}))}</b><button class="nav" data-month="1" aria-label="Next month">${ic("right")}</button></div>`);
    let h='<div class="cal">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<s>${d}</s>`).join("")+"<span></span>".repeat(lead);
    for(let d=1;d<=len;d++){const iso=`${state.month}-${String(d).padStart(2,"0")}`,ds=dots(iso);h+=`<button data-cal="${iso}" class="${iso===state.day?"on":""} ${ds||examOn(iso)?"has":""} ${iso===isoToday()?"now":""}" aria-label="${esc(fmtDate(iso,{weekday:"long",day:"numeric",month:"long"}))}, ${onDay(iso).length} on the timetable">${d}<p>${ds}</p></button>`}
    put("#schedBody",h+"</div>"+(state.day.slice(0,7)===state.month?dayBlock(state.day,now,true):`<p class="quiet">Tap a date to see its classes</p>`));
  }else if(v==="courses"){
    const by=courseList(now);
    put("#schedBody",by.map(g=>`<button class="course" data-course="${esc(g.code)}" style="--c:${colorFor(g.code)}"><b>${esc(g.title)}</b><span>${esc(g.when)}</span><i class="prog"><u style="width:${g.total?Math.min(100,g.held/g.total*100):0}%"></u></i><span class="two"><span>${g.held} of ${g.total} held</span><span>${g.att.marked?`${g.att.attended} attended, ${g.att.absent} missed`:g.held?"Nothing marked yet":""}</span></span></button>`).join("")||`<p class="quiet">No courses found</p>`);
  }else{
    const by=new Map();state.classes.filter(isSession).forEach(c=>{const k=c.faculty||"Faculty to be announced",g=by.get(k)||{codes:new Map(),list:[]};g.codes.set(canonical(c.code),c.course);g.list.push(c);by.set(k,g)});
    put("#schedBody",[...by].sort((a,b)=>a[0].localeCompare(b[0])).map(([name,g])=>{const nx=g.list.find(c=>c.status!=="Cancelled"&&dateTime(c,"endTime")>now);return`<div class="fac" style="--c:${colorFor([...g.codes.keys()][0])}"><b>${esc(name)}</b><span>${esc([...g.codes.values()].join(", "))}</span><span>${nx?`Next: ${esc(dayWord(nx.dateIso))}, ${esc(fmtTime(nx.startTime))}`:"All sessions done"}</span></div>`}).join(""));
  }
}
function courseList(now){
  return enrolledCourses().map(([code,v])=>{
    const s=state.classes.filter(c=>isSession(c)&&canonical(c.code)===code&&c.status!=="Cancelled"),held=s.filter(c=>dateTime(c,"endTime")<=now).length,nx=s.find(c=>dateTime(c,"endTime")>now);
    return{code,title:v.title||s[0]?.course||code,held,total:s.length,att:attendanceFor(code,now),sessions:s,next:nx,
      when:nx?`${held?"Next":"Starts"}: ${dayWord(nx.dateIso)}, ${fmtTime(nx.startTime)}`:"All sessions done"};
  }).sort((a,b)=>(a.next?0:1)-(b.next?0:1)||(a.next&&b.next?dateTime(a.next)-dateTime(b.next):0));
}

/* ---- Mess ---- */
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
  const m=menu[key],hi=(cls,label,dish,mark)=>`<div class="${cls}"><span>${mark}${label}</span><b>${esc(dish)}</b></div>`,line=(k,v)=>`<div class="ln"><span>${k}</span><b>${esc(joinDishes(v))}</b></div>`;
  if(key==="breakfast"){
    if(m.length!==10)return`<div class="lines">${m.map(d=>`<div class="ln"><b>${esc(d)}</b></div>`).join("")}</div>`;
    return`<div class="hi">${hi("a","Main",m[0],"")}${hi("a","Main",m[1],"")}</div><div class="lines">${line("With it",m.slice(2,4))}${line("Eggs",[m[4]])}${line("Cereal",[m[5]])}${line("Fruit",[m[7]])}${line("Every day",[m[6],m[8]])}${line("Drinks",[m[9]])}</div>`;
  }
  const v=key==="lunch"?m.splVeg:m.veg,n=key==="lunch"?m.fishEgg:m.nonVeg,tiles=[];
  if(v)tiles.push(hi("v",key==="lunch"?"Special veg":"Veg",v,VEG));if(n)tiles.push(hi("nv",key==="lunch"?"Fish / egg":"Non-veg",n,NON));
  const sweet=m.dessert||m.sweet;if(sweet&&tiles.length<2)tiles.push(hi("s",key==="lunch"?"Sweet":"Dessert",sweet,""));
  return`${tiles.length?`<div class="hi">${tiles.join("")}</div>`:""}<div class="lines">${dishGroups(m.items).map(([k,d])=>line(k,d)).join("")}${sweet&&(v&&n)?line(key==="lunch"?"Sweet":"Dessert",[sweet]):""}</div>`;
}
function renderMess(){
  const m=nowMins(),today=isoToday(),serving=mealServingAt(m);
  const key=state.meal||mealContextAt(m).key,menu=CAMPUS_DATA.mess[dayKey(state.messDay)],w=MEAL_WINDOWS.find(x=>x.key===key);
  put("#messTop",`<div class="bar glass days">${dayStrip(state.messDay,"mess")}</div>`);
  put("#mealSeg",MEAL_WINDOWS.map(x=>`<button data-meal="${x.key}" class="${x.key===key?"on":""}" aria-pressed="${x.key===key}">${x.label}</button>`).join(""));
  const live=serving&&serving.key===key&&state.messDay===today;
  put("#messBody",`<p class="from">${live?"<em>Now</em>":""}From ${esc(fmtTime(minsToTimeStr(w.from)))}, ${esc(fmtDate(state.messDay,{weekday:"long",day:"numeric",month:"long"}))}</p>${mealBody(menu,key)}<p class="quiet small">${esc((CAMPUS_DATA.messMeta||{}).label||"")} menu. Items can change with what the market has.</p>`);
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
const PERIODS=[["Morning",720],["Afternoon",1020],["Evening",1200],["Night",9999]];
const periodOf=b=>PERIODS.findIndex(([,end])=>serviceMinutes(b)<end);
/* The picture is of your ride, not of the real bus: it waits at the stop you chose,
   drives to where you are going and starts over. Nothing here is live tracking. */
const roadY=x=>24+2.4*Math.sin(x/58);
const roadPath=(a,b)=>{let d="";for(let x=a;x<=b;x+=6)d+=`${d?"L":"M"}${x.toFixed(1)} ${roadY(x).toFixed(1)}`;return d+`L${b.toFixed(1)} ${roadY(b).toFixed(1)}`};
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  const now=new Date(),day=routeBuses(now),n=nextBus(now);
  put("#busTop",`<div class="bar glass pick"><button data-pick="from"><span>From</span><b>${esc(busStopLabel(state.busFrom))}${ic("down")}</b></button><button class="swap" id="swap" aria-label="Swap From and To">${ic("swap")}</button><button data-pick="to"><span>To</span><b>${esc(busStopLabel(state.busTo))}${ic("down")}</b></button></div>`);
  put("#road",roadSvg(n&&n.b));
  if(!n){put("#busBody",`<div class="nobus"><b>No direct bus</b><span>${esc(state.busFrom===state.busTo?"From and To are the same stop.":"Nothing runs between these two stops. Try another pair.")}</span></div>`);return}
  const info=busDayInfo(busServiceDateIso(now)),gone=day.filter(x=>x.d<=now),prev=gone[gone.length-1];
  const ago=prev?enRouteMinutes(prev.b,state.busFrom,now):0;
  let h=info?`<div class="left"><span><b>${esc(info.label)}</b> special timetable today</span></div>`:"";
  if(prev&&ago)h+=`<div class="left"><span><b>${esc(fmtTime(hhmmOf(prev.d)))}</b> left ${esc(busStopLabel(prev.b.from))} ${ago} min ago</span></div>`;
  h+=`<div class="nb"><div><b class="t">${esc(fmtTime(hhmmOf(n.d)))}</b><span>${n.nextDay?"First bus tomorrow":"Next"}, leaves from ${esc(busStopShort(n.b.from))}${n.b.staff?", staff shuttle":""}${!n.nextDay&&isLastBus(n.b)?". Last one":""}</span></div><b class="m">${esc(longSpan((n.d-now)/60000))}</b></div>`;
  const cur=n.nextDay?4:periodOf(n.b),before=day.filter(x=>periodOf(x.b)<cur);
  if(before.length)h+=`<button class="earlier" id="earlier" aria-expanded="${state.earlier}">${state.earlier?"Hide":"Show"} earlier buses (${before.length})</button>`;
  PERIODS.forEach(([name],i)=>{
    const g=day.filter(x=>periodOf(x.b)===i);
    if(!g.length||(i<cur&&!state.earlier))return;
    const past=g.filter(x=>x.d<=now&&!(x===prev&&ago)).length,last=g[g.length-1]===day[day.length-1];
    h+=`<h3 class="dp">${name}<u>${past===g.length?"All gone":past?`${past} already gone`:last?`Last at ${esc(fmtTime(hhmmOf(g[g.length-1].d)))}`:""}</u></h3><div class="tg">${g.map(x=>{
      const isNext=!n.nextDay&&x.b===n.b,left=x===prev&&ago,[t]=tidy(hhmmOf(x.d));
      return`<div class="${isNext?"k":left?"a":x.d<=now?"x":""}"><b>${esc(t)}</b>${left?`${ago} min ago`:x.b.staff?"Staff bus":esc(busStopShort(x.b.from))}</div>`}).join("")}</div>`;
  });
  put("#busBody",h+`<p class="quiet small">Each time is when the bus leaves its first stop, shown under it.</p>`);
}

/* ---- sheets ---- */
const sheet=$("#sheet"),sheetIn=$("#sheetIn");
let sheetKind="",sheetArg=null,sheetBack=null;
function openSheet(kind,arg=null){
  sheetBack=kind==="class"&&sheet.open&&sheetKind==="course"?sheetArg:null;
  sheetKind=kind;sheetArg=arg;sheetIn.innerHTML=SHEETS[kind](arg);sheet.dataset.kind=kind;
  if(!sheet.open){sheet.classList.remove("bye");sheet.showModal()}sheetIn.scrollTop=0;
}
function closeSheet(){
  if(!sheet.open)return;
  if(sheetBack){const b=sheetBack;sheetBack=null;return openSheet("course",b)}   /* back to the course it was opened from */
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){sheet.close();return}
  sheet.classList.add("bye");setTimeout(()=>{sheet.close();sheet.classList.remove("bye")},190);
}
const refreshSheet=()=>{if(sheet.open&&sheetKind){const y=sheetIn.scrollTop;sheetIn.innerHTML=SHEETS[sheetKind](sheetArg);sheetIn.scrollTop=y}};
const headOf=(t,sub="")=>`<header><div><h2>${t}</h2>${sub}</div><button class="close" data-close aria-label="Close">${ic("x")}</button></header>`;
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
      +(off?`<p class="warn">${esc(c.overrideNote||"This class is cancelled")}</p>`:"")
      +(isSession(c)&&!off?(done?`<h4>Were you there?</h4>${attButtons(c)}${attendanceOf(c)?`<p class="hint">Tap it again to clear.</p>`:""}`:`<p class="hint">You can mark attendance once the class is over.</p>`):"")
      +`<button class="wide" data-ics="${esc(id)}">${ic("cal")}Add to my calendar</button>`;
  },
  stop(which){
    const cur=which==="from"?state.busFrom:state.busTo;
    return headOf(which==="from"?"Where from?":"Where to?")+`<div class="stops">${BUS_STOPS.map(s=>`<button data-stop="${esc(s)}" class="${s===cur?"on":""}" aria-pressed="${s===cur}">${esc(busStopLabel(s))}${s===cur?ic("check"):""}</button>`).join("")}</div>`;
  },
  course(code){
    const now=new Date(),g=courseList(now).find(x=>x.code===code);if(!g)return headOf("Course not found");
    const blank=heldSessions(now).filter(c=>canonical(c.code)===code&&!attendanceOf(c)).length,a=g.att;
    return headOf(esc(g.title),`<p class="when">${g.held} of ${g.total} held${a.pct==null?"":`. ${a.attended} of ${a.marked} marked classes attended, ${a.pct}%`}</p>`)
      +(blank?`<button class="wide" data-fill="${esc(code)}">Mark the ${blank} unmarked as attended</button>`:"")
      +sessRows(g.sessions.filter(c=>dateTime(c,"endTime")<=now).reverse(),true)
      +(g.next?`<h4>Coming up</h4>${sessRows(g.sessions.filter(c=>dateTime(c,"endTime")>now),false)}`:"");
  },
  changes(){
    const l=state.notifications;
    return headOf("Schedule changes")+(l.length?`<div class="chg">${l.map(n=>`<div style="--c:${colorFor(n.course)}"><b>${esc(n.title)}</b><span>${esc(n.text)}</span></div>`).join("")}</div>`:`<p class="quiet">No changes so far. If the office moves or cancels a class, it shows up here.</p>`);
  },
  profile(){
    const cache=loadCalCache(),on=calSessions().length,meta=window.TERM4_META||{},t0=zoned(meta.startIso,"00:00"),t1=zoned(meta.endIso,"23:59"),pct=Math.round(Math.max(0,Math.min(1,(Date.now()-t0)/(t1-t0)))*100),left=Math.max(0,Math.ceil((t1-Date.now())/864e5));
    const cr=enrolledCourses(),home=new URL("./",location.href).href;
    return headOf(esc(state.profile.name||"You"),`<p class="when">${esc(meta.term||"Term IV")}, ${cr.length} electives, ${cr.reduce((s,[,v])=>s+(v.credits||0),0)} credits</p>`)
      +`<div class="term"><i class="prog"><u style="width:${pct}%"></u></i><span class="two"><span>${pct}% of the term done</span><span>${left} days left</span></span></div>
      <section><h4>Google Calendar</h4><p class="hint">${on?`Connected. ${on} sessions, read ${esc(compactAgo(Date.now()-cache.at))}.`:"Not connected. You are seeing the built-in timetable. Connect your @iimk.ac.in account to follow your own electives and any changes."}</p>${state.calError?`<p class="warn">${esc(state.calError)}</p>`:""}
      ${on?`<div class="at"><button class="yes" id="syncNow2">${ic("refresh")}Refresh</button><button class="no" id="gOff">Disconnect</button></div>`:`<button class="wide main" id="gOn">${ic("cal")}Connect Google Calendar</button>`}</section>
      <section><h4>Your name</h4><form id="nameForm"><input id="nameIn" maxlength="60" autocomplete="name" value="${esc(state.profile.name||"")}" aria-label="Your name"><button>Save</button></form></section>
      <section><button class="line" data-sheet="changes">Schedule changes<span>${state.notifications.length||"None"}</span></button><button class="line" id="shareApp" data-url="${esc(home)}">Share BL07 with a classmate${ic("share")}</button></section>
      <p class="credit">Campus picture painted from <a href="https://commons.wikimedia.org/wiki/File:LIVE_at_IIMK_Campus.jpg" target="_blank" rel="noopener">a photo by Somebodywhoyouknow</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. The painted version is shared on the same terms.</p><button class="old" id="oldDesign">Use the old design</button>`;
  },
  hello(){return headOf("Welcome to BL07",`<p class="when">Your classes, the mess menu and campus buses.</p>`)+`<form id="nameForm" class="hello"><label for="nameIn">What should we call you?</label><input id="nameIn" maxlength="60" autocomplete="name" placeholder="Your name"><button class="wide main">Continue</button></form>`}
};

/* ---- render + navigation ---- */
const RENDER={today:renderToday,schedule:renderSchedule,mess:renderMess,bus:renderBus};
function render(reload){
  if(reload)state.classes=filteredClasses();
  paintSky();
  const t=isoToday();
  if(t!==state.lastToday){if(state.day===state.lastToday){state.day=t;state.month=t.slice(0,7)}if(state.messDay===state.lastToday)state.messDay=t;state.lastToday=t}
  $$(".av").forEach(a=>{a.textContent=(String(state.profile.name||"").trim()[0]||"?").toUpperCase()});
  RENDER[state.tab]();
}
function go(tab){
  if(!TABS.includes(tab))tab="today";
  if(tab===state.tab&&$(`#tab-${tab}`).classList.contains("on")){scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});return}
  scrollAt[state.tab]=scrollY;state.tab=tab;
  $$(".tab").forEach(s=>s.classList.toggle("on",s.id===`tab-${tab}`));
  $$("#nav button").forEach(b=>{const on=b.dataset.go===tab;b.classList.toggle("on",on);on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});
  $("#nav").style.setProperty("--i",TABS.indexOf(tab));
  render();scrollTo(0,scrollAt[tab]||0);play(`#tab-${tab} .sheet`,"rise");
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
  setAttendance(c,attendanceOf(c)===value?null:value);haptic();render();refreshSheet();
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button,a");
  if(!b){if(e.target===sheet)closeSheet();return}
  const d=b.dataset;
  if("close"in d)return closeSheet();
  if(d.go)return go(d.go);
  if(b.classList.contains("av"))return openSheet("profile");
  if(d.class)return openSheet("class",d.class);
  if(d.att)return setAtt(d.att);
  if(d.view){state.view=d.view;if(d.view==="month")state.month=state.day.slice(0,7);render();return play("#schedBody","rise")}
  if(d.day){const back=d.day<state.day;state.view="week";state.day=d.day;state.month=d.day.slice(0,7);render();return play("#schedBody",back?"from-l":"from-r")}
  if(d.cal){state.day=d.cal;return render()}
  if(d.week)return shiftDay(Number(d.week));
  if(d.month)return shiftMonth(Number(d.month));
  if(d.mess){const back=d.mess<state.messDay;state.messDay=d.mess;render();return play("#messBody",back?"from-l":"from-r")}
  if(d.meal){state.meal=d.meal;render();return play("#messBody","rise")}
  if(d.pick)return openSheet("stop",d.pick);
  if(d.stop){
    const other=sheetArg==="from"?"busTo":"busFrom",mine=sheetArg==="from"?"busFrom":"busTo";
    if(state[other]===d.stop)state[other]=state[mine];          /* picking the other end swaps them */
    state[mine]=d.stop;state.earlier=false;save(KEYS.busRoute,{from:state.busFrom,to:state.busTo});closeSheet();render();return play("#busBody","rise");
  }
  if(d.course)return openSheet("course",d.course);
  if(d.fill){
    const all=loadAttendance();let n=0;
    heldSessions().filter(c=>canonical(c.code)===d.fill).forEach(c=>{const k=attendanceKey(c);if(!all[k]){all[k]="present";n++}});
    if(!confirm(`Mark ${n} class${n===1?"":"es"} as attended?`))return;
    save(KEYS.attendance,all);render();refreshSheet();return showToast(`${n} marked attended`);
  }
  if(d.sheet)return d.sheet==="changes"?openChanges():openSheet(d.sheet);
  if(d.ics){const c=state.classes.find(x=>classIdentity(x)===d.ics);if(c)downloadClassIcs(c);return}
  switch(b.id){
    case"swap":[state.busFrom,state.busTo]=[state.busTo,state.busFrom];state.earlier=false;save(KEYS.busRoute,{from:state.busFrom,to:state.busTo});haptic();render();return play("#busBody","rise");
    case"earlier":state.earlier=!state.earlier;return render();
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
sheet.addEventListener("cancel",e=>{e.preventDefault();closeSheet()});
/* a sideways swipe on the day or month bar moves a week or a month */
let sx=null,sy=0;
$("#schedTop").addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
$("#schedTop").addEventListener("touchend",e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)<44||Math.abs(dy)>Math.abs(dx))return;state.view==="month"?shiftMonth(dx<0?1:-1):shiftDay(dx<0?7:-7)},{passive:true});
window.addEventListener("storage",e=>{if(!e.key||e.key.startsWith("classbl07")){state.profile=load(KEYS.profile,{name:""});state.notifications=load(KEYS.notifications,[]);render(true)}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){render();maybeRefreshCalendar()}});
setInterval(()=>{if(!document.hidden){render();maybeRefreshCalendar()}},20000);

/* a living sky: slow clouds and birds by day, stars after dark, light on the water */
$$(".hero").forEach(h=>h.insertAdjacentHTML("afterbegin",`<div class="sky" aria-hidden="true"><i class="cl a"></i><i class="cl b"></i><svg class="birds" viewBox="0 0 60 24"><path d="M4 12q5-6 9 0q4-6 9 0M28 6q4-5 7 0q3-5 7 0M40 18q3-4 6 0q3-4 6 0"/></svg>${[[12,3],[28,2],[45,4],[55,5],[63,16],[78,7],[90,3],[52,24]].map(([x,y],i)=>`<i class="st" style="left:${x}%;top:${y}%;animation-delay:${-i*.7}s"></i>`).join("")}<i class="shoot"></i>${[[8,34],[24,22],[39,40],[52,28],[66,38],[80,24],[91,36]].map(([x,y],i)=>`<i class="gl" style="left:${x}%;bottom:${y}px;animation-delay:${-i*.55}s"></i>`).join("")}</div>`));

state.classes=filteredClasses();announceDataChanges();
const start={today:"today",planner:"schedule",schedule:"schedule",bus:"bus",mess:"mess"}[q.get("shortcut")]||"today";
state.tab=start;$(`#tab-${start}`).classList.remove("on");go(start);
if(localStorage.getItem(KEYS.onboarded)!=="true"&&!load(KEYS.profile,null))openSheet("hello");
setTimeout(maybeRefreshCalendar,1200);
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("service-worker.js",{updateViaCache:"none"}).catch(()=>{});
})();
