// node tour/tools/make_rush_art.mjs — 치즈의 쉬는 시간, 원본 크기로 그리는 픽셀 아트
// tour/img/drone.jpg와 야외 지도의 벽돌 본관, 녹색 지붕과 원형 창을 참고했습니다.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, rect, box, put, save } from './pixel.mjs';

const out = fileURLToPath(new URL('../img/games/rush/', import.meta.url));
mkdirSync(out, {recursive:true});
const {round, sin, cos, PI} = Math;
let seed = 873;
function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed / 4294967296 * n);
}

// 타원, 선, 글자 등을 정수 격자에만 놓는다.
function brush(c, left=0, top=0) {
  const r = (x,y,w,h,color) => rect(c, left+round(x),top+round(y), w,h,color);
  const b = (x,y,w,h,color,line) => box(c, left+round(x),top+round(y), w,h,color,line);
  const p = (x,y,color) => put(c, left+round(x),top+round(y),color);
  function oval(x,y,w,h,color) {
    for (let dy=-h; dy<=h; dy++) {
      const dx = Math.floor((w+.36)*Math.sqrt(1-dy*dy/(h+.32)**2));
      r(x-dx,y+dy,dx*2+1,1,color);
    }
  }
  function line(x,y,x2,y2,color,radius=0) {
    const n = Math.max(1,Math.abs(x2-x), Math.abs(y2-y));
    for (let i=0;i<=n;i++) oval(x+(x2-x)*i/n, y+(y2-y)*i/n, radius,radius,color);
  }
  function stamp(x,y,palette,rows) {
    rows.forEach((row,dy)=>[...row].forEach((ch,dx)=>{ if(ch!=='.') p(x+dx,y+dy,palette[ch]); }));
  }
  return {p,r,b,oval,line,stamp};
}

