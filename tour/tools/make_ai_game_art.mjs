/* 녹원예술제 홍보 부스 픽셀 그림. Node.js 22.2 이상에서 실행합니다.
 * node tour/tools/make_ai_game_art.mjs [출력 폴더]
 * 손님 표정은 왼쪽부터 대기·최고·보통·아쉬움, 한 칸 48×48.
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, box, fromRows, scale, save } from './pixel.mjs';

const OUT = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..', 'img', 'games', 'ai');
mkdirSync(OUT, { recursive: true });
const ink = '#2d2546', ivory = '#fffbf1', white = '#ffffff', gold = '#ffca47';
const berry = '#e64a70', red = '#b32d53', leaf = '#40aa83', pine = '#246969';

function oval(c,x,y,a,b,color) {
  for (let dy=-b; dy<=b; dy++) {
    const r = Math.floor((a+.5) * Math.sqrt(1 - (dy/(b+.5))**2));
    rect(c,x-r,y+dy,2*r+1,1,color);
  }
}
function dot(c,x,y,r,color) { oval(c,x,y,r,r,color); }
function line(c,x,y,x2,y2,color) {
  const steps = Math.max(Math.abs(x2-x),Math.abs(y2-y));
  if (!steps) return put(c,x,y,color);
  for (let i=0;i<=steps;i++) put(c,Math.round(x+(x2-x)*i/steps),Math.round(y+(y2-y)*i/steps),color);
}
function rounded(c,x,y,w,h,r,color) {
  rect(c,x,y+r,w,h-2*r,color);
  for (let i=0;i<r;i++) {
    const d = r-Math.floor(Math.sqrt(r*r-(i-r)**2));
    rect(c,x+d,y+i,w-2*d,1,color);
    rect(c,x+d,y+h-1-i,w-2*d,1,color);
  }
}
function sparkle(c,x,y,color=white) {
  rect(c,x-2,y,5,1,color);
  rect(c,x,y-2,1,5,color);
}
function heart(c,x,y,color) {
  rect(c,x-2,y-2,2,1,color); rect(c,x+1,y-2,2,1,color);
  rect(c,x-3,y-1,7,2,color); rect(c,x-2,y+1,5,1,color);
  rect(c,x-1,y+2,3,1,color); put(c,x,y+3,color);
}
function sprite(c,x,y,rows,palette) {
  rows.forEach((row,b)=>[...row].forEach((char,a)=>put(c,x+a,y+b,palette[char])));
}

/* 상품마다 별도 그림. 포스터에서도 같은 그림을 씁니다. */
function cookies(c) {
  rounded(c,9,4,39,53,4,ink);
  rounded(c,11,5,35,50,3,'#b84059');
  rect(c,11,9,31,41,'#f26676');
  rect(c,13,12,25,38,'#ffa390');
  rect(c,13,12,2,38,'#ffd0a6');
  for (const y of [3,50]) {
    box(c,6,y,45,8,'#e09754',ink);
    rect(c,8,y+1,38,5,'#ffde89');
    for (let x=10;x<46;x+=4) rect(c,x,y+1,2,4,ivory);
    rect(c,7,y+5,43,1,'#f9b76b');
  }
  dot(c,26,29,13,red);dot(c,26,28,12,'#fff1ca');dot(c,26,27,10,ivory);
  // 보리 이삭
  for (let i=0;i<4;i++) {
    const y=21+i*3;
    line(c,22,y-1,25,y+2,'#be6325');line(c,23,y-2,25,y,'#f4ac3b');
    line(c,30,y-1,27,y+2,'#be6325');line(c,29,y-2,27,y,'#f4ac3b');
  }
  rect(c,26,21,1,14,'#af6e2e');rect(c,18,43,15,2,red);
  // 카운터에 세워 둔 쿠키
  dot(c,43,44,16,ink); dot(c,43,44,14,'#ad592d'); dot(c,43,42,13,'#ed9842');
  dot(c,43,41,11,'#ffc466');oval(c,40,35,6,3,'#ffda8f');
  for (const [x,y] of [[35,37],[44,34],[50,38],[41,42],[34,45],[46,49],[51,44],[38,51]]) {
    dot(c,x,y,2,'#813d34'); rect(c,x-1,y-1,2,1,'#ae6441'); put(c,x+2,y-1,'#ffe79b');
  }
  sparkle(c,54,19,gold);
}
function earbuds(c) {
  // 하늘색 충전함과 왼쪽에 꽂힌 이어폰
  rounded(c,6,20,51,30,10,ink);rounded(c,8,22,47,24,9,'#acede7');
  rounded(c,10,24,43,20,8,'#4b689f');rounded(c,12,26,39,14,6,'#86a5d0');
  for (const [x,y,h,r,col] of [[20,21,19,5,ink],[20,21,19,3,'#b7d2e6'],[19,21,17,1,white]]) {
    for (let i=0;i<h;i++)dot(c,x+Math.round(i*.25),y+i,r,col);
  }
  oval(c,20,22,11,10,ink);oval(c,20,22,9,8,'#a1badf');oval(c,20,21,9,7,ivory);
  oval(c,18,19,4,3,white);rect(c,13,20,2,4,ink);rect(c,24,17,3,2,'#614876');
  rect(c,21,27,2,8,white);rect(c,25,31,2,2,'#5084b6');
  rounded(c,6,35,51,24,9,ink);rect(c,6,35,51,10,ink);
  rounded(c,8,37,47,20,8,'#6194bb');rect(c,8,37,47,8,'#6194bb');
  rounded(c,8,37,44,17,7,'#92dbec');rect(c,8,37,44,8,'#92dbec');
  rect(c,8,37,46,2,white);rect(c,11,39,4,8,'#e8fafd');rect(c,15,47,2,3,'#e8fafd');
  rect(c,17,51,20,2,'#aceefa');
  rounded(c,27,43,10,5,2,'#314678');rect(c,29,44,6,2,'#5efabf');
  // 오른쪽 이어폰은 꺼낸 모습
  for (const [x,y,h,r,col] of [[47,13,16,5,ink],[47,13,16,3,'#b7d2e6'],[48,13,15,1,white]]) {
    for (let i=0;i<h;i++)dot(c,x+Math.round(i*.5),y+i,r,col);
  }
  oval(c,44,13,11,10,ink);oval(c,44,13,9,8,'#a1badf');oval(c,45,12,8,7,ivory);
  oval(c,38,14,6,7,ink);oval(c,38,14,4,5,'#e2ebfb');oval(c,37,14,3,4,'#2e2b4d');
  rect(c,36,12,2,3,'#70577f');rect(c,48,8,2,4,'#504977');
  line(c,48,15,54,27,white);rect(c,53,27,2,2,'#5084b6');
  // 음표
  rect(c,7,4,2,9,red);rect(c,9,5,4,2,red);rect(c,10,7,3,2,red);oval(c,5,13,3,2,red);
  sparkle(c,59,9,gold);sparkle(c,59,38,'#f985b4');
}
function tumbler(c) {
  rounded(c,21,3,22,13,4,ink);rounded(c,23,5,18,10,3,'#e298b0');
  rect(c,25,5,11,6,'#ffc3db');rect(c,25,5,4,5,white);
  rounded(c,16,12,32,49,5,ink);rounded(c,18,15,28,44,4,'#5c658f');
  rounded(c,18,16,25,43,3,'#8c9abd');
  rect(c,18,21,28,33,'#c36f8d');rect(c,18,21,25,33,'#f695b2');
  rect(c,19,24,20,30,'#ffb9c7');rect(c,21,25,3,27,'#ffe7da');
  rect(c,42,26,2,25,'#dc799b');
  rounded(c,14,10,36,11,3,ink);rounded(c,16,12,32,7,2,'#756aa2');
  rect(c,17,12,26,5,'#ad9ddc');rect(c,20,13,6,3,white);
  rect(c,20,55,6,2,ivory);
  dot(c,32,39,9,'#c36f8d');dot(c,32,38,9,ivory);
  rect(c,31,36,2,7,pine);
  oval(c,29,36,2,2,pine);line(c,27,34,30,37,leaf);
  oval(c,35,35,2,3,leaf);line(c,33,37,36,33,'#97dd87');
  sparkle(c,52,28,gold);sparkle(c,9,43,'#f17ca2');
}
function keyring(c) {
  dot(c,32,11,10,ink);dot(c,32,11,8,'#bd6c39');dot(c,32,10,7,gold);
  dot(c,32,11,5,ink);dot(c,32,11,4,ivory);
  rect(c,29,3,5,2,white);rect(c,25,7,2,3,white);
  rounded(c,29,16,7,13,3,ink);rounded(c,31,17,3,11,1,gold);
  // 치즈의 귀와 줄무늬
  for(const x of [12,38]) {
    rounded(c,x,19,14,24,5,ink);rounded(c,x+2,22,10,19,4,'#d7752b');
    rounded(c,x+2,21,9,18,4,gold);rounded(c,x+4,25,6,14,3,'#fc9179');
  }
  oval(c,32,42,24,18,ink);oval(c,32,42,22,16,'#bf6330');
  oval(c,32,40,21,14,'#ffad38');oval(c,31,38,18,10,'#ffc950');
  oval(c,32,49,16,8,'#fff1cb');
  for (const [x,y] of [[25,28],[31,27],[37,28]]) rounded(c,x,y,3,x===31?8:6,1,'#d8742c');
  for (const x of [23,41]) {
    oval(c,x,41,3,4,ink);rect(c,x-1,38,2,2,white);oval(c,x,43,2,1,'#79413b');
    oval(c,x+(x<32?-4:4),47,3,2,'#ff896c');
  }
  for (const dir of [-1,1]) {
    line(c,32,47,32+dir*3,49,ink);line(c,32+dir*3,49,32+dir*5,47,ink);
    for(const y of [42,47])line(c,32+dir*17,y,32+dir*24,y+(y===42?-2:2),ink);
  }
  rect(c,30,45,5,2,'#c45248');put(c,32,47,ink);
  sparkle(c,55,15,gold);
}
function latte(c) {
  for(let i=0;i<9;i++) line(c,39+i,29,50+i,4,i===0||i===8?ink:i<4?'#ffafbf':'#e0517d');
  rect(c,50,3,9,2,ink);rect(c,51,5,6,1,red);
  rounded(c,13,11,38,27,11,ink);rounded(c,15,13,34,23,11,'#b5dfed');
  for(const [x,y,r] of [[36,19,5],[26,20,6],[20,24,5],[41,24,5],[31,22,8]])dot(c,x,y,r,ivory);
  line(c,18,18,27,14,white);line(c,17,20,17,24,white);
  for(const [x,y] of [[22,24],[28,15],[34,18],[41,20],[32,23]])rect(c,x,y,3,2,'#f66e7d');
  for(let y=28;y<=60;y++){
    const x=12+Math.floor((y-28)/6);
    rect(c,x,y,64-2*x,1,ink);
    if(y<59) {
      rect(c,x+2,y,60-2*x,1,y>=55?'#a1bed5':'#eb97b0');
      rect(c,x+4,y,55-2*x,1,y>=52?berry:y>=46?'#ff8797':y>=40?'#ffc4bb':ivory);
      put(c,x+2,y,white);rect(c,x+5,y,2,1,'#ffefe2');
    }
  }
  for(const [x,y] of [[39,40],[26,45],[33,48],[29,54],[39,51]])dot(c,x,y,2,'#ff6376');
  box(c,9,26,46,6,'#8da6c4',ink);rect(c,11,27,41,2,white);
  dot(c,32,41,8,'#fff6ea');heart(c,32,41,red);
  oval(c,25,12,7,8,ink);oval(c,25,12,5,6,'#ff5c7c');rect(c,21,10,2,4,'#ffb39f');
  line(c,21,6,29,6,pine);line(c,24,5,19,2,leaf);rect(c,24,2,2,4,pine);line(c,25,5,29,3,leaf);
  for(const [x,y] of [[25,10],[28,12],[24,15]])put(c,x,y,ivory);
  sparkle(c,55,37,gold);
}

