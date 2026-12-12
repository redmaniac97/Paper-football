/* Audio: original music made live in the browser (no recordings, so nothing to license), sound effects,
   and spoken dialogue through the device's built-in text-to-speech voice. */
(function(){
/* iPhone only lets a page talk after it has spoken once during a tap: do that silently on the first touch */
(function(){let done=false;const go=()=>{if(done||!window.speechSynthesis)return;done=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};['pointerdown','touchend','click','keydown'].forEach(ev=>window.addEventListener(ev,go,{capture:true,passive:true}))})();
const LS='pf_audio_v1';let cfg={voice:true,music:true,vol:0.7,station:0,call:true};try{Object.assign(cfg,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem(LS,JSON.stringify(cfg))}catch(e){}};
let A=null,master=null,musicBus=null,sfxBus=null;
function ac(){if(!A){try{A=new(window.AudioContext||window.webkitAudioContext)();master=A.createGain();master.gain.value=cfg.vol;master.connect(A.destination);musicBus=A.createGain();musicBus.gain.value=0.55;musicBus.connect(master);sfxBus=A.createGain();sfxBus.gain.value=0.9;sfxBus.connect(master)}catch(e){return null}}
  if(A.state==='suspended')A.resume().catch(()=>{});return A}
/* browsers only allow sound after a tap: unlock on the first one */
/* iPhones mute web audio when the ring/silent switch is off: ask for a "playback" audio session, and keep a silent media element playing */
let silentEl=null;function iosUnlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  if(!silentEl){try{const n=8000,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    silentEl=document.createElement('audio');silentEl.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));silentEl.loop=true;silentEl.setAttribute('playsinline','');silentEl.volume=0.01}catch(e){}}
  try{silentEl&&silentEl.paused&&silentEl.play().catch(()=>{})}catch(e){}}
['pointerdown','keydown','touchstart','touchend','click'].forEach(ev=>window.addEventListener(ev,()=>{iosUnlock();ac();if(window.speechSynthesis&&!unlockedV){unlockedV=1;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}},{passive:true}));let unlockedV=0;

/* ---------- noise buffers ---------- */
let NB=null;function noise(){const a=ac();if(!a)return null;if(NB)return NB;NB=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NB}

/* ---------- instruments ---------- */
function env(g,t,a,d,s,r,peak){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(Math.max(0.0001,peak*s),t+a+d);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d+r)}
const hz=m=>440*Math.pow(2,(m-69)/12);
function kick(t,out,v=1){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);g.gain.setValueAtTime(0.9*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.35);o.connect(g);g.connect(out);o.start(t);o.stop(t+0.4)}
function snare(t,out,v=1,tone=180){const n=A.createBufferSource();n.buffer=noise();const f=A.createBiquadFilter();f.type='highpass';f.frequency.value=1200;const g=A.createGain();g.gain.setValueAtTime(0.45*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);n.connect(f);f.connect(g);g.connect(out);n.start(t);n.stop(t+0.2);
  const o=A.createOscillator(),og=A.createGain();o.frequency.value=tone;og.gain.setValueAtTime(0.25*v,t);og.gain.exponentialRampToValueAtTime(0.001,t+0.1);o.connect(og);og.connect(out);o.start(t);o.stop(t+0.12)}
function hat(t,out,v=1,open){const n=A.createBufferSource();n.buffer=noise();const f=A.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=A.createGain();g.gain.setValueAtTime(0.16*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+(open?0.25:0.05));n.connect(f);f.connect(g);g.connect(out);n.start(t);n.stop(t+0.3)}
/* frame drum (daf): deep "dum" and bright "tak" with jingles */
function daf(t,out,deep,v=1){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(deep?95:240,t);o.frequency.exponentialRampToValueAtTime(deep?70:200,t+0.15);g.gain.setValueAtTime((deep?0.8:0.35)*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+(deep?0.45:0.12));o.connect(g);g.connect(out);o.start(t);o.stop(t+0.5);
  if(!deep){const n=A.createBufferSource();n.buffer=noise();const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=6500;f.Q.value=3;const ng=A.createGain();ng.gain.setValueAtTime(0.2*v,t);ng.gain.exponentialRampToValueAtTime(0.001,t+0.16);n.connect(f);f.connect(ng);ng.connect(out);n.start(t);n.stop(t+0.2)}}
function synth(t,out,m,dur,type,peak,cut){const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type=type;o2.type=type;o.frequency.value=hz(m);o2.frequency.value=hz(m)*1.004;f.type='lowpass';f.frequency.value=cut||2200;o.connect(f);o2.connect(f);f.connect(g);g.connect(out);env(g,t,0.02,0.15,0.6,dur,peak);o.start(t);o2.start(t);o.stop(t+dur+0.4);o2.stop(t+dur+0.4)}
function keys(t,out,m,dur,peak){const o=A.createOscillator(),g=A.createGain(),t2=A.createOscillator(),tg=A.createGain();o.type='sine';o.frequency.value=hz(m);t2.frequency.value=hz(m)*2;tg.gain.value=0.25;t2.connect(tg);tg.connect(g);o.connect(g);g.connect(out);env(g,t,0.01,0.3,0.4,dur,peak);o.start(t);t2.start(t);o.stop(t+dur+0.5);t2.stop(t+dur+0.5)}
function bass(t,out,m,dur,peak){const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='triangle';o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=500;o.connect(f);f.connect(g);g.connect(out);env(g,t,0.01,0.1,0.7,dur,peak);o.start(t);o.stop(t+dur+0.3)}

/* ---------- stations: 25 music stations that write their own songs bar by bar, and 15 talk stations ---------- */
const PROG={maj:[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,17]],min:[[0,3,7,10],[8,12,15,19],[3,7,10,14],[10,14,17,20]],soul:[[2,5,9,12],[7,11,14,17],[0,4,7,11],[9,12,16,19]],dark:[[0,3,7,10],[0,3,7,10],[8,12,15,19],[7,10,14,17]],
  pop:[[0,4,7,12],[7,11,14,19],[9,12,16,21],[5,9,12,17]],blues:[[0,4,7,10],[5,9,12,15],[0,4,7,10],[7,11,14,17]],jazz:[[2,5,9,12],[7,11,14,17],[0,4,7,11],[0,4,7,11]],epic:[[0,3,7,12],[8,12,15,20],[5,8,12,17],[7,11,14,19]],afro:[[0,4,7,11],[5,9,12,16],[2,5,9,12],[7,11,14,17]]};
