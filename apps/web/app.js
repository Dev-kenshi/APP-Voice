const el=id=>document.getElementById(id),v=id=>el(id).value.trim(),e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(t,f,k='soft')=>'<button type="button" class="'+k+'" onclick="'+f+'">'+t+'</button>',a=(t,h,k='soft')=>'<a class="btn '+k+'" href="#'+h+'">'+t+'</a>',panel=(t,b)=>'<section class="panel"><h3>'+t+'</h3>'+b+'</section>',field=(id,t,z='',type='text')=>'<label>'+t+'<input id="'+id+'" type="'+type+'" value="'+e(z)+'" dir="auto"></label>',area=(id,t,z='')=>'<label>'+t+'<textarea dir="auto" id="'+id+'">'+e(z)+'</textarea></label>',sel=(id,t,options,i=0)=>'<label>'+t+'<select id="'+id+'">'+options.map((x,j)=>'<option '+(i==j?'selected':'')+'>'+e(x)+'</option>').join('')+'</select></label>',today=()=>new Date().toLocaleDateString('sv-SE')
let lastSaved,pendingWrites=0
let key='vozilha-v2',initial=()=>({name:'Explorador',avatar:'🦊',stage:islands.map(()=>0),cards:[],journal:[],items:[],coins:0,xp:0,projects:[],source:'',memory:false,logs:[],days:7,lang:'pt',goals:[]}),state=restoreGuest(),route,toast,mic,rec,voice,url,started,reviewIndex
function restoreGuest(){try{lastSaved=localStorage.getItem(key);return JSON.parse(lastSaved||'null')||initial()}catch{return initial()}}
function note(s){el('status').textContent=s;clearTimeout(toast);toast=setTimeout(()=>el('status').textContent='',5500)}
function theme(){document.body.classList.toggle('light');try{localStorage.theme=document.body.className}catch{}}
try{document.body.className=localStorage.theme||''}catch{}
function show(s){el('view').innerHTML=s;el('view').focus();scrollTo(0,0)}
function log(kind,ok,detail){state.logs.push({kind,ok,detail,date:today()});save()}
function go(){
 if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()
 stop();voice?.abort();if(url)URL.revokeObjectURL(url)
 blob=null;route=location.hash.slice(1)||'home'
 el('nav').innerHTML=[['map','Jogar'],['study','Aprender'],['audio','Gravar'],['deck','Revisar'],['tutor','Tutor'],['diary','Diário'],['settings','Conta']].map(([h,t])=>'<a class="'+(h==route?'current':'')+'" href="#'+h+'">'+t+'</a>').join('')
 el('hero').hidden=route!='home'
 ;({home,map,study,audio,deck,tutor,diary,settings,plans,admin,play:()=>quest(0) }[route]||home)()
}
function home(){
 let l=state.lang,i=['pt','en','es'].indexOf(l),L=(...x)=>x[i]
 el('pitch').innerHTML='<small>✦ '+L('A AVENTURA DO SABER','THE LEARNING QUEST','LA AVENTURA DEL SABER')+'</small><h1>'+L('Aprenda<br><em>qualquer coisa.</em>','Learn<br><em>anything.</em>','Aprende<br><em>lo que quieras.</em>')+'</h1><p>'+L('Explique com sua voz. Resolva problemas sem pistas. Acenda os onze faróis do arquipélago.','Explain out loud. Solve problems without hints. Light eleven island beacons.','Explica en voz alta. Resuelve problemas sin pistas. Enciende once faros.')+'</p><div class="row">'+a(L('▶ Jogar agora','▶ Play in Portuguese','▶ Jugar en portugués'),'play','')+a(L('Criar minha trilha','Create a path','Crear mi ruta'),'study')+'</div>'
 show('<div class="row">'+['Português','English','Español'].map((x,j)=>btn(x,'language('+j+')',i==j?'':'soft')).join('')+'</div><div class="grid">'+[L('Capture','Capture','Captura'),L('Recupere','Recall','Recuerda'),L('Transfira','Transfer','Aplica')].map((t,j)=>panel(t,'<p>'+[L('Grave uma explicação sua ou escreva de memória.','Record or type an explanation.','Graba o escribe una explicación.'),L('Responda antes de consultar sua referência.','Answer before checking your notes.','Responde antes de consultar tus notas.'),L('Aplique a regra em um caso que nunca viu.','Apply the rule in a new case.','Aplica la regla en otro caso.')][j]+'</p>')).join('')+'</div><div class="grid"><div><small>VOZILHA CLIP • DIY</small><h2>'+L('Do bolso ao jogo','Pocket to game','Del bolsillo al juego')+'</h2><p>'+L('Lapela USB e unidade de bolso. Projeto experimental, sem venda. Importe um WAV ou comece pelo celular.','Experimental USB lapel recorder. Import WAV or start on your phone. Not for sale.','Grabadora experimental de solapa USB. Importa WAV o empieza con tu móvil. Sin venta.')+'</p>'+a(L('Testar gravador','Try recorder','Probar grabadora'),'audio')+'</div><img id="art" src="clip.jpg" alt="Clip em vista explodida"></div>'+a(L('Planos e simulador','Plans and simulator','Planes y simulador'),'plans','')+' '+a('FAQ • Privacidade • Contato','settings')+'<br><br>'+[['Blog • Como estudar em cinco minutos','Reserve um minuto para lembrar, dois para resolver um caso, um para conferir e outro para agendar a próxima tentativa.'],['Comparação','Anki permite revisão local. Mochi oferece cartões e notas. O Vozilha combina prática por voz com uma campanha de problemas. Não medimos superioridade.'],['Empresas','Piloto com dados fictícios de vendas. Compare a resolução de um caso antes e após sete dias.'],['Escolas','Oficina para adultos. Use um dispositivo por dupla e troque a autoria dos desafios.'],['Investidores','Protótipo em validação. Próximo marco proposto de cinco vendas e quatro entregas verificáveis.']].map(x=>'<details><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>').join(''))
}
function language(i){state.lang=['pt','en','es'][i];save();home()}
function map(){
 let count=state.stage.filter(x=>x===3).length,n=state.stage.findIndex(x=>x<3)
 show('<small>'+e(state.avatar)+' '+e(state.name)+' • NÍVEL '+(1+Math.floor(state.xp/60))+' • '+state.xp+' XP • '+state.coins+' ◈</small><h2>'+(count==11?'O arquipélago voltou a brilhar!':'Arquipélago dos onze faróis')+'</h2><p>Nilo, a raposa cartógrafa, precisa reconstruir a rota das marés. Cada ilha exige três respostas livres. Um acerto final acende o farol e rende duas conchas. Escolha por onde começar.</p><progress aria-label="Faróis" value="'+count+'" max="11"></progress><div class="map">'+islands.map((x,i)=>'<button style="--n:'+Math.round(2+2*Math.sin(i))+'" class="'+(state.stage[i]==3?'won':'')+'" onclick="quest('+i+')">'+(state.stage[i]==3?'⚑ ':'◇ ')+x[0]+' · '+state.stage[i]+'/3</button>').join('')+'</div><br>'+panel('Sua vila • '+count+' de reputação','<p class="token">'+(e(state.items.join(' '))||'⛺')+'</p><p>Construa por 2 conchas cada. As construções são decorativas.</p>'+['🌳','🏠','⛵','🏛️','🗼','🌉'].map((x,i)=>btn(x,'build('+i+')')).join(' '))+panel('Missões de Nilo','<p>Hoje • '+islands[new Date().getDate()%11][0]+'\nEsta semana • explique um erro a um colega. Peça um novo exemplo e registre a solução no diário.</p>'+a('Criar projeto','study')+' '+a('Editar personagem','settings'))+guild())
}
function build(i){let x=['🌳','🏠','⛵','🏛️','🗼','🌉'][i];if(state.items.includes(x)||state.coins<2)return note('Item já construído ou saldo insuficiente.');state.coins-=2;state.items.push(x);save();map()}
function quest(i){
 const x=islands[i],s=state.stage[i]
 if(s===3)return show(panel('⚑ '+x[1],'<p>'+x[8]+'</p>'+btn('Ver mapa','map()')))
 show('<small>'+x[0]+' • '+(s+1)+'/3</small><h2>'+x[1]+'</h2>'+panel(['Descoberta','Prática','Guardião • sem pistas'][s],'<p>'+x[2+s*2]+'</p><form id="answer">'+field('resp','Sua resposta')+sel('confidence','Confiança',['1','2','3','4','5'],2)+'<button>Conferir</button></form><div id="feedback"></div>')+btn('Voltar ao mapa','map()'))
 started=Date.now()
 el('answer').onsubmit=ev=>{ev.preventDefault();if(!v('resp'))return
 if(state.stage[i]!==s)return;let correct=x[3+s*2],ok=clean(v('resp'))===clean(correct),elapsed=(Date.now()-started)/1000
 let id='ilha-'+i+'-'+s,j=state.cards.findIndex(y=>y.id===id),card=schedule(state.cards[j]||{id,topic:x[0],q:x[2+2*s],a:correct},ok,elapsed,+v('confidence'))
 if(j<0)state.cards.push(card);else state.cards[j]=card
 if(ok){state.stage[i]++;state.xp+=s===2?30:10;if(s==2)state.coins+=2}
 log(x[0],ok,x[2+s*2]);el('answer').hidden=true
 el('feedback').innerHTML='<h3>'+(ok?(s===2?'⚑ Farol aceso!':'Acertou!'):'Tente outra vez')+'</h3><p>'+(ok||s<2?x[8]:'Revise a regra e refaça sem pistas.')+'</p>'+btn(ok&&s==2?'Ver mapa':ok?'Avançar':'Refazer',ok&&s==2?'map()':'quest('+i+')','')+' <a href="#trilha-'+[0,1,5,4,7,2,8,18,6,13,13][i]+'">Estudar aqui</a>'}
}
function study(){show('<h2>Aprenda qualquer coisa</h2><p>Escolha uma meta observável. Exemplo: criar uma tabela dinâmica sem consultar um tutorial.</p>'+panel('Diagnóstico',field('goal','O que quer conseguir fazer?')+sel('level','Ponto de partida',['Começando','Faço com ajuda','Faço sozinho'])+sel('time','Minutos por dia',[5,15,30,60,120,180],1)+field('context','Onde vai usar?')+field('pre','Pré-requisito que precisa dominar')+btn('Gerar trilha','path()',''))+'<div id="path"></div>'+panel('Prova de autonomia',area('explain','Explique de memória')+field('ref','Fonte, página e autor')+area('gap','O que precisou corrigir?')+area('proof','Novo problema, solução e teste')+field('question','Pergunta de revisão')+field('solution','Resposta curta verificada')+btn('Salvar projeto e revisar','project()','')))}
function path(){
 if(!v('goal')||!v('pre'))return note('Defina meta e pré-requisito.')
 let m=+v('time'),level=el('level').selectedIndex,x=islands.find(t=>clean(v('goal')).includes(clean(t[0])))
 let g={goal:v('goal'),pre:v('pre'),level,m,context:v('context')};state.goals.push(g);save()
 el('path').innerHTML=panel('Árvore de habilidades','<p>'+e(g.pre)+' → '+e(g.goal)+' → '+e(g.context||'caso inédito')+'</p><p>'+Math.ceil(m*.2)+' min • '+['Leia um exemplo resolvido','Refaça uma tarefa com uma pista','Diagnostique um erro comum'][level]+'.\n'+Math.floor(m*.6)+' min • execute a meta sem consultar.\n'+(m-Math.ceil(m*.2)-Math.floor(m*.6))+' min • compare, corrija e registre. Amanhã mude os dados. Repita em 7 e 30 dias.</p><p>Prefira fonte primária assinada e datada. Confira a regra em outra publicação e teste um contraexemplo.</p>'+(typeof schoolSuggest==='function'?schoolSuggest(g.goal):a('Praticar com cartões','deck')))
}
function project(){let vals=['goal','explain','ref','gap','proof','question','solution'].map(v);if(vals.some(x=>!x))return note('Complete a meta e a prova de autonomia.')
 state.projects.push({date:today(),vals});addCard(vals[5],vals[6],vals[0]);location.hash='deck'}
