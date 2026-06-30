function renderWishlist() {
  const list = document.getElementById('wishlistList');
  const empty = document.getElementById('wishlistEmpty');
  if (!list || !empty) return;

  if (!wishlist.length) {
    list.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = wishlist.map(id => {
    const product = PRODUCTS.find(item => item.id === id);
    if (!product) return '';
    const oldPrice = product.oldPrice ? `<s>R$ ${product.oldPrice.toFixed(2).replace('.',',')}</s>` : '';
    return `
      <article class="wishlist-card">
        <div class="wishlist-card__thumb" style="background:${product.color};">${product.img ? `<img src="${product.img}" alt="${product.name}" loading="lazy">` : ''}</div>
        <div class="wishlist-card__content">
          <div class="wishlist-card__brand">${product.brand}</div>
          <h3>${product.name}</h3>
          <div class="wishlist-card__price">${oldPrice}<strong>R$ ${product.price.toFixed(2).replace('.',',')}</strong></div>
          <div class="wishlist-card__actions">
            <button class="btn btn--primary" onclick="addToCart(${product.id}, '${product.sizes[0]}')">Adicionar à sacola</button>
            <button class="btn btn--ghost" onclick="toggleWishlist(${product.id})">Remover</button>
            <button class="btn btn--small" onclick="openPDP(${product.id})">Ver produto</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

window.renderWishlist = renderWishlist;

document.addEventListener('DOMContentLoaded', () => {
  updateHeaderCounts();
  renderWishlist();
  initYear();
});