// Vozilha • idade, onboarding e Mapa de Evolução. O servidor decide o que cada conta acessa.
const contasOnline=false
const termosVersao='2026-12-17'
const idadeKey='vozilha-idade'
const faixaDe=(born,now=new Date())=>{
 const [y,m,d]=born.split('-').map(Number)
 const years=now.getFullYear()-y-(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d)?1:0)
 return years<4?'bebe':years<14?'kids':years<18?'teen':'adulto'
}
function hojeLocal(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function idade(){
 try{
  const x=JSON.parse(localStorage.getItem(idadeKey)||'null')
  // A data completa não é guardada. Só a faixa e o dia em que ela muda.
  if(!x||!['bebe','kids','teen','adulto'].includes(x.faixa)||(x.ate&&x.ate<=hojeLocal()))return null
  return x
 }catch{return null}
}
// Recursos que enviam dados para fora ou abrem contato. Sem conta aprovada, adolescentes usam só o que roda no aparelho.
let recursosConta=null
const podeUsar=r=>idade()?.faixa==='adulto'||!!recursosConta?.includes(r)

// --- Teste original. Cada cena deixa um dos quatro estilos de fora, em rodízio. ---
const arquetipos=[
 {nome:'Guarda-mapas',icone:'🗺️',resumo:'Você gosta de enxergar o caminho antes de remar.',forca:'Dividir um objetivo grande em etapas.',cuidado:'Comece antes de o plano ficar perfeito.',mentor:'Bússola',tom:'organizado, com passos numerados e um próximo passo claro'},
 {nome:'Acende-faróis',icone:'🔦',resumo:'Uma ideia fica clara para você quando alguém mais entende.',forca:'Explicar com palavras e exemplos seus.',cuidado:'Confira a fonte antes de ensinar.',mentor:'Lume',tom:'acolhedor, que pede explicações em voz alta e usa comparações'},
 {nome:'Monta-barcos',icone:'⛵',resumo:'Você aprende com a mão na massa e ajusta no caminho.',forca:'Testar rápido e aprender com o resultado.',cuidado:'Pare um minuto para anotar o que funcionou.',mentor:'Martelo',tom:'prático e direto, que propõe uma tarefa curta antes da teoria'},
 {nome:'Caça-pérolas',icone:'🤿',resumo:'Uma boa pergunta leva você bem abaixo da superfície.',forca:'Investigar o porquê das coisas.',cuidado:'Defina um ponto de chegada para o mergulho.',mentor:'Abissal',tom:'curioso, que responde com perguntas e mostra exceções'}
]
const cenas=[
 ['🌫️','A neblina cobre a Ilha do Porto. O que você faz primeiro?',[[1,'Acendo uma luz e chamo quem está perto'],[2,'Amarro tábuas e testo um passo de cada vez'],[3,'Investigo de onde vem a neblina']]],
 ['📦','Uma caixa sem etiqueta chega à praia.',[[2,'Abro e tento montar o que houver dentro'],[3,'Examino marcas e materiais para achar a origem'],[0,'Listo o que pode ser e verifico um por um']]],
 ['🌉','A ponte caiu e o mercado abre em uma hora.',[[3,'Descubro por que ela cedeu'],[0,'Traço uma rota alternativa'],[1,'Reúno o pessoal e explico o que está acontecendo']]],
 ['🦀','Um caranguejo guarda a passagem e quer uma troca.',[[0,'Penso em três ofertas antes de falar'],[1,'Converso até entender o que ele precisa'],[2,'Ofereço algo e vejo a reação']]],
 ['🎪','A ilha vai fazer uma feira. Qual tarefa é sua?',[[1,'Receber as pessoas e contar a história da ilha'],[2,'Construir a barraca'],[3,'Criar um enigma para os visitantes']]],
 ['🕰️','O relógio do farol parou.',[[2,'Desmonto e mexo nas peças'],[3,'Quero saber como ele media o tempo'],[0,'Procuro o manual e sigo a ordem']]],
 ['🐋','Uma baleia repete o mesmo som toda noite.',[[3,'Comparo os sons para achar um padrão'],[0,'Monto um calendário de escuta'],[1,'Conto aos vizinhos e junto as ideias']]],
 ['🧭','Você tem um dia livre no arquipélago.',[[0,'Escolho as paradas na véspera'],[1,'Chamo alguém para ir junto'],[2,'Pego o barco e decido no caminho']]],
 ['🌱','Uma planta nova não cresce no seu jardim.',[[1,'Pergunto a quem já cultivou e troco dicas'],[2,'Mudo a terra, a luz e observo'],[3,'Estudo de que lugar ela veio']]],
 ['🗝️','Você acha uma chave sem saber que porta abre.',[[2,'Experimento nas portas que encontrar'],[3,'Estudo o formato dos dentes'],[0,'Marco no mapa as portas possíveis']]],
 ['⛈️','A tempestade muda seu plano no meio da viagem.',[[3,'Observo o céu para entender a mudança'],[0,'Uso o plano reserva'],[1,'Alinho com a tripulação o que fazer']]],
 ['🏆','O desafio terminou bem. O que fica com você?',[[0,'O caminho que dá para repetir'],[1,'A história para ensinar alguém'],[2,'O que eu construí']]]
]
const habilidades=['Lógica','Leitura','Memória','Área escolhida']
// Níveis 1 a 3 de lógica e leitura. A primeira alternativa é a correta e a tela embaralha.
const bancoDesafios=[
 [
  ['Todo barco azul tem vela. O Nilo está em um barco azul. O que é certo?',['O barco tem vela','O barco é novo','Todo barco com vela é azul'],'A regra vale para todos os barcos azuis.'],
  ['Complete a sequência 3, 6, 12, 24.',['48','36','30'],'Cada número é o dobro do anterior.'],
  ['Se chove, a feira fecha. A feira está aberta. O que se conclui?',['Não está chovendo','Choveu mais cedo','A feira nunca fecha'],'Se estivesse chovendo, ela estaria fechada.']
 ],
 [
  ['“O barco saiu às 8h e voltou antes do almoço.” Quando ele voltou?',['Antes do almoço','Às 8h','À noite'],'A frase dá a hora da saída e o período da volta.'],
  ['“Embora o mar estivesse calmo, a capitã adiou a viagem.” O que a frase indica?',['O mar calmo não bastou para partir','O mar agitado adiou a viagem','A capitã partiu no horário'],'“Embora” apresenta um fato que não impediu a decisão.'],
  ['“As vendas subiram após a placa nova. No mesmo mês, houve um festival.” Qual leitura é mais cuidadosa?',['A placa pode ter ajudado, mas o festival também explica','A placa causou o aumento','O festival não teve efeito'],'Duas mudanças juntas impedem apontar uma causa única.']
 ]
]
const objetivosLista=['Escola','Vestibular','Faculdade','Carreira','Idioma','Curiosidade']
const estilosLista=['Ler','Ouvir','Ver','Praticar']
const horariosLista=['Manhã','Tarde','Noite','Varia']
const minutosLista=[1,5,15,30]
const peles=[['Raposa Clássica','none'],['Raposa Noturna','hue-rotate(190deg) saturate(.8)'],['Raposa Ártica','grayscale(.85) brightness(1.25)']]

const comecarCSS=document.createElement('style')
comecarCSS.textContent=`.wiz{max-width:620px;margin:auto}.wiz progress{width:100%;height:12px}.wiz .top{display:flex;gap:12px;align-items:center;justify-content:space-between;min-height:48px}
.wiz .cena{font-size:4rem;line-height:1.2;text-align:center;margin:8px 0}.wiz .opts{display:grid;gap:10px;margin:16px 0}.wiz .opts button{text-align:start;background:var(--panel);color:var(--ink);border:2px solid var(--line);border-radius:16px;padding:14px 16px;margin:0}
.wiz .opts button:hover,.wiz .opts button[aria-pressed=true]{border-color:var(--accent);background:var(--soft)}.wiz .opts button[aria-pressed=true]:after{content:' ✓';font-weight:900}.wiz .duo{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
.wiz .datas{display:grid;grid-template-columns:1fr 1.5fr 1.2fr;gap:8px}.wiz .digits{font-size:clamp(1.4rem,7vw,2.4rem);text-align:center;font-weight:800;margin:20px 0}.wiz .fox{display:block;width:96px;height:96px;margin:8px auto}
.archCard{border-radius:24px;padding:24px;background:#221b45;color:#fff;text-align:center;margin:12px 0}.archCard .cena{margin:0}.archCard h2{color:#fff;margin:4px 0}.archCard p{margin-inline:auto}.archCard :is(p,small,strong){color:#fff}
.radar{display:block;width:100%;max-width:340px;margin:auto}.proj{width:100%;border-collapse:collapse}.proj th,.proj td{padding:10px 6px;border-bottom:1px solid var(--line);text-align:start;font-size:.95rem}.proj td{overflow-wrap:break-word}
.wiz .tick{display:flex;gap:10px;align-items:center;min-height:48px}.wiz .tick input{width:24px;height:24px;flex:none}body.gate{padding-left:0}body.gate nav#nav{display:none}`
document.head.append(comecarCSS)

// --- Estado ---
function jornada(){
 const s=atlasState()
 if(!s.onb||typeof s.onb!=='object')s.onb={pos:0}
 for(const k of ['objetivos','areas','estilo','cenas','diag'])if(!Array.isArray(s.onb[k]))s.onb[k]=[]
 if(!s.onb.nivel||typeof s.onb.nivel!=='object')s.onb.nivel={}
 s.onb.areas=s.onb.areas.filter(i=>schoolTopics[i]).slice(0,3)
 return s.onb
}
function passos(){
 const o=jornada()
 return ['boas','objetivos','areas','tempo','horario','estilo',...o.areas.map((_,i)=>'nivel-'+i),...cenas.map((_,i)=>'cena-'+i),'arquetipo',...Array.from({length:8},(_,i)=>'desafio-'+i),'companheiro',...(contasOnline?['conta']:[]),'missao']
}
const obrigatorio=p=>/^(cena|arquetipo|desafio)/.test(p)
let etapaInicio=0,etapaAtual=''
function medir(evento,etapa){
 // Sem conta, sem identificador. Só roda quando o servidor aceita eventos.
 if(!contasOnline||!etapa)return
 const body=JSON.stringify({evento,etapa,ms:Math.min(3600000,Math.max(0,Date.now()-etapaInicio)),faixa:idade()?.faixa||'nd'})
 fetch('./api/v1/metrics/onboarding',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{})
}
window.addEventListener?.('pagehide',()=>{if(etapaAtual){medir('saiu',etapaAtual);etapaAtual=''}})

// --- Porta de idade ---
function idadeTela(destino){
 const meses=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],ano=new Date().getFullYear()
 const opt=(list,first)=>'<option value="">'+first+'</option>'+list.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')
 const pad=n=>String(n).padStart(2,'0')
 show('<div class="wiz"><img class="fox" src="logo.svg" alt=""><h2>Qual é a sua data de nascimento?</h2><p>Usamos a data para preparar a versão certa do Vozilha. Guardamos só a faixa de idade neste aparelho.</p><form id="idadeForm"><div class="datas">'+
  '<label>Dia<select id="nDia" required>'+opt(Array.from({length:31},(_,i)=>[pad(i+1),i+1]),'Dia')+'</select></label>'+
  '<label>Mês<select id="nMes" required>'+opt(meses.map((m,i)=>[pad(i+1),m]),'Mês')+'</select></label>'+
  '<label>Ano<select id="nAno" required>'+opt(Array.from({length:ano-1909},(_,i)=>[ano-i,ano-i]),'Ano')+'</select></label></div><br><button>Continuar</button></form><div id="idadeConfere" role="status"></div></div>')
 el('idadeForm').onsubmit=ev=>{
  ev.preventDefault()
  const born=el('nAno').value+'-'+el('nMes').value+'-'+el('nDia').value,[y,m,d]=born.split('-').map(Number),real=new Date(y,m-1,d)
  if(real.getMonth()!==m-1||real>new Date()){el('idadeConfere').innerHTML='<p>Essa data não existe no calendário ou ainda não chegou. Confira.</p>';return}
  el('idadeConfere').innerHTML='<p>Você informou <strong>'+d+' de '+meses[m-1].toLowerCase()+' de '+y+'</strong>. Está certo?</p><div class="row"><button type="button" id="idadeSim">Sim, está certo</button><button type="button" class="soft" id="idadeNao">Corrigir</button></div>'
  el('idadeNao').onclick=()=>{el('idadeConfere').innerHTML='';el('nDia').focus()}
  el('idadeSim').onclick=()=>idadeSalvar(born)
  el('idadeSim').focus()
 }
}
function idadeSalvar(born){
 const faixa=faixaDe(born),[y,m,d]=born.split('-').map(Number)
 const limite={bebe:4,kids:14,teen:18}[faixa]
 const legado=!!(state.xp||state.cards.length||state.logs.length||state.projects.length)
 try{localStorage.setItem(idadeKey,JSON.stringify({faixa,ate:limite?hojeLocal(new Date(y+limite,m-1,d)):'',legado}))}
 catch{return note('Ative o armazenamento do navegador para continuar.')}
 atlasRoute()
}
function faixaFechada(faixa){
 if(faixa==='bebe')return bebeTela()
 show('<div class="wiz"><img class="fox" src="logo.svg" alt=""><h2>'+(contasOnline?'Chame um adulto para começar':'Vozilha Kids está a caminho')+'</h2><p>'+'O Vozilha Kids é aberto e acompanhado por um responsável, com limite de tempo, narração e jogos próprios para a idade.'+'</p>'+(contasOnline?'<p>'+a('Sou o responsável','entrar','primary')+'</p>':'')+'<p>Enquanto isso, que tal explicar a alguém uma coisa que você aprendeu hoje?</p></div>')
}
// Devolve true quando a tela pedida não deve abrir.
function portaIdade(h){
 const x=idade()
 document.body.classList.toggle('gate',!x||['kids','bebe'].includes(x.faixa)||h==='comecar')
 if(kidsAtivo()){document.body.classList.add('gate');kidsTela();return true}
 if(['termos','privacidade'].includes(h))return false
 if(!x){idadeTela();return true}
 if(contasOnline&&h==='entrar')return false
 if(tempoEsgotado){tempoTela();return true}
 if(x.faixa==='kids'||x.faixa==='bebe'){faixaFechada(x.faixa);return true}
 if(h==='hoje'&&!x.legado&&!atlasState().onb?.fim){location.replace('#comecar');return true}
 return false
}

