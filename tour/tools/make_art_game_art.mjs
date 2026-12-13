/* 미술실 · 녹원예술제 포스터, 물감 통, 팔레트.
 * node tour/tools/make_art_game_art.mjs [출력 폴더]   (Node.js 22.2+)
 * 포스터와 팔레트의 투명한 칸에 게임에서 섞은 RGB를 채웁니다.
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, box, scale, save } from './pixel.mjs';

const OUT = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..', 'img', 'games', 'art');
mkdirSync(OUT, {recursive:true});
const ink = '#31284c', navy = '#30376b', white = '#ffffff', paper = '#fff9e7';
const gold = '#ffc746', coral = '#ed4f71', berry = '#ae3554', teal = '#328887';
// 임시 색 네 개는 저장 직전에 투명, 반투명 흰색, 두 가지 그림자로 변환합니다.
const clear='#010101', light='#010102', shade='#010103', soft='#010104';
function stencil(c) {
  const palette = [null,[0,0,0,0],[255,255,255,82],[39,20,70,69],[56,26,90,30]];
  for (let n=0;n<c.data.length;n+=4) {
    if(c.data[n]===1 && c.data[n+1]===1) c.data.set(palette[c.data[n+2]], n);
  }
  return c;
}
function oval(c,x,y,a,b,col) {
  for (let dy=-b;dy<=b;dy++){
    const r=Math.floor((a+.5)*Math.sqrt(1-(dy/(b+.5))**2));
    rect(c,x-r,y+dy,2*r+1,1,col);
  }
}
function disc(c,x,y,r,col) { oval(c,x,y,r,r,col); }
function line(c,x1,y1,x2,y2,col,size=1) {
  const count=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);
  for(let i=0;i<=count;i++)rect(c,Math.round(x1+(x2-x1)*i/count),Math.round(y1+(y2-y1)*i/count),size,size,col);
}
function polygon(c,points,col) {
  const ys=points.map(p=>p[1]);
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const xs=[];
    for(let i=0;i<points.length;i++){
      const [x1,y1]=points[i], [x2,y2]=points[(i+1)%points.length];
      if ((y1>y)!==(y2>y)) xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)));
    }
    xs.sort((a,b)=>a-b);
    for(let i=0;i<xs.length-1;i+=2)rect(c,xs[i],y,xs[i+1]-xs[i]+1,1,col);
  }
}
function sparkle(c,x,y,col=white) {
  rect(c,x-2,y,5,1,col);rect(c,x,y-2,1,5,col);
}
function star(c,x,y,r,col) {
  const pts=Array.from({length:10},(_,i)=>{
    const angle=i*Math.PI/5, k=i%2?r*.48:r;
    return [x+Math.round(k*Math.sin(angle)), y-Math.round(k*Math.cos(angle))];
  });
  polygon(c,pts,col);
}
function heart(c,x,y,col) {
  rect(c,x-3,y-3,3,1,col);rect(c,x+1,y-3,3,1,col);
  rect(c,x-4,y-2,9,3,col);
  for(let i=1;i<=4;i++) rect(c,x-4+i,y+i,9-2*i,1,col);
}
function petal(c,x,y,col) {
  for(const [a,b] of [[-2,-2],[2,-2],[-2,2],[2,2]])disc(c,x+a,y+b,2,col);
  disc(c,x,y,2,gold);
}

/* 그림 안의 글씨도 한 픽셀씩 그려서 저장할 때 같은 모양으로 남깁니다. */
function title(c) {
  const letters = [
    // 녹, 원, 예, 술, 제
    [[1,0,2,5],[1,4,10,2],[5,6,2,2],[0,8,12,2],[1,11,10,2],[9,12,2,4]],
    [[2,0,4,2],[1,1,2,4],[5,1,2,4],[2,4,4,2],[0,7,8,2],[3,9,2,2],[8,5,3,2],[10,0,2,12],[1,11,2,4],[1,14,11,2]],
    [[1,3,4,2],[0,4,2,7],[4,4,2,7],[1,10,4,2],[6,4,2,2],[6,9,2,2],[7,1,2,14],[10,0,2,16]],
    [[5,0,2,2],[3,1,2,2],[7,1,2,2],[1,2,2,2],[9,2,2,2],[0,5,12,2],[5,7,2,1],[1,8,10,2],[9,10,2,2],[1,11,10,2],[1,12,2,2],[1,14,10,2]],
    [[0,2,7,2],[2,4,2,5],[1,8,2,3],[0,10,2,3],[4,8,2,3],[5,10,2,3],[5,6,3,2],[7,1,2,14],[10,0,2,16]]
  ];
  const colours=['#cc315c','#11667e','#b83d75','#245491','#b74923'];
  const draw=(rim,offset,col)=>letters.forEach((strokes,i)=>{
    for(const [x,y,w,h] of strokes)rect(c,3+i*13+x-rim,16+y-rim+offset,w+rim*2,h+rim*2,col||colours[i]);
  });
  draw(2,2,navy);draw(2,0,white);rect(c,17,24,9,5,white);draw(0,0,null);
}

