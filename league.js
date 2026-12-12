/* Paper Football: franchise data and rules (no DOM). */
(function(){
const PF=window.PF=window.PF||{};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

const FIRST='James Marcus Tyler Jordan Malik Ethan Caleb Isaiah Andre Mason Darius Luke Xavier Owen Jalen Elijah Cole Devin Trey Nolan Miles Bryce Carter Jaylen Hunter Logan Dominic Reggie Austin Kendall Zion Grant Rashad Wyatt Brandon Kobe Mateo Damon Eli Tristan Jace Corey Amir Victor Shane Omar Desmond Theo Brady Quentin Roman Silas Tariq Felix Gavin Marco Rafael Cyrus Nico Jamal'.split(' ');
const LAST='Johnson Williams Brooks Carter Hayes Bennett Coleman Reed Price Foster Barnes Hughes Ward Bryant Simmons Fisher Porter Wallace Dixon Holmes Graves Mercer Ellison Rivers Lawson Pierce Hammond Sutton Garrett Nash Doyle Vance Booker Quinn Monroe Harlan Blake Whitaker Crosby Sterling Maddox Delgado Okafor Nguyen Park Romero Castillo Moreau Khan Petrov Haddad Lindqvist Abara Moretti Santos Ito Kowalski Brennan Yates Fontaine Ruiz'.split(' ');
const FAV_LAST='Khwaja Yaqubie Osmani Saeed Abdullah Semerkant Ghafary Jalili Amani Wahabzadah'.split(' ');
const FAV_FIRST='Amir Isa Zabi Salam Amin Suleiman Amon Fardin Adil Farid Kihan Najim Naim Mustafa Nabil Alim Zakariya Dean Aziz Wali Elias Jawid Hamza Ibrahim Mahmoud Zaher Zaki Nemat Shekeeb Zia Ismail Ishaq Qais Sharif Khalil Ahmad Yousef Yousuf Ihsan Jahan Timur Babur Masood Abdul-Rahman Daoud Baktosh Arif Yoonus Yahya Idris Rayyan Adam Daniel Aiden'.split(' ');
/* Favorite names show up 3x as often as any other name. */
const weighted=(base,fav)=>{const rest=base.filter(n=>!fav.includes(n));return rest.concat(fav,fav,fav)};
const FIRST_W=weighted(FIRST,FAV_FIRST),LAST_W=weighted(LAST,FAV_LAST);
/* Keep names culturally consistent: Muslim first names get Muslim last names and the
   rest get the general list. A few names common in both (Adam, Daniel, ...) can go either way. */
const AMBIG=['Adam','Daniel','Aiden','Dean','Elias','Jamal','Malik','Rashad'];
const M_FIRST=new Set(FAV_FIRST.concat(['Omar','Tariq']).filter(n=>!AMBIG.includes(n)));
const M_LAST=FAV_LAST.concat('Khan Haddad Rahimi Karimi Hakimi Noori Sultani Hashimi Popal Haidari Qureshi Siddiqui Rahman Hussain Nazari Wardak Mansoor Sadat Hamidi Azizi'.split(' '));
const M_LAST_W=weighted(M_LAST,FAV_LAST),G_LAST_W=LAST.filter(n=>!M_LAST.includes(n));
/* Amir's list: these names are only ever used whole, first and last together. Their first and last names are
   kept out of the mix-and-match pools so they never show up split or paired with someone else's name.
   About 3 in 10 new players get one, dealt from a shuffled deck so the same name doesn't repeat until all are used. */
const FULL_NAMES=['Amir Yaqubie','Amin Yaqubie','Jawid Khwaja','Amin Khwaja','Ihsan Khwaja','Ehsan Barakzai','Naim Yaqubie','Najim Yaqubie','Mustafa Yaqubie','Timur Rahim','Babur Rahim','Jahan Rahim','Jahan Ibrahimi','Amir Aminzada','Shekeeb Khwaja','Shekib Bashir','Ahmad Halimi','Suliman Halimi','Omaid Halimi','Bilal Halimi','Amon Wahabzadah','Suleiman Wahabzadah','Kihan Wahabzadah','Fardin Osmani','Adil Osmani','Farid Osmani','Ahrmon Mahanpour','Sami Jafri','Arash Mahanpour','Ramin Yaqubie','Yasin Yaqubie','Kabir Yaqubie','Zaher Yaqubie','Nabi Yaqubie','Ali Yaqubie','Saeed Yaqubie','Sulaiman Khwaja','Yousuf Khwaja','Sameem Khwaja','Mersal Khwaja','Sameer Semerkant','Sabir Semerkant','Nemat Khwaja','Zia Khwaja','Zaki Khwaja','Ahmed Khwaja','Khalid Amini','Aiden Amini','Elias Khwaja','Isa Khwaja','Esa Khwaja','Eissah Aminzadah','Rayyan Yaqubie','Idris Yaqubie','Isa Yaqubie','Khalid Nadiri','Ismail Ghafary','Qais Ghafary','Qasim Ghafary','Ishaq Khwaja','Imran Bokhari','Abdul-Rahman Khwaja','Abdul-Rahman Rahim','Khalil Rahimi','Zakariya Rahimi','Zabi Khwaja','Adil Khwaja','Alim Khwaja','Nabil Zakir','Zakir Zakir','Abdul-Hamid Khwaja','Arif Osmani','Turan Wahabzadah','Abdullah Khwaja','Mustafa Khwaja','Yahya Khwaja','Latif Tursonzadah','Yousef Tursonzadah','Arif Tursonzadah','Ayoub Tursonzadah','Yaqub Tursonzadah','Esa Tursonzadah','Yahya Tursonzadah','Yaqub Najimi','Yousuf Najimi','Ali Najimi','Solyman Najimi','Hamza Najimi','Hakim Najimi','Masood Khwaja','Hamza Hatmi','Mustafa Hatmi','Aman Amani','Abdullah Amani','Hasib Amani','Firdous Tursonzadah','Faisal Tursonzadah','Bilal Khwaja','Ibrahim Khwaja','Ibrahim Ibrahimi','Zakariya Khwaja','Dean Khwaja','Aziz Rashidzadah','Dean Rashidzadah','Majid Rashidzadah','Weis Khwaja','Shams Khwaja','Mahmoud Khwaja','Enayat Khwaja','Salam Jalili','Bashir Jalili','Ahsan Ismailzadah','Hamza Jalili','Nazir Jalili','Yoonus Khwaja','Yusuf Khwaja','Daoud Esmati','Baktosh Ayoub','Walid Khwaja','Sal Khwaja','Haroon Khwaja','Haroon Esmati','Reshad Abrar','Fazil Abrar','Ratib Abrar','Louis Tiglias','Brendan Wright','Sean Reid','Patrick Vaughn','Sean Carroll','Mike Capobianco','Nick Lollo','Mike Fierro','Nick Evangelista','Louis Evangelista','John Rozzo','Chris Serio','Joe Ryan'];
const RESERVED=new Set(FULL_NAMES.flatMap(n=>n.toLowerCase().split(' ')));
const free=a=>a.filter(n=>!RESERVED.has(n.toLowerCase()));
let fullDeck=[];
const nextFull=()=>{if(!fullDeck.length)fullDeck=FULL_NAMES.slice().sort(()=>Math.random()-0.5);return fullDeck.pop()};
const FIRST_F=free(FIRST_W),M_LAST_F=free(M_LAST_W),G_LAST_F=free(G_LAST_W);
/* girls' names, for girls' and co-ed leagues: a general list plus Muslim names (which take Muslim last names) */
const FIRST_G='Emma Olivia Ava Sophia Mia Isabella Chloe Madison Taylor Morgan Riley Avery Harper Ella Grace Lily Zoe Natalie Brianna Jasmine Aaliyah Destiny Gabriella Maya Sienna Camila Valeria Lucia Nia Imani Kayla Alexis Peyton Kennedy Brooke Paige Sydney Jade Daniela Hailey Savannah Leah Naomi Ruby Claire Audrey Stella Bella Skylar Jada Kiara Tiana Alicia Vanessa Megan Rachel Hannah Abigail Lauren Jenna'.split(' ');
const FAV_FIRST_G='Mariam Fatima Zahra Aisha Laila Nadia Yasmin Amina Hana Layla Zainab Maryam Noor Sana Farida Parisa Shabnam Soraya Mina Roya Sahar Nazanin Huda Samira'.split(' ');
const FIRST_GW=weighted(FIRST_G.concat(FAV_FIRST_G),FAV_FIRST_G),M_FIRST_G=new Set(FAV_FIRST_G);
/* girls: Black 30%, white 33%, Muslim 19%, a general mixed list 18% */
const BG_FIRST='Aaliyah Imani Nia Jada Kiara Tiana Destiny Ebony Keisha Shanice Aniyah Jasmine Brianna Zuri Amara Kendra Tasha Monique Janelle Simone'.split(' '),WG_FIRST='Emily Katie Megan Hannah Abigail Madison Ashley Brooke Kaitlyn Sarah Molly Hailey Lauren Allison Paige Haley Kelsey Morgan Taylor Riley Lindsey Erin'.split(' ');
const randNameF=()=>{const g=grp([['b',30],['w',33],['m',19],['g',18]]);if(g==='m')return `${pick(FAV_FIRST_G)} ${pick(M_LAST_F)}`;if(g==='b')return `${pick(BG_FIRST)} ${pick(B_LAST)}`;if(g==='w')return `${pick(WG_FIRST)} ${pick(W_LAST)}`;return `${pick(FIRST_G)} ${pick(G_LAST_F)}`};
/* names by gender: players follow the league (boys, girls or co-ed); coaches, GMs and owners can be anyone, with
   more women running girls' and co-ed programs */
const FEM=new Set(FIRST_G.concat(FAV_FIRST_G,'Aaliyah Imani Nia Jada Kiara Tiana Destiny Ebony Keisha Shanice Aniyah Jasmine Brianna Zuri Amara Kendra Tasha Monique Janelle Simone Emily Katie Megan Hannah Abigail Madison Ashley Brooke Kaitlyn Sarah Molly Hailey Lauren Allison Paige Haley Kelsey Morgan Taylor Riley Lindsey Erin'.split(' ')));const isFemName=n=>FEM.has(String(n||'').split(' ')[0]);
const indyCC=L=>{const i=L&&L.set&&L.set.indy;return i&&i.cc!=='US'&&PF.NAMES?i.cc:null};
const pName=L=>{const g=L&&L.set&&L.set.gender,cc=indyCC(L);if(cc)return PF.NAMES.nameFor(cc,g==='f'||(g==='x'&&Math.random()<0.5)?'f':'m');return g==='f'||(g==='x'&&Math.random()<0.5)?randNameF():randName()};
const staffName=L=>{const g=L&&L.set&&L.set.gender,cc=indyCC(L);if(cc)return PF.NAMES.nameFor(cc,Math.random()<(g==='f'?0.6:g==='x'?0.4:0.12)?'f':'m');return Math.random()<(g==='f'?0.6:g==='x'?0.4:0.12)?randNameF():randName()};
/* Name mix for US leagues (boys): Amir's full names 6% of the time; then Black 30%, white 27%, Muslim 23%, a general
   mixed list 12%, Hispanic 5%, Asian 3%. */
const B_FIRST=free('DeShawn Jamarcus Tyrell Darnell Terrell Marquise Jaquan Demetrius Lamar Cedric Darius Andre Malik Jalen Jaylen Isaiah Elijah Xavier Desmond Reggie Rashad Kendrick Deandre Tavon Trevon Antoine Jerome Tyrone Marcus Dante Keon Javon Ja\'Marr Jahmyr Travon Quincy Kareem Devonte Amari Zaire Khalil Cortez Jamison Marlon Darrius Kwame'.split(' '));
const B_LAST=free('Washington Jefferson Jackson Robinson Harris Banks Freeman Mosley Gaines Battle Gilliam Henderson Jenkins Coleman Simmons Bryant Wallace Dixon Booker Holmes Woods Brooks Williams Johnson Davis Thomas Moore Taylor Walker Grant Pettway Whitfield Toliver McNeil Hairston Dawkins Ruffin Wiggins Mayfield'.split(' '));
const W_FIRST=free('Connor Jake Cody Garrett Hunter Brett Chase Blake Colton Dylan Tanner Zach Ryan Kyle Logan Wyatt Austin Cole Bryce Brady Tucker Gavin Luke Jackson Carson Hayden Mason Owen Grant Drew Trent Wade Shane Bo Clay Peyton Reid Nolan Sawyer Cooper'.split(' '));
const W_LAST=free('Miller Anderson Schmidt Sullivan O\'Brien Murphy Peterson Olson Hansen Larson Mueller Wagner Thompson Clark Lewis Young Allen King Wright Scott Baker Adams Nelson Hill Campbell Mitchell Roberts Turner Phillips Parker Evans Edwards Collins Stewart Morris Rogers Cook Morgan Cooper Kelly Howard'.split(' '));
const H_FIRST=free('Mateo Santiago Diego Alejandro Carlos Luis Javier Miguel Adrian Julian Gabriel Angel Jose Ricardo Marco Rafael'.split(' ')),H_LAST=free('Garcia Rodriguez Martinez Lopez Gonzalez Hernandez Perez Sanchez Ramirez Torres Flores Rivera Delgado Castillo Romero Ruiz'.split(' '));
const A_FIRST=free('Kenji Ryan Kevin Daniel Brandon Justin Jason Eric Andrew Tommy Kai Ethan'.split(' ')),A_LAST=free('Nguyen Park Kim Tanaka Ito Chen Wang Lee Patel Singh Tran Yamamoto'.split(' '));
const M_FIRST_ONLY=FIRST_F.filter(n=>M_FIRST.has(n)),G_FIRST_ONLY=FIRST_F.filter(n=>!M_FIRST.has(n));
const grp=w=>{let r=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const x of w){if((r-=x[1])<0)return x[0]}return w[0][0]};
const randName=()=>{if(Math.random()<0.06)return nextFull();
  const g=grp([['b',30],['w',27],['m',23],['g',12],['h',5],['a',3]]);
  if(g==='m'&&M_FIRST_ONLY.length)return `${pick(M_FIRST_ONLY)} ${pick(M_LAST_F)}`;
  if(g==='b')return `${pick(B_FIRST)} ${pick(B_LAST)}`;if(g==='w')return `${pick(W_FIRST)} ${pick(W_LAST)}`;if(g==='h')return `${pick(H_FIRST)} ${pick(H_LAST)}`;if(g==='a')return `${pick(A_FIRST)} ${pick(A_LAST)}`;
  return `${pick(G_FIRST_ONLY)} ${pick(G_LAST_F)}`};
const CITIES='Albany Austin Baltimore Boise Boston Charlotte Chicago Cleveland Columbus Dallas Denver Detroit El Paso Fresno Hartford Honolulu Houston Indianapolis Jacksonville Kansas City Las Vegas Little Rock Long Beach Los Angeles Louisville Memphis Miami Milwaukee Minneapolis Nashville New Orleans New York Newark Oakland Oklahoma City Omaha Orlando Philadelphia Phoenix Pittsburgh Portland Providence Raleigh Reno Richmond Sacramento Salt Lake San Antonio San Diego San Jose Savannah Seattle Spokane St. Louis Tampa Toledo Tucson Tulsa Wichita Melville'.split(' ');
const CITY_LIST=(()=>{const two=['El Paso','Kansas City','Las Vegas','Little Rock','Long Beach','Los Angeles','New Orleans','New York','Oklahoma City','Salt Lake','San Antonio','San Diego','San Jose','St. Louis'];
  const words=CITIES.join(' ');let rest=words;two.forEach(t=>rest=rest.replace(t,''));return two.concat(rest.split(' ').filter(Boolean))})();
const NICKS='Comets Foxes Ospreys Pioneers Stallions Wolves Rattlers Hornets Blizzard Thunder Outlaws Monarchs Barons Rockets Gators Mariners Badgers Wildcats Owls Hawks Kodiaks Cyclones Phantoms Sentinels Admirals Coyotes Grizzlies Mustangs Pilots Riveters Stingrays Tornadoes Vipers Yetis Jackrabbits Bison Condors Dragons Lynx Marauders Nighthawks Otters Pelicans Quakes Rangers Scorpions Sharks Toucans Voyagers Warhawks Bobcats Herons Huskies Knights Lumberjacks Miners Roadrunners Sparrows Spartans Tritons'.split(' ');
const COLORS=['#2563eb','#e0412f','#0f9d58','#f59e0b','#7c3aed','#db2777','#0891b2','#65a30d','#b45309','#475569','#dc2626','#1d4ed8','#059669','#ca8a04','#9333ea','#be185d','#0e7490','#4d7c0f','#c2410c','#334155','#ef4444','#3b82f6','#10b981','#eab308','#a855f7','#ec4899','#06b6d4','#84cc16','#f97316','#64748b','#991b1b','#1e3a8a'];
const LEVELS={
  prek:{label:'Pre-K',mean:40,sd:10,age:[4,4],cap:0,salary:false,years:1,start:4,grades:['Pre-K'],school:true},
  k2:{label:'Elementary (K-2)',mean:46,sd:10,age:[5,7],cap:0,salary:false,years:3,start:5,grades:['K','1st','2nd'],school:true},
  e35:{label:'Elementary (3-5)',mean:52,sd:10,age:[8,10],cap:0,salary:false,years:3,start:8,grades:['3rd','4th','5th'],school:true},
  elem:{legacy:true,label:'Elementary school',mean:50,sd:10,age:[5,10],cap:0,salary:false,years:6,start:5,grades:['K','1st','2nd','3rd','4th','5th'],school:true},
  ms:{label:'Middle school',mean:54,sd:9,age:[11,13],cap:0,salary:false,years:3,start:11,grades:['6th','7th','8th'],school:true},
  hs:{label:'High school',mean:58,sd:9,age:[14,17],cap:0,salary:false,years:4,start:14,grades:['FR','SO','JR','SR'],school:true},
  college:{label:'College',mean:66,sd:9,age:[18,21],cap:2000000,salary:true,years:4,start:18,grades:['FR','SO','JR','SR'],school:true},
  pro:{label:'Pro',mean:74,sd:9,age:[21,33],cap:301200000,salary:true} /* the NFL's 2026 cap: $301.2 million */,
  rec:{label:'Rec league',mean:57,sd:11,age:[22,44],cap:10000,salary:true}
};
const DEFPOS={5:['WR','TE','QB','RB','WR'],6:['WR','TE','QB','RB','WR','WR'],7:['WR','WR','TE','QB','RB','RB','WR']};
const POS=['QB','RB','TE','WR'];
/* Separate defense (optional): defensive players play DE, LB, S or CB. Default defense: 1 DE, 1 LB, 1 S, 3 CB. */
const DPOS=['DE','LB','S','CB'],isD=p=>!!p&&DPOS.includes(p.pos),isK=p=>!!p&&p.pos==='K';
const DEFD={5:{DE:1,LB:1,S:1,CB:2},6:{DE:1,LB:1,S:1,CB:3},7:{DE:2,LB:1,S:1,CB:3}};
const posPick=L=>L&&L.set&&L.set.sepD&&Math.random()<0.5?DPOS[Math.floor(Math.random()*4)]:POS[Math.floor(Math.random()*4)];
/* Personnel: exactly one QB; the rest of the offense (RB, WR, TE) and the whole defense are up to the coach. */
function persOf(L,t){const R=L.set.rosterSize,p=t.pers;if(p&&1+(p.RB||0)+(p.WR||0)+(p.TE||0)===R)return p;const c={RB:0,WR:0,TE:0};DEFPOS[R].forEach(x=>{if(x!=='QB')c[x]++});return c}
function dpersOf(L,t){const R=L.set.rosterSize,d=t.dpers;if(d&&DPOS.reduce((a,k)=>a+(d[k]||0),0)===R)return d;return{...DEFD[R]}}
function offOrder(p){const h=Math.ceil(p.WR/2);return[...Array(h).fill('WR'),...Array(p.TE).fill('TE'),'QB',...Array(p.RB).fill('RB'),...Array(p.WR-h).fill('WR')]}
const defOrder=d=>DPOS.flatMap(k=>Array(d[k]||0).fill(k));
const CONFN=['East','West','North','South'],DIVN=['North','South','East','West','Central','Coastal','Mountain','Valley'];
const STATK=['sk','pbu','stf','gp','pa','pc','py','ptd','pint','ra','ry','rtd','rc','rcy','rctd','fga','fgm','flg','xpa','xpm','pn','pny','dint','fum','frec','f20a','f20m','f30a','f30m','f40a','f40m','f50a','f50m','ko','kotb','kost','pi20','ptb','pst'];
const fgB=y=>y<30?'f20':y<40?'f30':y<50?'f40':'f50';
const blank=()=>Object.fromEntries(STATK.map(k=>[k,0]));
const money0=n=>n<0?'-'+money0(-n):n>=1e9?'$'+(n/1e9).toFixed(n%1e9?2:0)+'B':n>=1e6?'$'+(n/1e6).toFixed(n%1e6?1:0)+'M':n>=1e4?'$'+Math.round(n/1e3)+'K':'$'+Math.round(n).toLocaleString();
/* money is kept in today's dollars and shown in the dollars of the year you're in (see era.js) */
const money=n=>{try{if(PF.ERA&&PF.curL&&PF.curL.era&&typeof n==='number')n=n*PF.ERA.k(PF.curL)}catch(e){}return money0(n)};
const nice=n=>{if(n<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(n))-1));return Math.max(1,Math.round(n/p)*p)};

/* ---------- creation ---------- */
function randTeams(n,used){
  /* every city once, then every city again with a different nickname: unique names up to cities x nicknames */
  let cs=shuffle(CITY_LIST.slice());const ns=shuffle(NICKS.slice()),out=[];
  /* big fields (tournaments up to 512): add real US towns of 40,000+ people (towns.js) so cities don't repeat much */
  if(n>cs.length&&PF.TOWNS&&PF.TPOP){const have=new Set(cs),more=[];Object.keys(PF.TOWNS).forEach(st=>Object.keys(PF.TOWNS[st]).forEach(c=>{const tw=PF.TOWNS[st][c].split('|'),pp=PF.TPOP[st][c].split('|');
    tw.forEach((t,i)=>{if(parseInt(pp[i],36)>=40000&&!have.has(t)&&!/\b(University|College|Base|Township|County)\b/.test(t)){have.add(t);more.push(t)}})}));cs=cs.concat(shuffle(more).slice(0,n-cs.length))}
  const C=cs.length,N=ns.length;
  for(let i=0;i<n;i++)out.push({city:cs[i%C],nick:ns[(i+Math.floor(i/C))%N]});return out;
}
function abbrOf(city,nick,taken){
  const c=city.toUpperCase().replace(/[^A-Z ]/g,''),n=nick.toUpperCase().replace(/[^A-Z]/g,''),w=c.split(' ').filter(Boolean);
  const cands=[w.length>1?w.map(x=>x[0]).join('').slice(0,3):c.replace(/ /g,'').slice(0,3),c.replace(/ /g,'').slice(0,2)+n[0],c[0]+n.slice(0,2),c[0]+c.replace(/ /g,'')[2]+n[0],n.slice(0,3)];
  for(const a of cands)if(a&&a.length===3&&!taken.has(a)){taken.add(a);return a}
  let i=2;while(taken.has(cands[0].slice(0,2)+i))i++;const a=cands[0].slice(0,2)+i;taken.add(a);return a;
}

/* Two-way ratings: overall is the average of offense and defense. */
const syncOvr=p=>{if(p.off!=null)p.ovr=Math.round((p.off+p.def)/2)};
/* move a player between offense and defense (or to a new spot on the same side). He keeps both ratings, so a
   receiver moved to corner plays at his defense rating, and moving him back restores his offense. A pure defender
   moving to offense gets an offense rating a bit below his defense one. */
function switchSide(L,p,pos){const wasD=isD(p);p.pos=pos;if(wasD!==isD(p)&&!isD(p)&&L.set.defense&&p.off==null){const d=p.ovr;split(p,clamp(d-3-Math.floor(Math.random()*10),20,99),d)}
  if(p.team!=null&&L.teams[p.team])autoDepth(L,p.team)}
function split(p,off,def){if(off!=null&&def!=null){p.off=clamp(Math.round(off),0,99);p.def=clamp(Math.round(def),0,99)}
  else if(p.off==null){const g=gauss()*7;p.off=clamp(Math.round(p.ovr+g),0,99);p.def=clamp(Math.round(2*p.ovr-p.off+gauss()*2),0,99)}syncOvr(p)}
/* School levels are age-graded: each class is about 4.25 points better than the one below it (spread over the
   level's years), so freshmen start below the level average and seniors finish above it. */
const schoolG=lv=>4.25*4/Math.max(3,lv.years);
/* High school can be split into JV (9th-10th grade, yr 1-2) and varsity (11th-12th, yr 3-4) with L.set.squad.
   A high school league without a squad is the original all-grades team. */
const yrLo=L=>L&&L.level==='hs'&&L.set&&L.set.squad==='vs'?3:1;
const yrHi=L=>{const lv=LEVELS[L.level];return L.level==='hs'&&L.set&&L.set.squad==='jv'?2:lv.years};
const SQUAD_LAB={jv:'JV',vs:'Varsity'};
const lvLabel=(level,squad)=>level==='hs'&&squad==='jv'?'High school JV':level==='hs'&&squad==='vs'?'High school varsity':(LEVELS[level]||{}).label||level;
const classMean=(level,yr)=>{const lv=LEVELS[level];return lv.years?lv.mean+(yr-(lv.years+1)/2)*schoolG(lv):lv.mean};
/* Displayed ratings. Under the hood every level plays on the same scale, so the field stays open and games stay fair.
   What the player SEES is age-scaled: a kindergartner starts around 10, 6th graders around 30, high-school
   freshmen around 40, college freshmen around 50, and pros keep the full scale. A 10 in kindergarten is a good kid
   for his age; he just has a long way to grow. */
