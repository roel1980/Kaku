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
 <div class="translationRail"><aside class="panel translations"><h2>${I('Languages')} Vertaling<button type="button" class="link" style="margin-left:auto;font-size:13px;letter-spacing:normal" id="localJapanese">Lokale AI</button></h2><div id="translation" aria-live="polite"><p>Tik op een woord of selecteer een zin voor de uitspraak en de Nederlandse vertaling.</p></div></aside></div></div>`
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
 renderRuby()
}
function renderRuby(){
 for(const sentence of $$('.sentence')){
 const context=opt.ruby?sentenceContext(sentence):null;
 for(const el of sentence.querySelectorAll('.word')){
 const w=words[el.dataset.i];
 if(!/[一-龯々]/.test(w))continue;
 el.innerHTML=opt.ruby?pronounce(w,context,+el.dataset.offset):esc(w)
 }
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
 const suffix=verb.base.slice(stem.length),reading=verb.baseKana||readings.get(verb.base);
 if(suffix&&/^[ぁ-ゖ]+$/.test(suffix)&&reading?.endsWith(suffix))return reading.slice(0,-suffix.length)+kana
 }
 if(stem==='置'&&(!kana||/^[いかきくけこ]/.test(tail)))return 'お'+kana;
 if(stem==='行'||!/^い[てただで]/.test(tail))return;
 const ending=/^い[でだ]/.test(tail)?'ぐ':'く';
 const base=readings.get(stem+ending);
 if(base?.endsWith(ending))return base.slice(0,-1)+kana
}
// Offsets correspond to the original text in spokenParagraph (without ruby).
function readingContext(text){
 const verbs=japaneseVerbs.find(text).filter(v=>v.form!=='初めて');
 for(const v of verbs){
 const left=text.slice(0,v.start).split(/[。！？、\n]/).pop();
 if(v.base==='降る'&&v.form.startsWith('降り')&&!/(?:雨|雪|霜|ひょう|雹|あられ)/.test(left)&&/(?:駅|電車|バス|車|タクシー|ここで|そこで|次で|階で|を$)/.test(left))v.base='降りる';
 if(v.base==='割る'){v.baseKana='わる';v.gloss='breken, stukmaken'}
 if(v.base==='描く'&&/(?:絵|漫画|似顔絵|イラスト)を/.test(left)){v.baseKana='かく';v.gloss='tekenen'}
 if(v.base==='開く'){
 if(/を[^をがは]*$/.test(left)){v.baseKana='ひらく';v.gloss=/(?:会議|会合|式)を/.test(left)?'organiseren':'openen'}
 else if(/(?:店|ドア|窓|扉|門|図書館|銀行|コンビニ|スーパー|博物館)/.test(left))v.baseKana='あく'
 }
 }
 return {text,verbs,byStart:new Map(verbs.map(v=>[v.start,v])),hints:learnedReadings.get(text)}
}
function sentenceContext(sentence){return readingContext(sentenceText(sentence))}
const smallNumbers='一二三四五六七八九十';
const minuteReadings=['いっぷん','にふん','さんぷん','よんぷん','ごふん','ろっぷん','ななふん','はっぷん','きゅうふん','じゅっぷん'];
// Resolve a word where it occurs. Intl.Segmenter can include particles in
// a token (後に) while a manual selection can cover just the kanji (後).
function wordSense(word,text,start){
 const before=text.slice(Math.max(0,start-24),start);
 const after=text.slice(start+word.length,start+word.length+24);
 const explicit=/^[（(]([ぁ-ゖー]+)[）)]/.exec(after);
 if(explicit&&/^[一-龯々]+$/.test(word))return {kana:explicit[1]};
 if(/^後[にで]?$/.test(word)){
 const particle=word.slice(1);
 if(!particle){
 if(after.startsWith('ろ'))return {kana:'うし',nl:'achter'};
 if(after.startsWith('ほど'))return {kana:'のち',nl:'later'};
 if(/^[半輩者方期悔退]/.test(after))return {kana:'こう'};
 if(before.endsWith('午'))return {kana:'ご',nl:'middag (午後)'};
 if(before.endsWith('最'))return {kana:'ご',nl:'het laatste (最後)'};
 if(before.endsWith('今'))return {kana:'ご',nl:'vanaf nu (今後)'};
 }
 if(before.endsWith('その'))return {kana:'ご'+particle,nl:'daarna'};
 if(/[のただ]$/.test(before))return {kana:'あと'+particle,nl:'na, erna'};
 if(/(?:秒|分|時間|日|週間?|月|年|日間|月間|年間)$/.test(before))
 return {kana:'ご'+particle,nl:'later'};
 if(/[一-龯々]$/.test(before))
 return {kana:'ご'+particle,nl:'na, erna'};
 if(!particle&&after.startsWith('日'))return {kana:'ご',nl:'op een latere dag (後日)'};
 if(!particle&&/^[一二三四五六七八九十何0-9０-９]/.test(after))return {kana:'あと',nl:'nog'};
 if(!before||/[、。「」！？\sはをがもでにと]$/.test(before)||particle==='で'){
 if(particle==='に'||after.startsWith('に'))return {kana:'のち'+particle,nl:'later'};
 return {kana:'あと'+particle,nl:'later, daarna'}
 }
 }
 // A duration and a numbered period have different meanings as well as readings.
 const hours=/^([一二三四五六七八九十]|[0-9０-９]+)時間(目の)?後[にで]?$/.exec(word);
 if(hours){
 const n=smallNumbers.indexOf(hours[1])+1||hours[1].normalize('NFKC');
 return {nl:hours[2]?'na het '+n+'e lesuur':n+' uur later'}
 }
 if(word==='何時'&&/^(?:に|から|まで|です|だ|ごろ|頃)/.test(after))return {kana:'なんじ',nl:'hoe laat'};
 if(word==='何'){
 if(/^(?:です|でし|だ|の|時|分|年|月|日|歳|回|個|本|枚|階|番)/.test(after))return {kana:'なん',nl:'wat'};
 if(/^[をがもか]/.test(after))return {kana:'なに',nl:'wat'}
 }
 if(word==='方'){
 if(/(?:の|た|だ|ない|る)$/.test(before)&&/^が(?:いい|良|よい|好き|高|安|早|速|大き|小さ|多|少)/.test(after))
 return {kana:'ほう',nl:'de kant, de optie'};
 if(/(?:あの|この|その|どの)$/.test(before))return {kana:'かた',nl:'persoon (beleefd)'}
 }
 if(word==='一日'&&/(?:[一二三四五六七八九十0-9０-９]月|今月|来月|先月)の?$/.test(before))
 return {kana:'ついたち',nl:'de eerste dag van de maand'};
 if(word==='人'&&/(?:日本|中国|外国|韓国|アメリカ|フランス|オランダ|イギリス|ドイツ)$/.test(before))
 return {kana:'じん',nl:'iemand uit dat land'};
 if(word==='空'&&/^(?:っぽ|にする|にした|になった|になる)/.test(after))
 return {kana:'から',nl:'leeg'};
 if(word==='目'&&/[一二三四五六七八九十何0-9０-９](?:時間|日|回|週|年|人|番|枚|本|個)$/.test(before))
 return {kana:'め',nl:'geeft de volgorde aan (…e)'};
 if(word==='時間'&&after.startsWith('目'))return {kana:'じかん',nl:'lesuur'};
 if(word.endsWith('分')&&after.startsWith('後')){
 const n=smallNumbers.indexOf(word[0]);
 if(word.length===2&&n>=0)return {kana:minuteReadings[n],nl:(n+1)+(n===0?' minuut':' minuten')};
 if(word==='分'&&/[一二三四五六七八九十0-9０-９]$/.test(before))
 return {kana:/[一三四六八十013468０１３４６８]$/.test(before)?'ぷん':'ふん',nl:'minuut'}
 }
}
// The reader and both speech paths must choose the same contextual reading.
// Local voices can start before the dictionary has finished downloading.
const learnedReadings=new Map();
let readingRevision=0;
function contextualKana(word,context,pos){
 const sense=wordSense(word,context.text,pos);
 if(sense?.kana)return sense.kana;
 const hint=context.hints?.get(pos);
 if(hint?.word===word)return hint.kana;
 if(readings){
 const end=pos+word.length;
 return verbReading(word,context.text.slice(end,end+16),context.byStart.get(pos))
 }
}
function pronounce(text,context=readingContext(text),start=0){
 let output='';
 for(const {segment:w,index} of segmentWords.segment(text)){
 const pos=start+index;
 const pronunciation=contextualKana(w,context,pos)||readings.get(w);
 if(pronunciation)output+=annotate(w,pronunciation,true);
 else{
 let offset=pos;
 for(const ch of w){
 output+=annotate(ch,wordSense(ch,context.text,offset)?.kana||readings.get(ch),true);
 offset+=ch.length
 }
 }
 }
 return output
}
const memo=new Map();
let lookup,lastSelection;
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
function showCard(panel,ja,nl,kana){
 if(!panel.isConnected||!nl?.trim())return;
 const card={side:'read',ja,nl};
 if(kana)card.kana=kana;
 panel.insertAdjacentHTML('beforeend',addCardButton(card));
 panel.lastElementChild.cardData=card
}
// Dutch singular past and imperative. A dot marks the insertion point
// for "alsjeblieft" in separable verbs.
const dutchForms=new Map(`来る kwam kom
言う zei zeg
行く ging ga
見る zag kijk
見せる liet.zien laat.zien
飲む dronk drink
食べる at eet
読む las lees
書く schreef schrijf
聞く luisterde luister
話す praatte praat
帰る ging.naar_huis ga.naar_huis
勉強する studeerde studeer
する deed doe
置く legde.neer leg.neer
待つ wachtte wacht
買う kocht koop
教える gaf.les geef.les
考える dacht.na denk.na
思う dacht denk
答える antwoordde antwoord
会う ontmoette ontmoet
寝る ging.naar_bed ga.naar_bed
起きる stond.op sta.op
働く werkte werk
遊ぶ speelde speel
走る rende ren
歩く liep loop
泳ぐ zwom zwem
立つ stond.op sta.op
座る ging.zitten ga.zitten
持つ hield.vast houd.vast
取る pakte pak
出る ging.naar_buiten ga.naar_buiten
出す haalde.eruit haal.eruit
入る kwam.binnen kom.binnen
入れる deed.erin doe.erin
開ける maakte.open maak.open
閉める deed.dicht doe.dicht
開く ging.open
閉まる ging.dicht
笑う lachte lach
泣く huilde huil
歌う zong zing
踊る danste dans
着く kwam.aan kom.aan
着る droeg draag
脱ぐ trok.uit trek.uit
使う gebruikte gebruik
作る maakte maak
料理する kookte kook
休む rustte.uit rust.uit
分かる begreep
知る kwam.te_weten
覚える onthield onthoud
忘れる vergat vergeet
習う leerde leer
借りる leende leen
貸す leende.uit leen.uit
返す gaf.terug geef.terug
送る stuurde stuur
売る verkocht verkoop
住む woonde woon
切る knipte knip
押す duwde duw
引く trok trek
洗う waste was
急ぐ haastte.zich haast.je
手伝う hielp.mee help.mee
探す zocht zoek
見つける vond vind
見つかる werd.gevonden
乗る stapte.in stap.in
降りる stapte.uit stap.uit
乗り換える stapte.over stap.over
飛ぶ vloog vlieg
渡る stak.over steek.over
渡す overhandigde overhandig
通る ging.voorbij ga.voorbij
出発する vertrok vertrek
出かける ging.de_deur_uit ga.de_deur_uit
止まる stopte stop
止める zette.stop zet.stop
始める begon begin
始まる begon
終わる eindigde
終える rondde.af rond.af
続く ging.door
続ける ging.door ga.door
なる werd word
できる kon
ある was.er
いる was.er
生きる leefde leef
生まれる werd.geboren
死ぬ stierf
壊れる ging.kapot
壊す maakte.kapot maak.kapot
直す repareerde repareer
折る vouwde vouw
貼る plakte plak
消す zette.uit zet.uit
つける zette.aan zet.aan
呼ぶ riep roep
拾う raapte.op raap.op
撮る fotografeerde fotografeer
調べる onderzocht onderzoek
決める besloot beslis
選ぶ koos kies
試す probeerde.uit probeer.uit
戻る keerde.terug keer.terug
動く bewoog beweeg
集める verzamelde verzamel
集まる kwam.bijeen kom.bijeen
頑張る deed.zijn_best doe.je_best
頼む verzocht verzoek
払う betaalde betaal
眠る sliep slaap
もらう ontving ontvang
あげる gaf geef
くれる gaf
やる deed doe
降る viel
咲く bloeide
吹く blies blaas
負ける verloor
勝つ won win
なくなる verdween
伝える bracht.over breng.over
置いておく legde.klaar leg.klaar`.split('\n').map(line=>{
 const [base,...forms]=line.split(' ');
 return [base,forms.map(x=>x.replaceAll('_',' '))]
}));
const verbAliases=new Map(Object.entries({くる:'来る',いく:'行く',いう:'言う',のむ:'飲む',たべる:'食べる',よむ:'読む',かく:'書く',みる:'見る',きく:'聞く',はなす:'話す'}));
function verbGloss(base){
 return ({ある:'er zijn (dingen)',いる:'er zijn (mensen of dieren)',置く:'neerleggen, neerzetten'})[base]||japaneseVerbs.local.get(verbAliases.get(base)||base)
}
function describeVerb({form,base,purpose,gloss},meaning){
 if(purpose)return base==='迎える'?'ophalen':meaning||'Werkwoordstam';
 const [past,command]=gloss?[]:dutchForms.get(verbAliases.get(base)||base)||[];
 const label=kind=>meaning?meaning+' ('+kind+')':kind;
 if(form===base)return meaning||'Basisvorm';
 if(form==='急いでください')return 'haast je alsjeblieft';
 if(form==='頑張ってください')return 'doe alsjeblieft je best';
 if(form==='置いてあった')return 'Het was daar neergelegd of neergezet.';
 if(form==='書いてあった')return 'Er stond geschreven.';
 if(form==='知っている'||form==='知っています')return 'weet';
 if(form==='知っていた'||form==='知っていました')return 'wist';
 if(form.endsWith('ください'))return command?(command.includes('.')?command.replace('.',' alsjeblieft '):command+' alsjeblieft'):label('beleefd verzoek');
 if(/[てで](いる|いた|いない|いなかった|います|いました|いません|いませんでした)$/.test(form)){
 const neg=/い(ない|なかった|ません|ませんでした)$/.test(form);
 const was=/た$/.test(form);
 return label((neg?'ontkennend, ':'')+(was?'voortdurende handeling of toestand in het verleden':'voortdurende handeling of toestand'))
 }
 if(/[てで](ある|あった|あります|ありました)$/.test(form))return label('resultaat van een eerdere handeling');
 if(/[てで]しま/.test(form))return label('afgerond of onbedoeld');
 if(/たくなかった$/.test(form))return label('wilde niet');
 if(/たくない$/.test(form))return label('wil niet');
 if(/たかった$/.test(form))return label('wilde');
 if(/たい$/.test(form))return label('wil graag');
 if(/なかった$|ませんでした$/.test(form))return past&&!past.includes('.')?past+' niet':label('ontkennend, verleden tijd');
 if(/ないで$|なくて$|ない$|ません$/.test(form))return label('ontkennend');
 if(/なければ$/.test(form))return label('als … niet');
 if(/ば$|[ただ]ら$/.test(form))return label('voorwaardelijk');
 if(/ながら$/.test(form))return label('terwijl');
 if(/[ただ]り$/.test(form))return label('voorbeeld uit een opsomming');
 if(/[ただ]$/.test(form))return past?past.replace('.',' '):label('verleden tijd');
 if(/[てで]$/.test(form))return label('te-vorm');
 if(/う$/.test(form))return label('voorstel of voornemen');
 return label('beleefde vorm')
}
// Only use a model reading if its okurigana match the selected spelling.
// A verb can span multiple browser tokens. Keep the kana after the first token.
function rememberReading(text,context,start,kana){
 const match=/^([一-龯々]+)([ぁ-ゖ]*)$/.exec(text);
 if(!match||!kana||!kana.endsWith(match[2])||kana.length<=match[2].length||kana.length>match[1].length*5+match[2].length)return;
 const token=segmentWords.segment(context.text).containing(start);
 if(!token||token.index!==start||!text.startsWith(token.segment)||!token.segment.startsWith(match[1]))return;
 const word=token.segment,reading=kana.slice(0,kana.length-(text.length-word.length));
 if(!reading||wordSense(word,context.text,start)?.kana)return;
 if(!context.hints){context.hints=new Map();learnedReadings.set(context.text,context.hints)}
 if(context.hints.get(start)?.kana===reading)return kana;
 context.hints.set(start,{word,kana:reading});readingRevision++;
 if(opt.ruby&&getSelection().isCollapsed){
 for(const el of $$('.word[data-offset="'+start+'"]')){
 if(words[el.dataset.i]===word&&sentenceText(el.closest('.sentence'))===context.text)
 el.innerHTML=annotate(word,reading,true)
 }
 }
 return kana
}
async function explain(text,context=readingContext(text),start=0){
 if(!text)return;
 lastSelection={text,sentence:context.text,start};
 const sense=wordSense(text,context.text,start);
 const contextVerb=context.byStart.get(start);
 lookup?.abort();
 const request=lookup=new AbortController(),panel=$('#translation');
 panel.innerHTML='<div lang="ja" class="selectedText"></div><p class="dutch">Vertalen…</p>';
 panel.scrollTop=0;
 const source=panel.firstChild,target=panel.lastChild;
 source.textContent=text;
 const verbs=contextVerb?.form===text?[contextVerb]:readingContext(text).verbs;
 const single=verbs.length===1&&verbs[0].form===text.replace(/[。！？!?、.]+$/u,'').trim();
 const word=single||[...segmentWords.segment(text)].length===1;
 const local=localJapanese.enabled;
 let analysis,entry,cardKana=sense?.kana;
 const renderSource=()=>{source.innerHTML=pronounce(text,context,start)};
 (loading??=loadReadings()).then(()=>{
 renderSource();
 if(entry&&!entry.kana)entry.label.innerHTML=pronounce(entry.base)
 }).catch(()=>{loading=null;if(source.isConnected)notice('Furigana laden mislukt. Tik opnieuw op de tekst.')});
 if(local){
 target.textContent='Zin analyseren…';
 try{
 analysis=await localJapanese.analyze(context.text,start,text,word,request.signal);
 if(request.signal.aborted||!target.isConnected)return;
 if(!sense?.kana&&analysis.kana&&!contextVerb?.baseKana){
 cardKana=rememberReading(text,context,start,analysis.kana);
 if(readings)renderSource()
 }
 }catch(error){
 if(request.signal.aborted||!target.isConnected)return;
 const note=document.createElement('small');
 note.textContent=localJapanese.failure(error).help+' Alleen het woordenboek is gebruikt.';
 panel.append(note)
 }
 }
 if(single){
 const v=verbs[0];
 // Accept an alternative lemma only when it can produce this exact inflection.
 const base=analysis?.base&&!v.baseKana&&!v.purpose&&japaneseVerbs.canInflect(analysis.base,v.form)?analysis.base:v.base;
 const useAI=analysis?.base===base;
 const kana=v.baseKana||(useAI?analysis.baseKana:undefined);
 const block=document.createElement('div');
 block.className='verbBase';
 block.innerHTML='<b>Basisvorm</b><div class="selectedText" lang="ja"></div><span></span>';
 panel.append(block);
 const label=block.querySelector('[lang]'),gloss=block.lastChild;
 label.innerHTML=kana?annotate(base,kana,true):readings?pronounce(base):esc(base);
 gloss.textContent=v.gloss||(useAI?analysis.baseNl:'')||verbGloss(base)||'';
 entry={base,label,gloss,kana}
 }
 if(analysis&&(!entry||entry.gloss.textContent)){
 target.textContent=sense?.nl||analysis.nl;
 if(entry)showCard(panel,entry.base,entry.gloss.textContent,entry.kana);
 else showCard(panel,text,target.textContent,cardKana);
 return
 }
 // Context-specific meanings must take precedence over the surface-form cache.
 if(!entry&&sense?.nl){
 target.textContent=sense.nl;
 showCard(panel,text,sense.nl,sense.kana);
 return
 }
 // Never ask translation memory to guess the meaning of an isolated inflection.
 if(entry){
 const meaning=entry.gloss.textContent;
 target.textContent=describeVerb(verbs[0],meaning);
 if(meaning){showCard(panel,entry.base,meaning,verbs[0].baseKana);return}
 }
 if(local){
 target.textContent=analysis?.nl||meanings.get(text)||'Geen lokale vertaling gevonden.';
 if(!entry&&meanings.has(text))showCard(panel,text,target.textContent,cardKana);
 const retry=document.createElement('button');retry.className='link';retry.textContent='Opnieuw proberen';
 retry.onclick=()=>explain(text,context,start);panel.append(retry);return
 }
 const timeout=setTimeout(()=>request.abort(),15000);
 try{
 if(entry){
 const nl=await translateSelection(entry.base,request.signal);
 if(request.signal.aborted||!target.isConnected)return;
 entry.gloss.textContent=nl;
 target.textContent=describeVerb(verbs[0],nl);
 showCard(panel,entry.base,nl);
 return
 }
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
 showCard(panel,text,target.textContent,sense?.kana);
 }catch(error){
 target.textContent=error.message==='length'?'Deze zin is te lang voor de vertaaldienst. Selecteer een korter fragment.':error.message==='limit'?'De gratis vertaallimiet is bereikt. Probeer het later opnieuw.':'Vertalen lukt nu niet. Controleer je verbinding en probeer het opnieuw.';
 if(error.message!=='length'){
 const retry=document.createElement('button');retry.className='link';retry.textContent='Opnieuw proberen';
 retry.onclick=()=>explain(text,context,start);target.after(retry)
 }
 }finally{clearTimeout(timeout)}
}
function bindReader(){
 bindSpeaker();
 localJapanese.status();
 $('#localJapanese').onclick=()=>localJapanese.setup(()=>{
 learnedReadings.clear();readingRevision++;
 if(opt.ruby)renderRuby();
 if(lastSelection&&page==='reader')explain(lastSelection.text,readingContext(lastSelection.sentence),lastSelection.start)
 });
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
  lookup?.abort();lastSelection=null;learnedReadings.clear();localJapanese.clear();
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
 const context=sentenceContext(sentence);
 const verb=context.verbs.find(v=>v.start<=offset&&offset<v.end);
 $$('.word.focus').forEach(w=>w.classList.remove('focus'));
 if(verb){
 for(const w of sentence.querySelectorAll('.word')){
 if(+w.dataset.offset>=verb.start&&+w.dataset.offset<verb.end)w.classList.add('focus')
 }
 explain(verb.form,context,verb.start)
 }else{el.classList.add('focus');explain(words[el.dataset.i],context,offset)}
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
 const range=sel.getRangeAt(0),raw=plainSelection(range,false),text=raw.trim();
 const node=range.startContainer;
 const sentence=(node.nodeType===1?node:node.parentElement)?.closest('.sentence');
 let context,start=0;
 if(sentence&&sentence.contains(range.endContainer)){
 const prefix=document.createRange();
 prefix.selectNodeContents(sentence);
 prefix.setEnd(node,range.startOffset);
 start=plainSelection(prefix,false).length+raw.indexOf(text);
 context=sentenceContext(sentence)
 }
 $$('.word.focus').forEach(w=>w.classList.remove('focus'));
 if(text)explain(text,context,start)
 },550)
});
function readDone(){
 return `<section class="panel summary center"><span class="tile">${I('BookOpen')}</span><h1>Verhaal uitgelezen</h1><p>${esc(story.title)}</p>${btn('read','Mijn verhalen'+arrow,'primary')}${btn('home','Naar overzicht','link')}</section>`
}
