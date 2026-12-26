
'use strict';
function promptFor(o){
 return `Schrijf een origineel, afgerond Japans verhaal voor Kaku op JLPT-niveau ${o.readLevel}. Thema: ${o.topic}
Maak precies ${o.length} pagina’s met elk 330–400 Japanse tekens exclusief uitleg, verdeeld over 4 of 5 alinea’s. Houd de grammatica, woordenschat en kanji passend bij het niveau. Geef één kopieerbaar tekstblok, geen toelichting.
Gebruik precies dit formaat:
- Eerste regel: TITEL: gevolgd door een korte Nederlandse titel.
- Begin elke pagina met precies === op een aparte regel. Geen eindmarkering.
- Zet tussen twee alinea’s één lege regel. Elke zin staat op één regel.
- Elke zin bestaat uit Japanse tokens, gevolgd door | en één natuurlijke Nederlandse vertaling van de zin. Gebruik een spatie tussen tokens. Elk token is spelling/kana/Nederlandse_betekenis. Laat kana leeg als er geen kanji in het token staan. Gebruik underscores binnen de Nederlandse betekenis van een token. Geef ook partikels een korte uitleg. Zet de afsluitende Japanse punt direct voor |. Vertaal in de context van de zin. Laat geen woorden weg.
Voorbeeld van één zin:
猫/ねこ/kat が//onderwerp 窓/まど/raam の//van 前/まえ/voorkant に//bij います//is。| De kat zit voor het raam.`
}
function transfer(){
 return `<section class="panel setup exchange"><div class="topline">${btn('read',I('ArrowLeft'),'round','aria-label="Terug"')}<b>${opt.readLevel} · ${opt.length} ${opt.length===1?'pagina':'pagina’s'}</b></div>
 <h1>Verhaal met ChatGPT</h1>
 <h3>1. Kopieer je opdracht</h3><p>${esc(opt.topic)}</p>
 ${btn('copyPrompt','Kopieer opdracht','primary full')}
 <details><summary>Opdracht bekijken</summary><textarea id="instructions" readonly rows="6">${esc(promptFor(opt))}</textarea></details>
 <h3>2. Laat ChatGPT schrijven</h3><p>Plak de opdracht in een nieuwe chat. Kopieer het hele antwoord zodra het verhaal af is.</p>
 <a class="link" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT ${I('ArrowUpRight')}</a>
 <h3>3. Open je verhaal</h3><textarea id="paste" autocorrect="off" spellcheck="false" aria-label="Antwoord van ChatGPT" rows="5" placeholder="Plak hier het antwoord van ChatGPT…"></textarea>
 <p role="alert" id="importError"></p>${btn('importStory',I('BookOpen')+'Lees verhaal','primary full')}</section>`
}
async function copyPrompt(){
 let area=$('#instructions');
 try{await navigator.clipboard.writeText(area.value);notice('Opdracht gekopieerd. Plak hem in ChatGPT.')}
 catch{area.parentElement.open=true;area.focus();area.select();notice('Kies ‘Kopieer’ bij de geselecteerde opdracht.')}
}
function parseBook(raw,expected){
 let title='',pages=[],page=null,para=true;
 const lines=raw.replace(/\r/g,'').replace(/```(?:text|plaintext|txt)?/gi,'').split('\n');
 for(let i=0;i<lines.length;i++){
 const l=lines[i].trim();
 if(!l){para=true;continue}
 if(/^TITEL\s*:/i.test(l)){title=l.slice(l.indexOf(':')+1).trim();continue}
 if(/^={3,}(?:\s*(?:pagina\s*)?\d+\s*=*)?$/i.test(l)){page=[];pages.push(page);para=true;continue}
 if(!page){if(!title)title=l;continue}
 const divider=l.search(/[|｜]/);
 if(divider<0)throw Error(`Regel ${i+1} mist de Nederlandse vertaling. Vraag ChatGPT die regel in het gevraagde formaat te geven.`);
 const nl=l.slice(divider+1).trim();
 let jp=l.slice(0,divider).trim().replaceAll('／','/');
 const stop=jp.match(/[。！？!?]+$/)?.[0]||'。';
 const words=jp.replace(/[。！？!?]+$/,'').trim().split(/\s+(?=[^\sa-zA-Z/]+\/)/).map(t=>{
 const [w,r,...gloss]=t.split('/'),meaning=gloss.join('/').replaceAll('_',' ').trim();
 if(!w||!meaning||!nl||(/\p{Script=Han}/u.test(w)&&!r))throw Error(`Controleer regel ${i+1}. Een woord, uitspraak of vertaling ontbreekt bij ‘${t.slice(0,35)}’.`);
 return [w,r,meaning]
 });
 page.push({nl,words,para,stop});para=false
 }
 if(pages.length!==expected)throw Error(`Kaku herkent ${pages.length} van de ${expected} gevraagde pagina’s. Plak het hele antwoord met === vóór elke pagina.`);
 for(let [i,p] of pages.entries()){
 const size=p.reduce((n,s)=>n+s.words.map(w=>w[0]).join('').length,0);
 if(size<220||p.length<4)throw Error(`Pagina ${i+1} is te kort. Vraag ChatGPT om een volledige pagina van 330 tot 400 Japanse tekens.`);
 if(p.filter(s=>s.para).length<3)for(let k=0;k<4;k++)p[Math.floor(k*p.length/4)].para=true
 }
 return {title:title||'Mijn verhaal',pages}
}
function importStory(){
 try{story=parseBook($('#paste').value,opt.length);pg=0;go('reader',true)}
 catch(err){$('#importError').textContent=err.message;$('#importError').scrollIntoView({block:'nearest'})}
}