// 68×50 한 칸. 서기, 눈 깜박임, 달리기 8자세, 첫 점프, 공중 점프, 착지 직전, 놀람, 완주.
const atlas = canvas(68*15, 90);
const fur = {
  d:'#512d36', k:'#382133', o:'#ffa33c', a:'#ffe09b', r:'#d86725',
  t:'#a54524', b:'#ec8735', w:'#fffcec', c:'#f7d4af', s:'#db9b72',
  i:'#ff98a0', u:'#b64460', h:'#ffd6c9', f:'#945132', e:'#f6a434', l:'#ffffff'
};
function kitten(n) {
  const {oval,line,stamp,r,p} = brush(atlas,n*68,0);
  const {d,o,r:stripe,b,a,w,c,s,t} = fur;
  // 등 높이, 머리 x/y, 꼬리 끝 x/y, 먼 쪽 뒷발·앞발, 가까운 쪽 뒷발·앞발.
  const rest = [34,48,21,12,10, 26,44,49,44, 21,44,42,44];
  const [back,head,chin,tx,ty,hx,hy,fx,fy,bx,by,ax,ay] = [
    rest, rest,
    [31,49,20,5,23, 11,37,53,37, 6,34,60,35],
    [32,49,22,5,20, 15,39,51,42, 9,37,55,44],
    [35,49,24,7,17, 23,41,43,44, 16,43,46,44],
    [35,48,24,9,15, 32,44,36,43, 26,43,39,44],
    [33,47,21,10,14, 35,44,43,39, 33,44,39,40],
    [32,47,20,10,15, 25,43,50,37, 23,44,45,39],
    [30,48,18,8,17, 19,40,57,34, 13,42,51,37],
    [29,49,18,6,20, 12,36,60,33, 8,39,57,34],
    [30,49,14,5,34, 15,40,54,32, 10,42,60,30],
    [29,48,15,7,35, 26,38,53,34, 21,39,47,37],
    [30,49,22,7,12, 18,37,52,42, 13,37,60,41],
    [34,47,18,7,13, 22,44,56,27, 15,44,51,31]
  ][n===14 ? 10 : n];
  const tail = Array.from({length:30},(_,i)=>{
    const u=i/29, v=1-u;
    return [22*v*v + 2*(tx-5)*v*u + tx*u*u, back*v*v + 2*(back-6)*v*u + ty*u*u];
  });
  for(const [x,y] of tail) oval(x,y,4,4,d);
  tail.forEach(([x,y],i) => oval(x,y,3,3, i>=29 ? w : i%8<3 ? stripe : o));
  function paw(x,y,endX,endY,far=false) {
    const midX=round(x*.48+endX*.52)+(x<32 ? 1 : -1);
    const midY=round(y*.58+endY*.42)+1;
    for(const [width,ink] of [[4,d],[3,far ? stripe : o]]) {
      line(x,y,midX,midY,ink,width);
      line(midX,midY,endX,endY,ink,width-1);
      oval(endX,endY,width,width-1,ink);
    }
    oval(endX,endY,3,2,far?c:w);
    r(endX-1,endY+2,4,1,far?s:c);
    p(endX+1,endY+1,far?s:c);
  }
  paw(26,back,hx,hy,true);
  paw(43,back,fx,fy,true);
  oval(33,back,16,10,d); oval(33,back,15,9,b); oval(33,back-2,14,7,o);
  oval(36,back+4,10,4,c); oval(38,back+3,8,4,w);
  for (const [x,h] of [[23,3],[28,5],[33,4]]) {
    const y=back-8+(x===23 ? 2 : 0);
    r(x,y,3,h,stripe); p(x+1,y+h,stripe);
  }
  paw(25,back+1,bx,by);
  paw(41,back+1,ax,ay);
  oval(25,back+1,5,4,o); oval(42,back,4,4,o);
  r(21,back-1,3,1,a);
  // 머리와 바깥쪽 귀를 먼저 그리고 안쪽 귀, 줄무늬와 턱의 흰 털을 얹는다.
  const ears = [
    '...ddd..................ddd..',
    '..daaod...............ddroad.',
    '..daoaod.............doroooad',
    '..daooodd...........dorruioad',
    '.daoihuoooddddddddddooouiioad',
    '.daoihiuoooaaooooaaaoouihood.',
    '.daoihioooaaooooooooaaoohood.',
    '.daoiroooooooooooooooooooood.',
    '.doooooooooooooooooooooooood.'
  ];
  const x=head-14, y=chin-13;
  for(const [size,ink] of [[14,d],[13,o]]) {
    oval(head,chin+2,size,size-2,ink);
    oval(head,chin+6,size+1,size-5,ink);
  }
  stamp(x,y,fur,ears);
  oval(head,chin+6,14,7,o);
  oval(head+2,chin+9,11,4,c); oval(head+3,chin+8,10,5,w);
  oval(head-3,chin+7,6,4,w); oval(head+9,chin+7,5,4,w);
  r(x+10,y+5,9,1,a); r(x+6,y+7,4,1,a);
  stamp(x+10,y+5,fur,['rr..rrr..rr','.rr.rrr.rr.','.rr..rr.rr.','..r..rr.r..','.....r.....']);
  for(const i of [0,4]) {
    r(x+1,y+14+i,5,2,stripe); p(x+6,y+15+i,stripe); p(x,y+14+i,t);
  }
  for(const xx of [x+9,x+21]) {
    if(n===1 || n===13 || n===14) stamp(xx,y+14,fur,['.ddd.','dd.dd']);
    else stamp(xx,y+11,fur,['.dd..','dkkkd','dllkk','dllkk','dkkkk','dfeek','.ddd.']);
    r(xx-1,y+18,4,1,fur.i);
  }
  stamp(x+13,y+17,fur,n===13?['..uuu..','...d...','..ddd..','.duuud.','.diiid.','..ddd..']:
    ['..uuu..','...d...','d..d..d','.dd.dd.']);
  r(x-1,y+19,5,1,fur.f);r(x+1,y+21,3,1,fur.f);
  r(x+27,y+19,4,1,fur.f);r(x+27,y+21,3,1,fur.f);
}
for(let n=0;n<15;n++) kitten(n);

