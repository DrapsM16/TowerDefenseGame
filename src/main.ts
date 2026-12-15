import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Game,Clock} from './sim'
const canvas=document.querySelector('canvas')!
const engine=new Engine(canvas,true)
const scene=new Scene(engine)
new FreeCamera('cam',new Vector3(0,0,-10),scene)
let g=new Game(),clock=new Clock()
function restart(){g=new Game();clock=new Clock()}
document.querySelector('#hud')!.innerHTML='<button>Play</button><button>Restart</button>'
document.querySelectorAll('button')[0].onclick=()=>g.paused=!g.paused
document.querySelectorAll('button')[1].onclick=restart
window.onresize=()=>engine.resize()
Object.assign(window,{state:()=>g})
engine.runRenderLoop(()=>{clock.advance(g,Math.min(engine.getDeltaTime(),250));scene.render()})
