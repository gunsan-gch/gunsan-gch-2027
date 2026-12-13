/* node tour/tools/make_cashier_art.mjs  —  매점 배경 및 간식·모형 화폐 스프라이트 */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, box, save } from './pixel.mjs';

const output = fileURLToPath(new URL('../img/games/cashier/', import.meta.url));
mkdirSync(output, { recursive: true });
const ink = '#392e4e', brown = '#834034', gold = '#ffbd48', light = '#fff6da';
let c;
const p = (x, y, color) => put(c, x, y, color);
const r = (x, y, w, h, color) => rect(c, x, y, w, h, color);
const b = (x, y, w, h, color, edge = ink) => box(c, x, y, w, h, color, edge);
function oval(x, y, a, h, color) {
  for (let i = -h; i <= h; i++) {
    const half = Math.floor(a * Math.sqrt(1 - (i / h) ** 2));
    r(x - half, y + i, half * 2 + 1, 1, color);
  }
}
function shine(x, y) {
  r(x - 1, y, 3, 1, '#ffffff'); r(x, y - 2, 1, 5, '#ffffff');
}

function campus() {
  r(0, 0, 352, 100, '#82d9f3');
  r(0, 31, 352, 38, '#a6eafb'); r(0, 43, 352, 28, '#cef1f8');
  for (const x of [64,82,145,161,206,242]) {
    oval(x,29,15,3,'#fffde9'); oval(x+4,25,7,6,'#fffde9'); oval(x+12,27,9,4,'#fffde9');
  }
  // 유리창 너머 밝은 학교 건물과 화단
  r(113, 40, 155, 52, '#ffd49e'); r(111, 39, 159, 2, '#d18d65');
  for (const y of [43,56,69]) {
    r(113, y, 155, 2, '#ecb87e');
    for (let x = 115; x < 264; x += 16) {
      r(x,y+1,14,9,'#fff4cf');
      for (let i = 0; i < 3; i++) {
        r(x+1+i*4,y+2,3,7,'#649bcc');
        r(x+1+i*4,y+4,3,4,'#87c9db');
      }
    }
  }
  for (const [x,y] of [[64,45],[80,56],[106,68],[122,59],[174,61],[194,54],[228,46],[245,59]]) {
    r(x-2,y,5,40,'#996449'); r(x-1,y,2,40,'#cb9555');
    for (const [i,j] of [[-6,4],[5,3],[0,-5]]) {
      oval(x+i,y+j,11,10,'#469273'); oval(x+i-1,y+j-3,10,8,'#7abb68');
      oval(x+i-3,y+j-6,7,5,'#afd965'); r(x+i-4,y+j-6,3,1,'#eced9a');
    }
  }
  for (const x of [63,147,221,255]) {
    b(x,14,6,74,'#edaf78','#ba724f'); r(x+1,14,2,71,'#fff1bc');
  }
  b(63,73,201,15,'#ffedc1', '#bb7657'); r(63,75,202,3,'#ffc887');
  for (let x = 66; x < 260; x += 6) r(x,80,2,7,'#ffd493');
  // 창가에 매단 예술제 깃발
  for (let i = 0; i < 11; i++) {
    const x = 69+i*17, y = 16+Math.round(9*Math.sin(i*Math.PI/10));
    r(x-3,y,20,1,'#a56958');
    for (let j = 0; j < 8; j++) {
      const d = Math.floor(j*.72);
      r(x+d,y+1+j,12-d*2,1,['#ed7261','#ffc052','#37b1a1'][i%3]);
    }
    p(x+3,y+2,light); p(x+3,y+3,light);
  }
}