const X=(str)=>str.split('').map(c=>c==='x'?1:c==='o'?0.6:0);
/* drum patterns, 16 steps: k kick, s snare, h hat; c = chord sound; b = bass steps; sw = swing */
const PAT={
  boom:{k:X('x.........x....o'),s:X('....x.......x...'),h:X('x.x.x.x.x.x.x.x.'),c:'keys',b:[0,7,10],bl:2,sw:0.18},
  lofi:{k:X('x........x......'),s:X('....o.......o...'),h:X('o.o.o.o.o.o.o.o.'),c:'keys',b:[0,7,10],bl:2,sw:0.2,crackle:1},
  four:{k:X('x...x...x...x...'),s:X('....x.......x...'),h:X('..x...x...x...x.'),ho:1,c:'square',b:[0,2,4,6,8,10,12,14],bl:1.5},
  trap:{k:X('x.....x....o....'),s:X('........x.......'),h:X('xoxoxoxoxoxoxoxo'),c:'keys',b:[0,6,11],bl:5},
  wave:{k:X('x...x...x...x...'),s:X('....x.......x...'),h:X('.o.o.o.o.o.o.o.o'),c:'saw',b:[0,2,4,6,8,10,12,14],bl:1.5},
  house:{k:X('x...x...x...x...'),s:X('....o.......o...'),h:X('..x...x...x...x.'),ho:1,c:'stab',b:[2,6,10,14],bl:1.5},
  dnb:{k:X('x.........x.....'),s:X('....x.......x..o'),h:X('xoxoxoxoxoxoxoxo'),c:'pad',b:[0,10],bl:6},
  drill:{k:X('x......x..x.....'),s:X('......x.......x.'),h:X('x..x..x.x..x..x.'),c:'pad',b:[0,7,10],bl:3},
  reggaeton:{k:X('x...x...x...x...'),s:X('...x..x....x..x.'),h:X('x.x.x.x.x.x.x.x.'),c:'square',b:[0,3,8,11],bl:2},
  afro:{k:X('x..x....x..x....'),s:X('...x..x....x..x.'),h:X('x.xxx.xxx.xxx.xx'),c:'keys',b:[0,3,8,10],bl:2},
  rnb:{k:X('x.......x.x.....'),s:X('....x.......x...'),h:X('x.x.x.x.x.x.x.xo'),c:'keys',b:[0,8,11],bl:3,sw:0.12},
  funk:{k:X('x..x..x...x.....'),s:X('....x..o.o..x...'),h:X('xxxxxxxxxxxxxxxx'),c:'stab',b:[0,3,6,8,10,14],bl:1},
  rock:{k:X('x.....x.x.......'),s:X('....x.......x...'),h:X('x.x.x.x.x.x.x.x.'),c:'saw',b:[0,2,4,6,8,10,12,14],bl:1.8},
  country:{k:X('x.......x.......'),s:X('....x.......x...'),h:X('..x...x...x...x.'),c:'pluck',b:[0,8],bl:3,alt:1},
  jazz:{k:X('x.......o.......'),s:X('.......o......o.'),h:X('x...x.xx..x.x..x'),c:'keys',walk:1,sw:0.3},
  latin:{k:X('x..x..x.x..x..x.'),s:X('..x..x....x..x..'),h:X('x.x.x.x.x.x.x.x.'),c:'pluck',b:[0,3,6,8,11,14],bl:1},
  dub:{k:X('........x.......'),s:X('........x.......'),h:X('..x...x...x...x.'),c:'stab',off:1,b:[0,3,6],bl:3},
  chill:{k:X('x.......x.......'),s:X('............o...'),h:X('o...o...o...o...'),c:'pad',b:[0],bl:12},
  arp:{c:'arp',b:[0,8],bl:6},
  piano:{c:'piano',b:[0],bl:14},
  ambient:{c:'pad',b:[0],bl:15},
  epic:{k:X('x.......x.....x.'),s:X('........x.......'),c:'pad',b:[0,8],bl:6,arp:1},
  daf:{special:'daf'},
  tabla:{special:'tabla'},
  bells:{c:'bells',b:[0],bl:14}};
