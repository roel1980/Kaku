'use strict';
function library(){
 const books=Object.values(db.books||{}).filter(Boolean).sort((a,b)=>b.created-a.created);
 return `<h1 class="pageTitle">Mijn verhalen</h1><div class="shelf">
 ${btn('add','<span aria-hidden="true">+</span> Verhaal toevoegen','panel newBook')}
 ${books.map(b=>`<div class="panel cover">${btn('openBook',`<span class="tile">${I('BookOpen')}</span><strong>${esc(b.title)}</strong><span class="excerpt" lang="ja">${esc(b.text.slice(0,90))}</span>`,'','data-id="'+esc(b.id)+'"')}${btn('trash',I('Trash2'),'round',`data-id="${esc(b.id)}" aria-label="Verwijder ${esc(b.title)}"`)}</div>`).join('')}</div>
 ${cloudUser?'':'<p class="foot">Je verhalen staan in deze browser. Log in met Google om ze in je account te bewaren.</p>'}`
}
function addForm(){
 return `<section class="panel setup import">${btn('read',I('ArrowLeft')+'Mijn verhalen','link')}<h1>Voeg een verhaal toe</h1>
 <label for="title">Titel</label><input id="title" maxlength="120" placeholder="Geef je verhaal een titel">
 <label for="text">Japanse tekst</label><textarea id="text" lang="ja" spellcheck="false" rows="10" placeholder="Plak hier je Japanse tekst"></textarea>
 <p role="alert" id="importError"></p>${btn('storeBook','Verhaal toevoegen'+arrow,'primary full')}</section>`
}
function storeBook(){
 const title=$('#title').value.trim(),text=$('#text').value.trim().replace(/\r\n?/g,'\n');
 function error(id,msg){$('#importError').textContent=msg;$(id).focus()}
 if(!title)return error('#title','Geef je verhaal een titel.');
 const jp=text.match(/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]/gu)?.length||0;
 if(!jp||jp*2<(text.match(/\p{L}/gu)||[]).length||(!/[ぁ-ゖァ-ヺ]/u.test(text)&&jp>12))
 return error('#text','Plak een verhaal in het Japans. Kaku vertaalt geen andere talen.');
 const id=crypto.randomUUID(),books={...db.books,[id]:{id,title,text,created:Date.now()}};
 if(new Blob([JSON.stringify(books)]).size>780000||new Blob([JSON.stringify({...db,books})]).size>920000)return error('#text','Je bibliotheek heeft te weinig ruimte. Kort de tekst in of verwijder eerst een ander verhaal.');
 db.books=books;save();openBook(id)
}
function removeBook(id){
 dialog(`<h2>Verhaal verwijderen?</h2><p>‘${esc(db.books[id].title)}’ verdwijnt uit je bibliotheek.</p><div class="row">${btn('close','Annuleren','outline')}${btn('confirmed','Verwijderen','primary',`data-id="${esc(id)}"`)}</div>`)
}
function confirmRemove(id){
 modal.close();db.books[id]=null;save();render()
}
let readings,loading,words;
async function loadReadings(){
 const parts=await Promise.all(Array.from({length:7},async(_,i)=>{
 const response=await fetch('kana'+i+'.bin');
 if(!response.ok)throw Error('Woordenlijst niet bereikbaar');
 return response.arrayBuffer()
 }));
 const stream=new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));
 const data=await new Response(stream).text();
 readings=new Map(data.split('\n').map(line=>line.split(' ')))
}
const meanings=new Map(lessons.map(x=>[x[2],x[4]]));
for(const pair of `は onderwerp
を lijdend voorwerp
に naar, op, aan
と en, met
が onderwerp, maar
の van
で in, met, door
も ook
から vanaf, omdat
まで tot
へ naar
や en onder andere
か vraagpartikel
ね hè
よ nadruk
た verleden tijd
だ zijn
です zijn (beleefd)
ます beleefde uitgang
いる er zijn (levend)
ある er zijn, hebben
い  zijn (werkwoordstam)
ない niet
する doen
し doen (werkwoordstam)
小さな klein
大きな groot
昔 vroeger
むかし vroeger
ある日 op een dag
ところ plek
おじいさん oude man, opa
おばあさん oude vrouw, oma
猫 kat
ねこ kat
犬 hond
鳥 vogel
魚 vis
私 ik
僕 ik
わたし ik
彼 hij
彼女 zij
友達 vriend(in)
子供 kind
男の子 jongen
女の子 meisje
名前 naam
日本 Japan
日本語 Japans
東京 Tokio
今日 vandaag
明日 morgen
昨日 gisteren
毎日 elke dag
朝 ochtend
夜 nacht
海 zee
空 lucht, hemel
青い blauw
白い wit
黒い zwart
赤い rood
美しい mooi
優しい vriendelijk
静か rustig
好き leuk vinden
家 huis
町 stadje
村 dorp
森 bos
駅 station
電車 trein
本 boek
物語 verhaal
飲みました dronk, heeft gedronken
飲んだ dronk, heeft gedronken
置 neerzetten, neerleggen (置く)
置い neerzetten, neerleggen (置く)
置いて neerleggen, neerzetten
置いてあった lag er of stond er (was neergelegd of neergezet)
置いてあった。 Het was daar neergelegd of neergezet.
学校 school
ご飯 maaltijd, rijst
食べ eten
行っ gaan
行き gaan
見 kijken, zien
帰っ teruggaan
歩い lopen
読ん lezen
住ん wonen
寝 slapen
走っ rennen
遊ん spelen
言っ zeggen
そして en toen
でも maar
この deze
その die
これ dit
それ dat
ここ hier
そこ daar
とても erg
ありがとう bedankt`.split('\n')){
 const i=pair.indexOf(' ');meanings.set(pair.slice(0,i),pair.slice(i+1).trim())
}
function openBook(id){
 story=db.books[id];opt.ruby=false;
 words=[];
 // Keep line breaks outside the speech spans so blank lines stay silent.
 story={...story,bodyHTML:story.text.split('\n').map(spokenParagraph).join('\n')};
 go('reader',true);
 if(!loading)loading=loadReadings().catch(err=>{loading=null;throw err});
 loading.catch(()=>{})
}
function reader(){
 return `<div class="book"><section class="panel readerbox"><div class="topline">${btn('read',I('ArrowLeft')+' Verhalen','link')}${btn('furigana',I('Eye')+' Furigana','outline','aria-pressed="false"')}</div>
 <h1>${esc(story.title)}</h1>${speakerControls()}<article lang="ja">${story.bodyHTML}</article>
 <div class="bottom">${btn('read','Mijn verhalen','link')}${btn('turn','Gelezen'+I('Check'),'primary')}</div></section>
 <div class="translationRail"><aside class="panel translations"><h2>${I('Languages')} Vertaling</h2><div id="translation" aria-live="polite"><p>Tik op een woord of selecteer een zin voor de uitspraak en de Nederlandse vertaling.</p></div><small>Voor online vertaling deelt Kaku je selectie en zo nodig de basisvorm met MyMemory.</small></aside></div></div>`
}
async function toggleRuby(){
 const button=$('[data-action=furigana]');
 if(!readings){
 button.disabled=true;button.textContent='Even laden…';
 try{await (loading??=loadReadings())}catch{loading=null;notice('Furigana laden mislukt. Probeer het opnieuw.');return}
 finally{button.disabled=false;button.innerHTML=I('Eye')+' Furigana'}
 }
 if(!button.isConnected)return;
 opt.ruby=!opt.ruby;
 button.setAttribute('aria-pressed',String(opt.ruby));
 $('article').classList.toggle('ruby',opt.ruby);
 for(const el of $$('.word')){
 const w=words[el.dataset.i];
 if(!/[一-龯々]/.test(w))continue;
 // Read ahead inside this sentence without including ruby text or changing speech offsets.
 let after='';
 for(let next=el.nextSibling;next&&after.length<16;next=next.nextSibling){
  after+=next.nodeType===3?next.data:words[next.dataset.i]
 }
 el.innerHTML=opt.ruby?pronounce(w,after):esc(w)
 }
}
const segmentWords=new Intl.Segmenter('ja',{granularity:'word'});
// The Japanese segmenter can split 置いて into 置 / い / て.
// Recover the stem from the dictionary form, keeping kana outside the ruby.
function verbReading(word,after,verb){
 const match=/^([一-龯々]+)([ぁ-ゖ]*)$/.exec(word);
 if(!match)return;
 const [,stem,kana]=match,tail=kana+after;
 if(verb?.base==='来る')return (/^来(る|れ)/.test(verb.form)?'く':/^来(な|よ|ら|さ)/.test(verb.form)?'こ':'き')+kana;
 if(verb?.base.startsWith(stem)){
 const suffix=verb.base.slice(stem.length),reading=readings.get(verb.base);
 if(suffix&&/^[ぁ-ゖ]+$/.test(suffix)&&reading?.endsWith(suffix))return reading.slice(0,-suffix.length)+kana
 }
 if(stem==='置'&&(!kana||/^[いかきくけこ]/.test(tail)))return 'お'+kana;
 if(stem==='行'||!/^い[てただで]/.test(tail))return;
 const ending=/^い[でだ]/.test(tail)?'ぐ':'く';
 const base=readings.get(stem+ending);
 if(base?.endsWith(ending))return base.slice(0,-1)+kana
}
function pronounce(text,after=''){
 const byStart=new Map(japaneseVerbs.find(text+after).map(v=>[v.start,v]));
 let output='';
 for(const {segment:w,index} of segmentWords.segment(text)){
 const explicit=/^[（(]([ぁ-ゖー]+)[）)]/.exec(text.slice(index+w.length));
 const following=text.slice(index+w.length,index+w.length+3)+after;
 const pronunciation=explicit?.[1]||verbReading(w,following,byStart.get(index))||readings.get(w);
 if(pronunciation)output+=annotate(w,pronunciation,true);
 else for(const ch of w)output+=annotate(ch,readings.get(ch),true)
 }
 return output
}
const memo=new Map();
let lookup;
async function translateSelection(text,signal){
 if(meanings.has(text))return meanings.get(text);
 if(memo.has(text))return memo.get(text);
 const url=new URL('https://api.mymemory.translated.net/get');
 url.searchParams.set('q',text);url.searchParams.set('langpair','ja|nl');
 const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
 if(!res.ok)throw Error('offline');
 const data=await res.json(),result=data.responseData?.translatedText;
 if(data.quotaFinished||Number(data.responseStatus)===429)throw Error('limit');
 if(Number(data.responseStatus)!==200||!result)throw Error('unavailable');
 const decoded=result.replace(/&#(x[\da-f]+|\d+);/gi,(_,code)=>String.fromCodePoint(code[0]==='x'?parseInt(code.slice(1),16):Number(code))).replaceAll('&quot;','"').replaceAll('&amp;','&');
 if(memo.size>=100)memo.delete(memo.keys().next().value);
 memo.set(text,decoded);
 return decoded
}
function showCard(panel,ja,nl){
 if(!panel.isConnected||!nl?.trim())return;
 const card={side:'read',ja,nl};
 panel.insertAdjacentHTML('beforeend',addCardButton(card));
 panel.lastElementChild.cardData=card
}
async function explain(text){
 if(!text)return;
 lookup?.abort();
 const request=lookup=new AbortController(),panel=$('#translation');
 panel.innerHTML='<div lang="ja" class="selectedText"></div><p class="dutch">Vertalen…</p>';
 panel.scrollTop=0;
 const source=panel.firstChild,target=panel.lastChild;
 source.textContent=text;
 const verbs=japaneseVerbs.find(text);
 const bases=[...new Set(verbs.map(v=>v.base))];
 const single=verbs.length===1&&verbs[0].form===text.replace(/[。！？!?、.]+$/u,'').trim();
 const entries=bases.map(base=>{
 const block=document.createElement('div');
 block.className='verbBase';
 block.innerHTML='<b>Basisvorm</b><div class="selectedText" lang="ja"></div><span></span>';
 panel.append(block);
 const label=block.querySelector('[lang]'),gloss=block.lastChild;
 label.textContent=base;
 gloss.textContent=japaneseVerbs.local.get(base)||'';
 return {base,label,gloss}
 });
 (loading??=loadReadings()).then(()=>{
 source.innerHTML=pronounce(text);
 for(const entry of entries)entry.label.innerHTML=pronounce(entry.base)
 }).catch(()=>{loading=null;if(source.isConnected)notice('Furigana laden mislukt. Tik opnieuw op de tekst.')});
 const entry=single?entries[0]:null;
 if(entry?.gloss.textContent)showCard(panel,entry.base,entry.gloss.textContent);
 const timeout=setTimeout(()=>request.abort(),15000);
 try{
 const parts=[];
 for(const sentence of text.split(/(?<=[。！？])|\n/u)){
 if(!sentence.trim())continue;
 if(new Blob([sentence]).size>500)throw Error('length');
 const last=parts.length-1;
 if(last>=0&&new Blob([parts[last],sentence]).size<=500)parts[last]+=sentence;
 else parts.push(sentence)
 }
 const translations=[];
 for(const part of parts){
 if(request.signal.aborted)throw Error();
 translations.push(await translateSelection(part,request.signal))
 }
 target.textContent=translations.join(' ');
 if(!entry)showCard(panel,text,target.textContent);
 else if(!entry.gloss.textContent&&panel.isConnected&&!request.signal.aborted){
 try{
 const nl=await translateSelection(entry.base,request.signal);
 entry.gloss.textContent=nl;
 showCard(panel,entry.base,nl)
 }catch{
 entry.gloss.textContent='Betekenis niet beschikbaar. Tik opnieuw op het werkwoord.'
 }
 }
 }catch(error){
 target.textContent=error.message==='length'?'Deze zin is te lang voor de vertaaldienst. Selecteer een korter fragment.':error.message==='limit'?'De gratis vertaallimiet is bereikt. Probeer het later opnieuw.':'Vertalen lukt nu niet. Controleer je verbinding en probeer het opnieuw.';
 if(error.message!=='length'){
 const retry=document.createElement('button');retry.className='link';retry.textContent='Opnieuw proberen';
 retry.onclick=()=>explain(text);target.after(retry)
 }
 }finally{clearTimeout(timeout)}
}
function bindReader(){
 bindSpeaker();
 const rail=$('.translationRail'),panel=$('.translations');
 // Anchor to the viewport after the rail reaches the top, even in standalone Safari.
 const pin=()=>{
  const rect=rail.getBoundingClientRect();
  const fixed=innerWidth>700 && rect.top<=parseFloat(getComputedStyle(panel).top);
  panel.style.setProperty('--rail-top',Math.max(0,rect.top)+'px');
  if(fixed){
   panel.style.left=rect.left+'px';
   panel.style.width=rect.width+'px'
  }else if(panel.classList.contains('pinned')){
   panel.style.removeProperty('left');
   panel.style.removeProperty('width')
  }
  panel.classList.toggle('pinned',fixed)
 };
 const size=new ResizeObserver(pin);
 size.observe(rail);
 window.addEventListener('scroll',pin,{passive:true});
 window.addEventListener('resize',pin);
 const stopSpeech=stopReader;
 stopReader=()=>{
  size.disconnect();
  window.removeEventListener('scroll',pin);
  window.removeEventListener('resize',pin);
  stopSpeech?.()
 };
 memo.clear();
 const show=e=>{
 const el=e.target.closest('.word');if(!el||!getSelection().isCollapsed)return;
 clearTimeout(transTimer);
 const sentence=el.closest('.sentence'),offset=Number(el.dataset.offset);
 const range=document.createRange();range.selectNodeContents(sentence);
 const verb=japaneseVerbs.find(plainSelection(range,false)).find(v=>v.start<=offset&&offset<v.end);
 $$('.word.focus').forEach(w=>w.classList.remove('focus'));
 if(verb){
 for(const w of sentence.querySelectorAll('.word')){
 if(+w.dataset.offset>=verb.start&&+w.dataset.offset<verb.end)w.classList.add('focus')
 }
 explain(verb.form)
 }else{el.classList.add('focus');explain(words[el.dataset.i])}
 };
 $('article').onclick=show;
 $('article').onkeydown=e=>{if(e.key==='Enter')show(e)}
}
function plainSelection(range,trim=true){
 const fragment=range.cloneContents();
 fragment.querySelectorAll('rt,rp').forEach(n=>n.remove());
 return trim?fragment.textContent.trim():fragment.textContent
}
document.addEventListener('selectionchange',()=>{
 clearTimeout(transTimer);
 transTimer=setTimeout(()=>{
 const sel=getSelection(),article=$('article');
 if(!article||!sel.rangeCount||sel.isCollapsed||!article.contains(sel.anchorNode)||!article.contains(sel.focusNode))return;
 const text=plainSelection(sel.getRangeAt(0));
 $$('.word.focus').forEach(w=>w.classList.remove('focus'));
 if(text)explain(text)
 },550)
});
function readDone(){
 return `<section class="panel summary center"><span class="tile">${I('BookOpen')}</span><h1>Verhaal uitgelezen</h1><p>${esc(story.title)}</p>${btn('read','Mijn verhalen'+arrow,'primary')}${btn('home','Naar overzicht','link')}</section>`
}
