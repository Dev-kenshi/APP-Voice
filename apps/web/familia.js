// Vozilha • progresso na conta, tempo de uso, Vozilha Kids e guia Bebê.
const familiaCSS=document.createElement('style')
familiaCSS.textContent=`.kids{max-width:640px;margin:auto;text-align:center;font-size:1.15rem}.kids p{margin-inline:auto}.kids .grande{font-size:clamp(2.6rem,14vw,4.6rem);line-height:1.25;margin:10px 0;overflow-wrap:anywhere}
.kids .ilhas{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:14px;margin:18px 0}.kids .ilhas button{min-height:124px;margin:0;border-radius:24px;font-size:1.1rem;font-weight:800;background:var(--panel);color:var(--ink);border:3px solid var(--line)}
.kids .ilhas button:hover{border-color:var(--accent)}.kids .ilhas span{display:block;font-size:2.8rem;line-height:1.3}.kids .barra{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:56px}.kids progress{width:100%;height:16px}
.tempo{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:.85rem;margin:10px 0}.tempo strong{display:block;font-size:1rem}.bebe li{margin:8px 0}`
document.head.append(familiaCSS)
const guardado=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
const guardar=(k,x)=>{try{x===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(x));return true}catch{return false}}

// --- Progresso na conta. Desligado até a pessoa ligar neste aparelho. ---
const nuvemKey='vozilha-nuvem',nuvemAntes='vozilha-antes-da-nuvem'
let nuvemOcupada=false,nuvemConflito=null
const marca=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h+'-'+s.length}
const meuPerfil=()=>JSON.stringify(labProfile(state))
const semUso=()=>!state.xp&&!state.logs.length&&!state.cards.length&&!state.projects.length&&!atlasState().onb?.fim
async function nuvemLigar(id){guardar(nuvemKey,{id,versao:0,ref:''});await nuvemSync(true);if(route==='entrar')entrarTela()}
function nuvemDesligar(){guardar(nuvemKey,null);nuvemConflito=null;note('Sincronização desligada neste aparelho. A cópia da conta continua lá.');entrarTela()}
async function nuvemEnviar(base){
 const m=guardado(nuvemKey),texto=meuPerfil()
 const {versao}=await contaApi('progress',{base,dados:JSON.parse(texto)})
 guardar(nuvemKey,{...m,versao,ref:marca(texto),em:Date.now()})
}
async function nuvemAplicar(remoto){
 const next=labProfile(remoto.dados)
 if(!semUso())guardar(nuvemAntes,JSON.parse(meuPerfil()))
 if(!await persistProfile(next))throw Error('Não foi possível gravar neste aparelho.')
 state=next
 guardar(nuvemKey,{...guardado(nuvemKey),versao:remoto.versao,ref:marca(meuPerfil()),em:Date.now()})
 if(['hoje','areas','perfil','mapa','entrar'].includes(route))atlasRoute()
}
const telaLivre=()=>['hoje','areas','perfil','home','mapa','entrar'].includes(route)&&!document.querySelector('input:focus,textarea:focus,select:focus')
async function nuvemSync(avisar=false){
 const m=guardado(nuvemKey)
 if(!contasOnline||!m||vault||kidsAtivo()||nuvemOcupada||nuvemConflito||navigator.onLine===false)return
 nuvemOcupada=true
 try{
  const eu=await contaApi('me')
  // Outra conta neste aparelho nunca recebe o progresso da anterior sem perguntar.
  if(eu.id!==m.id){guardar(nuvemKey,null);return}
  const remoto=await contaApi('progress'),mudouAqui=marca(meuPerfil())!==m.ref,mudouLa=remoto.versao!==m.versao
  if(!remoto.versao)await nuvemEnviar(0)
  else if(!mudouLa){if(mudouAqui)await nuvemEnviar(m.versao)}
  else if(!mudouAqui||semUso()){if(!telaLivre())return;await nuvemAplicar(remoto)}
  else{nuvemConflito=remoto;if(route==='entrar')entrarTela();else note('Há progresso diferente em outro aparelho. Abra Conta online para escolher.');return}
  if(avisar)note('Progresso sincronizado.')
 }catch(err){if(avisar||err.status===413)note(err.status===413?'Seu progresso passou do limite da conta. Use a cópia protegida.':err.message)}
 finally{nuvemOcupada=false}
}
async function nuvemEscolher(daConta){
 const remoto=nuvemConflito
 if(!remoto)return
 try{
  if(daConta)await nuvemAplicar(remoto)
  else await nuvemEnviar(remoto.versao)
  nuvemConflito=null;note('Progresso sincronizado.')
 }catch(err){nuvemConflito=null;note(err.status===409?'A conta mudou agora. Tente de novo.':err.message)}
 if(route==='entrar')entrarTela()
}
async function nuvemVoltar(){
 const antes=guardado(nuvemAntes)
 if(!antes||!confirm('Voltar ao progresso que estava neste aparelho antes da última troca?'))return
 try{const next=labProfile(antes);if(!await persistProfile(next))throw Error();state=next;guardar(nuvemAntes,null);note('Progresso anterior recuperado.');nuvemSync();entrarTela()}catch{note('Não foi possível recuperar.')}
}
function nuvemPainel(eu){
 if(!eu.recursos.includes('estudo'))return ''
 const m=guardado(nuvemKey),resumo=p=>(p.xp||0)+' XP, '+(p.logs||[]).length+' registros e '+(p.cards||[]).length+' cartões'
 let x
 if(nuvemConflito)x='<p>Os dois aparelhos mudaram. Qual progresso fica?</p><p>Na conta · '+e(resumo(nuvemConflito.dados))+'<br>Neste aparelho · '+e(resumo(state))+'</p><div class="row">'+btn('Usar o da conta','nuvemEscolher(true)','primary')+btn('Usar o deste aparelho','nuvemEscolher(false)')+'</div>'
 else if(m?.id===eu.id)x='<p>Ligada neste aparelho.'+(m.em?' Última vez · '+new Date(m.em).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'')+'</p><div class="row">'+btn('Sincronizar agora','nuvemSync(true)')+btn('Desligar','nuvemDesligar()')+'</div>'
 else x='<p>Leve trilhas, cartões, textos salvos e Mapa para outro aparelho. Os áudios ficam de fora.</p>'+btn('Ligar sincronização','nuvemLigar(&quot;'+e(eu.id)+'&quot;)','primary')
 return panel('Progresso entre aparelhos',x+(guardado(nuvemAntes)?'<p>'+btn('Recuperar progresso anterior','nuvemVoltar()')+'</p>':'')+'<details><summary>Apagar da conta</summary><p>Remove a cópia do servidor. O progresso deste aparelho fica.</p>'+btn('Apagar cópia da conta','nuvemApagar()')+'</details>')
}
const nuvemApagar=()=>{if(confirm('Apagar o progresso guardado na conta?'))comConta(async()=>{await contaApi('progress-remove',{});guardar(nuvemKey,null);nuvemConflito=null;note('Cópia apagada da conta.');entrarTela()})}

