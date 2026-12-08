/* Finance kernels. Rates are decimals and cash-flow index zero is today. */
'use strict';
const Finance = (() => {
  const check = (ok, message) => { if (!ok) throw new Error(message); };
  const sum = a => a.reduce((s,x) => s+x,0);
  const mean = a => sum(a)/a.length;
  function scalar(input) {
    const s=String(input).trim().replace(/^([+−-]?)\s*₹\s*/, '$1').replace(/−/g,'-');
    check(/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d*)?|\.\d+)$/.test(s),'Enter a number. Indian commas and ₹ are welcome.');
    const v=Number(s.replaceAll(',','')); check(Number.isFinite(v)&&Math.abs(v)<=1e15,'Enter a finite value with magnitude at most 10¹⁵.'); return v;
  }
  function parse(f,raw) {
    if(f.options){check(f.options.includes(String(raw)),'Choose a listed option.');return String(raw);}
    let vals=String(raw).trim().split(/[;\n]/).map(s=>scalar(s.trim().replace(f.unit.includes('%')?/%$/:/a^/,'').trim()));
    check(vals.length<601,'Use at most 600 values.');
    for(const v of vals){
      if(f.rule==='pos') check(v>0, f.label+' must be above zero.');
      if(f.rule==='nn') check(v>=0, f.label+' must be zero or above.');
      if(f.rule==='share') check(v>=0&&v<=100,f.label+' must be between 0% and 100%.');
      if(f.rule==='rate') check(v>-100, f.label+' must exceed −100%.');
      if(f.rule==='int') check(Number.isInteger(v)&&v>=1&&v<=1200,f.label+' must be a whole number from 1 to 1,200.');
      if(f.unit==='shares') check(Number.isSafeInteger(v),f.label+' must be a whole number of shares.');
      if(f.rule==='whole') check(Number.isInteger(v)&&v>=0&&v<=1200,f.label+' must be a whole number from 0 to 1,200.');
    }
    if(f.unit.includes('%')) vals=vals.map(v=>v/100);
    if(f.list)return vals;
    check(vals.length===1,'Enter one value for '+f.label+'.');return vals[0];
  }
  function factor(r,n){check(r>-1,'The periodic rate must exceed −100%.');return Math.exp(n*Math.log1p(r));}
  const pvaf=(r,n)=>r===0?n:-Math.expm1(-n*Math.log1p(r))/r;
  const fvaf=(r,n)=>r===0?n:Math.expm1(n*Math.log1p(r))/r;
  const emi=(p,r,n)=>p/pvaf(r,n);
  const npv=(c,r)=>{check(r>-1,'The discount rate must exceed −100%.');return sum(c.map((x,t)=>x/factor(r,t)));};
  function grow(c,r,g,n){check(g>-1,'Growth must exceed −100%.');return c/(1+r)*fvaf((g-r)/(1+r),n);}
  function terminal(c,r,g){check(r>g,'The discount rate must exceed perpetual growth.');return c/(r-g);}
  function schedule(p,r,n){check(n<=1200,'Limit the schedule to 1,200 payments.');let balance=p, payment=emi(p,r,n);return Array.from({length:n},(_,i)=>{let interest=balance*r,principal=i===n-1?balance:payment-interest;balance-=principal;return [i+1,principal+interest,principal,interest,balance];});}
  function weights(w,values){check(w.length===values.length&&w.every(x=>x>=0)&&Math.abs(sum(w)-1)<0.000001,'Enter matching lists, with nonnegative weights totalling 100%.');return sum(w.map((x,i)=>x*values[i]));}
  function covariance(x,y,sample=true){check(x.length===y.length&&x.length>(sample?1:0),'Use equal-length series with enough paired observations.');let a=mean(x),b=mean(y);return sum(x.map((v,i)=>(v-a)*(y[i]-b)))/(x.length-(sample?1:0));}
  function variance(x,method,w){if(method==='Probability'){let m=weights(w,x);return weights(w,x.map(v=>(v-m)**2));}return covariance(x,x,method==='Sample');}
  function risk2(w,a,b,c){check(Math.abs(c)<=1,'Correlation must be between −1 and 1.');return Math.sqrt(Math.max(0,(w*a)**2+((1-w)*b)**2+2*w*(1-w)*a*b*c));}
  function multiRisk(w,series){check(series.length%w.length===0,'Enter the same number of observations for each asset.');const n=series.length/w.length;check(n>=2,'Use at least two observations per asset.');const combined=Array.from({length:n},(_,j)=>weights(w,w.map((_,i)=>series[i*n+j])));return Math.sqrt(covariance(combined,combined));}
  // For nonconventional cash flows, derivative roots partition the positive axis
  // into monotone intervals. This includes repeated roots missed by sign scans.
  function roots(coeff){
    let a=coeff.slice();while(a.length&&a.at(-1)===0)a.pop();while(a.length&&a[0]===0)a.shift();
    if(a.length<2)return [];
    const changes=a.filter(x=>x!==0).map(Math.sign).filter((s,i,arr)=>i&&s!==arr[i-1]).length;
    if(!changes)return [];
    check(changes===1||a.length<=41,'Mixed-sign IRR supports up to 40 years. Use an NPV profile for longer series.');
    const max=1+Math.max(...a.slice(0,-1).map(x=>Math.abs(x/a.at(-1))));
    function value(x){let v=0,scale=0;const b=x>1?a:[...a].reverse(),z=x>1?1/x:x;for(const c of b){v=v*z+c;scale=scale*z+Math.abs(c);}return v/(scale||1);}
    const cuts=[0,...(changes===1?[]:roots(a.slice(1).map((v,i)=>v*(i+1))).filter(x=>x<max)),max],out=[];
    for(let j=1;j<cuts.length;j++){let l=cuts[j-1],h=cuts[j],vl=value(l),vh=value(h);if(l>0&&Math.abs(vl)<1e-12)out.push(l);
      if(Math.abs(vl)<1e-12||Math.abs(vh)<1e-12){if(j===cuts.length-1&&Math.abs(vh)<1e-12)out.push(h);continue;}
      if(vl*vh<0){for(let i=0;i<200;i++){let m=(l+h)/2;if(Math.sign(value(m))===Math.sign(vl))l=m;else h=m;}out.push((l+h)/2);}
    }return out.sort((x,y)=>x-y);
  }
  function irr(c){check(c.some(v=>v>0)&&c.some(v=>v<0),'IRR needs at least one inflow and one outflow.');let r=roots(c).map(x=>1/x-1).sort((a,b)=>a-b);
    check(r.length,'No finite IRR above −100% exists for these flows.');check(r.length===1,'Multiple IRRs: '+r.map(x=>(100*x).toFixed(3)+'%').join(', ')+'. Compare NPV at your hurdle rate.');return r[0];}
  function mirr(c,f,r){let n=c.length-1,p=-npv(c.map(x=>Math.min(x,0)),f),v=sum(c.map((x,t)=>Math.max(x,0)*factor(r,n-t)));check(n&&p>0&&v>0,'MIRR needs an outflow, an inflow and at least two dates.');return (v/p)**(1/n)-1;}
  function payback(c,r=0){check(c[0]<0,'Start with a negative initial outlay.');let b=c[0];for(let t=1;t<c.length;t++){let v=c[t]/factor(r,t);if(b+v>=0)return t-1-b/v;b+=v;}throw Error('The investment is not recovered within the supplied horizon.');}
  function ration(cost,values,budget,mode){
    check(cost.length===values.length&&cost.every(c=>c>0)&&cost.length<=15,'Enter 1–15 matching positive costs and project NPVs.');
    let best={value:0,parts:[],spend:0};
    if(mode==='Divisible'){for(const i of cost.map((_,i)=>i).sort((a,b)=>values[b]/cost[b]-values[a]/cost[a])){const f=Math.min(1,(budget-best.spend)/cost[i]);if(f>0&&values[i]>0){best.parts.push([i+1,f]);best.spend+=f*cost[i];best.value+=f*values[i];}}}
    else{for(let mask=1;mask<2**cost.length;mask++){let spend=0,val=0,parts=[];for(let i=0;i<cost.length;i++)if(mask&(1<<i)){spend+=cost[i];val+=values[i];parts.push([i+1,1]);}if(spend<=budget&&val>best.value)best={value:val,parts,spend};}}
    return best;
  }
  const capm=(f,b,m)=>f+b*(m-f);
  function wacc(e,d,p,ke,kd,kp,t){check(e+d+p>0,'Total financing must be positive.');return (e*ke+d*kd*(1-t)+p*kp)/(e+d+p);}
  function bond(f,c,y,m,n){return f*c/m*pvaf(y/m,n*m)+f/factor(y/m,n*m);}
  function yieldBond(price,face,c,m,n){const N=m*n;check(N<=1200,'Use up to 1,200 coupons.');const flows=[-price,...Array(N).fill(face*c/m)];flows[N]+=face;return irr(flows)*m;}
  return {check,sum,mean,scalar,parse,factor,pvaf,fvaf,emi,npv,grow,terminal,schedule,weights,covariance,variance,risk2,multiRisk,irr,mirr,payback,ration,capm,wacc,bond,yieldBond};
})();
if(typeof module!=='undefined')module.exports=Finance;
