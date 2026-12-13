// node tour/tools/make_bakery_art.mjs — 반죽, 발효, 굽기, 진열 장면과 완성 빵.
// 예술제 진열대도 같은 빵이 보이도록 bread-*.png 다섯 장을 함께 만듭니다.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, put, rect, box, save } from './pixel.mjs';

const out = fileURLToPath(new URL('../img/games/bakery/',import.meta.url));
mkdirSync(out, {recursive:true});
const ink='#442739', wood='#84402f', toast='#ac5128', jam='#cb3d4f',
      sugar='#fff9d6', honey='#ffbf42', mint='#63c4ad', pine='#245066';
let c;
const p=(x,y,color)=>put(c,x,y,color);
const r=(x,y,w,h,color)=>rect(c,x,y,w,h,color);
const b=(x,y,w,h,color,edge=ink)=>box(c,x,y,w,h,color,edge);
const iround=Math.round;
function oval(x,y,w,h,color) {
  for(let j=-h;j<=h;j++){
    const d=Math.floor(w*Math.sqrt(1-(j/h)**2));
    r(x-d,y+j,d*2+1,1,color);
  }
}
function gloss(x,y,d=2) {
  r(x-d+1,y,d*2-1,1,'#ffffff');r(x,y-d,1,d*2+1,'#ffffff');
}
function star(x,y,d=3) {
  oval(x,y,d-1,d,'#ffcf3d');r(x-d,y,2*d+1,1,'#ffcf3d');
  gloss(x,y,d-1);
}
function copy(sheet,x,y){
  for(let j=0;j<c.h;j++) {
    sheet.data.set(c.data.subarray(j*c.w*4,(j+1)*c.w*4),((j+y)*sheet.w+x)*4);
  }
}

