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
nodes.q.parentElement=mock()
function go(h){location.hash='#'+h;onhashchange()}
const rows=[]
function add(cat,label,ok,obs=''){rows.push([cat,label,!!ok,String(obs|| (ok?'Confirmado':'Não encontrado'))])}
const topics=run('schoolTopics')
for(const [route,term] of Object.entries({hoje:'Quanto tempo',areas:'Buscar assunto',importar:'Falar agora',agenda:'Obsidian',manual:'Como',laboratorio:'Meu perfil de estudo',jogos:'Bússola',raciocinio:'24 perguntas',autonomia:'Provar autonomia',nilo:'Nilo',lembretes:'Ativar notificações',perfil:'Sobre o Vozilha',acervo:'Buscar',texto:'Testar um exemplo',audio:'Importar',oficina:'CSV',fontes:'Buscar trechos',plans:'Calcular diferença',transferir:'Cópia protegida',livre:'roteiro',minuto:'Não sei ainda','trilha-4':'Atualizar valores','aula-0-0':'Praticar agora','projeto-0':'Comparar com a solução','perfil-estudo':'Nunca'})){
 go(route);add(1,'Abrir #'+route+' e localizar “'+term+'”',view().toLowerCase().includes(term.toLowerCase()))
}
go('areas')
for(const [route,needle] of [['areas','for="topicText"'],['areas','role="status"'],['hoje','for="atlasTrack"'],['minuto','aria-label="Progresso"'],['minuto','tabindex="-1"'],['perfil-estudo','<progress'],['aula-4-0','aria-label="Introdução'],['aula-4-0','Ler o roteiro completo'],['importar','role="status"'],['importar','<label>Idioma'],['lembretes','<label>Horário local'],['agenda','type="checkbox"'],['plans','<label>Plano'],['trilha-0','aria-label="Aulas concluídas"'],['hoje','<summary>Outro tempo'],['hoje','aria-label="Ilha']]){
 go(route);add(4,route+' • marcação '+needle,view().includes(needle))
}
for(const [i,c] of topics.entries()){
 go('trilha-'+i);go('minuto');const s=schoolRecord(i).session
 add(6,'Treino de '+c.title+' • enunciado e trilha correspondem',view().includes(run('e(schoolTopics['+i+'].title)'))&&view().includes(run('e(schoolTopics['+i+'].lessons['+Math.floor(s.ids[0]/2)+']['+(s.ids[0]%2?7:2)+'])')))
}
stateForTest()
function stateForTest(){
 run('state=initial()')
 const c=schoolDeckCard(4,2,1);c.errors=2;c.due=1
 schoolDeckCard(0,0,0).errors=8
 add(6,'Priorizar erro vencido em Python mesmo com mais erros em inglês',sprintPlan(4,1).ids[0]===5)
}
for(const [i,c] of topics.entries()){
 const pack=schoolCases(i,5)
 add(7,c.title+' • validar as três soluções de transferência e rejeitar alternativa vazia',pack.length===3&&pack.every(t=>schoolGrade(t,t.a)&&!schoolGrade(t,'')&&t.why.length>5))
}
for(const [i,m] of [1,5,15,30,8].entries()){
 const pack=sprintPlan(1,m)
 add(20,'Planejar '+m+' minutos de matemática sem repetir pergunta',pack.ids.length===[1,3,6,9,6][i]&&new Set(pack.ids).size===pack.ids.length)
}
for(const [i,cost] of [0,9.9,19.9,39.9,59.9].entries()){
 go('plans');nodes.plan.selectedIndex=i;nodes.cost.value='0';calc()
 add(14,'Plano '+i+' • custo anual ante gasto zero',amount()===cost&&nodes.order.textContent.includes(cost?(cost*12).toFixed(2).replace('.',','):'Mesmo'),nodes.order.textContent)
}
for(const [n,phrase] of ['Simulação sem cobrança','Não há assinatura ativa','Experimentar aula','perfis separados','análise de projetos','devolutivas individuais'].entries())add(14,'Planos • mostrar '+phrase,view().includes(phrase))
add(14,'Remover checkout no pacote público',!view().includes('checkout()'))
nodes.cost.value='100';calc();add(14,'Custo anterior superior • explicar economia',nodes.order.textContent.includes('economia'))
const aliases=['inglês para reuniões','Quero perder o medo de falar inglês','Como apresentar resultados em inglês','Aprender inglês para trabalhar na Ambev','Contabilidade para iniciantes','Power BI do zero','Quero aprender programação','Como funciona uma empresa','Quero entender física quântica','Como melhorar minha comunicação','ingels','desconto','Excel avançado','História da música baiana','reuniões','porcentagem','programacao','espanhol','python','English']
aliases.forEach((q,i)=>{
 const target=[0,0,0,0,2,3,4,6,5,18,0,1,3,-1,0,1,4,17,4,0][i]
 const r=pathFind(q)
 add(5,q+' → '+(target<0?'tema livre':topics[target].title)+([5,8,12].includes(i)?' (relacionado)':''),(r.hits[0]??-1)===target&&r.related===[5,8,12].includes(i),JSON.stringify(r))
})
for(const [i,t] of ['Trilha de luz','Código ao contrário','Encontre o intruso','Sinal do farol','Palavra intrusa','Conta relâmpago','Bússola','Pares escondidos'].entries()){
 go('jogos');add(11,'Jogo '+t+' • título e instrução associada',view().includes(t)&&view().includes(run('farolRules['+i+']')))
}
for(const [f,cap] of Object.entries({'app.js':30000,'farol.js':220000,'trilhas.js':130000,'index.html':2000,'clip.jpg':55000,'sw.js':4000,'atlas.js':65000,'comecar.js':45000,'familia.js':45000})){
 const bytes=fs.statSync('_site/'+f).size
 add(13,'Orçamento de '+f+' até '+cap+' bytes',bytes<=cap,bytes+' bytes')
}
for(const n of ['ingles','Como apresentar resultados em inglês','xyzzy']){
 const t=performance.now();for(let j=0;j<100;j++)pathFind(n)
 const ms=(performance.now()-t)/100
 add(13,'Busca '+n+' • média de 100 consultas abaixo de 20 ms em Node',ms<20,ms.toFixed(3)+' ms')
}
console.log(JSON.stringify(rows))
