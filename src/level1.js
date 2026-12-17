import { TILE_INDEX } from './pixelArt.js';

export const TILE_SIZE = 16;
export const LEVEL_COLS = 224;
export const LEVEL_ROWS = 17;
export const GROUND_ROW = 15;

export function buildLevel1() {
  const data = Array.from({ length: LEVEL_ROWS }, () => Array(LEVEL_COLS).fill(-1));
  const blocks = new Map();
  const goombas = [];
  const koopas = [];
  const coins = [];
  const clouds = [];
  const bushes = [];
  const hills = [];

  const key = (x, y) => `${x},${y}`;

  const put = (x, y, name) => {
    if (x < 0 || x >= LEVEL_COLS || y < 0 || y >= LEVEL_ROWS) return;
    data[y][x] = TILE_INDEX[name];
  };

  const fillGround = (from, to) => {
    for (let x = from; x <= to; x++) {
      put(x, GROUND_ROW, 'ground');
      put(x, GROUND_ROW + 1, 'ground');
    }
  };

  const pipe = (x, height) => {
    const top = GROUND_ROW - height;
    put(x, top, 'pipe_tl');
    put(x + 1, top, 'pipe_tr');
    for (let y = top + 1; y < GROUND_ROW; y++) {
      put(x, y, 'pipe_bl');
      put(x + 1, y, 'pipe_br');
    }
  };

  const stone = (x, y) => put(x, y, 'stone');

  const qblock = (x, y, reward = 'coin') => {
    put(x, y, 'qblock');
    blocks.set(key(x, y), { type: 'qblock', reward, used: false });
  };

  const brick = (x, y, breakable = true) => {
    put(x, y, 'brick');
    blocks.set(key(x, y), { type: 'brick', breakable, used: false });
  };

  const brickRow = (from, to, y, breakable = true) => {
    for (let x = from; x <= to; x++) brick(x, y, breakable);
  };

  const coinRow = (from, to, y) => {
    for (let x = from; x <= to; x++) coins.push({ x: x * TILE_SIZE + 8, y: y * TILE_SIZE + 8 });
  };

  const coinArc = (centerX, baseY) => {
    coins.push(
      { x: (centerX - 2) * TILE_SIZE + 8, y: baseY * TILE_SIZE + 8 },
      { x: (centerX - 1) * TILE_SIZE + 8, y: (baseY - 1) * TILE_SIZE + 8 },
      { x: centerX * TILE_SIZE + 8, y: (baseY - 2) * TILE_SIZE + 8 },
      { x: (centerX + 1) * TILE_SIZE + 8, y: (baseY - 1) * TILE_SIZE + 8 },
      { x: (centerX + 2) * TILE_SIZE + 8, y: baseY * TILE_SIZE + 8 }
    );
  };

  // Ground segments with pits
  fillGround(0, 41);
  fillGround(45, 55);
  fillGround(59, 71);
  fillGround(75, 89);
  fillGround(93, 113);
  fillGround(118, 147);
  fillGround(152, LEVEL_COLS - 1);

  // Beat 1: Start meadow, tutorial goombas and the first Super Mushroom
  goombas.push({ x: 16 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  goombas.push({ x: 19 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  qblock(13, 11, 'coin');
  brick(20, 11);
  qblock(21, 11, 'coin');
  brick(22, 11);
  qblock(23, 11, 'mushroom');
  brick(24, 11);
  qblock(22, 6, 'coin');
  coinRow(26, 30, 9);

  // Beat 2: Pipes of increasing height
  pipe(32, 2);
  pipe(36, 3);
  pipe(39, 4);
  goombas.push({ x: 35 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  coinArc(43, 12);

  // Beat 3: Pit, floating bricks, first turtle
  brickRow(47, 50, 10);
  coinRow(47, 50, 9);
  brick(52, 7);
  brick(53, 7);
  brick(54, 7);
  koopas.push({ x: 51 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  coinArc(57, 11);

  // Beat 4: Stone staircase up and down, goombas below
  for (let i = 0; i < 4; i++) {
    for (let y = GROUND_ROW - 1; y >= GROUND_ROW - 1 - i; y--) stone(63 + i, y);
  }
  stone(67, GROUND_ROW - 1);
  stone(67, GROUND_ROW - 2);
  stone(67, GROUND_ROW - 3);
  stone(67, GROUND_ROW - 4);
  for (let i = 0; i < 4; i++) {
    for (let y = GROUND_ROW - 1; y >= GROUND_ROW - 1 - (3 - i); y--) stone(68 + i, y);
  }
  goombas.push({ x: 61 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  koopas.push({ x: 60 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  coinArc(73, 10);

  // Beat 5: Low brick ceiling with hidden coin bonus
  brickRow(77, 85, 5, false);
  brickRow(77, 85, 9);
  qblock(80, 9, 'coin');
  qblock(82, 9, 'coin');
  coinRow(78, 84, 13);
  goombas.push({ x: 79 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  goombas.push({ x: 86 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  coinArc(91, 11);

  // Beat 6: Elevated platforms, second mushroom, shell-kick opportunity
  brickRow(95, 99, 9);
  brickRow(102, 106, 7);
  qblock(98, 9, 'coin');
  qblock(104, 3, 'mushroom');
  coinRow(95, 99, 8);
  coinRow(102, 106, 6);
  koopas.push({ x: 108 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  goombas.push({ x: 110 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  goombas.push({ x: 112 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  coinArc(115, 10);

  // Beat 7: Twin pipes and brick bridge
  pipe(121, 2);
  pipe(128, 3);
  brickRow(133, 137, 10);
  qblock(135, 10, 'coin');
  coinRow(133, 137, 9);
  goombas.push({ x: 124 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  koopas.push({ x: 140 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  koopas.push({ x: 144 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });

  // Beat 8: Pre-castle gauntlet
  brickRow(154, 157, 9);
  brickRow(160, 163, 7);
  coinRow(154, 157, 8);
  coinRow(160, 163, 6);
  goombas.push({ x: 156 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  goombas.push({ x: 160 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  koopas.push({ x: 164 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });

  // Beat 9: Grand staircase before the flagpole
  for (let i = 0; i < 8; i++) {
    for (let y = GROUND_ROW - 1; y >= GROUND_ROW - 1 - i; y--) {
      stone(169 + i, y);
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let y = GROUND_ROW - 1; y >= GROUND_ROW - 1 - (7 - i); y--) {
      stone(178 + i, y);
    }
  }
  coinRow(189, 193, 12);

  const flag = { x: 198 * TILE_SIZE + 8, y: GROUND_ROW * TILE_SIZE };
  const castle = { x: 205 * TILE_SIZE, y: GROUND_ROW * TILE_SIZE };

  // Scenery across the whole level
  for (let x = 6; x < LEVEL_COLS; x += 14) {
    clouds.push({ x: x * TILE_SIZE, y: (2 + ((x / 14) % 3)) * TILE_SIZE });
  }
  for (let x = 4; x < 198; x += 19) {
    bushes.push({ x: x * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  }
  for (let x = 9; x < 198; x += 31) {
    hills.push({ x: x * TILE_SIZE, y: GROUND_ROW * TILE_SIZE });
  }

  return {
    data,
    blocks,
    goombas,
    koopas,
    coins,
    clouds,
    bushes,
    hills,
    flag,
    castle,
    spawn: { x: 5 * TILE_SIZE, y: (GROUND_ROW - 1) * TILE_SIZE },
    width: LEVEL_COLS * TILE_SIZE,
    height: LEVEL_ROWS * TILE_SIZE,
  };
}
