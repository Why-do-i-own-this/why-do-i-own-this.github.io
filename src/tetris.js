// Tetris: 10x20 board, 7-bag randomizer, ghost piece, hard drop, levels.

const COLS = 10;
const ROWS = 20;
const CELL = 24;

const cv = document.getElementById('tetris');
const ctx = cv.getContext('2d');
const nextCv = document.getElementById('t-next');
const nctx = nextCv.getContext('2d');
const scoreEl = document.getElementById('t-score');
const linesEl = document.getElementById('t-lines');
const msgEl = document.getElementById('tetris-msg');
const startBtn = document.getElementById('t-start');
const pauseBtn = document.getElementById('t-pause');

// monochrome palette: whites and grays, rare pale-blue hints
const PALETTE = {
  I: '#e8ecf4',
  O: '#cdd4e0',
  T: '#b8c2d6',
  S: '#d5dce8',
  Z: '#a8b3c8',
  J: '#c3cbdb',
  L: '#98a4bc'
};
const BLUE_HINT = '#9db8e8';

const SHAPES = {
  I: [[0, 1], [1, 1], [2, 1], [3, 1]],
  O: [[1, 0], [2, 0], [1, 1], [2, 1]],
  T: [[1, 0], [0, 1], [1, 1], [2, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]],
  J: [[0, 0], [0, 1], [1, 1], [2, 1]],
  L: [[2, 0], [0, 1], [1, 1], [2, 1]]
};

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

let board = emptyBoard();
let cur = null;
let nextType = null;
let bag = [];
let score = 0;
let lines = 0;
let level = 1;
let running = false;
let paused = false;
let over = false;
let dropTimer = 0;
let lastTime = 0;
let raf = null;

function takeFromBag() {
  if (bag.length === 0) {
    bag = Object.keys(SHAPES);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }
  return bag.pop();
}

function spawn() {
  const type = nextType ?? takeFromBag();
  nextType = takeFromBag();
  cur = {
    type,
    cells: SHAPES[type].map(([x, y]) => ({ x, y })),
    x: 3,
    y: -1
  };
  if (collides(cur.x, cur.y, cur.cells)) {
    gameOverState();
  }
  drawNext();
}

function collides(px, py, cells) {
  for (const c of cells) {
    const x = px + c.x;
    const y = py + c.y;
    if (x < 0 || x >= COLS || y >= ROWS) return true;
    if (y >= 0 && board[y][x]) return true;
  }
  return false;
}

function cellsAt(px, py, cells) {
  return cells.map(([x, y]) => ({ x: px + x, y: py + y }));
}

function rotate() {
  // rotate 90deg around the piece's local center
  const rotated = cur.cells.map(([x, y], ) => [0, 0]);
  rotated.forEach((_, i) => {
    rotated[i] = [cur.cells[i].y, -cur.cells[i].x];
  });
  // normalize so min is 0
  const minX = Math.min(...rotated.map(c => c[0]));
  const minY = Math.min(...rotated.map(c => c[1]));
  const norm = rotated.map(([x, y]) => [x - minX, y - minY]);

  for (const kick of [0, -1, 1, -2, 2]) {
    if (!collides(cur.x + kick, cur.y, norm)) {
      cur.cells = norm.map(([x, y]) => ({ x, y }));
      cur.x += kick;
      return;
    }
  }
}

function merge() {
  for (const c of cur.cells) {
    const x = cur.x + c.x;
    const y = cur.y + c.y;
    if (y >= 0) board[y][x] = cur.type;
  }
}

function clearLines() {
  let cleared = 0;
  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(Boolean)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(null));
      cleared++;
      y++;
    }
  }
  if (cleared > 0) {
    lines += cleared;
    score += [0, 100, 300, 500, 800][cleared] * level;
    level = Math.floor(lines / 10) + 1;
    updateStats();
  }
}

function dropDistance() {
  let d = 0;
  while (!collides(cur.x, cur.y + d + 1, cur.cells)) d++;
  return d;
}

function lock() {
  merge();
  clearLines();
  spawn();
}

function move(dx) {
  if (!running || paused || over || !cur) return;
  if (!collides(cur.x + dx, cur.y, cur.cells)) cur.x += dx;
}

function softDrop() {
  if (!running || paused || over || !cur) return;
  if (!collides(cur.x, cur.y + 1, cur.cells)) {
    cur.y++;
    score += 1;
    updateStats();
  }
}

function hardDrop() {
  if (!running || paused || over || !cur) return;
  score += dropDistance() * 2;
  cur.y += dropDistance();
  updateStats();
  lock();
}

function updateStats() {
  scoreEl.textContent = score;
  linesEl.textContent = lines;
}

