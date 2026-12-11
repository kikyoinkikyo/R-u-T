const menu = document.querySelector('#menu');
const menuToggle = document.querySelector('.menu-toggle');
const search = document.querySelector('#search');
const detail = document.querySelector('#detail');
const query = document.querySelector('#product-query');
const results = document.querySelector('.search-results');
const searchStatus = document.querySelector('#search-status');
const detailTitle = document.querySelector('#detail-title');
const detailDescription = document.querySelector('.detail-description');
const detailPrice = document.querySelector('.detail-price');
const detailImage = document.querySelector('.detail-image');
const compactHeader = matchMedia('(max-width: 74.99rem)');

// 카드의 내용을 읽어 검색과 상품 상세 보기에서 함께 사용한다.
const products = Array.from(document.querySelectorAll('.product, .catalog-card'), (card) => ({
  card,
  title: card.querySelector('.product-name, .catalog-name').textContent,
  description: card.querySelector('.product-description, .catalog-name-ko').textContent,
  price: card.querySelector('.product-price, .catalog-price').textContent,
  image: card.querySelector('img').getAttribute('src'),
}));

const information = {
  account: { title: 'Account', description: '계정 기능은 준비 중입니다.' },
  bag: { title: 'Bag', description: '장바구니가 비어 있습니다.' },
  'material-detail': {
    title: 'The Texture of Snow.',
    description: document.querySelector('.craft .story-copy p:not(.eyebrow)')?.innerText,
    image: 'assets/craft.jpg',
  },
  'journal-detail': {
    title: 'A moment for tea.',
    description: document.querySelector('.journal .story-copy p:not(.eyebrow)')?.textContent,
    image: 'assets/journal.jpg',
  },
};

function showDetail({ title, description, price, image }) {
  detailTitle.textContent = title;
  detailDescription.textContent = description;
  detailPrice.textContent = price || '';
  detailPrice.hidden = !price;
  detailImage.hidden = !image;
  if (image) {
    detailImage.src = image;
  } else {
    detailImage.removeAttribute('src');
  }
  detail.showModal();
}

function updateResults() {
  const keyword = query.value.trim().toLocaleLowerCase();
  const matches = products.filter(({ title, description }) =>
    `${title} ${description}`.toLocaleLowerCase().includes(keyword)
  );
  searchStatus.textContent = matches.length ? `${matches.length}개 상품` : '검색 결과가 없습니다.';
  results.replaceChildren(...matches.map((product) => {
    const item = document.createElement('li');
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = product.title;
    choice.addEventListener('click', () => {
      search.close();
      showDetail(product);
    });
    item.append(choice);
    return item;
  }));
}

// 열 때는 닫기 버튼에, X 또는 Escape로 닫을 때는 호출 버튼에 포커스가 돌아간다.
menuToggle.addEventListener('click', () => {
  if (!compactHeader.matches || menu.open) return;
  menu.showModal();
  menuToggle.setAttribute('aria-expanded', 'true');
});
menu.addEventListener('close', () => {
  menuToggle.setAttribute('aria-expanded', String(menu.open));
});

document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.dataset.open;
    if (menu.open) menu.close();
    if (panel === 'search') {
      query.value = '';
      updateResults();
      search.showModal();
      return;
    }
    showDetail(information[panel]);
  });
});

products.forEach((product) => {
  if (product.card.matches('button')) {
    product.card.addEventListener('click', () => showDetail(product));
  }
});
query.addEventListener('input', updateResults);

document.querySelectorAll('[data-info]').forEach((button) => {
  button.addEventListener('click', () => showDetail({
    title: button.dataset.info,
    description: '안내 페이지는 준비 중입니다.',
  }));
});

// 메뉴의 링크를 누르면 목적지로 이동하고 키보드 포커스도 함께 옮긴다.
menu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menu.close();
    if (!link.hash || link.origin !== location.origin ||
        link.pathname !== location.pathname || link.search !== location.search) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
});
compactHeader.addEventListener('change', ({ matches }) => {
  if (matches || !menu.open) return;
  menu.close();
  // 데스크톱에서는 햄버거 버튼이 숨겨지므로 첫 내비게이션 링크로 이동한다.
  document.querySelector('.desktop-nav a').focus({ preventScroll: true });
});

// 주소가 가리키는 내부 섹션과 같은 사이트에서 이동한 진입은 바로 표시한다.
function showSiteIntro() {
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type === 'back_forward') return;

  const referringPage = document.referrer && new URL(document.referrer);
  const internalVisit = referringPage && location.origin !== 'null' &&
    referringPage.origin === location.origin && referringPage.pathname !== location.pathname;
  if (navigation?.type !== 'reload' && (location.hash || internalVisit)) return;

  const intro = document.querySelector('#site-intro');
  if (!intro) return;
  // 두 화면 중 하나를 처음에만 선택한다. 리사이즈는 CSS에서 처리한다.
  const dark = Math.random() < 0.5;
  const darkEntry = intro.querySelector('.intro-dark-entry');
  const lightContent = intro.querySelector('.intro-light-content');
  const entry = dark ? darkEntry : lightContent.querySelector('[data-enter-site]');

  intro.dataset.theme = dark ? 'dark' : 'light';
  darkEntry.hidden = !dark;
  lightContent.hidden = dark;
  // 모달이 열린 동안 뒤의 메뉴와 랜딩에는 키보드·포인터가 닿지 않는다.
  intro.addEventListener('cancel', (event) => event.preventDefault());
  entry.addEventListener('click', () => {
    intro.close();
    // 본문으로 포커스를 넘기되, 랜딩은 항상 맨 위부터 보여 준다.
    document.querySelector('#hero-title').focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, { once: true });

  intro.showModal();
}

showSiteIntro();
