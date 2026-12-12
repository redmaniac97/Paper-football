/* Accessories: glasses, sunglasses, chains, earrings and hats you can buy and wear on your face picture.
   [key, name, price, blurb, slot, type, color] */
(function(){const R=window.PF&&PF.R;if(!R||!R.SHOP)return;
const LIST=[
 ['ac_readers','Harlow Round Readers',90,'Thin wire frames. Smart and simple.','eye','round','#b8860b'],
 ['ac_rect','Corvan Studio Frames',160,'Bold black rectangles.','eye','rect','#111827'],
 ['ac_tort','Maison Elara Tortoise Frames',420,'Tortoiseshell cat-eye frames.','eye','cat','#7c4a1e'],
 ['ac_sun','Solano Wayfarer Shades',180,'Classic black sunglasses.','eye','sun','#111827'],
 ['ac_avi','Solano Gold Aviators',260,'Gold teardrop aviators.','eye','avi','#d4a017'],
 ['ac_sport','Apex Shield Sport Shades',220,'Wraparound shades for game day.','eye','shield','#1d4ed8'],
 ['ac_lux','Atelier Varo Diamond Shades',18000,'Rimless shades with diamond accents.','eye','luxsun','#e0f2fe'],
 ['ac_studs','Lumière Diamond Studs',4500,'One carat each.','ear','studs','#e0f2fe'],
 ['ac_gstud','Aurum Gold Studs',600,'Small and shiny.','ear','studs','#f5cf1d'],
 ['ac_hoops','Aurum Gold Hoops',900,'Big gold hoops.','ear','hoops','#f5cf1d'],
 ['ac_silver','Argenta Silver Hoops',180,'Everyday silver hoops.','ear','hoops','#d1d5db'],
 ['ac_pearl','Oceanis Pearl Drops',2400,'Classic pearls.','ear','pearl','#f5f5f4'],
 ['ac_chain','Aurum Cuban Link Chain',12000,'Heavy gold Cuban links.','neck','chain','#f5cf1d'],
 ['ac_icechain','Jacobi Frost Iced Chain',95000,'Diamonds all the way around.','neck','ice','#e0f2fe'],
 ['ac_pend','Aurum Jersey Number Pendant',8500,'Your number in gold.','neck','pendant','#f5cf1d'],
 ['ac_pearls','Oceanis Pearl Necklace',6000,'A strand of pearls.','neck','pearls','#f5f5f4'],
 ['ac_silverch','Argenta Rope Chain',350,'Silver rope chain.','neck','chain','#d1d5db'],
 ['ac_cap','Gridiron Co. Team Cap',35,'Your team colors.','head','cap',''],
 ['ac_beanie','Velo Sport Beanie',30,'Warm and cozy.','head','beanie','#1f2937'],
 ['ac_bucket','Off-Grid Bucket Hat',85,'Summer vibes.','head','bucket','#d6c7a1'],
 ['ac_band','Velo Sport Headband',20,'Keeps the sweat out.','head','band','#ffffff'],
 ['ac_durag','Silk Durag',25,'Protects the waves.','head','durag','#111827'],
 ['ac_cowboy','Wrangler Ranch Cowboy Hat',240,'Wide brim, Texas style.','head','cowboy','#8b5a2b'],
 ['ac_fedora','Savile & Rowe Fedora',380,'Old Hollywood class.','head','fedora','#374151'],
 ['ac_tiara','Lumière Diamond Tiara',40000,'For the royals among us.','head','tiara','#e0f2fe']];
R.SHOP.Accessories=LIST.map(a=>[a[0],a[1],a[2],a[3]]);
const art=a=>{const [k,,,,sl,ty,c]=a,col=c||'#2563eb';const bg='<rect width="64" height="48" fill="#f1f5f9"/>';
  if(sl==='eye'){const dark=['sun','avi','shield','luxsun'].includes(ty),lens=dark?(ty==='avi'?'#3f6212':'#111827'):'#dbeafe';const L=(x)=>ty==='rect'?`<rect x="${x-9}" y="18" width="18" height="12" rx="2" fill="${lens}" stroke="${col}" stroke-width="2.4"/>`:ty==='avi'?`<path d="M${x-9},18 h18 q1,12 -9,13 q-10,-1 -9,-13Z" fill="${lens}" stroke="${col}" stroke-width="1.4"/>`:ty==='cat'?`<path d="M${x-10},17 q10,-3 20,1 q-1,11 -10,12 q-9,-1 -10,-13Z" fill="${lens}" stroke="${col}" stroke-width="2.6"/>`:ty==='shield'?`<path d="M${x-11},18 q11,-4 22,0 l-2,10 q-9,3 -18,0Z" fill="${col}" opacity=".85"/>`:`<circle cx="${x}" cy="24" r="8" fill="${lens}" stroke="${col}" stroke-width="${ty==='luxsun'?1:1.8}" ${ty==='luxsun'?'stroke-dasharray="1.5 1"':''}/>`;return bg+L(21)+L(43)+`<path d="M29,22 q3,-2 6,0" stroke="${col}" stroke-width="1.6" fill="none"/>`}
  if(sl==='ear')return bg+(ty==='hoops'?`<circle cx="22" cy="26" r="8" fill="none" stroke="${col}" stroke-width="2.4"/><circle cx="42" cy="26" r="8" fill="none" stroke="${col}" stroke-width="2.4"/>`:ty==='pearl'?`<circle cx="22" cy="28" r="5" fill="${col}" stroke="#d6d3d1"/><circle cx="42" cy="28" r="5" fill="${col}" stroke="#d6d3d1"/>`:`<path d="M22,18 l6,6 l-6,6 l-6,-6Z M42,18 l6,6 l-6,6 l-6,-6Z" fill="${col}" stroke="#7dd3fc"/>`);
  if(sl==='neck')return bg+`<path d="M10,8 Q32,46 54,8" fill="none" stroke="${col}" stroke-width="${ty==='chain'?3.4:2.4}" ${ty==='chain'||ty==='ice'?'stroke-dasharray="3 1.4"':''}/>${ty==='pendant'?`<rect x="26" y="30" width="12" height="12" rx="2" fill="${col}"/><text x="32" y="40" font-size="8" text-anchor="middle" font-weight="900" fill="#78350f">23</text>`:''}${ty==='pearls'?Array.from({length:12},(_,i)=>{const t=i/11,x=10+44*t,y=8+38*4*t*(1-t)*0.68;return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#fafaf9" stroke="#d6d3d1" stroke-width=".4"/>`}).join(''):''}`;
  const hc=col||'#2563eb';return bg+(ty==='cap'?`<path d="M14,30 Q14,12 32,12 Q50,12 50,30Z" fill="#2563eb"/><path d="M40,28 h18 l-2,4 h-16Z" fill="#1d4ed8"/>`:ty==='beanie'?`<path d="M14,34 Q14,10 32,10 Q50,10 50,34Z" fill="${hc}"/><rect x="13" y="30" width="38" height="7" rx="2" fill="#374151"/><circle cx="32" cy="9" r="4" fill="#9ca3af"/>`:ty==='bucket'?`<path d="M18,28 Q20,12 32,12 Q44,12 46,28Z" fill="${hc}"/><path d="M8,30 Q32,22 56,30 L52,34 Q32,28 12,34Z" fill="${hc}" stroke="#a8a29e"/>`:ty==='band'?`<rect x="10" y="20" width="44" height="8" rx="3" fill="${hc}" stroke="#94a3b8"/>`:ty==='durag'?`<path d="M14,30 Q14,10 32,10 Q50,10 50,30Z" fill="${hc}"/><path d="M48,26 q6,8 2,18 M46,28 q8,6 6,16" stroke="${hc}" stroke-width="3" fill="none"/>`:ty==='cowboy'?`<path d="M20,28 Q20,10 32,12 Q44,10 44,28Z" fill="${hc}"/><path d="M4,28 Q32,40 60,28 Q58,34 32,36 Q6,34 4,28Z" fill="${hc}"/>`:ty==='fedora'?`<path d="M18,28 Q18,12 32,14 Q46,12 46,28Z" fill="${hc}"/><rect x="18" y="24" width="28" height="4" fill="#111"/><path d="M8,30 Q32,26 56,30 Q32,36 8,30Z" fill="${hc}"/>`:`<path d="M14,32 L20,18 L26,26 L32,12 L38,26 L44,18 L50,32Z" fill="#cbd5e1" stroke="#94a3b8"/>${[20,32,44].map(x=>`<circle cx="${x}" cy="${x===32?14:20}" r="2" fill="#e0f2fe" stroke="#7dd3fc"/>`).join('')}`)};
PF.ART2=PF.ART2||{};PF.ART2.Accessories={};LIST.forEach(a=>{PF.ART2.Accessories[a[0]]=()=>art(a)});
if(PF.BRANDED)LIST.forEach(a=>PF.BRANDED.add(a[1]));
PF.ACC={LIST,get:k=>LIST.find(a=>a[0]===k)};
})();
