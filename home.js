/* =============================================
   LANCE STORE — HOME PAGE JS
   ============================================= */

// ===== HERO CAROUSEL — dinâmico via eventos do admin =====
(function() {
  const track = document.getElementById('heroTrack');
  const dotsWrap = document.getElementById('heroDots');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  if (!track) return;

  // Duplicate brand track for seamless scroll
  const brandsTrack = document.getElementById('brandsTrack');
  if (brandsTrack) brandsTrack.innerHTML += brandsTrack.innerHTML;

  // Load active events from admin storage
  const today = new Date().toISOString().slice(0, 10);
  const allEvents = JSON.parse(localStorage.getItem('lance_admin_events') || 'null');

  const DEFAULT_SLIDES = [
    {
      color: 'linear-gradient(120deg, var(--pink-700) 0%, var(--pink-500) 60%, #e8a0b8 100%)',
      eyebrow: 'Nova Coleção', eyebrowColor: '',
      title: 'Verão 2025<br><em>chegou!</em>',
      subtitle: 'Peças exclusivas com até 50% off.<br>Estilo que combina com você.',
      btn: 'Comprar agora', btnStyle: 'btn--light', btnLink: 'verao',
      btn2: 'Ver coleção', btn2Style: 'btn--ghost-light', btn2Link: 'feminino',
      img: null
    },
    {
      color: 'linear-gradient(120deg, var(--ink) 0%, #4a3f52 60%, var(--pink-700) 100%)',
      eyebrow: 'Outlet Especial', eyebrowColor: 'color:var(--gold)',
      title: 'Até <strong>70% off</strong><br>em moda masculina',
      subtitle: 'Marcas top com preços incríveis.<br>Só por tempo limitado.',
      btn: 'Ver ofertas', btnStyle: 'btn--primary', btnLink: 'sale',
      img: null
    },
    {
      color: 'linear-gradient(120deg, var(--gold) 0%, #D9A65B 50%, var(--pink-300) 100%)',
      eyebrow: 'Frete Grátis', eyebrowColor: 'color:var(--pink-300)',
      title: 'Compre mais,<br>pague menos',
      subtitle: 'Frete grátis em pedidos acima de R$299.<br>Parcele em até 10x sem juros.',
      btn: 'Explorar', btnStyle: 'btn--light', btnLink: 'todos',
      img: null
    }
  ];

  // Build slides from admin events if available, otherwise use defaults
  let slidesData = [];
  if (allEvents && allEvents.length) {
    const active = allEvents.filter(ev => ev.active && ev.start <= today && ev.end >= today);
    if (active.length) {
      slidesData = active.map(ev => ({
        color: ev.color || 'linear-gradient(120deg,var(--pink-700),var(--pink-500))',
        eyebrow: '', eyebrowColor: '',
        title: ev.title,
        subtitle: ev.subtitle || '',
        btn: ev.btn || 'Ver mais', btnStyle: 'btn--light', btnLink: ev.link || 'todos',
        img: ev.img || null
      }));
    }
  }
  if (!slidesData.length) slidesData = DEFAULT_SLIDES;

  // Render slides
  track.innerHTML = slidesData.map((s, i) => `
    <div class="hero__slide" style="background:${s.color}; min-width:100%; height:100%; display:flex; align-items:center; position:relative; overflow:hidden;">
      ${s.img ? `<img src="${s.img}" alt="${s.title}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.45;">` : ''}
      <div class="container" style="position:relative;z-index:2">
        <div class="hero__content">
          ${s.eyebrow ? `<span class="tag tag--eyebrow" style="${s.eyebrowColor}">${s.eyebrow}</span>` : ''}
          <h1>${s.title}</h1>
          ${s.subtitle ? `<p>${s.subtitle}</p>` : ''}
          <div class="hero__btns">
            ${s.btn ? `<button class="btn ${s.btnStyle}" onclick="openPLP('${s.btnLink}')">${s.btn}</button>` : ''}
            ${s.btn2 ? `<button class="btn ${s.btn2Style}" onclick="openPLP('${s.btn2Link}')">${s.btn2}</button>` : ''}
          </div>
        </div>
      </div>
      <div class="hero__visual" style="position:absolute;right:-40px;top:0;bottom:0;width:45%;opacity:.15;background:radial-gradient(ellipse,#fff 0%,transparent 70%)"></div>
    </div>
  `).join('');

  const slides = track.children;
  let cur = 0;

  for (let i = 0; i < slides.length; i++) {
    const dot = document.createElement('button');
    if (i === 0) dot.classList.add('is-active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }
  const dots = dotsWrap.children;

  function goTo(index) {
    cur = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${cur * 100}%)`;
    [...dots].forEach((d, i) => d.classList.toggle('is-active', i === cur));
  }

  prevBtn.addEventListener('click', () => goTo(cur - 1));
  nextBtn.addEventListener('click', () => goTo(cur + 1));

  let autoplay = setInterval(() => goTo(cur + 1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(autoplay));
  track.addEventListener('mouseleave', () => { autoplay = setInterval(() => goTo(cur + 1), 5000); });

  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? cur + 1 : cur - 1);
  });
})();

// ===== PRODUCT GRIDS =====
function renderHomeGrids() {
  // === CATEGORIAS DINÂMICAS ===
  const catGrid = document.getElementById('homeCatGrid');
  if (catGrid) {
    const savedCats = JSON.parse(localStorage.getItem('lance_admin_categories') || 'null');
    const CAT_DEFAULTS = [
      { name:'Feminino', slug:'feminino', desc:'+5.000 produtos', color:'linear-gradient(160deg,var(--pink-500),var(--pink-700) 70%)', img:null, lg:true },
      { name:'Masculino', slug:'masculino', desc:'+3.200 produtos', color:'linear-gradient(160deg,var(--ink),#5c5263 70%)', img:null, lg:true },
      { name:'Kids', slug:'kids', desc:'', color:'linear-gradient(160deg,#F6BFD0,var(--pink-500) 80%)', img:null, lg:false },
      { name:'Calçados', slug:'calçados', desc:'', color:'linear-gradient(160deg,var(--gold),#D9A65B 80%)', img:null, lg:false },
      { name:'Esportes', slug:'esportes', desc:'', color:'linear-gradient(160deg,#2B2630,#4a3f52 80%)', img:null, lg:false },
      { name:'Beleza', slug:'beleza', desc:'', color:'linear-gradient(160deg,var(--pink-300),var(--pink-600) 80%)', img:null, lg:false },
    ];
    const cats = savedCats || CAT_DEFAULTS;
    catGrid.innerHTML = cats.map((c, i) => {
      const isLg = i < 2;
      return `
        <button class="cat-card ${isLg ? 'cat-card--lg' : 'cat-card--sm'}"
          style="background:${c.color || '#E991AC'}"
          onclick="openPLP('${c.slug}')">
          ${c.img ? `<img src="${c.img}" alt="${c.name}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.6">` : ''}
          <div class="cat-card__inner" style="position:relative;z-index:1">
            <span class="cat-card__label">${c.name}</span>
            ${c.desc ? `<span class="cat-card__sub">${c.desc}</span>` : ''}
          </div>
        </button>
      `;
    }).join('');
  }
  // Ofertas do dia — highest discount
  const ofertas = [...PRODUCTS].filter(p => p.discount > 0).sort((a,b) => b.discount - a.discount).slice(0,5);
  const ofertasEl = document.getElementById('ofertasGrid');
  if (ofertasEl) ofertasEl.innerHTML = ofertas.map(p => buildProductCard(p)).join('');

  // Top sellers — most reviews
  const top = [...PRODUCTS].sort((a,b) => b.reviews - a.reviews).slice(0,5);
  const topEl = document.getElementById('topGrid');
  if (topEl) topEl.innerHTML = top.map(p => buildProductCard(p)).join('');

  // New arrivals
  const novos = PRODUCTS.filter(p => p.isNew).concat([...PRODUCTS].filter(p => !p.isNew).slice(0,3)).slice(0,5);
  const newEl = document.getElementById('newGrid');
  if (newEl) newEl.innerHTML = novos.map(p => buildProductCard(p)).join('');
}

// ===== COUNTDOWN TIMER =====
function initCountdown() {
  // Set to end of day
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  function tick() {
    const diff = end - new Date();
    if (diff <= 0) return;
    const h = String(Math.floor(diff / 3600000)).padStart(2,'0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2,'0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2,'0');
    const hEl = document.getElementById('cntH');
    const mEl = document.getElementById('cntM');
    const sEl = document.getElementById('cntS');
    if (hEl) hEl.textContent = h;
    if (mEl) mEl.textContent = m;
    if (sEl) sEl.textContent = s;
  }
  tick();
  setInterval(tick, 1000);
}

// ===== REVEAL CARDS =====
function initCardReveal() {
  const cards = document.querySelectorAll('.product-card, .cat-card, .testimonial');
  cards.forEach(c => c.classList.add('reveal'));
  setTimeout(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.08 });
    cards.forEach(c => obs.observe(c));
  }, 100);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  renderHomeGrids();
  initCountdown();
  setTimeout(initCardReveal, 200);
});