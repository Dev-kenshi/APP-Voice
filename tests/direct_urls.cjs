/* Abre cada tela por URL direta (#rota e /rota) e depois recarrega. Exige o servidor app:app.
   Uso: BASE=http://127.0.0.1:8377/ node tests/direct_urls.cjs */
const {chromium}=require('./com_idade.cjs'),fs=require('fs')
const BASE=process.env.BASE||'http://127.0.0.1:8377/'
const all=[...fs.readFileSync('apps/web/rotas.html','utf8').matchAll(/class="item" href="\.\/#([^"]+)"/g)].map(x=>x[1])
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome'}),bad=[],q=[...all]
 const ok=p=>p.evaluate(()=>document.body.innerText.trim().length>80&&!!document.querySelector('#nav a')).catch(()=>false)
 await Promise.all([1,2,3,4].map(async()=>{
  const c=await b.newContext({serviceWorkers:'block'});let h
  while(h=q.shift()){
   for(const url of [BASE+'#'+h,BASE+h]){
    const p=await c.newPage();let err='';p.on('pageerror',e=>err=e.message)
    const r=await p.goto(url);const first=await ok(p);const hash=new URL(p.url()).hash
    await p.reload();const second=await ok(p)
    if(!r.ok()||!first||!second||err||(hash!=='#'+h&&h!=='resultado-treino'&&h!=='reaplicar'))bad.push(url+' '+r.status()+' '+hash+' '+err)
    await p.close()
   }
  }
 }))
 await b.close();bad.forEach(x=>console.log(x))
 if(bad.length)process.exit(1)
 console.log('OK • '+all.length+' telas por #rota e /rota, com recarga')
})()
