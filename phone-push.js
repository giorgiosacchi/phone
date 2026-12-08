/* Firebase opzionale: la chiamata diretta funziona anche senza configurazione. */
window.PhonePush=(()=>{
const cfg=window.PHONE_FIREBASE;let app,auth,fn,token='',initializing=null,nativeReady=null;
function script(url){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=()=>no(Error('Servizio Firebase non raggiungibile.'));document.head.append(s)})}
async function init(){
 if(!cfg?.projectId||!cfg?.appId)throw Error('Notifiche non ancora configurate: serve il progetto Firebase.');
 if(!initializing)initializing=(async()=>{
  for(const name of ['app','auth','functions','messaging'])await script('https://www.gstatic.com/firebasejs/10.14.1/firebase-'+name+'-compat.js');
  const {vapidKey,region,androidAppId,...options}=cfg;
  app=firebase.initializeApp(options);auth=app.auth();fn=app.functions(region||'europe-west1');
  await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
  await new Promise((ok,no)=>{const unsub=auth.onAuthStateChanged(()=>{unsub();ok()},no)});
  if(!auth.currentUser)await auth.signInAnonymously();
 })().catch(e=>{initializing=null;throw e});
 return initializing;
}
async function register(p,contacts){
 await init();
 await fn.httpsCallable('registerPhone')({id:p.id,name:p.name,contacts:contacts.map(c=>c.id),token:token||null});
}
async function webToken(ask){
 if(!('Notification' in window)||!('serviceWorker' in navigator))return '';
 if(ask&&Notification.permission!=='granted')await Notification.requestPermission();
 if(Notification.permission!=='granted')return '';
 if(!cfg?.vapidKey)throw Error('Chiave VAPID mancante.');
 if(!await firebase.messaging.isSupported())throw Error('Notifiche web non supportate dal browser.');
 const reg=await navigator.serviceWorker.register('./phone-sw.js');
 const m=app.messaging();
 return await m.getToken({vapidKey:cfg.vapidKey,serviceWorkerRegistration:reg});
}
window.phoneNativeToken=function(t){if(nativeReady){nativeReady(t);nativeReady=null}};
function nativeToken(ask){
 return new Promise((ok,no)=>{
  nativeReady=ok;try{PhoneAndroid.requestPush(JSON.stringify(cfg),!!ask)}catch(e){nativeReady=null;no(e)}
  setTimeout(()=>{if(nativeReady===ok){nativeReady=null;no(Error('Token Android non disponibile.'))}},18000);
 });
}
async function sync(p,c){
 if(!cfg?.projectId)return;
 await init();
 if(!token){try{token=window.PhoneAndroid?await nativeToken(false):await webToken(false)}catch(e){}}
 await register(p,c);
}
async function enable(p,c){
 await init();
 token=window.PhoneAndroid?await nativeToken(true):await webToken(true);
 if(!token)throw Error('Autorizza le notifiche nelle impostazioni del dispositivo.');
 await register(p,c);return 'Notifiche attivate su questo dispositivo.';
}
async function wake(p,c,id,video){
 if(!cfg?.projectId)return false;
 try{await Promise.race([register(p,c),new Promise((_,no)=>setTimeout(()=>no(Error('Timeout')),4500))]);
 const r=await Promise.race([fn.httpsCallable('wakePhone')({from:p.id,to:id,video:!!video}),new Promise((_,no)=>setTimeout(()=>no(Error('Timeout')),4500))]);return !!r.data?.sent}catch(e){return false}
}
return {sync,enable,wake};
})();