// 매듭 가이드: 홈과 스토리에서 함께 씁니다.
(() => {
  const KNOT_GUIDE = [
    { knot: 'cobra', name: '코브라 매듭', en: 'COBRA', cord: '#ff3ea5', cord2: '#c6f432',
      feel: '납작하고 단단해요. 두 색이 사다리처럼 번갈아 보여요.',
      how: ['왼쪽 끈을 심지 위로 가로지르기', '오른쪽 끈을 뒤로 돌려 고리에 통과', '다음 칸은 좌우를 바꿔 반복'],
      level: 2, good: '두 가지 색을 또렷하게 보여주고 싶을 때' },
    { knot: 'spiral', name: '나선 매듭', en: 'SPIRAL', cord: '#35d6e8', cord2: '#ffe53d',
      feel: '꽈배기처럼 돌아가요. 가늘고 경쾌해 보여요.',
      how: ['한쪽 끈을 심지 위로 가로지르기', '반대쪽 끈을 뒤로 돌려 통과', '방향을 바꾸지 않고 계속 반복'],
      level: 1, good: '구슬을 많이 끼워도 답답하지 않게' },
    { knot: 'round', name: '외매듭', en: 'ROUND', cord: '#b8a1ff', cord2: '#ff8a1f',
      feel: '알알이 뭉친 모양이에요. 구슬을 이어 놓은 것처럼 통통해요.',
      how: ['두 끈을 함께 잡기', '고리를 만들어 끝을 통과', '간격을 붙여 가며 반복'],
      level: 1, good: '처음 엮을 때, 포인트를 주고 싶을 때' },
  ];

  window.knotGuideHTML = (no) => `
    <section class="sec knotguide">
      <div class="sec-head" data-reveal>
        <p class="sec-no"><b>${no}</b> KNOT GUIDE</p>
        <h2>매듭 3종<br>비교해 보기 ✦</h2>
        <p class="lead">같은 두 줄의 끈이라도 묶는 방향과 방식에 따라 전혀 다른 모양이 돼요. CUSTOM에서 세 가지 중에 골라 보세요.</p>
      </div>
      <div class="knots">${KNOT_GUIDE.map((k, i) => `
        <article data-reveal style="--tone:${k.cord};--tone2:${k.cord2}">
          <div class="win-bar"><span>♥ ${k.en.toLowerCase()}.knot</span><em>─ □ ×</em></div>
          <div class="knot-pic" data-index="${i}">
            <img class="deco d1" src="${asset('star')}" alt="">
            <img class="deco d2" src="${asset('heart')}" alt="">
            <i class="spark" style="left:18%;top:62%;--s:26px"></i><i class="spark" style="left:76%;top:30%;--s:34px;animation-delay:-1s"></i>
            <div class="knot-swing" role="img" aria-label="${k.name}이 묶이는 모습"></div>
            <b class="knot-count">0/8</b>
          </div>
          <div class="loading" aria-hidden="true"><span>TYING...</span><i>${'<u></u>'.repeat(8)}</i></div>
          <p class="knot-en">${k.en}</p>
          <h3>${k.name}</h3>
          <p>${k.feel}</p>
          <ol>${k.how.map((s) => `<li>${s}</li>`).join('')}</ol>
          <dl><dt>난이도</dt><dd class="level" aria-label="3점 중 ${k.level}점">${'♥'.repeat(k.level)}<s>${'♥'.repeat(3 - k.level)}</s></dd><dt>추천</dt><dd>${k.good}</dd></dl>
        </article>`).join('')}</div>
    </section>`;
  /* ---------- 매듭이 한 칸씩 묶이는 애니메이션 ---------- */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function frames(k) {
    const [cord, knot, ring] = await Promise.all([load('cord'), load(`knot-${k.knot}`), load('carabiner')]);
    const strands = [dye(cord, k.cord), dye(cord, k.cord2)];
    const tied = dye(knot, k.cord, k.cord2);
    const canvas = Object.assign(document.createElement('canvas'), { width: 240, height: 420 });
    const g = canvas.getContext('2d');
    const width = { cobra: 62, spiral: 40, round: 46 }[k.knot];
    const full = tied ? (tied.height * width) / tied.width : 0;
    const length = 80 + full + 70;
    const draw = (n) => {
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.save();
      const scale = (canvas.height - 20) / length;
      g.translate(canvas.width / 2, 10);
      g.scale(scale, scale);
      strands.forEach((img, i) => {
        if (!img) return;
        const x = i ? 7 : -7;
        const tile = (img.height * 11) / img.width;
        for (let y = 66; y < length; y += tile) {
          const h = Math.min(tile, length - y);
          g.drawImage(img, 0, 0, img.width, (img.height * h) / tile, x - 5.5, y, 11, h);
        }
      });
      if (tied && n) g.drawImage(tied, 0, 0, tied.width, (tied.height * n) / 8, -width / 2, 80, width, (full * n) / 8);
      if (ring) {
        const s = 92 / Math.max(ring.width, ring.height);
        g.drawImage(ring, (-ring.width * s) / 2, 40 - (ring.height * s) / 2, ring.width * s, ring.height * s);
      }
      g.restore();
    };
    return { canvas, draw };
  }

  function init(grid) {
    grid.dataset.ready = '1';
    grid.querySelectorAll('.knot-pic').forEach(async (pic) => {
      const k = KNOT_GUIDE[Number(pic.dataset.index)];
      const card = pic.closest('article');
      const { canvas, draw } = await frames(k);
      pic.querySelector('.knot-swing').append(canvas);
      const bars = card.querySelectorAll('.loading u');
      const steps = card.querySelectorAll('ol li');
      const count = pic.querySelector('.knot-count');
      const label = card.querySelector('.loading span');
      let visible = false;
      let tick = reduced ? 8 : Number(pic.dataset.index) * 2; // 카드마다 박자를 어긋나게
      const show = () => {
        const n = Math.min(8, tick);
        draw(n);
        count.textContent = `${n}/8`;
        label.textContent = n === 8 ? 'DONE ♥' : 'TYING...';
        card.classList.toggle('done', n === 8);
        bars.forEach((b, i) => b.classList.toggle('on', i < n));
        steps.forEach((s, i) => s.classList.toggle('now', n > 0 && n < 8 && (n - 1) % 3 === i));
      };
      show();
      if (reduced) return;
      new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(pic);
      const timer = setInterval(() => {
        if (!pic.isConnected) return clearInterval(timer);
        if (!visible) return;
        tick = tick >= 13 ? 0 : tick + 1; // 완성한 뒤 잠깐 머뭅니다
        show();
      }, 420);
      pic.onclick = () => { tick = 0; show(); window.dallangSound?.tie(); };
    });
  }
  new MutationObserver(() => view.querySelectorAll('.knots:not([data-ready])').forEach(init)).observe(view, { childList: true });
})();
