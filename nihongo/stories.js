
'use strict';
// Each token stores the spelling, reading and contextual Dutch gloss.
const characters=[
 [/kat|poes|neko|toffee|猫|kitten|kater/,'猫/ねこ/de kat'],
 [/hond|puppy|犬/,'犬/いぬ/de hond'],[/vos|kitsune|狐/,'狐/きつね/de vos'],
 [/geest|spook|y[oō]kai|horror|おばけ/,'おばけ//het spook'],[/konijn|うさぎ/,'うさぎ//het konijn'],
 [/robot|ロボット/,'ロボット//de robot'],[/draak|竜/,'竜/りゅう/de draak'],[/vogel|鳥/,'鳥/とり/de vogel'],
 [/meisje|dochter|女の子/,'女の子/おんなのこ/het meisje'],[/jongen|zoon|男の子/,'男の子/おとこのこ/de jongen'],
 [/student|scholier|学生/,'学生/がくせい/de student'],[/oma|祖母/,'おばあさん//de oude vrouw'],
 [/opa|祖父/,'おじいさん//de oude man'],[/vriend|友達/,'友達/ともだち/de vriend'],
 [/bakker|パン屋/,'パン屋さん/ぱんやさん/de bakker'],[/samurai|samoerai|侍/,'侍/さむらい/de samoerai'],
 [/heks|magie|魔女/,'魔女/まじょ/de heks'],[/leraar|docent/,'先生/せんせい/de leraar'],
 [/reiziger|reis|旅/,'旅人/たびびと/de reiziger'],[/beer|熊/,'熊/くま/de beer'],[/ninja/,'忍者/にんじゃ/de ninja']];
const places=[
 [/tok[iy]o|東京/,'東京/とうきょう/Tokio'],[/kyoto|京都/,'京都/きょうと/Kyoto'],[/osaka|大阪/,'大阪/おおさか/Osaka'],
 [/zee|kust|strand|oceaan|海/,'海/うみ/de zee'],[/bos|woud|森/,'森/もり/het bos'],[/berg|fuji|山/,'山/やま/de berg'],
 [/school|学校/,'学校/がっこう/de school'],[/winkel|konbini|supermarkt|コンビニ/,'コンビニ//de buurtwinkel'],
 [/café|cafe|koffie|喫茶/,'喫茶店/きっさてん/het café'],[/bakkerij|brood/,'パン屋/ぱんや/de bakkerij'],
 [/tempel|寺/,'お寺/おてら/de tempel'],[/bibliotheek|本|boeken/,'図書館/としょかん/de bibliotheek'],
 [/kasteel|城/,'お城/おしろ/het kasteel'],[/dorp|村/,'村/むら/het dorp'],[/park|bloesem|桜|tuin/,'公園/こうえん/het park'],
 [/eiland|島/,'島/しま/het eiland'],[/stad|町/,'町/まち/de stad'],[/trein|station|電車|駅/,'駅/えき/het station'],
 [/japan|日本/,'日本/にほん/Japan'],[/huis|家/,'家/いえ/het huis'],[/markt|vis/,'市場/いちば/de markt']];
