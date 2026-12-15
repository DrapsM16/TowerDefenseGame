import { createHash } from "node:crypto";
export default {
	base: "./",
	build: { target: "es2022" },
	plugins: [
		{
			name: "cache-workbench",
			apply: "build",
			enforce: "post",
			generateBundle(_, files) {
				const paths = Object.keys(files)
					.filter((p) => !p.endsWith(".map"))
					.map((p) => "./" + p);
				const key =
					"workbench-" +
					createHash("sha256").update(paths.join()).digest("hex").slice(0, 12);
				this.emitFile({
					type: "asset",
					fileName: "sw.js",
					source: `
const key='${key}'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify([...paths, "./"])})).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('workbench-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))})`,
				});
			},
		},
	],
};