// --- Fluxo ---
function comecar(){
 const o=jornada(),list=passos()
 if(o.fim&&!o.editando)return mapaTela()
 o.pos=Math.max(0,Math.min(o.pos||0,list.length-1))
 const p=list[o.pos],[tipo,n]=p.split('-')
 if(etapaAtual!==p){etapaInicio=Date.now();etapaAtual=p}
 const corpo={boas:telaBoas,objetivos:()=>varias('objetivos','O que você quer conquistar?',objetivosLista),areas:telaAreas,tempo:()=>umaEscolha('tempo','Quanto tempo por dia?',minutosLista.map(x=>x+' min')),
  horario:()=>umaEscolha('horario','Qual horário combina com você?',horariosLista),estilo:()=>varias('estilo','Como você prefere estudar?',estilosLista),nivel:()=>telaNivel(+n),cena:()=>telaCena(+n),
  arquetipo:telaArquetipo,desafio:()=>telaDesafio(+n),companheiro:telaCompanheiro,conta:telaConta,missao:telaMissao}[tipo]()
 show('<div class="wiz"><div class="top">'+(o.pos?btn('← Voltar','voltarEtapa()'):'<span></span>')+'<small>'+(o.pos+1)+' de '+list.length+'</small>'+(obrigatorio(p)?'<span></span>':btn('Pular','avancar(true)'))+'</div><progress value="'+(o.pos+1)+'" max="'+list.length+'" aria-label="Progresso do começo"></progress>'+corpo+'</div>')
 if(tipo==='companheiro')el('foxName').oninput=()=>{o.nome=v('foxName').slice(0,16);save()}
}
function avancar(pulou=false){
 const o=jornada(),list=passos(),p=list[o.pos]
 medir(pulou?'pulou':'etapa',p)
 if(o.editando&&list[o.pos+1]==='cena-0'){o.editando=false;o.pos=0;save();etapaAtual='';location.hash='mapa';return}
 if(o.pos>=list.length-1)return terminar()
 o.pos++;save();comecar()
}
function voltarEtapa(){
 const o=jornada(),p=passos()[o.pos]
 if(/^desafio-[1-7]$/.test(p)||p==='companheiro')return note('Os desafios respondidos ficam registrados. Continue daqui.')
 // Voltar no teste refaz a cena anterior.
 if(/^cena-[1-9]/.test(p)||p==='arquetipo')o.cenas.pop()
 o.pos--;save();comecar()
}
function telaBoas(){return '<img class="fox" src="logo.svg" alt=""><h2>Oi! Eu sou o Nilo.</h2><p>Em cerca de quatro minutos, conhecemos seu jeito de aprender, medimos seu ponto de partida e montamos seu mapa.</p><p>Você pode sair e voltar. Tudo fica salvo neste aparelho.</p>'+btn('Vamos lá →','avancar()','primary')}
function umaEscolha(campo,titulo,lista){const o=jornada();return '<h2>'+titulo+'</h2><div class="opts duo">'+lista.map((t,i)=>'<button type="button" aria-pressed="'+(o[campo]===i)+'" onclick="marcarUma(\''+campo+'\','+i+')">'+e(t)+'</button>').join('')+'</div>'}
function marcarUma(campo,i){jornada()[campo]=i;save();avancar()}
function varias(campo,titulo,lista){const on=jornada()[campo];return '<h2>'+titulo+'</h2><p>Toque em quantas quiser.</p><div class="opts duo">'+lista.map((t,i)=>'<button type="button" aria-pressed="'+on.includes(i)+'" onclick="marcarVarias(this,\''+campo+'\','+i+',9)">'+e(t)+'</button>').join('')+'</div>'+btn('Continuar','avancar()','primary')}
function marcarVarias(b,campo,i,max){
 const on=jornada()[campo],k=on.indexOf(i)
 if(k>=0)on.splice(k,1)
 else if(on.length>=max)return note('Escolha até '+max+'. Toque em uma marcada para trocar.')
 else on.push(i)
 b.setAttribute('aria-pressed',String(k<0));save()
}
function telaAreas(){const o=jornada();return '<h2>O que desperta seu interesse?</h2><p>Escolha até três. A primeira define seus desafios.</p><div class="opts duo">'+schoolTopics.map((t,i)=>'<button type="button" aria-pressed="'+o.areas.includes(i)+'" onclick="marcarVarias(this,\'areas\','+i+',3)">'+e(t.title)+'</button>').join('')+'</div>'+btn('Continuar','avancar()','primary')}
function telaNivel(n){const i=jornada().areas[n];return '<h2>'+e(schoolTopics[i].title)+'</h2><p>Como você se vê hoje nesta área?</p><div class="opts">'+['Estou começando','Já sei o básico','Uso com segurança'].map((t,k)=>'<button type="button" aria-pressed="'+(jornada().nivel[i]===k)+'" onclick="marcarNivel('+i+','+k+')">'+t+'</button>').join('')+'</div>'}
function marcarNivel(i,k){jornada().nivel[i]=k;save();avancar()}
function telaCena(n){
 const [icone,texto,ops]=cenas[n]
 return '<div class="cena" aria-hidden="true">'+icone+'</div><small>Cena '+(n+1)+' de '+cenas.length+' · sem certo ou errado</small><h2>'+texto+'</h2><div class="opts">'+ops.map(([,t],k)=>'<button type="button" onclick="escolherCena('+n+','+k+')">'+t+'</button>').join('')+'</div>'
}
function escolherCena(n,k){const o=jornada();o.cenas=o.cenas.slice(0,n);o.cenas[n]=k;save();avancar()}
// As mesmas escolhas geram sempre o mesmo resultado. Empate fica com o estilo escolhido por último.
function arquetipoDe(escolhas){
 const pontos=[0,0,0,0],ultimo=[-1,-1,-1,-1]
 escolhas.forEach((k,n)=>{const tipo=cenas[n]?.[2][k]?.[0];if(tipo===undefined)return;pontos[tipo]++;ultimo[tipo]=n})
 return {pontos,tipo:[0,1,2,3].sort((x,y)=>pontos[y]-pontos[x]||ultimo[y]-ultimo[x])[0]}
}
function cartao(){
 const x=arquetipos[arquetipoDe(jornada().cenas).tipo]
 return '<div class="archCard"><div class="cena" aria-hidden="true">'+x.icone+'</div><small>Seu jeito de explorar</small><h2>'+x.nome+'</h2><p>'+x.resumo+'</p><p><strong>Ponto forte</strong><br>'+x.forca+'</p><p><strong>Lembrete</strong><br>'+x.cuidado+'</p></div>'
}
const avisoEstilo='<p class="mini">Este teste descreve preferências de hoje. Ele não mede inteligência, não é avaliação psicológica e pode mudar.</p>'
function telaArquetipo(){const x=arquetipos[arquetipoDe(jornada().cenas).tipo];return cartao()+'<p>Mentor recomendado · <strong>'+x.mentor+'</strong>, de estilo '+x.tom+'.</p>'+avisoEstilo+btn('Medir meu ponto de partida →','avancar()','primary')}

