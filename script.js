// ===== Menu mobile =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
  navLinks.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

navToggle.addEventListener('click', () => {
  setMenu(!navLinks.classList.contains('is-open'));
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
        if (active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ===== Ano no footer =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Efeito de terminal digitando =====
// O terminal é decorativo (aria-hidden): o mesmo conteúdo está no texto do hero.
const terminalBody = document.getElementById('terminalBody');

const lines = [
  { type: 'cmd', text: 'whoami' },
  { type: 'out', text: 'leandro_abilio — dev python · ex-química industrial' },
  { type: 'cmd', text: 'cat foco.txt' },
  { type: 'out', text: 'visão computacional · bioinformática · IA local' },
];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderStatic() {
  terminalBody.innerHTML = lines.map(l => {
    if (l.type === 'cmd') return `<div><span class="prompt">$</span> ${l.text}</div>`;
    return `<div class="out">${l.text}</div>`;
  }).join('') + '<div><span class="prompt">$</span> <span class="cursor"></span></div>';
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function typeLine(el, text, speed = 28) {
  for (let i = 0; i <= text.length; i++) {
    el.textContent = text.slice(0, i);
    await sleep(speed);
  }
}

async function runTerminal() {
  if (prefersReducedMotion) {
    renderStatic();
    return;
  }

  terminalBody.innerHTML = '';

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
      await typeLine(typed, line.text);
      await sleep(250);
    } else {
      row.className = 'out';
      terminalBody.appendChild(row);
      await typeLine(row, line.text, 14);
      await sleep(350);
    }
  }

  const cursorRow = document.createElement('div');
  cursorRow.innerHTML = '<span class="prompt">$</span> <span class="cursor"></span>';
  terminalBody.appendChild(cursorRow);
}

runTerminal();
