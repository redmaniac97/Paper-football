/* Paper Football: real people. Rigged, animated characters (Quaternius Universal Base Characters and
   Universal Animation Library, CC0) dressed from a look: skin tone, hair, clothes, head cover, height and build.
   Each person is ONE skinned mesh (body, clothes, hair, brows and eyes merged, one draw call) with its own
   animation mixer. Crowds use the low-detail meshes; you and the people you talk to get the full ones. */
(function(){
const PF=window.PF=window.PF||{};
const BASE='people/';
const P={ready:false,failed:false,cbs:[],live:[]};
const PART={body:0,cloth:1,hair:2,eyes:3};
/* average colour of the skin in the body textures (the tint maps it onto any skin tone) */
const SKIN_REF={m:[159,114,81],f:[168,123,85]},HAIR_REF=143;
const CLIP={idle:'Idle_Loop',walk:'Walk_Loop',jog:'Jog_Fwd_Loop',run:'Sprint_Loop',talk:'Idle_Talking_Loop',sit:'Sitting_Idle_Loop',drive:'Driving_Loop',dance:'Dance_Loop',kneel:'Fixing_Kneeling',cheer:'Jump_Loop',interact:'Interact',push:'Push_Loop',crouch:'Crouch_Idle_Loop',formal:'Walk_Formal_Loop',carry:'Walk_Carry_Loop',folded:'Idle_FoldArms_Loop',phone:'Idle_TalkingPhone_Loop',no:'Idle_No_Loop',yes:'Yes',throw:'OverhandThrow',eat:'Consume',open:'Chest_Open',rail:'Idle_Rail_Loop',getup:'LayToIdle',hit:'Hit_Knockback',water:'Farm_Watering',slide:'Slide_Loop',swim:'Swim_Fwd_Loop',swimIdle:'Swim_Idle_Loop',crouchWalk:'Crouch_Fwd_Loop',punch:'Punch_Cross',jab:'Punch_Jab',die:'Death01',hitChest:'Hit_Chest',hitHead:'Hit_Head',roll:'Roll',jumpStart:'Jump_Start',jumpLand:'Jump_Land',sitDown:'Sitting_Enter',standUp:'Sitting_Exit',lantern:'Idle_Lantern_Loop'};

function script(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}

/* calmer, more natural movement: the stock walk, jog and sprint are cartoonish (head jutting, deep knee bend,
   wild arms, hard sprint lean). For each bone, rotations are pulled toward that bone's average (smaller swing)
   and the average itself toward the standing pose (better posture). Hips bounce less. */
const TUNE={Walk_Loop:{pelvis:[0.85,0.35],spine:[0.75,0.6],neck_01:[0.65,0.85],Head:[0.6,0.85],clavicle:[0.7,0.5],upperarm:[0.8,0.25],lowerarm:[0.6,0.5],hand:[0.5,0.7],thigh:[0.95,0.12],calf:[0.85,0.32],foot:[0.9,0.1],bounce:0.55,fixFeet:1},
  Walk_Formal_Loop:{pelvis:[0.9,0.2],spine:[0.85,0.35],neck_01:[0.8,0.5],Head:[0.75,0.5],upperarm:[0.9,0.1],lowerarm:[0.8,0.2],bounce:0.7},
  Jog_Fwd_Loop:{pelvis:[0.85,0.35],spine:[0.75,0.55],neck_01:[0.65,0.8],Head:[0.6,0.8],clavicle:[0.7,0.4],upperarm:[0.8,0.15],lowerarm:[0.75,0.3],hand:[0.5,0.6],thigh:[0.95,0],calf:[0.95,0],bounce:0.65},
  Sprint_Loop:{pelvis:[0.85,0.5],spine:[0.7,0.7],neck_01:[0.65,0.8],Head:[0.6,0.8],clavicle:[0.65,0.45],upperarm:[0.7,0.2],lowerarm:[0.75,0.25],hand:[0.5,0.6],thigh:[0.92,0.05],calf:[0.92,0],bounce:0.65}};
function tuneClips(clips,measure){if(measure)for(const cn in TUNE)if(clips[cn]&&TUNE[cn].fixFeet)clips[cn]._footMin0=measure(clips[cn]);const T=THREE,idle=clips.Idle_Loop;if(!idle)return;const avgOf=v=>{const q=new T.Quaternion(0,0,0,0),r=new T.Quaternion(v[0],v[1],v[2],v[3]);for(let i=0;i<v.length;i+=4){let a=new T.Quaternion(v[i],v[i+1],v[i+2],v[i+3]);if(a.dot(r)<0)a.set(-a.x,-a.y,-a.z,-a.w);q.x+=a.x;q.y+=a.y;q.z+=a.z;q.w+=a.w}return q.normalize()};
  const idleAvg={};idle.tracks.forEach(t=>{if(t.name.endsWith('.quaternion'))idleAvg[t.name]=avgOf(t.values)});
  for(const cn in TUNE){const c=clips[cn];if(!c)continue;const P2=TUNE[cn];
    c.tracks.forEach(t=>{const [bn,prop]=t.name.split('.');const key=bn.replace(/_0\d$|_[lr]$/,'').replace(/^spine$/,'spine');const cfg=P2[bn]||P2[key];
      if(prop==='quaternion'&&cfg){const [amp,toI]=cfg,v=t.values,avg=avgOf(v),ia=idleAvg[t.name],center=ia?avg.clone().slerp(ia,toI):avg.clone();(c._avg=c._avg||{})[bn]=center.clone();const inv=avg.clone().invert(),id=new T.Quaternion(),q=new T.Quaternion(),d=new T.Quaternion();
        for(let i=0;i<v.length;i+=4){q.set(v[i],v[i+1],v[i+2],v[i+3]);d.copy(inv).multiply(q);if(d.w<0)d.set(-d.x,-d.y,-d.z,-d.w);d.copy(id.clone().slerp(d,amp));q.copy(center).multiply(d).normalize();v[i]=q.x;v[i+1]=q.y;v[i+2]=q.z;v[i+3]=q.w}}
      if(prop==='position'&&(bn==='pelvis')&&P2.bounce!=null){const v=t.values;let m=0;for(let i=2;i<v.length;i+=3)m+=v[i];m/=v.length/3;for(let i=2;i<v.length;i+=3)v[i]=m+(v[i]-m)*P2.bounce}})
    if(P2.fixFeet&&measure){const pt=c.tracks.find(t=>t.name==='pelvis.position');if(pt){const d=c._footMin0-measure(c);if(Math.abs(d)<0.2)for(let i=2;i<pt.values.length;i+=3)pt.values[i]+=d}}}}
/* lowest foot height over a clip, on the male rig */
/* heads up: the stock poses look at the ground */
/* relaxed standing: arms hang closer to the body and the feet sit closer together than the stock idle */
function relaxIdle(clips){if(clips._relaxed)return;clips._relaxed=1;const T=THREE,q=new T.Quaternion(),Z=new T.Vector3(0,0,1),rz=a=>new T.Quaternion().setFromAxisAngle(Z,a);
  const adj={Idle_Loop:{upperarm_l:rz(-0.15),upperarm_r:rz(0.15),thigh_l:rz(0.075),thigh_r:rz(-0.075)},Idle_Talking_Loop:{thigh_l:rz(0.06),thigh_r:rz(-0.06)},Idle_TalkingPhone_Loop:{thigh_l:rz(0.06),thigh_r:rz(-0.06)},Idle_FoldArms_Loop:{thigh_l:rz(0.06),thigh_r:rz(-0.06)}};
  for(const cn in adj){const c=clips[cn];if(!c)continue;c.tracks.forEach(t=>{const [bn,pr]=t.name.split('.');const d=adj[cn][bn];if(pr!=='quaternion'||!d)return;const v=t.values;for(let i=0;i<v.length;i+=4){q.set(v[i],v[i+1],v[i+2],v[i+3]).multiply(d).normalize();v[i]=q.x;v[i+1]=q.y;v[i+2]=q.z;v[i+3]=q.w}})}}
function liftHeads(clips){const T=THREE,q=new T.Quaternion(),rx={Head:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-0.16),neck_01:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-0.08)};
  ['Idle_Loop','Idle_Talking_Loop','Walk_Loop','Walk_Formal_Loop','Idle_TalkingPhone_Loop','Jog_Fwd_Loop','Sprint_Loop','Idle_FoldArms_Loop','Sitting_Idle_Loop','Sitting_Talking_Loop'].forEach(cn=>{const c=clips[cn];if(!c)return;c.tracks.forEach(t=>{const [bn,pr]=t.name.split('.');if(pr!=='quaternion'||!rx[bn])return;const v=t.values;for(let i=0;i<v.length;i+=4){q.set(v[i],v[i+1],v[i+2],v[i+3]).multiply(rx[bn]).normalize();v[i]=q.x;v[i+1]=q.y;v[i+2]=q.z;v[i+3]=q.w}})})}
function footMin(clip){const T=THREE,S=P.src&&P.src.m;if(!S)return 0;const r=T.SkeletonUtils.clone(S.rig),mx=new T.AnimationMixer(r),a=mx.clipAction(clip);a.play();const bones={};r.traverse(o=>{if(o.isBone)bones[o.name]=o});const v=new T.Vector3();let mn=9;
  for(let k=0;k<20;k++){mx.setTime(clip.duration*k/20);r.updateMatrixWorld(true);for(const b of['foot_l','foot_r','ball_l','ball_r'])if(bones[b]){bones[b].getWorldPosition(v);mn=Math.min(mn,v.y)}}mx.stopAllAction();return mn}
P.load=function(cb){if(P.ready){cb&&cb(true);return}if(P.failed&&!P.loading){if((P.tries||0)>=3&&!P.force){cb&&cb(false);return}P.force=false;P.failed=false;P.tries=(P.tries||0)+1}if(cb)P.cbs.push(cb);if(P.loading)return;P.loading=true;
  const T=window.THREE,done=ok=>{P.ready=ok;P.failed=!ok;P.loading=false;const c=P.cbs;P.cbs=[];c.forEach(f=>{try{f(ok)}catch(e){console.warn(e)}})};
  const go=()=>{const L=new T.GLTFLoader();if(T.MeshoptDecoder)L.setMeshoptDecoder(T.MeshoptDecoder);
    const SZ={'male.json':1168137,'female.json':1183600,'anims.json':757092},got={},prog=f=>e=>{if(e&&e.loaded){got[f]=e.loaded;let t=0;for(const k in got)t+=Math.min(got[k],SZ[k]||got[k]);P.progress=Math.min(0.95,t/3300000)}};P.progress=0.02;
    const gl=f=>new Promise((res,rej)=>L.load(BASE+f,res,prog(f),rej)),TL=new T.TextureLoader(),tx=f=>new Promise((res,rej)=>TL.load(BASE+f,t=>{t.flipY=false;t.anisotropy=4;res(t)},undefined,rej));
    const more=fetch(BASE+'anims2.json').then(r=>r.ok?r.json():[]).catch(()=>[]);
    Promise.all([gl('male.json'),gl('female.json'),gl('anims.json'),tx('male_skin.jpg'),tx('female_skin.jpg'),tx('hair1.jpg'),tx('hair2.jpg'),tx('eye.jpg'),more]).then(([m,f,a,sm,sf,h1,h2,ey,a2])=>{
      P.src={m:prep(m,'m'),f:prep(f,'f')};P.clips={};a.animations.forEach(c=>P.clips[c.name]=c);(a2||[]).forEach(c=>{try{const tr=c.tr.map(([n,v])=>n.endsWith('.quaternion')?new T.QuaternionKeyframeTrack(n,c.times,v):new T.VectorKeyframeTrack(n,c.times,v));P.clips[c.name]=new T.AnimationClip(c.name,c.dur,tr)}catch(e){}});try{tuneClips(P.clips,footMin);liftHeads(P.clips);relaxIdle(P.clips)}catch(e){console.warn('tune',e)}P.tex={m:sm,f:sf,h1,h2,eye:ey};P.mat={};P.progress=1;done(true)}).catch(e=>{console.warn('people load',e);P.err=String(e&&e.message||e).slice(0,120);done(false)})};
  (T.GLTFLoader?Promise.resolve():script('gltf.js')).then(go).catch(e=>{console.warn('gltf.js',e);done(false)})};

