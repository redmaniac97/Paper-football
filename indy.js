/* Paper Football: independent leagues, at home and around the world.
   - Spring League (United States): the independent spring league, in big US cities that don't have a pro team,
     played March to June.
   - International leagues: pick any country (every UN member plus Palestine and Vatican City; no Israel). Teams are
     the country's biggest cities (from PF.INTL), played in the summer by default.
   They play like a pro league (contracts, free agency, trades) but on a much smaller budget: the salary cap is a
   few million, and team values are tens of millions, not billions. The owner's-box money game stays with the big
   pro league; here you can buy ownership stakes as an investor (see invest below).
   Investing: from your Earnings page in a career, buy part of any independent team in any country. Teams are worth
   what their market and their country's football money can support. Stakes grow (or dip) a little each season and
   pay a yearly dividend. Sell any time after one full season. */
(function(){
const PF=window.PF=window.PF||{};
const NICKS=['Lions','Falcons','Thunder','Storm','Titans','Wolves','Sharks','Hawks','Bulls','Comets','Rhinos','Cobras','Eagles','Kings','Knights','Pirates','Raptors','Stallions','Vipers','Warriors','Rockets','Blaze','Monarchs','Phantoms','Tornadoes','Mustangs','Panthers','Jaguars','Cyclones','Gladiators','Sentinels','Owls','Bison','Orcas','Spartans','Dragons','Lynx','Hurricanes','Rams','Ospreys','Coyotes','Riptide','Defenders','Renegades','Generals','Mariners','Express','Miners','Navigators','Volcanoes'];
const PAL=[['#0f766e','#111827'],['#b91c1c','#fef3c7'],['#1d4ed8','#f59e0b'],['#166534','#e5e7eb'],['#7c3aed','#facc15'],['#ea580c','#1f2937'],['#0e7490','#fde047'],['#9d174d','#e5e7eb'],['#ca8a04','#27272a'],['#475569','#f97316'],['#be123c','#1f2937'],['#0369a1','#e11d48'],['#4d7c0f','#fef3c7'],['#854d0e','#fde68a'],['#6b21a8','#a3e635'],['#111827','#ef4444']];
const hs=s=>{let h=11;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const DIRS=['North','South','East','West','Central','Harbor','Valley','Old Town'];
const list=()=>(PF.INTL&&PF.INTL.countries||[]).slice().sort((a,b)=>a.name.localeCompare(b.name));
const country=cc=>(PF.INTL&&PF.INTL.countries||[]).find(c=>c.cc===cc)||null;
const leagueName=c=>c.cc==='US'?'Spring Football League':`${c.name} Football League`;
const capFor=c=>c.cc==='US'?6e6:c.hi?3.5e6:1.2e6;
const whenFor=c=>c.cc==='US'?'spring':'summer';
/* the teams in a country's league: its biggest cities (when a country has fewer cities than teams, the big city
   gets a second or third team: North, South...) */
function teamsFor(cc,n){const c=country(cc);if(!c)return[];const cs=c.c.length?c.c:[[c.name,100000,0,0]],used=new Set(),out=[];
  for(let i=0;i<n;i++){let city,pop;if(i<cs.length){city=cs[i][0];pop=cs[i][1]}else{const b=cs[i%cs.length];city=`${b[0]} ${DIRS[Math.floor(i/cs.length)-1]||DIRS[i%DIRS.length]}`;pop=Math.round(b[1]/2)}
    while(out.some(o=>o.city===city))city+=' '+(out.filter(o=>o.city.startsWith(city)).length+1);let k=hs(cc+city)%NICKS.length;while(used.has(NICKS[k]))k=(k+1)%NICKS.length;used.add(NICKS[k]);const pal=PAL[hs(city+cc)%PAL.length];out.push({city,nick:NICKS[k],color:pal[0],color2:pal[1],pop})}
  return out}
/* build the league (franchise or season mode) */
function league(season,o,cc,n){const LG=PF.L,lv=LG.LEVELS.pro,c=country(cc)||country('US');n=clamp(+n||8,4,32);const T=teamsFor(c.cc,n),confs=n>=8?2:1,divs=n>=16?2:1;
  const L=LG.newLeague({gender:o.gender,sepK:!!o.sepK,sepD:!!o.sepD,level:'pro',season,name:leagueName(c),games:n>=16?14:n>=10?12:10,playoffs:n>=24?12:n>=16?8:n>=8?4:2,confs,divs,customConf:true,
    teams:T.map((t,i)=>({city:t.city,nick:t.nick,color:t.color,conf:confs>1?(i%2):0,div:divs>1?Math.floor(i/2)%2:0})),rosterSize:6,bench:5,salary:true,capOn:true,cap:capFor(c),defense:!!o.defense,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty});
  L.set.indy={cc:c.cc,name:c.name,when:o.when||whenFor(c),hi:c.hi};if(c.cc!=='US'&&PF.NAMES){Object.values(L.players).forEach(p=>{p.name=PF.NAMES.nameFor(c.cc,p.gender==='f'?'f':'m')});L.teams.forEach(t=>{if(t.coach)t.coach=PF.NAMES.nameFor(c.cc,'m')})}L.set.owner=false;L.confNames=confs>1?['East','West']:[leagueName(c)];if(divs>1)L.divNames=['North','South'];
  L.teams.forEach((t,i)=>{t.color2=T[i].color2;t.pop=T[i].pop;const w=t.city.split(' ');t.abbr=(w.length>1?w.map(x=>x[0]).join('').slice(0,2)+t.nick[0]:t.city.replace(/[^A-Za-zÀ-ÿ]/g,'').slice(0,3)).toUpperCase()});
  /* independent-league talent sits a notch below the big league */
  LG.teamPlayers&&L.teams.forEach(t=>LG.teamPlayers(L,t.id).forEach(p=>{p.ovr=clamp(p.ovr-6,20,99);if(p.off!=null){p.off=clamp(p.off-6,0,99);p.def=clamp(p.def-6,0,99)}}));
  L.teams.forEach(t=>LG.autoDepth&&LG.autoDepth(L,t.id));
  return L}
/* ---------- investing in independent teams ---------- */
/* a team's value: its city size and its country's football money, growing about 4% a season */
function teamVal(cc,i,season){const c=country(cc);if(!c)return 0;const t=teamsFor(cc,Math.max(8,i+1))[i];if(!t)return 0;const base=(c.cc==='US'?55e6:c.hi?30e6:9e6)*clamp(Math.pow((t.pop||2e5)/1e6,0.3),0.35,2.4);
  const yrs=Math.max(0,(season||2026)-2026);return Math.round(base*Math.pow(1.04,yrs)*(0.85+(hs(cc+i)%30)/100)/1e5)*1e5}
const inv=b=>b.inv=b.inv||[];
function heldPct(b,cc,i){return inv(b).filter(x=>x.cc===cc&&x.i===i).reduce((a,x)=>a+x.pct,0)}
function buy(L,b,cc,i,pct){const c=country(cc),t=teamsFor(cc,Math.max(8,i+1))[i];if(!c||!t)return{ok:false,msg:'Not found.'};const have=heldPct(b,cc,i);pct=Math.min(pct,1-have);
  if(pct<0.005)return{ok:false,msg:'You already own all of this team.'};const val=teamVal(cc,i,L.season),price=Math.round(val*pct);if(b.cash<price)return{ok:false,msg:`You need ${PF.L.money(price-b.cash)} more.`};
  b.cash-=price;inv(b).push({cc,i,team:`${t.city} ${t.nick}`,country:c.name,pct,paid:price,val,season:L.season,tick:L.season,divs:0});
  PF.L.log(L,[],`Investment: ${(pct*100).toFixed(1)}% of the ${t.city} ${t.nick} (${c.name}) for ${PF.L.money(price)}.`);return{ok:true,msg:`You own ${((have+pct)*100).toFixed(1)}% of the ${t.city} ${t.nick}.`}}
function sell(L,b,k){const x=inv(b)[k];if(!x)return{ok:false,msg:'Not found.'};if(L.season<=x.season)return{ok:false,msg:'You can sell after one full season.'};const v=Math.round(x.pct*x.val);b.cash+=v;inv(b).splice(k,1);
  return{ok:true,msg:`Sold ${(x.pct*100).toFixed(1)}% of the ${x.team} for ${PF.L.money(v)}.`}}
/* end of each season: values move, dividends paid */
function tick(L,b){inv(b).forEach(x=>{if(x.tick===L.season)return;x.tick=L.season;if(x.season===L.season)return;x.val=Math.round(x.val*(0.97+Math.random()*0.12+(PF.W?PF.W.ccBoost(L,x.cc):0))/1e5)*1e5;const dv=Math.round(x.pct*x.val*0.02);b.cash+=dv;x.divs=(x.divs||0)+dv;(b.invDiv=b.invDiv||{})[L.season]=((b.invDiv||{})[L.season]||0)+dv})}
PF.INDY={list,country,leagueName,teamsFor,league,teamVal,buy,sell,tick,heldPct,capFor,whenFor};
})();
