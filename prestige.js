/* Paper Football: prestige rankings for school and college programs.
   Every school team (Pre-K through high school) and every college has a prestige score from 0 to 100.
   - Schools: starts from the town's size (bigger towns, bigger programs) plus a little of its own history, then moves
     a bit each season: winning, conference titles, playoff runs and championships push it up, losing pulls it down.
   - Colleges: the program prestige the college game already tracks (blue bloods on top).
   Ranks: in the conference, the county (your whole county league), the state and the nation. For schools only your
   county is simulated, so the state and national ranks are estimates (marked "about"), worked out from where the
   score falls among all the towns in the state and the country. Colleges are ranked for real against every program
   in the division (conference, state, nation). */
(function(){
const PF=window.PF=window.PF||{};
const SCH=['prek','k2','e35','elem','ms','hs'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const Phi=z=>{const t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
const on=L=>!!L&&(SCH.includes(L.level)||L.level==='college');
const LG=()=>PF.L;
/* how many towns (one school program each, roughly) in a state and in the whole country */
let natN=0;const stN={};
function placesIn(st){if(stN[st]!=null)return stN[st];const S=PF.TOWNS&&PF.TOWNS[st];let n=0;if(S)for(const c in S)n+=S[c].split('|').length;return stN[st]=n}
function placesAll(){if(natN)return natN;for(const st in(PF.TOWNS||{}))natN+=placesIn(st);return natN}
const stateOf=L=>(L.set&&L.set.cstate)||(L.home&&L.home.state)||null;
/* school score: first time, from the town's size within its county */
function initSchool(L,t){if(t.sp!=null)return;let pct=0.5;const st=stateOf(L),co=L.set&&L.set.county;
  if(st&&co&&PF.townsGeo&&t.town){const G=PF.townsGeo(st,co).slice().sort((a,b)=>a.pop-b.pop),i=G.findIndex(g=>g.town===t.town);if(i>=0&&G.length>1)pct=i/(G.length-1)}
  t.sp=Math.round(clamp(32+pct*30+(hs(t.city+t.nick)%17),5,95))}
function score(L,tid){const t=L.teams[tid];if(!t)return 0;if(L.level==='college'){const p=t.prestF!=null?t.prestF:(t.prest||0);return Math.round(clamp((p+3)/13*100,0,100))}initSchool(L,t);return t.sp}
/* once a season (when the new one starts): last season's results move every school's score */
function seasonTick(L){if(!L||!SCH.includes(L.level)||!L.teams)return;const yr=L.season;if(L.spDone===yr)return;L.spDone=yr;
  L.teams.forEach(t=>{if(t.out)return;initSchool(L,t);const r=(t.rec||{})[yr];if(!r)return;const g=r.w+r.l+r.t;if(!g)return;const wp=(r.w+r.t*0.5)/g,res=r.result||'';
    const target=22+wp*52+(res==='Champion'?20:/Final|Semifinal|Quarterfinal|Round|Playoff/i.test(res)?7:0)+(r.confChamp?6:0);
    t.sp=Math.round(clamp(t.sp+(target-t.sp)*0.3,5,99));(t.spH=t.spH||{})[yr]=t.sp})}
const tierName=s=>s>=85?'Elite':s>=72?'Powerhouse':s>=60?'Strong':s>=45?'Solid':s>=30?'Building':'Struggling';
/* ranks for a team in the current league */
function ranks(L,tid){if(!on(L))return null;const T=L.teams.filter(t=>!t.out),sc=id=>score(L,id),me=sc(tid),t=L.teams[tid];
  const rk=list=>{const s=list.map(x=>sc(x.id)).sort((a,b)=>b-a);return[s.indexOf(me)+1,s.length]};
  const out={score:me,tier:tierName(me)};
  if((L.confNames||[]).length>1||L.set.confs>1)out.conf=rk(T.filter(x=>x.conf===t.conf));
  if(L.level==='college'){const st=x=>String(x.key||'').split('|')[1]||'';const mySt=st(t);if(mySt)out.state=[rk(T.filter(x=>st(x)===mySt))[0],T.filter(x=>st(x)===mySt).length,mySt];out.nation=rk(T);out.natLab=L.set.cfb==='fcs'?'Championship Division':'Bowl Division';return out}
  const co=rk(T);if(L.set.county)out.county=[...co,L.set.county];
  const st=stateOf(L),z=(me-50)/15,p=1-Phi(z);
  if(st){const n=placesIn(st);out.state=[Math.max(co[0],Math.round(p*n)+1),n,st,true]}
  const nn=placesAll();if(nn)out.nation=[Math.max(out.state?out.state[0]:co[0],Math.round(p*nn)+1),nn,null,true];
  return out}
/* a college outside your league (recruiting offers): ranked against every program in its division */
let cCache={};
function collegeRanks(o){const C=PF.CFB;if(!C||!o||!o.key)return null;const tier=o.tier||'fbs';
  if(!cCache[tier]){const S=C.schools(tier).map(s=>({s,v:C.prestOf(s)*100+(hs(s.key)%100)/100}));cCache[tier]=S}
  const S=cCache[tier],me=S.find(x=>x.s.key===o.key);if(!me)return null;const rk=f=>{const l=S.filter(f).map(x=>x.v).sort((a,b)=>b-a);return[l.indexOf(me.v)+1,l.length]};
  const sc=Math.round(clamp((C.prestOf(me.s)+3)/13*100,0,100));
  return{score:sc,tier:tierName(sc),conf:rk(x=>x.s.confName===me.s.confName),state:[...rk(x=>x.s.st===me.s.st),me.s.st],nation:rk(()=>true),natLab:tier==='fcs'?'Championship Division':'Bowl Division'}}
/* a job somewhere else: only the stars are known, so estimate (about) */
function estRanks(level,stars,state){if(!(SCH.includes(level)||level==='college'))return null;const sc=clamp(18+stars*14,0,100),z=(sc-50)/15,p=1-Phi(z);
  if(level==='college'){const n=134;return{score:sc,tier:tierName(sc),nation:[Math.round(p*n)+1,n,null,true],natLab:'nation'}}
  const out={score:sc,tier:tierName(sc)};if(state){const n=placesIn(state);out.state=[Math.round(p*n)+1,n,state,true]}const nn=placesAll();if(nn)out.nation=[Math.max(out.state?out.state[0]:1,Math.round(p*nn)+1),nn,null,true];return out}
/* one line of text: "Prestige 74 (Powerhouse) · #2 of 8 in conference · #3 of 31 in Suffolk County · about #41 of 1,800 in NY · about #690 in the US" */
const n0=n=>Number(n).toLocaleString();
function text(r,short){if(!r)return '';const a=[];const ab=x=>x&&x[3]?'about ':'';
  if(r.conf)a.push(`#${r.conf[0]} of ${r.conf[1]} in conference`);
  if(r.county)a.push(`#${r.county[0]} of ${r.county[1]} in ${r.county[2]} County`);
  if(r.state)a.push(`${ab(r.state)}#${n0(r.state[0])}${r.state[3]?'':' of '+r.state[1]} in ${r.state[2]}`);
  if(r.nation)a.push(`${ab(r.nation)}#${n0(r.nation[0])}${r.nation[3]?'':' of '+r.nation[1]} ${r.natLab?'in the '+r.natLab:'in the US'}`.replace('in the nation','in the nation'));
  return (short?'':`Prestige ${r.score} (${r.tier}) · `)+a.join(' · ')}
PF.Prest={on,score,ranks,seasonTick,collegeRanks,estRanks,text,tierName};
})();
