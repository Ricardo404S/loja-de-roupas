/* =============================================
   LANCE STORE — PLP JS
   Filtering, sorting, pagination, view toggle
   ============================================= */

const ITEMS_PER_PAGE = 12;
let currentPage_plp = 1;
let filteredProducts = [];
let activeFilters = {
  cat: 'todos',
  price: 'all',
  sizes: [],
  brands: [],
  discounts: [],
  sort: 'relevance',
  search: ''
};

// ===== READ URL PARAMS =====
function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  const q = params.get('q');

  if (cat) {
    activeFilters.cat = cat;
    // Set radio
    const radio = document.querySelector(`input[name="cat"][value="${cat}"]`);
    if (radio) radio.checked = true;
    // Update breadcrumb & title
    const names = {
      todos: 'Todos os produtos', feminino: 'Feminino', masculino: 'Masculino',
      kids: 'Kids', calçados: 'Calçados', esportes: 'Esportes',
      beleza: 'Beleza', sale: '🔥 Outlet', verao: 'Verão 2025',
      'mais-vendidos': 'Mais Vendidos', lancamentos: 'Lançamentos', marcas: 'Marcas'
    };
    const label = names[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
    document.getElementById('plpTitle').textContent = label;
    document.getElementById('breadcrumbCat').textContent = label;
    document.title = `${label} — Lance Store`;
  }

  if (q) {
    activeFilters.search = q.toLowerCase();
    document.getElementById('searchInput').value = q;
    document.getElementById('plpTitle').textContent = `Busca: "${q}"`;
    document.getElementById('breadcrumbCat').textContent = `Busca: "${q}"`;
    document.title = `"${q}" — Lance Store`;
  }
}

// ===== APPLY FILTERS =====
function applyFilters() {
  filteredProducts = PRODUCTS.filter(p => {
    // Category
    if (activeFilters.cat !== 'todos' && p.cat !== activeFilters.cat && p.subcat !== activeFilters.cat) return false;

    // Search
    if (activeFilters.search) {
      const term = activeFilters.search;
      const matches = p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term) || p.cat.toLowerCase().includes(term);
      if (!matches) return false;
    }

    // Price
    if (activeFilters.price !== 'all') {
      const [min, max] = activeFilters.price.split('-').map(v => v === '+' ? Infinity : Number(v));
      const [priceMin, priceMax] = activeFilters.price.includes('+') ? [400, Infinity] : [min, max];
      if (p.price < priceMin || p.price > priceMax) return false;
    }

    // Sizes
    if (activeFilters.sizes.length > 0) {
      if (!activeFilters.sizes.some(s => p.sizes.includes(s))) return false;
    }

    // Brands
    if (activeFilters.brands.length > 0) {
      if (!activeFilters.brands.includes(p.brand)) return false;
    }

    // Discounts
    if (activeFilters.discounts.length > 0) {
      const minDiscount = Math.min(...activeFilters.discounts.map(Number));
      if (p.discount < minDiscount) return false;
    }

    return true;
  });

  // Sort
  switch (activeFilters.sort) {
    case 'price-asc': filteredProducts.sort((a,b) => a.price - b.price); break;
    case 'price-desc': filteredProducts.sort((a,b) => b.price - a.price); break;
    case 'discount': filteredProducts.sort((a,b) => b.discount - a.discount); break;
    case 'newest': filteredProducts.sort((a,b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    case 'rating': filteredProducts.sort((a,b) => b.rating - a.rating); break;
    default: filteredProducts.sort((a,b) => b.reviews - a.reviews);
  }

  currentPage_plp = 1;
  renderProducts();
  renderPagination();
  renderActiveFilters();
}

// ===== RENDER PRODUCTS =====
function renderProducts() {
  const grid = document.getElementById('plpGrid');
  const empty = document.getElementById('plpEmpty');
  const count = document.getElementById('plpCount');

  const start = (currentPage_plp - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const pageProducts = filteredProducts.slice(start, end);

  count.textContent = `${filteredProducts.length} produto${filteredProducts.length !== 1 ? 's' : ''}`;

  if (pageProducts.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'flex';
  } else {
    empty.style.display = 'none';
    grid.innerHTML = pageProducts.map(p => buildProductCard(p)).join('');

    // Animate in
    setTimeout(() => {
      grid.querySelectorAll('.product-card').forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(12px)';
        setTimeout(() => {
          card.style.transition = 'opacity .35s ease, transform .35s ease';
          card.style.opacity = '1';
          card.style.transform = 'none';
        }, i * 40);
      });
    }, 0);
  }
}

// ===== RENDER PAGINATION =====
function renderPagination() {
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const pg = document.getElementById('pagination');
  if (!pg) return;

  if (totalPages <= 1) { pg.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="goToPage(${currentPage_plp - 1})" ${currentPage_plp === 1 ? 'disabled' : ''}>‹</button>`;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage_plp) <= 1) {
      html += `<button class="page-btn ${i === currentPage_plp ? 'is-active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    } else if (Math.abs(i - currentPage_plp) === 2) {
      html += `<span class="page-ellipsis">…</span>`;
    }
  }

  html += `<button class="page-btn" onclick="goToPage(${currentPage_plp + 1})" ${currentPage_plp === totalPages ? 'disabled' : ''}>›</button>`;
  pg.innerHTML = html;
}

