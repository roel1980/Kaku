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
test('the 100% weight load and the GPU startup are separate steps',async()=>{
 const model=env.createLocalJapanese(async()=>({
  async CreateMLCEngine(id,options){
   options.initProgressCallback({text:'Fetching param cache[31/31]',progress:1});
   assert.equal(model.failure(Error('fetch failed')).code,'download');
   options.initProgressCallback({text:'Loading model from cache[31/31]',progress:1});
   assert.equal(model.failure(Error('load failed')).code,'memory');
   options.initProgressCallback({text:'Loading GPU shader modules[9/9]',progress:1});
   throw Error('A valid external Instance reference no longer exists.')
  }
 }));
 const error=await model.analyze('本',0,'本',true,new AbortController().signal).catch(e=>e);
 const failure=model.failure(error);
 assert.equal(failure.code,'device');
 assert.match(failure.detail,/gpu-init/);
 assert.equal(model.failure({name:'QuotaExceededError'}).code,'cache')
});
test('failed structured decoding retries without loading the model twice',async()=>{
 let loads=0,attempts=0;
 const model=env.createLocalJapanese(async()=>({
  async CreateMLCEngine(){
   loads++;
   return {chat:{completions:{create:async request=>{
    attempts++;
    if(request.response_format)throw Error('Could not initialize grammar matcher');
    return {choices:[{message:{content:'<think></think>\n```json\n{"nl":"boek"}\n```'}}]}
   }}}}
  }
 }));
 const result=await model.analyze('私は本を読みます。',2,'本',true,new AbortController().signal);
 assert.equal(result.nl,'boek');
 assert.equal(attempts,2);
 assert.equal(loads,1)
});
test('a failed Dutch probe cannot be cached as a successful activation',async()=>{
 let loads=0,attempts=0;
 const model=env.createLocalJapanese(async()=>({
  async CreateMLCEngine(){
   loads++;
   return {chat:{completions:{create:async request=>{
    const nl=++attempts<=2?'book':'boek';
    return {choices:[{message:{content:JSON.stringify({nl})}}]}
   }}}}
  }
 }));
 const probe=()=>model.analyze('私は本を読みます。',2,'本',true,new AbortController().signal,true);
 await assert.rejects(probe(),/check/);
 assert.equal(attempts,2);
 assert.equal(model.enabled,false);
 assert.equal((await probe()).nl,'boek');
 assert.equal(attempts,3);
 assert.equal(loads,1)
});
