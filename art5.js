/* Paper Football: detailed art, part 4. Pictures for kids' gifts, every business you can buy or start, charities,
   things you can build or put your name on, and company icons for stocks and startups. Same 64x48 style and helpers
   as art2.js. Nothing here is a real brand. */
(function(){
const PF=window.PF,A=PF.A2;if(!A)return;const {sky,sun,cloud,stars,grass,shadow,tree,pine,palm,bush,win,door,label,wheel,f}=A;
const R=(x,y,w,h,c,o='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" ${o}/>`;
const C=(x,y,r,c,o='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${o}/>`;
const P=(d,c,o='')=>`<path d="${d}" fill="${c}" ${o}/>`;
const T=(t,x,y,c,sz,o='')=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="800" fill="${c}" text-anchor="middle" font-family="Arial,sans-serif" ${o}>${t}</text>`;
const walk=(y=40)=>R(0,y,64,48-y,'#cbd5e1')+`<path d="M0,${y} h64" stroke="#94a3b8" stroke-width=".6"/>`+[8,24,40,56].map(x=>`<path d="M${x},${y} v${48-y}" stroke="#94a3b8" stroke-width=".3"/>`).join('');
const kid=(x,y,shirt='#ef4444',skin='#c68642',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${R(-1.6,-2,1.3,5,'#1f2937')}${R(.3,-2,1.3,5,'#1f2937')}${R(-2.2,-8,4.4,6.4,shirt,'rx="1.2"')}${C(0,-10.6,2.6,skin)}${P('M-2.6,-11 a2.6,2.6 0 0 1 5.2,0 q-2.6,-1.2 -5.2,0Z','#3b2f2f')}</g>`;
const awning=(x,y,w,c1,c2,n=8)=>{let s='';const sw=w/n;for(let i=0;i<n;i++)s+=P(`M${f(x+i*sw)},${y} h${f(sw)} v5 q${f(-sw/2)},2 ${f(-sw)},0Z`,i%2?c2:c1);return s+R(x,y-0.8,w,1,'#000','opacity=".15"')};
/* a storefront: wall, sign, awning, big window with a scene inside, door */
function store(o){const {wall='#f5e6c8',trim='#7c2d12',sign='SHOP',sc='#fff',sb='#1f2937',a1='#dc2626',a2='#fff',inside='',top=10,w=48,x=8,floors=0,brick=0,day=1}=o;
  let s=day?sky()+cloud(12,8,.8)+cloud(48,6,.6):sky('a2dusk');s+=walk(40);
  s+=shadow(32,41,26,1.2,.2)+R(x,top,w,30,wall,`stroke="${trim}" stroke-width=".6"`);
  if(brick)for(let r=0;r<10;r++)s+=`<path d="M${x},${top+3*r} h${w}" stroke="#000" stroke-opacity=".08" stroke-width=".4"/>`;
  for(let i=0;i<floors;i++)s+=[0,1,2,3].map(c=>win(x+4+c*11,top-11+i*0,6,6,!day)).join('');
  s+=R(x+4,top+2,w-8,6,sb,'rx="1"')+T(sign,32,top+6.5,sc,sign.length>12?3.2:4.2);
  s+=awning(x+2,top+9,w-4,a1,a2,10);
  s+=R(x+4,top+15,26,14,'url(#a2glass)','stroke="#f8fafc" stroke-width=".7"')+`<g>${inside}</g>`+P(`M${x+6},${top+16} l6,0 l-4,10 l-3,0Z`,'#fff','opacity=".22"');
  s+=door(x+34,top+15,8,15,trim)+R(x+43,top+17,3,4,'#fde68a','rx=".5"');
  return s}
/* ---------------- KIDS ---------------- */
const K={
  toyset:()=>`<rect width="64" height="48" fill="#fef3c7"/>`+R(0,36,64,12,'#f59e0b','opacity=".35"')+shadow(32,42,24,1.4,.2)+
    R(8,26,12,12,'#ef4444','rx="1"')+T('A',14,35,'#fff',8)+R(20,30,10,8,'#3b82f6','rx="1"')+T('B',25,36.6,'#fff',6)+R(13,18,10,8,'#22c55e','rx="1"')+T('C',18,24.4,'#fff',6)+
    `<g transform="translate(40 28)">${R(-2,-2,16,8,'#2563eb','rx="2"')}${R(2,-7,8,6,'#60a5fa','rx="1"')}${R(3,-6,2.6,3,'#e0f2fe')}${R(6.4,-6,2.6,3,'#e0f2fe')}${wheel(1,7,2.4)}${wheel(11,7,2.4)}</g>`+
    `<g transform="translate(48 14)">${C(0,0,4,'#f472b6')}${C(-1.4,-1,1,'#fff')}${P('M0,4 q2,4 -1,8','none','stroke="#475569" stroke-width=".5"')}</g>`+P('M30,10 l2,-4 l2,4 l4,.5 l-3,3 l1,4 l-4,-2 l-4,2 l1,-4 l-3,-3Z','#facc15'),
  party:()=>sky()+R(0,34,64,14,'#86efac')+[[6,'#f43f5e'],[14,'#3b82f6'],[50,'#facc15'],[58,'#a855f7']].map(([x,c],i)=>`<ellipse cx="${x}" cy="${10+i%2*4}" rx="3.4" ry="4.2" fill="${c}"/><path d="M${x},${14.2+i%2*4} q1,6 -1,14" stroke="#64748b" stroke-width=".4" fill="none"/>`).join('')+
    `<path d="M4,4 q28,10 56,0" stroke="#7c3aed" stroke-width=".5" fill="none"/>`+[...Array(9)].map((_,i)=>P(`M${8+i*6},${5.6+Math.sin(i/8*Math.PI)*4} l2,4 l2,-4Z`,['#ef4444','#facc15','#22c55e','#3b82f6'][i%4])).join('')+
    shadow(32,40,16,1.4)+R(18,30,28,9,'#f8fafc','rx="1"')+R(20,22,24,9,'#f9a8d4','rx="1.4"')+P('M20,24 q3,3 6,0 q3,3 6,0 q3,3 6,0 q3,3 6,0','#fff')+R(24,16,16,7,'#fde68a','rx="1.2"')+
    [27,32,37].map(x=>R(x-.5,11,1,5,'#60a5fa')+`<ellipse cx="${x}" cy="10" rx=".9" ry="1.4" fill="#f97316"/>`).join('')+kid(10,40,'#22c55e','#8d5524',.9)+kid(54,40,'#f97316','#f1c27d',.9),
  bike_k:()=>sky()+sun()+grass(38)+R(0,38,64,3,'#a8a29e')+shadow(32,41,16,1.2)+
    `<g>${wheel(20,33,7,'#e5e7eb',8)}${wheel(44,33,7,'#e5e7eb',8)}</g>`+`<path d="M20,33 L29,33 L38,22 L26,22 Z M29,33 L36,20 M38,22 L44,33" stroke="#ef4444" stroke-width="2" fill="none" stroke-linejoin="round"/>`+
    R(23,19.6,6,1.8,'#111827','rx=".9"')+`<path d="M38,22 L39,17 L43,16" stroke="#111827" stroke-width="1.4" fill="none" stroke-linecap="round"/>`+
    `<path d="M14,33 a6,6 0 0 1 12,0" stroke="#ef4444" stroke-width="1.2" fill="none"/>`+R(10,36,3,2,'#facc15')+R(52,36,3,2,'#facc15')+`<path d="M41,16 l4,-1 l3,-3" stroke="#f472b6" stroke-width=".8" fill="none"/><path d="M41,16 l5,1 l4,-1" stroke="#60a5fa" stroke-width=".8" fill="none"/>`,
  console_k:()=>`<rect width="64" height="48" fill="#1e1b4b"/>`+[...Array(20)].map((_,i)=>C((i*29)%64,(i*17)%30,.35,'#c7d2fe')).join('')+
    R(8,6,48,26,'#0f172a','rx="2"')+R(10,8,44,22,'#1d4ed8')+R(10,24,44,6,'#22c55e')+R(24,16,6,8,'#ef4444')+C(27,14,2.4,'#f1c27d')+R(40,18,8,6,'#facc15')+T('LEVEL 3',32,13,'#fff',3.4)+R(28,32,8,3,'#334155')+
    shadow(32,44,20,1.2,.4)+`<path d="M14,40 q0,-6 8,-6 h20 q8,0 8,6 q0,4 -5,4 q-3,0 -5,-3 h-16 q-2,3 -5,3 q-5,0 -5,-4Z" fill="#e5e7eb"/>`+
    R(19,36,6,1.8,'#374151')+R(21.1,33.9,1.8,6,'#374151')+[[42,35,'#ef4444'],[45,37.6,'#22c55e'],[39,37.6,'#3b82f6'],[42,40,'#facc15']].map(([x,y,c])=>C(x,y,1.2,c)).join(''),
  camp:()=>sky()+sun(10,9)+R(0,30,64,18,'url(#a2grass)')+[...Array(6)].map((_,i)=>`<path d="M${4+i*11},30 v18" stroke="#fff" stroke-width=".7" opacity=".85"/>`).join('')+
    `<path d="M2,30 h60" stroke="#fff" stroke-width=".7"/>`+`<g transform="translate(54 30)">${R(-.6,-14,1.2,14,'#facc15')}${R(-5,-14,10,1,'#facc15')}${R(-5,-22,1,8,'#facc15')}${R(4,-22,1,8,'#facc15')}</g>`+
    [10,20,30].map((x,i)=>kid(x,42-i%2*2,['#2563eb','#dc2626','#16a34a'][i],['#8d5524','#f1c27d','#c68642'][i])).join('')+`<g transform="translate(40 40)">${R(-2.2,-9,4.4,7,'#111827','rx="1"')}${C(0,-11,2.6,'#e0ac69')}${R(-2.6,-14,5.2,1.6,'#111827')}${R(1.8,-7,1,4,'#e5e7eb')}</g>`+
    `<ellipse cx="22" cy="24" rx="3" ry="1.8" fill="#7c2d12" transform="rotate(-25 22 24)"/><path d="M20.6,24 h2.8" stroke="#fff" stroke-width=".3" transform="rotate(-25 22 24)"/>`+T('FOOTBALL CAMP',32,8,'#0f172a',3.6),
  phone:()=>`<rect width="64" height="48" fill="#ede9fe"/>`+C(46,12,10,'#c4b5fd','opacity=".6"')+shadow(32,44,12,1.2,.25)+
    `<rect x="22" y="4" width="20" height="40" rx="3.4" fill="#111827"/><rect x="23.4" y="7" width="17.2" height="33" rx="1.4" fill="url(#a2dusk)"/>`+R(29,5,6,1,'#374151','rx=".5"')+
    T('9:41',32,14,'#fff',3.6)+[[26,20,'#22c55e'],[31,20,'#3b82f6'],[36,20,'#f97316'],[26,25,'#ef4444'],[31,25,'#facc15'],[36,25,'#a855f7']].map(([x,y,c])=>R(x-1.6,y-1.6,3.6,3.6,c,'rx="1"')).join('')+
    R(25,32,14,5,'#fff','rx="2.5" opacity=".9"')+T('Hi Mom!',32,35.6,'#4c1d95',2.6)+`<path d="M44,10 q3,-3 6,0 M43,7 q4.5,-4.5 9,0" stroke="#7c3aed" stroke-width=".8" fill="none"/>`,
  tree:()=>sky()+sun()+grass(40)+R(30,20,4,20,'#7c4a22')+`<path d="M31,20 l-8,-6 M33,20 l9,-7" stroke="#7c4a22" stroke-width="2.4"/>`+
    C(32,12,13,'#2f8f46')+C(20,16,8,'#2f8f46')+C(44,15,8,'#3aa555')+C(32,8,8,'#3aa555')+
    R(20,16,24,10,'#b45309','stroke="#78350f" stroke-width=".5"')+P('M18,16 L32,7 L46,16Z','#dc2626')+R(26,18,6,5,'url(#a2glass)')+R(36,19,5,7,'#78350f')+
    `<path d="M24,26 v14 M28,26 v14" stroke="#a16207" stroke-width=".9"/>`+[29,32,35,38].map(y=>`<path d="M24,${y} h4" stroke="#a16207" stroke-width=".8"/>`).join('')+
    R(30,8,1,6,'#6b7280')+P('M31,8 l5,1.5 l-5,1.5Z','#facc15')+kid(40,40,'#3b82f6','#8d5524',.8),
  tutor:()=>`<rect width="64" height="48" fill="#fef9c3"/>`+R(4,4,34,22,'#14532d','stroke="#a16207" stroke-width="1.4"')+T('2 + 3 = 5',21,13,'#fff',4.6)+T('A B C',21,21,'#fde68a',4)+
    R(0,36,64,12,'#a16207')+R(4,34,44,3,'#78350f')+R(6,28,10,6,'#fff','stroke="#94a3b8" stroke-width=".3"')+`<path d="M11,28 v6" stroke="#94a3b8" stroke-width=".3"/>`+
    R(18,30,9,4,'#ef4444','rx=".5"')+R(19,29,9,1.4,'#3b82f6')+C(52,22,7,'#fde68a')+C(52,22,5.6,'#fff')+`<path d="M52,22 v-4 M52,22 l3,1" stroke="#1f2937" stroke-width=".7"/>`+
    kid(34,36,'#22c55e','#f1c27d',.9)+`<g transform="translate(44 36)">${R(-2.4,-9,4.8,7,'#7c3aed','rx="1"')}${C(0,-11,2.8,'#8d5524')}${R(-1.8,-11.6,3.6,.8,'#111827')}</g>`,
  firstcar:()=>sky()+sun()+R(0,32,64,16,'url(#a2road)')+[6,22,38,54].map(x=>R(x,39,8,1,'#facc15')).join('')+shadow(32,38,22,1.6,.35)+
    `<path d="M10,34 q0,-8 8,-9 l7,-7 h14 l8,7 q8,1 8,9 v1 h-45Z" fill="#a16207"/><path d="M27,19 h11 l6,6 h-23Z" fill="url(#a2glass)"/><path d="M33,19 v6" stroke="#a16207" stroke-width="1"/>`+
    R(10,29,3,2,'#fde68a')+R(52,29,2.6,2,'#ef4444')+wheel(20,35,4.4)+wheel(44,35,4.4)+R(30,27,5,1,'#78350f')+
    `<g transform="translate(48 12) rotate(15)">${R(-4,-1,8,2,'#e5e7eb','rx="1"')}${C(-4,0,2,'none','stroke="#e5e7eb" stroke-width="1"')}${R(1,1,1,2,'#e5e7eb')}${R(3,1,1,1.6,'#e5e7eb')}</g>`+`<path d="M46,8 l2,-4 M50,9 l3,-3 M43,10 l-1,-4" stroke="#facc15" stroke-width=".7"/>`,
  college:()=>`<rect width="64" height="48" fill="#dcfce7"/>`+shadow(32,44,20,1.4,.25)+`<path d="M14,44 v-16 a18,18 0 0 1 36,0 v16Z" fill="#fde68a" opacity=".5"/>`+
    R(18,22,28,20,'#a7f3d0','stroke="#047857" stroke-width=".7" rx="1"')+R(26,20,12,4,'#047857','rx="1"')+T('COLLEGE FUND',32,33,'#065f46',3.4)+
    [...Array(5)].map((_,i)=>`<ellipse cx="${22+i*5}" cy="${40-i%2}" rx="3.2" ry="1.2" fill="#facc15" stroke="#a16207" stroke-width=".3"/>`).join('')+
    `<g transform="translate(32 12)">${P('M-12,0 L0,-5 L12,0 L0,5Z','#111827')}${R(-6,1,12,4,'#111827','rx="1"')}${`<path d="M10,1 v6" stroke="#facc15" stroke-width=".6"/>`}${C(10,7.6,1,'#facc15')}</g>`
};
/* ---------------- BUSINESSES ---------------- */
const people=(xs,y=40)=>xs.map((x,i)=>kid(x,y,['#2563eb','#db2777','#16a34a','#f59e0b','#7c3aed'][i%5],['#8d5524','#f1c27d','#c68642','#e0ac69'][i%4],1.05)).join('');
const B={
  foodtruck:()=>sky()+sun()+walk(38)+shadow(32,42,24,1.4,.3)+`<path d="M6,38 v-22 q0,-3 3,-3 h32 v25Z" fill="#f97316"/><path d="M41,18 h8 l7,9 v11 h-15Z" fill="#fb923c"/>`+R(43,20,6,6,'url(#a2glass)')+
    R(10,18,26,10,'#1f2937')+R(11,19,24,8,'#fde68a')+`<path d="M12,22 q3,-3 6,0 q3,3 6,0 q3,-3 6,0" stroke="#dc2626" stroke-width="1" fill="none"/>`+awning(8,15,30,'#facc15','#fff',8)+T('TACOS · BURGERS',24,34,'#fff',3)+
    wheel(14,38,4)+wheel(48,38,4)+people([58],44),
  coffee:()=>store({wall:'#e7d5c0',trim:'#3f2a1d',sign:'☕ BEAN THERE',sb:'#3f2a1d',sc:'#fde68a',a1:'#166534',a2:'#f0fdf4',brick:1,inside:R(14,28,20,2,'#78350f')+[17,22,27].map(x=>`<path d="M${x},28 v-3 h3 v3" fill="#fff" stroke="#78350f" stroke-width=".3"/>`).join('')+`<path d="M18,23 q1,-2 0,-4 M23,23 q1,-2 0,-4" stroke="#fff" stroke-width=".5" fill="none"/>`})+
    R(2,36,6,4,'#78350f')+C(5,35,2.6,'#16a34a')+people([52],46),
  barber:()=>store({wall:'#f8fafc',trim:'#1e3a8a',sign:'FRESH CUTS',sb:'#1e3a8a',a1:'#dc2626',a2:'#fff',inside:R(14,22,6,6,'#cbd5e1','rx="1"')+R(14,28,8,2,'#7f1d1d')+R(24,22,6,6,'#cbd5e1','rx="1"')+R(24,28,8,2,'#7f1d1d')})+
    `<g transform="translate(5 20)">${R(-1.6,0,3.2,14,'#fff','stroke="#94a3b8" stroke-width=".4" rx="1.6"')}${[0,1,2,3,4].map(i=>`<path d="M-1.6,${2+i*3} l3.2,-2" stroke="${i%2?'#dc2626':'#2563eb'}" stroke-width="1.2"/>`).join('')}${C(0,-.6,1.8,'#e5e7eb')}</g>`,
  carwash:()=>sky()+sun()+R(0,38,64,10,'#64748b')+shadow(32,40,28,1.2,.25)+R(14,12,40,26,'#e0f2fe','stroke="#0369a1" stroke-width=".7"')+R(14,8,40,5,'#0369a1')+T('SPARKLE WASH',34,11.8,'#fff',3.4)+
    R(22,18,24,20,'#0c4a6e')+[26,32,38,44].map((x,i)=>R(x-1.2,18,2.4,12,['#ef4444','#3b82f6','#facc15','#22c55e'][i],'rx="1.2" opacity=".9"')).join('')+
    `<g transform="translate(0 0)">${`<path d="M2,38 q0,-6 6,-7 l4,-4 h9 l4,4 q5,1 5,7Z" fill="#dc2626"/>`}${R(12,28,8,3,'url(#a2glass)')}${wheel(8,38,2.8)}${wheel(24,38,2.8)}</g>`+
    [...Array(10)].map((_,i)=>C(6+i*2.6,22+(i%3)*2,1+i%2*.6,'#fff','opacity=".85" stroke="#93c5fd" stroke-width=".3"')).join(''),
  laundry:()=>store({wall:'#dbeafe',trim:'#1e40af',sign:'SPIN CYCLE',sb:'#1e40af',a1:'#60a5fa',a2:'#fff',inside:[15,22,29].map(x=>R(x-.4,19,6,9,'#f8fafc','stroke="#94a3b8" stroke-width=".3" rx=".6"')+C(x+2.6,24.4,2.2,'#bfdbfe','stroke="#64748b" stroke-width=".4"')+P(`M${x+.8},24.6 q1.8,-1.2 3.6,0 q-1.8,1.2 -3.6,0`,'#fff','opacity=".7"')).join('')})+
    `<path d="M50,6 q2,-3 4,0 q2,3 4,0" stroke="#93c5fd" stroke-width=".7" fill="none"/>`,
  gym:()=>store({wall:'#1f2937',trim:'#facc15',sign:'IRON HOUSE GYM',sb:'#facc15',sc:'#111827',a1:'#111827',a2:'#374151',inside:R(13,26,22,2,'#374151')+`<path d="M16,23 h14" stroke="#9ca3af" stroke-width=".8"/>`+R(15,20.6,2,5,'#111827')+R(29,20.6,2,5,'#111827')+R(13.6,21.4,1.4,3.4,'#111827')+R(31,21.4,1.4,3.4,'#111827')})+
    `<g transform="translate(4 30)">${R(0,0,3,10,'#ef4444','rx="1.2"')}${R(.4,-2,2.2,2.4,'#7f1d1d')}</g>`,
  pizza:()=>store({wall:'#fef2f2',trim:'#166534',sign:'🍕 SLICE CITY',sb:'#166534',a1:'#dc2626',a2:'#fff',brick:1,inside:`<circle cx="22" cy="23" r="6" fill="#f59e0b"/><circle cx="22" cy="23" r="5" fill="#ef4444"/>${[[20,21],[24,22],[21,25.4],[24.6,25]].map(([x,y])=>C(x,y,.9,'#7f1d1d')).join('')}<path d="M22,23 l5,-1 M22,23 l-2,4.8" stroke="#fde68a" stroke-width=".4"/>`})+
    R(56,28,6,12,'#166534','rx="1"')+T('OPEN',59,35,'#fde68a',2.2),
  sportsbar:()=>store({day:0,wall:'#292524',trim:'#a16207',sign:'THE END ZONE',sb:'#a16207',sc:'#111827',a1:'#14532d',a2:'#166534',inside:R(13,18,22,9,'#0f172a')+R(14,19,20,7,'#15803d')+`<path d="M24,19 v7" stroke="#fff" stroke-width=".4"/>`+`<ellipse cx="20" cy="22.6" rx="1.3" ry=".8" fill="#7c2d12"/>`})+
    stars(10)+`<path d="M50,8 h6 v3 h-6Z" fill="#facc15"/><text x="53" y="10.4" font-size="2" text-anchor="middle" font-weight="800" fill="#111">LIVE</text>`,
  bakery:()=>store({wall:'#fdf2f8',trim:'#9d174d',sign:'RISE & SHINE',sb:'#9d174d',sc:'#fce7f3',a1:'#f9a8d4',a2:'#fff',inside:R(13,26,22,2,'#f5f5f4')+`<ellipse cx="18" cy="24.6" rx="3.2" ry="1.8" fill="#d97706"/><path d="M16,24 l1,1 M18,24 l1,1 M20,24 l1,1" stroke="#92400e" stroke-width=".4"/>`+C(25,24.6,2,'#fbbf24')+C(25,24.6,.8,'#fff7ed')+R(28,22,5,4,'#fbcfe8','rx="1"')+R(28,21,5,1.2,'#fff','rx=".6"')}),
  lawn:()=>sky()+sun()+R(0,28,64,20,'url(#a2grass)')+[...Array(6)].map((_,i)=>R(i*12,28,6,20,'#4ade80','opacity=".35"')).join('')+
    `<g transform="translate(8 6)">${R(0,8,20,12,'#f8fafc','stroke="#94a3b8" stroke-width=".4"')}${P('M-2,8 L10,0 L22,8Z','#475569')}${win(3,11,5,4)}${win(12,11,5,4)}</g>`+tree(48,24,1.2)+bush(36,28)+bush(4,30,.8)+
    shadow(36,42,8,1,.3)+`<g transform="translate(30 34)">${R(0,0,12,6,'#16a34a','rx="1"')}${R(1,-1,10,1.4,'#111')}${wheel(2,7,1.6)}${wheel(10,7,1.6)}<path d="M11,1 l7,-8" stroke="#111" stroke-width="1"/></g>`+kid(50,42,'#16a34a','#8d5524')+
    `<g transform="translate(0 0)">${R(2,38,18,6,'#15803d','rx="1"')}${T('GREEN LEAF',11,42.2,'#fff',2.6)}</g>`,
  cleaning:()=>`<rect width="64" height="48" fill="#ecfeff"/>`+R(0,34,64,14,'#e5e7eb')+[...Array(8)].map((_,i)=>`<path d="M${i*8},34 v14" stroke="#cbd5e1" stroke-width=".4"/>`).join('')+
    shadow(32,44,22,1.4,.2)+`<g transform="translate(14 22)">${R(0,0,12,14,'#0891b2','rx="1.4"')}${T('SPOTLESS',6,7.6,'#fff',2.4)}${R(3,-3,6,3,'#0e7490')}${wheel(2,15,1.6)}${wheel(10,15,1.6)}</g>`+
    `<g transform="translate(34 40)">${`<path d="M0,0 l8,-24" stroke="#a16207" stroke-width="1"/>`}${P('M-3,0 h6 l1,3 h-8Z','#facc15')}</g>`+`<g transform="translate(46 30)">${R(0,0,8,10,'#3b82f6','rx="1.6"')}${R(2,-3,4,3,'#1e40af')}${R(5,-5,4,2,'#1e40af')}</g>`+
    [...Array(8)].map((_,i)=>P(`M${8+i*7},${8+(i%3)*5} l.8,-2 l.8,2 l2,.8 l-2,.8 l-.8,2 l-.8,-2 l-2,-.8Z`,'#67e8f9')).join(''),
  daycare:()=>store({wall:'#fefce8',trim:'#ea580c',sign:'LITTLE STARS',sb:'#ea580c',a1:'#facc15',a2:'#38bdf8',inside:R(13,24,22,4,'#fde68a')+[16,21,26,31].map((x,i)=>R(x,20+i%2,3,3,['#ef4444','#22c55e','#3b82f6','#a855f7'][i],'rx=".5"')).join('')})+
    `<g transform="translate(54 40)">${R(-.5,-14,1,14,'#9ca3af')}${R(5,-14,1,14,'#9ca3af')}${R(-.5,-14,6.5,1,'#9ca3af')}<path d="M1.6,-13 v8 M3.8,-13 v8" stroke="#64748b" stroke-width=".3"/>${R(1,-5,3.4,.8,'#ef4444')}</g>`+P('M4,6 l1.2,2.4 l2.6,.4 l-1.9,1.8 l.5,2.6 l-2.4,-1.3 l-2.4,1.3 l.5,-2.6 l-1.9,-1.8 l2.6,-.4Z','#facc15'),
  autoshop:()=>sky()+R(0,38,64,10,'#57534e')+shadow(32,40,28,1.2,.25)+R(4,10,56,28,'#d6d3d1','stroke="#44403c" stroke-width=".6"')+R(4,6,56,5,'#b91c1c')+T('PRO AUTO REPAIR',32,9.8,'#fff',3.4)+
    R(8,16,22,22,'#1c1917')+[...Array(5)].map((_,i)=>`<path d="M8,${17+i*1.4} h22" stroke="#57534e" stroke-width=".5"/>`).join('')+`<g transform="translate(11 34)"><path d="M0,0 q0,-5 4,-6 l3,-3 h6 l3,3 q4,1 4,6Z" fill="#2563eb"/>${wheel(4,0,2.4)}${wheel(16,0,2.4)}</g>`+
    R(34,16,22,22,'#1c1917')+R(35,28,20,1.4,'#facc15')+R(38,29.4,1.4,8.6,'#9ca3af')+R(50.6,29.4,1.4,8.6,'#9ca3af')+`<g transform="translate(36 22)"><path d="M0,6 q0,-4 4,-5 l3,-3 h6 l3,3 q4,1 4,5Z" fill="#16a34a"/>${wheel(4,6,2)}${wheel(16,6,2)}</g>`+
    `<g transform="translate(57 42) rotate(-35)">${R(-1,-6,2,10,'#9ca3af')}${C(0,-7,2.4,'none','stroke="#9ca3af" stroke-width="1.4"')}</g>`,
  sneakerstore:()=>store({wall:'#111827',trim:'#f97316',sign:'SOLE SUPPLY',sb:'#f97316',sc:'#111827',a1:'#111827',a2:'#374151',inside:[[16,22,'#ef4444'],[25,22,'#3b82f6'],[16,27,'#f8fafc'],[25,27,'#22c55e']].map(([x,y,c])=>`<path d="M${x},${y} q0,-2.4 2,-2.4 l2,1.4 q2.6,.4 3,1.6 v.8 h-7Z" fill="${c}" stroke="#111" stroke-width=".25"/>`).join('')+`<path d="M13,23.2 h22 M13,28.2 h22" stroke="#9ca3af" stroke-width=".4"/>`}),
  sporting:()=>store({wall:'#ecfdf5',trim:'#065f46',sign:'ALL-STAR SPORTS',sb:'#065f46',a1:'#16a34a',a2:'#fff',inside:`<ellipse cx="18" cy="24" rx="3.2" ry="2" fill="#7c2d12"/><path d="M16.4,24 h3.2" stroke="#fff" stroke-width=".35"/>`+C(25,24,2.6,'#f97316','stroke="#111" stroke-width=".25"')+`<path d="M22.4,24 h5.2 M25,21.4 v5.2" stroke="#111" stroke-width=".25"/>`+C(31,24.4,2.2,'#fff','stroke="#111" stroke-width=".25"')+R(14,27,20,1.2,'#a16207')}),
  bowling:()=>`<rect width="64" height="48" fill="#312e81"/>`+stars(8)+R(0,30,64,18,'url(#a2wood)')+[...Array(4)].map((_,i)=>`<path d="M${8+i*16},30 l${-6+i*4},18" stroke="#78350f" stroke-width=".4"/>`).join('')+
    [[32,16],[29,18.6],[35,18.6],[26,21.2],[32,21.2],[38,21.2]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="1.6" ry="3" fill="#fff"/><circle cx="0" cy="-3.4" r="1.1" fill="#fff"/>${R(-1.2,-2.4,2.4,.6,'#dc2626')}</g>`).join('')+
    shadow(32,41,5,1,.35)+C(32,37,4.4,'#a21caf')+C(31,35.4,.5,'#111')+C(32.8,35.6,.5,'#111')+C(31.8,36.8,.5,'#111')+T('STRIKE ZONE LANES',32,8,'#fde68a',3.6)+P('M14,26 l2,-2 l2,2 l-2,2Z','#facc15')+P('M46,26 l2,-2 l2,2 l-2,2Z','#facc15'),
  tramp:()=>`<rect width="64" height="48" fill="#cffafe"/>`+R(0,32,64,16,'#0e7490','opacity=".25"')+[10,32,54].map(x=>`<ellipse cx="${x}" cy="36" rx="10" ry="3" fill="#111827"/><ellipse cx="${x}" cy="35.4" rx="9" ry="2.4" fill="#1f2937"/><path d="M${x-10},36 v4 M${x+10},36 v4" stroke="#3b82f6" stroke-width="1.6"/>`).join('')+
    R(0,40,64,8,'#3b82f6')+kid(14,24,'#ef4444','#f1c27d')+kid(32,14,'#facc15','#8d5524')+kid(50,22,'#22c55e','#c68642')+`<path d="M32,16 v8 M30,24 q2,2 4,0" stroke="#0e7490" stroke-width=".4" fill="none" stroke-dasharray="1 1"/>`+T('BOUNCE HOUSE PARK',32,7,'#0e7490',3.6),
  minigolf:()=>sky()+sun()+R(0,22,64,26,'#22c55e')+P('M6,30 q16,-10 30,0 t24,0 v10 h-54Z','#15803d')+P('M8,32 q14,-8 28,0 t22,0 v6 h-50Z','#4ade80')+
    `<g transform="translate(46 22)">${R(-2,-10,8,10,'#f8fafc')}${P('M-3,-10 L2,-16 L7,-10Z','#dc2626')}${R(4,-14,1,4,'#92400e')}${`<path d="M2,-6 l0,-3 l3,1.5Z" fill="#fff" stroke="#92400e" stroke-width=".4" transform="rotate(20 2 -6)"/>`}</g>`+
    C(52,35,1.4,'#111')+R(51.8,27,.6,8,'#e5e7eb')+P('M52.4,27 l4,1.4 l-4,1.4Z','#ef4444')+C(18,36,1,'#fff')+`<path d="M14,40 l4,-4" stroke="#9ca3af" stroke-width=".9"/>`+R(12,40.4,3,1.2,'#9ca3af')+T('PUTT PUTT PARADISE',30,8,'#065f46',3.4)+palm(4,26,.7),
  theater:()=>`<rect width="64" height="48" fill="url(#a2night)"/>`+stars(14)+walk(40)+R(8,14,48,26,'#7f1d1d')+R(4,8,56,8,'#111827','rx="1"')+T('NOW SHOWING',32,13.6,'#fde68a',3.6)+
    [...Array(16)].map((_,i)=>C(6+i*3.4,8.4,.6,'#fde68a')+C(6+i*3.4,15.6,.6,'#fde68a')).join('')+R(12,20,16,12,'#111827')+R(13,21,14,10,'#f8fafc')+T('THE BIG',20,25,'#111',2.4)+T('GAME',20,28.4,'#dc2626',3)+
    R(36,22,16,18,'#450a0a')+R(38,22,6,18,'url(#a2glass)')+R(44,22,6,18,'url(#a2glass)')+`<path d="M32,10 v-6" stroke="#facc15" stroke-width=".5"/>`+people([4,60],44),
  club:()=>`<rect width="64" height="48" fill="#0b1026"/>`+[...Array(5)].map((_,i)=>P(`M32,0 L${4+i*14},48 L${10+i*14},48Z`,['#f472b6','#60a5fa','#a78bfa','#34d399','#facc15'][i],'opacity=".28"')).join('')+
    R(10,14,44,26,'#18181b','stroke="#a855f7" stroke-width="1"')+T('NEON',32,24,'#f0abfc',8,'opacity=".95"')+T('NIGHTS',32,32,'#67e8f9',5)+R(26,34,12,6,'#27272a')+R(14,40,36,1,'#dc2626')+
    [16,48].map(x=>R(x-.6,36,1.2,5,'#d4a017')+C(x,35.4,1.2,'#d4a017')).join('')+C(32,6,3,'url(#a2silver)')+[...Array(8)].map((_,i)=>`<path d="M32,6 l${f(Math.cos(i)*8)},${f(Math.sin(i)*4+3)}" stroke="#fff" stroke-width=".3" opacity=".7"/>`).join(''),
  steak:()=>store({day:0,wall:'#3f2a1d',trim:'#d4a017',sign:'PRIME CUT',sb:'#111827',sc:'#d4a017',a1:'#7f1d1d',a2:'#450a0a',brick:1,inside:R(13,25,22,3,'#f5f5f4')+`<ellipse cx="22" cy="24.6" rx="4" ry="1.8" fill="#f8fafc"/><path d="M19.4,24.6 q2.6,-2.4 5.2,0 q-2.6,1.4 -5.2,0Z" fill="#7c2d12"/>`+R(28,20,1,5,'#d4a017')+C(28.5,19.6,.8,'#fde68a')})+stars(8),
  apparel:()=>`<rect width="64" height="48" fill="#f5f5f4"/>`+R(0,36,64,12,'#e7e5e4')+R(4,6,56,1.2,'#a8a29e')+
    [[12,'#111827'],[24,'#dc2626'],[36,'#2563eb'],[48,'#f8fafc']].map(([x,c])=>`<path d="M${x},7 v2" stroke="#a8a29e" stroke-width=".6"/><path d="M${x-6},12 l4,-3 h4 l4,3 l-2,3 l-1.6,-1 v12 h-8.8 v-12 l-1.6,1Z" fill="${c}" stroke="#57534e" stroke-width=".3"/>`+T('IS',x,20,c==='#f8fafc'?'#111':'#fff',3)).join('')+
    shadow(32,44,18,1.2,.2)+R(16,34,32,8,'#111827','rx="1"')+T('IMAGINE SPORTS WEAR',32,39.4,'#fff',2.6),
  drink:()=>`<rect width="64" height="48" fill="#052e16"/>`+[...Array(12)].map((_,i)=>P(`M${i*6},0 l4,0 l-14,48 l-4,0Z`,'#22c55e','opacity=".08"')).join('')+
    [[18,'#22c55e','#a3e635'],[32,'#f97316','#fde047'],[46,'#3b82f6','#67e8f9']].map(([x,c1,c2])=>shadow(x,44,6,1,.4)+`<rect x="${x-5}" y="12" width="10" height="31" rx="2" fill="url(#a2silver)"/><rect x="${x-5}" y="16" width="10" height="23" fill="${c1}"/><path d="M${x-5},28 l10,-8 v6 l-10,8Z" fill="${c2}"/><path d="M${x-1},20 l3,-2 l-2,5 l3,-1 l-5,8 l1,-6 l-2,1Z" fill="#fff"/>${R(x-3,11,6,1.4,'#9ca3af','rx=".6"')}`).join('')+T('BOLT JUICE',32,8,'#a3e635',4.4),
  fbcamp:()=>K.camp().replace('FOOTBALL CAMP','YOUR NAME FOOTBALL CAMP'),
  agency:()=>sky()+`<g>${[6,20,44].map((x,i)=>R(x,8+i*4,14,40,['#334155','#475569','#1e293b'][i])+[...Array(8)].map((_,r)=>[0,1].map(c=>R(x+2+c*6,11+i*4+r*4,4,2.4,'url(#a2glass)')).join('')).join('')).join('')}</g>`+
    R(22,14,20,34,'#0f172a')+[...Array(7)].map((_,r)=>[0,1,2].map(c=>R(24+c*6,17+r*4.4,4.4,3,r===2&&c===1?'#fde68a':'url(#a2glass)')).join('')).join('')+R(24,9,16,5,'#d4a017','rx="1"')+T('ELITE SPORTS',32,12.6,'#111827',2.6)+
    `<g transform="translate(48 44)">${R(-2.4,-11,4.8,8,'#111827','rx="1"')}${C(0,-13,2.6,'#8d5524')}${R(3,-6,4,3,'#78350f','rx=".5"')}</g>`,
  podcast:()=>`<rect width="64" height="48" fill="#1c1917"/>`+R(0,0,64,48,'url(#a2dusk)','opacity=".25"')+[...Array(7)].map((_,i)=>R(2+i*9,6,7,26,'#44403c','opacity=".6"')).join('')+
    R(4,32,56,4,'#78350f')+`<g transform="translate(22 22)">${R(-2.6,-8,5.2,10,'#111827','rx="2.6"')}${[...Array(4)].map((_,i)=>`<path d="M-2.6,${-6+i*2} h5.2" stroke="#6b7280" stroke-width=".4"/>`).join('')}<path d="M-4,0 q4,5 8,0 M0,4 v6" stroke="#9ca3af" stroke-width=".8" fill="none"/></g>`+
    `<g transform="translate(42 22)">${R(-2.6,-8,5.2,10,'#111827','rx="2.6"')}<path d="M-4,0 q4,5 8,0 M0,4 v6" stroke="#9ca3af" stroke-width=".8" fill="none"/></g>`+R(26,6,12,5,'#dc2626','rx="1"')+T('ON AIR',32,9.8,'#fff',3)+
    `<path d="M50,14 q3,3 0,6 M53,12 q5,5 0,10" stroke="#f87171" stroke-width=".8" fill="none"/>`+R(10,38,44,6,'#292524','rx="1"')+[...Array(10)].map((_,i)=>R(13+i*4,40,2,2.2,i%3?'#22c55e':'#facc15','rx=".4"')).join(''),
  esports:()=>`<rect width="64" height="48" fill="#020617"/>`+[...Array(4)].map((_,i)=>P(`M${i*20},48 L32,20 L${i*20+8},48Z`,'#7c3aed','opacity=".15"')).join('')+
    R(8,4,48,20,'#0f172a','stroke="#a855f7" stroke-width=".8"')+R(10,6,44,16,'#1e1b4b')+T('FINALS',32,14,'#f0abfc',5)+T('ROUND 3 · 2-1',32,19.6,'#67e8f9',2.6)+
    [14,26,38,50].map((x,i)=>R(x-5,30,10,6,'#111827','rx="1"')+R(x-4,31,8,4,i<2?'#ef4444':'#3b82f6','opacity=".7"')+`<g transform="translate(${x} 44)">${R(-2.4,-7,4.8,5,i<2?'#dc2626':'#2563eb','rx="1"')}${C(0,-8.6,2.2,['#8d5524','#f1c27d','#c68642','#e0ac69'][i])}${R(-2.6,-10,5.2,1,'#111')}</g>`).join(''),
  trucking:()=>sky()+sun()+R(0,32,64,16,'url(#a2road)')+[4,20,36,52].map(x=>R(x,40,8,1,'#f8fafc')).join('')+shadow(32,38,30,1.6,.35)+
    R(2,14,40,20,'#f8fafc','stroke="#94a3b8" stroke-width=".5"')+R(2,22,40,4,'#dc2626')+T('LONG HAUL CO.',22,20,'#1e3a8a',3.4)+
    `<path d="M42,34 v-14 h10 l8,8 v6Z" fill="#1e3a8a"/>`+P('M51,21 h1 l6,6.4 h-7Z','url(#a2glass)')+R(44,22,5,5,'url(#a2glass)')+R(38,9,2,6,'#9ca3af')+
    [10,18,32,50,56].map(x=>wheel(x,35,3)).join(''),
  dealer:()=>sky()+R(0,36,64,12,'#94a3b8')+[...Array(6)].map((_,i)=>`<path d="M${4+i*11},36 v12" stroke="#f8fafc" stroke-width=".4"/>`).join('')+
    R(14,8,36,22,'url(#a2glass)','stroke="#e5e7eb" stroke-width="1"')+R(14,6,36,4,'#1e40af')+T('PREMIER MOTORS',32,9.2,'#fff',3)+
    [[4,'#dc2626'],[24,'#f8fafc'],[44,'#111827']].map(([x,c])=>`<g transform="translate(${x} 38)"><path d="M0,4 q0,-4 4,-5 l3,-3 h7 l3,3 q4,1 4,5Z" fill="${c}" stroke="#475569" stroke-width=".3"/>${R(8,-3.4,5,2.4,'url(#a2glass)')}${wheel(4,4,2)}${wheel(16,4,2)}</g>`).join('')+
    [6,58].map(x=>`<path d="M${x},36 v-26" stroke="#9ca3af" stroke-width=".6"/>`+[...Array(3)].map((_,i)=>P(`M${x},${12+i*5} l${x<32?6:-6},2 l${x<32?-6:6},2Z`,['#ef4444','#facc15','#3b82f6'][i])).join('')).join(''),
  grocerych:()=>store({wall:'#f0fdf4',trim:'#15803d',sign:'FRESH MARKET',sb:'#15803d',a1:'#22c55e',a2:'#fff',w:52,x:6,inside:[[16,'#ef4444'],[21,'#f97316'],[26,'#facc15'],[31,'#84cc16']].map(([x,c])=>[0,1].map(r=>C(x,24+r*2.4,1.1,c)).join('')+C(x-1.2,22.6,1.1,c)+C(x+1.2,22.6,1.1,c)).join('')+R(13,27.4,22,1,'#a16207')})+
    `<g transform="translate(2 34)">${`<path d="M0,0 h8 l-1.4,5 h-5.2Z" fill="none" stroke="#9ca3af" stroke-width=".7"/>`}${wheel(2,6.4,.9)}${wheel(6,6.4,.9)}</g>`
};
/* ---------------- CHARITY, BUILDINGS, NAMED GIFTS ---------------- */
const heart=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0,3 C-6,-2 -3,-7 0,-4 C3,-7 6,-2 0,3Z" fill="${c}"/>`;
const hands=(y=40)=>`<path d="M10,${y} q6,-6 14,-4 l6,2 q2,1 0,2 l-6,-.6 M54,${y} q-6,-6 -14,-4 l-6,2 q-2,1 0,2 l6,-.6" stroke="#8d5524" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const G={
  hunger:()=>`<rect width="64" height="48" fill="#fff7ed"/>`+R(0,34,64,14,'#fed7aa')+shadow(32,40,16,1.4,.25)+`<path d="M16,30 h32 q0,10 -16,10 q-16,0 -16,-10Z" fill="#f97316"/><ellipse cx="32" cy="30" rx="16" ry="3" fill="#fdba74"/>`+
    [24,30,36,40].map((x,i)=>C(x,29.6,1.6,['#16a34a','#dc2626','#facc15','#16a34a'][i])).join('')+`<path d="M26,24 q1,-3 0,-6 M32,23 q1,-3 0,-6 M38,24 q1,-3 0,-6" stroke="#cbd5e1" stroke-width=".7" fill="none"/>`+heart(52,10,1,'#ef4444')+hands(46),
  kids:()=>sky()+grass(40)+R(10,12,44,28,'#f8fafc','stroke="#cbd5e1" stroke-width=".6"')+R(28,6,8,8,'#f8fafc')+R(31,7,2,6,'#ef4444')+R(29,9,6,2,'#ef4444')+
    [...Array(3)].map((_,r)=>[0,1,2,3].map(c=>win(13+c*10.6,16+r*7,5,4.4)).join('')).join('')+door(28,32,8,8,'#38bdf8')+heart(14,10,.8,'#f472b6')+heart(50,10,.8,'#60a5fa')+kid(6,44,'#facc15','#f1c27d',.8),
  rights:()=>`<rect width="64" height="48" fill="#eff6ff"/>`+C(32,22,15,'#bfdbfe')+C(32,22,15,'none','stroke="#1d4ed8" stroke-width=".7"')+`<path d="M17,22 h30 M32,7 v30 M21,12 q11,10 22,0 M21,32 q11,-10 22,0" stroke="#1d4ed8" stroke-width=".5" fill="none"/>`+
    `<g transform="translate(32 36)">${[-18,-9,0,9,18].map((x,i)=>kid(x,8,['#ef4444','#22c55e','#3b82f6','#f59e0b','#a855f7'][i],['#8d5524','#f1c27d','#c68642','#e0ac69','#ffdbac'][i],.75)).join('')}</g>`+heart(32,20,1.4,'#ef4444'),
  crisis:()=>`<rect width="64" height="48" fill="#fef2f2"/>`+R(0,34,64,14,'#d6d3d1')+[8,22,36].map(x=>P(`M${x},34 l7,-10 l7,10Z`,'#e7e5e4','stroke="#a8a29e" stroke-width=".4"')+R(x+6,30,2,4,'#57534e')).join('')+
    `<g transform="translate(52 34)">${R(-8,-12,16,12,'#f8fafc','stroke="#dc2626" stroke-width=".6"')}${R(-1,-10,2,8,'#dc2626')}${R(-4,-7,8,2,'#dc2626')}${wheel(-5,0,2)}${wheel(5,0,2)}</g>`+
    [[6,40],[16,42],[26,40]].map(([x,y],i)=>R(x,y,7,5,'#a16207','stroke="#78350f" stroke-width=".3"')+T(['FOOD','WATER','MEDS'][i],x+3.5,y+3.4,'#fff',1.6)).join('')+`<path d="M4,10 h14 l-2,2 l2,2 h-14Z" fill="#2563eb" opacity=".8"/>`,
  refugee:()=>sky('a2dusk')+R(0,34,64,14,'#d6b98c')+[10,28,46].map(x=>P(`M${x},34 l9,-12 l9,12Z`,'#f8fafc','stroke="#94a3b8" stroke-width=".4"')+P(`M${x+9},22 l-2,12 h4Z`,'#cbd5e1')).join('')+
    `<g transform="translate(32 46)">${kid(-6,0,'#2563eb','#c68642',.8)}${kid(0,0,'#db2777','#c68642',.9)}${kid(5,0,'#f59e0b','#c68642',.6)}</g>`+heart(54,10,.9,'#f472b6'),
  water:()=>sky()+sun()+R(0,34,64,14,'#d6b98c')+`<g transform="translate(32 34)">${R(-8,-10,16,10,'#a8a29e','stroke="#57534e" stroke-width=".4"')}${[...Array(3)].map((_,i)=>`<path d="M-8,${-7+i*3} h16" stroke="#57534e" stroke-width=".3"/>`).join('')}${R(-10,-22,1.4,12,'#78350f')}${R(8.6,-22,1.4,12,'#78350f')}${P('M-12,-22 L0,-28 L12,-22Z','#b45309')}${R(-1,-20,2,6,'#6b7280')}${P('M-1.6,-14 h3.2 l-.6,3 h-2Z','#0ea5e9')}</g>`+
    [12,52].map(x=>`<path d="M${x},20 q-3,5 0,6 q3,-1 0,-6Z" fill="#38bdf8"/>`).join('')+kid(10,44,'#22c55e','#8d5524',.8)+`<g transform="translate(50 44)">${R(-2.4,-9,4.8,7,'#ea580c','rx="1"')}${C(0,-11,2.6,'#8d5524')}${R(-3,-5,6,4,'#0ea5e9','rx="1"')}</g>`,
  edu:()=>`<rect width="64" height="48" fill="#fefce8"/>`+shadow(32,42,20,1.4,.2)+`<path d="M8,38 q12,-4 24,0 q12,-4 24,0 v-24 q-12,-4 -24,0 q-12,-4 -24,0Z" fill="#fff" stroke="#a16207" stroke-width=".6"/><path d="M32,14 v24" stroke="#a16207" stroke-width=".6"/>`+
    [18,22,26,30].map(y=>`<path d="M12,${y} q8,-1.6 16,0 M36,${y} q8,-1.6 16,0" stroke="#d6d3d1" stroke-width=".6" fill="none"/>`).join('')+`<g transform="translate(32 8)">${P('M-10,0 L0,-4 L10,0 L0,4Z','#111827')}${R(-5,1,10,3,'#111827','rx="1"')}<path d="M8,0 v5" stroke="#facc15" stroke-width=".5"/>${C(8,5.4,.8,'#facc15')}</g>`+
    `<g transform="translate(54 30) rotate(-30)">${R(-1,-10,2,14,'#facc15')}${P('M-1,4 h2 l-1,3Z','#f5d0a9')}${R(-1,-12,2,2,'#f472b6')}</g>`,
  disaster:()=>sky('a2snow')+R(0,36,64,12,'#a8a29e')+`<g transform="translate(10 36)">${R(0,-14,20,14,'#e7e5e4','stroke="#78716c" stroke-width=".4"')}${P('M-2,-14 L10,-22 L22,-14Z','#78716c')}${R(4,-10,5,5,'url(#a2glass)')}</g>`+
    `<path d="M10,22 l20,0" stroke="#facc15" stroke-width="1.4" stroke-dasharray="2 2"/>`+`<g transform="translate(44 36)">${R(-8,-4,16,4,'#f59e0b')}${R(-6,-10,8,6,'#f59e0b')}${R(-5,-9,5,4,'url(#a2glass)')}${wheel(-5,0,2.4)}${wheel(5,0,2.4)}<path d="M6,-6 l8,-12 l4,3" stroke="#f59e0b" stroke-width="1.6" fill="none"/></g>`+
    `<g transform="translate(34 44)">${R(-2.4,-9,4.8,7,'#f97316','rx="1"')}${C(0,-11,2.6,'#f1c27d')}${P('M-3,-12 a3,3 0 0 1 6,0Z','#facc15')}</g>`,
  youth:()=>K.camp().replace('FOOTBALL CAMP','YOUTH SPORTS')+heart(10,18,.8,'#ef4444'),
  vets:()=>sky()+grass(40)+`<g transform="translate(14 40)">${R(-.6,-34,1.2,34,'#9ca3af')}${R(.6,-33,22,13,'#f8fafc')}${[...Array(7)].map((_,i)=>R(.6,-33+i*1.86,22,.93,'#dc2626')).join('')}${R(.6,-33,9,7,'#1d4ed8')}${[...Array(6)].map((_,i)=>C(2+(i%3)*3,-31+Math.floor(i/3)*3,.5,'#fff')).join('')}</g>`+
    R(36,24,20,16,'#f5f5f4','stroke="#a8a29e" stroke-width=".4"')+P('M34,24 L46,16 L58,24Z','#57534e')+win(39,28,5,4)+win(48,28,5,4)+door(44,33,4,7)+
    `<g transform="translate(30 44)">${R(-2.4,-9,4.8,7,'#4d5d33','rx="1"')}${C(0,-11,2.6,'#e0ac69')}${R(-2.8,-14,5.6,1.8,'#4d5d33')}</g>`,
  court:()=>sky()+sun()+R(0,22,64,26,'#ea580c')+P('M4,46 L14,24 h36 L60,46Z','#f97316','stroke="#fff" stroke-width=".7"')+`<path d="M32,24 v22 M20,35 h24" stroke="#fff" stroke-width=".6"/><ellipse cx="32" cy="35" rx="5" ry="2.4" fill="none" stroke="#fff" stroke-width=".6"/>`+
    `<g transform="translate(32 6)">${R(-.6,0,1.2,18,'#6b7280')}${R(-6,-2,12,7,'#f8fafc','stroke="#dc2626" stroke-width=".5"')}${R(-2,2,4,2.6,'none','stroke="#dc2626" stroke-width=".4"')}<ellipse cx="0" cy="5.6" rx="2.4" ry=".6" fill="none" stroke="#f97316" stroke-width=".6"/><path d="M-2,6 l.6,3 M0,6 v3.4 M2,6 l-.6,3" stroke="#fff" stroke-width=".3"/></g>`+C(44,30,2,'#ea580c','stroke="#111" stroke-width=".3"'),
  play:()=>sky()+sun()+R(0,36,64,12,'#fde68a')+R(0,36,64,1,'#d97706')+`<g transform="translate(10 36)">${R(0,-18,1,18,'#2563eb')}${R(12,-18,1,18,'#2563eb')}${R(-1,-19,15,1.4,'#2563eb')}<path d="M3,-17 v10 M6,-17 v10" stroke="#9ca3af" stroke-width=".4"/>${R(2.4,-7,4.2,1,'#dc2626')}</g>`+
    `<g transform="translate(36 36)">${R(0,-16,10,16,'#facc15')}${P('M-1,-16 L5,-22 L11,-16Z','#ef4444')}${P('M10,-12 q8,2 12,12 h-4 q-3,-8 -8,-9Z','#22c55e')}${[...Array(4)].map((_,i)=>R(-3,-14+i*4,3,.8,'#92400e')).join('')}</g>`+kid(20,40,'#a855f7','#f1c27d',.8)+kid(54,40,'#ef4444','#8d5524',.8),
  scholar2:()=>G.edu().replace('<rect width="64" height="48" fill="#fefce8"/>','<rect width="64" height="48" fill="#ecfdf5"/>')+R(40,36,20,8,'#16a34a','rx="1"')+T('$ SCHOLARSHIP',50,41.2,'#fff',2.2),
  field2:()=>sky()+R(0,20,64,28,'url(#a2grass)')+[...Array(9)].map((_,i)=>`<path d="M${f(6+i*6.5)},20 L${f(-6+i*9.5)},48" stroke="#fff" stroke-width=".6" opacity=".9"/>`).join('')+P('M0,20 h64 v2 h-64Z','#fff')+
    `<g transform="translate(32 20)">${R(-.6,-12,1.2,12,'#facc15')}${R(-6,-12,12,1,'#facc15')}${R(-6,-18,1,6,'#facc15')}${R(5,-18,1,6,'#facc15')}</g>`+T('YOUTH LEAGUE',32,6,'#065f46',3.4)+kid(16,42,'#2563eb','#8d5524',.9)+kid(46,40,'#dc2626','#f1c27d',.9),
  lights:()=>`<rect width="64" height="48" fill="url(#a2night)"/>`+stars(10)+R(0,26,64,22,'url(#a2grass)')+[...Array(7)].map((_,i)=>`<path d="M${f(6+i*9)},26 L${f(-8+i*13)},48" stroke="#fff" stroke-width=".5" opacity=".8"/>`).join('')+
    [6,58].map(x=>R(x-.7,4,1.4,24,'#9ca3af')+R(x-5,2,10,5,'#e5e7eb')+[...Array(6)].map((_,i)=>C(x-3.6+(i%3)*3.6,3.6+Math.floor(i/3)*2,.9,'#fef9c3')).join('')+P(`M${x-5},7 L${x<32?40:24},40 L${x<32?20:44},40Z`,'#fef9c3','opacity=".12"')).join('')+T('FRIDAY NIGHT',32,20,'#fde68a',4),
  rec:()=>sky()+grass(40)+shadow(32,41,28,1.2,.2)+R(6,16,52,24,'#e0e7ff','stroke="#4338ca" stroke-width=".6"')+`<path d="M4,16 q28,-14 56,0Z" fill="#4338ca"/>`+T('COMMUNITY REC CENTER',32,21.6,'#312e81',2.8)+
    [...Array(4)].map((_,i)=>win(9+i*12,25,7,5)).join('')+door(28,32,8,8,'#312e81')+R(42,34,14,6,'#38bdf8')+`<path d="M42,36 q3,-1.4 7,0 t7,0" stroke="#fff" stroke-width=".5" fill="none"/>`+kid(14,44,'#f97316','#8d5524',.8)+kid(50,46,'#22c55e','#f1c27d',.8),
  lib:()=>sky()+grass(40)+shadow(32,41,28,1.2,.2)+R(8,18,48,22,'#e7e5e4','stroke="#78716c" stroke-width=".5"')+P('M4,18 L32,6 L60,18Z','#d6d3d1','stroke="#78716c" stroke-width=".5"')+R(6,17,52,2,'#a8a29e')+
    [12,20,28,36,44,52].map(x=>R(x-1.2,20,2.4,18,'#f5f5f4','stroke="#a8a29e" stroke-width=".3"')).join('')+R(28,30,8,10,'#78350f')+R(4,38,56,2,'#a8a29e')+T('LIBRARY',32,14.6,'#57534e',3.2)+T('YOUR NAME WING',32,44.8,'#fff',2.6),
  gallery:()=>`<rect width="64" height="48" fill="#fafaf9"/>`+R(0,38,64,10,'url(#a2wood)')+
    [[6,8,14,18,'#1d4ed8'],[24,10,16,12,'#dc2626'],[44,6,14,22,'#16a34a']].map(([x,y,w,h,c],i)=>R(x-1,y-1,w+2,h+2,'#d4a017')+R(x,y,w,h,'#fef3c7')+[...Array(3)].map((_,k)=>C(x+w*(.25+k*.25),y+h*(.3+(k%2)*.35),Math.min(w,h)*(.12+k*.04),[c,'#facc15','#7c3aed'][k],'opacity=".85"')).join('')+`<path d="M${x+w/2-6},${y-6} l6,5 l6,-5" stroke="#9ca3af" stroke-width=".3" fill="none"/>`).join('')+
    R(22,30,20,2.4,'#111827')+T('YOUR NAME GALLERY',32,31.8,'#fde68a',1.8)+kid(54,46,'#475569','#e0ac69',.8),
  wing:()=>G.kids().replace(/<path transform[^>]*>/g,'')+R(14,6,36,6,'#0f766e','rx="1"')+T('YOUR NAME WING',32,10.4,'#fff',3),
  research:()=>sky()+grass(40)+R(4,14,56,26,'#cbd5e1','stroke="#475569" stroke-width=".5"')+[...Array(3)].map((_,r)=>[...Array(7)].map((_,c)=>R(7+c*7.6,17+r*7,5.6,5,'url(#a2glass)')).join('')).join('')+
    `<path d="M44,14 a8,8 0 0 1 16,0Z" fill="#e5e7eb" stroke="#475569" stroke-width=".4"/>`+R(50,8,1,6,'#475569')+R(16,8,30,5,'#0f172a','rx="1"')+T('RESEARCH CENTER',31,11.6,'#67e8f9',2.6)+
    `<g transform="translate(12 44)">${P('M-2,-10 h4 v4 l4,8 h-12 l4,-8Z','#a5f3fc','stroke="#0e7490" stroke-width=".4"')}${P('M-5.4,-1 h10.8 l1.4,2.4 h-13.6Z','#22d3ee')}</g>`,
  stad:()=>sky()+R(0,30,64,18,'url(#a2grass)')+`<path d="M2,30 q30,-26 60,0 v4 h-60Z" fill="#9ca3af"/>`+[...Array(5)].map((_,r)=>`<path d="M${6+r*3},${30-r*3.4} q${26-r*3},${-14+r*2} ${52-r*6},0" stroke="${['#dc2626','#f8fafc','#1d4ed8','#f8fafc','#dc2626'][r]}" stroke-width="1.6" fill="none"/>`).join('')+
    [8,56].map(x=>R(x-.6,4,1.2,20,'#6b7280')+R(x-3,2,6,3,'#e5e7eb')).join('')+R(14,36,36,6,'#1e3a8a','rx="1"')+T('YOUR NAME FIELD',32,40.4,'#fff',3),
  childh:()=>G.kids().replace('#f8fafc','#fdf2f8')+R(14,6,36,6,'#db2777','rx="1"')+T('YOUR NAME HOSPITAL',32,10.4,'#fff',2.6)
};
/* ---------------- COMPANY ICONS (stocks and startups) ---------------- */
const badge=(bg,inner)=>`<rect width="64" height="48" rx="8" fill="${bg}"/><rect width="64" height="24" rx="8" fill="#fff" opacity=".12"/>${inner}`;
const ICON={
  bank:()=>badge('#1e3a8a',P('M14,20 L32,8 L50,20Z','#e5e7eb')+[18,26,34,42].map(x=>R(x,22,4,14,'#e5e7eb')).join('')+R(12,36,40,4,'#e5e7eb')+T('$',32,18.4,'#1e3a8a',7)),
  power:()=>badge('#ca8a04',P('M34,4 L18,26 h10 l-4,18 l20,-26 h-10 l4,-14Z','#fff')),
  water:()=>badge('#0284c7',`<path d="M32,6 q-14,18 -10,28 q10,12 20,0 q4,-10 -10,-28Z" fill="#e0f2fe"/><path d="M27,30 q2,5 7,5" stroke="#0284c7" stroke-width="1.4" fill="none"/>`),
  rail:()=>badge('#334155',R(12,12,40,20,'#e5e7eb','rx="3"')+R(16,15,10,7,'url(#a2glass)')+R(30,15,10,7,'url(#a2glass)')+R(44,15,4,7,'url(#a2glass)')+wheel(20,35,3.4)+wheel(44,35,3.4)+R(6,40,52,1.4,'#94a3b8')),
  ship:()=>badge('#0f766e',P('M8,30 h48 l-6,10 h-36Z','#e5e7eb')+[...Array(4)].map((_,i)=>R(14+i*9,20,8,10,['#ef4444','#facc15','#3b82f6','#22c55e'][i])).join('')+`<path d="M4,42 q7,-3 14,0 t14,0 t14,0 t14,0" stroke="#99f6e4" stroke-width="1" fill="none"/>`),
  retail:()=>badge('#be123c',`<path d="M18,16 h28 l-3,24 h-22Z" fill="#fff"/><path d="M24,16 q0,-10 8,-10 q8,0 8,10" stroke="#fff" stroke-width="2" fill="none"/>`+T('SALE',32,32,'#be123c',5)),
  food:()=>badge('#15803d',C(32,26,13,'#fff')+C(32,26,10,'#bbf7d0')+`<path d="M27,20 q5,8 10,0" stroke="#15803d" stroke-width="1" fill="none"/>`+C(28,29,2.2,'#ef4444')+C(35,30,2.4,'#f97316')+`<path d="M32,8 q4,-4 8,-2 q-2,4 -8,2Z" fill="#86efac"/>`),
  health:()=>badge('#dc2626',R(26,10,12,28,'#fff','rx="2"')+R(18,18,28,12,'#fff','rx="2"')),
  pharma:()=>badge('#7c3aed',`<g transform="rotate(-35 32 24)">${R(16,18,32,12,'#fff','rx="6"')}${R(32,18,16,12,'#f0abfc','rx="6"')}${R(32,18,4,12,'#f0abfc')}</g>`+C(46,12,2,'#fff')+C(18,38,1.6,'#fff')),
  bio:()=>badge('#0d9488',[...Array(10)].map((_,i)=>{const y=6+i*3.8,a=Math.sin(i*.8)*10;return `<path d="M${f(32-a)},${f(y)} L${f(32+a)},${f(y)}" stroke="#ccfbf1" stroke-width="1.2"/>`}).join('')+`<path d="M22,6 q20,9 0,18 t0,18 M42,6 q-20,9 0,18 t0,18" stroke="#fff" stroke-width="1.6" fill="none"/>`),
  tech:()=>badge('#2563eb',`<path d="M18,32 a8,8 0 0 1 1,-16 a11,11 0 0 1 21,-2 a9,9 0 0 1 6,18Z" fill="#fff"/>`+T('&lt;/&gt;',32,29,'#2563eb',7)),
  chip:()=>badge('#1f2937',R(20,12,24,24,'#4b5563','rx="2"')+R(25,17,14,14,'#d4a017','rx="1"')+[...Array(5)].map((_,i)=>R(22+i*4.4,7,1.6,5,'#d1d5db')+R(22+i*4.4,36,1.6,5,'#d1d5db')+R(15,14+i*4.4,5,1.6,'#d1d5db')+R(44,14+i*4.4,5,1.6,'#d1d5db')).join('')),
  auto:()=>badge('#0f172a',`<path d="M8,32 q0,-7 7,-8 l6,-7 h20 l7,7 q8,1 8,8Z" fill="#ef4444"/>`+R(23,18,16,6,'url(#a2glass)')+wheel(18,33,4.4)+wheel(46,33,4.4)+`<path d="M50,10 l-3,6 h3 l-2,5" stroke="#facc15" stroke-width="1.2" fill="none"/>`),
  media:()=>badge('#9333ea',R(10,12,44,26,'#1e1b4b','rx="2"')+P('M28,18 L40,25 L28,32Z','#fff')+R(24,40,16,2,'#e9d5ff','rx="1"')),
  space:()=>badge('#0b1026',stars(10)+`<g transform="rotate(35 32 24)"><path d="M32,6 q7,8 7,20 h-14 q0,-12 7,-20Z" fill="#e5e7eb"/>${C(32,18,2.6,'#60a5fa')}${P('M25,22 l-5,8 h5Z','#ef4444')}${P('M39,22 l5,8 h-5Z','#ef4444')}${P('M28,26 h8 l-4,10Z','#f97316')}</g>`),
  crypto:()=>badge('#f59e0b',C(32,24,15,'#fde68a')+C(32,24,12,'#fbbf24','stroke="#b45309" stroke-width=".8"')+T('₿',32,30.4,'#92400e',16)),
  mining:()=>badge('#78350f',P('M8,40 L22,22 L30,30 L40,16 L56,40Z','#a8a29e')+`<g transform="translate(36 20) rotate(30)">${R(-1,0,2,16,'#d6d3d1')}${P('M-9,0 q9,-6 18,0 l-2,2 q-7,-4 -14,0Z','#9ca3af')}</g>`+[[16,36],[24,32],[44,34]].map(([x,y])=>P(`M${x},${y} l2,-2 l2,2 l-2,2Z`,'#fde68a')).join('')),
  energy:()=>badge('#16a34a',C(20,16,7,'#fde047')+[...Array(8)].map((_,i)=>`<path d="M20,16 l${f(Math.cos(i*.8)*11)},${f(Math.sin(i*.8)*11)}" stroke="#fde047" stroke-width=".8"/>`).join('')+P('M28,40 l6,-16 h16 l-6,16Z','#1e3a8a','stroke="#93c5fd" stroke-width=".6"')+`<path d="M31,32 h16 M37,24 l-5,16 M43,24 l-5,16" stroke="#93c5fd" stroke-width=".5"/>`+`<g transform="translate(52 22)">${R(-.6,0,1.2,18,'#f8fafc')}${P('M0,0 l-1,-9 l2,0Z M0,0 l8,4 l-1,1.6Z M0,0 l-7,5 l-.8,-1.6Z','#f8fafc')}</g>`),
  insure:()=>badge('#475569',`<path d="M32,6 l14,5 v10 q0,12 -14,20 q-14,-8 -14,-20 v-10Z" fill="#e5e7eb"/><path d="M26,23 l4,4 l8,-9" stroke="#16a34a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
  tools:()=>badge('#57534e',`<g transform="rotate(-40 32 24)">${R(30,10,4,30,'#a16207')}${R(22,6,20,8,'#9ca3af','rx="1"')}</g><g transform="rotate(40 32 24)">${R(31,12,2,26,'#d6d3d1')}${C(32,12,5,'none','stroke="#d6d3d1" stroke-width="3"')}</g>`),
  audio:()=>badge('#111827',`<path d="M16,30 v-6 a16,16 0 0 1 32,0 v6" stroke="#e5e7eb" stroke-width="2.4" fill="none"/>`+R(12,28,8,12,'#ef4444','rx="2"')+R(44,28,8,12,'#ef4444','rx="2"')),
  shoes:()=>badge('#ea580c',`<path d="M10,32 q0,-10 8,-10 l8,6 q14,2 24,6 q4,2 4,6 h-44Z" fill="#fff"/>`+R(10,36,44,4,'#111827','rx="1"')+`<path d="M26,28 l4,-3 M30,29 l4,-3" stroke="#ea580c" stroke-width="1"/>`),
  drink:()=>badge('#14532d',R(24,8,16,32,'url(#a2silver)','rx="3"')+R(24,14,16,20,'#22c55e')+P('M33,15 l-5,9 h4 l-2,8 l7,-11 h-4 l3,-6Z','#fff')),
  social:()=>badge('#db2777',R(12,10,32,20,'#fff','rx="6"')+P('M18,30 l-2,8 l8,-8Z','#fff')+[20,28,36].map(x=>C(x,20,2,'#db2777')).join('')+heart(48,34,1.4,'#fff')),
  paper:()=>badge('#0ea5e9',P('M10,28 L54,12 L36,40 L30,30Z','#fff')+P('M30,30 L54,12 L34,32Z','#bae6fd')),
  pay:()=>badge('#059669',R(12,12,40,26,'#fff','rx="3"')+R(12,17,40,5,'#064e3b')+R(16,28,10,4,'#facc15','rx="1"')+T('$',44,34,'#059669',8)),
  fit:()=>badge('#e11d48',R(10,20,6,10,'#fff','rx="1.4"')+R(48,20,6,10,'#fff','rx="1.4"')+R(16,23,32,4,'#fff')+R(7,22,3,6,'#fff','rx="1"')+R(54,22,3,6,'#fff','rx="1"')),
  ride:()=>badge('#111827',`<path d="M32,6 a10,10 0 0 1 10,10 q0,8 -10,20 q-10,-12 -10,-20 a10,10 0 0 1 10,-10Z" fill="#facc15"/>`+C(32,16,4,'#111827')+R(10,40,44,2,'#facc15','opacity=".5"')),
  learn:()=>badge('#4338ca',`<path d="M10,36 q11,-4 22,0 q11,-4 22,0 v-22 q-11,-4 -22,0 q-11,-4 -22,0Z" fill="#fff"/><path d="M32,14 v22" stroke="#4338ca" stroke-width="1"/>`),
  farm:()=>badge('#65a30d',R(0,32,64,16,'#a16207','rx="0"')+[8,20,32,44,56].map(x=>`<path d="M${x},32 v-12" stroke="#bbf7d0" stroke-width="1.2"/><ellipse cx="${x-3}" cy="22" rx="3" ry="1.4" fill="#bbf7d0" transform="rotate(-30 ${x-3} 22)"/><ellipse cx="${x+3}" cy="25" rx="3" ry="1.4" fill="#bbf7d0" transform="rotate(30 ${x+3} 25)"/>`).join('')+C(52,10,4,'#fde047')),
  drone:()=>badge('#0369a1',R(24,20,16,8,'#e5e7eb','rx="2"')+`<path d="M24,22 L14,14 M40,22 L50,14 M24,26 L14,34 M40,26 L50,34" stroke="#e5e7eb" stroke-width="1.4"/>`+[[14,14],[50,14],[14,34],[50,34]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="1.4" fill="#bae6fd"/>`).join('')+C(32,29,2,'#0f172a')),
  game:()=>badge('#7c3aed',`<path d="M12,34 q0,-12 10,-12 h20 q10,0 10,12 q0,6 -6,6 q-4,0 -6,-4 h-16 q-2,4 -6,4 q-6,0 -6,-6Z" fill="#fff"/>`+R(18,27,8,2.4,'#7c3aed')+R(20.8,24.2,2.4,8,'#7c3aed')+C(42,26,1.6,'#ef4444')+C(46,30,1.6,'#22c55e')),
  home:()=>badge('#0891b2',P('M12,24 L32,8 L52,24Z','#fff')+R(17,24,30,16,'#fff')+R(28,30,8,10,'#0891b2')+R(19,27,6,5,'#bae6fd')+R(39,27,6,5,'#bae6fd')),
  mind:()=>badge('#8b5cf6',`<path d="M32,40 v-8 q-12,0 -12,-12 q0,-12 12,-12 q12,0 12,12 q0,12 -12,12" fill="#ede9fe"/>`+`<path d="M26,18 q6,-4 12,0 M26,24 q6,4 12,0" stroke="#8b5cf6" stroke-width="1.2" fill="none"/>`+heart(32,21,.8,'#f472b6')),
  cart:()=>badge('#ea580c',`<path d="M8,12 h8 l6,20 h26 l4,-14 h-32" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`+C(24,38,3,'#fff')+C(44,38,3,'#fff')+C(30,20,2.4,'#86efac')+C(38,22,2.4,'#fca5a5')),
  cast:()=>badge('#b91c1c',R(26,8,12,20,'#fff','rx="6"')+`<path d="M20,22 q0,12 12,12 q12,0 12,-12 M32,34 v6 M26,40 h12" stroke="#fff" stroke-width="2" fill="none"/>`),
  grid:()=>badge('#ca8a04',`<g transform="translate(32 8)">${P('M0,0 l-10,32 h20Z','none','stroke="#fff" stroke-width="1.6"')}<path d="M-14,6 h28 M-12,14 h24" stroke="#fff" stroke-width="1.6"/></g>`+P('M46,22 l-4,8 h4 l-2,8 l8,-11 h-4 l3,-5Z','#fff')),
  holdings:()=>badge('#334155',`<path d="M12,38 L24,26 L32,32 L50,12" stroke="#4ade80" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+P('M44,12 h8 v8Z','#4ade80')),
  hyperloop:()=>badge('#0f172a',R(4,20,56,10,'#334155','rx="5"')+R(16,21.6,30,6.8,'#e5e7eb','rx="3.4"')+`<path d="M4,34 h10 M18,36 h14" stroke="#38bdf8" stroke-width="1.2"/>`)
};
const RULES=[[/bank|trust|savings|capital|financial|crescent capital|sterling/i,'bank'],[/insurance|shield/i,'insure'],[/power|gas & electric|grid|utilit|electric/i,'power'],[/water/i,'water'],[/rail|freight|transport|logistics|trucking/i,'rail'],[/shipping|\bship/i,'ship'],
  [/stores|mart|outfitters|goods|retail|brands/i,'retail'],[/foods?|kitchens|farms|farm|grocery|cart/i,'food'],[/pharma|therapeutics|labs?$/i,'pharma'],[/genomics|cures|cell|bio/i,'bio'],[/health|meridian|hospital/i,'health'],
  [/software|systems|cloud|data|tech/i,'tech'],[/semiconductor|micro|silicon|circuits|chip/i,'chip'],[/motors|automotive|drive|\bev\b/i,'auto'],[/media|studios|networks|pictures|social|flicker/i,'media'],
  [/aerospace|orbital|launch|space|rocket|moon/i,'space'],[/coin|chain|ledger|token|crypto/i,'crypto'],[/mining|minerals|resources|metals|draco/i,'mining'],[/solar|wind|fusion|hydrogen|energy(?! drink)/i,'energy'],
  [/tools|ironclad/i,'tools'],[/audio/i,'audio'],[/shoes|sneaker/i,'shoes'],[/drink/i,'drink'],[/paper/i,'paper'],[/hyperloop/i,'hyperloop'],[/holdings/i,'holdings']];
const SU={pay:'pay',health:'health',fit:'fit',ride:'ride',learn:'learn',farm:'farm',drone:'drone',chain:'crypto',play:'game',home:'home',ship:'ship',mind:'mind',cart:'cart',cast:'cast',grid:'grid'};
function iconKey(name,what){const s=String(name||'')+' '+String(what||'');const m=String(name||'').toLowerCase().match(/(pay|health|fit|ride|learn|farm|drone|chain|play|home|ship|mind|cart|cast|grid)$/);if(m&&/^(hyper|nova|quantum|pixel|rocket|spark|loop|pulse|echo|vertex|orbit|bolt|zen|atlas|lumen)/i.test(name))return SU[m[1]];
  for(const [re,k] of RULES)if(re.test(s))return k;return 'holdings'}
const wrap=(inner,w)=>`<svg viewBox="0 0 64 48" width="${w}" height="${Math.round(w*0.75)}" aria-hidden="true" style="flex:none;border-radius:8px;display:block">${PF.ART2_DEFS||''}${inner}</svg>`;
const safe=fn=>{try{return fn()}catch(e){return ''}};
PF.ART2.Kids=K;
PF.bizSVG=(k,w=64)=>B[k]?wrap(safe(B[k]),w):'';
PF.giveSVG=(k,w=64)=>G[k]?wrap(safe(G[k]),w):'';
PF.coSVG=(name,what,w=40)=>{const k=iconKey(name,what);return wrap(safe(ICON[k]||ICON.holdings),w)};
PF.ART5={K,B,G,ICON,iconKey};
})();
