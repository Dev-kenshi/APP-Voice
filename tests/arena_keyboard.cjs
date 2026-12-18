// Controles locais com Chromium e duas abas independentes.
// Servidor: uvicorn arena_cloud_app:app --app-dir tests --host 127.0.0.1 --port 8378
const {chromium}=require('./com_idade.cjs'), assert=require('node:assert/strict');
const base='http://127.0.0.1:8378';
async function run(){
 const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'});
 try{
  async function player(){
   const p=await b.newPage();
   p.setDefaultTimeout(12000);
   await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.routeWebSocket('**/*',ws=>ws.close());
   await p.addInitScript(()=>{
    window.arenaAudioStarts=0;
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){
     window.arenaAudioStarts++;
     return start.apply(this,args);
    };
   });
   await p.goto(base+'/arena.html');
   return p;
  }
  const a=await player(), c=await player();
  await a.click('#create');
  await a.waitForFunction(()=>session?.code&&!busy);
  await c.fill('#code',await a.evaluate(()=>session.code));
  await c.click('#join');
  for(const p of [a,c])await p.waitForFunction(()=>state?.status==='playing'&&!busy);
  await a.click('#sound');
  assert.equal(await a.evaluate(()=>arenaAudioStarts),1,'ativação audível no controle positivo');
  await a.locator('#board h2').focus();
  for(const i of await a.locator('[data-choice]').all()){
   await a.keyboard.press('Tab');
   assert.ok(await i.evaluate(el=>el===document.activeElement));
  }
  assert.equal(await a.evaluate(()=>arenaAudioStarts),1,'navegação antes da resposta não toca');
  await a.locator('[data-choice="0"]').focus();
  await a.keyboard.press('Enter');
  await a.getByText('Resposta enviada. Esperando Coruja…',{exact:true}).waitFor();
  await c.locator('[data-choice="0"]').focus();
  await c.keyboard.press('Enter');
  await a.waitForFunction(()=>state?.round===2 && document.activeElement===document.querySelector('#board h2'));
  assert.equal(await a.evaluate(()=>arenaAudioStarts),2,'resultado da rodada toca após resposta dos dois');
  await a.keyboard.press('Tab');
  assert.equal(await a.evaluate(()=>document.activeElement.dataset.choice),'0');
  console.log('GAME-148, GAME-167 • Chromium local; partida sintética em duas abas');
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
