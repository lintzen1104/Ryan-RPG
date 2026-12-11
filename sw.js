// 圖片快取：官方圖／素材看過一次後，離線或圖源掛掉也能顯示（找不到才用程式生成的像素圖）
const C="rpg-img-v1";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
 const img=r.destination=="image"||/\.(png|webp|jpg)$/.test(u.pathname);
 const ext=/githubusercontent|jsdelivr|pokemon\.com/.test(u.host);
 if(!(img&&(ext||u.pathname.includes("/assets/")||u.pathname.includes("/spr/")||u.pathname.includes("/col/")||u.pathname.includes("/bio/")||u.pathname.includes("/duel/"))))return;
 e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x&&(x.ok||x.type=="opaque"))c.put(r,x.clone());return x}).catch(()=>h||Response.error()))))});
