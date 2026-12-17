/* Telas de conta no Chrome com Supabase simulado. Requer uvicorn contas_app:app --app-dir tests na porta 8379. */
const {chromium}=require('./com_idade.cjs'),assert=require('node:assert/strict')
const BASE='http://localhost:8379/',SENHA='Barco-verde-42'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome'}),errors=[]
 const ano=new Date().getFullYear()
 const criar=async(email,anos)=>{
  const c=await b.newContext({viewport:{width:360,height:740}}),p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
  await p.goto(BASE+'entrar');await p.getByText('Criar conta').first().click()
  await p.fill('#cEmail',email);await p.fill('#cSenha',SENHA);await p.fill('#cNasc',(ano-anos)+'-01-01');await p.check('#cAceite');await p.click('#fCriar button')
  await p.waitForFunction(()=>/Enviamos um link/.test(document.querySelector('#fCriarMsg').textContent))
  const token=await (await fetch(BASE+'_link?email='+encodeURIComponent(email))).text()
  await p.goto(BASE+'api/v1/account/confirm?type=email&token_hash='+token);await p.getByRole('button',{name:'Sair'}).waitFor()
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1))
  assert.equal(await p.evaluate(()=>document.cookie),'')
  return p
 }
 const pai=await criar('pai@exemplo.test',40),filho=await criar('filho@exemplo.test',16)
 await filho.getByRole('button',{name:'Gerar código'}).click()
 await filho.waitForFunction(()=>/[A-Z2-9]{10}/.test(document.querySelector('#codigoResp').textContent))
 const codigo=(await filho.innerText('#codigoResp')).match(/[A-Z2-9]{10}/)[0]
 await pai.getByText('Aprovar adolescente').click();await pai.fill('#aCod',codigo);await pai.check('[value=ia_externa]');await pai.check('#aDecl');await pai.click('#fAprovar button');await pai.waitForFunction(()=>document.querySelector('#aCod')?.value==='')
 await pai.getByText('Aprovar adolescente').click();await pai.getByRole('button',{name:'Revogar'}).waitFor()
 await filho.reload();await filho.getByText('Liberados · Tutor com IA externa').waitFor();assert.equal(await filho.evaluate(()=>recursosConta.includes('chat_global')),false)
 await pai.getByText('Perfis Kids, 4 a 13').click();await pai.fill('#kNome','Lia');await pai.fill('#kNasc',(ano-8)+'-01-01');await pai.fill('#kPin','4821');await pai.check('#kAceite');await pai.click('#fKids button');await pai.waitForFunction(()=>document.querySelector('#kNome')?.value==='')
 await pai.getByText('Perfis Kids, 4 a 13').click();await pai.getByText('Lia').waitFor()
 await pai.getByRole('button',{name:'Sair'}).click();await pai.locator('#fEntrar').waitFor()
 await pai.fill('#lEmail','pai@exemplo.test');await pai.fill('#lSenha','errada');await pai.click('#fEntrar button');await pai.getByText('E-mail ou senha incorretos').waitFor()
 await pai.fill('#lSenha',SENHA);await pai.click('#fEntrar button');await pai.getByRole('button',{name:'Sair'}).waitFor()
 await b.close();assert.deepEqual(errors,[])
 console.log('OK • cadastro, confirmação, aprovação do responsável, perfil Kids, saída e login em 360 px')
})().catch(e=>{console.error(e);process.exit(1)})
