// Run on the isolated runner, with a new profile and synthetic data only.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),assert=require('node:assert/strict')
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 fs.mkdirSync('evidence',{recursive:true})
 const p=await b.newPage({reducedMotion:'reduce',locale:'pt-BR'})
 const errors=[],checks=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.setDefaultTimeout(5000)
 const root='http://127.0.0.1:8081/'
 const visit=async name=>{
  await p.goto(root+'#'+name)
  await p.waitForFunction(h=>location.hash==='#'+h&&document.querySelector('nav a[href="#hoje"]')&&document.querySelector('main h2'),name)
  await p.evaluate(()=>document.fonts.ready)
 }
 const shot=async label=>{
  const result=await p.evaluate(()=>({content:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,title:document.querySelector('main h2')?.textContent}))
  checks.push({label,...result})
  if(result.content>result.viewport+1)errors.push(label+' overflow '+JSON.stringify(result))
  await p.screenshot({path:'evidence/'+label+'.png',fullPage:true})
 }
 try{
  await visit('hoje')
  const screens=[[320,568],[360,800],[390,844],[430,932],[768,1024],[1024,768],[844,390]]
  for(const [width,height] of screens){
   await p.setViewportSize({width,height})
   for(const name of ['hoje','mundo','missao','audio','deck','perfil']){
    await visit(name)
    for(const mode of ['dark','light']){
     if(await p.locator('body').evaluate(el=>el.classList.contains('light'))!==(mode==='light'))await p.getByRole('button',{name:'Alternar tema'}).first().click()
     await shot(name+'-'+width+'-'+height+'-'+mode)
    }
   }
  }
  await p.setViewportSize({width:390,height:844})
  for(const study of ['Oficina','Caderno','Atlas']){
   await visit('perfil')
   await p.getByRole('button',{name:study,exact:true}).click()
   await p.locator('#atlasTrack').waitFor()
   await shot('estudo-'+study)
  }
  await visit('missao')
  await p.locator('#profit').fill('40')
  await p.reload()
  await p.locator('#profit').waitFor()
  assert.equal(await p.locator('#profit').inputValue(),'40')
  await p.locator('#cash').fill('40')
  await p.locator('#marketForm button').click()
  assert.match(await p.locator('#marketFeedback').innerText(),/caixa/)
  await p.locator('#cash').fill('-60')
  await p.locator('#marketForm button').click()
  await p.locator('#marketFeedback button').click()
  await p.locator('#why').fill('O dinheiro entra quando o cliente paga.')
  await p.locator('#rubric').check()
  await p.locator('#marketForm button').click()
  await p.locator('#marketFeedback button').click()
  await p.locator('#profit').fill('60')
  await p.locator('#cash').fill('-40')
  await p.locator('#why').fill('Recebi só 50, vendi por 150 e paguei 90.')
  await p.locator('#rubric').check()
  await p.locator('#marketForm button').click()
  assert.match(await p.locator('#marketFeedback').innerText(),/Ponte construída/)
  await p.locator('#marketFeedback button').click()
  for(const [id,value] of Object.entries({sale:200,received:20,costPaid:120,profit:80,cash:-100,nextTopic:'Como financiar o prazo?'}))await p.locator('#'+id).fill(String(value))
  await p.locator('#marketForm button').click()
  await p.locator('#marketFeedback button').click()
  await p.getByText('Projeto salvo',{exact:true}).waitFor()
  await visit('acervo')
  await p.locator('#shelfQ').fill('تمرين')
  await p.addStyleTag({content:'html {font-size:200%}'})
  await shot('busca-arabe-texto-200')
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await p.reload()
  await p.context().setOffline(true)
  await p.reload()
  await p.locator('#shelfQ').waitFor()
  await shot('offline')
  assert.deepEqual(errors,[])
 }finally{
  fs.writeFileSync('evidence/report.json',JSON.stringify({chrome:b.version(),checks,errors},null,2))
  await b.close()
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
