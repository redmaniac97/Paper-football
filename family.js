/* Paper Football: family life.
   Your partner and your kids, for players and coaches/front office alike. Everything here is adults-only romance:
   you can start dating at 18. You marry someone of the opposite sex; you name them, and your kids.
   - Dating -> propose (yes or no, depending on how things are going) -> an engagement party -> a wedding. Parties and
     weddings come in tiers, from simple to lavish.
   - Kids: once married, have a baby (once a season). Twins happen about as often as in real life (about 1 birth in
     32). Kids can be boys or girls, and you name them. Everyone ages every season.
   - Relationship meters (0-100) with your partner and each kid:
       up: family days (a few a season), gifts (the bigger the gift for what you make, the bigger the boost), a new
           baby, big wins (a title), coaching your kid (every game week),
       down: a little every season (more when your job eats your time: head coach, GM, owner), moving cities,
             defaulting on loans, getting fired.
     If your partner's meter drops below 15, they file for divorce: a settlement takes half your cash, your kids are
     upset, and your reputation takes a hit.
   - Grandkids: grown kids (24+) may marry and have kids of their own. You become a grandpa (or grandma).
   - Coaching your kids: if you coach at the level your kid plays (by age), you can put them on your team, and coach
     several of your kids at once. Daughters in a boys' league: the game offers to make the league co-ed or girls'.
   - Your kid's own career: start it in its own linked save and switch between their career and yours. Kids you
     coach who age out of your level continue in their own linked save automatically. */
(function(){
const PF=window.PF=window.PF||{};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1));
const LG=()=>PF.L;
const who=L=>L.staff||L.career||null;
function fam(L){const h=who(L);if(!h)return null;if(!h.fam)h.fam={partner:null,kids:[],exes:[],seq:0,days:{}};const F=h.fam;
  /* your mom and dad */if(!F.parents){try{const sur=String(h.name||'').trim().split(' ').slice(1).join(' ')||'';const a=myAge(L),fn=n=>(n||'').split(' ')[0];F.parents=[{name:`${fn(LG().randName())} ${sur}`.trim(),gender:'m',age0:a+26+ri(0,10),met:L.season},{name:`${fn(LG().randNameF())} ${sur}`.trim(),gender:'f',age0:a+24+ri(0,9),met:L.season}]}catch(e){F.parents=[]}}return F}
function myAge(L){if(L.staff)return L.staff.age||40;const p=PF.C&&PF.C.cp(L);return p?p.age:18}
const myGender=L=>{const h=who(L);return h&&h.gender==='f'?'f':'m'};
const pAge=(L,p)=>p.age0+(L.season-p.met);
const kAge=(L,k)=>L.season-k.born;
/* the level a kid plays at for their age */
function levelForAge(a){return a<4?null:a===4?'prek':a<=7?'k2':a<=10?'e35':a<=13?'ms':a<=17?'hs':a<=21?'college':'pro'}
const yrFor=(lv,a)=>{const S=LG().LEVELS[lv];return S&&S.start?clamp(a-S.start+1,1,S.years||4):1};
/* ---------- dating ---------- */
/* reputation: more people to meet, and more of them say yes */
function repOf(L){if(L.staff)return L.staff.rep||0;const p=PF.C.cp(L);return p?(p.rep??50):50}
const dateOdds=(L,pick)=>clamp(0.3+repOf(L)/100*0.6-(pick||0),0.08,0.97);
function prospects(L){const g=myGender(L)==='f'?'m':'f',a=myAge(L),L0=LG(),rep=repOf(L),n=3+Math.floor(rep/20);return Array.from({length:n},()=>{const pick=Math.random()*0.35;return{name:g==='f'?L0.randNameF():L0.randName(),gender:g,age:clamp(a+ri(-3,3),18,99),vibe:['Funny','Ambitious','Kind','Adventurous','Creative','Calm'][ri(0,5)],pick,odds:dateOdds(L,pick)}})}
function customProspect(L,name,age){const g=myGender(L)==='f'?'m':'f',pick=0.15;return{name:String(name||'').trim(),gender:g,age:clamp(+age||myAge(L),18,99),vibe:['Funny','Ambitious','Kind','Adventurous','Creative','Calm'][ri(0,5)],pick,odds:dateOdds(L,pick)}}
function startDating(L,x,name){const F=fam(L);if(myAge(L)<18)return{ok:false,msg:'Dating starts at 18.'};if(F.partner)return{ok:false,msg:'You\'re already with someone.'};if(!(name||x.name||'').trim())return{ok:false,msg:'Type a name.'};
  if(Math.random()>=(x.odds??dateOdds(L,x.pick))){x.said='no';return{ok:false,no:true,msg:`${(name||x.name).trim().split(' ')[0]} said no thanks.`}}
  F.partner={name:(name||x.name).trim(),gender:x.gender,age0:x.age,met:L.season,stage:'dating',rel:55,vibe:x.vibe};LG().pushScene(L,{k:'fam',ev:'meet'});return{ok:true,msg:`You and ${F.partner.name} are dating.`}}
function propose(L){const F=fam(L),p=F&&F.partner;if(!p||p.stage!=='dating')return{ok:false,msg:'Not now.'};const yes=Math.random()<clamp((p.rel-35)/50+(L.season>p.met?0.1:-0.2)+(repOf(L)-50)/200,0.05,0.97);
  if(yes){p.stage='engaged';p.eng=L.season;p.rel=clamp(p.rel+8,0,100)}else p.rel=clamp(p.rel-10,0,100);LG().pushScene(L,{k:'fam',ev:yes?'yes':'no'});return{ok:true,yes,msg:yes?`${p.name} said yes!`:`${p.name} said not yet.`}}