// --- Tempo: relatório do responsável e contagem ---
function tempoPainel(eu){return eu.faixa==='adulto'?'<details class="profileGroup" id="tempoGrupo"><summary>Tempo de uso e limites</summary><div id="tempoCorpo"><p>Carregando…</p></div></details>':''}
async function tempoCarregar(){
 if(!el('tempoCorpo'))return
 try{
  const {pessoas}=await contaApi('family')
  if(!el('tempoCorpo'))return
  el('tempoCorpo').innerHTML=pessoas.length?pessoas.map((p,k)=>{
   const dias=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const r=p.uso.find(u=>u.dia===hojeLocal(d));return '<div>'+d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')+'<strong>'+Math.round((r?.segundos||0)/60)+'</strong></div>'}).join('')
   const opcoes=p.tipo==='kids'?[5,10,15]:[0,30,60,120]
   return panel(e(p.nome),'<p>Minutos nos últimos 7 dias'+(p.tipo==='kids'?' · '+p.uso.reduce((n,u)=>n+u.estrelas,0)+' estrelas':'')+'</p><div class="tempo">'+dias+'</div><label>Limite por dia<select id="lim'+k+'" onchange="tempoSalvar(&quot;'+p.tipo+'&quot;,&quot;'+e(p.id)+'&quot;,+this.value)">'+opcoes.map(n=>'<option value="'+n+'" '+(n===p.minutos?'selected':'')+'>'+(n?n+' minutos':'Sem limite')+'</option>').join('')+'</select></label>')
  }).join('')+'<p class="mini">Mostra tempo e estrelas. Respostas e textos não aparecem aqui.</p>':'<p>Aprove um adolescente ou crie um perfil Kids para acompanhar.</p>'
 }catch(err){if(el('tempoCorpo'))el('tempoCorpo').innerHTML='<p>'+e(err.message)+'</p>'}
}
const tempoSalvar=(tipo,id,minutos)=>comConta(async()=>{await contaApi('minutes',{tipo,id,minutos});note('Limite salvo.')})
let tempoEsgotado=null
function tempoTela(){show('<div class="kids"><div class="grande" aria-hidden="true">🌙</div><h2>Por hoje é isso</h2><p>Você chegou ao limite de '+tempoEsgotado+' minutos combinado com seu responsável. Seu progresso está salvo.</p></div>')}
async function tempoBater(){
 if(!contasOnline||document.hidden)return
 const kids=kidsAtivo()
 if(!kids&&contaAberta?.faixa!=='teen')return
 try{
  const t=await contaApi('tick',{})
  if(kids){if(!t.livre&&!kidsFim){kidsFim=true;kidsDescanso()}return}
  const antes=tempoEsgotado;tempoEsgotado=t.livre?null:t.minutos
  if(antes!==tempoEsgotado&&!['entrar','termos','privacidade'].includes(route))atlasRoute()
 }catch(err){if(kids&&err.status===401)kidsTela()}
}

