/* Paper Football: Real World. Real roads, buildings, water, woods and parks from OpenStreetMap, built in 3D, and your
   career's first person on top of it: your home, school, stadium and every place from the game, on real buildings.
   Map data: OpenStreetMap contributors (ODbL), cut into vector tiles by OpenMapTiles and served by OpenFreeMap.

   The whole world: the game reads OpenFreeMap's tiles, which cover the whole planet. Wherever the game is allowed to
   reach the internet (an app, its own website), it streams them live, a few around you at a time. Inside Claude an
   artifact may only load its own files, so the copy carries a baked region (tiles/index.json says which) and falls
   back to the old made-up town everywhere else.

   Phones: only the 3×3 tiles around you are loaded; each tile is a handful of merged meshes; trees only near you;
   fog hides the edge. */
(function(){
const PF=window.PF=window.PF||{};
const Z=14,EXT=4096;
const SRC={tilejson:'https://tiles.openfreemap.org/planet',remote:null,index:null,packs:new Map()};
let probe=null;
function probeRemote(){if(probe)return probe;probe=new Promise(res=>{let done=false;const to=setTimeout(()=>{if(!done){done=true;probe=null;res(false)}},12000);
  try{fetch(SRC.tilejson).then(r=>r.ok?r.json():null).then(j=>{if(done)return;done=true;clearTimeout(to);if(j&&j.tiles&&j.tiles[0]){SRC.remote=j.tiles[0];res(true)}else res(false)}).catch(()=>{if(!done){done=true;clearTimeout(to);probe=null;res(false)}})}catch(e){done=true;res(false)}});return probe}
let idxP=null;function loadIndex(){if(idxP)return idxP;idxP=fetch('tiles/index.json').then(r=>r.ok?r.json():null).then(j=>{SRC.index=j;return j}).catch(()=>null);return idxP}
setTimeout(()=>{loadIndex();probeRemote()},1500);

const lon2x=(lon)=>(lon+180)/360*Math.pow(2,Z),lat2y=(lat)=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*Math.pow(2,Z);
function covers(lat,lon){if(lat==null||lon==null)return false;if(SRC.remote)return true;const I=SRC.index;if(!I)return false;const x=Math.floor(lon2x(lon)),y=Math.floor(lat2y(lat)),b=I.bbox;return x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3]}
function hasTile(x,y){if(SRC.remote)return true;const I=SRC.index;if(!I)return false;const b=I.bbox;return x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3]}

/* ---------- reading a vector tile (Mapbox Vector Tile, protobuf) ---------- */
function PBF(buf){this.b=buf;this.p=0;this.e=buf.length}
PBF.prototype.v=function(){let r=0,s=0,b;do{b=this.b[this.p++];if(s<28)r|=(b&0x7f)<<s;else r+=(b&0x7f)*Math.pow(2,s);s+=7}while(b>=0x80);return r};
PBF.prototype.sub=function(){const n=this.v(),q=new PBF(this.b);q.p=this.p;q.e=this.p+n;this.p+=n;return q};
PBF.prototype.str=function(){const n=this.v(),s=new TextDecoder().decode(this.b.subarray(this.p,this.p+n));this.p+=n;return s};
PBF.prototype.skip=function(t){if(t===0)this.v();else if(t===1)this.p+=8;else if(t===2){const n=this.v();this.p+=n}else if(t===5)this.p+=4};
function value(q){let v=null;const dv=new DataView(q.b.buffer,q.b.byteOffset);while(q.p<q.e){const k=q.v(),f=k>>3,t=k&7;
  if(f===1)v=q.str();else if(f===2){v=dv.getFloat32(q.p,true);q.p+=4}else if(f===3){v=dv.getFloat64(q.p,true);q.p+=8}else if(f===4||f===5)v=q.v();else if(f===6){const n=q.v();v=(n>>>1)^-(n&1)}else if(f===7)v=!!q.v();else q.skip(t)}return v}
function decodeTile(u8){const q=new PBF(u8),out={};
  while(q.p<q.e){const k=q.v();if(k>>3!==3){q.skip(k&7);continue}const L=q.sub();let name='',ext=4096;const keys=[],vals=[],feats=[];
    while(L.p<L.e){const k2=L.v(),f=k2>>3,t=k2&7;if(f===1)name=L.str();else if(f===2)feats.push(L.sub());else if(f===3)keys.push(L.str());else if(f===4)vals.push(value(L.sub()));else if(f===5)ext=L.v();else L.skip(t)}
    out[name]=feats.map(F=>{let type=0,tags=null,geom=null;while(F.p<F.e){const k3=F.v(),f=k3>>3,t=k3&7;if(f===2)tags=F.sub();else if(f===3)type=F.v();else if(f===4)geom=F.sub();else F.skip(t)}
      const props={};if(tags)while(tags.p<tags.e){const a=tags.v(),b=tags.v();props[keys[a]]=vals[b]}
      const parts=[];if(geom){let x=0,y=0,cur=null;while(geom.p<geom.e){const c=geom.v(),cmd=c&7,n=c>>3;
        if(cmd===1||cmd===2){for(let i=0;i<n;i++){const dx=geom.v(),dy=geom.v();x+=(dx>>>1)^-(dx&1);y+=(dy>>>1)^-(dy&1);if(cmd===1){cur=[];parts.push(cur)}cur.push(x*4096/ext,y*4096/ext)}}
        else if(cmd===7&&cur)cur.closed=true}}
      return {type,props,parts}})}
  return out}
function polys(parts){const out=[];let cur=null;for(const r of parts){let a=0;for(let i=0,n=r.length;i<n;i+=2){const j=(i+2)%n;a+=r[i]*r[j+1]-r[j]*r[i+1]}if(a>0){cur={outer:r,holes:[]};out.push(cur)}else if(cur&&a<0)cur.holes.push(r)}return out}

/* ---------- getting a tile: live from OpenFreeMap when allowed, else from this game's packs ---------- */
const b64=t=>{const bin=atob(t),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
/* a pack holds a 4×4 block of tiles inside a WebAssembly custom section ("pftiles"): count, then x, y, length, bytes */
function unpack(ab){const u=new Uint8Array(ab),m=new Map();if(u.length<9||u[0]!==0||u[1]!==0x61)return m;let p=8;const leb=()=>{let r=0,s=0,b;do{b=u[p++];r|=(b&0x7f)<<s;s+=7}while(b&0x80);return r>>>0};
  while(p<u.length){const id=u[p++],size=leb(),end=p+size;if(id===0){const nl=leb(),nm=new TextDecoder().decode(u.subarray(p,p+nl));p+=nl;if(nm==='pftiles'){const dv=new DataView(ab,p);let q=0;const n=dv.getUint32(q,true);q+=4;for(let i=0;i<n;i++){const x=dv.getUint32(q,true),y=dv.getUint32(q+4,true),l=dv.getUint32(q+8,true);q+=12;m.set(x+','+y,u.subarray(p+q,p+q+l));q+=l}}}p=end}return m}
function pack(px,py){const k=px+','+py;if(SRC.packs.has(k))return SRC.packs.get(k);const p=fetch('tiles/p/'+px+'_'+py+'.wasm').then(r=>r.ok?r.arrayBuffer():null).then(ab=>ab?unpack(ab):new Map()).catch(()=>new Map());SRC.packs.set(k,p);
  if(SRC.packs.size>12){const first=SRC.packs.keys().next().value;SRC.packs.delete(first)}return p}
function fetchTile(x,y){if(SRC.remote)return fetch(SRC.remote.replace('{z}',Z).replace('{x}',x).replace('{y}',y)).then(r=>{if(r.status===204)return new Uint8Array(0);if(!r.ok)throw new Error('tile '+r.status);return r.arrayBuffer().then(a=>new Uint8Array(a))});
  const sh=Z-(SRC.index&&SRC.index.pz||12),px=x>>sh,py=y>>sh;return pack(px,py).then(m=>m.get(x+','+y)||new Uint8Array(0))}

/* ---------- helpers ---------- */
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
function rnd(seed){let s=seed>>>0||1;return()=>{s=Math.imul(s^(s>>>15),2246822507);s=Math.imul(s^(s>>>13),3266489909);s^=s>>>16;return (s>>>0)/4294967296}}
function clipLine(pts,lo,hi){const out=[];let cur=null;for(let i=2;i<pts.length;i+=2){let x0=pts[i-2],y0=pts[i-1],x1=pts[i],y1=pts[i+1];let t0=0,t1=1;const dx=x1-x0,dy=y1-y0;let ok=true;
  for(const [p,q] of [[-dx,x0-lo],[dx,hi-x0],[-dy,y0-lo],[dy,hi-y0]]){if(p===0){if(q<0){ok=false;break}}else{const r=q/p;if(p<0){if(r>t1){ok=false;break}if(r>t0)t0=r}else{if(r<t0){ok=false;break}if(r<t1)t1=r}}}
  if(!ok){cur=null;continue}const ax=x0+dx*t0,ay=y0+dy*t0,bx=x0+dx*t1,by=y0+dy*t1;if(!cur||t0>0){cur=[ax,ay];out.push(cur)}cur.push(bx,by);if(t1<1)cur=null}return out}
function clipPoly(r,lo,hi){let pts=[];for(let i=0;i<r.length;i+=2)pts.push([r[i],r[i+1]]);
  for(const [ax,s] of [[0,1],[0,-1],[1,1],[1,-1]]){const lim=s>0?lo:hi,ins=p=>s>0?p[ax]>=lim:p[ax]<=lim,o=[];for(let i=0;i<pts.length;i++){const P=pts[i],Q=pts[(i+1)%pts.length],a=ins(P),b=ins(Q);if(a)o.push(P);if(a!==b){const t=(lim-P[ax])/(Q[ax]-P[ax]);o.push([P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t])}}pts=o;if(!pts.length)break}
  const f=[];pts.forEach(p=>f.push(p[0],p[1]));return f}
function inPoly(o,x,z){let inside=false;for(let a=0,n=o.length/2,k=n-1;a<n;k=a++){const xa=o[a*2],za=o[a*2+1],xb=o[k*2],zb=o[k*2+1];if(((za>z)!==(zb>z))&&(x<(xb-xa)*(z-za)/(zb-za)+xa))inside=!inside}return inside}
function polyDist(o,x,z){let best=1e9;for(let a=0,n=o.length/2,k=n-1;a<n;k=a++){const xa=o[a*2],za=o[a*2+1],dx=o[k*2]-xa,dz=o[k*2+1]-za,L=dx*dx+dz*dz||1;let u=((x-xa)*dx+(z-za)*dz)/L;u=Math.max(0,Math.min(1,u));best=Math.min(best,Math.hypot(xa+dx*u-x,za+dz*u-z))}return inPoly(o,x,z)?0:best}
const fmtH=h=>{h=((h%24)+24)%24;const H=Math.floor(h),m=Math.floor((h-H)*60);return (H%12||12)+':'+String(m).padStart(2,'0')+(H<12?' AM':' PM')};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- the world ---------- */
let LOOK=null,T,ren,sc,cam,area,S,ox,oy,tiles=new Map(),raf=0,root=null,me=null,car=null,inCar=false,keys={},joy={x:0,y:0},run=false,yaw=0,pitch=0.32,camD=7,nameEl,live=false,lastName='',lastT=0,loadQ=[],loading=0,mats=null,OPT={},CTX=null,G=null;
const ROADW={motorway:14,trunk:12,primary:11,secondary:9.5,tertiary:8,minor:6.6,service:4.2,track:3,path:1.8,raceway:8,busway:7,rail:3,transit:3,bridge:7,pier:4,ferry:0};
const GROUND={wood:'#4f7a3a',forest:'#4f7a3a',grass:'#86ad5c',meadow:'#93b465',scrub:'#7d9a55',farmland:'#a9b86b',wetland:'#6f9070',sand:'#e3d3a0',beach:'#e8dcaa',rock:'#9a9a92',ice:'#eef4f8',recreation_ground:'#7fb158',golf_course:'#7dbb5a',park:'#7fb158',residential:'#9dbb73',commercial:'#b9b3a6',industrial:'#aaa59c',retail:'#bdb6a8',cemetery:'#8fae6a',pitch:'#5fa64a',playground:'#c9b98f',school:'#b8b08f',stadium:'#6fae55',hospital:'#c8b8b0',railway:'#a39d92',quarry:'#b5ab98',garages:'#a7a198',university:'#b8b08f',college:'#b8b08f',kindergarten:'#c9b98f',nature_reserve:'#5d8a45',protected_area:'#5d8a45',national_park:'#5d8a45'};
const WALLS=['#f4efe4','#ece4d2','#f7f4ec','#e2d7c1','#d8ccb6','#cfc6b6','#e9e3d6','#dcd6ca','#f1e8d4','#c7a98c','#b9705a','#e3d6bb','#f5f1e6','#d4dbe0'];
const ROOFS=['#4a4f58','#5b4a42','#3f4652','#6b5d55','#55585f','#7a5f4c','#48505a'];
function mercM(){const lat=Math.atan(Math.sinh(Math.PI*(1-2*oy/Math.pow(2,Z))));return 40075016.7*Math.cos(lat)/Math.pow(2,Z)}
const toW=(tx,ty,px,py)=>[((tx-ox)*EXT+px)*S/EXT,((ty-oy)*EXT+py)*S/EXT];
function makeMats(){const M=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
  return {bld:new T.MeshLambertMaterial({vertexColors:true}),road:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),
    ground:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),water:M('#3f7fb5',{side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    trunk:M('#6b4a2e'),crown:M('#3f6f2e')}}
function addBuilding(B,ring,holes,h0,h1,seed){const r=rnd(seed),wc=new T.Color(WALLS[Math.floor(r()*WALLS.length)]),rc=new T.Color(h1>14?'#7d8590':ROOFS[Math.floor(r()*ROOFS.length)]),shade=0.92+r()*0.12;wc.multiplyScalar(shade);
  const V2=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));if(o.length>2&&o[0].equals(o[o.length-1]))o.pop();return o};
  const c=V2(ring),hs=holes.map(V2);if(c.length<3)return;let f;try{f=T.ShapeUtils.triangulateShape(c,hs)}catch(e){return}const all=c.concat(...hs);
  for(const t of f)for(const k of [t[0],t[2],t[1]]){B.p.push(all[k].x,h1,all[k].y);B.n.push(0,1,0);B.c.push(rc.r,rc.g,rc.b)}
  const wall=(L)=>{for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz);if(l<0.01)continue;let nx=-dz/l,nz=dx/l;
    const q=[[a.x,h0,a.y],[b.x,h0,b.y],[b.x,h1,b.y],[a.x,h0,a.y],[b.x,h1,b.y],[a.x,h1,a.y]],lit=0.8+0.2*Math.max(0,nx*0.5+nz*0.33+0.4);
    for(const v of q){B.p.push(v[0],v[1],v[2]);B.n.push(nx,0,nz);B.c.push(wc.r*lit,wc.g*lit,wc.b*lit)}}};
  const sgn=L=>{let a=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];a+=p.x*q.y-q.x*p.y}return a};
  [c,...hs].forEach((L,i)=>{const s=sgn(L);wall(i===0?(s>0?L:L.slice().reverse()):(s<0?L:L.slice().reverse()))})}
function addFlat(Gm,ring,holes,y,col){const V2=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));return o};const c=V2(ring);if(c.length<3)return;const hs=holes.map(V2).filter(h=>h.length>2);let f;try{f=T.ShapeUtils.triangulateShape(c,hs)}catch(e){return}const all=c.concat(...hs),cc=col?new T.Color(col):null;
  for(const t of f){for(const k of [t[0],t[2],t[1]]){Gm.p.push(all[k].x,y,all[k].y);Gm.n.push(0,1,0);cc&&Gm.c.push(cc.r,cc.g,cc.b)}}return f.map(t=>[all[t[0]],all[t[1]],all[t[2]]])}
