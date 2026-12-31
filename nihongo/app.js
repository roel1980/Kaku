
'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const main=$('main'),modal=$('#modal'),I=name=>icons[name]||'';
const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>`&#${k.charCodeAt(0)};`);
const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${body}</button>`;
const arrow=I('ArrowRight'),flame=`<svg viewBox="0 0 26 30" aria-hidden="true"><path fill="#ff8129" d="M11 1C13 9 2 11 2 19a11 11 0 0 0 22 0c0-6-4-10-4-10s0 4-2 5C19 7 11 1 11 1Z"/><path fill="#ffca42" d="M13 14c1 4-5 5-5 10 0 7 11 7 11 0 0-5-3-7-6-10"/></svg>`;
const levels=['N5','N4','N3','N2','N1'],types=['kanji','words','sentences'],typeNames=['Kanji','Woorden','Zinnen'];
const label=t=>typeNames[types.indexOf(t)];
let page='home',quiz,story,transTimer,composing=false;
let opt={level:'N5',type:'kanji',count:10,mode:'write',ruby:false};
const dbKey='kaku-reader.1',blank=()=>({name:'',days:{},cards:{},history:[],updated:0});
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
let localKey=dbKey,db=readLocal(localKey)||blank();
Object.assign(opt,readLocal(dbKey+'.prefs')||{});
if(opt.mode!=='choice')opt.mode='write';
function save(){db.updated=Date.now();try{localStorage.setItem(localKey,JSON.stringify(db))}catch{notice('Opslaan lukt niet. Controleer je browseropslag.')}cloudSave()}
function prefs(){try{localStorage.setItem(dbKey+'.prefs',JSON.stringify({level:opt.level,count:opt.count,type:opt.type,mode:opt.mode}))}catch{}}
function day(d=new Date(),diff=0){let a=new Date(d);a.setDate(a.getDate()+diff);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')}
function streak(){let i=db.days[day()]?0:-1,n=0;while(db.days[day(new Date(),i--)])n++;return n}
function complete(entry){let key=day();db.days[key]=(db.days[key]||0)+1;db.history.unshift({...entry,date:key});db.history=db.history.slice(0,100);for(const e of db.history.slice(12))delete e.results;save()}
let noticeTimer;
function notice(t){let n=$('#notice');n.textContent=t;n.className='on';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.className='',4500)}
function dialog(body){modal.innerHTML=btn('close',I('X'),'round close','aria-label="Sluiten"')+body;if(!modal.open)modal.showModal()}
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()});
function header(){
 const active=({quiz:'write',result:'write',reader:'read',done:'read',add:'read',details:'progress',drill:'flash'})[page]||page;
 $('header').innerHTML=`<div class="bar">${btn('home','<img src="logo.svg" alt="">Kaku','brand')}
 <nav>${[['home','House','Overzicht'],['write','PenLine','Schrijven'],['read','BookOpen','Lezen'],['flash','Cards','Flashcards'],['progress','ChartNoAxesColumn','Voortgang']].map(([a,i,t])=>btn(a,I(i)+t,active===a?'active':'',active===a?'aria-current="page"':'')).join('')}</nav>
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
 <div class="cards">${[['write','Schrijven','Oefen kanji, woorden en zinnen met je Apple Pencil.','Start met schrijven'],['read','Lezen','Lees je eigen verhalen in het Japans.','Start met lezen']].map(([a,t,d,c],i)=>`<button class="panel activity" data-action="${a}"><img src="art${i}.webp" alt=""><span class="cardtext"><span class="tile">${I(i?'BookOpen':'PenLine')}</span><strong>${t}</strong><span class="desc">${d}</span><span class="cta">${c}${arrow}</span></span></button>`).join('')}</div>${week()}`
}
function field(key,title,values,labels=values,icons=[]){
 return `<fieldset><legend>${title}</legend><div class="choices">${values.map((v,i)=>btn('pick',I(icons[i])+labels[i],opt[key]===v?'selected':'',`data-key="${key}" data-value="${v}" aria-pressed="${opt[key]===v}"`)).join('')}</div></fieldset>`
}
function config(){
 return `<section class="panel setup"><div class="heading"><div><div class="greeting" lang="ja">${'書く'}</div><h1>${'Schrijven'}</h1></div><img src="art0.webp" alt=""></div>
 ${field('level','JLPT-niveau',levels)+ field('type','Wat wil je oefenen?',types,typeNames)+field('count','Aantal vragen',[10,25,50])+field('mode','Hoe wil je antwoorden?',['write','choice'],['Zelf schrijven','Meerkeuze'],['PenLine','ListChecks'])}
 ${btn('start','Start oefening'+arrow,'primary full')}
 </section>`
}
// Keep different prompts with the same spelling separate. Lesson IDs are append-only.
function mistakes(){
 if(db.missed)return db.missed;
 const missed={};
 for(const [ja,card] of Object.entries(db.cards)){
 if(!card.debt||card.seen<=card.good)continue;
 const matches=lessons.filter(x=>x[2]===ja);
 const previous=db.history.find(h=>matches.some(x=>x[0]===h.level&&label(x[1])===h.title));
 const item=matches.find(x=>x[0]===card.level&&x[1]===card.kind)||
 matches.find(x=>x[0]===previous?.level&&label(x[1])===previous?.title)||matches[0];
 if(item)missed[lessons.indexOf(item)]=true
 }
 return db.missed=missed
}
function reviewItems(){
 return Object.entries(mistakes()).filter(([id,due])=>due&&lessons[id]).map(([id])=>lessons[id])
}
function recent(e,i){
 const content=`<span class="tile">${I(e.score==null?'BookOpen':'PenLine')}</span><span><b>${esc(e.title)}</b><small>${esc(e.level)} · ${e.date.split('-').reverse().join('-')}</small></span><b>${e.score==null?'Gelezen':e.score+' / '+e.n}</b>`;
 if(e.score==null)return '<div class="line">'+content+'</div>';
 return btn('details',content+I('ChevronRight'),'line recent','data-i="'+i+'"')
}
let historyIndex;
function details(){
 const e=db.history[historyIndex];
 if(!e)return progress();
 const rows=JSON.parse(e.results||'[]');
 return `<section class="panel summary report">${btn('progress',I('ArrowLeft')+'Je voortgang','link')}
 <h1>${esc(e.title)}</h1><p>${esc(e.level)} · ${e.date.split('-').reverse().join('-')} · ${e.score} van ${e.n} goed</p>
 ${rows.map(([id,answer,status],i)=>{
 const [level,type,ja,kana,nl]=lessons[id],good=status===1;
 return `<div class="questionLog"><div class="row"><small>${i+1} · ${level} · ${label(type)}</small>
 <b class="${good?'yes':'no'}">${I(good?'CircleCheck':'CircleX')}${good?'Goed':status===2?'Overgeslagen':'Fout'}</b></div>
 <h3>${esc(nl)} ${type==='kanji'?'<span lang="ja">'+esc(kana)+'</span>':''}</h3>
 ${addCardButton(writingCard(lessons[id]))}<small>Jouw antwoord</small><div lang="ja">${esc(answer===null?ja:answer)||'—'}</div>
 ${good?'':'<small>Juiste antwoord</small><div lang="ja">'+esc(ja)+'</div>'}</div>`
 }).join('')||'<p>Van deze eerdere oefening is alleen de score bewaard.</p>'}
 ${btn('progress','Terug naar voortgang','outline')}</section>`
}
function review(count){
 const items=reviewItems(),n=items.length;
 if(!n)return notice('Er zijn geen vragen om te herhalen.');
 const options=n<10?[n]:[10,25,50].filter(k=>k<=n);
 if(!count&&options.length>1){
 dialog(`<h2>Vragen herhalen</h2><p>Je hebt ${n} vragen te herhalen. Hoeveel wil je er nu oefenen?</p><div class="choices">${options.map(k=>btn('review',k,'','data-i="'+k+'"')).join('')}</div>`);return
 }
 modal.close();
 const shuffled=shuffle(items).sort((a,b)=>(db.cards[a[2]].reviewed||0)-(db.cards[b[2]].reviewed||0));
 start(shuffled.slice(0,options.includes(count)?count:options[0]),true)
}
function progress(){
 let due=reviewItems().length,cards=Object.values(db.cards),sum=k=>cards.reduce((n,x)=>n+x[k],0),n=sum('seen'),right=sum('good');
 return `<h1 class="pageTitle">Je voortgang</h1>${week()}<div class="stats">${[[Object.values(db.days).reduce((a,b)=>a+b,0),'Oefeningen'],[n,'Beantwoord'],[n?Math.round(right/n*100)+'%':'–','Goed']].map(([v,t])=>`<div class="panel"><h2>${v}</h2>${t}</div>`).join('')}${btn('review',`<strong>${due}</strong><span>Te herhalen ${I('ChevronRight')}</span>`,'panel review',due?'':'disabled')}</div>
 <section class="panel summary"><h2>Recente oefeningen</h2>${db.history.slice(0,12).map(recent).join('')||`<p>Na je eerste oefening zie je hier je resultaten.</p>${btn('write','Start met schrijven'+arrow,'link')}`}</section>
 <p class="foot">Elke dag waarop je minstens één oefening afmaakt telt één keer mee. ${cloudUser?'Je account is gekoppeld.':'Je voortgang staat in deze browser.'}</p>`
}
function go(next,force=false){
 if(!force&&['quiz'].includes(page)&&next!==page){
 dialog(`<h2>Oefening verlaten?</h2><p>Je kunt deze oefening daarna niet hervatten.</p><div class="row">${btn('close','Doorgaan','primary')}${btn('leave','Verlaten','link','data-next="'+next+'"')}</div>`);return}
 page=next;render();window.scrollTo(0,0)
}
function render(){
 stopReader?.();
 header();main.className=page;
 window.kakuUpdates?.display();
 main.innerHTML=({home,flash,drill,write:config,read:library,add:addForm,details,progress,quiz:question,result:result,reader:reader,done:readDone})[page]();
 if(page==='quiz'&&!quiz.feedback&&$('#typed')){
  composing=false;
  const field=$('#typed');
  field.focus({preventScroll:true});
  // Reset after focus, before the iPad can accept input for this question.
  field.value='';
  field.setSelectionRange(0,0)
 }
 if(page==='reader')bindReader();
 if(page==='drill')bindDrill();
 if(page==='quiz'&&quiz.feedback)$('.feedback .keep').cardData=writingCard(quiz.item);
 if(page==='details')$$('.questionLog .keep').forEach((el,i)=>el.cardData=writingCard(lessons[JSON.parse(db.history[historyIndex].results)[i][0]]));
}
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(retry,isReview=false){
 let pool=lessons.filter(x=>x[0]===opt.level&&x[1]===opt.type);
 const due=mistakes();
 // Two spellings that differ only by punctuation count as one question.
 const selected=new Set();
 let queue=retry?shuffle(retry):pool.map(x=>[x,-Math.log(Math.random())/(1+6*Number(!!due[lessons.indexOf(x)]))]).sort((a,b)=>a[1]-b[1]).filter(([item])=>{
  const key=clean(item[2]);
  if(selected.has(key))return false;
  selected.add(key);
  return true
 }).slice(0,opt.count).map(x=>x[0]);
 quiz={queue,pool,isReview,index:0,wrong:[],results:[],correct:0};nextItem()
}
function nextItem(){
 let q=quiz;q.item=q.queue[q.index];q.feedback=null;q.answer='';
 const pool=q.isReview?lessons.filter(x=>x[0]===q.item[0]&&x[1]===q.item[1]):q.pool;
 const choices=[q.item];
 for(const item of shuffle(pool)){
  if(choices.some(x=>clean(x[2])===clean(item[2])||x[4]===item[4]))continue;
  choices.push(item);
  if(choices.length===4)break
 }
 q.choices=shuffle(choices);
 go('quiz',true)
}
const clean=s=>s.normalize('NFKC').replace(/[\s。？！.?!、,「」]/g,'');
function question(){
 let q=quiz,[level,t,ja,kana,nl]=q.item,f=q.feedback;
 return `<section class="panel session"><div class="topline">${btn(q.isReview?'progress':'write',I('X'),'round','aria-label="Sluiten"')}<b>${level} · ${label(t)}</b><progress value="${q.index+Number(!!f)}" max="${q.queue.length}"></progress><b>${q.index+1} / ${q.queue.length}</b></div>
 <div class="prompt"><p>${opt.mode==='choice'?'Kies de juiste vertaling':'Schrijf in het Japans'}</p><h2>${esc(nl)}</h2>${t==='kanji'?`<span lang="ja">${esc(kana)}</span>`:''}</div>
 ${opt.mode==='choice'?`<div class="answers">${q.choices.map((x,i)=>btn('answer',esc(x[2]),f?(x===q.item?'yes':q.answer===x[2]?'no':''):'',`lang="ja" data-i="${i}" ${f?'disabled':''}`)).join('')}</div>`:
 `<div class="answerRow"><label class="sr" for="typed">Je antwoord in het Japans</label><textarea maxlength="180" rows="${t==='sentences'?2:1}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="ja" id="typed" name="${f?'submitted':'answer'}-${q.index}" placeholder="日本語" ${f?'readonly':''}>${f?esc(q.answer):''}</textarea>${f?'':btn('check','Controleer'+I('Check'),'primary')}</div>${!f?'<small class="inktip">Typ je antwoord of schrijf het met je Apple Pencil.</small>':''}`}
 ${f?`<div class="feedback ${f.correct?'yes':'no'}"><b>${I(f.correct?'CircleCheck':'CircleX')}${f.correct?'Goed gedaan!':f.skip?'Overgeslagen':'Nog even oefenen'}</b><div lang="ja">${esc(ja)}</div><span lang="ja">${esc(kana)}</span>${addCardButton(writingCard(q.item))}
 ${!f.correct&&!f.skip&&opt.mode!=='choice'?btn('accept','Toch goed rekenen','link'):''}</div>`:''}
 <div class="bottom">${f?btn('next',q.index+1===q.queue.length?'Bekijk resultaat'+arrow:'Volgende'+arrow,'primary'):btn('skip','Overslaan','link')}</div></section>`
}
function grade(val,skip=false){
 const q=quiz;if(q.feedback)return;
 let correct=false;
 if(!skip){
 if(composing)return;
 if(!clean(val))return notice('Vul eerst je antwoord in.');
 q.answer=val;correct=clean(q.item[2])===clean(val)
 }
 const field=$('#typed');
 if(field){
  field.blur();
  field.value='';
  composing=false
 }
 q.feedback={correct,skip};render();$('.bottom').scrollIntoView({block:'nearest'})
}
function advance(){
 const q=quiz;if(!q.feedback)return;
 const id=lessons.indexOf(q.item),f=q.feedback;
 const due=mistakes();
 if(!f.skip)due[id]=!f.correct;
 q.results.push([id,q.answer===q.item[2]?null:q.answer,f.correct?1:f.skip?2:0]);
 let card=db.cards[q.item[2]]||={seen:0,good:0,debt:0};
 card.kind=q.item[1];card.level=q.item[0];card.seen++;if(q.isReview)card.reviewed=Date.now();
 if(q.feedback.correct){q.correct++;card.good++;card.debt=0}
 else if(!f.skip){q.wrong.push(q.item);card.debt=1}
 if(++q.index<q.queue.length){save();nextItem()}else{complete({results:JSON.stringify(q.results),title:q.isReview?"Herhaling":label(opt.type),level:q.isReview?"Gemengd":opt.level,score:q.correct,n:q.queue.length});go('result',true)}
}
function result(){
 let q=quiz,p=Math.round(q.correct/q.queue.length*100);
 return `<section class="panel summary center"><span class="tile">${I('Trophy')}</span><h1>Oefening afgerond</h1><div class="score">${p}%</div><h3>${q.correct} van de ${q.queue.length} goed</h3><p>${q.wrong.length?'Je fouten komen vaker terug in volgende oefeningen.' :q.correct===q.queue.length?'Alles goed, uitstekend gedaan!':'Je hebt vragen overgeslagen.'}</p>
 ${q.wrong.length?btn('retry','Herhaal je fouten'+I('RotateCcw'),'primary'):q.isReview?btn('progress','Naar voortgang'+arrow,'primary'):btn('start','Nog een ronde'+arrow,'primary')} ${btn('home','Naar overzicht','link')}
 ${q.wrong.map(x=>`<div class="line"><div lang="ja">${esc(x[2])}<small>${esc(x[3])}</small></div><span>${esc(x[4])}</span></div>`).join('')}</section>`
}

function annotate(w,r,visible=opt.ruby){
 if(!visible||!r||w===r||!/[一-龯々]/.test(w))return esc(w);
 // Keep matching kana outside the ruby so the reading sits over the kanji.
 let a=0,b=0;
 while(a<r.length-1&&w[a]===r[a])a++;
 while(b<r.length-a-1&&w.at(-1-b)===r.at(-1-b))b++;
 return `${esc(w.slice(0,a))}<ruby>${esc(w.slice(a,w.length-b))}<rt>${esc(r.slice(a,r.length-b))}</rt></ruby>${esc(w.slice(w.length-b))}`
}
// The iPad keyboard can consume a click when it commits a candidate and closes.
function checkWritten(){
 const field=$('#typed');
 if(!field||field.readOnly||field.dataset.checking)return;
 field.dataset.checking='1';
 let timer;
 function finish(){
 clearTimeout(timer);
 field.removeEventListener('compositionend',committed);
 if(!field.isConnected)return;
 delete field.dataset.checking;
 if(document.activeElement!==field)composing=false;
 if(!composing)grade(field.value)
 }
 function committed(){clearTimeout(timer);timer=setTimeout(finish,0)}
 field.addEventListener('compositionend',committed);
 timer=setTimeout(finish,composing?250:0);
 field.blur()
}
document.addEventListener('touchend',e=>{
 const button=e.target.closest('[data-action="check"]');
 if(!button||button.disabled||e.touches.length||e.changedTouches.length!==1)return;
 const t=e.changedTouches[0];
 if(!button.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
 e.preventDefault();
 checkWritten()
},{passive:false});
document.addEventListener('compositionstart',e=>{if(e.target.id==='typed')composing=true});
document.addEventListener('compositionend',e=>{if(e.target.id==='typed')composing=false});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){if(e.target.id==='typed'&&!quiz.feedback&&!composing&&e.keyCode!==229&&opt.mode==='write'&&!e.shiftKey){e.preventDefault();grade(e.target.value)}if(e.target.id==='nick')setName()}});
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 let {action:a,key:k,value:v,i,next}=b.dataset,q=quiz;
 if(['home','write','read','progress'].includes(a))return go(a);
 switch(a){
 case 'close':modal.close();break;
 case 'leave':modal.close();go(next,true);break;
 case 'keep':keepCard(b);break;
 case 'flash':filterDeck='all';go('flash');break;
 case 'deck':filterDeck=k;render();break;
 case 'drill':beginDrill();break;
 case 'miss':judge(false);break;
 case 'hit':judge(true);break;
 case 'account':if(['quiz','reader','add','drill','details'].includes(page)){notice('Rond je oefening af voordat je van profiel wisselt.');break}account();break;
 case 'guest':db.guest=true;save();modal.close();if(page==='home')render();notice('Je oefent lokaal in deze browser.');break;
 case 'pick':opt[k]=['count','length'].includes(k)?Number(v):v;prefs();for(let el of b.parentNode.children){el.classList.toggle('selected',el===b);el.setAttribute('aria-pressed',el===b)}break;
 case 'details':historyIndex=+i;go('details');break;
 case 'review':review(+i);break;
 case 'start':start();break;
 case 'retry':start(q.wrong,q.isReview);break;
 case 'answer':grade(q.choices[+i][2]);break;
 case 'check':checkWritten();break;
 case 'skip':grade('',true);break;
 case 'accept':q.feedback.correct=true;render();break;
 case 'next':advance();break;
 case 'trash':removeBook(b.dataset.id);break;
 case 'confirmed':confirmRemove(b.dataset.id);break;
 case 'add':go('add');break;
 case 'storeBook':storeBook();break;
 case 'openBook':openBook(b.dataset.id);break;
 case 'turn':complete({title:story.title,level:'Lezen',n:1});go('done',true);break;
 case 'furigana':toggleRuby();break;
 default:accountAction(a);
 }
});
window.kakuUpdates?.start();render();restoreLogin();


// Keep the field and its action together above the iPad software keyboard.
function revealAnswer(){
 const field=$('#typed'),view=window.visualViewport;
 if(!field||field!==document.activeElement||!view)return;
 const box=field.parentElement.getBoundingClientRect();
 const overflow=box.bottom+12-view.offsetTop-view.height;
 if(overflow>0)window.scrollBy(0,overflow)
}
window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(revealAnswer));
document.addEventListener('focusin',()=>requestAnimationFrame(revealAnswer));
