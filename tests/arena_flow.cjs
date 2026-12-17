// Dois contextos JS, DOM mínimo em memória e servidor HTTP real de teste.
const vm=require('node:vm'), assert=require('node:assert/strict');
const base='http://127.0.0.1:8376';
async function run(){
 const get=async path=>{const res=await fetch(base+path);assert.equal(res.status,200);return res.text()};
 const html=await get('/arena.html'),bank=await get('/arena-pratica.js');
 assert.match(await get('/atlas.js'),/arena\.html/);
 new vm.Script((await get('/ilhas.html')).split('<script>')[1].split('</script>')[0]);
 function player(){
  const nodes={}, noop=()=>{},node=id=>nodes[id]??={id,value:id==='topic'?'ingles':'duelo',addEventListener:noop,setAttribute:noop,focus:noop,querySelector:node};
  const ctx=vm.createContext({document:{getElementById:node,documentElement:{dataset:{rooms:html.includes('data-rooms="on"')?'on':'off'}},activeElement:{id:''}},addEventListener:noop,scrollTo:noop,AbortController,setTimeout:noop,clearTimeout:noop,clearInterval:noop,fetch:(path,args)=>fetch(base+path,args)});
  ctx.window=ctx;
  const play=code=>vm.runInContext(code,ctx);
  play(bank);play(html.split('<script>')[1].split('</script>')[0]);
  return play;
 }
 for(const mode of ['duelo','dupla']){
  const a=player(),b=player();
  await a("api('create',{topic:'ingles',mode:'"+mode+"'})");
  const code=a("state.code");assert.equal(a('state.status'),'waiting');
  await b("api('join',{code:'"+code+"'})");await a("api('state')");
  await a("api('signal',{signal:0})");await b("api('state')");assert.equal(b("state.signals.length"),1);
  for(let i=1;i<=5;i++){
   assert.equal(a('state.round'),i);assert.equal(a('state.question.prompt'),b('state.question.prompt'));
   await a("answer(0)");assert.equal(a('state.feedback.length'),i-1);
   await b("answer(1)");await a("api('state')");assert.equal(a("state.feedback.length"),i);
  }
  assert.equal(a("state.status"),'done');assert.equal(b("profile.games"),1);
  assert.equal(a('profile.xp'),a('state.scores[0]')*10);
  await a("api('rematch',{matchId:state.matchId})");await b("api('rematch',{matchId:state.matchId})");await a("api('state')");
  assert.equal(a('state.round'),1);assert.equal(a('state.status'),'playing');
  await b("api('leave')");await a("api('state')");assert.equal(a('session'),null);
 }
 console.log('OK • duelo, dupla, sinais, cinco rodadas, XP, revanche e saída');
}
run().catch(e=>{console.error(e);process.exitCode=1});
