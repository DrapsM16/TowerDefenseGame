let clock=0,last=0,acc=0,running=false,speed=1,zoom=1,focus={x:60,y:38},selected=null,placing=null,mouse=null,flash='',until=0,buttons=[],demo=true;
const models=new Map(),effects=[],icons={},kinds=[0,1,3],titles=['Riveter','Laser Cutter','','Filament Recycler'],prices=[190,450,0,1250],inks=['#ffa64a','#53dbff','','#4ee0b7'];
function clean(){for(const e of models.values()){e.base?.dispose();e.top.dispose()}models.clear();effects.length=0}
function start(show){
 clean();J=new Kn;J.map=0;J.configure(40);J.plans=J.plans.map(()=>[5,5,5]);demo=show;selected=null;placing=null;running=false;speed=1;clock=0;zoom=1;focus={x:60,y:38};acc=0;
 if(!show)return;
 J.cash=9999;
 for(let [x,y,k,tiers,aim] of [[29,22,0,[1,2,0],1.18],[49,36.5,1,[0,1,1],-2.316],[66,35,0,[2,0,0],.55],[88,32,3,[0,0,0],0],[50,51,0,[0,1,0],-2.36],[91,47,1,[1,0,0],.93]]){
 let t=J.place({x,y},k);if(t){t.tiers=tiers;t.aim=aim}}
 J.cash=2460;J.cleared=J.wave=11;J.play();
 for(let [d,k] of [[4,0],[9,0],[14,1],[20,2],[26,1],[31,0],[38,3],[45,1],[51,0],[58,2],[66,1],[78,0],[85,2],[91,1],[107,0],[115,1],[123,3],[143,1],[151,0],[164,2],[172,1],[182,0],[204,3],[213,1],[220,0],[237,0],[248,1],[259,2],[276,0],[290,1]])J.spawn(k,d)
 J.enemies.sort((a,b)=>b.d-a.d)
}
start(true)
let scale=13;
function camera(x,y,z){scale=13*z;cam.orthoLeft=-W/2/scale;cam.orthoRight=-cam.orthoLeft;cam.orthoTop=H/2/scale;cam.orthoBottom=-cam.orthoTop;cam.position.set(x,C*145,-y-S*145);cam.setTarget(new E(x,0,-y))}
function screen(x,y,z=0){return [800+(x-focus.x)*scale,480+((y-focus.y)*C-z*S)*scale]}
function world(x,y){return {x:focus.x+(x-800)/scale,y:focus.y+(y-480)/(scale*C)}}
function shadow(x,y,r){ctx.save();ctx.translate(x,y);ctx.scale(1,.87);spot(ctx,0,0,r*1.6,'#02080ddc');ctx.restore()}
function paintModels(){
 let active=new Set();
 for(let t of [...J.towers,...J.enemies]){
 let tw=t.tiers!==undefined,key=tw?'t'+t.id:'e'+t.id,code=tw?t.tiers.join():t.k+'-'+!!t.armor;active.add(key);
 let r=models.get(key);
 if(!r||code!==r.code){r?.top.dispose();r={code,base:r?.base||(tw?mount(t.k):null),top:tw?turret(t.k,t.tiers):boat(t.k,!!t.armor),shot:t.shotAt};models.set(key,r)}
 if(tw){
 move(r.base,t.x,t.y);let a=t.k===3?-.32:t.aim||0;
 if(r.shot!==t.shotAt){r.shot=t.shotAt;r.kick=clock;let n=J.enemies.reduce((o,e)=>{let u=e.x-t.x,v=e.y-t.y,q=Math.abs(v*Math.cos(a)-u*Math.sin(a));return u*Math.cos(a)+v*Math.sin(a)>0&&q<o.q&&Math.hypot(u,v)<Ht(t)+1?{q,e}:o},{q:1.8}).e;effects.push({x:t.x,y:t.y,a,k:t.k,time:clock,end:n?{x:n.x,y:n.y}:null})}
 let recoil=Math.max(0,1-(clock-(r.kick??-5))*6)*.46;
 move(r.top,t.x-recoil*Math.cos(a),t.y-recoil*Math.sin(a),0,a)
 }else{
 let p=at(t.d);move(r.top,t.x,t.y,.32+Math.sin(clock*4+t.id)*.06,p.a);r.top.rotation.x=.045*Math.sin(t.id+clock*3);r.top.scaling.setAll(t.k>=10?2:1)
 }
 }
 for(let [k,r] of models)if(!active.has(k)){r.base?.dispose();r.top.dispose();models.delete(k)}
}
function denial(p,k){
 const conflict=[[9,30,4],[57,67,4],[110,19,6],[8,44,5],[9,62,3.4],[109,60,6.4],[33,10,6],[74,10,6],[14,39,1.4],[18,40.4,1.4],[102,64,1.4]];
 if(p.y<11||p.y>68||p.x<5||p.x>115||conflict.some(([x,y,r])=>Math.hypot(x-p.x,y-p.y)<r+3.2))return "Keep clear of workshop equipment";
 return J.reason(p,k)
}
function worldDraw(){
 camera(focus.x,focus.y,zoom)
 ctx.save();ctx.translate(800,480);ctx.scale(scale,scale*C);ctx.translate(-focus.x,-focus.y);ctx.drawImage(ground,-10,-8,140,91.25)
 for(let p of map.pools){ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.extentX,p.extentY);for(let i=0;i<3;i++){let a=i*2+clock*.42;ctx.strokeStyle='#94fffa8c';ctx.lineWidth=.025;ctx.beginPath();ctx.arc(0,0,.72-i*.14,a,a+.86);ctx.stroke()}ctx.restore()}
 for(let d=clock*3%6;d<326;d+=6){let p=at(d);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);for(let y of [-2.36,2.36])plate(ctx,-.55,y-.07,1.1,.14,.06,'#ffd58f');ctx.restore()}
 for(let [x,y,r] of [[9,30,6],[57,67,6],[111,20,6],[108,58,5],[113,64,4],[9,62,5],[8,43,6]])shadow(x+1,y+1,r);
 for(let x of [33,74]){shadow(x+.9,12,6.5);spot(ctx,x,14,6,'#ffb03824')}
 for(let t of J.enemies)shadow(t.x+.26,t.y+.55,t.k>=10?4.3:2.25)
 for(let t of J.towers){shadow(t.x+.6,t.y+.85,4.9);if(t===selected){ctx.strokeStyle='#ffd289';ctx.fillStyle='#ffad3615';ctx.lineWidth=.15;ctx.beginPath();ctx.arc(t.x,t.y,Ht(t),0,TAU);ctx.fill();ctx.stroke()}}
 if(placing!==null&&mouse){let p=world(...mouse),bad=denial(p,placing);ctx.strokeStyle=bad?'#ff625a':'#62f3cd';ctx.lineWidth=.18;ctx.beginPath();ctx.arc(p.x,p.y,3.35,0,TAU);ctx.stroke()}
 ctx.restore();heads.forEach((h,i)=>h.position.x=[33,74][i]+Math.sin(clock*1.4+i*2)*3.4)
 paintModels();scene.render();ctx.drawImage(gl,0,0);
 for(let h of heads){let [x,y]=screen(h.position.x,h.position.z*-1+1.22,3.62);ctx.save();ctx.globalCompositeOperation='lighter';spot(ctx,x,y,zoom*(21+3*Math.sin(clock*10)),'#ff8316be');spot(ctx,x,y,zoom*6,'#ffe284');ctx.restore()}
 for(let t of J.towers)if(t.k===3&&J.bins[t.id]?.count){let [x,y]=screen(t.x,t.y,9);plate(ctx,x-48,y-16,96,31,6,'#0e1d27');txt('Collect',x,y,17,mint,'center')}
 let shots=effects.filter(e=>clock-e.time<.16);
 if(demo&&J.tick===0)shots=[{x:49,y:36.5,k:1,a:-2.316,time:clock,end:at(31)},{x:29,y:22,k:0,a:1.18,time:clock,end:at(20)}]
 while(effects.length&&clock-effects[0].time>.2)effects.shift()
 for(let f of shots){
 let [x,y]=screen(f.x+4.7*Math.cos(f.a),f.y+4.7*Math.sin(f.a),3.55),[u,v]=f.end?screen(f.end.x,f.end.y,1.8):[x+24*Math.cos(f.a),y+24*Math.sin(f.a)],col=f.k?'#31dfff':'#ffad32';
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-(clock-f.time)/.17;spot(ctx,x,y,25*zoom,col+'ae');spot(ctx,u,v,27*zoom,col+'a0');
 if(!f.k)line(ctx,[[x,y],[u,v]],"#ffbf6188",2*zoom);if(f.k){line(ctx,[[x,y],[u,v]],'#1a92de99',7*zoom);line(ctx,[[x,y],[u,v]],'#c1ffff',2*zoom)}
 for(let i=0;i<8;i++){let a=i*2.4,r=(6+i*1.65)*zoom;line(ctx,[[u+Math.cos(a)*r*.45,v+Math.sin(a)*r*.45],[u+Math.cos(a)*r,v+Math.sin(a)*r]],col,2)}ctx.restore()
 }
}
function thumb(k){
 let base=mount(k),top=turret(k,[1,1,0]);move(base,-60,-60);move(top,-60,-60,0,.64);camera(-60,-60,1.9);scene.render();let im=canvas2(256,220);im.getContext('2d').drawImage(gl,672,351,256,220,0,0,256,220);icons[k]=im;base.dispose();top.dispose()
}
function notify(s){flash=s;until=performance.now()+2050}
function toggle(){if(J.status){start(false);return}if(!J.running)J.play();running=!running}
function closeup(t=selected||J.towers[0]){zoom=zoom===1?2.05:1;focus=zoom===1?{x:60,y:38}:{x:Math.max(23,Math.min(97,t?.x||42)),y:Math.max(21,Math.min(55,(t?.y||34)+2))}}
function click(x,y){
 for(let b of [...buttons].reverse())if(x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h){b.fn();return}
 if(y<80||y>838)return;
 let p=world(x,y);
 if(placing!==null){let why=denial(p,placing);if(why)return notify(why);let t=J.place(p,placing);if(t){placing=null;selected=t}return}
 selected=J.towers.find(t=>t.k===3&&J.bins[t.id]?.count&&Math.hypot(t.x-p.x,t.y-p.y-6.5)<3.6)||J.towers.find(t=>Math.hypot(t.x-p.x,t.y-p.y-1.7)<4.4)||null;
 if(selected?.k===3)J.collect(selected.id)
}
function pos(e){let r=view.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
view.onpointermove=e=>{mouse=pos(e);view.style.cursor=buttons.some(b=>mouse[0]>=b.x&&mouse[0]<b.x+b.w&&mouse[1]>=b.y&&mouse[1]<b.y+b.h)?'pointer':'crosshair'}
let drag;
view.onpointerdown=e=>{
 if(e.button!==0){placing=selected=null;return}
 let [x,y]=pos(e);if(zoom>1&&y>80&&y<837){drag={x,y,cx:focus.x,cy:focus.y};view.setPointerCapture(e.pointerId)}else click(x,y)
}
view.addEventListener('pointermove',e=>{if(!drag)return;let [x,y]=pos(e);if(Math.hypot(x-drag.x,y-drag.y)>6)drag.moved=true;
 if(drag.moved)focus={x:Math.min(95,Math.max(25,drag.cx-(x-drag.x)/scale)),y:Math.min(56,Math.max(20,drag.cy-(y-drag.y)/(scale*C)))}});
view.onpointerup=e=>{if(drag&&!drag.moved)click(...pos(e));drag=null}
view.onpointercancel=()=>drag=null
view.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();toggle()}if(e.key==='Escape'){placing=selected=null;if(zoom!==1)closeup()}if(e.key==='z')closeup();if(+e.key>0&&+e.key<4){placing=kinds[+e.key-1];selected=null}})
function loop(now){
 let dt=Math.min(.08,(now-last)/1000);last=now;clock+=dt;buttons.length=0;
 if(running){acc+=dt*30*speed;while(acc>=1&&running){J.step();acc--;if(!J.running||J.status){running=false;notify(J.status||'Wave cleared   /   '+J.cleared)}}}
 worldDraw();hud();requestAnimationFrame(loop)
}

