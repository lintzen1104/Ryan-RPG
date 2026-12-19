// 圖片快取：官方圖／素材看過一次後，離線或圖源掛掉也能顯示（找不到才用程式生成的像素圖）
const C="rpg-img-v2";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
 const img=r.destination=="image"||/\.(png|webp|jpg|glb)$/.test(u.pathname)||(/three@|draco/.test(u.pathname)&&/\.(js|wasm)$/.test(u.pathname))||u.pathname.includes("/duel3d/");
 const ext=/githubusercontent|jsdelivr|pokemon\.com|gstatic/.test(u.host);
 if(!(img&&(ext||u.pathname.includes("/assets/")||u.pathname.includes("/spr/")||u.pathname.includes("/col/")||u.pathname.includes("/bio/")||u.pathname.includes("/duel/")||u.pathname.includes("/m3/")||u.pathname.includes("/wp/")||u.pathname.includes("/duel3d/")||u.pathname.includes("/vfx/")||u.pathname.includes("/hero/")||u.pathname.includes("/wtex/")||u.pathname.includes("/sart/")||u.pathname.includes("/lgd/"))))return;
 e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x&&(x.ok||x.type=="opaque"))c.put(r,x.clone());return x}).catch(()=>h||Response.error()))))});
