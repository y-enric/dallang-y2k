// 가상 상품 목록. 키링 이미지는 부품 사진을 조합해 그립니다.
const keyring = (cord, cord2, knot, beads) => ({ cord, cord2, knot, knots: 6, beads });

const PRODUCTS = [
  { id: 'cherry-pop', cat: 'SAMPLE', name: '체리팝 04', price: 18000, bg: '#ff9ad0', look: keyring('#ff3ea5', '#ffe53d', 'cobra', ['bead-donut-pink', 'button-pink', 'charm-heart']), desc: '쉬는 시간마다 만지작거리던 그 분홍색.' },
  { id: 'lime-signal', cat: 'SAMPLE', name: '라임 시그널', price: 18000, bg: '#35d6e8', look: keyring('#c6f432', '#ff3ea5', 'spiral', ['bead-star-lime', 'bead-dot-white', 'charm-butterfly']), desc: '문자 도착 알림처럼 톡 튀는 조합.' },
  { id: 'aqua-mail', cat: 'SAMPLE', name: '아쿠아 메일', price: 19000, bg: '#ffe53d', look: keyring('#35d6e8', '#b8a1ff', 'round', ['bead-blob-blue', 'bead-jelly-purple', 'button-yellow']), desc: '밤새 쓴 메일 제목 같은 파랑.' },
  { id: 'orange-crush', cat: 'SAMPLE', name: '오렌지 크러쉬', price: 19000, bg: '#b8a1ff', look: keyring('#ff8a1f', '#35d6e8', 'cobra', ['bead-chunk-orange', 'button-yellow', 'bead-blob-blue']), desc: '방과 후 자판기 음료의 색.' },
  { id: 'kit-pink', cat: 'DIY KIT', name: '핑크 서랍 키트', price: 15000, bg: '#c6f432', look: keyring('#ff3ea5', '#b8a1ff', 'cobra', ['bead-donut-pink', 'bead-jelly-purple']), desc: '끈 2줄, 고리 1개, 구슬과 단추 6개.' },
  { id: 'kit-aqua', cat: 'DIY KIT', name: '아쿠아 서랍 키트', price: 15000, bg: '#ff9ad0', look: keyring('#35d6e8', '#c6f432', 'spiral', ['bead-blob-blue', 'bead-star-lime']), desc: '처음 엮는 사람을 위한 구성.' },
  { id: 'bead-donut', cat: 'PARTS', name: '울퉁 도넛 구슬', price: 3000, bg: '#fff7b8', img: 'bead-donut-pink', desc: '손으로 빚은 듯한 큰 구멍 구슬.' },
  { id: 'bead-star', cat: 'PARTS', name: '라임 별 구슬', price: 3000, bg: '#fff7b8', img: 'bead-star-lime', desc: '어디에 끼워도 튀는 별.' },
  { id: 'button-cherry', cat: 'PARTS', name: '왕단추 체리', price: 2500, bg: '#fff7b8', img: 'button-pink', desc: '구멍 네 개짜리 커다란 단추.' },
  { id: 'bag-silver', cat: 'BAG', name: '서랍 숄더백', price: 59000, bg: '#bfe6ff', img: 'bag-pink', designs: ['bag-pink', 'bag-chrome', 'bag-denim'], desc: '키링을 주렁주렁 달기 좋은 고리가 있어요.' },
  { id: 'bag-bowling', cat: 'BAG', name: '레오파드 미니백', price: 55000, bg: '#ffe53d', img: 'bag-leopard', desc: '손에 쏙 들어오는 둥근 가방.' },
];