// --- Diagnóstico adaptativo. Cada habilidade começa no nível 2 e sobe ou desce conforme a resposta. ---
const trilhaInicial=()=>jornada().areas[0]??13
function itemDesafio(n){
 const o=jornada(),s=n%4,nivel=n<4?2:o.diag.find(x=>x.s===s)?.ok?3:1
 if(o.item?.n===n)return o.item
 let q,ops,porque,ver=''
 if(s<2)[q,ops,porque]=bancoDesafios[s][nivel-1]
 else if(s===2){
  // Sem algarismo repetido até 8 posições, então toda troca gera uma sequência diferente.
  const seq=studioShuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,[4,6,8][nivel-1])
  const troca=i=>{const c=[...seq];[c[i],c[i+1]]=[c[i+1],c[i]];return c.join(' ')}
  ver=seq.join(' ');q='Qual era a sequência?';ops=[ver,troca(1),troca(seq.length-2)];porque='Agrupar em pares ou trios ajuda a lembrar.'
 }else{
  const t=schoolTopics[trilhaInicial()].lessons[nivel-1]
  q=t[2];ops=[t[3],t[4],t[5]];porque=t[6]
 }
 o.item={n,s,nivel,q,ver,porque,ops:studioShuffle([0,1,2]).map(k=>[ops[k],k===0])};save()
 return o.item
}
function telaDesafio(n){
 const x=itemDesafio(n),titulo='<small>'+(x.s===3?e(schoolTopics[trilhaInicial()].title):habilidades[x.s])+' · desafio '+(n+1)+' de 8</small>'
 if(x.ver&&!x.visto)return titulo+'<h2>Guarde esta sequência</h2><div class="digits">'+x.ver+'</div><p>Leve o tempo que precisar.</p>'+btn('Esconder e responder','esconderSequencia()','primary')
 return titulo+'<h2>'+e(x.q)+'</h2><div id="desafioCorpo"><div class="opts">'+x.ops.map(([t],k)=>'<button type="button" onclick="responderDesafio('+n+','+k+')">'+e(t)+'</button>').join('')+'</div>'+btn('Ainda não sei','responderDesafio('+n+',-1)')+'</div>'
}
function esconderSequencia(){jornada().item.visto=true;save();comecar()}
function responderDesafio(n,k){
 const o=jornada(),x=o.item
 if(!x||x.n!==n||o.diag.length!==n)return
 const ok=k>=0&&x.ops[k][1]
 o.diag.push({s:x.s,nivel:x.nivel,ok});o.item=null
 // Avança já no registro. Recarregar durante o retorno não repete a pergunta.
 o.pos++;save();medir('etapa','desafio-'+n)
 el('desafioCorpo').innerHTML='<section class="panel" role="status" id="retorno" tabindex="-1"><h3>'+(ok?'Isso!':'Boa tentativa.')+'</h3>'+(ok?'':'<p>Resposta · '+e(x.ops.find(y=>y[1])[0])+'</p>')+'<p>'+e(x.porque)+'</p>'+btn('Próximo →','comecar()','primary')+'</section>'
 el('retorno').focus()
}
// Quatro resultados possíveis por habilidade. É uma estimativa inicial, com duas perguntas cada.
function notasDe(diag){
 return habilidades.map((_,s)=>{
  const [x,y]=diag.filter(d=>d.s===s)
  if(!x||!y)return null
  return x.ok?(y.ok?85:60):(y.ok?35:15)
 })
}

