/* node tour/tools/make_career_art.mjs
 * 커리어존 — 활동 28개, 네 학과 부스, 축제 풍경. 공통 픽셀 도구와 Node.js만 사용합니다.
 * 그림 안에 글자는 넣지 않습니다. 선택지와 대체 설명은 게임이 표시합니다. */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, save, scale } from './pixel.mjs';
const out = fileURLToPath(new URL('../img/games/career/', import.meta.url));
mkdirSync(out, { recursive: true });

const ink='#29335a', sky='#87d8ff', blue='#419cf3', sea='#3066bd', water='#daefff',
  jade='#217370', mint='#4bd5b2', lime='#b3ec83', pink='#ff8a9a', red='#f55570',
  rose='#b84568', lavender='#af9aef', purple='#7860c9', white='#fffefb', cream='#fff2ca',
  yellow='#ffdc52', apricot='#ffb044', orange='#f28639', brown='#8f4b32', tan='#cf8151',
  sand='#f4b677', mist='#c2d9f3', gray='#7c8cac', night='#485784', steel='#91aad0';

let art;
const px = (x,y,c) => put(art,x,y,c);
const r = (x,y,w,h,c) => rect(art,x,y,w,h,c);
function line(x,y,X,Y,c) {
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
  for(let i=0;i<=n;i++) px(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),c);
}
function rr(x,y,w,h,c,k=1) {
  r(x+k,y,w-2*k,h,c);
  for(let i=0;i<k;i++) r(x+i,y+k-i,w-2*i,h-2*(k-i),c);
}
function tile(x,y,w,h,c,shade,edge=ink,k=2) {
  rr(x,y,w,h,edge,k);
  rr(x+1,y+1,w-2,h-2,c,Math.max(k-1,0));
  if(shade){r(x+k,y+h-3,w-2*k,2,shade);r(x+w-3,y+k,2,h-k*2,shade);}
}
function oval(x,y,rx,ry,c) {
  for(let i=-ry;i<=ry;i++){
    const n=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));
    r(x-n,y+i,2*n+1,1,c);
  }
}
function dot(x,y,n,c,edge=ink){oval(x,y,n,n,edge);oval(x,y,n-1,n-1,c);}
function glow(x,y,c=yellow){
  r(x-2,y,5,1,c);r(x,y-3,1,7,c);r(x-1,y-1,3,3,c);px(x,y,white);
}
function heart(x,y,c=red){
  r(x+1,y,2,1,c);r(x+4,y,2,1,c);r(x,y+1,7,2,c);
  r(x+1,y+3,5,1,c);r(x+2,y+4,3,1,c);px(x+3,y+5,c);px(x+1,y+1,white);
}
function check(x,y,c=jade){
  for(let i=0;i<2;i++){line(x,y+3+i,x+3,y+6+i,c);line(x+3,y+6+i,x+9,y+i,c);}
}
function play(x,y,c=white){for(let i=0;i<6;i++)r(x+i,y+Math.floor(i*.7),1,9-2*Math.floor(i*.7),c);}
function coin(x,y,n=6){
  dot(x,y+2,n,orange);dot(x,y,n,yellow);oval(x,y,n-2,n-2,apricot);
  r(x-1,y-n+2,2,n*2-3,yellow);r(x-n+1,y-1,1,3,cream);px(x-n+2,y-2,white);
}
function paper(x,y,w,h,accent=blue){
  tile(x,y,w,h,white,mist,ink,1);
  r(x+3,y+3,w-6,3,accent);
  for(let j=8;j<h-4;j+=4) r(x+3,y+j,w-(j%8===0?10:7),2,j%8===0?gray:mist);
}
function pad(x,y,w=24,h=32) {
  tile(x,y,w,h,apricot,orange);paper(x+2,y+3,w-4,h-6,sky);
  tile(x+Math.floor(w/2)-5,y-2,10,6,gray,steel,ink,1);
  r(x+Math.floor(w/2)-2,y,4,1,white);
}
function pencil(x,y,c=yellow){
  for(let i=0;i<20;i++) {
    const col=i>16?red:i>14?steel:i>2?c:cream;
    r(x+i,y-i-3,1,6,ink);r(x+i,y-i-2,1,4,col);px(x+i,y-i-2,i>2?white:cream);
  }
  r(x-1,y-1,2,4,ink);r(x-2,y+2,2,2,ink);r(x+19,y-21,1,4,ink);
  line(x+14,y-17,x+16,y-15,ink);line(x+18,y-22,x+19,y-21,ink);
}
function phone(x,y,c=water) {
  tile(x,y,23,37,night,ink,ink,3);
  rr(x+2,y+2,19,31,c,2);r(x+8,y+2,7,2,night);r(x+9,y+34,5,1,white);
}
function parcel(x,y,w,h){
  tile(x,y,w,h,sand,tan,ink,1);r(x+1,y+1,w-2,4,apricot);
  r(x+1,y+5,w-2,1,brown);r(x+w-6,y+6,4,h-7,tan);
  const m=x+Math.floor(w/2)-2;
  r(m,y+1,5,9,cream);r(m,y+5,5,1,tan);px(m+2,y+9,sand);
  r(x+3,y+h-7,7,4,white);r(x+4,y+h-6,3,1,gray);r(x+4,y+h-4,5,1,gray);
}
function calc(x,y){
  tile(x,y,22,29,sky,blue);tile(x+3,y+3,16,7,cream,white,ink,1);r(x+14,y+5,2,3,ink);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++) {
    const col=i===2?(j===0?apricot:red):white;
    rr(x+3+i*6,y+12+j*5,5,5,ink);rr(x+3+i*6,y+12+j*5,5,4,col);
  }
}
function chart(x,y){
  [6,11,8,16].forEach((h,i)=>{r(x+i*6,y-h,4,h,[blue,mint,red,yellow][i]);r(x+i*6,y-2,4,2,night);});
  r(x-2,y,26,1,gray);
}
function monitor(x,y,bg=water) {
  tile(x+13,y+23,12,8,steel,gray);tile(x+8,y+29,22,4,white,mist,ink,1);
  tile(x,y,38,26,night,ink);r(x+2,y+2,34,19,bg);r(x+2,y+22,34,2,steel);r(x+18,y+22,3,2,ink);
}
function glass(x,y) {
  for(let i=0;i<=10;i++){r(x+4+i,y+4+i,5,6,ink);r(x+5+i,y+5+i,3,4,red);}
  r(x+6,y+6,3,3,night);
  dot(x,y,10,blue);dot(x,y,8,water);line(x-6,y+1,x,y-5,white);line(x-4,y+2,x+2,y-4,white);
  r(x-1,y-5,2,7,sea);r(x-1,y+3,2,2,sea);
}
function cup(x,y){
  tile(x+19,y+2,11,12,white,mist,ink,3);rr(x+21,y+5,6,6,ink,1);
  tile(x-2,y+15,32,6,mist,steel,ink,3);
  rr(x,y,23,18,ink,4);rr(x+1,y+1,21,16,white,3);
  r(x+17,y+4,4,10,mist);r(x+4,y+14,15,2,mist);
  oval(x+11,y+2,11,4,ink);oval(x+11,y+2,10,3,cream);oval(x+11,y+2,9,2,brown);
  r(x+8,y+1,3,2,white);r(x+12,y+1,3,2,white);r(x+10,y+2,3,2,white);
  heart(x+7,y+7,red);
}
function steam(x,y) {
  for(let i=0;i<2;i++){
    const sx=x+i*7;
    line(sx,y,sx+2,y-3,gray);line(sx+2,y-3,sx,y-6,gray);line(sx,y-6,sx+2,y-9,gray);
  }
}
function cake(x,y){
  tile(x,y,19,10,cream,sand,ink,1);r(x+1,y+4,17,2,red);r(x+1,y+1,17,2,pink);
  oval(x+10,y-1,4,4,rose);oval(x+10,y-2,3,3,red);px(x+9,y-3,white);
  r(x+8,y-6,5,2,jade);px(x+10,y-7,lime);
}
function cookie(x,y,n=9) {
  dot(x,y,n,apricot);oval(x,y-1,n-2,n-2,sand);r(x-3,y-n+2,5,1,cream);
  for(const [a,b] of [[-4,-2],[2,-4],[3,2],[-2,4],[0,0]]){r(x+a-1,y+b-1,3,3,brown);px(x+a+1,y+b-1,tan);}
}
function bottle(x,y,col=red){
  tile(x+4,y,11,6,cream,yellow,ink,1);
  tile(x,y+5,19,21,col,rose,ink,3);
  r(x+1,y+11,17,8,white);heart(x+6,y+12,col);r(x+2,y+7,2,3,white);
}
function tumbler(x,y,c=red){
  line(x+15,y-2,x+19,y-12,ink);line(x+19,y-12,x+25,y-12,ink);
  line(x+16,y-1,x+20,y-11,red);line(x+20,y-11,x+25,y-11,red);
  line(x+17,y-1,x+21,y-10,ink);line(x+21,y-10,x+25,y-10,ink);
  for(let j=0;j<25;j++){
    const inset=Math.floor(j/7),w=23-inset*2;
    r(x+inset,y+j,w,1,ink);
    if(j<24){r(x+inset+1,y+j,w-2,1,j<6?cream:j<15?pink:c);
      r(x+inset+2,y+j,2,1,j<21?white:pink);}
  }
  for(const [i,j] of [[7,17],[14,12],[12,20],[6,8],[15,7]])rr(x+i,y+j,4,3,cream);
  tile(x-2,y-2,27,5,white,mist,ink,1);heart(x+9,y+8,red);
}
function cherry(x,y){
  dot(x,y,6,red);r(x-3,y-4,3,2,white);px(x+2,y-2,yellow);px(x-1,y+2,yellow);px(x+3,y+2,yellow);
  oval(x-3,y-6,4,2,jade);oval(x+3,y-6,4,2,jade);r(x-1,y-9,2,5,jade);r(x-5,y-7,3,1,lime);
}
function shop(x,y,color,shadow){
  tile(x+3,y+8,40,25,cream,sand);r(x+5,y+10,36,17,night);
  for(let j=0;j<8;j++){const l=4-Math.floor(j/2);r(x+l,y+j,46-l*2,1,ink);if(j)r(x+l+1,y+j,44-l*2,1,shadow);}
  for(let k=0;k<7;k++){
    const s=x+2+k*6,c=k%2===0?color:white;
    r(s,y+3,6,6,c);rr(s-1,y+7,8,7,ink,2);rr(s,y+7,6,6,k%2===0?shadow:mist,2);r(s,y+7,6,4,c);
  }
  r(x+4,y+14,2,13,white);r(x+40,y+14,2,13,white);
  tile(x+1,y+25,44,9,white,mist,ink,1);r(x+3,y+26,40,2,yellow);
}
// 활동마다 맨 아래에 반투명 그림자를 깔고 작은 별 두 개를 둡니다.
function icon(id,paint) {
  art=canvas(72,48);
  oval(36,41,27,3,night);oval(36,42,16,3,night);
  for(let i=3;i<art.data.length;i+=4) if(art.data[i]) art.data[i]=42;
  glow(7,16,apricot);glow(64,9,lavender);r(60,5,2,2,pink);r(5,22,2,2,blue);
  paint();
  save(out,id+'.png',scale(art,2));
}