const STATIONS=[
  {n:'Paper FM · Hip-Hop',bpm:88,root:49,prog:'min',beat:'boom'},{n:'Chill Hop · Lo-Fi',bpm:78,root:50,prog:'soul',beat:'lofi'},{n:'Hit Radio · Pop',bpm:118,root:52,prog:'pop',beat:'four'},
  {n:'Game Day · Trap',bpm:140,root:46,prog:'dark',beat:'trap'},{n:'Night Drive · Synthwave',bpm:100,root:45,prog:'min',beat:'wave'},{n:'Club 104 · House',bpm:124,root:48,prog:'soul',beat:'house'},
  {n:'Jungle Line · Drum & Bass',bpm:172,root:45,prog:'min',beat:'dnb'},{n:'Block Radio · Drill',bpm:142,root:47,prog:'dark',beat:'drill'},{n:'Calor · Reggaeton',bpm:94,root:50,prog:'min',beat:'reggaeton'},
  {n:'Lagos Live · Afrobeats',bpm:104,root:51,prog:'afro',beat:'afro'},{n:'Smooth 98 · R&B',bpm:70,root:49,prog:'soul',beat:'rnb'},{n:'The Groove · Funk',bpm:108,root:52,prog:'blues',beat:'funk'},
  {n:'Overdrive · Rock',bpm:128,root:52,prog:'pop',beat:'rock'},{n:'Backroads · Country',bpm:112,root:55,prog:'maj',beat:'country'},{n:'Blue Note Lounge · Jazz',bpm:120,root:50,prog:'jazz',beat:'jazz'},
  {n:'Fiesta · Latin',bpm:100,root:53,prog:'maj',beat:'latin'},{n:'Island Wave · Reggae',bpm:76,root:50,prog:'maj',beat:'dub'},{n:'Sunset Chill',bpm:84,root:53,prog:'soul',beat:'chill'},
  {n:'Pixel FM · Chiptune',bpm:132,root:52,prog:'pop',beat:'arp'},{n:'Concert Hall · Piano',bpm:72,root:52,prog:'maj',beat:'piano'},{n:'Deep Space · Ambient',bpm:60,root:45,prog:'min',beat:'ambient'},
  {n:'Hype Mix · Stadium Anthems',bpm:96,root:48,prog:'epic',beat:'epic'},{n:'Daf Rhythms · Percussion only',bpm:96,root:0,prog:null,beat:'daf'},{n:'Tabla Taal · Percussion only',bpm:90,root:0,prog:null,beat:'tabla'},
  {n:'Music Box · Lullabies',bpm:66,root:60,prog:'maj',beat:'bells'},
  /* talk */
  {n:'The Fan 660 · Sports Talk',talk:'sports'},{n:'Paper Football Tonight · Sports',talk:'pro'},{n:'Hometown Huddle · Local Sports',talk:'local'},{n:'Monday Morning QB · Sports',talk:'recap'},
  {n:'The Preview Show · Sports',talk:'preview'},{n:'Capitol Report · Politics',talk:'politics'},{n:'Election Desk · Politics',talk:'elections'},
  {n:'Town Hall Radio · Politics',talk:'local_pol'},{n:'The Ballot Box · Politics',talk:'races'},{n:'Market Watch · Business',talk:'money'},{n:'Traffic & Weather Together',talk:'traffic'},
  {n:'Deen Daily · Islamic Talk',talk:'deen'},{n:'World Report · Real World Talk',talk:'world'},{n:'Curious Minds · Science',talk:'science'},{n:'Time Machine · History',talk:'history'},{n:'Late Night Callers · Sports',talk:'callers'},{n:'Quran · Mishary Alafasy',quran:1},{n:'Yasir Qadhi · Lectures',lect:'yq'},{n:'Yasir Qadhi · Seerah of the Prophet ﷺ',lect:'yqs'},{n:'Omar Suleiman · Lectures',lect:'os'},{n:'Nouman Ali Khan · Lectures',lect:'nak'},{n:'Bilal Assad · Lectures',lect:'ba'}];
let R=null;/* the running radio */const pk2=a=>a[Math.floor(Math.random()*a.length)];
function tone(t,out,m,dur,kind,peak){if(kind==='keys')return keys(t,out,m,dur,peak);if(kind==='piano'){keys(t,out,m,dur*1.2,peak*1.3);return}
  if(kind==='bells'){const o=A.createOscillator(),g=A.createGain(),o2=A.createOscillator(),g2=A.createGain();o.frequency.value=hz(m);o2.frequency.value=hz(m)*3.01;g2.gain.value=0.3;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(out);env(g,t,0.005,0.4,0.2,dur,peak*1.2);o.start(t);o2.start(t);o.stop(t+dur+0.6);o2.stop(t+dur+0.6);return}
  if(kind==='pluck'){const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.value=hz(m);f.type='lowpass';f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(400,t+0.3);o.connect(f);f.connect(g);g.connect(out);env(g,t,0.005,0.2,0.15,0.3,peak);o.start(t);o.stop(t+0.8);return}
  if(kind==='pad'){const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o2.type='triangle';o.frequency.value=hz(m);o2.frequency.value=hz(m)*1.006;f.type='lowpass';f.frequency.value=900;o.connect(f);o2.connect(f);f.connect(g);g.connect(out);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+dur*0.3);g.gain.linearRampToValueAtTime(0.0001,t+dur+0.4);o.start(t);o2.start(t);o.stop(t+dur+0.5);o2.stop(t+dur+0.5);return}
  if(kind==='stab'){synth(t,out,m,0.18,'sawtooth',peak*1.4,2400);return}
  synth(t,out,m,dur,kind==='saw'?'sawtooth':'square',peak,kind==='saw'?1400:1800)}
