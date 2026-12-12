const clean=s=>String(s).normalize('NFC').trim().toLowerCase().replace(/[’]/g,"'").replace(/[.?!。]+$/,'').replace(/\s+/g,' ')
const day=86400000
function schedule(c,ok,sec,confidence,prior=0,now=Date.now()){
 const errors=(c.errors||0)+Number(!ok),streak=ok?(c.streak||0)+1:0
 const factor=(sec>30?.7:1)*(confidence<3?.75:1)*(1+prior*.08)/(1+Math.min(4,errors)*.12)
 const wait=ok?Math.max(1,Math.round(Math.min(60,2**(streak-1)*factor)))*day:600000
 return {...c,errors,streak,confidence,seconds:sec,due:now+wait}
}
function pick(cards,topic,now=Date.now()){
 return cards.filter(x=>!topic||x.topic===topic).filter(x=>!x.due||x.due<=now).sort((a,b)=>(b.errors||0)-(a.errors||0)||(a.due||0)-(b.due||0))
}
function localTutor(source,q,mode){
 let terms=clean(q).split(/\s+/).filter(t=>t.length>2)
 let lines=source.split(/[\n.!?]+/).map((s,i)=>({s,i,score:terms.filter(t=>clean(s).includes(t)).length})).filter(l=>l.score).sort((a,b)=>b.score-a.score)
 let hints=['Explique a regra em uma frase e dê um exemplo.','Qual pequena entrega prova que você consegue fazer isso?','Resolva sem olhar a fonte e confira duas condições.','Responda em outro idioma e faça uma pergunta.','Conte uma situação, sua decisão e o resultado medido.','Quem publicou essa afirmação e quando? Encontre uma segunda fonte.','Qual premissa mudaria sua conclusão?','Explique a uma criança sem repetir termos técnicos.','Mostre um teste que falhou e a correção.','Refaça amanhã sem consultar o tutor.']
 return (lines.length?'Trecho '+(lines[0].i+1)+' da sua fonte • '+lines[0].s.trim().slice(0,450):'Sem trecho correspondente. Ainda não consigo confirmar essa resposta.')+'\n\n'+hints[mode]
}
if(typeof module!=='undefined')module.exports={clean,schedule,pick,localTutor}
