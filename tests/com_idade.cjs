// Chrome de teste com a faixa de idade já respondida. Use playwright-core direto para testar a porta.
const {chromium}=require('playwright-core')
const semente={key:'vozilha-idade',value:JSON.stringify({faixa:'adulto',ate:'',legado:true})}
const semear=x=>x.addInitScript(s=>{try{if(!localStorage.getItem(s.key))localStorage.setItem(s.key,s.value)}catch{}},semente)
exports.chromium={launch:async o=>{
 const b=await chromium.launch(o),page=b.newPage.bind(b),context=b.newContext.bind(b)
 b.newPage=async x=>{const p=await page(x);await semear(p);return p}
 b.newContext=async x=>{const c=await context(x);await semear(c);return c}
 return b
}}
