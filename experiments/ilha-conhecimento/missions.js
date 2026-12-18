import {correct as introCorrect, MISSION} from './logic.js';
export const INTRO=MISSION, DEADLINE='en-work-report-friday', DAY=86400000;
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ');
export const missions={
 [INTRO]:{title:'Sua primeira fala',question:'Imagine que seu nome é Alex. Como você se apresentaria em inglês?',hint:'My name is Alex.',translation:'Meu nome é Alex.',xp:25,grade:s=>introCorrect(s)?[true,'Você se apresentou em inglês.']:[false,'Inclua seu nome e a estrutura “My name is” ou “I am”.']},
 [DEADLINE]:{title:'Confirme o dia do envio',question:'When will you send the report?',description:'Confirme em inglês que você vai enviar o relatório na sexta-feira, não antes.',hint:'I’ll send the report on Friday.',translation:'Vou enviar o relatório na sexta-feira.',xp:25,grade(value){
  const s=normalize(value);
  if(/^(i will|i'll|i am going to|i'm going to) send the report (on )?friday$/.test(s))return [true,'Você confirmou sexta-feira. “I’ll” é a forma curta de “I will”.'];
  if(/\bby friday\b/.test(s))return [false,'“By Friday” significa “até sexta”. Para confirmar que vai ser na sexta, use “on Friday”.'];
  if(/\b(monday|tuesday|wednesday|thursday|saturday|sunday|tomorrow|today|yesterday)\b/.test(s))return [false,'O dia combinado é sexta-feira: “on Friday”.'];
  return [false,'Confirme três partes: você vai enviar, o item é o relatório e o dia é sexta-feira.'];
 }}
};
export function readRecord(raw,id){
 if(!Object.hasOwn(missions,id))return null;
 try{
  const p=JSON.parse(raw);
  if(!p||p.xp!==missions[id].xp||!Number.isSafeInteger(p.at)||p.at<1)return null;
  return {xp:p.xp,at:p.at,reviewAt:Number.isSafeInteger(p.reviewAt)&&p.reviewAt-p.at>=DAY?p.reviewAt:null};
 }catch{return null;}
}
export function awardRecord(prev,id,answer,now,review=false){
 if(!Object.hasOwn(missions,id)||!missions[id].grade(answer)[0])return prev;
 if(!prev)return review?null:{xp:missions[id].xp,at:now,reviewAt:null};
 if(review&&id===DEADLINE&&now-prev.at>=DAY&&!prev.reviewAt)return {...prev,reviewAt:now};
 return prev;
}
