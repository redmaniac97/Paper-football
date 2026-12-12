/* Made-up brands for the shop: every car, watch, sneaker, outfit and gadget gets its own (fictional) maker and model.
   Loaded after recruit.js; it renames shop items in place. Saved items are stored by key, so old saves just pick up the new names. */
window.PF=window.PF||{};PF.lcName=n=>{n=String(n??'');return PF.BRANDED&&PF.BRANDED.has(n)?n:n.toLowerCase()};
(function(){const R=window.PF&&PF.R;if(!R||!R.SHOP)return;
const BR={
  Cars:{bike:'Pedalo Street 7 bicycle',scooter:'Zippa 50 moped',compact:'Vantra Pulse hatchback',minivan:'Halcyon Voyager minivan',used:'Corvan Meridian sedan (used)',
    truck:'Brannock Ridgeline HD pickup',muscle:'Stallard Thunder V8 muscle car',offroad:'Kodiak Trailmaster 4x4',van:'Wayfarer Nomad camper van',suv:'Aurion Regent luxury SUV',
    ev:'Voltis Arc electric sedan',classic:'Belcourt 1962 Riviera convertible',limo:'Sterling Grand stretch limo',gt:'Aston-Vale DB-GT grand tourer',lowrider:'Corvan Imperial custom lowrider',
    monster:'Grizzlor monster truck',sport:'Ferrano Rosso exotic sports car',tank:'Bastion Guardian armored SUV',super:'Lambrecci Furia supercar',vintage:'Ferrano 1958 Testa vintage racer',hyper:'Koenra Valkyr hypercar'},
  Watches:{plastic:'Kidzo Sprint sports watch',digi:'Tamaro G-Rush digital watch',field:'Harlow Field watch',smart:'Pomme Wrist smartwatch',dive:'Oceanis Abyss 300 dive watch',
    chrono:'Tagliano Grand Prix chronograph',steel:'Royce-Audin Oak steel sport watch',gold:'Rolance Presidente solid gold watch',skel:'Vachelle Squelette skeleton watch',
    iced:'Jacobi Frost diamond watch',comp:'Patrion Grande Complication',one:'Atelier Lumen one-of-one masterpiece'},
  Sneakers:{generic:'Strydr Basics sneakers',slides:'Kumfi shower slides',kicks:'Apex Air 1 limited sneakers',retro:'Apex Air "Game 7" game-worn sneakers',vault:'Sole Archive sneaker vault'},
  Clothes:{hoodie:'Gridiron Co. team hoodie',track:'Velo Sport tracksuit',suit:'Hartwell & Fane business suit',leather:'Rebel Road leather jacket',cashmere:'Lorano cashmere sweater',
    dress:'Maison Elara cocktail dress',puffer:'Montclaire designer puffer',tux:'Hartwell & Fane tuxedo',bespoke:'Savile & Rowe bespoke suit',drip:'Off-Grid designer streetwear fit',
    gown:'Maison Elara gown',fur:'Volkova full-length coat',couture:'Atelier Varo haute couture outfit'},
  Jewelry:{silver:'Argenta silver chain',chain:'Aurum & Co. gold chain',studs:'Lumière diamond earrings',brace:'Cartelle tennis bracelet',iced:'Jacobi Frost iced-out chain',grill:'Gleam Kings diamond grill'},
  Toys:{console:'PlayBox 9 video game console',game:'Raptor Gear gaming setup',arcade:'Pixelon arcade cabinet',quad:'Kodiak Trail ATV',jet:'Wavecat jet ski',theater:'Lumina home theater',
    boat:'Barracuda 32 speedboat',rv:'Wayfarer Monarch luxury RV',yacht:'Seabright 90 yacht',plane:'SkyShare private jet share',sub:'Nautilux personal submarine'},
  Boats:{jetski:'Wavecat 300 jet ski',bass:'Lakeking 20 bass boat',speed:'Barracuda 32 speedboat',sail:'Windmere 45 sailboat',cat:'Twinhull 55 catamaran',yacht:'Seabright 90 motor yacht',super:'Seabright Royale superyacht'}};
Object.entries(BR).forEach(([cat,m])=>{const list=R.SHOP[cat];if(!list)return;list.forEach(it=>{if(Array.isArray(it)&&m[it[0]])it[1]=m[it[0]];else if(it&&it.k&&m[it.k])it.n=m[it.k]})});
PF.BRANDS=BR;
const NAMES=new Set();Object.values(BR).forEach(m=>Object.values(m).forEach(n=>NAMES.add(n)));PF.BRANDED=NAMES;
/* made-up car makes for traffic, dealerships and the like */
PF.CARMAKES=['Vantra','Corvan','Halcyon','Brannock','Stallard','Kodiak','Aurion','Voltis','Belcourt','Ferrano','Lambrecci','Koenra','Sterling','Bastion'];
})();