/* the source model: its parts by name, the skeleton, where the head is */
/* the source models are sculpted like bodybuilders (abs, pecs, veins of muscle). Smooth that out of the body and
   the clothes once, at load: Taubin smoothing over vertices welded by position (so UV seams stay closed), strongest
   on the torso and legs, none on the head, hands and feet. Then rebuild smooth normals. */
function relax(m,sex){const T=THREE,g=m.geometry,A=g.attributes.position,N=g.attributes.normal,I=g.index&&g.index.array;if(!I)return;const n=A.count,BM=m.bindMatrix,BI=new T.Matrix4().copy(BM).invert(),v=new T.Vector3();
  const P=new Float32Array(n*3);for(let i=0;i<n;i++){v.fromBufferAttribute(A,i).applyMatrix4(BM);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
  const key=new Map(),grp=new Int32Array(n);let G=0;for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2000)+','+Math.round(P[i*3+1]*2000)+','+Math.round(P[i*3+2]*2000);let gi=key.get(k);if(gi==null){gi=G++;key.set(k,gi)}grp[i]=gi}
  const gp=new Float32Array(G*3),gc=new Float32Array(G);for(let i=0;i<n;i++){const q=grp[i];gp[q*3]+=P[i*3];gp[q*3+1]+=P[i*3+1];gp[q*3+2]+=P[i*3+2];gc[q]++}for(let q=0;q<G;q++){gp[q*3]/=gc[q];gp[q*3+1]/=gc[q];gp[q*3+2]/=gc[q]}
  const nb=Array.from({length:G},()=>new Set());for(let t=0;t<I.length;t+=3){const a=grp[I[t]],b=grp[I[t+1]],c=grp[I[t+2]];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  const hy=HREF[sex].y0,wt=new Float32Array(G);for(let q=0;q<G;q++){const x=Math.abs(gp[q*3]),y=gp[q*3+1];let w=sm3(0.05,0.16,y)*sm3(hy-0.13,hy-0.25,y)*sm3(sex==='f'?0.7:0.78,sex==='f'?0.6:0.68,x);wt[q]=w}
  const L=[...nb].map(s=>[...s]),tmp=new Float32Array(G*3);
  const pass=f=>{for(let q=0;q<G;q++){const l=L[q];if(!l.length||!wt[q]){tmp[q*3]=gp[q*3];tmp[q*3+1]=gp[q*3+1];tmp[q*3+2]=gp[q*3+2];continue}let x=0,y=0,z=0;for(const r of l){x+=gp[r*3];y+=gp[r*3+1];z+=gp[r*3+2]}x/=l.length;y/=l.length;z/=l.length;const k=f*wt[q];tmp[q*3]=gp[q*3]+(x-gp[q*3])*k;tmp[q*3+1]=gp[q*3+1]+(y-gp[q*3+1])*k;tmp[q*3+2]=gp[q*3+2]+(z-gp[q*3+2])*k}gp.set(tmp)};
  for(let it=0;it<14;it++){pass(0.6);pass(-0.63)}
  const fn=new Float32Array(G*3),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let t=0;t<I.length;t+=3){const A1=grp[I[t]],B1=grp[I[t+1]],C1=grp[I[t+2]];a.set(gp[A1*3],gp[A1*3+1],gp[A1*3+2]);b.set(gp[B1*3],gp[B1*3+1],gp[B1*3+2]);c.set(gp[C1*3],gp[C1*3+1],gp[C1*3+2]);b.sub(a);c.sub(a);b.cross(c);for(const q of[A1,B1,C1]){fn[q*3]+=b.x;fn[q*3+1]+=b.y;fn[q*3+2]+=b.z}}
  const NB=new T.Matrix3().getNormalMatrix(BI),nn=new T.Vector3();
  for(let i=0;i<n;i++){const q=grp[i];if(!wt[q])continue;const w=Math.min(1,wt[q]*1.5);v.set(gp[q*3],gp[q*3+1],gp[q*3+2]).applyMatrix4(BI);A.setXYZ(i,v.x,v.y,v.z);nn.set(fn[q*3],fn[q*3+1],fn[q*3+2]).applyMatrix3(NB).normalize();const ox=N.getX(i),oy=N.getY(i),oz=N.getZ(i);nn.set(ox+(nn.x-ox)*w,oy+(nn.y-oy)*w,oz+(nn.z-oz)*w).normalize();N.setXYZ(i,nn.x,nn.y,nn.z)}
  A.needsUpdate=true;N.needsUpdate=true}
const RELAX=/^(Body|Tee|LongSleeve|Jacket|Pants|Shorts|Skirt|Robe)(_lo)?$/;
function prep(g,sex){const parts={};let skel=null,armature=null;g.scene.traverse(o=>{if(o.isSkinnedMesh){parts[o.name]=o;skel=skel||o.skeleton}});for(const nm in parts)if(RELAX.test(nm)){try{relax(parts[nm],sex)}catch(e){console.warn('relax',nm,e)}}
  armature=skel.bones[0];while(armature.parent&&armature.parent!==g.scene)armature=armature.parent;
  /* a rig with just the body, so cloning a person copies one skinned mesh, not forty */
  const rig=THREE.SkeletonUtils.clone(g.scene),dead=[];rig.traverse(o=>{if(o.isSkinnedMesh&&o.name!=='Body')dead.push(o)});dead.forEach(o=>o.parent&&o.parent.remove(o));
  return{scene:g.scene,rig,parts,skel,sex}}

/* one material per sex and level of detail, shared by everyone: texture chosen per part, colour per vertex */
function material(sex){const k=sex;if(P.mat[k])return P.mat[k];const T=THREE,m=new T.MeshLambertMaterial({map:P.tex[sex],vertexColors:true});
  m.onBeforeCompile=sh=>{sh.uniforms.hairMap={value:sex==='m'?P.tex.h1:P.tex.h2};sh.uniforms.eyeMap={value:P.tex.eye};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float part;\nvarying float vPart;').replace('#include <uv_vertex>','#include <uv_vertex>\nvPart=part;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D hairMap;uniform sampler2D eyeMap;varying float vPart;')
      .replace('#include <map_fragment>',`{vec4 tx=vec4(1.0);if(vPart<0.5)tx=texture2D(map,vUv);else if(vPart<1.5){float n=fract(sin(dot(floor(vUv*512.0),vec2(12.9898,78.233)))*43758.5453);tx=vec4(vec3(0.94+0.06*n),1.0);}else if(vPart<2.5)tx=texture2D(hairMap,vUv);else tx=texture2D(eyeMap,vUv);diffuseColor*=tx;}`)};
  m.customProgramCacheKey=()=>'pfperson';return P.mat[k]=m}

/* ---- heads that match the drawn portraits: face shape, 3D hair for every cut, and beard styles ----
   Everything is built in the model's bind pose and skinned to the Head bone, so it moves with the animations.
   HREF: where the head sits on each body (head bone height and depth, skull centre and radii). */
const HREF={m:{y0:1.60,z0:-0.017,c:[0,1.735,-0.012],r:[0.08,0.085,0.097]},f:{y0:1.55,z0:-0.011,c:[0,1.69,-0.016],r:[0.081,0.083,0.1]}};
/* face shapes: overall width, jaw, chin, length, forehead */
const SHAPE3={kid:[1.05,1.02,1.04,0.88,1.03],chiseled:[1.0,1.12,1.08,1.05,0.98],wide:[1.13,1.06,1.06,0.95,1.05],narrow:[0.89,0.9,0.86,1.07,0.92],egg:[1.0,0.84,0.74,1.06,1.04],angular:[0.97,0.93,0.78,1.04,0.85],oval:[1,.9,.86,1.01,1],round:[1.1,1.06,1.12,.93,1.02],square:[1.05,1.13,1.22,.99,1.01],softsquare:[1.03,1.04,1.06,1,1],long:[.93,.9,.86,1.14,.97],oblong:[.96,1.0,1.0,1.12,1],rectangle:[1.0,1.11,1.18,1.12,1],heart:[1.05,.8,.66,1,1.06],diamond:[.98,.86,.72,1.04,.85],triangle:[.95,1.14,1.16,1,.85]};
const sm3=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
function deformer(sex,shape,kind,bf){let F=SHAPE3[shape];if(!F&&!bf)return null;F=F||[1,1,1,1,1];const R=HREF[sex];let [w,jaw,chin,len,fh]=F;if(bf){w*=bf[0];jaw*=bf[1];chin*=bf[1]}const mid=0.09;
  return (v,hk=1)=>{const hy=v.y-R.y0;if(hy<-0.085||hk<=0)return;const bw=sm3(-0.085,-0.025,hy)*hk;
    let sx=1+(w-1)*bw;if(kind!=='hair'){sx*=1+(jaw-1)*sm3(0.085,-0.02,hy)*bw;sx*=1+(chin/jaw-1)*sm3(0.02,-0.05,hy)*0.85*bw}sx*=1+(fh-1)*sm3(0.1,0.19,hy);
    v.x*=sx;if(kind!=='hair'&&v.z>R.z0)v.z=R.z0+(v.z-R.z0)*(1+(chin-1)*0.35*sm3(0.03,-0.05,hy)*bw);
    v.y=v.y+(hy-mid)*(len-1)*bw}}
/* which base hair mesh and which added pieces each cut gets */
const HAIR3={buzz:'B',fade:'B',highfade:'B',kfade:'B',waves:'B',cornrows:'B',taper:'S',crew:'S',short:'S',sidepart:'S',slick:'S',frenchcrop:'S',crop:'S',fringe:'S',bowl:'S',kmessy:'S',curtains:'S',wolf:'S',
  pomp:'S+',quiff:'S+',spiky:'B+',mohawk:'+',fauxhawk:'B+',hightop:'B+',afro:'B+',puffs:'B+',curly:'B+',curlytop:'B+',curlfade:'B+',kcurl:'B+',blowout:'B+',twists:'B+',locs:'B+',braids:'B+',bantu:'B+',
  manbun:'S+',bun:'B+',messybun:'B+',halfup:'L+',pony:'B+',ponytail:'B+',highpony:'B+',pigtails:'B+',sidebraid:'L+',pixie:'B+',
  undercut:'B+',mullet:'S+',flattop:'B+',edgar:'B+',caesar:'B',shag:'S+',curlybob:'L+',butterfly:'L',dutchbraids:'B+',braidpony:'B+',afropuff:'B+',
  long:'L',wavy:'L',sidebang:'L',lob:'L',bob:'L',longcurly:'L+',receding:'B',shaved:null,bald:null};
