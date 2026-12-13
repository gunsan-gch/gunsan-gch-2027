/* node tour/tools/make_cafe_game_art.mjs [출력 폴더]
 * 손님 세 명과 재료, 완성 음료, 카페 배경 원화. Node 22.2 이상.
 * 배경을 WebP로 바로 저장하려면 ImageMagick을 설치하세요.
 * 없으면 counter-bg.png로 저장한 뒤 cwebp -lossless counter-bg.png -o counter-bg.webp
 */
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, scale, save, png } from './pixel.mjs';

const OUT = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..', 'img', 'games', 'cafe');
mkdirSync(OUT, { recursive: true });

/* 픽셀 그리기. 2개 좌표는 끝점, 4개는 제어점과 끝점. 도형 내부만 채우거나 선을 따로 더합니다. */
let c;
function sheet(w,h=w) { c=canvas(w,h); }
function write(name,k=1) { save(OUT,name+'.png',k===1?c:scale(c,k)); }
function dot(x,y,col) { put(c,Math.round(x),Math.round(y),col); }
function bar(x,y,w,h,col) { rect(c,Math.round(x),Math.round(y),w,h,col); }
function ellipse(x,y,a,b,col) {
  if (a<=0 || b<=0) return;
  for(let j=Math.ceil(y-b);j<=y+b;j++) {
    const r=a*Math.sqrt(Math.max(0,1-((j-y)/b)**2));
    const left=Math.ceil(x-r);
    bar(left,j,Math.floor(x+r)-left+1,1,col);
  }
}
function curve(points,visit) {
  let [x,y]=points[0];
  for(const q of points.slice(1)){
    const [xx,yy]=q.slice(-2);
    const [u,v]=q.length===4?q:[(x+xx)/2,(y+yy)/2];
    const n=1+Math.ceil(2*Math.max(Math.hypot(x-u,y-v),Math.hypot(xx-u,yy-v)));
    for(let i=0;i<=n;i++){
      const t=i/n, s=1-t;
      visit(x*s*s+2*u*t*s+xx*t*t, y*s*s+2*v*t*s+yy*t*t);
    }
    x=xx; y=yy;
  }
}
function pen(col,points,width=1) {
  curve(points,(x,y)=>width===1?dot(x,y,col):ellipse(x,y,width/2,width/2,col));
}
function fill(col,points,border,width=1) {
  const row=Array.from({length:c.h},()=>[]);
  let [x0,y0]=points[0];
  const ring=[...points,points[0]];
  curve(ring,(x,y)=>{
    for(let j=Math.ceil(Math.min(y,y0)); j<Math.max(y,y0); j++) {
      if(row[j])row[j].push(x0+(j-y0)*(x-x0)/(y-y0));
    }
    x0=x; y0=y;
  });
  row.forEach((a,y)=>{
    a.sort((a,b)=>a-b);
    for(let k=0;k<a.length;k+=2) for(let x=Math.ceil(a[k]);x<a[k+1];x++)dot(x,y,col);
  });
  if(border) pen(border,ring,width);
}
function glint(x,y,color) {
  bar(x-2,y,5,1,color); bar(x,y-2,1,5,color); dot(x,y,'#ffffff');
}
function sprite(x,y,rows,palette) {
  for(let j=0;j<rows.length;j++) [...rows[j]].forEach((s,i)=>dot(x+i,y+j,palette[s]));
}

const ink='#292239', white='#fffefd', cream='#fff5df', gold='#ffbc45';
const skin='#ffdfbf', lit='#ffeed6', shade='#f6aa8b', blush='#ff9b8b', jaw='#a14b45', rose='#ab3947';

