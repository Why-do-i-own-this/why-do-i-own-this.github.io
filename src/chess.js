import { Chess } from 'chess.js';

/* Unicode chess glyphs rendered with font-size tied to the square, not the viewport,
   and with a forced font stack so they don't fall back to emoji on some systems. */
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const movesEl = document.getElementById('moves');
const capByWhiteEl = document.getElementById('captured-by-white');
const capByBlackEl = document.getElementById('captured-by-black');
const newBtn = document.getElementById('new-game');
const undoBtn = document.getElementById('undo');
const promoEl = document.getElementById('promo');
const promoRow = document.getElementById('promo-row');

const game = new Chess();
let selected = null;
let legal = [];
let last = { from: null, to: null };
let pendingPromo = null;

function gameOver() {
  return game.isCheckmate() || game.isDraw() || game.isStalemate();
}

function render() {
  boardEl.innerHTML = '';
  const board = game.board();
  const inCheck = game.isCheck();

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cell = board[r][f];
      const square = 'abcdefgh'[f] + (8 - r);
      const sq = document.createElement('div');
      sq.className = 'sq ' + ((r + f) % 2 === 0 ? 'light' : 'dark');
      sq.dataset.square = square;

      if (last.from === square || last.to === square) sq.classList.add('last-move');
      if (selected === square) sq.classList.add('selected');

      const target = legal.find((m) => m.to === square);
      if (target) sq.classList.add(target.captured ? 'capture-target' : 'move-target');

      if (cell) {
        const piece = document.createElement('span');
        piece.className = 'piece ' + (cell.color === 'w' ? 'white-piece' : 'black-piece');
        piece.textContent = GLYPH[cell.type];
        sq.appendChild(piece);
        if (inCheck && cell.type === 'k' && cell.color === game.turn()) sq.classList.add('in-check');
      }

      sq.addEventListener('click', () => onSquare(square));
      sq.addEventListener('pointerdown', (e) => e.preventDefault());
      boardEl.appendChild(sq);
    }
  }
}

function updateStatus() {
  if (game.isCheckmate()) {
    statusEl.textContent = `Checkmate — ${game.turn() === 'w' ? 'Black' : 'White'} wins`;
  } else if (game.isStalemate()) {
    statusEl.textContent = 'Stalemate — draw';
  } else if (game.isInsufficientMaterial()) {
    statusEl.textContent = 'Insufficient material — draw';
  } else if (game.isDraw()) {
    statusEl.textContent = 'Draw';
  } else {
    const turn = game.turn() === 'w' ? 'White' : 'Black';
    statusEl.textContent = `${turn} to move${game.isCheck() ? ' — check' : ''}`;
  }
  undoBtn.disabled = game.history().length === 0;
}

function renderCaptured() {
  const history = game.history({ verbose: true });
  const byWhite = [];
  const byBlack = [];
  for (const m of history) {
    if (!m.captured) continue;
    const glyph = GLYPH[m.captured];
    (m.color === 'w' ? byWhite : byBlack).push(glyph);
  }
  capByWhiteEl.textContent = byWhite.join('');
  capByBlackEl.textContent = byBlack.join('');
}

function renderMoves() {
  const history = game.history();
  const rows = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push(`${i / 2 + 1}. ${history[i]}${history[i + 1] ? '  ' + history[i + 1] : ''}`);
  }
  movesEl.textContent = rows.join('\n');
  movesEl.scrollTop = movesEl.scrollHeight;
}

function refresh() {
  render();
  renderCaptured();
  renderMoves();
  updateStatus();
}

function makeMove(move) {
  game.move(move);
  last = { from: move.from, to: move.to };
  selected = null;
  legal = [];
  refresh();
}

function onSquare(square) {
  if (gameOver() || pendingPromo) return;

  const target = legal.find((m) => m.to === square);
  if (selected && target) {
    const options = game.moves({ square: selected, verbose: true }).filter((m) => m.to === square);
    if (options.length && options[0].promotion) {
      pendingPromo = { from: selected, to: square, color: game.turn() };
      showPromo();
      return;
    }
    makeMove({ from: selected, to: square });
    return;
  }

  const piece = game.get(square);
  if (piece && piece.color === game.turn()) {
    selected = square;
    legal = game.moves({ square, verbose: true });
  } else {
    selected = null;
    legal = [];
  }
  render();
}

function showPromo() {
  promoRow.innerHTML = '';
  for (const type of ['q', 'r', 'b', 'n']) {
    const btn = document.createElement('button');
    btn.className = 'promo-btn promo-' + pendingPromo.color;
    btn.textContent = GLYPH[type];
    btn.addEventListener('click', () => {
      const p = pendingPromo;
      pendingPromo = null;
      promoEl.classList.remove('open');
      makeMove({ from: p.from, to: p.to, promotion: type });
    });
    promoRow.appendChild(btn);
  }
  promoEl.classList.add('open');
}

promoEl.addEventListener('click', (e) => {
  if (e.target === promoEl) {
    pendingPromo = null;
    promoEl.classList.remove('open');
    selected = null;
    legal = [];
    render();
  }
});

newBtn.addEventListener('click', () => {
  game.reset();
  selected = null;
  legal = [];
  last = { from: null, to: null };
  refresh();
});

undoBtn.addEventListener('click', () => {
  if (game.history().length === 0) return;
  game.undo();
  const history = game.history({ verbose: true });
  const prev = history[history.length - 1];
  last = prev ? { from: prev.from, to: prev.to } : { from: null, to: null };
  selected = null;
  legal = [];
  refresh();
});

refresh();
