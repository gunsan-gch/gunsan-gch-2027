// node tour/tools/make_phishing_art.mjs — 금융실습실 피싱 탐정의 치즈 표정 4종
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import { canvas, put, rect, save } from './pixel.mjs';

const out = fileURLToPath(new URL('../img/games/phishing/', import.meta.url));
mkdirSync(out, {recursive:true});
const c=canvas(72*4,72);
const colors={
  d:'#452943', y:'#ffb740', o:'#ea842a', s:'#b65628', p:'#fd8675', c:'#ffe8b2',
  w:'#fff8de', W:'#fffefe', k:'#331e38', l:'#d6fff3', j:'#ffc644', h:'#ffffaf',
  a:'#27536b', m:'#318183', t:'#54b5a6', g:'#80e1c9', b:'#a5ecfa', r:'#b12b52'
};
function actor(dx,mood) {
  const pixel=(x,y,col)=>put(c,x+dx,y,colors[col]);
  const fill=(x,y,w,h,col)=>rect(c,x+dx,y,w,h,colors[col]);
  function oval(x,y,rx,ry,col){
    for(let j=-ry;j<=ry;j++) {
      const h=Math.round(rx*Math.sqrt(1-j*j/(ry+.2)**2));
      fill(x-h,y+j,h*2+1,1,col);
    }
  }
  function sprite(x,y,rows,flip=false) {
    rows.forEach((row,j)=>[...row].forEach((key,i)=>pixel(x+(flip?row.length-i-1:i),y+j,key)));
  }
  const star=['...d...','..dhd..','..dhd..','ddhhhdd','..dhd..','..dhd..','...d...'];
  // 재킷과 스카프
  oval(34,65,19,13,'d');oval(34,66,18,13,'m');oval(34,66,15,12,'t');
  oval(34,63,9,10,'w');
  sprite(25,56,[
    'ddd............ddd','drrddd......dddrrd','drpprrddddddrpprrd',
    'drrrrrdrrrdrrrrrrd','drrrdddrrrdddrrrrd','drdd...ddd...ddrrd','dd............dddd'
  ]);
  // 귀와 얼굴
  const ear=[
    '...ddd...........','..dooydd.........','..dyhyyydd.......','.dyyhyyyyydd.....',
    '.dyyppyyyyydd....','.dyppppyyyyyyd...','dyppppppoyyyyyd..',
    'dyppppppoyyyyyyd.','doppppppoyyyyyyyd','doppppoyyyyyyyyyd','doppooyyyyyyyyyyd',
    'doooyyyyyyyyyyyyd','dooyyyyyyyyyyyyyd','doyyyyyyyyyyyyyyd','doyyyyyyyyyyyyyyd',
    'doyyyyyyyyyyyyyyd','doyyyyyyyyyyyyyyd','doyyyyyyyyyyyyyyd','.doyyyyyyyyyyyyyd',
    '..doyyyyyyyyyyyyd','...doyyyyyyyyyyyd'
  ];
  sprite(9,13,ear);sprite(43,13,ear,true);
  oval(34,39,27,19,'d');oval(34,39,26,18,'o');oval(34,38,26,17,'y');
  oval(34,49,16,8,'c');oval(34,48,15,7,'w');oval(34,44,7,5,'w');
  for(const x of [28,33,38])sprite(x,23,['ooo','oso','oso','.o.','.o.']);
  sprite(9,35,['ssso','soo.','o...','....','sso.','o...']);
  sprite(56,35,['ssso','soo.','o...','....','sso.','o...'],true);
  for(const x of [15,47])sprite(x,43,['.pppp.','pppppp','.pppp.']);
  for(const x of [21,39])sprite(x,33,[
    ['..kkkk..','.kkkkkk.','kWWkkkkk','kWWkkkkk','kkkkkkkk','kkkkkWkk','kkkkkkkk','.kkdddk.','..dddd..'],
    ['........','..kkkk..','.kkkkkk.','kkk..kkk','kk....kk','k......k'],
    ['.kk.....','..kk....','...kk...','....kk..','...kk...','..kk....','.kk.....'],
    ['..kkkk..','.kkkkkk.','kWWkkkkk','kWWkkkkk','kkkkkkkk','kkkkkWkk','kkkkkkkk','.kkdddk.','..dddd..']
  ][mood],x===39 && mood===2);
  sprite(30,42,['...ddd...','...ddd...','....d....','...d.d...','.dd...dd.']);
  if(mood===1)sprite(31,46,['dkkkkkd','.drrrd.','.dpppd.','..ddd..']);
  if(mood===2)sprite(31,46,['..ddd..','.dkkkd.','.dkkkd.','..ddd..']);
  sprite(2,43,['ddddddddd','.......dd','.........','.....dd..','..ddd....','dd.......']);
  sprite(58,43,['ddddddddd','.......dd','.........','.....dd..','..ddd....','dd.......'],true);

  // 체크무늬 탐정 모자
  oval(33,17,17,13,'d');oval(33,17,16,12,'m');oval(31,15,14,10,'t');
  for(let j=6;j<=18;j++){
    for(let i=18;i<=48;i++){
      if(((i-33)/15)**2+((j-17)/12)**2>1) continue;
      if(i%6===1||j%6===2)pixel(i,j,'m');
      if(i%6===4&&j%6===5)pixel(i,j,'g');
    }
  }
  oval(33,4,4,2,'d');oval(33,4,3,1,'t');
  oval(33,20,20,5,'d');oval(33,20,19,4,'a');oval(33,19,17,3,'m');
  fill(24,17,14,1,'t');fill(19,18,4,1,'t');
  sprite(31,10,['.ddddd.','dhhhjdd','dhjjjjd','dhjjjjd','.djjjd.','..ddd..']);

  if(mood===1) {
    sprite(4,6,star);sprite(61,23,star);sprite(55,1,star);
  } else if(mood===2) {
    sprite(59,24,['...a...','..aba..','..aba..','.abbba.','.abbba.','abbbbba','abWbbba','aabbbba','.aaaaa.']);
  } else {
    // 손에 든 돋보기. 단서가 보일 때 별이 비친다.
    const x=mood===3?46:50,y=mood===3?37:46;
    for(let i=0;i<10;i++) {
      fill(x+i+6,y+i+6,7,7,'d');
      if(i>0)fill(x+i+6,y+i+6,5,5,'a');
    }
    oval(x,y,13,13,'d');oval(x,y,12,12,'j');oval(x,y-1,11,11,'h');
    oval(x,y,10,10,'d');oval(x,y,9,9,'b');oval(x-1,y-1,8,8,'l');
    if(mood===3) {
      oval(x,y,5,6,'k');oval(x-2,y-2,2,2,'W');fill(x+2,y+3,2,2,'W');
      sprite(x+9,y-14,star);
    }
    for(let i=0;i<5;i++){fill(x-6+i,y-i,2,2,'W');fill(x+i,y+6-i,1,2,'W');}
    oval(x+12,y+13,5,5,'d');oval(x+12,y+13,4,4,'w');
    fill(x+10,y+12,1,3,'c');fill(x+13,y+11,1,3,'c');
  }
}
for(let i=0;i<4;i++)actor(i*72,i);
save(out,'cheese.png',c);
