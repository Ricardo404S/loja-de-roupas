function showSignup() {
  alert('Funcionalidade de cadastro ainda não implementada.');
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      showToast('✅ Login efetuado com sucesso (simulação)', 'success');
      window.location.href = '../account/index.html';
    });
  }
  initYear();
});
