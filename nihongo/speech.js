'use strict';
let stopReader;
const sentenceBreaks=new Intl.Segmenter('ja',{granularity:'sentence'});
function spokenParagraph(line){
 return Array.from(sentenceBreaks.segment(line.replaceAll('モーニング娘。','モーニング娘＿')),({segment:sentence})=>{
 sentence=sentence.replaceAll('モーニング娘＿','モーニング娘。');
 const content=Array.from(segmentWords.segment(sentence),({segment,index,isWordLike})=>{
 if(!isWordLike)return esc(segment);
 const i=words.push(segment)-1;
 return `<span class="word" tabindex="0" data-i="${i}" data-offset="${index}">${esc(segment)}</span>`
 }).join('');
 return '<span class="sentence">'+content+'</span>'
 }).join('')
}
function speakerControls(){
 const svg=d=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
 return `<section class="speaker" aria-label="Voorlezen">
 <div class="transport">
 <button aria-label="Vorige zin" id="prevLine">${svg('M4 5h2v14H4z M19 4v16L8 12z')}</button>
 <button aria-label="Voorlezen" id="speak">${svg('M6 3v18l15-9z')}${svg('M5 4h5v16H5z M14 4h5v16h-5z')}</button>
 <button aria-label="Volgende zin" id="nextLine">${svg('M18 5h2v14h-2z M5 4v16l11-8z')}</button>
 <button aria-label="Herhaal zin" title="Herhaal zin" id="repeatLine">${I('RotateCcw')}</button>
 <span id="position"></span>
 <select id="tempo" aria-label="Spreeksnelheid">${[.5,.75,1,1.25,1.5].map(n=>`<option value="${n}">${String(n).replace('.',',')}×</option>`).join('')}</select>
 </div>
 <div class="speechOptions"><label>${I('Volume2')}<select id="voice" aria-label="Japanse stem"></select></label><button id="voiceInfo" aria-label="Informatie over Japanse stemmen">${I('Info')}</button>
 <label><input id="shadow" type="checkbox">Pauze na iedere zin</label></div>
 <div id="speechMessage" role="status"></div></section>`
}
function sentenceText(node){
 const copy=node.cloneNode(true);
 copy.querySelectorAll('rt,rp').forEach(el=>el.remove());
 return copy.textContent
}
// Keep resolved kana separate from undecided text. Otherwise a second pass
// through the speech dictionary can reinterpret kana or swallow a particle.
function speechReadings(raw){
 const context=readingContext(raw);
 const explicit=Array.from(raw.matchAll(/([一-龯々]+)[（(]([ぁ-ゖー]+)[）)]/gu),
  m=>({start:m.index,end:m.index+m[0].length,kana:m[2]}));
 const spans=[];
 let next=0,consumed=0;
 for(const {segment,index:start} of segmentWords.segment(raw)){
 if(start<consumed||!/[一-龯々]/.test(segment))continue;
 const hint=explicit[next];
 if(hint&&hint.start<start+segment.length){
 spans.push(hint);consumed=hint.end;next++;continue
 }
 const kana=contextualKana(segment,context,start);
 if(!kana)continue;
 // Keep the remaining kana of an inflection together, e.g. 来 + た → きた.
 const verb=context.byStart.get(start);
 const tail=verb?.form.slice(segment.length)||'';
 const suffix=/^[ぁ-ゖ]+$/.test(tail)?tail:'';
 consumed=start+segment.length+suffix.length;
 spans.push({start,end:consumed,kana:kana+suffix})
 }
 return spans
}
function speechLine(node){
 const raw=sentenceText(node),offsets=[];
 let text='',last=0;
 function append(end){
 while(last<end){offsets.push(last);text+=raw[last++]}
 }
 for(const {start,end,kana} of speechReadings(raw)){
 append(start);
 text+=kana;
 for(let j=0;j<kana.length;j++)offsets.push(start);
 last=end
 }
 append(raw.length);
 return {text,offsets}
}
function bindSpeaker(){
 const synth=window.speechSynthesis,play=$('#speak'),prev=$('#prevLine'),next=$('#nextLine'),again=$('#repeatLine'),
 speed=$('#tempo'),voice=$('#voice'),shadow=$('#shadow'),message=$('#speechMessage'),position=$('#position');
 const lines=$$('.sentence').filter(n=>n.querySelector('.word'));
 if(!lines.length){
 $('.speaker').textContent='Voorlezen is hier niet beschikbaar.';return
 }
 const key=dbKey+'.speech',options=readLocal(key)||{};
 speed.value=String(options.speed||1);shadow.checked=!!options.shadow;
 let encodedRevision=0;
 let player=null,voices=[],at=0,current=null,state='idle',highlighted,marked,disposed=false;
 function labelFor(v){
 const name=v.name||'Japans';
 if(/enhanced/i.test(name))return name.replace(/enhanced/i,'verbeterd');
 if(/premium|verbeterd|compact|高品質|拡張/i.test(name))return name;
 const tags=String(v.voiceURI).toLowerCase().split(/[^a-z]+/);
 const quality=tags.includes('enhanced')?'verbeterd':tags.includes('premium')?'premium':tags.includes('compact')?'compact':'';
 return quality?name+' ('+quality+')':name
 }
 const appleTouch=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>0);
 function systemReading(){
 cancel();state='idle';highlighted?.classList.remove('spoken');message.textContent='';update();
 const body=Array.from($('article').childNodes,node=>
 node.nodeType===3?node.textContent:speechLine(node).text).join('');
 dialog(`<h2>Voorlezen via iPad</h2>
 <p>Gebruik hier je ingestelde Japanse stem, bijvoorbeeld <b>Kyoko (verbeterd)</b>. Tik op de geselecteerde tekst en kies <b>Spreek uit</b> in het iPad-menu.</p>
 <textarea id="appleText" aria-label="Japanse tekst voor de iPad" readonly lang="ja" rows="5"></textarea>
 <button type="button" class="outline" id="selectSpeech">Selecteer hele verhaal</button>
 <small>Ontbreekt ‘Spreek uit’? Zet ‘Spreek selectie uit’ aan bij Instellingen → Toegankelijkheid → Lezen en spreken. De iPad regelt de stem, snelheid en markering.</small>`);
 const area=$('#appleText');
 function selectText(){area.focus({preventScroll:true});area.select();area.setSelectionRange(0,area.value.length);area.scrollTop=0}
 area.value=body;
 $('#selectSpeech').onclick=selectText;
 selectText()
 }
 function refresh(){
 const seen=new Set();
 voices=(synth?.getVoices()||[]).filter(v=>{
 if(!/^ja([-_]|$)/i.test(v.lang)||v.localService===false)return false;
 const id=JSON.stringify([v.name,v.lang,v.voiceURI]);
 if(v.voiceURI&&seen.has(id))return false;
 seen.add(id);return true
 });
 const labels=voices.map(labelFor);
 const keys=voices.map(v=>JSON.stringify([v.voiceURI,v.name,v.lang]));
 const variants=keys.map((key,i)=>JSON.stringify([key,keys.slice(0,i).filter(k=>k===key).length]));
 const choices=labels.map((label,i)=>{
 const n=labels.slice(0,i+1).filter(x=>x===label).length;
 return labels.indexOf(label)===labels.lastIndexOf(label)?label:label+' · '+n
 });
 voice.innerHTML='<option value="kumo">Kumo</option><option value="auto">Automatisch</option>'+choices.map((name,i)=>`<option value="${i}">${esc(name)}</option>`).join('');
 if(appleTouch)voice.add(new Option('Via iPad · Spreek uit…','ipad'));
 let index=variants.indexOf(options.variant);
 if(index<0&&options.voice)index=voices.findIndex(v=>v.voiceURI===options.voice);
 voice.value=options.engine!=='system'?'kumo':index<0?'auto':String(index);
 voice.onchange=()=>{
 if(voice.value==='ipad'){
 voice.value=options.engine!=='system'?'kumo':index<0?'auto':String(index);
 systemReading();return
 }
 options.engine=voice.value==='kumo'?'kumo':'system';
 index=voice.value==='auto'?-1:Number(voice.value);
 options.variant=variants[voice.value]||'auto';
 options.voice=voices[voice.value]?.voiceURI||'';
 changeSetting(true)
 };
 $('#voiceInfo').onclick=()=>{
 const list=voices.map((v,i)=>`<p><b>${esc(choices[i])}</b><small>${esc(v.voiceURI||'Geen stem-ID beschikbaar')}</small></p>`).join('');
 dialog(`<h2>Japanse stemmen</h2><p>Kumo maakt de spraak op je apparaat. De eerste download is ongeveer 105 MB. Je verhaal blijft tijdens het voorlezen op je apparaat. De uitspraak van namen en kanji kan afwijken.</p><p><a href="https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX" target="_blank" rel="noopener noreferrer">Kokoro · Apache 2.0</a> · <a href="https://github.com/microsoft/onnxruntime" target="_blank" rel="noopener noreferrer">ONNX Runtime · MIT</a></p><p>Bij Automatisch kiest de browser een stem voor Japans. De lijst hieronder toont de lokale stemmen die de browser aan Kaku doorgeeft.</p>${list||'<p>Er zijn geen lokale Japanse stemmen gemeld.</p>'}<p>Nummers onderscheiden gelijke namen. Ze zeggen niets over de kwaliteit. Vergelijk de stemmen met de herhaalknop.</p>`)
 };
 }
 function remember(){
 try{localStorage.setItem(key,JSON.stringify(options))}catch{}
 }
 function update(){
 const running=state==='playing';
 play.classList.toggle('playing',running);
 play.title=running?'Pauzeren':state==='ended'?'Opnieuw voorlezen':state==='idle'?'Voorlezen':'Verder lezen';
 play.setAttribute('aria-label',play.title);
 prev.disabled=at===0;next.disabled=at===lines.length-1;
 position.textContent=(at+1)+' / '+lines.length
 }
 function follow(el){
 const r=el.getClientRects()[0];if(!r)return;
 const upper=$('.speaker').offsetHeight+36;
 const bottom=innerWidth<=700?$('.translations').getBoundingClientRect().top-15:innerHeight-35;
 if(r.top<upper||r.bottom>bottom){
 window.scrollBy({top:r.top-upper-Math.max(0,(bottom-upper-70)/3),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 }
 function clearWord(){
 marked?.classList.remove('speaking');marked=null
 }
 function cancel(){
 player?.close();player=null;
 const active=current;current=null;
 if(active){synth.cancel();if(synth.paused)synth.resume()}
 clearWord()
 }
 function speak(i){
 if(disposed||!lines[i])return;
 if(voice.value==='kumo'){
 if(current||player&&encodedRevision!==readingRevision)cancel();
 encodedRevision=readingRevision;
 at=i;state='playing';update();
 highlighted?.classList.remove('spoken');
 if(player){player.move(i);return}
 player=Kumo.create(lines,{
 note(t,ready,target){
 message.textContent=t;
 const bar=document.createElement('progress');
 bar.setAttribute('aria-label',target?'Audio klaar voor afspelen':'Audio laden');
 if(target){bar.max=target;bar.value=ready}
 message.append(bar)
 },
 line(n){
 at=n;highlighted?.classList.remove('spoken');highlighted=lines[n];highlighted.classList.add('spoken');
 message.textContent='';update();follow(highlighted)
 },
 shadow:()=>shadow.checked,
 wait(){state='waiting';message.textContent='Zeg de zin na. Tik op afspelen voor de volgende zin.';update()},
 error(t){player=null;highlighted?.classList.remove('spoken');state='idle';message.textContent=t;update()},
 end(){player=null;highlighted?.classList.remove('spoken');state='ended';message.textContent='Einde van het verhaal.';update()}
 });
 player.start(i,+speed.value);return
 }
 cancel();at=i;state='idle';
 if(!synth||!window.SpeechSynthesisUtterance){message.textContent='Kies Kumo om voor te lezen.';update();return}
 message.textContent='';
 highlighted?.classList.remove('spoken');
 if(!voices.length)refresh();
 if(!voices.length&&synth.getVoices().length){
 message.textContent='Geen Japanse stem gevonden. Download een Japanse stem via Toegankelijkheid op je iPad en open Kaku opnieuw.';update();return
 }
 const line=lines[at],{text,offsets}=speechLine(line);
 const tokens=Array.from(line.querySelectorAll('.word'));
 const speech=current=new SpeechSynthesisUtterance(text);
 speech.lang='ja-JP';speech.rate=Number(speed.value);
 if(voices[voice.value])speech.voice=voices[voice.value];
 highlighted=line;line.classList.add('spoken');follow(line);
 state='playing';update();
 speech.onboundary=e=>{
 if(current!==speech||state!=='playing'||e.name==='sentence')return;
 const ix=offsets[e.charIndex];
 const word=tokens.find(el=>ix>=+el.dataset.offset&&ix<+el.dataset.offset+words[el.dataset.i].length);
 if(marked===word)return;
 clearWord();
 if(word){marked=word;word.classList.add('speaking');follow(word)}
 };
 speech.onend=()=>{
 if(current!==speech)return;
 current=null;clearWord();
 if(at===lines.length-1){state='ended';line.classList.remove('spoken');message.textContent='Einde van het verhaal.'}
 else if(shadow.checked||state==='paused'){state='waiting';message.textContent='Zeg de zin na. Tik op afspelen voor de volgende zin.'}
 else return speak(at+1);
 update()
 };
 speech.onerror=()=>{
 if(current!==speech)return;
 current=null;state='idle';clearWord();line.classList.remove('spoken');update();
 message.textContent='Voorlezen lukt niet. Controleer de Japanse stem op je iPad of kies een andere stem.'
 };
 try{synth.speak(speech)}catch{speech.onerror()}
 }
 play.onclick=()=>{
 if(player){
 if(state==='playing'){player.pause();state='paused';message.textContent='Gepauzeerd.'}
 else{state='playing';message.textContent='';player.resume()}
 update();return
 }
 if(state==='playing'){state='paused';synth.pause();update()}
 else if(state==='paused'&&current&&synth.speaking){state='playing';synth.resume();update()}
 else speak(state==='ended'?0:state==='waiting'?at+1:at)
 };
 prev.onclick=()=>speak(at-1);next.onclick=()=>speak(at+1);again.onclick=()=>speak(at);
 speed.onchange=()=>changeSetting(false);
 function changeSetting(switched){
 options.speed=Number(speed.value);remember();
 if(!switched&&player){player.rate(+speed.value);return}
 if(switched&&state==='waiting'){cancel();return}
 if(state==='playing')speak(at);
 else if(state==='paused'){cancel();state='idle';message.textContent='';highlighted?.classList.remove('spoken');update()}
 };
 shadow.onchange=()=>{options.shadow=shadow.checked;remember();if(!shadow.checked&&state==='waiting')message.textContent='Tik op afspelen om verder te lezen.'};
 function suspend(){
 if(document.hidden&&(current||player)){cancel();state='idle';highlighted?.classList.remove('spoken');message.textContent='';update()}
 }
 refresh();update();synth?.addEventListener('voiceschanged',refresh);
 window.addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',suspend);
 stopReader=()=>{
 disposed=true;cancel();window.removeEventListener('focus',refresh);synth?.removeEventListener('voiceschanged',refresh);
 document.removeEventListener('visibilitychange',suspend);stopReader=null
 }
}
