// node tour/tools/make_closing_art.mjs  ·  Node 22.2 이상
// 아름 선배의 단발, 분홍 리본, 왼팔에 든 축제 수첩은 지도와 초상에 공통으로 씁니다.
// 지도는 한 칸 32×40. 아래·오른쪽·위·왼쪽 차례로 각 세 프레임, 가운데가 기본 자세.
import { fileURLToPath } from 'node:url';
import { canvas, put, scale, save } from './pixel.mjs';
const folder = path => fileURLToPath(new URL('../img/' + path, import.meta.url));

const ink = {
  k:'#231c31', d:'#402435', b:'#62313f', c:'#8b4550', h:'#b46153', l:'#e89770', q:'#ffcca0',
  e:'#25182c', f:'#ffdebc', a:'#f4b18e', x:'#d97572', p:'#ff8b89', w:'#fff8eb', z:'#b5c4de',
  n:'#1c284a', u:'#324676', v:'#586fa2', g:'#13374b', t:'#0a685e', m:'#2ea888',
  R:'#821c4a', r:'#c63360', i:'#f96c8c', j:'#ffa7ad', o:'#ef8b43', y:'#ffe07c', s:'#806278'
};
const sheet = canvas(96,160);
// 22 × 19. 눈의 하이라이트와 홍채, 볼과 웃는 입은 서로 다른 명도로 분리합니다.
const head = [
  '.......kkkkkkkk.......',
  '.....kkbccchccckk.....',
  '....kbchhhhchhhcbk....',
  '...kbchhhchhhhhccbk...',
  '..kbhhhchhhhchhhccbk..',
  '..kchllhhchhllhhccbk..',
  '.kchllqlhchhqlhlhccbk.',
  '.kbchhchhchhhchhcccbk.',
  '.kbccbccbhccbbccbccdk.',
  'kdccbcbafcbbaaacbbcbdk',
  'kbccdaakkfacfkkaaadcbk',
  'kbcbaekwkffffkwkeabcbk',
  'kbdcafbekffffbekfacbdk',
  'kbdcafbhbffffbhbfacbdk',
  'kdbcapppffffffpppacbdk',
  'kdbcbafffRffRfffabcbdk',
  '.kdbbdafffRRfffadbbdk.',
  '..kdddbbaaaaaabbdddk..',
  '...kkkdkkkkkkkkdkkk...'
];
const back = [
  '.......kkkkkkkk.......',
  '.....kkbccchccckk.....',
  '....kbchhhhchhhcbk....',
  '...kchhhhchhhhhhcbk...',
  '..kbhhhhhchhhchhhcbk..',
  '..kchlllhhhhhllhccbk..',
  '.kchllqlhhhlqllhlccbk.',
  '.kbchhhchhhhhchhcccbk.',
  '.kbccccccchccccccccdk.',
  'kdccccccccccccccccccdk',
  'kbccbcccbccccbcccbccbk',
  'kbccbcccbccccbcccbccbk',
  'kbcbcccbccccbcccbcbbbk',
  'kbcbcccbccccbcccbcbbbk',
  'kdbcbcbcbcccbccbcbbbdk',
  'kdbbbbdbbcbcbdbbbbbbdk',
  '.kdbbdbbbbbbbdbbbbbdk.',
  '..kddbddbbddbddbdddk..',
  '...kkdkkkkddkkkkdkk...'
];
const profile = [
  '......kkkkkkk......',
  '....kkbccchcbkk....',
  '...kbchhhhchhcbk...',
  '..kbchhchhhchhcbk..',
  '.kbchhchhhchhhcbk..',
  '.kchlllhhlhllhccbk.',
  'kbhllqlhhlqlhlhcbk.',
  'kbchhchhchhhcchcbk.',
  'kbccbcccbcccbcbbdk.',
  'kbccbcccbccbaacfdk.',
  'kbcbcccbccbaafxfak.',
  'kbcbcccbcbafekkfak.',
  'kbcbccbcbafafwekfk.',
  'kbcbccbbcafafblbfak',
  'kdbbcccbdaapppfffak',
  'kdbbbccbdbaafffRRk.',
  '.kddbbbdbaaffffak..',
  '..kkdddddbaaaaak...',
  '....kkkkkkkkkkk....'
];
const bow = [
  '......kkk.',
  '.kk..kjjik',
  'kjjkkjiirk',
  'kijijirrk.',
  '.krriirikk',
  '.kkrijriik',
  '..kijkkrk.',
  '.kirrk....',
  '.kkk......'
];
const journal = [
  '.kkkkkkk.',
  'kzwwwwwzk',
  'kygmmmmmk',
  'kwgttytgk',
  'kygtyyygk',
  'kwgtytygk',
  'kygttttgk',
  'kgggggggk',
  '.kkkkkkk.'
];

