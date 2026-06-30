function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function formatMoney(value) {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

function updatePdpWishlistButton(productId) {
  const btn = document.getElementById('pdpWishBtn');
  if (!btn) return;
  const wished = wishlist.includes(productId);
  btn.textContent = wished ? 'Remover dos favoritos' : 'Salvar nos favoritos';
  btn.classList.toggle('is-wished', wished);
  btn.setAttribute('aria-pressed', String(wished));
}

function selectPdpSize(size) {
  const buttons = document.querySelectorAll('.size-btn');
  buttons.forEach(btn => btn.classList.toggle('is-active', btn.dataset.size === size));
  const selectedSizeLabel = document.getElementById('selectedSizeLabel');
  if (selectedSizeLabel) selectedSizeLabel.textContent = size;
}

function switchPdpTab(tab) {
  document.querySelectorAll('.pdp-tab-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.pdp-tab-body').forEach(body => {
    body.style.display = body.id === `tab${tab.charAt(0).toUpperCase() + tab.slice(1)}` ? 'block' : 'none';
  });
}

function renderRelatedGrid(product) {
  const relatedGrid = document.getElementById('relatedGrid');
  if (!relatedGrid) return;
  const related = PRODUCTS
    .filter(item => item.id !== product.id)
    .filter(item => item.cat === product.cat || item.brand === product.brand)
    .slice(0, 4);
  if (!related.length) {
    relatedGrid.innerHTML = '<p class="related-empty">Sem itens relacionados no momento.</p>';
    return;
  }
  relatedGrid.innerHTML = related.map(item => buildProductCard(item)).join('');
}

function renderPdpDetails() {
  const productId = Number(getQueryParam('id'));
  const product = PRODUCTS.find(item => item.id === productId);
  const layout = document.getElementById('pdpLayout');
  if (!layout) return;
  if (!product) {
    layout.innerHTML = `
      <div class="pdp-notfound">
        <h2>Produto não encontrado</h2>
        <p>Verifique o link ou volte para a lista de produtos.</p>
        <a class="btn btn--primary" href="plp.html">Ver produtos</a>
      </div>
    `;
    return;
  }

  const oldPrice = product.oldPrice ? `<span class="pdp-price__old">${formatMoney(product.oldPrice)}</span>` : '';
  const installment = Math.floor(product.price / 10);
  const sizeButtons = product.sizes.map(size => `
    <button type="button" class="size-btn${size === product.sizes[0] ? ' is-active' : ''}" data-size="${size}" onclick="selectPdpSize('${size}')">${size}</button>
  `).join('');

  layout.innerHTML = `
    <div class="pdp-card">
      <div class="pdp-card__media" style="background:${product.color}">
        <div class="pdp-badge-group">
          ${product.discount ? `<span class="badge badge--off">-${product.discount}%</span>` : ''}
          ${product.isNew ? `<span class="badge badge--new">Novo</span>` : ''}
        </div>
        ${product.img
          ? `<img class="pdp-card__img"
               src="${product.img}"
               alt="${product.name}"
               style="object-position:${product.imgPosition || 'center center'};object-fit:${product.imgFit || 'cover'};">`
          : '<div class="pdp-card__image-placeholder"></div>'
        }
      </div>
      <div class="pdp-card__info">
        <div class="pdp-card__top">
          <span class="tag tag--eyebrow">${product.brand}</span>
          <h1>${product.name}</h1>
          <div class="pdp-rating">
            <span class="stars">${'★'.repeat(Math.floor(product.rating))}${product.rating % 1 >= 0.5 ? '½' : ''}</span>
            <span>(${product.reviews} avaliações)</span>
          </div>
        </div>

        <div class="pdp-price">
          ${oldPrice}
          <strong>${formatMoney(product.price)}</strong>
          <span class="pdp-installment">ou 10x de ${formatMoney(installment)}</span>
        </div>

        <div class="pdp-product-meta">
          <div><strong>Categoria:</strong> ${product.cat}</div>
          <div><strong>Subcategoria:</strong> ${product.subcat}</div>
        </div>

        <div class="pdp-sizes">
          <span>Escolha o tamanho</span>
          <div class="size-list">${sizeButtons}</div>
          <span class="size-note">Tamanho selecionado: <strong id="selectedSizeLabel">${product.sizes[0]}</strong></span>
        </div>

        <div class="pdp-actions">
          <button class="btn btn--primary btn--large" id="pdpAddBtn">Adicionar à sacola</button>
          <button class="btn btn--ghost btn--large pdp-wish" id="pdpWishBtn" onclick="toggleWishlist(${product.id}); updatePdpWishlistButton(${product.id})">
            ${wishlist.includes(product.id) ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          </button>
        </div>

        <div class="pdp-highlights">
          <div><strong>Frete:</strong> Grátis para todo o Brasil</div>
          <div><strong>Disponibilidade:</strong> Em estoque</div>
          <div><strong>Entrega:</strong> 3-5 dias úteis</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('pdpBreadcrumbName').textContent = product.name;
  document.getElementById('reviewCount').textContent = product.reviews;
  document.title = `${product.name} — Lance Store`;
  updatePdpWishlistButton(product.id);
  renderRelatedGrid(product);
  attachPdpEvents(product);
  renderPdpTabs(product);
  updateStickyAddBar(product);
}

function attachPdpEvents(product) {
  const addBtn = document.getElementById('pdpAddBtn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const selectedSize = document.querySelector('.size-btn.is-active')?.dataset.size || product.sizes[0];
      addToCart(product.id, selectedSize);
    });
  }

  document.querySelectorAll('.pdp-tab-btn').forEach(button => {
    button.addEventListener('click', () => switchPdpTab(button.dataset.tab));
  });
}

function renderPdpTabs(product) {
  const desc = document.getElementById('tabDescContent');
  const reviewsSummary = document.getElementById('reviewsSummary');
  const reviewsList = document.getElementById('reviewsList');
  const faqList = document.getElementById('faqList');
  if (desc) {
    desc.innerHTML = `
      <h3>Descrição do produto</h3>
      <p>Descubra o estilo perfeito com este produto ${product.cat} assinado pela marca ${product.brand}. Confeccionado para combinar conforto e design contemporâneo, ele é ideal para quem busca uma aparência marcante.</p>
      <ul>
        <li>Material de alta qualidade</li>
        <li>Acabamento premium</li>
        <li>Combine com acessórios e calçados da coleção</li>
      </ul>
    `;
  }

  if (reviewsSummary) {
    reviewsSummary.innerHTML = `
      <div class="reviews-summary__item">
        <strong>${product.rating.toFixed(1)}</strong>
        <span>Avaliação média</span>
      </div>
      <div class="reviews-summary__item">
        <strong>${product.reviews}</strong>
        <span>Avaliações</span>
      </div>
      <div class="reviews-summary__item">
        <strong>4.8/5</strong>
        <span>Qualidade</span>
      </div>
    `;
  }

  if (reviewsList) {
    reviewsList.innerHTML = [
      {
        name: 'Camila', rating: 5, text: 'Produto excelente. Ajuste perfeito e entrega super rápida!'
      },
      {
        name: 'Bruno', rating: 4, text: 'Ótimo corte e material confortável, recomendo.'
      }
    ].map(review => `
      <article class="review-card">
        <div class="review-card__header">
          <strong>${review.name}</strong>
          <span>${'★'.repeat(review.rating)}</span>
        </div>
        <p>${review.text}</p>
      </article>
    `).join('');
  }

  if (faqList) {
    faqList.innerHTML = [
      {
        q: 'Qual é a política de troca?',
        a: 'Você pode trocar em até 30 dias após a entrega. O produto deve estar com etiqueta e sem uso.'
      },
      {
        q: 'Tem garantia?',
        a: 'Sim, garantia de 90 dias para defeitos de fabricação.'
      }
    ].map(item => `
      <div class="faq-item">
        <h4>${item.q}</h4>
        <p>${item.a}</p>
      </div>
    `).join('');
  }
}

function updateStickyAddBar(product) {
  const bar = document.getElementById('stickyAddBar');
  if (!bar) return;
  const isMobile = window.innerWidth <= 840;
  bar.style.display = isMobile ? 'flex' : 'none';
  if (!isMobile) return;
  const info = document.getElementById('stickyInfo');
  const btn = document.getElementById('stickyAddBtn');
  if (info) info.textContent = `${product.brand} — ${product.name}`;
  if (btn) btn.onclick = () => {
    const selectedSize = document.querySelector('.size-btn.is-active')?.dataset.size || product.sizes[0];
    addToCart(product.id, selectedSize);
  };
}

window.addEventListener('resize', () => {
  const productId = Number(getQueryParam('id'));
  const product = PRODUCTS.find(item => item.id === productId);
  if (product) updateStickyAddBar(product);
});

window.addEventListener('DOMContentLoaded', () => {
  renderPdpDetails();
});