function tabla(t,out,k,v=1){const o=A.createOscillator(),g=A.createGain();const f=k==='na'?620:k==='ge'?110:k==='tin'?480:340;o.frequency.setValueAtTime(f*(k==='ge'?1.4:1),t);o.frequency.exponentialRampToValueAtTime(f,t+0.06);g.gain.setValueAtTime((k==='ge'?0.7:0.35)*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+(k==='ge'?0.5:0.2));o.connect(g);g.connect(out);o.start(t);o.stop(t+0.55)}
function crackle(t,out,dur){const n=A.createBufferSource();n.buffer=noise();const f=A.createBiquadFilter();f.type='highpass';f.frequency.value=3000;const g=A.createGain();g.gain.value=0.012;n.connect(f);f.connect(g);g.connect(out);n.start(t);n.stop(t+dur)}
function radioStart(i){radioStop();if(!cfg.music)return;const a=ac();if(!a)return;i=((i%STATIONS.length)+STATIONS.length)%STATIONS.length;cfg.station=i;saveCfg();const S=STATIONS[i];if(S.talk)return talkStart(S);if(S.quran||S.lect)return libStart(S);
  const out=A.createGain();out.gain.value=0;out.connect(musicBus);out.gain.linearRampToValueAtTime(1,A.currentTime+1.2);
  let seed=Math.floor(Math.random()*1e6);const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const st={S,out,next:A.currentTime+0.1,bar:0,song:0,timer:null,melody:[]};R=st;const spb=60/S.bpm,s16=spb/4,P=PAT[S.beat]||PAT.boom;
  const newSong=()=>{st.root=S.root+[0,2,-3,5,-2][Math.floor(rnd()*5)];st.prog=(PROG[S.prog]||[]).map(c=>c.slice());if(rnd()<0.5&&st.prog.length)st.prog.push(st.prog.shift());st.melody=[];for(let k=0;k<16;k++)st.melody.push(rnd()<0.55?[0,2,3,5,7,10,12][Math.floor(rnd()*7)]:null)};newSong();
  const sched=()=>{while(st.next<A.currentTime+0.6){const t0=st.next,b=st.bar,ch=st.prog[b%4]||[0,3,7],root=st.root,inSong=b%32,bar=spb*4,drop=inSong<2||inSong>=30;
      if(P.special==='daf'){const pat=[1,0,0,2,0,0,2,0,1,0,2,0,1,0,2,2];for(let k=0;k<16;k++){const t=t0+k*s16;if(pat[k]===1)daf(t,out,true);else if(pat[k]===2)daf(t,out,false,0.8)}}
      else if(P.special==='tabla'){const bol=['ge','na','tin','na','ge','ge','na','tin','na','ge','tin','na','ge','na','tin','na'];for(let k=0;k<16;k++)if(k%2===0||rnd()<0.45)tabla(t0+k*s16,out,bol[k],k%4===0?1:0.7)}
      else{for(let k=0;k<16;k++){const sw=P.sw&&k%2?s16*P.sw:0,t=t0+k*s16+sw;if(drop&&k>3)break;
          if(P.k&&P.k[k])kick(t,out,0.9*P.k[k]);if(P.s&&P.s[k])snare(t,out,0.75*P.s[k],S.beat==='rock'?210:180);if(P.h&&P.h[k])hat(t,out,0.6*P.h[k],P.ho&&k%4===2)}
        if(P.crackle)crackle(t0,out,bar);
        if(S.prog){if(P.c==='arp'||P.arp){for(let k=0;k<16;k++)tone(t0+k*s16,out,root+24+ch[k%ch.length]+(k>=8?12:0),s16*0.9,P.c==='arp'?'square':'bells',P.c==='arp'?0.03:0.035)}
          if(P.c!=='arp'){if(P.off)[2,6,10,14].forEach(k=>ch.forEach(n=>tone(t0+k*s16,out,root+12+n,s16,'stab',0.03)));else if(P.c==='stab')[0,3,6,10].forEach(k=>ch.forEach(n=>tone(t0+k*s16,out,root+12+n,s16,'stab',0.025)));
            else if(P.c==='pluck')[0,4,8,12].forEach((k,q)=>ch.forEach((n,j)=>tone(t0+k*s16+j*0.012,out,root+12+n,s16*2,'pluck',0.03)));
            else ch.forEach(n=>tone(t0+0.02,out,root+12+n,bar*0.9,P.c,P.c==='pad'?0.03:P.c==='piano'?0.05:0.05))}
          if(P.walk){[0,4,8,12].forEach((k,q)=>bass(t0+k*s16,out,root-12+[ch[0],ch[1],ch[2],ch[1]+1][q],s16*3.5,0.4))}
          else if(P.b)P.b.forEach((k,q)=>bass(t0+k*s16,out,root-12+(P.alt&&q%2?ch[2]-12:ch[0]),s16*(P.bl||2),0.35));
          if(inSong>=8&&inSong<24&&!['ambient','chill','dub'].includes(S.beat)){st.melody.forEach((m,k)=>{if(m!=null&&(k%2===0||rnd()<0.3))tone(t0+k*s16,out,root+24+((m+ch[0])%12)+(m>=12?12:0),s16*1.6,S.beat==='lofi'||S.beat==='piano'?'keys':S.beat==='bells'?'bells':S.beat==='country'||S.beat==='latin'?'pluck':'square',S.beat==='lofi'?0.05:0.03)})}}}
      st.next+=bar;st.bar++;if(st.bar%32===0){st.song++;newSong();if(st.song%2===0&&cfg.voice!==false&&window.speechSynthesis){const hl=PF.TALK&&PF.TALK.headline&&PF.TALK.headline(),nm=S.n.split(' · ')[0];const line=pk2([`${nm}. Your station for ${S.n.split(' · ')[1]||'great music'}.`,`You're listening to ${nm}.`,`${nm}, keeping you rolling.`])+(hl?' '+hl:'');try{out.gain.setTargetAtTime(0.35,A.currentTime,0.3)}catch(e){}speakNow(line,{host:'D',onend:()=>{try{out.gain.setTargetAtTime(1,A.currentTime,0.5)}catch(e){}}})}}}};
  sched();st.timer=setInterval(sched,200);if(PF.AUD.onStation)PF.AUD.onStation(S.n)}
/* talk radio: two hosts read today's script (written from your league, your town and this year's elections) over a quiet bed */
function talkStart(S){const out=A.createGain();out.gain.value=0;out.connect(musicBus);out.gain.linearRampToValueAtTime(0.25,A.currentTime+1);const st={S,out,talk:true,timer:null,tok:Math.random(),i:0};R=st;
  const bed=setInterval(()=>{if(R!==st)return;const t=A.currentTime+0.05;[0,4,7].forEach(n=>tone(t,out,50+n,3.6,'pad',0.012))},4000);st.timer=bed;
  const lines=(PF.TALK&&PF.TALK.script(S.talk))||[['A','Thanks for listening.']];st.lines=lines;
  const next=()=>{if(R!==st)return;if(st.i>=st.lines.length){st.i=0;st.lines=(PF.TALK&&PF.TALK.script(S.talk))||st.lines}const [who,txt]=st.lines[st.i++];speakNow(txt,{g:who==='B'?'f':'m',host:who,onend:()=>setTimeout(next,450)})};
  try{speechSynthesis.cancel()}catch(e){}setTimeout(next,700);if(PF.AUD.onStation)PF.AUD.onStation(S.n)}
function radioStop(){if(!R)return;const r=R;R=null;clearInterval(r.timer);if(r.el){try{r.el.pause();const u=r.el.src;r.el.removeAttribute('src');r.el.load();if(u&&u.startsWith('blob:'))URL.revokeObjectURL(u)}catch(e){}}if(r.lib)return;if(r.talk)try{speechSynthesis.cancel()}catch(e){}try{r.out.gain.cancelScheduledValues(A.currentTime);r.out.gain.setValueAtTime(r.out.gain.value,A.currentTime);r.out.gain.linearRampToValueAtTime(0,A.currentTime+0.4);setTimeout(()=>r.out.disconnect(),900)}catch(e){}}