function fridge() {
  const metal = '#256278';
  b(-4,8,75,82,'#278987',metal); b(-3,12,71,76,'#7fc5cc',metal);
  r(66,13,1,72,'#bcf3e8'); r(0,20,63,66,'#417591');
  for (let i = 0; i < 3; i++) {
    const y = 19+i*22;
    r(0,y,63,17,'#32647d'); r(0,y+4,62,14,'#6599b0');
    for (let j = 0; j < 7; j++) {
      const x = j*9;
      const [body,shadow] = [
        ['#ff867b','#d74951'],['#f4b35e','#db6d3e'],['#baefa1','#4cab88'],
        ['#fff6bf','#bb8562'],['#cfecff','#5594d0']
      ][(Math.floor(j/2)+i*2)%5];
      if (i === 0) {
        b(x,y+6,8,12,body,metal);r(x+1,y+5,6,2,body);r(x+2,y+3,4,2,light);
        r(x+1,y+10,6,4,light);r(x+3,y+11,3,2,shadow);
      } else if (i===1) {
        b(x,y+4,8,14,body,metal);r(x+1,y+3,6,1,light);
        r(x+1,y+5,6,3,shadow);r(x+3,y+10,3,3,shadow);
      } else {
        b(x,y+7,8,11,body,metal); r(x+1,y+7,6,2,light); r(x+2,y+11,4,2,light);
      }
      r(x+6,y+8,1,9,shadow); r(x+1,y+8,1,8,light); r(x+2,y+16,4,1,shadow);
    }
    b(-1,y+18,65,5,'#b1dce0',metal);r(0,y+19,64,1,'#e8f9e8');
    for (const x of [9,35,49]) r(x,y+19,6,2,gold);
  }
  for (const x of [17,46]) {
    b(x,16,4,69,'#81ccc8',metal); r(x+1,17,1,67,'#adebeb');
    b(x-1,40,4,14,'#d6e6eb',metal);
    for(let i=0; i<11; i++) {
      r(x+6+i,35-i*2,2,3,'#dbf3ec'); p(x+6+i,40-i*2,'#dbf3ec');
    }
  }
}

function bun(x,y) {
  oval(x,y,8,5,brown);oval(x,y-1,7,4,'#e7953c');oval(x-1,y-2,6,3,'#ffcb52');
  for(const i of [-4,0,4]){ r(x+i-1,y-3,2,2,'#c06737');p(x+i-1,y-4,light); }
  r(x-4,y+2,9,1,'#f3b45e');
}
function bakery() {
  b(237,12,118,77,'#793747', '#5b3244');
  for (let i=0; i<3; i++) {
    const y=16+23*i;
    r(240,y,114,21,'#a65143'); r(241,y+7,112,11,'#c3774b');
    if (i===1) {
      r(240,y+12,112,5,'#8c4132');r(240,y+13,112,2,'#ffd580');
    }
    for(let j=0; j<6; j++) {
      const x=242+19*j;
      if (i===0){
        b(x+2,y+1,15,16,j%2?'#f18c7e':'#ffb842',brown);
        r(x+3,y+2,12,1,light); r(x+3,y+14,12,1,brown);
        oval(x+9,y+9,5,4,light); oval(x+9,y+9,3,3,j%2?'#c34c4e':'#ba753b');
      } else if(i===1) {
        bun(x+8,y+7);
      } else {
        b(x+2,y+4,14,13,'#ef6549',brown);r(x+3,y+9,12,3,'#fff3c5');
        b(x,y+3,18,4,light,brown);r(x+5,y+12,6,2,'#fdb344');
      }
    }
    b(237,y+17,116,6,'#cf7941',brown);r(238,y+18,115,2,'#ffd580');
    for(const x of [242,267,295,320,340]) b(x,y+18,10,4,'#fff5c5',brown);
  }
  b(234,9,6,81,'#f4a657',brown); r(235,10,2,77,light);
}

function awning() {
  for (let i=0; i<16; i++) {
    const x=i*22;
    const [stripe,shadow,rim] = i%2 ? ['#fff4d4','#ffd097','#cb805b']:['#fa7364','#d94750','#98374b'];
    r(x,0,22,15,rim); r(x+1,15,20,2,rim); r(x+3,17,16,1,rim); r(x+5,18,12,1,rim);
    r(x+1,0,20,14,shadow); r(x+2,14,18,2,shadow); r(x+5,16,12,1,shadow);
    r(x+1,0,20,8,stripe); r(x+1,9,20,1,light); r(x+2,11,18,3,stripe);
    r(x+3,14,16,1,stripe); r(x+6,15,10,1,stripe);
  }
}

