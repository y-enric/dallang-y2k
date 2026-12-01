// 직접 보낼 수 있는 문자 대화 (어디에도 전송·저장하지 않습니다)
(() => {
  const SCRIPT = [
    ['them', '너 그 키링 어디서 샀어??'],
    ['me', '산 거 아니고 내가 엮음 ㅎ'],
    ['them', '헐 나도 해볼래'],
    ['me', '링크 보낼게, 달랑 ♥'],
  ];
  // 자동 답장
  const REPLIES = [
    [/색|컬러|분홍|핑크|파랑|노랑|라임/, '그 색 완전 좋아!! 끈 두 개 섞어봐 ✿'],
    [/어디|링크|주소|사이트/, '위에 CUSTOM ✦ 눌러봐. 바로 열려!'],
    [/얼마|가격|비싸/, '직접 엮은 건 22,000원이래 (가상 가격 ㅋㅋ)'],
    [/안녕|하이|ㅎㅇ|hello|hi/i, 'ㅎㅇㅎㅇ <333 오늘 뭐 달고 나왔어?'],
    [/매듭|어려|못해/, '왼쪽 오른쪽 번갈아 당기면 끝! 진짜 쉬움'],
    [/예뻐|이뻐|귀여|좋아|짱/, '그치!! 흔들릴 때가 제일 귀여워 ♥'],
  ];
  const FALLBACK = ['헐 대박', '나도 그 생각함 ㅋㅋ', '완성하면 사진 보내줘!', '우리 커플 키링 할래? ♥'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const make = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });

  function init(box) {
    box.dataset.ready = '1';
    box.innerHTML = `
      <ol class="chat-log" aria-live="polite"></ol>
      <form class="chat-form">
        <input type="text" maxlength="60" placeholder="너도 한마디 보내봐 ✎" aria-label="메시지 입력" autocomplete="off">
        <button type="submit">전송 ♥</button>
      </form>
      <p class="chat-note">답장은 자동으로 오는 예시예요. 입력한 글은 어디에도 전송·저장되지 않아요.</p>`;
    const log = box.querySelector('.chat-log');
    const input = box.querySelector('input');
    const add = (cls, text) => {
      log.append(make('li', cls, text));
      log.scrollTo({ top: log.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    };

    let queue = Promise.resolve();
    const later = (job) => (queue = queue.then(job));
    // 상대는 입력 중 표시를 보여준 뒤 답합니다.
    const them = (text) => later(async () => {
      const typing = make('li', 'them typing');
      typing.innerHTML = '<i></i><i></i><i></i>';
      log.append(typing);
      log.scrollTop = log.scrollHeight;
      await wait(850);
      typing.remove();
      add('them', text);
      window.dallangSound?.pop();
      await wait(300);
    });

    new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      SCRIPT.forEach(([who, text]) => (who === 'them' ? them(text) : later(async () => { await wait(550); add('me', text); await wait(250); })));
    }, { threshold: 0.25 }).observe(box);

    let count = 0;
    box.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      add('me sent', text); // 내가 보낸 말은 바로 올라갑니다
      window.dallangSound?.clink(0, 1480);
      const found = REPLIES.find(([pattern]) => pattern.test(text));
      them(found ? found[1] : FALLBACK[count++ % FALLBACK.length]);
    });
  }

  const scan = () => view.querySelectorAll('.livechat:not([data-ready])').forEach(init);
  new MutationObserver(scan).observe(view, { childList: true });
  scan();
})();
