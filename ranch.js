/* Paper Football: horses, stables, farms. The catalogs live here; the 3D world, riding and racing live in firstperson.js.
   Prices are in dollars, speeds in meters per second, time in game days. */
(function(){const PF=window.PF=window.PF||{};
/* 20 horse breeds. spd: top gallop speed (m/s), acc: how fast they get there, sta: stamina (0-1, how well they hold speed over a long race) */
const HORSES=[
 {k:'thoroughbred',n:'Thoroughbred',col:'#7c3f1d',mane:'#1c1917',price:85000,spd:19.2,acc:4.6,sta:0.82,h:1.65,d:'Bred for the racetrack. The fastest horse over a mile.'},
 {k:'quarter',n:'American Quarter Horse',col:'#a0522d',mane:'#3f2a1a',price:28000,spd:19.8,acc:5.6,sta:0.6,h:1.5,d:'Explosive over a quarter mile, then it fades.'},
 {k:'arabian',n:'Arabian',col:'#d6d3d1',mane:'#e7e5e4',price:60000,spd:17.6,acc:4.4,sta:0.97,h:1.5,d:'One of the oldest breeds, from the Arabian Peninsula. Never runs out of breath.'},
 {k:'akhalteke',n:'Akhal-Teke',col:'#c8a165',mane:'#a07a3f',price:120000,spd:18.6,acc:4.6,sta:0.92,h:1.58,d:'The golden horse of Turkmenistan. Its coat shines like metal.'},
 {k:'standardbred',n:'Standardbred',col:'#5b3a1e',mane:'#1c1917',price:22000,spd:16.2,acc:4.0,sta:0.85,h:1.55,d:'A harness racer. Steady at a fast trot.'},
 {k:'appaloosa',n:'Appaloosa',col:'#efe6d8',mane:'#57534e',spots:'#3f2a1a',price:12000,spd:16.4,acc:4.2,sta:0.75,h:1.52,d:'Spotted coat, tough and friendly.'},
 {k:'paint',n:'American Paint Horse',col:'#f5f5f4',mane:'#1c1917',spots:'#7c3f1d',price:14000,spd:17.0,acc:4.8,sta:0.7,h:1.52,d:'Big patches of color and quarter-horse speed.'},
 {k:'morgan',n:'Morgan',col:'#4a2511',mane:'#1c1917',price:11000,spd:15.6,acc:4.0,sta:0.8,h:1.5,d:'Compact and willing. Great for trail rides.'},
 {k:'mustang',n:'Mustang',col:'#8b5a2b',mane:'#2b1d12',price:3500,spd:16.0,acc:4.4,sta:0.86,h:1.45,d:'Wild-born and sure-footed.'},
 {k:'andalusian',n:'Andalusian',col:'#e7e5e4',mane:'#d6d3d1',price:45000,spd:15.4,acc:3.8,sta:0.8,h:1.58,d:'The proud horse of Spain, with a long flowing mane.'},
 {k:'friesian',n:'Friesian',col:'#111111',mane:'#0a0a0a',price:40000,spd:15.0,acc:3.6,sta:0.75,h:1.65,d:'Jet black with feathered hooves. Looks like a movie horse.'},
 {k:'hanoverian',n:'Hanoverian',col:'#6b3a1e',mane:'#2b1d12',price:55000,spd:16.4,acc:4.0,sta:0.82,h:1.68,d:'A German warmblood. A jumping and dressage star.'},
 {k:'lipizzaner',n:'Lipizzaner',col:'#f1f5f9',mane:'#e2e8f0',price:50000,spd:15.0,acc:3.8,sta:0.8,h:1.55,d:'The white dancing horses of Vienna.'},
 {k:'tennessee',n:'Tennessee Walking Horse',col:'#3f2a1a',mane:'#1c1917',price:9000,spd:14.6,acc:3.6,sta:0.85,h:1.55,d:'The smoothest ride there is.'},
 {k:'marwari',n:'Marwari',col:'#9a6b3f',mane:'#3f2a1a',price:30000,spd:16.6,acc:4.4,sta:0.86,h:1.55,d:'From Rajasthan, with ears that curl in to touch.'},
 {k:'icelandic',n:'Icelandic Horse',col:'#b08d57',mane:'#f5f5f4',price:15000,spd:13.8,acc:3.8,sta:0.9,h:1.35,d:'Small, hardy, and has a fifth gait called the tölt.'},
 {k:'clydesdale',n:'Clydesdale',col:'#6b3a1e',mane:'#1c1917',feather:'#f8fafc',price:25000,spd:12.0,acc:2.8,sta:0.7,h:1.8,d:'A gentle giant. Pulls a wagon of anything.'},
 {k:'shire',n:'Shire',col:'#1f1a17',mane:'#0a0a0a',feather:'#f8fafc',price:22000,spd:11.4,acc:2.6,sta:0.7,h:1.85,d:'The tallest horse breed in the world.'},
 {k:'percheron',n:'Percheron',col:'#9ca3af',mane:'#6b7280',price:18000,spd:12.4,acc:2.8,sta:0.75,h:1.75,d:'A big gray draft horse from France.'},
 {k:'shetland',n:'Shetland Pony',col:'#8b5a2b',mane:'#f5f5f4',price:2500,spd:10.0,acc:3.4,sta:0.8,h:1.0,d:'Tiny, fluffy and very stubborn. Kids love it.'}];
const STABLE={price:350000,stalls:20,name:'Horse stable and paddocks'};
const FARM={price:{small:650000,mid:1200000},acres:{small:80,mid:160},name:'Farm'};
/* 30 farm animals. inc: dollars a day each (milk, eggs, wool, honey...), what: the product, br: days between births, lit: babies per pair, sell: price to sell one, space: acres each */
const ANIMALS=[
 ['chicken','Chickens','🐔',25,1.2,'eggs',21,6,15,0.005,'bird','#f8fafc'],['duck','Ducks','🦆',35,1.0,'duck eggs',28,5,25,0.006,'bird','#d6d3d1'],['turkey','Turkeys','🦃',60,0.6,'turkey eggs',30,4,80,0.01,'bird','#6b4226'],
 ['goose','Geese','🪿',70,0.7,'goose eggs',32,3,70,0.01,'bird','#f1f5f9'],['quail','Quail','🐦',8,0.4,'quail eggs',18,6,6,0.002,'bird','#a0805a'],['guinea','Guinea fowl','🐦',30,0.5,'eggs',28,5,30,0.005,'bird','#475569'],
 ['pigeon','Pigeons','🕊️',20,0.3,'squab',20,2,18,0.002,'bird','#94a3b8'],['peafowl','Peafowl','🦚',300,1.5,'feathers',30,2,250,0.02,'bird','#1d4ed8'],['rabbit','Rabbits','🐇',40,0.8,'wool and kits',32,6,30,0.004,'small','#e7e5e4'],
 ['dairygoat','Dairy goats','🐐',350,4,'goat milk',150,2,300,0.1,'goat','#f5f5f4'],['angora','Angora goats','🐐',450,3.5,'mohair',150,1,380,0.1,'goat','#fafaf9'],['boer','Boer goats','🐐',400,1.5,'kids',150,2,450,0.1,'goat','#7c3f1d'],
 ['merino','Merino sheep','🐑',300,2.5,'wool',150,1,260,0.12,'sheep','#f5f5f4'],['dorper','Dorper sheep','🐑',350,1.2,'lambs',150,2,400,0.12,'sheep','#f8fafc'],['awassi','Awassi sheep','🐑',380,3,'sheep milk',150,1,350,0.12,'sheep','#e7e5e4'],
 ['holstein','Holstein dairy cows','🐄',2000,14,'milk',285,1,1800,0.8,'cow','#f8fafc'],['jersey','Jersey cows','🐄',2200,12,'rich milk',285,1,1900,0.7,'cow','#b07a3a'],['angus','Angus beef cattle','🐂',2500,2,'calves',285,1,3200,1.0,'cow','#111111'],
 ['highland','Highland cattle','🐂',3000,2,'calves',285,1,3500,1.0,'cow','#b45309'],['buffalo','Water buffalo','🐃',2800,10,'buffalo milk',310,1,2600,1.0,'cow','#292524'],['bison','Bison','🦬',6000,3,'calves',285,1,7000,2.0,'cow','#3f2a1a'],
 ['yak','Yaks','🐂',4000,6,'milk and fiber',260,1,4000,1.2,'cow','#1c1917'],['ox','Oxen','🐂',2600,6,'plowing for hire',400,1,2800,1.0,'cow','#a0522d'],['alpaca','Alpacas','🦙',3000,6,'fleece',340,1,2800,0.3,'camelid','#f5f0e6'],
 ['llama','Llamas','🦙',2000,3,'fiber and trekking',350,1,1800,0.4,'camelid','#a0805a'],['camel','Camels','🐪',9000,18,'camel milk',390,1,9500,1.5,'camel','#c8a165'],['donkey','Donkeys','🫏',800,3,'rides and work',365,1,700,0.5,'donkey','#78716c'],
 ['emu','Emus','🐦',600,3,'oil and eggs',60,4,500,0.2,'ratite','#57534e'],['ostrich','Ostriches','🐦',1500,6,'eggs and feathers',60,5,1300,0.3,'ratite','#1c1917'],['bees','Honeybee hives','🐝',250,3,'honey',60,1,200,0.01,'hive','#facc15']
].map(a=>({k:a[0],n:a[1],ic:a[2],price:a[3],inc:a[4],what:a[5],br:a[6],lit:a[7],sell:a[8],space:a[9],body:a[10],col:a[11]}));
/* farm machines: some you can drive */
const EQUIP=[
 {k:'tractor',n:'Utility tractor',ic:'🚜',price:65000,d:'The heart of the farm. Needed to plow and plant more than 10 acres.',drive:'tractor'},
 {k:'combine',n:'Combine harvester',ic:'🌾',price:420000,d:'Harvests grain crops (wheat, corn, soybeans, rice) at full price instead of paying a crew.',drive:'combine'},
 {k:'utv',n:'Farm UTV',ic:'🛻',price:18000,d:'Zip around the pastures.',drive:'utv'},
 {k:'plow',n:'Disc plow',ic:'⚙️',price:12000,d:'Turns the soil. +10% crop yield.'},
 {k:'drill',n:'Seed drill',ic:'🌱',price:28000,d:'Plants in neat rows. +10% crop yield.'},
 {k:'sprayer',n:'Field sprayer',ic:'💧',price:35000,d:'Keeps weeds and bugs away. +10% crop yield.'},
 {k:'irrigation',n:'Center-pivot irrigation',ic:'🌀',price:90000,d:'Water on demand. +20% crop yield, even in a dry year.'},
 {k:'baler',n:'Hay baler',ic:'🟫',price:40000,d:'Turns hay into bales. Animals eat for free, so they earn 10% more.'},
 {k:'milker',n:'Milking parlor',ic:'🥛',price:150000,d:'Milking machines. Dairy animals earn 25% more.'},
 {k:'incubator',n:'Egg incubator',ic:'🥚',price:6000,d:'Poultry flocks grow twice as fast.'},
 {k:'barn',n:'Big barn expansion',ic:'🏚️',price:120000,d:'Shelter for more animals: +40 acres of pasture capacity.'},
 {k:'silo',n:'Grain silos',ic:'🛢️',price:80000,d:'Store your harvest and sell when prices are best: +15% on every crop sale.'}];
/* crops: months you can plant (0=Jan), days to grow, dollars per acre at harvest, seed cost per acre, grain (combine) or produce (hand crew) */
const CROPS=[
 {k:'wheat',n:'Winter wheat',ic:'🌾',plant:[8,9,10],grow:240,val:420,seed:60,grain:1,col:'#d4a72c'},
 {k:'corn',n:'Corn',ic:'🌽',plant:[3,4,5],grow:120,val:780,seed:110,grain:1,col:'#65a30d'},
 {k:'soy',n:'Soybeans',ic:'🫘',plant:[4,5],grow:110,val:560,seed:60,grain:1,col:'#4d7c0f'},
 {k:'rice',n:'Rice',ic:'🍚',plant:[3,4],grow:130,val:900,seed:90,grain:1,col:'#84cc16'},
 {k:'alfalfa',n:'Alfalfa hay',ic:'🌿',plant:[2,3,8],grow:70,val:380,seed:40,col:'#22c55e'},
 {k:'potato',n:'Potatoes',ic:'🥔',plant:[2,3,4],grow:100,val:2600,seed:700,col:'#3f6212'},
 {k:'tomato',n:'Tomatoes',ic:'🍅',plant:[3,4],grow:80,val:5200,seed:1500,col:'#dc2626'},
 {k:'strawberry',n:'Strawberries',ic:'🍓',plant:[8,9],grow:200,val:9000,seed:3500,col:'#e11d48'},
 {k:'watermelon',n:'Watermelons',ic:'🍉',plant:[4,5],grow:85,val:3000,seed:500,col:'#15803d'},
 {k:'pumpkin',n:'Pumpkins',ic:'🎃',plant:[5,6],grow:110,val:2400,seed:300,col:'#ea580c'},
 {k:'lettuce',n:'Lettuce',ic:'🥬',plant:[1,2,7,8],grow:55,val:3800,seed:900,col:'#86efac'},
 {k:'onion',n:'Onions',ic:'🧅',plant:[0,1,8,9],grow:150,val:3200,seed:700,col:'#a3e635'},
 {k:'carrot',n:'Carrots',ic:'🥕',plant:[2,3,6,7],grow:75,val:2900,seed:600,col:'#f97316'},
 {k:'sunflower',n:'Sunflowers',ic:'🌻',plant:[3,4,5],grow:100,val:520,seed:50,grain:1,col:'#facc15'},
 {k:'cotton',n:'Cotton',ic:'☁️',plant:[3,4],grow:160,val:850,seed:120,col:'#f8fafc'},
 {k:'dates',n:'Date palms (first harvest)',ic:'🌴',plant:[1,2,3],grow:300,val:6000,seed:2500,col:'#a16207'}];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* farm economics: run the clock forward a number of days. Animals earn every day and breed in pairs; crops ripen. */
function farmTick(F,days,hasEq){if(!F||days<=0)return{earned:0,born:{}};const cap=(F.acres||80)+(hasEq('barn')?40:0);let used=0;ANIMALS.forEach(a=>used+=(F.animals[a.k]||0)*a.space);
  let earned=0;const born={};ANIMALS.forEach(a=>{const n=F.animals[a.k]||0;if(!n)return;let mult=1;if(hasEq('baler')&&a.body!=='bird'&&a.body!=='hive')mult*=1.1;if(hasEq('milker')&&/milk/.test(a.what))mult*=1.25;earned+=n*a.inc*mult*days;
    F.grow=F.grow||{};F.grow[a.k]=(F.grow[a.k]||0)+days*(hasEq('incubator')&&a.body==='bird'?2:1);const cycles=Math.floor(F.grow[a.k]/a.br);if(cycles>0&&n>=2){F.grow[a.k]-=cycles*a.br;let add=0,m=n;for(let c=0;c<Math.min(cycles,6);c++){const b=Math.floor(m/2)*a.lit*0.6;add+=b;m+=b}add=Math.floor(add);const room=Math.max(0,Math.floor((cap-used)/a.space));add=Math.min(add,room);if(add>0){F.animals[a.k]=n+add;used+=add*a.space;born[a.k]=add}}});
  F.bank=(F.bank||0)+earned;return{earned,born,cap,used}}
PF.RANCH={HORSES,STABLE,FARM,ANIMALS,EQUIP,CROPS,MONTHS,farmTick,horse:k=>HORSES.find(h=>h.k===k),animal:k=>ANIMALS.find(a=>a.k===k),crop:k=>CROPS.find(c=>c.k===k),equip:k=>EQUIP.find(e=>e.k===k)};
})();
