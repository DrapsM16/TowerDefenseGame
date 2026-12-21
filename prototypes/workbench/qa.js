setTimeout(async()=>{
 const result={models:0,placed:[],errors:[]}
 const send=()=>fetch('/check',{method:'POST',body:JSON.stringify(result)})
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 async function snap(name){await frame();await frame();await new Promise(r=>view.toBlob(b=>fetch('/'+name,{method:'POST',body:b}).then(r)))}
 try{
 showCatalog(23,5,0);await snap('wide');showCatalog(20,6);await snap('detail')
 for(let k of bodies){
  for(let j=0;j<3;j++)for(let n=j?1:0;n<=5;n++){
   showCatalog(k,n,j);if(!samples[0].top||n&&!samples[0].gear)throw Error('missing '+k);result.models++
  }
  if(apexNames[k]){showCatalog(k,6);result.models++}
  await frame()
 }
 dismiss()
 for(let k of bodies){
  try{
   start(false);J.cash=50000
   let spot=[18,27].includes(k)?{x:32,y:51.5}:k===23?{x:20,y:17}:{x:29,y:22};
   if(denial(spot,k)){outer:for(let x=12;x<110;x+=2)for(let y=14;y<62;y+=2)if(!denial({x,y},k)){spot={x,y};break outer}}
   placing=k;click(...screen(spot.x,spot.y));if(!selected||selected.k!==k)throw Error('placement '+flash+' '+scale+' '+catalog+' '+selected?.k)
   if(!J.upgrade(selected,0))throw Error('upgrade')
   J.play();for(let i=0;i<320;i++)J.step();paintModels();scene.render();result.placed.push(k)
  }catch(e){result.errors.push(k+' '+e.message)}
 }
 start(true);await send()
 }catch(e){result.errors.push(e.stack);await send()}
},1900)