const DSP={prek:{a:5,k:0.6},k2:{a:10,k:0.8},e35:{a:18,k:0.85},elem:{a:10,k:0.8},ms:{a:30,k:0.9},hs:{a:40,k:1},college:{a:50,k:1}};
const lvOf=x=>typeof x==='string'?x:x&&x.level;
function dsp(x,v){const d=DSP[lvOf(x)];v=+v||0;return d?clamp(Math.round(d.a+(v-classMean(lvOf(x),1))*d.k),1,99):Math.round(v)}
function undsp(x,v){const d=DSP[lvOf(x)];v=+v||0;return d?clamp(classMean(lvOf(x),1)+(v-d.a)/d.k,0,99):v}
/* On the field, school levels play on the pro scale: an average kid for his league takes up as much of the field as an
   average pro does, so younger levels are just as playable. Stars still stand out the same way. */
function playR(L,v){const lv=LEVELS[L.level],P=LEVELS.pro;v=+v||0;return Math.round(DSP[L.level]?clamp(P.mean+(v-lv.mean)*P.sd/lv.sd,1,99):v)}
/* Before college, a kid's age always matches his grade (age turned this year: K = 5, 1st = 6 ... 12th = 17). */
const KIDAGE=new Set(['prek','k2','e35','elem','ms','hs']);
function fixAges(L){if(!KIDAGE.has(L.level))return;const lv=LEVELS[L.level];Object.values(L.players).forEach(p=>{if(p.retired||!p.yr)return;if(L.career&&L.career.pid===p.id)return;p.yr=clamp(p.yr,yrLo(L),yrHi(L));p.age=lv.start+p.yr-1})}
function genPlayer(L,pos,o={}){
  const lv=LEVELS[L.level],id='p'+(L.nextPid++);
  let age=o.age??(lv.years&&L.set&&L.set.squad?lv.start+ri(yrLo(L),yrHi(L))-1:ri(lv.age[0],lv.age[1]));
  const gd=o.gender||(o.name&&L.set&&L.set.gender!=='m'?(isFemName(o.name)?'f':'m'):null)||(L.set&&L.set.gender==='f'?'f':L.set&&L.set.gender==='x'?(Math.random()<0.5?'f':'m'):'m');
  const p={id,gender:gd,name:o.name||(gd==='f'?randNameF():randName()),pos:pos||posPick(L),ovr:o.ovr??clamp(Math.round(lv.mean+gauss()*lv.sd),25,97),
    pot:o.pot??clamp(Math.round(rnd(-4,10)),-6,14),age,team:null,contract:null,s:{},tx:[],born:L.season,custom:!!o.custom,bd:o.bd||(m=>({m,d:1+Math.floor(Math.random()*[31,28,31,30,31,30,31,31,30,31,30,31][m])}))(Math.floor(Math.random()*12))};
  if(lv.years){p.yr=o.yr??clamp(age-lv.start+1,yrLo(L),yrHi(L));if(KIDAGE.has(L.level))p.age=lv.start+p.yr-1;if(o.ovr==null)p.ovr=clamp(Math.round(classMean(L.level,p.yr)+gauss()*lv.sd*0.8),20,97)}
  if(o.ovr==null&&L.set&&L.set.adj)p.ovr=clamp(p.ovr+L.set.adj,20,97);
  L.players[id]=p;if(L.set&&L.set.defense&&!isD(p)&&!isK(p))split(p);return p;
}
function newLeague(o){
  const lv=LEVELS[o.level];
  const L={v:1,id:'L'+Date.now().toString(36),name:(o.name||lv.label+' League')+(o.gender==='f'&&!/Girls/.test(o.name||'')?' (Girls)':o.gender==='x'&&!/Co-ed/.test(o.name||'')?' (Co-ed)':''),level:o.level,season:o.season||new Date().getFullYear(),seasonNo:1,phase:'preseason',week:0,
    set:{gender:o.gender==='f'||o.gender==='x'?o.gender:'m',sepK:!!o.sepK,sepD:!!o.sepD,adj:o.adj||0,div:o.div||0,...(o.squad?{squad:o.squad}:{}),nTeams:o.teams.length,games:o.games,playoffs:o.playoffs,confs:o.confs,divs:o.divs,rosterSize:o.rosterSize,salary:!!o.salary,capOn:!!o.capOn,cap:o.cap||lv.cap||10000,
      bench:o.bench??2,defense:!!o.defense||!!o.sepD,newFA:o.level!=='rec'||o.newFA!==false,recFA:o.level!=='rec'||o.recFA!==false,recNew:o.level!=='rec'||o.recNew!==false,startupDraft:!!o.startupDraft,schedMode:o.schedMode||'auto',fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock??25,difficulty:o.difficulty||'medium'},
    teams:[],players:{},nextPid:1,schedule:[],po:null,awards:{},hist:[],tx:[],draft:null,fa:{offers:{}},neg:{},offStep:0,news:[]};
  const taken=new Set();
  o.teams.forEach((t,i)=>L.teams.push({id:i,city:t.city,nick:t.nick,abbr:abbrOf(t.city,t.nick,taken),color:t.color||COLORS[i%COLORS.length],conf:t.conf??0,div:t.div??0,roster:[],slots:[],kicker:null,ctrl:!!t.ctrl,rec:{}}));
  if(!o.customConf)assignConf(L,o.confs,o.divs);
  const R=o.rosterSize;
  if(L.set.startupDraft){
    (o.pool||[]).forEach(c=>{const p=genPlayer(L,c.pos,{name:c.name,ovr:c.off!=null?Math.round((c.off+c.def)/2):c.ovr,age:c.age,custom:true});if(L.set.defense&&c.off!=null)split(p,c.off,c.def)});
    const need=L.teams.length*(R+benchT(L)),have=Object.keys(L.players).length;
    for(let i=have;i<need;i++)genPlayer(L,DEFPOS[R][i%R]);
    setupDraft(L,'startup');
  }else{
    L.teams.forEach(t=>{DEFPOS[R].forEach(pos=>addToTeam(L,genPlayer(L,pos),t.id,null));for(let i=0;i<benchT(L);i++)addToTeam(L,genPlayer(L,pick(['RB','WR','TE','QB'])),t.id,null);
      if(L.set.sepD){defOrder(DEFD[R]).forEach(pos=>addToTeam(L,genPlayer(L,pos),t.id,null));for(let i=0;i<benchT(L);i++)addToTeam(L,genPlayer(L,pick(DPOS)),t.id,null)}if(L.set.sepK)addToTeam(L,genPlayer(L,'K'),t.id,null);autoDepth(L,t.id);
      if(L.set.salary){const ps=teamPlayers(L,t.id);ps.forEach(p=>p.contract=mkContract(L,p,ask(L,p),prefYears(L,p)));
        if(L.set.capOn){const pay=payroll(L,t.id),lim=L.set.cap*(hum(t)?0.9:rnd(0.82,0.97));if(pay>lim)ps.forEach(p=>{const c=p.contract,f=lim/pay;c.sal=Math.max(1,nice(c.sal*f));c.avg=Math.max(1,nice((c.avg||c.sal)*f));if(c.sched)c.sched=c.sched.map(v=>Math.max(1,nice(v*f)))})}}});
    for(let i=0;i<Math.max(4,L.teams.length);i++)genPlayer(L);
  }
  L.teams.forEach(t=>setMode(L,t,true));makeSchedule(L);ensurePicks(L);
  log(L,[],`${L.name} founded with ${L.teams.length} teams.`);
  return L;
}
function assignConf(L,C,D){const n=L.teams.length;L.teams.forEach((t,i)=>{t.conf=Math.floor(i*C/n)});L.teams.forEach(t=>{const inC=L.teams.filter(x=>x.conf===t.conf);t.div=Math.floor(inC.indexOf(t)*D/inC.length)});
  L.set.confs=C;L.set.divs=D;}
const confName=(L,c)=>L.confNames?L.confNames[c]:L.set.confs>1?(L.set.stateFmt?['North','South','East','West'][c%4]+' Conference':CONFN[c%4]):'League';
const divName=(L,d)=>L.divNames?L.divNames[d]:L.set.divs>1?DIVN[d%8]:'';

/* ---------- roster helpers ---------- */
const tname=t=>t?`${t.city} ${t.nick}`:'Free agent';
const teamPlayers=(L,tid)=>L.teams[tid].roster.map(id=>L.players[id]).filter(Boolean);
function addToTeam(L,p,tid,txt){
  if(p.team!=null)removeFromTeam(L,p);p.team=tid;L.teams[tid].roster.push(p.id);
  if(txt)txp(L,p,txt);
}
function removeFromTeam(L,p){
  const t=L.teams[p.team];if(!t){p.team=null;return}
  t.roster=t.roster.filter(x=>x!==p.id);t.slots=t.slots.map(x=>x===p.id?null:x);if(t.kicker===p.id)t.kicker=null;p.team=null;fixDepth(L,t.id);
}
function autoDepth(L,tid){
  const t=L.teams[tid],all=teamPlayers(L,tid).sort((a,b)=>b.ovr-a.ovr),used=new Set(),sep=!!L.set.sepD;
  const fill=(order,pool)=>order.map(pos=>{const p=pool.find(x=>x.pos===pos&&!used.has(x.id))||pool.find(x=>!used.has(x.id)&&(pos==='QB'||x.pos!=='QB'));if(p){used.add(p.id);return p.id}return null});
  t.slots=fill(offOrder(persOf(L,t)),all.filter(p=>!isK(p)&&!(sep&&isD(p))));
  t.dslots=sep?fill(defOrder(dpersOf(L,t)),all.filter(isD)):null;
  pickK(L,t);
}
function pickK(L,t){const ks=t.roster.map(id=>L.players[id]).filter(isK);if(L.set.sepK&&ks.length){const cpid=L.career&&L.career.pid;if(cpid&&ks.some(k=>k.id===cpid)){t.kicker=cpid;return}if(!ks.some(k=>k.id===t.kicker))t.kicker=ks[0].id;return}if(!t.kicker||!t.roster.includes(t.kicker))t.kicker=t.slots.find(Boolean)||null}
function fixDepth(L,tid){
  const t=L.teams[tid],R=L.set.rosterSize,sep=!!L.set.sepD,all=teamPlayers(L,tid).sort((a,b)=>b.ovr-a.ovr);
  const fix=(arr,pool)=>{arr=(arr||[]).slice(0,R);while(arr.length<R)arr.push(null);const used=new Set(arr.filter(id=>id&&t.roster.includes(id)));
    return arr.map(id=>{if(id&&t.roster.includes(id)&&pool.some(p=>p.id===id))return id;const p=pool.find(x=>!used.has(x.id));if(p){used.add(p.id);return p.id}return null})};
  t.slots=fix(t.slots,all.filter(p=>!isK(p)&&!(sep&&isD(p))));
  // exactly one QB on the field
  const qs=t.slots.map((id,i)=>[id,i]).filter(([id])=>id&&L.players[id].pos==='QB');
  if(qs.length>1){qs.slice(1).forEach(([,i])=>{const b=all.find(p=>!isD(p)&&p.pos!=='QB'&&!t.slots.includes(p.id));t.slots[i]=b?b.id:t.slots[i]})}
  else if(!qs.length){const q=all.find(p=>p.pos==='QB'&&!t.slots.includes(p.id));if(q){let wi=-1,wv=1e9;t.slots.forEach((id,i)=>{const v=id?L.players[id].ovr:-1;if(v<wv){wv=v;wi=i}});if(wi>=0)t.slots[wi]=q.id}}
  if(sep)t.dslots=fix(t.dslots,all.filter(isD));
  pickK(L,t);
}
function gameTeam(L,tid,away){
  /* away games: how the team traveled (better rest +1, poor rest -1). A career player with his own private jet always
     rests well (+1); with a helicopter he at least never rests badly. */
  const t0=L.teams[tid];fixDepth(L,tid);const tr=away&&PF.S&&PF.S.travelRest?PF.S.travelRest(L,tid):0,bo=(+t0.boost||0)+tr+(PF.Crew&&!L.tourney?PF.Crew.boost(L,tid):0);
  const myRest=(()=>{if(!away||!L.career||!L.career.bank)return null;const own=L.career.bank.owned||[],has=k=>own.some(o=>o.cat==='Travel'&&o.k===k);return has('pjet')?1:has('heli')?Math.max(0,tr):null})(),cpid=L.career&&L.career.pid;
  // players ruled out by this week's news sit; the best healthy bench player on the same side takes the spot
  let t=t0;if(L.news||t0.favor||L.career){const all=teamPlayers(L,tid),on=new Set((t0.slots||[]).concat(t0.dslots||[]).filter(Boolean)),used=new Set(),sub=(id,d)=>{const p=L.players[id];if(!p||!isOut(L,p))return id;
      const r=all.filter(x=>!on.has(x.id)&&!used.has(x.id)&&!isOut(L,x)&&x.pos!=='K'&&isD(x)===d).sort((a,b)=>(b.pos===p.pos)-(a.pos===p.pos)||b.ovr-a.ovr)[0];if(r){used.add(r.id);return r.id}return null};
    t={...t0,slots:(t0.slots||[]).map(id=>id&&sub(id,false)),dslots:(t0.dslots||[]).map(id=>id&&sub(id,true))};
    if(t0.kicker&&isOut(L,L.players[t0.kicker])&&L.players[t0.kicker].pos==='K')t.kicker=t.slots.find(Boolean);
    const fv=favOf(L,tid);if(fv&&fv.type==='kid'){const k=L.players[fv.pid];if(k&&k.team===tid){if(isD(k))forceIn(L,t,k,t.dslots);else forceIn(L,t,k,t.slots)}}
    // a career player who won more playing time stays in the lineup
    if(L.career&&L.career.starter===L.season){const k=L.players[L.career.pid];if(k&&k.team===tid&&!isOut(L,k)){if(isD(k))forceIn(L,t,k,t.dslots);else forceIn(L,t,k,t.slots)}}}
  /* everyone plays the spot your personnel puts him in: a TE lined up in an RB slot plays (and shows) as an RB */
  const oRole=offOrder(persOf(L,t0)),dRole=L.set.sepD?defOrder(dpersOf(L,t0)):[];
  const g0=v=>playR(L,Math.min(99,(+v||0)+bo));let g=g0;const gFor=id=>myRest!=null&&id===cpid?(v=>playR(L,Math.min(99,(+v||0)+bo-tr+myRest))):g0,players=t.slots.map((id,i)=>[id,oRole[i]]).filter(x=>x[0]).map(([id,role])=>{const p=L.players[id],pos=role||p.pos;g=gFor(id);if(L.set.defense&&p.off==null&&!isD(p))split(p);return L.set.defense&&p.off!=null?{id,name:p.name,pos,ovr:g(p.ovr),off:g(p.off),def:g(p.def),sh:dsp(L,p.off)}:{id,name:p.name,pos,ovr:g(p.ovr),sh:dsp(L,p.ovr)}});
  const defense=L.set.sepD?(t.dslots||[]).map((id,i)=>[id,dRole[i]]).filter(x=>x[0]).map(([id,role])=>{const p=L.players[id],dv=p.def??p.ovr;g=gFor(id);return{id,name:p.name,pos:role||p.pos,ovr:g(dv),def:g(dv),sh:dsp(L,dv)}}):null;
  const kp=t.kicker&&L.players[t.kicker],kickerP=kp&&!players.some(x=>x.id===kp.id)?{id:kp.id,name:kp.name,pos:kp.pos,ovr:50,sh:'–'}:null;
  return{name:t.nick,nick:t.nick,city:t.city,full:tname(t),abbr:t.abbr,color:t.color,players,defense,kicker:t.kicker,kickerP};
}
const hum=t=>!!(t&&t.ctrl&&!t.auto);
const benchT=L=>L.set.bench==null?2:L.set.bench<0?3:L.set.bench;
const rosterMax=L=>(L.set.sepK?1:0)+(L.set.sepD?2:1)*(L.set.bench==null?L.set.rosterSize+3:L.set.bench<0?99:L.set.rosterSize+L.set.bench);
const capOf=(L,tid)=>L.set.cap+((L.teams[tid]&&L.teams[tid].alloc)||0);
function payroll(L,tid){return teamPlayers(L,tid).reduce((a,p)=>a+(p.contract?p.contract.sal:0),0)}
function capRoom(L,tid){return L.set.salary&&L.set.capOn?capOf(L,tid)-payroll(L,tid):Infinity}
/* CPU front offices: rebuilding teams bank money and shed big contracts, contenders spend to the cap. */
function setMode(L,t,first){
  if(hum(t)){t.mode=t.mode||'yours';t.spendT=0.9;return}
  const r=t.rec[L.season],g=r?r.w+r.l+r.t:0,pc=g?pct(r):0.5,ps=teamPlayers(L,t.id),avg=ps.length?ps.reduce((a,p)=>a+p.ovr,0)/ps.length:60,age=ps.length?ps.reduce((a,p)=>a+p.age,0)/ps.length:26;
  const score=(pc-0.5)*2+(avg-LEVELS[L.level].mean)/12-(age-27)/12+rnd(-0.35,0.35);
  t.mode=first?(Math.random()<0.2?'rebuild':Math.random()<0.3?'contend':'balanced'):score<-0.4?'rebuild':score>0.6?'contend':'balanced';
  t.spendT=t.mode==='rebuild'?rnd(0.6,0.8):t.mode==='contend'?rnd(0.93,1.0):rnd(0.84,0.95);
}
const budget=(L,t)=>L.set.salary?(L.set.capOn?capOf(L,t.id)*(t.spendT??0.9):refCap(L)*(t.spendT??0.9))-payroll(L,t.id):Infinity;

/* ---------- contracts ---------- */
function refCap(L){return L.set.cap||LEVELS[L.level].cap||10000}
function ask(L,p){if(isK(p))return nice(refCap(L)/(L.set.rosterSize+Math.min(4,benchT(L)))*0.12);const per=refCap(L)/(L.set.rosterSize+Math.min(4,benchT(L)))*1.1*(p.unsigned?0.7:1),m=0.15+1.8*Math.pow(clamp((p.ovr-40)/50,0,1.2),2),a=p.age<24?1:p.age>31?0.8:1;return nice(per*m*a)}
function prefYears(L,p){if(L.level==='rec')return ri(1,5);return p.age<26?ri(3,6):p.age<31?ri(2,4):ri(1,2)}
function shapeSched(avg,yrs,shape){if(yrs<=1||!shape||shape==='even')return Array(yrs).fill(avg);
  const w=Array.from({length:yrs},(_,i)=>{const t=i/(yrs-1);return shape==='front'?1.35-0.7*t:0.65+0.7*t}),s=w.reduce((a,b)=>a+b,0);
  const out=w.map(x=>nice(avg*yrs*x/s));return out}
function mkContract(L,p,sal,yrs,shape){const sched=shapeSched(sal,yrs,shape);return{sal:sched[0],avg:sal,yrs,left:yrs,start:L.season,shape:shape||'even',sched}}
/* What a contract pays in a season `ahead` seasons from now (0 = this season). */
function salIn(c,ahead=0){if(!c)return 0;const i=c.yrs-c.left+ahead;if(i>=c.yrs||ahead>=c.left)return 0;return c.sched?c.sched[i]:c.sal}
function negotiate(L,p,tid,sal,yrs,shape){
  const n=L.neg[p.id]||(L.neg[p.id]={tries:0,mood:rnd(0.95,1.1),pref:prefYears(L,p)});
  if(n.tries>=3)return{ok:false,msg:`${p.name} is done negotiating with you this offseason.`};
  const first=shapeSched(sal,yrs,shape)[0];
  if(first>capRoom(L,tid)+(p.team===tid&&p.contract?p.contract.sal:0))return{ok:false,msg:`That offer would put you over the cap this season (${money(first)} in year 1).`};
  // players like getting paid up front: a front-loaded deal is worth a little more to them
  const need=ask(L,p)*(1+0.04*Math.abs(yrs-n.pref))*n.mood*(shape==='front'?0.97:shape==='back'?1.03:1);
  if(sal>=need){p.contract=mkContract(L,p,sal,yrs,shape);delete p.unsigned;delete p.expiring;delete L.neg[p.id];txp(L,p,`Signed ${yrs}-yr deal with ${tname(L.teams[tid])} for ${money(sal)}/yr${shape&&shape!=='even'&&yrs>1?` (${shape}-loaded)`:''}`);return{ok:true,msg:`${p.name} signs! ${yrs} years at ${money(sal)} a year.`}}
  n.tries++;const counter=nice(need*1.02);
  return{ok:false,msg:n.tries>=3?`${p.name} rejects it and walks away.`:`${p.name} says no. He'd sign for about ${money(counter)}/yr over ${n.pref} year${n.pref>1?'s':''}.`,counter,pref:n.pref,walked:n.tries>=3};
}

/* ---------- schedule ---------- */
/* Before college everybody plays only their own conference. Even-sized conferences get one bye each, like
   everyone else; in odd-sized ones the odd team out each week sits, so those teams play a game or two fewer. */

/* ---------- the universe: players you've coached or played with live on ----------
   Every player on your team is tracked in L.uni, which follows your save from league to league. Each year the ones
   you can't see grow up: a year older, a grade higher, better (or, late in a pro career, worse). They move up levels
   (8th graders to high school, good seniors to college, the best college seniors to the pros) or retire. When you
   arrive at a level where one of them plays, he's really there, on one of the other teams. */
const UNI_NEXT={prek:'k2',k2:'e35',elem:'ms',e35:'ms',ms:'hs',hs:'college',college:'pro'};
const fidOf=(L,p)=>p.fid||(p.fid=(L.id||'')+(L.gen?'g'+L.gen:'')+p.id);
function uniAdd(L,tid){if(tid==null||!L.teams[tid])return;const U=L.uni||(L.uni={}),me=L.career&&L.career.pid,tn=tname(L.teams[tid]);
  teamPlayers(L,tid).forEach(p=>{if(p.id===me)return;const f=fidOf(L,p),r=U[f]||(U[f]={fid:f,log:[],with:tn,since:L.season});Object.assign(r,{name:p.name,pos:p.pos,ovr:Math.round(p.ovr),off:p.off,def:p.def,age:p.age,yr:p.yr,bd:p.bd,level:L.level,team:tn,season:L.season,status:'active'})})}
function uniPresent(L){const m={};Object.values(L.players).forEach(p=>{if(!p.retired&&p.fid&&!(L.career&&L.career.pid===p.id))m[p.fid]=p});return m}
function uniSync(L){if(!L.uni)return;const pr=uniPresent(L),lv=LEVELS[L.level],aged=L._prog===L.season?1:0;
  Object.values(L.players).forEach(p=>{const r=p.fid&&L.uni[p.fid];if(!r||!p.retired||r.status!=='active'||r.level!==L.level)return;
    if(!(lv.years&&p.yr>lv.years)){r.status='retired';r.log.push(`${L.season}: Retired`)}});
  Object.values(L.uni).forEach(r=>{const p=pr[r.fid];if(!p)return;Object.assign(r,{name:p.name,pos:p.pos,ovr:Math.round(p.ovr),off:p.off,def:p.def,age:p.age,yr:p.yr,level:L.level,team:p.team!=null?tname(L.teams[p.team]):'Free agent',season:L.season+aged,status:'active'})})}
/* keep the universe when the whole league is swapped for a new one (new job, moving up a level) */
function uniCarry(L){if(L.uni)uniSync(L);return{u:L.uni||null,g:(L.gen||0)+1}}
function uniRestore(L,c){if(!c)return;L.gen=c.g;if(c.u)L.uni=c.u}
function uniGrow(r){const d=r.level==='pro'?(r.age<=25?ri(0,3):r.age<=29?ri(-1,2):-ri(1,3)):r.level==='college'?ri(1,4):ri(2,6);
  r.ovr=clamp(Math.round(r.ovr+d),20,97);if(r.off!=null){r.off=clamp(r.off+d,0,99);r.def=clamp(r.def+d,0,99)}}
function uniTick(L){if(!L.uni)return;const pr=uniPresent(L);
  Object.values(L.uni).forEach(r=>{if(r.status!=='active'||pr[r.fid])return;
    while(r.season<L.season&&r.status==='active'){r.season++;r.age++;uniGrow(r);const lv=LEVELS[r.level];
      if(lv&&lv.years){r.yr=(r.yr||1)+1;if(r.yr>lv.years){const nx=UNI_NEXT[r.level];
          if(r.level==='hs'&&r.ovr<70){r.status='retired';r.log.push(`${r.season}: Finished playing after high school`);break}
          if(r.level==='college'&&r.ovr<80){r.status='retired';r.log.push(`${r.season}: Finished his college career`);break}
          if(!nx){r.status='retired';break}r.level=nx;r.yr=LEVELS[nx].years?1:null;r.team=null;r.log.push(`${r.season}: Moved up to ${LEVELS[nx].label.toLowerCase()}`)}}
      else if(r.level==='pro'&&(r.age>=36||(r.age>=31&&r.ovr<64)||Math.random()<0.02)){r.status='retired';r.log.push(`${r.season}: Retired from the pros`)}}})}
