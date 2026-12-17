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
const visit=h=>{
 location.hash='#'+h;onhashchange()
 assert.ok(view().includes('<h2'),h)
 assert.doesNotMatch(view(),/href="https?:/i,h)
 if(h!=='home')assert.match(nodes.nav.innerHTML,/href="#areas"/)
}
const data=run('schoolTopics')
assert.equal(data.length,19)
visit('hoje');visit('areas')
assert.equal((nodes.domainCards.innerHTML.match(/class="topic"/g)||[]).length,19)
nodes.topicText.value='ingles';nodes.topicText.oninput()
assert.match(nodes.domainCards.innerHTML,/Inglês no trabalho/)
nodes.topicText.value='História da música baiana';nodes.topicText.oninput()
nodes.topicLanguage.value='pt-BR';schoolCustom()
assert.match(atlasState().draft.inquiry,/música baiana/)
for(const h of ['livre','deck','texto','lua','mundo','trilha-99','aula-0-8','projeto-00','study','oficina','perfil','treino','acervo','minuto'])visit(h)
for(let i=0;i<data.length;i++){
 const course=data[i]
 visit('trilha-'+i)
 assert.equal(course.lessons.length,3)
 assert.equal(course.challenge.length,4)
 for(let j=0;j<3;j++){
  const t=course.lessons[j]
  assert.equal(t.length,10)
  assert.equal(new Set(t.slice(3,6).map(x=>run('schoolNorm')(x))).size,3,t[0])
  visit('aula-'+i+'-'+j)
  assert.ok(view().includes(run('e')(t[0])))
  schoolNext(i,j,0);schoolCheck(i,j,t[4])
  assert.match(nodes.schoolFeedback.innerHTML,/Vamos entender/)
  schoolRetry(i,j);schoolCheck(i,j,t[3])
  assert.match(nodes.schoolFeedback.innerHTML,/Acertou/)
  schoolNext(i,j,1)
  nodes.shortReply.oninput({target:{value:'rascunho'}})
  run('state=restoreGuest()');visit('hoje')
  assert.match(view(),/Continuar de onde parei/)
  visit('aula-'+i+'-'+j)
  assert.match(view(),/rascunho/)
  for(const alias of t[8].split('~'))assert.ok(schoolMatch(alias,t[8]))
  schoolCheck(i,j,t[8].split('~')[0])
  assert.match(nodes.schoolFeedback.innerHTML,/Acertou/)
  schoolNext(i,j,2)
  assert.equal(schoolCount(i),j+1)
  assert.equal(schoolRecord(i).scores[j],1)
 }
 visit('projeto-'+i)
 nodes.schoolProof.value='Teste de projeto <exemplo minha solução>'
 schoolCompare(i)
 assert.ok(nodes.proofReview.innerHTML.includes(run('e')(course.challenge[3])))
 nodes.criteria1.checked=true;nodes.criteria2.checked=false
 schoolFinish(i);assert.equal(schoolRecord(i).projectScore,1)
}
assert.equal(run('state.xp'),570)
assert.equal(run('state.projects.length'),19)
assert.equal(run('state.cards.length'),133)
assert.equal(schoolErrors().length,57)
assert.equal(run('pick(state.cards).length'),0)
assert.equal(run('pick(state.cards,null,Date.now()+610000).length'),57)
assert.ok(schoolMatch('−60,00','-60'))
assert.ok(!schoolMatch('40%','40'))
visit('aula-0-0');schoolNext(0,0,0);schoolHint(0,0);schoolCheck(0,0,'by');schoolNext(0,0,1);schoolCheck(0,0,null);schoolNext(0,0,2)
assert.equal(run('state.xp'),570)
assert.equal(schoolRecord(0).scores[0],0)
schoolPractice(0)
assert.match(view(),/1 de 6/)
for(let n=0;n<6;n++){nodes.roundSkip.onclick();nodes.roundNext.onclick()}
assert.match(view(),/0 de 6/)
nodes.retryErrors.onclick();assert.match(view(),/1 de 6/)
visit('texto');schoolExample()
assert.equal(nodes.schoolPairs.dataset.size,'3')
assert.equal(schoolGaps('o').length,0)
assert.ok(schoolGaps('La ciudad tiene muchos habitantes. اللغة العربية جميلة للغاية.').length===2)
nodes.usePair0.checked=true;nodes.statement0.value='A ____ é azul.';nodes.solution0.value='caixa';nodes.labLang.value='pt-BR'
schoolTextStart()
nodes.roundAnswer.value='caixa';nodes.roundForm.onsubmit({preventDefault(){}})
assert.match(nodes.roundFeedback.innerHTML,/Acertou/)
nodes.roundNext.onclick();assert.match(view(),/1 de 1/)
console.log('OK • 19 trilhas, 57 aulas, 114 respostas, 19 projetos, erros, rascunhos, XP, intervalos, acervo e texto livre.')
for(let i=0;i<19;i++)for(let n=1;n<=30;n++){
 const cases=schoolCases(i,n)
 assert.equal(cases.length,3)
 for(const card of cases){
  assert.ok(card.q&&card.a&&card.why)
  assert.doesNotMatch(card.q+card.a+card.why,/undefined|NaN/)
  assert.ok(schoolGrade(card,card.a))
  assert.ok(!schoolGrade(card,'zzzz'))
  if(i===6&&card.unit===2)assert.ok(Number(card.a)<=100)
 }
}
assert.equal(schoolMatch('esta','está'),false)
visit('aula-2-2')
schoolNext(2,2,0)
schoolCheck(2,2,'-60')
schoolNext(2,2,1)
nodes.shortReply.oninput({target:{value:'-4'}})
const compact=labProfile(run('state'))
assert.equal(compact.atlas.current,2)
assert.equal(compact.atlas.classes[2].run.draft,'-4')
assert.equal(compact.atlas.classes[2].run.page,2)
assert.deepEqual(compact.atlas.classes[2].done,[1,1,1])
schoolTransfer(2)
for(let j=0;j<3;j++){nodes.roundSkip.onclick();nodes.roundNext.onclick()}
assert.equal(run("state.cards.filter(c=>c.variant===2).length"),3)
console.log('OK • 57 casos de transferência em 30 rodadas por trilha e perfil com aula em andamento.')
async function transferCheck(){
 const fixture={...compact,atlas:{...compact.atlas,bridge:true,sources:[{text:'Exemplo de teste'}]}}
 const raw=new TextEncoder().encode(JSON.stringify(fixture)),pass='só para dados de teste'
 const bytes=await (await labCrypt(raw,pass)).arrayBuffer()
 const decoded=JSON.parse(new TextDecoder().decode(await labCrypt(bytes,pass,true)))
 const restored=labProfile(decoded)
 assert.ok(restored.atlas.bridge)
 assert.equal(restored.atlas.sources[0].text,'Exemplo de teste')
 assert.equal(restored.atlas.classes[2].run.draft,'-4')
 assert.deepEqual(restored.atlas.classes[2].scores,compact.atlas.classes[2].scores)
 console.log('OK • cifrar e recuperar trilha, fontes, progresso antigo e rascunho.')
}
transferCheck().catch(err=>{console.error(err);process.exitCode=1})
visit('manual');assert.match(view(),/Obsidian/)
visit('agenda')
const courseIndex=schoolData().current
touchSet(courseIndex,'interval',7,true)
touchSet(courseIndex,'checks',1,true)
touchSet(courseIndex,'tools',1,true)
run('state=restoreGuest()')
visit('agenda')
assert.match(touchMarkdown(courseIndex),/\[x\] Tentei/)
assert.match(touchMarkdown(courseIndex),/Obsidian/)
assert.match(touchCalendar(courseIndex),new RegExp(touchDate(7).replaceAll('-','')))
assert.match(touchHistory(),/1\/5 passos/)
for(let i=0;i<data.length;i++){
 for(let j=0;j<3;j++){
  const keys=touchChoices(i,j),answer=data[i].lessons[j][8]
  assert.equal(keys.filter(x=>schoolMatch(x,answer)).length,1)
  assert.ok(keys.length>=2)
  delete schoolRecord(i).runs[j]
  schoolLesson(i,j);schoolNext(i,j,0);schoolCheck(i,j,data[i].lessons[j][3]);schoolNext(i,j,1)
  assert.match(view(),/touchAnswer1/)
  const all=[...view().matchAll(/id="touchAnswer(\d)"><b>.<\/b><span>(.*?)<\/span>/g)]
  const k=all.find(m=>schoolMatch(m[2],answer))
  assert.ok(k,answer)
  nodes['touchAnswer'+k[1]].onclick()
  assert.match(nodes.schoolFeedback.innerHTML,/Acertou/)
  schoolNext(i,j,2)
 }
 schoolProject(i);nodes.schoolProof.value='';touchOral(i,1)
 assert.match(nodes.proofReview.innerHTML,/Autoavaliação/)
 schoolTransfer(i);nodes.roundReveal.onclick();nodes.gotIt.onclick()
 assert.match(nodes.roundFeedback.innerHTML,/Autoavaliação/)
}
console.log('OK • 57 respostas por toque, 19 projetos sem teclado, rodadas, manual, agenda, nota e evento.')
async function testNilo(){
 for(let i=0;i<19;i++)for(let j=0;j<3;j++){
  const draft=niloProof(i,j)
  assert.ok(draft.every(Boolean))
  assert.ok(draft[0].includes(data[i].lessons[j][0]))
 }
 visit('autonomia')
 assert.match(view(),/Usei uma pista/)
 nodes.niloCourse.onchange({target:{selectedIndex:1}})
 assert.match(nodes.proofSkill.value,/Matemática/)
 visit('lembretes')
 assert.match(view(),/Baixar lembrete/)
 visit('nilo')
 await niloSend(0)
 assert.match(nodes.niloMessages.innerHTML,/material da aula/)
 const original=global.fetch
 global.history={replaceState(){}}
 global.sessionStorage={getItem:()=>JSON.stringify({verifier:'test',at:Date.now()}),removeItem(){}}
 location.search='?code=mock'
 global.fetch=async(url,opts)=>{
  assert.equal(url,'https://openrouter.ai/api/v1/auth/keys')
  assert.equal(JSON.parse(opts.body).code_challenge_method,'S256')
  return {ok:true,json:async()=>({key:'test-only'})}
 }
 await niloReturn()
 assert.equal(run('niloKey'),'test-only')
 global.fetch=async(url,opts)=>{
  const req=JSON.parse(opts.body)
  assert.equal(req.model,'openrouter/free')
  assert.equal(opts.headers.Authorization,'Bearer test-only')
  assert.equal(req.messages.length,2)
  return {ok:true,json:async()=>({model:'Teste',choices:[{message:{content:'<b>Explicação</b>'}}]})}
 }
 await niloSend(1)
 assert.match(nodes.niloMessages.innerHTML,/&lt;b&gt;Explicação/)
 global.fetch=async()=>({ok:false,status:429})
 await niloSend(3)
 assert.match(nodes.niloMessages.innerHTML,/cota atingida/)
 niloOff()
 assert.equal(run('niloKey'),'')
 assert.ok(!JSON.stringify(cache).includes('test-only'))
 global.fetch=original
 console.log('OK • Nilo, OAuth simulado, modo gratuito, cota, lembretes e 57 sugestões.')
}
testNilo().catch(e=>{console.error(e);process.exitCode=1})

assert.equal(run('foxQuestions.length'),24)
assert.equal(run('farolAxes.length'),4)
assert.deepEqual(farolScore(Array(24).fill(1)),[6,6,6,6])
assert.deepEqual(farolScore(Array(24).fill(3)),[0,0,0,0])
for(const row of run('foxQuestions'))assert.equal(new Set(row.slice(1,5)).size,4)
for(let i=0;i<19;i++)for(const j of [undefined,0,1,2])assert.ok(farolScript(i,j).every(x=>x[1].length>15))
for(const h of ['laboratorio','jogos','raciocinio','perfil-estudo','importar'])visit(h)
assert.equal(foxStrip('13/12/26 12:40 - Someone: Example'),'Example')
console.log('OK • laboratório, 76 roteiros, WhatsApp e 24 problemas')