function campus(c) {
  rect(c,0,0,c.w,c.h,clear);
  for(const [x,y] of [[2,38],[78,35],[90,9],[190,39]]) {
    oval(c,x,y,24,4,light);oval(c,x+6,y-5,10,6,light);
    oval(c,x-7,y-3,12,5,light);
  }
  rect(c,0,51,c.w,38,'#a2ce7a');
  // 본관과 시계, 창문에 비친 빛
  rect(c,5,45,84,35,'#b27673');rect(c,6,46,82,34,'#ffdea4');
  rect(c,3,44,87,3,'#945668');rect(c,4,45,86,1,'#e9906d');
  rect(c,26,40,19,35,'#c9735f');rect(c,27,40,17,35,'#eea774');
  rect(c,25,39,21,3,'#985465');rect(c,26,39,19,1,'#f3b875');
  for(let y=50;y<72;y+=8) {
    for(let x=8;x<83;x+=7){
      rect(c,x,y,5,5,'#5f829c');rect(c,x+1,y+1,4,4,'#99d0df');
      rect(c,x+1,y+1,1,2,'#daffff');rect(c,x+2,y,1,5,'#fff5d7');
    }
    rect(c,5,y+5,81,1,'#de8b71');
  }
  disc(c,35,45,4,'#92516c');disc(c,35,45,3,paper);
  rect(c,35,43,1,3,navy);rect(c,35,45,3,1,navy);
  // 교정의 나무와 꽃
  for(const x of [1,15,62,73,134,149,179,191]){
    const y=57+x%9;
    rect(c,x-1,y,4,22,'#82484d');
    disc(c,x,y,11,'#25797c');disc(c,x-1,y-5,10,'#42ac86');
    disc(c,x-5,y-8,6,'#77c576');disc(c,x+5,y-8,5,'#96d06f');
    rect(c,x-4,y-12,5,1,'#dded87');
  }
  rect(c,0,78,192,18,'#498d76');
  for(let x=0;x<200;x+=11) {
    const y=76+x%7;
    disc(c,x,y,7,'#1d7a74');disc(c,x,y-4,6,'#46a875');disc(c,x+3,y-7,4,'#9ad665');
    rect(c,x+1,y-9,2,2,'#e6fa96');rect(c,x+6,y,2,3,'#ffce77');
  }
  for(let x=0;x<203;x+=17){
    const y=91-x%6;
    disc(c,x,y,8,'#287769');disc(c,x,y-3,7,'#65b766');
    petal(c,x+2,y-5,x%3?paper:'#fca2bb');
    oval(c,x-2,y+3,5,2,'#147575');line(c,x-2,y+1,x+1,y+4,'#99d371');
  }
  // 깃발과 색종이
  const flags=[coral,gold,'#56bcac'];
  for(const offset of [-1,91]){
    const cord=x=>5+Math.round(5*Math.sin((x-offset)*Math.PI/100));
    for(let x=offset;x<=100+offset;x++)put(c,x,cord(x)-3,navy);
    for(let i=0;i<7;i++){
      const x=offset+5+15*i,y=cord(x)-2;
      polygon(c,[[x-5,y],[x+5,y],[x,y+8]],flags[i%3]);
      line(c,x-4,y,x-2,y+3,white);
    }
  }
  for(const [x,y] of [[7,37],[63,38],[80,10],[124,6],[185,23],[178,54],[131,33]])sparkle(c,x,y);
  title(c);
}

function balloon(c) {
  const x=158,y=30;
  line(c,145,80,x,60,navy,2);line(c,146,80,x+1,60,white);
  polygon(c,[[x-5,62],[x,52],[x+5,62]],ink);
  polygon(c,[[x-3,61],[x,55],[x+3,61]],coral);
  oval(c,x,y,24,28,ink);
  oval(c,x,y,22,26,shade);
  oval(c,x-1,y-2,21,24,clear);
  oval(c,x-5,y-6,15,17,light);
  oval(c,x-5,y-3,15,15,clear);
  oval(c,147,15,4,5,white);oval(c,141,23,2,3,white);
  line(c,172,42,168,48,light,2);
  star(c,x+1,y+2,12,soft);star(c,x,y,10,paper);
  sparkle(c,169,18);sparkle(c,145,40);
  rect(c,155,56,7,3,ink);rect(c,156,57,4,1,gold);
}

