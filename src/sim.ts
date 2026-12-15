import {fits,type Point} from "./map"; import {tower,type Tower,cost} from "./towers"
export class Game {
 lives=200;cash=750;wave=0;running=false;auto=false;id=0;towers:Tower[]=[]
 reason(p:Point,k:number){return !fits(p,this.towers)?'Clear the belt, machines and edges':this.cash<cost[k]?'Need more filament':''}
 place(p:Point,k:number){if(!cost[k]||this.reason(p,k))return;let t=tower(p,k,++this.id);this.cash-=cost[k];this.towers.push(t);return t}
 sell(t:Tower){if(this.towers.includes(t)){this.cash+=Math.floor(t.spent*.7);this.towers=this.towers.filter(q=>q!==t)}}
 play(){this.running=true;this.paused=false}
 tick=0; seed=42; paused=true; speed=1
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 step(){this.tick++}
 hash(){let h=0;for(const c of JSON.stringify(this)) h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
}
export class Clock {
 remainder=0
 advance(g:Game,ms:number){if(g.paused)return; this.remainder+=ms*30*g.speed;while(this.remainder>=999.999999&&!g.paused){this.remainder-=1000;g.step()}if(g.paused)this.remainder=0}
}
