'use strict';
const Catalog = (() => {
const F=typeof Finance==='undefined'?require('./finance.js'):Finance;
const {check,sum,mean,factor,pvaf,fvaf,npv,grow,terminal,emi,irr,mirr,weights,covariance,variance}=F;
const groups=['Time value & loans','Capital budgeting','Risk & return','Cost of capital','Securities & valuation','Statements & ratios','Working capital & planning'];
const book='https://openstax.org/books/principles-finance/pages/';
const refs=[
 ['OpenStax · Principles of Finance, chapters 7–9',book+'7-summary'],
 ['OpenStax · Principles of Finance, chapter 16',book+'16-key-terms'],
 ['OpenStax · Principles of Finance, chapters 13–15',book+'15-summary'],
 ['OpenStax · Principles of Finance, chapter 17',book+'17-3-calculating-the-weighted-average-cost-of-capital'],
 ['Damodaran · Discounted Cash Flow Valuation, NYU Stern','https://pages.stern.nyu.edu/adamodar/pdfiles/eqnotes/dcfval.pdf'],
 ['OpenStax · Principles of Finance, chapters 5–6',book+'6-summary'],
 ['OpenStax · Principles of Finance, chapter 19',book+'19-summary']
];
const cvp=['OpenStax · Managerial Accounting, chapter 3','https://openstax.org/books/principles-managerial-accounting/pages/3-key-terms'];
const items=[];let group=0;
const fld=(key,label,unit,val,rule='',list=false)=>({key,label,unit,val:String(val),rule,list});
const money=(k,l,v,r='')=>fld(k,l,'₹',v,r), pct=(k,l,v,r='rate')=>fld(k,l,'%',v,r), num=(k,l,v,u='',r='')=>fld(k,l,u,v,r);
const list=(k,l,v,u='₹',r='')=>fld(k,l,u,v,r,true);
const choice=(k,l,...options)=>({...fld(k,l,'',options[0]),options});
const add=(id,name,fields,unit,formula,fn,about,decision,reference=refs[group])=>items.push({id,name,group,fields,unit,formula,fn,about,decision,reference});
const P=money('P','Principal today',100000,'pos'), V=money('V','Future amount',121000,'pos'), R=pct('r','Annual nominal rate',10), N=num('n','Term',2,'years','int'), M=choice('m','Compoundings per year','1','2','4','12','52','365');
const rate=pct('r','Effective annual discount rate',12), cash=money('C','Payment each year',10000), years=num('n','Payment years',5,'years','int'),growth=pct('g','Annual growth',4), def=num('k','Full years before first payment period',2,'years','whole');
const timeRef='Rates are constant. Match the currency and purchasing power of the rate and cash flows.';
add('pv','Present value',[V,R,N,M],'₹','V / (1 + r/m)^(m × n)',({V,r,n,m})=>V/factor(r/m,n*m),'What is a future receipt worth in today’s rupees? Discount it at your next-best comparable return.',timeRef);
add('fv','Future value',[P,R,N,M],'₹','P × (1 + r/m)^(m × n)',({P,r,n,m})=>P*factor(r/m,n*m),'Follow a deposit forward while interest earns interest.',timeRef);
add('simple','Simple interest',[P,R,N],'₹','P × r × n',({P,r,n})=>P*r*n,'Find the interest alone on an unchanged principal.','Add principal to the result for the maturity amount.');
add('compound','Compound interest',[P,R,N,M],'₹','P × [(1 + r/m)^(m × n) − 1]',({P,r,n,m})=>P*(factor(r/m,n*m)-1),'Measure the interest earned after reinvestment.','Increase compounding frequency to see the effect on accumulated interest.');
add('apr','Annual percentage rate (APR)',[pct('i','Rate per compounding period',1),M],'%','i × m',({i,m})=>i*m,'Annualise a periodic rate using the nominal rate convention.','This quoted nominal APR excludes fees. Use EAR to compare compounding frequencies.');
add('ear','Effective annual rate (EAR)',[R,M],'%','(1 + r/m)^m − 1',({r,m})=>factor(r/m,+m)-1,'Find the one-year compounded return implied by a nominal rate.','Compare offers with different payment frequencies on the same annual basis.');
for(const due of [false,true])for(const future of [false,true]){
 const id=(due?'due':'ann')+(future?'fv':'pv'),base=future?'[(1 + r)^n − 1] / r':'[1 − (1 + r)^(−n)] / r';
 add(id,(due?'Annuity due':'Ordinary annuity')+' · '+(future?'future':'present')+' value',[cash,rate,years],'₹','C × '+base+(due?' × (1 + r)':''),({C,r,n})=>C*(future?fvaf:pvaf)(r,n)*(due?1+r:1),'Value a fixed payment made at the '+(due?'beginning':'end')+' of each year.','All payments are equal. At zero interest the value is the sum of the payments.');
}
add('growann','Growing annuity',[cash,rate,growth,years],'₹','Σ C × (1 + g)^(t−1) / (1 + r)^t, t = 1…n',({C,r,g,n})=>grow(C,r,g,n),'Value a fixed number of growing year-end payments. C is the first payment.','When growth equals the discount rate each discounted payment has equal value.');
add('defer','Deferred annuity',[cash,rate,years,def],'₹','C × PVAF(r,n) / (1 + r)^k',({C,r,n,k})=>C*pvaf(r,n)/factor(r,k),'Value a stream whose first payment arrives at the end of year k + 1.','Discount the annuity back across the waiting period.');
add('perp','Perpetuity',[cash,pct('r','Annual discount rate',10,'pos')],'₹','C / r',({C,r})=>C/r,'Capitalise an equal annual payment that starts one year from now and continues indefinitely.','Check whether the business can maintain that payment.');
add('gperp','Growing perpetuity',[cash,rate,growth],'₹','C / (r − g)',({C,r,g})=>terminal(C,r,g),'Value payments growing forever, beginning with next year’s payment.','Small changes matter when the spread between growth and discount rate is narrow.');
const loan=[money('P','Loan principal',500000,'pos'),pct('a','Annual nominal loan rate',9),num('n','Monthly instalments',60,'months','int')];
for(const id of ['emi','amort','balance']){
 const fields=[...loan];if(id==='balance')fields.push(num('k','Payments already made',12,'months','whole'));
 add(id,{emi:'Loan EMI',amort:'Loan amortisation schedule',balance:'Outstanding loan balance'}[id],fields,'₹',id==='balance'?'EMI × PVAF(a/12, n − k)':'P / PVAF(a/12, n)',({P,a,n,k})=>{check(k===undefined||k<=n,'Payments made cannot exceed the loan term.');const payment=emi(P,a/12,n);return k===undefined?payment:payment*pvaf(a/12,n-k);},id==='balance'?'Find the principal immediately after a specified instalment.':'Calculate a level monthly instalment and inspect how each payment reduces the loan.','Fixed rate, end-of-month payments, no fees or prepayments. The downloadable schedule uses unrounded values internally.');
}
add('periods','Number of compounding periods',[P,V,pct('i','Rate per period',10)],'periods','ln(V/P) / ln(1 + i)',({P,V,i})=>{check(i!==0,'A zero rate gives no unique time horizon.');const n=Math.log(V/P)/Math.log1p(i);check(n>=0,'The target cannot be reached going forward at this rate.');return n;},'Find how long principal needs to reach a target.','Round up for a whole-period target.');
add('required','Required rate of return',[P,V,years],'%','(V/P)^(1/n) − 1',({P,V,n})=>(V/P)**(1/n)-1,'Find the constant annual growth needed to reach your target.','Compare this required growth with plausible investment returns.');
group=1;
const flows=list('C','Cash flows from year 0','-5,00,000; 1,60,000; 1,60,000; 1,60,000; 1,60,000; 1,60,000');
add('npv','Net present value (NPV)',[flows,rate],'₹','Σ C[t] / (1 + r)^t',({C,r})=>npv(C,r),'Find the value added today by dated project cash flows. The first entry occurs today.','A positive NPV adds value at the chosen hurdle. Compare mutually exclusive feasible projects by incremental NPV.');
add('irr','Internal rate of return (IRR)',[flows],'%','Solve Σ C[t] / (1 + IRR)^t = 0',({C})=>irr(C),'Find a periodic discount rate that makes an investment break even in present-value terms.','Compare a conventional investment’s IRR with its hurdle. Compare projects of different sizes by NPV.');
add('mirr','Modified internal rate of return',[flows,pct('f','Financing rate',9),pct('r','Reinvestment rate',10)],'%','[FV(positive C, r) / −PV(negative C, f)]^(1/N) − 1',({C,f,r})=>mirr(C,f,r),'Combine the financing cost of outlays and reinvestment rate of receipts.','N is the number of intervals from the first cash flow to the last.');
add('pi','Profitability index',[flows,rate],'×','PV(positive C, r) / −PV(negative C, r)',({C,r})=>npv(C.map(x=>Math.max(x,0)),r)/-npv(C.map(x=>Math.min(x,0)),r),'Measure discounted inflows per rupee of discounted outflows.','An index above one indicates positive NPV. This gross-flow convention includes all negative periods.');
add('bcr','Benefit–cost ratio',[list('B','Benefits, beginning at year 0','0; 80000; 80000','₹','nn'),list('K','Costs, beginning at year 0','100000; 5000; 5000','₹','nn'),rate],'×','PV(B,r) / PV(K,r)',({B,K,r})=>{check(B.length===K.length,'Benefits and costs must cover the same dates.');return npv(B,r)/npv(K,r);},'Compare separately identified project benefits and costs.','A ratio above one means discounted benefits exceed costs.');
for(const d of [false,true])add(d?'dpb':'pb',d?'Discounted payback period':'Payback period',d?[flows,rate]:[flows],'years',d?'First recovery of cumulative C[t] / (1 + r)^t':'First recovery of cumulative C[t]',({C,r})=>F.payback(C,r),'Find when accumulated receipts first recover the initial outlay.','Fractional years assume uniform recovery within the crossing year. Later cash flows can reverse the gain.');
add('arr','Accounting rate of return (ARR)',[list('A','Annual accounting profits','75000; 90000; 105000'),money('I','Initial investment',500000,'pos'),money('S','Residual book value',50000,'nn'),choice('d','Investment denominator','Average','Initial')],'%','mean(A) / investment base',({A,I,S,d})=>mean(A)/(d==='Average'?(I+S)/2:I),'Relate average annual accounting profit to invested book capital.','Average investment uses (initial cost + residual book value) / 2 under straight-line depreciation.');
for(const cost of [false,true])add(cost?'eac':'eaa',cost?'Equivalent annual cost':'Equivalent annual annuity',[list('C',cost?'Costs as positive amounts, year 0 onward':'Net cash flows, year 0 onward',cost?'500000; 30000; 30000; 30000':'-200000; 85000; 85000; 85000','₹',cost?'nn':''),rate],'₹','PV(C,r) / PVAF(r,N)',({C,r})=>{check(C.length>1,'Enter at least one future period.');return npv(C,r)/pvaf(r,C.length-1);},'Convert a project’s present value into a level annual amount.','Comparisons across unequal lives assume repeatable alternatives with comparable service.');
const inc=[money('S','Incremental sales',500000),money('O','Incremental cash operating costs',300000),money('D','Depreciation',60000,'nn'),pct('T','Tax rate',25,'share'),money('K','Capital spending',50000),money('W','Increase in operating working capital',20000),money('L','After-tax disposal proceeds',0)];
add('increment','Incremental cash flow',inc,'₹','(S − O − D) × (1 − T) + D − K − W + L',({S,O,D,T,K,W,L})=>(S-O-D)*(1-T)+D-K-W+L,'Isolate the cash caused by a decision in one period. A working-capital recovery is a negative increase.','Include opportunity costs and after-tax salvage. Immediate use of tax losses is assumed.');
add('ration','Capital rationing',[list('K','Project costs','600000; 400000; 500000','₹','pos'),list('V','Project NPVs','180000; 140000; 145000'),money('B','Investment budget',1000000,'nn'),choice('m','Project type','Indivisible','Divisible')],'₹','Maximise Σ share[i] × V[i], with Σ share[i] × K[i] ≤ B',({K,V,B,m})=>F.ration(K,V,B,m).value,'Select independent projects that maximise total NPV within a fixed budget.','Whole projects require combination testing. Fractional projects assume benefits scale linearly with investment.');
add('replace','Replacement investment',[list('N','Replace option, year 0 onward','-400000; 180000; 180000; 180000'),list('O','Keep option, year 0 onward','0; 25000; 25000; 25000'),rate],'₹','PV(N,r) − PV(O,r)',({N,O,r})=>{check(N.length===O.length,'Use a common comparison horizon.');return npv(N,r)-npv(O,r);},'Compare replacing equipment with continuing to operate the existing asset.','Include after-tax sale proceeds, maintenance, salvage and working capital on their actual dates.');
group=2;
const hist=list('X','Observed returns','8; -2; 14; 10','%'),other=list('Y','Paired market returns','6; -1; 10; 8','%'),prob=list('W','Probabilities','25; 25; 25; 25','%','share'),wt=list('W','Portfolio weights','50; 50','%','share');
const rf=pct('f','Risk-free return',6),beta=num('b','Beta',1.2),market=pct('m','Expected market return',12),capFields=[rf,beta,market];
add('hpr','Holding period return',[money('P','Beginning price',100,'pos'),money('V','Ending price',110,'nn'),money('D','Cash distributions',4,'nn')],'%','(V − P + D) / P',({P,V,D})=>(V-P+D)/P,'Measure income and price appreciation over one holding period.','For periods other than one year this is a holding-period return, before fees and tax.');
add('expected','Expected return',[hist,prob],'%','Σ W[i] × X[i]',({X,W})=>weights(W,X),'Average possible outcomes using the probability of each state.','Use forward-looking states and allow for weak as well as strong outcomes.');
add('arithmetic','Arithmetic average return',[hist],'%','Σ X[i] / N',({X})=>mean(X),'Estimate an average single-period historical return.','Use aligned observation intervals.');
add('geometric','Geometric average return',[hist],'%','[Π (1 + X[i])]^(1/N) − 1',({X})=>{check(X.every(v=>v>=-1),'A gross return cannot be negative.');return X.includes(-1)?-1:Math.expm1(mean(X.map(Math.log1p)));},'Find a constant compounded growth rate for a sequence of returns.','A complete loss leaves ending wealth at zero.');
const varianceFields=[hist,choice('m','Variance convention','Sample','Population','Probability'),prob];
for(const isSD of [false,true])add(isSD?'sd':'variance',isSD?'Standard deviation':'Variance of returns',varianceFields,isSD?'%':'%²',isSD?'√Var(X,m,W)':'Var(X,m,W)',({X,m,W})=>{let v=variance(X,m,W);return isSD?Math.sqrt(v):v*10000;},'Measure dispersion around the mean of returns.','Sample divides squared deviations by N − 1, population by N. Probability uses weighted squared deviations. Variance displays squared percentage points.');
add('cov','Covariance',[hist,other],'%²','Σ (X[i] − mean(X)) × (Y[i] − mean(Y)) / (N − 1)',({X,Y})=>covariance(X,Y)*10000,'Estimate how two aligned historical return series vary together.','Sample estimate in squared percentage points. Rescale to correlation to compare pairs.');
add('correlation','Correlation',[hist,other],'','Cov(X,Y) / (SD(X) × SD(Y))',({X,Y})=>covariance(X,Y)/Math.sqrt(covariance(X,X)*covariance(Y,Y)),'Measure the direction and strength of linear co-movement.','Correlation ranges from −1 to +1 and is undefined for a constant series.');
add('portreturn','Portfolio expected return',[wt,list('X','Expected asset returns','10; 20','%')],'%','Σ W[i] × X[i]',({W,X})=>weights(W,X),'Find the return implied by a long-only asset mix.','Compare it with the portfolio risk on the same time horizon.');
add('risk2','Two-asset portfolio risk',[pct('w','Weight of asset A',50,'share'),pct('a','Volatility of A',20,'nn'),pct('b','Volatility of B',12,'nn'),num('c','Correlation',0.2)],'%','√[(w × a)² + ((1 − w) × b)² + 2w(1 − w)abc]',({w,a,b,c})=>F.risk2(w,a,b,c),'Estimate portfolio volatility after accounting for movement shared by the assets.','A correlation below one can reduce risk relative to the weighted average of individual volatilities.');
add('riskmulti','Multi-asset portfolio risk',[wt,list('X','Historical returns, all dates of asset 1 then asset 2, etc.','8; -2; 14; 10; 6; -1; 10; 8','%')],'%','√(Wᵀ × sample covariance matrix of X × W)',({W,X})=>F.multiRisk(W,X),'Measure sample volatility using aligned historical observations for each asset.','Include the same dates in the same order for every asset. Short sales are excluded.');
add('beta','Beta',[hist,other],'','Cov(X,Y) / Var(Y)',({X,Y})=>covariance(X,Y)/covariance(Y,Y),'Estimate sensitivity to the market using aligned return observations.','Beta captures systematic exposure. A volatile stock can still have a low beta.');
const capfn=({f,b,m})=>F.capm(f,b,m);
add('capm','Capital asset pricing model (CAPM)',capFields,'%','f + b × (m − f)',capfn,'Estimate the return investors require for market exposure.','Compare the forecast return with the required return at the same beta.');
add('sharpe','Sharpe ratio',[pct('p','Portfolio return',14),rf,pct('s','Volatility of excess return',16,'pos')],'×','(p − f) / s',({p,f,s})=>(p-f)/s,'Measure excess return per unit of total volatility.','Use the same frequency for all three entries.');
add('premium','Risk premium',[market,rf],'%','m − f',({m,f})=>m-f,'Measure the expected reward above a risk-free investment.','Use a risk-free benchmark in the same currency and horizon.');
add('cv','Coefficient of variation',[pct('s','Standard deviation',15,'nn'),pct('u','Positive expected return',10,'pos')],'×','s / u',({s,u})=>s/u,'Measure volatility per unit of expected return.','A mean near zero makes this ratio unstable.');
group=3;
add('ke','Cost of equity · CAPM',capFields,'%','f + b × (m − f)',capfn,'Price the systematic risk borne by shareholders.','Match beta to the project’s business and leverage risk.');
const nextDiv=money('D','Next annual dividend per share',6,'nn'),price=money('P','Current price or net proceeds per share',100,'pos');
add('kedgm','Cost of equity · dividend growth',[nextDiv,price,growth],'%','D / P + g',({D,P,g})=>D/P+g,'Estimate equity investors’ required return from dividends and sustainable growth.','Useful for stable dividend payers with a credible perpetual growth rate.');
const interest=money('I','Annual interest expense',80000,'nn'),debt=money('B','Average interest-bearing debt',1000000,'pos'),tax=pct('T','Marginal tax rate',25,'share'),kd=pct('d','Pre-tax borrowing rate',8);
add('kd','Pre-tax cost of debt',[interest,debt],'%','I / B',({I,B})=>I/B,'Approximate the historical effective borrowing rate.','Use current market yields for new financing when available.');
add('kdafter','After-tax cost of debt',[kd,tax],'%','d × (1 − T)',({d,T})=>d*(1-T),'Estimate borrowing cost after the interest tax shield.','Requires deductible interest and sufficient taxable earnings.');
const bondFields=[money('F','Redemption face value',1000,'pos'),pct('c','Annual coupon on face value',8,'nn'),money('P','Clean price at coupon date / net issue proceeds',950,'pos'),num('n','Years to maturity',5,'years','int'),choice('m','Coupons per year','1','2','4','12')];
const yFn=({P,F:face,c,m,n})=>F.yieldBond(P,face,c,+m,n);
add('redeem','Cost of redeemable debt',bondFields,'%','Solve P = PV(coupons and redemption, yield/m)',yFn,'Find the issuer’s pre-tax nominal yield using issue proceeds and redemption cash flows.','Assumes timely coupons, redemption at face value and settlement on a coupon date.');
add('irredeem','Cost of irredeemable debt',[interest,money('P','Market value or net proceeds',900000,'pos')],'%','I / P',({I,P})=>I/P,'Price perpetual debt with level annual interest.','Apply a tax adjustment separately when using this pre-tax rate in WACC.');
add('pref','Cost of preference shares',[nextDiv,price],'%','D / P',({D,P})=>D/P,'Price a non-redeemable preference share with a level annual dividend.','Preference dividends receive no corporate interest tax shield in this model.');
const mix=[money('E','Equity market value',600000,'nn'),money('B','Debt market value',400000,'nn'),money('P','Preference capital market value',0,'nn'),pct('e','Cost of equity',14),kd,pct('p','Cost of preference capital',10),tax];
for(const marg of [false,true])add(marg?'mcc':'wacc',marg?'Marginal cost of capital':'Weighted average cost of capital (WACC)',mix,'%','[E × e + B × d × (1 − T) + P × p] / (E + B + P)',({E,B,P,e,d,p,T})=>F.wacc(E,B,P,e,d,p,T),marg?'Find the weighted cost of the next tranche. Enter incremental funding amounts and their marginal rates.':'Blend the opportunity costs of debt, preference capital and ordinary equity.','Use market-value weights. Book values are a rough proxy. Apply only to cash flows with comparable operating risk.');
group=4;
const bRef=['OpenStax · Principles of Finance, chapter 10',book+'10-summary'];
add('bond','Bond price',[bondFields[0],bondFields[1],pct('y','Nominal annual yield',9),bondFields[3],bondFields[4]],'₹','F × c/m × PVAF(y/m,n × m) + F / (1 + y/m)^(n × m)',({F:face,c,y,m,n})=>F.bond(face,c,y,+m,n),'Discount coupons and redemption value on a coupon date.','Higher market yields reduce the value of existing fixed payments.',bRef);
add('ytm','Yield to maturity',bondFields,'%','Solve P = PV(coupons and redemption, yield/m)',yFn,'Estimate the bond’s nominal annual yield to its maturity date.','Holding-period realised return also depends on reinvestment and whether the issuer pays.',bRef);
add('currentyield','Current yield',[money('C','Annual coupon amount',80,'nn'),money('P','Current bond price',950,'pos')],'%','C / P',({C,P})=>C/P,'Measure cash coupon income as a fraction of the purchase price.','Capital gain or loss at redemption is excluded.',bRef);
add('zero','Zero-coupon bond',[bondFields[0],rate,years],'₹','F / (1 + r)^n',({F:face,r,n})=>face/factor(r,n),'Find the price of a single redemption payment.','Use an effective annual yield that reflects maturity and credit risk.',bRef);
const ke=pct('k','Cost of equity',12);
add('ddm','Dividend discount model',[list('D','Annual dividends from year 1','5; 6; 7','₹','nn'),money('S','Sale price at last dividend date',120,'nn'),ke],'₹','PV(dividends D and final sale S, k)',({D,S,k})=>npv([0,...D],k)+S/factor(k,D.length),'Value dividends received before selling a share at the forecast price.','Time the final price immediately after the last dividend.');
add('gordon','Gordon growth model',[nextDiv,ke,growth],'₹','D / (k − g)',({D,k,g})=>terminal(D,k,g),'Estimate intrinsic equity value per share for a stable dividend payer.','Use next year’s dividend and a sustainable long-run growth rate.');
const stages=(id,name,unitLabel,disc)=>add(id,name,[list('C',unitLabel,id==='dcf'?'80000; 90000; 100000':'5; 6; 7'),disc,growth],'₹','PV(explicit C, r) + C[N] × (1 + g) / [(r − g) × (1 + r)^N]',({C,r,g})=>npv([0,...C],r)+terminal(C.at(-1)*(1+g),r,g)/factor(r,C.length),'Discount each explicit year and the value of all later years.','N is the number of forecasts. Test discount rate and perpetual growth because terminal value can dominate.');
stages('multiddm','Multi-stage dividend discount model','Dividends per share from year 1',pct('r','Cost of equity',12));
stages('dcf','Discounted cash flow valuation','Annual free cash flow to firm from year 1',pct('r','Weighted average cost of capital',12));
const ebit=money('E','Operating profit (EBIT)',250000),dep=money('D','Depreciation and amortisation',50000,'nn'),cap=money('K','Capital expenditure',80000,'nn'),wc=money('W','Increase in operating working capital',20000),ni=money('N','Net income',150000);
add('fcff','Free cash flow to firm',[ebit,tax,dep,cap,wc],'₹','E × (1 − T) + D − K − W',({E,T,D,K,W})=>E*(1-T)+D-K-W,'Find operating cash available to all capital providers after reinvestment.','Discount FCFF at WACC to estimate operating enterprise value.');
add('fcfe','Free cash flow to equity',[ni,dep,cap,wc,money('B','Net new borrowing',30000)],'₹','N + D − K − W + B',({N,D,K,W,B})=>N+D-K-W+B,'Find residual cash for ordinary shareholders after reinvestment and net borrowing.','Assumes no preference dividends. Discount FCFE at the cost of equity.');
add('terminal','Terminal value',[money('C','Final explicit year cash flow',100000),rate,growth],'₹','C × (1 + g) / (r − g)',({C,r,g})=>terminal(C*(1+g),r,g),'Value continuing cash flows at the end of the explicit forecast.','Discount this terminal-date value back to today.');
const debtBridge=[money('D','Debt market value',200000,'nn'),money('P','Preferred equity',0,'nn'),money('I','Non-controlling interest',0,'nn'),money('C','Excess cash',50000,'nn')];
add('enterprise','Enterprise value',[money('E','Ordinary equity market value',1000000,'nn'),...debtBridge],'₹','E + D + P + I − C',({E,D,P,I,C})=>E+D+P+I-C,'Bridge from market capitalisation to operating enterprise value.','Use consistent treatment of excess cash and non-operating assets across comparables.');
add('equity','Equity value',[money('V','Operating enterprise value',1150000),...debtBridge],'₹','V − D − P − I + C',({V,D,P,I,C})=>V-D-P-I+C,'Translate operating value into the residual attributable to ordinary shareholders.','Deduct other claimants before comparing an acquisition price for ordinary shares.');
const ratio=(id,name,a,b,unit,desc,meaning,ref)=>add(id,name,[a,b],unit,a.key+' / '+b.key,o=>o[a.key]/o[b.key],desc,meaning,ref);
ratio('pe','Price-to-earnings ratio',price,money('E','Positive earnings per share',8,'pos'),'×','Price a rupee of common-share earnings.','Compare firms with similar growth, risk and accounting.');
ratio('pbook','Price-to-book ratio',price,money('B','Positive book value per share',40,'pos'),'×','Compare the market price with accounting net assets per share.','Asset-light companies may trade far above book value.');
ratio('evebitda','EV / EBITDA',money('V','Enterprise value',1000000),money('B','Positive EBITDA',125000,'pos'),'×','Compare operating value with earnings before interest, taxes and non-cash depreciation.','EBITDA omits capital expenditure and working capital.');
const shares=num('S','Existing ordinary shares',100000,'shares','int');shares.rule='pos';
ratio('eps','Earnings per share',money('N','Net income attributable to ordinary shareholders',800000),num('S','Weighted-average ordinary shares',100000,'shares','pos'),'₹','Calculate basic earnings attributable to each weighted-average share.','Use profit after preference dividends and period-weighted shares.');
const addShares=num('Q','New shares issued',25000,'shares','nn');
add('dilution','Share dilution',[shares,addShares,pct('h','Existing shareholder stake',40,'share')],'%','h × S / (S + Q)',({h,S,Q})=>h*S/(S+Q),'Find your post-issue ownership if you buy none of the new shares.','Compare new percentage ownership with the pre-issue stake. The change in wealth also depends on issue price.');
const rights=[shares,addShares,money('P','Cum-rights market price',100,'pos'),money('K','Subscription price',80,'pos')];
for(const terp of [false,true])add(terp?'terp':'rights',terp?'Theoretical ex-rights price':'Rights issue · value per old share',rights,'₹',terp?'(S × P + Q × K) / (S + Q)':'P − (S × P + Q × K) / (S + Q)',({S,P,Q,K})=>{check(Q>0,'Enter a positive number of new rights shares.');check(K<=P,'This full-subscription model assumes an issue at or below market price.');let v=(S*P+Q*K)/(S+Q);return terp?v:P-v;},'Model a fully subscribed pro-rata rights issue and the theoretical price adjustment.','Assume no fees, signalling effects or other price changes.');
for(const post of [false,true])add(post?'post':'pre',post?'Post-money valuation':'Pre-money valuation',[money('V',post?'Pre-money value':'Post-money value',5000000,'nn'),money('I','New primary equity investment',1000000,'nn')],'₹',post?'V + I':'V − I',({V,I})=>{check(post||V>=I,'New investment must not exceed post-money value.');return post?V+I:V-I;},'Separate the negotiated value of the business from new cash invested.','Assumes a primary equity issue, with no secondary share sales or fees.');
group=5;
const sales=money('S','Net sales',1000000,'pos'),assets=money('A','Average total assets',750000,'pos');
const margin=(id,name,label,value,meaning)=>ratio(id,name,money('P',label,value),sales,'%','Find the share of revenue remaining as '+label.toLowerCase()+'.',meaning);
margin('gross','Gross profit margin','Gross profit',400000,'Higher margins leave more revenue to cover operating costs.');
margin('operating','Operating profit margin','Operating profit',200000,'Compare operating efficiency before financing and tax.');
margin('net','Net profit margin','Net income',150000,'Compare net margin with operating margin to see financing and tax effects.');
const eq=money('E','Average common equity',500000,'pos');
ratio('roe','Return on equity',money('N','Income attributable to common equity',150000),eq,'%','Measure common shareholders’ accounting return.','Leverage can increase ROE while exposing shareholders to losses.');
ratio('roa','Return on assets',ni,assets,'%','Measure net income relative to average assets.','Use consistent reporting periods and accounting policies.');
ratio('roce','Return on capital employed',ebit,money('K','Average capital employed',550000,'pos'),'%','Relate operating profit to long-term capital employed.','Capital employed here is assets less current liabilities.');
ratio('roic','Return on invested capital',money('N','Net operating profit after tax',187500),money('K','Average invested operating capital',600000,'pos'),'%','Measure after-tax operating return on invested operating capital.','Compare with a risk-matched WACC. Exclude excess cash from operating capital.');
ratio('de','Debt-to-equity ratio',money('B','Interest-bearing debt',200000,'nn'),money('E','Closing book equity',500000,'pos'),'×','Measure borrowing relative to shareholders’ book capital.','Compare peers using the same debt definition.');
const ca=money('A','Current assets',500000,'nn'),cl=money('L','Current liabilities',250000,'pos');
ratio('current','Current ratio',ca,cl,'×','Compare assets expected to turn into cash within the operating cycle with short-term obligations.','Inspect the timing and quality of collections before relying on this ratio.');
add('quick','Quick ratio (acid test)',[money('C','Cash and equivalents',80000,'nn'),money('M','Short-term marketable securities',40000,'nn'),money('R','Net receivables',200000,'nn'),cl],'×','(C + M + R) / L',({C,M,R,L})=>(C+M+R)/L,'Test liquidity without relying on selling inventory.','Delinquent receivables may reduce practical coverage.');
ratio('cashratio','Cash ratio',money('C','Cash, equivalents and liquid marketable securities',120000,'nn'),cl,'×','Measure the most immediately available funds per rupee due.','Excludes receivables and inventory.');
ratio('coverage','Interest coverage ratio',money('E','EBIT',200000),money('I','Annual interest expense',50000,'pos'),'×','Check how many times operating profit covers interest.','Interest coverage below one signals a shortfall before principal repayment.');
ratio('dscr','Debt service coverage ratio',money('C','Cash available for debt service',250000),money('D','Scheduled interest and principal',175000,'pos'),'×','Measure cash available relative to scheduled debt payments.','Use the exact cash-available definition specified in the loan agreement.');
ratio('invturn','Inventory turnover',money('C','Annual cost of goods sold',600000,'nn'),money('I','Average inventory',100000,'pos'),'×','Measure how many times inventory cycles through cost of sales each year.','Low stock can improve turnover but increase stockouts.');
ratio('recturn','Receivables turnover',money('S','Annual net credit sales',800000,'nn'),money('R','Average receivables',200000,'pos'),'×','Find annual credit sales per rupee tied up in collections.','Use credit sales and average receivables for the same period.');
ratio('assetturn','Asset turnover',sales,assets,'×','Measure sales generated per rupee of assets.','Compare companies with similar production and lease models.');
add('dupont','DuPont analysis',[ni,sales,assets,eq],'%','(N / S) × (S / A) × (A / E)',({N,S,A,E})=>(N/S)*(S/A)*(A/E),'Explain return on equity using net margin, asset turnover and financial leverage.','Identify whether a change came from operating performance or leverage.');
add('ocf','Operating cash flow',[ni,dep,wc,money('O','Other signed operating adjustments',0)],'₹','N + D − W + O',({N,D,W,O})=>N+D-W+O,'Reconcile income to cash generated by operations using the indirect method.','Operating working capital excludes cash and financing debt.');
add('fcf','Free cash flow',[money('C','Cash from operations',225000),cap],'₹','C − K',({C,K})=>C-K,'Find the cash left after operating needs and capital expenditure.','This cash-flow-statement measure depends on how interest is classified.');
group=6;
add('nwc','Net working capital',[ca,money('L','Current liabilities',250000,'nn')],'₹','A − L',({A,L})=>A-L,'Measure the excess of current assets over current liabilities.','Positive working capital can still be tied up in slow stock or overdue invoices.');
const days=(k,l,v)=>num(k,l,v,'days','nn');
add('ccc','Cash conversion cycle',[days('I','Days inventory outstanding',40),days('R','Days sales outstanding',35),days('P','Days payable outstanding',25)],'days','I + R − P',({I,R,P})=>I+R-P,'Estimate how long operating cash is tied up between paying suppliers and collecting from customers.','Shortening receivables days releases cash. Extending supplier terms may affect relationships.');
for(const [id,title,bal,base,v] of [['dio','Days inventory outstanding','Average inventory','Annual cost of goods sold',100000],['dso','Days sales outstanding','Average receivables','Annual net credit sales',150000],['dpo','Days payable outstanding','Average trade payables','Annual credit purchases',80000]])add(id,title,[money('B',bal,v,'nn'),money('A',base,1000000,'pos')],'days','365 × B / A',({B,A})=>365*B/A,'Translate '+bal.toLowerCase()+' into days at the current annual activity rate.','Uses a 365-day year. Seasonal peaks can distort a simple average.');
const fixed=money('F','Fixed operating cost',100000,'nn'),sell=money('P','Selling price per unit',500,'pos'),variable=money('V','Variable cost per unit',300,'nn');
for(const rev of [false,true])add(rev?'berev':'beqty',rev?'Break-even revenue':'Break-even quantity',[fixed,sell,variable],rev?'₹':'units',rev?'F / [(P − V) / P]':'F / (P − V)',({F,P,V})=>{check(P>V,'Selling price must exceed variable cost for a finite break-even point.');return F/(P-V)*(rev?P:1);},'Find the sales required to cover operating costs at a constant unit margin.','Assume fixed prices, unit costs and sales mix. Round fractional units up when planning production.',cvp);
add('contribution','Contribution margin',[sell,variable],'₹','P − V',({P,V})=>P-V,'Find the contribution each sale makes to fixed costs and profit.','A negative contribution means each additional unit increases the loss.',cvp);
add('safety','Margin of safety',[sales,money('B','Break-even revenue',650000,'nn')],'%','(S − B) / S',({S,B})=>(S-B)/S,'Calculate the proportional sales cushion above operating break-even.','A negative cushion means sales already lie below break-even.',cvp);
const contr=money('C','Total contribution',350000),int=money('I','Interest expense',50000,'nn');
ratio('dol','Degree of operating leverage',contr,ebit,'×','Estimate percentage sensitivity of EBIT to a small percentage change in volume.','Holds price, mix and unit variable costs constant.',cvp);
add('dfl','Degree of financial leverage',[ebit,int],'×','E / (E − I)',({E,I})=>E/(E-I),'Estimate earnings sensitivity to small operating-profit changes.','Assumes fixed interest, a stable tax rate and no preference dividends.');
add('dcl','Degree of combined leverage',[contr,ebit,int],'×','C / (E − I)',({C,E,I})=>C/(E-I),'Estimate the sensitivity of earnings to sales volume.','Large leverage near the break-even point makes small changes material.');
ratio('runway','Cash runway',money('C','Available cash',1200000,'nn'),money('B','Positive monthly net cash burn',150000,'pos'),'months','Estimate months of funding at a constant net cash burn.','Ring-fenced balances and minimum cash reserves reduce available cash.');
add('burn','Burn rate',[money('O','Cash outflows in period',500000,'nn'),money('I','Cash inflows in period',350000,'nn'),num('n','Period length',1,'months','pos')],'₹ / month','(O − I) / n',({O,I,n})=>(O-I)/n,'Measure average net cash consumption per month.','A negative burn means cash increased over the period.');
add('sgr','Sustainable growth rate',[pct('r','Return on opening equity',15,''),pct('b','Earnings retention ratio',60,'share')],'%','r × b',({r,b})=>r*b,'Estimate internally supported equity growth at constant leverage and payout policy.','Uses opening-equity ROE. Ending-equity conventions use a different formula.');
const specificRefs={
  pe:[11],pbook:[11],eps:[6],dilution:[18],rights:[18],terp:[18],post:[18],pre:[18],
  apr:[8],ear:[8],emi:[8],amort:[8],balance:[8],ocf:[5],fcf:[5],sgr:[18]
};
for(const item of items){if(specificRefs[item.id]){const chapter=specificRefs[item.id][0];item.reference=['OpenStax · Principles of Finance, chapter '+chapter,book+chapter+'-summary'];}}
const linkedReadings=[
 [['rights','terp'], 'ICAI · Security Valuation, Valuation of Rights', 'https://live.icai.org/bos/vcc-3rd-batch/pdf/Notes_SFM_17_05_21.pdf#page=31'],
 [['burn','runway'],'Corporate Finance Institute · Cash Runway','https://corporatefinanceinstitute.com/resources/valuation/cash-runway-explained/'],
 [['arr'],'OpenStax · Managerial Accounting, chapter 11','https://openstax.org/books/principles-managerial-accounting/pages/chapter-11']
];
for(const [ids,title,url] of linkedReadings){for(const id of ids)items.find(item=>item.id===id).reference=[title,url];}
const explanations={
 irr:'Find all r > −1 for which C[0] + C[1]/(1+r) + … + C[N]/(1+r)^N = 0.',
 mirr:'FV of inflows = Σ max(C[t],0) × (1+r)^(N−t). PV of outlays = Σ max(−C[t],0) / (1+f)^t.',
 apr:'i is the interest charged per compounding period. m is the number of periods in a year.',
 annpv:'PVAF(r,n) = [1 − (1+r)^(−n)] / r. The zero-rate factor is n.',
 defer:'PVAF(r,n) = [1 − (1+r)^(−n)] / r. k counts the full periods before the annuity begins.',
 emi:'With i = a/12, EMI = P × i / [1 − (1+i)^(−n)]. At zero interest, EMI = P/n.',
 amort:'Interest[t] = opening balance[t] × a/12. Principal[t] = EMI − interest[t]. Closing balance[t] = opening balance[t] − principal[t].',
 balance:'First calculate EMI = P / PVAF(a/12,n). Multiply EMI by the annuity factor for n − k remaining instalments.',
 arr:'Average profit = Σ A[t] / N. Average investment = (I + S) / 2. Under the initial-investment convention, use I.',
 pb:'If the crossing is in year T, payback = (T − 1) + unrecovered amount at start of T / cash flow in T.',
 dpb:'For each date t use C[t] / (1+r)^t. Interpolate the fraction of the crossing year using the remaining discounted shortfall.',
 variance:'Sample: Σ(X[i]−μ)²/(N−1). Population: Σ(X[i]−μ)²/N. Probability: μ = ΣW[i]X[i], variance = ΣW[i](X[i]−μ)².',
 sd:'Standard deviation is the square root of the selected variance. Use N−1 for a sample, N for a population, or weighted deviations for a probability distribution.',
 riskmulti:'Portfolio return on date t = Σ W[i] × R[i,t]. Sample portfolio variance = Σ (portfolio return[t] − mean portfolio return)² / (T − 1).',
 ytm:'P = Σ (F × c/m) / (1+y/m)^t + F / (1+y/m)^(n×m), over coupon dates t = 1…n×m. Solve for annual nominal y.',
 redeem:'P = Σ (F × c/m) / (1+y/m)^t + F / (1+y/m)^(n×m). Use net proceeds for P and solve for the pre-tax issuer yield y.',
 ddm:'Price = Σ D[t] / (1+k)^t + S / (1+k)^N. N is the number of forecast dividends.',
 dcf:'Operating value = Σ C[t]/(1+r)^t + TV/(1+r)^N, where TV = C[N](1+g)/(r−g).',
 multiddm:'Share value = Σ C[t]/(1+r)^t + [C[N](1+g)/(r−g)]/(1+r)^N. Here C is dividends per share and r is the cost of equity.',
 eaa:'PVAF(r,N) = [1 − (1+r)^(−N)] / r. N is the number of years after the initial cash flow.',
 eac:'PVAF(r,N) = [1 − (1+r)^(−N)] / r. Enter costs as positive cash amounts.',
};
for(const item of items)item.equationNote=explanations[item.id]||'';
function defaults(item){return Object.fromEntries(item.fields.map(f=>[f.key,f.val]));}
function run(item,raw){const inputs={};for(const f of item.fields){const optional=(item.id==='variance'||item.id==='sd')&&f.key==='W'&&raw.m!=='Probability';inputs[f.key]=optional?[]:F.parse(f,raw[f.key]);}
 const value=item.fn(inputs);check(Number.isFinite(value),'No finite result. Check the denominator and the scale of the inputs.');return {value,inputs};}
return {items,groups,refs,defaults,run,get:id=>items.find(x=>x.id===id)};
})();
if(typeof module!=='undefined')module.exports=Catalog;