// 화면 한 칸 208×126. 좌표 (104,103) 위에 모든 단계의 빵이 놓입니다.
function tiles(color) {
  r(0,0,208,126,'#589e98');
  for(let j=0;j<7;j++) for(let i=0;i<19;i++){
    const x=12*i,y=12*j;
    b(x,y,12,12,color,'#87c1af');r(x+1,y+1,10,1,'#e7f6c9');
    r(x+1,y+2,1,6,'#d6f8d3');r(x+2,y+10,9,1,'#84bbae');
  }
}
function woodwork(x,y,w,h){
  b(x,y,w,h,'#be643b',wood);
  r(x+1,y+1,w-2,2,'#f9bb6c');r(x+1,y+3,w-2,1,'#e7944e');
  for(let i=x+4;i<x+w-10;i+=20){
    r(i,y+4,7,1,'#a84636');r(i+3,y+5,8,1,'#df8649');
  }
}
function counter() {
  woodwork(-1,73,210,53);
  r(0,77,208,39,'#ed9b57');r(0,77,208,4,'#d47543');
  for(let y=83;y<117;y+=11){
    r(0,y,208,1,'#dc7c46');r(0,y+1,208,1,'#ffb265');
    for(let x=-2+(y%17);x<208;x+=31) {
      r(x,y+4,17,1,'#ffb76a');r(x+7,y+8,19,1,'#df844b');
    }
  }
  woodwork(-2,117,212,10);
}
function board(){
  oval(104,112,75,5,'#b85637');
  b(33,83,142,32,'#d67a3b',wood);b(33,81,142,30,'#f6b966',wood);
  r(35,82,138,2,sugar);r(35,108,138,2,'#ffdf87');
  for(let x=38;x<172;x+=15) {
    r(x,85,1,23,'#e69955');r(x+1,85,1,23,'#ffcb73');
    r(x+4,89+x%7,1,8,'#efa155');r(x+9,91+x%8,1,6,'#ffe28c');
  }
  for(let i=0;i<46;i++){
    const x=42+i*17%123,y=87+i*7%21;
    r(x,y,1+i%3,1,sugar);
  }
  r(39,112,129,1,'#ed9551');
}
function windowPane(){
  b(44,-3,120,63,'#e4924a',wood);b(47,-2,114,59,'#fff3bd',wood);
  r(49,0,110,55,'#75ceeb');r(49,22,110,32,'#9fe6fa');
  for(const x of [73,121,144]) {
    oval(x,17,10,3,sugar);oval(x+3,14,5,4,sugar);oval(x+9,16,6,3,sugar);
  }
  r(69,34,83,21,'#f7c37a');r(67,33,87,2,'#da8250');
  for(let i=0;i<8;i++){
    b(71+i*10,37,8,8,'#5199c0',sugar);
    r(72+i*10,38,4,3,'#7fbdd5');r(75+i*10,38,1,6,sugar);
  }
  for(const [x,y] of [[52,46],[66,43],[85,52],[105,51],[135,48],[153,40]]){
    oval(x,y,12,10,'#4c996e');oval(x-1,y-4,10,8,'#80c66a');oval(x-3,y-7,7,5,'#b3df77');
  }
  b(101,-2,6,58,'#fdb864','#b85f39');r(102,0,2,55,sugar);
  b(48,24,112,5,'#f4b263','#b85f39');r(49,25,110,1,sugar);
  for (const x of [52, 109]) for(let i=0;i<15;i++) {
    r(x+i,22-i,1,2,'#d1f7ea');p(x+i+6,22-i,'#d1f7ea');
  }
  woodwork(39,57,130,7);
  // 양옆 커튼
  for(let j=0;j<56;j++){
    const w=9+Math.floor(10*Math.cos(j/20)**2);
    for(const x of [42,166-w]){
      r(x,j,w,1,'#af4752');r(x+1,j,w-2,1,'#ee7b6b');
      r(x+2,j,3,1,'#ffaf81');r(x+w-4,j,2,1,'#c44f55');
      if(j%12<3)r(x+1,j,w-2,1,'#ffe6a3');
    }
  }
  for(const x of [40,154])b(x,29,14,5,honey,wood);
}
function bottle(x,y,w,h,color){
  b(x+2,y,w-4,4,'#da7649',wood);
  b(x,y+4,w,h-4,'#f6e9bf',wood);r(x+1,y+7,w-2,h-8,color);
  r(x+2,y+6,2,h-10,'#fff9c6');r(x+4,y+9,w-6,5,sugar);
  r(x+5,y+11,w-8,1,wood);r(x+2,y+1,w-4,1,'#ffb283');
}
function kitchen(){
  tiles('#afdfc6');windowPane();counter();board();
  for(const x of [-4,167]){
    bottle(x+3,8,13,19,'#f4aa3d');bottle(x+18,11,12,16,'#e95f5c');
    bottle(x+32,6,13,21,'#ffdda4');woodwork(x,26,48,7);
  }
  // 밀가루 포대와 밀 이삭
  oval(22,96,21,4,'#bf5b37');
  b(6,53,31,43,'#e2a46d',wood);r(7,58,25,36,'#ffefbd');
  b(5,49,32,7,'#fff3c8',wood);r(6,53,30,2,'#da965c');r(8,57,3,34,sugar);
  b(9,63,22,25,'#30938a',pine);r(10,65,20,2,'#a2daa2');
  r(10,84,20,2,'#a2daa2');r(19,69,2,14,honey);
  for(let i=0;i<3;i++){
    r(16,70+i*4,2,3,honey);r(18,71+i*4,1,3,honey);
    r(22,70+i*4,2,3,honey);r(21,71+i*4,1,3,honey);
  }
  // 주걱과 거품기
  for(let i=0;i<34;i++)r(177+Math.floor(i*.23),37+i,4,1,wood);
  oval(177,42,5,8,wood);oval(177,42,4,7,'#d58b50');r(179,49,1,14,'#efb875');
  oval(195,43,6,10,pine);oval(195,43,5,9,'#e2f5d1');oval(195,43,3,8,pine);
  oval(195,43,2,7,'#a8d3cf');r(193,51,3,15,pine);
  b(177,59,23,29,mint,pine);r(179,62,3,24,'#c1f1d0');r(194,61,5,26,'#418b8c');
  b(175,57,27,5,'#91e9c3',pine);r(177,70,22,4,sugar);
  // 달걀과 계량 그릇
  oval(172,109,21,3,'#ba5939');
  oval(171,97,18,12,pine);oval(171,97,17,11,'#478bb1');
  r(152,91,39,9,'#ed9b57');
  for(const [x,y] of [[162,92],[179,91],[170,95]]){
    oval(x,y,6,9,wood);oval(x,y,5,8,'#fbb26a');oval(x-1,y-2,4,6,'#ffe0a4');r(x-2,y-5,1,3,sugar);
  }
  b(152,96,38,5,'#b9e8e8',pine);r(155,97,31,1,'#fffbe0');
  r(158,101,26,3,'#83c7d7');r(159,101,3,4,sugar);r(163,110,15,1,pine);
}
function bun(x,y,color=honey) {
  oval(x,y,9,6,wood);oval(x,y,8,5,'#c96132');oval(x,y-1,8,4,color);
  for(const i of [-5,-1,3]){r(x+i,y-4,2,2,toast);r(x+i+1,y-3,2,2,toast);p(x+i-1,y-4,sugar)}
  r(x-5,y+3,9,1,'#fee88d');
}
function shelf(x,full){
  b(x,4,49,80,'#a55343',wood);r(x+3,10,43,70,'#6a3540');
  for(let j=0;j<3;j++){
    const y=11+j*23;
    r(x+4,y+3,41,15,'#934539');
    if(full || j===0){
      if(j===1)for(let i=0;i<3;i++)bottle(x+5+i*13,y+1,12,17,i%2?honey:'#e94b56');
      else {
        bun(x+14,y+11);bun(x+34,y+11,'#ffce5e');
        if(full && !j)bun(x+23,y+6);
      }
    }else if(j===2) {
      for(let i=0;i<3;i++){
        const left=x+5+i*13;
        b(left,y+5,12,12,'#f8d3a3',wood);r(left+1,y+10,10,2,'#cb594e');
      }
    }else {
      for(let i=0;i<2;i++)b(x+6+i*19,y+5,17,12,'#68bba0',pine);
      r(x+8,y+7,12,3,sugar);r(x+27,y+7,12,3,sugar);
    }
    woodwork(x,y+16,49,7);
  }
  for(const left of [x+1,x+44])b(left,6,4,77,'#e39b58',wood);
}
function proofing(){
  tiles('#b7e6be');counter();shelf(-5,false);shelf(164,false);
  // 발효기 안의 따뜻한 조명과 온도계
  b(36,3,136,112,'#438982',pine);b(38,4,132,108,'#72c4a6',pine);
  b(43,9,122,97,'#2f6267',pine);b(46,13,116,90,'#e38a4e',ink);
  r(48,16,112,84,'#fbbb67');
  r(52,18,104,78,'#ffdc8a');r(57,24,94,66,'#ffe6a7');
  for(let j=0;j<7;j++){
    r(48+j,86+j,112-j*2,1,'#d37849');
    r(48+j,87+j,112-j*2,1,'#be5e3d');
  }
  b(75,13,58,9,'#fda839',wood);r(78,15,52,5,'#ffdf68');r(82,16,44,3,'#fff9dc');
  for(const x of [51,148]){
    for(let j=0;j<6;j++)r(x,34+j*7,10,2,'#eba04c');
    r(x+2,30,2,45,'#ffe7a5');gloss(x+7,27);
  }
  b(39,93,130,18,'#8b4937',wood);b(41,92,126,15,'#faab65',wood);
  for(let x=44;x<164;x+=7)r(x,96,3,10,'#db824e');
  b(40,103,128,6,'#ffe4a5',wood);r(43,104,121,2,'#fff6d8');
  for(const x of [25,182]){
    oval(x,94,13,13,wood);oval(x,94,12,12,'#dc975c');oval(x,94,10,10,'#fff1bb');
    r(x-1,85,2,3,ink);r(x-1,100,2,3,ink);r(x+6,93,3,2,ink);r(x-9,93,3,2,ink);
    for(let i=0;i<6;i++)r(x+i,94-i,2,1,jam);
    oval(x,94,2,2,wood);
  }
}
function oven(){
  b(0,0,208,126,'#387581',pine);b(2,2,204,120,'#72c7ae',pine);
  r(3,3,202,3,'#c5f0c2');r(4,118,200,3,'#499891');
  b(14,7,180,108,'#356271',pine);b(17,10,174,102,'#291c32',ink);
  for(let i=0;i<12;i++){
    r(21+i,14+i,166-i*2,1,'#812e39');
    r(21+i,15+i,1,88-i*2,'#c14732');r(186-i,15+i,1,88-i*2,'#942e2c');
  }
  b(31,25,146,66,'#bc3f31',ink);
  for(const [x,y,w,h,color] of [[34,29,140,59,'#ea5822'],[39,33,130,54,'#fb852b'],[49,40,110,46,'#ffad36']]){
    r(x,y,w,h,color);
  }
  for(let y=40;y<=84;y+=13) {
    r(35,y,138,2,'#b53f29');r(35,y+2,138,1,'#ffa330');
    for(let x=37+(y%2)*11;x<171;x+=25)r(x,y-11,2,11,'#c24927');
  }
  for(const x of [26,50,74,98,122,146,170]) {
    b(x,16,12,11,'#c72d28',ink);r(x+1,17,10,7,'#ff652a');
    r(x+2,16,8,6,'#ffc038');r(x+3,17,6,3,'#ffef91');
  }
  for(let i=0;i<3;i++){
    const y=45+i*16;
    for(const x of [20,174]){
      b(x,y,14,6,'#b45540',ink);r(x+1,y+1,11,2,'#ffb345');
    }
  }
  b(21,89,166,17,'#863543',ink);r(24,90,160,13,'#bd553b');
  for(let x=26;x<185;x+=9) {
    for(let j=0;j<11;j++)r(x+Math.round((x-104)*j/150),91+j,3,1,'#ff9349');
  }
  b(19,102,170,7,'#7b4851',ink);r(21,103,166,2,'#f59656');r(25,105,159,1,'#df6344');
  b(49,91,110,15,'#d77c4f',ink);r(50,92,108,12,'#ffbd66');
  r(50,103,108,2,'#a5483d');r(51,101,106,2,'#ffe486');
  for(const x of [8,199]){
    for(const y of [14,26,38,50,62,74,86])b(x-3,y,7,5,'#214857',pine);
    oval(x,107,6,6,pine);oval(x,107,5,5,'#de5138');oval(x,106,4,3,'#ffa631');gloss(x-1,105);
  }
  for(const x of [26,153])b(x,111,28,6,'#29656f',pine);
}
function display(){
  tiles('#89cdb7');windowPane();counter();shelf(-3,true);shelf(162,true);
  for(let x=0;x<208;x+=16){
    const warm=x%32===0;
    const border=warm?'#a43847':'#bc784e',edge=warm?'#d14b4e':'#ffbd78',base=warm?'#fa7766':'#ffedbd';
    r(x,0,16,14,border);r(x+2,14,12,2,border);r(x+4,16,8,1,border);
    r(x+1,0,14,13,edge);r(x+3,13,10,2,edge);r(x+1,0,14,11,base);
    r(x+2,11,12,1,base);r(x+4,12,8,1,base);r(x+1,6,14,1,sugar);
  }
  for(let j=0;j<6;j++) for(let i=0;i<32;i++){
    const x=i*7,y=j*7+80;
    r(x,y,7,7,!(i%2)&&!(j%2)?'#db4b47':i%2&&j%2?sugar:'#f8ac91');
  }
  for(const x of [23,184]){
    oval(x,107,22,3,'#ad573a');
    b(x-20,82,40,24,'#f2ae5c',wood);
    bun(x-10,85);bun(x+10,85);bun(x,79,'#ffce61');
    b(x-21,89,42,17,'#ce7142',wood);
    r(x-19,90,38,3,'#ffce78');r(x-19,94,38,1,wood);
    for(let i=0;i<7;i++)r(x-17+i*5,95,2,10,'#f2a554');
  }
  oval(104,105,69,12,'#b95140');oval(104,102,69,13,pine);
  oval(104,101,68,12,'#67aaab');oval(104,100,68,11,sugar);
  oval(104,99,58,8,'#7bb4b3');oval(104,100,56,7,'#ffdca5');
  for(const [x,y] of [[46,56],[35,36],[168,35],[163,70],[27,52]])star(x,y,4);
}
const stages=canvas(208,504);
for(const [i,paint] of [kitchen,proofing,oven,display].entries()) {
  c=canvas(208,126);paint();copy(stages,0,i*126);
}
save(out,'kitchen.png',stages);

