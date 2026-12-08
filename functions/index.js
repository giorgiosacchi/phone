const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
const {getMessaging}=require('firebase-admin/messaging');
initializeApp();
const db=getFirestore(), opts={region:'europe-west1',maxInstances:3};
const valid=x=>typeof x==='string'&&/^gs-phone-[0-9a-f]{32}$/.test(x);
function uid(r){if(!r.auth)throw new HttpsError('unauthenticated','Autenticazione richiesta');return r.auth.uid}
exports.registerPhone=onCall(opts,async r=>{
 const owner=uid(r),{id,name,contacts,token}=r.data||{};
 if(!valid(id)||typeof name!=='string'||!name.trim()||name.length>60||!Array.isArray(contacts)||contacts.length>500||contacts.some(x=>!valid(x))||token!=null&&(typeof token!=='string'||token.length>4096))throw new HttpsError('invalid-argument','Profilo non valido');
 const ref=db.collection('phones').doc(id);
 await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(snap.exists&&snap.data().uid!==owner)throw new HttpsError('permission-denied','Profilo già registrato');
 const fields={uid:owner,name:name.trim(),contacts:[...new Set(contacts)],updated:FieldValue.serverTimestamp()};if(token)fields.token=token;tx.set(ref,fields,{merge:true})});
 return {ok:true};
});
exports.wakePhone=onCall(opts,async r=>{
 const owner=uid(r),{from,to,video}=r.data||{};
 if(!valid(from)||!valid(to)||from===to)throw new HttpsError('invalid-argument','Contatto non valido');
 const result=await db.runTransaction(async tx=>{
 const fromRef=db.collection('phones').doc(from),toRef=db.collection('phones').doc(to),rate=db.collection('phoneRate').doc(owner);
 const [a,b,limit]=await Promise.all([tx.get(fromRef),tx.get(toRef),tx.get(rate)]);
 if(!a.exists||a.data().uid!==owner)throw new HttpsError('permission-denied','Profilo non autorizzato');
 if(!b.exists||!b.data().token||!b.data().contacts?.includes(from)||!a.data().contacts?.includes(to))return null;
 const now=Date.now(),prev=limit.data()||{},fresh=now-(prev.start||0)<600000;
 if(now-(prev.last||0)<5000||fresh&&(prev.count||0)>=15)throw new HttpsError('resource-exhausted','Troppe richieste');
 tx.set(rate,{last:now,start:fresh?prev.start:now,count:fresh?(prev.count||0)+1:1});
 return {token:b.data().token,name:a.data().name};
 });
 if(!result)return {sent:false};
 try{await getMessaging().send({token:result.token,data:{type:'phone-call',from,name:result.name,video:video===true?'1':'0',expires:String(Date.now()+85000)},android:{priority:'high',ttl:85000},webpush:{headers:{Urgency:'high',TTL:'85'}}});return {sent:true}}catch(e){if(e.code==='messaging/registration-token-not-registered'){const ref=db.collection('phones').doc(to);await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(snap.data()?.token===result.token)tx.update(ref,{token:FieldValue.delete()})})}return {sent:false}}
});