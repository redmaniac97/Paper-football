/* Paper Football: health.
   Everyone has a healthy-life bar (0-100) and their own future: some people never get seriously sick, most pick up a
   few conditions over a lifetime, at real-world rates for their age (rough US yearly rates). Death risk each year
   follows a real life table, split between old age and whatever illnesses you have. Old age dominates past 75.
   Things that help: a yearly checkup (catches problems early), vitamins, working out, treating what you have, and an
   advanced screening ($50,000, not covered by insurance) that shows serious problems coming in the next 20 years so
   you can get a preventive procedure at the hospital. Some illnesses can't be prevented. Surgeries happen at the
   hospital. */
(function(){
const PF=window.PF=window.PF||{};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* yearly chance of dying at each age (US period life table, both sexes, rounded) */
const QX=[[0,0.0055],[1,0.0004],[10,0.0001],[15,0.0003],[20,0.0011],[25,0.0014],[30,0.0018],[35,0.0022],[40,0.0028],[45,0.0037],[50,0.0055],[55,0.0083],[60,0.0115],[65,0.016],[70,0.024],[75,0.036],[80,0.056],[85,0.091],[90,0.15],[95,0.24],[100,0.36],[110,0.6]];
function qx(a){for(let i=1;i<QX.length;i++)if(a<QX[i][0]){const [a0,q0]=QX[i-1],[a1,q1]=QX[i];return q0+(q1-q0)*(a-a0)/(a1-a0)}return 0.6}
/* [key, name, icon, yearly incidence by age band <30,30-49,50-64,65-79,80+, death risk per year untreated, treated,
    kind (chronic|cancer|acute|surgery), how much early care can prevent (0-1), treatment cost, sex (m|f|'')] */
const D=[
 ['htn','High blood pressure','🩸',[0.003,0.015,0.03,0.04,0.04],0.004,0.001,'chronic',0.6,800,''],
 ['t2d','Type 2 diabetes','🩸',[0.0008,0.005,0.009,0.009,0.007],0.012,0.004,'chronic',0.6,2500,''],
 ['chd','Coronary heart disease','❤️',[0.0002,0.002,0.006,0.012,0.02],0.07,0.022,'surgery',0.55,45000,''],
 ['hf','Heart failure','❤️',[0,0.0003,0.0015,0.005,0.012],0.12,0.07,'chronic',0.35,30000,''],
 ['stroke','Stroke','🧠',[0.0001,0.0008,0.003,0.008,0.018],0.15,0.07,'acute',0.45,40000,''],
 ['lung','Lung cancer','🫁',[0,0.0001,0.0007,0.0025,0.003],0.45,0.2,'cancer',0.5,150000,''],
 ['breast','Breast cancer','🎗',[0.0002,0.0015,0.003,0.004,0.004],0.1,0.03,'cancer',0.6,90000,'f'],
 ['prostate','Prostate cancer','🎗',[0,0.0003,0.003,0.006,0.006],0.04,0.01,'cancer',0.6,60000,'m'],
 ['colon','Colorectal cancer','🎗',[0.00003,0.0002,0.0008,0.0018,0.003],0.2,0.06,'cancer',0.75,110000,''],
 ['panc','Pancreatic cancer','🎗',[0,0.00003,0.0002,0.0006,0.0009],0.7,0.55,'cancer',0.1,160000,''],
 ['leuk','Leukemia','🩸',[0.00003,0.00005,0.0002,0.0005,0.0008],0.2,0.08,'cancer',0.2,200000,''],
 ['mel','Melanoma (skin cancer)','🎗',[0.00005,0.0002,0.0004,0.0008,0.001],0.08,0.01,'cancer',0.8,25000,''],
 ['copd','COPD','🫁',[0,0.0005,0.002,0.005,0.006],0.04,0.02,'chronic',0.4,6000,''],
 ['alz','Alzheimer\'s disease','🧠',[0,0,0.0005,0.006,0.03],0.12,0.1,'chronic',0,20000,''],
 ['park','Parkinson\'s disease','🧠',[0,0.00005,0.0003,0.001,0.0015],0.05,0.04,'chronic',0,15000,''],
 ['als','ALS','🧠',[0.00001,0.00002,0.00004,0.00005,0.00004],0.35,0.33,'chronic',0,40000,''],
 ['ms','Multiple sclerosis','🧠',[0.0001,0.0001,0.00005,0,0],0.01,0.006,'chronic',0,30000,''],
 ['ckd','Chronic kidney disease','🫘',[0.0003,0.0014,0.004,0.007,0.01],0.03,0.015,'chronic',0.5,12000,''],
 ['liver','Liver cirrhosis','🫀',[0.0001,0.0005,0.001,0.001,0.0008],0.1,0.05,'chronic',0.5,35000,''],
 ['asthma','Asthma','🫁',[0.002,0.001,0.001,0.001,0.001],0.002,0.0005,'chronic',0.3,600,''],
 ['arth','Arthritis','🦴',[0.001,0.005,0.01,0.015,0.015],0,0,'chronic',0.3,1500,''],
 ['hepc','Hepatitis C','🫀',[0.0003,0.0003,0.0002,0.0001,0.0001],0.02,0.002,'chronic',0.9,25000,''],
 ['pneu','Pneumonia','🫁',[0.002,0.003,0.005,0.012,0.03],0.04,0.01,'acute',0.3,9000,''],
 ['flu','Bad flu','🤒',[0.02,0.02,0.02,0.03,0.04],0.003,0.001,'acute',0.4,300,''],
 ['covid','COVID-19','🦠',[0.01,0.01,0.012,0.015,0.02],0.006,0.002,'acute',0.4,2000,''],
 ['sepsis','Sepsis','🦠',[0.0005,0.001,0.002,0.005,0.01],0.3,0.15,'acute',0.2,60000,''],
 ['appx','Appendicitis','🔪',[0.001,0.001,0.0005,0.0003,0.0003],0.5,0.001,'surgery',0,15000,''],
 ['gall','Gallstones','🔪',[0.001,0.002,0.003,0.003,0.003],0.005,0,'surgery',0.3,12000,''],
 ['kstone','Kidney stones','🫘',[0.003,0.004,0.004,0.003,0.002],0,0,'acute',0.3,4000,''],
 ['hip','Broken hip','🦴',[0,0,0.0005,0.004,0.015],0.25,0.12,'surgery',0.4,40000,''],
 /* diseases of the past (only in their years, see WIN) */
 ['tb','Tuberculosis (consumption)','🫁',[0.003,0.003,0.002,0.002,0.002],0.25,0.08,'acute',0.3,3000,''],
 ['typhoid','Typhoid fever','🦠',[0.004,0.003,0.002,0.002,0.002],0.12,0.03,'acute',0.5,1500,''],
 ['diph','Diphtheria','🦠',[0.003,0.001,0.0005,0.0005,0.0005],0.12,0.05,'acute',0.6,1500,''],
 ['polio','Polio','🦠',[0.0006,0.0002,0.0001,0,0],0.08,0.05,'acute',0.5,8000,''],
 ['cholera','Cholera','🦠',[0.002,0.002,0.002,0.002,0.002],0.3,0.15,'acute',0.5,1000,''],
 ['spflu','The 1918 flu pandemic','🤒',[0.25,0.25,0.2,0.2,0.2],0.03,0.025,'acute',0.2,500,'']];
/* when each illness was around: years [from, to) */
const WIN={covid:[2020,9999],tb:[0,1960],typhoid:[0,1925],diph:[0,1930],polio:[1894,1957],cholera:[0,1900],spflu:[1918,1920]};
const yrOf=L=>{try{return PF.ERA&&L?PF.ERA.yearOf(L):2026}catch(e){return 2026}};
const inWin=(k,y)=>{const w=WIN[k];return !w||y>=w[0]&&y<w[1]};
/* how well treatment works in a given year: little before antibiotics (1940s), better every decade */
function medEff(d,y){if(y>=1990)return 1;if(d[6]==='surgery')return y<1900?0.2:y<1945?0.6:0.85;if(['pneu','sepsis','tb','typhoid','diph','cholera'].includes(d[0]))return y<1942?0.12:y<1960?0.75:0.95;return y<1940?0.15:y<1960?0.45:y<1975?0.7:0.85}
function riskOf(d,c,y){if(!c.tx)return d[4];const e=medEff(d,y);return d[4]-(d[4]-d[5])*e}
/* everyday death rates were higher in the past */
const eraQ=y=>y>=2000?1:y>=1980?1.1:y>=1960?1.2:y>=1940?1.45:y>=1920?1.8:2.3;
const BY=Object.fromEntries(D.map(d=>[d[0],d]));
const band=a=>a<30?0:a<50?1:a<65?2:a<80?3:4;
const LONG=new Set(['chronic','cancer']);
/* whose health: the career player, the staff member, or the life-mode person */
function who(L){if(!L)return null;if(L.staff)return L.staff;const p=PF.C&&PF.C.cp?PF.C.cp(L):null;return p||L.career||null}
function ageOf(L){const w=who(L);return w&&w.age!=null?w.age:(PF.F&&PF.F.myAge?PF.F.myAge(L):25)}
function sexOf(L){const h=L&&(L.staff||L.career);return h&&h.gender==='f'?'f':'m'}
function st(L){const w=who(L);if(!w)return null;if(!w.health){const a=ageOf(L),sx=sexOf(L);const H=w.health={bar:78,conds:[],vit:0,check:null,adv:null,work:0,fate:[],dead:null,log:[],seed:Math.random()};
    /* about 1 in 5 people are lucky and never get anything serious */
    H.tough=Math.random()<0.2;roll(H,a,sx)}return w.health}
/* plan this person's future: the age each long-term illness would start (most never do) */
function roll(H,a0,sx){H.fate=[];if(H.tough)return;D.forEach(d=>{if(!LONG.has(d[6]))return;if(d[9]&&d[9]!==sx)return;for(let a=Math.max(a0,0);a<105;a++){if(Math.random()<d[3][band(a)]){H.fate.push({k:d[0],age:a});break}}});H.fate.sort((x,y)=>x.age-y.age)}
const label=k=>(BY[k]||[0,k,'🩺'])[1],icon=k=>(BY[k]||[0,0,'🩺'])[2];
function view(L){const H=st(L);if(!H)return null;const a=ageOf(L);return{bar:Math.round(H.bar),age:a,vit:H.vit>0,check:H.check,adv:H.adv,dead:H.dead,
  conds:H.conds.map(c=>({k:c.k,n:label(c.k),ic:icon(c.k),dx:!!c.dx,tx:!!c.tx,kind:BY[c.k][6],cost:BY[c.k][8],since:c.since})),
  ahead:H.advShown?H.fate.filter(f=>f.age<=a+20&&f.age>=a&&!f.prev).map(f=>({k:f.k,n:label(f.k),ic:icon(f.k),age:f.age,canPrev:BY[f.k][7]>0,cost:Math.round(BY[f.k][8]*0.35)})):null,
  risk:+(yearRisk(L,H,a)*100).toFixed(2)}}
function yearRisk(L,H,a){const Y=yrOf(L),old=qx(a)*eraQ(Y)*(a<40?0.25:a<60?0.35:a<75?0.5:0.7),life=1.45-H.bar/110;let r=old*life;H.conds.forEach(c=>{const d=BY[c.k];if(!d)return;let x=riskOf(d,c,Y);if(c.k==='pneu'||c.k==='flu'||c.k==='covid'||c.k==='sepsis')x*=a<50?0.4:a<65?1:a<80?2.2:4;r+=x*(c.dx||!c.tx?1:1)});return clamp(r,0,0.95)}
const say=(H,t)=>{H.log.unshift(t);H.log.length=Math.min(H.log.length,30)};
/* once a year */
function seasonTick(L){const H=st(L);if(!H||H.dead)return null;const a=ageOf(L),sx=sexOf(L),out=[];
  /* the healthy-life bar: lifestyle up, age and illness down */
  H.bar+=(H.vit>0?3:-1)+(H.check===L.season-1||H.check===L.season?3:-2)+Math.min(8,H.work*0.6)-(a>40?0.6:0)-(a>65?0.8:0)-H.conds.filter(c=>!c.tx&&LONG.has(BY[c.k][6])).length*6-H.conds.filter(c=>c.tx&&LONG.has(BY[c.k][6])).length*1.5;
  H.bar=clamp(H.bar,5,100);H.work=0;if(H.vit>0)H.vit--;
  /* long-term illnesses arriving on schedule */
  H.fate.filter(f=>f.age<=a&&!f.got&&!f.prev).forEach(f=>{f.got=1;if(!H.conds.some(c=>c.k===f.k)){H.conds.push({k:f.k,since:L.season,dx:false,tx:false});}});
  /* this year's short illnesses and emergencies */
  const cut=(H.vit>0?0.85:1)*(1.2-H.bar/250)*(H.tough?0.25:1);
  const Y=yrOf(L);D.forEach(d=>{if(LONG.has(d[6]))return;if(!inWin(d[0],Y))return;if(d[9]&&d[9]!==sx)return;if(H.conds.some(c=>c.k===d[0]&&!c.over))return;if(Math.random()<d[3][band(a)]*cut){const c={k:d[0],since:L.season,dx:true,tx:Math.random()<0.88,acute:1};H.conds.push(c);if(c.tx&&d[8]>0)(H.bills=H.bills||[]).push({cost:d[8],why:`Hospital stay for ${d[1].toLowerCase()}`});out.push(`${d[2]} ${c.tx?`You were rushed to the hospital with ${d[1].toLowerCase()} and treated${d[6]==='surgery'?' with surgery':''}.`:`You came down with ${d[1].toLowerCase()} and didn't get treatment in time.`}`)}});
  /* symptoms: undiagnosed problems show up sometimes */
  H.conds.forEach(c=>{if(!c.dx&&Math.random()<0.35){c.dx=true;out.push(`${icon(c.k)} You weren't feeling right. The doctor found ${label(c.k).toLowerCase()}. Get it treated at the hospital.`)}});
  /* does this year end it? */
  const r=yearRisk(L,H,a);if(Math.random()<r){const sick=H.conds.filter(c=>!c.over),w=sick.map(c=>{const d=BY[c.k];return riskOf(d,c,Y)}),old=qx(a)*(a<75?0.4:0.7);let cause='natural causes (old age)';const tot=w.reduce((x,y)=>x+y,0)+old;let pick=Math.random()*tot;for(let i=0;i<sick.length;i++){pick-=w[i];if(pick<0){cause=label(sick[i].k).toLowerCase();break}}if(a<60&&cause.startsWith('natural'))cause=['a sudden heart problem','an accident','a sudden illness'][Math.floor(Math.random()*3)];
    H.dead={age:a,cause,season:L.season};out.push(`🕊 You passed away at ${a} from ${cause}.`)}
  /* short illnesses are over after the year */
  H.conds.forEach(c=>{if(c.acute)c.over=1});H.conds=H.conds.filter(c=>!c.over);
  out.forEach(t=>say(H,t));H.unseen=(H.unseen||0)+out.length;return out}
/* things you do: checkups, screening, treatment, prevention, vitamins, workouts */
function act(L,k,x){const H=st(L);if(!H||H.dead)return{ok:false,msg:'Not now.'};const a=ageOf(L);
  if(k==='checkup'){if(H.check===L.season)return{ok:false,msg:'You already had your yearly checkup this year.'};H.check=L.season;H.bar=clamp(H.bar+3,5,100);const found=H.conds.filter(c=>!c.dx&&Math.random()<0.9);found.forEach(c=>c.dx=true);
    /* early signs of what's coming in the next couple of years */const soon=H.fate.filter(f=>!f.got&&!f.prev&&f.age<=a+2&&Math.random()<0.5);soon.forEach(f=>{f.age=a;f.got=1;H.conds.push({k:f.k,since:L.season,dx:true,tx:false,early:1})});
    const all=found.concat(H.conds.filter(c=>c.early&&!c.told));all.forEach(c=>c.told=1);return{ok:true,msg:all.length?`🩺 Checkup done. The doctor found: ${all.map(c=>label(c.k)).join(', ')}. Get treated here at the hospital.`:'🩺 Checkup done. You look healthy! See you next year.'}}
  if(k==='advanced'&&yrOf(L)<2000)return{ok:false,msg:'That kind of full-body screening doesn\'t exist yet. It needs modern scanners (around 2000).'};
  if(k==='advanced'){H.adv=L.season;H.advShown=true;const ahead=H.fate.filter(f=>!f.got&&!f.prev&&f.age<=a+20);H.conds.forEach(c=>c.dx=true);return{ok:true,msg:ahead.length?`🧬 Advanced screening done. Coming in the next 20 years: ${ahead.map(f=>`${label(f.k)} (around age ${f.age})`).join(', ')}.${ahead.some(f=>BY[f.k][7]>0)?' A preventive procedure can stop or delay some of these.':' Sadly none of these can be prevented.'}`:'🧬 Advanced screening done. Great news: nothing serious is coming in the next 20 years.'}}
  if(k==='treat'){const c=H.conds.find(c=>c.k===x);if(!c)return{ok:false,msg:'Nothing to treat.'};c.dx=true;c.tx=true;H.bar=clamp(H.bar+4,5,100);const d=BY[x];if(d[6]==='surgery'||d[6]==='acute'){H.conds=H.conds.filter(q=>q!==c);return{ok:true,msg:`${d[2]} ${d[6]==='surgery'?'Surgery went well':'Treatment worked'}. You're recovering from ${d[1].toLowerCase()}.`}}
    if(d[6]==='cancer'&&Math.random()<d[7]){H.conds=H.conds.filter(q=>q!==c);return{ok:true,msg:`🎗 Treatment worked. You're cancer-free!`}}return{ok:true,msg:`${d[2]} You're being treated for ${d[1].toLowerCase()}. It's under control, but keep up your checkups.`}}
  if(k==='prevent'){const f=H.fate.find(f=>f.k===x&&!f.got&&!f.prev);if(!f)return{ok:false,msg:'Nothing to prevent.'};const d=BY[x];if(Math.random()<d[7]){f.prev=1;return{ok:true,msg:`✅ The preventive procedure worked. You shouldn't get ${d[1].toLowerCase()}.`}}f.age+=5+Math.floor(Math.random()*10);return{ok:true,msg:`⏳ The procedure helped: ${d[1].toLowerCase()} should come years later (around age ${f.age}).`}}
  if(k==='vitamins'){H.vit=Math.max(H.vit,1);H.bar=clamp(H.bar+2,5,100);return{ok:true,msg:'💊 A year of vitamins. Take them every day!'}}
  if(k==='workout'){H.work++;H.bar=clamp(H.bar+0.6,5,100);return{ok:true}}
  if(k==='healthyMeal'){H.bar=clamp(H.bar+0.3,5,100);return{ok:true}}
  if(k==='junk'){H.bar=clamp(H.bar-0.2,5,100);return{ok:true}}
  return{ok:false,msg:'Not now.'}}
const dead=L=>{const H=L&&who(L)&&who(L).health;return H&&H.dead||null};
PF.HEALTH={D,BY,qx,st,view,act,seasonTick,dead,label,yearRisk:(L)=>{const H=st(L);return H?yearRisk(L,H,ageOf(L)):0}};
})();
