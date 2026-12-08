'use strict';
const assert=require('node:assert/strict'),S=require('../js/simulation'),chapters=require('../js/story').chapters;
let cases=0;for(let seed=0;seed<48;seed++){
 let s=S.initial(),log=[];S.check(s);
 chapters.forEach((c,i)=>{const before=JSON.stringify(s);for(const x of [c.min,c.base,c.max])for(const pick of c.options.keys()){
   const t=S.simulate(s,i,pick,x,seed),r=t.report;
   assert.ok(Math.abs(r.opening+r.cfo+r.cfi+r.cff-t.cash)<.001);
   assert.ok(Math.abs(S.assets(t)-t.equity-t.ap-t.debt)<.001);assert.ok(t.cash>=-.001);
   assert.ok(Math.abs(t.debt-t.loans.reduce((sum,l)=>sum+l.v,0))<.001);
   assert.ok(t.owner>=0&&t.owner<=1.000001);assert.equal(JSON.stringify(s),before);
   assert.ok(Object.values(r).filter(v=>typeof v==='number').every(Number.isFinite));cases++;
  }
  const pick=(seed+i)%c.options.length,e={pick,x:c.base,note:'Document loss of demand and check cash cover.',controls:{}};s=S.simulate(s,i,pick,e.x,seed);log.push(e);
 });let save={v:1,seed,log};assert.deepEqual(S.replay(JSON.parse(JSON.stringify(save))),s);
}
for(const bad of [{v:2,seed:1,log:[]},{v:1,seed:-1,log:[]},{v:1,seed:0,log:[{pick:99,x:1,note:''}]},{v:1,seed:0,log:[{pick:0,x:1,note:'',controls:{hurdle:'0.1'}}]}])assert.throws(()=>S.replay(bad));
const r=S.analyse(2,100,0);assert.ok(Math.abs(r.values[0]-76764.1923752)<.001);assert.ok(Math.abs(r.values[1]-65146.2885628)<.001);
const a=S.analyse(1,10,0);assert.ok(a.values[0]>a.values[1]);assert.ok(S.analyse(1,4,0).values[1]>100000);
console.log(cases+' chapter/choice/assumption simulations passed. 48 full career save round trips reconciled.');
