/* Duas pessoas no Chrome, Supabase simulado. Requer uvicorn arena_cloud_app:app --app-dir tests na porta 8378. */
const {chromium}=require('./com_idade.cjs'),assert=require('node:assert/strict')
const BASE='http://127.0.0.1:8378/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome'}),socks=[],errors=[]
 const player=async(simulateTime=false)=>{
  const c=await b.newContext({viewport:{width:360,height:740}}),p=await c.newPage();p.calls=0
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('request',r=>{if(r.url().endsWith('/api/arena'))p.calls++})
  await p.routeWebSocket(/teste\.supabase\.co/,ws=>ws.onMessage(raw=>{
   const m=JSON.parse(raw)
   if(m.event==='phx_join'){socks.push([m.topic,ws]);assert.equal(m.payload.config.private,false)}
   ws.send(JSON.stringify({topic:m.topic,event:'phx_reply',ref:m.ref,payload:{status:'ok',response:{}}}))
  }))
  if(simulateTime)await p.clock.install()
  await p.goto(BASE+'arena.html');return p
 }
 let on=true;const relay=(async()=>{while(on){
  for(const m of await (await fetch(BASE+'_avisos')).json())for(const [t,ws] of socks)if(t==='realtime:'+m.topic)ws.send(JSON.stringify({topic:t,event:'broadcast',payload:{type:'broadcast',event:m.event,payload:m.payload}}))
  await new Promise(r=>setTimeout(r,40))}})()
 const A=await player(),B=await player()
 await A.click('#create');await A.waitForFunction(()=>/[A-Z2-9]{6}/.test(document.querySelector('#board').innerText))
 const code=await A.evaluate(()=>session.code)
 await A.waitForFunction(()=>liveOk)
 await B.fill('#code',code);await B.click('#join')
 // Com a consulta periódica em 15 s, só o aviso explica a entrada em menos de 3 s.
 const t=Date.now();await A.waitForFunction(()=>state?.status==='playing',null,{timeout:3000});const lag=Date.now()-t
 await B.waitForFunction(()=>liveOk)
 for(let r=1;r<=5;r++)for(const [p,o] of [[A,B],[B,A]]){
  await p.waitForFunction(r=>state.round===r&&!busy,r,{timeout:3000})
  await p.evaluate(()=>api('answer',{round:state.round,choice:0,matchId:state.matchId}))
  await o.waitForFunction(([r,me])=>state.feedback.length>=r||state.answered[me],[r,p===A?0:1],{timeout:3000})
 }
 for(const p of [A,B])await p.waitForFunction(()=>state.status==='done',null,{timeout:3000})
 const n=A.calls;await A.waitForTimeout(4000);assert.ok(A.calls-n<=1,'consulta demais com Realtime ativo')
 // Queda do Realtime volta para a consulta periódica.
 for(const [,ws] of socks)await ws.close();await A.waitForTimeout(300)
 const m=A.calls;await A.waitForTimeout(4000);assert.ok(A.calls-m>=2,'sem consulta de reserva')
 on=false;await relay
 const C=await player(true)
 await C.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:BASE})
 for(let i=0;i<10;i++){
  await C.click('#create')
  await C.waitForFunction(()=>session?.token&&liveOk&&!busy)
  if(i===0){
   // GAME-193 • o convite disponível compartilha somente o código.
   await C.click('#copy')
   await C.getByText('Código copiado.',{exact:true}).waitFor()
   assert.ok(await C.evaluate(async()=>/^[A-Z2-9]{6}$/.test(session.code)&&await navigator.clipboard.readText()===session.code))
  }
  await C.click('#leave')
  await C.waitForFunction(()=>!session&&!busy)
  const before=C.calls
  await C.clock.runFor(30000)
  assert.equal(C.calls,before,'GAME-190 • consulta após sair da sala '+(i+1))
 }
 const before=C.calls
 await C.reload()
 await C.locator('#create').waitFor()
 assert.ok(await C.evaluate(()=>!session&&!JSON.parse(sessionStorage.getItem('voz.arena.session'))))
 assert.equal(C.calls,before,'GAME-199 • tentativa de reconexão após saída')
 // GAME-194 • observar HTTP e WebSocket durante as cinco rodadas locais.
 const traffic=[]
 C.on('request',r=>traffic.push(r.resourceType()))
 C.on('websocket',()=>traffic.push('websocket'))
 await C.click('#practice')
 for(let i=0;i<5;i++)await C.click('[data-choice="0"]')
 await C.waitForFunction(()=>state.status==='done')
 await C.click('#leave')
 await C.clock.runFor(30000)
 assert.deepEqual(traffic,[],'GAME-194 • tráfego durante treino solo')
 await b.close();assert.deepEqual(errors,[])
 console.log('OK • 10 saídas sem consultas, convite só com código, recarga sem sessão e treino solo sem tráfego')
 console.log('OK • partida completa por aviso, entrada em '+lag+' ms, '+A.calls+' chamadas e reserva após queda')
})().catch(e=>{console.error(e);process.exit(1)})
