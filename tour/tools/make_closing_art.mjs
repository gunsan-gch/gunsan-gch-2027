// node tour/tools/make_closing_art.mjs  ·  Node 22.2 이상
// 지도용 아름 선배와 축제 마감반 도장만 생성합니다. 대화·초대장 일러스트는 별도 원본입니다.
import { fileURLToPath } from 'node:url';
import { canvas, put, scale, save } from './pixel.mjs';
const folder = path => fileURLToPath(new URL('../img/' + path, import.meta.url));

// 화면상의 크기와 발 위치는 32×40 캐릭터와 같습니다. 아래·오른쪽·위·왼쪽 각 3칸.
const W = 64, H = 80;
const sheet = canvas(W*3,H*4);
const ink = {
  k:'#281b2d', d:'#432339', b:'#623047', c:'#874248', h:'#a6554d',
  l:'#c77158', o:'#ec986b', q:'#ffcc93', e:'#211728', m:'#924533', v:'#e78a41',
  f:'#ffdfc3', a:'#ffbf9f', s:'#d77b72', p:'#ff938d', x:'#ffedef', w:'#fffaf4',
  R:'#811d4e', r:'#c73869', i:'#fd668e', j:'#ff9faf', J:'#ffd7d3',
  n:'#131e3a', u:'#263660', B:'#3b5182', L:'#647bb1', A:'#a1b6d7',
  g:'#123144', t:'#09605d', T:'#109079', M:'#56c79a', G:'#eeb456', y:'#ffe48a',
  S:'#694356', D:'#36273e', F:'#a26256'
};

