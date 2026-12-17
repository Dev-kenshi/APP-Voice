/* Mede quantos toques separam o Início (#hoje) de cada tela, só por links visíveis.
   Uso: BASE=http://127.0.0.1:8081/ node tests/nav_depth.cjs   (MAX=3 por padrão) */
const {chromium}=require('./com_idade.cjs'),fs=require('fs')
const BASE=process.env.BASE||'http://127.0.0.1:8081/',MAX=Number(process.env.MAX||3)
const all=[...fs.readFileSync('apps/web/rotas.html','utf8').matchAll(/class="item" href="\.\/(#[^"]+)"/g)].map(x=>x[1])
const exempt=new Set(['#resultado-treino','#reaplicar']) // só existem depois de um treino concluído
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome'})
 const page=await b.newPage({viewport:{width:Number(process.env.W||390),height:844}})
 const errors=[];let at=''
 page.on('pageerror',e=>errors.push(at+' '+e.message))
 const links=async hash=>{
  at=hash
  await page.goto(BASE+hash,{waitUntil:'load'})
  await page.waitForTimeout(60)
  return page.evaluate(base=>{
   // <details> contam como navegação normal: abrir um grupo é um toque.
   return [...document.querySelectorAll('a[href]')].filter(a=>{
    const closed=a.closest('details:not([open])')
    return (closed||a.getClientRects().length)&&a.href.startsWith(base)
   }).map(a=>[a.href.slice(base.length),a.closest('details:not([open])')?1:0])
  },BASE)
 }
 const depth=new Map([['#hoje',0]]),via={};let queue=['#hoje']
 for(let d=0;d<MAX+3&&queue.length;d++){
  const now=[...depth].filter(([,v])=>v===d).map(x=>x[0])
  for(const h of now){
   if(h==='rotas.html')continue // a central é atalho e não conta
   for(const [x,extra] of await links(h)){
    const n=d+1+extra
    if(x&&(x[0]==='#'||/^(arena|ilhas)\.html/.test(x))&&n<(depth.get(x)??99)){depth.set(x,n);via[x]=h}
   }
  }
 }
 const bad=all.filter(h=>!(depth.get(h)<=MAX)&&!exempt.has(h))
 const hist={};for(const h of all){const k=depth.get(h)??'sem link';hist[k]=(hist[k]||0)+1}
 console.log(JSON.stringify(hist))
 for(const h of bad)console.log((depth.get(h)??'—')+'\t'+h+'\t'+(via[h]||''))
 if(errors.length)console.log('Erros JS',[...new Set(errors)].slice(0,10))
 await b.close()
 if(bad.length||errors.length)process.exit(1)
 console.log('OK • '+all.length+' telas a até '+MAX+' toques do Início')
})()
