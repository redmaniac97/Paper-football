/* Paper Football: more talk radio. Real-world segments (science, history, the world, faith, money, health) mixed into every
   talk station, plus three new stations. Facts here are long-settled ones, so they stay true no matter when you listen. */
(function(){const PF=window.PF=window.PF||{};const pk=a=>a[Math.floor(Math.random()*a.length)];
const WORLD=[
['The Nile is usually called the longest river in the world, about 4,130 miles from the Lake Victoria region to the Mediterranean.','And the Amazon carries more water than the next several biggest rivers combined.'],
['Mount Everest is 29,032 feet tall. It still grows a few millimeters a year because India keeps pushing into Asia.','Imagine standing on top of a mountain that is still being built.'],
['Tokyo is the biggest metro area on Earth, more than 37 million people.','And somehow the trains still leave on time, to the second.'],
['Indonesia has more Muslims than any other country, well over 200 million.','People forget that. The Muslim world stretches from Morocco all the way to Indonesia.'],
['The Sahara is about the size of the United States.','And it was green once. Scientists found lakes and hippo bones out there from thousands of years ago.'],
['Canada has more lakes than the rest of the world combined.','Hundreds of thousands of them. That is a lot of fishing.'],
['The Pacific Ocean is bigger than all the land on Earth put together.','You could fit every continent in it and still have room.'],
['Istanbul sits on two continents, Europe and Asia, split by the Bosphorus.','You can have breakfast in Europe and lunch in Asia, same city.'],
['Iceland has almost no mosquitoes.','Okay, I am moving to Iceland.'],
['There are more than 7,000 languages spoken in the world today.','And Papua New Guinea alone has around 800 of them.'],
['Australia is wider than the Moon.','Wait, really?','Really. About 2,500 miles across, and the Moon is about 2,150.'],
['The Dead Sea is the lowest point on land, about 1,400 feet below sea level.','And it is so salty you just float. You cannot sink if you try.'],
['Russia spans eleven time zones.','When it is morning on one side, people are going to bed on the other.'],
['The Great Wall of China is not one wall. It is many walls built over about 2,000 years.','And no, you cannot see it from space with your eyes. That one is a myth.'],
['Bangladesh is one of the most densely populated countries on Earth.','More than 170 million people in an area about the size of Iowa.']];
const SCIENCE=[
['Light from the Sun takes about 8 minutes and 20 seconds to reach us.','So when you look at the Sun, you are seeing it as it was eight minutes ago. Do not actually look at the Sun, though.'],
['Your body has about 37 trillion cells.','And you replace a lot of them all the time. Your stomach lining renews every few days.'],
['Honey basically never spoils. Archaeologists found pots of it in ancient Egyptian tombs that were still edible.','Honey is mentioned in the Quran too, as a healing for people. Surah An-Nahl, the Bee.'],
['Octopuses have three hearts and blue blood.','That is a lot of heart for one animal.'],
['A day on Venus is longer than its year.','It spins so slowly that it goes around the Sun before it finishes one turn.'],
['Lightning is about five times hotter than the surface of the Sun.','Around 50,000 degrees Fahrenheit, for a split second.'],
['Sharks have been around longer than trees.','Sharks are more than 400 million years old. Trees came later.'],
['The James Webb Space Telescope sits about a million miles from Earth.','And it sees galaxies whose light left them more than 13 billion years ago.'],
['DNA in one of your cells, stretched out, is about six feet long.','All packed into something you cannot even see.'],
['Water expands when it freezes. That is why ice floats.','If it did not, lakes would freeze from the bottom up and fish would not make it through winter.'],
['Sleep is when your brain cleans itself. It literally flushes out waste.','So the night before the game, get your eight hours.'],
['Bananas are slightly radioactive because of their potassium.','You would have to eat about ten million of them at once to worry. Eat your banana.'],
['Ibn al-Haytham, a thousand years ago in Cairo, explained how we see: light comes into the eye.','He is called the father of optics. Modern cameras go right back to his work.']];
const HISTORY=[
['The Wright brothers made the first powered airplane flight in 1903 at Kitty Hawk, North Carolina. It lasted 12 seconds.','Sixty-six years later we landed on the Moon. That is one lifetime.'],
['Apollo 11 landed on the Moon on July 20, 1969.','Neil Armstrong and Buzz Aldrin walked on it while Michael Collins circled overhead.'],
['The Berlin Wall fell in November 1989.','People were up on that wall with hammers. Germany reunified less than a year later.'],
['The first modern Olympic Games were in Athens in 1896.','About 240 athletes. Now it is more than 10,000.'],
['Jackie Robinson broke Major League Baseball\'s color line in 1947 with the Brooklyn Dodgers.','Every player wears number 42 on Jackie Robinson Day.'],
['Muhammad Ali won the heavyweight title three separate times.','Float like a butterfly, sting like a bee. And he stood on his principles outside the ring too.'],
['The House of Wisdom in Baghdad, more than 1,000 years ago, was one of the great libraries and translation centers of the world.','Scholars there translated Greek, Persian and Indian works and built on them in math, astronomy and medicine.'],
['The word algebra comes from al-jabr, from a book by al-Khwarizmi in Baghdad.','And the word algorithm comes from his name. Every app on your phone owes him a little.'],
['The University of al-Qarawiyyin in Fez, Morocco, was founded in 859 by a woman, Fatima al-Fihri.','It is often called the oldest continuously running university in the world.'],
['The Titanic sank in April 1912 on its first voyage.','More than 1,500 people died. It changed the rules for lifeboats on every ship.'],
['The first Super Bowl was played in January 1967.','Green Bay beat Kansas City. Tickets were about twelve dollars.'],
['The printing press of Johannes Gutenberg in the 1450s changed how fast ideas could spread.','Before that, every book was copied by hand.'],
['Ibn Battuta traveled about 75,000 miles in the 1300s, from Morocco to China and back.','Way more than Marco Polo. And he wrote it all down.'],
['Salahuddin retook Jerusalem in 1187 and let the people leave in peace.','Even his enemies wrote about his mercy.']];
const DEEN=[
['The Prophet, peace be upon him, said: the strong person is not the one who wrestles others down, but the one who controls himself when angry.','That one is in Bukhari and Muslim. Good reminder for the field too.'],
['The Prophet, peace be upon him, said: smiling at your brother is charity.','Free charity. Everybody can afford it.'],
['Allah says in the Quran: indeed, with hardship comes ease. He says it twice, back to back, in Surah Ash-Sharh.','The scholars say one hardship cannot beat two eases.'],
['The Prophet, peace be upon him, said: the most beloved deeds to Allah are the ones done consistently, even if they are small.','Two rakat of night prayer every night beats a hundred once a year.'],
['Zakat is two and a half percent of savings you have held for a full lunar year above the nisab.','Talk to someone knowledgeable at your masjid to work out your number.'],
['The Prophet, peace be upon him, said: none of you truly believes until he loves for his brother what he loves for himself.','Imagine a locker room that lived by that one.'],
['Saying SubhanAllah, Alhamdulillah and Allahu Akbar 33 times each after prayer.','The Prophet taught that to Fatimah, may Allah be pleased with her, when she was tired.'],
['Allah says: so remember Me; I will remember you. Surah Al-Baqarah, verse 152.','What an honor. The Creator of everything remembers you when you remember Him.'],
['The Prophet, peace be upon him, said: whoever believes in Allah and the Last Day, let him speak good or stay silent.','Good advice for social media too.'],
['Jummah is the best day of the week. Read Surah Al-Kahf on Friday.','And make lots of salawat on the Prophet, peace be upon him.']];
const MONEY=[
['Compound interest: if you save money and it grows 7 percent a year, it roughly doubles every ten years.','The earlier you start, the more time does the heavy lifting.'],
['An emergency fund is usually three to six months of expenses, sitting somewhere safe.','So one bad month does not turn into a bad year.'],
['Credit card debt can charge more than 20 percent a year.','Pay the full balance every month if you can.'],
['Index funds own a little of a lot of companies, with low fees.','Lots of experts point beginners there. Always do your own homework.'],
['Many Muslims avoid interest and look for halal investing: no interest-based banks, no alcohol or gambling companies.','There are halal index funds and screening tools now. Ask a qualified advisor.']];
const HEALTH=[
['Drink water before you are thirsty. Thirst means you are already a little behind.','And on game day, start the day before.'],
['Walking just 30 minutes a day lowers the risk of heart disease.','Park farther from the store. Take the stairs.'],
['Stretch after you warm up, not before.','Cold muscles do not like being pulled.'],
['Your phone screen before bed makes it harder to fall asleep.','Put it down an hour before. Read something instead.']];
const TIPS=[['Traffic is heavy on the avenues downtown right now.','Take the side streets if you can, and watch the new traffic lights.'],['Construction season. Slow down in the work zones.','Fines double there, and the crews have families waiting at home.']];
const DAYS={'1-1':'New Year\'s Day. Fresh start.','1-15':'Martin Luther King Jr. was born on January 15, 1929.','2-14':'Valentine\'s Day.','3-14':'Pi Day: 3.14.','4-15':'The Titanic sank on April 15, 1912.','5-25':'Star Wars came out on May 25, 1977.','6-6':'D-Day, June 6, 1944: the Allied landings in Normandy.','7-4':'Independence Day in the United States.','7-20':'Apollo 11 landed on the Moon on July 20, 1969.','8-6':'The atomic bomb was dropped on Hiroshima on August 6, 1945.','9-11':'September 11, 2001. We remember everyone lost that day.','10-12':'Columbus reached the Americas in October 1492.','11-9':'The Berlin Wall fell on November 9, 1989.','12-17':'The Wright brothers flew at Kitty Hawk on December 17, 1903.','12-3':'December 3: Happy birthday to anyone celebrating today.'};
const POOLS={world:[WORLD,HISTORY,SCIENCE],science:[SCIENCE,SCIENCE,HEALTH],history:[HISTORY,HISTORY,WORLD],deen:[DEEN,DEEN,HISTORY],money:[MONEY,MONEY,WORLD],news:[WORLD,SCIENCE,HISTORY],traffic:[TIPS,HEALTH],sports:[HISTORY,HEALTH],pro:[HISTORY],local:[WORLD,HEALTH],callers:[WORLD],politics:[HISTORY,WORLD],elections:[HISTORY],local_pol:[WORLD],races:[HISTORY],fantasy:[SCIENCE],recap:[HISTORY],preview:[HEALTH]};
const NEWHOSTS={world:['Omar','Rachel'],science:['Dr. Lena','Marcus'],history:['Professor Hale','Yasmin']};
function seg(kind,n){const pools=POOLS[kind]||[WORLD];const o=[];const used=new Set();for(let k=0;k<n;k++){const P=pk(pools),it=pk(P);if(used.has(it))continue;used.add(it);o.push(['A',it[0]]);if(it[1])o.push(['B',it[1]]);if(it[2])o.push(['A',it[2]])}return o}
function today(){try{const L=PF.curL,d=L&&PF.L.curDate?PF.L.curDate(L):new Date();for(let k=0;k<4;k++){const x=new Date(d.getTime()-k*864e5),t=DAYS[(x.getMonth()+1)+'-'+x.getDate()];if(t)return(k?'This week in history: ':'On this day: ')+t}}catch(e){}return null}
const base=PF.TALK;if(!base)return;const old=base.script;
base.script=k=>{if(NEWHOSTS[k]){const [A,B]=NEWHOSTS[k],st=(PF.AUD&&PF.AUD.radio.name())||'';const o=[['A',`You're listening to ${st.split(' · ')[0]}. I'm ${A}.`],['B',`And I'm ${B}. Let's get into it.`]];const t=today();if(t)o.push(['A',t]);return o.concat(seg(k,5),[['A',pk(['Stay curious out there.','That is our show. Back after this.','Keep learning, keep growing.'])]])}
  let o=[];try{o=old(k)||[]}catch(e){o=[]}const extra=seg(k,2),t=today();if(t&&Math.random()<0.5)extra.unshift(['A',t]);const at=Math.max(2,Math.floor(o.length/2));return o.slice(0,at).concat([['A',pk(['Quick one before we go on.','Fun fact break.','Here is something I read this week.'])]],extra,o.slice(at))};
base.HOSTS=Object.assign(base.HOSTS||{},NEWHOSTS);PF.TALK2={DAYS,seg};})();