const PARTY=[['simple','Simple',5e3,3],['moderate','Moderate',50e3,6],['fancy','Fancy',500e3,10],['lavish','Lavish',5e6,14]];
const WEDDING=[['courthouse','Courthouse',1e3,2],['moderate','Moderate',40e3,6],['fancy','Fancy',400e3,10],['destination','Destination',3e6,13],['royal','Royal-style',20e6,16]];
function bank(L){return L.staff?PF.S.staffBank(L):(PF.R.ensureCareer(L),L.career.bank)}
function party(L,k){const F=fam(L),p=F&&F.partner,t=PARTY.find(x=>x[0]===k),b=bank(L);if(!p||p.stage!=='engaged'||!t)return{ok:false,msg:'Not now.'};if(p.party)return{ok:false,msg:'You already had the party.'};if(b.cash<t[2])return{ok:false,msg:'Not enough cash.'};
  b.cash-=t[2];p.party=k;p.rel=clamp(p.rel+t[3],0,100);LG().pushScene(L,{k:'fam',ev:'party',tier:t[1]});return{ok:true,msg:`${t[1]} engagement party: done!`}}
function wed(L,k){const F=fam(L),p=F&&F.partner,t=WEDDING.find(x=>x[0]===k),b=bank(L);if(!p||p.stage!=='engaged'||!t)return{ok:false,msg:'Not now.'};if(b.cash<t[2])return{ok:false,msg:'Not enough cash.'};
  b.cash-=t[2];p.stage='married';p.wed=L.season;p.wedding=k;p.rel=clamp(p.rel+t[3],0,100);news(L,`${who(L).name} married ${p.name}.`);LG().pushScene(L,{k:'fam',ev:'wedding',tier:t[1]});return{ok:true,msg:`You married ${p.name}!`}}
/* ---------- kids ---------- */
/* Real-world odds per birth (US, CDC-era rates incl. fertility care): twins ~1 in 32, triplets ~1 in 1,300,
   quadruplets ~1 in 36,000, quintuplets ~1 in 360,000, sextuplets ~1 in 5 million. */
const MULT=[[6,1/5e6],[5,1/3.6e5],[4,1/3.6e4],[3,1/1300],[2,1/32]];
const MNAME={1:'',2:'Twins',3:'Triplets',4:'Quadruplets',5:'Quintuplets',6:'Sextuplets'};
function howMany(){let r=Math.random();for(const[n,p]of MULT){if(r<p)return n;r-=p}return 1}
function baby(L,names,o){const F=fam(L),p=F&&F.partner;if(!p||p.stage!=='married')return{ok:false,msg:'Not now.'};if(F.babySeason===L.season)return{ok:false,msg:'One baby a season.'};F.babySeason=L.season;
  const n=(o&&o.n)||howMany(),twins=n>1,out=[];for(let i=0;i<n;i++){const g=Math.random()<0.5?'f':'m',nm=(names&&names[i])||(g==='f'?LG().randNameF():LG().randName()).split(' ')[0];
    out.push({id:'k'+(++F.seq),name:`${nm} ${surname(L)}`,gender:g,born:L.season,rel:80,twin:twins,mult:n,other:p.name})}
  F.kids.push(...out);p.rel=clamp(p.rel+8,0,100);news(L,n>1?`${who(L).name} welcomed ${MNAME[n].toLowerCase()}!`:`${who(L).name} had ${who(L).gender==='f'?'her':'his'} ${ORD(F.kids.length)} kid.`);if(!(o&&o.quiet))LG().pushScene(L,{k:'fam',ev:'baby',twins,n,names:out.map(k=>k.name),ids:out.map(k=>k.id)});return{ok:true,kids:out}}
const surname=L=>{const h=who(L);return String(h.name||'').split(' ').slice(1).join(' ')||'Jr.'};
function rename(L,id,name){const F=fam(L);name=String(name||'').trim();if(!name)return false;if(id==='partner'&&F.partner){F.partner.name=name;return true}const k=F.kids.find(x=>x.id===id);if(k){k.name=name;if(k.pid&&L.players[k.pid])L.players[k.pid].name=name;return true}return false}
/* ---------- the meters ---------- */
function bump(L,id,d,why){const F=fam(L);if(!F)return;const t=id==='partner'?F.partner:F.kids.find(x=>x.id===id);if(!t)return;t.rel=clamp(Math.round(t.rel+d),0,100);if(id==='partner')divorceCheck(L)}
function bumpAll(L,d){const F=fam(L);if(!F)return;if(F.partner)bump(L,'partner',d);F.kids.forEach(k=>bump(L,k.id,d))}
const DAYS=3;
function familyDay(L,id){const F=fam(L),key=L.season;F.days[key]=F.days[key]||{};const used=F.days[key][id]||0;if(used>=DAYS)return{ok:false,msg:'You\'ve had all your family days with them this season.'};
  F.days[key][id]=used+1;bump(L,id,id==='partner'?4:5);const t=id==='partner'?F.partner:F.kids.find(x=>x.id===id);return{ok:true,msg:`A great day with ${t?t.name.split(' ')[0]:'them'}.`}}
