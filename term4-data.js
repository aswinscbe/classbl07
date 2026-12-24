/* PGP BL07 Term IV, Academic Year 2026-27, Section A.
   Compiled from the IIMK Term IV calendar feed (the six "Term IV <code> (A)" Google
   calendars the programme office publishes), last read on 24 December 2026.

   Baked in rather than fetched live, for the same reason the immersion schedule was:
   this is a static page on GitHub Pages with no backend, and reading a private Google
   calendar from the browser needs OAuth and a server to hold the secret. Re-compiling
   is a single pass over the feed whenever the office republishes.

   Session numbers are the programme office's own ("Session No: 7"), not a count
   derived here, so "7 of 25" means what the attendance register means.

   A few MFSA rows sit in CR A4 rather than the usual CR A3.
   That is in the feed, not a transcription slip, and it is exactly the kind of thing
   worth being shown rather than averaged away. */
window.TERM4_META={
  term:"Term IV",year:"2026-27",section:"A",
  /* The portal's own term record, not the first and last session: teaching ends
     13 January but the term runs to the 15th, and the weekly quiz slot sits in that
     tail. Inferring the end from the last class had it five days short. */
  startIso:"2026-10-26",endIso:"2027-01-15",
  lastTeachingIso:"2027-01-13",
  defaultRoom:"CR A3",
  /* Last reconciled against the programme office's calendar feed. Shown in the app
     so nobody trusts a stale table without knowing how old it is. */
  verifiedIso:"2026-12-24",
  minCredits:16,maxCredits:18
};
/* Institute holidays from the portal feed. Both fall outside teaching days this term,
   which is worth showing rather than leaving to coincidence. */
window.TERM4_HOLIDAYS={"2026-11-08":"Diwali","2026-12-25":"Christmas"};
/* A standing batch-wide quiz slot, every Thursday 14:30-15:45, with no course or room
   attached — it is a reserved hour rather than a class, so it is kept apart from the
   session list and drawn differently. */
window.TERM4_EVENTS=["2026-10-29","2026-11-05","2026-11-12","2026-11-19","2026-11-26",
  "2026-12-03","2026-12-10","2026-12-17","2026-12-24","2026-12-31","2027-01-07","2027-01-14"]
  .map(dateIso=>({dateIso,startTime:"14:30",endTime:"15:45",title:"Quiz slot",
    code:"QUIZ",course:"PGP BL07 \u00b7 Quiz slot",venue:"IIM Kozhikode",kind:"event",status:"Scheduled"}));