function cheese(c) {
  const dark='#612e43', stripe='#de6a29', ginger='#ffab43', yellow='#ffca60', fur='#fff0ca';
  // 꼬리
  for (const [r,col] of [[8,dark],[6,ginger]]) {
    for(let i=0;i<22;i++)disc(c,127+Math.round(34*Math.sin(i/18)),95-Math.round(27*(1-Math.cos(i/16))),r,col);
  }
  line(c,153,74,162,80,stripe,2);line(c,152,79,158,85,stripe,2);
  // 몸통과 귀
  oval(c,100,94,35,27,dark);oval(c,100,94,33,25,ginger);oval(c,100,99,22,26,fur);
  for(const dir of [-1,1]){
    const ear=points=>points.map(([x,y])=>[100+dir*x,y]);
    polygon(c,ear([[12,25],[24,9],[28,9],[34,40],[15,41]]),dark);
    polygon(c,ear([[13,26],[25,12],[27,12],[31,39],[16,39]]),yellow);
    polygon(c,ear([[16,26],[24,17],[26,17],[29,34]]),'#ee8181');
  }
  oval(c,100,47,37,28,dark);oval(c,100,47,35,26,stripe);
  oval(c,100,45,35,24,ginger);oval(c,100,42,32,21,yellow);
  oval(c,100,58,29,14,fur);oval(c,100,58,23,12,paper);
  for(const [x,h] of [[91,8],[100,11],[109,8]]){
    rect(c,x-1,22,3,h,stripe);rect(c,x,22,2,h+1,stripe);
  }
  for(const dir of [-1,1]){
    for(const y of [41,48])line(c,99+dir*33,y,99+dir*28,y+1,stripe,2);
    // 눈과 반짝이는 동공
    const x=100+dir*13;
    oval(c,x,45,5,7,ink);oval(c,x,47,4,5,'#704047');oval(c,x,44,4,5,ink);
    rect(c,x-3,40,4,4,white);rect(c,x+2,47,2,2,'#ffd797');
    oval(c,x+dir*8,54,6,3,'#ff9b7c');rect(c,x+dir*8-3,53,3,1,'#ffe9b4');
    for(const dy of [-1,1])line(c,100+dir*29,53+dy*3,100+dir*41,53+dy*6,dark);
  }
  // 코와 입
  oval(c,100,52,3,2,'#b4424a');rect(c,100,53,1,3,dark);
  polygon(c,[[94,57],[100,55],[106,57],[103,64],[100,65],[97,64]],dark);
  oval(c,100,61,3,2,'#fb787e');
  for(const dir of [-1,1]){
    line(c,100,55,100+dir*4,57,dark);line(c,100+dir*4,57,100+dir*7,55,dark);
  }
  // 손 흔들기와 풍선을 잡은 앞발
  oval(c,60,77,12,15,dark);oval(c,60,77,10,13,ginger);oval(c,59,75,9,10,fur);
  oval(c,59,77,5,4,'#f67f7c');
  for(const x of [53,59,65])oval(c,x,x===59?68:70,2,2,'#ff9481');
  line(c,42,64,45,68,gold,2);line(c,49,60,50,65,gold,2);
  oval(c,140,84,11,11,dark);oval(c,140,84,9,9,ginger);oval(c,141,81,8,6,fur);
  rect(c,138,75,1,4,'#ecab64');rect(c,144,75,1,4,'#ecab64');
  // 리본
  for(const dir of [-1,1]){
    const side=(points,col)=>polygon(c,points.map(([x,y])=>[100+dir*x,y]),col);
    side([[0,80],[17,70],[24,71],[28,79],[25,93],[18,95],[0,87]],ink);
    side([[1,81],[17,72],[23,73],[26,79],[23,91],[18,93],[1,86]],shade);
    side([[3,81],[17,72],[22,73],[24,77],[22,87],[15,90],[3,85]],clear);
    side([[4,82],[17,79],[11,82],[19,86],[3,84]],soft);
    line(c,99+dir*18,74,99+dir*13,76,light,2);
  }
  oval(c,100,83,8,8,ink);oval(c,100,83,6,6,shade);oval(c,100,81,6,4,clear);
  sparkle(c,98,80);
}

