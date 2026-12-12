/* Tournament mode: 2 to 512 teams in a single-elimination bracket. Every matchup is a series (best of 1 up to best
   of 21). Top seeds get byes when the field isn't a power of two. Built on a regular league so rosters, the game
   engine and stats all work the same; the bracket lives in L.tourney. With players off, rosters still exist under the
   hood but the screens only show teams and team overalls. */
(function(){
const PF=window.PF,LG=PF.L;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const MAXT=512,SERIES=[1,3,5,7,9,11,13,15,17,19,21];

/* Team overall: the average displayed overall of the starters. */
function starters(L,tid){const t=L.teams[tid],ids=(t.slots||[]).concat(t.dslots||[]).filter(Boolean);const ps=ids.map(id=>L.players[id]).filter(Boolean);return ps.length?ps:LG.teamPlayers(L,tid)}
function teamOvr(L,tid){const ps=starters(L,tid);return ps.length?Math.round(ps.reduce((a,p)=>a+LG.dsp(L,p.ovr),0)/ps.length):0}
/* Move every player on the team up or down until the team overall matches. Keeps the gaps between players. */
function setTeamOvr(L,tid,target){target=clamp(Math.round(+target||0),1,99);
  for(let k=0;k<8;k++){const cur=teamOvr(L,tid),d=target-cur;if(!d)break;
    LG.teamPlayers(L,tid).forEach(p=>{p.ovr=clamp(p.ovr+d,1,99);if(p.off!=null){p.off=clamp(p.off+d,1,99);p.def=clamp(p.def+d,1,99)}});LG.autoDepth(L,tid)}
  /* fine-tune: nudge one starter at a time until the average lands exactly (school scales move in uneven steps) */
  for(let k=0;k<60;k++){const ps=starters(L,tid),d=target-teamOvr(L,tid);if(!d)break;const p=ps[k%ps.length],s=Math.sign(d);
    if(s>0?p.ovr>=99:p.ovr<=1)continue;p.ovr=clamp(p.ovr+s,1,99);if(p.off!=null){p.off=clamp(p.off+s,1,99);p.def=clamp(p.def+s,1,99)}}
  return teamOvr(L,tid)}

/* Bracket order so the 1 and 2 seeds can only meet in the final. */
function bracketOrder(P){let o=[1];while(o.length<P){const n=o.length*2+1;o=o.flatMap(s=>[s,n-s])}return o}
const need=T=>Math.ceil(T.series/2);
function roundName(T,r){const left=T.size>>r;return left===2?'Final':left===4?'Semifinals':left===8?'Quarterfinals':`Round of ${left}`}

function create(o){
  const n=clamp(o.teams.length,2,MAXT);
  const L=LG.newLeague({level:o.level||'pro',name:o.name,teams:o.teams.slice(0,n).map((t,i)=>({city:t.city,nick:t.nick,ctrl:!!t.ctrl,color:t.color})),games:1,playoffs:0,confs:1,divs:1,
    rosterSize:o.rosterSize||5,bench:o.bench??2,salary:false,capOn:false,sepK:!!o.sepK,sepD:!!o.sepD,defense:!!o.defense,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty});
  L.schedule=[];L.set.firstDown=o.firstDown||'on';L.set.onside=o.onside||'on';L.set.owner=false;
  L.teams.forEach((t,i)=>{const want=o.teams[i]&&o.teams[i].ovr;if(want)setTeamOvr(L,t.id,want);t.sim=false});
  const ids=L.teams.map(t=>t.id);
  const order=o.seeding==='random'?ids.sort(()=>Math.random()-0.5):o.seeding==='list'?ids:ids.sort((a,b)=>teamOvr(L,b)-teamOvr(L,a));
  let P=2;while(P<n)P*=2;
  const T={series:SERIES.includes(+o.series)?+o.series:1,players:o.players!==false,size:P,seeds:order,rounds:[],champ:null,runner:null,gid:0};
  const bo=bracketOrder(P),m=[];
  for(let i=0;i<P;i+=2){const sa=bo[i],sb=bo[i+1],a=order[sa-1]??null,b=order[sb-1]??null;m.push(mk(a,b,sa,sb))}
  T.rounds.push(m);L.tourney=T;L.phase='playoffs';L.name=o.name||`${n}-team tournament`;
  L.teams.forEach(t=>{LG.rec(L,t.id).seed=order.indexOf(t.id)+1});
  settleByes(L);
  LG.log(L,[],`${L.name} starts: ${n} teams, ${T.series===1?'one game per round':'best of '+T.series+' series'}.`);
  return L;
}
function mk(a,b,sa,sb){if(a==null&&b!=null)return{a:b,b:null,sa:sb,sb:sa,w:[0,0],games:[],win:null};return{a,b,sa,sb,w:[0,0],games:[],win:null}}
/* byes: a team with no opponent moves on right away */
function settleByes(L){const T=L.tourney,r=T.rounds[T.rounds.length-1];r.forEach(x=>{if(x.win==null&&(x.b==null||x.a==null))x.win=x.a??x.b});advance(L)}
const cur=L=>L.tourney.rounds[L.tourney.rounds.length-1];
/* The next game of every unfinished series in this round (made on demand). */
function pending(L){const T=L.tourney;if(T.champ!=null)return[];const out=[];
  cur(L).forEach((x,mi)=>{if(x.win!=null)return;let g=x.games.find(q=>!q.r);if(!g){const k=x.games.length,home=k%2===0?x.a:x.b;
      g={id:'t'+(T.gid++),h:home,a:home===x.a?x.b:x.a,lbl:`${roundName(T,T.rounds.length-1)}${T.series>1?` · Game ${k+1}`:''}`,m:mi,rd:T.rounds.length-1};x.games.push(g)}out.push(g)});return out}
function matchOf(L,g){return L.tourney.rounds[g.rd][g.m]}
function record(L,g){const T=L.tourney,x=matchOf(L,g);if(!g.r||x.win!=null)return;const s=g.r.s,hw=s[0]>s[1],aw=s[1]>s[0];if(!hw&&!aw)return; // a tie doesn't count; they play it again
  const wt=hw?g.h:g.a;x.w[wt===x.a?0:1]++;if(x.w[0]>=need(T))x.win=x.a;else if(x.w[1]>=need(T))x.win=x.b;
  if(x.win!=null){const lo=x.win===x.a?x.b:x.a;LG.log(L,[],`${LG.tname(L.teams[x.win])} beat the ${LG.tname(L.teams[lo])}${T.series>1?` ${Math.max(...x.w)}-${Math.min(...x.w)}`:` ${Math.max(...s)}-${Math.min(...s)}`} in the ${roundName(T,g.rd).toLowerCase()}.`)}
  advance(L)}
function advance(L){const T=L.tourney,r=cur(L);if(r.some(x=>x.win==null))return;
  if(r.length===1){const x=r[0];T.champ=x.win;T.runner=x.win===x.a?x.b:x.a;L.phase='done';LG.rec(L,T.champ).result='Champion';if(T.runner!=null)LG.rec(L,T.runner).result='Runner-up';
    LG.teamPlayers(L,T.champ).forEach(p=>(p.honors=p.honors||[]).push(`${L.season} ${L.name} champion`));L.hist.push({season:L.season,champ:T.champ,runner:T.runner});
    LG.log(L,[],`${LG.tname(L.teams[T.champ])} win the ${L.name}!`);finalAwards(L);return}
  const next=[];for(let i=0;i<r.length;i+=2){const A=r[i],B=r[i+1],a=A.win,b=B.win,sa=a===A.a?A.sa:A.sb,sb=b===B.a?B.sa:B.sb;next.push(sa<=sb?{a,b,sa,sb,w:[0,0],games:[],win:null}:{a:b,b:a,sa:sb,sb:sa,w:[0,0],games:[],win:null})}
  r.forEach(x=>{const lo=x.win===x.a?x.b:x.a;if(lo!=null)LG.rec(L,lo).result=`Lost in the ${roundName(T,T.rounds.length-1).toLowerCase()}`});
  T.rounds.push(next)}
/* how far a team has gone: share of the rounds it has won (the champion gets 1) */
function tPct(L,tid){const T=L.tourney,R=Math.log2(T.size);let w=0;T.rounds.forEach(r=>r.forEach(x=>{if(x.win===tid&&x.b!=null&&x.a!=null)w++}));return R?Math.min(1,w/R):0}
/* totals are scaled by the square root of games played, so teams that play more games (deep runs, long series)
   don't sweep every award just by playing more */
function race(L,n){return LG.awardRace(L,{key:'post',n:n||3,noRookie:true,norm:true,suffix:'of the Tournament',teamPct:p=>{const s=p.s[L.season],t=s?s.tm.slice(-1)[0]:p.team;return t!=null?tPct(L,t):0}})}
/* All-Tournament team: the best at each spot by tournament stats */
function allTeam(L){const S0=p=>p.s[L.season]&&p.s[L.season].post,cand=Object.values(L.players).filter(p=>S0(p)&&S0(p).gp),out=[];
  const S=p=>{const x=S0(p),r=Math.sqrt(x.gp),o={};Object.keys(x).forEach(k=>o[k]=typeof x[k]==='number'?x[k]/r:x[k]);return o};
  const need={QB:1,RB:1,TE:1,WR:2};Object.entries(need).forEach(([pos,k])=>cand.filter(p=>p.pos===pos).sort((a,b)=>LG.fpts(S(b),pos)-LG.fpts(S(a),pos)).slice(0,k).forEach(p=>out.push(p.id)));
  if(L.set.sepD)cand.filter(p=>['DE','LB','S','CB'].includes(p.pos)).sort((a,b)=>LG.dsc(S(b),b)-LG.dsc(S(a),a)).slice(0,3).forEach(p=>out.push(p.id));
  const k=cand.filter(p=>(L.set.sepK?p.pos==='K':true)&&(S(p).fga||S(p).xpa)).sort((a,b)=>LG.kpts(S(b))-LG.kpts(S(a)))[0];if(k&&!out.includes(k.id))out.push(k.id);return out}
function finalAwards(L){const T=L.tourney;if(!T.players)return;const r=race(L,1),aw={};r.forEach(a=>{if(a.list[0])aw[a.k]={id:a.list[0].id,n:a.n,line:a.list[0].line}});aw.team=allTeam(L);T.awards=aw;
  const hon=(id,txt)=>{const p=L.players[id];if(p)(p.honors=p.honors||[]).push(`${L.season} ${L.name} ${txt}`)};
  Object.values(aw).forEach(a=>{if(a&&a.id)hon(a.id,a.n==='MVP'?'MVP':a.n)});aw.team.forEach(id=>hon(id,'All-Tournament team'));
  if(aw.mvp)LG.log(L,[aw.mvp.id],`${L.players[aw.mvp.id].name} is the ${L.name} MVP.`)}
function simOne(L,g){const res=LG.simGame(L,g.h,g.a,true);LG.applyResult(L,g,res);record(L,g)}
const mine=(L,g)=>!!(L.teams[g.h].ctrl||L.teams[g.a].ctrl);
/* sim everything that's ready: skip=true sims your games too */
function simGames(L,skip){let n=0;pending(L).forEach(g=>{if(!skip&&mine(L,g))return;simOne(L,g);n++});return n}
/* finish the round (every series in it), your games included only if skip */
function simRound(L,skip){const r0=L.tourney.rounds.length;let g=0;while(L.tourney.champ==null&&L.tourney.rounds.length===r0&&g++<200){const n=simGames(L,skip);if(!n)break}}
function simAll(L){let g=0;while(L.tourney.champ==null&&g++<5000){if(!simGames(L,true))break}}
PF.T={race,tPct,allTeam,MAXT,SERIES,create,teamOvr,setTeamOvr,pending,record,simOne,simGames,simRound,simAll,roundName,need,matchOf,mine};
})();
