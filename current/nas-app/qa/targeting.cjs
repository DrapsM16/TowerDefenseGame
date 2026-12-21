const fs=require('fs'),{performance}=require('perf_hooks'),assert=require('assert');
function extract(file){
 const s=fs.readFileSync(file,'utf8'),start=s.indexOf('if(t.mode===8&&all.length>=64)'),end=s.indexOf('else all.sort',start);
 assert(start>0&&end>start);
 return new Function('all','Me','const t={mode:8};'+s.slice(start,end)+';return all')
}
// Reference implementation from 0.9.1, including stable ordering of ties.
function base(all,Me){
 const scores=new Map(all.map(n=>[n,1]));
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
  const x=all[i],y=all[j];
  if(Math.abs(x.x-y.x)>5||Math.abs(x.y-y.y)>5||Me(x,y)>5)continue;
  scores.set(x,scores.get(x)+1);scores.set(y,scores.get(y)+1)
 }
 return all.sort((x,y)=>scores.get(y)-scores.get(x))
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let seed=54;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const samples=[12,64,180,350].map(n=>Array.from({length:n},(_,id)=>({x:rand()*28,y:rand()*18,id})));
function bench(fn,list){
 const start=performance.now();for(let i=0;i<40;i++)fn(list.slice(),dist);
 return (performance.now()-start)/40
}

const next=extract(process.argv[2]||'app/index.html')
for(let n=0;n<500;n++){
 let list=Array.from({length:n%214},(_,i)=>({x:n%2?rand()*24:i%7,y:n%2?rand()*14:i%9,id:i}))
 list.push({x:0,y:0},{x:3,y:4},{x:3,y:4+1e-15},{x:5,y:0})
 let before=base([...list],dist),after=next([...list],dist)
 assert(before.every((x,i)=>x===after[i]))
}
for(let list of samples){
 const m=fn=>Array.from({length:9},()=>bench(fn,list)).sort((a,b)=>a-b)[4]
 console.log(list.length,m(base),m(next))
}

