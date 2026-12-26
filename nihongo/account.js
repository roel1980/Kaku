
'use strict';
// Only a publishable key is allowed here. Provider secrets belong in Supabase Auth.
const authConfig={url:'',publishableKey:''};
let cloudUser=null,client=null,backend='',pendingUpload=Promise.resolve(),sdkPromise;
const configured=!!(authConfig.url&&authConfig.publishableKey);
function loadScript(url){
 return new Promise((ok,fail)=>{let script=document.createElement('script');script.src=url;script.onload=ok;script.onerror=fail;document.head.append(script)})
}
function sdk(){
 if(window.puter?.auth)return Promise.resolve();
 return sdkPromise||=loadScript('https://js.puter.com/v2/').catch(e=>{sdkPromise=null;throw e})
}
async function supa(){
 if(!client){
 await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js');
 client=window.supabase.createClient(authConfig.url,authConfig.publishableKey,{auth:{flowType:'pkce',storageKey:'nihongo-oauth'}})
 }
 return client
}
async function cloudStart(user,provider){
 let remote=null;
 if(provider==='puter')remote=await puter.kv.get('kaku.progress.v1');
 else{
 const result=await client.from('kaku_progress').select('progress').eq('id',user).maybeSingle();
 if(result.error)throw result.error;remote=result.data?.progress
 }
 let key=dbKey+'.'+provider+'.'+user;
 let own=readLocal(key);
 backend=provider;cloudUser=user;localKey=key;
 db=(own&&own.updated>(remote?.updated||0)?own:remote)||own||blank();
 localStorage.setItem(localKey,JSON.stringify(db));
 localStorage.setItem(dbKey+'.auth',provider);
 if(own&&own.updated>(remote?.updated||0))cloudSave();
 if(modal.open)modal.close();header();if(['home','progress'].includes(page))render();
 if(!db.name)nickname()
}
function cloudSave(){
 if(!cloudUser)return;
 let id=cloudUser,data=JSON.parse(JSON.stringify(db)),provider=backend;
 pendingUpload=pendingUpload.then(async()=>{
 if(cloudUser!==id)return;
 if(provider==='puter')await puter.kv.set('kaku.progress.v1',data);
 else{let {error}=await client.from('kaku_progress').upsert({id,progress:data});if(error)throw error}
 }).catch(()=>notice('Lokaal opgeslagen. Synchronisatie is nog niet gelukt.'))
}
async function restoreLogin(){
 try{
 let prev=localStorage.getItem(dbKey+'.auth');
 if(configured&&(prev==='supabase'||location.search.includes('code='))){
 let api=await supa(),{data,error}=await api.auth.getUser();
 if(error)throw error;if(data.user)await cloudStart(data.user.id,'supabase')
 }else if(prev==='puter'){
 await sdk();if(puter.auth.isSignedIn())await cloudStart((await puter.auth.getUser()).uuid,'puter')
 }
 }catch{notice('Je cloudprofiel kon niet worden geladen. Meld je opnieuw aan.')}
}
function account(){
 if(cloudUser){
 dialog(`<h2>Je profiel</h2><p>${esc(db.name)} · ${backend==='puter'?'Puter':'Google / Apple'}</p>${btn('nickname',I('PenLine')+'Bijnaam wijzigen','outline')}${btn('logout',I('LogOut')+'Uitloggen','link')}`);return}
 dialog(`<h2>Inloggen bij Kaku</h2><p>Bewaar je voortgang en je streak op verschillende apparaten.</p>
 ${configured?btn('google','Doorgaan met Google','outline')+btn('apple','Doorgaan met Apple','outline'):'<small>Rechtstreeks inloggen met Google en Apple is nog niet ingesteld. Je kunt wel een Puter-account koppelen.</small>'}
 ${btn('connect',I('Cloud')+'Inloggen via Puter','primary full')}
 ${btn('nickname',db.name?'Bijnaam wijzigen':'Lokaal profiel maken','outline')}
 ${btn('guest','Doorgaan als gast','link')}
 <small>Een lokaal profiel en een online profiel hebben elk hun eigen voortgang.</small>`)
}
function nickname(){
 dialog(`<h2>${db.name?'Je profiel':'Kies een bijnaam'}</h2><p>${cloudUser?'Je voortgang wordt aan je account gekoppeld.':'Je voortgang blijft in deze browser op dit apparaat.'}</p><label for="nick">Bijnaam</label><input id="nick" autocomplete="nickname" maxlength="20" placeholder="Je naam" value="${esc(db.name)}">${btn('saveNick','Opslaan'+arrow,'primary full')}`);
 $('#nick').focus()
}
function setName(){
 let name=$('#nick').value.trim();if(!name){$('#nick').focus();return}
 db.name=name;db.guest=false;save();modal.close();header();if(page==='home')render()
}
async function connectDialog(ai=false){
 dialog(`<h2>${ai?'Vrij verhaal met AI':'Puter koppelen'}</h2><p>${ai?'Puter ontvangt je onderwerp om een verhaal te maken. Dit gebruikt je Puter-tegoed. Je Kaku-profiel blijft apart.':'Je bijnaam en resultaten worden opgeslagen in je Puter-account. Je kunt daar de beschikbare inlogmethoden kiezen.'}</p><small>Controleer je tegoed en eventuele kosten bij Puter.</small>${btn(ai?'aiLogin':'puterLogin','Verbinden…','primary full','disabled')}${btn('close','Annuleren','link')}`);
 let b=modal.querySelector('.primary');
 try{await sdk();b.textContent='Doorgaan naar Puter';b.disabled=false}catch{b.textContent='Puter niet bereikbaar';}
}
async function accountAction(a){
 try{
 if(a==='nickname')nickname();
 if(a==='saveNick')setName();
 if(a==='connect')connectDialog();
 if(a==='puterLogin'||a==='aiLogin'){
 let login=puter.auth.isSignedIn()?Promise.resolve():puter.auth.signIn({attempt_temp_user_creation:false});
 modal.close();await login;
 if(!puter.auth.isSignedIn())throw Error();
 if(a==='aiLogin'){if(page==='read')generate()}
 else await cloudStart((await puter.auth.getUser()).uuid,'puter')
 }
 if(configured&&['google','apple'].includes(a)){
 let api=await supa();
 let {error}=await api.auth.signInWithOAuth({provider:a,options:{redirectTo:location.origin+location.pathname}});if(error)throw error
 }
 if(a==='logout'){
 await pendingUpload;if(backend==='puter')await puter.auth.signOut();else await client.auth.signOut();
 localStorage.removeItem(dbKey+'.auth');cloudUser=null;backend='';localKey=dbKey;db=readLocal(dbKey)||blank();
 modal.close();go('home',true)
 }
 }catch{if(modal.open)modal.close();notice('Koppeling niet voltooid. Controleer je verbinding en sta pop-ups toe.')}
}