// --- Vozilha Kids ---
const kidsAtivo=()=>contasOnline&&guardado('vozilha-kids')===true
const kidsAvatares=['🦊','🐢','🦉','🐙','🐝','🐳']
let kids=null,kidsJogo=null,kidsFim=false
function falar(t){try{speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(t);s.lang='pt-BR';s.rate=.9;speechSynthesis.speak(s)}catch{}}
const ouvir=t=>'<button type="button" class="soft" aria-label="Ouvir" data-fala="'+e(t)+'" onclick="falar(this.dataset.fala)">🔊 Ouvir</button>'
const sorte=n=>Math.floor(Math.random()*n),embaralhar=l=>studioShuffle([...l])
const perto=(n,min=1)=>{const s=new Set([n]);while(s.size<3)s.add(Math.max(min,n+sorte(7)-3));return [...s].map(String)}
async function kidsEntrar(id){
 const pin=prompt('PIN deste perfil')
 if(!pin)return
 comConta(async()=>{await contaApi('child-enter',{id,pin});guardar('vozilha-kids',true);kids=null;kidsFim=false;contaAberta=null;recursosConta=null;location.hash='hoje';atlasRoute()})
}
async function kidsTela(){
 kidsJogo=null;speechSynthesis?.cancel()
 if(!kids)show('<div class="kids"><p role="status">Abrindo…</p></div>')
 try{kids=await contaApi('kid')}
 catch(err){return show('<div class="kids"><div class="grande" aria-hidden="true">🦊</div><h2>'+(err.status===401?'Vamos chamar um adulto?':'Sem conexão agora')+'</h2><p>'+(err.status===401?'Seu responsável precisa entrar de novo.':'O Vozilha Kids precisa de internet. Tente daqui a pouco.')+'</p>'+btn('Tentar de novo','kidsTela()')+kidsSaida()+'</div>'),kidsLigarSaida()}
 kidsFim=!kids.livre
 if(kidsFim)return kidsDescanso()
 if(kids.estilo===null)return kidsTeste(0,[])
 const faltam=Math.max(1,Math.ceil((kids.minutos*60-kids.segundos)/60)),oi='Oi, '+kids.apelido+'! Qual ilha vamos visitar?'
 show('<div class="kids"><div class="barra"><span>'+kidsAvatares[kids.avatar]+' '+e(kids.apelido)+'</span><span>⭐ '+kids.estrelas+' na semana</span><span>⏳ '+faltam+' min</span></div><h2>'+e(oi)+'</h2>'+ouvir(oi)+'<div class="ilhas">'+kidsIlhas.map(([icone,nome],i)=>'<button type="button" onclick="kidsComecar('+i+')"><span aria-hidden="true">'+icone+'</span>'+nome+'</button>').join('')+'</div>'+kidsSaida()+'</div>')
 kidsLigarSaida()
}
const kidsSaida=()=>'<details class="profileGroup"><summary>Para o responsável</summary><p>Entre com a sua conta para sair do Kids.</p>'+formConta('fSair',campoConta('sEmail','E-mail','email','username')+campoConta('sSenha','Senha','password','current-password'),'Sair do Kids')+'<p><a href="./api/v1/account/social/google" id="sairSocial" hidden>Continuar com Google</a></p></details>'
function kidsLigarSaida(){
 ligarForm('fSair',async()=>{await contaApi('login',{email:v('sEmail'),senha:el('sSenha').value});kidsEncerrar()})
 contaApi('status').then(st=>{const s=el('sairSocial');if(!s||!st.social.length)return;const nomes={google:'Google',apple:'Apple',spotify:'Spotify',twitter:'X'};s.parentElement.innerHTML=st.social.map(x=>'<a class="btn soft" href="./api/v1/account/social/'+x+'">Continuar com '+nomes[x]+'</a>').join(' ')}).catch(()=>{})
}
function kidsEncerrar(){guardar('vozilha-kids',null);kids=null;kidsFim=false;contaAbrir();if(location.hash==='#entrar')atlasRoute();else location.hash='entrar'}
function kidsDescanso(){
 kidsJogo=null
 const t='Por hoje acabou! Que tal brincar longe da tela? Conte para alguém uma coisa que você descobriu.'
 show('<div class="kids"><div class="grande" aria-hidden="true">🌙🦊</div><h2>Hora de descansar</h2><p>'+t+'</p>'+ouvir(t)+kidsSaida()+'</div>');kidsLigarSaida();falar(t)
}
// Teste lúdico. Quatro cenas, uma figura para cada estilo do teste principal.
const kidsCenas=[
 ['Achamos uma ilha nova! O que você quer fazer primeiro?',[['🗺️','Desenhar um mapa'],['🤝','Chamar um amigo'],['🔨','Construir uma casinha'],['🔍','Procurar um segredo']]],
 ['O Nilo perdeu o chapéu. Como você ajuda?',[['👣','Procuro passo a passo'],['💬','Pergunto para todo mundo'],['✂️','Faço um chapéu novo'],['🤔','Descubro por que ele sumiu']]],
 ['Chegou uma caixa de blocos. E agora?',[['🌈','Separo por cor'],['🎭','Invento uma história'],['🏰','Monto um castelo'],['⚖️','Vejo qual torre cai']]],
 ['Antes de dormir, o que é mais legal?',[['📅','Planejar o amanhã'],['📖','Contar como foi o dia'],['🎨','Terminar um desenho'],['🌌','Olhar as estrelas']]]
]
function kidsTeste(n,votos){
 if(n===kidsCenas.length){
  // Empate fica com a última escolha entre as mais votadas.
  const conta=[0,1,2,3].map(t=>votos.filter(x=>x===t).length),topo=Math.max(...conta),tipo=votos.findLast(t=>conta[t]===topo),x=arquetipos[tipo],t='Você é do time '+x.nome+'! '+x.forca
  kids.estilo=tipo
  contaApi('kid-done',{estilo:tipo}).catch(()=>{})
  show('<div class="kids"><div class="grande" aria-hidden="true">'+x.icone+'</div><h2>Time '+x.nome+'</h2><p>'+x.forca+'</p>'+ouvir(t)+'<p class="mini">É uma brincadeira sobre preferências. Não mede inteligência.</p>'+btn('Ver as ilhas','kidsTela()','primary')+'</div>')
  return falar(t)
 }
 const [q,ops]=kidsCenas[n]
 kidsJogo={votos}
 show('<div class="kids"><progress value="'+(n+1)+'" max="4" aria-label="Cena '+(n+1)+' de 4"></progress><h2>'+q+'</h2>'+ouvir(q+' '+ops.map(x=>x[1]).join(', ou '))+'<div class="ilhas">'+ops.map(([i,t],k)=>'<button type="button" onclick="kidsTeste('+(n+1)+',[...kidsJogo.votos,'+k+'])"><span aria-hidden="true">'+i+'</span>'+t+'</button>').join('')+'</div></div>')
}
// Cada gerador devolve [pergunta, figura, alternativas, explicação]. A primeira alternativa é a certa.
const kidsIntrusos=[['🍎','🍌','🍇','🚗','é um carro, e os outros são frutas'],['🐶','🐱','🐰','🌵','é uma planta, e os outros são animais'],['⚽','🏀','🎾','🥄','é uma colher, e os outros são bolas'],['🚌','🚲','🚂','🍕','é comida, e os outros levam pessoas'],['👟','🧦','👢','📚','é um livro, e os outros vão nos pés'],['🌧️','☀️','❄️','🎸','é um violão, e os outros são do tempo']]
const kidsPalavras=[['🐝','Abelha'],['🍌','Banana'],['🏠','Casa'],['🎲','Dado'],['⭐','Estrela'],['🐈','Gato'],['🦒','Girafa'],['🌙','Lua'],['🐒','Macaco'],['🦆','Pato'],['🐢','Tartaruga'],['🍇','Uva']]
const kidsSentidos=[['Qual palavra quer dizer o mesmo que “rápido”?',['Veloz','Lento','Pesado'],'Quem é veloz chega depressa.'],['Qual é o contrário de “cheio”?',['Vazio','Grande','Novo'],'Um copo vazio não tem nada dentro.'],['“Ana guardou o guarda-chuva porque o sol saiu.” Por que ela guardou?',['Parou de chover','Ela se perdeu','Estava de noite'],'A palavra “porque” mostra o motivo.'],['Qual frase faz uma pergunta?',['Onde está o mapa?','O mapa é azul.','Guarde o mapa!'],'O ponto de interrogação marca a pergunta.'],['“O barco, a vela e o remo são dele.” Quantas coisas são dele?',['Três','Duas','Uma'],'São o barco, a vela e o remo.'],['Qual palavra rima com “mar”?',['Andar','Peixe','Barco'],'“Mar” e “andar” terminam com o mesmo som.']]
const kidsMundo=[
 [['O que a planta precisa para crescer?','🌱',['Água e luz','Sorvete','Um casaco'],'Água e luz ajudam a planta a fazer o próprio alimento.'],['Onde o peixe vive?','🐟',['Na água','Na árvore','No fogão'],'Ele respira dentro da água.'],['O que cai do céu quando chove?','🌧️',['Água','Areia','Folhas de papel'],'A chuva é água que estava nas nuvens.'],['O gelo fora da geladeira vira o quê?','🧊',['Água','Pedra','Madeira'],'Com o calor, o gelo derrete.'],['Antes de comer, lavamos o quê?','🧼',['As mãos','O teto','O sapato'],'Água e sabão tiram a sujeira.'],['Quem nasce de um ovo?','🥚',['Pintinho','Gatinho','Cavalinho'],'A galinha bota o ovo e o pintinho nasce dele.']],
 [['Por que existe dia e noite?','🌍',['A Terra gira','O Sol apaga','A Lua empurra o Sol'],'Cada lado da Terra fica virado para o Sol por vez.'],['Qual destes é um mamífero?','🐋',['Baleia','Tubarão','Polvo'],'A baleia respira ar e amamenta o filhote.'],['A água que ferve vira o quê?','♨️',['Vapor','Gelo','Areia'],'O calor transforma a água em vapor.'],['Para que servem as raízes?','🌳',['Segurar e buscar água','Fazer sombra','Atrair abelhas'],'Elas prendem a planta e puxam água do solo.'],['Você testou uma semente com água e outra sem. O que deve ser igual nas duas?','🔬',['A luz e a terra','O nome','A cor do copo de quem rega'],'Mudar uma coisa por vez mostra o que fez diferença.'],['Um site pede seu endereço. O que fazer?','🛟',['Chamar um adulto','Escrever rápido','Mandar uma foto'],'Dados pessoais só com um adulto de confiança.']]
]
const kidsIlhas=[
 ['🔢','Números',g=>{
  if(g){const x=2+sorte(8),y=2+sorte(8),m=Math.random()<.5;return m?[x+' vezes '+y+' é quanto?',x+' × '+y,[x*y,...perto(x*y).filter(n=>+n!==x*y)].map(String),'São '+x+' grupos de '+y+'.']:[(x*y)+' dividido por '+x+' é quanto?',(x*y)+' ÷ '+x,[y,...perto(y).filter(n=>+n!==y)].map(String),'Porque '+x+' vezes '+y+' dá '+(x*y)+'.']}
  const n=2+sorte(7),f=['🐟','🍎','⭐','🐞'][sorte(4)];return ['Quantos você vê?',f.repeat(n),[n,...perto(n).filter(x=>+x!==n)].map(String),'Contando um por um, são '+n+'.']
 }],
 ['🧩','Padrões',g=>{
  if(g){const i=1+sorte(9),p=2+sorte(6),s=[0,1,2,3].map(k=>i+p*k),c=i+p*4;return ['Qual número vem depois?',s.join(' '),[c,...perto(c).filter(n=>+n!==c)].map(String),'A sequência aumenta de '+p+' em '+p+'.']}
  const l=embaralhar(['🔴','🔵','🟡','🟢']).slice(0,3),dois=Math.random()<.5,m=dois?l.slice(0,2):l,s=Array.from({length:dois?5:5},(_,k)=>m[k%m.length]),c=m[5%m.length];return ['O que vem depois?',s.join(''),[c,...l.filter(x=>x!==c)],'O desenho se repete na mesma ordem.']
 }],
 ['🔍','Intruso',()=>{const x=kidsIntrusos[sorte(6)];return ['Qual é o diferente?','',[x[3],...embaralhar(x.slice(0,3))],x[3]+' '+x[4]+'.']}],
 ['🔤','Palavras',g=>{
  if(g){const x=kidsSentidos[sorte(6)];return [x[0],'',x[1],x[2]]}
  const x=kidsPalavras[sorte(12)],c=x[1][0],o=embaralhar([...'ABCDEGLMPTU'].filter(k=>k!==c)).slice(0,2);return [x[1]+' começa com qual letra?',x[0],[c,...o],x[1]+' começa com '+c+'.']
 }],
 ['🧠','Memória',g=>{const l=embaralhar(['🐸','🚀','🍉','🎈','🐧','🌻','🔑','🎺']),n=g?5:3;return ['Qual destes estava na lista?','',[l[0],l[n],l[n+1]],'A lista tinha '+l.slice(0,n).join(' ')+'.',embaralhar(l.slice(0,n)).join('')]}],
 ['🌎','Mundo',g=>kidsMundo[+g][sorte(6)]]
]
function kidsComecar(i){
 // Cinco perguntas diferentes quando o banco permite.
 const itens=[],vistos=new Set();for(let t=0;itens.length<5&&t<60;t++){const x=kidsIlhas[i][2](kids.grupo==='8-13'),k=x[0]+x[1]+x[2][0]+(x[4]||'');if(t<50&&vistos.has(k))continue;vistos.add(k);itens.push(x)}
 kidsJogo={i,n:0,certas:0,itens};kidsPergunta()
}
function kidsPergunta(){
 const j=kidsJogo,[q,fig,ops,,ver]=j.itens[j.n],barra='<div class="barra">'+btn('← Ilhas','kidsTela()')+'<span>'+(j.n+1)+' de 5</span></div><progress value="'+(j.n+1)+'" max="5" aria-label="Progresso"></progress>'
 if(ver&&!j.viu)return show('<div class="kids">'+barra+'<h2>Olhe bem e guarde na memória</h2><div class="grande">'+ver+'</div>'+btn('Já guardei!','kidsJogo.viu=true;kidsPergunta()','primary')+'</div>')
 j.ops=embaralhar(ops.map((_,k)=>k))
 show('<div class="kids">'+barra+'<h2>'+e(q)+'</h2>'+(fig?'<div class="grande">'+fig+'</div>':'')+ouvir(q+' '+j.ops.map(k=>ops[k]).join(', ou '))+'<div id="kidsCorpo" class="ilhas">'+j.ops.map(k=>'<button type="button" onclick="kidsResponder('+k+')">'+e(ops[k])+'</button>').join('')+'</div></div>')
}
function kidsResponder(k){
 const j=kidsJogo,c=el('kidsCorpo')
 if(!j||!c||c.dataset.feito)return
 c.dataset.feito=1;j.viu=false
 const [,,ops,porque]=j.itens[j.n],ok=k===0,t=(ok?'Muito bem! ':'Quase! A resposta é '+ops[0]+'. ')+porque
 if(ok)j.certas++
 c.className='';c.innerHTML='<section class="panel" role="status" id="kidsRetorno" tabindex="-1"><div class="grande" aria-hidden="true">'+(ok?'🎉':'💡')+'</div><p>'+e(t)+'</p>'+btn(j.n<4?'Próxima →':'Ver minhas estrelas','kidsProxima()','primary')+'</section>'
 el('kidsRetorno').focus();falar(t)
}
async function kidsProxima(){
 const j=kidsJogo
 if(++j.n<5)return kidsPergunta()
 // Estrelas vêm dos acertos, nunca do tempo na tela.
 const estrelas=j.certas>=5?3:j.certas>=3?2:j.certas?1:0,t=estrelas?'Você ganhou '+estrelas+(estrelas>1?' estrelas!':' estrela!'):'Valeu a tentativa! Vamos de novo?'
 show('<div class="kids"><div class="grande">'+('⭐'.repeat(estrelas)||'🦊')+'</div><h2>'+t+'</h2><p>Você acertou '+j.certas+' de 5. Conte para alguém o que aprendeu.</p>'+ouvir(t)+'<div class="row" style="justify-content:center">'+btn('Outra ilha','kidsTela()','primary')+'</div></div>');falar(t)
 try{await contaApi('kid-done',{estrelas})}catch(err){if(err.status===403){kidsFim=true;kidsDescanso()}else note('As estrelas não foram salvas. Confira a internet.')}
}