// 1. 축제 준비
icon('stock',()=>{parcel(13,7,23,17);parcel(8,23,27,19);pad(36,10);check(44,21);r(42,31,12,2,blue);});
icon('poster',()=>{
  tile(13,6,36,33,white,mist);r(16,9,30,21,sky);dot(37,15,5,yellow,apricot);
  for(let i=0;i<13;i++)r(16+i,29-i,2,i+1,jade);
  for(let i=0;i<12;i++)r(39-i,20+i,5,i<10?10-i:1,mint);
  r(16,28,30,2,lime);r(17,33,17,2,red);r(36,33,8,2,yellow);
  pencil(40,40,red);r(44,34,4,2,rose);r(47,31,3,2,white);
});
icon('payment',()=>{phone(12,5);tile(16,12,15,9,mint,jade,ink,1);r(17,15,13,2,ink);r(17,24,9,2,blue);paper(30,9,22,30);glass(46,26);});
icon('tasting',()=>{bottle(12,15,red);tumbler(31,17);cherry(54,37);cherry(31,12);});

// 2. 친구의 부탁
icon('video',()=>{
  monitor(11,9,blue);play(26,14);r(15,25,29,2,sea);r(15,25,11,2,red);r(25,24,2,4,white);
  tile(36,24,26,18,night,ink);tile(36,24,26,5,white,mist,ink,1);
  for(let i=0;i<4;i++){r(38+6*i,25,3,3,ink);line(39+6*i,23,38+6*i,20,ink);}
  for(let i=0;i<25;i++){const y=21-Math.floor(i/5);r(36+i,y-3,1,5,ink);if((i%6)<3)r(36+i,y-2,1,3,white);}
  play(46,30,yellow);
});
icon('snack',()=>{
  tile(11,11,50,29,steel,gray,ink,3);tile(14,14,44,22,cream,sand);
  cookie(25,18);cookie(43,17);cookie(27,31);cookie(47,32,10);r(11,23,2,5,white);r(59,23,2,5,white);
});
icon('budget',()=>{pad(11,9,28,32);calc(34,8);coin(36,34);coin(56,36,5);});
icon('transfer',()=>{
  phone(11,5);phone(39,5,cream);coin(22,20,5);coin(50,26,5);
  for(const [x,y,d,c] of [[30,11,1,jade],[42,30,-1,sea]]){
    r(27,y,19,4,ink);r(28,y+1,17,2,c);
    for(let i=0;i<6;i++){r(x+(i+8)*d,y-4+i,1,12-i*2,ink);if(i<4)r(x+(i+8)*d,y-2+i,1,8-i*2,c);}
  }
});

