const view=document.getElementById('screen'),ctx=view.getContext('2d'),W=1600,H=960,C=.81,S=Math.sqrt(1-C*C),TAU=Math.PI*2;
const canvas2=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const map=Pt[0],route=map.route,ground=canvas2(3360,2190),G=ground.getContext('2d');
let seed=28;function random(){seed=seed*16807%2147483647;return seed/2147483647}
function line(g,points,color,width){g.beginPath();for(let [x,y] of points)g.lineTo(x,y);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function plate(g,x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function spot(g,x,y,r,from,to='#0000'){let q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,from);q.addColorStop(1,to);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
function stamp(g,str,x,y,size,col,align='left',font='Arial'){g.font='900 '+size+'px "'+font+'",Arial,sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(str,x,y)}
const poly=route.map(p=>[p.x,p.y]);
function at(d){let i=Math.min(route.length-2,Math.max(0,Math.floor(d*4))),p=route[i],n=route[i+1],a=route[Math.max(0,i-3)],b=route[Math.min(route.length-1,i+4)];return {x:p.x+(n.x-p.x)*(4*d-i),y:p.y+(n.y-p.y)*(4*d-i),a:Math.atan2(b.y-a.y,b.x-a.x)}}
function floorArt(){
G.scale(24,24);G.translate(10,8);G.fillStyle='#101b21';G.fillRect(-10,-8,140,92)
for(let x=-12;x<130;x+=12)for(let y=-4;y<84;y+=10){
let q=G.createLinearGradient(x,y,x+7,y+10),v=Math.floor(random()*9);q.addColorStop(0,'rgb('+(62+v)+','+(78+v)+','+(86+v)+')');q.addColorStop(1,'#2c3b43')
plate(G,x,y,11.94,9.94,.34,'#172228');plate(G,x+.09,y+.1,11.78,9.74,.28,'#61717b');plate(G,x+.1,y+.2,11.78,9.65,.26,q)
for(let dx of [.52,11.46])for(let dy of [.55,9.44]){plate(G,x+dx,y+dy,.23,.26,.12,'#77828a');plate(G,x+dx,y+dy-.06,.23,.23,.12,'#1b282e')}
if(random()>.53)for(let n=0;n<7;n++)plate(G,x+8+n*.38,y+.7,.19,.65,.08,'#233038')
for(let i=0;i<30;i++){let a=x+random()*11,b=y+random()*9;line(G,[[a,b],[a+random()*.85,b-.34]],'#ffffff12',.025)}
}
for(let i=0;i<34000;i++){G.fillStyle=i%2?'#ffffff0d':'#030b1322';G.fillRect(random()*123,random()*77,.05+random()*.13,.055)}
for(let x of [3,117])for(let w of [0,1])line(G,[[x+w*.36,3],[x+w*.36,76]],w?'#91a2a650':'#091116',.17)
for(let y of [9.8,70.6])line(G,[[2,y],[118,y]],'#8aa2ac65',.14)
for(let [x,y,l] of [[7,21,18],[85,14,19],[5,60,11],[71,64,23]]){
 line(G,[[x,y-3],[x,y],[x+l,y],[x+l,y-3]],'#becfd37a',.115)
 for(let a=0;a<l;a++)line(G,[[x+a,y],[x+a,y-(a%5?.35:.75)]],'#c5d7de99',.08)
}
stamp(G,'01',8,16.4,7,'#cedbdc52');stamp(G,'ASSEMBLY',17,15.7,1.23,'#dbe6e982');stamp(G,'LINE    A',17,17.35,1.25,'#eab865bb')
stamp(G,'D R A P S  /  L A B S',81,66.2,1.26,'#b9d1da60','center')
for(let a of [0,1,2]){let path=[[0,55+a*.57],[9,55+a*.57],[12+a*.57,52],[12+a*.57,44]];line(G,path,'#111923',.57);line(G,path,a==0?'#c17a32':'#5f7781',.29)}
for(let p of map.pools){
G.save();G.translate(p.x,p.y);G.scale(p.extentX,p.extentY);
for(let [rad,col] of [[1.08,'#151e24'],[1.03,'#758894'],[.982,'#162630'],[.91,'#386475'],[.87,'#082130']]){G.fillStyle=col;G.beginPath();G.arc(0,0,rad,0,TAU);G.fill()}
let q=G.createRadialGradient(.24,.4,0,0,0,.88);q.addColorStop(0,'#11c0ba');q.addColorStop(.62,'#08747e');q.addColorStop(1,'#082837');G.fillStyle=q;G.beginPath();G.arc(0,0,.845,0,TAU);G.fill();
for(let k=0;k<18;k++){let a=k*TAU/18;G.fillStyle='#0b1d28';G.beginPath();G.arc(Math.cos(a)*.966,Math.sin(a)*.966,.029,0,TAU);G.fill()}
for(let i=0;i<35;i++){let a=random()*TAU;G.strokeStyle='#9efff72b';G.lineWidth=.009;G.beginPath();G.arc(.04,.03,random()*.73,a,a+.42);G.stroke()}
G.restore()
}
G.lineJoin='round';for(let [w,c] of [[6.9,'#080f1644'],[6.55,'#080f1688'],[6.18,'#10191d'],[5.95,'#81939c'],[5.74,'#2d414e'],[5.32,'#18232b'],[5.06,'#738792'],[4.93,'#0b151e']])line(G,poly,c,w)
for(let d=0;d<326;d+=.97){let p=at(d);G.save();G.translate(p.x,p.y);G.rotate(p.a);
plate(G,-.44,-2.28,.865,4.56,.08,'#34424c');plate(G,-.39,-2.19,.74,4.38,.07,'#23313a');plate(G,-.39,-2.03,.085,4.06,.035,'#51616c')
for(let side of [-1,1]){let y=side*2.69;plate(G,-.39,y-.11,.78,.22,.04,Math.floor(d/4)%3===0?'#e8a13c':'#516571');plate(G,-.23,side*1.9,.23,.14,.035,'#111b21')}
G.restore()}
for(let d=3;d<326;d+=14){let p=at(d);G.save();G.translate(p.x,p.y);G.rotate(p.a);for(let x of [-.5,.24])line(G,[[x,-.96],[x+.65,0],[x,.96]],'#ecc07988',.23);G.restore()}
spot(G,34,22,41,'#ffd18d1c');spot(G,98,38,34,'#56c4ff15')
}
floorArt()
