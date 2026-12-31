'use strict';
const Kumo=(()=>{
const vocab={";": 1, ":": 2, ",": 3, ".": 4, "!": 5, "?": 6, "—": 9, "…": 10, "\"": 11, "(": 12, ")": 13, "“": 14, "”": 15, " ": 16, "̃": 17, "ʣ": 18, "ʥ": 19, "ʦ": 20, "ʨ": 21, "ᵝ": 22, "ꭧ": 23, "A": 24, "I": 25, "O": 31, "Q": 33, "S": 35, "T": 36, "W": 39, "Y": 41, "ᵊ": 42, "a": 43, "b": 44, "c": 45, "d": 46, "e": 47, "f": 48, "h": 50, "i": 51, "j": 52, "k": 53, "l": 54, "m": 55, "n": 56, "o": 57, "p": 58, "q": 59, "r": 60, "s": 61, "t": 62, "u": 63, "v": 64, "w": 65, "x": 66, "y": 67, "z": 68, "ɑ": 69, "ɐ": 70, "ɒ": 71, "æ": 72, "β": 75, "ɔ": 76, "ɕ": 77, "ç": 78, "ɖ": 80, "ð": 81, "ʤ": 82, "ə": 83, "ɚ": 85, "ɛ": 86, "ɜ": 87, "ɟ": 90, "ɡ": 92, "ɥ": 99, "ɨ": 101, "ɪ": 102, "ʝ": 103, "ɯ": 110, "ɰ": 111, "ŋ": 112, "ɳ": 113, "ɲ": 114, "ɴ": 115, "ø": 116, "ɸ": 118, "θ": 119, "œ": 120, "ɹ": 123, "ɾ": 125, "ɻ": 126, "ʁ": 128, "ɽ": 129, "ʂ": 130, "ʃ": 131, "ʈ": 132, "ʧ": 133, "ʊ": 135, "ʋ": 136, "ʌ": 138, "ɣ": 139, "ɤ": 140, "χ": 142, "ʎ": 143, "ʒ": 147, "ʔ": 148, "ˈ": 156, "ˌ": 157, "ː": 158, "ʰ": 162, "ʲ": 164, "↓": 169, "→": 171, "↗": 172, "↘": 173, "ᵻ": 177};
function synth(){
 let session,voice
 self.onmessage=async({data:d})=>{
 try{
 if(d.model){
 const cdn='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/'
 const url=URL.createObjectURL(d.script)
 importScripts(url)
 URL.revokeObjectURL(url)
 ort.env.wasm.numThreads=1
 ort.env.wasm.wasmPaths=cdn
 voice=d.voice
 session=await ort.InferenceSession.create(d.model,{executionProviders:['wasm']})
 postMessage({ready:true})
 return
 }
 const {ids,i}=d
 const {waveform}=await session.run({input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0],BigInt),[1,ids.length+2]),style:new ort.Tensor('float32',new Float32Array(voice,ids.length*1024,256),[1,256]),speed:new ort.Tensor('float32',Float32Array.of(1),[1])})
 const w=waveform.data
 if(!w.length||!w.every(Number.isFinite)||!w.some(v=>Math.abs(v)>.001))throw Error('Geen bruikbaar geluid')

 postMessage({w,i},[w.buffer])
 }catch(e){postMessage({error:String(e)})}
 }
}

