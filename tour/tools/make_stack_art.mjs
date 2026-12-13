// node tour/tools/make_stack_art.mjs — 팬케이크 탑 쌓기의 카페, 토핑과 치즈
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, box, save } from './pixel.mjs';
const dir = fileURLToPath(new URL('../img/games/stack/', import.meta.url));
mkdirSync(dir, { recursive: true });

// 같은 그림을 재현하도록 반죽 기포와 나뭇잎에만 고정된 난수열을 쓴다.
let seed = 62;
const rand = n => (seed = seed * 16807 % 2147483647) % n;
const cream = '#fff5d7', white = '#fffef2', ink = '#71312d';
function ellipse(c,x,y,rx,ry,col) {
  for (let h=-ry; h<=ry; ++h) {
    const w = Math.round(rx * Math.sqrt(1 - h*h / (ry+.2)**2));
    rect(c,x-w,y+h,2*w+1,1,col);
  }
}
function sprite(c,x,y,colors,lines) {
  lines.forEach((row,j) => [...row].forEach((key,i) => put(c,x+i,y+j,colors[key])));
}
function sky(c) {
  ['#87d3ed','#95daf3','#a6e0f5','#b8e8f6','#caeff7','#dcf2f5'].forEach((t,i)=>rect(c,0,i*19,216,20,t));
  for(const [x,y] of [[18,55],[147,77],[85,44],[205,39],[-2,89],[57,94]]) {
    for(const [j,col] of [[3,'#caeff7'],[0,'#f8fffc']]) {
      for (const [dx,dy,w,h] of [[0,0,30,3],[-4,-4,11,6],[7,-8,9,10],[16,-4,7,6]]) ellipse(c,x+dx,y+j+dy,w,h,col);
    }
  }
  // 하늘의 작은 새 두 마리
  for(const [x,y] of [[130,54],[139,51]]) sprite(c,x,y,{a:'#71aec2'},['aa...aa','..a.a..','...a...']);
}
function school(c) {
  for(let i=0; i<16; i++) ellipse(c,i*15,121,25,18+rand(10),'#a1daca');
  const wall='#f3c5a9',band='#ffebd7',roof='#79abae',glass='#99c7d1';
  rect(c,29,115,158,47,wall);
  for(let j=0;j<3;j++){
    const y=117+j*12;
    for(let i=0;i<16;i++){
      const x=33+i*9;
      rect(c,x,y,7,8,band);rect(c,x,y+1,7,6,glass);
      rect(c,x,y+1,7,1,roof);rect(c,x+3,y+1,1,6,'#d6eeee');
    }
    rect(c,29,y+8,158,2,band);
  }
  for (let h=0;h<10;h++) {
    rect(c,26+h,114-h,164-2*h,1,h<2?'#699ca6':'#89bdb4');
    rect(c,80+h,126-h,56-2*h,1,h<3?'#eba88f':band);
  }
  rect(c,32,104,152,1,roof);
  rect(c,86,110,44,45,band);
  box(c,90,102,36,49,wall,'#e7b69d');
  ellipse(c,107,115,11,10,band);ellipse(c,107,114,9,8,glass);
  ellipse(c,107,114,7,7,cream);rect(c,107,110,1,5,roof);
  for(let i=0;i<=3;i++)put(c,107+i,114+i,roof);
  for(const [x,y] of [[107,108],[113,114],[101,114],[107,120]])put(c,x,y,roof);
  for(let h=0;h<15;h++){
    const x=80+2*h;
    rect(c,x,109-h,3,4,roof);rect(c,214-x-1,109-h,3,4,roof);
  }
  rect(c,87,125,42,30,band);rect(c,91,129,34,24,glass);
  rect(c,107,129,2,24,band);
  for(const x of [35,53,70,139,156,174]) {
    rect(c,x+5,135,2,16,'#bca990');
    ellipse(c,x+5,134,6,10,'#8fc698');
    ellipse(c,x+4,132,5,8,'#ace0a0');
  }
  rect(c,0,151,216,12,'#abd495');rect(c,93,151,29,10,band);
}
function trees(c) {
  for(const side of [0,1]){
    const px=x=>side?215-x:x;
    for(let i=0;i<21;i++){
      const x=rand(26), y=74+rand(79);
      ellipse(c,px(x),y,15,17,'#65ae95');
      ellipse(c,px(x),y-3,14,13,'#89c98c');
      ellipse(c,px(x),y-7,13,8,'#a5d783');
      for(let j=0;j<8;j++) rect(c,px(x)-9+rand(16),y-14+rand(9),3,2,'#d7e695');
    }
    for(let x=33;x<86;x+=7){
      const y=148+rand(5);
      ellipse(c,px(x),y,6,5,'#86bb8a');
      ellipse(c,px(x),y-3,6,4,'#c7dd8b');
      rect(c,px(x),y-5,2,2,'#fcdee1');
    }
  }
}
function windowFrame(c) {
  for(const x of [6,198]){
    rect(c,x,0,12,164,'#ac7568');rect(c,x+1,0,9,164,'#e6ad82');
    rect(c,x+2,0,3,164,'#ffdd9f');rect(c,x+11,0,1,164,'#855662');
  }
  for(const x of [21,27,172]){
    const w=x===21?3:1; for(let y=19;y<93;y++)rect(c,x+Math.floor((95-y)/3),y,w,1,'#dfedee');
  }
  // 페스티벌 어닝
  for(let x=-2;x<216;x+=20){
    const red=((x+2)/20)%2===0;
    ellipse(c,x+10,10,10,8,'#af6054');
    ellipse(c,x+10,8,10,8,red?'#d65753':'#f5c88f');
    rect(c,x+1,0,19,9,red?'#f67660':cream);
    rect(c,x+1,8,19,3,red?'#ff8d71':'#fffde6');
    rect(c,x+4,14,13,1,red?'#ef6753':'#ffe1ac');
  }
}
function counter(c) {
  rect(c,0,155,216,25,'#9f5843');rect(c,0,156,216,5,'#f4b37b');rect(c,0,157,216,2,'#ffd69a');
  rect(c,0,162,216,12,'#c28259');
  for(let i=0;i<34;i++)rect(c,rand(216),163+rand(7),rand(9)+3,1,'#d79862');
  rect(c,0,171,216,61,cream);
  for(let y=171;y<232;y++){
    const dy=y-171,shade=Math.floor((Math.sqrt(1+.03*dy)-1)*3.12)%2;
    for(let x=0;x<216;x++){
      const band=Math.floor((x-108)/(12+dy*.13))&1;
      put(c,x,y,[cream,'#ffc4a7','#ec8879'][shade+band]);
    }
  }
  rect(c,0,171,216,2,'#fff1c9');
}
function plate(c) {
  const x=108, y=193;
  for(const [dx,dy,w,h,color] of [
    [4,8,67,22,'#d98a72'], [1,8,62,20,'#b4675e'],
    [0,6,66,22,'#64374b'], [0,5,65,22,'#5b969b'], [0,3,66,22,'#a4d6cc'],
    [0,0,67,22,'#613953'], [0,0,66,21,'#6ec3be'], [0,-1,64,20,'#b7ebe1'],
    [0,-1,62,19,'#fffdf1'],[0,-1,56,16,'#b0d7cd'], [0,0,55,15,'#fffae6'],
    [0,1,49,12,'#f9dfbf']
  ]) ellipse(c,x+dx,y+dy,w,h,color);
  for(const dx of [-48,-27,0,27,48]) {
    const dx2=dx===0?0:Math.sign(dx), dy=Math.round(17*Math.sqrt(1-dx*dx/3600));
    rect(c,x+dx-1,y+dy-1,3,1,'#59a8a0');put(c,x+dx+dx2,y+dy-2,'#427e8c');
  }
  rect(c,76,214,23,1,'#d5f0dd');
}
function syrup(c) {
  const dk='#86432f',mid='#d97824', light='#ffae39';
  ellipse(c,196,186,23,5,'#cb816a');
  box(c,175,147,32,33,'#af5740',dk);
  for(const [x,y,w,h,color] of [[190,178,15,7,dk],[191,145,16,9,dk],[191,145,15,8,'#ffedd7'],[191,177,14,6,mid]])ellipse(c,x,y,w,h,color);
  rect(c,176,145,30,34,'#f9c370');rect(c,178,151,26,28,mid);rect(c,179,155,18,24,light);
  ellipse(c,191,151,13,5,'#d26429');
  rect(c,180,147,2,29,cream);rect(c,183,157,1,13,cream);rect(c,203,161,1,10,light);rect(c,181,141,5,2,white);rect(c,185,139,4,1,white);
  box(c,185,156,16,17,cream,'#bb6641');rect(c,187,159,12,1,'#f3c787');rect(c,187,170,12,1,'#f3c787');
  ellipse(c,193,166,3,3,'#e59031');rect(c,192,162,3,3,mid);put(c,193,161,mid);put(c,192,165,cream);
  box(c,182,129,18,12,'#ffdda3',dk);rect(c,184,133,13,6,white);
  box(c,180,126,22,8,'#bf4240',dk);rect(c,181,127,20,2,'#ff936c');rect(c,183,129,3,3,'#fa6b53');
  ellipse(c,190,126,10,2,dk);ellipse(c,190,126,9,1,'#f78055');
}
function berry(c,x,y) {
  sprite(c,x-5,y-6,{d:'#722540',r:'#c73448',p:'#f34a54',l:'#ff8782',y:'#ffe18e',w:white,g:'#33865b',v:'#8ac85e'},[
    '.....g.....','..gvgg.gvg.','...vgvgg...','.ddgggggdd.','dlwppgppprd','dwwlpppyprd','dlplypppprd',
    '.dppppyppr.','.dpypppprr.','..drpypprd.','...dprrrd..','....drrd...','.....dd....'
  ]);
}
function blue(c,x,y) {
  ellipse(c,x,y,4,4,'#422448');ellipse(c,x,y-1,3,3,'#60569b');
  rect(c,x-2,y-2,2,2,'#9ea2dc');rect(c,x+1,y-2,2,1,'#4f3772');put(c,x-2,y-2,'#ffece1');
}
const room=canvas(216,232);
sky(room);school(room);trees(room);windowFrame(room);counter(room);plate(room);syrup(room);
// 포크와 작은 냅킨
for(let j=0;j<34;j++){
  const px=15-Math.floor(j*.37);
  rect(room,px,183+j,22,1,'#d37b66');rect(room,px,182+j,21,1,'#5b8b8c');rect(room,px+1,182+j,19,1,'#8ed8bb');
  rect(room,px+3,182+j,1,1,'#dcf3ce');rect(room,px+16,182+j,1,1,'#dcf3ce');
  if(j<9)for(let i=-4;i<=4;i+=4){rect(room,px+10+i,177+j,3,1,'#5d5c69');put(room,px+11+i,177+j,white);}
  else{const w=j<12?5:j<14?3:j<29?2:3;
    rect(room,px+11-w,177+j,w*2+1,1,'#5d5c69');rect(room,px+12-w,177+j,w*2-1,1,'#a3b7c8');
    put(room,px+12-w,177+j,white);
  }
}
blue(room,179,209);berry(room,193,206);blue(room,188,212);
save(dir,'cafe.png',room);

