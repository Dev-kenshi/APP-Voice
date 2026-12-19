import {decode} from './logic.js';
import {missions,INTRO,DEADLINE,DAY,readRecord,awardRecord} from './missions.js';
const $=id=>document.getElementById(id);
const prefix='vozilha-ilha-v2:', records={}, oldKey='vozilha-ilha-v1';
let id=INTRO, reviewing=false, stopMic=()=>{};
let storage=true, child=false;
try{
 child=localStorage.getItem('vozilha-kids')==='true';
 for(const k of Object.keys(missions))records[k]=readRecord(localStorage.getItem(prefix+k),k);
 if(!records[INTRO]&&decode(localStorage.getItem(oldKey))[INTRO]===25){
  records[INTRO]={xp:25,at:Date.now(),reviewAt:null};localStorage.setItem(prefix+INTRO,JSON.stringify(records[INTRO]));
 }
}catch{storage=false;}
const display=()=>{
 $('xp').textContent=Object.values(records).reduce((s,r)=>s+(r?.xp??0),0)+' XP';
 const r=records[DEADLINE], due=r&&Date.now()-r.at>=DAY;
 $('review-state').hidden=id!==DEADLINE||!r;
 $('review-start').hidden=id!==DEADLINE||!due||!!r.reviewAt||reviewing;
 $('review-state').textContent=!r?'':r.reviewAt?'Revisão concluída.':due?'Revisão disponível. Tente sem consultar a dica.':'A revisão fica disponível 24 horas após o primeiro acerto.';
};
const open=()=>{$('mission').hidden=false;$('reveal').setAttribute('aria-expanded','true');$('answer').focus();};
const select=(next,review=false)=>{
 stopMic();id=next;reviewing=review;
 const m=missions[id];
 $('lua').textContent=m.title;$('question').textContent=m.question;
 if(id===DEADLINE)$('question').setAttribute('lang','en');else $('question').removeAttribute('lang');
 $('description').textContent=m.description??'';$('description').hidden=!m.description;
 $('hint').textContent=m.hint;$('translation').textContent=m.translation;
 $('hint-box').open=false;$('hint-box').hidden=review;
 $('clip').hidden=id!==DEADLINE||review;
 $('clip').open=false;
 $('answer').value='';$('result').textContent='';
 for(const [k,button] of [[INTRO,'choose-intro'],[DEADLINE,'choose-deadline']])$(button).setAttribute('aria-pressed',String(k===id));
 display();if(review)open();
};
$('reveal').onclick=open;window.addEventListener('lua:talk',open);
$('choose-intro').onclick=()=>select(INTRO);
$('choose-deadline').onclick=()=>select(DEADLINE);
$('review-start').onclick=()=>select(DEADLINE,true);
$('clip').addEventListener('toggle',()=>{
 const player=$('clip-player'), existing=player.querySelector('video');
 if(!$('clip').open){existing?.pause();return;}
 if(existing)return;
 const video=document.createElement('video'); video.controls=true;video.preload='none';video.playsInline=true;
 video.setAttribute('aria-label','Cena curta: prazo do relatório');
 video.src='./vozilha-deadline.mp4';video.poster='./vozilha-deadline-poster.png';
 const track=document.createElement('track');track.kind='captions';track.srclang='pt';track.label='Transcrição em português';track.src='./vozilha-deadline.vtt';video.append(track);
 video.addEventListener('error',()=>{player.textContent='Vídeo indisponível. Leia a transcrição abaixo.';},{once:true});
 player.append(video);
});
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const [pass,feedback]=missions[id].grade($('answer').value);
 if(!pass){$('result').textContent=feedback;$('hint-box').hidden=false;return;}
 const before=records[id], next=awardRecord(before,id,$('answer').value,Date.now(),reviewing);
 if(next&&next!==before){
  records[id]=next;
  try{localStorage.setItem(prefix+id,JSON.stringify(next));}catch{storage=false;}
 }
 $('result').textContent=feedback+(reviewing?' Revisão registrada, sem XP extra.':before?' XP já recebido.':' Você ganhou 25 XP.');
 if(!storage)$('result').textContent+=' O navegador não permitiu salvar neste dispositivo.';
 reviewing=false;display();
};
window.addEventListener('storage',e=>{
 if(e.key?.startsWith(prefix)){const k=e.key.slice(prefix.length);if(Object.hasOwn(missions,k)){records[k]=readRecord(e.newValue,k);display();}}
});
display();
let stream,ctx,raf,session=0,timeout;
const btn=$('voice'),status=$('voice-status'),level=$('level');
const stop=(msg='Microfone desligado.')=>{++session;clearTimeout(timeout);cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());stream=null;ctx?.close().catch(()=>{});ctx=null;level.hidden=true;btn.textContent='🎙 Ativar microfone para praticar';status.textContent=msg;};
btn.onclick=async()=>{if(stream){stop();return;}if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext){status.textContent='Microfone indisponível aqui. Use o campo de texto.';return;}const n=++session;btn.disabled=true;try{const input=await navigator.mediaDevices.getUserMedia({audio:true,video:false});if(n!==session){input.getTracks().forEach(t=>t.stop());return;}stream=input;timeout=setTimeout(()=>stop(),30000);btn.disabled=false;btn.textContent='Desligar microfone';ctx=new AudioContext();const a=ctx.createAnalyser(),buf=new Uint8Array(256);a.fftSize=256;ctx.createMediaStreamSource(stream).connect(a);await ctx.resume();if(n!==session)return;level.hidden=false;btn.textContent='Desligar microfone';status.textContent='Microfone ligado por até 30 segundos. Fale a frase e depois valide pelo texto.';const tick=()=>{a.getByteTimeDomainData(buf);level.value=Math.min(1,4*Math.sqrt(buf.reduce((s,b)=>s+((b-128)/128)**2,0)/buf.length));raf=requestAnimationFrame(tick);};tick();}catch{if(n===session)stop('Não foi possível ativar o microfone. Use o campo de texto.');}finally{btn.disabled=false;}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',()=>stop());
stopMic=stop;
if(child){
 document.querySelector('main').replaceChildren(Object.assign(document.createElement('p'),{textContent:'Este laboratório é um piloto para adultos. Volte aos jogos do Vozilha.'}));
}else if(!new URLSearchParams(location.search).has('sem3d'))import('./scene.js').then(m=>m.init($('view'),$('controls'),$('mapnote'))).catch(()=>{$('mapnote').textContent='3D indisponível. A missão da Lua continua ao lado.';});
