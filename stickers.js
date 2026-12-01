// 화면 양옆 Y2K 스티커: 끌어서 옮길 수 있고, 글 위에 오면 가장자리로 숨습니다.
(() => {
  const picture = (name) => `<img src="${asset(name)}" alt="" draggable="false">`;
  const tag = (cls, text) => `<b class="s-tag ${cls}">${text}</b>`;
  // [옆, 높이%, 기울기, 모양]
  const ITEMS = [
    ['l', 18, -12, picture('star')],
    ['l', 36, 8, tag('pink', '&lt;333*')],
    ['l', 54, -8, picture('charm-butterfly')],
    ['l', 71, 6, '<b class="s-burst">달랑<br>NEW!</b>'],
    ['l', 87, -10, picture('bead-star-lime')],
    ['r', 22, 10, tag('aqua', 'I ♥ BEADS')],
    ['r', 41, -12, picture('heart')],
    ['r', 58, 7, '<b class="s-smile">☺</b>'],
    ['r', 74, -6, tag('lime', 'so cute!')],
    ['r', 89, 12, picture('button-pink')],
  ];
  const layer = document.createElement('div');
  layer.className = 'side-stickers';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = ITEMS.map(([side, top, rot, html], i) => `<span class="${side}" style="top:${top}%;--r:${rot}deg;--i:${i}">${html}</span>`).join('');
  document.body.append(layer);
  const stickers = [...layer.children];

  // 글자 줄과 그림·카드의 실제 영역을 모아, 겹치는 스티커는 숨깁니다.
  const BOXES = '#view img, #view canvas, #view figure, #view article, #view input, #view button, #view a.btn, #view .chip, #view .thumb, #view .gd-body > *, #view .keywords, #view .pillars > *, #view .chat-form, #view .chat-log li, #view .album, #view .pouch, #view .pet, #view .tag, footer img, footer canvas, footer .film, footer .ft-qr';
  function busyRects() {
    const rects = [];
    const keep = (r) => { if (r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight) rects.push(r); };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!node.textContent.trim() || !parent || layer.contains(parent) || parent.closest('header, script, style')) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) keep(r);
    }
    // 화면 전체 폭의 배경 구역은 제외하고, 그 안의 물건만 셉니다.
    for (const el of document.querySelectorAll(BOXES)) {
      const r = el.getBoundingClientRect();
      if (r.width < document.documentElement.clientWidth * 0.96) keep(r);
    }
    return rects;
  }
  let waiting = false;
  function tuck() {
    waiting = false;
    const rects = busyRects();
    const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    const gap = 10;
    for (const s of stickers) {
      if (s.dataset.moved) continue;
      const width = s.offsetWidth;
      const height = s.offsetHeight;
      const left = s.classList.contains('l') ? 4 : document.documentElement.clientWidth - width - 6;
      const top = s.offsetTop;
      const covered = top < header + gap || rects.some((r) => r.right > left - gap && r.left < left + width + gap && r.bottom > top - gap && r.top < top + height + gap);
      s.classList.toggle('tucked', covered);
    }
  }
  const check = () => {
    if (waiting) return;
    waiting = true;
    setTimeout(tuck, 60);
  };
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  addEventListener('hashchange', () => setTimeout(tuck, 700));
  setInterval(check, 1500); // 늦게 나타나는 내용 대비

  for (const s of stickers) {
    s.addEventListener('pointerenter', () => window.dallangSound?.clink(0, 1400 + Number(s.style.getPropertyValue('--i')) * 90));
    s.addEventListener('pointerdown', (down) => {
      down.preventDefault();
      s.setPointerCapture(down.pointerId);
      const box = s.getBoundingClientRect();
      const dx = down.clientX - box.left;
      const dy = down.clientY - box.top;
      const move = (e) => {
        s.dataset.moved = '1'; // 직접 옮긴 스티커는 그 자리에 둡니다
        s.classList.remove('tucked');
        Object.assign(s.style, { left: `${e.clientX - dx}px`, top: `${e.clientY - dy}px`, right: 'auto' });
      };
      s.addEventListener('pointermove', move);
      s.addEventListener('pointerup', () => s.removeEventListener('pointermove', move), { once: true });
    });
  }
  setTimeout(tuck, 900);
})();