// --- Companheiro, conta e missão ---
function telaCompanheiro(){
 const o=jornada(),rec=arquetipoDe(o.cenas).tipo,m=o.mentor??rec
 return '<h2>Quem vai com você?</h2><img class="fox" src="logo.svg" alt="" style="filter:'+peles[o.pele||0][1]+'"><p>A primeira aparência é grátis.</p><div class="opts duo">'+peles.map(([t],i)=>'<button type="button" aria-pressed="'+((o.pele||0)===i)+'" onclick="escolherPar(\'pele\','+i+')">'+t+'</button>').join('')+'</div>'+field('foxName','Nome da raposa',o.nome||'Nilo')+'<h3>Mentor</h3><div class="opts">'+arquetipos.map((x,i)=>'<button type="button" aria-pressed="'+(m===i)+'" onclick="escolherPar(\'mentor\','+i+')"><strong>'+x.mentor+'</strong>'+(i===rec?' · recomendado':'')+'<br>'+x.tom+'</button>').join('')+'</div>'+btn('Continuar','avancar()','primary')
}
function escolherPar(campo,i){jornada()[campo]=i;save();const y=scrollY;comecar();scrollTo(0,y)}
function telaConta(){return '<h2>Quer criar uma conta?</h2><p>Ela leva seu progresso para outro aparelho e permite vincular um responsável.</p>'+a('Criar conta','entrar','primary')+' '+btn('Agora não','avancar(true)')}
function telaMissao(){
 const t=schoolTopics[trilhaInicial()].lessons[0]
 return '<small>Primeira missão · 1 minuto</small><h2>'+e(t[0])+'</h2><p>'+e(t[1])+'</p>'+panel('Sua vez','<p>'+e(t[7])+'</p><p>Responda em voz alta ou de cabeça. Depois, compare.</p><div id="missaoFim">'+btn('Comparar resposta','revelarMissao()','primary')+'</div>')
}
function revelarMissao(){
 const t=schoolTopics[trilhaInicial()].lessons[0]
 el('missaoFim').innerHTML='<p><strong>'+e(t[8].split('~')[0])+'</strong></p><p>'+e(t[9])+'</p><div class="row">'+btn('Acertei','concluirMissao(true)','primary')+btn('Quero rever','concluirMissao(false)')+'</div>'
 el('missaoFim').querySelector('button').focus()
}
function concluirMissao(ok){
 const o=jornada()
 if(!o.missao){o.missao=ok?'acertou':'rever';state.xp+=5;log('Primeira missão',ok,schoolTopics[trilhaInicial()].title)}
 medir('ativou','missao');terminar()
}
function terminar(){
 const o=jornada(),s=schoolData()
 medir('fim','missao');etapaAtual=''
 o.fim=hojeLocal();s.current=trilhaInicial()
 if(o.tempo!==undefined)s.time=o.tempo
 save();location.hash='mapa'
}