function addRibbon(R,pts,w,y,col){const n=pts.length/2;if(n<2)return;const cc=new T.Color(col),L=[],Rt=[];
  for(let i=0;i<n;i++){const px=pts[i*2],pz=pts[i*2+1];let dx=0,dz=0;if(i>0){const a=Math.hypot(px-pts[i*2-2],pz-pts[i*2-1])||1;dx+=(px-pts[i*2-2])/a;dz+=(pz-pts[i*2-1])/a}if(i<n-1){const a=Math.hypot(pts[i*2+2]-px,pts[i*2+3]-pz)||1;dx+=(pts[i*2+2]-px)/a;dz+=(pts[i*2+3]-pz)/a}
    const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;let k=1;if(i>0&&i<n-1){const a=Math.hypot(px-pts[i*2-2],pz-pts[i*2-1])||1,cos=((px-pts[i*2-2])/a)*dx+((pz-pts[i*2-1])/a)*dz;k=Math.min(2.2,1/Math.max(0.3,cos))}
    const ox2=-dz*w/2*k,oz2=dx*w/2*k;L.push([px+ox2,pz+oz2]);Rt.push([px-ox2,pz-oz2])}
  for(let i=0;i<n-1;i++){const q=[L[i],Rt[i+1],Rt[i],L[i],L[i+1],Rt[i+1]];for(const v of q){R.p.push(v[0],y,v[1]);R.n.push(0,1,0);R.c.push(cc.r,cc.g,cc.b)}}
  if(w>2)for(const e of [0,n-1]){const cx=pts[e*2],cz=pts[e*2+1];for(let s=0;s<8;s++){const a0=s/8*Math.PI*2,a1=(s+1)/8*Math.PI*2;R.p.push(cx,y,cz,cx+Math.cos(a1)*w/2,y,cz+Math.sin(a1)*w/2,cx+Math.cos(a0)*w/2,y,cz+Math.sin(a0)*w/2);R.n.push(0,1,0,0,1,0,0,1,0);for(let k=0;k<3;k++)R.c.push(cc.r,cc.g,cc.b)}}}
function meshOf(Gm,mat){if(!Gm.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Gm.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(Gm.n,3));if(Gm.c&&Gm.c.length)g.setAttribute('color',new T.Float32BufferAttribute(Gm.c,3));g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;return m}

function buildTile(tx,ty,data){const grp=new T.Group(),B={p:[],n:[],c:[]},R={p:[],n:[],c:[]},Gd={p:[],n:[],c:[]},W={p:[],n:[]},col=[],names=[],wood=[],occ=[],pois=[],areas=[];
  const W2=(r)=>{const o=[];for(let i=0;i<r.length;i+=2){const w=toW(tx,ty,r[i],r[i+1]);o.push(w[0],w[1])}return o};
  const ground=(layer,key,y)=>(data[layer]||[]).forEach(f=>{if(f.type!==3)return;const k=f.props[key]||f.props.class,sub=f.props.subclass,colr=GROUND[sub]||GROUND[k];if(!colr)return;
    polys(f.parts).forEach(P=>{const o=clipPoly(P.outer,0,EXT);if(o.length<6)return;const ow=W2(o),tris=addFlat(Gd,ow,P.holes.map(h=>W2(clipPoly(h,0,EXT))),y,colr);if(tris&&(k==='wood'||k==='forest'||sub==='wood'||sub==='forest'))wood.push(...tris);if(k==='stadium'||k==='pitch'||k==='school'||k==='college'||k==='university')areas.push({k,o:ow})})});
  ground('landuse','class',0.02);ground('landcover','class',0.04);ground('park','class',0.03);
  (data.water||[]).forEach(f=>{if(f.type!==3)return;polys(f.parts).forEach(P=>{const o=clipPoly(P.outer,0,EXT);if(o.length<6)return;addFlat(W,W2(o),P.holes.map(h=>W2(clipPoly(h,0,EXT))),f.props.class==='swimming_pool'?0.12:0.07)})});
  const rl=(data.transportation||[]).filter(f=>f.type===2&&f.props.brunnel!=='tunnel'&&ROADW[f.props.class]);
  rl.sort((a,b)=>(ROADW[a.props.class]||0)-(ROADW[b.props.class]||0));
  rl.forEach(f=>{const cl=f.props.class,w=ROADW[cl],path=cl==='path'||cl==='track',rail=cl==='rail'||cl==='transit',y=(f.props.brunnel==='bridge'?0.6:0.1)+(path?0:w*0.002);
    f.parts.forEach(pp=>clipLine(pp,0,EXT).forEach(seg=>{const P=W2(seg);addRibbon(R,P,w,y,path?(f.props.subclass==='footway'||f.props.subclass==='pedestrian'?'#cfc6b4':'#b9a27c'):rail?'#6d655c':cl==='service'?'#55585e':'#44474d');if(!path&&!rail)occ.push([P,w]);if(w>=8&&f.props.brunnel!=='bridge')addRibbon(R,P,0.22,y+0.015,cl==='motorway'||cl==='trunk'?'#f2f2ea':'#e8c547')}))});
  (data.transportation_name||[]).forEach(f=>{if(!f.props.name)return;f.parts.forEach(pp=>clipLine(pp,0,EXT).forEach(seg=>names.push([W2(seg),f.props.name])))});
  (data.aerodrome_label||[]).forEach(f=>{if(f.type!==1||!f.parts[0])return;const p=f.parts[0];if(p[0]<0||p[1]<0||p[0]>=EXT||p[1]>=EXT)return;const w=toW(tx,ty,p[0],p[1]);if(f.props.name&&!/heliport|seaplane/i.test(f.props.name))pois.push({x:w[0],z:w[1],cl:'aerodrome',sub:f.props.class||'',name:f.props.name,iata:f.props.iata||''})});
  (data.poi||[]).forEach(f=>{if(f.type!==1||!f.parts[0])return;const p=f.parts[0];if(p[0]<0||p[1]<0||p[0]>=EXT||p[1]>=EXT)return;const w=toW(tx,ty,p[0],p[1]);pois.push({x:w[0],z:w[1],cl:f.props.class||'',sub:f.props.subclass||'',name:f.props.name||f.props['name:latin']||''})});
  (data.building||[]).forEach((f,fi)=>{if(f.type!==3)return;const h1=Math.max(2.5,+f.props.render_height||5),h0=+f.props.render_min_height||0;
    polys(f.parts).forEach((P,pi)=>{let cx=0,cy=0,n=P.outer.length/2;for(let i=0;i<P.outer.length;i+=2){cx+=P.outer[i];cy+=P.outer[i+1]}cx/=n;cy/=n;if(cx<0||cy<0||cx>=EXT||cy>=EXT)return;
      const o=W2(P.outer);addBuilding(B,o,P.holes.map(W2),h0,h1,hash(tx+':'+ty+':'+fi+':'+pi+':'+Math.round(cx)+','+Math.round(cy)));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,ar=0;for(let i=0,k=o.length-2;i<o.length;k=i,i+=2){x0=Math.min(x0,o[i]);x1=Math.max(x1,o[i]);z0=Math.min(z0,o[i+1]);z1=Math.max(z1,o[i+1]);ar+=o[k]*o[i+1]-o[i]*o[k+1]}
      col.push({o,x0,x1,z0,z1,h:h1,area:Math.abs(ar)/2,cx:(x0+x1)/2,cz:(z0+z1)/2,id:tx+'/'+ty+'/'+fi+'/'+pi})})});
  /* a POI inside a building gives it its real purpose */
  pois.forEach(p=>{const b=col.find(b=>p.x>=b.x0&&p.x<=b.x1&&p.z>=b.z0&&p.z<=b.z1&&inPoly(b.o,p.x,p.z));if(b&&!b.poi)b.poi=p;else p.free=true});
  [meshOf(Gd,mats.ground),meshOf(W,mats.water),meshOf(R,mats.road),meshOf(B,mats.bld)].forEach(m=>{if(m){m.updateMatrix();grp.add(m)}});
  return {grp,col,names,wood,occ,pois,areas,trees:null}}

function growTrees(t,seed){if(t.trees||!t.wood.length)return;const r=rnd(seed),ar=t.wood.map(([a,b,c])=>Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))/2),tot=ar.reduce((s,v)=>s+v,0);
  const n=Math.min(1600,Math.floor(tot/220));if(!n)return;const cum=[];let s=0;ar.forEach(v=>cum.push(s+=v));
  const nearRoad=(x,z)=>t.occ.some(([P,w])=>{for(let i=2;i<P.length;i+=2){const ax=P[i-2],az=P[i-1],dx=P[i]-ax,dz=P[i+1]-az,L=dx*dx+dz*dz||1;let u=((x-ax)*dx+(z-az)*dz)/L;u=Math.max(0,Math.min(1,u));if(Math.hypot(ax+dx*u-x,az+dz*u-z)<w/2+2.5)return true}return false});
  const inBld=(x,z)=>t.col.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2);
  const pts=[];for(let i=0;i<n*1.3&&pts.length<n;i++){const v=r()*tot;let k=cum.findIndex(c=>c>=v);if(k<0)k=0;const [a,b,c]=t.wood[k];let u=r(),w=r();if(u+w>1){u=1-u;w=1-w}const x=a.x+(b.x-a.x)*u+(c.x-a.x)*w,z=a.y+(b.y-a.y)*u+(c.y-a.y)*w;if(inBld(x,z)||nearRoad(x,z))continue;pts.push([x,z,0.75+r()*0.7,r()])}
  const trunkG=new T.CylinderGeometry(0.18,0.3,3,4,1,true),crownG=new T.IcosahedronGeometry(2.6,0),tk=new T.InstancedMesh(trunkG,mats.trunk,pts.length),cr=new T.InstancedMesh(crownG,mats.crown,pts.length),o=new T.Object3D();
  pts.forEach((p,i)=>{o.position.set(p[0],1.5*p[2],p[1]);o.scale.set(p[2],p[2],p[2]);o.rotation.set(0,p[3]*6,0);o.updateMatrix();tk.setMatrixAt(i,o.matrix);o.position.y=(3+1.6)*p[2];o.scale.set(p[2]*(0.9+p[3]*0.3),p[2]*(1.1+p[3]*0.4),p[2]*(0.9+p[3]*0.3));o.updateMatrix();cr.setMatrixAt(i,o.matrix)});
  tk.frustumCulled=false;cr.frustumCulled=false;const g=new T.Group();g.add(tk,cr);t.trees=g;t.grp.add(g)}
function dropTrees(t){if(!t.trees)return;t.grp.remove(t.trees);t.trees.traverse(m=>{if(m.isInstancedMesh){m.geometry.dispose()}});t.trees=null}

function tileOf(x,z){return [Math.floor(ox+x/S),Math.floor(oy+z/S)]}
function loadTile(k){const [x,y]=k.split(',').map(Number);loading++;tiles.set(k,{grp:null,col:[],names:[],pois:[],areas:[]});
  return fetchTile(x,y).then(u=>{const d=u.length?decodeTile(u):{};return new Promise(res=>setTimeout(()=>res(buildTile(x,y,d)),0))}).then(t=>{loading--;if(!live)return null;tiles.set(k,t);sc.add(t.grp);onTile(k,t);return t}).catch(e=>{loading--;console.warn('tile',k,e);tiles.delete(k);return null})}
function stream(px,pz){const [cx,cy]=tileOf(px,pz),want=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=cx+i,y=cy+j,k=x+','+y;if(hasTile(x,y))want.push(k)}
  want.forEach(k=>{if(!tiles.has(k)&&!loadQ.includes(k))loadQ.push(k)});
  tiles.forEach((t,k)=>{const [x,y]=k.split(',').map(Number),d=Math.max(Math.abs(x-cx),Math.abs(y-cy));if(d>2&&t.grp){sc.remove(t.grp);t.grp.traverse(m=>{if(m.geometry)m.geometry.dispose()});tiles.delete(k);return}if(t.grp){const tcx=(x+0.5-ox)*S,tcz=(y+0.5-oy)*S,dd=Math.hypot(tcx-px,tcz-pz);if(dd<S*1.15)growTrees(t,hash(k));else if(dd>S*1.4)dropTrees(t)}});
  if(loading<2&&loadQ.length)loadTile(loadQ.shift())}

