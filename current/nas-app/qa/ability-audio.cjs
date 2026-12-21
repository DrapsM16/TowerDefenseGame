const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'app/index.html','utf8')
const start=src.includes('const castMix=')?'const castMix=':'function dlSound('
const code=src.slice(src.indexOf(start),src.indexOf('// Snapshot the cast footprint'))
let num=0
const param={setValueAtTime(){},exponentialRampToValueAtTime(v){assert(v>0)}}
const ctx={state:'running',currentTime:0,createGain:()=>({gain:param,connect(){}}),
 createOscillator:()=>({frequency:param,start(){num++},stop(){},connect:x=>x})}
const settings={master:0,shots:45},doc={hidden:false}
const play=new Function('ci','Et','document',code+';return dlSound')(ctx,settings,doc)
const cue=['hammer','+','ff9956',-440,180,85]
play(cue);console.log('Muted notes',num);assert.equal(num,0)
settings.master=80;settings.shots=0;play(cue);assert.equal(num,0)
settings.shots=45;doc.hidden=true;play(cue);assert.equal(num,0)
doc.hidden=false;ctx.state='suspended';play(cue);assert.equal(num,0)
ctx.state='running';for(let i=0;i<20;i++)play(cue)
assert.equal(num,6)
for(let i=0;i<5;i++)play(cue,true)
assert.equal(num,12)
ctx.currentTime=1;play(cue,true);play(cue);assert.equal(num,15)
ctx.currentTime=1.17;play(cue);assert.equal(num,18)
console.log('Audio scheduling passed')

