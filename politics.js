/* Paper Football: power.
   Run for office (city council up to president) once your reputation is high enough, run a campaign, win or lose.
   In office you have an approval rating. As president you pick a cabinet (Defense, Navy, State, Treasury), make
   allies and go to war with other countries to conquer land or take their resources, using a war strategy each turn,
   and you can go fight on the front lines yourself. Attack a country with allies and their allies may declare war on
   you. A nuclear strike ends the game for good. You can also seize power in a military coup: fail and you're
   executed (play on as someone in your family, if you have one). Rich enough? Donate to politicians and ask for
   favors: lower taxes, a war, a pardon.
   Money here is in today's dollars, like the rest of the game. */
(function(){
const PF=window.PF=window.PF||{};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pk=a=>a[Math.floor(Math.random()*a.length)];
const who=L=>L&&(L.career||L.staff);
const me=L=>L&&(L.staff||(PF.C&&PF.C.cp?PF.C.cp(L):null));
const rep=L=>{try{return PF.F.repOf(L)}catch(e){return 50}};
const bank=L=>{try{return PF.F.bank(L)}catch(e){return{cash:0}}};
const pay=(L,n)=>{const b=bank(L);if(!b||b.cash<n)return false;b.cash-=n;return true};
const OFF=[['council','City council',35,20e3,4],['mayor','Mayor',50,250e3,6],['staterep','State legislature',50,150e3,6],['house','U.S. Congress',62,2e6,8],['governor','Governor',72,8e6,10],['senate','U.S. Senate',80,20e6,10],['president','President',90,600e6,16]];
const offOf=k=>OFF.find(o=>o[0]===k);
const pol=L=>{const h=who(L);if(!h)return null;if(!h.pol)h.pol={office:null,approval:50,camp:null,cabinet:{},wars:[],allies:[],conquered:[],donated:[],favors:[],log:[]};return h.pol};
const log=(P,t)=>{P.log.unshift(t);P.log.length=Math.min(P.log.length,40)};
/* how strong each country's military is (rough, 1-100) */
const POW={US:100,CN:82,RU:80,IN:62,GB:55,FR:55,KR:48,JP:47,TR:45,PK:44,IT:40,BR:38,EG:36,IR:38,ID:33,DE:40,IL:42,SA:33,AU:32,ES:30,UA:30,PL:30,MX:22,CA:25,VN:30,TW:30,GR:22,NG:16,TH:22,DZ:22,KP:35,AE:20,SY:12,IQ:14,AF:8,ZA:16,AR:15,CO:15,NO:18,SE:20,NL:20,BE:14,DK:13,PT:13,CH:16,AT:12,CZ:13,HU:11,RO:16,CL:14,PE:12,VE:10,CU:8,PH:14,MY:15,SG:20,BD:16,MA:16,QA:12,KW:9,JO:9,LB:5,YE:6,LY:7,TN:8,ET:14,KE:9,NZ:9,IE:6,FI:16,BY:12,KZ:12,AZ:12,AM:7,GE:7,RS:11,HR:9};
/* who's allied with whom */
const BLOCS={nato:['US','GB','FR','DE','IT','CA','ES','NL','BE','NO','DK','PL','PT','TR','GR','CZ','HU','RO','FI','SE','HR','IS','EE','LV','LT','SK','SI','BG','AL','ME','MK','LU'],pac:['US','JP','KR','AU','NZ','PH','TW'],east:['RU','BY','CN','IR','KP','SY','VE','CU'],gulf:['SA','AE','KW','QA','BH','OM','JO','EG'],}
const blocsOf=cc=>Object.keys(BLOCS).filter(k=>BLOCS[k].includes(cc));
const cname=cc=>{const c=PF.INTL&&PF.INTL.countries&&PF.INTL.countries.find(x=>x.cc===cc);return c?c.name:cc};
const NAMES=()=>{try{return PF.L.randName()}catch(e){return pk(['James','Robert','Linda','Maria','Ahmed','Wei','Olga','Carlos'])+' '+pk(['Hayes','Grant','Moore','Reyes','Khan','Chen','Novak','Bell'])}};
/* ---------- campaigns ---------- */
function canRun(L,k){const o=offOf(k),P=pol(L);if(!o)return{ok:false,msg:'No such office.'};if(P.office==='president')return{ok:false,msg:'You\'re already the president.'};if(rep(L)<o[2])return{ok:false,msg:`You need a reputation of ${o[2]}+ to run for ${o[1]} (yours: ${Math.round(rep(L))}).`};if(bank(L).cash<o[3]*0.25)return{ok:false,msg:'You need more money to start a campaign.'};return{ok:true}}
function startCamp(L,k){const c=canRun(L,k);if(!c.ok)return c;const o=offOf(k),P=pol(L);P.camp={k,weeks:0,poll:clamp(30+(rep(L)-o[2])*0.8+ri(-5,5),15,60),opp:NAMES(),spent:0,acts:0};log(P,`📣 You announced your run for ${o[1]}.`);return{ok:true,msg:`📣 You're running for ${o[1]} against ${P.camp.opp}. Raise your poll numbers, then hold the election.`}}
function campAct(L,a){const P=pol(L),C=P.camp;if(!C)return{ok:false,msg:'No campaign running.'};const o=offOf(C.k);let d=0,msg='';
  if(a==='ads'){const cost=Math.round(o[3]*0.15);if(!pay(L,cost))return{ok:false,msg:'Not enough money for an ad buy.'};C.spent+=cost;d=ri(2,6);msg=`📺 Ad blitz ($${Math.round(cost).toLocaleString()}): +${d} in the polls.`}
  else if(a==='rally'){d=ri(-1,5);msg=d>0?`🎤 Huge rally! +${d}.`:'🎤 Low turnout at the rally.'}
  else if(a==='debate'){d=ri(-8,10)+Math.round((rep(L)-o[2])/10);msg=d>=0?`🎙 You won the debate: +${d}.`:`🎙 Rough debate: ${d}.`}
  else if(a==='door'){d=ri(0,3);msg=`🚪 Door-knocking: +${d}.`}
  else if(a==='endorse'){d=Math.random()<0.5?ri(3,8):0;msg=d?`🤝 Big endorsement: +${d}.`:'🤝 They stayed neutral.'}
  else if(a==='dirt'){d=Math.random()<0.55?ri(4,9):-ri(5,10);msg=d>0?`🗞 The attack ad landed: +${d}.`:`🗞 The attack ad backfired: ${d}.`}
  C.poll=clamp(C.poll+d,2,95);C.acts++;C.weeks++;return{ok:true,msg}}
function election(L){const P=pol(L),C=P.camp;if(!C)return{ok:false,msg:'No campaign running.'};const o=offOf(C.k),win=Math.random()*100<C.poll+ri(-6,6)*0.5+ (C.poll>50?10:0)*0.3;P.camp=null;
  if(win){P.office=C.k;P.approval=clamp(48+ri(0,14),30,75);P.media=55;P.donors=60;P.since=L.season;log(P,`🎉 Elected ${o[1]}.`);return{ok:true,win:true,msg:`🎉 You won! You're the new ${o[1]}.`}}log(P,`📉 Lost the race for ${o[1]}.`);return{ok:true,win:false,msg:`📉 ${C.opp} won the election. There's always next time.`}}
/* ---------- in office ---------- */
const POL={tax_cut:['Cut taxes',+6,'Taxes go down 15% for 3 years.'],tax_up:['Raise taxes',-8,'More money for the government.'],infra:['Build roads and bridges',+5,''],schools:['Fund schools',+4,''],police:['More police',+2,''],health:['Expand healthcare',+5,'']};
function policy(L,k){const P=pol(L);if(!P.office)return{ok:false,msg:'You\'re not in office.'};if(P.pDone===L.season+':'+k)return{ok:false,msg:'You already did that this year.'};const p=POL[k];P.pDone=L.season+':'+k;P.approval=clamp(P.approval+p[1]+ri(-3,3),2,98);if(k==='tax_cut'){P.taxMult=0.85;P.taxUntil=L.season+3}log(P,`🏛 ${p[0]}.`);return{ok:true,msg:`🏛 ${p[0]}. Approval now ${Math.round(P.approval)}%.`}}
const CAB=[['def','Secretary of Defense'],['nav','Secretary of the Navy'],['state','Secretary of State'],['treas','Secretary of the Treasury']];
function cabinetCands(L,k){const P=pol(L);P.cands=P.cands||{};if(!P.cands[k])P.cands[k]=[0,1,2].map(()=>({name:NAMES(),skill:ri(45,95),bg:pk(['Retired 4-star general','Former governor','Career diplomat','Wall Street banker','Admiral','Think-tank scholar','Defense contractor CEO'])}));return P.cands[k]}
function hire(L,k,i){const P=pol(L);if(P.office!=='president')return{ok:false,msg:'Only the president picks a cabinet.'};const c=cabinetCands(L,k)[i];if(!c)return{ok:false,msg:'?'};P.cabinet[k]=c;P.cands[k]=null;return{ok:true,msg:`✅ ${c.name} is your new ${CAB.find(x=>x[0]===k)[1]}.`}}
const cabSkill=P=>{const v=['def','nav','state'].map(k=>P.cabinet[k]?P.cabinet[k].skill:35);return v.reduce((a,b)=>a+b,0)/v.length};
/* ---------- war ---------- */
function myCC(L){try{const h=who(L);return h&&h.home&&h.home.cc||'US'}catch(e){return'US'}}
function declare(L,cc,goal){const P=pol(L),home=myCC(L);if(P.office!=='president')return{ok:false,msg:'Only the president can go to war.'};if(cc===home)return{ok:false,msg:'That\'s your own country.'};if(P.wars.some(w=>w.vs===cc&&!w.over))return{ok:false,msg:'You\'re already at war with them.'};
  const mine=blocsOf(home),theirs=blocsOf(cc);const enemyAllies=[];theirs.forEach(b=>BLOCS[b].forEach(x=>{if(x!==cc&&x!==home&&!mine.includes(b)&&!enemyAllies.includes(x)&&Math.random()<0.55)enemyAllies.push(x)}));
  const w={vs:cc,goal:goal||'conquer',p:0,start:L.season,turn:0,cas:0,allies:[],enemyAllies,over:false};P.wars.push(w);P.approval=clamp(P.approval+((POW[cc]||5)<20?8:-4),2,98);
  log(P,`⚔️ Declared war on ${cname(cc)}.`);return{ok:true,msg:`⚔️ You declared war on ${cname(cc)} to ${goal==='plunder'?'take their resources':'conquer their land'}.${enemyAllies.length?` Their allies ${enemyAllies.slice(0,4).map(cname).join(', ')}${enemyAllies.length>4?' and more':''} declared war on you!`:''}`}}
function askAlly(L,i,cc){const P=pol(L),w=P.wars[i];if(!w||w.over)return{ok:false,msg:'No war.'};if(w.allies.includes(cc))return{ok:false,msg:'Already with you.'};const share=blocsOf(cc).some(b=>BLOCS[b].includes(myCC(L))),od=(share?0.6:0.15)+(P.approval-50)/200+(P.cabinet.state?P.cabinet.state.skill/400:0)-(blocsOf(cc).some(b=>BLOCS[b].includes(w.vs))?0.5:0);
  if(Math.random()<od){w.allies.push(cc);return{ok:true,msg:`🤝 ${cname(cc)} joined the war on your side.`}}return{ok:true,msg:`🙅 ${cname(cc)} refused to join.`}}
const STRAT={air:['✈️ Air strikes',1.0,0.6],ground:['🪖 Ground invasion',1.5,1.6],navy:['⚓ Naval blockade',0.8,0.4],spec:['🎯 Special forces raid',0.9,0.3],cyber:['💻 Cyber attack',0.6,0.05],peace:['🕊 Offer peace talks',0,0]};
function warTurn(L,i,k){const P=pol(L),w=P.wars[i];if(!w||w.over)return{ok:false,msg:'No war.'};const s=STRAT[k];if(!s)return{ok:false,msg:'?'};w.turn++;w.mo=(w.mo||0)+(k==='ground'?2:1);
  if(k==='peace'){if(w.p>20||Math.random()<0.35){w.over=true;w.res='peace';P.approval=clamp(P.approval+4,2,98);log(P,`🕊 Peace with ${cname(w.vs)}.`);return{ok:true,msg:`🕊 ${cname(w.vs)} agreed to peace.`}}return{ok:true,msg:'🕊 They refused to talk.'}}
  const own=(()=>{try{return(bank(L).owned||[]).filter(o=>o.cat==='Military')}catch(e){return[]}})(),milB=own.reduce((a,o)=>a+({mil_tank:0.5,mil_apc:0.2,mil_heli:1,mil_jet:2,mil_ship:6,mil_carrier:15,firm:0}[o.k]||0),0)+((P.firm&&P.firm.lv)||0)*2,us=(POW[myCC(L)]||20)+milB+w.allies.reduce((a,c)=>a+(POW[c]||5)*0.5,0),them=(POW[w.vs]||5)+w.enemyAllies.reduce((a,c)=>a+(POW[c]||5)*0.5,0),edge=(us/(us+them)-0.5)*40+(cabSkill(P)-60)/4+(k==='navy'&&P.cabinet.nav?P.cabinet.nav.skill/20:0);
  const d=Math.round((edge+ri(-12,12))*s[1]*0.55),cas=Math.round(ri(20,400)*s[2]*(them/(us+1))*3);w.p=clamp(w.p+d,-100,100);w.cas+=cas;P.approval=clamp(P.approval-cas/2500+(d>0?0.8:-1)+(w.p<-40?-1:0),2,98);
  P.media=clamp((P.media??55)+(d>0?ri(0,3):-ri(2,6))-cas/6000,0,100);P.donors=clamp((P.donors??60)+(d>0?ri(0,2):-ri(1,4))-(w.p<-30?3:0),0,100);if(cas>900)P.approval=clamp(P.approval-1,2,98);
  let msg=`Month ${w.mo}. ${s[0]}: ${d>=0?'gains':'losses'} (${d>0?'+':''}${d}). ${cas.toLocaleString()} casualties.`;
  if(w.p>=100){w.over=true;w.res='won';const b=bank(L);let loot=0;if(w.goal==='plunder'){loot=Math.round((POW[w.vs]||5)*4e7);b.cash+=loot}else P.conquered.push(w.vs);P.approval=clamp(P.approval+12,2,98);log(P,`🏆 Won the war with ${cname(w.vs)}.`);msg+=` 🏆 VICTORY! ${w.goal==='plunder'?`You seized $${(loot/1e9).toFixed(1)}B in resources.`:`${cname(w.vs)} is now under your control.`}`}
  if(w.p<=-100){w.over=true;w.res='lost';P.approval=clamp(P.approval-25,2,98);log(P,`💀 Lost the war with ${cname(w.vs)}.`);msg+=' 💀 DEFEAT. Your forces retreated.'}
  if(P.office&&(P.approval<12||P.approval<22&&(P.media??55)<25&&Math.random()<0.3)){P.office=null;P.wars.forEach(x=>{if(!x.over){x.over=true;x.res='peace'}});log(P,'⚖️ Impeached and removed from office.');msg+=' ⚖️ The war turned the country against you. Congress impeached you, and you\'re out of office.'}return{ok:true,msg}}
function frontline(L,i,kills,died){const P=pol(L),w=P.wars[i];if(!w||w.over)return;w.p=clamp(w.p+Math.min(15,kills*2)-(died?5:0),-100,100);P.approval=clamp(P.approval+(kills?2:0),2,98)}
/* the end of everything */
function nuke(L,cc){const P=pol(L);if(P.office!=='president')return{ok:false,msg:'Only the president can do that.'};P.over={why:'nuclear',cc,season:L.season};log(P,`☢️ Launched a nuclear strike on ${cname(cc)}.`);return{ok:true,over:true}}
/* coups */
function coup(L){const P=pol(L),b=bank(L),cost=50e6;if(P.office==='president')return{ok:false,msg:'You\'re already in charge.'};if(rep(L)<60)return{ok:false,msg:'You need a reputation of 60+ for generals to listen to you.'};if(b.cash<cost)return{ok:false,msg:'You need $50 million to buy the generals.'};b.cash-=cost;
  const od=0.2+Math.min(0.3,(b.cash/1e9)*0.1)+(rep(L)-60)/200;if(Math.random()<od){P.office='president';P.approval=ri(18,35);P.coup=true;P.since=L.season;log(P,'⚔️ Seized power in a military coup.');return{ok:true,win:true,msg:'⚔️ The coup worked. You took over the country. Most people are not happy about it.'}}
  log(P,'⚔️ A failed coup.');try{const h=PF.HEALTH&&PF.HEALTH.st(L);if(h)h.dead={age:(me(L)||{}).age||40,cause:'execution for treason after a failed coup',season:L.season}}catch(e){}return{ok:true,win:false,dead:true,msg:'💀 The coup failed. You were arrested and executed for treason.'}}
/* lobbying */
function pols(L){const P=pol(L);if(!P.pols)P.pols=[['Senator',NAMES()],['Governor',NAMES()],['Congressman',NAMES()],['President',NAMES()]].map(([t,n])=>({t,n,owe:0}));return P.pols}
function donate(L,i,amt){const P=pol(L),p=pols(L)[i];if(!p||!pay(L,amt))return{ok:false,msg:'Not enough money.'};p.owe+=amt;return{ok:true,msg:`💵 You gave $${amt.toLocaleString()} to ${p.t} ${p.n}'s campaign.`}}
const FAV={tax:['Lower my tax bracket',2e6],war:['Push for a war',50e6],pardon:['Get me a pardon',5e6],dereg:['Cut regulations for my businesses',10e6]};
function favor(L,i,k){const P=pol(L),p=pols(L)[i],f=FAV[k];if(!p||!f)return{ok:false,msg:'?'};const need=f[1]*(p.t==='President'?1:p.t==='Senator'?0.5:0.3);if(p.owe<need)return{ok:false,msg:`${p.t} ${p.n} isn't feeling that generous. Donate about $${Math.round(need-p.owe).toLocaleString()} more first.`};if(Math.random()<0.25){p.owe*=0.5;return{ok:true,msg:`${p.t} ${p.n} took your money and did nothing. Politics.`}}p.owe-=need;
  if(k==='tax'){P.taxMult=0.8;P.taxUntil=L.season+4}if(k==='pardon'){try{localStorage.removeItem('pf_case')}catch(e){}}if(k==='dereg'){P.dereg=L.season+3}if(k==='war'){P.lobbyWar=(P.lobbyWar||0)+1}P.favors.push({k,by:p.n,season:L.season});return{ok:true,msg:`✅ ${p.t} ${p.n} came through: ${f[0].toLowerCase()}.`}}
/* yearly: approval drifts, salary */
function seasonTick(L){const P=pol(L);if(!P||P.over)return;if(P.firm){const inc=Math.round(P.firm.lv*3e6*(P.wars.some(w=>!w.over)?1.6:1));const b=bank(L);if(b)b.cash+=inc;log(P,`🏗 ${P.firm.name} earned $${(inc/1e6).toFixed(1)}M this year.`)}if(P.office){const atWar=P.wars.filter(w=>!w.over),bad=atWar.some(w=>w.p<-20);P.approval=clamp(P.approval+ri(-6,4)+(atWar.length?-3:0)+(bad?-6:0),2,98);P.media=clamp((P.media??55)+ri(-5,4)+(bad?-6:0),0,100);P.donors=clamp((P.donors??60)+ri(-4,4)+(bad?-5:0)+(P.approval>55?3:0),0,100);
    /* elections come back around: presidents every 4 years, the rest every 2-4 */const term=P.office==='president'||P.office==='governor'||P.office==='mayor'?4:P.office==='senate'?6:2;if(!P.coup&&L.season>P.since&&(L.season-P.since)%term===0){const odds=(P.approval-50)/40+((P.media??55)-50)/150+((P.donors??60)-50)/150+0.5;if(Math.random()<clamp(odds,0.05,0.95)){log(P,'🗳 Won re-election.');P.since=L.season}else{log(P,`🗳 Lost re-election${bad?' over the war':''}.`);P.office=null;atWar.forEach(w=>{w.over=true;w.res='peace'})}}if(P.office&&P.approval<20&&(P.media??55)<25&&Math.random()<0.4){log(P,'⚖️ Impeached and removed from office.');P.office=null;atWar.forEach(w=>{w.over=true;w.res='peace'})}if(!P.office)return;const sal={council:40e3,mayor:150e3,staterep:80e3,house:174e3,governor:200e3,senate:174e3,president:400e3}[P.office]||0;const b=bank(L);if(b)b.cash+=sal;
  if(P.approval<10){log(P,'⚖️ Recalled from office over terrible approval ratings.');P.office=null}}}
/* your own defense contracting firm */
function firm(L,a,name){const P=pol(L);if(a==='start'){if(P.firm)return{ok:false,msg:'You already run a firm.'};if(!pay(L,5e6))return{ok:false,msg:'Starting a contracting firm takes $5 million.'};P.firm={name:(name||'').trim()||pk(['Ironclad','Sentinel','Apex','Bastion','Vanguard','Northstar'])+' '+pk(['Defense Systems','Dynamics','Industries','Aerospace','Logistics']),lv:1,won:0};log(P,`🏗 Founded ${P.firm.name}.`);return{ok:true,msg:`🏗 ${P.firm.name} is open for business.`}}
  const F=P.firm;if(!F)return{ok:false,msg:'Start a firm first.'};if(a==='grow'){const c=Math.round(4e6*Math.pow(2,F.lv));if(!pay(L,c))return{ok:false,msg:`Expanding takes $${c.toLocaleString()}.`};F.lv++;return{ok:true,msg:`🏗 ${F.name} grew to level ${F.lv}.`}}
  if(a==='bid'){if(F.bid===L.season)return{ok:false,msg:'You already bid on a contract this year.'};F.bid=L.season;const atWar=P.wars.some(w=>!w.over),friends=pols(L).reduce((x,p)=>x+p.owe,0),od=0.25+F.lv*0.07+(atWar?0.2:0)+Math.min(0.25,friends/4e7)+(P.office==='president'?0.25:0);if(Math.random()<od){const amt=Math.round((atWar?2:1)*F.lv*ri(8,30)*1e6);bank(L).cash+=amt;F.won++;return{ok:true,msg:`📝 Won a $${(amt/1e6).toFixed(0)}M ${pk(['armored vehicle','drone','logistics','radar','shipbuilding','body armor'])} contract!`}}return{ok:true,msg:'📝 Another firm won the contract.'}}return{ok:false,msg:'?'}}
/* someone in your family takes over after you die */
function heirs(L){try{const F=PF.F.fam(L),out=[];if(F.partner&&F.partner.stage==='married')out.push({k:'p',name:F.partner.name,gender:F.partner.gender,age:PF.F.pAge(L,F.partner),rel:F.partner.gender==='f'?'wife':'husband'});(F.kids||[]).forEach((k,i)=>{const a=PF.F.kAge(L,k);if(a>=16&&!k.gone)out.push({k:'k'+i,name:k.name,gender:k.gender,age:a,rel:k.gender==='f'?'daughter':'son'})});return out}catch(e){return[]}}
function continueAs(L,key){const H=heirs(L).find(h=>h.k===key);if(!H)return false;const p=me(L),h=who(L),F=PF.F.fam(L);if(!p)return false;p.name=H.name;p.age=H.age;h.gender=H.gender;p.gender=H.gender;p.look=null;try{if(h.health)h.health=null}catch(e){}
  if(key==='p')F.partner=null;else{const i=+key.slice(1);F.kids.splice(i,1)}const b=bank(L);if(b)b.cash=Math.round(b.cash*0.6);/* estate taxes */if(h.pol){h.pol.office=null;h.pol.camp=null;h.pol.wars=[]}return true}
PF.POL={firm,OFF,offOf,pol,canRun,startCamp,campAct,election,POL,policy,CAB,cabinetCands,hire,declare,askAlly,STRAT,warTurn,frontline,nuke,coup,pols,donate,FAV,favor,seasonTick,heirs,continueAs,POW,BLOCS,cname,rep};
})();
