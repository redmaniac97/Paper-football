/* Life mode: live a whole life without playing football. Pick one of 100 careers in 5 pay bands.
   Pay is per year (US dollars, rough 2026 averages; star jobs are top-of-the-field earners). */
(function(){
const T=[
 ['Top earners','From about $1 million up to $10 million a year',[
  ['hedge','Hedge fund manager','💹',10e6],['techceo','Tech startup founder & CEO','🚀',9e6],['moviestar','Movie star','🎬',8e6],['popstar','Pop star','🎤',7.5e6],['pe','Private equity partner','💼',6e6],
  ['ceo','Fortune 500 CEO','🏢',5.5e6],['developer','Real estate developer','🏗️',5e6],['ibmd','Investment banker (managing director)','🏦',4e6],['creator','Famous online creator','📹',3.5e6],['celebchef','Celebrity chef','👨‍🍳',3e6],
  ['author','Bestselling author','📚',2.5e6],['trial','Star trial lawyer','⚖️',2.2e6],['neuro','Neurosurgeon','🧠',1.9e6],['vc','Venture capitalist','💡',1.8e6],['fashion','Fashion designer','👗',1.6e6],
  ['anchor','TV news anchor','📺',1.5e6],['biglaw','Big-law partner','🏛️',1.4e6],['ortho','Orthopedic surgeon','🦴',1.2e6],['plastic','Plastic surgeon','💉',1.1e6],['cardio','Cardiologist','❤️',1.0e6]]],
 ['High income','About $200,000 to $900,000 a year',[
  ['upres','University president','🎓',9e5],['cfo','Chief financial officer','📊',4.5e5],['anesth','Anesthesiologist','😴',4.5e5],['derm','Dermatologist','🧴',4.2e5],['agent','Sports agent','🤝',4e5],
  ['captain','Airline captain','✈️',3.5e5],['orthodont','Orthodontist','😁',3.5e5],['dentist','Dentist (owns the practice)','🦷',3e5],['psych','Psychiatrist','🧘',3e5],['proddir','Tech product director','🧩',3e5],
  ['architect','Software architect','🖥️',2.8e5],['corplaw','Corporate lawyer','📑',2.6e5],['hospadmin','Hospital administrator','🏥',2.5e5],['finadv','Financial advisor','📈',2.5e5],['datasci','Senior data scientist','🔬',2.3e5],
  ['broker','Real estate broker','🏠',2.2e5],['petro','Petroleum engineer','🛢️',2.1e5],['judge','Judge','👩‍⚖️',2.1e5],['atc','Air traffic controller','🗼',2e5],['pharmaexec','Pharmaceutical sales director','💊',2e5]]],
 ['Upper middle','About $90,000 to $190,000 a year',[
  ['swe','Software engineer','💻',1.6e5],['pilot','Commercial pilot','🛩️',1.5e5],['mktmgr','Marketing manager','📣',1.45e5],['pharm','Pharmacist','⚕️',1.35e5],['pa','Physician assistant','🩺',1.3e5],
  ['np','Nurse practitioner','💉',1.28e5],['cyber','Cybersecurity analyst','🔐',1.25e5],['prof','College professor','👨‍🏫',1.2e5],['polt','Police lieutenant','🚓',1.1e5],['constmgr','Construction manager','🦺',1.1e5],
  ['elevator','Elevator mechanic','🛗',1.05e5],['mecheng','Mechanical engineer','⚙️',1.05e5],['archi','Architect','📐',1e5],['firecap','Fire captain','🚒',1e5],['pt','Physical therapist','🏋️',1e5],
  ['civeng','Civil engineer','🌉',9.8e4],['cpa','Accountant (CPA)','🧮',9.5e4],['rn','Registered nurse','👩‍⚕️',9.4e4],['hygienist','Dental hygienist','🪥',9.2e4],['realtor','Real estate agent','🔑',9e4]]],
 ['Middle income','About $45,000 to $85,000 a year',[
  ['police','Police officer','👮',7.2e4],['flight','Flight attendant','🧳',6.8e4],['teacher','Teacher','🍎',6.6e4],['electric','Electrician','⚡',6.4e4],['plumber','Plumber','🔧',6.3e4],
  ['fire','Firefighter','🧑‍🚒',6e4],['graphic','Graphic designer','🎨',6e4],['insure','Insurance agent','📋',6e4],['mullah','Mullah (imam of a masjid)','🕌',5.8e4],['social','Social worker','🫶',5.8e4],
  ['chef','Chef','🍳',5.8e4],['hvac','HVAC technician','❄️',5.7e4],['carpenter','Carpenter','🪚',5.6e4],['trucker','Truck driver','🚚',5.6e4],['mail','Mail carrier','📬',5.5e4],
  ['barber','Barbershop owner','💈',5.5e4],['bus','Bus driver','🚌',5.2e4],['storemgr','Store manager','🏬',5.2e4],['mechanic','Auto mechanic','🔩',5e4],['paramedic','Paramedic','🚑',5e4]]],
 ['Entry level','From minimum wage up to about $40,000 a year',[
  ['teller','Bank teller','🏧',3.9e4],['warehouse','Warehouse picker','📦',3.9e4],['delivery','Delivery driver','🛵',3.8e4],['landscaper','Landscaper','🌿',3.7e4],['security','Security guard','🛡️',3.6e4],
  ['janitor','Janitor','🧹',3.4e4],['homehealth','Home health aide','🏡',3.4e4],['farm','Farm worker','🚜',3.3e4],['stocker','Grocery stocker','🛒',3.2e4],['server','Restaurant server','🍽️',3.1e4],
  ['retail','Retail sales associate','👕',3e4],['housekeeper','Hotel housekeeper','🛏️',3e4],['cashier','Cashier','💵',2.9e4],['barista','Barista','☕',2.8e4],['dogwalker','Dog walker','🐕',2.8e4],
  ['carwash','Car wash attendant','🧽',2.7e4],['dish','Dishwasher','🍽',2.6e4],['lifeguard','Lifeguard','🏊',2.6e4],['usher','Movie theater usher','🎟️',2.5e4],['minwage','Fast food crew (minimum wage)','🍟',15080]]],
 ['Jobs from the past','Jobs that used to exist and are gone today. Each one only shows up in the years it was around.',[
  ['h_tycoon','Railroad tycoon','🚂',9e6],['h_oil','Oil baron','🛢️',7e6],['h_steel','Steel magnate','🏭',6e6],['h_silent','Silent film star','🎞️',4e6],['h_bootleg','Bootlegger (Prohibition)','🥃',1.5e6],
  ['h_bandlead','Big band leader','🎺',1.1e6],['h_radio','Radio drama star','📻',3e5],['h_zeppelin','Zeppelin captain','🎈',2.4e5],['h_steamcap','Steamship captain','🚢',2.2e5],['h_steameng','Steam locomotive engineer','🚂',1.1e5],
  ['h_computer','Human computer (math by hand)','🧮',8e4],['h_telegraph','Telegraph operator','📠',7e4],['h_typeset','Typesetter','🔠',6.5e4],['h_projector','Film projectionist','📽️',6e4],['h_steno','Stenographer','⌨️',5.8e4],
  ['h_encyc','Door-to-door encyclopedia salesman','📕',5.5e4],['h_typerep','Typewriter repairman','🛠️',5.2e4],['h_keypunch','Keypunch operator','🗂️',5e4],['h_blacksmith','Blacksmith','⚒️',5e4],['h_wheel','Wheelwright','🛞',4.8e4],
  ['h_cooper','Cooper (barrel maker)','🛢',4.6e4],['h_porter','Railroad sleeping car porter','🛏️',4.2e4],['h_milkman','Milkman','🥛',4e4],['h_iceman','Iceman (ice delivery)','🧊',3.8e4],['h_switch','Switchboard operator','☎️',3.8e4],
  ['h_stage','Stagecoach driver','🐎',3.6e4],['h_hansom','Horse cab driver','🐴',3.5e4],['h_gasatt','Full-service gas station attendant','⛽',3.2e4],['h_photolab','Photo lab film developer','📷',3.2e4],['h_elevop','Elevator operator','🛗',3.1e4],
  ['h_soda','Soda jerk','🥤',2.8e4],['h_video','Video rental store clerk','📼',2.7e4],['h_lector','Cigar factory reader (lector)','📖',2.6e4],['h_lamp','Lamplighter','🏮',2.5e4],['h_knock','Knocker-up (human alarm clock)','🪟',2.3e4],
  ['h_newsboy','Newsboy','🗞️',2.2e4],['h_pinset','Bowling pinsetter','🎳',2.1e4],['h_telegram','Telegram messenger','✉️',2.1e4],['h_rat','Rat catcher','🐀',2e4],['h_crier','Town crier','🔔',1.9e4]]],
 ['Public office','Start out already in power. Only where the job exists in your country.',[['pol_pres','President (or dictator, where there are no elections)','🏛️',400e3],['pol_gov','Governor','🏛️',200e3],['pol_senate','Senator','🏛️',174e3],['pol_house','Member of Congress','🏛️',174e3],['pol_mayor','Mayor','🏛️',150e3]]]];
const JOBS=[];T.forEach((t,ti)=>t[2].forEach(j=>JOBS.push({id:j[0],n:j[1],ic:j[2],pay:j[3],tier:ti})));
const jobOf=id=>JOBS.find(j=>j.id===id)||null;
/* what a day at work looks like (shown when you go to work in first person) */
const DAY={h_lamp:'You lit every gas lamp on your route at dusk and put them out at dawn.',h_knock:'You tapped on bedroom windows with a long pole from 4 a.m. so the mill workers got up on time.',h_switch:'"Number please?" You plugged a few thousand calls into the board today.',h_iceman:'You hauled blocks of ice up three flights of stairs for people\'s iceboxes.',h_milkman:'Glass bottles on doorsteps all over town before sunrise.',h_computer:'Pages and pages of numbers, worked out by hand and checked twice.',h_telegraph:'Dots and dashes all day. You tapped out 400 telegrams.',h_bootleg:'A truckload of liquor slipped past the feds. Nobody asked questions.',h_pinset:'You reset the pins by hand after every roll and dodged a few flying ones.',h_video:'Be kind, rewind. You restocked the new releases wall.',h_soda:'Malts, floats and egg creams at the counter all afternoon.',h_lector:'You read the newspaper and a novel out loud to a room full of cigar rollers.',h_crier:'"Hear ye, hear ye!" You rang your bell and read the news in the town square.',mullah:'You led the prayers, taught the Quran class and counseled a family after Isha.',minwage:'Lunch rush: 300 orders, a broken fryer and one very patient manager.',teacher:'Five classes, one pop quiz and a kid who finally got fractions.',neuro:'An eight-hour surgery. The patient is going to be fine.',popstar:'Rehearsal all morning, a sold-out show at night.'};
const dayOf=j=>DAY[j.id]||`Another solid day as ${/^[aeiou]/i.test(j.n)?'an':'a'} ${j.n.toLowerCase()}.`;
PF.LIFE={TIERS:T,JOBS,jobOf,dayOf};
})();
/* ---------- career tracks: 5 to 20 promotions per job, missions to unlock each one, up to 3 promotions a year ---------- */
(function(){const LF=PF.LIFE;
const LAD={pol_pres:['President','President (second term)'],pol_gov:['Governor','Governor (second term)'],pol_senate:['Junior senator','Senior senator','Committee chair','Majority leader'],pol_house:['Freshman member','Member of Congress','Committee chair','Speaker of the House'],pol_mayor:['Mayor','Mayor (second term)','Mayor (third term)'],
 
 mullah:['Assistant imam','Imam','Senior imam','Head imam of the masjid','Imam of a large Islamic center','Regional scholar','National scholar and author','Mufti'],
 minwage:['Crew member','Crew trainer','Shift leader','Assistant manager','Restaurant general manager','Area supervisor','District manager','Franchise owner (1 store)','Multi-unit franchise owner'],
 teacher:['Student teacher','Teacher','Senior teacher','Department head','Assistant principal','Principal','Assistant superintendent','Superintendent'],
 police:['Police recruit','Patrol officer','Senior officer','Detective','Sergeant','Lieutenant','Captain','Deputy chief','Chief of police'],
 fire:['Probationary firefighter','Firefighter','Engineer','Lieutenant','Captain','Battalion chief','Deputy chief','Fire chief'],
 swe:['Software engineer I','Software engineer II','Senior engineer','Staff engineer','Senior staff engineer','Principal engineer','Distinguished engineer','VP of engineering','CTO'],
 chef:['Line cook','Sous chef','Chef de cuisine','Executive chef','Restaurant owner','Restaurant group owner'],
 pilot:['First officer (regional)','Captain (regional)','First officer (major airline)','Captain (major airline)','Senior captain','Chief pilot'],
 cashier:['Cashier','Head cashier','Front-end supervisor','Assistant store manager','Store manager','District manager'],
 nurse:['New grad nurse','Staff nurse','Charge nurse','Nurse manager','Director of nursing','Chief nursing officer'],
 rn:['New grad nurse','Staff nurse','Charge nurse','Nurse manager','Director of nursing','Chief nursing officer'],
 trucker:['Driver trainee','Company driver','Senior driver','Owner-operator','Fleet owner (5 trucks)','Trucking company owner'],
 barista:['Barista','Shift supervisor','Assistant manager','Store manager','Café owner','Coffee chain founder'],
 popstar:['Opening act','Rising star','Chart-topper','Headliner','Stadium headliner','Global icon','Living legend'],
 moviestar:['Supporting actor','Leading actor','Box office star','A-lister','Producer-star','Studio co-founder','Hollywood legend']};
const RANKS=['Trainee','Junior','','Experienced','Senior','Lead','Principal','Head','Managing','Chief'];
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function track(j){if(LAD[j.id])return LAD[j.id];const n=5+hash(j.id)%16,base=j.n.replace(/ \(.*\)$/,'');const out=[];for(let k=0;k<n;k++){const r=Math.floor(k*RANKS.length/n),rep=k-Math.floor(r*n/RANKS.length),pre=RANKS[r];let t=pre?(pre.endsWith('of')?`${pre} ${base.toLowerCase()}s`:`${pre} ${base.toLowerCase()}`):base;t=t.charAt(0).toUpperCase()+t.slice(1);const same=out.filter(x=>x.replace(/ (II|III|IV|V)$/,'')===t).length;out.push(same?`${t} ${['II','III','IV','V','VI'][same-1]}`:t)}return out}
const MULT=[2.2,2.6,3,3.4,4.2,3,1.6];
function levelPay(j,k){const n=track(j).length;return Math.round(j.pay*Math.pow(MULT[j.tier],k/Math.max(1,n-1))/100)*100}
function tr(L){const lf=L.career.life;if(!lf.tr||lf.tr.job!==lf.job)lf.tr={job:lf.job,lvl:0,wk:0,sh:0,course:false,yr:{}};return lf.tr}
function payOf(L){const c=L.career,lf=c&&c.life;if(!lf)return 0;const J=LF.jobOf(lf.job);if(!J)return 0;const t=tr(L);return Math.round(levelPay(J,t.lvl)*Math.pow(1.03,Math.max(0,L.season-(t.since!=null?t.since:(lf.jobSince||lf.since)))))}
const COURSE={0:'Workplace safety & basics',1:'Advanced skills certificate',2:'Leadership training',3:'Management course',4:'Executive program'};
function reqs(L){const J=LF.jobOf(L.career.life.job),t=tr(L),k=t.lvl,n=track(J).length;if(k>=n-1)return null;const wk=3+(k%3)+Math.floor(k/4),sh=1+Math.floor(k/3),cost=(k+1)%2===0?Math.max(150,Math.round(levelPay(J,k+1)*0.03/50)*50):0;
  return{wk,sh,cost,course:cost?COURSE[Math.min(4,Math.floor((k+1)*5/n))]:null,next:track(J)[k+1],nextPay:levelPay(J,k+1)}}
function weekTick(L){if(!L.career||!L.career.life)return;L.career.life.wkAll=(L.career.life.wkAll||0)+1;const t=tr(L);t.wk++;t.sh++}
function promosThisYear(L){return (tr(L).yr||{})[L.season]||0}
function ready(L){const r=reqs(L),t=tr(L);if(!r)return{done:true};return{wk:t.wk>=r.wk,sh:t.sh>=r.sh,course:!r.cost||t.course,cap:promosThisYear(L)<3,r}}
function review(L){const s=ready(L);if(s.done||!s.wk||!s.sh||!s.course)return{ok:false,msg:'Finish the missions first.'};if(!s.cap)return{ok:false,msg:'You already got 3 promotions this year. Next chance is next year.'};
  const t=tr(L),pass=Math.random()<0.78+Math.min(0.15,(t.wk-s.r.wk)*0.04);if(!pass){t.wk=Math.max(0,s.r.wk-2);return{ok:false,msg:'The review went okay, but they want to see a couple more strong weeks. Try again soon.'}}
  t.lvl++;t.wk=0;t.sh=0;t.course=false;t.yr[L.season]=(t.yr[L.season]||0)+1;t.since=L.season;const J=LF.jobOf(L.career.life.job);return{ok:true,msg:`🎉 Promoted to ${track(J)[t.lvl]}! New salary: $${payOf(L).toLocaleString()} a year.`}}
Object.assign(LF,{track,levelPay,payOf,tr,reqs,weekTick,ready,review,promosThisYear});
})();
/* ---------- degrees: jobs that need school. Earn them in first person at your town's university (col) or at the medical
   school next to the hospital (md). need = classes to graduate, cost = tuition, req = the degree you need first,
   age = the youngest you could start a new life already holding it. Jobs not listed need no degree: jump right in. ---------- */
