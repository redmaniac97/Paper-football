/* Paper Football: 3D field goal kicks, seen from behind the ball.
   The camera sits behind the paper football and looks down the field at the posts. Swipe up on the ball to flick it:
   a faster, longer swipe kicks harder; the swipe's angle aims it; a curved swipe bends the kick. No wind.
   After the flick the camera follows the ball toward the posts. The view depends on where the ball is: farther out
   the posts are smaller, and from either side of the field you see the posts at an angle.
   Units are yards. x = across the field (+ is right as you look at the posts), y = up, z = toward the posts.
   PF.K3.kick(host,opts) runs one kick: opts = {dist, x, title, sub, cpu:{df}|null, onTimeout, onResult(res)}.
   res = {good, short, msg, word, cx, cy}. PF.K3.arcade(host,onExit) is the Kicking arcade. */
(function(){
const PF=window.PF=window.PF||{};
/* Real field goals leave the foot around 15-22 degrees and fast, so they cross the bar a few yards up, not 20. */
const G=10.7,ELEV=19*Math.PI/180,EL0=8*Math.PI/180,EL1=22*Math.PI/180,VMIN=12,VMAX=44,WIND_X=0.4,WIND_Z=0.15,PMAX=1.04,HALF=3.08,BAR=3.33,UP_TOP=BAR+10,BALL_R=0.22,POST_R=0.09,FIELD_W=26.67;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)*1.732;
const speedOf=p=>VMIN+(VMAX-VMIN)*p;

/* ---------- flight ---------- */
/* One kick from (x0,0,0) at goal posts dist yards away. Returns the path and the verdict. yaw is measured from straight
   down the field; curve is sideways acceleration in yards/s^2; el is the launch angle (a low, flat swipe kicks a line
   drive, a swipe that finishes high lofts it); wind = {x,z} in mph (x: + blows right, z: + blows toward the posts). */
function fly(x0,dist,p,yaw,curve,el=ELEV,wind=null){
  const v=speedOf(clamp(p,0,PMAX)),dt=1/120,pts=[],wx=wind?wind.x*WIND_X:0,wz=wind?wind.z*WIND_Z:0;
  let x=x0,y=BALL_R,z=0,vx=v*Math.cos(el)*Math.sin(yaw),vy=v*Math.sin(el),vz=v*Math.cos(el)*Math.cos(yaw),t=0,res=null,cross=null,hit=null;
  pts.push([t,x,y,z]);
  for(let i=0;i<2400;i++){
    const px=x,py=y,pz=z;
    const air=y>0.5?1:0;vx+=(curve*Math.max(0,1-t/3)+wx*air)*dt;vz+=wz*air*dt;vy-=G*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;t+=dt;
    if(!res&&pz<dist&&z>=dist){ // crossing the plane of the posts
      const f=(dist-pz)/(z-pz),cx=px+(x-px)*f,cy=py+(y-py)*f,ax=Math.abs(cx),sg=cx<0?-1:1;cross={cx,cy};
      const onUp=Math.abs(ax-HALF)<POST_R+BALL_R&&cy>BAR-0.05&&cy<UP_TOP,onBar=ax<HALF&&Math.abs(cy-BAR)<POST_R+BALL_R;
      if(onUp){hit='upright';const inside=ax<HALF;res={good:inside,word:inside?'DOINK... GOOD!':'DOINK!',msg:inside?'Off the upright... and in!':'Off the upright. No good.'};
        x=dist>0?cx:x;z=dist;vx=-sg*Math.abs(vx)*0.4+(inside?-sg:sg)*2.2;vz=vz*(inside?0.55:-0.25);}
      else if(onBar){hit='bar';const over=cy>=BAR;res={good:over,word:over?'OFF THE BAR... GOOD!':'OFF THE BAR!',msg:over?'Off the crossbar... and over! Good!':'Off the crossbar. No good.'};
        z=dist;vy=Math.abs(vy)*0.35+(over?1.5:0.5);vz=over?vz*0.45:-Math.abs(vz)*0.25;}
      else if(cy<BAR)res={good:false,low:true,word:'NO GOOD',msg:ax<HALF?'Under the crossbar. No good.':(cx<0?'Wide left and low. No good.':'Wide right and low. No good.')};
      else if(ax<HALF||cy>=UP_TOP&&ax<HALF)res={good:true};
      else res={good:false,word:cx<0?'WIDE LEFT':'WIDE RIGHT',msg:cx<0?'Wide left. No good.':'Wide right. No good.'};
    }
    if(y<=BALL_R&&vy<0){y=BALL_R;if(!res){res={good:false,short:true,word:'SHORT',msg:'Short. No good.'};cross={cx:x,cy:0}}
      if(Math.abs(vy)<1.2||t>8){pts.push([t,x,y,z]);break}vy=-vy*0.3;vx*=0.6;vz*=0.5;}
    if(i%2===0)pts.push([t,x,y,z]);
    if(res&&t>(cross?2.2:9))break;
  }
  if(!res)res={good:false,short:true,word:'SHORT',msg:'Short. No good.'};
  if(res.good&&!res.word){const off=Math.abs(cross.cx)/HALF;res.word=off<0.14?'PERFECT!':off<0.4?'GREAT!':'GOOD!';res.msg=off<0.14?'Right down the middle!':'It\'s good!';res.perfect=off<0.14}
  res.cx=cross?cross.cx:null;res.cy=cross?cross.cy:null;res.hit=hit;
  return{pts,res};
}
/* the power that just clears the bar by `clear` yards at the posts, kicked straight at them */
function needP(x0,dist,clear=0.6,el=ELEV){const D=Math.hypot(x0,dist);let lo=0,hi=PMAX;
  for(let i=0;i<30;i++){const m=(lo+hi)/2,v=speedOf(m),vh=v*Math.cos(el),t=D/vh,y=BALL_R+v*Math.sin(el)*t-G*t*t/2;if(y>=BAR+clear)hi=m;else lo=m}return hi}
/* The computer's flick. df is the game's difficulty multiplier (1 = medium, bigger = sloppier). Long kicks get
   shakier aim and the computer needs more leg, so long ones miss more. */
function cpuFlick(x0,dist,df){const D=Math.hypot(x0,dist),aim=Math.atan2(-x0,dist),need=needP(x0,dist,0.9);
  const sdA=(0.004+0.000011*D*D)*df,sdP=(0.02+D*0.0005)*df,leg=needP(0,52+14/(df+0.25),0.9);
  const p=clamp(Math.min(leg,need+0.05)+gauss()*sdP,0.05,1.0),yaw=aim+gauss()*sdA,curve=gauss()*0.2*df,el=ELEV+gauss()*0.03*df;
  return{p,yaw,curve,el}}
/* ---------- drawing ---------- */
function V(x,y,z){return[x,y,z]}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
let crowdPat=null;
function crowdPattern(ctx){if(crowdPat)return crowdPat;const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');
  g.fillStyle='#3a3f4a';g.fillRect(0,0,48,48);const cols=['#e5e7eb','#f87171','#60a5fa','#fbbf24','#a3e635','#f472b6','#94a3b8','#1f2937','#fb923c'];
  for(let i=0;i<140;i++){g.fillStyle=cols[(i*7)%cols.length];const x=(i*37)%48,y=(i*53+((i*i)%11))%48;g.fillRect(x,y,2,2)}crowdPat=ctx.createPattern(c,'repeat');return crowdPat}

function Scene(cv,opts){
  const S={cv,ctx:cv.getContext('2d'),dist:opts.dist,x0:opts.x||0,col:opts.col||'#1f6b33',ez:opts.ez??10,ven:opts.ven||'pro',room:opts.room,trim:opts.trim,abbr:opts.abbr,nick:opts.nick,wind:null,
    ball:[opts.x||0,BALL_R,0],spin:0,path:null,t:0,flying:false,mark:null,cam:null,look:null};
  S.reset=function(dist,x0){S.dist=dist;S.x0=x0;S.ball=[x0,BALL_R,0];S.spin=0;S.path=null;S.t=0;S.flying=false;S.mark=null;S.trail=[];S.home();S.cam=S.camHome.slice();S.look=S.lookHome.slice()};
  S.home=function(){const yaw=Math.atan2(-S.x0,S.dist);S.yaw0=yaw;S.camHome=[S.x0-Math.sin(yaw)*5.5,1.75,-Math.cos(yaw)*5.5];
    S.lookHome=[S.x0+Math.sin(yaw)*40,0.05,Math.cos(yaw)*40]};
  S.reset(S.dist,S.x0);
  S.basis=function(){const W=S.W,H=S.H,F=H*0.95,c=S.cam,f=norm(sub(S.look,c)),r=norm(cross([0,1,0],f)),u=cross(f,r);return{F,c,f,r,u,cx:W/2,cy:H*0.47}};
  S.toCam=(B,p)=>{const d=sub(p,B.c);return[dot(d,B.r),dot(d,B.u),dot(d,B.f)]};
  S.proj=(B,q)=>[B.cx+q[0]/q[2]*B.F,B.cy-q[1]/q[2]*B.F];
  S.poly=function(B,pts,fill){const NEAR=0.25,cp=pts.map(p=>S.toCam(B,p)),out=[];
    for(let i=0;i<cp.length;i++){const a=cp[i],b=cp[(i+1)%cp.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);
      if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}
    if(out.length<3)return;const c=S.ctx;c.beginPath();out.forEach((q,i)=>{const s=S.proj(B,q);i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1])});c.closePath();c.fillStyle=fill;c.fill()};
  S.flatRect=(B,x0,x1,z0,z1,fill,y=0)=>S.poly(B,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],fill);
  /* a post: a thin upright box drawn as a quad facing the camera */
  S.beam=function(B,a,b,w,fill){const qa=S.toCam(B,a),qb=S.toCam(B,b);if(qa[2]<0.3&&qb[2]<0.3)return;const sa=S.proj(B,qa),sb=S.proj(B,qb),wa=w/Math.max(0.3,qa[2])*B.F,wb=w/Math.max(0.3,qb[2])*B.F;
    const dx=sb[0]-sa[0],dy=sb[1]-sa[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,c=S.ctx;
    c.beginPath();c.moveTo(sa[0]+nx*wa,sa[1]+ny*wa);c.lineTo(sb[0]+nx*wb,sb[1]+ny*wb);c.lineTo(sb[0]-nx*wb,sb[1]-ny*wb);c.lineTo(sa[0]-nx*wa,sa[1]-ny*wa);c.closePath();c.fillStyle=fill;c.fill()};
  S.draw=function(){
    const c=S.ctx,W=S.W,H=S.H,B=S.basis(),d=S.dist,ez=S.ez,endZ=d,goalZ=d-ez;
    S.drawVenue(B,d,endZ);
    if(S.ven==='room')S.drawTable(B,d,endZ);else{ // ground and grass stripes
    S.flatRect(B,-40,40,-80,endZ+14,'#2f7a32');
    for(let z=goalZ;z>-80;z-=5){const k=Math.round((goalZ-z)/5);S.flatRect(B,-FIELD_W,FIELD_W,z-5,z,k%2?'#3d9a40':'#358d39')}
    S.flatRect(B,-FIELD_W,FIELD_W,goalZ,endZ,S.col);
    const line=(x0,x1,z0,z1)=>S.flatRect(B,x0,x1,z0,z1,'rgba(255,255,255,.92)');
    for(let z=goalZ;z>-80;z-=5)line(-FIELD_W,FIELD_W,z-0.08,z+0.08);
    line(-FIELD_W,FIELD_W,endZ-0.1,endZ+0.1);line(-FIELD_W-0.15,-FIELD_W+0.15,-80,endZ);line(FIELD_W-0.15,FIELD_W+0.15,-80,endZ);
    for(let z=goalZ-1;z>-80;z--){if((goalZ-z)%5===0)continue;[-HALF,HALF,-FIELD_W+1,FIELD_W-1].forEach(x=>line(x-0.04,x+0.04,z-0.33,z+0.33))}
    // yard numbers, flat on the grass
    for(let n=10;n<=50;n+=10){const z=goalZ-n;if(z<-80)break;[-1,1].forEach(s=>{const q=S.toCam(B,[s*(FIELD_W-7),0,z]);if(q[2]<1)return;const p=S.proj(B,q),sz=1.8/q[2]*B.F,flat=clamp((B.c[1])/q[2]*1.6,0.08,1);
      c.save();c.translate(p[0],p[1]);c.scale(1,flat);c.fillStyle='rgba(255,255,255,.85)';c.font=`${Math.max(4,sz)}px 'Permanent Marker',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(String(n),0,0);c.restore()})}}
    // spot marker under the ball
    S.flatRect(B,S.x0-0.5,S.x0+0.5,-0.06,0.06,'rgba(255,255,255,.55)');
    // posts and ball: draw whichever is farther first
    const ballFar=S.ball[2]>d+0.3;
    if(ballFar)S.drawBall(B);
    S.drawPosts(B,d);
    if(S.mark)S.drawMark(B,d);
    if(!ballFar)S.drawBall(B);
  };

  /* ---- where the kick happens: a different backdrop for every level ---- */
  const hsh=n=>{let h=(n*2654435761)>>>0;h^=h>>>15;return (h>>>0)/4294967296};
  S.sky=function(B,stops){const c=S.ctx,hz=S.proj(B,S.toCam(B,[B.c[0]+B.f[0]*1e4,0,B.c[2]+B.f[2]*1e4]))[1],g=c.createLinearGradient(0,0,0,Math.max(10,hz));stops.forEach(([o,col])=>g.addColorStop(o,col));c.fillStyle=g;c.fillRect(0,0,S.W,S.H);return hz};
  /* something flat and upright (a tree, a scoreboard, a light) drawn at its spot on the ground, sized by distance */
  S.bill=function(B,x,y,z,fn){const q=S.toCam(B,[x,y,z]);if(q[2]<1)return;const p=S.proj(B,q),k=B.F/q[2];S.ctx.save();S.ctx.translate(p[0],p[1]);fn(S.ctx,k);S.ctx.restore()};
  S.trees=function(B,z0,col1,col2,n=26,span=80){for(let i=0;i<n;i++){const x=-span+i*(2*span/(n-1))+(hsh(i+3)-0.5)*4,z=z0+hsh(i+11)*10,h=6+hsh(i+7)*5;
    S.bill(B,x,0,z,(c,k)=>{c.fillStyle='#5b3a1e';c.fillRect(-0.35*k,-h*0.4*k,0.7*k,h*0.4*k);c.fillStyle=i%2?col1:col2;c.beginPath();c.arc(0,-h*0.62*k,h*0.32*k,0,6.29);c.arc(-h*0.2*k,-h*0.5*k,h*0.24*k,0,6.29);c.arc(h*0.2*k,-h*0.5*k,h*0.24*k,0,6.29);c.fill()})}};
  S.fence=function(B,z,h=2.2){S.poly(B,[[-60,0,z],[60,0,z],[60,h,z],[-60,h,z]],'rgba(70,80,90,.55)');S.poly(B,[[-60,h-0.08,z],[60,h-0.08,z],[60,h+0.08,z],[-60,h+0.08,z]],'#6b7280')};
  /* bleachers along one sideline: rows of seats going up and back, with fans in them */
  S.bleachers=function(B,side,z0,z1,rows,step=0.55,fans=true){const cp=crowdPattern(S.ctx),x0=side*(FIELD_W+5);
    for(let r=rows-1;r>=0;r--){const xa=x0+side*r*0.9,ya=r*step;S.poly(B,[[xa,ya,z0],[xa,ya,z1],[xa,ya+step,z1],[xa,ya+step,z0]],'#9aa3ad');S.poly(B,[[xa,ya+step,z0],[xa,ya+step,z1],[xa+side*0.9,ya+step,z1],[xa+side*0.9,ya+step,z0]],fans&&r%1===0?cp:'#c3c9cf')}};
  S.lightPole=function(B,x,z,h,on){S.beam(B,[x,0,z],[x,h,z],0.18,'#4b5563');S.bill(B,x,h,z,(c,k)=>{if(on){const g=c.createRadialGradient(0,0,0,0,0,4*k);g.addColorStop(0,'rgba(255,250,220,.9)');g.addColorStop(1,'rgba(255,250,220,0)');c.fillStyle=g;c.fillRect(-4*k,-4*k,8*k,8*k)}
    c.fillStyle=on?'#fffbe6':'#d1d5db';c.fillRect(-1.6*k,-1.4*k,3.2*k,1.4*k);c.strokeStyle='#374151';c.lineWidth=Math.max(1,0.08*k);c.strokeRect(-1.6*k,-1.4*k,3.2*k,1.4*k)})};
  S.board=function(B,x,y,z,w,h,txt,bg='#111827'){S.bill(B,x,y,z,(c,k)=>{c.fillStyle='#374151';c.fillRect(-0.15*k,0,0.3*k,y*k);c.fillStyle=bg;c.fillRect(-w/2*k,-h*k,w*k,h*k);c.fillStyle='#fbbf24';c.font=`${Math.max(5,h*0.32*k)}px 'Permanent Marker',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,-h*0.68*k);
    c.fillStyle='#ef4444';c.font=`${Math.max(5,h*0.28*k)}px monospace`;c.fillText('HOME 0  GUEST 0',0,-h*0.28*k)})};
  S.drawVenue=function(B,d,endZ){const v=S.ven||'pro',c=S.ctx,cp=crowdPattern(c);
    if(v==='room'){S.drawRoom(B,d);return}
    if(v==='pro'||v==='college'){const col=v==='college'?(S.trim||'#7c2d12'):'#b91c1c',top=v==='college'?12:16;
      S.sky(B,[[0,'#2f7fd8'],[1,'#a9d4f5']]);
      S.poly(B,[[-70,0,endZ+14],[70,0,endZ+14],[70,top,endZ+30],[-70,top,endZ+30]],cp);
      S.poly(B,[[-70,top,endZ+30],[70,top,endZ+30],[70,top+1.5,endZ+30],[-70,top+1.5,endZ+30]],col);
      [-1,1].forEach(s=>{S.poly(B,[[s*36,0,-60],[s*36,0,endZ+14],[s*52,top-2,endZ+30],[s*52,top-2,-60]],cp);S.poly(B,[[s*52,top-2,-60],[s*52,top-2,endZ+30],[s*52,top-0.5,endZ+30],[s*52,top-0.5,-60]],col)});
      S.poly(B,[[-36,0,endZ+12],[36,0,endZ+12],[36,1.6,endZ+13],[-36,1.6,endZ+13]],v==='college'?col:'#1e3a8a');
      if(v==='college')S.board(B,-26,top+2,endZ+31,20,6,'GO '+(S.abbr||'STATE'));return}
    if(v==='hs'){ // Friday night lights
      const hz=S.sky(B,[[0,'#04060c'],[1,'#1b2536']]);c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<60;i++)c.fillRect(hsh(i*7+1)*S.W,hsh(i*13+5000)*hz*0.85,1.5,1.5);
      S.trees(B,endZ+34,'#0b1a12','#10241a',22,90);S.fence(B,endZ+10);
      S.bleachers(B,-1,-25,d-12,8,0.6);S.poly(B,[[-FIELD_W-12.5,4.8,5],[-FIELD_W-12.5,4.8,d-30],[-FIELD_W-12.5,8,d-30],[-FIELD_W-12.5,8,5]],'#1f2937');
      S.bill(B,-FIELD_W-12,7.5,(d-25)/2,(c,k)=>{c.fillStyle='#fff';c.font=`${Math.max(5,1.2*k)}px 'Permanent Marker',sans-serif`;c.textAlign='center';c.fillText('PRESS',0,0)});
      S.bleachers(B,1,0,d-20,4,0.55);
      [[-36,-10],[36,-10],[-24,endZ+18],[24,endZ+18],[-44,endZ+18],[44,endZ+18]].forEach(([x,z])=>S.lightPole(B,x,z,22,true));
      S.board(B,-12,6,endZ+22,14,5,'HOME OF THE '+(S.nick||'TIGERS').toUpperCase());return}
    if(v==='school'){ // middle school at dusk, the school behind the end zone
      S.sky(B,[[0,'#2b3b6b'],[0.5,'#a35a7a'],[0.85,'#f19a5a'],[1,'#f7c48a']]);
      const bz=endZ+28;S.poly(B,[[-45,0,bz],[45,0,bz],[45,10,bz],[-45,10,bz]],'#7a3b2c');S.poly(B,[[-46,10,bz],[46,10,bz],[46,11,bz],[-46,11,bz]],'#5f2c21');
      for(let i=0;i<16;i++)for(let j=0;j<2;j++){const x=-42+i*5.4,y=2+j*4;S.poly(B,[[x,y,bz-0.05],[x+3,y,bz-0.05],[x+3,y+2.4,bz-0.05],[x,y+2.4,bz-0.05]],(i*3+j)%5===0?'#ffe7a8':'#3a4a66')}
      S.bill(B,0,10.3,bz-0.1,(c,k)=>{c.fillStyle='#fff';c.font=`${Math.max(5,1.3*k)}px 'Permanent Marker',sans-serif`;c.textAlign='center';c.fillText('MIDDLE SCHOOL',0,0)});
      S.fence(B,endZ+10);S.bleachers(B,-1,-15,d-15,5,0.55);
      [[-35,-5],[35,-5],[-20,endZ+14],[20,endZ+14]].forEach(([x,z])=>S.lightPole(B,x,z,16,true));return}
    if(v==='rec'){ // rec league on a Saturday afternoon
      S.sky(B,[[0,'#78b9ef'],[0.7,'#f6d9a6'],[1,'#f9e6c4']]);
      S.trees(B,endZ+24,'#376f34','#4f8a3e');S.fence(B,endZ+10);S.bleachers(B,-1,-10,d-15,5,0.55);
      S.board(B,-11,3,endZ+14,10,4.5,'REC LEAGUE');[[-34,0],[34,0],[-24,endZ+12],[24,endZ+12]].forEach(([x,z])=>S.lightPole(B,x,z,14,false));return}
    // park: the little kids on a sunny morning
    S.sky(B,[[0,'#5fb2ff'],[1,'#cfeaff']]);
    for(let i=0;i<5;i++)S.bill(B,-80+i*40,28+hsh(i)*8,endZ+120,(c,k)=>{c.fillStyle='rgba(255,255,255,.9)';[[0,0,5],[4,1,4],[-4,1,4],[8,2,3]].forEach(([a,b,r])=>{c.beginPath();c.arc(a*k,b*k,r*k,0,6.29);c.fill()})});
    S.trees(B,endZ+22,'#3f8f3a','#5aa644');S.fence(B,endZ+10,1.4);
    S.bill(B,-16,0,endZ+14,(c,k)=>{c.strokeStyle='#dc2626';c.lineWidth=Math.max(1.5,0.3*k);c.beginPath();c.moveTo(-4*k,0);c.lineTo(-2*k,-5*k);c.lineTo(0,0);c.moveTo(2*k,0);c.lineTo(4*k,-5*k);c.lineTo(6*k,0);c.moveTo(-2*k,-5*k);c.lineTo(4*k,-5*k);c.stroke();
      c.strokeStyle='#555';c.lineWidth=Math.max(1,0.08*k);[0,2].forEach(x=>{c.beginPath();c.moveTo(x*k,-5*k);c.lineTo(x*k,-1.8*k);c.stroke();c.fillStyle='#222';c.fillRect((x-0.6)*k,-1.8*k,1.2*k,0.25*k)});
      c.fillStyle='#f2c230';c.beginPath();c.moveTo(-9*k,0);c.lineTo(-6*k,-3.5*k);c.lineTo(-5.2*k,-3.2*k);c.lineTo(-8*k,0);c.fill()});
    S.bleachers(B,1,5,d-20,3,0.5);S.bill(B,14,0,endZ+12,(c,k)=>{c.fillStyle='#9aa3ad';for(let r=0;r<3;r++)c.fillRect(-5*k,-(r+1)*0.6*k,10*k,0.25*k);c.fillStyle='#e11d48';c.font=`${Math.max(5,0.9*k)}px 'Permanent Marker',sans-serif`;c.textAlign='center';c.fillText('GO TEAM!',0,-2.4*k)});
    for(let z=-30;z<d;z+=10)[-1,1].forEach(s=>S.bill(B,s*(FIELD_W+1.5),0,z,(c,k)=>{c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(-0.4*k,0);c.lineTo(0.4*k,0);c.lineTo(0,-0.8*k);c.closePath();c.fill()}));
  };

  /* ---- classic: kicking across a table, with the room behind it ---- */
  const FLOORS={tile:'#c9b79a',lino:'#b9c4c9',carpet:'#6b6f7a',rug:'#7a4b3a',classtile:'#d8cfb8',libcarpet:'#7a2e2e',checker:'#e5e7eb',planks:'#5a3a22'};
  S.drawTable=function(B,d,endZ){const bd=(PF.BACKDROPS||{})[S.room]||{top:['#d9a66b','#c88f55'],edge:'#8a5a2c',floor:'tile'},TW=FIELD_W+3,z1=d+5;
    S.flatRect(B,-90,90,-80,d+40,FLOORS[bd.floor]||'#c9b79a',-9);
    if(bd.floor==='checker')for(let a=-12;a<12;a++)for(let b=0;b<8;b++)if((a+b)%2)S.flatRect(B,a*7,a*7+7,d+5+b*4,d+9+b*4,'#1f2937',-8.99);
    S.poly(B,[[-TW,0,z1],[TW,0,z1],[TW,-1,z1],[-TW,-1,z1]],bd.edge);
    [-1,1].forEach(sx=>S.beam(B,[sx*(TW-2),-1,z1-1],[sx*(TW-2),-9,z1-1],0.8,bd.edge));
    S.flatRect(B,-TW,TW,-80,z1,bd.top[0]);
    for(let k=0;k<14;k++){const x=-TW+k*(2*TW/14);S.flatRect(B,x,x+TW/14,-80,z1,k%2?bd.top[1]:bd.top[0])}
    if(bd.grain)for(let k=0;k<40;k++){const x=-TW+(k*37%100)/100*2*TW;S.flatRect(B,x,x+0.08,-80,z1,bd.grain)}};
  S.wall=(x0,y0,x1,y1,fill,z)=>S.poly(S._B,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],fill);
  S.wtext=(x,y,z,txt,size,col,glow)=>S.bill(S._B,x,y,z,(c,k)=>{c.font=`${Math.max(5,size*k)}px 'Permanent Marker',sans-serif`;c.textAlign='center';c.textBaseline='middle';if(glow){c.shadowColor=glow;c.shadowBlur=Math.max(4,size*k*0.6)}c.fillStyle=col;c.fillText(txt,0,0);c.shadowBlur=0});
  S.drawRoom=function(B,d){S._B=B;const r=S.room||'kitchen',Z=d+30,W_=(a,b,c,e,f)=>S.wall(a,b,c,e,f,Z),T=(x,y,t,sz,col,g)=>S.wtext(x,y,Z-0.1,t,sz,col,g);
    const wallCol={kitchen:'#f1e3c8',cafeteria:'#e4e9ec',cubicle:'#dfe3e8',dorm:'#c9b8a2',classroom:'#f3ecd9',library:'#6b4226',diner:'#fdf1c7',bar:'#2b1d14'}[r]||'#eee';
    S.ctx.fillStyle=wallCol;S.ctx.fillRect(0,0,S.W,S.H);W_(-120,-9,120,40,wallCol);
    if(r==='kitchen'){W_(-60,-1,60,7,'#e8eef2');for(let x=-60;x<60;x+=3)W_(x,-1,x+0.12,7,'#cbd5db');W_(-60,2.9,60,3.1,'#cbd5db');
      [[-44,-6],[6,44]].forEach(([a,b])=>{W_(a,10,b,19,'#b5835a');for(let x=a;x<b;x+=7.6){W_(x+0.3,10.4,x+7.2,18.6,'#c4936a');W_(x+3.4,12,x+3.8,14,'#5b3a1e')}});
      W_(-5,10,5,19,'#fff');W_(-4.4,10.6,4.4,18.4,'#8ecaf2');W_(-0.15,10.6,0.15,18.4,'#fff');W_(-4.4,14.4,4.4,14.7,'#fff');W_(48,-9,60,22,'#d9dde2');W_(48.6,8,59.4,8.3,'#9ca3af');W_(49.5,10,50,15,'#6b7280');W_(49.5,0,50,5,'#6b7280')}
    else if(r==='cafeteria'){for(let y=-9;y<40;y+=2.4)W_(-120,y,120,y+0.12,'#cfd6db');W_(-16,9,16,19,'#1f4d3a');W_(-16.6,8.4,16.6,9,'#8a6a3c');T(0,16.5,'TODAY',2,'#fff');T(0,12.5,'PIZZA + CORN',2.2,'#fde68a');
      S.bill(B,26,15,Z-0.1,(c,k)=>{c.fillStyle='#fff';c.beginPath();c.arc(0,0,2.4*k,0,6.29);c.fill();c.strokeStyle='#111';c.lineWidth=Math.max(1,0.25*k);c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(0,-1.6*k);c.moveTo(0,0);c.lineTo(1.1*k,0.4*k);c.stroke()})}
    else if(r==='cubicle'){W_(-120,-9,120,9,'#8b95a3');for(let x=-60;x<60;x+=14)W_(x,-9,x+0.5,9.5,'#6b7280');W_(-120,9,120,9.6,'#6b7280');
      W_(-30,12,-14,22,'#1e3a8a');T(-22,18.5,'TEAMWORK',1.7,'#fde68a');T(-22,15,'makes the dream work',0.9,'#fff');for(let x=-50;x<60;x+=20)W_(x,30,x+12,31,'#f8fafc')}
    else if(r==='dorm'){[['#7c3aed',-40,8],['#db2777',-24,10],['#0ea5e9',18,9],['#f59e0b',34,7]].forEach(([c,x,y])=>{W_(x,y,x+9,y+11,c);W_(x+1,y+1,x+8,y+10,'rgba(255,255,255,.18)')});
      for(let k=0;k<26;k++){const x=-60+k*4.8,y=24-Math.sin(k*0.7)*1.2;S.bill(B,x,y,Z-0.1,(c,kk)=>{c.fillStyle=['#fde047','#f472b6','#60a5fa','#86efac'][k%4];c.shadowColor=c.fillStyle;c.shadowBlur=6;c.beginPath();c.arc(0,0,Math.max(1.5,0.35*kk),0,6.29);c.fill();c.shadowBlur=0})}
      W_(-6,10,6,20,'#1e293b');W_(-5.4,10.6,5.4,19.4,'#334155');T(0,16,'★',3,'#fde68a')}
    else if(r==='classroom'){W_(-28,5,28,17,'#2f4f3f');W_(-28.6,4.4,28.6,5,'#a16207');T(0,13.5,'PAPER FOOTBALL 101',2.2,'#f8fafc');T(0,9,'no flicking in class',1.4,'rgba(255,255,255,.7)');
      S.bill(B,38,15,Z-0.1,(c,k)=>{c.fillStyle='#fff';c.beginPath();c.arc(0,0,2.4*k,0,6.29);c.fill();c.strokeStyle='#111';c.lineWidth=Math.max(1,0.25*k);c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(0,-1.7*k);c.moveTo(0,0);c.lineTo(1.2*k,0.5*k);c.stroke()});W_(-50,6,-36,16,'#c2410c');W_(-49.4,6.6,-36.6,15.4,'#fef3c7')}
    else if(r==='library'){for(let row=0;row<6;row++){const y=-6+row*5.5;W_(-120,y-0.4,120,y,'#3f2412');for(let x=-60;x<60;x+=1.3){const h=3.4+((x*7+row*3)%10)/10*1.2,c=['#7f1d1d','#1e3a8a','#14532d','#a16207','#4c1d95','#334155'][Math.abs(Math.round(x*3+row))%6];W_(x,y,x+1.1,y+h,c)}}}
    else if(r==='diner'){W_(-120,4,120,6,'#dc2626');W_(-120,6,120,6.5,'#fff');T(0,17,'DINER',5,'#ff4fa3','#ff4fa3');T(0,12.4,'OPEN 24 HRS',1.8,'#7dd3fc','#7dd3fc');
      for(let x=-50;x<56;x+=16){W_(x,-9,x+12,2,'#b91c1c');W_(x+0.6,-8,x+11.4,1,'#dc2626')}}
    else if(r==='bar'){for(let row=0;row<3;row++){const y=4+row*5;W_(-60,y-0.4,60,y,'#5b3a1e');for(let x=-56;x<56;x+=2.6){const c=['#14532d','#92400e','#1e3a8a','#7f1d1d','#d4d4d4'][Math.abs(Math.round(x+row))%5];W_(x,y,x+1.2,y+3.2,c);W_(x+0.35,y+3.2,x+0.85,y+4,c)}}
      T(-30,22,'OPEN',3.4,'#f87171','#ef4444');W_(14,17,40,28,'#0b0b0b');W_(14.6,17.6,39.4,27.4,'#1d4ed8');T(27,22.5,'GAME DAY',2,'#fde68a')}
    W_(-120,-9,120,-8.6,'rgba(0,0,0,.25)')};
  S.drawPosts=function(B,d){const Y='#f5cf1d',Yd='#c9a40e',w=POST_R;
    S.beam(B,[0,0,d+1.4],[0,BAR,d+1.4],w*1.6,Yd);S.beam(B,[0,BAR,d+1.4],[0,BAR,d],w*1.4,Yd);
    S.beam(B,[-HALF,BAR,d],[HALF,BAR,d],w,Y);S.beam(B,[-HALF,BAR,d],[-HALF,UP_TOP,d],w,Y);S.beam(B,[HALF,BAR,d],[HALF,UP_TOP,d],w,Y);
    [-HALF,HALF].forEach(x=>S.beam(B,[x,UP_TOP-0.05,d],[x,UP_TOP+1.2,d],w*0.6,'#e11d48'));
    S.poly(B,[[-0.4,0,d+1.0],[0.4,0,d+1.0],[0.4,2,d+1.0],[-0.4,2,d+1.0]],'#1e3a8a')};
  S.drawMark=function(B,d){const q=S.toCam(B,[S.mark.cx,Math.max(0.3,S.mark.cy),d]);if(q[2]<0.5)return;const p=S.proj(B,q),r=Math.max(5,0.35/q[2]*B.F),c=S.ctx;
    c.lineWidth=2.5;c.strokeStyle=S.mark.good?'#fff':'#ffb4a8';c.beginPath();c.arc(p[0],p[1],r,0,6.29);c.stroke();c.beginPath();c.arc(p[0],p[1],r*0.35,0,6.29);c.fillStyle=c.strokeStyle;c.fill()};
  S.drawBall=function(B){const c=S.ctx,b=S.ball;
    // shadow
    const sq=S.toCam(B,[b[0],0.01,b[2]]);if(sq[2]>0.3){const sp=S.proj(B,sq),r=0.32/sq[2]*B.F;c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(sp[0],sp[1],r,r*clamp(B.c[1]/sq[2]*1.2,0.12,0.6),0,0,6.29);c.fill()}
    // trail
    if(S.trail.length>1){c.lineCap='round';for(let i=1;i<S.trail.length;i++){const a=S.toCam(B,S.trail[i-1]),bq=S.toCam(B,S.trail[i]);if(a[2]<0.4||bq[2]<0.4)continue;const pa=S.proj(B,a),pb=S.proj(B,bq);
      c.strokeStyle=`rgba(255,255,255,${0.35*i/S.trail.length})`;c.lineWidth=clamp(0.12/bq[2]*B.F,1,5);c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);c.stroke()}}
    const q=S.toCam(B,b);if(q[2]<0.3)return;const p=S.proj(B,q),R=Math.max(3,0.3/q[2]*B.F);
    // the paper football: a folded triangle, standing on a corner until it's kicked, tumbling end over end in flight
    c.save();c.translate(p[0],p[1]);c.rotate(S.flying?S.spin:0);const sq2=S.flying?0.55+0.45*Math.abs(Math.cos(S.spin*1.7)):1;c.scale(1,sq2);
    c.beginPath();c.moveTo(0,R);c.lineTo(-R*0.92,-R*0.6);c.lineTo(R*0.92,-R*0.6);c.closePath();
    c.fillStyle='#fbf8ef';c.fill();c.lineWidth=Math.max(1,R*0.08);c.strokeStyle='#1f2a44';c.stroke();
    c.beginPath();c.moveTo(0,R*0.95);c.lineTo(0,-R*0.6);c.moveTo(-R*0.46,-R*0.6);c.lineTo(0,R*0.2);c.lineTo(R*0.46,-R*0.6);c.strokeStyle='rgba(31,42,68,.45)';c.lineWidth=Math.max(0.6,R*0.05);c.stroke();
    c.restore()};
  /* camera: sits behind the ball; once it's kicked it chases the ball toward the posts */
  S.follow=function(dt){if(!S.flying&&!S.path)return;const b=S.ball,d=S.dist,k=1-Math.exp(-dt*2.2);
    const tz=Math.min(b[2]-10,d-Math.max(22,d*0.35)),tx=S.x0+(b[0]-S.x0)*0.7,ty=1.75+Math.max(0,b[1]-1.75)*0.45;
    S.cam[0]+=(tx-S.cam[0])*k;S.cam[1]+=(ty-S.cam[1])*k;S.cam[2]+=(Math.max(S.camHome[2],tz)-S.cam[2])*k;
    const lx=b[0]*0.5,ly=Math.max(1.5,b[1]*0.7+1.2),lz=Math.max(d,b[2]+6);
    S.look[0]+=(lx-S.look[0])*k;S.look[1]+=(ly-S.look[1])*k;S.look[2]+=(lz-S.look[2])*k};
  return S;
}