function addCard(q,a,topic='Meu caderno',lang='pt-BR'){if(!q||!a)return note('Preencha pergunta e resposta.');if(!state.cards.some(x=>x.q===q&&x.a===a))state.cards.push({q,a,topic,lang});save();note('Cartão salvo.')}
function deck(){let queue=pick(state.cards);show('<h2>Revisões</h2><p>'+queue.length+' pendentes • '+state.cards.length+' cartões</p>'+(queue.length?btn('Iniciar revisão','review()',''):'')+' '+a('Criar cartão','audio')+'<br><br>'+state.cards.map((x,i)=>'<details><summary>'+e(x.q)+'</summary><p>'+e(x.a)+' · '+(x.due?new Date(x.due).toLocaleString():'Hoje')+'</p>'+btn('Ouvir','sayCard('+i+')')+' '+btn('Excluir','removeCard('+i+')')+'</details>').join(''))}
function removeCard(i){state.cards.splice(i,1);save();deck()}
function sayCard(i){let x=state.cards[i];speak(x.a,x.lang||'pt-BR')}
function review(){let x=pick(state.cards)[0];if(!x)return deck();reviewIndex=state.cards.indexOf(x);started=Date.now();show(panel(e(x.topic),'<h2>'+e(x.q)+'</h2>'+field('resp','Sem consultar')+sel('confidence','Confiança',[1,2,3,4,5],2)+btn('Responder','grade()','')))}
function grade(){let x=state.cards[reviewIndex];if(!v('resp'))return;let ok=clean(x.a)==clean(v('resp'));state.cards[reviewIndex]=schedule(x,ok,(Date.now()-started)/1000,+v('confidence'),state.goals.at(-1)?.level||0);log('Revisão',ok,x.q);show(panel(ok?'Acertou':'Revisão em 10 minutos','<p>'+e(x.a)+'</p>'+btn('Próximo','review()','')))}
function speak(text,lang){try{let s=new SpeechSynthesisUtterance(text);s.lang=lang;s.onerror=()=>note('Voz indisponível.');speechSynthesis.speak(s)}catch{note('Síntese indisponível.')}}
function dict(id){stop();if(!confirm('O ditado pode enviar sua voz ao serviço do navegador. Todas as pessoas autorizaram?'))return
 try{voice=new (window.SpeechRecognition||window.webkitSpeechRecognition)();voice.lang=el('src')?.value||'pt-BR';voice.onresult=x=>{if(el(id))el(id).value=x.results[0][0].transcript};voice.onerror=()=>note('Falha no ditado. Use o teclado.');voice.start();note('Ditado ativo')}catch{note('Ditado indisponível neste navegador.')}}
