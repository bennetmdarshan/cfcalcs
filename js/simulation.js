'use strict';
const Sim=(()=>{
const F=typeof Finance==='undefined'?require('./finance.js'):Finance;
const S=typeof Story==='undefined'?require('./story.js'):Story;
const {sum,npv,pvaf,terminal,factor}=F;
const events=[
 ['City orders hold steady','Trading continues at the base forecast.',1,0,1],
 ['A festival fills the square','Footfall lifts trading revenue by 12%.',1.12,0,1],
 ['Lenders reprice new loans','Fresh borrowing costs two percentage points more. Existing fixed coupons stay fixed.',1,.02,1],
 ['Freight costs climb','Cash operating costs rise by 8%.',1,0,1.08],
 ['A quiet trading season','Core trading revenue falls 14%.',.86,-.01,1],
 ['Credit terms tighten','New borrowing is dearer and core sales fall 5%.',.95,.015,1],
 ['A second supplier opens','Operating costs fall 4% as the firm gains bargaining power.',1,0,.96],
 ['A competitor cuts prices','Core revenue falls 8% at the same production cost.',.92,0,1],
 ['Currency movements lift input costs','Imported inputs raise core cash costs by 5%.',1,0,1.05],
 ['A delivery route closes','Supply disruption cuts sales 7% and raises costs 3%.',.93,0,1.03],
 ['Credit becomes cheaper','New borrowing and project discount rates fall one percentage point.',1,-.01,1],
 ['A roof repair comes due','An unplanned ₹60,000 capital repair uses investing cash.',1,0,1]
];
function roll(seed,i){let x=(seed^Math.imul(i+71,2654435761))>>>0;x=Math.imul(x^(x>>>16),2246822507);x=Math.imul(x^(x>>>13),3266489909);return ((x^(x>>>16))>>>0)/4294967296;}
const event=(seed,i)=>events[i<3?0:1+Math.floor(roll(seed,i)*(events.length-1))];
function initial(){return {cash:450000,ar:360000,inventory:380000,ap:280000,fixed:800000,other:0,debt:200000,equity:1510000,owner:1,loans:[{v:200000,r:.08,due:99}],projects:[],notes:[],payLater:[],core:1300000,adjustment:0,report:null};}
const assets=s=>s.cash+s.ar+s.inventory+s.fixed+s.other;
const check=s=>F.check(Math.abs(assets(s)-s.ap-s.debt-s.equity)<.01,'Accounting reconciliation failed.');
const oven=(cost,flow,r)=>flow*pvaf(r,5)-cost;
function analyse(i,x,seed,controls={}){
 const ev=event(seed,i),r=controls.hurdle??(.12+ev[3]),g=x/100,w=x/100,flowA=160000*g,flowB=240000*g;
 let values=[],unit='₹',label='Value today',meta='';
 switch(i){
 case 0: values=[-200000*g,-200000*(.09+ev[3]),0];label='One-year financing cost (signed)';break;
 case 1: values=[100000,120000/factor(g,3)];break;
 case 2: values=[oven(500000,flowA,r),oven(800000,flowB,r),0];label='Five-year project NPV';break;
 case 3:{const cyc=[.24,.12,-.12],def=[.04,.08,.14],p=[.25,.5,.25];values=[w,1,0].map(a=>F.weights(p,cyc.map((v,k)=>a*v+(1-a)*def[k])));unit='%';label='Probability-weighted return';break;}
 case 4:values=[400000*1.13/(1+F.capm(.06,x,.12))-400000,0];label='Risk-adjusted NPV';break;
 case 5:values=[1,.5,0].map(d=>F.wacc(1-d,d,0,.14,g,0,.25));unit='%';label='New funding hurdle';break;
 case 6:values=[19600000,19800000,0];label='Company cash raised after fees';break;
 case 7:{const cf=controls.cashflows||[800000,900000,1000000],v=npv([0,...cf],r)+terminal(cf.at(-1)*(1+g),r,g)/factor(r,cf.length);values=[v-10000000,v-8800000,0];label='Value less acquisition cost';break;}
 case 8:values=[300000*(1-g),291000,240000,300000,300000,0];label='Immediate cash versus paying on schedule';break;
 case 9:values=[[1000000,490000],[700000,360000],[400000,190000],[0,0]].map(([c,f])=>f*g*pvaf(r,3)-c);label='Three-year portfolio NPV';break;
 }return {values,unit,label,r,meta};
}
function simulate(before,i,pick,x,seed,controls={}){
 const s=JSON.parse(JSON.stringify(before)),ev=event(seed,i),year=i+1,ana=analyse(i,x,seed,controls),q=x/100;
 const report={opening:s.cash,revenue:0,opex:0,depreciation:0,interest:0,tax:0,cfo:0,cfi:0,cff:0,capex:0,backstop:0,entries:[]};
 const cash=(v,kind,n)=>{s.cash+=v;report[kind]+=v;if(n)report.entries.push([n,v,kind]);};
 const revenue=(v)=>{report.revenue+=v;},expense=v=>{report.opex+=v;};
 function outlay(v){cash(-v,'cfi','Capital purchased');s.fixed+=v;report.capex+=v;}
 function borrow(v,r,due){if(v){s.debt+=v;s.loans.push({v,r,due});cash(v,'cff','Borrowing proceeds');}}
 function issue(v,pre){s.owner*=pre/(pre+v);s.equity+=v;cash(v,'cff','Primary equity issued');}
 function collect(v,discount){v=Math.min(v,s.ar);s.ar-=v;cash(v*(1-discount),'cfo','Invoice collected');expense(v*discount);}
 function pay(v){v=Math.min(v,s.ap);s.ap-=v;cash(-v,'cfo','Supplier paid');}
 function project(cost,flow,life){if(cost){outlay(cost);s.projects.push({flow,remaining:life,dep:cost/life});}}
 function investNote(cost,amount,term){cash(-cost,'cfi','Financial investment');s.other+=cost;s.notes.push({book:cost,face:amount,remaining:term,rate:(amount/cost)**(1/term)-1});}
 const oldNotes=s.notes.slice();
 if(i===0){if(pick===0)collect(200000,q);if(pick===1)borrow(200000,.09,2);pay(200000);}
 if(i===1){if(pick===0){cash(100000,'cfo','Distributor bonus');revenue(100000);}else{let v=ana.values[1];s.other+=v;revenue(v);s.notes.push({book:v,face:120000,remaining:3,rate:q});}}
 if(i===2&&pick<2){project([500000,800000][pick],[160000,240000][pick]*q,5);}
 if(i===3){const draw=roll(seed,31),state=draw<.25?0:draw<.75?1:2,w=[q,1,0][pick],ret=w*[.24,.12,-.12][state]+(1-w)*[.04,.08,.14][state];investNote(300000,300000*(1+ret),1);report.market=['Boom','Normal','Recession'][state];}
 if(i===4)investNote(400000,400000*(pick===0?1.13:1.06),1);
 if(i===5){let d=[1,.5,0][pick];borrow(1e8*d,q,99);if(d<1)issue(1e8*(1-d),1.5e8);outlay(1e8);s.core+=8e7;}
 if(i===6){if(pick<2){const pre=150000000,stake=s.owner;issue(20000000,pre);if(pick===0)s.owner+=stake*20000000/(pre+20000000)*q;let fee=pick===0?400000:200000;cash(-fee,'cff','Equity issuance fees');s.equity-=fee;}else s.owner*=.90;}
 if(i===7&&pick<2){const flows=controls.cashflows||[800000,900000,1000000],cost=pick===0?1e7:8800000;outlay(cost);s.projects.push({flow:flows[0],series:flows,age:0,g:q,remaining:99,dep:0});}
 if(i===8){if(pick===0)collect(300000,q);if(pick===1){let v=Math.min(s.ap,300000);s.payLater.push({due:year+1,v});let fee=.03*v;expense(fee);cash(-fee,'cfo','Supplier extension fee');}else pay(300000);
  if(pick===2){let v=Math.min(300000,s.inventory);s.inventory-=v;revenue(.8*v);expense(v);cash(.8*v,'cfo','Slow inventory sold');}
  if(pick===3)borrow(300000,.09+ev[3],year+1);if(pick!==4)project(300000,105000,4);
  if(pick===5){const ref=s.loans.filter(l=>l.due<=year+1);for(const l of ref){l.due=year+3;l.r=.10+ev[3];}report.refinanced=sum(ref.map(l=>l.v));}}
 if(i===9){const [c,f]=[[1e6,490000],[700000,360000],[400000,190000],[0,0]][pick];project(c,f*q,3);}
 // One trading year per decision. Credit sales and new inventory can absorb profit.
 const sales=s.core*ev[2],cost=s.core*.8*ev[4],credit=i===8?.40:.16;
 const collected=s.ar*.70;collect(collected,0);revenue(sales);s.ar+=sales*credit;cash(sales*(1-credit),'cfo','Cash trading receipts');
 const reserved=sum(s.payLater.map(p=>p.v));pay(Math.max(0,s.ap-reserved)*.60);
 const inventoryCost=Math.min(s.inventory*.35,cost*.30);s.inventory-=inventoryCost;
 const replenish=sales*.12;s.inventory+=replenish;s.ap+=replenish*.70;cash(-replenish*.30,'cfo','Stock paid on delivery');
 expense(cost);cash(-(cost-inventoryCost),'cfo','Cash operating expenses');
 for(const p of s.payLater.filter(p=>p.due<=year))pay(p.v);s.payLater=s.payLater.filter(p=>p.due>year);
 // Project case receipts are after-tax, unlevered incremental operating cash.
 for(const p of s.projects){const a=p.series?(p.age<p.series.length?p.series[p.age]:p.series.at(-1)*(1+p.g)**(p.age-p.series.length+1)):p.flow;
   const pretax=(a-.25*p.dep)/.75;revenue(pretax);cash(pretax,'cfo','Incremental project receipts before tax');report.depreciation+=p.dep;s.fixed-=p.dep;p.remaining--;if(p.series)p.age++;}
 s.projects=s.projects.filter(p=>p.remaining>0);
 if(ev===events[11])outlay(60000);
 for(const note of oldNotes){let gain=note.book*note.rate;note.book+=gain;s.other+=gain;revenue(gain);note.remaining--;if(note.remaining===0){s.other-=note.book;cash(note.book,'cfi','Matured financial claim');}}
 s.notes=s.notes.filter(n=>n.remaining>0);
 report.interest=sum(s.loans.map(l=>l.v*l.r));cash(-report.interest,'cfo','Cash interest on fixed-rate facilities');
 for(const loan of s.loans.filter(l=>l.due<=year)){s.debt-=loan.v;cash(-loan.v,'cff','Principal repaid');}s.loans=s.loans.filter(l=>l.due>year);
 report.ebitda=report.revenue-report.opex;report.ebit=report.ebitda-report.depreciation;report.tax=Math.max(0,report.ebit-report.interest)*.25;cash(-report.tax,'cfo','Income tax');report.net=report.ebit-report.interest-report.tax;s.equity+=report.net;
 if(s.cash<0){report.backstop=-s.cash;borrow(-s.cash,.14+ev[3],year+1);}
 s.core*=1.04;report.closing=s.cash;report.nwc=s.ar+s.inventory-s.ap;report.wacc=F.wacc(Math.max(1,s.equity),s.debt,0,.14,s.debt?sum(s.loans.map(l=>l.v*l.r))/s.debt:0,0,.25);
 report.ev=Math.max(0,report.ebit*.75)/report.wacc;report.identity=assets(s)-s.ap-s.debt-s.equity;s.report=report;check(s);
 F.check(Math.abs(report.opening+report.cfo+report.cfi+report.cff-s.cash)<.01,'Cash reconciliation failed.');return s;
}
function validateEntry(e,i){const ch=S.chapters[i];F.check(e&&Number.isInteger(e.pick)&&e.pick>=0&&e.pick<ch.options.length&&Number.isFinite(e.x)&&e.x>=ch.min&&e.x<=ch.max,'Invalid decision data.');const c=e.controls||{};F.check(!('hurdle'in c)||(Number.isFinite(c.hurdle)&&c.hurdle>=.08&&c.hurdle<=.24),'Invalid hurdle rate.');F.check(!('cashflows'in c)||(i===7&&Array.isArray(c.cashflows)&&c.cashflows.length===3&&c.cashflows.every(v=>Number.isFinite(v)&&v>=0&&v<=1e9)),'Invalid forecast.');F.check(typeof e.note==='string'&&e.note.length<=600,'Invalid board note.');}
function replay(save,upto=save.log.length){F.check(save.v===1&&Number.isInteger(save.seed)&&save.seed>=0&&save.seed<=0xffffffff&&Array.isArray(save.log)&&save.log.length<=10,'This file is not a valid CFO career.');let s=initial();save.log.slice(0,upto).forEach((e,i)=>{validateEntry(e,i);s=simulate(s,i,e.pick,e.x,save.seed,e.controls);});return s;}
function earned(i,e,before,after,seed){const a=analyse(i,e.x,seed,e.controls),best=Math.max(...a.values);
 return [after.report.backstop===0,Math.abs(a.values[e.pick]-best)<.05,Math.abs(a.values[e.pick]-best)<.05,e.pick===0&&e.x>0&&e.x<100,(a.values[0]>=0)===(e.pick===0),after.report.interest===0||after.report.ebit/after.report.interest>1,e.pick!==2,Math.abs(a.values[e.pick]-best)<.05,after.report.backstop===0,Math.abs(a.values[e.pick]-best)<.05&&e.note.trim().length>0][i];}
return {events,event,roll,initial,assets,analyse,simulate,replay,earned,check,validateEntry};
})();
if(typeof module!=='undefined')module.exports=Sim;
