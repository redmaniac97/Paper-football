/* Paper Football: recruiting, the draft and the money that comes with them.
   Career player: a recruiting stock meter (middle school and high school, starts at 0 in middle school) and a draft
   stock meter (college). Both move with how he plays, his awards, his reputation and the choices he makes in cut scenes.
   They feed his college offers and his draft slot. He visits colleges before he commits and pro teams before the draft.
   Earnings: NIL money (high school and college) and pro salary, tracked by season, plus a shop to spend it in.
   College teams you run (coach, GM, president, or a college franchise): a high school prospect pool with 1-5 stars,
   an NIL budget to bid with, recruiting visits and scouting by region. Signing day settles it all in the offseason.
   Pro teams you run (coach, GM, owner, or a pro franchise): a draft class all season, scouting by region, a draft
   board, pre-draft team visits, and potential that stays hidden until a player is scouted well.
   High school and college head coaches are judged on how many of their players get recruited or drafted. */
(function(){
const PF=window.PF,LG=PF.L;
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const first=n=>String(n).split(' ')[0];

/* ---------- regions ---------- */
const REG={Northeast:'ME NH VT MA RI CT NY NJ PA DE MD DC',Southeast:'VA WV NC SC GA FL AL MS TN KY',Midwest:'OH MI IN IL WI MN IA MO ND SD NE KS',Southwest:'TX OK AR LA NM AZ',West:'CA OR WA NV UT CO ID MT WY AK HI'};
const REGIONS=Object.keys(REG),regionOf=st=>REGIONS.find(r=>REG[r].split(' ').includes(st))||'Midwest';
const RW={Northeast:0.13,Southeast:0.33,Midwest:0.18,Southwest:0.21,West:0.15};
const pickRegion=()=>{let x=Math.random();for(const r of REGIONS){x-=RW[r];if(x<0)return r}return 'West'};
const CITIES={Northeast:['Philadelphia, PA','Pittsburgh, PA','Newark, NJ','Buffalo, NY','Long Island, NY','Baltimore, MD','Boston, MA','Hartford, CT','Scranton, PA','Trenton, NJ','Rochester, NY','Allentown, PA'],
  Southeast:['Miami, FL','Tampa, FL','Jacksonville, FL','Atlanta, GA','Valdosta, GA','Birmingham, AL','Mobile, AL','Charlotte, NC','Columbia, SC','Memphis, TN','Nashville, TN','Louisville, KY','Norfolk, VA','Jackson, MS','Orlando, FL','Savannah, GA'],
  Midwest:['Columbus, OH','Cleveland, OH','Detroit, MI','Chicago, IL','Indianapolis, IN','St. Louis, MO','Wichita, KS','Omaha, NE','Milwaukee, WI','Minneapolis, MN','Des Moines, IA','Cincinnati, OH'],
  Southwest:['Houston, TX','Dallas, TX','Austin, TX','San Antonio, TX','Odessa, TX','Tulsa, OK','Oklahoma City, OK','Little Rock, AR','New Orleans, LA','Shreveport, LA','Phoenix, AZ','Albuquerque, NM','Katy, TX'],
  West:['Los Angeles, CA','San Diego, CA','Sacramento, CA','Fresno, CA','Portland, OR','Seattle, WA','Las Vegas, NV','Salt Lake City, UT','Denver, CO','Boise, ID','Honolulu, HI','Long Beach, CA']};
const HSN=['Central','North','South','East','West','Lincoln','Jefferson','Kennedy','Roosevelt','St. Thomas','Bishop Moore','Westlake','Lakeside','Holy Cross','Riverside','Valley','Heritage','Liberty','Northside','Southside','Catholic Central','Oak Grove','Summit','Washington','Grant','Madison','St. Augustine','Cedar Ridge'];
const WANTS={pt:'Early playing time',nil:'NIL money',win:'Winning titles',home:'Staying close to home',acad:'Academics'};
const CHARS=['Leader','Hard worker','Film junkie','Quiet','Diva','Risky'];
const CHAR_POT={Leader:1,'Hard worker':2,'Film junkie':1,Quiet:0,Diva:-1,Risky:-2};
const starsOf=z=>z>1.9?5:z>1.2?4:z>0.2?3:z>-0.8?2:1;
const STAR_VAL={1:0,2:15e3,3:60e3,4:250e3,5:900e3};
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);

/* Which teams the person runs (for recruiting, scouting and the draft board). Coordinators don't run these. */
function humanTeams(L){if(!L||L.career)return[];if(L.staff){const s=L.staff;if(s.fired)return[];if(s.role==='coach'&&PF.S&&PF.S.jobOf(s)!=='HC')return[];return[s.tid]}return L.teams.filter(t=>t.ctrl).map(t=>t.id)}
const myTid=L=>humanTeams(L)[0];
const rcOn=L=>!!L&&L.level==='college'&&humanTeams(L).length>0;
const dcOn=L=>!!L&&L.level==='pro'&&humanTeams(L).length>0;
const stOfTeam=t=>t&&t.key?String(t.key).split('|')[1]:null;

/* Estimate of a prospect's rating: the better you've scouted him, the tighter the range. err is fixed per prospect. */
const W=[12,7,3,0],OFF=[7,3.5,1,0];
function est(pr,lvl){lvl=clamp(lvl||0,0,3);const acc=PF.Crew&&PF.Crew.scoutAcc?PF.Crew.scoutAcc(pr.st):0.5,k=1.5-acc,c=pr.ovr+pr.err*OFF[lvl]*k,w=Math.round(W[lvl]*k);return{lo:Math.round(c-w/2),hi:Math.round(c+w/2),mid:c,lvl,exact:lvl>=3}}

/* =================== career player: recruiting and draft stock =================== */
function ensureCareer(L){const c=L.career;if(!c)return;{const me=L.players[c.pid];if(me&&me.pot!==7&&!c.potA){me.pot=7;c.potA=1}}c.bank=c.bank||{cash:0,nil:{},pro:{},owned:[]};
  if(['ms','hs'].includes(L.level)&&c.rs==null)c.rs=0;if(L.level==='college'&&c.ds==null)c.ds=clamp(Math.round(15+(c.stars||2)*7+((c.rs||0)-50)*0.15),5,60)}
/* How a season moves the meter: his production against others at his position, his awards, his reputation. */
function seasonVal(x,p){return p.pos==='K'?LG.kpts(x):LG.fpts(x,p.pos)+(x.sk||0)*3+(x.pbu||0)*1.5+(x.stf||0)*1.5}
function seasonStock(L){const c=L.career,p=PF.C.cp(L);if(!c||!p||c.stockDone===L.season)return null;c.stockDone=L.season;ensureCareer(L);
  const s=p.s[L.season];if(!s||!s.reg.gp)return null;const mine=seasonVal(s.reg,p);
  const peers=Object.values(L.players).filter(x=>x.pos===p.pos&&x.s[L.season]&&x.s[L.season].reg.gp).map(x=>seasonVal(x.s[L.season].reg,x));
  const pct=peers.length?peers.filter(v=>v<mine).length/peers.length:0.5;
  const aw=(p.honors||[]).filter(h=>h.startsWith(L.season+' ')&&!/Player of the Week|Champion/.test(h)).length,titles=(p.honors||[]).filter(h=>h.startsWith(L.season+' ')&&/Champion/.test(h)).length;
  const rep=((p.rep??50)-50)/10,start=PF.C.isStarter(L)||p.pos==='K'?2:-2;
  const g=Math.round(pct*14-3+Math.min(12,aw*2.5)+titles*2+rep+start);
  if(L.level==='ms'){c.rs=clamp(c.rs+Math.round(g*0.6),0,100);return{k:'rs',g:Math.round(g*0.6)}}
  if(L.level==='hs'){c.rs=clamp(c.rs+g,0,100);return{k:'rs',g}}
  if(L.level==='college'){c.ds=clamp(c.ds+g,0,100);return{k:'ds',g}}
  return null}
/* Earnings, credited when the season is over. NIL in high school only for real recruits; college NIL from the deal he
   signed when he committed (and more as his draft stock climbs); pro salary from his contract. */
function seasonPay(L){const c=L.career,p=PF.C.cp(L);if(!c||!p||c.payDone===L.season)return;c.payDone=L.season;ensureCareer(L);const b=c.bank;if(PF.INDY)PF.INDY.tick(L,b);
  let nil=0,pro=0;
  if(L.level==='hs'&&(c.rs||0)>=55)nil=LG.nice(Math.pow(c.rs-50,2)*45);
  if(L.level==='college'&&p.team!=null)nil=LG.nice((c.nilDeal||0)*(1+((c.ds||0)-50)/120)+((p.honors||[]).filter(h=>h.startsWith(L.season+' ')&&/MVP|of the Year|All-/.test(h)).length*15e3));
  if(L.level==='pro'&&p.contract&&p.team!=null)pro=Math.max(0,p.contract.sal-((c.proPaid||{})[L.season]||0)); // whatever the weekly checks didn't cover
  if(nil){b.nil[L.season]=(b.nil[L.season]||0)+nil;b.cash+=nil}if(pro){b.pro[L.season]=(b.pro[L.season]||0)+pro;b.cash+=pro}
  if(nil||pro)LG.log(L,[p.id],`${p.name} earned ${LG.money(nil+pro)} this season${nil?' in NIL deals':''}${pro?' in salary':''}.`)}
function careerSeasonEnd(L){if(!L.career)return;const r=seasonStock(L);seasonPay(L);if(PF.W){PF.W.seasonEnd(L);PF.W.elections(L)}if(PF.F)PF.F.seasonTick(L);if(PF.W&&L.career.bank){PF.W.bizSeasonEnd(L,L.career.bank);PF.W.peTick(L,L.career.bank)}if(L.career.bank){L.career.bank.nwH=L.career.bank.nwH||{};L.career.bank.nwH[L.season]=netWorth(L)}{const c=L.career,p=PF.C.cp(L);if(c&&c.bank)loanTickP(L,c.bank,c,c.name,()=>{if(p)p.rep=Math.max(0,(p.rep??50)-15);c.rs=Math.max(0,(c.rs||0)-5)})}if(PF.Endorse)PF.Endorse.seasonEnd(L,L.career,L.career.bank);return r}

/* Cut scenes that move the meters. One of each per career. fx: rs recruiting stock, ds draft stock, rep reputation,
   cash money, ovr rating. roll: [chance, fx if it fails, what happens if it fails]. */
const S=(id,lv,who,bg,lines,c)=>({id,lv,who,bg,lines,c:c.map(([l,r,fx,roll])=>({l,r,fx:fx||{},roll}))});
const STOCK=[
// ---------- middle school: building a name ----------
S('m1','ms','Coach Dawson','practice',['{p}, the high school varsity coach is coming to watch practice Thursday.','Want to stay late and get some extra reps in?'],[['Stay late every day this week','The varsity coach notices. He writes your name down.',{rs:5,ovr:1}],['Just play my game','You play well. He nods once and leaves.',{rs:2}],['Show off for him','You try a one-handed trick catch...',{rs:7},[0.45,{rs:-2},'...and it bounces off your helmet. The whole team laughs.']]]),
S('m2','ms','Your mom','office',['Honey, there\'s a summer camp at the state university. It\'s pricey, but college coaches run it.','Do you want to go?'],[['Yes! I\'ll do extra chores','You go. A college assistant asks your name.',{rs:6,ovr:1}],['A cheaper local camp is fine','You get better, quietly.',{rs:2,ovr:1}],['I\'d rather rest this summer','A relaxing summer.',{}]]),
S('m3','ms','Travel team coach','field',['We\'re putting together a 7-on-7 travel team. Tournaments in three states.','We want you. You in?'],[['I\'m in','Big tournaments, big crowds. People start to know your name.',{rs:7}],['I\'ll stick with school ball','Loyal to your team.',{rep:3}]]),
S('m4','ms','Local reporter','press',['I\'m writing a story on the best young players in town. Can I ask you a few questions?'],[['Talk about the team','"It\'s all about my teammates." Classy.',{rs:3,rep:4}],['Say you\'ll be a star someday','The quote makes the headline.',{rs:5,rep:-2}],['Too shy, no thanks','No story this time.',{}]]),
S('m5','ms','Your older cousin','locker',['I filmed all your games. Let me cut a highlight tape and post it.'],[['Post it','It gets a few thousand views!',{rs:6}],['Wait until I\'m better','Patience.',{rs:1}]]),
S('m6','ms','Teacher','office',['{p}, your grades slipped this quarter. Keep this up and you won\'t be eligible.'],[['Hit the books','Your grades bounce back. Coaches care about that.',{rs:3,rep:2}],['I\'ll figure it out','You squeak by. Barely.',{rs:-2}]]),
S('m7','ms','Big kid from 8th grade','practice',['Bet you can\'t beat me in the 40. Loser carries the water jugs for a week.'],[['You\'re on','You fly down the field...',{rs:3,rep:3},[0.5,{rep:-2},'...and lose by a step. Water boy for a week.']],['Not worth it','He calls you scared. Whatever.',{}]]),
S('m8','ms','Coach Dawson','office',['The high school wants to move you up to play with the JV this spring. It\'ll be tough.'],[['Let\'s do it','You hold your own against older kids.',{rs:6,ovr:1}],['I\'ll stay with my class','Good season with your friends.',{rep:2}]]),
// ---------- high school: recruiting season ----------
S('h1','hs','College assistant coach','office',['We\'ve been watching your film. We\'d like to send you our camp invite.','Top coaches will be there. So will the best players in the state.'],[['Go and compete','You run with the best of them.',{rs:7},[0.7,{rs:2},'You hold your own, but a couple of guys outshine you.']],['Too busy this summer','No camp this year.',{}]]),
S('h2','hs','Recruiting site reporter','press',['We\'re putting out our new rankings. Who\'s recruiting you hardest?'],[['Keep it humble','"I\'m blessed to have options." Smart.',{rs:3,rep:3}],['Name-drop the big schools','Your phone blows up. So do the other recruits.',{rs:6,rep:-2}],['No comment','Mystery man.',{rs:1}]]),
S('h3','hs','Head coach','field',['Big game Friday. A dozen college coaches will be in the stands.','Any chance we see something special?'],[['I\'ll take over the game','You play the game of your life.',{rs:8},[0.55,{rs:-3},'You press too hard. Two bad plays, and the coaches leave early.']],['Just do my job','Steady. Coaches like steady.',{rs:3}]]),
S('h4','hs','Your dad','office',['A local car dealership wants you in a commercial. They\'ll pay $2,500.'],[['Take the deal','You\'re on TV every night at 11. Cha-ching.',{cash:2500,rs:2,rep:2}],['Stay focused on football','Fewer distractions.',{rs:1}]]),
S('h5','hs','Teammate','locker',['Party at Jake\'s Saturday. Everybody\'s going. You coming?'],[['I\'m in','A fun night...',{rep:1},[0.65,{rs:-8,rep:-6},'...until someone posts a video. Two schools stop calling.']],['Got film to watch','You stay in. Boring, but safe.',{rs:2}]]),
S('h6','hs','College head coach','office',['Son, I flew in just to sit in your living room. I want you in our program.','Your parents have questions. Ask me anything.'],[['Ask about playing time','"You\'ll compete for a starting job day one."',{rs:5}],['Ask about life after football','He loves that you asked.',{rs:4,rep:3}],['Play it cool','He leaves wanting you even more.',{rs:6}]]),
S('h7','hs','Strength coach','practice',['Senior season\'s coming. Want to live in the weight room this summer?'],[['Every morning, 6 a.m.','You put on 10 pounds of muscle.',{rs:5,ovr:2}],['Three days a week','Solid work.',{rs:2,ovr:1}],['Rest up','Fresh legs, same body.',{}]]),
S('h8','hs','Guidance counselor','office',['Your test scores are in. A few big schools need higher ones.','Want to take the test again?'],[['Retake it, study hard','Your score jumps. More schools are eligible.',{rs:5,rep:2}],['Good enough','Some doors stay closed.',{rs:-1}]]),
S('h9','hs','Social media manager','locker',['Your mixtape could go viral if you post it at the right time. Like... right now.'],[['Post it','300,000 views! Coaches across the country see it.',{rs:8},[0.6,{rs:2},'It gets a few likes. The algorithm wasn\'t feeling it.']],['Let my play talk','Old school.',{rs:2,rep:2}]]),
S('h10','hs','Rival linebacker','field',['Saw your ranking. Overrated. We\'ll see Friday.'],[['Talk trash back','Now it\'s personal.',{rs:6,rep:2},[0.55,{rs:-3,rep:-3},'He backs it up. Ouch.']],['Let it go','Your coach loves the maturity.',{rep:3,rs:2}]]),
S('h11','hs','Elite camp director','field',['You made the national all-star camp. Only the top 100 players are here.'],[['Go all out in one-on-ones','You win your matchups.',{rs:9},[0.6,{rs:3},'You win some, lose some.']],['Learn from the coaches','You pick up great technique.',{rs:4,ovr:2}]]),
S('h12','hs','Your mom','office',['There\'s a booster from a big college asking to take us to dinner. That\'s allowed now, right?'],[['Go, but keep it legit','Nice steak. Nothing shady.',{rs:3}],['Skip it','No drama.',{rep:2}],['Ask what\'s in it for us','He offers an NIL deal: $10,000.',{cash:10000,rs:2,rep:-3}]]),
S('h13','hs','Head coach','office',['You\'ve got a shot at team captain this year. It\'s a lot of responsibility.'],[['I want it','Captain. Colleges love leaders.',{rs:5,rep:5}],['Let a senior have it','Humble.',{rep:2}]]),
S('h14','hs','Scout','field',['I\'m from a national recruiting service. Mind running a laser-timed 40 for us?'],[['Run it','Blazing time!',{rs:8},[0.55,{rs:-2},'Slower than you hoped. It gets posted anyway.']],['Not today','He leaves your rating as is.',{}]]),
// ---------- college: building draft stock ----------
S('c1','col','Pro scout','field',['Big game Saturday. Twenty-two pro teams have scouts in the press box.'],[['Ball out','You dominate on national TV.',{ds:8},[0.55,{ds:-3},'Not your best day. The scouts take notes anyway.']],['Play within the system','Solid. Scouts like reliable.',{ds:3}]]),
S('c2','col','Agent','office',['I represent eight first-round picks. Sign with me after the season and I\'ll get you paid.'],[['Sign with the big agent','He gets you NIL deals right away.',{cash:25000,ds:2}],['Wait until after the season','Smart. No distractions.',{rep:2}]]),
S('c3','col','Head coach','office',['The all-star game invited you. One week of practice in front of every pro team.'],[['Accept','Every scout sees you up close.',{ds:7},[0.7,{ds:2},'A rough week of practice. Still, they saw you.']],['Rest my body','Healthy, but out of sight.',{ds:-1}]]),
S('c4','col','TV reporter','press',['You\'re trending in the draft rankings. Where do you see yourself going?'],[['Wherever they need me','Teams love the attitude.',{ds:3,rep:3}],['Top ten, easy','Bold. Some teams roll their eyes.',{ds:2,rep:-2}],['Focused on this season','Old-school answer.',{ds:2,rep:2}]]),
S('c5','col','Teammate','locker',['Huge party at the frat house tonight. Season\'s almost over. Let\'s go.'],[['I\'m going','Wild night...',{rep:2},[0.6,{ds:-8,rep:-6},'...and the photos end up online. Scouts call your coach.']],['I\'ve got treatment','Your body thanks you.',{ds:2}]]),
S('c6','col','Strength coach','practice',['Want to train for the combine with a speed coach? Costs $8,000.'],[['Pay for it','Your 40 time drops.',{cash:-8000,ds:6,ovr:1}],['Train here for free','You still get better.',{ds:2,ovr:1}]]),
S('c7','col','Head coach','office',['You\'ve got a bowl game coming. Some guys sit out to protect their draft stock. What are you doing?'],[['Play with my team','Teammates love it.',{rep:5,ds:3},[0.85,{ds:-6},'You tweak an ankle. Scouts worry.']],['Sit out','Safe, but some teams don\'t love it.',{ds:1,rep:-3}]]),
S('c8','col','Shoe company rep','office',['We want you in our new campaign. $40,000 to start.'],[['Sign it','You\'re on billboards across campus.',{cash:40000,rep:3}],['Not yet','Keep your focus.',{ds:1}]]),
S('c9','col','Film coordinator','practice',['Want to study film with the pro-style coaches? They\'ll quiz you like a pro team.'],[['Every night','You ace the whiteboard sessions scouts love.',{ds:5}],['Once a week','Some progress.',{ds:2}]]),
S('c10','col','Rival player','field',['You\'re the most overrated player in the conference. Everyone knows it.'],[['Prove it on the field','You torch them.',{ds:6,rep:2},[0.6,{ds:-3},'They win the matchup. Rough.']],['Ignore him','You let your stats talk.',{ds:2,rep:2}]]),
S('c11','col','Team captain vote','locker',['The team is voting for captains. Your name came up.'],[['Campaign for it','You win. Scouts love leaders.',{ds:4,rep:4}],['Stay out of it','Someone else gets it.',{}]]),
S('c12','col','Pro scout','office',['Mind if I ask a few questions? Background stuff.'],[['Be totally honest','He appreciates it.',{ds:4,rep:2}],['Keep it short','He writes "guarded."',{ds:-1}]]),
];
/* Weekly hook: maybe a stock scene for the career player, plus scouting points for the teams you run. */
function week(L){
  if(L.phase!=='regular')return;
  /* pro salary is paid every week of the regular season (NIL deals still pay out at the end of the season) */
  if(PF.F&&L.career&&!L.career.retired){PF.F.weekTick(L);PF.F.kidWeek(L);if(PF.Crew)PF.Crew.discWeek(L);if(L.career.bank)garnishTick(L,L.career.bank,PF.F.incomeOf(L))}
  if(L.career&&!L.career.retired&&L.career.bank){{const c=L.career,p=PF.C.cp(L);dueCheck(L,c.bank,c,c.name,()=>{if(p)p.rep=Math.max(0,(p.rep??50)-15);c.rs=Math.max(0,(c.rs||0)-5)})}rentTick(L,L.career.bank);rareTick(L,L.career.bank);if(PF.W){PF.W.weekly(L);PF.W.bizWeek(L,L.career.bank)}}
  if(L.career&&!L.career.retired&&PF.Endorse&&['hs','college','pro'].includes(L.level)){const c=L.career,p=PF.C.cp(L);if(p){ensureCareer(L);
    /* how good you are next to every other player at your level (0 = worst, 1 = best) */
    const all=Object.values(L.players).filter(x=>!x.retired&&x.team!=null&&x.pos!=='K'),pct=all.length?all.filter(x=>x.ovr<p.ovr).length/all.length:0;
    const hon=(p.honors||[]).filter(h=>/MVP|of the Year|All-|Champion/.test(h)).length,rep=((p.rep??50)-50)/250;
    /* high school: only the top 5% of players get offers at all */
    const fame=L.level==='hs'?(pct<0.95?null:0.25+(pct-0.95)*8+(c.rs||0)/400+hon*0.03):L.level==='college'?pct*0.55+(c.ds||0)/300+hon*0.04+rep:pct*0.75+hon*0.03+rep;
    PF.Endorse.tick(L,c,c.bank,L.level,fame,c.home&&c.home.town)}}
  if(L.career&&!L.career.retired&&L.level==='pro'){const c=L.career,p=PF.C.cp(L),key=L.season+'_'+L.week;if(p&&p.team!=null&&p.contract&&c.proWk!==key){c.proWk=key;ensureCareer(L);
    const w=Math.round(p.contract.sal/Math.max(1,L.schedule.length));c.bank.pro[L.season]=(c.bank.pro[L.season]||0)+w;c.bank.cash+=w;(c.proPaid=c.proPaid||{})[L.season]=((c.proPaid||{})[L.season]||0)+w}}
  if(L.career&&!L.career.retired){ensureCareer(L);const c=L.career,lv=L.level==='college'?'col':L.level;
    if(['ms','hs','col'].includes(lv)&&c.stWk!==L.season+'_'+L.week&&Math.random()<0.32){c.stWk=L.season+'_'+L.week;c.stSeen=c.stSeen||[];const opts=STOCK.filter(x=>x.lv===lv&&!c.stSeen.includes(x.id));
      if(opts.length){const sc=pick(opts);c.stSeen.push(sc.id);LG.pushScene(L,{k:'stock',id:sc.id})}}}
  if(rcOn(L)){const r=ensureRC(L);if(r)r.pts=Math.min(60,r.pts+3)}
  if(dcOn(L)){const d=ensureDC(L);if(d)d.pts=Math.min(60,d.pts+3)}
}
/* A scene choice: roll for it, apply the effects, describe what changed. */
function applyFx(L,fx){const c=L.career,p=c?PF.C.cp(L):null,notes=[];ensureCareer(L);
  if(fx.rs&&c&&c.rs!=null){c.rs=clamp(c.rs+fx.rs,0,100);notes.push(`Recruiting stock ${fx.rs>0?'+':''}${fx.rs}`)}
  if(fx.ds&&c&&c.ds!=null){c.ds=clamp(c.ds+fx.ds,0,100);notes.push(`Draft stock ${fx.ds>0?'+':''}${fx.ds}`)}
  if(fx.rep&&p){p.rep=clamp((p.rep??50)+fx.rep,0,100);notes.push(`Reputation ${fx.rep>0?'+':''}${fx.rep}`)}
  if(fx.ovr&&p){p.ovr=clamp(p.ovr+fx.ovr,0,99);if(p.off!=null){p.off=clamp(p.off+fx.ovr,0,99);p.def=clamp(p.def+fx.ovr,0,99)}notes.push(p.pos==='K'?'Kicking +':'Rating +'+fx.ovr)}
  if(fx.cash&&c){c.bank.cash+=fx.cash;if(fx.cash>0){const b=c.bank,k=L.level==='pro'?'pro':'nil';b[k][L.season]=(b[k][L.season]||0)+fx.cash}notes.push(`${fx.cash>0?'+':'-'}${LG.money(Math.abs(fx.cash))}`)}
  return notes.join(' · ')}
function stockChoice(L,id,i){const sc=STOCK.find(x=>x.id===id);if(!sc)return{text:'',notes:''};const ch=sc.c[i];if(!ch)return{text:'',notes:''};
  let fx=ch.fx,text=ch.r;if(ch.roll){const p=PF.C.cp(L),boost=p?((p.rep??50)-50)/250:0;if(Math.random()>ch.roll[0]+boost){fx=ch.roll[1];text=ch.roll[2]}}
  return{text,notes:applyFx(L,fx)}}

/* ---------- college offers and visits for the career player ---------- */
function offerZ(L,z){const c=L.career,p=PF.C.cp(L);ensureCareer(L);return z+((c.rs||0)-40)/28+(((p&&p.rep)??50)-50)/45}
function nilFor(stars,tier,rs){return LG.nice(STAR_VAL[stars]*rnd(0.6,1.3)*(tier==='fcs'?0.3:1)*(0.7+(rs||0)/120))}
function decorateOffers(L,offers){const c=L.career;return offers.map(o=>{const k=schoolCoach(o.city,o.stars);return{...o,nil:nilFor(o.stars,o.tier,c.rs),coach:k.name,crep:k.rep}})}
/* Official visit: up to 3. What he cares about shapes the pitch; a good visit sweetens the offer. */
function collegeVisit(L,i,focus){const c=L.career,pd=c.pending;if(!pd||pd.type!=='college')return null;const o=pd.offers[i];if(!o||o.visited)return null;
  pd.visits=(pd.visits??3);if(pd.visits<=0)return null;pd.visits--;o.visited=true;const good=Math.random()<0.55+((c.rs||0)/300);const out=[];
  if(focus==='pt'){if(good&&o.role!=='Starter right away'){o.role='Starter right away';out.push('They promise you the starting job.')}else out.push('They say you\'ll compete for the job.')}
  if(focus==='nil'){const bump=good?rnd(1.25,1.6):rnd(1.05,1.15);o.nil=LG.nice(Math.max(o.nil,5000)*bump);out.push(`They raise the NIL offer to ${LG.money(o.nil)} a year.`)}
  if(focus==='win'){out.push(good?'You can feel a title run coming.':'The facilities are nice. The roster is young.');if(good)o.nil=LG.nice((o.nil||0)*1.1)}
  if(focus==='life'){out.push(good?'You love the campus. Your parents love the coaches.':'Nice place. A little far from home.')}
  o.feel=good?'Loved it':'It was okay';return{good,text:out.join(' ')}}

/* ---------- draft for the career player ---------- */
const CAREER_ROUNDS=4;
function projAdj(L){const c=L.career,p=PF.C.cp(L);ensureCareer(L);return ((c.ds??40)-45)*0.11+(((p&&p.rep)??50)-50)*0.05}
function proTeamsList(){return PF.PRO?PF.PRO.teams().map((t,i)=>({i,name:t.city+' '+t.nick,city:t.city,nick:t.nick,color:t.color})):[]}
/* Pre-draft: three teams want a visit. pd.vis = [{i,name,done,liked}] */
function predraft(L,pd){if(pd.vis)return;const T=proTeamsList();pd.vis=LG.shuffle(T.slice()).slice(0,3).map(t=>({i:t.i,name:t.name,color:t.color,done:false,liked:0}));pd.combine=false}
function teamVisit(L,j,choice){const c=L.career,pd=c.pending;if(!pd||pd.type!=='draft'||!pd.vis)return null;const v=pd.vis[j];if(!v||v.done)return null;v.done=true;
  const p=PF.C.cp(L),odds=0.5+((p.rep??50)-50)/200+((c.ds||40)-40)/250;let good=Math.random()<odds+(choice==='honest'?0.1:choice==='confident'?0:0.05),d=0,msg='';
  if(choice==='honest'){d=good?4:1;msg=good?'They love your honesty in the interview.':'They appreciate it, but you can\'t tell what they think.'}
  if(choice==='confident'){d=good?6:-3;msg=good?'You light up the whiteboard session. They\'re all in.':'You come off a little cocky. Notes are scribbled.'}
  if(choice==='workout'){d=good?5:0;msg=good?'You crush the private workout.':'A sloppy workout. Not the day you wanted.'}
  v.liked=d;c.ds=clamp((c.ds||0)+d,0,100);reproject(L);return{good,msg,d}}
function combine(L,choice){const c=L.career,pd=c.pending;if(!pd||pd.type!=='draft'||pd.combine)return null;pd.combine=true;const p=PF.C.cp(L);
  if(choice==='skip'){reproject(L);return{d:0,msg:'You skip the drills and rely on your film.'}}
  const good=Math.random()<0.5+((p.ovr-60)/120)+(choice==='all'?-0.05:0.1);const d=choice==='all'?(good?9:-5):(good?4:0);c.ds=clamp((c.ds||0)+d,0,100);reproject(L);
  return{d,msg:choice==='all'?(good?'You run a blazing 40 and ace every drill. Your phone won\'t stop ringing.':'You pull up in the 40. Your stock takes a hit.'):(good?'You run the 40 and the position drills. Solid day.':'An average day. Nothing to hurt you.')}}
function reproject(L){const pd=L.career.pending;if(pd&&pd.type==='draft'){const x=PF.C.draftProjection(L);pd.proj=x}}
/* Who drafts him: a visited team that liked him, if his slot is near theirs. */
function draftTeam(L,pd){const liked=(pd.vis||[]).filter(v=>v.liked>=4);if(liked.length&&Math.random()<0.65)return pick(liked).i;return ri(0,31)}

/* =================== high school and college head coaches: recruited and drafted players =================== */
function seniorsOf(L,tid){const lv=LG.LEVELS[L.level];return LG.teamPlayers(L,tid).filter(p=>lv.years&&p.yr===lv.years)}
function classZ(L,p){const lv=LG.LEVELS[L.level],peers=Object.values(L.players).filter(x=>x.team!=null&&x.yr===p.yr),m=peers.length?peers.reduce((a,x)=>a+x.ovr,0)/peers.length:lv.mean;return (p.ovr-m)/lv.sd}
/* =================== coach profiles: who develops what =================== */
const SIDES={off:'Offensive mind',def:'Defensive mind',st:'Special teams ace',all:'Program builder'};
const POSLAB={QB:'QB whisperer',RB:'Running back guru',WR:'Receiver developer',TE:'Tight end teacher',K:'Kicking specialist',DE:'Pass rush guru',LB:'Linebacker mentor',S:'Secondary specialist',CB:'Cornerback coach'};
const OFFP2=['QB','RB','WR','TE'],DEFP=['DE','LB','S','CB'];
function genProfile(L){const r=Math.random();let side=r<0.45?'off':r<0.78?'def':r<0.9?'st':'all';if(side==='def'&&!L.set.sepD&&!L.set.defense)side='off';
  const pos=side==='off'?pick(OFFP2):side==='def'?(L.set.sepD?pick(DEFP):pick(OFFP2)):side==='st'?'K':pick(OFFP2.concat(['K']));return{side,pos}}
function coachOf(L,tid){const t=L.teams[tid];if(!t)return null;const s=L.staff;
  if(s&&s.role==='coach'&&s.tid===tid&&(!PF.S||PF.S.jobOf(s)==='HC')){if(!s.spec)s.spec=genProfile(L);return{name:s.name,me:true,...s.spec}}
  if(!t.cprof)t.cprof=genProfile(L);return{name:LG.coachName(L,tid),me:false,...t.cprof}}
const sideOf=p=>p.pos==='K'?'st':LG.isD(p)?'def':'off';
const styleTxt=c=>c?`${SIDES[c.side]} · ${POSLAB[c.pos]||c.pos}`:'';
/* After the offseason progression: each coach's specialty adds a little extra growth. */
function postProg(L){if(L.coachProg===L.season)return;L.coachProg=L.season;openPortal(L);
  L.teams.forEach(t=>{if(t.out)return;const c=coachOf(L,t.id);if(!c)return;LG.teamPlayers(L,t.id).forEach(p=>{if(!p.prog||p.prog.s!==L.season)return;
    const sm=c.side==='st'?p.pos==='K':L.set.sepD?c.side===sideOf(p):p.pos!=='K'&&(c.side==='off'||(c.side==='def'&&!!L.set.defense));let b=(c.pos===p.pos?1.6:0)+(sm?0.8:0)+(c.side==='all'?0.5:0);if(!b)return;b*=0.8+Math.random()*0.4;
    if(p.off!=null&&L.set.defense){if(c.side==='def'){p.def=clamp(p.def+b,0,99)}else if(c.side==='off'){p.off=clamp(p.off+b,0,99)}else{p.off=clamp(p.off+b/2,0,99);p.def=clamp(p.def+b/2,0,99)}p.ovr=(p.off+p.def)/2}
    else p.ovr=clamp(p.ovr+b,0,99);p.prog.to=p.ovr;const h=p.progH&&p.progH[p.progH.length-1];if(h&&h.s===L.season)h.to=p.ovr})})}
function setSpec(L,side,pos){const s=L.staff;if(!s)return{ok:false,msg:''};if(s.specSet===L.season)return{ok:false,msg:'You can change your coaching style once a season.'};
  if(!SIDES[side])return{ok:false,msg:''};s.spec={side,pos:POSLAB[pos]?pos:s.spec&&s.spec.pos||'QB'};s.specSet=L.season;return{ok:true,msg:`You're now known as: ${styleTxt(s.spec)}.`}}
/* Where every team's seniors go: high school seniors get recruited, college seniors get drafted. Counted for every
   head coach on the Coaches page; the human coach also gets a reputation change and a cut scene. */
function sendSeniors(L,tid){const list=[];
  seniorsOf(L,tid).forEach(p=>{const z=classZ(L,p),aw=(p.honors||[]).filter(h=>/MVP|of the Year|All-/.test(h)).length;
    if(L.level==='hs'){const pr=clamp(0.28+z*0.3+aw*0.06+((p.rep??50)-50)/200,0.03,0.97);if(Math.random()<pr){const st=clamp(starsOf(z*0.9+aw*0.15+norm()*0.4),1,5),o=PF.CFB?PF.CFB.offers(z)[0]:null;list.push({name:p.name,pos:p.pos,stars:st,school:o?o.city+' '+o.nick:'a college program'})}}
    else{const pr=clamp(0.08+(z-0.2)*0.35+aw*0.05+((p.rep??50)-50)/250+((L.teams[tid].prest||0)-2)*0.02,0.01,0.95);if(Math.random()<pr){const rd=clamp(Math.round(4-z*1.2+norm()*0.6),1,7),T=proTeamsList();list.push({name:p.name,pos:p.pos,round:rd,school:T.length?pick(T).name:'a pro team'})}}});
  const t=L.teams[tid],c=t.cst=t.cst||{rec:0,r5:0,r4:0,dr:0,rd1:0,s5:0,s4:0};
  if(L.level==='hs'){c.rec+=list.length;c.r5+=list.filter(x=>x.stars===5).length;c.r4+=list.filter(x=>x.stars===4).length}else{c.dr+=list.length;c.rd1+=list.filter(x=>x.round===1).length}
  return list}
function coachGoal(L){const s=L.staff;if(!s||s.role!=='coach'||(PF.S&&PF.S.jobOf(s)!=='HC'))return null;
  if(L.level==='hs'&&L.set.squad!=='jv')return{kind:'rec',need:1,label:'players recruited to college'};
  if(L.level==='hs')return null;
  if(L.level==='college')return{kind:'draft',need:L.set.cfb==='fcs'||(L.teams[s.tid].prest||0)<6?1:2,label:'players drafted to the pros'};return null}
/* College prestige moves every season: winning, titles, the recruiting class and drafted players push it up; it drifts
   back toward the program's history. Higher prestige means more booster money (NIL budget), better recruits and a
   stronger freshman class every year. */
function prestigeSeason(L){if(L.level!=='college'||L.prestDone===L.season)return;L.prestDone=L.season;const r=L.rc&&L.rc.season===L.season?L.rc:null;
  L.teams.filter(t=>!t.out).forEach(t=>{if(t.prest0==null)t.prest0=t.prest||0;if(t.prestF==null)t.prestF=t.prest||0;const x=LG.rec(L,t.id),g=x.w+x.l+x.t,wp=g?(x.w+x.t*0.5)/g:0.5;
    const cl=r&&r.class&&r.class[t.id]?r.class[t.id].map(id=>r.pool.find(p=>p.id===id)).filter(Boolean):[],cs=cl.length?cl.reduce((a,p)=>a+p.stars,0)/cl.length:null;
    const sent=L.staff&&L.staff.tid===t.id&&L.staff.sent&&L.staff.sent[L.season]?L.staff.sent[L.season].list.length:0;
    const d=(wp-0.5)*2.6+(x.result==='Champion'?1.6:0)+(x.confChamp?0.6:0)+(/Final|Semifinal|Quarterfinal|Bowl/.test(x.result||'')&&x.result!=='Champion'?0.3:0)+(cs!=null?(cs-2.6)*0.5:0)+sent*0.25+(t.prest0-t.prestF)*0.12;
    const before=t.prest;t.prestF=clamp(t.prestF+d,-3,10);t.prest=Math.round(t.prestF);(t.prestH=t.prestH||{})[L.season]=t.prest;
    if(humanTeams(L).includes(t.id)&&t.prest!==before)LG.log(L,[],`${LG.tname(t)} program prestige ${t.prest>before?'rises':'falls'} to ${t.prest}.`)});
  /* booster money: a president's (or college owner's) books get a gift that grows with prestige */
  const s=L.staff;if(s&&s.fin&&s.tid!=null){const t=L.teams[s.tid],gift=LG.nice(Math.max(0,((t.prest||0)+3))*1.2e6);if(gift){s.fin.cash+=gift;LG.log(L,[],`Boosters give ${LG.money(gift)} to ${LG.tname(t)} athletics.`)}}}
const prestLabel=p=>p>=8?'Blue blood':p>=6?'Powerhouse':p>=4?'Contender':p>=2?'Solid':p>=0?'Rebuilding':'Struggling';
function preProg(L){
  if(L.career)careerSeasonEnd(L);
  prestigeSeason(L);
  if(((L.level==='hs'&&L.set.squad!=='jv')||L.level==='college')&&L.sentDone!==L.season){L.sentDone=L.season;const st=L.staff,mine=st&&!st.fired?st.tid:null;let myList=null;
    L.teams.forEach(t=>{if(t.out)return;const l=sendSeniors(L,t.id);if(t.id===mine)myList=l});L._myList=myList}
  const s=L.staff;if(s&&!s.fired&&((L.level==='hs'&&L.set.squad!=='jv')||L.level==='college')&&s.gradDone!==L.season&&L._myList){s.gradDone=L.season;const tid=s.tid,list=L._myList;delete L._myList;
    const g=coachGoal(L),top=list.filter(x=>x.stars>=4||x.round<=2).length,before=s.rep;
    s.rep=clamp(s.rep+Math.min(L.level==='hs'?8:12,list.length*(L.level==='hs'?1:2)+top)+(g&&list.length>=g.need?2:g?-2:0),0,100);
    {const c=s.cst=s.cst||{rec:0,r5:0,r4:0,dr:0,rd1:0};if(L.level==='hs'){c.rec+=list.length;c.r5+=list.filter(x=>x.stars===5).length;c.r4+=list.filter(x=>x.stars===4).length}else{c.dr+=list.length;c.rd1+=list.filter(x=>x.round===1).length}}
    (s.sent=s.sent||{})[L.season]={kind:L.level==='hs'?'rec':'draft',list,need:g?g.need:0};
    LG.log(L,[],`${list.length} ${LG.tname(L.teams[tid])} senior${list.length===1?'':'s'} ${L.level==='hs'?'signed with colleges':'got drafted'}. ${s.name}'s reputation ${s.rep>=before?'rises':'slips'} to ${s.rep}.`);
    LG.pushScene(L,{k:L.level==='hs'?'signday':'draftday',tid,list,need:g?g.need:0})}
  if(rcOn(L)){const r=ensureRC(L);if(r)r.pts=Math.min(60,r.pts+10)}
  if(dcOn(L)){const d=ensureDC(L);if(d)d.pts=Math.min(60,d.pts+12)}
}

/* =================== college recruiting (teams you run) =================== */
function ensureRC(L){if(!L||L.level!=='college')return null;if(L.rc&&L.rc.season===L.season)return L.rc;
  const n=Math.min(420,L.teams.length*3),lv=LG.LEVELS.college,pool=[];
  for(let i=0;i<n;i++){const z=norm(),reg=pickRegion(),city=pick(CITIES[reg]),st=city.split(', ')[1],sv=starsOf(z);
    pool.push({id:`r${L.season}_${i}`,name:LG.pName(L),pos:LG.posPick(L),reg,city,st,hs:`${pick(HSN)} High`,z:+z.toFixed(3),stars:sv,
      ovr:Math.round(clamp(LG.classMean('college',1)+(L.set.adj||0)+z*lv.sd*0.85,25,92)),pot:clamp(ri(0,10)+sv-2,-2,14),err:+norm().toFixed(2),want:pick(Object.keys(WANTS))})}
  pool.sort((a,b)=>b.z-a.z);
  L.rc={season:L.season,pool,bids:{},vis:{},sc:{},int:{},pts:L.rc?Math.max(15,Math.min(30,L.rc.pts||15)):15,visUsed:{},signed:null,spent:{},class:{}};return L.rc}
function teamRecord(L,tid){const t=L.teams[tid],ss=Object.keys(t.rec).map(Number).sort((a,b)=>b-a),r=t.rec[ss.find(s=>{const x=t.rec[s];return x.w+x.l+x.t>0})];return r?(r.w+r.t*0.5)/Math.max(1,r.w+r.l+r.t):0.5}
function nilBudget(L,tid){const t=L.teams[tid],fcs=L.set.cfb==='fcs',s=L.staff&&L.staff.tid===tid?L.staff:null;
  let b=(fcs?400e3:1.8e6)*(1+((t.prest||0)+2)*0.22)*(0.8+teamRecord(L,tid)*0.5);if(s){b*=1+((s.rep??50)-50)/200;if(s.role==='owner')b*=1.3}if(t.nilAdd)b+=t.nilAdd;return LG.nice(Math.max(fcs?150e3:500e3,b))}
function spentBy(L,tid){const r=ensureRC(L);let n=0;if(!r.signed)Object.values(r.bids).forEach(o=>{if(o[tid]!=null)n+=o[tid]});else n+=r.spent[tid]||0;n+=portalSpent(L,tid)+((L.portal&&L.portal.season===L.season&&L.portal.paid&&L.portal.paid[tid])||0);return n}
const openings=(L,tid)=>Math.max(0,LG.rosterMax(L)-L.teams[tid].roster.length+seniorsOf(L,tid).filter(()=>L.phase!=='offseason'||!L._prog||L._prog!==L.season).length);
const VIS_MAX=6;
function setBid(L,tid,pid,amt){const r=ensureRC(L);if(r.signed)return{ok:false,msg:'Signing day is over. A new class opens next season.'};const pr=r.pool.find(x=>x.id===pid);if(!pr)return{ok:false,msg:'Not found.'};
  const cur=(r.bids[pid]||{})[tid]||0;amt=Math.max(0,Math.round(amt));if(spentBy(L,tid)-cur+amt>nilBudget(L,tid))return{ok:false,msg:'Not enough NIL budget left.'};
  (r.bids[pid]=r.bids[pid]||{})[tid]=amt;return{ok:true,msg:amt?`NIL offer to ${pr.name}: ${LG.money(amt)}.`:`Scholarship offer sent to ${pr.name}.`}}
function pullOffer(L,tid,pid){const r=ensureRC(L);if(r.bids[pid])delete r.bids[pid][tid]}
function canVisit(L,tid){const r=ensureRC(L);return !r.signed&&(r.visUsed[tid]||0)<VIS_MAX}
function startVisit(L,tid,pid){const r=ensureRC(L);if(!canVisit(L,tid))return false;const pr=r.pool.find(x=>x.id===pid);if(!pr||(r.vis[pid]||[]).includes(tid))return false;
  r.visUsed[tid]=(r.visUsed[tid]||0)+1;(r.vis[pid]=r.vis[pid]||[]).push(tid);r.sc[pid]=3;LG.pushScene(L,{k:'rvisit',tid,pid});return true}
function visitPitch(L,tid,pid,key){const r=ensureRC(L),pr=r.pool.find(x=>x.id===pid);if(!pr)return{match:false};const match=key===pr.want;
  const t=L.teams[tid],home=regionOf(stOfTeam(t))===pr.reg;let add=match?30:10;if(key==='home'&&!home)add=2;if(key==='win'&&teamRecord(L,tid)<0.5)add=Math.min(add,8);
  ((r.int[pid]=r.int[pid]||{}))[tid]=((r.int[pid]||{})[tid]||0)+add;return{match,add,want:WANTS[pr.want]}}
function scoutRegion(L,reg,kind){const x=kind==='draft'?ensureDC(L):ensureRC(L);if(!x||x.pts<5)return{ok:false,msg:'Not enough scouting points.'};x.pts-=5;
  const list=x.pool.filter(p=>p.reg===reg&&(x.sc[p.id]||0)<3).sort((a,b)=>((x.sc[a.id]||0)-(x.sc[b.id]||0))||(b.z??b.ovr)-(a.z??a.ovr)).slice(0,6);list.forEach(p=>{x.sc[p.id]=Math.min(3,(x.sc[p.id]||0)+1)});
  return{ok:true,msg:`Your scouts covered the ${reg}: ${list.length} reports came back.`}}
function scoutOne(L,pid,kind){const x=kind==='draft'?ensureDC(L):ensureRC(L);if(!x||x.pts<2)return{ok:false,msg:'Not enough scouting points.'};if((x.sc[pid]||0)>=3)return{ok:false,msg:'Already fully scouted.'};x.pts-=2;x.sc[pid]=(x.sc[pid]||0)+1;return{ok:true,msg:'Scouting report updated.'}}
/* Signing day: every prospect picks a school. AI programs chase the stars that fit their level; the teams you run
   chase whoever you bid on. Money, prestige, winning, staying home, your visits and your coach's reputation all count. */
function signingDay(L){const r=ensureRC(L);if(!r||r.signed)return;const hums=new Set(humanTeams(L)),T=L.teams.filter(t=>!t.out);
  const slots={},budget={};T.forEach(t=>{slots[t.id]=Math.max(hums.has(t.id)?0:2,Math.min(6,LG.rosterMax(L)-t.roster.length));budget[t.id]=nilBudget(L,t.id)});
  const ts=t=>(t.prest||0)+teamRecord(L,t.id)*4,fcs=L.set.cfb==='fcs';r.signed={};r.spent={};
  r.pool.forEach(pr=>{const val=STAR_VAL[pr.stars]*(fcs?0.3:1),target={5:6,4:4,3:2,2:0,1:-2}[pr.stars];
    const ai=T.filter(t=>!hums.has(t.id)&&slots[t.id]>0).map(t=>({t,w:Math.exp(-Math.abs(ts(t)-target)/1.6)*Math.random()})).sort((a,b)=>b.w-a.w).slice(0,4);
    const offers=ai.map(({t})=>({tid:t.id,amt:Math.min(budget[t.id],LG.nice(val*rnd(0.5,1.35)))}));
    Object.entries(r.bids[pr.id]||{}).forEach(([tid,amt])=>{tid=+tid;if(slots[tid]>0&&amt<=budget[tid])offers.push({tid,amt})});
    if(!offers.length)return;
    const score=o=>{const t=L.teams[o.tid],home=regionOf(stOfTeam(t))===pr.reg,s=L.staff&&L.staff.tid===o.tid?L.staff:null;
      return o.amt/(val+25e3)*(pr.want==='nil'?34:16)+((t.prest||0)+3)*3+teamRecord(L,o.tid)*(pr.want==='win'?26:12)+(home?(pr.want==='home'?24:6):0)
        +(pr.want==='pt'?Math.max(0,10-LG.teamPlayers(L,o.tid).filter(p=>p.pos===pr.pos).length*3):0)+(pr.want==='acad'?(String(t.city).length*7)%16:0)
        +((r.int[pr.id]||{})[o.tid]||0)+(s?((s.rep??50)-50)/4:0)+rnd(0,9)};
    const best=offers.map(o=>({...o,v:score(o)})).sort((a,b)=>b.v-a.v)[0];
    r.signed[pr.id]=best.tid;{const ct=L.teams[best.tid],c=ct.cst=ct.cst||{rec:0,r5:0,r4:0,dr:0,rd1:0,s5:0,s4:0};if(pr.stars===5)c.s5++;if(pr.stars===4)c.s4++}slots[best.tid]--;budget[best.tid]-=best.amt;r.spent[best.tid]=(r.spent[best.tid]||0)+best.amt;(r.class[best.tid]=r.class[best.tid]||[]).push(pr.id)});
  hums.forEach(tid=>{const cl=(r.class[tid]||[]).map(id=>r.pool.find(x=>x.id===id));const missed=Object.keys(r.bids).filter(id=>r.bids[id][tid]!=null&&r.signed[id]!==tid).length;
    LG.log(L,[],`Signing day: ${LG.tname(L.teams[tid])} sign ${cl.length} recruit${cl.length===1?'':'s'}${cl.length?` (${cl.map(x=>x.stars+'★').join(', ')})`:''}.`);
    LG.pushScene(L,{k:'csign',tid,ids:cl.map(x=>x.id),missed,spent:r.spent[tid]||0});
    if(L.staff&&L.staff.tid===tid){const s=L.staff,pts=cl.reduce((a,x)=>a+Math.max(0,x.stars-2),0);s.rep=clamp(s.rep+Math.min(6,Math.round(pts/2)),0,100)}})}
/* Signed recruits join their new teams when the incoming class arrives. */
function addSigned(L){const r=L.rc;if(!r||!r.signed||r.added)return;r.added=true;
  Object.entries(r.signed).forEach(([pid,tid])=>{const pr=r.pool.find(x=>x.id===pid),t=L.teams[tid];if(!pr||!t)return;
    const p=LG.genPlayer(L,pr.pos,{name:pr.name,age:18,yr:1,ovr:pr.ovr,pot:pr.pot});p.recruit={stars:pr.stars,hs:pr.hs,city:pr.city};LG.addToTeam(L,p,tid,`Signed with ${LG.tname(t)} as a ${pr.stars}-star recruit from ${pr.hs} (${pr.city})`)});
  L.teams.forEach(t=>LG.fixDepth(L,t.id))}

/* =================== coach reputations and the transfer portal =================== */
const CFN=['Mike','Dan','Steve','Ray','Tony','Greg','Kirk','Lane','Brian','Mark','Dabo','Nick','Jim','Bill','Ryan','Chris','Matt','Kevin','Deion','Kalen','Marcus','Andre','Luke','Sam'];
const CLN=['Sullivan','Okafor','Bradley','Ramirez','Thompson','Delgado','Barnes','Whitaker','Monroe','Hayes','Carter','Brooks','Fisher','Grant','Pierce','Coleman','Holloway','Reeves','Sanders','Mercer','Lambert','Banks','Vance','Duval'];
const hs32=x=>{let h=7;for(const c of String(x))h=(h*31+c.charCodeAt(0))>>>0;return h};
/* A school you haven't played for yet (high school offers): its coach and his reputation come from the program. */
function schoolCoach(city,stars){const h=hs32(city),pr=PF.CFB&&PF.CFB.BLUE?null:null;return{name:`${CFN[h%CFN.length]} ${CLN[(h>>5)%CLN.length]}`,rep:clamp(Math.round(38+(stars||3)*8+((h>>9)%15)-7),15,98)}}
/* A coach in your league: the human's real reputation, otherwise a reputation built from the program's prestige
   and his record of sending players on. */
function coachRep(L,tid){const s=L.staff,t=L.teams[tid];if(!t)return 50;if(s&&s.tid===tid&&s.role==='coach')return Math.round(s.rep);
  if(t.crep==null)t.crep=clamp(Math.round(44+(t.prest||0)*4.5+norm()*7),15,97);const x=t.cst||{};return clamp(Math.round(t.crep+Math.min(10,(x.dr||0)*0.5+(x.s5||0)*0.8+(x.rec||0)*0.2)),15,99)}
const repTxt=r=>r>=85?'Elite':r>=70?'Great':r>=55?'Good':r>=40?'Average':'Shaky';
/* Would a player start for a team? Compare him with the starters at his position. */
function wouldStart(L,tid,p){const t=L.teams[tid];if(!t)return{start:false,txt:''};if(p.pos==='K'){const k=t.kicker&&L.players[t.kicker];return k&&k.pos==='K'&&k.ovr>p.ovr+2?{start:false,txt:`Backup behind ${k.name}`}:{start:true,txt:'Starting kicker'}}
  const arr=(LG.isD(p)?t.dslots:t.slots)||[],same=arr.map(id=>L.players[id]).filter(q=>q&&q.id!==p.id&&q.pos===p.pos);
  if(!same.length){const pool=arr.map(id=>L.players[id]).filter(q=>q&&q.id!==p.id&&q.pos!=='QB');const low=pool.sort((a,b)=>a.ovr-b.ovr)[0];return !low||p.ovr>=low.ovr-1?{start:true,txt:'Would start'}:{start:false,txt:`Backup behind ${low.name}`}}
  const low=same.sort((a,b)=>a.ovr-b.ovr)[0];return p.ovr>=low.ovr-1?{start:true,txt:'Would start'}:{start:false,txt:`Backup behind ${low.name}`}}
/* Career player in college: programs that want him out of the portal, with NIL, coach and playing time. */
function careerPortal(L){const c=L.career,p=PF.C.cp(L);if(!c||!p||L.level!=='college')return[];if(c.portal&&c.portal.season===L.season)return c.portal.list;
  const ids=PF.C.transferOptions(L).map(o=>o.tid),z=(p.ovr-LG.LEVELS.college.mean)/LG.LEVELS.college.sd;
  const list=ids.map(tid=>{const t=L.teams[tid],ws=wouldStart(L,tid,p);return{tid,nil:LG.nice(STAR_VAL[clamp(Math.round(3+z),1,5)]*rnd(0.5,1.3)*(1+((t.prest||0)+2)*0.12)*(1+((c.ds||40)-40)/150)),start:ws.start,startTxt:ws.txt,coach:coachOf(L,tid).name,rep:coachRep(L,tid),prest:t.prest||0}})
    .sort((a,b)=>b.prest-a.prest);c.portal={season:L.season,list};return list}
/* Coach side: players around the league who hit the portal after the season. They stay on their teams until the
   portal closes (the Transfer portal step in the offseason). Teams you run can bid NIL; so do AI programs. */
const WHY={pt:'Wants playing time',home:'Wants to be closer to home',win:'Wants to win now',nil:'Chasing a bigger NIL deal',coach:'Coaching staff change'};
function openPortal(L){if(L.level!=='college'||!rcOn(L))return;if(L.portal&&L.portal.season===L.season)return;const cp=L.career?L.career.pid:null,ids=[],why={};
  L.teams.forEach(t=>{if(t.out)return;const on=new Set((t.slots||[]).concat(t.dslots||[]).filter(Boolean));LG.teamPlayers(L,t.id).forEach(p=>{if(p.id===cp||p.pos==='K'&&Math.random()<0.7)return;const bench=!on.has(p.id);
    const pr=bench?0.07+clamp((p.ovr-LG.LEVELS.college.mean)/60,0,0.12):0.015;if(p.yr&&p.yr<=4&&Math.random()<pr){ids.push(p.id);why[p.id]=bench?(Math.random()<0.7?'pt':pick(['home','nil'])):pick(['win','nil','coach','home'])}})});
  L.portal={season:L.season,ids,why,bids:{},done:false,moves:[]}}
function portalSpent(L,tid){const P=L.portal;let n=0;if(P&&!P.done)Object.values(P.bids).forEach(o=>{if(o[tid]!=null)n+=o[tid]});return n}
function setPortalBid(L,tid,pid,amt){const P=L.portal;if(!P||P.done)return{ok:false,msg:'The portal is closed.'};if(!P.ids.includes(pid))return{ok:false,msg:'He\'s not in the portal.'};const p=L.players[pid];
  const cur=(P.bids[pid]||{})[tid]||0;amt=Math.max(0,Math.round(amt));if(spentBy(L,tid)-cur+amt>nilBudget(L,tid))return{ok:false,msg:'Not enough NIL budget left.'};
  if(p.team!==tid&&L.teams[tid].roster.length>=LG.rosterMax(L)&&!LG.teamPlayers(L,tid).some(q=>q.yr>=4))return{ok:false,msg:'Your roster is full.'};
  (P.bids[pid]=P.bids[pid]||{})[tid]=amt;return{ok:true,msg:p.team===tid?`You made ${p.name} an offer to stay.`:amt?`NIL offer to ${p.name}: ${LG.money(amt)}.`:`Offer sent to ${p.name}.`}}
function pullPortal(L,tid,pid){const P=L.portal;if(P&&P.bids[pid])delete P.bids[pid][tid]}
function resolvePortal(L){const P=L.portal;if(!P||P.done)return;P.done=true;const hums=new Set(humanTeams(L)),fcs=L.set.cfb==='fcs';
  const ts=t=>(t.prest||0)+teamRecord(L,t.id)*4;
  P.ids.forEach(pid=>{const p=L.players[pid];if(!p||p.team==null||p.retired)return;const from=p.team,want=P.why[pid],z=(p.ovr-LG.LEVELS.college.mean)/LG.LEVELS.college.sd,st=clamp(Math.round(3+z),1,5),val=STAR_VAL[st]*(fcs?0.3:1);
    const T=L.teams.filter(t=>!t.out&&t.id!==from&&!hums.has(t.id)&&t.roster.length<LG.rosterMax(L)+1);
    const offers=LG.shuffle(T.slice()).slice(0,10).map(t=>({tid:t.id,w:Math.exp(-Math.abs(ts(t)-(st*2-4))/2)*Math.random()})).sort((a,b)=>b.w-a.w).slice(0,3).map(o=>({tid:o.tid,amt:LG.nice(val*rnd(0.3,1.1))}));
    Object.entries(P.bids[pid]||{}).forEach(([tid,amt])=>{tid=+tid;if(amt<=nilBudget(L,tid)-((P.paid||{})[tid]||0))offers.push({tid,amt,mine:true})});
    const sc=o=>{const t=L.teams[o.tid],ws=wouldStart(L,o.tid,p),home=regionOf(stOfTeam(t))===regionOf(stOfTeam(L.teams[from]));
      return o.amt/(val+25e3)*(want==='nil'?32:15)+(t.prest||0)*2.5+teamRecord(L,o.tid)*(want==='win'?24:10)+(ws.start?(want==='pt'?30:14):0)+(home&&want==='home'?18:0)+(coachRep(L,o.tid)-50)/(want==='coach'?3:6)+(o.tid===from?(want==='pt'&&!ws.start?-20:8):0)+rnd(0,8)};
    const stay={tid:from,amt:0};const all=offers.filter(o=>o.tid!==from).concat([offers.find(o=>o.tid===from)||stay]);
    const best=all.map(o=>({...o,v:sc(o)})).sort((a,b)=>b.v-a.v)[0];if(!best||best.tid===from){if(best&&best.amt){(P.paid=P.paid||{})[from]=((P.paid||{})[from]||0)+best.amt}P.moves.push({pid,from,to:from});return}
    const t=L.teams[best.tid];LG.removeFromTeam(L,p);LG.addToTeam(L,p,best.tid,`Transferred from ${LG.tname(L.teams[from])} to ${LG.tname(t)} through the transfer portal`);(P.paid=P.paid||{})[best.tid]=((P.paid||{})[best.tid]||0)+best.amt;P.moves.push({pid,from,to:best.tid,amt:best.amt})});
  L.teams.forEach(t=>LG.fixDepth(L,t.id));
  hums.forEach(tid=>{const inn=P.moves.filter(m=>m.to===tid&&m.from!==tid),out=P.moves.filter(m=>m.from===tid&&m.to!==tid);if(inn.length||out.length||Object.values(P.bids).some(o=>o[tid]!=null))LG.pushScene(L,{k:'portal',tid,inn:inn.map(m=>m.pid),out:out.map(m=>m.pid)});
    LG.log(L,[],`Transfer portal: ${LG.tname(L.teams[tid])} add ${inn.length} and lose ${out.length}.`)})}
/* =================== pro draft class, scouting, board and visits (teams you run) =================== */
let SCH=null;const colleges=()=>SCH||(SCH=PF.CFB?PF.CFB.schools('fbs').concat(PF.CFB.schools('fcs')):[]);
function ensureDC(L){if(!L||L.level!=='pro')return null;if(L.dc&&L.dc.season===L.season)return L.dc;
  const n=L.teams.length*7,lv=LG.LEVELS.pro,pool=[],cs=colleges();
  for(let i=0;i<n;i++){const z=norm(),c=cs.length?(Math.random()<0.8?pick(cs.filter(x=>x.tier!=='fcs')||cs):pick(cs)):{city:'State',st:'OH',confName:''};
    pool.push({id:`d${L.season}_${i}`,name:LG.pName(L),pos:LG.posPick(L),age:ri(21,23),col:c.city,conf:c.confName||'',st:c.st,reg:regionOf(c.st),z:+z.toFixed(3),
      ovr:Math.round(clamp(lv.mean-6+z*8,40,90)),pot:ri(0,12),err:+norm().toFixed(2),ch:pick(CHARS)})}
  pool.sort((a,b)=>b.ovr-a.ovr);
  L.dc={season:L.season,pool,sc:{},board:[],vis:[],pts:15,notes:{}};return L.dc}
const DVIS_MAX=8;
/* How many rounds: enough to refill the open roster spots across the league, plus one, between 2 and 7. */
function draftRounds(L){const per=(L.set.rosterSize+LG.benchT(L))*(L.set.sepD?2:1)+(L.set.sepK?1:0),open=L.teams.reduce((a,t)=>a+Math.max(0,per-t.roster.length),0)/Math.max(1,L.teams.length);
  return clamp(Math.ceil(open)+1,2,7)}
/* At the rookie draft the class becomes real players. Leftovers wait in free agency. */
function draftPool(L,rounds){const d=ensureDC(L);if(!d)return null;const need=Math.ceil(rounds*L.teams.length*1.35);
  const list=d.pool.slice().sort((a,b)=>(b.ovr+b.pot*0.3+norm()*2)-(a.ovr+a.pot*0.3+norm()*2)).slice(0,need);d.map={};
  return list.map(pr=>{const p=LG.genPlayer(L,pr.pos,{name:pr.name,age:pr.age,ovr:pr.ovr,pot:pr.pot});p.dpid=pr.id;p.college=pr.col;p.ch=pr.ch;d.map[pr.id]=p.id;return p.id})}
const prOf=(L,p)=>p&&p.dpid&&L.dc?L.dc.pool.find(x=>x.id===p.dpid):null;
/* AI teams see the class through their own scouts: a little noise. The front office follows the board you set. */
function aiPick(L,tid,pool){const d=L.dc,t=L.teams[tid],board=d&&t&&t.ctrl&&d.board?d.board.map(id=>d.map&&d.map[id]).filter(id=>id&&pool.includes(id)):[];if(board.length)return board[0];return null}
function boardAdd(L,id){const d=ensureDC(L);if(!d.board.includes(id))d.board.push(id)}
function boardMove(L,id,dir){const d=ensureDC(L),i=d.board.indexOf(id),j=i+dir;if(i<0||j<0||j>=d.board.length)return;[d.board[i],d.board[j]]=[d.board[j],d.board[i]]}
function boardDel(L,id){const d=ensureDC(L);d.board=d.board.filter(x=>x!==id)}
function canDVisit(L){const d=ensureDC(L);return d&&d.vis.length<DVIS_MAX}
function dVisit(L,id){const d=ensureDC(L);if(!canDVisit(L)||d.vis.includes(id))return false;d.vis.push(id);d.sc[id]=3;LG.pushScene(L,{k:'dvisit',tid:myTid(L),id});return true}
function dVisitChoice(L,id,key){const d=ensureDC(L),pr=d.pool.find(x=>x.id===id);if(!pr)return'';d.notes[id]=pr.ch;
  if(key==='sell'){pr.pot=clamp(pr.pot+1,0,14);pr.likes=true;return `${first(pr.name)} leaves fired up about your team.`}
  if(key==='grill')return `You push him hard. He's ${pr.ch==='Diva'||pr.ch==='Risky'?'rattled. Red flag':'calm and sharp. Good sign'}.`;
  return `He breaks down his film like a pro. ${pr.ch==='Film junkie'?'Rare football IQ.':'Solid.'}`}
/* Once drafted, the hidden character shows up in development. */
function afterDraft(L){const d=L.dc;if(!d||!d.map)return;Object.values(L.players).forEach(p=>{if(p.dpid&&p.ch&&!p.chDone){p.chDone=true;p.pot=clamp((p.pot||0)+(CHAR_POT[p.ch]||0),-6,14)}})}

/* =================== earnings shop =================== */
const SHOP={
  Houses:[['apt','Studio apartment',250000,'Small, but it\'s yours.'],['apt1','One-bedroom apartment',400000,'A real kitchen and a door that locks.'],['apt2','Two-bedroom apartment',600000,'Room for a guest and a gaming room.'],['loft','Downtown loft',1.1e6,'Brick walls, big windows, city views.'],['luxapt','Luxury high-rise apartment',3e6,'A doorman, a gym and a rooftop pool.'],['condo','Starter condo',450000,'Two bedrooms and a balcony.'],['town','Townhouse',900000,'Three floors, a garage, close to the facility.'],['family','Family house',1.4e+06,'Big backyard. Room for everybody.'],['sub','Suburban estate',3.5e+06,'Five bedrooms, a pool and a home gym.'],['beach','Beach house',7.5e+06,'Wake up to the ocean.'],['ranch','Mountain ranch',1.2e+07,'200 acres, horses and a lake.'],['pent','Downtown penthouse',2.5e+07,'The whole top floor.'],['cabin','Cabin in the woods',450e3,'A wood stove and no cell service.'],['farm','Farmhouse',1.2e6,'Forty acres and a red barn.'],['ski','Ski cabin',2.8e6,'Ski in, ski out.'],['villa','Seaside villa',6e6,'White walls, blue water.'],['chalet','Mountain chalet',9e6,'A hot tub with a view of the peaks.'],['lake','Lake house',4.5e+06,'A dock, a boathouse and quiet mornings.'],['mega','Mega mansion',4.5e+07,'Twelve bedrooms, a movie theater and a bowling alley.'],['castle','European castle',8.5e+07,'Towers, a moat and 40 rooms.']],
  Cars:[['bike','Bicycle',350,'Gets you anywhere in town.'],['scooter','Moped',3500,'Beats walking.'],['compact','Compact hatchback',24e3,'Easy to park. Great on gas.'],['minivan','Minivan',45e3,'Seven seats and sliding doors.'],['used','Used sedan',18000,'Gets you to practice.'],['truck','Pickup truck',75000,'Lifted, loud, loaded.'],['muscle','Muscle car',85000,'V8. Burns rubber.'],['offroad','Off-road 4x4',95e3,'Lift kit and mud tires.'],['van','Custom camper van',120e3,'A bed, a kitchen and a TV in the back.'],['suv','Luxury SUV',130000,'Heated everything.'],['ev_pod','Volt Pilot Pod (self-driving electric)',42000,'Small, quiet and it drives itself. Tap 🤖 Autopilot.'],['ev_sedan','Volt Pilot Sedan (self-driving electric)',68000,'Glass roof, 400-mile range, full self-driving.'],['ev_cross','Volt Pilot Crossover (self-driving electric)',79000,'Room for the family. Drives itself anywhere.'],['ev_suv','Volt Pilot Grand SUV (self-driving electric)',115000,'Three rows, massage seats, chauffeur mode.'],['ev','Electric sports sedan',160000,'Zero to sixty in two seconds.'],['classic','Classic convertible',150000,'Restored, top down, Sunday drives.'],['limo','Stretch limo',250000,'Room for the whole team.'],['gt','Grand tourer',220e3,'Fast and comfortable across the country.'],['lowrider','Custom lowrider',160e3,'Hydraulics. It bounces.'],['monster','Monster truck',300e3,'Six-foot tires. Crushes cars.'],['sport','Exotic sports car',350000,'Butterfly doors.'],['tank','Armored SUV',550000,'Bulletproof glass. Overkill.'],['super','Supercar',1.2e+06,'Hand-built. 200 mph.'],['vintage','Vintage race car',2.5e6,'1 of 99. Won the big race in 1967.'],['hyper','Hypercar',4e+06,'One of 99 ever made.']].concat(PF.NEWCAR_LIST||[]).sort((a,b)=>a[2]-b[2]),
  Watches:[['plastic','Plastic sports watch',25,'Tells time. Mostly.'],['digi','Digital sports watch',300,'Waterproof. Has a stopwatch.'],['field','Field watch',600,'Tough and simple.'],['smart','Smartwatch',900,'Tracks your sleep.'],['dive','Dive watch',9000,'Good to 300 meters.'],['chrono','Racing chronograph',15000,'Three dials and a tachymeter.'],['steel','Steel luxury sport watch',25000,'The classic.'],['gold','Solid gold watch',75000,'18-karat gold.'],['skel','Skeleton watch',150000,'See every gear move.'],['iced','Diamond-covered watch',300000,'Every inch iced out.'],['comp','Grand complication',900000,'Perpetual calendar and a minute repeater.'],['one','One-of-one masterpiece',4e+06,'Nobody else has one.']],
  Jewelry:[['band','Rubber wristband',10,'Your number on it.'],['silver','Silver chain',250,'Simple and clean.'],['chain','Gold chain',8000,'Simple and clean.'],['studs','Diamond earrings',20000,'A carat each.'],['brace','Tennis bracelet',40000,'A full row of diamonds.'],['ring','Championship-style ring',30000,'Custom engraved.'],['iced','Iced-out chain',150000,'With a custom pendant.'],['grill','Diamond grill',60000,'Top and bottom.'],['champ','Custom title ring',200000,'Bigger than the real one.'],['pend','Custom jersey-number pendant',350000,'Your number in diamonds.'],['crown','Jeweled crown',2e+06,'For the king of the league.']],
  Clothes:[['tee','Plain tee',10,'Clean and simple.'],['hoodie','Team hoodie',60,'Comfy, warm, repping the squad.'],['polo','Coach polo and khakis',90,'The sideline classic.'],['denim','Denim jacket',120,'Goes with everything.'],['sundress','Sundress',120,'Light and breezy.'],['jersey','Game-day jersey',130,'Authentic stitching.'],['track','Tracksuit',150,'Warm-ups, matching set.'],['kurta','Kurta',150,'Soft cotton, embroidered collar.'],['thobe','Thobe',200,'Crisp white, ankle length.'],['varsity','Varsity jacket',250,'Letter on the chest.'],['suit','Business suit',800,'Navy, with a tie.'],['leather','Leather jacket',900,'Black, broken in.'],['cashmere','Cashmere sweater',1200,'So soft.'],['dress','Cocktail dress',1500,'For the big night.'],['puffer','Designer puffer coat',2500,'Warm and loud.'],['tux','Tuxedo',3000,'Black tie events.'],['bespoke','Bespoke suit',8000,'Hand-tailored in Italy.'],['drip','Designer streetwear fit',15000,'Head-to-toe drip.'],['gown','Designer gown',25000,'Red carpet ready.'],['fur','Full-length fur coat',40000,'You will be noticed.'],['couture','Haute couture outfit',120000,'One of a kind, from Paris.']],
  Toys:[['ball','Real leather football',60,'For backyard catch.'],['console','Video game console',500,'Couch co-op with the team.'],['game','Gaming setup',6000,'Three screens and a racing seat.'],['arcade','Arcade cabinet',10000,'Every classic game in one box.'],['quad','ATV',18000,'Mud season.'],['jet','Jet ski',22000,'Summer fun.'],['pool','Backyard pool',120000,'With a diving board.'],['golf','Country club membership',250000,'Tee times with the boys.'],['theater','Home theater',200000,'Twelve recliners and a popcorn machine.'],['boat','Speedboat',500000,'Lake days.'],['rv','Luxury RV',900000,'A house on wheels.'],['yacht','Yacht',2.5e+07,'Crew included.'],['plane','Private jet share',2.8e6,'Fly anywhere, anytime.'],['sub','Personal submarine',6e+06,'Two seats, 1,000 feet down.'],['island','Private island',5e+07,'Your own island.']],
  Planes:[['c172','Cessna 172 Skyhawk',430e3,'Four seats, one propeller. The classic first plane. About 140 mph.'],['pc12','Pilatus PC-12',5.5e6,'Turboprop that lands on short runways. Nine seats, 330 mph.'],['phenom','Embraer Phenom 300',10.5e6,'Light jet, seats 8. Coast to coast with one fuel stop.'],['cj4','Cessna Citation CJ4',11e6,'Light jet, seats 9. Quick hops between cities.'],['chall','Bombardier Challenger 350',27e6,'Super-midsize jet. Coast to coast nonstop.'],['g650','Gulfstream G650',65e6,'The athlete\'s jet. 13 seats, flies 8,000 miles nonstop.'],['global','Bombardier Global 7500',75e6,'Four cabins and a real bed. Flies almost anywhere nonstop.'],['g700','Gulfstream G700',78e6,'The biggest Gulfstream. 19 seats, the longest cabin in its class.'],['b737','Boeing 737 business jet',100e6,'An airliner turned flying office. Bring the whole team.'],['a320','Airbus A320neo business jet',110e6,'Wide cabin, bedroom and conference room.'],['b787','Boeing 787-9 Dreamliner',290e6,'Long-haul widebody. Big windows, quiet cabin.'],['a350','Airbus A350-900',317e6,'Long-haul widebody with the longest range here.'],['b777','Boeing 777-300ER',375e6,'Twin-engine giant. The team and every fan club fit.'],['a380','Airbus A380',445e6,'The double-decker. The biggest passenger plane ever built.'],['skypalace','Imagine Sky Palace (triple-decker)',1.2e9,'The best of the best. Three full decks with a master suite, a gym, a lounge and a dining room. Unlimited range: fly anywhere on Earth nonstop.'],['h_r44','Robinson R44 Raven II helicopter',505e3,'Four-seat private helicopter. About 130 mph with a range of about 350 miles.'],['h_407','Bell 407 news and tour helicopter',3.9e6,'The one you see over traffic and on city tours. 150 mph, about 390 miles of range.'],['h_h135','Airbus H135 air ambulance helicopter',6.5e6,'Twin-engine medical and police helicopter that lands on hospital roofs. About 395 miles of range.'],['h_aw139','Leonardo AW139 corporate helicopter',16e6,'Quiet VIP cabin for 8 executives. 190 mph, about 780 miles of range.'],['h_uh60','Sikorsky UH-60 Black Hawk military helicopter',21e6,'The legendary military utility helicopter. Fast and tough, about 365 miles of range.'],['h_ch47','Boeing CH-47 Chinook military helicopter',38e6,'Twin-rotor heavy lifter. Carries the whole team and the gear, about 460 miles of range.']],
  Military:[['mil_apc','Armored personnel carrier',1.6e6,'Eight wheels, armor plating and a roof gun. Drive it in first person.'],['mil_tank','Main battle tank',9e6,'70 tons, a 120 mm cannon. Drive it in first person and fire the main gun.'],['mil_heli','Attack helicopter',38e6,'Rockets and a chin gun. Fly it in first person.'],['mil_jet','Fighter jet',95e6,'Supersonic, with air-to-ground missiles. Fly it in first person.'],['mil_ship','Destroyer (warship)',1.9e9,'A guided-missile destroyer. Makes your country much stronger in a war.'],['mil_carrier','Aircraft carrier',13e9,'A floating airbase. The biggest boost to your war power.']],
  Boats:[['jetski','Jet ski',12e3,'Zip around the lake or the bay.'],['bass','Bass fishing boat',45e3,'Low and quiet, with two fishing seats.'],['speed','Speedboat',180e3,'Fast and loud. Pull a tube behind it.'],['sail','Sailboat',350e3,'A 36-foot sloop. Slow but beautiful.'],['cat','Catamaran',1.2e6,'Two hulls, a big deck and a party crowd.'],['yacht','Motor yacht',8e6,'80 feet, 4 cabins and a crew.'],['super','Superyacht',150e6,'300 feet. A helipad, a pool and a movie theater.']],
  Travel:[['firstc','First class for the season',60000,'Lie-flat seats on every flight.'],['bus','Custom tour bus',1.2e+06,'Bunks, a kitchen and a big TV.'],['heli','Helicopter',3.5e6,'Skip the traffic. As a player you never rest badly before an away game.'],['pjet','Private jet',40e6,'Fly yourself to every road game. As a player: always well rested, +1 overall in away games.']],
  Family:[['pizza','Pizza night for the family',120,'Extra cheese for everybody.'],['flowers','Flowers for Mom',75,'Just because.'],['dinner','Dinner for the family',1500,'Everybody\'s favorite spot.'],['vac','Family vacation',40000,'A week at the beach for everyone.'],['grandma','Grandma\'s dream trip',50000,'She finally sees Italy.'],['momcar','New car for Mom',80000,'She cried.'],['dadtruck','New truck for Dad',85000,'He won\'t stop washing it.'],['bills','Pay off the family bills',120e3,'No more stress at home.'],['momhouse','Buy Mom a house',1.2e+06,'The best gift there is.'],['fund','College fund for the kids in the family',400000,'Every cousin goes to college.'],['scholar','Hometown scholarship',500e3,'Four years of college for a kid from your town every year.'],['found','Start a charity foundation',2.5e+06,'Youth football camps in your hometown.'],['field','New field for your old school',5e+06,'Turf, lights and a scoreboard with your name on it.']],
  Pets:[['goldfish','Goldfish',30,'Low maintenance.'],['hamster','Hamster',60,'Runs all night.'],['puppy','Puppy',3000,'Best friend for life.'],['cat','Cat',1500,'Rules the house.'],['parrot','Talking parrot',6000,'Already knows the fight song.'],['aqua','Giant aquarium',60000,'A wall of fish.'],['horse','Racehorse',750000,'Fast. Expensive to feed.']],
  Sneakers:[['generic','Generic sneakers',80,'They do the job.'],['slides','Shower slides',25,'Locker room essential.'],['kicks','Limited-run sneakers',1200,'Only 5,000 pairs made.'],['retro','Vintage game-worn sneakers',60000,'From a legend\'s rookie year.'],['vault','Sneaker vault',150000,'A climate-controlled room for 300 pairs.']],
  RealEstate:[['duplex','Duplex',600e3,'Two units. Rent about $40K a year.'],['condo1','Luxury condo unit',1.5e6,'Downtown, high floor. Rent about $95K a year.'],['apt8','8-unit apartment building',2.5e6,'Steady tenants. Rent about $175K a year.'],['retail','Strip mall',6e6,'A pizza place, a nail salon and a gym. Rent about $420K a year.'],['condofl','Full floor of a luxury condo tower',9e6,'Six condos. Rent about $600K a year.'],['complex','120-unit apartment complex',30e6,'Pools, a gym and a waitlist. Rent about $2.1M a year.'],['tower','Luxury high-rise',150e6,'Forty floors on the waterfront. Rent about $9.5M a year.']],
  Kids:[['toyset','Toy set',150,'Blocks, trucks and a stuffed bear.'],['party','Birthday party',3000,'Bounce house and a cake shaped like a football.'],['bike_k','Kids bike',250,'With training wheels.'],['console_k','Video game console',500,'They will never come out of their room.'],['camp','Football camp',1500,'A week with real coaches.'],['phone','First phone',800,'Text them goodnight.'],['tree','Treehouse',25e3,'Rope ladder included.'],['tutor','Private tutor for a year',12e3,'Straight A\'s.'],['firstcar','First car',30e3,'For their 16th birthday.'],['college','College fund',250e3,'Four years, paid for.']],
  Commercial:[['parking','Parking garage',4e6,'800 spaces downtown. Rent about $320K a year.'],['storage','Self-storage facility',6e6,'Rent about $480K a year.'],['grocery','Build a grocery store',12e6,'Leased to a regional chain. Rent about $900K a year.'],['medical','Medical office building',18e6,'Doctors sign long leases. Rent about $1.3M a year.'],['warehouse','Distribution warehouse',25e6,'Trucks in and out all day. Rent about $1.9M a year.'],['office','Office tower',60e6,'Twenty floors of tenants. Rent about $4.2M a year.'],['hotel','Hotel',80e6,'300 rooms near the airport. About $6.4M a year.'],['mall','Shopping center',120e6,'Anchor stores and a food court. Rent about $8.5M a year.'],['datacenter','Data center',200e6,'Servers for the cloud. Rent about $15M a year.'],['minorstad','Build a minor-league stadium',250e6,'Leased to a minor-league team and concerts. About $16M a year.']],
  Clubs:[['muni','Public course season pass',2000,'Tee times on the city course.'],['local','Local country club',25000,'A pool, a grill and a decent course.'],['private','Private golf club',150000,'No waiting. Caddies on call.'],['exclusive','Exclusive country club',500000,'A waitlist and a dress code.'],['elite','Elite members-only club',2.5e6,'Members are owners, CEOs and champions. Net worth $25M+.'],['ultra','Invitation-only club',15e6,'Twelve members in the world. Net worth $250M+.']],
  Horses:(PF.W?PF.W.HORSES.map(h=>[h[0],h[1],h[2],h[3]]):[]),
  Collectibles:[['seat','Original stadium seat',25e3,'1 of 500. From the old stadium.'],['card10','Gold rookie card',180e3,'1 of 10. Graded perfect.'],['helmet','Vintage leather helmet',350e3,'1 of 99 ever made.'],['jersey','Game-worn title game jersey',900e3,'1 of 50. Grass stains included.'],['trophy','Championship trophy replica',2.5e6,'1 of 25, cast in silver.'],['cleats','Record-breaking cleats',4e6,'1 of 2. The pair from the longest kick ever.'],['card1','Black diamond rookie card',12e6,'1 of 1. The rarest card there is.'],['ball1','Perfect-season game ball',20e6,'1 of 1. Signed by the whole team.'],['first','The first paper football',50e6,'1 of 1. Folded in 1952. Where it all started.']],
  Art:[['poster','Team poster',25,'For your bedroom wall.'],['framed','Framed jersey photo',300,'Your best game, on the wall.'],['print','Signed sports print',5000,'Framed in your den.'],['mural','Hometown mural',80000,'Painted on the side of the rec center.'],['statue','Bronze statue of yourself',250000,'Mid-flick, for the front lawn.'],['sculpt','Modern sculpture',1.5e+06,'Nobody knows what it is. Everyone loves it.'],['paint','Famous painting',2e+07,'It used to hang in a museum.']]};
/* things from the past (sold only in their years) */
try{const X=PF.ERA&&PF.ERA.EXTRA;if(X)for(const [cat,list] of Object.entries(X)){const S=SHOP[cat]=SHOP[cat]||[];list.forEach(it=>{if(!S.some(x=>x[0]===it[0]))S.push(it)});S.sort((a,b)=>a[2]-b[2])}}catch(e){}
/* Renting: one place at a time, paid every week of the season (the price is for a whole season). Miss a week's rent
   and you're out. Prices are a season's rent: roughly a year of real rent for the place. */
const RENT=[['share','Shared apartment with roommates',12e3,'Cheap. Somebody always eats your food.'],['studio','Studio apartment',22e3,'One room, all yours.'],['one','One-bedroom near the facility',36e3,'Walk to practice.'],['two','Two-bedroom with a view',60e3,'Skyline from the couch.'],['loft','Luxury loft',120e3,'Concierge and a private gym.'],['pent','High-rise penthouse',400e3,'The whole top floor, month to month.'],['mansion','Rented mansion',900e3,'All the space, none of the commitment.']];
const rentOf=k=>{const r=RENT.find(x=>x[0]===k);return r?{k:r[0],n:r[1],price:r[2],d:r[3]}:null};
function rentIt(L,b,k,who){const r=rentOf(k);if(!r)return{ok:false,msg:'Not found.'};const wk=r.price/Math.max(1,(L.schedule||[]).length||8);if(b.cash<wk)return{ok:false,msg:`You need ${LG.money(wk)} for the first week's rent.`};
  b.rent={k,price:r.price,since:L.season,paid:0};LG.log(L,[],`${who} rents a place: ${r.n} (${LG.money(r.price)} a season).`);return{ok:true,msg:`You signed a lease: ${r.n}, ${LG.money(r.price)} a season.`}}
function moveOut(L,b){if(!b.rent)return{ok:false,msg:'You\'re not renting.'};const r=rentOf(b.rent.k);b.rent=null;return{ok:true,msg:`You moved out of the ${r?PF.lcName(r.n):'place'}.`}}
/* rental property you own pays rent every week of the season (a yearly rent, minus a little vacancy) */
const RENT_YR={parking:320e3,storage:480e3,grocery:900e3,medical:1.3e6,warehouse:1.9e6,office:4.2e6,hotel:6.4e6,mall:8.5e6,datacenter:15e6,minorstad:16e6,duplex:40e3,condo1:95e3,apt8:175e3,retail:420e3,condofl:600e3,complex:2.1e6,tower:9.5e6};try{if(PF.ERA&&PF.ERA.EXTRA_RENT)Object.assign(RENT_YR,PF.ERA.EXTRA_RENT)}catch(e){}
function realTick(L,b){if(!b||L.phase!=='regular')return;const key=L.season+'_'+L.week;if(b.realWk===key)return;b.realWk=key;let tot=0;const yrs=o=>Math.max(0,L.season-o.season);
  (b.owned||[]).forEach(o=>{if((o.cat!=='RealEstate'&&o.cat!=='Commercial')||!RENT_YR[o.k])return;const w=RENT_YR[o.k]*Math.pow(1.03,yrs(o))*(0.9+Math.random()*0.1)/Math.max(1,L.schedule.length);o.rentIn=(o.rentIn||0)+w;tot+=w});
  if(tot){tot=Math.round(tot);b.cash+=tot;(b.rentIn=b.rentIn||{})[L.season]=((b.rentIn||{})[L.season]||0)+tot}}
function rentTick(L,b){realTick(L,b);if(PF.TAX)PF.TAX.week(L,b);if(!b||!b.rent||L.phase!=='regular')return;const key=L.season+'_'+L.week;if(b.rentWk===key)return;b.rentWk=key;const w=Math.round(b.rent.price/Math.max(1,L.schedule.length));
  if(b.cash<w){const r=rentOf(b.rent.k);b.rent=null;LG.log(L,[],`Evicted: missed the rent on the ${r?PF.lcName(r.n):'place'}.`);return}b.cash-=w;b.rent.paid+=w;(b.rentLog=b.rentLog||{})[L.season]=((b.rentLog||{})[L.season]||0)+w}
/* Rare offers: things you can't buy in the shop. Now and then (about once a season) someone shows up with one,
   picked to be something you could afford. It's a one-time chance: pass, or let the week go by, and it's gone for good.
   Each has its own edition (1 of 1 is the rarest) and borrows a picture from the shop with a rarity badge. */
const RARE=[['r_ring','Lost championship ring','1 of 1',3e6,'Jewelry','champ','Nobody knew where it went for 30 years.'],['r_proto','Prototype hypercar','1 of 1',15e6,'Cars','hyper','The test car. It was never supposed to leave the factory.'],
  ['r_moon','Moon-mission watch','1 of 3',6e6,'Watches','comp','Worn on the way to the moon.'],['r_legend','Signed rookie card of a legend','1 of 5',2e6,'Collectibles','card10','Signed the day he was drafted.'],
  ['r_goldball','Solid gold football','1 of 1',9e6,'Collectibles','ball1','24-karat gold. Heavy enough to hurt.'],['r_helmet','A legend\'s last helmet','1 of 1',4e6,'Collectibles','helmet','From his final game.'],
  ['r_catch','Painting of the greatest catch','1 of 1',30e6,'Art','paint','It hung in a team owner\'s office for 40 years.'],['r_grill','Diamond grill from a music video','1 of 2',400e3,'Jewelry','grill','The other one is in a museum.'],
  ['r_shoes','Sneakers that never came out','1 of 4',250e3,'Sneakers','retro','The sample pairs. The release got canceled.'],['r_arcade','Hand-painted arcade cabinet','1 of 1',120e3,'Toys','arcade','Painted by the artist who made the game.'],
  ['r_book','A Hall of Fame coach\'s playbook','1 of 1',80e3,'Art','print','Every play, drawn by hand.'],['r_jersey','The first jersey ever worn in the league','1 of 1',1.2e6,'Collectibles','jersey','Wool. Itchy. Priceless.'],
  ['r_movie','Convertible from a famous movie','1 of 1',5e6,'Cars','classic','Still has the dent from the chase scene.'],['r_island','Private island with its own stadium','1 of 1',120e6,'Toys','island','Seats 2,000. Your face on the scoreboard.'],
  ['r_coin','League anniversary coin','1 of 100',15e3,'Jewelry','pend','Minted for the 50th season.'],['r_tee','Game-used kicking tee','1 of 1',40e3,'Collectibles','seat','From the game-winner everybody remembers.'],
  ['r_ticket','Ticket stub from the first title game','1 of 3',60e3,'Art','print','Still smells like popcorn.'],['r_yacht','Yacht from a royal family','1 of 1',60e6,'Toys','yacht','Gold trim. A helipad. Two pools.']];
const rareOf=k=>{const r=RARE.find(x=>x[0]===k);return r?{cat:'Rare',k:r[0],n:r[1],ed:r[2],price:r[3],art:[r[4],r[5]],d:r[6]}:null};
function rareTick(L,b){if(!b||L.phase!=='regular')return;const key=L.season+'_'+L.week;if(b.rareWk===key)return;b.rareWk=key;
  if(b.rareOffer&&b.rareOffer.wk!==key){b.rareOffer=null}/* you let it go by: gone for good */
  if(b.rareOffer||Math.random()>0.07)return;const have=new Set((b.owned||[]).map(o=>o.k)),seen=new Set(b.rareSeen||[]);
  const pool=RARE.filter(r=>!have.has(r[0])&&!seen.has(r[0])&&r[3]<=Math.max(20e3,b.cash*1.3));if(!pool.length)return;
  pool.sort((a,c)=>c[3]-a[3]);const r=pool[Math.floor(Math.random()*Math.min(4,pool.length))];
  b.rareOffer={k:r[0],wk:key};(b.rareSeen=b.rareSeen||[]).push(r[0]);LG.pushScene(L,{k:'rare',rk:r[0]})}
function rareBuy(L,b){const o=b.rareOffer,r=o&&rareOf(o.k);if(!r)return{ok:false,msg:'The seller is gone.'};if(b.cash<r.price)return{ok:false,msg:`You need ${LG.money(r.price-b.cash)} more.`};
  b.cash-=r.price;b.owned.push({cat:'Rare',k:r.k,season:L.season,paid:r.price});b.rareOffer=null;LG.log(L,[],`Bought a rare piece: ${r.n} (${r.ed}) for ${LG.money(r.price)}.`);return{ok:true,msg:`It's yours: ${r.n}, ${r.ed}.`}}
/* financing, 0% interest: houses 20% down over 30 seasons, rental real estate 25% down over 30 (lenders count its rent
   as income), commercial property 30% down over 25, cars 10% down over 5. The yearly payments on everything you owe have to stay under half of what you
   make (plus rent). Payments come due at the end of each season like any loan. */
/* real-world terms: homes 30-year mortgages, rental and apartment buildings 30, commercial property 25, cars 5 */
const FIN={Houses:[0.2,30],RealEstate:[0.25,30],Commercial:[0.3,25],Cars:[0.1,5],Planes:[0.2,15],Boats:[0.15,10]};
function financeIt(L,b,cat,k,inc,who,lo){const it0=itemOf(cat,k),F=FIN[cat],it=it0&&{...it0,price:locPrice(it0.price,lo&&lo.loc)};if(!it||!F)return{ok:false,msg:'That can\'t be financed.'};const stx=PF.TAX&&PF.TAX.salesTax?PF.TAX.salesTax(L,cat,it.price,lo&&lo.loc).tax:0,down=Math.round(it.price*F[0])+stx,amt=it.price+stx-down,yrs=F[1],per=Math.ceil(amt/yrs);
  if(b.cash<down)return{ok:false,msg:`You need ${LG.money(down)} for the down payment.`};const rent=(b.owned||[]).filter(o=>o.cat==='RealEstate'||o.cat==='Commercial').reduce((a,o)=>a+(RENT_YR[o.k]||0),0)+(RENT_YR[k]||0)+(PF.W&&PF.W.bizIncome?PF.W.bizIncome(b):0);
  if(perP(b)+per>(inc+rent)*0.5)return{ok:false,msg:`The bank says no: ${LG.money(per)} a year would be too much for what you make. Your loans already use up your borrowing power, so pay one down or buy it in full.`};
  b.cash-=down;if(stx){(b.salesTax=b.salesTax||{})[L.season]=((b.salesTax||{})[L.season]||0)+stx}(b.loans=b.loans||[]).push({amt,left:amt,yrs,per,season:L.season,mort:it.n});b.owned.push({cat,k,season:L.season,paid:it.price,fin:true,...(lo&&lo.loc?{loc:lo.loc}:{})});
  LG.log(L,[],`${who} buys: ${it.n}, ${LG.money(down)} down and ${LG.money(amt)} financed at 0%.`);return{ok:true,msg:`${it.n} is yours. ${LG.money(down)} down; ${LG.money(per)} a year for ${yrs} seasons.`}}
/* ---------- personal loans (college and pro players, coaches and front office at every level) ----------
   0% interest, paid back once a year at the end of each season, over 1-5 years. You can only borrow what you can
   realistically pay back: the yearly payment (on everything you owe) can't be more than half of what you make in a
   season. Miss a payment and you default: everything is repossessed (cash, what you own, investments, your lease),
   your net worth goes to zero, brands drop you, and your reputation takes a hit. */
const owedP=b=>(b.loans||[]).reduce((a,l)=>a+l.left,0)+(b.garnish&&b.garnish.left>0?b.garnish.left:0),perP=b=>(b.loans||[]).reduce((a,l)=>a+Math.min(l.left,l.per),0);
function loanRoomP(inc,b,yrs){return Math.max(0,Math.floor((inc*0.5-perP(b))*yrs/1000)*1000)}
function takeLoanP(L,b,inc,amt,yrs,who){yrs=Math.max(1,Math.min(5,yrs|0));amt=Math.round(amt);const room=loanRoomP(inc,b,yrs);if(amt<=0||amt>room)return{ok:false,msg:room>0?`You can borrow up to ${LG.money(room)} over ${yrs} year${yrs>1?'s':''}.`:'You can\'t take on more debt right now.'};
  (b.loans=b.loans||[]).push({amt,left:amt,yrs,per:Math.ceil(amt/yrs),season:L.season});b.cash+=amt;LG.log(L,[],`${who} takes out a ${LG.money(amt)} loan (0% interest, ${yrs} yearly payment${yrs>1?'s':''}).`);
  return{ok:true,msg:`${LG.money(amt)} is in your account. ${LG.money(Math.ceil(amt/yrs))} is due at the end of each season.`}}
function payLoanP(b,i){const l=(b.loans||[])[i];if(!l)return{ok:false,msg:'Not found.'};if(b.cash<l.left)return{ok:false,msg:`You need ${LG.money(l.left-b.cash)} more.`};b.cash-=l.left;b.loans.splice(i,1);return{ok:true,msg:'Paid off.'}}
/* wipe someone out: everything repossessed */
/* wage garnishment: after a default leaves you still owing, 25% of your pay (the US federal cap) goes to the lender */
function garnishTick(L,b,inc){const g=b&&b.garnish;if(!g||!(g.left>0))return;const key=L.season+'_'+L.week;if(g.wk===key)return;g.wk=key;const n=Math.max(1,(L.schedule||[]).length||10),want=Math.min(g.left,Math.round((inc||0)*0.25/n));const take=Math.min(want,Math.max(0,b.cash));if(take<=0)return;b.cash-=take;g.left-=take;g.paid+=take;if(g.left<=0){b.garnish=null;LG.log(L,[],'Your garnished debt is paid off.')}}
function repossess(b,h){b.cash=0;b.owned=[];b.inv=[];b.rent=null;b.loans=[];b.rareOffer=null;if(h){h.deals=[];h.endOffer=null;if(h.stakes)h.stakes=[]}}
/* end of season: payments; returns 'default' if he couldn't pay */
function loanTickP(L,b,h,who,onRep){if(!b||!(b.loans||[]).length||b.loanTick===L.season)return null;b.loanTick=L.season;const due=perP(b);
  if(b.cash>=due){b.loans.forEach(l=>{l.left-=Math.min(l.left,l.per)});b.loans=b.loans.filter(l=>l.left>0);b.cash-=due;return 'paid'}
  /* short: you get until the next season starts to raise the money (sell things, take your pay) */
  b.loanDue={amt:due,season:L.season};LG.pushScene(L,{k:'due',amt:due,short:due-b.cash});return 'due'}
function payDue(L,b){const d=b.loanDue;if(!d)return{ok:false,msg:'Nothing is due.'};if(b.cash<d.amt)return{ok:false,msg:`You need ${LG.money(d.amt-b.cash)} more. Sell something.`};
  b.cash-=d.amt;(b.loans||[]).forEach(l=>{l.left-=Math.min(l.left,l.per)});b.loans=(b.loans||[]).filter(l=>l.left>0);b.loanDue=null;return{ok:true,msg:'Payment made. You\'re in good standing.'}}
/* weekly: pay the overdue amount as soon as you can; once the new season is under way and it's still unpaid, default */
function dueCheck(L,b,h,who,onRep){const d=b&&b.loanDue;if(!d)return;if(b.cash>=d.amt){payDue(L,b);LG.log(L,[],`${who} catches up on a loan payment.`);return}
  if(L.phase==='regular'&&L.season>d.season){const owed=owedP(b),got=Math.max(0,b.cash)+(b.owned||[]).reduce((a,o)=>a+valueOf(L,o)*(RESALE[o.cat]??0.5),0),left=Math.round(owed-got);repossess(b,h);if(left>0){b.garnish={left,since:L.season,paid:0};LG.log(L,[],`${who} still owes ${LG.money(left)}. A quarter of every paycheck will be garnished until it's paid.`)}b.loanDue=null;if(onRep)onRep();if(PF.F)PF.F.bump(L,'partner',-20);LG.log(L,[],`${who} defaults on ${LG.money(owed)} in loans. Everything is repossessed.`);LG.pushScene(L,{k:'repo',owed})}}
/* buying in-game cash: packs */
const CASH_PACKS=[['c1',0.99,5e6],['c5',4.99,40e6],['c10',9.99,100e6],['c20',19.99,250e6],['c50',49.99,750e6]];
const RESALE={Kids:0,Horses:0.7,Rare:0.95,Collectibles:0.95,Rent:0,Travel:0.6,Houses:0.92,Cars:0.55,Watches:0.75,Jewelry:0.5,Toys:0.5,Family:0,Pets:0.3,Sneakers:0.7,Art:0.9};
/* What something is worth now. Homes, land, art, collectibles, fine watches and classic cars gain value; regular
   cars, toys, gadgets and travel lose it fast. Everything loses a slice the moment you buy it (fees and the drive off
   the lot), so a quick flip loses money. Racehorses are worth more the more they win. Gifts to family can't be sold. */
const UP={Commercial:0.035,RealEstate:0.04,Houses:0.045,Art:0.06,Collectibles:0.08,Rare:0.09,Jewelry:0.015},DOWN={Cars:0.15,Toys:0.12,Travel:0.10,Pets:0.25,Sneakers:0.30};
const KEY_RATE={classic:0.06,vintage:0.07,hyper:0.04,island:0.05,ranch:0.05,castle:0.04,retro:0.07,vault:0.03,steel:0.03,gold:0.04,iced:0.02,comp:0.05,one:0.06,skel:0.03,chrono:0.02,yacht:-0.07,plane:-0.06,firstc:-1,golf:-1};
const CLUB_REQ={elite:25e6,ultra:250e6};
function valueOf(L,o){if(!o||o.cat==='Family'||o.cat==='Rent'||o.cat==='Clubs'||o.cat==='Kids')return 0;const yrs=Math.max(0,((L&&L.season)||o.season)-o.season),k=o.k;
  if(o.cat==='Horses'){const H=PF.W&&PF.W.HORSES.find(x=>x[0]===k),racer=H&&H[4];return Math.round(o.paid*0.85*Math.pow(racer?0.9:0.96,yrs)*(1+(o.wins||0)*0.15)+(o.earn||0)*0.5)}
  let r=KEY_RATE[k];if(r==null)r=UP[o.cat]!=null?UP[o.cat]:-(DOWN[o.cat]??0.1);if(o.cat==='Watches'&&KEY_RATE[k]==null)r=o.paid>=10000?0.02:-0.2;
  if(r===-1)return 0;/* memberships and season passes: used up */
  const start=r>0?(o.cat==='Houses'?0.92:0.95):0.85,floor=r>0?0.5:0.1;return Math.round(o.paid*Math.max(floor,start*Math.pow(1+r,yrs)))}
const isUp=o=>valueOf(null,{...o,season:0})<valueOf({season:10},{...o,season:0});
/* Where it is changes what it costs: richer countries cost more, big cities more, famous pricey places a lot more.
   Used for homes, rental and commercial property, and buildings you pay for (a house of worship, say). */
const PREM={'New York':2.6,'Los Angeles':2.2,'San Francisco':2.4,'Miami':1.9,'Boston':1.8,'Seattle':1.7,'Washington':1.7,'Chicago':1.4,'Las Vegas':1.2,'Aspen':3.2,'Malibu':3.4,'Jackson Hole':2.8,'Park City':2,Napa:1.8,"Martha's Vineyard":2.4,'Key West':1.6,Scottsdale:1.4,Melville:1.3,Houston:1.1,Phoenix:1.1,Philadelphia:1.3,Dallas:1.2,Atlanta:1.3,Courchevel:3,'Saint-Tropez':2.8,'Lake Como':2.4,Amalfi:2.2,'The Hamptons':3,'Lake Tahoe':2,'Honolulu':2,'Nashville':1.3,'Denver':1.4,
  London:2.3,Paris:2.1,Monaco:4,'Monte Carlo':4,Tokyo:1.7,Dubai:1.8,Geneva:2.2,'Zürich':2.2,Zurich:2.2,Singapore:2,Sydney:1.7,Vancouver:1.8,Amsterdam:1.7,Rome:1.5,Milan:1.6,Barcelona:1.5,Madrid:1.4,Munich:1.6,Stockholm:1.5,Copenhagen:1.6,Oslo:1.6,Seoul:1.6,Toronto:1.6,Melbourne:1.5,Auckland:1.4,'Hong Kong':2.2,'St. Moritz':3,Zermatt:2.6};
const US_EXTRA=['New York','Los Angeles','Miami','San Francisco','Boston','Chicago','Seattle','Washington','Las Vegas','Denver','Nashville','Aspen','Malibu','The Hamptons','Lake Tahoe','Honolulu'];
const US_BIG=[['New York',8300000,-74.0,40.71],['Los Angeles',3900000,-118.24,34.05],['Chicago',2700000,-87.63,41.88],['Houston',2300000,-95.37,29.76],['Phoenix',1600000,-112.07,33.45],['Philadelphia',1580000,-75.16,39.95],['Dallas',1300000,-96.8,32.78],['Miami',450000,-80.19,25.76],['San Francisco',810000,-122.42,37.77],['Boston',650000,-71.06,42.36],['Seattle',740000,-122.33,47.61],['Washington',690000,-77.04,38.91],['Atlanta',500000,-84.39,33.75],['Denver',710000,-104.99,39.74],['Las Vegas',650000,-115.14,36.17],['Nashville',690000,-86.78,36.16],['Aspen',7000,-106.82,39.19],['Malibu',10000,-118.78,34.03],['The Hamptons',25000,-72.19,40.96],['Lake Tahoe',22000,-120.04,39.1],['Jackson Hole',10000,-110.76,43.48],['Park City',8500,-111.5,40.65],['Napa',79000,-122.29,38.3],['Martha\'s Vineyard',17000,-70.6,41.39],['Key West',26000,-81.78,24.56],['Scottsdale',240000,-111.93,33.49],['Melville',19000,-73.42,40.79]];
const EXTRA={US:US_BIG,CH:[['St. Moritz',5000,9.84,46.5],['Zermatt',5800,7.75,46.02]],FR:[['Courchevel',2000,6.63,45.41],['Saint-Tropez',4000,6.64,43.27]],IT:[['Lake Como',84000,9.08,45.81],['Amalfi',5000,14.6,40.63]],MC:[]};
function extraCity(cc,name){return(EXTRA[cc]||[]).find(x=>x[0]===name)||null}
/* every town in a US state, biggest first (from the Census town lists) */
const _stC={};function stateCities(st){if(_stC[st])return _stC[st];const out=new Map();((PF.COUNTIES||{})[st]||[]).forEach(c=>{(PF.townsGeo?PF.townsGeo(st,c):[]).forEach(x=>{if(!x.town||/ CDP$|County|Township|Twp/.test(x.town))return;const o=out.get(x.town);if(!o||o.pop<x.pop)out.set(x.town,{n:x.town,pop:x.pop||0})})});
  return _stC[st]=[...out.values()].sort((a,b)=>b.pop-a.pop)}
const STATE_N='AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC Washington D.C.|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|').map(x=>[x.slice(0,2),x.slice(3)]);
function locCities(cc,st){if(cc==='US'&&st)return [...new Set(stateCities(st).map(x=>x.n))].sort((a,b)=>a.localeCompare(b));if(cc!=='US'&&st&&PF.GEO&&PF.GEO.worldTowns){const l=PF.GEO.worldTowns(cc,st,150);if(l.length)return l}const ex=(EXTRA[cc]||[]).map(x=>x[0]);const C=PF.INDY&&PF.INDY.country(cc);const base=C?C.c.map(x=>x[0]):[];return ex.concat(base.filter(x=>!ex.includes(x)))}
function locMult(cc,city,st){const C=PF.INDY&&PF.INDY.country(cc);if(!C)return 1;if(PREM[city])return PREM[city];if(cc==='US'&&st){const x=stateCities(st).find(y=>y.n===city),pop=x?x.pop:0,ex=extraCity('US',city);return ex?1.5:pop>1e6?1.6:pop>5e5?1.35:pop>2e5?1.15:pop>5e4?1:pop>1e4?0.9:0.8}const i=C.c.findIndex(x=>x[0]===city),r=i<0?(extraCity(cc,city)?1.3:1):i===0?1.7:i<3?1.4:i<10?1.15:1;return Math.round((C.cc==='US'?1:C.hi?0.95:0.4)*r*100)/100}
function locPrice(price,loc){return loc?Math.round(price*locMult(loc.cc,loc.city,loc.cc==='US'?loc.st:'')/1000)*1000||price:price}
const LOCCATS=['Houses','RealEstate','Commercial'];
function itemOf(cat,k){if(cat==='Rare'){const r=rareOf(k);return r?{cat,k,n:`${r.n} (${r.ed})`,price:r.price,d:r.d}:null}const it=(SHOP[cat]||[]).find(x=>x[0]===k);return it?{cat,k:it[0],n:it[1],price:it[2],d:it[3]}:null}
function buy(L,cat,k,o){const c=L.career;ensureCareer(L);const it0=itemOf(cat,k);if(!it0)return{ok:false,msg:'Not found.'};const it={...it0,price:locPrice(it0.price,o&&o.loc)},st=PF.TAX&&PF.TAX.salesTax?PF.TAX.salesTax(L,cat,it.price,o&&o.loc):{tax:0},tot=it.price+st.tax;if(c.bank.cash<tot)return{ok:false,msg:`You need ${LG.money(tot-c.bank.cash)} more${st.tax?' (with tax)':''}.`};
  c.bank.cash-=tot;if(st.tax){(c.bank.salesTax=c.bank.salesTax||{})[L.season]=((c.bank.salesTax||{})[L.season]||0)+st.tax}c.bank.owned.push({cat,k,season:L.season,paid:it.price,...(o&&o.loc?{loc:o.loc}:{})});LG.log(L,[c.pid],`${c.name} bought: ${it.n} (${LG.money(it.price)}).`);return{ok:true,msg:`You bought: ${it.n}!`}}
