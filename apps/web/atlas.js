// Vozilha • atlas of independent learning
const atlasFields=`Idiomas e comunicação|Inglês, espanhol, russo, Libras, escrita, oratória|Grave ou escreva uma apresentação e adapte para outro público.|Um colega compreende a mensagem e consegue resumir duas ideias.
Matemática e lógica|Álgebra, cálculo, geometria, probabilidade, estatística|Resolva um exercício sem consultar e altere os valores.|Justifique cada operação e confira o resultado por outro método.
Ciências naturais|Física, química, biologia, geologia, astronomia|Faça uma previsão sobre um fenômeno e compare com uma observação segura.|Explique a diferença entre previsão e resultado com uma fonte confiável.
Computação e dados|Programação, IA, Power BI, Excel, SQL, redes|Crie um exemplo pequeno com dados fictícios e teste dois casos extremos.|Outra pessoa reproduz a saída com novas entradas.
Contabilidade e finanças|Custos, tributação, auditoria, CFC, investimentos|Concilie um demonstrativo fictício e explique as premissas.|O saldo fecha e você identifica o efeito de uma mudança.
Negócios e operações|Empreendedorismo, gestão, logística, vendas, marketing|Mapeie um processo e proponha uma melhoria mensurável.|Defina uma métrica, uma linha de base e uma limitação.
Engenharia e ofícios|Mecânica, eletrônica, arquitetura, marcenaria, CAD|Modele uma peça ou um processo no papel e explicite as restrições.|Confira medidas e identifique o que requer supervisão profissional.
Ciências humanas|História, geografia, filosofia, política, sociologia|Compare duas interpretações da mesma pergunta.|Separe evidência, contexto e opinião.
Direito e cidadania|Legislação, administração pública, concursos, direitos sociais|Localize uma fonte oficial datada e resuma um caso hipotético.|Identifique alcance, exceção e informação que exige revisão profissional.
Saúde e movimento|Anatomia, saúde pública, esportes, nutrição, fisiologia|Explique um princípio geral em um diagrama com fonte institucional.|Aponte limites e identifique quando consultar um profissional.
Arte e criação|Desenho, fotografia, design, cinema, literatura|Crie duas versões autorais mudando só um elemento.|Compare intenção e efeito usando duas características observáveis.
Música e palco|Instrumentos, canto, teoria musical, teatro, dança|Pratique um trecho curto e anote duas mudanças entre tentativas.|Reproduza em outro ritmo ou contexto sem perder a estrutura.
Educação e comportamento|Pedagogia, psicologia, memória, atenção, aprendizagem|Ensine um conceito e peça que alguém o aplique em outro exemplo.|Verifique se a explicação funciona sem sua ajuda.
Natureza e produção|Agronomia, meio ambiente, clima, ecologia, sustentabilidade|Organize dados de observação e formule uma hipótese.|Diferencie tendências, variação e incerteza.
Vida prática|Culinária, organização, costura, jardinagem, autonomia|Descreva os passos de uma tarefa segura e execute uma variação.|Registre o que mudou e o que pode ser melhorado.
Carreira e pesquisa|Entrevistas, redação científica, produtividade, provas|Prepare uma resposta ou resumo com exemplos verificáveis.|Compare o resultado com uma rubrica e refaça o ponto mais fraco.
Tema livre ou interdisciplinar|Qualquer área, habilidade ou combinação|Escolha uma ação observável, tente sem ajuda e repita em outro contexto.|Defina como outra pessoa poderia verificar o resultado.`.split('\n').map(l=>l.split('|'))
function atlasAreas(){
 const s=atlasState()
 show('<small>TRILHAS ABERTAS</small><h2>O que quer aprender?</h2><p>Escolha uma área ou escreva qualquer assunto. A trilha propõe prática e evidência. Você escolhe as fontes e avalia a resposta.</p>'+field('topicText','Assunto ou habilidade',s.goal||'')+field('topicLanguage','Idioma de estudo',s.lang||'pt-BR')+btn('Começar com meu tema','atlasBegin(-1)','')+' '+a('Diagnóstico','study')+'<br><br><div id="domainCards" class="grid"></div>'+a('Hoje','hoje'))
 const list=()=>{
  const norm=x=>clean(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const q=norm(v('topicText'))
  el('domainCards').innerHTML=atlasFields.map(([title,examples,task],i)=>i===atlasFields.length-1||norm(title+' '+examples).includes(q)?panel(title,'<p>'+examples+'</p><p>'+task+'</p>'+btn('Escolher • '+title,'atlasBegin('+i+')')):'').join('')
 }
 el('topicText').oninput=list;list()
}
function atlasBegin(index){
 const s=atlasState(),text=v('topicText')
 if(index<0&&!text)return note('Digite um tema ou escolha uma área.')
 const i=index<0?atlasFields.findIndex(row=>clean(row[0]+' '+row[1]).includes(clean(text))):index
 const area=atlasFields[i]||atlasFields.at(-1),topic=text||area[0]
 if(s.draft?.inquiry&&s.goal!==topic&&!confirm('Substituir o rascunho da pergunta anterior? O acervo será preservado.'))return
 s.goal=topic;s.topic=2;s.lang=v('topicLanguage')||'pt-BR';s.field=atlasFields.indexOf(area);s.draft??={}
 for(const k of ['reference','hypothesis','proofText','resultText'])delete s.draft[k]
 s.draft.inquiry='Como posso demonstrar o que aprendi sobre '+topic+' em uma situação nova?'
 save();location.hash='livre'
}
function atlasTrim(){
 const player=el('player').querySelector('audio')
 if(!player||!blob)return note('Grave ou importe um arquivo primeiro.')
 if(!el('consent').checked)return note('Confirme que tem autorização para editar.')
 if(blob.size>20000000)return note('Use uma amostra de até 20 MB.')
 const from=atlasMoney('audioFrom'),to=atlasMoney('audioTo')
 if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<=from||to-from>120)return note('Defina início e fim em segundos para até 120 s.')
 const original=blob
 async function crop(){
  let ctx
  try{
   ctx=new AudioContext({sampleRate:16000})
   const track=await ctx.decodeAudioData(await original.arrayBuffer())
   if(track.duration+0.001<to||track.sampleRate!==16000)throw Error()
   const start=Math.round(from*16000),end=Math.min(track.length,Math.round(to*16000)),n=end-start
   if(n<1600)throw Error()
   const raw=new ArrayBuffer(44+n*2),d=new DataView(raw)
   const chars=(k,str)=>[...str].forEach((x,i)=>d.setUint8(k+i,x.charCodeAt(0)))
   chars(0,'RIFF');d.setUint32(4,36+n*2,true);chars(8,'WAVEfmt ');d.setUint32(16,16,true)
   d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,16000,true);d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);chars(36,'data');d.setUint32(40,n*2,true)
   const channels=Array.from({length:track.numberOfChannels},(_,i)=>track.getChannelData(i))
   for(let i=0;i<n;i++){let sum=0;for(const ch of channels)sum+=ch[i+start];d.setInt16(44+i*2,Math.max(-32768,Math.min(32767,Math.round(sum/channels.length*32767))),true)}
   labWav(raw)
   if(player.isConnected&&blob===original){playBlob(new Blob([raw],{type:'audio/wav'}));note('Trecho WAV pronto. Ouça e baixe antes de sair.')}
  }catch{note('Verifique o formato e os tempos. O corte precisa de pelo menos 0,1 s.')}
  finally{if(ctx)await ctx.close()}
 }
 return crop()
}