function hairExtras(sex,st,lo){const T=THREE,R=HREF[sex],C=R.c,RR=R.r,out=[],f=sex==='f';
  const at=(u,v,w)=>[C[0]+u*RR[0],C[1]+v*RR[1],C[2]+w*RR[2]];
  const seg=lo?8:16;
  const put=(geo,p,rot,scl)=>{geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(p[0],p[1],p[2]),new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]))),new T.Vector3(...(scl||[1,1,1]))));out.push(geo);return geo};
  const bumpy=(geo,amp,fr)=>{const A=geo.attributes.position,N=geo.attributes.normal;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),n=Math.sin(x*fr)*Math.sin(y*fr*1.13+1.7)*Math.sin(z*fr*0.91+0.6);const k=amp*(0.4+0.6*Math.abs(n));A.setXYZ(i,x+N.getX(i)*k,y+N.getY(i)*k,z+N.getZ(i)*k)}geo.computeVertexNormals();return geo};
  const sph=(p,r,bmp,full=true,rot=null)=>{const g=put(new T.SphereGeometry(1,seg,Math.round(seg*0.75),0,Math.PI*2,0,full?Math.PI:Math.PI*0.6),p,rot,r);if(bmp)bumpy(g,bmp[0],bmp[1]);return g};
  const tube=(pts,r)=>{const cv=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(q[0],q[1],q[2])));out.push(new T.TubeGeometry(cv,lo?6:12,r,lo?4:6,false));const e=pts[pts.length-1];out.push(new T.SphereGeometry(r,6,4).translate(e[0],e[1],e[2]))};
  const braid=(pts,r,n)=>{const cv=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(q[0],q[1],q[2])));for(let i=0;i<n;i++){const q=cv.getPoint(i/(n-1));const g=new T.SphereGeometry(r*(1-0.3*i/n),seg/2,seg/3);g.scale(1,1.45,1);g.translate(q.x,q.y,q.z);out.push(g)}};
  const cone=(dir,h,r,base)=>{const d=new T.Vector3(...dir).normalize(),g=new T.ConeGeometry(r,h,6);g.translate(0,h/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d));g.translate(base[0]+d.x*RR[0]*0.9,base[1]+d.y*RR[1]*0.9,base[2]+d.z*RR[2]*0.9);out.push(g)};
  const top=(sy,bmp,amp)=>sph(at(0,0.02,-0.22),[RR[0]*1.1,RR[1]*sy,RR[2]*1.12],bmp?[amp||0.008,bmp]:null,false,[-0.42,0,0]);
  switch(st){
    case 'afro':sph(at(0,0.62,-0.72),[RR[0]*1.66,RR[1]*1.55,RR[2]*1.22],[0.011,70]);break;
    case 'puffs':[-1,1].forEach(s=>sph(at(s*0.78,0.8,-0.15),[0.05,0.048,0.05],[0.006,110]));break;
    case 'curly':case 'curlytop':case 'kcurl':top(1.16,90);break;
    case 'curlfade':top(1.08,100,0.006);break;
    case 'blowout':top(1.3,80,0.01);break;
    case 'twists':top(1.14,140,0.01);break;
    case 'pomp':sph(at(0,0.82,0.35),[RR[0]*0.92,RR[1]*0.42,RR[2]*0.7]);break;
    case 'quiff':sph(at(0.12,0.88,0.45),[RR[0]*0.82,RR[1]*0.4,RR[2]*0.55]).rotateZ(0);break;
    case 'spiky':for(let i=0;i<13;i++){const a=i/13*Math.PI*2,rr=i%2?0.55:0.3;cone([Math.cos(a)*rr,1,Math.sin(a)*rr*0.9+0.15],0.05,0.016,C)}cone([0,1,0.2],0.055,0.017,C);break;
    case 'mohawk':case 'fauxhawk':{const n=st==='mohawk'?8:6,h=st==='mohawk'?0.075:0.045;for(let i=0;i<n;i++){const a=-0.9+1.9*i/(n-1);cone([0,Math.cos(a),Math.sin(a)],h*(1-Math.abs(a)*0.25),0.026,C)}}break;
    case 'hightop':{const g=new T.CylinderGeometry(RR[0]*0.98,RR[0]*1.03,0.09,seg);put(g,at(0,1.0,-0.12),null,[1.05,0.85,1.15])}break;
    case 'locs':case 'braids':{const n=lo?12:(st==='braids'?24:18),r=st==='braids'?0.0075:0.0105,end=R.y0-(f?(st==='braids'?0.24:0.2):0.07);for(let i=0;i<n;i++){const ph=0.32*Math.PI+1.36*Math.PI*i/(n-1),cx=Math.sin(ph),cz=Math.cos(ph);tube([at(cx*0.55,0.8,cz*0.55),at(cx*1.05,0.3,cz*1.05),[C[0]+cx*RR[0]*1.18,(C[1]+end)/2-0.02,C[2]+cz*RR[2]*1.2],[C[0]+cx*RR[0]*1.25,end,C[2]+cz*RR[2]*1.28]],r)}
      }break;
    case 'bantu':[[-0.6,0.75,0.2],[0.6,0.75,0.2],[0,1.0,0.0],[-0.5,0.8,-0.5],[0.5,0.8,-0.5]].forEach(q=>sph(at(...q),[0.022,0.022,0.022]));break;
    case 'manbun':sph(at(0,0.85,-0.78),[0.034,0.032,0.034]);break;
    case 'bun':sph(at(0,1.05,-0.42),[0.042,0.038,0.042]);break;
    case 'messybun':sph(at(0,1.12,-0.28),[0.05,0.042,0.05],[0.008,90]);break;
    case 'halfup':sph(at(0,0.88,-0.55),[0.03,0.028,0.03]);break;
    case 'pony':case 'ponytail':sph(at(0,0.42,-1.0),[0.024,0.024,0.024]);tube([at(0,0.42,-1.02),at(0,0.1,-1.25),[C[0],R.y0-0.06,C[2]-RR[2]*1.3],[C[0],R.y0-0.17,C[2]-RR[2]*1.18]],0.021);break;
    case 'highpony':sph(at(0,0.98,-0.42),[0.026,0.026,0.026]);tube([at(0,1.0,-0.48),at(0,1.05,-0.95),at(0,0.4,-1.3),[C[0],R.y0-0.05,C[2]-RR[2]*1.3]],0.022);break;
    case 'pigtails':[-1,1].forEach(s=>{sph(at(s*1.0,0.35,-0.35),[0.02,0.02,0.02]);tube([at(s*1.02,0.35,-0.35),at(s*1.35,0.0,-0.3),[C[0]+s*RR[0]*1.4,R.y0-0.06,C[2]-RR[2]*0.2],[C[0]+s*RR[0]*1.3,R.y0-0.14,C[2]-RR[2]*0.1]],0.017)});break;
    case 'sidebraid':braid([at(0.95,0.0,-0.3),at(1.2,-0.8,0.0),[C[0]+RR[0]*1.25,R.y0-0.06,C[2]+RR[2]*0.4],[C[0]+RR[0]*1.1,R.y0-0.15,C[2]+RR[2]*0.6]],0.019,lo?6:10);break;
    case 'pixie':sph(at(0.2,0.62,0.62),[RR[0]*0.78,RR[1]*0.24,RR[2]*0.4],null,true,[0,0,-0.3]);break;
    case 'undercut':sph(at(0,0.62,-0.05),[RR[0]*0.9,RR[1]*0.55,RR[2]*1.08],null,false,[-0.25,0,0]);break;
    case 'mullet':sph(at(0,-1.1,-0.92),[RR[0]*0.88,RR[1]*1.15,RR[2]*0.42],[0.005,120]);break;
    case 'flattop':{const g=new T.CylinderGeometry(RR[0]*1.0,RR[0]*1.04,0.06,seg);put(g,at(0,0.56,-0.1),null,[1.04,1,1.14])}break;
    case 'edgar':sph(at(0,0.05,-0.05),[RR[0]*1.1,RR[1]*1.12,RR[2]*1.12],[0.004,160],false,[-0.62,0,0]);sph(at(0,0.42,0.5),[RR[0]*0.96,RR[1]*0.18,RR[2]*0.42]);break;
    case 'shag':if(f)sph(at(0,-0.9,-0.95),[RR[0]*1.45,RR[1]*1.3,RR[2]*0.7],[0.008,90]);else sph(at(0,-0.75,-0.9),[RR[0]*1.25,RR[1]*1.0,RR[2]*0.6],[0.008,90]);top(1.12,90,0.009);break;
    case 'curlybob':top(1.14,90,0.01);sph(at(0,-0.1,-0.3),[RR[0]*1.45,RR[1]*1.3,RR[2]*1.1],[0.01,80]);break;
    case 'dutchbraids':[-1,1].forEach(s=>braid([at(s*0.85,0.4,-0.5),at(s*1.15,-0.5,-0.3),[C[0]+s*RR[0]*1.25,R.y0-0.06,C[2]+RR[2]*0.1],[C[0]+s*RR[0]*1.15,R.y0-0.18,C[2]+RR[2]*0.35]],0.02,lo?8:18));break;
    case 'braidpony':sph(at(0,0.95,-0.45),[0.025,0.025,0.025]);braid([at(0,0.95,-0.6),at(0,0.7,-1.2),[C[0],R.y0,C[2]-RR[2]*1.35],[C[0],R.y0-0.16,C[2]-RR[2]*1.25]],0.021,lo?8:18);break;
    case 'afropuff':sph(at(0,1.15,-0.35),[0.075,0.065,0.075],[0.008,100]);break;
    case 'longcurly':sph(at(0,-0.9,-0.95),[RR[0]*1.7,RR[1]*1.9,RR[2]*0.85],[0.01,75]);break;
  }
  return out}
/* which part of the full beard each style keeps, by where each triangle sits (head-relative) */
function beardKeep(fh,R){const y0=R.y0;
  const must=(x,y,z)=>y>y0+0.012&&y<y0+0.05&&Math.abs(x)<0.042&&z>R.z0+0.075,goat=(x,y,z)=>y<y0+0.03&&Math.abs(x)<0.03&&z>R.z0+0.06;
  if(fh==='mustache'||fh==='handlebar')return must;if(fh==='goatee')return(x,y,z)=>must(x,y,z)||goat(x,y,z);if(fh==='vandyke')return(x,y,z)=>must(x,y,z)||(goat(x,y,z)&&y<y0+0.012);
  if(fh==='chinstrap')return(x,y,z)=>!must(x,y,z)&&!(Math.abs(x)<0.05&&y>y0-0.02);return null}
function beardMap(fh,R){if(fh==='short')return v=>{const k=0.35;v.x*=1-0.06*k;v.z=R.z0+(v.z-R.z0)*(1-0.05*k);if(v.y<R.y0-0.02)v.y+=(R.y0-0.02-v.y)*0.35};
  if(fh==='fullbeard')return v=>{const d=R.y0+0.03-v.y;if(d>0){v.y-=d*0.45;v.x*=1+d*0.6;v.z=R.z0+(v.z-R.z0)*(1+d*0.5)}};return null}

