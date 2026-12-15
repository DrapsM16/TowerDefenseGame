import {prefs} from "./audio"
import {type art,ink,white,metal,gold} from './art'
import type {Game} from './sim'
import type {Enemy} from './combat'
export function foes(w:ReturnType<typeof art>){
 const {group,box,disk}=w
 const paints=['ff48a0','ff6341','ffa52a','42dfad','58b6ff','45415f','a6fff8','cf82fb','ff4835','ffb219']
 function make(e:Enemy){
 let k=e.k,c=paints[k],p=group(),b=group();b.parent=p
 disk('193041.35',.18,.25,.4,1.22,.04,p)
 if(k===1){for(let i=0;i<5;i++)disk(c,Math.cos(i*1.25)*.75,Math.sin(i*1.25)*.7,1,.64,.85,b,8)}
 else if(k===2){box(c,0,0,.9,2.9,1.6,.9,b);box(white,.4,0,1.6,1.25,1.5,.7,b);disk(ink,.6,0,2.1,.3,.5,b)}
 else {box(ink,0,0,.97,2.15,2.15,1.2,b);box(c,0,0,1.32,2.07,2.07,1.32,b)}
 if(k===4||k>=7){for(const s of [-1,1])disk(ink,1.25*s,0,1.5,.5,.7,b);box(metal,0,-1,1.55,2.4,.55,1,b)}
 if(k===7){b.position.y=2;for(const s of [-1,1])box(white,s*1.3,0,2.25,1.65,.22,.12,b)}
 if(k===9)for(const s of [-1,1])box(gold,-1.6,s*.76,1,2,.3,.3,b)
 if(k===4){box(white,0,-.67,2,.75,.24,.2,b);box(white,0,-.67,2,.24,.75,.2,b)}
 if(k>=8)p.scaling.setAll(2)
 for(let i of [-1,1]){disk(white,i*.5,.22,2.11,.41,.15,b,10);disk(ink,i*.43,.31,2.24,.24,.14,b,8)}
 let bar=box('87ef66',0,-1.32,2.45,2.4,.24,.12,b)
 let shell=box(gold,0,.95,1.85,2.1,.18,.25,b)
 return {p,b,bar,shell}
 }
 const list=new Map<number,ReturnType<typeof make>>()
 const rays:ReturnType<typeof box>[]=[]
 return (g:Game)=>{
 const ids=new Set(g.enemies.map(e=>e.id))
 for(const [id,u] of list)if(!ids.has(id)){u.p.dispose();list.delete(id)}
 for(const e of g.enemies){let u=list.get(e.id);if(!u){u=make(e);list.set(e.id,u)}
 u.p.position.set(e.x,0,-e.y);u.b.rotation.y=prefs.motion?0:Math.sin(g.tick*.16+e.id)*.1
 u.bar.scaling.x=e.hp/e.max;u.bar.setEnabled(e.hp<e.max||e.k>=8)
 u.bar.material=w.mat(e.warning?'ff3322':e.slow?'4efafa':'87ef66')
 u.b.scaling.y=e.k<4?.55+.15*Math.ceil(e.hp/e.max*3):1
 u.shell.setEnabled(!!e.armor||e.mark>0||e.warning>0)
 }
 let i=0
 for(const f of g.fx){const m=rays[i]??=box(white,0,0,0,1,1,1);i++;m.setEnabled(true);const dx=f.b.x-f.a.x,dy=f.b.y-f.a.y;m.position.set(f.a.x+dx/2,2,-f.a.y-dy/2);m.scaling.set(Math.hypot(dx,dy),.12,[.14,.23,.39][f.k]);m.rotation.y=Math.atan2(dy,dx);m.material=w.mat([gold,'13ffff','cefbff'][f.k])}
 for(const f of g.trails){const m=rays[i]??=box(white,0,0,0,1,1,1);i++;m.setEnabled(true);m.position.set(f.x,.36,-f.y);m.scaling.set(2,.05,2);m.material=w.mat('ff7022')}
 while(i<rays.length)rays[i++].setEnabled(false)
 }
}