/* 원화 한 칸 48×48. 헤어스타일, 옷과 소품을 조합해 손님을 구분합니다. */
const hair = {
  cocoa: ['#43283b','#763d38','#a55441','#df8252'],
  night: ['#23253f','#333552','#4b4e73','#7a83a9'],
  plum: ['#382347','#5e3658','#814666','#c16c88'],
  brown: ['#482438','#9e4e32','#c86c37','#f6ac60'],
  teal: ['#242941','#23485d','#2e6e80','#6eb4b8']
};
const customers = [
  ['cocoa','bob','tie','#3b4c89','#ec567d'],
  ['brown','hat','pack','#539f98','#f9c65a'],
  ['night','bun','silk','#8adcc7','#f47982'],
  ['night','crop','tie','#23727c','#2e4b82'],
  ['plum','bob','spec','#485594','#ffd249'],
  ['teal','pony','sport','#bd3566','#f6aa58'],
  ['cocoa','bun','office','#485781','#ffb2bd'],
  ['night','cap','pack','#ce5939','#ffe57d'],
  ['brown','curl','spec','#da7953','#e2556c']
];
function guest(index,expression) {
  const c=canvas(48,48);
  const [colour,style,outfit,fabric,accent]=customers[index];
  const [dark,base,mid,light]=hair[colour];
  const skin='#ffdfc0', face='#ffebcc', shadow='#f5ab8f', blush='#ff8d80';
  if(style==='bun'||style==='pony'){
    const x=style==='pony'?37:30;
    const y=style==='pony'?16:9;
    dot(c,x,y,9,ink);dot(c,x,y,8,base);oval(c,x,y-2,7,5,mid);line(c,x-3,y-4,x+2,y-6,light);
    if(style==='pony'){
      oval(c,41,24,6,11,dark);oval(c,42,24,3,9,base);rect(c,41,21,2,7,mid);
    }
  }
  if(['bob','curl','hat'].includes(style)){
    rounded(c,5,11,38,28,7,dark);
    rounded(c,7,14,33,23,6,base);
    for(const x of [9,12,30,33,36])rect(c,x,25,1,10,mid);
  }
  // 어깨와 깃
  rounded(c,8,36,32,20,9,ink);rounded(c,10,37,28,20,8,fabric);
  rect(c,12,42,2,6,'#ffdfc0');
  rect(c,21,31,6,10,dark);rect(c,22,33,4,8,shadow);
  if(['tie','office','spec'].includes(outfit)) {
    for(let i=0;i<7;i++) {
      rect(c,16+i,38+i,16-i*2,1,'#c3cee5');
      rect(c,17+i,38+i,14-i*2,1,ivory);
    }
    line(c,15,39,21,47,dark);line(c,32,39,26,47,dark);
    if(index===0) {
      box(c,18,41,12,4,berry,dark);rect(c,20,40,8,6,berry);rect(c,23,42,2,4,red);
    } else if (outfit!=='office') {
      rect(c,22,40,4,8,dark);rect(c,23,41,2,7,accent);
    }
    if(outfit==='office') { rect(c,20,38,8,10,ivory);rect(c,23,39,2,9,accent); }
    rect(c,30,43,4,2,gold);
  } else if(outfit==='silk') {
    line(c,18,38,27,47,'#2b7876');line(c,30,39,21,47,ivory);
    rect(c,25,42,3,4,berry);rect(c,28,42,3,3,red);
  } else {
    for (const x of [12,32]) {
      rect(c,x,39,4,9,dark);rect(c,x+1,39,2,9,accent);
    }
    rect(c,20,38,8,10,ivory);rect(c,21,42,6,2,accent);
  }
  // 귀와 턱선
  oval(c,24,20,18,16,dark);oval(c,24,20,17,15,base);
  for (const x of [10,37]) { dot(c,x,27,4,dark);dot(c,x,27,3,shadow);rect(c,x-1,26,2,2,skin); }
  oval(c,24,24,14,13,dark);oval(c,24,24,13,12,shadow);
  oval(c,24,24,12,11,skin);oval(c,24,26,12,9,face);
  rect(c,12,20,24,6,skin);
  for (const x of [16,32]) oval(c,x,29,3,1,expression===1?blush:'#ffad95');
  // 눈, 입. 눈썹과 눈 사이에 간격을 두고 중심에 가깝게 배치
  for (const x of [19,29]) {
    const left=x<24;
    if(expression===1) {
      sprite(c,x-3,23,['..kkk..','.kk.kk.','kk...kk'],{k:ink});
    } else if(expression===3) {
      rect(c,x-2,24,5,2,dark);rect(c,x-1,26,3,1,base);
    } else {
      sprite(c,x-2,22,['.kkk.','kwkkk','kwkkk','kbbbk','.lbl.'],{k:ink,w:white,b:'#8c493b',l:'#eb8f49'});
      put(c,left?x-3:x+3,22,dark);
    }
    line(c,x-2,20,x+2,20,base);
  }
  if(expression===1) {
    rect(c,21,29,7,3,'#932d44');rect(c,22,32,5,1,'#932d44');rect(c,22,30,5,2,'#ff7673');
    sparkle(c,6,14,gold);sparkle(c,42,26,gold);
  } else if(expression===3) {
    rect(c,22,31,5,1,'#9f4346');
    rect(c,35,23,2,4,'#97e0ff'); put(c,34,26,'#97e0ff');
  } else if(expression===2) {
    oval(c,24,31,1,2,'#a9344e');put(c,24,32,'#ff8975');
  } else {
    rect(c,22,31,5,1,'#9f4346');put(c,21,30,'#9f4346');put(c,27,30,'#9f4346');
  }
  // 앞머리와 구레나룻
  oval(c,24,13,15,8,dark);oval(c,24,12,15,7,base);
  oval(c,24,11,13,5,mid);oval(c,24,12,11,3,base);
  for(const [x,h] of [[11,11],[35,9]]) {
    rounded(c,x-2,14,5,h,2,dark);rect(c,x-1,14,2,h-2,base);
  }
  if(style==='bun'||style==='pony') {
    oval(c,29,13,9,6,base);oval(c,17,14,7,6,mid);
    line(c,23,11,14,18,light);line(c,26,10,33,16,mid);
    line(c,25,10,26,17,mid);
    line(c,24,12,22,19,mid);
    if(style==='pony') {
      sprite(c,32,8,['.pp..pp.','ppphhppp','pppppppp','.pprrpp.','..r..rp.'],{p:accent,r:red,h:ivory});
    }
  } else {
    for (const [x,h] of [[13,7],[18,5],[22,6],[27,5],[32,7]]) {
      line(c,x+1,13,x-1,13+h,dark);
      line(c,x+2,13,x,12+h,mid);
      line(c,x+3,13,x+1,12+h,base);
    }
  }
  line(c,12,13,16,10,light);line(c,14,14,16,12,light);line(c,18,9,21,8,light);
  rect(c,31,11,3,1,mid);
  if(style==='curl') {
    for(const [x,y] of [[10,15],[16,11],[23,12],[29,11],[36,16]]){
      dot(c,x,y,5,base);oval(c,x,y-1,4,3,mid);rect(c,x-2,y-3,3,1,light);
    }
  }
  if (style==='cap'||style==='hat') {
    const hat=style==='cap'?berry:'#f6bc5b';
    rounded(c,6,3,36,15,7,ink);rounded(c,8,4,32,14,7,hat);
    rect(c,9,10,30,3,style==='cap'?red:'#d98648');
    rect(c,17,5,5,2,ivory);
    const start=style==='cap'?2:1;
    rounded(c,start,12,style==='cap'?37:46,6,3,ink);
    rect(c,start+2,13,style==='cap'?32:42,3,hat);
    rect(c,8,13,13,1,ivory);
  }
  if (outfit==='spec') {
    for (const x of [19,29]) {
      const g='#6d4f59';
      rect(c,x-4,21,9,1,g);rect(c,x-3,28,7,1,g);rect(c,x-4,21,1,7,g);rect(c,x+4,21,1,7,g);
      rect(c,x+2,22,1,2,white);
    }
    rect(c,23,23,3,1,ink);
  }
  if(index===0||index===4){
    line(c,10,18,14,17,gold);line(c,10,20,14,19,accent);
    if(index===0)heart(c,37,12,berry);
  }
  if(index===3) {
    rect(c,7,21,5,10,ink);rect(c,8,22,3,7,'#7293c9');
    rect(c,36,21,5,10,ink);rect(c,37,22,3,7,'#7293c9');
    rect(c,7,16,2,7,ink);rect(c,39,16,2,7,ink);
  }
  return c;
}

