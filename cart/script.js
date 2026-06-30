function renderCartPage() {
  const list = document.getElementById('cartList');
  const empty = document.getElementById('cartEmpty');
  const subtotal = document.getElementById('cartSubtotal');
  const total = document.getElementById('cartTotal');
  if (!list || !empty || !subtotal || !total) return;

  if (!cart.length) {
    list.innerHTML = '';
    empty.style.display = 'flex';
    subtotal.textContent = 'R$ 0,00';
    total.textContent = 'R$ 0,00';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = cart.map(item => `
    <article class="cart-item">
      <div class="cart-item__thumb" style="background:${item.product.color};">${item.product.img ? `<img src="${item.product.img}" alt="${item.product.name}" loading="lazy">` : ''}</div>
      <div class="cart-item__info">
        <div class="cart-item__brand">${item.product.brand}</div>
        <h3>${item.product.name}</h3>
        ${item.size ? `<div>Tamanho: ${item.size}</div>` : ''}
        <div class="cart-item__qty">
          <button class="qty-btn" onclick="changeQty('${item.key}', -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.key}', 1)">+</button>
        </div>
        <div class="cart-item__price">R$ ${(item.product.price * item.qty).toFixed(2).replace('.',',')}</div>
        <button class="cart-item__remove" onclick="removeFromCart('${item.key}')">Remover</button>
      </div>
    </article>
  `).join('');

  subtotal.textContent = `R$ ${getCartTotal().toFixed(2).replace('.',',')}`;
  total.textContent = `R$ ${getCartTotal().toFixed(2).replace('.',',')}`;
}

window.renderCartPage = renderCartPage;

document.addEventListener('DOMContentLoaded', () => {
  updateHeaderCounts();
  renderCartPage();
  initYear();
});