/* ---------- your audio library: Quran recitations and lectures you add from your phone (kept on this device) ---------- */
const SURAHS='Al-Fatihah|Al-Baqarah|Al-Imran|An-Nisa|Al-Maidah|Al-Anam|Al-Araf|Al-Anfal|At-Tawbah|Yunus|Hud|Yusuf|Ar-Rad|Ibrahim|Al-Hijr|An-Nahl|Al-Isra|Al-Kahf|Maryam|Ta-Ha|Al-Anbiya|Al-Hajj|Al-Muminun|An-Nur|Al-Furqan|Ash-Shuara|An-Naml|Al-Qasas|Al-Ankabut|Ar-Rum|Luqman|As-Sajdah|Al-Ahzab|Saba|Fatir|Ya-Sin|As-Saffat|Sad|Az-Zumar|Ghafir|Fussilat|Ash-Shura|Az-Zukhruf|Ad-Dukhan|Al-Jathiyah|Al-Ahqaf|Muhammad|Al-Fath|Al-Hujurat|Qaf|Adh-Dhariyat|At-Tur|An-Najm|Al-Qamar|Ar-Rahman|Al-Waqiah|Al-Hadid|Al-Mujadilah|Al-Hashr|Al-Mumtahanah|As-Saff|Al-Jumuah|Al-Munafiqun|At-Taghabun|At-Talaq|At-Tahrim|Al-Mulk|Al-Qalam|Al-Haqqah|Al-Maarij|Nuh|Al-Jinn|Al-Muzzammil|Al-Muddaththir|Al-Qiyamah|Al-Insan|Al-Mursalat|An-Naba|An-Naziat|Abasa|At-Takwir|Al-Infitar|Al-Mutaffifin|Al-Inshiqaq|Al-Buruj|At-Tariq|Al-Ala|Al-Ghashiyah|Al-Fajr|Al-Balad|Ash-Shams|Al-Layl|Ad-Duha|Ash-Sharh|At-Tin|Al-Alaq|Al-Qadr|Al-Bayyinah|Az-Zalzalah|Al-Adiyat|Al-Qariah|At-Takathur|Al-Asr|Al-Humazah|Al-Fil|Quraysh|Al-Maun|Al-Kawthar|Al-Kafirun|An-Nasr|Al-Masad|Al-Ikhlas|Al-Falaq|An-Nas'.split('|');
let DB=null;function db(){return DB||(DB=new Promise((res,rej)=>{try{const r=indexedDB.open('pf-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}))}
const tx=(mode,fn)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction('f',mode),st=t.objectStore('f');const out=fn(st);t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);t.onerror=()=>rej(t.error)}));
function surahOf(name){const n=String(name).toLowerCase().replace(/\.[a-z0-9]+$/,'');const m=n.match(/(^|[^0-9])(\d{1,3})([^0-9]|$)/);if(m&&+m[2]>=1&&+m[2]<=114)return +m[2];const k=n.replace(/[^a-z]/g,'');const i=SURAHS.findIndex(x=>{const y=x.toLowerCase().replace(/[^a-z]/g,'');return k.includes(y)||k.includes(y.replace(/^(al|an|ar|as|at|ad|adh|ash|az)/,''))});return i>=0?i+1:null}
const LIB={SURAHS,add(kind,files,surah){const arr=[...files];return Promise.all(arr.map((f,j)=>{const sn=kind==='quran'?(surah||surahOf(f.name)):null;const id=kind+':'+(sn?String(sn).padStart(3,'0'):'')+':'+f.name+':'+f.size;return tx('readwrite',st=>st.put({id,kind,surah:sn,title:f.name.replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' '),blob:f,at:Date.now()}))}))},
  list(kind){return tx('readonly',st=>st.getAll()).then(a=>(a||[]).filter(x=>x.kind===kind).map(x=>({id:x.id,kind:x.kind,surah:x.surah,title:x.title,at:x.at})).sort((a,b)=>(a.surah||999)-(b.surah||999)||a.at-b.at)).catch(()=>[])},
  get(id){const mb=/^b:([a-z]+):(\d+)$/.exec(id);if(mb){const U=PF.LECT_URL&&PF.LECT_URL[mb[1]];if(U&&U[+mb[2]-1])return Promise.resolve({url:U[+mb[2]-1]});const D={yqs:'seerah',os:'omar',yq:'yasir',nak:'nouman',ba:'bilal'}[mb[1]];return Promise.resolve({url:D+'/'+mb[2].padStart(3,'0')+'.mp3'})}if(/^b:/.test(id))return Promise.resolve({url:'quran/'+id.slice(2).padStart(3,'0')+'.mp3'});return tx('readonly',st=>st.get(id))},del(id){if(/^b:/.test(id))return Promise.resolve();return tx('readwrite',st=>st.delete(id))}};
/* the full recitation by Mishary Alafasy ships with the game; your own files take the place of a surah if you add one */
{const _list=LIB.list;LIB.list=kind=>_list(kind).then(items=>{const lk=/^lecture:(\w+)$/.exec(kind),M=lk&&PF.LECT&&PF.LECT[lk[1]];if(M){return M.map((t,i)=>({id:'b:'+lk[1]+':'+(i+1),kind,title:t,builtin:true,at:0})).concat(items)}if(kind!=='quran')return items;const have=new Set(items.map(x=>x.surah).filter(Boolean)),b=[];for(let n=1;n<=114;n++)if(!have.has(n))b.push({id:'b:'+n,kind:'quran',surah:n,title:SURAHS[n-1],builtin:true,at:0});return items.concat(b).sort((a,c)=>(a.surah||999)-(c.surah||999)||a.at-c.at)})}
function libStart(S,startId){const kind=S.quran?'quran':'lecture'+(S.lect&&S.lect!==1?':'+S.lect:''),el=new Audio();el.setAttribute('playsinline','');el.volume=Math.min(1,cfg.vol+0.2);const st={S,lib:true,el,timer:null,kind,now:null};R=st;
  LIB.list(kind).then(items=>{if(R!==st)return;if(!items.length){PF.AUD.onLibEmpty&&PF.AUD.onLibEmpty(kind);return}let i=Math.max(0,items.findIndex(x=>x.id===startId));
    const play=()=>{if(R!==st)return;const it=items[i%items.length];LIB.get(it.id).then(rec=>{if(R!==st||!rec)return;if(el.src&&el.src.startsWith('blob:'))URL.revokeObjectURL(el.src);el.src=rec.url||URL.createObjectURL(rec.blob);st.now=it;el.play().catch(()=>{});PF.AUD.onStation&&PF.AUD.onStation(S.n+': '+(it.surah?`Surah ${it.surah}. ${SURAHS[it.surah-1]}`:it.title))})};
    el.onended=()=>{i++;play()};play()});if(PF.AUD.onStation)PF.AUD.onStation(S.n)}
/* ---------- ambience and effects ---------- */
let rainN=null;function rain(on,heavy){const a=ac();if(!a)return;if(!on){if(rainN){const r=rainN;rainN=null;try{r.g.gain.linearRampToValueAtTime(0,A.currentTime+0.8);setTimeout(()=>{try{r.n.stop()}catch(e){}},1000)}catch(e){}}return}
  if(rainN)return;const n=A.createBufferSource();n.buffer=noise();n.loop=true;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=heavy?3200:2200;const g=A.createGain();g.gain.value=0;n.connect(f);f.connect(g);g.connect(sfxBus);n.start();g.gain.linearRampToValueAtTime(heavy?0.22:0.12,A.currentTime+1.5);rainN={n,g}}
let eng=null;function engine(on,speed,top){const a=ac();if(!a)return;if(!on){if(eng){const e=eng;eng=null;try{e.g.gain.linearRampToValueAtTime(0,A.currentTime+0.3);setTimeout(()=>{try{e.o.stop();e.o2.stop()}catch(x){}},500)}catch(x){}}return}
  if(!eng){const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=380;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(sfxBus);o.start();o2.start();eng={o,o2,g}}
  const r=Math.min(1,Math.abs(speed)/(top||30)),gear=r*4%1,f=38+gear*55+r*40;eng.o.frequency.setTargetAtTime(f,A.currentTime,0.08);eng.o2.frequency.setTargetAtTime(f/2,A.currentTime,0.08);eng.g.gain.setTargetAtTime(0.035+r*0.04,A.currentTime,0.1)}
function blip(kind){const a=ac();if(!a)return;const t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.connect(g);g.connect(sfxBus);
  if(kind==='text'){o.frequency.setValueAtTime(1320,t);o.frequency.setValueAtTime(1760,t+0.08);g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.22)}
  else if(kind==='cash'){o.type='triangle';o.frequency.setValueAtTime(988,t);o.frequency.setValueAtTime(1319,t+0.07);g.gain.setValueAtTime(0.15,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.3)}
  else if(kind==='door'){o.type='sine';o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(523,t+0.15);g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.45)}
  else if(kind==='whistle'){o.type='sine';o.frequency.setValueAtTime(2600,t);const l=A.createOscillator(),lg=A.createGain();l.frequency.value=28;lg.gain.value=120;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+0.6);g.gain.setValueAtTime(0.12,t);g.gain.setValueAtTime(0.12,t+0.45);g.gain.exponentialRampToValueAtTime(0.001,t+0.6)}
  else{o.frequency.value=880;g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12)}o.start(t);o.stop(t+0.7)}