// 손님 상반신, 64×64 원화를 두 배로 확대
const colors={
  student:['#372136','#5c2c33','#8a4234','#ad553a','#da8050','#f7b871'],
  teacher:['#231c32','#30293e','#48425e','#625a7b','#82749a','#bcabc4'],
  parent:['#41233a','#603042','#894150','#ad5b59','#d97b6b','#f5ad79']
};
function shoulders(who) {
  const [cloth,fold,light]={
    student:['#283869','#172447','#49639f'], teacher:['#58a497','#327377','#88d3b5'],
    parent:['#875496','#59376c','#bc75a7']
  }[who];
  fill(cloth,[[5,65],[6,52,12,51],[26,47],[38,47],[53,52],[59,54,59,65]],ink,1.7);
  pen(light,[[7,60],[8,52,16,52]],2);
  pen(light,[[43,51],[54,52,56,58]]);
  fill(fold,[[13,64],[15,54],[19,62],[22,64]]);
  fill(fold,[[42,64],[48,56],[52,64]]);
  pen(ink,[[12,65],[14,58]]);pen(ink,[[50,65],[49,58]]);
  fill(shade,[[26,41],[38,41],[38,48],[41,51],[32,58],[24,51],[26,48]],jaw);
  fill(skin,[[27,48],[33,50,37,46],[38,50],[32,55]]);
  if(who==='student') {
    fill(white,[[22,50],[32,53],[41,49],[36,64],[29,64]],ink);
    for(const d of [-1,1]){
      fill(light,[[32+9*d,49],[32+15*d,55],[32+12*d,56],[32+14*d,58],[32+7*d,64],[32+4*d,64]],ink);
      pen('#fec876',[[32+9*d,50],[32+4*d,63]]);
      fill('#dfe8f7',[[32,53],[32+7*d,48],[32+10*d,51],[32+6*d,57]],'#6c7496');
      pen(white,[[32+2*d,53],[32+7*d,50]],2);
    }
    fill('#126560',[[28,54],[35,54],[34,58],[36,64],[28,64],[30,58]],ink);
    bar(30,55,4,2,'#43c09e');pen('#98eed3',[[30,61],[34,59]]);bar(30,57,4,1,'#16455f');
    pen('#a8dff5',[[42,61],[46,61]]);glint(44,57,gold);
  } else if(who==='teacher'){
    fill('#fffaf1',[[24,49],[31,52],[39,49],[35,64],[28,64]],'#31516a');
    pen(cream,[[30,53],[31,63]],2);
    pen('#457380',[[31,54],[31,63]]);
    for(const y of [55,59,63])bar(32,y,2,1,'#cb7450');
    fill('#d6eaf0',[[24,48],[31,52],[27,56],[23,51]],'#597a87');
    fill('#d6eaf0',[[38,48],[32,52],[35,56],[40,51]],'#597a87');
    for(const d of [-1,1]) {
      pen(fold,[[32+12*d,51],[32+7*d,61],[32+6*d,64]],3);
      pen('#baf5d8',[[32+12*d,51],[32+7*d,63]]);
    }
    bar(42,56,7,1,ink);bar(44,53,2,4,gold);bar(47,54,1,3,'#ffffff');
    fill('#faf4d2',[[8,57],[18,54],[22,65],[9,65]],ink);
    fill('#2e5569',[[7,59],[20,55],[23,65],[8,65]],ink);bar(12,60,4,1,gold);
  } else {
    fill('#f78c6d',[[22,46],[38,46],[44,51],[41,57],[31,60],[19,55]],'#77324d');
    fill('#ffe497',[[22,47],[29,52],[43,49],[40,54],[29,57],[20,52]],'#a05547');
    pen('#fff6ca',[[23,49],[30,54],[43,50]],2);
    fill('#ffc275',[[36,55],[43,54],[50,62],[42,61],[41,66],[37,63]],'#803650');
    pen('#fff9d6',[[40,56],[44,60]],2);
    ellipse(39,54,3,3,'#813652'); ellipse(39,54,2,2,gold); dot(38,53,white);
    pen(light,[[17,54],[27,63]],2);
  }
}

function eye(x,y,d,who) {
  const brow=colors[who][1];
  if(who==='parent'){
    pen(brow,[[x-4,y-5],[x,y-9,x+4,y-5]]);
    pen(ink,[[x-4,y+1],[x,y-4,x+4,y+1]],2);
    dot(x+5*d,y-1,ink);bar(x-1,y+2,3,1,shade);
    return;
  }
  pen(brow,[[x-4,y-6],[x,y-8,x+3,y-6]]);
  const irises=who==='teacher'?['#453356','#6f577c','#ca9191']:['#5a2d30','#944137','#ed8d42'];
  sprite(x-4,y-4,[
    '..kkkkk..',
    '.kkkkkkk.',
    'wkkdddkkw',
    'wkkdddkkw',
    'wkddddddw',
    'wkmdmdwkw',
    '.kmhmhmk.',
    '..khhhk..',
    '...kkk...'
  ],{k:ink,w:white,d:irises[0],m:irises[1],h:irises[2]});
  bar(x-2,y-2,2,2,white);dot(x+2,y+1,white);
  dot(x+4*d,y-3,ink);
  dot(x+5*d,y-4,ink);
}
function face(who) {
  const teacher=who==='teacher';
  for(const x of (who==='student'?[]:[12,52])){
    ellipse(x,35,4,5,jaw);ellipse(x,35,3,4,skin);ellipse(x,36,2,2,shade);
  }
  const shape=[[12,29],[12,11,32,11],[52,11,52,30],[52,40,45,43],[37,48,32,48],[26,48,18,43],[12,39,12,29]];
  fill(shade,shape,'#71343b',1.6);
  fill(skin,[[14,25],[23,16,39,17],[51,22,50,30],[50,39,43,43],[35,47,32,47],[26,47,18,41],[13,37,14,25]]);
  ellipse(32,36,16,9,lit);
  for (const d of [-1,1]) {
    ellipse(32+12*d,37,3.8,1.9,blush);
    bar(32+11*d,37,1,1,'#ed6a6f');bar(32+13*d,37,1,1,'#ed6a6f');
    eye(32+(who==='student'?7:8)*d,31,d,who);
  }
  dot(32,36,shade);
  if(teacher) {
    const rim='#78404a';
    for(const d of [-1,1]){
      const x=32+8*d;
      const frames=[[x-7,29],[x-6,26,x+5,27],[x+7,27,x+7,30],[x+7,37,x,37],[x-7,37,x-7,29]];
      pen(rim,frames,1.45);pen('#ba7048',[[x-5,36],[x,38,x+5,36]]);
      bar(x-5,28,3,1,white);dot(x-6,29,white);
      pen(rim,[[x+7*d,29],[x+11*d,28]],2);
    }
    bar(31,30,3,1,rim);
    pen(rose,[[28,40],[32,43,36,40]],1.35);
    dot(33,42,blush);
  } else if(who==='parent'){
    pen(rose,[[27,39],[32,44,37,39]],1.4);bar(30,42,5,1,'#ed695c');bar(31,43,3,1,'#ffbfa0');
  } else {
    fill('#de5053',[[28,39],[36,39],[35,44,32,44],[29,44,28,39]],'#7c3043');
    bar(30,42,5,1,'#ff9191');bar(31,43,3,1,'#ffb994');
  }
}

