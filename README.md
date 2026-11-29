# leandro.abilio — portfólio

Portfólio pessoal de **Leandro Abilio**, desenvolvedor Python com background em Química Industrial e Biotecnologia.

🔗 **Online:** https://leandro-abilio.github.io/portifolio-web/

![Prévia do portfólio](og-image.png)

## Sobre o projeto

Site estático de uma página, feito à mão — sem framework, sem build:

- **HTML semântico** com navegação por âncoras, link "pular para o conteúdo" e meta tags Open Graph para compartilhamento.
- **CSS puro** com design tokens em variáveis (`:root`), layout em Grid/Flexbox e responsivo a partir de 375px.
- **JavaScript vanilla** para o menu mobile (fecha com `Esc` e clique fora), o destaque da seção atual no menu (`IntersectionObserver`) e o efeito de terminal digitando.
- **Acessibilidade:** respeita `prefers-reduced-motion`, foco visível em todos os links e elementos decorativos marcados com `aria-hidden`.

## Estrutura

```
portifolio-web/
├── index.html            # conteúdo e meta tags
├── style.css             # estilos e tokens de design
├── script.js             # menu, seção ativa e terminal animado
├── favicon.svg
├── apple-touch-icon.png
└── og-image.png          # imagem de prévia (1200×630) para LinkedIn/WhatsApp
```

## Rodando localmente

Não precisa de instalação. Abra o `index.html` no navegador ou sirva a pasta:

```bash
python -m http.server 8000
# acesse http://localhost:8000
```

## Deploy

Publicado via **GitHub Pages** a partir da branch `main`.

## Contato

- LinkedIn: [leandro-abilio-silva](https://www.linkedin.com/in/leandro-abilio-silva)
- GitHub: [@leandro-abilio](https://github.com/leandro-abilio)
