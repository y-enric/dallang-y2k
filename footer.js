// 하단: 브랜드 필름, 소개, 안내
(() => {
  const SCENES = [
    ['drawer', '서랍을 열었더니'], ['hands', '왼쪽, 오른쪽, 매듭'], ['desk', '하나씩 끼우고'],
    ['street', '가방에 달고'], ['mirror', '찰칵'], ['friends', '그리고, 달랑'],
  ];

  const footer = document.querySelector('footer');
  footer.innerHTML = `
    <div class="ft">
      <div class="ft-about">
        <img src="logo/main-reverse.svg" alt="dallang">
        <h2>서랍 속 취향을<br>다시 밖으로</h2>
        <p>달랑은 2000년대 초의 손놀이를 지금의 감각으로 다시 만드는 가상의 Y2K 키링 브랜드예요. 끈을 매듭짓고, 구슬을 끼우고, 가방과 폰에 달아요.</p>
        <p class="ft-tags"><span>KNOT</span><span>BEAD</span><span>SWING</span></p>
      </div>

      <figure class="film">
        <div class="film-top"><span>● REC</span><b>brand_film.mov</b><span class="film-time">0:00</span></div>
        <div class="film-screen">${SCENES.map(([n, t], i) => `<div class="scene${i === 0 ? ' on' : ''}"><img class="blur" src="${asset(n)}" alt="" loading="lazy"><img class="main" src="${asset(n)}" alt="" loading="lazy"><em>${t}</em></div>`).join('')}</div>
        <div class="film-bar"><button type="button" class="film-play" aria-label="영상 일시정지">❚❚</button><i><u></u></i></div>
        <figcaption>화보로 만든 18초 브랜드 필름 (슬라이드 영상)</figcaption>
      </figure>

      <nav class="ft-links" aria-label="하단 메뉴">
        <div><b>EXPLORE</b><a href="#home">Home</a><a href="#about">Story</a><a href="#lookbook">Lookbook</a></div>
        <div><b>SHOP</b><a href="#shop/SAMPLE">Sample</a><a href="#shop/DIY%20KIT">DIY Kit</a><a href="#shop/PARTS">Parts</a><a href="#shop/BAG">Bag</a></div>
        <div><b>MAKE</b><a href="custom/index.html">Custom Studio</a><a href="#cart">Cart</a><a href="logo/index.html">Logo System</a></div>
        <div><b>NOTICE</b><span>실제 판매·결제·배송이 없어요</span><span>가격과 상품은 가상 설정이에요</span><span>사진은 AI로 생성했어요</span></div>
      </nav>
      <p class="ft-copy">DALLANG DRAWER DIARY · PORTFOLIO PROJECT 2026</p>
    </div>`;

  /* ---------- 브랜드 필름 ---------- */
  const scenes = [...footer.querySelectorAll('.scene')];
  const progress = footer.querySelector('.film-bar u');
  const clock = footer.querySelector('.film-time');
  const button = footer.querySelector('.film-play');
  const LENGTH = scenes.length * 3;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seconds = 0;
  let visible = false;
  const label = () => {
    button.textContent = playing ? '❚❚' : '▶';
    button.setAttribute('aria-label', playing ? '영상 일시정지' : '영상 재생');
    footer.querySelector('.film').classList.toggle('paused', !playing);
  };
  button.onclick = () => { playing = !playing; label(); };
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(footer.querySelector('.film'));
  setInterval(() => {
    if (!playing || !visible) return;
    seconds = (seconds + 0.25) % LENGTH;
    const now = Math.floor(seconds / 3);
    scenes.forEach((s, i) => s.classList.toggle('on', i === now));
    progress.style.width = `${(seconds / LENGTH) * 100}%`;
    clock.textContent = `0:${String(Math.floor(seconds)).padStart(2, '0')}`;
  }, 250);
  label();
})();
