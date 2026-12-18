# Modelo de edição "VSL Noir" (engenharia reversa)

Medido quadro a quadro numa VSL de referência de 15:54 (vertical 9:16, 29,97 fps, apresentador falando para a câmera + telas animadas). Os números abaixo vêm de medição com FFmpeg (cortes, brilho, cor, loudness), não de impressão. Use o formato; não copie marca, nome, texto ou logo de outra pessoa.

## 1. Proporção e ritmo

| Medida | Valor medido | Regra para refazer |
|---|---|---|
| Tela animada × rosto | ~80% animação / ~20% rosto | A maior parte é animação; o rosto entra para dar confiança e virar a história |
| Trechos de rosto | 17 trechos, mediana 8,4 s | 4 a 12 s cada, nunca mais de 15 s seguidos |
| Blocos de animação | mediana 35 s entre um rosto e outro | 20 a 60 s de animação, sempre trocando de cena |
| Mudança visual na animação | a cada ~1,1 s (mediana) | Algo novo entra a cada 0,8–1,5 s: palavra, card, número, ícone que acende |
| Mudança visual no rosto | a cada ~0,5 s | As legendas de 1–3 palavras são o "movimento" do rosto |
| Cortes secos | 37 em 15 min | Rosto ↔ animação é corte seco; dentro da animação a cena some com fade + desfoque |

## 2. Estrutura do roteiro (ordem das partes)

1. **Gancho com demonstração** (0–30 s): mostra o resultado pronto e diz que foi feito com uma ferramenta. Rosto + pill "feito com X" que ganha um check.
2. **Autoridade**: quem fala, o que já fez (rosto, 1 trecho).
3. **Problema como pilha de custos**: "antes você precisava de…" → cards um embaixo do outro, cada um com o chip "dor de cabeça". Fecha com título grande "dor de cabeça".
4. **Solução**: cada peça do problema vira um ícone que acende (cinza → laranja).
5. **Prova em tela**: janela de chat mostrando a pergunta e as respostas com custo de cada peça.
6. **Por que é barato**: número grande que conta (R$ 0,70), comparação.
7. **História** (rosto + títulos de ano: 2020 → hoje): como chegou nisso.
8. **Três caminhos**: contratar, aprender sozinho, pegar pronto. O terceiro acende.
9. **Oferta**: selo "preço de hoje", título em degradê, botão, seta que pula; bônus, garantia, prazo.
10. **Duas opções no dia 30** e **CTA final** no rosto.

## 3. Gramática visual

- **Fundo:** quase preto `#030201` com brilho laranja radial no terço de cima (`#3A1D07` no centro) e grade de pontos bem fraca embaixo. Nunca fundo chapado.
- **Tipografia:** Inter (ou similar) semibold/bold. Linha de apoio pequena em cinza `#A39B93` (34 px) acima do título grande (92 px, −0,03 em).
- **Destaque:** palavra-chave em degradê laranja `#F8AA52 → #C9651C` (vertical). Só 1–3 palavras por tela em degradê.
- **Entrada de palavra:** cada palavra entra quando é falada: opacidade 0 → 1, desfoque 12 px → 0, y +10 → 0, 0,24 s, `power2.out`.
- **Saída de cena:** a cena inteira some junto: opacidade → 0 e desfoque 8 px em 0,14 s. A próxima entra no glow vazio.
- **Câmera:** cada cena faz um push-in lento de 1,0 → 1,035 durante toda a duração.
- **Cards:** `#13110F`, raio 22, borda 1,5 px clara a 8%, sombra longa. Ícone de app 72 px que entra cinza e acende em degradê `#FCA33E → #E2691A`. Chip com ponto laranja.
- **Número:** 150 px em degradê, entra com escala 0,86 → 1 e desfoque; inteiros contam de 0 até o valor em 0,9 s.
- **Rosto:** legenda branca bold de 1–3 palavras (≤14 caracteres) a ~53% da altura, com sombra; abaixo um pill de vidro escuro com ícone laranja, texto com palavra-chave laranja e um círculo que vira check. Degradê escuro na base do quadro. Punch-in alternando 1,0 e 1,12 a cada corte de frase.

## 4. Áudio (medido)

| Medida | Valor | Como refazer |
|---|---|---|
| Loudness integrado | −16,9 LUFS, LRA 3,7, pico −0,1 dBFS | Entregar em −14 LUFS / −1,5 dBTP para redes (o `qa.mjs --corrigir` faz) |
| Silêncio | nenhum trecho abaixo de −35 dB em 15 min | A trilha nunca para: colchão contínuo do início ao fim |
| Trilha × voz | trilha ~15–16 dB abaixo da voz | Volume da trilha 0,2–0,3 sobre uma trilha em −20 LUFS |
| Tipo de trilha | sem batida detectável (pad/ambiente) | `trilha-ambiente.mjs` gera um pad sem direitos autorais; ou use uma trilha ambiente licenciada |
| Efeitos sonoros | nenhuma correlação entre entradas visuais e transientes | Não pôr whoosh/clique em cada elemento. No máximo 1 impacto suave na oferta |
| Voz | compressão forte, presença constante | Voz gravada perto do microfone, comprimida, sem respiração alta |

Medido por análise de sinal, não ouvido por um humano: se a pessoa ouvir um detalhe diferente (ex.: um riser antes da oferta), vale o que ela ouviu.

## 5. O que a pessoa precisa gravar

- **A-roll:** ela falando para a câmera, vertical 1080×1920, luz frontal, fundo neutro, o roteiro inteiro em uma tomada ou em blocos. O vídeo leva o áudio da fala.
- Sem A-roll, dá para fazer 100% animação com narração (Kokoro ou voz gravada), mas o modelo perde o "rosto de confiança".