function uniSeed(L){if(!L.uni)return;const pr=uniPresent(L),cT=L.career&&L.players[L.career.pid]?L.players[L.career.pid].team:null;
  const teams=L.teams.filter(t=>!t.out&&!t.ctrl&&t.id!==cT);if(!teams.length)return;
  Object.values(L.uni).forEach(r=>{if(r.status!=='active'||r.level!==L.level||pr[r.fid]||r.season!==L.season)return;
    const t=pick(teams),cur=teamPlayers(L,t.id),out=cur.filter(x=>x.pos===r.pos).sort((a,b)=>a.ovr-b.ovr)[0]||cur.filter(x=>x.pos!=='K').sort((a,b)=>a.ovr-b.ovr)[0];
    if(out)removeFromTeam(L,out);
    const p=genPlayer(L,r.pos,{name:r.name,ovr:r.ovr,age:r.age,yr:r.yr,bd:r.bd});p.fid=r.fid;if(r.off!=null&&L.set.defense){p.off=r.off;p.def=r.def}
    if(L.set.salary&&typeof mkContract==='function'){try{p.contract=mkContract(L,p,Math.round(ask(L,p)*0.9),2)}catch(e){}}
    addToTeam(L,p,t.id,`Joined ${tname(t)}`);autoDepth(L,t.id);r.team=tname(t)})}
/* once a season: grow the ones you can't see, place the ones at this level, and start tracking your current team */
function uniSeason(L){if(!L.staff&&!L.career)return;L.uni=L.uni||{};uniTick(L);uniSeed(L);
  const mine=L.staff?[L.staff.tid]:L.career&&L.players[L.career.pid]?[L.players[L.career.pid].team]:[];mine.forEach(t=>uniAdd(L,t));uniSync(L)}
function confSchedule(L){
  const T=L.teams,ids=T.filter(t=>!t.out).map(t=>t.id),G=L.set.games,key=(a,b)=>a<b?a+'-'+b:b+'-'+a,met={},gc={},home={},last={},lastHome={};
  const confs={};ids.forEach(id=>{(confs[T[id].conf]=confs[T[id].conf]||[]).push(id);gc[id]=0;home[id]=0});
  /* everyone plays the full season, even in a tiny conference: a 3-team conference plays each other 4 times.
     A one-team county has nobody to play (it goes straight to the state tournament). */
  const Gc={};Object.values(confs).forEach(c=>{const g=c.length>1?G:0;c.forEach(id=>Gc[id]=g)});
  const plans=Object.values(confs).filter(c=>c.length%2===0).map(c=>byePlan(c,Gc[c[0]],1)).filter(Boolean),off=(id,w)=>plans.some(p=>p.plan[id]&&p.plan[id].has(w));
  /* weeks: one bye week for even conferences; an odd one sits a team every week, so it needs n*G/2 games over
     floor(n/2) games a week, plus a spare */
  const W=Math.max(1,...Object.values(confs).map(c=>{const n=c.length;return n<2?1:n%2===0?G+1:Math.ceil(n*G/(2*Math.floor(n/2)))+1}));L.schedule=[];let gid=1;
  for(let w=0;w<W;w++){const games=[];
    Object.values(confs).forEach(c=>{const av=c.filter(id=>gc[id]<Gc[id]&&!off(id,w)),pairs=[];
      for(let i=0;i<av.length;i++)for(let j=i+1;j<av.length;j++){const a=av[i],b=av[j],m=met[key(a,b)]||0;
        const behind=(Gc[a]-gc[a])+(Gc[b]-gc[b]);pairs.push([-m*(c.length>3?10:2)+(last[a]===b||last[b]===a?-6:0)+behind*(c.length>3?0.8:6)+Math.random(),a,b])}
      pairs.sort((x,y)=>y[0]-x[0]);const used=new Set();
      for(const[,a,b]of pairs){if(used.has(a)||used.has(b))continue;used.add(a);used.add(b);const k=key(a,b);
        const h=lastHome[k]!=null?(lastHome[k]===a?b:a):(home[a]<=home[b]?a:b),aw=h===a?b:a;home[h]++;lastHome[k]=h;met[k]=(met[k]||0)+1;last[a]=b;last[b]=a;gc[a]++;gc[b]++;
        games.push({id:'g'+L.season+'_'+(gid++),h,a:aw,r:null})}
      av.forEach(id=>{if(!used.has(id))last[id]=null})});
    L.schedule.push(games)}
  L.week=0;
}
function makeSchedule(L){
  if(L.set.cfb&&PF.CFB){PF.CFB.schedule(L);return}
  if(['prek','k2','e35','elem','ms','hs'].includes(L.level)&&(L.set.confs>1||L.set.stateFmt)){confSchedule(L);return}
  const T=L.teams,ids=T.filter(t=>!t.out).map(t=>t.id),n=ids.length,met={},key=(a,b)=>a<b?a+'-'+b:b+'-'+a,home=T.map(()=>0),last={},lastHome={};
  const rel=(a,b)=>T[a].conf!==T[b].conf?1:(L.set.divs>1&&T[a].div===T[b].div)?3:(L.set.confs>1||L.set.divs>1)?2:1;
  const wt=(a,b)=>{const m=met[key(a,b)]||0,r=rel(a,b);let w=r===3?(m===0?6:m===1?4.5:-3*m):r===2?(m===0?2.5:-3*m):(m===0?1.5:-3*m);if(last[a]===b||last[b]===a)w-=6;return w+Math.random()*0.9};
  L.schedule=[];let gid=1;const bp=byePlan(ids,L.set.games,byeCount(L)),W=bp?bp.W:L.set.games;
  for(let w=0;w<W;w++){
    const gc=L._gc||(L._gc={});if(w===0)Object.keys(gc).forEach(k=>delete gc[k]);const av=(bp?ids.filter(id=>!bp.plan[id].has(w)):ids).filter(id=>(gc[id]||0)<L.set.games);
    const pairs=[];for(let i=0;i<av.length;i++)for(let j=i+1;j<av.length;j++){const a=av[i],b=av[j];pairs.push([wt(a,b),a,b])}pairs.sort((x,y)=>y[0]-x[0]);
    const used=new Set(),games=[];
    for(const [,a,b] of pairs){if(used.has(a)||used.has(b))continue;used.add(a);used.add(b);
      const k=key(a,b);let h=lastHome[k]!=null?(lastHome[k]===a?b:a):(home[a]<=home[b]?a:b);const aw=h===a?b:a;
      gc[a]=(gc[a]||0)+1;gc[b]=(gc[b]||0)+1;home[h]++;lastHome[k]=h;met[k]=(met[k]||0)+1;last[a]=b;last[b]=a;games.push({id:'g'+L.season+'_'+(gid++),h,a:aw,r:null})}
    ids.forEach(id=>{if(!used.has(id))last[id]=null});
    L.schedule.push(games);
  }
  delete L._gc;L.week=0;
}

/* ---------- standings ---------- */
function rec(L,tid,season=L.season){const t=L.teams[tid];return t.rec[season]||(t.rec[season]={w:0,l:0,t:0,pf:0,pa:0,result:''})}
const pct=r=>{const g=r.w+r.l+r.t;return g?(r.w+r.t*0.5)/g:0};
function standings(L,season=L.season){
  return L.teams.filter(t=>!t.out).map(t=>({t,r:rec(L,t.id,season)})).sort((a,b)=>pct(b.r)-pct(a.r)||(b.r.pf-b.r.pa)-(a.r.pf-a.r.pa)||b.r.pf-a.r.pf);
}

/* ---------- stats ---------- */
function seasonLine(p,season,post){const s=p.s[season]||(p.s[season]={tm:[],reg:blank(),post:blank()});return post?s.post:s.reg}
function recordBox(L,box,tids,post){
  Object.entries(box).forEach(([pid,b])=>{const p=L.players[pid];if(!p)return;const s=p.s[L.season]||(p.s[L.season]={tm:[],reg:blank(),post:blank()});
    if(p.team!=null&&!s.tm.includes(p.team))s.tm.push(p.team);const t=post?s.post:s.reg;t.gp++;
    STATK.forEach(k=>{if(k==='gp')return;if(k==='flg')t.flg=Math.max(t.flg,b.flg||0);else t[k]+=b[k]||0});
    if(L.career&&L.career.pid===p.id&&!L.career.retired&&!L.career.noTP){tpGame(L,p,b)}else develop(p,b);
  });
  /* on the team but didn't touch the ball: the bench still earns an average share of training points */
  const c=L.career,me=c&&L.players[c.pid];if(me&&!c.retired&&!c.noTP&&me.team!=null&&(tids||[]).includes(me.team)&&!box[me.id]){tpAdd(L,TP_BENCH*(me.off!=null?2:1),'bench')}
}
/* Training points: your career player's progress is banked as points you spend yourself (Career > My player).
   Points come from exactly what the old system would have given you: game-by-game growth (play well, earn more;
   bench players get an average share) plus the offseason jump. Age-related decline still hits on its own. */
const TP_BENCH=0.1;
function tpAdd(L,x,why){const c=L.career;if(!c||!(x>0))return;c.tp=(c.tp||0)+x;const s=(c.tpS=c.tpS||{})[L.season]=(c.tpS||{})[L.season]||{game:0,bench:0,off:0};s[why]=(s[why]||0)+x}
function tpGame(L,p,b){const o0=p.ovr,f0=p.off,d0=p.def,bank=L.career.tp||0;
  /* grow from where you'd be if every banked point were already spent, so the totals match the old system exactly */
  if(f0!=null){p.off=clamp(f0+bank/2,0,99);p.def=clamp(d0+bank/2,0,99);p.ovr=(p.off+p.def)/2}else p.ovr=clamp(o0+bank,0,99);const v0=p.ovr,vf=p.off,vd=p.def;develop(p,b);const gain=p.off!=null?(p.off-vf)+(p.def-vd):p.ovr-v0;
  p.ovr=o0;if(f0!=null){p.off=f0;p.def=d0}
  if(gain>0)tpAdd(L,gain,'game');else if(gain<0){const c=L.career;c.tp=(c.tp||0)+gain;const s=(c.tpS=c.tpS||{})[L.season]=(c.tpS||{})[L.season]||{game:0,bench:0,off:0};s.game+=gain}}
function develop(p,b){
  const perf=(b.py||0)/25+(b.ptd||0)*4-(b.pint||0)*2+((b.ry||0)+(b.rcy||0))/10+((b.rtd||0)+(b.rctd||0))*6;
  if(p.off!=null){if(b.pa||b.ra||b.rc){const exp=(p.off-40)*0.12;p.off=clamp(p.off+clamp((perf-exp)*0.05,-0.7,0.7)+gauss()*0.12,0,99)}
    p.def=clamp(p.def+(b.dint||0)*0.35-0.03+gauss()*0.1,0,99);p.ovr=(p.off+p.def)/2;return}
  if(!(b.pa||b.ra||b.rc))return;const exp=(p.ovr-40)*0.12;
  p.ovr=clamp(p.ovr+clamp((perf-exp)*0.05,-0.7,0.7)+gauss()*0.12,0,99);
}
function careerLine(p,post){const t=blank();Object.values(p.s).concat(p.ct?[p.ct]:[]).forEach(s=>{const x=post?s.post:s.reg;if(!x)return;STATK.forEach(k=>{if(k==='flg')t.flg=Math.max(t.flg,x.flg);else t[k]+=x[k]||0})});return t}
const dpts=x=>(x.dint||0)*5+(x.frec||0)*4;
const fpts=(x,pos)=>(pos==='QB'?x.py/25+x.ptd*4-x.pint*2:0)+(x.ry+x.rcy)/10+(x.rtd+x.rctd)*6-(x.fum||0)*2+dpts(x);

/* ---------- simulation ---------- */
function simGame(L,hid,aid,playoff){
  const teams=[gameTeam(L,hid),gameTeam(L,aid,true)],score=[0,0],box={};
  if(L.staff&&PF.S&&PF.S.planAdj){const ids=[hid,aid];[0,1].forEach(i=>{const a=PF.S.planAdj(L,ids[i],ids[1-i]);if(a)teams[1-i].players.forEach(p=>{p.ovr=clamp(p.ovr-a,1,99);if(p.off!=null)p.off=clamp(p.off-a,1,99)})})}
  const line=id=>box[id]||(box[id]=Object.assign(blank(),{gp:0}));
  const poss=Math.max(3,Math.round((L.set.fmt==='halves'?2:4)*L.set.perMin*0.9));
  const strength=t=>{const P=t.players;if(!P.length)return{cov:0,avg:50};const s=P.reduce((a,p)=>a+p.ovr,0),c=PF.coverage?PF.coverage(P):{total:Math.min(1,s/(90*P.length))*0.75};return{cov:c.total,avg:s/P.length}};
  const stA=[hid,aid].map(id=>(L.staff&&PF.S&&PF.S.stAdj&&PF.S.stAdj(L,id))||{fg:0,ko:0,pn:0});
  const nextStart=[null,null],kOf=t=>t.players.find(p=>p.id===t.kicker)||t.kickerP||t.players[0];
  const kickoff=i=>{const k=kOf(teams[i]);if(!k)return;const b=line(k.id);b.ko++;let st;if(Math.random()<0.55+stA[i].ko){st=35;b.kotb++}else st=Math.max(1,ri(12,40)-Math.round(stA[i].ko*30));b.kost+=st;nextStart[1-i]=st};
  const drive=i=>{
    const DD=teams[1-i].defense&&teams[1-i].defense.length?teams[1-i].defense:teams[1-i].players;
    const t=teams[i],st=strength(t),_f=(L.set.defense||L.set.sepD)&&DD.length?(()=>{const O=st.cov,Dv=DD.reduce((a,p)=>a+(p.def??p.ovr),0)/DD.length/99;if(O>0)st.cov=Math.min(O*O/((O+Dv)/2),0.98)})():0,D=DD,md=0,P=t.players,q=P.find(p=>p.pos==='QB'),k=P.find(p=>p.id===t.kicker)||t.kickerP||P[0];
    const weights=P.map(p=>p.ovr);const who=()=>{let r=Math.random()*weights.reduce((a,b)=>a+b,0),j=0;while(r>weights[j]&&j<P.length-1){r-=weights[j];j++}return P[j]};
    const credit=(p,y,td)=>{if(!p)return;const b=line(p.id);if(p.pos==='QB'||p.pos==='RB'){b.ra++;b.ry+=y;if(td)b.rtd++}else{b.rc++;b.rcy+=y;if(td)b.rctd++;if(q){const qb=line(q.id),inc=clamp(0.55-((q.off??q.ovr)-60)*0.01,0.2,0.8);qb.pa+=1+(Math.random()<inc?1:0)+(Math.random()<inc*0.35?1:0);qb.pc++;qb.py+=y;if(td)qb.ptd++}}};
    const pTD=clamp(0.16+(st.cov-0.58)*0.9+(st.avg-70)*0.007+md*0.4,0.05,0.5),pINT=clamp(0.2-(st.cov-0.58)*0.6-(st.avg-70)*0.004-md*0.3,0.05,0.4),pFG=0.17;
    let start=nextStart[i]??ri(20,40),pos=start;nextStart[i]=null;const r=Math.random(),plays=ri(1,3);
    const gain=to=>{const n=plays;for(let j=0;j<n;j++){const y=Math.round((to-pos)/(n-j));if(y)credit(who(),y,false);pos+=y}};
    if(r<pTD){gain(ri(55,90));const p=who();credit(p,100-pos,true);score[i]+=6;
      if(Math.random()<0.12){if(Math.random()<0.45)score[i]+=2}else{const b=line(k.id);b.xpa++;if(Math.random()<0.93){b.xpm++;score[i]+=1}}kickoff(i)}
    else if(r<pTD+pFG){gain(ri(55,80));const y=100-pos+17,b=line(k.id),bk=fgB(y);b.fga++;b[bk+'a']++;if(Math.random()<clamp(1.25-y*0.012+stA[i].fg*(y>=40?1.5:1),0.3,0.98)){b.fgm++;b[bk+'m']++;b.flg=Math.max(b.flg,y);score[i]+=3;kickoff(i)}}
    else if(r<pTD+pFG+pINT){gain(ri(30,50));if(q){const b=line(q.id);b.pa++;b.pint++}if(D.length){const w=D.map(p=>Math.max(1,p.def??p.ovr));let x=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while(x>w[j]&&j<D.length-1){x-=w[j];j++}line(D[j].id).dint++}}
    else{gain(ri(30,49));const b=line(k.id),net=ri(28,55)+stA[i].pn,land=pos+net;b.pn++;b.pny+=net;const st=land>=100?20:100-land;if(land>=100)b.ptb++;else if(st<20)b.pi20++;b.pst+=st;nextStart[1-i]=st;
      // the stop: a sack, a broken-up pass or a stuffed run, credited to a defender who plays that kind of spot
      if(D.length){const kind=pick(['sk','pbu','pbu','stf']),pref={sk:['DE','LB'],pbu:['CB','S'],stf:['LB','DE','S']}[kind],c=D.filter(p=>pref.includes(p.pos)),pool=c.length?c:D;line(pick(pool).id)[kind]++}}
    if(r>=pTD+pFG+pINT&&Math.random()<0.06){const rb=P.filter(p=>p.pos==='RB'||p.pos==='QB'),c=rb.length?pick(rb):null;if(c&&D.length){const y=ri(1,8),b=line(c.id);b.ra++;b.ry+=y;b.fum++;line(pick(D).id).frec++}}
  };
  kickoff(1);for(let d=0;d<poss;d++){drive(0);drive(1)}
  let ot=false;
  if(score[0]===score[1]){ot=true;drive(Math.random()<0.5?0:1);if(score[0]===score[1]){if(playoff||Math.random()<0.6){const w=Math.random()<0.5?0:1;score[w]+=3;const t=teams[w],k=t.players.find(p=>p.id===t.kicker)||t.kickerP||t.players[0];if(k){const b=line(k.id),y=ri(25,45),bk=fgB(y);b.fga++;b.fgm++;b[bk+'a']++;b[bk+'m']++;b.flg=Math.max(b.flg,y)}}}}
  return{score,box,ot};
}

/* ---------- games & season flow ---------- */


/* ---------- player bios ----------
   Worked out from the player's id, so every player keeps the same bio forever without storing it.
   Heritage follows the last name. No religion. */
const seeded=id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296}};
const wpick=(r,opts)=>{const t=opts.reduce((a,o)=>a+o[1],0);let x=r()*t;for(const o of opts){if((x-=o[1])<0)return o[0]}return opts[opts.length-1][0]};
const HERITAGE={Afghan:'Khwaja Yaqubie Osmani Semerkant Ghafary Jalili Amani Wahabzadah Rahim Rahimi Ibrahimi Aminzada Aminzadah Halimi Barakzai Najimi Tursonzadah Hatmi Rashidzadah Esmati Abrar Zakir Nadiri Ayoub Ismailzadah Wardak Popal Haidari Sadat Hamidi Azizi Noori Sultani Hashimi Karimi Hakimi Nazari Mansoor Amini Bashir Mahanpour',
  Pakistani:'Qureshi Siddiqui Jafri Bokhari',Lebanese:'Haddad',Italian:'Capobianco Lollo Fierro Evangelista Rozzo Serio Moretti',Irish:'Carroll Ryan Reid Doyle Brennan Quinn',Greek:'Tiglias',
  Nigerian:'Okafor Abara',Vietnamese:'Nguyen',Korean:'Park',Japanese:'Ito',Mexican:'Romero Castillo Delgado Ruiz',Brazilian:'Santos',French:'Moreau Fontaine',Russian:'Petrov',Swedish:'Lindqvist',Polish:'Kowalski'};
const HER_OF={};Object.entries(HERITAGE).forEach(([k,v])=>v.split(' ').forEach(n=>HER_OF[n]=k));
const HER_LABEL={Afghan:'Afghan',Pakistani:'Pakistani',Lebanese:'Lebanese',Italian:'Italian',Irish:'Irish',Greek:'Greek',Nigerian:'Nigerian',Vietnamese:'Vietnamese',Korean:'Korean',Japanese:'Japanese',Mexican:'Mexican',Brazilian:'Brazilian',French:'French',Russian:'Russian',Swedish:'Swedish',Polish:'Polish'};
const HER_COUNTRY={Afghan:'Afghanistan',Pakistani:'Pakistan',Lebanese:'Lebanon',Italian:'Italy',Irish:'Ireland',Greek:'Greece',Nigerian:'Nigeria',Vietnamese:'Vietnam',Korean:'South Korea',Japanese:'Japan',Mexican:'Mexico',Brazilian:'Brazil',French:'France',Russian:'Russia',Swedish:'Sweden',Polish:'Poland'};
const DEMONYM={Afghanistan:'Afghan',Pakistan:'Pakistani',Lebanon:'Lebanese',Italy:'Italian',Ireland:'Irish',Greece:'Greek',Nigeria:'Nigerian',Vietnam:'Vietnamese','South Korea':'South Korean',Japan:'Japanese',Mexico:'Mexican',Brazil:'Brazilian',France:'French',Russia:'Russian',Sweden:'Swedish',Poland:'Polish',Canada:'Canadian'};
const JOBS_REC='Electrician|Plumber|Accountant|Middle school teacher|Nurse|Firefighter|Police officer|Software engineer|Car salesman|Real estate agent|Truck driver|Contractor|Pharmacist|Bank manager|Mechanic|Chef|Barber|Personal trainer|Dentist|Insurance agent|Mailman|Restaurant owner|Gym teacher|Lawyer|Uber driver'.split('|');
const SCHOOL_LV=['prek','k2','e35','elem','ms','hs','college'];
/* People change as they grow up: at each stage of life (little kid, grade school, middle school, high school,
   college age, adult) a trait has about a 1 in 3 chance of being different. Where he comes from never changes. */
const lifeStage=a=>a==null?5:a<=7?0:a<=10?1:a<=13?2:a<=17?3:a<=22?4:5;
/* ---------- hometowns ----------
   Every player has one. You can set it (p.home = {state, county, town}). If you haven't, it's made up (a real town in a real county) from the
   player's id so it never changes: kids in a county league come from that county; college and pro players come from
   anywhere, more often from the big football states; players born abroad are from their home country. */
const HOME_W={TX:9,CA:8,FL:9,GA:6,OH:5,PA:4,LA:4,AL:4,NC:3,MI:3,IL:3,NJ:3,VA:3,SC:3,TN:3,MS:3,NY:3,AZ:2,MD:2,OK:2,MO:2,IN:2,KY:2,WA:2,CO:2,AR:2};
function homeOf(L,p){if(p.home&&p.home.state)return p.home;if(L.career&&L.career.pid===p.id&&L.career.home)return L.career.home;
  const C=PF.COUNTIES;if(!C)return null;const lh=L.home||(L.staff&&L.staff.home)||(L.career&&L.career.home)||null,r=seeded((p.fid||((L.id||'')+p.id))+'home');
  /* a real town from that county (Census places), from its own seed so the state and county never change */
  const tw=(st,c)=>{const t=PF.townsIn?PF.townsIn(st,c):[];return t.length?t[Math.floor(seeded((p.fid||((L.id||'')+p.id))+'town')()*t.length)]:undefined};
  if(lh&&lh.state&&['prek','k2','e35','elem','ms','hs'].includes(L.level))return{state:lh.state,county:lh.county,town:tw(lh.state,lh.county),gen:1};
  const b=bioOf(L,p);if(b.born&&b.born!=='USA')return{country:b.born};
  const sts=Object.keys(C),w=sts.map(k=>HOME_W[k]||1),tot=w.reduce((a,x)=>a+x,0);let x=r()*tot,st=sts[0];for(let i=0;i<sts.length;i++){x-=w[i];if(x<=0){st=sts[i];break}}
  const cs=C[st],cty=cs[Math.floor(r()*cs.length)];return{state:st,county:cty,town:tw(st,cty),gen:1}}
function bioOf(L,p){const sd=p.fid||((L.id||'')+p.id),r=seeded(sd+'bio'),rs=seeded(sd+'stage'+lifeStage(p.age)),last=p.name.split(' ').slice(-1)[0],her=HER_OF[last]||null,b={};
  const grow=opts=>{const base=wpick(r,opts),now=wpick(rs,opts);return rs()<0.35?now:base};
  b.injury=grow([['Iron man',8],['Durable',22],['Average',40],['Injury prone',22],['Made of glass',8]]);
  b.temper=grow([['Hot-tempered',22],['Even-keeled',48],['Easygoing',30]]);
  b.social=grow([['Has lots of friends',30],['In between',48],['A bit of a loner',22]]);
  b.upbringing=wpick(r,[['Grew up poor',25],['Grew up middle class',52],['Grew up well-off',23]]);
  b.student=grow([['Honor roll',18],['Good student',30],['Average student',32],['Struggles in class',20]]);
  if(her){b.ethnicity=HER_LABEL[her];const abroad=r()<0.12;b.nationality=abroad?DEMONYM[HER_COUNTRY[her]]:'American';b.born=abroad?HER_COUNTRY[her]:'USA'}
  else{b.ethnicity=wpick(r,[['White',46],['Black',38],['Hispanic',10],['Mixed',6]]);const ab=r();b.nationality=ab<0.03?'Canadian':'American';b.born=ab<0.03?'Canada':'USA'}
  b.job=JOBS_REC[Math.floor(r()*JOBS_REC.length)];b.kids=wpick(r,[[0,30],[1,22],[2,28],[3,14],[4,6]]);
  b.inSchool=SCHOOL_LV.includes(L.level);b.rec=L.level==='rec';{const i=L.set&&L.set.indy;LOOK_CC=i&&i.cc!=='US'&&!(L.career&&L.career.pid===p.id)?i.cc:null;looks(b,p,her,seeded(sd+'skin'));LOOK_CC=null}return b}
