const view = document.querySelector('#view');
const won = (n) => `${n.toLocaleString('ko-KR')}원`;
const asset = (name) => `assets/${name}.png`;
const PART_RECOLOR = { 'charm-heart': '#ff4fa8', 'charm-butterfly': '#58d8ff' };

/* ---------- 키링 그리기 (부품 사진 조합) ---------- */
const cache = new Map();
function load(name) {
  if (!cache.has(name)) {
    cache.set(name, new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(trim(img));
      img.onerror = () => resolve(null);
      img.src = asset(name);
    }));
  }
  return cache.get(name);
}
function canvasOf(w, h) {
  return Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
}
function trim(img) {
  const k = Math.min(1, 700 / Math.max(img.width, img.height));
  const c = canvasOf(img.width * k, img.height * k);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, c.width, c.height);
  const data = x.getImageData(0, 0, c.width, c.height);
  let l = c.width, t = c.height, r = 0, b = 0;
  for (let i = 3, p = 0; i < data.data.length; i += 4, p++) {
    if (data.data[i] > 200) {
      const px = p % c.width, py = Math.floor(p / c.width);
      l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py);
    } else if (data.data[i] < 40) data.data[i] = 0;
  }
  x.putImageData(data, 0, 0);
  if (r <= l || b <= t) return c;
  const out = canvasOf(r - l + 1, b - t + 1);
  out.getContext('2d').drawImage(c, l, t, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
function tint(img, color) {
  if (!img || !color || color === '#ffffff') return img;
  const c = canvasOf(img.width, img.height);
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(img, 0, 0);
  return c;
}
// 빨강/파랑 원본 끈 사진을 두 가지 색으로 바꿉니다.
function dye(img, first, second = first) {
  if (!img) return null;
  const c = canvasOf(img.width, img.height);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const data = x.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  const colors = [first, second].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const color = colors[d[i] >= d[i + 2] ? 0 : 1];
    const shade = Math.min(1.1, Math.max(d[i], d[i + 2]) / 215);
    const shine = Math.min(d[i], d[i + 1], d[i + 2]) * 0.7;
    for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, color[k] * shade + shine);
  }
  x.putImageData(data, 0, 0);
  return c;
}

async function drawKeyring(canvas, look) {
  const beads = look.beads ?? [];
  const [cord, knot, ring, ...parts] = await Promise.all([
    load('cord'), load(`knot-${look.knot}`), load('carabiner'), ...beads.map(load),
  ]);
  const width = { cobra: 62, spiral: 40, round: 46 }[look.knot];
  const knotH = knot ? ((knot.height * width) / knot.width) * (look.knots / 8) : 0;
  const length = 100 + knotH + Math.max(60, beads.length * 62 + 30);
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.save();
  const scale = (canvas.height - 24) / length;
  g.translate(canvas.width / 2, 12);
  g.scale(scale, scale);
  [[-7, look.cord], [7, look.cord2]].forEach(([x, color]) => {
    const img = dye(cord, color);
    if (!img) return;
    const tile = (img.height * 11) / img.width;
    for (let y = 66; y < length; y += tile) {
      const h = Math.min(tile, length - y);
      g.drawImage(img, 0, 0, img.width, (img.height * h) / tile, x - 5.5, y, 11, h);
    }
  });
  const knots = dye(knot, look.cord, look.cord2);
  if (knots && look.knots) g.drawImage(knots, 0, 0, knots.width, (knots.height * look.knots) / 8, -width / 2, 80, width, knotH);
  const fit = (img, cy, size) => {
    if (!img) return;
    const s = size / Math.max(img.width, img.height);
    g.drawImage(img, (-img.width * s) / 2, cy - (img.height * s) / 2, img.width * s, img.height * s);
  };
  parts.forEach((img, i) => fit(tint(img, PART_RECOLOR[beads[i]]), 126 + knotH + i * 62, 82));
  fit(ring, 40, 92);
  g.restore();
}