function pose(row, step) {
  const x0 = (step + 1) * 32, y0 = row * 40;
  const side = row % 2, facingLeft = row === 3;
  const draw = (x,y,rows,mirror=false) => rows.forEach((line,j) => {
    if (line.length !== rows[0].length) throw new Error('Row width: '+line);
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
    draw(x,y, far ? ['knnk.','kaak.','kaak.','knnk.','kuuk.','knnk.','kddkk','ksbbk','kkkkk'] : ['knnk.','kaak.','kffk.','knnk.','kvvk.','kuuk.','kbbkk','kshbk','kkkkk'], !dir);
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
      '.knuuuunok.',
      '.knuuuuunk.',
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
      draw(13+step,21+bob,['.kkk.....','kuvuk....','kuvuk....','kuvukkkk.','kuuuwfafk','knnuwfaak','.kkkkkkk.']);
    }
    draw(6,2+bob,profile);
    if (!facingLeft) draw(9,3+bob,bow);
    else draw(20,4+bob,['.kkk','kijk','kirk','.kk.']);
  } else {
    foot(10,step===1?2:0,false); foot(17,step===-1?2:0,true);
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
      '.knknuuuuunk..',
      '...kggggggk...',
      '..kttgttgttk..',
      '..ktmgmtgmtk..',
      '.kttgtmtgtgtk.',
      '.kggggggggggk.',
      '..kkkkkkkkkk..'
    ]);
    if (!rear) {
      draw(12,20+bob,['nvwwwwvn','nwjiijwn','unriirnu','uvnyunvu','uuuuuuyu','uuuyuuuu']);
      draw(19,21+bob,journal);
    }
    draw(8-reach,22+step+bob,['.knuk','kuvuk','kuuuk','knnnk','kwwk.','kafk.','kafk.','.kk..']);
    if (rear) {
      draw(20+reach,22-step+bob,['knuk.','kuvuk','kuuuk','knnnk','.kwwk','.kfak','.kfak','..kk.']);
    } else {
      draw(25,24+bob, ['..kk.', '..kuk', '.kaak', 'kffak', 'kwwuk', '.knk.']);
    }
    draw(5,2+bob,rear ? back : head);
    draw(rear?3:19,3+bob,bow,rear);
  }
}
for (let row=0; row<4; row++) for (const step of [-1,0,1]) pose(row,step);
save(folder('npcs/sheets/'),'yuna.png',sheet);

