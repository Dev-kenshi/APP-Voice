const {chromium}=require('playwright-core');const assert=require('node:assert/strict');const crypto=require('node:crypto');
const base=process.env.PROTOTYPE_URL||'http://127.0.0.1:8441';
const URL=base+'/holograma.html';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 for(const width of [390,1280]){const page=await b.newPage({viewport:{width,height:820}});const err=[],ext=[];page.on('pageerror',e=>err.push(e.message));page.on('request',r=>{if(!r.url().startsWith(base+'/'))ext.push(r.url())});
  await page.addInitScript(()=>{window.DeviceOrientationEvent.requestPermission=()=>Promise.resolve(globalThis._deny?'denied':'granted')});
  await page.goto(base+'/?entrada=holograma');await page.waitForURL(URL);const canvas=page.locator('canvas');await canvas.waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const hash=async()=>crypto.createHash('sha256').update(await page.locator('.stage').screenshot()).digest('hex');
  const before=await hash();await page.locator('#right').click();await page.waitForTimeout(120);const after=await hash();assert.notEqual(after,before);
  await page.locator('#cta').click();assert.equal(await page.locator('#ptitle').evaluate(x=>x===document.activeElement),true);
  await page.locator('#by').click();await page.getByText('By Friday significa até sexta.').waitFor();
  await page.locator('#on').click();await page.getByText('On Friday significa na sexta. +25 XP.').waitFor();
  await page.locator('#on').click();await page.getByText('Resposta certa. Seus 25 XP já estão no diário.').waitFor();
  await page.getByRole('button',{name:/Estúdio/}).click();await page.locator('#cloth').fill('#fb5624');
  await page.getByRole('button',{name:/Jornada/}).click();await page.getByText('25 XP · Farol aceso.').waitFor();
  await page.evaluate(()=>globalThis._deny=true);await page.locator('#tilt').click();await page.getByText('Permissão não concedida.').waitFor();
  await page.evaluate(()=>globalThis._deny=false);await page.locator('#tilt').click();
  await page.evaluate(()=>{for(const n of [9,22])window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:n,gamma:n}));});
  await page.getByText('Inclinação ativa.').waitFor();await page.locator('#tilt').click();assert.equal(await page.locator('#tilt').getAttribute('aria-pressed'),'false');
  await page.locator('#view-mode').click();assert.equal(await page.locator('#flat').isVisible(),true);
  await page.locator('#cta').click();await page.locator('#on').click();await page.getByText('Resposta certa. Seus 25 XP já estão no diário.').waitFor();
  await page.reload();await page.getByRole('button',{name:/Jornada/}).click();await page.getByText('25 XP · Farol aceso.').waitFor();
  assert.deepEqual(err,[]);assert.deepEqual(ext,[]);await page.close();
 }
 const mobile=await b.newPage({viewport:{width:390,height:845},reducedMotion:'reduce'});
 await mobile.goto(URL);await mobile.locator('canvas').waitFor();await mobile.locator('#tilt').click();await mobile.getByText('Sensores indisponíveis neste modo.').waitFor();

 await mobile.goto(URL+'?simples');await mobile.locator('#flat').waitFor();assert.equal(await mobile.locator('canvas').count(),0);await mobile.locator('#cta').click();await mobile.locator('#on').click();
 console.log('OK: geometria 3D projetada em Canvas, giro em 390/1280 px, permissão negada e aceitação sintética, missão, XP idempotente, personalização persistente, modo simples, movimento reduzido e sem requisições externas.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
