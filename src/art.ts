import "@babylonjs/core/Culling/ray"
import {MeshBuilder as B} from '@babylonjs/core/Meshes/meshBuilder'
import {Mesh} from '@babylonjs/core/Meshes/mesh'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial'
import {Color3} from '@babylonjs/core/Maths/math.color'
import {Vector3,Matrix} from '@babylonjs/core/Maths/math.vector'
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import type {Scene} from '@babylonjs/core/scene'
import {at,length} from './map'
export const ink='203249',metal='617699',white='f1f7ed',gold='ffb529',colors=['ff711c','15baff','83d731','b564fa']
export function art(scene:Scene){
const engine=scene.getEngine(),canvas=engine.getRenderingCanvas()!
const mats=new Map<string,StandardMaterial>()
function mat(c:string){let m=mats.get(c);if(!m){m=new StandardMaterial(c,scene);m.diffuseColor=Color3.FromHexString('#'+c.slice(0,6));m.specularColor=Color3.Black();m.alpha=c.length>6?Number(c.slice(6)):1;m.freeze();mats.set(c,m)}return m}
function group(x=0,y=0,h=0){const g=new TransformNode('part',scene);g.position.set(x,h,-y);return g}
function part(m:Mesh,c:string,x:number,y:number,z:number,parent?:TransformNode){m.material=mat(c);m.position.set(x,z,-y);if(parent)m.parent=parent;m.isPickable=false;return m}
function box(c:string,x:number,y:number,z:number,w:number,d:number,h:number,p?:TransformNode){return part(B.CreateBox('',{width:w,height:h,depth:d},scene),c,x,y,z,p)}
function disk(c:string,x:number,y:number,z:number,r:number,h:number,p?:TransformNode,t=24){return part(B.CreateCylinder('',{height:h,diameter:r*2,tessellation:t},scene),c,x,y,z,p)}
const cam=new FreeCamera('overhead',Vector3.Zero(),scene)
cam.mode=1;cam.minZ=.1;cam.maxZ=500
new HemisphericLight('sun',new Vector3(-.5,1,-.35),scene).intensity=1.08
let yaw=0,pitch=.35,zoom=1,cx=60,cy=37,inspect=false,saved=[zoom,cx,cy],drag=false
function resize(){
const aspect=engine.getRenderWidth()/engine.getRenderHeight(),w=Math.max(62,37*aspect)/zoom
cam.orthoLeft=-w;cam.orthoRight=w;cam.orthoTop=w/aspect;cam.orthoBottom=-w/aspect
cam.position.set(cx+120*Math.sin(pitch)*Math.sin(yaw),120*Math.cos(pitch),-cy-120*Math.sin(pitch)*Math.cos(yaw));cam.setTarget(new Vector3(cx,0,-cy))}
function inspection(on:boolean){if(on===inspect)return;inspect=on;if(on)saved=[zoom,cx,cy];else{[zoom,cx,cy]=saved;yaw=0;pitch=.35}resize()}
canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(inspect?10:3,Math.max(1,zoom*Math.exp(-e.deltaY*.001)));resize()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{if(e.button||inspect){drag=true;canvas.setPointerCapture(e.pointerId)}}
canvas.onpointerup=canvas.onpointercancel=()=>drag=false
canvas.addEventListener('pointermove',e=>{if(!drag)return;if(inspect&&!e.button&&e.buttons===1){yaw+=e.movementX*.008;pitch=Math.min(1.35,Math.max(.05,pitch+e.movementY*.006))}else{const k=2*(cam.orthoRight??60)/canvas.clientWidth;cx=Math.max(0,Math.min(120,cx-e.movementX*k));cy=Math.max(0,Math.min(74,cy-e.movementY*k))}resize()})
function point(e:MouseEvent){const ray=scene.createPickingRay(e.offsetX,e.offsetY,Matrix.Identity(),cam);const p=ray.origin.add(ray.direction.scale(-ray.origin.y/ray.direction.y));return {x:p.x,y:-p.z}}
scene.clearColor.set(.09,.16,.22,1)
box(ink,60,37,-1,126,77,1)
for(let i=0;i<12;i++)for(let j=0;j<8;j++)box(['73b8b2','78bbb4','76b9b3'][(i*5+j*j)%3],5+i*10,4.625+j*9.25,-.3,9.97,9.22,.6)
for(const x of [1,119]){box(metal,x,37,1,1.7,74,2);for(let i=0;i<12;i++)box(gold,x,3+i*6,2.1,1.5,3,.25)}
for(const y of [1,73])box(ink,60,y,.5,120,1.8,1)
for(const y of [3,5]){box(y===3?gold:metal,59,y,1,116,1.3,1.5);for(let i=0;i<10;i++)box(ink,6+i*12,y,1,1,1.6,1.9)}
for(let i=0;i<3;i++){const x=15+8*i;box(ink,x,7,2,7,6,4);box(metal,x,6.5,4,6.6,4,1);box('36f8e4',x,8,4.6,3,.3,.2);box(colors[i],x,9,1,3,3,2)}
for(let i=0;i<7;i++){const x=86+4*i;for(const h of [.3,3.1])disk(ink,x,7,h,2,.4);disk(colors[i%4],x,7,1.6,1.7,2.6);disk(metal,x,7,3.4,.7,.4)}
for(const [x,y] of [[8,63],[15,65],[10,57],[76,7],[71,6]]){box('bd713c',x,y,2,5,5,4);box('ecad64',x,y,4,5,5,.2);box('ffe0a5',x,y,4.2,1,5,.25);box(white,x+1.4,y-1,4.2,1.2,1,.2)}
for(const [x,y] of [[8,17],[111,65]]){box(ink,x,y,2,7,8,4);box(metal,x,y-1,4.5,7.3,6,1.5);box('42fcdb',x,y,5.4,4,.5,.2);for(const s of [-1,1])box(gold,x+3*s,y,3,.7,8,5)}
function angle(d:number){const a=at(d-.5),b=at(d+.5);return Math.atan2(b.y-a.y,b.x-a.x)}
for(let i=0;i<length;i+=.75){const a=at(i);box(ink,a.x,a.y,.11,1.2,3.75,.2).rotation.y=angle(i);box('435774',a.x,a.y,.23,1.1,3,.12).rotation.y=angle(i)}
for(let i=0;i<length;i+=3){const a=at(i);box('374862',a.x,a.y,.31,.12,3,.04).rotation.y=angle(i)}
function merge(meshes:Mesh[]){for(const m of mats.values()){const list=meshes.filter(q=>q.material===m);if(list.length>1)Mesh.MergeMeshes(list,true,true)}}
merge(scene.meshes.slice() as Mesh[])
const arrows=Array.from({length:Math.floor(length/10)},()=>{let g=group();for(let s of [-1,1])box('ffe5a2',0,s*.4,.37,1.15,.32,.1,g).rotation.y=-s*.74;return g})
function move(t:number){arrows.forEach((g,i)=>{const d=(i*length/arrows.length+t*3)%length,a=at(d);g.position.set(a.x,0,-a.y);g.rotation.y=angle(d)})}
resize()
return {cam,box,disk,group,move,inspection,point,resize,mat,part}
}
