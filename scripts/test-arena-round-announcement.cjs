const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync('apps/web/arena.html','utf8');
const draw=source.slice(source.indexOf('function draw('),source.indexOf('function signals('));
assert.match(source, /id="roundNotice"[^>]+role="status"[^>]+aria-atomic="true"/);
const log=[];
let announcement='';
const heading={focus(){}};
const elements={
  roundNotice:{get textContent(){return announcement},set textContent(v){announcement=v;log.push(v)}},
  board:{querySelector(){return heading}}, notice:{},
};
const ctx={state:null,selection:null,$:id=>elements[id],
 document:{activeElement:{id:''}},window:{scrollTo(){}},showBoard(){},
 signals(){},ping(){},progress(){},home(){},review(){return ''},escapeText:s=>s,
 modes:{solo:'Treino'},topics:{demo:'Demo'},names:['Você','Outro'],
 rules:{solo:'Regras'},profile:{history:[]}};
const run=vm.runInNewContext('('+draw+')',ctx);
const q={prompt:'Enunciado',options:['A','B']};
const initial={status:'playing',mode:'solo',topic:'demo',question:q,feedback:[],me:0,
 scores:[0,0],round:1,total:2,answered:[],rematch:[],matchId:'A'};
run({...initial,status:'waiting',question:null,code:'DEMO'});
run(initial);
run({...initial,answered:[true]});
const feedback={choices:[0,1],correct:0};
const next={...initial,round:2,feedback:[feedback]};
run(next); run(next);
const done={...next,status:'done',question:null,feedback:[feedback,feedback]};
run(done); run(done);
run({...initial,matchId:'B'});
assert.deepEqual(log,['Rodada 1 de 2','Rodada 2 de 2','','Rodada 1 de 2']);
console.log('OK: anúncio no início, avanço e nova partida; sem repetição em polling.');
