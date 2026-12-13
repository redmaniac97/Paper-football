/* Taxes and bills.
   Everyone pays taxes on what they earn, based on where they live: US federal brackets + Social Security/Medicare
   + the state's own brackets (+ city tax in a few big cities), or the brackets of the country they live in.
   Property tax on anything you own (houses, real estate, buildings) everywhere.
   Bills (utilities, insurance, food, upkeep, agent, etc.) only once you're in the pros.
   Rates are simplified 2026 figures: close to the real thing, not tax advice. All money in USD. */
(function(){
const B=(...a)=>a; // [[from, rate], ...] marginal brackets
/* ---------- United States ---------- */
const FED={s:[[0,.10],[12400,.12],[50400,.22],[105700,.24],[201775,.32],[256225,.35],[640600,.37]],
  m:[[0,.10],[24800,.12],[100800,.22],[211400,.24],[403550,.32],[512450,.35],[768700,.37]],std:{s:16100,m:32200}};
const SS_CAP=184500;
const NONE=[];
const flat=r=>[[0,r]];
const ST={AL:[[0,.02],[500,.04],[3000,.05]],AK:NONE,AZ:flat(.025),AR:[[0,0],[5500,.02],[10900,.03],[15600,.034],[25700,.039]],
  CA:[[0,.01],[11079,.02],[26264,.04],[41452,.06],[57542,.08],[72724,.093],[371479,.103],[445771,.113],[742953,.123],[1e6,.133]],
  CO:flat(.044),CT:[[0,.02],[10000,.045],[50000,.055],[100000,.06],[200000,.065],[250000,.069],[500000,.0699]],
  DE:[[2000,.022],[5000,.039],[10000,.048],[20000,.052],[25000,.0555],[60000,.066]],
  DC:[[0,.04],[10000,.06],[40000,.065],[60000,.085],[250000,.0925],[500000,.0975],[1e6,.1075]],FL:NONE,GA:flat(.0519),
  HI:[[0,.014],[9600,.032],[14400,.055],[19200,.064],[24000,.068],[36000,.072],[48000,.076],[125000,.079],[175000,.0825],[225000,.09],[275000,.10],[325000,.11]],
  ID:flat(.053),IL:flat(.0495),IN:flat(.03),IA:flat(.038),KS:[[0,.052],[23000,.0558]],KY:flat(.035),LA:flat(.03),
  ME:[[0,.058],[26800,.0675],[63450,.0715]],MD:[[0,.02],[1000,.03],[2000,.04],[3000,.0475],[100000,.05],[125000,.0525],[150000,.055],[250000,.0575],[500000,.0625],[1e6,.065]],
  MA:[[0,.05],[1083150,.09]],MI:flat(.0425),MN:[[0,.0535],[32570,.068],[106990,.0785],[198630,.0985]],MS:[[10000,.04]],
  MO:[[1313,.02],[2626,.025],[3939,.03],[5252,.035],[6565,.04],[7878,.045],[9191,.047]],MT:[[0,.047],[21100,.059]],
  NE:[[0,.0246],[4030,.0351],[24120,.0501],[38870,.052]],NV:NONE,NH:NONE,
  NJ:[[0,.014],[20000,.0175],[35000,.035],[40000,.05525],[75000,.0637],[500000,.0897],[1e6,.1075]],
  NM:[[0,.015],[5500,.032],[16500,.043],[33500,.047],[66500,.049],[210000,.059]],
  NY:[[0,.04],[8500,.045],[11700,.0525],[13900,.055],[80650,.06],[215400,.0685],[1077550,.0965],[5e6,.103],[25e6,.109]],
  NC:flat(.0399),ND:[[48475,.0195],[244825,.025]],OH:[[26050,.0275]],OK:[[0,.0025],[1000,.0075],[2500,.0175],[3750,.0275],[4900,.0375],[7200,.0475]],
  OR:[[0,.0475],[4400,.0675],[11050,.0875],[125000,.099]],PA:flat(.0307),RI:[[0,.0375],[79900,.0475],[181650,.0599]],
  SC:[[3560,.03],[17830,.062]],SD:NONE,TN:NONE,TX:NONE,UT:flat(.045),VT:[[0,.0335],[47900,.066],[116000,.076],[242000,.0875]],
  VA:[[0,.02],[3000,.03],[5000,.05],[17000,.0575]],WA:NONE,WV:[[0,.0222],[10000,.0296],[25000,.0333],[40000,.0444],[60000,.0482]],
  WI:[[0,.035],[14680,.044],[29370,.053],[323290,.0765]],WY:NONE};
/* city income taxes on top of the state's */
const LOCAL={'new york':['New York City',[[0,.03078],[12000,.03762],[25000,.03819],[50000,.03876]]],brooklyn:['New York City',[[0,.03078],[12000,.03762],[25000,.03819],[50000,.03876]]],
  philadelphia:['Philadelphia wage tax',flat(.0375)],pittsburgh:['Pittsburgh',flat(.03)],detroit:['Detroit',flat(.024)],cleveland:['Cleveland',flat(.025)],
  cincinnati:['Cincinnati',flat(.018)],columbus:['Columbus',flat(.025)],'kansas city':['Kansas City',flat(.01)],'st. louis':['St. Louis',flat(.01)],'saint louis':['St. Louis',flat(.01)],
  baltimore:['Baltimore',flat(.032)],portland:['Portland metro',[[125000,.01]]],yonkers:['Yonkers',flat(.0161)],wilmington:['Wilmington',flat(.0125)]};
/* property tax: effective rate on what a home is worth, by state */
const PROP={NJ:.0223,IL:.0207,CT:.0192,NH:.0189,VT:.0183,TX:.0158,NE:.016,WI:.016,IA:.015,OH:.014,NY:.014,PA:.014,RI:.014,MI:.013,KS:.013,ME:.012,
  MA:.011,MN:.011,SD:.011,AK:.01,ND:.01,MD:.01,MO:.009,OR:.009,WA:.009,GA:.009,OK:.009,KY:.008,VA:.008,IN:.008,FL:.008,CA:.0075,MT:.007,NM:.007,NC:.007,
  MS:.007,TN:.006,AR:.006,AZ:.006,ID:.006,DC:.006,UT:.0055,WV:.0055,SC:.0055,NV:.0055,LA:.0055,WY:.0055,DE:.0055,CO:.005,AL:.004,HI:.003};
const ST_NAME=Object.fromEntries('AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC D.C.|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|').map(x=>[x.slice(0,2),x.slice(3)]));
/* ---------- other countries: thresholds already in USD (local currency converted) ---------- */
const X=(name,br,extra,std)=>({name,br,extra:extra||null,std:std||0});
const INTL={
  GB:X('UK income tax',[[0,0],[16700,.20],[66900,.40],[166400,.45]],{n:'National Insurance',br:[[16700,.08],[66900,.02]]}),
  IE:X('Irish income tax',[[0,.20],[51000,.40]],{n:'USC + PRSI',br:[[14000,.071],[80000,.121]]}),
  CA:X('Canada federal + provincial',[[0,.19],[38000,.2965],[76000,.3115],[105000,.3816],[160000,.4341],[240000,.5353]],{n:'CPP + EI',cap:4900,br:[[2600,.068]]},11500),
  MX:X('Mexico ISR',[[0,.0192],[500,.064],[4300,.1088],[7500,.16],[8800,.1792],[10500,.2136],[21300,.2352],[33500,.30],[64000,.32],[85300,.34],[256000,.35]]),
  DE:X('German income tax',[[0,0],[13900,.20],[20000,.30],[78800,.42],[319500,.45]],{n:'Solidarity + social insurance',cap:14500,br:[[0,.20]]}),
  FR:X('French income tax',[[0,0],[13200,.11],[33700,.30],[96400,.41],[207300,.45]],{n:'CSG/CRDS social charges',br:[[0,.097]]}),
  ES:X('Spanish IRPF',[[0,.19],[14300,.24],[23200,.30],[40500,.37],[69000,.45],[345000,.47]],{n:'Social security',cap:4800,br:[[0,.065]]}),
  IT:X('Italian IRPEF',[[0,.23],[32200,.35],[57500,.43]],{n:'Regional + municipal',br:[[0,.025]]}),
  PT:X('Portuguese IRS',[[0,.13],[9400,.165],[14200,.22],[24000,.25],[33500,.32],[44000,.355],[50000,.435],[60000,.45],[95000,.48]],{n:'Social security',br:[[0,.11]]}),
  NL:X('Dutch income tax',[[0,.3582],[44200,.3748],[88300,.495]]),
  BE:X('Belgian income tax',[[0,.25],[18200,.40],[32100,.45],[55600,.50]],{n:'Social security',br:[[0,.1307]]}),
  CH:X('Swiss federal + canton',[[0,0],[17000,.05],[55000,.15],[110000,.25],[220000,.33],[550000,.40]],{n:'AHV/ALV',br:[[0,.064]]}),
  AT:X('Austrian income tax',[[0,0],[15000,.20],[24000,.30],[39000,.40],[78000,.48],[117000,.50],[1.15e6,.55]],{n:'Social insurance',cap:13000,br:[[0,.18]]}),
  SE:X('Swedish municipal + state',[[0,0],[2400,.32],[60000,.52]]),NO:X('Norwegian income tax',[[0,.22],[23000,.237],[32000,.262],[64000,.357],[100000,.387],[140000,.397]],{n:'Social security',br:[[0,.077]]}),
  DK:X('Danish income tax',[[0,.08],[7000,.37],[94000,.52],[390000,.60]]),FI:X('Finnish income tax',[[0,.20],[23000,.30],[39000,.40],[56000,.47],[166000,.57]]),
  PL:X('Polish PIT',[[0,0],[7800,.12],[31200,.32]],{n:'ZUS + health',br:[[0,.22]]}),
  JP:X('Japan national + local',[[0,.15],[13000,.20],[22000,.30],[46500,.33],[60000,.43],[120000,.50],[267000,.55]]),
  KR:X('Korea income tax',[[0,.066],[10100,.165],[36000,.264],[63400,.385],[108000,.418],[216000,.44],[360000,.462],[720000,.495]]),
  CN:X('China IIT',[[0,0],[8400,.03],[13400,.10],[28500,.20],[50400,.25],[67200,.30],[100800,.35],[142800,.45]]),
  HK:X('Hong Kong salaries tax',[[0,.02],[6400,.06],[12800,.10],[19200,.14],[25600,.17],[640000,.16]]),SG:X('Singapore income tax',[[0,0],[15400,.02],[23100,.035],[30800,.07],[61600,.115],[92400,.15],[123200,.18],[154000,.19],[184800,.195],[215600,.20],[246400,.22],[385000,.23],[770000,.24]]),
  IN:X('India income tax (new regime)',[[0,0],[4600,.052],[9200,.104],[13800,.156],[18400,.208],[23000,.26],[27600,.312]]),
  AU:X('Australian income tax',[[0,0],[11800,.16],[29300,.30],[87800,.37],[123500,.45]],{n:'Medicare levy',br:[[17000,.02]]}),
  NZ:X('NZ income tax',[[0,.105],[9200,.175],[31600,.30],[46700,.33],[107000,.39]]),
  BR:X('Brazil IRPF',[[0,0],[10800,.15],[13300,.225],[16600,.275]],{n:'INSS',cap:1700,br:[[0,.11]]}),
  AR:X('Argentina ganancias',[[0,.05],[4000,.15],[16000,.27],[40000,.35]]),CL:X('Chile income tax',[[0,0],[11000,.04],[24500,.08],[40900,.135],[57200,.23],[73500,.304],[98000,.35],[253000,.40]]),
  CO:X('Colombia income tax',[[0,0],[13600,.19],[21200,.28],[51000,.33],[108000,.35],[178000,.37],[300000,.39]]),
  ZA:X('South Africa income tax',[[0,.18],[13100,.26],[20400,.31],[28200,.36],[38600,.39],[50000,.41],[100000,.45]]),
  NG:X('Nigeria PIT',[[0,.07],[2000,.11],[4000,.15],[7000,.19],[10000,.21],[24000,.24]]),EG:X('Egypt income tax',[[0,0],[800,.10],[1100,.15],[1500,.20],[4000,.225],[24000,.25],[30000,.275]]),
  KE:X('Kenya PAYE',[[0,.10],[2100,.25],[2700,.30],[45000,.325],[74000,.35]]),
  TR:X('Turkey income tax',[[0,.15],[5600,.20],[12000,.27],[44000,.35],[150000,.40]]),RU:X('Russia NDFL',[[0,.13],[27000,.15],[56000,.18],[223000,.20],[555000,.22]]),
  PH:X('Philippines income tax',[[0,0],[4400,.15],[7000,.20],[14000,.25],[35000,.30],[140000,.35]]),TH:X('Thailand PIT',[[0,0],[4300,.05],[8600,.10],[14300,.15],[21400,.20],[28600,.25],[57100,.30],[142900,.35]]),
  ID:X('Indonesia PIT',[[0,.05],[3800,.15],[15300,.25],[31900,.30],[318000,.35]]),VN:X('Vietnam PIT',[[0,.05],[2400,.10],[4800,.15],[8600,.20],[15200,.25],[24600,.30],[38400,.35]]),
  AE:X('UAE: no income tax',[]),SA:X('Saudi Arabia: no income tax',[]),QA:X('Qatar: no income tax',[]),KW:X('Kuwait: no income tax',[]),BH:X('Bahrain: no income tax',[]),OM:X('Oman: no income tax',[]),
  BS:X('Bahamas: no income tax',[]),KY:X('Cayman Islands: no income tax',[]),BM:X('Bermuda: no income tax',[]),MC:X('Monaco: no income tax',[]),BN:X('Brunei: no income tax',[])};
/* anywhere not listed: a typical schedule for a rich or a developing country */
const GENERIC_HI=X('National income tax',[[0,.10],[15000,.20],[50000,.30],[120000,.40],[300000,.45]]),GENERIC=X('National income tax',[[0,0],[3000,.10],[15000,.20],[50000,.30]]);
const PROP_X={GB:.004,FR:.006,DE:.004,ES:.005,IT:.006,JP:.014,CA:.009,AU:.003,MX:.002,BR:.006};

function brTax(br,inc){let t=0;for(let i=0;i<br.length;i++){const lo=br[i][0],hi=i+1<br.length?br[i+1][0]:Infinity;if(inc<=lo)break;t+=(Math.min(inc,hi)-lo)*br[i][1]}return Math.max(0,t)}
const topRate=(br,inc)=>{let r=0;br.forEach(([lo,x])=>{if(inc>lo)r=x});return r};
const norm=s=>String(s||'').toLowerCase().replace(/,.*$/,'').trim();

/* where you live: pros and college players live in their team's city; everyone younger at home */
function residence(L){const S=L.staff,c=L.career,lv=S?(PF.S&&PF.S.lvlOf?PF.S.lvlOf(L.level):L.level):L.level,home=(S&&S.home)||(c&&c.home)||L.home||{};
  const tid=S?S.tid:c&&PF.C&&PF.C.cp(L)?PF.C.cp(L).team:null,T=tid!=null?L.teams[tid]:null;
  const big=['college','pro'].includes(lv)&&T&&T.city&&!home.moved,city=big?T.city:home.town||'Your town',cc=(big&&T.cc)||home.cc||L.cc||'US';
  if(!big&&cc==='US')return{city,state:home.state||'NY',cc:'US',country:'United States',tier:lv};
  const w=PF.GEO?PF.GEO.where(city,cc==='US'?home.state:'',cc):{state:home.state||'NY',cc:'US',country:'United States'};
  const state=w.cc==='US'?(['college','pro'].includes(lv)&&T?w.state:(home.state||w.state)):'';
  return{city,state:state||'',cc:w.cc||cc,country:w.country||'United States',tier:lv}}
function married(L){const F=PF.F&&PF.F.fam?PF.F.fam(L):null;return!!(F&&F.partner&&F.partner.stage==='married')}
function kidsN(L){const F=PF.F&&PF.F.fam?PF.F.fam(L):null;return F?F.kids.filter(k=>!PF.F.kAge||PF.F.kAge(L,k)<18).length:0}

/* the yearly tax bill on income `inc` */
function incomeTax(L,inc,r){r=r||residence(L);inc=Math.max(0,inc||0);try{const P=L&&(L.career||L.staff)&&(L.career||L.staff).pol;if(P&&P.taxMult&&P.taxUntil>=L.season)inc*=P.taxMult}catch(e){}const lines=[];
  /* taxes through history: no US income tax before 1913 (and only the rich paid it until WWII), Social Security from 1937, Medicare from 1966, most state income taxes after 1911, city taxes from the 1960s */
  const Y=(()=>{try{return PF.ERA&&L?PF.ERA.yearOf(L):2026}catch(e){return 2026}})();
  if(r.cc==='US'){const m=married(L)?'m':'s',ex=Y<1942?95000*(m==='m'?1.35:1):FED.std[m],ti=Math.max(0,inc-ex),fm=Y<1913?0:Y<1942?0.35:1;
    if(fm)lines.push(['Federal income tax',brTax(FED[m],ti)*fm,topRate(FED[m],ti)*fm]);
    const ssm=Y<1937?0:Y<1950?0.16:Y<1970?0.6:1,ss=Math.min(inc,SS_CAP)*0.062*ssm,med=Y<1966?0:inc*0.0145+Math.max(0,inc-(m==='m'?250000:200000))*0.009*(Y<2013?0:1);if(ssm)lines.push(['Social Security',ss]);if(med)lines.push(['Medicare',med]);
    const stm=Y<1911?0:Y<1960?0.45:1,sb=ST[r.state]||NONE,sti=Math.max(0,inc-(sb.length?FED.std[m]*0.3:0));if(stm)lines.push([`${ST_NAME[r.state]||r.state||'State'} state tax`,brTax(sb,sti)*stm,topRate(sb,sti)*stm]);
    const lc=LOCAL[norm(r.city)];if(Y>=1966&&lc&&!(lc[0]==='New York City'&&r.state!=='NY'))lines.push([`${lc[0]} city tax`,brTax(lc[1],sti)]);
    if(!lines.length)lines.push([Y<1913?`No income tax in ${Y}`:'No tax at your income',0,0]);}
  else{const X0=INTL[r.cc]||((PF.INTL&&(PF.INTL.countries.find(c=>c.cc===r.cc)||{}).hi)?GENERIC_HI:GENERIC),ti=Math.max(0,inc-X0.std);const xm=Y<1910?0.15:Y<1940?0.45:Y<1960?0.8:1;lines.push([X0.name+(INTL[r.cc]?'':` (${r.country})`),brTax(X0.br,ti)*xm,topRate(X0.br,ti)*xm]);
    if(X0.extra&&Y>=1950){let e=brTax(X0.extra.br,inc);if(X0.extra.cap)e=Math.min(e,X0.extra.cap);lines.push([X0.extra.n,e])}}
  const tot=lines.reduce((a,x)=>a+x[1],0);return{lines:lines.map(x=>({n:x[0],amt:Math.round(x[1]),top:x[2]})),total:Math.round(tot),rate:inc?tot/inc:0,inc,res:r}}

/* property tax on everything you own that's land or a building */
function propTax(L,b,r){r=r||residence(L);const out=[];(b.owned||[]).forEach(o=>{if(!['Houses','RealEstate','Commercial'].includes(o.cat))return;
  const v=PF.R&&PF.R.valueOf?PF.R.valueOf(L,o):o.paid||0,loc=o.loc||{},cc=loc.cc||r.cc,st=cc==='US'?(loc.city&&PF.GEO?(PF.GEO.where(loc.city,'','US').state||r.state):r.state):'';
  const rate=cc==='US'?(PROP[st]??0.01):(PROP_X[cc]??0.005),it=PF.R.itemOf?PF.R.itemOf(o.cat,o.k):null;out.push({n:it?it.n:o.k,amt:Math.round(v*rate),rate})});return out}

/* bills: pros only. Yearly amounts. */
const CAR_EV=new Set(['ev','tesla','taycan','rivian','lucid']);
function bills(L,b,r){r=r||residence(L);const out=[],add=(g,n,amt)=>{if(amt>=1)out.push({g,n,amt:Math.round(amt)})};
  const owned=b.owned||[],val=o=>PF.R&&PF.R.valueOf?PF.R.valueOf(L,o):o.paid||0,itn=o=>{const it=PF.R.itemOf?PF.R.itemOf(o.cat,o.k):null;return it?it.n:o.k};
  const houses=owned.filter(o=>o.cat==='Houses'),mainV=houses.reduce((a,o)=>Math.max(a,val(o)),0),rent=b.rent;
  const size=mainV?Math.min(12,Math.max(1,Math.sqrt(mainV/400000))):rent?Math.min(6,Math.max(1,Math.sqrt((rent.price||24000)/24000))):1,hh=1+(married(L)?1:0)+kidsN(L);
  /* utilities: scale with the size of home and how many live there */
  add('Utilities','Electric',1500*size*(0.8+hh*0.2));add('Utilities','Heating gas',900*size*(0.8+hh*0.2));add('Utilities','Water, sewer and trash',700*Math.sqrt(size)*(0.8+hh*0.2));
  add('Utilities','Internet',900+Math.min(3000,size*200));add('Utilities','Cell phone plan',1100*hh);
  houses.slice(1).forEach(o=>add('Utilities',`Upkeep: ${itn(o)}`,val(o)*0.006));
  /* insurance */
  const nw=L.career&&PF.R.netWorth?PF.R.netWorth(L):(b.cash||0)+owned.reduce((a,o)=>a+val(o),0),cars=owned.filter(o=>o.cat==='Cars');
  houses.forEach(o=>add('Insurance',`Home insurance: ${itn(o)}`,Math.max(1200,val(o)*(['FL','LA','CA','TX'].includes(r.state)?0.0075:0.0045))));
  if(!houses.length&&rent)add('Insurance','Renters insurance',300);
  cars.forEach(o=>add('Insurance',`Car insurance: ${itn(o)}`,Math.min(60000,1800+val(o)*0.025)*(r.state==='NY'||r.state==='MI'||r.state==='FL'?1.3:1)));
  add('Insurance',married(L)||kidsN(L)?'Health insurance (family)':'Health insurance',married(L)||kidsN(L)?26000:9000);
  add('Insurance','Dental and vision',married(L)||kidsN(L)?1800:600);
  const inc=PF.F&&PF.F.incomeOf?PF.F.incomeOf(L):0;add('Insurance','Life insurance',Math.min(60000,600+inc*0.004));
  if(!L.staff&&inc>0)add('Insurance','Career-ending injury insurance',inc*0.01);
  if(nw>1e6)add('Insurance','Umbrella liability policy',Math.min(25000,500+nw*0.0002));
  const bling=owned.filter(o=>['Jewelry','Watches','Art','Collectibles','Rare'].includes(o.cat)).reduce((a,o)=>a+val(o),0);if(bling>0)add('Insurance','Valuables insurance (jewelry, art)',bling*0.012);
  /* getting around */
  cars.forEach(o=>add('Transportation',`${CAR_EV.has(o.k)?'Charging':'Gas'} + upkeep: ${itn(o)}`,(CAR_EV.has(o.k)?1100:2600)+val(o)*0.01));
  if(cars.length)add('Transportation','Registration and tolls',300*cars.length+900);
  owned.filter(o=>o.cat==='Planes').forEach(o=>add('Planes and boats',`Hangar, crew, insurance, upkeep: ${itn(o)}`,Math.max(25000,val(o)*0.045)));
  owned.filter(o=>o.cat==='Boats').forEach(o=>add('Planes and boats',`Marina slip, insurance, upkeep: ${itn(o)}`,Math.max(2500,val(o)*0.10)));
  /* living */
  add('Living','Groceries and dining',7000+hh*4500);add('Living','Streaming and subscriptions',600+hh*120);add('Living','Gym, trainer and recovery',L.staff?1500:24000);
  const kids=kidsN(L);if(kids)add('Living',`Childcare and school (${kids} kid${kids>1?'s':''})`,kids*18000);
  const pets=owned.filter(o=>o.cat==='Pets'&&!['goldfish','hamster'].includes(o.k)).length;if(pets)add('Living',`Pet food and vet (${pets})`,pets*1500);
  const horses=owned.filter(o=>o.cat==='Horses').length;if(horses)add('Living',`Horse boarding and training (${horses})`,horses*30000);
  if(mainV>=8e6)add('Living','Household staff (housekeeper, chef, grounds)',Math.min(900000,120000+mainV*0.005));
  if(nw>=20e6)add('Living','Private security',Math.min(1.5e6,nw*0.002));
  /* the business of being a pro */
  if(!L.staff&&L.career){const p=PF.C.cp(L),sal=p&&p.contract?p.contract.sal:0;if(sal)add('Business','Agent fee (3% of salary)',sal*0.03)}
  add('Business','Accountant and tax prep',inc>1e6?15000:inc>200000?5000:1500);if(nw>5e6)add('Business','Financial advisor',Math.min(500000,nw*0.004));
  return out}

const isPro=L=>{const lv=L.staff&&PF.S&&PF.S.lvlOf?PF.S.lvlOf(L.level):L.level;return lv==='pro'};
/* rent income from your properties counts as income too (last season's, as an estimate) */
const taxableInc=(L,b)=>(PF.F&&PF.F.incomeOf?PF.F.incomeOf(L):0)+((b.rentIn||{})[L.season-1]||0);

function plan(L,b){const r=residence(L),it=incomeTax(L,taxableInc(L,b),r),pt=propTax(L,b,r),bl=isPro(L)?bills(L,b,r):[];
  return{res:r,income:it,prop:pt,bills:bl,taxYr:it.total+pt.reduce((a,x)=>a+x.amt,0),billsYr:bl.reduce((a,x)=>a+x.amt,0),pro:isPro(L)}}

/* every week of the regular season: a slice of the year's taxes (+ bills in the pros) comes out of your cash.
   Can't cover it? It goes on your tab and comes out of later weeks; still owed when the next season starts and
   it becomes a garnishment (a quarter of every paycheck). */
function week(L,b){if(!b||L.phase!=='regular')return;const key=L.season+'_'+L.week;if(b.taxWk===key)return;b.taxWk=key;
  const n=Math.max(1,(L.schedule||[]).length),P=plan(L,b),tx=Math.round(P.taxYr/n),bl=Math.round(P.billsYr/n),due=tx+bl;
  const log=(b.taxLog=b.taxLog||{})[L.season]=(b.taxLog||{})[L.season]||{tax:0,bills:0,prop:0,inc:0,unpaid:0};
  log.tax+=Math.round(P.income.total/n);log.prop+=tx-Math.round(P.income.total/n);log.bills+=bl;log.inc=P.income.inc;log.rate=P.income.rate;log.where=P.res.cc==='US'?`${P.res.city}, ${P.res.state}`:`${P.res.city}, ${P.res.country}`;
  if(b.owe>0&&L.season>(b.oweSince||L.season)){const left=Math.round(b.owe);b.owe=0;b.oweSince=null;b.garnish=b.garnish&&b.garnish.left>0?{...b.garnish,left:b.garnish.left+left}:{left,since:L.season,paid:0};
    PF.L.log(L,[],`Unpaid taxes and bills (${PF.L.money(left)}) went to collections. A quarter of every paycheck will be garnished until it's paid.`)}
  let want=due+(b.owe||0);const pay=Math.max(0,Math.min(want,Math.floor(b.cash)));b.cash-=pay;want-=pay;
  if(want>0){if(!(b.owe>0))b.oweSince=L.season;b.owe=want;log.unpaid=want}else{b.owe=0;b.oweSince=null}}

function summary(L,b){const P=plan(L,b);return P}
/* ---------- sales tax: charged on goods where you buy them ----------
   US: the state rate plus the average local rate (combined). Elsewhere: the country's VAT / GST. Homes, land and
   buildings, travel, club dues and family outings aren't taxed as sales. */
const SALES_US={AL:9.29,AK:1.82,AZ:8.38,AR:9.45,CA:8.85,CO:7.81,CT:6.35,DE:0,DC:6,FL:7,GA:7.38,HI:4.5,ID:6.03,IL:8.86,IN:7,IA:6.94,KS:8.65,KY:6,LA:10.11,ME:5.5,MD:6,MA:6.25,MI:6,MN:8.04,MS:7.06,MO:8.39,MT:0,NE:6.97,NV:8.24,NH:0,NJ:6.6,NM:7.62,NY:8.53,NC:7,ND:7.04,OH:7.24,OK:8.98,OR:0,PA:6.34,RI:7,SC:7.5,SD:6.11,TN:9.56,TX:8.2,UT:7.25,VT:6.36,VA:5.77,WA:9.43,WV:6.59,WI:5.7,WY:5.44};
const VAT={GB:20,FR:20,DE:19,IT:22,ES:21,NL:21,BE:21,SE:25,NO:25,DK:25,FI:25.5,IE:23,PT:23,PL:23,AT:20,CH:8.1,GR:24,CZ:21,HU:27,RO:19,JP:10,KR:10,CN:13,IN:18,AU:10,NZ:15,CA:13,MX:16,BR:17,AR:21,CL:19,CO:19,PE:18,ZA:15,NG:7.5,EG:14,KE:16,MA:20,SA:15,AE:5,QA:0,KW:0,BH:10,OM:5,TR:20,RU:20,UA:20,PK:18,BD:15,ID:11,MY:8,SG:9,TH:7,VN:10,PH:12,PS:16,JO:16,LB:11,IQ:0,IR:10,AF:10,DZ:19,TN:19,LY:0,HK:0,TW:5,LK:18,NP:13,GH:15,ET:15,TZ:18,UG:18,SN:18,CI:18,CM:19.25};
const NOTAX=new Set(['Houses','RealEstate','Commercial','Travel','Clubs','Family','Rent']);
function salesRate(L,loc){let cc,st;if(loc&&loc.cc){cc=loc.cc;st=loc.st||'';if(cc==='US'&&!st&&loc.city&&PF.GEO){const w=PF.GEO.where(loc.city,'','US');st=w.state||''}}else{const r=residence(L);cc=r.cc;st=r.state}
  if(cc==='US'){const r=SALES_US[st]??7;return{rate:r/100,label:`${st||'US'} sales tax ${r}%`}}const v=VAT[cc]??15;return{rate:v/100,label:`${cc} ${['CA','AU','NZ','IN','SG'].includes(cc)?'GST':'VAT'} ${v}%`}}
function salesTax(L,cat,price,loc){if(NOTAX.has(cat))return{tax:0,rate:0,label:''};const s=salesRate(L,loc);return{tax:Math.round(price*s.rate),rate:s.rate,label:s.label}}
PF.TAX={salesRate,salesTax,SALES_US,VAT,residence,incomeTax,propTax,bills,plan,week,summary,brTax,ST,INTL,FED,PROP,LOCAL,isPro};
})();