/* gift: the boost depends on the price compared with what you make */
function giftBoost(L,price){const inc=L.staff?(PF.S.staffIncome?PF.S.staffIncome(L):1e5):Math.max(2e4,(PF.R.netWorth?PF.R.netWorth(L):1e5)*0.05);return clamp(Math.round(2+4*Math.log10(Math.max(1,price/Math.max(300,inc*0.004)))),1,15)}
function gift(L,id,price,what){const F=fam(L),t=id==='partner'?F.partner:F.kids.find(x=>x.id===id);if(!t)return 0;const d=giftBoost(L,price);bump(L,id,d);return d}
/* ---------- divorce money ----------
   Child support follows New York's CSSA percentages of your income (17% for one kid, 25% two, 29% three, 31% four,
   35% five or more), split evenly per kid, recalculated every year as your pay changes. Most US states end it at 18
   (some at 19 or once high school ends); New York runs to 21. Alimony follows New York's guideline: about 20% of
   your income with kids (30% without), for a share of the marriage's length (about a quarter of it under 15 years,
   35% for 15-20, 45% past 20). Every marriage that ends adds its own payments. */
const CS_PCT=[0,0.17,0.25,0.29,0.31,0.35],CS_BASE=2e6,AL_BASE=3e6;
function incomeOf(L){if(L.staff)return PF.S.staffIncome(L);if(L.career&&L.career.life&&PF.LIFE){return PF.LIFE.payOf?PF.LIFE.payOf(L):0}const c=L.career,p=PF.C.cp(L);if(!c||!p)return 0;const b=c.bank,ls=L.season-1;return(L.level==='pro'&&p.contract?p.contract.sal:((b.nil||{})[ls]||(b.nil||{})[L.season]||0))+(c.deals||[]).reduce((a,d)=>a+d.amt,0)}
const csAge=L=>+(L.set&&L.set.csAge)||18;
function supportKids(L,ex){const F=fam(L);return F.kids.filter(k=>k.custody===ex&&kAge(L,k)<csAge(L))}
function childSupport(L){const F=fam(L),inc=Math.min(incomeOf(L),CS_BASE),out=[];if(!F)return out;new Set(F.kids.map(k=>k.custody).filter(Boolean)).forEach(ex=>{const ks=supportKids(L,ex);if(!ks.length)return;const per=Math.round(inc*CS_PCT[Math.min(5,ks.length)]/ks.length);
  ks.forEach(k=>out.push({kind:'child',label:`Child support for ${k.name.split(' ')[0]}`,to:ex,per,left:csAge(L)-kAge(L,k),kid:k.id}))});return out}
function alimony(L){const F=fam(L);return((F&&F.support)||[]).filter(x=>x.left>0).map(x=>({kind:'alimony',label:`Alimony to ${x.to}`,to:x.to,per:x.per,left:x.left}))}
function supportDue(L){return childSupport(L).concat(alimony(L))}
function supportTick(L){const F=fam(L);if(!F||F.supTick===L.season)return;F.supTick=L.season;const list=supportDue(L);if(!list.length)return;const b=bank(L),due=list.reduce((a,x)=>a+x.per,0);
  (F.support||[]).forEach(x=>{if(x.left>0){x.left--;if(x.left>0&&Math.random()<0.08){x.left=0;x.ended='remarried'}}});F.supPaid=(F.supPaid||0)+due;
  if(b.cash>=due)b.cash-=due;else{const short=due-Math.max(0,b.cash);b.cash=Math.min(b.cash,0)+0;if(b.cash>0)b.cash=0;(b.loans=b.loans||[]).push({amt:short,left:short,yrs:1,per:short,season:L.season,mort:'Past-due support'});LG().log(L,[],`${who(L).name} falls ${LG().money(short)} behind on support payments.`)}
  LG().log(L,[],`${who(L).name} pays ${LG().money(due)} in alimony and child support.`)}
/* when the meter drops below 15 your spouse files. You get one chance: sit out a season to focus on family (career
   players miss the season's games; coaches and execs take an unpaid leave) or let it go. */
function divorceCheck(L){const F=fam(L),p=F&&F.partner;if(!p||p.stage!=='married'&&p.stage!=='engaged'||p.rel>=15)return;
  if(p.stage==='married'&&!p.filed&&!F.forceDiv){p.filed={season:L.season,week:L.week||0};LG().log(L,[],`${p.name} files for divorce from ${who(L).name}.`);news(L,`${who(L).name}'s spouse has filed for divorce.`);LG().pushScene(L,{k:'fam',ev:'filed',name:p.name});return}
  if(p.filed&&!F.forceDiv)return;F.forceDiv=false;const b=bank(L),h=who(L),take=Math.round(Math.max(0,b.cash)*0.5);b.cash-=take;
  let al=null;if(p.stage==='married'){F.kids.forEach(k=>{if(!k.custody&&(k.other===p.name||k.other==null)&&kAge(L,k)<csAge(L))k.custody=p.name});const yrs=Math.max(1,L.season-(p.wed||L.season)),kids=F.kids.some(k=>k.custody===p.name),
    share=yrs<15?0.25:yrs<20?0.35:0.45,per=Math.round(Math.min(incomeOf(L),AL_BASE)*(kids?0.2:0.3));if(per>0){al={to:p.name,per,left:Math.max(1,Math.round(yrs*share)),season:L.season};(F.support=F.support||[]).push(al)}}
  F.exes.push({...p,ended:L.season,settle:take,alimony:al});F.partner=null;F.kids.forEach(k=>k.rel=clamp(k.rel-10,0,100));if(L.staff)L.staff.rep=clamp((L.staff.rep||0)-10,0,100);else{const pl=PF.C.cp(L);if(pl)pl.rep=clamp((pl.rep??50)-10,0,100)}
  LG().log(L,[],`${h.name} and ${p.name} divorce. The settlement: ${LG().money(take)}.`);LG().pushScene(L,{k:'fam',ev:'divorce',name:p.name,take,al:al&&al.per,alYrs:al&&al.left,cs:childSupport(L).filter(x=>x.to===p.name).reduce((a,x)=>a+x.per,0)})}
