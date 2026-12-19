import {createRequire} from 'node:module';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.framesScheduled=0;window.requestAnimationFrame=f=>{window.framesScheduled++;return raf(f);};});
await page.goto(process.env.PROTOTYPE_URL??'http://localhost:8764/Ilha-do-Conhecimento.html');
const map=page.getByRole('region',{name:/Mapa 3D/});await map.waitFor();
const count=()=>page.evaluate(()=>window.framesScheduled);
await page.waitForTimeout(250);const idleCount=await count();await page.waitForTimeout(300);assert.equal(await count(),idleCount,'no idle RAF');
await map.focus();await page.keyboard.down('Shift');await page.keyboard.down('W');
await page.getByRole('button',{name:'Conversar com Lua'}).waitFor({timeout:8000});
await page.keyboard.up('W');await page.keyboard.up('Shift');
assert.match((await page.getByRole('status').allTextContents()).join(' '),/Lua está por perto/);
await page.keyboard.press('Enter');assert.equal(await page.locator('#answer').evaluate(a=>a===document.activeElement),true);
await page.waitForTimeout(100);const stopCount=await count();await page.waitForTimeout(250);assert.equal(await count(),stopCount,'no RAF after movement');
await map.evaluate(e=>e.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));assert.equal(await page.locator('canvas').count(),0);assert.equal(await page.locator('#answer').isVisible(),true);assert.deepEqual(errors,[]);
console.log('PASS: idle draw scheduling, Shift+W, live NPC announcement, Enter focus, context-loss HTML fallback');
}finally{await browser.close();}
