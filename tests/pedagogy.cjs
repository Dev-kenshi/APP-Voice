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
const oldCard=run("({id:'ilha-7-2',q:islands[7][6],a:islands[7][7]})")
const canonical='Bruno envia o relatório na sexta',variant=canonical+'-feira'
for(const answer of [canonical,variant,variant.toUpperCase()+'.']){
 assert.equal(schoolGrade(oldCard,answer),true)
 assert.equal(islandAnswerMatches(oldCard,answer),true)
}
for(const answer of ['Bruno envia o relatório na quinta','Ana envia o relatório na sexta-feira','Bruno envia a ata na sexta-feira']){
 assert.equal(schoolGrade(oldCard,answer),false)
}
assert.equal(schoolGrade({...oldCard,id:'autoral'},variant),false)
assert.equal(schoolGrade({...oldCard,q:'Outra pergunta'},variant),false)
for(const [answer,success] of [[canonical,true],[variant,true],['Bruno envia o relatório na quinta',false]]){
 run("state.stage[7]=2;state.xp=0;state.coins=0")
 quest(7);nodes.resp.value=answer;nodes.confidence.value='3'
 const submit=nodes.answer.onsubmit
 submit({preventDefault(){}})
 assert.equal(run('state.stage[7]'),success?3:2)
 assert.equal(run('state.xp'),success?30:0)
 assert.equal(run('state.coins'),success?2:0)
 if(success){submit({preventDefault(){}});assert.equal(run('state.xp'),30)}
}
run("state.cards=[{id:'ilha-7-2',topic:'Comunicação',q:islands[7][6],a:islands[7][7]}];reviewIndex=0;started=Date.now()")
nodes.resp.value=variant;grade()
assert.match(view(),/Acertou/)
console.log('OK • Guardião, respostas equivalentes, XP e revisão de cartão legado.')
const inside={},outside={}
nodes.voiceBand.contains=node=>node===inside
nodes.record.focus=()=>{document.activeElement=nodes.record}
for(const focus of [inside,outside]){
 document.activeElement=focus
 nodes.voiceBand.hidden=false
 stop()
 assert.equal(nodes.voiceBand.hidden,true)
 assert.equal(document.activeElement,focus===inside?nodes.record:outside)
}
delete document.activeElement
console.log('OK • parada de gravação restaura foco da faixa sem tirar foco externo.')
assert.equal(probeOK([1,1,9]),false)
console.log('OK • 19 diagnósticos, recomendações por lacuna, casos práticos, recuperação e índice experimental.')
