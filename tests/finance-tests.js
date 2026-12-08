/* Run with node tests/finance-tests.js. Independent small cash flows make
   the expected results inspectable with a four-function calculator. */
'use strict';
const assert=require('node:assert/strict'),C=require('../js/catalog'),F=require('../js/finance');
let count=0;const tested=new Set();
function close(x,y,label){assert.ok(Math.abs(x-y)<1e-8*Math.max(1,Math.abs(y)),label+' expected '+y+', got '+x);}
function test(id,overrides,expected){const i=C.get(id);assert.ok(i,id);close(C.run(i,{...C.defaults(i),...overrides}).value,expected,id);tested.add(id);count++;}
function rejects(id,fields,pattern){const i=C.get(id);assert.throws(()=>C.run(i,{...C.defaults(i),...fields}),pattern);count++;}
test('fv',{},121000);test('pv',{},100000);test('simple',{},20000);test('compound',{},21000);
test('apr',{i:'1',m:'12'},.12);test('ear',{r:12,m:'12'},1.01**12-1);
const a={C:100,r:10,n:2};test('annpv',a,100/1.1+100/1.21);test('annfv',a,210);test('duepv',a,100+100/1.1);test('duefv',a,231);
test('growann',{...a,g:10},200/1.1);test('defer',{...a,k:1},100/1.21+100/1.331);
test('perp',{},100000);test('gperp',{C:100,r:10,g:5},2000);
for(const id of ['emi','amort'])test(id,{P:12000,a:0,n:12},1000);
test('balance',{P:12000,a:0,n:12,k:3},9000);test('periods',{P:100,V:121,i:10},2);test('required',{P:100,V:121,n:2},.1);
test('npv',{C:'-100;60;60',r:10},-100+60/1.1+60/1.21);test('irr',{C:'-100;0;121'},.1);
test('mirr',{C:'-100;55;60.5',f:5,r:10},.1);test('pi',{C:'-100;60;60',r:0},1.2);
test('bcr',{B:'0;100',K:'40;10',r:0},2);test('pb',{C:'-100;60;80'},1.5);
test('dpb',{C:'-100;55;121',r:10},1.5);test('arr',{A:'10;20',I:100,S:0},.3);
test('eaa',{C:'-100;65;65',r:0},15);test('eac',{C:'100;10;10',r:0},60);
test('increment',{S:200,O:100,D:20,T:25,K:15,W:-5,L:20},90);
test('ration',{K:'6;4;5',V:'10;7;8',B:10},17);test('ration',{K:'8;6',V:'16;9',B:10,m:'Divisible'},19);
test('replace',{N:'-100;60;60',O:'0;5;5',r:0},10);
test('hpr',{},.14);test('expected',{X:'0;20',W:'25;75'},.15);test('arithmetic',{X:'-10;30'},.1);
test('geometric',{X:'-20;25'},0);test('variance',{X:'0;20',m:'Sample'},200);test('variance',{X:'0;20',m:'Population'},100);
test('variance',{X:'0;20',m:'Probability',W:'25;75'},75);test('sd',{X:'0;20',m:'Population'},.1);
test('cov',{X:'0;20',Y:'0;40'},400);test('correlation',{X:'0;20',Y:'40;0'},-1);
test('portreturn',{},.15);test('risk2',{w:50,a:20,b:20,c:-1},0);test('riskmulti',{W:'50;50',X:'0;20;20;0'},0);
test('beta',{X:'0;20',Y:'0;10'},2);test('capm',{},.132);test('sharpe',{},.5);test('premium',{},.06);test('cv',{},1.5);
test('ke',{},.132);test('kedgm',{},.1);test('kd',{},.08);test('kdafter',{},.06);
for(const id of ['redeem','ytm'])test(id,{F:1000,P:1000,c:8,m:'2',n:4},.08);
test('irredeem',{I:80,P:1000},.08);test('pref',{},.06);test('wacc',{},.108);test('mcc',{E:0,B:400000,P:0},.06);
test('bond',{F:1000,c:10,y:8,m:'1',n:2},100/1.08+1100/1.08**2);
test('currentyield',{C:80,P:1000},.08);test('zero',{F:1210,r:10,n:2},1000);
test('ddm',{D:'10;10',S:100,k:0},120);test('gordon',{D:10,k:10,g:5},200);
test('multiddm',{C:'5;6',r:10,g:0},5/1.1+66/1.21);test('dcf',{C:'100;100',r:10,g:0},1000);
test('fcff',{},137500);test('fcfe',{},130000);test('terminal',{C:100,r:10,g:0},1000);
test('enterprise',{},1150000);test('equity',{},1000000);test('pe',{},12.5);test('pbook',{},2.5);test('evebitda',{},8);
test('eps',{},8);test('dilution',{},.32);test('rights',{},4);test('terp',{},96);test('pre',{},4000000);test('post',{},6000000);
const ratios={gross:.4,operating:.2,net:.15,roe:.30,roa:.20,roce:250/550,roic:.3125,de:.4,current:2,quick:1.28,cashratio:.48,coverage:4,dscr:250/175,invturn:6,recturn:4,assetturn:4/3,dupont:.30,ocf:180000,fcf:145000,nwc:250000,ccc:50,dio:36.5,dso:54.75,dpo:29.2,beqty:500,berev:250000,contribution:200,safety:.35,dol:1.4,dfl:1.25,dcl:1.75,runway:8,burn:150000,sgr:.09};
for(const [id,v] of Object.entries(ratios))test(id,{},v);
test('pv',{V:'₹1,00,00,000',r:0,n:3},1e7);test('fv',{P:100,r:-10,n:2},81);
test('annpv',{C:20,r:0,n:5},100);test('npv',{C:'0;0;0'},0);test('irr',{C:'-110;100'},-1/11);
test('irr',{C:'-100;200;-100'},0);test('irr',{C:'-100;0;0;133.1'},.1);
rejects('irr',{C:'-100;230;-132'},/Multiple IRRs: 10.000%, 20.000%/);rejects('irr',{C:'-100;50;-100'},/No finite/);
rejects('irr',{C:'0;0;0'},/outflow/);rejects('current',{L:0},/above zero/);
rejects('wacc',{B:0,E:0,P:0},/financing/);rejects('wacc',{T:110},/100%/);
rejects('npv',{C:'100;;50'},/number/);rejects('npv',{C:'1,2,3;40'},/number/);rejects('npv',{r:-100},/exceed/);
rejects('gordon',{k:5,g:5},/exceed/);rejects('expected',{W:'50;60',X:'5;9'},/100%/);rejects('risk2',{c:1.1},/Correlation/);
rejects('riskmulti',{W:'50;50',X:'1;2;3'},/same number/);rejects('correlation',{X:'1;1',Y:'2;2'},/finite/);
rejects('balance',{k:61},/exceed/);rejects('annpv',{C:''},/number/);rejects('beqty',{V:500},/exceed/);
rejects('pb',{C:'-100;20;30'},/not recovered/);rejects('dilution',{Q:0.5},/whole/);
const sched=F.schedule(500000,.09/12,60);close(sched.at(-1)[4],0,'ending balance');close(F.sum(sched.map(r=>r[2])),500000,'principal repaid');
close(F.npv([-500000,...sched.map(r=>r[1])],.09/12),0,'PV of monthly payments');
for(const i of C.items){assert.ok(tested.has(i.id),'Missing independent test: '+i.id);assert.ok(Number.isFinite(C.run(i,C.defaults(i)).value));}
assert.equal(tested.size,113);console.log(count+' numeric / domain checks passed across all '+tested.size+' calculators. All default examples and amortisation identities passed.');
