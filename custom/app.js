const $ = (s) => document.querySelector(s);
const canvas = $('#canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const CORDS = ['#ff3ea5', '#c6f432', '#35d6e8', '#b8a1ff', '#ff8a1f', '#ffe53d'];
const METALS = { 실버: '#d7dde6', 핑크: '#ff77bd', 블루: '#58bfff', 라임: '#b6e62e' };
const TINTS = ['#ffffff', '#ff6fbb', '#6fdcff', '#c8f450', '#b9a4ff', '#ffa14a', '#ffe53d', '#55505f'];
const KNOT_INFO = {
  cobra: '납작하고 단단해요. 좌우를 번갈아 묶어 두 색이 사다리처럼 보여요. 난이도 ●●○',
  spiral: '같은 방향으로만 반복해 꽈배기처럼 돌아가요. 가늘고 경쾌해요. 난이도 ●○○',
  round: '고리에 끝을 통과시켜 알알이 뭉쳐요. 구슬처럼 통통해요. 난이도 ●○○',
};
const KNOTS = { cobra: '코브라', spiral: '나선', round: '외매듭' };
// anchor: 키링을 거는 위치 (이미지 정사각형 기준 0~1)
// anchor: 키링을 거는 위치 (이미지 정사각형 기준 0~1). 색은 바꾸지 않고 디자인을 고릅니다.
const DEVICES = {
  'bag-pink': { label: '핑크 에나멜', anchor: [0.11, 0.8] },
  'bag-chrome': { label: '크롬 모토', anchor: [0.12, 0.84] },
  'bag-denim': { label: '데님 스타', anchor: [0.16, 0.83] },
  'bag-leopard': { label: '핑크 레오파드', anchor: [0.11, 0.57] },
  'phone-pink': { label: '큐빅 폴더', anchor: [0.34, 0.51] },
  'phone-blue': { label: '클리어 슬라이드', anchor: [0.33, 0.14] },
  'phone-silver': { label: '스티커 폴더', anchor: [0.36, 0.5] },
  'phone-lime': { label: '라임 바폰', anchor: [0.33, 0.11] },
};
const PARTS = {
  'bead-donut-pink': ['#ff4fae', 'donut'], 'bead-blob-blue': ['#5ab8ff', 'blob'],
  'bead-star-lime': ['#b8ec2f', 'star'], 'bead-jelly-purple': ['#b38cff', 'blob'],
  'bead-chunk-orange': ['#ff9a2e', 'donut'], 'bead-dot-white': ['#fffaf0', 'blob'],
  'button-pink': ['#ff3ea5', 'button'], 'button-yellow': ['#ffd51f', 'button'],
  'charm-heart': ['#ff2f7d', 'heart'], 'charm-butterfly': ['#35d6e8', 'butterfly'],
};
const MAX_KNOTS = 8;
const MAX_BEADS = 7;
const STEPS = ['start', 'cord', 'knot', 'thread', 'attach', 'share'];
const LABELS = ['시작', '끈', '매듭', '끼우기', '달기', '공유'];

const state = {
  cord: CORDS[0], cord2: CORDS[1], metal: '실버', knot: 'cobra', knots: 0,
  beads: [], device: 'bag-pink', tint: '#ffffff', name: '', paper: 'pink', font: 'bubble', stickers: [],
};
let step = 'start';

/* ---------- 이미지: 없으면 코드로 그린 모양을 사용 ---------- */
const images = {};
const RECOLOR = { 'charm-heart': '#ff4fa8', 'charm-butterfly': '#58d8ff' }; // 은색으로 생성된 참에 색 입히기
function loadImage(key) {
  const img = new Image();
  img.onload = () => { images[key] = trim(img); if (RECOLOR[key]) images[key] = tinted(key, RECOLOR[key]); refreshThumbs(); };
  img.src = `../assets/${key}.png`;
}
// 투명 여백을 잘라 크기를 맞춥니다.
function trim(img) {
  const c = document.createElement('canvas');
  const scale = Math.min(1, 700 / Math.max(img.width, img.height));
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, c.width, c.height);
  const data = x.getImageData(0, 0, c.width, c.height).data;
  let l = c.width, t = c.height, r = 0, b = 0;
  for (let j = 0; j < c.height; j++) {
    for (let i = 0; i < c.width; i++) {
      if (data[(j * c.width + i) * 4 + 3] > 24) {
        l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j);
      }
    }
  }
  if (r <= l || b <= t) return c;
  const out = document.createElement('canvas');
  out.width = r - l + 1;
  out.height = b - t + 1;
  out.getContext('2d').drawImage(c, l, t, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
[...Object.keys(PARTS), ...Object.keys(DEVICES), 'carabiner'].forEach(loadImage);

/* ---------- 실사 끈·매듭: 빨강/파랑 원본 사진을 고른 두 색으로 바꿉니다 ---------- */
const ROPE_WIDTH = { cobra: 62, spiral: 40, round: 46 }; // 화면에서의 매듭 폭
const ropes = {};
const ropeCache = new Map();
['cord', 'knot-cobra', 'knot-spiral', 'knot-round'].forEach((key) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = Math.round(img.width / 2);
    c.height = Math.round(img.height / 2);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, c.width, c.height);
    const data = x.getImageData(0, 0, c.width, c.height);
    // 주변의 번진 빛(반투명)을 걷어냅니다.
    for (let i = 3; i < data.data.length; i += 4) data.data[i] = Math.max(0, Math.min(255, (data.data[i] - 200) * 5));
    x.putImageData(data, 0, 0);
    ropes[key] = trim(c);
    ropeCache.clear();
  };
  img.src = `../assets/${key}.png`;
});

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function rope(key, first, second = first) {
  const img = ropes[key];
  if (!img) return null;
  const id = key + first + second;
  if (!ropeCache.has(id)) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const data = x.getImageData(0, 0, c.width, c.height);
    const d = data.data;
    const a = rgb(first);
    const b = rgb(second);
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const color = d[i] >= d[i + 2] ? a : b;
      const shade = Math.min(1.1, Math.max(d[i], d[i + 2]) / 215);
      const shine = Math.min(d[i], d[i + 1], d[i + 2]) * 0.7;
      for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, color[k] * shade + shine);
    }
    x.putImageData(data, 0, 0);
    ropeCache.set(id, c);
  }
  return ropeCache.get(id);
}

