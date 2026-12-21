// QA only: extract the game's geometry from its bundled Babylon.js renderer in memory.
// Headless. No service, browser or persistence, no requests.
const fs=require('fs'),path=require('path'),{createCanvas,Image}={createCanvas:()=>({toDataURL:()=>'',style:{}}),Image:class{}};
const html=fs.readFileSync(process.argv[2]||'app/index.html','utf8');
const from=html.indexOf('const _v=['),until=html.indexOf('const kn=document.createElement("canvas")');
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const src=html.slice(from,until)+cut('function WS(r)','let _l,Vn=')+cut('function WM(','const Pe=r=>');
const noop=()=>{},dummy=new Proxy(function(){},{get:(o,k)=>k==='then'?undefined:k===Symbol.iterator?function*(){}:k===Symbol.toPrimitive?()=>0:k in o?o[k]:dummy,apply:()=>dummy});
const w=1536,h=960,canvas={width:w,height:h,clientWidth:w,clientHeight:h,style:{},addEventListener:noop,removeEventListener:noop,getContext:s=>s.startsWith('webgl')?gl:null};
let seq=0;
const gl=new Proxy({canvas,drawingBufferWidth:w,drawingBufferHeight:h,getExtension:()=>null,getSupportedExtensions:()=>[],getShaderPrecisionFormat:()=>({precision:23,rangeMin:127,rangeMax:127}),getParameter(k){return [this.VERSION,this.VENDOR,this.RENDERER,this.SHADING_LANGUAGE_VERSION].includes(k)?'WebGL 2.0':k===this.MAX_VIEWPORT_DIMS?[w,h]:k===this.MAX_TEXTURE_SIZE?4096:k===this.MAX_TEXTURE_IMAGE_UNITS?16:16},getError(){return 0}}, {get(o,k){if(k in o)return o[k];if(/^[_A-Z0-9]+$/.test(k))return o[k]=++seq;if(/^(get|create|make)/.test(k))return ()=>({});return noop}});
const imgs=new Map();
function makeCanvas(width=300,height=150){let c=createCanvas(width,height);c.style={};c.addEventListener=noop;c.removeEventListener=noop;let to=c.toDataURL.bind(c);c.toDataURL=(...args)=>{let url=to(...args);imgs.set(url,c);return url};return c}
const document={createElement:k=>k==='canvas'?makeCanvas():dummy,createElementNS:(ns,k)=>k==='canvas'?makeCanvas():dummy,body:dummy,documentElement:dummy,addEventListener:noop,removeEventListener:noop,getElementById:()=>dummy,querySelector:()=>dummy,querySelectorAll:()=>[]};
const env={out90:fs,proc90:process,renderQA:null,XMLHttpRequest:class{constructor(){return dummy}},WebGL2RenderingContext:gl,document,window:{document,devicePixelRatio:1,addEventListener:noop,removeEventListener:noop,getComputedStyle:()=>dummy,matchMedia:()=>({matches:false}),innerWidth:w,innerHeight:h},mobileMatch816:()=>false,dlMobile:{matches:false},localStorage:{getItem:()=>null,setItem:noop},sessionStorage:{getItem:()=>null,setItem:noop},location:{href:'file://game.html'},Image,HTMLCanvasElement:createCanvas(1,1).constructor,getComputedStyle:()=>dummy,matchMedia:()=>({matches:false}),setInterval:noop,setTimeout:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,DL:{migrate:x=>x,sold:noop,record:noop},canvas,imgs};
env.window.navigator={userAgent:'QA'};
const test=String.raw`var J=new Kn;J.configure(100);J.map=0;
function check22(v,m){if(!v)throw Error(m)}
const legacy22=JSON.parse(WS(J));for(const f of ['xp','plans','work','investment','lifetime','lastXP'])legacy22.data[f].length=28;
legacy22.hash=zM(legacy22.data);check22(Lf(JSON.stringify(legacy22)).plans.length===32,'migration');

var J;for(let m=0;m<Pt.length;m++)for(let end of [40,60,80,100]){J=new Kn;J.map=m;J.configure(end);J.lives=1e8;
for(let w=1;w<=101;w++){J.play();let steps=0;while(J.running&&steps++<40000)J.step();if(J.cleared!==w)throw Error([w,J.cleared,J.status,J.running]);if(J.status==='Shipment secured')J.continue()}console.log(m,end,J.cleared)}

var J=new Kn;J.configure(100);J.map=0;
const stats=[];
for(const key of Object.keys(specs)){
 let k=+key;
 for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let c=0;c<=5;c++){
 let t=fr({x:1,y:1},k,1),cost=J.base(t,k),valid=true;
 for(let [path,n] of [a,b,c].entries())for(let i=0;i<n;i++){if(!WC(t,path))valid=false;cost+=J.price(t,path);t.tiers[path]++}
 if(!valid)continue;
 let {range,damage,period,pierce,shots,income}=As(t);
 if(![cost,range,damage,period,pierce,shots,income].every(Number.isFinite))throw Error([k,a,b,c]);
 stats.push({k,a,b,c,cost,range,damage,period,pierce,shots,income})
 }}
console.log('stats',stats.length)
if(stats.length!==1088)throw Error('crosspath coverage');
for(let map=0;map<Pt.length;map++){
 let results=[];
 for(let k of [0,1,10,18,19]){
 J=new Kn;J.map=map;J.configure(100);J.plans=J.plans.map(()=>[5,5,5]);
 let route=Pt[map].route,spots=[];
 for(let x=4;x<115;x+=3)for(let y=4;y<68;y+=3){
 let p={x,y};if(!J.reason(p,k))spots.push({...p,score:route.filter(q=>(q.x-x)**2+(q.y-y)**2<specs[k][0]**2).length})}
 spots.sort((a,b)=>b.score-a.score);
 if(!spots.length){results.push('-');continue}
 J.place(spots[0],k);let t=J.towers[0];
 let plan=[0,0,2,2,0,0,0];for(let wave=1;wave<=40;wave++){
 while(plan.length&&J.upgrade(t,plan[0]))plan.shift();
 J.play();let n=0;while(J.running&&n++<30000)J.step();if(!J.lives||J.status||J.cleared!==wave)break;
 }
 results.push(J.cleared)
 }
 console.log(map,results)
}

`;
try{
let fn=new Function(...Object.keys(env),src+'\n'+test);
fn(...Object.values(env))
}catch(e){console.error(e.stack.slice(0,1400));const a=e.stack.match(/<anonymous>:(\d+):(\d+)/);if(a){let line=(src+'\n'+test).split('\n')[a[1]-3];console.error(line?.slice(Math.max(0,+a[2]-150), +a[2]+150))}process.exit(1)}