function longHair(who) {
  const [outline,shade,base,light,shine,sheen]=colors[who];
  if(who==='student'){
    fill(base,[[19,12],[12,5,8,11],[0,18,5,32],[7,40,1,46],[7,49,12,43],
      [10,48,5,51],[17,53,20,39],[21,27,18,20]],outline,1.8);
    pen(light,[[17,12],[4,8,7,33],[9,42,6,44]],2.6);
    fill(shade,[[13,16],[17,16],[20,37],[17,49,10,50],[16,43,13,36]]);
    pen(shine,[[6,22],[7,15,12,14]],2);bar(5,24,3,2,sheen);
    pen(shade,[[10,27],[13,39,8,45]]); pen(outline,[[6,33],[10,38,6,43]]);
  } else if(who==='teacher'){
    fill(shade,[[10,18],[3,35,10,39],[8,45,5,47],[8,49,11,47],[15,53,22,48],[26,51,38,47],
      [47,53,55,46],[59,48,61,45],[56,43,57,32],[57,8,36,6]],outline,2);
    for(const x of [11,15,47,51]) pen(base,[[x,36],[x+5,46,x,48]],2);
  } else {
    fill(shade,[[9,20],[2,23,6,32],[0,42,8,44],[7,49,16,49],[20,54,25,47],
      [43,47],[52,54,56,46],[63,42,59,36],[62,29,56,24]],outline,2);
    fill(base,[[15,14],[5,19,8,29],[0,37,11,41],[6,34,15,29]]);
    pen(light,[[14,18],[6,22,10,31],[4,35,8,38]],2);pen(light,[[6,39],[10,42,9,44]]);
    pen(shine,[[8,22],[9,20,11,19]],2);
    pen(base,[[55,24],[61,31,55,35],[62,40,55,43]],3);
    pen(light,[[53,23],[59,30,54,34]]);
    pen(outline,[[9,41],[14,39,12,35]]);
    pen(base,[[10,44],[14,47,16,45]],2);
  }
}
function fringe(who) {
  const [outline,shadow,base,light,shine,ray]=colors[who];
  if(who==='student') {
    const hair=[[10,32],[6,11,22,6],[33,1,39,6],[48,6,53,13],[60,24,54,34],[52,42,55,45],
      [47,43,48,30],[40,25,39,17],[38,23,41,26],[34,24,33,17],[31,23,25,25],
      [28,22,27,17],[23,25,17,26],[17,33,14,36],[13,40,16,42],[9,40,10,32]];
    fill(base,hair,outline,1.6);
    fill(shadow,[[10,31],[16,24,15,32],[12,39,15,41],[10,40]]);
    fill(shadow,[[47,23],[53,26,51,36],[51,41,53,43],[48,43,49,30]]);
    fill(light,[[12,23],[14,9,26,8],[34,5,39,8],[21,9,19,23],[16,21,12,23]]);
    fill(light,[[20,21],[23,8,32,8],[30,13,27,15],[22,22]]);
    pen(light,[[31,22],[31,11,35,9]],2);
    pen(light,[[38,8],[49,9,52,19]],2);
    pen(shadow,[[35,7],[20,6,17,24]]);
    pen(shadow,[[36,8],[43,10,45,22]]);
    pen(shadow,[[32,9],[29,13,28,17]]);
    pen(shine,[[14,18],[16,12,24,11]],2.5);pen(shadow,[[22,23],[24,20,25,16]]);
    pen(shine,[[26,12],[30,10,31,10]]);pen(shine,[[34,10],[35,15]]);
    pen(shine,[[44,13],[49,15,49,17]],2);
    bar(14,21,1,3,light);bar(35,13,1,1,ray);bar(16,15,2,2,ray);bar(21,12,2,1,ray);dot(24,14,ray);bar(15,19,1,2,ray);
    pen(ray,[[47,21],[51,19]],2);pen('#ff9b91',[[48,24],[52,22]],2);bar(48,20,2,1,white);
    // 머리를 묶은 리본
    fill('#218675',[[12,12],[6,10,4,5],[3,2,11,4],[15,5],[18,1,23,2],[25,8,16,11],
      [14,19],[10,16]],ink);
    pen('#74ead0',[[5,5],[11,4,14,8]],2);pen('#74ead0',[[17,7],[19,3,22,4]],2);
    bar(12,7,4,4,'#15545b');bar(13,7,2,2,'#70e5bb');
    glint(8,7,gold);
  } else if(who==='teacher'){
    const fringe=[[9,33],[3,13,20,7],[27,2,39,6],[59,6,56,33],[53,40,56,44],
      [50,42,50,30],[42,25,39,15],[37,21,41,24],[35,21,36,16],
      [31,24,20,24],[13,24,12,31],[14,39,10,42],[11,39,9,33]];
    fill(base,fringe,outline,1.7);
    fill(light,[[10,25],[11,10,26,9],[34,6,38,9],[31,13,27,18],[20,21,10,25]]);
    fill(shadow,[[13,25],[28,20,35,14],[31,23,20,23]]);
    fill(shadow,[[39,11],[47,24,54,24],[50,30],[44,26,39,11]]);
    pen(outline,[[10,32],[11,20,26,18],[36,13,37,9]]);
    pen(shadow,[[11,25],[17,9,31,9]]);
    pen(light,[[42,9],[53,12,54,25]],3);
    pen(shadow,[[43,10],[46,21,55,22]]);
    pen(shine,[[14,20],[19,13,24,13]],2.8);
    pen(shine,[[32,10],[29,11]]);
    pen(shine,[[48,14],[51,16,52,19]],2);
    bar(17,16,3,1,ray);dot(22,13,ray);dot(52,18,ray);dot(13,21,ray);
    for (const x of [11,53]) {ellipse(x,39,1.5,1.5,gold); dot(x,38,white);}
  } else {
    const fringe=[[9,32],[7,29,12,16],[13,8,24,8],[33,1,44,7],[55,5,57,21],
      [60,28,54,33],[50,30,49,25],[40,24,33,16],[28,23,23,23],[25,20,26,17],
      [23,23,15,26],[15,33,9,32]];
    fill(base,fringe,outline,1.7);
    fill(shadow,[[14,25],[26,14,28,13],[26,20,14,25]]);
    fill(shadow,[[32,12],[44,21,53,20],[44,23,32,15]]);
    fill(light,[[12,21],[16,9,24,10],[30,4,39,7],[29,9,24,16],[14,16,12,21]]);
    fill(light,[[35,10],[51,4,55,20],[51,12,47,16],[37,15,35,10]]);
    pen(shadow,[[32,10],[48,4,53,18]]);pen(shadow,[[30,10],[17,10,12,26]]);
    pen(shadow,[[46,16],[50,23,56,21]]);pen(light,[[55,28],[52,40,57,41]]);pen(shadow,[[13,22],[22,18,25,15]]);
    pen(shine,[[15,17],[19,11,22,12]],2);
    pen(shine,[[25,11],[29,7,33,8]],2);
    pen(shine,[[41,13],[46,11,52,15]],2);
    bar(19,13,2,1,ray);dot(28,9,ray);bar(44,12,2,1,ray);
    for(const x of [11,53]){
      bar(x,38,1,3,gold);ellipse(x,41,2,2,'#e28a38');ellipse(x,40,1.6,1.6,'#fff2a0');dot(x-1,39,white);
    }
  }
}
function drawGuest(who,id) {
  sheet(64);
  longHair(who);
  shoulders(who);
  face(who);
  fringe(who);
  write('customer-'+id,2);
}
drawGuest('student',1);
drawGuest('teacher',2);
drawGuest('parent',3);

