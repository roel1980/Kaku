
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
 lvl(['C 箱 が ありました//er was',`Er stond een ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} doos.`],
 ['歩いている/あるいている/aan het lopen と//toen 、//pauze C 箱 が 見えました/みえました/werd zichtbaar',`Onderweg kwam er een ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} doos in zicht.`],
 ['C 箱 を 見つけた/みつけた/vond のは//dat was その時/そのとき/op dat moment でした',`Precies toen vond ${a} een ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} doos.`],
 ['目/め/oog に 留まった/とまった/viel のは//wat 、//pauze 見覚え/みおぼえ/herinnering の ある//met C 箱 だった//was',`Een bekend uitziende ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} doos viel op.`],
 ['人目/ひとめ/de aandacht を 避ける/さける/vermijden かのように//alsof 、//pauze C 箱 が ひっそりと//ongemerkt 置かれていた/おかれていた/was neergezet',`Er stond onopvallend een ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} doos, alsof die zich aan het oog wilde onttrekken.`]),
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
 s('次の日/つぎのひ/de volgende dag 、//pauze そこ//daar に は A が 二人/ふたり/twee personen いました//waren er'.replace('二人/ふたり/twee personen',/kat|hond|konijn|vos|beer|vogel|draak/.test(a)?'二匹/にひき/twee dieren':'二人/ふたり/twee personen'),`De volgende dag waren er op die plek twee versies van ${a}.`)];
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
 pages=bookPages(pages,s,lvl,lex,trainPlot);return {title:`${cap(a)} en het ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} kaartje`,pages}
 }
 let pages=[start,...middle.slice(0,length-1)];pages.at(-1).push(...end);
 pages=bookPages(pages,s,lvl,lex,trainPlot);return {title:`${cap(a)} en de ${c==='wit'?'witte':c==='rood'?'rode':'blauwe'} doos`,pages}
}

