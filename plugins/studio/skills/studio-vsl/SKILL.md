---
name: studio-vsl
description: Monta uma VSL (vídeo de vendas) ou anúncio longo no modelo "VSL Noir" - rosto falando + telas animadas pretas com brilho laranja, palavras que entram quando são ditas, cards, número, chat, três caminhos e oferta - a partir do roteiro e da gravação da pessoa. Use para "faz uma VSL", "vídeo de vendas", "anúncio nesse modelo de VSL".
---

# VSL no modelo "VSL Noir"

O modelo completo (proporções, ritmo, cores, motion e mix medidos numa VSL de referência) está em `${CLAUDE_PLUGIN_ROOT}/skills/studio-vsl/references/modelo-vsl.md`. Leia antes de começar. Para o resto do Studio (marca, capa, post, QA) siga a skill `studio:studio`.

Scripts: `S=${CLAUDE_PLUGIN_ROOT}/scripts` e `HF="node <launcher do hyperframes>"` (o `doctor.mjs` mostra o caminho).

## 1. Briefing e roteiro

Pergunte só o que faltar: produto, preço e oferta, público, a dor principal, a prova (números reais), bônus/garantia/prazo, link do botão, duração (curta 60–120 s para anúncio, longa 5–20 min para página de vendas), e se a pessoa vai gravar o rosto.

Escreva `roteiro.md` seguindo as 10 partes do modelo (gancho com demonstração → … → CTA). Cada frase do roteiro ganha uma marcação de cena:

- `[ROSTO]` trecho falado para a câmera (4–12 s), com o texto do pill
- `[TITULO]` linha de apoio + 1–3 palavras de destaque
- `[CARDS]` lista de 2–4 itens, cada um com ícone e chip
- `[NUMERO]` valor grande
- `[CHAT]` pergunta e respostas
- `[CAMINHOS]` três opções, uma escolhida
- `[OFERTA]` selo, título, subtítulo, botão

Regra do ritmo: ~80% animação, ~20% rosto; algo novo na tela a cada 0,8–1,5 s; nunca mais de 15 s no rosto. Números e promessas só se a pessoa confirmou que são reais.

Mostre o roteiro e espere aprovação (no modo Sem paradas, siga).

## 2. Voz e tempos de palavra

- **Com gravação da pessoa (melhor):** ela grava o roteiro inteiro olhando para a câmera, vertical. Coloque em `projeto/assets/aroll.mp4`. Extraia os tempos de cada palavra com `$HF transcribe assets/aroll.mp4` e salve como `assets/voice/palavras.json` (`[{text,start,end}]`). Se o transcribe falhar (sem acesso ao modelo Whisper), grave a narração separada por frase e use `node $S/tempos-estimados.mjs`.
- **Sem gravação:** narração Kokoro (`$HF tts`, voz `pm_alex` ou `pf_dora`, `pt-br`) por frase + `tempos-estimados.mjs`. Nesse caso não há beats `rosto`; use só animação.

## 3. Trilha e efeitos sonoros

Padrão do Studio (preferência da pessoa): **música com batida + efeitos sonoros em cada entrada**. A referência medida quase não tinha efeitos, mas a pessoa achou parado; o padrão aqui é mais energético.

```bash
ffmpeg -i projeto/assets/aroll.mp4 -vn -ac 1 projeto/assets/voz.wav
node $S/trilha-batida.mjs projeto/assets/musica.wav <segundos> --bpm 112 \
  --secoes "0:intro,8:groove,<inicio do 1º rosto longo>:break,<volta>:groove,<oferta-5>:build,<oferta>:final" --voz projeto/assets/voz.wav
```

A trilha é sintetizada (sem direitos autorais), com bumbo, palma, chimbal, baixo, arpejo, pad, riser antes de cada virada e sidechain da voz. Em `beats.json`: `"musica": { "src": "assets/musica.wav", "volume": 0.5 }` e `"bpm": 112` (o fundo pulsa na batida). Para um clima calmo, use `trilha-ambiente.mjs`.

Os efeitos sonoros são automáticos: o gerador coloca whoosh em cada corte, pop nos cards e pílulas, digitação no chat, impacto nos títulos, ping nos checks e impacto + brilho + sino na oferta, usando a biblioteca de efeitos do HyperFrames. `"sfx": false` desliga. `"destaquesLegenda": ["palavra", …]` pinta essas palavras de laranja na legenda do rosto.

## 4. beats.json e geração

Converta o roteiro marcado em `projeto/beats.json`: um beat por marcação, `inicio`/`fim` no relógio da voz (pegue das palavras), `em` = momento em que cada item é dito. O esquema completo está no topo de `$S/vsl-montar.mjs`. Texto entre `*asteriscos*` sai em laranja.

```bash
node $S/vsl-montar.mjs projeto/beats.json projeto
cd projeto && $HF check --json
```

O gerador cria uma sub-composição por cena gráfica, o A-roll com punch-in, legendas de 1–3 palavras sobre o rosto, o pill com check, as faixas de voz e trilha. Paleta própria: `"paleta": { "destaqueA": "#…", "destaqueB": "#…", "brilho": "#…" }` (confira contraste com `contraste.mjs`).

## 5. Conferir e entregar

1. `check` sem erro. Avisos de `line_unread` = segure o beat mais tempo ou fale mais devagar.
2. `$HF snapshot --at <um tempo por beat>` e olhe o contact sheet: título legível, destaque em laranja, nada cortado, oferta completa.
3. `$HF render --quality delivery -o entregas/vsl.mp4` e `node $S/qa.mjs entregas/vsl.mp4 --corrigir`.
4. Capa e texto do post pela equipe normal do Studio (capista, redator-social).

Para uma VSL longa (10+ min) renderize em partes de 2–3 min (um `beats.json` por parte, cada um com o relógio começando em 0 no início da sua parte) e junte com `ffmpeg -f concat`, depois rode o `qa.mjs` no arquivo final.
