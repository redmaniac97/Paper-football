/* Paper Football: the 3D look preview. Create My Look and Edit My Look show your real 3D character (the same
   one you walk around as in First Person), head and shoulders, gently idling. Drag to turn it.
   Any element with class "lk3d" and a data-look JSON gets the preview; until three.js and the people models
   load it keeps whatever is inside it (the drawn portrait). One renderer is shared and moved between previews. */
(function(){
const PF=window.PF=window.PF||{};
let ren=null,sc=null,cam=null,cur=null,raf=0,yaw=0.3,vel=0,last=0,drag=null,loading=false;const waiting=[];
function loadThree(cb){if(window.THREE)return cb();const s=document.createElement('script');s.src='three.min.js';s.onload=cb;s.onerror=()=>{};document.head.appendChild(s)}
function ready(cb,fail){if(window.THREE&&PF.PEOPLE&&PF.PEOPLE.ready){try{cb()}catch(e){console.warn('look3d',e);fail&&fail(e)}return}waiting.push([cb,fail]);if(loading)return;loading=true;
  loadThree(()=>{if(!PF.PEOPLE){loading=false;return}PF.PEOPLE.load(ok=>{loading=false;const w=waiting.splice(0);w.forEach(([f,x])=>{try{ok?f():x&&x()}catch(e){console.warn('look3d',e);x&&x(e)}})})})}
/* while the 3D player loads: a loading card with a progress bar (never the old drawing) */
const LCSS='display:grid;place-items:center;align-content:center;gap:10px;width:100%;height:100%;font:600 14px inherit;color:#1f2a44;text-align:center;padding:12px;box-sizing:border-box';
function loadingCard(el){if(el.querySelector('.lk3l'))return;el.innerHTML=`<div class="lk3l" style="${LCSS}"><div style="width:46px;height:46px;border-radius:50%;border:4px solid rgba(31,42,68,.15);border-top-color:#2563eb;animation:lk3spin .9s linear infinite"></div><div>Loading your 3D player...</div><div style="width:70%;height:6px;border-radius:4px;background:rgba(31,42,68,.12);overflow:hidden"><div class="lk3b" style="height:100%;width:4%;background:#2563eb;transition:width .3s"></div></div></div>`;
  if(!document.getElementById('lk3css')){const st=document.createElement('style');st.id='lk3css';st.textContent='@keyframes lk3spin{to{transform:rotate(360deg)}}';document.head.appendChild(st)}
  const t=setInterval(()=>{if(!el.isConnected||!el.querySelector('.lk3b')){clearInterval(t);return}const p=PF.PEOPLE&&PF.PEOPLE.progress||0;el.querySelector('.lk3b').style.width=Math.max(4,Math.round(p*100))+'%'},250)}
function failCard(el,err){const P=PF.PEOPLE;el.innerHTML=`<div style="${LCSS}"><div style="font-size:30px">&#9888;&#65039;</div><div>The 3D player didn't load.</div><div style="font-size:11px;font-weight:400;opacity:.7">${String((P&&P.err)||err||'').replace(/[<>&]/g,'')}</div><button type="button" class="btn small gold lk3r">Try again</button></div>`;
  el.querySelector('.lk3r').addEventListener('click',ev=>{ev.stopPropagation();if(P)P.force=true;mount(el)})}
function setup(){const T=THREE;ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=0.92;
  sc=new T.Scene();sc.add(new T.HemisphereLight('#ffffff','#7c6f64',0.7));const key=new T.DirectionalLight('#fff6ea',1.15);key.position.set(1.4,2.2,2.6);sc.add(key);const fill=new T.DirectionalLight('#cfe0ff',0.45);fill.position.set(-2,1.2,1.5);sc.add(fill);const rim=new T.DirectionalLight('#ffffff',0.6);rim.position.set(0,2,-2.5);sc.add(rim);
  cam=new T.PerspectiveCamera(22,1,0.05,20);
  const c=ren.domElement;c.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  c.addEventListener('pointerdown',e=>{drag={x:e.clientX,y0:yaw};vel=0;c.setPointerCapture&&c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'});
  c.addEventListener('pointermove',e=>{if(!drag)return;const ny=drag.y0+(e.clientX-drag.x)*0.012;vel=ny-yaw;yaw=ny});
  const up=()=>{drag=null;c.style.cursor='grab'};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)}
function drop(){if(!cur)return;sc.remove(cur.p.g);try{cur.p.mesh.geometry.dispose()}catch(e){}const L=PF.PEOPLE.live,i=L.indexOf(cur.p);if(i>=0)L.splice(i,1);cur=null}
function frame(t){raf=0;if(!ren||!ren.domElement.isConnected||!cur)return;const dt=Math.min(0.05,last?(t-last)/1000:0.016);last=t;
  if(!drag){vel*=0.92;yaw+=vel;yaw+=(0.3-yaw)*0.004*(Math.abs(vel)<0.001?1:0)}
  const p=cur.p;p.g.rotation.y=yaw;p.mixer.update(dt);p.post&&p.post();p.bone.Head&&p.bone.Head.rotateX(-0.06);p.g.updateMatrixWorld(true);
  const hp=new THREE.Vector3();p.bone.Head.getWorldPosition(hp);const kk=+cur.kid||0,zz=(1-0.4*kk)*(1+0.22*kk);cam.position.set(hp.x,hp.y-0.05*zz,hp.z+2.35*zz);cam.lookAt(hp.x,hp.y-0.17*zz,hp.z);
  ren.render(sc,cam);raf=requestAnimationFrame(frame)}
function mount(el){const key=el.getAttribute('data-look');if(!key)return;if(!(PF.PEOPLE&&PF.PEOPLE.ready))loadingCard(el);
  ready(()=>{if(!el.isConnected)return;if(!ren)setup();let o;try{o=JSON.parse(key)}catch(e){return}
    if(!cur||cur.key!==key){drop();const p=PF.PEOPLE.make(o,{anim:'idle'});p.mixer.update(0.5);sc.add(p.g);cur={key,p,kid:o.kid}}
    const w=el.clientWidth||200,h=el.clientHeight||240;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    el.innerHTML='';el.appendChild(ren.domElement);el.classList.add('on');last=0;if(!raf)raf=requestAnimationFrame(frame)},e=>{if(el.isConnected)failCard(el,e)})}
PF.LOOK3D={mount};
const scan=()=>document.querySelectorAll('.lk3d:not([data-m])').forEach(e=>{e.setAttribute('data-m','1');mount(e)});
const start=()=>{scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
setTimeout(()=>{try{ready(()=>{})}catch(e){}},1200);
})();
