// 완성 화면 꾸미기: 모눈종이 배경, Y2K 스티커, 반짝이 이름표
const PAPERS = {
  pink: { label: '핑크 모눈', bg: '#fff0f8', line: '#ff9ad0' },
  blue: { label: '하늘 모눈', bg: '#ecf7ff', line: '#8ccbf5' },
  lime: { label: '라임 모눈', bg: '#f8ffe0', line: '#b9dc4a' },
};
const FONTS = {
  bubble: { label: '통통', family: '"Bagel Fat One"', weight: 400 },
  round: { label: '동글', family: '"Jua"', weight: 400 },
  pen: { label: '손글씨', family: '"Gaegu"', weight: 700 },
};
// img: 사진 스티커, 나머지는 직접 그립니다.
const STICKERS = {
  star: { label: '크롬 별', img: 'star' },
  heart: { label: '젤리 하트', img: 'heart' },
  butterfly: { label: '나비', img: 'charm-butterfly' },
  limestar: { label: '라임 별', img: 'bead-star-lime' },
  button: { label: '단추', img: 'button-pink' },
  love: { label: '<333', text: '<333', color: '#ff2f9e' },
  cute: { label: 'so cute!', text: 'so cute!', color: '#7d52e8' },
  new: { label: '달랑 NEW', burst: ['달랑', 'NEW!'] },
  smile: { label: '스마일', smile: true },
  sparkle: { label: '반짝이', sparkle: true },
};
const MAX_STICKERS = 20;
const SPOTS = [[105, 125], [595, 135], [610, 380], [90, 430], [585, 585], [100, 660], [360, 90], [470, 250], [250, 735], [620, 250]];

const decoImages = {};
['star', 'heart', 'charm-butterfly', 'bead-star-lime', 'button-pink'].forEach((name) => {
  const img = new Image();
  img.onload = () => {
    decoImages[name] = img;
    document.querySelectorAll(`canvas[data-img="${name}"]`).forEach((c) => paintThumb(c, c.dataset.sticker));
  };
  img.src = `../assets/${name}.png`;
});

function sparklePath(g, x, y, r) {
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.quadraticCurveTo(x, y, x, y + r);
  g.quadraticCurveTo(x, y, x - r, y);
  g.quadraticCurveTo(x, y, x, y - r);
  g.closePath();
}

function drawPaper(g, key) {
  const p = PAPERS[key] ?? PAPERS.pink;
  const { width: w, height: h } = g.canvas;
  g.save();
  g.fillStyle = p.bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = p.line;
  for (let i = 0, x = 14; x < w; x += 28, i++) {
    g.globalAlpha = i % 5 ? 0.3 : 0.65;
    g.fillStyle = p.line;
    g.fillRect(x, 0, i % 5 ? 1 : 2, h);
  }
  for (let i = 0, y = 14; y < h; y += 28, i++) {
    g.globalAlpha = i % 5 ? 0.3 : 0.65;
    g.fillRect(0, y, w, i % 5 ? 1 : 2);
  }
  g.globalAlpha = 1;
  // 모서리 마스킹 테이프
  for (const [x, y, a] of [[40, 30, -0.7], [w - 40, 30, 0.7]]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#ffffffc8';
    g.fillRect(-62, -17, 124, 34);
    g.fillStyle = `${p.line}88`;
    for (let k = -56; k < 56; k += 22) g.fillRect(k, -17, 11, 34);
    g.restore();
  }
  g.restore();
}

