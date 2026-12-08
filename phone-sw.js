importScripts('./phone-config.js');
if(self.PHONE_FIREBASE?.projectId){
 importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
 const {vapidKey,region,androidAppId,...options}=self.PHONE_FIREBASE;
 firebase.initializeApp(options);
 firebase.messaging().onBackgroundMessage(payload=>{
  const d=payload.data||{};
  if(d.type!=='phone-call'||Date.now()>Number(d.expires))return;
  return self.registration.showNotification(d.video==='1'?'Videochiamata in arrivo':'Chiamata in arrivo',{body:(d.name||'Contatto')+' · Tocca per aprire Phone',tag:'phone-call-'+d.from,data:{url:'./'},requireInteraction:true});
 });
}
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const list=await clients.matchAll({type:'window',includeUncontrolled:true});const target=new URL('./',self.registration.scope).href;for(const c of list){if(c.url.startsWith(target)){await c.focus();return}}await clients.openWindow(target)})())});