function stop(){if(rec?.state==='recording')rec.stop();mic?.getTracks().forEach(t=>t.stop());if(el('record')){el('record').textContent='● Gravar';el('record').disabled=false}}
async function record(){let r=el('record')
 if(!el('consent').checked)return note('Confirme a autorização primeiro.')
 r.disabled=true
 try{mic=await navigator.mediaDevices.getUserMedia({audio:true});if(!r.isConnected)return stop()
 let parts=[],m=rec=new MediaRecorder(mic);m.ondataavailable=x=>parts.push(x.data);m.onstop=()=>{if(r.isConnected)playBlob(new Blob(parts,{type:m.mimeType}))};m.start();r.textContent='🔴 Gravando';setTimeout(()=>{if(rec===m)stop()},120000)}catch{stop();note('Confira HTTPS, navegador e permissão do microfone.')}}
let blob
function playBlob(b){if(!b)return;blob=b;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);el('player').innerHTML='<audio controls src="'+url+'"></audio><br><a href="'+url+'" download="vozilha.'+(b.type.includes('wav')?'wav':b.type.includes('mp4')?'mp4':'webm')+'">Baixar áudio</a> '+btn('Transcrever no servidor local','transcribe()');log('Áudio',true,b.size+' bytes • áudio temporário')}
async function transcribe(){if(!el('consent').checked||!confirm('Transferir o áudio selecionado ao seu servidor Vozilha com Whisper instalado?'))return
 try{note('Transcrevendo…');let r=await fetch('/api/asr',{method:'POST',body:blob,headers:{'X-Voz':'1'}});if(!r.ok)throw Error();el('q').value=(await r.json()).text;note('Revise o texto.')}catch{note('Entre na conta e ative o modelo local conforme o manual.')}}
