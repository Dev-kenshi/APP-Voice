import * as T from 'three';
import {move} from './logic.js';
export function init(el,controls,note){
const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,8,-8,.1,100);
const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});gl.setClearColor(0,0);gl.setPixelRatio(Math.min(1.5,devicePixelRatio));
gl.domElement.setAttribute('aria-label','Mapa 3D da ilha. Use as setas ou os botões de direção.');gl.domElement.setAttribute('role','region');gl.domElement.tabIndex=0;gl.domElement.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight W A S D Enter Space');el.replaceChildren(gl.domElement);controls.hidden=false;
scene.add(new T.HemisphereLight(0xffe9d4,0x79839f,2.2));const sun=new T.DirectionalLight(0xffdcab,2);sun.position.set(-5,10,-4);scene.add(sun);
const C=(r1,r2,h,k=12)=>new T.CylinderGeometry(r1,r2,h,k), S=(r,k=10)=>new T.SphereGeometry(r,k,6), B=(w,h,d)=>new T.BoxGeometry(w,h,d);
function mesh(shape,color,x,y,z,p=scene){const m=new T.Mesh(shape,new T.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);p.add(m);return m;}
mesh(C(9,7,2,18),0x84677e,0,-1.27,0);
mesh(C(8.55,9,.6,18),0xffba78,0,-.38,0);
mesh(C(7.95,8.55,.25,18),0x76b38b,0,-.035,0);
for(let i=0;i<13;i++){const a=(i+1)*2.39996,r=i%2?6.5:7.1,x=r*Math.cos(a),z=r*Math.sin(a);mesh(C(.12,.22,1),0x886054,x,.5,z);mesh(C(0,.82,1.8,6),i%3?0x397673:0x487082,x,1.65,z);}
for(let i=0;i<20;i++){const a=i*.31,r=9.3+(i%4)*.45;const w=mesh(B(.6,.02,.06),0x96dcd3,r*Math.cos(a),-.6,r*Math.sin(a));w.rotation.y=a;}
for(let i=0;i<11;i++)mesh(C(.31,.36,.05,7),0xf1d3a0,Math.sin(i/2)*.8,.12,4-i*.65);
const shrine=new T.Group();shrine.position.set(0,0,-5.6);scene.add(shrine);
mesh(B(3,.2,1.9),0xbde0db,0,.16,0,shrine);for(const x of [-1.15,1.15])mesh(B(.27,2.3,.28),0xdfcfbd,x,1.3,0,shrine);
mesh(B(2.8,.24,.45),0xffbf82,0,2.4,0,shrine);mesh(new T.OctahedronGeometry(.43),0x9ff4f0,0,2.9,0,shrine);
const fox=new T.Group();fox.position.set(0,0,-2.5);scene.add(fox);mesh(S(.47),0xee8251,0,.5,0,fox);mesh(S(.37),0xff965a,0,.98,.25,fox);mesh(S(.23),0xffdab2,0,.86,.49,fox);
for(const x of [-.22,.22]){mesh(C(0,.14,.36,3),0xe97950,x,1.36,.18,fox);mesh(S(.032),0x282032,x*.72,1.02,.55,fox);}mesh(S(.075),0x282032,0,.9,.685,fox);const tail=mesh(S(.29),0xffa465,.48,.53,-.22,fox);tail.scale.set(1.9,.6,.72);tail.rotation.z=.5;
mesh(C(1,1,.07),0xffcf73,0,.135,-2.5);
const player=new T.Group();scene.add(player);mesh(C(.33,.40,.57,8),0x542f91,0,.38,0,player);mesh(S(.27),0xf4d3ba,0,.92,0,player);mesh(S(.29),0x242148,0,1.05,-.03,player);mesh(B(.36,.28,.2),0x8b69d9,0,.48,-.34,player);
let p={x:0,z:4.5},previous=null,near=false,frame=null,touch=null,lost=false;
const keys=new Set(), dirs={'ArrowUp':[0,-1],w:[0,-1], 'ArrowDown':[0,1],s:[0,1], 'ArrowLeft':[-1,0],a:[-1,0], 'ArrowRight':[1,0],d:[1,0]};
const talk=()=>window.dispatchEvent(new Event('lua:talk'));
function requestDraw(){if(!lost&&!document.hidden&&frame===null)frame=requestAnimationFrame(draw);}
function clearInput(){keys.clear();touch=null;previous=null;}
function cancelDraw(){if(frame!==null)cancelAnimationFrame(frame);frame=null;previous=null;}
gl.domElement.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const key=e.key.toLowerCase().length===1?e.key.toLowerCase():e.key;if(dirs[key]){e.preventDefault();keys.add(key);requestDraw();}if(near&&(key==='Enter'||key===' ')&&!e.repeat){e.preventDefault();talk();}});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
gl.domElement.addEventListener('blur',()=>{keys.clear();previous=null;});
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();cancelDraw();}else requestDraw();});
for(const b of controls.querySelectorAll('button')){
const d=b.dataset.dir.split(',').map(Number);
b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;b.setPointerCapture(e.pointerId);touch={id:e.pointerId,d};requestDraw();};
b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{if(touch?.id===e.pointerId)touch=null;};
b.onclick=e=>{if(e.detail===0){p=move(p,...d,.6);player.rotation.y=Math.atan2(...d);requestDraw();}};
}
const npc=document.createElement('button');npc.textContent='Conversar com Lua';npc.className='secondary';npc.hidden=true;npc.onclick=talk;note.after(npc);npc.style.margin='0 15px 12px';
const hint=document.createElement('span');hint.setAttribute('role','status');hint.hidden=true;note.after(hint);
const resize=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h||lost)return;const r=w/h,S=10;camera.left=-S*Math.max(1,r);camera.right=-camera.left;camera.top=S*Math.max(1,1/r);camera.bottom=-camera.top;camera.updateProjectionMatrix();gl.setSize(w,h,false);requestDraw();});resize.observe(el);
note.textContent='Selecione o mapa e use as setas ou WASD. Aproxime-se do círculo dourado e pressione Enter para falar com a Lua.';
camera.position.set(0,16,14);camera.lookAt(0,0,0);
function draw(t){frame=null;const dt=previous===null?1/60:Math.min(.045,(t-previous)/1000);previous=t;
let [x,z]=touch?.d??[0,0];for(const k of keys){const d=dirs[k];x+=d[0];z+=d[1];}if(x||z){p=move(p,x,z,5*dt);player.rotation.y=Math.atan2(x,z);}
const nextNear=Math.hypot(p.x,p.z+2.5)<1.6;
if(nextNear!==near){near=nextNear;npc.hidden=!near;hint.hidden=false;hint.textContent=near?'Lua está por perto. Pressione Enter no mapa ou use o botão conversar.':'Você se afastou da Lua.';}
player.position.set(p.x,0,p.z);gl.render(scene,camera);
if(keys.size||touch)requestDraw();else previous=null;
}
gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelDraw();resize.disconnect();el.textContent='Mapa 3D indisponível';controls.hidden=true;npc.hidden=true;hint.hidden=true;note.textContent='Continue pela missão da Lua.';});
requestDraw();
}
