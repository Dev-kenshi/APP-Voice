// Isolated test of the actual public scripts and local persistence, no network.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const nodes=new Proxy({},{get:(obj,id)=>obj[id]??=mock()}),cache={}
const mock=()=>({dataset:{},value:'',innerHTML:'',style:{},focus(){},remove(){},selectedIndex:0,
 querySelector(){return mock()},querySelectorAll(){return []},insertAdjacentHTML(where,s){this.innerHTML=where==='afterbegin'?s+this.innerHTML:this.innerHTML+s}})
global.window=global
global.document={body:{classList:{toggle(){},remove(){},contains(){return false}}},head:{append(){}},createElement:mock,querySelector:mock,getElementById:id=>nodes[id]??=mock()}
global.scrollTo=()=>{}
global.location={hash:'#home',protocol:'file:'}
global.localStorage={setItem(k,v){cache[k]=v},getItem(k){return cache[k]}}
localStorage.setItem('vozilha-idade',JSON.stringify({faixa:'adulto',ate:'',legado:true}))
global.setTimeout=()=>1
const html=fs.readFileSync('_site/index.html','utf8')
const scriptNames=Array.from(html.matchAll(/<script src="(.*?)"><\/script>/g),m=>m[1])
assert.ok(scriptNames.includes('trilhas.js'))
assert.ok(fs.readFileSync('_site/sw.js','utf8').includes('./trilhas.js'))
for(const name of scriptNames.filter(n=>n!=='arte.js'))vm.runInThisContext(fs.readFileSync('_site/'+name,'utf8'),{filename:name})
const run=s=>vm.runInThisContext(s)
const view=()=>nodes.view.innerHTML
function go(h){location.hash='#'+h;onhashchange()}
const queries=['inglês para reuniões','Quero perder o medo de falar inglês','Como apresentar resultados em inglês','Aprender inglês para trabalhar na Ambev','Contabilidade para iniciantes','Power BI do zero','Quero aprender programação','Como funciona uma empresa','Quero entender física quântica','Como melhorar minha comunicação','ingels','desconto','Excel avançado','História da música baiana','reuniões','porcentagem','programacao','espanhol','python','English']
const expected=[0,0,0,0,2,3,4,6,5,18,0,1,3,-1,0,1,4,17,4,0]
queries.forEach((query,k)=>{
 const result=pathFind(query)
 assert.equal(result.hits[0]??-1,expected[k],query)
 assert.equal(result.related,[5,8,12].includes(k))
})
assert.deepEqual(pathFind('power bicicleta').hits,[])
for(let i=0;i<19;i++){
 const guided=sprintPlan(i,15).ids
 assert.ok(guided[0]<6&&guided[1]<6&&guided.some(k=>k>=6))
 go('trilha-'+i)
 for(const [min,count] of [[1,1],[5,3],[15,6],[30,9],[8,6]]){
  const plan=sprintPlan(i,min)
  assert.equal(new Set(plan.ids).size,count)
 }
 go('minuto')
 assert.ok(view().includes(run('e(schoolTopics['+i+'].title)')))
 assert.ok(view().includes('href="#hoje">← Sair da rodada'))
 nodes.roundSkip.onclick();nodes.roundNext.onclick()
 assert.ok(!schoolRecord(i).session)
 const result=schoolRecord(i).result
 assert.ok(validSprint(result,true))
 const k=result.ids[0]
 const id=schoolCardData(i,Math.floor(k/2),k%2).id
 assert.ok(run('state.cards').some(t=>t.id===id&&t.errors===1&&t.due>Date.now()))
 const count=run('state.logs.length')
 run('state=restoreGuest()');go('resultado-treino')
 assert.match(view(),/0 de 1 acertos/)
 assert.equal(run('state.logs.length'),count)
}
go('trilha-0')
startSprint(15);go('minuto')
nodes.roundSkip.onclick()
run('state=restoreGuest()');go('hoje')
assert.match(view(),/Continuar de onde parei/)
go('minuto');assert.match(view(),/2 de 6/)
assert.equal(schoolSnapshot(atlasState()).classes[0].session.pos,1)
assert.equal(validSprint({ids:[999]}),false)
go('plans')
for(let i=0;i<5;i++){nodes.plan.selectedIndex=i;nodes.cost.value='0';calc();assert.ok(nodes.order.textContent.includes(i?'a mais':'Mesmo'))}
const old=cache['vozilha-v2']
cache['vozilha-v2']='{"other":true}'
assert.equal(save(),false)
assert.equal(cache['vozilha-v2'],'{"other":true}')
cache['vozilha-v2']=old
console.log('OK • 20 buscas, 19 treinos, 95 planos de tempo, retorno, conflito e 5 preços.')

// Export the actual paused session, then import into an empty guest store.
async function transferSprint(){
 const password='teste de retomada 15'
 const profile=labProfile(run('state'))
 const bytes=new TextEncoder().encode(JSON.stringify(profile))
 const encrypted=await (await labCrypt(bytes,password)).arrayBuffer()
 delete cache['vozilha-v2']
 run('state=restoreGuest()')
 assert.equal(schoolRecord(0).session,undefined)
 const imported=labProfile(JSON.parse(new TextDecoder().decode(await labCrypt(encrypted,password,true))))
 assert.equal(await persistProfile(imported),true)
 run('state=restoreGuest()')
 assert.equal(schoolRecord(0).session.pos,1)
 assert.equal(schoolRecord(0).session.minutes,15)
 assert.deepEqual(schoolRecord(0).session.misses,[0])
 go('minuto')
 assert.match(view(),/2 de 6/)
 console.log('OK • transferência cifrada entre dois perfis locais e retomada na questão 2.')
}
transferSprint().catch(error=>{console.error(error);process.exitCode=1})