function counter() {
  b(-2,86,356,17,'#ed9656',brown);
  r(0,87,352,6,'#ffc071');r(0,88,352,2,'#ffe494');r(0,94,352,2,'#ffdb92');
  for(let x=2; x<352;x+=44){r(x,96,1,4,brown);r(x+1,96,1,4,'#fdba66');r(x+7,97,23,1,'#ce7346')}
  // 진열대
  oval(40,91,35,2,'#c76a42');
  b(9,67,60,24,'#ffebbe',brown); r(10,69,58,19,'#b85c41');
  for(let j=0;j<3;j++){
    bun(23+j*17,75);bun(20+j*17,80);
  }
  b(8,82,62,10,'#de7b3b',brown);r(9,83,60,1,'#ffd875');
  for(let x=11;x<68;x+=5){r(x,85,2,5,'#a24c31');r(x+2,85,2,5,'#ffaf56')}
  for (let i=0;i<9;i++){p(13+i,79-i,light);p(44+i,78-i,light);p(46+i,78-i,light)}
  shine(60,73);
  // 초록 단말기
  oval(300,91,43,2,'#c76a42'); b(276,70,54,21,'#53a2a0',ink);
  r(278,71,49,13,'#8bd1ba');r(278,71,49,2,'#d4ffc6');
  b(282,74,39,9,'#1f4556');r(284,75,34,1,'#448078');
  for(let i=0;i<5;i++)r(286+i*4,78,2,2,'#94d4b7');
  r(312,78,6,2,'#91f4bc');
  b(271,85,62,8,'#5babb0');r(272,86,60,2,'#b3edce');r(302,89,5,1,ink);
  // 단말기 위에서 잠든 치즈
  const tabby='#f4a337',fur='#ffcb59',stripe='#cb6028',outline='#713a2f';
  oval(304,63,19,9,outline);oval(304,63,18,8,tabby);oval(305,60,15,5,fur);
  for(const x of [300,305,310]){r(x,55,3,4,stripe);r(x+1,59,2,2,stripe)}
  for(const x of [283,295])for(let i=0;i<7;i++){
    r(x-i,52+i,2*i+2,1,outline);
    if(i>0)r(x-i+1,52+i,2*i,1,tabby);
    if(i>2)r(x-i+3,52+i,2*i-4,1,'#ff9a75');
  }
  oval(289,63,12,8,outline);oval(289,63,11,7,fur);
  r(288,56,3,4,stripe);r(285,57,1,2,stripe);r(293,57,1,2,stripe);
  oval(289,67,7,3,light);
  for(const x of [282,292]){
    r(x,63,4,1,ink);p(x+1,62,ink);p(x+2,62,ink);r(x,65,3,1,'#f08365');
  }
  r(288,65,2,1,brown);p(287,66,brown);p(290,66,brown);
  for(const x of [281,298]){oval(x,69,4,2,outline);oval(x,69,3,1,light)}
  r(317,66,8,5,outline);r(320,69,6,8,outline);r(321,69,4,7,tabby);
  r(316,65,7,5,tabby);r(318,66,2,4,stripe);r(321,71,4,2,stripe);r(321,75,4,2,light);
}

// 3콤보부터 치즈가 눈을 뜨고 단말기 불이 켜진다.
function wakeUp() {
  const tabby='#f4a337',fur='#ffcb59',stripe='#cb6028',outline='#713a2f';
  for(const side of [-1,1])for(let i=0;i<12;i++){
    const x=side<0?277-Math.floor(i/4):299-i,y=40+i,w=3+i+Math.floor(i/4);
    r(x,y,w,1,outline);
    if(i>0)r(x+1,y,w-2,1,tabby);
    if(i>2)r(x+3,y,w-6,1,'#ff8a7a');
  }
  r(280,61,19,8,fur);r(285,64,9,5,light);
  oval(289,56,14,11,outline);oval(289,56,13,10,fur);
  r(288,46,3,5,stripe);r(284,47,2,2,stripe);r(293,47,2,2,stripe);
  oval(289,61,8,4,light);
  for(const x of [281,293]){
    r(x,53,5,7,ink);r(x+1,52,3,9,ink);
    r(x+1,53,2,2,'#ffffff');r(x+2,58,2,1,brown);r(x,61,4,1,'#ef7760');
  }
  r(288,59,2,1,brown);p(287,60,brown);p(290,60,brown);
  r(288,61,2,2,'#d3503e');r(286,67,8,2,light);
  for(const x of [272,301]){r(x,58,6,1,outline);r(x,61,5,1,outline)}
  for(const [x,y] of [[267,55],[307,43],[316,49],[332,60]]) {
    oval(x,y,3,4,'#ffdc52');r(x-4,y,9,1,gold);shine(x,y);
  }
  for(let i=0;i<5;i++)r(286+i*4,78,2,2,'#ffda5d');
  r(312,78,6,2,'#4afce4');
}
const scene = canvas(352,200);
c=canvas(352,100);
campus();fridge();bakery();awning();counter();
scene.data.set(c.data);
wakeUp();
scene.data.set(c.data,c.data.length);
save(output,'counter.png',scene);

