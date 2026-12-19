import {test} from 'node:test';
import a from 'node:assert/strict';
import {missions,INTRO,DEADLINE,DAY,readRecord,awardRecord} from './missions.js';
const m=missions[DEADLINE], good='I will send the report on Friday.';
test('oito variantes, contrações e Unicode',()=>{
 for(const p of ['I will',"I'll",'I am going to',"I'm going to"])
  for(const d of ['on Friday','Friday'])a.equal(m.grade(p+' send the report '+d+'.')[0],true);
 a.equal(m.grade(' I’LL send  the report ON FRIDAY! ')[0],true);
});
test('dia, nome, objeto, negação e prazo incorretos',()=>{
 for(const s of ['', 'Thursday', 'I will send the report on Sunday','I will not send the report on Friday','I will send the report by Friday','I will send the report on Friday to Alex','I will send the invoice on Friday','I will send the report on Friday or Thursday','I will send the report next Friday'])a.equal(m.grade(s)[0],false,s);
 a.match(m.grade('I will send the report by Friday')[1],/até sexta/);
});
test('XP único por missão e revisão respeita 24 h',()=>{
 const t=10000, orig=awardRecord(null,DEADLINE,good,t);
 a.deepEqual(orig,{xp:25,at:t,reviewAt:null});
 a.equal(awardRecord(orig,DEADLINE,good,t+1),orig);
 a.equal(awardRecord(orig,DEADLINE,good,t+DAY-1,true),orig);
 a.equal(awardRecord(null,DEADLINE,good,t,true),null);
 a.equal(awardRecord(orig,DEADLINE,good,t+DAY,true).reviewAt,t+DAY);
 a.deepEqual(awardRecord(null,INTRO,'I am Alex',t),{xp:25,at:t,reviewAt:null});
});
test('rejeita estado inválido, não lê conta ou chaves livres',()=>{
 for(const s of [null,'{','{"xp":5000,"at":123}','{"xp":25,"at":"1"}'])a.equal(readRecord(s,DEADLINE),null);
 a.deepEqual(readRecord('{"xp":25,"at":1,"reviewAt":2,"token":"x"}',DEADLINE),{xp:25,at:1,reviewAt:null});
 a.equal(readRecord('{"xp":25,"at":1}','vozilha-v2'),null);
});