function pose(row,step) {
  const left = row===3, side = row%2===1, back = row===2;
  const x0=(step+1)*W, y0=row*H, bob=step ? -1 : 0;
  function px(x,y,c) {
    if(c==='.' || c===' ') return;
    if(!ink[c]) throw Error('색상 없음 '+c);
    if(x<1 || x>W-2 || y<1 || y>H-2) throw Error('프레임 경계 '+[x,y]);
    put(sheet,x0+(left?W-1-x:x),y0+y,ink[c]);
  }
  function draw(x,y,lines,flip=false) {
    lines.forEach((str,j)=>[...str].forEach((ch,i)=>px(x+(flip?str.length-1-i:i),y+j,ch)));
  }
  const pair=(x,y,lines)=>{draw(x,y,lines);draw(W-x-lines[0].length,y,lines,true)};
  const centered=(y,lines,shift=0)=>lines.forEach((str,j)=>draw(Math.floor((W-str.length)/2)+shift,y+j,[str]));
  // 턱 아래 교복 리본과 별 수첩이 겹치지 않도록 어깨를 돌립니다.
  const book=[
    '..kkkkkkkkkkkk.',
    '.kAwwwwwwwwwwkk',
    'kgTTTTTTTTTTTgk',
    'kGgttttttttttgk',
    'kwgttttttttttgk',
    'kGgttttytttttgk',
    'kwgtttGyGttttgk',
    'kGgttyywyytttgk',
    'kwgtttGyGttttgk',
    'kGgttttytttttgk',
    'kwgttttttttttgk',
    'kGgttttttttttgk',
    'kwggggggggggggk',
    '.kkkkkkkkkkkkk.'
  ];
  const bow=[
    '...........RRRR..',
    '..........RjjjiR.',
    '.RRRR....RjJjiiR.',
    'RJJjjRR.RjJjiirR.',
    'RjjijjiRjjiirirR.',
    'RjiirriiiirriirR.',
    'RiiirrrjjirriiR..',
    '.RiiirijiirrrR...',
    '.RriiirrirjjiR...',
    '..RRrrriRrijjjR..',
    '...RRijR.RiirjiR.',
    '...RijiR..RirriR.',
    '..RjiiR....RrRiR.',
    '..RjirR.....R.RR.',
    '..RrrR...........',
    '..R.R............'
  ];
  function shoe(x,dy,far,mirror=false) {
    const leg=side ? [
      'knnnnnk....','kssaask....','kafffak....','kafffak....','kAwwwAk....',
      'kBBBBuk....','kuuBBuk....','kuuBBuk....','knuBBuk....','knnuuuk....',
      'kddddddkk..','kSbSSSSFFk.','kDdSSbbbbbk','kDDDDDDDDdk','.kkkkkkkkk.'
    ] : [
      'kunnnuk..','ksssssk..','kafffak..','kafffak..','kAwwwAk..',
      'kuBBBuk..','kuuBBuk..','kuuBBuk..','knuBBuk..','knnuuuk..',
      'kddddddk.','kSbSSSFSk','kdSbSSbbk','kDDDDDDdk','.kkkkkkk.'
    ];
    draw(x,56-dy,leg.map(z=>far?z.replaceAll('f','a').replaceAll('B','u').replaceAll('S','b'):z),mirror);
  }
  if(side) {
    shoe(29+step*6,step===-1?3:0,true);
    shoe(28-step*6,step===1?3:0,false);
    if(left)draw(36,41+bob,book,true);
    draw(21,36+bob,[
      '....kkkkkkkkkkkk...',
      '...knnuuBBBuwAAak..',
      '..kuBBBLBBBBuwwRk..',
      '..kBBBBBBBuBuujjiR.',
      '.knBBBBBBuuuurrirR.',
      '.knuBBBBuuuuunRRk..',
      '.knuuBBuuuuuuknnk..',
      '.knuuuuuuuuuukGuk..',
      '..knuuuuuuuuunBnk..',
      '..knuuuuuuuuuuunk..',
      '..knuuuuuuuuuuGnk..',
      '..knuuuunnnnnuunk..',
      '..knnnnnuBBBuuunk..',
      '..kgggggggggggggk..',
      '..kgttgtttggTTgtk..',
      '.kgtttgtTtgtTTgttk.',
      '.kgtTggtTtgtTTtgTk.',
      '.kgttggTTtgtTTtgttk',
      'kggttggtTtggTTtgttk',
      'kgtTTgttTtgtTTtgTtk',
      'kgggggggggggggggggk',
      '.kkkkkkkkkkkkkkkkk.'
    ]);
    if(left)draw(25+step*3,40+bob,[
      '..kkk...','.kBBBuk.','kBLBBuk.','kBBBBuk.','kuBBBuk.','kuBBBuk.',
      'kuuBBuk.','kuuBuuk.','knuuunk.','knuuGnk.','knnnnnk.','kAwwwAk.',
      '.kaffak.','.kfffak.','.kfaak..','..kkk...'
    ]);
    else{
      draw(35+step,41+bob,book);
      draw(25+step,40+bob,[
        '..knnk..........','.kBBBuk.........','kBLBBBuk........','kBBBBBBk........',
        'kuBBBuuuk.......','kuBBuuunk.......','kuuuuBBBkkkkkk..','kuuBBBBAwkaaaak.',
        'kuBBBBAwwkffffak','knuBByAwwkfffak.','.knuuuAwwkaaaak.',
        '..kknnnnnkkkkk..','....kkkkk.......'
      ]);
    }
  } else {
    shoe(23,step===1?3:0,false,true);shoe(33,step===-1?3:0,false,false);
    if(back)draw(11-step,42+bob,book,true);
    centered(48+bob,[
      'kkkkkkkkkkkkkkkkkkkkkk','kggggggggggggggggggggk','kgtttggtTtggtTtggtttgk',
      'kgttttggtTtggtTtggttttgk','kgttTtggtTtggtTtggtTttgk','kgttTtggtTtggtTtggtTttgk',
      'kgttTtggtTTtggtTTtggtTttgk','kgtTTtggtTTtggtTTtggtTTtgk',
      'kggggggggggggggggggggggggk','kkkkkkkkkkkkkkkkkkkkkkkk'
    ]);
    centered(36+bob,[
      'kkkkkkkkkkkkkkkkkk','kuunBBBBBBBBBBBBnuuk','kuBBBBBBBBBBBBBBBBuk',
      'kuuBBBBBBBBBBBBBBuuk','kuuBBBBBBBBBBBBBBuuk','knuBBBBBBBBBBBBBBunk',
      'knuuBBBBBBBBBBBBuunk','knuuuBBBBBBBBBBuuunk','knuuuuBBBBBBBuuuuunk',
      'knuuuuuuuuuuuuuuunk','knuuuuuuuuuuuuuuunk','knuuuuuuuuuuuuuuunk',
      'knnuuuuuuunnuuuuunnk','knnnnnnnnnnnnnnnnnnk','kkkkkkkkkkkkkkkkkk'
    ]);
    const sleeve=[
      '..kkknnk','.kuBBBnk','kBLBBBnk','kBBBBunk','kBBBBunk','kuBBBunk',
      'kuBBuunk','kuuBuunk','kuuuunk.','knuuunk.','knGyunk.','knnnnnk.',
      'kAwwwAk.','.kaffak.','.kfffak.','.kaffk..','..kkk...'
    ];
    draw(16-Math.abs(step),39+bob+step,sleeve);
    if(back) {
      draw(40+Math.abs(step),39+bob-step,sleeve,true);
      centered(39+bob,['nnuLBBBBBBBBLunn','nnnuLLBBBBLLunnn','..nnnuuBBuunnn..','.....nnnnnn.....']);
    } else {
      centered(37+bob,[
        'BBLwwaaaaawwLBB','BBLwwwaawwwLBB','BBuLwwwwwwLuBB','BBuLwwwwwwLuBB',
        'uuBuLwwwwLuBuu','uuuBuLwwLuBuuu','nuuuBuLLuBuuun','nuuuuBuuBuuuun',
        'nuuuuuBBuuuuun','nuuuuuGyuuuuun','nuuuuuuuuuuuun','nuuuuuGouuuuun'
      ]);
      centered(40+bob,[
        '.RRR....RRR.','RjjjR..RjjjR','RjiiijjiiijR','RiirijjirriR','.RrrriirrrR.',
        '..RRriirRR..','...RirriR...','...RR..RR...'
      ]);
      draw(39+step,40+bob,[
        '.knnnkk....','knuBBBukk..','kuBBBBBuuk.','nuuBBBBuuuk',
        'nuuuuuuBBuk','nuuuuuuuunk'
      ]);
      draw(38+step,42+bob,book);
      draw(22,40+bob,[
        'BLAw.....','uBLAw....','uBBLA....','uuBL.....',
        'uuBLn....','uuuBLn...','uunnBLn..','nGyuBLn..',
        'nnnuuBLn.','kknnnnnnn'
      ]);
      draw(35,40+bob,['..wAL','..wLB','..LL.','.AL..','.LB..','LB...','B....']);
      draw(46+step,48+bob,[
        '...kkknk..','..kafawuuk','.kfffawBBk','kfffaAwBnk','kaffaAwunk',
        '.kaaAwunk.','..kkkkuk..','....kkk...'
      ]);
    }
  }
  // 단발의 바깥선과 빛을 받는 머리카락. 앞·뒤·옆에 같은 팔레트를 사용합니다.
  const y=4+bob;
  const widths=[6,10,13,15,16,17,18,19,19,20,20,20,21,21,21,21,21,21,21,21,22,22,23,23,23,23,22,22,21,21,20,19,18,16,13,10];
  for(let j=0;j<widths.length;j++){
    const wide=widths[j]-(side?2:0);
    for(let i=-wide;i<wide;i++){
      const t=Math.abs(i+.5), edge=wide-t;
      const outer=Math.min(widths[j-1]??0,widths[j+1]??0)-(side?2:0)-t;
      const curl=Math.sin((i+1.5*Math.sin((j+i)/8))*0.68);
      const spot=j-10.5-.012*i*i;
      if(side && i>=15 && j>=18)continue;
      let shade=j>28?'b':j>15?'c':'h';
      if(curl<-.47) shade=j>26?'d':j>12?'b':'c';
      if(curl>.32 && j<9 && i<5)shade='l';
      if(edge<3||j>31)shade='b';
      if(edge<2||j>33)shade='d';
      if(Math.abs(spot)<2.4 && edge>=2 && curl>-.45)shade='l';
      if(Math.abs(spot)<1.5 && edge>=3 && curl>.18)shade='o';
      if(Math.abs(spot)<.85 && edge>=4 && curl>.76 && i<0)shade='q';
      if(outer<0||edge<1)shade='k';
      px(32+i,j+y,shade);
    }
  }
  draw(side?21:23,y-2,[
    '......ddddd........','...dddchhhcd.......','..dchhlllhhcd..ddd.',
    '.dchhhhhhhhhdddhhcd','dchchhhhchhchhhcccd','...chhhhchhccch....'
  ]);
  if(back){
    pair(9,y+17,[
      '..dchhcbcccb..','..dchhcbcccb..','.dchhhcbcccb..','.dchhccbcchcb.',
      '.bchccbbchhcb.','dbchccbbchhcb.','dbcchccbchhcb.','dbccchcbchhcb.',
      '.dcccchbcchcb.','.dbccchcbcccb.','..dbccchcbbcc.','...dbbcchcbbc.',
      '....dbbbccbbb.','.....dbbbbbbb.','......kdddddd.','.......kkkddkk'
    ]);
    draw(9-step,y+3,bow,true);
    draw(16-step,y+8,['..y..','.GyG.','yywyy','.GyG.','..y..']);
  } else if(!side) {
    const oval=[5,9,12,13,14,15,15,16,16,16,16,16,16,16,16,15,14,13,11,9,7,4];
    oval.forEach((r,j)=>{
      for(let i=-r;i<r;i++){
        const d=r-Math.abs(i+.5);
        const col=(d<1||j===21)?'s':(d<2||j<5||j===20)?'a':'f';
        px(32+i,y+14+j,col);
      }
    });
    pair(18,y+26,['.aaappa.', '.ppppppp', '..pjpja.']);
    centered(y+28,['RRRRRR','RriirR','.ijji.','..pp..']);
    // 안쪽으로 살짝 말린 머리끝과 비대칭 앞머리
    pair(9,y+15,[
      '..bchhcbba.', '..bchhcbda.', '.dbchhcbda.', '.dbchhcbda.',
      '.dbchhcbda.', '.bchlhcbda.', 'dbchlocbda.', 'dbchlchbda.',
      'dbchhccbd..','dbcchccbda.', 'dbccchcbba.', '.dbbcchcbd.',
      '.dbbccchcb.', '..dbbbcchb.', '...dbbcbcb.', '....dbbbcc.',
      '.....dbbbbd','......kdddb','.......kkdd'
    ]);

    draw(13,y+7,[
      '.......hhhlhhhchhhhcbhhchhh..........',
      '.....chhhlolhchhllhcbhlhchhhlh.......',
      '....chhhloolchhloolcbholcchhlohh.....',
      '...chhhloqolchlooqlbchollcchloolh....',
      '...chhloolhccllllhcbchlllhbchloolhc..',
      '..chhllhhccchhhhhccbbchhhccbcchllhhc.',
      '..chhhccbcchhhhhhcbhbcchhhccbcchhhcc.',
      '..chhcbcchhhhchhcbchhcbcchhcbhccchhcb',
      '..chbbchhhhcchhcbachhcbabcchcbccchhcb',
      '..cbchhhhcchhhcbfachhcbfaacchbaacchcb',
      '..bchhhcchhhccbffacchcbffaaccbfaacccb',
      '..chhccchhccbaafffacccbfafaabfffaacbb',
      '..hccaccccbaffffffaabbfffffffffffaaab',
      '..cbabbbafffffffffaaafffffffffffffafb'
    ]);
    // 속눈썹과 눈동자를 따로 그려 양쪽 흰 반사광이 같은 방향을 봅니다.
    draw(19,y+19,[
      '...ddddd..', '.eeeeeeeek', 'keewweeeek', '..ewweeeek', '..emmeeemx',
      '..wmmeemmx','...mvoovmx', '....chhh..'
    ]);
    draw(35,y+19,[
      '..ddddd...', 'keeeeeeee.', 'keewweeeek', 'keewweee..', 'xmeeeeme..',
      'xmmeemmw..', 'xmvoovm...', '..hhhc....'
    ]);
    draw(38+step,y+3,bow);
    draw(44+step,y+8,['..y..','.GyG.','yywyy','.GyG.','..y..']);
  } else {
    // 눈 앞의 콧등은 앞머리에서 턱까지 한 줄로 이어집니다.
    draw(34,y+14,[
      '.....aaaaaaaaakk', '....aafffffffaak', '...aaffffffffaak',
      '..aaffffffffffak', '.aaffffffffffak.', '.affffffsssssak.',
      'aafffffffffffak', 'aafffffffffffak', 'aafffffffffffak',
      'aafffffffffffak', 'aaffffffffffffak', 'aaffffffffffffak',
      '.aaffffffffffak', '..aafffppppffak', '..aaffppppppfak',
      '...aaffapafffRk', '....aaffffffrik','.....aafffffak',
      '......aafffaak', '......baaaakk', '......dkkkkk'
    ]);
    draw(39,y+20,[
      '.ddddd.', 'eeeeeee','eewweek','bewweek','bememmk','cmvmvmx','.bvooc.','..bbd..'
    ]);
    draw(27,y+10,[
      'llllhhchhhlhhhhchhhlhc','oolhhcchhloolhhcchhhhc','llhhhcchhhllhhhcchhhhcb',
      'hhhccchhhchhhhhbcchhhcb','hhbccchhccchhhhcbchhhcb','hbbchhhcbbaccchcbachhcb',
      'hbbchhcbffaacchcbfachcb','bbchhcbfffffabbcbffaacb','bchhcbfffffffabbbfff.b.',
      'chhhcb.................','chhcb..................'
    ]);
    draw(28,y+14,[
      'cchhhcccb.', 'chhhhhccba', 'chhhhcccba', 'chhhcccbba', 'chhhcccbba',
      'chhlhccbaa','chhllhcbba','chhlhccba.','chhhcccba.','chhhccbba.',
      'cchhhccba.','bcchhhcbba','bcchhhccba','bbcchhccba','.bbcchccbb',
      '..bbcccchb','..dbbbcccb','...ddbbbbb','....kkdddb','.....kkkdd'
    ]);
    if(!left) {
      draw(21+step,y+3,bow);
      draw(27+step,y+8,['..y..','.GyG.','yywyy','.GyG.','..y..']);
    }
    else draw(47+step,y+5,['.RRRR','RjjjiR','RijiiR','RjirrR','RiriR.','.RriR.','..RiR.','...RR.']);
  }
}
for(let row=0;row<4;row++)for(const step of [-1,0,1])pose(row,step);
save(folder('npcs/sheets/'),'yuna.png',sheet);