/* What a player looks like comes from his name.
   East Asian last names look East Asian, Nigerian names look Nigerian, Hispanic names look Hispanic, and so on.
   Muslim names come in every race: country-specific last names follow that country (Afghan light to brown,
   Pakistani mostly brown, Lebanese mostly light), and the rest can be white, brown or Black.
   For common American last names, the first name decides: Jamal or Darius look Black, Tyler or Wyatt look white,
   and names that go either way can be either. */
const BLACK_F=new Set('Malik Jamal Darius Rashad Jalen Jaylen Reggie Desmond Kobe Zion Andre Marcus Devin Trey Isaiah Damon Kendall Xavier Elijah Quentin Corey'.split(' '));
const WHITE_F=new Set('Tyler Hunter Wyatt Logan Cole Luke Owen Brady Austin Grant Ethan Mason Carter Nolan Bryce Tristan Jace Shane Gavin Theo Silas Felix Roman Dominic Eli James Brendan Sean Patrick Nick Mike John Chris Joe Louis'.split(' '));
const HISP_F=new Set('Mateo Rafael Marco Victor Santiago Diego Alejandro Carlos Luis Javier Miguel Adrian Julian Gabriel Angel Jose Ricardo'.split(' '));
'DeShawn Jamarcus Tyrell Darnell Terrell Marquise Jaquan Demetrius Lamar Cedric Kendrick Deandre Tavon Trevon Antoine Jerome Tyrone Dante Keon Javon Jahmyr Travon Quincy Kareem Devonte Amari Zaire Cortez Jamison Marlon Darrius Kwame Aaliyah Imani Nia Jada Kiara Tiana Destiny Ebony Keisha Shanice Aniyah Brianna Zuri Amara Kendra Tasha Monique Janelle Simone'.split(' ').forEach(n=>BLACK_F.add(n));
'Connor Jake Cody Garrett Brett Chase Blake Colton Dylan Tanner Zach Ryan Kyle Tucker Jackson Carson Hayden Drew Trent Wade Bo Clay Peyton Reid Sawyer Cooper Emily Katie Megan Hannah Abigail Madison Ashley Brooke Kaitlyn Sarah Molly Hailey Lauren Allison Paige Haley Kelsey Lindsey Erin'.split(' ').forEach(n=>WHITE_F.add(n));
const ASIA_L=new Set('Kim Tanaka Chen Wang Lee Tran Yamamoto'.split(' ')),SASIA_L=new Set('Patel Singh'.split(' '));
/* in an independent league abroad, looks follow the country */
const REG_TONE={es:[['hisp',60],['light',30],['brown',10]],pt:[['hisp',45],['brown',30],['light',25]],fr:[['light',75],['olive',10],['dark',15]],en:[['light',85],['brown',8],['dark',7]],de:[['light',92],['olive',8]],nl:[['light',90],['dark',10]],nordic:[['light',100]],it:[['light',50],['olive',50]],sl:[['light',100]],pl:[['light',100]],ro:[['light',70],['olive',30]],baltic:[['light',100]],gr:[['olive',70],['light',30]],tr:[['olive',70],['light',30]],ar:[['olive',60],['light',20],['brown',20]],ma:[['olive',70],['light',15],['brown',15]],fa:[['olive',55],['light',35],['brown',10]],af:[['olive',45],['light',35],['brown',20]],in:[['brown',80],['olive',15],['dark',5]],pk:[['brown',75],['olive',25]],np:[['brown',60],['olive',40]],cn:[['asian',100]],jp:[['asian',100]],kr:[['asian',100]],vn:[['asian',80],['olive',20]],ph:[['asian',50],['olive',50]],id:[['asian',40],['olive',60]],ea:[['dark',95],['brown',5]],wa:[['dark',100]],fa_afr:[['dark',100]],za:[['dark',85],['light',10],['brown',5]],ca:[['asian',40],['olive',30],['light',30]],pac:[['brown',100]],car:[['dark',75],['brown',25]]};
let LOOK_CC=null;
const MUSLIM_L=new Set('Abdullah Saeed Khan Rahman Hussain Haddad Rahimi Karimi Hakimi Noori Sultani Hashimi Popal Haidari Qureshi Siddiqui Rahman Hussain Nazari Wardak Mansoor Sadat Hamidi Azizi'.split(' '));
const TONES={light:['#f1d2b4','#ead0b4','#e8c3a3','#f3d9c0'],olive:['#e3bb95','#ddb08a','#d8aa82','#e9c19d'],brown:['#c99068','#b67f58','#a8714c','#c4895f'],dark:['#7a4a2e','#5e3a22','#6e432a','#4f301c'],
  asian:['#f2d5b4','#ebc9a5','#efcfaa','#e6c299'],hisp:['#dcaa82','#c99367','#e6b791','#d39f77']};
function looks(b,p,her,r){const first=p.name.split(' ')[0],last=p.name.split(' ').slice(-1)[0];let tone,hair='dark';
  const W=w=>wpick(r,w);
  if(LOOK_CC&&PF.NAMES){const rg=PF.NAMES.regionOf(LOOK_CC);tone=W(REG_TONE[rg]||[['light',50],['olive',50]]);b.ethnicity=tone==='dark'?'Black':tone==='asian'?'Asian':tone==='hisp'?'Hispanic':tone==='brown'?'South Asian':'White';if(tone==='light'&&['nordic','de','nl','sl','pl','baltic','en'].includes(rg))hair='lightish'}
  else if(ASIA_L.has(last)){tone='asian';b.ethnicity='Asian'}
  else if(SASIA_L.has(last)){tone='brown';b.ethnicity='South Asian'}
  else if(her==='Afghan'){tone=W([['light',30],['olive',25],['brown',25],['dark',20]]);if(tone==='dark')b.ethnicity='Black'}
  else if(her==='Pakistani')tone=W([['olive',20],['brown',70],['dark',10]]);
  else if(her==='Lebanese')tone=W([['light',55],['olive',45]]);
  else if(['Korean','Japanese','Vietnamese'].includes(her))tone='asian';
  else if(her==='Nigerian')tone='dark';
  else if(her==='Mexican')tone='hisp';
  else if(her==='Brazilian')tone=W([['hisp',50],['brown',30],['light',20]]);
  else if(her){tone='light';hair=['Irish','Swedish','Polish','Russian','French'].includes(her)?'lightish':'dark'}
  else if(MUSLIM_L.has(last)){tone=W([['light',30],['olive',20],['brown',25],['dark',25]]);b.ethnicity=tone==='dark'?'Black':tone==='brown'?'South Asian':'Middle Eastern'}
  else if(HISP_F.has(first)){tone='hisp';b.ethnicity='Hispanic'}
  else if(BLACK_F.has(first)){tone=W([['dark',80],['brown',20]]);b.ethnicity='Black'}
  else if(WHITE_F.has(first)){tone='light';hair='lightish';b.ethnicity='White'}
  else{const e=W([['White',50],['Black',40],['Mixed',10]]);b.ethnicity=e;tone=e==='White'?'light':e==='Black'?W([['dark',80],['brown',20]]):'brown';if(e==='White')hair='lightish'}
  const T=TONES[tone];b.skin=T[Math.floor(r()*T.length)];b.hairSet=hair;b.tone=tone}
const INJ_W={'Iron man':0.25,'Durable':0.6,'Average':1,'Injury prone':2.2,'Made of glass':3.6},STU_W={'Honor roll':0.15,'Good student':0.5,'Average student':1,'Struggles in class':3},TEMP_W={'Hot-tempered':3,'Even-keeled':0.8,'Easygoing':0.35};
const newsTag=txt=>/fever|tummy|sick|flu\b|strep|pink eye|sprain|ankle|wrist|hamstring|concussion|mono\b|stomach|back out|pulled a|bug going|infection|pox|stitches|broke his finger|cold\b|sore throat|cough|groin|torn|turf toe|calf|shoulder|bruised|knee|back injury|illness|hand\b|sunburn|black eye/i.test(txt)?'h':/grade|test|ineligible|report card|science fair|exam|academically|spelling|C on|D on|quiz|homework|book report/i.test(txt)?'g':/detention|teepee|suspend|skipping|time-out|bit |heckler|shouting|passing notes|grounded|sand|vaping|fight|egging|principal|talking back|scuffle|cited|fined/i.test(txt)?'d':'';
/* ---------- weekly news ----------
   Before each week's games a few stories come out: some just for fun, some that knock a player out (OUT) or make him a
   game-time call (QUESTIONABLE, decided when the story breaks but only revealed after the game). Out players sit and the
   best healthy bench player at the same side takes the spot. Stories fit the level: nursery kids with tummy aches up
   to pros missing the team flight. */
const GIRLS='Samantha Emily Olivia Sophia Ava Mia Isabella Chloe Madison Layla Zara Amira Sarah Hannah Grace'.split(' ');
const NEWS_T={
  prek:[["{f}'s mom broke her toe. His ride to the game is in doubt.",'q'],["{f} has a tummy ache. Status: questionable.",'q'],["{f} had a bathroom accident at school this morning. Expected to play after a change of clothes.",'ok'],
    ["{f} was sent home from school with a fever. Status for the game in doubt.",'q'],["{f} will only wear his dinosaur pajamas. Coach says that's fine.",'ok'],["{f} is mad at {f2} for taking the blue cup at snack time. They may not pass to each other.",'ok'],
    ["{f} lost a shoe on the playground. Search party underway.",'q'],["{f} has a birthday party at the bounce house during the game. Out.",'out'],["{f} fell asleep in the car and cannot be woken up. Questionable.",'q'],
    ["{f} has pink eye. Out this week.",'out'],["{f} learned to tie his own shoes! Team morale is soaring.",'ok'],["{f}'s grandma is visiting and bringing cookies for the whole team.",'ok'],["{f} bit {f2} at nap time. Both are questionable.",'q']],
  k2:[["{f} lost his first tooth and says it makes him faster.",'ok'],["{f} has strep throat. Out.",'out'],["{f} got a time-out at recess for throwing sand. Status: questionable.",'q'],["{f}'s mom broke her toe. His ride to the game is in doubt.",'q'],
    ["{f} is at his cousin's birthday party this week. Out.",'out'],["{f} has a tummy ache after too much Halloween candy. Questionable.",'q'],["{f} left his cleats at his dad's house.",'q'],
    ["{f} cried at practice when he didn't get the orange slices first. He'll be fine.",'ok'],["{f} was sent home with a fever. Status for the game in doubt.",'q'],["{f} had a bathroom accident in class this morning. He'll play, but nobody bring it up.",'ok'],["{f} got a gold star on his reading log.",'ok']],
  e35:[["{f} has a fever and stayed home from school. Status for the game in doubt.",'q'],["{f} got a C on his spelling test. His mom is thinking about benching him.",'q'],["{f} sprained his wrist on the monkey bars. Out.",'out'],
    ["{f} has a piano recital the same day. Out.",'out'],["{f} stayed up all night playing video games at a sleepover. Questionable.",'q'],["{f} got his first pair of real cleats and won't stop talking about them.",'ok'],
    ["{f} had a bathroom accident on the field trip. He'll be there, but don't bring it up.",'ok'],["{f} and {f2} are fighting over a trading card trade. Coach is stepping in.",'ok'],["{f} broke his mom's favorite lamp playing catch in the house. Grounded. Questionable.",'q'],["{f} has the stomach bug going around the 4th grade. Out.",'out']],
  ms:[["{f} got turned down by {g} in {per} period. He may be too embarrassed to show up to the game.",'q'],["{f} has detention after school for talking in class. Questionable.",'q'],["{f} grew three inches this summer and keeps tripping over his own feet.",'ok'],
    ["{f} has a science fair project due the same day. Out.",'out'],["{f}'s voice cracked during the morning announcements. The team expects him to recover.",'ok'],["{f} rolled his ankle playing dodgeball in gym. Out.",'out'],
    ["{f} got his phone taken away for bad grades. Status: questionable.",'q'],["{f} is going to the school dance with {g}. Team spirits are high.",'ok'],["{f} got caught passing notes in {per} period. His parents are deciding if he plays.",'q'],["{f} has braces now and won't smile in the team photo.",'ok']],
  hs:[["{n} may be facing disciplinary action for teepeeing the school. Questionable.",'q'],["{n} could miss the game due to bad grades.",'q'],["{n} is ineligible this week after failing a chemistry test. Out.",'out'],
    ["{n} got his driver's license and drove himself to practice. Coach is nervous.",'ok'],["{n} got caught skipping class to go to the beach. Suspended one game.",'out'],["{n} asked {g} to prom with a sign at practice. She said yes.",'ok'],
    ["{n} sprained his ankle at practice. Out.",'out'],["{n} has the flu. Questionable.",'q'],["{n} got a college scholarship offer. The whole school is talking.",'ok'],["{n} is grounded after his parents saw his report card. Questionable.",'q'],["{n} got a speeding ticket in the school parking lot.",'ok']],
  college:[["{n} was spotted at a party until 3 a.m. the night before practice. Questionable.",'q'],["{n} is academically ineligible this week. Out.",'out'],["{n} slept through his alarm and missed team meetings. Status: questionable.",'q'],
    ["{n} tweaked his hamstring in practice. Questionable.",'q'],["{n} signed an NIL deal with a local pizza place. Free slices for the team.",'ok'],["{n} has a big exam the same day and the coach is letting him study. Out.",'out'],
    ["{n} is the talk of campus after a viral dance video.",'ok'],["{n} has mono. Out.",'out'],["{n} got into it with a heckler at a basketball game. The school is reviewing it. Questionable.",'q']],
  pro:[["{n} is dealing with a hamstring strain. Questionable.",'q'],["{n} missed the team flight. Status in doubt.",'q'],["{n} is out with a high ankle sprain.",'out'],["{n} is away for the birth of his child. Out.",'out'],
    ["{n} was fined for his touchdown celebration last week. He'll play.",'ok'],["{n} is holding out for a new contract. Questionable.",'q'],["{n} came down with the flu. Questionable.",'q'],["{n} says he feels the best he's felt in years.",'ok'],
    ["{n} got into a shouting match with his coordinator at practice. Expected to play.",'ok'],["{n} has a concussion and is in the protocol. Out.",'out'],["{n} posted a cryptic message on social media. Fans are worried.",'ok']],
  rec:[["{n} has to work a double shift. Questionable.",'q'],["{n}'s wife says he has to go to her cousin's wedding. Out.",'out'],["{n} threw his back out carrying groceries. Questionable.",'q'],["{n} pulled a hamstring at the company picnic. Out.",'out'],
    ["{n} is bringing the post-game wings this week.",'ok'],["{n} says this is his last season. He said that last year too.",'ok'],["{n} has the kids this weekend and no babysitter. Questionable.",'q']]
};
NEWS_T.elem=NEWS_T.e35;
const newsKey=L=>L.phase==='playoffs'?'p'+(L.po?L.po.rounds.length:0):'r'+L.week;
const favOf=(L,tid)=>{const t=L.teams[tid],f=t&&t.favor;return f&&f.on?f:null};
const isOut=(L,p)=>!!p&&(p.sitOut===L.season||(p.suspUntil&&p.suspUntil>L.season*100+(L.week||0))||!!(p.news&&p.news.k===L.season+newsKey(L)&&(p.news.st==='out'||(p.news.st==='q'&&!p.news.plays)))||(p.team!=null&&(f=>!!f&&f.type==='bench'&&f.pid===p.id)(favOf(L,p.team))));
/* Story scenes (boosters, trades, graduation...) wait here until the screen shows them. */
function pushScene(L,sc){(L.sceneQ=L.sceneQ||[]).push(sc);if(L.sceneQ.length>6)L.sceneQ.shift()}
/* Put a player in the starting lineup: in place of the weakest starter at his position, or the weakest non-QB. */
function forceIn(L,t,p,slots){const d=isD(p),arr=slots||(d?t.dslots:t.slots);if(!arr||arr.includes(p.id)||isK(p))return arr;
  let bi=-1,bv=1e9;arr.forEach((id,i)=>{const q=id&&L.players[id];if(!q){if(bv>-1){bv=-1;bi=i}return}if(q.pos===p.pos&&q.ovr<bv){bv=q.ovr;bi=i}});
  if(bi<0&&p.pos!=='QB')arr.forEach((id,i)=>{const q=L.players[id];if(q&&q.pos!=='QB'&&q.ovr<bv){bv=q.ovr;bi=i}});
  if(bi>=0)arr[bi]=p.id;return arr}
/* Booster favors: settle up after each game. */
function favorTick(L,g,res){[[g.h,0],[g.a,1]].forEach(([tid,i])=>{const t=L.teams[tid],f=favOf(L,tid);if(!f)return;let done=null;
    if(f.type==='pts')done=res.score[i]>=f.pts;
    else if(f.type==='pers'){const c=persOf(L,t);if(['RB','WR','TE'].some(k=>(c[k]||0)!==(f.pers[k]||0)))done=false;else if(--f.left<=0)done=true}
    else if(--f.left<=0)done=true;
    if(done==null)return;f.on=false;f.result=done?'paid':'broken';
    if(done){if(PF.S&&PF.S.favorPay)PF.S.favorPay(L,tid,f.pay);log(L,[],`A ${f.who} writes the ${tname(t)} a check for ${money(f.pay)}.`)}
    pushScene(L,{k:'boosterDone',tid,ok:done,pay:f.pay,bname:f.bname,who:f.who,type:f.type,pts:f.pts,got:res.score[i]})})}
