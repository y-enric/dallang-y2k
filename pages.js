// 홈·스토리·숍·상세·장바구니: 이야기와 설명을 담은 편집형 구성
(() => {
  const head = (no, label, title, desc) => `
    <div class="sec-head" data-reveal>
      <p class="sec-no"><b>${no}</b> ${label}</p>
      <h2>${title}</h2>
      <p class="lead">${desc}</p>
    </div>`;
  const img = (name, alt, cls = '') => `<img class="${cls}" src="${asset(name)}" alt="${alt}" loading="lazy" onerror="this.remove()">`;
  const steps = (list) => `<ol class="steps">${list.map(([n, t, d, pic]) => `
    <li data-reveal><div class="step-pic">${img(pic, t)}</div><b>${n}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;

  // 컬렉션: 상점의 예시 디자인을 그대로 큰 고리에 겁니다.
  const sampleList = () => PRODUCTS.filter((p) => p.cat === 'SAMPLE');
  const hanging = () => `
    <div class="hang" aria-label="컬렉션 키링 ${sampleList().length}개">
      <i class="bigring"></i>
      ${sampleList().map((p, i) => `<canvas class="h${i + 1}" data-id="${p.id}" width="300" height="680" role="img" aria-label="${p.name}"></canvas>`).join('')}
      <i class="spark" style="left:22%;top:34%;--s:30px"></i><i class="spark" style="left:76%;top:20%;--s:42px;animation-delay:-1s"></i><i class="spark" style="left:58%;top:70%;--s:24px;animation-delay:-.5s"></i>
    </div>
    <ul class="picks">${sampleList().map((p) => `<li><a href="#product/${p.id}"><b>${p.name}</b><span>${won(p.price)}</span></a></li>`).join('')}</ul>`;
  // 쿠팡 파트너스 제휴 배너: 대가성 문구를 배너 바로 옆에 눈에 띄게 둡니다.
  const partnerHTML = () => `
    <section class="partner" aria-label="제휴 링크">
      <div class="partner-win">
        <div class="win-bar"><span>♥ partner_link.exe</span><em>─ □ ×</em></div>
        <div class="partner-body">
          <div class="partner-banners">
            <iframe src="https://coupa.ng/crAmM2" width="120" height="240" frameborder="0" scrolling="no" referrerpolicy="unsafe-url" title="쿠팡 파트너스 제휴 배너 1"></iframe>
            <iframe src="https://coupa.ng/crAnKY" width="120" height="240" frameborder="0" scrolling="no" referrerpolicy="unsafe-url" title="쿠팡 파트너스 제휴 배너 2"></iframe>
          </div>
          <div class="partner-banners">
            <iframe src="https://coupa.ng/crAnXP" width="120" height="240" frameborder="0" scrolling="no" referrerpolicy="unsafe-url" title="쿠팡 파트너스 제휴 배너 3"></iframe>
            <iframe src="https://coupa.ng/crAnT5" width="120" height="240" frameborder="0" scrolling="no" referrerpolicy="unsafe-url" title="쿠팡 파트너스 제휴 배너 4"></iframe>
          </div>
          <div class="partner-text">
            <p class="partner-tag">광고 · 제휴 링크</p>
            <p class="partner-law">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
            <p class="partner-note">위 배너 네 개는 외부 쇼핑몰(쿠팡)로 연결되는 링크예요. 달랑이 파는 상품이 아니며, 달랑 사이트에서는 실제 판매와 결제가 이루어지지 않아요.</p>
          </div>
        </div>
      </div>
    </section>`;

  pages.home = () => `
    ${posterHTML()}
    <div class="ticker" aria-hidden="true"><span>${'knot ✦ bead ✦ dallang ♥ '.repeat(12)}</span></div>

    <section class="sec intro">
      ${head('00', 'WHAT IS DALLANG', '사는 키링이 아니라,<br><em>내가 엮는</em> 키링', '달랑은 2000년대 초의 손놀이를 지금의 감각으로 다시 만드는 키링 브랜드예요. 끈을 매듭짓고, 구슬과 단추를 끼우고, 가방이나 폰에 답니다.')}
      <div class="pillars">
        <a href="#shop/SAMPLE" data-reveal><b>01</b><h3>SAMPLE</h3><p>달랑이 먼저 엮어 본 예시 디자인. 어떤 조합이 좋을지 고민될 때.</p><span>보러 가기 →</span></a>
        <a href="#shop/DIY%20KIT" data-reveal><b>02</b><h3>DIY KIT</h3><p>끈, 고리, 부품을 담은 서랍 포켓. 손으로 직접 엮고 싶을 때.</p><span>구성 보기 →</span></a>
        <a href="custom/index.html" data-reveal><b>03</b><h3>CUSTOM STUDIO</h3><p>화면에서 먼저 엮어 보는 공방. 만든 조합을 그대로 담을 수 있어요.</p><span>시작하기 →</span></a>
      </div>
    </section>

    <section class="sec why">
      ${head('01', 'WHY WE START', '똑같은 것 말고,<br>내 것 같은 것', '누구나 비슷한 물건을 드는 시대에 작은 키링 하나는 가장 쉬운 자기표현이에요. 달랑은 “고르는 재미”에 “만드는 손맛”을 더합니다.')}
      <div class="why-grid">
        <figure data-reveal>${img('drawer', '끈과 구슬이 가득한 서랍')}<figcaption>그때, 서랍에는 늘 만들다 만 것들이 있었어요.</figcaption></figure>
        <div class="livechat"></div>
      </div>
    </section>

    <section class="sec how">
      ${head('02', 'HOW IT WORKS', '네 번의 손동작이면<br>달랑', '설치와 가입 없이 약 2분이면 끝나요. 각 단계에서 고른 것이 바로 키링에 반영돼요.')}
      ${steps([
        ['STEP 1', '엮고', '끈 두 가지 색을 고르고 좌우로 당겨 매듭을 지어요. 코브라, 나선, 외매듭.', 'hands'],
        ['STEP 2', '끼우고', '구슬, 단추, 참 10종 가운데 최대 7개를 원하는 순서로.', 'desk'],
        ['STEP 3', '달고', '가방 4종, 폰 4종 중에 골라 걸고 흔들어 봐요.', 'pocket'],
        ['STEP 4', '자랑해', '이름표를 붙여 이미지로 저장하거나 링크로 선물해요.', 'friends'],
      ])}
    </section>

    ${knotGuideHTML('KNOT')}

    <section class="denim" style="background-image:url('${asset('denim')}')">
      <a class="pet" href="custom/index.html" data-reveal aria-label="CUSTOM 체험 시작">
        ${img('pet', '')}<span class="screen">dallang<br>play me!<b>♥♥♥</b></span>
      </a>
      <div data-reveal><p class="sec-no"><b>03</b> CUSTOM · 직접 만들기</p><h2>네 키링을<br>키워봐</h2><p class="lead">옷 입히기 게임처럼 부품을 골라 붙이는 온라인 공방이에요. 나만의 키링을 만들고 친구들과 공유해 보세요.</p><p style="margin-top:22px"><a class="btn" href="custom/index.html">CUSTOM 시작</a></p></div>
      ${img('patches', '', 'patch')}<i class="patch-piece bear" style="background-image:url('${asset('patches')}')"></i><i class="patch-piece rainbow" style="background-image:url('${asset('patches')}')"></i>
    </section>

    <section class="album">
      <p class="over"><b>04</b> COLLECTION · 골라 담기</p>
      <h2 data-reveal>EVERY DRAWER<br><span>★ HAS A STAR ★</span></h2>
      <p class="lead"><strong>직접 만들기 어렵다면, 컬렉션에서 골라요.</strong><br>달랑이 CUSTOM 부품으로 먼저 엮어 둔 네 가지 예시 디자인이에요.</p>
      ${hanging()}
      <p><a class="btn" href="#shop/SAMPLE">컬렉션에서 고르기</a></p>
    </section>

    <section class="pack">
      <div class="pouch" data-reveal>
        ${img('pouch', '핑크 글리터 파우치 패키지 시안', 'base')}
        <div class="label oval">CERTIFIED DALLANG<br>DRAWER POCKET<i></i></div>
        <div class="label card2">daily dose of knots<img src="logo/main-small.svg" alt="dallang">stay bright, tie it tight</div>
        <div class="label heart">knot<br>your<br>drawer</div>
      </div>
      <div data-reveal><p class="sec-no"><b>05</b> PACKAGE</p><h2>서랍을<br>그대로 포장해</h2><p class="lead">DIY 키트는 속이 비치는 글리터 파우치에 담아요. 다 만들고 나면 부품 주머니로 계속 쓸 수 있게 설계한 시안이에요.</p><ul><li>파라코드 2줄과 카라비너</li><li>구슬, 단추, 참 6개</li><li>스티커와 원형 배지</li></ul><a class="btn" href="#shop/DIY%20KIT">키트 보기</a></div>
    </section>

    <section class="mix">
      ${img('cd', '스티커를 붙인 CD', 'disc')}
      <div data-reveal><p class="sec-no"><b>06</b> LOOKBOOK</p><h2>drawer<br>diary</h2><p class="lead">달랑이 있는 하루를 다이어리에 붙였어요. 거울 셀카, 뒷주머니, 책상 위의 낙서까지 한 장씩 넘겨 보세요.</p><p style="margin-top:20px"><a class="btn alt" href="#lookbook">다이어리 펼치기</a></p>
        <div class="stickers"><span>&lt;333*</span><span>달랑 M3!</span><span>KNOT-0H!</span><span>so cute!</span><span>I ♥ BEADS</span></div></div>
    </section>

    ${partnerHTML()}`;

  pages.about = () => `
    <section class="cover">
      <p class="sec-no"><b>STORY</b> ISSUE 01 · DRAWER 2004</p>
      <h1>버리지 못한 것에는<br><em>이유가 있다</em></h1>
      <p class="lead">달랑은 오래된 서랍에서 시작한 가상의 브랜드 이야기예요.</p>
      <div class="collage">${img('mirror', '거울 셀카')}${img('flatlay', '2000년대 소품')}${img('friends', '친구의 손과 키링')}</div>
    </section>

    <section class="sec letter">
      <p class="sec-no" data-reveal><b>PROLOGUE</b></p>
      <blockquote data-reveal>배터리가 나간 폴더폰에 키링이 그대로 달려 있었다.<br>색은 촌스럽고 매듭은 삐뚤었는데, 이상하게 버릴 수가 없었다.<br>그건 열네 살의 내가 <em>가장 나답다고 고른 것</em>이었으니까.</blockquote>
    </section>

    <section class="sec">
      ${head('A', 'TIMELINE', '그때에서 지금으로', '달랑이 해석한 흐름이에요. 손으로 꾸미던 놀이가 다시 가방 위로 올라왔습니다.')}
      <ol class="timeline">
        <li data-reveal><b>2000s</b><h3>폰줄과 와펜</h3><p>폰, 필통, 가방. 가진 물건에 무언가를 매달아 내 것임을 표시했어요.</p></li>
        <li data-reveal><b>2010s</b><h3>미니멀의 시간</h3><p>케이스는 투명해지고 가방은 단정해졌어요. 장식은 서랍으로 들어갔습니다.</p></li>
        <li data-reveal><b>NOW</b><h3>다시, 더 많이</h3><p>백꾸와 키꾸처럼 꾸미기가 돌아왔어요. 이번에는 취향을 직접 조합합니다.</p></li>
      </ol>
    </section>

    <section class="chapter c1"><div><p class="eyebrow">CHAPTER 01 · 서랍</p><h2 data-reveal>서랍을 열었더니<br>2004년이 있었다</h2><p data-reveal>엉킨 끈, 배터리가 나간 폴더폰, 한 짝만 남은 구슬. 쓸모는 사라졌지만 그때의 취향은 그대로 남아 있었어요.</p></div>${photo('drawer', '끈과 구슬, 폴더폰이 가득한 서랍')}</section>
    <section class="chapter c2">${photo('hands', '파라코드를 매듭짓는 손')}<div><p class="eyebrow">CHAPTER 02 · 매듭</p><h2 data-reveal>매듭은<br>시간을 묶는 방식</h2><p data-reveal>왼쪽, 오른쪽, 다시 왼쪽. 쉬는 시간 책상 밑에서 하던 손놀림은 설명 없이도 기억나요. 느리게 한 칸씩 쌓이는 감각이 달랑의 첫 번째 재료예요.</p></div></section>
    ${knotGuideHTML('KNOT')}
    <section class="chapter c3"><div><p class="eyebrow">CHAPTER 03 · 끼움</p><h2 data-reveal>구슬과 단추<br>끼우기</h2><p data-reveal>구슬, 단추, 참을 원하는 순서로 끈에 끼워요. 순서만 바꿔도 전혀 다른 키링이 돼요.</p></div><div class="floating" data-reveal><canvas data-id="aqua-mail" width="300" height="640" class="swing"></canvas><canvas data-id="orange-crush" width="300" height="640" class="swing late"></canvas></div></section>
    <section class="chapter c4">${photo('street', '키링을 단 실버 숄더백')}<div><p class="eyebrow">CHAPTER 04 · 달기</p><h2 data-reveal>가방과 폰에<br>달기</h2><p data-reveal>완성한 키링은 가방 고리나 폰 스트랩에 걸어요. 걸을 때마다 달랑달랑 흔들려요.</p><p data-reveal><a class="btn" href="custom/index.html">내 이야기 엮기</a></p></div></section>


    ${targetHTML()}

    ${identityHTML()}`;

  // 타겟과 마케팅 방향 (설문·판매 데이터가 없는 기획 가설)
  const cards = (cls, list) => `<ol class="${cls}">${list.map(([k, t, p]) => `<li data-reveal><small>${k}</small><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>`;
  const targetHTML = () => `
    <section class="sec target">
      ${head('T', 'TARGET & MARKETING', '누구에게<br>어떻게 닿을까', '달랑은 2000년대 초에 10대를 보낸 30대와, 지금 Y2K를 좋아하는 10대·20대를 핵심 타깃으로 잡았어요.')}
      <div class="age" data-reveal>
        <p><small>CORE A</small><b>30대</b><span>그때의 폰줄과 와펜을 기억하는 세대</span></p>
        <p><small>CORE B</small><b>10~20대</b><span>지금 Y2K를 새롭게 즐기는 세대</span></p>
        <p class="on"><small>만나는 지점</small><b>내 맘대로</b><span>직접 고르고 꾸미는 재미</span></p>
      </div>
      ${cards('t-cards', [
        ['PERSONA A · 가상 인물', '지연, 36살 직장인', '출근 가방은 단정하지만 작은 데서는 취향을 드러내고 싶어요. 그때의 색이 반갑되 유치하지 않아야 해요.'],
        ['PERSONA B · 가상 인물', '하린, 19살 대학 새내기', '남들과 같은 키링은 싫어요. 가방을 꾸미고, 친구와 맞추고, 사진으로 자랑해요.'],
        ['POSITIONING', '다시 만드는 Y2K', '완성품을 고르는 키링과 재료부터 구해야 하는 공예 사이. 2분 체험으로 먼저 만들어 보고 고릅니다.'],
      ])}
      <h3 class="t-title" data-reveal>알게 되고, 만들고, 나누는 흐름</h3>
      ${cards('t-flow', [
        ['01 발견', '그때 그 감성', '인스타그램 짧은 영상과 다이어리 룩북으로 추억을 건드려요.'],
        ['02 체험', 'CUSTOM 2분', '가입 없이 화면에서 끈, 매듭, 부품을 골라 봐요.'],
        ['03 공유', '친구에게 자랑', '완성 이미지를 저장하고 선물 링크를 보내요.'],
        ['04 구매', '손으로 다시', '내 조합을 담거나 DIY 키트로 직접 엮어요.'],
      ])}
      <p class="t-note">설문이나 판매 데이터가 아닌, 기획 단계의 가설이에요.</p>
    </section>`;

  const CATS = {
    ALL: ['전체', '서랍 속 모든 것. 완성품부터 부품, 가방까지.'],
    SAMPLE: ['예시 디자인', '달랑이 먼저 엮어 본 조합이에요. 그대로 담거나 CUSTOM에서 바꿔 만들어 보세요.'],
    'DIY KIT': ['DIY 키트', '처음이어도 괜찮은 구성. 파우치에 담아 드려요(가상).'],
    PARTS: ['부품', '구슬과 단추만 골라 내 키링에 더해요.'],
    BAG: ['가방', '키링이 주인공이 되는 바탕.'],
  };
  pages.shop = (cat = 'ALL') => {
    const now = Object.hasOwn(CATS, cat) ? cat : 'ALL';
    return `
      <section class="pagehero">
        <div><p class="sec-no"><b>SHOP</b> ${now}</p><h1>${CATS[now][0]}</h1><p class="lead">${CATS[now][1]}</p></div>
        <div class="hero-rings">${sampleList().map((p) => `<canvas data-id="${p.id}" width="300" height="640" role="img" aria-label="${p.name}"></canvas>`).join('')}</div>
      </section>
      <section class="wrap">
        <div class="filters">${Object.keys(CATS).map((c) => `<a class="chip ${c === now ? 'on' : ''}" href="#shop/${encodeURIComponent(c)}">${c}</a>`).join('')}</div>
        <div class="grid">${PRODUCTS.filter((p) => now === 'ALL' || p.cat === now).map((p) => card(p).replace('</h3>', `</h3><small class="tagline">${p.desc}</small>`)).join('')}</div>
      </section>
      <section class="feature" data-reveal>
        ${img('flatlay', '2000년대 소품 플랫레이')}
        <div><p class="sec-no"><b>NOT FOUND?</b></p><h2>원하는 조합이<br>없다면</h2><p class="lead">CUSTOM에서 직접 엮고 장바구니에 담을 수 있어요. 내가 만든 키링은 ${won(CUSTOM_PRICE)}(가상 가격)이에요.</p><p style="margin-top:18px"><a class="btn" href="custom/index.html">직접 만들기</a></p></div>
      </section>`;
  };

  const SHOTS = { SAMPLE: ['street', 'pocket'], 'DIY KIT': ['desk', 'hands'], PARTS: ['drawer', 'desk'], BAG: ['street', 'mirror'] };
  const DETAIL = {
    SAMPLE: [['구성', '완성 키링 1개, 카라비너, 태그'], ['크기', '길이 약 18cm (설정값)'], ['다는 법', '카라비너를 가방 고리나 벨트 루프에 걸어요']],
    'DIY KIT': [['구성', '파라코드 2줄, 카라비너 1개, 구슬·단추·참 6개, 파우치'], ['소요 시간', '처음이면 약 20분 (설정값)'], ['난이도', '매듭이 처음이어도 가능']],
    PARTS: [['구성', '부품 1개'], ['구멍', '파라코드 두 줄이 지나가는 큰 구멍'], ['추천', '단추와 구슬을 번갈아 끼우면 리듬이 생겨요']],
    BAG: [['구성', '가방 1개'], ['특징', '키링을 여러 개 걸 수 있는 고리'], ['추천', '예시 디자인 키링 2~3개를 겹쳐 달기']],
  };
  pages.product = (id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return pages.shop();
    const shots = SHOTS[p.cat];
    return `
      <section class="wrap detail">
        <div>
          <div class="stagebox">
            <div class="thumb big" style="background-color:${p.bg}">${art(p, 700)}</div>
            <img class="shot" alt="${p.name} 스타일링 컷" hidden>
          </div>
          <div class="shotbar"><button data-shot="" aria-pressed="true">상품</button>${shots.map((s) => `<button data-shot="${s}" aria-pressed="false"><img src="${asset(s)}" alt="스타일링 컷"></button>`).join('')}</div>
        </div>
        <div>
          <p class="eyebrow">${p.cat}</p><h1>${p.name}</h1><p class="price">${won(p.price)}</p>
          <p class="lead">${p.desc}</p>
          ${p.designs ? `<div class="filters" aria-label="디자인 선택">${p.designs.map((d, i) => `<button class="design" data-design="${d}" aria-label="디자인 ${i + 1}" aria-pressed="${i === 0}"><img src="${asset(d)}" alt=""></button>`).join('')}</div>` : ''}
          <p class="buy"><button class="btn" data-add="${p.id}">장바구니 담기</button> <a class="btn alt" href="custom/index.html">직접 만들기</a></p>
          ${DETAIL[p.cat].map(([k, v], i) => `<details ${i === 0 ? 'open' : ''}><summary>${k}</summary><p>${v}</p></details>`).join('')}
          <details><summary>안내</summary><p>포트폴리오용 가상 상품이라 실제 판매와 배송은 없어요. 작은 부품은 어린이 손에 닿지 않게 해 주세요.</p></details>
        </div>
      </section>
      <section class="sec">
        ${head('✦', 'STYLE WITH', '같이 달면 예쁜 것', '색이 겹치지 않게 두세 개를 섞어 달아 보세요.')}
        <div class="grid">${PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4).map(card).join('')}</div>
      </section>`;
  };

  const baseCart = pages.cart;
  pages.cart = () => `
    <section class="pagehero small"><div><p class="sec-no"><b>CART</b></p><h1>내 서랍</h1><p class="lead">담아 둔 키링을 확인해요. 결제는 일어나지 않아요.</p></div>${img('pet', '', 'hero-obj')}</section>
    ${baseCart().replace('<h1>CART</h1>', '')}
    <section class="sec">${head('✦', 'ONE MORE', '하나 더 끼워볼까?', '자주 함께 담기 좋은 부품과 완성 키링이에요.')}<div class="grid">${PRODUCTS.slice(6, 9).concat(PRODUCTS[1]).map(card).join('')}</div></section>`;

  view.addEventListener('click', (e) => {
    const button = e.target.closest('[data-shot]');
    if (!button) return;
    const name = button.dataset.shot;
    const shot = view.querySelector('.stagebox .shot');
    if (name) shot.src = asset(name);
    shot.hidden = !name;
    view.querySelector('.stagebox .thumb').hidden = !!name;
    view.querySelectorAll('[data-shot]').forEach((b) => b.setAttribute('aria-pressed', b === button));
  });

  render();
  startIntro();
})();
