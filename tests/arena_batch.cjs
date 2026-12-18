// Controles GAME em Node: executa o JS da Arena, com DOM, relógio e serviços simulados.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync('apps/web/arena.html','utf8');
const script=html.split('<script>').at(-1).split('</script>')[0];
const practiceBank=fs.readFileSync('apps/web/arena-pratica.js','utf8');
const state=(extra={})=>({status:'playing',mode:'duelo',topic:'ingles',me:0,round:1,total:5,
  question:{prompt:'Questão',options:['A','B']},feedback:[],scores:[0,0],
  answered:[false,false],rematch:[false,false],matchId:'ctx',signals:[],...extra});

function fixture(db=new Map(),live=false){
 const nodes=new Map(), sent=[], jobs=new Map();
 let response, tones=0, time=1000, sequence=0;
 const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 const element=(id='')=>({id,dataset:{rooms:'on'},value:id==='topic'?'ingles':'duelo',
  textContent:'',innerHTML:'',setAttribute(n,v){this[n]=v},focus(){document.activeElement=this},
  addEventListener(event,cb){this[event]=cb},querySelector:()=>element(),replaceChildren(){this.innerHTML=''}});
 const el=id=>{
  if(id==='signals'&&!nodes.get('board')?.innerHTML.includes('id="signals"'))return null;
  if(!nodes.has(id))nodes.set(id,element(id));
  return nodes.get(id);
 };
 const document={getElementById:el,documentElement:element(),activeElement:element(),hidden:false};
 class AudioContext{
  resume(){return Promise.resolve()}
  createOscillator(){return {frequency:{setValueAtTime(){}},connect:n=>n,start:()=>tones++,stop(){}}}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
 }
 const context=vm.createContext({window:{addEventListener(){},scrollTo(){}},document,AudioContext,AbortController,
  localStorage:store,sessionStorage:store,Date:{now:()=>time},clearInterval(){},
  setTimeout(fn,delay){jobs.set(++sequence,{fn,at:time+delay});return sequence},clearTimeout(id){jobs.delete(id)},
  fetch:async(_,r)=>{sent.push(JSON.parse(r.body));return {ok:true,json:async()=>response}}
 });
 vm.runInContext(practiceBank+'\n'+script+'\n;globalThis.arena={api,draw,practice,answer,get state(){return state},get profile(){return profile},useLive(v){liveOk=v}}',context);
 const app=context.arena;
 app.useLive(live);
 return {app,el,db,sent,get tones(){return tones}, reply(next){response=next},tick(dt){time+=dt},
  async advance(dt){
   const until=time+dt;
   for(;;){
    const next=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];
    if(!next||next[1].at>until)break;
    const [id,job]=next;jobs.delete(id);time=job.at;await job.fn();
   }
   time=until;
  },
  async press(dataset={},id=''){
   await el('board').click({target:{closest:()=>({dataset,id})}});
   await new Promise(setImmediate);
  }
 };
}
async function main(){
 const out={};
 function solo(step){
  const f=fixture();
  f.app.practice();
  for(let i=0;i<5;i++){
   f.tick(step);
   f.app.answer(f.app.state.question.answer);
  }
  return JSON.parse(JSON.stringify(f.app.profile.skills.ingles));
 }
 assert.deepEqual(solo(5),{hits:5,total:5,best:5});
 assert.deepEqual(solo(15000),{hits:5,total:5,best:5});
 out[56]=true;

 const f=fixture();
 const fixtureToken='fixture-arena-player';
 f.reply(state({code:'TEST56',token:fixtureToken}));
 await f.app.api('create',{topic:'ingles',mode:'duelo'});
 for(const [i,phrase] of ['Boa!','Vamos lá!','Obrigado!','Boa partida!'].entries()){
  assert.ok(f.el('board').innerHTML.includes('data-signal="'+i+'">'+phrase+'</button>'));
  f.reply(state({signals:[{player:0,signal:i}]}));
  await f.press({signal:String(i)});
  assert.equal(f.sent.at(-1).action,'signal');
  assert.equal(f.sent.at(-1).signal,i);
  assert.equal(f.el('signals').textContent,'Raposa · '+phrase);
 }
 out[116]=true;
 f.app.draw(state({signals:[{player:1,signal:0}]}));
 assert.equal(f.el('signals').textContent,'Coruja · Boa!');
 await f.press({},'mute');
 assert.equal(f.el('signals'),null);
 assert.match(f.el('board').innerHTML,/aria-pressed="true">Ativar sinais/);
 f.reply(state({answered:[true,false],signals:[{player:1,signal:1}]}));
 await f.press({choice:'0'});
 assert.equal(f.sent.at(-1).action,'answer');
 assert.equal(f.sent.at(-1).choice,0);
 assert.match(f.el('board').innerHTML,/Resposta enviada\. Esperando Coruja/);
 assert.equal(f.el('signals'),null);
 out[120]=out[156]=true;

 const audioDb=new Map([['voz.arena.sound','true']]);
 const audio=fixture(audioDb);
 audio.el('sound').click();
 assert.equal(audioDb.get('voz.arena.sound'),'false');
 const reloaded=fixture(audioDb);
 assert.equal(reloaded.el('sound').textContent,'Sem som');
 assert.equal(reloaded.el('sound')['aria-pressed'],'false');
 reloaded.app.practice();
 reloaded.app.answer(reloaded.app.state.question.answer);
 assert.equal(reloaded.tones,0);
 reloaded.el('sound').click();
 assert.equal(reloaded.tones,1); // controle positivo do WebAudio simulado
 out[162]=true;

 async function count(status,live){
  const p=fixture(new Map(),live);
  const feedback=Array.from({length:5},()=>({prompt:'Questão',explanation:'Explicação',choices:['A','B'],correct:'A'}));
  p.reply(state({status,code:'TEST90',token:'poll-test',feedback:status==='done'?feedback:[]}));
  await p.app.api('create',{topic:'ingles',mode:'duelo'});
  await p.advance(60000);
  return p.sent.filter(p=>p.action==='state').length;
 }
 assert.deepEqual(await Promise.all([count('done',false),count('done',true),count('playing',false)]),[24,4,50]);
 out[186]=true;

 const app=fs.readFileSync('apps/web/app.js','utf8');
 const sync=app.slice(app.indexOf('function vaultDirty'),app.indexOf('async function account'));
 const requests=[], profile={cards:[{q:'Pergunta sintética',a:'Resposta sintética'}]};
 assert.equal(JSON.parse(f.db.get('voz.arena.session')).token,fixtureToken);
 const save=new Function('api','state','sessionStorage','el','note',
  'let vault={auto:true,pending:null,client:"vault-test",version:1};\n'+sync+'\nreturn ()=>vaultSync(true);');
 await save(async(action,body)=>{requests.push({action,body});return {version:2}},profile,
  {getItem:k=>f.db.get(k)},()=>({}),()=>{})();
 assert.equal(requests.length,1);
 assert.equal(requests[0].action,'save');
 assert.deepEqual(requests[0].body.profile,profile);
 assert.ok(!JSON.stringify(requests).includes(fixtureToken));
 out[200]=true;
 console.log(JSON.stringify(out));
}
main().catch(e=>{console.error(e);process.exitCode=1});