/* 재료 9종, 32×32 → 64×64 */
const dark='#302640', lead='#445377', porcelain='#b2e7db', fog='#d8f6ff';
function seal(x,y,w,h,fill,edge=dark) {
  bar(x,y,w,h,edge); bar(x+1,y+1,w-2,h-2,fill);
}
function paw(x,y,color) {
  ellipse(x,y+1,3,2,color);bar(x-4,y-2,2,2,color);bar(x-1,y-4,2,3,color);bar(x+2,y-2,2,2,color);
}
function vanilla(x,y) {
  for(const [u,v] of [[-1,-3],[2,-2],[3,1],[0,3],[-3,1]]){
    ellipse(x+u,y+v,2.6,2.3,'#bc6632');
  }
  for(const [u,v] of [[-1,-3],[2,-2],[3,1],[0,3],[-3,1]]) ellipse(x+u,y+v,2,1.8,'#fff7cb');
  ellipse(x,y,2,2,'#ffab14');dot(x,y,'#d76429');
}
function straw(x,y,n) {
  bar(x-1,y-n,5,n,dark); bar(x,y-n+1,3,n,'#ff6574');
  for(let i=2;i<=n-2;i+=5)pen(white,[[x,y-i],[x+2,y-i-1]],1.5);
}
function ingredients() {
  // 컵 둘은 고양이 발바닥, 아이스는 줄무늬 빨대
  sheet(32);
  straw(16,10,9);
  fill('#8bbeda',[[6,11],[25,11],[22,29],[10,29]],dark,1.8);
  fill('#d1f4fd',[[8,12],[23,12],[21,26],[11,26]]);
  pen(white,[[9,12],[11,22]],2);
  bar(13,27,6,1,white); paw(16,19,'#5694af');
  seal(4,8,24,5,'#afe4f9'); bar(6,9,19,1,white);
  write('cup-ice',2);
  sheet(32);
  pen(dark,[[21,10],[30,7,29,15],[29,21,21,21]],5);
  pen(porcelain,[[21,10],[30,7,29,15],[29,21,21,21]],2);
  fill('#48a19d',[[3,8],[23,8],[23,22],[22,27,16,27],[10,27],[3,27,3,21]],dark,2);
  fill('#8cdec4',[[4,9],[21,9],[20,22,17,23],[11,24,4,22]]);
  ellipse(13,8,10.8,3.5,dark);ellipse(13,8,9.4,2.3,cream);ellipse(13,9,7,1.2,'#6eb7ac');
  pen(white,[[5,12],[5,18]],1.5);
  paw(13,18,cream);write('cup-mug',2);

  sheet(32);
  for(const [x,y] of [[4,4],[13,14]]) {
    fill('#498edb',[[x+2,y+1],[x+13,y],[x+16,y+4],[x+14,y+14],[x+3,y+14],[x,y+10]],dark,1.8);
    fill('#96ddfa',[[x+2,y+2],[x+13,y+1],[x+12,y+11],[x+2,y+11]]);
    pen(fog,[[x+4,y+9],[x+9,y+5]],3);
    pen(white,[[x+2,y+8],[x+2,y+3],[x+12,y+2]],2);
    bar(x+4,y+12,5,1,'#9cebff');
  }
  glint(24,7,'#60c5fc');write('ice',2);

  sheet(32);
  fill('#97b0d1',[[5,8],[26,8],[23,27],[8,27]],dark,2);
  fill('#602a2b',[[7,9],[24,9],[22,24],[9,24]]);
  fill('#933c21',[[10,16],[19,19,23,14],[21,22],[11,23]]);
  ellipse(15.5,9,11.5,4,dark);ellipse(15.5,9,10,2.7,'#f1a340');
  ellipse(16,9,7,1.6,'#813b1b');bar(11,8,4,1,'#ffdd7d');
  pen(white,[[8,12],[9,18]],2);bar(11,25,8,1,white);
  write('shot',2);

  sheet(32);
  fill('#3584d3',[[16,2],[24,12,25,18],[27,29,16,29],[5,29,6,18],[8,12,16,2]],dark,2);
  fill('#62c4fc',[[16,4],[23,14,23,18],[20,25,11,24],[6,21,10,14]]);
  pen('#c1f5ff',[[16,6],[9,15,10,20]],2);
  pen(white,[[14,11],[11,15,11,18]],2);
  bar(12,20,2,2,white);bar(16,25,5,1,'#7de1ff');glint(21,19,'#d1ffff');
  write('water',2);

  sheet(32);
  seal(9,2,15,5,'#94cdf9');
  fill('#fffeee',[[5,10],[9,6],[23,6],[26,10],[26,29],[5,29]],dark,1.8);
  fill('#93cffa',[[20,10],[23,6],[25,10],[25,28],[20,28]],lead);
  bar(6,10,14,2,'#4284ca');bar(6,24,14,4,'#8cdff9');
  bar(6,23,14,1,'#3779ac');bar(21,23,4,5,'#3b8cc9');
  bar(10,3,12,1,white);
  fill('#4da5d9',[[13,13],[20,22,13,22],[6,22,13,13]]);
  bar(11,18,1,2,white);
  write('milk',2);

  sheet(32);
  for(const x of [9,17])pen('#86597b',[[x,2],[x-3,3,x,5],[x+2,6,x,7]],2);
  pen(dark,[[21,14],[31,12,29,19],[29,24,21,23]],3);
  fill('#697fa7',[[3,11],[23,11],[23,26],[21,29],[9,29],[7,27],[7,15]],dark,1.8);
  fill('#a6c3d6',[[7,14],[19,14],[18,27],[9,27]]);
  bar(9,14,3,13,white);bar(18,15,1,12,'#435887');
  ellipse(14,12,10,3,dark);ellipse(14,12,8.6,2.2,white);
  for(const [x,y] of [[10,11],[14,10],[18,11]])ellipse(x,y,2.8,2.1,'#fff6dd');
  write('steamed-milk',2);

  sheet(32);
  seal(12,5,8,7,'#fd963b');seal(11,2,15,4,'#834469');bar(13,3,8,1,'#ffc966'); bar(23,6,3,2,dark);
  fill('#df6723',[[11,10],[20,10],[24,14],[24,28],[8,28],[8,14]],dark,2);
  bar(10,14,11,12,gold);bar(11,12,9,2,'#ffe474');bar(10,14,2,7,'#fff6bd');
  vanilla(16,20);write('vanilla',2);

  sheet(32);
  fill('#c3324b',[[8,9],[23,9],[26,13],[26,26],[24,28],[7,28],[5,26],[5,13]],dark,1.8);
  seal(6,5,20,6,'#ee4658');
  for(let i=8;i<=22;i+=4) bar(i,6,2,4,'#ffeac8');
  bar(7,12,17,12,'#ff8190');bar(8,12,2,7,'#fff4dd');
  bar(7,15,18,10,'#fff1ca');
  sprite(11,13,['..gg.g...', '...gggg..', '.rrggrrr.', 'rhrrrrrrr', 'rrrhrrrhr', '.hrrrrrr.', '.rrrhrh..', '..rrrrr..', '...rrr...','....r....'],{g:'#2c9160',r:'#ea3e53',h:'#fff798'});
  write('strawberry',2);
}
ingredients();

