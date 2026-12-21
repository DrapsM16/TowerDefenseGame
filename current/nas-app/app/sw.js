// The NAS is authoritative. Never cache accounts, game code, saves or co-op traffic.
self.addEventListener("fetch",event=>{
  const req=event.request,url=new URL(req.url);
  if(req.mode!=="navigate"||req.method!=="GET"||url.origin!==self.location.origin||
      !["/","/index.html"].includes(url.pathname))return;
  event.respondWith(fetch(req).catch(()=>new Response(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DrapsLabs Defense</title>
  <body style="background:#0c1d30;color:#eef9ff;font:16px system-ui;text-align:center;padding:6vh 16px">
  <h1>DrapsLabs Defense</h1><p>Connect to the internet to load the game and sync your progress.</p>
  <a href="/" style="display:inline-block;padding:14px 28px;background:#ffb443;color:#0c1d30;border-radius:12px;font-weight:bold">Try again</a></body></html>`,
  {headers:{"Content-Type":"text/html;charset=utf-8","Cache-Control":"no-store"},status:503})));
});
