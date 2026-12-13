// node tour/tools/make_closing_art.mjs  ·  Node 22.2 이상
// 축제 마감반 도장만 생성합니다. 아름 선배의 지도 시트와 대화 일러스트는 별도 원본입니다.
import { fileURLToPath } from 'node:url';
import { canvas, put, scale, save } from './pixel.mjs';
const folder = path => fileURLToPath(new URL('../img/' + path, import.meta.url));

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