// 한 칸 24×24. 게임의 상품 id와 같은 순서로 놓는다.
function snacks() {
  // 삼각김밥
  for (let y=2; y<22; y++) {
    const x = Math.max(1,10-Math.floor((y-2)/2));
    r(x,y,24-2*x,1,ink);
    if (y>2 && y<21) {
      r(x+1,y,22-2*x,1,'#edbe87');
      if(y<19)r(x+1,y,20-2*x,1,'#fff6e1');
    }
  }
  for (const [x,y] of [[8,10],[14,9],[10,5],[6,14],[12,12],[15,14],[5,18]])r(x,y,2,1,'#e9bf95');
  b(7,13,10,9,'#27706a');r(8,14,1,5,'#51957a');r(14,14,2,7,'#22505a');
  b(11,14,5,7,'#e7534d');r(12,15,3,1,light);
  // 초코우유
  b(30,1,10,4,'#f9f0d5');r(31,3,8,1,'#bf825a');
  for (let i=0;i<4;i++){
    const x=30-i,y=4+i;
    r(x,y,10+2*i,1,ink);r(x+1,y,7+i,1,'#ffdda0');r(39,y,i,1,'#bc6439');
  }
  b(27,8,16,14,'#b25b3e');r(28,9,1,12,'#ffca83');r(39,9,3,12,'#77373d');
  r(38,9,1,12,ink);r(29,10,8,10,'#ffb949');r(40,11,1,4,'#f39c53');
  r(29,11,7,7,'#6d3235');
  for(const y of [12,15])for(const x of [30,33]){
    r(x,y,2,2,'#ac5534');r(x,y,2,1,'#f4974a');
  }
  for(let i=0;i<5;i++)r(30+i,18-i,7-i,1,light);
  r(30,19,8,1,'#fbbb54');r(29,7,9,1,'#f7a854');
  // 컵라면
  b(52,9,16,13,'#ce334e');r(53,11,14,8,'#fa5c34');r(53,20,14,1,'#fff2cb');
  r(54,13,12,4,'#ffbf33');r(55,13,1,3,light);r(65,13,1,3,light);
  oval(60,15,3,3,'#a01737');r(59,14,2,3,'#ffedc1');
  oval(60,9,11,4,ink);oval(60,9,10,3,'#fff6da');oval(60,9,8,2,'#c6382c');
  for (const x of [55,60,65])r(x,8,2,2,gold);
  for(let i=0;i<9;i++) {
    const x=62+i,y=9-i;
    r(x,y,2,1,brown);p(x,y-1,gold);r(x-4,y,2,1,brown);p(x-4,y-1,gold);
  }
  // 소시지빵
  for(let i=0;i<5;i++){
    for(let j=0;j<11;j++)oval(79+j,17-j-(i===4?1:0),[6,5,4,3,2][i],[6,5,4,3,2][i],[ink,'#cc7231','#ffcb55','#99243e','#f95136'][i]);
  }
  for(let j=0;j<4;j++){
    r(78+j*3,15-j*3,2,2,'#fff8b2');r(80+j*3,17-j*3,2,1,'#fff8b2');
    p(82+j*3,15-j*3,gold);
  }
  // 젤리
  b(99,1,18,22,'#b62e69');r(100,2,16,20,'#f25c91');r(101,3,1,17,'#ffb7c4');r(114,4,2,16,'#c73e74');
  b(102,7,12,11,'#703276','#a4205a');r(100,4,16,1,light);r(100,19,16,1,light);
  oval(105,11,2,2,'#f64c4a');oval(109,14,2,2,'#63dae3');oval(111,10,2,2,'#ffcc4e');
  for(const x of [104,108,110])p(x,x===108?13:10,light);
  // 생수
  b(128,1,8,4,'#389de9');r(129,2,5,1,'#aae5ff');b(128,5,8,4,'#c6f4fb');
  b(125,7,14,16,'#8fdded');r(126,8,10,12,'#dbfaf4');r(127,8,2,13,'#ffffff');
  r(126,12,12,6,'#329ed6');r(127,12,2,6,'#92e0f8');r(136,12,2,6,'#4065bb');
  oval(132,15,2,2,'#fffbd8');r(127,20,9,1,'#60c4de');
  // 과자
  b(146,1,20,22,'#f39439');r(147,2,18,17,gold);r(148,4,2,13,'#ffef96');
  r(147,4,18,1,'#f26c39');r(147,18,18,1,'#f26c39');r(148,2,16,1,light);
  oval(156,11,7,6,brown);oval(156,11,6,5,'#ffdd7d');
  for(const [x,y] of [[154,9],[157,12],[152,12],[158,8],[155,14],[159,10]])r(x,y,2,2,'#804036');
  // 아이스크림
  b(177,11,6,13,'#d39050');r(178,17,2,5,'#ffdf92');oval(180,7,7,7,ink);
  b(173,7,15,11,'#f17894');r(174,6,13,3,'#ff7b92');oval(180,7,6,6,'#ff7b92');
  r(174,12,13,3,'#fff2bc');r(175,6,2,6,'#ffccd3');r(185,7,2,5,'#cb4765');
  r(178,3,2,2,light);r(183,8,1,2,light);p(181,10,light);r(176,16,10,1,'#ca3a6a');
  // 볼펜
  for(let i=0; i<19; i++) {
    const x=194+i,y=21-i;
    if(i<3){ r(x,y,2,1,ink); if(i>0)p(x,y-1,gold); continue; }
    for(let j=-2;j<=2;j++) p(x+j,y+j,['#29254e','#b6edff','#45b9ed','#2570cb','#29254e'][j+2]);
    for(let j=-1;j<=2;j++) p(x+j,y+j-1,['#29254e','#b6edff','#45b9ed','#2570cb','#29254e'][j+2]);
  }
  r(210,0,3,2,ink);r(213,2,2,2,ink);r(196,17,4,2,ink);r(198,18,2,2,ink);
  for(let i=0;i<7;i++){p(213-i,5+i,ink);p(214-i,5+i,'#6bb6ff')}
  // 샌드위치
  for(let i=0;i<19;i++) {
    const x=218,y=2+i;
    r(x,y,3+i,1,brown);
    if(i>0)r(x+1,y,i+1,1,'#ffd58b');
    if(i>1)r(x+2,y,i-1,1,'#fff6cc');
  }
  r(219,11,11,2,'#58a54e');r(221,12,4,2,'#9dcc4e');
  r(219,14,15,3,'#e24635');r(223,14,2,2,'#ff9475');r(219,16,17,1,gold);
  r(219,19,18,1,'#e88940');r(219,20,19,1,'#c7653b');r(219,21,19,1,brown);
  for(let i=0;i<19;i++)p(220+i,2+i,brown);
}

