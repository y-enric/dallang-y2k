// 브랜드 아이덴티티 가이드: 번호 · 설명 · 디자인 요소
(() => {
  const block = (no, label, title, desc, body, cls = '') => `
    <article class="gd ${cls}" data-reveal>
      <header>
        <h3><span>${no}</span> ${label}</h3>
        <p>${desc}</p>
      </header>
      <div class="gd-body">${body}</div>
    </article>`;
  const logo = (name, alt) => `<img src="logo/${name}.svg" alt="${alt}">`;
  const part = (name) => `<img src="${asset(name)}" alt="">`;

  const COLORS = [
    ['#ff3ea5', 'BUBBLE PINK', '메인', '로고, 구매 버튼, 핵심 강조', '255 · 62 · 165'],
    ['#17151f', 'DRAWER INK', '기준', '본문, 외곽선, 어두운 배경', '23 · 21 · 31'],
    ['#c6f432', 'SIGNAL LIME', '보조', '알림처럼 튀어야 하는 포인트', '198 · 244 · 50'],
    ['#35d6e8', 'MAIL AQUA', '보조', '상품 배경, 정보 영역', '53 · 214 · 232'],
    ['#b8a1ff', 'GEL LILAC', '보조', '그라데이션, 부드러운 전환', '184 · 161 · 255'],
    ['#ffe53d', 'BUTTON YELLOW', '보조', '배지, 메모, 작은 강조', '255 · 229 · 61'],
  ];
  const VERSIONS = [
    ['main', '#ffe53d', 'PRIMARY', '가로 240px 이상. 첫 화면, 포스터'],
    ['stacked', '#35d6e8', 'STACKED', '정사각 공간. SNS 게시물'],
    ['badge', '#fff', 'BADGE', '스티커, 씰, 태그'],
    ['main-small', '#fff', 'SMALL', '240px 미만. 메뉴, 라벨'],
    ['app-icon', '#fff', 'SYMBOL', '프로필, 앱 아이콘'],
    ['main-reverse', '#17151f', 'REVERSE', '어두운 배경'],
  ];

  window.identityHTML = () => `
    <section class="identity-guide sec">
      <div class="sec-head" data-reveal>
        <p class="sec-no"><b>B</b> 끈 한 줄에서 시작한 디자인</p>
        <h2>BRAND IDENTITY</h2>
        <p class="lead">달랑의 모든 모양은 “엮고, 끼우고, 흔들린다”는 세 가지 동작에서 나와요. 로고부터 패키지까지 같은 규칙을 씁니다.</p>
      </div>

      <div class="keywords">
        <div data-reveal><b>KNOT</b><span>엮다</span><p>끈처럼 이어지는 둥근 선. 로고와 장식선의 출발점.</p></div>
        <div data-reveal><b>BEAD</b><span>끼우다</span><p>동그랗고 통통한 덩어리. 버튼, 라벨, 아이콘의 형태.</p></div>
        <div data-reveal><b>SWING</b><span>흔들리다</span><p>살짝 기울고 움직이는 배치. 화면 모션의 기준.</p></div>
      </div>

      ${block('01', 'LOGO', '두 l이 매듭 고리가 됩니다', '소문자만 써서 친구처럼 가볍게, 선 굵기를 하나로 통일해 한 줄의 파라코드처럼 보이게 했어요.', `
        <div class="anatomy">
          ${logo('main', 'dallang 메인 로고')}
          <i style="left:10%;top:52%">1</i><i style="left:42%;top:20%">2</i><i style="left:73%;top:40%">3</i>
        </div>
        <ol class="legend">
          <li><b>둥근 글자</b> 구슬처럼 닫힌 원으로 d, a, g를 그렸어요.</li>
          <li><b>매듭 고리</b> 두 l은 좌우 대칭으로 세워 눈에 안정적이게.</li>
          <li><b>한 가지 굵기</b> 처음부터 끝까지 같은 굵기라 한 줄의 끈처럼 보여요.</li>
        </ol>`)}

      ${block('02', 'LOGO SYSTEM', '크기와 자리에 맞춰 골라 써요', '작아질수록 외곽선을 덜어내 또렷하게 보이도록 했어요.', `
        <div class="versions">${VERSIONS.map(([name, bg, label, use]) => `
          <figure><div style="background:${bg}">${logo(name, label)}</div><figcaption><b>${label}</b>${use}</figcaption></figure>`).join('')}</div>
`)}

      ${block('03', 'COLOR', '서랍 속 문구의 색', '핑크와 잉크가 중심이고, 나머지 네 색은 한 화면에 두세 개씩 섞어 씁니다.', `
        <div class="swatches">${COLORS.map(([hex, name, role, use, rgb]) => `
          <div style="background:${hex};color:${hex === '#17151f' || hex === '#ff3ea5' ? '#fff' : '#17151f'}">
            <span>${role}</span><b>${name}</b><code>${hex.toUpperCase()}<br>RGB ${rgb}</code><p>${use}</p>
          </div>`).join('')}</div>
        <div class="ratio" aria-label="색 사용 비율 제안">${[['#ff3ea5', 40], ['#17151f', 20], ['#35d6e8', 12], ['#c6f432', 10], ['#b8a1ff', 10], ['#ffe53d', 8]].map(([c, w]) => `<i style="background:${c};flex:${w}">${w}%</i>`).join('')}</div>`)}

      ${block('04', 'TYPOGRAPHY', '서랍 속 라벨처럼, 세 가지 글자', '제목은 크고 두껍게 시선을 잡고, 본문은 편하게 읽히게, 작은 라벨은 옛 컴퓨터 화면처럼 적어요.', `
        <div class="types">
          <div><p class="t-display">DRAWER 2004</p><b>DISPLAY</b><span>Impact 계열 · 캠페인 제목, 포스터</span></div>
          <div><p class="t-body">엮고 끼우고<br>달랑</p><b>HEADLINE / BODY</b><span>Pretendard, 맑은 고딕 · 제목과 본문</span></div>
          <div><p class="t-mono">C:\\dallang\\</p><b>ACCENT</b><span>고정폭 글꼴 · 번호, 라벨, 파일 경로</span></div>
`)}

      ${block('05', 'GRAPHIC ELEMENTS', '화면을 만드는 다섯 가지 조각', '모든 장식은 키링에서 가져온 형태예요.', `
        <div class="elements">
          <figure><div><canvas data-look='{"cord":"#ff3ea5","cord2":"#c6f432","knot":"cobra","knots":8,"beads":[]}' width="200" height="300"></canvas></div><figcaption><b>CORD</b>구역을 잇는 선, 매듭 질감</figcaption></figure>
          <figure><div>${part('bead-donut-pink')}</div><figcaption><b>BEAD</b>둥근 아이콘과 버튼의 형태</figcaption></figure>
          <figure><div>${part('star')}</div><figcaption><b>CHROME STAR</b>시선을 모으는 반짝임</figcaption></figure>
          <figure><div><span class="puff">PUFF LABEL</span></div><figcaption><b>PUFF</b>말랑한 알약 라벨, 짧은 단어</figcaption></figure>
          <figure><div><span class="winchip">♥ drawer.exe<br><em>─ □ ×</em></span></div><figcaption><b>WINDOW</b>옛 컴퓨터 창, 정보를 담는 틀</figcaption></figure>
`)}

      ${block('06', 'VOICE', '친구가 보낸 문자처럼', '달랑은 설명서처럼 말하지 않아. 옆자리 친구가 “이것도 끼워볼래?” 하고 건네듯이 말해. 엮고, 끼우고, 서랍에서 꺼내는 달랑의 이야기가 말투에서도 이어지게.', `
        <div class="voices">
          <div><small>구슬을 끼울 때</small><p>“하나 더 끼워볼까?”</p><span>정답은 없어. 그러니까 “이렇게 해” 대신 “같이 해볼까?”라고 물어.</span></div>
          <div><small>매듭을 지을 때</small><p>“좋아, 더 묶어볼까?”</p><span>처음이면 서툰 게 당연해. 한 칸 엮을 때마다 옆에서 맞장구쳐 줘.</span></div>
          <div><small>장바구니가 비었을 때</small><p>“서랍이 비었어요”</p><span>장바구니를 서랍이라고 불러. 버리지 못한 것들을 담아 두던 그 서랍이야.</span></div>
        </div>`)}
      ${block('07', 'APPLICATION', '실제 물건에 얹으면', '태그, 파우치, 스티커에 같은 로고와 색 규칙을 적용한 시안이에요.', `
        <div class="applies">
          <figure><div class="tag"><img src="logo/main-small.svg" alt="dallang"><span>handmade in your drawer</span><span>No. 2004</span></div><figcaption><b>HANG TAG</b></figcaption></figure>
          <figure><div class="mini-pouch">${part('pouch')}${logo('badge', '배지를 붙인 파우치')}</div><figcaption><b>KIT POUCH</b></figcaption></figure>
          <figure><div class="sheet-stk">${logo('badge', '원형 스티커')}${logo('app-icon', '심볼 스티커')}${logo('stacked', '2단 스티커')}</div><figcaption><b>STICKER SHEET</b></figcaption></figure>
`)}
    </section>`;
})();
