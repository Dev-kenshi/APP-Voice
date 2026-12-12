const fs=require('fs'),vm=require('vm')
let elements={},store={},out=[]
global.document={body:{className:''},getElementById:id=>elements[id]??={focus(){},value:'',selectedIndex:0,innerHTML:''}}
global.scrollTo=()=>{}
global.location={hash:'#home',protocol:'file:'}
global.localStorage={setItem:(k,x)=>store[k]=x,getItem:k=>store[k]}
global.setTimeout=()=>1
global.test=(desc,result)=>out.push([desc,!!result])
for(let n of ['engine','campaign','app'])vm.runInThisContext(fs.readFileSync('apps/web/'+n+'.js','utf8'))
vm.runInThisContext(`
test('Início • exibe chamada para jogar',el('pitch').innerHTML.includes('Jogar agora'))
for(let rt of ['map','study','deck','tutor','audio','diary','settings','plans']){location.hash='#'+rt;go();test('Rota '+rt+' • produz seção',el('view').innerHTML.length>90)}
map();test('Mapa • onze escolhas',el('view').innerHTML.match(/onclick="quest/g).length===11)
function submit(word){el('resp').value=word;el('confidence').value='3';el('answer').onsubmit({preventDefault(){}})}
quest(0);submit('x');test('Erro não eleva XP',!state.xp)
for(let i=0;i<11;i++)for(let j of [3,5,7]){quest(i);submit(islands[i][j])}
test('33 respostas encerram campanha',state.stage.every(x=>x==3))
test('Pontuação máxima 550',state.xp===550)
test('Recompensa 22 conchas',state.coins===22)
build(1);build(1);test('Compra duplicada bloqueada',state.coins===20)
test('Persistência após construção',JSON.parse(localStorage.getItem(key)).items.length===1)
test('Revisão de 33 cartões únicos',state.cards.length===33)
test('Normalização de apóstrofo',clean("I’m")==clean("I'm"))
test('Normalização Unicode',clean('é')===clean('e\\u0301'))
test('Erro agenda dez minutos',schedule({},false,1,3,0,0).due===600000)
test('Primeiro acerto agenda amanhã',schedule({},true,1,3,0,0).due===day)
test('Confiança reduz intervalo',schedule({streak:4},true,4,1,0,0).due<16*day)
test('Latência reduz intervalo',schedule({streak:3},true,50,4,0,0).due<8*day)
test('Intervalo máximo 60 dias',schedule({streak:15},true,1,4,0,0).due===60*day)
test('Revisão exclui futuros',pick([{due:5}],null,3).length===0)
test('Erros primeiro',pick([{errors:1},{errors:5}])[0].errors===5)
test('Filtro de assunto',pick([{topic:'A'},{topic:'B'}],'B').length===1)
test('Busca preserva referência',localTutor('A Lua. Mar azul.','azul',0).includes('Trecho 2'))
test('Busca sem evidência admite lacuna',localTutor('','x',0).includes('Sem trecho'))
test('Dez modos de estudo',new Set(Array.from({length:10},(_,i)=>localTutor('','',i))).size===10)
test('Busca ignora maiúsculas',localTutor('TERMO','termo',3).includes('TERMO'))
test('Busca não inclui trecho irrelevante',!localTutor('Ação. Mercado.','mercado',2).includes('Ação'))
test('Pergunta curta gera incerteza',localTutor('ab','ab',3).includes('Sem trecho'))
test('Trecho limitado',localTutor('teste '.repeat(500),'teste',4).length<650)
test('Tutor exige produção',localTutor('','',7).includes('Explique'))
test('Fonte gera lacuna',(()=>{el('source').value='O aprendizado exige esforço.';cloze();return state.cards.at(-1).q.includes('____')})())
test('Cartão duplicado evitado',(()=>{let n=state.cards.length;cloze();return n===state.cards.length})())
`)
console.log(JSON.stringify(out))
