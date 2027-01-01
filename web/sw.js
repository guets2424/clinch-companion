self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let p={title:'Clinch Companion',body:'Un événement approche.',id:''};try{p={...p,...e.data.json()}}catch{}e.waitUntil(self.registration.showNotification(p.title,{body:p.body,tag:'clinch-'+p.id,data:{id:p.id}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL('/',self.location.origin);if(e.notification.data?.id)url.hash='event='+encodeURIComponent(e.notification.data.id);e.waitUntil(self.clients.openWindow(url.href));});