/* ---------- 상품 그림 ---------- */
async function paint(canvas) {
  const product = PRODUCTS.find((p) => p.id === canvas.dataset.id);
  const look = product?.look ?? (canvas.dataset.look ? JSON.parse(canvas.dataset.look) : null);
  if (look) return drawKeyring(canvas, look);
  const raw = await load(canvas.dataset.design ?? product.img);
  const img = tint(raw, PART_RECOLOR[product.img]);
  if (!img) return;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  const s = Math.min(canvas.width / img.width, canvas.height / img.height) * 0.82;
  g.drawImage(img, (canvas.width - img.width * s) / 2, (canvas.height - img.height * s) / 2, img.width * s, img.height * s);
}
const art = (p, size = 480) => `<canvas data-id="${p.id}" width="${size}" height="${size * 1.2}" role="img" aria-label="${p.name}"></canvas>`;
const card = (p) => `
  <a class="card" href="#product/${p.id}" data-reveal>
    <div class="thumb" style="background-color:${p.bg}">${art(p)}</div>
    <span>${p.cat}</span><h3>${p.name}</h3><p>${won(p.price)}</p>
  </a>`;
const photo = (name, alt, cls = '') => `<figure class="photo ${cls}" data-reveal><img src="${asset(name)}" alt="${alt}" onerror="this.remove()"></figure>`;

/* ---------- 장바구니 ---------- */
const KEY = 'dallang-cart';
function readCart() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((i) => i.custom || PRODUCTS.some((p) => p.id === i.id)) : [];
  } catch {
    return [];
  }
}
function writeCart(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
  document.querySelector('#count').textContent = list.reduce((n, i) => n + i.qty, 0);
}
function add(id) {
  const list = readCart();
  const found = list.find((i) => i.id === id && !i.custom);
  if (found) found.qty++;
  else list.push({ id, qty: 1 });
  writeCart(list);
}
const HEX = /^#[0-9a-f]{6}$/i;
// 저장된 커스텀 조합은 확인한 값만 사용합니다.
const safeLook = (c) => ({
  cord: HEX.test(c.cord) ? c.cord : '#ff3ea5',
  cord2: HEX.test(c.cord2) ? c.cord2 : '#c6f432',
  knot: ['cobra', 'spiral', 'round'].includes(c.knot) ? c.knot : 'cobra',
  knots: Math.max(0, Math.min(8, Math.floor(c.knots) || 0)),
  beads: (Array.isArray(c.beads) ? c.beads : []).filter((b) => /^(bead|button|charm)-[a-z-]+$/.test(b)).slice(0, 7),
});
const CUSTOM_PRICE = 22000;

