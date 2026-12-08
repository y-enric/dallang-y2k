// node build.mjs  →  로고 SVG 파일과 가이드 화면(index.html)을 만듭니다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const C = { ink: '#17151f', pink: '#ff3ea5', lime: '#c6f432', aqua: '#35d6e8', lilac: '#b8a1ff', yellow: '#ffe53d', white: '#ffffff', cream: '#fffdf0' };

// 소문자 한 획 경로 (x높이 105~195, 어센더 40, 디센더 255)
const bowl = 'M90 150a45 45 0 1 1-90 0a45 45 0 1 1 90 0';
const glyph = {
  d: `M90 40V195${bowl}`,
  a: `M90 105V195${bowl}`,
  n: 'M0 105V195M0 148C0 91 82 91 82 148V195',
  g: `M90 105V216C90 262 32 266 10 244${bowl}`,
  // 두 l: 좌우 대칭으로 곧게 선 매듭 고리 두 개
  ll: 'M8 195C8 150 54 112 54 68C54 24 0 24 0 68C0 112 46 150 46 195M96 195C96 150 142 112 142 68C142 24 88 24 88 68C88 112 134 150 134 195',
};
// 획과 획 사이를 눈에 고르게: 곧은-곧은 48, 둥근 획·고리 42~46
const WORD = [['d', 0], ['a', 132], ['ll', 266], ['a', 450], ['n', 588], ['g', 712]];
const DAL = [['d', 0], ['a', 132], ['ll', 266]]; // 0 ~ 408
const ANG = [['a', 0], ['n', 138], ['g', 262]]; // 0 ~ 352

const place = (list, x = 0, y = 0) => list.map(([k, gx]) => [glyph[k], x + gx, y]);
function cord(parts, { color = C.pink, edge = C.ink, width = 26, outline = 5, stitch = false } = {}) {
  const layer = (stroke, w, extra = '') =>
    `<g fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}>` +
    parts.map(([d, x, y]) => `<path transform="translate(${x} ${y})" d="${d}"/>`).join('') + '</g>';
  return (edge ? layer(edge, width + outline * 2) : '') + layer(color, width) +
    (stitch ? layer(C.white, width * 0.18, ' stroke-opacity=".55" stroke-dasharray="3 15"') : '');
}
const svg = (box, body, bg) => {
  const [x, y, w, h] = box.split(' ').map(Number);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${bg ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>`;
};
const text = (x, y, size, value, fill = C.ink, spacing = 0) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Malgun Gothic', Pretendard, sans-serif" font-weight="800" font-size="${size}" letter-spacing="${spacing}" fill="${fill}">${value}</text>`;

const WIDE = '-40 0 882 290';
const main = (o) => cord(place(WORD), o);
const lockup = (word, tag) => cord(place(WORD), word) + text(401, 340, 40, '달랑 · KNOT YOUR DRAWER', tag, 6);
const stacked = (o) => cord(place(DAL), o) + cord(place(ANG, 28, 205), o);
const symbol = (o) => cord([[glyph.ll, 0, 0]], o);

const badge = (ring, face, word, label) =>
  `<circle cx="300" cy="300" r="292" fill="${face}" stroke="${C.ink}" stroke-width="10"/>` +
  `<circle cx="300" cy="300" r="214" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>` +
  `<path id="top" fill="none" d="M52 300a248 248 0 0 1 496 0"/><path id="bottom" fill="none" d="M32 300a268 268 0 0 0 536 0"/>` +
  `<g font-family="Arial, sans-serif" font-weight="900" font-size="34" letter-spacing="7" fill="${label}">` +
  `<text><textPath href="#top" startOffset="50%" text-anchor="middle">HANDMADE IN YOUR DRAWER</textPath></text>` +
  `<text><textPath href="#bottom" startOffset="50%" text-anchor="middle">★ SINCE 2004 ★</textPath></text></g>` +
  `<g transform="translate(119 232) scale(0.452)">${cord(place(WORD), { color: ring, width: 28, outline: 6 })}</g>`;

const files = {
  'main': svg(WIDE, main()),
  'main-reverse': svg(WIDE, main({ color: C.lime, edge: null, stitch: false }), C.ink),
  'main-on-pink': svg(WIDE, main({ color: C.white }), C.pink),
  'main-mono': svg(WIDE, main({ color: C.ink, edge: null, stitch: false })),
  'main-small': svg(WIDE, main({ color: C.ink, edge: null, stitch: false, width: 21 })),
  'lockup': svg('-60 0 922 370', lockup({}, C.ink)),
  'stacked': svg('-50 0 508 500', stacked()),
  'symbol': svg('-41 3 224 224', symbol()),
  'app-icon': svg('-59 -13 260 260', `<rect x="-59" y="-13" width="260" height="260" rx="48" fill="${C.pink}"/>` + symbol({ color: C.white })),
  'favicon': svg('-41 6 224 224', `<rect x="-41" y="6" width="224" height="224" rx="40" fill="${C.ink}"/>` + symbol({ color: C.lime, edge: null, stitch: false, width: 22 })),
  'badge': svg('0 0 600 600', badge(C.pink, C.yellow, null, C.ink)),
};
for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, `${name}.svg`), content);