// --- Mapa de Evolução ---
// Hipótese do produto: uma hora por trilha, estudo em 5 dias da semana, ganho que diminui perto do topo.
function projecao(agora,minutos){
 return [3,6,12].map(meses=>{
  const horas=minutos*5*52/12*meses/60
  return {meses,trilhas:Math.min(19,Math.floor(horas)),area:agora[3]===null?null:Math.round(Math.min(95,100-(100-agora[3])*Math.exp(-horas/45)))}
 })
}
const dominio=n=>n===null?'Sem medida':n<30?'Começando':n<55?'Em construção':n<80?'Consolidando':'Avançado'
const desbloqueios=[[1,'Explicar uma ideia com suas palavras'],[3,'Aplicar em um caso novo'],[6,'Conectar duas áreas'],[12,'Planejar o próprio projeto']]
function radarSVG(n){
 const at=(r,i)=>{const g=Math.PI/2*i-Math.PI/2;return (150+r*.9*Math.cos(g)).toFixed(1)+','+(120+r*.9*Math.sin(g)).toFixed(1)}
 const poly=(f,s)=>'<polygon points="'+[0,1,2,3].map(i=>at(f(i),i)).join(' ')+'" '+s+'/>'
 const rot=[[150,20,'middle'],[245,124,'start'],[150,230,'middle'],[55,124,'end']]
 return '<svg class="radar" viewBox="0 0 300 240" role="img" aria-label="'+e(habilidades.map((h,i)=>h+' '+(n[i]??'sem medida')).join(', '))+'">'+[25,50,75,100].map(r=>poly(()=>r,'fill="none" stroke="currentColor" stroke-opacity=".25"')).join('')+poly(i=>n[i]??0,'fill="var(--accent)" fill-opacity=".35" stroke="var(--accent)" stroke-width="3"')+rot.map(([x,y,k],i)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+k+'" font-size="13" fill="currentColor">'+['Lógica','Leitura','Memória','Área'][i]+'</text>').join('')+'</svg>'
}
function mapaTela(){
 const o=jornada()
 if(!o.fim)return show('<div class="wiz"><h2>Seu mapa ainda não existe</h2><p>Faça o começo guiado, com cerca de quatro minutos, para montar o seu.</p>'+a('Montar meu mapa','comecar','primary')+'</div>')
 const n=notasDe(o.diag),min=minutosLista[o.tempo??1],pr=projecao(n,min),area=schoolTopics[trilhaInicial()].title
 show('<div class="wiz"><h2>Mapa de Evolução</h2>'+cartao()+avisoEstilo+'<div class="row">'+btn('Baixar cartão','cartaoImagem(false)')+(navigator.canShare?btn('Compartilhar cartão','cartaoImagem(true)'):'')+'</div>'+
  panel('Seu ponto de partida',radarSVG(n)+'<table class="proj"><tr><th scope="col">Habilidade</th><th scope="col">Nota</th><th scope="col">Nível</th></tr>'+habilidades.map((h,i)=>'<tr><td>'+(i===3?e(area):h)+'</td><td>'+(n[i]??'–')+'</td><td>'+dominio(n[i])+'</td></tr>').join('')+'</table><p class="mini">Estimativa de 0 a 100 com duas perguntas por habilidade. Não é teste de inteligência.</p>')+
  panel('Com '+min+' min por dia','<table class="proj"><tr><th scope="col">Prazo</th><th scope="col">Trilhas</th><th scope="col">'+e(area)+'</th></tr>'+pr.map(x=>'<tr><td>'+x.meses+' meses</td><td>'+(x.trilhas||'Primeira em andamento')+'</td><td>'+dominio(x.area)+(x.area===null?'':' · '+x.area)+'</td></tr>').join('')+'</table><p>Habilidades no caminho em 12 meses</p><ul>'+(desbloqueios.filter(([k])=>k<=pr[2].trilhas).map(([,t])=>'<li>'+t+'</li>').join('')||'<li>Concluir a primeira trilha</li>')+'</ul><p><strong>Projeção baseada no seu ritmo, não é garantia.</strong></p><p class="mini">Conta simples, com cinco dias de estudo por semana e uma hora por trilha.</p>')+
  '<div class="row">'+a('Começar minha trilha','trilha-'+trilhaInicial(),'primary')+btn('Editar preferências','editarPreferencias()')+'</div></div>')
}
function editarPreferencias(){const o=jornada();o.editando=true;o.pos=1;save();location.hash='comecar'}
async function cartaoImagem(enviar){
 // O cartão nunca leva nome, foto ou notas, em qualquer idade.
 const x=arquetipos[arquetipoDe(jornada().cenas).tipo],c=document.createElement('canvas');c.width=1080;c.height=1920
 const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,1920);grad.addColorStop(0,'#15132f');grad.addColorStop(1,'#5a3fb0');g.fillStyle=grad;g.fillRect(0,0,1080,1920)
 g.textAlign='center';g.fillStyle='#fff'
 const linha=(t,y,px,peso,larg=860)=>{g.font=peso+' '+px+'px system-ui';let l='';for(const w of t.split(' ')){if(g.measureText(l+w).width>larg){g.fillText(l.trim(),540,y);y+=px*1.3;l=''}l+=w+' '}g.fillText(l.trim(),540,y);return y}
 linha('Meu jeito de explorar',380,48,600);g.font='260px system-ui';g.fillText(x.icone,540,760)
 g.fillStyle='#ffd166';linha(x.nome,930,104,800,980);g.fillStyle='#fff'
 const y=linha(x.resumo,1060,50,500);linha(x.forca,y+150,46,600);linha('vozilha · app-voice.vercel.app',1700,38,500)
 const blob=await new Promise(r=>c.toBlob(r,'image/png')),file=new File([blob],'Vozilha-arquetipo.png',{type:'image/png'})
 if(enviar&&navigator.canShare?.({files:[file]}))try{return await navigator.share({files:[file]})}catch(err){if(err.name==='AbortError')return}
 labDownload(file.name,blob);note('Cartão salvo nos seus arquivos.')
}
function mentorTom(){const o=atlasState().onb;return o?.fim?' Use um tom '+arquetipos[o.mentor??arquetipoDe(o.cenas).tipo].tom+'.':''}