/* ---------- one kick, with input ---------- */
function Kicker(host,o){
  const el=document.createElement('div');el.className='k3';el.innerHTML=`<canvas></canvas><div class="k3-hud"></div><div class="k3-word" hidden></div><div class="k3-hint"></div><div class="k3-btns"></div>`;
  host.appendChild(el);const cv=el.querySelector('canvas'),hud=el.querySelector('.k3-hud'),word=el.querySelector('.k3-word'),hint=el.querySelector('.k3-hint'),btns=el.querySelector('.k3-btns');
  const S=Scene(cv,{dist:o.dist,x:o.x,col:o.col,ez:o.ez,ven:o.ven,room:o.room,trim:o.trim,abbr:o.abbr,nick:o.nick});let raf=0,last=0,dead=false,drag=null,phase='aim',done=null,cpuT=null;
  function size(){const r=el.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);S.W=r.width;S.H=r.height;cv.width=r.width*dpr;cv.height=r.height*dpr;S.ctx.setTransform(dpr,0,0,dpr,0,0)}
  size();window.addEventListener('resize',size);
  const K={el,S,set(dist,x,info,wind){S.reset(dist,x);S.wind=wind||null;phase='aim';done=null;word.hidden=true;K.info(info);if(o.cpu)K.cpuGo()},
    info(i){i=i||{};const w=S.wind,mph=w?Math.round(Math.hypot(w.x,w.z)):0,deg=w?Math.atan2(w.x,w.z)*180/Math.PI:0;
      hud.innerHTML=`<div class="k3-dist"><b>${Math.round(Math.hypot(S.x0,S.dist))}</b><span>yds</span>${w?`<div class="k3-wind"><i style="transform:rotate(${Math.round(deg)}deg)">${mph?'↑':'·'}</i>${mph} mph</div>`:''}</div>${i.left||''}${i.right||''}`;
      hint.textContent=i.hint??(o.cpu?`${o.cpuName||'The computer'} is kicking…`:'Swipe up on the ball to kick');
      btns.innerHTML=(i.buttons||[]).map((b,j)=>`<button data-j="${j}">${b.label}</button>`).join('');btns.querySelectorAll('button').forEach(bt=>bt.onclick=e=>{e.stopPropagation();(i.buttons[+bt.dataset.j].act)()})},
    cpuGo(){clearTimeout(cpuT);cpuT=setTimeout(()=>{if(dead||phase!=='aim')return;const f=cpuFlick(S.x0,S.dist,o.cpu.df);launch(f.p,f.yaw,f.curve,f.el)},o.cpu.wait??1000)},
    destroy(){dead=true;cancelAnimationFrame(raf);clearTimeout(cpuT);window.removeEventListener('resize',size);el.remove()}};
  function launch(p,yaw,curve,el){if(phase!=='aim')return;phase='fly';hint.textContent='';const r=fly(S.x0,S.dist,p,yaw,curve,el,S.wind);S.path=r.pts;S.res=r.res;S.t=0;S.flying=true;S.trail=[];S.spinV=(6+p*10)*(Math.random()<0.5?-1:1);try{PF.AUD&&PF.AUD.sfx&&PF.AUD.sfx('kick')}catch(_){}
    try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}}
  /* swipe: power from speed and length, aim from the angle, bend from how curved the path is */
  function fromSwipe(pts){const a=pts[0],b=pts[pts.length-1],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),dur=Math.max(30,b.t-a.t);if(dy>-20||len<25)return null;
    const sp=len/dur,H=S.H,p=clamp(sp/(H*0.0045),0,PMAX),rise=-dy/H,loft=clamp((rise-0.12)/0.48,0,1),el=EL0+(EL1-EL0)*loft;
    const ang=Math.atan2(dx,-dy),D=Math.hypot(S.x0,S.dist),yaw=S.yaw0+ang*(0.75+D*0.006); // aim gets twitchier the farther out you are
    let dev=0;pts.forEach(q=>{const t=((q.x-a.x)*dx+(q.y-a.y)*dy)/(len*len);if(t<0.15||t>0.85)return;const d=((q.x-a.x)*dy-(q.y-a.y)*dx)/len;if(Math.abs(d)>Math.abs(dev))dev=d});
    const curve=clamp(-dev/(H*0.08)*3.6,-6,6);return{p,yaw,curve,el}}
  el.addEventListener('pointerdown',e=>{if(phase!=='aim'||o.cpu||e.target.closest('button'))return;const r=el.getBoundingClientRect();drag=[{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()}];el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!drag)return;const r=el.getBoundingClientRect();drag.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()});if(drag.length>60)drag.splice(1,1)});
  const up=e=>{if(!drag)return;const pts=drag;drag=null;const now=performance.now(),recent=pts.filter(q=>now-q.t<260);const use=recent.length>2?recent:pts;const f=fromSwipe(use.length>2?use:pts);if(f)launch(f.p,f.yaw,f.curve,f.el)};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>{drag=null});
  function frame(ts){if(dead)return;const dt=Math.min(0.05,(ts-(last||ts))/1000);last=ts;
    if(phase==='fly'||phase==='after'){S.t+=dt;const P=S.path;let i=0;while(i<P.length-1&&P[i+1][0]<S.t)i++;const a=P[i],b=P[Math.min(P.length-1,i+1)],f=b[0]>a[0]?clamp((S.t-a[0])/(b[0]-a[0]),0,1):1;
      S.ball=[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f];S.spin+=S.spinV*dt;if(S.trail.length===0||Math.hypot(...sub(S.ball,S.trail[S.trail.length-1]))>0.7){S.trail.push(S.ball.slice());if(S.trail.length>18)S.trail.shift()}
      if(phase==='fly'&&(S.ball[2]>=S.dist||S.t>=P[P.length-1][0]||S.res.short&&S.t>=P[P.length-1][0]-0.01)){phase='after';S.mark={cx:S.res.cx??S.ball[0],cy:S.res.cy??0,good:S.res.good};showWord(S.res)}
      if(phase==='after'&&S.t>=P[P.length-1][0]+0.9&&!done){done=true;setTimeout(()=>{if(!dead&&o.onResult)o.onResult(S.res)},350)}
      S.follow(dt)}
    S.draw();raf=requestAnimationFrame(frame)}
  function showWord(r){try{PF.AUD&&PF.AUD.sfx&&PF.AUD.sfx(r.good?'good':'miss')}catch(_){}word.textContent=r.word;word.className='k3-word '+(r.good?'good':'bad');word.hidden=false;try{navigator.vibrate&&navigator.vibrate(r.good?[30,40,30]:60)}catch(e){}}
  raf=requestAnimationFrame(frame);K.info(o.info);if(o.cpu)K.cpuGo();
  return K;
}

