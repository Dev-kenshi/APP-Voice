// Disposable Chromium profile, loopback only. Emulation cannot certify physical devices.
const {chromium}=require('./com_idade.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const widths=[320,360,375,390,393,412,430,480,600,768,820,1024,1280,1366,1440,1920,2560]
const root='http://127.0.0.1:8081/'
const evidence={widths,engine:'Chrome emulado',layouts:[],keyboard:[],errors:[]}
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 fs.mkdirSync('evidence',{recursive:true})
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},locale:'pt-BR',reducedMotion:'reduce'})
  const p=await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror',err=>evidence.errors.push(err.message))
  const snap=label=>p.screenshot({path:'evidence/vp-'+label+'.png'})
  const visit=async h=>{
   await p.goto(root+'#'+h)
   await p.waitForFunction(hash=>location.hash==='#'+hash&&document.querySelector('main h2')&&
    document.querySelector('nav a[aria-current="page"]')&&globalThis.document.getElementById('hero').hidden&&
    document.querySelector('main').getAttribute('aria-label')&&route===hash,h)
  }
  const sample=async mode=>{
   const result=await p.evaluate(()=>{
    const nav=document.querySelector('nav')
    const tabs=[...nav.querySelectorAll('a')].map(x=>x.getBoundingClientRect())
    return {hash:location.hash,w:innerWidth,h:innerHeight,
     content:document.documentElement.scrollWidth,navCount:tabs.length,
     navWidth:nav.scrollWidth,navClient:nav.clientWidth,
     minTarget:Math.floor(Math.min(...tabs.map(r=>Math.min(r.width,r.height)))),
     controls:document.querySelectorAll('main :is(input,select,textarea,button,a,summary)').length}
   })
   evidence.layouts.push({mode,...result})
   if(result.content>result.w+1||result.navCount!==6||result.minTarget<44||result.navWidth>result.navClient+1)
    evidence.errors.push(mode+' '+JSON.stringify(result))
  }
  for(const w of widths){
   const h=w<600?Math.ceil(1.9*w):w<=820?1024:Math.round(w*.66)
   await p.setViewportSize({width:w,height:h})
   for(const route of ['hoje','areas','audio','importar','acervo','perfil']){
    await visit(route);await sample('normal')
    if((w===320&&route==='areas')||(w===390&&route==='hoje')||(w===1366&&route==='importar'))await snap(route+'-'+w)
   }
  }
  for(const [width,height] of [[568,320],[844,390],[1024,768]]){
   await p.setViewportSize({width,height});await visit('hoje');await sample('paisagem')
  }
  // Equivalent layout viewport at 200% for a 1280 x 800 desktop. Also exercise actual text enlargement.
  await p.setViewportSize({width:640,height:400})
  await visit('areas');await sample('refluxo 200%')
  await p.evaluate(()=>document.documentElement.style.fontSize='200%')
  await sample('texto 200%');await snap('texto-200')
  await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'))
  await p.setViewportSize({width:390,height:844})
  await p.locator('.brand').focus();await p.keyboard.press('Shift+Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'atlasSkip')
  await p.keyboard.press('Enter')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'view')
  await p.locator('#topicText').focus()
  await p.setViewportSize({width:390,height:370})
  await p.keyboard.type('ingles')
  assert.equal(await p.locator('nav').isVisible(),false)
  assert.ok(await p.locator('#domainCards [href="#trilha-0"]').count())
  await snap('teclado-simulado')
  await p.setViewportSize({width:390,height:844})
  await visit('hoje')
  async function tabTo(selector){
   for(let i=0;i<80;i++){
    await p.keyboard.press('Tab')
    const match=await selector.evaluate(el=>el===document.activeElement)
    if(match){
     const check=await selector.evaluate(el=>{
      const rect=el.getBoundingClientRect(),style=getComputedStyle(el)
      return {text:el.textContent.trim().slice(0,60),
       visible:el.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)),
       ring:style.outlineStyle!=='none'&&parseFloat(style.outlineWidth)>=2}
     })
     evidence.keyboard.push(check)
     assert.ok(check.ring&&check.visible,JSON.stringify(check))
     return
    }
   }
   throw Error('Controle fora da sequência de foco '+selector)
  }
  await tabTo(p.getByRole('button',{name:'1 min',exact:true}))
  await p.keyboard.press('Enter');await p.locator('#roundSkip').waitFor()
  await tabTo(p.locator('#roundSkip'));await p.keyboard.press('Enter')
  await tabTo(p.locator('#roundNext'));await p.keyboard.press('Enter')
  await p.locator('#retryErrors').waitFor()
  await snap('resultado-teclado')
  await visit('acervo')
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active)
  await p.reload();await p.locator('#shelfQ').waitFor()
  await ctx.setOffline(true)
  await p.getByText(/Sem conexão\. Continue/).waitFor()
  await p.reload({waitUntil:'domcontentloaded'})
  await p.locator('#shelfQ').waitFor()
  await snap('offline')
  evidence.offline=true
  await ctx.setOffline(false)
  await p.waitForFunction(()=>!document.querySelector('#atlasNetwork').textContent)
  await visit('perfil')
  assert.equal(await p.locator('nav [aria-current]').count(),1)
  await p.goto(root+'#home')
  await p.locator('#pitch a[href="#hoje"]').waitFor()
  assert.equal(await p.locator('#atlasSkip').isVisible(),false)
  assert.deepEqual(evidence.errors,[])
  console.log('Viewport:',evidence.layouts.length,'cenários, teclado e acervo offline.')
 }catch(err){evidence.errors.push(err.message.slice(0,600));throw err}
 finally{fs.writeFileSync('evidence/viewport.json',JSON.stringify(evidence,null,2));await b.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
