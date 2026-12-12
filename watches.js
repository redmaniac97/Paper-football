/* The watch counter: 100+ watches from made-up makers, from haute horlogerie down to everyday beaters.
   Each gets its own drawn picture (case, bezel, dial, hands, strap, complications). Brands are ranked fanciest first
   so the shop can sort by brand. */
(function(){const R=window.PF&&PF.R;if(!R||!R.SHOP||!R.SHOP.Watches)return;
/* [brand, tier note, case metals, look] fanciest first */
const BRANDS=[['Atelier Lumen','one-off ateliers'],['Patrion','haute horlogerie'],['Vachelle','haute horlogerie'],['Lumière Genève','haute horlogerie'],['Royce-Audin','luxury sport'],['Jacobi','iced-out luxury'],
  ['Rolance','luxury'],['Ombrega','luxury'],['Breitmann','pilot luxury'],['Tagliano','racing luxury'],['Oceanis','dive luxury'],['Tudoria','entry luxury'],['Kronsberg','German craft'],
  ['Seikon','Japanese craft'],['Citrine','everyday'],['Harlow','everyday'],['Pomme','smart'],['Timeport','everyday'],['Tamaro','digital'],['Kidzo','kids']];
const RANK=Object.fromEntries(BRANDS.map((b,i)=>[b[0],i]));
/* [key, brand, model, price, style, metal, dial, strap, extra, blurb] */
const W=[
 ['al_orrery','Atelier Lumen','Orrery Celeste',3.2e6,'round','plat','#0b1d3a','leather','orrery','A tiny solar system turns on the dial. Three exist.'],
 ['al_minute','Atelier Lumen','Sonnerie Grande',2.6e6,'round','rose','#f5f0e6','leather','tourb','Chimes the hours like a cathedral bell.'],
 ['al_enamel','Atelier Lumen','Émail Grand Feu',1.4e6,'round','gold','#1e3a8a','leather','plain','Hand-fired enamel dial, a year in the making.'],
 ['pa_perp','Patrion','Perpetual Calendar 5320',1.1e6,'round','plat','#f8fafc','leather','perp','Knows leap years until 2100.'],
 ['pa_nautic','Patrion','Nautica 5711',180000,'cushion','steel','#1e3a8a','bracelet','plain','The waitlist watch everyone wants.'],
 ['pa_aqua','Patrion','Aquanaut Flash',95000,'cushion','steel','#111827','rubber','plain','Tropical strap, serious pedigree.'],
 ['pa_cala','Patrion','Calatrava Classic',45000,'round','gold','#fafaf9','leather','plain','The definition of a dress watch.'],
 ['pa_tourb','Patrion','Tourbillon Celestial',850000,'round','rose','#0f172a','leather','tourb','A spinning cage you can watch for hours.'],
 ['pa_world','Patrion','World Time 5231',140000,'round','gold','#0e7490','leather','gmt','Every time zone on one dial.'],
 ['va_over','Vachelle','Overseas Ultra-Thin',90000,'round','steel','#1d4ed8','bracelet','plain','Thinner than two coins.'],
 ['va_patri','Vachelle','Patrimony Moon',62000,'round','rose','#f8fafc','leather','moon','A moon phase for the romantics.'],
 ['va_squel','Vachelle','Squelette Openworked',150000,'round','gold','#000000','leather','skel','You can see every gear.'],
 ['va_hist','Vachelle','Historique 1955',38000,'round','gold','#e7e5e4','leather','plain','A reissue of a classic.'],
 ['va_trad','Vachelle','Traditionnelle Tourbillon',320000,'round','plat','#e5e7eb','leather','tourb','Old-school craft, new-school price.'],
 ['lg_rev','Lumière Genève','Reverso Duetto',24000,'rect','steel','#f8fafc','leather','plain','Flips over to show a second face.'],
 ['lg_master','Lumière Genève','Master Ultra Thin',14000,'round','steel','#e2e8f0','leather','plain','Quiet luxury.'],
 ['lg_polaris','Lumière Genève','Polaris Memovox',19000,'round','steel','#0f172a','rubber','plain','Has an alarm that buzzes on your wrist.'],
 ['lg_gyro','Lumière Genève','Gyrotourbillon',480000,'round','plat','#0b1d3a','leather','tourb','A tourbillon inside a tourbillon.'],
 ['lg_rendez','Lumière Genève','Rendez-Vous Diamond',36000,'round','rose','#f5f0e6','leather','diam','Diamond bezel, night-and-day dial.'],
 ['ra_oak','Royce-Audin','Oak Jumbo',85000,'octa','steel','#1e3a8a','bracelet','plain','Eight screws, one legend.'],
 ['ra_oakgold','Royce-Audin','Oak Solid Gold',160000,'octa','gold','#ca8a04','bracelet','plain','Heavy in the best way.'],
 ['ra_offsh','Royce-Audin','Oak Offshore Chrono',55000,'octa','black','#111827','rubber','chrono','Big, loud and built for courtside.'],
 ['ra_concept','Royce-Audin','Concept Flying Tourbillon',420000,'octa','titan','#1f2937','rubber','skel','Looks like a supercar engine.'],
 ['ra_code','Royce-Audin','Code 11.59',42000,'round','rose','#312e81','leather','plain','A newer shape with an old soul.'],
 ['ja_bill','Jacobi','Billionaire Baguette',3e6,'rect','plat','#e0f2fe','bracelet','iced','Every inch is a diamond.'],
 ['ja_epic','Jacobi','Epic SF24',260000,'round','rose','#0f172a','rubber','iced','Iced bezel, world time.'],
 ['ja_five','Jacobi','Five Time Zone',45000,'round','steel','#111827','leather','gmt','Five cities on one dial. A rap classic.'],
 ['ja_astro','Jacobi','Astronomia Sky',620000,'round','gold','#0b1d3a','leather','orrery','A globe and a tourbillon orbit the dial.'],
 ['ja_ice','Jacobi','Frost Rainbow',180000,'round','gold','#7c3aed','bracelet','iced','Rainbow sapphire bezel.'],
 ['ro_sub','Rolance','Submarine Date',14000,'round','steel','#111827','bracelet','dive','The most copied dive watch ever.'],
 ['ro_subkerm','Rolance','Submarine "Hulk"',22000,'round','steel','#15803d','bracelet','dive','Green dial, green bezel, green with envy.'],
 ['ro_daytona','Rolance','Daytona Panda',38000,'round','steel','#f8fafc','bracelet','chrono','The racing chronograph. Good luck getting one.'],
 ['ro_dtgold','Rolance','Daytona Rainbow',380000,'round','gold','#111827','bracelet','iced','Gem-set bezel, every color.'],
 ['ro_gmt','Rolance','GMT-Master "Pepsi"',24000,'round','steel','#111827','bracelet','pepsi','Red and blue bezel for two time zones.'],
 ['ro_dj','Rolance','Datejust 41',11000,'round','steel','#0e7490','bracelet','plain','The everyday luxury watch.'],
 ['ro_explorer','Rolance','Explorer II',12000,'round','steel','#f8fafc','bracelet','gmt','Built for caves and cliffs.'],
 ['ro_skydw','Rolance','Sky-Dweller',52000,'round','gold','#1e3a8a','bracelet','gmt','Annual calendar and two time zones.'],
 ['ro_dd','Rolance','Day-Date Platinum',75000,'round','plat','#bae6fd','bracelet','plain','The "President". Ice-blue dial only in platinum.'],
 ['om_speed','Ombrega','Speedmaster Moonwatch',8000,'round','steel','#111827','bracelet','chrono','Went to the moon. Really.'],
 ['om_seam','Ombrega','Seamaster Diver 300',6200,'round','steel','#1d4ed8','bracelet','dive','Wave dial, a spy\'s favorite.'],
 ['om_aqua','Ombrega','Aqua Terra',6800,'round','steel','#0f766e','bracelet','plain','The all-rounder.'],
 ['om_conste','Ombrega','Constellation Gold',24000,'round','gold','#fafaf9','bracelet','plain','Claws on the bezel, star on the dial.'],
 ['om_dark','Ombrega','Speedmaster Dark Side',13000,'round','black','#111827','leather','chrono','All black ceramic.'],
 ['om_plo','Ombrega','PloProf 1200',14000,'cushion','titan','#111827','bracelet','dive','A tool for deep-sea divers.'],
 ['br_navi','Breitmann','Navitimer B01',9500,'round','steel','#111827','leather','chrono','A slide rule on your wrist.'],
 ['br_super','Breitmann','Superocean 44',5200,'round','steel','#ea580c','rubber','dive','Bold orange for the beach.'],
 ['br_chrono','Breitmann','Chronomat',8400,'round','steel','#1e3a8a','bracelet','chrono','Rouleaux bracelet, rider tabs.'],
 ['br_avenger','Breitmann','Avenger Night Mission',6000,'round','black','#111827','rubber','chrono','Stealth chronograph.'],
 ['br_premier','Breitmann','Premier Heritage',7800,'round','steel','#f5f0e6','leather','chrono','Vintage-style elegance.'],
 ['ta_carrera','Tagliano','Carrera Chronograph',6300,'round','steel','#f8fafc','leather','chrono','Named for a famous road race.'],
 ['ta_monaco','Tagliano','Monaco Square',7400,'square','steel','#1e3a8a','leather','chrono','The square chrono from a racing movie.'],
 ['ta_aqua','Tagliano','Aquaracer 300',3400,'round','steel','#0e7490','bracelet','dive','Sporty and tough.'],
 ['ta_formula','Tagliano','Formula 1 Quartz',1600,'round','steel','#dc2626','rubber','chrono','Fast-looking, easy-wearing.'],
 ['ta_conn','Tagliano','Connected Calibre',2000,'round','titan','#111827','rubber','smart','A luxury smartwatch.'],
 ['oc_abyss500','Oceanis','Abyss 500 Bronze',4800,'round','bronze','#14532d','leather','dive','Bronze case that ages like a shipwreck.'],
 ['oc_pro','Oceanis','Pro Diver Titanium',3600,'round','titan','#111827','rubber','dive','Rated to 1,000 meters.'],
 ['oc_gmt','Oceanis','Voyager GMT',4200,'round','steel','#1d4ed8','bracelet','pepsi','Ocean blue, two time zones.'],
 ['tu_bb58','Tudoria','Black Bay 58',4100,'round','steel','#111827','bracelet','dive','Vintage dive, modern build.'],
 ['tu_pelagos','Tudoria','Pelagos FXD',4600,'round','titan','#1e3a8a','rubber','dive','Made for navy divers.'],
 ['tu_ranger','Tudoria','Ranger',3200,'round','steel','#111827','leather','plain','Simple field watch with a story.'],
 ['tu_royal','Tudoria','Royal Two-Tone',3900,'round','gold','#f5f0e6','bracelet','plain','A dressy everyday watch.'],
 ['kr_glash','Kronsberg','Glashütte Panorama',8900,'round','steel','#1e3a8a','leather','plain','Off-center dial, German precision.'],
 ['kr_lange','Kronsberg','Lange Grand Date',38000,'round','gold','#f5f0e6','leather','plain','Big date window, hand-engraved.'],
 ['kr_nomos','Kronsberg','Tangente Bauhaus',2100,'round','steel','#fafaf9','leather','plain','Clean design from a design school.'],
 ['kr_sinn','Kronsberg','Pilot 556',1600,'round','steel','#111827','bracelet','plain','Tough tool watch.'],
 ['kr_flieger','Kronsberg','Flieger Type A',1100,'round','steel','#111827','leather','plain','Classic pilot dial.'],
 ['se_grand','Seikon','Grand Snowflake',6200,'round','titan','#f8fafc','bracelet','plain','A dial textured like fresh snow.'],
 ['se_spb','Seikon','Prospex Alpinist',750,'round','steel','#15803d','leather','plain','Green dial for hikers.'],
 ['se_turtle','Seikon','Turtle Diver',450,'cushion','steel','#111827','rubber','dive','Cushion case, cult following.'],
 ['se_presage','Seikon','Presage Cocktail',450,'round','steel','#0e7490','leather','plain','A dial that looks like a cocktail.'],
 ['se_5','Seikon','5 Sports',300,'round','steel','#1e3a8a','bracelet','dive','The classic first automatic.'],
 ['se_astron','Seikon','Astron Solar GPS',1900,'round','titan','#111827','bracelet','gmt','Sets itself by satellite.'],
 ['ci_eco','Citrine','Eco-Drive Promaster',320,'round','steel','#111827','rubber','dive','Charges from any light.'],
 ['ci_skyhawk','Citrine','Skyhawk Pilot',600,'round','steel','#1e3a8a','bracelet','chrono','Radio-controlled pilot watch.'],
 ['ci_chandler','Citrine','Chandler Field',180,'round','steel','#14532d','leather','plain','Weekend watch.'],
 ['ci_axiom','Citrine','Axiom Thin',260,'round','gold','#111827','leather','plain','Super thin, super simple.'],
 ['ha_field2','Harlow','Field Mechanical',550,'round','steel','#111827','leather','plain','Hand-wound, made for the outdoors.'],
 ['ha_khaki','Harlow','Khaki Navy',650,'round','steel','#1e3a8a','rubber','dive','Navy-inspired diver.'],
 ['ha_jazz','Harlow','Jazzmaster',900,'round','steel','#f8fafc','bracelet','plain','Smooth and classy.'],
 ['ha_ventura','Harlow','Ventura Electric',1100,'shield','steel','#111827','leather','plain','A wild triangle-ish shape.'],
 ['po_ultra','Pomme','Wrist Ultra',800,'square','titan','#000000','rubber','smart','Built for marathons and mountains.'],
 ['po_s','Pomme','Wrist Series',400,'square','steel','#000000','rubber','smart','Texts, steps and a heart rate.'],
 ['po_se','Pomme','Wrist SE',250,'square','steel','#000000','rubber','smart','The starter smartwatch.'],
 ['po_herm','Pomme','Wrist Maison Edition',1400,'square','steel','#000000','leather','smart','Smartwatch with a designer strap.'],
 ['tp_weekender','Timeport','Weekender',60,'round','steel','#f8fafc','nylon','plain','The classic budget watch.'],
 ['tp_ironman','Timeport','Ironwoman Sport',70,'round','plastic','#111827','rubber','digital','Lap timer for every workout.'],
 ['tp_expedition','Timeport','Expedition Scout',55,'round','steel','#14532d','nylon','plain','Glows at night.'],
 ['tp_marlin','Timeport','Marlin Hand-Wound',230,'round','steel','#f5f0e6','leather','plain','Retro reissue.'],
 ['tp_q','Timeport','Q Diver',180,'round','steel','#1d4ed8','bracelet','pepsi','Two-tone bezel, battery powered.'],
 ['tm_gshock','Tamaro','G-Rush Square',100,'square','plastic','#111827','rubber','digital','Survives anything.'],
 ['tm_mud','Tamaro','Mud-Rush',300,'square','plastic','#3f6212','rubber','digital','Mud-proof for the trails.'],
 ['tm_gold','Tamaro','Vintage Gold Digital',70,'rect','gold','#111827','bracelet','digital','Retro gold calculator vibes.'],
 ['tm_ana','Tamaro','Ana-Digi Duro',60,'round','steel','#1d4ed8','rubber','dive','Diver with a digital screen.'],
 ['tm_full','Tamaro','Full Metal 5000',550,'square','steel','#111827','bracelet','digital','The tough square, in steel.'],
 ['ki_dino','Kidzo','Dino Time',18,'round','plastic','#16a34a','rubber','kid','A dinosaur points to the hour.'],
 ['ki_space','Kidzo','Space Cadet',22,'round','plastic','#1e3a8a','rubber','kid','Rocket second hand.'],
 ['ki_flash','Kidzo','Light-Up Sprint',25,'round','plastic','#dc2626','rubber','digital','Lights up when you tap it.'],
 ['ki_teach','Kidzo','Learn the Time',20,'round','plastic','#facc15','nylon','kid','Labeled hands for learning.'],
 ['ki_ball','Kidzo','Football Fan',24,'round','plastic','#78350f','rubber','kid','A little football on the dial.'],
 ['ki_smart','Kidzo','Kid Smartwatch',90,'square','plastic','#7c3aed','rubber','smart','Calls home, counts steps.']];
const METAL={steel:['#e5e7eb','#9ca3af'],gold:['#fde68a','#b8860b'],rose:['#fecaca','#b76e79'],plat:['#f1f5f9','#94a3b8'],titan:['#d1d5db','#6b7280'],black:['#4b5563','#111827'],bronze:['#d6a36a','#8b5a2b'],plastic:['#374151','#111827']};
function art(w){const [, , , ,shape,metal,dial,strap,extra]=w,[m1,m2]=METAL[metal]||METAL.steel,cx=32,cy=24,r=13;
  const st=strap==='bracelet'?`<rect x="25" y="0" width="14" height="48" fill="${m2}"/>${[2,8,14,30,36,42].map(y=>`<rect x="25.5" y="${y}" width="13" height="4.5" rx="1" fill="${m1}"/>`).join('')}`:strap==='leather'?`<rect x="26" y="0" width="12" height="48" rx="2" fill="#6b3f1d"/><path d="M27,2 v8 M37,2 v8 M27,38 v8 M37,38 v8" stroke="#a16207" stroke-width=".5" stroke-dasharray="1 1"/>`:strap==='nylon'?`<rect x="26" y="0" width="12" height="48" fill="#14532d"/><rect x="30" y="0" width="4" height="48" fill="#a3a3a3"/>`:`<rect x="26" y="0" width="12" height="48" rx="3" fill="${metal==='plastic'?dial:'#1f2937'}"/>`;
  const caseP=shape==='square'||shape==='rect'?`<rect x="${shape==='rect'?20:18}" y="${shape==='rect'?8:9}" width="${shape==='rect'?24:28}" height="${shape==='rect'?32:30}" rx="${shape==='square'?7:4}" fill="${m2}"/><rect x="${shape==='rect'?21.5:19.5}" y="${shape==='rect'?9.5:10.5}" width="${shape==='rect'?21:25}" height="${shape==='rect'?29:27}" rx="${shape==='square'?6:3}" fill="${m1}"/>`
    :shape==='octa'?`<path d="M23,9 L41,9 L47,15 L47,33 L41,39 L23,39 L17,33 L17,15Z" fill="${m2}"/><path d="M24,10.5 L40,10.5 L45.5,16 L45.5,32 L40,37.5 L24,37.5 L18.5,32 L18.5,16Z" fill="${m1}"/>${[[21,13],[43,13],[21,35],[43,35],[32,10],[32,38],[17.8,24],[46.2,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".8" fill="${m2}"/>`).join('')}`
    :shape==='cushion'||shape==='shield'?`<rect x="17" y="9" width="30" height="30" rx="11" fill="${m2}"/><rect x="18.5" y="10.5" width="27" height="27" rx="10" fill="${m1}"/>`
    :`<circle cx="${cx}" cy="${cy}" r="${r+2.5}" fill="${m2}"/><circle cx="${cx}" cy="${cy}" r="${r+1.3}" fill="${m1}"/>`;
  const rd=shape==='rect'?10:shape==='square'||shape==='octa'||shape==='cushion'||shape==='shield'?11:r;
  const digital=extra==='digital'||extra==='smart';
  let face=digital?`<rect x="${cx-rd+1}" y="${cy-rd*0.75}" width="${(rd-1)*2}" height="${rd*1.5}" rx="${extra==='smart'?4:1.5}" fill="${extra==='smart'?'#000':'#9ca38f'}"/>${extra==='smart'?`<circle cx="${cx-4}" cy="${cy-2}" r="3" fill="none" stroke="#ef4444" stroke-width="1.2"/><circle cx="${cx-4}" cy="${cy-2}" r="1.8" fill="none" stroke="#22c55e" stroke-width="1.2"/><text x="${cx+4}" y="${cy+5}" font-size="6" fill="#fff" font-family="Arial" text-anchor="middle">10:09</text>`:`<text x="${cx}" y="${cy+3}" font-size="8" font-weight="900" fill="#1f2937" font-family="Courier New,monospace" text-anchor="middle">10:09</text>`}`
    :`<circle cx="${cx}" cy="${cy}" r="${rd}" fill="${dial}"/>`;
  const light=['#f8fafc','#fafaf9','#e7e5e4','#e5e7eb','#f5f0e6','#e2e8f0','#e0f2fe','#bae6fd','#facc15'].includes(dial),ink=light?'#1f2937':'#f8fafc';
  if(!digital){if(extra==='dive'||extra==='pepsi'){face=`<circle cx="${cx}" cy="${cy}" r="${rd}" fill="${extra==='pepsi'?'#1d4ed8':'#111827'}"/>${extra==='pepsi'?`<path d="M${cx-rd},${cy} A${rd},${rd} 0 0 1 ${cx+rd},${cy}Z" fill="#dc2626"/>`:''}<circle cx="${cx}" cy="${cy}" r="${rd-2.6}" fill="${dial}"/><path d="M${cx},${cy-rd+0.6} l1.6,2.2 h-3.2Z" fill="#f8fafc"/>`}
    if(extra==='iced'||extra==='diam')face=`<circle cx="${cx}" cy="${cy}" r="${rd}" fill="#e0f2fe"/>${Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2;return `<circle cx="${(cx+Math.sin(a)*(rd-1.3)).toFixed(1)}" cy="${(cy-Math.cos(a)*(rd-1.3)).toFixed(1)}" r="1.1" fill="${extra==='iced'&&i%3===0?['#f43f5e','#f59e0b','#22c55e','#3b82f6','#a855f7'][i%5]:'#ffffff'}" stroke="#7dd3fc" stroke-width=".3"/>`}).join('')}<circle cx="${cx}" cy="${cy}" r="${rd-2.6}" fill="${dial}"/>`;
    const inner=extra==='dive'||extra==='pepsi'||extra==='iced'||extra==='diam'?rd-3.2:rd-1;
    face+=Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2,x1=cx+Math.sin(a)*inner,y1=cy-Math.cos(a)*inner,x2=cx+Math.sin(a)*(inner-(i%3?1.3:2.4)),y2=cy-Math.cos(a)*(inner-(i%3?1.3:2.4));return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${extra==='kid'?['#ef4444','#3b82f6','#22c55e','#f59e0b'][i%4]:ink}" stroke-width="${i%3?0.6:1}"/>`}).join('');
    if(extra==='chrono')face+=[[-4,1.5],[4,1.5],[0,5.5]].map(([dx,dy])=>`<circle cx="${cx+dx}" cy="${cy+dy}" r="2.4" fill="none" stroke="${ink}" stroke-width=".5" opacity=".8"/>`).join('');
    if(extra==='moon')face+=`<circle cx="${cx}" cy="${cy+5}" r="2.6" fill="#0b1d3a"/><circle cx="${cx-0.7}" cy="${cy+5}" r="1.6" fill="#fde68a"/>`;
    if(extra==='perp')face+=[[-4.5,0],[4.5,0],[0,5]].map(([dx,dy])=>`<circle cx="${cx+dx}" cy="${cy+dy}" r="2.1" fill="none" stroke="#1f2937" stroke-width=".4"/>`).join('')+`<circle cx="${cx}" cy="${cy+5}" r="1.2" fill="#1e3a8a"/>`;
    if(extra==='tourb')face+=`<circle cx="${cx}" cy="${cy+5}" r="3.2" fill="#111" stroke="${m2}" stroke-width=".6"/><path d="M${cx-2.5},${cy+5} h5 M${cx},${cy+2.5} v5" stroke="${m1}" stroke-width=".5"/><circle cx="${cx}" cy="${cy+5}" r="1" fill="#dc2626"/>`;
    if(extra==='skel')face+=`<circle cx="${cx-3}" cy="${cy+2}" r="3.5" fill="none" stroke="${m1}" stroke-width=".7" stroke-dasharray="1.2 .6"/><circle cx="${cx+3.5}" cy="${cy-2}" r="2.8" fill="none" stroke="#b8860b" stroke-width=".7" stroke-dasharray="1 .5"/><circle cx="${cx+2}" cy="${cy+5}" r="2" fill="none" stroke="#dc2626" stroke-width=".5"/>`;
    if(extra==='gmt')face+=`<path d="M${cx},${cy} L${cx+6},${cy-6}" stroke="#dc2626" stroke-width=".7"/><path d="M${cx+6},${cy-6} l-.4,1.6 l1.6,-.4Z" fill="#dc2626"/>`;
    if(extra==='orrery')face+=[[0,0,6,'#facc15'],[3,-3,1.2,'#60a5fa'],[-5,2,1,'#f87171'],[2,6,0.9,'#a3e635']].map(([dx,dy,rr,c],i)=>i?`<circle cx="${cx+dx}" cy="${cy+dy}" r="${rr}" fill="${c}"/>`:`<circle cx="${cx}" cy="${cy}" r="1.6" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="#94a3b8" stroke-width=".3"/>`).join('');
    if(extra==='kid')face+=`<text x="${cx}" y="${cy-3}" font-size="5" text-anchor="middle">${{ki_dino:'🦖',ki_space:'🚀',ki_ball:'🏈',ki_teach:'⏰'}[w[0]]||'⭐'}</text>`;
    face+=`<path d="M${cx},${cy} L${cx-4.5},${cy-3.3}" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/><path d="M${cx},${cy} L${cx+5.2},${cy-6.2}" stroke="${ink}" stroke-width=".9" stroke-linecap="round"/><path d="M${cx},${cy+2} L${cx},${cy-(rd-2.5)}" stroke="#dc2626" stroke-width=".4"/><circle cx="${cx}" cy="${cy}" r=".9" fill="${m2}"/>`}
  const crown=`<rect x="${shape==='rect'?44:shape==='square'?46:46.5}" y="${cy-1.6}" width="2.4" height="3.2" rx=".8" fill="${m2}"/>`;
  return `<defs><radialGradient id="wbg${w[0]}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e8f0"/></radialGradient><linearGradient id="wgl${w[0]}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="64" height="48" fill="url(#wbg${w[0]})"/><ellipse cx="32" cy="44" rx="16" ry="2.2" fill="#000" opacity=".12"/>${st}${caseP}${crown}${face}${shape==='round'?`<circle cx="${cx}" cy="${cy}" r="${rd}" fill="url(#wgl${w[0]})"/>`:''}`}
const have=new Set(R.SHOP.Watches.map(x=>x[0]));
W.forEach(w=>{if(have.has(w[0]))return;R.SHOP.Watches.push([w[0],`${w[1]} ${w[2]}`,w[3],w[9]]);PF.ART2=PF.ART2||{};PF.ART2.Watches=PF.ART2.Watches||{};PF.ART2.Watches[w[0]]=()=>art(w)});
if(PF.BRANDED)W.forEach(w=>PF.BRANDED.add(`${w[1]} ${w[2]}`));
/* which brand a watch is (for the old ones too), and how fancy that brand is */
function brandOf(n){n=String(n);let best=null;BRANDS.forEach(([b])=>{if(n.startsWith(b+' ')&&(!best||b.length>best.length))best=b});return best||'Other'}
PF.WATCH={BRANDS,RANK,brandOf,rank:n=>RANK[brandOf(n)]??99};
})();