function sell(L,i){const c=L.career;ensureCareer(L);const o=c.bank.owned[i];if(!o)return{ok:false,msg:'Not found.'};const v=valueOf(L,o);if(!v)return{ok:false,msg:'That one was a gift. It can\'t be sold.'};
  c.bank.owned.splice(i,1);c.bank.cash+=v;const it=itemOf(o.cat,o.k);return{ok:true,msg:`Sold ${it?it.n:'it'} for ${LG.money(v)}.`}}
function netWorth(L){const c=L.career;if(!c||!c.bank)return 0;return -owedP(c.bank)+c.bank.cash+(PF.W?PF.W.bizNet(L,c.bank)+PF.W.peVal(c.bank):0)+(PF.W?PF.W.stockVal(L,c.bank):0)+(c.bank.inv||[]).reduce((a,x)=>a+Math.round(x.pct*x.val),0)+c.bank.owned.reduce((a,o)=>a+valueOf(L,o),0)}

PF.R={stateCities,STATE_N,garnishTick,extraCity,PREM,locCities,locMult,locPrice,LOCCATS,FIN,financeIt,RENT_YR,realTick,CLUB_REQ,payDue,dueCheck,valueOf,isUp,owedP,perP,loanRoomP,takeLoanP,payLoanP,repossess,loanTickP,RARE,rareOf,rareTick,rareBuy,CASH_PACKS,RENT,rentOf,rentIt,moveOut,rentTick,coachRep,repTxt,wouldStart,careerPortal,openPortal,setPortalBid,pullPortal,resolvePortal,portalSpent,WHY,SIDES,POSLAB,coachOf,styleTxt,postProg,setSpec,sendSeniors,prestigeSeason,prestLabel,REGIONS,REG,regionOf,WANTS,CHARS,STOCK,SHOP,RESALE,stars,starsOf,est,humanTeams,myTid,rcOn,dcOn,ensureCareer,careerSeasonEnd,week,applyFx,stockChoice,offerZ,decorateOffers,collegeVisit,
  CAREER_ROUNDS,projAdj,predraft,teamVisit,combine,reproject,draftTeam,coachGoal,preProg,ensureRC,nilBudget,spentBy,openings,VIS_MAX,setBid,pullOffer,canVisit,startVisit,visitPitch,
  scoutRegion,scoutOne,signingDay,addSigned,ensureDC,DVIS_MAX,draftRounds,draftPool,prOf,aiPick,boardAdd,boardMove,boardDel,canDVisit,dVisit,dVisitChoice,afterDraft,itemOf,buy,sell,netWorth,teamRecord,stOfTeam};
})();
