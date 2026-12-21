const gl=canvas2(W,H),eng=new xe(gl,true,{preserveDrawingBuffer:true,alpha:true,stencil:true}),scene=new ue(eng),cam=new MS('press',E.Zero(),scene);
eng.setSize(W,H);scene.clearColor.set(0,0,0,0);cam.mode=1;cam.minZ=.1;cam.maxZ=500;
const lamp=new dl('skylight',new E(-.3,1,.5),scene);lamp.intensity=1.04;lamp.groundColor=Ge.FromHexString('#b3bfce');
const metal=new Ln('enamel',scene);metal.backFaceCulling=false;metal.diffuseColor=Ge.White();metal.specularColor=Ge.Black();
const black='111b25',rubber='263440',steel='728798',edge='c3d4de',white='f1f3eb',gold='ffb037',orange='fb721e',dark='994118',blue='1ac6ec',teal='1dc7a5',light='ceffff';
function build(name,work){
 let pos=[],nor=[],colors=[],index=[];
 function face(a,col,n){
 let v=pos.length/3,h=parseInt(col,16),f=.64+.37*n[2]-.21*n[0]-.11*n[1],lit=col===light||col===gold||col===blue||col===teal;
 if(lit)f=Math.max(.92,f);
 for(let [x,y,z] of a){pos.push(x,z,-y);nor.push(n[0],n[2],-n[1]);colors.push((h>>16)*f/255,(h>>8&255)*f/255,(h&255)*f/255,1)}
 for(let j=1;j<a.length-1;j++)index.push(v,v+j,v+j+1)
 }
 function prism(x,y,z,w,d,h,c,b=.07,angle=0,sides=0,ratio=1){
 let u=w/2,v=d/2,cs=Math.cos(angle),sn=Math.sin(angle),be=Math.min(b,u*.8,v*.8),a=sides?Array.from({length:sides},(_,i)=>[u*Math.cos(i*TAU/sides),v*Math.sin(i*TAU/sides)]):[[-u+be,-v],[u-be,-v],[u,-v+be],[u,v-be],[u-be,v],[-u+be,v],[-u,v-be],[-u,-v+be]]
 let ring=(z,f)=>a.map(([m,n])=>[x+(m*cs-n*sn)*f,y+(m*sn+n*cs)*f,z])
 let bot=ring(z,1),top=ring(z+h,ratio);
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length,dx=bot[j][0]-bot[i][0],dy=bot[j][1]-bot[i][1],r=Math.hypot(dx,dy)||1;face([bot[i],bot[j],top[j],top[i]],c,[dy/r,-dx/r,.04])}
 face(top,c,[0,0,1])
 }
 function disk(x,y,z,r,h,c,n=20,q=1){prism(x,y,z,2*r,2*r,h,c,0,0,n,q)}
 function barrel(x,y,z,l,r,col,n=14){
 const ring=X=>Array.from({length:n},(_,i)=>[X,y+r*Math.cos(TAU*i/n),z+r*Math.sin(TAU*i/n)]),a=ring(x),b=ring(x+l);
 for(let i=0;i<n;i++){let j=(i+1)%n,t=TAU*(i+.5)/n;face([a[i],b[i],b[j],a[j]],col,[0,Math.cos(t),Math.sin(t)])}face(b,col,[1,0,0]);face(a,col,[-1,0,0])
 }
 work(prism,disk,barrel,face);
 const mesh=zr.CreateBox(name,{size:1},scene);mesh.setVerticesData('position',pos);mesh.setVerticesData('normal',nor);mesh.setVerticesData('color',colors);mesh.setVerticesData('uv',new Float32Array(pos.length*2/3));mesh.setIndices(index);mesh.material=metal;mesh.isPickable=false;mesh.refreshBoundingInfo();return mesh
}
const lib=new Map;
function part(id,fn){if(!lib.has(id)){let m=build(id,fn);m.isVisible=false;lib.set(id,m)}return lib.get(id).createInstance(id)}
function move(m,x,y,z=0,a=0){m.position.set(x,z,-y);m.rotation.y=a;return m}
function mount(k){
let c=k===0?orange:k===1?blue:teal;
return part('foot'+k,(b,d)=>{
 for(let x of [-1,1])for(let y of [-1,1]){
 b(x*2.25,y*2.25,.08,1.85,1.65,.56,black,.26,x*y*.78);b(x*2.25,y*2.25,.62,1.52,1.28,.47,steel,.19,x*y*.78);b(x*2.4,y*2.4,1.07,1.18,.57,.1,c,.09,x*y*.78);d(x*2.09,y*2.09,1.08,.22,.16,black,6)}
 for(let [z,r,h,col] of [[0,3,.42,black],[.42,2.85,.45,steel],[.87,2.73,.18,c],[1.05,2.7,.52,rubber],[1.57,2.42,.16,edge],[1.73,2.2,.32,black]])d(0,0,z,r,h,col,32);
 for(let i=0;i<16;i++){let a=i*TAU/16;b(Math.cos(a)*2.56,Math.sin(a)*2.56,1.51,.38,.43,.19,i%4===0?gold:steel,.06,a)}
})}
function turret(k,tiers){
let [a,p,q]=tiers,stage=Math.max(...tiers),c=k===0?orange:k===1?blue:teal;
return part('head'+k+'-'+tiers.join('_'),(b,d,h)=>{
 if(k===3){
 b(0,0,1.9,5.15,4.3,1.6,rubber,.4);b(0,0,3.46,5.2,4.35,.25,teal,.28);
 for(let y of [-1.72,1.72]){b(0,y,3.6,3.4,.52,1.8,white,.19);b(0,y,5.41,2.55,.43,.15,black)}
 h(-2.55,0,5.45,5.1,.38,edge);h(-1.48,0,5.45,2.96,1.37,teal,28)
 for(let i=-7;i<=7;i++)h(i*.19,0,5.45,.055,1.4,'0c927e',28)
 for(let x of [-1.76,1.5]){h(x,0,5.45,.26,1.79,black,28);h(x+.055,0,5.45,.09,1.83,edge,28)}
 return}
 d(0,0,2,1.98,.53,steel);b(-.23,0,2.31,4.45,3.52,1.65,black,.39);
 const barrels=k===0&&p>=2?[-.58,.58]:[0]
 for(let y of barrels){
 let r=barrels.length>1?.46:.67,len=4.35+a*.28;
 h(.3,y,3.55,len,r*.76,steel);
 h(.97,y,3.55,1.35,r*1.3,k===1?white:dark);
 for(let i=0;i<4;i++)h(1.35+i*.32,y,3.55,.17,r*1.35,k===1?blue:gold)
 h(2.6,y,3.55,len-2.68,r*.68,k===1?blue:edge);
 h(len-.73,y,3.55,1.09,r,black);h(len-.51,y,3.55,.22,r*1.08,c);
 h(len+.33,y,3.55,.12,r*.89,steel);h(len+.46,y,3.55,.04,r*.66,k===1?light:black)
 }
 for(let y of [-1,1]){
 b(-.25,y*1.65,2.74,3.57,1.21,1.63,k===1?white:c,.28);
 b(-.34,y*1.66,4.36,2.56,.9,.12,k===1?steel:gold,.16)
 for(let i=0;i<4;i++)b(-1.2+i*.39,y*1.65,4.49,.2,.64,.055,black,.03,.14)
 b(.66,y*1.65,4.51,.47,.6,.07,light);
 if(p>0)h(-2.18,y*2.18,3.35,2.91,.26,steel);
 if(a>=2)b(-.3,y*2.26,3.28,2.14,.47,.97,c)
 }
 b(-1.2,0,3.14,2.36,2.86,1.35,steel,.36);b(-1.13,0,4.39,2.34,2.81,.44,k===1?white:c,.35);
 b(-1.12,0,4.85,1.73,1.58,.07,black,.18);
 for(let i=-1;i<=1;i++)b(-1.12,i*.38,4.94,1.12,.16,.04,i<=stage-2?c:steel)
 for(let side of [-1,1]){
 for(let z of [-1.75,1.16]){d(z,side*1.87,4.4,.137,.15,steel,6);d(z,side*1.87,4.55,.07,.035,black,6)}
 if(k===0){for(let n=0;n<5;n++){let x=-1.46+n*.44;h(x,side*2.19,3.19,.28,.255,dark);h(x+.02,side*2.19,3.19,.19,.26,gold)}}
 else{b(-.21,side*2.27,3.33,2.28,.16,.3,blue);b(-.25,side*2.36,3.44,1.8,.1,.06,light)}
 }
 if(q){d(-1.4,-1.52,4.5,.45,1.04,black);d(-1.4,-1.52,5.54,.35,.15,blue)}
 if(stage>=3)for(let s of [-1,1]){d(-1.8,s*1.55,4.43,.54,.78,black);d(-1.8,s*1.55,5.2,.45,.18,gold)}
 if(stage>=4)b(-.55,0,5,1.5,1.4,.66,white,.22)
 if(stage===5)d(-.55,0,5.66,.57,.23,c,6)
})}
function boat(k,armour){
let c=['ed4041','329efe','49c678','ffd136','f15dac','b6b5e2','ccd8e1','eb824c','e45d31','984fc9','ff7326'][k]||'b54483'
return part('hull'+k+armour,(b,d,h,face)=>{
const hull=[[2.03,0],[1.24,.8],[.45,1.12],[-1.64,1.12],[-1.9,.8],[-1.9,-.8],[-1.64,-1.12],[.45,-1.12],[1.24,-.8]]
function shell(z,f,z2,f2,C){let a=hull.map(([x,y])=>[x*f,y*f,z]),u=hull.map(([x,y])=>[x*f2,y*f2,z2]);face(u,C,[0,0,1]);a.forEach((v,i)=>{let j=(i+1)%a.length;face([v,a[j],u[j],u[i]],C,[v[0]/2,v[1],0])})}
shell(.12,.74,.98,1,c);shell(.99,1,1.1,1.02,white);shell(1.1,1.02,1.31,1.06,c);shell(1.31,.86,1.34,.86,armour?steel:rubber)
b(-.33,0,1.35,1.61,1.65,1.31,white,.19)
for(let y of [-1,1]){b(-.29,y*.82,1.64,.99,.08,.77,black);b(-.3,y*.87,2.26,.83,.04,.08,blue);if(armour)b(-.4,y*1.12,.89,2.28,.3,.65,steel)}
b(-1.4,0,1.35,.51,1.47,.21,c);b(-1.39,0,1.56,.24,.95,.03,black);
 for(let side of [-1,1]){d(-1.57,side*.77,1.36,.113,.16,edge,8);b(.75,side*.62,1.36,.43,.12,.08,edge)}
 b(.48,0,1.64,.12,1.26,.78,black);b(-.37,0,2.57,1.96,1.95,.26,c,.19);d(-.69,0,2.82,.33,.62,black,12);d(-.69,0,3.41,.36,.14,c,12);d(-.69,0,3.56,.22,.01,black,12);d(1.05,0,1.35,.26,.19,edge,10)
})}
function workshop(){
let structure=build('fabrication',(b,d,h)=>{
for(let x=-1;x<125;x+=8){
 b(x,4.3,0,7.98,6.8,2.45,black,.18);b(x,4.4,2.45,7.66,6.64,.41,steel,.17);b(x,4.37,2.86,7.27,6.22,.25,rubber,.13);
 for(let j=0;j<11;j++)b(x-2.8+j*.55,4.13,3.12,.28,4.45,.05,black);
 b(x,7.75,.64,7.96,.84,1.12,steel);b(x,7.76,1.77,4.8,.3,.07,x%3===0?blue:edge)}
for(let x of [1,119])for(let y=6;y<=76;y+=6){b(x,y,0,2,5.92,1.6,black);b(x,y,1.6,1.67,5.57,.4,steel);b(x,y,2,1.2,5.2,.08,rubber);b(x,y,2.1,.33,2,.06,y%18===0?gold:black)}
for(let p of map.pools){
 let x=p.x,y=p.y+p.extentY*.93;
 b(x,y,0,3.65,1.46,1.07,black,.22);b(x,y,1.07,3.37,1.22,.3,steel)
 for(let a=-1;a<=1;a++)b(x+a*.83,y,1.38,.36,.98,.06,light)}
for(let [x,y,col] of [[89,7,orange],[96,7,teal],[103,7,edge],[110,7,orange],[108,58,orange],[112,63,blue],[9,62,'e79c38']]){
 d(x,y,0,3.4,.48,black,28);d(x,y,.48,2.92,3.3,col,28)
 for(let n=0;n<8;n++)d(x,y,.71+n*.39,2.96,.09,rubber)
 d(x,y,3.79,3.36,.37,black,32);d(x,y,4.16,3.15,.13,steel,32);d(x,y,4.3,2.89,.06,col,32);d(x,y,4.36,1.2,.22,rubber);d(x,y,4.58,.79,.02,black)
 for(let n=0;n<6;n++){let a=n*TAU/6;b(x+Math.cos(a)*1.99,y+Math.sin(a)*1.99,4.45,1.96,.36,.24,rubber,.08,a)}
}
for(let [x,y] of [[111,18],[106.4,18],[111,23],[8,41],[8,46]]){
 b(x,y,0,4.4,4.63,3.3,'8c653b',.18);b(x,y,3.3,4.31,4.55,.1,'d3a368');b(x,y,3.41,.86,4.56,.04,'e3be88');b(x+1.11,y+.95,3.47,1.32,.91,.03,white)
 for(let n=0;n<5;n++)b(x+.68+n*.19,y+.98,3.51,.08,.54,.02,black)
}
for(let [x,y] of [[33,10.65],[74,10.65]]){
 b(x,y,0,11.5,8,1,black,.32);b(x,y,1,10.9,7.3,.4,steel);b(x,y,1.41,9.4,6.2,.28,rubber);b(x,y,1.7,4.4,3,.5,orange)
 for(let a of [-5,5]){b(x+a,y,1.4,.88,1,7,steel);b(x+a,y+.48,1.4,.44,.2,7,black)}
 b(x,y,7.85,11.43,.95,1.15,black);b(x,y,9,11.43,.82,.18,edge);b(x,y+.5,8.02,8,.16,.22,light)
}
for(let [x,y] of [[9,30],[57,67]]){
 let a=x===9?0:Math.PI/2;
 for(let side of [-1,1]){let X=x-Math.sin(a)*3.56*side,Y=y+Math.cos(a)*3.56*side;b(X,Y,0,6.88,1.87,4.22,rubber,.25,a);b(X,Y,4.23,6.75,1.84,.46,orange,.19,a)}
 for(let side of [-1,1]){let X=x+Math.cos(a)*3.3-Math.sin(a)*2.96*side,Y=y+Math.sin(a)*3.3+Math.cos(a)*2.96*side;b(X,Y,.25,.33,.56,3.85,steel,.09,a);b(X,Y,2,.45,.42,1.5,x===9?teal:gold,.06,a)}
 b(x,y,4.23,6.3,8.7,1.09,black,.36,a);b(x,y,5.33,5.88,8.43,.3,steel,.18,a);b(x,y,5.65,5.55,7.99,.32,rubber,.15,a)
 for(let n=-3;n<=3;n++)b(x-Math.sin(a)*n,y+Math.cos(a)*n,5.99,4.65,.56,.1,n%2?gold:black,.06,a+.35)
 b(x+Math.cos(a)*3.19,y+Math.sin(a)*3.19,4.85,.26,5.8,.23,x===9?teal:gold,.1,a)
}
for(let [x,y] of [[14,39],[18,40.4],[102.3,64.4]]){
 d(x,y,.1,1.35,.6,steel,6);d(x,y,.7,1.22,.18,edge,6);d(x,y,.88,.73,.06,black,14);d(x+.05,y+.16,.95,.49,.06,rubber)
}
for(let x of [14,19,24,29,34,39,44,70,75,80,85,90,95,100]){b(x,71.5,0,4.95,1.35,.88,rubber);b(x,71.5,.88,4.7,1,.25,steel);b(x,71.5,1.14,3.36,.34,.01,black)}
});
return [33,74].map(x=>move(part('extruder',(b,d)=>{b(0,0,4,2.9,2.6,4.86,orange,.25);b(0,0,8.85,2.9,2.6,.27,black);d(0,0,9.14,1,.11,steel);d(0,0,9.26,.77,.09,black);b(0,1.32,5,2.1,.18,1.6,rubber);b(0,1.43,6,1.34,.1,.2,blue);d(0,0,3,.34,1,gold)}),x,10.65))
}
const heads=workshop()