// 세로 끈을 늘이지 않고 이어 붙입니다.
function cordLine(g, x, y0, y1, color, width = 11) {
  const img = rope('cord', color);
  if (!img) return strand(g, () => { g.moveTo(x, y0); g.lineTo(x, y1); }, color, width - 1);
  const tile = (img.height * width) / img.width;
  for (let y = y0; y < y1; y += tile) {
    const h = Math.min(tile, y1 - y);
    g.drawImage(img, 0, 0, img.width, (img.height * h) / tile, x - width / 2, y, width, h);
  }
}

function knotsHeight() {
  const img = ropes[`knot-${state.knot}`];
  if (!img) return state.knots * 28;
  return ((img.height * ROPE_WIDTH[state.knot]) / img.width) * (state.knots / MAX_KNOTS);
}

function drawKnots(g, y) {
  if (!state.knots) return;
  const img = rope(`knot-${state.knot}`, state.cord, state.cord2);
  if (!img) {
    for (let i = 0; i < state.knots; i++) knot(g, y + i * 28, i);
    return;
  }
  const width = ROPE_WIDTH[state.knot];
  g.drawImage(img, 0, 0, img.width, (img.height * state.knots) / MAX_KNOTS, -width / 2, y, width, knotsHeight());
}

var tintCache = new Map();
function tinted(key, color) {
  const img = images[key];
  if (!img || color === '#ffffff') return img;
  const id = key + color;
  if (!tintCache.has(id)) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(img, 0, 0);
    tintCache.set(id, c);
  }
  return tintCache.get(id);
}

/* ---------- 그리기 ---------- */
function fit(g, img, cx, cy, size) {
  const s = size / Math.max(img.width, img.height);
  g.drawImage(img, cx - (img.width * s) / 2, cy - (img.height * s) / 2, img.width * s, img.height * s);
}

