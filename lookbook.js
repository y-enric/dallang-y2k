// 다이어리처럼 넘기는 룩북
(() => {
  // 위치와 크기는 한 페이지 기준 %. 종류: full(꽉 채움) polaroid photo cut(누끼)
  const pic = (type, name, x, y, w, r = 0, caption = '') =>
    `<figure class="p-${type}" style="--x:${x}%;--y:${y}%;--w:${w}%;--r:${r}deg"><img src="assets/${name}.png" alt="${caption || '달랑 룩북 이미지'}" onerror="this.closest('figure').classList.add('missing')">${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
  const note = (text, x, y, r = 0, cls = '') => `<p class="note ${cls}" style="--x:${x}%;--y:${y}%;--r:${r}deg">${text}</p>`;
  // 상점의 예시 디자인을 그대로 그려 넣습니다.
  const ring = (id, x, y, w, r = 0) => `<canvas class="ring" data-id="${id}" width="300" height="640" style="--x:${x}%;--y:${y}%;--w:${w}%;--r:${r}deg"></canvas>`;
  const tape = (x, y, r) => `<i class="tape" style="--x:${x}%;--y:${y}%;--r:${r}deg"></i>`;
  const page = (paper, ...items) => ({ paper, html: items.join('') });

  const PAGES = [
    page('pink', pic('cut', 'wordmark', 4, 6, 92, -4), pic('cut', 'spill', 20, 30, 62, 4), pic('cut', 'star', 4, 66, 24, -14), pic('cut', 'heart', 74, 70, 20, 12), note('drawer diary vol.01', 18, 89, -3, 'big')),
    page('grid', pic('full', 'flatlay', 0, 0, 100), note('2004.12.01', 8, 86, -3, 'card')),
    page('full', pic('full', 'drawer', 0, 0, 100), note('서랍', 7, 6, -4, 'card')),
    page('grid', pic('polaroid', 'hands', 8, 6, 52, -6, '매듭짓기'), pic('polaroid', 'desk', 42, 44, 52, 5, '책상 위'), pic('cut', 'gems', 62, 4, 32, 12), pic('cut', 'bead-donut-pink', 8, 62, 16, -10), pic('cut', 'button-yellow', 24, 71, 12, 8), tape(24, 5, -8)),
    page('full', pic('full', 'girl-bag', 0, 0, 100), note('가방에', 7, 88, -3, 'card')),
    page('full', pic('full', 'girl-phone', 0, 0, 100), note('폰에', 7, 88, -3, 'card')),
    page('full', pic('full', 'street', 0, 0, 100)),
    page('blue', pic('polaroid', 'mirror', 40, 5, 54, 6, '거울 셀카'), pic('photo', 'pocket', 6, 34, 46, -5), pic('cut', 'pet', 62, 66, 32, 10), pic('cut', 'charm-butterfly', 8, 8, 18, -18), note('거울과 뒷주머니', 8, 86, -3)),
    page('full', pic('full', 'girl-carkey', 0, 0, 100), note('자동차 키에', 7, 88, -3, 'card')),
    page('full', pic('full', 'girl-belt', 0, 0, 100), note('벨트 고리에', 7, 88, -3, 'card')),
    page('grid', pic('photo', 'patches', 4, 5, 30, -4), pic('photo', 'cd', 36, 8, 28, 3), pic('cut', 'pouch', 66, 3, 30, 7), pic('polaroid', 'friends', 6, 36, 36, -7, '커플 키링'), pic('cut', 'bead-star-lime', 46, 40, 13, 14), pic('cut', 'bead-blob-blue', 46, 56, 13, -8), pic('polaroid', 'moodboard-y2k', 62, 38, 34, 6, '실버 & 핑크'), note('와펜 · CD · 파우치 · 구슬', 14, 86, -2, 'card')),
    page('denim', pic('cut', 'cluster', 4, 4, 60, -3), pic('cut', 'starchain', 46, 28, 52, 5), note('키링 모음', 56, 8, 6, 'card')),
    page('full', pic('full', 'girl-duo', 0, 0, 100), note('친구랑 맞춰서', 7, 88, -3, 'card')),
    page('full', pic('full', 'girl-hand', 0, 0, 100), note('내 손 안의 나만의 키링', 7, 88, -3, 'card')),
    page('full', pic('full', 'editorial9', 0, 0, 100)),
    page('grid', pic('cut', 'wordmark', 17, 3, 66, -3), `<p class="shout">MAKE YOUR OWN ✦</p>`, ring('cherry-pop', 9, 45, 24, 7), ring('lime-signal', 38, 47, 24, 0), ring('aqua-mail', 67, 45, 24, -7), pic('cut', 'star', 3, 30, 15, -14), pic('cut', 'heart', 82, 28, 14, 12), pic('cut', 'button-yellow', 4, 85, 13, 8), pic('cut', 'bead-star-lime', 83, 85, 13, -10), `<a class="cta btn low" href="custom/index.html">CUSTOM ✦</a>`),
  ];

  window.lookbookPage = () => `
    <section class="book-wrap">
      <p class="eyebrow">LOOKBOOK · DRAWER DIARY</p>
      <a class="exit" href="#home">✕ 닫기</a>
      <h1>넘겨보는 2004</h1>
      <div class="book" role="group" aria-label="다이어리 룩북" tabindex="0">
        <div class="leaf left"></div><div class="leaf right"></div>
        <div class="flip" hidden><div class="face front"></div><div class="face back"></div></div>
        <i class="rings" aria-hidden="true"></i>
      </div>
      <div class="pager"><button class="btn alt" data-turn="-1" aria-label="이전 장">◀</button><span aria-live="polite"></span><button class="btn" data-turn="1" aria-label="다음 장">▶</button></div>
      <p class="hint">페이지를 누르거나 밀어서 넘겨보세요</p>
    </section>`;

  window.initLookbook = (root) => {
    const book = root.querySelector('.book');
    const [left, right, flip] = ['.leaf.left', '.leaf.right', '.flip'].map((s) => book.querySelector(s));
    const [front, back] = flip.children;
    const label = root.querySelector('.pager span');
    const single = matchMedia('(max-width: 760px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = 0; // 펼침면의 첫 페이지 번호
    let busy = false;

    const fill = (el, n) => {
      const p = PAGES[n];
      el.dataset.paper = p ? p.paper : 'none';
      el.innerHTML = p ? `${p.html}<small>${n + 1}</small>` : '';
      el.querySelectorAll('canvas').forEach(paint);
    };
    const size = () => (single.matches ? 1 : 2);
    const show = () => {
      index -= index % size();
      if (size() === 2) { fill(left, index); fill(right, index + 1); } else fill(right, index);
      label.textContent = `${index + 1}${size() === 2 ? `–${Math.min(index + 2, PAGES.length)}` : ''} / ${PAGES.length}`;
      root.querySelector('[data-turn="-1"]').disabled = index === 0;
      root.querySelector('[data-turn="1"]').disabled = index + size() >= PAGES.length;
    };

    const turn = (dir) => {
      const next = index + dir * size();
      if (busy || next < 0 || next >= PAGES.length) return;
      if (reduced) { index = next; show(); return; }
      busy = true;
      const two = size() === 2;
      flip.className = `flip ${dir > 0 ? 'forward' : 'backward'}`;
      if (dir > 0) {
        fill(front, two ? index + 1 : index);
        fill(back, next);
        fill(right, two ? next + 1 : next);
      } else {
        fill(front, two ? index : next);
        fill(back, two ? next + 1 : index);
        if (two) fill(left, next);
      }
      flip.hidden = false;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        index = next;
        flip.hidden = true;
        busy = false;
        show();
      };
      flip.addEventListener('animationend', done, { once: true });
      setTimeout(done, 1100); // 화면이 가려져 애니메이션이 멈춘 경우
    };

    root.querySelectorAll('[data-turn]').forEach((b) => (b.onclick = () => turn(Number(b.dataset.turn))));
    let startX = null;
    book.addEventListener('pointerdown', (e) => (startX = e.clientX));
    book.addEventListener('pointerup', (e) => {
      if (startX === null || e.target.closest('a')) return;
      const dx = e.clientX - startX;
      startX = null;
      const box = book.getBoundingClientRect();
      turn(Math.abs(dx) > 40 ? (dx < 0 ? 1 : -1) : e.clientX > box.left + box.width / 2 ? 1 : -1);
    });
    book.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') turn(1);
      if (e.key === 'ArrowLeft') turn(-1);
    });
    single.addEventListener('change', () => { if (book.isConnected) show(); });
    // 어디에 초점이 있어도 방향키로 넘기고 Esc로 닫습니다.
    const keys = (e) => {
      if (!book.isConnected) return removeEventListener('keydown', keys);
      if (e.target === book) return;
      if (e.key === 'ArrowRight') turn(1);
      if (e.key === 'ArrowLeft') turn(-1);
      if (e.key === 'Escape') location.hash = 'home';
    };
    addEventListener('keydown', keys);
    show();
  };
})();