/* 완성 음료는 힘 있게 보이는 48×48 원화로, 시럽과 우유, 딸기청, 라떼 아트를 구별합니다. */
function iced(kind){
  sheet(48);
  const coffee=kind==='americano', berry=kind==='strawberry-latte', syrup=kind==='vanilla-latte';
  const glass=[[9,12],[39,12],[35,43],[33,45],[15,45],[13,43]];
  fill('#92bfdb',glass,dark,2);
  pen(fog,[[11,13],[15,42],[31,43]],2);
  pen('#60a1c5',[[37,13],[34,42]]);
  const drink=[[11,12],[37,12],[33,42],[15,42]];
  fill(berry?'#bf3046':coffee?'#5c2930':syrup?'#e09b49':'#bd8563',drink);
  if(berry) {
    fill('#ff6373',[[14,27],[34,28],[32,39],[16,39]]);
    fill('#ffb1bc',[[12,14],[36,14],[33,32],[30,37,28,32],[24,28,22,34],[21,35,19,33],[15,30]]);
    fill(cream,[[12,14],[36,14],[34,26],[29,30,27,26],[24,22,20,28],[15,30,13,24]]);
    for(const [x,y] of [[19,31],[29,27],[18,36],[23,38],[26,32],[31,37]]){
      ellipse(x,y,2.1,1.7,'#cf2448');dot(x,y-1,'#ffbca1');
    }
  } else if(coffee) {
    fill('#913723',[[13,18],[35,19],[33,33],[29,34,24,33],[19,31,16,35]]);
    fill('#b8532a',[[12,14],[35,14],[34,25],[28,31,19,27],[15,26]]);
    pen('#f38437',[[18,30],[19,33,24,32]]);
    bar(23,38,5,1,'#995136');
  } else {
    fill(syrup?'#ffdf8b':'#eed2a6',[[12,16],[35,16],[32,38],[27,42,17,39]]);
    fill(cream,[[13,22],[34,24],[32,36],[27,33,24,37],[18,40,16,35]]);
    fill('#a7582e',[[11,13],[36,13],[34,25],[28,24,29,29],[25,31,25,25],[22,21,19,27],[15,26,13,24]]);
    fill('#6e3231',[[12,13],[35,13],[34,20],[24,23,17,20],[13,23]]);
    pen('#d8884a',[[15,25],[22,19,24,25]]);
    if(syrup) {
      bar(18,39,12,2,'#ef9b29');pen('#ffc042',[[18,32],[22,37,30,31]],2);
    }
  }
  straw(26,14,13);
  for(const [x,y] of [[18,16],[30,18],[23,22]]){
    fill('#b3eaff',[[x-3,y-1],[x+2,y-3],[x+3,y+2],[x-2,y+3]],'#699abb');
    pen(white,[[x-1,y+1],[x-2,y-1],[x+1,y-2]]);
  }
  seal(7,10,35,5,'#bde5f3');bar(9,11,30,1,white);bar(10,13,27,1,'#89c4da');
  pen('#b3e8fa',[[12,16],[13,25]],2);pen(white,[[13,17],[14,24]],1.3);pen(white,[[14,29],[15,33]]);
  bar(34,20,1,4,white);bar(17,43,10,1,white);bar(14,28,1,2,white);
  if(syrup) vanilla(29,32);
  glint(7,25,'#ffc536');glint(42,7,'#f9a332');
  write('drink-'+kind);
}
function hot(kind) {
  sheet(48);
  const coffee=kind==='hot-americano',syrup=kind==='hot-vanilla-latte';
  const [glaze,ceramic,rim]=coffee?['#ef8366','#b4494c','#ffb780']:syrup?['#ffca61','#e3832d','#ffe393']:
    ['#6cc9bc','#358888','#bcf1d6'];
  for(const x of [15,24]) {
    pen('#a06e70',[[x,10],[x+4,9,x,6],[x-4,4,x,2]],2.2);
    pen(cream,[[x+1,9],[x+4,9,x+1,6],[x-3,4,x+1,2]]);
  }
  ellipse(23,40,21,5.8,dark);ellipse(23,39,20,5,ceramic);ellipse(23,38,19,4.2,'#fff9d7');
  ellipse(23,38,15,3,'#db9c6c');
  const handle=[[34,21],[46,17,44,26],[43,32,33,33]];
  pen(dark,handle,6);pen(ceramic,handle,3);pen(rim,[[35,21],[44,17,44,25]],1.6);
  fill(ceramic,[[5,18],[37,18],[37,31,33,36],[29,40,20,40],[7,40,6,28]],dark,2.2);
  fill(glaze,[[6,20],[35,21],[30,38,19,37],[6,36,6,20]]);
  fill(rim,[[7,20],[15,24],[12,32,16,36],[7,34]]);
  ellipse(21,18,17,6.9,dark);ellipse(21,18,15.6,5.6,'#fff3d5');ellipse(21,19,14.2,4.5,coffee?'#4d252e':'#c5793e');
  pen(coffee?'#b7582b':'#ffbc67',[[9,18],[16,14,28,16],[33,17,33,19]]);
  if(!coffee) {
    fill(cream,[[21,19],[16,14,14,18],[13,20,21,23],[29,20,27,18],[25,15,21,19]]);
    pen('#fff4d3',[[11,18],[11,20,16,21]]);bar(28,20,3,1,cream);
  } else {
    bar(12,17,4,1,'#f4bb73');bar(28,20,4,1,'#cc7344');dot(14,20,'#d89b66');
  }
  pen(dark,[[5,18],[6,34,12,37]],1.8);
  if(syrup) vanilla(21,31);
  else paw(21,31,cream);
  pen(white,[[10,24],[11,29]],2);bar(17,37,6,1,rim);
  glint(5,10,'#ffbc33');glint(39,14,'#ffb535');
  write('drink-'+kind);
}
for (const name of ['americano','iced-latte','strawberry-latte','vanilla-latte']) iced(name);
for (const name of ['hot-americano','hot-latte','hot-vanilla-latte']) hot(name);

