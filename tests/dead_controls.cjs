/* Clica em cada botão visível de cada tela, em perfil novo, e acusa os que não produzem efeito algum.
   Uso: BASE=http://127.0.0.1:8081/ node tests/dead_controls.cjs [rota...] */
const {chromium}=require('./com_idade.cjs'),fs=require('fs')
const BASE=process.env.BASE||'http://127.0.0.1:8081/'
const fixed=[...fs.readFileSync('apps/web/rotas.html','utf8').matchAll(/class="item" href="\.\/(#[^"]+)"/g)].map(x=>x[1]).filter(h=>!/-\d/.test(h))
const routes=process.argv.slice(2).length?process.argv.slice(2):[...new Set([...fixed,'#jogar','#trilha-0','#aula-0-0','#projeto-0','#convite-0-0','arena.html','ilhas.html','rotas.html'])]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome',args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']})
 let clicked=0;const dead=[],errors=new Set()
 const scan=async r=>{
  const open=async()=>{
   const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true,permissions:['notifications']}),p=await c.newPage()
   p.setDefaultTimeout(4000)
   p.on('pageerror',e=>errors.add(r+' '+e.message.slice(0,140)))
   p.hit=0
   for(const ev of ['download','dialog','popup','filechooser'])p.on(ev,x=>{p.hit++;if(ev==='dialog')x.dismiss().catch(()=>{})})
   await p.goto(BASE+r);await p.waitForTimeout(150)
   await p.evaluate(()=>{
    document.querySelectorAll('details').forEach(d=>d.open=true)
    window.__b=[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.disabled)
   })
   return [c,p]
  }
  let [c,p]=await open();const labels=await p.evaluate(()=>window.__b.map(x=>(x.getAttribute('aria-label')||x.textContent).trim().slice(0,50)));await c.close()
  for(let i=0;i<Math.min(labels.length,40);i++){
   [c,p]=await open()
   await p.evaluate(i=>{
    window.__n=0
    const snap=()=>JSON.stringify([location.href,document.activeElement?.id,[...document.querySelectorAll('input,textarea,select')].map(x=>[x.value,x.checked]),JSON.stringify(localStorage)])
    window.__snap=snap;window.__before=snap()
    new MutationObserver(m=>window.__n+=m.length).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})
    for(const [o,k] of [[window.speechSynthesis,'speak'],[navigator.clipboard,'writeText'],[HTMLElement.prototype,'scrollIntoView'],[HTMLInputElement.prototype,'click']])if(o?.[k]){const f=o[k];o[k]=function(...x){window.__n++;return f.apply(this,x)}}
    window.__b[i]?.click()
   },i).catch(()=>{p.hit++})
   await p.waitForTimeout(250)
   const same=p.hit?false:await p.evaluate(()=>!window.__n&&window.__before===window.__snap()).catch(()=>false)
   clicked++;if(same)dead.push(r+'\t'+labels[i]);await c.close()
  }
 }
 const q=[...routes];await Promise.all([1,2,3,4].map(async()=>{while(q.length){const r=q.shift();try{await scan(r)}catch(e){errors.add(r+' '+e.message.slice(0,140))}}}))
 await b.close()
 console.log('Botões clicados: '+clicked+' em '+routes.length+' telas');dead.forEach(x=>console.log('SEM EFEITO\t'+x));errors.forEach(x=>console.log('ERRO\t'+x))
 if(dead.length||errors.size)process.exit(1)
})()
