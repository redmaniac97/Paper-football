/* Paper Football: city buildings from Kenney's City Kit Commercial (CC0). Real facades with windows, ledges,
   entrances, awnings and rooftop units, drawn as one instanced batch per model so a whole downtown costs
   about twenty draw calls. Low and mid-rise blocks are filled with rows of buildings facing the streets;
   towers get the skyscraper models. Places you can enter get a wide building with its door to the front. */
(function(){
const PF=window.PF=window.PF||{};
const K={ready:false,failed:false,cbs:[],geo:{},size:{},batch:null};
const LOW=['building-a','building-b','building-c','building-d','building-e','building-f','building-g','building-h','building-i','building-j','building-k','building-l','building-m','building-n'];
const SKY=['building-skyscraper-a','building-skyscraper-b','building-skyscraper-c','building-skyscraper-d','building-skyscraper-e'];
const WIDE=['building-e','building-j','building-k','building-n','building-i'];
K.load=function(cb){if(K.ready||K.failed){cb&&cb(K.ready);return}if(cb)K.cbs.push(cb);if(K.loading)return;K.loading=true;const T=window.THREE;
  const done=ok=>{K.ready=ok;K.failed=!ok;K.loading=false;const c=K.cbs;K.cbs=[];c.forEach(f=>{try{f(ok)}catch(e){console.warn(e)}})};
  const go=()=>{const L=new T.GLTFLoader();if(T.MeshoptDecoder)L.setMeshoptDecoder(T.MeshoptDecoder);L.load('people/city.json',g=>{try{K._init(g);const TL=new T.TextureLoader();K.houseTex=[];let n=0;['a','b','c'].forEach((v,i)=>TL.load('people/house_'+v+'.png',t=>{t.flipY=false;K.houseTex[i]=t;if(++n===3)done(true)},undefined,()=>{if(++n===3)done(true)}))}catch(e){console.warn('kit',e);done(false)}},undefined,e=>{console.warn('kit load',e);done(false)})};
  (T.GLTFLoader?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='gltf.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})).then(go).catch(()=>done(false))};
K._init=function(g){const T=THREE;{
    g.scene.updateMatrixWorld(true);let map=null;K.mapOf={};
    g.scene.children.forEach(n=>{const parts=[];const inv=new T.Matrix4().copy(n.matrixWorld).invert();let nmap=null;n.traverse(o=>{if(o.isMesh){if(!map&&o.material&&o.material.map)map=o.material.map;if(!nmap&&o.material&&o.material.map)nmap=o.material.map;const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);parts.push(o.geometry.clone().applyMatrix4(m))}});
      if(!parts.length)return;const nm=String(n.name).replace(/_\d+$/,'');if(K.geo[nm])return;K.mapOf[nm]=nmap||map;const geo=merge(parts);geo.userData.keep=true;geo.computeBoundingBox();K.geo[nm]=geo;const b=geo.boundingBox;K.size[nm]={w:b.max.x-b.min.x,h:b.max.y,d:b.max.z-b.min.z,cx:(b.max.x+b.min.x)/2,cz:(b.max.z+b.min.z)/2}});
    K.mats={};K.mat=K.matFor(map);K.ready=true}};
K.matFor=function(map){const id=map?map.uuid:'none';if(!K.mats[id]){const m=new THREE.MeshStandardMaterial({map,roughness:0.82,metalness:0,envMapIntensity:0.55});m.userData.keep=true;K.mats[id]=m}return K.mats[id]};
K.matOf=function(nm){return K.matFor(K.mapOf&&K.mapOf[nm])};
/* houses: four paint schemes (Kenney's colour map and its three variations) */
K.houseMat=function(v){if(!v||!K.houseTex||!K.houseTex[v-1])return K.matOf('house-a');return K.matFor(K.houseTex[v-1])};
const HOUSES='abcdefghijklmnopqrstu'.split('').map(c=>'house-'+c);
K.houses=function(par,list,R,snow){if(!K.ready||!list.length)return false;const T=THREE,groups={};
  list.forEach(([x,z,yaw,out])=>{const nm=HOUSES[Math.floor(R()*HOUSES.length)],v=snow?0:Math.floor(R()*4),k=nm+'|'+v,S=K.size[nm],s=9+R()*1.2,_o=out&&(out.hw=S.w*s/2,out.hd=S.d*s/2,out.hh=(S.h||0.6)*s,out.ok=1),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),off=new T.Vector3(-S.cx*s,0,-S.cz*s).applyQuaternion(q),m=new T.Matrix4().compose(new T.Vector3(x+off.x,0,z+off.z),q,new T.Vector3(s,s,s));(groups[k]=groups[k]||[]).push(m)});
  for(const [k,ms] of Object.entries(groups)){const [nm,v]=k.split('|'),im=new T.InstancedMesh(K.geo[nm],K.houseMat(+v),ms.length);ms.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;par.add(im);K.reg(im)}return true};
function merge(gs){const T=THREE;let n=0,ni=0;gs.forEach(g=>{n+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),idx=new Uint32Array(ni);let o=0,oi=0;
  gs.forEach(g=>{const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,c=P.count;for(let i=0;i<c;i++){pos[(o+i)*3]=P.getX(i);pos[(o+i)*3+1]=P.getY(i);pos[(o+i)*3+2]=P.getZ(i);if(N){nor[(o+i)*3]=N.getX(i);nor[(o+i)*3+1]=N.getY(i);nor[(o+i)*3+2]=N.getZ(i)}if(U){uv[(o+i)*2]=U.getX(i);uv[(o+i)*2+1]=U.getY(i)}}
    if(g.index){const I=g.index;for(let k=0;k<I.count;k++)idx[oi+k]=I.getX(k)+o;oi+=I.count}else{for(let k=0;k<c;k++)idx[oi+k]=o+k;oi+=c}o+=c});
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setIndex(new T.BufferAttribute(idx,1));return G}

/* batches for one world build */
K.begin=function(){K.batch={}};
const _m=()=>new THREE.Matrix4();
K.place=function(par,name,x,z,yaw,s,sy){if(!K.batch||!K.geo[name])return false;const T=THREE,S=K.size[name],m=_m();
  /* model origin: centred footprint on the ground; Kenney fronts face -z, so yaw 0 here means the front faces -z */
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),off=new T.Vector3(-S.cx*s,0,-S.cz*s).applyQuaternion(q);
  m.compose(new T.Vector3(x+off.x,0,z+off.z),q,new T.Vector3(s,sy||s,s));if(par&&!par.isScene){par.updateMatrix();m.premultiply(par.matrix)}(K.batch[name]=K.batch[name]||[]).push(m);return true};
const pick=(R,a)=>a[Math.floor(R()*a.length)];
/* a city block cell (centre x,z; w x d footprint; target height h): rows of buildings facing out to the streets, or a tower */
K.fill=function(par,x,z,w,d,h,R){if(!K.ready||!K.batch)return false;
  if(h>34){/* tower: a skyscraper that fills the footprint, a little taller or shorter to match */
    const nm=h>110?'building-skyscraper-d':h>85?pick(R,['building-skyscraper-b','building-skyscraper-d']):h>60?pick(R,['building-skyscraper-c','building-skyscraper-e','building-skyscraper-b']):pick(R,['building-skyscraper-a','building-skyscraper-c','building-skyscraper-e']),S=K.size[nm];
    const s=Math.min(w/S.w,d/S.d)*0.96,sy=Math.max(0.8,Math.min(1.7,h/(S.h*s)))*s;K.place(par,nm,x,z,R()<0.5?0:Math.PI,s,sy);
    /* a lower podium wing beside it when the lot is wide */if(w-S.w*s>10){const nm2=pick(R,['building-e','building-k','building-j']),S2=K.size[nm2],s2=Math.min(9,(w-S.w*s)/S2.w*0.9);K.place(par,nm2,x+w/2-S2.d*s2/2-0.5,z,Math.PI/2*(R()<0.5?1:-1),s2)}return true}
  /* low and mid-rise: about 3.4 m floors; front row faces +z, back row faces -z, buildings side by side */
  const s=8.2+R()*0.8,rows=d>18?2:1,rowD=d/rows;
  for(let r=0;r<rows;r++){const faceSouth=rows===1?(R()<0.5):(r===1),zc=z-d/2+rowD*(r+0.5);let xx=x-w/2;
    let guard=0;while(xx<x+w/2-3&&guard++<8){const room=x+w/2-xx;let cand=LOW.filter(n=>K.size[n].w*s<=room+0.5);if(!cand.length)break;
      /* prefer heights near the target */cand.sort((a,b)=>Math.abs(K.size[a].h*s-h)-Math.abs(K.size[b].h*s-h));const nm=cand[Math.min(cand.length-1,Math.floor(R()*Math.min(4,cand.length)))],S=K.size[nm];
      const sd=Math.min(s,rowD/S.d*0.98),ss=Math.min(s,sd*1.15);K.place(par,nm,xx+S.w*ss/2,zc,faceSouth?Math.PI:0,ss);xx+=S.w*ss+0.4}}
  return true};
/* a place you can walk into: one wide building with its door to the front (front face at frontZ) */
K.placeFront=function(par,x,frontZ,w,d,h,R){if(!K.ready)return null;const T=THREE,cand=WIDE.slice().sort((a,b)=>Math.abs(K.size[a].h/K.size[a].w*w-h)-Math.abs(K.size[b].h/K.size[b].w*w-h)),nm=cand[Math.floor(R()*2)],S=K.size[nm];
  const s=Math.min(w/S.w,d/S.d*1.1)*0.98,dd=S.d*s;
  if(K.batch&&par&&par.isScene){K.place(par,nm,x,frontZ-dd/2,Math.PI,s);return{d:dd,h:S.h*s}}
  /* streamed districts: a plain mesh (shared geometry) */const m=new T.Mesh(K.geo[nm],K.matOf(nm));m.scale.setScalar(s);m.rotation.y=Math.PI;m.position.set(x+S.cx*s,0,frontZ-dd/2+S.cz*s);m.castShadow=true;m.receiveShadow=true;par.add(m);return{d:dd,h:S.h*s}};
K.end=function(sc){if(!K.batch)return;const T=THREE;for(const [nm,list] of Object.entries(K.batch)){const im=new T.InstancedMesh(K.geo[nm],K.matOf(nm),list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.userData.kit=nm;sc.add(im);K.reg(im)}K.batch=null};
/* distance culling for the instanced kit models: only houses/buildings within sight are drawn (a big city has thousands, ~3k triangles each) */
K.live=[];K.reg=function(im){im.userData.all=im.instanceMatrix.array.slice(0,im.count*16);K.live.push(im)};
K.cull=function(px,pz,r){const r2=r*r;K.live=K.live.filter(im=>{let p=im;while(p.parent)p=p.parent;if(!p.isScene)return false;const A=im.userData.all,N=A.length>>4,D=im.instanceMatrix.array;let c=0;for(let i=0;i<N;i++){const dx=A[i*16+12]-px,dz=A[i*16+14]-pz;if(dx*dx+dz*dz<r2){if(c!==i)D.set(A.subarray(i*16,i*16+16),c*16);c++}}if(c!==im.count||c){im.count=c;im.instanceMatrix.needsUpdate=true}return true})};
K.LOW=LOW;K.HOUSES=HOUSES;K.WIDE=WIDE;PF.KIT=K;
})();