function goToPage(page) {
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  currentPage_plp = page;
  renderProducts();
  renderPagination();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== ACTIVE FILTERS CHIPS =====
function renderActiveFilters() {
  const container = document.getElementById('activeFilters');
  const chips = [];

  if (activeFilters.cat !== 'todos') {
    chips.push({ label: activeFilters.cat, clear: () => { activeFilters.cat = 'todos'; document.querySelector('input[name="cat"][value="todos"]').checked = true; } });
  }
  if (activeFilters.price !== 'all') {
    const labels = { '0-100': 'Até R$100', '100-200': 'R$100–200', '200-400': 'R$200–400', '400+': 'Acima R$400' };
    chips.push({ label: labels[activeFilters.price] || activeFilters.price, clear: () => { activeFilters.price = 'all'; document.querySelector('input[name="price"][value="all"]').checked = true; } });
  }
  activeFilters.sizes.forEach(s => chips.push({ label: `Tam. ${s}`, clear: () => { activeFilters.sizes = activeFilters.sizes.filter(x => x !== s); document.querySelector(`.size-filter-btn[data-size="${s}"]`)?.classList.remove('is-active'); } }));
  activeFilters.brands.forEach(b => chips.push({ label: b, clear: () => { activeFilters.brands = activeFilters.brands.filter(x => x !== b); document.querySelector(`.filter-check input[value="${b}"]`).checked = false; } }));

  container.innerHTML = chips.map((c, i) => `
    <span class="filter-chip">
      ${c.label}
      <button onclick="removeFilter(${i})">✕</button>
    </span>
  `).join('');
  container._chips = chips;
}

function removeFilter(index) {
  const chips = document.getElementById('activeFilters')._chips;
  if (chips && chips[index]) {
    chips[index].clear();
    applyFilters();
  }
}

function clearAllFilters() {
  activeFilters = { cat: 'todos', price: 'all', sizes: [], brands: [], discounts: [], sort: activeFilters.sort, search: '' };
  document.querySelector('input[name="cat"][value="todos"]').checked = true;
  document.querySelector('input[name="price"][value="all"]').checked = true;
  document.querySelectorAll('.size-filter-btn').forEach(b => b.classList.remove('is-active'));
  document.querySelectorAll('.filter-check input[type="checkbox"]').forEach(cb => cb.checked = false);
  document.getElementById('searchInput').value = '';
  applyFilters();
}

// ===== FILTER EVENT LISTENERS =====
function initFilters() {
  // Category radios
  document.querySelectorAll('input[name="cat"]').forEach(r => {
    r.addEventListener('change', () => { activeFilters.cat = r.value; applyFilters(); });
  });

  // Price radios
  document.querySelectorAll('input[name="price"]').forEach(r => {
    r.addEventListener('change', () => { activeFilters.price = r.value; applyFilters(); });
  });

  // Size buttons
  document.querySelectorAll('.size-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.dataset.size;
      btn.classList.toggle('is-active');
      if (btn.classList.contains('is-active')) {
        activeFilters.sizes.push(size);
      } else {
        activeFilters.sizes = activeFilters.sizes.filter(s => s !== size);
      }
      applyFilters();
    });
  });

  // Brand checkboxes
  document.querySelectorAll('#filterBrand input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) activeFilters.brands.push(cb.value);
      else activeFilters.brands = activeFilters.brands.filter(b => b !== cb.value);
      applyFilters();
    });
  });

  // Discount checkboxes
  document.querySelectorAll('#filterDiscount input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) activeFilters.discounts.push(cb.value);
      else activeFilters.discounts = activeFilters.discounts.filter(d => d !== cb.value);
      applyFilters();
    });
  });

  // Clear filters
  document.getElementById('clearFilters').addEventListener('click', clearAllFilters);

  // Sort select
  document.getElementById('sortSelect').addEventListener('change', e => {
    activeFilters.sort = e.target.value;
    applyFilters();
  });

  // Filter group toggles
  document.querySelectorAll('.filter-group__toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const body = document.getElementById(btn.dataset.target);
      if (body) {
        body.classList.toggle('is-hidden');
        btn.classList.toggle('is-collapsed');
      }
    });
  });

  // View toggle
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      document.getElementById('plpGrid').dataset.view = btn.dataset.view;
    });
  });

  // Mobile filter
  document.getElementById('mobileFilterBtn').addEventListener('click', openMobileFilter);
}

// ===== MOBILE FILTER =====
function openMobileFilter() {
  const overlay = document.getElementById('mobileFilterOverlay');
  const body = document.getElementById('mobileFilterBody');
  // Clone sidebar content
  body.innerHTML = document.getElementById('sidebar').innerHTML;
  // Re-wire events in clone
  body.querySelectorAll('input[name="cat"]').forEach(r => {
    if (r.value === activeFilters.cat) r.checked = true;
    r.addEventListener('change', () => { activeFilters.cat = r.value; applyFilters(); });
  });
  overlay.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeMobileFilter() {
  document.getElementById('mobileFilterOverlay').classList.remove('is-open');
  document.body.style.overflow = '';
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  readUrlParams();
  initFilters();
  applyFilters();
});