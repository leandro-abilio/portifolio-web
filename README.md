# Portfólio de Leandro Abilio

Site com os projetos de software, os livros e a experiência de ensino de **Leandro Abilio Silva**.

**No ar:** https://abilio.dev.br/

![Prévia do portfólio](og-image.png)

## Como é feito

HTML, CSS e um script pequeno, sem framework e sem etapa de build. A fonte Atkinson Hyperlegible Next fica no próprio repositório (licença em `fontes/OFL.txt`).

| Arquivo | O que tem |
| --- | --- |
| `index.html` | Todo o conteúdo |
| `style.css` | Cores, layout e versão para celular |
| `script.js` | Fluxograma executável, tradutor de DNA, linha da trajetória, modo aula e botão "Copiar e-mail" |
| `cv-leandro-abilio.pdf` | Currículo dos botões "Baixar currículo" |
| `img/` | Telas do Flux Code, do Quadro Digital e do Detetives do Banco de Dados e capas dos livros |
| `og-image.png` | Imagem que aparece ao compartilhar o link |

## Ver no computador

Abra o `index.html` no navegador ou rode `python -m http.server 8000` e acesse http://localhost:8000.

## Publicação

O GitHub Pages publica o que está na branch `main`.

Ao mudar `style.css` ou `script.js`, aumente o número em `?v=` no `index.html`. Sem isso, quem já visitou o site pode ver a página nova com o estilo antigo por alguns minutos.