function drawSticker(g, key, x, y, size = 110, turn = 0) {
  const s = STICKERS[key];
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.shadowColor = '#5a104355';
  g.shadowBlur = size / 12;
  g.shadowOffsetY = size / 20;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const r = size / 2;
  if (s.img) {
    const img = decoImages[s.img];
    if (img) {
      const k = size / Math.max(img.width, img.height);
      g.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
    }
  } else if (s.text) {
    g.font = `900 ${size * 0.3}px Impact, "Arial Black", sans-serif`;
    const w = g.measureText(s.text).width + size * 0.3;
    g.fillStyle = '#fff';
    g.beginPath();
    g.roundRect(-w / 2, -size * 0.24, w, size * 0.48, size * 0.24);
    g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = s.color;
    g.beginPath();
    g.roundRect(-w / 2 + 5, -size * 0.24 + 5, w - 10, size * 0.48 - 10, size * 0.2);
    g.fill();
    g.fillStyle = '#fff';
    g.fillText(s.text, 0, 2);
  } else if (s.burst) {
    g.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const d = i % 2 ? r * 0.76 : r;
      g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    g.closePath();
    g.fillStyle = '#ffe53d';
    g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = '#3a0a2b';
    g.font = `900 ${size * 0.2}px "Malgun Gothic", sans-serif`;
    s.burst.forEach((line, i) => g.fillText(line, 0, (i - 0.5) * size * 0.22));
  } else if (s.smile) {
    g.beginPath();
    g.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    g.fillStyle = '#fff';
    g.fill();
    g.shadowColor = 'transparent';
    g.beginPath();
    g.arc(0, 0, r * 0.74, 0, Math.PI * 2);
    g.fillStyle = '#ffd92e';
    g.fill();
    g.fillStyle = g.strokeStyle = '#3a0a2b';
    for (const dx of [-0.24, 0.24]) {
      g.beginPath();
      g.ellipse(dx * r, -r * 0.16, r * 0.08, r * 0.14, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.lineWidth = size / 20;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, 0, r * 0.42, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
  } else {
    for (const [dx, dy, k, color] of [[-0.1, 0.05, 0.9, '#fff'], [0.55, -0.5, 0.42, '#ff6fc0'], [0.45, 0.55, 0.3, '#7ad8ff']]) {
      sparklePath(g, dx * r, dy * r, k * r);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = '#ff2f9e';
      g.lineWidth = 2;
      g.stroke();
    }
  }
  g.restore();
}

const stickerTurn = (i) => ((((i * 47) % 30) - 15) * Math.PI) / 180;
function drawStickers(g, list) {
  list.forEach(([key, x, y], i) => drawSticker(g, key, x, y, 112, stickerTurn(i)));
}
// 맨 위 스티커부터 눌렀는지 확인합니다.
function stickerAt(list, x, y) {
  for (let i = list.length - 1; i >= 0; i--) if (Math.hypot(list[i][1] - x, list[i][2] - y) < 58) return i;
  return -1;
}

// 반짝이 테두리 이름표 (오른쪽 아래)
function drawTag(g, name, fontKey, minX = 0) {
  const f = FONTS[fontKey] ?? FONTS.bubble;
  const { width: W, height: H } = g.canvas;
  g.save();
  let size = 46;
  const set = () => (g.font = `${f.weight} ${size}px ${f.family}, "Malgun Gothic", sans-serif`);
  set();
  const room = Math.min(376, W - 34 - minX) - 76; // 키링을 가리지 않는 폭
  while (g.measureText(name).width > room && size > 18) { size -= 2; set(); }
  const w = Math.max(190, g.measureText(name).width + 76);
  const h = 94;
  const x = W - w - 34;
  const y = H - h - 40;
  const frame = g.createLinearGradient(x, y, x + w, y + h);
  ['#ff3ea5', '#ffd6f0', '#b8a1ff', '#e8fbff', '#35d6e8', '#ff8fd0'].forEach((c, i) => frame.addColorStop(i / 5, c));
  g.shadowColor = '#ff2f9e80';
  g.shadowBlur = 18;
  g.shadowOffsetY = 6;
  g.fillStyle = frame;
  g.beginPath();
  g.roundRect(x, y, w, h, h / 2);
  g.fill();
  g.shadowColor = 'transparent';
  g.lineWidth = 3;
  g.strokeStyle = '#fff';
  g.stroke();
  // 테두리의 글리터 알갱이 (위치는 항상 같게)
  g.save();
  g.clip();
  for (let i = 0; i < 90; i++) {
    g.fillStyle = i % 3 ? '#ffffffd0' : '#fff6a8';
    g.beginPath();
    g.arc(x + ((i * 73) % 101) / 101 * w, y + ((i * 41) % 53) / 53 * h, 0.8 + (i % 4) * 0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(x + 12, y + 12, w - 24, h - 24, (h - 24) / 2);
  g.fill();
  const ink = g.createLinearGradient(0, y + 20, 0, y + h - 20);
  ink.addColorStop(0, '#ff4fae');
  ink.addColorStop(1, '#b0106c');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = ink;
  g.fillText(name, x + w / 2, y + h / 2 + 3);
  for (const [dx, dy, r] of [[8, 4, 20], [w - 6, 12, 13], [w - 30, h - 2, 17], [26, h + 2, 10]]) {
    sparklePath(g, x + dx, y + dy, r);
    g.fillStyle = '#fff';
    g.fill();
    g.strokeStyle = '#ff2f9e';
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
}

function paintThumb(canvas, key) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  const wide = STICKERS[key].text;
  drawSticker(g, key, 50, 50, wide ? (key === 'cute' ? 66 : 92) : 82);
}
