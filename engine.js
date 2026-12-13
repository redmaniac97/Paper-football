/* Paper Football: on-field game engine.
   PF.Game.start(cfg) plays one game. cfg = {
     mode:'classic'|'exhibition'|'franchise', teams:[t0,t1] (t = {name,abbr,color,players:[{id,name,pos,ovr}],kicker}),
     human:[bool,bool], fmt:'halves'|'quarters', perMin, maxDowns, backdrop, falloff, playoff, title,
     onEnd(result), onQuit() }
   result = {score:[a,b], box:{pid:{...}}, ot:bool} */
(function(){
const PF=window.PF=window.PF||{};
const $=id=>document.getElementById(id);
const ORD=['1st','2nd','3rd','4th'],GOLD='#f5cf1d';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15;
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const esc=PF.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Field coverage is proportional: each player's zone is (overall / 99) of an equal share of the
   field, then the QB's overall scales every zone the same way (QB 99 = full size, QB 50 = about half). */
PF.coverage=P=>{const n=P.length;if(!n)return{cov:0,q:0,total:0};const ov=p=>Math.max(0,Math.min(99,+(p.off??p.ovr)||0)),s=P.reduce((a,p)=>a+ov(p),0),qb=P.find(p=>p.pos==='QB'),q=qb?ov(qb)/99:0.5,cov=s/(99*n);return{cov,q,total:cov*q,qbOvr:qb?Math.round(ov(qb)):null}};
/* Computer skill: multiplies how far off its flicks and kicks land (1 = medium). */
PF.DIFFS=[['beginner','Beginner',3.2],['easy','Easy',2],['medium','Medium',1],['hard','Hard',0.6],['veryhard','Very hard',0.38],['impossible','Impossible',0.15]];
PF.BACKDROPS={
  kitchen:{label:'Kitchen',top:['#d9a66b','#c88f55'],grain:'rgba(110,60,20,.16)',edge:'#8a5a2c',floor:'tile'},
  cafeteria:{label:'Cafeteria',top:['#c9d3d8','#b9c5cb'],grain:null,speck:'rgba(80,95,105,.25)',edge:'#7d8d96',floor:'lino'},
  cubicle:{label:'Cubicle',top:['#d8d6cf','#c9c6bd'],grain:null,speck:'rgba(90,90,80,.12)',edge:'#8b887d',floor:'carpet'},
  dorm:{label:'Dorm',top:['#7a5236','#674328'],grain:'rgba(30,15,5,.22)',edge:'#3f2817',floor:'rug'},
  classroom:{label:'Classroom',top:['#e6c48f','#d4ad72'],grain:'rgba(120,75,25,.14)',edge:'#8d6a3c',floor:'classtile'},
  library:{label:'Library',top:['#5a2e1c','#4a2416'],grain:'rgba(20,8,3,.25)',edge:'#2e160c',floor:'libcarpet'},
  diner:{label:'Diner',top:['#bfe6d8','#a9dccb'],grain:null,speck:null,edge:'#c9ced3',floor:'checker'},
  bar:{label:'Bar',top:['#4a2c19','#36200f'],grain:'rgba(10,4,0,.3)',edge:'#1f1208',floor:'planks'}
};

let cfg=null,cv,ctx,wrap,bound=false;
let W=0,H=0,T=null,U=10,WH=0,cam=0,zoom=1,S=40,R=23,A=900,VMAX=1000,VMAX0=850,MAXDRAG=150,EZ=10,END=110,classic=false;
let aggr=[0.5,0.5],df=1,dead=false,pc=0,pcMax=25,pcPrev='',period=1,clock=180,expired=false,ot=false,otPoss=[false,false],paused=false,live=false,tos=[3,3],clockStopped=false,penStop=false;
let aimHold=0,milk=0,state='idle',team=0,down=1,phase=1,play='normal',score=[0,0],box={};
/* replay and challenge: rec = frames of the play in the air, lastPlay = the last snap (frames, a snapshot of the game
   just before the call, what was called), chal = challenges left per team, chWin = seconds left to throw the flag,
   replay = a replay being shown, strictCall = re-spotting the ball with no benefit of the doubt (a review) */
let rec=[],lastPlay=null,chal=[2,2],chWin=0,replay=null,strictCall=false,review=null;
let ball=null,los=null,drag=null,toast=null,kick=null,queue=[],fall=0,aimPreview=null,last=0,raf=0,result=null;

/* Coordinators only control part of the game: 'kick' = special teams (kickoffs, punts, field goals, extra points),
   'off' = offense (every snap, but not the kicks), 'watch' = defense (the computer runs the offense; you watch and can
   call defensive timeouts). 'full' or nothing = the whole game. */
const modeOf=t=>(cfg.humanMode||[])[t]||'full',inKick=()=>state==='kick'||state==='kickfly';
const humanNow=t=>{if(!cfg.human[t])return false;const m=modeOf(t);return m==='full'||(m==='kick'?inKick():m==='off'?!inKick():false)};
const isCPU=()=>!humanNow(team);
const name=t=>cfg.teams[t].abbr||cfg.teams[t].name;
const TC=t=>cfg.teams[t].color;
const later=(fn,ms)=>queue.push({t:ms/1000,fn});
const ydOf=y=>END-(y-T.y0)/U, yOf=yd=>T.y0+(END-yd)*U;
/* "Any sliver" rules: a ball touching a painted line counts as on it. SL = the sideline paint inside the field,
   LN = half the width of the painted target lines plus the ball's outline, both in pixels. */
const SL=1.5,LN=2,lt=()=>LN/U,ONS=45;
const spotName=yd=>{const r=Math.round(yd);return r<50?'own '+Math.max(1,r):r>50?'opp '+Math.max(1,100-r):'50'};
const nPeriods=()=>cfg.fmt==='halves'?2:4, halfAt=()=>cfg.fmt==='halves'?1:2;
const lastDown=()=>down>=cfg.maxDowns,dn=()=>ORD[Math.min(down,cfg.maxDowns)+3-cfg.maxDowns];
const INT=()=>classic?'Turnover!':'INTERCEPTED!';
const players=t=>classic?[]:cfg.teams[t].players;

/* Zones. Every player's zone is proportional to his rating (offense rating in defense mode) and
   scaled by the QB: that total is the offense number O (all 80s with an 80 QB = 64% of the field).
   In defense mode the defense number D is the other team's average defense rating (all 80s = 80%).
   O is pitted against D: offense keeps O x O / ((O + D) / 2) of the field, capped at 98%. When O and D
   are equal nothing changes; a better defense shrinks every zone by the same factor, so zones stay
   in proportion and only the defenders' area in the middle changes. Players split evenly left and
   right; with an odd number of players the QB's zone is cut in half, one half on each side. */
const defenders=t=>classic?[]:(cfg.teams[t].defense&&cfg.teams[t].defense.length?cfg.teams[t].defense:cfg.teams[t].players);
const defOn=()=>!classic&&(!!cfg.defense||!!(cfg.teams[0].defense&&cfg.teams[0].defense.length));
const defAvg=t=>{const O=defenders(t);return O.length?O.reduce((a,p)=>a+(p.def??p.ovr),0)/O.length:60};
const rOff=p=>Math.max(0,Math.min(99,defOn()?(p.off??p.ovr):p.ovr));
function lanes(t){
  const P=players(t),n=P.length;if(!n)return{L:[],dead:[W/2,W/2]};
  const c=PF.coverage(P);let ws=P.map(p=>T.w/n*rOff(p)/99*c.q);
  if(defOn()){const O=ws.reduce((a,b)=>a+b,0)/T.w,D=defAvg(1-t)/99,f=O>0?Math.min(O/((O+D)/2),0.98/O):0;ws=ws.map(w=>w*f)}
  /* cfg.zoneCover fixes how much of the field the offense covers (same for both teams), so the defenders' strip is the same size either way */
  if(cfg.zoneCover){const s=ws.reduce((a,b)=>a+b,0);if(s>0)ws=ws.map(w=>w*cfg.zoneCover*T.w/s)}
  /* coaching: the defenders' strip gets wider or narrower (cfg.coachDZ[t] for team t on offense) */
  if(cfg.coachDZ&&cfg.coachDZ[t]&&cfg.coachDZ[t]!==1){const s=ws.reduce((a,b)=>a+b,0),dead=T.w-s,ns=Math.min(T.w*0.98,Math.max(T.w*0.2,T.w-dead*cfg.coachDZ[t]));if(s>0)ws=ws.map(w=>w*ns/s)}
  /* The defenders' strip always sits dead center, and every player keeps exactly his own zone width (from his rating).
     To make both sides add up to the same width, players are spread across the two sides as evenly as possible and one
     player (the QB if that works, otherwise whoever fits) is split into two zones, one on each side of the strip; his
     two pieces add up to his full width. If no split can balance it exactly (rare), the sides are scaled to match. */
  const qi=P.findIndex(p=>p.pos==='QB'),idx=P.map((p,i)=>i),cx=T.x0+T.w/2,S=ws.reduce((a,b)=>a+b,0),half=S/2;
  const tryWith=si=>{const others=idx.filter(i=>i!==si).sort((a,b)=>ws[b]-ws[a]),lft=[],rgt=[];let ls=0,rs=0;
    others.forEach(i=>{if(ls<=rs){lft.push(i);ls+=ws[i]}else{rgt.push(i);rs+=ws[i]}});if(si<0)return Math.abs(ls-rs)<1e-6?{lft,rgt,a:0,si}:null;
    const a=(rs-ls+ws[si])/2;return a>=-1e-6&&a<=ws[si]+1e-6?{lft,rgt,a:clamp(a,0,ws[si]),si}:null};
  let plan=(qi>=0?tryWith(qi):null);if(!plan){const cand=idx.filter(i=>i!==qi).sort((a,b)=>ws[b]-ws[a]);for(const c of cand){plan=tryWith(c);if(plan)break}}
  const ord=arr=>arr.slice().sort((a,b)=>a-b);
  let Lz=[],R=[],x=T.x0,rx=T.x1;
  if(plan){const lft=ord(plan.lft),rgt=ord(plan.rgt),si=plan.si;
    lft.forEach(i=>{Lz.push([x,x+ws[i],i]);x+=ws[i]});if(si>=0&&plan.a>1e-6){Lz.push([x,x+plan.a,si]);x+=plan.a}
    rgt.slice().reverse().forEach(i=>{R.unshift([rx-ws[i],rx,i]);rx-=ws[i]});if(si>=0&&ws[si]-plan.a>1e-6){R.unshift([rx-(ws[si]-plan.a),rx,si]);rx-=ws[si]-plan.a}}
  else{const rest=idx.filter(i=>i!==qi),k=Math.floor(rest.length/2),left=rest.slice(0,k).concat(qi>=0?[qi]:[]),right=rest.slice(k);const ls=left.reduce((s,i)=>s+ws[i],0)||1,rs=right.reduce((s,i)=>s+ws[i],0)||1;
    left.forEach(i=>{const w=ws[i]*half/ls;Lz.push([x,x+w,i]);x+=w});right.slice().reverse().forEach(i=>{const w=ws[i]*half/rs;R.unshift([rx-w,rx,i]);rx-=w})}
  const le=x;
  /* every RB gets two lanes: run on the inside (next to the QB), catch on the outside */
  const out=[];Lz.forEach(l=>{if(P[l[2]].pos==='RB'){const m=(l[0]+l[1])/2;out.push([l[0],m,l[2],'rec'],[m,l[1],l[2],'run'])}else out.push(l)});
  R.forEach(l=>{if(P[l[2]].pos==='RB'){const m=(l[0]+l[1])/2;out.push([l[0],m,l[2],'run'],[m,l[1],l[2],'rec'])}else out.push(l)});
  return{L:out,dead:[le,rx]};
}
function laneOf(x){if(classic)return -2;const L=lanes(team).L;for(const l of L)if(x>=l[0]&&x<=l[1])return l[2];return -1}
/* Who gets credit: whoever's zone holds the most of the ball. On a touchdown only the part of the ball past the goal
   line counts (if just the tip breaks the plane, the zone the tip is in gets it). Works on the ball's real triangle:
   clip it to the end zone, then measure how much of it falls in each player's lanes (an RB's two lanes add up). */
function clipPoly(P,inside,cut){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=inside(a),ib=inside(b);
  if(ia)out.push(a);if(ia!==ib)out.push(cut(a,b))}return out}
function polyArea(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2}
function ballLane(goal){if(classic)return -2;let P=verts(ball).map(v=>[v[0],ydOf(v[1])]);
  if(goal!=null){const cl=g=>clipPoly(P,q=>q[1]>=g,(a,b)=>{const t=(g-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,g]});
    let Q=cl(goal);if(polyArea(Q)<1e-6){const tip=P.reduce((m,q)=>q[1]>m[1]?q:m);return laneOf(tip[0])}P=Q}
  const tot={};lanes(team).L.forEach(l=>{const xs=(lo,hi)=>q=>q[0]>=lo&&q[0]<=hi;
    let Q=clipPoly(P,q=>q[0]>=l[0],(a,b)=>{const t=(l[0]-a[0])/(b[0]-a[0]);return[l[0],a[1]+(b[1]-a[1])*t]});
    Q=clipPoly(Q,q=>q[0]<=l[1],(a,b)=>{const t=(l[1]-a[0])/(b[0]-a[0]);return[l[1],a[1]+(b[1]-a[1])*t]});
    if(Q.length>2)tot[l[2]]=(tot[l[2]]||0)+polyArea(Q)});
  let best=-1,bv=0;for(const k in tot)if(tot[k]>bv){bv=tot[k];best=+k}return best>=0?best:laneOf(ball.x)}
/* the lane (not the player) that holds most of the ball: an RB's catch half and run half count separately */
function ballKind(){if(classic)return null;const P=verts(ball).map(v=>[v[0],ydOf(v[1])]);let best=null,bv=-1;
  lanes(team).L.forEach(l=>{let Q=clipPoly(P,q=>q[0]>=l[0],(a,b)=>{const t=(l[0]-a[0])/(b[0]-a[0]);return[l[0],a[1]+(b[1]-a[1])*t]});Q=clipPoly(Q,q=>q[0]<=l[1],(a,b)=>{const t=(l[1]-a[0])/(b[0]-a[0]);return[l[1],a[1]+(b[1]-a[1])*t]});
    const ar=Q.length>2?polyArea(Q):0;if(ar>bv){bv=ar;best=l[3]||null}});return best}
function laneKind(x){if(classic)return null;const L=lanes(team).L;for(const l of L)if(x>=l[0]&&x<=l[1])return l[3]||null;return null}
/* Defenders' zones across the whole field: corners outside, then safeties, linebackers, and ends in the middle.
   Width follows each defender's rating. Stops and takeaways go to whoever's zone the ball is in. */
function defZones(){const D=defenders(1-team);if(!D.length)return[];const rank={CB:0,S:1,LB:2,DE:3},idx=D.map((p,i)=>i).sort((a,b)=>(rank[D[a].pos]??1.5)-(rank[D[b].pos]??1.5));
  const left=[],right=[];idx.forEach((i,k)=>(k%2?right:left).push(i));const order=left.concat(right.reverse()),wt=order.map(i=>Math.max(20,D[i].def??D[i].ovr)),tot=wt.reduce((a,b)=>a+b,0);
  let x=T.x0;return order.map((i,k)=>{const w=T.w*wt[k]/tot,z=[x,x+w,i];x+=w;return z})}
function defAt(x){const Z=defZones();if(!Z.length)return -1;x=clamp(x,T.x0+0.1,T.x1-0.1);const z=Z.find(z=>x>=z[0]&&x<=z[1]);return z?z[2]:Z[0][2]}
function rusherNear(x){const D=defenders(1-team),Z=defZones();let best=-1,bd=1e9;Z.forEach(z=>{const p=D[z[2]];if(p.pos!=='DE'&&p.pos!=='LB')return;const d=Math.abs((z[0]+z[1])/2-x);if(d<bd){bd=d;best=z[2]}});return best>=0?best:defAt(x)}

/* ---------- stats ---------- */
function line(pid){return box[pid]||(box[pid]={sk:0,pbu:0,stf:0,pa:0,pc:0,py:0,ptd:0,pint:0,ra:0,ry:0,rtd:0,rc:0,rcy:0,rctd:0,fga:0,fgm:0,flg:0,xpa:0,xpm:0,pn:0,pny:0,dint:0,fum:0,frec:0,f20a:0,f20m:0,f30a:0,f30m:0,f40a:0,f40m:0,f50a:0,f50m:0,ko:0,kotb:0,kost:0,pi20:0,ptb:0,pst:0})}
const fgB=y=>y<30?'f20':y<40?'f30':y<50?'f40':'f50';
const qbOf=t=>players(t).find(p=>p.pos==='QB');
const kickerOf=t=>{const P=cfg.teams[t].players;return P.find(p=>p.id===cfg.teams[t].kicker)||cfg.teams[t].kickerP||P[0]};
function credit(i,yds,td){
  if(classic||i<0)return;const p=players(team)[i];if(!p)return;yds=Math.round(yds);const b=line(p.id),kind=ball?laneKind(ball.x):null;
  if(p.pos==='QB'||(p.pos==='RB'&&kind!=='rec')){b.ra++;b.ry+=yds;if(td)b.rtd++}
  else{b.rc++;b.rcy+=yds;if(td)b.rctd++;const q=qbOf(team);if(q){const qb=line(q.id);qb.pa++;qb.pc++;qb.py+=yds;if(td)qb.ptd++}}
}
function creditInt(di){if(classic)return;const q=qbOf(team);if(q){const b=line(q.id);b.pa++;b.pint++}const d=di!=null&&di>=0&&defenders(1-team)[di];if(d)line(d.id).dint++}
function kstat(f){if(classic)return;const k=kickerOf(team);if(k)f(line(k.id))}

/* ---------- setup ---------- */
function bind(){
  if(bound)return;bound=true;
  cv=$('cv');ctx=cv.getContext('2d');wrap=$('gwrap');
  new ResizeObserver(()=>{if(cfg)resize()}).observe(wrap);
  cv.addEventListener('pointerdown',e=>{
    if(cut){endCut();return}
    if(!live||isCPU()||paused)return;const p=pt(e);
    if(state==='aim'&&Math.hypot(W/2+(p.x-W/2)/zoom-ball.x,cam+p.y/zoom-ball.y)<Math.max(R*2.6,60)){drag={sx:p.x,sy:p.y,x:p.x,y:p.y,h:[{x:p.x,y:p.y,t:performance.now()}]};cv.setPointerCapture(e.pointerId)}
    else if(state==='kick'){kick.drag={sx:p.x,sy:p.y,x:p.x,y:p.y};cv.setPointerCapture(e.pointerId)}
  });
  cv.addEventListener('pointermove',e=>{const p=pt(e);if(drag){drag.x=p.x;drag.y=p.y;drag.h.push({x:p.x,y:p.y,t:performance.now()});if(drag.h.length>12)drag.h.shift()}else if(state==='kick'&&kick&&kick.drag){kick.drag.x=p.x;kick.drag.y=p.y}});
  cv.addEventListener('pointerup',e=>{
    if(drag){const p=pt(e);drag.x=p.x;drag.y=p.y;drag.h.push({x:p.x,y:p.y,t:performance.now()});const v=flickVec(drag,true),dx=v.x,dy=v.y,l=Math.hypot(dx,dy);drag=null;
      if(l>12&&state==='aim'){const k=powSpeed(flickPow(v))/l;launch(dx*k,dy*k)}}
    else if(state==='kick'&&kick&&kick.drag){const d=kick.drag;doKick(d.x-d.sx,d.y-d.sy);if(kick&&state==='kick')kick.drag=null}
  });
  cv.addEventListener('pointercancel',()=>{drag=null;if(kick)kick.drag=null});
  let quitArmed=false;
  const ctrlButtons=()=>{const h=cfg.human,n=t=>cfg.teams[t].name,opts=[];
    if(h[0]!==h[1]){const me=h[0]?0:1;opts.push([`Switch to ${n(1-me)}`,[me!==0,me!==1]]);opts.push(['Control both teams',[true,true]])}
    else if(h[0]&&h[1]){opts.push([`Let CPU play ${n(1)}`,[true,false]]);opts.push([`Let CPU play ${n(0)}`,[false,true]])}
    $('gCtrl').innerHTML=opts.map((o,i)=>`<button class="btn ${i?'':'gold'}" data-h="${o[1].join(',')}">${esc(o[0])}</button>`).join('');};
  $('gMenu').onclick=()=>{if(!live)return;paused=true;quitArmed=false;$('gQuit').textContent='Quit game';$('gQuitNote').hidden=true;ctrlButtons();$('gPause').hidden=false};
  $('gResume').onclick=()=>{paused=false;$('gPause').hidden=true};
  if($('gRepM'))$('gRepM').onclick=()=>{if(replay||!lastPlay||!lastPlay.frames||lastPlay.frames.length<3)return;paused=false;$('gPause').hidden=true;const keep={clock,clockStopped};startReplay(lastPlay,()=>{say('Back to the game',GOLD)});};
  $('gTip').onclick=()=>{$('gTip').hidden=true;paused=false;setStatus()};
  $('gQuit').onclick=()=>{if(quitArmed){stop();$('gPause').hidden=true;cfg.onQuit&&cfg.onQuit();return}quitArmed=true;$('gQuit').textContent='Tap again to quit';$('gQuitNote').hidden=false};
  $('gCtrl').onclick=e=>{const b=e.target.closest('button[data-h]');if(!b)return;cfg.human=b.dataset.h.split(',').map(x=>x==='true');
    drag=null;aimPreview=null;if(kick)kick.drag=null;paused=false;$('gPause').hidden=true;
    const h=cfg.human;say(h[0]&&h[1]?'You control both teams':`You're now ${cfg.teams[h[0]?0:1].name}`,GOLD,true);setStatus();
    if(isCPU()){if(state==='aim')cpuTurn();else if(state==='kick')cpuKick();else if(state==='choice')cpuChoice()}};
  $('gStats').onclick=()=>{if(!live)return;paused=true;showBox(false)};
  $('gBoxClose').onclick=()=>{$('gBox').hidden=true;paused=false};
  $('gDone').onclick=()=>{$('gBox').hidden=true;const r=result;stop();cfg.onEnd&&cfg.onEnd(r)};
  $('gDTO').onclick=()=>{const d=1-team;if(state==='aim'&&cfg.human[d]&&tos[d]>0&&!clockStopped&&!expired){tos[d]--;clockStopped=true;milk=0;pc=pcMax;say('Timeout '+name(d)+' (defense)',TC(d));setStatus()}};
  $('gTO').onclick=()=>{if(isCPU()||tos[team]<=0)return;
    /* changed your mind? A timeout takes back an extra point, 2-point try, field goal or punt before the snap */
    if(canRethink()){tos[team]--;clockStopped=true;pc=pcMax;const was=play==='conv'?'conv':kick.type;kick=null;drag=null;aimPreview=null;
      if(was==='pat'||was==='conv'){play='normal';state='choice';say('Timeout '+name(team)+'. Kick it or go for 2?',TC(team));setStatus();cpuChoice();return}
      ball.x=los.x;ball.y=los.y;ball.a=-Math.PI/2;ball.vx=ball.vy=0;play='normal';state='aim';say('Timeout '+name(team)+'. Call a new play.',TC(team));setStatus();return}
    if(state==='aim'&&!clockStopped&&!expired){tos[team]--;clockStopped=true;pc=pcMax;say('Timeout '+name(team),TC(team));setStatus()}};
  $('gPunt').onclick=()=>{if(state==='aim'&&play==='normal'&&phase===1&&lastDown())beginKick('punt')};
  $('gOnside').onclick=()=>{if(state==='kick'&&kick&&kick.type==='ko'&&!isCPU()&&!kick.drag&&!cfg.noOnside){kick.onside=!kick.onside;say(kick.onside?'Onside! Hang it over the gold line at your 45':'Kicking deep',GOLD);if(kick.onside)tip('onside');setStatus()}};
  $('gFG').onclick=()=>{if(state==='aim'&&play==='normal')beginKick('fg')};
  $('gRep').onclick=()=>{if(!replay&&lastPlay&&['pause','aim','choice'].includes(state))startReplay(lastPlay,null)};
  $('gChal').onclick=()=>{const t=hurtBy(lastPlay);if(chWin>0&&cfg.human[t])startChallenge(t)};
  $('gPAT').onclick=()=>{if(state==='choice')beginKick('pat')};
  $('gTwo').onclick=goForTwo;
  let simArmed=false;$('gSim').onclick=()=>{if(!simArmed){simArmed=true;$('gSim').textContent='Tap again to sim to the end';setTimeout(()=>{simArmed=false;$('gSim').textContent='Sim rest of game'},3000);return}simArmed=false;$('gSim').textContent='Sim rest of game';simRest()};
}
/* Move the ball any direction.
   Slide it: the ball goes the way your finger goes (up, sideways, any angle).
   Pull back and let go (slingshot): the ball goes the opposite way, up the field.
   Quick swipe down: the ball goes backward. A pull-back released while the finger is still moving fast counts as a swipe. */
function relSpeed(d){const h=d.h||[];if(h.length<2)return 0;const t1=h[h.length-1].t;let i=h.length-1;while(i>0&&t1-h[i-1].t<=80)i--;const a=h[i],b=h[h.length-1],dt=b.t-a.t;return dt>0?Math.hypot(b.x-a.x,b.y-a.y)/dt:0}
function flickVec(d,release){const mx=d.x-d.sx,my=d.y-d.sy,l=Math.hypot(mx,my)||1;
  if(my<0.35*l)return{x:mx,y:my,slide:true}; // up, sideways or anything but mostly down: it goes where you swipe
  if(release&&relSpeed(d)>0.9)return{x:mx,y:my,slide:true}; // a quick swipe down: backward
  return{x:-mx,y:-my,slide:false}} // pull back and let go: slingshot
/* Power 0..1. Sliding forward needs a much longer drag than pulling back, with a gentler curve for small taps. */
/* Flick speed from power. Power 0..1 is the classic flick, exactly as before (full = about 84 yards). Pulling (or
   swiping) past full is max effort: power keeps climbing to PMAX, and the flick to about 113 yards, so a touchdown
   from your own 1 is possible in every mode. The extra zone is long, so the deep flicks stay controllable. */
const PMAX=1.5;function powSpeed(p){p=clamp(p,0,PMAX);return p<=1?VMAX0*p:VMAX0+(VMAX-VMAX0)*(p-1)/(PMAX-1)}
function flickPow(v){const l=Math.hypot(v.x,v.y);if(!v.slide)return Math.min(l,MAXDRAG*PMAX)/MAXDRAG;const full=Math.min(H*0.62,MAXDRAG*2.6);return l<=full?Math.pow(l/full,1.1):Math.min(PMAX,1+(l-full)/(full*0.5))}
function pt(e){const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function resize(){
  const r=wrap.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
  const old=T,ky=kick&&old?ydOf(kick.sy):null,kx=kick&&old?(kick.sx-old.x0)/old.w:0,oy=ball&&old?ydOf(ball.y):null,ox=ball&&old?(ball.x-old.x0)/old.w:0,ly=los&&old?ydOf(los.y):null,lx=los&&old?(los.x-old.x0)/old.w:0;
  if(!r.width||!r.height||(T&&Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1))return;W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  U=(H-40)*2/120;const L=(100+2*EZ)*U,mx=Math.max(6,W*0.02),my=15*U+20;
  T={x0:mx,x1:W-mx,y0:my,y1:my+L,w:W-2*mx,h:L};WH=L+2*my;
  S=clamp(W*0.1,32,46);R=S/Math.sqrt(3);A=120*U*0.9;VMAX0=Math.sqrt(2*A*120*U*0.7);VMAX=Math.sqrt(2*A*120*U*0.94);MAXDRAG=Math.min(170,H*0.25);
  if(oy!==null){ball.x=T.x0+ox*T.w;ball.y=yOf(oy)}
  if(ly!==null){los.x=T.x0+lx*T.w;los.y=yOf(ly)}
  if(ky!==null){kick.sx=T.x0+kx*T.w;kick.sy=yOf(ky)}
  cam=ball?clamp(ball.y-H*0.55,0,WH-H):WH-H;
}
function start(c){
  cfg=c;bind();classic=c.mode==='classic';EZ=classic?0:10;END=100+EZ;
  df=(PF.DIFFS.find(d=>d[0]===c.difficulty)||PF.DIFFS[2])[2]*(c.diffScale||1);
  pcMax=c.playClock??25;pc=pcMax;pcPrev='';dead=false;
  aggr=[0,1].map(i=>c.aggr&&c.aggr[i]!=null?c.aggr[i]:Math.random());period=1;clock=c.perMin*60;expired=false;ot=false;otPoss=[false,false];paused=false;tos=[3,3];clockStopped=false;penStop=false;chal=[2,2];chWin=0;replay=null;review=null;lastPlay=null;rec=[];strictCall=false;
  milk=0;sign=null;tipsSeen={};tutLast=null;tutN=0;if($('gTip'))$('gTip').hidden=true;score=[0,0];box={};ball=null;los=null;drag=null;toast=null;kick=null;queue=[];fall=0;aimPreview=null;result=null;T=null;cam=0;zoom=1;
  $('gBox').hidden=true;$('gPause').hidden=true;$('gTitle').textContent=c.title||'';
  $('gnB').textContent=name(0);$('gnR').textContent=name(1);{const fl=k=>{const T=cfg.teams[k];return T.full&&T.full!==name(k)?T.full:''};$('gfB').textContent=fl(0);$('gfR').textContent=fl(1)}if(PF.logo&&!classic){$('glB').innerHTML=PF.logo(cfg.teams[0],30);$('glR').innerHTML=PF.logo(cfg.teams[1],30)}else{$('glB').innerHTML='';$('glR').innerHTML=''}
  $('gsB').style.color=TC(0);$('gsR').style.color=TC(1);
  wrap.style.background=classic?'#2a2622':'';
  live=true;requestAnimationFrame(()=>{resize();if(c.tdArcade)tdaSpot(c.tdArcade.first());else kickoffNow(1)});
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame);
}
function stop(){cut=null;live=false;state='idle';cancelAnimationFrame(raf);queue=[];k3Kill()}
function k3Kill(){if(kick&&kick.k3v){kick.k3v.destroy();kick.k3v=null}document.querySelectorAll('#gameScreen .k3').forEach(x=>x.remove())}

/* ---------- status ---------- */
function verts(b,r=R){const v=[];for(let i=0;i<3;i++){const a=b.a+i*2*Math.PI/3;v.push([b.x+Math.cos(a)*r,b.y+Math.sin(a)*r])}return v}
/* sounds only (no commentary): what just happened decides the sound */
function sayFx(t){const S=PF.AUD.sfx;try{if(/No good/i.test(t))S('miss');else if(/TOUCHDOWN/i.test(t))S('td');else if(/is good|good!/i.test(t))S('good');else if(/Turnover on downs|FUMBLE|Picked off|intercept|^Sacked|Turnover/i.test(t))S('turnover');else if(/^First down/i.test(t)||/First down!/i.test(t))S('first')}catch(e){}}
function say(text,col,big){toast={text,col:col||'#fff',big:!!big,t:0};if(PF.AUD&&PF.AUD.sfx)sayFx(String(text||''));if(cfg&&cfg.tutorial)tutSay(text)}
/* ---------- practice game coaching ----------
   In the tutorial game the coach pauses play the first time each new situation comes up and explains it. */
let tipsSeen={};
const TIPS={
  flick:'Your ball! Put your finger on the paper football and swipe UP toward the top of the field. A longer, faster swipe flicks it harder. Try to make it stop with part of it hanging over the yellow line at midfield. You get 4 tries (downs), so take your time. Start with a medium swipe.',
  first:'First down! Now the yellow line moves to the goal line. Hang the ball over it for a touchdown. Same rule: part of it over, part of it not.',
  last:'Last down! If you don\'t make it this time, the other team gets the ball. Before midfield you can tap Punt to kick it away instead.',
  ko:'Kickoff! Swipe up to kick it deep. The goal: land it as CLOSE to the end zone as you can WITHOUT touching it. The other team starts wherever it lands, so near the end zone means they have to go a long way. If any part touches the end zone it\'s a touchback and they start at the 35. Out of bounds gives them the 40.',
  onside:'Onside kick! Kick it short and soft. You keep the ball only if it stops HANGING over the gold line at your own 45: part over, part not. Too short or too far and the other team gets great field position.',
  goalkick:'Kick time! You\'re behind the ball now. Swipe UP on the ball: a faster swipe kicks it harder, and finishing your swipe HIGH up the screen gives it loft. A short, flat swipe kicks a low line drive that comes up short. The angle aims it, and a curved swipe bends it.',
  choice:'Touchdown! Now pick: an extra point kick for 1, or go for 2 from the 15. The kick is easier.',
  two:'Going for 2! Hang the ball over the goal line from here.',
  defense:'The other team has the ball. Watch their flick. You can tap Def. timeout to stop the clock late in the game.',
  pick:'Picked off! The dark strip in the middle belongs to the defenders. Stop there and they take the ball. Aim for your players\' zones on either side.',
  over:'Too far! The WHOLE ball went past the line, so it doesn\'t count. In a real game that\'s a turnover, but in practice it just costs you a try. Ease up a little.',
  sack:'Sacked! Going out of bounds on the sides turns the ball over too. Keep it on the field.',
  td:'TOUCHDOWN! That\'s 6 points. Nice work.'
};
function tip(k,txt){if(!cfg||!cfg.tutorial||tipsSeen[k]||!live||!$('gTip').hidden)return;tipsSeen[k]=1;paused=true;drag=null;
  const el=$('gTip');el.innerHTML=`<div class="tip-in">${cfg.coachFace||''}<div><b>Coach</b><p>${txt||TIPS[k]}</p><span>Tap to keep playing ›</span></div></div>`;el.hidden=false}
function tutSay(t){if(isCPU())return;if(/picks it off|Picked off/.test(t))tip('pick');else if(/^Too far|Pass broken up|Stuffed/.test(t)){if(!tipsSeen.over){tip('over');tutLast=null}}else if(/^Sacked/.test(t))tip('sack');else if(/^TD |TOUCHDOWN/.test(t))tip('td')}
let tutLast=null,tutN=0;
/* After each of your first several flicks the coach tells you how it went and what to try next. */
function tutFeedback(){const t=tutLast;tutLast=null;if(!t||tutN>=8)return false;tutN++;const n=tutN;
  if(t.hang)return tip('fb'+n,(a=>a[Math.floor(Math.random()*a.length)])(['That\'s it! Part over, part not. Remember how hard you swiped that time.','Perfect hang! That swipe was just right.']));
  if(t.over)return tip('fb'+n,`That one flew past the line by about ${Math.max(1,-t.gap)} yards. Try a shorter, gentler swipe.`);
  if(t.gap>25)return tip('fb'+n,`About ${t.gap} yards short. Swipe longer and faster. Start lower on the screen and flick all the way up.`);
  return tip('fb'+n,`Close! About ${Math.max(1,t.gap)} yards short. Just a little harder this time.`)}
function tutStatus(){if(!cfg.tutorial||!live)return;const me=!isCPU();
  if(state==='aim'&&me&&play==='normal'&&tutLast&&tipsSeen.flick&&tutFeedback()!==false&&paused)return;
  if(state==='kick'&&me&&kick&&kick.type==='ko')tip('ko');else if(state==='kick'&&me&&kick&&kick.goal)tip('goalkick');
  else if(state==='choice'&&me)tip('choice');else if(state==='aim'&&me&&play==='conv')tip('two');
  else if(state==='aim'&&me&&phase===2&&play==='normal')tip(tipsSeen.flick?'first':'flick');
  else if(state==='aim'&&me&&phase===1&&play==='normal'){if(lastDown()&&tipsSeen.flick)tip('last');else tip('flick')}
  else if(state==='aim'&&!me)tip('defense')}
function fmtClock(){const s=Math.ceil(clock),l=ot?'OT':cfg.fmt==='halves'?(period===1?'1st half':'2nd half'):'Q'+period;return `${l} · ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
function downText(){
  if(play==='conv')return '2-pt try';
  return (phase===1?`${dn()} & ${Math.max(1,Math.ceil(50-ydOf(los.y)))}`:`${dn()} & Goal`)+' · '+spotName(ydOf(los.y));
}
function setStatus(){if(cfg&&cfg.tutorial)setTimeout(tutStatus,0);
  $('gsR').textContent=score[1];$('gsB').textContent=score[0];
  [['gtoB',0],['gtoR',1]].forEach(([id,i])=>{const r=cfg.teams[i].rec;$(id).innerHTML=cfg.tdArcade?'':(r?`<span class="rec">${esc(r)}</span>`:'')+tos[i]+' TO'});/* league games show each team's record above its timeouts */
  const on=live&&state!=='over';
  $('gtB').classList.toggle('on',team===0&&on);$('gtR').classList.toggle('on',team===1&&on);
  $('gSt').textContent=!on?'Final':state==='choice'?name(team)+' · after TD':(state==='kick'||state==='kickfly')?name(team)+' · '+({pat:'extra point',fg:'field goal',ko:'kickoff',punt:'punt'})[kick.type]:los?name(team)+' · '+downText():'';
  const human=!isCPU(),aim=state==='aim'&&human&&on,norm=aim&&play==='normal';
  {const rt=on&&!isCPU()&&tos[team]>0&&canRethink();$('gTO').hidden=!(rt||(aim&&play==='normal'&&tos[team]>0&&!clockStopped&&!expired));$('gTO').textContent=rt?'Timeout · change call':'Timeout'}
  {const d=1-team;$('gDTO').hidden=!(on&&state==='aim'&&cfg.human[d]&&tos[d]>0&&!clockStopped&&!expired);$('gDTO').textContent=cfg.human[team]?name(d)+' TO':'Def. timeout'}
  $('gPunt').hidden=!(norm&&phase===1&&lastDown())||!!cfg.tdArcade;
  {const t=hurtBy(lastPlay);$('gChal').hidden=true;$('gChal').textContent=`Challenge (${Math.ceil(chWin)})`;
   $('gRep').hidden=true;{const rb=$('gRepM');if(rb)rb.disabled=!(lastPlay&&lastPlay.frames&&lastPlay.frames.length>2&&!cfg.tdArcade)}}
  $('gFG').hidden=!norm||!!cfg.tdArcade;if(cfg.tdArcade){$('gTO').hidden=true;$('gDTO').hidden=true}
  const ob=$('gOnside');ob.hidden=!(state==='kick'&&kick&&kick.type==='ko'&&human&&on&&!cfg.noOnside);ob.textContent=kick&&kick.onside?'Kick deep':'Onside';
  $('gPAT').hidden=$('gTwo').hidden=!(state==='choice'&&human&&on);
  let h='';
  if(on&&isCPU()&&cfg.human[team])h={kick:cfg.careerK?'Your team has the ball. You come in to kick.':'Your offense has it. You take over for the kicks.',off:'Your kicker is up…',watch:'Your offense has it. You\'re on defense duty.'}[modeOf(team)]||'';
  else if(on&&isCPU())h=name(team)+(name(team)==='CPU'?'':' (CPU)')+' is up…';
  else if(state==='aim')h=(cfg.human[0]&&cfg.human[1]?name(team)+': ':'')+(play==='conv'?'hang it over the goal line':(phase===1?'hang it over midfield':'hang it over the goal line')+(lastDown()?' · last down':''));
  else if(state==='kick')h='Swipe up to kick';
  if(cfg.tdArcade){h=state==='aim'?'One flick: hang it over the goal line':'';$('gSt').textContent=cfg.tdArcade.status()}
  $('gHint').textContent=h;
}
function next(fn){if(expired)endPeriod(fn);else fn()}
let sign=null;
function showSign(text,sub){sign={text,sub,t:0}}
function drawSign(dt){if(!sign)return;sign.t+=dt;if(sign.t>2.6){sign=null;return}
  const a=Math.min(1,sign.t*5,(2.6-sign.t)*3),sc=0.85+0.15*Math.min(1,sign.t*6),w=Math.min(W-30,340),h=Math.min(150,H*0.2);
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);ctx.translate(W/2,H*0.42);ctx.scale(sc,sc);
  ctx.fillStyle='#10140f';ctx.strokeStyle=GOLD;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,18);ctx.fill();ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=GOLD;ctx.font=`${Math.round(h*0.34)}px 'Permanent Marker',cursive`;ctx.fillText(sign.text,0,-h*0.12,w-24);
  ctx.fillStyle='#fff';ctx.font=`800 ${Math.round(h*0.15)}px Nunito,sans-serif`;ctx.fillText(sign.sub||`${name(0)} ${score[0]} · ${name(1)} ${score[1]}`,0,h*0.25,w-24);ctx.restore()}
function endPeriod(fn){
  expired=false;state='period';setStatus();drag=null;aimPreview=null;
  if(ot){gameOver();return}
  if(period>=nPeriods()){
    if(score[0]!==score[1]){gameOver();return}
    ot=true;otPoss=[false,false];tos=[2,2];clock=Math.min(10,cfg.perMin)*60;showSign('End of regulation','Tied '+score[0]+'-'+score[1]+' · overtime');
    const k=Math.random()<0.5?0:1;say(`Overtime! ${name(1-k)} gets the ball`,GOLD,true);later(()=>kickoffNow(k),2200);return;
  }
  const half=period===halfAt();period++;clock=cfg.perMin*60;
  if(half){tos=[3,3];showSign('Halftime');if(cfg.onHalf){const sc=score.slice();later(()=>{try{cfg.onHalf({score:sc},()=>later(()=>kickoffNow(0),400))}catch(err){kickoffNow(0)}},1200)}else later(()=>kickoffNow(0),2600)}
  else{showSign('End of Q'+(period-1));later(fn,2400)}
}
function gameOver(){
  if(cfg.playoff&&score[0]===score[1]&&ot){ // playoff games can't end tied: keep playing sudden death
    clock=Math.min(10,cfg.perMin)*60;otPoss=[true,true];say('Still tied! Next score wins',GOLD,true);later(()=>kickoffNow(Math.random()<0.5?0:1),2000);return}
  state='over';live=false;setStatus();try{PF.AUD&&PF.AUD.sfx&&PF.AUD.sfx('end')}catch(_){}
  result={score:score.slice(),box,ot};showSign('Game over');
  later(()=>{sign=null;if(cfg.cutscenes===false)showBox(true);else startCut()},2200);
}
const canRethink=()=>(state==='kick'&&kick&&!kick.fly&&['pat','fg','punt'].includes(kick.type))||(state==='aim'&&play==='conv');
function placeAt(yd,x){ball={x,y:yOf(yd),a:-Math.PI/2,vx:0,vy:0,va:0};los={x,y:ball.y};fall=0;cam=clamp(ball.y-H*0.55,0,WH-H)}
function kickoffNow(k){if(ot&&otPoss[0]&&otPoss[1]&&score[0]!==score[1]){gameOver();return}dead=true;team=k;play='kickoff';phase=1;down=1;aimPreview=null;placeAt(35,W/2);beginKick('ko')}
const kickoff=k=>next(()=>kickoffNow(k));
function delayOfGame(){
  const kicking=state==='kick'&&kick,choosing=state==='choice';
  const cur=kicking?ydOf(kick.sy):choosing?85:ydOf(los.y),back=Math.min(20,cur/2),yd=Math.max(1,cur-back),x=kicking?kick.sx:choosing?W/2:los.x;
  drag=null;aimPreview=null;pc=pcMax;penStop=true;/* clock stays stopped until the next snap or kick */
  say(back<20?'Delay of game! Half the distance to the goal':'Delay of game! 20-yard penalty',GOLD,true);buzz(50);
  if(kicking||choosing){const type=choosing?'pat':kick.type;kick=null;placeAt(yd,x);beginKick(type,true);pcPrev='kick';return}
  const ang=ball.a;kick=null;placeAt(yd,x);ball.a=ang;state='aim';pcPrev='aim';setStatus();cpuTurn();
}
function startDrive(t,yd,x){
  if(ot&&otPoss[0]&&otPoss[1]&&score[0]!==score[1]){gameOver();return}
  if(ot)otPoss[t]=true;dead=false;
  team=t;yd=clamp(yd,1,99);phase=yd>=50||cfg.noFirstDown?2:1;down=1;play='normal';kick=null;aimPreview=null;
  placeAt(yd,clamp(x,T.x0+R,T.x1-R));state='aim';say(name(t)+' ball · '+spotName(yd),TC(t));setStatus();cpuTurn();
}
const change=(t,yd,x,ms=1200)=>{state='pause';setStatus();later(()=>next(()=>startDrive(t,yd,x)),ms)};
function nextSnap(msg){next(()=>{los={x:ball.x,y:ball.y};play='normal';state='aim';say(msg||downText().split(' · ')[0]+(lastDown()?' · last down':''));setStatus();cpuTurn()})}
function advance(){
  down++;
  if(down>cfg.maxDowns){say('Turnover on downs');change(1-team,100-ydOf(ball.y),W-ball.x);return}
  state='pause';setStatus();later(()=>nextSnap(),600);
}
function addScore(pts,label,t=team){
  score[t]+=pts;dead=true;say(label,TC(t),true);buzz([40,60,40]);setStatus();
  if(ot&&score[0]!==score[1]&&((otPoss[0]&&otPoss[1])||label==='Safety!')&&!(pts===6&&score[t]<score[1-t])){later(gameOver,1400);return true}
  return false;
}
function launch(vx,vy){
  const sp=Math.hypot(vx,vy);if(sp>VMAX){vx*=VMAX/sp;vy*=VMAX/sp}
  ball.vx=vx;ball.vy=vy;ball.va=(Math.random()*2-1)*8*Math.min(1,sp/VMAX);try{PF.AUD&&PF.AUD.sfx&&PF.AUD.sfx('slide',sp/VMAX)}catch(_){}
  clockStopped=false;penStop=false;state='moving';aimPreview=null;buzz(15);rec=[[ball.x,ball.y,ball.a,0]];if(lastPlay)lastPlay.open=false;chWin=0;setStatus();
}
/* Invisible defender layer. Middle picks: the middle is split evenly among the defenders, left to right.
   Overthrows: defenders are spread evenly across the field and the closest one gets it.
   Out of bounds: random, weighted by defense rating. */
function whoPicks(kind,x){
  const O=defenders(1-team);if(classic||!O.length)return -1;
  if(kind==='oob')return rusherNear(x);
  return defAt(x);
}
const pickMsg=(di,fallback)=>{const p=di>=0&&defenders(1-team)[di];return p?`${fallback} ${p.name.split(' ').pop()} picks it off!`.trim():fallback+' INT'};
/* Where the other team takes over after a pick or fumble. Any sliver of the ball in the end zone is a touchback. */
function turnSpot(){const ys=verts(ball).map(p=>ydOf(p[1]));if(Math.max(...ys)>=100-lt())return 20;const d=Math.round(100-ydOf(ball.y));return d>=100?80:clamp(d,1,99)}
function intercept(msg,di){
  state='pause';creditInt(di);buzz(60);
  if(play==='conv'){say(msg+' No good.');later(()=>kickoff(team),1600);return}
  say(msg,TC(1-team),true);change(1-team,turnSpot(),W-ball.x,1800);
}
/* Missing the play: out of bounds is a sack; flying past the line depends on whose zone it was in
   (QB side: sack, RB: stuffed run, WR or TE: dropped pass). Either way it's a turnover on downs at the
   line of scrimmage. Only the defenders' zone in the middle gives up picks and fumbles. */
function downsTurnover(kind,lane,x){
  state='pause';buzz(40);const ly=ydOf(los.y),D=defenders(1-team);
  const di=kind==='sk'?rusherNear(x):defAt(x),d=di>=0&&D[di],who=d?' '+d.name.split(' ').pop():'',head={sk:`Sacked by${who||' the defense'}!`,pbu:`Pass broken up${who?' by'+who:''}!`,stf:`Stuffed${who?' by'+who:''}!`}[kind];
  if(play==='conv'){say(head+' No good.');later(()=>kickoff(team),1600);return}
  if(!classic){if(d)line(d.id)[kind]++;const p=lane!=null&&lane>=0&&players(team)[lane];if(p){if(kind==='pbu'){const q=qbOf(team);if(q)line(q.id).pa++}else line(p.id).ra++}}
  say(head+' Turnover on downs',TC(1-team),true);change(1-team,Math.max(1,Math.min(99,100-ly)),W-los.x,1800);
}
const missKind=(pos,x)=>pos==='QB'?'sk':pos==='RB'?(laneKind(x)==='rec'?'pbu':'stf'):'pbu';
function outOfBounds(){if(cfg.tdArcade){fall=0.001;tdaSettle(true);return}state='pause';fall=0.001;if(classic){intercept('Off the table! Turnover');return}const q=players(team).findIndex(p=>p.pos==='QB');downsTurnover('sk',q,ball.x)}
/* ---------- Touchdown arcade ----------
   One flick from a spot; a touchdown is the ball stopping on the goal line (part of it over, part short). The arcade
   (cfg.tdArcade, run by the menu) keeps score and says where the next flick comes from, or that the game is over. */
function tdaSpot(o){dead=false;team=0;phase=1;down=1;play='normal';kick=null;aimPreview=null;
  placeAt(o.yd,clamp(T.x0+T.w*(0.5+o.x),T.x0+R,T.x1-R));state='aim';score[0]=cfg.tdArcade.score();score[1]=cfg.tdArcade.best();
  say(o.label||spotName(o.yd));setStatus()}
function tdaSettle(oob){state='pause';
  const vy=verts(ball).map(p=>ydOf(p[1])),hi=Math.max(...vy),lo=Math.min(...vy),yd=ydOf(ball.y);
  const td=!oob&&hi>=100&&lo<=100,r={td,oob,perfect:td&&Math.abs(yd-100)<0.9,long:!oob&&lo>100,short:!oob&&hi<100,yd};
  const nx=cfg.tdArcade.onFlick(r);score[0]=cfg.tdArcade.score();score[1]=cfg.tdArcade.best();
  if(td){buzz([40,60,40]);say(r.perfect?'PERFECT TOUCHDOWN!':'TOUCHDOWN!',GOLD,true)}else{buzz(40);say(oob?'Off the table!':r.long?'Too far!':'Short!')}
  setStatus();later(()=>{if(nx)tdaSpot(nx);else{state='over';live=false;setStatus();cfg.tdArcade.onDone()}},td?1500:1100)}
/* ---------- replay and challenge ----------
   Every snap is recorded; Replay shows the last one again. Calls are always exact: the ball counts on a line when any
   part of it touches the painted line, and any part of it in the defenders' strip or over the sideline is a
   turnover. So a challenge never changes anything: it's there for peace of mind. After a touchdown, a first down, a
   fumble or a pick, the team on the wrong end of the call (if a person is playing it) can tap Challenge for a few
   seconds (it takes a timeout, like the real thing). It shows the replay "under review", then confirms the call and
   says why, and the timeout is used up. */
function settle(){settle0();afterCall()}
function hurtBy(lp){return !lp||!lp.kind?null:(lp.kind==='td'||lp.kind==='hang')?1-lp.team:lp.team}
function canChal(t){return t!=null&&live&&state!=='over'&&tos[t]>0&&lastPlay&&lastPlay.open}
function afterCall(){return;const lp=lastPlay;if(!lp||!lp.open||!lp.kind||cfg.tdArcade||cfg.tutorial)return;const t=hurtBy(lp);if(canChal(t)&&cfg.human[t]){chWin=4;setStatus()}}
const WHY={td:'Part of the ball touches the goal line. Touchdown.',hang:'Part of the ball touches the line to gain.',pick:'Part of the ball is in the defenders\' zone. Turnover.',fum:'The ball came out before he was down. Fumble.'};
function startReplay(lp,done){if(!lp||!lp.frames||lp.frames.length<2)return false;let t=0;const fr=lp.frames.map(f=>{t+=f[3];return[f[0],f[1],f[2],t]});replay={fr,t:0,dur:Math.max(0.3,t),done};setStatus();return true}
function replayBall(){const r=replay,fr=r.fr;let i=0;while(i<fr.length-1&&fr[i+1][3]<=r.t)i++;const f=fr[i];return{...ball,x:f[0],y:f[1],a:f[2],vx:0,vy:0}}
function startChallenge(t){const lp=lastPlay;if(!canChal(t))return;chWin=0;lp.open=false;review={t};
  say(`${name(t)} challenges the call!`,TC(t),true);buzz([30,40,30]);
  const go=()=>{review=null;tos[t]=Math.max(0,tos[t]-1);say('Confirmed. '+(WHY[lp.kind]||'The call stands.')+' '+name(t)+' loses a timeout.',GOLD,true);setStatus()};
  if(!startReplay(lp,go))go()}
function settle0(){
  if(cfg.tdArcade){tdaSettle(false);return}
  if(!strictCall)lastPlay={frames:rec.slice(),open:true,kind:null,team,snap:{score:score.slice(),team,down,phase,play,los:los&&{...los},ball:{...ball},clock,expired,dead,box:JSON.stringify(box),tos:tos.slice(),period,ot,otPoss:otPoss.slice()}};
  const mark=k=>{if(lastPlay&&!strictCall)lastPlay.kind=k};
  state='pause';
  const yd=ydOf(ball.y),ly=ydOf(los.y),vy=verts(ball).map(p=>ydOf(p[1])),hi=Math.max(...vy),lo=Math.min(...vy);let lane=laneOf(ball.x);
  if(!classic){const dz=lanes(team).dead,vx=verts(ball).map(v=>v[0]),mg=0;/* any part of the ball touching the defenders' strip */
    if(lane<0||(dz[1]-dz[0]>0.5&&Math.max(...vx)>=dz[0]-mg&&Math.min(...vx)<=dz[1]+mg)){mark('pick');const di=whoPicks('mid',clamp(ball.x,dz[0],dz[1]));intercept(di>=0?pickMsg(di,''):'Picked off by the defenders!',di);return}}
  if(yd<0){if(!addScore(2,'Safety!',1-team))later(()=>kickoff(team),1600);return}
  if(!classic&&lane>=0)lane=ballLane(null);
  const tl=classic||strictCall?0:lt();
  if(play==='normal'&&phase===1&&hi>=100-tl&&lo<=100+tl){mark('td');td(ballLane(hi>=100?100:hi-0.01),100-ly);return}
  const line=(play==='conv'||phase===2)?100:50,hang=hi>=line-tl&&lo<=line+tl,over=lo>line+tl;
  if(cfg.tutorial&&!isCPU()&&play==='normal')tutLast={hang,over,gap:Math.round(over?line-lo:line-hi)};
  if(play==='conv'){
    if(hang){if(addScore(2,'2-point conversion!'))return}else say(over?'Too far. No good':'Short. No good');
    later(()=>kickoff(team),1600);return;
  }
  if(over&&cfg.tutorial&&!isCPU()&&!lastDown()){ // practice: too far just costs a down, from the same spot
    say('Too far! Try again from the same spot');ball.x=los.x;ball.y=los.y;ball.vx=ball.vy=0;advance();return}
  if(over){
    if(classic){if(!lastDown()){intercept('Too far! Turnover');return}say('Too far · turnover on downs');change(1-team,100-ly,W-los.x);return}
    const pl=lane>=0&&players(team)[lane];
    if(!pl){const di=whoPicks('far',ball.x);intercept(pickMsg(di,'Too far!'),di);return}
    downsTurnover(missKind(pl.pos,ball.x),lane,ball.x);return;
  }
  if(hang){
    if(line===100){mark('td');td(ballLane(hi>=100?100:hi-0.01),100-ly);return}
    mark('hang');if(fumble(lane,yd-ly))return;credit(lane,yd-ly);phase=2;down=1;/* the ball stays exactly where it stopped */say('First down!',GOLD,true);later(()=>nextSnap(dn()+' & Goal'),800);return;
  }
  if(fumble(lane,yd-ly))return;credit(lane,yd-ly);advance();
}
/* Fumbles: only on runs (ball stops in the QB's or RB's zone). About 4% a carry, more if the
   runner's offense is below the other team's defense, less if above. The closest defender recovers. */
function fumble(lane,yds){
  if(classic||lane<0||strictCall)return false;const p=players(team)[lane];if(!p||(p.pos!=='QB'&&p.pos!=='RB')||(p.pos==='RB'&&ballKind()!=='run'))return false;
  const off=p.off??p.ovr,dA=defAvg(1-team);
  if(Math.random()>clamp(0.04*(1+(dA-off)/50),0.015,0.09))return false;
  if(lastPlay&&lastPlay.open)lastPlay.kind='fum';credit(lane,yds);line(p.id).fum++;const di=defAt(ball.x),d=di>=0&&defenders(1-team)[di];if(d)line(d.id).frec++;
  state='pause';buzz([60,40,60]);say(`FUMBLE! ${d?d.name.split(' ').pop()+' recovers':'Defense recovers'}`,TC(1-team),true);
  change(1-team,turnSpot(),W-ball.x,1800);return true;
}
function td(lane,yds){
  credit(lane,yds,true);
  const p=lane>=0?players(team)[lane]:null;
  if(addScore(6,p?`TD ${p.name.split(' ').pop()}!`:'TOUCHDOWN!'))return;
  later(()=>{state='choice';setStatus();cpuChoice()},1500);
}
function goForTwo(){if(state!=='choice')return;play='conv';placeAt(85,W/2);state='aim';say('Going for 2 from the 15!',TC(team));setStatus();cpuTurn()}

/* ---------- kicks ---------- */
function beginKick(type,keepSpot){
  if(type==='pat'&&!keepSpot)placeAt(85,W/2);
  const ly=ydOf(ball.y),lat=clamp((ball.x-T.x0)/T.w,0,1),goal=type==='fg'||type==='pat';
  const yds=type==='pat'?Math.round(100-ydOf(ball.y)+EZ+(classic?8:8)):Math.round(Math.hypot(100-ly+EZ+7,(lat-0.5)*53.3)),hw=W*0.15*clamp(1-(yds-20)/80,0.6,1);
  const aim=goal?Math.atan2(W/2-ball.x,ball.y-yOf(END)):0;
  kick={type,yds,goal,aim,sx:ball.x,sy:ball.y,tol:(hw-S*0.3)/(H*0.68)*Math.cos(aim)*(cfg.stTol&&cfg.stTol[team]||1),
    need:type==='ko'?(100-ly)/80:type==='punt'?(100-ly)/70:clamp(0.35+(yds-18)*0.014,0.45,0.99),drag:null,fly:null};
  state='kick';setStatus(); // a stopped clock stays stopped until the ball is kicked
  if(goal&&PF.K3&&!cfg.noK3){k3Open();return}
  cpuKick();
}
/* Field goals and extra points are kicked in the 3D view from behind the ball (kick3d.js). The game clock waits
   while you line it up. The computer kicks there too, and its aim depends on the difficulty. */
function k3Open(){const k=kick,ly=ydOf(k.sy),lat=clamp((k.sx-T.x0)/T.w,0,1),x=(lat-0.5)*53.3,zd=k.type==='pat'?k.yds:Math.max(8,100-ly+EZ+7);k.k3=true;
  const cpu=isCPU(),tag=k.type==='pat'?'Extra point':'Field goal',me=name(team);
  const btns=()=>!cpu&&canRethink()&&tos[team]>0&&!expired?[{label:'Timeout',act:()=>{if(k.k3v){k.k3v.destroy();k.k3v=null}k.k3=false;$('gTO').onclick()}}]:[];
  const info={left:`<div class="k3-score"><span>${esc(me)}</span><b>${score[team]}</b><small>${esc(tag)}</small></div>`,right:`<div class="k3-balls"><span>${esc(name(1-team))}</span><b>${score[1-team]}</b><small>${esc(fmtClock())}</small></div>`,buttons:btns(),
    hint:cpu?`${me} lines up the kick…`:undefined};
  const VEN3={prek:'park',k2:'park',e35:'rec',elem:'rec',ms:'school',hs:'hs',college:'college',pro:'pro',rec:'rec'},home=cfg.teams[1];
  k.k3v=PF.K3.kick($('gameScreen'),{dist:zd,x,col:TC(1-team),ez:EZ,ven:classic?'room':(VEN3[cfg.level]||'pro'),room:cfg.backdrop||'kitchen',trim:home.color,abbr:home.abbr||home.name,nick:home.nick||home.name,cpu:cpu?{df,wait:hurry()?350:1100}:null,cpuName:me,info,
    onResult:r=>{if(kick!==k||!live)return;k.k3v=null;penStop=false;clockStopped=false;
      if(k.type==='fg')kstat(b=>{b.fga++;b[fgB(k.yds)+'a']++});else kstat(b=>b.xpa++);
      const K0={u:0,x:k.sx,y:k.sy,z:0,arc:0,a:0};k.fly={t:1,good:r.good,short:!!r.short,msg:r.good?(r.hit?r.msg:(k.type==='pat'?'PAT is good!':`${k.yds}-yard field goal is good!`)):r.msg,keys:[K0,{...K0,u:1}]};
      if(k.type==='fg'&&!expired&&!ot)clock=Math.max(0,clock-(cfg.tutorial?0:3));buzz(20);endKick()}});
  if(cfg.tutorial&&!cpu)tip('goalkick');
}
/* Kick or go for 2? The chart says go for 2 down 2, 5, 9 or 10. Beyond that, each coach has his own nerve (aggr 0-1):
   down 1 late or in overtime, a gambler goes for the win instead of the tie; bold ones also try it now and then. */
function cpuChoice(){if(isCPU())later(()=>{if(state!=='choice'||!isCPU())return;const gap=score[1-team]-score[team],ag=aggr[team]??0.5,
    late=ot||(period>=nPeriods()&&clock<120),go=(late&&gap===1)?Math.random()<0.12+0.7*ag:[2,5,9,10].includes(gap)?Math.random()<0.75+0.25*ag:(late&&gap===-1)?Math.random()<0.3*ag:Math.random()<0.06*ag*ag;
    go?goForTwo():beginKick('pat')},900)}
/* CPU onside kicks are the expected, late-game kind: recovered about 12% of the time, the NFL's
   historical rate for expected onside kicks before the 2018 kickoff rule changes. */
function onsideP(ly){const hl=0.5*R/U,tgt=Math.random()<0.12?ONS+(Math.random()-0.5)*hl:(Math.random()<0.6?ly+4+Math.random()*Math.max(0.5,ONS-ly-hl-lt()-5.5):ONS+hl+lt()+0.8+Math.random()*7);return clamp((tgt-ly)/30,0.05,1)}
/* CPU kickoffs try to pin you deep: land as close to the end zone as possible without touching it.
   Per difficulty: [how far short it aims in yards, how far off it lands (yards), chance it just booms a touchback].
   Typical start for you (non-touchback): impossible ~2-3, very hard ~3, hard ~5, medium ~12, easy ~20, beginner ~28.
   Touchbacks: ~0%, 3%, 5%, 22%, 42%, 62%. */
const KO_SKILL={impossible:[0.4,0.15,0],veryhard:[1,0.5,0.01],hard:[3,1.2,0.05],medium:[10,3.5,0.22],easy:[18,6,0.42],beginner:[26,8,0.62]};
function koP(ly){const [sf,sd,pt]=KO_SKILL[cfg.difficulty]||KO_SKILL.medium,tip=Math.max(...verts({x:0,y:0,a:-Math.PI/2+9}).map(v=>-v[1]),0.5*R)/U,edge=100-lt()-tip,
  land=Math.random()<pt?edge+2+Math.random()*12:edge-sf+gauss()/0.575*sd;return clamp((land-ly)/80,0.3,1)}
function cpuKick(){const type=kick.type,goal=kick.goal,ly=ydOf(kick.sy);
  if(isCPU()&&type==='ko'&&!cfg.noOnside&&period>=nPeriods()&&!ot&&clock<150&&score[team]<score[1-team]&&score[1-team]-score[team]<=16){kick.onside=true;say(name(team)+' lines up for an onside kick',GOLD)}
  if(isCPU())later(()=>{if(state!=='kick'||!isCPU())return;const p=type==='ko'&&kick.onside?onsideP(ly):type==='ko'?koP(ly):type==='punt'?clamp((90-ly)/70*(1+gauss()*0.1*df),0.2,1):clamp(kick.need*(1.04+0.07*Math.min(1,df)+(Math.random()-0.5)*0.22*df),0.2,1),ang=(goal?0:kick.aim)+(kick.onside?gauss()*0.04:gauss()*(goal?0.03:0.07)*df);doKick(Math.sin(ang)*p*H*0.45,-Math.cos(ang)*p*H*0.45)},hurry()?150:1100);
}
function doKick(dx,dy){
  if(dy>-12)return;
  penStop=false;clockStopped=false;
  const k=kick,p=Math.min(1,Math.hypot(dx,dy)/(H*0.45));let ang=Math.atan2(dx,-dy);
  if(k.type==='fg')kstat(b=>{b.fga++;b[fgB(k.yds)+'a']++});if(k.type==='pat')kstat(b=>b.xpa++);
  if(k.goal)ang+=k.aim;
  if(!k.goal){
    let land=ydOf(k.sy)+p*(k.type==='ko'?(k.onside?30:80):70),lat=(k.sx-T.x0)/T.w+Math.tan(ang)*1.4;
    const x1=T.x0+lat*T.w,y1=Math.max(4,yOf(land)),peak=Math.min(H*0.18,Math.hypot(x1-k.sx,y1-k.sy)*0.22),Kf=(u,x,y,z,arc=0,a=1)=>({u,x,y,z,arc,a});
    let keys=[Kf(0,k.sx,k.sy,0),Kf(1,x1,y1,0,peak)],note=null;const yG=yOf(END);
    if(y1<yG){ // carries past the end line: check the goalposts on the way through
      const fc=(k.sy-yG)/(k.sy-y1),xc=k.sx+(x1-k.sx)*fc,zc=peak*Math.sin(Math.PI*fc),hw=W*0.09,pw=Math.max(4,U*0.45),bar=2.5*U,top=14.5*U;
      const hitUp=[W/2-hw,W/2+hw].some(px=>Math.abs(xc-px)<pw*1.6)&&zc<top,hitBar=Math.abs(xc-W/2)<hw&&Math.abs(zc-bar)<0.7*U,hitStem=Math.abs(xc-W/2)<pw*1.6&&zc<bar;
      if(hitUp||hitBar||hitStem){note='Off the goal post!';var post=true;const sg=xc<W/2?-1:1;keys=[Kf(0,k.sx,k.sy,0),Kf(fc,xc,yG,zc,Math.max(0,peak*Math.sin(Math.PI*fc/2)-zc/2)),Kf(1,xc+sg*U*2.5,yG+4*U,0,1.5*U)];land=END-4}
      else var fadeFrom=fc;
    }
    k.fly={t:0,p,land,lat,keys,peak,note,fadeFrom,post:!!post};
  }else{
    const sd=0.018+0.0028*Math.max(0,k.yds-20)+0.35*Math.max(0,p-k.need),err=ang+gauss()*sd-k.aim;
    k.fly=goalFlight(k,p,err);
  }
  k.drag=null;state='kickfly';buzz(20);try{PF.AUD&&PF.AUD.sfx&&PF.AUD.sfx('kick')}catch(_){}setStatus();
}
/* Goal kicks fly through keyframes. dev = where the ball crosses the end line, in post widths
   (|dev| 1 = right on an upright). Near-miss power clips the crossbar; near-miss aim clips an upright. */
function goalFlight(k,p,err){
  const dev=err/k.tol,sg=dev<0?-1:1,ad=Math.abs(dev),yG=yOf(END),hw=W*0.09,sx=k.sx,sy=k.sy;
  const ex=W/2+clamp(dev,-5,5)*hw,D=Math.hypot(ex-sx,yG-sy),Hc=clamp(3.5*U+D*0.1,4*U,11*U),K=(u,x,y,z,arc=0,a=1)=>({u,x,y,z,arc,a});
  const at=f=>[sx+(ex-sx)*f,sy+(yG-sy)*f],start=K(0,sx,sy,0);
  let keys,good,short=false,msg=null;
  if(p<k.need*0.97){short=true;good=false;const f=Math.min(0.85,p/k.need*0.85),[x,y]=at(f);keys=[start,K(1,x,y,0,D*f*0.32)]}
  else if(p<k.need*1.03&&ad<1.05){good=p>=k.need;const [bx]=[W/2+clamp(dev,-0.9,0.9)*hw];
    keys=[start,K(0.62,bx,yG,2.5*U,D*0.12)].concat(good?[K(1,bx,yG-6*U,1.5*U,2*U,0)]:[K(1,bx+(Math.random()-0.5)*hw*0.6,yG+4*U,0,2.5*U)]);
    msg=good?'Off the crossbar... and over! Good!':'Off the crossbar! No good.'}
  else if(ad>0.88&&ad<1.12){good=ad<1;const px=W/2+sg*hw;
    keys=[start,K(0.6,px,yG,Hc*0.8,D*0.12)].concat(good?[K(1,px-sg*hw*0.5,yG-7*U,Hc*0.7,U,0)]:[K(1,px+sg*hw*0.9,yG+5*U,0,2*U)]);
    msg=good?'Doink! Off the upright... and in!':'Doink! Off the upright, no good.'}
  else{good=ad<1;keys=[start,K(0.62,ex,yG,Hc,D*0.12),K(1,ex+(ex-sx)*0.4,yG+(yG-sy)*0.4,Hc+2*U,U,0)]}
  return{t:0,good,short,msg,keys,peak:Hc*1.4};
}
/* Where a kicked ball comes to rest: its corners (the ball spins as it flies, so use its final angle). */
/* where the return team would set the ball down: if any part of it sits in their end zone, it's a touchback */
const inEZ=land=>land+0.5*R/U>=100-lt();
function landFoot(f){const v=verts({x:T.x0+f.lat*T.w,y:yOf(f.land),a:-Math.PI/2+9}),ys=v.map(p=>ydOf(p[1])),xs=v.map(p=>p[0]);
  return{hi:Math.max(...ys),lo:Math.min(...ys),oob:xs.some(x=>x<T.x0+SL||x>T.x1-SL)}}
function endKick(){
  const k=kick,f=k.fly;state='pause';
  if(k.type==='ko'){
    const ft=landFoot(f),oob=ft.oob&&!f.post&&ft.hi<100-lt()&&!inEZ(f.land);/* any part in the end zone is a touchback, even if it also clips the sideline */
    if(k.onside){const ok=!ft.oob&&ft.hi>=ONS-lt()&&ft.lo<=ONS+lt();/* hang it over the line at your own 45: part over, part not */
      if(ok){say('Onside kick recovered!',TC(team),true);buzz([40,60,40]);change(team,f.land,T.x0+f.lat*T.w)}
      else if(ft.oob){say('Onside kick out of bounds');change(1-team,100-Math.min(f.land,99),W/2)}
      else{say(f.land<50?'Onside kick too short. Their ball':'Onside kick too long. Their ball');change(1-team,Math.max(1,100-f.land),T.x0+(1-f.lat)*T.w)}
      return}
    const tb=!oob&&(f.post||ft.hi>=100-lt()||inEZ(f.land)),st=oob?40:tb?35:Math.max(1,Math.round(100-f.land));kstat(b=>{b.ko++;b.kost+=st;if(tb)b.kotb++});
    if(oob){say('Kickoff out of bounds');change(1-team,40,W/2)}
    else if(tb){say(f.note?f.note+' Touchback':'Touchback');change(1-team,35,W/2)}
    else{say(`Lands at the ${spotName(100-f.land).replace('own ','')}`);change(1-team,100-f.land,T.x0+(1-f.lat)*T.w)}
    return;
  }
  if(k.type==='punt'){
    const ly=ydOf(k.sy),ft=landFoot(f),oob=ft.oob&&!f.post,tb=f.post||ft.hi>=100-lt()||inEZ(f.land),st=tb?20:Math.max(1,Math.round(100-f.land));kstat(b=>{b.pn++;b.pny+=Math.round(Math.min(f.land,110)-ly);b.pst+=st;if(tb&&!oob)b.ptb++;else if(st<20)b.pi20++});
    if(oob){say('Punt out of bounds');change(1-team,tb?20:Math.max(1,Math.round(100-f.land)),W/2)}
    else if(tb){say(f.note?f.note+' Touchback':'Touchback');change(1-team,20,W/2)}
    else{say(`Punt downed at the ${spotName(100-f.land).replace('own ','')}`);change(1-team,100-f.land,T.x0+(1-f.lat)*T.w)}
    return;
  }
  if(f.good){
    if(k.type==='fg')kstat(b=>{b.fgm++;b[fgB(k.yds)+'m']++;b.flg=Math.max(b.flg,k.yds)});else kstat(b=>b.xpm++);
    if(addScore(k.type==='pat'?1:3,f.msg||(k.type==='pat'?'PAT is good!':'Field goal is good!')))return;
    later(()=>kickoff(team),1600);return}
  say(f.msg||(f.short?'Short. No good.':'Wide. No good.'));setStatus();
  if(k.type==='pat')later(()=>kickoff(team),1600);
  else change(1-team,100-ydOf(k.sy),W-k.sx);
}

/* ---------- CPU ---------- */
/* With the clock running and only a few seconds left, the computer snaps fast instead of letting time run out. */
const hurry=()=>!clockStopped&&!expired&&clock<8;
function cpuTurn(){
  if(!isCPU()||state!=='aim')return;setStatus();
  {const late=(ot||period>=nPeriods())&&clock<90;milk=(late&&score[team]<score[1-team])?0:3}
  if(!expired&&!clockStopped&&tos[team]>0&&((clock<20&&score[team]<score[1-team])||(clock<8&&!ot&&period===halfAt()))){tos[team]--;clockStopped=true;say('Timeout '+name(team));setStatus()}
  later(()=>{
    if(state!=='aim'||!isCPU())return;
    const yd=ydOf(ball.y),reach=VMAX0*VMAX0/(2*A)/U*0.92,reachMax=VMAX*VMAX/(2*A)/U*0.98,L=classic?[[T.x0+T.w*0.3,T.x1-T.w*0.3]]:lanes(team).L;
    // Pick a zone on the ball's own side of the defenders' strip (crossing it only adds risk), and aim a little
    // away from the strip so a slightly-off flick doesn't stop in it.
    const laneX=()=>{const dz=classic?null:lanes(team).dead;let C=L;
      if(dz&&dz[1]-dz[0]>1){const side=ball.x<(dz[0]+dz[1])/2?-1:1,Sd=L.filter(l=>side<0?l[1]<=dz[0]+0.5:l[0]>=dz[1]-0.5);if(Sd.length)C=Sd}
      const w=C.map(l=>l[1]-l[0]);let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while(r>w[i]&&i<w.length-1){r-=w[i];i++}
      const l=C[i],c=(l[0]+l[1])/2;if(!dz||dz[1]-dz[0]<=1)return c;const m=(dz[0]+dz[1])/2;return clamp(c+(c<m?-1:1)*(l[1]-l[0])*0.15,T.x0+R*1.2,T.x1-R*1.2)};
    const aim=(tyd,tx,noise=0.11,far=false)=>{const dx=tx-ball.x,dy=yOf(tyd)-ball.y,dist=Math.hypot(dx,dy);
      const d=Math.min(dist,(far?reachMax:reach)*U)*(1+gauss()*noise*df),an=Math.atan2(dy,dx)+gauss()*0.04*df,v=Math.sqrt(2*A*Math.max(d,1));
      aimPreview={vx:Math.cos(an)*v,vy:Math.sin(an)*v};setStatus();later(()=>{if(state==='aim'&&isCPU())launch(aimPreview.vx,aimPreview.vy)},hurry()?150:700)};
    const goLine=line=>{const gap=line-yd,tip=R*0.35/U;
      if(gap>9&&!lastDown()&&Math.random()<Math.min(1,1.6-df*0.35))return aim(line-3-Math.random()*3,laneX(),0.08);
      aim(line-tip,laneX(),0.07)};
    if(play==='conv')return aim(100-R*0.35/U,laneX(),0.07);
    const fgy=100-yd+EZ+7,fg=()=>{say(name(team)+' tries a field goal');later(()=>beginKick('fg'),hurry()?120:900)};
    // game situation: how far behind, and how much time is left in the half and the game
    const lead=score[team]-score[1-team],lastP=!ot&&period>=nPeriods(),halfEnd=ot||period===halfAt()||lastP,
      left=ot?clock:(nPeriods()-period)*cfg.perMin*60+clock,
      needTD=lastP&&lead<-3&&lead>=-8, // a field goal doesn't help
      scoresNeeded=lead<0?Math.ceil(-lead/8):0, // each comeback score takes roughly 35 seconds, counting the other team's turn
      desperate=(lastP&&lead<0&&(clock<cfg.perMin*60*0.5||clock<scoresNeeded*35+20))||(lastP&&lead<-8&&clock<cfg.perMin*60*0.8)||(ot&&lead<0),
      fgHelps=!(lastP&&lead<-3)&&!(ot&&lead<-3),
      buzzer=halfEnd&&clock<=4&&!expired; // last snap of the half or game: 4 seconds or less, no time for two plays
    // The last snap or two of a half or the game. Tested over many simmed games: a field goal from anywhere goes in
    // about a third of the time even from 80-90 yards. A one-flick touchdown is a max-effort flick (the same extra
    // range people get by pulling past full), so it can come from anywhere, even the computer's own 1, but the longer
    // it is the less often it lands. So: down 0-3 at the end, kick it from wherever. Need a touchdown, go for
    // it in one flick. End of the half: take the sure field goal if it's close, otherwise the one-flick touchdown.
    const tipB=R*0.35/U,bomb=()=>{if(100-yd>reach)say(name(team)+' goes for it all!');aim(100-tipB,laneX(),0.07,true)},canB=play!=="conv",endG=lastP&&!ot,endH=!ot&&period===halfAt();
    /* Only the last 2-4 seconds of a half: no time to drive, so it's one flick or one kick. */
    if(play!=='conv'&&clock<=4&&!expired&&(endG||endH)){
      if(endG&&lead>=-3&&lead<=0)return fg();
      if(endG&&lead<-3&&canB)return bomb();
      if(endH){if(lead<=-21)return bomb();return fg()} // first half: take the field goal unless already down 3 TDs
    }
    // Down three touchdowns (21+) with 30 seconds or less in the game: no time to drive for all of them, so every
    // snap is a one-flick try. Anything less, and in overtime, it drives down the field normally.
    if(endG&&canB&&lead<=-21&&clock<=30)return bomb();
    if(phase===1){
      const toGo=50-yd;
      if(buzzer&&fgy<=50&&fgHelps)return fg();
      if(lastDown()&&toGo>8&&!desperate){
        if(fgy<=48&&fgHelps)return fg();
        say(name(team)+' punts');later(()=>beginKick('punt'),900);return}
      return goLine(50);
    }
    const toGoal=100-yd;
    // Only kick on the last down, or when the clock is about to run out on the half or game.
    // On the last down, compare the expected points: going for it (about 60% from inside the 10,
    // dropping off with distance) against a field goal (about 85% short, 55% from the mid-40s).
    const pTD=toGoal<10?0.6:toGoal<15?0.4:toGoal<20?0.28:toGoal<30?0.18:0.1,pFG=fgy<=30?0.85:fgy<=40?0.7:fgy<=46?0.55:0,
      winningKick=lastP&&lead>=-3&&lead<=0&&clock<45; // a field goal ties or wins it late
    if(pFG&&fgHelps&&(buzzer||(lastDown()&&!desperate&&!needTD&&(winningKick||pFG*3>pTD*7))))return fg();
    goLine(100);
  },hurry()?150:cfg.human[1-team]&&tos[1-team]>0&&!clockStopped&&!expired?1500:800);
}

/* ---------- loop ---------- */
function flyPos(){
  if(!kick||!kick.fly||!(state==='kickfly'||state==='pause'))return null;
  const f=kick.fly,t=f.t;
  if(f.keys){let i=1;while(i<f.keys.length-1&&t>f.keys[i].u)i++;const a=f.keys[i-1],b=f.keys[i],s=clamp((t-a.u)/((b.u-a.u)||1),0,1);
    return{x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s,lift:Math.max(0,a.z+(b.z-a.z)*s+b.arc*Math.sin(Math.PI*s)),t,alpha:(a.a+(b.a-a.a)*s)*(f.fadeFrom!=null&&t>f.fadeFrom?Math.max(0,1-(t-f.fadeFrom)/Math.max(0.05,(1-f.fadeFrom)*0.6)):1)}}
  return{x:f.x0+(f.x1-f.x0)*t,y:f.y0+(f.y1-f.y0)*t,lift:Math.sin(Math.PI*t)*f.peak,t,alpha:1};
}
function step(dt){
  if(toast)toast.t+=dt;
  if(replay){replay.t+=dt;if(replay.t>=replay.dur+0.6){const r=replay;replay=null;setStatus();if(r.done)r.done()}return}
  if(chWin>0){chWin-=dt;if(chWin<=0){chWin=0}setStatus();return}
  for(const q of queue.splice(0)){q.t-=dt;if(q.t<=0)q.fn();else queue.push(q)}
  if(live&&!cfg.tdArcade&&!expired&&!clockStopped&&!penStop&&!dead&&!['over','choice','period','idle'].includes(state)&&play!=='conv'&&!(state==='kick'&&kick&&(kick.type==='pat'||kick.type==='ko'||kick.k3))){clock-=dt;
    // a computer defense that's behind late stops you from bleeding the clock: it calls timeout soon after you line up
    if(state==='aim'&&!isCPU()&&!cfg.human[1-team]&&play==='normal'){aimHold+=dt;const d=1-team,lag=score[team]-score[d];
      if(aimHold>0.6&&tos[d]>0&&!ot&&period>=nPeriods()&&lag>0&&lag<=16&&clock<Math.min(90,cfg.perMin*60*0.5)&&clock>2){
        tos[d]--;clockStopped=true;milk=0;pc=pcMax;say('Timeout '+name(d)+' (defense)',TC(d));setStatus()}}else aimHold=0;
    // the computer milks about 3 extra seconds before each snap; the clock just runs fast so you don't wait
    if(milk>0&&state==='aim'&&isCPU()&&!paused){const d=Math.min(milk,dt*7);clock-=d;milk-=d}
    if(clock<=0){clock=0;expired=true;
      // no snap yet: the period is over, no more plays. A play already in the air gets finished.
      if(state==='aim'||state==='kick'){const k0=state==='kick'?kick:null;drag=null;aimPreview=null;if(kick)kick.drag=null;state='pause';
        endPeriod(k0?()=>{kick=k0;state='kick';setStatus();cpuKick()}:()=>{state='aim';setStatus();cpuTurn()})}
      }}
  if(state==='moving'){
    const sp=Math.hypot(ball.vx,ball.vy),ns=Math.max(0,sp-A*dt);
    if(sp>0){ball.vx*=ns/sp;ball.vy*=ns/sp}
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.a+=ball.va*dt;ball.va*=Math.exp(-2.5*dt);if(rec.length<2000)rec.push([ball.x,ball.y,ball.a,dt]);
    if(ball.y<R||ball.y>WH-R){ball.y=clamp(ball.y,R,WH-R);ball.vx=ball.vy=0}
    if(classic&&cfg.falloff){if(ball.x<T.x0||ball.x>T.x1||ball.y<T.y0||ball.y>T.y1){fall=0.001;state='pause';buzz(60);
      if(ball.y<T.y0&&play==='conv'){intercept('Off the table!')}else intercept('Off the table! Turnover');return}}
    else if(classic){if(ball.x<T.x0+R*0.5||ball.x>T.x1-R*0.5){ball.x=clamp(ball.x,T.x0+R*0.5,T.x1-R*0.5);ball.vx*=-0.6;ball.vy*=0.85}}
    else if(verts(ball).some(v=>v[0]<T.x0+SL||v[0]>T.x1-SL)){outOfBounds();return}
    if(state==='moving'&&Math.hypot(ball.vx,ball.vy)===0)settle();
  }
  if(fall>0&&fall<1){fall=Math.min(1,fall+dt*2.2);ball.x+=ball.vx*dt*0.3;ball.y+=ball.vy*dt*0.3}
  if(state==='kickfly'){kick.fly.t+=dt/1.15;if(kick.fly.t>=1){kick.fly.t=1;endKick()}}
  if(ball){const fp=flyPos(),goal=kick&&kick.goal&&(state==='kick'||state==='kickfly'||(state==='pause'&&fp));let tc,tz=1;
    if(goal){tc=cam}
    else if(!fp&&los&&state==='aim'&&!dead){
      /* see what you're aiming at: keep the ball low enough to pull back (68% down) and the target line near the top.
         If both don't fit, zoom out just enough (never below 60%). */
      const ty=yOf((play==='conv'||phase===2)?100:50),span=ball.y-ty;tz=span>0?clamp(0.56*H/span,0.6,1):1;
      tc=tz<1?ball.y-0.68*H/tz:Math.max(ball.y-H*0.68,Math.min(ball.y-H*0.55,ty-H*0.12));tc=clamp(tc,0,Math.max(0,WH-H/tz))}
    else if(!fp&&(state==='moving'||state==='pause')&&!kick){
      /* a calm camera: same zoom as when you snapped it; it holds still while the ball slides and only drifts near the edges */
      tz=zoom;const sy=(ball.y-cam)*zoom,lo=H*0.2,hi=H*0.8;tc=clamp(sy<lo?ball.y-lo/zoom:sy>hi?ball.y-hi/zoom:cam,0,Math.max(0,WH-H/zoom))}
    else tc=clamp(fp?fp.y-H*0.5:ball.y-(state==='kick'?H*0.78:H*0.55),0,WH-H);
    const sy2=(ball.y-cam)*zoom,edge=sy2<H*0.08||sy2>H*0.92,k=Math.min(1,dt*(state==='moving'?(edge?9:3):state==='aim'||state==='pause'?1.6:4));/* a slow, gentle re-center before each snap */cam+=(tc-cam)*k;zoom+=(tz-zoom)*k}
  /* play clock: runs before the snap and before a field goal or punt, resets each new snap */
  const PCS=['aim','kick','choice'],pcOn=pcMax>0&&live&&(state==='aim'||(state==='kick'&&kick&&(kick.type==='fg'||kick.type==='punt')));
  if(PCS.includes(state)&&!PCS.includes(pcPrev))pc=pcMax;pcPrev=state;
  if(pcOn){pc-=dt;if(pc<=0)delayOfGame()}
  const pe=$('gPC');pe.textContent=pcOn?`Play clock ${Math.max(0,Math.ceil(pc))}`:'';pe.classList.toggle('low',pcOn&&pc<=5);
  $('gClk').textContent=cfg.tdArcade?'':fmtClock()+(clockStopped||penStop||dead?' ⏸':'');
}

/* ---------- drawing ---------- */
/* ---------- paper ball designs ---------- */
PF.BALLS={notebook:'Notebook',graph:'Graph paper',dollar:'Dollar bill',news:'Newspaper',glow:'Glow in the dark',sticky:'Sticky note',receipt:'Receipt',gold:'Gold foil',camo:'Camo',pink:'Pink notebook'};
/* store: Notebook is free, the rest are bought one at a time or all together */
/* Classic tables: Kitchen, Cafeteria and Cubicle are free; the rest are for sale, one at a time or all together. */
PF.TABLE_PRICE={dorm:0.99,classroom:0.99,library:1.99,diner:1.99,bar:1.99};PF.TABLE_BUNDLE=4.99;
PF.tablesOwned=()=>{try{return JSON.parse(localStorage.getItem('pf-tables-owned')||'[]')}catch(e){return []}};
PF.tableOwned=k=>!PF.TABLE_PRICE[k]||PF.tablesOwned().includes(k);
PF.tableBuy=ks=>{try{const o=new Set(PF.tablesOwned());ks.forEach(k=>o.add(k));localStorage.setItem('pf-tables-owned',JSON.stringify([...o]))}catch(e){}};
PF.BALL_PRICE={graph:0.99,pink:0.99,sticky:0.99,receipt:0.99,news:0.99,dollar:1.99,camo:1.99,glow:2.99,gold:2.99};PF.BALL_BUNDLE=7.99;
PF.ballsOwned=()=>{try{return JSON.parse(localStorage.getItem('pf-balls-owned')||'[]')}catch(e){return []}};
PF.ballOwned=k=>k==='notebook'||PF.ballsOwned().includes(k);
PF.ballBuy=ks=>{try{const o=new Set(PF.ballsOwned());ks.forEach(k=>o.add(k));localStorage.setItem('pf-balls-owned',JSON.stringify([...o]))}catch(e){}};
const ballSkin=()=>{try{const k=localStorage.getItem('pf-ball');return PF.BALLS[k]&&PF.ballOwned(k)?k:'notebook'}catch(e){return 'notebook'}};
/* paints the inside of the ball (already clipped to the triangle, centered and rotated) */
function paintBall(c,k,r,s){const L=(col,w=1)=>{c.strokeStyle=col;c.lineWidth=w},line=(x1,y1,x2,y2)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
  const base={notebook:'#fbfbf7',graph:'#fbfbf7',dollar:'#d6e6c8',news:'#ebe6da',glow:'#0e1a12',sticky:'#ffe66d',receipt:'#fdfdfb',gold:'#d4af37',camo:'#6b7a45',pink:'#ffe3ec'}[k]||'#fbfbf7';
  c.fillStyle=base;c.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4);
  if(k==='notebook'||k==='pink'){L(k==='pink'?'rgba(230,90,150,.55)':'rgba(80,140,220,.55)');for(let i=-r;i<r;i+=s/6)line(i,-r,i,r);L('rgba(225,70,70,.6)');line(-r*0.15,-r,-r*0.15,r)}
  else if(k==='graph'){L('rgba(80,140,220,.4)',0.8);for(let i=-r;i<r;i+=s/9){line(i,-r,i,r);line(-r,i,r,i)}}
  else if(k==='dollar'){L('rgba(40,90,40,.55)',1.2);c.strokeRect(-r*0.55,-r*0.5,r*1.1,r*1);c.fillStyle='rgba(40,90,40,.25)';c.beginPath();c.ellipse(0,0,r*0.22,r*0.28,0,0,6.29);c.fill();
    c.fillStyle='rgba(30,75,30,.85)';c.font=`900 ${Math.max(6,r*0.42)}px Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.save();c.rotate(Math.PI/2);c.fillText('$1',0,0);c.restore()}
  else if(k==='news'){c.fillStyle='rgba(30,30,30,.75)';c.fillRect(-r,-r*0.1,r*2,r*0.12);c.fillStyle='rgba(60,60,60,.35)';for(let i=-r;i<r;i+=s/11)c.fillRect(i,-r,s/22,r*2);}
  else if(k==='glow'){c.shadowColor='#6dff8a';c.shadowBlur=6;L('rgba(110,255,140,.9)',1.2);for(let i=-r;i<r;i+=s/5)line(i,-r,i,r);c.shadowBlur=0}
  else if(k==='sticky'){const g=c.createLinearGradient(-r,0,r,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(160,120,0,.18)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.fillStyle='rgba(40,60,140,.6)';c.font=`${Math.max(5,r*0.32)}px 'Permanent Marker',cursive`;c.textAlign='center';c.textBaseline='middle';c.save();c.rotate(Math.PI/2);c.fillText('TD!',0,0);c.restore()}
  else if(k==='receipt'){c.fillStyle='rgba(70,70,70,.45)';for(let i=-r*0.9;i<r*0.9;i+=s/8)c.fillRect(i,-r*0.6,s/40,r*(0.6+((i*7)%5)/10));L('rgba(70,70,70,.5)',1);c.setLineDash([2,2]);line(r*0.55,-r,r*0.55,r);c.setLineDash([])}
  else if(k==='gold'){const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#a67c00');g.addColorStop(0.45,'#ffe9a0');g.addColorStop(0.55,'#f5d061');g.addColorStop(1,'#8c6b00');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);L('rgba(255,255,255,.35)',0.8);for(let i=-r;i<r;i+=s/7)line(i,-r,i+r*0.3,r)}
  else if(k==='camo'){[['#4b5a2f',0.3,-0.2,0.35],['#8a8f5a',-0.35,0.25,0.3],['#3a3122',0.1,0.45,0.25],['#a3a06a',-0.1,-0.5,0.28],['#4b5a2f',0.55,0.35,0.22]].forEach(([col,x,y,rr])=>{c.fillStyle=col;c.beginPath();c.ellipse(x*r,y*r,rr*r*1.3,rr*r*0.8,x*3,0,6.29);c.fill()})}}
function tri(x,y,a,s,shadow){
  const r=s/Math.sqrt(3),v=verts({x,y,a},r),k=ballSkin();
  if(shadow){ctx.fillStyle='rgba(0,20,5,.3)';ctx.beginPath();v.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0]+4,p[1]+6));ctx.fill()}
  ctx.save();if(k==='glow'){ctx.shadowColor='rgba(110,255,140,.8)';ctx.shadowBlur=14}ctx.beginPath();v.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();
  ctx.fillStyle='#fbfbf7';ctx.fill();ctx.shadowBlur=0;ctx.clip();
  ctx.translate(x,y);ctx.rotate(a);paintBall(ctx,k,r,s);
  ctx.restore();
  const ec=k==='glow'?'rgba(110,255,140,.95)':k==='gold'?'rgba(120,90,10,.8)':'rgba(60,50,40,.55)';
  ctx.strokeStyle=ec;ctx.lineWidth=1.5;ctx.beginPath();v.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();ctx.stroke();
  ctx.strokeStyle=k==='glow'?'rgba(110,255,140,.4)':'rgba(60,50,40,.25)';ctx.beginPath();ctx.moveTo(v[0][0],v[0][1]);ctx.lineTo((v[1][0]+v[2][0])/2,(v[1][1]+v[2][1])/2);ctx.stroke();
}
/* a preview of a design for the picker */
PF.ballPreview=(cv,k)=>{const c=cv.getContext('2d'),W0=cv.width,H0=cv.height;c.clearRect(0,0,W0,H0);const s=Math.min(W0,H0)*0.78,r=s/Math.sqrt(3),x=W0/2,y=H0*0.56,a=-Math.PI/2,v=[0,1,2].map(i=>[x+Math.cos(a+i*2.0944)*r,y+Math.sin(a+i*2.0944)*r]);
  c.save();c.beginPath();v.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath();if(k==='glow'){c.shadowColor='rgba(110,255,140,.8)';c.shadowBlur=14}c.fillStyle='#fbfbf7';c.fill();c.shadowBlur=0;c.clip();c.translate(x,y);c.rotate(a);paintBall(c,k,r,s);c.restore();
  c.strokeStyle=k==='glow'?'rgba(110,255,140,.95)':'rgba(60,50,40,.6)';c.lineWidth=2;c.beginPath();v.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath();c.stroke()};