function drawPart(g, key, cx, cy, size) {
  if (images[key]) return fit(g, images[key], cx, cy, size);
  const [color, shape] = PARTS[key];
  const r = size / 2.2;
  g.save();
  g.translate(cx, cy);
  g.fillStyle = color;
  g.strokeStyle = '#17151f';
  g.lineWidth = Math.max(2, size / 30);
  g.beginPath();
  if (shape === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const d = i % 2 ? r * 0.55 : r * 1.1;
      g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
  } else if (shape === 'heart') {
    g.moveTo(0, r);
    g.bezierCurveTo(-r * 1.7, 0, -r * 0.8, -r * 1.4, 0, -r * 0.45);
    g.bezierCurveTo(r * 0.8, -r * 1.4, r * 1.7, 0, 0, r);
  } else if (shape === 'butterfly') {
    for (const [x, y, rr] of [[-0.55, -0.35, 0.6], [0.55, -0.35, 0.6], [-0.4, 0.45, 0.45], [0.4, 0.45, 0.45]]) {
      g.moveTo(x * r + rr * r, y * r);
      g.arc(x * r, y * r, rr * r, 0, Math.PI * 2);
    }
  } else {
    g.ellipse(0, 0, r * 1.1, r * 0.9, 0.2, 0, Math.PI * 2);
  }
  g.closePath();
  g.fill();
  g.stroke();
  if (shape === 'donut' || shape === 'button' || shape === 'blob') {
    g.fillStyle = '#17151f';
    const holes = shape === 'button' ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, 0]];
    for (const [x, y] of holes) {
      g.beginPath();
      g.arc(x * r * 0.18, y * r * 0.18, r * (shape === 'button' ? 0.1 : 0.2), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = '#ffffffaa';
  g.beginPath();
  g.ellipse(-r * 0.4, -r * 0.45, r * 0.2, r * 0.12, -0.6, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function strand(g, path, color, width = 15) {
  g.lineCap = 'round';
  for (const [w, c, dash] of [[width + 2, '#0000004d', []], [width, color, []], [width * 0.55, '#ffffff22', []], [width * 0.55, '#00000026', [3, 5]], [width / 5, '#ffffff66', [3, 5]]]) {
    g.beginPath();
    path();
    g.setLineDash(dash);
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke();
  }
  g.setLineDash([]);
}

function knot(g, y, i) {
  const left = i % 2 === 0;
  const a = left ? state.cord : state.cord2;
  const b = left ? state.cord2 : state.cord;
  if (state.knot === 'round') {
    strand(g, () => g.ellipse(0, y + 15, 17, 12, left ? 0.5 : -0.5, 0, Math.PI * 2), a, 12);
    return;
  }
  const lean = state.knot === 'spiral' ? 11 : left ? 5 : -5;
  strand(g, () => { g.moveTo(-24, y + 15 - lean); g.quadraticCurveTo(0, y + 34, 24, y + 15 + lean); }, b);
  strand(g, () => { g.moveTo(-24, y + 15 + lean); g.quadraticCurveTo(0, y - 4, 24, y + 15 - lean); }, a);
}

// 고리(0,0)에서 아래로 늘어지는 키링. 전체 길이를 돌려줍니다.
function keyringLength() {
  const cordEnd = 88 + knotsHeight();
  return cordEnd + Math.max(150, state.beads.length * 62 + 50) + 40;
}

function drawKeyring(g) {
  const len = keyringLength();
  const knotsEnd = 82 + knotsHeight();
  cordLine(g, -7, 66, len - 32, state.cord);
  cordLine(g, 7, 66, len - 32, state.cord2);
  strand(g, () => g.ellipse(0, 76, 14, 9, 0, 0, Math.PI * 2), state.cord, 10);
  drawKnots(g, 80);
  state.beads.forEach((key, i) => drawPart(g, key, 0, knotsEnd + 46 + i * 62, 82));
  strand(g, () => g.ellipse(0, len - 30, 15, 12, 0, 0, Math.PI * 2), state.cord, 12);
  strand(g, () => { g.moveTo(-4, len - 20); g.quadraticCurveTo(-18, len, -14, len + 16); }, state.cord, 8);
  strand(g, () => { g.moveTo(4, len - 20); g.quadraticCurveTo(18, len, 14, len + 16); }, state.cord2, 8);

  const metal = METALS[state.metal];
  if (images.carabiner) {
    fit(g, tinted('carabiner', metal), 0, 32, 90);
  } else {
    for (const [w, c] of [[14, '#17151f'], [9, metal]]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.roundRect(-19, 0, 38, 68, 19);
      g.stroke();
    }
  }
}

function drawDevice(g, box) {
  const { x, y, size } = box;
  const img = images[state.device];
  if (img) return fit(g, img, x + size / 2, y + size / 2, size);
  g.save();
  g.translate(x, y);
  g.scale(size / 100, size / 100);
  g.fillStyle = '#ff8fcb';
  g.strokeStyle = '#17151f';
  g.lineWidth = 0.9;
  const box2 = (bx, by, w, h, r) => { g.beginPath(); g.roundRect(bx, by, w, h, r); g.fill(); g.stroke(); };
  if (state.device.startsWith('bag')) {
    g.beginPath();
    g.ellipse(50, 42, state.device === 'bag-tote' ? 18 : 30, 28, 0, Math.PI, 0);
    g.lineWidth = 4;
    g.stroke();
    g.lineWidth = 0.9;
    box2(12, 38, 76, 44, state.device === 'bag-tote' ? 8 : 22);
  } else {
    box2(30, 4, 40, 92, 10);
    g.fillStyle = '#17151f';
    box2(35, 12, 30, 34, 3);
  }
  g.restore();
}

/* ---------- 흔들림 ---------- */
let angle = 0;
let speed = 0;
const kick = (v) => { if (!reduced) speed = Math.max(-0.12, Math.min(0.12, speed + v)); };

let view = { x: W / 2, y: 30, scale: 1 };
function render(loop = true) {
  ctx.clearRect(0, 0, W, H);
  const finished = ['share', 'gift'].includes(step);
  if (finished) drawPaper(ctx, state.paper);
  speed += -angle * 0.012;
  speed *= 0.975;
  angle += speed;

  const len = keyringLength() + 30;
  // 완성 화면은 위아래에 여백을 두고 가방·폰과 키링을 안쪽에 담습니다.
  const inset = finished ? 0.8 : 1;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(inset, inset);
  ctx.translate(-W / 2, -H / 2);
  if (['attach', 'share', 'gift'].includes(step)) {
    const box = { x: 100, y: 0, size: 500 };
    drawDevice(ctx, box);
    const [ax, ay] = DEVICES[state.device].anchor;
    const x = box.x + box.size * ax;
    const y = box.y + box.size * ay;
    view = { x, y, scale: Math.min(0.95, (H - y - 20) / len) };
  } else {
    const scale = Math.min(1.35, (H - 90) / len);
    view = { x: W / 2, y: (H - len * scale) / 2 - 15, scale };
  }
  ctx.save();
  ctx.translate(view.x, view.y);
  ctx.rotate(angle);
  ctx.scale(view.scale, view.scale);
  drawKeyring(ctx);
  ctx.restore();
  ctx.restore();

  if (finished) {
    if (state.name) drawTag(ctx, state.name, state.font, W / 2 + (view.x - W / 2) * inset + 50);
    drawStickers(ctx, state.stickers);
  }
  if (loop) requestAnimationFrame(() => render());
}
render.once = () => render(false);

/* ---------- 입력 ---------- */
let last = null;
let travel = 0;
let direction = 1;
// 화면 좌표를 캔버스 좌표로 (object-fit: contain 여백 계산)
function canvasPoint(e) {
  const box = canvas.getBoundingClientRect();
  const k = Math.min(box.width / W, box.height / H);
  return [(e.clientX - box.left - (box.width - W * k) / 2) / k, (e.clientY - box.top - (box.height - H * k) / 2) / k];
}
let held = null; // 끌고 있는 스티커
const release = () => { last = null; held = null; };
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  if (step === 'share') {
    const [x, y] = canvasPoint(e);
    const i = stickerAt(state.stickers, x, y);
    if (i >= 0) {
      const sticker = state.stickers[i];
      held = { sticker, dx: sticker[1] - x, dy: sticker[2] - y };
      return;
    }
  }
  last = e.clientX;
  travel = 0;
});
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointermove', (e) => {
  if (held) {
    const [x, y] = canvasPoint(e);
    held.sticker[1] = Math.round(Math.max(20, Math.min(W - 20, x + held.dx)));
    held.sticker[2] = Math.round(Math.max(20, Math.min(H - 20, y + held.dy)));
    return;
  }
  if (last === null) return;
  const dx = e.clientX - last;
  last = e.clientX;
  kick(-dx * 0.0006);
  if (step !== 'knot') return;
  if (dx * direction > 0) travel += Math.abs(dx);
  if (travel > 70) {
    travel = 0;
    direction *= -1;
    addKnot();
  }
});