function crowd(sec,loud){const a=ac();if(!a)return;const t=A.currentTime,n=A.createBufferSource();n.buffer=noise();n.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=0.6;const g=A.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(loud?0.35:0.15,t+0.4);g.gain.exponentialRampToValueAtTime(0.0001,t+sec);n.connect(f);f.connect(g);g.connect(sfxBus);n.start(t);n.stop(t+sec+0.1)}


/* ---------- paper football sound effects (no commentary) ---------- */
const _sfxLast={};
function sfx(kind,amt){const a=ac();if(!a||!sfxBus)return;const now=a.currentTime;if(kind!=='slide'&&_sfxLast[kind]&&now-_sfxLast[kind]<1.6)return;_sfxLast[kind]=now;const t=now+0.01,nb=noise();
  const nz=(dur,type,f0,f1,q,g0,atk)=>{if(!nb)return;const s=a.createBufferSource();s.buffer=nb;s.loop=true;const f=a.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(g0,t+(atk||0.01));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(sfxBus);s.start(t,Math.random());s.stop(t+dur+0.05)};
  const tone=(f0,f1,st,dur,type,g0)=>{const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t+st);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+st+dur);g.gain.setValueAtTime(0.0001,t+st);g.gain.exponentialRampToValueAtTime(g0,t+st+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+st+dur);o.connect(g);g.connect(sfxBus);o.start(t+st);o.stop(t+st+dur+0.05)};
  if(kind==='slide'){const p=Math.max(0.15,Math.min(1,amt==null?0.6:amt)),dur=0.35+p*1.1;
    /* paper sliding across a wooden table: a soft papery hiss that fades as the ball slows */
    nz(dur,'bandpass',2600+p*1200,900,0.7,0.10+p*0.12,0.02);nz(dur*0.8,'lowpass',700,200,0.5,0.05+p*0.05,0.03)}
  else if(kind==='kick'){/* a finger flick: snap + a little thump */nz(0.06,'highpass',3000,2000,0.8,0.35,0.002);tone(160,55,0,0.16,'sine',0.5)}
  else if(kind==='first'){/* first down: bright rising chime */[[784,0],[988,0.09],[1319,0.18]].forEach(([f,s])=>tone(f,f,s,0.32,'triangle',0.16));try{crowd(1.4,false)}catch(e){}}
  else if(kind==='turnover'){/* interception, fumble, sack or turnover on downs: a falling horn and a groan */tone(330,196,0,0.55,'sawtooth',0.09);tone(247,147,0.05,0.6,'square',0.05);nz(1.2,'bandpass',500,260,0.6,0.12,0.25)}
  else if(kind==='good'){/* through the uprights: a clean ding and the crowd */tone(1568,1568,0,0.7,'sine',0.2);tone(2093,2093,0.06,0.6,'sine',0.1);try{crowd(2.2,true)}catch(e){}}
  else if(kind==='miss'){/* no good: a dull thunk and a groan */tone(120,70,0,0.25,'sine',0.45);nz(0.08,'lowpass',900,300,0.7,0.25,0.004);nz(1.1,'bandpass',420,220,0.7,0.1,0.3)}
  else if(kind==='td'){[[523,0],[659,0.1],[784,0.2],[1047,0.3]].forEach(([f,s])=>tone(f,f,s,0.4,'triangle',0.15));try{crowd(2.6,true)}catch(e){}}
  else if(kind==='end'){/* final horn */[[233,0],[294,0]].forEach(([f])=>{const o=a.createOscillator(),g=a.createGain(),lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.09,t+0.04);g.gain.setValueAtTime(0.09,t+1.3);g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);o.connect(lp);lp.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+1.7)});try{crowd(3,true)}catch(e){}}}