/* ---------- adoption: single or with a partner, at home or overseas ----------
   Real-world ballpark costs: from US foster care about $0-3K in fees (mostly older kids), a private US infant
   adoption about $50K, an international adoption about $40K plus travel. Adoptive parents must be 21 or older. */
const ADOPT_FROM=['US','US','CN','IN','CO','KR','UA','HT','PH','ET','NG','BG','VN','GT','UG','PS','MX','KZ','HN'];
function adoptOptions(L){const F=fam(L);if(F.adoptSeason===L.season&&F.adoptOpts)return F.adoptOpts;const LG0=LG();F.adoptOpts=Array.from({length:5},(_,i)=>{const cc=ADOPT_FROM[ri(0,ADOPT_FROM.length-1)],C=PF.INDY&&PF.INDY.country(cc),g=Math.random()<0.5?'f':'m',
  foster=cc==='US'&&Math.random()<0.55,age=foster?ri(2,15):cc==='US'?ri(0,1):ri(0,9),cost=foster?ri(0,3)*1000:cc==='US'?ri(40,70)*1000:ri(30,50)*1000+Math.round(((C&&C.c[0])?miles(homeXY(L),[C.c[0][2],C.c[0][3]]):3000)*0.6*2+2000);
  return{i,cc,country:C?C.name:cc,gender:g,age,first:(g==='f'?LG0.randNameF():LG0.randName()).split(' ')[0],kind:foster?'US foster care':cc==='US'?'US private adoption':'International adoption',cost,vibe:['Shy','Funny','Curious','Sporty','Sweet','Brave'][ri(0,5)]}});F.adoptSeason=L.season;return F.adoptOpts}
function adopt(L,i,name){const F=fam(L),o=(F.adoptOpts||[])[i],b=bank(L),p=F.partner;if(myAge(L)<21)return{ok:false,msg:'You have to be 21 to adopt.'};if(!o||o.done)return{ok:false,msg:'That match is gone.'};if(F.adopted===L.season)return{ok:false,msg:'One adoption a season.'};if(b.cash<o.cost)return{ok:false,msg:`You need ${LG().money(o.cost-b.cash)} more.`};
  b.cash-=o.cost;o.done=true;F.adopted=L.season;const nm=String(name||o.first).trim().split(/\s+/)[0]||o.first,k={id:'k'+(++F.seq),name:`${nm} ${surname(L)}`,gender:o.gender,born:L.season-o.age,rel:60,adopted:true,fseed:'kidad'+i+(L.season-o.age),from:o.cc,fromName:o.country,other:p&&p.stage==='married'?p.name:'_self'};
  F.kids.push(k);if(p)p.rel=clamp(p.rel+6,0,100);LG().log(L,[],`${who(L).name} adopts ${k.name}, ${o.age} years old, from ${o.country}.`);return{ok:true,kid:k,scene:{k:'fam',ev:'adopt',id:k.id,country:o.country,age:o.age,cost:o.cost}}}
/* ---------- a kid's own money: allowance and part-time jobs (career players under 18) ----------
   Allowance follows the common "a dollar a week per year of age" rule. Jobs follow US child-labor rules: under 14
   only informal work (babysitting, yard work, paper routes, odd jobs); most jobs at 14-15; some at 16. School-week
   limits: 18 hours a week at 14-15, 28 at 16-17 here. Pay is per hour; a year is about 40 working weeks. */
const JOBS=[['lemon','Lemonade stand',5,6,3,'Sell lemonade on hot days.'],['pets','Pet sitting',8,10,3,'Feed and play with the neighbors\' pets.'],['crafts','Selling crafts online',8,7,3,'Bracelets and keychains, with a parent\'s help.'],['cars','Washing cars',10,10,3,'Buckets, sponges and a driveway.'],['snow','Shoveling snow',10,15,3,'Winter mornings, before school.'],['dogs','Dog walking',9,12,4,'Three dogs, two walks a day.'],['lawn','Mowing lawns',11,15,4,'Five yards on your street.'],['paper','Paper route',11,9,5,'Bike, bag, sunrise.'],['sit','Babysitting',12,14,5,'Friday and Saturday nights.'],['ref','Youth football referee',13,20,4,'Whistle, stripes, angry parents.'],['tutor','Tutoring younger kids',13,18,3,'Math homework help.'],['camp','Football camp helper',12,10,4,'Cones, water and little kids.'],['groc','Grocery bagger',14,13,8,'Paper or plastic?'],['food','Fast food crew',14,13,10,'Fries, drinks and the drive-thru.'],['movie','Movie theater usher',14,12,8,'Popcorn and free movies.'],['ice','Ice cream shop',14,13,8,'Scoops all summer.'],['caddie','Golf caddie',14,20,6,'Carry the bag, read the green.'],['guard','Lifeguard',15,16,10,'Certified, whistle ready.'],['counsel','Summer camp counselor',15,14,10,'Songs, crafts and kickball.'],['store','Store clerk',16,14,10,'Folding shirts and the register.']];
const jobOf=k=>JOBS.find(j=>j[0]===k);
const hourCap=a=>a<14?10:a<16?18:28;
function kidMoney(L){const c=L.career;if(!c)return null;c.kid=c.kid||{allow:true,jobs:[],earned:{}};return c.kid}
function kidAllow(L){const a=myAge(L);return a>=18?0:Math.max(1,a)}
function kidHours(L){const K=kidMoney(L);return(K.jobs||[]).reduce((t,k)=>t+((jobOf(k)||[])[4]||0),0)}
function kidYearly(L){const K=kidMoney(L);if(!K||myAge(L)>=18)return{allow:0,jobs:0};return{allow:K.allow?kidAllow(L)*52:0,jobs:(K.jobs||[]).reduce((t,k)=>{const j=jobOf(k);return t+(j?j[3]*j[4]*40:0)},0)}}
function takeJob(L,k){const K=kidMoney(L),j=jobOf(k),a=myAge(L);if(!K||!j)return{ok:false,msg:'Not found.'};if(a>=18)return{ok:false,msg:'You\'re an adult now.'};if(a<j[2])return{ok:false,msg:`You have to be ${j[2]} for that job.`};if(K.jobs.includes(k))return{ok:false,msg:'You already have it.'};if(K.jobs.length>=2)return{ok:false,msg:'Two jobs at most. You still have school and football.'};
  if(kidHours(L)+j[4]>hourCap(a))return{ok:false,msg:`That's too many hours for your age (${hourCap(a)} a week max).`};K.jobs.push(k);return{ok:true,msg:`You got the job: ${j[1]}!`}}
