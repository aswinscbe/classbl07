window.CAMPUS_DATA = {
  /* Student bus timetable, transcribed from the official sheet (w.e.f. 09.06.2026).
     Each trip is its full stop sequence, not a from/via/to triple: 20 of the 41 trips
     call at four stops, which the old three-field shape could not hold — every Main
     Gate extension silently lost its C&D Housing stop. A stop carries its own clock
     time where the sheet prints one, so arrival is read rather than estimated. */
  bus: [
    ["08:55",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["09:05",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["10:25",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["10:35",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["10:37",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["11:00",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["11:45",[["Main Gate"],["C&D Housing"],["Phase V Campus","11:55"],["PGP Auditorium"]]],
    ["12:07",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["12:08",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["13:35",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["13:38",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["13:45",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["14:05",[["Main Gate"],["C&D Housing"],["Phase V Campus","14:10"],["PGP Auditorium"]]],
    ["14:15",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["14:17",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["15:00",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["15:30",[["Main Gate"],["C&D Housing"],["Phase V Campus","15:40"],["PGP Auditorium"]]],
    ["15:50",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["15:52",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["16:15",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["17:00",[["Main Gate"],["C&D Housing"],["Phase V Campus","17:10"],["PGP Auditorium"]]],
    ["17:20",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["17:22",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["18:00",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["18:20",[["Main Gate"],["C&D Housing"],["Phase V Campus","18:30"],["PGP Auditorium"]]],
    ["18:50",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["18:52",[["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["19:00",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["20:00",[["Main Gate"],["C&D Housing","20:05"],["Phase V Campus"],["PGP Auditorium"]]],
    ["20:10",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]]],
    ["20:15",[["C&D Housing"],["Phase V Campus","20:20"],["PGP Auditorium"]]],
    ["20:25",[["PGP Auditorium"],["Phase V Campus","20:30"],["C&D Housing"],["Main Gate"]]],
    ["21:00",[["Main Gate"],["C&D Housing"],["Phase V Campus","21:10"],["PGP Auditorium"]]],
    ["21:30",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]],true],
    ["21:50",[["PGP Auditorium"],["Phase V Campus","21:55"],["C&D Housing"],["Main Gate"]]],
    ["22:20",[["Main Gate"],["C&D Housing"],["Phase V Campus","22:30"],["PGP Auditorium"]]],
    ["22:40",[["PGP Auditorium"],["Phase V Campus","22:45"],["C&D Housing"],["Main Gate"]]],
    ["23:00",[["Main Gate"],["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]],
    ["23:20",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"]],true],
    ["23:30",[["PGP Auditorium"],["Phase V Campus"],["C&D Housing"],["Main Gate"]]],
    ["00:00",[["Main Gate"],["C&D Housing"],["Phase V Campus"],["PGP Auditorium"]]]
  ].map(([time,stops,returnsToPgp])=>{
    const seq=stops.map(([name,at])=>({name,at:at||null}));
    /* from/via/to stay for the code that predates the stops array. */
    return{time,stops:seq,from:seq[0].name,via:seq[1]?seq[1].name:null,
      to:seq[seq.length-1].name,mainGate:seq.some(s=>s.name==="Main Gate"),
      returnsToPgp:!!returnsToPgp};
  }),
  /* ===== Special bus schedules, by date =====
     Empty: the ordinary sheet above is the timetable, on every day.

     The mechanism stays, because the institute does this for every big event and the
     next one is only a data drop away. Add a date to both maps and that date's board
     switches over completely, with a banner saying the usual schedule is not running:

         busDays:   "2026-11-13": {label:"Inter-IIM 2026"}          // and optional note
         busByDate: "2026-11-13": [ ["07:30",[["PGP Auditorium"],["Phase V Campus"],
                                              ["C&D Housing"],["Main Gate"]]], ... ]

     Two things to know when filling it, both learned the hard way on the Inter-IIM
     sheet. A sheet's "via" column is shorthand and leaves stops out, so derive each
     sequence from the corridor instead of copying it:

         PGP Auditorium - D Landing - Phase V - C&D Housing - Main Gate

     a service calls at every stop between its two endpoints. And D Landing is NOT C&D
     Housing; it is a stop the app does not model, so leave it out of the sequence
     rather than folding it into another stop.

     The Inter-IIM 2026 tables for 13-15 November were removed when the event ended;
     they are in the history at commit 7279a2c if they are ever wanted again. */
  busDays: {},
  busByDate: {},
  /* Which sheet this menu came from, carried as data so the app can say so rather
     than leaving people to guess whether they are reading a stale menu. Update these
     two lines whenever the menu below is replaced. */
  messMeta: {
    label:"December 2026",
    effectiveIso:"2026-12-01",
    note:"Menu is tentative \u2014 items change with market availability.",
    /* Infrastructure Committee mail, 14 December 2026. Change id when the text changes. */
    notice:{id:"p5-closed-20261215",from:"2026-12-15",title:"Phase 5 mess is closed",text:"Eat at J Mess or H Mess until further notice. The night canteen is closed too. The truckshop is open."}
  },
  /* Special meals, one date at a time. They replace that meal in the weekly menu.
     Christmas: Infrastructure Committee mail, 24 December 2026. */
  messByDate: {
    "2026-12-25":{lunch:{special:"Christmas lunch",note:"A special menu from the Infrastructure Committee",mains:["Chicken 65","Paneer kofta"],
      courses:[["Starters",["Chicken 65","Gobi 65","Shev puri"]],["Main course",["Wheat paratha","Aloo bhujia","Basmati mutter pulav","Mirchi ka salan","Navratan dal","Paneer kofta","Pineapple raita"]],["Dessert, drink",["Plum cake","Badam milk"]]]}}
  },
  /* IIM Kozhikode students' mess, December 2026 sheet.

     One departure from the sheet as printed. Friday dinner is a biryani night: the
     paneer biryani sits on the Rice row and the chicken biryani on the Dal row, with
     no bread and no separate mains, so it is stored as a combo the way the October
     and November biryani nights were - otherwise the card would offer a chicken
     biryani as somebody's dal.

     Everything else is verbatim, absences included. Saturday lunch has no special veg
     and no fish/egg; Tuesday dinner has no veg/non-veg pair; Wednesday dinner has no
     dal and no dessert. Unlike November, the Kadai pair on Wednesday is printed the
     right way round, so nothing needed swapping back. */
  mess: {
    monday:{
      breakfast:["Idli","Medu vada","Coconut chutney","Sambhar","Boiled egg","Chocos","Boiled pulses","Chef's choice of fruit","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Wheat chapati","Ash gourd dal","Baingan bharta","Punjabi chole","Lemon rice","Plain rice","Rasam","Lassi","Pappad"],splVeg:"Golden corn gobhi dry",fishEgg:"Fish curry"},
      dinner:{combo:false,items:["Veg salad","Chapati / phulka","Bhindi fry","Peas pulao","Masala dal","Jeera buttermilk","Fryums","Pickle"],dessert:"Cup ice cream (1 piece)",veg:"Palak paneer",nonVeg:"Chettinad chicken"}
    },
    tuesday:{
      breakfast:["Vada pav / bread pakoda","Green moong khichdi","Coriander, mint & khajur chutney","Pickle","Boiled egg","Cornflakes","Boiled pulses","Papaya","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Wheat chapati","Palak dal","Carrot matar","Kadhi pakoda","Curry leaves rice","Plain rice","Sambhar","Curd","Pappad"],splVeg:"Rajma masala",fishEgg:"Egg pepper roast"},
      dinner:{combo:false,items:["Veg salad","Chapati / phulka","Shev bhaji","Raw banana fry","Bisi bele baath + white rice","Channa dal","Boondi raitha","Spicy boondi","Pickle"],dessert:"Gulab jamun"}
    },
    wednesday:{
      breakfast:["Masala dosa","Veg poha","Sambhar","Coriander chutney","Boiled egg","Chocos","Boiled pulses","Guava","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Wheat chapati","Dal tadka","Cabbage muttar masala","Veg kofta curry","Tomato rice","Plain rice","Rasam","Buttermilk","Pappad"],splVeg:"Soya curry",fishEgg:"Kerala fish curry",sweet:"Moong dal / carrot halwa"},
      dinner:{combo:false,items:["Veg salad","Chapati / phulka","Kadala curry","Gobhi dry","Vangi bath","Curd","Fryums","Pickle"],veg:"Kadai paneer",nonVeg:"Kadai chicken"}
    },
    thursday:{
      breakfast:["Dal pakwan","Set dosa","Imli amchur chutney","Vada curry","Boiled egg","Corn flakes","Boiled pulses","Mixed fruits","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Wheat chapati","Bengal gram dal fry","Dum aloo banaras","Rajma raseela","Coconut rice","Plain rice","Sambhar","Jeera buttermilk","Pappad"],splVeg:"Bhindi kurkure",fishEgg:"Egg curry"},
      dinner:{combo:false,items:["Veg salad","Chapati / phulka","Mutter masala","Mix veg poriyal","Jeera rice","Tomato pappu","Buttermilk","Fryums","Pickle"],dessert:"Fruit custard",veg:"Shahi paneer",nonVeg:"Chicken kolhapuri"}
    },
    friday:{
      breakfast:["Aloo paratha","Veg wheat upma","Curd","Coriander mint chutney","Boiled egg","Chocos","Boiled pulses","Watermelon","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Wheat chapati","Dal makkani","Corn palak","Kootu curry","Corn pulao","Plain rice","Rasam","Curd","Pappad"],splVeg:"Besan gatte",fishEgg:"Fish curry (Nellore chepala pulusu)"},
      dinner:{combo:true,items:["Onion salad","Mirchi ka salan","Onion cucumber raitha","Pickle"],dessert:"Semiya kheer",veg:"Hyderabadi paneer dum biryani",nonVeg:"Hyderabadi chicken dum biryani"}
    },
    saturday:{
      breakfast:["Missi / methi roti","Pessarattu","Tomato chutney","Aloo matar","Boiled egg","Cornflakes","Boiled pulses","Banana","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Puri","Yellow dal","Kadai veg dry","Pindi chole","Tamarind rice","Plain rice","Sambhar","Lassi","Pappad"],sweet:"Sweet boondi"},
      dinner:{combo:false,items:["Veg salad","Chapati / phulka","Lowki tomato","Paneer lababdar","Bagara rice","Dal tadka","Plain curd","Fryums","Pickle"],veg:"Peanut masala",nonVeg:"Egg kolhapuri"}
    },
    sunday:{
      breakfast:["Pav","Ragi dosa","Misal","Coconut red chutney","Omelette","Chocos","Boiled pulses","Papaya","Bread, butter & jam","Tea / coffee / milk"],
      lunch:{items:["Veg salad","Wheat chapati","Arhar dal","Honey chilli potato","Soya capsicum","Tawa pulao","Plain rice","Rasam","Jeera buttermilk","Pappad"],splVeg:"Masala peanut dry",fishEgg:"Egg burji"},
      dinner:{combo:false,items:["Veg salad","Chapati / phulka","White peas kuruma","Cluster beans","Veg pulao","Dal maharani","Buttermilk","Fryums","Pickle"],dessert:"Balushahi",veg:"Paneer tikka masala",nonVeg:"Chicken tikka masala"}
    }
  }
};
