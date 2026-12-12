/* Paper Football: what to do with your money besides buying things.
   - Stock market: 20 made-up companies. Blue chips climb slowly and steadily, growth stocks climb faster with bigger
     swings, and speculative ones mostly churn: some go bust (delisted, worth nothing) and a few go nuclear
     (5x to 25x overnight). Prices move every week of the season and through the offseason. A bust company is
     replaced by a new listing.
   - Horse racing: race horses from the shop can be entered in up to 2 races a season. The race class follows the
     horse (claiming, allowance, stakes, Grade 1); there's an entry fee, and the top 3 get prize money.
   - Giving: donate to causes (charities, human rights groups, humanitarian crises), build things in your hometown,
     or put your name on a hospital wing, a library and more. Big gifts help your reputation.
   - Stadium names: every team gets a home field name, and you can rename any of them. */
(function(){
const PF=window.PF=window.PF||{};
const LG=()=>PF.L;const money=v=>PF.L.money(v);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const hs=s=>{let h=13;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
/* ---------- stocks ---------- */
const KIND={blue:{mu:0.08,sd:0.12,dsd:0.14,beta:0.85,earn:0.03,bust:0,nuke:0,lab:'Blue chip'},growth:{mu:0.15,sd:0.30,dsd:0.32,beta:1.3,earn:0.08,bust:0.01,nuke:0.01,lab:'Growth'},spec:{mu:0.0,sd:0.65,dsd:0.6,beta:1.7,earn:0.15,bust:0.10,nuke:0.06,lab:'Speculative'},fund:{mu:0.07,sd:0.15,dsd:0.15,beta:1,earn:0,bust:0,nuke:0,lab:'Index funds'}};
/* index funds: one buy spreads your money over a whole slice of the market. [ticker, name, tracks, yearly fee, start price, what it is] */
const FUNDS=[['PFIX','PF 500 Index Fund','idx',0.0003,100,'Tracks the PF 500, the market index: the biggest names, weighted like the market. The classic set-it-and-forget-it fund.'],
  ['PFTM','Total Market Index Fund','all',0.0004,50,'Owns a slice of every listed company, big and small, in equal parts.'],
  ['PFBC','Blue Chip Index Fund','blue',0.0005,80,'Only the big, steady companies. Smaller swings, slower growth.'],
  ['PFGR','Growth Index Fund','growth',0.001,60,'Fast-growing companies. Bigger gains in good years, bigger drops in bad ones.'],
  ['PFSC','Small-Cap Speculative Index','spec',0.002,25,'Every speculative company at once. Some go bust, a few take off; owning them all spreads the risk.'],
  ['PFWD','World Index Fund','world',0.0008,40,'Companies from around the world. Moves partly with the US market and partly on its own.'],
  ['PFBD','Bond Index Fund','bond',0.0005,20,'Government and company bonds. Slow, steady, and often holds up when stocks fall.']];

const STOCKS=[['SMHT','Summit Holdings','blue',120],['NRTH','Northstar Bank','blue',64],['IRNC','Ironclad Tools','blue',88],['CRWN','Crown Foods','blue',45],['PWRG','Powergrid Utilities','blue',72],['MDCL','Meridian Health','blue',150],['RAIL','Coast-to-Coast Rail','blue',96],['SHLD','Shield Insurance','blue',58],
  ['BOLT','Bolt Energy Drinks','growth',34],['APXA','Apex Audio','growth',41],['VLCT','Velocity Shoes','growth',27],['CLDN','Cloudnine Software','growth',112],['GRNR','Greenroot Farms','growth',19],
  ['QNTM','Quantum Paper','spec',6],['MOON','Moonshot Rockets','spec',3.5],['FLKR','Flicker Social','spec',9],['DRCN','Draco Mining','spec',2.2],['HYPR','Hyperloop Ventures','spec',4.8],['ZOOM','Zoomcart Delivery','spec',7.5],['NOVA','Nova Biotech','spec',12]];
const BIO={SMHT:['A holding company that owns a dozen boring, profitable businesses: paper mills, trucking, insurance.',1921],NRTH:['A national bank: checking, mortgages and business loans in 30 states.',1888],IRNC:['Hand tools and power tools for contractors and weekend fixers.',1902],CRWN:['Cereal, frozen pizza and snack cakes in every grocery store.',1934],
  PWRG:['Electricity and natural gas for 9 million homes.',1911],MDCL:['Hospitals, clinics and a pharmacy chain.',1956],RAIL:['A freight railroad from coast to coast.',1869],SHLD:['Car, home and life insurance.',1925],
  BOLT:['Energy drinks, sponsor of half the athletes you know.',2005],APXA:['Headphones and speakers, big with athletes and gamers.',2008],VLCT:['Running shoes and training gear.',1994],CLDN:['Software that runs payroll and scheduling for 200,000 businesses.',2011],GRNR:['Indoor farms that grow lettuce year-round.',2016],
  QNTM:['Says it can make a computer out of folded paper. Nobody is sure.',2021],MOON:['Small rockets for satellites. Two launches, one success.',2018],FLKR:['A video app for 15-second trick shots.',2020],DRCN:['Digs for lithium in places no one else will.',2019],HYPR:['Wants to build tube trains between big cities.',2017],ZOOM:['Grocery delivery in 20 minutes, losing money on every order.',2019],NOVA:['A biotech with one drug in trials. Could be huge, could be nothing.',2015]};
const BIO_B={Labs:'research lab chasing the next big invention',Motors:'electric scooter and car maker',Networks:'internet infrastructure company',Robotics:'company building warehouse robots',Foods:'plant-based food brand',Games:'video game studio',Energy:'solar and battery company',Health:'digital health startup',Studios:'streaming and film studio',Logistics:'shipping and delivery company'};
function bioOf(s){const b=BIO[s.t];if(b)return{d:b[0],y:b[1]};const k=String(s.n).split(' ')[1];return{d:`A young ${BIO_B[k]||'company'}, newly listed on the market.`,y:(s.ipo||2026)-ri0(2,8)}}
const ri0=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/* 100 more listed companies across real-world sectors, made up and generated the same way every time */
const SECT=[['Bank','banks','blue',['Trust','Savings','Capital','Financial']],['Utility','power and water utility','blue',['Power','Gas & Electric','Water','Energy']],['Rail','freight and logistics company','blue',['Freight','Transport','Shipping','Logistics']],['Retail','store chain','blue',['Stores','Mart','Outfitters','Goods']],
  ['Food','packaged food maker','blue',['Foods','Kitchens','Farms','Brands']],['Pharma','drug maker','growth',['Pharma','Therapeutics','Bio','Labs']],['Tech','software company','growth',['Software','Systems','Cloud','Data']],['Chip','chip designer','growth',['Semiconductor','Micro','Silicon','Circuits']],
  ['Auto','car maker','growth',['Motors','Automotive','Drive','EV']],['Media','media and streaming company','growth',['Media','Studios','Networks','Pictures']],['Space','space startup','spec',['Aerospace','Orbital','Launch','Space']],['Crypto','digital currency platform','spec',['Coin','Chain','Ledger','Token']],
  ['Mining','mining company','spec',['Mining','Minerals','Resources','Metals']],['Biotech','early-stage biotech','spec',['Genomics','Cures','Cell','Bio']],['Energy','clean energy startup','spec',['Solar','Wind','Fusion','Hydrogen']]];
const PREF=['Acme','Allied','Apex','Arrow','Aurora','Beacon','Blue Ridge','Cascade','Cedar','Citadel','Cobalt','Compass','Crescent','Delta','Eagle','Evergreen','Falcon','Frontier','Granite','Harbor','Horizon','Keystone','Liberty','Lighthouse','Magnolia','Meridian','Metro','Midwest','Nimbus','Oakmont','Pacific','Patriot','Pinnacle','Prairie','Redwood','Riverbend','Sterling','Summit','Sunrise','Titan'];
const MORE=(()=>{const out=[],used=new Set(STOCKS.map(s=>s[0]));for(let i=0;i<100;i++){const sec=SECT[i%SECT.length],pre=PREF[(i*7+Math.floor(i/SECT.length))%PREF.length],suf=sec[3][Math.floor(i/SECT.length)%4],n=`${pre} ${suf}`;
  let t=(pre.replace(/[^A-Z]/g,'')+suf.replace(/[^A-Za-z]/g,'').toUpperCase()).slice(0,4);let j=0;while(used.has(t))t=(pre.slice(0,2)+suf.slice(0,1)+String.fromCharCode(65+(j++)%26)).toUpperCase();used.add(t);
  const h=hs(n),p=sec[2]==='blue'?20+h%180:sec[2]==='growth'?10+h%120:1+(h%2000)/100;out.push([t,n,sec[2],Math.round(p*100)/100,sec[1],1880+(sec[2]==='blue'?h%90:sec[2]==='growth'?60+h%60:120+h%22)])}return out})();
const IPO_A=['Bright','Peak','Atlas','Echo','Vector','Lumen','Orbit','Harbor','Pioneer','Ember'],IPO_B=['Labs','Motors','Networks','Robotics','Foods','Games','Energy','Health','Studios','Logistics'];
/* five years of made-up past prices, ending at today's price, so every chart has history from day one */
function seedHist(x,season){const K=KIND[x.k],n=20,pts=[];let p=x.p;for(let i=99;i>=0;i--){pts.unshift([season-5+Math.floor(i/n),Math.round(p*100)/100]);p=Math.max(0.05,p/Math.exp(K.mu/n+K.sd/Math.sqrt(n)*gauss()*0.8))}x.all=pts;x.h=pts.slice(-20).map(a=>a[1])}
function mkt(L){if(!L.mkt){L.mkt={idx:1000,idxD:[1000],list:STOCKS.map(s=>({t:s[0],n:s[1],k:s[2],p:s[3],h:[s[3]],dead:false}))}}if(!L.mkt.more){L.mkt.more=1;MORE.forEach(s=>{if(!L.mkt.list.some(x=>x.t===s[0]))L.mkt.list.push({t:s[0],n:s[1],k:s[2],p:s[3],h:[s[3]],dead:false,bio:{d:`A ${s[4]}.`,y:s[5]}})})}if(!L.mkt.funds){L.mkt.funds=1;FUNDS.forEach(f=>{if(!L.mkt.list.some(x=>x.t===f[0]))L.mkt.list.push({t:f[0],n:f[1],k:'fund',fund:f[2],fee:f[3],p:f[4],h:[f[4]],dead:false,bio:{d:f[5]+` Yearly fee: ${(f[3]*100).toFixed(2)}%.`,y:1976+FUNDS.indexOf(f)*6}})})}L.mkt.list.forEach(x=>{if(!x.all&&!x.ipo)seedHist(x,L.season)});return L.mkt}
/* Daily trading, like a real market: every step is about 13 trading days (20 steps = 252 days = one year).
   Each day the whole market moves together (with calm stretches, jittery stretches and the odd crash), each stock
   follows the market by its beta plus its own news, and every quarter there's an earnings day that can gap it up or down. */
const DPS=13,TD=252,MKT=0.09,tick=t=>{let h=0;for(const ch of t)h=(h*31+ch.charCodeAt(0))>>>0;return h%63};
function day(L,M){M.day=(M.day||0)+1;M.vol=M.vol||1;
  M.vol=Math.min(2.3,Math.max(0.65,M.vol*Math.exp(0.05*gauss())+(1-M.vol)*0.06));if(Math.random()<0.0012)M.vol=Math.max(M.vol,1.8+Math.random()*0.4);
  const fat=Math.random()<0.02?2:1,mr=MKT/TD-0.5*0.0256/TD+0.15/Math.sqrt(TD)*M.vol*fat*gauss();M.idx=Math.round((M.idx||1000)*Math.exp(mr)*100)/100;(M.idxD=M.idxD||[]).push(M.idx);if(M.idxD.length>260)M.idxD.shift();
  M.list.forEach(s=>{if(s.dead||s.fund)return;const K=KIND[s.k],sv=K.dsd*Math.sqrt(M.vol);let r=(K.mu-MKT*K.beta)/TD-0.5*sv*sv/TD+K.beta*mr+sv/Math.sqrt(TD)*gauss();
    if((M.day+tick(s.t))%63===0){r+=gauss()*K.earn;s.earnD=M.day}
    if(K.bust&&Math.random()<K.bust/TD){s.prev=s.p;s.p=0;s.dead=true;s.died=L.season;s.h.push(0);return}
    if(K.nuke&&Math.random()<K.nuke/TD)r=Math.log(rnd(3,12));
    s.prev=s.p;s.p=Math.max(0.01,Math.round(s.p*Math.exp(r)*100)/100);(s.d=s.d||[]).push(s.p);if(s.d.length>260)s.d.shift()})
  /* funds move with the slice of the market they own: its beta to the market, plus that slice's own ups and downs, minus a tiny daily slice of the fee */
  const FB={idx:[1,0,0],all:[1.05,0.03,0.004],blue:[0.85,0.03,0.006],growth:[1.25,0.08,0.012],spec:[1.45,0.14,0.012],world:[0.7,0.11,0.012],bond:[-0.08,0.05,0.04]};
  M.list.forEach(s=>{if(!s.fund)return;const [bt,id,a]=FB[s.fund]||FB.idx,ex=Math.exp(mr)-1;let r=bt*(ex-MKT/TD)+(s.fund==='bond'?0:MKT/TD)*1+a/TD-(s.fund==='bond'?MKT/TD*0:0)+id/Math.sqrt(TD)*Math.sqrt(M.vol)*gauss();
    if(s.fund==='idx')r=ex;else if(s.fund==='bond')r=-0.08*(ex-MKT/TD)+0.04/TD+id/Math.sqrt(TD)*gauss();
    r-=s.fee/TD;s.prev=s.p;s.p=Math.max(0.01,Math.round(s.p*(1+r)*100)/100);(s.d=s.d||[]).push(s.p);if(s.d.length>260)s.d.shift()})}
function step(L){const M=mkt(L);for(let d=0;d<DPS;d++)day(L,M);
  M.list.forEach(s=>{if(s.dead)return;s.h.push(s.p);if(s.h.length>40)s.h.shift();(s.all=s.all||[]).push([L.season,s.p]);if(s.all.length>600)s.all.splice(0,s.all.length-600)})}
/* one trading day on its own: used when a day passes in First Person */
function oneDay(L){const M=mkt(L);day(L,M)}
const dayChg=s=>s&&s.d&&s.d.length>1?s.d[s.d.length-1]/s.d[s.d.length-2]-1:0;
/* weekly during the season; a stretch of steps over the offseason (about 20 steps a year in all) */
function weekly(L){const M=mkt(L),key=L.season+'_'+L.week;if(M.wk===key||L.phase!=='regular')return;M.wk=key;step(L)}
function seasonEnd(L){const ups=folkTick(L);if(ups&&ups.length){const mine=new Set();[L.career&&L.career.bank,L.staff&&PF.S&&PF.S.staffBank(L)].forEach(b=>(b&&b.cards||[]).forEach(c=>mine.add(c.pid)));ups.filter(u=>mine.has(u.pid)&&(u.to==='college'||u.to==='pro')).slice(0,2).forEach(u=>{PF.L.log(L,[],`${u.name}, a player on one of your cards, makes it to ${u.to==='pro'?'the pros':'college'}.`);PF.L.pushScene(L,{k:'cardup',name:u.name,to:u.to,pid:u.pid})})}const M=mkt(L);if(M.se===L.season)return;M.se=L.season;const n=Math.max(2,20-(L.schedule||[]).length);for(let i=0;i<n;i++)step(L);
  /* busted companies leave; new ones list */
  M.list.forEach((s,i)=>{if(s.dead&&s.died<L.season){let t,nm;do{nm=IPO_A[Math.floor(Math.random()*10)]+' '+IPO_B[Math.floor(Math.random()*10)];t=nm.replace(/[^A-Z]/g,'').slice(0,2)+nm.split(' ')[1].slice(0,2).toUpperCase()}while(M.list.some(x=>x.t===t&&!x.dead));
    const k=Math.random()<0.5?'spec':'growth',p=Math.round(rnd(5,30)*100)/100;M.list[i]={t,n:nm,k,p,h:[p],all:[[L.season+1,p]],dead:false,ipo:L.season+1};M.list[i].bio=bioOf(M.list[i])}})}
const stk=b=>b.stocks=b.stocks||{};
function price(L,t){const s=mkt(L).list.find(x=>x.t===t);return s&&!s.dead?s.p:0}
function buy(L,b,t,amt){const p=price(L,t);if(!p)return{ok:false,msg:'That stock isn\'t trading.'};amt=Math.min(amt,b.cash);if(amt<p)return{ok:false,msg:'Not enough cash.'};
  const sh=Math.floor(amt/p),cost=Math.round(sh*p*100)/100;const h=stk(b)[t]||(stk(b)[t]={sh:0,cost:0});h.sh+=sh;h.cost+=cost;b.cash-=cost;return{ok:true,msg:`Bought ${sh.toLocaleString()} shares of ${t} for ${money(cost)}.`}}
function sell(L,b,t){const h=stk(b)[t];if(!h)return{ok:false,msg:'You don\'t own that.'};const p=price(L,t),v=Math.round(h.sh*p);b.cash+=v;const gain=v-h.cost;delete stk(b)[t];
  return{ok:true,msg:`Sold ${t} for ${money(v)} (${gain>=0?'up':'down'} ${money(Math.abs(gain))}).`}}
/* a holding in a company that went bust is worth nothing; it gets cleared at the next look */
function holdings(L,b){const M=mkt(L),out=[];Object.entries(stk(b)).forEach(([t,h])=>{const s=M.list.find(x=>x.t===t);out.push({t,n:s?s.n:t,sh:h.sh,cost:h.cost,val:Math.round(h.sh*(s&&!s.dead?s.p:0)),dead:!s||s.dead})});return out}
function clearDead(L,b){holdings(L,b).forEach(h=>{if(h.dead)delete stk(b)[h.t]})}
const stockVal=(L,b)=>holdings(L,b).reduce((a,h)=>a+h.val,0);
/* ---------- horses ---------- */
/* speed 40-99; race horses only. Class follows speed. */
const HORSES=[['pony','Trail pony',2500,'Gentle. Great with kids.',0],['quarter','Quarter horse',15e3,'A ranch horse that loves a sprint.',0],['arab','Arabian stallion',1e6,'Beautiful, proud and expensive.',0],['show','Show jumper',120e3,'Clears six feet with room to spare.',0],
  ['claimer','Claiming racehorse',40e3,'Runs in the cheap races. Has heart.',52],['maiden','Unraced 2-year-old',150e3,'Nobody knows yet. Could be anything.',0.5],['allow','Allowance racehorse',400e3,'Steady in the mid-level races.',66],
  ['stakes','Stakes winner',2.5e6,'Already won a big one.',78],['grade1','Grade 1 champion',12e6,'One of the best in the country.',88],['crown','Triple Crown prospect',30e6,'The one everybody is talking about.',94]];
const RCLASS=[[0,'Claiming race',25e3],[60,'Allowance race',100e3],[74,'Stakes race',500e3],[86,'Grade 1 race',3e6]];
function horseSpeed(o){if(o.spd==null){const h=HORSES.find(x=>x[0]===o.k);let v=h?h[4]:0;if(v===0.5)v=Math.round(rnd(48,92));o.spd=v||0}return o.spd}
function race(L,b,i,who){const o=(b.owned||[])[i];if(!o||o.cat!=='Horses')return{ok:false,msg:'Not a horse.'};const spd=horseSpeed(o);if(!spd)return{ok:false,msg:'This one isn\'t a racehorse.'};
  o.rc=o.rc||{};if((o.rc[L.season]||0)>=2)return{ok:false,msg:'Two races a season. Let him rest.'};
  const cls=RCLASS.filter(c=>spd>=c[0]).pop(),fee=Math.round(cls[2]*0.02);if(b.cash<fee)return{ok:false,msg:`The entry fee is ${money(fee)}.`};b.cash-=fee;o.rc[L.season]=(o.rc[L.season]||0)+1;
  const mean=cls[0]?cls[0]+6:50,field=Array.from({length:7},()=>mean+gauss()*7+rnd(0,16)),mine=spd+rnd(0,16),place=1+field.filter(x=>x>mine).length;
  const pay=place===1?0.6:place===2?0.2:place===3?0.1:0,prize=Math.round(cls[2]*pay);b.cash+=prize;o.starts=(o.starts||0)+1;if(place===1)o.wins=(o.wins||0)+1;o.earn=(o.earn||0)+prize;(b.horse=b.horse||{})[L.season]=((b.horse||{})[L.season]||0)+prize-fee;
  const nm=o.name||(HORSES.find(x=>x[0]===o.k)||[])[1]||'Your horse';LG().log(L,[],`${who}'s ${nm} finishes ${['','1st','2nd','3rd'][place]||place+'th'} in a ${cls[1].toLowerCase()} (${money(prize)}).`);
  LG().pushScene(L,{k:'race',place,prize,fee,cls:cls[1],purse:cls[2],nm});return{ok:true,place,prize}}
/* ---------- giving ---------- */
const CAUSES=[['hunger','Hunger relief','Meals for families who need them.'],['kids','Children\'s hospital','Care for sick kids.'],['rights','Human rights organization','Defending people\'s basic rights around the world.'],['crisis','Humanitarian crisis relief','Food, water, shelter and medicine where war and disaster hit.'],
  ['refugee','Refugee aid','Help for families forced from their homes.'],['water','Clean water','Wells and water systems for villages.'],['edu','Education fund','School supplies, tutoring and scholarships.'],['disaster','Disaster relief','Rebuilding after storms, floods and fires.'],['youth','Youth sports','Gear and fields for kids who can\'t afford to play.'],['vets','Veterans support','Housing and care for veterans.']];
const HOME=[['court','Charity basketball court',75e3,'A new court at the park.'],['play','Playground',150e3,'Slides, swings and a climbing wall.'],['scholar2','Scholarship fund',500e3,'College money for kids from town.'],['field2','Youth football field',1.5e6,'Real turf for the youth league.'],['lights','Turf and lights for the high school',4e6,'Friday nights, finally done right.'],['rec','Community rec center',8e6,'A gym, a pool and after-school programs.']];
const NAMES=[['lib','Library wing',5e6,'Library Wing'],['gallery','Museum gallery',10e6,'Gallery'],['wing','Hospital wing',25e6,'Wing'],['research','Research center',40e6,'Research Center'],['stad','University stadium renovation',50e6,'Field at the University Stadium'],['childh','Children\'s hospital',100e6,'Children\'s Hospital']];
function giveRep(L,amt){const bump=amt>=1e6?Math.min(6,Math.round(Math.log10(amt/1e5))):amt>=1e5?1:0;if(!bump)return 0;if(L.staff)L.staff.rep=clamp((L.staff.rep||0)+bump,0,100);else if(L.career){const p=PF.C.cp(L);if(p)p.rep=clamp((p.rep??50)+bump,0,100)}return bump}
function donate(L,b,k,amt,who){const c=CAUSES.find(x=>x[0]===k);amt=Math.round(amt);if(!c||amt<=0)return{ok:false,msg:'Pick a cause and an amount.'};if(b.cash<amt)return{ok:false,msg:'Not enough cash.'};
  b.cash-=amt;(b.given=b.given||{})[k]=((b.given||{})[k]||0)+amt;const r=giveRep(L,amt);LG().log(L,[],`${who} donates ${money(amt)} to ${c[1].toLowerCase()}.`);if(amt>=1e6)LG().pushScene(L,{k:'give',what:c[1],amt});
  return{ok:true,msg:`You gave ${money(amt)} to ${c[1].toLowerCase()}. Thank you.${r?` Reputation +${r}.`:''}`}}
function build(L,b,k,town,who){const h=HOME.find(x=>x[0]===k);if(!h)return{ok:false,msg:'Not found.'};if(b.cash<h[2])return{ok:false,msg:`You need ${money(h[2]-b.cash)} more.`};
  b.cash-=h[2];(b.built=b.built||[]).push({k,town,season:L.season,cost:h[2]});const r=giveRep(L,h[2]);LG().log(L,[],`${who} pays for a ${h[1].toLowerCase()} in ${town}.`);LG().pushScene(L,{k:'give',what:`${h[1]} in ${town}`,amt:h[2],home:1});return{ok:true,msg:`${h[1]} for ${town}!${r?` Reputation +${r}.`:''}`}}
function nameGift(L,b,k,who,where){const n=NAMES.find(x=>x[0]===k);if(!n)return{ok:false,msg:'Not found.'};if(b.cash<n[2])return{ok:false,msg:`You need ${money(n[2]-b.cash)} more.`};
  b.cash-=n[2];const title=`The ${who} ${n[3]}`;(b.named=b.named||[]).push({k,title,where,season:L.season,cost:n[2]});const r=giveRep(L,n[2]);LG().log(L,[],`${who} gives ${money(n[2])}: ${title}${where?' in '+where:''}.`);LG().pushScene(L,{k:'give',what:title,amt:n[2],named:1});
  return{ok:true,msg:`${title}. Your name is on it.${r?` Reputation +${r}.`:''}`}}
/* Houses of worship: build one anywhere in the world; the price depends on where. A gift to the community, never yours to own or sell. */
const WORSHIP=[['mosque','Mosque',3e6],['church','Church',3e6],['synagogue','Synagogue',3e6],['hindu','Hindu temple',3e6],['buddhist','Buddhist temple',2.5e6],['gurdwara','Sikh gurdwara',2.5e6],['interfaith','Interfaith chapel',1.5e6]];
const worshipCost=(k,loc)=>{const w=WORSHIP.find(x=>x[0]===k);return w&&loc?PF.R.locPrice(w[2],loc):0};
function buildWorship(L,b,k,loc,who){const w=WORSHIP.find(x=>x[0]===k);if(!w||!loc||!loc.city)return{ok:false,msg:'Pick a place first.'};const cost=worshipCost(k,loc);if(b.cash<cost)return{ok:false,msg:`You need ${money(cost-b.cash)} more.`};
  b.cash-=cost;const C=PF.INDY&&PF.INDY.country(loc.cc),where=`${loc.city}, ${C?C.name:loc.cc}`;(b.worship=b.worship||[]).push({k,n:w[1],loc,season:L.season,cost});const r=giveRep(L,cost);LG().log(L,[],`${who} pays to build a ${w[1].toLowerCase()} in ${where}.`);LG().pushScene(L,{k:'give',what:`a new ${w[1].toLowerCase()} in ${where}`,amt:cost,home:1});
  return{ok:true,msg:`A new ${w[1].toLowerCase()} for ${loc.city}.${r?` Reputation +${r}.`:''}`}}
const givenTotal=b=>(b.worship||[]).reduce((a,x)=>a+x.cost,0)+Object.values(b.given||{}).reduce((a,x)=>a+x,0)+(b.built||[]).reduce((a,x)=>a+x.cost,0)+(b.named||[]).reduce((a,x)=>a+x.cost,0);
/* ---------- stadium names ---------- */
const SUFF=['Stadium','Field','Park','Memorial Stadium','Bowl','Coliseum'],SPON=['Summit Bank','Northstar','Crown Foods','Ironclad','Bolt Energy','Meridian Health','Coast-to-Coast','Shield Insurance','Apex Audio','Cloudnine'];
function stadium(L,t){if(!t)return '';if(!t.stadium){const h=hs(t.city+t.nick),lv=L.level,town=t.town||t.city;
    t.stadium=['prek','k2','e35','elem','ms'].includes(lv)?`${town} Community Field`:lv==='hs'?`${town} High School ${h%2?'Field':'Stadium'}`:lv==='college'?`${t.city} ${h%3?'Memorial Stadium':'Field'}`:lv==='rec'?`${town} Park`:h%2?`${SPON[h%SPON.length]} ${['Field','Stadium','Park','Dome'][h%4]}`:`${t.city} ${SUFF[h%SUFF.length]}`}
  return t.stadium}
/* ---------- football cards ----------
   Rip packs or buy singles of real players in your league. Parallels have print runs, like real cards: Refractor /499,
   Blue /150, Gold /50, Orange /25, Red /5 and the Superfractor 1/1. Autographs and patch autos multiply the value. A
   card's value follows the player: stars are worth far more, and when a player gets better (or worse) his cards go
   up (or down). The odds are real-world odds: most packs are worth less than you paid, and the big hits are rare.
   Pack odds (one in N packs): retail ($5): Refractor 12, Blue 36, Gold 110, Orange 250, Red 1,400, 1/1 9,000, auto 120.
   Hobby ($150): Refractor 1.5, Blue 4, Gold 10, Orange 20, Red 100, 1/1 650, one auto guaranteed.
   Premium ($800): a Blue-or-better patch auto guaranteed, Gold 2, Orange 4, Red 20, 1/1 120.
   Ultra ($5,000): an Orange-or-better patch auto guaranteed, Red 3, 1/1 15. */
const TIERS={base:['Base',0,0.2,'#e5e7eb'],ref:['Refractor',499,12,'#a5f3fc'],blue:['Blue',150,35,'#3b82f6'],gold:['Gold',50,110,'#eab308'],orange:['Orange',25,240,'#f97316'],red:['Red',5,1100,'#dc2626'],sf:['Superfractor',1,6000,'#111827'],lm:['Logo patch',1,22000,'#0b1220']};
const TORD=['lm','sf','red','orange','gold','blue','ref'];
/* Pull odds modeled on real products (1 in N packs). Retail ~ a $5 blaster pack: 1/1s are about 1 in 10,000.
   Hobby ~ a $100-150 Prizm hobby pack: any 1/1 about 1 in 800, /5 about 1 in 150. Premium ~ a high-end box.
   Ultra ~ a $2,500-5,000 National Treasures-style box: a 1/1 logo patch (the "shield") about 1 in 80.
   Vault ~ a case break: a logo patch about 1 in 15. The odds are for ANY player; a superstar's 1/1 is far rarer. */
const PACKS=[['retail','Retail pack',5,8,{ref:12,blue:40,gold:120,orange:300,red:2000,sf:10000},120,null],['hobby','Hobby pack',150,12,{ref:1.5,blue:4,gold:12,orange:24,red:150,sf:800},1,null],
  ['premium','Premium pack',800,6,{gold:2,orange:4,red:35,sf:200},1,'blue'],['ultra','Ultra pack',5000,4,{orange:1.5,red:4,sf:20,lm:80},1,'orange'],['vault','Vault box',25000,3,{red:1.5,sf:5,lm:15},1,'red']];
const LVS={pro:0.62,college:0.45,hs:0.08,ms:0.03,e35:0.012,k2:0.008,prek:0.006,rec:0.02};
/* ---------- cards of every level, and players who grow up ----------
   Every card's player is tracked in L.cardFolk by a talent score (z: how good he is for his level). Each season he
   ages and moves up: everyone moves through youth levels by age; about 7% of high schoolers make college and about
   2% of college players make the pros, the best ones far more often. Few cards exist of a pro from his early years, so like a real
   pre-rookie prospect card, it's worth MORE than his current card: Pre-K 1.6x, K-2 1.5x, 3-5 1.4x, middle school 1.3x,
   high school 1.2x, college 1.1x. */
const LVORD=['prek','k2','e35','ms','hs','college','pro'],LVAGE={prek:[4,5],k2:[5,8],e35:[8,11],ms:[11,14],hs:[14,18],college:[18,22],pro:[22,40]};
const VINT={prek:1.6,k2:1.5,e35:1.4,ms:1.3,hs:1.2,college:1.1,pro:1,rec:1};
const PACK_LV={pro:1,college:0.62,hs:0.14,ms:0.11,e35:0.1,k2:0.1,prek:0.1,rec:0.1};
const lvStat=lv=>PF.L.LEVELS[lv]||{mean:60,sd:9};
const folkOvr=f=>{const s=lvStat(f.lv);return Math.round(s.mean+(s.sd||9)*f.z)};
function folkOf(L,c){L.cardFolk=L.cardFolk||{};let f=L.cardFolk[c.pid];if(!f){const s=lvStat(c.lv||L.level);f=L.cardFolk[c.pid]={name:c.name,lv:c.lv||L.level,z:((c.ovr||s.mean)-s.mean)/(s.sd||9),age:c.age||16,born:L.season-(c.age||16)};}return f}
const sig=x=>1/(1+Math.exp(-x));
function folkTick(L){const F=L.cardFolk;if(!F||F.tick===L.season)return;Object.defineProperty(F,'tick',{value:L.season,enumerable:false,writable:true,configurable:true});const out=[];
  for(const [pid,f] of Object.entries(F)){if(pid==='tick')continue;const live=L.players&&L.players[pid];if(live&&!live.retired&&live.team!=null&&f.lv===L.level){const st=lvStat(L.level);f.z=(live.ovr-st.mean)/(st.sd||9)+(live.pot||0)/40;f.age=live.age;continue}
    if(f.out||f.lv==='pro'&&f.age>34){f.out=true;continue}f.age++;f.z+=(Math.random()-0.45)*0.35;const i=LVORD.indexOf(f.lv);if(i<0)continue;const nx=LVORD[i+1];if(!nx)continue;
    if(f.age>=LVAGE[f.lv][1]){const p=f.lv==='hs'?sig((f.z-1.45)*3):f.lv==='college'?sig((f.z-1.9)*3):0.97;if(Math.random()<p){const was=f.lv;f.lv=nx;f.z-=f.lv==='college'||f.lv==='pro'?1.1:0.15;out.push({pid,name:f.name,from:was,to:nx})}else f.out=true}}
  return out}
function syn(lv,n,season){const st=lvStat(lv),a=LVAGE[lv]||[16,18],US=(PF.INTL&&PF.INTL.countries||[]).find(c=>c.cc==='US'),cities=US?US.c.map(x=>x[0]):['Springfield'],nick=['Eagles','Tigers','Lions','Bears','Hawks','Wolves','Rams','Panthers','Knights','Bulldogs','Mustangs','Falcons'];
  return Array.from({length:n},(_,i)=>{const z=PF.L.LEVELS[lv]?(Math.random()+Math.random()+Math.random()-1.5)*1.4+0.3:0,city=cities[Math.floor(Math.random()*cities.length)],nk=nick[Math.floor(Math.random()*nick.length)];
    return{id:'cf'+lv+season+'_'+Math.random().toString(36).slice(2,8),name:PF.L.randName(),pos:['QB','RB','WR','TE','DE','LB','CB','S'][Math.floor(Math.random()*8)],ovr:Math.round(st.mean+(st.sd||9)*z),age:a[0]+Math.floor(Math.random()*(a[1]-a[0])),abbr:city.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),city,nick:nk,col:['#1d4ed8','#b91c1c','#047857','#7c3aed','#ea580c','#0f766e','#334155','#a16207'][Math.floor(Math.random()*8)],lv}})}
const SYN={};function synPool(L,lv){const k=lv+'_'+L.season;if(!SYN[k])SYN[k]=syn(lv,80,L.season);return SYN[k]}
function cardPool(L,lv){if(lv&&lv!==L.level)return synPool(L,lv);return Object.values(L.players||{}).filter(p=>p.team!=null&&!p.retired&&p.pos!=='K'&&L.teams[p.team]&&!L.teams[p.team].out)}
function baseVal(L,ovr,age,lvk){lvk=lvk||L.level;const lv=PF.L.LEVELS[lvk]||{mean:70,sd:9},z=(ovr-lv.mean)/(lv.sd||9),sc=LVS[lvk]??0.03;return Math.max(0.05,0.3*sc*Math.exp(1.25*z)*(lvk==='pro'&&age<=22?2:1))}
/* stars sell for far more than their rating alone: the league's top 1% get a big premium, like real chase cards */
const RANKC=new WeakMap();function starMult(L,pid){let m=RANKC.get(L);const key=L.season+'_'+L.week;if(!m||m.key!==key){const ps=cardPool(L).sort((a,b)=>b.ovr-a.ovr),map={};ps.forEach((p,i)=>map[p.id]=i/Math.max(1,ps.length));m={key,map};RANKC.set(L,m)}const q=m.map[pid];return q==null?1:q<0.01?3.5:q<0.03?2.2:q<0.08?1.4:1}
function cardVal(L,c){const t=TIERS[c.tier]||TIERS.base,am=(c.auto==='patch'?6:c.auto?4:1),plv=c.lv||L.level,p=L.players&&L.players[c.pid],f=L.cardFolk&&L.cardFolk[c.pid];
  let v;if(p&&!p.retired&&p.team!=null&&plv===L.level&&(!f||f.lv===L.level))v=baseVal(L,p.ovr,p.age,plv)*starMult(L,c.pid);
  else if(f&&f.lv!==plv){const now=baseVal(L,folkOvr(f),f.age,f.lv)*(VINT[plv]||0.5),then=baseVal(L,c.ovr,c.age,plv);v=Math.max(then,now)*(f.out?0.8:1)}
  else v=baseVal(L,f?folkOvr(f):c.ovr,c.age,plv)*(f&&f.out?0.8:1);
  return Math.round(v*t[2]*am*100)/100}
function cardNow(L,c){const f=L.cardFolk&&L.cardFolk[c.pid];if(!f||f.lv===(c.lv||L.level))return f&&f.out?'retired':'';return `now ${PF.L.LEVELS[f.lv]?PF.L.LEVELS[f.lv].label:f.lv}${f.out?' (retired)':''} · Ovr ${folkOvr(f)}`}
function mkCard(L,p,tier,auto){const t=TIERS[tier],sy=!!p.lv,c={pid:p.id,name:p.name,pos:p.pos,team:sy?p.abbr:L.teams[p.team]?L.teams[p.team].abbr:'',col:sy?p.col:L.teams[p.team]?L.teams[p.team].color:'#334155',ovr:p.ovr,age:p.age,tier,auto:auto||'',serial:t[1]?`${1+Math.floor(Math.random()*t[1])}/${t[1]}`:'',season:L.season,lv:sy?p.lv:L.level};
  if(sy||p.pot!=null){const f=folkOf(L,c);if(!sy)f.z+=(p.pot||0)/40}return c}
const packPrice=(P,lv)=>Math.max(1,Math.round(P[2]*(PACK_LV[lv]??1)));
function rip(L,b,key,lv){lv=lv||L.level;const P0=PACKS.find(x=>x[0]===key);if(!P0)return{ok:false,msg:'Not found.'};const P=P0.slice();P[2]=packPrice(P0,lv);if(b.cash<P[2])return{ok:false,msg:'Not enough cash.'};const pool=cardPool(L,lv);if(!pool.length)return{ok:false,msg:'No players to put on cards.'};
  b.cash-=P[2];b.cardSpent=(b.cardSpent||0)+P[2];const [,,,n,odds,autoN,guar]=P,pick=()=>pool[Math.floor(Math.random()*pool.length)],out=[];
  TORD.forEach(t=>{if(odds[t]&&out.length<n&&Math.random()<1/odds[t])out.push(mkCard(L,pick(),t))});
  if(guar&&!out.some(c=>TORD.indexOf(c.tier)<=TORD.indexOf(guar))){const ok=TORD.slice(TORD.indexOf(guar));const w=ok.map(t=>1/(odds[t]||1e9));let r=Math.random()*w.reduce((a,x)=>a+x,0),i=0;while(r>w[i]&&i<w.length-1){r-=w[i];i++}out.push(mkCard(L,pick(),ok[ok.length-1-0]===ok[i]?ok[i]:ok[i]))}
  if(autoN&&Math.random()<1/autoN){const c=out.find(c=>c.tier!=='base')||(out.length<n?(out.push(mkCard(L,pick(),'base')),out[out.length-1]):out[0]);c.auto=guar?'patch':'auto'}
  while(out.length<n)out.push(mkCard(L,pick(),'base'));
  const keep=out.filter(c=>c.tier!=='base'||c.auto),bulk=out.filter(c=>c.tier==='base'&&!c.auto);b.cards=(b.cards||[]).concat(keep);b.bulk=(b.bulk||0)+bulk.length;b.bulkVal=(b.bulkVal||0)+bulk.reduce((a,c)=>a+cardVal(L,c),0);
  (b.ripped=b.ripped||{})[key]=((b.ripped||{})[key]||0)+1;const val=out.reduce((a,c)=>a+cardVal(L,c),0);
  const best=keep.slice().sort((x,y)=>cardVal(L,y)-cardVal(L,x))[0];if(best&&(best.tier==='lm'||best.tier==='sf'||best.tier==='red'||cardVal(L,best)>=P[2]*5))PF.L.pushScene(L,{k:'pull',card:best,val:cardVal(L,best),pack:(lv!==L.level?(PF.L.LEVELS[lv]||{}).label+' ':'')+P[1]});
  return{ok:true,cards:out,val,price:P[2]}}
function sellCard(L,b,i){const c=(b.cards||[])[i];if(!c)return{ok:false,msg:'Not found.'};const v=Math.round(cardVal(L,c)*0.85*100)/100;b.cash+=v;b.cardSold=(b.cardSold||0)+v;b.cards.splice(i,1);return{ok:true,msg:`Sold for ${money(v)}.`}}
function sellBulk(L,b){if(!b.bulk)return{ok:false,msg:'No base cards.'};const v=Math.round((b.bulkVal||0)*0.6*100)/100;b.cash+=v;b.cardSold=(b.cardSold||0)+v;const n=b.bulk;b.bulk=0;b.bulkVal=0;return{ok:true,msg:`Sold ${n} base cards for ${money(v)}.`}}
/* the card shop: a few singles listed each week, mostly the league's better players */
function singles(L,b,lv){lv=lv||L.level;const key=L.season+'_'+L.week+'_'+lv;if(b.cardMkt&&b.cardMkt.key===key)return b.cardMkt.list;const pool=cardPool(L,lv).slice().sort((x,y)=>y.ovr-x.ovr),top=pool.slice(0,Math.max(10,Math.floor(pool.length*0.15)));
  const T=[['ref',30],['blue',25],['gold',18],['orange',12],['red',5],['sf',1.5],['lm',0.25]],list=[];for(let i=0;i<24&&top.length;i++){let r=Math.random()*91.75,t='ref';for(const [k,w] of T){if((r-=w)<0){t=k;break}}const c=mkCard(L,top[Math.floor(Math.random()*top.length)],t,t==='lm'||t==='sf'&&Math.random()<0.5?'patch':Math.random()<0.25?'auto':'');c.ask=Math.ceil(cardVal(L,c)*1.2);list.push(c)}
  b.cardMkt={key,list};return list}
function buyCard(L,b,i,lv){const list=singles(L,b,lv),c=list[i];if(!c)return{ok:false,msg:'Sold.'};if(b.cash<c.ask)return{ok:false,msg:'Not enough cash.'};b.cash-=c.ask;b.cardSpent=(b.cardSpent||0)+c.ask;const x={...c};delete x.ask;(b.cards=b.cards||[]).push(x);list.splice(i,1);return{ok:true,msg:`${c.name} ${TIERS[c.tier][0]}${c.serial?' '+c.serial:''} is yours.`}}
const cardsVal=(L,b)=>(b.cards||[]).reduce((a,c)=>a+cardVal(L,c),0)+(b.bulkVal||0);
/* a card picture: team color, frame by parallel, initials, serial */
function cardSVG(c,w=48){const t=TIERS[c.tier]||TIERS.base,ini=String(c.name).split(' ').map(x=>x[0]).join('').slice(0,2),fr=c.tier==='sf'?'url(#sfg)':t[3];
  return `<svg viewBox="0 0 50 70" width="${w}" height="${Math.round(w*1.4)}" style="flex:none;border-radius:4px;display:block"><defs><linearGradient id="sfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset=".33" stop-color="#facc15"/><stop offset=".66" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs><rect width="50" height="70" rx="4" fill="${fr}"/><rect x="4" y="4" width="42" height="62" rx="2" fill="${c.col||'#334155'}"/><circle cx="25" cy="27" r="11" fill="rgba(255,255,255,.85)"/><text x="25" y="31" font-size="11" font-weight="900" text-anchor="middle" fill="${c.col||'#334155'}">${ini}</text><rect x="4" y="50" width="42" height="16" fill="rgba(0,0,0,.55)"/><text x="25" y="57" font-size="5.5" font-weight="700" text-anchor="middle" fill="#fff">${String(c.name).split(' ').pop().slice(0,12)}</text><text x="25" y="64" font-size="4.6" text-anchor="middle" fill="#ffe45c">${c.pos} · ${c.team}</text>${c.serial?`<rect x="27" y="6" width="17" height="7" rx="2" fill="#111"/><text x="35.5" y="11.3" font-size="4.6" text-anchor="middle" fill="#fff">${c.serial}</text>`:''}${c.auto?`<rect x="5" y="40" width="${c.auto==='patch'?30:20}" height="7" rx="1.5" fill="#fff"/><text x="${c.auto==='patch'?20:15}" y="45.3" font-size="4.6" font-weight="900" text-anchor="middle" fill="#111">${c.auto==='patch'?'PATCH AUTO':'AUTO'}</text>`:''}</svg>`}
/* ---------- politics ----------
   Elections follow the real US calendar: the presidency every 4 years (2028, 2032...), the House every 2 years
   (midterms in between), and governors and mayors in odd years. Every race has a Republican, a Democrat and an
   Independent (a long shot). Other countries hold national elections every 4 or 5 years: the leader in power against
   the opposition leader. You can give to any campaign before election day (the end of the season). Money helps a
   campaign but never buys a race: it raises a candidate's odds, with less effect the more is given, and the vote
   still decides. If someone you gave to wins, you have a friend in office for the term: for a pro owner, a friendly
   mayor or governor makes stadium money easier to get, and a friendly governor or president helps Paper Bowl bids. A
   friendly government abroad helps teams you invest in there. No real politicians are named. */
const PARTIES=[['R','Republican','#dc2626'],['D','Democrat','#2563eb'],['I','Independent','#7c3aed']];
const OFF={pres:['President',4,50e6],house:['U.S. House seat',2,5e6],senate:['U.S. Senate',6,12e6],gov:['Governor',4,8e6],mayor:['Mayor',4,1e6]};
/* every US House seat (2020 apportionment), Senate classes and governor years */
const HOUSE_N={AL:7,AK:1,AZ:9,AR:4,CA:52,CO:8,CT:5,DE:1,FL:28,GA:14,HI:2,ID:2,IL:17,IN:9,IA:4,KS:4,KY:6,LA:6,ME:2,MD:8,MA:9,MI:13,MN:8,MS:4,MO:8,MT:2,NE:3,NV:4,NH:2,NJ:12,NM:3,NY:26,NC:14,ND:1,OH:15,OK:5,OR:6,PA:17,RI:2,SC:7,SD:1,TN:9,TX:38,UT:4,VT:1,VA:11,WA:10,WV:2,WI:8,WY:1};
const SEN={2:'AZ CA CT DE FL HI IN ME MD MA MI MN MS MO MT NE NV NJ NM NY ND OH PA RI TN TX UT VT VA WA WV WI WY',4:'AL AK AR CO DE GA ID IL IA KS KY LA ME MA MI MN MS MT NE NH NJ NM NC OK OR RI SC SD TN TX VA WV WY',0:'AL AK AZ AR CA CO CT FL GA HI ID IL IN IA KS KY LA MD MO NV NH NY NC ND OH OK OR PA SC SD UT VT WA WI'};
const GOV_MID='AL AK AZ AR CA CO CT FL GA HI ID IL IA KS ME MD MA MI MN NE NV NH NM NY OH OK OR PA RI SC SD TN TX VT WI WY',GOV_PRES='DE IN MO MT NH NC ND UT VT WA WV';
const AT_LARGE=st=>HOUSE_N[st]===1;
/* lean: some states and districts lean one way */
const LEAN={AL:8,AK:5,AZ:0,AR:9,CA:-9,CO:-4,CT:-6,DE:-6,FL:3,GA:1,HI:-10,ID:11,IL:-5,IN:6,IA:4,KS:6,KY:9,LA:7,ME:-3,MD:-10,MA:-11,MI:-1,MN:-2,MS:6,MO:6,MT:6,NE:7,NV:0,NH:-1,NJ:-4,NM:-3,NY:-7,NC:2,ND:12,OH:4,OK:12,OR:-5,PA:0,RI:-7,SC:6,SD:10,TN:9,TX:4,UT:9,VT:-12,VA:-2,WA:-6,WV:13,WI:0,WY:15};
function stateRaces(L,yr,st){const P=pol(L),out=[];if(!st||!HOUSE_N[st])return out;const add=(id,off,where,ex)=>{if(!P.races[id]){const l=((LEAN[st]||0)+((hs(where+off)%15)-7)*(off==='house'?1:0.4))/100;P.races[id]={id,yr,off,where,st,...ex,base:{R:0.45+l,D:0.45-l,I:0.10},don:{R:0,D:0,I:0}}}out.push(P.races[id])};
  const ev=yr%2===0;if(ev&&(SEN[yr%6]||'').split(' ').includes(st))add(`${yr}S${st}`,'senate',st);
  if((ev&&yr%4===2&&GOV_MID.split(' ').includes(st))||(ev&&yr%4===0&&GOV_PRES.split(' ').includes(st))||(!ev&&((yr%4===1&&['NJ','VA'].includes(st))||(yr%4===3&&['KY','LA','MS'].includes(st)))))add(`${yr}G${st}`,'gov',st);
  if(ev)for(let d=1;d<=HOUSE_N[st];d++)add(`${yr}H${st}${d}`,'house',AT_LARGE(st)?`${st} at-large`:`${st}-${d}`,{dist:d});return out}
function pol(L){return L.pol=L.pol||{races:{},hist:[],favor:[],abroad:{}}}
const homeOf=L=>((L.staff&&L.staff.home)||(L.career&&L.career.home)||L.home||{});
function usRaces(L,yr,st0){const P=pol(L),h=homeOf(L),st=h.state||'NY',town=h.town||(L.teams&&L.teams[0]&&L.teams[0].city)||'your town',out=[];
  const add=(id,off,where)=>{if(!P.races[id]){const lean=off==='pres'?0:(hs(where+off)%13-6)/100;/* the presidency starts even; local races lean a little either way */P.races[id]={id,yr,off,where,base:{R:0.45+lean,D:0.45-lean,I:0.10},don:{R:0,D:0,I:0}}}out.push(P.races[id])};
  if(yr%2===0){if(yr%4===0)add(yr+'pres','pres','the United States')}else add(yr+'mayor','mayor',town);return out.concat(stateRaces(L,yr,st0||st))}
function odds(r){const sc=(OFF[r.off]||[0,0,5e6])[2],w={};Object.keys(r.base).forEach(p=>{w[p]=r.base[p]*(1+0.35*Math.log10(1+(r.don[p]||0)/sc*10))});const t=Object.values(w).reduce((a,x)=>a+x,0);Object.keys(w).forEach(p=>w[p]/=t);return w}
/* abroad: national elections every 4 or 5 years */
const cycleOf=cc=>4+(hs(cc)%2),isElection=(cc,yr)=>(yr+hs(cc+'y'))%cycleOf(cc)===0;
function nextElection(cc,yr){for(let y=yr;y<yr+6;y++)if(isElection(cc,y))return y;return yr}
const polName=cc=>PF.NAMES?(PF.NAMES.leaderFor||PF.NAMES.nameFor)(cc,Math.random()<0.25?'f':'m'):PF.L.randName();
function abroadRace(L,cc,yr){const P=pol(L),y=nextElection(cc,yr),id=y+cc;if(!P.races[id])P.races[id]={id,yr:y,off:'nat',cc,base:{IN:0.55,OPP:0.45},don:{IN:0,OPP:0}};const r=P.races[id];if(!r.names){const pv=Object.values(P.races).find(x=>x.cc===cc&&x.names&&x.yr<y&&x.done);r.names={IN:pv&&pv.winName||(P.lead&&P.lead[cc])||polName(cc),OPP:polName(cc)}}return r}
function oddsAbroad(r){const C=PF.INDY&&PF.INDY.country(r.cc),sc=C&&C.hi?8e6:2e6,w={};Object.keys(r.base).forEach(p=>{w[p]=r.base[p]*(1+0.35*Math.log10(1+(r.don[p]||0)/sc*10))});const t=w.IN+w.OPP;return{IN:w.IN/t,OPP:w.OPP/t}}
function give(L,b,raceId,side,amt,who){const P=pol(L),r=P.races[raceId];amt=Math.round(amt);if(!r||r.done)return{ok:false,msg:'That race is over.'};if(r.yr<L.season||(r.yr===L.season&&L.phase==='offseason'))return{ok:false,msg:'Election day has passed.'};
  if(amt<=0||b.cash<amt)return{ok:false,msg:'Not enough cash.'};b.cash-=amt;r.don[side]=(r.don[side]||0)+amt;(r.mine=r.mine||{})[side]=((r.mine||{})[side]||0)+amt;(b.polGiven=b.polGiven||0);b.polGiven+=amt;
  const lab=r.off==='nat'?`${side==='IN'?'the leader in power':'the opposition leader'}${r.names?', '+r.names[side]+',':''} in ${(PF.INDY.country(r.cc)||{}).name||r.cc}`:`the ${(PARTIES.find(p=>p[0]===side)||[])[1]} for ${OFF[r.off][0].toLowerCase()}`;
  LG().log(L,[],`${who} gives ${money(amt)} to ${lab}.`);return{ok:true,msg:`You gave ${money(amt)} to ${lab}.`}}
/* election day: at the end of the season */
function elections(L){const P=pol(L);if(P.done===L.season)return;P.done=L.season;
  Object.values(P.races).forEach(r=>{if(r.done||r.yr!==L.season)return;r.done=true;const w=r.off==='nat'?oddsAbroad(r):odds(r);let x=Math.random(),win=null;for(const k of Object.keys(w)){if((x-=w[k])<0){win=k;break}}win=win||Object.keys(w)[0];r.win=win;
    const mine=(r.mine||{})[win]||0,term=r.off==='nat'?cycleOf(r.cc):OFF[r.off][1];if(mine)P.favor.push({off:r.off,cc:r.cc||'US',amt:mine,until:L.season+term});
    const lab=r.off==='nat'?`${(PF.INDY.country(r.cc)||{}).name}: ${win==='IN'?`${r.names?r.names.IN:'the leader in power'} is re-elected`:`${r.names?r.names.OPP+', the opposition leader,':'the opposition leader'} wins`}`:`${OFF[r.off][0]} (${r.where}): the ${(PARTIES.find(p=>p[0]===win)||[])[1]} wins`;
    P.hist.unshift({yr:L.season,lab,backed:!!(r.mine&&Object.keys(r.mine).length),won:!!mine});if(r.off==='nat'&&r.names){r.done=1;r.winName=r.names[win];(P.lead=P.lead||{})[r.cc]=r.names[win]}
    if(r.mine&&Object.keys(r.mine).length)LG().pushScene(L,{k:'vote',lab,won:!!mine})});P.hist=P.hist.slice(0,30);P.favor=P.favor.filter(f=>f.until>L.season)}
/* friends in office: extra odds for bids (pres, gov) and stadium money (gov, mayor); abroad: a lift for teams you own part of there */
function polBoost(L,kind){const P=pol(L),f=P.favor.filter(x=>x.until>=L.season&&x.cc==='US');const offs=kind==='bid'?['pres','gov']:['gov','mayor'];
  return Math.min(0.15,f.filter(x=>offs.includes(x.off)).reduce((a,x)=>a+0.03*Math.log10(1+x.amt/2e5),0))}
function ccBoost(L,cc){const P=pol(L);return Math.min(0.12,P.favor.filter(x=>x.cc===cc&&x.until>=L.season).reduce((a,x)=>a+0.03*Math.log10(1+x.amt/2e5),0))}
/* ---------- businesses ----------
   30 kinds of business. Buy an established one (full price, steady profit, rarely fails) or start one from scratch
   (half the price, profit ramps up over 3 seasons, and about 1 in 6 fail the first year). Profit pays out monthly:
   during the season it comes in every week, and the rest of the year's months are paid at the end of the season.
   Profit moves around from year to year. Businesses can be financed: 10% down, 0% over 10 seasons. */
const BIZ=[['foodtruck','Food truck',80e3,30e3],['coffee','Coffee shop',250e3,70e3],['barber','Barbershop',120e3,45e3],['carwash','Car wash',900e3,180e3],['laundry','Laundromat',400e3,90e3],['gym','Gym',1.2e6,240e3],
  ['pizza','Pizza restaurant',500e3,110e3],['sportsbar','Sports bar',1.5e6,300e3],['bakery','Bakery',300e3,70e3],['lawn','Landscaping company',200e3,80e3],['cleaning','Cleaning service',150e3,60e3],['daycare','Daycare center',700e3,150e3],
  ['autoshop','Auto repair shop',600e3,130e3],['sneakerstore','Sneaker store',800e3,170e3],['sporting','Sporting goods store',2e6,380e3],['bowling','Bowling alley',3e6,500e3],['tramp','Trampoline park',2.5e6,450e3],['minigolf','Mini golf course',1e6,190e3],
  ['theater','Movie theater',6e6,900e3],['club','Nightclub',4e6,800e3],['steak','Steakhouse',3.5e6,600e3],['apparel','Clothing brand',5e6,1e6],['drink','Energy drink brand',10e6,2.2e6],['fbcamp','Football camp company',1.8e6,400e3],
  ['agency','Sports agency',8e6,1.7e6],['podcast','Podcast network',4.5e6,950e3],['esports','Esports team',15e6,2.6e6],['trucking','Trucking company',20e6,3.6e6],['dealer','Car dealership',30e6,4.8e6],['grocerych','Grocery chain',60e6,9e6]];
const bizOf=k=>{const x=BIZ.find(y=>y[0]===k);return x?{k:x[0],n:x[1],price:x[2],prof:x[3]}:null};
const biz=b=>b.biz=b.biz||[];
function bizStart(L,b,k,mode,who,fin,inc){const x=bizOf(k);if(!x)return{ok:false,msg:'Not found.'};if(biz(b).some(y=>y.k===k&&y.alive))return{ok:false,msg:'You already own one.'};const cost=mode==='start'?Math.round(x.price*0.5):x.price;
  if(fin){const down=Math.round(cost*0.1),amt=cost-down,per=Math.ceil(amt/10);if(b.cash<down)return{ok:false,msg:`You need ${money(down)} down.`};if(inc!=null&&PF.R&&PF.R.perP){const RY=PF.R.RENT_YR||{},rent=(b.owned||[]).filter(o=>o.cat==='RealEstate'||o.cat==='Commercial').reduce((s,o)=>s+(RY[o.k]||0),0)+(bizIncome(b)||0);if(PF.R.perP(b)+per>(inc+rent)*0.5)return{ok:false,msg:`The bank says no: you've used up your borrowing power, so you can't finance this. Pay down a loan first or pay ${money(cost)} in full.`}}b.cash-=down;(b.loans=b.loans||[]).push({amt,left:amt,yrs:10,per,season:L.season,mort:x.n})}
  else{if(b.cash<cost)return{ok:false,msg:'Not enough cash.'};b.cash-=cost}
  biz(b).push({k,mode,season:L.season,paid:cost,alive:true,earned:0,yr:{}});LG().log(L,[],`${who} ${mode==='start'?'starts':'buys'} a ${x.n.toLowerCase()}${fin?' (financed)':''}.`);return{ok:true,msg:mode==='start'?`You started a ${x.n.toLowerCase()}! It takes a few seasons to get going.`:`You bought a ${x.n.toLowerCase()}!`}}
/* this year's profit for one business (decided once a season) */
function bizYear(L,o){if(o.yr[L.season]!=null)return o.yr[L.season];const x=bizOf(o.k),age=L.season-o.season,ramp=o.mode==='start'?Math.min(1,0.2+age*0.4):1;
  if(o.mode==='start'&&age===0&&Math.random()<1/6){o.alive=false;o.died=L.season;o.yr[L.season]=0;return 0}if(o.mode!=='start'&&Math.random()<0.02){o.alive=false;o.died=L.season;o.yr[L.season]=0;return 0}
  return o.yr[L.season]=Math.round(x.prof*ramp*(0.7+Math.random()*0.6))}
function bizWeek(L,b){if(L.phase!=='regular')return;const key=L.season+'_'+L.week;if(b.bizWk===key)return;b.bizWk=key;const W=Math.max(1,L.schedule.length);let tot=0;
  biz(b).forEach(o=>{if(!o.alive)return;const y=bizYear(L,o);if(!o.alive)return;const m=y/12*(12/52)*Math.min(1,52/W/4.3);/* about a week of profit */const w=Math.round(y*(W/52)/W);o.earned+=w;o.paidYr=(o.paidYr||0)+w;tot+=w});
  if(tot){b.cash+=tot;(b.bizIn=b.bizIn||{})[L.season]=((b.bizIn||{})[L.season]||0)+tot}}
/* the rest of the year's months, at the end of the season */
function bizSeasonEnd(L,b){if(b.bizSE===L.season)return;b.bizSE=L.season;let tot=0;biz(b).forEach(o=>{if(!o.alive)return;const y=bizYear(L,o);if(!o.alive){LG().log(L,[],`Your ${bizOf(o.k).n.toLowerCase()} closed.`);return}const rest=Math.max(0,y-(o.paidYr||0));o.earned+=rest;o.paidYr=0;tot+=rest});
  if(tot){b.cash+=tot;(b.bizIn=b.bizIn||{})[L.season]=((b.bizIn||{})[L.season]||0)+tot}}
function bizSell(L,b,i){const o=biz(b)[i];if(!o||!o.alive)return{ok:false,msg:'Not found.'};const x=bizOf(o.k),v=bizVal(L,o);b.cash+=v;o.alive=false;o.sold=L.season;return{ok:true,msg:`Sold the ${x.n.toLowerCase()} for ${money(v)}.`}}
function bizVal(L,o){if(!o.alive)return 0;const x=bizOf(o.k),age=L.season-o.season,ramp=o.mode==='start'?Math.min(1,0.2+age*0.4):1;return Math.round(x.prof*ramp*4.5)}
const bizIncome=b=>biz(b).filter(o=>o.alive).reduce((a,o)=>a+(bizOf(o.k)||{prof:0}).prof,0);
const bizNet=(L,b)=>biz(b).reduce((a,o)=>a+bizVal(L,o),0);
/* ---------- private equity: startup rounds ----------
   Each season a handful of startups are raising money: Seed, Series A, B or C, at a set valuation with a minimum
   check. You buy a slice (your check divided by the valuation after the round). Every season after, each company
   either fails (most seed companies do), raises again at a higher (or lower) valuation, or exits: bought by a bigger
   company or goes public. At an exit you get paid your slice. Real odds: most early bets go to zero, a few return
   10x or more. */
const SU_A=['Hyper','Nova','Quantum','Pixel','Rocket','Spark','Loop','Pulse','Echo','Vertex','Orbit','Bolt','Zen','Atlas','Lumen'],SU_B=['Pay','Health','Fit','Ride','Learn','Farm','Drone','Chain','Play','Home','Ship','Mind','Cart','Cast','Grid'];
const STAGE={seed:{lab:'Seed',val:[3e6,12e6],min:25e3,fail:0.45,up:0.35,exit:0.03},A:{lab:'Series A',val:[20e6,60e6],min:250e3,fail:0.3,up:0.4,exit:0.06},B:{lab:'Series B',val:[80e6,250e6],min:1e6,fail:0.2,up:0.4,exit:0.12},C:{lab:'Series C',val:[300e6,1.2e9],min:5e6,fail:0.12,up:0.35,exit:0.22}};
const NEXT={seed:'A',A:'B',B:'C',C:'C'};
function deals(L,b){if(b.peDeals&&b.peDeals.season===L.season)return b.peDeals.list;const list=[];for(let i=0;i<5;i++){const st=['seed','seed','A','B','C'][i],S=STAGE[st],nm=SU_A[Math.floor(Math.random()*15)]+SU_B[Math.floor(Math.random()*15)].toLowerCase(),val=Math.round(rnd(S.val[0],S.val[1])/1e5)*1e5;
  list.push({id:'su'+L.season+'_'+i,n:nm,st,val,min:S.min,what:`${['An app','A platform','A company','A startup'][i%4]} for ${['payments','health','fitness','rides','learning','farming','drones','crypto','gaming','home services','shipping','mental health','grocery','podcasts','energy'][SU_B.findIndex(x=>nm.endsWith(x.toLowerCase()))]||'something new'}`})}
  b.peDeals={season:L.season,list};return list}
function peInvest(L,b,id,amt,who){const d=deals(L,b).find(x=>x.id===id);if(!d)return{ok:false,msg:'That round closed.'};amt=Math.round(amt);if(amt<d.min)return{ok:false,msg:`The minimum check is ${money(d.min)}.`};if(b.cash<amt)return{ok:false,msg:'Not enough cash.'};
  b.cash-=amt;const pct=amt/(d.val+amt);(b.pe=b.pe||[]).push({id:d.id,n:d.n,st:d.st,val:d.val+amt,pct,paid:amt,season:L.season,status:'live',hist:[[L.season,d.st,d.val+amt]]});LG().log(L,[],`${who} invests ${money(amt)} in ${d.n}'s ${STAGE[d.st].lab} round.`);
  return{ok:true,msg:`You own ${(pct*100).toFixed(2)}% of ${d.n}.`}}
function peTick(L,b){if(b.peSE===L.season)return;b.peSE=L.season;(b.pe||[]).forEach(x=>{if(x.status!=='live'||x.season===L.season)return;const S=STAGE[x.st],r=Math.random();
  if(r<S.fail){x.status='failed';x.end=L.season;x.hist.push([L.season,'failed',0]);return}
  if(r<S.fail+S.exit){const m=Math.random()<0.25?rnd(10,40):rnd(1.5,6),v=Math.round(x.val*m),pay=Math.round(v*x.pct);b.cash+=pay;x.status=m>=10?'IPO':'acquired';x.end=L.season;x.out=pay;x.hist.push([L.season,x.status,v]);LG().log(L,[],`${x.n} ${x.status==='IPO'?'goes public':'is bought'}. Your share: ${money(pay)}.`);if(pay>x.paid*5)LG().pushScene(L,{k:'exit',n:x.n,pay,paid:x.paid,how:x.status});return}
  if(r<S.fail+S.exit+S.up){const m=rnd(1.8,4);x.val=Math.round(x.val*m);x.pct*=0.8;x.st=NEXT[x.st];x.hist.push([L.season,x.st,x.val]);return}
  if(Math.random()<0.35){x.val=Math.round(x.val*rnd(0.4,0.8));x.pct*=0.85;x.hist.push([L.season,'down round',x.val])}})}
const peVal=b=>(b.pe||[]).filter(x=>x.status==='live').reduce((a,x)=>a+x.val*x.pct,0);
PF.W={stateRaces,HOUSE_N,oneDay,dayChg,LVORD,PACK_LV,packPrice,folkTick,folkOvr,cardNow,WORSHIP,worshipCost,buildWorship,BIZ,bizOf,bizStart,bizWeek,bizSeasonEnd,bizSell,bizVal,bizIncome,bizNet,STAGE,deals,peInvest,peTick,peVal,bioOf,PARTIES,OFF,pol,usRaces,odds,abroadRace,oddsAbroad,nextElection,give,elections,polBoost,ccBoost,TIERS,PACKS,rip,sellCard,sellBulk,singles,buyCard,cardVal,cardsVal,cardSVG,mkt,weekly,seasonEnd,price,buy,sell,holdings,clearDead,stockVal,KIND,HORSES,RCLASS,horseSpeed,race,CAUSES,HOME,NAMES,donate,build,nameGift,givenTotal,stadium};
})();
