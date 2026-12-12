/* Paper Football: shop pictures for planes and boats. Each plane is drawn side-on from its real proportions
   (length, engines, wide body, double deck, propeller); each boat sits on the water. Same 64x48 style as art2.js. */
(function(){
const PF=window.PF,A=PF.A2;if(!A)return;const {sky,sun,cloud,label,f}=A;
const R=(x,y,w,h,c,o='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" ${o}/>`;
const LIV={skypalace:['#f8fafc','#a16207'],c172:['#f8fafc','#dc2626'],pc12:['#f8fafc','#1d4ed8'],phenom:['#f8fafc','#0f172a'],cj4:['#f8fafc','#b91c1c'],chall:['#f8fafc','#334155'],g650:['#f8fafc','#1e3a8a'],global:['#f1f5f9','#0f172a'],g700:['#f8fafc','#a16207'],
  b737:['#f8fafc','#1d4ed8'],a320:['#f8fafc','#0f766e'],b787:['#f8fafc','#1e40af'],a350:['#f8fafc','#7c2d12'],b777:['#f8fafc','#1e3a8a'],a380:['#f8fafc','#4c1d95']};
function plane(k){const S=(PF.GEO&&PF.GEO.PLANES[k])||{len:30,eng:2},[body,stripe]=LIV[k]||['#f8fafc','#1d4ed8'];
  const L=Math.min(56,18+S.len*0.55),x0=32-L/2,h=S.deck2?9:S.wide?7:S.len<12?4.6:5.6,y=24-h/2,cy=24;let s='';
  s+=`<path d="M${f(x0+L*0.62)},${f(cy+h*0.1)} L${f(x0+L*0.36)},${f(cy+h*0.5+(S.wide?9:6))} L${f(x0+L*0.30)},${f(cy+h*0.5+(S.wide?9:6))} L${f(x0+L*0.42)},${f(cy+h*0.1)}Z" fill="#94a3b8"/>`;
  s+=`<path d="M${f(x0+L*0.06)},${f(y+1)} L${f(x0-1)},${f(y-(S.wide?11:8))} L${f(x0+4)},${f(y-(S.wide?11:8))} L${f(x0+L*0.2)},${f(y+1)}Z" fill="${stripe}"/>`;
  s+=`<path d="M${f(x0+L*0.04)},${f(y+h*0.5)} L${f(x0-3)},${f(y+h*0.2)} L${f(x0+5)},${f(y+h*0.2)}Z" fill="#cbd5e1"/>`;
  s+=`<path d="M${f(x0+2)},${f(y)} H${f(x0+L-h*0.7)} Q${f(x0+L+1)},${f(y+h*0.15)} ${f(x0+L+1)},${f(y+h*0.62)} Q${f(x0+L)},${f(y+h)} ${f(x0+L-h*0.7)},${f(y+h)} H${f(x0+3)} Q${f(x0-0.5)},${f(y+h*0.7)} ${f(x0+2)},${f(y)}Z" fill="${body}" stroke="#94a3b8" stroke-width=".3"/>`;
  s+=R(x0+3,y+h*0.62,L-h*0.8,h*0.16,stripe);
  s+=`<path d="M${f(x0+L-h*0.7)},${f(y+h*0.18)} q${f(h*0.45)},0 ${f(h*0.7)},${f(h*0.28)} l-${f(h*0.28)},0Z" fill="#0f172a"/>`;
  const wr=Math.max(0.5,h*0.09),n=Math.floor((L-h*1.4)/(S.len<16?2.6:1.9));for(let i=0;i<n;i++){s+=`<circle cx="${f(x0+5+i*(S.len<16?2.6:1.9))}" cy="${f(y+h*0.36)}" r="${f(wr)}" fill="#1e293b"/>`;if(S.deck2)s+=`<circle cx="${f(x0+7+i*1.9)}" cy="${f(y+h*0.14)}" r="${f(wr*0.9)}" fill="#1e293b"/>`}
  if(S.tail)s+=`<ellipse cx="${f(x0+L*0.16)}" cy="${f(y+h*0.15)}" rx="${f(L*0.08)}" ry="${f(h*0.28)}" fill="#cbd5e1" stroke="#64748b" stroke-width=".3"/>`;
  else if(S.eng){const ex=[x0+L*0.5,x0+L*0.38];for(let i=0;i<(S.eng>2?2:1);i++)s+=`<ellipse cx="${f(ex[i])}" cy="${f(cy+h*0.5+2.2)}" rx="${f(S.wide?4.2:3)}" ry="${f(S.wide?1.9:1.4)}" fill="#cbd5e1" stroke="#64748b" stroke-width=".3"/><ellipse cx="${f(ex[i]+(S.wide?3.8:2.7))}" cy="${f(cy+h*0.5+2.2)}" rx=".6" ry="${f(S.wide?1.7:1.2)}" fill="#334155"/>`}
  if(S.prop)s+=`<rect x="${f(x0+L+0.6)}" y="${f(y-2)}" width=".7" height="${f(h+4)}" rx=".3" fill="#111827" opacity=".7"/><circle cx="${f(x0+L+1)}" cy="${f(y+h*0.55)}" r=".9" fill="#111827"/>`;
  if(S.len<12)s+=`<path d="M${f(x0+L*0.35)},${f(y)} L${f(x0+L*0.3)},${f(y-1)} L${f(x0+L*0.62)},${f(y-1)} L${f(x0+L*0.6)},${f(y)}Z" fill="${stripe}"/>`;
  return sky()+sun(52,9,5)+cloud(14,10,0.8)+cloud(46,40,0.7)+s}
const PL={};['c172','pc12','phenom','cj4','chall','g650','global','g700','b737','a320','b787','a350','b777','a380','skypalace'].forEach(k=>PL[k]=()=>plane(k));
/* helicopters, side-on */
const HLV={h_r44:['#dc2626','#f8fafc'],h_407:['#1d4ed8','#f8fafc'],h_h135:['#f8fafc','#dc2626'],h_aw139:['#111827','#ca8a04'],h_uh60:['#3f4a2c','#2b3320'],h_ch47:['#4b5530','#2f3520']};
function heliArt(k){const [b,s]=HLV[k]||['#dc2626','#f8fafc'],S=(PF.GEO&&PF.GEO.PLANES[k])||{len:12},big=S.len>18,sky0=`<rect width="64" height="48" fill="url(#a2sky)"/><rect y="38" width="64" height="10" fill="#7fb069"/>`;
  if(S.tandem)return sky0+`<rect x="10" y="20" width="44" height="12" rx="5" fill="${b}"/><rect x="12" y="23" width="38" height="2" fill="${s}"/>${[16,22,28,34,40,46].map(x=>`<rect x="${x}" y="22" width="3" height="3" rx=".6" fill="#1e293b"/>`).join('')}<rect x="46" y="15" width="7" height="6" fill="${b}"/><rect x="11" y="16" width="7" height="5" fill="${b}"/><path d="M-2,14 H30 M34,13 H66" stroke="#111" stroke-width="1.3"/><circle cx="14" cy="34" r="2" fill="#111"/><circle cx="48" cy="34" r="2" fill="#111"/>`;
  return sky0+`<ellipse cx="${big?24:26}" cy="27" rx="${big?14:11}" ry="${big?7:8}" fill="${b}"/><path d="M${big?36:34},25 H58 L60,19 H62 L61,27 H36Z" fill="${b}"/><path d="M${big?14:18},24 q4,-6 10,-5 v7 h-10Z" fill="#7dd3fc" stroke="#1e293b" stroke-width=".4"/><rect x="${big?16:18}" y="29" width="${big?22:18}" height="1.6" fill="${s}"/><rect x="24" y="16" width="8" height="4" rx="1" fill="${b}"/><path d="M4,14 H56" stroke="#111" stroke-width="1.3"/><rect x="27" y="14" width="2" height="3" fill="#111"/><circle cx="61" cy="22" r="3" fill="none" stroke="#111" stroke-width=".7"/>${S.wheels?`<circle cx="18" cy="36" r="2" fill="#111"/><circle cx="34" cy="36" r="2" fill="#111"/>`:`<path d="M14,37 H38 M18,33 v4 M32,33 v4" stroke="#334155" stroke-width="1.2"/>`}`}
['h_r44','h_407','h_h135','h_aw139','h_uh60','h_ch47'].forEach(k=>PL[k]=()=>heliArt(k));
function water(){return `<rect width="64" height="48" fill="url(#a2sky)"/><rect y="28" width="64" height="20" fill="url(#a2sea)"/>${[6,20,36,50].map((x,i)=>`<path d="M${x},${34+i%2*5} q3,-1.5 6,0" stroke="#e0f2fe" stroke-width=".6" fill="none"/>`).join('')}`}
const hull=(x,w,h,c,deck)=>`<path d="M${x},28 L${x+w},28 L${x+w-2},${28+h} L${x+w*0.18},${28+h} Z" fill="${c}"/>${deck?R(x+1,27,w-3,1.2,deck):''}`;
const BT={
  jetski:()=>water()+`<path d="M18,30 L40,30 Q46,30 48,26 L36,26 L30,22 L24,22 L22,26 L18,26Z" fill="#facc15"/><path d="M18,30 L48,30 L46,32 L20,32Z" fill="#111827"/>`+R(28,18,1.4,5,'#111827')+`<path d="M8,31 q5,-2 10,0" stroke="#fff" stroke-width="1"/>`,
  bass:()=>water()+hull(12,40,4,'#1e3a8a','#cbd5e1')+R(20,23,3,4,'#111827')+R(36,23,3,4,'#111827')+R(48,20,1.5,8,'#374151')+`<path d="M30,18 L30,10 Q38,12 44,22" stroke="#a16207" stroke-width=".5" fill="none"/>`,
  speed:()=>water()+`<path d="M8,28 L54,28 Q58,28 58,24 L34,24 L28,19 L18,19 L14,24 L8,24Z" fill="#dc2626"/>`+hull(8,50,4,'#f8fafc')+`<path d="M27,19 L33,24 L24,24Z" fill="#bae6fd"/>`+`<path d="M2,30 q4,-2 6,-1" stroke="#fff" stroke-width="1.2"/>`,
  sail:()=>water()+hull(12,40,4,'#f8fafc','#a16207')+R(31,4,1,24,'#78350f')+`<path d="M32,5 L32,26 L50,26Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".3"/><path d="M31,7 L31,26 L18,26Z" fill="#e0f2fe" stroke="#cbd5e1" stroke-width=".3"/>`,
  cat:()=>water()+hull(8,48,3,'#f8fafc')+R(10,31,44,2,'#e2e8f0')+R(18,20,26,7,'#f8fafc','stroke="#94a3b8" stroke-width=".3"')+R(22,22,18,3,'#1e293b')+R(31,2,1,18,'#78350f')+`<path d="M32,3 L32,19 L46,19Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".3"/>`,
  yacht:()=>water()+hull(4,56,5,'#f8fafc','#a16207')+R(14,20,40,8,'#f8fafc','stroke="#cbd5e1" stroke-width=".3"')+R(16,22,36,2.6,'#0f172a')+R(22,14,24,6,'#f8fafc','stroke="#cbd5e1" stroke-width=".3"')+R(25,15.5,18,2,'#0f172a')+R(32,9,1,5,'#94a3b8'),
  super:()=>water()+hull(2,60,6,'#f8fafc','#a16207')+R(8,20,50,8,'#f8fafc')+R(10,22,46,2.6,'#0f172a')+R(14,14,40,6,'#f8fafc')+R(16,15.5,36,2,'#0f172a')+R(20,9,28,5,'#f8fafc')+R(22,10,24,1.8,'#0f172a')+`<circle cx="50" cy="12" r="3" fill="none" stroke="#facc15" stroke-width=".6"/>`+label('H',50,13.3,'#facc15',3)};
Object.assign(BT,{
  pontoon:()=>water()+R(8,27,48,2,'#cbd5e1')+R(8,29.5,48,1.6,'#94a3b8')+R(10,22,44,5,'#1d4ed8')+R(12,13,36,1.2,'#f8fafc')+R(13,14,.8,8,'#9ca3af')+R(46,14,.8,8,'#9ca3af'),
  wake:()=>water()+hull(8,48,4,'#f8fafc','#0ea5e9')+R(18,23,18,5,'#0ea5e9')+`<path d="M22,23 L26,10 L38,10 L42,23" stroke="#9ca3af" stroke-width="1" fill="none"/>`+`<path d="M2,31 q4,-3 6,-1" stroke="#fff" stroke-width="1.4"/>`,
  console:()=>water()+hull(6,50,5,'#e0f2fe','#e2e8f0')+R(26,20,8,7,'#e2e8f0')+R(25,16,10,1,'#9ca3af')+R(4,24,3,6,'#111827')+R(8,24,3,6,'#111827'),
  cabin:()=>water()+hull(6,52,5,'#f8fafc','#a16207')+R(16,19,30,8,'#f8fafc','stroke="#cbd5e1" stroke-width=".3"')+R(18,21,26,3,'#0f172a'),
  houseboat:()=>water()+hull(6,52,3,'#fef3c7')+R(10,14,44,13,'#fef3c7','stroke="#a16207" stroke-width=".4"')+R(13,17,10,5,'#1e293b')+R(27,17,10,5,'#1e293b')+R(41,17,10,5,'#1e293b')+R(8,12,48,2,'#7c2d12'),
  sportfish:()=>water()+hull(4,56,5,'#f8fafc','#a16207')+R(14,19,34,8,'#f8fafc')+R(16,21,30,2.6,'#0f172a')+R(22,12,20,6,'#f8fafc')+R(24,13.5,16,2,'#0f172a')+`<path d="M30,12 L14,2 M34,12 L50,2" stroke="#9ca3af" stroke-width=".5"/>`,
  trimaran:()=>water()+hull(6,52,2,'#f8fafc')+hull(10,44,3,'#e2e8f0')+R(31,2,1,25,'#d6d3d1')+`<path d="M32,3 L32,26 L52,26Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".3"/><path d="M31,6 L31,26 L14,26Z" fill="#fde68a" stroke="#cbd5e1" stroke-width=".3"/>`,
  schooner:()=>water()+hull(2,60,6,'#1e3a8a','#a16207')+R(20,4,1,24,'#78350f')+R(40,6,1,22,'#78350f')+`<path d="M21,5 L21,26 L36,26Z" fill="#fbfaf5" stroke="#d6d3d1" stroke-width=".3"/><path d="M41,7 L41,26 L56,26Z" fill="#fbfaf5" stroke="#d6d3d1" stroke-width=".3"/><path d="M20,6 L4,27" stroke="#78350f" stroke-width=".4"/>`,
  tug:()=>water()+hull(8,48,6,'#111827','#b91c1c')+R(22,16,18,12,'#b91c1c')+R(24,10,14,6,'#f8fafc')+R(25,11,12,2,'#0f172a')+R(16,8,3,8,'#111827'),
  explorer:()=>water()+hull(2,60,7,'#334155','#a16207')+R(10,19,44,8,'#f8fafc')+R(12,21,40,2.6,'#0f172a')+R(16,13,34,6,'#f8fafc')+R(18,14.5,30,2,'#0f172a')+R(22,8,22,5,'#f8fafc')+R(32,3,1,5,'#9ca3af'),
  giga:()=>water()+hull(1,62,7,'#0f172a','#d4af37')+R(6,20,52,7,'#f8fafc')+R(8,22,48,2.4,'#0f172a')+R(10,14,44,6,'#f8fafc')+R(12,15.5,40,2,'#0f172a')+R(16,9,34,5,'#f8fafc')+R(18,10,30,1.8,'#0f172a')+R(22,5,22,4,'#f8fafc')+`<circle cx="12" cy="17" r="3" fill="none" stroke="#facc15" stroke-width=".6"/><circle cx="54" cy="12" r="3" fill="none" stroke="#facc15" stroke-width=".6"/>`,
  cargo:()=>water()+hull(1,62,6,'#1f2937','#991b1b')+[...Array(9)].map((_,i)=>[0,1,2].map(r=>R(6+i*5,23-r*3.2,4.6,3,['#b91c1c','#1d4ed8','#0f766e','#ca8a04','#7c3aed','#ea580c'][(i+r*2)%6])).join('')).join('')+R(52,12,8,16,'#f8fafc')+R(52,14,8,2,'#0f172a')+R(54,8,3,4,'#111827'),
  cruise:()=>water()+hull(1,62,6,'#f8fafc','#1e3a8a')+[0,1,2,3,4].map(t=>R(5+t*2,24-t*3.4,52-t*5,3.4,'#f8fafc','stroke="#cbd5e1" stroke-width=".2"')+R(6+t*2,25.2-t*3.4,50-t*5,1.1,t%2?'#1e3a8a':'#334155')).join('')+R(40,4,5,6,'#1d4ed8')});
PF.ART2.Planes=PL;PF.ART2.Boats=BT;
})();
