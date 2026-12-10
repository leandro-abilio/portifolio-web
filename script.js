// ===== Preferências do usuário =====
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = window.matchMedia('(max-width: 760px)');
const desktopScreen = window.matchMedia('(min-width: 761px)');

// ===== Menu mobile =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenu(open, { focusFirst = false } = {}) {
  navLinks.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  // trava o scroll da página enquanto o menu está aberto
  document.body.classList.toggle('menu-open', open);

  if (open && focusFirst) {
    const firstLink = navLinks.querySelector('a');
    if (firstLink) firstLink.focus();
  }
}

navToggle.addEventListener('click', () => {
  const willOpen = !navLinks.classList.contains('is-open');
  setMenu(willOpen, { focusFirst: willOpen });
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});

// Fecha com Esc e devolve o foco ao botão
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
    setMenu(false);
    navToggle.focus();
  }
});

// Fecha ao clicar fora do menu
document.addEventListener('click', (e) => {
  if (!navLinks.classList.contains('is-open')) return;
  if (navLinks.contains(e.target) || navToggle.contains(e.target)) return;
  setMenu(false);
});

// Se a tela virar desktop com o menu aberto, fecha (e devolve o foco se ele estava no menu).
function closeMenuOnDesktop(event) {
  if (!event.matches || !navLinks.classList.contains('is-open')) return;
  const focusWasInMenu = navLinks.contains(document.activeElement);
  setMenu(false);
  if (focusWasInMenu) navToggle.focus();
}

if (desktopScreen.addEventListener) desktopScreen.addEventListener('change', closeMenuOnDesktop);
else desktopScreen.addListener(closeMenuOnDesktop);

// ===== Link ativo no menu conforme a seção visível =====
const navAnchors = [...navLinks.querySelectorAll('a[href^="#"]')];
const sections = navAnchors
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach(a => {
        const active = a.getAttribute('href') === `#${entry.target.id}`;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ===== Animação de entrada ao rolar =====
// Só ativa com JS e sem "reduzir movimento"; caso contrário o conteúdo
// aparece direto, sem esconder nada.
const revealSelectors = [
  '.stats__list',
  '.section__head',
  '.project-card',
  '.projects__more',
  '.about p',
  '.facts',
  '.timeline__item',
  '.education__item',
  '.skills__group',
  '.now__item',
  '.contact__text',
  '.contact__actions',
  '.contact__links',
];

if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealEls = document.querySelectorAll(revealSelectors.join(','));

  revealEls.forEach(el => {
    // escalonamento leve entre irmãos (ex.: cards da mesma grade)
    const siblings = [...el.parentElement.children].filter(c => c.matches(revealSelectors.join(',')));
    const index = Math.min(siblings.indexOf(el), 3);
    el.style.setProperty('--reveal-delay', `${index * 90}ms`);
    el.classList.add('reveal');
  });

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  revealEls.forEach(el => revealObserver.observe(el));
}

// ===== Ano no footer =====
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== CV: só aparece quando o PDF existir =====
// PREENCHER (dono): suba cv-leandro-abilio.pdf na raiz do repositório.
// Em file:// o fetch falha de propósito e os botões continuam ocultos.
const cvLinks = document.querySelectorAll('[data-cv]');
if (cvLinks.length) {
  fetch('cv-leandro-abilio.pdf', { method: 'HEAD' })
    .then((response) => {
      if (!response.ok) return;
      cvLinks.forEach(link => { link.hidden = false; });
    })
    .catch(() => { /* mantém oculto */ });
}

// ===== Copiar e-mail =====
const copyButton = document.querySelector('[data-copy-email]');
const copyFeedback = document.getElementById('copyFeedback');
let copyFeedbackTimer;

async function copyEmail(email) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(email);
    return true;
  }

  // Fallback para navegadores sem Clipboard API (ou fora de HTTPS).
  const field = document.createElement('textarea');
  field.value = email;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  return copied;
}

function showCopyFeedback(message) {
  if (!copyFeedback) return;
  copyFeedback.textContent = message;
  window.clearTimeout(copyFeedbackTimer);
  copyFeedbackTimer = window.setTimeout(() => { copyFeedback.textContent = ''; }, 4000);
}

if (copyButton) {
  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.copyEmail;
    try {
      const copied = await copyEmail(email);
      if (copied) {
        showCopyFeedback('E-mail copiado!');
      } else {
        window.location.href = `mailto:${email}`;
        showCopyFeedback('Não foi possível copiar. Abrindo o app de e-mail…');
      }
    } catch (error) {
      window.location.href = `mailto:${email}`;
      showCopyFeedback('Não foi possível copiar. Abrindo o app de e-mail…');
    }
  });
}

// ===== Efeito de terminal digitando =====
// O terminal é decorativo (aria-hidden): o mesmo conteúdo está no texto do hero.
const terminalBody = document.getElementById('terminalBody');

const lines = [
  { type: 'cmd', text: 'whoami' },
  { type: 'out', text: 'leandro_abilio — dev python, ex-química' },
  { type: 'cmd', text: 'cat foco.txt' },
  { type: 'out', text: 'visão computacional · bioinformática · IA local' },
  { type: 'cmd', text: 'ls projetos/' },
  { type: 'out', text: 'chamada-facial  protein-translator  redteam-agent' },
];

function renderStatic() {
  terminalBody.innerHTML = lines.map(l => {
    if (l.type === 'cmd') return `<div><span class="prompt">$</span> ${l.text}</div>`;
    return `<div class="out">${l.text}</div>`;
  }).join('') + '<div><span class="prompt">$</span> <span class="cursor"></span></div>';
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function typeLine(el, text, speed) {
  for (let i = 0; i <= text.length; i++) {
    el.textContent = text.slice(0, i);
    await sleep(speed);
  }
}

async function runTerminal() {
  // Estático no mobile e com movimento reduzido: sem CLS e sem prender a atenção.
  if (reduceMotion || smallScreen.matches) {
    renderStatic();
    return;
  }

  terminalBody.innerHTML = '';

  // Velocidades curtas: a animação inteira termina em menos de 4s.
  for (const line of lines) {
    const row = document.createElement('div');

    if (line.type === 'cmd') {
      const prompt = document.createElement('span');
      prompt.className = 'prompt';
      prompt.textContent = '$ ';
      const typed = document.createElement('span');
      row.appendChild(prompt);
      row.appendChild(typed);
      terminalBody.appendChild(row);
      await typeLine(typed, line.text, 18);
      await sleep(150);
    } else {
      row.className = 'out';
      terminalBody.appendChild(row);
      await typeLine(row, line.text, 8);
      await sleep(200);
    }
  }

  const cursorRow = document.createElement('div');
  cursorRow.innerHTML = '<span class="prompt">$</span> <span class="cursor"></span>';
  terminalBody.appendChild(cursorRow);
}

runTerminal();
