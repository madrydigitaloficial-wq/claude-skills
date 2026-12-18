# Capa

A capa é o quadro que aparece no perfil e na busca. Precisa ser lida em 1 segundo num quadrado de 3 cm.

## Regras

- **Máximo 4 palavras**, em 1–2 linhas, caixa alta, Archivo Black ou a fonte de título da marca.
- A palavra principal na cor de destaque; o resto em branco (ou preto em fundo claro).
- Um elemento visual só: o mascote, o produto, o rosto da pessoa ou o objeto central do vídeo.
- **Dentro do recorte do grid:** tudo que importa entre y 285 e 1635 (recorte 1080×1350 do Instagram)
  e, para o TikTok, no 3:4 central.
- Mesma família visual do vídeo (`direcao.md`), mas com mais contraste e menos detalhe.
- Não use o quadro 0 cru como capa se ele tiver legenda: a capa não tem legenda.
- Nada de setas vermelhas, emoji gigante ou "VOCÊ NÃO VAI ACREDITAR" se o vídeo não cumprir.

## Como fazer

1. Crie `projeto/compositions/capa.html` como documento completo (não `<template>`), 1080×1920,
   raiz com `data-duration="0.1"` e `data-no-timeline`, reaproveitando os elementos da cena do gancho.
2. Renderize: `hyperframes render -c compositions/capa.html --format png-sequence -o ../entregas/capa-frames`,
   copie `capa-frames/frame_000001.png` para `entregas/capa.png` e apague `capa-frames/`.
3. Versão 16:9 (YouTube/LinkedIn), se pedida: `capa-16x9.html` em 1280×720 com o mesmo texto à
   esquerda e o elemento visual à direita → `entregas/capa-16x9.png` (≤ 2 MB).
4. Gere 2 variações de texto e escolha a de maior contraste e leitura; registre a outra no `post.md`
   como alternativa para teste A/B.