function favorQuit(L,tid){const f=favOf(L,tid);if(f){f.on=false;f.result='quit'}}
/* more stories, so the same ones don't come back week after week */
NEWS_T.rec=NEWS_T.rec.concat([["{n} has to coach his kid's soccer game. Out.", "out"], ["{n} threw his back out picking up his toddler. Questionable.", "q"], ["{n}'s boss scheduled a Saturday meeting. Questionable.", "q"], ["{n} got a promotion at work and is buying the first round after the game.", "ok"], ["{n} pulled a calf muscle running for the bus. Questionable.", "q"], ["{n} has a wedding to go to. Out.", "out"], ["{n} stayed out late at his buddy's bachelor party. Questionable.", "q"], ["{n} bought new cleats that cost more than his car payment.", "ok"], ["{n}'s kids have the stomach bug and now he does too. Out.", "out"], ["{n} says this is his last season. He's said that for six years.", "ok"], ["{n} is on call at the hospital this weekend. Questionable.", "q"], ["{n} tweaked his knee at the trampoline park with his kids. Questionable.", "q"], ["{n} brought orange slices for the whole team. Legend.", "ok"], ["{n}'s wife said he can play only if he cleans the garage first. Questionable.", "q"], ["{n} has jury duty. Out.", "out"]]);
NEWS_T.prek=NEWS_T.prek.concat([["{f} brought his pet turtle to practice. Coach says the turtle can watch.", "ok"], ["{f} refuses to wear his helmet because it messes up his hair. Questionable.", "q"], ["{f} has the sniffles and a very full tissue box. Questionable.", "q"], ["{f} got glitter in his eye during art time. He'll play.", "ok"], ["{f} has a dentist appointment during the game. Out.", "out"], ["{f} wants to be the quarterback AND the mascot this week. Coach is thinking about it.", "ok"], ["{f} learned the word 'touchdown' and now yells it every 30 seconds.", "ok"], ["{f}'s family is at Grandma's house for the weekend. Out.", "out"], ["{f} has an ear infection. Status for the game in doubt.", "q"], ["{f} won't come out of the bouncy castle. Questionable.", "q"], ["{f} drew a picture of the whole team and gave it to Coach.", "ok"], ["{f} and {f2} both want the number 1 jersey. Negotiations continue.", "ok"], ["{f} has chicken pox. Out.", "out"], ["{f} is scared of the new mascot costume. Questionable.", "q"], ["{f} ate a whole box of crayons. Mom says he's fine but he's staying home.", "out"], ["{f} is going to his big sister's dance recital. Out.", "out"], ["{f} has a new baby brother and hasn't slept much. Questionable.", "q"], ["{f} found a worm at recess and named it Coach.", "ok"], ["{f} cried during the national anthem. Happy tears, he says.", "ok"], ["{f} stuck a sticker on {f2}'s helmet. A feud is brewing.", "ok"], ["{f} has a runny nose and is wiping it on his jersey. Questionable.", "q"], ["{f} lost his lunchbox and is too sad to think about football.", "q"], ["{f} has a stomach bug going around the class. Out.", "out"], ["{f} wore his cleats to bed. Ready to go.", "ok"], ["{f}'s dad promised ice cream if he scores. Motivation is high.", "ok"], ["{f} had a meltdown at the grocery store. Mom is deciding if he plays.", "q"], ["{f} wants to play in his superhero cape. The league says no capes. Questionable.", "q"], ["{f} is the line leader at school this week and is very proud.", "ok"]]);
NEWS_T.k2=NEWS_T.k2.concat([["{f} lost his front teeth and now whistles when he talks.", "ok"], ["{f} has a loose tooth and won't stop wiggling it. He'll play.", "ok"], ["{f} has the flu. Out this week.", "out"], ["{f} got pulled from recess for climbing the fence. Questionable.", "q"], ["{f} read his first chapter book and is now an expert on everything.", "ok"], ["{f} is going to the zoo with his class. Out.", "out"], ["{f} got a gold star on his spelling test. His mom says he can play extra.", "ok"], ["{f} has pink eye going around class. Questionable.", "q"], ["{f} traded his football for a yo-yo at school. Coach is getting him a new one.", "ok"], ["{f} and {f2} are best friends again after a lunch table fight.", "ok"], ["{f} has a stomach bug. Out.", "out"], ["{f} got stitches on his chin from the monkey bars. Questionable.", "q"], ["{f} has a soccer game at the same time. His parents picked soccer. Out.", "out"], ["{f} brought his new puppy to practice and nobody paid attention to Coach.", "ok"], ["{f} has a dentist appointment. Out.", "out"], ["{f} had a bad dream and is sleeping in. Questionable.", "q"], ["{f} wants to dye his hair team colors. Mom said maybe.", "ok"], ["{f} learned a new juke from a video and is showing everyone.", "ok"], ["{f} got sent to the principal's office for a whoopee cushion. Questionable.", "q"], ["{f}'s family is driving to see the cousins. Out.", "out"], ["{f} has a cold and a very red nose. Questionable.", "q"], ["{f} won the class spelling bee. The team made him a sign.", "ok"], ["{f} is mad because {f2} got picked first at recess. Coach is mediating.", "ok"], ["{f} sprained his wrist falling off his scooter. Out.", "out"], ["{f}'s grandpa is coming to his first game ever.", "ok"], ["{f} forgot his mouthguard and his mom is driving back for it.", "q"], ["{f} has a field trip to the pumpkin patch. He'll be late. Questionable.", "q"], ["{f} ate too much cake at a birthday party. Tummy ache. Questionable.", "q"]]);
NEWS_T.e35=NEWS_T.e35.concat([["{f} has a book report due and hasn't started it. His mom says no football until it's done. Questionable.", "q"], ["{f} made the honor roll. The team is impressed.", "ok"], ["{f} has a cold and a bad cough. Questionable.", "q"], ["{f} broke his finger playing four square. Out.", "out"], ["{f} got in trouble for talking back to his teacher. Questionable.", "q"], ["{f} is at his cousin's wedding this weekend. Out.", "out"], ["{f} won the school science fair with a baking soda volcano.", "ok"], ["{f} and {f2} got in a shoving match at recess. Both questionable.", "q"], ["{f} has a stomach bug going around the class. Out.", "out"], ["{f} watched game film for the first time and now calls everyone 'champ'.", "ok"], ["{f} has a travel baseball tournament the same weekend. Out.", "out"], ["{f} forgot his homework three days in a row. His dad is deciding if he plays.", "q"], ["{f} got new glasses and says he can finally see the ball.", "ok"], ["{f} has the flu. Questionable.", "q"], ["{f} got detention for chewing gum in class. Questionable.", "q"], ["{f} learned to throw a spiral and won't stop showing off.", "ok"], ["{f} has a sore throat. Questionable.", "q"], ["{f}'s family is moving houses this weekend. Out.", "out"], ["{f} wrote a poem about football for class. His teacher read it out loud.", "ok"], ["{f} sprained his ankle jumping off the swings. Out.", "out"], ["{f} got grounded for sneaking candy before dinner. Questionable.", "q"], ["{f} is sleeping over at {f2}'s house before the game. Coach worries they'll stay up too late.", "ok"], ["{f} has strep throat. Out.", "out"], ["{f} got a perfect score on his math test.", "ok"], ["{f} has a school play rehearsal at the same time. Questionable.", "q"], ["{f} got his ears pierced and his coach is not thrilled.", "ok"], ["{f} has a black eye from a dodgeball in gym. He'll play.", "ok"], ["{f}'s dog ate his cleats. A new pair is on the way.", "q"]]);
NEWS_T.ms=NEWS_T.ms.concat([["{f} got a D on his math test. His dad says no football until it's a C. Questionable.", "q"], ["{f} made the honor roll for the first time.", "ok"], ["{f} has the flu. Out.", "out"], ["{f} got caught using his phone in class. Detention. Questionable.", "q"], ["{f} asked {g} to the fall dance over text. She left him on read. Morale is low.", "q"], ["{f} grew a mustache over the weekend. The team is calling him 'Coach'.", "ok"], ["{f} pulled a muscle in gym class. Questionable.", "q"], ["{f} is going to a family wedding. Out.", "out"], ["{f} and {f2} are not talking after a video game argument. Coach wants them to settle it.", "ok"], ["{f} got braces and can't eat anything at the team dinner.", "ok"], ["{f} has a stomach bug. Out.", "out"], ["{f} got caught writing on a desk in {per} period. Detention. Questionable.", "q"], ["{f} has a travel soccer game the same day. Out.", "out"], ["{f} won the school spelling bee. Teammates are making fun of him, nicely.", "ok"], ["{f} sprained his wrist skateboarding. Out.", "out"], ["{f} has a concussion from a fall at the skate park. Out.", "out"], ["{f} stayed up all night finishing a project. Questionable.", "q"], ["{f} has been doing extra push-ups every night. He says he's ready.", "ok"], ["{f}'s parents are going through a tough time. Coach is checking in.", "ok"], ["{f} lost his retainer in the cafeteria trash. His mom is not happy. Questionable.", "q"], ["{f} had a growth spurt and his cleats don't fit. Questionable.", "q"], ["{f} got a phone call from {g} and is in a great mood.", "ok"], ["{f} has a bad sunburn from the beach trip. He'll play.", "ok"], ["{f} got suspended for a food fight in the cafeteria. Out.", "out"], ["{f} got the lead in the school musical. Rehearsal conflicts. Questionable.", "q"], ["{f} has a sore throat and a fever. Questionable.", "q"], ["{f} beat {f2} in the school mile run. Bragging rights are on the line.", "ok"], ["{f} shaved his head for charity. The whole team is impressed.", "ok"]]);
NEWS_T.hs=NEWS_T.hs.concat([["{n} is ineligible after failing an English quiz. Out.", "out"], ["{n} made the National Honor Society.", "ok"], ["{n} got caught with his phone during a test. Suspended one game. Out.", "out"], ["{n} has a college visit this weekend. Questionable.", "q"], ["{n} tweaked his hamstring at practice. Questionable.", "q"], ["{n} and {f2} got into a fight in the locker room. Both questionable.", "q"], ["{n} is working a double shift at the pizza place to help his family. Questionable.", "q"], ["{n} got a second scholarship offer. College coaches will be in the stands.", "ok"], ["{n} has the flu. Out.", "out"], ["{n} got pulled over for speeding. His parents are deciding if he plays.", "q"], ["{n} asked {g} to homecoming in front of the whole cafeteria. She said yes.", "ok"], ["{n} broke up with {g}. He says it won't affect his game.", "ok"], ["{n} has a sprained ankle from pickup basketball. Out.", "out"], ["{n} skipped {per} period to get Chick-fil-A. Detention. Questionable.", "q"], ["{n} is retaking the SAT the same morning. He'll be late. Questionable.", "q"], ["{n} was named homecoming king.", "ok"], ["{n} has mono. Out.", "out"], ["{n} got caught vaping in the bathroom. Suspended. Out.", "out"], ["{n} gave a speech at the pep rally and the crowd went wild.", "ok"], ["{n} got a concussion in practice. Out.", "out"], ["{n} has a stomach bug going around the school. Questionable.", "q"], ["{n} committed to a college this week. The town is celebrating.", "ok"], ["{n} got into an argument with a teacher. The principal is reviewing it. Questionable.", "q"], ["{n} has a family emergency out of state. Out.", "out"], ["{n} has been lifting at 5 a.m. every day. Coaches say he's never looked better.", "ok"], ["{n} forgot to turn in his physical form. Questionable.", "q"], ["{n} cut his hand working at the hardware store. Questionable.", "q"], ["{n}'s truck broke down and he has no ride to the game. Questionable.", "q"], ["{n} was caught egging a rival's bus. Suspended. Out.", "out"], ["{n} is the talk of the school after a viral TikTok.", "ok"]]);
NEWS_T.college=NEWS_T.college.concat([["{n} was late to a team meeting and the coach made him run. He'll play.", "ok"], ["{n} has a stomach bug. Questionable.", "q"], ["{n} is in concussion protocol. Out.", "out"], ["{n} missed class and is academically ineligible this week. Out.", "out"], ["{n} signed an NIL deal with a car dealership. He showed up in a new truck.", "ok"], ["{n} posted a controversial tweet. The athletic department is reviewing it. Questionable.", "q"], ["{n} sprained his ankle. Questionable.", "q"], ["{n} entered his name in the transfer portal, then took it back out. Coaches are confused.", "ok"], ["{n} was named to the Dean's List.", "ok"], ["{n} was cited for a noise complaint at his apartment. Questionable.", "q"], ["{n} has the flu that's going around the dorms. Out.", "out"], ["{n} got engaged at midfield after practice.", "ok"], ["{n} pulled a hamstring sprinting to class. Questionable.", "q"], ["{n} is the cover athlete for the school magazine.", "ok"], ["{n} got into an argument with a fan on social media. Coach wants it to stop. Questionable.", "q"], ["{n} missed a drug test appointment. Suspended. Out.", "out"], ["{n} has a midterm the morning of the game. He'll be there, tired.", "ok"], ["{n} was spotted at a rival school's party. Fans are not happy.", "ok"], ["{n} has a bruised shoulder. Questionable.", "q"], ["{n} met with NFL scouts this week. He's projected as a first-day pick.", "ok"], ["{n} got a parking ticket for the 40th time. The campus police know him by name.", "ok"], ["{n} is out with a broken hand.", "out"], ["{n} skipped a practice to go home for his grandmother's birthday. Coach approved. He'll play.", "ok"], ["{n} lost his playbook iPad. Coaches are nervous. Questionable.", "q"], ["{n} launched his own clothing line on campus.", "ok"], ["{n} got into a scuffle at a bar. The team is reviewing it. Questionable.", "q"], ["{n} has strep throat. Out.", "out"], ["{n} won the student body president election.", "ok"]]);
NEWS_T.pro=NEWS_T.pro.concat([["{n} is in the concussion protocol. Out.", "out"], ["{n} held out of practice with a back injury. Questionable.", "q"], ["{n} signed a shoe deal worth eight figures.", "ok"], ["{n} is upset about his contract and skipped a team meeting. Questionable.", "q"], ["{n} is dealing with a groin strain. Questionable.", "q"], ["{n} was fined for a late hit last week. He says he'll play the same way.", "ok"], ["{n} has the flu that's gone through the locker room. Questionable.", "q"], ["{n} is away for a family emergency. Out.", "out"], ["{n} posted a cryptic message on social media. Fans think he wants a trade.", "ok"], ["{n} was suspended for violating league policy. Out.", "out"], ["{n} is dealing with a sprained knee. Out.", "out"], ["{n} hosted a free youth camp in his hometown.", "ok"], ["{n} was named Player of the Week.", "ok"], ["{n} got into a sideline argument with his position coach last week. Coach says it's handled.", "ok"], ["{n} is dealing with a shoulder injury. Questionable.", "q"], ["{n} missed practice with an illness. Questionable.", "q"], ["{n} launched a podcast and said something controversial about the coach. Questionable.", "q"], ["{n} is out with a torn ligament in his thumb.", "out"], ["{n} bought his mom a house. The locker room is emotional.", "ok"], ["{n} is dealing with a calf strain. Questionable.", "q"], ["{n} was spotted at a nightclub at 4 a.m. before practice. The team is fining him.", "ok"], ["{n} got married this week.", "ok"], ["{n} is in a contract year and says he's playing for his next deal.", "ok"], ["{n} was arrested for... just kidding, he was at a charity gala.", "ok"], ["{n} pulled a hamstring in warmups last week. Out.", "out"], ["{n} has a stomach bug. Questionable.", "q"], ["{n} is dealing with turf toe. Questionable.", "q"], ["{n} skipped OTAs and the coach is still mad about it.", "ok"]]);
function ensureNews(L){
  if(L.phase!=='regular'&&L.phase!=='playoffs')return;const key=newsKey(L);if(L.news&&L.news.key===key&&L.news.season===L.season)return;
  const T=NEWS_T[L.level]||NEWS_T.pro,ordn=['1st','2nd','3rd','4th','5th','6th','7th'],items=[],used=new Set();
  const live=new Set((currentGames(L)||[]).flatMap(g=>[g.h,g.a]));
  const story=(tid,mine)=>{const ps=teamPlayers(L,tid).filter(p=>!used.has(p.id));if(ps.length<2)return;
    const t=L.teams[tid],star=new Set((t.slots||[]).concat(t.dslots||[]).filter(Boolean)),cand0=Math.random()<0.7?ps.filter(p=>star.has(p.id)):ps,cand=cand0.length?cand0:ps;
    const pool0=L.set.injuries===false?T.filter(x=>newsTag(x[0])!=='h'):T,seen=L.newsSeen||(L.newsSeen=[]),fresh=pool0.filter(x=>!seen.includes(x[0])),pool=fresh.length?fresh:pool0;let [txt,st]=pick(pool);seen.push(txt);if(seen.length>Math.floor(pool0.length*0.75))seen.splice(0,seen.length-Math.floor(pool0.length*0.75));const tag=newsTag(txt);
    // injury-prone players get hurt more, bad students fail more tests, hot heads get in more trouble
    const wOf=q=>{const b=bioOf(L,q);return tag==='h'?INJ_W[b.injury]:tag==='g'?STU_W[b.student]:tag==='d'?TEMP_W[b.temper]:1};
    const p=wpick(Math.random,cand.map(q=>[q,wOf(q)])),o=pick(ps.filter(x=>x!==p));if(L.career&&L.career.pid===p.id)st='ok'; // your own player is never benched by a story
    const fn=q=>q.name,f=fn(p); // full names in every story
    txt=txt.replace(/\{n\}/g,p.name).replace(/\{f\}/g,f).replace(/\{f2\}/g,fn(o)).replace(/\{g\}/g,pick(GIRLS)).replace(/\{per\}/g,pick(ordn));
    used.add(p.id);p.news={k:L.season+key,st,plays:st==='q'?Math.random()<0.5:true};items.push({tid,pid:p.id,text:txt,st,mine:!!mine})};
  L.teams.forEach(t=>{if(!t.ctrl||!live.has(t.id))return;if(Math.random()<0.65)story(t.id,true);if(Math.random()<0.25)story(t.id,true)});
  /* The team you play gets the same odds of a news story as yours, and the rest stay spread out. (Before, 1-3 stories were spread over whoever was still
     playing, so in the playoffs the last few opponents soaked up all the injuries and benchings and got weaker every round.) */
  const others=L.teams.filter(t=>!t.ctrl&&live.has(t.id));
  const opp=new Set((currentGames(L)||[]).flatMap(g=>L.teams[g.h].ctrl?[g.a]:L.teams[g.a].ctrl?[g.h]:[]).filter(id=>!L.teams[id].ctrl));
  others.forEach(t=>{if(!opp.has(t.id))return;if(Math.random()<0.65)story(t.id,false);if(Math.random()<0.25)story(t.id,false)}); // whoever you play faces the same odds you do
  const rest=others.filter(t=>!opp.has(t.id));
  if(rest.length<=8)rest.forEach(t=>{if(Math.random()<0.4)story(t.id,false)});
  else rest.slice().sort(()=>Math.random()-0.5).slice(0,1+Math.floor(Math.random()*3)).forEach(t=>story(t.id,false));
  accolades(L,items);
  L.news={key,season:L.season,items};
}
/* headlines about teams, not players: playoff clinches (first time ever, Nth straight year), droughts, defending
   champions, hot starts and winless streaks */
function accolades(L,items){const ORD=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
  const hist=t=>Object.keys(t.rec||{}).map(Number).filter(y=>y<L.season&&t.rec[y]&&t.rec[y].result).sort((a,b)=>b-a).map(y=>t.rec[y].result);
  const made=r=>!!r&&!/Missed/.test(r),champ=r=>r==='Champion';const out=[],tn=t=>`The ${tname(t)}`;
  if(L.phase==='playoffs'&&L.po&&L.po.rounds.length<=1){
    L.teams.filter(t=>!t.out).forEach(t=>{const r=rec(L,t.id),h=hist(t),k=h.length,inP=!!r.seed;let streak=0;while(streak<k&&made(h[streak]))streak++;let dry=0;while(dry<k&&!made(h[dry]))dry++;
      let txt=null,score=0;
      if(inP){if(k&&champ(h[0])){txt=`The defending champion ${tname(t)} are back in the playoffs.`;score=3}
        else if(k===0)txt=`${tn(t)} clinch a playoff spot.`;
        else if(streak>=1){txt=`${tn(t)} clinch a playoff spot for the ${ORD(streak+1)} straight year.`;score=streak>=3?4:1}
        else if(dry===k&&k>=2){txt=`${tn(t)} clinch a playoff spot for the first time ever!`;score=5}
        else if(dry>=2){txt=`${tn(t)} are back in the playoffs for the first time in ${dry+1} years.`;score=4}
        else{txt=`${tn(t)} are back in the playoffs after missing last year.`;score=1}}
      else{if(k&&champ(h[0])){txt=`The defending champion ${tname(t)} miss the playoffs.`;score=4}
        else if(streak>=2){txt=`${tn(t)} miss the playoffs, ending a streak of ${streak} straight trips.`;score=3}
        else if(dry===k&&k>=2){txt=`${tn(t)} miss the playoffs again. They've never made it.`;score=3}
        else if(dry>=1){txt=`${tn(t)}' playoff drought reaches ${dry+1} years.`;score=dry>=3?4:2}
        else if(t.ctrl)txt=`${tn(t)} miss the playoffs this year.`}
      if(txt)out.push({t,txt,score})})}
  else if(L.phase==='regular'&&L.week>=3){L.teams.filter(t=>!t.out).forEach(t=>{const r=rec(L,t.id),g=r.w+r.l+r.t;if(g<3)return;
    if(r.l===0&&r.t===0)out.push({t,txt:`${tn(t)} are off to a ${r.w}-0 start.`,score:r.w>=5?4:2});
    else if(r.w===0&&r.t===0)out.push({t,txt:`${tn(t)} are still looking for their first win (0-${r.l}).`,score:r.l>=5?3:1})})}
  const mine=out.filter(x=>x.t.ctrl),rest=out.filter(x=>!x.t.ctrl).sort((a,b)=>b.score-a.score);
  mine.concat(rest.slice(0,L.phase==='playoffs'?4:2)).forEach(x=>items.unshift({tid:x.t.id,pid:null,text:x.txt,st:'',mine:!!x.t.ctrl,acc:true}))}
/* ---------- game dates ----------
   Seasons start the last Saturday of August and play every Saturday. Pro leagues open on the 2nd Thursday of
   September, then play Sundays. Playoffs keep going week by week after the regular season. */
function seasonStart(L,season){
  if(L.level==='pro'){const m=L.set&&L.set.indy?({spring:2,summer:5,fall:8})[L.set.indy.when]??8:8;/* independent leagues: March (spring) or June (summer) */const d=new Date(season,m,1),off=(4-d.getDay()+7)%7;return new Date(season,m,1+off+7)}
  const d=new Date(season,7,31),back=(d.getDay()-6+7)%7;return new Date(season,7,31-back)}
function weekDate(L,season,kind,i,nReg){const s=seasonStart(L,season),pro=L.level==='pro';
  const days=kind==='r'?(pro&&i>0?3+7*i:7*i):(pro?3:0)+7*(nReg+i);return new Date(s.getFullYear(),s.getMonth(),s.getDate()+days)}
/* ---------- bye weeks ----------
   Every league gets bye weeks: one per team (pros: NFL style, in the middle of the season), two in the Bowl
   Division (12 games over 14 Saturdays, like FBS), and whatever fills a 13-week season in the Championship
   Division (like FCS). Leagues with an odd number of teams already sit one team out each week. */
function byeCount(L){if(L.set.cfb==='fbs')return 2;if(L.set.cfb==='fcs')return Math.max(1,13-L.set.games);return 1}
function byePlan(ids,games,k){if(ids.length<4||!k)return null;const W=games+k,sh=ids.slice().sort(()=>Math.random()-0.5),pairs=[];/* odd leagues: one team floats and the weekly odd man out sits */for(let i=0;i+1<sh.length;i+=2)pairs.push([sh[i],sh[i+1]]);
  const win=k===1?[[Math.floor(W*0.25),Math.max(Math.floor(W*0.25),Math.ceil(W*0.75)-1)]]:[[Math.floor(W*0.15),Math.max(Math.floor(W*0.15),Math.floor(W*0.5)-1)],[Math.floor(W*0.5),Math.max(Math.floor(W*0.5),Math.floor(W*0.85))]];
  const plan={};ids.forEach(id=>plan[id]=new Set());
  for(let r=0;r<k;r++){const [lo,hi]=win[Math.min(r,win.length-1)],wk=[];for(let w=lo;w<=hi;w++)wk.push(w);const off=Math.floor(Math.random()*wk.length);
    pairs.forEach((pr,i)=>{let w=wk[(i+off)%wk.length];pr.forEach(id=>plan[id].add(w))});
    if(sh.length%2){const f=sh[sh.length-1];plan[f].add(wk[(off+pairs.length)%wk.length])}}
  return{plan,W}}
/* ---------- kickoff times ----------
   Pre-K through 2nd grade 8 AM, 3rd-5th 10 AM, middle school noon, all on Saturdays. High school: Saturday 3 PM, and
   every team gets two Friday Night Lights games (7 PM) a season; high school playoff games are all Friday nights.
   College follows the real FBS and FCS calendars and TV windows. Pros follow the NFL: Thursday, Sunday 1 PM and
   4:25, Sunday night, Monday night, a Saturday doubleheader in the last week, and the playoffs through the Paper
   Bowl two weeks after the conference title games. Rec leagues keep dates only. */
const KICK={prek:8,k2:8,elem:8,e35:10,ms:12,hs:15};
const fmtTime=d=>{const h=d.getHours(),m=d.getMinutes();return `${h%12||12}${m?':'+String(m).padStart(2,'0'):''} ${h<12?'AM':'PM'}`};
const fmtDate=d=>d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+(d.getHours()?' · '+fmtTime(d):''):'';
function teamStr(L,tid){const ps=L.teams[tid]?teamPlayers(L,tid):[];return ps.length?ps.reduce((a,p)=>a+p.ovr,0)/ps.length:0}
const dAt=(d,days,h=0,m=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+days,h,m);
const byStr=(L,gs)=>gs.slice().sort((x,y)=>(teamStr(L,y.h)+teamStr(L,y.a))-(teamStr(L,x.h)+teamStr(L,x.a)));
/* Rivals (school levels): every school is paired with the school geographically closest to it. Towns in the county
   are stored in map order (a Hilbert curve through their coordinates), so a small gap in that order means neighbors. */
const RIV_LV=['prek','k2','elem','e35','ms','hs'];
function rivalsSet(L){if(!RIV_LV.includes(L.level))return;const ts=L.teams.filter(t=>!t.out);if(ts.length<2)return;if(L.rivS===L.season&&ts.every(t=>t.rival!=null&&L.teams[t.rival]&&!L.teams[t.rival].out))return;
  const home=(L.career&&L.career.home)||(L.staff&&L.staff.home)||L.home||(L.set&&L.set.home)||null,mine=L.career&&L.players[L.career.pid]?L.players[L.career.pid].team:L.staff?L.staff.tid:null;
  const ix={};if(home&&home.state&&home.county&&PF.townsGeo)PF.townsGeo(home.state,home.county).forEach(x=>{if(ix[x.town]==null)ix[x.town]=x.i});
  const pos=t=>{const tw=t.town||(t.id===mine&&home?home.town:null);return tw!=null&&ix[tw]!=null?ix[tw]:5000+t.id*3};
  const pairs=[];for(let a=0;a<ts.length;a++)for(let b=a+1;b<ts.length;b++)pairs.push([Math.abs(pos(ts[a])-pos(ts[b])),ts[a].id,ts[b].id]);pairs.sort((x,y)=>x[0]-y[0]);
  const got=new Set();ts.forEach(t=>delete t.rival);pairs.forEach(([,a,b])=>{if(got.has(a)||got.has(b))return;L.teams[a].rival=b;L.teams[b].rival=a;got.add(a);got.add(b)});
  ts.forEach(t=>{if(t.rival==null){const c=pairs.find(p=>p[1]===t.id||p[2]===t.id);if(c)t.rival=c[1]===t.id?c[2]:c[1]}});L.rivS=L.season}
const isRivalG=(L,g)=>!!(L.teams[g.h]&&L.teams[g.h].rival===g.a)||!!(L.teams[g.a]&&L.teams[g.a].rival===g.h);
/* Friday Night Lights: high school gets two prime-time Friday games a team, middle school one. Rivalry games go first
   (both of them if you play your rival twice); any slot left goes to another game. */
function fnlSeason(L,sched){if(L.fnlSeason===L.season&&L.fnlV===2)return;rivalsSet(L);const quota=L.level==='ms'?1:2,ids=L.teams.filter(t=>!t.out).map(t=>t.id);
  sched.forEach(wk=>wk.forEach(g=>{g.riv=isRivalG(L,g)}));
  const base=new Set(),cnt0={};sched.forEach(wk=>wk.forEach(g=>{if(g.riv&&(cnt0[g.h]||0)<quota&&(cnt0[g.a]||0)<quota&&!wk.some(x=>base.has(x)&&(x.h===g.h||x.a===g.a||x.h===g.a||x.a===g.h))){base.add(g);cnt0[g.h]=(cnt0[g.h]||0)+1;cnt0[g.a]=(cnt0[g.a]||0)+1}}));
  let best=null,bs=-1;
  for(let tries=0;tries<120;tries++){const cnt={...cnt0},pick=new Set(base),cap=Math.max(1,Math.ceil(ids.length/Math.max(1,sched.length)))+(tries>=40?1:0)+(tries>=80?1:0),ord=sched.map((wk,i)=>i).sort(()=>Math.random()-0.5);
    ord.map(i=>sched[i]).forEach(wk=>{let k=wk.filter(g=>pick.has(g)).length;const c=wk.filter(g=>!pick.has(g)&&(cnt[g.h]||0)<quota&&(cnt[g.a]||0)<quota).sort(()=>Math.random()-0.5);for(const g of c){if(k>=cap)break;if((cnt[g.h]||0)<quota&&(cnt[g.a]||0)<quota){pick.add(g);cnt[g.h]=(cnt[g.h]||0)+1;cnt[g.a]=(cnt[g.a]||0)+1;k++}}});
    const sc=ids.filter(id=>cnt[id]===quota).length;if(sc>bs){bs=sc;best=pick}if(sc===ids.length)break}
  sched.forEach(wk=>wk.forEach(g=>g.fnl=best.has(g)));L.fnlSeason=L.season;L.fnlV=2}
/* rivalry games at the younger levels: marked, no lights */
function rivMark(L,sched){if(L.rivMk===L.season)return;rivalsSet(L);sched.forEach(wk=>wk.forEach(g=>{g.riv=isRivalG(L,g)}));L.rivMk=L.season}
/* beat your rival: the whole town gets behind you. Lose and you hear about it. */
function rivalResult(L,g,sc){if(!g.riv||L.tourney)return;const hw=sc[0]>sc[1],aw=sc[1]>sc[0];if(!hw&&!aw)return;const W=hw?g.h:g.a,Lo=hw?g.a:g.h,wt=L.teams[W],lt=L.teams[Lo];
  [[wt,1],[lt,-1]].forEach(([t,s])=>{t.hype=Math.max(-10,Math.min(20,(t.hype||0)+s*4))});
  const c=L.career,S=L.staff,mine=c&&L.players[c.pid]?L.players[c.pid].team:S?S.tid:null;if(mine!==W&&mine!==Lo)return;const won=mine===W,opp=won?lt:wt;
  if(c&&!c.retired){const p=L.players[c.pid];if(p)p.rep=Math.max(0,Math.min(100,(p.rep??50)+(won?4:-2)));c.rs=Math.max(0,(c.rs||0)+(won?3:-1));if(c.bank&&won){const tip=L.level==='hs'?200:L.level==='ms'?100:40;c.bank.cash+=tip;c.rivTips=(c.rivTips||0)+tip}
    if(PF.F&&PF.F.bumpAll)PF.F.bumpAll(L,won?4:0)}
  if(S&&!S.retired){S.rep=Math.max(0,(S.rep||0)+(won?4:-2));if(won&&L.level!=='pro'){const bst=L.level==='hs'?25000:L.level==='ms'?8000:3000;S.fund=(S.fund||0)+bst;S.rivBoost=(S.rivBoost||0)+bst}if(S.fin)S.fin.fans=Math.max(0,Math.min(100,(S.fin.fans??50)+(won?5:-2)))}
  log(L,[],won?`Rivalry win over ${tname(opp)}! The whole town is buzzing: fans, parents and boosters are all in.`:`Lost the rivalry game to ${tname(opp)}. That one stings, and everybody in town knows it.`);
  pushScene(L,{k:'rival',won,opp:tname(opp)})}
const isFNL=g=>!!(g&&g.fnl);
/* ---------- pro prime time (NFL style) ----------
   Planned once a season. About one game in five each week goes to a prime-time window: Thursday night, Sunday
   night, Monday night (plus the Saturday doubleheader in the last week). The best, most attractive matchups get
   them, but no team gets more than 6 prime-time games (fewer in shorter seasons) or more than 2 Thursday games, and
   last season's bad teams (bottom quarter) get only 1-2. Every team gets at least one when it can. A season already under way keeps the games already
   played and re-plans the rest. */
