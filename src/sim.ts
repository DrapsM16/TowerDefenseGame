export class Game {
 tick=0; seed=42; paused=true; speed=1
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 step(){this.tick++}
 hash(){let h=0;for(const c of JSON.stringify(this)) h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
}
export class Clock {
 remainder=0
 advance(g:Game,ms:number){if(g.paused)return; this.remainder+=ms*30*g.speed;while(this.remainder>=999.999999&&!g.paused){this.remainder-=1000;g.step()}if(g.paused)this.remainder=0}
}