// 한 칸 80×40. 기포, 노릇한 윗면, 각종 소스와 과일.
function cake(c,x,y,flavor){
  const layer=(dx,dy,w,h,col)=>ellipse(c,x+dx,y+dy,w,h,col);
  layer(0,10,37,10,ink);
  rect(c,x-37,y,75,11,ink);
  layer(0,9,36,10,'#cd692e');rect(c,x-36,y,73,10,'#e3933d');
  layer(0,7,36,10,'#ffd777');rect(c,x-34,y,69,8,'#ffdf84');
  layer(-4,6,30,10,'#fff1b1');
  for(let i=0;i<18;i++){
    const dx=rand(67)-33, dy=Math.round(Math.sqrt(1-dx*dx/1296)*9);
    rect(c,x+dx,y+dy+1+rand(5),1+rand(2),1,'#eeb057');
  }
  layer(0,2,37,10,'#b15c2f');
  layer(0,0,37,10,ink);layer(0,0,36,9,'#ffdb7c');layer(0,-1,34,8,'#f5ae46');
  layer(0,-1,31,7,'#e78a32');layer(1,-1,26,6,'#d9782a');
  layer(-4,-2,21,4,'#eb8a2d');
  for(let i=0;i<18;i++){
    const dx=rand(47)-23,dy=rand(8)-5;
    rect(c,x+dx,y+dy,1+rand(3),1,i%2?'#f4a438':'#cf6525');
  }
  rect(c,x-32,y-3,6,1,'#ffed98');rect(c,x-23,y-6,7,1,'#ffed98');
  if(!flavor)return;
  const [dark,main,bright,light]=[
    ['#994019','#ce5018','#fc8425','#ffcc54'],
    ['#912b4a','#d73a51','#ff6771','#ffae8c'],
    ['#432847','#684182','#9f71bd','#cfb5e2']
  ][flavor-1];
  layer(0,0,28,8,dark);layer(0,0,27,7,main);layer(1,-2,22,4,bright);
  for(const [dx,dy,w,h] of [[-26,3,3,5],[-16,6,4,11],[-8,6,2,4],[8,6,3,7],[23,4,4,10]]){
    const dt=rand(4);
    rect(c,x+dx-w,y+dy-2,2*w+1,h+2-dt,dark);layer(dx,dy+h-dt,w,w-1,dark);
    rect(c,x+dx-w+1,y+dy-4,2*w-1,h+4-dt,main);layer(dx,dy+h-dt,w-1,w-2,main);
    rect(c,x+dx-w+1,y+dy-1,1,h-dt,bright);
    rect(c,x+dx-1,y+dy+1,2,1,light);
  }
  rect(c,x-20,y-4,7,1,light);rect(c,x-23,y-3,3,1,light);rect(c,x+16,y+3,6,1,light);
  if(flavor===1) {
    for (let j=6;j>=0;j--)for(let i=-5;i<=5;i++){
      const width=12-Math.abs(i)*2;
      const col=j===6?'#af5216':j>0?(i>0?'#ffbb2e':'#ffd33d'):Math.abs(i)===5?'#fff9bb':'#ffec80';
      rect(c,x-width,y-9+i+j,2*width+1,1,col);
    }
    for(let i=0;i<5;i++)rect(c,x-2-i*2,y-14+i,3,1,white);
    rect(c,x-1,y-4,3,5,'#ffe361');
  }
  if(flavor===2){berry(c,x-9,y-5);berry(c,x+1,y-7);blue(c,x+7,y-2);}
  if(flavor===3){blue(c,x-5,y-5);blue(c,x+4,y-6);blue(c,x+1,y);blue(c,x+14,y-1);}
}
const food=canvas(80,200);
for(let i=0;i<4;i++)cake(food,40,40*i+17,i);
for(const [x,y,w,h] of [[27,184,12,6],[50,182,13,6],[39,179,12,8],[39,174,9,5],[42,170,4,3]]){
  ellipse(food,x,y,w,h,'#ab5a41');ellipse(food,x,y-1,w-1,h-1,'#ffe8c8');
  ellipse(food,x-2,y-2,w-3,h-2,white);
}
berry(food,35,168);berry(food,47,175);blue(food,26,180);blue(food,53,183);
save(dir,'toppings.png',food);