function drawCell(c2d, x, y, size, color, alpha = 1) {
  c2d.globalAlpha = alpha;
  c2d.fillStyle = color;
  c2d.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  c2d.globalAlpha = alpha * 0.35;
  c2d.strokeStyle = 'rgba(255,255,255,0.8)';
  c2d.strokeRect(x * size + 2.5, y * size + 2.5, size - 5, size - 5);
  c2d.globalAlpha = 1;
}

function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(4,5,10,0.9)';
  ctx.fillRect(0, 0, cv.width, cv.height);

  // subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  for (let x = 1; x < COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL, 0);
    ctx.lineTo(x * CELL, ROWS * CELL);
    ctx.stroke();
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL);
    ctx.lineTo(COLS * CELL, y * CELL);
    ctx.stroke();
  }

  // settled blocks
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (board[y][x]) drawCell(ctx, x, y, CELL, PALETTE[board[y][x]]);
    }
  }

  if (cur && running && !over) {
    // ghost outline at the landing spot
    const gd = dropDistance();
    for (const c of cur.cells) {
      const gx = cur.x + c.x;
      const gy = cur.y + c.y + gd;
      if (gy >= 0) {
        ctx.strokeStyle = 'rgba(200,214,240,0.3)';
        ctx.strokeRect(gx * CELL + 2, gy * CELL + 2, CELL - 4, CELL - 4);
      }
    }
    // active piece
    for (const c of cur.cells) {
      const px = cur.x + c.x;
      const py = cur.y + c.y;
      if (py >= 0) drawCell(ctx, px, py, CELL, PALETTE[cur.type]);
    }
  }

  if (over) {
    ctx.fillStyle = 'rgba(3,4,8,0.78)';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#eef1f8';
    ctx.font = '600 20px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game over', cv.width / 2, cv.height / 2 - 10);
    ctx.fillStyle = '#aeb6c9';
    ctx.font = '14px -apple-system, sans-serif';
    ctx.fillText(`Score ${score}`, cv.width / 2, cv.height / 2 + 18);
  }

  if (paused && !over) {
    ctx.fillStyle = 'rgba(3,4,8,0.78)';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#eef1f8';
    ctx.font = '600 20px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', cv.width / 2, cv.height / 2);
  }
}

function drawNext() {
  nctx.clearRect(0, 0, nextCv.width, nextCv.height);
  if (!nextType) return;
  const cells = SHAPES[nextType];
  const size = 16;
  const offX = 1.4, offY = 0.6;
  for (const [x, y] of cells) {
    nctx.fillStyle = PALETTE[nextType];
    nctx.fillRect((x + offX) * size, (y + offY) * size, size - 2, size - 2);
  }
}

function speedForLevel() {
  return Math.max(90, 620 - (level - 1) * 55);
}

function tick(t) {
  raf = requestAnimationFrame(tick);
  const dt = t - lastTime;
  lastTime = t;

  if (running && !paused && !over && cur) {
    dropTimer += dt;
    if (dropTimer > speedForLevel()) {
      dropTimer = 0;
      if (!collides(cur.x, cur.y + 1, cur.cells)) {
        cur.y++;
      } else {
        lock();
      }
    }
  }
  draw();
}

function start() {
  board = emptyBoard();
  score = 0;
  lines = 0;
  level = 1;
  bag = [];
  nextType = null;
  over = false;
  paused = false;
  running = true;
  dropTimer = 0;
  spawn();
  updateStats();
  msgEl.textContent = '';
  startBtn.textContent = 'Restart';
  pauseBtn.disabled = false;
}

function gameOverState() {
  running = false;
  over = true;
  cur = null;
  msgEl.textContent = 'Game over — press Restart';
  pauseBtn.disabled = true;
}

startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', () => {
  if (!running || over) return;
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
});

document.addEventListener('keydown', (e) => {
  if (!running || paused || over) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
  switch (e.key) {
    case 'ArrowLeft': move(-1); break;
    case 'ArrowRight': move(1); break;
    case 'ArrowDown': softDrop(); break;
    case 'ArrowUp': rotate(); break;
    case ' ': hardDrop(); break;
  }
});

// touch controls: tap zones left/right rotate/move, swipe down drops
let tStartX = 0, tStartY = 0, tTime = 0;
cv.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  tStartX = t.clientX;
  tStartY = t.clientY;
  tTime = Date.now();
}, { passive: true });
cv.addEventListener('touchend', (e) => {
  if (!running || paused || over || !cur) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - tStartX;
  const dy = t.clientY - tStartY;
  const dt = Date.now() - tTime;
  if (Math.abs(dx) < 24 && Math.abs(dy) < 24 && dt < 300) {
    rotate();
  } else if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? 1 : -1);
  } else if (dy > 40) {
    hardDrop();
  }
});

// piece buttons so the game is playable by tapping the buttons too
document.getElementById('t-start').textContent = 'Start';
pauseBtn.disabled = true;

updateStats();
draw();
raf = requestAnimationFrame(tick);
