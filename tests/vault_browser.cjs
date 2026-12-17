const {randomBytes} = require('node:crypto')
const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')

async function main() {
 const browser = await chromium.launch(process.env.VOZ_TEST_CHROMIUM
  ? {executablePath: process.env.VOZ_TEST_CHROMIUM}
  : {channel: 'chrome'})
 try {
  const origin = 'http://127.0.0.1:8082'
  const user = 'QA' + randomBytes(8).toString('hex')
  const password = randomBytes(24).toString('hex')
  const first = await browser.newContext()
  const second = await browser.newContext()
  const a = await first.newPage()
  const b = await second.newPage()
  const errors = []
  const silentWrites = []
  b.on('request', request => {
   if (new URL(request.url()).pathname === '/api/save') silentWrites.push(request.method())
  })
  for (const page of [a, b]) {
   page.on('pageerror', err => errors.push(err.message))
   await page.goto(origin + '/#settings')
   await page.locator('#user').fill(user)
   if (page === a) {
    await page.locator('#pass').fill(password)
    await page.locator('#adult').check()
    await page.getByRole('button', {name: 'Cadastrar', exact: true}).click()
    await page.locator('#accountResult').filter({hasText: 'Guarde o código'}).waitFor()
   }
   await page.locator('#pass').fill(password)
   await page.getByRole('button', {name: 'Entrar', exact: true}).click()
   await page.locator('#autoVault').check()
  }
  const cookie = async context => (await context.cookies(origin)).find(c => c.name === 'voz')?.value
  const firstSession = await cookie(first)
  const secondSession = await cookie(second)
  assert.ok(firstSession && secondSession && firstSession !== secondSession, 'Sessões independentes')
  await b.evaluate(() => { location.hash = 'hoje' })
  await a.evaluate(() => { state.xp = 27; save() })
  await b.waitForFunction(() => state.xp === 27, null, {timeout: 22000})
  await b.evaluate(() => { location.hash = 'settings' })
  await b.locator('#autoVault').waitFor()
  assert.deepEqual(silentWrites, [], 'Abrir Hoje não deve gravar no cofre')

  // Freeze the follower on Settings so its automatic read cannot hide the conflict.
  await a.evaluate(async () => { state.xp = 28; await vaultSync(true) })
  await b.evaluate(async () => { state.xp = 29; await vaultSync(true) })
  await b.locator('#syncWarning').filter({hasText: 'Cofre alterado'}).waitFor()
  assert.equal(await b.locator('#autoVault').isChecked(), false)
  assert.equal(await b.evaluate(() => state.xp), 29)
  b.once('dialog', dialog => dialog.accept())
  await b.getByRole('button', {name: 'Sair', exact: true}).click()
  await b.locator('#accountResult').filter({hasText: 'Operação concluída'}).waitFor()
  await b.locator('#user').fill(user)
  await b.locator('#pass').fill(password)
  await b.getByRole('button', {name: 'Entrar', exact: true}).click()
  await b.waitForFunction(() => state.xp === 28 && !!document.querySelector('#autoVault'))
  assert.deepEqual(errors, [])
  console.log('Cofre em dois perfis de navegador: sincronização, conflito e restauração aprovados.')
 } finally {
  await browser.close()
 }
}

main().catch(err => { console.error(err); process.exitCode = 1 })
