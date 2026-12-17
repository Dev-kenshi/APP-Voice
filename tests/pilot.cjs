// Isolated test of the actual public scripts and local persistence, no network.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const nodes=new Proxy({},{get:(obj,id)=>obj[id]??=mock()}),cache={}
const mock=()=>({dataset:{},value:'',selectedIndex:0,innerHTML:'',style:{},focus(){},remove(){},selectedIndex:0,
 querySelector(){return mock()},querySelectorAll(){return []},insertAdjacentHTML(where,s){this.innerHTML=where==='afterbegin'?s+this.innerHTML:this.innerHTML+s}})
global.window=global
const demo=new Map();global.sessionStorage={setItem:(k,v)=>demo.set(k,v),getItem:k=>demo.get(k),removeItem:k=>demo.delete(k)}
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
go('plans')
assert.match(view(),/Ensaiar uma assinatura/)
const original=run('JSON.stringify(state)')
for(let i=1;i<=4;i++){
 nodes.plan.selectedIndex=i
 nodes.trialPreview.onclick()
 assert.match(nodes.trialBox.innerHTML,/Total a pagar hoje R\$ 0,00/)
 nodes.trialApprove.onclick()
 assert.equal(demo.get('vozilha-demo-plan'),String(i))
 nodes.trialCancel.onclick()
 nodes.trialBack.onclick()
 assert.equal(demo.get('vozilha-demo-plan'),String(i))
}
nodes.trialCancel.onclick()
nodes.trialApprove.onclick()
assert.equal(demo.has('vozilha-demo-plan'),false)
assert.match(nodes.trialBox.innerHTML,/Cancelamento simulado concluído/)
assert.equal(run('JSON.stringify(state)'),original)
go('piloto')
for(const [id,value] of Object.entries({students:10,price:49,minutes:45,hour:40,fixed:0,aiCalls:10,aiPrice:0.05}))nodes[id].value=String(value)
nodes.aiPrice.oninput()
assert.match(nodes.pilotResult.textContent,/IA R\$\s*5,00.*Saldo R\$\s*185,00/)
for(const x of ['-1','1.5','','foo']){
 nodes.aiCalls.value=x
 nodes.aiCalls.oninput()
 assert.match(nodes.pilotResult.textContent,/Confira/)
}
go('desafio')
assert.match(view(),/Desafiar um amigo/)
assert.match(nodes.duelLink.innerHTML,/https:\/\/app-voice.vercel.app\/#convite-0-0"/)
location.hostname='dev-kenshi.github.io'
nodes.duelTopic.selectedIndex=4
nodes.duelUnit.selectedIndex=2
nodes.duelUnit.onchange()
assert.match(nodes.duelLink.innerHTML,/https:\/\/dev-kenshi.github.io\/APP-Voice\/#convite-4-2"/)
const topics=run('schoolTopics')
let total=0
topics.forEach((t,i)=>t.lessons.forEach((lesson,j)=>{
 go('convite-'+i+'-'+j)
 const options=[...view().matchAll(/id="duelPick(\d)">(.*?)<\/button>/g)]
 assert.equal(options.length,3)
 const correct=options.find(o=>o[2]===run('e(schoolTopics['+i+'].lessons['+j+'][3])'))
 assert.ok(correct)
 nodes['duelPick'+correct[1]].onclick()
 assert.match(nodes.duelReview.innerHTML,/Acertou!/)
 assert.ok(nodes.duelReview.innerHTML.includes('href="#aula-'+i+'-'+j+'"'))
 total++
}))
go('convite-99-0')
assert.match(view(),/Convite indisponível/)
console.log('OK • 4 planos simulados, troca e cancelamento, estimativa de IA, convite sem perfil e '+total+' desafios.')
async function clipboardChecks(){
 location.hostname='app-voice.vercel.app'
 go('desafio')
 let copied
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async text=>{copied=text}}}})
 await nodes.copyDuel.onclick()
 assert.equal(copied,'https://app-voice.vercel.app/#convite-4-2')
 let selected=false
 nodes.duelAddress.select=()=>{selected=true}
 navigator.clipboard.writeText=async()=>{throw Error('denied')}
 await nodes.copyDuel.onclick()
 assert.ok(selected)
 assert.match(nodes.duelMsg.textContent,/Copie o texto/)
}
clipboardChecks().catch(err=>{console.error(err);process.exitCode=1})