// 치즈의 표정 4종 — 기다리기·눈감기·신나요·아차
function cheese(c,dx,pose){
  const col={d:'#623345',o:'#ef8c30',s:'#cb5527',y:'#ffb044',w:cream,p:'#f7806e',W:white,r:'#ad3942',k:'#382134'};
  const stamp=(x,y,lines)=>sprite(c,dx+x,y,col,lines);
  const oval=(x,y,w,h,key)=>ellipse(c,dx+x,y,w,h,col[key]);
  oval(26,42,16,13,'d');oval(26,42,15,12,'o');oval(26,41,11,12,'w');
  stamp(19,37,['rpppr..rpppr','rpppprrppppr','.rrrrpprrrr.','..rrr..rrr..']);
  stamp(7,7,[
    '...dd.............................dd...',
    '..dyydd.........................ddyyd..',
    '..dyywyd.......................dyywyd..',
    '.dyyppyydd...................ddyyppyyd.',
    '.dyppppyyyd.................dyyyppppyd.',
    '.dypppppyyydd.............ddyyypppppyd.',
    'dyppppppyyyyydddddddddddddyyyyyppppppyd',
    'dyppppppyyyyyyyyyyyyyyyyyyyyyyyppppppyd',
    'dypppppyyyyyyyyyyyyyyyyyyyyyyyyypppppyd',
    'dyppppyyyyyyyyyyyyyyyyyyyyyyyyyyyppppyd',
    'doyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyod',
    'doyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyod',
    'doyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyod',
    '.doyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyod.',
    '.doyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyod.'
  ]);
  oval(26,26,21,13,'d');oval(26,26,20,12,'y');oval(26,28,20,10,'o');
  oval(26,25,20,12,'y');oval(26,31,15,6,'w');oval(26,28,6,4,'w');
  for(const x of [19,25,31])stamp(x,14,['oo','os','ss','s.']);
  for(const x of [7,41]) stamp(x,23,['ssso','.ss.','....','ooo.']);
  for(const x of [10,37])stamp(x,29,['.ppp.','ppppp']);
  stamp(24,28,['.ddd.','..d..','.d.d.','d...d']);
  for(const x of [15,31])stamp(x,21,[
    ['.kkkk.','kWWkkk','kWWkkk','kkkkkk','kkkkwk','dkkkoo','.dddd.'],
    ['......','......','......','......','.kkkk.','k....k','......'],
    ['......','..kk..','.kkkk.','kk..kk','k....k','......','......'],
    ['..kk..','.kkkk.','.kWWk.','.kkkk.','.kkkk.','..kk..','......']
  ][pose]);
  if(pose===2)stamp(24,31,['dkkkd','.rpr.','..r..']);
  if(pose===3)stamp(24,31,['.ddd.','.dkd.','.ddd.']);
  stamp(2,29,['dddddd','......','.dd...','...ddd']);
  stamp(45,29,['dddddd','......','...dd.','ddd...']);
  // 조리모
  for(const [k,pad] of [['d',1],['W',0]]) {
    oval(18,8,5+pad,4+pad,k);oval(26,7,7+pad,6+pad,k);oval(34,8,5+pad,4+pad,k);
    rect(c,dx+16-pad,9,21+2*pad,6+pad,col[k]);
  }
  rect(c,dx+16,14,21,1,'#e9c9ba');rect(c,dx+16,11,21,1,'#f8ddc2');
  rect(c,dx+20,8,1,3,'#f8ddc2');rect(c,dx+30,8,1,3,'#f8ddc2');
  // 카운터 위로 삐죽
  rect(c,dx+4,47,47,10,'#f4b37b');rect(c,dx+4,47,47,1,'#9f5843');
  rect(c,dx+4,49,47,2,'#ffd69a');rect(c,dx+4,54,47,2,'#c28259');
  for(const x of [12,40]){
    oval(x,46,6,4,'d');oval(x,46,5,3,'w');
    rect(c,dx+x-2,47,1,3,'#e7be95');rect(c,dx+x+1,47,1,3,'#e7be95');
  }
}
const cat=canvas(56*4,56);
for(let i=0;i<4;i++)cheese(cat,i*56,i);
save(dir,'cheese.png',cat);