/* worn accessories in 3D: glasses, earrings and necklaces (bought in the shop), built in the bind pose */
const EYE3={m:[0.031,1.699,0.067],f:[0.032,1.657,0.06]},EAR3={m:[0.076,1.664,-0.012],f:[0.075,1.618,-0.006]},NECK3={m:[0,1.535,-0.012,0.066],f:[0,1.485,-0.008,0.058]};
function accExtras(sex,acc,lo){const T=THREE,out=[],add=(g,c,bone)=>out.push({g,c,bone});if(!acc)return out;const E=EYE3[sex],seg=lo?8:16;
  if(acc.eye){const [ty,col]=acc.eye,dark=/sun|avi|shield|luxsun/.test(ty),lens=ty==='avi'?'#3f6212':dark?'#111827':null,zf=E[2]+0.027;
    if(ty==='shield'){const g=new T.CylinderGeometry(0.075,0.075,0.032,seg,1,true,-0.75,1.5);g.translate(0,E[1]+0.002,zf-0.075+0.006);const g2=g.clone();g2.scale(1,1,1);add(g2,'#0f172a','Head');add(g,col,'Head')}
    else{[-1,1].forEach(s=>{const sx=ty==='rect'?1.25:ty==='avi'?1.1:ty==='cat'?1.2:1,sy=ty==='rect'?0.82:ty==='avi'?1.12:ty==='cat'?0.9:1;
      const rim=new T.TorusGeometry(0.0185,ty==='luxsun'?0.0012:0.0026,6,seg);rim.scale(sx,sy,1);if(ty==='cat')rim.rotateZ(s*0.2);rim.translate(s*E[0],E[1]-(ty==='avi'?0.003:0),zf);add(rim,col,'Head');
      if(lens){const l=new T.CircleGeometry(0.0182,seg);l.scale(sx,sy,1);l.translate(s*E[0],E[1]-(ty==='avi'?0.003:0),zf-0.001);add(l,lens,'Head')}
      const arm=new T.BoxGeometry(0.003,0.003,0.085);arm.translate(s*(E[0]+0.0185*sx+0.004),E[1]+0.004,zf-0.042);add(arm,col,'Head')});
      const br=new T.CylinderGeometry(0.0017,0.0017,E[0]*2-0.035,5);br.rotateZ(Math.PI/2);br.translate(0,E[1]+0.006,zf+0.002);add(br,col,'Head')}}
  if(acc.ear){const [ty,col]=acc.ear,A=EAR3[sex];[-1,1].forEach(s=>{let g;if(ty==='hoops'){g=new T.TorusGeometry(0.0085,0.0016,5,seg);g.rotateY(Math.PI/2);g.translate(s*(A[0]+0.004),A[1]-0.01,A[2])}
    else if(ty==='pearl'){g=new T.SphereGeometry(0.0055,8,6);g.translate(s*(A[0]+0.003),A[1]-0.009,A[2])}else{g=new T.OctahedronGeometry(0.0045);g.translate(s*(A[0]+0.003),A[1]-0.002,A[2])}add(g,col,'Head')})}
  if(acc.neck){const [ty,col]=acc.neck,N=NECK3[sex],r=N[3]+0.012;const path=t=>{const a=t*Math.PI*2;return[Math.sin(a)*r,N[1]-0.035*(Math.cos(a)+1)/2*1.0-(Math.cos(a)>0?Math.cos(a)*0.02:0),N[2]+Math.cos(a)*r*1.05]};
    if(ty==='pearls'){for(let i=0;i<(lo?18:34);i++){const q=path(i/(lo?18:34)),g=new T.SphereGeometry(0.0045,6,4);g.translate(q[0],q[1],q[2]);add(g,col,'spine_03')}}
    else{const cv=new T.CatmullRomCurve3(Array.from({length:24},(_,i)=>new T.Vector3(...path(i/24))),true);add(new T.TubeGeometry(cv,lo?24:64,ty==='ice'?0.0045:ty==='chain'?0.004:0.0028,5,true),col,'spine_03');
      if(ty==='pendant'){const q=path(0),g=new T.BoxGeometry(0.026,0.03,0.006);g.translate(q[0],q[1]-0.017,q[2]+0.004);add(g,col,'spine_03')}}}
  return out}

/* kids: the adult model reshaped into a child's proportions. Bigger skull, smaller and shorter lower face,
   bigger eyes, a small soft nose, fuller cheeks. (k: 1 = about 6, 0.45 = about 12.) Bones then give a bigger
   head, a short thin neck, narrow shoulders and a small body. */
function kidMorph(sex,k){const R=HREF[sex],E=EYE3[sex],ey=E[1],z0=R.z0;
  return (v,hk,part)=>{if(hk<=0)return;const hy=v.y-R.y0;if(hy<-0.09)return;const w=hk*sm3(-0.09,-0.03,hy);
    for(const s of[-1,1]){const dx=v.x-s*E[0],dy=v.y-ey;const d2=(dx*dx+dy*dy)/(0.021*0.021);if(d2<5&&v.z>z0+0.02){const g=Math.exp(-d2)*0.34*k*w;v.x+=dx*g;v.y+=dy*g}}
    if(/^Eyebrows/.test(part||'')){const bc=ey+(sex==='f'?0.012:0.018);v.y=bc+(v.y-bc)*(1-0.45*k);v.x*=1-0.06*k}
    const dy=v.y-ey;
    if(dy<0){const t=sm3(0,-0.12,dy);v.y=ey+dy*(1-0.36*k*w);v.x*=1+k*w*(0.07*Math.sin(Math.PI*Math.min(1,t*1.25))-0.05*t);if(v.z>z0)v.z=z0+(v.z-z0)*(1-0.12*k*w*t)}
    else{const t=sm3(0,0.06,dy),sc=1+0.08*k*w*t;v.x*=sc;v.z=z0+(v.z-z0)*sc;v.y=ey+dy*(1+0.07*k*w)}
    const nd=(v.x*v.x)/(0.017*0.017)+((v.y-(ey-0.03))**2)/(0.028*0.028);if(nd<5&&v.z>E[2]+0.008){const g=Math.exp(-nd)*k*w;v.z-=0.016*g;v.x*=1-0.22*g}}}

/* body builds: skinny, normal, buff, chubby, fat. Reshapes the body and the clothes on it, and the face. */
const BUILD3={skinny:{tor:0.84,arm:0.78,leg:0.82,belly:0,chest:0,neck:0.9,face:[0.94,0.92],root:0.96,up:0},normal:null,
  buff:{tor:1.08,arm:1.42,leg:1.16,belly:0,chest:0.035,neck:1.18,face:[1.01,1.06],root:1.05,up:0.12},chubby:{tor:1.17,arm:1.2,leg:1.2,belly:0.085,chest:0.012,neck:1.15,face:[1.07,1.11],root:1.03,up:0},
  fat:{tor:1.32,arm:1.38,leg:1.36,belly:0.165,chest:0.02,neck:1.28,face:[1.14,1.22],root:1.06,up:0}};
const BUILD_ALIAS={slim:'skinny',avg:'normal',athletic:'buff',heavy:'chubby',curvy:'normal'};
const ARM3={m:[1.44,-0.085],f:[1.414,-0.057]};
const NEUT3={tor:1,arm:1,leg:1,belly:0,chest:0,neck:1,face:null,root:1,up:0};
function buildMorph(sex,b,age){let B=BUILD3[b]||NEUT3;if(sex==='m'&&age>=34&&b!=='skinny'&&b!=='buff'){const a=sm3(34,62,age);B=Object.assign({},B,{belly:(B.belly||0)+0.06*a,tor:(B.tor||1)*(1+0.05*a)})}const R=HREF[sex],A=ARM3[sex],fe=sex==='f';
  return v=>{const ax=Math.abs(v.x),hy=v.y-R.y0;
    if(hy>-0.1&&hy<-0.02&&ax<0.09){const t=sm3(-0.1,-0.07,hy)*sm3(-0.02,-0.05,hy);const k=1+(B.neck-1)*t;v.x*=k;v.z=R.z0+(v.z-R.z0)*k;return}
    if(ax>0.24&&v.y>1.2&&v.y<1.7){const t=sm3(0.24,0.34,ax)*sm3(0.98,0.9,ax/(fe?0.84:0.93));const k=(1+(B.arm-1)*t)*(1-0.14*t);v.y=A[0]+(v.y-A[0])*k;v.z=A[1]+(v.z-A[1])*k;return}
    if(v.y>0.9&&v.y<(fe?1.5:1.55)&&ax<0.28){const t=sm3(0.9,1.0,v.y)*sm3(fe?1.5:1.55,fe?1.4:1.45,v.y),upk=1+B.up*sm3(1.2,1.42,v.y);const vt=fe?0:(0.05*Math.exp(-((v.y-1.08)**2)/0.008)-0.07*sm3(1.25,1.42,v.y)*sm3(0.12,0.22,ax));v.x*=(1+(B.tor-1)*t)*upk*(1+vt*t);const zc=-0.01;v.z=zc+(v.z-zc)*(1+(B.tor-1)*t*0.9);
      {const pt=sm3(1.18,1.26,v.y)*sm3(fe?1.46:1.5,fe?1.38:1.42,v.y)*sm3(0.22,0.1,ax),base=0.085*(1+(B.tor-1)*0.9)-0.025*sm3(1.25,1.45,v.y);if(v.z>base&&pt>0)v.z=base+(v.z-base)*(1-(fe?0.35:0.55)*pt)}
      {const lh=Math.exp(-((v.y-1.05)**2)/0.01);v.x*=1+B.belly*1.6*lh}if(v.z>0.02){const bl=Math.exp(-((v.y-1.06)**2)/(0.014))*sm3(0.24,0.04,ax);v.z+=B.belly*bl;const ch=Math.exp(-((v.y-(fe?1.3:1.36))**2)/0.004)*sm3(0.2,0.08,ax);v.z+=B.chest*ch}return}
    if(v.y>0.1&&v.y<=0.95){const t=sm3(0.1,0.3,v.y);const lc=Math.sign(v.x)*0.11,lz=-0.037,base=1-(fe?0.1:0.16)*sm3(0.42,0.62,v.y)*sm3(0.98,0.85,v.y)-0.06*sm3(0.15,0.3,v.y)*sm3(0.5,0.4,v.y),k=(1+(B.leg-1)*t)*base;v.x=lc+(v.x-lc)*k;v.z=lz+(v.z-lz)*k;if(v.y>0.75&&ax<0.25)v.x*=1+(B.tor-1)*0.6*sm3(0.75,0.95,v.y)}}}

/* relaxed clothes: jeans hang straight from the hip instead of hugging the leg, shorts are roomy. Each leg's
   cloth is pushed out to a straight column around the leg's own centre line, and its shading is evened out. */
