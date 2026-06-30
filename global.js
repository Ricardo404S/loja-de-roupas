/* ================================================
   LANCE STORE — GLOBAL JS
   State management, cart, wishlist, routing, utils
   ================================================ */

// ===== PRODUCT DATABASE =====
const PRODUCTS = [
  // FEMININO
  { id: 1, name: "Vestido Midi Floral Boho", brand: "Farm", price: 289, oldPrice: 399, cat: "feminino", subcat: "vestidos", sizes: ["P","M","G","GG"], rating: 4.8, reviews: 234, isNew: false, discount: 28, color: "linear-gradient(140deg,#E991AC,#F6BFD0)", img: null },
  { id: 2, name: "Blusa de Seda Off-White Premium", brand: "Animale", price: 199, oldPrice: 320, cat: "feminino", subcat: "blusas", sizes: ["PP","P","M","G"], rating: 4.6, reviews: 89, isNew: false, discount: 38, color: "linear-gradient(140deg,#f0e6d3,#fff)", img: null },
  { id: 3, name: "Calça Alfaiataria Wide Leg", brand: "Colcci", price: 259, oldPrice: null, cat: "feminino", subcat: "calcas", sizes: ["34","36","38","40","42"], rating: 4.9, reviews: 412, isNew: true, discount: 0, color: "linear-gradient(140deg,#2B2630,#574d5c)", img: null },
  { id: 4, name: "Saia Midi Plissada Rosa", brand: "Farm", price: 169, oldPrice: 229, cat: "feminino", subcat: "saias", sizes: ["P","M","G"], rating: 4.7, reviews: 156, isNew: false, discount: 26, color: "linear-gradient(140deg,#F6BFD0,#FCE4EA)", img: null },
  { id: 5, name: "Sandália Plataforma Couro", brand: "Arezzo", price: 349, oldPrice: 499, cat: "calçados", subcat: "sandalias", sizes: ["35","36","37","38","39","40"], rating: 4.8, reviews: 321, isNew: false, discount: 30, color: "linear-gradient(140deg,#C7A06B,#E9D2A8)", img: null },
  { id: 6, name: "Bolsa Tote Canvas Estampada", brand: "Schutz", price: 429, oldPrice: 599, cat: "feminino", subcat: "bolsas", sizes: ["U"], rating: 4.5, reviews: 98, isNew: false, discount: 28, color: "linear-gradient(140deg,#D9799A,#E991AC)", img: null },
  { id: 7, name: "Tênis Chunky Plataforma Branco", brand: "Schutz", price: 499, oldPrice: null, cat: "calçados", subcat: "tenis", sizes: ["35","36","37","38","39"], rating: 4.9, reviews: 567, isNew: true, discount: 0, color: "linear-gradient(140deg,#f5f5f5,#e0e0e0)", img: null },
  { id: 8, name: "Vestido Linho Sustentável Off", brand: "Animale", price: 319, oldPrice: 459, cat: "feminino", subcat: "vestidos", sizes: ["P","M","G","GG"], rating: 4.7, reviews: 203, isNew: false, discount: 30, color: "linear-gradient(140deg,#f5e6d3,#E9D2A8)", img: null },

  // MASCULINO
  { id: 9, name: "Camiseta Básica Essentials", brand: "Reserva", price: 89, oldPrice: 129, cat: "masculino", subcat: "camisetas", sizes: ["P","M","G","GG","XGG"], rating: 4.6, reviews: 892, isNew: false, discount: 31, color: "linear-gradient(140deg,#2B2630,#423a48)", img: null },
  { id: 10, name: "Calça Jeans Slim Dark Blue", brand: "Levi's", price: 299, oldPrice: 399, cat: "masculino", subcat: "calcas", sizes: ["38","40","42","44","46"], rating: 4.8, reviews: 445, isNew: false, discount: 25, color: "linear-gradient(140deg,#1a2a4a,#2d3f6b)", img: null },
  { id: 11, name: "Polo Oxford Respirável", brand: "Dudalina", price: 219, oldPrice: null, cat: "masculino", subcat: "camisas", sizes: ["P","M","G","GG"], rating: 4.7, reviews: 178, isNew: true, discount: 0, color: "linear-gradient(140deg,#D9799A,#F6BFD0)", img: null },
  { id: 12, name: "Bermuda Chino Areia", brand: "Reserva", price: 159, oldPrice: 219, cat: "masculino", subcat: "bermudas", sizes: ["38","40","42","44"], rating: 4.5, reviews: 267, isNew: false, discount: 27, color: "linear-gradient(140deg,#E9D2A8,#f5e6d3)", img: null },
  { id: 13, name: "Tênis Runner Lite Carbon", brand: "Adidas", price: 549, oldPrice: 699, cat: "calçados", subcat: "tenis", sizes: ["39","40","41","42","43","44"], rating: 4.9, reviews: 1024, isNew: false, discount: 21, color: "linear-gradient(140deg,#1a1a2e,#2B2630)", img: null },
  { id: 14, name: "Tênis Air Foam Branco", brand: "Nike", price: 499, oldPrice: 649, cat: "calçados", subcat: "tenis", sizes: ["38","39","40","41","42","43"], rating: 4.8, reviews: 756, isNew: false, discount: 23, color: "linear-gradient(140deg,#f0f0f0,#ddd)", img: null },

  // ESPORTES
  { id: 15, name: "Legging Compressão 7/8", brand: "Mormaii", price: 149, oldPrice: 199, cat: "esportes", subcat: "academia", sizes: ["PP","P","M","G","GG"], rating: 4.7, reviews: 534, isNew: false, discount: 25, color: "linear-gradient(140deg,#E991AC,#C1607E)", img: null },
  { id: 16, name: "Top Esportivo Sustentação", brand: "Adidas", price: 129, oldPrice: null, cat: "esportes", subcat: "academia", sizes: ["PP","P","M","G"], rating: 4.6, reviews: 289, isNew: true, discount: 0, color: "linear-gradient(140deg,#2B2630,#E991AC)", img: null },
  { id: 17, name: "Shorts Running DryFit", brand: "Nike", price: 99, oldPrice: 149, cat: "esportes", subcat: "corrida", sizes: ["P","M","G","GG"], rating: 4.8, reviews: 612, isNew: false, discount: 34, color: "linear-gradient(140deg,#1a2a4a,#0d1b2a)", img: null },
  { id: 18, name: "Camiseta UV 50+ Beach", brand: "Mormaii", price: 79, oldPrice: 119, cat: "esportes", subcat: "praia", sizes: ["P","M","G","GG","XGG"], rating: 4.5, reviews: 198, isNew: false, discount: 34, color: "linear-gradient(140deg,#C7A06B,#2B2630)", img: null },

  // KIDS
  { id: 19, name: "Vestido Tie-Dye Colorido", brand: "Farm Kids", price: 119, oldPrice: 169, cat: "kids", subcat: "meninas", sizes: ["2","4","6","8","10","12"], rating: 4.8, reviews: 145, isNew: false, discount: 30, color: "linear-gradient(140deg,#F6BFD0,#E991AC,#C7A06B)", img: null },
  { id: 20, name: "Tênis Colorblock Kids", brand: "Adidas", price: 189, oldPrice: 249, cat: "kids", subcat: "calcados", sizes: ["28","29","30","31","32","33","34"], rating: 4.7, reviews: 87, isNew: false, discount: 24, color: "linear-gradient(140deg,#E991AC,#2B2630)", img: null },

  // BELEZA
  { id: 21, name: "Kit Perfume La Vie en Rose", brand: "L'Or Paris", price: 229, oldPrice: 329, cat: "beleza", subcat: "perfumes", sizes: ["U"], rating: 4.9, reviews: 432, isNew: false, discount: 30, color: "linear-gradient(140deg,#FCE4EA,#F6BFD0)", img: null },
  { id: 22, name: "Paleta de Sombras Rosé", brand: "MAC", price: 189, oldPrice: null, cat: "beleza", subcat: "maquiagem", sizes: ["U"], rating: 4.8, reviews: 278, isNew: true, discount: 0, color: "linear-gradient(140deg,#D9799A,#FCE4EA)", img: null },

  // OUTLET / SALE
  { id: 23, name: "Blazer Oversized Off-White", brand: "Colcci", price: 189, oldPrice: 499, cat: "sale", subcat: "feminino", sizes: ["P","M","G"], rating: 4.6, reviews: 89, isNew: false, discount: 62, color: "linear-gradient(140deg,#f5f5f5,#e8e0ec)", img: null },
  { id: 24, name: "Mochila Urbana Impermeável", brand: "Oakley", price: 249, oldPrice: 599, cat: "sale", subcat: "acessorios", sizes: ["U"], rating: 4.7, reviews: 234, isNew: false, discount: 58, color: "linear-gradient(140deg,#2B2630,#1a1a1a)", img: null },
];

