/* Paper Football: trades and aging.
   AGING: every position has its own curve, based on how NFL players age: speed positions (RB, CB, WR) peak early and
   fall off fast; quarterbacks develop late, peak around 27-32 and decline slowly; kickers last into their late 30s.
   A curve is [peak starts, peak ends, first-year decline, how much faster it gets each year after].
   TRADES: a player is worth what he'll produce for the rest of his deal (projected with his aging curve), compared to
   what he's paid, adjusted for the team's needs (offense or defense, positions) and whether it's contending or
   rebuilding. A team judges a deal by how much better its whole roster gets: starters count fully, bench players
   much less and anyone past the roster limit not at all. That is the uneven-trade adjustment: five decent players
   are not worth one star, because only one of them plays. Teams that end up short sign free agents; teams that
   end up over the limit release their weakest players. */
(function(){
const PF=window.PF=window.PF||{};const LG=()=>PF.L;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const AGE={QB:[27,32,1.2,0.45],RB:[23,26,2.2,0.7],WR:[25,28,1.6,0.5],TE:[26,29,1.5,0.5],DE:[26,29,1.5,0.5],LB:[25,28,1.7,0.55],CB:[25,28,1.8,0.6],S:[25,29,1.6,0.5],K:[27,35,0.8,0.35]};
const POSV={QB:1.35,RB:0.85,WR:1,TE:0.9,DE:1,LB:0.9,CB:1,S:0.9,K:0.35};
const POSN={QB:'quarterback',RB:'running back',WR:'receiver',TE:'tight end',DE:'defensive end',LB:'linebacker',CB:'cornerback',S:'safety',K:'kicker'};
const posOf=p=>AGE[p&&p.pos]?p.pos:'WR';
/* expected change in overall over the year a player turns `age` */
/* potential (-4 to 10, shown as F to A+) scales everything: high-potential players grow faster, stay in their prime up
   to 2 years longer and decline up to 45% slower; low-potential players grow slowly and fade a little sooner */
function potOf(p){return p&&p.pot!=null?p.pot:2}
function expDelta(p,age){const [a,b0,c,k]=AGE[posOf(p)],pt=potOf(p),hi=Math.max(0,pt),lo=Math.max(0,-pt),b=b0+Math.floor(hi/4);
  if(age<a){const gap=a-age;return (1.2+pt*0.28)*(gap>=3?1:0.55+0.15*gap)}if(age<=b)return age===b?-0.2:0.3+hi*0.04;return -(c+k*(age-b-1))*(1-hi*0.045+lo*0.06)}
const GRADES=[[9,'A+'],[7,'A'],[5,'B+'],[3,'B'],[1,'C+'],[-1,'C'],[-3,'D'],[-99,'F']];
function potGrade(p){const v=potOf(p);return GRADES.find(g=>v>=g[0])[1]}
function potColor(g){return /^A/.test(g)?'#16a34a':/^B/.test(g)?'#2563eb':/^C/.test(g)?'#a16207':'#dc2626'}
function potChip(p){const g=potGrade(p);return `<span title="Potential: how fast he improves and how long he holds off aging" style="display:inline-block;font:800 11px Arial;color:#fff;background:${potColor(g)};border-radius:6px;padding:1px 5px;vertical-align:middle">POT ${g}</span>`}
function proj(p,n){const out=[p.ovr];let o=p.ovr,a=p.age;for(let i=1;i<=n;i++){a++;o=clamp(o+expDelta(p,a),20,99);out.push(o)}return out}
function phase(p){const [a,b0]=AGE[posOf(p)],b=b0+Math.floor(Math.max(0,potOf(p))/4);return p.age<a?'rising':p.age<=b?'prime':'declining'}
function peakTxt(p){const [a,b]=AGE[posOf(p)],ex=Math.floor(Math.max(0,potOf(p))/4);return `${POSN[posOf(p)]||'player'}s usually peak from ${a} to ${b}${ex?`; his potential should keep him there until about ${b+ex}`:''}`}

/* ---------- team needs ---------- */
function topAvg(arr,n){const s=arr.slice().sort((a,b)=>b-a).slice(0,n);return s.length?s.reduce((x,y)=>x+y,0)/s.length:35}
function sideRatings(L,tid){const P=LG().teamPlayers(L,tid),R=L.set.rosterSize,isD=LG().isD,isK=LG().isK,sep=!!L.set.sepD,split=!!L.set.defense&&!sep;
  const off=sep?topAvg(P.filter(p=>!isD(p)&&!isK(p)).map(p=>p.ovr),R):split?topAvg(P.filter(p=>!isK(p)).map(p=>p.off!=null?p.off:p.ovr),R):topAvg(P.filter(p=>!isK(p)).map(p=>p.ovr),R);
  const def=sep?topAvg(P.filter(isD).map(p=>p.ovr),R):split?topAvg(P.filter(p=>!isK(p)).map(p=>p.def!=null?p.def:p.ovr),R):null;return{off,def}}
function posCounts(L){const R=L.set.rosterSize,f=(LG().DEFPOS[R]||LG().DEFPOS[5]),c={};f.forEach(p=>c[p]=(c[p]||0)+1);if(L.set.sepD){const d=(LG().DEFD[R]||LG().DEFD[5]);Object.assign(c,d)}return c}
let _lg=null;
function league(L){if(_lg&&_lg.L===L&&_lg.k===L.season+'_'+L.week+'_'+L.tx.length)return _lg;const cnt=posCounts(L),pos={},sides=L.teams.map(t=>sideRatings(L,t.id));
  Object.keys(cnt).forEach(ps=>{pos[ps]=topAvg(L.teams.map(t=>topAvg(LG().teamPlayers(L,t.id).filter(p=>p.pos===ps).map(p=>p.ovr),cnt[ps])),L.teams.length)});
  _lg={L,k:L.season+'_'+L.week+'_'+L.tx.length,cnt,pos,off:topAvg(sides.map(s=>s.off),99),def:sides[0].def==null?null:topAvg(sides.map(s=>s.def),99)};return _lg}
function needs(L,tid){const G=league(L),S=sideRatings(L,tid),P=LG().teamPlayers(L,tid),pos={};
  Object.keys(G.cnt).forEach(ps=>{const mine=P.filter(p=>p.pos===ps).map(p=>p.ovr);pos[ps]=mine.length<G.cnt[ps]?1:clamp((G.pos[ps]-topAvg(mine,G.cnt[ps]))/8+0.25,0,1)});
  const offNeed=clamp((G.off-S.off)/6+0.3,0,1),defNeed=S.def==null?0:clamp((G.def-S.def)/6+0.3,0,1);
  const top=Object.keys(pos).filter(k=>pos[k]>=0.55).sort((a,b)=>pos[b]-pos[a]).slice(0,3);
  return{off:S.off,def:S.def,offNeed,defNeed,pos,top,side:S.def==null?'off':offNeed>defNeed+0.15?'off':defNeed>offNeed+0.15?'def':'both'}}
function needMult(L,p,N){if(!N||LG().isK(p))return 1;const sep=!!L.set.sepD,split=!!L.set.defense&&!sep;
  const side=sep?(LG().isD(p)?'def':'off'):split?(p.def!=null&&p.def>p.off+3?'def':p.off!=null&&p.off>p.def+3?'off':'both'):'off';
  const sn=side==='def'?N.defNeed:side==='off'?N.offNeed:Math.max(N.offNeed,N.defNeed)*0.8,pn=N.pos[p.pos]!=null?N.pos[p.pos]:0.3;return 0.86+0.22*sn+0.24*pn}

/* ---------- what a player is worth to a team ---------- */
const sv=o=>{const x=Math.max(0,o-38);return x*x/12};
function value(L,p,tid,N){const T=L.teams[tid],mode=T&&T.mode,hasC=!!(L.set.salary&&p.contract),yrs=hasC?Math.max(1,p.contract.left):(p.age>=31?2:3),H=Math.min(5,yrs),pr=proj(p,H);
  const now=mode==='contend'?1.2:mode==='rebuild'?0.75:1,fut=mode==='rebuild'?1.15:mode==='contend'?0.85:1;let v=0;
  for(let k=0;k<H;k++){let s=sv(pr[k])*Math.pow(0.86,k)*(k===0?now:fut);
    if(hasC){const c=p.contract,sal=(c.sched&&c.sched[c.yrs-c.left+k])||c.sal,fair=LG().ask(L,Object.assign({},p,{ovr:pr[k],age:p.age+k})),sur=clamp((fair-sal)/Math.max(fair,1),-1.2,0.8);s*=clamp(1+0.55*sur,0.35,1.45)}
    v+=s}
  if(p.age<=25)v*=1+potOf(p)*(hasC?0.025:0.04);if(mode==='rebuild'&&p.age>=30)v*=0.8;
  v*=POSV[posOf(p)]||1;if(N)v*=needMult(L,p,N);return Math.max(0.3,v)}
const pickVal=(L,k,tid)=>{const m=L.teams[tid]&&L.teams[tid].mode;return LG().pickValue(L,k)*0.06*(m==='rebuild'?1.4:m==='contend'?0.8:1)};
/* a team's whole roster: starters count fully, bench a third, past the limit nothing; short rosters get free agents */
function teamValue(L,tid,ids,N){const P=ids.map(id=>L.players[id]).filter(Boolean),R=L.set.rosterSize,max=LG().rosterMax(L),sep=!!L.set.sepD,isD=LG().isD,isK=LG().isK;
  const vals=P.map(p=>({p,v:value(L,p,tid,N)})).sort((a,b)=>b.v-a.v),repl=sv((LG().LEVELS[L.level].mean||60)-10)*0.9;let tot=0,used=0,startO=0,startD=0,k=0;
  for(const x of vals){if(used>=max)break;used++;const d=sep&&isD(x.p),isk=isK(x.p);let w;if(isk){w=k++?0.1:1}else if(d){w=startD<R?1:0.33;startD++}else{w=startO<R?1:0.33;startO++}tot+=x.v*w}
  const shortO=Math.max(0,R-startO),shortD=sep?Math.max(0,R-startD):0;tot+=(shortO+shortD)*repl;return tot}

/* ---------- judging a deal ---------- */
function rosterAfter(L,tid,give,get){return L.teams[tid].roster.filter(id=>!give.includes(id)).concat(get)}
function capInfo(L,tid,give,get,sign,cut){if(!(L.set.salary&&L.set.capOn))return null;const pay=ids=>ids.reduce((a,id)=>a+(L.players[id]&&L.players[id].contract?L.players[id].contract.sal:0),0);
  let cutSal=0;if(cut>0){const ids=rosterAfter(L,tid,give,get);cutSal=pay(ids.map(id=>({id,v:value(L,L.players[id],tid)})).sort((a,b)=>a.v-b.v).slice(0,cut).map(x=>x.id))}
  const minSal=LG().nice(LG().ask(L,{ovr:(LG().LEVELS[L.level].mean||60)-12,age:27,pos:'WR'}));return{after:LG().payroll(L,tid)-pay(give)+pay(get)+sign*minSal-cutSal,cap:LG().capOf(L,tid)}}
/* the other team's view: dv = how much their roster gains, with a small cushion they want for themselves */
function evaluate(L,ta,ga,tb,gb,pa,pb){pa=pa||[];pb=pb||[];const B=L.teams[tb],A=L.teams[ta],max=LG().rosterMax(L);
  const NB=needs(L,tb),NA=needs(L,ta),pk=id=>(L.picks||[]).find(x=>x.id===id);
  const beforeB=teamValue(L,tb,B.roster,NB),afterB=teamValue(L,tb,rosterAfter(L,tb,gb,ga),NB)+pa.reduce((s,id)=>s+(pk(id)?pickVal(L,pk(id),tb):0),0)-pb.reduce((s,id)=>s+(pk(id)?pickVal(L,pk(id),tb):0),0);
  const beforeA=teamValue(L,ta,A.roster,NA),afterA=teamValue(L,ta,rosterAfter(L,ta,ga,gb),NA)+pb.reduce((s,id)=>s+(pk(id)?pickVal(L,pk(id),ta):0),0)-pa.reduce((s,id)=>s+(pk(id)?pickVal(L,pk(id),ta):0),0);
  const moved=ga.concat(gb).reduce((s,id)=>s+value(L,L.players[id],tb,NB),0)+pa.concat(pb).reduce((s,id)=>s+(pk(id)?pickVal(L,pk(id),tb):0),0),cushion=Math.max(1,moved*0.04);
  const dB=afterB-beforeB,dA=afterA-beforeA,nA=A.roster.length-ga.length+gb.length,nB=B.roster.length-gb.length+ga.length;
  const signA=Math.max(0,A.roster.length-nA),cutA=Math.max(0,nA-max),signB=Math.max(0,B.roster.length-nB),cutB=Math.max(0,nB-max);
  const cA=L.set.trNoCap?null:capInfo(L,ta,ga,gb,signA,cutA),cB=L.set.trNoCap?null:capInfo(L,tb,gb,ga,signB,cutB);
  const capBad=(cA&&cA.after>cA.cap)?'you':(cB&&cB.after>cB.cap)?'them':null;
  const score=dB-cushion,ratio=clamp(0.5+score/Math.max(4,moved)*1.6,0,1);
  let ok=score>=0,why='';
  if(ga.length>8||gb.length>8){ok=false;why='Max 8 players per side.'}
  else if(!ga.length&&!gb.length&&!pa.length&&!pb.length){ok=false;why='Add some players.'}
  else if(capBad){ok=false;why=capBad==='you'?'That trade puts you over the salary cap.':`That trade puts the ${LG().tname(B)} over the salary cap.`}
  else if(LG().hum(B)){ok=true;why='Both teams are yours, so the trade goes through.'}
  else if(L.set.trForce){ok=true;why='Force trades is on, so they accept.'}
  else if(ok)why=`The ${LG().tname(B)} accept the trade.`;
  else{const gap=-score;why=gap>moved*0.5?`The ${LG().tname(B)} laugh it off. Not even close.`:gap>moved*0.15?`The ${LG().tname(B)} turn it down. They want a lot more.`:`The ${LG().tname(B)} say it's close. Add a little more.`;
    const ask=NB.top.length?` They need help at ${NB.top.map(x=>POSN[x]||x).join(', ')}.`:NB.side==='def'?' They need defense.':NB.side==='off'?' They need offense.':'';why+=ask}
  return{ok,why,capBad,dB,dA,ratio,score,moved,signA,cutA,signB,cutB,cA,cB,NA,NB}}
/* add your own players (least valuable first) until they'd say yes */
function sweeten(L,ta,ga,tb,gb,pa,pb){ga=ga.slice();const pool=LG().teamPlayers(L,ta).filter(p=>!ga.includes(p.id)).map(p=>({p,v:value(L,p,ta)})).sort((a,b)=>a.v-b.v);
  for(let n=0;n<40&&ga.length<8;n++){const r=evaluate(L,ta,ga,tb,gb,pa,pb);if(r.ok||r.capBad)return{ga,r};let best=null;
    for(const x of pool){if(ga.includes(x.p.id))continue;const r2=evaluate(L,ta,ga.concat([x.p.id]),tb,gb,pa,pb);if(r2.capBad)continue;if(r2.ok){best=x;break}if(!best||r2.score>best.s)best=Object.assign({},x,{s:r2.score})}
    if(!best)break;ga.push(best.p.id);const r3=evaluate(L,ta,ga,tb,gb,pa,pb);if(r3.ok)return{ga,r:r3}}
  return{ga,r:evaluate(L,ta,ga,tb,gb,pa,pb)}}

/* ---------- making it happen ---------- */
function signFA(L,tid,p,why){const sal=L.set.salary?LG().nice(LG().ask(L,p)):0;if(L.set.salary)p.contract=LG().mkContract(L,p,sal,1);LG().addToTeam(L,p,tid,why||`Signed by the ${LG().tname(L.teams[tid])} after a trade`);LG().fixDepth(L,tid)}
function release(L,p,why){const tid=p.team;LG().removeFromTeam(L,p);p.contract=null;LG().txp(L,p,why||'Released after a trade');if(tid!=null)LG().fixDepth(L,tid)}
function bestFAs(L,tid,n){const N=needs(L,tid);return LG().freeAgents(L).map(p=>({p,v:value(L,p,tid,N)})).sort((a,b)=>b.v-a.v).slice(0,n).map(x=>x.p)}
function autoFix(L,tid,target){const T=L.teams[tid],max=LG().rosterMax(L);
  while(T.roster.length>max){const worst=LG().teamPlayers(L,tid).map(p=>({p,v:value(L,p,tid)})).sort((a,b)=>a.v-b.v)[0];if(!worst)break;release(L,worst.p)}
  let guard=0;while(T.roster.length<Math.min(target,max)&&guard++<12){const p=bestFAs(L,tid,1)[0];if(!p)break;signFA(L,tid,p)}}
function execute(L,ta,ga,tb,gb,pa,pb){const A=L.teams[ta],B=L.teams[tb],nA0=A.roster.length,nB0=B.roster.length;
  LG().doTrade(L,ta,ga,tb,gb,pa||[],pb||[]);
  if(!LG().hum(B))autoFix(L,tb,nB0);const max=LG().rosterMax(L);
  const fix={tid:ta,sign:Math.max(0,nA0-A.roster.length),cut:Math.max(0,A.roster.length-max)};
  if(!LG().hum(A)){autoFix(L,ta,nA0);fix.sign=0;fix.cut=0}
  if(LG().hum(B)&&LG().hum(A)&&B.roster.length<nB0)autoFix(L,tb,nB0);
  return fix}

/* ---------- career arc (for the player card) ---------- */
function arcHTML(L,p){if(!p||LG().isK(p)&&!p.ovr)return '';const past=(p.progH||[]).slice(-6).map(g=>[g.s,g.to]),fut=proj(p,6).slice(1).map((o,i)=>[L.season+i+1,o]),pts=past.concat([[L.season,p.ovr]]).concat(fut);
  if(pts.length<3)return '';const w=300,h=80,pad=6,ys=pts.map(q=>q[1]),mn=Math.min(...ys)-2,mx=Math.max(...ys)+2,X=i=>pad+i/(pts.length-1)*(w-2*pad),Y=v=>pad+(mx-v)/(mx-mn||1)*(h-2*pad),nowI=past.length;
  const line=a=>a.map(([i,v])=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const pastL=line(pts.slice(0,nowI+1).map((q,i)=>[i,q[1]])),futL=line(pts.slice(nowI).map((q,i)=>[i+nowI,q[1]]));
  const ph=phase(p),col=ph==='rising'?'#16a34a':ph==='prime'?'#2563eb':'#dc2626',d=LG().dsp?(v=>LG().dsp(L,v)):(v=>Math.round(v));
  return `<div style="margin:8px 0 4px"><p class="sm" style="margin:0 0 4px">${potChip(p)} <b>Career arc:</b> <span style="color:${col};font-weight:800">${ph==='rising'?'Still improving':ph==='prime'?'In his prime':'Declining'}</span> <span class="mute">· ${peakTxt(p)}</span></p>
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:420px;height:auto;display:block;background:var(--card,#fff);border:1px solid var(--line,#e2e8f0);border-radius:8px"><polyline points="${pastL}" fill="none" stroke="#475569" stroke-width="2"/><polyline points="${futL}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${X(nowI)}" cy="${Y(p.ovr)}" r="3.5" fill="${col}"/>
    <text x="${pad}" y="${h-3}" font-size="9" fill="#64748b">${pts[0][0]}</text><text x="${w-pad}" y="${h-3}" font-size="9" fill="#64748b" text-anchor="end">${pts[pts.length-1][0]} (proj. ${d(pts[pts.length-1][1])})</text></svg></div>`}

PF.TR={potGrade,potChip,potOf,AGE,POSN,expDelta,proj,phase,peakTxt,needs,value,teamValue,evaluate,sweeten,execute,autoFix,bestFAs,signFA,release,arcHTML};
})();
