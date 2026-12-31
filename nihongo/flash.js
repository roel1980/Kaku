'use strict';
icons.Cards='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="16" height="13" rx="2.5"/><path d="M7 4h12a3 3 0 0 1 3 3v9M8 13.5h6M11 10.5v6"/></svg>';
let filterDeck='all',round;
const deckNames={all:'Alle',write:'Schrijven',read:'Lezen'};
function writingCard(item){
 const [level,type,ja,kana,nl]=item;
 return {side:'write',level,type,ja,kana,nl}
}
function activeCards(side='all'){
 return Object.values(db.flash||{}).filter(c=>c&&(side==='all'||c.side===side))
}
function hasCard(c){
 return activeCards(c.side).some(x=>x.ja===c.ja&&(c.side==='read'?x.kana===c.kana:c.nl===x.nl&&c.type===x.type))
}
function addCardButton(c){
 const saved=hasCard(c);
 return btn('keep',I(saved?'Check':'Cards')+(saved?'Opgeslagen':'Flashcard'),'keep',saved?'disabled':'aria-label="Toevoegen aan flashcards"')
}
function keepCard(button){
 const c=button.cardData;
 if(!c||hasCard(c))return;
 const id=crypto.randomUUID();
 db.flash??={};
 db.flash[id]={...c,id,points:0,last:'',changed:Date.now()};
 if(new Blob([JSON.stringify(db)]).size>920000){
 delete db.flash[id];notice('Onvoldoende ruimte in je profiel. Maak eerst ruimte in je verhalen.');return
 }
 save();button.outerHTML=addCardButton(c);notice('Flashcard toegevoegd aan '+deckNames[c.side]+'.')
}
function meter(c){
 return '<span class="meter" aria-label="'+c.points+' van 3 dagen goed">'+[1,2,3].map(n=>'<i class="'+(n<=c.points?'earned':'')+'"></i>').join('')+'<b>'+c.points+'/3</b></span>'
}
function flash(){
 const all=activeCards(),shown=activeCards(filterDeck);
 const groups=['write','read'].map(side=>{
 const list=shown.filter(c=>c.side===side);
 if(!list.length)return '';
 return '<section class="panel fcList"><h2>'+I(side==='write'?'PenLine':'BookOpen')+deckNames[side]+'</h2><div role="list">'+list.map(c=>
 `<div class="fcRow" role="listitem"><div lang="${side==='read'?'ja':'nl'}">${esc(side==='read'?c.ja:c.nl)}</div>${meter(c)}</div>`).join('')+'</div></section>'
 }).join('');
 return `<div class="heading"><h1>Flashcards</h1>${btn('drill','Start quiz'+arrow,'primary',shown.length?'':'disabled')}</div>
 <div class="fcFilter">${Object.keys(deckNames).map(k=>btn('deck',deckNames[k]+' <b>'+activeCards(k).length+'</b>','',`data-key="${k}" aria-pressed="${filterDeck===k}"`)).join('')}</div>
 ${groups||`<section class="panel fcEmpty"><span class="tile">${I('Cards')}</span><h2>${all.length?'Geen kaarten in deze groep':'Je hebt nog geen flashcards'}</h2><p>Tik op het kaartje bij een antwoord of een vertaling om je eerste flashcard toe te voegen.</p><div class="row">${btn('write',I('PenLine')+'Schrijven','outline')}${btn('read',I('BookOpen')+'Lezen','outline')}</div></section>`}
 <p class="foot">Een kaart verdwijnt als je hem op drie verschillende dagen goed hebt. Bij een fout begin je voor die kaart opnieuw.</p>`
}
function beginDrill(){
 const cards=shuffle(activeCards(filterDeck));
 if(!cards.length)return;
 round={cards,index:0,right:0,mastered:0};go('drill')
}
function drill(){
 const {cards,index,right,mastered}=round,c=cards[index];
 if(!c)return `<section class="panel summary center"><span class="tile">${I('Trophy')}</span><h1>Quiz afgerond</h1><p>${right} van ${cards.length} goed · ${mastered} ${mastered===1?'kaart':'kaarten'} beheerst</p>${btn('flash','Naar flashcards'+arrow,'primary')}</section>`;
 const write=c.side==='write';
 return `<div class="fcSession"><div class="topline">${btn('flash',I('X'),'round','aria-label="Quiz sluiten"')}<b>${deckNames[c.side]}</b><progress value="${index}" max="${cards.length}"></progress><b>${index+1} / ${cards.length}</b></div>
 <div class="stage">${btn('miss',I('X'),'judge fail','disabled aria-label="Fout"')}
 <div class="space"><div class="fly"><button type="button" class="flip" aria-label="Draai flashcard om">
 <span class="side front"><small>${write?'Nederlands':'Japans'}</small><span class="term" lang="${write?'nl':'ja'}">${esc(write?c.nl:c.ja)}</span>${meter(c)}</span>
 <span class="side reverse" aria-hidden="true"><small>${write?'Japans':'Nederlands'}</small><span class="term" lang="${write?'ja':'nl'}">${esc(write?c.ja:c.nl)}<span class="reading" lang="ja">${esc(write?c.kana:c.ja)}</span></span>${meter(c)}</span>
 </button></div></div>${btn('hit',I('Check'),'judge pass','disabled aria-label="Goed"')}</div>
 <p class="foot" role="status">Tik op de kaart om de vertaling te zien.</p></div>`
}
function bindDrill(){
 const flip=$('.flip');if(!flip)return;
 const c=round.cards[round.index],fly=$('.fly'),stage=$('.stage');
 let start=null,tap=null;
 round.busy=false;round.revealed=false;
 if(c.side==='read'){
 const line=$('.reading');
 (loading??=loadReadings()).then(()=>{line.innerHTML=c.kana?annotate(c.ja,c.kana,true):pronounce(c.ja)}).catch(()=>{loading=null})
 }
 flip.onclick=()=>{
 if(round.revealed)return;
 round.revealed=true;stage.classList.add('revealed');
 $('.front').setAttribute('aria-hidden','true');$('.reverse').removeAttribute('aria-hidden');
 flip.removeAttribute('aria-label');
 $$('.judge').forEach(b=>b.disabled=false);
 $('.fcSession .foot').textContent='Veeg naar links voor fout of naar rechts voor goed.'
 };
 flip.onpointerdown=e=>{
 if(!e.isPrimary||round.busy)return;
 if(!round.revealed){
 if(e.pointerType!=='mouse')tap={x:e.clientX,y:e.clientY};
 return
 }
 start=e.clientX;flip.setPointerCapture(e.pointerId);fly.style.transition='none'
 };
 flip.onpointermove=e=>{
 if(start===null||!e.isPrimary)return;
 const dx=e.clientX-start;
 fly.style.transform='translateX('+dx+'px) rotate('+Math.max(-12,Math.min(12,dx/22))+'deg)';
 stage.classList.toggle('left',dx<-30);stage.classList.toggle('right',dx>30)
 };
 function end(e){
 if(!e.isPrimary)return;
 if(tap){
 const point=tap;tap=null;
 if(e.type==='pointerup'&&Math.hypot(e.clientX-point.x,e.clientY-point.y)<14)flip.click();
 return
 }
 if(start===null)return;
 const dx=e.clientX-start;start=null;fly.style.transition='';
 stage.classList.remove('left','right');
 if(e.type==='pointerup'&&Math.abs(dx)>Math.min(75,fly.offsetWidth*.23))judge(dx>0);
 else fly.style.transform=''
 }
 flip.onpointerup=flip.onpointercancel=flip.onlostpointercapture=end
}
function judge(good){
 const r=round;
 if(page!=='drill'||!r?.revealed||r.busy||!$('.fly'))return;
 r.busy=true;
 const c=r.cards[r.index],today=day();
 if(good){
 r.right++;
 if(c.last!==today){c.points++;c.last=today}
 }else{c.points=0;c.last=''}
 c.changed=Date.now();
 if(c.points>=3){r.mastered++;db.flash[c.id]=null}
 r.index++;
 if(r.index===r.cards.length){
 const d=day();db.days[d]=(db.days[d]||0)+1
 }
 save();
 const fly=$('.fly');
 fly.style.transition='';fly.style.transform='translateX('+(good?'':'-')+'110vw) rotate('+(good?'':'-')+'18deg)';fly.style.opacity='0';
 setTimeout(()=>{if(page==='drill'&&round===r){render();window.scrollTo(0,0)}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:220)
}
document.addEventListener('keydown',e=>{
 if(page!=='drill'||modal.open||e.repeat)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')judge(e.key==='ArrowRight');
 if(e.key===' '&&!round.revealed&&$('.flip')){e.preventDefault();$('.flip').click()}
});

