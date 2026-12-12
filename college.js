/* College football world: original schools in real cities, laid out like the real top two divisions.
   Every school is made up: its own name, mascot and colors. Where a town IS a real school's brand (Clemson,
   Auburn, Stanford, West Point...) a nearby city is used instead, and no team uses the real local school's colors.
   Bowl Division (like FBS): 11 conferences + independents, a 24-team playoff (4 big-conference champions, the best
   team from the other six leagues, 19 at-large; seeds 1-8 get byes; 9-16 host round one; quarterfinals and semis at
   six partner bowls; then the national title game) and a full bowl season for other teams with 6+ wins.
   Championship Division (like FCS): 13 conferences, a 24-team playoff (conference champions + at-large, top 8 seeded
   with byes) and the Heritage Classic between the two heritage-conference champions. */
(function(){
const PF=window.PF;
/* Each line: City|ST|School suffix|real local colors to avoid (r red o orange y gold g green b blue p purple m maroon t teal n brown s silver) */
const FBS=[
 ['Southern Athletic Conference','SAC',1,`Tuscaloosa|AL|State|r;Fayetteville|AR|Tech|r;Opelika|AL|College|ob;Gainesville|FL|Polytechnic|ob;Athens|GA|A&M|r;Lexington|KY|Lutheran|b;Baton Rouge|LA|Institute|py;Oxford|MS|College|rb;Starkville|MS|Polytechnic|m;Jefferson City|MO|State|y;Norman|OK|Tech|r;Columbia|SC|Institute|m;Knoxville|TN|Wesleyan|o;Austin|TX|Polytechnic|o;Bryan|TX|College|m;Nashville|TN|Institute|y`],
 ['Great Lakes Conference','GLC',1,`Champaign|IL|Tech|ob;Bloomington|IN|Polytechnic|r;Iowa City|IA|A&M|y;Hyattsville|MD|College|r;Ann Arbor|MI|Polytechnic|by;Lansing|MI|Institute|g;Minneapolis|MN|Tech|my;Lincoln|NE|Polytechnic|r;Evanston|IL|College|p;Columbus|OH|Tech|rs;Eugene|OR|Polytechnic|gy;Altoona|PA|Tech|b;Kokomo|IN|State|y;Edison|NJ|State|r;Los Angeles|CA|Polytechnic|ryb;Pasadena|CA|Lutheran|by;Seattle|WA|Tech|py;Madison|WI|Polytechnic|r`],
 ['Atlantic Seaboard Conference','ASC',1,`Boston|MA|Polytechnic|my;Berkeley|CA|Tech|by;Anderson|SC|Polytechnic|op;Durham|NC|Tech|b;Tallahassee|FL|Polytechnic|my;Atlanta|GA|Wesleyan|yb;Louisville|KY|Tech|r;Miami|FL|Polytechnic|og;Raleigh|NC|Institute|r;Hillsborough|NC|College|b;Pittsburgh|PA|Polytechnic|by;Dallas|TX|Tech|rb;San Mateo|CA|Tech|r;Syracuse|NY|Polytechnic|o;Charlottesville|VA|Tech|ob;Blacksburg|VA|College|mo;Winston-Salem|NC|Polytechnic|y`],
 ['Plains & Peaks Conference','PPC',1,`Tucson|AZ|Tech|rb;Tempe|AZ|Polytechnic|my;Waco|TX|Tech|gy;Provo|UT|Polytechnic|b;Cincinnati|OH|Tech|r;Boulder|CO|Tech|y;Houston|TX|Polytechnic|r;Ames|IA|Tech|ry;Lawrence|KS|Tech|br;Manhattan|KS|College|p;Stillwater|OK|Tech|o;Fort Worth|TX|Polytechnic|p;Lubbock|TX|State|r;Orlando|FL|Tech|y;Salt Lake City|UT|Tech|r;Morgantown|WV|Polytechnic|by`],
 ['Independents','IND',2,`South Bend|IN|College|byg;Hartford|CT|Polytechnic|b`],
 ['Metro Football League','MFL',3,`Newburgh|NY|Institute|y;Charlotte|NC|Tech|g;Greenville|NC|Polytechnic|py;Boca Raton|FL|College|br;Memphis|TN|Polytechnic|b;Chesapeake|VA|Tech|by;Denton|TX|Polytechnic|g;Sugar Land|TX|Tech|b;Tampa|FL|Polytechnic|gy;Philadelphia|PA|Tech|m;New Orleans|LA|Polytechnic|gb;Tulsa|OK|Tech|by;Birmingham|AL|Polytechnic|gy;San Antonio|TX|Polytechnic|bo`],
 ['Lone Star & Delta Conference','LSD',3,`Newark|DE|Tech|by;Hialeah|FL|Tech|by;Anniston|AL|College|r;Marietta|GA|Polytechnic|y;Lynchburg|VA|Polytechnic|rb;Ruston|LA|College|rb;Murfreesboro|TN|Tech|b;Springfield|MO|Polytechnic|m;Las Cruces|NM|Polytechnic|m;Huntsville|TX|Tech|o;Owensboro|KY|Tech|r`],
 ['Midlands Conference','MID',3,`Akron|OH|Polytechnic|by;Muncie|IN|Tech|r;Bowling Green|OH|Tech|on;Buffalo|NY|Polytechnic|b;Mount Pleasant|MI|Tech|my;Ypsilanti|MI|Polytechnic|g;Ravenna|OH|Tech|by;Hamilton|OH|Polytechnic|r;Lancaster|OH|Tech|g;Toledo|OH|Polytechnic|by;Kalamazoo|MI|Polytechnic|ny;Northampton|MA|Tech|m;Sacramento|CA|Polytechnic|gy`],
 ['High Country Conference','HCC',3,`Colorado Springs|CO|Polytechnic|bs;Honolulu|HI|Tech|g;Reno|NV|Polytechnic|b;Albuquerque|NM|Tech|rs;San Jose|CA|Polytechnic|by;Las Vegas|NV|Polytechnic|r;Laramie|WY|Tech|ny;El Paso|TX|Polytechnic|ob;DeKalb|IL|Tech|r`],
 ['Pacific Rim Conference','PRC',3,`Boise|ID|Polytechnic|bo;Fort Collins|CO|Tech|gy;Fresno|CA|Polytechnic|rb;Corvallis|OR|Tech|o;San Diego|CA|Polytechnic|r;Logan|UT|Polytechnic|b;Pullman|WA|Tech|ms;San Marcos|TX|Polytechnic|my`],
 ['Gulf & Coast Conference','GCC',3,`Boone|NC|Polytechnic|y;Jonesboro|AR|Polytechnic|r;Conway|SC|Polytechnic|tn;Statesboro|GA|Polytechnic|b;Decatur|GA|Tech|b;Harrisonburg|VA|Polytechnic|py;Lafayette|LA|Polytechnic|r;Monroe|LA|Tech|my;Huntington|WV|Polytechnic|g;Norfolk|VA|Polytechnic|bs;Mobile|AL|Tech|rb;Hattiesburg|MS|Polytechnic|y;Dothan|AL|Tech|ms`]
];
const FCS=[
 ['Timberline Conference','TIM',1,`San Luis Obispo|CA|College|gy;Cheney|WA|College|r;Moscow|ID|College|y;Pocatello|ID|College|o;Missoula|MT|College|ms;Bozeman|MT|College|by;Flagstaff|AZ|College|by;Greeley|CO|College|by;Portland|OR|College|g;Davis|CA|College|by;Ogden|UT|College|p`],
 ['Eastern Shore Conference','ESC',1,`Albany|NY|College|py;Smithfield|RI|College|y;Dunn|NC|College|o;Elon|NC|Institute|my;Hampton|VA|College|b;Bangor|ME|College|b;Long Branch|NJ|College|b;Dover|NH|College|b;Greensboro|NC|College|by;Warwick|RI|College|b;Richmond|VA|College|rb;Smithtown|NY|College|r;Towson|MD|College|y;King of Prussia|PA|College|b;Williamsburg|VA|Institute|gy`],
 ['Prairie Valley Conference','PVC',1,`Peoria|IL|College|r;Terre Haute|IN|College|b;Paducah|KY|College|by;Grand Forks|ND|College|g;Fargo|ND|College|gy;Waterloo|IA|College|py;Yankton|SD|College|r;Brookings|SD|College|by;Carbondale|IL|College|m;Youngstown|OH|College|r`],
 ['Bayou & Plains Conference','BPC',1,`Pasadena|TX|College|ob;New Braunfels|TX|College|r;Beaumont|TX|College|r;Lake Charles|LA|College|by;Thibodaux|LA|College|rs;Natchitoches|LA|College|po;Hammond|LA|College|gy;Nacogdoches|TX|College|p;Sulphur Springs|TX|College|by;Edinburg|TX|College|og`],
 ['Southern Heritage Conference','SHC',4,`Huntsville|AL|College|m;Montgomery|AL|College|y;Natchez|MS|College|py;Daytona Beach|FL|College|my;Quincy|FL|College|og;Shreveport|LA|College|y;Jackson|MS|College|b;Greenwood|MS|College|g;Hempstead|TX|College|py;Port Allen|LA|College|by;Missouri City|TX|College|m;Pine Bluff|AR|College|y`],
 ['Mid-Atlantic Heritage Conference','MHC',4,`Dover|DE|College|rb;Washington|DC|College|br;Baltimore|MD|College|bo;Portsmouth|VA|College|gy;Cary|NC|College|m;Orangeburg|SC|College|mb`],
 ['New England & Erie Conference','NEE',1,`New Britain|CT|College|b;McKeesport|PA|College|rb;Glen Cove|NY|College|by;Erie|PA|College|gb;Coraopolis|PA|College|br;Johnstown|PA|College|r;Brockton|MA|College|p;Staten Island|NY|College|g`],
 ['River Valley Conference','RVC',1,`Charleston|SC|College|by;Mattoon|IL|College|bs;Shelby|NC|College|r;St. Charles|MO|College|y;Cape Girardeau|MO|College|r;Franklin|TN|College|b;Cookeville|TN|College|py;Jackson|TN|College|ob;Macomb|IL|College|py`],
 ['Founders League','FDR',1,`Lewisburg|PA|College|ob;Utica|NY|College|m;Bronx|NY|College|m;Arlington|VA|College|bs;Worcester|MA|College|p;Easton|PA|College|m;Bethlehem|PA|College|n`],
 ['Trailhead League','TRL',1,`Indianapolis|IN|College|b;Mooresville|NC|College|r;Dayton|OH|College|rb;Des Moines|IA|College|b;Poughkeepsie|NY|College|r;Ashland|KY|College|by;Clinton|SC|College|bm;Chula Vista|CA|College|b;St. Paul|MN|College|p;DeLand|FL|College|g;Valparaiso|IN|College|ny`],
 ['Appalachian Conference','APC',1,`Chattanooga|TN|College|by;Summerville|SC|College|b;Johnson City|TN|College|by;Greenville|SC|College|p;Macon|GA|College|o;Hoover|AL|College|rb;Lexington|VA|College|ry;Sylva|NC|College|py;Spartanburg|SC|College|y`],
 ['United Frontier Conference','UFC',1,`Abilene|TX|College|p;Clarksville|TN|College|r;Conway|AR|College|ps;Richmond|KY|College|m;Florence|AL|College|py;Cedar City|UT|College|r;Stephenville|TX|College|p;St. George|UT|College|r;Carrollton|GA|College|br`],
 ['Old Colonial League','OCL',1,`Providence|RI|College|nr;Yonkers|NY|College|b;Ithaca|NY|College|r;Lebanon|NH|College|g;Somerville|MA|College|r;Camden|NJ|College|rb;Trenton|NJ|College|o;New Haven|CT|College|b`]
];
// Championship Division schools get varied names too, so the list doesn't read "X College" 125 times.
const FCS_SUF=['College','State College','Institute','Wesleyan','Polytechnic','Lutheran','Presbyterian','Tech','A&M','College'];
const BLOCK_SUF={'Abilene':['Christian'],'Pasadena':['Christian'],'Cookeville':['Tech'],'St. George':['Tech'],'Huntsville':['A&M'],'Quincy':['A&M'],'Hempstead':['A&M'],'Greensboro':['A&M'],'Charleston':['Southern'],'Williamsburg':['Wesleyan']};
const MASCOTS=('Ironclads Stormchasers Copperheads Kingfishers Night Herons Sentinels Harriers Kestrels Redtails Sandpipers Bluefins Tarpons Ridgebacks Lynx Ocelots Foxhounds Gray Foxes Timberwolves '+
 'Nighthawks Thunderheads Riverhawks Steelheads Wolfhounds Ironmen Comets Meteors Mariners Navigators Voyagers Pathfinders Trailblazers Rangers Marshals Outriders Lancers Centurions Gladiators '+
 'Highlanders Clansmen Regents Sovereigns Barons Counts Admirals Captains Skippers Clippers Schooners Anchors Breakers Riptides Squalls Twisters Tempest Blizzard Avalanche Glaciers Summits '+
 'Ridgerunners Canyoneers Scorpions Sidewinders Diamondbacks Gila Monsters Javelinas Armadillos Bighorns Elk Moose Caribou Pronghorns Stags Hounds Retrievers Setters Mastiffs Pointers '+
 'Bloodhounds Coonhounds Oxen Stallions Colts Chargers Thoroughbreds Clydesdales Pintos Raptors Condors Ospreys Kites Peregrines Merlins Goshawks Ravens Crows Magpies Orioles Blue Jays '+
 'Larks Swifts Swallows Pelicans Cranes Egrets Storks Flamingos Gulls Puffins Albatross Barracudas Marlins Sharks Stingrays Orcas Narwhals Manatees Crocodiles Caimans Cottonmouths Kingsnakes '+
 'Pythons Vipers Cobras Wasps Fireflies Mantis Iron Horses Locomotives Express Freighters Steamers Foundrymen Smelters Forgers Riveters Quarrymen Prospectors Wildcatters Drillers Roughnecks '+
 'Rustlers Wranglers Ramblers Drifters Nomads Rovers').split(' ').reduce((a,w)=>{const two=['Night','Gray','Gila','Blue','Iron'];if(a.length&&two.includes(a[a.length-1]))a[a.length-1]+=' '+w;else a.push(w);return a},[]);
const PAL=[['#0f766e','#111827','t'],['#65a30d','#1e3a8a','g'],['#b45309','#334155','o'],['#38bdf8','#0b0b0b','b'],['#7c3aed','#a3e635','p'],['#db2777','#6b7280','k'],['#2dd4bf','#1e293b','t'],
 ['#7f1d1d','#7dd3fc','m'],['#ca8a04','#27272a','y'],['#ea580c','#0d9488','o'],['#166534','#cbd5e1','g'],['#6b21a8','#facc15','p'],['#475569','#f97316','s'],['#0e7490','#fde047','t'],
 ['#be123c','#1f2937','r'],['#1d4ed8','#f59e0b','b'],['#4d7c0f','#fef3c7','g'],['#9d174d','#e5e7eb','m'],['#0369a1','#e11d48','b'],['#854d0e','#fde68a','n']];
function rng(seed){let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
const hashS=t=>{let h=9;for(const c of t)h=(h*33+c.charCodeAt(0))>>>0;return h};

/* The school list, the same every time (so a school keeps its name, mascot and colors across saves). */
function schools(tier){
  const src=tier==='fcs'?FCS:FBS,r=rng(tier==='fcs'?77:41),mas=MASCOTS.slice();for(let i=mas.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[mas[i],mas[j]]=[mas[j],mas[i]]}
  const out=[];let mi=0,pi=0;
  src.forEach(([conf,abbr,tierN,list],ci)=>list.split(';').forEach(line=>{const[city,st,suf0,avoid='']=line.split('|');
    let suf=suf0;if(tier==='fcs'){const opts=FCS_SUF.filter(x=>!(BLOCK_SUF[city]||[]).includes(x));suf=opts[hashS(city+st)%opts.length]}
    let k=0,pal;do{pal=PAL[(pi+k)%PAL.length];k++}while(avoid.includes(pal[2])&&k<PAL.length);pi+=3;
    const name=`${city} ${suf}`;out.push({key:`${tier}:${city}|${st}`,city:name,town:city,st,nick:mas[mi++%mas.length],color:pal[0],color2:pal[1],conf:ci,confName:conf,confAbbr:abbr,tierN})}));
  return out;
}
const PARTNERS=['Sunrise Bowl','Magnolia Bowl','Canyon Bowl','Palm Bowl','Riverbend Bowl','Summit Bowl'];
const BOWLS=['Harvest Moon Bowl','Golden Coast Bowl','Frontier Bowl','Blue Ridge Bowl','Prairie Fire Bowl','Copper Canyon Bowl','Tidewater Bowl','Evergreen Bowl','Keystone Bowl','Great Lakes Classic','Mesa Bowl',
 'Riverboat Bowl','Coastal Classic','Pinecrest Bowl','Sun Valley Bowl','Bluegrass Classic','Gateway Bowl','Golden Isles Bowl','Ozark Bowl','Badlands Bowl','Saguaro Bowl','Sandhills Bowl','Lighthouse Bowl',
 'Cornbelt Bowl','Snowcap Bowl','Emerald Coast Bowl','Canyonlands Bowl','Driftwood Bowl','Ironworks Bowl','Lowcountry Bowl','High Plains Bowl','Pacific Breeze Bowl','Steel City Classic','Delta Bowl','Big Sky Country Bowl','Boardwalk Bowl','Lakeshore Bowl','Timber Bowl','Cactus Classic','Seaside Bowl'];

/* Program prestige, -3 to 9. Each made-up school stands in for the real program in that town, so the town's real
   history decides how big a deal it is: the Tuscaloosa school is a powerhouse, the Nashville one is not. Conferences
   carry prestige too: the Southern Athletic and Great Lakes conferences are the top leagues. Prestige moves with
   results season to season (recruit.js). */
const BLUE={'Tuscaloosa|AL':9,'Athens|GA':9,'Columbus|OH':9,'Ann Arbor|MI':8,'Austin|TX':8,'Baton Rouge|LA':8,'Norman|OK':7,'South Bend|IN':8,'Los Angeles|CA':7,'Anderson|SC':7,'Eugene|OR':7,'Altoona|PA':7,
  'Gainesville|FL':6,'Tallahassee|FL':6,'Knoxville|TN':6,'Opelika|AL':6,'Bryan|TX':6,'Miami|FL':6,'Lincoln|NE':5,'Oxford|MS':5,'Madison|WI':5,'Lansing|MI':5,'Seattle|WA':5,'Salt Lake City|UT':5,
  'Iowa City|IA':4,'Jefferson City|MO':4,'Bloomington|IN':4,'Pasadena|CA':4,'Louisville|KY':4,'Dallas|TX':4,'Blacksburg|VA':4,'Tempe|AZ':4,'Provo|UT':4,'Boulder|CO':4,'Manhattan|KS':4,
  'Lexington|KY':3,'Fayetteville|AR':3,'Starkville|MS':3,'Columbia|SC':3,'Minneapolis|MN':3,'Atlanta|GA':3,'Raleigh|NC':3,'Hillsborough|NC':3,'Pittsburgh|PA':3,'San Mateo|CA':3,'Waco|TX':3,'Ames|IA':3,'Stillwater|OK':3,'Fort Worth|TX':3,'Lubbock|TX':3,'Orlando|FL':3,'Morgantown|WV':3,'Boise|ID':3,
  'Champaign|IL':2,'Hyattsville|MD':2,'Evanston|IL':2,'Kokomo|IN':2,'Boston|MA':2,'Berkeley|CA':2,'Durham|NC':2,'Syracuse|NY':2,'Charlottesville|VA':2,'Tucson|AZ':2,'Cincinnati|OH':2,'Houston|TX':2,'Lawrence|KS':2,'Memphis|TN':2,'Tulsa|OK':1,
  'Nashville|TN':1,'Edison|NJ':1,'Winston-Salem|NC':1,'Hartford|CT':0,'Newburgh|NY':1,'Colorado Springs|CO':1,'Fresno|CA':1,'San Diego|CA':1,'Harrisonburg|VA':1,'Boone|NC':1,'Tampa|FL':1,'Sugar Land|TX':1,
  'Fargo|ND':3,'Brookings|SD':2,'Bozeman|MT':2,'Missoula|MT':2,'Cheney|WA':1,'Richmond|VA':1,'Williamsburg|VA':1,'Youngstown|OH':1,'Thibodaux|LA':0};
const CONF_P={SAC:1,GLC:1,ASC:0,PPC:0,IND:0,MFL:-1,LSD:-2,MID:-2,HCC:-2,PRC:-1,GCC:-2};
const FCSB=new Set(['Fargo|ND','Brookings|SD','Bozeman|MT','Missoula|MT','Cheney|WA','Richmond|VA','Williamsburg|VA','Youngstown|OH','Thibodaux|LA']);
function prestOf(s){const k=`${s.town}|${s.st}`,fcs=String(s.key).startsWith('fcs'),b=fcs&&!FCSB.has(k)?null:BLUE[k];if(b!=null)return b;const r=rng(hashS(s.key)),g=(r()+r()+r()-1.5)*1.6;
  return Math.round(clamp0((fcs?0:s.tierN===1?2:s.tierN===2?1:0)+(CONF_P[s.confAbbr]||0)*0.5+g,-3,s.tierN===1?3:2))}
const clamp0=(v,a,b)=>Math.max(a,Math.min(b,v));
function confPrestige(L,c){const ts=L.teams.filter(t=>t.conf===c);return ts.length?ts.reduce((a,t)=>a+(t.prest||0),0)/ts.length:0}
/* Build a college league: every school in the division, real conference sizes, program prestige by tier. */
function league(season,o,named){
  const LG=PF.L,tier=o.tier==='fcs'?'fcs':'fbs',list=schools(tier),lv=LG.LEVELS.college;
  const prest=s=>prestOf(s);
  const L=LG.newLeague({gender:o.gender,sepK:!!o.sepK,sepD:!!o.sepD,adj:tier==='fcs'?-6:0,level:'college',season,name:tier==='fcs'?'Championship Division':'Bowl Division',games:12,playoffs:24,confs:(tier==='fcs'?FCS:FBS).length,divs:1,customConf:true,
    teams:list.map(s=>({city:s.city,nick:s.nick,color:s.color,conf:s.conf,div:0})),rosterSize:6,bench:6,salary:lv.salary,capOn:false,cap:lv.cap,defense:!!o.defense,fmt:o.fmt,perMin:o.perMin,maxDowns:o.maxDowns,playClock:o.playClock,difficulty:o.difficulty});
  L.set.cfb=tier;L.confNames=(tier==='fcs'?FCS:FBS).map(c=>c[0]);L.confAbbr=(tier==='fcs'?FCS:FBS).map(c=>c[1]);L.confTier=(tier==='fcs'?FCS:FBS).map(c=>c[2]);
  L.teams.forEach((t,i)=>{const s=list[i];t.key=s.key;t.color2=s.color2;t.prest=prest(s);
    LG.teamPlayers(L,t.id).forEach(p=>{p.ovr=Math.max(20,Math.min(97,p.ovr+t.prest));if(p.off!=null){p.off=Math.max(0,Math.min(99,p.off+t.prest));p.def=Math.max(0,Math.min(99,p.def+t.prest))}});LG.autoDepth(L,t.id)});
  if(named&&named.city){let i=L.teams.findIndex(t=>t.city===named.city&&t.nick===named.nick);if(i<0){i=0;L.teams[0].city=named.city;L.teams[0].nick=named.nick||L.teams[0].nick}L._namedTid=i}
  schedule(L);
  return L;
}
function pick(tier,minPrest){const list=schools(tier);const ok=list.filter(s=>minPrest==null||(s.tierN<=1)===(minPrest>=1));const s=ok[Math.floor(Math.random()*ok.length)]||list[0];return{city:s.city,nick:s.nick,tier,stars:s.tierN===1?Math.floor(3+Math.random()*3):Math.floor(1+Math.random()*3)}}
/* Recruiting offers for a high school senior: better players hear from big-conference programs. */
function offers(z){
  const fbs=schools('fbs'),fcs=schools('fcs'),out=[],n=Math.max(1,Math.min(6,Math.round(z*1.5+2.5)));
  for(let i=0;i<n;i++){const roll=z+(Math.random()-0.5)*1.6;let s,tier;
    if(roll>1.2){s=fbs.filter(x=>x.tierN<=2);tier='fbs'}else if(roll>0.2){s=fbs.filter(x=>x.tierN===3);tier='fbs'}else{s=fcs;tier='fcs'}
    const x=s[Math.floor(Math.random()*s.length)];if(out.some(o=>o.city===x.city))continue;
    const stars=tier==='fcs'?Math.max(1,Math.min(3,Math.round(1.5+z))):x.tierN<=2?Math.max(3,Math.min(5,Math.round(3+z*0.8))):Math.max(2,Math.min(4,Math.round(2.5+z*0.6)));
    out.push({city:x.city,nick:x.nick,tier,key:x.key,st:x.st,conf:x.confName,stars,role:Math.random()<Math.max(0.1,Math.min(0.95,0.35+z*0.25))?'Starter right away':'Earn your spot'})}
  return out.sort((a,b)=>b.stars-a.stars);
}

/* ---------- 12-game schedule: about 8-9 conference games, the rest non-conference ---------- */
function schedule(L){
  const T=L.teams,n=T.length,key=(a,b)=>a<b?a+'-'+b:b+'-'+a,met={},confG=T.map(()=>0),nonG=T.map(()=>0),home=T.map(()=>0);
  const csize=c=>T.filter(t=>t.conf===c).length,indep=t=>L.confNames[t.conf]==='Independents';
  const target=T.map(t=>indep(t)?0:Math.min(9,csize(t.conf)-1,L.set.games-3));
  L.schedule=[];let gid=1;const ids=T.map(t=>t.id),bp=PF.L.byePlan(ids,L.set.games,PF.L.byeCount(L)),W=bp?bp.W:L.set.games;
  for(let w=0;w<W;w++){
    const pairs=[],off=bp?new Set(ids.filter(id=>bp.plan[id].has(w))):new Set();
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){if(off.has(a)||off.has(b)||confG[a]+nonG[a]>=L.set.games||confG[b]+nonG[b]>=L.set.games)continue;const same=T[a].conf===T[b].conf&&!indep(T[a]),m=met[key(a,b)]||0;let v=Math.random()*1.2-m*20;
      if(same)v+=(confG[a]<target[a]&&confG[b]<target[b])?6:-6;else v+=(nonG[a]<L.set.games-target[a]&&nonG[b]<L.set.games-target[b])?(w<4?3.5:1.5):-5;
      pairs.push([v,a,b])}
    pairs.sort((x,y)=>y[0]-x[0]);const used=new Set(),games=[];
    for(const[,a,b]of pairs){if(used.has(a)||used.has(b))continue;used.add(a);used.add(b);met[key(a,b)]=(met[key(a,b)]||0)+1;
      if(T[a].conf===T[b].conf&&!indep(T[a])){confG[a]++;confG[b]++}else{nonG[a]++;nonG[b]++}
      const h=home[a]<=home[b]?a:b,aw=h===a?b:a;home[h]++;games.push({id:'g'+L.season+'_'+(gid++),h,a:aw,r:null})}
    L.schedule.push(games)}
  L.week=0;
}

/* ---------- rankings, conference champions, playoff field and bowls ---------- */
function confRec(L,tid){const t=L.teams[tid],r={w:0,l:0,t:0};L.schedule.flat().forEach(g=>{if(!g.r||(g.h!==tid&&g.a!==tid))return;const o=L.teams[g.h===tid?g.a:g.h];if(o.conf!==t.conf)return;
  const me=g.h===tid?g.r.s[0]:g.r.s[1],op=g.h===tid?g.r.s[1]:g.r.s[0];if(me>op)r.w++;else if(me<op)r.l++;else r.t++});return r}
function rankings(L){
  const LG=PF.L;if(L.teams.every(t=>{const r=LG.rec(L,t.id);return !(r.w+r.l+r.t)})){const st=t=>{const ps=LG.teamPlayers(L,t.id);return ps.length?ps.reduce((a,p)=>a+p.ovr,0)/ps.length:0};return L.teams.slice().sort((a,b)=>st(b)-st(a)).map(t=>t.id)}
  const pc=r=>{const g=r.w+r.l+r.t;return g?(r.w+r.t*0.5)/g:0},opp={};
  L.schedule.flat().forEach(g=>{(opp[g.h]=opp[g.h]||[]).push(g.a);(opp[g.a]=opp[g.a]||[]).push(g.h)});
  const sc=L.teams.map(t=>{const r=LG.rec(L,t.id),g=Math.max(1,r.w+r.l+r.t),sos=(opp[t.id]||[]).reduce((a,o)=>a+pc(LG.rec(L,o)),0)/Math.max(1,(opp[t.id]||[]).length),tn=L.confTier[t.conf];
    return{id:t.id,v:pc(r)*100+(r.pf-r.pa)/g*0.55+sos*28+(tn===1?6:tn===2?4:0)}});
  return sc.sort((a,b)=>b.v-a.v).map(x=>x.id);
}
function confChamps(L){const out={};L.confNames.forEach((nm,c)=>{if(nm==='Independents')return;const ids=L.teams.filter(t=>t.conf===c).map(t=>t.id);
  const pc=r=>{const g=r.w+r.l+r.t;return g?(r.w+r.t*0.5)/g:0},rk=L.cfbRank||[];
  ids.sort((a,b)=>pc(confRec(L,b))-pc(confRec(L,a))||rk.indexOf(a)-rk.indexOf(b));out[c]=ids[0]});return out}
function postseason(L){
  const LG=PF.L,rk=rankings(L);L.cfbRank=rk;const champs=confChamps(L),fcs=L.set.cfb==='fcs';
  Object.entries(champs).forEach(([c,tid])=>{LG.rec(L,tid).confChamp=true;LG.teamPlayers(L,tid).forEach(p=>LG.honor(L,p,`${L.confNames[c]} Champion`))});
  let field=[];
  if(!fcs){const big=Object.entries(champs).filter(([c])=>L.confTier[c]===1).map(([,t])=>t);
    const g6=rk.find(t=>L.confTier[L.teams[t].conf]===3);field=big.concat(g6!=null?[g6]:[]);
    for(const t of rk){if(field.length>=24)break;if(!field.includes(t))field.push(t)}}
  else{const auto=Object.entries(champs).filter(([c])=>L.confTier[c]===1).map(([,t])=>t);field=auto.slice();
    for(const t of rk){if(field.length>=24)break;if(!field.includes(t)&&L.confTier[L.teams[t].conf]!==4)field.push(t)}}
  field.sort((a,b)=>rk.indexOf(a)-rk.indexOf(b));
  field.forEach((t,i)=>LG.rec(L,t).seed=i+1);
  const g=LG._mkGroup(fcs?'Championship playoff':'National playoff',field,true);
  L.po={groups:[],final:g,rounds:[],multi:false,cfb:true};L.phase='playoffs';
  const first=LG._groupGames(L,g,'F',field.slice(g.byes));
  // bowls for everyone else with 6+ wins (Bowl Division), or the Heritage Classic (Championship Division)
  const bowls=[];
  if(!fcs){const elig=rk.filter(t=>!field.includes(t)&&LG.rec(L,t).w>=6),used=new Set();let bi=0;
    for(let i=0;i<elig.length&&bi<BOWLS.length;i++){const a=elig[i];if(used.has(a))continue;let j=elig.findIndex((b,k)=>k>i&&!used.has(b)&&L.teams[b].conf!==L.teams[a].conf);if(j<0)j=elig.findIndex((b,k)=>k>i&&!used.has(b));if(j<0)break;
      const b=elig[j];used.add(a);used.add(b);bowls.push({id:'bw'+L.season+'_'+bi,h:a,a:b,lbl:BOWLS[bi++],bowl:true,grp:'B',r:null})}}
  else{const hc=Object.entries(champs).filter(([c])=>L.confTier[c]===4).map(([,t])=>t);if(hc.length===2)bowls.push({id:'bw'+L.season+'_hc',h:hc[0],a:hc[1],lbl:'Heritage Classic',bowl:true,grp:'B',r:null})}
  L.po.rounds.push(first.concat(bowls));
  LG.log(L,[],`${fcs?'Championship Division':'National'} playoff field set: ${field.length} teams. ${L.teams[field[0]].city} ${L.teams[field[0]].nick} are the top seed.${bowls.length?` ${bowls.length} bowl game${bowls.length>1?'s':''} too.`:''}`);
}
/* Round names: first round on campus, second round at the top 8 seeds' stadiums, then the partner bowls. */
function label(L,g,i){const fe=g.total-1-i,fcs=L.set.cfb==='fcs';if(fe===0)return fcs?'Championship Division Title Game':'National Championship';
  if(fe===1)return 'Semifinal';if(fe===2)return 'Quarterfinal';return i===0?'First Round':'Second Round'}
function nameRound(L,games){if(L.set.cfb!=='fbs'||!games.length)return;const s=L.season%6;
  if(games[0].lbl==='Quarterfinal')games.forEach((g,k)=>g.lbl=`${PARTNERS[(s+k)%6]} · Quarterfinal`);
  if(games[0].lbl==='Semifinal')games.forEach((g,k)=>g.lbl=`${PARTNERS[(s+4+k)%6]} · Semifinal`)}
PF.CFB={prestOf,confPrestige,BLUE,nameRound,schools,league,pick,offers,schedule,postseason,label,rankings,confRec,PARTNERS,BOWLS,FBS,FCS};
})();
