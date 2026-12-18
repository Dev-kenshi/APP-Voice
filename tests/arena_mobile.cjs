// Chrome real de CI, viewport emulado e servidor de salas simulado.
const {chromium}=require('./com_idade.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const view={width:320,height:640}
 const p=await b.newPage({viewport:view,reducedMotion:'reduce'})
 const url='http://127.0.0.1:8378/arena.html'
 await p.goto(url)
 await p.setDefaultTimeout(12000)
 await p.evaluate(()=>{document.querySelector('#error').textContent='Mensagem de erro para teste'})
 for(let i=0;i<3;i++){
  const ratio=await p.evaluate(()=>{
   const lum=color=>color.match(/\d+/g).slice(0,3).reduce((v,c,i)=>{
    const n=c/255;return v+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
   },0)
   const a=lum(getComputedStyle(document.querySelector('#error')).color),b=lum(getComputedStyle(document.body).backgroundColor)
   return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
  })
  assert.ok(ratio>=4.5,'contraste '+ratio)
  await p.click('#theme')
 }
 await p.click('#practice')
 await p.evaluate(()=>document.querySelectorAll('[data-choice]').forEach(e=>e.append(' alternativa muito longa '.repeat(8))))
 const sizes=await p.evaluate(()=>[...document.querySelectorAll('[data-choice]')].map(e=>[e.offsetWidth,e.offsetHeight]))
 assert.ok(sizes.length>=3&&sizes.every(([w,h])=>Math.min(w,h)>=44))
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=320))
 assert.ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&
  [...document.querySelectorAll('#board *')].every(e=>getComputedStyle(e).transitionDuration==='0s'&&getComputedStyle(e).animationName==='none')))
 await p.click('#leave')
 const baseline=await p.evaluate(()=>localStorage.getItem('voz.arena.profile'))
 await p.click('#create')
 await p.waitForSelector('#copy')
 await p.click('#leave')
 await p.waitForSelector('#create')
 assert.equal(await p.evaluate(()=>localStorage.getItem('voz.arena.profile')),baseline)
 await p.click('#create')
 await p.waitForSelector('#copy')
 const q=await b.newPage()
 await q.goto(url)
 await q.fill('#code',await p.evaluate(()=>session.code))
 await q.click('#join')
 await p.waitForSelector('[data-choice]')
 await p.evaluate(()=>{document.body.style.filter="grayscale(1)"})
 assert.equal(await p.evaluate(()=>getComputedStyle(document.body).filter),"grayscale(1)")
 const labels=await p.locator('.points').allTextContents()
 assert.equal(labels.length,2)
 assert.ok(labels[0].includes('Raposa')&&labels[1].includes('Coruja'))
 await p.click('[data-choice="1"]')
 await p.waitForSelector('[data-choice="1"].selected')
 await p.setViewportSize({width:640,height:320})
 await p.waitForSelector('[data-choice="1"].selected:disabled')
 assert.ok(await p.evaluate(()=>state.answered[0]&&selection===1))
 console.log('OK GAME 032 146 151 152 153 155 e papéis por texto')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
