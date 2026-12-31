// Run with node nihongo/tests/readings.cjs (Node 20+ with Japanese ICU).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {gunzipSync}=require('node:zlib');
const file=name=>fs.readFileSync(path.join(__dirname,'..',name));
const sandbox=vm.createContext({document:{addEventListener(){}},lessons:[],
 annotate:(word,kana)=>kana||word});
for(const fileName of ['verbs.js','reader.js','speech.js','kumo.js']){
 vm.runInContext(file(fileName).toString(),sandbox,{filename:fileName})
}
const data=gunzipSync(Buffer.concat(Array.from({length:7},(_,i)=>file('kana'+i+'.bin'))));
sandbox.dictionary=new Map(data.toString().split('\n').map(line=>line.split(' ')));
vm.runInContext('readings=dictionary',sandbox);

function check(sentence,selection,reading,meaning,occurrence=0){
 const ctx=sandbox.readingContext(sentence);
 let start=-1;
 for(let i=0;i<=occurrence;i++)start=sentence.indexOf(selection,start+1);
 assert.ok(start>=0);
 assert.equal(sandbox.pronounce(selection,ctx,start),reading,sentence);
 if(meaning)assert.equal(sandbox.wordSense(selection,sentence,start).nl,meaning,sentence)
}
const school='二時間目の後、ゆうたがぼくのところへ来た。';
check(school,'後','あと','na, erna');
check(school,'二時間目の後','にじかんめのあと','na het 2e lesuur');
check(school,'来た','きた');
const both='授業の後、二時間後に会う。';
check(both,'後','あと','na, erna');
check(both,'後','ご','later',1);
check(both,'後に','ごに','later');
check(both,'二時間後','にじかんご','2 uur later');
check('食べた後で会う。','後で','あとで');
check('飲んだ後に寝た。','後に','あとに');
check('午後、後ろを見た。','午後','ごご');
check('午後、後ろを見た。','後ろ','うしろ');
check('後（のち）に行く。','後','のち');
check('五分後に着く。','五分','ごふん');
check('何ですか。','何','なん');
check('何を食べる？','何','なに');
check('四月一日に一日かかった。','一日','ついたち');
check('四月一日に一日かかった。','一日','いちにち',null,1);
check('あの方は誰ですか。','方','かた');
check('こちらの方がいい。','方','ほう');
check('ここで降ります。','降ります','おります');
check('雨が降ります。','降ります','ふります');
check('コップを割ってしまいました。','割ってしまいました','わってしまいました');
check('この店は何時に開きますか。','開きます','あきます');
check('会議を開く。','開く','ひらく');
check('初めて行く。','初めて','はじめて');
const verbs=vm.runInContext('japaneseVerbs',sandbox);
assert.ok(verbs.canInflect('降りる','降ります'));
assert.ok(verbs.canInflect('降る','降ります'));
assert.ok(!verbs.canInflect('降りる','降って'));
const kumo=vm.runInContext('Kumo',sandbox);
function speech(text){
 return sandbox.speechLine({cloneNode:()=>({textContent:text,querySelectorAll:()=>[]})})
}
const voice=speech(school);
assert.match(voice.text,/のあと、.*へきた。$/);
assert.equal(voice.offsets[voice.text.indexOf('あと')+1],school.indexOf('後'));
assert.equal(voice.offsets[voice.text.indexOf('ゆうた')],school.indexOf('ゆうた'));
assert.equal(speech('美咲（みさき）の後（のち）').text,'みさきののち');
assert.match(speech(both).text,/のあと、二時間ごに/);
// Compare the ids sent to the synthesizer, independent of word boundaries.
const ids=s=>Array.from(kumo.encode(s)).filter(id=>id!==16);
assert.deepEqual(ids(school),ids('に じかん め の あと、ゆうた が ぼく の ところ へ きた。'));
assert.deepEqual(ids('二時間後に会う。'),ids('に じかん ごに あう。'));
assert.deepEqual(ids('後（のち）に。'),ids('のち に。'));
assert.deepEqual(ids('ここで降ります。'),ids('ここ で おります。'));
assert.deepEqual(ids('雨が降ります。'),ids('あめ が ふります。'));
