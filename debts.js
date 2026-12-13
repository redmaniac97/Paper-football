/* Paper Football: debt and retirement.
   Student loans: take one out to pay for a degree. About 6.5% interest, paid off over 10 years.
   Medical debt: in the US, health insurance (through your job) caps what you pay each year at the out-of-pocket
   maximum (about $9,450). Without a job you're uninsured and pay the whole bill. Big illnesses leave a lot of people
   with medical debt. Countries with universal healthcare charge very little.
   Social Security: in the US, from age 67 you get a yearly benefit based on what you earned (programs started paying
   in 1940). The president can forgive all student loans or all medical debt, but it costs the country a fortune. */
(function(){
const PF=window.PF=window.PF||{};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const who=L=>L&&(L.career||L.staff);
const me=L=>L&&(L.staff||(PF.C&&PF.C.cp?PF.C.cp(L):null));
const bank=L=>{try{return PF.F.bank(L)}catch(e){return null}};
const OOP_MAX=9450;
function cc(L){try{const h=who(L);return h&&h.home&&h.home.cc||'US'}catch(e){return'US'}}
function yr(L){return PF.ERA?PF.ERA.yearOf(L):2026}
function ds(L){const h=who(L);if(!h)return null;if(!h.debts)h.debts={student:{bal:0,orig:0},medical:{bal:0},oop:{season:-1,used:0},ss:0};return h.debts}
function insured(L){if(yr(L)<1940)return false;const h=who(L);return !!(h&&(h.life&&h.life.job||L.staff||(me(L)&&me(L).team!=null)))}
/* what a medical bill costs you after insurance */
function share(L,cost){const c=cc(L),y=yr(L);/* before modern medicine, care was simple and cheap (and nobody had insurance) */if(y<1940)cost*=y<1915?0.06:0.12;if(c!=='US'&&y>=1950)return Math.round(cost*0.03);if(c!=='US')return Math.round(cost);if(!insured(L))return cost;const D=ds(L);if(D.oop.season!==L.season){D.oop={season:L.season,used:0}}return Math.max(0,Math.min(cost,OOP_MAX-D.oop.used))}
function useOop(L,amt){const D=ds(L);if(D.oop.season!==L.season)D.oop={season:L.season,used:0};D.oop.used+=amt}
/* add debt (a loan for school, or a hospital bill you can't pay) */
function add(L,k,amt){const D=ds(L);if(!D||!(amt>0))return;if(k==='student'){D.student.bal+=amt;D.student.orig+=amt}else D.medical.bal+=amt}
/* pay a medical bill: from cash if you can, the rest becomes medical debt */
function medBill(L,cost){const s=share(L,cost),b=bank(L);useOop(L,s);if(!b)return{paid:0,debt:s};const p=Math.min(Math.max(0,b.cash),s);b.cash-=p;if(s-p>0)add(L,'medical',s-p);return{paid:p,debt:s-p,share:s}}
function age(L){const p=me(L);return p&&p.age!=null?p.age:30}
/* once a year */
function seasonTick(L){const D=ds(L),b=bank(L);if(!D||!b)return[];const out=[];
  if(D.student.bal>0){D.student.bal*=1.065;const due=Math.min(D.student.bal,Math.max(D.student.orig*0.136,1200));if(b.cash>=due){b.cash-=due;D.student.bal-=due}else{D.student.bal+=Math.min(due,500);D.student.late=(D.student.late||0)+1;out.push('🎓 You missed student loan payments. Late fees were added.')}if(D.student.bal<1){D.student={bal:0,orig:0};out.push('🎓 Your student loans are paid off!')}}
  if(D.medical.bal>0){const due=Math.min(D.medical.bal,Math.max(600,D.medical.bal*0.08));if(b.cash>=due){b.cash-=due;D.medical.bal-=due}else out.push('🏥 You fell behind on your medical bills.')}
  /* hospital bills from this year's health events */try{const H=PF.HEALTH&&PF.HEALTH.st(L);if(H&&H.bills&&H.bills.length){H.bills.forEach(x=>{const r=medBill(L,x.cost);if(r.share>0)out.push(`🏥 ${x.why}: your share after insurance was $${Math.round(r.share).toLocaleString()}${r.debt>0?` ($${Math.round(r.debt).toLocaleString()} went to medical debt)`:''}.`)});H.bills=[]}}catch(e){}
  /* Social Security */if(cc(L)==='US'&&yr(L)>=1940&&age(L)>=67){let earn=60000;try{earn=PF.LIFE&&PF.LIFE.payOf?PF.LIFE.payOf(L)||earn:earn}catch(e){}const ben=Math.round(clamp(earn*0.4,12000,58476));b.cash+=ben;D.ss=ben;if(!D.ssStarted){D.ssStarted=L.season;out.push(`👴 You started collecting Social Security: $${ben.toLocaleString()} a year.`)}}
  return out}
/* nationwide forgiveness (the president's call): wipes your own debt of that kind too */
function forgive(L,k){const D=ds(L);if(D){if(k==='student')D.student={bal:0,orig:0};if(k==='medical')D.medical={bal:0}}}
/* federal student loans started in 1958 */
const loansOk=L=>yr(L)>=1958;
PF.DEBT={loansOk,ds,add,share,medBill,useOop,insured,seasonTick,forgive,OOP_MAX};
})();