function poster() {
  const c=canvas(192,118);
  campus(c);balloon(c);cheese(c);
  // 포스터 밑의 32×22 영역은 세 색 100% 성공 보상입니다.
  rect(c,0,96,192,22,clear);
  polygon(c,[[2,101],[10,106],[16,97],[22,106],[30,101],[27,116],[5,116]],ink);
  polygon(c,[[5,105],[11,109],[16,100],[21,109],[27,105],[25,114],[7,114]],gold);
  rect(c,7,110,19,2,'#e88232');rect(c,7,112,19,1,paper);
  for(const [x,y] of [[3,102],[16,98],[29,102]]){
    disc(c,x,y,2,ink);disc(c,x,y,1,gold);
  }
  disc(c,16,109,3,berry);disc(c,16,108,2,coral);put(c,15,107,white);
  for(const x of [9,23])rect(c,x,109,2,2,teal);
  sparkle(c,8,98);sparkle(c,24,99);
  return stencil(c);
}

// 팔레트 안의 두 물감 자국. 왼쪽은 목표, 오른쪽은 섞은 색.
function palette() {
  const c=canvas(160,44);
  for(const [a,b,y,col] of [[79,21,22,ink],[78,19,22,'#b76a54'],[78,19,20,'#ffca80'],[74,16,20,'#ffde9b']]){
    oval(c,80,y,a,b,col);
    rect(c,45,y-b,70,b*2+1,col);
  }
  rect(c,41,2,81,1,paper);rect(c,52,38,52,1,'#c0785a');
  for(const x of [43,117]){
    oval(c,x,21,29,14,'#b47257');oval(c,x,20,28,13,'#fff5ca');
    oval(c,x,20,26,12,shade);oval(c,x,19,26,11,clear);
    for(const [a,b,w] of [[-18,3,9],[-7,-7,9],[12,-6,7],[16,5,9],[-8,7,7]]){
      oval(c,x+a,20+b,w,5,clear);
    }
    oval(c,x-14,14,5,2,white);rect(c,x-23,17,3,2,light);
    oval(c,x+13,27,6,2,light);sparkle(c,x+17,14);
  }
  oval(c,80,20,5,8,'#ac5f49');oval(c,80,21,4,7,ink);oval(c,80,22,3,6,clear);
  return stencil(c);
}

const paints=[
  ['#ff5569','#d13553','#ab2944','#ffb4af'],
  ['#ffe147','#f4ab2c','#d88521','#fff7b4'],
  ['#4d9eff','#3266d1','#2549ac','#b8e7fa'],
  ['#ffffff','#c2d1ea','#879cc5','#eff7ff']
];
function jar(index) {
  const c=canvas(48,48);
  const [body,mid,shadow,shine]=paints[index];
  // 물감 통과 종이 라벨
  for(const [x,y,w,h,color] of [[5,15,38,24,ink],[7,14,34,24,shadow],[7,15,31,25,mid],[7,17,28,22,body]]) {
    rect(c,x,y,w,h,color);oval(c,x+Math.floor(w/2),y+h-1,Math.floor((w-1)/2),4,color);
  }
  oval(c,24,38,18,6,ink);oval(c,24,37,16,5,shadow);oval(c,23,36,15,5,body);
  rect(c,7,22,34,14,'#d5c8cc');rect(c,8,22,29,14,paper);
  oval(c,23,35,14,4,paper);
  rect(c,9,23,3,12,white);rect(c,9,36,2,2,shine);rect(c,36,36,3,3,mid);
  // 서로 다른 문양
  if(index===0)heart(c,23,30,mid);
  if(index===1)star(c,23,30,7,shadow);
  if(index===2){polygon(c,[[23,23],[28,31],[18,31]],mid);disc(c,23,31,4,mid);rect(c,21,31,1,2,shine);}
  if(index===3)petal(c,23,30,navy);
  // 열린 뚜껑, 가장자리와 흘러내린 물감
  oval(c,24,16,19,7,ink);oval(c,24,15,18,6,'#8591b8');
  oval(c,24,12,20,8,ink);oval(c,24,12,18,6,white);
  oval(c,24,12,16,5,shadow);oval(c,24,13,15,4,body);
  rect(c,11,11,9,2,shine);rect(c,22,10,4,1,white);
  const drip=[10,30,12,31][index];
  rect(c,drip,15,6,10,shadow);disc(c,drip+3,24,3,shadow);
  rect(c,drip,15,5,9,body);disc(c,drip+2,23,2,body);
  rect(c,drip+1,17,1,6,shine);
  sparkle(c,39,6,index===1?coral:gold);
  return c;
}
save(OUT,'poster.png',poster());
save(OUT,'palette.png',palette());
['r','y','b','w'].forEach((id,i)=>save(OUT,'paint-'+id+'.png',scale(jar(i),2)));
