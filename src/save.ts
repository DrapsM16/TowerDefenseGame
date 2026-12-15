import {Game} from './sim'
export const slot=typeof localStorage==='undefined'?'1':localStorage.getItem('guest')||'1'
export function encode(g:Game){return JSON.stringify({version:1,hash:g.hash(),data:g})}
export function decode(text:string){
 const {version,data,hash}=JSON.parse(text),g=new Game()
 if(version!==1||!data||Object.keys(data).some(k=>!Object.hasOwn(g,k)))throw Error('Unsupported backup')
 Object.assign(g,data)
 if(g.hash()!==hash||g.sandbox||!Number.isInteger(g.wave)||g.wave<0||g.wave>40||g.xp.length!==4||!Array.isArray(g.towers)||g.towers.some(t=>t.tiers.length!==3||t.k<0||t.k>3)||![1,2,3].includes(g.speed))throw Error('Invalid backup')
 return g
}
let db:IDBDatabase|undefined
export let warning=''
export async function load(){
 try{
 db=await new Promise<IDBDatabase>((res,rej)=>{let r=indexedDB.open('DrapsDefense',1);r.onupgradeneeded=()=>r.result.createObjectStore('runs');r.onsuccess=()=>res(r.result);r.onerror=rej})
 for(const id of [slot,slot+'-old']){
 const r=db.transaction('runs').objectStore('runs').get(id)
 const data=await new Promise<string>((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=rej})
 if(data)try{let g=decode(data);g.paused=true;return g}catch{warning='Damaged save • using fallback'}
 }
 }catch{warning='Storage unavailable • export a backup'}
 return new Game()
}
export function save(g:Game){
 const active=db
 if(!active||g.sandbox)return Promise.resolve()
 const data=encode(g)
 return new Promise<void>(res=>{
 const tx=active.transaction('runs','readwrite'),s=tx.objectStore('runs'),old=s.get(slot)
 old.onsuccess=()=>{if(old.result)try{decode(old.result);s.put(old.result,slot+'-old')}catch{}s.put(data,slot)}
 tx.oncomplete=()=>res();tx.onabort=()=>{warning='Save failed';res()}
 })
}