function looseMorph(sex,kind){const fe=sex==='f',lz=-0.037;
  const R=y=>{const thigh=fe?0.084:0.088,knee=fe?0.07:0.074,ankle=fe?0.058:0.062;return y>0.55?knee+(thigh-knee)*sm3(0.55,0.85,y):ankle+(knee-ankle)*sm3(0.12,0.55,y)};
  return (v,nrm)=>{if(v.y>0.98||v.y<0.06)return 0;const lc=Math.sign(v.x||1)*0.11,dx=v.x-lc,dz=v.z-lz,r=Math.hypot(dx,dz)||1e-4;
    let tr=R(v.y)+(kind==='Shorts'?0.012:0.006);const top=sm3(0.98,0.86,v.y)*sm3(0.07,0.2,v.y);tr=r+(Math.max(r,tr)-r)*top*(Math.abs(v.x)<0.04&&v.y>0.8?0.4:1);
    if(tr>r){const k=tr/r;v.x=lc+dx*k;v.z=lz+dz*k}if(kind==='Pants'&&v.y<0.17){const d=sm3(0.17,0.1,v.y);v.y-=0.045*d;const k2=1-0.15*d;v.x=lc+(v.x-lc)*k2;v.z=lz+(v.z-lz)*k2}return top}}

/* aging. Hair grays from the late 30s (salt and pepper, then gray, then white by the 70s); the nose and ears grow
   a little, jowls form under the jaw, men put on some middle-age weight, and the very old stoop a bit. */
function ageGray(hex,age,salt){if(!(age>=36))return hex;const h=String(hex||'#111');let k=0;for(const ch of String(salt||''))k=(k*31+ch.charCodeAt(0))>>>0;const v=0.75+(k%100)/200;
  const g=Math.max(0,Math.min(0.92,Math.pow(Math.max(0,age-36)/40,1.35)*v*1.15));if(g<=0)return h;const to=age>=68?'#e9e7e2':'#a9a9a6',A=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)||17),B=[1,3,5].map(i=>parseInt(to.slice(i,i+2),16));
  return '#'+A.map((x,i)=>Math.round(x+(B[i]-x)*g).toString(16).padStart(2,'0')).join('')}
function ageMorph(sex,age){if(!(age>=32))return null;const a=sm3(32,80,age),R=HREF[sex],E=EYE3[sex],ey=E[1];
  return v=>{const hy=v.y-R.y0;if(hy<-0.06||hy>0.2)return;
    const nd=(v.x*v.x)/(0.02*0.02)+((v.y-(ey-0.032))**2)/(0.03*0.03);if(nd<5&&v.z>E[2])v.z+=0.009*a*Math.exp(-nd);
    const ax=Math.abs(v.x);if(ax>0.068&&v.y>ey-0.05&&v.y<ey+0.02&&v.z<0.03){const k=1+0.12*a;v.y=ey-0.015+(v.y-(ey-0.015))*k;v.z=-0.005+(v.z+0.005)*k}
    if(v.y<ey-0.045&&v.z>R.z0+0.02){const t=sm3(ey-0.045,ey-0.075,v.y)*sm3(0.02,0.06,ax);v.y-=0.011*a*t;v.x*=1+0.07*a*t}}}
/* which pieces a look wears */
const HAIRMAP={short:'S',sidepart:'S',pomp:'S',fringe:'S',curtains:'S',slick:'S',spiky:'S',blowout:'S',wolf:'S',mohawk:'B',fade:'B',buzz:'B',waves:'B',cornrows:'B',curly:'B',afro:'B',twists:'B',hightop:'B',receding:'B',bald:null,
  manbun:'N',long:'L',locs:'L',wavy:'L',bob:'L',lob:'L',pixie:'BF',highpony:'N',braids:'L',pony:'N',pigtails:'N',puffs:'N',longcurly:'L',halfup:'L',messybun:'N',sidebraid:'L',bantu:'N'};
function outfit(o){const f=!!(o.f||(o.long&&o.f!==false)),sex=f?'f':'m',w=[];const sk=o.skin||'#c68642',top=o.shirt||'#3b82f6',bot=o.pants||'#1f2937';
  const head=o.head;
  if(o.robe){w.push(['LongSleeve',o.robe],['Robe',o.robe],['Pants',o.robe])}
  else{if(o.jacket)w.push(['Jacket',o.jacket]);else if(o.sleeve&&o.sleeve!==sk)w.push(['LongSleeve',o.sleeve===top?top:top]);else w.push(['Tee',top]);
    if(o.skirt)w.push(['Skirt',o.skirt],['Shorts',o.skirt]);else if(o.shorts)w.push(['Shorts',bot]);else w.push(['Pants',bot])}
  w.push(['Shoes',o.shoes||'#f8fafc']);
  const covered=head==='hijab'||head==='khimar';if(covered)w.push(['Hijab',o.headC||'#111827']);
  let hs=null;const st=o.cut||o.style||(f?'long':'short');let code=HAIR3[st];if(code===undefined){const k=HAIRMAP[st];code=k===undefined?(f?'L':'S'):k==null?null:k==='BF'?'B':k==='N'?(f?'B+':'S'):k}
  let extras=false;if(!covered&&code!=null){const b=code.replace('+','');extras=code.includes('+');hs=b==='S'?(f?'Hair_BuzzedFemale':'Hair_SimpleParted'):b==='B'?(f?'Hair_BuzzedFemale':'Hair_Buzzed'):b==='L'?'Hair_Long':null;
    if(st==='bun'&&f)hs='Hair_BuzzedFemale';}
  const HY=HREF[sex].y0+(f?0.136:0.13);let hatY=null;
  if(/^(kufi|ghutra)$/.test(head||'')){hs=null;extras=false}
  else if(/^(cap|beanie|bucket|durag|cowboy|fedora|grad)$/.test(head||'')){hatY=HY+(head==='beanie'||head==='durag'?-0.006:0);if(extras&&!/^(pony|ponytail|pigtails|locs|braids|sidebraid|longcurly|highpony)$/.test(st))extras=false}
  const kid=+o.kid||0,beard=!kid&&!f&&o.fh&&o.fh!=='none'&&o.fh!=='stubble',stubble=!kid&&!f&&o.fh==='stubble';
  return{sex,f,wear:w,hair:hs,beard,stubble,fh:o.fh,st,extras,face:kid>=0.3?'kid':o.face,kid,hatY,acc:o.acc||null,build:BUILD_ALIAS[o.build]||o.build||'normal',brows:f?'Eyebrows_Female':'Eyebrows_Regular',skin:sk,hair0:o.hair||'#111',hairC:ageGray(o.hair||'#111',+o.age||0,(o.skin||'')+(o.hair||'')),age:+o.age||0}}