// 3. 하루 동안 해 보는 일
icon('bank',()=>{
  for(let i=0;i<4;i++)tile(16+i*10,18,6,18,white,mist,ink,1);
  tile(11,34,44,6,steel,gray,ink,1);
  tile(14,31,38,5,water,mist,ink,1);
  tile(11,14,44,6,white,mist,ink,1);
  for(let i=0;i<12;i++){r(32-i*2,3+i,3+i*4,1,ink);if(i>1)r(35-i*2,3+i,i*4-3,1,blue);}
  dot(33,11,4,yellow);coin(52,33,8);
});
icon('office',()=>{
  monitor(12,6,white);r(14,8,5,19,blue);chart(22,26);
  tile(33,25,16,8,apricot,orange);tile(33,28,29,14,apricot,orange);
  r(36,27,24,3,ink);r(37,28,22,2,white);r(36,32,7,3,cream);
  r(43,32,11,3,cream);r(38,33,7,1,brown);
});
icon('cafe_owner',()=>{paper(38,7,22,31,mint);check(44,21);steam(21,16);cup(12,21);});
icon('creator',()=>{
  bottle(12,13,pink);phone(35,5,'#ffc9dc');
  rr(39,11,15,17,white);heart(43,16,red);r(40,30,9,2,rose);
  tile(24,5,18,12,red,rose);heart(29,8,white);heart(51,31,red);
});