/* ---------- spoken dialogue ---------- */
let voices=[];const loadV=()=>{try{voices=speechSynthesis.getVoices()||[];VSORT=null}catch(e){}};if(window.speechSynthesis){loadV();speechSynthesis.onvoiceschanged=loadV}
const clean=t=>String(t||'').replace(/<[^>]+>/g,' ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}✓✕⏩⏱⏳🕒]/gu,'').replace(/\$([\d,]+)/g,'$1 dollars').replace(/\s+/g,' ').trim();
function pickVoice(g){const en=voices.filter(v=>/^en/i.test(v.lang));if(!en.length)return null;const fem=/female|samantha|victoria|karen|moira|tessa|zira|susan|allison|ava|serena|fiona|google us english/i,male=/male|daniel|alex|fred|david|mark|tom|aaron|arthur|rishi|google uk english male/i;
  const pool=g==='f'?en.filter(v=>fem.test(v.name)&&!/\bmale\b/i.test(v.name)):g==='m'?en.filter(v=>male.test(v.name)&&!/female/i.test(v.name)):en.filter(v=>/en-US/i.test(v.lang));return pool[0]||en.find(v=>/en-US/i.test(v.lang))||en[0]}
let lastSpoken='',lastT=0;
function speak(t,o){o=o||{};if(!cfg.voice||!window.speechSynthesis)return;if(R&&R.talk&&!o.force)return;const s=clean(t);if(!s||s.length<2)return;const now=Date.now();if(s===lastSpoken&&now-lastT<4000)return;lastSpoken=s;lastT=now;
  try{if(o.queue!==true)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.slice(0,300));const v=pickVoice(o.g);if(v)u.voice=v;u.rate=o.rate||1.04;u.pitch=o.pitch||(o.g==='f'?1.12:o.g==='m'?0.92:1);u.volume=Math.min(1,cfg.vol+0.25);speechSynthesis.speak(u)}catch(e){}}
/* ten voices: the best-sounding English voices on the device (Enhanced, Premium, Natural and Neural ones first), each with its own pitch and pace */
const VPROF=[{g:'m',p:0.92,r:1.04},{g:'f',p:1.08,r:1.03},{g:'m',p:0.82,r:0.98},{g:'f',p:1.2,r:1.08},{g:'m',p:1.02,r:1.1},{g:'f',p:0.96,r:1.0},{g:'m',p:0.88,r:1.12},{g:'f',p:1.12,r:0.96},{g:'m',p:0.97,r:0.94},{g:'f',p:1.02,r:1.06}];
const qual=v=>(/premium|enhanced|neural|natural|siri/i.test(v.name)?3:0)+(/google|microsoft|samantha|daniel|karen|moira|ava|evan|zoe|alex|aaron|nicky/i.test(v.name)?1:0)+(v.localService?0.5:0);
let VSORT=null;function vsort(){const en=voices.filter(v=>/^en/i.test(v.lang));VSORT=en.sort((a,b)=>qual(b)-qual(a));return VSORT}
function profVoice(i){const P=VPROF[i%10],L=VSORT&&VSORT.length?VSORT:vsort();if(!L.length)return{v:null,P};const fem=/female|samantha|victoria|karen|moira|tessa|zira|susan|allison|ava|serena|fiona|zoe|nicky|kate|martha|catherine|google us english$/i,male=/\bmale|daniel|alex|fred|david|mark|tom|aaron|arthur|rishi|evan|oliver|gordon|reed|lee|google uk english male/i;
  const pool=L.filter(v=>P.g==='f'?fem.test(v.name):male.test(v.name)),src=pool.length?pool:L;return{v:src[Math.floor(i/2)%src.length],P}}
function hostVoice(h){const i={A:0,B:1,P:4,C:2,N:6,D:3}[h];return profVoice(i==null?0:i).v}
const HOSTPROF={};function stationProf(h){const st=(R&&R.S&&R.S.n)||'',k=[...st].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);return h==='A'?k%10:h==='B'?(k%10+3)%10:{P:4,C:2,D:3,N:6}[h]||0}
function speakNow(t,o){o=o||{};if(!window.speechSynthesis){o.onend&&setTimeout(o.onend,1500);return}const s=clean(t);if(!s){o.onend&&o.onend();return}
  try{const u=new SpeechSynthesisUtterance(s.slice(0,320));let v=null,pp=null;if(o.lang){v=voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith(o.lang))||null;u.lang=o.lang}else if(o.prof!=null){const r=profVoice(o.prof);v=r.v;pp=r.P}else if(o.host){const r=profVoice(stationProf(o.host));v=r.v;pp=r.P}else v=pickVoice(o.g);if(v)u.voice=v;u.rate=o.rate||(pp?pp.r:1.05);u.pitch=o.pitch||(pp?pp.p:1);u.volume=Math.min(1,cfg.vol+0.25);let done=0;const fin=()=>{if(done)return;done=1;o.onend&&o.onend()};u.onend=fin;u.onerror=fin;
    setTimeout(fin,Math.max(2500,s.length*95));speechSynthesis.speak(u)}catch(e){o.onend&&o.onend()}}
