
'use strict';
// Use only the Firebase web app's public config. The private document rules are in firestore.rules.
const firebaseConfig = {
  "apiKey": "AIzaSyANqAANY6KQndmvw-eCuXs9Fi8fQs9eQYU",
  "authDomain": "kaku-251b1.firebaseapp.com",
  "projectId": "kaku-251b1",
  "storageBucket": "kaku-251b1.firebasestorage.app",
  "messagingSenderId": "775337393063",
  "appId": "1:775337393063:web:13795698daae16a8bc1482"
};
const configured=Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain && firebaseConfig.appId);
let cloudUser=null,cloud=null,pendingUpload=Promise.resolve(),loginBusy=false;
async function initCloud(){
 if(cloud)return cloud;
 const root='https://www.gstatic.com/firebasejs/11.10.0/';
 const [core,auth,store]=await Promise.all(['app','auth','firestore-lite'].map(m=>import(root+'firebase-'+m+'.js')));
 const app=core.initializeApp(firebaseConfig,'kaku-reader');
 cloud={auth,store,login:auth.getAuth(app),db:store.getFirestore(app)};
 return cloud
}
async function cloudStart(user){
 const {store,db:remote}=cloud;
 const ref=store.doc(remote,'kaku_progress',user.uid),doc=await store.getDoc(ref);
 const server=doc.exists()?doc.data().progress:null;
 const key=dbKey+'.google.'+user.uid,own=readLocal(key);
 const useLocal=own&&own.updated>(server?.updated||0);
 if(cloud.login.currentUser?.uid!==user.uid)return;
 const first=!server&&!own;
 cloudUser={id:user.uid,ref};localKey=key;db=useLocal?own:server||own||blank();
 db.books={...own?.books,...server?.books};
 db.flash={...own?.flash,...server?.flash};
 for(const [id,c] of Object.entries(own?.flash||{})){
 if(!c||db.flash[id]&&c.changed>db.flash[id].changed)db.flash[id]=c
 }
 for(const [id,b] of Object.entries(own?.books||{}))if(!b)db.books[id]=null;
 try{localStorage.setItem(localKey,JSON.stringify(db))}catch{notice('Lokale opslag vol.')}
 
 if(useLocal)cloudSave();
 if(modal.open)modal.close();header();if(['home','progress','read','flash'].includes(page))render();
 if(first&&readLocal(dbKey)?.updated){
 dialog(`<h2>Voortgang meenemen?</h2><p>Je kunt de bijnaam, verhalen, flashcards en resultaten van dit apparaat naar je nieuwe Google-profiel kopiëren. De lokale versie blijft bewaard.</p>${btn('copyLocal','Meenemen','primary full')}${btn('nickname','Met een leeg profiel beginnen','link')}`)
 }else if(!db.name)nickname()
}
function cloudSave(){
 if(!cloudUser)return;
 const {id,ref}=cloudUser,data=JSON.parse(JSON.stringify(db));
 pendingUpload=pendingUpload.then(async()=>{
 if(cloudUser?.id!==id||cloud.login.currentUser?.uid!==id)return;
 if(!Object.keys(data.flash||{}).length)delete data.flash;
 if(!Object.keys(data.books||{}).length)delete data.books;
 await cloud.store.setDoc(ref,{progress:data},{merge:true})
 }).catch(()=>notice('Lokaal opgeslagen. Synchronisatie is nog niet gelukt.'))
}
async function restoreLogin(){
 if(!configured)return;
 try{
 const api=await initCloud();await api.login.authStateReady();
 if(api.login.currentUser){
 if(['quiz','reader','drill','details'].includes(page))return;
 await cloudStart(api.login.currentUser)
 }
 }catch{notice('Je Google-profiel kon niet worden geladen. Meld je opnieuw aan.')}
}
function account(){
 if(cloudUser){
 dialog(`<h2>Je profiel</h2><p>${esc(db.name)} · Google</p>${btn('nickname',I('PenLine')+'Bijnaam wijzigen','outline')}${btn('logout',I('LogOut')+'Uitloggen','link')}`);return}
 dialog(`<h2>Je profiel</h2><p>${db.name?'Je profiel wordt op dit apparaat bewaard.':'Met een lokaal profiel bewaar je je bijnaam en resultaten in deze browser.'}</p>
 ${configured?btn('google','Inloggen met Google','outline',cloud?'':'disabled'):'<small>Inloggen met Google is nog niet ingesteld. <a href="https://github.com/roel1980/Kaku/tree/main/nihongo#google-instellen" target="_blank" rel="noopener">Google instellen</a></small>'}
 ${btn('nickname',db.name?'Bijnaam wijzigen':'Lokaal profiel maken','primary full')}
 ${btn('guest','Doorgaan als gast','link')}`)
 if(configured&&!cloud)initCloud().then(()=>{const el=modal.querySelector('[data-action=google]');if(el)el.disabled=false}).catch(()=>{modal.close();notice('Google is nu niet bereikbaar.')})
}
function nickname(){
 dialog(`<h2>${db.name?'Je profiel':'Kies een bijnaam'}</h2><p>${cloudUser?'Je voortgang wordt aan je account gekoppeld.':'Je voortgang blijft in deze browser op dit apparaat.'}</p><label for="nick">Bijnaam</label><input id="nick" autocomplete="nickname" maxlength="20" placeholder="Je naam" value="${esc(db.name)}">${btn('saveNick','Opslaan'+arrow,'primary full')}`);
 $('#nick').focus()
}
function setName(){
 let name=$('#nick').value.trim();if(!name){$('#nick').focus();return}
 db.name=name;db.guest=false;save();modal.close();header();if(page==='home')render()
}
async function accountAction(a){
 try{
 if(a==='nickname')nickname();
 if(a==='saveNick')setName();
 if(a==='copyLocal'&&cloudUser){db=readLocal(dbKey)||blank();save();nickname();header();if(['home','progress','read','flash'].includes(page))render()}
 if(a==='google'&&configured&&cloud&&!loginBusy){
 loginBusy=true;
 try{
 const {auth,login}=cloud;
 const {user}=await auth.signInWithPopup(login,new auth.GoogleAuthProvider());
 await cloudStart(user)
 }finally{loginBusy=false}
 }
 if(a==='logout'){
 await pendingUpload;await cloud.auth.signOut(cloud.login);
 cloudUser=null;localKey=dbKey;db=readLocal(dbKey)||blank();modal.close();go('home',true)
 }
 }catch(err){
 if(modal.open)modal.close();
 const errors={
 'auth/configuration-not-found':'Activeer Authentication in Firebase en schakel Google in.',
 'auth/operation-not-allowed':'Schakel Google in bij de inlogmethoden van Firebase.',
 'auth/unauthorized-domain':'Voeg roel1980.github.io toe aan de toegestane domeinen in Firebase.',
 'auth/popup-blocked':'Sta pop-ups voor Kaku toe in Safari en probeer het opnieuw.',
 'auth/popup-closed-by-user':'Aanmelden geannuleerd.',
 'permission-denied':'Controleer of Firestore is ingesteld en de regels zijn gepubliceerd.',
 'not-found':'Controleer of de standaarddatabase van Firestore is aangemaakt.'
 };
 notice(errors[err.code]||'Aanmelden niet voltooid. Controleer je verbinding en probeer het opnieuw.')
 }
}
