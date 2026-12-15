import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,Clock} from '../src/sim'
test('fixed clock and RNG',()=>{let h=new Set();for(let fps of [30,60,120]){let g=new Game(),c=new Clock();g.paused=false;g.random();for(let i=0;i<fps*2;i++)c.advance(g,1000/fps);g.paused=true;c.advance(g,100);assert.equal(g.tick,60);h.add(g.hash())}assert.equal(h.size,1)})
import {fits} from '../src/map'
test('room for 50',()=>{let a=[];for(let x=5;x<116;x+=6)for(let y=12;y<68;y+=6)if(fits({x,y},a))a.push({x,y});assert.ok(a.length>=50)})
