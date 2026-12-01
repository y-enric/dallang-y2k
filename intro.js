// 첫 화면 인트로: 가방 낙하 → 달랑 → 양옆 모티프
(() => {
  const SIDES = [
    ['puff', 'Y2K DIY', 'left:5%;top:11%', 0], ['puff lilac', 'KNOT &amp; BEAD', 'right:5%;top:27%', .12],
    ['img', 'star', 'left:2%;top:25%;width:13vw;min-width:64px', .2], ['img', 'star', 'right:3%;top:6%;width:9vw;min-width:48px', .3],
    ['puff blue', 'CUSTOM', 'left:6%;top:80%', .4], ['puff', 'SINCE 2004', 'right:6%;top:78%', .5],
    ['img', 'heart', 'left:3%;top:62%;width:7vw;min-width:42px', .6], ['img', 'heart', 'right:3%;top:56%;width:9vw;min-width:48px', .7],
    ['img', 'bead-star-lime', 'left:15%;top:46%;width:4.5vw;min-width:30px', .8], ['img', 'charm-butterfly', 'right:13%;top:14%;width:6vw;min-width:38px', .9],
  ];
  const SPARKS = [[18, 8, 40], [78, 40, 28], [30, 58, 24], [70, 68, 44], [88, 90, 22], [11, 92, 26]];

  window.posterHTML = () => `
    <section class="poster intro">
      <img class="spill" src="${asset('spill')}" alt="">
      <div class="motifs" aria-hidden="true">${SIDES.map(([kind, value, pos, d], i) => kind === 'img'
    ? `<span class="motif m${i % 3}" style="${pos};--d:${d}s"><img src="${asset(value)}" alt=""></span>`
    : `<span class="motif m${i % 3}" style="${pos};--d:${d}s"><b class="${kind}">${value}</b></span>`).join('')}
        ${SPARKS.map(([x, y, s], i) => `<i class="spark" style="left:${x}%;top:${y}%;--s:${s}px;--d:${i * .14}s"></i>`).join('')}</div>
      <h1><img src="${asset('wordmark')}" alt="dallang"></h1>
      <p class="sub">서랍 속 2004년을 꺼내, 손으로 엮는 키링 브랜드</p>
      <p class="actions"><a class="btn" href="custom/index.html">직접 엮기 ✦</a><a class="btn alt" href="#about">브랜드 이야기</a></p>
      <button type="button" class="replay">↻ 다시 보기</button>
    </section>`;

  // 큰 이미지가 준비된 뒤에 재생해야 장면이 비지 않습니다.
  async function start() {
    const poster = view.querySelector('.poster.intro');
    if (!poster || poster.dataset.started) return;
    poster.dataset.started = '1';
    const ready = Promise.all([...poster.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    await Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]);
    poster.classList.add('play');
    poster.querySelector('.replay').onclick = () => {
      poster.classList.remove('play');
      void poster.offsetWidth; // 애니메이션을 처음부터 다시 시작
      poster.classList.add('play');
    };
  }
  window.startIntro = start;
  addEventListener('hashchange', start);
})();