function text(t,x,y,size,col,rot=0,font="'Permanent Marker',cursive"){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.font=`${size}px ${font}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(t,0,0);ctx.restore()}
function hline(y,col,w){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(T.x0,y);ctx.lineTo(T.x1,y);ctx.stroke()}
function goalPost(yg){
  const hw=W*0.09,yc=yg-2.5*U,top=yc-12*U,pw=Math.max(4,U*0.45);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(W/2-hw+5,yg-2,hw*2,4);
  const bar=(x,y,w,h)=>{ctx.fillStyle=GOLD;ctx.fillRect(x,y,w,h);ctx.fillStyle='rgba(120,90,0,.35)';ctx.fillRect(x+w*0.6,y,w*0.4,h)};
  bar(W/2-pw/2,yc,pw,yg-yc);bar(W/2-hw-pw/2,yc-pw/2,hw*2+pw,pw);bar(W/2-hw-pw/2,top,pw,yc-top);bar(W/2+hw-pw/2,top,pw,yc-top);
  ctx.fillStyle='#e0412f';ctx.fillRect(W/2-hw-pw/2,top,pw,4);ctx.fillRect(W/2+hw-pw/2,top,pw,4);
}
function seeded(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function drawBackdrop(){
  const bd=PF.BACKDROPS[cfg.backdrop]||PF.BACKDROPS.kitchen,y0=cam-10,h=H/zoom+20,x0=-W,w=W*3;
  if(bd.floor==='tile'){ctx.fillStyle='#efe6d2';ctx.fillRect(x0,y0,w,h);const s=44;ctx.fillStyle='#c5643f';
    for(let y=Math.floor(y0/s)*s;y<y0+h;y+=s)for(let x=Math.floor(x0/s)*s;x<x0+w;x+=s)if(((x/s)+(y/s))%2===0)ctx.fillRect(x,y,s,s)}
  else if(bd.floor==='lino'){ctx.fillStyle='#8fa1a8';ctx.fillRect(x0,y0,w,h);ctx.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<600;i++){const x=x0+seeded(i)*w,y=Math.floor(y0/400)*400+seeded(i+999)*(h+800);ctx.fillRect(x,y,3,3)}}
  else if(bd.floor==='carpet'){ctx.fillStyle='#4b5866';ctx.fillRect(x0,y0,w,h);ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=2;for(let y=Math.floor(y0/6)*6;y<y0+h;y+=6){ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+w,y);ctx.stroke()}
    ctx.fillStyle='#8a8f96';ctx.fillRect(x0,T.y0-20*U,w,6*U);ctx.fillStyle='#6f757c';ctx.fillRect(x0,T.y0-14*U,w,1.2*U)}
  else if(bd.floor==='classtile'){ctx.fillStyle='#e9e6dc';ctx.fillRect(x0,y0,w,h);const s=40;ctx.strokeStyle='rgba(120,120,110,.25)';ctx.lineWidth=1;for(let y=Math.floor(y0/s)*s;y<y0+h;y+=s){ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+w,y);ctx.stroke()}for(let x=Math.floor(x0/s)*s;x<x0+w;x+=s){ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y0+h);ctx.stroke()}
    ctx.fillStyle='rgba(110,110,100,.18)';for(let i=0;i<500;i++)ctx.fillRect(x0+seeded(i)*w,Math.floor(y0/400)*400+seeded(i+77)*(h+800),2,2)}
  else if(bd.floor==='libcarpet'){ctx.fillStyle='#5e1a1f';ctx.fillRect(x0,y0,w,h);ctx.strokeStyle='rgba(212,170,90,.22)';ctx.lineWidth=2;const s=70;for(let y=Math.floor(y0/s)*s;y<y0+h;y+=s)for(let x=Math.floor(x0/s)*s;x<x0+w;x+=s){ctx.beginPath();ctx.moveTo(x+s/2,y+8);ctx.lineTo(x+s-8,y+s/2);ctx.lineTo(x+s/2,y+s-8);ctx.lineTo(x+8,y+s/2);ctx.closePath();ctx.stroke()}}
  else if(bd.floor==='checker'){ctx.fillStyle='#f2efe8';ctx.fillRect(x0,y0,w,h);const s=36;ctx.fillStyle='#1d1d1d';for(let y=Math.floor(y0/s)*s;y<y0+h;y+=s)for(let x=Math.floor(x0/s)*s;x<x0+w;x+=s)if(((x/s)+(y/s))%2===0)ctx.fillRect(x,y,s,s)}
  else if(bd.floor==='planks'){ctx.fillStyle='#2a1a10';ctx.fillRect(x0,y0,w,h);ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=2;const s=34;for(let x=Math.floor(x0/s)*s;x<x0+w;x+=s){ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y0+h);ctx.stroke();const off=seeded(x)*200;for(let y=Math.floor((y0-off)/220)*220+off;y<y0+h;y+=220){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s,y);ctx.stroke()}}}
  else{ctx.fillStyle='#2f2a3a';ctx.fillRect(x0,y0,w,h);ctx.fillStyle='rgba(200,80,90,.25)';for(let y=Math.floor(y0/60)*60;y<y0+h;y+=60)ctx.fillRect(x0,y,w,20)}
}
/* little details on each table: all flat, printed on the surface, so they never get in the ball's way */
function tableDeco(k,x0,w){const X=f=>x0+w*f,ring=(x,y,r,c,lw=3)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(x,y,r,0.3,6.0);ctx.stroke()},
  rr=(x,y,ww,hh,a,fill,stroke)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(-ww/2,-hh/2,ww,hh,Math.min(ww,hh)*0.12);ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()}ctx.restore()},
  scrawl=(t,x,y,sz,a,c)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.font=`${sz}px 'Permanent Marker',cursive`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(t,0,0);ctx.restore()},
  dots=(n,x,y,rx,ry,c,sz=2.2,seed=1)=>{ctx.fillStyle=c;for(let i=0;i<n;i++)ctx.fillRect(x+(seeded(seed*31+i)-0.5)*rx*2,y+(seeded(seed*57+i)-0.5)*ry*2,sz,sz)};
  if(k==='kitchen'){[[0.22,86],[0.78,14]].forEach(([fx,yd])=>{const x=X(fx),y=yOf(yd),r=7*U;ctx.fillStyle='rgba(230,205,150,.55)';ctx.beginPath();ctx.ellipse(x,y,r*1.3,r,0,0,6.29);ctx.fill();ctx.strokeStyle='rgba(150,110,50,.35)';ctx.lineWidth=1.2;for(let q=0.3;q<1;q+=0.2){ctx.beginPath();ctx.ellipse(x,y,r*1.3*q,r*q,0,0,6.29);ctx.stroke()}});
    ring(X(0.8),yOf(62),3*U,'rgba(90,50,20,.3)');rr(X(0.2),yOf(36),11*U,7*U,-0.12,'rgba(255,252,240,.85)','rgba(0,0,0,.12)');ctx.fillStyle='rgba(180,60,60,.6)';ctx.font=`${Math.max(9,U*1.2)}px 'Permanent Marker',cursive`;ctx.textAlign='center';ctx.fillText("Grandma's cookies",X(0.2),yOf(37.5));dots(26,X(0.5),yOf(48),w*0.25,4*U,'rgba(120,70,20,.4)',2,3)}
  if(k==='cafeteria'){rr(X(0.24),yOf(80),16*U,11*U,0.05,'rgba(160,175,185,.55)','rgba(90,100,110,.35)');ctx.strokeStyle='rgba(90,100,110,.3)';ctx.lineWidth=1.5;ctx.strokeRect(X(0.24)-6.5*U,yOf(80)-4*U,6*U,8*U);ctx.strokeRect(X(0.24)+0.5*U,yOf(80)-4*U,6*U,8*U);
    rr(X(0.8),yOf(20),4*U,4*U,0.3,'rgba(255,255,255,.9)','rgba(40,90,170,.7)');ctx.fillStyle='rgba(40,90,170,.75)';ctx.fillRect(X(0.8)-2*U,yOf(20)-2*U,4*U,1.2*U);ctx.fillStyle='rgba(120,70,30,.28)';ctx.beginPath();ctx.ellipse(X(0.7),yOf(52),4*U,2.2*U,0.4,0,6.29);ctx.fill();scrawl('MILK',X(0.8),yOf(19.4),Math.max(7,U*0.9),0.3,'rgba(40,90,170,.8)')}
  if(k==='cubicle'){ring(X(0.68),yOf(40),3*U,'rgba(70,40,20,.32)');rr(X(0.3),yOf(30),12*U,15*U,0.1,'rgba(255,255,255,.75)','rgba(0,0,0,.1)');ctx.fillStyle='rgba(60,60,60,.35)';for(let i=0;i<6;i++)ctx.fillRect(X(0.3)-4*U,yOf(30)-5*U+i*1.8*U,8*U*(i%3?1:0.6),0.5*U);scrawl('TPS REPORT',X(0.3),yOf(36.2),Math.max(8,U*1.1),0.1,'rgba(200,40,40,.7)');
    ctx.strokeStyle='rgba(120,130,140,.7)';ctx.lineWidth=1.6;[[0.85,82],[0.88,80]].forEach(([fx,yd])=>{ctx.beginPath();ctx.roundRect(X(fx),yOf(yd),1.2*U,3*U,0.6*U);ctx.stroke()})}
  if(k==='dorm'){rr(X(0.18),yOf(90),18*U,18*U,0.1,'rgba(190,150,95,.75)','rgba(110,80,40,.5)');ctx.fillStyle='rgba(120,70,20,.35)';[[0.15,92],[0.21,88],[0.2,93]].forEach(([fx,yd])=>{ctx.beginPath();ctx.ellipse(X(fx),yOf(yd),1.6*U,1.1*U,0,0,6.29);ctx.fill()});scrawl('PIZZA',X(0.18),yOf(90),Math.max(10,U*2),0.1,'rgba(180,30,30,.55)');
    rr(X(0.76),yOf(28),12*U,16*U,-0.08,'rgba(40,70,120,.75)','rgba(0,0,0,.25)');scrawl('CHEM 101',X(0.76),yOf(28),Math.max(9,U*1.3),-0.08-Math.PI/2,'rgba(255,255,255,.85)');ring(X(0.4),yOf(56),2*U,'rgba(200,220,240,.35)',2)}
  if(k==='classroom'){ctx.fillStyle='rgba(90,60,30,.35)';ctx.fillRect(x0,yOf(99)-1.6*U,w,1.2*U);rr(X(0.7),yOf(99)-1*U,14*U,1.4*U,0,'rgba(245,200,40,.95)');ctx.fillStyle='rgba(240,150,170,.95)';ctx.fillRect(X(0.7)+7*U,yOf(99)-1.7*U,1.6*U,1.4*U);ctx.fillStyle='rgba(60,40,20,.9)';ctx.beginPath();ctx.moveTo(X(0.7)-7*U,yOf(99)-1.7*U);ctx.lineTo(X(0.7)-8.6*U,yOf(99)-1*U);ctx.lineTo(X(0.7)-7*U,yOf(99)-0.3*U);ctx.fill();
    scrawl('A.Y. was here',X(0.27),yOf(70),Math.max(11,U*1.7),-0.15,'rgba(90,55,20,.62)');scrawl('PAPER FOOTBALL 4 LIFE',X(0.62),yOf(26),Math.max(10,U*1.5),0.08,'rgba(40,60,140,.58)');
    ctx.strokeStyle='rgba(40,60,140,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X(0.22),yOf(40),3*U,1.8*U,-0.4,0,6.29);ctx.stroke();ctx.beginPath();ctx.moveTo(X(0.22)-1.5*U,yOf(40)+0.6*U);ctx.lineTo(X(0.22)+1.5*U,yOf(40)-0.6*U);ctx.stroke();dots(30,X(0.55),yOf(84),3*U,2*U,'rgba(240,150,170,.55)',2.5,9)}
  if(k==='library'){const ix=X(0.07),iw=w*0.86,iy=yOf(94),ih=yOf(6)-yOf(94);ctx.fillStyle='rgba(30,80,50,.55)';ctx.fillRect(ix,iy,iw,ih);ctx.strokeStyle='rgba(212,170,90,.75)';ctx.lineWidth=2;ctx.strokeRect(ix,iy,iw,ih);ctx.strokeRect(ix+5,iy+5,iw-10,ih-10);
    const lg=ctx.createRadialGradient(X(0.12),yOf(97),2,X(0.12),yOf(97),w*0.55);lg.addColorStop(0,'rgba(255,230,150,.35)');lg.addColorStop(1,'rgba(255,230,150,0)');ctx.fillStyle=lg;ctx.fillRect(x0,yOf(100),w,yOf(40)-yOf(100));
    [['#7a1f1f',0],['#1f3d7a',1],['#2f5a2a',2]].forEach(([c,i])=>rr(X(0.84),yOf(10)-i*1.6*U,13*U,2.8*U,0.05*(i-1),c,'rgba(0,0,0,.4)'));rr(X(0.3),yOf(12),10*U,5*U,-0.05,'rgba(250,245,230,.9)','rgba(0,0,0,.2)');scrawl('QUIET PLEASE',X(0.3),yOf(12),Math.max(8,U*1.05),-0.05,'rgba(60,40,20,.8)')}
  if(k==='diner'){ctx.strokeStyle='rgba(230,120,80,.35)';ctx.lineWidth=2;for(let i=0;i<40;i++){const x=X(seeded(i+300)),y=yOf(seeded(i+400)*100),a=seeded(i+500)*6.28;ctx.beginPath();ctx.moveTo(x-1.8*U*Math.cos(a),y-1.8*U*Math.sin(a));ctx.quadraticCurveTo(x,y-1.2*U,x+1.8*U*Math.cos(a),y+1.8*U*Math.sin(a));ctx.stroke()}
    dots(80,X(0.5),yOf(50),w*0.5,45*U,'rgba(40,90,80,.25)',2.5,4);ctx.fillStyle='#d42a1f';ctx.beginPath();ctx.arc(X(0.86),yOf(94),2.2*U,0,6.29);ctx.fill();ctx.fillStyle='#f2c230';ctx.beginPath();ctx.arc(X(0.92),yOf(91),2.2*U,0,6.29);ctx.fill();
    rr(X(0.12),yOf(92),9*U,5*U,0,'rgba(200,205,210,.95)','rgba(90,95,100,.7)');ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(X(0.12)-3*U,yOf(92)-1.2*U,6*U,2.4*U);
    ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(X(0.78),yOf(22),3*U,0,6.29);ctx.fill();ctx.fillStyle='#5a3418';ctx.beginPath();ctx.arc(X(0.78),yOf(22),2.2*U,0,6.29);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=0.9*U;ctx.beginPath();ctx.arc(X(0.78)+3.6*U,yOf(22),1.1*U,-1.3,1.3);ctx.stroke();
    [[0.3,20],[0.33,18.5]].forEach(([fx,yd],i)=>rr(X(fx),yOf(yd),3.6*U,2.2*U,0.3*i,i?'rgba(240,130,170,.9)':'rgba(255,255,255,.95)','rgba(0,0,0,.15)'))}
  if(k==='bar'){const sh=ctx.createLinearGradient(x0,0,x0+w,0);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(0.5,'rgba(255,220,170,.08)');sh.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=sh;ctx.fillRect(x0,yOf(100),w,yOf(0)-yOf(100));
    const ng=ctx.createRadialGradient(X(0.5),yOf(102),4,X(0.5),yOf(102),w*0.7);ng.addColorStop(0,'rgba(255,60,160,.28)');ng.addColorStop(1,'rgba(255,60,160,0)');ctx.fillStyle=ng;ctx.fillRect(x0,yOf(100),w,yOf(60)-yOf(100));
    [[0.2,78],[0.8,30]].forEach(([fx,yd],i)=>{const x=X(fx),y=yOf(yd);ctx.fillStyle=i?'rgba(230,220,200,.9)':'rgba(200,40,40,.85)';ctx.beginPath();ctx.arc(x,y,3.8*U,0,6.29);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1.5;ctx.stroke();scrawl(i?'IMAGINE ALE':'PAPER IPA',x,y,Math.max(7,U*0.95),0,i?'rgba(120,30,30,.9)':'rgba(255,255,255,.9)')});
    ring(X(0.62),yOf(64),2.6*U,'rgba(255,255,255,.14)',2.5);ring(X(0.35),yOf(44),2.6*U,'rgba(255,255,255,.12)',2.5);dots(10,X(0.55),yOf(14),5*U,3*U,'rgba(200,160,110,.6)',4,6);
    [[0.3,90],[0.7,10]].forEach(([fx,yd])=>{ctx.fillStyle='rgba(200,200,205,.85)';ctx.beginPath();ctx.arc(X(fx),yOf(yd),1.1*U,0,6.29);ctx.fill();ctx.strokeStyle='rgba(120,120,125,.9)';ctx.lineWidth=1;for(let a=0;a<6.28;a+=0.52){ctx.beginPath();ctx.moveTo(X(fx)+Math.cos(a)*1.1*U,yOf(yd)+Math.sin(a)*1.1*U);ctx.lineTo(X(fx)+Math.cos(a)*1.35*U,yOf(yd)+Math.sin(a)*1.35*U);ctx.stroke()}})}
}
function drawTable(){
  const bd=PF.BACKDROPS[cfg.backdrop]||PF.BACKDROPS.kitchen,{x0,y0,w,h}=T;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x0+8,y0+12,w,h);
  ctx.fillStyle=bd.edge;ctx.fillRect(x0-4,y0-4,w+8,h+8);
  const g=ctx.createLinearGradient(x0,y0,x0+w,y0+h);g.addColorStop(0,bd.top[0]);g.addColorStop(1,bd.top[1]);ctx.fillStyle=g;ctx.fillRect(x0,y0,w,h);
  ctx.save();ctx.beginPath();ctx.rect(x0,y0,w,h);ctx.clip();
  if(bd.grain){ctx.strokeStyle=bd.grain;ctx.lineWidth=1.3;for(let i=0;i<70;i++){const xx=x0+(i+0.5)*w/70;ctx.beginPath();ctx.moveTo(xx,y0);for(let yy=y0;yy<=y0+h;yy+=30)ctx.lineTo(xx+Math.sin(yy*0.01+i*1.7)*4+Math.sin(yy*0.003+i)*6,yy);ctx.stroke()}}
  if(bd.speck){ctx.fillStyle=bd.speck;for(let i=0;i<1400;i++)ctx.fillRect(x0+seeded(i)*w,y0+seeded(i+5000)*h,2,2)}
  if(cfg.backdrop==='cubicle'){ctx.fillStyle='rgba(250,230,90,.85)';ctx.fillRect(x0+w*0.06,yOf(72),7*U,7*U);ctx.fillStyle='rgba(120,190,250,.7)';ctx.fillRect(x0+w*0.78,yOf(24),6*U,6*U)}
  tableDeco(cfg.backdrop,x0,w);
  ctx.restore();
  if(!cfg.noFirstDown){ctx.strokeStyle='rgba(40,40,60,.45)';ctx.lineWidth=2;ctx.setLineDash([10,8]);hline(yOf(50),'rgba(40,40,60,.45)',2);ctx.setLineDash([])}
  for(let n=10;n<100;n+=10)if(n!==50){ctx.strokeStyle='rgba(40,40,60,.3)';ctx.lineWidth=1.5;const y=yOf(n);ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+10,y);ctx.moveTo(x0+w-10,y);ctx.lineTo(x0+w,y);ctx.stroke()}
}
function drawField(){
  const {x0,w}=T,def=1-team,isLive=state==='aim'||state==='moving',top=yOf(END),bot=yOf(-EZ);
  if(classic){drawTable()}
  else{
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x0+5,T.y0+8,w,T.h);
    for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#2f8a3b':'#349641';ctx.fillRect(x0,yOf(100-i*10),w,10*U)}
    if(PF.logoImg){const im=PF.logoImg(cfg.teams[0]);if(im.complete&&im.naturalWidth){const sz=Math.min(w*0.42,16*U);ctx.save();ctx.globalAlpha=0.55;ctx.drawImage(im,x0+w/2-sz/2,yOf(50)-sz/2,sz,sz);ctx.restore()}}
    const dimTop=!classic&&(defOn()||!!cfg.teams[1-team].defense);
    const ez=(yd,t,flip,dim)=>{const y=yOf(yd);ctx.fillStyle=TC(t);ctx.fillRect(x0,y,w,10*U);ctx.fillStyle='rgba(255,255,255,.08)';
      for(let i=0;i<w;i+=18)ctx.fillRect(x0+i,y,9,10*U);const nm=String(cfg.teams[t].name).toUpperCase();text(nm,W/2,y+(flip?6.5:3.5)*U,Math.min(5.5*U,w*0.8/(nm.length*0.62)),dim?'rgba(255,255,255,.2)':'rgba(255,255,255,.92)',flip?Math.PI:0)};
    ez(110,def,false,dimTop);ez(0,team,true);
    const ln=lanes(team),dz=ln.dead,showL=state!=='kick'&&!flyPos(),P=players(team);
    if(showL&&dz[1]-dz[0]>1){ctx.save();ctx.beginPath();ctx.rect(dz[0],top,dz[1]-dz[0],bot-top);ctx.clip();ctx.fillStyle='rgba(25,10,10,.42)';ctx.fillRect(dz[0],top,dz[1]-dz[0],bot-top);
      ctx.strokeStyle='rgba(255,90,70,.35)';ctx.lineWidth=2;for(let y=top-40;y<bot;y+=16){ctx.beginPath();ctx.moveTo(dz[0],y);ctx.lineTo(dz[1],y+(dz[1]-dz[0]));ctx.stroke()}ctx.restore();
      const DN=defenders(1-team),named=DN.length&&!classic&&(defOn()||cfg.teams[1-team].defense),sw=dz[1]-dz[0],cx=(dz[0]+dz[1])/2;
      if(named&&sw>12){const n=DN.length,span=76/n,fs=Math.min(15,sw*0.62,U*1.5);DN.forEach((d,i)=>{const nm=d.name.split(' ').pop(),y=yOf(12+(i+0.5)*span);
          text(`${d.pos} · ${nm.slice(0,Math.max(3,Math.floor(span*U/(fs*0.62))-5))}`,cx,y,fs,'rgba(255,214,205,.78)',-Math.PI/2,"700 Nunito,sans-serif")})}
      else if(sw>16)for(let n=20;n<=80;n+=30)text('DEFENDERS',cx,yOf(n+5),Math.min(14,sw*0.7),'rgba(255,200,190,.8)',-Math.PI/2)}
    for(let n=0;n<=100;n+=5)hline(yOf(n),'rgba(255,255,255,.9)',n%10?1.2:2.4);
    ctx.lineWidth=1.2;
    for(let n=1;n<100;n++){if(n%5===0)continue;const y=yOf(n);for(const hx of [x0+6,x0+w*0.4,T.x1-w*0.4,T.x1-6]){ctx.beginPath();ctx.moveTo(hx-3,y);ctx.lineTo(hx+3,y);ctx.stroke()}}
    for(let n=10;n<100;n+=10){const l=String(n<=50?n:100-n),y=yOf(n),fs=Math.max(13,U*3.2);text(l,x0+w*0.08,y,fs,'rgba(255,255,255,.75)',-Math.PI/2);text(l,T.x1-w*0.08,y,fs,'rgba(255,255,255,.75)',Math.PI/2)}
    if(showL&&P.length){ctx.setLineDash([6,8]);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;
      ln.L.forEach((l,i)=>{if(l[0]>T.x0+1){ctx.beginPath();ctx.moveTo(l[0],top);ctx.lineTo(l[0],bot);ctx.stroke()}});ctx.setLineDash([]);
      const seenRB=new Set();ln.L.forEach(l=>{if(l[3]){const hw=l[1]-l[0];text(hw<34?(l[3]==='run'?'R':'C'):(l[3]==='run'?'RUN':'CATCH'),(l[0]+l[1])/2,yOf(104.3),Math.max(7,Math.min(U*0.85,hw*0.3)),'rgba(255,255,255,.8)',0,"800 Nunito,sans-serif")}if(l[3]){if(seenRB.has(l[2]))return;seenRB.add(l[2])}
        const p=P[l[2]],x=l[3]?l[1]:(l[0]+l[1])/2,wd=l[3]?(l[1]-l[0])*2:l[1]-l[0];text(p.pos,x,yOf(102.9),Math.max(11,Math.min(U*1.7,wd*0.4)),'#fff');
        const nfs=Math.max(8,Math.min(U*1.1,wd*0.15)),nm=p.name.split(' ').pop(),fit=Math.max(3,Math.floor((wd-6)/(nfs*0.6)));text(nm.length>fit?nm.slice(0,fit-1)+'.':nm,x,yOf(101.2),nfs,'rgba(255,255,255,.95)',0,"700 Nunito,sans-serif")})}
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(x0,T.y0,w,T.h);
    goalPost(T.y1);
  }
  goalPost(yOf(END));
  if(kick&&kick.onside&&(state==='kick'||state==='kickfly')){hline(yOf(ONS),'rgba(245,207,29,.95)',4)}
  if(los&&isLive){
    const line=(play==='conv'||phase===2)?100:50,p=0.5+0.5*Math.sin(performance.now()/250);
    hline(yOf(line),`rgba(245,207,29,${0.65+p*0.35})`,4);if(line===50)hline(yOf(100),'rgba(245,207,29,.5)',3);hline(los.y,'#5aa9ff',3);
    /* label the line you're aiming for; if it's above the screen, pin the tag to the top with an arrow */
    const ly=yOf(line),top=cam+16,off=ly<top,ty=off?top:ly,togo=Math.max(1,Math.ceil(line-ydOf(los.y)));
    const txt=(off?'\u25B2 ':'')+(line===50?'1st down line':'Goal line')+(off?' · '+togo+' yds':'');
    ctx.save();ctx.font=`800 ${Math.round(clamp(W*0.034,12,15))}px Nunito,sans-serif`;const tw=ctx.measureText(txt).width+16,tx=T.x1-tw-8,th=22;
    const yy=off?ty:ty+th/2+3; // sit just under the line so it never covers the player names in the end zone
    ctx.fillStyle='rgba(245,207,29,.95)';ctx.beginPath();ctx.roundRect(tx,yy-th/2,tw,th,8);ctx.fill();ctx.strokeStyle='#1f2a44';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#1f2a44';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(txt,tx+8,yy+1);ctx.restore();
  }
}
function drawBall(){
  if(!ball)return;
  const fp=flyPos();
  if(fp){const sc=1+Math.min(1.2,fp.lift/(kick.fly.peak||1))*0.55;ctx.save();ctx.globalAlpha=clamp(fp.alpha,0,1);ctx.fillStyle='rgba(0,20,5,.3)';ctx.beginPath();ctx.ellipse(fp.x+3,fp.y+4,S*0.45,S*0.2,0,0,7);ctx.fill();
    tri(fp.x,fp.y-fp.lift,-Math.PI/2+fp.t*9,S*sc,false);ctx.restore();return}
  if(kick&&state==='kick'&&kick.goal){ctx.setLineDash([3,10]);ctx.strokeStyle='rgba(245,207,29,.8)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(W/2,yOf(END));ctx.stroke();ctx.setLineDash([])}
  if(fall>0){ctx.globalAlpha=1-fall;tri(ball.x,ball.y,ball.a,S*(1-fall*0.7),false);ctx.globalAlpha=1;return}
  const ar=drag?(v=>({dx:v.x,dy:v.y,pw:flickPow(v)}))(flickVec(drag)):aimPreview&&state==='aim'?{dx:aimPreview.vx,dy:aimPreview.vy,cpu:1}:null;
  if(ar){const l=Math.hypot(ar.dx,ar.dy);if(l>4){
    const pw=ar.cpu?(l<=VMAX0?l/VMAX0:Math.min(PMAX,1+(l-VMAX0)/(VMAX-VMAX0)*(PMAX-1))):ar.pw,ux=ar.dx/l,uy=ar.dy/l,L=R+20+pw*H*0.5;
    ctx.strokeStyle=pw>1?GOLD:'#fff';/* gold: max effort, past a classic full flick */ctx.lineWidth=4;ctx.lineCap='round';ctx.setLineDash([2,9]);
    ctx.beginPath();ctx.moveTo(ball.x+ux*R,ball.y+uy*R);ctx.lineTo(ball.x+ux*L,ball.y+uy*L);ctx.stroke();ctx.setLineDash([]);
    const hx=ball.x+ux*L,hy=ball.y+uy*L;ctx.fillStyle=TC(team);ctx.beginPath();ctx.moveTo(hx+ux*13,hy+uy*13);ctx.lineTo(hx-uy*9,hy+ux*9);ctx.lineTo(hx+uy*9,hy-ux*9);ctx.closePath();ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  }}
  tri(ball.x,ball.y,ball.a,S,true);
  if(state==='aim'&&!drag&&!isCPU()){const p=0.5+0.5*Math.sin(performance.now()/300);ctx.strokeStyle='#fff';ctx.globalAlpha=0.35+p*0.45;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(ball.x,ball.y,R+10+p*4,0,7);ctx.stroke();ctx.globalAlpha=1}
}
function kickOverlay(){
  if(!kick||!(state==='kick'||state==='kickfly'))return;
  const k=kick,lbl=k.type==='punt'?`${name(team)} punts`:k.type==='ko'?`${name(team)} ${k.onside?'onside kick':'kicks off'}`:`${k.type==='pat'?'Extra point':'Field goal'} · ${k.yds} yds`;
  const sub=k.goal?'Too soft falls short. Too hard sprays wide.':k.onside?'Hang it over the gold line to keep the ball':'Harder kicks go farther';
  const by=H-118;ctx.fillStyle='rgba(12,16,12,.72)';ctx.beginPath();ctx.roundRect(W/2-Math.min(170,W/2-10),by,Math.min(340,W-20),52,12);ctx.fill();
  text(lbl,W/2,by+18,20,'#fff');ctx.font='700 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillText(sub,W/2,by+40);
  if(state!=='kick')return;
  if(k.drag){const d=k.drag,dx=d.x-d.sx,dy=d.y-d.sy,p=Math.min(1,Math.hypot(dx,dy)/(H*0.45));
    ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(d.sx,d.sy);ctx.lineTo(d.x,d.y);ctx.stroke();
    ctx.strokeStyle=TC(team);ctx.lineWidth=3;ctx.stroke();
    const mx=W-28,mh=H*0.36,my=H*0.5;ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(mx-2,my-2,16,mh+4);
    ctx.fillStyle=GOLD;ctx.fillRect(mx,my+mh*(1-p),12,mh*p)}
  else{ctx.fillStyle='rgba(12,16,12,.72)';ctx.beginPath();ctx.roundRect(W/2-110,H-50,220,36,12);ctx.fill();text(isCPU()?name(team)+' is kicking…':'Swipe up to kick',W/2,H-32,17,'#fff')}
}
function drawToast(){
  if(!toast||toast.t>2.2)return;
  const a=Math.min(1,toast.t*6,(2.2-toast.t)*3),s=toast.big?Math.min(40,W*0.095):Math.min(22,W*0.056);
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(W/2,Math.max(54,H*0.11));ctx.rotate(-0.04);
  ctx.font=`${s}px 'Permanent Marker',cursive`;ctx.textAlign='center';ctx.textBaseline='middle';
  const w=Math.min(W-16,ctx.measureText(toast.text).width+36);ctx.fillStyle='rgba(12,16,12,.82)';ctx.beginPath();ctx.roundRect(-w/2,-s*0.85,w,s*1.7,14);ctx.fill();
  ctx.fillStyle=toast.big?toast.col:'#fff';if(toast.big){ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeText(toast.text,0,2,W-40)}ctx.fillText(toast.text,0,2,W-40);ctx.restore();
}
/* Field goals and PATs: a behind-the-kicker view of the same field, looking downfield at the posts. */
const kickView=()=>kick&&kick.goal&&!kick.k3&&(state==='kick'||state==='kickfly'||(state==='pause'&&kick.fly));
function drawKickView(){
  const k=kick,yx=53.3/T.w,toX=x=>(x-W/2)*yx,ZK=4/3,hwY=W*0.09*yx,HW=26.65,camH=3,hor=H*0.3,lowY=H-170,Zb=2.5*ZK;
  /* telephoto camera directly behind the ball, aimed at the posts: posts fill ~40% of the width, ball near the bottom */
  const bx=toX(k.sx),by=ydOf(k.sy),dx0=0-bx,dy0=END-by,D=Math.max(8,Math.hypot(dx0,dy0)),ux=dx0/D,uy=dy0/D;
  const c1=0.4*W/(2*hwY),c2=camH/(lowY-hor),back=c2*c1*D/(1-c2*c1),f=c1*(D+back),cx=bx-ux*back,cy=by-uy*back,NEAR=1;
  const dep=(X,Yd)=>(X-cx)*ux+(Yd-cy)*uy,lat=(X,Yd)=>(X-cx)*uy-(Yd-cy)*ux;
  const P=(X,Yd,Z=0)=>{const d=dep(X,Yd);if(d<0.6)return null;return{x:W/2+f*lat(X,Yd)/d,y:hor+f*(camH-Z)/d,s:f/d}};
  const clipPoly=pts=>{const out=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],da=dep(a[0],a[1])-NEAR,db=dep(b[0],b[1])-NEAR;
    if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out};
  const poly=(pts,col)=>{const c=clipPoly(pts).map(q=>P(q[0],q[1])).filter(Boolean);if(c.length<3)return;ctx.fillStyle=col;ctx.beginPath();c.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q.x,q.y));ctx.fill()};
  const quad=(y0,y1,col,x0=-HW,x1=HW)=>poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],col);
  const line=(X0,Y0,X1,Y1,col,w,Z0=0,Z1=0)=>{let da=dep(X0,Y0)-NEAR,db=dep(X1,Y1)-NEAR;if(da<0&&db<0)return;
    if(da<0){const t=da/(da-db);X0+=(X1-X0)*t;Y0+=(Y1-Y0)*t;Z0+=(Z1-Z0)*t}else if(db<0){const t=da/(da-db);X1=X0+(X1-X0)*t;Y1=Y0+(Y1-Y0)*t;Z1=Z0+(Z1-Z0)*t}
    const a=P(X0,Y0,Z0),b=P(X1,Y1,Z1);if(!a||!b)return;ctx.strokeStyle=col;ctx.lineWidth=Math.min(6,Math.max(1,w*Math.min(a.s,b.s)));ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()};
  const bd=PF.BACKDROPS[cfg.backdrop]||PF.BACKDROPS.kitchen;
  const g=ctx.createLinearGradient(0,0,0,hor);g.addColorStop(0,'#0f1a2b');g.addColorStop(1,'#243552');ctx.fillStyle=g;ctx.fillRect(0,0,W,hor+2);
  if(!classic){for(let i=0;i<260;i++){const x=seeded(i)*W,y=hor*0.25+seeded(i+400)*hor*0.72;ctx.fillStyle=['#e0412f','#f5cf1d','#ffffff','#2563eb','#9ca3af'][i%5];ctx.globalAlpha=0.55;ctx.fillRect(x,y,2.2,2.2)}ctx.globalAlpha=1}
  ctx.fillStyle=classic?'#2a2622':'#1d5a2a';ctx.fillRect(0,hor,W,H-hor);
  if(classic){quad(-EZ,END,bd.top[0]);line(-HW,50,HW,50,'rgba(40,40,60,.45)',0.12)}
  else{
    for(let i=0;i<10;i++)quad(i*10,i*10+10,i%2?'#2f8a3b':'#349641');
    quad(100,110,TC(1-team));quad(-10,0,TC(team));
    for(let n=0;n<=100;n+=5)line(-HW,n,HW,n,'rgba(255,255,255,.9)',n%10?0.1:0.18);
    line(-HW,-10,-HW,110,'#fff',0.22);line(HW,-10,HW,110,'#fff',0.22);line(-HW,110,HW,110,'#fff',0.22);
    const lbl=(t,X,Yd,size,col)=>{const p=P(X,Yd);if(!p||p.s<1.2||dep(X,Yd)<NEAR+2)return;ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,0.42);ctx.font=`${Math.min(44,Math.max(8,size*p.s))}px 'Permanent Marker',cursive`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(t,0,0);ctx.restore()};
    for(let n=10;n<100;n+=10){const l=String(n<=50?n:100-n);lbl(l,-19,n,2.4,'rgba(255,255,255,.8)');lbl(l,19,n,2.4,'rgba(255,255,255,.8)')}
    const nm=String(cfg.teams[1-team].name).toUpperCase();lbl(nm,0,105,Math.min(5,40/nm.length),'rgba(255,255,255,.9)');
  }
  const ball3=()=>{const fp=flyPos();if(fp)return{X:toX(fp.x),Yd:ydOf(fp.y),Z:fp.lift/U*ZK,a:clamp(fp.alpha,0,1),t:fp.t};return{X:toX(ball.x),Yd:ydOf(ball.y),Z:0,a:1,t:0}};
  const b=ball3(),drawPosts=()=>{line(0,END,0,END,GOLD,0.5,0,Zb);line(-hwY,END,hwY,END,GOLD,0.45,Zb,Zb);line(-hwY,END,-hwY,END,GOLD,0.4,Zb,Zb+10);line(hwY,END,hwY,END,GOLD,0.4,Zb,Zb+10);
    const tl=P(-hwY,END,Zb+10),tr=P(hwY,END,Zb+10);if(tl&&tr){ctx.fillStyle='#e0412f';const w=Math.min(6,Math.max(2,0.4*tl.s));ctx.fillRect(tl.x-w/2,tl.y-1,w,4);ctx.fillRect(tr.x-w/2,tr.y-1,w,4)}};
  const drawB=()=>{const sh=P(b.X,b.Yd,0),pb=P(b.X,b.Yd,b.Z);if(!sh||!pb)return;ctx.save();ctx.globalAlpha=b.a;ctx.fillStyle='rgba(0,20,5,.3)';
    const bs=Math.min(90,Math.max(8,0.6*pb.s));ctx.beginPath();ctx.ellipse(sh.x,sh.y,bs*0.55,bs*0.18,0,0,7);ctx.fill();
    tri(pb.x,pb.y-bs*0.45,-Math.PI/2+b.t*9,bs,false);ctx.restore()};
  if(state==='kick'){ctx.setLineDash([4,10]);line(b.X,b.Yd,0,END,'rgba(245,207,29,.85)',0.12);ctx.setLineDash([])}
  if(dep(b.X,b.Yd)>dep(0,END)){drawB();drawPosts()}else{drawPosts();drawB()}
}
function frame(now){
  const dt=Math.max(0,Math.min(0.05,(now-last)/1000||0));last=now;
  if(T&&W&&cut){ctx.clearRect(0,0,W,H);drawCut(dt)}
  else if(T&&W){if(!paused)step(dt);ctx.clearRect(0,0,W,H);
    if(kickView())drawKickView();
    else{ctx.save();ctx.translate(W/2,0);ctx.scale(zoom,zoom);ctx.translate(-W/2,-cam);
    if(classic)drawBackdrop();else if(zoom<0.999){ctx.fillStyle=getComputedStyle(wrap).backgroundColor;ctx.fillRect(-W,cam-10,W*3,H/zoom+20)}
    if(replay){const keep=ball,kc=cam;ball=replayBall();ctx.restore();ctx.save();cam=clamp(ball.y-H*0.55/zoom,0,Math.max(0,WH-H/zoom));ctx.translate(W/2,0);ctx.scale(zoom,zoom);ctx.translate(-W/2,-cam);drawField();drawBall();ball=keep;cam=kc;ctx.restore();
      ctx.save();ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(10,10,review?150:96,28);ctx.fillStyle='#ffe45c';ctx.font='bold 15px sans-serif';ctx.textBaseline='middle';ctx.fillText(review?'▶ UNDER REVIEW':'▶ REPLAY',18,24);ctx.restore()}
    else{drawField();drawBall();ctx.restore()}}
    kickOverlay();drawToast();drawSign(dt)}
  if(live||state==='over'||cut)raf=requestAnimationFrame(frame);
}


/* ---------- sim the rest of the game ---------- */
function simRest(){k3Kill();
  if(!live||state==='over')return;
  queue=[];drag=null;aimPreview=null;kick=null;toast=null;paused=false;$('gPause').hidden=true;
  const per=cfg.perMin*60,total=nPeriods()*per,left=ot?clock:Math.max(0,(nPeriods()-period)*per+clock);
  const possFull=Math.max(3,Math.round(nPeriods()*cfg.perMin*0.9));
  let drives=ot?1:Math.max(0,Math.round(possFull*2*left/total));
  const ln=id=>line(id);
  const strength=t=>{const P=players(t);if(!P.length)return{cov:0.58,avg:70};const c=PF.coverage(P);let cov=c.total;
    if(defOn()&&players(1-t).length){const Dv=defAvg(1-t)/99;if(cov>0)cov=Math.min(cov*cov/((cov+Dv)/2),0.98)}
    return{cov,avg:P.reduce((a,p)=>a+rOff(p),0)/P.length}};
  const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  // a pending extra point after a touchdown
  if(state==='choice'){const k=kickerOf(team);if(k&&!classic){const b=ln(k.id);b.xpa++;if(Math.random()<0.93){b.xpm++;score[team]++}}else if(Math.random()<0.9)score[team]++;team=1-team}
  const drive=(i,startYd)=>{
    const P=players(i),D=players(1-i),st=strength(i),q=P.find(p=>p.pos==='QB'),k=P.length?kickerOf(i):null;
    const w=P.map(p=>Math.max(1,rOff(p))),who=()=>{let r=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while(r>w[j]&&j<P.length-1){r-=w[j];j++}return P[j]};
    const cr=(p,y,td)=>{if(!p||classic)return;const b=ln(p.id);if(p.pos==='QB'||p.pos==='RB'){b.ra++;b.ry+=y;if(td)b.rtd++}else{b.rc++;b.rcy+=y;if(td)b.rctd++;if(q){const qb=ln(q.id);qb.pa++;qb.pc++;qb.py+=y;if(td)qb.ptd++}}};
    const pTD=clamp(0.16+(st.cov-0.58)*0.9+(st.avg-70)*0.007,0.05,0.5),pINT=clamp(0.2-(st.cov-0.58)*0.6-(st.avg-70)*0.004,0.05,0.4),pFG=0.17;
    let pos=startYd??ri(20,40);const r=Math.random(),n=ri(1,3);
    const gain=to=>{to=Math.max(to,pos);for(let j=0;j<n;j++){const y=Math.round((to-pos)/(n-j));if(y)cr(who(),y,false);pos+=y}};
    if(r<pTD){gain(ri(Math.max(55,pos),90));cr(who(),100-pos,true);score[i]+=6;
      if(Math.random()<0.12){if(Math.random()<0.45)score[i]+=2}else{if(k&&!classic){const b=ln(k.id);b.xpa++}if(Math.random()<0.93){if(k&&!classic)ln(k.id).xpm++;score[i]+=1}}}
    else if(r<pTD+pFG){gain(ri(Math.max(55,pos),80));const y=100-pos+17;if(k&&!classic)ln(k.id).fga++;if(Math.random()<clamp(1.25-y*0.012,0.3,0.97)){if(k&&!classic){const b=ln(k.id);b.fgm++;b.flg=Math.max(b.flg,y)}score[i]+=3}}
    else if(r<pTD+pFG+pINT){gain(ri(30,50));if(q&&!classic){const b=ln(q.id);b.pa++;b.pint++}if(D.length&&!classic){const wd=D.map(p=>Math.max(1,p.def??p.ovr));let x=Math.random()*wd.reduce((a,b)=>a+b,0),j=0;while(x>wd[j]&&j<D.length-1){x-=wd[j];j++}ln(D[j].id).dint++}}
    else{gain(ri(30,49));if(k&&!classic){const b=ln(k.id);b.pn++;b.pny+=ri(28,55)}}
  };
  // the team with the ball finishes its drive from the current spot, then teams alternate
  let i=team,first=ball&&state!=='kick'&&state!=='kickfly'&&play==='normal'?clamp(Math.round(ydOf(ball.y)),1,99):null;
  if(state==='kick'||state==='kickfly'||play==='kickoff')i=1-team;
  for(let d=0;d<drives;d++){drive(i,d===0?first:null);i=1-i}
  if(!ot&&score[0]===score[1]){ot=true;drive(Math.random()<0.5?0:1)}
  if(ot&&score[0]===score[1]&&(cfg.playoff||Math.random()<0.6)){const w=Math.random()<0.5?0:1;score[w]+=3;if(!classic&&players(w).length){const b=ln(kickerOf(w).id);b.fga++;b.fgm++;b.flg=Math.max(b.flg,ri(25,45))}}
  period=nPeriods();clock=0;expired=false;
  $('gsB').textContent=score[0];$('gsR').textContent=score[1];
  say('Simulated to the final whistle',GOLD,true);gameOver();
}

/* ---------- postgame cutscene: a TV-style postgame. Winners celebrate (jumping, chest bumps, a helmet in the air,
   a Gatorade bath for the coach), losers trudge off; then both teams meet at midfield to shake hands. ---------- */
let cut=null;
const SKIN=['#f3cfae','#e2b08a','#c98e5f','#a0683f','#7a4a2a','#5a3520'],HAIR=['#1a120c','#2e1d12','#4a2e1a','#0c0c0c','#6b4426','#2a2a2a'];
function hashN(s){let h=7;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h}
function shade(hex,f){const n=parseInt(String(hex).replace('#','').padEnd(6,'0').slice(0,6),16);let r=n>>16&255,g=n>>8&255,b=n&255;
  const m=v=>Math.round(f<0?v*(1+f):v+(255-v)*f);return `rgb(${m(r)},${m(g)},${m(b)})`}
/* Who's playing: kid = how young the players look (1 = nursery age, 0 = grown men), sc = how tall they stand next
   to an adult coach, flag = flag football (no helmets or pads). And where: a park for the little ones, a rec field,
   a school field at dusk, Friday night lights, then the big stadiums. */
const AGE={prek:{k:1,sc:0.62,flag:1},k2:{k:0.82,sc:0.68,flag:1},e35:{k:0.6,sc:0.76},elem:{k:0.6,sc:0.76},ms:{k:0.36,sc:0.86},hs:{k:0.14,sc:0.95},college:{k:0,sc:1},pro:{k:0,sc:1}};
const VEN={prek:'park',k2:'park',e35:'rec',elem:'rec',ms:'school',hs:'hs',college:'college',pro:'pro'};
function startCut(){
  const tie=score[0]===score[1],win=tie?-1:score[0]>score[1]?0:1,lv=cfg.level||'pro',age=AGE[lv]||AGE.pro,ven=VEN[lv]||'pro';
  const crew=t=>{let P=players(t).slice(0,7).map(p=>({id:p.id,n:p.name}));const k=cfg.teams[t].abbr||cfg.teams[t].name;
    while(P.length<7)P.push({id:k+'x'+P.length,n:''});
    return P.map((p,i)=>{const h=hashN(p.id+k);return{num:String(1+h%89),skin:SKIN[h%SKIN.length],hair:HAIR[(h>>3)%HAIR.length]}})};
  const conf=[];for(let i=0;i<120;i++)conf.push({x:Math.random(),y:-Math.random()*1.3,v:0.12+Math.random()*0.22,s:Math.random()*6.28,w:Math.random()<0.5,c:Math.random()<0.35?GOLD:Math.random()<0.5?'#fff':win>=0?TC(win):'#ddd'});
  const nC={park:46,rec:110,school:240,hs:520,college:1300,pro:1300}[ven];
  const crowd=[];for(let i=0;i<nC;i++){const r=Math.random();crowd.push({x:Math.random(),y:Math.random(),sec:Math.random()<0.5?0:1,c:r<0.45&&win>=0?TC(win):r<0.62?TC(win>=0?1-win:1):['#e8e2d6','#2b2b2b','#5a6b7a','#c9b18a','#7a2a2a','#38506a','#d8a0b8','#6a8a5a'][i%8],
    skin:SKIN[(i*7)%SKIN.length],hair:HAIR[(i*5)%HAIR.length],fan:r<0.45&&win>=0,ph:Math.random()*6.28,phone:Math.random()<0.25})}
  const clouds=[];for(let i=0;i<6;i++)clouds.push({x:Math.random(),y:0.12+Math.random()*0.35,s:0.6+Math.random()*0.8,v:0.004+Math.random()*0.008});
  const trees=[];for(let i=0;i<26;i++)trees.push({x:i/25+(Math.random()-0.5)*0.03,r:0.045+Math.random()*0.035,h:Math.random(),c:Math.random()});
  const bub=[];if(age.flag)for(let i=0;i<26;i++)bub.push({x:Math.random(),y:1+Math.random(),r:0.008+Math.random()*0.016,v:0.06+Math.random()*0.08,ph:Math.random()*6.28});
  // college crowds stripe the stadium in school colors
  if(ven==='college')crowd.forEach(f=>{if(Math.random()<0.85){f.c=Math.floor(f.x*14)%2?(win>=0?TC(win):TC(0)):'#f4f4f4';f.fan=win>=0&&f.c!=='#f4f4f4'?f.fan:f.fan}});
  // playoff wins celebrate bigger, title games biggest
  const grand=tie?0:(cfg.grand||0);if(grand){const extra=[0,140,260,420][grand];for(let i=0;i<extra;i++)conf.push({x:Math.random(),y:-Math.random()*1.3,v:0.12+Math.random()*0.24,s:Math.random()*6.28,w:Math.random()<0.5,c:Math.random()<(grand===3?0.55:0.4)?GOLD:Math.random()<0.5?'#fff':TC(win)})}
  const balloons=[];if(grand&&age.flag)for(let i=0;i<12*grand;i++)balloons.push({x:Math.random(),y:1+Math.random()*0.8,v:0.05+Math.random()*0.06,r:0.022+Math.random()*0.012,c:i%3===0?GOLD:i%3===1?TC(win):'#fff',ph:Math.random()*6.28});
  cut={t:0,tie,win,A:crew(0),B:crew(1),conf:age.flag?[]:conf,crowd,dur:[12.5,13.2,14.5,17][grand],ph2:[5.6,6.3,7.5,10][grand],grand,grandText:cfg.grandText||'',fw:[],fwT:0,balloons,drops:[],lv,age,ven,clouds,trees,bub};
}
function endCut(){if(!cut)return;cut=null;showBox(true)}

/* One player, drawn from a simple skeleton. (x,y) is the ground under his feet; s is his standing height.
   Limb angles are in radians from straight down; in front view positive swings a limb out to its own side,
   in side view (o.dir=±1) positive swings it forward. */
function player(x,y,s,o){
  const kid=o.coach?0:(o.kid??(cut&&cut.age?cut.age.k:0)),flag=!o.coach&&!!(o.flag??(cut&&cut.age&&cut.age.flag));o={...o,kid};if(flag)o={...o,helmet:false,carryL:false,carryR:false};
  const side=!!o.dir,dir=o.dir||1,col=o.col,dark=shade(col,-0.35),pants=o.coach?'#c9b48a':flag?'#23262e':'#e9e7e1',pantsSh='#c9c6bd',sock=o.coach?'#3a3a3a':flag?'#f4f4f4':col;
  const L={th:0.25*s*(1-0.2*kid),sh:0.245*s*(1-0.2*kid),ua:0.175*s*(1-0.12*kid),fa:0.165*s*(1-0.12*kid)},lift=(o.lift||0)*s,ink='rgba(20,16,12,.55)';
  // ground shadow
  ctx.save();ctx.globalAlpha=0.28*Math.max(0.25,1-(o.lift||0)*1.6);ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,y,s*0.2,s*0.045,0,0,6.29);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(x,y-lift);ctx.lineCap='round';ctx.lineJoin='round';
  const hipY=-(o.hipH??0.49)*s*(1-0.16*kid),lean=o.lean||0;
  const vec=(a,sg)=>[Math.sin(a)*sg,Math.cos(a)];
  const limb=(p0,a1,a2,l1,l2,sg)=>{const v1=vec(a1,sg),k=[p0[0]+v1[0]*l1,p0[1]+v1[1]*l1],v2=vec(a1+a2,sg),e=[k[0]+v2[0]*l2,k[1]+v2[1]*l2];return[k,e]};
  const seg=(a,b,w,c)=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=ink;ctx.lineWidth=w+Math.max(1.2,s*0.012);ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
  const leg=(sideSg,ang)=>{const hp=[side?0:sideSg*0.065*s,hipY],sg=side?dir:sideSg,[k,f]=limb(hp,ang[0],ang[1],L.th,L.sh,sg);
    if(flag){const mid=[k[0]+(f[0]-k[0])*0.65,k[1]+(f[1]-k[1])*0.65];seg(hp,k,s*0.12,pants);seg(k,mid,s*0.072,o.skin);seg(mid,f,s*0.07,sock)}
    else{seg(hp,k,s*0.115,pants);const mid=[k[0]+(f[0]-k[0])*0.3,k[1]+(f[1]-k[1])*0.3];seg(k,mid,s*0.09,pants);seg(mid,f,s*0.075,sock)}
    ctx.fillStyle=flag?shade(col,-0.1):'#111';ctx.beginPath();ctx.ellipse(f[0]+(side?dir*s*0.035:sideSg*s*0.01),f[1]+s*0.008,s*(side?0.065:0.042)*(1+kid*0.25),s*0.026*(1+kid*0.3),0,0,6.29);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.stroke();
    if(!o.coach){ctx.fillStyle='#fff';ctx.fillRect(f[0]-s*0.012,f[1]-s*0.004,s*0.024,s*0.01)}};
  const legs=o.legs||[[0.05,0],[0.05,0]];
  if(side){leg(1,legs[1]);leg(-1,legs[0])}else{leg(-1,legs[0]);leg(1,legs[1])}
  // torso frame
  ctx.save();ctx.translate(0,hipY);ctx.rotate(lean*(side?dir:1));
  const tw=side?0.6:1,shW=(o.coach?0.15:0.2*(1-0.4*kid))*s*tw,waist=0.12*s*tw*(1-0.08*kid),top=-0.31*s*(1-0.1*kid);
  const shL=[side?-dir*0.02*s:-shW*0.82,top+0.035*s],shR=[side?dir*0.02*s:shW*0.82,top+0.035*s];
  const arm=(sh,sideSg,ang,back)=>{const sg=side?dir:sideSg;let k,h;
    if(ang.to){const tx=ang.to[0],ty=ang.to[1],dx=tx-sh[0],dy=ty-sh[1],d=Math.hypot(dx,dy),r=Math.min(1,(L.ua+L.fa)*0.98/d);h=[sh[0]+dx*r,sh[1]+dy*r];
      const m=[(sh[0]+h[0])/2,(sh[1]+h[1])/2],bend=Math.sqrt(Math.max(0,((L.ua+L.fa)/2)**2-(d*r/2)**2));k=[m[0]+dy/d*bend*0.6*(ang.flip||1),m[1]-dx/d*bend*0.6*(ang.flip||1)]}
    else[k,h]=limb(sh,ang[0],ang[1],L.ua,L.fa,sg);
    seg(sh,k,s*0.085,o.coach?'#f2f2f2':col);const cuff=[sh[0]+(k[0]-sh[0])*0.62,sh[1]+(k[1]-sh[1])*0.62];
    if(!o.coach){seg(cuff,k,s*0.086,'#fff');seg([sh[0]+(k[0]-sh[0])*0.8,sh[1]+(k[1]-sh[1])*0.8],k,s*0.086,col)}
    seg(k,h,s*0.062,o.skin);
    ctx.fillStyle=o.coach?o.skin:'#f4f4f4';ctx.beginPath();ctx.arc(h[0],h[1],s*0.036,0,6.29);ctx.fill();
    if(!o.coach){ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1;ctx.stroke()}
    return h};
  const aL=o.armL||[0.15,0.1],aR=o.armR||[0.15,0.1];
  let hands={};
  if(side)hands.L=arm(shL,-1,aL,true);
  // jersey with shoulder pads
  const g=ctx.createLinearGradient(-shW,0,shW,0);g.addColorStop(0,o.coach?'#e6e6e6':dark);g.addColorStop(0.45,o.coach?'#fafafa':col);g.addColorStop(1,o.coach?'#dedede':dark);
  ctx.fillStyle=g;ctx.beginPath();
  ctx.moveTo(-waist,0.02*s);ctx.lineTo(-shW*0.92,top+0.09*s);ctx.quadraticCurveTo(-shW*1.08,top,-shW*0.55,top-0.012*s);
  ctx.lineTo(shW*0.55,top-0.012*s);ctx.quadraticCurveTo(shW*1.08,top,shW*0.92,top+0.09*s);ctx.lineTo(waist,0.02*s);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1.2;ctx.stroke();
  if(o.coach){ctx.fillStyle=col;ctx.beginPath();ctx.arc(-shW*0.35,top+0.08*s,s*0.018,0,6.29);ctx.fill()}
  else{ // collar + number
    ctx.fillStyle=o.skin;ctx.beginPath();ctx.ellipse(side?dir*0.02*s:0,top+0.002*s,s*0.04,s*0.018,0,0,6.29);ctx.fill();
    if(o.num&&!(side&&o.back)){ctx.font=`900 ${Math.round(s*(side?0.1:0.135))}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
      const nx=side?dir*0.015*s:0,ny=top+0.15*s;ctx.lineWidth=Math.max(2,s*0.018);ctx.strokeStyle=dark;ctx.strokeText(o.num,nx,ny);ctx.fillStyle='#fff';ctx.fillText(o.num,nx,ny)}}
  // belt (flag football: a belt with two flags hanging off the hips)
  ctx.fillStyle=o.coach?'#3a2a1a':'#222';ctx.fillRect(-waist,0.0,waist*2,s*0.022);
  if(flag){const fc=shade(col,0.55),sw=Math.sin((cut?cut.t:0)*9+(o.ph||0))*0.15;[-1,1].forEach(k=>{ctx.save();ctx.translate(k*waist*0.95,s*0.02);ctx.rotate(k*0.12+sw);ctx.fillStyle=fc;ctx.fillRect(-s*0.017,0,s*0.034,s*0.13);ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.strokeRect(-s*0.017,0,s*0.034,s*0.13);ctx.restore()})}
  // head
  const tilt=o.tilt||0,hx=(side?dir*0.02*s:0)+Math.sin(tilt)*0.035*s*(side?dir:0),hy=top-0.085*s*(1+0.75*kid)+Math.abs(Math.sin(tilt))*0.02*s;
  ctx.save();ctx.translate(hx,hy);ctx.rotate(side?tilt*dir*0.5:(o.roll||0));
  const hr=s*0.072*(1+0.8*kid);
  if(o.helmet){const hr2=s*0.088*(1+0.5*kid);
    ctx.fillStyle=o.skin;ctx.beginPath();ctx.ellipse(side?dir*hr2*0.35:0,hr2*0.25,hr2*(side?0.55:0.62),hr2*0.62,0,0,6.29);ctx.fill();
    face(side,dir,o,hr2*0.82,hr2*0.12);
    const hg=ctx.createRadialGradient(-hr2*0.3,-hr2*0.45,hr2*0.1,0,0,hr2*1.1);hg.addColorStop(0,shade(col,0.45));hg.addColorStop(0.5,col);hg.addColorStop(1,dark);
    ctx.fillStyle=hg;ctx.beginPath();
    if(side){if(dir>0)ctx.arc(0,0,hr2,Math.PI*0.42,Math.PI*1.92);else ctx.arc(0,0,hr2,Math.PI*1.08,Math.PI*2.58)}else{ctx.arc(0,0,hr2,Math.PI*0.86,Math.PI*2.14)}
    ctx.closePath();ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=s*0.014;ctx.beginPath();if(side)ctx.arc(0,0,hr2*0.97,-Math.PI*0.95,-Math.PI*0.25);else{ctx.moveTo(0,-hr2);ctx.lineTo(0,-hr2*0.25)}ctx.stroke();
    ctx.strokeStyle='#9aa0a6';ctx.lineWidth=Math.max(1.4,s*0.011);ctx.beginPath();
    if(side){const fx=dir*hr2*0.85;ctx.moveTo(dir*hr2*0.55,-hr2*0.05);ctx.quadraticCurveTo(fx+dir*hr2*0.35,hr2*0.1,fx,hr2*0.75);ctx.moveTo(dir*hr2*0.5,hr2*0.35);ctx.lineTo(fx+dir*hr2*0.22,hr2*0.35)}
    else{for(const yy of[0.12,0.42,0.68]){ctx.moveTo(-hr2*0.62,hr2*yy);ctx.lineTo(hr2*0.62,hr2*yy)}ctx.moveTo(0,hr2*0.12);ctx.lineTo(0,hr2*0.8)}
    ctx.stroke()}
  else{ // bare head
    ctx.fillStyle=o.skin;ctx.beginPath();ctx.ellipse(0,0,hr*(side?0.92:0.88),hr,0,0,6.29);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=Math.max(1,s*0.01);ctx.stroke();
    if(kid>0.3){ctx.fillStyle='rgba(235,110,110,.28)';(side?[dir*hr*0.45]:[-hr*0.5,hr*0.5]).forEach(cx=>{ctx.beginPath();ctx.ellipse(cx,hr*0.32,hr*0.16,hr*0.1,0,0,6.29);ctx.fill()})}
    ctx.fillStyle=o.hair;ctx.beginPath();ctx.ellipse(side?-dir*hr*0.12:0,-hr*0.32,hr*0.95,hr*0.72,0,Math.PI*1.02,Math.PI*1.98);ctx.fill();
    if(side){ctx.fillStyle=shade(o.skin,-0.15);ctx.beginPath();ctx.arc(-dir*hr*0.15,hr*0.05,hr*0.18,0,6.29);ctx.fill()}
    face(side,dir,o,hr,0)}
  ctx.restore();
  if(!side)hands.L=arm(shL,-1,aL);
  hands.R=arm(shR,1,aR);
  // a held helmet
  const carry=(h,dx)=>{const r=s*0.085;ctx.save();ctx.translate(h[0]+dx,h[1]+r*0.55);const hg=ctx.createRadialGradient(-r*0.3,-r*0.4,r*0.1,0,0,r*1.1);hg.addColorStop(0,shade(col,0.45));hg.addColorStop(0.5,col);hg.addColorStop(1,dark);
    ctx.fillStyle=hg;ctx.beginPath();ctx.arc(0,0,r,Math.PI*0.86,Math.PI*2.14);ctx.closePath();ctx.fill();ctx.strokeStyle='#9aa0a6';ctx.lineWidth=Math.max(1.3,s*0.01);ctx.beginPath();
    for(const yy of[0.15,0.45]){ctx.moveTo(-r*0.6,r*yy);ctx.lineTo(r*0.6,r*yy)}ctx.stroke();ctx.restore()};
  if(o.carryR)carry(hands.R,0);if(o.carryL)carry(hands.L,0);
  ctx.restore();ctx.restore();
  return hands;
}
function face(side,dir,o,r,dy){
  ctx.save();ctx.translate(side?dir*r*0.42:0,dy);const ink='#1d1712';ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.lineCap='round';
  const ex=side?[dir*r*0.18]:[-r*0.32,r*0.32],sad=o.mood==='sad',yell=o.mood==='yell',ey=1+(o.coach?0:(o.kid||0))*0.35;
  ex.forEach(x=>{ctx.beginPath();ctx.ellipse(x,-r*0.05+(sad?r*0.04:0),r*0.07*ey,r*(sad?0.05:0.08)*ey,0,0,6.29);ctx.fill();
    if(ey>1.1&&!sad){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+r*0.025,-r*0.08,r*0.025*ey,0,6.29);ctx.fill();ctx.fillStyle=ink}
    if(!o.coach&&!(o.kid>0.3)){ctx.fillStyle='rgba(20,20,20,.75)';ctx.fillRect(x-r*0.13,r*0.12,r*0.26,r*0.07);ctx.fillStyle=ink}});
  if(sad){ctx.lineWidth=Math.max(1.2,r*0.09);ex.forEach(x=>{ctx.beginPath();ctx.moveTo(x-r*0.14,-r*0.22);ctx.lineTo(x+r*0.12,-r*0.3+(side?0:x>0?0:r*0.0));ctx.stroke()})}
  const mx=side?dir*r*0.12:0,my=r*0.48;ctx.lineWidth=Math.max(1.2,r*0.09);
  if(yell){ctx.fillStyle='#3a1010';ctx.beginPath();ctx.ellipse(mx,my,r*(side?0.14:0.2),r*0.17,0,0,6.29);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(mx-r*0.12,my-r*0.15,r*0.24,r*0.06)}
  else if(sad){ctx.beginPath();ctx.arc(mx,my+r*0.16,r*0.17,Math.PI*1.2,Math.PI*1.8);ctx.stroke()}
  else if(o.mood==='flat'){ctx.beginPath();ctx.moveTo(mx-r*0.13,my);ctx.lineTo(mx+r*0.13,my);ctx.stroke()}
  else{ctx.beginPath();ctx.arc(mx,my-r*0.1,r*0.2,Math.PI*0.15,Math.PI*0.85);ctx.stroke()}
  if(o.tear&&sad){ctx.fillStyle='rgba(140,200,255,.9)';const ty=((cut?cut.t:0)*1.1+(o.ph||0))%1;ctx.beginPath();ctx.ellipse(ex[0]+r*0.04,r*0.1+ty*r*0.7,r*0.05,r*0.08,0,0,6.29);ctx.fill()}
  ctx.restore();
}

