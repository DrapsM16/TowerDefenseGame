const frost='#edf4f6',muted='#98abb8',amber='#ffb742',mint='#65f2cc',panel='#121e27';
function txt(s,x,y,n,c=frost,a='left',font='Arial'){stamp(ctx,s,x,y,n,c,a,font)}
function digit(s,x,y,n,c=frost,align='left'){txt(s,x,y,n,c,align,'Bahnschrift')}
function chip(x,y,w,h,fn,color='#20313d',accent){
 buttons.push({x,y,w,h,fn});let hot=mouse&&mouse[0]>=x&&mouse[0]<x+w&&mouse[1]>=y&&mouse[1]<y+h;
 plate(ctx,x,y,w,h,9,accent||'#40525d');plate(ctx,x+1.6,y+1.6,w-3.2,h-3.2,8,color);if(hot)plate(ctx,x,y,w,h,9,'#fff2')
}
function chevron(x,y,s,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-s*.65,y-s);ctx.lineTo(x+s*.85,y);ctx.lineTo(x-s*.65,y+s);ctx.fill()}
function hud(){
 let gradient=ctx.createLinearGradient(0,0,0,H);for(let [i,c] of [[0,'#000b'],[.18,'#0000'],[.74,'#0000'],[.89,'#050b13ba'],[1,'#000e']])gradient.addColorStop(i,c);ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
 plate(ctx,0,0,W,80,0,'#0c151dfc');plate(ctx,0,79,W,2,0,'#42525b')
 ctx.save();ctx.translate(29,20);for(let i=0;i<3;i++)line(ctx,[[0,9+i*10],[20,0+i*10],[40,9+i*10],[20,18+i*10],[0,9+i*10]],i===0?'#ffcc68':i===1?'#f69232':'#ca561a',4);ctx.restore()
 digit('DRAPSLABS',86,31,22);txt('D E F E N S E',87,55,13,amber)
 for(let x of [257,461,640,976,1270])line(ctx,[[x,19],[x,60]],'#33434f',2)
 txt('01',286,41,28,amber);txt('WORKBENCH',342,41,16)
 ctx.save();ctx.translate(497,43);ctx.scale(1.4,1.4);ctx.beginPath();ctx.moveTo(0,10);ctx.bezierCurveTo(-25,-6,-8,-17,0,-7);ctx.bezierCurveTo(8,-17,25,-6,0,10);ctx.fillStyle='#ff6470';ctx.fill();ctx.restore()
 digit(J.lives,530,42,30)
 for(let i=0;i<3;i++)plate(ctx,676,26+i*11,38,5,2,amber)
 plate(ctx,682,30,26,21,2,'#e28c24');for(let i=0;i<4;i++)line(ctx,[[683,32+i*5],[708,32+i*5]],'#ffce73',2)
 digit(J.cash.toLocaleString('en-US')+' g',730,42,31,amber)
 txt('WAVE',1008,33,15,muted);digit(String(J.wave).padStart(2,'0')+' / 40',1218,32,25,frost,'right')
 plate(ctx,1008,54,210,6,3,'#34424d');plate(ctx,1008,54,210*Math.min(1,J.wave/40),6,3,mint)
 chip(1278,14,94,51,()=>start(false));txt('New run',1325,41,16,frost,'center')
 chip(1380,14,76,51,()=>start(true));txt('Demo',1418,41,16,frost,'center')
 chip(1464,14,122,51,()=>showCatalog(selected?.k??placing??0),panel,amber);txt('Models',1525,41,18,amber,'center')
 plate(ctx,0,837,W,123,0,'#0c161efa');plate(ctx,0,837,W,2,0,'#49606b')
 if(selected){
 let t=selected,k=t.k;
 digit(titles[k],27,877,25,inks[k]);txt(k===3?'Select to collect':'Damage   '+Math.round(t.damage||0).toLocaleString(),27,916,16,muted)
 let paths=designs[k].slice(1)
 for(let i=0;i<3;i++){
 let x=275+i*235,lock=J.lock(t,i),level=t.tiers[i];
 chip(x,853,220,90,()=>{if(!J.upgrade(t,i))notify(J.lock(t,i)||'Unavailable')},panel,lock?'#36434b':inks[k])
 txt(paths[i],x+14,875,18);digit(level===5?'MAX':lock&&lock!=='Need filament'?lock:J.price(t,i)+' g',x+14,903,17,lock?muted:amber)
 for(let j=0;j<5;j++)plate(ctx,x+14+39*j,924,34,5,1,j<level?inks[k]:'#435360')
 }
 chip(989,853,113,90,()=>selected=null);txt('Close',1045,898,18,frost,'center')
 }else{
 dock()
 }
 chip(1120,853,88,91,()=>closeup());digit(zoom===1?'2×':'1×',1164,886,26,frost,'center');txt('ZOOM',1164,919,13,muted,'center')
 chip(1220,853,88,91,()=>speed=speed===1?2:1);digit(speed+'×',1264,886,26,frost,'center');txt('SPEED',1264,919,13,muted,'center')
 chip(1321,853,257,91,toggle,amber,'#ffcf78')
 if(running){for(let i of [0,1])plate(ctx,1347+i*14,884,9,29,2,panel)}else chevron(1359,899,15,panel)
 digit(J.status?'Restart':running?'Pause':J.running?'Resume':'Start wave',1469,900,26,'#14212b','center')
 let note=performance.now()<until?flash:placing!==null?'Place '+titles[placing]+'    /    Esc to cancel':'';
 if(note){ctx.font='bold 17px Arial';let w=ctx.measureText(note).width+58;plate(ctx,800-w/2,775,w,42,8,'#08131cf2');txt(note,800,796,17,frost,'center')}
}
requestAnimationFrame(()=>{atlas();scene.executeWhenReady(()=>{atlas();requestAnimationFrame(loop)})})