function addKnot() {
  if (state.knots >= MAX_KNOTS) return;
  state.knots++;
  kick(state.knots % 2 ? 0.03 : -0.03);
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(15);
  update();
}
function addBead(key) {
  if (state.beads.length >= MAX_BEADS) return;
  state.beads.push(key);
  kick(0.04);
  update();
}

/* ---------- 화면 ---------- */
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const toggle = (label, pressed, onclick, cls = 'chip', color) => {
  const b = el('button', { type: 'button', className: cls, onclick: () => { onclick(); update(); } });
  b.setAttribute('aria-pressed', pressed);
  if (color) { b.style.background = color; b.setAttribute('aria-label', label); } else b.textContent = label;
  return b;
};
const swatches = (title, colors, current, set) => [
  el('h2', { textContent: title }),
  el('div', { className: 'row' }, ...colors.map((c) => toggle(`${title} ${c}`, c === current, () => set(c), 'swatch', c))),
];

const thumbs = new Map();
function partButton(key) {
  const c = el('canvas', { width: 100, height: 100 });
  drawPart(c.getContext('2d'), key, 50, 50, 84);
  thumbs.set(key, c);
  const b = el('button', { type: 'button', className: 'part', onclick: () => addBead(key) }, c);
  b.setAttribute('aria-label', `${key} 끼우기`);
  b.disabled = state.beads.length >= MAX_BEADS;
  return b;
}
function refreshThumbs() {
  for (const [key, c] of thumbs) {
    const g = c.getContext('2d');
    g.clearRect(0, 0, 100, 100);
    drawPart(g, key, 50, 50, 84);
  }
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
function randomize() {
  Object.assign(state, {
    cord: pick(CORDS), cord2: pick(CORDS), metal: pick(Object.keys(METALS)), knot: pick(Object.keys(KNOTS)),
    knots: 3 + Math.floor(Math.random() * 4), beads: Array.from({ length: 4 }, () => pick(Object.keys(PARTS))),
    device: pick(Object.keys(DEVICES)),
  });
  kick(0.1);
}

const screens = {
  start: () => ['내 손으로 엮는\nY2K 키링', '끈을 매듭짓고, 구슬과 단추를 끼워서 가방이나 폰에 달랑!', [
    el('button', { type: 'button', className: 'btn', textContent: '✦ 랜덤으로 뚝딱', onclick: () => { randomize(); go('attach'); } }),
  ]],
  cord: () => ['끈부터 골라볼까?', '두 가지 색을 섞어 보세요.', [
    ...swatches('첫 번째 끈', CORDS, state.cord, (c) => (state.cord = c)),
    ...swatches('두 번째 끈', CORDS, state.cord2, (c) => (state.cord2 = c)),
    el('h2', { textContent: '고리 색' }),
    el('div', { className: 'row' }, ...Object.keys(METALS).map((m) => toggle(m, m === state.metal, () => (state.metal = m)))),
  ]],
  knot: () => ['좌우로 당겨서 매듭!', `왼쪽, 오른쪽 번갈아 드래그하면 한 칸씩 묶여요. (${state.knots}/${MAX_KNOTS})`, [
    el('div', { className: 'row' }, ...Object.entries(KNOTS).map(([k, label]) => toggle(label, k === state.knot, () => (state.knot = k)))),
    el('p', { className: 'knot-info', textContent: KNOT_INFO[state.knot] }),
    el('h2', { textContent: '드래그가 어렵다면' }),
    el('div', { className: 'row' },
      el('button', { type: 'button', className: 'chip', textContent: '한 칸 묶기', onclick: () => addKnot() }),
      el('button', { type: 'button', className: 'chip', textContent: '한 칸 풀기', onclick: () => { state.knots = Math.max(0, state.knots - 1); update(); } })),
  ]],
  thread: () => ['구슬이랑 단추를\n쏙쏙 끼워봐', `누른 순서대로 끈에 끼워져요. (${state.beads.length}/${MAX_BEADS})`, [
    el('div', { className: 'parts' }, ...Object.keys(PARTS).map(partButton)),
    el('h2', { textContent: '고치기' }),
    el('div', { className: 'row' },
      el('button', { type: 'button', className: 'chip', textContent: '마지막 빼기', onclick: () => { state.beads.pop(); update(); } }),
      el('button', { type: 'button', className: 'chip', textContent: '순서 뒤집기', onclick: () => { state.beads.reverse(); kick(0.05); update(); } })),
  ]],
  attach: () => ['어디에 달까?', '마음에 드는 가방이나 폰 디자인을 골라보세요. 키링을 밀면 흔들려요.', [
    el('h2', { textContent: '가방' }), designGrid('bag'),
    el('h2', { textContent: '폰' }), designGrid('phone'),
  ]],
  share: () => ['달랑 완성! ✦', '모눈종이를 고르고, 스티커와 이름표로 꾸며 보세요.', shareControls()],
  gift: () => ['키링이 도착했어 ♥', '친구가 엮은 키링이에요. 밀어서 흔들어 보세요.', [
    el('button', { type: 'button', className: 'btn', textContent: '나도 만들기', onclick: () => { history.replaceState(null, '', location.pathname); state.name = ''; state.stickers = []; state.knots = 0; state.beads = []; go('cord'); } }),
  ]],
};

function addToCart(event) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem('dallang-cart') ?? '[]'); } catch {}
  const { cord, cord2, knot, knots, beads } = state;
  list.push({ id: `custom-${Date.now()}`, qty: 1, custom: { cord, cord2, knot, knots, beads: [...beads] } });
  localStorage.setItem('dallang-cart', JSON.stringify(list));
  event.target.textContent = '담았어요 ✓';
  event.target.disabled = true;
}