/* ---------- places from the game, on real buildings ---------- */
/* game place → the real map's point-of-interest kinds that fit it */
const POIFIT={icecream:['ice_cream'],pizza:['restaurant','fast_food'],diner:['restaurant','fast_food'],drivein:['fast_food'],steak:['restaurant'],sushi:['restaurant'],foodhall:['restaurant','fast_food'],kabob:['restaurant','fast_food'],coffee:['cafe'],barber:['hairdresser','beauty'],hospital:['hospital','clinic','doctors'],library:['library'],theater:['cinema','theatre'],concert:['theatre','music'],mall:['mall','department_store','shop'],sneakers:['shoes','clothes','clothing_store'],dealer:['car'],jeweler:['jewelry'],toystore:['toys'],grocery:['grocery','supermarket','convenience'],halal:['grocery','butcher'],pharmacy:['pharmacy','chemist'],bank:['bank'],post:['post'],hardware:['hardware','doityourself'],pets:['pet'],books:['books'],electronics:['electronics','mobile_phone','computer'],bakery:['bakery'],carwash:['car_wash'],gym:['fitness','fitness_centre','sports_centre'],boxing:['fitness','sports_centre'],bowling:['bowling_alley'],arcade:['amusement_arcade'],club:['nightclub','bar'],dance:['nightclub'],rooftop:['bar'],aquarium:['aquarium'],science:['museum'],artmuseum:['art_gallery','museum'],spa:['beauty','spa'],golf:['golf'],minigolf:['golf'],playground:['playground'],dogpark:['dog_park'],stable:['horse_riding'],arena:['stadium'],library2:[]};
const RENT=[['compact','compact car',60],['suv','SUV',95],['truck','pickup truck',110],['muscle','muscle car',180],['super','supercar',450]];
const BIG={mall:1,arena:1,hospital:1,themepark:1,waterpark:1,aquarium:1,campus:1,concert:1,foodhall:1,science:1,artmuseum:1,horsetrack:1,racetrack:1};
function planPlaces(){const ctx=CTX;if(!ctx||G.planned)return;const all=[];tiles.forEach(t=>(t.col||[]).forEach(b=>all.push(b)));if(!all.length)return;G.planned=true;
  const R=rnd(hash((ctx.city||'')+(ctx.state||'')+'rw')),near=all.map(b=>({b,d:Math.hypot(b.cx-G.cx,b.cz-G.cz)})).filter(x=>x.d<2600).sort((a,b)=>a.d-b.d),used=new Set(),P=[];
  const take=(b,pl)=>{used.add(b.id);pl.b=b;pl.x=b.cx;pl.z=b.cz;P.push(pl);return pl};
  /* home: a house-sized building near the middle of town */
  const houseish=near.filter(x=>!x.b.poi&&x.b.area>70&&x.b.area<(ctx.homeKind==='apartment'?4000:ctx.homeKind==='mansion'?3000:700));const hb=houseish[Math.floor(R()*Math.min(30,houseish.length))];
  if(hb)G.home=take(hb.b,{home:1,p:{n:ctx.homeName||'Home',ic:'🏠',o:0,c:24,acts:[]}});
  /* school and stadium: the real ones when the map has them */
  const pois=[];tiles.forEach(t=>(t.pois||[]).forEach(p=>pois.push(p)));const areas=[];tiles.forEach(t=>(t.areas||[]).forEach(a=>areas.push(a)));
  const tier=ctx.tier||'hs',schoolNear=all.filter(b=>b.poi&&(b.poi.cl==='school'||b.poi.cl==='college')&&!/former|site of|historic/i.test(b.poi.name)&&!used.has(b.id)).sort((a,b)=>Math.hypot(a.cx-G.cx,a.cz-G.cz)-Math.hypot(b.cx-G.cx,b.cz-G.cz));
  const sb=schoolNear.find(b=>tier==='college'?b.poi.cl==='college':b.poi.cl==='school')||schoolNear[0]||near.filter(x=>!used.has(x.b.id)).sort((a,b)=>b.b.area-a.b.area)[0]?.b;
  if(sb&&ctx.role!=='owner'&&['little','kid','ms','hs','college'].includes(tier))G.school=take(sb,{school:1,p:{n:sb.poi&&sb.poi.name||((ctx.city||'Town')+' School'),ic:'🏫',o:7,c:17,acts:[{n:'Go to class',t:2,cost:0,rep:0,txt:'You sat through class and actually learned something.',flag:''},{n:'Study in the library',t:1.5,cost:0,rep:0,txt:'Quiet study. Your grades will thank you.',flag:''},{n:'Hang out with friends',t:1,cost:0,rep:1,txt:'Good times in the hallway.',flag:''}]}});
  /* the stadium: a real stadium or sports field near the school or town; arrive here on game day */
  const fields=areas.filter(a=>a.k==='stadium'||a.k==='pitch').map(a=>{let cx=0,cz=0;for(let i=0;i<a.o.length;i+=2){cx+=a.o[i];cz+=a.o[i+1]}cx/=a.o.length/2;cz/=a.o.length/2;return{cx,cz,k:a.k}});
  const ref=G.school||{x:G.cx,z:G.cz};fields.sort((a,b)=>(a.k==='stadium'?-500:0)+Math.hypot(a.cx-ref.x,a.cz-ref.z)-((b.k==='stadium'?-500:0)+Math.hypot(b.cx-ref.x,b.cz-ref.z)));
  if(fields[0]){const f=fields[0];G.stad={stad:1,x:f.cx,z:f.cz,p:{n:ctx.venue||'The stadium',ic:'🏟️',o:0,c:24,acts:[]}};P.push(G.stad)}else{const sbg=near.filter(x=>!used.has(x.b.id)).sort((a,b)=>b.b.area-a.b.area)[0];if(sbg)G.stad=take(sbg.b,{stad:1,p:{n:ctx.venue||'The stadium',ic:'🏟️',o:0,c:24,acts:[]}})}
  /* every place from the game: a real building of that kind first (keeping its real name), else a building with no known purpose */
  const OW=PF.OW,g=(ctx.role&&ctx.role!=='player')?'a':OW?OW.grp(tier):'a',age=ctx.age||20;
  const list=OW?OW.PLACES.filter(p=>p.ages.includes(g)&&!['elementary','highschool','campus'].includes(p.id)&&p.type!=='house'):[];
  const CV=PF.CIVIC,worship=CV?CV.worship(String(ctx.city||'').replace(/ (High|Middle|Elementary).*$/,''),ctx.cc||'US'):[];
  const WACTS={masjid:[['Pray (salah)',0.5,0,1,'You prayed with the congregation. Peaceful.'],['Jummah prayer (Friday)',1,0,2,'A full house for Jummah.'],['Quran class',1,0,1,'You learned a new surah with the imam.'],['Give sadaqah',0.2,20,1,'You gave $20 in charity.']],church:[['Attend the service',1,0,1,'Good sermon, great choir.'],['Give to the collection',0.2,20,1,'You gave $20.']],synagogue:[['Attend Shabbat service',1,0,1,'A warm, welcoming service.'],['Give tzedakah',0.2,20,1,'You gave $20 in charity.']]},WIC={masjid:'🕌',church:'⛪',synagogue:'🕍'};
  const worshipB=all.filter(b=>b.poi&&b.poi.cl==='place_of_worship'&&!used.has(b.id)).sort((a,b)=>Math.hypot(a.cx-G.cx,a.cz-G.cz)-Math.hypot(b.cx-G.cx,b.cz-G.cz));
  worshipB.slice(0,6).forEach(b=>{if(b.poi.name)take(b,{p:{n:b.poi.name,ic:'🛐',o:6,c:22,real:true,kind:'Place of worship',acts:[{n:'Attend a service',t:1,cost:0,rep:1,txt:'A peaceful hour.',flag:''},{n:'Give to charity',t:0.2,cost:20,rep:1,txt:'You gave $20.',flag:''}]}})});
  worship.forEach(w=>{let b=null;{const c=near.find(x=>!used.has(x.b.id)&&!x.b.poi&&x.b.area>200);b=c&&c.b}if(b)take(b,{p:{n:w.n,ic:WIC[w.kind]||'🛐',o:w.kind==='masjid'?4:7,c:23,acts:(WACTS[w.kind]||[]).map(x=>({n:x[0],t:x[1],cost:x[2],rep:x[3],txt:x[4],flag:''}))}})});
  const free=near.filter(x=>!x.b.poi&&x.b.area>60);let fi=0;const nextFree=(big)=>{const pool=free.filter(x=>!used.has(x.b.id)&&(big?x.b.area>1500:x.b.area>90));if(!pool.length)return null;const k=Math.floor(Math.pow(R(),2.2)*Math.min(pool.length,big?20:120));return pool[k].b};
  list.forEach(p=>{const fit=POIFIT[p.id]||[];let b=fit.length?all.filter(x=>x.poi&&!used.has(x.id)&&(fit.includes(x.poi.cl)||fit.includes(x.poi.sub))).sort((a,c)=>Math.hypot(a.cx-G.cx,a.cz-G.cz)-Math.hypot(c.cx-G.cx,c.cz-G.cz))[0]:null;
    const real=b&&b.poi&&b.poi.name;if(!b)b=nextFree(!!BIG[p.id])||nextFree(false);if(!b)return;take(b,{p:Object.assign({},p,{n:real?b.poi.name:p.n,real:!!real,kind:p.n})})});
  pois.filter(p=>p.cl==='aerodrome').slice(0,2).forEach(p=>{P.push({x:p.x,z:p.z,p:{n:p.name+(p.iata?' ('+p.iata+')':''),ic:'✈️',o:0,c:24,travel:true,real:true,kind:'Airport',acts:[]}})});
  {const b=nextFree(false);if(b)take(b,{p:{n:'Travel Agency & Airport Shuttle',ic:'✈️',o:6,c:23,travel:true,acts:[]}})}
  {const b=nextFree(false);if(b)take(b,{p:{n:'Car Rental',ic:'🔑',o:7,c:21,rental:true,indoor:true,acts:RENT.map(r=>({n:`Rent a ${r[1]} for the day`,t:0.3,cost:r[2],rep:0,txt:`Your ${r[1]} is parked outside. Keys are in it.`,flag:'rent:'+r[0]}))}})}
  {const rev={};Object.keys(POIFIT).forEach(id=>POIFIT[id].forEach(c=>{if(!rev[c])rev[c]=id}));const byId={};(OW?OW.PLACES:[]).forEach(p=>byId[p.id]=p);let n=0;
    all.filter(b=>b.poi&&b.poi.name&&!used.has(b.id)&&(rev[b.poi.sub]||rev[b.poi.cl])).sort((a,c)=>Math.hypot(a.cx-G.cx,a.cz-G.cz)-Math.hypot(c.cx-G.cx,c.cz-G.cz)).forEach(b=>{if(n>=90)return;const gp=byId[rev[b.poi.sub]||rev[b.poi.cl]];if(!gp||!gp.ages.includes(g))return;n++;take(b,{p:Object.assign({},gp,{n:b.poi.name,real:true,kind:gp.n})})})}
  /* buses and trains: real stops and stations */
  pois.filter(p=>p.cl==='bus'||p.sub==='bus_stop').sort((a,c)=>Math.hypot(a.x-G.cx,a.z-G.cz)-Math.hypot(c.x-G.cx,c.z-G.cz)).slice(0,4).forEach(p=>P.push({x:p.x,z:p.z,p:{n:p.name||'Bus stop',ic:'🚏',o:5,c:24,bus:true,acts:[]}}));
  if(!P.some(pl=>pl.p.bus)&&G.home){const sp=roadNear(G.home.x+40,G.home.z+40);P.push({x:sp[0],z:sp[1],p:{n:'Bus stop',ic:'🚏',o:5,c:24,bus:true,acts:[]}})}
  pois.filter(p=>p.cl==='railway'&&/station|halt/.test(p.sub)).sort((a,c)=>Math.hypot(a.x-G.cx,a.z-G.cz)-Math.hypot(c.x-G.cx,c.z-G.cz)).slice(0,3).forEach(p=>P.push({x:p.x,z:p.z,p:{n:p.name||'Train station',ic:'🚆',o:5,c:24,train:true,acts:[]}}));
  if((ctx.age||0)>=16){const b=nextFree(false);if(b)take(b,{p:{n:'Street Racing Club',ic:'🏁',o:16,c:24,race:true,acts:[]}})}
  /* Mecca: the Haram and the Hajj sites */
  holyPlaces(P,all,take);
  G.places=P;P.forEach(pl=>{const lab=label((pl.p.ic||'📍')+' '+pl.p.n,pl.home?'#15803d':pl.stad?'#b91c1c':pl.school?'#1d4ed8':'rgba(31,42,68,.88)');lab.position.set(pl.x,(pl.b?pl.b.h:4)+5,pl.z);sc.add(lab);pl.lab=lab});
  /* stand outside your home (or the stadium after a game) */
  const at=ctx.phase==='post'&&G.stad?G.stad:G.home;if(at){const sp=roadNear(at.x,at.z);place(sp[0],sp[1])}}
function label(txt,bg){const c=document.createElement('canvas'),x=c.getContext('2d'),f='bold 34px system-ui,sans-serif';x.font=f;const w=Math.min(900,Math.ceil(x.measureText(txt).width)+36);c.width=w;c.height=56;x.font=f;x.fillStyle=bg;const r=16;x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,56,r);x.arcTo(w,56,0,56,r);x.arcTo(0,56,0,0,r);x.arcTo(0,0,w,0,r);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(txt,18,30);
  const t=new T.CanvasTexture(c),s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:true,fog:true}));const sc2=0.05;s.scale.set(w*sc2,56*sc2,1);return s}
function roadNear(x,z){let best=1e9,pt=[x+8,z+8];tiles.forEach(t=>(t.occ||[]).forEach(([P,w])=>{for(let i=2;i<P.length;i+=2){const ax=P[i-2],az=P[i-1],dx=P[i]-ax,dz=P[i+1]-az,L=dx*dx+dz*dz||1;let u=((x-ax)*dx+(z-az)*dz)/L;u=Math.max(0,Math.min(1,u));const qx=ax+dx*u,qz=az+dz*u,d=Math.hypot(qx-x,qz-z);if(d<best){best=d;const l=d||1;pt=[qx+(x-qx)/l*(w/2+1.2),qz+(z-qz)/l*(w/2+1.2)]}}}));return pt}
function place(x,z){me.g.position.set(x,0,z);if(car){car.position.set(x+3.5,0,z+3.5);car.rotation.y=0;car.userData.v=0}}
function onTile(k,t){if(CTX&&!G.planned){const [cx,cy]=tileOf(G.cx,G.cz);let ready=true;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const kk=(cx+i)+','+(cy+j);if(hasTile(cx+i,cy+j)&&!(tiles.get(kk)&&tiles.get(kk).grp))ready=false}if(ready)planPlaces()}}

/* ---------- you, and your car ---------- */
function collide(p,rad){const [cx,cy]=tileOf(p.x,p.z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const t=tiles.get((cx+i)+','+(cy+j));if(!t||!t.col)continue;
  for(const b of t.col){if(p.x<b.x0-rad||p.x>b.x1+rad||p.z<b.z0-rad||p.z>b.z1+rad)continue;const o=b.o;let inside=false,best=1e9,bx=0,bz=0;
    for(let a=0,n=o.length/2,k=n-1;a<n;k=a++){const xa=o[a*2],za=o[a*2+1],xb=o[k*2],zb=o[k*2+1];if(((za>p.z)!==(zb>p.z))&&(p.x<(xb-xa)*(p.z-za)/(zb-za)+xa))inside=!inside;
      const dx=xb-xa,dz=zb-za,L=dx*dx+dz*dz||1;let u=((p.x-xa)*dx+(p.z-za)*dz)/L;u=Math.max(0,Math.min(1,u));const qx=xa+dx*u,qz=za+dz*u,d=Math.hypot(p.x-qx,p.z-qz);if(d<best){best=d;bx=qx;bz=qz}}
    if(inside||best<rad){let nx=p.x-bx,nz=p.z-bz,l=Math.hypot(nx,nz)||1;if(inside){nx=-nx;nz=-nz}p.x=bx+nx/l*rad*1.01;p.z=bz+nz/l*rad*1.01;p.hit=true}}}}
function solidAt(x,y,z){const [cx,cy]=tileOf(x,z),t=tiles.get(cx+','+cy);if(!t||!t.col)return false;for(const b of t.col){if(x<b.x0-0.3||x>b.x1+0.3||z<b.z0-0.3||z>b.z1+0.3||y>b.h+0.3)continue;if(polyDist(b.o,x,z)<0.3)return true}return false}
function carMesh(){try{if(PF.FP&&PF.FP._car){const ck=OPT.car&&OPT.car.k||'suv',c=PF.FP._car(ck,OPT.car&&OPT.car.color||(OPT.car?null:'#b91c1c'))||PF.FP._car('suv','#b91c1c');if(c&&c.g){const w=new T.Group();w.add(c.g);return w}}}catch(e){console.warn('rw car',e)}
  const g=new T.Group(),M=c=>new T.MeshLambertMaterial({color:c}),body=new T.Mesh(new T.BoxGeometry(1.9,0.75,4.4),M('#b91c1c'));body.position.y=0.75;const cab=new T.Mesh(new T.BoxGeometry(1.7,0.62,2.3),M('#1f2937'));cab.position.set(0,1.42,-0.2);g.add(body,cab);return g}
function defaultLook(){try{const s=JSON.parse(localStorage.getItem('pf-rw-look')||'null');if(s)return s}catch(e){}return {f:false,cut:'crop',style:'crop',skin:'#c98e5f',hair:'#2a1d15',fh:'none',face:'oval',build:'normal',shirt:'#2563eb',pants:'#1f2a44',age:25}}
function streetAt(x,z){let best=28,name='';tiles.forEach(t=>(t.names||[]).forEach(([P,n])=>{for(let i=2;i<P.length;i+=2){const ax=P[i-2],az=P[i-1],dx=P[i]-ax,dz=P[i+1]-az,L=dx*dx+dz*dz||1;let u=((x-ax)*dx+(z-az)*dz)/L;u=Math.max(0,Math.min(1,u));const d=Math.hypot(ax+dx*u-x,az+dz*u-z);if(d<best){best=d;name=n}}}));return name}

