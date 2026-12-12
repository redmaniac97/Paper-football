/* Paper Football: 3D headshots everywhere, without slowing anything down.
   Every face in the game is worked out by faceSVG (ui.js). When a face is a teen or adult, faceSVG asks HEAD3
   for a saved 3D headshot of that exact look. If there is one, it shows that picture (as cheap as the drawing).
   If not, it shows the drawing for now inside a placeholder, and HEAD3 renders the 3D headshot once, only when
   the face is on screen, one or two per frame in spare time, saves it on the device (IndexedDB) and swaps it in.
   The 3D models load in the background; until they have, everyone keeps the drawn face. */
(function(){
const PF=window.PF=window.PF||{};
const SZ=160,MAXSAVE=1600,DB='pfHeads',ST='h';
const mem=new Map();let db=null,dbReady=false;const pending=new Map();const queue=[];let busy=false;
let ren=null,sc=null,cam=null,loading=false,ready3=false;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
/* saved headshots */
try{const rq=indexedDB.open(DB,1);rq.onupgradeneeded=()=>{rq.result.createObjectStore(ST)};rq.onsuccess=()=>{db=rq.result;
  const tx=db.transaction(ST,'readonly'),os=tx.objectStore(ST),cur=os.openCursor();let n=0;cur.onsuccess=()=>{const c=cur.result;if(c){if(c.value&&c.value.b){mem.set(c.key,URL.createObjectURL(c.value.b));n++}c.continue()}else{dbReady=true;if(n)swapAll()}}};rq.onerror=()=>{dbReady=true}}catch(e){dbReady=true}
function save(k,blob){if(!db)return;try{const tx=db.transaction(ST,'readwrite'),os=tx.objectStore(ST);os.put({b:blob,t:Date.now()},k);
  if(mem.size>MAXSAVE){const c2=db.transaction(ST,'readwrite').objectStore(ST).openCursor();let drop=mem.size-MAXSAVE;c2.onsuccess=()=>{const c=c2.result;if(c&&drop>0){c.delete();const u=mem.get(c.key);if(u){URL.revokeObjectURL(u);mem.delete(c.key)}drop--;c.continue()}}}}catch(e){}}
/* three.js and the people models, loaded quietly */
function want3(){if(ready3||loading)return;loading=true;const go=()=>{if(!PF.PEOPLE){loading=false;return}PF.PEOPLE.load(ok=>{loading=false;ready3=!!ok;if(ok)pump()})};
  if(window.THREE)go();else{const s=document.createElement('script');s.src='three.min.js';s.onload=go;s.onerror=()=>{loading=false};document.head.appendChild(s)}}
function setup(){const T=THREE;ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);ren.setSize(SZ,SZ,false);ren.setClearColor(0x000000,0);ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=0.92;
  sc=new T.Scene();sc.add(new T.HemisphereLight('#ffffff','#7c6f64',0.7));const k=new T.DirectionalLight('#fff6ea',1.15);k.position.set(1.4,2.2,2.6);sc.add(k);const fl=new T.DirectionalLight('#cfe0ff',0.45);fl.position.set(-2,1.2,1.5);sc.add(fl);const rim=new T.DirectionalLight('#ffffff',0.6);rim.position.set(0,2,-2.5);sc.add(rim);
  cam=new T.PerspectiveCamera(20,1,0.05,20)}
function shoot(o){if(!ren)setup();const P=PF.PEOPLE,p=P.make(o,{anim:'idle'});p.mixer.update(1.1);p.post&&p.post();p.bone.Head&&p.bone.Head.rotateX(-0.07);p.g.rotation.y=0.18;sc.add(p.g);p.g.updateMatrixWorld(true);
  const hp=new THREE.Vector3();p.bone.Head.getWorldPosition(hp);const kk=+o.kid||0,z0=(1-0.4*kk)*(1+0.22*kk);cam.position.set(hp.x+0.045*z0,hp.y+0.1*z0,hp.z+0.98*z0);cam.lookAt(hp.x,hp.y+0.075*z0,hp.z);ren.render(sc,cam);
  sc.remove(p.g);try{p.mesh.geometry.dispose()}catch(e){}const i=P.live.indexOf(p);if(i>=0)P.live.splice(i,1);
  return new Promise(res=>ren.domElement.toBlob(b=>res(b),'image/png'))}
/* work through on-screen faces, a little at a time */
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:120}):f=>setTimeout(()=>f({timeRemaining:()=>8}),30);
function pump(){if(busy||!ready3||!queue.length)return;busy=true;idle(async dl=>{const t0=performance.now();
  while(queue.length&&performance.now()-t0<12){const k=queue.shift(),job=pending.get(k);if(!job||mem.has(k))continue;
    if(!onScreen(k)){job.q=false;continue}
    try{const b=await shoot(job.o);if(b){mem.set(k,URL.createObjectURL(b));save(k,b);swap(k)}}catch(e){console.warn('head3',e)}pending.delete(k)}
  busy=false;if(queue.length)pump()})}
function onScreen(k){const els=document.querySelectorAll('.h3q[data-h3k="'+k+'"]');for(const e of els){const r=e.getBoundingClientRect();if(r.bottom>-300&&r.top<innerHeight+300&&r.width>0)return true}return false}
function imgHTML(url,size,bg,cls){return `<img class="h3i${cls?' '+cls:''}" src="${url}" width="${size}" height="${size}" alt="" style="flex:none;border-radius:50%;vertical-align:middle;object-fit:cover;background:${bg}">`}
function swap(k){const url=mem.get(k);if(!url)return;document.querySelectorAll('.h3q[data-h3k="'+k+'"]').forEach(e=>{const s=+e.dataset.sz||56;e.outerHTML=imgHTML(url,s,e.dataset.bg||'var(--card)')})}
function swapAll(){document.querySelectorAll('.h3q').forEach(e=>{if(mem.has(e.dataset.h3k))swap(e.dataset.h3k)})}
/* faceSVG calls this: a saved headshot, or the drawing in a placeholder that will be swapped */
PF.HEAD3={
  html(o,size,tint,svg){const json='v6|'+JSON.stringify(o),k=hash(json),bg=`linear-gradient(${tint},${tint}),var(--card)`;const url=mem.get(k);if(url)return imgHTML(url,size,bg);
    if(!pending.has(k))pending.set(k,{o,q:false});want3();
    return `<span class="h3q" data-h3k="${k}" data-sz="${size}" data-bg="${bg.replace(/"/g,'&quot;')}" style="display:inline-block;flex:none;line-height:0;vertical-align:middle;width:${size}px;height:${size}px">${svg}</span>`},
  ready:()=>ready3};
/* queue placeholders as they appear on screen */
const io=window.IntersectionObserver?new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting)return;const k=en.target.dataset.h3k;if(mem.has(k)){swap(k);return}const j=pending.get(k);if(j&&!j.q){j.q=true;queue.push(k)}});pump()},{rootMargin:'300px'}):null;
const scan=()=>{document.querySelectorAll('.h3q:not([data-w])').forEach(e=>{e.setAttribute('data-w','1');if(mem.has(e.dataset.h3k)){swap(e.dataset.h3k);return}if(io)io.observe(e)})};
const start=()=>{scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
setInterval(()=>{if(ready3&&queue.length)pump()},500);
})();
