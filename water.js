/* Paper Football: more boats and ships for the shop, plus how fast each one cruises on an ocean voyage */
(function(){const PF=window.PF=window.PF||{},G=PF.GEO,R=PF.R;if(!G||!G.BOATS)return;
Object.assign(G.BOATS,{
  pontoon:{spd:12,len:7,pontoon:1,w:2.6},wake:{spd:24,len:7,tower:1,trim:'#0ea5e9'},console:{spd:26,len:9,trim:'#e2e8f0',hull:'#e0f2fe',bottom:'#0c4a6e'},
  cabin:{spd:20,len:12,trim:'#f8fafc',bottom:'#7f1d1d'},houseboat:{spd:6,len:15,w:4.6,hull:'#fef3c7',bottom:'#78350f'},sportfish:{spd:22,len:18,fish:1,tiers:2,bottom:'#0f172a'},
  trimaran:{spd:16,len:16,tri:1,sail:1,tall:1.4},schooner:{spd:10,len:32,sail:1,masts:2,tall:1.0,hull:'#1e3a8a',bottom:'#7f1d1d',stripe:'#facc15'},
  tug:{spd:10,len:24,w:8,hull:'#111827',bottom:'#7f1d1d',stripe:'#f8fafc'},explorer:{spd:15,len:70,tiers:4,hull:'#334155',bottom:'#111827'},
  giga:{spd:15,len:140,tiers:5,hull:'#0f172a',bottom:'#111827',stripe:'#d4af37'},cargo:{spd:14,len:200,ship:1,w:32,hull:'#1f2937',bottom:'#991b1b',stripe:'#f8fafc'},
  cruise:{spd:16,len:300,ship:1,w:38,hull:'#f8fafc',bottom:'#1e3a8a',stripe:'#1d4ed8'}});
/* cruising speed in knots for a long voyage (lake speed is the spd above) */
G.BOAT_KN={jetski:40,bass:35,speed:45,sail:7,cat:9,yacht:24,super:17,pontoon:20,wake:30,console:35,cabin:25,houseboat:6,sportfish:30,trimaran:14,schooner:9,tug:12,explorer:15,giga:18,cargo:18,cruise:20};
if(R&&R.SHOP&&R.SHOP.Boats){const B=R.SHOP.Boats,add=[['pontoon','Pontoon boat',55e3,'A floating living room. Grill, shade and room for twelve.'],['wake','Wakeboard boat',140e3,'Tower, big wake and a sound system.'],['console','Center-console fishing boat',220e3,'Twin outboards. Offshore fishing all day.'],['cabin','Cabin cruiser',600e3,'40 feet with a galley and two berths.'],['houseboat','Houseboat',400e3,'A cottage that floats. Slow and peaceful.'],['sportfish','Sport-fishing yacht',2.5e6,'60 feet, a flybridge and outriggers for marlin.'],['trimaran','Racing trimaran',1.8e6,'Three hulls and huge sails. Very fast in the wind.'],['schooner','Classic two-mast schooner',3.5e6,'105 feet of wood and canvas. A real tall ship.'],['tug','Harbor tugboat',4e6,'Pushes ships ten times its size.'],['explorer','Explorer yacht',3e7,'230 feet with an ice-class hull. Go anywhere on Earth.'],['giga','Gigayacht',5e8,'460 feet. Two helipads, a submarine dock and a beach club.'],['cargo','Container ship',8e7,'650 feet and 2,000 containers. Run your own shipping line.'],['cruise','Cruise ship',1.2e9,'1,000 feet, 16 decks, pools and a theater. Bring everyone.']];
  add.forEach(a=>{if(!B.some(b=>b[0]===a[0]))B.push(a)});B.sort((a,b)=>a[2]-b[2])}
})();