// 4. 자격증
icon('barista',()=>{
  steam(40,15);cup(31,18);
  for(const [x,y,d] of [[15,37,5],[30,37,5],[16,33,6],[29,33,6],[19,30,7],[26,30,7],[22,29,7]]){
    dot(x,y,d,orange,brown);oval(x,y-1,d-1,d-2,apricot);
    r(x-3,y-d+2,4,2,cream);
  }
});
icon('finance_cert',()=>{
  tile(13,7,36,30,white,mist);chart(20,31);
  line(20,18,25,13,sea);line(25,13,30,17,sea);line(30,17,38,10,sea);r(35,10,5,2,sea);
  coin(51,33,7);coin(41,36,5);
});
icon('gtq',()=>{
  tile(12,7,39,33,night,ink,ink,3);r(15,10,33,27,white);r(15,10,33,3,lavender);
  for(let i=0;i<4;i++)dot(19,17+i*5,2,[red,apricot,mint,blue][i],mist);
  dot(32,22,7,yellow,orange);heart(34,25,red);pencil(39,39,lavender);
});
icon('erp_cert',()=>{
  tile(26,6,34,31,white,mist);r(29,9,28,5,jade);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)r(29+i*9,16+j*4,8,3,(i+j)%2?water:'#b8ebdc');
  calc(12,13);check(43,26);
});

