/* Pro football world: 32 teams in the real pro cities, laid out in two conferences of four divisions (East, North,
   South, West), the same shape as the real league. Every team name, nickname and color scheme is original, and no
   team uses the real local team's colors. Brand towns are swapped (Green Bay -> Milwaukee). Everything can be
   renamed and recolored under Settings. */
(function(){
const PF=window.PF;
// conference, division, then City|Nickname|colors to avoid (r red o orange y gold g green b blue p purple m maroon t teal n brown s silver)
const CONFS=['Liberty Conference','Frontier Conference'],DIVS=['East','North','South','West'];
const TEAMS=[
 [0,0,'Buffalo|Snowhawks|br'],[0,0,'Miami|Tarpons|to'],[0,0,'Boston|Ironsides|brs'],[0,0,'New York|Skyliners|gbr'],
 [0,1,'Baltimore|Clippers|p'],[0,1,'Cincinnati|Riverkings|o'],[0,1,'Cleveland|Rockers|on'],[0,1,'Pittsburgh|Forge|y'],
 [0,2,'Houston|Wildcatters|br'],[0,2,'Indianapolis|Racers|b'],[0,2,'Jacksonville|Stingrays|ty'],[0,2,'Nashville|Outlaws|b'],
 [0,3,'Denver|Peaks|ob'],[0,3,'Kansas City|Blaze|ry'],[0,3,'Las Vegas|High Rollers|s'],[0,3,'Los Angeles|Waves|by'],
 [1,0,'Dallas|Wranglers|bs'],[1,0,'Brooklyn|Knights|br'],[1,0,'Philadelphia|Founders|g'],[1,0,'Washington|Sentinels|my'],
 [1,1,'Chicago|Windstorm|bo'],[1,1,'Detroit|Mechanics|bs'],[1,1,'Milwaukee|Lumberjacks|gy'],[1,1,'Minneapolis|Frost|py'],
 [1,2,'Atlanta|Firebirds|r'],[1,2,'Charlotte|Copperheads|b'],[1,2,'New Orleans|Krewe|y'],[1,2,'Tampa|Barracudas|rs'],
 [1,3,'Phoenix|Scorpions|r'],[1,3,'Hollywood|Comets|by'],[1,3,'San Francisco|Fog|ry'],[1,3,'Seattle|Orcas|bg']
];
const PAL=[['#0f766e','#111827','t'],['#65a30d','#1e3a8a','g'],['#b45309','#334155','o'],['#38bdf8','#0b0b0b','b'],['#7c3aed','#a3e635','p'],['#db2777','#6b7280','k'],['#2dd4bf','#1e293b','t'],
 ['#7f1d1d','#7dd3fc','m'],['#ca8a04','#27272a','y'],['#ea580c','#0d9488','o'],['#166534','#cbd5e1','g'],['#6b21a8','#facc15','p'],['#475569','#f97316','s'],['#0e7490','#fde047','t'],
 ['#be123c','#1f2937','r'],['#1d4ed8','#f59e0b','b'],['#4d7c0f','#fef3c7','g'],['#9d174d','#e5e7eb','m'],['#0369a1','#e11d48','b'],['#854d0e','#fde68a','n']];
function teams(){let pi=0;return TEAMS.map(([c,d,line])=>{const[city,nick,avoid='']=line.split('|');let k=0,pal;do{pal=PAL[(pi+k)%PAL.length];k++}while(avoid.includes(pal[2])&&k<PAL.length);pi+=7;
  return{city,nick,color:pal[0],color2:pal[1],conf:c,div:d}})}
/* the league's shape in each time period (see era.js) */
const ERA_FMT={'1880s':{n:8,divs:1,po:2,g:8,name:'Athletic Club League'},'1920s':{n:12,divs:1,po:2,g:10,name:'Pro Football League'},'1940s':{n:10,divs:1,po:2,g:11,name:'Pro Football League'},'1960s':{n:14,divs:1,po:2,g:14,name:'Pro Football League'},'1990s':{n:30,divs:3,po:12,g:16,name:'Pro League'}};
const OLDCITY=['Chicago','New York','Philadelphia','Detroit','Pittsburgh','Brooklyn','Boston','Washington','Cleveland','Milwaukee','Baltimore','Los Angeles','San Francisco','Minneapolis','Dallas','Buffalo','Kansas City','Denver','Houston','Miami','Atlanta','New Orleans','Cincinnati','Seattle','Tampa','Indianapolis','Phoenix','Charlotte','Jacksonville','Nashville','Las Vegas','Hollywood'];
function league(season,o,named){
  const LG=PF.L,lv=LG.LEVELS.pro,EF=ERA_FMT[o.era]||null;let list=teams();
  if(EF){list=list.slice().sort((a,b)=>OLDCITY.indexOf(a.city)-OLDCITY.indexOf(b.city)).slice(0,EF.n);const per=EF.n/(2*EF.divs);list.forEach((t,i)=>{t.conf=i%2;t.div=Math.floor(Math.floor(i/2)/per)})}
  const L=LG.newLeague({gender:o.gender,sepK:!!o.sepK,sepD:!!o.sepD,level:'pro',season,name:EF?EF.name:'Pro League',games:EF?EF.g:17,playoffs:EF?EF.po:14,confs:2,divs:EF?EF.divs:4,customConf:true,teams:list.map(t=>({city:t.city,nick:t.nick,color:t.color,conf:t.conf,div:t.div})),
    rosterSize:6,bench:6,salary:lv.salary,capOn:true,cap:lv.cap,defense:!!o.defense,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty});
  L.set.proWorld=true;L.confNames=CONFS.slice();L.divNames=DIVS.slice();L.teams.forEach((t,i)=>{t.color2=list[i].color2;const w=t.city.split(' ');t.abbr=(w.length>1?w.map(x=>x[0]).join('')+t.nick[0]:t.city.slice(0,3)).toUpperCase()});
  if(named&&named.city){let i=L.teams.findIndex(t=>t.city===named.city&&t.nick===named.nick);if(i<0){i=0;L.teams[0].city=named.city;L.teams[0].nick=named.nick||L.teams[0].nick}L._namedTid=i}
  return L;
}
PF.PRO={teams,league,CONFS,DIVS};
})();
