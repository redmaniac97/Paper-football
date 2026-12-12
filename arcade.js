/* Paper Football: arcade high scores.
   Two arcade modes: 'kick' (Kicking arcade) and 'td' (Touchdown arcade).
   - Your top 5 all-time scores in each mode: kept in this browser and in your account (private db folder), merged.
   - Top 20 of everyone: one shared doc per player in the db collection "lb" (lb/<your id>) holding your best score in
     each mode and the name you pick for the board. Everyone signed in can read the board; each person writes only
     their own row (the page's db rules). Names are what players type, shown as text, never as markup. */
(function(){
const PF=window.PF=window.PF||{};
const MODES={kick:'Kicking arcade',td:'Touchdown arcade'},KEEP=5,TOP=20;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db=null,uid=null,ready=null;
function init(){if(ready)return ready;ready=(async()=>{try{if(!window.claude||!window.claude.use)return false;
  const to=new Promise(r=>setTimeout(()=>r(null),10000));db=await Promise.race([window.claude.use('db'),to]);const u=await Promise.race([window.claude.use('user'),to]);
  uid=u?await u.id():null;if(!db||!uid){db=null;return false}await pullMine();return true}catch(e){db=null;return false}})();return ready}
/* ---- your top 5 ---- */
const clean=a=>(Array.isArray(a)?a:[]).filter(x=>x&&Number.isFinite(+x.s)&&+x.s>0).map(x=>({s:Math.round(+x.s),d:+x.d||0}));
const sortTop=a=>{const seen=new Set();return clean(a).sort((x,y)=>y.s-x.s||x.d-y.d).filter(x=>{const k=x.s+'|'+x.d;if(seen.has(k))return false;seen.add(k);return true}).slice(0,KEEP)};
function mine(mode){let a=[];try{a=JSON.parse(ls.get('pf-hs-'+mode)||'[]')}catch(e){}
  if(mode==='kick'&&!a.length){const old=+ls.get('pf-arcade-best')||0;if(old>0)a=[{s:old,d:0}]}/* the old single best score */
  return sortTop(a)}
const best=mode=>(mine(mode)[0]||{s:0}).s;
const myDoc=()=>db.collection('data/users/'+uid).doc('arcade_hs');
async function pullMine(){try{const d=await myDoc().get();if(!d.exists)return;const x=d.data()||{};Object.keys(MODES).forEach(m=>ls.set('pf-hs-'+m,JSON.stringify(sortTop(mine(m).concat(clean(x[m]))))))}catch(e){}}
async function pushMine(){if(!(await init()))return;try{const o={};Object.keys(MODES).forEach(m=>o[m]=mine(m));await myDoc().set(o)}catch(e){}}
/* ---- the board ---- */
const nameOf=()=>(ls.get('pf-lb-name')||'').trim().slice(0,18);
async function pushBoard(){if(!(await init()))return false;try{const o={n:nameOf()||'Player',t:Date.now()};Object.keys(MODES).forEach(m=>{const b=best(m);if(b>0)o[m]=b});await db.collection('lb').doc(uid).set(o);return true}catch(e){return false}}
async function board(mode){if(!(await init()))return null;try{const snap=await db.collection('lb').orderBy(mode,'desc').limit(TOP).get();
  return snap.docs.map(d=>{const x=d.data()||{};return{id:d.id,n:String(x.n||'Player').slice(0,18),s:Math.round(+x[mode]||0)}}).filter(x=>x.s>0)}catch(e){return null}}
/* Record a finished game. Returns {rank (1-5 or 0), best, isBest}. */
function record(mode,score){score=Math.round(+score||0);const before=best(mode);let rank=0;
  if(score>0){const d=Date.now(),list=sortTop(mine(mode).concat([{s:score,d}]));ls.set('pf-hs-'+mode,JSON.stringify(list));rank=list.findIndex(x=>x.d===d&&x.s===score)+1;
    if(mode==='kick'&&score>before)ls.set('pf-arcade-best',String(score))}
  pushMine();if(score>before)pushBoard();return{rank,best:Math.max(before,score),isBest:score>before&&score>0}}
/* ---- the high-score panel (game-over screens and the High scores page) ---- */
function panel(mode,just){const el=document.createElement('div');el.className='hs';const d=new Date();
  const top=mine(mode),fmtD=t=>t?new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'';
  el.innerHTML=`<h3>Your top 5</h3>${top.length?`<ol class="hs-l">${top.map(x=>`<li class="${just&&x.s===just.s&&x.d===just.d?'me':''}"><b>${x.s}</b><span>${esc(fmtD(x.d))}</span></li>`).join('')}</ol>`:'<p class="sm mute">No scores yet. Play one!</p>'}
    <h3>Top ${TOP} · everyone</h3><div class="hs-b"><p class="sm mute">Loading the leaderboard…</p></div>
    <div class="hs-n"><label class="f" for="hsName">Your name on the board</label><div class="row" style="flex-wrap:nowrap;gap:6px"><input class="in" id="hsName" maxlength="18" placeholder="Player" autocomplete="nickname"><button class="btn small" data-hs="save">Save</button></div></div>`;
  const inp=el.querySelector('#hsName');inp.value=nameOf();
  el.querySelector('[data-hs=save]').onclick=async()=>{ls.set('pf-lb-name',inp.value.trim().slice(0,18));const ok=await pushBoard();load(ok?'Saved.':null)};
  const box=el.querySelector('.hs-b');
  async function load(note){const t=setTimeout(()=>{if(box.dataset.done!=='1')box.innerHTML='<p class="sm mute">The leaderboard isn\'t answering right now. Your scores are still saved.</p>'},10000);
    const rows=await board(mode);clearTimeout(t);box.dataset.done='1';
    if(rows==null){box.innerHTML='<p class="sm mute">Sign in to Claude to see the leaderboard and get on it. Your top 5 is saved on this device.</p>';return}
    if(!rows.length){box.innerHTML='<p class="sm mute">Nobody\'s on the board yet. Be the first!</p>';return}
    box.innerHTML=`<ol class="hs-l">${rows.map(r=>`<li class="${r.id===uid?'me':''}"><b>${r.s}</b><span></span></li>`).join('')}</ol>${note?`<p class="sm mute">${esc(note)}</p>`:''}`;
    box.querySelectorAll('li span').forEach((sp,i)=>{sp.textContent=rows[i].n+(rows[i].id===uid?' (you)':'')})}
  load();void d;return el}
const CSS=`.hs{text-align:left}.hs h3{margin:12px 0 6px;font-size:15px}.hs-l{margin:0;padding:0 0 0 28px;max-height:46vh;overflow:auto}.hs-l li{padding:5px 4px;border-bottom:1px solid rgba(127,127,127,.25)}
.hs-l li b{display:inline-block;min-width:4.5em;font-variant-numeric:tabular-nums}.hs-l li span{color:inherit;opacity:.8;overflow-wrap:anywhere}.hs-l li.me{background:rgba(245,207,29,.28);border-radius:6px;font-weight:700}
.hs-n{margin-top:12px}.hs-n .in{flex:1;font-size:16px}`;
try{const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)}catch(e){}
PF.Arcade={MODES,mine,best,record,board,panel,init,KEEP,TOP};
setTimeout(()=>{init()},0);
})();