// ===== CARREGAR PRODUTOS DO ADMIN (sobrescreve PRODUCTS se existir dados salvos) =====
(function loadAdminProducts() {
  const saved = localStorage.getItem('lance_admin_products');
  if (saved) {
    try {
      const adminList = JSON.parse(saved);
      // Substitui o array PRODUCTS pelos produtos do admin (apenas os com estoque > 0)
      PRODUCTS.length = 0;
      adminList.forEach(p => PRODUCTS.push(p));
    } catch(e) {
      console.warn('Erro ao carregar produtos do admin:', e);
    }
  } else {
    // Primeira vez: salva os PRODUCTS padrão no admin com estoque padrão 10
    const seeded = PRODUCTS.map(p => ({ ...p, stock: 10 }));
    localStorage.setItem('lance_admin_products', JSON.stringify(seeded));
  }
})();

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('lance_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('lance_wish') || '[]');
let currentPage = 'home';

// ===== SAVE STATE =====
function saveState() {
  localStorage.setItem('lance_cart', JSON.stringify(cart));
  localStorage.setItem('lance_wish', JSON.stringify(wishlist));
  updateHeaderCounts();
}

// ===== CART FUNCTIONS =====
function addToCart(productId, size = null) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  
  const key = `${productId}-${size}`;
  const existing = cart.find(i => i.key === key);
  
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ key, productId, size, qty: 1, product });
  }
  
  saveState();
  renderCartDrawer();
  if (window.renderCartPage) window.renderCartPage();
  showToast(`✅ ${product.name.slice(0,28)}... adicionado!`, 'success');
}

