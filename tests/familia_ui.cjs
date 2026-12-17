/* Sincronização, limite de tempo e modo Kids no Chrome com Supabase simulado.
   Requer uvicorn contas_app:app --app-dir tests na porta 8379. */
const {chromium}=require('./com_idade.cjs'),assert=require('node:assert/strict')
const BASE='http://localhost:8379/',SENHA='Barco-verde-42',ano=new Date().getFullYear()
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome'}),errors=[]
 const aparelho=async()=>{const c=await b.newContext({viewport:{width:360,height:740}}),p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(e.message));p.resposta=true;p.on('dialog',d=>d.accept(d.type()==='prompt'?'4821':undefined));return p}
 const entrar=async(p,email)=>{await p.goto(BASE+'entrar');await p.fill('#lEmail',email);await p.fill('#lSenha',SENHA);await p.click('#fEntrar button');await p.getByRole('button',{name:'Sair',exact:true}).waitFor()}
 const criar=async(email,anos)=>{
  const p=await aparelho();await p.goto(BASE+'entrar');await p.getByText('Criar conta').first().click()
  await p.fill('#cEmail',email);await p.fill('#cSenha',SENHA);await p.fill('#cNasc',(ano-anos)+'-01-01');await p.check('#cAceite');await p.click('#fCriar button')
  await p.waitForFunction(()=>/Enviamos um link/.test(document.querySelector('#fCriarMsg').textContent))
  await p.goto(BASE+'api/v1/account/confirm?type=email&token_hash='+await (await fetch(BASE+'_link?email='+encodeURIComponent(email))).text());await p.getByRole('button',{name:'Sair',exact:true}).waitFor();return p
 }
 const cabe=async(p,onde)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'estouro em '+onde)

 // Progresso: A envia, B recebe, os dois mudam e a pessoa escolhe.
 const A=await criar('sync@exemplo.test',30),xp=p=>p.evaluate(()=>state.xp),sinc=p=>p.evaluate(()=>nuvemSync())
 await A.evaluate(()=>{state.xp=50;log('Teste',true,'sincronização')})
 await A.getByRole('button',{name:'Ligar sincronização'}).click();await A.getByText('Ligada neste aparelho').waitFor()
 const B=await aparelho();await entrar(B,'sync@exemplo.test');await B.getByRole('button',{name:'Ligar sincronização'}).click()
 await B.waitForFunction(()=>state.xp===50);await B.reload();await B.waitForFunction(()=>state.xp===50)
 await B.waitForFunction(()=>contaAberta);await B.evaluate(()=>{state.xp=70;save()});await B.waitForTimeout(300);await sinc(B);await sinc(A);await A.waitForFunction(()=>state.xp===70)
 await A.evaluate(()=>{state.xp=80;save()});await B.evaluate(()=>{state.xp=90;save()});await A.waitForTimeout(300)
 await sinc(A);await sinc(B);assert.equal(await xp(B),90) // nada é trocado sem escolha
 await B.getByText('Os dois aparelhos mudaram').waitFor();await cabe(B,'conflito');await B.getByRole('button',{name:'Usar o da conta'}).click();await B.waitForFunction(()=>state.xp===80)
 await B.getByRole('button',{name:'Recuperar progresso anterior'}).click();await B.waitForFunction(()=>state.xp===90)
 // Outra conta no mesmo aparelho não recebe nem envia o progresso.
 await (await criar('outra@exemplo.test',30)).context().close()
 await B.getByRole('button',{name:'Sair',exact:true}).click();await B.locator('#fEntrar').waitFor();await entrar(B,'outra@exemplo.test');await sinc(B)
 assert.equal(await B.evaluate(async()=>(await contaApi('progress')).versao),0)

 // Kids: criar perfil, entrar, fazer o teste, jogar todas as ilhas, descansar e sair.
 const pai=A;await pai.goto(BASE+'entrar');await pai.reload()
 await pai.getByText('Perfis Kids, 4 a 13').click()
 for(const [nome,anos] of [['Lia',5],['Leo',10]]){await pai.fill('#kNome',nome);await pai.fill('#kNasc',(ano-anos)+'-01-01');await pai.fill('#kPin','4821');await pai.check('#kAceite');await pai.click('#fKids button');await pai.waitForFunction(()=>document.querySelector('#kNome')?.value==='');await pai.getByText('Perfis Kids, 4 a 13').click()}
 for(const nome of ['Lia','Leo']){
  if(nome==='Leo'){await pai.getByText('Perfis Kids, 4 a 13').click()}
  await pai.locator('p',{hasText:nome}).getByRole('button',{name:'Abrir Kids'}).click()
  for(let n=0;n<4;n++){await pai.waitForFunction(n=>document.querySelector('.kids progress')?.value===n+1,n);await cabe(pai,'teste Kids');await pai.locator('.ilhas button').nth(2).click()}
  await pai.getByText('Time Monta-barcos').first().waitFor();await pai.getByRole('button',{name:'Ver as ilhas'}).click()
  for(let i=0;i<6;i++){
   await pai.waitForFunction(()=>document.querySelectorAll('.ilhas button').length===6);await cabe(pai,'ilhas');await pai.locator('.ilhas button').nth(i).click()
   for(let n=0;n<5;n++){
    if(await pai.getByRole('button',{name:'Já guardei!'}).count()){await cabe(pai,'memória');await pai.getByRole('button',{name:'Já guardei!'}).click()}
    const q=i===2?4:3;assert.equal(await pai.locator('#kidsCorpo button').count(),q);assert.equal(await pai.evaluate(()=>new Set(kidsJogo.itens[kidsJogo.n][2]).size),q,'alternativa repetida')
    await cabe(pai,'pergunta da ilha '+i)
    await pai.evaluate(()=>document.querySelector('#kidsCorpo button[onclick="kidsResponder(0)"]').click());await pai.locator('#kidsRetorno button').click()
   }
   await pai.getByText('Você ganhou 3 estrelas').waitFor();await pai.getByRole('button',{name:'Outra ilha'}).click()
  }
  await pai.getByText('⭐ 18 na semana').waitFor()
  for(const r of ['#areas','#nilo','#entrar','#comecar']){await pai.goto(BASE+r);await pai.reload();await pai.getByText('Qual ilha vamos visitar').waitFor();assert.equal(await pai.locator('#nav').isVisible(),false)}
  for(const r of ['ilhas.html','arena.html']){await pai.goto(BASE+r);await pai.getByText('Qual ilha vamos visitar').waitFor()}
  if(nome==='Leo'){await fetch(BASE+'_esgotar');await pai.evaluate(()=>tempoBater());await pai.getByText('Hora de descansar').waitFor();await pai.reload();await pai.getByText('Hora de descansar').waitFor()}
  await pai.getByText('Para o responsável').click();await pai.fill('#sEmail','sync@exemplo.test');await pai.fill('#sSenha','errada');await pai.click('#fSair button');await pai.getByText('E-mail ou senha incorretos').waitFor()
  await pai.fill('#sSenha',SENHA);await pai.click('#fSair button');await pai.getByRole('button',{name:'Sair',exact:true}).waitFor()
 }
 assert.equal(await xp(pai),90) // valor recuperado em B e sincronizado. O Kids não mexe nele
 await pai.getByText('Tempo de uso e limites').click();await pai.locator('#lim0').waitFor();await cabe(pai,'relatório');await pai.selectOption('#lim0','5');await pai.getByText('Limite salvo').waitFor()

 // Adolescente: aprovação, limite e bloqueio.
 const teen=await criar('teen@exemplo.test',15);await teen.evaluate(()=>localStorage.setItem('vozilha-idade',JSON.stringify({faixa:'teen',ate:'2999-01-01',legado:true})))
 const codigo=await teen.evaluate(async()=>(await contaApi('guardian-request',{})).codigo)
 await pai.evaluate(async c=>{await contaApi('guardian-approve',{codigo:c,declaro:true,liberar:['ia_externa']});const m=(await contaApi('me')).vinculos[0].minor;await contaApi('minutes',{tipo:'teen',id:m,minutos:30})},codigo)
 await teen.goto(BASE+'#hoje');await teen.reload();await teen.waitForFunction(()=>recursosConta?.includes('ia_externa'));assert.equal(await teen.evaluate(()=>podeUsar('ia_externa')),true)
 await teen.evaluate(()=>tempoBater());await fetch(BASE+'_esgotar');await teen.evaluate(()=>tempoBater());await teen.getByText('Por hoje é isso').waitFor();await teen.goto(BASE+'#areas');await teen.getByText('Por hoje é isso').waitFor()

 // Exclusão da conta.
 await pai.goto(BASE+'#entrar');await pai.reload();await pai.getByText('Excluir conta').click();await pai.fill('#xEmail','sync@exemplo.test');await pai.click('#fExcluir button');await pai.locator('#fEntrar').waitFor()
 await b.close();assert.deepEqual(errors,[])
 console.log('OK • sincronização, conflito e recuperação, 12 ilhas Kids, descanso, saída pelo responsável, limite do adolescente e exclusão em 360 px')
})().catch(e=>{console.error(e);process.exit(1)})
