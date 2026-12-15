import {foes} from "./foes"
import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {art,colors} from './art'
import {Game,Clock} from './sim'
import {models} from './models'
import {names,cost,modes,tower,type Tower} from './towers'
import {dist,type Point} from './map'
import './style.css'
const el=(id:string)=>document.getElementById(id)!
const canvas=document.querySelector('canvas')!,engine=new Engine(canvas,true),scene=new Scene(engine),world=art(scene)
const renderFoes=foes(world)
let g=new Game(),clock=new Clock(),draw=models(world),choice=-1,pick:Tower|undefined,mouse:Point|undefined,inspect=false,prior=true
function restart(){g=new Game();clock=new Clock();location.reload()}
const btn=(id:string,title:string,txt:string)=>'<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+txt+'</button>'
function icon(i:number){return '<svg viewBox="0 0 96 70" stroke="#172844" stroke-width="4" stroke-linejoin="round"><ellipse cx="48" cy="55" rx="33" ry="10" fill="#627897"/><ellipse cx="48" cy="50" rx="32" ry="10" fill="#fff"/><g fill="#'+colors[i]+'">'+[
'<path d="M32 50V23H55V50Z"/><rect x="17" y="9" rx="8" width="44" height="28"/><circle cx="33" cy="23" r="7" fill="#fff"/><path fill="#ccc" d="M61 14L87 22V32L61 32Z"/>',
'<path d="M34 48L30 20H55L60 48Z"/><rect x="14" y="8" width="58" height="28" rx="12" fill="white"/><circle cx="69" cy="22" r="16"/><path stroke="white" d="M68 22H94"/>',
'<rect x="27" y="12" width="40" height="42" rx="9"/><rect x="37" y="4" width="20" height="10" fill="white"/><path stroke="white" stroke-width="6" d="M47 24V44M37 34H57"/>',
'<rect x="30" y="30" width="36" height="21"/><rect x="21" y="9" width="50" height="27"/><ellipse cx="68" cy="22" rx="12" ry="17" fill="white"/><ellipse cx="68" cy="22" rx="5" ry="7" fill="#34486a"/><path d="M32 11V35M42 11V35"/>'][i]+'</g></svg>'}
el('hud').innerHTML='<header><div class="pill"><span style="color:#ff546e">♥</span> <b id="hp"></b></div><div class="pill">🧵 <b id="grams"></b> g</div><div class="grow"></div><div class="pill" id="wave"></div>'+btn('eye','Inspect • I','◉')+btn('settings','Settings','⚙')+'</header><aside>'+names.map((n,k)=>'<button class="shop" id="buy'+k+'" style="--paint:#'+colors[k]+'" title="'+n+'">'+icon(k)+'<span>'+n+'</span><b>'+cost[k]+' g</b></button>').join('')+'<div class="grow"></div>'+btn('auto','Auto-start waves','Auto')+'<div class="row">'+btn('pause','Pause','Ⅱ')+btn('play','Start or resume','▶')+btn('speed','Fast forward','1×')+'</div></aside><article id="panel" hidden></article><footer><span id="note"></span></footer>'
const panel=el('panel')
function close(){choice=-1;pick=undefined;panel.hidden=true;mouse=undefined;document.querySelectorAll('.shop').forEach(b=>b.classList.remove('on'))}
function select(t:Tower){close();pick=t;panel.hidden=false
panel.innerHTML='<div class="row"><h2 class="grow">'+names[t.k]+'</h2>'+btn('x','Close','×')+'</div><small id="stats"></small><select id="target">'+modes.map((s,i)=>'<option '+(t.mode===i?'selected':'')+'>'+s+'</option>').join('')+'</select><div id="paths"></div>'+btn('sell','Sell tower','Sell • '+Math.floor(t.spent*.7)+' g')
el('target').onchange=e=>t.mode=(e.target as HTMLSelectElement).selectedIndex
el('sell').onclick=()=>{if(t.left)g.cancel(t);else g.sell(t);close()};el('x').onclick=close}
function resize(){engine.resize();world.resize()}
window.onresize=resize
function toggle(){inspect=!inspect;if(inspect){prior=g.paused;g.paused=true;close()}else g.paused=prior
document.body.classList.toggle('inspect',inspect);el('hud').hidden=inspect;world.inspection(inspect);resize()}
el('eye').onclick=toggle
el('settings').onclick=()=>{close();panel.hidden=false;panel.innerHTML='Right drag to pan • Wheel to zoom • I to inspect and return'+btn('reset','Restart','Restart run')+btn('x','Close','Close');el('reset').onclick=restart;el('x').onclick=close}
el('play').onclick=()=>g.play();el('pause').onclick=()=>g.paused=true;el('speed').onclick=()=>g.speed=g.speed%3+1;el('auto').onclick=()=>g.auto=!g.auto
names.forEach((_,i)=>{const b=el('buy'+i);b.onclick=()=>{let last=choice;close();if(last!==i){choice=i;b.classList.add('on')}}})
function pointer(e:MouseEvent){const a=world.point(e);if(e.shiftKey){a.x=Math.round(a.x/5)*5;a.y=Math.round(a.y/5)*5}return a}
canvas.onpointermove=e=>mouse=pointer(e)
canvas.onpointerleave=()=>mouse=undefined
canvas.onclick=e=>{if(inspect||g.status)return;const p=pointer(e)
if(choice>=0){if(g.place(p,choice))close();return}
let t=g.towers.find(t=>dist(t,p)<2.7);if(t)select(t);else close()}
window.onkeydown=e=>{if(e.key==='Escape')inspect?toggle():close();if(e.key==='i')toggle();if(!inspect&&e.key===' '&&e.target===document.body){e.preventDefault();if(g.paused)g.play();else g.paused=true}}
function label(id:string,v:string|number){if(el(id).textContent!==String(v))el(id).textContent=String(v)}
function hud(){
if(g.status&&!el("again")){close();panel.hidden=false;panel.innerHTML="<h2>"+g.status+"</h2>Wave "+g.wave+" • "+g.towers.reduce((n,t)=>n+t.kills,0)+" recycled"+btn("again","Play again","Play again");el("again").onclick=restart}
label('hp',g.lives);label('grams',g.cash);label('wave','▰ '+g.wave+' / 40');label('speed',g.speed+'×');el('auto').classList.toggle('on',g.auto)
label('note',choice>=0?(mouse&&g.reason(mouse,choice)||'Click to print • Shift snaps • Esc cancels'):g.paused?(g.running?"Paused":"Next   "+g.preview()):g.enemies.some(e=>e.warning)?"⚠ Boss releasing reinforcements":"")
if(pick)label('sell',pick.left?'Cancel print +'+pick.price+' g':'Sell • '+Math.floor(pick.spent*.7)+' g');if(pick)label('stats',Math.round(pick.damage)+' DMG • '+pick.kills+' recycled • '+Math.floor(pick.xp)+' XP')
}
Object.assign(window,{state:()=>g})
engine.runRenderLoop(()=>{clock.advance(g,Math.min(engine.getDeltaTime(),250));world.move(g.tick/30);draw(g.towers,choice>=0&&mouse?tower(mouse,choice,-1):pick,!mouse||!g.reason(mouse,choice),choice>=0);renderFoes(g);hud();scene.render()})
