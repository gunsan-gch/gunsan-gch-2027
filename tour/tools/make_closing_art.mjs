// node tour/tools/make_closing_art.mjs  ·  Node 22.2 이상
// 아름 선배는 굿즈 인형의 단발과 분홍 리본을 살리고 왼팔에 축제 수첩을 든다.
// 한 칸 32×40. 아래·오른쪽·위·왼쪽 차례로 각 세 프레임, 가운데가 기본 자세.
import { fileURLToPath } from 'node:url';
import { canvas, put, scale, save } from './pixel.mjs';
const folder = path => fileURLToPath(new URL('../img/' + path, import.meta.url));

const ink = {
  k:'#211e2e', d:'#392b37', b:'#533939', c:'#744f48', h:'#98695a', l:'#d69779',
  e:'#261c27', f:'#ffdab8', a:'#efad8c', p:'#f58b84', w:'#fff7e8',
  n:'#1c2544', u:'#293a67', v:'#44588b', g:'#123f49', t:'#086158', m:'#138472',
  r:'#b23864', i:'#ef7292', j:'#ffadbb', o:'#ffa747', y:'#ffe380', s:'#987074'
};
const sheet = canvas(96,160);
const head = [
  '.......kkkkkkkk.......',
  '.....kkbccccccckk.....',
  '...kkbcchhhccbcbbkk...',
  '..kbcccccchcbcccccbk..',
  '..kbchllhccbccchhhbk..',
  '.kbchhhcchccchcchccbk.',
  '.kbcccccccbcccbccccbk.',
  '.kbcbbccbbbcbbacbcbbk.',
  'kdbcbcbaffabcaffacbbdk',
  'kdbcbbaffffaaafffabbck',
  'kdbcbafefffffffefabbck',
  'kdbbafwefffffffewfaabk',
  'kdbbafbefffffffebfabdk',
  'kdbbaappfffffffppaabdk',
  '.kbdbaaaffeefffaaabdk.',
  '..kdddbbaaaaaabbdddk..',
  '...kkkkkkddddkkkkkk...'
];
const back = [
  '.......kkkkkkkk.......',
  '.....kkbccccccckk.....',
  '...kkbcchhhccccbbkk...',
  '..kbccccchccccccccbk..',
  '..kbchllhccchchhhcbk..',
  '.kbchhhhchhhchchhccbk.',
  '.kbccccccccccccccccbk.',
  '.kbcbbcccccbccccbcbbk.',
  'kdbcbcbbcccbcccbcbbbdk',
  'kdbcbbbcccbcccbcbbcbdk',
  'kdbcbbbcccbcccbcbbcbdk',
  'kdbbbdbbccbccbbdbbcbdk',
  'kdbbbdbbccbbbbbdcbbbdk',
  'kddbbdbbbdbbbbdcbbbddk',
  '.kddbdbbbdddbbdbbbddk.',
  '..kkddbbddbbbdbbddkk..',
  '....kkkkkkkkkkkkkk....'
];
const profile = [
  '......kkkkkkk......',
  '....kkbcccccbkk....',
  '...kbcchcchccbbk...',
  '..kbcccchcccccbck..',
  '.kbcchhhlhchcccbk..',
  '.kbcchhhchhcbbccbk.',
  'kdbccccccccbbcbbbk.',
  'kdbcccbcccbbaacbbk.',
  'kdbccbbccbbfffaabk.',
  'kdbbcbbcbbafffffak.',
  'kdbbcbbbaaffffefak.',
  'kdbbcbbafaffffefak.',
  'kdbbcbbbaaffffefak.',
  'kdbbdcbbafffpfffak.',
  '.kdbdbbbbaaffffak..',
  '..kdddbbbaaaaaak...',
  '...kkkkkkkkkkkk....'
];
const bow = [
  '......kkk.',
  '.kkk.kjjik',
  'krjjrijjik',
  'kriijjrirk',
  '.krrirkkk.',
  '..kkjriiik',
  '..kjikrrk.',
  '..krk.....'
];
const journal = [
  '.kkkkkkk.',
  'kwwwwwwwk',
  'kygmmmmmk',
  'kwgttytgk',
  'kygtywygk',
  'kwgtytygk',
  'kygttttgk',
  'kgggggggk',
  '.kkkkkkk.'
];