/* ---------- career: time, places, acts ---------- */
function say(t,s){const el=root&&root.querySelector('#rwSay');if(!el)return;el.textContent=t;el.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>{el.style.opacity=0},(s||3)*1000)}
const isOpen=(p,h)=>{if(p.o==null||p.c==null||p.c-p.o>=24)return true;const H=((h%24)+24)%24;return p.c>p.o?H>=p.o&&H<p.c:(H>=p.o||H<p.c)};
function panel(html){const el=root.querySelector('#rwPanel');el.innerHTML=`<div class="pc">${html}<button class="b2" data-rw="close">Close</button></div>`;el.style.display='grid';G.paused=true}
function closePanel(){const el=root&&root.querySelector('#rwPanel');if(el){el.style.display='none';el.innerHTML=''}if(G)G.paused=false}
function nearPlace(){if(!G||!G.places)return null;const p0=inCar?car.position:me.g.position;let best=null,bd=1e9;for(const pl of G.places){let d;if(pl.b)d=polyDist(pl.b.o,p0.x,p0.z);else d=Math.max(0,Math.hypot(pl.x-p0.x,pl.z-p0.z)-25);if(d<bd){bd=d;best=pl}}return bd<(inCar?14:9)?best:null}
const OUTDOOR=new Set(['park','dogpark','farmers','pier','stable','horsetrack','farm','racetrack','carwash','themepark','waterpark','botanical']);
function actsHTML(pl){const p=pl.p,age=(CTX&&CTX.age)||0;return (p.acts||[]).map((a,i)=>{const lock=a.flag==='a21'&&age<21;return `<button class="b2" data-rw="a${i}" ${lock?'disabled style="opacity:.45"':''} style="text-align:left">${esc(a.n)}<br><span style="font-weight:400;font-size:12px;opacity:.8">⏱ ${a.t<1?Math.round(a.t*60)+' min':a.t+' hr'}${a.cost?' · $'+a.cost.toLocaleString():' · free'}${a.rep?' · rep '+(a.rep>0?'+':'')+a.rep:''}</span></button>`}).join('')}
function actsPanel(pl){const p=pl.p;G.cur=pl;if(pl.home){const post=CTX.phase==='post';panel(`<h3>🏠 ${esc(p.n)}</h3><p>It's ${fmtH(G.hour)}.</p>${post?`<button class="b2 gold" data-rw="homeDone">✅ Home after the game</button>`:''}<button class="b2" data-rw="rest">🛋️ Rest for an hour</button><button class="b2 gold" data-rw="sleep">🌙 Go to sleep (end the day)</button>${G.room?'<button class="b2" data-rw="decor">🎨 Decorate</button>':''}${G.trip?`<p class="sm">You are away in ${esc(G.trip)}. Fly home from the airport or travel agency.</p>`:''}`);return}
  if(p.travel){travelPanel(pl);return}if(p.id==='racetrack'){racePanel(pl);return}
  const rows=actsHTML(pl);panel(`<h3>${p.ic||'📍'} ${esc(p.n)}</h3>${p.real?`<p class="sm">${esc(p.kind)} · a real place on the map</p>`:''}${rows||'<p>Nothing to do here right now.</p>'}`)}
function enter(pl){const ctx=CTX,p=pl.p,h=G.hour;
  if(pl.stad){if(ctx.game&&ctx.phase!=='post'){const late=h>(ctx.kick||19)+0.25;panel(`<h3>🏟️ ${esc(p.n)}</h3><p>${late?'You are late! Kickoff was '+fmtH(ctx.kick||19)+'.':'Kickoff at '+fmtH(ctx.kick||19)+'. Gear up and take the field.'}</p><button class="b2 gold" data-rw="field">🏈 Take the field</button>`);return}
    panel(`<h3>🏟️ ${esc(p.n)}</h3><p>${ctx.phase==='post'?'Great game. Head home when you are ready.':'No game today. The field is quiet.'}</p>`);return}
  if(!pl.home&&!isOpen(p,h)){say(`${p.ic} ${p.n} is closed. Open ${fmtH(p.o)} to ${fmtH(p.c)}.`,3);return}
  if(p.bus||p.train){transitPanel(pl);return}if(p.race){racePanel(pl);return}if(p.holy){holyPanel(pl);return}
  if(p.travel||OUTDOOR.has(p.type)||OUTDOOR.has(p.id)){actsPanel(pl);return}
  enterRoom(pl)}

/* ---------- inside a building: a room furnished for what the place is ---------- */
const ROOMSTY={food:['#f3e4cf','#8b5a3c','dine'],cafe:['#efe2d0','#7a5233','dine'],bakery:['#f6e7d4','#9a6b44','dine'],shop:['#f1f1ee','#cfcac2','shop'],grocery:['#f4f4f1','#d6d3cc','shop'],pharmacy:['#f5f7f8','#dde3e6','shop'],books:['#efe6d6','#8a6a4a','shop'],electronics:['#eef0f3','#2f3640','shop'],pets:['#f3f0e6','#bca88a','shop'],hardware:['#efede6','#a7a29a','shop'],gym:['#e7e9ec','#3a3f47','gym'],boxing:['#e8e2dc','#3a3f47','gym'],worship:['#f4efe3','#2f6b4f','pray'],library:['#efe6d6','#7a5a3a','shelf'],theater:['#3b2430','#5b1d2a','seats'],arcade:['#241b3a','#1b1430','games'],bowl:['#ede3d0','#b98a52','lanes'],club:['#1c1530','#120d22','dance'],hospital:['#f3f6f8','#cfd8de','desk'],school:['#f2eee4','#b9a98a','desk'],bank:['#f1efe9','#9aa3ad','counter'],post:['#eef1f4','#9aa3ad','counter'],salon:['#f7efe9','#d9c3b5','salon'],spa:['#f2ece4','#c9b8a6','salon'],studio:['#2a2a2e','#3c3c44','games'],aquarium:['#0f3b57','#0b2a3f','tank'],museum:['#f4f2ee','#cfc8bd','gallery'],art:['#f6f4f0','#d4cdc2','gallery'],library2:[]};
function roomStyle(pl){if(pl.home)return['#efe7da','#a07a55','home'];const p=pl.p;if(p.rental)return['#eef1f4','#9aa3ad','counter'];return ROOMSTY[p.type]||(p.worship?ROOMSTY.worship:null)||['#efeae2','#a89f93','counter']}
function enterRoom(pl){if(G.race){sc.remove(G.race.opp.m);sc.remove(G.race.ring);G.race=null;G.gps=null;say('Race abandoned.')}const st=roomStyle(pl),W=18,D=14,g=new T.Group(),M=c=>new T.MeshLambertMaterial({color:c}),box=(w,h,d,x,y,z,c,solid)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);g.add(m);if(solid)G.room.cols.push([x-w/2,x+w/2,z-d/2,z+d/2]);return m};
  G.room={pl,g,cols:[],W,D,out:G.roomOut||{x:(inCar?car.position:me.g.position).x,z:(inCar?car.position:me.g.position).z},wasCar:inCar};G.roomOut=null;if(inCar){inCar=false;me.g.visible=true;const cb=root.querySelector('#rwCar');cb&&cb.classList.remove('on')}
  const fl=new T.Mesh(new T.PlaneGeometry(W,D),M(st[1]));fl.rotation.x=-Math.PI/2;g.add(fl);const ce=new T.Mesh(new T.PlaneGeometry(W,D),M('#f7f5f0'));ce.rotation.x=Math.PI/2;ce.position.y=4.2;g.add(ce);
  [[0,2.1,-D/2,W,4.2,0.2],[0,2.1,D/2,W,4.2,0.2],[-W/2,2.1,0,0.2,4.2,D],[W/2,2.1,0,0.2,4.2,D]].forEach(([x,y,z,w,h,d])=>box(w,h,d,x,y,z,st[0]));
  box(2.2,3,0.05,0,1.5,D/2-0.12,'#5b4636');const r=rnd(hash(pl.p.n||'room')),kind=st[2],staff=[];
  const counter=(z)=>{box(7,1.1,0.9,0,0.55,z,'#6b4f3a',true);box(7.2,0.08,1.0,0,1.12,z,'#d9d2c6');staff.push([0,z-1.1])};
  if(kind==='dine'){counter(-D/2+2.2);for(let i=0;i<6;i++){const x=-6+(i%3)*6,z=-1+Math.floor(i/3)*4;box(1.4,0.08,1.4,x,0.78,z,'#e9e3d8',true);box(0.12,0.75,0.12,x,0.38,z,'#444');for(const dx of[-1.1,1.1])box(0.5,0.5,0.5,x+dx,0.25,z,'#b5543f')}}
  else if(kind==='shop'||kind==='shelf'){for(let i=-2;i<=2;i++)box(0.8,2.2,7,i*3.2,1.1,-0.5,i%2?'#c9c2b6':'#b8ae9e',true);if(kind==='shop')counter(D/2-2.6);else staff.push([7,-D/2+2])}
  else if(kind==='gym'){box(10,0.06,6,0,0.03,-1,'#2f5d8a');for(let i=0;i<4;i++){box(0.6,1.2,1.8,-7+i*4.5,0.6,-D/2+1.6,'#33373e',true);box(1.6,0.08,0.08,-7+i*4.5,1.3,-D/2+1.6,'#999')}staff.push([6,2])}
  else if(kind==='pray'){for(let i=0;i<5;i++)box(W-3,0.03,1.6,0,0.02,-D/2+1.6+i*2,i%2?'#2f6b4f':'#7a1f2b');box(1.8,2.6,0.4,0,1.3,-D/2+0.3,'#c9a227',true);staff.push([0,-D/2+1.2])}
  else if(kind==='seats'||kind==='lanes'){box(W-2,3,0.1,0,2,-D/2+0.2,kind==='seats'?'#e5e7eb':'#d9b77a');if(kind==='seats')for(let i=0;i<4;i++)box(W-4,0.6,0.7,0,0.3,-2+i*1.6,'#7a1f2b',true);else for(let i=0;i<4;i++)box(1.6,0.05,D-4,-6+i*4,0.03,-0.5,'#e0c38f');staff.push([7,D/2-2])}
  else if(kind==='games'||kind==='dance'){for(let i=0;i<8;i++){const c=['#ef4444','#22c55e','#3b82f6','#eab308','#a855f7','#f97316'][i%6];if(kind==='games')box(1.1,1.9,0.9,-7+(i%4)*4.6,0.95,i<4?-D/2+1.2:-1,c,true);else box(2,0.05,2,-3+(i%4)*2,0.03,-3+Math.floor(i/4)*2,c)}staff.push([7,D/2-2.5])}
  else if(kind==='desk'){for(let i=0;i<6;i++)box(1.6,0.8,0.9,-5+(i%3)*5,0.4,-3+Math.floor(i/3)*3.5,'#a8835f',true);staff.push([0,-D/2+1.5])}
  else if(kind==='salon'){for(let i=0;i<4;i++){box(0.9,1,0.9,-6+i*4,0.5,-D/2+2,'#222',true);box(1.4,1.6,0.05,-6+i*4,1.8,-D/2+0.2,'#cfe3ef')}counter(D/2-2.6)}
  else if(kind==='tank'||kind==='gallery'){for(let i=0;i<4;i++)box(kind==='tank'?4:2.6,kind==='tank'?2.6:1.8,kind==='tank'?0.6:0.08,-6+i*4,kind==='tank'?1.5:1.9,-D/2+0.4,kind==='tank'?'#2b8fc7':['#b45309','#1d4ed8','#15803d','#9d174d'][i]);staff.push([6,2])}
  else if(kind==='home'){const dc=G.decor||(CTX&&CTX.decor&&CTX.decor.rw)||{};G.decor=dc;if(dc.wall)g.children.slice(2,6).forEach(m=>m.material.color.set(dc.wall));if(dc.floor)fl.material.color.set(dc.floor);if(dc.rug)box(5,0.03,3.5,-3,0.02,0,'#7a1f2b');if(dc.plant)[[-8,-6],[8,-6],[8,5]].forEach(([x,z])=>{box(0.6,0.6,0.6,x,0.3,z,'#8a5a3c',true);box(1,1.2,1,x,1.2,z,'#2f7d32')});if(dc.art)[-6,0,6].forEach((x,i)=>box(1.8,1.2,0.05,x,2.3,-D/2+0.15,['#b45309','#1d4ed8','#9d174d'][i]));if(dc.trophy){box(3,0.1,0.5,6,1.8,-D/2+0.4,'#7a5233');[5,6,7].forEach(x=>box(0.3,0.6,0.3,x,2.15,-D/2+0.4,'#c9a227'))}box(3.2,0.8,1.1,-4,0.4,-2,dc.sofa||'#5b6b8c',true);box(2.4,1.3,0.1,-4,1.6,-D/2+0.2,'#111');box(2.2,0.55,3,5,0.28,-4,'#e7e1d6',true);box(2.2,0.7,0.2,5,0.6,-5.5,'#7a5233');box(5,0.95,0.7,-1,0.48,-D/2+0.5,'#d8d0c3',true)}
  else counter(-D/2+2.4);
  const lamp=new T.PointLight('#fff3df',0.3,30);lamp.position.set(0,3.8,0);g.add(lamp);g.add(new T.AmbientLight('#ffffff',0.35));
  /* the people inside: someone behind the counter, a few customers */
  G.room.ppl=[];const PP=PF.PEOPLE;if(PP&&PP.ready&&!pl.home&&PF.FP&&PF.FP._pedLook){const n=staff.length+Math.floor(r()*4);for(let i=0;i<n;i++){try{const o=PF.FP._pedLook('in'+pl.p.n+i,(CTX&&CTX.cc)||'US'),p=PP.make(o,{lo:true,anim:'idle'});const at=staff[i]||[(r()-0.5)*(W-4),(r()-0.3)*(D-5)];p.g.position.set(at[0],0,at[1]);p.g.rotation.y=staff[i]?0:r()*6;g.add(p.g);G.room.ppl.push(p)}catch(e){}}}
  g.position.set(0,-500,0);sc.add(g);setWorld(false);me.g.position.set(0,-500,D/2-4.6);me.g.rotation.y=Math.PI;yaw=0;pitch=0.22;
  root.querySelector('#rwRoom').style.display='flex';root.querySelector('#rwRoomN').textContent=(pl.p.ic||'')+' '+pl.p.n;say(pl.home?'Home sweet home.':'Welcome in! Tap 🛎 to see what you can do.',3)}
function leaveRoom(){const R=G&&G.room;if(!R)return;R.ppl.forEach(p=>{const L=PF.PEOPLE.live,i=L.indexOf(p);if(i>=0)L.splice(i,1)});sc.remove(R.g);R.g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material.dispose)m.material.dispose()});
  G.room=null;setWorld(true);const sp=roadNear(R.out.x,R.out.z);me.g.position.set(sp[0],0,sp[1]);root.querySelector('#rwRoom').style.display='none'}
function setWorld(v){tiles.forEach(t=>{if(t.grp)t.grp.visible=v});if(sc.userData.base)sc.userData.base.visible=v;if(car)car.visible=v;(G.traffic||[]).forEach(c=>c.m.visible=v);(G.peds||[]).forEach(p=>p.p.g.visible=v);(G.places||[]).forEach(pl=>{if(pl.lab)pl.lab.visible=v});sc.fog.far=v?900:2000}
function roomCollide(p){const R=G.room;p.x=Math.max(-R.W/2+0.5,Math.min(R.W/2-0.5,p.x));const lz=p.z+500*0;p.z=Math.max(-R.D/2+0.5,Math.min(R.D/2-0.5,p.z));for(const c of R.cols){if(p.x>c[0]-0.4&&p.x<c[1]+0.4&&p.z>c[2]-0.4&&p.z<c[3]+0.4){const dl=p.x-(c[0]-0.4),dr=c[1]+0.4-p.x,dt=p.z-(c[2]-0.4),db=c[3]+0.4-p.z,m=Math.min(dl,dr,dt,db);if(m===dl)p.x=c[0]-0.4;else if(m===dr)p.x=c[1]+0.4;else if(m===dt)p.z=c[2]-0.4;else p.z=c[3]+0.4}}}

/* ---------- your car: rentals swap it ---------- */
function swapCar(k){const pos=me.g.position;if(car){sc.remove(car)}OPT.car={k,color:null};OPT.canDrive=true;car=carMesh();car.userData.v=0;sc.add(car);const out=G.room?G.room.out:{x:pos.x,z:pos.z};const sp=roadNear(out.x,out.z);car.position.set(sp[0]+2,0,sp[1]+2);const cb=root.querySelector('#rwCar');if(cb)cb.style.display=''}