function removeFromCart(key) {
  cart = cart.filter(i => i.key !== key);
  saveState();
  renderCartDrawer();
  if (window.renderCartPage) window.renderCartPage();
}

function changeQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  if (item.qty === 0) removeFromCart(key);
  saveState();
  renderCartDrawer();
  if (window.renderCartPage) window.renderCartPage();
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.product.price * i.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

// ===== WISHLIST =====
function toggleWishlist(productId) {
  if (wishlist.includes(productId)) {
    wishlist = wishlist.filter(id => id !== productId);
    showToast('💔 Removido dos favoritos');
  } else {
    wishlist.push(productId);
    showToast('❤️ Adicionado aos favoritos!', 'success');
  }
  saveState();
  // Update all wish buttons on page
  document.querySelectorAll(`[data-wish="${productId}"]`).forEach(btn => {
    btn.classList.toggle('is-wished', wishlist.includes(productId));
  });
  if (window.renderWishlist) window.renderWishlist();
}

// ===== RENDER CART DRAWER =====

function renderCartDrawer() {
  const body = document.getElementById('cartDrawerBody');
  const foot = document.getElementById('cartDrawerFoot');
  const empty = document.getElementById('cartEmpty');
  const list = document.getElementById('cartItemsList');
  const total = document.getElementById('cartTotalDrawer');
  
  if (!body) return;
  
  if (cart.length === 0) {
    empty.style.display = 'flex';
    list.innerHTML = '';
    if (foot) foot.style.display = 'none';
  } else {
    empty.style.display = 'none';
    if (foot) foot.style.display = 'flex';
    list.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item__img" style="background:${item.product.color}">${item.product.img ? `<img src="${item.product.img}" alt="${item.product.name}" loading="lazy">` : ''}</div>
        <div class="cart-item__info">
          <div class="cart-item__brand">${item.product.brand}</div>
          <div class="cart-item__name">${item.product.name}</div>
          ${item.size && item.size !== 'U' ? `<small style="color:var(--ink-soft)">Tam: ${item.size}</small>` : ''}
          <div class="cart-item__qty">
            <button class="qty-btn" onclick="changeQty('${item.key}', -1)">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${item.key}', 1)">+</button>
          </div>
          <div class="cart-item__price">R$ ${(item.product.price * item.qty).toFixed(2).replace('.',',')}</div>
          <button class="cart-item__remove" onclick="removeFromCart('${item.key}')">Remover</button>
        </div>
      </div>
    `).join('');
    if (total) total.textContent = `R$ ${getCartTotal().toFixed(2).replace('.',',')}`;
  }
}

// ===== HEADER COUNTS =====
function updateHeaderCounts() {
  const cc = document.getElementById('cartCount');
  const wc = document.getElementById('wishlistCount');
  const count = getCartCount();
  if (cc) {
    cc.textContent = count;
    cc.style.display = count > 0 ? 'flex' : 'none';
  }
  if (wc) {
    wc.textContent = wishlist.length;
    wc.style.display = wishlist.length > 0 ? 'flex' : 'none';
  }
}

// ===== CART DRAWER TOGGLE =====
function openCartDrawer() {
  renderCartDrawer();
  document.getElementById('cartDrawer')?.classList.add('is-open');
  document.getElementById('drawerOverlay')?.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  document.getElementById('cartDrawer')?.classList.remove('is-open');
  document.getElementById('drawerOverlay')?.classList.remove('is-open');
  document.body.style.overflow = '';
}

// ===== TOAST =====
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `toast ${type ? 'toast--' + type : ''} show`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.className = 'toast'; }, 2800);
}

// ===== NAVIGATION / ROUTING =====
function resolveSitePath(relativePath) {
  const knownFolders = ['wishlist', 'cart', 'account', 'login', 'checkout'];
  const segments = window.location.pathname.split('/');
  const currentFolder = segments[segments.length - 2];
  const prefix = knownFolders.includes(currentFolder) ? '../' : '';
  return new URL(prefix + relativePath, window.location.href).href;
}

function openPLP(cat) {
  window.location.href = resolveSitePath(`plp.html?cat=${encodeURIComponent(cat)}`);
}

function openPDP(productId) {
  window.location.href = resolveSitePath(`pdp.html?id=${productId}`);
}

function openPage(page) {
  const folders = {
    home: 'index.html',
    cart: 'cart',
    wishlist: 'wishlist',
    account: 'account',
    login: 'login',
    checkout: 'checkout'
  };
  if (folders[page]) {
    const target = folders[page].endsWith('.html') ? folders[page] : `${folders[page]}/index.html`;
    window.location.href = resolveSitePath(target);
  }
}

// ===== PRODUCT CARD BUILDER =====
function buildProductCard(p, mini = false) {
  const discountBadge = p.discount ? `<span class="badge badge--off">-${p.discount}%</span>` : '';
  const newBadge = p.isNew ? `<span class="badge badge--new">Novo</span>` : '';
  const oldPriceHtml = p.oldPrice ? `<s>R$ ${p.oldPrice.toFixed(2).replace('.',',')}</s>` : '';
  const sizesHtml = p.sizes.slice(0,4).map(s => `<span class="size-dot">${s}</span>`).join('');
  const stars = '★'.repeat(Math.floor(p.rating)) + (p.rating % 1 >= 0.5 ? '½' : '');
  const isWished = wishlist.includes(p.id);
  const installment = Math.floor(p.price / 10);
  
  return `
    <div class="product-card" onclick="openPDP(${p.id})">
      <div class="product-card__media" style="background:${p.color}">
        ${p.img ? `<img class="product-card__img" src="${p.img}" alt="${p.name}" loading="lazy">` : ''}
        <div class="product-card__badges">${discountBadge}${newBadge}</div>
        <button class="product-card__wish ${isWished ? 'is-wished' : ''}" 
          data-wish="${p.id}"
          onclick="event.stopPropagation();toggleWishlist(${p.id})">
          <svg class="icon" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" ${isWished ? 'fill="var(--pink-600)"' : ''}/></svg>
        </button>
      </div>
      <div class="product-card__body">
        <div class="product-card__brand">${p.brand}</div>
        <h3>${p.name}</h3>
        <div class="product-card__rating">
          <span class="product-card__stars">${'★'.repeat(Math.floor(p.rating))}</span>
          <span>(${p.reviews})</span>
        </div>
        <div class="product-card__price">
          ${oldPriceHtml}
          <strong>R$ ${p.price.toFixed(2).replace('.',',')}</strong>
        </div>
        <div class="product-card__installment">ou 10x de R$ ${installment.toFixed(2).replace('.',',')} sem juros</div>
        <div class="product-card__sizes">${sizesHtml}</div>
        <button class="product-card__add" onclick="event.stopPropagation();addToCart(${p.id}, '${p.sizes[0]}')">
          Adicionar à sacola
        </button>
      </div>
    </div>
  `;
}

// ===== SEARCH SUGGESTIONS =====
const SUGGESTIONS = ['Vestido floral', 'Tênis branco', 'Calça jeans', 'Blusa de seda', 'Sandália plataforma', 'Bolsa tote', 'Legging academia', 'Shorts esportivo', 'Perfume', 'Blazer oversized'];

function initSearch() {
  const input = document.getElementById('searchInput');
  const sugg = document.getElementById('searchSuggestions');
  const btn = document.getElementById('searchBtn');
  if (!input || !sugg) return;

  input.addEventListener('input', () => {
    const val = input.value.trim().toLowerCase();
    if (!val) { sugg.classList.remove('is-open'); return; }
    const matches = SUGGESTIONS.filter(s => s.toLowerCase().includes(val)).concat(
      PRODUCTS.filter(p => p.name.toLowerCase().includes(val) || p.brand.toLowerCase().includes(val)).slice(0,3).map(p => p.name)
    ).slice(0,6);
    if (matches.length) {
      sugg.innerHTML = matches.map(m => `
        <div class="suggestion-item" onclick="doSearch('${m}')">
          <svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          ${m}
        </div>
      `).join('');
      sugg.classList.add('is-open');
    } else {
      sugg.classList.remove('is-open');
    }
  });

  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(input.value); });
  btn.addEventListener('click', () => doSearch(input.value));
  document.addEventListener('click', e => { if (!e.target.closest('.searchbar')) sugg.classList.remove('is-open'); });
}

function doSearch(term) {
  if (!term.trim()) return;
  window.location.href = resolveSitePath(`plp.html?q=${encodeURIComponent(term.trim())}`);
}

// ===== HEADER SCROLL SHADOW =====
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 8 ? '0 8px 32px -16px rgba(43,38,48,.2)' : 'none';
  }, { passive: true });
}

// ===== CART BUTTON OPENS DRAWER =====
function initCartBtn() {
  const cartBtn = document.querySelector('.cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  }
}

// ===== REVEAL ON SCROLL =====
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  els.forEach(el => obs.observe(el));
}

// ===== YEAR =====
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

// ===== MOBILE NAV =====
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('megaNav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('is-open');
      nav.style.display = nav.classList.contains('is-open') ? 'block' : '';
    });
  }
}

// ===== INIT ALL =====
document.addEventListener('DOMContentLoaded', () => {
  initSearch();
  initHeaderScroll();
  initCartBtn();
  initReveal();
  initYear();
  initMobileNav();
  updateHeaderCounts();
  renderCartDrawer();
});