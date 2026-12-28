// Botão "Copiar e-mail": confirma na tela e para leitores de tela.
const botao = document.querySelector('[data-copiar]');
const aviso = document.querySelector('.aviso');

botao.addEventListener('click', async () => {
  const email = botao.dataset.copiar;
  try {
    await navigator.clipboard.writeText(email);
    aviso.textContent = 'E-mail copiado.';
  } catch {
    aviso.textContent = `Não foi possível copiar. O endereço é ${email}.`;
  }
});