// --- Guia Bebê, para a família. Dados da OMS (2019) e da SBP (2024). ---
const bebeFases=[
 ['0 a 3 meses','14 a 17 horas, com as cochiladas','Não use telas','Pelo menos 30 minutos de bruços por dia, em vários momentos, acordado e com um adulto ao lado',['Converse olhando nos olhos e espere a resposta em som ou gesto.','Cante baixinho durante a troca.','Mostre um objeto de cores fortes e mova devagar.']],
 ['4 a 11 meses','12 a 16 horas, com as cochiladas','Não use telas','Brincadeiras no chão várias vezes ao dia. Quem ainda não se desloca precisa de 30 minutos de bruços por dia',['Brinque de esconder o rosto com as mãos.','Nomeie o que ele olha ou aponta.','Ofereça objetos grandes e seguros, de texturas diferentes.']],
 ['1 ano','11 a 14 horas, com as cochiladas','Não use telas','Pelo menos 180 minutos de movimento ao longo do dia',['Leia um livro com figuras e deixe virar as páginas.','Peça ajuda para guardar brinquedos em uma caixa.','Imitem sons de animais.']],
 ['2 anos','11 a 14 horas, com as cochiladas','No máximo 1 hora por dia, com um adulto. Menos é melhor','Pelo menos 180 minutos de movimento ao longo do dia',['Separem tampas grandes por cor.','Contem degraus em voz alta.','Façam de conta que a caixa é um barco.']],
 ['3 anos','10 a 13 horas, com ou sem cochilo','No máximo 1 hora por dia, com um adulto. Menos é melhor','Pelo menos 180 minutos de movimento, com 60 de atividade mais intensa',['Peça para recontar uma história do jeito dela.','Desenhem o caminho até a padaria.','Façam perguntas de “o que acontece se…?”.']]
]
function bebeTela(){
 show('<div class="wiz bebe"><img class="fox" src="logo.svg" alt=""><h2>Vozilha Bebê, um guia para a família</h2><p>Para mães, pais e cuidadores de crianças de 0 a 3 anos. O bebê não usa o aplicativo. Leia, guarde o celular e brinque.</p>'+
 bebeFases.map(([t,sono,tela,corpo,ideias],i)=>'<details class="profileGroup"'+(i?'':' open')+'><summary>'+t+'</summary><ul><li><strong>Sono em 24 horas</strong> · '+sono+'.</li><li><strong>Telas</strong> · '+tela+'.</li><li><strong>Movimento</strong> · '+corpo+'.</li></ul><p><strong>Ideias para hoje</strong></p><ul>'+ideias.map(x=>'<li>'+x+'</li>').join('')+'</ul></details>').join('')+
 panel('Em todas as idades','<ul><li>Evite mais de 1 hora seguida preso em carrinho, cadeirão ou no colo amarrado.</li><li>Nos momentos parados, leia e conte histórias.</li><li>Mantenha peças pequenas longe e fique por perto.</li></ul>')+
 '<p class="mini">Sono, telas e movimento vêm das <a href="https://www.who.int/publications/i/item/9789241550536" target="_blank" rel="noopener">diretrizes da OMS</a>. A <a href="https://www.sbp.com.br/imprensa/detalhe/nid/pediatria-para-familias-sbp-lanca-bate-papo-especial-sobre-uso-de-telas-por-criancas-e-adolescentes/" target="_blank" rel="noopener">SBP</a> também orienta evitar telas antes dos 2 anos. As ideias de brincadeira são do projeto e aguardam revisão de um profissional. Cada criança tem seu ritmo. Em caso de dúvida, fale com o pediatra.</p></div>')
}

