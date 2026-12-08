'use strict';
const Charts=(()=>{
const colors=['#34715c','#ad5839','#74729d','#a98428'];
function tick(n){const a=Math.abs(n);return a>=1e7?(n/1e7).toFixed(1)+'Cr':a>=1e5?(n/1e5).toFixed(1)+'L':a>=1000?(n/1000).toFixed(1)+'k':Number(n.toFixed(a<1?3:1)).toString();}
function plot(series,xLabel,yLabel,caption){
 const pts=series.flatMap(s=>s.points).filter(([x,y])=>Number.isFinite(x)&&Number.isFinite(y));if(!pts.length)return '';
 let x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(0,...pts.map(p=>p[1])),y1=Math.max(0,...pts.map(p=>p[1]));if(x0===x1)x1=x0+1;if(y0===y1)y1=y0+1;
 const X=v=>60+400*(v-x0)/(x1-x0),Y=v=>163-127*(v-y0)/(y1-y0);
 let svg='';for(let i=0;i<=4;i++){let y=y0+(y1-y0)*i/4;svg+='<path d="M60 '+Y(y)+'H460" stroke="#d8d5c8"/><text x="54" y="'+(Y(y)+4)+'" text-anchor="end">'+tick(y)+'</text>';}
 for(let i=0;i<=4;i++){let x=x0+(x1-x0)*i/4;svg+='<text x="'+X(x)+'" y="180" text-anchor="middle">'+tick(x)+'</text>';}
 series.forEach((s,i)=>{const valid=s.points.filter(p=>p.every(Number.isFinite));const color=colors[i%4];svg+='<polyline fill="none" stroke="'+color+'" stroke-width="2.8" points="'+valid.map(p=>X(p[0])+','+Y(p[1])).join(' ')+'"/>';if(valid.length<30)svg+=valid.map(([x,y])=>'<circle r="3" cx="'+X(x)+'" cy="'+Y(y)+'" fill="'+color+'"><title>'+esc(s.name)+' · '+tick(x)+', '+tick(y)+'</title></circle>').join('');});
 return '<figure class="chartbox" style="margin-left:0;margin-right:0"><svg viewBox="0 0 490 208" class="chart" role="img" aria-label="'+esc(caption)+'" style="font:12px system-ui;fill:#46574a"><text x="5" y="17">'+esc(yLabel)+'</text>'+svg+'<text x="260" y="201" text-anchor="middle">'+esc(xLabel)+'</text></svg><figcaption><small>'+series.map((s,i)=>'<b style="color:'+colors[i%4]+'">━ '+esc(s.name)+'</b>').join(' &nbsp; ')+'<br>'+esc(caption)+'</small></figcaption></figure>';
}
function bars(rows,unit,caption){let max=Math.max(.0001,...rows.map(r=>Math.abs(r[1])));return '<figure style="margin:13px 0"><figcaption><small>'+esc(caption)+'</small></figcaption>'+rows.map(([n,v],i)=>'<div style="margin:8px 0"><div class="splitline"><small>'+esc(n)+'</small><b>'+fmt(v,unit)+'</b></div><div style="height:7px;background:#dfdecd;border-radius:4px;overflow:hidden"><div style="width:'+100*Math.abs(v)/max+'%;height:100%;background:'+colors[i%4]+'"></div></div></div>').join('')+'</figure>';}
function heat(C,r,g){const rs=[r-.02,r,r+.02],gs=[g-.01,g,g+.01];let base=Finance.npv([0,...C],r)+Finance.terminal(C.at(-1)*(1+g),r,g)/Finance.factor(r,C.length);return '<div class="tablewrap"><table><caption>Enterprise or equity value by discount rate and growth</caption><thead><tr><th>Rate ↓ / Growth →</th>'+gs.map(x=>'<th>'+fmt(x,'%')+'</th>').join('')+'</tr></thead><tbody>'+rs.map(a=>'<tr><th>'+fmt(a,'%')+'</th>'+gs.map(b=>{if(b>=a||a<=-1||b<=-1)return '<td>Outside model</td>';let v=Finance.npv([0,...C],a)+Finance.terminal(C.at(-1)*(1+b),a,b)/Finance.factor(a,C.length);return '<td style="background:'+(v>base?'#dce7d5':'#f2e5cc')+'">'+fmt(v,'₹')+'</td>';}).join('')+'</tr>').join('')+'</tbody></table></div>';}
return {plot,bars,heat};
})();