/* ---------- travel: fly anywhere the map reaches ---------- */
const DEST=[['New York','NY','US'],['Los Angeles','CA','US'],['Chicago','IL','US'],['Miami','FL','US'],['Houston','TX','US'],['Las Vegas','NV','US'],['Toronto','','CA'],['Mexico City','','MX'],['London','','GB'],['Paris','','FR'],['Rome','','IT'],['Istanbul','','TR'],['Dubai','','AE'],['Mecca','','SA'],['Medina','','SA'],['Cairo','','EG'],['Lagos','','NG'],['Mumbai','','IN'],['Tokyo','','JP'],['Seoul','','KR'],['Sydney','','AU'],['Rio de Janeiro','','BR']];
function geoOf(n,st,cc){try{return PF.GEO.townAny(n,st,cc)}catch(e){return null}}
function kmTo(t){const a=area,R=6371,toR=Math.PI/180,dl=(t.lat-a.lat)*toR,dn=(t.lon-a.lon)*toR,h=Math.sin(dl/2)**2+Math.cos(a.lat*toR)*Math.cos(t.lat*toR)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function travelPanel(pl){const home=G.homeTrip;const list=(home?[[home.city,home.state,home.cc||'US','🏠 ']]:[]).concat(DEST.map(d=>d.concat([''])));
  const rows=list.map(([n,st,cc,ic],i)=>{const t=geoOf(n,st,cc);if(!t)return '';const km=kmTo(t),ok=covers(t.lat,t.lon),cost=Math.round(km<150?km*0.6+15:km*0.11+90);if(km<3)return '';return `<div class="row"><div style="flex:1"><b>${ic}${esc(n)}</b><br><span class="sm">${km<150?'🚌 shuttle':'✈️ flight'} · ${Math.round(km*0.621).toLocaleString()} mi · $${cost.toLocaleString()}${ok?'':' · not on the map in this version'}</span></div><button class="b2 s" data-rw="t${i}" ${ok?'':'disabled style="opacity:.45"'}>Go</button></div>`}).join('');
  G.tlist=list;panel(`<h3>${pl.p.ic} ${esc(pl.p.n)}</h3>${pl.p.kind==='Airport'||/airport/i.test(pl.p.n)?`<button class="b2 gold" data-rw="fly">🛩 Fly a plane yourself${(CTX.planes||[]).length?' (your '+esc(CTX.planes[0].name)+')':' (rent a Cessna, $350)'}</button>`:''}<p class="sm">Where to? Type any town too: "Town, ST" in the U.S. or "Town, country code" (like Lahore, PK).</p><div style="display:flex;gap:6px"><input id="rwTq" style="flex:1;padding:8px;border:2px solid #1f2a44;border-radius:10px;font-size:15px" placeholder="Town, ST"><button class="b2 s" data-rw="tq">Search</button></div><div style="max-height:46vh;overflow:auto">${rows}</div>`)}
function travelTo(n,st,cc){const t=geoOf(n,st,cc);if(!t){say('Could not find that town.');return}if(!covers(t.lat,t.lon)){say('That town is not on the real map in this version.');return}const km=kmTo(t),cost=Math.round(km<150?km*0.6+15:km*0.11+90),hrs=km<150?km/50:km/750+2.5;
  if(CTX.game&&CTX.phase!=='post'&&!G.homeTrip){say('You have a game today! Travel after the game.');return}
  if(cost>0&&CTX.money&&!CTX.money(-cost,(km<150?'Shuttle':'Flight')+' to '+n)){say('Not enough cash for that trip.');return}
  const back=G.homeTrip&&G.homeTrip.city===n,base=G.homeTrip?G.homeTrip.ctx:CTX,hour=G.hour+hrs,ctx2=back?base:Object.assign({},base,{city:n,state:st,cc,homeName:'Your hotel',homeKind:'apartment',venue:'The local field',game:false,arriveNote:`✈️ You landed in ${n}. Your hotel is marked on the map. Fly home from the airport or travel agency.`});
  const homeTrip=back?null:(G.homeTrip||{city:base.city,state:base.state,cc:base.cc||'US',ctx:base}),look=me&&me.userData&&me.userData.look,opt=Object.assign({},OPT,{ctx:Object.assign({},ctx2,{startHour:hour}),area:{name:`${n}${st?', '+st:''}`,lat:t.lat,lon:t.lon},_trip:homeTrip,_tripName:back?null:n});
  closeQuiet();open(null,LOOK,opt)}
function closeQuiet(){close()}


/* ---------- buses and trains ---------- */
function transitPanel(pl){const bus=pl.p.bus,p0={x:pl.x,z:pl.z};G.transit=bus?'bus':'train';
  const dest=G.places.map((q,i)=>({q,i,d:Math.hypot(q.x-p0.x,q.z-p0.z)})).filter(o=>o.q!==pl&&(bus?o.d>150&&o.d<7000:o.q.p.train&&o.d>300)).sort((a,b)=>(b.q.home||b.q.stad||b.q.school?1:0)-(a.q.home||a.q.stad||a.q.school?1:0)||a.d-b.d).slice(0,bus?40:12);
  const fare=bus?2.9:6.75;panel(`<h3>${pl.p.ic} ${esc(pl.p.n)}</h3><p class="sm">${bus?'Local bus':'Train'} · $${fare.toFixed(2)} a ride. ${bus?'':'For other cities, use the travel agency or airport.'}</p><div style="max-height:52vh;overflow:auto">${dest.length?dest.map(o=>`<div class="row"><div style="flex:1"><b>${o.q.p.ic||'📍'} ${esc(o.q.p.n)}</b><br><span class="sm">${(o.d/1609).toFixed(1)} mi · about ${Math.max(3,Math.round(o.d/(bus?6:14)/60))} min</span></div><button class="b2 s" data-rw="b:${o.i}">Ride</button></div>`).join(''):'<p>No stops on this line nearby.</p>'}</div>`)}
function rideTo(pl,kind){const fare=kind==='bus'?2.9:6.75;if(CTX&&CTX.money&&!CTX.money(-fare,kind==='bus'?'Bus fare':'Train fare')){say('Not enough cash for the fare.');return}const p0=me.g.position,d=Math.hypot(pl.x-p0.x,pl.z-p0.z);G.hour+=d/(kind==='bus'?6:14)/3600+0.1;
  const sp=roadNear(pl.x,pl.z);if(inCar){inCar=false;me.g.visible=true}me.g.position.set(sp[0],0,sp[1]);closePanel();fade(()=>say((kind==='bus'?'🚌 ':'🚆 ')+'You rode to '+pl.p.n+'.',3))}
function fade(cb){const f=document.createElement('div');f.style.cssText='position:absolute;inset:0;background:#0b1220;opacity:0;transition:opacity .35s;z-index:8;pointer-events:none';root.appendChild(f);requestAnimationFrame(()=>{f.style.opacity=1});setTimeout(()=>{cb&&cb();f.style.opacity=0;setTimeout(()=>f.remove(),400)},450)}

/* ---------- street races on the real roads ---------- */
function racePanel(pl){if((CTX.age||0)<16){say('You need to be 16 to race.');return}panel(`<h3>🏁 ${esc(pl.p.n)}</h3><p>A street race through real roads near here. Entry $100, win $500 and rep. Drive through every checkpoint before your rival.</p>${car?'<button class="b2 gold" data-rw="race">🏁 Race now</button>':'<p class="sm">You need a car. Rent one at the Car Rental.</p>'}`)}
function startRace(){if(!car){say('You need a car to race.');return}if(CTX.money&&!CTX.money(-100,'Street race entry')){say('Not enough cash for the entry.');return}closePanel();if(!inCar)toggleCar();
  const N=roadNet();let L=null,d=0,best=1e9;N.lines.forEach(l=>{for(let i=0;i<l.P.length;i+=2){const q=Math.hypot(l.P[i]-car.position.x,l.P[i+1]-car.position.z);if(q<best&&l.w>=6){best=q;L=l}}});if(!L){say('No road for a race here.');return}
  const pts=[];let dir=1,cur=L,dd=0,steps=0;{let acc=0,bd=1e9;for(let i=2;i<L.P.length;i+=2){const sl=Math.hypot(L.P[i]-L.P[i-2],L.P[i+1]-L.P[i-1]),q=Math.hypot(L.P[i-2]-car.position.x,L.P[i-1]-car.position.z);if(q<bd){bd=q;dd=acc}acc+=sl}dir=dd>L.L/2?-1:1}while(pts.length<16&&steps<400){steps++;dd+=40*dir;if(dd<0||dd>cur.L){const ex=dir>0?cur.P[cur.P.length-2]:cur.P[0],ez=dir>0?cur.P[cur.P.length-1]:cur.P[1],opts=(N.ends.get(Math.round(ex/5)+','+Math.round(ez/5))||[]).filter(([id])=>N.lines[id]!==cur&&N.lines[id].w>=5);if(!opts.length){dir*=-1;dd=Math.max(0,Math.min(cur.L,dd));continue}const [id,e]=opts[Math.floor(Math.random()*opts.length)];cur=N.lines[id];dir=e===0?1:-1;dd=e===0?0:cur.L}
    const q=linePt(cur,Math.max(0,Math.min(cur.L,dd)));if(!pts.length||Math.hypot(q[0]-pts[pts.length-1][0],q[1]-pts[pts.length-1][1])>140)pts.push([q[0],q[1]])}
  if(pts.length<5){say('Not enough road here for a race. Try a bigger street.');if(CTX.money)CTX.money(100,'Refund');return}
  let c;try{c=PF.FP._car('muscle','#111827')}catch(e){}const om=new T.Group();if(c&&c.g)om.add(c.g);om.position.set(car.position.x+3,0,car.position.z);sc.add(om);const ring=new T.Mesh(new T.TorusGeometry(5,0.35,8,28),new T.MeshBasicMaterial({color:'#facc15'}));sc.add(ring);
  G.race={pts,i:0,t:0,opp:{m:om,i:0,v:0,max:21+Math.random()*5},ring,go:3};say('3… 2… 1… GO! Follow the yellow rings.',3)}
function raceTick(dt){const R=G.race;if(!R)return;if(R.go>0){R.go-=dt;car.userData.v=Math.min(car.userData.v,0);return}R.t+=dt;const P=R.pts[R.i],c=car.position;R.ring.position.set(P[0],3,P[1]);R.ring.rotation.y+=dt;
  if(Math.hypot(c.x-P[0],c.z-P[1])<13){R.i++;if(R.i>=R.pts.length){endRace(true);return}}
  const o=R.opp;if(o.i<R.pts.length){const Q=R.pts[o.i],m=o.m.position,dx=Q[0]-m.x,dz=Q[1]-m.z,dd=Math.hypot(dx,dz);o.v=Math.min(o.max,o.v+dt*6);m.x+=dx/(dd||1)*o.v*dt;m.z+=dz/(dd||1)*o.v*dt;o.m.rotation.y=Math.atan2(dx,dz);if(dd<6)o.i++;if(o.i>=R.pts.length){endRace(false);return}}
  G.gps={x:P[0],z:P[1],p:{n:'Checkpoint '+(R.i+1)+'/'+R.pts.length}}}
function endRace(won){const R=G.race;sc.remove(R.opp.m);sc.remove(R.ring);G.race=null;G.gps=null;const t=Math.round(R.t);if(won){CTX.money&&CTX.money(500,'Street race win');CTX.rep&&CTX.rep(1,'Won a street race');say(`🏆 You won the race in ${t}s! +$500`,5)}else say(`Your rival crossed the line first (${t}s). Better luck next time.`,5);G.hour+=0.25}

/* ---------- fly a plane yourself ---------- */
function startFlight(){const own=(CTX.planes||[])[0];if(!own){if(CTX.money&&!CTX.money(-350,'Cessna rental')){say('Not enough cash to rent a plane.');return}}closePanel();if(inCar){inCar=false}
  let pm=null;try{pm=PF.FP._plane(own?own.k:'c172',null)}catch(e){}const g=new T.Group();if(pm)g.add(pm);else{const b=new T.Mesh(new T.BoxGeometry(1.4,1.4,8),new T.MeshLambertMaterial({color:'#f8fafc'}));const w=new T.Mesh(new T.BoxGeometry(11,0.2,1.6),b.material);g.add(b,w)}
  const p=me.g.position;g.position.set(p.x,0.5,p.z);g.rotation.y=yaw+Math.PI;sc.add(g);me.g.visible=false;if(car)car.visible=true;G.fly={m:g,spd:0,alt:0.5,hd:yaw+Math.PI,pitch:0,roll:0};
  sc.fog.far=4000;sc.fog.near=600;cam.far=5000;cam.updateProjectionMatrix();root.querySelector('#rwLand').style.display='';say('Push forward on the stick to speed up and take off. Steer left and right. Tap 🛬 Land when you are low and slow.',6)}
function flightTick(dt,fx,fy){const F=G.fly,g=F.m;const thr=run?1:0.7;F.spd+=((-fy>0.2?62:fy>0.4?18:40)*thr-F.spd)*dt*0.4;F.roll+=(-fx*0.7-F.roll)*dt*3;F.hd+=F.roll*dt*0.8*Math.min(1,F.spd/30);
  const lift=F.spd>32?Math.min(1,(F.spd-32)/20):0;F.pitch+=((F.alt<2&&lift===0?0:(-fy)*0.35*lift+(lift>0&&F.alt<60?0.06:0))-F.pitch)*dt*2;F.alt=Math.max(0.5,F.alt+Math.sin(F.pitch)*F.spd*dt*(lift>0?1:0)-(lift===0&&F.alt>0.5?6*dt:0));F.alt=Math.min(F.alt,900);
  g.position.x+=Math.sin(F.hd)*F.spd*dt;g.position.z+=Math.cos(F.hd)*F.spd*dt;g.position.y=F.alt;g.rotation.set(0,0,0);g.rotation.order='YXZ';g.rotation.y=F.hd;g.rotation.x=-F.pitch;g.rotation.z=-F.roll;
  {const d=Math.atan2(Math.sin(F.hd+Math.PI-yaw),Math.cos(F.hd+Math.PI-yaw));yaw+=d*Math.min(1,dt*2)}me.g.position.set(g.position.x,0,g.position.z);return g.position}
function landPlane(){const F=G.fly;if(!F)return;if(F.alt>45||F.spd>48){say('Too high or too fast to land. Get under 150 ft and slow down.',3);return}sc.remove(F.m);const sp=roadNear(F.m.position.x,F.m.position.z);me.g.position.set(sp[0],0,sp[1]);me.g.visible=true;G.fly=null;
  sc.fog.far=900;sc.fog.near=220;cam.far=1000;cam.updateProjectionMatrix();root.querySelector('#rwLand').style.display='none';G.hour+=0.5;say('🛬 Nice landing!',3)}

/* ---------- your pets follow you around ---------- */
function petsTick(dt,focus){if(!CTX||!PF.FP||!PF.FP._pet)return;const list=(CTX.pets||[]).filter(p=>({puppy:1,cat:1,parrot:1})[p.k]).slice(0,2);if(!list.length)return;
  if(!G.petObjs){G.petObjs=list.map((p,i)=>{try{const o=PF.FP._pet({puppy:'dog',cat:'cat',parrot:'parrot'}[p.k],i);sc.add(o.g);o.g.position.set(focus.x+1.5,0,focus.z+1.5);o.name=p.name;o.k=p.k;return o}catch(e){return null}}).filter(Boolean)}
  const show=!inCar&&!G.fly;G.petObjs.forEach((o,i)=>{o.g.visible=show;if(!show)return;const tx=focus.x+Math.sin(me.g.rotation.y+Math.PI+(i?0.6:-0.6))*1.8,tz=focus.z+Math.cos(me.g.rotation.y+Math.PI+(i?0.6:-0.6))*1.8,dx=tx-o.g.position.x,dz=tz-o.g.position.z,d=Math.hypot(dx,dz);
    if(d>30){o.g.position.set(tx,focus.y,tz)}else if(d>0.3){const v=Math.min(d*2.5,8);o.g.position.x+=dx/d*v*dt;o.g.position.z+=dz/d*v*dt;o.g.rotation.y=Math.atan2(dx,dz)}o.g.position.y=focus.y+(o.k==='parrot'?1.6+Math.sin(performance.now()/180)*0.1:0);o.ph=(o.ph||0)+dt*Math.min(10,d*4);(o.legs||[]).forEach((l,j)=>{l.rotation.x=Math.sin(o.ph+j*Math.PI)*0.5*Math.min(1,d)})})}

/* ---------- decorate your home ---------- */
const DWALL=['#efe7da','#dbe7f3','#e8f0e2','#f3e3e3','#e9e3f3','#3b3f4a'],DFLOOR=['#a07a55','#c9b38f','#6b4f3a','#d8d2c6','#4b5563'],DSOFA=['#5b6b8c','#7a1f2b','#2f6b4f','#c9a227','#374151','#e5e7eb'];
function decorPanel(){const d=G.decor||{},sw=(key,arr)=>arr.map(c=>`<button data-rw="dc:${key}:${c}" style="width:34px;height:34px;border-radius:50%;border:${d[key]===c?'3px solid #1f2a44':'2px solid #ccc'};background:${c};margin:2px"></button>`).join('');
  panel(`<h3>🎨 Decorate your home</h3><p class="sm">Walls</p>${sw('wall',DWALL)}<p class="sm">Floor</p>${sw('floor',DFLOOR)}<p class="sm">Couch</p>${sw('sofa',DSOFA)}<p class="sm">Extras</p><button class="b2" data-rw="dc:plant:x">🪴 Plants ${d.plant?'✓':''}</button><button class="b2" data-rw="dc:rug:x">🟫 Rug ${d.rug?'✓':''}</button><button class="b2" data-rw="dc:art:x">🖼️ Wall art ${d.art?'✓':''}</button><button class="b2" data-rw="dc:trophy:x">🏆 Trophy shelf ${d.trophy?'✓':''}</button>`)}
function saveDecor(){if(!CTX)return;const d=Object.assign({},CTX.decor||{},{rw:G.decor});CTX.decor=d;try{CTX.onDecor&&CTX.onDecor(d)}catch(e){}}
function leaveRoomQuiet(){const R=G&&G.room;if(!R)return;R.ppl.forEach(p=>{const L=PF.PEOPLE.live,i=L.indexOf(p);if(i>=0)L.splice(i,1)});sc.remove(R.g);G.roomOut=R.out;G.room=null}

/* ---------- Mecca: Umrah and Hajj at the real Haram, Mina, Arafat, Muzdalifah and the Jamarat ---------- */
const HOLY={haram:[21.4225,39.8262,'Masjid al-Haram','🕋'],mina:[21.4133,39.8933,'Mina','⛺'],arafat:[21.3549,39.9842,'Mount Arafat','⛰️'],muzdalifah:[21.3833,39.9333,'Muzdalifah','🌙'],jamarat:[21.4206,39.8727,'Jamarat','🪨']};
function islamicDay(){try{const iso=CTX&&CTX.dateISO,d=iso?new Date(iso.replace(/-(\d)(?!\d)/g,'-0$1')+'T12:00:00'):new Date(),parts=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric'}).formatToParts(d);return {m:+parts.find(p=>p.type==='month').value,d:+parts.find(p=>p.type==='day').value}}catch(e){return null}}
function holyPlaces(P,all,take){const at=(k)=>{const h=HOLY[k],dlat=(h[0]-area.lat)*111000,dlon=(h[1]-area.lon)*111000*Math.cos(area.lat*Math.PI/180);return [dlon,dlat*-1]};
  Object.keys(HOLY).forEach(k=>{const [x,z]=at(k);if(Math.hypot(x,z)<3500){P.push({x,z,p:{n:HOLY[k][2],ic:HOLY[k][3],o:0,c:24,holy:k,acts:[]}})}})}
function holyPanel(pl){const k=pl.p.holy,H=CTX.holy||(CTX.holy={}),U=H.u||{},J=H.j||{},isd=islamicDay(),season=isd&&isd.m===12&&isd.d>=7&&isd.d<=13,rows=[];
  if(k==='haram'){const st=['ihram','tawaf','sai','halq'].find(s=>!U[s]);if(st)rows.push(['u_'+st,{ihram:'🤍 Put on ihram and make the intention for Umrah',tawaf:'🕋 Tawaf: circle the Kaaba 7 times',sai:"🚶 Sa'i: walk between Safa and Marwah 7 times",halq:'✂️ Cut your hair to finish Umrah'}[st]]);
    rows.push(['pray','🤲 Pray in the Haram']);if(season&&!J.ihram)rows.push(['j_ihram','🤍 Put on ihram for Hajj (8 Dhul Hijjah)']);if(J.jamarat&&!J.ifadah)rows.push(['j_ifadah','🕋 Tawaf al-Ifadah and Sa\'i']);
    if(season||J.ihram)['mina','arafat','muzdalifah','jamarat'].forEach(s=>rows.push(['go_'+s,'🚌 Hajj bus to '+HOLY[s][2]]))}
  else{if(season||J.ihram){const step={mina:['j_mina','⛺ Spend the day and night in Mina'],arafat:['j_arafat','⛰️ Stand at Arafat and make dua (the day of Arafah)'],muzdalifah:['j_muzdalifah','🌙 Spend the night in Muzdalifah and pick up pebbles'],jamarat:['j_jamarat','🪨 Stone the Jamarat, sacrifice and shave']}[k];if(step)rows.push(step)}
    rows.push(['go_haram','🚌 Bus back to Masjid al-Haram']);['mina','arafat','muzdalifah','jamarat'].filter(s=>s!==k&&(season||J.ihram)).forEach(s=>rows.push(['go_'+s,'🚌 Hajj bus to '+HOLY[s][2]]))}
  const prog=`<p class="sm">Umrah done: ${H.umrah||0} · Hajj done: ${H.hajj||0}${season?' · It is Hajj season.':isd?` · Hajj season is 8–13 Dhul Hijjah (today is ${isd.d}/${isd.m}).`:''}</p>`;
  panel(`<h3>${pl.p.ic} ${esc(pl.p.n)}</h3>${prog}${rows.map(([a,t])=>`<button class="b2" data-rw="h:${a}" style="text-align:left">${t}</button>`).join('')}`)}
function holyDo(a){const H=CTX.holy||(CTX.holy={});H.u=H.u||{};H.j=H.j||{};const save=()=>{try{CTX.onHoly&&CTX.onHoly()}catch(e){}};
  if(a.startsWith('go_')){const k=a.slice(3),h=HOLY[k];if(CTX.money)CTX.money(-5,'Hajj bus');closePanel();hop(h[0],h[1],h[2]);return}
  if(a==='pray'){G.hour+=0.5;CTX.rep&&CTX.rep(1,'Prayed at the Haram');closePanel();say('You prayed in the Haram. Peaceful.',4);return}
  if(a.startsWith('u_')){const st=a.slice(2);H.u[st]=1;G.hour+={ihram:0.3,tawaf:1,sai:1,halq:0.3}[st];if(st==='halq'){H.umrah=(H.umrah||0)+1;H.u={};CTX.rep&&CTX.rep(5,'Completed Umrah');save();closePanel();say('🕋 Umrah complete. May Allah accept it.',6);return}save();closePanel();say({ihram:'You are in ihram. Labbayk Allahumma labbayk.',tawaf:'Seven circuits around the Kaaba. SubhanAllah.',sai:"Seven times between Safa and Marwah, like Hajar."}[st],5);return}
  if(a.startsWith('j_')){const st=a.slice(2),order=['ihram','mina','arafat','muzdalifah','jamarat','ifadah'],need=order[order.indexOf(st)-1];if(need&&!H.j[need]){say('Do the steps in order. Next: '+(order.find(s=>!H.j[s])),3);return}H.j[st]=1;G.hour+={ihram:0.3,mina:4,arafat:6,muzdalifah:6,jamarat:2,ifadah:2}[st];
    if(st==='ifadah'){H.hajj=(H.hajj||0)+1;H.j={};CTX.rep&&CTX.rep(12,'Completed Hajj');save();closePanel();say('🕋 Hajj Mabrur! Your Hajj is complete.',7);return}save();closePanel();say({ihram:'Ihram on. Head to Mina.',mina:'A day of prayer in the tents of Mina.',arafat:'You stood at Arafat. The most important day of Hajj.',muzdalifah:'A night under the sky at Muzdalifah. Pebbles collected.',jamarat:'You stoned the Jamarat, offered your sacrifice and shaved. Now Tawaf al-Ifadah at the Haram.'}[st],5);return}}
function hop(lat,lon,name){const opt=Object.assign({},OPT,{ctx:Object.assign({},CTX,{startHour:G.hour+0.5,arriveNote:'🚌 You arrived at '+name+'.'}),area:{name,lat,lon},_trip:G.homeTrip,_tripName:G.trip});close();open(null,LOOK,opt)}
/* ---------- traffic and people on the real streets ---------- */
let NET=null,netKey='';
function roadNet(){const keys=[...tiles.keys()].filter(k=>tiles.get(k).grp).sort().join(';');if(NET&&keys===netKey)return NET;netKey=keys;const lines=[],ends=new Map();
  tiles.forEach(t=>(t.occ||[]).forEach(([P,w])=>{if(w<5||P.length<4)return;let L=0;for(let i=2;i<P.length;i+=2)L+=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);if(L<12)return;const id=lines.length;lines.push({P,w,L});[[0,P[0],P[1]],[1,P[P.length-2],P[P.length-1]]].forEach(([e,x,z])=>{const k=Math.round(x/5)+','+Math.round(z/5);if(!ends.has(k))ends.set(k,[]);ends.get(k).push([id,e])})}));
  NET={lines,ends};return NET}
function linePt(L,d){const P=L.P;let acc=0;for(let i=2;i<P.length;i+=2){const sl=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);if(acc+sl>=d||i===P.length-2){const u=sl?Math.max(0,Math.min(1,(d-acc)/sl)):0,dx=(P[i]-P[i-2])/(sl||1),dz=(P[i+1]-P[i-1])/(sl||1);return [P[i-2]+(P[i]-P[i-2])*u,P[i-1]+(P[i+1]-P[i-1])*u,dx,dz]}acc+=sl}return [P[0],P[1],1,0]}
function pickLine(near,maxD){const N=roadNet();if(!N.lines.length)return null;for(let k=0;k<30;k++){const L=N.lines[Math.floor(Math.random()*N.lines.length)],d=Math.random()*L.L,p=linePt(L,d),dd=Math.hypot(p[0]-near.x,p[1]-near.z);if(dd<maxD&&dd>25)return {L,d}}return null}
const TCOL=['#e5e7eb','#111827','#9ca3af','#1d4ed8','#b91c1c','#f8fafc','#374151','#065f46','#a16207'],TKEY=['compact','suv','compact','van','truck','compact','suv','muscle'];
function traffic(dt,focus){if(!G||G.room||!PF.FP||!PF.FP._car)return;G.traffic=G.traffic||[];const T0=G.traffic,N=roadNet();if(!N.lines.length)return;
  while(T0.length<9){const s=pickLine(focus,320);if(!s)break;let c;try{c=PF.FP._car(TKEY[Math.floor(Math.random()*TKEY.length)],TCOL[Math.floor(Math.random()*TCOL.length)])}catch(e){break}if(!c||!c.g)break;const w=new T.Group();w.add(c.g);sc.add(w);T0.push({m:w,L:s.L,d:s.d,dir:Math.random()<0.5?1:-1,v:8+Math.random()*5,vc:0})}
  for(let i=T0.length-1;i>=0;i--){const c=T0[i],p0=c.m.position;if(Math.hypot(p0.x-focus.x,p0.z-focus.z)>420||!N.lines.includes(c.L)){sc.remove(c.m);T0.splice(i,1);continue}
    const p=linePt(c.L,c.d),fx=p[2]*c.dir,fz=p[3]*c.dir,ahead=[me.g.position,car&&inCar?car.position:null].concat(T0.filter(o=>o!==c).map(o=>o.m.position)).some(q=>{if(!q)return false;const rx=q.x-p0.x,rz=q.z-p0.z,f=rx*fx+rz*fz,s2=Math.abs(-rx*fz+rz*fx);return f>0&&f<11&&s2<2.6});
    c.vc+=((ahead?0:c.v)-c.vc)*Math.min(1,dt*(ahead?6:1.2));c.d+=c.vc*dt*c.dir;
    if(c.d<0||c.d>c.L.L){const endX=c.dir>0?c.L.P[c.L.P.length-2]:c.L.P[0],endZ=c.dir>0?c.L.P[c.L.P.length-1]:c.L.P[1],k=Math.round(endX/5)+','+Math.round(endZ/5),opts=(N.ends.get(k)||[]).filter(([id])=>N.lines[id]!==c.L);
      if(opts.length){const [id,e]=opts[Math.floor(Math.random()*opts.length)];c.L=N.lines[id];c.dir=e===0?1:-1;c.d=e===0?0.01:c.L.L-0.01}else{c.dir*=-1;c.d=Math.max(0.01,Math.min(c.L.L-0.01,c.d))}}
    const q=linePt(c.L,c.d),off=c.L.w/4,hx=q[2]*c.dir,hz=q[3]*c.dir;c.m.position.set(q[0]-hz*off,0,q[1]+hx*off);c.m.rotation.y=Math.atan2(hx,hz)}}
function pedestrians(dt,focus){if(!G||G.room||!PF.FP||!PF.FP._pedLook||!PF.PEOPLE.ready)return;G.peds=G.peds||[];const A=G.peds;
  while(A.length<10){const s=pickLine(focus,160);if(!s)break;let p;try{p=PF.PEOPLE.make(PF.FP._pedLook('rw'+Math.random(),(CTX&&CTX.cc)||'US'),{lo:true,anim:'walk'})}catch(e){break}sc.add(p.g);A.push({p,L:s.L,d:s.d,dir:Math.random()<0.5?1:-1,side:Math.random()<0.5?1:-1,v:1.1+Math.random()*0.5})}
  for(let i=A.length-1;i>=0;i--){const o=A[i],p0=o.p.g.position;if(Math.hypot(p0.x-focus.x,p0.z-focus.z)>230||!roadNet().lines.includes(o.L)){sc.remove(o.p.g);const L=PF.PEOPLE.live,j=L.indexOf(o.p);if(j>=0)L.splice(j,1);A.splice(i,1);continue}
    o.d+=o.v*dt*o.dir;if(o.d<0||o.d>o.L.L){o.dir*=-1;o.d=Math.max(0,Math.min(o.L.L,o.d))}const q=linePt(o.L,o.d),off=o.L.w/2+1.4,hx=q[2]*o.dir,hz=q[3]*o.dir;o.p.g.position.set(q[0]-q[3]*off*o.side,0,q[1]+q[2]*off*o.side);o.p.g.rotation.y=Math.atan2(hx,hz);PF.PEOPLE.animate(o.p,o.v,dt)}}
function doAct(i){const pl=G.cur,ctx=CTX;if(!pl)return;const a=(pl.p.acts||[])[i];if(!a)return;if(a.flag==='a21'&&(ctx.age||0)<21){say('You need to be 21 for that.');return}
  if(a.flag==='end'){sleep(a.txt);return}if(/^rent:/.test(a.flag)){if((ctx.age||0)<18){say('You need to be 18 to rent a car.');return}if(a.cost>0&&ctx.money&&!ctx.money(-a.cost,'Car rental')){say('Not enough cash for that.');return}G.hour+=a.t;swapCar(a.flag.slice(5));closePanel();leaveRoom();say(a.txt,4);return}if(a.cost>0&&ctx.money&&!ctx.money(-a.cost,`${pl.p.n}: ${a.n}`)){say('Not enough cash for that.');return}
  G.hour+=a.t;if(a.rep&&ctx.rep)ctx.rep(a.rep,pl.p.n);closePanel();say((a.txt||'Done.')+(a.cost?` (−$${a.cost.toLocaleString()})`:''),4)}
function sleep(txt){const ctx=CTX;if(ctx.game&&ctx.phase!=='post'){say('You have a game today! Get to the stadium first.',3);return}G.done=true;const t=txt||'You headed to bed. Big day tomorrow.';close();ctx.onDayEnd&&ctx.onDayEnd(t)}
function onRW(k){const ctx=CTX;if(k==='close'){closePanel();return}
  if(k==='field'){const late=G.hour>(ctx.kick||19)+0.25,hits=G.hits||0,ci=G.drove?0:null;G.done=true;close();ctx.onTakeField&&ctx.onTakeField(hits,ci,late);return}
  if(k==='homeDone'){const h=G.hits||0;G.done=true;close();ctx.onHome&&ctx.onHome(h);return}
  if(k==='rest'){G.hour+=1;closePanel();say('You rested for an hour.');return}
  if(k==='sleep'){sleep();return}
  if(k==='places'){placesPanel();return}
  if(k==='fly'){startFlight();return}if(k==='land'){landPlane();return}
  if(k==='decor'){decorPanel();return}if(k.startsWith('dc:')){const [,key,val]=k.split(':');G.decor=G.decor||{};G.decor[key]=val==='x'?!G.decor[key]:val;saveDecor();const pl=G.room&&G.room.pl;leaveRoomQuiet();if(pl)enterRoom(pl);decorPanel();return}
  if(k[0]==='b'&&k[1]===':'){const pl=G.places[+k.slice(2)];rideTo(pl,G.transit);return}
  if(k==='race'){startRace();return}
  if(k.startsWith('h:')){holyDo(k.slice(2));return}
  if(k==='tq'){const v=(root.querySelector('#rwTq')||{}).value||'';const m=v.split(',').map(x=>x.trim());if(!m[0]){say('Type a town.');return}const two=(m[1]||'').toUpperCase();const us=two.length===2&&PF.GEO.townAny(m[0],two,'US');travelTo(m[0],us?two:'',us?'US':(two||'US'));return}
  if(k[0]==='t'){const d=G.tlist[+k.slice(1)];if(d)travelTo(d[0],d[1],d[2]);return}
  if(k[0]==='a'){doAct(+k.slice(1));return}
  if(k[0]==='g'){const pl=G.places[+k.slice(1)];G.gps=pl;closePanel();say('GPS set: '+pl.p.n+'. Follow the arrow.');return}
  if(k[0]==='r'){const pl=G.places[+k.slice(1)];const sp=roadNear(pl.x,pl.z);G.hour+=0.33;if(inCar){car.position.set(sp[0],0,sp[1]);car.userData.v=0}else me.g.position.set(sp[0],0,sp[1]);closePanel();say('You got a ride to '+pl.p.n+'.');return}}
function placesPanel(){if(!G.places){say('Still finding places…');return}const p0=inCar?car.position:me.g.position;const L=G.places.map((pl,i)=>({pl,i,d:Math.hypot(pl.x-p0.x,pl.z-p0.z)})).sort((a,b)=>(b.pl.home||b.pl.stad||b.pl.school?1:0)-(a.pl.home||a.pl.stad||a.pl.school?1:0)||a.d-b.d);
  panel(`<h3>📍 Places</h3><div style="max-height:55vh;overflow:auto">${L.map(({pl,i,d})=>`<div class="row"><div style="flex:1"><b>${pl.p.ic||'📍'} ${esc(pl.p.n)}</b><br><span class="sm" style="color:${isOpen(pl.p,G.hour)?'#15803d':'#b91c1c'}">${isOpen(pl.p,G.hour)?'Open':'Closed'}</span> <span class="sm">· ${d<300?Math.round(d*3.28)+' ft':(d/1609).toFixed(1)+' mi'}</span></div><button class="b2 s" data-rw="g${i}">GPS</button><button class="b2 s" data-rw="r${i}">Ride</button></div>`).join('')}</div>`)}

/* ---------- screen ---------- */
function ui(){root=document.createElement('div');root.id='rwRoot';root.style.cssText='position:fixed;inset:0;z-index:9999;background:#a9c6e8;touch-action:none;user-select:none;-webkit-user-select:none';
  root.innerHTML=`<style>#rwRoot .b{position:absolute;border:2.5px solid #1f2a44;border-radius:14px;background:#fff;font:700 15px system-ui,sans-serif;color:#1f2a44;padding:10px 14px;box-shadow:2px 3px 0 #1f2a44}
  #rwRoot .b.on{background:#f8e27a}#rwJoy{position:absolute;left:22px;bottom:30px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid rgba(31,42,68,.5)}#rwKnob{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:#fff;border:2.5px solid #1f2a44}
  #rwPanel{position:absolute;inset:0;display:none;place-items:center;background:rgba(15,23,42,.35);z-index:5}#rwPanel .pc{background:#fff;border:2.5px solid #1f2a44;border-radius:18px;box-shadow:3px 4px 0 #1f2a44;padding:14px;width:min(92vw,420px);max-height:85vh;overflow:auto;font:15px system-ui,sans-serif;color:#1f2a44}
  #rwPanel h3{margin:0 0 6px;font-size:19px}#rwPanel p{margin:4px 0 10px}#rwPanel .sm{font-size:12px;opacity:.85}#rwPanel .row{display:flex;gap:6px;align-items:center;border-top:1px solid #eee;padding:6px 0}
  #rwRoot .b2{display:block;width:100%;margin:6px 0;border:2px solid #1f2a44;border-radius:12px;background:#fff;font:700 15px system-ui,sans-serif;color:#1f2a44;padding:10px 12px}#rwRoot .b2.gold{background:#f8e27a}#rwRoot .b2.s{display:inline-block;width:auto;margin:0;padding:6px 10px;font-size:13px}
  #rwEnter{left:50%;transform:translateX(-50%);bottom:190px;display:none;background:#f8e27a;white-space:nowrap;max-width:80vw;overflow:hidden;text-overflow:ellipsis}#rwSay{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);background:rgba(31,42,68,.9);color:#fff;font:600 14px system-ui,sans-serif;padding:8px 12px;border-radius:12px;opacity:0;transition:opacity .3s;max-width:86vw;text-align:center;pointer-events:none}</style>
  <div id="rwHud" style="position:absolute;left:0;right:0;top:env(safe-area-inset-top,0);padding:10px 12px;display:flex;gap:8px;align-items:flex-start;pointer-events:none">
   <div style="pointer-events:auto"><button class="b" id="rwX" style="position:static">✕</button></div>
   <div style="flex:1;text-align:center;font:700 15px system-ui,sans-serif;color:#1f2a44;text-shadow:0 1px 0 #fff"><div id="rwArea"></div><div id="rwStreet" style="font-weight:600;font-size:13px;opacity:.85"></div><div id="rwClock" style="font-weight:700;font-size:13px"></div><div id="rwGps" style="font-weight:700;font-size:13px;color:#b91c1c"></div></div>
   <div style="pointer-events:auto"><button class="b" id="rwPl" style="position:static;display:none">📍</button></div></div>
  <div id="rwRoom" style="position:absolute;left:50%;transform:translateX(-50%);bottom:190px;display:none;gap:8px;align-items:center"><span id="rwRoomN" style="display:none"></span><button class="b" id="rwDo" style="position:static;background:#f8e27a">🛎 Things to do</button><button class="b" id="rwOut" style="position:static">🚪 Leave</button></div><div id="rwSay"></div><div id="rwJoy"><div id="rwKnob"></div></div>
  <button class="b" id="rwEnter"></button><button class="b" id="rwLand" style="right:20px;bottom:180px;display:none;background:#f8e27a">🛬 Land</button><button class="b" id="rwRun" style="right:20px;bottom:110px">🏃 Run</button><button class="b" id="rwCar" style="right:20px;bottom:40px">🚗 Car</button>
  <div id="rwLoad" style="position:absolute;inset:0;display:grid;place-items:center;font:700 16px system-ui,sans-serif;color:#1f2a44;background:#dbe6f5;text-align:center;padding:20px">Loading the real world…</div><div id="rwPanel"></div>
  <div style="position:absolute;right:6px;bottom:4px;font:10px system-ui,sans-serif;color:#1f2a44;opacity:.75;pointer-events:none">© OpenStreetMap contributors · OpenMapTiles · OpenFreeMap</div>`;
  document.body.appendChild(root);root.insertBefore(ren.domElement,root.firstChild);ren.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  root.querySelector('#rwArea').textContent=area.name;nameEl=root.querySelector('#rwStreet');
  root.querySelector('#rwX').onclick=()=>{const c=CTX;close();c&&c.onExit&&c.onExit()};const rb=root.querySelector('#rwRun');rb.onclick=()=>{run=!run;rb.classList.toggle('on',run)};root.querySelector('#rwCar').onclick=toggleCar;if(OPT.canDrive===false)root.querySelector('#rwCar').style.display='none';
  if(CTX){root.querySelector('#rwPl').style.display='';root.querySelector('#rwPl').onclick=placesPanel}
  root.querySelector('#rwLand').onclick=()=>landPlane();
  root.querySelector('#rwDo').onclick=()=>{if(G.room)actsPanel(G.room.pl)};root.querySelector('#rwOut').onclick=()=>leaveRoom();
  root.querySelector('#rwEnter').onclick=()=>{const pl=nearPlace();if(pl){if(inCar){car.userData.v=0}enter(pl)}};
  root.querySelector('#rwPanel').addEventListener('click',e=>{const b=e.target.closest('[data-rw]');if(b&&!b.disabled)onRW(b.dataset.rw);else if(e.target.id==='rwPanel')closePanel()});
  const J=root.querySelector('#rwJoy'),K=root.querySelector('#rwKnob');let jid=null,lid=null,lx=0,ly=0;
  const jset=(e)=>{const r=J.getBoundingClientRect(),x=e.clientX-r.left-65,y=e.clientY-r.top-65,l=Math.min(1,Math.hypot(x,y)/55),a=Math.atan2(y,x);joy.x=Math.cos(a)*l;joy.y=Math.sin(a)*l;K.style.left=(40+joy.x*45)+'px';K.style.top=(40+joy.y*45)+'px'};
  J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(e.pointerId);jset(e);e.stopPropagation()});J.addEventListener('pointermove',e=>{if(e.pointerId===jid)jset(e)});
  const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;K.style.left=K.style.top='40px'};J.addEventListener('pointerup',jend);J.addEventListener('pointercancel',jend);
  const cv=ren.domElement;cv.addEventListener('pointerdown',e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;yaw-=(e.clientX-lx)*0.006;pitch=Math.max(0.05,Math.min(1.2,pitch+(e.clientY-ly)*0.004));lx=e.clientX;ly=e.clientY});
  const lend=e=>{if(e.pointerId===lid)lid=null};cv.addEventListener('pointerup',lend);cv.addEventListener('pointercancel',lend);
  cv.addEventListener('wheel',e=>{camD=Math.max(3,Math.min(40,camD*(e.deltaY>0?1.1:0.9)))},{passive:true});
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('resize',size)}
const kd=e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')toggleCar();if(e.key==='Shift')run=true},ku=e=>{keys[e.key.toLowerCase()]=false;if(e.key==='Shift')run=false};
function size(){if(!ren)return;const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function toggleCar(){if(!car||OPT.canDrive===false)return;const cb=root&&root.querySelector('#rwCar');
  if(inCar){inCar=false;me.g.visible=true;me.g.position.set(car.position.x+Math.cos(car.rotation.y)*2.2,0,car.position.z-Math.sin(car.rotation.y)*2.2);cb&&cb.classList.remove('on');return}
  const d=Math.hypot(car.position.x-me.g.position.x,car.position.z-me.g.position.z);if(d>6){car.position.set(me.g.position.x+Math.sin(yaw+Math.PI/2)*3,0,me.g.position.z+Math.cos(yaw+Math.PI/2)*3);car.rotation.y=yaw+Math.PI;car.userData.v=0}
  inCar=true;if(G)G.drove=true;me.g.visible=false;cb&&cb.classList.add('on')}

function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(0.05,(t-(lastT||t))/1000);lastT=t;if(!me)return;
  let fx=joy.x,fy=joy.y;if(keys.w||keys.arrowup)fy=-1;if(keys.s||keys.arrowdown)fy=1;if(keys.a||keys.arrowleft)fx=-1;if(keys.d||keys.arrowright)fx=1;if(G&&G.paused){fx=fy=0}
  let focus;
  if(G&&G.fly){focus=flightTick(dt,fx,fy);PF.PEOPLE.animate(me,0,dt)}
  else if(inCar){const c=car,u=c.userData;u.v=u.v||0;const thr=-fy,steer=-fx;u.v+=(thr>0?thr*9:thr<0?thr*14:-Math.sign(u.v)*3)*dt;if(Math.abs(u.v)<0.2&&!thr)u.v=0;u.v=Math.max(-8,Math.min(31,u.v));
    c.rotation.y+=steer*dt*Math.min(1,Math.abs(u.v)/6)*1.4*Math.sign(u.v||1);const p={x:c.position.x+Math.sin(c.rotation.y)*u.v*dt,z:c.position.z+Math.cos(c.rotation.y)*u.v*dt};collide(p,1.6);(G&&G.traffic||[]).forEach(o=>{const q=o.m.position,d=Math.hypot(q.x-p.x,q.z-p.z);if(d<2.6){p.x+=(p.x-q.x)/(d||1)*(2.6-d);p.z+=(p.z-q.z)/(d||1)*(2.6-d);p.hit=true;o.vc=0}});if(p.hit){if(Math.abs(u.v)>4&&G)G.hits=(G.hits||0)+1;u.v*=-0.25}c.position.x=p.x;c.position.z=p.z;
    {const d=Math.atan2(Math.sin(c.rotation.y+Math.PI-yaw),Math.cos(c.rotation.y+Math.PI-yaw));if(Math.abs(u.v)>1)yaw+=d*Math.min(1,dt*2.5)}
    focus=c.position;PF.PEOPLE.animate(me,0,dt)}
  else{const l=Math.min(1,Math.hypot(fx,fy)),sp=l*(run?6.5:2.1);let mvx=0,mvz=0;if(l>0.05){const a=Math.atan2(fx,fy)+yaw;mvx=Math.sin(a)*sp;mvz=Math.cos(a)*sp;const tr=Math.atan2(mvx,mvz);let d=tr-me.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));me.g.rotation.y+=d*Math.min(1,dt*10)}
    const p={x:me.g.position.x+mvx*dt,z:me.g.position.z+mvz*dt};if(G&&G.room)roomCollide(p);else collide(p,0.4);me.g.position.x=p.x;me.g.position.z=p.z;PF.PEOPLE.animate(me,sp,dt);focus=me.g.position}
  const hd=(inCar?2:1.5)+focus.y;let cd=G&&G.room?Math.min(camD,4.5):G&&G.fly?28:inCar?Math.max(camD,9):camD;if(!(G&&G.room)){const dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=Math.cos(yaw)*Math.cos(pitch);for(let r=1;r<=cd;r+=0.75){if(solidAt(focus.x+dx*r,hd+dy*r,focus.z+dz*r)){cd=Math.max(1.2,r-0.8);break}}}cam.position.set(focus.x+Math.sin(yaw)*Math.cos(pitch)*cd,hd+Math.sin(pitch)*cd,focus.z+Math.cos(yaw)*Math.cos(pitch)*cd);if(G&&G.room){const R=G.room;cam.position.x=Math.max(-R.W/2+0.4,Math.min(R.W/2-0.4,cam.position.x));cam.position.z=Math.max(-R.D/2+0.4,Math.min(R.D/2-0.4,cam.position.z));cam.position.y=Math.min(cam.position.y,focus.y+3.9)}cam.lookAt(focus.x,hd,focus.z);
  if(G&&G.race&&inCar)raceTick(dt);try{petsTick(dt,focus)}catch(e){}
  {const sf=G&&G.room?G.room.out:focus;stream(sf.x,sf.z);if(!(G&&G.room)){try{traffic(dt,focus);pedestrians(dt,focus)}catch(e){console.warn('rw npc',e)}}else G.room.ppl.forEach(p=>PF.PEOPLE.animate(p,0,dt))}
  if(G&&!G.paused)G.hour+=dt/90;
  if(t-(loop.nt||0)>400){loop.nt=t;const n=streetAt(focus.x,focus.z);if(n!==lastName){lastName=n;nameEl.textContent=n?'📍 '+n:''}const ld=root.querySelector('#rwLoad');if(ld&&tiles.size&&[...tiles.values()].some(x=>x.grp)&&(!CTX||G.planned)){ld.remove()}
    if(G){root.querySelector('#rwClock').textContent='🕒 '+fmtH(G.hour)+(CTX&&CTX.game&&CTX.phase!=='post'?' · Kickoff '+fmtH(CTX.kick||19):'');
      const gp=root.querySelector('#rwGps');if(G.gps){const d=Math.hypot(G.gps.x-focus.x,G.gps.z-focus.z);if(d<20){G.gps=null;gp.textContent=''}else{const a=Math.atan2(G.gps.x-focus.x,G.gps.z-focus.z)-(yaw+Math.PI);const k=((Math.round(-a/(Math.PI/4))%8)+8)%8;gp.textContent=(['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'][k])+' '+G.gps.p.n+' · '+(d<300?Math.round(d*3.28)+' ft':(d/1609).toFixed(1)+' mi')}}else gp.textContent='';
      const en=root.querySelector('#rwEnter'),pl=G.paused||G.room||G.fly?null:nearPlace();if(pl){en.style.display='block';en.textContent=(pl.stad&&CTX.game&&CTX.phase!=='post'?'🏈 ':'')+'Enter '+(pl.p.ic||'')+' '+pl.p.n}else en.style.display='none';
      if(G.places&&!G.room)G.places.forEach(pl=>{if(pl.lab)pl.lab.visible=Math.hypot(pl.x-focus.x,pl.z-focus.z)<(pl.home||pl.stad||pl.school?1500:380)})}}
  ren.render(sc,cam)}

