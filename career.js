/* Career mode: one player, from kindergarten to the pros. Built on the franchise league engine.
   The human plays every game his team plays, but makes no roster moves. */
(function(){
const PF=window.PF=window.PF||{};const LG=PF.L;
const ORDER=['prek','k2','e35','ms','hs','college','pro'];
/* 6-game seasons below high school, 8 in high school. With a real county, n and confs come from its towns. */
const SETUP={prek:{n:20,games:6,po:4,confs:4,divs:1,st:1},k2:{n:20,games:6,po:4,confs:4,divs:1,st:1},e35:{n:20,games:6,po:4,confs:4,divs:1,st:1},elem:{n:8,games:6,po:4,confs:1,divs:1},ms:{n:20,games:6,po:4,confs:4,divs:1,st:1},hs:{n:20,games:8,po:4,confs:4,divs:1,st:1},college:{n:16,games:12,po:8,confs:2,divs:2},pro:{n:32,games:17,po:14,confs:2,divs:4},rec:{n:8,games:10,po:4,confs:1,divs:1}};
const START_AGE={prek:4,k2:5,e35:8,elem:5,ms:11,hs:14,college:18,pro:22};
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* School levels play a county season, then a county playoff (semis and final) and a state tournament against the
   champions of 7 other counties. Those 7 teams are in the league but flagged out: no regular season, no standings. */
const SCHOOL=['prek','k2','e35','ms','hs'];
const SUF={prek:'Preschool',k2:'Elementary',e35:'Elementary',elem:'Elementary',ms:'Middle School',hs:'High School'};
const STEMS=['Lincoln','Washington','Jefferson','Roosevelt','Kennedy','Lakeview','Hillside','Oak Ridge','Maple Grove','Riverside','Westbrook','Eastwood','Northgate','Southfield','Pine Valley','Cedar Creek','Fairview','Brookside','Sunnyside','Highland','Meadowbrook','Stonebridge','Willow Creek','Harbor View','Franklin','Madison','Central','Valley View','Forest Hills','Bayside','Mountain View','Greenwood','Parkside','Crestwood','Spring Hill','Clearwater'];
function schoolNames(level,n,avoid=[]){const st=LG.shuffle(STEMS.filter(x=>!avoid.some(a=>a.startsWith(x)))),ni=LG.shuffle(LG.NICKS.slice());return Array.from({length:n},(_,i)=>({city:`${st[i%st.length]} ${SUF[level]}`,nick:ni[i%ni.length]}))}
function renameTeam(L,t,city,nick){t.city=city;t.nick=nick;const taken=new Set(L.teams.filter(x=>x!==t).map(x=>x.abbr));t.abbr=LG.abbrOf(city,nick,taken)}
const inCounty=L=>L.teams.filter(t=>!t.out);
/* ---------- real county leagues ----------
   With a real hometown, the county league is every real town in the county (Census places, towns.js), one school
   each: "Amityville High School", "Babylon High School"... Big counties split by division: once a county has 16+
   towns, Division 1 is the bigger half by population and Division 2 the rest (your own town always plays in the
   division you picked). Conferences are 6 to 8 neighbors (towns.js lists them in map order), named for their biggest
   town. A county with 11 or fewer towns is one conference. A one-town county has no county season; its school goes
   straight to the state tournament. The state tournament's other 7 teams are real towns from other counties. */
/* a real county: one with Census places, or one with none (3 counties) where your own town is the only school */
/* Census places that are campuses or bases, not towns: still hometowns, but they don't field a school */
const NOT_TOWN=/\b(University|College|SUNY|Campus|Air Force Base|AFB|Naval|Joint Base|Military|Academy)\b/;
const realHome=h=>!!(h&&h.state&&h.county&&PF.townsGeo&&PF.TOWNS[h.state]&&(PF.townsGeo(h.state,h.county).length||h.town));
/* Division by school size: in a county with 16+ towns, the bigger half (by population) plays Division 1, the rest Division 2 */
function autoDiv(home){if(!home||!home.state||!home.county||!PF.townsGeo)return null;const all=PF.townsGeo(home.state,home.county).filter(x=>!NOT_TOWN.test(x.town)||x.town===home.town);if(!all.length)return null;
  const me=all.find(x=>x.town===home.town),pop=me?me.pop:0;if(all.length<16)return{div:1,pop,n:all.length,split:false};
  const byPop=all.slice().sort((a,b)=>b.pop-a.pop),half=Math.ceil(all.length/2),big=new Set(byPop.slice(0,half).map(x=>x.town));return{div:me&&big.has(me.town)?1:2,pop,n:all.length,split:true,cut:byPop[half-1].pop}}
function divTowns(home,div){const all=PF.townsGeo(home.state,home.county).filter(x=>!NOT_TOWN.test(x.town)||x.town===home.town);if(all.length<16||!div)return all;
  const byPop=all.slice().sort((a,b)=>b.pop-a.pop),half=Math.ceil(all.length/2),big=new Set(byPop.slice(0,half).map(x=>x.town));
  let set=all.filter(x=>div===1?big.has(x.town):!big.has(x.town));
  const mine=all.find(x=>x.town===home.town);
  if(mine&&!set.includes(mine)){/* your town plays in your division: it swaps with the town closest to the line */
    const edge=div===1?byPop[half-1]:byPop[half];set=set.filter(x=>x!==edge).concat([mine]).sort((a,b)=>a.i-b.i)}
  return set}
/* the other schools in your county league, in map order: [{city,nick,town}] */
function countyOthers(level,home,div){if(!realHome(home))return null;const ni=LG.shuffle(LG.NICKS.slice());
  return divTowns(home,div).filter(x=>x.town!==home.town).map((x,i)=>({city:`${x.town} ${SUF[level]}`,nick:ni[i%ni.length],town:x.town}))}
/* 7 real towns from elsewhere in the state for the state tournament: bigger towns in Division 1 */
function stateTeams(level,home,div,avoid){const out=[],seen=new Set(avoid);const pool=[];
  PF.townsGeo(home.state,home.county).forEach(x=>seen.add(x.town));
  Object.keys(PF.TOWNS[home.state]||{}).forEach(c=>{if(c===home.county)return;PF.townsGeo(home.state,c).forEach(x=>{if(!seen.has(x.town)&&!NOT_TOWN.test(x.town))pool.push(x)})});
  pool.sort((a,b)=>b.pop-a.pop);const n=pool.length,band=div===2?pool.slice(Math.floor(n*0.25),Math.max(Math.floor(n*0.25)+7,Math.floor(n*0.75))):pool.slice(0,Math.max(7,Math.floor(n*0.25)));
  LG.shuffle(band.slice()).forEach(x=>{if(out.length<7&&!seen.has(x.town)){seen.add(x.town);out.push(x.town)}});
  const ni=LG.shuffle(LG.NICKS.slice()),fill=schoolNames(level,7,out);return Array.from({length:7},(_,i)=>out[i]?{city:`${out[i]} ${SUF[level]}`,nick:ni[i%ni.length]}:fill[i])}
/* conferences: split the map-ordered list into runs of 6-8 neighbors */
function confPlan(n){return n<=11?1:Math.floor(n/6)}
function realLeagueTeams(level,o,named){const home=o.home,div=+o.div===2?2:1,geo=PF.townsGeo(home.state,home.county),rank=t=>{const g=geo.find(x=>x.town===t);return g?g.i:1e6};
  const others=(named&&named.others&&named.others.length&&named.others.every(x=>x&&x.town)?named.others:countyOthers(level,home,div)).map(x=>({city:x.city,nick:x.nick,town:x.town}));
  const ni=LG.shuffle(LG.NICKS.slice());
  const own={city:named&&named.city?named.city:`${home.town} ${SUF[level]}`,nick:named&&named.nick||ni[0],town:home.town};
  const county=[own].concat(others).map(t=>({...t,ctrl:false}));
  const order=county.map((t,i)=>i).sort((a,b)=>rank(county[a].town)-rank(county[b].town)||a-b),k=confPlan(county.length);
  order.forEach((ix,j)=>{county[ix].conf=Math.floor(j*k/county.length)});
  const confNames=Array.from({length:k},(_,c)=>{const inC=county.filter(t=>t.conf===c),big=inC.map(t=>geo.find(x=>x.town===t.town)).filter(Boolean).sort((a,b)=>b.pop-a.pop)[0];return k>1?(big?big.town:'County')+' Conference':'County League'});
  const st=stateTeams(level,home,div,county.map(t=>t.town)).map(t=>({...t,ctrl:false,out:true}));
  return{teams:county.concat(st),n:county.length,k,confNames}}
/* Two divisions at every school level. Division 1 is the stronger one. */
const DIVADJ={1:3,2:-3};

/* Age on September 1 of a season (the school-year cutoff). */
/* the age you turn during that calendar year: the New York kindergarten cutoff is Dec. 31, so a kid born in November
   or December starts kindergarten at 4 and turns 5 that fall */
function ageOn(birth,season){const [y]=String(birth).split('-').map(Number);if(!y)return null;return season-y}
function birthYear(b){return +String(b).split('-')[0]}

function leagueFor(level,season,o,named){
  if(level==='college'&&PF.CFB)return PF.CFB.league(season,o,named);
  if(level==='pro'&&PF.PRO)return PF.PRO.league(season,o,named);
  const S=SETUP[level],st=!!S.st,real=st&&realHome(o.home)?realLeagueTeams(level,o,named):null,teams=real?real.teams:(st?schoolNames(level,S.n+7):LG.randTeams(S.n)).map(t=>({...t,ctrl:false}));
  if(!real&&named&&named.city){teams[0].city=named.city;teams[0].nick=named.nick||teams[0].nick}
  if(!real&&named&&named.others)named.others.forEach((x,i)=>{if(teams[i+1]&&x&&x.city)Object.assign(teams[i+1],{city:x.city,nick:x.nick||teams[i+1].nick})});
  const nC=real?real.n:S.n,kC=real?real.k:S.confs;
  const lv=LG.LEVELS[level],div=st?(+o.div===2?2:1):0;
  const L=LG.newLeague({gender:o.gender,sepK:!!o.sepK,sepD:!!o.sepD,adj:div?DIVADJ[div]:0,div,level,teams,season,name:o.leagueName||LG.lvLabel(level,o.squad)+' League',games:S.games,playoffs:S.po,confs:kC,divs:S.divs,squad:level==='hs'&&(o.squad==='jv'||o.squad==='vs')?o.squad:undefined,rosterSize:o.rosterSize||5,bench:o.bench??2,
    salary:lv.salary,capOn:level!=='college',cap:lv.cap,defense:!!o.defense,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty});
  if(st){L.set.stateFmt=true;L.set.nTeams=nC;L.set.confs=kC;if(real){L.confNames=real.confNames;L.set.county=o.home.county;L.set.cstate=o.home.state}
    L.teams.slice(0,nC).forEach((t,i)=>{t.conf=real?teams[i].conf:i%kC;t.div=0;if(real)t.town=teams[i].town});L.teams.slice(nC).forEach(t=>{t.conf=0;t.div=0;t.out=true;LG.teamPlayers(L,t.id).forEach(p=>{p.ovr=clamp(p.ovr+4,20,99);if(p.off!=null){p.off=clamp(p.off+4,0,99);p.def=clamp(p.def+4,0,99)}});LG.autoDepth(L,t.id)});
    if(o.home)L.home=o.home;LG.makeSchedule(L);
    (L.news||[]).concat(L.tx||[]).forEach(n=>{if(n&&typeof n.t==='string')n.t=n.t.replace(/founded with \d+ teams/,`founded with ${nC} teams`);if(n&&typeof n.text==='string')n.text=n.text.replace(/founded with \d+ teams/,`founded with ${nC} teams`)})}
  return L;
}
/* Put the player on a team, cutting that team's weakest backup so the roster stays the same size. */
function place(L,p,tid,txt){
  /* a career kicker takes the team's kicking job: its old kicker leaves */
  if(p.pos==='K'){LG.teamPlayers(L,tid).filter(x=>x.pos==='K'&&x.id!==p.id).forEach(x=>LG.removeFromTeam(L,x));LG.addToTeam(L,p,tid,txt);LG.autoDepth(L,tid);L.teams[tid].kicker=p.id;return}
  const t=L.teams[tid],bench=LG.teamPlayers(L,tid).filter(x=>!t.slots.includes(x.id)&&!(t.dslots||[]).includes(x.id)&&x.pos!=='K'&&LG.isD(x)===LG.isD(p)).sort((a,b)=>a.ovr-b.ovr);
  if(bench.length){const cut=bench[0];LG.removeFromTeam(L,cut)}
  LG.addToTeam(L,p,tid,txt);LG.autoDepth(L,tid);
}
function startCareer(o){
  if(o.pos==='K')o={...o,sepK:true};
  const level=o.level,by=birthYear(o.birth)||2000,[,m,d]=String(o.birth).split('-').map(Number);
  const vs=level==='hs'&&o.squad==='vs',season=o.season||(by+START_AGE[level]+(vs?2:0)+((m>9||(m===9&&d>1))?1:0));
  const home=SCHOOL.includes(level)&&o.town?{state:o.state,county:o.county,town:o.town}:null;if(home&&o.role==null){const ad=autoDiv(home);if(ad)o={...o,div:ad.div}}
  const L=leagueFor(level,season,{...o,home},o.city?{city:o.city,nick:o.nick,others:o.others}:null);
  const lv=LG.LEVELS[level],age=ageOn(o.birth,season);
  const y0=o.yr||(vs?3:1),p=LG.genPlayer(L,o.pos,{name:o.name,age,yr:y0,gender:o.me||undefined,ovr:o.ovr||clamp(Math.round(LG.classMean(level,y0)-(lv.years?0:4)+rnd(-2,3)),25,90),pot:7,custom:true});
  if(L.set.defense&&o.pos!=='K')LG.split(p);
  const tid=o.city?0:pick(inCounty(L)).id;
  if(lv.salary)p.contract=LG.mkContract(L,p,Math.round(LG.ask(L,p)*0.8),4);
  place(L,p,tid,level==='pro'?`Signed by ${LG.tname(L.teams[tid])} as a rookie`:`Joined ${LG.tname(L.teams[tid])}`);
  L.name=`${o.name}'s career`;
  L.career={div:L.set.div||0,home,pid:p.id,name:o.name,birth:o.birth,kFull:!!o.kFull,opts:{gender:o.gender,sepK:!!o.sepK||o.pos==='K',sepD:!!o.sepD,defense:!!o.defense||!!o.sepD,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty},
    path:[{level,squad:L.set.squad,season,team:LG.tname(L.teams[tid])}],pending:null,retired:false,tradeAsked:null};
  LG.log(L,[p.id],`${o.name} starts a career in ${LG.lvLabel(level,L.set.squad).toLowerCase().replace('jv','JV')} with the ${LG.tname(L.teams[tid])}.`);
  if(PF.R)PF.R.ensureCareer(L);return L;
}
const cp=L=>L.players[L.career.pid];

/* Move up a level: build the next league and carry the player (and his history) into it. */
function moveUp(L,next,how={}){
  const old=L.level,p=cp(L),c=L.career,lo=LG.LEVELS[old],ln=LG.LEVELS[next];
  // archive this level's seasons with team names, so they survive the new league
  p.past=p.past||{};Object.entries(p.s).forEach(([s,x])=>{p.past[s]={...x,lvl:old,tmN:x.tm.map(id=>L.teams[id]?LG.tname(L.teams[id]):'')}});
  c.prev=(c.prev||[]).concat([{level:old,hist:L.hist.map(h=>({season:h.season,champ:L.teams[h.champ]?LG.tname(L.teams[h.champ]):''}))}]);
  const ndiv=how.div||c.div||1;const L2=leagueFor(next,how.season??L.season+1,{...c.opts,home:how.home||c.home,div:ndiv,tier:how.tier,squad:how.squad},how.team?{city:how.team.city,nick:how.team.nick,others:how.others}:null);
  if(how.team&&how.team.stars){const t0=L2.teams[0];LG.teamPlayers(L2,0).forEach(x=>{x.ovr=clamp(x.ovr+(how.team.stars-3)*2.5,20,99);if(x.off!=null){x.off=clamp(x.off+(how.team.stars-3)*2.5,0,99);x.def=clamp(x.def+(how.team.stars-3)*2.5,0,99)}});LG.autoDepth(L2,0)}
  const cls=(LL,y)=>{const ps=Object.values(LL.players).filter(x=>x.team!=null&&x.id!==p.id&&(y==null||x.yr===y));if(ps.length<4)return null;const m=ps.reduce((a,x)=>a+x.ovr,0)/ps.length;return{m,sd:Math.max(4,Math.sqrt(ps.reduce((a,x)=>a+(x.ovr-m)**2,0)/ps.length))}};
  const from=cls(L,lo.years||null)||{m:lo.mean,sd:lo.sd},to=next==='pro'?{m:ln.mean-6,sd:ln.sd*0.8}:{m:LG.classMean(next,how.keepYr?p.yr:1)+(L2.set.adj||0),sd:ln.sd};
  const z=clamp((p.ovr-from.m)/from.sd,-2.5,2.6),shift=how.keepYr?0:to.m+z*to.sd*0.9-p.ovr;
  const np=LG.genPlayer(L2,p.pos,{name:p.name,age:p.age,yr:how.keepYr?p.yr:1,custom:true,ovr:p.ovr});
  Object.assign(np,{rep:p.rep,progH:p.progH,fid:LG.fidOf(L,p),ovr:clamp(p.ovr+shift,25,97),pot:p.pot,honors:p.honors||[],tx:p.tx,past:p.past,s:{},born:p.born});
  if(p.off!=null&&L2.set.defense){np.off=clamp(p.off+shift,0,99);np.def=clamp(p.def+shift,0,99);LG.syncOvr(np)}
  const tid=how.tid!=null?how.tid:how.team?(L2._namedTid??0):pick(L2.teams.filter(t=>!t.out)).id;
  if(ln.salary&&!how.noContract)np.contract=LG.mkContract(L2,np,how.sal||Math.round(LG.ask(L2,np)*0.8),how.yrs||4);
  if(!how.freeAgent)place(L2,np,tid,how.txt||`Joined ${LG.tname(L2.teams[tid])}`);
  const keepId=L.id,keepQ=L.sceneQ||[],keepU=LG.uniCarry(L),oldTeam=p.team!=null&&L.teams[p.team]?LG.tname(L.teams[p.team]):(c.path.length?c.path[c.path.length-1].team:'');Object.keys(L).forEach(k=>delete L[k]);Object.assign(L,L2);
  L.id=keepId;L.sceneQ=keepQ;LG.uniRestore(L,keepU);
  if(!how.freeAgent){const t=L.teams[tid],ti={name:LG.tname(t),color:t.color,abbr:t.abbr,nick:t.nick};
    if(how.keepYr&&!how.varsity)LG.pushScene(L,{k:'transfer',to:ti,from:oldTeam});else LG.pushScene(L,{k:'arrive',level:next,squad:L.set.squad,to:ti})}L.name=`${c.name}'s career`;c.div=L.set.div||0;c.pid=np.id;c.pending=null;c.grad=false;L.career=c;LG.uniSeason(L);
  c.path.push({level:next,squad:L.set.squad,season:L.season,team:how.freeAgent?'Free agent':LG.tname(L.teams[tid])});if(PF.R)PF.R.ensureCareer(L);
  LG.log(L,[np.id],how.news||`${c.name} moves up to ${LG.lvLabel(next,L.set.squad).toLowerCase().replace('jv','JV')}${how.freeAgent?'':` with the ${LG.tname(L.teams[tid])}`}.`);
  return np;
}

/* Recruiting: better high-school players get more and better offers. */
function collegeOffers(L){
  const p=cp(L),sen=Object.values(L.players).filter(x=>x.team!=null&&x.yr===4),m=sen.length?sen.reduce((a,x)=>a+x.ovr,0)/sen.length:LG.LEVELS.hs.mean,z0=(p.ovr-m)/LG.LEVELS.hs.sd,z=PF.R?PF.R.offerZ(L,z0):z0,n=clamp(Math.round(z*1.5+2.5),1,6);
  const dec=a=>PF.R?PF.R.decorateOffers(L,a):a;
  if(PF.CFB)return dec(PF.CFB.offers(z));
  return dec(LG.randTeams(n).map(t=>({city:t.city,nick:t.nick,stars:clamp(Math.round(3+z*0.9+rnd(-1.2,1.2)),1,5),role:Math.random()<clamp(0.35+z*0.25,0.1,0.95)?'Starter right away':'Earn your spot'})).sort((a,b)=>b.stars-a.stars));
}
/* Draft: where a college senior goes, based on how his rating projects to the pros. */
function draftProjection(L){
  const p=cp(L),lc=LG.LEVELS.college,lp=LG.LEVELS.pro,sen=Object.values(L.players).filter(x=>x.team!=null&&x.yr===4),m=sen.length?sen.reduce((a,x)=>a+x.ovr,0)/sen.length:lc.mean,proOvr=lp.mean-6+clamp((p.ovr-m)/lc.sd,-2.5,2.6)*lp.sd*0.8,adj=PF.R?PF.R.projAdj(L):0,R=PF.R?PF.R.CAREER_ROUNDS:2,v=proOvr+adj;
  if(v<lp.mean-11)return{undrafted:true,proOvr};
  const pk=clamp(Math.round((lp.mean+14-v)*2.6+rnd(-4,4)),1,R*32+8);if(pk>R*32)return{undrafted:true,proOvr};return{pick:pk,round:Math.ceil(pk/32),no:(pk-1)%32+1,proOvr,rounds:R};
}
/* Free agency for the career player: teams bid; better players get more and richer offers. */
function faOffers(L){
  const p=cp(L),a=LG.ask(L,p),n=clamp(Math.round((p.ovr-LG.LEVELS.pro.mean+14)/4),p.ovr>=45?1:0,7),ids=L.teams.map(t=>t.id).sort(()=>Math.random()-0.5).slice(0,n);
  return ids.map(tid=>({tid,sal:LG.nice(a*rnd(0.82,1.25)),yrs:LG.prefYears(L,p)})).sort((x,y)=>y.sal*y.yrs-x.sal*x.yrs);
}

/* Run the offseason until it finishes or hits a decision the player has to make. */
/* Kickers have no overall. Behind the scenes, how well he kicked this season (and how long) is what colleges and
   pro scouts notice, so it nudges the hidden rating they go by. */
function kickProg(L,p){const s=p.s[L.season];if(!s)return;const x={};['fga','fgm','xpa','xpm','f40m','f50m'].forEach(k=>x[k]=(s.reg[k]||0)+(s.post[k]||0));
  const tries=x.fga+x.xpa*0.5;if(tries<3)return;const acc=(x.fgm+x.xpm*0.5)/tries;
  p.ovr=clamp(p.ovr+clamp(Math.round((acc-0.72)*18+x.f40m*0.4+x.f50m*0.8),-4,6),20,97)}
function advance(L){
  const c=L.career,p=cp(L);if(c.pending||c.retired)return 'decision';
  for(let guard=0;guard<40;guard++){
    if(L.phase!=='offseason')return 'done';
    const step=LG.offSteps(L)[L.offStep];
    if(step==='Free agency'&&L.level==='pro'&&p.team==null&&!c.faDone){c.pending={type:'fa',offers:faOffers(L)};return 'decision'}
    if(step==='Progression and retirements'&&p.pos==='K'&&c.kProg!==L.season){c.kProg=L.season;kickProg(L,p)}
    const r=LG.runOffStep(L);
    if(r==='draft'){LG.draftUntilHuman(L);continue}
    if(r==='season'){c.faDone=false;if(c.moveDist){const md=c.moveDist;c.moveDist=null;c.home=md.home;moveUp(L,L.level,{keepYr:true,season:L.season,div:md.div,home:md.home,squad:L.set.squad,team:{city:md.school,nick:md.mascot},others:countyOthers(L.level,md.home,md.div)||undefined,txt:`Moved to ${md.home.town}: enrolled at ${md.school}`,news:`${c.name}'s family moves to ${md.home.town}, ${md.home.state}. New school: ${md.school} ${md.mascot}.`})}if(c.switchDiv){const sw=c.switchDiv;c.switchDiv=null;moveUp(L,L.level,{keepYr:true,season:L.season,div:sw.div,team:{city:sw.city,nick:sw.nick,stars:sw.stars},txt:`Transferred to ${sw.city} (Division ${sw.div})`,news:`${c.name} transfers to ${sw.city} ${sw.nick} and moves to Division ${sw.div}.`})}return 'season'}
    if(step==='Progression and retirements'&&c.grad&&L.level==='hs'&&L.set.squad==='jv'){
      /* JV to varsity: same school, same county league, now with the juniors and seniors */
      const t=L.teams[p.team!=null?p.team:0]||L.teams[0],others=L.teams.filter(x=>!x.out&&x!==t).map(x=>({city:x.city,nick:x.nick,town:x.town}));
      moveUp(L,'hs',{squad:'vs',varsity:true,keepYr:true,div:c.div||1,home:c.home&&t.town?{...c.home,town:t.town}:c.home,team:{city:t.city,nick:t.nick},others,
        txt:`Moved up to the ${LG.tname(t)} varsity`,news:`${c.name} moves up to varsity at ${t.city}.`});return 'moved'}
    if(step==='Progression and retirements'&&c.grad){
      if(c.gradShown!==L.season){c.gradShown=L.season;LG.pushScene(L,{k:'grad',level:L.level,season:L.season+1,school:c.path.length?c.path[c.path.length-1].team:''})}
      const i=ORDER.indexOf(L.level),next=L.level==='elem'?'ms':ORDER[i+1];
      if(next==='college'){c.pending={type:'college',offers:collegeOffers(L)};return 'decision'}
      if(next==='pro'){c.pending={type:'draft',proj:draftProjection(L)};if(PF.R)PF.R.predraft(L,c.pending);return 'decision'}
      if(SCHOOL.includes(next)&&c.home){const cur=L.teams[cp(L).team!=null?cp(L).team:0]||{},keep=next==='e35'&&L.level==='k2'&&cur.city;
        const school=keep?cur.city.replace(/ Elementary$/,'')+' Elementary':`${c.home.town} ${SUF[next]}`;
        c.pending={type:'school',next,school,mascot:keep?cur.nick:(cur.nick||'Panthers'),div:c.div||1,others:countyOthers(next,c.home,c.div||1)||schoolNames(next,SETUP[next].n-1,[school])};return 'decision'}
      moveUp(L,next,{news:`${c.name} graduates and moves up to ${LG.LEVELS[next].label.toLowerCase()}.`});return 'moved';
    }
  }
  return 'done';
}
function nameSchool(L,f){const c=L.career,pd=c.pending;if(!pd||pd.type!=='school')return;
  /* f.others is the list on screen (the UI rebuilds it when you switch divisions); blank names fall back to the town's */
  const dv=+f.div===2?2:1,base=f.others&&f.others.length?f.others:dv!==(pd.div||1)&&pd.others.every(o=>o.town)?countyOthers(pd.next,c.home,dv):pd.others;
  const school=(f.school||pd.school).trim(),mascot=(f.mascot||pd.mascot).trim(),others=base.map(o=>({city:String(o.city||'').trim()||(o.town?`${o.town} ${SUF[pd.next]}`:'School'),nick:String(o.nick||'').trim()||'Tigers',town:o.town}));
  moveUp(L,pd.next,{div:dv,squad:pd.next==='hs'?'jv':undefined,team:{city:school,nick:mascot},others,txt:`Enrolled at ${school}`,news:`${c.name} graduates and starts at ${school} (${mascot}).`})}
/* Transfers: any school in the county (or, in college, programs that come calling). Once per offseason, not in the pros. */
function transferOptions(L){const c=L.career,p=cp(L);if(L.level==='pro'||L.phase!=='offseason'||c.grad||c.pending||c.retired||c.moved===L.season)return[];
  const others=L.teams.filter(t=>!t.out&&t.id!==p.team);
  if(L.level!=='college')return others.map(t=>({tid:t.id}));
  const z=(p.ovr-LG.LEVELS.college.mean)/LG.LEVELS.college.sd,n=clamp(Math.round(2+z*1.4),1,others.length);return LG.shuffle(others.slice()).slice(0,n).map(t=>({tid:t.id}))}
function divOptions(L){const c=L.career;if(!L.set.stateFmt||!L.set.div||c.moved===L.season||c.grad||c.pending||c.retired)return[];const to=L.set.div===1?2:1;
  return schoolNames(L.level,5).map(t=>({...t,div:to,stars:ri(1,5)})).sort((a,b)=>b.stars-a.stars)}
/* Move to a new school district: the family moves to another town (any state), you start at a school there next season */
function moveDistrict(L,o){const c=L.career;if(!c||!SCHOOL.includes(L.level)||c.moved===L.season||c.grad||c.pending||c.retired)return{ok:false,msg:'You can\'t move right now.'};
  if(!o||!o.state||!o.county||!String(o.town||'').trim())return{ok:false,msg:'Pick a state, county and town.'};
  const home={state:o.state,county:o.county,town:String(o.town).trim()},school=String(o.school||'').trim()||`${home.town} ${SUF[L.level]}`,mascot=String(o.mascot||'').trim()||'Tigers',ad=autoDiv(home),div=ad?ad.div:+o.div===2?2:1;
  c.moveDist={home,school,mascot,div};c.moved=L.season;LG.log(L,[cp(L).id],`${c.name}'s family is moving to ${home.town}, ${home.state}. Next season: ${school}.`);return{ok:true,msg:`You're moving to ${home.town}! You start at ${school} next season.`}}
function cancelMove(L){const c=L.career;if(c&&c.moveDist){c.moveDist=null;c.moved=null}}
function switchDiv(L,o){const c=L.career;c.switchDiv={div:o.div,city:o.city,nick:o.nick,stars:o.stars};c.moved=L.season;LG.log(L,[cp(L).id],`${c.name} will transfer to ${o.city} (Division ${o.div}) next season.`)}
function transfer(L,tid){const c=L.career,p=cp(L),t=L.teams[tid];if(!t||t.out||L.level==='pro')return false;if(L.level==='college'&&c.portal){const o=c.portal.list.find(x=>x.tid===tid);if(o){c.nilDeal=o.nil;c.portal=null}}const from=p.team!=null?LG.tname(L.teams[p.team]):'';
  if(p.team!=null)LG.removeFromTeam(L,p);place(L,p,tid,`Transferred from ${from} to ${LG.tname(t)}`);c.moved=L.season;
  LG.pushScene(L,{k:'transfer',to:{name:LG.tname(t),color:t.color,abbr:t.abbr,nick:t.nick},from});
  c.path.push({level:L.level,season:L.season+1,team:LG.tname(t)});LG.log(L,[p.id],`${c.name} transfers from ${from} to ${LG.tname(t)}.`);return true}
function chooseCollege(L,i){const o=L.career.pending.offers[i];if(!o)return;const c=L.career;c.nilDeal=o.nil||0;c.stars=o.stars;c.committed={city:o.city,nick:o.nick,stars:o.stars,nil:o.nil||0,season:L.season};
  moveUp(L,'college',{tier:o.tier,team:{city:o.city,nick:o.nick},txt:`Committed to ${o.city} ${o.nick} (${o.stars}-star program)`,news:`${L.career.name} commits to ${o.city} ${o.nick}!`})}
function acceptDraft(L){
  const d=L.career.pending.proj,name=L.career.name;
  if(d.undrafted){moveUp(L,'pro',{freeAgent:true,noContract:true,news:`${name} goes undrafted and enters free agency.`});L.career.pending={type:'fa',offers:faOffers(L)};return}
  const tid=PF.R?PF.R.draftTeam(L,L.career.pending):ri(0,31);moveUp(L,'pro',{tid,yrs:4,txt:`Drafted in round ${d.round}, pick ${d.no} (#${d.pick} overall)`,news:`${name} is drafted in round ${d.round} (#${d.pick} overall)!`});
  const p=cp(L);p.contract=LG.mkContract(L,p,LG.nice(LG.ask(L,p)*clamp(1.6-d.pick*0.012,0.7,1.6)),4);LG.log(L,[p.id],`${name} signs a 4-year rookie deal with the ${LG.tname(L.teams[p.team])}.`);
}
function chooseFA(L,i){
  const c=L.career,o=c.pending.offers[i],p=cp(L);if(!o)return;
  p.contract=LG.mkContract(L,p,o.sal,o.yrs);delete p.expiring;
  LG.addToTeam(L,p,o.tid,`Signed with ${LG.tname(L.teams[o.tid])} in free agency: ${o.yrs} yrs, ${LG.money(o.sal)}/yr`);LG.autoDepth(L,o.tid);
  c.pending=null;c.faDone=true;c.path.push({level:'pro',season:L.season+1,team:LG.tname(L.teams[o.tid])});
}
function noOffers(L){L.career.pending=null;L.career.faDone=true}
function requestTrade(L){
  const c=L.career,p=cp(L);if(L.level!=='pro'||p.team==null)return{ok:false,msg:'You can only request a trade as a pro.'};
  if(c.tradeAsked===L.season)return{ok:false,msg:'You already asked this season. Try again next year.'};
  if(L.phase==='playoffs')return{ok:false,msg:'No trades during the playoffs.'};
  c.tradeAsked=L.season;const t=L.teams[p.team],star=p.ovr>=LG.LEVELS.pro.mean+8;
  const chance=clamp(0.3+(t.mode==='rebuild'?0.25:0)+(p.age>=29?0.1:0)-(star&&t.mode==='contend'?0.2:0)-(star?0.05:0),0.1,0.7);
  if(Math.random()>chance){LG.log(L,[p.id],`${t.city} ${t.nick} turn down ${p.name}'s trade request.`);return{ok:false,msg:`The ${LG.tname(t)} turned down your request. You can ask again next season.`}}
  const others=L.teams.filter(x=>x.id!==t.id),to=pick(others),back=LG.teamPlayers(L,to.id).filter(x=>!to.slots.includes(x.id)).sort((a,b)=>a.ovr-b.ovr)[0];
  const pk=(L.picks||[]).find(k=>k.owner===to.id&&k.round===2);
  LG.doTrade(L,t.id,[p.id],to.id,back?[back.id]:[],[],back||!pk?[]:[pk.id]);LG.autoDepth(L,to.id);LG.autoDepth(L,t.id);
  c.path.push({level:'pro',season:L.season,team:LG.tname(to)});
  return{ok:true,msg:`Request granted! You've been traded to the ${LG.tname(to)}.`};
}
/* Playing time. Is the career player starting? If not, he can ask the coach nicely (once a season) or demand it
   (a better shot, but if the coach says no he's mad and the door is closed for the year). */
function isStarter(L){const p=cp(L);if(!p||p.team==null)return false;const t=L.teams[p.team];return t.slots.includes(p.id)||(t.dslots||[]).includes(p.id)}
function ptStatus(L){const c=L.career,p=cp(L);if(!p||p.team==null||c.retired||p.pos==='K'||L.phase==='offseason')return null;
  return{starter:isStarter(L)||c.starter===L.season,asked:c.ptAsk===L.season,mad:c.ptMad===L.season}}
function requestPT(L,mode){const c=L.career,p=cp(L),st=ptStatus(L);if(!st||st.starter||st.mad||(mode==='ask'&&st.asked))return null;
  const t=L.teams[p.team],arr=(LG.isD(p)?t.dslots:t.slots)||[],same=arr.map(id=>L.players[id]).filter(q=>q&&q.pos===p.pos),pool=same.length?same:arr.map(id=>L.players[id]).filter(q=>q&&q.pos!=='QB');
  const rival=pool.sort((a,b)=>a.ovr-b.ovr)[0],gap=rival?rival.ovr-p.ovr:0,chance=clamp(0.55-gap*0.06+(mode==='demand'?0.2:0),0.05,0.95),yes=Math.random()<chance;
  if(mode==='ask')c.ptAsk=L.season;if(yes){c.starter=L.season;LG.forceIn(L,t,p);LG.log(L,[p.id],`${p.name} is moved into the starting lineup for the ${LG.tname(t)}.`)}
  else if(mode==='demand'){c.ptMad=L.season;LG.log(L,[p.id],`${p.name} demands more playing time. The coach is not happy.`)}
  const res=yes?'yes':mode==='demand'?'mad':'no';
  LG.pushScene(L,{k:'pt',mode,res,team:{name:LG.tname(t),color:t.color,abbr:t.abbr},rival:rival?rival.name:'',gap});return res}
/* Everything for the career wrap-up page: who he was, where he played, his totals and what he earned. */
function recapData(L){const c=L.career,p=cp(L);if(!c||!p)return null;const seasons={};
  Object.entries(p.past||{}).forEach(([se,x])=>seasons[se]={reg:x.reg,post:x.post});Object.entries(p.s||{}).forEach(([se,x])=>seasons[se]={reg:x.reg,post:x.post});
  const tot={};Object.values(seasons).forEach(x=>[x.reg,x.post].forEach(o=>o&&Object.entries(o).forEach(([k,v])=>{if(typeof v==='number')tot[k]=(tot[k]||0)+v})));
  const hon=p.honors||[],cnt=re=>hon.filter(h=>re.test(h)).length,b=c.bank||{},sum=o=>Object.values(o||{}).reduce((a,x)=>a+x,0);
  const first=c.path.length?c.path[0].season:L.season;
  return{kind:'player',name:c.name,pos:p.pos,age:p.age,first,last:L.season,seasons:Math.max(1,L.season-first+1),
    path:c.path.map(x=>({level:LG.lvLabel(x.level,x.squad),season:x.season,team:x.team})),tot,
    titles:hon.filter(h=>/Champion$/.test(h)&&!/County|Conference|Division/.test(h)).length,mvp:cnt(/MVP/),allx:cnt(/All-/),honors:hon.slice(-5),
    earn:sum(b.nil)+sum(b.pro)+sum(b.end),net:PF.R&&PF.R.netWorth?PF.R.netWorth(L):(b.cash||0)}}
/* A pro asks for an extension (a year or more left on his deal): once a season. The team says yes if he's good
   enough, with a fresh deal from now: his market value and the years he'd want, plus what's left. */
function askExt(L){const c=L.career,p=cp(L);if(L.level!=='pro'||!p||p.team==null||!p.contract)return{ok:false,msg:'Only pros under contract can ask.'};
  if(p.contract.left<1)return{ok:false,msg:'Your deal is up. That\'s free agency.'};if(c.extAsk===L.season)return{ok:false,msg:'You already asked this season.'};c.extAsk=L.season;
  if(p.ovr<LG.LEVELS.pro.mean-8&&p.pos!=='K'){c.extOffer=null;return{ok:false,msg:'The team says not right now. Play your way into one.'}}
  c.extOffer={season:L.season,add:Math.max(1,Math.min(LG.prefYears(L,p),7-p.contract.left)),sal:LG.nice(LG.ask(L,p)*rnd(0.95,1.15))};return{ok:true,msg:'The team made you an offer.'}}
function takeExt(L){const c=L.career,p=cp(L),o=c.extOffer;if(!o||!p||!p.contract)return{ok:false,msg:'That offer is gone.'};
  const yrs=Math.min(7,o.add+p.contract.left);p.contract=LG.mkContract(L,p,o.sal,yrs);delete p.expiring;c.extOffer=null;
  LG.log(L,[p.id],`${p.name} signs an extension with the ${LG.tname(L.teams[p.team])}: ${yrs} years at ${LG.money(o.sal)} a year.`);return{ok:true,msg:`Signed: ${yrs} years at ${LG.money(o.sal)} a year.`}}
function retire(L){const c=L.career,p=cp(L);
  /* retiring in the offseason: the season just played still pays (salary/NIL is normally paid a step later) */
  if(L.phase==='offseason'&&PF.R&&PF.R.careerSeasonEnd&&c.payDone!==L.season)PF.R.careerSeasonEnd(L);
  c.retired=true;if(p.team!=null)LG.removeFromTeam(L,p);p.retired=true;LG.log(L,[p.id],`${p.name} retires after ${c.path.length?L.season-c.path[0].season+1:1} seasons of football.`)}

PF.C={autoDiv,moveDistrict,cancelMove,askExt,takeExt,recapData,countyOthers,realHome,divTowns,isStarter,ptStatus,requestPT,divOptions,switchDiv,SCHOOL,SUF,schoolNames,renameTeam,nameSchool,transferOptions,transfer,SETUP,leagueFor,place,ORDER,START_AGE,ageOn,startCareer,advance,chooseCollege,acceptDraft,chooseFA,noOffers,requestTrade,retire,cp,draftProjection};
})();
