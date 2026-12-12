/* Weekly newspapers: four papers cover what went down at your level each week, from your town out to the whole
   country. PF.NEWS.issues(L) builds this week's four; buy one to read it in full, and it's saved for good. */
(function(){window.PF=window.PF||{};
const LG=()=>PF.L,esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hs=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
function rng(seed){let a=hs(seed)||1;return()=>{a^=a<<13;a>>>=0;a^=a>>>17;a^=a<<5;a>>>=0;return(a%100000)/100000}}
const ST_N=Object.fromEntries('AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC Washington D.C.|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|').map(x=>[x.slice(0,2),x.slice(3)]));
const PRICE={town:1,county:2,state:3,nation:5};
const SUF={prek:'Preschool',k2:'Elementary',e35:'Elementary',elem:'Elementary',ms:'Middle School',hs:'High School'};

function where(L){const S=L.staff,c=L.career,home=(S&&S.home)||(c&&c.home)||L.home||{},lv=L.level,mine=myTid(L),T=mine!=null?L.teams[mine]:null;
  const big=['college','pro'].includes(lv)&&T;let town=big?T.city:home.town||(T&&T.town)||(T&&T.city)||'Hometown',st=home.state||'',county=home.county||'';
  if(big&&PF.GEO){const w=PF.GEO.where(T.city,'',T.cc||'US');st=w.cc==='US'?w.state:'';county=''}
  const cc=(T&&T.cc)||home.cc||L.cc||'US',country=cc==='US'?'United States':((PF.INDY&&PF.INDY.country(cc))||{}).name||cc;
  if(!county&&st&&PF.GEO&&PF.GEO.townAt){const o=PF.GEO.townAt(town,st);if(o&&o.c)county=o.c}
  return{town,county,st,stName:ST_N[st]||st||country,cc,country}}
function myTid(L){if(L.staff)return L.staff.tid;const p=L.career&&L.players[L.career.pid];return p?p.team:null}
/* the week to report on: the last one with results */
function lastWeek(L){const S=L.schedule||[];if(L.phase==='regular'){for(let w=Math.min(L.week,S.length-1);w>=0;w--)if((S[w]||[]).some(g=>g.r))return w;return -1}return S.length-1}
const perf=b=>(b.py||0)/25+(b.ptd||0)*4-(b.pint||0)*2+(b.ry||0)/10+(b.rtd||0)*6+(b.rcy||0)/10+(b.rctd||0)*6+(b.dint||0)*5+(b.fgm||0)*2;
function line(b){return[b.pa?`${b.pc||0}/${b.pa} for ${b.py||0} yds${b.ptd?`, ${b.ptd} TD`:''}${b.pint?`, ${b.pint} INT`:''}`:'',b.ra?`${b.ra} rushes, ${b.ry||0} yds${b.rtd?`, ${b.rtd} TD`:''}`:'',b.rc?`${b.rc} catches, ${b.rcy||0} yds${b.rctd?`, ${b.rctd} TD`:''}`:'',b.dint?`${b.dint} INT on defense`:'',b.fgm?`${b.fgm} FG`:''].filter(Boolean).join(', ')}
function star(L,g){if(!g.bx)return null;let best=null;Object.entries(g.bx).forEach(([pid,b])=>{const v=perf(b);if(!best||v>best.v)best={pid,b,v}});if(!best)return null;const p=L.players[best.pid];return p?{name:p.name,pos:p.pos,tid:best.b.t,line:line(best.b),v:best.v,pid:best.pid}:null}
function gameStory(L,g){const lg=LG(),H=L.teams[g.h],A=L.teams[g.a],s=g.r.s,hw=s[0]>s[1],W=hw?H:A,Lo=hw?A:H,ws=Math.max(...s),ls=Math.min(...s),m=ws-ls,st=star(L,g);
  const verb=s[0]===s[1]?'tie':m>=21?'rout':m<=3?'edge':m<=8?'hold off':'beat';
  const h=s[0]===s[1]?`${lg.tname(H)} and ${lg.tname(A)} play to a ${ws}-${ls} tie`:`${W.nick} ${verb==='rout'?'rout':verb==='edge'?'edge':verb==='hold off'?'hold off':'beat'} ${Lo.nick} ${ws}-${ls}`;
  return{h,s:`${g.riv?'In the rivalry game, ':''}${g.fnl?'Under the Friday night lights, ':''}${s[0]===s[1]?'Neither side could pull away.':`${lg.tname(W)} ${m>=21?'ran away from':m<=3?'survived':'got past'} ${lg.tname(Lo)}${g.r.ot?' in overtime':''}.`}${st?` ${st.name} led the way with ${st.line||'a big day'}.`:''}`,g,star:st}}
/* made-up games elsewhere, using real towns from other counties (school) or a mix (pro/college) */
function elsewhere(L,scope,n,R){const lv=L.level,W=where(L),out=[],NK=LG().NICKS||['Tigers'];const pick=a=>a[Math.floor(R()*a.length)];
  const towns=[];if(scope==='state'&&W.st&&PF.TOWNS&&PF.TOWNS[W.st]){Object.keys(PF.TOWNS[W.st]).forEach(c=>{if(c===W.county)return;const ts=PF.townsGeo?PF.townsGeo(W.st,c):[];ts.filter(x=>x.pop>4000).forEach(x=>towns.push(x.town))})}
  else if(PF.TOWNS){const sts=Object.keys(PF.TOWNS).filter(s=>s!==W.st);for(let i=0;i<60;i++){const s=pick(sts),cs=Object.keys(PF.TOWNS[s]);const c=pick(cs),ts=(PF.townsGeo?PF.townsGeo(s,c):[]).filter(x=>x.pop>8000);if(ts.length)towns.push(pick(ts).town+', '+s)}}
  if(!towns.length)return out;const suf=SUF[lv]||'';
  for(let i=0;i<n;i++){const a=pick(towns),b=pick(towns);if(a===b)continue;const sa=Math.floor(R()*5)*7+Math.floor(R()*4)*3,sb=Math.floor(R()*5)*7+Math.floor(R()*3)*3;
    const nm=t=>['college','pro'].includes(lv)?`${t.split(',')[0]} ${pick(NK)}`:`${t.split(',')[0]} ${suf}${t.includes(',')?` (${t.split(', ')[1]})`:''}`;out.push({a:nm(a),b:nm(b),sa,sb:sa===sb?sb+3:sb})}return out}

function issues(L){const lg=LG();if(!lg)return[];const w=lastWeek(L);if(w<0)return[];const S=L.schedule[w]||[],done=S.filter(g=>g.r),W=where(L),mine=myTid(L),R=rng(L.id+':'+L.season+':'+w);
  const lvl=lg.lvLabel?lg.lvLabel(L.level,L.set&&L.set.squad):L.level,date=lg.weekDate&&lg.fmtDate?lg.fmtDate(lg.weekDate(L,L.season,'r',w,L.schedule.length)).split(' · ')[0]:'',me=L.career&&L.players[L.career.pid];
  const myG=done.find(g=>g.h===mine||g.a===mine),stories=done.map(g=>gameStory(L,g)).sort((a,b)=>(b.star?b.star.v:0)-(a.star?a.star.v:0));
  const stand=(lg.standings?lg.standings(L):[]).slice(0,8).map(x=>({n:lg.tname(x.t),r:`${x.r.w}-${x.r.l}${x.r.t?'-'+x.r.t:''}`,me:x.t.id===mine}));
  const tx=(L.tx||[]).filter(x=>x.season===L.season).slice(-40),txW=(()=>{const a=(L.txAt||{})[L.season+'_'+w],b=(L.txAt||{})[L.season+'_'+(w+1)];return a!=null?(L.tx||[]).slice(a,b??undefined).map(x=>x.text):tx.slice(-8).map(x=>x.text)})();
  const potw=stories.filter(x=>x.star)[0];const base={season:L.season,week:w+1,date,lvl};
  const nm=(k,arr)=>arr[hs(W.town+W.county+W.st+k)%arr.length];
  /* town */
  const t={...base,scope:'town',paper:`The ${W.town} ${nm('t',['Herald','Gazette','Tribune','Ledger','Courier','Bulletin'])}`,where:W.town,stories:[]};
  if(myG){const g=gameStory(L,myG),T=L.teams[mine],won=(myG.h===mine?myG.r.s[0]>myG.r.s[1]:myG.r.s[1]>myG.r.s[0]),opp=L.teams[myG.h===mine?myG.a:myG.h];t.head=`${won?'VICTORY':myG.r.s[0]===myG.r.s[1]?'DEADLOCK':'HEARTBREAK'}: ${g.h}`;t.stories.push({h:`${T.nick} ${won?'top':'fall to'} ${opp.nick}${myG.riv?' in rivalry clash':''}`,t:g.s+(won?' The whole town was buzzing afterward.':' Fans are already looking ahead to next week.')})
    if(me&&myG.bx&&myG.bx[me.id]){const b=myG.bx[me.id],ln=line(b);t.stories.push({h:`Local ${me.pos} ${me.name.split(' ').pop()} ${perf(b)>15?'shines':perf(b)>5?'contributes':'grinds it out'}`,t:ln?`${me.name} finished with ${ln}.`:`${me.name} saw the field but didn't record big numbers this week.`})}}
  else t.head=`${W.town} awaits its next game`;
  const nx=(L.schedule[w+1]||[]).find(g=>g.h===mine||g.a===mine);if(nx){const o=L.teams[nx.h===mine?nx.a:nx.h];t.stories.push({h:`Next up: ${lg.tname(o)}`,t:`${nx.h===mine?'Home':'On the road'} next week${nx.riv?'. It\'s the rivalry game, so expect a packed house':''}${nx.fnl?' under the Friday night lights':''}.`})}
  txW.filter(x=>me&&x.includes(me.name.split(' ')[0])).slice(0,2).forEach(x=>t.stories.push({h:'Around town',t:x}));
  /* county (your league) */
  const lgName=['college','pro'].includes(L.level)?'the league':`${W.county?W.county+(W.st==='LA'?' Parish':' County'):'the county'}`;
  const c={...base,scope:'county',paper:W.county?`${W.county} ${W.st==='LA'?'Parish':'County'} ${nm('c',['Courier','Press','Register','Times','Observer'])}`:`The ${W.town} Area ${nm('c',['Courier','Press','Register'])}`,where:lgName,
    head:stories[0]?stories[0].h.toUpperCase():'QUIET WEEK',stories:stories.slice(0,5).map(x=>({h:x.h,t:x.s})),scores:done.map(g=>({a:lg.tname(L.teams[g.a]),b:lg.tname(L.teams[g.h]),sa:g.r.s[1],sb:g.r.s[0],riv:!!g.riv})),stand,potw:potw?{n:potw.star.name,t:lg.tname(L.teams[potw.star.tid]||{}),l:potw.star.line}:null};
  txW.slice(0,4).forEach(x=>c.stories.push({h:'League notes',t:x}));
  /* state */
  const leader=stand[0],st={...base,scope:'state',paper:`The ${W.stName} ${nm('s',['Star','Sentinel','Chronicle','Journal','Post'])}`,where:W.stName,stories:[]},ext=elsewhere(L,'state',7,R);
  st.head=leader?`${leader.n.toUpperCase()} ${leader.r.startsWith('0-')?'STILL SEARCHING':'LEADS ' +(['college','pro'].includes(L.level)?'THE LEAGUE':'THE COUNTY')} (${leader.r})`:'AROUND THE STATE';
  if(potw)st.stories.push({h:`${potw.star.name} turns heads statewide`,t:`${potw.star.name} of ${lg.tname(L.teams[potw.star.tid]||{})} put up ${potw.star.line||'big numbers'}, one of the best lines in ${W.stName} at the ${lvl.toLowerCase()} level this week.`});
  if(stories[1])st.stories.push({h:stories[1].h,t:stories[1].s});
  st.scores=ext.map(x=>({a:x.a,b:x.b,sa:x.sa,sb:x.sb}));st.stories.push({h:'Around the state',t:ext.length?`${ext[0].sa>ext[0].sb?ext[0].a:ext[0].b} won a wild one, ${Math.max(ext[0].sa,ext[0].sb)}-${Math.min(ext[0].sa,ext[0].sb)}. More scores from across ${W.stName} below.`:'Busy week across the state.'});
  /* nation */
  const na={...base,scope:'nation',paper:W.cc==='US'?nm('n',['The American Ledger','National Sports Weekly','The Coast to Coast Times']):`${W.country} National Sports Weekly`,where:W.country,stories:[]},ext2=elsewhere(L,'nation',6,R);
  const meRank=me&&potw&&potw.star.pid===me.id;na.head=meRank?`${me.name.toUpperCase()} IS THE TALK OF THE NATION`:potw&&['college','pro'].includes(L.level)?`${potw.star.name.toUpperCase()} STEALS THE SHOW`:`${lvl.toUpperCase()} FOOTBALL ROUNDUP`;
  if(['college','pro'].includes(L.level)){stories.slice(0,3).forEach(x=>na.stories.push({h:x.h,t:x.s}));na.stand=stand.slice(0,5)}
  else{if(meRank)na.stories.push({h:`From ${W.town} to the national spotlight`,t:`${me.name} posted ${potw.star.line}, among the best ${lvl.toLowerCase()} performances anywhere this week.`});na.stories.push({h:'Coast to coast',t:`Big games all over the country this week. ${ext2[0]?`${ext2[0].sa>ext2[0].sb?ext2[0].a:ext2[0].b} headlined the action.`:''}`});na.scores=ext2.map(x=>({a:x.a,b:x.b,sa:x.sa,sb:x.sb}))}
  if(PF.W&&PF.W.mkt){const M=PF.W.mkt(L),d=M.idxD||[];if(d.length>14){const ch=(d[d.length-1]/d[Math.max(0,d.length-14)]-1)*100;na.stories.push({h:`Markets: PF 500 ${ch>=0?'up':'down'} ${Math.abs(ch).toFixed(1)}%`,t:`The index closed at ${M.idx.toFixed(2)}. ${ch>3?'Investors are cheering.':ch<-3?'A rough stretch for investors.':'A quiet couple of weeks on the market.'}`})}}
  return[t,c,st,na].map(x=>({...x,price:PRICE[x.scope],key:`${L.season}_${w}_${x.scope}`}))}

function render(x){const sc=(x.scores||[]).map(s=>`<tr><td>${esc(s.a)}</td><td style="text-align:right">${s.sa}</td></tr><tr><td>${esc(s.b)}${s.riv?' 🔥':''}</td><td style="text-align:right">${s.sb}</td></tr><tr><td colspan="2" style="border-bottom:1px solid #bbb;height:4px"></td></tr>`).join('');
  return `<div class="paper" style="background:#f6f1e3;color:#1c1917;padding:14px 14px 10px;border-radius:6px;font-family:Georgia,'Times New Roman',serif">
    <div style="text-align:center;border-bottom:3px double #1c1917;padding-bottom:6px"><div style="font:900 26px 'Old English Text MT',Georgia,serif;letter-spacing:.5px">${esc(x.paper)}</div><div style="font-size:11px;display:flex;justify-content:space-between;margin-top:4px"><span>${esc(x.where)}</span><span>${esc(x.date)}</span><span>Week ${x.week} · ${x.season}</span><span>$${x.price.toFixed(2)}</span></div></div>
    <h2 style="font:900 21px Georgia,serif;text-align:center;margin:10px 0 8px;line-height:1.15;color:#1c1917">${esc(x.head)}</h2>
    ${x.stories.map((s,i)=>`<div style="margin:8px 0;${i?'border-top:1px solid #a8a29e;padding-top:6px':''}"><b style="font-size:${i?14:16}px">${esc(s.h)}</b><p style="margin:3px 0 0;font-size:13px;line-height:1.4">${esc(s.t)}</p></div>`).join('')}
    ${x.potw?`<div style="border:1px solid #1c1917;padding:6px;margin:8px 0;font-size:13px"><b>★ Player of the Week:</b> ${esc(x.potw.n)}, ${esc(x.potw.t)}${x.potw.l?` · ${esc(x.potw.l)}`:''}</div>`:''}
    ${sc?`<div style="margin-top:8px"><b style="font-size:13px;letter-spacing:1px">SCORES</b><table style="width:100%;font-size:12px;border-collapse:collapse">${sc}</table></div>`:''}
    ${x.stand&&x.stand.length?`<div style="margin-top:8px"><b style="font-size:13px;letter-spacing:1px">STANDINGS</b><table style="width:100%;font-size:12px">${x.stand.map((s,i)=>`<tr style="${s.me?'font-weight:900':''}"><td>${i+1}. ${esc(s.n)}</td><td style="text-align:right">${esc(s.r)}</td></tr>`).join('')}</table></div>`:''}
  </div>`}
function buy(L,b,x){if(!b)return{ok:false,msg:'No money.'};b.papers=b.papers||[];if(b.papers.some(p=>p.key===x.key))return{ok:true,msg:'Already yours.'};if(b.cash<x.price)return{ok:false,msg:'Not enough cash.'};b.cash-=x.price;b.papers.unshift(x);if(b.papers.length>150)b.papers.length=150;return{ok:true,msg:`Bought ${x.paper}. Saved in your collection.`}}
PF.NEWS={issues,render,buy,where};
})();