// 5. 수업 활동
icon('company',()=>{
  tile(13,8,26,32,water,steel);tile(39,16,16,24,mist,steel);
  tile(17,4,18,7,blue,sea,ink,1);
  for(let j=0;j<3;j++){
    for(let i=0;i<3;i++)r(17+7*i,13+6*j,4,4,i===j?apricot:blue);
    r(43,19+j*6,7,4,jade);
  }
  tile(22,31,9,9,night,ink,ink,1);parcel(37,25,23,17);
});
icon('ai_report',()=>{
  paper(31,6,26,35,blue);check(43,24);
  r(21,8,2,7,ink);dot(22,7,3,red);
  tile(14,31,18,10,blue,sea);tile(8,19,30,9,blue,sea);
  tile(10,13,26,21,white,steel,ink,4);tile(13,17,20,11,night,ink);
  r(17,20,3,5,mint);r(26,20,3,5,mint);r(21,29,4,1,blue);
  r(16,35,6,3,yellow);
});
icon('ad_response',()=>{
  tile(13,6,21,15,red,rose);heart(20,10,white);r(16,20,3,3,ink);
  tile(40,9,16,13,blue,sea);heart(45,13,white);
  tile(24,29,7,13,yellow,orange);tile(12,25,23,9,apricot,orange);
  for(let i=0;i<17;i++){
    const n=Math.floor(i/2);r(27+i,25-n,1,9+2*n,ink);r(27+i,26-n,1,7+2*n,white);r(27+i,30+n,1,3,mist);
  }
  tile(42,16,6,26,red,rose);r(51,28,8,2,orange);line(51,24,57,20,orange);line(51,34,57,38,orange);
});
icon('store',()=>{shop(13,8,pink,red);r(20,28,18,3,sand);r(22,24,4,4,sky);r(29,25,5,3,pink);cake(39,32);});