/* stadium at night: stands full of fans, light towers, striped grass in perspective */
function stadium(c,t,hy,fb){
  const sky=ctx.createLinearGradient(0,0,0,hy);sky.addColorStop(0,'#05070d');sky.addColorStop(1,'#1a2230');ctx.fillStyle=sky;ctx.fillRect(0,0,W,hy);
  const st0=hy*0.42,st1=hy-H*0.035,u0=H*0.06,u1=st0-hy*0.06;
  // upper deck, then a fascia ring of lights, then the lower bowl
  ctx.fillStyle='#1b2028';ctx.fillRect(0,u0,W,u1-u0);fans(c,t,[0,W,u0+4,u1-6],1,Math.max(2,W/200));
  ctx.fillStyle='#0d1116';ctx.fillRect(0,u1,W,st0-u1);ctx.fillStyle=c.win>=0?TC(c.win):'#2563eb';ctx.globalAlpha=0.9;ctx.fillRect(0,u1+(st0-u1)*0.3,W,(st0-u1)*0.4);ctx.globalAlpha=1;
  for(let x=4;x<W;x+=W/24){ctx.fillStyle='rgba(255,250,225,.9)';ctx.fillRect(x,u1+1,W/60,2)}
  ctx.fillStyle='#232a33';ctx.fillRect(0,st0,W,st1-st0);
  ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;for(let k=1;k<9;k++){const yy=st0+(st1-st0)*k/9;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(W,yy);ctx.stroke()}
  fans(c,t,[0,W,st0+4,st1-6],0,Math.max(3,W/120));
  // jumbotron
  const jw=W*0.27,jh=hy*0.2,jx=W*0.71,jy=u0+(u1-u0)*0.08;ctx.fillStyle='#0a0c10';ctx.fillRect(jx-4,jy-4,jw+8,jh+8);const jg=ctx.createLinearGradient(0,jy,0,jy+jh);jg.addColorStop(0,c.win>=0?shade(TC(c.win),0.15):'#334');jg.addColorStop(1,c.win>=0?shade(TC(c.win),-0.4):'#112');ctx.fillStyle=jg;ctx.fillRect(jx,jy,jw,jh);
  ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(jh*0.3)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(c.win>=0?'VICTORY!':'FINAL',jx+jw/2,jy+jh*0.32);
  ctx.font=`400 ${Math.round(jh*0.32)}px 'Permanent Marker',cursive`;ctx.fillText(`${score[0]} - ${score[1]}`,jx+jw/2,jy+jh*0.72);ctx.fillStyle='rgba(255,255,255,.08)';for(let y=jy;y<jy+jh;y+=3)ctx.fillRect(jx,y,jw,1);
  // ad boards
  const wb=ctx.createLinearGradient(0,st1,0,hy);wb.addColorStop(0,'#10151c');wb.addColorStop(1,'#1c2530');ctx.fillStyle=wb;ctx.fillRect(0,st1,W,hy-st1);
  ctx.fillStyle=c.win>=0?TC(c.win):'#2563eb';ctx.globalAlpha=0.85;ctx.fillRect(0,st1+(hy-st1)*0.3,W,(hy-st1)*0.4);ctx.globalAlpha=1;
  ctx.fillStyle='rgba(255,255,255,.92)';ctx.font=`800 ${Math.round((hy-st1)*0.34)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  const ad='PAPER FOOTBALL  ·  IMAGINE SPORTS  ·  ',aw=ctx.measureText(ad).width;ctx.textAlign='left';for(let x=-((t*22)%aw);x<W;x+=aw)ctx.fillText(ad,x,st1+(hy-st1)*0.5);
  // light towers
  [[W*0.06,u0*0.9],[W*0.94,u0*0.9]].forEach(([lx,ly])=>{const gl=ctx.createRadialGradient(lx,ly,2,lx,ly,W*0.28);gl.addColorStop(0,'rgba(255,250,225,.55)');gl.addColorStop(1,'rgba(255,250,225,0)');ctx.fillStyle=gl;ctx.fillRect(lx-W*0.3,0,W*0.6,H*0.35);
    ctx.fillStyle='#fffbe6';for(let i=0;i<4;i++)for(let j=0;j<2;j++){ctx.fillRect(lx-W*0.035+i*W*0.019,ly-H*0.012+j*H*0.013,W*0.014,H*0.009)}});
  // grass
  const n=11;for(let k=0;k<n;k++){const a=hy+(fb-hy)*Math.pow(k/n,1.55),b=hy+(fb-hy)*Math.pow((k+1)/n,1.55);ctx.fillStyle=k%2?'#2c8a3c':'#33983f';ctx.fillRect(0,a,W,b-a+1)}
  const vg=ctx.createLinearGradient(0,hy,0,fb);vg.addColorStop(0,'rgba(0,0,0,.25)');vg.addColorStop(0.3,'rgba(0,0,0,0)');ctx.fillStyle=vg;ctx.fillRect(0,hy,W,fb-hy);
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,hy+3);ctx.lineTo(W,hy+3);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)';for(let k=-6;k<=6;k++){const xb=W/2+k*W*0.36,xt=W/2+k*W*0.36*0.42;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(xt,hy+3);ctx.lineTo(xb,fb);ctx.stroke()}
}

/* ---------- venues for the postgame scene ---------- */
function skyG(hy,stops){const g=ctx.createLinearGradient(0,0,0,hy);stops.forEach(([o,c])=>g.addColorStop(o,c));ctx.fillStyle=g;ctx.fillRect(0,0,W,hy)}
function sunGlow(x,y,r,col){const g=ctx.createRadialGradient(x,y,0,x,y,r*6);g.addColorStop(0,col);g.addColorStop(0.12,col);g.addColorStop(0.2,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=g;ctx.fillRect(x-r*6,y-r*6,r*12,r*12)}
function cloudsD(c,t,hy,alpha){c.clouds.forEach(k=>{const x=((k.x+t*k.v)%1.3-0.15)*W,y=hy*k.y,s=W*0.07*k.s;ctx.fillStyle=`rgba(255,255,255,${alpha})`;
  [[0,0,1],[0.9,0.15,0.75],[-0.85,0.2,0.7],[0.35,-0.35,0.8],[-0.35,-0.25,0.65]].forEach(([dx,dy,rr])=>{ctx.beginPath();ctx.arc(x+dx*s,y+dy*s,s*rr*0.7,0,6.29);ctx.fill()})})}
function treeLine(c,yb,h,c1,c2){c.trees.forEach(k=>{const x=k.x*W,r=W*k.r*(h/(H*0.08)),y=yb-r*0.6-k.h*h*0.4;
  ctx.fillStyle=shade(k.c<0.5?c1:c2,-0.15);ctx.beginPath();ctx.arc(x+r*0.15,y+r*0.1,r,0,6.29);ctx.fill();ctx.fillStyle=k.c<0.5?c1:c2;ctx.beginPath();ctx.arc(x,y,r*0.92,0,6.29);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.07)';ctx.beginPath();ctx.arc(x-r*0.3,y-r*0.35,r*0.45,0,6.29);ctx.fill()});ctx.fillStyle=shade(c1,-0.25);ctx.fillRect(0,yb-h*0.25,W,h*0.25)}
function fenceD(y0,y1){ctx.strokeStyle='rgba(200,205,210,.55)';ctx.lineWidth=1;const st=Math.max(5,W/70);
  for(let x=-y1;x<W+y1;x+=st){ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x+(y1-y0),y1);ctx.moveTo(x+(y1-y0),y0);ctx.lineTo(x,y1);ctx.stroke()}
  ctx.strokeStyle='#9aa1a8';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,y0);ctx.lineTo(W,y0);ctx.stroke();for(let x=0;x<=W;x+=W/6){ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y1);ctx.stroke()}}
/* aluminum bleachers in [x0,x1], rows from yT to yB; people sit on them */
function bleach(x0,x1,yT,yB,rows,leg){const rh=(yB-yT)/rows;
  if(leg){ctx.fillStyle='#4b5157';for(let x=x0+6;x<x1;x+=(x1-x0)/5)ctx.fillRect(x,yT,3,yB-yT+leg)}
  for(let i=0;i<rows;i++){const y=yT+i*rh;ctx.fillStyle='#b9c0c7';ctx.fillRect(x0,y+rh*0.55,x1-x0,rh*0.22);ctx.fillStyle='#e4e8ec';ctx.fillRect(x0,y+rh*0.55,x1-x0,rh*0.07);
    ctx.fillStyle='#8a929a';ctx.fillRect(x0,y+rh*0.86,x1-x0,rh*0.14)}}
function fans(c,t,rect,sec,big){const [x0,x1,y0,y1]=rect,list=c.crowd.filter(f=>sec==null||f.sec===sec),ds=big||Math.max(2,W/170);
  list.forEach(f=>{const xx=x0+(x1-x0)*f.x,yy=y0+(y1-y0)*f.y+(f.fan?-Math.abs(Math.sin(t*7+f.ph))*ds*1.2:Math.sin(t*1.5+f.ph)*0.4);
    if(ds<4){ctx.fillStyle=f.c;ctx.fillRect(xx-ds*0.5,yy,ds,ds*1.4);ctx.fillStyle=f.skin;ctx.fillRect(xx-ds*0.35,yy-ds*0.65,ds*0.7,ds*0.6);return}
    ctx.fillStyle=f.c;ctx.beginPath();ctx.roundRect?ctx.roundRect(xx-ds*0.55,yy,ds*1.1,ds*1.5,ds*0.35):ctx.rect(xx-ds*0.55,yy,ds*1.1,ds*1.5);ctx.fill();
    ctx.fillStyle=f.skin;ctx.beginPath();ctx.arc(xx,yy-ds*0.38,ds*0.42,0,6.29);ctx.fill();
    {ctx.fillStyle=f.hair;ctx.beginPath();ctx.arc(xx,yy-ds*0.5,ds*0.42,Math.PI,0);ctx.fill();
      if(f.fan){const a=Math.sin(t*8+f.ph)*0.4;ctx.strokeStyle=f.skin;ctx.lineWidth=ds*0.25;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(xx-ds*0.45,yy+ds*0.1);ctx.lineTo(xx-ds*0.75,yy-ds*(0.9+a));ctx.moveTo(xx+ds*0.45,yy+ds*0.1);ctx.lineTo(xx+ds*0.75,yy-ds*(0.9-a));ctx.stroke()}
      else if(f.phone){ctx.fillStyle='#111';ctx.fillRect(xx-ds*0.18,yy-ds*0.95,ds*0.36,ds*0.55);ctx.fillStyle='rgba(160,210,255,.8)';ctx.fillRect(xx-ds*0.13,yy-ds*0.9,ds*0.26,ds*0.4)}}});
  if(ds<4)for(let k=0;k<3;k++)if(Math.random()<0.3){ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(x0+Math.random()*(x1-x0),y0+Math.random()*(y1-y0),ds*1.1,0,6.29);ctx.fill()}}
function lightPole(x,yT,yB,on,t){ctx.fillStyle='#3a4047';ctx.fillRect(x-2,yT,4,yB-yT);const w=Math.max(22,W*0.07),h=w*0.45;ctx.fillStyle='#2a2f35';ctx.fillRect(x-w/2,yT-h,w,h);
  if(!on)return;for(let i=0;i<4;i++)for(let j=0;j<2;j++){ctx.fillStyle='#fffbe6';ctx.fillRect(x-w/2+3+i*(w-6)/4,yT-h+3+j*(h-6)/2,(w-6)/4-2,(h-6)/2-2)}
  const gl=ctx.createRadialGradient(x,yT-h/2,2,x,yT-h/2,W*0.25);gl.addColorStop(0,'rgba(255,250,225,.6)');gl.addColorStop(1,'rgba(255,250,225,0)');ctx.fillStyle=gl;ctx.fillRect(x-W*0.25,yT-h/2-W*0.25,W*0.5,W*0.5);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,250,225,.05)';ctx.lineWidth=W*0.05;ctx.beginPath();ctx.moveTo(x,yT);ctx.lineTo(W/2+(x-W/2)*0.2,H*0.7);ctx.stroke();ctx.restore()}
function scoreBoard(c,x,y,w,h,lab){ctx.fillStyle='#3a4047';ctx.fillRect(x+w*0.2,y+h,3,h*0.9);ctx.fillRect(x+w*0.8-3,y+h,3,h*0.9);ctx.fillStyle='#111';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#555';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  ctx.fillStyle=c.win>=0?TC(c.win):'#2563eb';ctx.fillRect(x,y,w,h*0.22);ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(h*0.16)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,x+w/2,y+h*0.11);
  ctx.font=`800 ${Math.round(h*0.13)}px Nunito,sans-serif`;ctx.fillStyle='#ffd27a';ctx.fillText('HOME',x+w*0.27,y+h*0.36);ctx.fillText('GUEST',x+w*0.73,y+h*0.36);
  ctx.font=`900 ${Math.round(h*0.38)}px 'Courier New',monospace`;ctx.fillStyle='#ff5a3a';ctx.fillText(String(score[0]).padStart(2,'0'),x+w*0.27,y+h*0.7);ctx.fillText(String(score[1]).padStart(2,'0'),x+w*0.73,y+h*0.7)}
function grassD(hy,fb,o={}){const n=11;for(let k=0;k<n;k++){const a=hy+(fb-hy)*Math.pow(k/n,1.55),b=hy+(fb-hy)*Math.pow((k+1)/n,1.55);ctx.fillStyle=k%2?(o.a||'#2c8a3c'):(o.b||'#33983f');ctx.fillRect(0,a,W,b-a+1)}
  const vg=ctx.createLinearGradient(0,hy,0,fb);vg.addColorStop(0,'rgba(0,0,0,.25)');vg.addColorStop(0.3,'rgba(0,0,0,0)');ctx.fillStyle=vg;ctx.fillRect(0,hy,W,fb-hy);
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,hy+3);ctx.lineTo(W,hy+3);ctx.stroke();
  if(o.lines!==false){ctx.strokeStyle='rgba(255,255,255,.55)';for(let k=-6;k<=6;k++){const xb=W/2+k*W*0.36,xt=W/2+k*W*0.36*0.42;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(xt,hy+3);ctx.lineTo(xb,fb);ctx.stroke()}}
  if(o.cones){for(let k=0;k<7;k++){const x=W*(0.05+k*0.15),y=hy+8;ctx.fillStyle='#ff7a1a';ctx.beginPath();ctx.moveTo(x-5,y+4);ctx.lineTo(x+5,y+4);ctx.lineTo(x,y-7);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x-2.5,y-2,5,1.6)}}}
function venue(c,t,hy,fb){
  const v=c.ven;
  if(v==='college'||v==='pro'){stadium(c,t,hy,fb);return}
  if(v==='park'){ // a sunny Saturday morning at the park: parents on little bleachers, a playground, cones on the sideline
    skyG(hy,[[0,'#5fb2ff'],[1,'#cfeaff']]);sunGlow(W*0.82,hy*0.22,W*0.035,'#fffbe0');cloudsD(c,t,hy,0.9);
    treeLine(c,hy*0.86,H*0.07,'#3f8f3a','#5aa644');
    // playground
    const px=W*0.12,pb=hy*0.86;ctx.strokeStyle='#d33';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px,pb);ctx.lineTo(px+W*0.03,pb-H*0.07);ctx.lineTo(px+W*0.06,pb);ctx.moveTo(px+W*0.07,pb);ctx.lineTo(px+W*0.1,pb-H*0.07);ctx.lineTo(px+W*0.13,pb);ctx.stroke();
    ctx.strokeStyle='#d33';ctx.beginPath();ctx.moveTo(px+W*0.03,pb-H*0.07);ctx.lineTo(px+W*0.1,pb-H*0.07);ctx.stroke();ctx.strokeStyle='#555';ctx.lineWidth=1;
    [px+W*0.055,px+W*0.08].forEach((sx,i)=>{const sw=Math.sin(t*2+i)*W*0.008;ctx.beginPath();ctx.moveTo(sx,pb-H*0.07);ctx.lineTo(sx+sw,pb-H*0.025);ctx.stroke();ctx.fillStyle='#222';ctx.fillRect(sx+sw-4,pb-H*0.025,8,2)});
    ctx.fillStyle='#f2c230';ctx.beginPath();ctx.moveTo(px-W*0.06,pb);ctx.lineTo(px-W*0.015,pb-H*0.045);ctx.lineTo(px-W*0.005,pb-H*0.04);ctx.lineTo(px-W*0.045,pb);ctx.fill();
    fenceD(hy*0.86,hy-2);
    const bx0=W*0.4,bx1=W*0.98,bT=hy*0.6,bB=hy*0.95;bleach(bx0,bx1,bT,bB,3,4);fans(c,t,[bx0+8,bx1-8,bT-4,bB-hy*0.12],null,Math.max(5,W/55));
    ctx.fillStyle=c.win>=0?TC(c.win):'#2563eb';ctx.fillRect(W*0.04,hy*0.88,W*0.3,hy*0.1);ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(hy*0.065)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('GO TEAM!',W*0.19,hy*0.93);
    grassD(hy,fb,{a:'#4aa64a',b:'#55b251',lines:false,cones:true});return}
  if(v==='rec'){ // a rec-league Saturday afternoon: golden light, bigger bleachers, a little scoreboard
    skyG(hy,[[0,'#78b9ef'],[0.7,'#f6d9a6'],[1,'#f9e6c4']]);sunGlow(W*0.15,hy*0.35,W*0.03,'#fff1c8');cloudsD(c,t,hy,0.7);
    treeLine(c,hy*0.62,H*0.06,'#376f34','#4f8a3e');
    scoreBoard(c,W*0.06,hy*0.18,W*0.3,hy*0.26,'REC LEAGUE');
    const bx0=W*0.42,bx1=W*0.98,bT=hy*0.38,bB=hy*0.95;bleach(bx0,bx1,bT,bB,5,4);fans(c,t,[bx0+6,bx1-6,bT,bB-hy*0.1],null,Math.max(4,W/75));
    fenceD(hy*0.8,hy-2);grassD(hy,fb,{a:'#3c9a42',b:'#45a64a'});return}
  if(v==='school'){ // a middle school field at dusk: the school behind the stands, lights just coming on
    skyG(hy,[[0,'#2b3b6b'],[0.45,'#a35a7a'],[0.8,'#f19a5a'],[1,'#f7c48a']]);cloudsD(c,t,hy,0.18);
    const sb=hy*0.55;ctx.fillStyle='#7a3b2c';ctx.fillRect(W*0.05,sb-hy*0.3,W*0.9,hy*0.3);ctx.fillStyle='#5f2c21';ctx.fillRect(W*0.05,sb-hy*0.32,W*0.9,hy*0.03);
    for(let i=0;i<14;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i*3+j)%5===0?'#ffe7a8':'#3a4a66';ctx.fillRect(W*0.08+i*W*0.061,sb-hy*0.25+j*hy*0.12,W*0.04,hy*0.07)}
    ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(hy*0.06)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('MIDDLE SCHOOL',W/2,sb-hy*0.27);
    lightPole(W*0.03,hy*0.12,hy,t>0.5,t);lightPole(W*0.97,hy*0.12,hy,t>0.5,t);
    const bT=hy*0.5,bB=hy*0.96;bleach(W*0.08,W*0.92,bT,bB,6,0);fans(c,t,[W*0.1,W*0.9,bT,bB-hy*0.08],null,Math.max(3,W/95));
    grassD(hy,fb,{a:'#2f8a3c',b:'#38953f'});return}
  // Friday night lights: home stands with a press box, four light towers, the student section going wild
  skyG(hy,[[0,'#04060c'],[1,'#17202e']]);for(let i=0;i<40;i++){ctx.fillStyle=`rgba(255,255,255,${0.3+((i*37)%7)/10})`;ctx.fillRect((i*97)%W,((i*53)%100)/100*hy*0.4,1.5,1.5)}
  const bT=hy*0.32,bB=hy*0.95;ctx.fillStyle='#2b3138';ctx.fillRect(W*0.3,bT-hy*0.16,W*0.4,hy*0.16);ctx.fillStyle='#ffe7a8';for(let i=0;i<6;i++)ctx.fillRect(W*0.32+i*W*0.063,bT-hy*0.12,W*0.05,hy*0.06);
  ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(hy*0.045)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('PRESS',W/2,bT-hy*0.14);
  bleach(0,W,bT,bB,8,0);fans(c,t,[W*0.01,W*0.99,bT,bB-hy*0.06],null,Math.max(3,W/110));
  [0.02,0.27,0.73,0.98].forEach(x=>lightPole(W*x,hy*0.08,bT,true,t));
  scoreBoard(c,W*0.03,hy*0.12,W*0.22,hy*0.2,'HOME OF THE '+String(cfg.teams[0].name).toUpperCase().slice(0,10));
  grassD(hy,fb)}
/* the extra celebration for playoff wins: a banner; bigger rounds add fireworks (balloons for little kids) and
   spotlights; the title game adds a trophy held high, light rays and a nonstop finale */
function grandFX(c,t,dt,fb){const g=c.grand;if(!g||c.win<0)return;const wc=TC(c.win),kids=!!c.age.flag;ctx.save();
  if(g>=2&&!kids){ctx.globalCompositeOperation='lighter';[0.08,0.3,0.7,0.92].forEach((bx,i)=>{const a=-Math.PI/2+Math.sin(t*0.9+i*1.7)*0.45,len=H*1.2,wd=0.07;
      const gr=ctx.createLinearGradient(bx*W,fb,bx*W+Math.cos(a)*len,fb+Math.sin(a)*len);gr.addColorStop(0,'rgba(255,250,220,.22)');gr.addColorStop(1,'rgba(255,250,220,0)');ctx.fillStyle=gr;
      ctx.beginPath();ctx.moveTo(bx*W,fb);ctx.lineTo(bx*W+Math.cos(a-wd)*len,fb+Math.sin(a-wd)*len);ctx.lineTo(bx*W+Math.cos(a+wd)*len,fb+Math.sin(a+wd)*len);ctx.closePath();ctx.fill()});ctx.globalCompositeOperation='source-over'}
  if(g>=2&&!kids){c.fwT-=dt;if(c.fwT<=0){c.fwT=g===3?0.22:0.55;const x=W*(0.1+Math.random()*0.8),y=H*(0.12+Math.random()*0.3),col=[GOLD,wc,'#fff','#ff6b6b','#7dd3fc'][Math.floor(Math.random()*5)],ps=[];
      for(let i=0;i<44;i++){const a=i/44*6.283,sp=W*(0.24+Math.random()*0.14);ps.push({a,sp})}c.fw.push({x,y,t:0,col,ps})}
    ctx.shadowColor='#fff';ctx.shadowBlur=8;c.fw=c.fw.filter(f=>{f.t+=dt;if(f.t>1.4)return false;const k=f.t/1.4;ctx.globalAlpha=Math.max(0,1-k*k);ctx.fillStyle=f.col;
      f.ps.forEach(q=>{const r=q.sp*Math.min(f.t,0.9)*0.9,px=f.x+Math.cos(q.a)*r,py=f.y+Math.sin(q.a)*r+k*k*H*0.08;ctx.beginPath();ctx.arc(px,py,Math.max(2,W*0.009*(1-k*0.5)),0,6.29);ctx.fill()});return true});
    ctx.globalAlpha=1;ctx.shadowBlur=0}
  if(kids&&c.balloons.length)c.balloons.forEach(b=>{const y=(b.y-t*b.v)*H,x=b.x*W+Math.sin(t*1.5+b.ph)*W*0.02;if(y<-H*0.1)return;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y+b.r*W*1.2);ctx.lineTo(x+Math.sin(t*2+b.ph)*4,y+b.r*W*3.2);ctx.stroke();
    ctx.fillStyle=b.c;ctx.beginPath();ctx.ellipse(x,y,b.r*W,b.r*W*1.2,0,0,6.29);ctx.fill();ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.ellipse(x-b.r*W*0.35,y-b.r*W*0.4,b.r*W*0.22,b.r*W*0.32,0,0,6.29);ctx.fill()});
  if(g===3){const rise=Math.min(1,Math.max(0,(t-0.8)/1.2)),cx=W/2,cy=H*0.62-rise*H*0.24,sz=Math.min(W,H)*0.16;
    ctx.save();ctx.globalAlpha=rise*0.5;ctx.translate(cx,cy);ctx.rotate(t*0.35);ctx.fillStyle='rgba(255,224,92,.55)';for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-sz*0.18,-sz*2.6);ctx.lineTo(sz*0.18,-sz*2.6);ctx.closePath();ctx.fill()}ctx.restore();
    ctx.save();ctx.globalAlpha=rise;ctx.translate(cx,cy);const gd=ctx.createLinearGradient(-sz*0.5,0,sz*0.5,0);gd.addColorStop(0,'#b8860b');gd.addColorStop(0.45,'#ffe45c');gd.addColorStop(1,'#a67c00');ctx.fillStyle=gd;ctx.strokeStyle='#5c4300';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-sz*0.45,-sz*0.55);ctx.quadraticCurveTo(-sz*0.42,sz*0.1,0,sz*0.18);ctx.quadraticCurveTo(sz*0.42,sz*0.1,sz*0.45,-sz*0.55);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.lineWidth=sz*0.07;ctx.strokeStyle='#d4a017';ctx.beginPath();ctx.arc(-sz*0.47,-sz*0.3,sz*0.17,Math.PI*0.5,Math.PI*1.5);ctx.stroke();ctx.beginPath();ctx.arc(sz*0.47,-sz*0.3,sz*0.17,-Math.PI*0.5,Math.PI*0.5);ctx.stroke();
    ctx.fillStyle=gd;ctx.fillRect(-sz*0.07,sz*0.16,sz*0.14,sz*0.28);ctx.fillRect(-sz*0.3,sz*0.42,sz*0.6,sz*0.12);ctx.strokeStyle='#5c4300';ctx.lineWidth=2;ctx.strokeRect(-sz*0.3,sz*0.42,sz*0.6,sz*0.12);
    const sh=(t*1.3)%2;if(sh<1){ctx.globalAlpha=rise*0.7*(1-Math.abs(sh-0.5)*2);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-sz*0.2+sh*sz*0.4,-sz*0.25,sz*0.05,sz*0.22,0.3,0,6.29);ctx.fill()}
    ctx.restore()}
  const ba=Math.min(1,Math.max(0,(t-0.4)/0.5)),by=H*0.045+Math.max(78,H*0.16),bw=Math.min(W*0.92,520),bh=Math.max(34,H*0.055),pulse=g===3?1+Math.sin(t*4)*0.03:1;
  ctx.save();ctx.globalAlpha=ba;ctx.translate(W/2,by);ctx.scale(pulse,pulse);ctx.fillStyle=g===3?GOLD:wc;ctx.strokeStyle='#1b1405';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-bw/2-18,bh*0.15);ctx.lineTo(-bw/2,-bh/2);ctx.lineTo(bw/2,-bh/2);ctx.lineTo(bw/2+18,bh*0.15);ctx.lineTo(bw/2,bh/2);ctx.lineTo(-bw/2,bh/2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=g===3?'#1b1405':'#fff';ctx.font=`400 ${Math.round(Math.min(bh*0.62,bw/Math.max(8,c.grandText.length)*1.55))}px 'Permanent Marker',cursive`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(c.grandText,0,2);ctx.restore();
  ctx.restore()}
function bars(c,t,fb,label){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H*0.045);ctx.fillRect(0,fb,W,H-fb);
  // broadcast score bug
  const bh=Math.min(44,(H-fb)*0.62),by=fb-bh-10,bw=Math.min(W-24,380),bx=(W-bw)/2,a=Math.min(1,t/0.5);
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(12,16,22,.92)';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,bh,10):ctx.rect(bx,by,bw,bh);ctx.fill();
  const chip=bw*0.2;ctx.fillStyle=GOLD;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,chip,bh,[10,0,0,10]):ctx.rect(bx,by,chip,bh);ctx.fill();
  ctx.fillStyle='#1b1405';ctx.font=`900 ${Math.round(bh*0.32)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ot?'FINAL/OT':'FINAL',bx+chip/2,by+bh/2);
  const cw=(bw-chip)/2;[0,1].forEach(i=>{const x0=bx+chip+i*cw,w=c.win===i;ctx.fillStyle=TC(i);ctx.fillRect(x0+6,by+8,5,bh-16);
    ctx.fillStyle=w||c.win<0?'#fff':'rgba(255,255,255,.6)';ctx.textAlign='left';ctx.font=`900 ${Math.round(bh*0.36)}px Nunito,sans-serif`;ctx.fillText(name(i),x0+18,by+bh/2);
    ctx.textAlign='right';ctx.font=`400 ${Math.round(bh*0.55)}px 'Permanent Marker',cursive`;ctx.fillText(String(score[i]),x0+cw-10,by+bh/2+1)});
  ctx.restore();
  if(label){ctx.save();ctx.globalAlpha=Math.min(1,t/0.6);ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=10;ctx.shadowOffsetY=2;text(label,W/2,H*0.045+Math.max(26,H*0.06),clamp(W*0.075,24,44),'#fff');ctx.restore()}
  ctx.fillStyle='rgba(255,255,255,.6)';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillText('Tap to skip',W-10,fb+(H-fb)/2);
}
function drawCut(dt){
  const c=cut;c.t+=dt;if(c.t>=c.dur){endCut();return}
  const t=c.t,ph2=c.ph2||5.6,hy=H*0.34,fb=H-Math.max(40,H*0.075),depth=d=>hy+(fb-hy-8)*d,base=Math.min(H*0.44,W*0.36);
  const sc=d=>0.42+0.62*d;
  ctx.save();
  const zoomT=t<ph2?t/ph2:(t-ph2)/(c.dur-ph2),z=1+0.045*zoomT;ctx.translate(W/2,H*0.6);ctx.scale(z,z);ctx.translate(-W/2,-H*0.6);
  venue(c,t,hy,fb);
  const K=c.age,list=[],add=(xn,d,fn,adult)=>list.push({y:depth(d),x:xn*W,s:base*sc(d)*(adult?1:K.sc),fn});
  if(t<ph2&&!c.tie){
    const W0=c.win,Wn=W0?c.B:c.A,Ln=W0?c.A:c.B,wc=TC(W0),lc=TC(1-W0);
    // losers, far back, heading off
    const lose=[['helmet',0.14,0.24],['kneel',0.36,0.3],['walk',0.6,0.2],['hips',0.8,0.28],['crouch',0.5,0.12],['walk',0.9,0.16]];
    lose.forEach(([k,xn,d],i)=>{const p=Ln[i];add(k==='walk'?xn-t*0.025:xn,d,(x,y,s)=>{const b={col:lc,num:p.num,skin:p.skin,hair:p.hair,mood:'sad',tear:i%2===0,ph:i*0.37,helmet:k!=='walk'||i>3};
      if(k==='helmet')player(x,y,s,{...b,tilt:0.35,armL:{to:[-0.05*s,-0.47*s],flip:1},armR:{to:[0.05*s,-0.47*s],flip:-1}});
      else if(k==='kneel')player(x,y,s,{...b,hipH:0.27,tilt:0.55,legs:[[0.05,-1.45],[1.35,-1.35]],armL:[0.3,0.5],armR:{to:[0.27*s,-0.02*s],flip:-1}});
      else if(k==='hips')player(x,y,s,{...b,tilt:0.45,armL:{to:[-0.13*s,-0.03*s],flip:-1},armR:{to:[0.13*s,-0.03*s],flip:1}});
      else if(k==='crouch')player(x,y,s,{...b,hipH:0.42,lean:0,tilt:0.6,legs:[[0.45,-0.7],[0.45,-0.7]],armL:[0.15,-0.05],armR:[0.15,-0.05]});
      else{const w=Math.sin(t*4.2+i);player(x,y,s,{...b,dir:-1,back:false,helmet:false,carryR:true,tilt:0.35,legs:[[w*0.3,w>0?0:-w*0.35],[-w*0.3,w<0?0:w*0.35]],armL:[-w*0.3,0.2],armR:[w*0.25,0.15]})}})});
    // winners up front
    const per=0.95,J=t=>Math.abs(Math.sin(t*Math.PI/per));
    add(0.16,0.9,(x,y,s)=>{const j=J(t),p=Wn[0];player(x,y,s,{col:wc,num:p.num,skin:p.skin,hair:p.hair,helmet:true,mood:'yell',lift:j*0.32,armL:[2.7+j*0.25,0.15],armR:[2.7+j*0.25,0.15],legs:j>0.25?[[0.5,-0.9],[0.5,-0.9]]:[[0.12,0],[0.12,0]]})});
    add(0.5,0.98,(x,y,s)=>{const p=Wn[1],pump=Math.sin(t*9);player(x,y,s,{col:wc,num:p.num,skin:p.skin,hair:p.hair,helmet:false,mood:'yell',carryR:true,armR:[3.05,0.05],armL:[2.3+pump*0.35,0.9+pump*0.3],legs:[[0.15,0],[0.15,0]],lift:Math.max(0,Math.sin(t*4.5))*0.05})});
    add(0.84,0.88,(x,y,s)=>{const p=Wn[2];player(x,y,s,{col:wc,num:p.num,skin:p.skin,hair:p.hair,helmet:true,mood:'happy',armR:[2.85,0.05],armL:{to:[-0.13*s,-0.03*s],flip:-1},legs:[[0.1,0],[0.18,0]],roll:0.1})});
    // chest bump, every 1.8 s
    const cb=(t%1.8)/1.8,cj=cb<0.55?Math.sin(cb/0.55*Math.PI):0,cl=cj>0.92;
    [[0,1],[1,-1]].forEach(([k,dd])=>add(0.36+k*0.13-dd*cj*0.035+(cl?0:0),0.62,(x,y,s)=>{const p=Wn[3+k];player(x,y,s,{col:wc,num:p.num,skin:p.skin,hair:p.hair,helmet:true,dir:dd,mood:'yell',lift:cj*0.3,lean:-0.15*cj,
      armL:[-0.9-cj*0.6,0.4],armR:[-1.2-cj*0.6,0.3],legs:cj>0.2?[[0.7,-1.2],[0.3,-0.7]]:[[0.05,0],[-0.05,0]]})}));
    if(K.k>=0.6){ // little kids: a group hug for the coach, who kneels down to their level, and bubbles from the stands
      const gx=0.72,gd=0.6,sq=Math.max(0,Math.sin(t*3))*0.06;
      add(gx,gd-0.001,(x,y,s)=>{player(x,y,s,{coach:true,col:wc,skin:SKIN[1],hair:HAIR[5],helmet:false,mood:'happy',hipH:0.27,tilt:0.1,legs:[[0.05,-1.45],[1.35,-1.35]],armL:[1.3+sq,0.3],armR:[1.3+sq,0.3]});
        const hy2=y-s*0.68;ctx.fillStyle=wc;ctx.beginPath();ctx.ellipse(x,hy2-s*0.025,s*0.07,s*0.045,0,Math.PI,0);ctx.fill();ctx.fillRect(x-s*0.07,hy2-s*0.03,s*0.11,s*0.015);
        ctx.strokeStyle='#ddd';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-s*0.03,y-s*0.6);ctx.lineTo(x+s*0.02,y-s*0.48);ctx.stroke();ctx.fillStyle='#c0c4c8';ctx.fillRect(x+s*0.01,y-s*0.49,s*0.03,s*0.018)},true);
      [[-1,0.012],[1,0.012],[-1,-0.02],[1,-0.02]].forEach(([dd,dz],k)=>add(gx,gd+dz,(x0,y,s)=>{const p=Wn[5-k%2+ (k>1?-1:0)]||Wn[0],x=x0+dd*s*(k>1?0.55:0.4),b=Math.abs(Math.sin(t*3+k))*0.04;
        player(x,y,s,{col:wc,num:p.num,skin:p.skin,hair:p.hair,mood:'happy',dir:-dd,lift:b,lean:-0.25,ph:k,armL:{to:[-dd*s*0.32,-s*0.42],flip:dd},armR:{to:[-dd*s*0.36,-s*0.38],flip:dd},legs:[[0.15,-0.1],[-0.1,0]]})}));
      c.bub.forEach(b=>{const yy=((b.y-t*b.v)%1.2+1.2)%1.2*H*0.9,xx=b.x*W+Math.sin(t*1.5+b.ph)*12,r=b.r*W;ctx.save();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(xx,yy,r,0,6.29);ctx.stroke();
        const g=ctx.createRadialGradient(xx-r*0.3,yy-r*0.3,0,xx,yy,r);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(0.7,'rgba(180,220,255,.08)');g.addColorStop(1,'rgba(255,180,240,.25)');ctx.fillStyle=g;ctx.fill();ctx.restore()});
    }else{
    // gatorade bath for the coach
    const gx=0.72,gd=0.6,tip=clamp((t-1.1)/1.0,0,1),pour=t>1.6&&t<3.6;
    add(gx,gd-0.001,(x,y,s)=>{const wet=clamp((t-1.8)/0.6,0,1),cringe=t>1.7?1:0;
      player(x,y,s*0.97,{coach:true,col:wc,skin:SKIN[1],hair:HAIR[5],helmet:false,mood:cringe?'yell':'happy',tilt:cringe*0.25,armL:cringe?[2.5,1.2]:[0.2,0.1],armR:cringe?[2.5,1.2]:[0.2,0.1],legs:[[0.1,0],[0.1,0]]});
      // cap + headset
      const hy2=y-s*0.97*0.885-s*0.02;ctx.fillStyle=wc;ctx.beginPath();ctx.ellipse(x,hy2-s*0.025,s*0.07,s*0.045,0,Math.PI,0);ctx.fill();ctx.fillRect(x-s*0.07,hy2-s*0.03,s*0.11,s*0.015);
      ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,hy2+s*0.005,s*0.072,Math.PI*1.05,Math.PI*1.95);ctx.stroke();
      if(wet>0){ctx.fillStyle=`rgba(255,140,20,${0.28*wet})`;ctx.beginPath();ctx.moveTo(x-s*0.14,y-s*0.76);ctx.lineTo(x+s*0.14,y-s*0.76);ctx.lineTo(x+s*0.1,y-s*0.5);ctx.quadraticCurveTo(x,y-s*0.44,x-s*0.1,y-s*0.52);ctx.closePath();ctx.fill();
        for(let q=0;q<4;q++){const dy=((t*0.7+q*0.25)%1)*s*0.4;ctx.fillStyle=`rgba(255,150,30,${0.6*wet})`;ctx.beginPath();ctx.ellipse(x-s*0.1+q*s*0.065,y-s*0.7+dy,s*0.008,s*0.016,0,0,6.29);ctx.fill()}}},true);
    [[-1,0],[1,0]].forEach(([dd],k)=>add(gx,gd-0.03-0.002*k,(x0,y,s)=>{const p=Wn[5+k],x=x0+dd*s*0.24/K.sc;
      const sC=s/K.sc,bx=x0,bTop=y-sC*1.2;player(x,y,s,{col:wc,num:p.num,skin:p.skin,hair:p.hair,helmet:true,mood:'yell',dir:-dd,
        armL:{to:[bx-dd*s*0.1-x,bTop+s*0.03-y+s*0.49],flip:dd},armR:{to:[bx-dd*s*0.08-x,bTop-s*0.03-y+s*0.49],flip:dd},legs:[[0.15,-0.1],[-0.1,0]]});
      if(k===1){ // the bucket, tipped over the coach
        ctx.save();ctx.translate(bx,bTop-tip*sC*0.05);ctx.rotate(tip*2.1);const bw=sC*0.2,bh=sC*0.22;
        const bg=ctx.createLinearGradient(-bw/2,0,bw/2,0);bg.addColorStop(0,'#d2560c');bg.addColorStop(0.5,'#ff8a1f');bg.addColorStop(1,'#c44d08');ctx.fillStyle=bg;
        ctx.beginPath();ctx.moveTo(-bw/2,-bh/2);ctx.lineTo(bw/2,-bh/2);ctx.lineTo(bw*0.42,bh/2);ctx.lineTo(-bw*0.42,bh/2);ctx.closePath();ctx.fill();
        ctx.fillStyle='#fff';ctx.fillRect(-bw*0.3,-bh*0.08,bw*0.6,bh*0.16);ctx.fillStyle='#ff8a1f';ctx.font=`900 ${Math.round(bh*0.13)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ICE',0,0);
        ctx.strokeStyle='#777';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-bh/2,bw*0.5,Math.PI,0);ctx.stroke();ctx.restore();
        if(pour){for(let q=0;q<5;q++)c.drops.push({x:bx+(Math.random()-0.5)*s*0.12,y:bTop+s*0.06,vx:(Math.random()-0.5)*s*0.6,vy:s*(0.2+Math.random()*0.5),r:s*(0.008+Math.random()*0.014),ice:Math.random()<0.12,g:s*4.5,floor:y-s*0.02})}
        c.drops=c.drops.filter(d=>{d.vy+=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;return d.y<d.floor});
        c.drops.forEach(d=>{ctx.fillStyle=d.ice?'rgba(230,248,255,.9)':'rgba(255,150,30,.85)';if(d.ice)ctx.fillRect(d.x,d.y,d.r*2.2,d.r*2.2);else{ctx.beginPath();ctx.ellipse(d.x,d.y,d.r,d.r*1.8,0,0,6.29);ctx.fill()}})}}));
    }
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.fn(o.x,o.y,o.s));
    c.conf.forEach(f=>{const yy=((f.y+t*f.v)%1.3)*H,xx=f.x*W+Math.sin(t*2.6+f.s)*14,sz=Math.max(3,W/90);ctx.save();ctx.translate(xx,yy);ctx.rotate(t*5+f.s);ctx.scale(1,Math.abs(Math.sin(t*6+f.s))+0.15);ctx.fillStyle=f.c;ctx.fillRect(-sz,-sz*0.6,sz*2,sz*1.2);ctx.restore()});
    ctx.restore();grandFX(c,t,dt,fb);const wn=cfg.teams[W0].name;bars(c,t,fb,`${wn} win${/s$/.test(wn)?'':'s'}!`);return;
  }
  if(t<ph2){ // tie: both teams stand around, hands on hips
    [[c.A,0,0.72],[c.B,1,0.38]].forEach(([P,ti,d])=>P.slice(0,5).forEach((p,i)=>add(0.12+i*0.19+ti*0.05,d+(i%2)*0.06,(x,y,s)=>player(x,y,s,{col:TC(ti),num:p.num,skin:p.skin,hair:p.hair,helmet:i%2===0,mood:'sad',tilt:0.3,armL:{to:[-0.13*s,-0.03*s],flip:-1},armR:{to:[0.13*s,-0.03*s],flip:1}}))));
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.fn(o.x,o.y,o.s));ctx.restore();bars(c,t,fb,'Tie game');return;
  }
  // handshake line at midfield, helmets off
  const u=t-ph2,dA=0.6,dB=0.53,sp=0.085,gap=0.15;
  const row=(P,ti,dir,d)=>P.slice(0,7).map((p,i)=>({p,ti,dir,d,xn:0.5-dir*(0.2+i*gap)+dir*u*sp}));
  const A=row(c.A,0,1,dA),B=row(c.B,1,-1,dB);
  const shake=(o,others)=>others.find(q=>Math.abs(q.xn-o.xn)<0.075);
  const walker=(o,partner)=>add(o.xn,o.d,(x,y,s)=>{const w=Math.sin(u*5.5+o.xn*30),winr=c.win===o.ti,mood=c.win<0||winr?'happy':'flat';
    let armR=[w*0.3,0.15],hm=null;
    if(partner){const py=depth(partner.d),ps=base*sc(partner.d);hm=[(x+partner.xn*W)/2,((y-s*0.6)+(py-ps*0.6))/2];armR={to:[hm[0]-x,hm[1]-y+s*0.49],flip:o.dir>0?1:-1}}
    const h=player(x,y,s,{col:TC(o.ti),num:o.p.num,skin:o.p.skin,hair:o.p.hair,helmet:false,dir:o.dir,mood,carryL:true,tilt:winr?0:0.2,
      legs:[[w*0.32,w>0?0:-w*0.4],[-w*0.32,w<0?0:w*0.4]],armL:[-w*0.25,0.2],armR});
    if(hm){ctx.fillStyle=o.p.skin;ctx.beginPath();ctx.ellipse(hm[0],hm[1],s*0.045,s*0.035,0,0,6.29);ctx.fill()}});
  A.forEach(o=>walker(o,shake(o,B)));B.forEach(o=>walker(o,shake(o,A)));
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.fn(o.x,o.y,o.s));
  ctx.restore();bars(c,u+0.0001,fb,'Good game');
}

/* ---------- box score ---------- */
/* Player of the game: a quick production score (yards, touchdowns, turnovers, defensive plays, kicks),
   with a bump for being on the winning side. */
const gameScore=b=>b.py/25+b.ptd*4-b.pint*2+(b.ry+b.rcy)/10+(b.rtd+b.rctd)*6-b.fum*2+b.dint*5+b.frec*4+b.sk*3+b.pbu*1.5+b.stf*1.5+b.fgm*3+b.xpm;
function bxParts(b){const parts=[];
      if(b.pa)parts.push(`${b.pc}/${b.pa} (${Math.round(b.pc/b.pa*100)}%) ${b.py} yds ${b.ptd} TD${b.pint?` ${b.pint} INT`:''}`);
      if(b.ra)parts.push(`${b.ra} rush ${b.ry} yds${b.rtd?` ${b.rtd} TD`:''}`);
      if(b.rc)parts.push(`${b.rc} rec ${b.rcy} yds${b.rctd?` ${b.rctd} TD`:''}`);
      if(b.fga||b.xpa)parts.push(`FG ${b.fgm}/${b.fga}${b.fga?' ('+[['f20','<30'],['f30','30s'],['f40','40s'],['f50','50+']].filter(([k])=>b[k+'a']).map(([k,l])=>`${l} ${b[k+'m']}/${b[k+'a']}`).join(', ')+')':''} · XP ${b.xpm}/${b.xpa}`);
      if(b.ko)parts.push(`${b.ko} kickoff${b.ko>1?'s':''}, ${b.kotb} TB, opp start ${(b.kost/b.ko).toFixed(0)}`);
      if(b.pn)parts.push(`${b.pn} punts ${b.pny} yds, ${b.pi20} in 20, opp start ${(b.pst/b.pn).toFixed(0)}`);
      if(b.fum)parts.push(`${b.fum} fumble${b.fum>1?'s':''} lost`);
      if(b.dint)parts.push(`${b.dint} INT on defense`);
      if(b.sk)parts.push(`${b.sk} sack${b.sk>1?'s':''}`);if(b.pbu)parts.push(`${b.pbu} pass${b.pbu>1?'es':''} broken up`);if(b.stf)parts.push(`${b.stf} run stuff${b.stf>1?'s':''}`);
      if(b.frec)parts.push(`${b.frec} fumble rec`);
  return parts}
function showBox(final){
  const roster=t=>cfg.teams[t].players.concat(cfg.teams[t].defense||[]).concat(cfg.teams[t].kickerP?[cfg.teams[t].kickerP]:[]);
  const tbl=t=>{const P=roster(t);if(classic||!P.length)return '';
    const rows=P.map(p=>{const b=box[p.id]||line(p.id);return `<tr><td>${esc(p.pos)}</td><td>${esc(p.name)}</td><td>${bxParts(b).join(' · ')||'–'}</td></tr>`}).join('');
    return `<h3 style="color:${esc(TC(t))}">${esc(cfg.teams[t].name)} · ${score[t]}</h3><table class="bx">${rows}</table>`};
  const tt=t=>{const P=cfg.teams[t].players,o={py:0,ry:0,pl:0,pa:0,ra:0,to:0};P.forEach(p=>{const b=box[p.id];if(!b)return;o.py+=b.py;o.ry+=b.ry;o.pa+=b.pa;o.ra+=b.ra;o.to+=b.pint+b.fum});o.pl=o.pa+o.ra;o.y=o.py+o.ry;return o};
  const C='text-align:center;width:24%',team=classic?'':(()=>{const a=tt(0),b=tt(1),row=(l,f)=>`<tr><td style="${C};font-weight:800">${f(a)}</td><td style="text-align:center;color:var(--mute,#888)">${l}</td><td style="${C};font-weight:800">${f(b)}</td></tr>`,ypp=o=>o.pl?(o.y/o.pl).toFixed(1):'0.0';
    return `<h3>Team stats</h3><table class="bx" style="width:100%;table-layout:fixed"><tr><td style="${C};color:${esc(TC(0))};font-weight:900">${esc(name(0))}</td><td></td><td style="${C};color:${esc(TC(1))};font-weight:900">${esc(name(1))}</td></tr>${row('Total yards',o=>o.y)}${row('Plays',o=>o.pl)}${row('Yards per play',ypp)}${row('Passing yards',o=>o.py)}${row('Rushing yards',o=>o.ry)}${row('Turnovers',o=>o.to)}</table>`})();
  const win=score[0]===score[1]?-1:score[0]>score[1]?0:1;let best=null;
  if(!classic)[0,1].forEach(t=>roster(t).forEach(p=>{const b=box[p.id];if(!b)return;const v=gameScore(b)*(t===win?1.2:1);if(!best||v>best.v)best={v,p,t,b}}));
  const pog=best&&best.v>0?`<div style="margin:2px 0 12px;padding:10px 12px;border-radius:12px;background:rgba(245,207,29,.16);border:1px solid rgba(245,207,29,.55)"><div style="font-size:12px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;opacity:.75">★ Player of the game</div>
    <div style="font-weight:900;font-size:17px;margin-top:2px"><span style="color:${esc(TC(best.t))}">${esc(best.p.name)}</span> <span style="opacity:.6;font-size:13px">${esc(best.p.pos)} · ${esc(name(best.t))}</span></div><div style="font-size:14px;margin-top:2px">${bxParts(best.b).join(' · ')}</div></div>`:'';
  const w=score[0]===score[1]?'Tie game':`${cfg.teams[score[0]>score[1]?0:1].name} win${/s$/.test(cfg.teams[score[0]>score[1]?0:1].name)?'':'s'}!`;
  $('gBoxT').textContent=final?w:'Box score';$('gBoxS').textContent=`${name(0)} ${score[0]} · ${name(1)} ${score[1]}${final&&ot?' (OT)':''}`;
  $('gBoxB').innerHTML=(tbl(0)+tbl(1)?pog+team+tbl(0)+tbl(1):'')||'<p class="mute">No player stats in classic mode.</p>';
  $('gBoxClose').hidden=final;$('gDone').hidden=!final;$('gBox').hidden=false;
}
PF.Game={start,stop};
})();
