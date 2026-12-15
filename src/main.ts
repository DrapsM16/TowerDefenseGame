import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {art} from "./art"
import {Game,Clock} from './sim'
const canvas=document.querySelector('canvas')!
const engine=new Engine(canvas,true)
const scene=new Scene(engine)
const world=art(scene)
let g=new Game(),clock=new Clock()
function restart(){g=new Game();clock=new Clock()}
document.querySelector('#hud')!.innerHTML='<button>Play</button><button>Restart</button>'
document.querySelectorAll('button')[0].onclick=()=>g.paused=!g.paused
document.querySelectorAll('button')[1].onclick=restart
window.onresize=()=>{engine.resize();world.resize()}
Object.assign(window,{state:()=>g})
engine.runRenderLoop(()=>{clock.advance(g,Math.min(engine.getDeltaTime(),250));world.move(g.tick/30);scene.render()})
