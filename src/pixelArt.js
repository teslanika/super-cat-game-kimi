import Phaser from 'phaser';

export const PALETTE = {
  '.': null,
  K: '#141414',
  W: '#ffffff',
  R: '#e52521',
  r: '#9e1b16',
  S: '#ffb07a',
  s: '#d97b4a',
  H: '#4a2500',
  h: '#7a4416',
  B: '#1c4ed8',
  b: '#0f2c7a',
  Y: '#ffd800',
  y: '#c88a00',
  G: '#00a800',
  g: '#80e010',
  d: '#005800',
  N: '#a85b24',
  n: '#e8a060',
  O: '#6b3200',
  M: '#ff3838',
  C: '#fff0d8',
  c: '#d9b48c',
  T: '#f8c860',
  t: '#c88a30',
  U: '#f0f0f0',
  u: '#b8b8b8',
  L: '#5c94fc',
  l: '#9cc2ff',
  E: '#2e8b3a',
  e: '#58b947',
  I: '#c84c0c',
  i: '#fc9838',
  J: '#b53120',
  Q: '#f8b800',
  q: '#8c5a00',
  X: '#9c8c7c',
  x: '#5c5044',
  F: '#f89838',
  f: '#c86a10',
  P: '#ff9eb0',
  V: '#48c848',
};

