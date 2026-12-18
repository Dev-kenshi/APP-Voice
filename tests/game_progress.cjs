// Executa a função real da Arena com armazenamento e relógio simulados.
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('apps/web/arena.html','utf8');
const start = html.indexOf('let profile=');
const source = html.slice(start,html.indexOf("$('resetStats').addEventListener",start));
const ui = {stats:{},history:{}};
let stored, now = 1000;
function openProfile(){
  const context = {
    Date:{now:()=>now}, topics:{ingles:'Inglês',logica:'Lógica'}, modes:{duelo:'Duelo'},
    $:id=>ui[id], read:(key,fallback)=>stored ? JSON.parse(stored) : fallback,
    save:(key,value)=>{stored=JSON.stringify(value)}
  };
  vm.runInNewContext(source,context);
  return context.progress;
}
const play = openProfile();
const game = (matchId,hits,topic='ingles')=>({matchId,me:0,topic,mode:'duelo',total:5,scores:[hits,0]});
play(game('a',5));
play(game('b',4));
const before = ui.stats.textContent.includes('Nível 1  ·  90 XP');
const last = game('c',1,'logica');
play(last);
const boundary = before && ui.stats.textContent.includes('Nível 2  ·  100 XP');
const profile = JSON.parse(stored);
const split = profile.skills.ingles.hits===9 && profile.skills.ingles.total===10 &&
  profile.skills.logica.hits===1 && profile.skills.logica.total===5;
const snapshot = stored;
play(last);
const unique = stored===snapshot && profile.history.length===3 && profile.games===3;
now+=30*86400000;
openProfile();
const held = ui.stats.textContent.includes('Nível 2  ·  100 XP');
const resumed = openProfile();
resumed({...game('solo',5),mode:'solo'});
const solo = JSON.parse(stored);
resumed({...game('lost',0),scores:[0,5]});
const lost = JSON.parse(stored);
const preserved = solo.xp===lost.xp && solo.skills.ingles.hits===lost.skills.ingles.hits &&
  lost.history.some(h=>h.id==='solo:0' && h.hits===5);
const best = lost.skills.ingles.best===5 && ui.history.innerHTML.includes('Recorde: 5/5');
for(let n=0;n<4;n++)resumed(game('extra'+n,5));
resumed(game('final',2));
const carry = ui.stats.textContent.includes('Nível 4  ·  370 XP') && ui.history.innerHTML.includes('max="100" value="70"');
console.log(JSON.stringify([held,boundary,unique,split,preserved,best,carry]));