function quitJob(L,k){const K=kidMoney(L);K.jobs=(K.jobs||[]).filter(x=>x!==k);return{ok:true,msg:'You quit.'}}
function kidWeek(L){const c=L.career;if(!c||c.retired||!c.bank)return;const K=kidMoney(L),a=myAge(L);if(a>=18){K.jobs=[];return}const n=Math.max(1,(L.schedule||[]).length||10),y=kidYearly(L),amt=Math.round((y.allow+y.jobs)/n*100)/100;if(!amt)return;c.bank.cash+=amt;K.earned[L.season]=Math.round(((K.earned[L.season]||0)+amt)*100)/100}
function fileDivorce(L){const F=fam(L),p=F&&F.partner;if(!p)return false;p.rel=0;F.forceDiv=true;divorceCheck(L);return true}
function sitOut(L){const F=fam(L),p=F&&F.partner,h=who(L);if(!p||!p.filed)return{ok:false};const se=L.phase==='offseason'?L.season+1:L.season;p.filed=null;p.rel=50;p.saved=(p.saved||0)+1;F.kids.forEach(k=>k.rel=clamp(k.rel+10,0,100));
  h.sitOut=se;if(L.career){const pl=PF.C.cp(L);if(pl){pl.sitOut=se;pl.rep=clamp((pl.rep??50)-4,0,100)}}else{h.rep=clamp((h.rep||0)-4,0,100);const b=bank(L),lose=Math.round(incomeOf(L));b.cash-=lose;h.leave={season:se,lost:lose}}h.deals=[];
  LG().log(L,[],`${h.name} steps away for the ${se} season to focus on family.`);news(L,`${h.name} is stepping away for the ${se} season to focus on family.`);return{ok:true,season:se}}
function letGo(L){const F=fam(L),p=F&&F.partner;if(!p)return;p.rel=0;F.forceDiv=true;divorceCheck(L)}
/* a filing nobody answered: after two weeks it goes through */
function filedTick(L){const F=fam(L),p=F&&F.partner;if(p&&p.filed&&(L.season>p.filed.season||(L.week||0)-p.filed.week>=2))letGo(L)}
/* ---------- birthdays ---------- */
const BDAY=[['cake','Cake at home',100,4],['party','Party with friends',2500,7],['big','Big party',25000,10],['surprise','Surprise trip',150000,14]];
function birthday(L,id,k){const F=fam(L),t=id==='partner'?F.partner:F.kids.find(x=>x.id===id),T=BDAY.find(x=>x[0]===k),b=bank(L);if(!t||!T)return{ok:false,msg:'Not found.'};F.bday=F.bday||{};const key=L.season+'_'+id;if(F.bday[key])return{ok:false,msg:'Already celebrated this year.'};if(b.cash<T[2])return{ok:false,msg:'Not enough cash.'};
  b.cash-=T[2];F.bday[key]=k;bump(L,id,T[3]);const age=id==='partner'?pAge(L,t):kAge(L,t);LG().pushScene(L,{k:'fam',ev:'bday',id,age,tier:T[1],tk:k});return{ok:true,msg:`Happy birthday, ${t.name.split(' ')[0]}!`}}