const atlasCSS=document.createElement('style')
atlasCSS.textContent=`
:root{--bg:#0b1720;--panel:#122732;--soft:#203a46;--ink:#f1f8f6;--dim:#b6ced1;--accent:#70e4c8;--actionInk:#08231d;--focus:#a7bcff;--gold:#ffd27e;--line:#48636e;--danger:#ff9daa}
.light{--bg:#f6f8f4;--panel:#fff;--soft:#e5efeb;--ink:#102733;--dim:#425d65;--accent:#00665d;--actionInk:white;--focus:#344bcc;--gold:#875100;--line:#bccfca;--danger:#ad203a}
body{font:1.0625rem/1.5 "Segoe UI",system-ui,sans-serif}*{min-width:0}
header{max-width:1060px;gap:8px;padding:12px 4%;flex-wrap:wrap}
.brand{letter-spacing:-1px;font-size:1.45rem}.brand i{color:var(--accent)}
button,.btn{font:700 1rem/1.25 inherit;font-family:inherit;font-size:1rem;line-height:1.28;min-height:48px;min-width:48px;max-width:100%;padding:12px 16px;overflow-wrap:anywhere;background:var(--accent);color:var(--actionInk);text-align:center}
button.soft,.btn.soft{background:var(--soft);color:var(--ink)}button:active,.btn:active{transform:scale(.98)}button:disabled{opacity:.7;cursor:wait}
a{color:var(--focus)}:focus-visible{outline:3px solid var(--focus)!important;outline-offset:4px;box-shadow:0 0 0 3px var(--bg)}
input,select,textarea{font-size:1rem;border-color:var(--dim)}p{max-width:68ch}h2{font-size:clamp(1.65rem,3vw,2.7rem);text-wrap:balance;letter-spacing:-.035em}h3{line-height:1.25}
main{max-width:1024px;padding:20px 4% 120px}main .row{gap:8px}main .panel{padding:clamp(16px,3vw,24px)}small{font-family:inherit;font-size:.83rem}
nav#nav{display:flex;position:fixed;z-index:6;top:0;left:0;width:180px;height:100dvh;flex-direction:column;align-items:stretch;gap:8px;background:var(--panel);border-right:1px solid var(--line);padding:80px 12px 12px;overflow:auto}
nav#nav a{display:flex;gap:10px;align-items:center;padding:12px;min-height:52px;border-radius:14px;color:var(--dim);text-align:start;font-size:1rem}
nav#nav a.current{color:var(--accent);background:var(--soft)}nav#nav a:last-child{border:0}
nav svg{width:22px;height:22px;flex-shrink:0}body{padding-left:180px}#status:not(:empty){background:var(--ink);color:var(--bg);left:calc(180px + 4%);z-index:8}
#hero{color:white}#hero em{color:#ffd27e}#hero .soft{background:#203a46;color:white}
.atlasHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:16px}
.atlasHead select{margin:0;width:auto;max-width:75%;background:var(--panel);font-weight:650}
.atlasScene{background:#87d6da;border-radius:24px;overflow:hidden;isolation:isolate;position:relative}
.atlasScene svg{width:100%;display:block;height:auto;max-height:380px}
.atlasScene.workshop{background:#f9d9a1}.workshop svg{transform:scale(1.2);filter:sepia(.3) saturate(1.25)}
.atlasScene.book{background:repeating-linear-gradient(#f9f0d9 0 23px,#c7c9ae 23px 24px)}.book svg{filter:sepia(.8) contrast(1.3);mix-blend-mode:multiply}
@media(prefers-reduced-motion:no-preference){.water{animation:tide 9s ease-in-out infinite alternate}@keyframes tide{to{transform:translateX(12px)}}}
.focusMode .atlasScene,.focusMode #bird{display:none}.focusMode *{animation:none!important;transition:none!important}
.atlasToday{display:grid;gap:20px;align-items:center;grid-template-columns:1.1fr 1fr}.atlasToday h2{margin:8px 0 16px}
.atlasToday .lead{background:var(--panel);border-radius:24px;border:1px solid var(--line);padding:24px}
.primary{width:100%;display:block;margin:8px 0}.atlasToday .row>*{flex:1 1 130px}
.mission{max-width:700px;margin:auto}.mission summary,main details summary{padding:12px 0;min-height:48px}.mission form{margin-top:16px}
#bird{vertical-align:middle;width:38px;height:32px}#voiceBand{position:sticky;top:0;background:var(--panel);padding:12px;border:2px solid var(--danger);z-index:4;color:var(--danger);border-radius:16px}
#voiceBand[hidden],body.task nav#nav{display:none}body.task{padding-left:0}.map button{max-width:60%;background:#d6f3e9;color:#102733}.map button.won{background:#ffda95}.atlasStack>*{margin-block:8px}
@media(max-width:899px){body{padding-left:100px}nav#nav{width:100px;padding:48px 4px}nav#nav a{font-size:.85rem;flex-direction:column;text-align:center;padding:10px 2px}#status:not(:empty){left:110px}.atlasToday{grid-template-columns:1fr}.atlasScene svg{max-height:280px}}
@media(max-width:599px){body{padding-left:0}header{padding:8px 16px}.brand{font-size:1.25rem}main{padding:8px 16px calc(132px + env(safe-area-inset-bottom))}nav#nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));top:auto;bottom:0;left:0;right:0;width:100%;height:auto;max-height:35dvh;gap:0;padding:4px 0 calc(4px + env(safe-area-inset-bottom));border-top:1px solid var(--line);border-right:0}nav#nav a:last-child{grid-column:auto}nav#nav a{font-size:.78rem;line-height:1.25;gap:4px;padding:8px 0;justify-content:center;overflow-wrap:anywhere}#status:not(:empty){left:12px;bottom:90px}.atlasToday{gap:12px}.atlasToday .lead{padding:16px}.atlasScene svg{max-height:25svh}.atlasHead{margin-bottom:8px}.atlasToday .row>*{font-size:.9rem;padding:10px 4px;flex:1 1 110px}body:has(input:focus,textarea:focus) nav#nav{display:none}.panel .btn,main button{margin-block:3px}.row button{margin:0}#hero #pitch p{max-width:100%}}
@media(max-height:580px){.atlasScene svg{max-height:110px}.atlasToday{gap:8px}nav#nav{padding-top:4px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`
document.head.append(atlasCSS)
const atlasBird='<svg id="bird" viewBox="0 0 60 48" aria-hidden="true"><path fill="#ef7c4b" d="M9 24Q12 6 30 8Q49 8 48 28L57 40 32 37Q13 44 9 24"/><path fill="#fff1d4" d="M14 21Q19 12 25 23Q31 13 38 23Q34 40 19 36Z"/><path fill="#143946" d="M27 27Q39 10 48 32L55 37Q37 37 27 27"/><circle cx="18" cy="19" r="3"/><path fill="#ffc452" d="M12 19L0 24 13 26Z"/></svg>'
function atlasArt(bridge,beacon,look='atlas'){
 const huts=Array.from({length:6},(_,i)=>'<use href="#hut" x="'+[156,207,258,124,185,240][i]+'" y="'+[109,94,112,146,146,156][i]+'"/>').join('')
 const trees=Array.from({length:12},(_,i)=>'<use href="#tree" x="'+[94,122,138,159,186,260,286,310,296,107,158,224][i]+'" y="'+[125,102,89,78,72,74,91,111,148,150,165,184][i]+'"/>').join('')
 return '<div class="atlasScene '+look+'"><svg role="img" aria-label="Ilha do Mercado. Ponte '+(bridge?'construída':'incompleta')+'. Farol '+(beacon?'aceso após revisão':'aguardando revisão')+'." viewBox="0 0 560 284"><defs><g id="hut"><path fill="#123847" opacity=".18" d="M-19 4L-4 14 30 6 8 -4Z"/><path fill="#fff1c3" d="M-14 0V-19H12V0L0 6Z"/><path fill="#d39b6d" d="M0 6V-13L12-22V0Z"/><path fill="#ac472c" d="M-20-13L-7-32 9-28 19-12 0-9Z"/><path fill="#ff8857" d="M-20-13L-7-32 9-28 0-9Z"/><path stroke="#274659" stroke-width="5" d="M-6-6V2"/></g><g id="tree"><path stroke="#865638" stroke-width="4" d="M0 0V-16"/><path fill="#12534b" d="M-10-8L1-37 12-9Z"/><path fill="#3c9063" d="M-10-8L1-37 0-6Z"/></g><path id="land" d="M55 157Q36 127 77 112Q94 89 122 85Q133 56 188 65Q219 34 262 59Q311 55 320 94Q388 100 351 151Q375 180 320 185Q298 215 246 204Q175 239 139 200Q73 204 55 157Z"/></defs><g fill="none" stroke="#f3ffff" opacity=".5" class="water"><use href="#land" transform="translate(-26 -16) scale(1.13)"/><use href="#land" transform="translate(-55 -35) scale(1.28)"/><path d="M0 35H560M0 245H560M44 0V284M495 0V284M369 42l12-3 11 3m26 155l13-4 15 3M98 252l15-5 12 5M12 86l12-3 14 3"/></g><use href="#land" y="14" fill="#43898c"/><use href="#land" y="9" fill="#ce965f"/><use href="#land" y="3" fill="#ffe3a9"/><use href="#land" transform="translate(16 8) scale(.92)" fill="#80b765"/><use href="#land" transform="translate(28 10) scale(.86)" fill="#b1d877"/><path fill="#70b366" d="M120 111L179 34 207 72 227 23 278 100Z"/><path fill="#357e61" d="M179 34L179 90 205 71 227 23 234 93 278 100 227 23 206 70Z"/><path fill="none" stroke="#ffe4a8" stroke-width="11" d="M135 171Q197 134 235 130T333 151M188 126L140 94"/>'+trees+huts+'<ellipse cx="487" cy="118" rx="58" ry="31" fill="#56999b"/><ellipse cx="487" cy="110" rx="58" ry="30" fill="#ffdc9b"/><ellipse cx="487" cy="105" rx="49" ry="25" fill="#93c673"/><path fill="#fff6d3" d="M470 109L479 44H498L506 109Z"/><path fill="#ed6148" d="M475 69H501L503 86H473ZM470 44L488 25 506 44Z"/><path fill="#174355" d="M472 48H504V53H472ZM479 54H498V65H479Z"/>'+(beacon?'<path fill="#fff59e" opacity=".8" d="M488 58L385 6V78Z"/>':'')+'<path fill="none" stroke="#845139" stroke-width="17" d="M310 156L359 148M448 118L422 128'+(bridge?'L359 148':'')+'"/><path fill="none" stroke="#f5bf75" stroke-width="14" stroke-dasharray="5 2" d="M310 156L359 148M448 118L422 128'+(bridge?'L359 148':'')+'"/><path fill="none" stroke="#1d5660" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11" d="M209 179Q280 264 383 184T460 114"/><circle cx="209" cy="179" r="9" fill="#f56143" stroke="white" stroke-width="4"/><g transform="translate(480 213)" stroke="#306671" fill="none"><circle r="24"/><path d="M0-31V31M-31 0H31M-5 5L0-25 5 5 0 25Z"/></g></svg></div>'
}
const atlasInitial=initial
initial=()=>({...atlasInitial(),atlas:{}})
function atlasState(){
 if(!state.atlas||typeof state.atlas!=='object'||Array.isArray(state.atlas))state.atlas={}
 const s=state.atlas
 if(![0,1,2].includes(s.topic))s.topic=0
 if(![0,1,2,3,4,5].includes(s.step))s.step=0
 if(!Number.isInteger(s.field))s.field=atlasFields.length-1
 return s
}
const atlasTopics=['Mercado • Finanças','Observatório • Lua','Minha pergunta']
function atlasChoose(i){atlasState().topic=i;save();atlasToday()}
function atlasToday(){
 const s=atlasState(),t=s.topic||0
 const title=['Por que vender mais pode deixar menos dinheiro no caixa?','Por que a Lua muda de forma?','O que você quer conseguir fazer?'][t]
 const visit=s.reviewed?'Farol aceso • revisão independente registrada.':s.bridge?'Ponte construída. Retome o desafio após sete dias.':'Uma venda pode gerar lucro antes de o cliente pagar.'
 show('<div class="atlasHead"><select aria-label="Escolher objetivo" id="atlasTrack">'+atlasTopics.map((x,i)=>'<option '+(t===i?'selected':'')+'>'+x+'</option>').join('')+'</select>'+a(e(state.avatar),'settings')+'</div><div class="atlasToday">'+atlasArt(s.bridge,s.reviewed,s.look==='workshop'?'workshop':s.look==='book'?'book':'atlas')+'<div class="lead"><small>4 MIN · SEM ÁUDIO</small><h2>'+title+'</h2><p>'+[visit,'Teste a luz do Sol com uma bola e uma lanterna.','Escolha uma fonte, faça uma tentativa e registre o resultado.'][t]+'</p>'+a('Continuar missão →',['missao','lua','livre'][t],'primary')+'<div class="row">'+a('Só tenho 1 minuto','minuto')+a('Trocar assunto','areas')+'</div></div></div><br><div class="row">'+a('Revisar • '+pick(state.cards).length,'deck')+a('Todas as áreas','areas')+' '+a('Plano de estudo','study')+a('Treino','treino')+a('Desenvolvimento','desenvolvimento')+'</div><br>'+
 '<details '+(!s.goal?'open':'')+'><summary>O que você quer conseguir fazer?</summary>'+field('atlasGoal','Objetivo livre',s.goal||'')+field('atlasLang','Idioma de estudo',s.lang||'pt-BR')+sel('atlasTime','Minutos disponíveis',[1,4,15,30],s.time??1)+sel('atlasUI','Idioma de navegação',['Português','English','Español'],['pt','en','es'].indexOf(state.lang))+btn('Salvar objetivo','atlasGoalSave()','')+' '+a('Ainda não sei por onde começar','minuto')+'</details>'+a('Conhecer o Vozilha','home'))
 el('atlasTrack').onchange=ev=>atlasChoose(ev.target.selectedIndex)
}
function atlasGoalSave(){
 const s=atlasState();s.goal=v('atlasGoal');s.lang=v('atlasLang');s.time=el('atlasTime').selectedIndex;state.lang=['pt','en','es'][el('atlasUI').selectedIndex]
 if(s.goal){s.topic=2;s.field=atlasFields.length-1}
 save();atlasRoute();note('Objetivo salvo neste navegador.')
}
const atlasMarket=[
 ['Mercado','Venda a prazo de R$ 100. A mercadoria custou R$ 60, pagos hoje. Tudo foi vendido. Ignore tributos e outras despesas.','Separe receita de recebimento. Quanto entrou hoje?',40,-60],
 ['Porto','Explique ao cliente quando o dinheiro entra no caixa. A venda foi a prazo.','Diferencie a data da venda da data em que o cliente paga.'],
 ['Ponte','Nova venda de R$ 150, com R$ 50 recebidos hoje. O custo integral de R$ 90 foi pago hoje. Justifique os dois resultados.','Use a venda inteira para o lucro e só a parcela recebida para o caixa.',60,-40],
 ['Farol','Invente uma venda a prazo com pagamento parcial. Calcule os resultados antes de conferir.','O recebimento de hoje precisa ser menor que a venda.'],
 ['Revisita','Uma loja vende R$ 240, recebe R$ 80 e paga R$ 140 de custo. O que mudou no lucro e no caixa?','',100,-60]
]
function atlasDraft(namespace='draft'){
 const s=atlasState();s[namespace]??={}
 for(const input of el('view').querySelectorAll('[data-draft]')){
  input.value=s[namespace][input.id]||''
  input.oninput=()=>{s[namespace][input.id]=input.value;save()}
 }
}
function atlasInput(id,title){return '<label>'+title+'<input data-draft id="'+id+'" dir="auto" autocomplete="off"></label>'}
function atlasMoney(id){return v(id)===''?NaN:Number(v(id).replace('−','-').replace(',','.'))}
function atlasMission(){
 const s=atlasState();let i=s.step||0
 if(i===4&&Date.now()<s.due)return show(panel('Projeto salvo','<p>Próxima revisão independente em '+new Date(s.due).toLocaleDateString()+'. Sua pergunta • '+e(s.next)+'</p>'+a('Explorar o mundo','mundo')+' '+btn('Revisitar campanha','atlasReset()')))
 if(i>=5)return show(panel('Revisão registrada',s.reviewed?'Farol aceso pela resolução independente.':'Refaça amanhã, sem ajuda.')+btn('Revisitar campanha','atlasReset()')+' '+a('Hoje','hoje'))
 const [name,problem,hint]=atlasMarket[i]
 show('<div class="mission"><div class="atlasHead"><small>'+name+' · '+(i+1)+'/5</small>'+a('Salvar e sair','hoje')+'</div><progress value="'+(i+1)+'" max="5" aria-label="Etapa"></progress><h2>'+problem+'</h2>'+
 (i===1?'<details><summary>Praticar em inglês</summary><p>Cash comes in when the customer pays. • O dinheiro entra quando o cliente paga.</p>'+btn('Ouvir e repetir','speak(&quot;Cash comes in when the customer pays.&quot;,&quot;en-US&quot;)')+'</details>':'')+
 '<form id="marketForm">'+(i===3?atlasInput('sale','Valor vendido')+atlasInput('received','Valor recebido hoje')+atlasInput('costPaid','Custo pago hoje'):'')+(i!==1?atlasInput('profit','Lucro em R$')+atlasInput('cash','Variação do caixa em R$ • use − para saída'):'')+
 (i===1||i===2?atlasInput('why','Sua explicação em português ou inglês')+'<label><input id="rubric" type="checkbox"> Comparei a venda com o recebimento e expliquei quando entra o dinheiro. Autoavaliação.</label><br>':'')+(i===3?atlasInput('nextTopic','Qual será sua próxima pergunta?'):'')+
 '<button class="primary">Enviar resposta</button></form><div id="marketFeedback" role="status"></div>'+
 (i===4?'':'<div id="atlasHelp" class="row">'+btn(atlasBird+' Quero uma pista','atlasHint(false)')+btn('Não sei ainda','atlasHint(true)')+btn('Ver fonte','atlasHint(false,true)')+'</div><p id="atlasTip" tabindex="-1"></p>')+'<details><summary>Rever ou contestar correção</summary><p>O critério numérico usa venda menos custo e entrada menos saída. A justificativa aberta depende da sua avaliação.</p>'+atlasInput('dispute','Minha ressalva • salva só aqui')+'</details></div>')
 atlasDraft()
 el('marketForm').onsubmit=ev=>{ev.preventDefault();atlasCheck(i)}
}
function atlasReset(){const s=atlasState();s.step=0;s.draft={};s.help=false;save();atlasMission()}
function atlasHint(solution,source=false){
 const s=atlasState(),i=s.step||0;s.help=true;save()
 const tip=el('atlasTip')
 tip.innerHTML=source?'<a target="_blank" rel="noopener" href="https://www.ifrs.org/issued-standards/list-of-standards/ias-7-statement-of-cash-flows/">IAS 7 • fluxos de caixa ↗</a>':solution?['100 − 60 = 40 de lucro. Hoje entraram 0 e saíram 60.','O cliente paga depois. O recebimento vem no pagamento.','150 − 90 = 60 de lucro. 50 − 90 = −40 de caixa.','Exemplo • venda de 50, entrada de 10 e custo de 20. Lucro 30, caixa −10.'][i]:atlasMarket[i][2]
 tip.focus()
}
function atlasCheck(i){
 const s=atlasState(),feedback=el('marketFeedback')
 if(i!==(s.step||0)||el('marketForm').hidden)return
 const sale=i===3?atlasMoney('sale'):0,paid=i===3?atlasMoney('received'):0,cost=i===3?atlasMoney('costPaid'):0
 if(i===3&&(![sale,paid,cost].every(x=>Number.isFinite(x)&&x>=0&&x<1e9&&Math.abs(Math.round(x*100)-x*100)<.00001)||paid<=0||paid>=sale||!v('nextTopic')))return note('Use reais com até duas casas decimais, recebimento parcial positivo e uma pergunta.')
 const p=i===3?sale-cost:atlasMarket[i][3],c=i===3?paid-cost:atlasMarket[i][4]
 const rightP=i===1||Math.abs(atlasMoney('profit')-p)<.00001,rightC=i===1||Math.abs(atlasMoney('cash')-c)<.00001
 const self=(i!==1&&i!==2)||(v('why').length>8&&el('rubric').checked)
 const ok=rightP&&rightC&&self
 log(s.help?'Mercado assistido':'Mercado independente',ok,atlasMarket[i][0])
 if(!ok){
  if(i===4){s.due=Date.now()+day;s.draft={};save();atlasMission();note('Confira a diferença entre venda e recebimento. Nova tentativa amanhã.');return}
  s.help=true;save();feedback.textContent=!rightP?'Reveja o lucro. Desconte o custo da venda inteira.':!rightC?'Reveja o caixa. Considere apenas valores recebidos e pagos hoje.':'Explique em uma frase e confirme o critério de autoavaliação.';return
 }
 if(i===2)s.bridge=true
 if(i===3){
  s.next=v('nextTopic');state.projects.push({date:today(),vals:['Farol',String(sale),String(paid),String(cost),String(p),String(c),s.next]})
  s.due=Date.now()+7*day
 }
 if(i===4)s.reviewed=true
 if(s.draft?.dispute)state.projects.push({date:today(),vals:['Ressalva',s.draft.dispute]})
 s.step=i+1;s.draft={};s.help=false;save()
 el('marketForm').hidden=true
 if(el('atlasHelp'))el('atlasHelp').remove()
 feedback.innerHTML='<p>'+(i===1?'Autoavaliação registrada. A entrada ocorre no recebimento.':'Cálculo conferido. Lucro de R$ '+p.toFixed(2)+' e variação de R$ '+c.toFixed(2)+'.')+(i===2?' Ponte construída!':'')+'</p>'+btn('Continuar','atlasMission()','')
 feedback.querySelector('button').focus()
}
function atlasFree(moon=false){
 const s=atlasState()
 const track=atlasFields[s.field]||atlasFields.at(-1)
 show((moon?'':panel(e(s.goal||track[0]),'<p>1 · Leia uma fonte e faça uma previsão.</p><p>2 · '+e(track[2])+'</p><p>3 · '+e(track[3])+'</p>'+a('Outra área','areas')))+'<h2>'+(moon?'Por que vemos fases da Lua?':'Sua investigação')+'</h2>'+panel(moon?'Experimento de luz':'O que quer demonstrar?',(moon?'<p>Uma lanterna representa o Sol. Mantenha-a fixa e mova uma bola ao redor de você, fora da sombra do seu corpo. Preveja o que verá quando a bola estiver de lado. Compare duas posições.</p><a href="https://science.nasa.gov/moon/moon-phases/" target="_blank" rel="noopener">NASA • Moon phases ↗</a>':'')+
 atlasInput('inquiry','Pergunta')+atlasInput('reference','Fonte e autoria')+atlasInput('hypothesis','Minha previsão')+atlasInput('proofText','Evidência que posso apresentar')+atlasInput('resultText','O que aconteceu?')+
 '<details><summary>Conferir critério e explicação</summary><p>'+(moon?'Metade da esfera recebe luz. A fração iluminada que vemos muda com a posição relativa do Sol, da Terra e da Lua. De lado vemos aproximadamente metade do disco iluminado. A sombra da Terra explica eclipses lunares.':'Sua evidência permite testar a hipótese? Explique com suas palavras, aponte uma limitação e proponha outro caso.')+'</p></details><p>Autoavaliação. O sistema não verifica a validade da fonte.</p>'+btn('Salvar projeto e agendar revisão','atlasSaveProject()',''))+a('Salvar e sair','hoje'))
 atlasDraft(moon?'lunarDraft':'draft')
 if(!el('inquiry').value)el('inquiry').value=moon?'Como varia a parte iluminada visível da Lua?':s.goal||''
 if(moon&&!el('reference').value)el('reference').value='NASA • Moon phases'
}
function atlasSaveProject(){
 const ids=['inquiry','reference','hypothesis','proofText','resultText'],vals=ids.map(v)
 if(vals.some(x=>!x))return note('Complete a hipótese, a fonte e a evidência.')
 state.projects.push({date:today(),vals})
 state.cards.push({q:vals[0],a:vals[4],topic:'Projeto',lang:atlasState().lang||'pt-BR',due:Date.now()+7*day,open:true})
 for(const id of ids)delete atlasState()[route==='lua'?'lunarDraft':'draft'][id]
 save();location.hash='acervo'
}
function atlasMinute(){
 show('<h2>Uma decisão em um minuto</h2>'+panel('Caixa de hoje','<p>Uma venda será recebida só amanhã. Quanto dessa venda entrou no caixa hoje?</p><div class="row">'+btn('Nada','atlasQuick(true)')+btn('O valor da venda','atlasQuick(false)')+'</div><p role="status" id="quickResult"></p>')+a('Continuar no Mercado','missao'))
}
function atlasQuick(ok){
 el('quickResult').textContent=ok?'Isso! O caixa muda quando o dinheiro entra.':'A venda já aconteceu, mas o pagamento só entra amanhã. Tente novamente.'
 log('Um minuto',ok,'Venda a prazo')
}
let atlasQuery=''
function atlasShelf(){
 show('<h2>Acervo</h2><div class="row">'+a('Revisar','deck','')+a('Treino','treino')+a('Tutor','tutor')+a('Novo projeto','livre')+a('Diário','diary')+'</div><br>'+field('shelfQ','Buscar cartões, projetos ou consultas',atlasQuery)+'<div id="shelfItems"></div>')
 const search=()=>{atlasQuery=v('shelfQ');const arr=[...state.cards.map(x=>[x.q,x.a]),...state.projects.map(x=>['Projeto • '+x.date,x.vals.join('\n')]),...state.journal.map(x=>['Tutor',x])]
 const filtered=arr.filter(x=>clean(x.join(' ')).includes(clean(atlasQuery)))
 el('shelfItems').innerHTML='<p>'+filtered.length+' registros neste navegador</p>'+filtered.slice(0,100).map(([t,z])=>'<details><summary dir="auto">'+e(t)+'</summary><p dir="auto">'+e(z)+'</p></details>').join('')+(filtered.length>100?'Refine a busca para ver os demais.':'')+(!arr.length?a('Criar primeiro cartão','audio'):'')}
 el('shelfQ').oninput=search;search()
}
function atlasProfile(){
 const attempts=state.logs.filter(x=>x.kind==='Mercado independente')
 show('<h2>Perfil de '+e(state.name)+'</h2><div class="row">'+a('Conta e privacidade','settings')+a('Transferir perfil','transferir')+a('Dispositivos','clip')+a('Desenvolvimento','desenvolvimento')+'</div><br>'+panel('Minha evolução','<p>'+state.xp+' XP · '+state.cards.length+' cartões · '+state.projects.length+' projetos</p><p>Mercado • '+attempts.filter(x=>x.ok).length+' acertos em '+attempts.length+' tentativas independentes. '+state.logs.filter(x=>x.kind==='Mercado assistido').length+' tentativas assistidas no histórico mantido.</p>'+a('Diário e agenda','diary')+' '+a('Metas','study'))+
 panel('Acessibilidade',btn(atlasState().focus?'Sair do modo foco':'Modo foco','atlasFocus()')+' '+btn('Alternar tema','theme()')+' '+btn(atlasState().mute?'Ativar leitura':'Desativar leitura','atlasMute()')+'<p>O modo foco remove o cenário e as animações. A leitura só começa quando solicitada.</p>')+
 panel('Estudos visuais','<p>Compare a mesma missão. O atlas mantém a rota inteira visível. A oficina amplia a vila. O caderno reduz a cor.</p><div class="row">'+['Atlas','Oficina','Caderno'].map((x,i)=>btn(x,'atlasLook('+i+')')).join('')+'</div>')+a('Planos','plans')+' '+a('Sobre o Vozilha','home'))
}
function atlasLook(i){atlasState().look=['atlas','workshop','book'][i];save();location.hash='hoje'}
function atlasFocus(){atlasState().focus=!atlasState().focus;save();atlasRoute()}
function atlasMute(){atlasState().mute=!atlasState().mute;window.speechSynthesis?.cancel();save();atlasProfile()}
const baseSpeak=speak
speak=(text,lang)=>atlasState().mute?note('Leitura desativada no perfil.'):baseSpeak(text,lang)
const atlasReview=review
review=()=>{
 const c=pick(state.cards)[0]
 if(!c?.open)return atlasReview()
 show(panel('Revisão de projeto',e(c.q)+area('projectAnswer','Explique de memória')+btn('Comparar com meu registro','atlasCompare()')))
}
function atlasCompare(){
 const c=pick(state.cards)[0]
 if(!v('projectAnswer'))return note('Escreva sua tentativa.')
 show(panel('Autoavaliação','<p>'+e(v('projectAnswer'))+'</p><p>Registro anterior • '+e(c.a)+'</p>Expliquei a evidência e apliquei em outro exemplo?<br>'+btn('Sim','atlasRate(true)')+' '+btn('Rever','atlasRate(false)')))
}
function atlasRate(ok){
 const c=pick(state.cards)[0]
 if(!c?.open)return
 state.cards[state.cards.indexOf(c)]=schedule(c,ok,31,3)
 log('Autoavaliação',ok,c.q);review()
}
const previousStop=stop
let voiceTick
stop=()=>{
 if(rec?.state==='paused')rec.stop()
 previousStop();clearInterval(voiceTick)
 if(el('voiceBand'))el('voiceBand').hidden=true
}
const previousRecord=record
record=async()=>{
 if(rec&&rec.state!=='inactive')return
 await previousRecord()
 if(rec?.state!=='recording'||!el('voiceBand'))return
 setTimeout(((m)=>()=>{if(rec===m&&m.state==='paused')stop()})(rec),120000)
 el('voicePause').textContent='Pausar'
 const band=el('voiceBand'),start=Date.now()
 band.hidden=false
 function draw(){el('voiceInfo').textContent=(rec.state==='paused'?'Pausado':'Gravando')+' · microfone · '+Math.floor((Date.now()-start)/1000)+' s '}
 draw();voiceTick=setInterval(draw,1000)
 el('voicePause').onclick=()=>{
  if(rec.state==='recording'){rec.pause();el('voicePause').textContent='Retomar'}
  else if(rec.state==='paused'){rec.resume();el('voicePause').textContent='Pausar'}
  draw()
 }
}
function atlasDiscard(){
 if(rec&&rec.state!=='inactive')rec.onstop=null
 stop();voice?.abort();if(url)URL.revokeObjectURL(url);url=null;blob=null
 el('player').innerHTML='';el('q').value='';el('ans').value=''
 el('view').querySelectorAll('input[type=file]').forEach(t=>t.value='')
 note('Áudio e texto temporários descartados. Cartões já salvos permanecem no acervo.')
}
function atlasCapture(){
 audio()
 el('view').insertAdjacentHTML('afterbegin','<div id="voiceBand" hidden><span id="voiceInfo"></span><button id="voicePause">Pausar</button> '+btn('Parar','stop()')+' '+btn('Descartar','atlasDiscard()')+'</div><div class="row">'+a('Clip e arquivos','clip')+' '+a('Escrever pergunta','livre')+' '+a('Histórico','diary')+'</div><br>')
 el('player').insertAdjacentHTML('afterend','<details><summary>Recortar áudio localmente</summary><p>O corte substitui a prévia. Baixe antes o original se quiser mantê-lo.</p>'+field('audioFrom','Início em segundos',0)+field('audioTo','Fim em segundos')+btn('Aplicar corte','atlasTrim()')+'</details><br>'+btn('Descartar','atlasDiscard()')+' '+btn('Ouvir mais devagar','atlasSpeed()'))
 el('q').parentElement.insertAdjacentHTML('afterend','<p>Revise a transcrição. Selecione uma parte para ocultar ou usar em uma pergunta.</p>'+btn('Ocultar seleção','atlasSelect(true)')+' '+btn('Criar pergunta','atlasSelect(false)'))
}
function atlasSpeed(){
 const player=el('player').querySelector('audio')
 if(!player)return note('Primeiro grave ou importe um áudio.')
 player.playbackRate=player.playbackRate===1?.75:1;note('Velocidade '+player.playbackRate+'×')
}
function atlasSelect(mask){
 const q=el('q'),z=q.value.slice(q.selectionStart,q.selectionEnd)
 if(mask){if(!z)return note('Selecione o trecho a ocultar.');q.setRangeText('[oculto]');return}
 if(!z&&!v('q'))return note('Escreva uma pergunta primeiro.')
 const s=atlasState();s.draft??={};s.draft.inquiry=z||v('q');s.topic=2;save();location.hash='livre'
}
const atlasLabels={pt:['Hoje','Mundo','Capturar','Acervo','Perfil'],en:['Today','World','Capture','Library','Profile'],es:['Hoy','Mundo','Capturar','Biblioteca','Perfil']}
const atlasIcons=['M3 11L12 3 21 11V21H15V14H9V21H3Z','M3 6L9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21','M8 7A4 4 0 0 1 16 7V11A4 4 0 0 1 8 11ZM5 11A7 7 0 0 0 19 11M12 18V22','M3 4H9L12 6 15 4H21V20H15L12 22 9 20H3ZM12 6V22','M8 7A4 4 0 1 0 16 7A4 4 0 1 0 8 7M4 21A8 7 0 0 1 20 21Z']
function atlasWorld(){
 map()
 el('view').insertAdjacentHTML('afterbegin','<div class="row">'+a('Todas as áreas','areas')+' '+a('Mercado','missao','')+a('Lua','lua')+a('Minha pergunta','livre')+a('Treino','treino')+'</div><br>')
 el('view').insertAdjacentHTML('beforeend','<details><summary>Ilhas em lista</summary>'+islands.map((x,i)=>'<p>'+btn(e(x[0]),'quest('+i+')')+'</p>').join('')+'</details>')
}
// Keep the original illustrated marketing page independent of the app shell.
const landingHome=home
home=function(){
 landingHome()
 const playLink=el('pitch').querySelector?.('a[href="#play"]')
 const createLink=el('pitch').querySelector?.('a[href="#study"]')
 if(playLink)playLink.href='#hoje'
 if(createLink)createLink.href='#areas'
}
function atlasRoute(){
 const h=location.hash.slice(1)||'home'
 const landing=h==='home'
 atlasCSS.media=labStyle.media=landing?'not all':'all'
 if(landing){
  document.body.classList.remove('task','focusMode')
  labOriginal()
  const play=el('nav').querySelector('a[href="#map"]')
  if(play)play.href='#hoje'
  const learn=el('nav').querySelector('a[href="#study"]')
  if(learn)learn.href='#areas'
  return
 }
 const pages={areas:atlasAreas,hoje:atlasToday,mundo:atlasWorld,missao:atlasMission,lua:()=>atlasFree(true),livre:()=>atlasFree(false),minuto:atlasMinute,acervo:atlasShelf,perfil:atlasProfile,audio:atlasCapture}
 document.body.classList.toggle('focusMode',!!atlasState().focus)
 document.body.classList.toggle('task',h==='missao')
 if(Object.hasOwn(pages,h)){
  stop();voice?.abort();if(url)URL.revokeObjectURL(url);blob=null;window.speechSynthesis?.cancel()
  el('hero').hidden=true;route=h;pages[h]()
 }else if(Object.hasOwn(Object.prototype,h))location.hash='hoje'
 else labRoute()
 const group=[['hoje','home','minuto','study','areas'],['mundo','map','play','missao','lua','livre','treino'],['audio','clip'],['acervo','deck','tutor','diary'],['perfil','settings','desenvolvimento','transferir','piloto','plans']]
 const labels=atlasLabels[state.lang]||atlasLabels.pt
 el('nav').innerHTML=group.map((list,i)=>'<a '+(list.includes(h)?'class="current" aria-current="page" ':'')+'href="#'+list[0]+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+atlasIcons[i]+'"/></svg>'+labels[i]+'</a>').join('')
 if(h==='desenvolvimento')el('view').insertAdjacentHTML('afterbegin','<details><summary>Atualização • Atlas de aprendizagem</summary><p>Mercado, Porto, Ponte, Farol e observação da Lua. Use o Perfil para comparar as três direções visuais. Em desenvolvimento • pareamento físico, sincronização online, traduções completas e testes com leitores de tela.</p>'+a('Começar','hoje')+'</details>')
}
document.querySelector('.brand').href='#home'
onhashchange=atlasRoute
atlasRoute()