const phrase='Preciso terminar esse relatório antes da reunião de amanhã.',translation="I need to finish this report before tomorrow’s meeting."
function audio(){show('<h2>Estúdio de voz</h2>'+panel('Gravação • até 2 minutos','<p>Áudio temporário. Baixe antes de sair. O diário guarda apenas data e tamanho.</p><label><input id="consent" type="checkbox"> Tenho autorização de todos e removi dados confidenciais.</label><br><br><button id="record" onclick="record()">● Gravar</button> '+btn('Parar','stop()')+'<label>WAV do Clip ou outro áudio<input type="file" accept="audio/*,.wav" onchange="playBlob(this.files[0])"></label><div id="player"></div><label>Importar cartões JSON do Clip<input type="file" accept=".json" onchange="importCards(this.files[0])"></label>')+panel('Cartão de estudo',field('src','Código do idioma de entrada','pt-BR')+area('q','Transcrição ou pergunta',phrase)+btn('Ditar','dict(&quot;q&quot;)')+' '+btn('Traduzir','translateText()')+field('lang','Código do idioma de saída','en-US')+area('ans','Resposta ou tradução')+btn('Ouvir','speak(v(&quot;ans&quot;),v(&quot;lang&quot;))')+' '+btn('Salvar cartão','addCard(v(&quot;q&quot;),v(&quot;ans&quot;),&quot;Estúdio&quot;,v(&quot;lang&quot;))',''))+panel('Exemplo • reunião','<p>'+translation+'\n/ aɪ niːd tə ˈfɪnɪʃ ðɪs ɹɪˈpɔɹt bɪˈfɔɹ təˈmɑɹoʊz ˈmiːtɪŋ /\nAproximação didática • Ai níid tu fínish dhis ripórt bifór tumóurous míitin.\nNeed to indica necessidade. Before indica anterioridade. Alternativa • I have to wrap up this report before tomorrow’s meeting.</p>'+btn('Ouvir e repetir','speak(translation,&quot;en-US&quot;)')))}
async function translateText(){let q=v('q'),from=v('src').split('-')[0],to=v('lang').split('-')[0]
 if(q==phrase&&from=='pt'&&to=='en'){el('ans').value=translation;return}
 try{let t=await Translator.create({sourceLanguage:from,targetLanguage:to});el('ans').value=await t.translate(q)}catch{note('Par indisponível. Informe a resposta manualmente ou use o modelo local.')}}