// 아래 칸. 붕어빵과 장애물 두 종류, 발자국 표식.
const dark='#392840', light='#fff9df', pink='#ff7d94';
{
  const {stamp} = brush(atlas,0,50);
  stamp(4,9,{
    d:'#782f1f', o:'#ef821c', b:'#ffae25', a:'#ffdc4c', l:'#fffbc0', e:dark
  }, [
    '..............ddddd............',
    '.............dlllllddd.........',
    '...........ddllaaaaaaadd.......',
    '..ddd....ddllaaaooodaaaldd.....',
    '..dlld..dllaaoaaaaaaaoaallld...',
    '...dllddllaabaababaaobaabblld..',
    '...dlalbbaabbabaabbabboabbbald.',
    '....dlaabbbaabaaabaaaboabeebld.',
    '....dlabbboabbobbobboboabeebld.',
    '.....dabbbboobbooboobboabbbald.',
    '....dlabbabaaabaaabaabobbbbad..',
    '....dlaboabbaabaabaaabaobaoold.',
    '...dlabbaabbobbobbobbboabbobld.',
    '...dladboobboobooboobbobbbald..',
    '..dlld.dobbbabbabbbabbaaoold...',
    '..ddd...doooooooooooooooldd....',
    '.........ddddoaaaaoollddd......',
    '.............dooollddd.........',
    '..............ddddd............',
  ]);
}
{
  const {r,b,oval} = brush(atlas,40,50);
  const book=(x,y,w,ink,stripe)=>{
    b(x,y,w,10,ink,dark);
    r(x+6,y+2,w-7,6,dark); r(x+7,y+3,w-8,4,light); r(x+7,y+5,w-11,1,'#e8b8a2');
    r(x+2,y+1,2,8,stripe); r(x+5,y+2,1,6,dark);
  };
  book(3,29,34,'#8958ef','#cab4ff');
  book(1,20,33,'#1891a7','#7ef1d4');
  book(5,11,31,'#ec4574','#ffb3ad');
  b(24,15,5,9,'#ffa434',dark);r(25,16,3,1,'#ffde60');
  oval(26,23,0,1,dark);
}
{
  const {r,b,oval,line}=brush(atlas,80,50);
  b(14,3,12,9,'#874e46',dark); b(17,5,6,4,'#e4ccab',dark);
  b(3,21,34,16,'#48357e',dark);
  r(4,22,32,3,'#ae99ff');
  oval(20,20,14,13,dark); oval(20,20,12,12,'#7863dc');
  oval(20,18,11,9,'#aa91fc');
  b(6,18,29,21,'#6d54b0',dark); r(7,17,27,11,'#7863dc');r(8,16,25,5,'#a58bf1');
  r(7,19,27,2,dark);r(8,18,25,1,light);b(27,19,4,6,'#ffbf3e',dark);
  b(10,25,21,11,'#9e8af4',dark);r(11,26,19,1,'#ede1ff'); r(11,33,19,2,'#7460c7');
  b(18,28,6,5,'#ffcc68',dark); r(19,29,4,1,light);
  line(10,17,14,12,'#e7c9ff',1);
}
{
  const {oval} = brush(atlas,120,50);
  for(const [x,y] of [[8,17],[16,12],[25,12],[33,17],[20,23]]) {
    const middle = x===20;
    oval(x,y,middle?9:3,middle?6:4,'#5a3731');
    oval(x,y,middle?8:2,middle?5:3,'#fff1ca');
  }
}
// 마무리 사진 크기의 결승 테이프와 깃발. 스프라이트 아래쪽 빈 곳에 두 단으로 담는다.
{
  const finish=canvas(352,80);
  const {r,oval,line}=brush(finish);
  for(const side of [-1,1]) {
    const post=176+side*65;
    r(post-9,64,19,3,'#629c52');
    r(post-2,10,5,55,'#532f47');r(post-1,10,3,54,'#ed9765');r(post-1,10,1,54,light);
    oval(post,9,4,4,dark);oval(post,9,3,3,'#ffb334');r(post-1,7,2,2,light);
    for(let dx=0;dx<32;dx++){
      const x=post+side*(dx+2),y=13+round(sin(dx/5)*2);
      r(x,y,1,22,dark);
      if(dx && dx<31)for(let j=0;j<4;j++)
        r(x,y+1+5*j,1,5,((dx-1)/5|0)%2===j%2?'#403153':light);
    }
    for(let i=0;i<71;i++){
      const x=post-i*side;
      const y=39+round(9*sin(i/12)+.14*i);
      const h=i<66 ? 10 : 10-(i-65);
      r(x,y,1,h,'#952f49');r(x,y+1,1,h-2,'#ef455d');r(x,y+1,1,1,'#ffb794');
      if(i<65)r(x,y+6,1,2,'#ffe398');
    }
    line(176+side*24,8,176+side*26,3,'#fff9ce',1);
    line(176+side*31,12,176+side*36,8,'#fff9ce',1);
  }
  for(let i=0;i<38;i++){
    const x=(i*83)%352,y=(i*61)%43;
    if(Math.abs(x-176)<40) continue;
    r(x,y,i%2?2:4,i%2?4:2,['#fff5c5','#ea4e71','#765bcb','#ffad3d','#00af93'][i%5]);
  }
  for(let y=0;y<80;y++) {
    const row=finish.data.subarray(y*352*4,(y+1)*352*4);
    atlas.data.set(row,((50+y%40)*atlas.w+160+(y<40?0:352))*4);
  }
}
save(out,'sprites.png',atlas);

