import {test} from 'node:test';import assert from 'node:assert/strict';
import {correct,award,decode,move,MISSION} from './logic.js';
test('aceita as duas construções e contrações',()=>{for(const a of ['  My name    is Alex!!!','I’m Alex.','I am Alex',"My name's Alex"])assert.equal(correct(a),true);});
test('rejeita outro nome, frase incompleta e negação',()=>{for(const a of ['Alex','I am Bob','I am not Alex',''])assert.equal(correct(a),false);});
test('XP uma vez e resposta errada não altera o estado',()=>{const p=award({},'I am Alex');assert.equal(p[MISSION],25);assert.deepEqual(award(p,'My name is Alex'),p);assert.equal(award(p,'Alex'),p);});
test('persistência tolera dados inválidos',()=>{for(const v of [null,'null','{','{"primeira-apresentacao":3000}'])assert.deepEqual(decode(v),{});assert.equal(decode(JSON.stringify(award({},'I am Alex')))[MISSION],25);});
test('movimento normalizado e limitado à ilha',()=>{const d=move({x:0,z:0},1,1,1);assert.ok(Math.abs(Math.hypot(d.x,d.z)-1)<.000001);assert.equal(move({x:7.9,z:0},1,0,1).x,8);});