function designGrid(kind) {
  return el('div', { className: 'designs' }, ...Object.entries(DEVICES).filter(([k]) => k.startsWith(kind)).map(([k, d]) => {
    const img = el('img', { src: `../assets/${k}.png`, alt: '' });
    const button = el('button', { type: 'button', className: 'design', onclick: () => { state.device = k; kick(0.06); update(); } }, img, el('span', { textContent: d.label }));
    button.setAttribute('aria-pressed', k === state.device);
    return button;
  }));
}

function addSticker(key) {
  if (state.stickers.length >= MAX_STICKERS) return;
  const [x, y] = SPOTS[state.stickers.length % SPOTS.length];
  state.stickers.push([key, x, y]);
  update();
}

function stickerButton(key) {
  const c = el('canvas', { width: 100, height: 100 });
  c.dataset.sticker = key;
  if (STICKERS[key].img) c.dataset.img = STICKERS[key].img;
  paintThumb(c, key);
  const b = el('button', { type: 'button', className: 'sticker-btn', onclick: () => addSticker(key) }, c);
  b.setAttribute('aria-label', `${STICKERS[key].label} 스티커 붙이기`);
  b.disabled = state.stickers.length >= MAX_STICKERS;
  return b;
}

// 다운로드가 막힌 환경용: 완성 이미지를 크게 띄워 길게 눌러 저장하게 합니다.
function showSaveSheet(src) {
  document.querySelector('.save-sheet')?.remove();
  const close = () => {
    sheet.remove();
    if (src.startsWith('blob:')) URL.revokeObjectURL(src);
  };
  const sheet = el('div', { className: 'save-sheet', role: 'dialog' },
    el('div', { className: 'save-card' },
      el('img', { src, alt: '완성한 달랑 키링' }),
      el('p', { textContent: '이미지를 길게 눌러 “사진에 저장”을 선택하세요.' }),
      el('button', { type: 'button', className: 'btn', textContent: '닫기', onclick: close })));
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', '이미지 저장');
  sheet.onclick = (e) => { if (e.target === sheet) close(); };
  document.body.append(sheet);
}

