// 註冊圖片快取 Service Worker（僅 http/https）
try{if("serviceWorker"in navigator&&location.protocol.startsWith("http")){let b=location.pathname.replace(/[^/]*$/,"");navigator.serviceWorker.register(b+"sw.js").catch(()=>{})}}catch(e){}
