/* Paper Football: the open world for First Person mode.
   PLACES: everywhere you can go in your team's city, by age group: y = little kids to middle school, h = high school,
   a = after high school (college and pro). Each place: [id, name, icon, ages, type, open hour, close hour, indoor, acts].
   Hours are 24h; a close past 24 runs past midnight. An activity: [name, hours it takes, cost $, reputation change, what
   happens, flags]. Flags: 'end' ends your day (you sleep there), 'a21' needs you to be 21. Costs come out of your cash.
   LANDMARKS: famous sights for each city, drawn as simple shapes, with a short note you can read there. Towns not on
   the list get a water tower, a clock tower and a veterans memorial. */
(function(){
const PF=window.PF=window.PF||{};
const P=[
/* ---- younger kids (pre-K to middle school) ---- */
['playground','Playground','🛝','y','park',7,20,0,[['Play on the slides and swings',1,0,0,'You raced your friends down the big slide. Twice.'],['Play tag',1,0,0,'You were "it" for about four seconds. Nobody can catch you.']]],
['icecream','Ice Cream Shop','🍦','yh','food',11,22,1,[['Get a cone',0.5,5,0,'Two scoops, sprinkles on top. Perfect.'],['Treat the team',1,40,1,'You bought cones for the whole team. Everybody loves you right now.']]],
['sleepover','Friend\'s House','🏠','yh','house',9,24,1,[['Play video games',2,0,0,'You won three games in a row. Your friend wants a rematch.'],['Backyard paper football',1.5,0,0,'You set up a table in the backyard and practiced flicks until dinner.'],['Sleepover',10,0,0,'Pizza, a movie, and talking way too late. Best night ever. (Ends your day)','end']]],
['arcade','Arcade','🕹️','yha','arcade',10,23,1,[['Play games',1.5,10,0,'You won 400 tickets and traded them for a rubber duck.'],['Beat the high score',1,15,0,'Your initials are on the leaderboard now.']]],
['library','Library','📚','yh','library',9,20,1,[['Read about football history',1,0,0,'You learned that paper football started on school lunch tables.'],['Do homework',1.5,0,1,'Homework done. Your teachers notice. Reputation +1.']]],
['pizza','Pizza Place','🍕','yha','food',11,23,1,[['Grab a slice',0.5,5,0,'Pepperoni, extra cheese.'],['Team pizza party',2,80,1,'The whole team crammed into the back booth. Reputation +1.']]],
['tramp','Trampoline Park','🤸','yh','tramp',10,21,1,[['Jump around',1.5,20,0,'You did a front flip. Mostly.'],['Dodgeball on trampolines',1,20,0,'You got everybody out. Total legend.']]],
['aquarium','Aquarium','🐠','yha','aquarium',9,18,1,[['See the sharks',1.5,25,0,'A shark swam right over your head in the tunnel.'],['Touch tank',0.5,0,0,'You touched a stingray. It felt like wet velvet.']]],
['minigolf','Mini Golf','⛳','yha','park',10,22,0,[['Play 18 holes',1.5,12,0,'Hole in one on the windmill hole!'],['Bet a friend for ice cream',1,12,0,'You lost by one stroke. You owe them a cone.']]],
['elementary','Elementary School','🏫','y','school',7,16,1,[['Go to class',3,0,1,'You got a gold star on your spelling test. Reputation +1.'],['Recess football',0.5,0,0,'You flicked a field goal over the jungle gym. The whole playground cheered.']]],
['grandma','Grandma\'s House','👵','yh','house',9,21,1,[['Family dinner',1.5,0,0,'Grandma made your favorite and sent you home with leftovers.'],['Watch old game film with Grandpa',1,0,0,'He swears he was the best flicker in the county.']]],
['theater','Movie Theater','🎬','yha','theater',11,25,1,[['Watch a movie',2.5,15,0,'Big screen, big popcorn, great movie.'],['Watch a scary movie',2,15,0,'You jumped so hard you spilled the popcorn.']]],
['toystore','Toy Store','🧸','y','shop',10,20,1,[['Look around',0.5,0,0,'You found a mini paper football table. Want.'],['Buy a new toy',0.5,25,0,'New toy acquired. Best day.']]],
/* ---- high school ---- */
['highschool','High School','🏫','h','school',7,16,1,[['Go to class',3,0,1,'You aced a quiz. Reputation +1.'],['Lunch table paper football',0.5,0,0,'Classic. You flicked one through a friend\'s fingers from across the table.'],['Talk to the guidance counselor',0.5,0,0,'She says keep your grades up and the college letters will keep coming.']]],
['dance','School Dance','💃','h','club',19,23,1,[['Dance with friends',2,15,0,'You owned the dance floor. Somebody filmed it.'],['Ask someone to dance',1,15,0,'They said yes! Great night.']]],
['diner','Diner','🍔','ha','food',6,26,1,[['Burger and a shake',1,15,0,'The milkshake was as big as your head.'],['Late-night breakfast with the team',1.5,60,1,'Pancakes at midnight, the whole team laughing. Reputation +1.']]],
['mall','Mall','🛍️','ha','shop',10,21,1,[['Walk around with friends',2,0,0,'You saw half your school at the food court.'],['Buy new clothes',1,120,0,'Fresh fit for game day.']]],
['bowling','Bowling Alley','🎳','ha','bowl',11,25,1,[['Bowl a few games',2,25,0,'You bowled a 187. Not bad at all.'],['Cosmic bowling night',2,30,0,'Black lights, loud music, two strikes in a row.']]],
['gym','Gym','🏋️','ha','gym',5,23,1,[['Lift weights',1.5,0,1,'Leg day. Your flicking arm thanks you. Reputation +1.'],['Run on the treadmill',1,0,0,'Five miles. Stamina going up.']]],
['houseparty','House Party','🎉','h','house',20,25,1,[['Hang out',2,0,0,'Music, snacks, and a dance-off in the living room.'],['Leave early',0.5,0,1,'You headed home early to rest. Smart. Reputation +1.']]],
['drivein','Burger Drive-In','🌭','ha','food',10,24,1,[['Grab food with friends',1,15,0,'Curly fries for the table.']]],
['cages','Sports Complex','⚾','yha','gym',9,22,1,[['Hit in the batting cages',1,15,0,'You barreled a few. Two-sport athlete?'],['Shoot hoops',1,0,0,'You hit five threes in a row.']]],
['beach','Beach','🏖️','yha','park',8,20,0,[['Swim and hang out',2,0,0,'Sun, sand and a sandcastle shaped like a goalpost.'],['Beach workout',1,0,1,'Sprints in the sand. Brutal. Reputation +1.']]],
/* ---- after high school ---- */
['club','Nightclub','🪩','a','club',21,27,1,[['Party with the team',3,200,0,'You danced until close. Your teammates will be talking about it all week.','a21'],['Go to the VIP section',2,1500,0,'Bottle service... of sparkling water. The DJ shouted you out.','a21']]],
['steak','Steakhouse','🥩','a','food',16,23,1,[['Dinner',1.5,120,0,'A perfect ribeye.'],['Team dinner on you',2,1500,1,'You picked up the check for the whole team. Reputation +1.']]],
['sushi','Sushi Spot','🍣','a','food',12,23,1,[['Sushi dinner',1.5,80,0,'The chef sent out a special roll with your number on it.']]],
['coffee','Coffee Shop','☕','ha','cafe',6,19,1,[['Get coffee',0.5,6,0,'A large cold brew. Locked in.'],['Sign a fan\'s cup',0.5,6,1,'A barista recognized you and asked you to sign a cup. Reputation +1.']]],
['barber','Barbershop','💈','ha','salon',8,20,1,[['Get a fresh cut',1,40,0,'Lined up perfectly. Looking good for the cameras.'],['Hang out and talk ball',1,0,0,'Everybody in the shop has a hot take about your team.']]],
['golf','Golf Course','🏌️','a','park',6,19,0,[['Play 18 holes',4,150,0,'You shot a 94 and lost three balls in the pond.'],['Hit a bucket at the range',1,20,0,'You striped a few drives. Your flick is better than your swing.']]],
['teamparty','Teammate\'s House','🏡','a','house',18,27,1,[['Game night',2.5,0,0,'Paper football tournament in the living room. You won it all.'],['Barbecue with the team',2,0,1,'Burgers on the grill, everyone together. Team chemistry up. Reputation +1.'],['Crash on the couch',9,0,0,'You fell asleep during the movie and woke up with a blanket on you. (Ends your day)','end']]],
['hospital','Children\'s Hospital','🏥','a','hospital',10,18,1,[['Visit the kids',2,0,2,'You signed footballs and played paper football with the kids. Reputation +2.'],['Donate $25,000',0.5,25000,3,'A new playroom will have your name on it. Reputation +3.']]],
['studio','Podcast Studio','🎙️','a','studio',10,22,1,[['Guest on a podcast',1.5,0,1,'You told the story of your first flick. The clip went viral. Reputation +1.'],['Hot takes episode',1,0,-1,'You called out a rival on air. Some fans loved it. Most didn\'t. Reputation −1.']]],
['spa','Spa','🧖','a','spa',9,21,1,[['Massage and recovery',1.5,180,0,'Your flicking hand has never felt better.'],['Cold plunge',0.5,40,0,'Thirty seconds felt like an hour.']]],
['rooftop','Rooftop Lounge','🌃','a','club',18,26,1,[['Dinner with a view',2,150,0,'The city lights look unreal from up here.','a21'],['Watch the sunset',1,0,0,'Golden hour over the whole city.']]],
['concert','Concert Hall','🎤','ha','theater',19,24,1,[['See a concert',3,90,0,'Front row. You lost your voice.'],['Go backstage',1,0,0,'The band knew who you were and asked for a picture.']]],
['carmeet','Car Meet','🏎️','ha','park',19,25,0,[['Show off your ride',1.5,0,0,'A crowd gathered around your car.'],['Check out the cars',1,0,0,'You saw a car you need to buy someday.']]],
['camp','Community Center','🏟️','ha','gym',8,20,1,[['Coach a youth clinic',2,0,2,'You taught 40 kids how to flick a field goal. Reputation +2.'],['Volunteer at the food drive',2,0,2,'You packed boxes all afternoon. Reputation +2.']]],
['campus','College Campus','🎓','a','school',7,22,1,[['Go to class',2,0,1,'You stayed awake for the whole lecture. Reputation +1.'],['Study at the library',2,0,1,'Paper due Friday is basically done. Reputation +1.'],['Hang out in the dorm',2,0,0,'Your roommate challenged you to paper football. Bad idea for him.']]],
['sneakers','Sneaker Store','👟','ha','shop',10,21,1,[['Buy new sneakers',0.5,220,0,'Limited release. You got the last pair in your size.']]],
['foodhall','Food Hall','🍜','ha','food',11,22,1,[['Try a bit of everything',1.5,45,0,'Tacos, dumplings and a giant cookie.']]],
['dealer','Car Dealership','🚘','a','shop',9,20,1,[['Look at new cars',1,0,0,'You test-drove something fast. Buy cars in the shop under My life.']]],
['jeweler','Jewelry Store','💎','a','shop',10,20,1,[['Look at chains',0.5,0,0,'The jeweler showed you a chain shaped like a paper football.'],['Buy a watch',0.5,8000,0,'It looks great. It also costs a lot.']]],
/* ---- everyday places in the neighborhoods (sub: built in the suburbs' shopping districts) ---- */
['grocery','Supermarket','🛒','yha','grocery',7,22,1,[['Do the weekly grocery run',1,140,0,'A full cart: fruit, rice, chicken, eggs, and cereal for the week.'],['Grab snacks for the team',0.5,45,1,'Orange slices and water for everybody. Reputation +1.'],['Help an older lady reach the top shelf',0.2,0,1,'She thanked you twice and told you to call your mother. Reputation +1.']],1],
['halal','Halal Butcher & Market','🥩','yha','grocery',8,20,1,[['Buy halal meat for the week',0.5,85,0,'Lamb chops, ground beef and a whole chicken, all zabiha.'],['Pick up dates and spices',0.4,25,0,'Medjool dates, cardamom and saffron. The house will smell amazing.'],['Talk with the owner',0.4,0,0,'He told you about his village back home and slipped you a free samosa.']],1],
['pharmacy','Pharmacy','💊','yha','pharmacy',8,22,1,[['Pick up vitamins and first aid',0.4,30,0,'Bandages, ice packs and vitamin D. Ready for the season.'],['Get a flu shot',0.4,0,0,'Quick pinch. You\'re covered for the winter.']],1],
['bank','Bank','🏦','ha','bank',9,17,1,[['Meet with a banker',1,0,0,'She walked you through saving, budgeting and paying no interest you don\'t have to.'],['Use the ATM',0.1,0,0,'Balance checked. Receipt printed.'],['Open a savings account for a kid in need',0.5,500,2,'You started an account for a kid from the youth league with $500. Reputation +2.']],1],
['post','Post Office','📮','yha','post',8,17,1,[['Mail a package home',0.4,18,0,'Your old jersey is on its way to your family.'],['Send letters to fans',0.5,12,1,'Twenty handwritten thank-you notes. Reputation +1.']],1],
['hardware','Hardware Store','🔨','ha','hardware',7,20,1,[['Buy tools for the house',0.5,90,0,'A drill, a level and way too many screws.'],['Ask for advice on a project',0.5,0,0,'An old-timer in an orange apron explained how to fix your fence.']],1],
['pets','Pet Store & Vet','🐾','yha','pets',9,20,1,[['Look at the puppies and kittens',0.5,0,0,'A golden retriever puppy fell asleep in your arms.'],['Buy pet food and toys',0.4,60,0,'A squeaky football toy, obviously.'],['Volunteer at the shelter room',1.5,0,2,'You walked six dogs and cleaned the cat room. Reputation +2.']],1],
['books','Bookstore','📖','yha','books',9,21,1,[['Browse the Islamic books section',1,0,0,'Seerah, tafsir and a beautiful Quran with gold lettering on the shelf.'],['Buy a new book',0.5,22,0,'A sports biography. You read the first chapter in the store.'],['Story time for kids',1,0,2,'You read a picture book to a circle of little kids. Reputation +2.']],1],
['electronics','Electronics Store','📱','yha','electronics',10,21,1,[['Try the newest phone',0.5,0,0,'The camera is unreal. Your current phone suddenly looks old.'],['Buy a new gaming headset',0.4,180,0,'Crystal clear. Your teammates can finally hear your calls.'],['Watch the game on the giant TV wall',1,0,0,'A hundred screens showing the same play. You saw yourself on twelve of them.']],1],
['bakery','Bakery','🥐','yha','bakery',6,18,1,[['Fresh bread and pastries',0.4,14,0,'Still warm. You ate one in the car.'],['Order a cake for a teammate',0.5,60,1,'"Happy Birthday" in team colors. Reputation +1.']],1],
['kabob','Kabob House & Halal Carts','🥙','yha','food',11,26,1,[['Chicken over rice with white sauce',0.6,12,0,'Extra white sauce, a little hot sauce. Perfect.'],['Lamb kabob platter',1,22,0,'Charred, juicy, with rice and grilled tomatoes.'],['Buy dinner for the line behind you',0.5,90,2,'Eight plates of chicken over rice, on you. Reputation +2.']],1],
['farmers','Farmers Market','🧺','yha','farmers',7,13,0,[['Shop the stands',1,35,0,'Peaches, honey and fresh bread from a farm an hour away.'],['Talk to the farmers',0.5,0,0,'A farmer told you about a 5 AM start every day of the year.']],1],
['carwash','Car Wash','🧽','ha','carwash',7,20,0,[['Full wash and wax',0.4,25,0,'Soap, brushes, rinse, wax. Your car comes out spotless and shining.','wash'],['Hand-detail the inside',1,90,0,'Vacuumed, shampooed and that new-car smell is back.','wash']],1],
['dogpark','Dog Park','🐕','yha','dogpark',6,21,0,[['Throw the ball for the dogs',0.6,0,0,'A husky brought the ball back to you eleven times.'],['Morning run around the park',0.5,0,1,'Two laps with the dog walkers. Reputation +1.']],1],
['boxing','Boxing & Martial Arts Gym','🥊','ha','boxing',6,22,1,[['Hit the heavy bag',1,0,1,'Three rounds. Your shoulders are on fire. Reputation +1.'],['Sparring class',1.5,25,0,'Headgear on, coach watching. You held your own.'],['Jiu-jitsu class',1.5,25,0,'You got tapped four times and loved every minute.']],1],
/* ---- one of each per city (big attractions) ---- */
['waterpark','Water Park','🌊','yha','waterpark',10,19,0,[['Ride the big slides',3,45,0,'The tallest slide drops you almost straight down. You screamed. Twice.'],['Float the lazy river',1.5,45,0,'Two full loops on a tube, doing absolutely nothing.']],2,[4,5,6,7,8]],
['themepark','Theme Park','🎢','yha','themepark',10,22,0,[['Ride the roller coaster',2,75,0,'Front row, 70 mph, three loops. Your hat is gone forever.'],['Ferris wheel at sunset',1,75,0,'The whole city glowing below you.'],['Win a giant stuffed animal',1,30,0,'You knocked down every bottle. The bear is bigger than you.']],2],
['science','Science Museum & Planetarium','🔭','yha','museum',9,18,1,[['Planetarium show',1,18,0,'The dome went dark and you flew through the rings of Saturn.'],['Explore the exhibits',2,18,0,'A dinosaur skeleton, a tornado machine and a real moon rock.'],['Learn about Muslim astronomers',1,18,0,'An exhibit on Al-Biruni, Ibn al-Haytham and the astrolabe. Fascinating.']],2],
['artmuseum','Art Museum','🖼️','yha','art',10,17,1,[['Walk the galleries',2,25,0,'Calligraphy, landscapes and a giant sculpture of a horse.'],['See the Islamic art wing',1,25,0,'Geometric tile, illuminated Qurans and a carved wooden minbar.']],2],
['botanical','Botanical Garden','🌷','yha','botanical',8,19,0,[['Walk the gardens',1.5,15,0,'Roses, a koi pond and a greenhouse full of orchids.'],['Sit by the fountain and read',1,15,0,'Quiet, green and peaceful.']],2],
['pier','Fishing Pier & Boat Launch','🎣','yha','pier',5,21,0,[['Go fishing',2,8,0,'You caught two bass and let them go.'],['Watch the sunrise over the water',0.5,0,0,'Gulls, glassy water and a pink sky.']],2],
['stable','Horse Stables & Riding','🐎','yha','stable',7,20,0,[['Trail ride on a rental horse',1,60,0,'An hour on the trails through the fields. Your horse knew the way better than you.','hride'],['Riding lesson',1,80,1,'Heels down, eyes up. You learned to post the trot.',''],['Brush and feed the horses',0.5,0,1,'The horses nuzzled you for carrots.','']],2],
['horsetrack','Horse Racing Track','🏇','yha','horsetrack',10,21,0,[['Ride in a race on a rental Thoroughbred ($150 entry)',0.5,150,0,'You are up next. Head to the starting gate!','hrace'],['Watch the races from the grandstand',2,15,0,'Nine races, a photo finish and a horse named after a sandwich.',''],['Tour the backstretch barns',1,20,0,'You met the trainers and the grooms at dawn.','']],2],
['farm','Family Farm','🚜','yha','farm',6,19,0,[['Pick your own fruit',1,15,0,'A whole basket of berries. Half of them did not make it home.',''],['Hayride and petting zoo',1,12,0,'You fed a goat that tried to eat your sleeve.',''],['Buy fresh eggs and milk',0.3,9,0,'Still warm. Breakfast is going to be great.','']],2],
['racetrack','Speedway & Race Track','🏁','ha','racetrack',9,22,0,[['Race 3 laps against 5 drivers ($200 entry)',0.5,200,0,'Lights out and away you go!','race'],['Hot laps with a coach',0.5,80,0,'Your coach showed you the racing line. Brake late, turn in, hit the apex.','race']],2],
['arena','Arena','🏀','yha','arena',11,23,1,[['Watch a pro basketball game',3,120,0,'Courtside! A player saved a loose ball right into your lap.'],['Watch a hockey game',3,110,0,'Fights, a breakaway goal and an overtime winner.'],['Take the arena tour',1,25,0,'The locker room, the press room and the zamboni.']],2]
];
const PLACES=P.map(a=>({id:a[0],n:a[1],ic:a[2],ages:a[3],type:a[4],o:a[5],c:a[6],indoor:!!a[7],sub:a[9]||0,season:a[10]||null,acts:a[8].map(x=>({n:x[0],t:x[1],cost:x[2],rep:x[3],txt:x[4],flag:x[5]||''}))}));
const grp=tier=>['little','kid','ms'].includes(tier)?'y':tier==='hs'?'h':'a';
/* landmarks: [match, [[name, shape, color, note], ...]] */
const LM=[
[/new york|manhattan|brooklyn/,[['Empire State Building','skyscraper','#d6d3d1','A 102-story Art Deco skyscraper finished in 1931. It took just 410 days to build.'],['Statue of Liberty','statue','#5eaa8f','A gift from France in 1886, standing over 300 feet tall with its pedestal.'],['Brooklyn Bridge','bridge','#a8a29e','Opened in 1883, it was the first steel-wire suspension bridge.']]],
[/boston/,[['Bunker Hill Monument','obelisk','#d6d3d1','A 221-foot granite obelisk with 294 steps to the top.'],['Old North Church','steeple','#f5f5f4','"One if by land, two if by sea." Lanterns hung here in 1775.']]],
[/philadelphia/,[['Liberty Bell','bell','#a16207','The famous crack showed up in the 1840s.'],['Independence Hall','clock','#b45309','Where the Declaration of Independence and the Constitution were signed.']]],
[/baltimore/,[['Washington Monument (Baltimore)','column','#e7e5e4','The first major monument to George Washington, finished in 1829.'],['Inner Harbor Lighthouse','lighthouse','#dc2626','Ships have come through the harbor for 300 years.']]],
[/washington|d\.c\./,[['U.S. Capitol','dome','#f5f5f4','The dome is made of cast iron and weighs about 9 million pounds.'],['Washington Monument','obelisk','#e7e5e4','At 555 feet, it was the tallest structure in the world when it was finished in 1884.']]],
[/miami/,[['South Beach Lifeguard Tower','lifeguard','#f472b6','The colorful lifeguard towers are a Miami Beach classic.'],['Brickell Skyline','skyscraper','#93c5fd','Miami has one of the fastest-growing skylines in the country.']]],
[/seattle/,[['Space Needle','needle','#f5f5f4','Built for the 1962 World\'s Fair. It sways about an inch for every 10 mph of wind.']]],
[/san francisco|santa clara|oakland/,[['Golden Gate Bridge','bridge','#dc2626','The color is called International Orange. It opened in 1937.']]],
[/los angeles|inglewood/,[['Griffith Observatory','dome','#f5f5f4','Free telescopes and a view of the whole city since 1935.'],['Santa Monica Pier Wheel','wheel','#f59e0b','A solar-powered Ferris wheel over the Pacific.']]],
[/chicago/,[['Willis Tower','skyscraper','#111827','110 stories. The glass ledge on the 103rd floor sticks out over the street.'],['Navy Pier Ferris Wheel','wheel','#1d4ed8','The pier opened in 1916 and stretches over half a mile into Lake Michigan.']]],
[/st\.? louis/,[['Gateway Arch','arch','#d4d4d8','At 630 feet, it\'s the tallest arch in the world.']]],
[/cleveland/,[['Rock and Roll Hall of Fame','pyramid','#bae6fd','A glass pyramid on the shore of Lake Erie.']]],
[/cincinnati/,[['Roebling Suspension Bridge','bridge','#1d4ed8','Opened in 1866. It was the model for the Brooklyn Bridge.']]],
[/pittsburgh/,[['Point State Park Fountain','fountain','#60a5fa','Where three rivers meet: the Allegheny, the Monongahela and the Ohio.'],['Roberto Clemente Bridge','bridge','#facc15','Pittsburgh has more than 440 bridges.']]],
[/buffalo|orchard park/,[['Buffalo City Hall','clock','#e7e5e4','A 32-story Art Deco city hall from 1931.'],['Niagara Falls','falls','#38bdf8','About 20 miles away. 3,000 tons of water go over every second.']]],
[/detroit/,[['Renaissance Center','twin','#94a3b8','Seven glass towers on the Detroit River.']]],
[/indianapolis/,[['Soldiers\' and Sailors\' Monument','column','#d6d3d1','The center of downtown, at the middle of Monument Circle.']]],
[/nashville/,[['Twin-Spire Tower','twin','#475569','Nashville\'s tallest building, famous for its two pointed spires.'],['Ryman Auditorium','steeple','#b45309','Known as the "Mother Church of Country Music."']]],
[/atlanta/,[['SkyView Ferris Wheel','wheel','#e5e7eb','Almost 200 feet tall, right downtown.']]],
[/houston/,[['San Jacinto Monument','obelisk','#e7e5e4','A 567-foot column with a star on top, taller than the Washington Monument.']]],
[/dallas|arlington/,[['Reunion Tower','ball','#facc15','The lit-up ball on top has 259 LED lights.']]],
[/denver/,[['Colorado State Capitol','dome','#facc15','The dome is covered in real gold. One step is exactly one mile above sea level.']]],
[/kansas city/,[['Liberty Memorial','obelisk','#e7e5e4','A 217-foot tower honoring World War I veterans.']]],
[/minneapolis|minnesota|northstar/,[['Stone Arch Bridge','bridge','#a8a29e','A curved stone railroad bridge over the Mississippi, built in 1883.']]],
[/new orleans/,[['St. Louis Cathedral','steeple','#f5f5f4','The oldest cathedral in continuous use in the U.S., facing Jackson Square.']]],
[/phoenix|glendale|tempe/,[['Camelback Mountain','mountain','#c2410c','A hiking favorite shaped like a resting camel.']]],
[/las vegas/,[['Welcome Sign','letters','#f59e0b','Every visitor takes a picture here.'],['STRAT Tower','needle','#e5e7eb','The tallest freestanding observation tower in the U.S.']]],
[/charlotte/,[['Bank of America Corporate Center','skyscraper','#d6d3d1','Charlotte\'s tallest building, topped with a crown of spires.']]],
[/tampa/,[['Plant Hall','minarets','#b91c1c','A former 1891 hotel with silver Moorish minarets, now a university.']]],
[/jacksonville/,[['Main Street Bridge','bridge','#2563eb','The bright blue lift bridge over the St. Johns River.']]],
[/green bay/,[['Fox River Lighthouse','lighthouse','#f5f5f4','Green Bay sits where the Fox River meets the bay of Lake Michigan.']]],
[/milwaukee/,[['Milwaukee Art Museum','wings','#f5f5f4','Its giant sunscreen opens and closes like wings.']]],
[/san diego/,[['Hotel del Coronado','dome','#dc2626','A red-roofed beach hotel from 1888.']]],
[/salt lake/,[['Utah State Capitol','dome','#e7e5e4','Built of granite from nearby canyons.']]],
[/portland/,[['Portland Head Light','lighthouse','#f5f5f4','One of the most photographed lighthouses in America.']]],
[/columbus/,[['Ohio Statehouse','dome','#e7e5e4','Its round, flat-topped cupola is unlike any other capitol.']]],
[/austin/,[['Texas State Capitol','dome','#f472b6','Built of pink granite, it\'s taller than the U.S. Capitol.']]],
[/san antonio/,[['The Alamo','mission','#e7d8b8','The 1836 battle site. Remember the Alamo.']]],
[/memphis/,[['Memphis Pyramid','pyramid','#9ca3af','A 32-story steel pyramid on the Mississippi.']]],
[/louisville/,[['Big Four Bridge','bridge','#facc15','An old railroad bridge, now for walking across to Indiana.']]],
[/orlando/,[['Lake Eola Fountain','fountain','#60a5fa','The fountain in the middle of Lake Eola lights up in colors every night.']]],
[/sacramento/,[['Tower Bridge','bridge','#d4a017','A gold vertical-lift bridge over the Sacramento River.'],['California State Capitol','dome','#f5f5f4','The capitol has been the seat of state government since 1869.']]],
[/oklahoma city/,[['Devon Tower','skyscraper','#93c5fd','At 844 feet, the tallest building in Oklahoma.']]],
[/albuquerque/,[['Sandia Peak','mountain','#a16207','The tramway up the mountain is one of the longest in the world.']]],
[/tucson/,[['Mission San Xavier','mission','#f5f5f4','The "White Dove of the Desert," built in the 1790s.']]],
[/el paso/,[['Franklin Mountains','mountain','#b45309','The largest urban park in the country sits on these mountains.']]],
[/omaha/,[['Bob Kerrey Bridge','bridge','#e5e7eb','A walking bridge where you can stand in Nebraska and Iowa at once.']]],
[/raleigh/,[['North Carolina State Capitol','dome','#d6d3d1','A granite capitol finished in 1840.']]],
[/richmond/,[['Virginia State Capitol','dome','#f5f5f4','Designed by Thomas Jefferson.']]],
[/hartford/,[['Connecticut State Capitol','dome','#facc15','A gold-leaf dome over the city since 1878.']]],
[/providence/,[['Rhode Island State House','dome','#f5f5f4','One of the largest self-supported marble domes in the world.']]],
[/newark|east rutherford/,[['Newark Penn Station','clock','#d6d3d1','A 1935 Art Deco train station.']]],
[/birmingham/,[['Vulcan Statue','statue','#4b5563','The largest cast-iron statue in the world.']]],
[/boise/,[['Idaho State Capitol','dome','#f5f5f4','Heated by natural hot springs from under the ground.']]],
[/anchorage/,[['Chugach Mountains','mountain','#e5e7eb','Snowy peaks right at the edge of the city.']]],
[/madison/,[['Wisconsin State Capitol','dome','#f5f5f4','By law, no building nearby can be taller than its columns.']]],
[/des moines/,[['Iowa State Capitol','dome','#facc15','The only five-domed capitol in the U.S.']]],
[/fort worth/,[['Fort Worth Stockyards','mission','#a16207','Cattle drives still run down the street twice a day.']]],
[/long beach/,[['The Queen Mary','wings','#111827','A 1936 ocean liner, now a hotel docked in the harbor.']]],
[/toronto/,[['CN Tower','needle','#d4d4d8','At 1,815 feet, it was the tallest freestanding structure for 32 years.']]],
[/london/,[['Big Ben','clock','#a16207','The bell inside the Elizabeth Tower weighs over 13 tons.'],['Tower Bridge','bridge','#e5e7eb','Its roads lift so tall ships can pass.']]],
[/paris/,[['Eiffel Tower','needle','#78716c','Built for the 1889 World\'s Fair. It grows about 6 inches in summer heat.']]],
[/baghdad/,[['Al-Shaheed Monument','dome','#38bdf8','Two halves of a turquoise dome on the bank of the Tigris.'],['Baghdad Tower','needle','#e5e7eb','A 205-meter TV tower with a view over the whole city.']]],
[/kabul/,[['Darul Aman Palace','mission','#e7d8b8','A grand palace on the edge of the city, built in the 1920s.']]],
[/cairo/,[['Cairo Tower','needle','#b45309','A lattice tower shaped like a lotus plant.'],['The Pyramids of Giza','pyramid','#d6b36a','The Great Pyramid was the tallest structure on Earth for nearly 4,000 years.']]],
[/dubai/,[['Burj Khalifa','skyscraper','#cbd5e1','The tallest building in the world at 2,717 feet.']]],
[/riyadh/,[['Kingdom Centre','skyscraper','#94a3b8','Famous for the giant opening at the top.']]],
[/istanbul/,[['Galata Tower','obelisk','#a16207','A stone tower from 1348 with a view over the Bosphorus.']]],
[/mexico city/,[['Angel of Independence','column','#facc15','A golden angel on a tall column, built in 1910.']]],
[/tokyo/,[['Tokyo Tower','needle','#f97316','An orange and white tower, a little taller than the Eiffel Tower.']]],
[/sydney/,[['Harbour Bridge','arch','#9ca3af','Locals call it "the Coathanger."']]],
[/rio de janeiro/,[['Sugarloaf Mountain','mountain','#65a30d','A cable car takes you to the top over the bay.']]],
[/honolulu|hawaii/,[['Diamond Head','mountain','#65a30d','A volcanic crater with a great hike to the top.']]],
];
function landmarksFor(city,state){const c=String(city||'').toLowerCase();for(const [re,l] of LM)if(re.test(c))return l;
  const nm=String(city||'Town').replace(/ (High|Middle|Elementary|University|College).*$/,'');
  return[[`${nm} Water Tower`,'watertower','#93c5fd',`You can see the ${nm} water tower from anywhere in town.`],[`${nm} Town Hall`,'clock','#e7d8b8',`The clock on ${nm} Town Hall has kept time for over a hundred years.`],['Veterans Memorial','obelisk','#d6d3d1','A quiet park honoring local veterans.']]}

/* ---------- 3D builders (THREE is loaded by then) ---------- */
const Mt=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
function mk(geo,c,x,y,z,g){const m=new THREE.Mesh(geo,typeof c==='string'?Mt(c):c);m.position.set(x,y,z);g.add(m);return m}
/* a landmark shape centered at (0,0,0) in a group; returns {g, r} with r = footprint radius for collisions */
function landmark(shape,col){const g=new THREE.Group(),B=(w,h,d,c,x,y,z)=>mk(new THREE.BoxGeometry(w,h,d),c||col,x,y,z,g),C=(r1,r2,h,c,x,y,z,s)=>mk(new THREE.CylinderGeometry(r1,r2,h,s||20),c||col,x,y,z,g);let r=6;
  switch(shape){
    case'skyscraper':{const K=window.PF&&PF.KIT;if(K&&K.ready&&K.geo['building-skyscraper-d']){const nm=['building-skyscraper-d','building-skyscraper-b','building-skyscraper-c'][Math.floor(Math.random()*3)],S=K.size[nm],s=18,m=new THREE.Mesh(K.geo[nm],K.matOf(nm));m.scale.setScalar(s);m.position.set(-S.cx*s,0,-S.cz*s);m.castShadow=true;m.receiveShadow=true;g.add(m);C(0.4,0.4,20,'#e5e7eb',0,S.h*s+10,0);r=12;break}B(12,60,12,null,0,30,0);B(9,25,9,null,0,72,0);B(6,12,6,null,0,90,0);C(0.4,0.4,20,'#e5e7eb',0,106,0);r=7;break}
    case'statue':B(10,10,10,'#a8a29e',0,5,0);B(6,6,6,'#a8a29e',0,13,0);C(1.6,2.2,12,null,0,22,0);mk(new THREE.SphereGeometry(1.4,14,12),col,0,29.5,0,g);B(0.8,7,0.8,null,1.6,31,0);mk(new THREE.ConeGeometry(0.9,1.8,10),'#facc15',1.6,35.5,0,g);r=6;break;
    case'bridge':for(const x of[-14,14]){B(2,26,2,null,x,13,-2);B(2,26,2,null,x,13,2);B(2,2,6,null,x,25,0)}B(44,1,7,'#57534e',0,6,0);for(let i=-20;i<=20;i+=2){const h=Math.max(1,(Math.abs(Math.abs(i)-14)/14)*17);B(0.15,h,0.15,null,i,6+h/2,-3)}r=4;break;
    case'obelisk':B(5,40,5,null,0,20,0);mk(new THREE.ConeGeometry(3.6,4,4),col,0,42,0,g).rotation.y=Math.PI/4;r=4;break;
    case'steeple':B(10,10,14,null,0,5,0);B(4,12,4,null,0,16,6);mk(new THREE.ConeGeometry(2.8,10,4),'#57534e',0,27,6,g).rotation.y=Math.PI/4;r=8;break;
    case'bell':B(6,4,6,'#7c2d12',0,2,0);mk(new THREE.CylinderGeometry(1.4,2.6,4,20),col,0,6,0,g);B(4.5,0.5,0.5,'#3f2a14',0,8.4,0);r=4;break;
    case'clock':B(16,9,10,null,0,4.5,0);B(5,12,5,null,0,15,0);mk(new THREE.CylinderGeometry(1.5,1.5,0.3,24),'#f8fafc',0,17,2.6,g).rotation.x=Math.PI/2;mk(new THREE.ConeGeometry(3.4,5,4),'#14532d',0,23.5,0,g).rotation.y=Math.PI/4;r=9;break;
    case'column':B(8,3,8,'#a8a29e',0,1.5,0);C(1.4,1.8,28,null,0,17,0);mk(new THREE.SphereGeometry(1.2,10,8),'#facc15',0,32,0,g);r=5;break;
    case'lighthouse':C(1.8,2.8,18,null,0,9,0);for(let i=1;i<4;i++)C(1.85+0.1*(3-i),2,1.5,'#f5f5f4',0,i*4.5,0);C(1.5,1.5,2,'#fef08a',0,19,0).material.emissive=new THREE.Color('#fde047');mk(new THREE.ConeGeometry(2,2,12),'#111827',0,21,0,g);r=3.5;break;
    case'dome':B(26,8,14,null,0,4,0);C(5,5,5,null,0,10.5,0);mk(new THREE.SphereGeometry(5,20,12,0,Math.PI*2,0,Math.PI/2),col,0,13,0,g);C(0.6,0.6,3,null,0,19,0);r=13;break;
    case'needle':for(let i=0;i<3;i++){const a=i*2.094;const l=C(0.5,0.8,40,'#e5e7eb',Math.cos(a)*1.5,20,Math.sin(a)*1.5)}mk(new THREE.CylinderGeometry(7,4,3,24),col,0,41,0,g);C(0.3,0.3,8,'#e5e7eb',0,47,0);r=4;break;
    case'arch':{const t=new THREE.Mesh(new THREE.TorusGeometry(20,1.4,10,40,Math.PI),Mt(col));t.position.set(0,0,0);t.scale.set(0.8,1.9,1);g.add(t);r=2;break}
    case'pyramid':mk(new THREE.ConeGeometry(16,20,4),Mt(col,{transparent:true,opacity:0.85}),0,10,0,g).rotation.y=Math.PI/4;r=11;break;
    case'falls':B(40,14,6,'#78716c',0,7,-6);B(30,13,0.6,'#e0f2fe',0,7,-2.6);B(44,0.4,18,'#38bdf8',0,0.3,6);r=3;break;
    case'twin':B(8,40,8,null,-5,20,0);B(8,40,8,null,5,20,0);mk(new THREE.ConeGeometry(2,10,4),'#111827',-5,45,0,g);mk(new THREE.ConeGeometry(2,10,4),'#111827',5,45,0,g);r=10;break;
    case'ball':C(1.6,2.4,40,'#9ca3af',0,20,0);mk(new THREE.SphereGeometry(5,18,14),Mt(col,{emissive:col,emissiveIntensity:0.3}),0,43,0,g);r=3;break;
    case'wheel':{const w=new THREE.Mesh(new THREE.TorusGeometry(14,0.6,8,40),Mt(col));w.position.set(0,17,0);g.add(w);for(let i=0;i<12;i++){const a=i*Math.PI/6;mk(new THREE.BoxGeometry(2,1.6,1.6),['#ef4444','#3b82f6','#facc15','#10b981'][i%4],Math.cos(a)*14,17+Math.sin(a)*14,0,g);const sp=mk(new THREE.BoxGeometry(0.3,14,0.3),'#d4d4d8',Math.cos(a)*7,17+Math.sin(a)*7,0,g);sp.rotation.z=a+Math.PI/2}
      for(const s of[-1,1]){const l=mk(new THREE.BoxGeometry(0.8,19,0.8),'#9ca3af',s*4,8,0,g);l.rotation.z=s*0.22}r=5;break}
    case'fountain':C(9,9,1,'#a8a29e',0,0.5,0);C(8.4,8.4,0.3,'#60a5fa',0,1.05,0);C(0.5,0.5,8,'#bae6fd',0,5,0);mk(new THREE.SphereGeometry(2,12,8),Mt('#e0f2fe',{transparent:true,opacity:0.7}),0,9,0,g);r=9;break;
    case'mountain':mk(new THREE.ConeGeometry(28,30,9),col,0,15,0,g).scale.set(1.3,1,0.8);r=20;break;
    case'letters':B(16,9,1,'#f8fafc',0,9,0);B(0.6,6,0.6,'#9ca3af',-5,2.5,0);B(0.6,6,0.6,'#9ca3af',5,2.5,0);mk(new THREE.BoxGeometry(14,2,1.1),col,0,10,0,g);r=3;break;
    case'lifeguard':B(5,0.4,5,col,0,4,0);for(const [a,b] of[[-2,-2],[2,-2],[-2,2],[2,2]])B(0.3,4,0.3,'#a8a29e',a,2,b);B(5,3,5,col,0,5.7,0);mk(new THREE.ConeGeometry(4,2,4),'#38bdf8',0,8.2,0,g).rotation.y=Math.PI/4;B(30,0.1,30,'#fde68a',0,0.1,0);r=4;break;
    case'minarets':B(22,8,10,null,0,4,0);for(const x of[-9,0,9]){C(1.2,1.2,6,null,x,11,0);mk(new THREE.SphereGeometry(1.6,12,10),'#d4d4d8',x,14.5,0,g);C(0.15,0.15,3,'#d4d4d8',x,17,0)}r=12;break;
    case'twinwing':case'wings':B(20,6,10,null,0,3,0);for(const s of[-1,1]){const w=mk(new THREE.BoxGeometry(18,0.4,4),col,s*9,12,0,g);w.rotation.z=s*0.5}r=11;break;
    case'mission':B(18,8,6,null,0,4,0);mk(new THREE.CylinderGeometry(5,5,6,20,1,false,0,Math.PI),col,0,8,0,g).rotation.x=Math.PI/2;B(2.5,4,0.4,'#57534e',0,2,3.1);r=10;break;
    case'watertower':for(const [a,b] of[[-3,-3],[3,-3],[-3,3],[3,3]])B(0.5,18,0.5,'#9ca3af',a,9,b);C(6,6,7,null,0,21,0);mk(new THREE.ConeGeometry(6.3,3,20),col,0,26,0,g);r=5;break;
    default:B(10,10,10,null,0,5,0)}
  return{g,r}}

/* a themed single-room interior for a place. Returns props built into scene sc, plus spots for people. */
const THEME={worship:['#0f766e','#f5f0e6'],embassy:['#1e3a8a','#f8fafc'],food:['#7c2d12','#fef3c7'],club:['#111827','#312e81'],bowl:['#a16207','#1e1b4b'],theater:['#7f1d1d','#111827'],arcade:['#1e1b4b','#312e81'],gym:['#3f3f46','#e5e7eb'],shop:['#e7e5e4','#f8fafc'],
  school:['#d6d3d1','#fef9c3'],house:['#a16207','#fef3c7'],cafe:['#78350f','#fef3c7'],studio:['#1f2937','#334155'],hospital:['#e0f2fe','#f8fafc'],spa:['#d6d3d1','#ecfccb'],library:['#7c2d12','#fef3c7'],
  tramp:['#1d4ed8','#bae6fd'],aquarium:['#0c4a6e','#0e7490'],salon:['#e7e5e4','#f8fafc'],
  grocery:['#15803d','#f8fafc'],pharmacy:['#dc2626','#f8fafc'],bank:['#1e3a8a','#f1f5f9'],post:['#1d4ed8','#f8fafc'],hardware:['#ea580c','#f5f5f4'],pets:['#0d9488','#f0fdfa'],books:['#7c2d12','#fef3c7'],electronics:['#1e40af','#e0e7ff'],bakery:['#b45309','#fff7ed'],
  farmers:['#65a30d','#fefce8'],carwash:['#0284c7','#e0f2fe'],dogpark:['#16a34a','#f0fdf4'],boxing:['#991b1b','#e5e7eb'],waterpark:['#0891b2','#ecfeff'],themepark:['#c026d3','#fdf4ff'],museum:['#334155','#f1f5f9'],art:['#57534e','#fafaf9'],botanical:['#15803d','#f0fdf4'],pier:['#0369a1','#f0f9ff'],arena:['#ea580c','#1f2937'],racetrack:['#dc2626','#111827'],stable:['#7c2d12','#fef3c7'],horsetrack:['#15803d','#f8fafc'],farm:['#b91c1c','#fef3c7']};
function venueProps(type,sc,cols,box,cyl,team){const glow=(m,c)=>{m.material.emissive=new THREE.Color(c);return m};
  switch(type){
    case'food':case'cafe':for(const [x,z] of[[-4,-1],[0,-1],[4,-1],[-4,2.5],[4,2.5]]){box(1.4,0.06,1.4,'#3f2a14',x,0.75,z,true);cyl(0.1,0.72,'#3f2a14',x,0.36,z);for(const s of[-1,1])box(0.5,0.45,0.5,'#991b1b',x+s*1.1,0.23,z)}box(10,1.1,0.8,'#57534e',0,0.55,-5.4,true);break;
    case'club':box(8,0.05,6,'#4c1d95',0,0.08,0);for(let i=0;i<16;i++){const c=['#f472b6','#22d3ee','#a3e635','#facc15'][i%4];glow(box(1.9,0.02,1.4,c,-3+(i%4)*2,0.1,-2.1+Math.floor(i/4)*1.45),c)}box(4,1.2,1.2,'#111827',0,0.6,-5.3,true);glow(box(4,0.2,0.2,'#22d3ee',0,1.3,-4.7),'#22d3ee');break;
    case'bowl':for(let i=0;i<4;i++){box(1.6,0.05,10,'#d97706',-4.5+i*3,0.08,-0.5);box(0.2,0.3,10,'#3f3f46',-5.5+i*3,0.15,-0.5);for(let p=0;p<3;p++)cyl(0.12,0.5,'#f8fafc',-4.5+i*3+(p-1)*0.35,0.3,-5.2)}break;
    case'theater':glow(box(14,6,0.2,'#e0e7ff',0,3.6,-6.8),'#a5b4fc');for(let r=0;r<4;r++)for(let i=0;i<8;i++)box(0.7,0.7,0.7,'#991b1b',-5.6+i*1.6,0.35+r*0.25,-1+r*1.6);break;
    case'arcade':for(let i=0;i<7;i++){const x=-6+i*2;box(1.1,1.9,1,'#1f2937',x,0.95,-5.6,true);glow(box(0.9,0.7,0.05,['#22d3ee','#f472b6','#a3e635','#facc15'][i%4],x,1.4,-5.08),['#22d3ee','#f472b6','#a3e635','#facc15'][i%4])}box(2.4,1,1,'#7c3aed',4,0.5,2,true);break;
    case'gym':for(let i=0;i<3;i++){box(2,0.4,0.6,'#111827',-5+i*3.2,0.4,-4,true);box(2.4,0.08,0.08,'#9ca3af',-5+i*3.2,1.2,-4.6);for(const s of[-1,1])cyl(0.35,0.12,'#111827',-5+i*3.2+s*1.1,1.2,-4.6).rotation.z=Math.PI/2}for(let i=0;i<3;i++)box(0.9,1.2,2,'#3f3f46',-5+i*3.2,0.6,2,true);break;
    case'shop':case'salon':for(let i=0;i<3;i++){box(5,1.8,0.6,'#d6d3d1',-5+i*5,0.9,-5.6,true);for(let j=0;j<6;j++)box(0.5,0.4,0.4,['#ef4444','#3b82f6','#f59e0b','#10b981'][j%4],-7+i*5+j*0.8,1.4,-5.4)}box(3,1,1,'#78716c',4,0.5,2,true);if(type==='salon')for(const x of[-3,0,3])box(0.7,1,0.7,'#111827',x,0.5,0);break;
    case'school':case'library':for(let r=0;r<3;r++)for(let i=0;i<4;i++)box(1,0.7,0.7,type==='library'?'#78350f':'#a16207',-4.5+i*3,0.35,-3+r*2.2,true);box(6,1.6,0.08,type==='library'?'#7c2d12':'#14532d',0,1.6,-6.8);if(type==='library')for(const x of[-6,6])box(0.6,2.4,6,'#7c2d12',x,1.2,0,true);break;
    case'house':box(2.6,0.8,1,'#475569',-3,0.4,-2,true);box(0.08,1,1.8,'#0b0b0b',-3,1.6,-5.5);box(1.4,0.4,0.8,'#5b3a1e',-3,0.2,-0.4,true);box(2,0.5,2.2,'#1d4ed8',4,0.3,-4,true);box(2.2,0.06,1,'#a16207',2,0.75,1.5,true);break;
    case'hospital':for(let i=0;i<3;i++){box(1.2,0.6,2.2,'#e0f2fe',-5+i*5,0.5,-4,true);box(1.2,0.3,0.6,'#f8fafc',-5+i*5,0.9,-4.8)}box(4,0.06,2,'#fde68a',0,0.08,1.5);break;
    case'spa':for(let i=0;i<3;i++)box(1,0.7,2.2,'#f5f5f4',-5+i*5,0.35,-3.5,true);cyl(1.6,0.8,'#7dd3fc',4,0.4,2);break;
    case'studio':box(3,0.8,1.2,'#111827',0,0.4,-2,true);for(const x of[-1,1]){cyl(0.04,0.5,'#9ca3af',x,1.05,-2);mk(new THREE.SphereGeometry(0.12,8,6),'#111',x,1.35,-2,sc)}glow(box(1.6,0.4,0.05,'#dc2626',0,2.4,-6.8),'#ef4444');break;
    case'tramp':for(let i=0;i<6;i++)box(2.6,0.3,2.6,'#1d4ed8',-5+(i%3)*5,0.15,-3+Math.floor(i/3)*4.5);break;
    case'grocery':for(let i=0;i<4;i++){box(0.9,1.7,7,'#e5e7eb',-6+i*3.4,0.85,-1.5,true);for(let j=0;j<7;j++)for(const sd of[-1,1])box(0.18,0.3,0.7,['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7','#facc15'][(i+j)%6],-6+i*3.4+sd*0.5,0.5+(j%3)*0.45,-4.5+j)}for(let i=0;i<4;i++)glow(box(1.6,2.2,0.7,'#bfdbfe',-6+i*2.1,1.1,-6.5,true),'#1e3a8a');for(const x of[3,6])box(1.4,0.9,2.2,'#d6d3d1',x,0.45,4,true);box(2.6,1,1.4,'#16a34a',7,0.5,-5,true);break;
    case'pharmacy':for(let i=0;i<3;i++){box(4,1.8,0.6,'#f8fafc',-6+i*4.5,0.9,-2,true);for(let j=0;j<8;j++)box(0.35,0.3,0.3,['#dc2626','#2563eb','#f8fafc','#16a34a'][j%4],-7.6+i*4.5+j*0.45,1.2,-1.7)}box(7,1.1,1,'#dc2626',0,0.55,-5.6,true);glow(box(2.4,0.6,0.08,'#22c55e',0,2.6,-6.8),'#16a34a');break;
    case'bank':box(14,1.2,1,'#1e3a8a',0,0.6,-4.5,true);for(let i=0;i<5;i++){box(0.08,1.2,1,'#cbd5e1',-6+i*3,1.8,-4.5);box(2.4,0.9,0.05,'#bfdbfe',-4.5+i*3,1.9,-4.5)}box(1.6,2.2,1.6,'#94a3b8',7,1.1,4.5,true);glow(box(1,0.6,0.05,'#22d3ee',7,1.6,3.68),'#22d3ee');for(const x of[-4,0,4])box(1.6,0.5,0.8,'#475569',x,0.25,2.5,true);break;
    case'post':box(10,1.1,1,'#1d4ed8',0,0.55,-4.5,true);for(let r=0;r<5;r++)for(let c=0;c<10;c++)box(0.6,0.5,0.06,'#a8a29e',-8.5+c*0.65,0.6+r*0.55,-6.85);for(let i=0;i<4;i++)box(1,0.8,1,'#a16207',4+i*1.1,0.4,2,true);break;
    case'hardware':for(let i=0;i<4;i++){box(1,3.2,8,'#ea580c',-6+i*4,1.6,-1,true);for(let j=0;j<10;j++)box(0.6,0.25,0.5,['#71717a','#a16207','#facc15','#3f3f46'][j%4],-6+i*4,0.4+(j%5)*0.6,-4+j*0.7)}break;
    case'pets':for(let i=0;i<6;i++){box(1.4,1.1,1,'#e2e8f0',-7+i*1.5,0.55,-6,true);mk(new THREE.SphereGeometry(0.25,8,6),['#a16207','#f5f5f4','#111827'][i%3],-7+i*1.5,0.4,-6,sc)}for(let i=0;i<3;i++)box(2,1,0.8,Mt('#67e8f9',{transparent:true,opacity:0.55}),-5+i*3,1.4,-2.5,true);box(3,1,1.4,'#0d9488',5,0.5,3,true);break;
    case'books':for(let i=0;i<5;i++){box(0.6,2.4,6,'#7c2d12',-7+i*3.4,1.2,-1,true);for(let j=0;j<4;j++)for(let k=0;k<8;k++)box(0.4,0.42,0.12,['#1e3a8a','#991b1b','#065f46','#a16207','#f8fafc'][(i+j+k)%5],-7+i*3.4+0.35,0.35+j*0.55,-3.8+k*0.7)}for(const x of[3,5])box(1,0.45,1,'#a16207',x,0.22,4.5);break;
    case'electronics':for(let r=0;r<3;r++)for(let c=0;c<7;c++)glow(box(2.1,1.15,0.08,'#0f172a',-7.2+c*2.4,1.2+r*1.3,-6.85),['#1d4ed8','#16a34a','#c026d3','#ea580c'][(r+c)%4]);for(let i=0;i<3;i++){box(3,0.9,1.2,'#e5e7eb',-5+i*5,0.45,0,true);for(let j=0;j<4;j++)box(0.3,0.03,0.55,'#111827',-6+i*5+j*0.7,0.92,0)}break;
    case'bakery':for(let i=0;i<3;i++){box(3.6,1,1.1,'#fef3c7',-5+i*4,0.5,-4,true);box(3.6,0.6,1.1,Mt('#e0f2fe',{transparent:true,opacity:0.5}),-5+i*4,1.3,-4);for(let j=0;j<5;j++)mk(new THREE.SphereGeometry(0.2,8,6),['#b45309','#d97706','#fde68a','#7c2d12'][j%4],-6.4+i*4+j*0.7,1.1,-4,sc).scale.set(1.5,0.7,1)}box(8,2.6,0.4,'#a16207',0,1.3,-6.7);break;
    case'boxing':box(6,0.8,6,'#1f2937',0,0.4,-2,true);for(const y of[1.3,1.7,2.1])for(const [w,d,x,z] of[[6,0.08,0,-5],[6,0.08,0,1],[0.08,6,-3,-2],[0.08,6,3,-2]])box(w,0.06,d,'#dc2626',x,y,z);for(let i=0;i<4;i++){cyl(0.3,1.3,'#991b1b',-7+i*1.4,1.5,4.5);box(0.04,0.6,0.04,'#111',-7+i*1.4,2.45,4.5)}box(4,0.05,2,'#2563eb',5,0.08,4);break;
    case'museum':{const d=mk(new THREE.SphereGeometry(4.5,24,12,0,Math.PI*2,0,Math.PI/2),Mt('#0f172a',{side:THREE.DoubleSide}),3,0,-2.5,sc);for(let i=0;i<30;i++)glow(mk(new THREE.SphereGeometry(0.05,4,4),'#fef9c3',3+Math.cos(i)*3.6,1.5+(i%5)*0.5,-2.5+Math.sin(i*1.7)*3.6,sc),'#fef9c3');
      for(let i=0;i<6;i++)box(0.12,0.12,1.4,'#e7e5e4',-6+i*0.5,1.6+Math.sin(i)*0.2,2.5);box(4,0.1,0.4,'#e7e5e4',-4.5,1.6,2.5);for(const x of[-7,-5])box(0.15,1.6,0.15,'#e7e5e4',x,0.8,2.5);box(1.2,1,1.2,'#d6d3d1',-6,0.5,-4,true);mk(new THREE.SphereGeometry(0.4,10,8),'#9ca3af',-6,1.4,-4,sc);break}
    case'art':for(let i=0;i<5;i++){box(2.2,1.6,0.08,['#7c2d12','#1e3a8a','#065f46','#a16207','#6b21a8'][i],-7+i*3.5,1.8,-6.85);box(2.4,1.8,0.04,'#d4af37',-7+i*3.5,1.8,-6.9)}for(const z of[-3,2])for(let i=0;i<3;i++)box(2,1.4,0.08,['#0369a1','#be123c','#f59e0b'][i],-8.9,1.8,z+i*0.01).rotation.y=Math.PI/2;box(1.2,1,1.2,'#f5f5f4',0,0.5,0,true);mk(new THREE.SphereGeometry(0.5,12,10),'#a8a29e',0,1.5,0,sc);for(const x of[-3,3])box(2.2,0.45,0.8,'#57534e',x,0.22,3);break;
    case'arena':box(14,0.06,8,'#d97706',0,0.08,-1.5);box(0.1,0.07,8,'#f8fafc',0,0.1,-1.5);for(const x of[-6.4,6.4]){box(0.1,3,0.1,'#9ca3af',x,1.5,-1.5);box(0.06,0.9,1.2,'#f8fafc',x*0.98,3,-1.5)}for(let r=0;r<4;r++)box(16,0.5,0.9,'#1f2937',0,0.25+r*0.5,4+r*0.9,true);glow(box(4,2,2,'#111827',0,6,-1.5),'#ea580c');break;
    case'aquarium':{const t=box(14,4,0.3,Mt('#22d3ee',{transparent:true,opacity:0.45}),0,2,-6.5);for(let i=0;i<8;i++)mk(new THREE.SphereGeometry(0.25,8,6),['#f97316','#facc15','#e5e7eb'][i%3],-6+i*1.7,1+(i%3)*0.9,-6.2,sc).scale.set(1.6,0.7,0.7);box(3,0.9,2,'#0e7490',3,0.45,1.5,true);break}
  }}
/* ---------- city profile: how big the city is and what the climate looks like ----------
   size: 'big' (real skyline), 'mid' (some towers) or 'small' (a town: low buildings, a town hall).
   climate: 'desert', 'tropical' (palms, beach), 'coastal' (ocean on the south side), 'snow' (northern winter) or 'temperate'.
   US cities come from a list of major metros; international cities use their population and location from PF.INTL. */
const BIG=/^(new york|los angeles|chicago|houston|phoenix|philadelphia|san antonio|san diego|dallas|san jose|austin|jacksonville|fort worth|columbus|charlotte|indianapolis|san francisco|seattle|denver|washington|boston|nashville|detroit|oklahoma city|portland|las vegas|memphis|louisville|baltimore|milwaukee|albuquerque|atlanta|miami|minneapolis|kansas city|new orleans|tampa|pittsburgh|cincinnati|cleveland|st\.? louis|orlando|sacramento|salt lake city|raleigh|buffalo|honolulu)/;
const MIDC=/^(tucson|fresno|mesa|omaha|colorado springs|long beach|virginia beach|oakland|tulsa|arlington|wichita|bakersfield|aurora|anaheim|santa ana|riverside|corpus christi|lexington|stockton|st\.? paul|newark|greensboro|lincoln|plano|henderson|durham|chandler|laredo|madison|lubbock|reno|glendale|scottsdale|norfolk|birmingham|richmond|spokane|des moines|boise|baton rouge|tacoma|rochester|green bay|foxborough|landover|east rutherford|orchard park|santa clara|inglewood|paradise|miami gardens|tempe|knoxville|chattanooga|providence|hartford|syracuse|albany|el paso|anchorage)/;
const DESERT_ST=/^(AZ|NV|NM|UT)$/,TROP_ST=/^(FL|HI)$/,SNOW_ST=/^(ME|NH|VT|MA|NY|MI|MN|WI|ND|SD|MT|WY|ID|IA|NE|PA|OH|IL|IN|CT|RI|AK|CO)$/;
const COAST=/^(new york|boston|miami|los angeles|san francisco|san diego|seattle|baltimore|tampa|jacksonville|honolulu|long beach|oakland|virginia beach|norfolk|corpus christi|new orleans|portland|providence|charleston|galveston|santa monica|miami gardens|fort lauderdale|st\.? petersburg|savannah|wilmington|anchorage|santa barbara|santa cruz|myrtle beach|atlantic city|newport|cape may|key west|pensacola|mobile|biloxi|sarasota|naples|clearwater|daytona beach|melville|huntington|long beach|babylon|montauk)/;
const DESERT_CC=/^(IQ|SA|AE|KW|QA|BH|OM|YE|EG|JO|SY|LY|DZ|TN|MA|SD|NE|ML|MR|TD|IR|AF|PK|DJ|ER|SO|NA|BW)$/,MIDEAST_CC=/^(IQ|SA|AE|KW|QA|BH|OM|YE|EG|JO|SY|LB|PS|IR|AF|PK|LY|DZ|TN|MA|SD|TR|AZ|UZ|TJ|TM|KG|KZ|BD|ID|MY)$/;
const SNOW_CC=/^(CA|RU|NO|SE|FI|IS|EE|LV|LT|BY|UA|PL|KZ|MN|KG|CH|AT|CZ|SK|DE|DK|CN|KP|KR|JP)$/;
function intlCity(name,want){const I=window.PF&&PF.INTL;if(!I)return null;const n=String(name||'').toLowerCase().replace(/ (city)$/,'');for(const c of (want?I.countries.filter(c=>c.cc===want).concat(I.countries):I.countries))for(const x of c.c||[])if(String(x[0]).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')===n.normalize('NFD').replace(/[̀-ͯ]/g,''))return{cc:c.cc,pop:x[1],lon:x[2],lat:x[3]};return null}
function cityProfile(o){const city=String(o.city||'').toLowerCase().replace(/\s+(high|middle|elementary).*$/,'').trim(),st=String(o.state||'').toUpperCase(),month=o.month==null?11:o.month,winter=month>=10||month<=2;
  const ic=o.cc&&o.cc!=='US'?intlCity(o.city,o.cc):(!st&&!BIG.test(city)?intlCity(o.city):null),cc=ic?ic.cc:(o.cc||'US');
  let size,climate,mideast=MIDEAST_CC.test(cc);
  if(ic){size=ic.pop>1e6?'big':ic.pop>2e5?'mid':'small';const lat=Math.abs(ic.lat);
    climate=DESERT_CC.test(cc)?'desert':lat<23?'tropical':(SNOW_CC.test(cc)||lat>50)&&winter&&ic.lat>0?'snow':COAST.test(city)?'coastal':'temperate'}
  else{size=BIG.test(city)?'big':MIDC.test(city)?'mid':'small';
    climate=DESERT_ST.test(st)||/phoenix|las vegas|tucson|albuquerque|el paso|mesa|scottsdale|tempe|glendale|henderson|paradise/.test(city)?'desert':TROP_ST.test(st)||/miami|tampa|orlando|honolulu|jacksonville/.test(city)?'tropical':
      COAST.test(city)?(/los angeles|san diego|long beach|santa monica|san francisco|oakland/.test(city)?'coastal-warm':'coastal'):(SNOW_ST.test(st)||/buffalo|chicago|detroit|minneapolis|green bay|milwaukee|cleveland|pittsburgh|boston|denver|foxborough|orchard park/.test(city))&&winter?'snow':'temperate'}
  /* never a snowy town where the month is actually mild (London, Tokyo, Guangzhou, Vancouver...) */
  if(climate==='snow'&&window.PF&&PF.WX&&PF.WX.avgT){try{const T=ic?{lat:ic.lat,lon:ic.lon,cc}:(PF.GEO&&PF.GEO.townAny?PF.GEO.townAny(o.city,st,cc):null);if(T&&T.lat!=null&&PF.WX.avgT(T,month)>2)climate=COAST.test(city)?'coastal':'temperate'}catch(e){}}
  const coast=/coastal|tropical/.test(climate)&&(COAST.test(city)||/tropical/.test(climate));
  /* each city gets its own layout: a river through downtown, a big central park, a plaza by city hall, palm or tree boulevards, an old town */
  const F={river:/chicago|pittsburgh|cincinnati|san antonio|portland|nashville|minneapolis|st\.? louis|new orleans|detroit|philadelphia|washington|baghdad|cairo|paris|london|budapest|prague|rome|seoul|tokyo|mosul|basra|kabul|istanbul|amsterdam|bangkok|hartford|columbus|sacramento|boise|richmond|knoxville|louisville|memphis|kansas city|omaha|tulsa|austin|jacksonville|tampa|milwaukee|cleveland|buffalo|green bay/,
    park:/new york|boston|chicago|philadelphia|san francisco|london|denver|baltimore|atlanta|dallas|toronto|seattle|brooklyn|queens|east rutherford|fort worth|indianapolis|charlotte|st\.? louis|munich|berlin|madrid|melville|cleveland|minneapolis|san diego/,
    plaza:/mexico|madrid|barcelona|rome|baghdad|houston|los angeles|miami|san antonio|phoenix|las vegas|santa fe|albuquerque|el paso|tucson|orlando|dubai|riyadh|kabul|tehran|istanbul|cairo|new orleans|boston|santa clara|anaheim/,
    boulevard:/washington|paris|los angeles|miami|las vegas|phoenix|baghdad|dubai|houston|kansas city|orlando|atlanta|glendale|inglewood|arlington|riyadh|abu dhabi|new orleans|san diego|honolulu|tampa/,
    oldtown:/boston|philadelphia|santa fe|savannah|charleston|new orleans|quebec|san antonio|annapolis|williamsburg|alexandria/};
  const feat={};Object.keys(F).forEach(k=>{if(F[k].test(city))feat[k]=true});
  if(mideast||/^(GB|FR|DE|IT|ES|PT|NL|BE|CH|AT|CZ|HU|PL|IE|GR|TR|SE|DK|NO)$/.test(cc))feat.oldtown=true;
  let h=0;for(const ch of city)h=(h*31+ch.charCodeAt(0))>>>0;
  if(!feat.river&&!feat.park&&!feat.plaza&&!feat.boulevard){const opts=['park','river','plaza','boulevard'];feat[opts[h%4]]=true;if(size!=='small')feat[opts[(h>>3)%4]]=true}
  return{size,climate:climate.replace('-warm',''),warm:/tropical|desert|warm/.test(climate),coast,mideast,cc,feat,seed:h}}

PF.OW={PLACES,grp,landmarksFor,landmark,THEME,venueProps,cityProfile};
})();
