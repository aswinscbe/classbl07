window.EXAM_DATA = [
  { date: "2026-09-27", slots: {
    forenoon: { code: "DBST", subject: "Digital Business Strategy and Transformation" },
    afternoon: { code: "OS", subject: "Operations Strategy" },
    evening: { code: "ACC", subject: "Advanced Corporate Communication" }
  } },
  { date: "2026-09-28", slots: {
    forenoon: { code: "SM", subject: "Strategic Management" },
    afternoon: { code: "PM", subject: "Product Management" },
    evening: { code: "CB", subject: "Consumer Behaviour" }
  } },
  { date: "2026-09-29", slots: {
    forenoon: { code: "MAAS", subject: "Marketing Automation & Agentic Systems (MAAS)" },
    afternoon: { code: "CV", subject: "Corporate Valuation" },
    evening: { code: "SBM", subject: "Strategic Brand Management" }
  } },
  { date: "2026-09-30", slots: {
    forenoon: { code: "POM", subject: "Project Management" }
  } }
];

/* PGP BL07 Term IV end-term exams, from the Programmes Office sheet dated 15 December 2026.
   The sheet gives a date and forenoon or afternoon only: no clock times, no rooms.
   Codes are filled in where this app already knows the course. The old design in classic/
   reads EXAM_DATA above and ignores this. */
window.TERM4_EXAMS = [
  { date: "2027-01-16", slot: "forenoon", subject: "Financial Crises" },
  { date: "2027-01-16", slot: "forenoon", subject: "Taste: Theatre of Consumption" },
  { date: "2027-01-16", slot: "afternoon", subject: "Executive Presence, Influence & Storytelling", code: "EPIS" },
  { date: "2027-01-18", slot: "forenoon", subject: "Integrated Marketing Communication" },
  { date: "2027-01-18", slot: "forenoon", subject: "Global Business Dynamics" },
  { date: "2027-01-18", slot: "afternoon", subject: "AI in Marketing: Foundations, Trends and Perspectives" },
  { date: "2027-01-18", slot: "afternoon", subject: "Mergers Acquisitions & Corporate Restructuring" },
  { date: "2027-01-19", slot: "forenoon", subject: "Managing Business with Generative and Agentic AI", code: "MBGAI" },
  { date: "2027-01-19", slot: "afternoon", subject: "Sustainable Business Strategy" },
  { date: "2027-01-20", slot: "forenoon", subject: "Managing Business Markets" },
  { date: "2027-01-20", slot: "forenoon", subject: "Cross Cultural Communication" },
  { date: "2027-01-20", slot: "afternoon", subject: "Strategy Implementation", code: "SI" },
  { date: "2027-01-21", slot: "forenoon", subject: "Equity Research" },
  { date: "2027-01-21", slot: "forenoon", subject: "Supply Chain Strategy & Management" },
  { date: "2027-01-21", slot: "afternoon", subject: "Models and Frameworks of Strategic Analysis", code: "MFSA" },
  { date: "2027-01-22", slot: "forenoon", subject: "Globalisation and Culture", code: "GC" },
  { date: "2027-01-22", slot: "afternoon", subject: "Financial Statement Analysis", code: "FSA" }
];