// 프레임 한 칸은 112×96. 윤곽, 껍질, 속살, 하이라이트를 따로 익힌다.
function mix(a,b,t){
  t=Math.min(1,Math.max(0,t));
  const code=hex=>parseInt(hex.slice(1),16);
  const left=code(a),right=code(b);
  return '#'+[16,8,0].map(shift=>{
    const x=(left>>shift)&255,y=(right>>shift)&255;
    return iround(x+(y-x)*t).toString(16).padStart(2,'0');
  }).join('');
}
const raw=['#884132','#bd7051','#d8945a','#e9b776','#ffda93','#ffedaf','#fff7d9','#ffffff','#fda16f'];
const gold=['#642c29','#8d361e','#bd5021','#e57922','#fca22f','#ffc34d','#ffe98a','#fff6c8','#ef7742'];
const dark=['#291c30','#382336','#4a2739','#573136','#673d36','#815442','#966448','#a86f51','#cc7650'];
function palette(heat){
  return raw.map((color,i)=>heat<=1?mix(color,gold[i],heat):mix(gold[i],dark[i],heat-1));
}
function ears(cx,top,size,col){
  const [border,shadow,,edge,base,bright,shine,,pink]=col;
  for(const sign of [-1,1]){
    const x0=cx+sign*iround(25+2*size);
    const y0=top+12-iround(25*size), h=iround(29*size);
    for(let i=0;i<h;i++){
      const dx=iround(3*size+i*.38);
      const x=x0-dx-sign*iround(i*.25),y=y0+i;
      r(x,y,dx*2,1,border);
      if(i<2)continue;
      r(x+2,y,dx*2-4,1,sign<0?base:edge);
      if(i<4)continue;
      r(x+3,y,2,1,shine);
      if(i<8)continue;
      r(x+6,y,dx*2-12,1,shadow);
      if(i>9)r(x+7,y,dx*2-14,1,pink);
      if(i>17)r(x+7,y,dx*2-14,1,bright);
    }
    r(x0-2,y0+2,4,1,shine);
  }
}
function bunFace(cx,cy,size,pose,heat) {
  const burnt=heat>1.67;
  const line=burnt?'#ffe7a3':'#49202c',choc=burnt?'#ffce80':'#7d3024';
  const gap=iround(size*12),nose=cy+4;
  // 초콜릿 수염, 잼 볼, 코
  for(const sign of [-1,1]) {
    const x=cx+sign*gap;
    const side=cx+sign*iround(size*28);
    r(side-3,cy+1,6,1,choc);r(side-3,cy+5,5,1,choc);
    oval(x+sign*4,cy+6,iround(size*5),2,burnt?'#dd704d':'#f7745f');
    r(x+sign*4-2,cy+5,2,1,'#ffc58b');
    if(pose==='asleep' || pose==='happy'){
      const d=pose==='asleep'?1:-1;
      r(x-4,cy,2,2,line);r(x+3,cy,2,2,line);
      r(x-3,cy+d,6,2,line);r(x-2,cy+d*2,4,1,line);
    }else if(burnt) {
      for(let i=-3;i<=3;i++){r(x+i,cy+i,2,1,line);r(x+i,cy-i,2,1,line)}
    }else if(pose==='sad') {
      r(x-3,cy+1,6,2,line);r(x-2,cy+2,4,1,line);
      if(sign>0)r(x+2,cy+3,2,3,'#84beee');
    }else {
      oval(x,cy,3,5,line);r(x-2,cy-4,5,9,line);
      r(x-2,cy-3,3,3,'#ffffff');r(x+1,cy+2,1,1,'#ffc27c');
    }
  }
  if(pose==='excited'){
    r(cx-3,nose+1,7,5,line);r(cx-2,nose+5,5,2,line);
    r(cx-2,nose+2,5,2,'#d64b48');r(cx-1,nose+4,3,2,'#fb8765');
  }
  r(cx-2,nose-2,5,2,line);r(cx-1,nose,3,1,line);
  for(const sign of [-1,1]){
    r(cx+sign*2-1,nose+1,3,1,line);p(cx+sign*4,nose,line);
  }
}
function dough({radius=40,height=54,cat=0,heat=0,rough=0,offset=0,pose,shiny=false}){
  const col=palette(heat),cx=56+offset,top=87-height;
  const [border,crust,edge,shade,base,glaze,shine,white]=col;
  oval(cx,87,radius+4,4,'#9b4936');oval(cx,86,radius,4,'#753435');
  if(cat>.2)ears(cx,top,cat,col);
  for(let j=0;j<=height;j++){
    const t=j/height;
    const half=Math.floor(radius*Math.sqrt(1-((t-.58)/(t<.58?.58:.47))**2));
    const wobble=iround(rough*3*Math.sin(t*6.28));
    const x=cx-half+wobble,y=top+j,w=half*2+1;
    r(x,y,w,1,border);
    if(j<2||height-j<2)continue;
    r(x+2,y,w-4,1,crust);
    if(height-j<4)continue;
    r(x+3,y,w-7,1,edge);
    if(height-j<6)continue;
    r(x+4,y,w-10,1,shade);
    if(height-j<9)continue;
    r(x+5,y,w-14,1,base);
    if(j<height*.61)r(x+6,y,w-18,1,glaze);
    if(j<height*.35)r(x+6,y,w-18,1,shine);
    if(j<height*.47&&j>6)r(x+5,y,3,1,shine);
    if(j>height*.65&&j<height*.77)r(x+7,y,w-16,1,glaze);
  }
  // 부드러운 타원형으로 명암을 포갠 뒤 밀가루와 윤기를 남긴다.
  oval(cx-2,top+iround(height*.47),iround(radius*.79),iround(height*.35),glaze);
  oval(cx-8,top+iround(height*.29),iround(radius*.55),iround(height*.19),mix(glaze,shine,.43));
  for(let i=0;i<18;i++){
    const x=cx+iround(radius*((i*29)%61-30)/48),y=top+iround(height*(.23+(i*13%38)/76));
    r(x,y,1+i%2,1,i%2?base:shine);
  }
  if(rough>.1) {
    for(const [dx,dy,w,h] of [[-25,16,9,6],[20,16,11,8],[4,22,10,7],[-8,6,10,5]]){
      const d=iround(w*rough), e=iround(h*rough);
      if(d<1||e<1)continue;
      const y=top+Math.min(dy,height-e-2);
      oval(cx+dx,y,d,e,shade);
      if(d>2&&e>2)oval(cx+dx-1,y-1,d-1,e-1,glaze);
    }
  }
  if(cat>.35){
    for(const i of [-1,0,1]){
      const x=cx+i*iround(9*cat), y=top+(i?7:4);
      for(let j=0;j<iround((i?8:12)*cat);j++){
        const d=iround(cat*(3-j*.2));
        r(x-d,y+j,d*2+1,1,edge);
        if(d>1)r(x-d+1,y+j,1,1,shade);
      }
    }
  }
  const hx=cx-iround(radius*.52),hy=top+iround(height*.25);
  r(hx,hy,7,2,white);r(hx-3,hy+2,6,2,white);r(hx-4,hy+5,2,2,white);
  if(heat<1.25){
    r(cx+iround(radius*.57),hy+1,4,1,white);p(cx+iround(radius*.57)+2,hy+2,white);
  }
  if(pose)bunFace(cx,top+iround(height*.54),radius/42,pose,heat);
  if(shiny){
    for(const [x,y] of [[12,31],[23,12],[96,17],[103,53],[8,73],[99,76]])star(x,y,4);
  }
}
function knead(frame){
  if(frame===30)return dough({height:39,radius:36,shiny:true});
  if(frame===31)return dough({height:18,radius:49,rough:.3});
  const t=frame/29, swing=Math.cos(t*Math.PI*7);
  const radius=41-iround(t*5)+iround(2*swing),height=27+iround(10*t-5*swing);
  const y=87-height-5+iround(5*swing);
  dough({height,radius,rough:1-t,offset:iround(swing*2)});
  for(let i=0;i<12;i++){
    const x=i%2?7+(frame+i*7)%11:96+(frame+i*2)%11;
    const z=iround(75-(1-t)*23*Math.abs(Math.sin(frame+i)));
    r(x,z,1+i%3,2,sugar);
  }
  // 밀대가 밀고 돌아올 때마다 반죽이 눌렸다가 탄력 있게 돌아온다.
  b(6,y-4,100,9,toast,ink);r(8,y-3,96,2,'#ffba52');
  for(const x of [3,96]){
    b(x,y-6,13,12,'#dc7145',wood);r(x+1,y-5,11,2,'#ffcc74');r(x+1,y+3,11,2,toast);
  }
  b(20,y-10,72,21,toast,ink);b(22,y-12,68,25,'#d37537',wood);
  r(23,y-10,66,18,'#ec9f4d');r(23,y-9,66,7,'#ffc975');r(24,y-8,64,2,'#ffe899');
  r(25,y+5,62,2,'#e28b3c');r(24,y+10,64,1,'#a94f2f');
  for(let i=0;i<5;i++)r(29+i*12,y-5+(i*17+frame)%10,6+i,1,'#d78744');
  for(const x of [24,86])r(x,y-10,1,20,wood);
}
function prove(frame){
  if(frame===31)return dough({radius:46,height:29,pose:'sad'});
  const t=frame/30;
  dough({height:39+iround(20*t),radius:36+iround(5*t),cat:t,pose:t>.42?'asleep':null,shiny:frame===30});
  if(frame===30)return;
  for(let i=0;i<6;i++){
    const x=i%2?5+(i+frame)%7:99+(i+frame)%8,y=72-(i*11+frame*2)%58;
    const d=2+i%3;
    oval(x,y,d,d,'#eaa449');oval(x,y,d-1,d-1,sugar);p(x-1,y-1,'#ffffff');
  }
}
function bake(frame){
  const t=frame/29;
  const heat=frame===30?1.35:frame===31?1.8:t;
  dough({height:59+iround(5*t),radius:41+iround(2*t),cat:1,heat,
    pose:t<.62?'asleep':t<.86?'smile':t<=1?'excited':'sad'});
  for(let i=0;i<4;i++){
    const x=i%2?4+i:103-i;
    for(let j=0;j<7;j++){
      const y=68-(i*17+frame*3+j)%54;
      r(x+iround(2*Math.sin(y*.45)),y,2,1,heat>1.3?'#583541':'#fff2ae');
    }
  }
}
const finish=['raw','okay','good','perfect','burnt'];
function reward(i){
  dough({radius:[37,40,42,43,42][i],height:[47,55,60,64,56][i],cat:i===0?.8:1,
    heat:[.04,.49,.83,1,2][i],pose:['sad','smile','happy','excited','sad'][i],shiny:i===3});
  if(i===4){
    for(const [x,y] of [[25,9],[52,15],[61,7],[86,12]]){
      oval(x,y,5,4,'#5b4353');oval(x+2,y-2,4,3,'#91717a');
    }
  }
}
function smallLoaf(name) {
  const icon=canvas(128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++) {
    const offset=(Math.floor(y*.75)*112+8+Math.floor(x*.75))*4;
    icon.data.set(c.data.subarray(offset,offset+4),(y*128+x)*4);
  }
  save(out,'bread-'+name+'.png',icon);
}
const poses=canvas(16*112,7*96);
for(let i=0;i<=101;i++){
  c=canvas(112,96);
  if(i<32)knead(i);
  else if(i<64)prove(i-32);
  else if(i<96)bake(i-64);
  else if(i<101){reward(i-96);smallLoaf(finish[i-96]);}
  else dough({radius:40,height:32,rough:1});
  copy(poses,i%16*112,Math.floor(i/16)*96);
}
save(out,'dough-frames.png',poses);