// 24×24 원화에 기존 도장의 황금 테두리와 청록 장부, 확인 도장을 그린다.
const colors = {
  k:'#293249', d:'#674764', o:'#e8ac55', y:'#ffd879', w:'#fff2ce',
  t:'#419c9b', g:'#246777', m:'#a4e1c6', h:'#fffdf9', i:'#99b9c0', r:'#df5364', p:'#ffa795'
};
const badge = [
  '........................',
  '.........kkkkkk.........',
  '......kkkooooookkk......',
  '.....kooyyyyyyyyook.....',
  '....koywwwwwwwwwwyok....',
  '...koywkkkkkkkkkkwyok...',
  '..koywkgmmmmmmmmgkwyok..',
  '..kywkkgttttttttgkkwyk..',
  '..kywkykhhhhhhhhhkkwyk..',
  '.koywkkhiiiiihhhihkwyok.',
  '.koywkykhhhhhhhhihkwyok.',
  '.koywkkhtttthtthihkwyok.',
  '.koywkykhhhhhhhhihkwyok.',
  '.koywkkhtttthkkkkkhwyok.',
  '.koywkykhhhkkrppprkkwok.',
  '..kywkkhiiikprrrrhrkwk..',
  '..kywkykhhkprrrrhhrrk...',
  '..koykkhhhkrhhrhhrrrk...',
  '...koykkkkkrrhhhrrrk....',
  '....koywwwwkrrhrrrkk....',
  '.....kooyyyykrrrrkk.....',
  '......kkkoooookkk.......',
  '.........kkkkk..........',
  '........................'
];
const icon = canvas(24,24);
badge.forEach((row,y) => {
  if (row.length !== 24) throw new Error('Bad row '+y);
  [...row].forEach((c,x) => put(icon,x,y,colors[c]));
});
save(folder('games/stamps/'),'closing.png',scale(icon,2));