function open(key,look,opt){if(live)return;OPT=opt||{};CTX=OPT.ctx||null;LOOK=look||LOOK;if(look){try{localStorage.setItem('pf-rw-look',JSON.stringify(look))}catch(e){}}
  const A=OPT.area||{name:'Upper Brookville, NY',lat:40.8475,lon:-73.5629};area=A;live=true;G={hour:CTX?(CTX.startHour!=null?CTX.startHour:(CTX.phase==='post'?22:9)):12,cx:0,cz:0,planned:false,hits:0,homeTrip:OPT._trip||null,trip:OPT._tripName||null};
  const go=()=>loadIndex().then(()=>probeRemote()).then(()=>{if(!live)return;T=THREE;ox=lon2x(A.lon);oy=lat2y(A.lat);S=mercM();mats=makeMats();ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
    sc=new T.Scene();sc.background=new T.Color('#a9c6e8');sc.fog=new T.Fog('#b9d0ea',220,900);cam=new T.PerspectiveCamera(60,1,0.3,1000);
    sc.add(new T.HemisphereLight('#ffffff','#6b7355',0.62));const sun=new T.DirectionalLight('#fff3df',0.62);sun.position.set(300,500,200);sc.add(sun);
    const base=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshLambertMaterial({color:'#8fae66'}));base.rotation.x=-Math.PI/2;base.position.y=-0.02;sc.add(base);sc.userData.base=base;
    ui();size();if(!hasTile(Math.floor(ox),Math.floor(oy))){root.querySelector('#rwLoad').textContent='This place is not on the real map in this version yet.';}
    const P=PF.PEOPLE;P.load(ok=>{if(!live)return;me=ok?P.make(look||defaultLook(),{anim:'idle'}):null;if(!me){root.querySelector('#rwLoad').textContent='Could not load your player.';return}sc.add(me.g);if(OPT.canDrive!==false){car=carMesh();sc.add(car);car.userData.v=0}
      stream(0,0);const wait=setInterval(()=>{if(!live){clearInterval(wait);return}const t=tiles.get(tileOf(0,0).join(','));if(t&&t.grp){clearInterval(wait);if(!CTX){const sp=roadNear(0,0);place(sp[0],sp[1])}else if(!G.planned){/* planPlaces moves you home once the tiles around town are in */const sp=roadNear(0,0);place(sp[0],sp[1])}}},100);
      if(CTX)say(CTX.arriveNote||(CTX.game&&CTX.phase!=='post'?`Game day! Kickoff at ${fmtH(CTX.kick||19)} at ${CTX.venue||'the stadium'}. Tap 📍 for places.`:'Tap 📍 to see the places around town.'),5);
      lastT=0;raf=requestAnimationFrame(loop)})});
  if(window.THREE&&PF.PEOPLE)go();else{const s=document.createElement('script');s.src='three.min.js';s.onload=go;document.head.appendChild(s)}}
