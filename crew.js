/* Paper Football: coaching staffs and front offices.
   Every team has a GM (athletic director below college), a head coach and three coordinators (offense, defense,
   special teams). Each has a rating (40-95), an age and a contract (salary, seasons left). Better staffs give their
   team a small edge in games: the head coach counts most, then the coordinators. Your own job is one of these
   seats ("You").
   Who hires whom: a head coach hires his coordinators; a GM/AD hires the head coach and the coordinators; an owner
   (or president) hires all of them, GM included. In franchise mode you run your team's front office, so you hire
   the coaching staff (and the GM too, when owner mode is on). Staff members can be extended (raise and more years),
   fired (an owner pays half of what's left), or replaced from this season's candidates. Contracts count down each
   season; at the end, AI teams usually re-sign their people, and on your team an expiring coach leaves unless you
   extended him (the seat is filled by the best cheap candidate when the season starts). An owner career pays the
   staff out of the team account every week. */
(function(){
const PF=window.PF=window.PF||{},LG=PF.L;
const POS=['GM','HC','OC','DC','ST'],POSN={GM:'General manager',HC:'Head coach',OC:'Offensive coordinator',DC:'Defensive coordinator',ST:'Special teams coordinator',SD:'Scouting director'};
/* scouting department (college and pro): a director and nine area scouts. Paid staff, not playable jobs. */
const AREAS=[['S_NE','Northeast','ME NH VT MA RI CT NY NJ PA'],['S_NC','North Central','OH MI IN IL WI MN'],['S_NW','Northwest','WA OR ID MT WY AK'],['S_EC','East Central','DE MD DC VA WV KY NC'],['S_C','Central','IA MO ND SD NE KS'],
  ['S_WC','West Central','CO UT NV CA HI'],['S_SE','Southeast','SC GA FL AL TN'],['S_SC','South Central','TX OK AR LA MS'],['S_SW','Southwest','AZ NM']];
AREAS.forEach(([k,n])=>POSN[k]=`${n} area scout`);const SCOUTS=['SD'].concat(AREAS.map(a=>a[0])),isScout=p=>SCOUTS.includes(p);
const posList=L=>L&&['college','pro'].includes(L.level)?POS.concat(SCOUTS):POS;
const areaOf=st=>{st=String(st||'').toUpperCase();const a=AREAS.find(x=>x[2].split(' ').includes(st));return a?a[0]:null};
const SCH=['prek','k2','e35','elem','ms','hs'];
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15;
const posName=(L,p)=>p==='GM'&&SCH.includes(L.level)?'Athletic director':POSN[p];
/* pay by level, the same scale as your own jobs: coordinators about 45% of a head coach */
function salFor(L,pos,r){const P=PF.S&&PF.S.PAY;if(!P)return 0;const lv=L.level==='elem'?'e35':L.level==='rec'?'ms':L.level,base=pos==='GM'?(P.gm[lv]||0):(P.coach[lv]||0)*(pos==='HC'?1:pos==='SD'?0.1:isScout(pos)?0.035:0.45);
  return base?LG.nice(base*clamp(0.6+(r-50)/55,0.45,1.7)):0}
function person(L,pos,r){r=r==null?clamp(Math.round(62+gauss()*11),isScout(pos)?30:40,isScout(pos)?99:95):r;return{name:LG.staffName?LG.staffName(L):LG.randName(),age:ri(pos==='GM'?34:30,pos==='GM'?66:64),r,sal:salFor(L,pos,r),yrs:0,left:ri(1,4)}}
/* your seat on the team you work for */
function mySeat(L,tid){const s=L.staff;if(!s||s.retired||s.tid!==tid)return null;return s.role==='gm'?'GM':s.role==='coach'?(s.job||'HC'):null}
function crewOf(L,tid){const t=L.teams[tid];if(!t)return{};if(!t.crew){t.crew={};POS.forEach(p=>{t.crew[p]=person(L,p)});if(t.coach)t.crew.HC.name=t.coach}
  if(['college','pro'].includes(L.level)&&!t.crew.scouts){t.crew.scouts=1;SCOUTS.forEach(p=>{if(t.crew[p]===undefined)t.crew[p]=person(L,p)})}
  return t.crew}
function syncName(L,tid){const t=L.teams[tid],c=t.crew;if(c&&c.HC)t.coach=c.HC.name}
/* the small game edge: rating points every player gains (or loses) in games */
/* ---------- coach overalls ----------
   Every head coach and coordinator has an overall (OVR). It moves after every game: head coaches by winning, losing
   and point differential; offensive coordinators by points scored; defensive coordinators by points allowed (both
   next to the league average). Good coaches go up slower near the top; bad ones bottom out slower too.
   In games you play, coaching changes the defenders' strip: the head coach up to 15% wider or narrower, each
   coordinator up to 3%. The special teams coordinator (judged on field goals and extra points made) makes the
   uprights play up to 3% wider or narrower for your kicks. In simulated games it feeds the team's boost. Your own OVR is yours (L.staff.covr). */
const CTIER=r=>r>=88?'Legend':r>=78?'Elite':r>=68?'Proven':r>=58?'Solid':r>=48?'Unproven':'Struggling';
const susp=(x,L)=>x&&x.suspUntil&&x.suspUntil>L.season*100+(L.week||0);
function covr(L,tid,pos){const c=crewOf(L,tid),me=mySeat(L,tid);if(pos===me){const s=L.staff;if(s.covr==null)s.covr=50+Math.round((s.rep||0)*0.15);const hit=PF.S&&PF.S.djHit?PF.S.djHit(L):0;return susp(s,L)?45:Math.max(25,s.covr-hit)}const x=c[pos];return x&&x.name&&!susp(x,L)?x.r:45}
const cf=(r,max)=>clamp((r-60)/32,-1,1)*max;
/* > 1 means a wider defenders' strip for the team on offense (harder to move the ball) */
function dzMult(L,off,def){if(off==null||def==null||!L.teams[off]||!L.teams[def])return 1;return clamp(1+cf(covr(L,def,'HC'),0.15)-cf(covr(L,off,'HC'),0.15)+cf(covr(L,def,'DC'),0.03)-cf(covr(L,off,'OC'),0.03),0.7,1.3)}
const grow=(r,d)=>clamp(Math.round((r+(d>0?d*(100-r)/40:d*(r-25)/40))*10)/10,25,99);
/* special teams: the ST coordinator and the head coach both count (the head coach runs all three phases) */
function stMult(L,tid){return tid==null||!L.teams[tid]?1:1+cf(covr(L,tid,'ST'),0.03)+cf(covr(L,tid,'HC'),0.03)}
function rateGame(L,g,sc,box){if(!L.teams||!sc)return;const avg=L.ptsAvg||(L.ptsAvg=(sc[0]+sc[1])/2||20);L.ptsAvg=Math.round((avg*0.97+(sc[0]+sc[1])/2*0.03)*100)/100;
  [[g.h,sc[0],sc[1]],[g.a,sc[1],sc[0]]].forEach(([tid,pf,pa])=>{if(!L.teams[tid])return;const c=crewOf(L,tid),me=mySeat(L,tid),pd=clamp(pf-pa,-28,28);
    const dHC=(pf>pa?0.7:pf<pa?-0.7:0)+pd/28*0.6,dOC=clamp((pf-avg)/avg,-1,1)*0.7,dDC=clamp((avg-pa)/avg,-1,1)*0.7;
    let k={fga:0,fgm:0,xpa:0,xpm:0};if(box)Object.entries(box).forEach(([id,b])=>{const p=L.players[id];if(p&&p.team===tid){k.fga+=b.fga||0;k.fgm+=b.fgm||0;k.xpa+=b.xpa||0;k.xpm+=b.xpm||0}});
    const dST=k.fga+k.xpa?clamp((k.fgm-k.fga*0.78)*0.45+(k.xpm-k.xpa*0.92)*0.6,-1,1)*0.7:0;
    [['HC',dHC],['OC',dOC],['DC',dDC],['ST',dST]].forEach(([p,d])=>{if(p===me){const s=L.staff;if(s.covr==null)s.covr=50+Math.round((s.rep||0)*0.15);s.covr=grow(s.covr,d)}else if(c[p]&&c[p].name)c[p].r=grow(c[p].r,d)})})}
function boost(L,tid){const c=crewOf(L,tid),me=mySeat(L,tid),R=p=>['HC','OC','DC'].includes(p)?covr(L,tid,p):p===me?Math.max(60,(L.staff.rep||50)*0.4+40):c[p]?c[p].r:50;
  return Math.round(clamp(((R('HC')-65)*0.5+(R('OC')-65)*0.25+(R('DC')-65)*0.25+(R('ST')-65)*0.1)/15,-1.5,2.5)*10)/10}
/* what you're allowed to hire, on which team (null: you don't run any staff) */
function control(L){const s=L.staff;
  if(s){if(s.retired)return null;const j=s.role==='coach'?(s.job||'HC'):null;
    const can=s.role==='owner'?posList(L).slice():s.role==='gm'?['HC','OC','DC','ST'].concat(posList(L).filter(isScout)):j==='HC'?['OC','DC','ST']:[];return can.length?{tid:s.tid,can}:null}
  if(L.career||L.tourney||!L.teams)return null;const t=L.teams.find(x=>x.ctrl);if(!t)return null;
  return{tid:t.id,can:(L.set&&L.set.owner?['GM']:[]).concat(['HC','OC','DC','ST'],posList(L).filter(isScout))}}
/* this season's candidates for a seat: six people, best first */
function pool(L,pos){const k=L.season;L.crewPool=L.crewPool&&L.crewPool.season===k?L.crewPool:{season:k};
  if(!L.crewPool[pos])L.crewPool[pos]=Array.from({length:6},()=>{const x=person(L,pos,clamp(Math.round(60+gauss()*13),isScout(pos)?30:42,isScout(pos)?99:96));x.yrs=ri(1,4);x.sal=LG.nice(x.sal*rnd(1.0,1.2));return x}).sort((a,b)=>b.r-a.r);
  return L.crewPool[pos]}
const ownerFin=L=>L.staff&&L.staff.role==='owner'&&L.staff.fin?L.staff.fin:null;
function hire(L,pos,i){const c=control(L);if(!c||!c.can.includes(pos))return{ok:false,msg:'You can\'t hire for that seat.'};const x=pool(L,pos)[i];if(!x)return{ok:false,msg:'That candidate is gone.'};
  const cr=crewOf(L,c.tid),old=cr[pos];if(old&&old.name)fire(L,pos,true);
  cr[pos]={name:x.name,age:x.age,r:x.r,sal:x.sal,yrs:x.yrs,left:x.yrs,hired:L.season};L.crewPool[pos].splice(i,1);if(pos==='HC')syncName(L,c.tid);
  LG.log(L,[],`The ${LG.tname(L.teams[c.tid])} hire ${x.name} as ${posName(L,pos).toLowerCase()} (${x.yrs} yr${x.yrs>1?'s':''}${x.sal?`, ${LG.money(x.sal)} a year`:''}).`);return{ok:true,msg:`${x.name} is your new ${posName(L,pos).toLowerCase()}.`}}
function fire(L,pos,quiet){const c=control(L);if(!c||!c.can.includes(pos))return{ok:false,msg:'You can\'t fire that seat.'};const cr=crewOf(L,c.tid),x=cr[pos];if(!x||!x.name)return{ok:false,msg:'That seat is empty.'};
  const f=ownerFin(L),buy=f?Math.round(x.sal*x.left*0.5):0;if(buy){f.cash-=buy;const led=PF.S.ledger(L,f);led.payroll=(led.payroll||0)+buy}
  cr[pos]=null;if(!quiet)LG.log(L,[],`The ${LG.tname(L.teams[c.tid])} fire ${posName(L,pos).toLowerCase()} ${x.name}${buy?` (${LG.money(buy)} buyout)`:''}.`);
  return{ok:true,msg:`${x.name} is out.${buy?` Buyout: ${LG.money(buy)}.`:''}`}}
/* an extension: a raise that follows his rating, and 1-3 more seasons */
function extOffer(L,pos){const c=control(L);if(!c)return null;const x=crewOf(L,c.tid)[pos];if(!x||!x.name)return null;const add=ri(1,3);return{add,sal:LG.nice(Math.max(x.sal,salFor(L,pos,x.r))*rnd(1.04,1.15))}}
function extend(L,pos){const c=control(L);if(!c||!c.can.includes(pos))return{ok:false,msg:'You can\'t extend that seat.'};const x=crewOf(L,c.tid)[pos];if(!x||!x.name)return{ok:false,msg:'That seat is empty.'};
  if(x.ext===L.season)return{ok:false,msg:`${x.name} already signed an extension this season.`};const o=extOffer(L,pos);x.sal=o.sal;x.left+=o.add;x.ext=L.season;
  LG.log(L,[],`${x.name} signs a ${o.add}-year extension with the ${LG.tname(L.teams[c.tid])}.`);return{ok:true,msg:`${x.name} extended ${o.add} more season${o.add>1?'s':''}${o.sal?` at ${LG.money(o.sal)} a year`:''}.`}}
/* new season: contracts count down; AI teams usually re-sign, your expiring people leave; empty seats get filled */
function seasonTick(L){if(!L.teams)return;const c=control(L);
  L.teams.forEach(t=>{if(!t.crew)return;const mine=c&&c.tid===t.id;posList(L).forEach(p=>{const x=t.crew[p];if(!x||!x.name)return;x.age++;x.r=clamp(Math.round(x.r+(x.age<45?ri(0,2):x.age>60?ri(-2,0):ri(-1,1))),isScout(p)?30:40,isScout(p)?99:97);x.left--;
      if(x.left<=0){if(!mine&&Math.random()<0.7){x.left=ri(1,4);x.sal=salFor(L,p,x.r)}else{if(mine)LG.log(L,[],`${posName(L,p)} ${x.name}'s contract ran out, and he leaves the ${LG.tname(t)}.`);t.crew[p]=null}}});
    posList(L).forEach(p=>{if(!t.crew[p]&&p!==mySeat(L,t.id)){const x=pool(L,p).slice().sort((a,b)=>a.sal-b.sal||b.r-a.r)[0];t.crew[p]=x?{...x,left:x.yrs,hired:L.season}:person(L,p,50);if(mine)LG.log(L,[],`${t.crew[p].name} fills the open ${posName(L,p).toLowerCase()} job.`)}});syncName(L,t.id)})}
/* owner careers pay the staff every week out of the team account */
function payroll(L,tid){const cr=crewOf(L,tid),me=mySeat(L,tid);return posList(L).reduce((a,p)=>a+(p!==me&&cr[p]&&cr[p].name?cr[p].sal:0),0)}
function weekPay(L){const f=ownerFin(L);if(!f||L.phase!=='regular')return;const key=L.season+'_'+L.week;if(f.crewWk===key)return;f.crewWk=key;
  const w=Math.round(payroll(L,L.staff.tid)/Math.max(1,L.schedule.length));if(w){f.cash-=w;const led=PF.S.ledger(L,f);led.payroll=(led.payroll||0)+w}}
/* ---------- extending your players (franchise mode, or a GM/owner who runs the roster) ----------
   Any player with a year or more left can be extended at any time, once a season. His price is his market value;
   the new deal replaces the old one and runs for the years he wants plus what was left. It has to fit under the cap. */
function canRoster(L,tid){const s=L.staff;if(s)return !s.retired&&s.tid===tid&&(s.role==='gm'||(s.role==='owner'&&!s.gmAuto));if(L.career||L.tourney)return false;return !!(L.teams[tid]&&L.teams[tid].ctrl)}
function pExtOffer(L,p){if(!p||p.team==null||!p.contract||p.contract.left<1||!canRoster(L,p.team))return null;
  if(!p.extQ||p.extQ.season!==L.season)p.extQ={season:L.season,sal:LG.nice(LG.ask(L,p)*rnd(0.95,1.12)),add:Math.max(1,Math.min(LG.prefYears(L,p),7-p.contract.left)),done:false};return p.extQ}
function pExtend(L,pid){const p=L.players[pid],o=pExtOffer(L,p);if(!o)return{ok:false,msg:'You can\'t extend him.'};if(o.done)return{ok:false,msg:`${p.name} already signed an extension this season.`};
  if(L.set.capOn&&o.sal-p.contract.sal>LG.capRoom(L,p.team))return{ok:false,msg:`Not enough cap room. You need ${LG.money(o.sal-p.contract.sal-LG.capRoom(L,p.team))} more.`};
  const yrs=Math.min(7,o.add+p.contract.left);p.contract=LG.mkContract(L,p,o.sal,yrs);delete p.expiring;o.done=true;
  LG.txp(L,p,`Signed a ${yrs}-year extension with the ${LG.tname(L.teams[p.team])} at ${LG.money(o.sal)}/yr`);LG.log(L,[p.id],`${p.name} signs a ${yrs}-year extension with the ${LG.tname(L.teams[p.team])} (${LG.money(o.sal)} a year).`);
  return{ok:true,msg:`${p.name} signed: ${yrs} years at ${LG.money(o.sal)} a year.`}}
/* ---------- endorsements ----------
   Players and coaches/front-office people from high school up get endorsement offers. In high school only the elite
   do: players in the top 5% of high-school players by overall, and the best-known coaches. After that it's open to
   everyone, and the better you are and the bigger your reputation, the more offers come and the more they pay. The
   more famous you are, the more often they come and the bigger they are: a high-school kid gets local businesses in
   his town (a few hundred to about $15K a season), college players and coaches regional and national brands, pros up
   to about $8M a season. Every brand is made up. One offer at a time; up to 4 deals at once; each pays every week of
   the regular season for 1-3 seasons. */
const BRANDS=['Summit Athletics','Bolt Energy','Ridgeline Trucks','Apex Audio','Crown Burgers','Northstar Bank','Peak Fitness','Blue Line Insurance','Ironclad Tools','Velocity Shoes','Harbor Wireless','Golden Crust Pizza'];
const LOCAL=t=>[`${t} Auto Group`,`${t} Pizza Co.`,`${t} Sporting Goods`,`${t} Family Dental`,`${t} Hardware`,`${t} Savings Bank`,`${t} Diner`];
const ETIER={hs:[500,15000],col:[5000,250000],pro:[50000,8000000]};
const eTier=lv=>lv==='pro'?'pro':lv==='college'?'col':'hs';
function eMake(lv,fame,town){const t=eTier(lv),[a,b]=ETIER[t],f=clamp(fame,0,1);const amt=LG.nice(a*Math.pow(b/a,clamp(f*rnd(0.7,1.05),0,1)));
  const list=t==='hs'&&town?LOCAL(town):BRANDS;return{brand:list[ri(0,list.length-1)],amt,yrs:ri(1,3)}}
/* weekly: pay every deal, maybe a new offer. h holds .deals/.endOffer; b is the bank ({cash, end:{season:$}}) */
function eTick(L,h,b,lv,fame,town){if(L.phase!=='regular'||!b)return;const key=L.season+'_'+L.week;if(h.endWk===key)return;h.endWk=key;b.end=b.end||{};
  /* deals are contracts: paid once a year, at the end of the season (see eSeasonEnd) */
  if(fame==null||h.endOffer||(h.deals||[]).length>=4)return;const f=clamp(fame,0,1);
  if(Math.random()<0.02+f*0.14){h.endOffer={...eMake(lv,f,town),season:L.season};LG.pushScene(L,{k:'endorse',side:h===L.staff?'staff':'player'})}}
function eDecline(L,h){if(h)h.endOffer=null}
function eAccept(L,h){const o=h.endOffer;if(!o)return{ok:false,msg:'That offer is gone.'};(h.deals=h.deals||[]).push({brand:o.brand,amt:o.amt,left:o.yrs,yrs:o.yrs,from:L.phase==='offseason'?L.season+1:L.season,paid:0});h.endOffer=null;
  return{ok:true,msg:`Deal! ${o.brand} pays you ${LG.money(o.amt)} a season for ${o.yrs} season${o.yrs>1?'s':''}.`}}
/* once a season: every deal has one season less; an unanswered offer goes away */
function eSeasonEnd(L,h,b){if(!h)return;if(h.endSeason===L.season)return;h.endSeason=L.season;(h.deals||[]).forEach(d=>{if(d.from<=L.season){if(b){b.cash+=d.amt;b.end=b.end||{};b.end[L.season]=(b.end[L.season]||0)+d.amt;d.paid=(d.paid||0)+d.amt}d.left--}});h.deals=(h.deals||[]).filter(d=>d.left>0);if(h.endOffer&&h.endOffer.season<=L.season)h.endOffer=null}
PF.Endorse={decline:eDecline,make:eMake,tick:eTick,accept:eAccept,seasonEnd:eSeasonEnd};
/* ---------- fines and suspensions (your team only; not you, unless you choose to rip the refs) ----------
   Fines follow the NFL's schedule in the pros (about $6K for a uniform violation up to $50K+ for illegal hits);
   college and school players get suspended instead (team rules, grades, ejections). */
const DIS={pro:[['fine','unnecessary roughness',11817],['fine','taunting',14069],['fine','a uniform violation',5903],['fine','a late hit',17589],['fine','an illegal hit on a defenseless player',50000],['susp','a violation of the league\'s conduct policy',2],['susp','performance-enhancing drugs',6],['susp','repeated illegal hits',1]],
  college:[['susp','violating team rules',1],['susp','academic eligibility',2],['susp','a targeting ejection',1],['susp','an off-field incident',3]],
  hs:[['susp','an ejection for fighting',1],['susp','grades',1],['susp','skipping practice',1]],ms:[['susp','grades',1],['susp','skipping practice',1]],kid:[['susp','acting up at practice',1]]};
const CDIS={pro:[['fine','criticizing the officials',50000],['fine','a sideline outburst',100000],['susp','an off-field incident',2]],college:[['fine','criticizing the officials',10000],['susp','an NCAA recruiting violation',3]],hs:[['susp','an ejection for arguing with officials',1]],kid:[['susp','yelling at the referees',1]]};
const dlv=L=>['pro','rec'].includes(L.level)?'pro':L.level==='college'?'college':L.level==='hs'?'hs':L.level==='ms'?'ms':'kid';
function myTeam(L){return L.staff&&!L.staff.retired?L.staff.tid:L.career&&PF.C&&PF.C.cp(L)?PF.C.cp(L).team:null}
function dnews(L,text){(L.discNews=L.discNews||[]).unshift({season:L.season,week:L.week||0,text});if(L.discNews.length>30)L.discNews.length=30;LG.log(L,[],text)}
function discWeek(L){if(L.phase!=='regular'||L.tourney)return;const key=L.season+'_'+L.week;if(L.discWk===key)return;L.discWk=key;const tid=myTeam(L);if(tid==null||!L.teams[tid])return;const lv=dlv(L),now=L.season*100+(L.week||0),me=L.career&&L.career.pid;
  const ps=Object.values(L.players).filter(p=>p.team===tid&&!p.retired&&p.id!==me);if(ps.length&&Math.random()<(lv==='pro'?0.3:lv==='college'?0.16:lv==='kid'?0.05:0.1)){const p=ps[Math.floor(Math.random()*ps.length)],d0=DIS[lv]||DIS.kid,fs=d0.filter(x=>x[0]==='fine'),ss=d0.filter(x=>x[0]==='susp'),d=fs.length&&Math.random()<0.85?fs:ss,x=d[Math.floor(Math.random()*d.length)];
    if(x[0]==='fine'){p.fines=(p.fines||0)+x[2];dnews(L,`${p.name} is fined ${LG.money(x[2])} for ${x[1]}.`)}else{p.suspUntil=now+x[2];dnews(L,`${p.name} is suspended ${x[2]} game${x[2]>1?'s':''} for ${x[1]}.`)}}
  if(Math.random()<0.04){const c=crewOf(L,tid),seat=mySeat(L,tid),ks=['HC','OC','DC'].filter(k=>k!==seat&&c[k]&&c[k].name);if(ks.length){const k=ks[Math.floor(Math.random()*ks.length)],x=c[k],d=CDIS[lv]||CDIS.kid,e=d[Math.floor(Math.random()*d.length)];
    if(e[0]==='fine'){x.fines=(x.fines||0)+e[2];dnews(L,`${POSN[k]} ${x.name} is fined ${LG.money(e[2])} for ${e[1]}.`)}else{x.suspUntil=now+e[2];dnews(L,`${POSN[k]} ${x.name} is suspended ${e[2]} game${e[2]>1?'s':''} for ${e[1]}.`)}}}}
/* you: rip the refs after a close loss, and maybe pay for it */
function rantCost(L){const lv=dlv(L),coach=!!L.staff;return coach?(lv==='pro'?['fine',100000]:lv==='college'?['fine',25000]:['susp',1]):(lv==='pro'?['fine',25000]:['susp',1])}
function rant(L,why){why=why?String(why).toLowerCase().replace(/^blast the officials$/,'criticizing the officials').replace(/^accuse the other team of cheating$/,'accusing an opponent of cheating').replace(/^rip the league office$/,'criticizing the league').replace(/^make an off-color joke$/,'inappropriate comments'):'criticizing the officials';const [k,v]=rantCost(L),now=L.season*100+(L.week||0),h=L.staff||L.career;if(!h)return '';const nm=h.name;
  if(k==='fine'){const b=L.staff?PF.S.staffBank(L):L.career.bank;b.cash-=v;h.fines=(h.fines||0)+v;dnews(L,`${nm} is fined ${LG.money(v)} for ${why}.`);return `The league fines you ${LG.money(v)}.`}
  if(L.staff)L.staff.suspUntil=now+v;else{const p=PF.C.cp(L);if(p)p.suspUntil=now+v}dnews(L,`${nm} is suspended ${v} game for ${why}.`);return `You're suspended for the next game.`}
/* how sharp your scouting is for a prospect from state st (0 = blind, 1 = perfect): the area scout counts most, the director helps */
function scoutTid(L){if(!L||!L.teams)return null;if(L.staff)return L.staff.tid;const t=L.teams.find(x=>x.ctrl);return t?t.id:null}
function scoutAcc(st,L0){const L=L0||PF.curL;if(!L||!['college','pro'].includes(L.level))return 0.5;const tid=scoutTid(L);if(tid==null||!L.teams[tid])return 0.5;const cr=crewOf(L,tid),a=areaOf(st),q=x=>x&&x.name?clamp((x.r-30)/69,0,1):0;
  return clamp((a?q(cr[a]):0.4)*0.72+q(cr.SD)*0.28,0,1)}
PF.Crew={AREAS,SCOUTS,isScout,posList,areaOf,scoutAcc,scoutTid,stMult,myTeam,CTIER,covr,dzMult,rateGame,discWeek,rant,rantCost,dlv,susp,canRoster,pExtOffer,pExtend,POS,POSN,posName,crewOf,boost,control,pool,hire,fire,extend,extOffer,seasonTick,payroll,weekPay,mySeat,salFor};
})();