const PT_SL={thu:[-3,20,15],kick:[-3,20,20],snf:[0,20,20],mnf:[1,20,15],sat1:[-1,16,30],sat2:[-1,20,0]};
function primeSeason(L,sched){if(L.ptSeason===L.season&&L.ptV===2)return;const G=sched.length,ids=L.teams.filter(t=>!t.out).map(t=>t.id);
  const capP=Math.max(2,Math.round(6*G/17)),capT=G>=10?2:1,capBad=G>=12?2:1;
  const lastW=id=>{const r=(L.teams[id].rec||{})[L.season-1];const g=r?r.w+r.l+r.t:0;return g?(r.w+r.t*0.5)/g:null};
  const hasLast=ids.some(id=>lastW(id)!=null),rank=ids.slice().sort((a,b)=>hasLast?(lastW(a)??0.5)-(lastW(b)??0.5):teamStr(L,a)-teamStr(L,b)),bad=new Set(rank.slice(0,Math.floor(ids.length/4)));
  const cap=id=>bad.has(id)?capBad:capP,P={},T={};ids.forEach(id=>{P[id]=0;T[id]=0});
  const appeal=id=>teamStr(L,id)+((lastW(id)??0.5)-0.5)*20;
  /* games already played keep their windows and count */
  sched.forEach(wk=>{const started=wk.some(g=>g.r);wk.forEach(g=>{const pt=g.pt||(started&&g.sl&&(g.sl[1]>=20||g.sl[0]!==0)?'old':null);
    if(started&&pt){g.pt=g.pt||'snf';[g.h,g.a].forEach(id=>{P[id]=(P[id]||0)+1;if(g.sl&&g.sl[0]===-3)T[id]=(T[id]||0)+1})}if(!started){delete g.sl;delete g.pt}})});
  const n0=Math.max(...sched.map(wk=>wk.length),1),k=Math.max(1,Math.round(n0*0.2));
  sched.forEach((wk,w)=>{if(wk.some(g=>g.r))return;const kinds=w===0?['kick','snf','mnf']:w===G-1?['snf','sat2','sat1']:['snf','thu','mnf','snf'];
    const want=kinds.slice(0,Math.min(k,wk.length));const used=new Set();
    want.forEach(kd=>{const thu=kd==='thu'||kd==='kick';
      const c=wk.filter(g=>!used.has(g)&&P[g.h]<cap(g.h)&&P[g.a]<cap(g.a)&&(!thu||(T[g.h]<capT&&T[g.a]<capT)))
        .map(g=>({g,v:appeal(g.h)+appeal(g.a)-(P[g.h]+P[g.a])*1.2+(w>=G/2?((P[g.h]?0:1)+(P[g.a]?0:1))*15:0)+Math.random()*6})).sort((x,y)=>y.v-x.v)[0];
      if(!c)return;const g=c.g;used.add(g);g.pt=kd;P[g.h]++;P[g.a]++;if(thu){T[g.h]++;T[g.a]++}})});
  L.ptSeason=L.season;L.ptV=2}
/* regular-season slots for one week: [day offset from the week's main day, hour, minute], best games in the big windows */
const sched_is_cur=(L,wk)=>(L.schedule||[]).includes(wk);
function weekSlots(L,wk,w,W){if(wk.some(g=>g.sl))return;const o=byStr(L,wk),n=o.length,lv=L.level,cfb=L.set.cfb;let top=[],cyc;
  if(lv==='pro'&&L.ptSeason===L.season&&sched_is_cur(L,wk)){const cyc2=[[0,13,0],[0,16,25],[0,13,0],[0,16,5]];let j=0;o.forEach(g=>{g.sl=g.pt?PT_SL[g.pt]:cyc2[(j++)%cyc2.length]});return}
  if(lv==='pro'){if(w===0){top=[[-3,20,20]];if(n>=3)top.push([0,20,20]);if(n>=4)top.push([1,20,15])}
      else if(w===W-1){top=[[0,20,20]];if(n>=6)top.push([-1,16,30],[-1,20,0])}
      else{if(n>=2)top.push([0,20,20]);if(n>=4)top.push([1,20,15]);if(n>=3)top.push([-3,20,15])}
    cyc=[[0,13,0],[0,16,25],[0,13,0],[0,16,5]]}
  else if(cfb==='fcs'){top=[[0,15,30]];if(n>=8)top.push([-2,19,0]);cyc=[[0,13,0],[0,18,0],[0,15,30],[0,14,0]]}
  else{top=[[0,19,30],[0,15,30]];if(n>=6)top.push([-1,19,0]);if(n>=8)top.push([-2,19,30]);cyc=[[0,12,0],[0,15,30],[0,19,30]]}
  top=top.slice(0,n);o.forEach((g,i)=>g.sl=i<top.length?top[i]:cyc[(i-top.length)%cyc.length])}
function regDate(L,season,sched,w,g){const n=sched.length,base=weekDate(L,season,'r',w,n),lv=L.level;
  if(lv==='pro'){const sun=dAt(seasonStart(L,season),3+7*w);if(season===L.season)primeSeason(L,sched);weekSlots(L,sched[w],w,n);const sl=g.sl||[0,13,0];return dAt(sun,sl[0],sl[1],sl[2])}
  if(lv==='college'){weekSlots(L,sched[w],w,n);const sl=g.sl||[0,12,0];return dAt(base,sl[0],sl[1],sl[2])}
  if(lv==='hs'||lv==='ms'){if(season===L.season)fnlSeason(L,sched);return g.fnl?dAt(base,-1,19):dAt(base,0,KICK[lv])}
  if(RIV_LV.includes(lv)&&season===L.season)rivMark(L,sched);
  if(KICK[lv]!=null)return dAt(base,0,KICK[lv]);return base}
/* playoff dates */
const satOnAfter=d=>dAt(d,(6-d.getDay()+7)%7),monOnAfter=d=>dAt(d,(1-d.getDay()+7)%7);
function cfbDate(L,season,g,idx,round){const Y=season,fcs=L.set.cfb==='fcs',lb=String(g.lbl||''),sd=satOnAfter(new Date(Y,11,1));
  const at=(d,i,list)=>{const t=list[i%list.length];return dAt(d,t[0],t[1],t[2]||0)};
  if(g.bowl){if(fcs)return dAt(sd,7,12);const nb=Math.max(1,round.filter(x=>x.bowl).length),bi=round.filter(x=>x.bowl).indexOf(g);return dAt(sd,7+Math.floor(bi*20/nb),[12,15,19][bi%3],bi%3===0?0:30)}
  if(fcs){const tg=new Date(Y,10,1),thx=dAt(tg,((4-tg.getDay()+7)%7)+21),r1=dAt(thx,2);
    if(/Title Game|Championship/.test(lb))return dAt(monOnAfter(new Date(Y+1,0,1)),7,19,30);
    if(/Semifinal/.test(lb))return at(r1,idx,[[21,16],[21,20]]);
    if(/Quarterfinal/.test(lb))return at(r1,idx,[[13,19],[14,12],[14,16],[14,19,30]]);
    if(/Second Round/.test(lb))return at(dAt(r1,7),idx,[[0,12],[0,14],[0,15,30],[0,19]]);
    return at(r1,idx,[[0,12],[0,13],[0,14],[0,15,30],[0,17],[0,19],[0,20],[0,12]])}
  const r1=dAt(sd,7);
  if(/National Championship/.test(lb))return dAt(monOnAfter(new Date(Y+1,0,24)),0,19,30);
  if(/Semifinal/.test(lb))return dAt(new Date(Y+1,0,14),idx%2,19,30);
  if(/Quarterfinal/.test(lb))return idx===0?new Date(Y,11,30,19,30):dAt(new Date(Y+1,0,1),0,[12,16,20][(idx-1)%3]);
  if(/Second Round/.test(lb))return at(r1,idx,[[6,20],[7,12],[7,15,30],[7,19,30]]);
  return at(r1,idx,[[-1,19],[0,12],[0,15,30],[0,19,30]])}
function poDate(L,season,r,g,n){const lv=L.level,round=(L.po&&L.po.rounds[r])||[g],idx=Math.max(0,byStr(L,round.filter(x=>!x.bowl)).indexOf(g)),base=weekDate(L,season,'p',r,n);
  if(lv==='college')return cfbDate(L,season,g,idx,round);
  if(lv==='pro'){const k=round.length;if(k===1)return dAt(base,7,18,30);
    const sl=(k>=5?[[-1,16,30],[-1,20,15],[0,13,0],[0,16,30],[0,20,15],[1,20,15],[0,13,0],[0,16,30]]:k===4?[[-1,16,30],[-1,20,15],[0,15,0],[0,18,30]]:k===3?[[-1,16,30],[0,13,0],[0,16,30]]:[[0,15,0],[0,18,30]])[idx%Math.max(1,(k>=5?8:k===4?4:k===3?3:2))];return dAt(base,sl[0],sl[1],sl[2])}
  /* no Christmas Eve or Christmas Day games: those move to the 26th */
  const xmas=d=>d.getMonth()===11&&(d.getDate()===24||d.getDate()===25)?new Date(d.getFullYear(),11,26,d.getHours(),d.getMinutes()):d;
  if(lv==='hs')return xmas(dAt(base,-1,19));if(KICK[lv]!=null)return xmas(dAt(base,0,KICK[lv]));return xmas(base)}
function gameDate(L,g,season=L.season){
  const sched=season===L.season?L.schedule:(L.archive&&L.archive[season]&&L.archive[season].schedule)||[],n=sched.length;
  let w=sched.findIndex(wk=>wk.some(x=>x===g||x.id===g.id));if(w>=0){const gg=sched[w].find(x=>x===g||x.id===g.id);return regDate(L,season,sched,w,gg)}
  if(season===L.season&&L.po){const r=(L.po.rounds||[]).findIndex(rd=>rd.some(x=>x===g||x.id===g.id));if(r>=0){const gg=L.po.rounds[r].find(x=>x===g||x.id===g.id);return poDate(L,season,r,gg,n)}}
  return null}
const curDate=L=>{if(L.phase==='regular')return weekDate(L,L.season,'r',L.week,L.schedule.length);if(L.phase==='playoffs'&&L.po&&L.po.rounds.length){const rd=L.po.rounds[L.po.rounds.length-1],ds=rd.map(g=>gameDate(L,g)).filter(Boolean);if(ds.length){const d=new Date(Math.min(...ds.map(Number)));return new Date(d.getFullYear(),d.getMonth(),d.getDate())}}return null};
function currentGames(L){
  if(L.phase==='regular')return L.schedule[L.week]||[];
  if(L.phase==='playoffs'&&L.po)return L.po.rounds[L.po.rounds.length-1]||[];
  return [];
}
function applyResult(L,g,res){
  const post=L.phase==='playoffs';g.r={s:res.score,ot:res.ot};g.bx=compactBox(L,res.box);
  recordBox(L,res.box,[g.h,g.a],post);try{if(RIV_LV.includes(L.level)){rivalsSet(L);g.riv=isRivalG(L,g)}if(g.riv)rivalResult(L,g,res.score)}catch(e){}if(PF.Crew&&!L.tourney){PF.Crew.rateGame(L,g,res.score,res.box);const mt=PF.Crew.myTeam?PF.Crew.myTeam(L):null;if(mt!=null&&(g.h===mt||g.a===mt)){const mine=g.h===mt?res.score[0]:res.score[1],opp=g.h===mt?res.score[1]:res.score[0];if(mine<opp&&opp-mine<=7&&Math.random()<0.3&&L.rantWk!==L.season+'_'+L.week){L.rantWk=L.season+'_'+L.week;pushScene(L,{k:'rant',opp:g.h===mt?g.a:g.h,mine,theirs:opp})}}}favorTick(L,g,res);if(PF.S&&PF.S.relocTick)PF.S.relocTick(L,g);
  if(!post){const h=rec(L,g.h),a=rec(L,g.a);h.pf+=res.score[0];h.pa+=res.score[1];a.pf+=res.score[1];a.pa+=res.score[0];
    if(res.score[0]>res.score[1]){h.w++;a.l++}else if(res.score[0]<res.score[1]){a.w++;h.l++}else{h.t++;a.t++}}
}
function compactBox(L,box){const o={};Object.entries(box).forEach(([id,b])=>{const c={};STATK.forEach(k=>{if(k!=='gp'&&b[k])c[k]=b[k]});const p=L.players[id];if(p)c.t=p.team;o[id]=c});return o}
function simGameRef(L,g){ensureNews(L);applyResult(L,g,simGame(L,g.h,g.a,L.phase==='playoffs'))}
const careerTid=L=>L.career&&L.players[L.career.pid]?L.players[L.career.pid].team:null;
const isMine=(L,tid)=>!!(L.teams[tid]&&L.teams[tid].ctrl)||(tid!=null&&tid===careerTid(L));
const playsOwn=(L,tid)=>isMine(L,tid)&&!(L.teams[tid]&&L.teams[tid].sim);
function needsPlay(L,g){return !g.r&&(playsOwn(L,g.h)||playsOwn(L,g.a))}
function advanceIfDone(L){
  const gs=currentGames(L);if(gs.some(g=>!g.r))return false;
  if(PF.S)PF.S.week(L,gs);if(PF.R)PF.R.week(L,gs);
  if(L.phase==='regular'){potw(L,gs);L.week++;try{const C=L.career;if(C&&C.life&&PF.LIFE){const J=PF.LIFE.jobOf(C.life.job);if(J){PF.LIFE.weekTick&&PF.LIFE.weekTick(L);const yr=PF.LIFE.payOf?PF.LIFE.payOf(L):J.pay,n=Math.max(1,(L.schedule||[]).length),amt=Math.round(yr/n),b=C.bank;if(b){b.cash+=amt;C.life.paid=C.life.paid||{};C.life.paid[L.season]=(C.life.paid[L.season]||0)+amt}}}}catch(e){}try{const HH=L.staff||L.career,r=HH&&HH.rental;if(r&&r.home)r.used=(r.used||0)+168}catch(e){}(L.txAt=L.txAt||{})[L.season+'_'+L.week]=L.tx.length;if(L.week>=L.schedule.length)endRegular(L);return true}
  if(L.phase==='playoffs'){nextPlayoffRound(L);return true}
  return false;
}
function trimRoster(L,t){const max=rosterMax(L);if(t.roster.length<=max)return;
  const keep=new Set(t.slots.filter(Boolean).concat((t.dslots||[]).filter(Boolean)).concat(t.kicker?[t.kicker]:[])),cut=teamPlayers(L,t.id).filter(p=>!keep.has(p.id)).sort((a,b)=>(a.ovr+(a.pot||0)*0.3)-(b.ovr+(b.pot||0)*0.3));
  while(t.roster.length>max&&cut.length){const p=cut.shift();removeFromTeam(L,p);p.contract=null;txp(L,p,`Released by ${tname(t)} (roster limit)`);if(t.ctrl)log(L,[p.id],`${tname(t)} was over the roster limit, so ${p.name} was released.`)}}
function startSeason(L){(L.txAt=L.txAt||{})[L.season+'_0']=(L.tx||[]).length;
  L.teams.forEach(t=>trimRoster(L,t));
  L.teams.forEach(t=>{teamPlayers(L,t.id).forEach(p=>{if(p.unsigned){delete p.unsigned;removeFromTeam(L,p);txp(L,p,'Released (never signed)')}});fillRoster(L,t.id);fixDepth(L,t.id);rec(L,t.id)});
  L.phase='regular';L.week=0;L.neg={};log(L,[],`${L.season} season kicks off.`);
  if(PF.S&&PF.S.seasonHook)PF.S.seasonHook(L);
  uniSeason(L);fixAges(L);
}
function fillRoster(L,tid){
  const R=L.set.rosterSize,t=L.teams[tid];
  if(L.set.sepD){const nd=()=>teamPlayers(L,tid).filter(isD).length;let g=0;while(nd()<R&&g++<20){const p=genPlayer(L,pick(DPOS),{ovr:clamp(Math.round(LEVELS[L.level].mean+(L.set.adj||0)-8+gauss()*5),30,80)});addToTeam(L,p,tid,`Joined ${tname(t)} as a walk-on`)}}
  if(L.set.sepK&&!teamPlayers(L,tid).some(isK))addToTeam(L,genPlayer(L,'K'),tid,`Joined ${tname(t)} as a walk-on kicker`);
  while(teamPlayers(L,tid).filter(p=>!isD(p)&&!isK(p)).length<R){
    const fa=freeAgents(L).filter(p=>!L.set.salary||ask(L,p)<=capRoom(L,tid)).sort((a,b)=>b.ovr-a.ovr)[0];
    const p=fa&&!isD(fa)?fa:genPlayer(L,DEFPOS[R][t.roster.length%R],{ovr:clamp(Math.round(LEVELS[L.level].mean-8+gauss()*5),40,80)});
    if(L.set.salary)p.contract=mkContract(L,p,Math.min(ask(L,p),Math.max(0,capRoom(L,tid))),1);
    addToTeam(L,p,tid,fa?`Signed by ${tname(t)} to fill the roster`:`Joined ${tname(t)} as a walk-on`);
  }
}
const freeAgents=L=>Object.values(L.players).filter(p=>p.team==null&&!p.retired&&!(L.career&&L.career.pid===p.id)&&!(L.draft&&L.draft.pool.includes(p.id)));

/* ---------- awards ---------- */
function potw(L,gs){
  const aw=L.awards[L.season]||(L.awards[L.season]={potw:[]});aw.potw=aw.potw||[];
  const best={};gs.forEach(g=>Object.entries(g.bx||{}).forEach(([pid,b])=>{const p=L.players[pid];if(!p||b.t==null||!L.teams[b.t])return;const c=L.teams[b.t].conf,v=fpts(Object.assign(blank(),b),p.pos);if(!best[c]||v>best[c].v)best[c]={pid,v,t:b.t,b}}));
  Object.entries(best).sort((a,b)=>a[0]-b[0]).forEach(([c,x])=>{if(x.v<=0)return;const p=L.players[x.pid],cn=L.set.confs>1?` (${confName(L,+c)})`:'';
    aw.potw.push({week:L.week+1,conf:+c,pid:x.pid,t:x.t,v:Math.round(x.v),b:x.b});honor(L,p,`Player of the Week${cn}, week ${L.week+1}`)});
}
/* Where a player won something: the level (and school division), so honors still make sense after he moves up. */
const lvLab=L=>{const lv=LEVELS[L.level];return (lv?lvLabel(L.level,L.set&&L.set.squad):String(L.level))+(L.set&&L.set.div?`, Division ${L.set.div}`:'')};
function honor(L,p,text,season){if(!p)return;(p.honors=p.honors||[]).push(`${season??L.season} ${text} · ${lvLab(L)}`);if(!/Player of the Week/.test(text))p.rep=clamp((p.rep??50)+(/MVP|Player of the Year/.test(text)?2:/Champion/.test(text)?0.5:/All-.*1st|of the Year/.test(text)?1:0.5),0,100)}
/* Kicker score: field goals made, accuracy, long ones, extra points, and how far his punts and kickoffs pin the other
   team (where the ball is downed). */
function kpts(x){const fga=x.fga||0,fgm=x.fgm||0,xpa=x.xpa||0,xpm=x.xpm||0,pn=x.pn||0,ko=x.ko||0;
  return fgm*3+(fga?fgm/fga*12*Math.min(1,fga/6):0)+(x.f40m||0)+(x.f50m||0)*2+xpm-(xpa-xpm)*1.5
    +(pn?((x.pny||0)/pn-32)*0.12*pn+(x.pi20||0)*0.8:0)+(ko?(28-(x.kost||0)/ko)*0.08*ko+(x.kotb||0)*0.2:0)}
const kicks=x=>(x.fga||0)+(x.xpa||0)+(x.pn||0)+(x.ko||0)>0;
const dsc=(x,p)=>(x.dint||0)*1.2+(x.frec||0)*0.9+(x.sk||0)+(x.pbu||0)*0.6+(x.stf||0)*0.6+((p&&(p.def??p.ovr))||0)/1000;
const OFFP=['QB','RB','WR','TE'];
/* Head coach names: the human's name if he coaches that team, otherwise a made-up name that sticks to the team. */
function coachName(L,tid){const t=L.teams[tid];if(L.staff&&L.staff.role==='coach'&&L.staff.tid===tid&&(!PF.S||!PF.S.jobOf||PF.S.jobOf(L.staff)==='HC'))return L.staff.name||'You';return t.coach||(t.coach=staffName(L))}
function isRookie(L,p){const lv=LEVELS[L.level];if(lv&&lv.years>1)return p.yr===1;if(L.level==='pro')return Object.keys(p.s).length===1&&p.age<=24;return false}
/* One set of awards for a group of players (a conference, a county, a state, the nation, the league).
   proj: made-up season values for players who didn't play in this league (the other counties' champions). */
function awardSet(L,season,cand,tids,nT,proj){
  const S=p=>p.s[season]&&p.s[season].reg,pj=p=>proj&&proj[p.id];
  const off=p=>pj(p)?pj(p).v:fpts(S(p),p.pos),kv=p=>pj(p)?pj(p).v:kpts(S(p));
  const tmOf=p=>p.s[season]?p.s[season].tm.slice(-1)[0]:p.team;
  const teamPct=p=>pj(p)?0.8:(t=>t!=null&&L.teams[t]?pct(rec(L,t,season)):0.5)(tmOf(p));
  const isKc=p=>pj(p)?p.pos==='K':kicks(S(p))&&(L.set.sepK?p.pos==='K':true);
  const skill=cand.filter(p=>OFFP.includes(p.pos)||(L.set.sepD&&isD(p)));
  const mvp=skill.filter(p=>!isD(p)).sort((a,b)=>off(b)*(0.7+0.6*teamPct(b))-off(a)*(0.7+0.6*teamPct(a)))[0];
  const opoy=cand.filter(p=>OFFP.includes(p.pos)).sort((a,b)=>off(b)-off(a))[0];
  const dl=cand.filter(p=>!pj(p)&&dsc(S(p),p)>=1).sort((a,b)=>dsc(S(b),b)-dsc(S(a),a)),dpoy=dl[0];
  const kl=cand.filter(isKc).sort((a,b)=>kv(b)-kv(a));
  const poy={};OFFP.forEach(pos=>{const b=cand.filter(p=>p.pos===pos).sort((a,b)=>off(b)-off(a))[0];if(b)poy[pos]=b.id});if(kl[0])poy.K=kl[0].id;
  const ap={},need={QB:1,RB:1,TE:1,WR:2,K:1};for(let k=1;k<=nT;k++)ap[k]={};
  Object.entries(need).forEach(([pos,n])=>{const list=pos==='K'?kl:cand.filter(p=>p.pos===pos).sort((a,b)=>off(b)-off(a));for(let k=1;k<=nT;k++)ap[k][pos]=list.slice((k-1)*n,k*n).map(p=>p.id)});
  const val=p=>p.pos==='K'?kpts(S(p)):fpts(S(p),p.pos)+(S(p).sk||0)*3+(S(p).pbu||0)*1.5+(S(p).stf||0)*1.5;
  const real=cand.filter(p=>!pj(p));
  const roy=real.filter(p=>isRookie(L,p)&&(p.pos!=='K'||kicks(S(p)))).sort((a,b)=>val(b)-val(a))[0];
  const gain=p=>{const pr=p.s[season-1];if(!pr||!pr.reg.gp)return -1e9;return p.pos==='K'?kpts(S(p))-kpts(pr.reg):val(p)-(fpts(pr.reg,p.pos)+(pr.reg.sk||0)*3+(pr.reg.pbu||0)*1.5+(pr.reg.stf||0)*1.5)};
  const mip=real.filter(p=>gain(p)>2).sort((a,b)=>gain(b)-gain(a))[0];
  let coy=null;if(tids&&tids.length>1){const str=t=>{const ps=teamPlayers(L,t);return ps.length?ps.reduce((a,x)=>a+x.ovr,0)/ps.length:0},rank=tids.slice().sort((a,b)=>str(b)-str(a));
    const cs=t=>{const r=rec(L,t,season),pc=pct(r),lr=L.teams[t].rec[season-1],lp=lr&&lr.w+lr.l+lr.t?pct(lr):0.5,ex=1-rank.indexOf(t)/(rank.length-1);return pc+0.6*(pc-lp)+0.5*(pc-ex)};
    const b=tids.slice().sort((a,b)=>cs(b)-cs(a))[0];if(b!=null)coy={tid:b,name:coachName(L,b)}}
  return{mvp:mvp?mvp.id:null,opoy:opoy?opoy.id:null,dpoy:dpoy?dpoy.id:null,poy,ap,roy:roy?roy.id:null,mip:mip?mip.id:null,coy,proj:proj?Object.keys(proj).filter(id=>Object.values(ap).some(x=>Object.values(x).flat().includes(id))||Object.values(poy).includes(id)||(mvp&&mvp.id===id)||(opoy&&opoy.id===id)):undefined};
}
/* ---------- award race: the top candidates for each award so far, with the stats that put them there ----------
   key 'reg' = regular season, 'post' = playoff/tournament stats. teamPct(p) can replace the team record (tournaments
   use how far the team has gone). Same formulas as the real awards. */