function close(){if(G){(G.petObjs||[]).forEach(o=>sc&&sc.remove(o.g));G.petObjs=null;if(G.race){sc&&sc.remove(G.race.opp.m);G.race=null}G.fly=null;(G.traffic||[]).forEach(c=>sc&&sc.remove(c.m));(G.peds||[]).concat(G.room?G.room.ppl.map(p=>({p})):[]).forEach(o=>{const L=PF.PEOPLE&&PF.PEOPLE.live;if(L){const j=L.indexOf(o.p);if(j>=0)L.splice(j,1)}});G.traffic=[];G.peds=[];G.room=null}NET=null;netKey='';live=false;cancelAnimationFrame(raf);raf=0;window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('resize',size);
  tiles.forEach(t=>t.grp&&t.grp.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material.map)m.material.map.dispose()}));tiles.clear();loadQ=[];loading=0;if(me&&PF.PEOPLE){const i=PF.PEOPLE.live.indexOf(me);if(i>=0)PF.PEOPLE.live.splice(i,1)}me=null;car=null;inCar=false;
  if(G&&G.places)G.places.forEach(pl=>{if(pl.lab){pl.lab.material.map.dispose();pl.lab.material.dispose()}});
  try{ren.dispose();ren.forceContextLoss()}catch(e){}ren=null;if(root)root.remove();root=null}