function hush(){try{speechSynthesis.cancel()}catch(e){}}

/* ---------- the broadcast booth: a play-by-play voice and a color analyst ---------- */
const BQ=[];let bBusy=false,bLast=0,bOpen=0;
function bNext(){if(bBusy||!BQ.length)return;const [who,t]=BQ.shift();bBusy=true;speakNow(t,{host:who==='P'?'P':'C',rate:who==='P'?1.12:1.0,onend:()=>{bBusy=false;setTimeout(bNext,180)}})}
function booth(lines,pri){if(!cfg.call||!window.speechSynthesis)return;if(R&&R.talk){try{radioStop()}catch(e){}}if(bBusy&&Date.now()-bLast>15000){bBusy=false}bLast=Date.now();if(!pri&&(bBusy||BQ.length))return;if(pri){BQ.length=0}lines.forEach(l=>BQ.push(l));bNext()}
function call(text,big,c){if(!cfg.call)return;const t=String(text||''),pk=a=>a[Math.floor(Math.random()*a.length)],n=c&&c.n||['Home','Away'],me=n[c?c.t:0],op=n[c?1-c.t:1],sc=c?`${n[0]} ${c.s[0]}, ${n[1]} ${c.s[1]}`:'',now=Date.now();
  if(!bOpen||now-bOpen>3*3600e3){bOpen=now;booth([['P',`Welcome in, everybody. ${n[1]} visiting ${n[0]} today. I'm Jim Hollis with Marcus Reed.`],['C',pk(['Should be a great one, Jim. Both teams have something to prove.','Perfect day for paper football. Let\'s get it on.'])]],true);return}
  const L=[];
  if(/TOUCHDOWN|^TD /i.test(t)){L.push(['P',pk([`He flicks... it's in! Touchdown, ${me}!`,`Right on the money! Touchdown ${me}!`,`Into the end zone! Six for ${me}!`])]);if(sc)L.push(['P',sc+'.']);L.push(['C',pk(['What touch on that flick. That\'s textbook.','You can\'t defend that. Perfect weight on the ball.','That\'s why you practice the soft flick all week.',/PERFECT/.test(t)?'Perfect! Dead center. Doesn\'t get better than that.':'Big momentum swing right there.'])])}
  else if(/FIELD GOAL|field goal is good|^FG|good!/i.test(t)&&!/No good/i.test(t)){L.push(['P',pk([`It's up... and it's good!`,`Right through the uprights!`])]);if(sc)L.push(['P',sc+'.']);if(Math.random()<0.6)L.push(['C',pk(['Steady hand on that kick.','Points are points. Smart to take them.'])])}
  else if(/tries a field goal/i.test(t))L.push(['P',`${me} sends out the kicking hand for a field goal try.`]);
  else if(/No good/i.test(t)){L.push(['P',pk(['No good!','And it\'s off the mark. No good.'])]);L.push(['C',pk(['Just a little too much on it.','He\'ll want that one back.'])])}
  else if(/FUMBLE/i.test(t)){L.push(['P',`Fumble! ${op} recovers!`]);L.push(['C','Ball security! You cannot give it away like that.'])}
  else if(/First down/i.test(t)){if(Math.random()<0.7)L.push(['P',pk([`That moves the chains. First down, ${me}.`,`First down ${me}.`])]);if(Math.random()<0.3)L.push(['C',pk(['Nice controlled flick.','That\'s how you sustain a drive.'])])}
  else if(/Off the table|Too far/i.test(t)){L.push(['P',pk(['Oh, too much on that one. Sails right off the table.','Way too hot. Off the end.'])]);if(Math.random()<0.5)L.push(['C',pk(['You\'ve got to feather that.','Adrenaline got him there.'])])}
  else if(/^Short/i.test(t)){if(Math.random()<0.6)L.push(['P',pk(['Comes up short.','Not enough on it.'])])}
  else if(/Turnover on downs/i.test(t)){L.push(['P',`Turnover on downs! ${op} takes over.`]);L.push(['C','Huge stop. That\'s a game-changer.'])}
  else if(/punts/i.test(t))L.push(['P',`${me} will punt it away.`]);
  else if(/Safety/i.test(t)){L.push(['P','Safety! Two points!']);L.push(['C','Pinned deep and they paid for it.'])}
  else if(/2-point/i.test(t))L.push(['P','The two-point try is good!']);
  else if(/Going for 2/i.test(t))L.push(['P',`${me} is going for two!`]);
  else if(/onside/i.test(t))L.push(['P',/recovered/i.test(t)?'Onside kick recovered! What a play!':'Here comes the onside kick attempt.']);
  else if(/Timeout/i.test(t))L.push(['P',t.replace(/\(defense\)/,'').replace(/\..*/,'')+'.']);
  else if(/Overtime/i.test(t)){L.push(['P','We are headed to overtime!']);L.push(['C','You love to see it. Next score wins it.'])}
  else if(/challenges/i.test(t))L.push(['P',t]);
  else if(/Simulated to the final|final whistle/i.test(t)&&sc)L.push(['P',`That's the final. ${sc}.`]);
  else if(/^\d(st|nd|rd|th) &/i.test(t)&&Math.random()<0.25&&now-bLast>9000)L.push(['P',t.replace(/·/g,',').replace(/&/,'and')]);
  if(!L.length)return;bLast=now;booth(L,!!big)}
PF.AUD={sfx,call,booth,cfg,profVoice,voicesList:()=>voices,saveCfg,ac,STATIONS,speakNow,iosUnlock,LIB,radio:{play:(i,id)=>{radioStop();ac();cfg.station=i;saveCfg();libStart(STATIONS[i],id)},start:radioStart,stop:radioStop,on:()=>!!R,station:()=>cfg.station,name:()=>R?R.S.n:''},rain,engine,blip,crowd,speak,hush,
  setVol(v){cfg.vol=v;saveCfg();if(master)master.gain.value=v},toggle(k){cfg[k]=!cfg[k];saveCfg();if(k==='music'&&!cfg.music)radioStop();if(k==='voice'&&!cfg.voice)hush();return cfg[k]}};
})();