// 56×56 초상화는 초대장과 대화창을 위한 도트 원화입니다.
// 각 행의 점은 투명색이고 문자는 위의 공통 팔레트와 대응합니다.
const portrait = canvas(56,56);
const portraitRows = [
  '........................................................',
  '........................................................',
  '........................kkk....kkk......................',
  '....................kkkbbbbkkkkbbbkkkk..................',
  '..................kkbbbbcccbbbbcccbbbkkk.........kkk....',
  '................kkbbbcccccccccccbbbbbbbkk......kkjjik...',
  '..............kkkbbccchhhhbcccccccbbbbbkkk....kjjjiik...',
  '............kkkbbcchhhhhbbchchcchhhhhbkjjjkk.kjjiiriik..',
  '...........kkbbcchhhhhbbchhhhhccchhhhkjjjjiikkjiirriik..',
  '..........kkbbcchhhhhbchhhhhhhccchhhhkjiijiirrriirrrik..',
  '..........kkbcllhhhlhchhhhllhhccbchllkiiiirijjiirrriirk.',
  '.........kklllqllhlllhhhhllqllcbbbhhhlkiirrijjiriiiirrk.',
  '.........kllqqllhllllhlhhhllhlcbbbbhhlkrriirriirrrrRkk..',
  '........kklqlhllhllhhhlhhhcchhcbabbchhkiijirrRRkkkkk....',
  '.......kkkllhhlhhhhhcbbhcccchhcbabbbchhkiirRkkrriirk....',
  '.......kkcchhhchhhccbbbbcchcbchcbabbbchkrrkiiiiiiiikk...',
  '......kkkchhhcchhccbbbcchbcbbchbbaabbbcckkriiiriiiiik...',
  '......kkblhhcccccbbbcchccbbcbcbbaabbcccbkriiiikriiiirk..',
  '......kklhhbcccccbbccbbcbbbcbcbbaaabbccckiiiirkkiiriik..',
  '......kkchhbcccccbbbbbabbbafaafaaaabbbccrrriikckrirkrrk.',
  '......kchhbbccbcbbbaaaabbaafaaabbbbaaabbkkrirkcckrrkkkk.',
  '.....kkchcbcccbbbbaaaaabaffafffaaaffaaabbckrkbccbkrk.kkk',
  '.....kkccbbcccbbbbddddfffffffffffddddbfbbbkkkbccckkk....',
  '.....kkccbbcccbkdeeeeeekffffffffkeeeeeedkbckcbbccbkk....',
  '.....kkccbbcccbfkkeekkeekffffffkeekkeekkbbcccbbccbkk....',
  '.....kkccbcccbbffzkwwkeewffffffwewwkeekzfbccccbccbk.....',
  '.....kbchbcccbbffwkwwkeewffffffwewwkeekwfbbccchccbk.....',
  '.....kbchbcccbbffwkbeebwwffffffwkbeebkwwfbbccchbcck.....',
  '.....kbchbcccbbffwbchcbwwffffffwbchcbkwwfbbcchhbccbk....',
  '.....kbchccccbbpppclllhcfffffffffclllhcppbbcchhbccbk....',
  '....kkbchccccbbppppbbbfffffaffffffdbbppppbbchhhbccbk....',
  '....kkbchhcccbbjjpjpffffffffafffffffppjpbbbchhhbccbk....',
  '....kbbchhcccbbpppppfffffffffffffffffpppbbbchhccccbk....',
  '....kbbcchhcccbbfffffffffbbbbbbfffffffffbbbchhcccbbk....',
  '....kbbbcchcccbbffffffffbwwwwwwbffffffffbbcchccccbbk....',
  '.....kbbbbbcccccbbfffffffRrrrrRffffffffbbbcccccccbbk....',
  '.....bbffbbbbbcbbaafffffffrjjrfffffffabbbccccbccbbk.....',
  '....bffbffbbffbcbbaaaffffffrrfffffffabbbbcccbccbbkk.....',
  '....bffbffbbffbcbbbbaaafffffffffffaabbbbccbbbcbbkk......',
  '....bffaffafffbbbbbbbbbaafffffffaabdbbbbbbbbbbdkk.......',
  '...bbffaffafffbdbbbdkkbbbaaaaaaabbkbbbbbdbbbdkkk........',
  '..bffafaffafffbbbkkkkwwwbbbbbbbbwwwkkkkdbbkkkkkkk.......',
  '..bffwaffffaffbffbnnwwwwwwaaaawwwwwwknnnkkkkkkwwwkk.....',
  '...bffaffffffbfffbnvnwwwwwwaawwwwwwkkzzwwwwwwwwwwwk.....',
  '...bffffffffafffbvnvvRRRwwwwwwwwRRRkkwwwwwwwwwtmmmk.....',
  '....bfffffffaffbvnvvRjiirRwwwwRriijkwwwwtmmmmmmmmtk.....',
  '.....bafffffffbunnvvRjiijrRRRRrjiijktmmmmmmmmmtttgkk....',
  '......bafffffbuuuunnRiiirjjjiiriiiiktmmmmttytttttgtk....',
  '......kkbaaaabkunnvvRirrrriiiirrrirRttmttttytttttgtk....',
  '......kwwbbbbwkuunnvRrrirRRrrRRiirrRktmtttyyyttttgtk....',
  '.....kkzwwwwwzkuuuunnRRRrriRRirrrRRubbbbyyyyyyyttggk....',
  '.....kuukzzzzkkuuuuuunvRijrkkrijRuubafffbbyyyytttggk....',
  '....kuvuukkkkuukuuuuuuRiirRkkRrirRbwffafffbyyttttggkk...',
  '....kuvvuuuuuunkuuuuuuRrRRnkkkRRrRbfffffaffbyyttgggtk...',
  '...kuyyuununnnnkuuuuuuuuuunkkuuuuuubaaaffffbgygggggtk...',
  '...kuyounununnnkuuuuuuuuuuuknuuuuuuubfffaffbgtttttttk...'
];
if (portraitRows.length !== portrait.h) throw Error('Portrait height');
portraitRows.forEach((row,y) => {
  if (row.length !== portrait.w) throw Error('Portrait row '+y);
  [...row].forEach((c,x) => {
    if (c !== '.' && !ink[c]) throw Error('Unknown portrait color '+c);
    put(portrait,x,y,ink[c]);
  });
});
save(folder('npcs/portraits/'),'yuna.png',scale(portrait,4));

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