export function drawGrid(ctx, rows, ox = 0, oy = 0, palette = PALETTE) {
  const w = rows[0].length;
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    if (row.length !== w) {
      throw new Error(`Pixel grid row ${y} has length ${row.length}, expected ${w}: "${row}"`);
    }
    for (let x = 0; x < w; x++) {
      const color = palette[row[x]];
      if (color === undefined) {
        throw new Error(`Unknown palette key "${row[x]}" at (${x}, ${y})`);
      }
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}

export const SMALL_IDLE = [
  '...KK......KK...',
  '..KFFK....KFFK..',
  '..KFPFK..KFPFK..',
  '.KFFFFFFFFFFFFK.',
  '.KFFfFFFFFFfFFK.',
  '.KFVWKFFFFKVWFK.',
  '.KFFKFFFFKFFFFK.',
  '..KFFFFCPPCFFFK.',
  '.WKFFFCCCCFFFKW.',
  '...KFFCCCCFFK...',
  '...KRRRRRRRRK...',
  '...KFFFFYFFFFK..',
  '..KFFFFCCCCFFFK.',
  '.KKFFFFCCCCFFFK.',
  '.KfKFFFCCCCFFFK.',
  '.KFFKFFfCCCfFFK.',
  '.KffKFFFCCCFFFK.',
  '..KKKFFfCCCfFFK.',
  '....KFFK..KFFK..',
  '....KFFK..KFFK..',
  '...KCCCK..KCCCK.',
  '...KKKKK..KKKKK.',
  '................',
  '................',
];

const SMALL_WALK = [
  ...SMALL_IDLE.slice(0, 15),
  '.KFFKFFfCCCfFFK.',
  '..KKKFFFCCCFFFK.',
  '...KFFfCCCfFFK..',
  '..KFFK....KFFK..',
  '.KFFK......KFFK.',
  '.KCCCK....KCCCK.',
  '.KKKKK....KKKKK.',
  '................',
  '................',
];

const SMALL_JUMP = [
  ...SMALL_IDLE.slice(0, 9),
  '....KFFCCCCFFK..',
  '.KKKRRRRRRRRKKK.',
  '.KCCFFFYFFFFCCK.',
  '.KFFFFFFFFFFFFK.',
  'KKfKFFFCCCCFFFK.',
  'KffKFFfCCCfFFK..',
  '.KKKFFFCCCFFFK..',
  '...KFFK..KFFK...',
  '..KCCCK..KCCCK..',
  '..KKKKK..KKKKK..',
  ...Array(6).fill('................'),
];

const SMALL_DEAD = [
  ...SMALL_IDLE.slice(0, 5),
  '.KFFKKFFFFKKFFK.',
  ...SMALL_IDLE.slice(6, 24),
];

export const BIG_IDLE = [
  '...KK......KK...',
  '..KFFK....KFFK..',
  '..KFPFK..KFPFK..',
  '.KFFFFFFFFFFFFK.',
  '.KFFfFFFFFFfFFK.',
  '.KFVWKFFFFKVWFK.',
  '.KFFKFFFFKFFFFK.',
  '..KFFFFCPPCFFFK.',
  '.WKFFFCCCCFFFKW.',
  '...KFFCCCCFFK...',
  '...KFFCCCCFFK...',
  '...KRRRRRRRRK...',
  '...KFFFFYFFFFK..',
  '..KFFFFFFFFFFFK.',
  '.KFFFCCCCCCFFFK.',
  'KKFFFFCCCCCCFFFK',
  'KfKFFFCCCCCCFFFK',
  'KfKFFFCCCCCCFFFK',
  '.KFFKFFCCCCCCFFK',
  '.KffKFFCCCCCCFFK',
  '.KFFKFFfCCCCfFFK',
  '..KKKFFfCCCCfFFK',
  '....KFFFCCCFFK..',
  '....KFFK..KFFK..',
  '....KFFK..KFFK..',
  '....KFFK..KFFK..',
  '....KFFK..KFFK..',
  '...KFFK....KFFK.',
  '...KFFK....KFFK.',
  '...KCCCK..KCCCK.',
  '...KKKKK..KKKKK.',
  '................',
];

const BIG_WALK = [
  ...BIG_IDLE.slice(0, 22),
  '...KFFfCCCfFFK..',
  '...KFFK....KFFK.',
  '..KFFK......KFFK',
  '..KFFK......KFFK',
  '.KFFK.......KFFK',
  '.KCCC.......KCCC',
  '.KKKK.......KKKK',
  ...Array(4).fill('................'),
];

const BIG_JUMP = [
  ...BIG_IDLE.slice(0, 10),
  '....KRRRRRRRRK..',
  '..KFFFFYFFFFK...',
  '.KCFFFFFFFFFFCK.',
  '.KFFFFFFFFFFFFK.',
  'KKfKFFCCCCCCFFK.',
  'KffKFFCCCCCCFFK.',
  '.KKKFFCCCCCCFFK.',
  '...KFFfCCCCfFFK.',
  '...KFFFFFFFFK...',
  '..KFFFFKKFFFFK..',
  '..KCCCK..KCCCK..',
  '..KKKKK..KKKKK..',
  ...Array(10).fill('................'),
];

const BIG_CROUCH = [
  ...BIG_IDLE.slice(0, 8),
  '...KRRRRRRRRK...',
  '..KFFFFYFFFFK...',
  '.KFFFFFFFFFFFFK.',
  '.KFFFCCCCCCFFFK.',
  'KKFFFCCCCCCFFFK.',
  'KfKFFCCCCCCFFK..',
  '.KKKFFFCCCCFFFK.',
  '..KCCCK..KCCCK..',
  '..KKKKK..KKKKK..',
  ...Array(15).fill('................'),
];

const GOOMBA_0 = [
  '....KKKKKKKK....',
  '...KNNNNNNNNK...',
  '..KNNNNNNNNNNK..',
  '..KNNKKNNNKKNK..',
  '.KNNKWWNNKWWNNK.',
  '.KNNNNKWKWKNNNK.',
  '.KNNNNKKKKKNNNK.',
  '.KNNNNNNNNNNNNK.',
  '..KNNNNNNNNNNK..',
  '..KnnnnnnnnnnK..',
  '...KnnnnnnnnK...',
  '...KKKKKKKKKK...',
  '..OOOOO..OOOOO..',
  '.OOOOOO..OOOOOO.',
  '.KKKKKK..KKKKKK.',
  '................',
];

const GOOMBA_1 = [
  ...GOOMBA_0.slice(0, 12),
  '...OOOO..OOOO...',
  '..OOOOO..OOOOO..',
  '..KKKKK..KKKKK..',
  '................',
];

const GOOMBA_FLAT = [
  ...Array(9).fill('................'),
  '...KKKKKKKKKK...',
  '..KNNNNNNNNNNNK.',
  '.KNNKWWKWWKNNNK.',
  '.KnnnnnnnnnnnnK.',
  '.OOOOOOOOOOOOOO.',
  '.KKKKKKKKKKKKKK.',
  '................',
];

const KOOPA_0 = [
  '........KKKK....',
  '.......KTTTTK...',
  '......KTWWKTTTK.',
  '......KTWKKTTTK.',
  '......KTTTTTTTK.',
  '.......KTTTTTTK.',
  '..KKK...KTTTTK..',
  '.KGGGGK...KTTK..',
  '.KGgGGK...KTTK..',
  'KGGGGGGK...KK...',
  'KGgGGGGGK..K....',
  'KGGdGGGGGK.KK...',
  'KGGGGdGGGGK.....',
  'KGGGGGdGGGK.....',
  '.KGGGGGGdK......',
  '.KUuUUUuUK......',
  '..KKKKKKKK......',
  '...TT....TT.....',
  '..TTT....TTT....',
  '..TTT....TTT....',
  '.KKKK....KKKK...',
  '................',
  '................',
  '................',
];

const KOOPA_1 = [
  ...KOOPA_0.slice(0, 17),
  '....TT...TT.....',
  '...TTT....TTT...',
  '...TTT....TTT...',
  '..KKKK....KKKK..',
  '................',
  '................',
  '................',
];

const SHELL_0 = [
  '................',
  '................',
  '................',
  '................',
  '...KKKKKKKKKK...',
  '..KGGGGGGGGGGK..',
  '.KGGgGGGGGGgGGK.',
  '.KGGGGdGGdGGGGK.',
  '.KGGGGGdGGGGGGK.',
  'KUuUUUUUUUUUuUK.',
  'KUUUUUUUUUUUUUUK',
  '.KKKKKKKKKKKKKK.',
  '................',
  '................',
  '................',
  '................',
];

const SHELL_1 = [
  '................',
  '................',
  '................',
  '...KKKKKKKKKK...',
  '..KGGGGGGGGGGK..',
  '.KGGgGGGGGGgGGK.',
  '.KGGGGdGGdGGGGK.',
  '.KGGGGGdGGGGGGK.',
  '.KGGGGGGdGGGGGK.',
  'KUuUUUUUUUUUuUK.',
  'KUUUUUUUUUUUUUUK',
  '.KKKKKKKKKKKKKK.',
  '................',
  '................',
  '................',
  '................',
];

const MUSHROOM = [
  '................',
  '.....KKKKKK.....',
  '...KKMMMMMMKK...',
  '..KMMMCMMMMMMK..',
  '.KMMCWWCMMMMMMK.',
  '.KMMMWWMMMMMMMMK',
  'KMMMMMMMMMMMCMMK',
  'KMMMCMMMMMMMMMMK',
  'KMMMMMMMMMMMMMMK',
  '.KKMMMMMMMMMMKK.',
  '..KKKKKKKKKKKK..',
  '...KCCCCCCCCK...',
  '...KCCKCCKCCK...',
  '...KCCCCCCCCK...',
  '....KCCCCCCCK...',
  '....KKKKKKKKKK..',
];

const COIN_0 = [
  '................',
  '.....KKKKKK.....',
  '....KYYYYYYK....',
  '...KYWWYYYYYYK..',
  '...KYWYYYYYYYK..',
  '...KYWYYYYYYYK..',
  '...KYWYYYYYYYK..',
  '...KYWYYYYYYYK..',
  '...KYWYYYYYYYK..',
  '...KYWYYYYYYYK..',
  '...KYWWYYYYYYK..',
  '....KYYYYYYK....',
  '.....KKKKKK.....',
  '................',
  '................',
  '................',
];

const COIN_1 = [
  '................',
  '......KKKK......',
  '.....KYYYYK.....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYWWYYK....',
  '.....KYYYYK.....',
  '......KKKK......',
  '................',
  '................',
  '................',
];

const COIN_2 = [
  '................',
  '.......KK.......',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KYYK.....',
  '.......KK.......',
  '................',
  '................',
  '................',
];

const COIN_3 = [
  ...COIN_1.slice(0, 3),
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  '.....KYYWWYK....',
  ...COIN_1.slice(11),
];

const FLAG = [
  'KKKKKKKKKK......',
  'KRRRRRRRRRK.....',
  'KRWWRRRRRRK.....',
  'KRRRRRRRRRK.....',
  'KRRRRRRRRK......',
  'KRRRRRRRK.......',
  'KRRRRRRK........',
  'KRRRRRK.........',
  'KKKKK...........',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const GROUND = [
  'KKKKKKKKKKKKKKKK',
  'iiiiiiiiiiiiiiii',
  'iNNNNNNNNNNNNNNi',
  'iNiiNNNNNNNiiNNi',
  'iNNNNNNNNNNNNNNi',
  'KKKKKKKKKKKKKKKK',
  'iiNNNiiNNNNNiiNi',
  'NNNNNNNNNNNNNNNN',
  'NNNNNNNNNNNNNNNN',
  'KKKKKKKKKKKKKKKK',
  'NNNNiiNNNNiiNNNN',
  'NNNNNNNNNNNNNNNN',
  'NNNNNNNNNNNNNNNN',
  'KKKKKKKKKKKKKKKK',
  'iiNNNNiiNNNNiiNN',
  'KKKKKKKKKKKKKKKK',
];

const BRICK = [
  'KKKKKKKKKKKKKKKK',
  'JiiiiiiiiiiiiiiJ',
  'JJJJJJJJKJJJJJJK',
  'JJJJJJJJKJJJJJJK',
  'KKKKKKKKKKKKKKKK',
  'JiiiJJJJJiiiJJJJ',
  'JJJJJJJJKJJJJJJK',
  'JJJJJJJJKJJJJJJK',
  'KKKKKKKKKKKKKKKK',
  'JiiiiiiJJJJJiiii',
  'JJJKJJJJJJJJKJJJ',
  'JJJKJJJJJJJJKJJJ',
  'KKKKKKKKKKKKKKKK',
  'JiiJJJJJiiJJJJJi',
  'JJJJKJJJJJJJJKJJ',
  'KKKKKKKKKKKKKKKK',
];

const QBLOCK_0 = [
  'KKKKKKKKKKKKKKKK',
  'KQQQQQQQQQQQQQQK',
  'KQqQQQQQQQQQQqQK',
  'KQQQQQQKKQQQQQQK',
  'KQQQQQKWWKQQQQQK',
  'KQQQQQQQWKQQQQQK',
  'KQQQQQQKWKQQQQQK',
  'KQQQQQQKQQQQQQQK',
  'KQQQQQQWKQQQQQQK',
  'KQQQQQQQQQQQQQQK',
  'KQQQQQQKQQQQQQQK',
  'KQQQQQQQQQQQQQQK',
  'KQQQQQQQQQQQQQQK',
  'KQqQQQQQQQQQQqQK',
  'KQQQQQQQQQQQQQQK',
  'KKKKKKKKKKKKKKKK',
];

const QBLOCK_1 = [
  'KKKKKKKKKKKKKKKK',
  'KYYYYYYYYYYYYYYK',
  'KYyYYYYYYYYYYyYK',
  'KYYYYYYKKYYYYYYK',
  'KYYYYYKWWKYYYYYK',
  'KYYYYYYYKWKYYYYK',
  'KYYYYYYKWKYYYYYK',
  'KYYYYYYKYYYYYYYK',
  'KYYYYYYWKYYYYYYK',
  'KYYYYYYYYYYYYYYK',
  'KYYYYYYKYYYYYYYK',
  'KYYYYYYYYYYYYYYK',
  'KYYYYYYYYYYYYYYK',
  'KYyYYYYYYYYYYyYK',
  'KYYYYYYYYYYYYYYK',
  'KKKKKKKKKKKKKKKK',
];

const USED = [
  'KKKKKKKKKKKKKKKK',
  'KNNNNNNNNNNNNNNK',
  'KNONNNNNNNNNNONK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNNNNNNNNNNNNNNK',
  'KNONNNNNNNNNNONK',
  'KOOOOOOOOOOOOOOK',
  'KKKKKKKKKKKKKKKK',
];

const PIPE_TL = [
  'KKKKKKKKKKKKKKK.',
  ...Array(6).fill('Kgggg' + 'G'.repeat(9) + 'dK'),
  'KKKKKKKKKKKKKKK.',
  ...Array(8).fill('Kgggg' + 'G'.repeat(8) + '...'),
];

const PIPE_TR = [
  '.KKKKKKKKKKKKKKK',
  ...Array(6).fill('Kd' + 'G'.repeat(12) + 'dK'),
  '.KKKKKKKKKKKKKKK',
  ...Array(8).fill('...' + 'G'.repeat(11) + 'dK'),
];

const PIPE_BL = Array(16).fill('Kgggg' + 'G'.repeat(8) + '...');
const PIPE_BR = Array(16).fill('...' + 'G'.repeat(11) + 'dK');

const STONE = [
  'KKKKKKKKKKKKKKKK',
  'KXXXXXXXXXXXXXXK',
  'KXXiiXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXK',
  'KXXXXXXXXXXXXXXx',
  'KKKKKKKKKKKKKKKK',
];

export const TILE_FRAMES = [
  ['ground', GROUND],
  ['brick', BRICK],
  ['qblock', QBLOCK_0],
  ['qblock_alt', QBLOCK_1],
  ['used', USED],
  ['pipe_tl', PIPE_TL],
  ['pipe_tr', PIPE_TR],
  ['pipe_bl', PIPE_BL],
  ['pipe_br', PIPE_BR],
  ['stone', STONE],
];

export const TILE_INDEX = Object.fromEntries(TILE_FRAMES.map(([name], i) => [name, i]));

const FONT_GLYPHS = {
  ' ': ['......', '......', '......', '......', '......', '......', '......', '......'],
  A: ['..KK..', '.K..K.', 'K....K', 'K....K', 'KKKKKK', 'K....K', 'K....K', '......'],
  B: ['KKKKK.', 'K....K', 'K....K', 'KKKKK.', 'K....K', 'K....K', 'KKKKK.', '......'],
  C: ['.KKKKK', 'K.....', 'K.....', 'K.....', 'K.....', 'K.....', '.KKKKK', '......'],
  D: ['KKKKK.', 'K....K', 'K....K', 'K....K', 'K....K', 'K....K', 'KKKKK.', '......'],
  E: ['KKKKKK', 'K.....', 'K.....', 'KKKKK.', 'K.....', 'K.....', 'KKKKKK', '......'],
  F: ['KKKKKK', 'K.....', 'K.....', 'KKKKK.', 'K.....', 'K.....', 'K.....', '......'],
  G: ['.KKKKK', 'K.....', 'K.....', 'K..KKK', 'K....K', 'K....K', '.KKKKK', '......'],
  H: ['K....K', 'K....K', 'K....K', 'KKKKKK', 'K....K', 'K....K', 'K....K', '......'],
  I: ['.KKKKK', '..K...', '..K...', '..K...', '..K...', '..K...', '.KKKKK', '......'],
  J: ['..KKKK', '...K..', '...K..', '...K..', '...K..', 'K..K..', '.KK...', '......'],
  K: ['K....K', 'K...K.', 'K..K..', 'KKK...', 'K..K..', 'K...K.', 'K....K', '......'],
  L: ['K.....', 'K.....', 'K.....', 'K.....', 'K.....', 'K.....', 'KKKKKK', '......'],
  M: ['K....K', 'KK..KK', 'K.KK.K', 'K....K', 'K....K', 'K....K', 'K....K', '......'],
  N: ['K....K', 'KK...K', 'K.K..K', 'K..K.K', 'K...KK', 'K....K', 'K....K', '......'],
  O: ['.KKKK.', 'K....K', 'K....K', 'K....K', 'K....K', 'K....K', '.KKKK.', '......'],
  P: ['KKKKK.', 'K....K', 'K....K', 'KKKKK.', 'K.....', 'K.....', 'K.....', '......'],
  Q: ['.KKKK.', 'K....K', 'K....K', 'K....K', 'K..K.K', 'K...K.', '.KKK.K', '......'],
  R: ['KKKKK.', 'K....K', 'K....K', 'KKKKK.', 'K..K..', 'K...K.', 'K....K', '......'],
  S: ['.KKKKK', 'K.....', 'K.....', '.KKKK.', '.....K', '.....K', 'KKKKK.', '......'],
  T: ['KKKKKK', '..K...', '..K...', '..K...', '..K...', '..K...', '..K...', '......'],
  U: ['K....K', 'K....K', 'K....K', 'K....K', 'K....K', 'K....K', '.KKKK.', '......'],
  V: ['K....K', 'K....K', 'K....K', 'K....K', '.K..K.', '.K..K.', '..KK..', '......'],
  W: ['K....K', 'K....K', 'K....K', 'K.KK.K', 'K.KK.K', 'KK..KK', 'K....K', '......'],
  X: ['K....K', '.K..K.', '..KK..', '..KK..', '.K..K.', 'K....K', 'K....K', '......'],
  Y: ['K....K', '.K..K.', '..KK..', '..K...', '..K...', '..K...', '..K...', '......'],
  Z: ['KKKKKK', '.....K', '....K.', '...K..', '..K...', '.K....', 'KKKKKK', '......'],
  0: ['.KKKK.', 'K....K', 'K...KK', 'K..K.K', 'KK...K', 'K....K', '.KKKK.', '......'],
  1: ['..K...', '.KK...', '..K...', '..K...', '..K...', '..K...', '.KKKK.', '......'],
  2: ['.KKKK.', 'K....K', '.....K', '...KK.', '..K...', '.K....', 'KKKKKK', '......'],
  3: ['.KKKK.', 'K....K', '.....K', '..KKK.', '.....K', 'K....K', '.KKKK.', '......'],
  4: ['...KK.', '..K.K.', '.K..K.', 'K...K.', 'KKKKKK', '....K.', '....K.', '......'],
  5: ['KKKKKK', 'K.....', 'KKKKK.', '.....K', '.....K', 'K....K', '.KKKK.', '......'],
  6: ['.KKKK.', 'K.....', 'KKKKK.', 'K....K', 'K....K', 'K....K', '.KKKK.', '......'],
  7: ['KKKKKK', '.....K', '....K.', '...K..', '..K...', '..K...', '..K...', '......'],
  8: ['.KKKK.', 'K....K', 'K....K', '.KKKK.', 'K....K', 'K....K', '.KKKK.', '......'],
  9: ['.KKKK.', 'K....K', 'K....K', '.KKKKK', '.....K', '.....K', '.KKKK.', '......'],
  '.': ['......', '......', '......', '......', '......', '..KK..', '..KK..', '......'],
  ',': ['......', '......', '......', '......', '..KK..', '..KK..', '.K....', '......'],
  ':': ['......', '..KK..', '..KK..', '......', '..KK..', '..KK..', '......', '......'],
  ';': ['......', '..KK..', '..KK..', '......', '..KK..', '.K....', '......', '......'],
  '!': ['..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '......', '..KK..', '......'],
  '?': ['.KKKK.', 'K....K', '.....K', '...KK.', '..K...', '......', '..K...', '......'],
  '-': ['......', '......', '......', '.KKKK.', '......', '......', '......', '......'],
  '+': ['......', '..K...', '..K...', '.KKKK.', '..K...', '..K...', '......', '......'],
  '=': ['......', '......', '.KKKK.', '......', '.KKKK.', '......', '......', '......'],
  '(': ['...KK.', '..K...', '.K....', '.K....', '.K....', '..K...', '...KK.', '......'],
  ')': ['.KK...', '...K..', '....K.', '....K.', '....K.', '...K..', '.KK...', '......'],
  '<': ['....K.', '...K..', '..K...', '.K....', '..K...', '...K..', '....K.', '......'],
  '>': ['.K....', '..K...', '...K..', '....K.', '...K..', '..K...', '.K....', '......'],
  '/': ['.....K', '....K.', '...K..', '..K...', '.K....', 'K.....', '......', '......'],
  '*': ['......', 'K.K.K.', '.KKK..', 'KKKKK.', '.KKK..', 'K.K.K.', '......', '......'],
  x: ['......', 'K....K', '.K..K.', '..KK..', '.K..K.', 'K....K', '......', '......'],
};

const FONT_CHARS = Object.keys(FONT_GLYPHS).join('');

function createCanvas(scene, key, width, height) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  return scene.textures.createCanvas(key, width, height);
}

export function bakePixelArt(scene) {
  // Tilesheet: horizontal strip of 16x16 tiles (no margin, no spacing)
  const tilesTex = createCanvas(scene, 'tiles', TILE_FRAMES.length * 16, 16);
  tilesTex.context.imageSmoothingEnabled = false;
  TILE_FRAMES.forEach(([, rows], i) => drawGrid(tilesTex.context, rows, i * 16, 0));
  tilesTex.refresh();

  // Hero spritesheet with named frames
  const heroTex = createCanvas(scene, 'hero', 64, 96);
  heroTex.context.imageSmoothingEnabled = false;
  const heroFrames = [
    ['small-idle', SMALL_IDLE, 0, 0, 16, 24],
    ['small-walk', SMALL_WALK, 16, 0, 16, 24],
    ['small-jump', SMALL_JUMP, 32, 0, 16, 24],
    ['small-dead', SMALL_DEAD, 48, 0, 16, 24],
    ['big-idle', BIG_IDLE, 0, 32, 16, 32],
    ['big-walk', BIG_WALK, 16, 32, 16, 32],
    ['big-jump', BIG_JUMP, 32, 32, 16, 32],
    ['big-crouch', BIG_CROUCH, 48, 32, 16, 32],
  ];
  for (const [name, rows, x, y, w, h] of heroFrames) {
    drawGrid(heroTex.context, rows, x, y);
    heroTex.add(name, 0, x, y, w, h);
  }
  heroTex.refresh();

  // Enemies spritesheet
  const enemyTex = createCanvas(scene, 'enemies', 128, 32);
  enemyTex.context.imageSmoothingEnabled = false;
  const enemyFrames = [
    ['goomba-0', GOOMBA_0, 0, 0, 16, 16],
    ['goomba-1', GOOMBA_1, 16, 0, 16, 16],
    ['goomba-flat', GOOMBA_FLAT, 32, 0, 16, 16],
    ['shell-0', SHELL_0, 48, 0, 16, 16],
    ['shell-1', SHELL_1, 64, 0, 16, 16],
    ['koopa-0', KOOPA_0, 0, 16, 16, 24],
    ['koopa-1', KOOPA_1, 16, 16, 16, 24],
  ];
  for (const [name, rows, x, y, w, h] of enemyFrames) {
    drawGrid(enemyTex.context, rows, x, y);
    enemyTex.add(name, 0, x, y, w, h);
  }
  enemyTex.refresh();

  // Items & decorations
  const itemTex = createCanvas(scene, 'items', 256, 128);
  itemTex.context.imageSmoothingEnabled = false;
  const itemFrames = [
    ['mushroom', MUSHROOM, 0, 0, 16, 16],
    ['coin-0', COIN_0, 16, 0, 16, 16],
    ['coin-1', COIN_1, 32, 0, 16, 16],
    ['coin-2', COIN_2, 48, 0, 16, 16],
    ['coin-3', COIN_3, 64, 0, 16, 16],
    ['flag', FLAG, 80, 0, 16, 16],
  ];
  for (const [name, rows, x, y, w, h] of itemFrames) {
    drawGrid(itemTex.context, rows, x, y);
    itemTex.add(name, 0, x, y, w, h);
  }
  drawCloud(itemTex.context, 0, 32);
  itemTex.add('cloud', 0, 0, 32, 48, 16);
  drawBush(itemTex.context, 48, 32);
  itemTex.add('bush', 0, 48, 32, 64, 16);
  drawHill(itemTex.context, 112, 16);
  itemTex.add('hill', 0, 112, 16, 64, 32);
  drawCastle(itemTex.context, 0, 64);
  itemTex.add('castle', 0, 0, 64, 64, 64);
  itemTex.refresh();

  // FX particle
  const fxTex = createCanvas(scene, 'fx', 8, 8);
  fxTex.context.fillStyle = '#ffffff';
  fxTex.context.fillRect(1, 1, 6, 6);
  fxTex.add('spark', 0, 0, 0, 8, 8);
  fxTex.refresh();

  // Crisp 6x8 bitmap font in 8x8 cells
  const cols = 16;
  const rowsCount = Math.ceil(FONT_CHARS.length / cols);
  const fontTex = createCanvas(scene, 'retro-font', cols * 8, rowsCount * 8);
  fontTex.context.imageSmoothingEnabled = false;
  for (let i = 0; i < FONT_CHARS.length; i++) {
    const ch = FONT_CHARS[i];
    const gx = (i % cols) * 8 + 1;
    const gy = Math.floor(i / cols) * 8;
    drawGrid(fontTex.context, FONT_GLYPHS[ch], gx, gy, { '.': null, K: '#ffffff' });
  }
  fontTex.refresh();

  if (scene.cache.bitmapFont.has('pixel')) {
    scene.cache.bitmapFont.remove('pixel');
  }
  scene.cache.bitmapFont.add(
    'pixel',
    Phaser.GameObjects.RetroFont.Parse(scene, {
      image: 'retro-font',
      width: 6,
      height: 8,
      chars: FONT_CHARS,
      charsPerRow: cols,
      spacing: { x: 2, y: 0 },
      offset: { x: 0, y: 0 },
    })
  );
}

function pixelDisc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) {
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
}

function drawCloud(ctx, ox, oy) {
  // Drop shadow then white body on a 48x16 cell
  for (const [cx, cy, r] of [[12, 10, 5], [22, 8, 7], [32, 10, 5], [18, 11, 5], [27, 11, 5]]) {
    pixelDisc(ctx, ox + cx, oy + cy + 1, r, '#3a6fd8');
  }
  for (const [cx, cy, r] of [[12, 10, 5], [22, 8, 7], [32, 10, 5], [18, 11, 5], [27, 11, 5]]) {
    pixelDisc(ctx, ox + cx, oy + cy, r, '#ffffff');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox + 10, oy + 10, 24, 5);
}

function drawBush(ctx, ox, oy) {
  for (const [cx, cy, r] of [[12, 11, 5], [24, 9, 7], [38, 11, 5], [30, 12, 5], [19, 12, 5]]) {
    pixelDisc(ctx, ox + cx, oy + cy, r, '#1e5c26');
  }
  for (const [cx, cy, r] of [[12, 10, 4], [24, 8, 6], [38, 10, 4], [30, 11, 4], [19, 11, 4]]) {
    pixelDisc(ctx, ox + cx, oy + cy, r, '#58b947');
  }
  ctx.fillStyle = '#58b947';
  ctx.fillRect(ox + 10, oy + 11, 30, 4);
}

function drawHill(ctx, ox, oy) {
  ctx.fillStyle = '#2e8b3a';
  for (let y = 0; y < 32; y++) {
    const half = Math.floor((y / 32) * 30);
    ctx.fillRect(ox + 32 - half, oy + y, half * 2, 1);
  }
  ctx.fillStyle = '#58b947';
  for (let y = 4; y < 32; y++) {
    const half = Math.floor(((y - 4) / 32) * 22);
    ctx.fillRect(ox + 32 - half, oy + y, half * 2, 1);
  }
}

function drawCastle(ctx, ox, oy) {
  const wall = '#b53120';
  const dark = '#4a1808';
  const light = '#fc9838';
  ctx.fillStyle = dark;
  ctx.fillRect(ox + 4, oy + 20, 56, 44);
  ctx.fillStyle = wall;
  ctx.fillRect(ox + 6, oy + 22, 52, 40);
  // Battlements
  for (let x = 4; x < 60; x += 8) {
    ctx.fillStyle = dark;
    ctx.fillRect(ox + x, oy + 14, 6, 8);
    ctx.fillStyle = wall;
    ctx.fillRect(ox + x + 1, oy + 15, 4, 7);
  }
  // Center tower
  ctx.fillStyle = dark;
  ctx.fillRect(ox + 18, oy + 4, 28, 60);
  ctx.fillStyle = wall;
  ctx.fillRect(ox + 20, oy + 6, 24, 58);
  for (let x = 18; x < 46; x += 7) {
    ctx.fillStyle = dark;
    ctx.fillRect(ox + x, oy, 5, 8);
    ctx.fillStyle = wall;
    ctx.fillRect(ox + x + 1, oy + 1, 3, 7);
  }
  // Bricks & windows
  ctx.fillStyle = light;
  for (let y = 26; y < 60; y += 6) {
    for (let x = 8; x < 56; x += 10) {
      ctx.fillRect(ox + x + (y % 12 ? 3 : 0), oy + y, 4, 1);
    }
  }
  ctx.fillStyle = '#141414';
  ctx.fillRect(ox + 27, oy + 14, 10, 12);
  ctx.fillRect(ox + 10, oy + 30, 6, 8);
  ctx.fillRect(ox + 48, oy + 30, 6, 8);
  // Door
  ctx.fillRect(ox + 24, oy + 42, 16, 22);
  ctx.fillStyle = dark;
  ctx.fillRect(ox + 25, oy + 44, 14, 20);
}
