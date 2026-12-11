'use strict';
// 실제 확인된 4개 가격만 사용. 나머지는 null(가격 미정)으로 관리.
const catalog = [
  {id:'ribbed-glass-teapot',name:'Ribbed Glass Teapot',ko:'리브드 유리 다관',price:null,category:'teapots',material:'glass'},
  {id:'snow-gaiwan',image:'snow-gaiwan.jpg',name:'Snow Gaiwan',ko:'스노우 개완',price:68000,category:'gaiwans',material:'glass'},
  {id:'sage-teapot',image:'sage-teapot.jpg',name:'Sage Teapot',ko:'세이지 다관',price:58000,category:'teapots',material:'ceramic'},
  {id:'sand-tea-bowl',image:'sand-tea-bowl.jpg',name:'Sand Tea Bowl',ko:'샌드 티볼',price:32000,category:'tea-bowls',material:'ceramic'},
  {id:'frost-teacup',image:'frost-teacup.jpg',name:'Frost Teacup',ko:'프로스트 찻잔',price:24000,category:'teacups',material:'glass'},
  {id:'ivory-ceramic-teapot',name:'Ivory Ceramic Teapot',ko:'아이보리 세라믹 다관',price:null,category:'teapots',material:'ceramic'},
  {id:'petal-glass-teacup',name:'Petal Glass Teacup',ko:'페탈 유리 찻잔',price:null,category:'teacups',material:'glass'},
  {id:'charcoal-ceramic-teapot',name:'Charcoal Ceramic Teapot',ko:'차콜 세라믹 다관',price:null,category:'teapots',material:'ceramic'},
  {id:'frosted-glass-pitcher',name:'Frosted Glass Pitcher',ko:'프로스트 유리 공도배',price:null,category:'accessories',material:'glass'},
  {id:'blue-floral-teapot',name:'Blue Floral Teapot',ko:'블루 플로럴 다관',price:null,category:'teapots',material:'ceramic'},
  {id:'celadon-teacup',name:'Celadon Teacup',ko:'청자 찻잔',price:null,category:'teacups',material:'ceramic'},
  {id:'clear-glass-pitcher',name:'Clear Glass Pitcher',ko:'투명 유리 공도배',price:null,category:'accessories',material:'glass'},
  {id:'ivory-tea-scoop',name:'Ivory Tea Scoop',ko:'아이보리 차칙',price:null,category:'accessories',material:'ceramic'}
];

const shop = document.querySelector('.catalog');
const grid = shop.querySelector('.catalog-grid');
const count = shop.querySelector('.catalog-count');
const empty = shop.querySelector('.catalog-empty');
const categories = [...shop.querySelectorAll('[data-category]')];
const materials = [...shop.querySelectorAll('[name="material"]')];
const panels = [...shop.querySelectorAll('[data-panel]')];
const formatPrice = new Intl.NumberFormat('ko-KR');
let category = 'all';

function makeCard(product, featured, index) {
  const card = document.createElement('article');
  card.className = featured ? 'catalog-card catalog-featured' : 'catalog-card';
  card.dataset.product = product.id;
  card.tabIndex = 0;
  const price = product.price === null ? '가격 미정' : '₩' + formatPrice.format(product.price);

  // 카탈로그 데이터는 이 파일에 정의된 상품만 사용한다.
  card.innerHTML = `
    <div class="catalog-media">
      <img src="assets/${product.image ?? product.id + '.webp'}" alt="" loading="${index < 5 ? 'eager' : 'lazy'}" decoding="async">
    </div>
    <div class="catalog-info">
      <div>
        <h2 class="catalog-name" lang="en">${product.name}</h2>
        <p class="catalog-name-ko">${product.ko}</p>
      </div>
      <p class="catalog-price">${price}</p>
    </div>`;
  return card;
}

function renderCatalog() {
  const sort = shop.querySelector('[name="sort"]:checked').value;
  const selected = materials.filter(input => input.checked).map(input => input.value);
  const list = catalog.filter(product =>
    (category === 'all' || product.category === category) &&
    (!selected.length || selected.includes(product.material))
  );
  if (sort !== 'recommended') {
    const direction = sort === 'price-asc' ? 1 : -1;
    list.sort((a, b) => {
      if (a.price === null || b.price === null) {
        return Number(a.price === null) - Number(b.price === null);
      }
      return direction * (a.price - b.price);
    });
  }

  const mosaic = sort === 'recommended' && !selected.length && list.length >= 5;
  grid.classList.toggle('catalog-mosaic', mosaic);
  grid.replaceChildren(...list.map((product, index) => makeCard(product, mosaic && index === 0, index)));
  count.textContent = list.length + (list.length === 1 ? ' Product' : ' Products');
  empty.hidden = list.length > 0;
}

function setPanel(button, open) {
  button.setAttribute('aria-expanded', String(open));
  button.querySelector('.catalog-indicator').textContent = open ? '−' : '+';
  document.getElementById(button.dataset.panel).hidden = !open;
}

categories.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.category;
  categories.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  renderCatalog();
}));
shop.addEventListener('change', renderCatalog);
shop.querySelector('.catalog-reset').addEventListener('click', () => {
  materials.forEach(input => { input.checked = false; });
  renderCatalog();
});
panels.forEach(button => button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'false';
  panels.forEach(choice => setPanel(choice, open && choice === button));
}));
shop.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = panels.find(button => button.getAttribute('aria-expanded') === 'true');
  if (!open) return;
  setPanel(open, false);
  open.focus();
});

renderCatalog();