window.TERM4_COURSES={
  /* Prof. Swati Jain took sessions 1 to 16; each row below names whoever takes that session. */
  MBGAI:{title:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',credits:3,sessions:24},
  FSA:{title:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',credits:2,sessions:15},
  MFSA:{title:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',credits:3,sessions:24},
  GC:{title:'Globalisation and Culture',faculty:'Prof. A F Mathew',credits:3,sessions:27},
  SI:{title:'Strategy Implementation',faculty:'Prof. Sumit Mitra',credits:2,sessions:17},
  EPIS:{title:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',credits:2,sessions:16},
};
window.TERM4_CLASSES = [
  {dateIso:"2026-10-26",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:1,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-26",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:2,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-27",startTime:"10:45",endTime:"12:00",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:1,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-27",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:2,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-27",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:1,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-27",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:2,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-28",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:3,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-28",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:4,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-28",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:1,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-29",startTime:"12:15",endTime:"13:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:1,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-29",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:3,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-29",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:4,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-10-30",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:2,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-02",startTime:"12:15",endTime:"13:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:2,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-02",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:5,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-02",startTime:"20:30",endTime:"21:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:6,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-03",startTime:"10:45",endTime:"12:00",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:3,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-03",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:4,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-03",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:5,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-03",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:6,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-04",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:7,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-04",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:8,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-04",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:3,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-05",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:7,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-05",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:8,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-06",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:4,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-07",startTime:"10:45",endTime:"12:00",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:3,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-09",startTime:"12:15",endTime:"13:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:4,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-10",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:5,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-10",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:9,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-10",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:10,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-11",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:9,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-11",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:10,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-11",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:5,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-12",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:11,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-12",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:12,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-13",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:6,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-14",startTime:"10:45",endTime:"12:00",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:5,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-14",startTime:"14:30",endTime:"15:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:11,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-14",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:12,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-15",startTime:"14:30",endTime:"15:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:13,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-15",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:14,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-16",startTime:"12:15",endTime:"13:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:6,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-17",startTime:"10:45",endTime:"12:00",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:6,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-17",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:7,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-17",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:13,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-17",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:14,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-18",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:15,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-18",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Swati Jain',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:16,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-19",startTime:"16:00",endTime:"17:15",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:7,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-19",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:15,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-19",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:16,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-21",startTime:"10:45",endTime:"12:00",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:8,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-23",startTime:"12:15",endTime:"13:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:9,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-24",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:17,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-24",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:18,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-25",startTime:"16:00",endTime:"17:15",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:8,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-25",startTime:"17:30",endTime:"18:45",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:9,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-25",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:7,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-26",startTime:"16:00",endTime:"17:15",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:10,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-26",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A4",room:"CR A4",sessionNo:19,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-26",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A4",room:"CR A4",sessionNo:20,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-27",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:8,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-28",startTime:"10:45",endTime:"12:00",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:11,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-28",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:9,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-30",startTime:"12:15",endTime:"13:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:12,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-11-30",startTime:"14:30",endTime:"15:45",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:13,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-01",startTime:"10:45",endTime:"12:00",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:10,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-01",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:11,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-01",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A4",room:"CR A4",sessionNo:21,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-01",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A4",room:"CR A4",sessionNo:22,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-01",startTime:"20:30",endTime:"21:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:10,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-02",startTime:"17:30",endTime:"18:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:11,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-02",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:12,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-03",startTime:"16:00",endTime:"17:15",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:14,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-03",startTime:"17:30",endTime:"18:45",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A4",room:"CR A4",sessionNo:23,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-03",startTime:"19:00",endTime:"20:15",code:"MFSA",course:'Models and Frameworks of Strategic Analysis',faculty:'Prof. Anubha Shekhar Sinha & Prof. Salman Ali',venue:"IIM Kozhikode \u00b7 CR A4",room:"CR A4",sessionNo:24,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-04",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:13,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-04",startTime:"20:30",endTime:"21:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:14,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-05",startTime:"10:45",endTime:"12:00",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:15,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-07",startTime:"09:15",endTime:"10:30",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:16,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-07",startTime:"17:30",endTime:"18:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:15,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-07",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:16,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-08",startTime:"10:45",endTime:"12:00",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:12,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-08",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:13,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-09",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:17,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-10",startTime:"16:00",endTime:"17:15",code:"SI",course:'Strategy Implementation',faculty:'Prof. Sumit Mitra',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:17,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-10",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:18,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-11",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:19,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-15",startTime:"17:30",endTime:"18:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:20,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-15",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:21,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-16",startTime:"17:30",endTime:"18:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:22,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2026-12-16",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:23,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-02",startTime:"10:45",endTime:"12:00",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:1,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-02",startTime:"12:15",endTime:"13:30",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:2,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-02",startTime:"14:30",endTime:"15:45",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:3,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-02",startTime:"16:00",endTime:"17:15",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:4,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-03",startTime:"10:45",endTime:"12:00",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:5,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-03",startTime:"12:15",endTime:"13:30",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:6,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-03",startTime:"14:30",endTime:"15:45",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:7,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-03",startTime:"16:00",endTime:"17:15",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:8,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-04",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:17,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-04",startTime:"17:30",endTime:"18:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:24,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-04",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:25,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-05",startTime:"10:45",endTime:"12:00",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:14,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-05",startTime:"12:15",endTime:"13:30",code:"FSA",course:'Financial Statements Analysis',faculty:'Prof. Rachappa Shette',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:15,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-05",startTime:"19:00",endTime:"20:15",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:26,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-06",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:18,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-06",startTime:"17:30",endTime:"18:45",code:"GC",course:'Globalisation and Culture',faculty:'Prof. A F Mathew',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:27,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-08",startTime:"14:30",endTime:"15:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:19,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-08",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:20,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-09",startTime:"10:45",endTime:"12:00",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:9,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-09",startTime:"12:15",endTime:"13:30",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:10,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-09",startTime:"14:30",endTime:"15:45",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:11,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-09",startTime:"16:00",endTime:"17:15",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:12,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-10",startTime:"10:45",endTime:"12:00",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:13,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-10",startTime:"12:15",endTime:"13:30",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:14,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-10",startTime:"14:30",endTime:"15:45",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:15,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-10",startTime:"16:00",endTime:"17:15",code:"EPIS",course:'Executive Presence, Influence & Storytelling',faculty:'Prof. Deepa Sethi',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:16,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-11",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:21,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-11",startTime:"17:30",endTime:"18:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:22,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-13",startTime:"14:30",endTime:"15:45",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:23,type:"Elective",section:"A",status:"Scheduled"},
  {dateIso:"2027-01-13",startTime:"16:00",endTime:"17:15",code:"MBGAI",course:'Managing Business with Generative and Agentic AI',faculty:'Prof. Kalpit Sharma',venue:"IIM Kozhikode \u00b7 CR A3",room:"CR A3",sessionNo:24,type:"Elective",section:"A",status:"Scheduled"},
];

/* Changes announced outside the calendar feed. Applied on top of whichever schedule
   source is in use, so a cancellation reaches people reading their own calendar too -
   they would otherwise never see an edit made to the table above.
   Matched on code + sessionNo + dateIso. */
window.TERM4_OVERRIDES=[
  {code:"MFSA",sessionNo:4,dateIso:"2026-10-29",status:"Cancelled",note:"Cancelled by the programme office"},
  /* Prof. Kalpit Sharma takes the last eight MBGAI sessions (his mail of 24 December 2026).
     Here too, so calendars read before the change show the right name. */
  ...[17,18,19,20,21,22,23,24].map(sessionNo=>({code:"MBGAI",sessionNo,faculty:"Prof. Kalpit Sharma"}))
];