/* ---------- one field goal or extra point inside a game ---------- */
function kick(host,o){const K=Kicker(host,{...o,onResult:r=>{K.destroy();o.onResult(r)}});K.set(o.dist,o.x,o.info);return K}

/* ---------- Kicking arcade ----------
   24 balls. Every make moves you back 5 yards, from 20 all the way to 110. Makes in a row build a multiplier;
   a miss resets it. Points: 1 per make, x2 for a perfect one, times your streak multiplier. */
const AR={balls:24,start:20,step:5,max:110};
function arcade(host,onExit){
  let best=PF.Arcade?PF.Arcade.best('kick'):0;try{if(!PF.Arcade)best=+localStorage.getItem('pf-arcade-best')||0}catch(e){}
  const G0={dist:AR.start,ball:0,score:0,streak:0,makes:0,longest:0,x:0};let K=null;
  const spot=()=>{const d=G0.dist,w=Math.min(18,2+(d-20)*0.22);return Math.round((Math.random()*2-1)*w*2)/2};
  const left=()=>`<div class="k3-score"><span>Score</span><b>${G0.score}</b><small>Best ${Math.max(best,G0.score)}</small></div>`;
  const right=()=>`<div class="k3-balls"><span>Balls</span><b>${AR.balls-G0.ball}</b><small>${G0.streak>1?'x'+mult()+' streak':'&nbsp;'}</small></div>`;
  const mult=()=>Math.min(5,1+Math.floor(G0.streak/2));
  const info=()=>({left:left(),right:right(),buttons:[{label:'Quit',act:()=>{K.destroy();onExit()}}]});
  /* wind picks up as you move back: calm at 20 yards, up to 15 mph from the deep spots */
  function windNow(){const mx=Math.min(15,1+(G0.dist-20)*0.18),mph=Math.round(Math.random()*mx),a=Math.random()*Math.PI*2;return{x:mph*Math.sin(a),z:mph*Math.cos(a)}}
  function next(){G0.x=spot();const w=windNow();K.set(G0.dist,G0.x,null,w);K.info(info())}
  function result(r){G0.ball++;if(r.good){G0.streak++;G0.makes++;G0.longest=Math.max(G0.longest,G0.dist);G0.score+=(r.perfect?2:1)*mult()*Math.max(1,Math.round(G0.dist/10));G0.dist=Math.min(AR.max,G0.dist+AR.step)}else G0.streak=0;
    if(G0.ball>=AR.balls){over();return}next()}
  function over(){const rc=PF.Arcade?PF.Arcade.record('kick',G0.score):null,wasBest=rc?rc.isBest:G0.score>best;
    if(!rc&&G0.score>best){try{localStorage.setItem('pf-arcade-best',String(G0.score))}catch(e){}}best=Math.max(best,G0.score);K.destroy();
    const d=document.createElement('div');d.className='k3 k3-over';d.innerHTML=`<div class="card" style="max-height:92vh;overflow:auto"><div class="brand">Kicking arcade</div><h2>Out of balls!</h2>
      <p style="font:400 44px/1 'Permanent Marker',cursive;margin:6px 0">${G0.score}</p><p class="mute">${wasBest?'New best score!':rc&&rc.rank?'#'+rc.rank+' in your top 5 · best '+best:'Best: '+best}</p>
      <p>${G0.makes} of ${AR.balls} made · longest ${G0.longest||'–'}${G0.longest?' yards':''}</p>
      <div class="row"><button class="btn pri" data-k="again">Play again</button><button class="btn" data-k="menu">Main menu</button></div></div>`;
    host.appendChild(d);if(PF.Arcade){const mine=PF.Arcade.mine('kick'),j=rc&&rc.rank?mine[rc.rank-1]:null;d.querySelector('.row').before(PF.Arcade.panel('kick',j))}
    d.querySelector('[data-k=again]').onclick=()=>{d.remove();Object.assign(G0,{dist:AR.start,ball:0,score:0,streak:0,makes:0,longest:0});start()};d.querySelector('[data-k=menu]').onclick=()=>{d.remove();onExit()}}
  function start(){K=Kicker(host,{dist:AR.start,x:0,onResult:result,info:info()});next()}
  start();
}

