/* Paper Football: saving franchises. Browser storage for speed, plus the
   account-backed db (chunked, private per person) so saves survive. */
(function(){
const PF=window.PF=window.PF||{};
const CH=180000;let db=null,uid=null,ready=null,writing=Promise.resolve(),pending={};
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
function init(){
  if(ready)return ready;
  ready=(async()=>{
    try{
      if(!window.claude||!window.claude.use)return false;
      const to=new Promise(r=>setTimeout(()=>r(null),10000));
      db=await Promise.race([window.claude.use('db'),to]);const user=await Promise.race([window.claude.use('user'),to]);
      uid=user?await user.id():null;if(!db||!uid){db=null;return false}return true;
    }catch(e){db=null;return false}
  })();
  return ready;
}
const col=()=>db.collection('data/users/'+uid);
function localIndex(){try{return JSON.parse(ls.get('pf-index')||'[]')}catch(e){return[]}}
async function list(){
  const idx=localIndex();const map=new Map(idx.map(m=>[m.id,m]));
  if(await init()){try{const snap=await col().where('kind','==','meta').get();snap.docs.forEach(d=>{const m=d.data();const cur=map.get(m.id);if(!cur||m.savedAt>cur.savedAt)map.set(m.id,Object.assign({},m,{remote:true}))})}catch(e){}}
  return [...map.values()].sort((a,b)=>b.savedAt-a.savedAt);
}
function meta(L,t){return{kind:'meta',mode:L.tourney?'tourney':L.career&&L.career.life?'life':L.career||L.staff?'career':L.simple?'season':'franchise',id:L.id,name:L.name,level:L.level,season:L.season,phase:L.phase,savedAt:t}}
function save(L){
  const t=Date.now(),json=JSON.stringify(L);L._savedAt=t;
  const okLocal=ls.set('pf-L-'+L.id,json);
  const idx=localIndex().filter(m=>m.id!==L.id);if(okLocal)idx.push(meta(L,t));ls.set('pf-index',JSON.stringify(idx));
  pending[L.id]={json,t,L:meta(L,t)};
  writing=writing.then(()=>flush(L.id)).catch(()=>{});
  return writing;
}
async function flush(id){
  const job=pending[id];if(!job)return;delete pending[id];
  if(!(await init()))return;
  const n=Math.ceil(job.json.length/CH);
  for(let i=0;i<n;i++)await col().doc(`lg_${id}_c${i}`).set({kind:'chunk',i,d:job.json.slice(i*CH,(i+1)*CH)});
  await col().doc(`lg_${id}_meta`).set(Object.assign(job.L,{chunks:n}));
}
async function load(id){
  let local=null;const s=ls.get('pf-L-'+id);if(s){try{local=JSON.parse(s)}catch(e){}}
  if(await init()){
    try{const m=await col().doc(`lg_${id}_meta`).get();
      if(m.exists){const md=m.data();if(!local||(md.savedAt||0)>(local._savedAt||0)){let json='';for(let i=0;i<md.chunks;i++){const c=await col().doc(`lg_${id}_c${i}`).get();if(!c.exists)throw 0;json+=c.data().d}return JSON.parse(json)}}
    }catch(e){}
  }
  return local;
}
async function del(id){
  ls.del('pf-L-'+id);ls.set('pf-index',JSON.stringify(localIndex().filter(m=>m.id!==id)));
  if(await init()){try{const m=await col().doc(`lg_${id}_meta`).get();const n=m.exists?m.data().chunks:0;await col().doc(`lg_${id}_meta`).delete();for(let i=0;i<n;i++)await col().doc(`lg_${id}_c${i}`).delete()}catch(e){}}
}
PF.Store={init,list,save,load,del,get synced(){return !!db}};
})();