/* 240×135 카운터 배경. 중앙은 투명 컵과 음료가 잘 읽히게 비워 둡니다. */
function machine() {
  const rim='#5f3c48', shadow='#386267', mint='#7ec2ac', gold='#e6a158';
  // 좌측 머신 위 머그와 접시
  for(const [x,y,col] of [[16,39,'#fff5d8'],[30,39,'#ff9d85'],[45,39,'#fff5d8'],[60,39,'#fcba66']]) {
    pen(rim,[[x+9,y+1],[x+14,y],[x+14,y+5],[x+9,y+5]],2);
    fill(col,[[x,y],[x+10,y],[x+9,y+8],[x+1,y+8]],rim);
    bar(x+1,y+1,2,5,white);bar(x+3,y+7,6,1,'#d9926e');
    bar(x+2,y+3,6,1,'#f7d9ae');
  }
  fill(mint,[[12,51],[14,46],[73,46],[77,50],[77,94],[12,94]],rim,1.7);
  bar(15,48,57,2,'#bbf0cb');bar(73,51,3,43,'#3f8782');bar(14,51,1,38,'#e1ffe1');
  seal(17,52,51,10,shadow,rim);
  for(const x of [21,25,29,51,55,59]){bar(x,55,2,3,gold);bar(x,55,2,1,'#ffed98');}
  ellipse(40,57,7,7,rim);ellipse(40,57,6,6,gold);ellipse(40,57,5,5,cream);
  pen(rim,[[40,57],[43,54]]);bar(39,57,2,2,rim);
  pen('#bd774c',[[37,54],[39,53],[42,53]]);
  seal(19,66,50,24,'#4f4852',rim);
  bar(21,70,46,18,'#726574');bar(22,71,1,16,'#a38984');
  for(const x of [25,46]){
    seal(x,65,11,6,'#9bc4c5',rim);
    bar(x+2,66,2,4,'#e8f7d8');bar(x+7,66,2,4,'#527781');bar(x+4,71,3,3,rim);
    seal(x+10,67,10,4,rim,rim);bar(x+11,68,8,1,'#cd7d54');
    seal(x+8,79,5,5,'#695456',cream);
    fill('#ebc293',[[x-1,78],[x+9,78],[x+8,85],[x+1,85]],rim);
    bar(x,79,8,3,cream);bar(x+1,79,2,5,white);
    bar(x-2,86,14,1,cream);
  }
  seal(17,89,55,4,'#ecc37d',rim);
  for(let x=20;x<71;x+=3)bar(x,90,1,2,rim);
  pen(rim,[[73,64],[72,78],[79,84]],2);
}
function display() {
  // 딸기 케이크와 크루아상 진열대
  const border='#77444b', metal='#a45f55', glass='#b8e4d5';
  fill(glass,[[163,67],[171,52],[226,52],[235,67],[235,95],[163,95]],border,2);
  bar(171,54,55,37,'#83beba');bar(172,55,53,1,'#499693');
  for(const y of [72,89]){
    bar(164,y,70,3,metal);bar(164,y,70,1,'#fff2c6');
  }
  for(const [x,col] of [[171,'#ff97a1'],[191,'#f8bc59'],[211,'#ff97a1']]) {
    ellipse(x+6,70,9,2,'#d2f4eb');
    seal(x,62,14,9,'#fff4d6','#9e7167');bar(x+1,65,12,2,col);
    bar(x+1,68,12,1,col);bar(x+11,63,2,6,'#eaae82');
    for(let i=0;i<3;i++)ellipse(x+2+i*4,62,3,2,white);
    ellipse(x+6,60,3,3,'#e13e56');bar(x+5,58,1,2,'#ffae7a');
    bar(x+6,56,3,1,'#38825c');
  }
  for (const x of [169,184,199,214]) {
    ellipse(x+6,87,8,2,'#fff7ce');
    fill('#dc7a30',[[x,85],[x+4,72,x+13,84],[x+7,87],[x+1,86]],'#894638');
    ellipse(x+6,81,4,3,'#fea838');
    pen('#ffe386',[[x+2,83],[x+5,77,x+8,79]],1.7);
    pen('#ad4f2b',[[x+5,79],[x+4,84]]);
  }
  for(const [x,y,n] of [[170,69,10],[176,69,10],[210,80,7],[222,65,8]]){
    pen('#d2f8ee',[[x,y],[x+n*.5,y-n]],1.5);
  }
  bar(163,92,72,3,metal);bar(163,92,71,1,gold);
  for(const x of [165,230]){bar(x,67,2,25,metal);bar(x,68,1,21,'#ffd699');}
}
function leaves(x,y,d=1) {
  const leaf='#39845a';
  pen('#517747',[[x,y],[x+d*2,y-9],[x+d*9,y-15]]);
  for(const [dx,dy,col] of [[2,-9,leaf],[6,-14,'#4d9e59'],[-7,-10,leaf],[-8,-5,'#74bb5d'],[9,-6,'#489d58'],[1,-3,'#87c646']]){
    const u=x+dx*d,v=y+dy;
    fill(col,[[u-4,v-2],[u+2,v-5,u+4,v+2],[u-2,v+5,u-4,v-2]],'#43653e');
    pen('#b6dc6e',[[u-3,v-2],[u,v]]);
  }
}
function table() {
  bar(0,95,240,40,'#fbc482');
  bar(0,95,240,2,'#a55941');bar(0,97,240,2,'#d98955');bar(0,99,240,1,'#ffeab1');
  for (let y=109;y<=135;y+=12) {
    bar(0,y,240,1,'#e59860');bar(0,y+1,240,1,'#ffdf97');
    for(let i=0;i<18;i++){
      const x=(y+i*61)%240, v=y-(i*5%9+1);
      bar(x,v,2+(i*13%19),1,i%2?'#ffda99':'#f2b071');
    }
  }
  fill('#ffe1a1',[[98,100],[155,100],[132,135],[63,135]]);
  for(let y=109;y<135;y+=12){bar(199-y,y,59,1,'#f6b977');bar(198-y,y+1,59,1,'#fff0bb');}
  pen('#fff1ba',[[98,100],[63,135]]);
  // 좌우 체크 매트
  for(let y=102;y<135;y++) for(let x=0;x<240;x++) {
    const k=6+(y-102)/7;
    const u=Math.floor((x-120)/k)&1,v=Math.floor((y-100)/5)&1;
    if(x>61-(y-102)/2&&x<184+(y-102)/2)continue;
    dot(x,y,u+v===0?'#fffbdf':u+v===2?'#d65a59':'#ffac93');
  }
  // 흰 도자기 화분
  ellipse(28,120,22,4,'#b1464a');
  fill('#fff8d7',[[11,101],[40,101],[36,120],[16,120]],'#71394a',2);
  fill('#edb67f',[[34,103],[39,103],[35,119],[19,119],[30,117,34,103]]);
  pen('#ffffff',[[16,106],[18,114]],2);
  paw(25,111,'#589879');
  leaves(23,103);leaves(30,99,-1);
  // 크림과 딸기 스콘
  ellipse(211,121,22,6,'#9d404e'); ellipse(211,118,22,6,'#fce8ac');
  ellipse(211,118,20,5,'#57948d');ellipse(211,118,19,4,cream);
  fill('#d97027',[[197,111],[203,98,220,104],[224,109,222,116],[217,119,201,117]],'#844539',2);
  ellipse(210,111,12,4,'#ffb64c');ellipse(208,108,11,4,'#ffeead');
  for(const [x,y] of [[202,107],[210,108],[215,106],[208,105]])ellipse(x,y,5,3,white);
  fill('#f34a5a',[[205,100],[209,93,215,97],[218,99,214,104],[210,107,205,100]],'#9e364a');
  bar(207,98,3,1,'#ffe481');dot(211,101,white);bar(208,95,6,2,'#519652');
}
function cafe() {
  sheet(240,135);
  const wood='#a35542', honey='#e4925b';
  bar(0,0,240,135,'#ffdba4');
  for(let y=12;y<94;y+=10) {
    bar(0,y,240,1,'#f3b279');
    for(let x=(y%20===2?0:10);x<240;x+=20)bar(x,y,1,10,'#f3bc81');
  }
  seal(71,5,99,86,'#fff4d8',wood);
  seal(75,7,91,81,'#ffce8f',honey);
  seal(78,8,85,77,'#bcedfc',wood);
  bar(79,29,83,55,'#cef4f4');bar(79,52,83,32,'#e6f9e7');
  for(const [x,y,r] of [[100,30,8],[89,30,11],[101,25,5],[137,43,6],[148,39,11],[153,44,8]]) {
    ellipse(x,y,r,r*.66,'#fffaea');
  }
  bar(79,32,31,4,'#fffaea');bar(126,44,36,4,'#fffaea');
  for(let x=81;x<163;x+=3){
    const r=Math.abs(x-120)/3;
    ellipse(x,79,r*.5+1,r+(x%7),'#aadab0');
    ellipse(x,81,r*.5+1,r+(x%5)-1,'#c8e5a4');
  }
  fill('#e4fcf0',[[99,10],[116,10],[81,53],[81,31]]);
  fill('#e4fcf0',[[121,10],[126,10],[82,66],[82,61]]);
  for(const x of [77,159]){bar(x,10,5,77,honey);bar(x+2,10,2,76,'#fff4d2');}
  bar(70,85,102,9,wood);bar(70,85,102,5,'#ffdc9e');bar(70,87,102,3,honey);
  for(const x of [5,177]) {
    seal(x,31,60,6,honey,wood);bar(x+1,32,58,1,'#ffe4a3');
    for(const off of [4,51])bar(x+off,37,3,4,wood);
  }
  // 커피 빈과 시럽, 선반에 놓인 화분
  for(const [x,col] of [[11,'#397471'],[25,'#cb5a4e'],[40,'#efaa32'],[187,'#d45068'],[199,'#a2554e']]) {
    seal(x,17,10,14,col,wood);seal(x+1,14,8,4,cream,wood);
    bar(x+2,19,2,10,'#ffc67c');bar(x+2,22,6,5,'#fff3d0');bar(x+4,23,2,3,col);
  }
  seal(214,23,15,8,'#db6944',wood);leaves(221,23);
  for(const x of [66,172]) {
    bar(x,0,2,16,'#835238');ellipse(x,22,9,4,'#ffc767');
    ellipse(x,22,4,4,white);
    fill('#538878',[[x-10,21],[x-5,14],[x-3,12],[x+4,12],[x+10,21]],'#5d4844');
    bar(x-8,20,16,1,'#acdeb0');
  }
  // 차양의 한 줄 주름
  for(let x=0;x<240;x+=16) {
    const y=x<70||x>150?7:3,red=(x/16)%2===0;
    fill(red?'#ef7560':'#fff4ce',[[x,0],[x+16,0],[x+16,y],[x+8,y+8,x,y]],red?'#b34f43':'#d7915d');
    bar(x+1,1,15,2,red?'#ff9c71':white);
  }
  machine();
  display();
  table();
  return scale(c,4);
}
const bg=cafe();
for(const cmd of ['magick','convert']){
  try {
    execFileSync(cmd,['png:-','-define','webp:lossless=true','-quality','100',join(OUT,'counter-bg.webp')],{input:png(bg)});
    console.log('  counter-bg.webp  960×540');
    break;
  } catch(err) {
    if(err.code!=='ENOENT')throw err;
    if(cmd==='convert')save(OUT,'counter-bg.png',bg);
  }
}