function money() {
  const glyphs = { 1:['010','110','010','010','111'], 0:['111','101','101','101','111'], 5:['111','100','111','001','111'] };
  for(const [i,value] of [1000,500,100,5000].entries()) {
    const x=44*i+22;
    const [edge,shade,main,shine]=[
      ['#284288','#4479bb','#84c5fd','#cbeffc'],['#913d23','#cd712d','#ffbe3f','#fff4aa'],
      ['#454866','#7a87ac','#b8cbe0','#f3f6f8'],['#812544','#be4d4f','#ff9677','#ffe9bb']
    ][i];
    if(value>=1000) {
      b(x-21,4,42,23,shade);b(x-21,2,42,23,main);
      r(x-20,3,39,1,shine);r(x-19,5,37,17,edge);r(x-18,6,35,15,main);
      for (const j of [x-18,x+11]){
        r(j,6,6,15,shade);r(j+1,8,4,11,main);r(j+2,11,2,5,shine);
      }
      oval(x,13,12,8,edge);oval(x,13,11,7,shine);oval(x,14,10,6,main);
      r(x-9,10,18,7,shine);
    } else {
      oval(x,16,13,13,ink); oval(x,16,12,12,shade);
      for(let j=x-6;j<=x+6;j+=3)r(j,24,1,3,edge);
      oval(x,13,13,13,edge);oval(x,13,12,12,main);oval(x,12,11,11,shine);
      oval(x,14,11,10,main);oval(x,13,9,9,edge);oval(x,14,9,8,shine);
      oval(x,13,8,8,main);r(x-6,8,13,1,shine);r(x-5,7,9,1,shine);
    }
    const s=String(value);
    [...s].forEach((d,k)=>glyphs[d].forEach((line,row)=>[...line].forEach((v,col)=>{
      if(v==='1')p(x-2*s.length+k*4+col+1,11+row,ink);
    })));
  }
}
c=canvas(240,24);snacks();save(output,'snacks.png',c);
c=canvas(176,30);money();save(output,'money.png',c);