function localStory({topic,readLevel,length}){
 const t=topic.toLowerCase(),pick=a=>a[Math.floor(Math.random()*a.length)],lookup=a=>a.find(([re])=>re.test(t))?.[1];
 let who=lookup(characters),where=lookup(places);
 const ride=/trein|電車|spoor/.test(t),night=/nacht|avond|maan|夜/.test(t),rain=/regen|雨/.test(t);
 if(!who&&!where&&!night&&!rain&&!/mysterie|winter|zomer|lente|herfst|vriendschap|brief|sleutel|feest|sneeuw|verdwaal|tijdreis/.test(t))return null;
 who||=pick(['ユキ//Yuki','ハル//Haru','ソラ//Sora','ミナ//Mina']);
 where||=pick(places.slice(3,10))[1];
 let obj=/sleutel/.test(t)?'鍵/かぎ/de sleutel':/brief/.test(t)?'手紙/てがみ/de brief':pick(['写真/しゃしん/de foto','手紙/てがみ/de brief','鍵/かぎ/de sleutel','地図/ちず/de kaart']);
 const color=pick(['青い/あおい/blauw','赤い/あかい/rood','白い/しろい/wit']);
 let time=night?'夜/よる/avond':pick(['朝/あさ/ochtend','昼/ひる/middag']);
 const a=who.split('/')[2],p=where.split('/')[2],o=obj.split('/')[2].replace(/^de /,''),c=color.split('/')[2],u=time.split('/')[2];
 const cap=s=>s[0].toUpperCase()+s.slice(1);
 const lex={A:who,P:where,O:obj,C:color,T:time,は:'は//geeft het onderwerp aan',が:'が//geeft aan wie of wat',を:'を//markeert het lijdend voorwerp',の:'の//van',に:'に//naar, op of in',で:'で//in of met',と:'と//met',も:'も//ook',へ:'へ//naar',から:'から//vanaf',です:'です//is',でした:'でした//was',私:'私/わたし/ik',箱:'箱/はこ/de doos',中:'中/なか/binnenin',声:'声/こえ/de stem',家:'家/いえ/het huis',人:'人/ひと/de persoon',明日:'明日/あした/morgen',名前:'名前/なまえ/de naam',音:'音/おと/het geluid',時計:'時計/とけい/de klok'};
 function s(j,nl){return {words:j.split(/ (?=[^a-z])/) .map(x=>(lex[x]||x).split('/')),nl:cap(nl)}}
 const idx=levels.indexOf(readLevel);
 const lvl=(...arr)=>s(...arr[idx]);
 const start=[
 s('ある//een T 、//pauze A は '+(ride&&p!=='het station'?'電車/でんしゃ/de trein で ':'')+'P へ 行きました/いきました/ging',`Op een ${u} ging ${a} ${ride&&p!=='het station'?'met de trein ':''}naar ${p}.`),
 rain?s('雨/あめ/regen が 降っていました/ふっていました/viel','Het regende.'):s('そこ//daar に は だれも//niemand いませんでした//was er','Daar was helemaal niemand.'),
 lvl(['C 箱 が ありました//er was',`Er stond een ${c==='wit'?'witte':c+'e'} doos.`],
 ['歩いている/あるいている/aan het lopen と//toen 、//pauze C 箱 が 見えました/みえました/werd zichtbaar',`Onderweg kwam er een ${c==='wit'?'witte':c+'e'} doos in zicht.`],
 ['C 箱 を 見つけた/みつけた/vond のは//dat was その時/そのとき/op dat moment でした',`Precies toen vond ${a} een ${c==='wit'?'witte':c+'e'} doos.`],
 ['目/め/oog に 留まった/とまった/viel のは//wat 、//pauze 見覚え/みおぼえ/herinnering の ある//met C 箱 だった//was',`Een bekend uitziende ${c==='wit'?'witte':c+'e'} doos viel op.`],
 ['人目/ひとめ/de aandacht を 避ける/さける/vermijden かのように//alsof 、//pauze C 箱 が ひっそりと//ongemerkt 置かれていた/おかれていた/was neergezet',`Er stond onopvallend een ${c==='wit'?'witte':c+'e'} doos, alsof die zich aan het oog wilde onttrekken.`]),
 s('箱 の 中 に O が ありました//er lag',`In de doos lag een ${o}.`)];
 const middle=[
 [s('A は O を 手/て/hand に 取りました/とりました/pakte',`${a} pakte de ${o} op.`),
 s('小さな/ちいさな/kleine 音 が しました//klonk','Er klonk een zacht geluid.'),
 lvl(['時計 の 音 です','Het is een klok.'],['時計 が 動き始めました/うごきはじめました/begon te lopen','Een klok begon te lopen.'],['時計 が 動き出した/うごきだした/begon te lopen ようです//het lijkt','Het leek alsof een klok was gaan lopen.'],['時計 が 動き出した/うごきだした/begon te lopen に違いない/にちがいない/zonder twijfel','Er was vast een klok gaan lopen.'],['時計 が 時/とき/tijd を 刻み始めた/きざみはじめた/begon te tikken 途端/とたん/zodra 、//pauze 風/かぜ/wind が やんだ//ging liggen','Zodra de klok begon te tikken, ging de wind liggen.']),
 s('でも//maar 、//pauze 時計 は どこにも//nergens ありません//is er niet','Maar er is nergens een klok te zien.')],
 [s('急に/きゅうに/plotseling 、//pauze 風/かぜ/wind が 吹きました/ふきました/waaide','Plotseling stak de wind op.'),
 s('箱 が 少し/すこし/een beetje 動きました/うごきました/bewoog','De doos bewoog een beetje.'),
 lvl(['中 に 紙/かみ/papier が あります//er ligt','Er ligt papier in.'],['中 に 紙/かみ/papier が 入っていました/はいっていました/zat erin','Er zat een papiertje in.'],['底/そこ/de bodem に 紙/かみ/papier が 残っている/のこっている/overgebleven ことに//dat 気づきました/きづきました/merkte op',`${a} merkte dat er nog papier op de bodem lag.`],['底/そこ/de bodem を 覗く/のぞく/kijken と//toen 、//pauze 紙切れ/かみきれ/snippertje papier が 目/め/oog に 入った/はいった/viel op','Bij een blik op de bodem viel een snippertje papier op.'],['底/そこ/de bodem に 張り付いた/はりついた/vastgeplakte 紙切れ/かみきれ/papiertje を 見落とす/みおとす/over het hoofd zien ところだった//was bijna','Het papiertje dat aan de bodem kleefde was bijna onopgemerkt gebleven.']),
 s('紙/かみ/papier に は 名前 が 一つ/ひとつ/één ありました//stond','Op het papier stond één naam.')],
 [s('それ//dat は A の 名前 でした',`Het was de naam van ${a}.`),s('その//die 下/した/onderkant に 日付/ひづけ/datum が ありました//stond','Daaronder stond een datum.'),
 lvl(['明日 の 日付/ひづけ/datum です','Het is de datum van morgen.'],['よく//goed 見る/みる/kijken と//toen 、//pauze 明日 の 日付/ひづけ/datum でした','Bij nader inzien was het de datum van morgen.'],['なぜか//om een of andere reden 明日 の 日付/ひづけ/datum が 書いてありました/かいてありました/stond geschreven','Vreemd genoeg stond er de datum van morgen.'],['不思議な/ふしぎな/vreemd ことに//genoeg 、//pauze 日付/ひづけ/datum は 明日 の もの//die だった//was','Eigenaardig genoeg was het de datum van morgen.'],['奇妙な/きみょうな/vreemd ことに//genoeg 、//pauze 記された/しるされた/genoteerde 日付/ひづけ/datum は 明日 に ほかならなかった//niets anders dan','De genoteerde datum bleek merkwaardig genoeg die van morgen te zijn.']),
 s('A は 空/そら/de lucht を 見ました/みました/keek naar',`${a} keek naar de lucht.`)],
 [s('遠く/とおく/in de verte から 声 が 聞こえました/きこえました/was hoorbaar','In de verte klonk een stem.'),s('だれか//iemand が A を 呼んでいます/よんでいます/roept',`Iemand roept ${a}.`),
 lvl(['やさしい//vriendelijk 声 です','Het is een vriendelijke stem.'],['前/まえ/vroeger に 聞いた/きいた/gehoord ことがあります//ooit meegemaakt',`${a} had die stem al eens gehoord.`],['聞き覚え/ききおぼえ/herkenning の ある//met 声 でした','Het was een bekende stem.'],['忘れよう/わすれよう/proberen te vergeten としても//ook al 忘れられない/わすれられない/onvergetelijk 声 だった//was','Zelfs met alle moeite was die stem niet te vergeten.'],['忘れよう/わすれよう/proberen te vergeten にも//zelfs als 忘れられぬ/わすれられぬ/niet te vergeten 懐かしい/なつかしい/vertrouwde 声 だった//was','Het was een dierbare stem die je onmogelijk kon vergeten.']),
 s('A は 目/め/ogen を 閉じました/とじました/sloot',`${a} sloot de ogen.`)]];
 const end=[
 lvl(['箱 の 中 から 声 が しました//klonk','Uit de doos klonk een stem.'],['箱 の 中 から 声 が 聞こえてきました/きこえてきました/werd hoorbaar','Er kwam een stem uit de doos.'],['箱 から 聞こえた/きこえた/hoorbare 声 は 自分/じぶん/zelf の 声 でした',`De stem uit de doos was die van ${a} zelf.`],['箱 から 響いた/ひびいた/weerklonk のは//wat 、//pauze 紛れもなく/まぎれもなく/zonder twijfel 自分/じぶん/zelf の 声 だった//was',`Uit de doos klonk onmiskenbaar de eigen stem van ${a}.`],['箱 から 漏れた/もれた/ontsnapte 声 は 、//pauze 驚く/おどろく/verbaasd zijn べき//moeten ことに//genoeg 自分/じぶん/zelf の もの//die だった//was',`Tot grote verbazing van ${a} kwam de eigen stem uit de doos.`]),
 s('「//begin citaat また//weer 明日 、//pauze ここ//hier で 会いましょう/あいましょう/laten we afspreken 」//einde citaat','“Laten we elkaar morgen hier weer zien.”'),
 s('A は 笑って/わらって/glimlachte 、//pauze 箱 を 閉めました/しめました/sloot',`${a} glimlachte en deed de doos dicht.`),
 s('次の日/つぎのひ/de volgende dag 、//pauze そこ//daar に は A が 二人/ふたり/twee personen いました//waren er'.replace('二人/ふたり/twee personen',/kat|hond|konijn|vos|beer|vogel|draak/.test(a)?'二匹/にひき/twee dieren':'二人/ふたり/twee personen'),`De volgende dag was ${a} daar twee keer.`)];
// Alternative journey

 const trainPlot=ride||/reis|station|旅|駅/.test(t);
 if(trainPlot||(!/brief|sleutel|mysterie/.test(t)&&Math.random()<.45)){
 const vehicle=trainPlot?'電車/でんしゃ/de trein':'バス//de bus',v=trainPlot?'trein':'bus';
 lex.V=vehicle;lex.K='切符/きっぷ/het kaartje';
 const scenes=[
 [start[0],s('そこ//daar に 古い/ふるい/oude V が ありました//stond',`Daar stond een oude ${v}.`),
 lvl(['A は V に 乗りました/のりました/stapte in',`${a} stapte in de ${v}.`],
 ['A は V に 乗ってみました/のってみました/probeerde in te stappen',`${a} stapte bij wijze van proef in de ${v}.`],
 ['A は V に 乗る/のる/instappen ことにしました//besloot te',`${a} besloot in de ${v} te stappen.`],
 ['迷った/まよった/aarzelde 末に/すえに/na 、//pauze A は V に 乗った/のった/stapte in',`Na lang aarzelen stapte ${a} in de ${v}.`],
 ['ためらい//aarzeling を よそに//terzijde 、//pauze A の 足/あし/voeten は おのずと//vanzelf 車内/しゃない/het voertuig へ 向かった/むかった/gingen',`Ondanks de aarzeling van ${a} leken de voeten vanzelf de ${v} in te lopen.`]),
 s('席/せき/de zitplaats に C K が 一枚/いちまい/één plat voorwerp ありました//lag',`Op de stoel lag een ${c} kaartje.`)],
 [s('A は K を 拾いました/ひろいました/raapte op',`${a} raapte het kaartje op.`),
 s('小さい/ちいさい/kleine 字/じ/letters が 見えました/みえました/waren zichtbaar','Er waren kleine letters te zien.'),
 lvl(['これ//dit は 何/なん/wat です か//vraag','Wat is dit?'],['何/なん/wat と//citaat 書いてある/かいてある/geschreven staat のでしょうか//ik vraag me af','Wat zou er staan?'],['何度/なんど/hoe vaak 読んでも/よんでも/ook leest 、//pauze 意味/いみ/de betekenis が 分かりません/わかりません/niet begrijpen','Hoe vaak je het ook leest, de betekenis blijft onduidelijk.'],['読めば/よめば/als je leest 読む/よむ/leest ほど//hoe meer 、//pauze 謎/なぞ/het raadsel は 深まった/ふかまった/werd groter','Hoe vaker je het las, hoe groter het raadsel werd.'],['判読/はんどく/ontcijferen しようにも//hoe graag ook 、//pauze 文字/もじ/letters が かすれていた//waren vervaagd','Hoe graag je het ook wilde ontcijferen, de letters waren vervaagd.']),
 s('一つ/ひとつ/één だけ//alleen 読めました/よめました/kon lezen','Slechts één teken was leesbaar.')],
 [s('それ//dat は 月/つき/maan でした','Dat was het teken voor maan.'),s('窓/まど/raam の 外/そと/buitenkant は 真っ暗/まっくら/pikdonker でした','Buiten was het pikdonker.'),
 lvl(['星/ほし/sterren が たくさん//veel あります//zijn er','Er zijn veel sterren.'],['星/ほし/sterren が 見える/みえる/zichtbaar ようになりました//werden','Er werden sterren zichtbaar.'],['まるで//net alsof 宇宙/うちゅう/heelal に いる//zijn ようでした//het leek','Het leek wel alsof ze in het heelal waren.'],['星/ほし/sterren に 囲まれた/かこまれた/omringd ような//alsof 気/き/gevoel が した//had','Het voelde alsof de sterren overal om je heen stonden.'],['見渡す/みわたす/om je heen kijken 限り/かぎり/zover 、//pauze 無数/むすう/ontelbaar の 星/ほし/sterren が 瞬いていた/またたいていた/twinkelden','Zover het oog reikte twinkelden ontelbare sterren.']),
 s('月/つき/maan だけ//alleen が 見えません/みえません/is niet zichtbaar','Alleen de maan was nergens te zien.')],
 [s('隣/となり/ernaast の 席/せき/de stoel に 子供/こども/een kind が いました//zat','Op de stoel ernaast zat een kind.'),
 s('子供/こども/het kind は 外/そと/buiten を 指しました/さしました/wees naar','Het kind wees naar buiten.'),
 lvl(['あれ//dat は 地球/ちきゅう/de aarde です','Dat is de aarde.'],['地球/ちきゅう/de aarde が 小さく/ちいさく/klein 見えました/みえました/leek','De aarde leek klein.'],['地球/ちきゅう/de aarde が だんだん//langzaam 小さく/ちいさく/klein なっていきます//wordt steeds','De aarde wordt steeds kleiner.'],['地球/ちきゅう/de aarde は 徐々に/じょじょに/geleidelijk 遠ざかりつつ/とおざかりつつ/aan het verdwijnen あった//was','De aarde raakte geleidelijk verder uit zicht.'],['地球/ちきゅう/de aarde は もはや//inmiddels 青い/あおい/blauw 点/てん/stipje にすぎなかった//niets meer dan','De aarde was inmiddels nog maar een blauw stipje.']),
 s('二人/ふたり/de twee は 何も/なにも/niets 言いませんでした/いいませんでした/zeiden','Geen van beiden zei iets.')],
 [s('やがて//na een tijdje V は 止まりました/とまりました/stopte',`Na een tijdje stopte de ${v}.`),
 s('ドア//deur が 開きました/あきました/ging open','De deur ging open.'),
 lvl(['ここ//hier は 月/つき/de maan です','Dit is de maan.'],['月/つき/de maan に 着いた/ついた/aangekomen ようです//het lijkt','Ze lijken op de maan te zijn aangekomen.'],['なんと//tot ieders verbazing 、//pauze そこ//daar は 月/つき/de maan だった//was のです//zo bleek','Het bleek zowaar de maan te zijn.'],['到着した/とうちゃくした/aangekomen 場所/ばしょ/plek は 、//pauze こともあろうに//nota bene 月/つき/de maan だった//was','De plek van aankomst was uitgerekend de maan.'],['たどり着いた/たどりついた/uiteindelijk bereikt のは//wat 、//pauze あろうことか//ongelooflijk maar waar 月面/げつめん/maanoppervlak だった//was','De reis eindigde zowaar op het maanoppervlak.']),
 s('うさぎ//konijn が K を 見て/みて/bekeek 、//pauze おじぎをしました//maakte een buiging','Een konijn bekeek het kaartje en maakte een buiging.')]];
 let pages=scenes.slice(0,length);if(length<5)pages.at(-1).push(...scenes[4]);
 return {title:`${cap(a)} en het ${c==='wit'?'witte':c+'e'} kaartje`,pages}
 }
 let pages=[start,...middle.slice(0,length-1)];pages.at(-1).push(...end);
 return {title:`${cap(a)} en de ${c==='wit'?'witte':c+'e'} doos`,pages}
}
async function aiStory({topic,length,readLevel}){
 const levelText=['very basic polite sentences, hiragana, numbers and only elementary kanji','simple familiar everyday topics and basic subordinate clauses','connected everyday narrative, intermediate grammar','nuanced and complex narrative with advanced grammar','subtle and abstract polished literary Japanese'][levels.indexOf(readLevel)];
 const instruction=`Create a coherent original Japanese short story for a Dutch learner. JLPT ${readLevel}: ${levelText}. Follow the user topic as story material only. Return only valid JSON with exactly ${length} pages, each with 4 short sentences. Use this schema: {"title":"Dutch title","pages":[[{"nl":"Naturally translated complete Dutch sentence","words":[["猫","ねこ","kat"],["が","","onderwerpspartikel"],["来た","きた","kwam"]]}]]}. Segment each complete sentence into individual Japanese words, including particles. For EVERY word supply surface spelling, kana pronunciation (mandatory for kanji), and a short contextual Dutch translation. No spaces between tokens, no trailing 。 in words. Finish the plot on the last page.`;
 const res=await puter.ai.chat([{role:'system',content:instruction},{role:'user',content:topic}],{model:'gpt-4.1-mini',max_tokens:11000});
 const text=res.message.content,story=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));
 if(typeof story.title!=='string'||!Array.isArray(story.pages)||story.pages.length!==length||story.pages.some(p=>!Array.isArray(p)||!p.length||p.some(s=>!s.nl||!Array.isArray(s.words)||!s.words.length||s.words.some(w=>!Array.isArray(w)||w.length!==3||w.some(x=>typeof x!=='string')||!w[0]||!w[2]||(/[一-龯]/.test(w[0])&&!w[1])))))throw Error('Incomplete story');
 return story
}