/* ---------- the real map for the first-person game (firstperson.js builds it in its own style) ----------
   prepare(lat,lon) loads the tiles around a town and returns everything in metres, x east and z south of the town centre:
   roads, buildings (footprint, height, the real place inside if any), water, green areas, points of interest, street names. */
function prepare(lat,lon,rad){rad=rad==null?1:rad;return Promise.all([loadIndex(),probeRemote()]).then(()=>{const OX=lon2x(lon),OY=lat2y(lat),la=Math.atan(Math.sinh(Math.PI*(1-2*OY/Math.pow(2,Z)))),SM=40075016.7*Math.cos(la)/Math.pow(2,Z),cx=Math.floor(OX),cy=Math.floor(OY),jobs=[];
  for(let i=-rad;i<=rad;i++)for(let j=-rad;j<=rad;j++){const x=cx+i,y=cy+j;if(hasTile(x,y))jobs.push(fetchTile(x,y).then(u=>[x,y,u.length?decodeTile(u):{}]).catch(()=>[x,y,{}]))}
  return Promise.all(jobs).then(list=>{const D={roads:[],bld:[],water:[],green:[],pois:[],names:[],areas:[],hn:[],size:SM*(2*rad+1),lat,lon,O:{OX,OY,SM,cx,cy,Z}};
    list.forEach(([tx,ty,d])=>procTile(D,tx,ty,d,OX,OY,SM));
    /* a real place inside a building gives it its purpose */
    D.pois.forEach(p=>{const b=D.bld.find(b=>p.x>=b.x0&&p.x<=b.x1&&p.z>=b.z0&&p.z<=b.z1&&inPoly(b.o,p.x,p.z));if(b&&!b.poi)b.poi=p});
    return D})})}/* one map tile's roads, buildings, areas, names and places, in meters from the world's origin */
function procTile(D,tx,ty,d,OX,OY,SM){const W2=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(((tx-OX)*EXT+r[i])*SM/EXT,((ty-OY)*EXT+r[i+1])*SM/EXT);return o};
      (d.transportation||[]).forEach(f=>{if(f.type!==2||f.props.brunnel==='tunnel')return;f.parts.forEach(pp=>clipLine(pp,0,EXT).forEach(seg=>{const P=W2(seg),pts=[];for(let i=0;i<P.length;i+=2)pts.push([P[i],P[i+1]]);if(pts.length>1)D.roads.push({pts,cls:f.props.class,sub:f.props.subclass||'',bridge:f.props.brunnel==='bridge',oneway:!!f.props.oneway})}))});
      (d.transportation_name||[]).forEach(f=>{if(!f.props.name)return;f.parts.forEach(pp=>clipLine(pp,0,EXT).forEach(seg=>{const P=W2(seg),pts=[];for(let i=0;i<P.length;i+=2)pts.push([P[i],P[i+1]]);D.names.push({pts,name:f.props.name})}))});
      const poly=(f,arr,extra)=>polys(f.parts).forEach(P=>{const o=clipPoly(P.outer,0,EXT);if(o.length<6)return;arr.push(Object.assign({o:W2(o),holes:P.holes.map(h=>W2(clipPoly(h,0,EXT))).filter(h=>h.length>=6)},extra))});
      (d.water||[]).forEach(f=>{if(f.type===3)poly(f,D.water,{k:f.props.class||''})});
      [['landcover','class'],['landuse','class'],['park','class']].forEach(([L])=>(d[L]||[]).forEach(f=>{if(f.type!==3)return;const k=f.props.class||'',sub=f.props.subclass||'';poly(f,D.green,{k,sub,layer:L})}));
      (d.housenumber||[]).forEach(f=>{if(f.type!==1||!f.parts[0]||!f.props.housenumber)return;const p=f.parts[0];if(p[0]<0||p[1]<0||p[0]>=EXT||p[1]>=EXT)return;const w=W2(p);D.hn.push({x:w[0],z:w[1],n:String(f.props.housenumber)})});
      (d.poi||[]).concat(d.aerodrome_label||[]).forEach(f=>{if(f.type!==1||!f.parts[0])return;const p=f.parts[0];if(p[0]<0||p[1]<0||p[0]>=EXT||p[1]>=EXT)return;const w=W2(p);D.pois.push({x:w[0],z:w[1],cl:f.props.class||'',sub:f.props.subclass||'',name:f.props.name||f.props['name:latin']||'',aero:!!f.props.iata||f.props.class==='international'||f.props.class==='regional'})});
      (d.building||[]).forEach((f,fi)=>{if(f.type!==3)return;const h=Math.max(2.5,+f.props.render_height||5),h0=+f.props.render_min_height||0;polys(f.parts).forEach(P=>{let cx=0,cy=0,n=P.outer.length/2;for(let i=0;i<P.outer.length;i+=2){cx+=P.outer[i];cy+=P.outer[i+1]}cx/=n;cy/=n;if(cx<0||cy<0||cx>=EXT||cy>=EXT)return;const o=W2(P.outer);let a=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0,k=o.length-2;i<o.length;k=i,i+=2){a+=o[k]*o[i+1]-o[i]*o[k+1];x0=Math.min(x0,o[i]);x1=Math.max(x1,o[i]);z0=Math.min(z0,o[i+1]);z1=Math.max(z1,o[i+1])}
        D.bld.push({o,holes:P.holes.map(W2),h,h0,area:Math.abs(a)/2,x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2})})})}
/* load a single tile in an existing world's frame (for streaming the map around you as you move) */
function loadOneTile(tx,ty,O){return Promise.all([loadIndex(),probeRemote()]).then(()=>{if(!hasTile(tx,ty))return null;return fetchTile(tx,ty).then(u=>{const d=u.length?decodeTile(u):{},D={roads:[],bld:[],water:[],green:[],pois:[],names:[],areas:[],hn:[],tx,ty};procTile(D,tx,ty,d,O.OX,O.OY,O.SM);D.pois.forEach(p=>{const b=D.bld.find(b=>p.x>=b.x0&&p.x<=b.x1&&p.z>=b.z0&&p.z<=b.z1&&inPoly(b.o,p.x,p.z));if(b&&!b.poi)b.poi=p});return D})})}

/* career: open your career's first person on the real map */
function career(ctx,look){const T0=(PF.GEO&&PF.GEO.townAny)?PF.GEO.townAny(ctx.city,ctx.state,ctx.cc):null;const lat=T0&&T0.lat,lon=T0&&T0.lon;
  const cars=ctx.cars||[];open(null,look,{ctx,area:{name:`${ctx.city||'Town'}${ctx.state?', '+ctx.state:''}`,lat,lon},car:ctx.canDrive!==false&&cars[0]?{k:cars[0].k,color:cars[0].color}:null,canDrive:ctx.canDrive!==false&&!!cars.length})}
function coversTown(city,state,cc){const T0=(PF.GEO&&PF.GEO.townAny)?PF.GEO.townAny(city,state,cc):null;return !!(T0&&covers(T0.lat,T0.lon))}
const TZC=new Map();function tileZ(z,x,y){const k=z+'/'+x+'/'+y;if(TZC.has(k))return TZC.get(k);if(!SRC.remote)return Promise.resolve(null);const p=fetch(SRC.remote.replace('{z}',z).replace('{x}',x).replace('{y}',y)).then(r=>r.status===204?null:r.ok?r.arrayBuffer():null).then(a=>a?decodeTile(new Uint8Array(a)):null).catch(()=>{TZC.delete(k);return null});TZC.set(k,p);if(TZC.size>400){const f=TZC.keys().next().value;TZC.delete(f)}return p}
PF.RW={loadTile:loadOneTile,open,close,career,covers,coversTown,prepare,SRC,decodeTile,tileZ,remote:()=>!!SRC.remote,ready:()=>Promise.all([loadIndex(),probeRemote()]),_cam:(d,p,y)=>{camD=d;pitch=p;if(y!=null)yaw=y},_state:()=>({tiles:tiles.size,me:me&&me.g.position,inCar,calls:ren&&ren.info.render.calls,tris:ren&&ren.info.render.triangles,car:car&&car.position,loading,q:loadQ.length,places:G&&G.places?G.places.length:0,home:G&&G.home?[G.home.x,G.home.z]:null,stad:G&&G.stad?[G.stad.x,G.stad.z,G.stad.p.n]:null,hour:G&&G.hour}),_places:()=>G&&G.places?G.places.map(p=>[p.p.ic,p.p.n,!!p.p.real,Math.round(p.x),Math.round(p.z)]):[],_enter:i=>enter(G.places[i]),_G:()=>G,_ctx:()=>CTX,_onRW:k=>onRW(k)};
})();
