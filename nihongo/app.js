
'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const main=$('main'),modal=$('#modal'),I=name=>icons[name]||'';
const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>`&#${k.charCodeAt(0)};`);
const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${body}</button>`;
const arrow=I('ArrowRight'),flame=`<svg viewBox="0 0 26 30" aria-hidden="true"><path fill="#ff8129" d="M11 1C13 9 2 11 2 19a11 11 0 0 0 22 0c0-6-4-10-4-10s0 4-2 5C19 7 11 1 11 1Z"/><path fill="#ffca42" d="M13 14c1 4-5 5-5 10 0 7 11 7 11 0 0-5-3-7-6-10"/></svg>`;
const levels=['N5','N4','N3','N2','N1'],types=['kanji','words','sentences'],typeNames=['Kanji','Woorden','Zinnen'];
const label=t=>typeNames[types.indexOf(t)];
let page='home',quiz,story,pg=0,paint,transTimer,genId=0;
let opt={level:'N5',type:'kanji',count:10,mode:'draw',readLevel:'N5',length:1,ruby:true,topic:'',online:false};
const dbKey='kaku-reader.1',blank=()=>({name:'',days:{},cards:{},history:[],updated:0});
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
let localKey=dbKey,db=readLocal(localKey)||blank();
Object.assign(opt,readLocal(dbKey+'.prefs')||{});
function save(){db.updated=Date.now();try{localStorage.setItem(localKey,JSON.stringify(db))}catch{notice('Opslaan lukt niet. Controleer je browseropslag.')}cloudSave()}
function prefs(){try{localStorage.setItem(dbKey+'.prefs',JSON.stringify({...opt,topic:'',online:false}))}catch{}}
function day(d=new Date(),diff=0){let a=new Date(d);a.setDate(a.getDate()+diff);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')}
function streak(){let i=db.days[day()]?0:-1,n=0;while(db.days[day(new Date(),i--)])n++;return n}
function complete(entry){let key=day();db.days[key]=(db.days[key]||0)+1;db.history.unshift({...entry,date:key});db.history=db.history.slice(0,100);save()}
let noticeTimer;
function notice(t){let n=$('#notice');n.textContent=t;n.className='on';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.className='',4500)}
function dialog(body){modal.innerHTML=btn('close',I('X'),'round close','aria-label="Sluiten"')+body;if(!modal.open)modal.showModal()}
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()});
function header(){
 const active=({quiz:'write',result:'write',reader:'read',done:'read',loading:'read'})[page]||page;
 $('header').innerHTML=`<div class="bar">${btn('home','<img src="logo.svg" alt="">Kaku','brand')}
 <nav>${[['home','House','Overzicht'],['write','PenLine','Schrijven'],['read','BookOpen','Lezen'],['progress','ChartNoAxesColumn','Voortgang']].map(([a,i,t])=>btn(a,I(i)+t,active===a?'active':'',active===a?'aria-current="page"':'')).join('')}</nav>
 <div class="account">${btn('progress',flame+streak(),'fire',`aria-label="Streak van ${streak()} dagen"`)}${btn('account',db.name?esc([...db.name][0].toUpperCase()):I('UserRound'),'avatar','aria-label="Profiel"')}</div></div>`
}
function week(){
 const now=new Date(),monday=-((now.getDay()+6)%7),n=streak();
 return `<section class="week panel"><div class="row"><div class="firebig">${flame}</div><div><h3>${n} ${n===1?'dag':'dagen'} streak</h3><p>${db.days[day()]?'Vandaag geoefend!':n?'Houd je streak vast.':'Oefen vandaag om te starten.'}</p></div></div><div class="days">${['Ma','Di','Wo','Do','Vr','Za','Zo'].map((l,i)=>{let k=day(now,monday+i);return `<div class="${k===day()?'today ':''}${db.days[k]?'checked':''}"><span>${l}</span><b>${db.days[k]?I('Check'):Number(k.slice(-2))}</b></div>`}).join('')}</div></section>`
}
function home(){
 let guest=!db.name&&!db.guest&&!cloudUser;
 return `<section class="hero"><div><div class="greeting" lang="ja">こんにちは${db.name?'、'+esc(db.name)+'さん':'！'}</div>
 <h1>${guest?'Welkom bij Kaku':db.name?'Welkom terug, '+esc(db.name)+'!':'Tijd voor Japans!'}</h1>
 <p>${guest?'Leer Japans schrijven en lezen in je eigen tempo.':db.days[day()]?'Je hebt vandaag al geoefend. Zin in nog een ronde?':'Kies een oefening om je Japans te verbeteren.'}</p>
 <div class="row">${guest?btn('account',I('UserRound')+'Inloggen','primary')+btn('guest','Doorgaan als gast'+I('ChevronRight'),'link'):btn('write','Start een oefening'+arrow,'primary')+btn('progress','Je voortgang'+I('ChevronRight'),'link')}</div></div></section>
 <div class="cards">${[['write','Schrijven','Oefen kanji, woorden en zinnen met je Apple Pencil.','Start met schrijven'],['read','Lezen','Lees Japanse verhalen over een onderwerp naar keuze.','Start met lezen']].map(([a,t,d,c],i)=>`<button class="panel activity" data-action="${a}"><img src="art${i}.webp" alt=""><span class="cardtext"><span class="tile">${I(i?'BookOpen':'PenLine')}</span><strong>${t}</strong><span class="desc">${d}</span><span class="cta">${c}${arrow}</span></span></button>`).join('')}</div>${week()}`
}
function field(key,title,values,labels=values,icons=[]){
 return `<fieldset><legend>${title}</legend><div class="choices">${values.map((v,i)=>btn('pick',I(icons[i])+labels[i],opt[key]===v?'selected':'',`data-key="${key}" data-value="${v}" aria-pressed="${opt[key]===v}"`)).join('')}</div></fieldset>`
}
function config(read){
 return `<section class="panel setup"><div class="heading"><div><div class="greeting" lang="ja">${read?'読む':'書く'}</div><h1>${read?'Verhaal maken':'Schrijven'}</h1></div><img src="art${+read}.webp" alt=""></div>
 ${read?`<label for="topic">Waar gaat je verhaal over?</label><textarea rows="3" maxlength="400" id="topic" placeholder="Bijvoorbeeld een kat die de trein naar zee neemt…">${esc(opt.topic)}</textarea>
 <div class="examples">${['Kat aan zee','Trein naar Tokio','Geest in het bos'].map(t=>btn('example',t,'chip')).join('')}</div>`:''}
 ${field(read?'readLevel':'level','JLPT-niveau',levels)}
 ${read?field('length','Aantal pagina’s',[1,2,3,4,5])+toggle('ruby','Furigana','Toon de uitspraak boven kanji.')+toggle('online','Vrij verhaal met AI','Via Puter. Je opdracht gaat naar de AI-dienst en kan tegoed kosten.')+`<small id="localInfo">${opt.online?'Je logt bij Puter in voordat je een verhaal maakt.':'Lokaal combineert Kaku bekende personages, plekken en verhaallijnen.'}</small>`:
 field('type','Wat wil je oefenen?',types,typeNames)+field('count','Aantal vragen',[10,25,50])+field('mode','Hoe wil je antwoorden?',['draw','choice','type'],['Schrijven','Meerkeuze','Typen'],['PenLine','ListChecks','Keyboard'])}
 ${btn(read?'generate':'start',read?'Maak verhaal'+I('Sparkles'):'Start oefening'+arrow,'primary full')}
 </section>`
}
function toggle(k,title,sub){return `<label class="toggle"><span>${title}<small>${sub}</small></span><input type="checkbox" role="switch" id="${k}" ${opt[k]?'checked':''}></label>`}
function progress(){
 let cards=Object.values(db.cards),sum=k=>cards.reduce((n,x)=>n+x[k],0),n=sum('seen'),right=sum('good');
 return `<h1 class="pageTitle">Je voortgang</h1>${week()}<div class="stats">${[[Object.values(db.days).reduce((a,b)=>a+b,0),'Oefeningen'],[n,'Beantwoord'],[n?Math.round(right/n*100)+'%':'–','Goed'],[cards.filter(c=>c.debt).length,'Te herhalen']].map(([v,t])=>`<div class="panel"><h2>${v}</h2>${t}</div>`).join('')}</div>
 <section class="panel summary"><h2>Recente oefeningen</h2>${db.history.slice(0,12).map(e=>`<div class="line"><span class="tile">${I(e.score==null?'BookOpen':'PenLine')}</span><div><b>${esc(e.title)}</b><small>${esc(e.level)} · ${e.date.split('-').reverse().join('-')}</small></div><b>${e.score==null?e.n+' pag.':e.score+' / '+e.n}</b></div>`).join('')||`<p>Na je eerste oefening zie je hier je resultaten.</p>${btn('write','Start met schrijven'+arrow,'link')}`}</section>
 <p class="foot">Elke dag waarop je minstens één oefening afmaakt telt één keer mee. ${cloudUser?'Je account is gekoppeld.':'Je voortgang staat in deze browser.'}</p>`
}
function go(next,force=false){
 if(!force&&['reader','quiz','loading'].includes(page)&&next!==page){
 dialog(`<h2>Oefening verlaten?</h2><p>Je kunt deze oefening daarna niet hervatten.</p><div class="row">${btn('close','Doorgaan','primary')}${btn('leave','Verlaten','link','data-next="'+next+'"')}</div>`);return}
 genId++;page=next;render();window.scrollTo(0,0)
}
function render(){
 header();main.className=page;
 main.innerHTML=({home,write:()=>config(false),read:()=>config(true),progress,quiz:question,result:result,reader:reader,done:readDone,loading:()=>`<section class="panel summary center"><div class="spin">${I('LoaderCircle')}</div><h2>Je verhaal wordt geschreven…</h2>${btn('cancel','Annuleren','link')}</section>`})[page]();
 if(page==='quiz'&&opt.mode==='draw')bindPad();
 if(page==='reader')bindReader();
}
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(retry){
 let pool=lessons.filter(x=>x[0]===opt.level&&x[1]===opt.type);
 let queue=retry?shuffle(retry):pool.map(x=>[x,-Math.log(Math.random())/(1+6*(db.cards[x[2]]?.debt||0))]).sort((a,b)=>a[1]-b[1]).slice(0,opt.count).map(x=>x[0]);
 quiz={queue,pool,index:0,wrong:[],correct:0};nextItem()
}
function nextItem(){
 let q=quiz;q.item=q.queue[q.index];q.feedback=null;q.answer='';q.chars=[...clean(q.item[2])];q.ink=q.chars.map(()=>[]);q.pos=0;q.guide=false;
 q.choices=shuffle([q.item,...shuffle(q.pool.filter(x=>x[2]!==q.item[2]&&x[4]!==q.item[4])).slice(0,3)]);
 go('quiz',true)
}
const clean=s=>s.normalize('NFKC').replace(/[\s。？！.?!、,「」]/g,'');
function question(){
 let q=quiz,[level,t,ja,kana,nl]=q.item,f=q.feedback;
 return `<section class="panel session"><div class="topline">${btn('write',I('X'),'round','aria-label="Sluiten"')}<b>${level} · ${label(t)}</b><progress value="${q.index+Number(!!f)}" max="${q.queue.length}"></progress><b>${q.index+1} / ${q.queue.length}</b></div>
 <div class="prompt"><p>${opt.mode==='choice'?'Kies de juiste vertaling':opt.mode==='draw'?'Schrijf in het Japans':'Typ in het Japans'}</p><h2>${esc(nl)}</h2>${t==='kanji'?`<span lang="ja">${esc(kana)}</span>`:''}</div>
 ${opt.mode==='choice'?`<div class="answers">${q.choices.map((x,i)=>btn('answer',esc(x[2]),f?(x===q.item?'yes':q.answer===x[2]?'no':''):'',`lang="ja" data-i="${i}" ${f?'disabled':''}`)).join('')}</div>`:
 opt.mode==='type'?`<input autocomplete="off" lang="ja" id="typed" placeholder="日本語" value="${esc(q.answer)}" ${f?'disabled':''}>`:drawUI()}
 ${f?`<div class="feedback ${f.correct?'yes':'no'}"><b>${I(f.correct?'CircleCheck':'CircleX')}${f.correct?'Goed gedaan!':f.skip?'Overgeslagen':'Nog even oefenen'}</b><div lang="ja">${esc(ja)}</div><span lang="ja">${esc(kana)}</span>
 ${!f.correct&&!f.skip&&opt.mode!=='choice'?btn('accept','Toch goed rekenen','link'):''}</div>`:''}
 <div class="bottom">${f?btn('next',q.index+1===q.queue.length?'Bekijk resultaat'+arrow:'Volgende'+arrow,'primary'):btn('skip','Overslaan','link')+(opt.mode==='choice'?'':btn('check','Controleer'+I('Check'),'primary'))}</div></section>`
}
function grade(val,skip=false){
 const q=quiz;if(q.feedback)return;
 let correct=false;
 if(!skip){
 if(opt.mode==='draw'){
 let bad=q.ink.findIndex(st=>!st.length);
 if(bad!==-1){q.pos=bad;render();notice('Schrijf eerst alle tekens.');return}
 q.marks=q.chars.map((ch,i)=>match(q.ink[i],shape(ch)));correct=q.marks.every(Boolean);q.pos=correct?0:q.marks.indexOf(false);
 }else{
 if(!clean(val))return notice('Vul eerst je antwoord in.');
 q.answer=val;correct=clean(q.item[2])===clean(val)
 }}
 q.feedback={correct,skip};q.guide=false;render();$('.bottom').scrollIntoView({block:'nearest'})
}
function advance(){
 const q=quiz;if(!q.feedback)return;
 let card=db.cards[q.item[2]]||={seen:0,good:0,debt:0};
 card.seen++;
 if(q.feedback.correct){q.correct++;card.good++;card.debt=Math.max(0,card.debt-1)}
 else{q.wrong.push(q.item);card.debt=Math.min(5,card.debt+2)}
 if(++q.index<q.queue.length){save();nextItem()}else{complete({title:label(opt.type),level:opt.level,score:q.correct,n:q.queue.length});go('result',true)}
}
function result(){
 let q=quiz,p=Math.round(q.correct/q.queue.length*100);
 return `<section class="panel summary center"><span class="tile">${I('Trophy')}</span><h1>Oefening afgerond</h1><div class="score">${p}%</div><h3>${q.correct} van de ${q.queue.length} goed</h3><p>${q.wrong.length?'Je fouten komen vaker terug in volgende oefeningen.':'Alles goed, uitstekend gedaan!'}</p>
 ${q.wrong.length?btn('retry','Herhaal je fouten'+I('RotateCcw'),'primary'):btn('start','Nog een ronde'+arrow,'primary')} ${btn('home','Naar overzicht','link')}
 ${q.wrong.map(x=>`<div class="line"><div lang="ja">${esc(x[2])}<small>${esc(x[3])}</small></div><span>${esc(x[4])}</span></div>`).join('')}</section>`
}

function shape(ch){
 return (strokes[ch]||[]).map(b=>{let s=atob(b),line=[];for(let i=0;i<s.length;i+=2)line.push([s.charCodeAt(i),s.charCodeAt(i+1)]);return line})
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function normalized(lines){
 let pts=lines.flat(),x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),cx=(Math.max(...x)+Math.min(...x))/2,cy=(Math.max(...y)+Math.min(...y))/2;
 let size=Math.max(1,Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y));
 return lines.map(line=>{
 let lengths=[0];for(let j=1;j<line.length;j++)lengths.push(lengths[j-1]+dist(line[j-1],line[j]));
 return Array.from({length:10},(_,i)=>{let d=i*lengths.at(-1)/9,k=Math.max(1,lengths.findIndex(v=>v>=d)),a=line[k-1],b=line[k]||a,u=(d-lengths[k-1])/(lengths[k]-lengths[k-1]||1);
 return [(a[0]+u*(b[0]-a[0])-cx)/size,(a[1]+u*(b[1]-a[1])-cy)/size]})
 })
}
function match(input,target){
 if(input.length!==target.length||!target.length)return false;
 let a=normalized(input),b=normalized(target);
 let err=a.map((l,i)=>l.reduce((s,p,j)=>s+dist(p,b[i][j]),0)/10);
 return Math.max(...err)<.41&&err.reduce((a,b)=>a+b)/err.length<.205
}
function drawUI(){
 let q=quiz,f=q.feedback,i=q.pos;
 return `<div class="slots">${q.chars.map((ch,k)=>btn('slot',`<canvas width="110" height="110"></canvas>`,(k===i?'current ':'')+(f&&q.marks&&!q.marks[k]?'no':''),`data-i="${k}" aria-label="Teken ${k+1}"`)).join('')}</div>
 <div class="padrow"><div class="pad"><canvas width="660" height="660" id="pad" aria-label="Schrijfvlak voor Apple Pencil"></canvas></div>
 <div class="padtools">${f?`<span class="model" lang="ja">${q.chars[i]}</span>`:btn('undo',I('Undo2')+'Herstel')+btn('erase',I('Trash2')+'Wis')}
 ${btn('guide',I('Eye')+'Voorbeeld')}
 ${q.chars.length>1?btn('forward',I('ChevronRight')+'Teken '+(i+1)+'/'+q.chars.length,'',i===q.chars.length-1?'disabled':''):''}</div></div>
 ${!f?`<small class="padnote">Schrijf één teken per vak in de juiste streekvolgorde.${q.chars.length>1?' Tik op het volgende vak om verder te gaan.':''}</small>`:''}`
}
function ink(canvas,lines,color='#142849',clear=true){
 let ctx=canvas.getContext('2d');if(clear)ctx.clearRect(0,0,canvas.width,canvas.height);
 let k=canvas.width/110;ctx.strokeStyle=color;ctx.lineWidth=3.5*k;ctx.lineCap='round';ctx.lineJoin='round';
 for(let line of lines){ctx.beginPath();ctx.moveTo(line[0][0]*k,line[0][1]*k);for(let p of line)ctx.lineTo(p[0]*k,p[1]*k);ctx.stroke()}
}
function bindPad(){
 let q=quiz,pad=$('#pad'),slots=$$('.slots canvas'),id=null,line;
 slots.forEach((s,i)=>ink(s,q.ink[i]));slots[q.pos].parentNode.scrollIntoView({block:'nearest',inline:'center'});
 paint=()=>{ink(pad,q.guide?shape(q.chars[q.pos]):[],'#b4d2ff');ink(pad,q.ink[q.pos],'#142849',false);ink(slots[q.pos],q.ink[q.pos])};paint();
 if(q.feedback)return;
 function move(e){if(id!==e.pointerId)return;let r=pad.getBoundingClientRect();for(let pt of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
 let x=(pt.clientX-r.left)*110/r.width,y=(pt.clientY-r.top)*110/r.height;
 if(!line.length||dist(line.at(-1),[x,y])>.3)line.push([x,y])}paint()}
 pad.onpointerdown=e=>{e.preventDefault();if(id!==null&&e.pointerType!=='pen')return;
 if(id!==null)q.ink[q.pos].pop();id=e.pointerId;pad.setPointerCapture(id);line=[];q.ink[q.pos].push(line);move(e)};
 pad.onpointermove=move;pad.onpointerup=pad.onpointercancel=e=>{if(id===e.pointerId){move(e);id=null;if(line.length<2)q.ink[q.pos].pop();paint()}}
}
function example(){
 let lines=shape(quiz.chars[quiz.pos]);
 dialog(`<h2>Schrijfvolgorde</h2><p>${lines.length} ${lines.length===1?'streek':'streken'}</p><div class="pad preview"><canvas width="550" height="550"></canvas></div><div class="row">${btn('guide','Opnieuw','link')}${btn('close','Sluiten','primary')}</div>`);
 let c=$('.preview canvas'),start=performance.now();
 function frame(t){if(!c.isConnected||!modal.open)return;let f=Math.max(0,t-start)/520,n=Math.floor(f);ink(c,lines,'#d7e3f2');ink(c,lines.slice(0,n),'#175ce5',false);if(n<lines.length){ink(c,[lines[n].slice(0,1+Math.floor((f-n)*lines[n].length))],'#184bba',false);requestAnimationFrame(frame)}}requestAnimationFrame(frame)
}
async function generate(){
 if(!opt.topic.trim()){$('#topic').focus();notice('Vul een onderwerp in of kies een voorbeeld.');return}
 if(!opt.online){
 story=localStory(opt);
 if(!story)return dialog(`<h2>Nieuw onderwerp</h2><p>Dit onderwerp zit nog niet in de lokale verhalen. Gebruik AI voor een vrije opdracht of kies bijvoorbeeld een kat, trein, vos, geest, hond, robot, bakkerij of school.</p>${btn('useAI','Bekijk de AI-optie','primary')}${btn('close','Terug','link')}`);
 pg=0;go('reader');return
 }
 if(!window.puter?.auth?.isSignedIn())return connectDialog(true);
 go('loading');let id=genId;
 try{let s=await aiStory(opt);if(id!==genId)return;story=s;pg=0;go('reader',true)}
 catch{if(id!==genId)return;go('read',true);notice('Geen volledig verhaal ontvangen. Controleer je Puter-account of probeer een lokaal verhaal.')}
}
function reader(){
 return `<section class="panel readerbox"><div class="topline">${btn('read',I('X'),'round','aria-label="Sluiten"')}<b>${opt.readLevel} · Pagina ${pg+1} van ${story.pages.length}</b>${btn('furigana',I(opt.ruby?'Eye':'EyeOff')+'Furigana',opt.ruby?'selected':'',`aria-pressed="${opt.ruby}"`)}</div>
 <h1>${esc(story.title)}</h1><article lang="ja">${story.pages[pg].map((s,i)=>`<span class="sentence">${s.words.map(([w,r],j)=>`<span class="word" role="button" data-s="${i}" data-w="${j}" tabindex="0">${opt.ruby&&r&&r!==w&&/[一-龯々]/.test(w)?`<ruby>${esc(w)}<rt>${esc(r)}</rt></ruby>`:esc(w)}</span>`).join('')}。</span>`).join('')}</article>
 <div id="translation" aria-live="polite">${I('Languages')} Tik op een woord of selecteer een zin voor de vertaling.</div>
 <div class="bottom">${btn('prev',I('ChevronLeft')+'Vorige','link',pg?'':'disabled')}${btn('turn',pg===story.pages.length-1?'Gelezen'+I('Check'):'Volgende pagina'+arrow,'primary')}</div></section>`
}
function bindReader(){
 $$('.word').forEach(w=>{w.onclick=()=>{if(!getSelection().isCollapsed)return;translate([w])};w.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();translate([w])}}})
}
function translate(nodes){
 if(!nodes.length)return;
 let sentences=story.pages[pg],tokens=nodes.map(n=>sentences[n.dataset.s].words[n.dataset.w]);
 let first=+nodes[0].dataset.s,last=+nodes.at(-1).dataset.s;
 $$('.word.focus').forEach(n=>n.classList.remove('focus'));if(nodes.length===1)nodes[0].classList.add('focus');
 let jp=tokens.map(w=>w[0]).join(''),nl=tokens.map(w=>w[2]).join(' · ');
 let whole=sentences.slice(first,last+1),full=whole.reduce((a,s)=>a+s.words.length,0)===nodes.length;
 $('#translation').innerHTML=`<div><strong lang="ja">${esc(jp)} ${tokens.length===1&&tokens[0][1]?'（'+esc(tokens[0][1])+'）':''}</strong>
 ${full?esc(whole.map(s=>s.nl).join(' ')):esc(nl)}${!full&&nodes.length>1?`<small>In context — ${esc(whole.map(s=>s.nl).join(' '))}</small>`:''}</div>`
}
document.addEventListener('selectionchange',()=>{clearTimeout(transTimer);transTimer=setTimeout(()=>{
 let s=getSelection();if(page!=='reader'||!s.rangeCount||s.isCollapsed)return;
 let r=s.getRangeAt(0);if(!$('article').contains(r.commonAncestorContainer))return;
 translate($$('.word').filter(w=>r.intersectsNode(w)))
},160)});
function readDone(){return `<section class="panel summary center"><img src="art1.webp" width="145" alt=""><h1>Verhaal uit!</h1><h3>${esc(story.title)}</h3><p>${story.pages.length} ${pg?'pagina’s':'pagina'} gelezen · ${opt.readLevel}</p>${btn('read','Nog een verhaal'+arrow,'primary')}${btn('home','Naar overzicht','link')}</section>`}
document.addEventListener('input',e=>{let el=e.target;if(el.id==='topic')opt.topic=el.value;
 if(el.id==='ruby'||el.id==='online'){opt[el.id]=el.checked;prefs();if(el.id==='online')$('#localInfo').textContent=opt.online?'Je logt bij Puter in voordat je een verhaal maakt.':'Lokaal combineert Kaku bekende personages, plekken en verhaallijnen.'}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){if(e.target.id==='typed'&&!quiz.feedback)grade(e.target.value);if(e.target.id==='nick')setName()}});
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 let {action:a,key:k,value:v,i,next}=b.dataset,q=quiz;
 if(['home','write','read','progress'].includes(a))return go(a);
 switch(a){
 case 'close':modal.close();break;
 case 'leave':modal.close();go(next,true);break;
 case 'account':if(['quiz','reader','loading'].includes(page)){notice('Rond je oefening af voordat je van profiel wisselt.');break}account();break;
 case 'guest':db.guest=true;save();modal.close();if(page==='home')render();notice('Je oefent lokaal in deze browser.');break;
 case 'pick':opt[k]=['count','length'].includes(k)?Number(v):v;prefs();for(let el of b.parentNode.children){el.classList.toggle('selected',el===b);el.setAttribute('aria-pressed',el===b)}break;
 case 'example':$('#topic').value=opt.topic=b.textContent;break;
 case 'start':start();break;
 case 'retry':start(q.wrong);break;
 case 'slot':case 'forward':q.pos=i==null?q.pos+1:+i;render();break;
 case 'undo':q.ink[q.pos].pop();paint();break;
 case 'erase':q.ink[q.pos]=[];paint();break;
 case 'guide':example();break;
 case 'answer':grade(q.choices[+i][2]);break;
 case 'check':grade($('#typed')?.value);break;
 case 'skip':grade('',true);break;
 case 'accept':q.feedback.correct=true;q.marks=null;render();break;
 case 'next':advance();break;
 case 'generate':generate();break;
 case 'cancel':go('read',true);break;
 case 'useAI':modal.close();opt.online=true;render();$('#online').scrollIntoView({block:'center'});break;
 case 'prev':pg--;go('reader',true);break;
 case 'turn':if(pg===story.pages.length-1){complete({title:story.title,level:opt.readLevel,n:pg+1});go('done',true)}else{pg++;go('reader',true)}break;
 case 'furigana':opt.ruby=!opt.ruby;prefs();render();break;
 default:accountAction(a);
 }
});
render();restoreLogin();