function bookPages(pages,s,lvl,lex,train){
 const actor=lex.A.split('/')[2],thing=train?'het kaartje':'de doos',loc=train?'de stoel':'de doos';
 Object.assign(lex,{
  X:train?lex.K:lex.箱,Y:train?'席/せき/de stoel':lex.箱,
  た: 'た//verleden tijd',で:'で//in of met',や:'や//en onder meer',から:'から//vanaf',まで:'まで//tot',だけ:'だけ//alleen',
  だ:'だ//is',そこ:'そこ//daar',これ:'これ//dit',それ:'それ//dat',この:'この//deze',その:'その//die',もう:'もう//al of nog',また:'また//weer',でも:'でも//maar',まだ:'まだ//nog',そして:'そして//en toen',少し:'少し/すこし/een beetje',
  見ました:'見ました/みました/keek naar',聞こえました:'聞こえました/きこえました/was te horen',ありました:'ありました//was er',いました:'いました//was aanwezig',大きな:'大きな/おおきな/grote',小さな:'小さな/ちいさな/kleine',白い:'白い/しろい/witte',赤い:'赤い/あかい/rode',目:'目/め/ogen',色:'色/いろ/kleur',手:'手/て/hand',風:'風/かぜ/wind',外:'外/そと/buiten',空:'空/そら/lucht',窓:'窓/まど/raam',道:'道/みち/weg',字:'字/じ/letter',絵:'絵/え/tekening',今:'今/いま/nu',今日:'今日/きょう/vandaag',朝:'朝/あさ/ochtend',夜:'夜/よる/nacht',前:'前/まえ/voor',後ろ:'後ろ/うしろ/achter',横:'横/よこ/naast',上:'上/うえ/bovenop',下:'下/した/onder',町:'町/まち/stadje',店:'店/みせ/winkel',駅:'駅/えき/station',女の子:'女の子/おんなのこ/meisje',子:'子/こ/kind',紙:'紙/かみ/papier',鳥:'鳥/とり/vogel',花:'花/はな/bloem',水:'水/みず/water',川:'川/かわ/rivier',橋:'橋/はし/brug',光:'光/ひかり/licht',丸い:'丸い/まるい/ronde',星:'星/ほし/ster',月:'月/つき/maan',海:'海/うみ/zee',鈴:'鈴/すず/belletje','、':'、//leespauze'
 });
 function block(raw){
 const a=raw.trim().split('\n').map(l=>{let [j,n]=l.trim().split('|');return s(j,n.replaceAll('@',actor).replaceAll('#',thing).replaceAll('~',loc))});
 a[0].para=true;return a
 }
 const more=[
 [block(`
 A は X を よく//goed 見ました|@ bekeek # aandachtig.
 右/みぎ/rechterkant の 角/かど/hoek に 小さな 鳥 の 絵 が ありました|In de rechterhoek stond een tekeningetje van een vogel.
 鳥 は 白い 花 を 一つ/ひとつ/één くわえていました//hield in de snavel|De vogel had één witte bloem in zijn snavel.
 その 花 を 、 A は よく//goed 知っていました/しっていました/kende|Die bloem kende @ maar al te goed.
 家 の 後ろ に も 同じ/おなじ/dezelfde 花 が たくさん//veel あります//zijn er|Achter het huis groeien ook veel van die bloemen.`),
 block(`
 春/はる/voorjaar に なると//zodra het wordt 、 川 の 近く/ちかく/in de buurt は 真っ白/まっしろ/helemaal wit に なります//wordt|In de lente kleurt de hele rivieroever wit.
 小さい/ちいさい/klein 時/とき/toen 、 A は 毎日/まいにち/elke dag そこ で 遊びました/あそびました/speelde|Als kleintje speelde @ daar iedere dag.
 橋 の 下 に は 古い/ふるい/oude 船/ふね/boot が ありました|Onder de brug lag een oude boot.
 雨/あめ/regen の 日/ひ/dag は 、 その 船/ふね/boot の 中 で 雨/あめ/regen の 音 を 聞きました/ききました/luisterde naar|Op regenachtige dagen luisterde @ in die boot naar het getik van de regen.`),
 block(`
 今 も あの//die daar 船/ふね/boot は ある//er zijn でしょうか//zou het|Zou die boot er nog liggen?
 A は 目 を 閉じて/とじて/sloot 、 昔/むかし/vroeger の 川 を 思い出しました/おもいだしました/dacht terug aan|@ sloot de ogen en dacht terug aan de rivier van vroeger.
 その 時/とき/moment 、 どこか//ergens で 水 の 音 が しました//klonk|Op dat moment klonk er ergens water.
 A は すぐに//meteen 目 を 開けました/あけました/opende|@ deed meteen de ogen open.
 絵 の 鳥 は もう そこ に いませんでした//was er niet|De getekende vogel was verdwenen.`)],
 [block(`
 A は もう 一度/いちど/één keer X を 見ました|@ keek nog eens naar #.
 鳥 の 絵 の 代わり/かわり/in plaats に 、 今度/こんど/deze keer は 赤い 線/せん/lijn が 一本/いっぽん/één lange vorm ありました|In plaats van de vogel stond er nu een rode lijn.
 線/せん/lijn は 左/ひだり/links から 右/みぎ/rechts まで 長く/ながく/lang 続いていました/つづいていました/liep door|De lijn liep helemaal van links naar rechts.
 その 真ん中/まんなか/midden に 小さな 橋 が 見えました/みえました/was zichtbaar|Precies in het midden was een bruggetje te zien.`),
 block(`
 橋 の 上 に 女の子 が 一人/ひとり/één persoon 立っていました/たっていました/stond|Op de brug stond een meisje.
 黄色い/きいろい/gele 帽子/ぼうし/hoed を かぶって//droeg 、 手 に は 赤い 傘/かさ/paraplu を 持っていました/もっていました/hield vast|Ze droeg een gele hoed en hield een rode paraplu vast.
 雨/あめ/regen は 降っていません/ふっていません/valt niet|Het regende helemaal niet.
 でも 、 その 子 の 足/あし/voeten の 下 だけ が ぬれていました//was nat|Toch was het precies onder haar voeten nat.
 どうして//waarom でしょう//zou dat zijn|Hoe kon dat?`),
 block(`
 女の子 は ゆっくり//langzaam 傘/かさ/paraplu を 開きました/ひらきました/opende|Langzaam klapte het meisje de paraplu open.
 すると//daarop 、 白い 鳥 が 一羽/いちわ/één vogel 飛び出しました/とびだしました/vloog naar buiten|Plotseling vloog er een witte vogel uit.
 鳥 は 橋 の 上 を 二回/にかい/twee keer 回って/まわって/cirkelde 、 遠く/とおく/ver weg へ 飛んでいきました/とんでいきました/vloog weg|De vogel cirkelde twee keer boven de brug en vloog toen de verte in.
 女の子 は こちら//deze kant を 見て/みて/keek 、 小さく/ちいさく/voorzichtig 手 を 振りました/ふりました/zwaaide|Het meisje keek deze kant op en zwaaide even.`)],
 [block(`
 A は 静かに/しずかに/stil 一つ/ひとつ/één 、 二つ/ふたつ/twee 、 三つ/みっつ/drie と//citaat 数えました/かぞえました/telde|@ telde in stilte tot drie.
 けれども//maar 、 何も/なにも/niets 変わりませんでした/かわりませんでした/veranderde|Maar er veranderde niets.
 あたり//omgeving は とても//heel 静か/しずか/stil でした|Het was overal heel stil.
 自分/じぶん/eigen の 息/いき/adem の 音 だけ が 聞こえました|Alleen de eigen ademhaling was te horen.
 A は そっと//voorzichtig Y の 下 を 見ました|@ keek voorzichtig onder ~.`),
 block(`
 そこ に は 小さな ガラス//glas の 瓶/びん/flesje が ありました|Daar lag een glazen flesje.
 瓶/びん/flesje の 中 に は 青い/あおい/blauw 水 が 半分/はんぶん/half ぐらい//ongeveer 入っていました/はいっていました/zat erin|Het was ongeveer halfvol met blauw water.
 中 で 魚/さかな/vis が 一匹/いっぴき/één dier 泳いでいました/およいでいました/zwom|Er zwom een visje in.
 いいえ//nee 、 よく//goed 見ると/みると/bij nader inzien 、 魚/さかな/vis ではありません//is het niet|Nee, bij nader inzien was het helemaal geen vis.
 小さな 白い 船/ふね/boot でした|Het was een piepklein wit bootje.`),
 block(`
 船/ふね/boot に は 窓 が 三つ/みっつ/drie ありました|Het bootje had drie raampjes.
 一つ目/ひとつめ/de eerste の 窓 から 朝 の 光 が 出ていました/でていました/kwam naar buiten|Uit het eerste raam straalde ochtendlicht.
 二つ目/ふたつめ/de tweede の 窓 から は 夜 の 海 が 見えました/みえました/was te zien|Door het tweede was de zee bij nacht te zien.
 三つ目/みっつめ/de derde の 窓 に は 、 A の 顔/かお/gezicht が 映っていました/うつっていました/werd weerspiegeld|In het derde raam zag @ het eigen gezicht weerspiegeld.`)],
 [block(`
 A は 少し びっくりしました//schrok|@ schrok even.
 あの//die 小さな 瓶/びん/flesje の 中 から 、 いい//lekker におい//geur が しました//kwam|Uit het kleine flesje kwam een heerlijke geur.
 朝 ご飯/ごはん/maaltijd の におい//geur です|Het rook naar ontbijt.
 焼いた/やいた/geroosterd パン//brood と 温かい/あたたかい/warme 牛乳/ぎゅうにゅう/melk の におい//geur でした|De geur van geroosterd brood en warme melk.
 A は 急に/きゅうに/ineens おなかがすきました//kreeg honger|Ineens kreeg @ honger.`),
 block(`
 昔/むかし/vroeger 、 橋 の 横 に パン屋/ぱんや/bakkerij が ありました|Vroeger stond er naast de brug een bakkerij.
 店 の おばあさん//oude vrouw は 、 いつも//altijd 朝 五時/ごじ/vijf uur に 起きました/おきました/stond op|De oude vrouw van de winkel stond altijd om vijf uur op.
 町 の 人 が まだ 寝ている/ねている/slapen 時/とき/terwijl 、 そこ だけ は 明るかった/あかるかった/was verlicht です|Terwijl iedereen in het stadje nog sliep, brandde alleen daar licht.
 店 の ドア//deur に は 銀色/ぎんいろ/zilverkleurig の 鈴 が ありました|Aan de winkeldeur hing een zilverkleurig belletje.`),
 block(`
 ドア//deur を 開けると/あけると/bij het openen 、 鈴 が 二回/にかい/twee keer 鳴りました/なりました/rinkelde|Als de deur openging, rinkelde het belletje twee keer.
 一回目/いっかいめ/de eerste keer は 高い/たかい/hoge 音 、 二回目/にかいめ/de tweede keer は 低い/ひくい/lage 音 です|Eerst een hoge toon, dan een lage.
 今 、 その 懐かしい/なつかしい/vertrouwde 音 が 聞こえました|Nu klonk dat vertrouwde geluid weer.
 A は もう 一度/いちど/één keer 耳/みみ/oren を すませました//spitste|@ spitste de oren om het nog eens te horen.`)],
 [block(`
 A は しばらく//een tijdje 何も/なにも/niets 言いませんでした/いいませんでした/zei niet|@ zei een tijdje niets.
 昔/むかし/vroeger の 町 の こと//dingen を 考えていました/かんがえていました/dacht na over|De gedachten gingen naar het stadje van vroeger.
 あの//die パン屋/ぱんや/bakkerij は 、 今 は もう ありません//bestaat niet|De bakkerij bestaat inmiddels niet meer.
 店 の あった//waar het stond 所/ところ/plek に は 大きな 木/き/boom が 一本/いっぽん/één lang voorwerp あります//staat|Op de plek van de winkel staat nu een grote boom.
 毎年/まいとし/elk jaar 、 白い 花 が 咲きます/さきます/bloeien|Elk jaar bloeien er witte bloemen aan.`),
 block(`
 去年/きょねん/vorig jaar の 春/はる/lente 、 A は その 木/き/boom の 下 で 一日/いちにち/één dag 過ごしました/すごしました/bracht door|Vorig voorjaar bracht @ een hele dag onder die boom door.
 昼/ひる/middag に なると//zodra het werd 、 学校/がっこう/school から 子供たち/こどもたち/kinderen が 帰ってきました/かえってきました/kwamen terug|Rond het middaguur kwamen de kinderen terug van school.
 子供たち/こどもたち/kinderen は 花 を 集めて/あつめて/verzamelden 、 川 に 浮かべました/うかべました/lieten drijven|Ze verzamelden de bloemen en lieten ze op de rivier drijven.
 花 は 小さな 船/ふね/boot の ように//zoals 見えました/みえました/zagen eruit|De bloemen leken wel bootjes.`),
 block(`
 その 中 の 一つ/ひとつ/één が 、 今 ここ//hier に あります//is er|Een van die bloemen is nu hier.
 A の すぐ//vlak 前 に 、 白い 鳥 が 来ました/きました/kwam|Een witte vogel kwam vlak voor @ zitten.
 鳥 は 花 を 置いて/おいて/legde neer 、 すぐに//meteen いなくなりました//verdween|De vogel legde de bloem neer en verdween meteen.
 花 の 中 で 、 小さな 鈴 が 二回/にかい/twee keer 鳴りました/なりました/rinkelde|In de bloem rinkelde een klein belletje twee keer.`)]
 ];
 const thoughts=[
 ['A は 少し 待ちました/まちました/wachtte',`${actor} wachtte even.`],
 ['もう 少し 待ってみる/まってみる/proberen te wachten ことにしました//besloot','Het leek het beste nog even af te wachten.'],
 ['不思議な/ふしぎな/vreemde こと//gebeurtenissen が 続く/つづく/blijven gebeuren うちに//terwijl 、 怖く/こわく/bang なくなりました//niet meer zijn','Naarmate de vreemde gebeurtenissen zich opstapelden, verdween de angst.'],
 ['不思議な/ふしぎな/vreemde こと//gebeurtenissen が 続く/つづく/blijven gebeuren にもかかわらず//ondanks 、 不安/ふあん/ongerustheid は 薄れていきました/うすれていきました/nam af','Ondanks alle vreemde gebeurtenissen nam de ongerustheid af.'],
 ['奇妙な/きみょうな/wonderlijke 出来事/できごと/gebeurtenissen が 相次ぐ/あいつぐ/elkaar opvolgen 中/なか/terwijl 、 不安/ふあん/ongerustheid どころか//verre van むしろ//veeleer 安らぎ/やすらぎ/rust すら//zelfs 感じました/かんじました/voelde','De wonderlijke gebeurtenissen volgden elkaar op en tot mijn verbazing groeide er zelfs een gevoel van rust.']];
 const bridges=[
 ['遠く/とおく/in de verte で 何か/なにか/iets が 光りました/ひかりました/lichtte op','In de verte lichtte iets op.'],
 ['遠く/とおく/in de verte で 何か/なにか/iets が 光っている/ひかっている/schittert のが//dat 見えました/みえました/was te zien','In de verte was iets te zien dat schitterde.'],
 ['遠く/とおく/in de verte で 何か/なにか/iets が 光った/ひかった/lichtte op 気/き/gevoel が しました//kreeg','Het leek alsof er in de verte iets oplichtte.'],
 ['遠く/とおく/in de verte で 一瞬/いっしゅん/een ogenblik 光った/ひかった/lichtte op もの//iets が 気になって/きになって/hield bezig 仕方ありませんでした/しかたありませんでした/kon het niet helpen','Dat ene lichtflitsje in de verte bleef maar door het hoofd spelen.'],
 ['遠く/とおく/in de verte で 何か/なにか/iets が 光る/ひかる/oplichten や否や/やいなや/zodra 、 辺り/あたり/omgeving は 静寂/せいじゃく/stilte に 包まれました/つつまれました/werd gehuld','Nauwelijks was er in de verte iets opgelicht of de hele omgeving viel stil.']];
 return pages.map((page,i)=>{
 const start=page.slice(0,4),end=page.slice(4);
 const extra=more[i].flat();
 if(i===0)extra.push(lvl(...thoughts));
 if(i===1)extra.push(lvl(...bridges));
 if(end.length)end[0].para=true;
 return [...start,...extra,...end]
 })
}
