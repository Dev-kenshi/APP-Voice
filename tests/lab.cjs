const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const elements={}
global.window=global
global.document={body:{className:''},head:{append(){}},createElement:()=>({}),getElementById:id=>elements[id]??={focus(){},value:'',selectedIndex:0,innerHTML:'',insertAdjacentHTML(_,s){this.innerHTML+=s}}}
global.scrollTo=()=>{}
global.location={hash:'#home',protocol:'file:'}
global.localStorage={setItem(){},getItem(){return null}}
global.setTimeout=()=>1
for(const n of ['engine','campaign','app','lab'])vm.runInThisContext(fs.readFileSync('_site/'+n+'.js','utf8'))
async function testLab(){
 const get=s=>vm.runInThisContext(s)
 assert.equal(get('labRows.length'),35)
 assert.equal(get("labRows.filter(x=>x.status==='D').length"),16)
 for(const row of get('labRows'))if(!row.url.endsWith('main.zip'))assert.ok(fs.existsSync(row.url.split('/main/')[1]),row.url)
 for(const h of ['desenvolvimento','treino','clip','piloto','transferir','tutor','settings','audio']){
  location.hash='#'+h;labRoute();assert.ok(elements.view.innerHTML.includes('h2'))
 }
 for(const [id,val] of Object.entries({students:10,price:49,minutes:45,hour:40,fixed:0}))elements[id].value=String(val)
 elements.students.oninput()
 assert.ok(elements.pilotResult.textContent.includes('190,00'))
 assert.equal(labParse('x | y\nbad\n猫 | cat').length,2)
 for(const id of ["labPairs","labTopic","labLang","ask","source","reply","labNext","labSpeak","labConfidence","labFeed"])document.getElementById(id)
 elements.labPairs.value='cat | gato\ndog | cão'
 elements.labTopic.value='Idiomas';elements.labLang.value='pt'
 labStart()
 for(const ans of ['gato','gato']){
  elements.labAnswer.value=ans;elements.labForm.onsubmit({preventDefault(){}});elements.labNext.onclick()
 }
 assert.match(elements.view.innerHTML,/1 de 2/)
 assert.equal(get('state.cards[1].errors'),1)
 assert.equal(get('state.cards[0].streak'),1)
 const profile=labProfile(get('state'))
 assert.throws(()=>labProfile({...profile,xp:'<img>'}))
 const pass='teste local 123',raw=new TextEncoder().encode(JSON.stringify(profile))
 const enc=await (await labCrypt(raw,pass)).arrayBuffer()
 assert.deepEqual(new Uint8Array(await labCrypt(enc,pass,true)),raw)
 await assert.rejects(labCrypt(enc,'outra frase 123',true))
 new Uint8Array(enc)[42]^=1;await assert.rejects(labCrypt(enc,pass,true))
 const w=new ArrayBuffer(3244),b=Buffer.from(w)
 b.write('RIFF');b.writeUInt32LE(3236,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(16000,24);b.writeUInt32LE(32000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(3200,40)
 assert.equal(labWav(w).rms,0);b.writeInt16LE(-32768,44);assert.equal(labWav(w).clipped,1)
 b.writeUInt16LE(2,22);assert.throws(()=>labWav(w));assert.throws(()=>labWav(w.slice(0,200)))
 elements.ask.value='custo';elements.source.value='O custo depende do tempo.';await labAI()
 assert.match(elements.reply.textContent,/Busca por regras/)
 console.log('OK: escopo, links, rotas, treino, simulador, cópia cifrada, integridade, WAV e fallback.')
}
testLab().catch(err=>{console.error(err);process.exitCode=1})