async function importCards(f){try{let arr=JSON.parse(await f.text());if(!Array.isArray(arr)||arr.length>2000||!arr.every(x=>typeof x.q=='string'&&typeof x.a=='string'&&x.a&&x.q))throw Error()
 let n=state.cards.length;for(let x of arr)if(!state.cards.some(y=>y.q==x.q&&y.a==x.a))state.cards.push({q:x.q,a:x.a,topic:String(x.topic||'Clip'),lang:String(x.lang||'pt')});save();note(state.cards.length-n+' novos cartões.')}catch{note('Arquivo inválido ou sem espaço.')}}
function tutor(){show('<h2>Nilo • tutor de estudo</h2>'+panel('Biblioteca e contexto','<p>Modo padrão por regras. A busca recupera trechos literais. Textos importados ficam nesta sessão salvo se você ativar a memória.</p><label>Documento TXT ou Markdown<input type="file" accept=".txt,.md" onchange="readFile(this.files[0])"></label>'+area('source','Texto de referência',state.source)+sel('mode','Modo',['Professor','Mentor','Examinador','Conversação','Entrevistador','Pesquisador','Socrático','Feynman','Avaliador','Autonomia'])+area('ask','Pergunta ou tentativa')+btn('Ditar','dict(&quot;ask&quot;)')+' '+btn('Consultar trecho','respond(false)','')+' '+btn('Usar Ollama local','respond(true)')+'<p id="reply" role="status"></p>'+btn('Ouvir','speak(el(&quot;reply&quot;).textContent,&quot;pt-BR&quot;)')+' '+btn('Gerar lacuna','cloze()'))+panel('Últimas consultas',state.journal.map(x=>'<p>'+e(x)+'</p>').join('')||'Sem histórico.'))}
async function readFile(f){if(f&&f.size<200000)el('source').value=await f.text();else note('Use arquivo de até 200 KB.')}
function cloze(){let t=v('source').split(/[.\n]/).find(s=>s.trim().length>10);let word=t?.match(/[\p{L}]{5,}/gu)?.sort((a,b)=>b.length-a.length)[0];if(!word)return note('Insira um trecho mais longo.');addCard(t.replaceAll(word,'____'),word,'Biblioteca')}
async function respond(model){let q=v('ask'),s=v('source'),mode=el('mode').selectedIndex;if(!q)return note('Escreva uma pergunta.');let r=localTutor(s,q,mode)
 if(model){if(!confirm('Enviar somente pergunta e trecho ao servidor local?'))return;try{r=(await api('tutor',{question:q,context:r,mode:v('mode')})).answer+'\n\n'+r}catch{return note('Verifique conta, Ollama e modelo local.')}}
 el('reply').textContent=r;if(state.memory){state.source=s;state.journal=[q+'\n'+r,...state.journal].slice(0,10);save()}}
function diary(){let fail=state.logs.filter(x=>!x.ok)
 show('<h2>Diário de bordo</h2><div class="grid">'+[today(),today().slice(0,7)].map(d=>{let r=state.logs.filter(x=>x.date.startsWith(d)&&x.kind!='Áudio');return panel(d,r.filter(x=>x.ok).length+' acertos / '+r.length+' tentativas')}).join('')+'</div>'+panel('Calendário',state.cards.filter(x=>x.due).sort((a,b)=>a.due-b.due).map(x=>'<p>'+new Date(x.due).toLocaleDateString()+' • '+e(x.q)+'</p>').join('')||'Jogue para agendar revisões.')+panel('Lacunas',fail.slice(-8).map(x=>'<p>'+e(x.detail)+'</p>').join('')||'Sem erros registrados.')+panel('Projetos',state.projects.map(x=>'<p>'+e(x.vals.join('\n'))+'</p>').join('')||'Registre sua primeira entrega.')+panel('Histórico de clipes',state.logs.filter(x=>x.kind=='Áudio').map(x=>'<p>'+x.date+' • '+e(x.detail)+'</p>').join('')||'Sem registros.'))}