function shareControls() {
  const loadFont = () => document.fonts.load(`${FONTS[state.font].weight} 40px ${FONTS[state.font].family}`, state.name || '달랑');
  const input = el('input', { type: 'text', maxLength: 16, value: state.name, placeholder: '이름표 문구 (16자)' });
  input.setAttribute('aria-label', '이름표 문구');
  input.style.fontFamily = `${FONTS[state.font].family}, sans-serif`;
  input.oninput = () => { state.name = input.value; loadFont(); };
  loadFont();
  const status = el('small', { textContent: '꾸민 내용과 문구는 선물 링크에 담겨요. 개인정보는 쓰지 마세요.' });
  // 모바일 저장: iOS 사파리와 앱 안 브라우저(카톡·인스타 등)는 <a download>를 무시해요.
  // 1) 공유 시트(“이미지 저장”) → 2) 일반 다운로드 → 3) 이미지를 띄워 길게 눌러 저장, 순서로 시도합니다.
  const save = async () => {
    await loadFont().catch(() => {});
    angle = speed = 0; // 저장할 때는 키링을 똑바로 세웁니다.
    render.once();
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png'));
    if (!blob) return showSaveSheet(canvas.toDataURL('image/png'));
    const file = new File([blob], 'dallang.png', { type: 'image/png' });
    const mobile = matchMedia('(pointer: coarse)').matches;
    if (mobile && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: '달랑 키링' });
        status.textContent = '공유 창에서 “이미지 저장”을 누르면 사진첩에 저장돼요.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return; // 사용자가 공유 창을 닫음
      }
    }
    const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\/|Claude/i.test(navigator.userAgent);
    const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (mobile && (inApp || iOS)) return showSaveSheet(URL.createObjectURL(blob));
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: 'dallang.png' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  const copy = async () => {
    const url = `${location.origin}${location.pathname}#${encodeURIComponent(JSON.stringify(state))}`;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = '링크를 복사했어요!';
    } catch {
      location.hash = url.split('#')[1];
      status.textContent = '복사가 막혔어요. 주소창의 링크를 복사해 주세요.';
    }
  };
  const cartButton = el('button', { type: 'button', className: 'btn', textContent: '내 키링 장바구니 담기', onclick: addToCart });
  const remove = el('button', { type: 'button', className: 'chip', textContent: '마지막 떼기', onclick: () => { state.stickers.pop(); update(); } });
  const clear = el('button', { type: 'button', className: 'chip', textContent: '모두 떼기', onclick: () => { state.stickers = []; update(); } });
  remove.disabled = clear.disabled = !state.stickers.length;
  return [
    el('h2', { textContent: '모눈종이' }),
    el('div', { className: 'row' }, ...Object.entries(PAPERS).map(([k, p]) => toggle(p.label, k === state.paper, () => (state.paper = k)))),
    el('h2', { textContent: `스티커 (${state.stickers.length}/${MAX_STICKERS}) · 붙인 뒤 끌어서 옮겨요` }),
    el('div', { className: 'sticker-list' }, ...Object.keys(STICKERS).map(stickerButton)),
    el('div', { className: 'row' }, remove, clear),
    el('h2', { textContent: '이름표' }),
    el('div', { className: 'name-field' }, input),
    el('div', { className: 'row' }, ...Object.entries(FONTS).map(([k, f]) => {
      const b = toggle(f.label, k === state.font, () => (state.font = k));
      b.style.fontFamily = `${f.family}, sans-serif`;
      return b;
    })),
    el('div', { className: 'row share-actions' },
      el('button', { type: 'button', className: 'btn', textContent: '이미지 저장', onclick: save }),
      el('button', { type: 'button', className: 'btn ghost', textContent: '선물 링크 복사', onclick: copy })),
    status,
    el('div', { className: 'row share-actions' }, cartButton, el('a', { className: 'btn ghost', href: '../index.html#cart', textContent: '장바구니 보기' })),
  ];
}
function update() {
  const [title, desc, controls] = screens[step]();
  document.body.dataset.step = step;
  $('#title').textContent = title;
  $('#title').style.whiteSpace = 'pre-line';
  $('#desc').textContent = desc;
  $('#controls').replaceChildren(...controls);

  const index = STEPS.indexOf(step);
  $('#progress').replaceChildren(...LABELS.map((label, i) => el('li', { textContent: label, className: i === index ? 'on' : '' })));
  $('#progress').hidden = step === 'gift';
  $('#back').hidden = index <= 0;
  $('#next').hidden = step === 'share' || step === 'gift';
  $('#next').textContent = step === 'start' ? '만들기 시작' : '다음';
  $('#next').disabled = (step === 'knot' && state.knots < 2) || (step === 'thread' && state.beads.length < 1);
  $('#hint').textContent = {
    knot: state.knots < 2 ? '← 드래그 → (2칸 이상)' : state.knots === MAX_KNOTS ? '꽉 묶었어요!' : '좋아, 더 묶어볼까?',
    thread: state.beads.length ? '' : '오른쪽 부품을 눌러보세요',
    attach: '키링을 좌우로 밀어보세요',
  }[step] ?? '';
}