// --- Início: conta aberta, sincronização e relógio ---
let contaAberta=null
async function contaAbrir(){
 if(!contasOnline||kidsAtivo())return
 try{
  contaAberta=await contaApi('me');recursosConta=contaAberta.recursos;guardar('vozilha-conta',true)
  nuvemSync();tempoBater()
 }catch(err){if(err.status===401){contaAberta=null;recursosConta=null;tempoEsgotado=null;guardar('vozilha-conta',null)}}
}
function excluirContaPainel(){return '<details class="profileGroup"><summary>Excluir conta</summary><p>Apaga conta, progresso guardado nela, vínculos, perfis Kids e tempo de uso. Não dá para desfazer. O progresso deste aparelho fica.</p>'+formConta('fExcluir',campoConta('xEmail','Digite o e-mail da conta','email','off'),'Excluir para sempre')+'</details>'}
function ligarConta(eu){
 el('tempoGrupo')?.addEventListener('toggle',tempoCarregar,{once:true})
 ligarForm('fExcluir',async()=>{if(!confirm('Excluir a conta para sempre?'))return '';await contaApi('account-remove',{email:v('xEmail')});guardar(nuvemKey,null);await contaAbrir();note('Conta excluída.');entrarTela()})
}
if(contasOnline){
 // Voltar de um login social encerra o modo Kids quando o servidor já abriu a conta do responsável.
 if(kidsAtivo()&&location.hash==='#entrar')contaApi('me').then(kidsEncerrar,()=>{})
 else if(guardado('vozilha-conta'))contaAbrir()
 setInterval(tempoBater,30000)
 setInterval(()=>{if(!document.hidden&&guardado(nuvemKey)&&marca(meuPerfil())!==guardado(nuvemKey).ref)nuvemSync()},45000)
 document.addEventListener('visibilitychange',()=>nuvemSync())
 window.addEventListener('online',()=>nuvemSync())
}