/* merge the chosen parts into one skinned geometry, dropping body skin hidden under clothes */
const GEO={};const COVERBIT={Tee:1,LongSleeve:2,Jacket:4,Pants:8,Shorts:16,Shoes:32,Hijab:64};
function compose(S,ou,lo,colors){const T=THREE,pick=n=>{const lp=lo&&S.parts[n+'_lo'];return lp||S.parts[n]};const R=HREF[ou.sex];
  const BB=BUILD3[ou.build],bfF=BB?BB.face:null,dFace=deformer(ou.sex,ou.face,'face',bfF),dHair=deformer(ou.sex,ou.face,'hair',bfF?[bfF[0],1]:null),BMo=buildMorph(ou.sex,ou.build,ou.age);
  const KM=ou.kid?kidMorph(ou.sex,ou.kid):null;const AM=ageMorph(ou.sex,ou.age);
  /* kid bodies: flatten the adult chest and muscle (body and the clothes on it), slimmer waist and hips */
  let kbT=0;const KB=ou.kid?(()=>{const k=ou.kid,fe=ou.sex==='f';return v=>{kbT=0;if(v.y>0.12&&v.y<0.98&&Math.abs(v.x)<0.3){const lt=sm3(0.12,0.35,v.y)*sm3(0.98,0.85,v.y),lc=Math.sign(v.x)*0.1,f2=1-(fe?0.14:0.18)*k*lt;v.x=lc+(v.x-lc)*f2;v.z=0.0+(v.z-0.0)*f2}if(v.y<0.75||v.y>1.5)return;
    const t=sm3(1.1,1.2,v.y)*sm3(1.47,1.38,v.y)*sm3(0.2,0.12,Math.abs(v.x)),base=0.085-0.03*sm3(1.2,1.45,v.y);
    if(v.z>base&&t>0){v.z=base+(v.z-base)*(1-(fe?0.9:0.45)*k*t);kbT=t*Math.min(1,k*1.3)*(fe?1:0.5)}const hip=sm3(0.75,0.95,v.y)*sm3(1.15,0.95,v.y);if(fe&&Math.abs(v.x)<0.25)v.x*=1-0.1*k*hip}})():null;
  const hatClamp=v=>{const hy=ou.hatY;if(v.y>hy){const k=0.18;v.y=hy+(v.y-hy)*k;const cz=R.c[2];v.x*=0.94;v.z=cz+(v.z-cz)*0.94}};
  /* hair meshes: bob and lob are the long hair cut shorter; a man's long hair is lifted onto his higher head */
  const hairMap=v=>{if(ou.hatY!=null)hatClamp(v);if(ou.st==='bob'||ou.st==='lob'||ou.st==='curlybob'){const cut=R.y0+(ou.st!=='lob'?0.0:-0.075);if(v.y<cut)v.y=cut-(cut-v.y)*0.12}if(ou.sex==='m'&&ou.hair==='Hair_Long'){v.y+=0.05;v.x*=1.0;v.z-=0.004}};
  const list=[['Body',PART.body,colors.skin,{d:dFace,stub:ou.stubble,hd:1}]];ou.wear.forEach(([n,c])=>list.push([n,PART.cloth,c,(n==='Pants'||n==='Shorts')?{loose:looseMorph(ou.sex,n)}:{}]));if(ou.hair)list.push([ou.hair,PART.hair,colors.hair,{d:dHair,map:hairMap,hd:1}]);
  if(ou.beard)list.push(['Hair_Beard',PART.hair,colors.hair,{d:dFace,keep:beardKeep(ou.fh,R),map:beardMap(ou.fh,R),hd:1}]);list.push([ou.brows,PART.hair,colors.brow,{d:dFace,hd:1}]);if(!lo)list.push(['Eyes',PART.eyes,[1,1,1],{d:dFace,hd:1}]);
  let cov=0;ou.wear.forEach(([n])=>cov|=COVERBIT[n]||0);
  const pos=[],nor=[],uv=[],si=[],sw=[],part=[],col=[],idx=[];let base=0;
  const _v=new T.Vector3(),_n=new T.Vector3(),_nm=new T.Matrix3(),_w=new T.Vector3();
  const stC=ou.stubble?colors.hair:null;const pw=ou.wear.find(w=>w[0]==='Pants'),ref0=SKIN_REF[ou.sex],ankC=pw?pw[1].map((x,i)=>Math.min(2.4,x*255/ref0[i])):null;const HI=S.skel.bones.findIndex(b=>b.name==='Head');
  for(const [n,pt,c,op] of list){const m=pick(n);if(!m)continue;const g=m.geometry,A=g.attributes,I=g.index.array,map=new Int32Array(A.position.count).fill(-1),BM=m.bindMatrix;_nm.getNormalMatrix(BM);const cv=n==='Body'&&cov&&A._cover?A._cover:null;
    for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],d=I[t+2];if(cv&&(cv.getX(a)&cov)&&(cv.getX(b)&cov)&&(cv.getX(d)&cov))continue;
      if(op.keep){let cx=0,cy=0,cz=0;for(const v of[a,b,d]){_w.fromBufferAttribute(A.position,v).applyMatrix4(BM);cx+=_w.x/3;cy+=_w.y/3;cz+=_w.z/3}if(!op.keep(cx,cy,cz))continue}
      for(const v of[a,b,d]){if(map[v]<0){map[v]=base++;_v.fromBufferAttribute(A.position,v).applyMatrix4(BM);if(op.map)op.map(_v);const y00=_v.y,x00=_v.x,z00=_v.z;kbT=0;if(BMo&&(!op.hd||n==='Body'))BMo(_v);if(KB&&!op.hd)KB(_v);let lsT=0;if(op.loose)lsT=op.loose(_v);if(op.hd&&(op.d||KM)){let hk=1;if(KB&&n==='Body')KB(_v);if(n==='Body'){hk=0;const SI=A.skinIndex,SW=A.skinWeight;if(SI.getX(v)===HI)hk+=SW.getX(v);if(SI.getY(v)===HI)hk+=SW.getY(v);if(SI.getZ(v)===HI)hk+=SW.getZ(v);if(SI.getW(v)===HI)hk+=SW.getW(v);hk=sm3(0.35,0.85,hk)}if(KM)KM(_v,hk,n);if(AM&&hk>0.5&&n!=='Eyes'&&!/^Hair/.test(n))AM(_v);if(op.d)op.d(_v,hk)}if(cv&&(cv.getX(v)&cov)){_w.fromBufferAttribute(A.normal,v).applyMatrix3(_nm).normalize();_v.addScaledVector(_w,-0.006)}pos.push(_v.x,_v.y,_v.z);_n.fromBufferAttribute(A.normal,v).applyMatrix3(_nm).normalize();if(lsT>0){const lc=Math.sign(_v.x||1)*0.11,dx=_v.x-lc,dz=_v.z+0.037,l=Math.hypot(dx,dz)||1;const w=0.55*lsT;_n.x+=(dx/l-_n.x)*w;_n.y*=1-w;_n.z+=(dz/l-_n.z)*w;_n.normalize()}if(kbT>0&&_n.z>0){const w=Math.min(1,kbT*1.5),cx=_v.x*5,cl=Math.hypot(cx,1);_n.x+=(cx/cl-_n.x)*w;_n.y+=(0-_n.y)*w;_n.z+=(1/cl-_n.z)*w;_n.normalize()}nor.push(_n.x,_n.y,_n.z);if(A.uv)uv.push(A.uv.getX(v),A.uv.getY(v));else uv.push(0,0);
        si.push(A.skinIndex.getX(v),A.skinIndex.getY(v),A.skinIndex.getZ(v),A.skinIndex.getW(v));sw.push(A.skinWeight.getX(v),A.skinWeight.getY(v),A.skinWeight.getZ(v),A.skinWeight.getW(v));part.push(pt);
        if(ankC&&n==="Body"&&y00<0.36&&y00>0.04){const k=sm3(0.36,0.3,y00);col.push(c[0]+(ankC[0]-c[0])*k,c[1]+(ankC[1]-c[1])*k,c[2]+(ankC[2]-c[2])*k)}else if(op.stub&&stC){const hy=y00-R.y0,k=0.7*sm3(-0.06,-0.035,hy)*sm3(0.07,0.04,hy)*sm3(R.z0+0.0,R.z0+0.03,z00)*(1-0.85*sm3(0.035,0.02,Math.abs(x00))*sm3(0.0,0.012,hy)*sm3(0.05,0.035,hy));col.push(c[0]+(stC[0]*0.55-c[0])*k,c[1]+(stC[1]*0.55-c[1])*k,c[2]+(stC[2]*0.55-c[2])*k)}else col.push(c[0],c[1],c[2])}idx.push(map[v])}}}
  /* added hair pieces and worn accessories, each skinned fully to one bone */
  const BI=n=>Math.max(0,S.skel.bones.findIndex(b=>b.name===n));
  const items=[];if(ou.extras)hairExtras(ou.sex,ou.st,lo).forEach(g=>items.push({g,c:colors.hair,pt:PART.hair,bi:BI('Head'),hair:true}));
  accExtras(ou.sex,ou.acc,lo).forEach(it=>items.push({g:it.g,c:rgb(it.c),pt:PART.cloth,bi:BI(it.bone)}));
  for(const it of items){const g=it.g,P2=g.attributes.position,N2=g.attributes.normal,U2=g.attributes.uv,I2=g.index?g.index.array:null,cnt=P2.count,b0=base,c=it.c;
    for(let i=0;i<cnt;i++){_v.fromBufferAttribute(P2,i);if(it.hair&&ou.hatY!=null)hatClamp(_v);if(KM&&it.bi===BI('Head'))KM(_v,1,'x');if(dHair&&it.bi===BI('Head'))dHair(_v);pos.push(_v.x,_v.y,_v.z);nor.push(N2.getX(i),N2.getY(i),N2.getZ(i));uv.push(U2?U2.getX(i)*3%1:0,U2?U2.getY(i)*3%1:0);si.push(it.bi,0,0,0);sw.push(1,0,0,0);part.push(it.pt);col.push(c[0],c[1],c[2]);base++}
    if(I2)for(let k=0;k<I2.length;k++)idx.push(b0+I2[k]);else for(let k=0;k<cnt;k++)idx.push(b0+k);g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setAttribute('part',new T.Float32BufferAttribute(part,1));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setIndex(base>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1));g.boundingSphere=new T.Sphere(new T.Vector3(0,0.95,0),1.25);g.boundingBox=new T.Box3(new T.Vector3(-0.8,0,-0.6),new T.Vector3(0.8,1.95,0.6));return g}
let _c;const rgb=h=>{const c=_c||(_c=new THREE.Color());c.set(h||'#888');return[c.r,c.g,c.b]};