// 하늘과 먼 산은 천천히, 무대와 본관은 조금 빠르게, 길은 치즈의 발걸음에 맞춰 이동.
const sky = canvas(704,160), campus = canvas(1440,160), field = canvas(352,76);
function clouds() {
  const {oval,r,line}=brush(sky);
  const blues=['#72c9ef','#87d5f6','#9addf9','#b5e8ff','#d3f0fc','#def6ff'];
  blues.forEach((blue,i)=>r(0,i*20,704,60,blue));
  for(let i=0;i<18;i++) r(rand(704),rand(72),rand(20)+6,1,'#d3f1ff');
  oval(295,41,25,25,'#fff6b8');oval(295,41,22,22,'#fffde2');
  for(const [x,y] of [[9,43],[112,65],[247,59],[359,35],[503,57],[616,51],[690,23]]) {
    for (let offset=1;offset>=0;offset--) {
      const color=offset ? '#cfebfa' : '#fffefa';
      for(const [dx,dy,w,h] of [[-18,4,26,9],[10,-5,19,15],[29,1,18,11],[0,9,58,6]])
        oval(x+dx,y+dy+offset*5,w,h,color);
      r(x-57,y+13+offset*4,116,3,color);
    }
    r(x-61,y+22,29,2,'#fffefa');
    r(x+43,y+11,32,2,'#fffefa');
  }
  for(let i=0;i<2;i++){
    for(let x=0;x<704;x++){
      const y=round(101+i*13+sin(x*.03+i*5)*8+cos(x*.08)*3+sin(x*.18)*1.5);
      r(x,y,1,160-y,i?'#8ab9bc':'#a0ccdb');
    }
  }
  for(const [x,y] of [[104,25],[118,20],[495,27],[585,49]]) {
    line(x-4,y,x,y+2,'#5697bd');line(x,y+2,x+4,y,'#5697bd');
  }
}
function garden() {
  const {p,r,oval,line}=brush(field);
  r(0,0,352,76,'#92cf7c');r(0,0,352,4,'#7dbc73');
  r(0,6,352,12,'#afdd79');r(0,18,352,8,'#bce580');
  r(0,26,352,24,'#9dd45b');r(0,31,352,1,'#d4ec7e');
  r(0,46,352,2,'#f9f7c1');r(0,49,352,3,'#86bd55');
  for(let i=0;i<82;i++) r(rand(352),2+rand(40),rand(9)+2,1,i%2 ? '#d8ec81' : '#84c166');
  for(const x of [24,103,186,263]) {
    r(x,36,46,2,'#d1eb75');
    const y=12+rand(8);
    for(let i=0;i<6;i++) {
      const xx=x+rand(18), yy=y+rand(5);
      line(xx,yy,xx-1,yy-2,'#73bd63');line(xx,yy,xx+2,yy-3,'#6bbb66');
      if(i%3===1) oval(xx+1,yy-4,2,1,'#fff7d2');
    }
  }
  // 화면 아래 꽃밭. 운동장과 분리해서 착지 높이가 분명하게 보이도록 한다.
  r(0,61,352,15,'#417b55');
  for(let i=0;i<95;i++) {
    const x=rand(352),y=59+rand(8),w=4+rand(9);
    oval(x,y,w,6,'#397d56');oval(x,y-1,w-1,5,'#85bb43');
    oval(x,y-3,w-2,3,'#bada53');
  }
  for(let i=0;i<100;i++){
    const x=rand(352),y=65+rand(12);
    oval(x,y,4+rand(7),4+rand(4),'#539648');
    line(x,y,x+3,y-3,'#a2cd42',1);
    line(x,y,x-3,y-2,'#75bb47',1);
  }
  for(let i=0;i<15;i++) {
    const x=rand(352),y=61+rand(14),color=['#ffeb78','#ffa7a1','#fffbe4'][i%3];
    oval(x,y,3,3,'#549a48');
    for(const dx of [-1,1]) for(const dy of [-1,1]) oval(x+dx,y+dy,1,1,color);
    p(x,y,'#ce6a44');
  }
}
const shade = '#628095', cream = '#fff6d9', glass = '#87cadc';
function school() {
  const {r,b,oval,line,p,stamp}=brush(campus);
  b(-8,66,378,88,'#e28e76','#ac7166');
  for(let i=0;i<340;i++) r(rand(370),68+rand(82),rand(4)+2,1,i%2 ? '#edaa8c':'#d88773');
  for(let x=-5;x<367;x+=31) {
    r(x,69,3,83,'#bf7469'); r(x+1,69,2,83,'#eed1ac');
    for(let y=77;y<=140;y+=20) {
      b(x+6,y,23,13,cream,'#956569');r(x+7,y+1,21,10,'#6c91a8');
      r(x+7,y+3,21,8,glass);r(x+7,y+9,21,2,'#b2e0e7');
      for(let dx=0;dx<4;dx++) {
        r(x+7+dx*5,y+5,1,3,'#c9f1f5');
        r(x+7+dx*5,y+8,2,1,'#c9f1f5');
      }
      r(x+7,y+4,21,1,'#f9e5cb');r(x+17,y+1,1,10,cream);
      r(x+12,y+1,1,10,cream);r(x+22,y+1,1,10,cream);
      r(x+6,y+13,23,1,'#ba7162');
    }
  }
  for(let y=0;y<18;y++) r(-3-y,53+y,357+y*2,1,y<2?'#84c691':y<6?'#68b28b':'#4a9576');
  for(let x=2;x<359;x+=9) line(x,54,x-2,70,'#549c82');
  r(0,70,375,2,'#376978');r(0,72,375,2,cream);r(0,74,375,1,'#bf7366');
  for(let x=21;x<354;x+=62) {
    oval(x,66,10,8,'#47816e');oval(x,66,7,7,shade);oval(x,66,5,6,glass);
    r(x,64,1,6,cream);r(x-10,70,21,1,cream);
    r(x-10,71,21,3,cream);
  }
  const m=177;
  b(m-30,64,61,91,'#ffefd2',shade);
  for(let y=0;y<=27;y++) {
    r(m-y-2,37+y,2*y+5,1,shade);
    r(m-y,37+y,2*y+1,1,y<=2?'#e6f4ea':'#fff6de');
  }
  for(const side of [-1,1]){
    line(m,40,m+side*28,68,'#f1ce9e');
    line(m,42,m+side*28,70,'#f1ce9e');
    r(m+side*26,69,2,82,'#d4b393');
    for(let y=91;y<=120;y+=19) {
      b(m+side*16-6,y,12,13,shade,'#c2b2a5');
      r(m+side*16-4,y+3,8,8,glass);
      r(m+side*16-1,y+1,1,11,cream);
    }
  }
  oval(m,64,12,12,shade);oval(m,64,10,10,'#b4ecf4');
  oval(m,64,7,7,glass);
  for(const d of [-1,0,1]) {r(m+d*5,55,1,19,shade);r(m-9,64+d*5,19,1,shade);}
  b(m-23,77,47,13,'#fff8e3','#efcca5');
  const words=[
    ['#######..','......#..','......#..','########.','...#.....','...#.....','.#.......','.#.......','.######..'],
    ['..#..#...','..#..#...','.#.#.###.','#...##...','.....#...','.....#...','.#.......','.#.......','.######..'],
    ['..##...#.','.#..#..#.','#....###.','#....#.#.','#....#.#.','#....###.','#....#.#.','.#..#..#.','..##...#.'],
    ['..#..#...','..#..#...','.#.#.###.','#...##...','.....#...','..###....','.#...#...','.#...#...','..###....']
  ];
  words.forEach((rows,i)=>stamp(m-19+i*10,79,{'#':'#436888'},rows));
  b(m-20,126,41,27,shade,'#6c7582');
  for(let x=m-16;x<=m+16;x+=8) b(x-3,132,8,19,glass,'#b6dce3');
  for(let dx=-31;dx<=31;dx++) {
    const y=round(119+(dx/31)**2*8);
    r(m+dx,y,1,6,'#f6dec3');r(m+dx,y,1,1,shade);r(m+dx,y+5,1,2,'#ae9582');
  }
  r(m-33,151,67,4,shade); r(m-39,155,79,3,'#efe0c2');r(m-42,158,85,2,cream);
}
function tree(x,y,hue=0) {
  const {oval,line,r}=brush(campus);
  const greens=[
    ['#43836f','#58ab77','#7ec86d','#b3de6b','#ddea8c'],
    ['#39667a','#50957e','#62b292','#93ce83','#bfe797'],
    ['#b66b82','#d27e8f','#ffa5a5','#ffc9b6','#ffe3bd']
  ][hue];
  r(x-3,y-36,7,35,'#905e4e');r(x-2,y-36,3,35,'#c78759');
  line(x,y-16,x+14,y-31,'#966457',2);
  line(x,y-19,x-12,y-32,'#966457',2);
  for(let n=0;n<9;n++){
    const dx=round(sin(n*2*PI/9)*13),dy=round(cos(n*2*PI/9)*12);
    oval(x+dx,y-41+dy,11,12,greens[0]);
  }
  for (let i=0;i<32;i++) {
    const dx=rand(32)-16, dy=rand(29)-14;
    oval(x+dx,y-42+dy,7,8,greens[dy>6?1:2]);
    oval(x+dx-1,y-45+dy,5,4,greens[dy>6?2:3]);
  }
  for(let i=0;i<82;i++) {
    const xx=x+rand(36)-18, yy=y-36-rand(24);
    r(xx,yy,2+rand(3),2,greens[3+rand(2)]);
  }
}
function bushes() {
  const {oval,r,p}=brush(campus);
  for(let x=0; x<1440;x+=7) {
    if(Math.abs(x-177)<44)continue;
    const y=154-rand(7);
    oval(x,y+3,10,8,'#538d66'); oval(x,y+1,9,6,'#71aa5f');
    oval(x,y-2,8,4,'#9acc6d');
    r(x-5,y-3,4,1,'#d0e776'); r(x-1,y-6,3,2,'#d0e776');
    if (rand(4)===0) for(let n=0;n<3;n++) {
      const xx=x+rand(8)-4,yy=y-rand(7),color=n%2?'#fff9e4':'#ffb388';
      r(xx-1,yy,3,1,color);r(xx,yy-1,1,3,color);p(xx,yy,'#df7368');
    }
  }
}