/* ---------- family news around the league ---------- */
function news(L,text){(L.famNews=L.famNews||[]).unshift({season:L.season,week:L.week||0,text});if(L.famNews.length>40)L.famNews.length=40}
const ORD=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
function leagueNews(L){if(L.phase!=='regular'||Math.random()>0.55)return;const grown=['college','pro','rec'].includes(L.level),cand=[];
  if(grown)Object.values(L.players||{}).forEach(p=>{if(p.team!=null&&!p.retired&&(p.age||0)>=21)cand.push({o:p,name:p.name,g:p.gender||'m'})});
  (L.teams||[]).forEach((t,i)=>{const n=LG().coachName&&LG().coachName(L,i);if(n&&n!=='You'&&(!L.staff||n!==L.staff.name))cand.push({o:t,coach:1,name:n,g:LG().isFemName(n)?'f':'m',team:t})});if(!cand.length)return;
  const c=cand[Math.floor(Math.random()*cand.length)],o=c.o,hf=o.hf=o.hf||{kids:Math.random()<0.5?0:ri(0,3),mar:Math.random()<0.55},nm=(c.coach?'Coach ':'')+c.name,his=c.g==='f'?'her':'his',r=Math.random();let t;
  if(!hf.mar&&r<0.3){hf.mar=true;t=pk([`${nm} got married this week.`,`${nm} is engaged!`,`Wedding bells: ${nm} tied the knot over the weekend.`])}
  else if(hf.mar&&r<0.75){const n=Math.random()<1/32?2:1;hf.kids+=n;t=n===2?`${nm} welcomed twins! That's ${ORD(hf.kids-1)} and ${ORD(hf.kids)} kids.`:hf.kids===1?`${nm} is a first-time ${c.g==='f'?'mom':'dad'}!`:`${nm} had ${his} ${ORD(hf.kids)} kid.`}
  else if(hf.mar&&r<0.82){hf.mar=false;t=`${nm} and ${his} spouse are divorcing.`}
  else t=pk([`${nm} missed practice for ${his} kid's recital.`,`${nm} threw a huge birthday party for ${his} ${c.g==='f'?'husband':'wife'}.`,`${nm} took the whole family to Disney World on the bye week.`,`${nm}'s ${hf.kids?'oldest':'little brother'} just started kindergarten.`,`${nm} bought ${his} parents a new house.`,`${nm} is a grandparent now!`]);
  news(L,t)}
const pk=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- once a season ---------- */
function seasonTick(L){const F=fam(L);if(!F||F.tick===L.season)return;supportTick(L);goPlanned(L);F.tick=L.season;const h=who(L);
  /* parents age, and some day they pass away */
  try{(F.parents||[]).forEach(p=>{if(p.died)return;const a=p.age0+(L.season-p.met);if(PF.HEALTH&&Math.random()<PF.HEALTH.qx(a)){p.died=L.season;news(L,`Your ${p.gender==='f'?'mom':'dad'}, ${p.name.split(' ')[0]}, passed away at ${a}.`)}})}catch(e){}
  /* grown kids move out, like in real life: some at 18 for college or work, most by their mid-twenties */
  try{(F.kids||[]).forEach(k=>{if(k.out||k.gone)return;const a=kAge(L,k);if(a<18)return;const p=a<20?0.25:a<23?0.3:a<27?0.4:0.55;if(Math.random()<p){k.out=L.season;k.outWhy=['for college','for a new job','with their partner','into their own apartment','across the country'][Math.floor(Math.random()*5)];news(L,`${k.name.split(' ')[0]} moved out ${k.outWhy}.`)}})}catch(e){}
  const busy=L.staff?(L.staff.role==='owner'||L.staff.role==='gm'||L.staff.job==='HC'?6:4):3;
  /* every endorsement deal means shoots and appearances away from home */
  const nd=(h.deals||[]).length;if(nd){if(F.partner)bump(L,'partner',-1.5*nd);F.kids.forEach(k=>{if(kAge(L,k)>=4)bump(L,k.id,-nd)})}
  if(F.partner)bump(L,'partner',-busy+(champ(L)?5:0));F.kids.forEach(k=>{if(kAge(L,k)>=4)bump(L,k.id,-(busy-1)+(champ(L)?3:0))});
  /* grown kids may marry and have kids of their own */
  F.kids.forEach(k=>{const a=kAge(L,k);if(k.save)return;if(a>=24&&!k.married&&Math.random()<0.2)k.married=true;if(k.married&&a<45&&Math.random()<0.22){const g=Math.random()<0.5?'f':'m';(k.kids=k.kids||[]).push({name:(g==='f'?LG().randNameF():LG().randName()).split(' ')[0],gender:g,born:L.season});
    LG().pushScene(L,{k:'fam',ev:'grand',kid:k.name,baby:k.kids[k.kids.length-1].name})}})}
function champ(L){const h=who(L),tid=L.staff?L.staff.tid:(PF.C.cp(L)||{}).team;if(tid==null)return false;const r=LG().rec(L,tid);return r&&r.result==='Champion'}
/* weekly: kids you coach like it */
function weekTick(L){const F=fam(L);if(!F||L.phase!=='regular')return;const key=L.season+'_'+L.week;if(F.wk===key)return;F.wk=key;filedTick(L);leagueNews(L);{const b=bank(L);let tot=0;F.kids.forEach(k=>{const a=+k.allow||0;if(a>0&&kAge(L,k)<18&&b.cash>=a){b.cash-=a;tot+=a;k.allowPaid=(k.allowPaid||0)+a;if(Math.random()<Math.min(0.6,a/50))bump(L,k.id,1)}});if(tot)F.allowWk=tot}F.kids.forEach(k=>{if(k.pid&&L.players[k.pid]&&L.staff&&L.players[k.pid].team===L.staff.tid)bump(L,k.id,1)})}
/* ---------- coaching your kids ---------- */
function canCoach(L,k){if(!L.staff||L.staff.role!=='coach'||L.staff.retired)return{ok:false,why:'You have to be a coach.'};const a=kAge(L,k),lv=levelForAge(a);if(!lv)return{ok:false,why:'Too young to play yet (4+).'};
  if(k.pid&&L.players[k.pid]&&L.players[k.pid].team===L.staff.tid)return{ok:false,why:'Already on your team.',on:true};if(k.save)return{ok:false,why:'Playing in their own career.'};
  const ok=lv===L.level||(lv==='e35'&&L.level==='elem')||(lv==='k2'&&L.level==='elem');if(!ok)return{ok:false,why:`Plays ${LG().LEVELS[lv].label.toLowerCase()}; you coach ${LG().LEVELS[L.level].label.toLowerCase()}.`};
  if(k.gender==='f'&&L.set.gender==='m')return{ok:true,needLeague:true};return{ok:true}}