async function load(signal){
 const cdn='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/'
 const repo='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/'
 async function get(path,size){
 const res=await fetch(repo+path,{cache:'force-cache',referrerPolicy:'no-referrer',signal})
 if(!res.ok)throw Error(path+' ('+res.status+')')
 const data=await res.arrayBuffer()
 if(data.byteLength!==size)throw Error('Onvolledige download van '+path)
 return data
 }

 const [script,model,voice]=await Promise.all([
 fetch(cdn+'ort.wasm.min.js',{signal,integrity:'sha384-epp8GDQUoLKx5qHa6SoDHKv7fSHILsEYk4uEsHdPRBztXEIVWCe/lhhrQJUBMZcf'}).then(r=>r.blob()),
 get('onnx/model_quantized.onnx',92361116),get('voices/jm_kumo.bin',522240)])
 return {script,model,voice}
}
// Convert dictionary readings to Kokoro's Japanese phoneme alphabet.
const kana={'ん':'ɴ','っ':'ʔ','ー':'ː','を':'o','わ':'βa','や':'ja','ゆ':'jɯ','よ':'jo','ゔ':'vɯ','じ':'ʥi','ぢ':'ʥi','づ':'zɯ','し':'ɕi','ち':'ʨi','つ':'ʦɯ','ふ':'ɸɯ','ひ':'çi','に':'ɲi','い':'i','え':'e','う':'ɯ','お':'o','あ':'a'};
for(const [row,c] of Object.entries({'かきくけこ':'k','がぎぐげご':'ɡ','さしすせそ':'s','ざじずぜぞ':'z','たちつてと':'t','だぢづでど':'d','なにぬねの':'n','はひふへほ':'h','ばびぶべぼ':'b','ぱぴぷぺぽ':'p','まみむめも':'m','らりるれろ':'ɾ'})){
 [...row].forEach((ch,i)=>kana[ch]??=c+('きぎびぴみり'.includes(ch)?'ʲ':'')+'aiɯeo'[i])
}
const small={ゃ:'a',ゅ:'ɯ',ょ:'o',ぁ:'a',ぃ:'i',ぅ:'ɯ',ぇ:'e',ぉ:'o'};
function phones(str){
 let out='';
 for(const ch of str.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))){
 if(small[ch])out=out.replace(/[aiɯeo]$/,'')+small[ch];
 else out+=kana[ch]||''
 }
 return out.replace(/oɯ/g,'oː').replace(/([aeioɯ])\1/g,'$1ː').replace(/ɴ(?=[dtznʣ])/g,'n').replace(/ɴ(?=[bmp])/g,'m').replace(/sɯ$/,'sɨ')
}
const digit='ぜろ いち に さん よん ご ろく なな はち きゅう'.split(' ');
function number(n){
 if(n.length>8||n[0]==='0')return [...n].map(c=>digit[c]).join('');
 if(n.length>4)return number(n.slice(0,-4))+'まん'+(+n.slice(-4)?number(String(+n.slice(-4))):'');
 return [...n].map((c,i)=>{
 const unit=['','じゅう','ひゃく','せん'][n.length-i-1];
 return c==='0'?'':(c==='1'&&unit?'':digit[c])+unit
 }).join('').replace(/さんひゃく/g,'さんびゃく').replace(/ろくひゃく/g,'ろっぴゃく').replace(/はちひゃく/g,'はっぴゃく').replace(/さんせん/g,'さんぜん').replace(/はちせん/g,'はっせん')
}
const letters='えー びー しー でぃー いー えふ じー えいち あい じぇー けー える えむ えぬ おー ぴー きゅー あーる えす てぃー ゆー ぶい だぶりゅー えっくす わい ぜっと'.split(' ');
function reading(w){
 if(/^[0-9]+$/.test(w))return number(w);
 if(/^[a-z]+$/i.test(w))return [...w.toUpperCase()].map(c=>letters[c.charCodeAt(0)-65]).join('');
 if(!/\p{sc=Han}/u.test(w))return ({は:'わ',へ:'え',を:'お'})[w]||w;
 if(readings.has(w))return readings.get(w);
 let result='';
 for(let i=0;i<w.length;){
 let j=w.length;
 while(j>i+1&&!readings.has(w.slice(i,j)))j--;
 const part=w.slice(i,j);result+=readings.get(part)||part;i=j
 }
 return result
}
function appendPlain(text,parts){
 if(!text)return;
 const plain=text.normalize('NFKC').replace(/モーニング娘。/g,'モーニングむすめ').replace(/LOVE/gi,'ラブ').replace(/([0-9]+)年/g,(_,n)=>number(n).replace(/よん$/,'よ')+'ねん').replace(/([0-9]+)人/g,(_,n)=>n==='1'?'ひとり':n==='2'?'ふたり':number(n)+'にん');
 let consumed=0;
 for(const {segment,isWordLike,index} of segmentWords.segment(plain)){
 let w=segment.slice(Math.max(0,consumed-index));
 if(!w)continue;
 // Intl can split a verb before the inflection, e.g. 入 + って.
 if(/\p{sc=Han}/u.test(w)){
 const end=index+segment.length;
 const suffix=plain.slice(end,end+6).match(/^[ぁ-ゖ]+/)?.[0]||'';
 for(let n=suffix.length;n>0;n--){
 const key=w+suffix.slice(0,n);
 if(readings.has(key)){w=key;consumed=end+n;break}
 }
 }
 if(isWordLike){
 const p=phones(reading(w));
 if(p)parts.push(p)
 }else if(/[。！？.!?、,]/.test(w))parts.push(/[、,]/.test(w)?',':/[?？]/.test(w)?'?':'.')
 }
}
function encode(text){
 const parts=[];
 let last=0;
 for(const {start,end,kana} of speechReadings(text)){
 appendPlain(text.slice(last,start),parts);
 parts.push(phones(kana));
 last=end
 }
 appendPlain(text.slice(last),parts);
 const raw=parts.join(' ').replace(/ +([,.?])/g,'$1').trim();
 if(!/[a-zɯɴ]/.test(raw))throw Error('Geen uitspraak gevonden voor deze regel.');
 return [...(raw.replace(/[,.?]+$/,'')+(raw.endsWith('?')?'?':'.'))].map(c=>vocab[c]).filter(Boolean)
}
function create(lines,ui){
 const ctrl=new AbortController(),workers=[],sounds=new Map(),jobs=[];
 let ac,src,at,paused=false,started=false,timer,ready=0,rate,part=0,closed=false,waiting=false;
 function close(){
 if(closed)return;
 closed=true;ctrl.abort();clearTimeout(timer);workers.forEach(w=>w.terminate());sounds.clear();
 if(src){src.onended=null;src.stop();src=null}
 ac?.close().catch(()=>{})
 }
 function fail(e){
 if(closed)return;
 close();ui.error(/memory/i.test(String(e))?'Onvoldoende werkgeheugen. Kies een iPad-stem.':'Kumo kon deze regel niet voorlezen. Probeer opnieuw of kies een andere stem.')
 }
 function guard(){
 clearTimeout(timer);
 timer=setTimeout(()=>{if(!closed){close();ui.error('Kumo is na een minuut gestopt. Probeer opnieuw of kies een andere stem.')}},60000)
 }
 function fill(){
 if(closed||ready!==2)return;
 try{
 for(const w of workers){
 if(w.job)continue;
 const job=jobs.slice(at,at+9).find(j=>!sounds.has(j)&&!workers.some(v=>v.job===j));
 if(!job||!job.ids.length)break;
 w.job=job;w.postMessage({i:job.id,ids:job.ids})
 }
 }catch(e){fail(e)}
 }
 function pump(){
 if(closed||paused||src||waiting||ready!==2)return;
 const job=jobs[at];if(!job.ids.length)return fail('empty');let seconds=0,p=at;
 while(p<jobs.length&&sounds.has(jobs[p]))seconds+=sounds.get(jobs[p++]).duration;
 const target=13*rate;
 if(!seconds||(!started&&jobs[p]?.ids.length&&seconds<target&&p<jobs.length&&p-at<8)){
 if(started)ui.note('Volgende regel voorbereiden…');
 else ui.note('Kumo bereidt voor… '+Math.floor(seconds)+' s audio klaar',seconds,target);
 return
 }
 clearTimeout(timer);started=true;
 const node=src=ac.createBufferSource();node.buffer=sounds.get(job);node.playbackRate.value=rate;node.connect(ac.destination);
 node.onended=()=>{
 if(closed||src!==node)return;
 src=null;sounds.delete(job);at++;
 const after=jobs[at];
 if(!after){close();ui.end();return}
 if(job.line!==after.line&&ui.shadow()){waiting=true;ui.wait()}
 fill();if(!waiting&&!paused){guard();pump()}
 };
 node.start();ui.line(job.line)
 }
 function move(line){
 if(closed)return;
 if(src){src.onended=null;src.stop();src=null}
 paused=waiting=false;part=line;
 ac.resume().catch(fail);
 if(!jobs.length)return;
 at=jobs.findIndex(j=>j.line===line);
 if(at<0)return fail('empty');
 for(const j of sounds.keys())if(j.id<at||j.id>=at+9)sounds.delete(j);
 guard();fill();pump()
 }
 async function start(line,speed){
 part=line;rate=speed;guard();ui.note('Kumo laden…');
 try{
 ac=new AudioContext();
 const [,assets]=await Promise.all([ac.resume(),load(ctrl.signal),loading??(loading=loadReadings())]);
 if(closed)return;
 lines.forEach((el,i)=>{
 const text=sentenceText(el);
 if(!/[\p{L}\p{N}]/u.test(text))return;
 let ids;
 try{ids=encode(text)}catch{ids=[]}
 if(!ids.length){jobs.push({id:jobs.length,line:i,ids});return}
 while(ids.length){
 let cut=ids.length;
 if(cut>135){cut=ids.lastIndexOf(3,132);if(cut<60)cut=ids.lastIndexOf(16,132);if(cut<1)cut=132;else cut++}
 jobs.push({id:jobs.length,line:i,ids:ids.splice(0,cut)})
 }
 });
 at=jobs.findIndex(j=>j.line>=part);if(at<0)throw Error('empty');
 const url=URL.createObjectURL(new Blob(['('+synth.toString()+')()'],{type:'text/javascript'}));
 ctrl.signal.addEventListener('abort',()=>URL.revokeObjectURL(url),{once:true});
 for(let k=0;k<2;k++){
 const w=new Worker(url);workers.push(w);
 w.onerror=fail;
 w.onmessage=({data:d})=>{
 if(closed)return;
 try{
 if(d.error)return fail(d.error);
 if(d.ready){ready++;fill();pump();return}
 const j=w.job;w.job=null;
 if(j.id>=at&&j.id<at+9){
 const buf=ac.createBuffer(1,d.w.length,24000);buf.copyToChannel(d.w,0);sounds.set(j,buf)
 }
 fill();pump()
 }catch(e){fail(e)}
 };
 w.postMessage(assets)
 }

 }catch(e){fail(e)}
 }
 return {start,close,move,rate(n){rate=n;if(src)src.playbackRate.value=n;else pump()},
 pause(){paused=true;clearTimeout(timer);ac.suspend().catch(fail)},
 resume(){paused=waiting=false;ac.resume().catch(fail);if(!src){guard();pump()}}}
}
return {create,encode}
})();
