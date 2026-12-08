/* Runs inside a disposable preview of index.html with in-memory storage. */
async function runBrowserChecks(){
 const errors=[],visited=new Set(),badLayouts=[],startTime=performance.now();let checks=0;
 const check=(ok,msg)=>{checks++;if(!ok)throw Error(msg);};
 const pause=()=>new Promise(r=>setTimeout(r,5));
 const go=async path=>{location.hash=path;await pause();if(route.join('/')!==path)render();visited.add(path);if(document.documentElement.scrollWidth>innerWidth+2)badLayouts.push(path);};
 const click=(sel)=>{const el=document.querySelector(sel);check(!!el,'Missing '+sel);el.click();};
 const input=(sel,value)=>{const el=document.querySelector(sel);check(!!el,'Missing '+sel);el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));};
 try{
  await go('home');check(!!document.querySelector('.hero'),'Opening illustration');
  click('.mode-card[href="#calculators"]');await pause();check(document.querySelectorAll('.directory a').length===113,'Directory count');
  input('#toolSearch','loan emi');check(document.querySelectorAll('.directory a').length===1,'Search');input('#toolSearch','');
  for(const i of Catalog.items){await go('tool/'+i.id);check(!!document.querySelector('#toolResult strong.big'),i.id+' example failed');check(document.querySelector('.source a').href.startsWith('https://'),i.id+' source missing');check(!!document.querySelector('.equation'),i.id+' equation');}
  await go('tool/fv');input('#f-P','₹1,00,000');check(document.querySelector('.big').textContent.includes('1,21,000'),'Indian input and output');
  click('[onclick="pinScenario()"]');input('#f-r','0');check(document.querySelector('.big').textContent.includes('1,00,000'),'Live update');check(document.querySelector('#toolResult').textContent.includes('Saved baseline'),'Baseline');
  input('#f-P','');check(!!document.querySelector('.error'),'Missing value error');click('[onclick="resetTool()"]');check(!document.querySelector('.error'),'Reset');
  await go('tool/irr');input('#f-C','-100;230;-132');check(document.querySelector('#toolResult').textContent.includes('Multiple IRRs'),'Multiple IRRs warning');click('[onclick="resetTool()"]');
  await go('tool/emi');click('[onclick="schedulePage++;updateTool()"]');check(document.querySelector('#visuals tbody td').textContent==='13','Schedule pagination');
  let files=[];const originalDownload=download;download=(n,b,t)=>files.push({n,b,t});loanCSV();check(files[0].b.split('\n').length===61,'CSV rows');
  await go('planner');check(document.querySelectorAll('#forecastOutput tbody tr').length===12,'Forecast');input('#plan-sales','250000');check(!document.querySelector('#forecastOutput .error'),'Forecast update');
  await go('city');check(document.querySelectorAll('.pin').length===10,'Ten map buildings');click('.pin.locked');check(document.querySelector('dialog').open,'Locked location explanation');closePop();
  for(let i=0;i<10;i++){
   await go('mission/'+i);check(!!document.querySelector('#scenario'),'Mission '+i);click('[onclick*=".hint=3"]');check(document.querySelector('#hint tbody tr')!==null,'Guided decision');
   input('#scenario',chs[i].base);click('.option input[type=radio]');input('.boardnote','I reviewed the cash requirement and tested demand.');
   if(i===2){document.querySelector('a[href="#tool/npv"][onclick]').click();await pause();check(document.querySelector('#f-C').value.includes('500000'),'Case inputs passed into NPV');await go('mission/2');check(document.querySelector('[name=decision]:checked')?.value==='0','Case draft retained');}
   if(i===7){click('[onclick="applyProjection()"]');check(document.querySelector('#caseData').textContent.includes('8,00,000'),'Forecast applied');}
   click('#sign');await pause();check(route[0]==='report'&&career.log.length===i+1,'Signed chapter '+i);
   check(document.querySelector('#main').textContent.includes('Compare the alternatives'),'Decision feedback');
  }
  await go('ending');check(document.querySelector('#main').textContent.includes('Board confidence'),'Career verdict');
  exportSave();let exported=JSON.parse(files.at(-1).b);check(exported.log.length===10,'Export all decisions');
  const originalConfirm=window.confirm;window.confirm=()=>true;resetSlot();await pause();check(career.log.length===0,'Reset slot');await importSave(new File([JSON.stringify(exported)],'career.json',{type:'application/json'}));check(career.log.length===10,'Import actual file');
  await go('mission/2');click('input[name=decision][value="1"]');click('#sign');await pause();check(career.log[2].pick===0,'Replay preserved history');check(document.querySelector('#main').textContent.includes('Replay comparison'),'Replay label');
  await go('handbook');input('#bookSearch','WACC');check(document.querySelector('#bookEntries').textContent.includes('Weighted average cost of capital'),'Handbook results');
  await go('achievements');check(document.querySelectorAll('.award').length===10,'Career distinctions');await go('about');check(!!document.querySelector('#main a[href*="sebi.gov.in"]'),'India reference');
  settings();check(document.querySelector('dialog').open,'Settings');switchSlot(2);check(career.log.length===0,'Separate slot');switchSlot(1);check(career.log.length===10,'Original slot retained');
  closePop();window.confirm=originalConfirm;download=originalDownload;await go('home');
  for(const im of document.querySelectorAll('img')){im.loading='eager';await im.decode();check(im.naturalWidth>0,'Home artwork');}
  check(!badLayouts.length,'Horizontal overflow: '+badLayouts.join(', '));
 }catch(e){errors.push(String(e.stack||e));}
 return {width:innerWidth,height:innerHeight,checks,routes:visited.size,seconds:Math.round((performance.now()-startTime)/100)/10,errors,badLayouts};
}
