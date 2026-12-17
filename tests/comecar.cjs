/* Porta de idade e onboarding completo no Chrome, em perfis novos.
   BASE=http://127.0.0.1:8081/ node tests/comecar.cjs */
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const BASE=process.env.BASE||'http://127.0.0.1:8081/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome'}),errors=[]
 const visitante=async(width=360)=>{
  const c=await b.newContext({viewport:{width,height:740},reducedMotion:'reduce',locale:'pt-BR'}),p=await c.newPage()
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));return p
 }
 const nascer=async(p,born)=>{
  const [y,m,d]=born.split('-')
  await p.selectOption('#nDia',d);await p.selectOption('#nMes',m);await p.selectOption('#nAno',y)
  await p.click('#idadeForm button');await p.click('#idadeSim')
 }
 const hoje=new Date(),data=(anos,dias=0)=>{const d=new Date(hoje.getFullYear()-anos,hoje.getMonth(),hoje.getDate()+dias);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 const faixa=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('vozilha-idade'))?.faixa)

 // Faixas nos limites exatos, e telas fechadas para menores de 14.
 for(const [anos,dias,esperada] of [[2,0,'bebe'],[13,0,'kids'],[14,1,'kids'],[14,0,'teen'],[17,0,'teen'],[18,1,'teen'],[18,0,'adulto']]){
  const p=await visitante();await p.goto(BASE+'#areas');await p.waitForSelector('#idadeForm')
  assert.equal(await p.locator('#nAno').inputValue(),'') // sem idade sugerida
  await nascer(p,data(anos,dias));assert.equal(await faixa(p),esperada,anos+' anos')
  assert.ok(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes(data(anos,dias)),'data completa guardada')
  const fechada=esperada==='bebe'?/um guia para a família/:/está a caminho/
  if(['bebe','kids'].includes(esperada)){
   for(const r of ['#hoje','#areas','#nilo','#comecar','#jogos']){await p.goto(BASE+r);await p.reload();assert.match(await p.innerText('main'),fechada)}
   assert.equal(await p.locator('#nav').isVisible(),false)
   for(const r of ['arena.html','ilhas.html']){await p.goto(BASE+r);await p.waitForFunction(()=>/está a caminho|guia para a família/.test(document.querySelector('#view')?.innerText))}
  }else assert.match(await p.innerText('main'),/O que você quer aprender/)
  if(esperada==='teen'){
   await p.evaluate(()=>niloConnect());assert.match(await p.innerText('#status'),/responsável/)
   assert.equal(await p.evaluate(()=>podeUsar('chat_global')),false)
  }
  await p.context().close()
 }

 // Fluxo completo em 320 e 1280 px, com recarga em toda etapa na primeira rodada.
 const correr=async(width,escolha,acerta,recarregar)=>{
  const p=await visitante(width);await p.goto(BASE+'#hoje');await nascer(p,data(20));await p.waitForFunction(()=>location.hash==='#comecar')
  let telas=0
  while(await p.evaluate(()=>location.hash==='#comecar')){
   assert.ok(++telas<90,'fluxo não termina')
   if(recarregar){await p.reload();await p.waitForSelector('.wiz progress')}
   const larg=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.ok(larg<=1,'estouro em '+await p.innerText('.wiz h2'))
   const etapa=await p.evaluate(()=>passos()[jornada().pos])
   if(/^(cena|arquetipo|desafio)/.test(etapa))assert.equal(await p.getByRole('button',{name:'Pular',exact:true}).count(),0,etapa)
   if(etapa==='areas'&&!(await p.evaluate(()=>jornada().areas.length)))await p.getByRole('button',{name:'Matemática do dia a dia'}).click()
   if(etapa.startsWith('cena'))await p.locator('.opts button').nth(escolha(+etapa.split('-')[1])).click()
   else if(etapa.startsWith('desafio')){
    if(await p.locator('.digits').count())await p.getByRole('button',{name:'Esconder e responder'}).click()
    const k=await p.evaluate(ok=>jornada().item.ops.findIndex(x=>x[1]===ok),acerta(+etapa.split('-')[1]))
    await p.locator('.opts button').nth(k).click();await p.locator('#retorno button').click()
   }else if(/^(tempo|horario|nivel)/.test(etapa))await p.locator('.opts button').nth(1).click()
   else if(etapa==='missao'){await p.getByRole('button',{name:'Comparar resposta'}).click();await p.getByRole('button',{name:'Acertei'}).click();await p.waitForFunction(()=>location.hash==='#mapa')}
   else await p.locator('.wiz>button').last().click()
  }
  await p.waitForSelector('.archCard')
  const r=await p.evaluate(()=>({tipo:arquetipoDe(jornada().cenas).tipo,notas:notasDe(jornada().diag),niveis:jornada().diag.map(x=>x.nivel),xp:state.xp,texto:document.querySelector('main').innerText}))
  assert.match(r.texto,/Projeção baseada no seu ritmo, não é garantia/);assert.match(r.texto,/não mede inteligência/);assert.doesNotMatch(r.texto,/\bQI\b|garantid/i)
  assert.equal(r.xp,5)
  return [p,r,telas]
 }
 const ciclo=n=>n%3
 const [p1,r1,telas]=await correr(320,ciclo,()=>true,true),[p2,r2]=await correr(1280,ciclo,()=>false,false)
 assert.equal(r1.tipo,r2.tipo) // mesmas escolhas, mesmo arquétipo
 assert.deepEqual(r1.niveis,[2,2,2,2,3,3,3,3]);assert.deepEqual(r2.niveis,[2,2,2,2,1,1,1,1])
 assert.deepEqual(r1.notas,[85,85,85,85]);assert.deepEqual(r2.notas,[15,15,15,15])
 // Os quatro resultados são alcançáveis, com a mesma quantidade de opções no teste.
 const tipos=await p2.evaluate(()=>[0,1,2,3].map(t=>arquetipoDe(cenas.map(c=>Math.max(0,c[2].findIndex(x=>x[0]===t)))).tipo));assert.deepEqual(tipos,[0,1,2,3])
 assert.deepEqual(await p2.evaluate(()=>[0,1,2,3].map(t=>cenas.flatMap(c=>c[2]).filter(x=>x[0]===t).length)),[9,9,9,9])
 assert.deepEqual(await p2.$$eval('.archCard :is(p,small,h2,strong)',x=>[...new Set(x.map(y=>getComputedStyle(y).color))]),['rgb(255, 255, 255)'])
 // Cartão, edição de preferências e retorno.
 const [arquivo]=await Promise.all([p2.waitForEvent('download'),p2.getByRole('button',{name:'Baixar cartão'}).click()]);assert.equal(arquivo.suggestedFilename(),'Vozilha-arquetipo.png')
 await p2.getByRole('button',{name:'Editar preferências'}).click();await p2.waitForFunction(()=>location.hash==='#comecar')
 while(await p2.evaluate(()=>location.hash==='#comecar')){const antes=await p2.evaluate(()=>jornada().pos);await p2.getByRole('button',{name:'Pular',exact:true}).click();await p2.waitForFunction(n=>jornada().pos!==n,antes);await p2.waitForTimeout(50)}
 await p2.waitForSelector('.archCard');assert.equal(await p2.evaluate(()=>jornada().diag.length),8)
 await p1.getByRole('link',{name:'Começar minha trilha'}).click();await p1.waitForFunction(()=>location.hash==='#trilha-1')
 await p1.goto(BASE+'#hoje');await p1.reload();await p1.waitForSelector('#atlasTrack')
 await b.close();assert.deepEqual(errors,[])
 console.log('OK • 7 idades nos limites, fluxo com '+telas+' telas em 320 px com recarga e em 1280 px, resultado estável, diagnóstico adaptativo e edição')
})().catch(e=>{console.error(e);process.exit(1)})
