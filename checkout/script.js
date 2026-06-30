function finishCheckout() {
  if (!cart.length) {
    showToast('Sua sacola está vazia.', 'error');
    return;
  }
  cart = [];
  saveState();
  showToast('✅ Pedido confirmado! Obrigado pela compra.', 'success');
  setTimeout(() => { window.location.href = '../index.html'; }, 1500);
}

document.addEventListener('DOMContentLoaded', () => {
  const subtotal = document.getElementById('checkoutSubtotal');
  const total = document.getElementById('checkoutTotal');
  if (subtotal && total) {
    subtotal.textContent = `R$ ${getCartTotal().toFixed(2).replace('.',',')}`;
    total.textContent = `R$ ${getCartTotal().toFixed(2).replace('.',',')}`;
  }
  initYear();
});