function pose(row, step) {
  const x0 = (step + 1) * 32, y0 = row * 40;
  const side = row % 2, facingLeft = row === 3;
  const draw = (x,y,rows,mirror=false) => rows.forEach((line,j) => {
    [...line].forEach((k,i) => {
      if (k === '.') return;
      if (!ink[k]) throw new Error('Missing palette entry ' + k);
      const px = x + (mirror ? line.length - 1 - i : i);
      if (px < 1 || px > 30 || y+j < 1 || y+j > 38) throw new Error('Sprite edge');
      put(sheet, x0 + (facingLeft ? 31-px : px), y0 + y+j, ink[k]);
    });
  });
  const bob = step ? -1 : 0;
  const foot = (x,lift,dir,far=false) => {
    const y = 27 - lift;
    draw(x,y, far ? ['knnk','kaak','kaak','knnk','kuuk','knnk','kddkk','ksbbk','kkkkk'] : ['knnk','kaak','kffk','knnk','kvvk','kuuk','kbbkk','kshbk','kkkkk'], !dir);
  };
  if (side) {
    foot(14+step*3,step===-1 ? 2 : 0, true, true);
    foot(14-step*3,step===1 ? 2 : 0, true);
    if (facingLeft) draw(18,21+bob,journal,true);
    draw(10,18+bob,[
      '..kkkkkkk..',
      '.knnuuwwk..',
      '.kuvvuwjk..',
      '.kuuuunrk..',
      '.knuuuunuk.',
      '.knnuuunok.',
      '.knnuuuunk.',
      '.knggggggk.',
      '.kgtmtgtmtk',
      'kttmtgtgttk',
      'kgtgtgtgtgk',
      '.kkkkkkkkk.'
    ]);
    if (!facingLeft) draw(18,21+bob,journal);
    const swing = step * 2;
    if (facingLeft) {
      draw(13+swing,20+bob,['.kkk.','kuvuk','kuvuk','kuuuk','knuuk','kwwnk','kaafk','.kfk.','..k..']);
    } else {
      draw(13+step,21+bob,['.kkk...','kuvuk..','kuvuk..','kuvukkkk.','kuuuwfafk','knnuwfaak','.kkkkkkk.']);
    }
    draw(6,4+bob,profile);
    if (!facingLeft) draw(9,5+bob,bow);
    else draw(20,6+bob,['.kkk','kijk','kirk','.kk.']);
  } else {
    foot(11,step===1?2:0,false); foot(17,step===-1?2:0,true);
    const rear = row===2;
    const reach = Math.abs(step);
    if (rear) draw(4,21+bob,journal,true);
    draw(9,18+bob,[
      '..kkkkkkkkkk..',
      '.knnwwwwwwnnk.',
      'kunvuwvvwuvnuk',
      'kvnuvunnuvunvk',
      'kunkuuuuuuknuk',
      'knnkuuuuuuknnk',
      '.knknuuuunknk.',
      '...kggggggk...',
      '..kttgttgttk..',
      '..ktmgmtgmtk..',
      '.kttgtmtgtgtk.',
      '.kggggggggggk.',
      '..kkkkkkkkkk..'
    ]);
    if (!rear) {
      draw(12,20+bob,['nvwwwwvn','nwviivwn','unriirnu','uuuyunuu','uuuuuuyu','uuuyuuuu']);
      draw(19,21+bob,journal);
    }
    draw(8-reach,22+step+bob,['.knuk','kuvuk','kuuuk','knnnk','kwwk.','kafk.','kafk.','.kk..']);
    if (rear) {
      draw(20+reach,22-step+bob,['knuk.','kuvuk','kuuuk','knnnk','.kwwk','.kfak','.kfak','..kk.']);
    } else {
      draw(25,24+bob, ['..kk.', '..kuk', '.kaak', 'kffak', 'kwwuk', '.knk.']);
    }
    draw(5,4+bob,rear ? back : head);
    draw(rear?3:19,5+bob,bow,rear);
  }
}
for (let row=0; row<4; row++) for (const step of [-1,0,1]) pose(row,step);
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
