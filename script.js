// Sem JavaScript o site continua completo: tudo aqui é acréscimo.
const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const espera = (ms) => new Promise((ok) => setTimeout(ok, menosMovimento.matches ? 0 : ms));

function focar(titulo) {
  titulo.tabIndex = -1;
  titulo.focus({ preventScroll: true });
}

// ---------- Copiar e-mail ----------
{
  const botao = $('[data-copiar]');
  const aviso = $('.aviso');
  botao.addEventListener('click', async () => {
    const email = botao.dataset.copiar;
    try {
      await navigator.clipboard.writeText(email);
      aviso.textContent = 'E-mail copiado.';
    } catch {
      aviso.textContent = `Não foi possível copiar. O endereço é ${email}.`;
    }
  });
}

// ---------- Fluxograma executável ----------
const programa = (() => {
  const fluxo = $('.fluxo');
  const painel = $('.programa');
  const inicio = $('.inicio', fluxo);
  const ficha = $('.ficha', fluxo);
  const linhas = $$('pre span', painel);
  const variavel = $('.memoria b', painel);
  const console_ = $('.console', painel);
  const barra = $('.execucao');
  const barraTexto = $('p', barra);
  const continuar = $('.continuar', barra);
  const parar = $('.parar', barra);

  const destinos = {
    software: { secao: '#software', fio: '.ramo-s:not(.volta)', volta: '.ramo-s.volta', linha: 2, chamada: 'ver_projetos()' },
    ensino: { secao: '#ensino', fio: '.ramo-e:not(.volta)', volta: '.ramo-e.volta', linha: 4, chamada: 'ver_livros_e_aulas()' },
  };

  let estado; // parado, rodando, esperando, na-secao, fim
  let escolha = null;
  let pendente = null; // ramo clicado antes de o programa perguntar
  let rodada = 0; // muda a cada início ou parada, para abandonar passos antigos

  function mudarEstado(novo) {
    estado = novo;
    fluxo.dataset.estado = novo;
    const pergunta = novo === 'esperando' ? ['Escolha', 'um caminho'] : ['O que você', 'procura?'];
    $$('.decisao text', fluxo).forEach((el, i) => { el.textContent = pergunta[i]; });
    const rotulo = { parado: 'Executar', 'na-secao': 'De novo', fim: 'De novo' }[novo];
    const texto = $('text', inicio);
    texto.textContent = rotulo || 'Início';
    texto.setAttribute('x', rotulo ? 240 : 230);
    inicio.setAttribute('aria-disabled', String(!rotulo));
    inicio.setAttribute('aria-label', rotulo ? `${rotulo === 'Executar' ? 'Executar' : 'Executar de novo'} o fluxograma` : 'Fluxograma em execução');
  }

  const ativar = (no) => $$('[data-no]', fluxo).forEach((el) => el.classList.toggle('ativo', el.dataset.no === no));
  const acender = (n) => linhas.forEach((el, i) => el.classList.toggle('atual', i === n));

  function limpar() {
    rodada += 1;
    escolha = null;
    pendente = null;
    ativar(null);
    acender(null);
    $$('.percorrido', fluxo).forEach((el) => el.classList.remove('percorrido'));
    ficha.classList.remove('visivel');
    variavel.textContent = '?';
    console_.textContent = 'Aperte Executar no fluxograma.';
    barra.hidden = true;
    mudarEstado('parado');
  }

  // Leva a ficha amarela de uma ponta à outra do fio.
  function percorrer(seletor) {
    const fio = $(seletor, fluxo);
    const total = fio.getTotalLength();
    const por = (parte) => {
      const { x, y } = fio.getPointAtLength(total * parte);
      ficha.setAttribute('transform', `translate(${x} ${y})`);
    };
    fio.classList.add('percorrido');
    ficha.classList.add('visivel');
    if (menosMovimento.matches) {
      por(1);
      return Promise.resolve();
    }
    const duracao = 220 + total * 2.4;
    return new Promise((ok) => {
      let comeco;
      const quadro = (agora) => {
        comeco ??= agora;
        const parte = Math.min(1, (agora - comeco) / duracao);
        por(parte);
        if (parte < 1) requestAnimationFrame(quadro);
        else ok();
      };
      requestAnimationFrame(quadro);
    });
  }

  function irPara(seletor) {
    const secao = $(seletor);
    const titulo = $('h2', secao);
    secao.scrollIntoView({ behavior: menosMovimento.matches ? 'instant' : 'smooth', block: 'start' });
    titulo.after(barra); // fixa na tela, mas a próxima parada do Tab
    focar(titulo);
  }

  // Encerra a pedido da pessoa, sem deixar o foco se perder.
  function encerrar() {
    const titulo = barra.previousElementSibling;
    limpar();
    if (titulo?.matches('h2')) focar(titulo);
  }

  async function executar() {
    if (estado === 'rodando' || estado === 'esperando') return;
    aula.sair(false);
    limpar();
    const minha = rodada;
    mudarEstado('rodando');
    console_.textContent = 'Executando…';
    ativar('inicio');
    await espera(250);
    if (minha !== rodada) return;
    await percorrer('.f-inicio');
    if (minha !== rodada) return;
    ativar('decisao');
    acender(0);
    console_.textContent = 'O que você procura? Escolha no fluxograma.';
    mudarEstado('esperando');
    if (pendente) responder(pendente);
  }

  async function responder(valor) {
    const minha = rodada;
    const destino = destinos[valor];
    escolha = valor;
    mudarEstado('rodando');
    variavel.textContent = `"${valor}"`;
    console_.textContent = `procura agora vale "${valor}".`;
    acender(1);
    await espera(500);
    if (minha !== rodada) return;
    await percorrer(destino.fio);
    if (minha !== rodada) return;
    ativar(valor);
    acender(destino.linha);
    console_.textContent = `Executando ${destino.chamada}`;
    await espera(650);
    if (minha !== rodada) return;
    mudarEstado('na-secao');
    continuar.hidden = false;
    parar.textContent = 'Parar';
    barra.hidden = false;
    irPara(destino.secao);
    barraTexto.textContent = destino.chamada;
  }

  async function terminar() {
    const minha = rodada;
    continuar.hidden = true;
    acender(5);
    ativar('contato');
    $(destinos[escolha].volta, fluxo).classList.add('percorrido');
    irPara('#contato');
    barraTexto.textContent = 'escrever_para_mim()';
    await new Promise((ok) => setTimeout(ok, 2200));
    if (minha !== rodada) return;
    percorrer('.f-fim');
    ativar('fim');
    acender(null);
    mudarEstado('fim');
    console_.textContent = 'Programa encerrado.';
    barraTexto.textContent = 'Programa encerrado.';
    parar.textContent = 'Fechar';
    await new Promise((ok) => setTimeout(ok, 5000));
    if (minha !== rodada) return;
    if (barra.contains(document.activeElement)) focar(barra.previousElementSibling);
    barra.hidden = true;
  }

  inicio.setAttribute('role', 'button');
  inicio.setAttribute('tabindex', '0');
  inicio.addEventListener('click', executar);
  inicio.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    executar();
  });
  // Com o programa em execução, os ramos são respostas; fora disso são links comuns.
  $$('.no', fluxo).forEach((no) => no.addEventListener('click', (e) => {
    if (!['rodando', 'esperando'].includes(estado) || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (no.dataset.no === 'contato') {
      limpar(); // saiu do programa pelo link
      return;
    }
    e.preventDefault();
    if (estado === 'esperando') responder(no.dataset.no);
    else if (!escolha) pendente = no.dataset.no;
  }));
  continuar.addEventListener('click', terminar);
  parar.addEventListener('click', encerrar);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || estado === 'parado') return;
    if (barra.hidden) limpar();
    else encerrar();
  });

  // Em tela estreita o código começa recolhido; a variável continua à vista.
  $('details', painel).open = matchMedia('(min-width: 58rem)').matches;

  fluxo.classList.add('executavel');
  painel.hidden = false;
  limpar();
  return { parar: limpar };
})();

