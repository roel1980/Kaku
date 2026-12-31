'use strict';
// The live index already names the version of each script and stylesheet.
// Compare it with the document we actually opened, including on iPad resume.
window.kakuUpdates=(()=>{
 const button=document.getElementById('updateReady');
 const screens=new Set(['home','write','read','flash','progress']);
 let available=false,checking=false,opening=false,lastCheck=0;
 function versions(doc){
 const files=new Map();
 for(const el of doc.querySelectorAll('script[src],link[rel="stylesheet"]')){
 const url=new URL(el.getAttribute('src')||el.getAttribute('href'),location.href);
 files.set(url.pathname,Number(url.searchParams.get('v')||0))
 }
 return files
 }
 const installed=versions(document);
 const current=Number(document.documentElement.dataset.release);
 function newer(html){
 const doc=new DOMParser().parseFromString(html,'text/html');
 const release=Number(doc.documentElement.dataset.release);
 if(!Number.isSafeInteger(release)||release<current||!doc.querySelector('script[src]'))return false;
 if(release>current)return true;
 for(const [path,v] of versions(doc)){
 if(v>(installed.get(path)??-1))return true
 }
 return false
 }
 async function latest(){
 const url=new URL('index.html',location.href);
 url.searchParams.set('check',Date.now());
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
 try{
 const response=await fetch(url,{cache:'no-store',signal:controller.signal,redirect:'error'});
 if(!response.ok)throw Error('offline');
 return newer(await response.text())
 }finally{clearTimeout(timeout)}
 }
 function display(){
 button.hidden=!available||!screens.has(page)
 }
 async function check(){
 if(document.hidden||checking||available||!navigator.onLine||location.protocol==='file:')return;
 if(Date.now()-lastCheck<60000)return;
 lastCheck=Date.now();checking=true;
 try{
 available=await latest();
 display()
 }catch{lastCheck=0}finally{checking=false}
 }
 button.onclick=async()=>{
 if(!available||opening||!screens.has(page))return;
 const from=page;
 opening=true;button.disabled=true;
 button.querySelector('span').textContent='Update openen…';
 let timeout;
 try{
 // Let the last profile write finish, keeping the button usable if sync stalls.
 const synced=await Promise.race([pendingUpload.then(()=>true),
 new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),8000)})]);
 if(!synced){notice('Je voortgang wordt nog opgeslagen. Probeer het straks opnieuw.');return}
 if(!await latest())throw Error('unavailable');
 // A slow connection must never interrupt a newly started exercise or draft.
 if(from!==page||modal.open||document.hidden)return;
 const url=new URL(location.href);
 url.searchParams.set('kakuUpdate',Date.now());
 url.searchParams.set('kakuPage',from);
 location.replace(url.href)
 }catch{notice('Update niet bereikbaar. Probeer het straks opnieuw.')}
 finally{
 clearTimeout(timeout);opening=false;button.disabled=false;
 button.querySelector('span').textContent='Update beschikbaar · Tik om te openen'
 }
 };
 function start(){
 const url=new URL(location.href);
 if(url.searchParams.has('kakuUpdate')){
 const from=url.searchParams.get('kakuPage');
 if(screens.has(from))page=from;
 url.searchParams.delete('kakuUpdate');
 url.searchParams.delete('kakuPage');
 history.replaceState(history.state,'',url.href)
 }
 button.insertAdjacentHTML('afterbegin',I('Download'));
 window.addEventListener('pageshow',check);
 window.addEventListener('online',check);
 document.addEventListener('visibilitychange',check);
 setInterval(check,5*60*1000);
 check()
 }
 return {start,display}
})();