const cm=n=>Math.round(n).toLocaleString();
function statLine(x,pos,kind){if(!x)return '';
  if(kind==='def')return [x.sk?`${cm(x.sk)} sack${x.sk===1?'':'s'}`:'',x.dint?`${x.dint} INT`:'',x.pbu?`${x.pbu} pass breakup${x.pbu===1?'':'s'}`:'',x.stf?`${x.stf} run stuff${x.stf===1?'':'s'}`:'',x.frec?`${x.frec} fumble rec`:''].filter(Boolean).join(', ')||'No defensive stats yet';
  if(kind==='k')return `FG ${x.fgm}/${x.fga}${x.flg?`, long ${x.flg}`:''}, XP ${x.xpm}/${x.xpa}${x.pn?`, ${x.pn} punts`:''}`;
  const pass=x.pa?`${cm(x.py)} pass yds, ${x.ptd} TD, ${x.pint} INT`:'',rush=x.ra?`${cm(x.ry)} rush yds, ${x.rtd} TD`:'',recv=x.rc?`${x.rc} rec, ${cm(x.rcy)} yds, ${x.rctd} TD`:'';
  const order=pos==='QB'?[pass,rush,recv]:pos==='RB'?[rush,recv,pass]:[recv,rush,pass];return order.filter(Boolean).slice(0,2).join(' · ')||'No stats yet'}
function awardRace(L,o={}){const season=o.season??L.season,key=o.key||'reg',n=o.n||3,sfx=o.suffix||'of the Year';
  const S=p=>p.s[season]&&p.s[season][key],cand=Object.values(L.players).filter(p=>!p.retired&&S(p)&&S(p).gp),tmOf=p=>p.s[season].tm.slice(-1)[0];
  const tp=o.teamPct||(p=>{const t=tmOf(p);return t!=null&&L.teams[t]?pct(rec(L,t,season)):0.5});
  const off=p=>fpts(S(p),p.pos);
  const top=(arr,f,kind)=>arr.map(p=>({p,v:o.norm?f(p)/Math.sqrt(S(p).gp):f(p)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,n).map(x=>({id:x.p.id,name:x.p.name,pos:x.p.pos,team:tmOf(x.p),gp:S(x.p).gp,line:statLine(S(x.p),x.p.pos,kind)}));
  const out=[],offs=cand.filter(p=>OFFP.includes(p.pos)&&!(L.set.sepD&&isD(p)));
  out.push({k:'mvp',n:'MVP',list:top(offs,p=>off(p)*(0.7+0.6*tp(p)))});
  out.push({k:'opoy',n:`Offensive Player ${sfx}`,list:top(offs,off)});
  const dl=cand.filter(p=>dsc(S(p),p)>=1);if(dl.length)out.push({k:'dpoy',n:`Defensive Player ${sfx}`,list:top(dl,p=>dsc(S(p),p),'def')});
  if(!o.noRookie){const rk=offs.filter(p=>isRookie(L,p));if(rk.length)out.push({k:'roy',n:'Rookie of the Year',list:top(rk,off)})}
  const kl=cand.filter(p=>kicks(S(p))&&(L.set.sepK?p.pos==='K':true));if(kl.length)out.push({k:'kpoy',n:`Kicker ${sfx}`,list:top(kl,p=>kpts(S(p)),'k')});
  return out.filter(a=>a.list.length)}
const ORDK=['1st','2nd','3rd'];
function honorSet(L,a,pre,allLab){const season=L.season,P=id=>L.players[id],sp=pre?pre+' ':'';
  if(a.mvp){honor(L,P(a.mvp),`${sp}MVP`);if(!pre)txp(L,P(a.mvp),`Won ${season} MVP`)}
  if(a.opoy)honor(L,P(a.opoy),`${sp}Offensive Player of the Year`);
  if(a.dpoy){honor(L,P(a.dpoy),`${sp}Defensive Player of the Year`);if(!pre)txp(L,P(a.dpoy),`Won ${season} Defensive Player of the Year`)}
  Object.entries(a.poy).forEach(([pos,id])=>honor(L,P(id),`${sp}${pos==='K'?'Kicker':pos} of the Year`));
  if(a.roy)honor(L,P(a.roy),`${sp}Rookie of the Year`);
  if(a.mip)honor(L,P(a.mip),`${sp}Most Improved Player`);
  if(a.coy)log(L,[],`${a.coy.name} of the ${tname(L.teams[a.coy.tid])} is the ${season} ${sp}Coach of the Year.`);
  Object.keys(a.ap).forEach(k=>Object.values(a.ap[k]).flat().forEach(id=>honor(L,P(id),`${allLab} ${ORDK[k-1]} team`)));
}
function computeAwards(L){
  const season=L.season,cand=Object.values(L.players).filter(p=>p.s[season]&&p.s[season].reg.gp);
  const tmOf=p=>p.s[season].tm.slice(-1)[0],live=L.teams.filter(t=>!t.out).map(t=>t.id);
  const col=L.level==='college'||!!L.set.cfb,st=!!L.set.stateFmt;
  const topLab=st?'All-County':col?'All-American':L.level==='pro'?'All-Pro':'All-League',topPre=st?'County':col?'National':'';
  const top=awardSet(L,season,cand,live,3);top.label=topLab;top.pre=topPre;
  const scopes=[];
  if(L.set.confs>1&&L.level!=='pro'){const cs=[...new Set(live.map(t=>L.teams[t].conf))].sort((a,b)=>a-b);
    cs.forEach(c=>{const tids=live.filter(t=>L.teams[t].conf===c),cn=confName(L,c),a=awardSet(L,season,cand.filter(p=>tids.includes(tmOf(p))),tids,2);
      Object.assign(a,{key:'c'+c,name:cn,kind:'conf',label:`All-${cn}`,pre:cn});scopes.push(a)})}
  if(st){/* State: this county's players against the champions of the other counties. Those teams play no regular season
     here, so their players get a projected season from their overall, measured against this county's players. */
    const outs=L.teams.filter(t=>t.out),proj={},by={};cand.forEach(p=>{(by[p.pos]=by[p.pos]||[]).push(p)});
    const val=p=>p.pos==='K'?kpts(p.s[season].reg):fpts(p.s[season].reg,p.pos);
    outs.forEach(t=>teamPlayers(L,t.id).forEach(p=>{const g=by[p.pos];if(p.pos==='K'||!g||g.length<2)return;const vs=g.map(val),os=g.map(x=>x.ovr),m=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const mm=m(a);return Math.sqrt(a.reduce((x,y)=>x+(y-mm)**2,0)/a.length)||1};
      proj[p.id]={v:m(vs)+(p.ovr-m(os))/sd(os)*sd(vs)*0.8+gauss()*sd(vs)*0.3}}));
    const a=awardSet(L,season,cand.concat(outs.flatMap(t=>teamPlayers(L,t.id)).filter(p=>proj[p.id])),null,3,proj);
    Object.assign(a,{key:'state',name:'State',kind:'state',label:'All-State',pre:'State'});scopes.push(a)}
  L.awards[season]={...top,potw:(L.awards[season]||{}).potw||[],scopes};
  honorSet(L,top,topPre,topLab);scopes.forEach(a=>honorSet(L,a,a.pre,a.label));
}

/* ---------- playoffs ---------- */
function seedGroup(L,tids,P){
  const st=standings(L).map(x=>x.t.id).filter(t=>tids.includes(t));
  if(L.set.divs<=1)return st.slice(0,P);
  const divs=[...new Set(tids.map(t=>L.teams[t].div))];
  const win=divs.map(d=>st.find(t=>L.teams[t].div===d)).filter(x=>x!=null).sort((a,b)=>st.indexOf(a)-st.indexOf(b)).slice(0,P);
  return win.concat(st.filter(t=>!win.includes(t))).slice(0,P);
}
function mkGroup(name,seeds,isFinal){const n=seeds.length,pow=1<<Math.ceil(Math.log2(Math.max(1,n)));return{name,seeds,byes:pow-n,round:0,total:Math.ceil(Math.log2(Math.max(1,n))),champ:n===1?seeds[0]:null,isFinal:!!isFinal}}
function roundLabel(L,g,i){
  if(L.set.cfb&&PF.CFB)return PF.CFB.label(L,g,i);
  const fe=g.total-1-i;
  if(L.set.stateFmt){const tier=g.isFinal?'State':g.name==='County'?'County':'Conference';return fe===0?`${tier} Championship`:fe===1?`${tier} Semifinal`:fe===2?`${tier} Quarterfinal`:`${tier} Round ${i+1}`}
  if(g.isFinal&&fe===0&&L.set.proWorld)return 'Paper Bowl';
  if(g.isFinal)return fe===0?'Championship':fe===1?'Semifinal':`Round ${i+1}`;
  if(L.po&&L.po.multi)return fe===0?`${g.name} Championship`:fe===1?'Divisional':fe===2?'Wild Card':`Round ${i+1}`;
  return fe===0?'Championship':fe===1?'Semifinal':fe===2?'Quarterfinal':`Round ${i+1}`;
}
function mkPG(L,g,gid,a,b){const sa=g.seeds.indexOf(a),sb=g.seeds.indexOf(b),hi=sa<sb?a:b,lo=sa<sb?b:a;
  return{id:'po'+L.season+'_'+Math.random().toString(36).slice(2,8),h:hi,a:lo,hs:g.seeds.indexOf(hi)+1,as:g.seeds.indexOf(lo)+1,grp:gid,lbl:roundLabel(L,g,g.round),r:null}}
function groupGames(L,g,gid,alive){const out=[];alive.sort((a,b)=>g.seeds.indexOf(a)-g.seeds.indexOf(b));for(let i=0;i<alive.length/2;i++)out.push(mkPG(L,g,gid,alive[i],alive[alive.length-1-i]));return out}
function endRegular(L){
  computeAwards(L);
  L.standingsFinal=standings(L).map(x=>x.t.id);
  if(L.set.cfb&&PF.CFB){PF.CFB.postseason(L);return}
  const P=Math.min(L.set.playoffs,L.teams.filter(t=>!t.out).length);
  if(P<2&&!L.set.stateFmt){const st=L.standingsFinal;finishSeason(L,st[0],st[1]!=null?st[1]:null);return}
  if(L.set.stateFmt&&L.set.confs>1){const cs=[...new Set(L.teams.filter(t=>!t.out).map(t=>t.conf))].sort((a,b)=>a-b);
    const groups=cs.map(c=>{const ids=L.teams.filter(t=>!t.out&&t.conf===c).map(t=>t.id);return mkGroup(confName(L,c),seedGroup(L,ids,Math.min(4,ids.length)))});
    groups.forEach(g=>g.seeds.forEach((t,i)=>rec(L,t).seed=i+1));L.po={groups,final:null,county:null,rounds:[],multi:true,stage:'conf'};L.phase='playoffs';
    log(L,[],`Conference playoffs set: the top 4 in each conference. ${groups.length===2?'Both conference finalists move':'Every conference champion moves'} on to the county playoffs.`);
    const first=[];groups.forEach((g,gi)=>{if(g.champ==null)first.push(...groupGames(L,g,gi,g.seeds.slice(g.byes)))});if(first.length)L.po.rounds.push(first);else startFinal(L,[]);return}
  if(L.set.stateFmt){const g=mkGroup('County',seedGroup(L,L.standingsFinal,Math.max(1,Math.min(4,P))));g.seeds.forEach((t,i)=>rec(L,t).seed=i+1);
    L.po={groups:[g],final:null,rounds:[],multi:false};L.phase='playoffs';log(L,[],`County playoffs set: the top ${g.seeds.length} teams in the county.`);
    const first=g.champ==null?groupGames(L,g,0,g.seeds.slice(g.byes)):[];if(first.length)L.po.rounds.push(first);else startFinal(L,[]);return}
  const confs=[...new Set(L.teams.map(t=>t.conf))].sort((a,b)=>a-b),pc=Math.floor(P/confs.length);
  const groups=confs.length>1&&pc>=1?confs.map(c=>mkGroup(confName(L,c),seedGroup(L,L.teams.filter(t=>t.conf===c).map(t=>t.id),pc))):[mkGroup('',seedGroup(L,L.teams.map(t=>t.id),P))];
  groups.forEach(g=>g.seeds.forEach((t,i)=>rec(L,t).seed=i+1));
  L.po={groups,final:null,rounds:[],multi:groups.length>1};L.phase='playoffs';
  const first=[];groups.forEach((g,gi)=>{if(g.champ==null)first.push(...groupGames(L,g,gi,g.seeds.slice(g.byes)))});
  const tot=groups.reduce((a,g)=>a+g.seeds.length,0);
  log(L,[],`Playoffs set: ${tot} teams${groups.length>1?` (${pc} per conference, division winners seeded first)`:''}.`);
  if(first.length)L.po.rounds.push(first);else startFinal(L,[]);
}
const pWin=g=>g.r.s[0]>g.r.s[1]?g.h:g.a,pLose=g=>g.r.s[0]>g.r.s[1]?g.a:g.h;
function startFinal(L,last){
  const po=L.po,champs=po.groups.map(g=>g.champ);
  if(L.set.stateFmt&&po.stage==='conf'&&!po.county){const st=L.standingsFinal,gs=po.groups.slice().sort((a,b)=>st.indexOf(a.champ)-st.indexOf(b.champ));
    gs.forEach(g=>{rec(L,g.champ).confChamp=true;teamPlayers(L,g.champ).forEach(p=>honor(L,p,`${g.name} Champion`));log(L,[],`${tname(L.teams[g.champ])} win the ${g.name} championship!`)});
    const seeds=gs.length===2?[gs[0].champ,gs[1].champ,gs[0].runner,gs[1].runner]:gs.map(g=>g.champ);
    po.county=mkGroup('County',seeds.filter(x=>x!=null));po.county.seeds.forEach((t,i)=>rec(L,t).seed=i+1);po.stage='county';
    log(L,[],gs.length===2?'County playoffs set: both conference champions and both runners-up.':`County playoffs set: the ${gs.length} conference champions.`);po.rounds.push(groupGames(L,po.county,'C',po.county.seeds.slice(po.county.byes)));return}
  if(L.set.stateFmt&&!po.final){const cc=po.county?po.county.champ:champs[0],str=t=>{const ps=teamPlayers(L,t);return ps.length?ps.reduce((a,p)=>a+p.ovr,0)/ps.length:0};
    rec(L,cc).county=true;teamPlayers(L,cc).forEach(p=>honor(L,p,'County Champion'));log(L,[],`${tname(L.teams[cc])} win the ${L.season} ${L.set.div?'Division '+L.set.div+' ':''}county championship and head to the state tournament!`);
    const seeds=[cc].concat(L.teams.filter(t=>t.out).map(t=>t.id)).sort((a,b)=>str(b)-str(a));
    po.final=mkGroup('State',seeds,true);po.rounds.push(groupGames(L,po.final,'F',seeds.slice(po.final.byes)));return}
  if(champs.length===1){finishSeason(L,champs[0],last.length?pLose(last[last.length-1]):null);return}
  const st=L.standingsFinal,seeds=champs.slice().sort((a,b)=>st.indexOf(a)-st.indexOf(b));
  po.final=mkGroup('League',seeds,true);
  po.rounds.push(groupGames(L,po.final,'F',seeds.slice(po.final.byes)));
}
function nextPlayoffRound(L){
  const po=L.po,last=po.rounds[po.rounds.length-1];
  last.forEach(g=>{rec(L,pLose(g)).result='Lost '+g.lbl;if(g.bowl)rec(L,pWin(g)).result='Won '+g.lbl});
  const list=po.final?[[po.final,'F']]:po.county?[[po.county,'C']]:po.groups.map((g,i)=>[g,i]),next=[];
  list.forEach(([g,gid])=>{if(g.champ!=null)return;
    const ws=last.filter(x=>x.grp===gid).map(pWin),alive=(g.round===0?g.seeds.slice(0,g.byes):[]).concat(ws);g.round++;
    if(alive.length===1){g.champ=alive[0];const lg=last.filter(x=>x.grp===gid);if(lg.length===1)g.runner=pLose(lg[0]);return}next.push(...groupGames(L,g,gid,alive))});
  if(next.length){if(L.set.cfb&&PF.CFB)PF.CFB.nameRound(L,next);po.rounds.push(next);return}
  if(!po.final){startFinal(L,last);return}
  finishSeason(L,po.final.champ,pLose(last[last.length-1]));
}
function curRoundName(L){
  if(!L.po||!L.po.rounds.length)return 'Playoffs';const r=L.po.rounds[L.po.rounds.length-1],l=r[0].lbl;
  return r.every(g=>g.lbl===l)?l:/Championship$/.test(l)?'Conference championships':l;
}
function roundName(L){return curRoundName(L)}
function finishSeason(L,champ,runner){
  if(PF.S&&PF.S.relocEnd)PF.S.relocEnd(L);
  rec(L,champ).result='Champion';if(runner!=null)rec(L,runner).result='Runner-up';
  L.teams.forEach(t=>{const r=rec(L,t.id);if(!r.result)r.result='Missed playoffs'});
  L.hist.push({season:L.season,champ,runner,mvp:L.awards[L.season]?L.awards[L.season].mvp:null});
  teamPlayers(L,champ).forEach(p=>honor(L,p,`${L.set.stateFmt?'State ':''}Champion`));
  log(L,[],`${tname(L.teams[champ])} win the ${L.season} ${L.set.stateFmt?(L.set.div?'Division '+L.set.div+' ':'')+'state championship':L.set.cfb?'national championship':L.set.proWorld?'Paper Bowl':'title'}!`);
  L.phase='offseason';L.offStep=0;if(L.po)L.po.champ=champ;
  if(L.staff&&PF.S)PF.S.review(L);else if(PF.S&&PF.S.franchiseYearEnd)PF.S.franchiseYearEnd(L);
}

/* ---------- offseason ---------- */
function offSteps(L){
  const s=['Progression and retirements'];
  if(L.set.salary)s.push('Re-sign your players');
  if(L.level==='college'&&PF.R&&PF.R.rcOn(L))s.push('Transfer portal','Signing day');if(L.level!=='rec'||L.set.recNew!==false)s.push(L.level==='pro'?'Rookie draft':L.level==='rec'?'New players join the pool':'Incoming class');
  if(L.level==='pro'||(L.level==='rec'&&L.set.recFA!==false))s.push('Free agency');s.push('Start next season');return s;
}
function runOffStep(L){
  const step=offSteps(L)[L.offStep];
  if(step==='Progression and retirements'){if(PF.R)PF.R.preProg(L);progressAll(L);if(PF.R)PF.R.postProg(L);L.teams.forEach(t=>setMode(L,t))}
  else if(step==='Re-sign your players'){aiResign(L);aiTrades(L)}
  else if(step==='Rookie draft'){if(!L.draft){setupDraft(L,'rookie');return 'draft'}if(!L.draft.done)return 'draft';L.draft=null}
  else if(step==='New players join the pool'){for(let i=0;i<L.teams.length+2;i++)genPlayer(L,null,{age:ri(22,30)})}
  else if(step==='Transfer portal'){if(PF.R)PF.R.resolvePortal(L)}
  else if(step==='Signing day'){if(PF.R)PF.R.signingDay(L)}
  else if(step==='Incoming class')incomingClass(L);
  else if(step==='Free agency')resolveFA(L,true);
  else if(step==='Start next season'){newSeason(L);return 'season'}
  L.offStep++;if(L.level==='rec'&&L.set.recFA===false&&offSteps(L)[L.offStep]==='Start next season')releaseExpiring(L);
  if(offSteps(L)[L.offStep]==='Free agency'){releaseExpiring(L);if(!L.set.salary)aiTrades(L);if(L.level!=='rec'||L.set.newFA!==false)freshFAs(L)}return 'next';
}
function progressAll(L){L._prog=L.season;
  Object.values(L.players).forEach(p=>{
    if(p.retired)return;p.age++;const o0=p.ovr,f0=p.off,d0=p.def;
    const LV=LEVELS[L.level];let d;if(LV.years)d=(rnd(1,6)+p.pot*0.25)*4/Math.max(3,LV.years);
    else d=PF.TR?PF.TR.expDelta(p,p.age)+rnd(-1.6,1.6):(p.age<=23?rnd(1,5)+p.pot*0.2:p.age<=27?rnd(-1,3)+p.pot*0.1:p.age<=30?rnd(-2,1):p.age<=33?rnd(-4,0):rnd(-6,-1));
    if(p.off!=null){p.off=clamp(p.off+d+gauss(),0,99);p.def=clamp(p.def+d+gauss(),0,99);p.ovr=(p.off+p.def)/2}else p.ovr=clamp(p.ovr+d,0,99);
    if(L.career&&L.career.pid===p.id&&!L.career.retired&&!L.career.noTP){/* career player: growth becomes training points; decline still applies */
      if(f0!=null){p.off=f0;p.def=d0;p.ovr=o0}else p.ovr=o0;
      if(d>0)tpAdd(L,d*(p.off!=null?2:1),'off');else if(d<0){if(p.off!=null){p.off=clamp(p.off+d,0,99);p.def=clamp(p.def+d,0,99);p.ovr=(p.off+p.def)/2}else p.ovr=clamp(p.ovr+d,0,99)}}
    p.prog={s:L.season,lv:L.level,from:o0,to:p.ovr,f0,f1:p.off,d0,d1:p.def};(p.progH||(p.progH=[])).push({s:L.season,lv:L.level,from:o0,to:p.ovr});
    if(p.yr)p.yr++;
    const leave=LV.years?p.yr>yrHi(L):(L.level==='pro'?(p.age>=33&&Math.random()<(p.age-32)*0.22)||p.ovr<45&&p.age>27:(p.age>=40&&Math.random()<0.3));
    const isC=L.career&&L.career.pid===p.id;
    if(isC){if(LV.years&&p.yr>yrHi(L)){L.career.grad=true;if(p.team!=null)removeFromTeam(L,p);txp(L,p,L.level==='college'?'Finished college eligibility':'Graduated');}if(p.contract&&!p.retired){p.contract.left--;if(p.contract.left<=0)p.expiring=true;else if(p.contract.sched)p.contract.sal=p.contract.sched[p.contract.yrs-p.contract.left]}return}
    const faOut=(L.level!=='rec'||L.set.newFA!==false)&&!leave&&p.team==null&&!p.retired&&(L.level==='pro'||L.level==='rec')&&Math.random()<(p.age>=30?0.45:p.ovr<LEVELS[L.level].mean-12?0.35:0.12);
    if(faOut){p.retired=true;txp(L,p,'Retired (unsigned)');}
    if(leave){const why=LV.years&&p.yr>yrHi(L)?(L.level==='college'?'Finished college eligibility':L.level==='hs'?(L.set.squad==='jv'?'Moved up to varsity':'Graduated'):'Moved up to the next school'):'Retired';if(p.team!=null){p.lastTid=p.team;removeFromTeam(L,p)}p.retired=true;txp(L,p,why)}
    if(p.contract&&!p.retired){p.contract.left--;if(p.contract.left<=0){p.expiring=true}else if(p.contract.sched)p.contract.sal=p.contract.sched[p.contract.yrs-p.contract.left]}
  });
  L.teams.forEach(t=>fixDepth(L,t.id));
}
function freshFAs(L){const lv=LEVELS[L.level],n=Math.max(4,Math.round(L.teams.length*(lv.years?0.5:1)));
  for(let i=0;i<n;i++)genPlayer(L,null,{age:lv.years?ri(lv.age[0],lv.age[1]):L.level==='rec'?ri(22,40):ri(22,31),ovr:clamp(Math.round(LEVELS[L.level].mean-6+gauss()*9),20,92)})}
function aiResign(L){
  Object.values(L.players).filter(p=>p.expiring&&p.team!=null&&!hum(L.teams[p.team])&&!(L.career&&L.career.pid===p.id)).forEach(p=>{
    const t=L.teams[p.team],a=ask(L,p),fits=t.mode==='rebuild'?(p.age<28||a<refCap(L)*0.08):t.mode==='contend'?p.ovr>=LEVELS[L.level].mean-6:p.ovr>=LEVELS[L.level].mean-3;
    if(fits&&a<=Math.min(capRoom(L,p.team),budget(L,t))+p.contract.sal&&Math.random()<0.8){p.contract=mkContract(L,p,a,prefYears(L,p));delete p.expiring;txp(L,p,`Re-signed with ${tname(L.teams[p.team])}, ${p.contract.yrs} yrs at ${money(a)}`)}
  });
}
function releaseExpiring(L){Object.values(L.players).filter(p=>p.expiring&&p.team!=null).forEach(p=>{if(L.career&&L.career.pid===p.id&&L.level!=='pro'){p.contract.left=1;p.contract.yrs++;delete p.expiring;return}const t=L.teams[p.team];removeFromTeam(L,p);p.contract=null;delete p.expiring;txp(L,p,`Contract expired, left ${tname(t)}`)})}
function incomingClass(L){if(PF.R)PF.R.addSigned(L);
  L.teams.forEach(t=>{const n=Math.max(hum(t)?0:1,Math.min(rosterMax(L)-t.roster.length,L.set.rosterSize+benchT(L)-t.roster.length+1));for(let i=0;i<n;i++){const y0=yrLo(L),p=genPlayer(L,posPick(L),{age:(LEVELS[L.level].start||18)+y0-1,yr:y0,ovr:clamp(Math.round(classMean(L.level,y0)+(L.set.adj||0)+(t.prest||0)+gauss()*7),20,90)});addToTeam(L,p,t.id,`Joined ${tname(t)} as a ${y0===3?'junior, up from JV':'freshman'}`)}fixDepth(L,t.id)});
}
function rollover(L){
  if(!L.set.salary||!L.set.capOn)return;
  L.teams.forEach(t=>{const unspent=Math.max(0,capOf(L,t.id)-payroll(L,t.id));t.bank=(t.bank||0)+unspent;
    const yrs=Math.max(1,t.spread||(hum(t)?1:(t.mode==='rebuild'?3:1)));t.alloc=nice(t.bank/yrs);t.bank=Math.max(0,t.bank-t.alloc);
    if(hum(t)&&unspent>0)log(L,[],`${tname(t)} banked ${money(unspent)} in unused cap space. ${money(t.alloc)} is added to next season's cap.`)});
}
/* Keeping saves small. Box scores are kept for this season and last season; older ones are folded into a saved
   list of the best single-game performances (so records survive) and then dropped. Players who have left the
   league are shrunk to career totals, unless they're notable: an award or title, a record, or time on your team. */
function slim(L){
  const keep=1,seasons=Object.keys(L.archive||{}).map(Number).sort((a,b)=>b-a);
  seasons.slice(keep).forEach(se=>{const a=L.archive[se];if(!a||a.slim)return;const G=[];a.schedule.forEach(w=>w.forEach(g=>{if(g&&g.r)G.push({season:se,g,post:false})}));if(a.po)a.po.rounds.forEach(r=>r.forEach(g=>{if(g&&g.r)G.push({season:se,g,post:true})}));
    const ge=gameEntries(G),gr=L.gameRecs=L.gameRecs||{};Object.entries(ge).forEach(([k,list])=>{if(k==='pts')return;gr[k]=(gr[k]||[]).concat(list.filter(x=>x.v>0)).sort((x,y)=>y.v-x.v).slice(0,10)});
    G.forEach(({g})=>{delete g.bx});a.slim=true});
  const rec=records(L,10),star=new Set();['game','season','career'].forEach(sc=>Object.values(rec[sc]).forEach(list=>list.forEach(x=>{if(x.pid)star.add(x.pid)})));
  const mine=new Set(L.teams.filter(t=>t.ctrl).map(t=>t.id));
  Object.values(L.players).forEach(p=>{if(!p.retired||p.slim||(L.career&&L.career.pid===p.id))return;
    const big=(p.honors||[]).some(h=>/MVP|of the Year|All-/.test(h));
    const notable=big||star.has(p.id)||Object.values(p.s).some(x=>x.tm.some(t=>mine.has(t)));if(notable)return;
    const played=Object.values(p.s).some(x=>(x.reg&&x.reg.gp)||(x.post&&x.post.gp));if(!played){delete L.players[p.id];return}
    const reg=careerLine(p,false),post=careerLine(p,true),tm=[...new Set(Object.values(p.s).flatMap(x=>x.tm))],yrs=Object.keys(p.s).map(Number);
    const lean=o=>{const r={};Object.entries(o).forEach(([k,v])=>{if(v)r[k]=v});return r};
    p.ct={reg:Object.assign(blank(),lean(reg)),post:Object.assign(blank(),lean(post)),tm,from:yrs.length?Math.min(...yrs):null,to:yrs.length?Math.max(...yrs):null};p.ct.reg=lean(p.ct.reg);p.ct.post=lean(p.ct.post);
    p.s={};p.tx=(p.tx||[]).slice(-1);delete p.past;delete p.contract;delete p.expiring;delete p.born;p.slim=true});
  // ratings don't need 15 decimal places
  const r1=v=>Math.round(v*10)/10;Object.values(L.players).forEach(p=>{p.ovr=r1(p.ovr);if(p.off!=null){p.off=r1(p.off);p.def=r1(p.def)}});
}
/* Salaries on or off, any league, any time. Turning them on signs every player to a market deal; off keeps the
   contracts on file but nobody gets paid or counted. The cap is its own switch (it only matters with salaries on). */
function setSalaries(L,on){L.set.salary=!!on;if(!on)return;if(!L.set.cap)L.set.cap=LEVELS[L.level].cap||10000;
  Object.values(L.players).forEach(p=>{if(p.retired||p.contract)return;try{p.contract=mkContract(L,p,ask(L,p),p.team==null?1:prefYears(L,p))}catch(e){}})}
function newSeason(L){if(PF.Prest)PF.Prest.seasonTick(L);try{if(PF.HEALTH)PF.HEALTH.seasonTick(L);if(PF.POL)PF.POL.seasonTick(L);if(PF.DEBT){const m=PF.DEBT.seasonTick(L);if(PF.ERA&&PF.ERA.obsolete){const o=PF.ERA.obsolete(L);if(o)m.push(o)}const H=PF.HEALTH&&PF.HEALTH.st(L);if(H&&m.length){m.forEach(t=>H.log.unshift(t));H.unseen=(H.unseen||0)+m.length}}}catch(e){console.warn('health',e)}if(L.level==='college'&&!L.set.capMig){L.set.capMig=1;L.set.capOn=false}
  rollover(L);
  L.archive=L.archive||{};L.archive[L.season]={schedule:L.schedule,po:L.po?{rounds:L.po.rounds}:null};
  slim(L);
  L.season++;L.seasonNo++;L.po=null;L.draft=null;L.fa={offers:{}};L.offStep=0;
  if(PF.Crew)PF.Crew.seasonTick(L);
  L.teams.forEach(t=>{fixDepth(L,t.id)});
  /* county school leagues: 6 games below high school, 8 in high school (older saves switch over here) */
  if(L.set.stateFmt&&PF.C&&PF.C.SETUP[L.level])L.set.games=PF.C.SETUP[L.level].games;
  makeSchedule(L);L.phase='preseason';ensurePicks(L);
}

/* ---------- draft ---------- */
function ensurePicks(L){
  if(L.level!=='pro')return;L.picks=L.picks||[];
  [L.season,L.season+1].forEach(s=>{if(L.draftsDone&&L.draftsDone.includes(s))return;L.teams.forEach(t=>[1,2].forEach(r=>{if(!L.picks.some(k=>k.season===s&&k.round===r&&k.orig===t.id))L.picks.push({id:`pk${s}_${r}_${t.id}`,season:s,round:r,orig:t.id,owner:t.id})}))});
}
const pickLabel=(L,k)=>`${k.season} round ${k.round} pick${k.owner!==k.orig?` (from ${L.teams[k.orig].abbr})`:''}`;
function pickValue(L,k){const r=rec(L,k.orig),g=r.w+r.l+r.t,pc=g?pct(r):0.5;return (k.round===1?1500:450)*(0.7+(1-pc)*0.8)*(k.season>L.season?0.85:1)}
function setupDraft(L,kind){
  let pool,order,rounds;
  if(kind==='startup'){pool=Object.keys(L.players);order=shuffle(L.teams.map(t=>t.id));rounds=L.set.rosterSize+benchT(L)}
  else if(PF.R&&L.level==='pro'&&(rounds=PF.R.draftRounds(L))&&(pool=PF.R.draftPool(L,rounds))){const fin=L.standingsFinal||standings(L).map(x=>x.t.id);order=fin.slice().reverse();const ch=L.po&&L.po.champ;if(ch!=null){order=order.filter(x=>x!==ch);order.push(ch)}}
  else{pool=[];for(let i=0;i<L.teams.length*2;i++)pool.push(genPlayer(L,posPick(L),{age:ri(21,23),ovr:clamp(Math.round(LEVELS.pro.mean-6+gauss()*8),45,90),pot:ri(0,12)}).id);
    const fin=L.standingsFinal||standings(L).map(x=>x.t.id);order=fin.slice().reverse();const ch=L.po&&L.po.champ;if(ch!=null){order=order.filter(x=>x!==ch);order.push(ch)}rounds=2}
  ensurePicks(L);
  const seq=[];for(let r=0;r<rounds;r++){const o=kind==='startup'&&r%2?order.slice().reverse():order;o.forEach(t=>{const k=kind==='rookie'&&L.picks?L.picks.find(x=>x.season===L.season&&x.round===r+1&&x.orig===t):null;seq.push({tid:k?k.owner:t,orig:t,round:r+1})})}
  if(kind==='rookie'&&L.picks){L.picks=L.picks.filter(x=>x.season!==L.season);(L.draftsDone=L.draftsDone||[]).push(L.season)}
  L.draft={kind,pool,seq,cur:0,picks:[],done:false};
}
function draftPick(L,pid){
  const d=L.draft,slot=d.seq[d.cur],p=L.players[pid];if(!slot||!p)return;
  d.pool=d.pool.filter(x=>x!==pid);d.picks.push({tid:slot.tid,orig:slot.orig,pid,round:slot.round,no:d.cur+1});
  addToTeam(L,p,slot.tid,`Drafted by ${tname(L.teams[slot.tid])} (round ${slot.round}, pick ${d.cur+1}${d.kind==='startup'?', startup draft':''})`);
  if(L.set.salary){if(hum(L.teams[slot.tid]))p.unsigned=true;else p.contract=mkContract(L,p,Math.min(nice(ask(L,p)*0.8),Math.max(nice(ask(L,p)*0.3),capRoom(L,slot.tid))),ri(2,4))}
  d.cur++;if(d.cur>=d.seq.length||!d.pool.length){d.done=true;if(PF.R)PF.R.afterDraft(L);L.teams.forEach(t=>autoDepth(L,t.id));if(d.kind==='startup'){d.pool.forEach(id=>{});L.draft=null}}
}
function aiPickFor(L,tid){
  const R=L.set.rosterSize,have=teamPlayers(L,tid).map(p=>p.pos),need=DEFPOS[R].slice().concat(L.set.sepD?defOrder(DEFD[R]):[]);have.forEach(pos=>{const i=need.indexOf(pos);if(i>=0)need.splice(i,1)});
  if(PF.R){const bp=PF.R.aiPick(L,tid,L.draft.pool);if(bp)return bp}
  const nz=p=>p.aiN??(p.aiN=(Math.random()+Math.random()+Math.random()-1.5)*4);
  const pool=L.draft.pool.map(id=>L.players[id]).sort((a,b)=>(b.ovr+b.pot*0.3+nz(b)+(need.includes(b.pos)?6:0))-(a.ovr+a.pot*0.3+nz(a)+(need.includes(a.pos)?6:0)));return pool[0]&&pool[0].id;
}
function draftUntilHuman(L){const d=L.draft;while(d&&!d.done&&d.seq[d.cur]&&!hum(L.teams[d.seq[d.cur].tid])){draftPick(L,aiPickFor(L,d.seq[d.cur].tid));if(!L.draft)break}}

/* ---------- free agency ---------- */
function offerFA(L,pid,tid,sal,yrs,shape){
  const p=L.players[pid];if(!L.set.salary){addToTeam(L,p,tid,`Signed by ${tname(L.teams[tid])} as a free agent`);fixDepth(L,tid);return{ok:true,msg:`${p.name} joins ${tname(L.teams[tid])}.`}}
  if(shapeSched(sal,yrs,shape)[0]>capRoom(L,tid))return{ok:false,msg:'Not enough cap room for that offer.'};
  (L.fa.offers[pid]=L.fa.offers[pid]||[]).push({tid,sal,yrs,shape});
  return{ok:true,msg:`Offer sent. ${p.name} will decide when free agency runs.`};
}
function signNowFA(L,pid,tid,sal,yrs,shape){ // in-season signing at his ask
  const p=L.players[pid];const r=negotiate(L,p,tid,sal,yrs,shape);if(r.ok){addToTeam(L,p,tid,null);fixDepth(L,tid)}return r;
}
function resolveFA(L,ai){
  const fas=freeAgents(L);
  if(ai)L.teams.filter(t=>!hum(t)).forEach(t=>{let room=Math.min(capRoom(L,t.id),budget(L,t));const target=L.set.rosterSize+benchT(L),want=Math.max(0,Math.min(rosterMax(L),target)-t.roster.length);let made=0;
    const side=p=>{if(!L.set.sepD)return 0;const n=teamPlayers(L,t.id).filter(x=>isD(x)===isD(p)).length;return n<L.set.rosterSize+benchT(L)?8:-40};
    const score=p=>side(p)+(t.mode==='rebuild'?p.ovr+p.pot*0.8-(p.age-24)*2:t.mode==='contend'?p.ovr*1.2:p.ovr+p.pot*0.3);
    fas.slice().sort((a,b)=>score(b)-score(a)).slice(0,want+4).forEach(p=>{if(made>=want+1)return;const a=ask(L,p),slot=room/Math.max(1,want-made),o=nice(t.mode==='rebuild'?a*rnd(0.95,1.05):clamp(slot*rnd(0.75,1),a*rnd(0.95,1.1),a*(t.mode==='contend'?1.7:1.4)));
      if(o<=room&&Math.random()<0.75){(L.fa.offers[p.id]=L.fa.offers[p.id]||[]).push({tid:t.id,sal:o,yrs:t.mode==='rebuild'?Math.min(2,prefYears(L,p)):prefYears(L,p)});room-=o;made++}})});
  const signed=[];
  Object.entries(L.fa.offers).forEach(([pid,offs])=>{const p=L.players[pid];if(!p||p.team!=null)return;const a=ask(L,p),pref=prefYears(L,p);
    const ok=offs.filter(o=>o.sal>=a*0.95&&o.sal<=capRoom(L,o.tid)&&L.teams[o.tid].roster.length<rosterMax(L)).map(o=>({o,v:o.sal*(1+0.03*Math.min(o.yrs,pref))*(1+0.15*pct(rec(L,o.tid,L.season)))*rnd(0.97,1.03)})).sort((x,y)=>y.v-x.v);
    if(ok.length){const o=ok[0].o,bids=offs.length;p.contract=mkContract(L,p,o.sal,o.yrs,o.shape);addToTeam(L,p,o.tid,`Signed with ${tname(L.teams[o.tid])} in free agency: ${o.yrs} yrs, ${money(o.sal)}/yr${bids>1?` (${bids} teams bid)`:''}`);fixDepth(L,o.tid);signed.push(p)}});
  L.fa.offers={};return signed;
}

/* ---------- trades ---------- */
function tradeValue(L,p,mode){let v=Math.pow(Math.max(1,p.ovr-35),2)*(p.age<26?(mode==='rebuild'?1.4:1.15):p.age>29?(mode==='rebuild'?0.5:mode==='contend'?0.95:0.75):1);if(mode==='rebuild'&&L.set.salary&&p.contract&&p.contract.sal>refCap(L)*0.12)v*=0.7;if(L.set.salary&&p.contract)v*=clamp(1.3-p.contract.sal/(ask(L,p)||1)*0.3,0.6,1.3);return v}
function evalTrade(L,ta,ga,tb,gb,pa=[],pb=[]){
  const md=L.teams[tb].mode,sum=ids=>ids.reduce((a,id)=>a+tradeValue(L,L.players[id],md),0),ps=ids=>ids.reduce((a,id)=>{const k=(L.picks||[]).find(x=>x.id===id);return a+(k?pickValue(L,k)*(md==='rebuild'?1.4:md==='contend'?0.8:1):0)},0);
  const R=L.set.rosterSize,ra=L.teams[ta].roster.length-ga.length+gb.length,rb=L.teams[tb].roster.length-gb.length+ga.length;
  if(ra<R||rb<R)return{ok:false,msg:`Both teams need at least ${R} players after the trade.`};
  if(L.set.salary&&L.set.capOn){const pay=ids=>ids.reduce((a,id)=>a+(L.players[id].contract?L.players[id].contract.sal:0),0);
    if(payroll(L,ta)-pay(ga)+pay(gb)>capOf(L,ta)||payroll(L,tb)-pay(gb)+pay(ga)>capOf(L,tb))return{ok:false,msg:'That trade breaks the salary cap.'}}
  if(hum(L.teams[tb]))return{ok:true,msg:'Both teams are yours, so the trade goes through.'};
  const give=sum(ga)+ps(pa),get=sum(gb)+ps(pb);
  return give>=get*1.05?{ok:true,msg:`${tname(L.teams[tb])} accept the trade.`}:{ok:false,msg:`${tname(L.teams[tb])} turn it down. They want more value back.`};
}
/* Offseason AI-to-AI deals: rebuilding teams move big veteran contracts to contenders with room. */
function aiTrades(L){
  const R=L.set.rosterSize;
  L.teams.filter(t=>!hum(t)&&t.mode==='rebuild').forEach(t=>{
    if(Math.random()>0.55)return;
    const vet=teamPlayers(L,t.id).filter(p=>p.age>=28&&(!L.set.salary||(p.contract&&p.contract.sal>0))).sort((a,b)=>(b.contract?b.contract.sal:b.ovr)-(a.contract?a.contract.sal:a.ovr))[0];
    if(!vet||t.roster.length<=R)return;
    const buyers=shuffle(L.teams.filter(b=>!hum(b)&&b.id!==t.id&&b.mode==='contend'));
    for(const b of buyers){
      const young=teamPlayers(L,b.id).filter(p=>p.age<=25&&p.ovr<vet.ovr).sort((x,y)=>(x.contract?x.contract.sal:0)-(y.contract?y.contract.sal:0))[0];
      const pick2=L.level==='pro'&&(L.picks||[]).find(k=>k.owner===b.id&&k.round===2);
      const give=young?[young.id]:[];if(!young&&!pick2)continue;
      const salIn=vet.contract?vet.contract.sal:0,salOut=young&&young.contract?young.contract.sal:0;
      if(L.set.salary&&L.set.capOn&&payroll(L,b.id)-salOut+salIn>capOf(L,b.id))continue;
      doTrade(L,t.id,[vet.id],b.id,give,[],young?[]:[pick2.id]);break;
    }
  });
}
function doTrade(L,ta,ga,tb,gb,pa=[],pb=[]){
  const A=L.teams[ta],B=L.teams[tb],pk=id=>(L.picks||[]).find(x=>x.id===id);
  const nm=(ids,pks)=>ids.map(id=>L.players[id].name).concat(pks.map(id=>pickLabel(L,pk(id)))).join(', ')||'nothing';
  const sendA=nm(ga,pa),sendB=nm(gb,pb);
  {const tinfo=t=>({name:tname(t),color:t.color,abbr:t.abbr}),sc=(id,from,to,mine)=>{const p=L.players[id];pushScene(L,{k:'traded',pid:id,name:p.name,pos:p.pos,age:p.age,from:tinfo(from),to:tinfo(to),mine})};
    if(L.career){const id=L.career.pid;if(ga.includes(id))sc(id,A,B,true);else if(gb.includes(id))sc(id,B,A,true)}
    else{const best=ids=>ids.map(id=>L.players[id]).sort((x,y)=>y.ovr-x.ovr)[0];if(hum(A)&&ga.length)sc(best(ga).id,A,B,false);else if(hum(B)&&gb.length)sc(best(gb).id,B,A,false)}}
  ga.forEach(id=>addToTeam(L,L.players[id],tb,`Traded from ${tname(A)} to ${tname(B)} for ${sendB}`));
  gb.forEach(id=>addToTeam(L,L.players[id],ta,`Traded from ${tname(B)} to ${tname(A)} for ${sendA}`));
  pa.forEach(id=>pk(id).owner=tb);pb.forEach(id=>pk(id).owner=ta);
  fixDepth(L,ta);fixDepth(L,tb);log(L,ga.concat(gb),`Trade: ${tname(A)} send ${sendA} to ${tname(B)} for ${sendB}.`);
}

/* ---------- records ---------- */
function allGames(L){
  const out=[],add=(season,g,post)=>{if(g&&g.r)out.push({season,g,post})};
  Object.entries(L.archive||{}).forEach(([s,a])=>{a.schedule.forEach(w=>w.forEach(g=>add(+s,g,false)));if(a.po)a.po.rounds.forEach(r=>r.forEach(g=>add(+s,g,true)))});
  L.schedule.forEach(w=>w.forEach(g=>add(L.season,g,false)));if(L.po)L.po.rounds.forEach(r=>r.forEach(g=>add(L.season,g,true)));
  return out;
}
function gameEntries(G){const game={pts:[],py:[],ry:[],rcy:[],td:[],dint:[],frec:[],sk:[]};
  G.forEach(({season,g,post})=>{
    game.pts.push({v:g.r.s[0],tid:g.h,opp:g.a,season,post},{v:g.r.s[1],tid:g.a,opp:g.h,season,post});
    Object.entries(g.bx||{}).forEach(([pid,b])=>{const opp=b.t===g.h?g.a:b.t===g.a?g.h:null,base={pid,tid:b.t,opp,season,post};
      game.py.push({...base,v:b.py||0});game.ry.push({...base,v:b.ry||0});game.rcy.push({...base,v:b.rcy||0});game.td.push({...base,v:(b.rtd||0)+(b.rctd||0)});game.dint.push({...base,v:b.dint||0});game.frec.push({...base,v:b.frec||0});game.sk.push({...base,v:b.sk||0})})});
  return game}
function records(L,n=5){
  const top=(arr)=>arr.filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,n);
  const game=gameEntries(allGames(L));Object.entries(L.gameRecs||{}).forEach(([k,list])=>{if(game[k])game[k].push(...list)});
  const season={pts:[],py:[],ry:[],rcy:[],td:[],dint:[],frec:[]},career={pts:[],py:[],ry:[],rcy:[],td:[],dint:[],frec:[]};
  L.teams.forEach(t=>{let tot=0;Object.entries(t.rec).forEach(([s,r])=>{season.pts.push({v:r.pf,tid:t.id,season:+s});tot+=r.pf});career.pts.push({v:tot,tid:t.id})});
  Object.values(L.players).forEach(p=>{Object.entries(p.s).forEach(([s,x])=>{const r=x.reg,tid=x.tm[x.tm.length-1];
      season.py.push({v:r.py,pid:p.id,tid,season:+s});season.ry.push({v:r.ry,pid:p.id,tid,season:+s});season.rcy.push({v:r.rcy,pid:p.id,tid,season:+s});season.td.push({v:r.rtd+r.rctd,pid:p.id,tid,season:+s});season.dint.push({v:r.dint||0,pid:p.id,tid,season:+s});season.frec.push({v:r.frec||0,pid:p.id,tid,season:+s})});
    const c=careerLine(p,false);career.py.push({v:c.py,pid:p.id});career.ry.push({v:c.ry,pid:p.id});career.rcy.push({v:c.rcy,pid:p.id});career.td.push({v:c.rtd+c.rctd,pid:p.id});career.dint.push({v:c.dint||0,pid:p.id});career.frec.push({v:c.frec||0,pid:p.id})});
  const f=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,top(v)]));
  return{game:f(game),season:f(season),career:f(career)};
}

