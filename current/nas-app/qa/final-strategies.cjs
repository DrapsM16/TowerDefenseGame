// Run from current/nas-app with node qa/final-strategies.cjs.
// Real placement, economy and upgrades. Research is unlocked. No save writes.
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
const test=String.raw`var J;
for(const [map,lineup] of [[4,[0,19,0]],[0,[1,19,0]],[4,[0,19,1]],[4,[1,19,0]]]){
 J=new Kn;J.map=map;J.configure(100);J.plans=J.plans.map(()=>[5,5,5]);
 if(J.lives!==1||J.cash!==550||J.sandbox)throw Error("Final starting conditions changed");
 const units=[],route=Pt[map].route;
 function build(k){
 let score=-1,best;
 for(let x=4;x<115;x+=3)for(let y=4;y<68;y+=3){
 const p={x,y};if(J.reason(p,k))continue;
 let v=k===5?units.filter(t=>Math.hypot(t.x-x,t.y-y)<17).length*1e4:0;
 for(let i=0;i<route.length;i+=4)if((route[i].x-x)**2+(route[i].y-y)**2<=specs[k][0]**2)v++;
 if(v>score){score=v;best=p}
 }
 if(!best)return false;
 const t=J.place(best,k);if(!t)throw Error('place');units.push(t);return true
 }
 const plan=[];
 function add(j,k,primary,secondary){
   plan.push(()=>build(k));
   for(const p of [primary,primary,secondary,secondary])plan.push(()=>J.upgrade(units[j],p));
 }
 function tier(j,p){plan.push(()=>J.lock(units[j],p)==="Already deployed"||J.upgrade(units[j],p))}
 add(0,lineup[0],0,2);
 tier(0,0); tier(0,0);
 add(1,lineup[1],1,2);tier(1,1);tier(1,1);
 add(2,lineup[2],0,2);tier(2,0);tier(2,0);
 add(3,5,1,0);tier(3,1);tier(3,1);
 if(lineup[0]===0&&lineup[2]===0){
  tier(0,0);
  add(4,19,0,2);tier(4,0);tier(4,0);tier(4,0);
  for(let j=5;j<=15;j++){add(j,19,0,2);tier(j,0);tier(j,0)}
 }else if(map===0){
  for(let j=4;j<=24;j++){add(j,1,0,j%2?2:1);tier(j,0);tier(j,0)}
 }else{
  for(let j=4;j<=11;j++){add(j,1,0,1);tier(j,0);tier(j,0)}
  tier(4,0);
  for(let j=12;j<=24;j++){add(j,0,1,0);tier(j,1);tier(j,1)}
 }
 for(let w=1;w<=101;w++){
 while(plan.length&&plan[0]())plan.shift();
 J.play();let n=0;while(J.running&&n++<30000)J.step();
 if(J.status==='Shipment secured')J.continue();
 if(!J.lives||J.status||J.cleared!==w)break;
 }
 console.log(Pt[map].name,lineup.join('-'),J.cleared,J.cash,units.length)
 if(J.cleared!==101||J.lives!==1||J.cash<0)throw Error("Final strategy regression")
}
`;
new Function(...Object.keys(env),src+"\n"+test)(...Object.values(env));