function go(name) {
  if (!Object.hasOwn(screens, name)) return;
  step = name;
  kick(0.07);
  update();
}
$('#next').onclick = () => {
  // 시작 화면의 예시를 비우고 처음부터 만듭니다.
  if (step === 'start') { state.knots = 0; state.beads = []; }
  go(STEPS[STEPS.indexOf(step) + 1]);
};
$('#back').onclick = () => go(STEPS[STEPS.indexOf(step) - 1]);

/* ---------- 선물 링크 ---------- */
function restore() {
  if (!location.hash) return false;
  try {
    const d = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    const own = (o, k) => Object.hasOwn(o, k);
    Object.assign(state, {
      cord: CORDS.includes(d.cord) ? d.cord : state.cord,
      cord2: CORDS.includes(d.cord2) ? d.cord2 : state.cord2,
      metal: own(METALS, d.metal) ? d.metal : state.metal,
      knot: own(KNOTS, d.knot) ? d.knot : state.knot,
      knots: Math.max(0, Math.min(MAX_KNOTS, Math.floor(d.knots) || 0)),
      beads: Array.isArray(d.beads) ? d.beads.filter((k) => own(PARTS, k)).slice(0, MAX_BEADS) : [],
      device: own(DEVICES, d.device) ? d.device : state.device,
      tint: TINTS.includes(d.tint) ? d.tint : state.tint,
      name: String(d.name ?? '').slice(0, 16),
      paper: own(PAPERS, d.paper) ? d.paper : 'pink',
      font: own(FONTS, d.font) ? d.font : 'bubble',
      stickers: (Array.isArray(d.stickers) ? d.stickers : [])
        .filter((s) => Array.isArray(s) && own(STICKERS, s[0]) && Number.isFinite(s[1]) && Number.isFinite(s[2]))
        .slice(0, MAX_STICKERS)
        .map(([k, x, y]) => [k, Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))]),
    });
    return true;
  } catch {
    return false;
  }
}

// 시작 화면에는 예시 키링을 보여줍니다.
const demo = () => Object.assign(state, { knots: 4, beads: ['bead-donut-pink', 'button-yellow', 'bead-star-lime', 'charm-heart'] });
if (restore()) {
  step = 'gift';
  document.fonts.load(`40px ${FONTS[state.font].family}`, state.name || '달랑');
} else demo();
addEventListener('hashchange', () => { if (restore()) go('gift'); });
update();
kick(0.08);
render();