(function(){const LF=PF.LIFE;
const PROGS={
  ba:{n:"Bachelor's degree (undergrad)",sh:"Bachelor's",need:32,cost:24000,at:'col',age:22},
  bsn:{n:'Nursing degree (B.S.N.)',sh:'B.S.N.',need:28,cost:28000,at:'col',age:22},
  hyg:{n:'Dental hygiene degree',sh:'Dental hygiene',need:12,cost:12000,at:'col',age:20},
  ms:{n:"Master's degree",sh:"Master's",need:16,cost:30000,at:'col',req:'ba',age:24},
  mba:{n:'MBA (business school)',sh:'MBA',need:16,cost:60000,at:'col',req:'ba',age:25},
  jd:{n:'Law degree (J.D.)',sh:'J.D.',need:24,cost:60000,at:'col',req:'ba',age:25},
  phd:{n:'Doctorate (Ph.D.)',sh:'Ph.D.',need:28,cost:10000,at:'col',req:'ms',age:27},
  md:{n:'Medical degree (M.D.)',sh:'M.D.',need:32,cost:80000,at:'md',req:'ba',age:26},
  dds:{n:'Dental degree (D.D.S.)',sh:'D.D.S.',need:28,cost:70000,at:'md',req:'ba',age:26},
  pharmd:{n:'Pharmacy degree (Pharm.D.)',sh:'Pharm.D.',need:24,cost:50000,at:'md',req:'ba',age:24},
  pa:{n:'Physician assistant degree (M.S.)',sh:'PA degree',need:16,cost:45000,at:'md',req:'ba',age:24},
  np:{n:'Nurse practitioner degree (M.S.N.)',sh:'M.S.N.',need:16,cost:35000,at:'md',req:'bsn',age:24},
  dpt:{n:'Physical therapy doctorate (D.P.T.)',sh:'D.P.T.',need:20,cost:45000,at:'md',req:'ba',age:25}};
const NEED={
  /* law */trial:'jd',biglaw:'jd',corplaw:'jd',judge:'jd',
  /* medicine and health */neuro:'md',ortho:'md',plastic:'md',cardio:'md',anesth:'md',derm:'md',psych:'md',dentist:'dds',orthodont:'dds',pharm:'pharmd',pa:'pa',np:'np',pt:'dpt',rn:'bsn',hygienist:'hyg',
  /* business */pe:'mba',ceo:'mba',cfo:'mba',hedge:'ba',ibmd:'ba',vc:'ba',finadv:'ba',pharmaexec:'ba',mktmgr:'ba',cpa:'ba',agent:'ba',anchor:'ba',hospadmin:'ms',
  /* tech, science and engineering */proddir:'ba',architect:'ba',swe:'ba',cyber:'ba',datasci:'ms',petro:'ba',mecheng:'ba',civeng:'ba',archi:'ba',
  /* teaching and service */upres:'phd',prof:'phd',teacher:'ba',social:'ba'};
const DEGN={},DEGS={},MINAGE={};Object.keys(PROGS).forEach(k=>{DEGN[k]=PROGS[k].n.replace(/^./,c=>c.toLowerCase());DEGS[k]=PROGS[k].sh;MINAGE[k]=PROGS[k].age});
/* the degree plus everything it needs first, oldest first: md -> [ba, md] */
function chain(k){const out=[];let c=k;while(c&&PROGS[c]&&!out.includes(c)){out.unshift(c);c=PROGS[c].req}return out}
function degs(L){const H=L&&(L.career||L.staff),E=H&&H.edu;return((E&&E.deg)||[]).map(d=>d.k)}
/* a higher degree counts for a lower one in the same line: a Ph.D. or J.D. holder has a bachelor's */
function has(L,k){const d=degs(L);return d.includes(k)||d.some(x=>chain(x).includes(k))}
const needOf=id=>NEED[id]||null,canTake=(L,id)=>{const n=NEED[id];return !n||has(L,n)};
const unlocks=k=>LF.JOBS.filter(j=>NEED[j.id]&&chain(NEED[j.id]).includes(k)&&NEED[j.id]===k);
Object.assign(LF,{PROGS,NEED,DEGN,DEGS,MINAGE,chain,degs,has,needOf,canTake,unlocks});
})();