// 6. 통학 안내
icon('time',()=>{
  for(let i=0;i<6;i++)rr(28+4*i,33-(i%2)*2,2,2,jade,0);
  dot(49,16,9,red);dot(49,16,4,white,rose);
  for(let i=0;i<7;i++){
    r(43+i,22+i,13-2*i,1,ink);if(i<5)r(45+i,22+i,9-2*i,1,red);
  }
  dot(25,26,15,blue);dot(25,26,12,white);r(24,16,2,3,ink);r(24,33,2,3,ink);
  r(15,25,3,2,ink);r(32,25,3,2,ink);r(24,20,2,7,ink);line(25,26,29,29,ink);dot(25,26,2,red,rose);
});
icon('bus',()=>{
  tile(10,16,44,21,yellow,orange,ink,3);
  for(let i=0;i<3;i++)tile(13+9*i,19,9,9,sky,blue,ink,1);
  tile(41,19,10,15,water,sky,ink,1);r(43,29,6,4,orange);r(12,30,28,2,white);
  for(const x of [19,43]){dot(x,37,5,night);dot(x,37,2,steel);}
  r(54,13,3,28,ink);r(55,13,1,27,mist);dot(55,13,7,jade);r(51,11,9,4,white);
  r(52,12,7,1,blue);px(53,15,ink);px(57,15,ink);
});
icon('unsure',()=>{
  tile(13,8,44,28,white,mist,ink,5);r(22,34,11,6,ink);r(23,33,9,5,white);
  for(let i=0;i<4;i++)r(22,39+i,8-2*i,1,ink);
  rr(29,12,13,9,blue,2);r(28,16,5,2,blue);r(33,15,5,4,white);
  r(29,18,8,3,white);r(34,20,6,3,blue);r(33,22,4,3,blue);rr(33,27,4,4,sea);
  glow(52,30,apricot);
});

// 7. 관심 분야
icon('beauty',()=>{
  dot(41,18,13,rose);dot(41,18,10,water);
  line(34,20,43,11,white);line(36,22,45,13,white);
  oval(41,34,17,8,ink);oval(41,33,16,7,pink);oval(41,33,13,5,rose);oval(41,33,12,4,cream);
  tile(12,26,13,16,night,ink);tile(13,20,11,8,apricot,orange);tile(14,11,9,11,red,rose);
  r(16,13,2,6,pink);r(13,29,11,2,yellow);
});
icon('cooking',()=>{
  steam(26,15);r(20,39,30,2,ink);
  for(let j=0;j<14;j++){
    const n=Math.floor(j*.7);
    r(13+n,25+j,46-2*n,1,ink);r(15+n,25+j,42-2*n,1,j<4?blue:water);
  }
  heart(33,31,red);oval(36,24,23,6,ink);oval(36,24,21,5,cream);oval(36,24,18,4,orange);
  for(let i=0;i<6;i++)r(23+4*i,22+i%3,3,3,yellow);
  dot(44,21,6,white,brown);dot(44,21,3,yellow,orange);
  line(38,16,56,5,brown);line(38,18,60,8,brown);
});
icon('nursing',()=>{
  pad(12,9,25,32);r(20,18,9,9,white);r(23,18,3,9,jade);r(20,21,9,3,jade);
  for(let i=0;i<2;i++){
    line(40+i,11,40+i,22,sea);line(40+i,22,47+i,27,sea);
    line(54+i,11,54+i,22,sea);line(54+i,22,47+i,27,sea);
    line(47+i,27,47+i,36,sea);line(47+i,36,40+i,40,sea);line(40+i,40,33+i,35,sea);
  }
  dot(41,10,3,night);dot(54,10,3,night);dot(33,33,6,mint);dot(33,33,3,white);
});
icon('game_it',()=>{
  monitor(14,6,night);r(24,14,17,3,lavender);r(22,17,21,5,lavender);
  r(22,22,3,2,lavender);r(40,22,3,2,lavender);r(26,18,3,2,ink);r(36,18,3,2,ink);
  r(27,12,2,2,lavender);r(36,12,2,2,lavender);
  tile(26,30,12,13,white,steel,ink,4);tile(47,30,12,13,white,steel,ink,4);
  tile(26,26,33,12,white,steel,ink,4);
  r(32,28,3,8,ink);r(29,31,9,3,ink);dot(49,33,2,red);dot(54,30,2,mint);
});
icon('none',()=>{pad(20,7,27,34);dot(47,29,12,mint,jade);check(42,25,white);});