/* ---------- logs ---------- */
function txp(L,p,text){p.tx.push({season:L.season,text});log(L,[p.id],`${p.name}: ${text}`)}
function log(L,pids,text){L.tx.push({season:L.season,phase:L.phase,text,pids});if(L.tx.length>3000)L.tx.splice(0,L.tx.length-3000)}

function tpSpend(L,side,n){const c=L.career,p=c&&L.players[c.pid];if(!p||c.retired)return{ok:false,msg:'No player.'};const have=Math.floor(c.tp||0);n=Math.min(n,have);
  const room=side==='def'?99-(p.def??99):side==='off'?99-(p.off??99):99-p.ovr;n=Math.min(n,Math.floor(room));if(n<=0)return{ok:false,msg:have<1?'No training points to spend yet.':'That rating is maxed out.'};
  if(p.off!=null&&(side==='off'||side==='def')){p[side]=clamp(p[side]+n,0,99);p.ovr=(p.off+p.def)/2}else p.ovr=clamp(p.ovr+n,0,99);c.tp-=n;
  (c.tpUsed=c.tpUsed||{})[side]=((c.tpUsed||{})[side]||0)+n;return{ok:true,msg:`+${n} ${side==='def'?'defense':side==='off'?'offense':'overall'}.`}}
PF.L={rivalsSet,isRivalG,tpSpend,tpAdd,isFemName,pName,staffName,randNameF,setSalaries,homeOf,yrLo,yrHi,lvLabel,SQUAD_LAB,awardRace,statLine,fpts,kpts,dsc,fixAges,uniCarry,uniRestore,fidOf,uniSync,uniSeason,uniTick,switchSide,isFNL,fmtTime,byePlan,byeCount,lifeStage,pushScene,forceIn,favOf,favorQuit,bioOf,gameDate,weekDate,curDate,fmtDate,seasonStart,ensureNews,isOut,newsKey,fgB,isK,salIn,shapeSched,DPOS,isD,DEFD,persOf,dpersOf,offOrder,defOrder,posPick,_mkGroup:mkGroup,_groupGames:groupGames,divLabel:L=>L.set&&L.set.div?`Division ${L.set.div}`:'',NICKS,shuffle,abbrOf,hum,playsOwn,randName,classMean,dsp,undsp,isMine,careerTid,dpts,split,syncOvr,benchT,rosterMax,capOf,setMode,aiTrades,freshFAs,rollover,LEVELS,DEFPOS,POS,STATK,COLORS,blank,money,nice,clamp,randTeams,genPlayer,newLeague,assignConf,confName,divName,tname,teamPlayers,addToTeam,removeFromTeam,autoDepth,fixDepth,gameTeam,payroll,capRoom,
  ask,prefYears,negotiate,makeSchedule,rec,pct,standings,seasonLine,careerLine,fpts,simGame,currentGames,applyResult,simGameRef,needsPlay,advanceIfDone,startSeason,freeAgents,computeAwards,honor,lvLab,kpts,coachName,
  roundName,curRoundName,allGames,records,ensurePicks,pickLabel,pickValue,offSteps,runOffStep,setupDraft,draftPick,aiPickFor,draftUntilHuman,offerFA,signNowFA,resolveFA,evalTrade,doTrade,txp,log,mkContract};
})();
