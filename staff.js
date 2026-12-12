/* Staff careers: coach, general manager or owner. Built on the franchise engine. Your team is a controlled team,
   with two flags on it: t.auto means the computer front office runs the roster, t.sim means its games are simmed.
     coach  plays the games and sets the depth chart; the front office handles the roster. Any level, Pre-K to the pros.
     gm     runs the roster (trades, signings, draft). College or pro.
     owner  everything a GM does, plus the money: tickets, TV, payroll, stadium seats and team facilities. Pro only. */
(function(){
const PF=window.PF,LG=PF.L,C=PF.C;
const LADDER=['prek','k2','e35','ms','hs','college','pro'];
const ROLES={coach:{label:'Head coach',levels:LADDER},gm:{label:'General manager',levels:LADDER},owner:{label:'Owner',levels:LADDER}};
const PAY={coach:{prek:0,k2:0,e35:0,ms:3500,hs:9000,college:900000,pro:7000000},gm:{prek:35000,k2:40000,e35:45000,ms:60000,hs:85000,college:450000,pro:4500000}};
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* The coaching ladder. Every school level has Division 2 then Division 1; a coach climbs one rung at a time. */
const STEPS=[['prek',2],['prek',1],['k2',2],['k2',1],['e35',2],['e35',1],['ms',2],['ms',1],['hs',2],['hs',1],['college',0],['pro',0]];
const NEED=[0,36,40,44,46,50,52,56,58,62,66,74];
const SCH=['prek','k2','e35','ms','hs'];
const divOf=L=>L.set&&L.set.div||0;
function stepOf(level,div){level=level==='elem'?'e35':level;const i=STEPS.findIndex(([l,d])=>l===level&&(d===div||d===0||!div&&d===1));return i<0?0:i}
const stepLab=(l,d,sq)=>(LG.LEVELS[l]?LG.lvLabel(l,sq):l)+(d?` · Division ${d}`:'');
/* a school job somewhere new: a real town in your county (Division 1 or 2 list), or a made-up school without one */
/* your own school at another level or job: the same town (and mascot) as the team you're with now */
function homeSchool(L,level){const s=L.staff,t=L.teams[s.tid]||{},town=t.town||(s.home&&s.home.town);if(!town||!C.SUF[level])return null;return{city:`${town} ${C.SUF[level]}`,nick:t.nick||'Panthers',town,home:true}}
function realSchool(home,level,dv){if(C.realHome(home)){const ts=C.divTowns(home,dv||1).filter(x=>!/\b(University|College|SUNY|Campus|Base|Academy)\b/.test(x.town));if(ts.length){const x=ts[ri(0,ts.length-1)],nk=LG.NICKS[ri(0,LG.NICKS.length-1)];return{city:`${x.town} ${C.SUF[level]}`,nick:nk,town:x.town}}}return C.schoolNames(level,1)[0]}
/* Coaching jobs. Head coaches play the games and set the depth chart. Offensive coordinators play the games too
   (in paper football every snap is offense). Defensive coordinators pick a weekly defensive game plan; their games sim. */
const JOBS={HC:'Head coach',OC:'Offensive coordinator',DC:'Defensive coordinator',ST:'Special teams coordinator'};
/* Special teams coordinators pick a weekly focus; their games sim. They're judged on field goals, kickoffs and punts. */
const STPLANS={balanced:{n:'Balanced',d:'A small edge on every kick.'},fg:{n:'Field goal reps',d:'Extra work for the kicker. More field goals go through, especially long ones.'},
  pin:{n:'Pin them deep',d:'Kickoffs and punts that land deeper and pin the other team back.'}};
const jobOf=s=>s&&s.role==='coach'?(s.job||'HC'):null;
/* Defensive and special teams coordinators sim their games by default, but can play them too (s.cPlay). */
const isCoord=s=>['DC','ST'].includes(jobOf(s));
/* Below college the GM is the school's athletic director and the owner is the school president. */
const curLv=s=>s&&s.path&&s.path.length?s.path[s.path.length-1].level:null;
const schBoss=s=>!!s&&s.role!=='coach'&&['prek','k2','e35','elem','ms','hs'].includes(curLv(s));
const titleOf=s=>s.role==='coach'?JOBS[jobOf(s)]:s.pres?'University president':schBoss(s)?(s.role==='gm'?'Athletic director':'School president'):ROLES[s.role].label;
const COORD_LV=['prek','k2','e35','ms','hs','college','pro'];
const PLANS={balanced:{n:'Balanced',d:'Solid all-around. A small, steady edge.'},blitz:{n:'Blitz',d:'Big swings: often smothers the offense, sometimes gets burned.'},
  prevent:{n:'Prevent',d:'Keeps everything in front. Best against strong offenses.'},man:{n:'Man coverage',d:'Lock them up. Best against weaker offenses.'}};
const lvlOf=l=>l==='elem'?'e35':l,idx=l=>LADDER.indexOf(lvlOf(l)),lab=l=>LG.LEVELS[l]?LG.LEVELS[l].label:l;

/* Facilities an owner can build. b = how many rating points every player gains in games. */
const AMEN=[
  {k:'training',n:'Training room renovation',d:'Treatment tables, a rehab pool and recovery tech.',cost:40e6,up:2e6,b:2},
  {k:'food',n:'Team chef and better food',d:'Nutritionist-planned meals at the facility every day.',cost:8e6,up:5e6,b:2},
  {k:'locker',n:'Locker room upgrade',d:'Bigger lockers, a players\' lounge and a gaming area.',cost:25e6,up:1e6,b:1},
  {k:'plunge',n:'Cold plunge pools',d:'Ice baths that cut soreness after games.',cost:3e6,up:0.3e6,b:1},
  {k:'hottub',n:'Hot tubs',d:'Loosen up before practice.',cost:2.5e6,up:0.3e6,b:1},
  {k:'sauna',n:'Sauna',d:'Recovery and a place to unwind.',cost:2e6,up:0.25e6,b:1},
  {k:'showers',n:'Shower upgrade',d:'Private stalls and real water pressure.',cost:6e6,up:0.4e6,b:1}
];
const SEAT_STEP=5000,SEAT_COST=45e6,SEAT_MAX=100000,TV=180e6,OPS=30e6,PRICE=[40,400];
/* Every level has its own facilities and money. Pro and college get the full pro-style list (college at about a third
   of the price); high school gets a weight room and team meals; middle school gets new pads; the little kids get a
   playground and a snack shack; rec leagues get a grill and field lights. emo = a picture for items with no room art. */
const sc=(a,m)=>a.map(x=>({...x,cost:Math.round(x.cost*m),up:Math.round(x.up*m)}));
const AMEN_T={pro:AMEN,college:sc(AMEN,0.35).map(x=>x.k==='food'?{...x,n:'Training table dining hall',d:'Chef-made meals for the team every day.'}:x),
  hs:[{k:'training',n:'Weight room',d:'Racks, dumbbells and a turf strip for lifting before school.',cost:250e3,up:15e3,b:2},{k:'locker',n:'Locker room makeover',d:'New lockers, a logo on the floor and a speaker system.',cost:120e3,up:6e3,b:1},
    {k:'food',n:'Team meals',d:'Pasta night before every game, paid for by the booster club.',cost:40e3,up:25e3,b:1},{k:'plunge',n:'Ice tubs',d:'Stock tanks full of ice for after practice.',cost:8e3,up:2e3,b:1},
    {k:'showers',n:'Shower upgrade',d:'Hot water that actually stays hot.',cost:60e3,up:3e3,b:1},{k:'film',n:'Film room',d:'A projector and two old couches for watching game film.',cost:30e3,up:2e3,b:1,emo:'🎬'}],
  ms:[{k:'gear',n:'New pads and helmets',d:'Gear that fits and doesn\'t smell like 1998.',cost:25e3,up:5e3,b:2,emo:'🪖'},{k:'locker',n:'Locker room paint job',d:'Fresh paint, new benches and hooks that hold.',cost:15e3,up:1e3,b:1},
    {k:'water',n:'Water station',d:'Coolers and cups on the sideline.',cost:3e3,up:1e3,b:1,emo:'💧'},{k:'showers',n:'Shower fix-up',d:'At least two of them work now.',cost:12e3,up:1e3,b:1},{k:'field',n:'Fresh field paint',d:'Real lines and painted end zones.',cost:5e3,up:2e3,b:1,emo:'🏈'}],
  kid:[{k:'playground',n:'Playground',d:'Swings and a slide for before and after games.',cost:20e3,up:1e3,b:1,emo:'🛝'},{k:'snack',n:'Snack shack',d:'Orange slices, juice boxes and goldfish crackers.',cost:4e3,up:2e3,b:1,emo:'🧃'},
    {k:'tent',n:'Shade tent',d:'Keeps the little ones cool on hot Saturdays.',cost:1500,up:200,b:1,emo:'⛱️'},{k:'bounce',n:'Bounce house',d:'Every team party ends here.',cost:3e3,up:500,b:1,emo:'🏰'},
    {k:'gear',n:'Kid-size gear',d:'Flags, belts and cleats that actually fit.',cost:2500,up:800,b:1,emo:'👟'},{k:'potty',n:'Real bathrooms',d:'No more porta-potties. Parents rejoice.',cost:15e3,up:1e3,b:1,emo:'🚻'}],
  rec:[{k:'locker',n:'Locker room',d:'A real place to change instead of the parking lot.',cost:20e3,up:2e3,b:1},{k:'grill',n:'Grill and coolers',d:'Postgame burgers and cold drinks.',cost:3e3,up:1500,b:1,emo:'🍔'},
    {k:'hottub',n:'Hot tub',d:'Those 40-year-old hamstrings thank you.',cost:8e3,up:1e3,b:1},{k:'showers',n:'Showers',d:'So nobody drives home sweaty.',cost:10e3,up:1e3,b:1},{k:'lights',n:'Field lights',d:'Night games after work.',cost:25e3,up:3e3,b:1,emo:'💡'}]};
const ECON={
  pro:{cash:120e6,seats:65000,step:5000,seatCost:45e6,max:100000,price:150,pr:[40,400],ops:30e6,merch:2.5e6,suites:{step:10,cost:30e6,rent:350000,max:150},roof:{dome:450e6,retract:650e6,ev:[20e6,30e6]},host:{n:'Paper Bowl',pay:75e6,fee:5e6}},
  college:{cash:30e6,seats:45000,step:5000,seatCost:18e6,max:110000,price:60,pr:[10,250],tv:25e6,ops:8e6,merch:0.8e6,suites:{step:10,cost:10e6,rent:90000,max:100},roof:{dome:220e6,retract:320e6,ev:[6e6,9e6]},host:{n:'national championship',pay:20e6,fee:1e6}},
  hs:{cash:120e3,seats:2500,step:500,seatCost:150e3,max:12000,price:8,pr:[2,25],tv:0,ops:70e3,merch:0,budget:60e3,boosters:50e3},
  ms:{cash:30e3,seats:600,step:200,seatCost:30e3,max:3000,price:4,pr:[0,12],tv:0,ops:16e3,merch:0,budget:14e3,boosters:10e3},
  kid:{cash:8e3,seats:150,step:50,seatCost:4e3,max:800,price:2,pr:[0,10],tv:0,ops:5e3,merch:0,budget:4e3,boosters:3e3},
  rec:{cash:15e3,seats:200,step:100,seatCost:8e3,max:1500,price:5,pr:[0,20],tv:0,ops:6e3,merch:300}};
/* Concessions. Each fan at a home game buys some of each item; the share who buy drops as you raise a price above
   the normal price for that level, and rises a little when you go cheap. Food costs about 40% of the price, so the
   books show what you keep. Way overpriced food also annoys the fans a little each home game. */
const CONC=[{k:'hotdog',n:'Hot dog',emo:'🌭',buy:0.38},{k:'burger',n:'Hamburger',emo:'🍔',buy:0.22},{k:'fries',n:'Fries',emo:'🍟',buy:0.3},
  {k:'nachos',n:'Nachos',emo:'🧀',buy:0.16},{k:'pretzel',n:'Soft pretzel',emo:'🥨',buy:0.14},{k:'popcorn',n:'Popcorn',emo:'🍿',buy:0.2},{k:'soda',n:'Soda',emo:'🥤',buy:0.5}];
const CONC_P={pro:{hotdog:9,burger:15,fries:8,nachos:12,pretzel:8,popcorn:8,soda:7},college:{hotdog:6,burger:10,fries:5,nachos:8,pretzel:5,popcorn:5,soda:5},
  hs:{hotdog:3,burger:5,fries:3,nachos:4,pretzel:3,popcorn:2,soda:2},ms:{hotdog:2,burger:4,fries:2,nachos:3,pretzel:2,popcorn:1,soda:1},
  kid:{hotdog:1.5,burger:3,fries:1.5,nachos:2,pretzel:1.5,popcorn:1,soda:1},rec:{hotdog:2,burger:5,fries:2,nachos:3,pretzel:2,popcorn:1.5,soda:1.5}};
const CONC_COST=0.4;
const concBase=f=>CONC_P[(f&&f.tier)||'pro']||CONC_P.pro;
function concOf(f){const B=concBase(f);f.conc=f.conc||{};CONC.forEach(c=>{if(f.conc[c.k]==null)f.conc[c.k]=B[c.k]});return f.conc}
const concStep=b=>b>=5?1:0.5;
const concRange=b=>[Math.max(0.5,Math.round(b*0.5*2)/2),Math.round(b*3*2)/2];
/* Share of fans who buy an item at price p when the normal price is b. */
const concRate=(c,p,b)=>c.buy*clamp(Math.exp(-0.9*(p/b-1)),0.03,1.6); // money peaks a little above normal price
/* Money kept per fan in the seats, and how overpriced the menu is overall (1 = normal). */
function concPerFan(f){const B=concBase(f),P=concOf(f);return CONC.reduce((a,c)=>a+concRate(c,P[c.k],B[c.k])*P[c.k]*(1-CONC_COST),0)}
function concMarkup(f){const B=concBase(f),P=concOf(f),w=CONC.reduce((a,c)=>a+c.buy,0);return CONC.reduce((a,c)=>a+c.buy*P[c.k]/B[c.k],0)/w}
function setConc(L,k,d){const c=ctx(L);if(!c)return;const f=c.f,B=concBase(f),P=concOf(f);if(B[k]==null)return;const r=concRange(B[k]);
  P[k]=clamp(Math.round((P[k]+Math.sign(d)*concStep(B[k]))*2)/2,r[0],r[1])}
const tierOf=lv=>lv==='pro'||lv==='college'||lv==='hs'||lv==='ms'||lv==='rec'?lv:'kid';
const amenOf=f=>AMEN_T[(f&&f.tier)||'pro'],econOf=f=>ECON[(f&&f.tier)||'pro'];
/* Condition 0-100 of each area. Old facilities start worn and fall apart fast; new ones last longer.
   Under 40% an area costs your players a point in games (2 for the big ones under 20%). */
function conds(f){f.cond=f.cond||{};amenOf(f).forEach(a=>{if(f.cond[a.k]==null)f.cond[a.k]=f.built[a.k]?100:ri(48,74)});return f.cond}
const penOf=(a,c)=>c<20&&a.b===2?2:c<40?1:0;
const effOf=(f,a)=>(f.built[a.k]?a.b:0)-penOf(a,Math.round(conds(f)[a.k]));
const boostOf=f=>f?clamp(amenOf(f).reduce((a,x)=>a+effOf(f,x),0),-6,9):0;
const condLabel=c=>c>=85?'Like new':c>=65?'Good':c>=40?'Worn':c>=20?'Falling apart':'Condemned';
function repairCost(f,a){const c=conds(f)[a.k],to=f.built[a.k]?100:75;return c>=to-1?0:Math.max(Math.min(250e3,a.cost*0.05),Math.round((to-c)/100*a.cost*(f.built[a.k]?0.25:0.18)/(a.cost>2e6?1e4:10))*(a.cost>2e6?1e4:10))}
function repair(L,k){const c=ctx(L);if(!c)return{ok:false};const f=c.f,a=amenOf(f).find(x=>x.k===k);if(!a)return{ok:false};const cost=repairCost(f,a);
  if(!cost)return{ok:false,msg:f.built[a.k]?'Already in great shape.':'That\'s as good as the old one gets. Build the upgrade to do better.'};
  if(f.cash<cost)return{ok:false,msg:`Not enough cash. Repairs cost ${LG.money(cost)}.`};
  f.cash-=cost;ledger(L,f).repairs=(ledger(L,f).repairs||0)+cost;conds(f)[k]=f.built[k]?100:75;L.teams[c.tid].boost=boostOf(f);
  return{ok:true,msg:`${a.n.replace(/ (renovation|upgrade)$/,'')} fixed up for ${LG.money(cost)}.`}}
const upkeep=f=>amenOf(f).reduce((a,x)=>a+(f.built[x.k]?x.up:0),0);

/* ---------- team travel ----------
   How the team gets to away games. Better travel means better rest: +1 for every player in away games; poor travel
   is -1; normal is no change. Pro and college trips are long, so buses and trains that are fine for a high school
   ride across the county leave pro players stiff. The team bus and team plane are bought once, then each trip only
   costs fuel and crew. Each trip is paid after the game; if the money isn't there, the team drops to the cheapest
   way you have. School buses are for Pre-K through high school. */
const TRAVEL=[
  {k:'carpool',n:'Parent carpool',emo:'🚗',d:'Parents drive the kids. Almost free, but kids show up squished and late, and parents get tired of driving.',rest:[-1,-1]},
  {k:'rbus',n:'Regular bus',emo:'🚌',d:'Public bus. Cramped seats, lots of stops.',rest:[-1,-1]},
  {k:'sbus',n:'School bus',emo:'🚸',d:'The big yellow bus. No air conditioning.',rest:[0,-1],sch:1},
  {k:'tvan',n:'Team vans',emo:'🚐',d:'A few 15-passenger vans with the team logo. Buy them once, then just pay for gas.',rest:[0,0],buy:1,pl:1},
  {k:'cbus',n:'Chartered bus',emo:'🚍',d:'Reclining seats, Wi-Fi and a bathroom.',rest:[1,-1]},
  {k:'tbus',n:'Team bus',emo:'🚎',d:'Your own bus in team colors. Buy it once, then just pay for gas.',rest:[1,-1],buy:1},
  {k:'slbus',n:'Sleeper bus',emo:'🛏️',d:'Bunks for every player. Leave the night before and sleep the whole way.',rest:[0,0]},
  {k:'rtrain',n:'Regular train',emo:'🚆',d:'Coach seats on the regular train.',rest:[0,-1]},
  {k:'ctrain',n:'Chartered train',emo:'🚄',d:'Your own cars with sleeper cabins.',rest:[1,0]},
  {k:'rplane',n:'Regular plane tickets',emo:'🎫',d:'Commercial flights. Airport lines and middle seats.',rest:[0,0]},
  {k:'cplane',n:'Chartered plane',emo:'🛩️',d:'A private charter. Straight to the tarmac, lie-flat seats.',rest:[1,1]},
  {k:'tplane',n:'Team plane',emo:'✈️',d:'Your own jet in team colors. Buy it once, then pay for fuel and crew.',rest:[1,1],buy:1}];
/* cost per away trip, and the price to buy the team bus and team plane, by level */
const TRIP={pro:{slbus:60e3,rbus:6e3,cbus:25e3,tbus:5e3,rtrain:40e3,ctrain:120e3,rplane:90e3,cplane:400e3,tplane:80e3},
  college:{slbus:30e3,rbus:3e3,cbus:12e3,tbus:3e3,rtrain:20e3,ctrain:60e3,rplane:50e3,cplane:200e3,tplane:45e3},
  hs:{tvan:100,rbus:150,sbus:300,cbus:1200,tbus:200,rtrain:600,ctrain:4e3,rplane:9e3,cplane:45e3,tplane:8e3},
  ms:{carpool:30,tvan:80,rbus:100,sbus:200,cbus:800,tbus:150,rtrain:400,ctrain:3e3,rplane:6e3,cplane:35e3,tplane:6e3},
  kid:{carpool:20,tvan:60,rbus:60,sbus:120,cbus:500,tbus:100,rtrain:250,ctrain:2e3,rplane:4e3,cplane:25e3,tplane:4e3},
  rec:{carpool:25,tvan:80,rbus:80,cbus:600,tbus:120,rtrain:300,ctrain:2500,rplane:5e3,cplane:30e3,tplane:5e3}};
const BUYV={pro:{tbus:900e3,tplane:90e6},college:{tbus:600e3,tplane:45e6},hs:{tvan:45e3,tbus:120e3,tplane:6e6},ms:{tvan:40e3,tbus:90e3,tplane:5e6},kid:{tvan:35e3,tbus:70e3,tplane:4e6},rec:{tvan:38e3,tbus:60e3,tplane:4.5e6}};
/* teams nobody runs the books for travel the normal way for their level; a team you run starts on the cheapest way */
const TRAVEL_DEF={pro:'rplane',college:'rplane',hs:'sbus',ms:'sbus',kid:'sbus',rec:'rtrain'};
const cheapest=tier=>TRAVEL.filter(x=>!x.buy&&TRIP[tier]&&TRIP[tier][x.k]!=null).sort((a,b)=>TRIP[tier][a.k]-TRIP[tier][b.k])[0].k;
const longTrip=tier=>tier==='pro'||tier==='college'?1:0;
const travelOf=k=>TRAVEL.find(x=>x.k===k)||TRAVEL[0];
function travelList(tier){return TRAVEL.filter(x=>TRIP[tier]&&TRIP[tier][x.k]!=null).map(x=>({...x,trip:TRIP[tier][x.k],price:x.buy?BUYV[tier][x.k]:0,r:x.rest[longTrip(tier)]}))}
function travelFix(f){if(!f.own)f.own={};const tier=f.tier||'pro';if(!f.travel||!TRIP[tier][f.travel]||(travelOf(f.travel).buy&&!f.own[f.travel]))f.travel=cheapest(tier);return f}
/* the money behind a team, if anyone runs its books */
function finOf(L,tid){if(L.staff){return L.staff.tid===tid&&L.staff.fin?L.staff.fin:null}const t=L.teams[tid];if(t&&t.ctrl&&ownerOn(L)){if(!t.fin)t.fin=newFin(L.level);return t.fin}return null}
/* rest for away games: -1, 0 or +1. Teams nobody runs the books for travel the normal way for their level. */
function travelRest(L,tid){const f=finOf(L,tid);if(!f)return 0;travelFix(f);return travelOf(f.travel).rest[longTrip(f.tier||'pro')]}
function travelName(L,tid){const f=finOf(L,tid);const tier=f?f.tier:tierOf(L.level);return travelOf(f?travelFix(f).travel:TRAVEL_DEF[tier]).n}
function setTravel(L,k){const c=ctx(L);if(!c)return{ok:false};const f=travelFix(c.f),x=travelList(f.tier).find(o=>o.k===k);if(!x)return{ok:false,msg:'Not available at this level.'};
  if(x.buy&&!f.own[k])return{ok:false,msg:`Buy the ${x.n.toLowerCase()} first.`};
  if(f.cash<x.trip)return{ok:false,msg:`You can't afford it. Each trip costs ${LG.money(x.trip)} and you have ${LG.money(f.cash)}. Pick another way to travel.`};
  f.travel=k;f.travelNote=null;return{ok:true,msg:`The team travels by ${x.n.toLowerCase()} from now on.`}}
function buyVehicle(L,k){const c=ctx(L);if(!c)return{ok:false};const f=travelFix(c.f),x=travelList(f.tier).find(o=>o.k===k&&o.buy);if(!x)return{ok:false};if(f.own[k])return{ok:false,msg:'You already own it.'};
  if(f.cash<x.price)return{ok:false,msg:`Not enough cash. The ${x.n.toLowerCase()} cost${x.pl?'':'s'} ${LG.money(x.price)}. Pick another way to travel for now.`};
  f.cash-=x.price;f.own[k]=L.season;const led=ledger(L,f);led.vehicles=(led.vehicles||0)+x.price;f.travel=k;f.travelNote=null;
  const a=x.pl?'':'a ';LG.log(L,[],`The ${LG.tname(L.teams[c.tid])} buy ${a}${x.n.toLowerCase()} (${LG.money(x.price)}).`);return{ok:true,msg:`You bought ${a}${x.n.toLowerCase()}! The team rides in ${x.pl?'them':'it'} from now on.`}}
/* pay for an away trip; if the money isn't there, drop to the cheapest way the team has */
function payTrip(L,f,led){travelFix(f);const L2=travelList(f.tier),x=L2.find(o=>o.k===f.travel)||L2[0];
  if(f.cash<x.trip){const cheap=L2.filter(o=>!o.buy||f.own[o.k]).sort((a,b)=>a.trip-b.trip)[0];if(cheap&&cheap.k!==f.travel){f.travelNote={from:x.n,to:cheap.n,season:L.season};f.travel=cheap.k}
    const y=L2.find(o=>o.k===f.travel);led.travel=(led.travel||0)+y.trip;f.cash-=y.trip;return}
  led.travel=(led.travel||0)+x.trip;f.cash-=x.trip;
  /* parents get tired of driving: a school president's board hears about it */
  if(f.travel==='carpool'&&L.staff&&L.staff.fin===f)bossAdj(L,-0.5,'Parents driving to away games')}

/* Which team you run, and who handles what on it. */
function setFlags(L){
  const s=L.staff;L.teams.forEach(t=>{t.ctrl=false;delete t.auto;delete t.sim;delete t.boost});
  const t=L.teams[s.tid];t.ctrl=true;
  t.auto=s.role==='coach'||(s.role==='owner'&&!!s.gmAuto);
  t.sim=s.role==='coach'?(isCoord(s)?!s.cPlay:false):!s.play;
  if((s.susp===L.season||s.firedNow===L.season)&&s.seasonDone!==L.season)t.sim=true; // suspended or fired mid-season: the team plays without you
  if(s.fin)t.boost=boostOf(s.fin);
  delete t.mode;LG.setMode(L,t,true);
}
function newFin(lv){const tier=tierOf(lv||'pro'),E=ECON[tier];return{tier,cash:E.cash,cashMark:E.cash,seats:E.seats,pendSeats:0,price:E.price,built:{},led:{},lastAtt:null}}

/* After a player retires: a second career as a coach or GM/AD (not owner yet; that has to be earned). His savings,
   fame and hometown come with him; the more he did as a player, the bigger the reputation he starts with. */
function fromPlayer(L,o){const c=L.career,p=c&&L.players[c.pid];if(!c||!c.retired)return null;
  const role=o.role==='gm'?'gm':'coach',job=role==='coach'?(JOBS[o.job]?o.job:'HC'):null,levels=role==='coach'&&job!=='HC'?COORD_LV:ROLES[role].levels,level=levels.includes(o.level)?o.level:levels[levels.length-1];
  const lvs=c.path.map(x=>x.level),best=lvs.includes('pro')?'pro':lvs.includes('college')?'college':'school',hon=p?(p.honors||[]).length:0,h=c.home;
  const L2=startStaff({...c.opts,role,job,name:c.name,level,squad:level==='hs'?'vs':undefined,div:1,season:L.season+1,
    ...(h&&SCH.includes(level)?{state:h.state,county:h.county,town:h.town,city:`${h.town} ${C.SUF[level]}`,nick:'Panthers'}:{})});
  const s2=L2.staff,pb=c.bank||{cash:0,nil:{},pro:{},owned:[]};
  s2.rep=clamp(30+(best==='pro'?18:best==='college'?9:0)+Math.min(14,hon),20,75);
  s2.bank={cash:pb.cash||0,owned:(pb.owned||[]).slice(),pay:{},player:{nil:pb.nil||{},pro:pb.pro||{}}};
  s2.formerPlayer={pos:p?p.pos:'',best,honors:hon,path:c.path.slice(),retired:L.season,recap:C.recapData?C.recapData(L):null};
  s2.home=s2.home||h||null;if(p&&p.age)s2.age=p.age+(L.phase==='offseason'?1:0);
  const keep=L.id,keepU=PF.L.uniCarry(L);Object.keys(L).forEach(k=>delete L[k]);Object.assign(L,L2);L.id=keep;L.name=`${c.name}'s career`;PF.L.uniRestore(L,keepU);PF.L.uniSeason(L);
  LG.log(L,[],`${c.name} hangs up the cleats and starts a new chapter: ${titleOf(s2).toLowerCase()} of the ${LG.tname(L.teams[s2.tid])}.`);return L}
function startStaff(o){
  const role=o.role,job=role==='coach'?(JOBS[o.job]?o.job:'HC'):null,levels=role==='coach'&&job!=='HC'?COORD_LV:ROLES[role].levels,level=levels.includes(o.level)?o.level:levels[0];
  const season=o.season||new Date().getFullYear();
  const home=SCH.includes(level)&&o.town?{state:o.state,county:o.county,town:o.town}:null;
  const L=C.leagueFor(level,season,{...o,home,div:SCH.includes(level)?(+o.div===2?2:1):0},o.city?{city:o.city,nick:o.nick}:null);
  const tid=o.city?(L._namedTid??0):(x=>x[ri(0,x.length-1)].id)(L.teams.filter(t=>!t.out));
  L.name=`${o.name}'s ${role==='gm'?(SCH.includes(level)?'AD':'GM'):role==='owner'&&SCH.includes(level)?'president':role} career`;
  L.staff={home,role,job,plan:'balanced',name:o.name,tid,rep:role==='owner'?50:30,yrs:0,lvlYrs:0,strikes:0,play:role==='coach'?true:!!o.play,gmAuto:false,
    pay:role==='owner'?0:LG.nice(PAY[role][level]*(job&&job!=='HC'?0.45:1)),hist:[],path:[{job,role,level,squad:L.set.squad,div:L.set.div||0,season,team:LG.tname(L.teams[tid])}],offers:null,review:null,
    opts:{gender:o.gender,sepK:!!o.sepK,sepD:!!o.sepD,defense:!!o.defense,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty}};
  if(role==='owner'){L.staff.fin=newFin(level);if(level==='college')L.staff.pres=true;if(SCH.includes(level))L.staff.sp=true;if(level==='pro')L.staff.ownPct=1}
  {const by=+String(o.birth||'').split('-')[0];L.staff.age=by>1900&&by<=season?season-by:({coach:34,gm:40,owner:52}[role]||38)+ri(-4,6);if(by>1900)L.staff.birth=o.birth}
  L.staff.jobYrs=0;if(!(role==='owner'&&level==='pro')){const y=o.contractYrs||CYRS(level);L.staff.contract={start:season,end:season+y-1,pay:salaryOf(L.staff,L)}}
  setFlags(L);
  LG.log(L,[],`${o.name} takes over as ${titleOf(L.staff).toLowerCase()} of the ${LG.tname(L.teams[tid])}.`);
  return L;
}

/* ---------- owner money, settled every week ----------
   Works for an owner career (L.staff.fin) and for every team you control in a pro franchise (t.fin). ctx(L) is the
   team whose books are on screen. */
const SUITE_STEP=10,SUITE_COST=30e6,SUITE_MAX=150,SUITE_RENT=350000; // a suite leases for about $350K a season
const ROOF={open:{n:'Open-air',att:0,ev:0,bid:0},dome:{n:'Dome',att:0.04,ev:20e6,bid:0.18,cost:450e6},retract:{n:'Retractable roof',att:0.06,ev:30e6,bid:0.28,cost:650e6}};
const BID_FEE=5e6,HOST_PAY=75e6;
const TVof=L=>Math.round((L.set.cap||200e6)*0.95);
function finFix(f){if(!f.tier)f.tier='pro';if(f.suites==null)f.suites=0;if(f.pendSuites==null)f.pendSuites=0;if(!f.roof)f.roof='open';if(f.pendRoof===undefined)f.pendRoof=null;if(!f.bids)f.bids={};return f}
function ctx(L){if(L.staff){if(!L.staff.fin)return null;return{f:finFix(L.staff.fin),tid:L.staff.tid}}
  if(!ownerOn(L))return null;const mine=L.teams.filter(t=>t.ctrl);if(!mine.length)return null;
  const t=mine.find(x=>x.id===L.ownTid)||mine[0];if(!t.fin)t.fin=newFin(L.level);return{f:finFix(t.fin),tid:t.id}}
const ownerOn=L=>!L.staff&&!L.career&&L.set&&L.set.owner!==false&&(L.set.owner===true||L.level==='pro');
function ledger(L,f){f=f||(ctx(L)||{}).f;return f.led[L.season]||(f.led[L.season]={tickets:0,tv:0,merch:0,payroll:0,upkeep:0,ops:0,upgrades:0,seats:0})}
function winPct(L,tid){const r=LG.rec(L,tid),g=r.w+r.l+r.t;return g?(r.w+r.t*0.5)/g:0.5}
function attendance(L,post,f,tid){const c=f?{f,tid}:ctx(L);if(!c)return 0.7;f=finFix(c.f);const E=econOf(f),wp=winPct(L,c.tid);return clamp(0.52+wp*0.38+(post?0.2:0)-(f.price-E.price)/(E.price*3.3||1)+boostOf(f)*0.008+ROOF[f.roof].att+((f.fans??50)-50)*0.003+(mktOf(L,c.tid,f)-1)*0.05-(concMarkup(f)-1)*0.04,0.25,1)}
function weekFor(L,gs,f,tid){
  finFix(f);const n=Math.max(1,L.schedule.length),post=L.phase==='playoffs',led=ledger(L,f),wp=winPct(L,tid);
  gs.forEach(g=>{
    const E0=econOf(f);if(E0.host&&gs.length===1&&post&&f.bids[L.season]&&f.bids[L.season].won&&/Paper Bowl|Championship|National/i.test(g.lbl||'')){led.host=(led.host||0)+E0.host.pay;f.cash+=E0.host.pay}
    if(g.h!==tid&&g.a!==tid)return;
    if(g.a===tid&&g.r)payTrip(L,f,led);
    if(g.r){const me=g.h===tid?0:1,sc=g.r.s;if(sc){const d=sc[me]>sc[1-me]?(post?3:1.2):sc[me]<sc[1-me]?-1.2:0;f.fans=clamp((f.fans??50)+d+((50-(f.fans??50))*0.01),0,100)}}
    if(g.h===tid){const att=attendance(L,post,f,tid),gate=Math.round(f.seats*att*f.price*(post?1.5:1));led.tickets+=gate;f.cash+=gate;f.lastAtt=att;
      const fansIn=f.seats*att,food=Math.round(fansIn*concPerFan(f)*(post?1.2:1));led.conc=(led.conc||0)+food;f.cash+=food;
      const mk=concMarkup(f);if(mk>1.5)f.fans=clamp((f.fans??50)-(mk-1.5)*0.8,0,100);else if(mk<0.85)f.fans=clamp((f.fans??50)+(0.85-mk)*0.8,0,100);
      if(f.suites){const occ=clamp(0.75+wp*0.25+ROOF[f.roof].att,0,1),rent=Math.round(f.suites*(econOf(f).suites||{rent:SUITE_RENT}).rent*occ/Math.max(1,n/2)*(post?1.5:1));led.suites=(led.suites||0)+rent;f.cash+=rent}}
    /* jersey sales and merch: winning sells, and so do stars (your best players next to the league average) */
    const top=LG.teamPlayers(L,tid).map(p=>p.ovr).sort((a,b)=>b-a).slice(0,3),mean=(LG.LEVELS[L.level]||{}).mean||70,star=top.length?clamp(1+(top.reduce((a,b)=>a+b,0)/top.length-mean-6)/25,0.7,1.8):1;
    const m=Math.round(econOf(f).merch*(0.6+wp)*star*mktOf(L,tid,f)*(post?1.5:1));led.merch+=m;f.cash+=m;
    const Eb=econOf(f);if(Eb.boosters&&post){const b=Math.round(Eb.boosters*0.15);led.boost=(led.boost||0)+b;f.cash+=b}});
  if(!post){const cd=conds(f);amenOf(f).forEach(a=>{cd[a.k]=Math.max(0,cd[a.k]-(f.built[a.k]?rnd(3,8):rnd(9,16))/n)});L.teams[tid].boost=boostOf(f);
    const E=econOf(f),tv=(f.tier==='pro'?TVof(L):E.tv||0)/n,pay=LG.payroll(L,tid)/n,up=upkeep(f)/n,ops=E.ops/n,ev=(E.roof&&f.roof!=='open'?E.roof.ev[f.roof==='dome'?0:1]:0)/n;
    if(E.budget){const bud=E.budget/n,bst=Math.round(E.boosters*(0.25+wp*1.5)/n);led.budget=(led.budget||0)+bud;led.boost=(led.boost||0)+bst;f.cash+=bud+bst}led.tv+=tv;led.payroll+=pay;led.upkeep+=up;led.ops+=ops;f.cash+=tv-pay-up-ops+ev;if(ev)led.events=(led.events||0)+ev;
    if(f.debt&&f.debt.left>0){const p=Math.min(f.debt.left,f.debt.per/n);f.debt.left-=p;f.cash-=p;led.debt=(led.debt||0)+p;if(f.debt.left<1)f.debt=null}}
}
function week(L,gs){
  if(L.staff){if(L.staff.retired)return;if(L.staff.fin)weekFor(L,gs,L.staff.fin,L.staff.tid);staffWeek(L);return}
  if(ownerOn(L))L.teams.forEach(t=>{if(t.ctrl){if(!t.fin)t.fin=newFin(L.level);weekFor(L,gs,t.fin,t.id)}});
}
const profitOf=x=>x?(x.budget||0)+(x.boost||0)+(x.favor||0)+(x.subsidy||0)+x.tickets+(x.conc||0)+x.tv+x.merch+(x.suites||0)+(x.events||0)+(x.host||0)-x.payroll-x.upkeep-x.ops-(x.travel||0)-(x.repairs||0)-(x.bids||0)-(x.debt||0):0;
const spentOf=x=>x?(x.upgrades||0)+(x.seats||0)+(x.suiteBuild||0)+(x.roof||0)+(x.move||0)+(x.stadium||0)+(x.vehicles||0):0;
function buy(L,k){const c=ctx(L);if(!c)return{ok:false};const f=c.f,a=amenOf(f).find(x=>x.k===k);if(!a)return{ok:false};
  if(f.built[k])return{ok:false,msg:'Already built.'};if(f.cash<a.cost)return{ok:false,msg:`Not enough cash. You need ${LG.money(a.cost)}.`};
  f.cash-=a.cost;f.built[k]=L.season;conds(f)[k]=100;ledger(L,f).upgrades+=a.cost;L.teams[c.tid].boost=boostOf(f);
  LG.log(L,[],`${LG.tname(L.teams[c.tid])} open a new ${a.n.toLowerCase()} (${LG.money(a.cost)}).`);
  return{ok:true,msg:`${a.n} built! Your players play +${a.b} better in games.`}}
function addSeats(L){const c=ctx(L);if(!c)return{ok:false};const f=c.f,E=econOf(f);if(f.seats+f.pendSeats>=E.max)return{ok:false,msg:`You're maxed out at ${E.max.toLocaleString()} seats.`};
  if(f.cash<E.seatCost)return{ok:false,msg:`Not enough cash. You need ${LG.money(E.seatCost)}.`};
  f.cash-=E.seatCost;f.pendSeats+=E.step;ledger(L,f).seats+=E.seatCost;
  return{ok:true,msg:`Construction started. ${E.step.toLocaleString()} new seats open next season.`}}
function addSuites(L){const c=ctx(L);if(!c)return{ok:false};const f=c.f,Su=econOf(f).suites;if(!Su)return{ok:false,msg:'No suites at this level.'};if(f.suites+f.pendSuites>=Su.max)return{ok:false,msg:`You have the max of ${Su.max} suites.`};
  if(f.cash<Su.cost)return{ok:false,msg:`Not enough cash. You need ${LG.money(Su.cost)}.`};
  f.cash-=Su.cost;f.pendSuites+=Su.step;const x=ledger(L,f);x.suiteBuild=(x.suiteBuild||0)+Su.cost;
  return{ok:true,msg:`Construction started. ${Su.step} VIP suites open next season.`}}
function roofCost(f,k){finFix(f);const R=econOf(f).roof;if(!R||f.roof===k||f.pendRoof)return 0;if(k==='dome'&&f.roof==='open')return R.dome;if(k==='retract')return f.roof==='dome'?R.retract-R.dome+R.dome/9:R.retract;return 0}
function buildRoof(L,k){const c=ctx(L);if(!c)return{ok:false};const f=c.f,cost=roofCost(f,k);if(!cost)return{ok:false,msg:f.pendRoof?'Your roof is already under construction.':'Already built.'};
  if(f.cash<cost)return{ok:false,msg:`Not enough cash. You need ${LG.money(cost)}.`};
  f.cash-=cost;f.pendRoof=k;const x=ledger(L,f);x.roof=(x.roof||0)+cost;LG.log(L,[],`${LG.tname(L.teams[c.tid])} break ground on a ${ROOF[k].n.toLowerCase()} (${LG.money(cost)}).`);
  return{ok:true,msg:`Construction started on your ${ROOF[k].n.toLowerCase()}. It opens next season.`}}
/* Bid to host next season's Paper Bowl. Roofs, a big stadium, suites and well-kept facilities win bids. */
function bidOdds(L,f){finFix(f);const E=econOf(f),A=amenOf(f),cd=conds(f),avg=A.reduce((a,x)=>a+cd[x.k],0)/A.length,roof=f.pendRoof||f.roof,big=E.seats*1.15;
  return clamp((PF.W?PF.W.polBoost(L,'bid'):0)+0.06+ROOF[roof].bid+(f.seats+f.pendSeats>=big?0.08:f.seats+f.pendSeats>=E.seats*1.07?0.04:0)+(f.suites+f.pendSuites)/((E.suites||{max:150}).max)*0.14+avg/100*0.08,0.03,0.75)}
function bidBowl(L){const c=ctx(L);if(!c)return{ok:false};const f=c.f,H=econOf(f).host,yr=L.season+1;if(!H)return{ok:false};if(f.bids[yr])return{ok:false,msg:`You already bid for the ${yr} ${H.n}.`};
  if(f.cash<H.fee)return{ok:false,msg:`Not enough cash. The bid costs ${LG.money(H.fee)}.`};
  const p=bidOdds(L,f),won=Math.random()<p;f.cash-=H.fee;const x=ledger(L,f);x.bids=(x.bids||0)+H.fee;f.bids[yr]={won,p:Math.round(p*100)};
  const nm=LG.tname(L.teams[c.tid]);if(won)LG.log(L,[],`The ${yr} ${H.n} is coming to the ${nm}' stadium!`);
  return{ok:true,msg:won?`You won the bid! The ${yr} ${H.n} will be played at your stadium. Hosting pays ${LG.money(H.pay)}.`:`Your bid lost. Another city gets the ${yr} ${H.n}. Better facilities and a roof help next time.`}}
/* New seats, suites and roofs open when the next season starts. */
function openUp(f){finFix(f);const out=[];if(f.pendNew){const st=f.pendNew;f.pendNew=null;f.seats=Math.max(f.seats,st.seats);if(st.roof)f.roof=st.roof;const cd=conds(f);amenOf(f).forEach(a=>cd[a.k]=100);f.fans=clamp((f.fans??50)+8,0,100);f.stadYr=st.season+1;out.push(`Your new stadium opens: ${f.seats.toLocaleString()} seats.`)}if(f.pendSeats){f.seats+=f.pendSeats;out.push(`${f.pendSeats.toLocaleString()} new seats open. Capacity is now ${f.seats.toLocaleString()}.`);f.pendSeats=0}
  if(f.pendSuites){f.suites+=f.pendSuites;out.push(`${f.pendSuites} new VIP suites open (${f.suites} total).`);f.pendSuites=0}
  if(f.pendRoof){f.roof=f.pendRoof;out.push(`Your ${ROOF[f.roof].n.toLowerCase()} is finished.`);f.pendRoof=null}return out}
function franchiseYearEnd(L){if(!ownerOn(L))return;L.teams.forEach(t=>{if(t.fin)openUp(t.fin)})}
function setPrice(L,d){const c=ctx(L);if(!c)return;const E=econOf(c.f),st=E.price>=50?10:E.price>=8?1:1;c.f.price=clamp(c.f.price+Math.sign(d)*st,E.pr[0],E.pr[1])}
/* ---------- booster favors ----------
   Once a season a booster (a sponsor in the pros and rec leagues) offers cash for a favor: start his kid, bench a
   player he's mad at, change the formation, or put up a big number. Say no and there's no money. */
const BOOST_N=['Big Jim Callahan','Dale Hutchins','Mr. Whitfield','Buck Daniels','Mrs. Abernathy','Chip Lancaster','Hank Morrison','Mr. Castellano','Dr. Pruitt','Walt Kowalczyk','Mrs. Delacroix','Rusty Thompson'];
function whoBoost(L){return L.level==='pro'||L.level==='rec'?'sponsor':'booster'}
function boosterOffer(L,tid){const t=L.teams[tid],E=ECON[tierOf(L.level)],ps=LG.teamPlayers(L,tid),on=new Set((t.slots||[]).concat(t.dslots||[]).filter(Boolean));
  const bench=ps.filter(p=>!on.has(p.id)&&p.pos!=='K'&&p.pos!=='QB').sort((a,b)=>a.ovr-b.ovr),stars=ps.filter(p=>on.has(p.id)&&p.pos!=='QB'&&p.pos!=='K').sort((a,b)=>b.ovr-a.ovr);
  const r=LG.rec(L,tid),gp=r.w+r.l+r.t,avg=gp?r.pf/gp:14,types=['pts'];if(bench.length)types.push('kid','kid');if(stars.length&&bench.length)types.push('bench');
  const cur=LG.persOf(L,t),alts=[];if(cur.WR>=1&&!L.set.sepD||cur.WR>=1){alts.push({...cur,WR:cur.WR-1,TE:cur.TE+1,lab:`${cur.TE+1} tight end${cur.TE+1>1?'s':''}`});alts.push({...cur,WR:cur.WR-1,RB:cur.RB+1,lab:`${cur.RB+1} running back${cur.RB+1>1?'s':''}`})}
  if(cur.TE>=1)alts.push({...cur,TE:cur.TE-1,WR:cur.WR+1,lab:`${cur.WR+1} wide receivers`});if(alts.length)types.push('pers');
  const type=types[ri(0,types.length-1)],base=E.cash*(L.level==='pro'?0.1:0.25),f={type,who:whoBoost(L),bname:BOOST_N[ri(0,BOOST_N.length-1)],season:L.season};
  if(type==='kid'){const k=bench[0];Object.assign(f,{pid:k.id,pname:k.name,ppos:k.pos,left:2,n:2,pay:base})}
  else if(type==='bench'){const k=stars[0];Object.assign(f,{pid:k.id,pname:k.name,ppos:k.pos,left:1,n:1,pay:base*1.5})}
  else if(type==='pers'){const a=alts[ri(0,alts.length-1)];Object.assign(f,{pers:{RB:a.RB,WR:a.WR,TE:a.TE},lab:a.lab,left:2,n:2,pay:base*0.8})}
  else Object.assign(f,{pts:Math.max(14,Math.round(avg*1.2)),left:1,n:1,pay:base*0.8});
  f.pay=LG.nice?LG.nice(f.pay):Math.round(f.pay);return f}
function favorAccept(L,tid,f){const t=L.teams[tid];t.favor={...f,on:true};if(f.type==='pers'){t.pers={...f.pers};LG.autoDepth(L,tid)}
  LG.log(L,[],`The ${LG.tname(t)} make a deal with a ${f.who}.`)}
/* Where the money goes: the team's cash when you run the books, otherwise the program fund. */
function favorPay(L,tid,amt){const t=L.teams[tid];let f=null;if(L.staff){if(L.staff.fin&&L.staff.tid===tid)f=L.staff.fin}else if(ownerOn(L)&&t.ctrl){if(!t.fin)t.fin=newFin(L.level);f=t.fin}
  if(f){f.cash+=amt;const x=ledger(L,f);x.favor=(x.favor||0)+amt}else if(L.staff&&L.staff.tid===tid){const s=L.staff;/* the pros have a salary cap and no booster club: no program fund */if(L.level!=='pro')s.fund=(s.fund||0)+amt;s.rep=clamp(s.rep+1,0,100);if(s.strikes>0)s.strikes--}else t.fund=(t.fund||0)+amt}
function setOpt(L,k,v){const s=L.staff;if(k==='play'){if(isCoord(s))s.cPlay=!!v;else s.play=!!v}if(k==='gmAuto'&&s.role==='owner')s.gmAuto=!!v;setFlags(L)}


/* ---------- youth program: booster fund, moving players in, open tryouts, parent support ----------
   Coaching before college (not rec). The booster club fills the fund at the start of each season and adds $1K for
   every win. Up to two players a season can be moved in from other teams. Paying the family's rent for the season
   is above board. The cheaper ways (a used car, cash, Ubers) break league rules: 3 in 10 get caught a few games
   later, which sends the player back and suspends you for the rest of the season and the playoffs. Moved players
   go home after the season. Once a season, at midseason, an open tryout finds free talent, but every player you
   add means cutting one, and parents remember. If parent support drops too low, you're fired on the spot. */
const RELOC_MAX=2,RISK=0.3,WIN_BONUS=250,PS_FIRE=20;
/* Booster money is tight on purpose: enough for one move a season if you save, not enough to buy a roster. */
const FUND_START={kid:2500,ms:4000,hs:7000};
const METHODS={
  rent:{n:'Pay their rent',d:'A real lease in your district for the rest of the season. Completely legal.',risk:0,cost:(L,p)=>rentOf(L,p)*4},
  car:{n:'Buy the family a used car',d:'They keep their address and drive in every day.',risk:RISK,cost:()=>5000},
  cash:{n:'Slip the family cash',d:'Half their rent, every month, in an envelope.',risk:RISK,cost:(L,p)=>rentOf(L,p)*2},
  uber:{n:'Pay for his Ubers',d:'Rides to school and practice, about $40 a day for 75 school days.',risk:RISK,cost:()=>3000},
  /* the big one: the family buys a home in your district, so he stays until he moves up a level. Legal, and pricey. */
  house:{n:'Down payment on a house',d:'The family buys a home in your district. He stays with you every season until he moves up a level. Completely legal.',risk:0,cost:(L,p)=>rentOf(L,p)>=4000?20000:14000}};
function relocLevel(L){const s=L.staff;return !!s&&(s.role==='coach'||s.role==='gm')&&!['college','pro','rec'].includes(L.level)}
const psOn=relocLevel;
/* rent: $2K a month for some families, $4K for others (better players' families tend to want more) */
function rentOf(L,p){const h=[...String(p.fid||p.id)].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7),m=LG.LEVELS[L.level].mean;return (h%100)<clamp(35+(p.ovr-m)*2,15,75)?4000:2000}
function relocList(L){const s=L.staff;if(s.reloc&&!s.relocs){s.relocs=[s.reloc];delete s.reloc}return (s.relocs||[]).filter(r=>r.season===L.season)}
/* the booster club fills the fund once a season (at the start of the season) */
function boosterClub(L){const s=L.staff;if(!relocLevel(L)||s.bcSeason===L.season)return;s.bcSeason=L.season;
  const amt=FUND_START[tierOf(L.level)]||8000;s.fund=(s.fund||0)+amt;LG.log(L,[],`The booster club starts the season with ${LG.money(amt)} in the program fund.`)}
function suspended(L){const s=L.staff;return !!s&&(s.susp===L.season||s.firedNow===L.season)}
function relocState(L){const s=L.staff;if(!relocLevel(L))return null;const list=relocList(L);
  return{list,left:RELOC_MAX-list.length,susp:s.susp===L.season,firedNow:s.firedNow===L.season,open:L.phase==='regular'&&list.length<RELOC_MAX&&!suspended(L)}}
function relocPool(L){const s=L.staff,me=L.teams[s.tid],R=L.set.rosterSize,mine=LG.teamPlayers(L,s.tid),on=new Set((me.slots||[]).concat(me.dslots||[]).filter(Boolean));
  const starters=mine.filter(p=>on.has(p.id)),floor=starters.length?Math.min(...starters.map(p=>p.ovr)):0;
  const out=[];L.teams.forEach(t=>{if(t.id===s.tid||t.out||t.roster.length<=R)return;LG.teamPlayers(L,t.id).forEach(p=>{if(p.pos!=='K'&&p.ovr>floor)out.push(p)})});
  return out.sort((a,b)=>b.ovr-a.ovr).slice(0,8).map(p=>({p,from:p.team,rent:rentOf(L,p),opts:Object.entries(METHODS).map(([k,m])=>({k,n:m.n,d:m.d,risk:m.risk,cost:m.cost(L,p)}))}))}
function relocDo(L,pid,method){const s=L.staff,st=relocState(L),m=METHODS[method];if(!st||!st.open||!m)return 'closed';const p=L.players[pid];if(!p||p.team==null||p.team===s.tid)return 'gone';
  const cost=m.cost(L,p);if((s.fund||0)<cost)return 'money';const from=p.team,A=L.teams[from],me=L.teams[s.tid];
  s.fund-=cost;LG.addToTeam(L,p,s.tid,method==='rent'?`Family moved to town to play for ${LG.tname(me)}`:`Joined ${LG.tname(me)}`);LG.autoDepth(L,from);LG.autoDepth(L,s.tid);
  const r={season:L.season,pid,name:p.name,pos:p.pos,from,fromName:LG.tname(A),cost,method,caught:Math.random()<m.risk,g:0,at:ri(1,3)};(s.relocs=s.relocs||[]).push(r);
  LG.pushScene(L,{k:'reloc',tid:s.tid,pid,from:LG.tname(A),cost,method});LG.log(L,[],`${p.name} (${p.pos}) moves from the ${LG.tname(A)} to the ${LG.tname(me)}.`);return 'ok'}
/* ---- parent support (0 to 100) ---- */
function psAdj(L,d,why){const s=L.staff;if(!psOn(L))return;if(s.ps==null)s.ps=65;const b=s.ps;s.ps=clamp(Math.round(s.ps+d),0,100);if(why&&s.ps!==b)s.psLast={d:s.ps-b,why,season:L.season};
  if(s.ps<PS_FIRE&&s.firedNow!==L.season&&(L.phase==='regular'||L.phase==='playoffs')){s.firedNow=L.season;if(PF.F)PF.F.bump(L,'partner',-5);s.firedBy=null;setFlags(L);const t=L.teams[s.tid];
    LG.pushScene(L,{k:'firedNow',tid:s.tid});LG.log(L,[],`The ${LG.tname(t)} parents' board fires ${s.role==='coach'?'Coach':titleOf(s)} ${s.name} in the middle of the season.`)}}
const psTier=v=>v>=80?'Parents love you':v>=60?'Parents are happy':v>=40?'Parents are grumbling':v>=PS_FIRE+5?'Parents want you gone':'One more bad move and you\'re out';
/* ---------- the boss (0 to 100) ----------
   Coaches answer to someone: the owner in the pros, the athletic director in college and high school, the principal
   below that. School and university presidents answer to the school board or the board of trustees. Wins and losses
   move it every game; the season review moves it a lot. Under 25 at the end of the season and you're fired. Pro and
   college bosses can also fire a coach midseason, from the halfway point, if it drops under 10. */
const BOSS_FIRE=25,BOSS_NOW=10;
const bossOn=s=>!!s&&(s.role==='coach'||(s.role==='owner'&&(!!s.pres||!!s.sp)));
function bossName(L,s){if(!s)return '';if(s.role==='owner')return s.pres?'Board of trustees':'School board';const lv=lvlOf(L.level);
  return lv==='pro'?'Owner':lv==='college'||lv==='hs'?'Athletic director':'Principal'}
const bossTier=v=>v>=75?'Thrilled with you':v>=55?'Happy with you':v>=40?'Losing patience':v>=BOSS_FIRE+5?'Wants changes':'One more bad stretch and you\'re out';
function bossVal(s){if(s.boss==null)s.boss=60;return s.boss}
function bossAdj(L,d,why){const s=L.staff;if(!bossOn(s)||!d)return;const b=bossVal(s);s.boss=clamp(Math.round((b+d)*10)/10,0,100);
  const dd=Math.round(s.boss)-Math.round(b);if(why&&dd)s.bossLast={d:dd,why,season:L.season};
  const lv=lvlOf(L.level),n=(L.schedule||[]).length;
  if(s.role==='coach'&&(lv==='pro'||lv==='college')&&s.boss<BOSS_NOW&&L.phase==='regular'&&L.week>=Math.floor(n/2)&&s.firedNow!==L.season){
    s.firedNow=L.season;if(PF.F)PF.F.bump(L,'partner',-5);s.firedBy=lv==='pro'?'owner':'ad';setFlags(L);LG.pushScene(L,{k:'firedNow',tid:s.tid,by:s.firedBy});
    LG.log(L,[],`The ${LG.tname(L.teams[s.tid])} fire ${titleOf(s).toLowerCase()} ${s.name} in the middle of the season.`)}}
/* after each game: wins, losses, booster checks, and whether anyone's been caught */
function relocTick(L,g){const s=L.staff;if(!s||(g.h!==s.tid&&g.a!==s.tid)||!g.r)return;if(s.former)s.former.closed=true;
  if(bossOn(s)&&!suspended(L)){const me=g.h===s.tid?0:1,sc=g.r.s,won=sc[me]>sc[1-me],lost=sc[me]<sc[1-me],ot=L.teams[me===0?g.a:g.h],k=s.role==='owner'?1:1.5;
    bossAdj(L,won?(L.phase==='playoffs'?k*2:k):lost?-k:0,won?`Beat the ${ot.nick}`:lost?`Lost to the ${ot.nick}`:'')}
  if(relocLevel(L)){const me=g.h===s.tid?0:1,sc=g.r.s,won=sc[me]>sc[1-me],lost=sc[me]<sc[1-me];
    if(won){s.fund=(s.fund||0)+WIN_BONUS;s.winBonus=(s.winBonus||0)+WIN_BONUS}
    const ot=L.teams[me===0?g.a:g.h];if(!suspended(L))psAdj(L,won?(L.phase==='playoffs'?3:2):lost?-2:0,won?`Beat the ${ot.nick}`:lost?`Lost to the ${ot.nick}`:'')}
  relocList(L).forEach(r=>{if(!r.caught||r.busted)return;r.g++;if(r.g<r.at||s.susp===L.season)return;
    r.busted=true;s.susp=L.season;const p=L.players[r.pid],me=L.teams[s.tid],opp=L.teams.filter(t=>!t.out&&t.id!==s.tid&&t.id!==r.from),rep=opp.length?opp[ri(0,opp.length-1)]:L.teams[r.from];
    r.by=LG.tname(rep);if(p&&p.team===s.tid&&L.teams[r.from]){LG.addToTeam(L,p,r.from,`Ruled ineligible and sent back to ${r.fromName}`);LG.autoDepth(L,r.from)}LG.autoDepth(L,s.tid);
    s.rep=clamp(s.rep-12,0,100);setFlags(L);
    LG.pushScene(L,{k:'busted',tid:s.tid,name:r.name,by:r.by,from:r.fromName,method:r.method});
    LG.log(L,[],`Parents from the ${r.by} report the ${LG.tname(me)} for paying ${r.name}'s family. ${s.role==='coach'?'Coach':titleOf(s)} ${s.name} is suspended for the rest of the season and the playoffs.`);
    psAdj(L,-30,'Caught breaking recruiting rules')})}
/* ---- open tryout: once a season, from midseason on ---- */
function tryState(L){const s=L.staff;if(!relocLevel(L))return null;const n=(L.schedule||[]).length,mid=Math.floor(n/2),tr=s.tryout&&s.tryout.season===L.season?s.tryout:null;
  return{tr,mid,ready:L.phase==='regular'&&L.week>=mid&&!suspended(L),signed:tr?tr.signed.length:0}}
function tryOpen(L){const s=L.staff,st=tryState(L);if(!st||!st.ready)return null;if(st.tr)return st.tr;
  const n=ri(4,6),pool=[],keep=L.nextPid;for(let i=0;i<n;i++){const q=LG.genPlayer(L,null,{});delete L.players[q.id];
    q.ovr=clamp(Math.round(q.ovr+rnd(-4,9)),20,97);pool.push({name:q.name,pos:q.pos,ovr:q.ovr,age:q.age,yr:q.yr,off:q.off,def:q.def,key:'t'+i})}L.nextPid=keep;
  s.tryout={season:L.season,pool,signed:[]};return s.tryout}
const cutHit=(L,p)=>{const t=L.teams[L.staff.tid],on=new Set((t.slots||[]).concat(t.dslots||[]).filter(Boolean));return on.has(p.id)?-12:-6};
function trySign(L,key,cutId){const s=L.staff,st=tryState(L);if(!st||!st.tr)return 'closed';if(st.signed>=2)return 'full';const c=st.tr.pool.find(x=>x.key===key&&!x.taken),cut=L.players[cutId];
  if(!c||!cut||cut.team!==s.tid)return 'gone';const t=L.teams[s.tid];
  const hit=cutHit(L,cut);LG.removeFromTeam(L,cut);(cut.tx=cut.tx||[]).push({season:L.season,txt:`Cut by ${LG.tname(t)} after open tryouts`});
  const p=LG.genPlayer(L,c.pos,{name:c.name,ovr:c.ovr,age:c.age,yr:c.yr});if(c.off!=null){p.off=c.off;p.def=c.def}
  LG.addToTeam(L,p,s.tid,`Made the ${LG.tname(t)} at open tryouts`);LG.autoDepth(L,s.tid);c.taken=p.id;st.tr.signed.push(p.id);
  LG.log(L,[],`${p.name} (${p.pos}) makes the ${LG.tname(t)} at open tryouts. ${cut.name} is cut.`);psAdj(L,hit,`Cut ${cut.name}`);return 'ok'}
/* end of the season: moved players go home, suspensions end */
function relocEnd(L){const s=L.staff;if(!s)return;relocList(L).forEach(r=>{if(r.done)return;
  if(!r.busted&&r.method!=='house'){const p=L.players[r.pid];if(p&&p.team===s.tid&&L.teams[r.from]&&!L.teams[r.from].out){LG.addToTeam(L,p,r.from,`Moved back home after the season`);LG.log(L,[],`${r.name}'s family moves back home. He returns to the ${r.fromName}.`)}}
  r.done=true});s.seasonDone=L.season;setFlags(L)}
/* start of each season: fill the booster fund, parents' moods drift back toward the middle */
function seasonHook(L){const s=L.staff;if(s&&!s.retired&&contractOf(L)&&L.season>s.contract.end)resign(L,L.season-1); /* never answered the offers: re-signed */
  if(!relocLevel(L))return;boosterClub(L);if(s.ps==null)s.ps=65;else s.ps=Math.round(s.ps+(60-s.ps)*0.3);s.winBonus=0;setFlags(L)}


/* ---------- weekly scenes ----------
   After every week: a press conference in college and the pros (your answers move your standing, a player's
   reputation, or, for owners, fan support), and in youth leagues a parent, a player or a booster drops by, or you
   pick a player to work with (+1 overall). */
const ri2=(a)=>a[Math.floor(Math.random()*a.length)];
function lastGame(L,tid){const gs=(L.schedule||[]).flat().concat(L.po?(L.po.rounds||[]).flat():[]).filter(g=>g.r&&(g.h===tid||g.a===tid));const g=gs[gs.length-1];if(!g)return null;
  const me=g.h===tid?0:1,us=g.r.s[me],them=g.r.s[1-me],o=L.teams[me===0?g.a:g.h];
  /* our team's box score totals from that game, for scenes that talk about what happened */
  const bx={fga:0,fgm:0,xpa:0,xpm:0,flg:0,pint:0,fum:0};Object.values(g.bx||{}).forEach(b=>{if(b.t!==tid)return;for(const k in bx)bx[k]=k==='flg'?Math.max(bx.flg,b.flg||0):bx[k]+(b[k]||0)});
  return{won:us>them,lost:us<them,us,them,opp:o,id:g.id,bx,hasBx:!!g.bx}}
/* scenes that describe something specific in the last game only show up when it happened */
const EV_NEED={b16:lg=>lg.hasBx&&lg.bx.flg>=45&&lg.bx.fgm>0,b18:lg=>lg.hasBx&&lg.bx.pint+lg.bx.fum>=3,b31:lg=>lg.hasBx&&(lg.bx.fga-lg.bx.fgm)+(lg.bx.xpa-lg.bx.xpm)>=2};
function weekKey(L){return `${L.season}|${L.phase}|${L.phase==='regular'?L.week:(L.po?L.po.rounds.length:0)}`}
/* +1 to a player's displayed overall (raw ratings scale differently by age) */
function bumpOvr(L,p){const d0=LG.dsp(L,p.ovr);for(let i=0;i<6&&LG.dsp(L,p.ovr)<=d0&&p.ovr<99;i++){p.ovr++;if(p.off!=null)p.off=Math.min(99,p.off+1);if(p.def!=null)p.def=Math.min(99,p.def+1)}return LG.dsp(L,p.ovr)}

/* Pick an unseen scene from PF.EVENTS that fits this level, your role and the last result. Each one is marked seen
   for good, so nothing repeats; only after every fitting scene is used does the oldest one come back around. */
function libEvent(L,s,lg,o){const EV=PF.EVENTS;if(!EV||!EV.length)return null;const lv=o.lv,big=lv==='college'||lv==='pro',owner=s.role==='owner'&&big,boss=schBoss(s);
  const fits=e=>(!EV_NEED[e.id]||EV_NEED[e.id](lg))&&(e.when==='any'||(e.when==='win'&&lg.won)||(e.when==='loss'&&lg.lost))&&(owner?e.lv==='own':
    e.lv==='any'||(e.lv==='kid'&&(lv==='prek'||lv==='k2'))||(e.lv==='sch'&&['e35','elem','ms','hs'].includes(lv))||(e.lv==='hs'&&lv==='hs')||(e.lv==='ms'&&lv==='ms')||(e.lv==='rec'&&lv==='rec')||(e.lv==='big'&&big))&&!(big&&!owner&&e.kind==='parent')&&!(lv==='rec'&&(e.kind==='parent'||e.kind==='booster'&&e.lv!=='rec'))&&!(boss&&e.kind!=='parent'&&e.kind!=='booster');
  s.seenEv=s.seenEv||[];const seen=new Set(s.seenEv),all=EV.filter(fits);if(!all.length)return null;let pool=all.filter(e=>!seen.has(e.id));
  if(!pool.length){const ids=new Set(all.map(e=>e.id));const oldest=s.seenEv.find(id=>ids.has(id));s.seenEv=s.seenEv.filter(id=>id!==oldest);pool=all.filter(e=>e.id===oldest)}
  const e=ri2(pool);s.seenEv.push(e.id);
  const who=(e.kind==='parent'?(o.bench.length?ri2(o.bench):ri2(o.ps)):e.kind==='player'?ri2(o.starters.concat(o.bench)):ri2(o.starters.length?o.starters:o.ps));if(!who)return null;
  const sub=x=>bossTalk(s,String(x)).replace(/\{p\}/g,o.first(who)).replace(/\{opp\}/g,lg.opp.nick).replace(/\{team\}/g,o.t.nick);
  const par=e.kind==='parent'?`${ri2(['Mrs.','Mr.','Mrs.'])} ${who.name.split(' ').pop()}`:e.kind==='booster'?ri2(['Big Jim','Mr. Whitfield','Mrs. Abernathy','Hank','Dr. Pruitt','Buck','Mrs. Delgado','Coach Rourke (retired)']):null;
  return{kind:e.kind,who:owner?'owner':'coach',par,pid:who.id,q:sub(e.q),evId:e.id,choices:e.c.map(c=>({l:sub(c.l),r:sub(c.r),fx:{...c.fx,...(c.fx.ovr?{ovr:who.id}:{})}}))}}
function weeklyEvent(L){const s=L.staff;if(!s||s.fired||s.retired||suspended(L))return null;if(L.phase!=='regular'&&L.phase!=='playoffs')return null;
  if(L.phase==='regular'&&L.week<1)return null;const key=weekKey(L);if(s.wkKey===key)return null;s.wkKey=key;
  const tid=s.tid,t=L.teams[tid],lg=lastGame(L,tid);if(!lg||lg.id===s.wkGame)return null;s.wkGame=lg.id;const lv=L.level,tr=tierOf(lv),little=lv==='prek'||lv==='k2';
  const ps=LG.teamPlayers(L,tid),on=new Set((t.slots||[]).concat(t.dslots||[]).filter(Boolean)),starters=ps.filter(p=>on.has(p.id)&&p.pos!=='K'),bench=ps.filter(p=>!on.has(p.id)&&p.pos!=='K');
  const star=starters.slice().sort((a,b)=>b.ovr-a.ovr)[0]||ps[0];if(!star)return null;const nm=p=>p.name,first=p=>p.name.split(' ')[0];
  const base={tid,won:lg.won,lost:lg.lost,score:`${lg.us}-${lg.them}`,opp:LG.tname(lg.opp)};
  /* First choice: a scene from the big library (events.js) you haven't seen yet in this career. */
  const lib=libEvent(L,s,lg,{lv,little,starters,bench,ps,t,first});if(lib)return{...base,...lib};
  if(lv==='college'||lv==='pro'){
    const owner=s.role==='owner',R=[];
    if(owner){R.push({q:lg.won?`Big win over the ${lg.opp.nick}. Any message for the fans?`:`Tough loss to the ${lg.opp.nick}. Does the coach still have your confidence?`,
        c:lg.won?[{l:'Free hot dogs at the next home game!',r:'Fans love it.',fx:{fans:6,cash:-50000}},{l:"We're just getting started.",r:'The crowd likes the confidence.',fx:{fans:3}},{l:'Thanks for coming out.',r:'Polite. Forgettable.',fx:{fans:1}}]
               :[{l:'He has my full confidence.',r:'Some fans wanted more.',fx:{fans:-2}},{l:'Everything is on the table.',r:'The fan base appreciates the urgency.',fx:{fans:4}},{l:"I'm not answering that.",r:'Fans think you are hiding something.',fx:{fans:-3}}]});
      R.push({q:'Fans are complaining about ticket prices. Your response?',c:[{l:"We'll hold prices next year.",r:'Season ticket holders cheer.',fx:{fans:5}},{l:'You get what you pay for.',r:'That clip is going viral, and not in a good way.',fx:{fans:-6}},{l:'Come out and see the show.',r:'Fair enough, say the fans.',fx:{fans:1}}]});
      R.push({q:'Any plans for the stadium?',c:[{l:'Big things are coming. Stay tuned.',r:'Fans are buzzing.',fx:{fans:3}},{l:'The stadium is fine.',r:'Fans in the upper deck disagree.',fx:{fans:-2}},{l:"That's between us and the city.",r:'Nobody is sure what that means.',fx:{fans:0}}]})}
    else{
      if(lg.won)R.push({q:`${nm(star)} was great against the ${lg.opp.nick}. Is he the best ${star.pos} in the league?`,pid:star.id,
        c:[{l:'No doubt about it.',r:`${first(star)} hears it and walks a little taller.`,fx:{prep:8}},{l:"He's still got a lot to prove.",r:'Tough love. The media respects it.',fx:{prep:-4,rep:1}},{l:"It's a team game.",r:'Classic coach answer. Nobody is upset.',fx:{rep:2}}]});
      else R.push({q:`Rough one against the ${lg.opp.nick}. Is ${nm(star)} part of the problem?`,pid:star.id,
        c:[{l:"I've got his back. 100%.",r:`${first(star)} appreciates it. Some reporters roll their eyes.`,fx:{prep:6,rep:-1}},{l:'Everybody has to be better, starting with me.',r:'Accountability plays well.',fx:{rep:2}},{l:"We'll look at everything, including him.",r:`${first(star)} sees the clip. He's not happy.`,fx:{prep:-8,rep:1}}]});
      R.push({q:`The ${lg.opp.nick} said your team is soft. Response?`,c:[{l:'Tell them to come say it to our faces.',r:'Your players love it. The league office does not.',fx:{rep:-1,team:3}},{l:"We don't pay attention to that.",r:'Classy.',fx:{rep:2}},{l:"We'll answer on the field.",r:'A good quote for the back page.',fx:{rep:1}}]});
      const r=LG.rec(L,tid);if(r.l>r.w)R.push({q:'Fans are getting restless. Is your job safe?',c:[{l:"I'm not worried. We'll turn it around.",r:'Bold. Now you have to back it up.',fx:{rep:r.w+1>=r.l?1:-1}},{l:"That's above my pay grade.",r:'It sounds like you know something.',fx:{rep:-2}},{l:'Ask me in December.',r:'The room laughs. Good recovery.',fx:{rep:1}}]});
      const q2=ri2(starters.filter(p=>p!==star));if(q2)R.push({q:`Is ${nm(q2)} ready for a bigger role?`,pid:q2.id,c:[{l:'Absolutely. Watch this week.',r:`${first(q2)} is fired up.`,fx:{prep:6}},{l:"He's getting there.",r:'Fair and honest.',fx:{prep:1,rep:1}},{l:"Not yet. He knows what he needs to fix.",r:`${first(q2)} reads it and goes quiet.`,fx:{prep:-5}}]})}
    const e=ri2(R);return{...base,kind:'press',who:owner?'owner':'coach',q:e.q,pid:e.pid,choices:e.c}}
  const E=[],n=ri2(['Mrs.','Mr.','Mrs.']),k=p=>p?first(p):'';
  if(bench.length){const b=ri2(bench),st=starters.filter(p=>p.pos===b.pos)[0]||ri2(starters);
    E.push({kind:'parent',par:`${n} ${b.name.split(' ').pop()}`,pid:b.id,q:little?`Coach, ${k(b)} cried the whole ride home. He wants to play more. Can he play more?`:`Coach, ${k(b)} works hard every day. Why is ${st?k(st):'that other kid'} starting over him?`,
      choices:[{l:"I'll give him more reps in practice.",r:'The parent leaves happy. Word gets around.',fx:{ps:3}},{l:'Starters earn it in practice. Same as always.',r:'They are not happy. The other parents respect it, quietly.',fx:{ps:-3,rep:1}},{l:"Let's have him come talk to me himself.",r:'Fair. The parent nods.',fx:{ps:1}}]})}
  E.push({kind:'parent',par:`${n} ${ri2(ps).name.split(' ').pop()}`,q:little?'Coach, can the kids get juice boxes after every game, not just wins?':tr==='hs'?'Coach, practices are running late and the boys have homework. Can we end earlier?':'Coach, why do we keep throwing the ball on fourth down?',
    choices:little?[{l:'Juice boxes for everyone!',r:'The kids cheer. So do the parents.',fx:{ps:4}},{l:'Only after wins. It keeps them motivated.',r:'Some parents grumble.',fx:{ps:-2}},{l:'Ask the snack parent.',r:'Passing the buck. Classic.',fx:{ps:0}}]
      :tr==='hs'?[{l:"We'll end 30 minutes early.",r:'Parents appreciate it.',fx:{ps:3}},{l:'Champions are made at practice.',r:'They roll their eyes, but the team respects it.',fx:{ps:-2,rep:1}},{l:"Let's talk after the season.",r:'Kicked down the road.',fx:{ps:-1}}]
      :[{l:"Good question. I'll think about it.",r:'They feel heard.',fx:{ps:2}},{l:"Because I'm the coach.",r:'Oof. That one gets around.',fx:{ps:-3}},{l:'Want to help coach?',r:'They say no, but they appreciate the offer.',fx:{ps:1}}]});
  const pq=ri2(starters.concat(bench));if(pq)E.push({kind:'player',pid:pq.id,q:little?`Coach! Coach! Can I be the one who throws the ball?`:pq.pos==='QB'?`Coach, can we throw it deep more?`:`Coach, can I try playing quarterback at practice?`,
    choices:[{l:"Let's try it at practice.",r:`${k(pq)} runs off smiling.`,fx:{ps:2}},{l:'Stick to your spot for now.',r:`${k(pq)} nods. A little disappointed.`,fx:{ps:-1}},{l:'Earn it.',r:`${k(pq)} goes to run extra laps.`,fx:{ps:0}}]});
  if(lg.won){const amt=tr==='hs'?600:tr==='ms'?300:150,bn=ri2(['Big Jim','Mr. Whitfield','Mrs. Abernathy','Hank','Dr. Pruitt','Buck']);
    E.push({kind:'booster',par:bn,amt,q:`Great win over the ${lg.opp.nick}, Coach! The booster club voted to give the program an extra ${LG.money(amt)}.`,
      choices:[{l:'Thank them in front of the team.',r:'The boosters love the shout-out.',fx:{fund:amt,ps:2}},{l:'Put it in the booster fund.',r:'Money in the bank.',fx:{fund:amt}}]})}
  const work=starters.slice().sort(()=>Math.random()-0.5).slice(0,2),skill=p=>p.pos==='QB'?'his throwing motion':p.pos==='RB'?'holding onto the ball':p.pos==='WR'||p.pos==='TE'?'catching with his hands':p.pos==='K'?'his kicking form':'his footwork';
  if(work.length)E.push({kind:'work',q:little?'Practice time! Who do you want to help today?':'You have some extra time at practice this week. Who do you work with?',
    choices:work.map(p=>({l:`Work with ${k(p)} on ${skill(p)}`,r:`${k(p)} gets better. +1 overall.`,fx:{ovr:p.id}})).concat([{l:'Run the whole team through conditioning',r:'Everyone is tired. Parents like the effort.',fx:{ps:1}}])});
  const E2=schBoss(s)?E.filter(x=>x.kind==='parent'||x.kind==='booster').map(x=>({...x,q:bossTalk(s,x.q)})):E;if(!E2.length)return null;
  const e=ri2(E2);return{...base,...e}}
/* parents and boosters talk to an athletic director or school president by title, not as "Coach" */
function bossTalk(s,t){if(!schBoss(s))return t;const w=s.role==='gm'?'Director':'President';return t.replace(/\bCoach\b/g,w)}
/* apply a weekly choice */
/* scenes move parent support half as much as their raw numbers say (a +1 stays +1) */
const psHalf=v=>v?Math.sign(v)*Math.max(1,Math.round(Math.abs(v)/2)):0;
function weeklyApply(L,fx){const s=L.staff,out=[];if(!fx)return out;
  if(fx.ps){psAdj(L,psHalf(fx.ps),fx.why||'Weekly decision');if(s.role==='owner')bossAdj(L,psHalf(fx.ps),'Weekly decision')}
  if(fx.rep){s.rep=clamp(s.rep+fx.rep,0,100);out.push(`Standing ${fx.rep>0?'+':''}${fx.rep}`)}
  if(fx.fund&&L.level!=='pro'){if(s.fin&&fx.fund>0){s.fin.cash+=fx.fund;const x=ledger(L,s.fin);x.boost=(x.boost||0)+fx.fund}else s.fund=Math.max(0,(s.fund||0)+fx.fund)}
  if(fx.fans||fx.cash){const f=s.fin;if(f){f.fans=clamp((f.fans??50)+(fx.fans||0),0,100);if(fx.cash)f.cash+=fx.cash;if(fx.dog){const B=concBase(f),r=concRange(B.hotdog);concOf(f).hotdog=clamp(fx.dog,r[0],r[1])}}}
  if(fx.prep&&fx.pid){const p=L.players[fx.pid];if(p)p.rep=clamp((p.rep??50)+fx.prep,0,100)}
  if(fx.team){LG.teamPlayers(L,s.tid).forEach(p=>p.rep=clamp((p.rep??50)+fx.team,0,100))}
  if(fx.ovr){const p=L.players[fx.ovr];if(p)bumpOvr(L,p)}
  return out}
/* making the playoffs makes parents happy */
function poBonus(L){const s=L.staff;if(!psOn(L)||L.phase!=='playoffs'||s.poBonus===L.season)return;s.poBonus=L.season;const r=LG.rec(L,s.tid);if(r.seed)psAdj(L,3,'Made the playoffs')}

/* ---------- bring players from your old job ----------
   After a move, up to two former players can follow you, until your new team's first game. Same level: anyone still
   playing next year can transfer. Moving up: the ones moving up with you (8th graders to high school, high school
   seniors to college, college seniors to the pros). Each says yes or no once; starters and a strong reputation help. */
const UPS={prek:'k2',k2:'e35',e35:'ms',elem:'ms',ms:'hs',hs:'college',college:'pro'};
function formerFit(L,x){const f=L.staff.former,from=f.fromLevel,to=L.level,lvF=LG.LEVELS[from],lvT=LG.LEVELS[to];
  if(f.same){const p=L.players[x.id];if(!p||p.team!==f.fromTid)return null;if(lvF.years&&(p.yr||1)>=lvF.years&&L.phase==='offseason')return null;return{yr:p.yr,age:p.age}}
  if(from===to){if(lvF.years&&(x.yr||1)+1>lvF.years)return null;return{yr:lvF.years?(x.yr||1)+1:null,age:x.age+1}}
  if(UPS[from]===to){if(lvF.years&&from!=='prek'&&(x.yr||1)<lvF.years)return null;return{yr:lvT.years?1:null,age:x.age+1}}
  return null}
function formerOpen(L){const s=L.staff,f=s&&s.former;if(!f||f.closed||f.left<=0)return false;if(L.phase==='playoffs'||(L.phase==='regular'&&L.week>=1)){f.closed=true;return false}return true}
function formerList(L){const f=L.staff.former;if(!f)return[];return f.list.map(x=>({x,fit:formerFit(L,x),odds:Math.min(0.9,0.5+(x.starter?0.12:0)+(L.staff.rep||30)*0.004)}))}
function formerAsk(L,id){const s=L.staff,f=s.former;if(!formerOpen(L))return 'closed';const x=f.list.find(q=>q.id===id);if(!x||x.st)return 'done';const fit=formerFit(L,x);if(!fit)return 'nope';
  const odds=Math.min(0.9,0.5+(x.starter?0.12:0)+(s.rep||30)*0.004),me=L.teams[s.tid];
  if(Math.random()>odds){x.st='no';LG.log(L,[],`${x.name} decides to stay with the ${f.from}.`);return 'no'}
  let p;if(f.same){p=L.players[x.id];LG.addToTeam(L,p,s.tid,`Followed Coach ${s.name.split(' ').pop()} to the ${LG.tname(me)}`);LG.autoDepth(L,f.fromTid)}
  else if((p=Object.values(L.players).find(q=>q.fid===x.fid&&!q.retired))){const ot=p.team;if(ot!=null){LG.removeFromTeam(L,p);LG.autoDepth(L,ot)}LG.addToTeam(L,p,s.tid,`Followed Coach ${s.name.split(' ').pop()} to the ${LG.tname(me)}`)}
  else{p=LG.genPlayer(L,x.pos,{name:x.name,ovr:x.ovr,age:fit.age,yr:fit.yr,bd:x.bd});p.fid=x.fid;if(x.off!=null&&L.set.defense){p.off=x.off;p.def=x.def}
    if(L.set.salary)p.unsigned=true;LG.addToTeam(L,p,s.tid,`Followed Coach ${s.name.split(' ').pop()} from the ${f.from}`)}
  LG.autoDepth(L,s.tid);x.st='yes';f.left--;LG.log(L,[],`${x.name} follows Coach ${s.name} from the ${f.from} to the ${LG.tname(me)}.`);return 'yes'}
/* ---------- end of season: reputation, the hot seat, job offers ---------- */
const repTier=r=>r>=90?'Legend':r>=75?'In demand':r>=60?'Rising star':r>=45?'Respected':r>=25?'Unproven':'On thin ice';
const securityOf=s=>bossOn(s)?(bossVal(s)>=55?'Secure':bossVal(s)>=40?'Warm seat':'Hot seat'):s.role==='owner'?'You own the team':s.strikes>=2?'Hot seat':s.strikes===1?'Warm seat':'Secure';
function strength(L,tid){const ps=LG.teamPlayers(L,tid);return ps.length?ps.reduce((a,p)=>a+p.ovr,0)/ps.length:0}
function review(L){
  if(L.staff&&L.staff.retired)return;
  const s=L.staff,tid=s.tid,t=L.teams[tid],r=LG.rec(L,tid),wp=winPct(L,tid),res=r.result||'',lv=lvlOf(L.level);
  const champ=res==='Champion',ru=res==='Runner-up',po=!!res&&!/Missed/.test(res);
  s.yrs++;s.lvlYrs=(s.lvlYrs||0)+1;s.roleYrs=(s.roleYrs==null?s.yrs-1:s.roleYrs)+1;s.jobYrs=(s.jobYrs==null?s.lvlYrs-1:s.jobYrs)+1;if(s.age)s.age++;contractOf(L);staffPayday(L);
  const job=jobOf(s),lg=L.teams.filter(x=>!x.out),rk=(key,asc)=>{const r2=lg.map(x=>({id:x.id,v:LG.rec(L,x.id)[key]})).sort((a,b)=>asc?a.v-b.v:b.v-a.v);return r2.findIndex(x=>x.id===tid)};
  const n1=Math.max(1,lg.length-1),stS=job==='ST'?stRanks(L,lg,tid):null;
  // coordinators are judged on their unit only: OC points scored, DC points allowed, ST kicking
  const unitRank=job==='OC'?rk('pf'):job==='DC'?rk('pa',true):null,unitPct=stS?stS.pct:unitRank!=null?unitRank/n1:null;
  // head coaches: record, playoff wins and how far they went, and point differential
  const pw=playoffWins(L,tid),dRank=(()=>{const r2=lg.map(x=>{const q=LG.rec(L,x.id);return{id:x.id,v:q.pf-q.pa}}).sort((a,b)=>b.v-a.v);return r2.findIndex(x=>x.id===tid)})(),dPct=dRank/n1,diff=r.pf-r.pa;
  const before=s.rep,d=unitPct!=null?Math.round((0.5-unitPct)*36+(champ?3:0)):Math.round((wp-0.5)*22+(0.5-dPct)*12+(po?4:0)+pw*3+(ru?3:0)+(champ?8:0));
  s.rep=clamp(Math.round(s.rep*0.92+4+d),0,100);
  {const gp=Math.max(1,r.w+r.l+r.t);s.hist.push({job,div:divOf(L),season:L.season,level:L.level,team:LG.tname(t),w:r.w,l:r.l,t:r.t,result:res||'Missed playoffs',role:s.role,
    ppg:Math.round(r.pf/gp*10)/10,papg:Math.round(r.pa/gp*10)/10,oRank:rk('pf')+1,dRank:rk('pa',true)+1,nT:lg.length,diff:r.pf-r.pa})}
  const lines=[`The ${LG.tname(t)} went ${r.w}-${r.l}${r.t?'-'+r.t:''}. ${champ?'Champions!':ru?'Lost in the title game.':po?'Made the playoffs.':'Missed the playoffs.'}`];
  if(unitRank!=null)lines.push(`Your ${job==='OC'?'offense':'defense'} ranked ${ordinal(unitRank+1)} of ${lg.length} in points ${job==='OC'?'scored':'allowed'} (${job==='OC'?r.pf:r.pa}).`);
  if(stS)lines.push(`Special teams: ${stS.lines.join(' ')} Overall your unit ranked ${ordinal(stS.rank+1)} of ${lg.length}.`);
  if(job==='HC'){lines.push(`Point differential ${diff>=0?'+':''}${diff}, ${ordinal(dRank+1)} of ${lg.length}.${pw?` ${pw} playoff win${pw>1?'s':''}.`:''}`)}
  if(s.role!=='owner')lines.push(`Your reputation ${s.rep>=before?'rose':'dropped'} to ${s.rep} (${repTier(s.rep)}).`);
  if(s.fin){const f=s.fin,x=ledger(L,f),p=profitOf(x)-spentOf(x);
    lines.push(`The team ${p>=0?'made':'lost'} ${LG.money(Math.abs(p))} this season after construction. Cash on hand: ${LG.money(f.cash)}.`);
    openUp(f).forEach(l=>lines.push(l))}
  if(bossOn(s)&&s.firedNow!==L.season){const b0=bossVal(s);let dB;
    if(s.role==='coach')dB=(unitPct!=null?(0.5-unitPct):(wp-0.5)+(0.5-dPct)*0.3+(po?0.15:0)+pw*0.05)*40+(champ?10:0);
    else{const f=s.fin,x=ledger(L,f),p=profitOf(x)-spentOf(x);dB=(wp-0.5)*16+(po?3:0)+(champ?8:0)+(p>=0?5:-8)+(f.cash<0?-15:0)+((f.fans??50)-50)*0.15}
    dB+=(55-b0)*0.1;s.boss=clamp(Math.round(b0+dB),0,100);s.bossLast={d:Math.round(s.boss)-Math.round(b0),why:'Season review',season:L.season};
    lines.push(`${bossName(L,s)} support ${s.boss>=b0?'rose':'fell'} to ${Math.round(s.boss)} (${bossTier(s.boss).toLowerCase()}).`)}
  // the hot seat: only paid jobs (high school and up) fire people
  let fired=false;
  if(s.role!=='owner'){const youth=SCH.includes(lv)&&lv!=='hs';
    if(unitPct!=null){if(unitPct>(youth?0.8:0.75))s.strikes++;else if(unitPct<0.5)s.strikes=0}
    else{const hs=(wp-0.5)+(0.5-dPct)*0.3+(po?0.15:0)+pw*0.05;if(hs<(youth?-0.24:-0.18)&&!po)s.strikes++;else if(hs>=0||po)s.strikes=0}
    const limit=lv==='hs'?3:2;
    if(s.firedNow===L.season){fired=true;s.strikes=0;s.rep=clamp(s.rep-10,0,100);lines.push(s.firedBy?`You were fired midseason. ${bossName(L,s)} support fell to ${Math.round(s.boss)}.`:`You were fired midseason. Parent support fell to ${s.ps}.`);LG.log(L,[],`${LG.tname(t)} start their search for a new coach.`)}
    else if((bossOn(s)?s.boss<BOSS_FIRE:s.strikes>=limit)||(lv==='pro'&&wp<0.2&&s.lvlYrs>=2)){fired=true;s.strikes=0;s.rep=clamp(s.rep-10,0,100);lines.push(bossOn(s)?(lv==='pro'?`The owner fired you. The ${LG.tname(t)} want a new direction.`:lv==='college'||lv==='hs'?`The athletic director fired you. The ${LG.tname(t)} want a new direction.`:`The principal let you go. The ${LG.tname(t)} want a new coach.`):s.role==='gm'&&SCH.includes(lv)?`You've been let go. The school board wants a new athletic director.`:SCH.includes(lv)&&lv!=='hs'?`You've been let go. The ${LG.tname(t)} parents' board voted for a new coach.`:`You've been fired. The ${LG.tname(t)} want a new direction.`);
      LG.log(L,[],`${LG.tname(t)} fire ${titleOf(s).toLowerCase()} ${s.name}.`)}
    else if(bossOn(s)?s.boss<40:s.strikes)lines.push(bossOn(s)?`You're on the hot seat. ${bossName(L,s)} support is at ${Math.round(s.boss)}. Under ${BOSS_FIRE} at the end of a season and you're gone.`:s.strikes>=limit-1?'You\'re on the hot seat. Another bad year and you\'re gone.':SCH.includes(lv)&&lv!=='hs'?'Some parents are grumbling.':'Fans are getting restless.')}
  if(s.role==='owner'&&bossOn(s)&&s.boss<BOSS_FIRE){fired=true;s.boss=60;lines.push(`The ${bossName(L,s).toLowerCase()} voted you out. Time to find another school.`);LG.log(L,[],`The ${bossName(L,s).toLowerCase()} votes out ${titleOf(s).toLowerCase()} ${s.name}.`)}
  else if(s.role==='owner'&&bossOn(s)&&s.boss<40)lines.push(`The ${bossName(L,s).toLowerCase()} is losing patience. Under ${BOSS_FIRE} at the end of a season and you're out.`);
  s.fired=fired;
  const mv=canMove(L);
  s.offers=!mv?[]:(s.role==='owner'&&!bossOn(s)?[]:s.role==='coach'?coachOffers(L,champ,fired):makeOffers(L,champ,fired)).concat(roleOffers(L,fired)).slice(0,8);
  if(!mv&&s.contract)lines.push(`You're under contract through ${s.contract.end}. Other jobs can come calling once it's up or after 2 seasons here.`);
  else if(contractUp(L)&&!fired&&s.contract)lines.push(`Your contract is up. Take an offer, or stay and sign an extension.`);
  s.stakeOffer=stakeOffer(L);if(s.stakeOffer)lines.push(`The owners are offering you a piece of the team: ${(s.stakeOffer.pct*100).toFixed(2)}% at half price. See it on the Home tab.`);
  if(s.offers.length)lines.push(`${s.offers.length} job offer${s.offers.length>1?'s':''} came in. See them on the Home tab.`);
  s.review={season:L.season,lines};
}
/* ---------- staff earnings: your salary piles up in the bank, and the same shop the players use ---------- */
function staffBank(L){const s=L.staff;if(!s)return null;if(!s.bank)s.bank={cash:0,owned:[],pay:{}};return s.bank}
/* ---------- pay ----------
   Everyone with a salary (coaches, GMs/ADs, school and university presidents) is paid every week of the regular
   season: the season's salary split over its weeks. A pro owner owns the team (all of it, or his share if an
   investment group owns the rest): every week the team's new operating profit is his, unless he chooses to leave
   some or all of it in the team (s.payout: 1 take it all, 0.5 half, 0 reinvest everything). He can also put his own
   money back into the team any time. Ownership stakes pay their dividend once a season. */
const OWNER_PAY={kid:110000,ms:135000,hs:175000,college:1100000};
const salaryOf=(s,L)=>s.role==='owner'?(tierOf(lvlOf(L.level))==='pro'?0:OWNER_PAY[tierOf(lvlOf(L.level))]||0):(s.pay||0);
const ownPctOf=s=>s.ownPct==null?1:s.ownPct;
function staffWeek(L){const s=L.staff;if(!s||s.retired||L.phase!=='regular')return;if(L.level==='pro'&&s.fund)s.fund=0;if(PF.Crew){PF.Crew.weekPay(L);PF.Crew.discWeek(L)}djWeek(L);if(PF.R&&PF.R.garnishTick)PF.R.garnishTick(L,staffBank(L),staffIncome(L));if(PF.R&&PF.R.rentTick){const bk=staffBank(L);bk.owned=bk.owned||[];if(PF.F)PF.F.weekTick(L);PF.R.dueCheck(L,bk,s,s.name,()=>{s.rep=Math.max(0,(s.rep||0)-15)});PF.R.rentTick(L,bk);PF.R.rareTick(L,bk)}if(PF.W){PF.W.weekly(L);PF.W.bizWeek(L,staffBank(L))}
  /* endorsements: from high school up. A high-school coach or AD needs a big name (rep 75+ or a title) */
  if(PF.Endorse&&['hs','college','pro'].includes(lvlOf(L.level))){const t=L.teams[s.tid]||{},ti=(s.hist||[]).filter(x=>x.result==='Champion').length,rep=s.rep||30;
    const fame=lvlOf(L.level)==='hs'&&rep<75&&!ti?null:(rep-30)/60+ti*0.06+(winPct(L,s.tid)-0.5)*0.3;PF.Endorse.tick(L,s,staffBank(L),lvlOf(L.level),fame,t.town||(s.home&&s.home.town))}const b=staffBank(L),key=L.season+'_'+L.week;if(s.paidWk===key)return;s.paidWk=key;
  const sal=salaryOf(s,L),W=Math.max(1,L.schedule.length);if(sal){const w=Math.round(sal/W);b.pay[L.season]=(b.pay[L.season]||0)+w;b.cash+=w}
  if(s.role==='owner'&&s.fin&&tierOf(lvlOf(L.level))==='pro'){const f=s.fin,led=f.led[L.season],prof=led?profitOf(led):0,sw=(f.swept=f.swept||{}),gain=prof-(sw[L.season]||0);
    if(gain>0){const take=Math.round(gain*ownPctOf(s)*(s.payout??1));sw[L.season]=prof;if(take>0){f.cash-=take;b.cash+=take;(b.dist=b.dist||{})[L.season]=((b.dist||{})[L.season]||0)+take}}}}
function reinvest(L,amt){const s=L.staff,b=staffBank(L);if(!s||!s.fin)return{ok:false,msg:'Only owners can do that.'};amt=Math.min(Math.round(amt),b.cash);if(amt<=0)return{ok:false,msg:'No cash to put in.'};
  b.cash-=amt;s.fin.cash+=amt;(b.reinv=b.reinv||{})[L.season]=((b.reinv||{})[L.season]||0)+amt;LG.log(L,[],`${s.name} puts ${LG.money(amt)} of his own money into the ${LG.tname(L.teams[s.tid])}.`);return{ok:true,msg:`${LG.money(amt)} is in the team's account.`}}
/* ---------- owner loans and selling part of your team (pro owners) ----------
   Short on money? Borrow at 0% interest, up to a fifth of what your share of the team is worth, paid back in equal
   yearly payments (1-5 years) at the end of each season. A payment comes out of the team account first, then your
   own cash. If you can't cover it, you default: you have to sell a piece of the team at its full value to pay off
   everything you still owe. You can also sell part of the team any time (keep at least 5%), and the money goes to
   you or into the team account. */
const myVal=L=>{const s=L.staff;return teamValue(L,s.tid)*ownPctOf(s)};
const owed=s=>(s.loans||[]).reduce((a,l)=>a+l.left,0);
function loanRoom(L){const s=L.staff;if(!s||s.role!=='owner'||!s.fin||tierOf(lvlOf(L.level))!=='pro')return 0;return Math.max(0,LG.nice(myVal(L)*0.2-owed(s)))}
function takeOwnLoan(L,amt,yrs,dest){const s=L.staff,room=loanRoom(L);amt=Math.round(amt);yrs=clamp(Math.round(yrs)||3,1,5);
  if(amt<=0)return{ok:false,msg:'Pick an amount.'};if(amt>room)return{ok:false,msg:`You can borrow up to ${LG.money(room)} more.`};
  (s.loans=s.loans||[]).push({amt,left:amt,yrs,per:Math.ceil(amt/yrs),season:L.season});if(dest==='me')staffBank(L).cash+=amt;else s.fin.cash+=amt;
  LG.log(L,[],`${s.name} takes out a ${LG.money(amt)} loan (0% interest, ${yrs} yearly payment${yrs>1?'s':''}).`);return{ok:true,msg:`${LG.money(amt)} is in ${dest==='me'?'your account':'the team account'}. ${LG.money(Math.ceil(amt/yrs))} is due at the end of each season.`}}
function payLoan(L,i,amt){const s=L.staff,l=(s.loans||[])[i];if(!l)return{ok:false,msg:'Not found.'};const b=staffBank(L);amt=Math.min(l.left,amt==null?l.left:amt);
  if(b.cash+s.fin.cash<amt)return{ok:false,msg:'Not enough money.'};const fromMe=Math.min(b.cash,amt);b.cash-=fromMe;s.fin.cash-=amt-fromMe;l.left-=amt;if(l.left<=0)s.loans.splice(i,1);return{ok:true,msg:`Paid ${LG.money(amt)}.`}}
/* sell pct of the whole team (0.10 = 10%) at full value */
function sellOwn(L,pct,dest){const s=L.staff;if(!s||s.role!=='owner'||tierOf(lvlOf(L.level))!=='pro')return{ok:false,msg:'Only pro owners can sell part of the team.'};
  const have=ownPctOf(s);pct=Math.min(pct,have-0.05);if(pct<0.0049)return{ok:false,msg:'You have to keep at least 5% of the team.'};
  const v=LG.nice(teamValue(L,s.tid)*pct);s.ownPct=Math.round((have-pct)*10000)/10000;if(dest==='team')s.fin.cash+=v;else staffBank(L).cash+=v;
  (s.sold=s.sold||[]).push({season:L.season,pct,v});LG.log(L,[],`${s.name} sells ${(pct*100).toFixed(1)}% of the ${LG.tname(L.teams[s.tid])} for ${LG.money(v)}.`);
  return{ok:true,msg:`Sold ${(pct*100).toFixed(1)}% for ${LG.money(v)}. You own ${(s.ownPct*100).toFixed(1)}% now.`}}
/* end of the season: the yearly payment on each loan, or a forced sale */
function loanTick(L){const s=L.staff;if(!s||!(s.loans||[]).length||s.loanTick===L.season)return;s.loanTick=L.season;const b=staffBank(L);
  for(const l of s.loans.slice()){const due=Math.min(l.left,l.per);if(b.cash+s.fin.cash>=due){const ft=Math.min(Math.max(0,s.fin.cash),due);s.fin.cash-=ft;b.cash-=due-ft;l.left-=due}
    else{const rest=owed(s),val=teamValue(L,s.tid),pct=Math.min(ownPctOf(s)-0.01,rest/val);s.ownPct=Math.round((ownPctOf(s)-pct)*10000)/10000;s.loans=[];
      LG.log(L,[],`${s.name} misses a loan payment and has to sell ${(pct*100).toFixed(1)}% of the ${LG.tname(L.teams[s.tid])} to pay off ${LG.money(rest)}.`);
      if(PF.R&&PF.R.repossess){const bk=staffBank(L);bk.owned=[];bk.rent=null;bk.rareOffer=null}s.rep=Math.max(0,(s.rep||0)-10);
      LG.pushScene(L,{k:'default',pct,rest,tid:s.tid});return}}
  s.loans=s.loans.filter(l=>l.left>0)}
/* every pro team's value, most valuable first */
function valuations(L){if(tierOf(lvlOf(L.level))!=='pro')return[];return L.teams.filter(t=>!t.out).map(t=>({tid:t.id,v:teamValue(L,t.id)})).sort((a,b)=>b.v-a.v)}
/* what you make in a season (for how much you can borrow) */
/* ---------- your main job (youth coaches and staff, below high school: coaching is a volunteer gig) ----------
   Pay is about the US median for the job. The more demanding the job, the less time you have for football: it takes
   away from your coach overall (0 to 10 points) for as long as you hold it. */
const DAYJOBS=[['retail','Store manager',52e3,2],['mech','Auto mechanic',50e3,2],['realtor','Real estate agent',58e3,1],['teacher','Teacher',66e3,2],['plumb','Plumber',63e3,2],['elec','Electrician',64e3,2],['truck','Truck driver',56e3,4],['fire','Firefighter',58e3,3],['police','Police officer',75e3,4],['rest','Restaurant manager',64e3,4],['acct','Accountant',81e3,3],['nurse','Nurse',88e3,4],['engr','Engineer',103e3,3],['sales','Sales manager',135e3,3],['soft','Software engineer',132e3,3],['pharm','Pharmacist',136e3,3],['biz','Small business owner',90e3,5],['dent','Dentist',170e3,4],['lawyer','Lawyer',150e3,5],['doctor','Doctor',240e3,5]];
const DJ_LV=['prek','k2','e35','elem','ms'],DJ_HIT=[0,1,2,4,7,10];
const djOn=L=>!!(L.staff&&!L.staff.retired&&DJ_LV.includes(L.level));
const djOf=L=>{const s=L.staff;return djOn(L)&&s.dayJob?DAYJOBS.find(j=>j[0]===s.dayJob):null};
function djTake(L,k){const s=L.staff,j=DAYJOBS.find(x=>x[0]===k);if(!djOn(L)||!j)return{ok:false,msg:'Not available.'};if(s.dayJob===k)return{ok:false,msg:'That\'s already your job.'};if(s.djSeason===L.season&&s.dayJob)return{ok:false,msg:'One job change a season.'};s.dayJob=k;s.djSeason=L.season;return{ok:true,msg:`You're now a ${j[1].toLowerCase()}. ${PF.L.money(j[2])} a year.`}}
function djQuit(L){const s=L.staff;s.dayJob=null;return{ok:true,msg:'You quit your job.'}}
function djHit(L){const j=djOf(L);return j?DJ_HIT[j[3]]:0}
function djWeek(L){const j=djOf(L);if(!j)return;const b=staffBank(L),n=Math.max(1,(L.schedule||[]).length||10),amt=Math.round(j[2]/n);b.cash+=amt;(b.djPay=b.djPay||{})[L.season]=((b.djPay||{})[L.season]||0)+amt}
function staffIncome(L){const s=L.staff,b=staffBank(L),dj=djOf(L);return (dj?dj[2]:0)+(salaryOf(s,L)||0)+(s.deals||[]).reduce((a,d)=>a+d.amt,0)+(s.role==='owner'?((b.dist||{})[L.season-1]||(b.dist||{})[L.season]||0):0)+(salaryOf(s,L)?0:400)}
/* volunteer coaches and ADs: the parents pass the hat at the end of the season. A little something, more after a
   good year, never anything like a paid job. */
function parentTips(L){const s=L.staff;if(!s||s.retired||salaryOf(s,L)>0||s.role==='owner'||s.tipSeason===L.season)return;s.tipSeason=L.season;const b=staffBank(L),wp=winPct(L,s.tid),r=LG.rec(L,s.tid);
  const tip=Math.round((120+wp*380+(r.result==='Champion'?300:0)+(s.ps||60)*2)/10)*10;b.cash+=tip;(b.tips=b.tips||{})[L.season]=tip;LG.pushScene(L,{k:'tips',tip,tid:s.tid});LG.log(L,[],`The parents chip in ${LG.money(tip)} for ${s.name} at the end of the season.`)}
function staffPayday(L){const s=L.staff;if(!s)return;if(PF.W){PF.W.seasonEnd(L);PF.W.elections(L)}stakesTick(L);loanTick(L);if(PF.INDY)PF.INDY.tick(L,staffBank(L));parentTips(L);if(PF.F)PF.F.seasonTick(L);if(PF.W){PF.W.bizSeasonEnd(L,staffBank(L));PF.W.peTick(L,staffBank(L))}{const bk=staffBank(L);bk.nwH=bk.nwH||{};bk.nwH[L.season]=staffNet(L)}
  if(PF.R&&PF.R.loanTickP)PF.R.loanTickP(L,staffBank(L),s,s.name,()=>{s.rep=Math.max(0,(s.rep||0)-15)});if(PF.Endorse)PF.Endorse.seasonEnd(L,s,staffBank(L))}
/* ---------- contracts ----------
   Every job but owner comes with a contract: a salary and a number of seasons. New offers only come once the
   contract is up or after 2 seasons on the job (or if you're fired). Stay when your contract is up and you re-sign
   with a raise that follows your reputation. */
const CYRS=lv=>{const t=tierOf(lvlOf(lv));return t==='pro'||t==='college'?ri(3,5):ri(1,3)};
function contractOf(L){const s=L.staff;if(s.role==='owner'&&tierOf(lvlOf(L.level))==='pro')return null;
  if(!s.contract)s.contract={start:L.season,end:L.season,pay:salaryOf(s,L)};return s.contract}
const contractUp=L=>{const c=contractOf(L);return !c||L.season>=c.end};
const canMove=L=>{const s=L.staff;return !!s.fired||contractUp(L)||(s.jobYrs||0)>=2};
function resign(L,now=L.season){const s=L.staff,c=contractOf(L);if(!c||now<c.end||s.fired)return false;const yrs=CYRS(L.level),raise=1+clamp(0.03+((s.rep||50)-50)/250,-0.05,0.25);
  if(s.role!=='owner')s.pay=LG.nice((s.pay||0)*raise);s.contract={start:now+1,end:now+yrs,pay:salaryOf(s,L)};
  LG.log(L,[],`${s.name} signs a ${yrs}-year extension with the ${LG.tname(L.teams[s.tid])}${s.pay?` at ${LG.money(s.pay)} a year`:''}.`);return true}
/* ---------- asking for an extension (any time, once a season) ----------
   The team looks at your reputation and how this season is going. Say yes and it adds 1-5 seasons (by level) and,
   for salaried jobs, a raise. */
function askExt(L){const s=L.staff,c=contractOf(L);if(!c)return{ok:false,msg:'You own the team. No contract to extend.'};if(s.extAsk===L.season)return{ok:false,msg:'You already asked this season.'};
  s.extAsk=L.season;const sc=(s.rep||40)+(winPct(L,s.tid)-0.5)*40;
  if(sc<45){s.extOffer=null;return{ok:false,msg:'They want to see more from you first. Ask again next season.'}}
  s.extOffer={season:L.season,add:CYRS(L.level),pay:s.role==='owner'?salaryOf(s,L):LG.nice((s.pay||0)*(1.03+(sc-45)/200))};return{ok:true,msg:'They made you an offer.'}}
function takeExt(L){const s=L.staff,o=s.extOffer,c=contractOf(L);if(!o||!c)return{ok:false,msg:'That offer is gone.'};
  c.end=Math.max(c.end,L.season)+o.add;if(s.role!=='owner')s.pay=o.pay;c.pay=salaryOf(s,L);s.extOffer=null;
  LG.log(L,[],`${s.name} signs an extension with the ${LG.tname(L.teams[s.tid])} through ${c.end}${s.pay&&s.role!=='owner'?`, ${LG.money(s.pay)} a year`:''}.`);return{ok:true,msg:`Extended through ${c.end}.`}}
/* ---------- retiring (any time) ---------- */
function retireStaff(L){const s=L.staff;if(!s||s.retired)return false;s.retired=true;s.retiredSeason=L.season;s.offers=null;s.stakeOffer=null;
  const t=L.teams[s.tid];if(t){t.ctrl=false;delete t.auto;delete t.sim;delete t.boost;LG.setMode(L,t,true)}
  LG.log(L,[],`${s.name} retires after ${Math.max(1,s.yrs)} season${s.yrs===1?'':'s'}${s.age?` at age ${s.age}`:''}.`);return true}
/* ---------- ownership stakes ----------
   Pro teams only (schools and colleges aren't for sale). A GM, and sometimes a coach, gets offered a sliver of the
   team he works for: what his savings can cover, up to 2% for a GM and 1% for a coach, at half price. Stakes are
   locked for 3 seasons, then can be sold at full value. Each season a stake's team value grows (or dips) and pays a
   dividend of about 1.2% of its value. */
function teamValue(L,tid){if(tierOf(lvlOf(L.level))!=='pro')return 0;const f=finOf(L,tid),wp=winPct(L,tid);
  return LG.nice(5.6e9*Math.pow(1.07,Math.max(0,L.season-2026))*mktOf(L,tid,f&&f.tier==='pro'?f:{tier:'pro'})*(0.92+wp*0.16))}
const stakeVal=k=>Math.round(k.pct*k.val);
function stakesTick(L){const s=L.staff,b=staffBank(L);(s.stakes||[]).forEach(k=>{if(k.tick===L.season)return;k.tick=L.season;if(k.season===L.season)return;
  k.val=LG.nice(k.val*(1.02+Math.random()*0.09));const dv=Math.round(stakeVal(k)*0.012);b.cash+=dv;k.divs=(k.divs||0)+dv;(b.divs=b.divs||{})[L.season]=((b.divs||{})[L.season]||0)+dv})}
function stakeOffer(L){const s=L.staff;if(!s||s.role==='owner'||s.fired||tierOf(lvlOf(L.level))!=='pro')return null;
  const gm=s.role==='gm',ry=s.roleYrs||0;if(ry<(gm?1:2))return null;
  if(Math.random()>(gm?0.45:0.2)+Math.max(0,(s.rep||0)-50)/200)return null;
  const b=staffBank(L),val=teamValue(L,s.tid),cap=gm?0.02:0.01,pct=Math.floor(Math.min(cap,b.cash*0.7/(val*0.5))*2000)/2000;
  if(pct<0.0005)return null;return{season:L.season,team:LG.tname(L.teams[s.tid]),pct,val,price:LG.nice(val*pct*0.5),full:LG.nice(val*pct)}}
function stakeBuy(L){const s=L.staff,o=s.stakeOffer,b=staffBank(L);if(!o)return{ok:false,msg:'That offer is gone.'};if(b.cash<o.price)return{ok:false,msg:`You need ${LG.money(o.price-b.cash)} more.`};
  b.cash-=o.price;(s.stakes=s.stakes||[]).push({team:o.team,pct:o.pct,paid:o.price,val:o.val,season:L.season,lock:L.season+3,tick:L.season,divs:0});s.stakeOffer=null;
  LG.log(L,[],`${s.name} buys ${(o.pct*100).toFixed(2)}% of the ${o.team} for ${LG.money(o.price)} (half the ${LG.money(o.full)} it's worth).`);return{ok:true,msg:`You own ${(o.pct*100).toFixed(2)}% of the ${o.team}!`}}
function stakeSell(L,i){const s=L.staff,k=(s.stakes||[])[i],b=staffBank(L);if(!k)return{ok:false,msg:'Not found.'};if(L.season<k.lock)return{ok:false,msg:`Locked until after the ${k.lock-1} season.`};
  const v=stakeVal(k);b.cash+=v;s.stakes.splice(i,1);LG.log(L,[],`${s.name} sells his ${(k.pct*100).toFixed(2)}% of the ${k.team} for ${LG.money(v)}.`);return{ok:true,msg:`Sold for ${LG.money(v)}.`}}
function staffBuy(L,cat,k,o){const b=staffBank(L),R=PF.R,it0=R&&R.itemOf(cat,k);if(!it0)return{ok:false,msg:'Not found.'};const it={...it0,price:R.locPrice(it0.price,o&&o.loc)},stx=PF.TAX&&PF.TAX.salesTax?PF.TAX.salesTax(L,cat,it.price,o&&o.loc).tax:0;if(b.cash<it.price+stx)return{ok:false,msg:`You need ${LG.money(it.price+stx-b.cash)} more${stx?' (with tax)':''}.`};
  b.cash-=it.price+stx;if(stx){(b.salesTax=b.salesTax||{})[L.season]=((b.salesTax||{})[L.season]||0)+stx}b.owned.push({cat,k,season:L.season,paid:it.price,...(o&&o.loc?{loc:o.loc}:{})});LG.log(L,[],`${L.staff.name} bought: ${it.n} (${LG.money(it.price)}).`);return{ok:true,msg:`You bought: ${it.n}!`}}
function staffSell(L,i){const b=staffBank(L),R=PF.R,o=b.owned[i];if(!o)return{ok:false,msg:'Not found.'};const v=R.valueOf(L,o);if(!v)return{ok:false,msg:'That one was a gift. It can\'t be sold.'};
  b.owned.splice(i,1);b.cash+=v;const it=R.itemOf(o.cat,o.k);return{ok:true,msg:`Sold ${it?it.n:'it'} for ${LG.money(v)}.`}}
function staffNet(L){const b=staffBank(L),R=PF.R;return b?(PF.W?PF.W.bizNet(L,b)+PF.W.peVal(b):0)-(R.owedP?R.owedP(b):0)-(L.staff.loans||[]).reduce((a,l)=>a+l.left,0)+b.cash+b.owned.reduce((a,o)=>a+R.valueOf(L,o),0)+((L.staff.stakes||[]).reduce((a,k)=>a+stakeVal(k),0))+(b.inv||[]).reduce((a,x)=>a+Math.round(x.pct*x.val),0)+(PF.W?PF.W.stockVal(L,b):0):0}
function playoffWins(L,tid){if(!L.po)return 0;const gs=(L.po.rounds||[]).flat().concat(L.po.final?[L.po.final]:[]);let n=0;
  gs.forEach(g=>{if(g&&g.r&&(g.h===tid||g.a===tid)&&(g.r.s[0]>g.r.s[1]?g.h:g.a)===tid)n++});return n}
/* A team's kicking numbers this season, from its players' stat lines. */
function stTeam(L,tid){const o={fga:0,fgm:0,ko:0,kost:0,pn:0,pst:0,pi20:0,f40a:0,f40m:0,f50a:0,f50m:0};
  Object.values(L.players).forEach(p=>{const x=p.s&&p.s[L.season];if(!x||!x.reg||!x.tm||x.tm[x.tm.length-1]!==tid)return;Object.keys(o).forEach(k=>o[k]+=x.reg[k]||0)});return o}
function stRanks(L,lg,tid){const all=lg.map(t=>({id:t.id,...stTeam(L,t.id)})),n=Math.max(1,lg.length-1),me=all.find(x=>x.id===tid);
  const rk=(f,asc)=>{const v=all.map(x=>({id:x.id,v:f(x)})).sort((a,b)=>asc?a.v-b.v:b.v-a.v);return v.findIndex(x=>x.id===tid)};
  const fg=x=>x.fga?x.fgm/x.fga:0.75,ko=x=>x.ko?x.kost/x.ko:30,pn=x=>x.pn?x.pst/x.pn:25;
  const a=rk(fg),b=rk(ko,true),c=rk(pn,true),pct=(a*0.45+b*0.25+c*0.3)/n,ord=k=>ordinal(k+1);
  return{pct,rank:Math.round(pct*n),lines:[`Field goals ${me.fgm}/${me.fga} (${ord(a)}).`,me.ko?`Kickoffs: opponents started at their ${Math.round(me.kost/me.ko)} on average (${ord(b)}).`:'',me.pn?`Punts: opponents started at their ${Math.round(me.pst/me.pn)}, ${me.pi20} inside the 20 (${ord(c)}).`:''].filter(Boolean)}}
/* A special teams coordinator's weekly focus: bonuses for his team's kicks in simmed games. */
function stAdj(L,tid){const s=L.staff;if(!s||jobOf(s)!=='ST'||tid!==s.tid)return null;
  return{balanced:{fg:0.04,ko:0.06,pn:2},fg:{fg:0.12,ko:0,pn:0},pin:{fg:0,ko:0.15,pn:6}}[s.stPlan||'balanced']}
function setStPlan(L,p){if(STPLANS[p])L.staff.stPlan=p}
function payFor(s,level,stars,div,job){const b=((PAY[s.role]||{})[level]||0)*(job&&job!=='HC'?0.45:1);return b?LG.nice(b*(0.75+stars*0.12)*(div===1?1.15:div===2?0.9:1)):0}
const ordinal=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
/* Coach offers. Head coaches can skip levels in youth football (Pre-K straight to middle school; a great elementary
   coach straight to high school), but only high school coaches reach college, and usually as a coordinator. */
const LV=['prek','k2','e35','ms','hs','college','pro'];
/* Moving up the front office. A coach with two seasons in can be offered his team's GM job (his school's athletic
   director below college). A GM/AD with a season in, and now and then a former player who has coached or run a
   front office for a season, can be offered the top job: school or university president, or in the pros,
   managing owner of a team an investment group is buying. */
const roleLab=(role,level)=>role==='gm'?(SCH.includes(lvlOf(level))?'Athletic director':'General manager'):role==='owner'?(lvlOf(level)==='college'?'University president':SCH.includes(lvlOf(level))?'School president':'Managing owner'):'Coach';
function gmOffer(L){const s=L.staff,lv=lvlOf(L.level),t=L.teams[s.tid];return{level:L.level,squad:L.set.squad,role:'gm',div:divOf(L),tid:s.tid,city:t.city,nick:t.nick,town:t.town,stars:3,own:true,
  why:SCH.includes(lv)?'Athletic director at your school':'General manager of your team',pay:LG.nice((PAY.gm[lv]||0)*1.05),yrs:lv==='pro'||lv==='college'?ri(3,5):1}}
function ownerOffer(L){const s=L.staff,lv=lvlOf(L.level),pro=lv==='pro',pool=L.teams.filter(x=>!x.out&&x.id!==s.tid),t=pro&&pool.length?pool[ri(0,pool.length-1)]:L.teams[s.tid];
  const pct=pro?ri(10,25)/100:null;
  return{level:L.level,squad:L.set.squad,role:'owner',ownPct:pct,div:divOf(L),tid:t.id,city:t.city,nick:t.nick,town:t.town,stars:3,own:!pro,
    why:pro?`An investment group is buying the team and wants you to run it, with ${Math.round(pct*100)}% of it yours`:lv==='college'?'The board wants you as university president':'The board wants you as school president',pay:0,yrs:pro||lv==='college'?ri(3,5):1}}
/* Changing roles: offers from your own team, other teams in your league and other levels, up and down. A coach can
   move to the front office (GM, or athletic director below college); a GM/AD can go back to coaching or move up to
   president (school/college) or, rarely, managing owner (pros); a school or university president can step down to AD
   or coach. Never back to player. Owning a pro team outright isn't offered: you buy in with stakes or get brought in
   by an investment group. */
function roleOffers(L,fired){const s=L.staff,lv=lvlOf(L.level),li=LV.indexOf(lv),rep=s.rep||40,ry=s.roleYrs||0,out=[],sch=SCH.includes(lv),R=x=>Math.random()<x,bonus=Math.max(0,rep-50)/200;
  const others=L.teams.filter(t=>!t.out&&t.id!==s.tid),up=LV[li+1],dn=li>0?LV[li-1]:null;
  const mk=(role,where,why,stars=3,job)=>{let t,level=L.level,tid=null;
    if(where==='own'){if(fired)return;t=L.teams[s.tid];tid=s.tid}
    else if(where==='other'){if(!others.length)return;t=others[ri(0,others.length-1)];tid=t.id}
    else{level=where;if(!level||level==='pro'&&role==='owner')return;t=SCH.includes(level)?realSchool(s.home,level,divOf(L)||1):level==='college'&&PF.CFB?PF.CFB.pick(rep>=70?'fbs':'fcs'):LG.randTeams(1)[0]}
    const l2=lvlOf(level),dv=SCH.includes(l2)?(where==='own'||where==='other'?divOf(L)||1:rep>=60?1:2):0;
    const o={level,squad:l2==='hs'?(lv==='hs'&&where!==level?L.set.squad:'vs'):undefined,role,job:role==='coach'?(job||'HC'):undefined,div:dv,tid,city:t.city,nick:t.nick,town:t.town,tier:t.tier,stars,own:where==='own',why};
    if(role==='owner'&&l2==='pro')Object.assign(o,ownerOffer(L),{why});
    o.pay=role==='owner'?0:role==='gm'?LG.nice((PAY.gm[l2]||0)*(0.85+stars*0.08)):payFor({role:'coach'},l2,stars,dv,o.job);o.yrs=role==='owner'&&l2==='pro'?0:CYRS(level);out.push(o)};
  const T=r=>roleLab(r,L.level);
  if(s.role==='coach'){
    if(ry>=2&&rep>=42&&R(0.35+bonus))mk('gm','own',sch?'Athletic director at your school':'General manager of your team');
    if(ry>=2&&rep>=48&&R(0.25+bonus))mk('gm','other',`${T('gm')} of another team`);
    if(ry>=2&&up&&rep>=62&&R(0.12+bonus))mk('gm',up,`${roleLab('gm',up)}, a level up`,4);
    if(ry>=1&&dn&&R(0.1))mk('gm',dn,`${roleLab('gm',dn)}, a level down`,2);
    if(s.formerPlayer&&ry>=1&&R(0.12+bonus))mk('owner',sch||lv==='college'?'own':'other',sch||lv==='college'?`${roleLab('owner',L.level)}: the board wants you`:'An investment group wants you to run a team');
  }
  if(s.role==='gm'){
    if(R(0.2))mk('coach','own','Head coach of your own team');
    if(R(0.25+bonus))mk('coach','other','Head coach of another team');
    if(dn&&R(0.12))mk('coach',dn,'Head coach, a level down',2);
    if(up&&rep>=60&&R(0.18+bonus))mk('gm',up,`${roleLab('gm',up)}, a level up`,4);
    if(ry>=1){if(sch||lv==='college'){if(R(0.28+bonus))mk('owner','own',`${roleLab('owner',L.level)} at your school`);if(R(0.15+bonus))mk('owner','other',`${roleLab('owner',L.level)} at another school`);if(up&&up!=='pro'&&R(0.08+bonus))mk('owner',up,`${roleLab('owner',up)}, a level up`,4)}
      else if(R(0.08+bonus))mk('owner','other','An investment group wants you to run a team')}
  }
  if(s.role==='owner'&&bossOn(s)){
    if(R(0.25))mk('gm','other',`${T('gm')} at another school`);
    if(R(0.15))mk('coach','other','Head coach at another school');
    if(R(0.15+bonus))mk('owner','other',`${roleLab('owner',L.level)} at another school`);
  }
  return out}
function coachOffers(L,champ,fired){
  const s=L.staff,job=jobOf(s),lv=lvlOf(L.level),li=LV.indexOf(lv),div=divOf(L),rep=s.rep+(champ?8:0),yrs=s.lvlYrs||0,sch=l=>SCH.includes(l),out=[];
  const team=(level,j,dv)=>level==='college'&&PF.CFB?PF.CFB.pick(rep>=70||j==='HC'?'fbs':'fcs'):sch(level)?realSchool(s.home,level,dv):LG.randTeams(1)[0];
  const jv=lv==='hs'&&L.set.squad==='jv';
  const C2=[];const add=(level,j,dv,need,why,minY=1,squad)=>C2.push({level,job:j,div:dv,need,why,minY,squad:level==='hs'?(squad||(lv==='hs'?L.set.squad:'jv')):undefined});
  if(job==='HC'){
    if(sch(lv)&&div===2)add(lv,'HC',1,38+li*4,'Promotion to Division 1');
    if(sch(lv)&&lv!=='hs'){const top=lv==='prek'?3:lv==='k2'||lv==='e35'?(rep>=78?4:3):4;
      for(let j=li+1;j<=top;j++)add(LV[j],'HC',null,[0,38,42,46,58][j]+(j-li-1)*6,`Head coach in ${lab(LV[j]).toLowerCase()}`)}
    if(jv)add('hs','HC',div,46,'Varsity head coach',1,'vs');
    if(lv==='hs'&&!jv){add('college','OC',0,56,'College offensive coordinator');add('college','DC',0,56,'College defensive coordinator');add('college','ST',0,50,'College special teams coordinator');add('college','HC',0,86,'Straight to college head coach!')}
    if(lv==='college'){add('pro','OC',0,70,'Pro offensive coordinator',2);add('pro','DC',0,70,'Pro defensive coordinator',2);add('pro','ST',0,64,'Pro special teams coordinator',2);add('pro','HC',0,88,'Straight to pro head coach!',2)}
  }else{
    add(lv,'HC',sch(lv)?div:0,{prek:34,k2:38,e35:42,ms:48,hs:56,college:66,pro:76}[lv],'Promoted to head coach');
    if(sch(lv)&&div===2)add(lv,job,1,44,'Promotion to Division 1');
    if(jv)add('hs',job,div,46,`Varsity ${JOBS[job].toLowerCase()}`,1,'vs');
    const nx=jv?null:{prek:'k2',k2:'e35',e35:'ms',ms:'hs',hs:'college',college:'pro'}[lv];if(nx)add(nx,job,null,{k2:36,e35:40,ms:44,hs:50,college:64,pro:72}[nx],`${JOBS[job]} in ${lab(nx).toLowerCase()}`,nx==='pro'?2:1);
    if(lv==='prek'&&rep>=56)add('ms',job,null,52,`${JOBS[job]} in middle school`);
  }
  // special teams coordinator jobs exist at every level: a step up for youth head coaches, a sideways move for coordinators
  const nxl={prek:'k2',k2:'e35',e35:'ms',ms:'hs',hs:'college',college:'pro'}[lv],STN={prek:30,k2:34,e35:38,ms:42,hs:48,college:58,pro:68};
  if(job==='HC'&&sch(lv)&&lv!=='hs'&&nxl)add(nxl,'ST',null,STN[nxl],`Special teams coordinator in ${lab(nxl).toLowerCase()}`);
  if(job==='OC'||job==='DC')add(lv,'ST',sch(lv)?div:0,STN[lv],'Special teams coordinator');
  if(fired&&job!=='ST')add(lv,'ST',sch(lv)?2:0,0,'Special teams coordinator: a fresh start');
  /* Promotions usually come from your own school: 70% of school jobs are at your school (same town), and those need
     6 less reputation and always show up. Moving to another school still happens. */
  if(!fired)C2.forEach(c=>{const own=sch(c.level)&&sch(lv)&&(c.squad==='vs'&&jv||Math.random()<0.7),need=c.need-(own?6:0);
    if(rep<need||yrs<c.minY||(!own&&Math.random()>=0.85))return;
    const dv=c.div==null?(sch(c.level)?(own?div||1:rep>=c.need+15?1:2):0):c.div,hs=own?homeSchool(L,c.level):null,t=hs||team(c.level,c.job,dv);
    const sameTeam=!!hs&&c.level===L.level&&(c.squad||null)===(L.set.squad||null)&&dv===div;
    out.push({level:c.level,job:c.job,div:dv,squad:c.squad,town:t.town,tier:t.tier,city:t.city,nick:t.nick,...(sameTeam?{tid:s.tid}:{}),own:!!hs,stars:clamp(Math.round(2+(rep-c.need)/8+rnd(-1,1)),1,5),why:c.why})});
  // the same job at another team in your league
  const others=L.teams.filter(t=>t.id!==s.tid&&!t.out).map(t=>({t,str:strength(L,t.id)})).sort((a,b)=>b.str-a.str);
  const nSame=fired?1:rep>=65?2:rep>=40?1:Math.random()<0.35?1:0,pool=fired||rep<45?others.slice(Math.floor(others.length/2)):rep>=70?others:others.slice(Math.floor(others.length/4));
  for(let k=0;k<nSame&&pool.length;k++){const o=pool.splice(ri(0,pool.length-1),1)[0],rank=others.indexOf(o);
    out.push({level:L.level,squad:L.set.squad,job:fired&&job==='HC'&&COORD_LV.includes(lv)?['OC','DC','ST'][ri(0,2)]:job,div,tid:o.t.id,city:o.t.city,nick:o.t.nick,stars:clamp(5-Math.floor(rank/Math.max(1,others.length/5)),1,5),why:fired?'A fresh start':rank<others.length/3?'A contender':'A rebuild'})}
  if(fired&&li>0){const dl=LV[li-1],t=team(dl,null,2);out.push({level:dl,town:t.town,job:job!=='HC'&&!COORD_LV.includes(dl)?'HC':job,div:sch(dl)?2:0,city:t.city,nick:t.nick,stars:ri(1,3),why:`A step down to ${lab(dl).toLowerCase()}`})}
  out.forEach(o=>{o.pay=payFor(s,o.level,o.stars,o.div,o.job);o.yrs=['college','pro'].includes(o.level)?ri(3,5):1});
  const rankOf=o=>LV.indexOf(lvlOf(o.level))*10+(o.job==='HC'?3:1)+(o.div===1?1:0);
  const top=out.sort((a,b)=>rankOf(b)-rankOf(a)||(b.own?1:0)-(a.own?1:0)||b.stars-a.stars).slice(0,5),ry=s.roleYrs||0;
  return top;
}
/* A defensive coordinator's game plan: how many rating points it takes off the other offense this week. */
function planAdj(L,tid,opp){const s=L.staff;if(!s||jobOf(s)!=='DC'||tid!==s.tid)return 0;
  const o=strength(L,opp),m=LG.LEVELS[L.level].mean+(L.set.adj||0);
  return{balanced:1.5,blitz:Math.random()<0.55?6:-3,prevent:o>m+2?4:0.5,man:o<m?3.5:1}[s.plan||'balanced']||0}
function setPlan(L,p){if(PLANS[p])L.staff.plan=p}
function makeOffers(L,champ,fired){
  const s=L.staff,lv=lvlOf(L.level),i=idx(lv),levels=s.role==='owner'?LADDER.filter(l=>l!=='pro'):ROLES[s.role].levels,out=[],rep=s.rep+(champ?8:0);
  const away=(level,stars,why,div)=>{const t=SCH.includes(level)?realSchool(s.home,level,div):LG.randTeams(1)[0];return{level,div:div||0,squad:level==='hs'?'vs':undefined,town:t.town,city:t.city,nick:t.nick,stars:clamp(Math.round(stars),1,5),why}};
  // one rung up the ladder: Division 2 to Division 1, or Division 1 to the next level. Only after time on this rung.
  const si=stepOf(L.level,divOf(L)),up=STEPS[si+1];
  if(up&&levels.includes(up[0])&&!fired){const need=NEED[si+1],yrs=up[0]==='pro'?3:up[0]==='college'?2:1;
    if(rep>=need&&s.lvlYrs>=yrs){const n=rep>=need+15?2:1,why=up[0]===lv?`Promotion to Division ${up[1]}`:`Moving up to ${lab(up[0]).toLowerCase()}`;
      for(let k=0;k<n;k++){const o=away(up[0],2+(rep-need)/8+rnd(-1,1),why,up[1]),hs=k===0&&SCH.includes(up[0])&&SCH.includes(lv)&&Math.random()<0.7?homeSchool(L,up[0]):null;if(hs)Object.assign(o,{city:hs.city,nick:hs.nick,town:hs.town,own:true,why:why+' at your school'});out.push(o)}}
    else if(rep>=need-6&&s.lvlYrs>=yrs&&SCH.includes(up[0])&&SCH.includes(lv)){const hs=homeSchool(L,up[0]);if(hs){const o=away(up[0],2+(rep-need+6)/8,`${up[0]===lv?`Promotion to Division ${up[1]}`:`Moving up to ${lab(up[0]).toLowerCase()}`} at your school`,up[1]);Object.assign(o,{city:hs.city,nick:hs.nick,town:hs.town,own:true});out.push(o)}}}
  // other teams at this level (real teams in your league)
  const others=L.teams.filter(t=>t.id!==s.tid&&!t.out).map(t=>({t,str:strength(L,t.id)})).sort((a,b)=>b.str-a.str);
  const nSame=fired?1:rep>=65?2:rep>=40?1:Math.random()<0.35?1:0;
  const pool=fired||rep<45?others.slice(Math.floor(others.length/2)):rep>=70?others:others.slice(Math.floor(others.length/4));
  for(let k=0;k<nSame&&pool.length;k++){const j=ri(0,pool.length-1),o=pool.splice(j,1)[0],rank=others.indexOf(o);
    out.push({level:L.level,squad:L.set.squad,div:divOf(L),tid:o.t.id,city:o.t.city,nick:o.t.nick,stars:clamp(5-Math.floor(rank/Math.max(1,others.length/5)),1,5),why:rank<others.length/3?'A contender':'A rebuild'})}
  // fired: a step down is always on the table
  const dn=STEPS[si-1];
  if(fired&&dn&&levels.includes(dn[0]))out.push(away(dn[0],rnd(1.5,3.5),dn[0]===lv?`Back down to Division ${dn[1]}`:`A fresh start in ${lab(dn[0]).toLowerCase()}`,dn[1]));
  if(!out.length&&fired)out.push(away(L.level,1,'Rock bottom, but it\'s a job',divOf(L)));

  out.forEach(o=>{o.pay=payFor(s,o.level,o.stars,o.div);o.yrs=['college','pro'].includes(o.level)?ri(3,5):1});
  return out.sort((a,b)=>stepOf(b.level,b.div)-stepOf(a.level,a.div)||b.stars-a.stars);
}
/* JV head coach (or coordinator) promoted to varsity at the same school: your sophomores move up with you, as rising
   juniors. They take the places of the varsity's generated juniors, so the roster stays the same size. Works before
   or after the offseason has already moved them up (then they're found by the team they left). */
function jvUp(L,L2,oldTid,nt){const s=L.staff;
  const done=L._prog===L.season,/* has this offseason already moved everyone up a grade? */
    pre=done?[]:Object.values(L.players).filter(p=>!p.retired&&p.team===oldTid&&p.yr===2&&p.pos!=='K'),
    post=done?Object.values(L.players).filter(p=>p.retired&&p.lastTid===oldTid&&p.yr===3&&p.pos!=='K'&&(p.tx||[]).some(x=>x.text==='Moved up to varsity'&&x.season===L.season)):[];
  const movers=pre.concat(post);if(!movers.length)return;
  const juniors=LG.teamPlayers(L2,nt).filter(p=>p.pos!=='K').sort((a,b)=>(a.yr===3?0:1)-(b.yr===3?0:1)||a.ovr-b.ovr);
  movers.forEach((m,k)=>{const cut=juniors[k];if(cut){LG.removeFromTeam(L2,cut);delete L2.players[cut.id]}
    const grow=pre.includes(m)?1+Math.random()*5+(m.pot||0)*0.25:0;
    const np=LG.genPlayer(L2,m.pos,{name:m.name,age:m.age+(pre.includes(m)?1:0),yr:3,ovr:LG.clamp(m.ovr+grow,20,97),pot:m.pot,custom:m.custom,bd:m.bd});
    const past={...(m.past||{})};Object.entries(m.s||{}).forEach(([se,x])=>{past[se]={...x,lvl:'hs',tmN:(x.tm||[]).map(id=>L.teams[id]?LG.tname(L.teams[id]):'')}});
    Object.assign(np,{rep:m.rep,progH:m.progH,fid:LG.fidOf(L,m),honors:m.honors||[],tx:(m.tx||[]).slice(),past,s:{},born:m.born});
    if(m.off!=null&&L2.set.defense){np.off=LG.clamp(m.off+grow,0,99);np.def=LG.clamp(m.def+grow,0,99);LG.syncOvr(np)}
    LG.addToTeam(L2,np,nt,`Moved up to varsity with Coach ${s.name.split(' ').pop()}`);
    const fx=s.former&&s.former.list.find(x=>x.id===m.id);if(fx)fx.st='came'});
  LG.autoDepth(L2,nt);LG.log(L2,[],`${movers.length} sophomore${movers.length>1?'s':''} from the ${LG.tname(L.teams[oldTid])} JV move up to varsity with Coach ${s.name.split(' ').pop()}.`)}
function accept(L,i){
  const s=L.staff,o=s.offers&&s.offers[i];if(!o)return null;const oldRole=s.role;if(o.role&&o.role!==s.role){s.role=o.role;s.job=o.role==='coach'?(o.job||'HC'):null;s.roleYrs=0;if(o.role!=='owner'){delete s.fin;s.pres=false;s.sp=false}}const sameSq=o.level!=='hs'||!o.squad||o.squad===(L.set.squad||o.squad);const oldTid=s.tid,oldName=LG.tname(L.teams[oldTid]),oldLevel=L.level,oldStep=stepOf(L.level,divOf(L)),oldJob=s.job;if(o.job&&s.role==='coach')s.job=o.job;
  {const ot=L.teams[oldTid],on=new Set((ot.slots||[]).concat(ot.dslots||[]).filter(Boolean)),same=o.tid!=null&&o.level===L.level&&(o.div||0)===divOf(L)&&sameSq;
    s.former={from:oldName,fromLevel:oldLevel,fromTid:oldTid,same,left:2,closed:false,list:LG.teamPlayers(L,oldTid).filter(p=>p.pos!=='K').map(p=>({id:p.id,name:p.name,pos:p.pos,ovr:p.ovr,off:p.off,def:p.def,age:p.age,yr:p.yr,bd:p.bd,fid:LG.fidOf(L,p),starter:on.has(p.id),st:null}))}}
  if(o.tid!=null&&o.level===L.level&&(o.div||0)===divOf(L)&&sameSq){s.tid=o.tid;setFlags(L);LG.setMode(L,L.teams[oldTid],true)}
  else{
    const L2=C.leagueFor(o.level,L.season+1,{...s.opts,home:o.town&&s.home?{...s.home,town:o.town}:s.home,div:o.div,squad:o.squad,tier:o.tier||(o.level===L.level?L.set.cfb:null)},{city:o.city,nick:o.nick});const nt=L2._namedTid??0;
    if(L.level==='hs'&&L.set.squad==='jv'&&o.level==='hs'&&o.squad==='vs'&&o.own)jvUp(L,L2,oldTid,nt);
    if(o.level!=='college')LG.teamPlayers(L2,nt).forEach(x=>{const d=(o.stars-3)*2.5;x.ovr=clamp(x.ovr+d,20,99);if(x.off!=null){x.off=clamp(x.off+d,0,99);x.def=clamp(x.def+d,0,99)}});LG.autoDepth(L2,nt);
    /* a league you join mid-history: about half its teams have some cap space banked from past seasons */
    if(L2.set.salary&&L2.set.capOn)L2.teams.forEach(t=>{if(Math.random()<0.5){t.alloc=LG.nice((L2.set.cap||0)*rnd(0.005,0.06));t.bank=LG.nice((L2.set.cap||0)*rnd(0,0.04))}});
    const keep=L.id,name=L.name,keepU=PF.L.uniCarry(L);Object.keys(L).forEach(k=>delete L[k]);Object.assign(L,L2);L.id=keep;L.name=name;PF.L.uniRestore(L,keepU);L.staff=s;s.tid=nt;setFlags(L);PF.L.uniSeason(L);
  }
  if(stepOf(L.level,divOf(L))!==oldStep||s.job!==oldJob||s.role!==oldRole)s.lvlYrs=0;s.jobYrs=0;
  if(s.role==='owner'&&lvlOf(L.level)==='pro'){s.contract=null;s.ownPct=o.ownPct!=null?o.ownPct:(oldRole==='owner'?ownPctOf(s):1)}else{const st=L.phase==='offseason'?L.season+1:L.season;s.contract={start:st,end:st+Math.max(1,o.yrs||CYRS(L.level))-1,pay:0}}
  s.strikes=0;s.fired=false;s.offers=null;s.pay=s.role==='owner'?0:(o.pay||s.pay);s.boss=60;delete s.bossLast;delete s.firedBy;
  if(s.role==='owner'){const lv2=lvlOf(L.level);s.fin=newFin(L.level);s.pres=lv2==='college';s.sp=SCH.includes(lv2);L.teams[s.tid].boost=boostOf(s.fin)}
  if(s.contract)s.contract.pay=salaryOf(s,L);
  /* a new job starts fresh: the old school's booster money, parents and deals stay behind. Saved cap space belongs
     to each team, so you inherit whatever your new team has banked. */
  s.fund=0;s.bcSeason=null;s.winBonus=0;s.relocs=[];delete s.reloc;delete s.tryout;s.ps=65;delete s.psLast;delete s.wkKey;delete s.wkGame;delete s.poBonus;
  if(L.phase==='offseason'||L.phase==='preseason'){}else if(relocLevel(L))boosterClub(L);
  const nm=LG.tname(L.teams[s.tid]);s.path.push({job:s.job,role:s.role,level:L.level,squad:L.set.squad,div:divOf(L),season:L.phase==='offseason'?L.season+1:L.season,team:nm});
  LG.log(L,[],`${s.name} leaves the ${oldName} to become ${titleOf(s).toLowerCase()} of the ${nm}.`);
  if(PF.F&&!(nm===oldName&&L.level===oldLevel))PF.F.bumpAll(L,-5);/* moving is hard on the family */
  {const t=L.teams[s.tid],c=s.contract;LG.pushScene(L,{k:'newjob',tid:s.tid,title:titleOf(s),same:nm===oldName&&L.level===oldLevel,from:oldName,role:s.role,pay:s.pay||0,
    end:c?c.end:null,pct:s.role==='owner'&&s.ownPct!=null?s.ownPct:null})}
  return nm;
}
function stay(L){const s=L.staff;if(s.fired)return false;s.offers=null;resign(L);return true}


/* ---------- moving the team (pro owners only) ----------
   Fan support (f.fans, 0-100) fills seats. It rises with wins, falls with losses, and takes a hit every time you
   threaten to leave town. Once a season you can threaten to relocate to squeeze the city for money:
     improve = the city pays to fix up the stadium (every area like new, plus a cash grant)
     new     = the city pledges a share of a brand new stadium
   It works sometimes. Better odds with happy fans, a small market that can't afford to lose you, a run-down
   stadium, and when you haven't cried wolf lately. Either way the fans are hurt.
   In the offseason you can move for real: five cities bid, each with a population, a hunger for a team (hungrier =
   more fans on day one) and a share of a new stadium they'll pay for. You pay the league's relocation fee and a
   20% down payment on your share of the stadium now; the rest is a loan paid off over 30 seasons. */
const STAD_COST=2e9,MOVE_FEE=60e6,MOVE_COST=15e6,LOAN_YRS=30,DOWN=0.2,MOVE_WAIT=5;
const POP={Buffalo:1.2,Miami:6.1,Boston:4.9,'New York':19.5,Baltimore:2.8,Cincinnati:2.3,Cleveland:2.1,Pittsburgh:2.4,Houston:7.3,Indianapolis:2.1,Jacksonville:1.7,Nashville:2,
  Denver:3,'Kansas City':2.2,'Las Vegas':2.3,'Los Angeles':13,Dallas:7.9,Brooklyn:19.5,Philadelphia:6.2,Washington:6.3,Chicago:9.4,Detroit:4.3,Milwaukee:1.6,Minneapolis:3.7,
  Atlanta:6.3,Charlotte:2.8,'New Orleans':1.3,Tampa:3.3,Phoenix:5,Hollywood:13,'San Francisco':4.6,Seattle:4};
const NEW_CITIES=[['San Antonio',2.7],['Portland',2.5],['Austin',2.5],['Sacramento',2.4],['Orlando',2.8],['San Diego',3.3],['St. Louis',2.8],['Columbus',2.2],['Salt Lake City',1.3],
  ['Oklahoma City',1.5],['Louisville',1.4],['Memphis',1.3],['Raleigh',1.5],['Virginia Beach',1.8],['Omaha',1],['Albuquerque',0.9],['Birmingham',1.1],['Tulsa',1],['Boise',0.8],
  ['Honolulu',1],['Hartford',1.2],['Richmond',1.3],['Anchorage',0.4],['El Paso',0.9],['Tucson',1.1],['Toronto',6.4],['Mexico City',22],['Vancouver',2.7],['Montreal',4.3],
  ['London',9],['Providence',1.7],['Des Moines',0.7],['Knoxville',0.9],['Fresno',1],['Spokane',0.6],['Little Rock',0.75]];
const popOf=(L,tid,f)=>f&&f.pop||POP[L.teams[tid].city]||2.5;
function mktOf(L,tid,f){if(!f||f.tier!=='pro')return 1;return clamp(1+Math.log2(popOf(L,tid,f)/2.5)*0.2,0.6,1.6)}
const moveOn=L=>{const c=ctx(L);return !!c&&c.f.tier==='pro'};
function threatOdds(L,f,tid,k){const ths=(f.threats||[]).filter(y=>y>=L.season-3).length,cd=conds(f),avg=amenOf(f).reduce((a,x)=>a+cd[x.k],0)/amenOf(f).length;
  return clamp((PF.W?PF.W.polBoost(L,'sub'):0)+(k==='new'?0.32:0.45)+((f.fans??50)-50)*0.004+(1-mktOf(L,tid,f))*0.25+(avg<50?0.08:0)+(winPct(L,tid)-0.5)*0.2-ths*0.12,0.05,0.8)}
const oddsWord=p=>p>=0.6?'Good chance':p>=0.4?'Coin flip':p>=0.22?'Long shot':'Very unlikely';
function moveState(L){const c=ctx(L);if(!c||c.f.tier!=='pro')return null;const f=c.f,t=L.teams[c.tid];
  const threatened=f.threat&&f.threat.season===L.season?f.threat:null,moved=f.moved&&L.season-f.moved<MOVE_WAIT;
  return{f,tid:c.tid,city:t.city,pop:popOf(L,c.tid,f),mkt:mktOf(L,c.tid,f),fans:Math.round(f.fans??50),threat:threatened,
    fresh:!!f.stadYr&&L.season<f.stadYr+MOVE_WAIT,canThreat:!threatened&&L.phase!=='playoffs'&&!f.pendNew&&!(f.stadYr&&L.season<f.stadYr+MOVE_WAIT),odds:{improve:threatOdds(L,f,c.tid,'improve'),new:threatOdds(L,f,c.tid,'new')},
    deal:f.cityDeal&&f.cityDeal.season>=L.season-1?f.cityDeal:null,pendNew:f.pendNew,debt:f.debt,spec:newSpec(f),
    canMove:L.phase==='offseason'&&!moved,moveWait:moved?MOVE_WAIT-(L.season-f.moved):0,stadCost:stadCost(newSpec(f).seats,newSpec(f).roof)}}
function threaten(L,k){const st=moveState(L);if(!st||!st.canThreat)return{ok:false,msg:'You already made your threat this season.'};const f=st.f,t=L.teams[st.tid],nm=LG.tname(t);
  const p=st.odds[k],won=Math.random()<p,hit=k==='new'?ri(10,15):ri(6,10);f.threats=(f.threats||[]).concat(L.season);
  f.fans=clamp((f.fans??50)-hit-(won?0:3),0,100);f.threat={season:L.season,k,won};const led=ledger(L,f);
  if(!won){LG.log(L,[],`${t.city} calls the ${nm}' bluff on relocating. No money for the stadium.`);return{ok:false,msg:`The city called your bluff. No money, and fans are angry (fan support −${hit+3}).`}}
  if(k==='improve'){const pb=PF.W?PF.W.polBoost(L,'sub'):0,g=LG.nice?LG.nice(rnd(40e6,90e6)*(1+pb*3)):Math.round(rnd(40e6,90e6)/1e6)*1e6,cd=conds(f);amenOf(f).forEach(a=>cd[a.k]=100);t.boost=boostOf(f);f.cash+=g;led.subsidy=(led.subsidy||0)+g;
    LG.log(L,[],`${t.city} agrees to pay for stadium improvements to keep the ${nm} in town.`);return{ok:true,msg:`It worked! The city fixes up the whole stadium and adds a ${LG.money(g)} grant. Fans didn't love the threat (fan support −${hit}).`}}
  const share=Math.round(rnd(35,70))/100;f.cityDeal={season:L.season,share};
  LG.log(L,[],`${t.city} pledges ${Math.round(share*100)}% of a new stadium for the ${nm}.`);return{ok:true,msg:`It worked! The city will pay ${Math.round(share*100)}% of a new stadium. Build it from the Stadium section. Fans didn't love the threat (fan support −${hit}).`}}
/* $2B buys a 70,000-seat open-air stadium. Price scales with seats; a dome costs 25% more, a retractable roof 40% more. */
const ROOF_X={open:1,dome:1.25,retract:1.4};
const stadCost=(seats,roof)=>Math.round(STAD_COST*(seats/70000)*(ROOF_X[roof]||1)/1e6)*1e6;
const newSpec=f=>({seats:Math.max(f.seats,70000),roof:f.roof||'open'});
function ownerShare(share,cost=STAD_COST){const mine=cost*(1-share);return{mine,down:Math.round(mine*DOWN),loan:Math.round(mine*(1-DOWN))}}
function takeLoan(f,amt){if(amt<=0)return;const left=(f.debt?f.debt.left:0)+amt;f.debt={left,per:Math.round(left/LOAN_YRS)}}
function buildNew(L){const st=moveState(L);if(!st||st.pendNew)return{ok:false,msg:'A new stadium is already going up.'};if(st.fresh)return{ok:false,msg:'Your stadium is brand new.'};const f=st.f,share=st.deal?st.deal.share:0,o=ownerShare(share,st.stadCost);
  if(f.cash<o.down)return{ok:false,msg:`Not enough cash. The down payment is ${LG.money(o.down)}.`};
  f.cash-=o.down;ledger(L,f).stadium=(ledger(L,f).stadium||0)+o.down;takeLoan(f,o.loan);f.pendNew={season:L.season,seats:st.spec.seats,roof:st.spec.roof};f.cityDeal=null;
  LG.log(L,[],`The ${LG.tname(L.teams[st.tid])} break ground on a new stadium${share?` with ${Math.round(share*100)}% paid by the city`:''}.`);
  return{ok:true,msg:`Construction started. It opens next season. You paid ${LG.money(o.down)} down; the other ${LG.money(o.loan)} is a loan paid off over ${LOAN_YRS} seasons.`}}
function moveOffers(L){const st=moveState(L);if(!st||!st.canMove)return null;const f=st.f;if(f.moveOff&&f.moveOff.season===L.season)return f.moveOff.list;
  const used=new Set(L.teams.map(t=>t.city)),pool=NEW_CITIES.filter(([c])=>!used.has(c)).sort(()=>Math.random()-0.5).slice(0,5);
  const list=pool.map(([city,pop])=>{const hunger=clamp(Math.round(rnd(35,100)-(pop>5?15:0)),20,100),share=Math.round(clamp(rnd(10,55)+hunger*0.25-(pop>5?10:0),10,85))/100,
    seats=Math.round(clamp(52000+pop*3000+rnd(-4000,6000),50000,85000)/1000)*1000,rf=Math.random(),roof=rf<0.15?'retract':rf<0.4?'dome':'open';return{city,pop,hunger,share,seats,roof}});
  f.moveOff={season:L.season,list};return list}
function moveCost(o){const cost=stadCost(o.seats,o.roof),s=ownerShare(o.share,cost);return{...s,cost,fee:MOVE_FEE+MOVE_COST,now:MOVE_FEE+MOVE_COST+s.down}}
const fansOnArrival=o=>Math.round(clamp(28+o.hunger*0.62,0,100));
function moveTeam(L,i){const st=moveState(L);if(!st||!st.canMove)return{ok:false,msg:'You can only move in the offseason.'};const f=st.f,o=(moveOffers(L)||[])[i];if(!o)return{ok:false,msg:'That offer is gone.'};
  const c=moveCost(o);if(f.cash<c.now)return{ok:false,msg:`Not enough cash. You need ${LG.money(c.now)} now.`};
  const t=L.teams[st.tid],old=LG.tname(t),oldCity=t.city;f.cash-=c.now;const led=ledger(L,f);led.move=(led.move||0)+c.fee;led.stadium=(led.stadium||0)+c.down;takeLoan(f,c.loan);
  t.city=o.city;const w=o.city.split(' ');t.abbr=(w.length>1?w.map(x=>x[0]).join('')+t.nick[0]:o.city.slice(0,3)).toUpperCase();
  f.pop=o.pop;f.fans=fansOnArrival(o);f.seats=o.seats;f.pendSeats=0;f.roof=o.roof;f.pendRoof=null;f.pendNew=null;f.cityDeal=null;f.threats=[];f.moveOff=null;f.moved=L.season;f.stadYr=L.season+1;
  const cd=conds(f);amenOf(f).forEach(a=>cd[a.k]=100);t.boost=boostOf(f);
  LG.log(L,[],`The ${old} are moving! ${oldCity} loses its team to ${o.city}, where they'll play as the ${LG.tname(t)}.`);
  return{ok:true,msg:`Welcome to ${o.city}! The ${LG.tname(t)} open a brand new ${o.seats.toLocaleString()}-seat stadium. Fan support starts at ${f.fans}.`}}

PF.S={DAYJOBS,DJ_HIT,djOn,djOf,djTake,djQuit,djHit,staffIncome,parentTips,loanTick,loanRoom,takeOwnLoan,payLoan,sellOwn,valuations,owed,PAY,askExt,takeExt,fromPlayer,retireStaff,reinvest,contractOf,canMove,ownPctOf,salaryOf,teamValue,stakeOffer,stakeBuy,stakeSell,stakeVal,roleLab,OWNER_PAY,TRAVEL,travelList,travelFix,travelRest,travelName,setTravel,buyVehicle,longTrip,staffBuy,staffSell,staffNet,staffBank,bossOn,bossName,bossTier,bossVal,BOSS_FIRE,BOSS_NOW,schBoss,curLv,ECON,psHalf,stadCost,moveState,threaten,buildNew,moveOffers,moveCost,moveTeam,fansOnArrival,ownerShare,oddsWord,mktOf,popOf,STAD_COST,LOAN_YRS,formerOpen,formerList,formerAsk,formerFit,weeklyEvent,weeklyApply,poBonus,bumpOvr,relocLevel,psOn,psTier,PS_FIRE,boosterClub,relocState,relocPool,relocDo,relocTick,relocEnd,rentOf,METHODS,RELOC_MAX,WIN_BONUS,tryState,tryOpen,trySign,cutHit,seasonHook,suspended,boosterOffer,favorAccept,favorPay,whoBoost,ownerOn,amenOf,econOf,tierOf,ctx,addSuites,buildRoof,roofCost,bidBowl,bidOdds,franchiseYearEnd,spentOf,TVof,ROOF,SUITE_STEP,SUITE_COST,SUITE_MAX,SUITE_RENT,BID_FEE,HOST_PAY,isCoord,STPLANS,stAdj,setStPlan,stTeam,JOBS,jobOf,titleOf,COORD_LV,PLANS,planAdj,setPlan,STEPS,stepOf,stepLab,divOf,conds,penOf,effOf,condLabel,repairCost,repair,LADDER,ROLES,PAY,AMEN,SEAT_STEP,SEAT_COST,SEAT_MAX,TV,OPS,PRICE,lab,repTier,securityOf,boostOf,upkeep,ledger,profitOf,attendance,winPct,
  startStaff,week,review,accept,stay,buy,addSeats,setPrice,setOpt,CONC,concBase,concOf,concRate,concRange,concPerFan,concMarkup,setConc,CONC_COST};
})();