// 부스 네 곳은 동점일 때 같은 크기로 나란히 보여 줍니다.
const stands=[['erp',sky,blue],['marketing',pink,red],['fintech',mint,jade],['cafe',apricot,orange]];
function booth(x,y,i) {
  const [,color,dark]=stands[i];
  shop(x,y,color,dark);
  tile(x+14,y-5,18,10,white,mist,ink,2);
  r(x+17,y-2,12,3,dark);
  if(i===0){
    tile(x+7,y+15,15,10,blue,sea);r(x+9,y+17,11,4,water);r(x+10,y+22,5,1,white);
    rr(x+29,y+18,9,7,ink);r(x+30,y+19,7,6,sand);r(x+33,y+19,2,3,cream);
    r(x+9,y+29,15,2,blue);r(x+26,y+29,8,2,sky);
  }else if(i===1){
    tile(x+8,y+14,11,12,white,mist);heart(x+10,y+16,red);
    tile(x+22,y+16,14,9,sky,blue);r(x+26,y+15,6,2,ink);dot(x+29,y+20,3,night);
    r(x+9,y+29,23,2,red);
  }else if(i===2){
    tile(x+9,y+15,16,10,water,sky);r(x+10,y+17,14,2,ink);r(x+11,y+20,5,2,yellow);
    dot(x+32,y+20,4,yellow,orange);r(x+31,y+18,2,5,apricot);
    r(x+9,y+29,9,2,jade);r(x+20,y+29,12,2,mint);
  }else{
    rr(x+7,y+18,10,6,blue);r(x+8,y+19,8,2,cream);r(x+11,y+16,2,2,white);
    rr(x+19,y+16,7,9,pink);r(x+19,y+16,7,2,cream);r(x+22,y+14,1,3,red);
    rr(x+29,y+22,9,3,apricot);rr(x+31,y+20,5,3,sand);
    r(x+9,y+29,22,2,orange);
  }
}
for(const [i,[dept]] of stands.entries())icon(dept,()=>booth(13,9,i));

// 메뉴의 작은 축제 풍경. 실제 교사 사진 대신 게임 속 부스를 안내합니다.
art=canvas(240,82);
r(0,0,240,82,sky);r(0,19,240,20,'#a1e4ff');r(0,39,240,20,'#cbefff');
for(const [x,y] of [[7,22],[41,11],[87,25],[155,12],[194,24],[232,13]]){
  oval(x,y,12,3,white);oval(x+1,y-3,6,5,white);oval(x-6,y-2,4,3,white);
}
for(let x=-8;x<248;x+=14){
  const y=40+Math.round(Math.sin(x/14)*3);
  oval(x,y,13,9,'#6db4ac');oval(x+5,y+6,12,8,jade);oval(x-6,y+1,8,7,mint);
}
r(0,50,240,32,'#9ad875');r(0,70,240,12,'#ffda99');
for(let x=0;x<240;x+=6){r(x,70,5,1,cream);r(x+2,75+x%5,3,1,'#ecb876');}
function garland() {
  for(let x=0;x<240;x++){
    const half=x%120,y=2+Math.round(Math.sin(half*Math.PI/120)*10);
    px(x,y,ink);
    const d=x%12;
    if(d>0&&d<10)r(x,y+1,1,Math.min(d,10-d)+2,[red,white,yellow,lavender,mint][Math.floor(x/12)%5]);
  }
}
garland();
for(let i=0;i<4;i++){
  const x=14+55*i;
  oval(x+23,68,25,3,tan);
  booth(x,34,i);
}
for(const [x,y,c] of [[6,27,red],[14,23,yellow],[227,24,lavender],[234,18,red]]){
  line(x,y+8,x<120?6:234,54,night);
  oval(x,y,5,7,ink);oval(x,y,4,6,c);r(x-2,y-4,2,3,white);
}
for(const [x,y,c] of [[27,24,red],[62,26,yellow],[95,18,lavender],[137,23,apricot],[168,19,red],[207,25,yellow]]) glow(x,y,c);
for(let i=0;i<13;i++){const x=8+18*i;r(x,74+i%5,3,2,[white,red,mint,yellow,lavender][i%5]);}
save(out,'festival.png',scale(art,2));
art=canvas(240,20);
garland();
save(out,'flags.png',scale(art,2));