// --- Conta online. Só aparece quando o servidor tem as chaves. ---
async function contaApi(acao,dados){
 const r=await fetch('./api/v1/account/'+acao,dados===undefined?{credentials:'same-origin'}:{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(dados)})
 const x=await r.json().catch(()=>({}))
 if(!r.ok)throw Object.assign(Error(x.detail||'Não foi possível concluir. Tente novamente.'),{status:r.status})
 return x
}
const campoConta=(id,t,tipo,auto)=>'<label>'+t+'<input id="'+id+'" type="'+tipo+'" autocomplete="'+auto+'" required></label>'
const campoAceite=id=>'<label class="tick"><input type="checkbox" id="'+id+'" required><span>Li e aceito os <a href="#termos">termos</a> e a <a href="#privacidade">privacidade</a></span></label>'
const formConta=(id,corpo,acao)=>'<form id="'+id+'">'+corpo+'<button>'+acao+'</button><p id="'+id+'Msg" role="status"></p></form>'
function ligarForm(id,fn){
 el(id).onsubmit=async ev=>{
  ev.preventDefault()
  const b=el(id).querySelector('button'),msg=el(id+'Msg');b.disabled=true;msg.textContent='Enviando…'
  try{msg.textContent=await fn()||''}catch(err){msg.textContent=err.message}finally{b.disabled=false}
 }
}
async function entrarTela(){
 if(!contasOnline)return show('<div class="wiz"><h2>Contas online em preparação</h2><p>Hoje, seu progresso fica neste aparelho. Para trocar de aparelho, use uma cópia protegida.</p>'+a('Fazer cópia protegida','transferir','primary')+'</div>')
 show('<div class="wiz"><h2>Sua conta</h2><p role="status">Carregando…</p></div>')
 let eu=null,st
 try{st=await contaApi('status');eu=await contaApi('me')}
 catch(err){if(err.status!==401){if(route==='entrar')show('<div class="wiz"><h2>Sua conta</h2><p>'+e(err.message)+'</p>'+btn('Tentar de novo','entrarTela()')+'</div>');return}}
 if(route!=='entrar')return
 recursosConta=eu?.recursos||null
 contaAberta=eu;guardar('vozilha-conta',eu?true:null)
 if(eu)return contaTela(eu)
 const nomes={google:'Google',apple:'Apple',spotify:'Spotify',twitter:'X'}
 show('<div class="wiz"><h2>Entrar</h2><div class="row">'+st.social.map(x=>'<a class="btn soft" href="./api/v1/account/social/'+x+'">Continuar com '+nomes[x]+'</a>').join('')+'</div>'+
  formConta('fEntrar',campoConta('lEmail','E-mail','email','username')+campoConta('lSenha','Senha','password','current-password'),'Entrar')+
  '<details class="profileGroup"><summary>Criar conta</summary>'+formConta('fCriar',campoConta('cEmail','E-mail','email','email')+campoConta('cSenha','Senha com 10 caracteres ou mais','password','new-password')+campoConta('cNasc','Data de nascimento','date','bday')+campoAceite('cAceite'),'Criar conta')+'</details>'+
  '<details class="profileGroup"><summary>Esqueci a senha</summary>'+formConta('fRec',campoConta('rEmail','E-mail','email','email'),'Enviar link')+'</details></div>')
 ligarForm('fEntrar',async()=>{await contaApi('login',{email:v('lEmail'),senha:el('lSenha').value});entrarTela()})
 ligarForm('fCriar',async()=>(await contaApi('signup',{email:v('cEmail'),senha:el('cSenha').value,nascimento:v('cNasc'),aceite:el('cAceite').checked,versao:termosVersao})).mensagem)
 ligarForm('fRec',async()=>(await contaApi('recover',{email:v('rEmail')})).mensagem)
}
function contaTela(eu){
 const rotulos={ia_externa:'Tutor com IA externa',perfil_publico:'Perfil visível',chat_global:'Chat global',mensagens_desconhecidos:'Mensagens de desconhecidos'}
 let x='<div class="wiz"><h2>Sua conta</h2><p>'+e(eu.email||'')+(eu.confirmado?'':' · confirme o link enviado por e-mail')+'</p>'
 if(eu.falta_idade)x+=formConta('fNasc',campoConta('cNasc','Data de nascimento','date','bday')+campoAceite('cAceite'),'Concluir conta')
 if(eu.faixa==='teen')x+=panel('Responsável',(eu.aguarda_responsavel?'<p>Peça a um responsável com conta para aprovar a sua. O código vale por 24 horas.</p>':'<p>Conta aprovada. Liberados · '+(eu.recursos.map(r=>rotulos[r]).filter(Boolean).join(', ')||'nenhum recurso extra')+'.</p>')+btn('Gerar código','pedirResponsavel()')+'<p id="codigoResp" role="status"></p>')
 if(eu.faixa==='adulto')x+=
  '<details class="profileGroup"><summary>Aprovar adolescente de 14 a 17 anos</summary>'+formConta('fAprovar','<label>Código<input id="aCod" maxlength="10" autocomplete="off" required></label><p>O que você libera? Tudo começa desligado.</p>'+Object.entries(rotulos).map(([k,t])=>'<label class="tick"><input type="checkbox" name="lib" value="'+k+'"><span>'+t+'</span></label>').join('')+'<label class="tick"><input type="checkbox" id="aDecl" required><span>Declaro que sou responsável legal</span></label>','Aprovar')+eu.vinculos.map((m,i)=>'<p>Vínculo '+(i+1)+' · '+(m.scope.map(r=>rotulos[r]).join(', ')||'sem recursos extras')+' '+btn('Revogar','revogarVinculo(&quot;'+e(m.minor)+'&quot;)')+'</p>').join('')+'</details>'+
  '<details class="profileGroup"><summary>Perfis Kids, 4 a 13 anos</summary><p>Entregue o aparelho já no modo Kids. Para sair, você entra de novo com a sua conta.</p>'+eu.perfis.map(c=>'<p>'+['🦊','🐢','🦉','🐙','🐝','🐳'][c.avatar]+' '+e(c.nickname)+' '+btn('Abrir Kids','kidsEntrar(&quot;'+e(c.id)+'&quot;)','primary')+' '+btn('Excluir','excluirPerfil(&quot;'+e(c.id)+'&quot;)')+'</p>').join('')+formConta('fKids','<label>Apelido, sem sobrenome<input id="kNome" maxlength="16" autocomplete="off" required></label>'+campoConta('kNasc','Data de nascimento','date','off')+sel('kAvatar','Avatar',['Raposa','Tartaruga','Coruja','Polvo','Abelha','Baleia'])+'<label>PIN de 4 a 6 números<input id="kPin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" autocomplete="off" required></label>'+campoAceite('kAceite'),'Criar perfil')+'</details>'
 show(x+nuvemPainel(eu)+tempoPainel(eu)+btn('Sair','sairConta()')+excluirContaPainel()+'</div>');ligarConta(eu)
 if(eu.falta_idade)ligarForm('fNasc',async()=>{await contaApi('birth',{nascimento:v('cNasc'),aceite:el('cAceite').checked,versao:termosVersao});entrarTela()})
 if(eu.faixa==='adulto'){
  ligarForm('fAprovar',async()=>{await contaApi('guardian-approve',{codigo:v('aCod'),liberar:[...document.querySelectorAll('[name=lib]:checked')].map(b=>b.value),declaro:el('aDecl').checked});note('Aprovação registrada.');entrarTela()})
  ligarForm('fKids',async()=>{await contaApi('child',{apelido:v('kNome'),nascimento:v('kNasc'),avatar:el('kAvatar').selectedIndex,pin:el('kPin').value,aceite:el('kAceite').checked,versao:termosVersao});entrarTela()})
 }
}
const comConta=async fn=>{try{await fn()}catch(err){note(err.message)}}
const pedirResponsavel=()=>comConta(async()=>{el('codigoResp').textContent='Código · '+(await contaApi('guardian-request',{})).codigo})
const revogarVinculo=menor=>comConta(async()=>{await contaApi('guardian-revoke',{menor});entrarTela()})
const excluirPerfil=id=>{if(confirm('Excluir este perfil Kids? Não dá para desfazer.'))comConta(async()=>{await contaApi('child-remove',{id});entrarTela()})}
const sairConta=()=>comConta(async()=>{await contaApi('logout',{});recursosConta=null;tempoEsgotado=null;entrarTela()})
function novaSenhaTela(){
 if(!contasOnline)return entrarTela()
 show('<div class="wiz"><h2>Nova senha</h2>'+formConta('fNova',campoConta('nSenha','Senha com 10 caracteres ou mais','password','new-password'),'Trocar senha')+a('Voltar','entrar')+'</div>')
 ligarForm('fNova',async()=>(await contaApi('password',{senha:el('nSenha').value})).mensagem)
}
function termosTela(){
 show('<div class="wiz"><h2>Termos de uso</h2><p>Versão '+termosVersao+'. Rascunho do projeto, pendente de revisão jurídica.</p>'+panel('Em poucas palavras','<ul><li>Use para estudar, com respeito às outras pessoas.</li><li>As notas e projeções são estimativas. Não garantem resultado.</li><li>Não há cobrança, compra ou sorteio no aplicativo.</li><li>De 14 a 17 anos, contas online dependem de aprovação do responsável.</li><li>Menores de 14 anos usam apenas perfis criados por um responsável.</li><li>Grave outras pessoas só com autorização.</li></ul>')+a('Ver privacidade','privacidade')+'</div>')
}
function privacidadeTela(){
 show('<div class="wiz"><h2>Privacidade</h2><p>Versão '+termosVersao+'. Rascunho do projeto, pendente de revisão jurídica.</p>'+panel('Versão simples, para quem tem de 14 a 17 anos','<ul><li>Sem conta, o que você estuda fica no seu aparelho.</li><li>Não mostramos anúncios e não vendemos seus dados.</li><li>Seu perfil começa fechado. Conversa com desconhecidos fica desligada.</li><li>Um responsável pode liberar ou desligar recursos, definir um limite de tempo e ver quantos minutos você usou. Ele não vê respostas nem textos.</li></ul>')+
  panel('Detalhes','<p>Sem conta, guardamos neste navegador a faixa de idade, suas preferências, respostas e progresso. A data de nascimento digitada na abertura não é salva.</p><p>Com conta online, o servidor guarda e-mail, data de nascimento, aceite dos termos e vínculos com responsáveis. A data define a faixa de idade e não serve para publicidade. A senha é protegida pelo provedor de contas.</p><p>Se você ligar a sincronização, o servidor também guarda trilhas, respostas, cartões, textos salvos e preferências. Para adolescentes e perfis Kids, guardamos os minutos de uso por dia. O perfil Kids guarda apelido, avatar, data de nascimento, estrelas e o resultado da brincadeira de estilos. Você pode apagar a cópia ou excluir a conta na tela Conta online.</p><p>Salas da Arena, quando abertas, guardam a partida por até duas horas. As medições do começo registram etapa, duração e faixa de idade, sem conta ou identificador.</p>')+a('Ver termos','termos')+'</div>')
}
const comecarPaginas=()=>({comecar,mapa:mapaTela,bebe:bebeTela,entrar:entrarTela,'nova-senha':novaSenhaTela,termos:termosTela,privacidade:privacidadeTela})