/* make the league co-ed (about half the players become girls) or girls' (everyone) */
function convertLeague(L,g){L.set.gender=g;Object.values(L.players).forEach(p=>{if(p.custom)return;if(g==='f'||(g==='x'&&Math.random()<0.5)){if(p.gender!=='f'){p.gender='f';const last=String(p.name).split(' ').slice(1).join(' ');p.name=`${LG().randNameF().split(' ')[0]} ${last}`}}});
  if(!/\((Girls|Co-ed)\)/.test(L.name))L.name+=g==='f'?' (Girls)':' (Co-ed)'}
function coachKid(L,id,pos){const F=fam(L),k=F.kids.find(x=>x.id===id),c=canCoach(L,k);if(!c.ok)return{ok:false,msg:c.why};if(c.needLeague)return{ok:false,needLeague:true,msg:'Your league is boys only.'};
  const L0=LG(),a=kAge(L,k),lv=L0.LEVELS[L.level],yr=yrFor(L.level,a),gene=Math.round((k.talent!=null?k.talent:(k.talent=rnd(-6,10))));
  const p=L0.genPlayer(L,pos||'WR',{name:k.name,age:a,yr,gender:k.gender,custom:true,ovr:clamp(Math.round((L0.classMean?L0.classMean(L.level,yr):lv.mean)+gene),25,95),pot:ri(3,10)});
  if(L.set.defense&&p.pos!=='K'&&L0.split)L0.split(p);L0.addToTeam(L,p,L.staff.tid,`Joins the team coached by ${L.staff.name.split(' ').pop()} (${k.gender==='f'?'daughter':'son'})`);L0.autoDepth&&L0.autoDepth(L,L.staff.tid);
  k.pid=p.id;k.coached=(k.coached||0)+1;bump(L,id,6);L0.pushScene(L,{k:'fam',ev:'coachkid',name:k.name,pos:p.pos});return{ok:true,msg:`${k.name} is on your team!`}}
/* kids who age out of your level: their career goes on in its own save */
function outgrown(L){const F=fam(L);if(!F||!L.staff)return[];return F.kids.filter(k=>k.pid&&L.players[k.pid]&&!k.save&&levelForAge(kAge(L,k)+1)!==levelForAge(kAge(L,k)))}
/* ---------- vacations ----------
   Pick a country and a city (or tap the map), who's going (the family or just you), how you get there and how nice.
   Prices follow the real distance from home (great-circle miles) and real-world rates:
     flights per person round trip: economy about $150 + 11 cents a mile, business $500 + 35 cents, first class $800 +
     60 cents; a chartered private jet about $10,000 an hour each way (or $3,000 an hour if you own a jet); driving about
     30 cents a mile (same country, under 900 miles).
     hotel per room per night: budget $120, comfort $300, luxury $1,200, ultra-luxury $8,000; food and fun per person per
     day: $80, $200, $600, $3,000.
   A family trip lifts everyone's meter (more for nicer trips). Going alone lowers it. Two trips a season. */