/* ---------- 화면 ---------- */
const pages = {
  home: () => `
    <section class="poster">
      <img class="spill" src="${asset('spill')}" alt="" onerror="this.remove()">
      <span class="puff" style="left:6%;top:16%">Y2K DIY</span>
      <span class="puff lilac" style="right:7%;top:24%;animation-delay:-1s">KNOT &amp; BEAD</span>
      <span class="puff blue" style="left:9%;top:44%;animation-delay:-2s">CUSTOM</span>
      <span class="puff" style="right:10%;top:50%;animation-delay:-3s">SINCE 2004</span>
      <img class="float" src="${asset('star')}" alt="" style="width:13vw;min-width:70px;left:2%;top:26%" onerror="this.remove()">
      <img class="float" src="${asset('star')}" alt="" style="width:9vw;min-width:52px;right:3%;top:7%;animation-delay:-2s" onerror="this.remove()">
      <img class="float" src="${asset('heart')}" alt="" style="width:9vw;min-width:54px;right:4%;bottom:24%;animation-delay:-1s" onerror="this.remove()">
      <img class="float" src="${asset('heart')}" alt="" style="width:6vw;min-width:40px;left:7%;bottom:18%;animation-delay:-3s" onerror="this.remove()">
      ${[['18%', '9%', 40], ['78%', '34%', 26], ['30%', '58%', 30], ['70%', '66%', 44], ['88%', '56%', 20], ['12%', '70%', 22]].map(([x, y, s], i) => `<i class="spark" style="left:${x};top:${y};--s:${s}px;animation-delay:-${i * 0.4}s"></i>`).join('')}
      <h1><img src="${asset('wordmark')}" alt="dallang" onerror="this.src='logo/main.svg';this.className='fallback'"></h1>
      <p class="sub">서랍 속 2004년을, 달랑</p>
      <p class="actions"><a class="btn" href="custom/index.html">직접 엮기 ✦</a><a class="btn alt" href="#about">이야기 보기</a></p>
    </section>
    <p class="strip">DALLANG ONLINE POP-UP · VIRTUAL STORE</p>
    <div class="ticker" aria-hidden="true"><span>${'knot ✦ bead ✦ dallang ♥ '.repeat(12)}</span></div>
    <section class="wrap">
      <h2 data-reveal>방금 서랍에서 꺼낸 것</h2>
      <div class="grid">${PRODUCTS.slice(0, 4).map(card).join('')}</div>
    </section>
    <section class="denim" style="background-image:url('${asset('denim')}')">
      <a class="pet" href="custom/index.html" data-reveal aria-label="CUSTOM 체험 시작">
        <img src="${asset('pet')}" alt="" onerror="this.remove()">
        <span class="screen">dallang<br>play me!<b>♥♥♥</b></span>
      </a>
      <div data-reveal><span class="puff">PRESS START</span><h2 style="margin-top:18px">네 키링을<br>키워봐</h2><p>끈 고르기, 매듭, 끼우기, 달기. 2분이면 완성.</p><p style="margin-top:20px"><a class="btn" href="custom/index.html">CUSTOM 시작</a></p></div>
      <img class="patch" src="${asset('patches')}" alt="" onerror="this.remove()">
    </section>
    <section class="album">
      <p class="over">THE VIRTUAL COLLECTION BY DALLANG:</p>
      <h2 data-reveal>EVERY DRAWER<br><span>★ HAS A STAR ★</span></h2>
      <div class="charms">
        <img src="${asset('starchain')}" alt="별 참을 단 키링" onerror="this.remove()">
        <img src="${asset('cluster')}" alt="체인에 참을 가득 단 맥시멀 키링" onerror="this.remove()">
      </div>
      <ol class="tracks">${PRODUCTS.slice(0, 6).map((p) => `<li><a href="#product/${p.id}">${p.name}</a></li>`).join('')}</ol>
    </section>
    <section class="diary">
      ${[['8%', '12%'], ['86%', '10%'], ['14%', '72%'], ['80%', '76%']].map(([x, y], i) => `<i class="paperstar" style="left:${x};top:${y};rotate:${i * 23}deg"></i>`).join('')}
      <img class="gems g1" src="${asset('gems')}" alt="" onerror="this.remove()">
      <img class="gems g2" src="${asset('gems')}" alt="" onerror="this.remove()">
      <h2 class="cut" aria-label="DEAR DRAWER">${['DEAR', 'DRAWER'].map((w) => `<span>${[...w].map((c, i) => `<b style="rotate:${((i * 37) % 11) - 5}deg">${c}</b>`).join('')}</span>`).join('')}</h2>
      <p data-reveal>버리지 못한 것들을 하나씩 꺼내 붙인 다이어리처럼,<br>키링도 마음대로 붙이고 끼워요.</p>
      <img class="materials" data-reveal src="${asset('materials')}" alt="여러 재료로 만든 DALLANG 글자" onerror="this.remove()">
    </section>
    <section class="chat">
      <h2 data-reveal>New message ✉</h2>
      <ol>
        <li data-reveal>너 그 키링 어디서 샀어??</li>
        <li class="me" data-reveal>산 거 아니고 내가 엮음 ㅎ</li>
        <li data-reveal>헐 나도 해볼래</li>
        <li class="me" data-reveal>링크 보낼게, 달랑 ♥</li>
      </ol>
    </section>
    <section class="pack">
      <div class="pouch" data-reveal>
        <img class="base" src="${asset('pouch')}" alt="핑크 글리터 파우치 패키지 시안" onerror="this.remove()">
        <div class="label oval">CERTIFIED DALLANG<br>DRAWER POCKET<i></i></div>
        <div class="label card2">daily dose of knots<img src="logo/main-small.svg" alt="dallang">stay bright, tie it tight</div>
        <div class="label heart">knot<br>your<br>drawer</div>
      </div>
      <div data-reveal><span class="puff lilac">PACKAGE</span><h2 style="margin-top:18px">서랍 포켓<br>키트</h2><p>DIY 키트를 담는 글리터 PVC 파우치 시안이에요.</p><ul><li>파라코드 2줄과 카라비너</li><li>구슬, 단추, 참 6개</li><li>스티커와 원형 배지</li></ul><a class="btn" href="#shop/DIY%20KIT">키트 보기</a></div>
    </section>
    <section class="mix">
      <img class="disc" src="${asset('cd')}" alt="스티커를 붙인 CD" onerror="this.remove()">
      <div data-reveal><span class="puff blue">MIXTAPE VOL.01</span><h2 style="margin-top:18px">drawer<br>2004</h2><p>화보는 LOOKBOOK에서 이어져요.</p><p style="margin-top:18px"><a class="btn alt" href="#lookbook">LOOKBOOK</a></p>
        <div class="stickers"><span>&lt;333*</span><span>달랑 M3!</span><span>KNOT-0H!</span><span>so cute!</span><span>I ♥ BEADS</span></div></div>
    </section>`,

  about: () => `
    <section class="chapter c1">
      <div><p class="eyebrow">CHAPTER 01</p><h1 data-reveal>서랍을 열었더니<br>2004년이 있었다</h1>
      <p data-reveal>엉킨 끈, 배터리가 나간 폴더폰, 한 짝만 남은 구슬. 버리지 못한 것들에는 그때의 취향이 그대로 남아 있었어요.</p></div>
      ${photo('drawer', '끈과 구슬, 폴더폰이 가득한 서랍')}
    </section>
    <section class="chapter c2">
      ${photo('hands', '파라코드를 매듭짓는 손')}
      <div><p class="eyebrow">CHAPTER 02</p><h2 data-reveal>매듭은<br>기억을 묶는 방식</h2>
      <p data-reveal>왼쪽, 오른쪽, 다시 왼쪽. 쉬는 시간 책상 밑에서 하던 그 손놀림을 다시 꺼냅니다.</p></div>
    </section>
    <section class="chapter c3">
      <div><p class="eyebrow">CHAPTER 03</p><h2 data-reveal>하나씩 끼우면<br>내가 보인다</h2>
      <p data-reveal>똑같은 구슬은 없어요. 순서 하나만 바꿔도 전혀 다른 키링이 됩니다.</p></div>
      <div class="floating" data-reveal><canvas data-id="aqua-mail" width="300" height="640" class="swing"></canvas><canvas data-id="orange-crush" width="300" height="640" class="swing late"></canvas></div>
    </section>
    <section class="chapter c4">
      ${photo('street', '키링을 단 실버 숄더백을 멘 사람')}
      <div><p class="eyebrow">CHAPTER 04</p><h2 data-reveal>그리고,<br>달랑</h2>
      <p data-reveal>가방에 걸고 걸으면 흔들려요. 서랍 속에만 있던 취향이 다시 밖으로 나옵니다.</p>
      <p data-reveal><a class="btn" href="custom/index.html">내 이야기 엮기</a></p></div>
    </section>
    <section class="identity wrap">
      <h2 data-reveal>BRAND IDENTITY</h2>
      <div class="id-grid">
        <div data-reveal><img class="id-logo" src="logo/main.svg" alt="dallang 메인 로고"><small>한 줄의 끈으로 쓴 글자. 두 l이 매듭 고리가 돼요.</small></div><div data-reveal><img class="id-logo" src="logo/badge.svg" alt="dallang 원형 배지"><small>스티커와 태그에 쓰는 서브 로고.</small></div><div data-reveal><img class="id-logo" src="logo/stacked.svg" alt="dallang 2단 로고"><small>정사각 공간용 2단 조합.</small></div><div data-reveal><img class="id-logo" src="logo/app-icon.svg" alt="dallang 심볼 아이콘"><small>두 매듭 고리 심볼.</small></div>
        <div data-reveal><div class="chips">${['#ff3ea5', '#c6f432', '#35d6e8', '#b8a1ff', '#ffe53d', '#17151f'].map((c) => `<span style="background:${c}">${c}</span>`).join('')}</div><small>서랍 속 문구류에서 가져온 팝 컬러.</small></div>
        <div data-reveal><p class="voice">"하나 더 끼워볼까?"</p><small>말투는 친구처럼 짧게.</small></div>
        <div data-reveal><div class="tag"><img src="logo/main-small.svg" alt="dallang"><span>handmade in your drawer</span><span>No. 2004</span></div><small>패키지 태그 시안.</small></div>
      </div>
    </section>`,

  shop: (cat = 'ALL') => {
    const cats = ['ALL', 'SAMPLE', 'DIY KIT', 'PARTS', 'BAG'];
    const now = cats.includes(cat) ? cat : 'ALL';
    return `<section class="wrap"><h1>SHOP</h1>
      <div class="filters">${cats.map((c) => `<a class="chip ${c === now ? 'on' : ''}" href="#shop/${encodeURIComponent(c)}">${c}</a>`).join('')}</div>
      <div class="grid">${PRODUCTS.filter((p) => now === 'ALL' || p.cat === now).map(card).join('')}</div></section>`;
  },

  product: (id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return pages.shop();
    return `<section class="wrap detail">
      <div class="thumb big" style="background-color:${p.bg}">${art(p, 700)}</div>
      <div>
        <p class="eyebrow">${p.cat}</p><h1>${p.name}</h1><p class="price">${won(p.price)}</p><p>${p.desc}</p>
        ${p.designs ? `<div class="filters" aria-label="디자인 선택">${p.designs.map((d, i) => `<button class="design" data-design="${d}" aria-label="디자인 ${i + 1}" aria-pressed="${i === 0}"><img src="${asset(d)}" alt=""></button>`).join('')}</div>` : ''}
        <p><button class="btn" data-add="${p.id}">장바구니 담기</button> <a class="btn alt" href="custom/index.html">직접 만들기</a></p>
        <ul class="info"><li>손으로 엮어 매듭 모양이 조금씩 달라요 (가상 설정)</li><li>작은 부품은 어린이 손에 닿지 않게</li><li>가상 상품이라 실제 배송은 없어요</li></ul>
      </div>
    </section>
    <section class="wrap"><h2>같이 달면 예쁜 것</h2><div class="grid">${PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4).map(card).join('')}</div></section>`;
  },

  lookbook: () => lookbookPage(),

  cart: () => {
    const list = readCart();
    if (!list.length) return `<section class="wrap empty"><h1>서랍이 비었어요</h1><p><a class="btn" href="#shop">채우러 가기</a></p></section>`;
    let total = 0;
    const rows = list.map((item, i) => {
      const p = PRODUCTS.find((x) => x.id === item.id);
      const price = item.custom ? CUSTOM_PRICE : p.price;
      total += price * item.qty;
      const picture = item.custom
        ? `<canvas data-look='${JSON.stringify(safeLook(item.custom))}' width="200" height="240"></canvas>`
        : art(p, 200);
      return `<li><div class="thumb" style="background-color:${item.custom ? '#b8a1ff' : p.bg}">${picture}</div>
        <div><h3>${item.custom ? '내가 만든 키링' : p.name}</h3><p>${won(price)}</p></div>
        <div class="qty"><button data-qty="${i}" data-by="-1" aria-label="하나 빼기">−</button><b>${Number(item.qty) || 1}</b><button data-qty="${i}" data-by="1" aria-label="하나 더">+</button></div></li>`;
    });
    return `<section class="wrap"><h1>CART</h1><ul class="cart">${rows.join('')}</ul>
      <p class="total">합계 <b>${won(total)}</b></p><button class="btn" data-order>가상 주문하기</button></section>`;
  },

  done: () => `<section class="wrap empty"><h1>달랑! 주문 완료 ✦</h1><p>가상 주문이라 결제와 배송은 없어요.</p><p><a class="btn" href="#home">처음으로</a></p></section>`,
};

const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
}, { threshold: 0.12 });

function render(keepScroll) {
  const [name, arg] = location.hash.slice(1).split('/');
  const page = Object.hasOwn(pages, name) ? name : 'home';
  view.innerHTML = pages[page](arg && decodeURIComponent(arg));
  view.querySelectorAll('canvas').forEach(paint);
  if (page === 'lookbook') initLookbook(view);
  view.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${page}`));
  writeCart(readCart());
  if (!keepScroll) scrollTo(0, 0);
}

view.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.add) {
    add(button.dataset.add);
    button.textContent = '담았어요 ✓';
  } else if (button.dataset.design) {
    const canvas = view.querySelector('.thumb.big canvas');
    canvas.dataset.design = button.dataset.design;
    paint(canvas);
    view.querySelectorAll('.design').forEach((s) => s.setAttribute('aria-pressed', s === button));
  } else if (button.dataset.qty) {
    const list = readCart();
    const i = Number(button.dataset.qty);
    list[i].qty += Number(button.dataset.by);
    if (list[i].qty < 1) list.splice(i, 1);
    writeCart(list);
    render(true);
  } else if ('order' in button.dataset) {
    writeCart([]);
    location.hash = 'done';
  }
});

addEventListener('hashchange', () => render());
render();
