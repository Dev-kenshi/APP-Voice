// Two synthetic browser contexts. No network, microphone, browser cookies or disk state.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const code=fs.readFileSync('apps/web/app.js','utf8')
const extract=code.slice(0,code.indexOf('function theme('))+code.slice(code.indexOf('async function api('),code.indexOf('async function sendLocal('))
let version='1',remote={xp:10},calls=0
function client(id){
 const elements={},timers=new Map()
 const node=key=>elements[key]??={value:'',hidden:true,focus(){}}
 const ctx=vm.createContext({document:{getElementById:node,querySelector:()=>null},location:{hash:'#settings'},islands:[],day:86400000,
  localStorage:{getItem:()=>null},show:html=>{elements.html=html},atlasRoute:()=>{},confirm:()=>true,
  setTimeout:(f,n)=>timers.set(n,f),clearTimeout(){},setInterval:(f,n)=>timers.set(n,f),clearInterval(){},
  async fetch(path,req){
   const body=JSON.parse(req.body),reply=(data,status=200)=>({ok:status===200,status,json:async()=>data})
   if(path==='/api/login')return reply({profile:remote,version,client:id})
   if(path==='/api/logout')return reply({})
   calls++
   assert.equal(body.client,id)
   if(path==='/api/sync')return reply(body.version===version?{version}:{version,profile:remote})
   assert.equal(path,'/api/save')
   if(body.version!==version)return reply({},409)
   remote=body.profile
   version=String(Number(version)+1)
   return reply({version})
  }})
 const run=s=>vm.runInContext(s,ctx)
 run(extract)
 return {run,node,timers,elements}
}
async function check(){
 const a=client('a'),b=client('b')
 for(const c of [a,b]){
  await c.run('account(1)')
  assert.ok(c.elements.html.includes('id="autoVault"'))
  c.run("location.hash='#hoje'")
  await c.timers.get(15000)()
  assert.equal(calls,0)
  c.run("vault.auto=true")
 }
 a.run('state.xp=25;save()')
 await a.timers.get(600)()
 assert.equal(remote.xp,25)
 b.run("location.hash='#minuto'")
 await b.timers.get(15000)()
 assert.equal(b.run('state.xp'),10)
 b.run("location.hash='#hoje'; state.atlas={} ; state.atlas.current=13")
 await b.timers.get(15000)()
 assert.equal(b.run('state.xp'),25)
 a.run('state.xp=35;save()')
 b.run('state.xp=30;save()')
 await a.timers.get(600)()
 await b.timers.get(600)()
 assert.equal(remote.xp,35)
 assert.equal(b.run('state.xp'),30)
 assert.equal(b.run('vault.auto'),false)
 assert.match(b.node('syncWarning').innerHTML,/Exportar JSON sem senha/)
 await b.run('account(4)')
 assert.equal(b.run('vault'),false)
 console.log('OK • cofre opcional, transferência automática simulada, treino preservado, conflito, saída.')
}
check().catch(e=>{console.error(e);process.exitCode=1})
