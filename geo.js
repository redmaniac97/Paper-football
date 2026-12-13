/* Paper Football: geography for travel. Where every city is (latitude/longitude), how far apart two cities are
   (great-circle distance), how long a flight takes, airport names, and the world map projection (the same Natural
   Earth projection as the world map in intl.js, fitted to its 960x500 drawing).
   Flight time: real airline time = distance / cruise speed + 35 minutes for taxi, climb and landing. Game time is
   2.8 minutes per real hour in the air, so Boston to Los Angeles (about 4,200 km, 5h 15m in a 777) takes about
   15 minutes to play, and New York to London about 20. Fast-forward skips to landing any time. */
(function(){
const PF=window.PF=window.PF||{};
/* major US cities (every pro city included), [lat, lon, state] */
const US={'new york':[40.71,-74.01,'NY'],'brooklyn':[40.68,-73.94,'NY'],'queens':[40.73,-73.79,'NY'],'east rutherford':[40.83,-74.1,'NJ'],'buffalo':[42.89,-78.88,'NY'],'orchard park':[42.77,-78.74,'NY'],'boston':[42.36,-71.06,'MA'],'foxborough':[42.07,-71.25,'MA'],
  'miami':[25.76,-80.19,'FL'],'baltimore':[39.29,-76.61,'MD'],'cincinnati':[39.10,-84.51,'OH'],'cleveland':[41.50,-81.69,'OH'],'pittsburgh':[40.44,-79.99,'PA'],'houston':[29.76,-95.37,'TX'],'indianapolis':[39.77,-86.16,'IN'],
  'jacksonville':[30.33,-81.66,'FL'],'nashville':[36.16,-86.78,'TN'],'denver':[39.74,-104.99,'CO'],'kansas city':[39.10,-94.58,'MO'],'las vegas':[36.17,-115.14,'NV'],'los angeles':[34.05,-118.24,'CA'],'hollywood':[34.10,-118.33,'CA'],
  'inglewood':[33.96,-118.35,'CA'],'san diego':[32.72,-117.16,'CA'],'oakland':[37.80,-122.27,'CA'],'dallas':[32.78,-96.80,'TX'],'arlington':[32.74,-97.11,'TX'],'philadelphia':[39.95,-75.17,'PA'],'washington':[38.91,-77.04,'DC'],
  'landover':[38.93,-76.87,'MD'],'chicago':[41.88,-87.63,'IL'],'detroit':[42.33,-83.05,'MI'],'green bay':[44.51,-88.01,'WI'],'milwaukee':[43.04,-87.91,'WI'],'minneapolis':[44.98,-93.27,'MN'],'atlanta':[33.75,-84.39,'GA'],
  'charlotte':[35.23,-80.84,'NC'],'new orleans':[29.95,-90.07,'LA'],'tampa':[27.95,-82.46,'FL'],'phoenix':[33.45,-112.07,'AZ'],'glendale':[33.54,-112.19,'AZ'],'san francisco':[37.77,-122.42,'CA'],'santa clara':[37.35,-121.96,'CA'],
  'seattle':[47.61,-122.33,'WA'],'st. louis':[38.63,-90.20,'MO'],'st louis':[38.63,-90.20,'MO'],'san antonio':[29.42,-98.49,'TX'],'austin':[30.27,-97.74,'TX'],'portland':[45.52,-122.68,'OR'],'salt lake city':[40.76,-111.89,'UT'],
  'sacramento':[38.58,-121.49,'CA'],'san jose':[37.34,-121.89,'CA'],'orlando':[28.54,-81.38,'FL'],'columbus':[39.96,-83.0,'OH'],'memphis':[35.15,-90.05,'TN'],'louisville':[38.25,-85.76,'KY'],'oklahoma city':[35.47,-97.52,'OK'],
  'tulsa':[36.15,-95.99,'OK'],'omaha':[41.26,-95.94,'NE'],'albuquerque':[35.08,-106.65,'NM'],'tucson':[32.22,-110.93,'AZ'],'el paso':[31.76,-106.49,'TX'],'fort worth':[32.73,-97.32,'TX'],'raleigh':[35.77,-78.64,'NC'],
  'richmond':[37.54,-77.44,'VA'],'virginia beach':[36.85,-75.98,'VA'],'birmingham':[33.52,-86.80,'AL'],'honolulu':[21.31,-157.86,'HI'],'anchorage':[61.22,-149.90,'AK'],'boise':[43.62,-116.20,'ID'],'des moines':[41.59,-93.62,'IA'],
  'madison':[43.07,-89.40,'WI'],'ann arbor':[42.28,-83.74,'MI'],'columbia':[34.0,-81.03,'SC'],'knoxville':[35.96,-83.92,'TN'],'baton rouge':[30.45,-91.19,'LA'],'tuscaloosa':[33.21,-87.57,'AL'],'athens':[33.96,-83.38,'GA'],
  'gainesville':[29.65,-82.32,'FL'],'tallahassee':[30.44,-84.28,'FL'],'south bend':[41.68,-86.25,'IN'],'state college':[40.79,-77.86,'PA'],'lincoln':[40.81,-96.70,'NE'],'norman':[35.22,-97.44,'OK'],'eugene':[44.05,-123.09,'OR'],
  'provo':[40.23,-111.66,'UT'],'lubbock':[33.58,-101.86,'TX'],'college station':[30.63,-96.33,'TX'],'melville':[40.79,-73.41,'NY'],'hartford':[41.76,-72.67,'CT'],'providence':[41.82,-71.41,'RI'],'newark':[40.74,-74.17,'NJ'],
  'albany':[42.65,-73.75,'NY'],'syracuse':[43.05,-76.15,'NY'],'rochester':[43.16,-77.61,'NY'],'reno':[39.53,-119.81,'NV'],'spokane':[47.66,-117.43,'WA'],'fresno':[36.75,-119.77,'CA'],'long beach':[33.77,-118.19,'CA'],'anaheim':[33.84,-117.91,'CA'],
  'wichita':[37.69,-97.34,'KS'],'little rock':[34.75,-92.29,'AR'],'jackson':[32.30,-90.18,'MS'],'charleston':[32.78,-79.93,'SC'],'savannah':[32.08,-81.09,'GA'],'norfolk':[36.85,-76.29,'VA'],'burlington':[44.48,-73.21,'VT'],'portland me':[43.66,-70.26,'ME']};
const SMALL=new Set(['melville','orchard park','foxborough','east rutherford','inglewood','landover','green bay','ann arbor','athens','gainesville','tuscaloosa','south bend','state college','norman','provo','lubbock','college station','madison','lincoln','eugene','burlington','portland me','santa clara','glendale','arlington']);
const STATES={AL:[32.8,-86.8],AK:[61.4,-150.0],AZ:[34.2,-111.6],AR:[34.9,-92.4],CA:[36.8,-119.4],CO:[39.0,-105.5],CT:[41.6,-72.7],DE:[39.0,-75.5],DC:[38.9,-77.0],FL:[28.1,-81.7],GA:[32.7,-83.4],HI:[20.8,-156.3],ID:[44.4,-114.6],IL:[40.0,-89.2],
  IN:[39.9,-86.3],IA:[42.0,-93.5],KS:[38.5,-98.4],KY:[37.5,-85.3],LA:[31.0,-92.0],ME:[45.3,-69.2],MD:[39.0,-76.8],MA:[42.3,-71.8],MI:[43.3,-84.5],MN:[45.7,-94.4],MS:[32.7,-89.7],MO:[38.4,-92.5],MT:[47.0,-109.6],NE:[41.5,-99.8],
  NV:[39.3,-116.6],NH:[43.7,-71.6],NJ:[40.1,-74.5],NM:[34.4,-106.1],NY:[42.9,-75.5],NC:[35.6,-79.4],ND:[47.5,-100.5],OH:[40.3,-82.8],OK:[35.6,-97.5],OR:[43.9,-120.6],PA:[40.9,-77.8],RI:[41.7,-71.5],SC:[33.9,-80.9],SD:[44.4,-100.2],
  TN:[35.9,-86.4],TX:[31.5,-99.3],UT:[39.3,-111.7],VT:[44.1,-72.7],VA:[37.5,-78.8],WA:[47.4,-120.5],WV:[38.6,-80.6],WI:[44.6,-89.9],WY:[43.0,-107.6]};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+(high|middle|elementary)( school)?$/,'').replace(/\s+(city)$/,'').trim();
let IX=null;function intlIndex(){if(IX)return IX;IX=new Map();const I=PF.INTL;if(!I)return IX;I.countries.forEach(c=>(c.c||[]).forEach(x=>{const k=norm(x[0]);if(!IX.has(k)||IX.get(k).pop<x[1])IX.set(k,{name:x[0],pop:x[1],lon:x[2],lat:x[3],cc:c.cc,country:c.name})}));return IX}
function hsh(s){let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h}
/* where a city is: {name, lat, lon, state, cc, country, big} */
function where(city,state,cc){const k=norm(city);cc=cc||'US';
  if(cc==='US'||!cc){const u=US[String(city||'').toLowerCase().trim()]||US[k]||(state&&US[k+' '+String(state).toLowerCase()]);if(u)return{name:city,lat:u[0],lon:u[1],state:u[2],cc:'US',country:'United States',big:!SMALL.has(k)};
    const ix=intlIndex().get(k);if(ix&&ix.cc==='US')return{name:city,lat:ix.lat,lon:ix.lon,state:state||'',cc:'US',country:'United States',big:ix.pop>3e5};
    const st=STATES[String(state||'').toUpperCase()];if(st){const h=hsh(k);return{name:city,lat:st[0]+((h%200)-100)/100*0.6,lon:st[1]+(((h>>8)%200)-100)/100*0.8,state,cc:'US',country:'United States',big:false}}}
  const ix=intlIndex().get(k);if(ix&&(!cc||cc==='US'||ix.cc===cc))return{name:ix.name,lat:ix.lat,lon:ix.lon,state:'',cc:ix.cc,country:ix.country,big:ix.pop>5e5};
  if(cc&&PF.INTL){const c=PF.INTL.countries.find(x=>x.cc===cc);if(c&&c.c&&c.c[0])return{name:city,lat:c.c[0][3],lon:c.c[0][2],state:'',cc,country:c.name,big:false}}
  const st=STATES[String(state||'').toUpperCase()]||[39.8,-98.6];return{name:city,lat:st[0],lon:st[1],state:state||'',cc:'US',country:'United States',big:false}}
const R=6371,rad=d=>d*Math.PI/180;
function km(a,b){const dLa=rad(b.lat-a.lat),dLo=rad(b.lon-a.lon),h=Math.sin(dLa/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
/* points along the great circle from a to b (for drawing the route and moving the plane) */
function gc(a,b,t){const p1=[rad(a.lat),rad(a.lon)],p2=[rad(b.lat),rad(b.lon)],d=km(a,b)/R;if(d<1e-6)return{lat:a.lat,lon:a.lon};const A=Math.sin((1-t)*d)/Math.sin(d),B=Math.sin(t*d)/Math.sin(d);
  const x=A*Math.cos(p1[0])*Math.cos(p1[1])+B*Math.cos(p2[0])*Math.cos(p2[1]),y=A*Math.cos(p1[0])*Math.sin(p1[1])+B*Math.cos(p2[0])*Math.sin(p2[1]),z=A*Math.sin(p1[0])+B*Math.sin(p2[0]);
  return{lat:Math.atan2(z,Math.hypot(x,y))*180/Math.PI,lon:Math.atan2(y,x)*180/Math.PI}}
/* Natural Earth projection, fitted to intl.js's 960x500 world map */
function proj(lon,lat){const l=rad(lon),p=rad(lat),p2=p*p,p4=p2*p2;const x=l*(0.8707-0.131979*p2+p4*(-0.013791+p4*(0.003971*p2-0.001529*p4))),y=p*(1.007226+p2*(0.015085+p4*(-0.044475+0.028874*p2-0.005916*p4)));return[480.08+177.45*x,285.64-177.4*y]}
const MIN_PER_HR=2.8;
function flight(a,b,speed){const d=km(a,b),hrs=d/(speed||850)+0.58;return{km:d,mi:d*0.621,hrs,gameMin:Math.max(1.5,hrs*MIN_PER_HR)}}
function hm(h){const H=Math.floor(h),M=Math.round((h-H)*60);return H?`${H}h ${M}m`:`${M}m`}
function airport(w){const n=w.name;if(w.big)return`${n} International Airport`;return w.cc!=='US'?`${n} Airport`:`${n} Regional Airport`}
function code(w){const s=String(w.name).toUpperCase().replace(/[^A-Z]/g,'');return (s.slice(0,1)+s.slice(2,3)+s.slice(-1)||'APT').padEnd(3,'X').slice(0,3)}
/* places to fly that aren't on your schedule */
const POPULAR=[['New York','NY','US'],['Los Angeles','CA','US'],['Chicago','IL','US'],['Miami','FL','US'],['Las Vegas','NV','US'],['Honolulu','HI','US'],['Seattle','WA','US'],['Boston','MA','US'],['Dallas','TX','US'],['Atlanta','GA','US'],
  ['London','','GB'],['Paris','','FR'],['Dubai','','AE'],['Tokyo','','JP'],['Mexico City','','MX'],['Toronto','','CA'],['Rome','','IT'],['Istanbul','','TR'],['Cairo','','EG'],['Kabul','','AF'],['Baghdad','','IQ'],['Riyadh','','SA'],['Sydney','','AU'],['Rio de Janeiro','','BR'],['Seoul','','KR'],['Lagos','','NG'],['Mumbai','','IN']];
/* planes: cruise speed km/h, range km, seats, and how to draw it (len m, engines, wide body, double deck, props) */
const PLANES={c172:{spd:226,rng:1180,len:8.3,eng:0,prop:1,seats:4},pc12:{spd:528,rng:3400,len:14.4,eng:0,prop:1,tprop:1,seats:9},phenom:{spd:839,rng:3650,len:15.6,eng:2,tail:1,seats:8},cj4:{spd:835,rng:3700,len:16.3,eng:2,tail:1,seats:9},
  chall:{spd:870,rng:5900,len:20.9,eng:2,tail:1,seats:10},g650:{spd:956,rng:12960,len:30.4,eng:2,tail:1,seats:13},global:{spd:950,rng:14260,len:33.8,eng:2,tail:1,seats:17},g700:{spd:956,rng:13890,len:33.5,eng:2,tail:1,seats:19},
  b737:{spd:839,rng:11000,len:39.5,eng:2,seats:40},a320:{spd:833,rng:11100,len:37.6,eng:2,seats:40},b787:{spd:903,rng:14140,len:62.8,eng:2,wide:1,seats:290},a350:{spd:903,rng:15000,len:66.8,eng:2,wide:1,seats:315},
  b777:{spd:892,rng:13650,len:73.9,eng:2,wide:1,big:1,seats:396},a380:{spd:903,rng:15000,len:72.7,eng:4,wide:1,deck2:1,seats:555},skypalace:{spd:1000,rng:1e9,len:88,eng:4,wide:1,deck2:1,deck3:1,seats:900},h_r44:{spd:210,rng:560,len:8.96,heli:1,blades:2,seats:4},h_407:{spd:246,rng:624,len:12.7,heli:1,blades:4,seats:6},h_h135:{spd:254,rng:635,len:12.2,heli:1,blades:4,seats:7},h_aw139:{spd:306,rng:1250,len:16.7,heli:1,blades:5,wheels:1,seats:15},h_uh60:{spd:294,rng:590,len:19.8,heli:1,blades:4,wheels:1,mil:1,seats:11},h_ch47:{spd:302,rng:740,len:30.1,heli:1,blades:3,tandem:1,wheels:1,mil:1,seats:33},atr72:{spd:510,rng:1500,len:27.2,eng:0,prop:1,tprop:1,seats:70},crj900:{spd:830,rng:2900,len:36.2,eng:2,tail:1,seats:90},connie:{spd:500,rng:8000,len:29,eng:0,prop:1,seats:60},jenny:{spd:120,rng:280,len:8.3,eng:0,prop:1,seats:2},trimotor:{spd:180,rng:900,len:15.3,eng:0,prop:1,seats:12},cub:{spd:120,rng:350,len:6.8,eng:0,prop:1,seats:2},beech18:{spd:330,rng:1700,len:10.4,eng:0,prop:1,seats:8},dc3:{spd:333,rng:2400,len:19.7,eng:0,prop:1,seats:21},lear23:{spd:830,rng:2900,len:13.2,eng:2,tail:1,seats:6},jetstar:{spd:885,rng:4800,len:18.4,eng:2,tail:1,seats:10},g2:{spd:930,rng:6000,len:24.4,eng:2,tail:1,seats:14},b707:{spd:900,rng:9300,len:46.6,eng:4,seats:60},h_bell47:{spd:150,rng:400,len:9.6,heli:1,blades:2,seats:2},h_huey:{spd:200,rng:500,len:17.4,heli:1,blades:2,mil:1,seats:12},charter:{spd:850,rng:6500,len:39.5,eng:2,seats:120},airline:{spd:880,rng:15000,len:63,eng:2,wide:1,seats:300}};
const BOATS={canoe:{spd:3,len:5},rowboat:{spd:3,len:4},runabout:{spd:20,len:7.5},steamyacht:{spd:12,len:45},jetski:{spd:22,len:3.3},bass:{spd:18,len:6},speed:{spd:30,len:9},sail:{spd:9,len:11,sail:1},cat:{spd:12,len:14,cat:1},yacht:{spd:16,len:24},super:{spd:14,len:90}};
/* ---------- every US town on the map (tgeo.js): find the next town over in any direction ---------- */
let TI=null;
/* a few towns whose census point is far from the real town */
const LLFIX={'Duluth|MN':[46.7867,-92.1005]};
function townIndex(){if(TI)return TI;const T=PF.TOWNS||{},LL=PF.TLL||{},P=PF.TPOP||{},all=[],grid=new Map(),byName=new Map();
  for(const st in LL)for(const c in LL[st]){const ns=(T[st]&&T[st][c]||'').split('|'),ps=(P[st]&&P[st][c]||'').split('|'),ls=LL[st][c].split('|');
    ls.forEach((e,i)=>{if(!e||!ns[i])return;const [a,b]=e.split(','),fx=LLFIX[ns[i]+'|'+st],lat=fx?fx[0]:parseInt(a,36)/1000-90,lon=fx?fx[1]:parseInt(b,36)/1000-180,o={n:ns[i],st,c,lat,lon,pop:parseInt(ps[i],36)||0};all.push(o);
      const k=Math.floor(lat*4)+','+Math.floor(lon*4);let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(o);const nk=ns[i].toLowerCase()+'|'+st;const ex=byName.get(nk);if(!ex||ex.pop<o.pop)byName.set(nk,o)})}
  const W=PF.WT||{};for(const cc in W){const [ns,ls,ps,rg,ri]=W[cc],N=ns.split('|'),Ls=ls.split('|'),Ps=ps.split('|'),RG=(rg||'').split('|'),RI=(ri||'').split('|');
    for(let i=0;i<N.length;i++){const e=Ls[i];if(!e)continue;const [a,b]=e.split(','),lat=parseInt(a,36)/1000-90,lon=parseInt(b,36)/1000-180,o={n:N[i],st:cc,cc,c:RI[i]!==''&&RI[i]!=null?RG[parseInt(RI[i],36)]||'':'',lat,lon,pop:parseInt(Ps[i],36)||0};all.push(o);
      const k=Math.floor(lat*4)+','+Math.floor(lon*4);let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(o);const nk=N[i].toLowerCase()+'|'+cc;const ex=byName.get(nk);if(!ex||ex.pop<o.pop)byName.set(nk,o)}}
  return TI={all,grid,byName}}
/* a town outside the US, by name and country code */
function townAtW(name,cc){if(!PF.WT)return null;if(/^jerusalem$/i.test(String(name||'').trim()))name='Al-Quds';const I=townIndex(),k=String(name||'').toLowerCase()+'|'+String(cc||'').toUpperCase();let o=I.byName.get(k);if(o)return o;
  const w=where(name,'',cc);if(!w||w.cc!==cc)return null;let best=null,bd=1e9;const la=Math.floor(w.lat*4),lo=Math.floor(w.lon*4);for(let i=la-1;i<=la+1;i++)for(let j=lo-1;j<=lo+1;j++){const g=I.grid.get(i+','+j);if(g)g.forEach(x=>{if(x.cc!==cc)return;const d=(x.lat-w.lat)**2+(x.lon-w.lon)**2;if(d<bd){bd=d;best=x}})}
  return best&&bd<0.01?best:{n:name,st:cc,cc,c:'',lat:w.lat,lon:w.lon,pop:0}}
/* other spellings people use for the same city */
const TOWN_ALIAS={makkah:'Mecca','makkah al-mukarramah':'Mecca','mecca al-mukarramah':'Mecca',madinah:'Medina','al-madinah':'Medina','madinah al-munawwarah':'Medina','al madinah':'Medina',jerusalem:'Al-Quds','al quds':'Al-Quds',alquds:'Al-Quds'};
function townAny(name,st,cc){const al=TOWN_ALIAS[String(name||'').toLowerCase().trim()];if(al&&cc&&cc!=='US')name=al;return(!cc||cc==='US')?townAt(name,st):townAtW(name,cc)}
/* provinces and their towns (outside the US) */
function worldRegions(cc){const W=PF.WT&&PF.WT[cc];return W&&W[3]?W[3].split('|').filter(Boolean).sort():[]}
function worldTowns(cc,region,max){const W=PF.WT&&PF.WT[cc];if(!W)return[];const N=W[0].split('|'),RG=(W[3]||'').split('|'),RI=(W[4]||'').split('|'),ri=region?RG.indexOf(region):-1,out=[];
  for(let i=0;i<N.length&&out.length<(max||200);i++){if(ri>=0&&parseInt(RI[i],36)!==ri)continue;out.push(N[i])}return out}
function townAt(name,st){if(!PF.TLL)return null;const I=townIndex();const o=I.byName.get(String(name||'').toLowerCase()+'|'+String(st||'').toUpperCase());if(o)return o;
  const w=where(name,st,'US');return w&&w.cc==='US'?{n:name,st:w.state||st,c:'',lat:w.lat,lon:w.lon,pop:0}:null}
const kmXY=(a,b)=>{const ky=111.2,kx=111.2*Math.cos((a.lat+b.lat)/2*Math.PI/180);return[(b.lon-a.lon)*kx,(b.lat-a.lat)*ky]};
/* the closest town whose direction is within ±45° of the compass bearing (0 = north, 90 = east) */
function nextTown(from,bearing,skip){if(!from||!PF.TLL)return null;const I=townIndex(),out=[],la=Math.floor(from.lat*4),lo=Math.floor(from.lon*4);
  for(let r=1;r<=6&&!out.length;r++){out.length=0;for(let i=la-r;i<=la+r;i++)for(let j=lo-r;j<=lo+r;j++){const g=I.grid.get(i+','+j);if(!g)continue;for(const o of g){if(o.n===from.n&&o.st===from.st)continue;if(skip&&skip.has(o.n+'|'+o.st))continue;
      const [dx,dy]=kmXY(from,o),d=Math.hypot(dx,dy);if(d<0.4||d>r*28+10)continue;let ad=Math.abs(((Math.atan2(dx,dy)*180/Math.PI-bearing)%360+540)%360-180);if(ad>45)continue;out.push({o,d,ad,sc:d*(1+(ad/40)**2)-Math.log10(o.pop+10)*0.15})}}}
  out.sort((x,y)=>x.sc-y.sc);return out.length?{...out[0].o,km:out[0].d,bearing:Math.round(Math.atan2(...kmXY(from,out[0].o))*180/Math.PI)}:null}
/* ---------- real US airports (airports.js), placed in the towns they sit in ---------- */
let APX=null;function apIndex(){if(APX)return APX;const by=new Map(),all=(PF.US_AIRPORTS||[]).map(a=>({name:a[0],code:a[1],lat:a[2],lon:a[3],large:!!a[4],intl:!!a[5],town:a[6],st:a[7],county:a[8],airline:!!a[9],cc:'US'})).concat((PF.W_AIRPORTS||[]).map(a=>({name:a[0],code:a[1],lat:a[2],lon:a[3],large:!!a[4],intl:!!a[5],town:a[6],st:a[7],county:'',airline:!!a[8],cc:a[7]})));
  all.forEach(a=>{const k=a.town.toLowerCase()+'|'+a.st;let l=by.get(k);if(!l)by.set(k,l=[]);l.push(a)});by.forEach(l=>l.sort((x,y)=>(y.large-x.large)||(y.airline-x.airline)));return APX={all,by}}
function airportsIn(name,st){if(!PF.US_AIRPORTS)return null;return apIndex().by.get(String(name||'').toLowerCase()+'|'+String(st||'').toUpperCase())||[]}
function nearestAirport(lat,lon,o={}){if(!PF.US_AIRPORTS)return null;let best=null,bd=1e9;apIndex().all.forEach(a=>{if(o.intl&&!a.intl)return;if(o.airline&&!a.airline)return;const [dx,dy]=kmXY({lat,lon},a),d=Math.hypot(dx,dy);if(d<bd){bd=d;best=a}});return best?{...best,km:bd}:null}
PF.GEO={townAtW,townAny,worldRegions,worldTowns,PLANES,BOATS,where,km,gc,proj,flight,hm,airport,code,POPULAR,MIN_PER_HR,norm,townIndex,townAt,nextTown,airportsIn,nearestAirport,apIndex};
})();

/* Islamic dates (Umm al-Qura calendar, the one Saudi Arabia uses): Ramadan, Eid al-Fitr and Eid al-Adha on their real dates every year.
   Uses the device's own calendar when it has it; otherwise a built-in table for 2020-2050. Local moon sightings can differ by a day. */
(function(){const TB={"2020":"r4.24 f5.24 a7.31","2021":"r4.13 f5.13 a7.20","2022":"r4.2 f5.2 a7.9","2023":"r3.23 f4.21 a6.28","2024":"r3.11 f4.10 a6.16","2025":"r3.1 f3.30 a6.6","2026":"r2.18 f3.20 a5.27","2027":"r2.8 f3.9 a5.16","2028":"r1.28 f2.26 a5.5","2029":"r1.16 f2.14 a4.24","2030":"r1.5 f2.4 a4.13 r12.26","2031":"f1.24 a4.2 r12.16","2032":"f1.14 a3.22 r12.4","2033":"f1.3 a3.12 r11.23 f12.23","2034":"a3.1 r11.12 f12.12","2035":"a2.19 r11.1 f12.1","2036":"a2.8 r10.21 f11.19","2037":"a1.27 r10.10 f11.9","2038":"a1.16 r9.30 f10.29","2039":"a1.5 r9.19 f10.19 a12.26","2040":"r9.8 f10.7 a12.15","2041":"r8.28 f9.27 a12.4","2042":"r8.17 f9.16 a11.23","2043":"r8.6 f9.5 a11.12","2044":"r7.26 f8.24 a11.1","2045":"r7.16 f8.14 a10.21","2046":"r7.5 f8.4 a10.11","2047":"r6.25 f7.24 a9.30","2048":"r6.13 f7.13 a9.19","2049":"r6.2 f7.2 a9.8","2050":"r5.22 f6.21 a8.28"};let F=null;try{F=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});const p=F.formatToParts(new Date(2026,2,20));if(!p.some(x=>x.type==='month'&&+x.value===10))F=null}catch(e){F=null}
  const ev=y=>{const s=TB[y];return s?s.split(' ').map(t=>{const [m,d]=t.slice(1).split('.').map(Number);return{k:t[0],d:new Date(y,m-1,d)}}):[]};
  const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),DAY=864e5;
  function hijri(d){d=day0(d);if(F){const p={};F.formatToParts(new Date(d.getTime()+12*36e5)).forEach(x=>p[x.type]=+x.value);if(p.month)return{m:p.month,day:p.day}}
    const L=ev(d.getFullYear()-1).concat(ev(d.getFullYear()));let best=null;L.forEach(e=>{if(e.d<=d&&(!best||e.d>best.d))best=e});if(!best)return null;const n=Math.round((d-best.d)/DAY);
    if(best.k==='r')return{m:9,day:n+1};if(best.k==='f')return n<29?{m:10,day:n+1}:{m:11,day:n-28};return n<4?{m:12,day:10+n}:{m:12,day:Math.min(29,10+n)}}
  function events(y){const out=[];for(let d=new Date(y,0,1);d.getFullYear()===y;d=new Date(d.getTime()+DAY)){const h=hijri(d);if(!h)continue;if(h.m===9&&h.day===1)out.push({k:'r',d});if(h.m===10&&h.day===1)out.push({k:'f',d});if(h.m===12&&h.day===9)out.push({k:'arafah',d});if(h.m===12&&h.day===10)out.push({k:'a',d})}return out}
  const memo={};function eventsY(y){return memo[y]||(memo[y]=events(y))}
  function info(d){const h=hijri(d)||{};return{h,ramadan:h.m===9,rDay:h.m===9?h.day:0,lastTen:h.m===9&&h.day>=21,eidFitr:h.m===10&&h.day<=3,eidAdha:h.m===12&&h.day>=10&&h.day<=13,arafah:h.m===12&&h.day===9,eidDay:h.m===10&&h.day<=3?h.day:h.m===12&&h.day>=10&&h.day<=13?h.day-9:0}}
  (window.PF=window.PF||{}).HIJRI={hijri,events:eventsY,info}})();
