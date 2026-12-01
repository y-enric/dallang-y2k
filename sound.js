// 브라우저에서 직접 만드는 효과음과 배경음 (음원 파일 없음)
(() => {
  const KEY = 'dallang-muted';
  let muted = localStorage.getItem(KEY) === '1';
  let ctx = null;
  let master = null;
  let bus = null; // 지금 소리를 보낼 곳
  let timer = null;
  let nextNote = 0;
  let step = 0;

  function ensure() {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ctx.destination);
      music = ctx.createGain();
      music.connect(master);
      bus = master;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const live = () => ctx && ctx.state === 'running' && !muted;

  let music = null; // 배경음 전용 음량 (효과음과 분리)
  function tone(freq, { at = 0, len = 0.18, type = 'sine', vol = 0.12, to, out } = {}) {
    if (!live()) return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(out ?? bus);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }
  function noise({ at = 0, len = 0.25, from = 3000, to = 800, vol = 0.18, out } = {}) {
    if (!live()) return;
    const t = ctx.currentTime + at;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(filter).connect(gain).connect(out ?? bus);
    src.start(t);
  }

  const SFX = {
    click: () => tone(880, { len: 0.08, type: 'square', vol: 0.035, to: 1320 }),
    pop: (at = 0) => tone(320, { at, len: 0.12, vol: 0.16, to: 880 }),
    clink: (at = 0, base = 1568) => { tone(base, { at, len: 0.3, vol: 0.07 }); tone(base * 2.4, { at, len: 0.18, vol: 0.03 }); },
    sparkle: (at = 0) => [1318, 1661, 1976, 2637].forEach((f, i) => SFX.clink(at + i * 0.07, f)),
    thud: (at = 0) => { tone(150, { at, len: 0.3, vol: 0.3, to: 50 }); noise({ at, len: 0.15, from: 500, to: 120, vol: 0.2 }); },
    flip: () => noise({ len: 0.45, from: 4200, to: 900, vol: 0.14 }),
    tie: () => { noise({ len: 0.1, from: 1800, to: 600, vol: 0.12 }); tone(210, { len: 0.1, type: 'triangle', vol: 0.12, to: 320 }); },
  };
  window.dallangSound = SFX;

  /* ---------- 배경음: Y2K 틴팝 (직접 만든 16마디 반복, 116 BPM) ---------- */
  const SIXTEENTH = 60 / 116 / 4;
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  // 코드: F - G - Em - Am (하이틴 팝에서 자주 쓰는 진행)
  const CHORDS = [
    { bass: 41, notes: [65, 69, 72, 76] }, { bass: 43, notes: [67, 71, 74, 77] },
    { bass: 40, notes: [64, 67, 71, 74] }, { bass: 45, notes: [64, 69, 72, 76] },
  ];
  // 후렴 멜로디: 8분음표 8개씩 8마디 (0 = 쉼표)
  const HOOK = [
    [81, 0, 79, 81, 0, 84, 81, 79], [79, 0, 77, 79, 0, 83, 79, 0], [76, 76, 79, 0, 83, 81, 79, 76], [81, 0, 0, 76, 79, 81, 84, 0],
    [81, 0, 79, 81, 0, 84, 86, 84], [83, 0, 79, 83, 0, 86, 83, 0], [88, 86, 83, 0, 79, 81, 83, 0], [81, 0, 0, 0, 0, 76, 79, 81],
  ];

  // 모든 음을 16분음표 격자 위에만 둡니다. 선율은 한 번에 한 줄만.
  function playStep(n, at) {
    const bar = Math.floor(n / 16) % 16;
    const s = n % 16;
    const chorus = bar >= 8;
    const chord = CHORDS[bar % 4];

    if (s === 0 || s === 8 || (chorus && s === 10)) tone(130, { at, len: 0.16, vol: 0.17, to: 46 });
    if (s === 4 || s === 12) { noise({ at, len: 0.14, from: 2200, to: 1500, vol: 0.09 }); tone(200, { at, len: 0.07, type: 'triangle', vol: 0.04 }); }
    if (s % 2 === 0) noise({ at, len: 0.04, from: 9500, to: 8000, vol: s % 4 === 2 ? 0.05 : 0.022 });

    if (s % 4 === 0 || s === 14) tone(hz(chord.bass + (s === 14 ? 12 : 0)), { at, len: SIXTEENTH * 2.6, type: 'triangle', vol: 0.08 });
    if (s === 0) chord.notes.forEach((m) => tone(hz(m - 12), { at, len: SIXTEENTH * 15, type: 'sawtooth', vol: 0.006 }));

    if (!chorus && s % 2 === 0) tone(hz(chord.notes[(s / 2) % 4] + 12), { at, len: 0.18, vol: 0.016 });
    if (chorus && s % 2 === 0) {
      const note = HOOK[bar - 8][s / 2];
      if (note) tone(hz(note), { at, len: SIXTEENTH * 2.2, type: 'square', vol: 0.018 });
    }
  }

  // 여러 탭이나 창이 동시에 연주하지 않도록, 지금 쓰는 곳 하나만 연주합니다.
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('dallang-music') : null;
  const me = Math.random().toString(36).slice(2);
  let owner = true;
  const claim = () => { owner = true; channel?.postMessage(me); };
  channel?.addEventListener('message', (e) => { if (e.data !== me) owner = false; });
  addEventListener('focus', claim);
  addEventListener('pointerdown', claim, { capture: true });
  const playing = () => live() && !document.hidden && document.hasFocus() && owner;

  function schedule() {
    if (!ctx || !music) return;
    const on = playing();
    music.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
    if (!on) { nextNote = 0; return; }
    if (!nextNote) { nextNote = ctx.currentTime + 0.08; step = 0; }
    // 화면이 바빠 늦었으면 박자 격자는 유지한 채 지난 칸만 건너뜁니다.
    while (nextNote < ctx.currentTime) { nextNote += SIXTEENTH; step = (step + 1) % 256; }
    while (nextNote < ctx.currentTime + 1.2) {
      bus = music;
      playStep(step, nextNote - ctx.currentTime);
      bus = master;
      nextNote += SIXTEENTH;
      step = (step + 1) % 256;
    }
  }
  window.dallangMusic = { status: () => ({ audio: ctx?.state ?? 'not started', step, muted }) };
  /* ---------- 음소거 버튼 ---------- */
  const style = document.createElement('style');
  style.textContent = `.sound-btn{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:4px 14px;border:2px solid #fff;border-radius:99px;background:linear-gradient(180deg,#fff,#dfe3ee);box-shadow:0 3px 8px #7a0a5040;color:#3a0a2b;font:800 .8rem "Malgun Gothic",sans-serif;cursor:pointer}
  .sound-btn[aria-pressed="true"]{background:#d9d6de;color:#6b6475}
  .book-wrap .sound-btn{position:absolute;right:104px;top:10px;z-index:8}
  .sound-btn.corner{position:fixed;top:4px;right:6px;z-index:40;justify-content:center;width:26px;height:26px;min-height:0;padding:0;border-width:1px;box-shadow:0 1px 4px #0003;font-size:.75rem;line-height:1}
  .sound-btn.corner::after{content:"";position:absolute;inset:-8px}
  @media (max-width:760px){.notice{display:flex;align-items:center;justify-content:center;height:34px;padding:0 38px!important;font-size:.64rem!important;white-space:nowrap;overflow:hidden}.marquee{height:34px;display:flex;align-items:center}body:has(.book-wrap) .sound-btn.corner{display:none}}`;
  document.head.append(style);

  const buttons = new Set();
  const paint = () => buttons.forEach((b) => {
    const icon = muted ? '🔇' : '🔊';
    b.textContent = b.classList.contains('corner') ? icon : ` ${muted ? '소리 끔' : '소리 켬'}`;
    b.setAttribute('aria-label', muted ? '소리 켜기' : '음소거');
    b.setAttribute('aria-pressed', muted);
    b.title = muted ? '소리 켜기' : '음소거';
  });
  function makeButton() {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'sound-btn' });
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      muted = !muted;
      localStorage.setItem(KEY, muted ? '1' : '0');
      ensure();
      master.gain.value = muted ? 0 : 1;
      paint();
      if (!muted) setTimeout(() => SFX.sparkle(), 60);
    });
    buttons.add(b);
    return b;
  }
  // 좁은 화면에서는 상단바에서 빼서 화면 위 모서리에 둡니다.
  const narrow = matchMedia('(max-width: 760px)');
  let topButton = null;
  const mount = () => {
    topButton ??= makeButton();
    const bar = document.querySelector('header nav') ?? document.querySelector('header');
    const corner = narrow.matches || !bar;
    const home = corner ? document.body : bar;
    if (topButton.parentElement !== home) home.append(topButton);
    topButton.classList.toggle('corner', corner);
    const book = document.querySelector('.book-wrap');
    if (book && !book.querySelector('.sound-btn')) book.append(makeButton());
    paint();
  };
  narrow.addEventListener('change', mount);

  /* ---------- 장면에 소리 연결 ---------- */
  function intro() {
    SFX.thud(0.65);
    [0.95, 1.07, 1.2, 1.31, 1.45, 1.58].forEach((t, i) => SFX.clink(t, 1175 + i * 190));
    SFX.pop(1.75);
    SFX.sparkle(1.95);
    for (let i = 0; i < 6; i++) SFX.pop(2.45 + i * 0.14);
  }
  new MutationObserver((list) => {
    for (const m of list) {
      const el = m.target;
      if (m.type === 'attributes' && el.classList?.contains('intro') && el.classList.contains('play') && !m.oldValue?.includes('play')) intro();
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

  // 브라우저는 첫 클릭 전에는 소리를 막습니다. 첫 입력에서 켭니다.
  const unlock = () => { ensure(); if (!timer) timer = setInterval(schedule, 100); };
  addEventListener('pointerdown', unlock, { capture: true });
  addEventListener('keydown', unlock, { capture: true });

  addEventListener('click', (e) => {
    const t = e.target.closest('a, button, .part, .design');
    if (!t || t.classList.contains('sound-btn') || t.classList.contains('replay')) return;
    if (t.matches('[data-turn]')) return SFX.flip();
    if (t.matches('[data-add]')) return SFX.sparkle();
    SFX.click();
  }, true);
  // 다이어리를 직접 눌러 넘길 때
  addEventListener('pointerup', (e) => { if (e.target.closest?.('.book') && !e.target.closest('a')) SFX.flip(); }, true);

  // CUSTOM: 매듭 짓기와 구슬 끼우기
  if (typeof window.addKnot === 'function') {
    const { addKnot, addBead } = window;
    window.addKnot = (...a) => { SFX.tie(); return addKnot(...a); };
    window.addBead = (...a) => { SFX.clink(0, 1100 + Math.random() * 700); return addBead(...a); };
  }

  addEventListener('hashchange', () => setTimeout(mount, 0));
  mount();
})();