/* hats, caps and head scarves, in the old head's units (head radius about 0.142, centre at the origin) */
function hat(h,o){const T=THREE,k=o.head,c=o.headC||'#111827';if(!k||k==='hijab'||k==='khimar')return;const L=(col)=>new T.MeshLambertMaterial({color:col}),add=(geo,col,x,y,z,rx,ry,rz,sx,sy,sz)=>{const m=new T.Mesh(geo,L(col));m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,ry||0,rz||0);if(sx)m.scale.set(sx,sy,sz);h.add(m);return m};
  if(k==='cap'){add(new T.SphereGeometry(0.158,18,10,0,Math.PI*2,0,Math.PI*0.5),c,0,0.03,0,0,0,0,1,0.85,1.05);add(new T.CylinderGeometry(0.16,0.16,0.014,18,1,false,-Math.PI*0.42,Math.PI*0.84),c,0,0.035,0.08,0,0,0,1,1,0.9)}
  else if(k==='beanie'){add(new T.SphereGeometry(0.162,18,12,0,Math.PI*2,0,Math.PI*0.56),c,0,0.02,-0.005,0,0,0,1,1.05,1.05);add(new T.TorusGeometry(0.15,0.022,8,20),c,0,0.0,-0.005,Math.PI/2,0,0,1,1.05,1)}
  else if(k==='kufi'){add(new T.CylinderGeometry(0.135,0.145,0.075,20,1,true),c,0,0.12,-0.01);add(new T.CircleGeometry(0.135,20),c,0,0.157,-0.01,-Math.PI/2)}
  else if(k==='ghutra'){add(new T.SphereGeometry(0.168,18,12,0,Math.PI*2,0,Math.PI*0.5),c,0,0.03,-0.02,0,0,0,1,1.02,1.08);
    const dr=new T.CylinderGeometry(0.17,0.24,0.34,20,1,true,Math.PI*0.62,Math.PI*0.76);add(dr,c,0,-0.13,-0.02);add(new T.TorusGeometry(0.152,0.016,6,22),'#111',0,0.095,-0.01,Math.PI/2+0.12)}
  else if(k==='bucket'){add(new T.CylinderGeometry(0.135,0.158,0.11,20),c,0,0.085,-0.005);add(new T.SphereGeometry(0.135,18,8,0,Math.PI*2,0,Math.PI*0.5),c,0,0.14,-0.005,0,0,0,1,0.35,1);add(new T.CylinderGeometry(0.17,0.235,0.045,24,1,true),c,0,0.02,-0.005);add(new T.CylinderGeometry(0.235,0.235,0.006,24),c,0,-0.002,-0.005)}
  else if(k==='band'){add(new T.TorusGeometry(0.128,0.016,6,24),c,0,0.06,-0.004,Math.PI/2+0.08,0,0,1,1.12,1)}
  else if(k==='durag'){add(new T.SphereGeometry(0.152,18,12,0,Math.PI*2,0,Math.PI*0.52),c,0,0.03,-0.012,-0.15,0,0,1,0.95,1.05);[-1,1].forEach(sd=>add(new T.BoxGeometry(0.035,0.24,0.008),c,sd*0.03,-0.11,-0.15,0.25,0,sd*0.08))}
  else if(k==='cowboy'||k==='fedora'){const cb=k==='cowboy';add(new T.CylinderGeometry(cb?0.12:0.118,0.148,cb?0.14:0.12,20),c,0,0.11,-0.008);add(new T.SphereGeometry(0.12,16,6,0,Math.PI*2,0,Math.PI*0.5),c,0,0.175,-0.008,0,0,0,1,0.25,1.05);
    const br=add(new T.CylinderGeometry(cb?0.29:0.23,cb?0.29:0.23,0.008,28),c,0,0.045,-0.008);br.scale.set(1,1,cb?1.2:1.1);if(cb){[-1,1].forEach(sd=>add(new T.CylinderGeometry(0.06,0.06,0.008,12,1,false,0,Math.PI),c,sd*0.26,0.075,-0.008,0,0,sd*-0.9,1,1,2.6))}
    if(!cb)add(new T.CylinderGeometry(0.149,0.149,0.022,20,1,true),'#111',0,0.065,-0.008)}
  else if(k==='tiara'){for(let i=-3;i<=3;i++){const a=i*0.22,h=0.05-Math.abs(i)*0.01;const cn=add(new T.ConeGeometry(0.012,h,5),c,Math.sin(a)*0.135,0.11+h/2,Math.cos(a)*0.1,-0.35,0,-a*0.6)}add(new T.TorusGeometry(0.135,0.005,5,24,Math.PI*0.75),c,0,0.105,0.0,Math.PI/2-0.35,0,Math.PI*0.125+Math.PI/2*0);add(new T.SphereGeometry(0.012,8,6),'#7dd3fc',0,0.15,0.1)}
  else if(k==='grad'){add(new T.SphereGeometry(0.158,18,10,0,Math.PI*2,0,Math.PI*0.5),c,0,0.03,0,0,0,0,1,0.8,1.05);add(new T.BoxGeometry(0.36,0.018,0.36),c,0,0.16,-0.01,0,Math.PI/4);add(new T.CylinderGeometry(0.004,0.004,0.16,5),'#f5cf1d',0.15,0.09,0.06);add(new T.CylinderGeometry(0.012,0.004,0.04,6),'#f5cf1d',0.15,0.0,0.06)}
}
/* a person: same object shape as the old procedural one (g, legs, arms, head), plus a mixer */
P.make=function(o,opt){opt=opt||{};const T=THREE,ou=outfit(o),S=P.src[ou.sex],lo=!!opt.lo;
  const sk=rgb(ou.skin),ref=SKIN_REF[ou.sex],skinT=[Math.min(2.4,sk[0]*255/ref[0]*0.9),Math.min(2.4,sk[1]*255/ref[1]*0.9),Math.min(2.4,sk[2]*255/ref[2]*0.9)],hc=rgb(ou.hairC),hc0=rgb(ou.hair0||ou.hairC),hairT=hc.map(v=>Math.min(2.6,v*255/HAIR_REF*1.15));
  const colors={skin:skinT,hair:hairT,brow:hairT.map((v,i)=>(v*0.55+Math.min(2.6,hc0[i]*255/HAIR_REF*1.15)*0.45)*0.8)};const wear=ou.wear.map(([n,c])=>[n,rgb(c)]);
  const key=ou.sex+(lo?'L':'H')+'|'+ou.wear.map(w=>w[0]).join(',')+'|'+ou.hair+'|'+ou.beard;
  /* geometry with colours is per look; the skeleton is per person */
  const geo=compose(S,Object.assign({},ou,{wear}),lo,colors);
  const root=T.SkeletonUtils.clone(S.rig);let body=null;root.traverse(m=>{if(m.isSkinnedMesh){if(!body&&m.name==='Body')body=m;else m.visible=false}});
  const sm=new T.SkinnedMesh(geo,material(ou.sex));sm.name='Person';sm.bind(body.skeleton,new T.Matrix4());body.parent.add(sm);
  const dead=[];root.traverse(m=>{if(m.isSkinnedMesh&&m!==sm)dead.push(m)});dead.forEach(m=>m.parent&&m.parent.remove(m));sm.castShadow=!lo;sm.frustumCulled=true;
  const g=new T.Group();g.add(root);
  /* build and height */
  const bw=(BUILD3[ou.build]||{root:1}).root;root.scale.set(bw,1,bw);
  if(o.hin)g.scale.setScalar(Math.max(0.35,Math.min(1.5,o.hin*0.0254/(ou.f?1.767:1.81))));else if(ou.kid&&!o.hgt&&!o.ped)g.scale.setScalar(1-0.4*ou.kid);
  if(o.hin){}else if(o.ped){const h=o.hgt||(0.89+Math.random()*0.19)*(ou.f?0.96:1);g.scale.setScalar(h)}else if(o.hgt)g.scale.setScalar(o.hgt);
  const bone={};body.skeleton.bones.forEach(b=>bone[b.name]=b);
  /* narrower shoulders: bring the shoulder joints in */
  ['l','r'].forEach(sd=>{const u=bone['upperarm_'+sd],l=bone['lowerarm_'+sd],c=bone['clavicle_'+sd];if(u){u.position.multiplyScalar(0.8);u.scale.set(0.84,1,0.84)}if(l)l.scale.set(1/0.84,1,1/0.84);if(c)c.scale.set(0.9,1,0.9)});
  /* the old person's handles: limbs you can rotate (applied on top of the animation) and a head anchor */
  const mk=()=>new T.Object3D(),legs=[mk(),mk()],arms=[mk(),mk()];
  const head=new T.Group();if(bone.Head){bone.Head.add(head);root.updateMatrixWorld(true);const q=new T.Quaternion();bone.Head.getWorldQuaternion(q);const rq=new T.Quaternion();root.getWorldQuaternion(rq);head.quaternion.copy(q.invert().multiply(rq));const ws=new T.Vector3();bone.Head.getWorldScale(ws);head.position.set(0,ou.f?0.122:0.112,-0.008).applyQuaternion(head.quaternion).divideScalar(ws.y);head.scale.setScalar(0.8/ws.y)}
  hat(head,o);
  /* a watch on the left wrist and a ring on the right hand */
  try{const ac=o.acc;if(ac&&(ac.wrist||ac.ring)){root.updateMatrixWorld(true);const ws=new T.Vector3(),att=(bn,geo,col)=>{const b=bone[bn];if(!b)return null;b.getWorldScale(ws);const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,metalness:0.85,roughness:0.25}));m.scale.setScalar(1/ws.y);b.add(m);return m};
    if(ac.wrist){const g1=new T.TorusGeometry(0.031,0.0075,6,18);g1.rotateX(Math.PI/2);const m=att('hand_l',g1,ac.wrist[1]);if(m){m.position.set(0,-0.012/ws.y,0);const f=new T.Mesh(new T.CylinderGeometry(0.016,0.016,0.008,16),new T.MeshStandardMaterial({color:'#111827',metalness:0.3,roughness:0.4}));f.rotation.x=Math.PI/2;f.position.set(0,0,0.034);m.add(f)}}
    if(ac.ring){const g2=new T.TorusGeometry(0.0105,0.0028,6,14);g2.rotateX(Math.PI/2);const m=att(bone.ring_01_r?'ring_01_r':'hand_r',g2,ac.ring[1]);if(m)m.position.set(0,(bone.ring_01_r?0.018:0.07)/ws.y,0)}}}catch(e){}
  /* a jersey number on the back and chest */
  if(o.num!=null&&bone.spine_03){const c=document.createElement('canvas');c.width=128;c.height=128;const x2=c.getContext('2d');if(x2){x2.clearRect(0,0,128,128);x2.font='bold 92px Arial';x2.textAlign='center';x2.textBaseline='middle';x2.lineWidth=8;x2.strokeStyle=o.shirt2==='#fff'||!o.shirt2?'rgba(0,0,0,.55)':'#fff';x2.strokeText(String(o.num),64,70);x2.fillStyle=o.shirt2||'#fff';x2.fillText(String(o.num),64,70);
    const tx=new T.CanvasTexture(c),nm=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),sq=new T.Quaternion();bone.spine_03.getWorldQuaternion(sq);const rq2=new T.Quaternion();root.getWorldQuaternion(rq2);const loc=sq.invert().multiply(rq2);
    for(const sd of[1,-1]){const pl=new T.Mesh(new T.PlaneGeometry(0.2,0.2),nm);const an=new T.Group();an.quaternion.copy(loc);an.add(pl);pl.position.set(0,0.0,sd*0.2);if(sd<0)pl.rotation.y=Math.PI;bone.spine_03.add(an);an.position.set(0,0.02,0).applyQuaternion(loc)}}}
  const mixer=new T.AnimationMixer(root),acts={},A=n=>{if(acts[n])return acts[n];const c=P.clips[CLIP[n]||n];if(!c)return null;const a=mixer.clipAction(c);a.enabled=true;return acts[n]=a};
  const rr=(()=>{let h=2166136261;for(const ch of String(o.seed!=null?o.seed:(o.name||'')+(o.skin||'')+(o.hair||'')+(o.cut||o.style||'')+(o.shirt||'')+Math.random()))h=Math.imul(h^ch.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h^=h>>>13;return (h>>>0)/4294967296}})();
  const bk=ou.build,sty={tempo:0.94+rr()*0.12-(bk==='fat'?0.05:0)+(ou.kid?0.06*ou.kid:0),arm:0.78+rr()*0.32-(bk==='fat'?0.1:0)+(bk==='buff'?0.05:0),post:(rr()-0.5)*0.09+(bk==='fat'?0.03:0),head:(rr()-0.5)*0.1,sway:ou.f?0.55+rr()*0.45:rr()*0.25,bounce:0.8+rr()*0.4,stride:0.95+rr()*0.1};sty.walk=!ou.kid&&rr()<0.32?'formal':'walk';{/* walking styles: each person moves their own way */const G=[['easy',{tempo:0.92,arm:0.75,sway:0.15,bounce:0.8,post:0.03}],['brisk',{tempo:1.12,arm:1.0,sway:0.1,bounce:0.9,post:-0.02}],['swagger',{tempo:0.86,arm:1.1,sway:0.75,bounce:1.15,post:-0.04}],['stroll',{tempo:0.82,arm:0.6,sway:0.35,bounce:0.75,post:0.04}],['upright',{tempo:1.0,arm:0.85,sway:0.08,bounce:0.85,post:-0.05}],['bouncy',{tempo:1.05,arm:0.95,sway:0.3,bounce:1.3,post:0}],['heavy',{tempo:0.88,arm:0.7,sway:0.45,bounce:0.7,post:0.05}],['glide',{tempo:0.98,arm:0.8,sway:ou.f?0.85:0.2,bounce:0.7,post:-0.03}]];
    const pick=o.walkStyle&&G.find(g=>g[0]===o.walkStyle)||G[Math.floor(rr()*G.length)];sty.gait=pick[0];const gp=pick[1];sty.tempo=gp.tempo*(0.97+rr()*0.06);sty.arm=gp.arm*(0.92+rr()*0.16)-(bk==='fat'?0.08:0);sty.sway=gp.sway*(ou.f?1.2:0.7);sty.bounce=gp.bounce;sty.post=gp.post+(rr()-0.5)*0.04+(bk==='fat'?0.03:0);if(pick[0]==='upright'&&!ou.kid)sty.walk='formal'}sty.shift=o.ped?[-1,-0.5,0,0.5,1][Math.floor(rr()*5)]:0;{const r=rr();sty.idle=!o.ped?'idle':r<0.52?'idle':r<0.64?'folded':r<0.8&&!ou.kid?'phone':r<0.92?'talk':'idle'}
  const p={g,root,mesh:sm,legs,arms,head,phase:Math.random()*6,f:ou.f,look:o,mixer,bone,skinned:true,cur:null,frame:-1,sty,ph:Math.random(),spd:0};
  p.play=(n,fade)=>{if(p.cur===n)return;const a=A(n)||A('idle');if(!a)return;const prev=p.cur&&acts[p.cur];a.reset();a.play();if(prev&&fade!==0)a.crossFadeFrom(prev,fade==null?0.25:fade,false);else if(prev)prev.stop();p.cur=n};
  p.post=()=>{if(ou.age>=58){const a=sm3(58,88,ou.age);if(bone.spine_03)bone.spine_03.rotateX(0.24*a);if(bone.neck_01)bone.neck_01.rotateX(-0.14*a)}if(ou.kid){const k=ou.kid;const nx=1-0.12*k,ny=1-0.4*k,hs=1+0.22*k;if(bone.neck_01)bone.neck_01.scale.set(nx,ny,nx);if(bone.Head)bone.Head.scale.set(hs/nx,hs/ny,hs/nx);['clavicle_l','clavicle_r'].forEach(n=>{if(bone[n])bone[n].scale.setScalar(1-0.2*k)});['upperarm_l','upperarm_r'].forEach(n=>{if(bone[n])bone[n].scale.set(1-0.1*k,1-0.1*k,1-0.1*k)})}};
  p.update=dt=>{mixer.update(dt);p.post()};
  p.play(opt.anim||'idle',0);mixer.update(Math.random()*2);p.post();
  P.live.push(p);return p};


/* real-game locomotion: idle, walk, jog and sprint all play at once, weighted by (smoothed) speed, with their
   steps kept in phase so feet never pop. Each person then gets their own style on top: pace, arm swing, posture,
   head carriage and hip sway. */
