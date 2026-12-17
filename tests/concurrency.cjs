// Run the actual persistence code in two isolated contexts sharing one store.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('_site/app.js','utf8')
const setup=src.slice(0,src.indexOf('function theme('))+src.slice(src.indexOf('let vault='),src.indexOf('async function account('))
let value=null,interleave=null,queue=Promise.resolve()
const storage={
 getItem(){return value},
 setItem(_,v){const cb=interleave;interleave=null;cb?.();value=v}
}
const locks={request(name,fn){
 assert.equal(name,'vozilha-v2')
 const result=queue.then(fn)
 queue=result.catch(()=>{})
 return result
}}
function tab(useLocks=true,manager=locks,cache=new Map()){
 const banner={hidden:true},events={}
 const ctx=vm.createContext({isSecureContext:true,document:{getElementById:()=>banner,querySelector:()=>null},
  location:{hash:'#minuto'},navigator:useLocks?{locks:manager}:{},sessionStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},localStorage:storage,islands:[],
  addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){}})
 const run=code=>vm.runInContext(code,ctx)
 run(setup)
 return {run,banner,events}
}
async function verify(){
 const a=tab(),b=tab()
 let second
 interleave=()=>{second=b.run('state.xp=22;save()')}
 assert.equal(await a.run('state.xp=11;save()'),true)
 assert.equal(await second,false,'A segunda aba deve detectar a alteração')
 assert.equal(JSON.parse(value).xp,11)
 assert.equal(b.run('state.xp'),22)
 assert.equal(b.banner.hidden,false)
 assert.match(b.banner.innerHTML,/Proteger esta cópia/)
 const pending=[a.run('state.xp=12;save()'),a.run('state.xp=13;save()')]
 assert.deepEqual(await Promise.all(pending),[true,true])
 assert.equal(JSON.parse(value).xp,13)
 assert.equal(await b.run('save()'),false)
 const fallback=tab(false)
 await a.run('state.xp=14;save()')
 assert.equal(fallback.run('state.xp=15;save()'),false)
 assert.equal(JSON.parse(value).xp,14)
 const c=tab()
 assert.equal(await c.run('vault=true;save()'),false)
 assert.equal(await c.run('vault=false;state.xp=16;save()'),true)
 assert.equal(JSON.parse(value).xp,16)
 if(globalThis.navigator?.locks){
  const left=tab(true,navigator.locks),right=tab(true,navigator.locks)
  const results=await Promise.all([left.run('state.xp=31;save()'),right.run('state.xp=32;save()')])
  assert.equal(results.filter(Boolean).length,1)
  assert.equal(JSON.parse(value).xp,results[0]?31:32)
  console.log('OK • Web Locks do Node com dois contextos.')
 }
 const cache=new Map()
 const delayed=tab(true,{request:()=>new Promise(()=>{})},cache)
 delayed.run('state.xp=45;save()')
 delayed.events.pagehide()
 const recovered=tab(true,locks,cache)
 await queue
 assert.equal(recovered.run('state.xp'),45)
 assert.equal(JSON.parse(value).xp,45)
 assert.equal(cache.size,0)
 console.log('OK • disputa entre abas, cópia recuperável, ordem das gravações, modo sem bloqueios e cofre.')
}
verify().catch(err=>{console.error(err);process.exitCode=1})