// ---------- Protein Translator ----------
// Mesmas regras do projeto em Python: DNA vira RNA, trios viram aminoácidos.
{
  const form = $('.tradutor');
  const campo = $('#sequencia');
  const lista = $('.codons', form);
  const saida = $('.proteina', form);
  const mutar = $('.mutar', form);
  const BASES = 'UCAG';
  const TABELA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';

  const amino = (trio) => TABELA[16 * BASES.indexOf(trio[0]) + 4 * BASES.indexOf(trio[1]) + BASES.indexOf(trio[2])];
  const paraRna = (seq) => seq.replaceAll('T', 'U');
  const reverso = (rna) => [...rna].reverse().map((b) => ({ A: 'U', U: 'A', C: 'G', G: 'C' })[b]).join('');
  const lerCampo = () => campo.value.toUpperCase().replace(/\s/g, '');

  function traduzir(seq, quadro) {
    const rna = quadro[0] === '-' ? reverso(paraRna(seq)) : paraRna(seq);
    const salto = Number(quadro[1]) - 1;
    const trios = [];
    for (let i = salto; i + 3 <= rna.length; i += 3) trios.push(rna.slice(i, i + 3));
    return { salto, trios, sobraAntes: rna.slice(0, salto), sobraDepois: rna.slice(salto + trios.length * 3), proteina: trios.map(amino).join('') };
  }

  function problema(seq) {
    const estranha = seq.match(/[^ACGTU]/);
    if (estranha) return `"${estranha[0]}" não é uma base. Use A, C, G e T, ou U no lugar do T.`;
    if (seq.includes('T') && seq.includes('U')) return 'DNA usa T e RNA usa U. Escolha um dos dois.';
    return '';
  }

  const quadroAtual = () => $('input[name=quadro]:checked', form).value;

  function mostrar(recado, trioMudado = -1) {
    const seq = lerCampo();
    const erro = problema(seq);
    lista.replaceChildren();
    campo.setAttribute('aria-invalid', String(Boolean(erro)));
    mutar.disabled = Boolean(erro) || seq.length < 3;
    if (erro) {
      saida.textContent = erro;
      return;
    }
    const r = traduzir(seq, quadroAtual());
    if (!r.trios.length) {
      saida.textContent = 'Digite pelo menos três bases neste quadro.';
      return;
    }
    const celula = (classe, cima, baixo) => {
      const li = document.createElement('li');
      li.className = classe;
      const trio = document.createElement('span');
      const letra = document.createElement('b');
      trio.textContent = cima;
      letra.textContent = baixo;
      li.append(trio, letra);
      lista.append(li);
    };
    if (r.sobraAntes) celula('sobra', r.sobraAntes, '');
    r.trios.forEach((trio, i) => {
      const letra = amino(trio);
      celula(`${letra === '*' ? 'parada' : ''} ${i === trioMudado ? 'mudou' : ''}`, trio, letra);
    });
    if (r.sobraDepois) celula('sobra', r.sobraDepois, '');
    saida.textContent = recado || `Proteína: ${r.proteina}${r.proteina.includes('*') ? '. O asterisco marca a parada.' : ''}`;
  }

  mutar.addEventListener('click', () => {
    const seq = lerCampo();
    const quadro = quadroAtual();
    const antes = traduzir(seq, quadro);
    const pos = Math.floor(Math.random() * seq.length);
    const opcoes = [...(seq.includes('U') ? 'ACGU' : 'ACGT')].filter((b) => b !== seq[pos]);
    const nova = opcoes[Math.floor(Math.random() * opcoes.length)];
    campo.value = seq.slice(0, pos) + nova + seq.slice(pos + 1);
    const depois = traduzir(campo.value, quadro);
    const lida = quadro[0] === '-' ? seq.length - 1 - pos : pos;
    const trio = lida < antes.salto ? -1 : Math.floor((lida - antes.salto) / 3);
    const de = antes.proteina[trio];
    const para = depois.proteina[trio];
    const nome = (letra) => (letra === '*' ? 'a parada' : letra);
    let efeito = 'Ela ficou fora dos trios deste quadro.';
    if (de && de === para) efeito = 'A proteína continuou igual: é uma mutação silenciosa.';
    else if (de) efeito = `Na proteína, ${nome(de)} virou ${nome(para)}.`;
    mostrar(`A base ${pos + 1} mudou de ${seq[pos]} para ${nova}. ${efeito}`, de ? trio : -1);
  });
  campo.addEventListener('input', () => mostrar());
  form.addEventListener('change', (e) => { if (e.target !== campo) mostrar(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.hidden = false;
  mostrar();
}

// ---------- Trajetória que se desenha ao rolar ----------
{
  const linha = $('.linha');
  let marcado = false;
  const medir = () => {
    marcado = false;
    const alvo = innerHeight * 0.7;
    const caixa = linha.getBoundingClientRect();
    linha.style.setProperty('--feito', Math.min(1, Math.max(0, (alvo - caixa.top) / caixa.height)));
    [...linha.children].forEach((li) => li.classList.toggle('passou', li.getBoundingClientRect().top < alvo));
  };
  const agendar = () => {
    if (marcado) return;
    marcado = true;
    requestAnimationFrame(medir);
  };
  if (!menosMovimento.matches) {
    linha.classList.add('desenha');
    addEventListener('scroll', agendar, { passive: true });
    addEventListener('resize', agendar);
    medir();
  }
}

// ---------- Modo aula ----------
const aula = (() => {
  const abrir = $('.abrir-aula');
  const barra = $('.barra.aula');
  const texto = $('p', barra);
  const [voltar, avancar] = [$('.voltar', barra), $('.avancar', barra)];
  const blocos = $$('[data-aula]');
  let atual = -1;

  function mostrar(n) {
    atual = Math.min(blocos.length - 1, Math.max(0, n));
    blocos.forEach((b, i) => {
      b.classList.toggle('em-foco', i === atual);
      b.inert = i !== atual; // o Tab não entra nos blocos apagados
    });
    texto.textContent = `${atual + 1} de ${blocos.length}: ${blocos[atual].dataset.aula}`;
    voltar.setAttribute('aria-disabled', String(atual === 0));
    avancar.setAttribute('aria-disabled', String(atual === blocos.length - 1));
    const cabe = blocos[atual].offsetHeight < innerHeight - barra.offsetHeight - 32;
    blocos[atual].scrollIntoView({ behavior: menosMovimento.matches ? 'instant' : 'smooth', block: cabe ? 'center' : 'start' });
  }

  // Se o bloco é mais alto que a tela, mostra o resto antes de passar ao seguinte.
  function seguir() {
    const { bottom } = blocos[atual].getBoundingClientRect();
    const limite = barra.getBoundingClientRect().top;
    if (bottom > limite + 4) {
      scrollBy({ top: Math.min(bottom - limite + 24, limite - 60), behavior: menosMovimento.matches ? 'instant' : 'smooth' });
    } else mostrar(atual + 1);
  }

  function entrar() {
    programa.parar();
    document.documentElement.classList.add('em-aula');
    barra.hidden = false;
    // Começa pelo bloco que já está na tela.
    const meio = innerHeight / 2;
    const perto = blocos.findIndex((b) => b.getBoundingClientRect().bottom > meio);
    mostrar(perto === -1 ? blocos.length - 1 : perto);
    avancar.focus({ preventScroll: true });
  }

  function sair(moverFoco = true) {
    if (atual === -1) return;
    const bloco = blocos[atual];
    atual = -1;
    document.documentElement.classList.remove('em-aula');
    blocos.forEach((b) => {
      b.classList.remove('em-foco');
      b.inert = false;
    });
    barra.hidden = true;
    bloco.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (moverFoco) focar($('h1, h2, h3', bloco));
  }

  abrir.addEventListener('click', entrar);
  voltar.addEventListener('click', () => mostrar(atual - 1));
  avancar.addEventListener('click', seguir);
  $('.sair', barra).addEventListener('click', () => sair());
  addEventListener('keydown', (e) => {
    if (atual === -1 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      sair();
      return;
    }
    const passo = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (!passo || e.target.matches('input')) return;
    e.preventDefault();
    if (passo === 1) seguir();
    else mostrar(atual - 1);
  });
  abrir.hidden = false;
  return { sair };
})();