const TIERS=[['budget','Budget',120,80,3],['comfort','Comfort',300,200,6],['luxury','Luxury',1200,600,10],['ultra','Ultra-luxury',8000,3000,14]];
const TRAVEL=[['drive','Drive'],['economy','Economy'],['business','Business class'],['first','First class'],['charter','Private jet (charter)'],['ownjet','Your private jet']];
const rad=x=>x*Math.PI/180;
function miles(a,b){const R=3959,dl=rad(b[1]-a[1]),dg=rad(b[0]-a[0]),h=Math.sin(dl/2)**2+Math.cos(rad(a[1]))*Math.cos(rad(b[1]))*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function homeXY(L){const h=(L.staff&&L.staff.home)||(L.career&&L.career.home)||L.home||{},US=(PF.INTL&&PF.INTL.countries||[]).find(c=>c.cc==='US'),c=US&&US.c.find(x=>x[0]===h.town);return c?[c[2],c[3]]:[-73.4,40.79]/* Long Island */}
function quote(L,o){const C=PF.INTL.countries.find(c=>c.cc===o.cc),city=C&&(C.c.find(x=>x[0]===o.city)||(PF.R.extraCity&&PF.R.extraCity(o.cc,o.city))||C.c[0]);if(!city)return null;const F=fam(L),mi=Math.round(miles(homeXY(L),[city[2],city[3]])),T=TIERS.find(t=>t[0]===o.tier)||TIERS[1],n=Math.max(1,+o.nights||7);
  const ppl=o.who==='alone'?1:1+(F.partner&&F.partner.stage!=='dating'?1:0)+F.kids.filter(k=>kAge(L,k)>=0).length,rooms=Math.ceil(ppl/2),hrs=mi/450+0.5;
  const tr=o.how==='drive'?(o.cc==='US'&&mi<900?Math.round(mi*2*0.3):null):o.how==='economy'?ppl*(150+mi*0.11*2):o.how==='business'?ppl*(500+mi*0.35*2):o.how==='first'?ppl*(800+mi*0.6*2):o.how==='charter'?Math.round(hrs*2*10000):o.how==='ownjet'?Math.round(hrs*2*3000):null;
  if(tr==null)return{mi,ppl,err:o.how==='drive'?'Too far to drive.':'Pick how you get there.'};
  const own=ownHomeIn(L,o.cc,city[0]),hotel=own?0:rooms*n*T[2],fun=ppl*n*T[3],total=Math.round(tr+hotel+fun);return{mi,ppl,rooms,nights:n,travel:Math.round(tr),hotel,fun,total,city:city[0],country:C.name,tier:T[1],own:own?own.n:''}}
function homesOf(L){const b=bank(L),R=PF.R,hh=(L.staff&&L.staff.home)||(L.career&&L.career.home)||L.home||{};return(b.owned||[]).map((x,oi)=>[x,oi]).filter(([x])=>x.cat==='Houses').map(([x,oi])=>{const it=R.itemOf('Houses',x.k);return{...x,oi,n:it?it.n:x.k,loc:x.loc||{cc:hh.cc||'US',city:homeTown(L),st:hh.state||undefined},home:!x.loc}})}
function homeTown(L){const h=(L.staff&&L.staff.home)||(L.career&&L.career.home)||L.home;return(h&&h.town)||'Melville'}
function ownHomeIn(L,cc,city){return homesOf(L).find(h=>h.loc.cc===cc&&h.loc.city===city)}
function vacation(L,o){const F=fam(L),q=quote(L,o),b=bank(L);if(!q||q.err)return{ok:false,msg:(q&&q.err)||'Pick a place.'};const key=L.season;F.vac=F.vac||{};
  if(o.how==='ownjet'&&!(b.owned||[]).some(x=>x.cat==='Travel'&&x.k==='pjet'))return{ok:false,msg:'You don\'t own a jet. Charter one or buy one in the shop.'};if(b.cash<q.total)return{ok:false,msg:`This trip costs ${LG().money(q.total)}.`};
  b.cash-=q.total;const T=TIERS.find(t=>t[0]===o.tier)||TIERS[1],trip={season:L.season,city:q.city,country:q.country,who:o.who,cost:q.total,tier:o.tier,how:o.how};
  /* trips only happen in the offseason: book any number during the season, you go once it's over */
  if(L.phase!=='offseason'){(F.planned=F.planned||[]).push(trip);return{ok:true,planned:true,msg:`Booked for the offseason: ${q.city}, ${q.country}. ${LG().money(q.total)}.`}}
  takeTrip(L,trip,true);return{ok:true,msg:`Booked: ${q.city}, ${q.country}. ${LG().money(q.total)}.`}}
/* going on a trip: meters move; the 4th trip and up in one offseason costs you (your overall dips) */
function takeTrip(L,trip,scene){const F=fam(L),T=TIERS.find(t=>t[0]===trip.tier)||TIERS[1],yk=L.phase==='offseason'?L.season:L.season-1;F.vac=F.vac||{};F.vac[yk]=(F.vac[yk]||0)+1;const n=F.vac[yk];
  if(trip.who==='alone'){if(F.partner)bump(L,'partner',-6);F.kids.forEach(k=>bump(L,k.id,-4))}else{if(F.partner)bump(L,'partner',T[4]);F.kids.forEach(k=>bump(L,k.id,T[4]-1))}
  let dip='';if(n>=4){if(L.career){const p=PF.C.cp(L);if(p){p.ovr=Math.max(1,p.ovr-1);dip='Your overall drops 1: too much time off.'}}else if(L.staff){const h=L.staff;if(h.covr!=null){h.covr=Math.max(20,h.covr-1.5);dip='Your coach overall dips: too much time off.'}else{h.rep=clamp((h.rep||0)-1,0,100);dip='Your reputation dips: too much time off.'}}}
  (F.trips=F.trips||[]).unshift({season:trip.season,city:trip.city,country:trip.country,who:trip.who,cost:trip.cost});if(scene)LG().pushScene(L,{k:'fam',ev:'vac',city:trip.city,country:trip.country,who:trip.who,tier:T[1],how:(TRAVEL.find(t=>t[0]===trip.how)||[])[1],cost:trip.cost,dip,n});return dip}
function goPlanned(L){const F=fam(L);if(!F||!(F.planned||[]).length)return;const P=F.planned;F.planned=[];P.forEach((t,i)=>takeTrip(L,t,i===P.length-1||i<2))}
function cancelTrip(L,i){const F=fam(L),t=(F.planned||[])[i];if(!t)return{ok:false};F.planned.splice(i,1);const back=Math.round(t.cost*0.8);bank(L).cash+=back;return{ok:true,msg:`Canceled. ${LG().money(back)} refunded (20% fee).`}}
PF.F={takeTrip,goPlanned,cancelTrip,sitOut,letGo,BDAY,birthday,news,leagueNews,JOBS,jobOf,hourCap,kidMoney,kidAllow,kidHours,kidYearly,takeJob,quitJob,kidWeek,adoptOptions,adopt,repOf,dateOdds,customProspect,fileDivorce,CS_PCT,incomeOf,csAge,childSupport,alimony,supportDue,supportTick,MULT,MNAME,howMany,homesOf,ownHomeIn,TIERS,TRAVEL,quote,vacation,miles,fam,myAge,myGender,pAge,kAge,levelForAge,yrFor,prospects,startDating,propose,PARTY,WEDDING,party,wed,baby,rename,bump,bumpAll,familyDay,DAYS,gift,giftBoost,divorceCheck,seasonTick,weekTick,canCoach,convertLeague,coachKid,outgrown,bank};
})();
