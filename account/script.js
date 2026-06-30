function renderAccount() {
  const content = document.getElementById('accountContent');
  if (!content) return;

  const isLogged = false;

  if (isLogged) {
    content.innerHTML = `
      <div class="account-card">
        <h2>Olá, Maria</h2>
        <p><strong>Email:</strong> maria.silva@example.com</p>
        <p><strong>Endereço padrão:</strong> Rua das Flores, 123, SP</p>
        <a class="btn btn--primary" href="../cart/index.html">Ver pedidos</a>
      </div>
      <aside class="account-summary">
        <div class="summary-item">
          <h3>Último pedido</h3>
          <p>Pedido #4521 em transporte</p>
        </div>
        <div class="summary-item">
          <h3>Saldo de cupons</h3>
          <p>Você tem R$ 49,00 em descontos disponíveis.</p>
        </div>
        <div class="summary-item">
          <h3>Favoritos salvos</h3>
          <p>${wishlist.length} items</p>
        </div>
      </aside>
    `;
  } else {
    content.innerHTML = `
      <div class="account-guest">
        <h2>Bem-vindo à sua conta</h2>
        <p>Faça login ou crie uma conta para ver seus pedidos, endereços e preferências.</p>
        <div class="account-links">
          <a class="btn btn--primary" href="../login/index.html">Entrar na conta</a>
          <a class="btn btn--ghost" href="../login/index.html">Criar conta</a>
          <a class="btn btn--light" href="../wishlist/index.html">Ver favoritos</a>
        </div>
      </div>
    `;
  }
}

window.renderAccount = renderAccount;

document.addEventListener('DOMContentLoaded', () => {
  updateHeaderCounts();
  renderAccount();
  initYear();
});