function visitors() {
  const c=canvas(4*48,customers.length*48);
  customers.forEach((_,i)=>{
    for(let mood=0;mood<4;mood++) {
      const cell=guest(i,mood);
      for(let y=0;y<48;y++) c.data.set(cell.data.subarray(192*y,192*y+192),4*((i*48+y)*c.w+mood*48));
    }
  });
  return c;
}

/* 창가에 차린 홍보 부스. 교사동과 운동장, 깃발, 상품 받침대 */
function booth() {
  const c=canvas(160,86);
  rect(c,0,0,160,86,'#8cd3ff');rect(c,0,23,160,20,'#b1e5fc');rect(c,0,37,160,10,'#dbf0f8');
  for(const [x,y] of [[22,22],[91,30],[149,20]]) {
    const m='#fff9ec';
    oval(c,x,y,23,3,m);oval(c,x+3,y-3,11,5,m);oval(c,x-8,y-1,10,4,m);
    rect(c,x+14,y+5,12,1,m);
  }
  // 건물 옥상과 창문
  rect(c,0,40,160,32,'#93cf9f');
  rect(c,42,32,68,34,'#ffdfae');rect(c,41,31,70,2,'#ba746c');rect(c,43,33,67,2,'#e3ad80');
  rect(c,67,28,19,34,'#e69c79');rect(c,66,27,21,2,'#ac6b64');
  for(let y=36;y<=52;y+=8) {
    for(let x=45;x<108;x+=7){
      rect(c,x,y,5,5,'#729dbc');rect(c,x+1,y+1,4,4,'#a6d6e1');
      rect(c,x+1,y+1,1,2,'#d4f2ff');rect(c,x+2,y,1,5,'#fff3d5');
    }
    rect(c,42,y+5,68,1,'#d49472');
  }
  dot(c,76,31,3,'#905465');dot(c,76,31,2,ivory);
  line(c,75,30,76,31,'#523a5f');put(c,77,31,'#523a5f');
  for(const x of [2,11,26,36,111,118,132,153]){
    const h=41+x%9;
    rect(c,x-1,h,3,22,'#866578');
    dot(c,x,h,10,'#4ea798');dot(c,x-4,h-3,9,'#78c78e');
    dot(c,x+4,h-5,6,'#9ada81');dot(c,x-5,h-9,4,'#c7e586');
    rect(c,x+1,h-6,3,1,'#e4f8a6');
  }
  for(let x=0;x<160;x+=8){
    dot(c,x,59,6,'#44968b');dot(c,x+2,56,5,'#75c17a');dot(c,x+1,54,3,'#abe486');
    rect(c,x-3,57,2,2,x%3===0?'#fff59b':'#ffd49d');
  }
  // 천막 지지대와 비치는 햇살
  for(const x of [4,150]){
    rect(c,x,5,6,63,'#7e5b75');rect(c,x+1,5,4,62,'#d38371');rect(c,x+1,5,2,62,'#ffc789');
  }
  const row=x=>10+Math.round(9*Math.sin(x*Math.PI/160));
  const flags=['#ee5c78','#fff1ac','#30a6a7','#ff9842'];
  for(let x=0;x<160;x++)put(c,x,row(x),'#584464');
  for(let i=0;i<10;i++){
    const x=8+16*i,y=row(x);
    for(let j=0;j<=8;j++){
      const d=Math.round(5*(8-j)/8);
      rect(c,x-d,y+j+1,2*d+1,1,flags[i%4]);
      if(j<7) put(c,x-d,y+j+1,'#fff4c0');
    }
  }
  for(let i=0;i<10;i++){
    const x=i*16;
    rect(c,x,0,16,8,'#843953');oval(c,x+8,7,8,4,'#843953');
    rect(c,x,0,16,6,i%2?'#ff7181':'#ffefd2');oval(c,x+8,6,7,4,i%2?'#e84069':'#f7c498');
    rect(c,x+1,0,14,7,i%2?'#ff7882':'#fff2cd');
    rect(c,x+3,0,3,6,i%2?'#ff9e91':'#fff8ea');
  }
  // 나뭇결과 디스플레이 받침
  rect(c,0,63,160,23,'#905a60');rect(c,0,64,160,16,'#ffca88');
  for(let i=1;i<14;i++)rect(c,(i*53)%160,65+(i*7)%14,8+i,1,i%2?'#edab74':'#ffe19f');
  rect(c,0,79,160,1,'#fff0bc');rect(c,0,81,160,5,'#c36b51');rect(c,0,81,160,2,'#f59d60');
  oval(c,116,74,38,4,'#de9166');oval(c,116,71,35,5,'#603e61');
  rect(c,81,67,71,5,'#603e61');oval(c,116,70,33,5,'#be81a1');rect(c,83,66,67,5,'#fcadc0');
  oval(c,116,66,35,5,'#603e61');oval(c,116,66,33,4,'#fff7de');oval(c,116,67,22,2,'#efc9bc');
  for(const [x,y] of [[77,39],[147,52],[86,30],[137,32]])sparkle(c,x,y);
  return c;
}

const BOT = [
  '.......NN.......','.......NP.......','.......NN.......','...NNNNNNNNNN...',
  '...NLLLLLLLLN...','.NNNLLLLLLLLNNN.','.NBNLNNLLNNLNBN.','.NBNLNWLLNWLNBN.',
  '.NNNLLLLLLLLNNN.','...NLPLNNLPLN...','...NLLLLLLLLN...','...NNNNNNNNNN...',
  '......NLLN......','....NNNNNNNN....','....NAAAAAAN....','....NNNNNNNN....'
];

[cookies,earbuds,tumbler,keyring,latte].forEach((draw,i)=>{
  const c=canvas(64,64);
  draw(c);
  save(OUT,'product-'+(i+1)+'.png',scale(c,2));
});
save(OUT,'ai-bot.png',scale(fromRows(BOT),4));
save(OUT,'visitors.png',visitors());
save(OUT,'booth.png',booth());
