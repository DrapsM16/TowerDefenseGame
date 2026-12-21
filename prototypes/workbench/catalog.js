function atlas(){
 const list=[]
 for(let i=0;i<bodies.length;i++){
  let k=bodies[i],r=assembly(k,[0,0,0])
  positionUnit(r,k,-100+(i%6-2.5)*14,-100+(Math.floor(i/6)-1)*20+1.92,.58,0);list.push(r)
 }
 camera(-100,-100,1.44);scene.render()
 const w=14*scale,h=20*scale*C
 for(let i=0;i<bodies.length;i++){
  let im=canvas2(260,232),cx=800+(i%6-2.5)*w,cy=480+(Math.floor(i/6)-1)*h
  im.getContext('2d').drawImage(gl,cx-130,cy-116,260,232,0,0,260,232)
  icons[bodies[i]]=im
 }
 list.forEach(removeModel)
}
function labelFit(text,x,y,max,size,color,center=false){
 ctx.font='bold '+size+'px Arial';ctx.textAlign=center?'center':'left';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,x,y,max)
}
function gallery(){
 let k=subject,t=chosenTier,c=inks[k],special=t===6,angle=clock*.36+.31
 ctx.fillStyle='#0b141c';ctx.fillRect(0,0,W,H)
 plate(ctx,0,0,W,84,0,'#121f29');plate(ctx,0,82,W,2,0,'#324852')
 txt('DRAPSLABS',32,43,26,amber);txt('/    MACHINE SHOP',236,43,20,muted)
 chip(1343,15,228,55,dismiss,'#1c313d');digit('Back to game',1457,43,21,frost,'center')
 plate(ctx,24,108,866,823,16,'#182731')
 ctx.save();ctx.beginPath();ctx.rect(25,110,862,637);ctx.clip()
 spot(ctx,456,442,440,c+'29')
 for(let j=-26;j<=26;j++){
  line(ctx,[[455+j*40,130],[455+j*40,748]],'#89a9c012',1)
  line(ctx,[[25,435+j*32],[887,435+j*32]],'#89a9c012',1)
 }
 ctx.save();ctx.translate(454,491);ctx.scale(1,C)
 for(let [r,col,width] of [[287,'#50646e',1],[265,'#698893',2],[232,'#688894',1]]){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}
 for(let i=0;i<72;i++){let a=i*TAU/72,r=i%6?276:269;line(ctx,[[r*Math.cos(a),r*Math.sin(a)],[284*Math.cos(a),284*Math.sin(a)]],i%6?'#7794a4':c,2)}
 spot(ctx,8,8,252,'#02080af5');ctx.restore()
 camera(-100,-100,k===23?2.42:special?3.08:3.94)
 positionUnit(samples[0],k,-100,-100,angle,angle)
 scene.render();ctx.drawImage(gl,-346,15);ctx.restore()
 txt(special?'TIER 6   /   FUSION PREVIEW':t?'TIER '+t+'   /   '+designs[k][branch+1].toUpperCase():'BASE MODEL   /   '+prices[k]+' g',54,144,16,c)
 digit(special?apexNames[k]:titles[k],51,190,41)
 let desc=special?'Preview only. Fusion is unavailable in this prototype.':t?specs[k].at(-1).split('|')[branch*5+t-1]:specs[k][1]+'   /   '+(k===18||k===27?'Liquid placement':'Floor placement')
 labelFit(desc,457,724,789,20,frost,true)
 for(let j=0;j<3;j++){
  let x=49+j*275,active=branch===j&&!special;
  chip(x,759,261,58,()=>showCatalog(k,t&&t<6?t:5,j),active?'#2b414b':panel,active?c:null)
  labelFit(designs[k][j+1],x+130,789,240,20,active?c:frost,true)
 }
 let count=apexNames[k]?7:6
 for(let i=0;i<count;i++){
  let w=825/count,x=49+i*w;
  chip(x,836,w-12,66,()=>showCatalog(k,i,i===6?0:branch),t===i?c:panel)
  digit(i===0?'Base':'T'+i,x+(w-12)/2,870,20,t===i?panel:frost,'center')
 }
 txt('TOWER ROSTER',927,130,18,muted);digit('17',1558,129,21,amber,'right')
 for(let [i,id] of bodies.entries()){
  let x=923+i%3*216,y=157+Math.floor(i/3)*130,hot=k===id;
  chip(x,y,204,119,()=>showCatalog(id),hot?'#283d4a':'#15222d',hot?inks[id]:null)
  ctx.drawImage(icons[id],x+53,y+4,98,87)
  labelFit(titles[id],x+102,y+99,187,17,hot?inks[id]:frost,true)
 }
 if(J.cash>=prices[k]){
  chip(1355,807,204,119,()=>{dismiss();selected=null;placing=k;page=Math.floor(bodies.indexOf(k)/3)},amber)
  digit('Build base',1457,848,22,panel,'center');digit(prices[k]+' g',1457,886,19,panel,'center')
 }else{txt('Need '+(prices[k]-J.cash)+' g',1457,867,18,muted,'center')}
}
function dock(){
 for(let i=0;i<3;i++){
 let k=bodies[page*3+i],x=18+i*318
 if(k===undefined){chip(x,851,305,95,()=>showCatalog());txt('All towers',x+152,898,20,amber,'center');continue}
 let active=placing===k
 chip(x,851,305,95,()=>{placing=active?null:k},active?'#304450':'#192732',active?inks[k]:'#3a4c59')
 spot(ctx,x+49,899,49,inks[k]+'35');ctx.drawImage(icons[k],x-4,852,106,95)
 labelFit(titles[k],x+97,884,196,21,frost);digit(prices[k].toLocaleString('en-US')+' g',x+97,917,18,J.cash>=prices[k]?amber:'#f58a77')
 }
 for(let i of [-1,1]){
 let x=i<0?975:1041;chip(x,853,57,91,()=>{page=(page+6+i)%6;placing=null})
 txt(i<0?'‹':'›',x+28,891,33,frost,'center')
 }
 digit((page+1)+' / 6',1037,928,14,muted,'center')
}

