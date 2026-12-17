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
global.setTimeout=()=>1
const html=fs.readFileSync('_site/index.html','utf8')
const scriptNames=Array.from(html.matchAll(/<script src="(.*?)"><\/script>/g),m=>m[1])
assert.ok(scriptNames.includes('trilhas.js'))
assert.ok(fs.readFileSync('_site/sw.js','utf8').includes('./trilhas.js'))
for(const name of scriptNames.filter(n=>n!=='arte.js'))vm.runInThisContext(fs.readFileSync('_site/'+name,'utf8'),{filename:name})
const run=s=>vm.runInThisContext(s)
const view=()=>nodes.view.innerHTML
function go(h){location.hash='#'+h;onhashchange()}
const cases=run('fieldCases')
assert.equal(new Set(cases.map(c=>c[0])).size,19)
for(let i=0;i<19;i++){
 go('trilha-'+i)
 assert.match(view(),/Mapa de prática/)
 assert.match(view(),/conclua uma aula/)
 const xp=run('state.xp')
 go('hoje')
 assert.match(view(),/Diagnóstico rápido/)
 assessPath(i)
 nodes.probe3.onclick()
 nodes.probe4.onclick()
 nodes.probe6.onclick()
 assert.match(view(),/1 de 3/)
 assert.ok(view().includes('aula-'+i+'-1'))
 assert.equal(weakLesson(i),1)
 assert.equal(run('state.xp'),xp)
 assert.equal(schoolCount(i),0)
 const c=cases[i]
 assert.notEqual(c[1],c[2])
 fieldTrial(i)
 assert.ok(view().includes(e(c[0])))
 fieldTrial(i,2)
 assert.match(view(),/Confira a solução/)
 assert.equal(schoolRecord(i).returnOn,touchDate(1))
 fieldTrial(i,1)
 assert.ok(view().includes(e(c[3])))
 const snap=schoolSnapshot(atlasState()).classes[i]
 assert.deepEqual(snap.probe,[1,0,0])
 assert.equal(snap.returnOn,touchDate(7))
 const r=schoolRecord(i)
 r.done=[1,1,1];r.scores=[2,0,1]
 assert.match(pathMap(i),/50%/)
 r.returnOn=today()
 assert.match(pathEntry(i),/reaplicar/)
 go('reaplicar')
 for(let j=0;j<3;j++){nodes.roundSkip.onclick();nodes.roundNext.onclick()}
 assert.equal(r.recall,0)
 assert.equal(r.returnOn,touchDate(1))
 assert.match(pathMap(i),/0\/3 acertos/)
}
assert.equal(probeOK([1,1,9]),false)
console.log('OK • 19 diagnósticos, recomendações por lacuna, casos práticos, recuperação e índice experimental.')