// 카페 부스의 줄무늬 차양, 진열된 빵과 딸기 음료.
function booth(x, red) {
  const {r,b,p,oval,line,stamp} = brush(campus,x,0);
  const edge = red ? '#a35b65' : '#426583', paint = red ? '#eb7875' : '#5ab49d';
  const warm = '#a46e5e', wood = '#e8b781';
  b(-55,89,111,68,wood,warm);r(-51,95,103,34,edge);
  r(-49,99,99,28,'#f8dfa9');
  for(const side of [-1,1]) {
    b(side*52-3,85,7,72,'#d78d6c',warm);
    r(side*52-2,86,2,69,'#ffc288');
  }
  b(-55,129,111,29,paint,edge);
  for(let i=-51;i<=51;i+=10)r(i,130,5,25,edge);
  b(-58,125,117,8,wood,warm);r(-57,126,115,2,cream);
  for(let i=-4;i<=4;i++){
    const xx=i*13,fill=i%2 ? '#fff4c9' : paint;
    for(let j=0;j<26;j++) r(xx-6-round(i*(25-j)*.1),69+j,13,1,fill);
    oval(xx,95,6,6,edge);oval(xx,94,6,5,fill);r(xx-6,92,13,1,edge);
  }
  b(-51,69,103,3,edge,edge);
  oval(0,64,22,20,edge);oval(0,64,20,18,cream);oval(0,64,18,16,red?'#ffcf8a':'#abdcb7');
  if (red) {
    stamp(-13,55,{d:warm,l:light,b:'#ff9383',c:'#ffe79b'},[
      '.........................',
      '...ddd......dddddd.......',
      '..dcldd..ddddbccccddd....',
      '..dclclddbbclllllcccld...',
      '...dccclbcllclcclclclcd..',
      '...ddccccccclcllccllcccd.',
      '....dcclbclclclcclcccccd.',
      '....dbcllclclclclcbcdccd.',
      '.....dbbcclclclcclbccccd.',
      '....dbclcccccbcbccbccbdd.',
      '....dccbccbcccbcccbccccd.',
      '...dccclclccbbbbbbccbbd..',
      '...dcbccdbbbccbbbbbbbd...',
      '..dccldd.dddddcbbdddd....',
      '..ddddd......dddd........'
    ]);
  } else {
    oval(6,65,8,6,warm);oval(6,65,6,4,'#abdcb7');
    oval(-1,70,10,6,warm);oval(-1,69,9,5,light);
    r(-11,61,21,10,warm);r(-10,62,19,9,light);
    oval(-1,62,10,3,warm);oval(-1,62,8,2,'#ac5946');
    line(-5,58,-6,54,cream,1);line(-6,54,-4,51,cream,1);
    line(2,58,4,55,cream,1);line(4,55,3,52,cream,1);
  }
  for(let i=-2;i<=2;i++) {
    const v=i*17;
    if (red) {
      oval(v,120,7,5,warm);oval(v,119,7,4,'#e29a59');
      r(v-4,117,2,3,cream);r(v+1,117,2,3,cream);
    } else {
      line(v,115,v+4,106,warm);
      b(v-5,112,11,13,'#ef9d7f',warm);
      r(v-4,113,9,4,'#fff7d7');r(v-6,112,13,2,cream);r(v-3,118,2,5,'#ffd5a0');
    }
  }
}
function bunting(x0,x1,y) {
  const {p,r} = brush(campus);
  const curve=x=>y+round(20*sin((x-x0)/(x1-x0)*PI));
  for(let x=x0;x<=x1;x++) p(x,curve(x),'#627a96');
  for(let x=x0+10;x<x1-4;x+=19) {
    const color=['#e87c82','#ffcb5d','#e9f9ff','#8c90db','#65b39f'][rand(5)];
    for(let h=0;h<=11;h++) {
      const w=6-round(h/2);
      r(x-w,curve(x)+h,2*w+1,1,color);
    }
  }
}
function stage() {
  const {r,b,oval,line,p} = brush(campus,1200,0);
  const red='#db718a',bg='#607ba9',deep='#51698c';
  b(-116,65,233,88,bg,deep);
  for(let i=-115;i<=115;i+=4) {
    r(i,66,2,86,'#6b83b4');
    r(i,128,2,23,'#5d7398');
  }
  b(-125,145,251,11,'#da906b','#9a646d');r(-124,146,249,2,cream);
  for(let i=-128;i<=128;i+=16) {
    oval(i,69,15,12,'#a35b6f');oval(i,66,15,12,red);
  }
  for(let dx=-113;dx<=113;dx++) {
    const y=54+round(Math.abs(dx)*.06);
    r(dx,y,1,6,'#f59d8c');r(dx,y,1,2,cream);
  }
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      const xx=side*(93+i*8);
      r(xx,68,9,77,'#ad607c');r(xx,68,6,77,red); r(xx,68,2,77,'#f89089');
    }
    const x=side*89;
    b(x-14,102,29,43,deep,'#344a72');
    for(const y of [114,133]) {
      oval(x,y,9,9,'#416188'); oval(x,y,7,7,'#7e91b1');oval(x,y,4,4,'#385479');
    }
    const xx=side*32;
    line(xx,117,xx,143,cream,1);line(xx-7,143,xx+7,143,cream,1);
    oval(xx,117,15,9,cream);oval(xx,115,14,8,red);
    oval(xx,113,15,5,'#f6b97f'); oval(xx,112,14,4,cream);
    line(xx,109,xx+side*9,98,'#ffe097',1);
  }
  oval(0,124,22,22,deep);oval(0,124,20,20,'#de8386');oval(0,124,17,17,cream);
  // 베이스 드럼의 발바닥 로고
  oval(0,128,8,5,red); for(const [x,y] of [[-9,123],[-3,118],[4,118],[10,123]]) oval(x,y,2,3,red);
  oval(0,60,35,26,deep);oval(0,60,33,24,'#ffde85');oval(0,60,31,22,'#f59174');
  const notes = (x,y,ink)=>{
    for(let n=0;n<2;n++) {
      const nx=x+n*16,ny=y-n*4;
      oval(nx,ny,6,4,ink);r(nx+3,ny-20,4,20,ink);
    }
    line(x+5,y-20,x+21,y-24,ink,2);
  };
  notes(-10,72,cream);notes(-69,110,'#9fdcd8');notes(49,110,'#ffe38d');
  for(let i=-96;i<=96;i+=16) {
    if(Math.abs(i)<40) continue;
    oval(i,66,3,3,'#ffce69');oval(i,65,2,2,light);
  }
}
clouds();garden();school();
for(const x of [5,48,312,364,411,456,560,631,711,788,871,907,972,1013,1061,1370,1426])
  tree(x,155,rand(3));
for(let i=0;i<3;i++)booth(547+i*137, i%2!==0);
bunting(401,656,14);bunting(670,944,13);bunting(971,1176,12);bunting(1221,1440,12);
stage();bushes();
save(out,'sky.png',sky);save(out,'field.png',field);save(out,'campus.png',campus);