async function api(path,data){let res=await fetch('/api/'+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json','X-Voz':'1'},body:data?JSON.stringify(data):undefined});if(!res.ok)throw Error('Falha '+res.status);return res.json()}
function settings(){show('<h2>Conta e privacidade</h2>'+panel('Perfil deste navegador',field('name','Nome',state.name)+sel('avatar','Personagem',['🦊','🐢','🦉','🐬'],['🦊','🐢','🦉','🐬'].indexOf(state.avatar))+'<label><input type="checkbox" id="mem" '+(state.memory?'checked':'')+'> Memorizar dez consultas e a última fonte no perfil</label>'+sel('days','Histórico em dias',[1,7,30,90],[1,7,30,90].indexOf(state.days))+btn('Salvar','profile()','')+' '+btn('Exportar JSON','backup()')+' '+(vault?'':btn('Apagar locais','wipe()')))+panel('Cofre opcional • servidor local','<p>Visitante sem criptografia. Exporte antes de entrar e proteja o código de recuperação. Só adultos.</p>'+field('user','Usuário (3 a 48 letras ou números)')+field('pass','Senha de 12 ou mais caracteres','','password')+field('code','Código para recuperar a conta')+(vault?'<label><input type="checkbox" id="autoVault" onchange="vault.auto=this.checked;vaultPush()" '+(vault.auto?'checked':'')+'> Sincronizar perfil, fontes e histórico nesta sessão. Atualiza em Hoje a cada 15 s.</label>':'')+'<label><input type="checkbox" id="adult"> Confirmo que tenho 18 anos ou mais.</label><div class="row">'+['Cadastrar','Entrar','Redefinir senha','Enviar perfil ao cofre','Sair','Excluir conta'].map((x,i)=>btn(x,'account('+i+')')).join('')+'</div><p id="accountResult"></p>')+panel('Central de ajuda','<p>Revise cartões vencidos ou importe WAV em Gravar.</p>'+area('msg','Mensagem sem dados pessoais')+btn('Registrar no servidor local','sendLocal(&quot;support&quot;)')+' '+a('Administração','admin')+' '+a('Planos','plans'))+panel('Termos e privacidade','<p>Versão experimental para uso pessoal de adultos. Sem cobranças ou venda de dados. Não registre terceiros sem autorização. Áudio sai da memória ao fechar, exceto arquivos baixados. O ditado pode usar serviço externo. A exclusão local não apaga cópias exportadas, cadastros ou solicitações no servidor. Para remover uma solicitação anote seu protocolo.</p>'+field('ticket','Protocolo')+btn('Remover solicitação','revoke()')))}
function profile(){state.name=v('name');state.avatar=v('avatar');state.days=+v('days');state.memory=el('mem').checked;if(!state.memory){state.journal=[];state.source=''}save();prune();note('Perfil atualizado.')}
function prune(persist=true){state.logs=state.logs.filter(x=>Date.parse(x.date+'T00:00:00')>=new Date().setHours(0,0,0,0)-(state.days-1)*day);if(persist)save()}
function backup(){let t=document.createElement('a');t.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));t.download='vozilha.json';t.click();setTimeout(()=>URL.revokeObjectURL(t.href),2000)}
function wipe(){if(confirm('Apagar todo o perfil desta aba?')){state=initial();save();settings()}}
let vault=false
function storageConflict(){
 const banner=el('syncWarning')
 if(banner){
  banner.hidden=false
  banner.innerHTML='Progresso alterado em outra aba. Salvamento pausado. '+a('Proteger esta cópia','transferir')+btn('Carregar versão salva','location.reload()')
 }
}
function save(){if(vault){vaultPush();return false}return persistProfile(state)}
let writeTail=Promise.resolve()
function lockedWrite(commit){
 const locks=navigator.locks
 if(typeof MessageChannel==='undefined'||!locks.query)return locks.request(key,commit)
 // Serialize this tab locally. Never queue another tab's stale snapshot behind a writer.
 const task=writeTail.then(()=>locks.request(key,{ifAvailable:true},lock=>{
  if(!lock){storageConflict();return false}
  const saved=commit()
  if(!saved)return false
  // Keep the lock across a task boundary while storage notifications propagate.
  return new Promise(resolve=>{
   const {port1,port2}=new MessageChannel()
   port1.onmessage=()=>{port1.close();port2.close();resolve(true)}
   port2.postMessage(0)
  })
 }))
 writeTail=task.catch(()=>false)
 return task
}
function persistProfile(profile){
 if(vault)return false
 const owner=state
 const failed=()=>{note('Não foi possível salvar. Proteja sua cópia antes de sair.');return false}
 try{
  const next=JSON.stringify(profile)
  function commit(){
   if(vault||state!==owner)return false
   const current=localStorage.getItem(key)
   if(current!==lastSaved){storageConflict();return false}
   if(current!==next)localStorage.setItem(key,next)
   lastSaved=next
   return true
  }
  if(!globalThis.isSecureContext||!globalThis.navigator?.locks?.request)return commit()
  pendingWrites++
  try{
   return lockedWrite(commit).catch(failed).finally(()=>pendingWrites--)
  }catch{pendingWrites--;return failed()}
 }catch{return failed()}
}
const rescueKey=key+'-pending'
globalThis.addEventListener?.('pagehide',()=>{
 if(!vault&&pendingWrites)try{sessionStorage.setItem(rescueKey,JSON.stringify([lastSaved,state]))}catch{}
})
function rescueGuest(){
 try{
  const raw=sessionStorage.getItem(rescueKey)
  if(!raw)return
  sessionStorage.removeItem(rescueKey)
  const [base,copy]=JSON.parse(raw)
  if(!copy||!Array.isArray(copy.cards)||JSON.stringify(copy)===lastSaved)return
  state=copy
  lastSaved=base
  save()
 }catch{note('Confira o progresso antes de continuar.')}
}
rescueGuest()
globalThis.addEventListener?.('beforeunload',ev=>{
 if(vaultDirty()){ev.preventDefault();ev.returnValue=true}
})
globalThis.addEventListener?.('storage',ev=>{
 if(vault||(ev.key!==key&&ev.key!==null)||localStorage.getItem(key)===lastSaved)return
 if(!pendingWrites&&['#hoje','#areas','#perfil','#home'].includes(location.hash)&&!document.querySelector('input:focus,textarea:focus')&&JSON.stringify(state)===lastSaved){
  state=restoreGuest();atlasRoute()
 }else storageConflict()
})
function hydrateVault(profile){
 state={...initial(),...profile}
 if(typeof schoolRecord==='function')schoolRecord(schoolData().current)
 else if(typeof atlasState==='function')atlasState()
 prune(false)
 return JSON.stringify(state)
}
function vaultDirty(){return vault&&vault.last!==JSON.stringify(state)}
function vaultPush(){
 if(!vault?.auto)return
 clearTimeout(vault.timer)
 vault.timer=setTimeout(()=>vaultSync(false),600)
}
async function vaultSync(manual){
 const v=vault
 if(!v||v.busy||!manual&&!v.auto)return
 const snap=JSON.stringify(state),push=manual||snap!==v.last
 const idle=()=>location.hash==='#hoje'&&!document.hidden&&!document.querySelector('input:focus,textarea:focus,select:focus')
 if(!push&&!idle())return
 v.busy=true
 try{
  const r=await api(push?'save':'sync',{version:v.version,client:v.client,profile:push?state:undefined})
  if(v!==vault)return
  if(!push&&r.profile){
   if(!v.auto||!idle()||vaultDirty())return
   v.last=hydrateVault(r.profile)
   atlasRoute();note('Cofre atualizado.')
  }
  if(push){v.last=snap;if(manual)note('Perfil salvo no cofre.')}
  v.version=r.version
 }catch(err){
  if(v!==vault)return
  const b=el('syncWarning')
  b.hidden=false
  if(err.message==='Falha 409'){
   v.auto=false
   if(el('autoVault'))el('autoVault').checked=false
   b.innerHTML='Cofre alterado. Exporte antes de sair e entre novamente. '+btn('Exportar JSON sem senha','backup()')
  }else b.innerHTML='Cofre indisponível. Mantenha esta aba aberta. '+btn('Tentar salvar','vaultSync(true)')
  return
 }finally{v.busy=false}
 el('syncWarning').hidden=true
 if(vaultDirty())vaultPush()
}
async function account(i){try{
 if(vault?.busy)return note('Sincronizando…')
 if(i===3)return vault?vaultSync(true):note('Entre primeiro.')
 if(vault&&i<3)return note('Saia antes de trocar de conta.')
 if(i>=4&&!vault)return note('Entre primeiro.')
 if(i>=4&&vaultDirty()&&!confirm('Descartar alterações não enviadas?'))return
 if(i===0&&!el('adult').checked)return note('Piloto para maiores de idade.')
 if(i===5&&!confirm('Apagar sua conta e o cofre no servidor?'))return
 let r=await api(['register','login','recover','save','logout','delete'][i],i>=4?{client:vault.client}:{user:v('user'),password:v('pass'),code:v('code'),adult:el('adult').checked})
 if(i===1){
  vault={client:r.client,version:r.version,last:hydrateVault(r.profile)}
  vault.poll=setInterval(()=>vaultSync(false),15000)
  settings()
 }
 if(i>=4){clearInterval(vault.poll);clearTimeout(vault.timer);el('syncWarning').hidden=true;vault=false;state=restoreGuest();settings()}
 el('accountResult').textContent=r.code?'Guarde o código e entre • '+r.code:i===1?'Salve ou ative a sincronização.':'Operação concluída.'
 el('pass').value=''
 }catch{note('Confira servidor, usuário e senha.')}}
