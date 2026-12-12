const c=document.querySelector('canvas').getContext('2d')
let seed=12,R=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function disc(x,y,r,k){for(let j=-r;j<=r;j++){let d=Math.round(Math.sqrt(r*r-j*j));box(x-d,y+j,2*d+1,1,k)}}
let g=c.createLinearGradient(0,0,0,290)
;['#18163e','#383181','#9657ba','#ff817f','#ffca7c','#8557af','#343775','#161637'].forEach((k,i)=>g.addColorStop(i/7,k))
box(0,0,640,290,g)
for(let i=0;i<195;i++){let x=R()*640,y=R()*107;box(x,y,1,1,'#ffeabc');if(i%10==0){box(x-2,y,5,1,'#ffeca3');box(x,y-2,1,5,'#fff')}}
for(let i=0;i<40;i++){let x=R()*650,y=66+R()*86;for(let j=0;j<9;j++)box(x+R()*44,y+R()*6,3+R()*44,1+R()*2,'#ffadab55')}
for(let r=68;r>33;r-=5)disc(463,131,r,'#ffb96419')
disc(463,131,33,'#fff5ae')
for(let j=0;j<3;j++)for(let x=0;x<640;x++){
let h=(Math.sin(x/21+j*4)*10+Math.sin(x/7)*3+Math.sin(x/43)*9+24+R()*2)*(Math.min(1,Math.abs(x-463)/90))
box(x,164-h+j*6,1,h+1,['#ba5c9b','#734997','#473579'][j])}
for(let i=0;i<1860;i++){let x=R()*640,y=176+R()*110;box(x,y,R()*13+1,1,Math.abs(x-460)<(R()*42+4)?'#ffdf8db0':R()<.5?'#ff95bf66':'#5759ad')}
const ink='#191639'
function tree(x,y,h){box(x-1,y-h,2,h,ink);for(let i=0;i<h*.88;i++){let w=i*.26*(.55+(i%8)/17)+R()*2;box(x-w,y-h+i,w*2,1,ink)}}
for(let x=492;x<640;x++){let h=Math.max(1,32-Math.abs(555-x)*.48+R()*3);box(x,194-h,1,h,ink);box(x,194-h,1,2,'#904d88');if(R()<.16)tree(x,197-h,R()*36)}
for(let i=0;i<40;i++){box(543-i*.12,125+i,13+i*.24,1,i%22<11?'#fff0ba':'#f15c56');box(551,125+i,6+i*.12,1,'#59346499')}
box(538,123,23,3,ink);box(542,113,15,10,ink);box(544,115,11,8,'#ffed77');box(549,113,1,10,ink)
for(let i=0;i<9;i++)box(549-i,105+i,2*i+2,1,ink)
box(549,99,1,10,ink);disc(549,99,1,'#fff')
for(let i=0;i<100;i++)box(541-i,116-i*.21,1,5+i*.36,'#fff7aa38')
for(let x=0;x<640;x++){let y=238-18*Math.sin(x/46)-7*Math.cos(x/21)+R()*5;box(x,y,1,290-y,ink);box(x,y,1,2+R()*5,'#493070');if((x<345||x>555)&&R()<.14)tree(x,y+9,12+R()*62)}
for(let i=0;i<17;i++)tree(598+R()*44,246,40+R()*106)
function sprite(x,y,s,rows){rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!='.')box(x+i*s,y+j*s,s,s,({k:'#161433',o:'#ff803c',a:'#ffbd54',w:'#fff2c8',r:'#bd4336',p:'#7467d9',t:'#55e2cd'})[v])}))}
sprite(369,154,4,[
'.........kk....kk........','.........kakkkkak........','.........kaoaaook........','........koooaooook.......','.......kooooooooook......','.......kowwkowwkwwkk.....','.......kwwwkwwwkwwk......','........kwwwwkkwwk.......','...kk....krwwwwwk........','..kwwk..kttttttttk.......','.kwwwk.kptkkttkkok.......','.kwwok.kppkoowwkok.......','.koaookkppkowwwwkk.......','.koooorkkkkowwwwk........','..kooorrrrkoowwok........','...kroooookrowwok........','....kkrrrrkrokrok........','......kkkkkkkkkkk........'])
for(let i=0;i<44;i++){let x=335+R()*240,y=228+R()*57;box(x,y,1,2,'#e79062');if(i%4==0)disc(x,y,3,'#ffb53d33')}
for(let [x,y] of [[395,96],[407,90],[423,99]]){box(x,y,3,1,ink);box(x+3,y+1,2,1,ink);box(x+5,y,3,1,ink)}