const LOCO=['idle','walk','jog','run','formal','folded','phone','talk'];
function locoBlend(p,speed,dt){const s=p.spd+=(speed-p.spd)*Math.min(1,dt*5),S=p.sty||{tempo:1,stride:1};
  const wIdle=1-sm3(0.05,0.55,s),wRun=sm3(5.2,6.8,s),wJog=sm3(2.0,2.9,s)*(1-wRun),wWalk=(1-wIdle)*(1-sm3(2.0,2.9,s));
  const wk=S.walk||'walk',ik=S.idle||'idle',W={idle:0,walk:0,formal:0,folded:0,phone:0,talk:0,jog:wJog,run:wRun};W[wk]=wWalk;W[ik]=(W[ik]||0)+wIdle;p._w={idle:wIdle,walk:wWalk,jog:wJog,run:wRun};
  const wc=P.clips[CLIP[wk]],cyc={walk:Math.max(0.6,Math.min(1.5,s/1.45))/(wc?wc.duration:1.333),jog:Math.max(0.75,Math.min(1.4,s/3.6))/0.933,run:Math.max(0.85,Math.min(1.3,s/7))/0.667};
  const tot=wWalk+wJog+wRun;let f=0;if(tot>0)f=(wWalk*cyc.walk+wJog*cyc.jog+wRun*cyc.run)/tot;else f=cyc.walk;p.ph=(p.ph+f*dt*S.tempo/S.stride)%1;
  if(p.cur!=='loco'){const prev=p.cur&&p.mixer.existingAction(P.clips[CLIP[p.cur]]);if(prev)prev.fadeOut(0.25);p.cur='loco'}
  for(const k of LOCO){const c=P.clips[CLIP[k]];if(!c)continue;if(!W[k]){const ex=p.mixer.existingAction(c);if(ex&&ex.isRunning())ex.setEffectiveWeight(0);continue}const ac=p.mixer.clipAction(c);if(!ac.isRunning()){ac.reset();ac.play()}ac.enabled=true;ac.setEffectiveWeight(W[k]);
    if(k===ik)ac.setEffectiveTimeScale(1);else{ac.setEffectiveTimeScale(0);ac.time=p.ph*c.duration}}}
let _sq,_sq2;
function locoStyle(p){const S=p.sty,B=p.bone,W=p._w;if(!S||!W)return;if(!_sq){_sq=new THREE.Quaternion();_sq2=new THREE.Quaternion()}const mov=1-W.idle,ph=p.ph*Math.PI*2;
  const ref=W.walk>=W.jog+W.run?P.clips[CLIP[S.walk||'walk']]:P.clips[CLIP[W.jog>=W.run?'jog':'run']],avg=ref&&ref._avg;
  if(avg&&mov>0.05)['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'].forEach(bn=>{const b=B[bn],a=avg[bn];if(b&&a)b.quaternion.slerp(a,(1-S.arm)*mov)});
  if(B.spine_02)B.spine_02.rotateX(S.post*(0.5+0.5*mov));if(S.shift&&W.idle>0.05&&B.pelvis){const k=S.shift*W.idle;B.pelvis.rotateZ(0.05*k);if(B.spine_02)B.spine_02.rotateZ(-0.045*k);if(B.Head)B.Head.rotateZ(-0.02*k)}if(B.Head)B.Head.rotateX(S.head);
  if(B.pelvis&&S.sway>0.02&&W.walk>0.05){const k=W.walk*S.sway;B.pelvis.rotateZ(Math.sin(ph*2)*0.055*k);B.pelvis.rotateY(Math.sin(ph*2)*0.04*k);if(B.spine_02)B.spine_02.rotateZ(-Math.sin(ph*2)*0.045*k)}}

/* one-off actions on top of everything: P.act(person,'eat'|'throw'|'phone'|'talk'|'yes'|'no'|'hit'|'fall'|'dance'|'water'|'open'|'punch'|...,
   {dur:seconds}). 'fall' is knocked down, then gets back up. Walking away cancels it. */
P.act=function(p,k,o={}){if(!p||!p.skinned)return;const seq=k==='fall'?['hit','getup']:[k];if(!seq.every(x=>P.clips[CLIP[x]]))return;p.one={seq,i:0,t:0,dur:o.dur||0,hold:!!o.hold}};
function oneShot(p,speed,dt){const o=p.one;if(speed>0.6&&o.t>0.3&&!o.hold){p.one=null;return false}const k=o.seq[o.i],c=P.clips[CLIP[k]];
  if(o.t===0){if(p.cur==='loco')LOCO.forEach(x=>{const ac=p.mixer.existingAction(P.clips[CLIP[x]]);if(ac)ac.fadeOut(0.2)});p.play(k,0.2);const ac=p.mixer.existingAction(c);if(ac){const loop=/_Loop$/.test(c.name)&&o.dur;ac.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);ac.clampWhenFinished=!loop}}
  o.t+=dt;const len=o.dur&&/_Loop$/.test(c.name)?o.dur:c.duration;if(o.t>=len-0.05){if(o.hold){o.t=len-0.05;p.mixer.update(0);p.post&&p.post();p.root.position.y=0;p.frame=P.frameNo;return true}o.i++;o.t=0;if(o.i>=o.seq.length){p.one=null;return false}}
  p.mixer.update(dt);p.post&&p.post();p.root.position.y=0;p.frame=P.frameNo;return true}
/* every frame: walk/jog/run by speed, special poses from the old limb handles, then apply those handles on top */
let _q,_pq,_rq,_e;
P.animate=function(p,speed,dt){if(!_q){_q=new THREE.Quaternion();_pq=new THREE.Quaternion();_rq=new THREE.Quaternion();_e=new THREE.Euler()}let n=speed<0.15?'idle':speed<2.4?'walk':speed<6.2?'jog':'run';const L=p.legs,Ar=p.arms;
  const seated=L[0].rotation.x<-0.8&&L[1].rotation.x<-0.8,dance=Ar[0].rotation.x<-2.2&&Ar[1].rotation.x<-2.2;if(seated)n=Ar[0].rotation.x<-0.6?'drive':'sit';else if(dance)n='dance';else if(p.force)n=p.force;
  const loco=(n==='idle'||n==='walk'||n==='jog'||n==='run')&&!p.force;
  if(p.one&&oneShot(p,speed,dt))return;
  /* sitting down and standing up play their real transitions */
  if(p.tr){const ac=p.mixer.existingAction(P.clips[CLIP[p.tr]]);const done=!ac||ac.time>=ac.getClip().duration-0.06;if(!done){p.mixer.update(dt);p.post&&p.post();const k=ac.time/ac.getClip().duration;p.root.position.y=p.tr==='sitDown'?0.45*sm3(0.35,0.95,k):0.45*(1-sm3(0.05,0.6,k));p.frame=P.frameNo;return}if(p.tr==='sitDown')p.play('sit',0);p.tr=null}
  const wasSit=p.cur==='sit',goSit=n==='sit'&&p.cur!=='sit'&&p.cur!=='sitDown'&&!p.tr&&P.clips[CLIP.sitDown];
  if(goSit||(wasSit&&loco&&P.clips[CLIP.standUp])){if(p.cur==='loco')LOCO.forEach(k=>{const ac=p.mixer.existingAction(P.clips[CLIP[k]]);if(ac)ac.fadeOut(0.2)});const t=goSit?'sitDown':'standUp';p.play(t,0.2);const ac=p.mixer.existingAction(P.clips[CLIP[t]]);if(ac){ac.setLoop(THREE.LoopOnce,1);ac.clampWhenFinished=true}p.tr=t;p._after=goSit?'sit':null;p.mixer.update(dt);p.post&&p.post();p.frame=P.frameNo;return}
  if(loco)locoBlend(p,speed,dt);else{if(p.cur==='loco'){LOCO.forEach(k=>{const ac=p.mixer.existingAction(P.clips[CLIP[k]]);if(ac)ac.fadeOut(0.25)});p.cur=null}p.play(n)}
  p.root.position.y=(n==='sit'||n==='drive')?0.45:0;
  p.mixer.update(dt);p.post&&p.post();if(loco)locoStyle(p);p.frame=P.frameNo;
  /* additive limb handles (waving, hands up, a seat's leg angle) */
  if(!seated&&!dance){const pairs=[[Ar[0],'upperarm_l'],[Ar[1],'upperarm_r'],[L[0],'thigh_l'],[L[1],'thigh_r']];let any=false;for(const [h] of pairs)if(h.rotation.x||h.rotation.z){any=true;break}
    if(any&&!/walk|jog|run/.test(n)||any&&Math.abs(Ar[1].rotation.x)>1.2){p.root.updateMatrixWorld(true);p.root.getWorldQuaternion(_rq);for(const [h,bn] of pairs){if(!h.rotation.x&&!h.rotation.z)continue;if(/walk|jog|run/.test(n)&&Math.abs(h.rotation.x)<1.2)continue;const b=p.bone[bn];if(!b)continue;
      b.parent.getWorldQuaternion(_pq);_pq.premultiply(_rq.clone().invert());_e.set(h.rotation.x*(bn.startsWith('upperarm')?0.9:1),0,h.rotation.z);_q.setFromEuler(_e);const pi=_pq.clone().invert();b.quaternion.premultiply(pi.multiply(_q).multiply(_pq))}}}};
/* people nobody animated this frame still breathe: idle at a lower rate when far from the camera */
P.frameNo=0;P.tick=function(dt,cam){P.frameNo++;const cp=cam&&cam.position;for(let i=P.live.length-1;i>=0;i--){const p=P.live[i];if(!p.g.parent){p.orph=(p.orph||0)+dt;if(p.orph>8){P.live.splice(i,1)}continue}p.orph=0;if(p.frame===P.frameNo)continue;
    let far=0;if(cp){const w=p.g.matrixWorld.elements,d=Math.hypot(w[12]-cp.x,w[14]-cp.z);far=d>90?8:d>40?3:d>18?2:1}p.acc=(p.acc||0)+dt;if(P.frameNo%far!==0)continue;
    if(!p.g.visible){p.acc=0;continue}P.animate(p,p.speed||0,p.acc);p.acc=0}};
P.dropScene=function(sc){for(let i=P.live.length-1;i>=0;i--){let top=P.live[i].g;while(top.parent)top=top.parent;if(!sc||top===sc)P.live.splice(i,1)}};
P.forget=function(p){const i=P.live.indexOf(p);if(i>=0)P.live.splice(i,1);try{p.mesh.geometry.dispose()}catch(e){}};
P._init=(m,f,a,tex)=>{P.src={m:prep(m,'m'),f:prep(f,'f')};P.clips={};a.animations.forEach(c=>P.clips[c.name]=c);(a2||[]).forEach(c=>{try{const tr=c.tr.map(([n,v])=>n.endsWith('.quaternion')?new T.QuaternionKeyframeTrack(n,c.times,v):new T.VectorKeyframeTrack(n,c.times,v));P.clips[c.name]=new T.AnimationClip(c.name,c.dur,tr)}catch(e){}});try{tuneClips(P.clips,footMin);liftHeads(P.clips);relaxIdle(P.clips)}catch(e){console.warn('tune',e)}P.tex=tex;P.mat={};P.ready=true};
PF.PEOPLE=P;
})();
