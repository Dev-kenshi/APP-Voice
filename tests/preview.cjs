// Chrome descartável em loopback. Sem dados de visitantes.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const url='http://127.0.0.1:8081/',report={routes:[],errors:[]}
function office(){
 return require('node:child_process').execFileSync('python',['-c',`import io,sys,zipfile
b=io.BytesIO()
with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('word/document.xml','<w:p><w:t>Treino de ingles</w:t></w:p>')
sys.stdout.buffer.write(b.getvalue())`])
}
function pdf(){
 const data='BT /F1 18 Tf 40 700 Td (Treino de ingles) Tj ET'
 const objects=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>','<</Length '+data.length+'>>\nstream\n'+data+'\nendstream']
 let s='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n'
 objects.forEach((o,i)=>{xref+=String(s.length).padStart(10,'0')+' 00000 n \n';s+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
 return Buffer.from(s+xref+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+s.length+'\n%%EOF')
}
async function main(){
 fs.mkdirSync('evidence',{recursive:true})
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},locale:'pt-BR'})
  const p=await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror',err=>report.errors.push(err.message.slice(0,100)))
  async function go(route){
   await p.goto(url+'#'+route)
   await p.waitForFunction(r=>location.hash==='#'+r&&document.querySelector('main h2'),route)
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   report.routes.push(await p.evaluate(()=>({route:location.hash,controls:document.querySelectorAll('main button,main a,main input,main select').length,overflow:document.documentElement.scrollWidth-innerWidth})))
  }
  await go('hoje')
  await p.getByRole('button',{name:'Diagnóstico rápido · 3 toques',exact:true}).click()
  for(const i of [3,4,6])await p.locator('#probe'+i).click()
  assert.match(await p.locator('main').innerText(),/1 de 3/)
  await p.screenshot({path:'evidence/diagnostico.png',fullPage:true})
  await go('plans')
  await p.locator('#plan').selectOption({index:2})
  for(const id of ['trialPreview','trialApprove','trialCancel','trialApprove'])await p.locator('#'+id).click()
  assert.match(await p.locator('#trialBox').innerText(),/Cancelamento simulado/)
  await go('desafio')
  await p.locator('#duelLink a').first().waitFor({state:'attached'})
  await go('convite-0-0')
  await p.locator('#duelPick0').click()
  await p.locator('#duelReview').waitFor()
  await go('importar')
  for(const [ext,buffer] of [['docx',office()],['pdf',pdf()]]){
   await p.locator('#foxReview').fill('')
   await p.locator('#foxDocument').setInputFiles({name:'teste.'+ext,mimeType:ext==='pdf'?'application/pdf':'application/octet-stream',buffer})
   await p.waitForFunction(()=>!document.querySelector('#foxStatus').dataset.busy,null,{timeout:45000})
   report[ext]=(await p.locator('#foxReview').inputValue()).includes('Treino de ingles')
   if(!report[ext])report.errors.push(ext+' '+await p.locator('#foxStatus').innerText())
  }
  for(const r of ['trilha-0','trilha-4','agenda','manual','laboratorio','reaplicar','piloto','perfil','transferir'])await go(r)
  const pages=await Promise.all([ctx.newPage(),ctx.newPage()])
  for(const tab of pages)await tab.goto(url+'#transferir')
  for(let round=0;round<12;round++){
   const base=10000+2*round
   // Both edits must already exist before either tab starts saving.
   const snapshots=await Promise.all(pages.map((tab,i)=>tab.evaluate(xp=>{
    state=restoreGuest()
    state.xp=xp
    el('syncWarning').hidden=true
    return lastSaved
   },base+i)))
   assert.ok(snapshots[0]===snapshots[1])
   const writes=await Promise.all(pages.map(tab=>tab.evaluate(()=>save())))
   assert.equal(writes.filter(Boolean).length,1,'rodada '+round+' '+JSON.stringify(writes))
   const loser=writes.indexOf(false),winner=writes.indexOf(true)
   await pages[loser].locator('#syncWarning').waitFor()
   assert.equal(await pages[loser].evaluate(()=>state.xp),base+loser)
   for(const tab of pages)await tab.waitForFunction(xp=>JSON.parse(localStorage.getItem(key)).xp===xp,base+winner,{timeout:3000})
  }
  report.conflict=true
  assert.deepEqual(report.errors,[])
  console.log(JSON.stringify(report))
 }finally{
  fs.writeFileSync('evidence/preview.json',JSON.stringify(report,null,2))
  await b.close()
 }
}
main().catch(err=>{console.error(err);process.exitCode=1})
