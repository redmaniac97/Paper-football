/* Facility pictures for the owner's Money & stadium screen, drawn as small rendered rooms in SVG:
   one-point perspective, 3D furniture with shaded faces and soft shadows, light fixtures with glow and light pools,
   textured surfaces (noise-based concrete, marble, wood grain), floor reflections on polished floors, film grain
   and a vignette. PF.FAC.art(key,{isNew,cond,col}) draws the team's current, older room (dated finishes, worn down
   by cond) or the upgraded one (modern finishes, team-colour accents). Lower cond = grime, water stains, cracks,
   puddles, dead lights and finally an OUT OF ORDER sign. */
(function(){
const PF=window.PF;
let uid=0;
const VX=200,VY=75,K=0.667,BX0=80,BX1=320,BY0=30,BY1=140,W=400,H=225;
function rng(seed){let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
const hashS=t=>{let h=9;for(const c of t)h=(h*33+c.charCodeAt(0))>>>0;return h};
const f1=v=>(+v).toFixed(1);
// a point on the back-wall plane (x,y) pulled toward the viewer by depth z
const P=(x,y,z)=>{const s=1+z*K;return[VX+(x-VX)*s,VY+(y-VY)*s]};
const pts=a=>a.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
function shade(hex,f){const n=parseInt(String(hex).replace('#','').slice(0,6),16);const m=v=>Math.round(f<0?v*(1+f):v+(255-v)*f);return`rgb(${m(n>>16&255)},${m(n>>8&255)},${m(n&255)})`}

function Scene(p){
  const defs=[],out=[];let n=0;
  const id=()=>p+'_'+(n++);
  const S={out,defs,
    add:s=>out.push(s),
    lg(stops,x1=0,y1=0,x2=0,y2=1,units){const i=id();defs.push(`<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${units?` gradientUnits="userSpaceOnUse"`:''}>${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);return`url(#${i})`},
    rg(stops,cx=.5,cy=.5,r=.5){const i=id();defs.push(`<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`);return`url(#${i})`},
    poly(a,fill,ex=''){out.push(`<polygon points="${pts(a)}" fill="${fill}" ${ex}/>`)},
    blur:`url(#${p}_blur)`,blur2:`url(#${p}_blur2)`,tex:`url(#${p}_tex)`,fine:`url(#${p}_fine)`,marble:`url(#${p}_marble)`,grain:`url(#${p}_grain)`,grime:`url(#${p}_grime)`,wood:`url(#${p}_wood)`
  };
  defs.push(`<filter id="${p}_blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="${p}_blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="${p}_tex"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="4" seed="${hashS(p)%97}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.15"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="${p}_fine"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="${p}_marble"><feTurbulence type="turbulence" baseFrequency="0.012 0.05" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.45  0 0 0 0 0.48  -4 0 0 0 1.1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="${p}_wood"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.35" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0 0.02  0 0 0 -2.2 1.3"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="${p}_grime"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="4" seed="${hashS(p)%53}"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.14  0 0 0 0 0.06  0 0 0 -2.4 1.25"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="${p}_grain"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="11"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.55"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter>`);
  return S;
}
/* the empty room: ceiling, two side walls, back wall and floor, each lit from above */
function room(S,m){
  S.poly([[0,0],[W,0],[BX1,BY0],[BX0,BY0]],S.lg([[0,shade(m.ceil,-0.25)],[1,m.ceil]]));
  S.poly([[0,0],[BX0,BY0],[BX0,BY1],[-80,H+80]],S.lg([[0,shade(m.side,-0.35)],[1,m.side]],0,0,1,0));
  S.poly([[W,0],[BX1,BY0],[BX1,BY1],[W+80,H+80]],S.lg([[0,shade(m.side,-0.35)],[1,m.side]],1,0,0,0));
  S.add(`<rect x="${BX0}" y="${BY0}" width="${BX1-BX0}" height="${BY1-BY0}" fill="${S.lg([[0,shade(m.back,0.08)],[1,shade(m.back,-0.18)]])}"/>`);
  S.poly([[BX0,BY1],[BX1,BY1],[W+80,H+80],[-80,H+80]],S.lg([[0,shade(m.floor,-0.2)],[1,m.floor]]));
  if(m.texWalls){S.add(`<g filter="${S.tex}" opacity="${m.texWalls}"><rect x="${BX0}" y="${BY0}" width="240" height="110"/><polygon points="${pts([[0,0],[BX0,BY0],[BX0,BY1],[-80,H+80]])}"/><polygon points="${pts([[W,0],[BX1,BY0],[BX1,BY1],[W+80,H+80]])}"/></g>`)}
  if(m.texFloor)S.add(`<polygon points="${pts([[BX0,BY1],[BX1,BY1],[W+80,H+80],[-80,H+80]])}" filter="${S.tex}" opacity="${m.texFloor}"/>`);
  // corners where the walls meet get a little ambient occlusion
  S.add(`<g stroke="#000" stroke-opacity=".35" stroke-width="2" fill="none" filter="${S.blur}"><path d="M${BX0},${BY0} L${BX0},${BY1} L${BX1},${BY1} L${BX1},${BY0}"/></g>`);
}
function floorGrid(S,nx,zs,col,w=0.8){let o='';for(let i=0;i<=nx;i++){const x=BX0+(BX1-BX0)*i/nx,a=P(x,BY1,0),b=P(x,BY1,2.3);o+=`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/>`}
  for(const z of zs){const a=P(-200,BY1,z),b=P(600,BY1,z);o+=`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/>`}
  S.add(`<g stroke="${col}" stroke-width="${w}">${o}</g>`)}
function wallGrid(S,dx,dy,col,w=0.7,off=0){let o='';for(let y=BY0+dy;y<BY1;y+=dy){o+=`<line x1="${BX0}" y1="${y}" x2="${BX1}" y2="${y}"/>`;const row=Math.round((y-BY0)/dy);for(let x=BX0+((row%2&&off)?dx/2:0)+dx;x<BX1;x+=dx)o+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+dy}"/>`}
  // side walls continue the rows
  for(let y=BY0+dy;y<BY1;y+=dy){const a=P(BX0,y,0),b=P(BX0,y,2),c=P(BX1,y,0),d=P(BX1,y,2);o+=`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/><line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(d[0])}" y2="${f1(d[1])}"/>`}
  for(let z=0.25;z<2;z+=0.25){const a=P(BX0,BY0,z),b=P(BX0,BY1,z),c=P(BX1,BY0,z),d=P(BX1,BY1,z);o+=`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/><line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(d[0])}" y2="${f1(d[1])}"/>`}
  S.add(`<g stroke="${col}" stroke-width="${w}">${o}</g>`)}
/* a box sitting in the room: front, top and the side that faces the middle, with a soft contact shadow */
function box(S,o){
  const{x0,x1,z0,z1}=o,y0=o.y0,y1=o.y1??BY1,c=o.col;
  if(o.shadow!==false&&y1>=BY1-0.5){const e=2;S.poly([P(x0-e,BY1,z0-0.02),P(x1+e,BY1,z0-0.02),P(x1+e+6,BY1,z1+0.08),P(x0-e-6,BY1,z1+0.08)],'#000',`opacity="${o.shOp??0.45}" filter="${S.blur}"`)}
  if(x1<VX-2)S.poly([P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0)],o.side||shade(c,-0.38));
  if(x0>VX+2)S.poly([P(x0,y0,z0),P(x0,y0,z1),P(x0,y1,z1),P(x0,y1,z0)],o.side||shade(c,-0.38));
  if(y0>VY)S.poly([P(x0,y0,z0),P(x1,y0,z0),P(x1,y0,z1),P(x0,y0,z1)],o.top||shade(c,0.22));
  else if(y1<VY)S.poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],shade(c,-0.5));
  const F=[P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)];
  S.poly(F,o.front||S.lg([[0,shade(c,0.05)],[1,shade(c,-0.25)]]));
  if(o.tex)S.add(`<polygon points="${pts(F)}" filter="${o.tex}" opacity="${o.texOp??0.5}"/>`);
  if(o.refl&&y1>=BY1-0.5){const h=F[2][1]-F[1][1];S.poly([F[3],F[2],[F[2][0],F[2][1]+h*0.6],[F[3][0],F[3][1]+h*0.6]],S.lg([[0,c,0.35],[1,c,0]]))}
  return F;
}
function legs(S,x0,x1,z0,z1,yTop,col,w=1.6){for(const[x,z]of[[x0+2,z1-0.02],[x1-2,z1-0.02],[x0+2,z0+0.02],[x1-2,z0+0.02]]){const a=P(x,yTop,z),b=P(x,BY1,z);S.add(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}" stroke-width="${w*(1+z*K)}" stroke-linecap="round"/>`)}}
/* light fixtures: glowing source, a cone of light, and a pool on the floor */
function lamp(S,x,z,o={}){
  const c=o.col||'#fff4d6',on=o.on!==false,a=P(x,BY0,z),f=P(x,BY1,z+0.25);
  if(o.type==='tube'){const l=P(x-18,BY0,z),r=P(x+18,BY0,z);S.add(`<rect x="${f1(l[0])}" y="${f1(l[1]-1)}" width="${f1(r[0]-l[0])}" height="${f1(3*(1+z*K))}" fill="${on?'#f4fff2':'#8a8f88'}"/>`)}
  else if(o.type==='pendant'){const t=P(x,BY0-30,z);S.add(`<line x1="${f1(a[0])}" y1="${f1(t[1]<0?0:a[1]-12)}" x2="${f1(a[0])}" y2="${f1(a[1]+10)}" stroke="#111" stroke-width="1"/><path d="M${f1(a[0]-8)},${f1(a[1]+20)} L${f1(a[0]+8)},${f1(a[1]+20)} L${f1(a[0]+4)},${f1(a[1]+10)} L${f1(a[0]-4)},${f1(a[1]+10)}Z" fill="#15171a"/>`);a[1]+=20}
  else S.add(`<ellipse cx="${f1(a[0])}" cy="${f1(a[1]+1)}" rx="${f1(7*(1+z*K))}" ry="2" fill="${on?'#fffdf2':'#777'}"/>`);
  if(!on)return;
  S.add(`<ellipse cx="${f1(a[0])}" cy="${f1(a[1]+2)}" rx="22" ry="9" fill="${c}" opacity=".55" filter="${S.blur2}"/>`);
  S.poly([[a[0]-5,a[1]],[a[0]+5,a[1]],[f[0]+38*(1+z*K),f[1]],[f[0]-38*(1+z*K),f[1]]],S.lg([[0,c,o.cone??0.16],[1,c,0]]),'style="mix-blend-mode:screen"');
  S.add(`<ellipse cx="${f1(f[0])}" cy="${f1(f[1])}" rx="${f1(44*(1+z*K))}" ry="${f1(9*(1+z*K))}" fill="${c}" opacity="${o.pool??0.22}" filter="${S.blur2}" style="mix-blend-mode:screen"/>`);
}
function ledStrip(S,col,y=BY0+3,glow=0.35){S.add(`<rect x="${BX0}" y="${y}" width="240" height="2" fill="${shade(col,0.5)}"/><rect x="${BX0}" y="${y-4}" width="240" height="22" fill="${col}" opacity="${glow}" filter="${S.blur2}"/>`);
  for(const s of[0,1]){const xb=s?BX1:BX0,a=P(xb,y,0),b=P(xb,y,1.6);S.add(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${shade(col,0.5)}" stroke-width="2"/>`)}}
function cylinder(S,cx,cz,r,yTop,yBot,o){
  const t=P(cx,yTop,cz),b=P(cx,yBot,cz),s=1+cz*K,rx=r*s,ryT=Math.max(2,rx*Math.min(0.45,Math.max(0.08,(t[1]-VY)/160))),ryB=Math.max(2,rx*Math.min(0.5,Math.max(0.08,(b[1]-VY)/160)));
  if(o.shadow!==false)S.add(`<ellipse cx="${f1(b[0]+4)}" cy="${f1(b[1]+2)}" rx="${f1(rx*1.1)}" ry="${f1(ryB*1.2)}" fill="#000" opacity=".45" filter="${S.blur}"/>`);
  S.add(`<path d="M${f1(t[0]-rx)},${f1(t[1])} L${f1(b[0]-rx)},${f1(b[1])} A${f1(rx)},${f1(ryB)} 0 0 0 ${f1(b[0]+rx)},${f1(b[1])} L${f1(t[0]+rx)},${f1(t[1])}Z" fill="${S.lg([[0,shade(o.col,-0.45)],[0.35,shade(o.col,0.35)],[0.55,shade(o.col,0.05)],[1,shade(o.col,-0.5)]],0,0,1,0)}"/>`);
  S.add(`<ellipse cx="${f1(t[0])}" cy="${f1(t[1])}" rx="${f1(rx)}" ry="${f1(ryT)}" fill="${o.rim||shade(o.col,0.3)}"/>`);
  if(o.fill)S.add(`<ellipse cx="${f1(t[0])}" cy="${f1(t[1]+1)}" rx="${f1(rx*0.88)}" ry="${f1(ryT*0.8)}" fill="${o.fill}"/>`);
  return{t,rx,ry:ryT};
}
function screen(S,x,y,w,h,inner){S.add(`<rect x="${x-1}" y="${y-1}" width="${w+2}" height="${h+2}" rx="1.5" fill="#050608"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b1018"/>${inner}<rect x="${x}" y="${y}" width="${w}" height="${h*0.45}" fill="#fff" opacity=".05"/><rect x="${x-8}" y="${y-6}" width="${w+16}" height="${h+12}" fill="#4cc3ff" opacity=".08" filter="${S.blur2}"/>`)}
function person(S,x,z,o){const s=1+z*K,b=P(x,BY1,z),h=46*s,c=o.col;const sk=o.skin||'#c98e5f';
  S.add(`<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(10*s)}" ry="${f1(2.5*s)}" fill="#000" opacity=".4" filter="${S.blur}"/>
  <rect x="${f1(b[0]-5*s)}" y="${f1(b[1]-h*0.42)}" width="${f1(4*s)}" height="${f1(h*0.42)}" fill="#22252a"/><rect x="${f1(b[0]+1*s)}" y="${f1(b[1]-h*0.42)}" width="${f1(4*s)}" height="${f1(h*0.42)}" fill="#1b1e22"/>
  <path d="M${f1(b[0]-8*s)},${f1(b[1]-h*0.4)} L${f1(b[0]-7*s)},${f1(b[1]-h*0.8)} Q${f1(b[0])},${f1(b[1]-h*0.86)} ${f1(b[0]+7*s)},${f1(b[1]-h*0.8)} L${f1(b[0]+8*s)},${f1(b[1]-h*0.4)}Z" fill="${S.lg([[0,'#ffffff'],[1,'#cfd3d8']],0,0,1,0)}"/>
  <rect x="${f1(b[0]-9.5*s)}" y="${f1(b[1]-h*0.78)}" width="${f1(3*s)}" height="${f1(h*0.3)}" rx="${f1(1.5*s)}" fill="#e9ecef"/><rect x="${f1(b[0]+6.5*s)}" y="${f1(b[1]-h*0.78)}" width="${f1(3*s)}" height="${f1(h*0.3)}" rx="${f1(1.5*s)}" fill="#dfe3e7"/>
  <rect x="${f1(b[0]-6*s)}" y="${f1(b[1]-h*0.52)}" width="${f1(12*s)}" height="${f1(1.6*s)}" fill="${c}"/>
  <circle cx="${f1(b[0])}" cy="${f1(b[1]-h*0.9)}" r="${f1(4.6*s)}" fill="${sk}"/><path d="M${f1(b[0]-5*s)},${f1(b[1]-h*0.95)} q${f1(5*s)},${f1(-14*s)} ${f1(10*s)},0Z" fill="#fff"/><rect x="${f1(b[0]-5*s)}" y="${f1(b[1]-h*0.97)}" width="${f1(10*s)}" height="${f1(2.4*s)}" fill="#f4f4f4"/>`)}


/* An athlete in team gear. pose: stand, sit (on something at height seatY), soak (only head and shoulders above the
   water line at waterY), towel (sauna: bare shoulders, towel round the waist). */
function athlete(S,x,z,o){const s=1+z*K,b=P(x,BY1,z),c=o.col,sk=o.skin||'#a0683f',hair=o.hair||'#1a120c',u=s*1.05;
  const top=b[1]-50*u,shirt=o.pose==='towel'||o.pose==='soak'?sk:c,dark=shade(shirt,-0.3);let g='';
  const head=(hx,hy)=>`<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(4.4*u)}" ry="${f1(5*u)}" fill="${sk}"/><path d="M${f1(hx-4.6*u)},${f1(hy-0.8*u)} q${f1(4.6*u)},${f1(-7.5*u)} ${f1(9.2*u)},0 q${f1(-1*u)},${f1(-2.4*u)} ${f1(-4.6*u)},${f1(-2.8*u)}z" fill="${hair}"/><ellipse cx="${f1(hx-1.6*u)}" cy="${f1(hy+0.3*u)}" rx="${f1(0.5*u)}" ry="${f1(0.7*u)}" fill="#1d1712"/><ellipse cx="${f1(hx+1.6*u)}" cy="${f1(hy+0.3*u)}" rx="${f1(0.5*u)}" ry="${f1(0.7*u)}" fill="#1d1712"/><path d="M${f1(hx-1.4*u)},${f1(hy+2.4*u)} q${f1(1.4*u)},${f1(1*u)} ${f1(2.8*u)},0" stroke="#5a2a1a" stroke-width="${f1(0.5*u)}" fill="none"/>`;
  const torso=(tx,ty,h)=>`<path d="M${f1(tx-8*u)},${f1(ty+2*u)} q0,${f1(-3*u)} ${f1(4*u)},${f1(-3.4*u)} l${f1(8*u)},0 q${f1(4*u)},${f1(0.4*u)} ${f1(4*u)},${f1(3.4*u)} l${f1(-1*u)},${f1(h)} l${f1(-14*u)},0z" fill="${S.lg([[0,shade(shirt,0.12)],[1,dark]],0,0,1,0)}"/>`+(shirt===c?`<text x="${f1(tx)}" y="${f1(ty+h*0.55)}" font-size="${f1(7*u)}" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">${o.num||''}</text>`:'');
  const shadow=`<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(11*s)}" ry="${f1(2.6*s)}" fill="#000" opacity=".4" filter="${S.blur}"/>`;
  if(o.pose==='soak'){const wy=o.waterY;g+=`<rect x="${f1(x-9*u)}" y="${f1(wy-7*u)}" width="${f1(18*u)}" height="${f1(9*u)}" rx="${f1(4*u)}" fill="${sk}"/><path d="M${f1(x-9*u)},${f1(wy-2*u)} l${f1(-6*u)},${f1(-3*u)}" stroke="${sk}" stroke-width="${f1(3*u)}" stroke-linecap="round"/><path d="M${f1(x+9*u)},${f1(wy-2*u)} l${f1(6*u)},${f1(-3*u)}" stroke="${sk}" stroke-width="${f1(3*u)}" stroke-linecap="round"/>`+head(x,wy-13*u)+`<ellipse cx="${f1(x)}" cy="${f1(wy+1)}" rx="${f1(14*u)}" ry="${f1(2.2*u)}" fill="#fff" opacity=".35"/>`;S.add(g);return}
  if(o.pose==='sit'||o.pose==='towel'){const sy=o.seatY;g+=shadow+`<path d="M${f1(x-5*u)},${f1(sy)} l${f1(-1*u)},${f1(b[1]-sy-1)} M${f1(x+5*u)},${f1(sy)} l${f1(1*u)},${f1(b[1]-sy-1)}" stroke="${o.pose==='towel'?sk:'#e9e7e1'}" stroke-width="${f1(4.4*u)}" stroke-linecap="round"/><rect x="${f1(x-8*u)}" y="${f1(sy-4*u)}" width="${f1(16*u)}" height="${f1(6*u)}" rx="${f1(2*u)}" fill="${o.pose==='towel'?'#f4f1ea':'#e9e7e1'}"/>`
      +`<ellipse cx="${f1(x-7*u)}" cy="${f1(b[1]-1)}" rx="${f1(2.6*u)}" ry="${f1(1.2*u)}" fill="#111"/><ellipse cx="${f1(x+7*u)}" cy="${f1(b[1]-1)}" rx="${f1(2.6*u)}" ry="${f1(1.2*u)}" fill="#111"/>`
      +torso(x,sy-24*u,20*u)+`<path d="M${f1(x-8*u)},${f1(sy-20*u)} q${f1(-3*u)},${f1(9*u)} ${f1(1*u)},${f1(16*u)} M${f1(x+8*u)},${f1(sy-20*u)} q${f1(3*u)},${f1(9*u)} ${f1(-1*u)},${f1(16*u)}" stroke="${sk}" stroke-width="${f1(3.2*u)}" fill="none" stroke-linecap="round"/>`+head(x,sy-30*u);S.add(g);return}
  g+=shadow+`<path d="M${f1(x-3.5*u)},${f1(b[1]-22*u)} l${f1(-0.6*u)},${f1(21*u)} M${f1(x+3.5*u)},${f1(b[1]-22*u)} l${f1(0.6*u)},${f1(21*u)}" stroke="#e9e7e1" stroke-width="${f1(4.6*u)}" stroke-linecap="round"/><path d="M${f1(x-3.6*u)},${f1(b[1]-8*u)} l0,${f1(6*u)} M${f1(x+3.6*u)},${f1(b[1]-8*u)} l0,${f1(6*u)}" stroke="${c}" stroke-width="${f1(4*u)}"/>`
    +`<ellipse cx="${f1(x-4*u)}" cy="${f1(b[1]-1)}" rx="${f1(2.8*u)}" ry="${f1(1.3*u)}" fill="#111"/><ellipse cx="${f1(x+4*u)}" cy="${f1(b[1]-1)}" rx="${f1(2.8*u)}" ry="${f1(1.3*u)}" fill="#111"/>`
    +torso(x,top+8*u,21*u)+`<path d="M${f1(x-8*u)},${f1(top+11*u)} q${f1(-3*u)},${f1(8*u)} ${f1(-1*u)},${f1(17*u)} M${f1(x+8*u)},${f1(top+11*u)} q${f1(3*u)},${f1(8*u)} ${f1(o.reach?6*u:1*u)},${f1(o.reach?6*u:17*u)}" stroke="${sk}" stroke-width="${f1(3.2*u)}" fill="none" stroke-linecap="round"/>`+head(x,top+1*u);
  S.add(g)}
/* A team banner hung on the left wall, drawn in the wall's perspective. */
function wallBanner(S,c,abbr,z0=0.4,z1=0.95,y0=BY0+14,y1=BY0+62){
  const a=P(BX0,y0,z0),b=P(BX0,y0,z1),d=P(BX0,y1,z0),e=P(BX0,y1,z1);
  S.poly([a,b,e,d],S.lg([[0,shade(c,0.15)],[1,shade(c,-0.35)]]),'stroke="#000" stroke-opacity=".35" stroke-width="1"');
  S.poly([[a[0],a[1]+(d[1]-a[1])*0.78],[b[0],b[1]+(e[1]-b[1])*0.78],[b[0],b[1]+(e[1]-b[1])*0.84],[a[0],a[1]+(d[1]-a[1])*0.84]],'#fff','opacity=".85"');
  // text: an affine map from a 100x40 box onto the banner face
  const m=[(a[0]-b[0])/100,(a[1]-b[1])/100,(e[0]-b[0])/40,(e[1]-b[1])/40,b[0],b[1]].map(f1).join(' ');
  S.add(`<g transform="matrix(${m})"><text x="50" y="22" font-size="${abbr.length>3?17:21}" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif" letter-spacing="1">${abbr}</text></g>`);
  S.add(`<ellipse cx="${f1((a[0]+e[0])/2)}" cy="${f1((a[1]+e[1])/2)}" rx="30" ry="34" fill="${c}" opacity=".12" filter="${S.blur2}"/>`)}
/* A door on the right wall: a glass one with a team stripe in new rooms, a dented steel one in old rooms. */
function sideDoor(S,isNew,c,z0=0.55,z1=1.0){
  const t0=P(BX1,BY0+28,z0),t1=P(BX1,BY0+28,z1),b0=P(BX1,BY1,z0),b1=P(BX1,BY1,z1);
  S.poly([t0,t1,b1,b0],isNew?S.lg([[0,'#9fb4c4',0.55],[1,'#2b3846',0.75]]):S.lg([[0,'#8b8f8c'],[1,'#5d615e']]),'stroke="#111" stroke-opacity=".6" stroke-width="1.5"');
  if(isNew){S.poly([[t0[0],t0[1]+(b0[1]-t0[1])*0.45],[t1[0],t1[1]+(b1[1]-t1[1])*0.45],[t1[0],t1[1]+(b1[1]-t1[1])*0.5],[t0[0],t0[1]+(b0[1]-t0[1])*0.5]],c);
    S.add(`<line x1="${f1(t0[0]+(t1[0]-t0[0])*0.2)}" y1="${f1(t0[1]+(b0[1]-t0[1])*0.1)}" x2="${f1(t0[0]+(t1[0]-t0[0])*0.35)}" y2="${f1(t0[1]+(b0[1]-t0[1])*0.4)}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`)}
  else{const w=P(BX1,BY0+38,z0+(z1-z0)*0.25),w2=P(BX1,BY0+52,z0+(z1-z0)*0.7);S.poly([w,[w2[0],w[1]+(w2[0]-w[0])*0.55],w2,[w[0],w2[1]-(w2[0]-w[0])*0.55]],'#2b3134','opacity=".8"');
    const h=P(BX1,BY0+72,z0+(z1-z0)*0.15);S.add(`<rect x="${f1(h[0]-2)}" y="${f1(h[1])}" width="6" height="3" fill="#c9c9c2"/>`)}}
/* Old rooms: exposed pipes running along the ceiling line, with a drip. */
function pipes(S,rust=0.5){const a=P(BX0,BY0+6,0),b=P(BX1,BY0+6,0),c=P(BX0,BY0+6,0),d=P(BX0,BY0+6,1.8);
  S.add(`<g stroke-linecap="round"><line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#6d6f6a" stroke-width="4"/><line x1="${f1(a[0])}" y1="${f1(a[1]-1)}" x2="${f1(b[0])}" y2="${f1(b[1]-1)}" stroke="#a5a7a0" stroke-width="1"/>
  <line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(d[0])}" y2="${f1(d[1])}" stroke="#6d6f6a" stroke-width="5"/>${[120,200,280].map(x=>{const p=P(x,BY0+6,0);return`<rect x="${f1(p[0]-2.5)}" y="${f1(p[1]-3)}" width="5" height="6" fill="#55574f"/>`}).join('')}
  <path d="M${f1(a[0]+60)},${f1(a[1]+2)} q2,12 0,26" stroke="#7a4b20" stroke-width="3" opacity="${rust}" fill="none"/></g>`)}

const MAT={
  cinder:{ceil:'#d9d3c0',side:'#b3a988',back:'#c9bf9f',floor:'#8a8170',texWalls:0.22,texFloor:0.3},
  mint:{ceil:'#d8ddd6',side:'#93aba3',back:'#a9c0b8',floor:'#76837d',texWalls:0.15,texFloor:0.3},
  pine:{ceil:'#7a5a3a',side:'#6d4f32',back:'#86643f',floor:'#4f3a26',texWalls:0.15,texFloor:0.25},
  slate:{ceil:'#111418',side:'#262b31',back:'#30363e',floor:'#4b525b',texWalls:0.25,texFloor:0.35},
  studio:{ceil:'#0f1216',side:'#1c2127',back:'#252c35',floor:'#59626d',texWalls:0.15,texFloor:0.3},
  cedar:{ceil:'#5a3b20',side:'#8a5a30',back:'#a46d3b',floor:'#3a2817',texWalls:0.1,texFloor:0.2},
  stone:{ceil:'#16191c',side:'#5b5f63',back:'#6c7176',floor:'#3a3e43',texWalls:0.35,texFloor:0.3}
};

const ROOMS={
  training(S,n,c){
    if(!n){room(S,MAT.cinder);wallGrid(S,24,11,'#a89d80',0.8,1);floorGrid(S,8,[0.25,0.55,0.95,1.5],'#6f6756');
      S.add(`<g fill="#c4baa2">${[0,1,2,3].map(i=>{const a=P(BX0+i*60,BY0,0),b=P(BX0+i*60,BY0,1.5);return`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#bdb39b"/>`}).join('')}</g>`);
      lamp(S,140,0.5,{type:'tube',col:'#eefbe9'});lamp(S,260,0.5,{type:'tube',col:'#eefbe9',on:false});
      box(S,{x0:110,x1:180,z0:0.35,z1:0.75,y0:122,y1:126,col:'#6d5c48',shadow:false});legs(S,110,180,0.35,0.75,126,'#5b5b5b');
      box(S,{x0:110,x1:180,z0:0.35,z1:0.75,y0:120,y1:122.5,col:'#8a7458',shadow:false});
      box(S,{x0:240,x1:300,z0:0.1,z1:0.3,y0:80,col:'#7c7c76'});for(let k=0;k<4;k++){const a=P(244,88+k*12,0.3),b=P(296,88+k*12,0.3);S.add(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#4d4d49" stroke-width="3"/>`)}
      cylinder(S,230,1.15,6,133,140,{col:'#3d3d3d',shadow:true});cylinder(S,268,1.15,6,133,140,{col:'#3d3d3d'});
      const fa=P(100,96,0.05);S.add(`<circle cx="${f1(fa[0])}" cy="${f1(fa[1])}" r="11" fill="#d6d0bd" stroke="#8d8672" stroke-width="2"/><g stroke="#8d8672">${[0,1,2,3,4].map(i=>`<line x1="${f1(fa[0])}" y1="${f1(fa[1])}" x2="${f1(fa[0]+Math.cos(i*1.26)*10)}" y2="${f1(fa[1]+Math.sin(i*1.26)*10)}"/>`).join('')}</g>`);
      const cal=P(290,50,0);S.add(`<rect x="${f1(cal[0])}" y="${f1(cal[1])}" width="18" height="24" fill="#f2eee2"/><rect x="${f1(cal[0])}" y="${f1(cal[1])}" width="18" height="6" fill="#b33"/><text x="${f1(cal[0]+9)}" y="${f1(cal[1]+18)}" font-size="6" text-anchor="middle" fill="#555" font-family="sans-serif">1998</text>`);
      return}
    room(S,MAT.studio);
    for(let x=BX0+6;x<BX1;x+=8)S.add(`<rect x="${x}" y="${BY0+16}" width="4" height="${BY1-BY0-30}" fill="#2f3842" opacity=".8"/>`);
    ledStrip(S,c);lamp(S,130,0.6,{col:'#f3f7ff'});lamp(S,270,0.6,{col:'#f3f7ff'});
    screen(S,96,48,58,34,`<polyline points="100,74 110,66 120,70 130,58 140,62 150,54" fill="none" stroke="#3ee08f" stroke-width="1.6"/><text x="100" y="56" font-size="5" fill="#9ab" font-family="sans-serif">RECOVERY 94%</text>`);
    screen(S,246,48,58,34,`<rect x="252" y="62" width="9" height="16" fill="${c}"/><rect x="265" y="56" width="9" height="22" fill="${c}" opacity=".7"/><rect x="278" y="66" width="9" height="12" fill="${c}" opacity=".85"/><rect x="291" y="60" width="9" height="18" fill="${c}" opacity=".6"/>`);
    // rehab pool sunk into the floor
    const p0=P(150,BY1,0.55),p1=P(250,BY1,0.55),p2=P(262,BY1,1.05),p3=P(138,BY1,1.05);
    S.poly([p0,p1,p2,p3],'#0e3b4c');S.poly([[p0[0]+2,p0[1]+3],[p1[0]-2,p1[1]+3],[p2[0]-3,p2[1]-1],[p3[0]+3,p3[1]-1]],S.lg([[0,'#0b7fa3'],[1,'#29c4e8']]));
    S.add(`<polygon points="${pts([[p0[0]+2,p0[1]+3],[p1[0]-2,p1[1]+3],[p2[0]-3,p2[1]-1],[p3[0]+3,p3[1]-1]])}" filter="${S.marble}" opacity=".35"/><polygon points="${pts([p0,p1,p2,p3])}" fill="none" stroke="#dfe6ea" stroke-width="2.5"/>`);
    for(const[x0,x1]of[[92,140],[262,310]]){box(S,{x0,x1,z0:0.5,z1:0.8,y0:118,y1:121,col:'#cfd5db',shadow:false,refl:false});legs(S,x0,x1,0.5,0.8,121,'#b9c0c8',1.2);box(S,{x0:x0+1,x1:x1-1,z0:0.52,z1:0.78,y0:114,y1:118,col:c,shadow:false});
      const sh=P(x0,BY1,0.5);S.add(`<ellipse cx="${f1(sh[0]+(x1-x0)*0.7)}" cy="${f1(sh[1]+12)}" rx="40" ry="5" fill="#000" opacity=".35" filter="${S.blur}"/>`)}
    // a squat rack with plates
    const r0=P(168,62,0.05),r1=P(232,62,0.05),rb=P(168,BY1,0.05);S.add(`<rect x="${f1(r0[0])}" y="${f1(r0[1])}" width="3" height="${f1(rb[1]-r0[1])}" fill="#7c8590"/><rect x="${f1(r1[0]-3)}" y="${f1(r0[1])}" width="3" height="${f1(rb[1]-r0[1])}" fill="#7c8590"/><rect x="${f1(r0[0]-10)}" y="${f1(r0[1]+18)}" width="${f1(r1[0]-r0[0]+20)}" height="2" fill="#d5dbe1"/><rect x="${f1(r0[0]-8)}" y="${f1(r0[1]+11)}" width="5" height="16" rx="1" fill="#111"/><rect x="${f1(r1[0]+3)}" y="${f1(r0[1]+11)}" width="5" height="16" rx="1" fill="#111"/>`);
    S.add(`<polygon points="${pts([[BX0,BY1],[BX1,BY1],[W+80,H+80],[-80,H+80]])}" fill="${S.lg([[0,'#fff',0.0],[0.4,'#fff',0.06],[1,'#fff',0]])}"/>`);
  },
  food(S,n,c){
    if(!n){room(S,MAT.cinder);wallGrid(S,24,11,'#a89d80',0.8,1);floorGrid(S,10,[0.2,0.45,0.8,1.3],'#706858');
      for(let i=0;i<5;i++){const a=P(BX0,BY0,i*0.4),b=P(BX1,BY0,i*0.4);S.add(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#bfb69e"/>`)}
      lamp(S,200,0.4,{type:'tube',col:'#eefbe9'});
      box(S,{x0:96,x1:270,z0:0.05,z1:0.32,y0:106,col:'#9d927a'});box(S,{x0:94,x1:272,z0:0.04,z1:0.34,y0:103,y1:106,col:'#b9ae96',shadow:false});
      for(let i=0;i<4;i++){const x=104+i*42,t=P(x,103,0.12),u=P(x+34,103,0.24);S.add(`<rect x="${f1(t[0])}" y="${f1(t[1]-1)}" width="${f1(u[0]-t[0])}" height="${f1((u[1]-t[1])+2)}" fill="#8f9294"/><rect x="${f1(t[0]+2)}" y="${f1(t[1])}" width="${f1(u[0]-t[0]-4)}" height="${f1(u[1]-t[1])}" fill="${['#c9a85e','#a89470','#b9a062','#8f8a66'][i]}"/>`)}
      box(S,{x0:286,x1:316,z0:0.02,z1:0.2,y0:60,col:'#d9d6cc'});const vm=P(289,64,0.2);S.add(`<rect x="${f1(vm[0])}" y="${f1(vm[1])}" width="24" height="30" fill="#2a2f35"/><text x="${f1(vm[0]+12)}" y="${f1(vm[1]-1)}" font-size="5" text-anchor="middle" fill="#b33" font-family="sans-serif">SNACKS</text>`);
      box(S,{x0:120,x1:250,z0:0.9,z1:1.2,y0:128,y1:131,col:'#7a6a50',shadow:false});legs(S,120,250,0.9,1.2,131,'#555');
      return}
    room(S,MAT.slate);ledStrip(S,'#ffd8a0',BY0+3,0.25);
    // marble backsplash and stainless counters
    S.add(`<rect x="${BX0}" y="72" width="240" height="38" fill="#e8e6e1"/><rect x="${BX0}" y="72" width="240" height="38" filter="${S.marble}" opacity=".7"/>`);
    box(S,{x0:BX0,x1:BX1,z0:0,z1:0.18,y0:110,col:'#aab2ba',front:S.lg([[0,'#d2d8de'],[0.5,'#9aa3ab'],[1,'#6f7780']],0,0,0,1),shadow:false});
    // island with marble top and food pans
    box(S,{x0:110,x1:290,z0:0.6,z1:0.95,y0:118,col:'#2c2f33',refl:true});box(S,{x0:106,x1:294,z0:0.58,z1:0.97,y0:115,y1:118,col:'#f1efea',shadow:false});
    S.add(`<polygon points="${pts([P(106,115,0.58),P(294,115,0.58),P(294,115,0.97),P(106,115,0.97)])}" filter="${S.marble}" opacity=".8"/>`);
    const foods=[['#3c9a45','#e04a3a'],['#d9894a','#f6c36a'],['#f4f0e4','#e6d7a8'],['#8a3b2a','#b5523a'],['#e9b44c','#7cb342']];
    foods.forEach((fd,i)=>{const x=118+i*35,a=P(x,115,0.68),b=P(x+28,115,0.86);S.add(`<rect x="${f1(a[0])}" y="${f1(a[1]-1)}" width="${f1(b[0]-a[0])}" height="${f1(b[1]-a[1]+2)}" rx="1" fill="#b9c0c6"/><rect x="${f1(a[0]+2)}" y="${f1(a[1])}" width="${f1(b[0]-a[0]-4)}" height="${f1(b[1]-a[1])}" fill="${fd[0]}"/>`);
      const r=rng(i+3);for(let k=0;k<7;k++)S.add(`<circle cx="${f1(a[0]+4+r()*(b[0]-a[0]-8))}" cy="${f1(a[1]+1+r()*(b[1]-a[1]-2))}" r="${f1(1+r()*1.6)}" fill="${fd[1]}"/>`)});
    person(S,200,0.35,{col:c});
    lamp(S,150,0.75,{type:'pendant',col:'#ffd59a',pool:0.3});lamp(S,250,0.75,{type:'pendant',col:'#ffd59a',pool:0.3});
    for(const x of[130,200,270]){const s=P(x,BY1,1.25);S.add(`<ellipse cx="${f1(s[0])}" cy="${f1(s[1]-20)}" rx="10" ry="3.5" fill="${c}"/><rect x="${f1(s[0]-1.5)}" y="${f1(s[1]-20)}" width="3" height="20" fill="#9aa"/><ellipse cx="${f1(s[0])}" cy="${f1(s[1])}" rx="9" ry="2.5" fill="#000" opacity=".4" filter="${S.blur}"/>`)}
  },
  locker(S,n,c){
    if(!n){room(S,MAT.mint);floorGrid(S,6,[0.3,0.8,1.4],'#69756f',0.6);lamp(S,200,0.5,{type:'tube',col:'#eefbe9'});
      for(let i=0;i<8;i++){const x=BX0+4+i*29.5;box(S,{x0:x,x1:x+27,z0:0,z1:0.06,y0:40,col:'#7e898e',shadow:false});const a=P(x+3,46,0.06);for(let k=0;k<4;k++)S.add(`<rect x="${f1(a[0])}" y="${f1(a[1]+k*3)}" width="20" height="1.2" fill="#56605f"/>`);const h=P(x+22,80,0.06);S.add(`<rect x="${f1(h[0])}" y="${f1(h[1])}" width="2" height="6" fill="#333"/>`);if(i===3)S.add(`<path d="M${f1(a[0]+4)},${f1(a[1]+30)} q6,6 14,1" stroke="#444" fill="none" stroke-width="1.5"/>`)}
      box(S,{x0:110,x1:290,z0:0.7,z1:0.82,y0:126,y1:129,col:'#8a7556',shadow:false});legs(S,110,290,0.7,0.82,129,'#555');
      const d=P(200,BY1,1.3);S.add(`<ellipse cx="${f1(d[0])}" cy="${f1(d[1])}" rx="9" ry="3" fill="#444"/><ellipse cx="${f1(d[0])}" cy="${f1(d[1])}" rx="6" ry="2" fill="#222"/>`);
      return}
    room(S,MAT.studio);
    // carpet with a centre logo
    const cp=[P(BX0+10,BY1,0.15),P(BX1-10,BY1,0.15),P(BX1+30,BY1,1.6),P(BX0-30,BY1,1.6)];S.poly(cp,shade(c,-0.78));S.add(`<polygon points="${pts(cp)}" filter="${S.fine}" opacity=".35"/>`);
    const lc=P(200,BY1,0.85);S.add(`<ellipse cx="${f1(lc[0])}" cy="${f1(lc[1])}" rx="46" ry="9" fill="none" stroke="${shade(c,-0.2)}" stroke-width="3"/><ellipse cx="${f1(lc[0])}" cy="${f1(lc[1])}" rx="20" ry="4" fill="${shade(c,-0.3)}"/>`);
    ledStrip(S,c);
    for(let i=0;i<6;i++){const x=BX0+6+i*38.5;box(S,{x0:x,x1:x+35,z0:0,z1:0.1,y0:36,col:'#7a4f2b',front:S.lg([[0,'#8c5c33'],[1,'#5e3c1f']]),shadow:false,tex:S.wood,texOp:0.6});
      const a=P(x+3,40,0.1),b=P(x+32,BY1-6,0.1);S.add(`<rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(b[0]-a[0])}" height="${f1(b[1]-a[1])}" fill="#151a20"/><rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(b[0]-a[0])}" height="3" fill="${c}" opacity=".9"/>`);
      const w=b[0]-a[0],cx=a[0]+w/2,ty=a[1]+22;S.add(`<path d="M${f1(cx-w*0.38)},${f1(ty)} L${f1(cx+w*0.38)},${f1(ty)} L${f1(cx+w*0.46)},${f1(ty+10)} L${f1(cx+w*0.3)},${f1(ty+10)} L${f1(cx+w*0.3)},${f1(ty+40)} L${f1(cx-w*0.3)},${f1(ty+40)} L${f1(cx-w*0.3)},${f1(ty+10)} L${f1(cx-w*0.46)},${f1(ty+10)}Z" fill="${S.lg([[0,shade(c,0.15)],[1,shade(c,-0.25)]])}"/><text x="${f1(cx)}" y="${f1(ty+28)}" font-size="11" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">${[12,7,88,3,54,21][i]}</text>
        <path d="M${f1(cx-9)},${f1(a[1]+14)} a9,8 0 0 1 18,0 l0,2 l-18,0z" fill="${S.lg([[0,shade(c,0.4)],[1,shade(c,-0.3)]])}"/><rect x="${f1(a[0]+3)}" y="${f1(b[1]-8)}" width="${f1(w-6)}" height="6" rx="1.5" fill="#0c0f13"/>`)}
    box(S,{x0:130,x1:270,z0:1.0,z1:1.1,y0:131,y1:135,col:'#1c2026',shadow:true});box(S,{x0:130,x1:270,z0:1.0,z1:1.1,y0:128,y1:131,col:'#2b3038',shadow:false});const bt=P(130,131,1.1),bt2=P(270,131,1.1);S.add(`<rect x="${f1(bt[0])}" y="${f1(bt[1]-1)}" width="${f1(bt2[0]-bt[0])}" height="1.5" fill="${c}"/>`);
    lamp(S,150,0.6,{col:'#f6f8ff',pool:0.15});lamp(S,250,0.6,{col:'#f6f8ff',pool:0.15});
  },
  plunge(S,n,c){
    if(!n){room(S,MAT.mint);wallGrid(S,10,10,'#86a097',0.6);floorGrid(S,14,[0.15,0.35,0.6,0.9,1.3,1.8],'#5f6b66',0.5);lamp(S,200,0.5,{type:'tube',col:'#eefbe9'});
      // a stock tank full of bagged ice
      const t=cylinder(S,200,0.75,46,124,BY1,{col:'#8e9699',rim:'#b3babd',fill:'#7aa2ad'});
      for(const[dx,dy]of[[-20,0],[4,2],[22,-1]])S.add(`<rect x="${f1(t.t[0]+dx-7)}" y="${f1(t.t[1]+dy-5)}" width="14" height="9" rx="2" fill="#eef7fb" opacity=".85" stroke="#9fb7c0"/><text x="${f1(t.t[0]+dx)}" y="${f1(t.t[1]+dy+1)}" font-size="4" text-anchor="middle" fill="#2a6da8" font-family="sans-serif">ICE</text>`);
      const hz=P(286,96,0.02);S.add(`<path d="M${f1(hz[0])},${f1(hz[1])} q-10,30 -40,44" stroke="#2d6b3d" stroke-width="3" fill="none"/>`);
      return}
    room(S,MAT.stone);wallGrid(S,30,15,'#4d5257',0.8);floorGrid(S,8,[0.3,0.75,1.4],'#2b2f33',0.8);
    ledStrip(S,'#5ec8ef',BY0+3,0.45);
    for(const x of[140,260]){const t=cylinder(S,x,0.7,34,112,BY1,{col:'#c3ccd4',rim:'#e6edf2',fill:S.rg([[0,'#bff3ff'],[0.6,'#4fc3ec'],[1,'#1e8fbf']])});
      for(const[dx,dy,sz]of[[-12,-1,5],[6,1,6],[16,-2,4],[-2,2,4]])S.add(`<rect x="${f1(t.t[0]+dx)}" y="${f1(t.t[1]+dy)}" width="${sz}" height="${sz*0.7}" fill="#f2fdff" opacity=".9" transform="rotate(${dx*3} ${f1(t.t[0]+dx)} ${f1(t.t[1]+dy)})"/>`);
      S.add(`<ellipse cx="${f1(t.t[0])}" cy="${f1(t.t[1]-12)}" rx="${f1(t.rx*0.8)}" ry="12" fill="#eaf9ff" opacity=".28" filter="${S.blur2}"/>`)}
    screen(S,176,44,48,20,`<text x="200" y="58" font-size="11" font-weight="900" text-anchor="middle" fill="#5ec8ef" font-family="sans-serif">39&#176;F</text>`);
    lamp(S,200,0.5,{col:'#dff6ff',pool:0.2});
  },
  hottub(S,n,c){
    if(!n){room(S,MAT.cinder);wallGrid(S,24,11,'#a89d80',0.8,1);floorGrid(S,12,[0.2,0.5,0.9,1.4],'#6f6756',0.6);lamp(S,200,0.5,{type:'tube',col:'#eefbe9'});
      const t=cylinder(S,200,0.8,40,126,BY1,{col:'#d8d1bd',rim:'#ece6d4',fill:'#86b8ad'});S.add(`<ellipse cx="${f1(t.t[0]-8)}" cy="${f1(t.t[1])}" rx="${f1(t.rx*0.4)}" ry="2" fill="#a6cfc5"/>`);
      return}
    room(S,MAT.slate);wallGrid(S,40,22,'#3c434b',0.8,1);
    const r0=P(110,BY1,0.45),r1=P(290,BY1,0.45),r2=P(306,BY1,1.05),r3=P(94,BY1,1.05);
    S.poly([P(110,BY1-8,0.45),P(290,BY1-8,0.45),P(306,BY1-8,1.05),P(94,BY1-8,1.05)],'#3a2c22');
    S.poly([r3,r2,P(306,BY1-8,1.05),P(94,BY1-8,1.05)],S.lg([[0,'#5a4636'],[1,'#2e231b']]));
    const wa=[P(114,BY1-8,0.5),P(286,BY1-8,0.5),P(300,BY1-8,1.0),P(100,BY1-8,1.0)];S.poly(wa,S.lg([[0,'#7b3dd6'],[0.6,'#2aa3d8'],[1,'#58d0ff']]));
    S.add(`<polygon points="${pts(wa)}" filter="${S.marble}" opacity=".35"/>`);
    const r=rng(7);for(let i=0;i<40;i++){const p=P(118+r()*164,BY1-8,0.52+r()*0.45);S.add(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.6+r()*1.8)}" fill="#fff" opacity="${f1(0.4+r()*0.5)}"/>`)}
    S.add(`<ellipse cx="200" cy="112" rx="110" ry="26" fill="#fff" opacity=".18" filter="${S.blur2}"/>`);
    ledStrip(S,'#b86bff',BY0+3,0.4);lamp(S,200,0.4,{col:'#e9dcff',pool:0.12});
    for(const x of[96,304]){const b=P(x,BY1,0.2);S.add(`<rect x="${f1(b[0]-7)}" y="${f1(b[1]-16)}" width="14" height="16" fill="#2a2a2a"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1]-22)}" rx="14" ry="12" fill="#2f7d3b"/><ellipse cx="${f1(b[0]-4)}" cy="${f1(b[1]-26)}" rx="7" ry="6" fill="#3f9a4c"/>`)}
  },
  sauna(S,n,c){
    const planks=(col,step,op)=>{let o='';for(let y=BY0+step;y<BY1;y+=step)o+=`<line x1="${BX0}" y1="${y}" x2="${BX1}" y2="${y}"/>`;for(let z=0;z<2;z+=0.12){const a=P(BX0,BY0,z),b=P(BX0,BY1,z),cc=P(BX1,BY0,z),d=P(BX1,BY1,z);o+=`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/><line x1="${f1(cc[0])}" y1="${f1(cc[1])}" x2="${f1(d[0])}" y2="${f1(d[1])}"/>`}S.add(`<g stroke="${col}" stroke-width=".9" opacity="${op}">${o}</g>`)};
    if(!n){room(S,MAT.pine);S.add(`<rect x="${BX0}" y="${BY0}" width="240" height="110" filter="${S.wood}" opacity=".55"/>`);planks('#4d3720',7,0.8);lamp(S,200,0.3,{col:'#ffd58a'});
      box(S,{x0:BX0,x1:BX1,z0:0,z1:0.3,y0:108,col:'#7b5a36',tex:S.wood});
      const h=P(270,86,0.35);S.add(`<rect x="${f1(h[0])}" y="${f1(h[1])}" width="28" height="34" fill="#4a4a4a"/><rect x="${f1(h[0]+2)}" y="${f1(h[1]-6)}" width="24" height="6" fill="#333"/><circle cx="${f1(h[0]+8)}" cy="${f1(h[1]-6)}" r="3.5" fill="#6d6d6d"/><circle cx="${f1(h[0]+16)}" cy="${f1(h[1]-7)}" r="4" fill="#5e5e5e"/>`);
      const tw=P(130,108,0.3);S.add(`<path d="M${f1(tw[0])},${f1(tw[1])} l26,0 l-2,12 l-22,0z" fill="#e8e3d6"/>`);
      return}
    room(S,MAT.cedar);S.add(`<rect x="${BX0}" y="${BY0}" width="240" height="110" filter="${S.wood}" opacity=".5"/>`);planks('#6e4421',6,0.7);
    box(S,{x0:BX0,x1:BX1,z0:0,z1:0.28,y0:92,col:'#c98a4e',tex:S.wood,texOp:0.4});S.add(`<rect x="${BX0}" y="${f1(P(0,92,0.28)[1])}" width="240" height="2" fill="#ffb85c" opacity=".9" transform="translate(${f1(BX0-P(BX0,92,0.28)[0])} 0)"/>`);
    box(S,{x0:BX0-20,x1:BX1+20,z0:0.3,z1:0.62,y0:118,col:'#d6995d',tex:S.wood,texOp:0.4});
    const gl=P(BX0-20,118,0.62),gr=P(BX1+20,118,0.62);S.add(`<rect x="${f1(gl[0])}" y="${f1(gl[1]+2)}" width="${f1(gr[0]-gl[0])}" height="4" fill="#ffb85c" opacity=".9"/><rect x="${f1(gl[0])}" y="${f1(gl[1])}" width="${f1(gr[0]-gl[0])}" height="22" fill="#ffb85c" opacity=".3" filter="${S.blur2}"/>`);
    const h=P(196,98,0.62);S.add(`<rect x="${f1(h[0]-20)}" y="${f1(h[1])}" width="40" height="22" fill="#2a2a2a"/>`);for(let k=0;k<9;k++)S.add(`<circle cx="${f1(h[0]-16+(k%5)*8)}" cy="${f1(h[1]-2-Math.floor(k/5)*4)}" r="4" fill="${['#6b6b6b','#585858','#777'][k%3]}"/>`);
    S.add(`<ellipse cx="${f1(h[0])}" cy="${f1(h[1]-18)}" rx="26" ry="14" fill="#fff" opacity=".22" filter="${S.blur2}"/><ellipse cx="${f1(h[0])}" cy="${f1(h[1])}" rx="26" ry="10" fill="#ff7a2a" opacity=".35" filter="${S.blur2}"/>`);
    lamp(S,200,0.25,{col:'#ffcf8a',pool:0.12});
    const th=P(270,60,0);S.add(`<circle cx="${f1(th[0])}" cy="${f1(th[1])}" r="9" fill="#e9dcc8" stroke="#5a3b20" stroke-width="2"/><text x="${f1(th[0])}" y="${f1(th[1]+2.5)}" font-size="6" text-anchor="middle" fill="#7a2a10" font-family="sans-serif">190&#176;</text>`);
  },
  showers(S,n,c){
    if(!n){room(S,MAT.mint);wallGrid(S,8,8,'#86a097',0.5);floorGrid(S,16,[0.15,0.35,0.6,0.9,1.3,1.8],'#5f6b66',0.5);lamp(S,200,0.5,{type:'tube',col:'#eefbe9'});
      S.add(`<rect x="${BX0}" y="44" width="240" height="2" fill="#9aa3a6"/>`);
      for(let i=0;i<5;i++){const x=104+i*48;S.add(`<rect x="${x-1}" y="44" width="2" height="12" fill="#9aa3a6"/><circle cx="${x}" cy="58" r="3.5" fill="#a9b0b3"/>`);
        if(i!==3)for(let k=-2;k<=2;k++)S.add(`<line x1="${x+k}" y1="61" x2="${x+k*2.5}" y2="${100+Math.abs(k)*3}" stroke="#d7f1f6" stroke-width=".6" opacity=".6"/>`);
        S.add(`<path d="M${x},62 q2,30 -1,70" stroke="#9a6a3a" stroke-width="3" opacity=".18" fill="none"/>`)}
      const d=P(200,BY1,1);S.add(`<ellipse cx="${f1(d[0])}" cy="${f1(d[1])}" rx="8" ry="2.6" fill="#555"/>`);
      return}
    room(S,MAT.stone);wallGrid(S,60,28,'#585d62',0.8);floorGrid(S,4,[0.5,1.2],'#2b2f33',0.8);ledStrip(S,c,BY0+3,0.3);
    for(let i=0;i<4;i++){const x=110+i*60;const head=P(x,40,0.18);
      S.add(`<ellipse cx="${f1(head[0])}" cy="${f1(head[1])}" rx="12" ry="3" fill="${S.lg([[0,'#f1f4f6'],[1,'#8f979e']])}"/>`);
      for(let k=-5;k<=5;k++)S.add(`<line x1="${f1(head[0]+k*2)}" y1="${f1(head[1]+2)}" x2="${f1(head[0]+k*2.6)}" y2="${f1(P(x,BY1,0.18)[1]-2)}" stroke="#dff6ff" stroke-width=".7" opacity="${0.35+((k+5)%3)*0.15}"/>`);
      S.add(`<ellipse cx="${f1(head[0])}" cy="${f1(P(x,BY1,0.18)[1])}" rx="16" ry="3" fill="#cfefff" opacity=".35" filter="${S.blur}"/>`)}
    for(let i=0;i<5;i++){const x=80+i*60;const a=P(x,BY0+6,0),b=P(x,BY1,0),c2=P(x,BY1,0.5),d=P(x,BY0+6,0.5);S.poly([a,d,c2,b],S.lg([[0,'#bfe8ff',0.18],[1,'#ffffff',0.05]]));S.add(`<line x1="${f1(d[0])}" y1="${f1(d[1])}" x2="${f1(c2[0])}" y2="${f1(c2[1])}" stroke="#e9f8ff" stroke-width="1.4" opacity=".6"/>`)}
    const nl=P(200,90,0);S.add(`<rect x="${f1(nl[0]-30)}" y="${f1(nl[1])}" width="60" height="12" fill="#1b1e22"/><rect x="${f1(nl[0]-30)}" y="${f1(nl[1])}" width="60" height="2" fill="#ffe3b0" opacity=".9"/>`);
    lamp(S,200,0.8,{col:'#f6fbff',pool:0.15});
  }
};

/* Extra dressing on top of each room: people using the new rooms, a team banner and a glass door; pipes and a steel
   door in the old ones; glossy light streaks on the new floors. */
function dress(S,k,n,c,abbr){
  if(!n){if(k!=='sauna')pipes(S);sideDoor(S,false,c);return}
  if(k!=='sauna')wallBanner(S,c,abbr);sideDoor(S,true,c);
  const sk=['#a0683f','#e2b08a','#7a4a2a','#c98e5f'];
  if(k==='training')athlete(S,116,0.62,{col:c,num:21,pose:'sit',seatY:P(116,118,0.62)[1],skin:sk[0]});
  if(k==='food'){athlete(S,262,1.15,{col:c,num:54,skin:sk[1],reach:true});athlete(S,140,1.2,{col:c,num:7,skin:sk[2]})}
  if(k==='locker')athlete(S,170,1.05,{col:c,num:88,pose:'sit',seatY:P(170,128,1.05)[1],skin:sk[3]});
  if(k==='plunge')athlete(S,260,0.7,{col:c,pose:'soak',waterY:P(260,112,0.7)[1]+3,skin:sk[2]});
  if(k==='hottub'){athlete(S,160,0.75,{col:c,pose:'soak',waterY:P(160,BY1-8,0.75)[1],skin:sk[0]});athlete(S,246,0.7,{col:c,pose:'soak',waterY:P(246,BY1-8,0.7)[1],skin:sk[1]})}
  if(k==='sauna')athlete(S,150,0.5,{col:c,pose:'towel',seatY:P(150,118,0.5)[1],skin:sk[3]});
  // glossy floor: light streaks reflected under the fixtures
  for(const x of[140,260]){const a=P(x,BY1,0.4),b=P(x,BY1,1.6);S.add(`<rect x="${f1(a[0]-6)}" y="${f1(a[1])}" width="12" height="${f1(b[1]-a[1])}" fill="#fff" opacity=".07" filter="${S.blur}"/>`)}
}
/* wear: water stains running down from the ceiling, grime, cracks, a puddle, dead lights and a sign */
function wear(S,k,cond,isNew){
  const d=Math.max(0,100-cond)/100;
  if(isNew&&d<0.08){S.add(`<g fill="#fff">${[[330,48,1],[88,66,0.7],[250,128,0.6]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0,-6 L1.5,-1.5 6,0 1.5,1.5 0,6 -1.5,1.5 -6,0 -1.5,-1.5Z" opacity=".85"/>`).join('')}</g>`);return}
  if(d<0.05)return;
  const r=rng(hashS(k)+(isNew?99:0));
  S.add(`<rect width="${W}" height="${H}" filter="${S.grime}" opacity="${(d*0.85).toFixed(2)}"/>`);
  const st=Math.round(d*6);for(let i=0;i<st;i++){const x=BX0+10+r()*220,w=4+r()*10,h=20+r()*70*d;S.add(`<rect x="${f1(x)}" y="${BY0}" width="${f1(w)}" height="${f1(h)}" fill="${S.lg([[0,'#4a3a1c',0.45*d+0.1],[1,'#4a3a1c',0]])}"/>`)}
  const cr=Math.round(d*5);for(let i=0;i<cr;i++){let x=BX0+20+r()*200,y=BY0+10+r()*40,p=`M${f1(x)},${f1(y)}`;for(let j=0;j<7;j++){x+=(r()-0.5)*14;y+=4+r()*8;p+=` L${f1(x)},${f1(y)}`}
    S.add(`<path d="${p}" stroke="#000" stroke-width="${f1(0.9+d)}" fill="none" opacity=".6"/><path d="${p}" stroke="#fff" stroke-width=".5" fill="none" opacity=".2" transform="translate(.8 .6)"/>`)}
  if(d>0.3){const p=P(140+r()*120,BY1,0.9+r()*0.6);S.add(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(26+d*40)}" ry="${f1(5+d*5)}" fill="#3f5866" opacity=".55"/><ellipse cx="${f1(p[0]-8)}" cy="${f1(p[1]-1)}" rx="${f1(10+d*12)}" ry="1.4" fill="#cfe3ee" opacity=".35"/>`)}
  if(d>0.45){const t=P(BX0+60+r()*120,BY0,0.7);S.add(`<polygon points="${pts([[t[0]-14,t[1]-6],[t[0]+18,t[1]-8],[t[0]+14,t[1]+3],[t[0]-12,t[1]+5]])}" fill="#141414" opacity=".85"/>`)}
  if(d>0.5)S.add(`<rect width="${W}" height="${H}" fill="#000" opacity="${((d-0.5)*0.75).toFixed(2)}"/>`);
  if(d>0.65)S.add(`<g transform="rotate(-6 200 95)"><rect x="140" y="80" width="120" height="30" fill="#f7f3e6"/><rect x="140" y="80" width="120" height="30" filter="${S.fine}" opacity=".15"/>
    <rect x="132" y="76" width="22" height="7" fill="#d8c48a" opacity=".85" transform="rotate(-20 143 80)"/><rect x="248" y="104" width="22" height="7" fill="#d8c48a" opacity=".85" transform="rotate(-20 259 108)"/>
    <text x="200" y="101" font-size="15" font-weight="900" text-anchor="middle" fill="#b3261e" font-family="'Permanent Marker',sans-serif">OUT OF ORDER</text></g>`);
}
function art(k,o={}){
  const isNew=!!o.isNew,cond=o.cond??100,c=o.col||'#2563eb',p='fac'+(uid++),S=Scene(p),d=Math.max(0,100-cond)/100;
  (ROOMS[k]||ROOMS.training)(S,isNew,c);
  dress(S,k,isNew,c,String(o.abbr||'TEAM').toUpperCase().slice(0,4));
  wear(S,k,cond,isNew);
  // camera: vignette and film grain
  S.add(`<rect width="${W}" height="${H}" fill="${S.rg([[0.55,'#000',0],[1,'#000',0.55]],0.5,0.5,0.75)}"/><rect width="${W}" height="${H}" filter="${S.grain}" opacity=".35" style="mix-blend-mode:overlay"/>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${isNew?'Upgraded':'Current'} ${k}" style="width:100%;height:auto;display:block;border-radius:10px;background:#111"><defs>${S.defs.join('')}<clipPath id="${p}_clip"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs>
    <g clip-path="url(#${p}_clip)" style="filter:saturate(${(1-d*0.55).toFixed(2)})">${S.out.join('')}</g></svg>`;
}
PF.FAC={art};
})();
