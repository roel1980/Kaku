// Test the request and validation layer without downloading model weights.
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const assert=require('node:assert/strict');
const env=vm.createContext({
 navigator:{gpu:{requestAdapter:async()=>({features:new Set(['shader-f16'])})}},
 localStorage:{getItem:()=>null},$:()=>null
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../context.js'),'utf8'),env);
function stub(answer){
 return env.createLocalJapanese(async()=>({
  async CreateMLCEngine(name){
   assert.match(name,/Qwen3.5-2B-q4f16/);
   return {chat:{completions:{create:async request=>{
    const q=JSON.parse(request.messages[1].content);
    return {choices:[{message:{content:JSON.stringify(answer(q))}}]}
   }}}}
  }
 }))
}
test('selection position and complete sentence determine the cache key',async()=>{
 const calls=[];
 const model=stub(q=>{
  calls.push(q.sentence);
  return {nl:q.sentence.includes('の【後】')?'erna':'later'}
 });
 const text='授業の後、二時間後に会う。';
 const ask=i=>model.analyze(text,i,'後',true,new AbortController().signal);
 assert.equal((await ask(3)).nl,'erna');
 assert.equal((await ask(8)).nl,'later');
 assert.equal((await ask(3)).nl,'erna');
 assert.deepEqual(calls,['授業の【後】、二時間後に会う。','授業の後、二時間【後】に会う。']);
 await assert.rejects(ask(4),/context/)
});
test('ignore malformed readings, never render markup and cancel old selections',async()=>{
 const model=stub(q=>({nl:q.selection==='雨'?'<b>regen</b>':'persoon',kana:'person'}));
 const ctrl=new AbortController();
 await assert.rejects(model.analyze('雨です。',0,'雨',true,ctrl.signal),/translation/);
 const result=await model.analyze('人',0,'人',true,ctrl.signal);
 assert.equal(result.kana,undefined);
 ctrl.abort();
 await assert.rejects(model.analyze('新',0,'新',true,ctrl.signal),{name:'AbortError'})
});