async function sendLocal(kind){if(!v('msg'))return note('Preencha o campo.');try{let r=await api('contact',{kind,text:v('msg')});el('msg').value='';prompt('Copie o protocolo de exclusão.',r.id)}catch{note('Requer o servidor local.')}}
async function revoke(){try{await api('revoke',{id:v('ticket')});note('Solicitação processada.')}catch{note('Confira o servidor.')}}
function plans(){show('<h2>Planos em teste</h2><p>Preços em reais por mês. Simulação sem cobrança, sem cartão e sem ativação de benefícios pagos.</p>'+panel('Experimente gratuitamente','<p>Trilhas, jogos e revisões locais estão disponíveis agora. '+a('Experimentar aula','trilha-0')+'</p>')+panel('O que mudaria nos planos propostos','<p>Essencial · mais revisões guiadas. Profissional · análise de projetos. Avançado · devolutivas individuais. Família · perfis separados.</p><p>Em estudo. Não há assinatura ativa, renovação ou cobrança para cancelar. Os dados ficam neste navegador.</p>')+panel('Comparar custo',sel('plan','Plano',['Local • 0','Essencial • 9,90','Profissional • 19,90','Avançado • 39,90','Família • 59,90'])+field('cost','Seu gasto mensal atual',0,'number')+btn('Calcular diferença','calc()')+' '+btn('Checkout de teste','checkout()','')+'<p id="order"></p>')+panel('Lista de interesse local','<p>Apenas para adultos. O contato fica no servidor deste piloto por até 30 dias. Não envia e-mail.</p>'+field('msg','E-mail para contato','','email')+btn('Registrar interesse','sendLocal(&quot;wait&quot;)')))}
function amount(){return [0,9.9,19.9,39.9,59.9][el('plan').selectedIndex]}
function calc(){const delta=(Number(v('cost'))-amount())*12;el('order').textContent=delta===0?'Mesmo custo anual.':Math.abs(delta).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+(delta>0?' de economia por ano.':' a mais por ano.')}
async function checkout(){try{let r=await api('checkout',{plan:el('plan').selectedIndex});el('order').textContent='Simulação aprovada • R$ '+r.price+' • '+r.id+' • cobrança zero.'}catch{note('Inicie o servidor local para simular.')}}
async function admin(){try{let r=await api('admin');show(panel('Operação local',e(r.users)+' contas e '+e(r.orders)+' testes de pedido.<p>'+e(r.requests.join('\n'))+'</p>'))}catch{show(panel('Administração','Entre com o usuário definido pelo operador no servidor local.'))}}
onhashchange=go
prune();go()
if(location.protocol!='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>note('Modo offline indisponível.'))
function guild(){
 const won=state.stage.map((s,i)=>s===3?islands[i][0]:'').filter(Boolean)
 return panel('Guilda local • dupla no mesmo aparelho','<p>Uma pessoa escreve o desafio e a resposta. A outra responde sem ver a solução. As rodadas em dupla não alteram a campanha.</p>'+field('partner','Apelido da dupla')+field('coopQ','Pergunta')+field('coopA','Resposta exata','','password')+btn('Passar a vez','coop()')+'<p>Rodadas vencidas pela dupla • '+(Number(state.duo)||0)+'</p><p>Especializações conquistadas • '+e(won.join(', ')||'Nenhuma')+'</p>')
}
function coop(){
 const [who,q,ans]=['partner','coopQ','coopA'].map(v)
 if(!who||!q||!ans)return note('Complete os três campos.')
 show(panel(e(who),'<p>'+e(q)+'</p>'+field('attempt','Sua resposta')+'<button id="checkDuo">Conferir</button>'))
 el('checkDuo').onclick=()=>{let ok=clean(v('attempt'))===clean(ans);if(ok)state.duo=(Number(state.duo)||0)+1;log('Dupla',ok,q);show(panel(ok?'Acertaram!':'Comparem as respostas',e(ans)+'<br>'+btn('Mapa','map()')))}
}
