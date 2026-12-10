const menu = document.querySelector('#menu');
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
const products = Array.from(document.querySelectorAll('.product'), (card) => ({
  card,
  title: card.querySelector('.product-name').textContent,
  description: card.querySelector('.product-description').textContent,
  price: card.querySelector('.product-price').textContent,
  image: card.querySelector('img').getAttribute('src'),
}));

const information = {
  account: { title: 'Account', description: '계정 기능은 준비 중입니다.' },
  bag: { title: 'Bag', description: '장바구니가 비어 있습니다.' },
  'material-detail': {
    title: 'The Texture of Snow.',
    description: document.querySelector('.craft .story-copy p:not(.eyebrow)').innerText,
    image: 'assets/craft.jpg',
  },
  'journal-detail': {
    title: 'A moment for tea.',
    description: document.querySelector('.journal .story-copy p:not(.eyebrow)').textContent,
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

document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.dataset.open;
    if (panel === 'menu') {
      menu.showModal();
      return;
    }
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
  product.card.addEventListener('click', () => showDetail(product));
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
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
});
compactHeader.addEventListener('change', ({ matches }) => {
  if (!matches && menu.open) menu.close();
});