// 진행 순서를 알려 주는 작은 그림. 한 칸 24×24.
c=canvas(72,24);
oval(12,14,10,7,pine);oval(12,14,9,6,'#58a9bb');
oval(12,11,9,5,wood);oval(12,11,8,4,'#ffdaa1');oval(10,9,4,2,sugar);
for(let i=0;i<8;i++) {
  r(12+i,9-i,4,1,wood);r(13+i,9-i,2,1,honey);
}
b(1,12,22,4,mint,pine);r(2,13,20,1,'#b1ffdb');r(5,16,9,2,'#94dee3');
oval(36,14,10,7,wood);oval(36,14,9,6,'#efa962');oval(35,13,8,5,'#ffdc94');
r(31,11,4,1,sugar);r(32,10,4,1,sugar);r(32,14,2,1,ink);r(39,14,2,1,ink);
b(29,19,15,3,'#be7249',wood);gloss(27,7);gloss(44,4);
for(let i=0;i<3;i++)r(35-i,i+2,2*i+2,1,toast);
r(35,5,2,2,toast);
b(49,3,22,18,mint,pine);r(50,4,20,2,'#a5e9c9');r(51,5,3,2,wood);r(66,5,3,2,jam);
b(51,8,18,11,'#7d3031',ink);r(52,9,16,2,'#ff6d40');
oval(60,14,6,3,honey);r(56,13,5,1,sugar);r(52,17,16,1,'#ff7d5f');
for(const x of [50,67])r(x,21,3,1,ink);
save(out,'steps.png',c);
