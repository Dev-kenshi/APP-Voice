export const MISSION='primeira-apresentacao', XP=25;
export const phrase='My name is Alex.';
export const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]/g,' ').trim().replace(/\s+/g,' ');
export const correct=s=>['my name is alex',"my name's alex","i am alex","i'm alex"].includes(norm(s));
export const award=(progress,answer)=>correct(answer)?{...progress,[MISSION]:XP}:progress;
export const decode=s=>{try{return JSON.parse(s??'{}')?.[MISSION]===XP?{[MISSION]:XP}:{};}catch{return {};}};
export const move=(p,x,z,s)=>{const n=Math.hypot(x,z)||1,q={x:p.x+x/n*s,z:p.z+z/n*s};const r=Math.hypot(q.x,q.z);return r>8?{x:q.x*8/r,z:q.z*8/r}:q;};
