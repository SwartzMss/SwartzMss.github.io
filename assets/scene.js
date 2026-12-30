function landscape(c){
c.width=360;c.height=156
let g=c.getContext('2d'),seed=846,r=()=> (seed=seed*16807%2147483647)/2147483647,
box=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
box(0,0,360,156,'#d7f4ed')
for(let i=0;i<34;i++){
let x=r()*360,y=r()*62
for(let j=0;j<6;j++)box(x+r()*26,y-r()*4,6+Math.floor(r()*24),2+Math.floor(r()*4),'#f7fff5')}
for(let y=-16;y<=16;y++){let w=Math.round(Math.sqrt(256-y*y));box(236-w,36+y,w*2,1,'#ffce75')}
function ridge(points,col,shade){
let d=0
for(let j=1;j<points.length;j++){
let [a,b]=points[j-1],[e,f]=points[j]
for(let x=a;x<e;x++){
d=d*.79+r()*3-1.5
let y=b+(f-b)*(x-a)/(e-a)+d
box(x,y,1,120,col)
if(f>b)box(x,y,1,Math.floor((x-a)*.75+r()*6),shade)
}}}
ridge([[0,85],[95,59],[126,70],[172,37],[192,56],[210,44],[252,78],[312,31],[360,70]],'#9fd8cb','#85c6bb')
ridge([[0,99],[117,68],[157,83],[190,66],[235,91],[286,64],[360,48]],'#63b6a3','#54a797')
function pine(x,y,h,k){
box(x,y-h,1,h,k)
for(let j=2;j<h-2;j++){let w=Math.floor(j*.19*(.65+r()*.5));box(x-w,y-h+j,2*w+1,1,k)}}
for(let x=0;x<360;x++){let y=87+Math.sin(x/28)*7;box(x,y,1,32,'#348d79');if(r()<.6)pine(x,y+3,5+r()*14,'#348d79')}
box(0,97,360,60,'#89d7c6')
for(let j=0;j<350;j++)box(r()*360,97+r()*58,Math.floor(r()*20+1),1,r()<.5?'#b4eee0':'#63bdaf')
for(let j=0;j<28;j++)box(233+r()*j-j/2,97+j,Math.floor(r()*11+2),1,'#fff2ae')
ridge([[0,98],[120,103],[165,124],[210,157],[247,128],[280,113],[335,100],[360,79]],'#206558','#195648')
for(let j=0;j<80;j++){let x=r()*360;if(x<155||x>303)pine(x,x<155?113+x/12:120,12+r()*49,'#185749')}
box(264,105,34,16,'#995136');box(264,105,14,16,'#ed9d54');box(289,91,4,10,'#623931')
for(let j=0;j<15;j++){box(271-j,92+j,23+j*2,1,'#61342d');box(273+j,92+j,19,1,j%3?'#d75730':'#f67b3a');if(j>2)box(274-j,92+j,2*j-5,1,'#ed9d54')}
box(269,110,5,11,'#603b31');for(let x of [281,289])box(x,110,5,6,'#ffdf79')
for(let j=0;j<8;j++)box(290+Math.sin(j)*2,88-j*2,3+j,2,'#edfff3')
for(let x=240;x<360;x++)box(x,122+Math.sin(x/6)*2,1,4,'#88b649')
for(let x of [128,144,164,248,311,323,345,358])pine(x,149,30+r()*63,'#0b423b')
for(let j=0;j<260;j++)box(235+r()*130,146+r()*13,5,4,r()<.5?'#103e31':'#145245')
for(let [x,y] of [[167,24],[181,19],[196,29]]){for(let i=-4;i<=4;i++)box(x+i,y+Math.max(0,3-Math.abs(i)),1,1,'#275345')}
}
