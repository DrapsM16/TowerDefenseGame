// Local geometry coordinates point down the barrel (+X); Z is height.
const designs={
0:['ff8724','Impact','Rapid feed','Optics'],1:['39ccff','Heat','Beam split','Scorch'],3:['25dbad','Output','Investment','Dispatch'],
5:['70edcf','Signal strip','Network','Analysis'],10:['ffbd38','Heavy lift','Multi-grip','Recall'],
17:['ff9041','Payload','Swarm','Penetration'],18:['45d7eb','Foam','Sonar','Corrosion'],
19:['ff6335','Pressure','Flow','Coating'],20:['b890ff','Torque','Volley','Orbit'],
21:['95da67','Tool kits','Delivery','Salvage'],22:['4ac1ff','Turbine','Lift','Pressure'],
23:['ffb02f','Assault','Transport','Drones'],25:['ef8451','Compression','Feed','Burst'],
26:['ed6cf5','Crash','Slow','Override'],27:['ff8036','Salvo','Ignition','Naval drones'],
30:['7bafff','Voltage','Branches','Pulse'],31:['c4e94b','Calibre','Barrage','Adhesive']
}
const apexNames={0:'Apex Driver',1:'Helios Array',20:'Orbital Mill'}
const bodies=[0,1,3,5,10,17,18,19,20,21,22,23,25,26,27,30,31]
function chassis(k){
 if([0,1,3].includes(k))return mount(k)
 const col=designs[k][0]
 return part('deck'+k,(b,d)=>{
 if(k===23){
  b(0,0,0,8.6,8.6,.38,black,1.4);b(0,0,.38,8.3,8.3,.12,steel,1.3);d(0,0,.5,3.83,.05,gold,32);d(0,0,.55,3.6,.09,rubber,32);
  for(let x of [-1.12,1.12])b(x,0,.65,.62,4,.05,white);b(0,0,.65,2.7,.57,.05,white);
  for(let x of [-3,3])for(let y of [-3,3])d(x,y,.58,.27,.17,light);return}
 if(k===18||k===27){
 for(let y of [-1.99,1.99]){
 b(0,y,0,6.1,1.21,1.05,black,.58);b(0,y,1.04,5.81,1.1,.26,col,.48)
 for(let x of [-1.72,1.72])b(x,y,1.28,.43,1.25,.16,edge)
 }b(0,0,.4,4.65,4.17,1.31,steel,.85);d(0,0,1.71,2.05,.29,rubber);return}
 const square=[17,21,22,25].includes(k)
 for(let [z,r,h,c] of [[.03,3,.51,black],[.54,2.96,.26,steel],[.8,2.74,.29,col],[1.09,2.8,.51,rubber],[1.6,2.52,.21,edge],[1.81,2.36,.19,black]]){
 if(square)b(0,0,z,2*r,2*r,h,c,.56);else d(0,0,z,r,h,c,12)}
 for(let j=0;j<4;j++){let a=j*TAU/4+.785,x=Math.cos(a)*(square?3.44:2.87),y=Math.sin(a)*(square?3.44:2.87)
 b(x,y,.08,1.18,1.29,.98,black,.16,a);b(x,y,1.06,1.18,1.09,.36,steel,.16,a);d(x,y,1.43,.27,.1,black,6);d(x,y,1.54,.15,.06,col,6)}
 })
}
function machine(k,t){
 const c=designs[k][0],tier=Math.max(...t),path=t.indexOf(tier)
 if(k===0||k===1||k===3)return turret(k,t)
 return part('unit'+k,(b,d,h)=>{
 const ring=(x,y,z,r,A=c)=>{d(x,y,z,r,.28,black);d(x,y,z+.28,r*.97,.15,A);d(x,y,z+.43,r*.7,.07,rubber)}
 const vent=(x,y,z,n)=>{for(let j=0;j<n;j++)b(x+(j-(n-1)/2)*.38,y,z,.21,.76,.09,black,.03)}
 const piston=(x,y,z,l,r)=>{h(x,y,z,l,r,steel);h(x,y,z,l*.45,r*1.12,black);h(x+l*.37,y,z,.32,r*1.17,c);h(x+l-.16,y,z,.18,r*1.11,edge)}
 const tank=(x,y,z,r,h)=>{d(x,y,z,r,h,steel);d(x,y,z+.28,r*1.05,h-.6,c);ring(x,y,z+h-.16,r,edge)}
 const wheel=(x,y,z,r)=>{ring(x,y,z,r);for(let j=0;j<10;j++){let a=j*TAU/10;b(x+Math.cos(a)*r,y+Math.sin(a)*r,z+.26,.64,.51,.23,edge,.06,a+.29)}d(x,y,z+.48,r*.32,.22,c,8);d(x,y,z+.7,.19,.08,white,6)}
 const sides=fn=>[-1,1].forEach(fn)
 if(k===5){
 d(0,0,2,1.42,1.4,rubber);d(0,0,3.4,1.41,.22,c);d(0,0,3.62,.85,1.04,steel);
 for(let i=-4;i<=4;i++){
 let y=i*.62,x=-.072*y*y;
 b(x,y,4.17,1.12,.59,1.83,white,.1,.14*y);b(x+.52,y,4.56,.16,.54,1.03,black);b(x+.63,y,5.04,.09,.46,.29,c)}
 h(.52,0,5.11,2.01,.16,edge);h(2.26,0,5.11,.64,.47,black);h(2.85,0,5.11,.13,.37,c)
 }else if(k===10){
 d(0,0,2,2.31,1.09,steel,12);b(-1.1,0,3,2.33,3.38,1.75,c,.22);vent(-1.1,0,4.77,4)
 sides(s=>{piston(-.72,s*.69,3.91,3.33,.35);b(3.46,s*1.4,3.49,2.91,.66,.91,c,.12,.42*s);b(5.23,s*1.35,3.56,1.88,.48,.77,edge,.14,-s*.74);b(5.82,s*.74,3.5,.62,.42,.96,black,.11,-s*.74);d(2.43,s*.94,4.4,.35,.24,black,8)})
 }else if(k===17||k===25){
 b(0,0,2,4.99,4.3,.49,steel,.26);b(0,0,2.5,4.4,3.8,.09,rubber)
 for(let x of [-2,2])for(let y of [-1.76,1.76]){d(x,y,2.5,.29,3.55,edge,10);d(x,y,2.57,.43,.49,black,10)}
 if(k===17){b(0,0,2.59,2.15,1.71,.8,c,.15);sides(s=>b(0,s*1.8,5.88,4.94,.65,.6,black));b(.45,0,6,.53,4,.34,steel);b(.45,0,4.31,1.7,1.47,2.3,c,.22);ring(.45,0,6.62,.66,edge);d(.45,0,3.6,.25,.85,gold)}
 else{b(0,0,5.71,5.05,4.51,.83,c,.34);b(0,0,3.83,4.1,3.54,.54,steel);d(0,0,4.33,.94,1.76,black);wheel(0,0,6.6,1.5);for(let i=-1;i<=1;i++)b(i*.84,0,2.65,.52,3.49,.7,gold)}
 }else if(k===18){
 b(0,0,1.19,7,3.43,1.83,'1d607e',1.44);b(.44,0,3,5.41,2.95,.69,white,1.27);b(-.4,0,3.65,2.32,1.63,1.03,black,.49);d(-.44,0,4.65,.25,1.21,edge);h(-.59,0,5.83,.94,.24,c)
 sides(s=>piston(.57,s*1.72,2.54,2.78,.43))
 }else if(k===19){
 d(0,0,2,2.33,1.34,black);h(-1.75,0,3.67,4.72,1.35,rubber);
 for(let i=0;i<7;i++)h(-1+i*.52,0,3.67,.31,1.48,i%2?gold:c)
 h(2.74,0,3.67,.86,1.04,steel);h(3.58,0,3.67,.92,.72,gold);h(4.5,0,3.67,.09,.46,orange);sides(s=>tank(-1.21,1.86*s,2.35,.67,2.34))
 }else if(k===20){
 b(0,0,2,4,3,1,steel,.24);sides(s=>{wheel(0,s*1.55,3,1.3);b(2.92,s*.68,2.7,3.34,.4,.61,c,.1);b(4.48,s*.68,3.33,.32,.36,.08,light)});b(-1.9,0,3,1.28,3,1.09,rubber);vent(-1.9,0,4.1,3)
 }else if(k===21){
 b(0,0,2,5.6,3.99,.66,black);for(let i=-4;i<=4;i++)h(-2.67,i*.42,2.79,5.34,.18,steel,8);
 sides(s=>{b(s*2.6,0,2.7,.46,4.74,2.28,c);b(s*2.6,0,5,.41,3.98,.07,black)});b(0,-.76,4.67,5.4,.65,.49,white);b(0,-.76,4.58,4.29,.21,.11,light)
 for(let i=0;i<2;i++){b(i*2-1,.55,3,1.5,1.77,1.42,'d4975d');b(i*2-1,.55,4.43,.34,1.73,.04,white)}
 }else if(k===22){
 d(0,0,2,2.78,.91,steel);ring(0,0,2.91,2.78);for(let i=0;i<9;i++){let a=i*TAU/9;b(1.27*Math.cos(a),1.27*Math.sin(a),3.5,1.64,.6,.34,edge,.23,a+.53)}d(0,0,3.87,.67,.25,black);d(0,0,4.13,.39,.09,c)
 }else if(k===23){
 b(0,0,2.25,5.97,2.72,1.99,'62706a',1.08);b(1.68,0,3.22,2.88,2.62,1.09,black,.84);b(2.13,0,4.32,1.73,2.14,.14,'6095a2',.57)
 b(-4.3,0,3.2,5.69,.78,.79,steel);b(-6.37,0,3.83,1,2.95,.36,c);
 sides(s=>{b(-.61,s*2,2.98,1.5,2.9,.4,steel);piston(-1.64,s*2.66,3.25,2.27,.46);h(-1.94,s*1.22,1.56,3.86,.11,black)})
 d(-.42,0,4.11,.38,1.32,steel);d(-.42,0,5.45,.47,.2,c)
 }else if(k===26){
 d(0,0,2,2.42,1,black,8);b(0,0,3,3.9,3.9,1.27,c,.57);b(0,0,4.29,3.47,3.47,.21,black,.46)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if((i+j)%3!==0)b(i*.56,j*.56,4.52,.46,.46,.08,(i+j)%2?c:light);
 sides(s=>{b(s*2.12,0,2.9,.37,3.66,2.23,steel);for(let j=-1;j<=1;j++)b(s*2.19,j,5.13,.49,.57,.23,c)})
 }else if(k===27){
 d(0,0,2,2.49,1.17,steel,10);for(let i=-1;i<=1;i++){h(-.7,i*1.33,3.78,4.6,.56,rubber);h(2.9,i*1.33,3.78,.72,.69,c);h(3.61,i*1.33,3.78,.12,.51,gold)}
 tank(-1.44,0,2.32,1.32,2.3);d(-1.44,0,5,1.02,.29,gold)
 }else if(k===30){
 sides(s=>tank(0,s*1.9,2,.72,1.88));d(0,0,2,1.46,1.19,black)
 for(let i=0;i<7;i++){d(0,0,3.2+i*.46,1.17-i*.07,.21,'ae6f39');d(0,0,3.41+i*.46,.59,.26,c)}
 d(0,0,6.41,1.53,.5,edge);d(0,0,6.92,1.27,.22,c);d(0,0,7.15,.53,.12,light)
 }else if(k===31){
 sides(s=>tank(-1.5,s*1.59,2,.6,1.77));for(let i=0;i<8;i++)d(i*.23,0,2+i*.5,1.48,.58,i===3||i===6?c:steel)
 ring(1.74,0,6.03,1.71,edge);d(1.74,0,6.54,1,.04,black);d(1.74,0,6.59,.71,.04,c)
 }
 })
}
