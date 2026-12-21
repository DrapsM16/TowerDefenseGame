function addOns(k,t){
 const path=t.indexOf(Math.max(...t)),lvl=t[path],fusion=lvl===6
 if(!lvl)return null
 return part('kit'+k+'_'+t.join('_'),(b,d,h)=>{
 const col=designs[k][0],tone=[gold,'76d5ff','75fdd3'][path],z=k===23?2.4:1.7
 for(let j=0;j<3;j++)if(t[j]){
  for(let side of [-1,1]){
   const y=side*(k===23?3.21:2.64),n=t[j]
   if(j===0){
    b(.34,y,z,1.26+n*.37,.69,.72,steel,.14);b(.34,y,z+.72,1.12+n*.35,.58,.22,gold,.11)
    if(n>=3){h(-1,y,z+1.45,n*.82,.36,black);h(n*.82-1.24,y,z+1.45,.44,.41,orange);h(n*.82-.78,y,z+1.45,.04,.26,edge)}
    if(n>=5){b(-1.3,y,z+1.32,1.26,.91,1.11,col,.14);d(-1.29,y,z+2.45,.39,.15,black,8)}
   }else if(j===1){
    for(let m=0;m<Math.min(n,5);m++){let x=-1.57+m*.68;d(x,y,z+.23,.34,1.07,steel,10);d(x,y,z+1.3,.34,.22,blue,10);d(x,y,z+1.53,.25,.06,light,10)}
    if(n>=3){b(-2.23,y,z+.45,.82,1.18,1.67,rubber);h(-3.1,y,z+1.28,.81,.47,blue)}
    if(n>=5)for(let l of [-1,1])h(-2,y+l*.34,z+2.25,3.81,.26,edge)
   }else{
    let x=-2.1,Y=side*1.92;
    d(x,Y,z+.28,.46,n*.69+.71,rubber,10);d(x,Y,z+1+n*.69,.46,.2,teal);
    if(n>=3){d(x,Y,z+1.2+n*.69,.21,1.29,edge);d(x,Y,z+2.49+n*.69,.31,.27,light)}
    if(n>=5){b(x,Y,z+2.31+n*.69,1.56,.34,.26,teal,.07);d(x,Y,z+1.78+n*.69,.65,.16,black)}
   }
  }
 }
 if(lvl>=4)for(let i=0;i<8;i++){
  let a=i*TAU/8;b(Math.cos(a)*3.08,Math.sin(a)*3.08,z-.64,.63,1.12,.39,lvl===4?steel:tone,.09,a)}
 if(fusion){
  for(let side of [-1,1]){
   let y=side*3.52;
   b(-.55,y,1.65,5.62,1.75,1.45,rubber,.34);b(-.81,y,3.11,4.9,1.54,.46,white,.27)
   if(k===20){
    for(let x of [-1.61,1.36]){d(x,y,3.61,1.34,.29,col);d(x,y,3.91,1.01,.24,black);d(x,y,4.16,.42,.31,edge,6);
     for(let i=0;i<9;i++){let a=i*TAU/9;b(x+1.26*Math.cos(a),y+1.26*Math.sin(a),3.91,.65,.42,.26,edge,.03,a+.48)}}
   }else{
    for(let m=0;m<(k===0?3:2);m++){
     let v=y+(m-(k===0?1:.5))*.69;
     h(-1.81,v,4.03,7.13,.31,steel);h(1.3,v,4.03,2.72,.33,col);h(4.09,v,4.03,1.23,.34,black);h(5.3,v,4.03,.11,.26,k===0?gold:light)}
    if(k===1)for(let i=0;i<6;i++)b(-1.8+i*.67,y,4.43,.33,1.5,.81,blue,.1)
   }
   d(-2.59,y,3.45,.74,1.46,black);d(-2.59,y,4.94,.68,.31,col);d(-2.59,y,5.26,.4,.17,light)
  }
  b(-3.08,0,3.06,1.15,6.75,1.32,steel);b(-3.08,0,4.39,.63,5.7,.16,col)
 }
 })
}
function movingPart(k){
 if(![23,22,30,20,3,5,25,17].includes(k))return null
 return part('motion'+k,(b,d,h)=>{
  if(k===23){for(let j=0;j<4;j++){let a=j*TAU/4;b(Math.cos(a)*2.85,Math.sin(a)*2.85,5.72,5.52,.4,.15,black,.09,a);b(Math.cos(a)*5.37,Math.sin(a)*5.37,5.9,.43,.4,.06,gold,.05,a)}d(0,0,5.9,.52,.27,edge)}
  if(k===30)for(let j=0;j<3;j++){let a=j*TAU/3;d(Math.cos(a)*1.29,Math.sin(a)*1.29,7.15,.2,.26,light,8)}
  if(k===22||k===25)for(let j=0;j<6;j++){let a=j*TAU/6;b(Math.cos(a)*.86,Math.sin(a)*.86,k===22?4.24:7.38,1.3,.22,.09,designs[k][0],.04,a)}
  if(k===5)b(1.63,0,5.32,1.7,.12,.13,light)
  if(k===20)for(let j=0;j<6;j++){let a=j*TAU/6;b(Math.cos(a)*.78,Math.sin(a)*.78,3.82,.53,.2,.08,light,.05,a)}
  if(k===3)b(0,0,6.87,2.74,.17,.06,light)
  if(k===17)d(0,0,3.42,.17,.18,gold)
 })
}
function removeModel(r){for(let m of [r?.base,r?.top,r?.gear,r?.motion])m?.dispose()}
function assembly(k,t){return {base:chassis(k),top:machine(k,t),gear:addOns(k,t),motion:movingPart(k)}}
function positionUnit(r,k,x,y,angle,heading,dx=0,dy=0,height=0){
 move(r.base,x,y,0,heading)
 const X=x+dx,Y=y+dy,c=Math.cos(angle),s=Math.sin(angle)
 move(r.top,X,Y,height,angle);if(r.gear)move(r.gear,X,Y,height,angle)
 if(r.motion){
 let u=k===23?-.42:k===17?.45:0,v=k===20?1.55:k===17?.65:0;
 move(r.motion,X+c*u-s*v,Y+s*u+c*v,height,angle+([3,5,17].includes(k)?0:clock*(k===23?13:3.5)))
 if(k===3)r.motion.position.z+=Math.sin(clock*3)*.44
 if(k===17)r.motion.position.x+=Math.sin(clock*3)*.42
 }
}
function teardownTray(){for(let t of samples)removeModel(t);samples.length=0}
let catalog=false,subject=0,chosenTier=0,branch=0,page=0,previousPlay=false
const samples=[]
function showCatalog(k=0,n=0,j=0){
 if(!catalog){previousPlay=running;running=false;catalog=true}
 subject=k;chosenTier=n;branch=j;teardownTray()
 for(let r of models.values())for(let m of [r.base,r.top,r.gear,r.motion])m?.setEnabled(false)
 let levels=[0,0,0];levels[j]=n
 samples.push(assembly(k,levels))
}
function dismiss(){
 teardownTray();buttons.length=0;camera(focus.x,focus.y,zoom);catalog=false;running=previousPlay
 for(let r of models.values())for(let m of [r.base,r.top,r.gear,r.motion])m?.setEnabled(true)
}