/* ---------- Kicking practice ----------
   No wind, no score. Pick the distance (20 to 110) and the spot across the field, and kick as many as you want. */
const SPOTS=[['Far left',-20],['Left',-9],['Middle',0],['Right',9],['Far right',20]]; // P.dist is the real kick length, angle included
function practice(host,onExit){const P={dist:30,spot:2,made:0,att:0,streak:0};let K=null;
  const pan=document.createElement('div');pan.className='k3-pp';host.appendChild(pan);
  const draw=()=>{pan.innerHTML=`<div class="k3-pp-row"><button data-d="-5" aria-label="Closer">−5</button><b>${P.dist}-yard kick</b><button data-d="5" aria-label="Farther">+5</button></div>
    <div class="k3-pp-row spots">${SPOTS.map(([l],i)=>`<button data-s="${i}" aria-pressed="${i===P.spot}">${l}</button>`).join('')}</div>
    <div class="k3-pp-row"><button data-q="1">Done</button><span>${P.made} of ${P.att} made${P.streak>1?` · ${P.streak} in a row`:''}</span></div>`;
    pan.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{P.dist=clamp(P.dist+(+b.dataset.d),20,110);setK()});
    pan.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{P.spot=+b.dataset.s;setK()});pan.querySelector('[data-q]').onclick=()=>{K.destroy();pan.remove();onExit()}};
  const setK=()=>{const x=SPOTS[P.spot][1];K.set(Math.max(6,Math.sqrt(Math.max(0,P.dist*P.dist-x*x))),x,{hint:''});draw()};
  K=Kicker(host,{dist:P.dist,x:0,onResult:r=>{P.att++;if(r.good){P.made++;P.streak++}else P.streak=0;setK()},info:{hint:''}});K.el.classList.add('k3-prac');setK()}
PF.K3={kick,arcade,practice,fly,needP,cpuFlick,AR};
})();