const box = (name, bg, label, cls = '') =>
  `<figure class="${cls}"><div style="background:${bg}"><img src="${name}.svg?v=${Date.now()}" alt="${label}"></div><figcaption>${label} · ${name}.svg</figcaption></figure>`;
const sizes = [['main', 240], ['main-small', 96], ['favicon', 32]];
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><script>if(location.hostname==='y-enric.github.io')location.replace('https://dallang-y2k.pages.dev'+location.pathname.replace(/^\\/dallang-y2k/,'')+location.search+location.hash);</script><meta name="viewport" content="width=device-width, initial-scale=1"><title>dallang 로고 시스템</title>
<meta name="description" content="달랑 DALLANG 로고 시스템 — 메인·서브 로고, 색상 버전과 크기 규칙을 한눈에 보는 브랜드 가이드입니다.">
<link rel="canonical" href="https://dallang-y2k.pages.dev/logo/">
<style>
*{margin:0;box-sizing:border-box}body{background:${C.cream};color:${C.ink};font:14px/1.5 "Malgun Gothic",system-ui,sans-serif;padding:20px}
h2{font-size:17px;margin:18px 0 8px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}figure{min-width:0}.w2{grid-column:span 2}
figure div{border:3px solid ${C.ink};border-radius:18px;height:200px;display:flex;align-items:center;justify-content:center;padding:18px;overflow:hidden}
img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}figcaption{font-size:12px;margin-top:4px}
.sizes{display:flex;gap:36px;align-items:flex-end;flex-wrap:wrap;background:#fff;border:3px solid ${C.ink};border-radius:18px;padding:20px}
@media(max-width:720px){.grid{grid-template-columns:1fr 1fr}}
</style></head><body>
<h2>01 메인 로고</h2><div class="grid">${box('main', C.yellow, '기본', 'w2')}${box('lockup', C.white, '슬로건 조합', 'w2')}</div>
<h2>02 서브 로고</h2><div class="grid">${box('stacked', C.aqua, '2단 조합')}${box('badge', C.white, '원형 배지')}${box('symbol', C.lime, '심볼')}${box('app-icon', C.white, '앱 아이콘')}</div>
<h2>03 색상 버전</h2><div class="grid">${box('main-reverse', C.ink, '어두운 배경')}${box('main-on-pink', C.pink, '핑크 배경')}${box('main-mono', C.white, '1도 인쇄')}${box('favicon', C.white, '파비콘')}</div>
<h2>04 크기 규칙: 240px 이상은 기본, 그보다 작으면 단순형, 40px 이하는 파비콘</h2>
<div class="sizes">${sizes.map(([n, w]) => `<figure><img src="${n}.svg" alt="" style="width:${w}px;height:auto"><figcaption>${w}px</figcaption></figure>`).join('')}</div>
</body></html>`);
console.log(`만든 파일: ${Object.keys(files).length}개`);
