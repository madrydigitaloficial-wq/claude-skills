---
name: studio-motion-pro
description: Método de estúdio de motion design profissional - regras do estúdio no CLAUDE.md, marca real capturada do site, referência estudada quadro a quadro, grade de batidas aprovada antes do código, ciclo de crítica com nota até tudo passar de 8, comparação lado a lado, profundidade 2.5D, trilha na mesma batida, estilo salvo como skill e lote de 10 ângulos. Use para "motion profissional", "anúncio em motion nível agência", "faz igual a essa referência", "motion do meu produto/SaaS", "10 variações desse vídeo".
---

# Motion Pro: o método de estúdio

Este é o jeito de trabalhar que separa motion "de IA" de motion de agência. Junta o que as melhores
aulas de 2026 ensinam (Opus 5.5 como motion designer, estudo de referência quadro a quadro com
comparação lado a lado, estilo salvo como skill e produção em lote) com as ferramentas deste plugin.

O Claude não "gera" vídeo: ele escreve um programa que desenha cada quadro (HTML/SVG/canvas/3D),
um navegador sem tela fotografa quadro a quadro e o FFmpeg junta. Por isso o resultado depende de
**regras escritas, um plano aprovado e crítica em ciclos**, não de um prompt bonito.

Scripts: `S=${CLAUDE_PLUGIN_ROOT}/scripts`. Arquivos desta skill: `R=${CLAUDE_PLUGIN_ROOT}/skills/studio-motion-pro/references`.

## 0. Regras do estúdio (uma vez por projeto)

Copie `$R/regras-estudio.md` para a pasta do projeto como `CLAUDE.md` (ou junte ao que já existe).
São as regras de qualidade de render, de aparência (anti "cara de IA"), de som e o ciclo de crítica.
Toda sessão nessa pasta passa a obedecer sem precisar repetir no prompt.

## 1. Escolha a rota

| Rota | Quando | Ferramenta |
|---|---|---|
| Código puro | motion de marca, SaaS, tipografia cinética, controle total | canvas/SVG/GSAP + `hyperframes` ou `motion-skills:javascript-animation` |
| Framework | muitas cenas, legendas, vídeo de rosto, lote | `hyperframes` (padrão aqui) ou `remotion` (React) |
| Imagem + vídeo de IA | personagens, cenários, produto realista, colagem | Runway (conector já ligado) ou Higgsfield (MCP pago) para gerar; código para montar |
| Edição de gravação | rosto falando, VSL, corte, legenda, b-roll, PiP | `studio-vsl`, Ghost Editor |

Pode misturar: assets gerados por IA + montagem em código é o mais forte para anúncio.

## 2. Briefing curto

Pergunte só o que faltar: produto e link do site, público, objetivo (vender, explicar, lançar), CTA,
formato (9:16, 16:9 ou os dois), duração, idioma, referência(s) de vídeo e o que gostou nelas.
Defina a **história** em uma frase por bloco (gancho → problema → virada → prova → CTA) antes de pensar
em efeito. Números e promessas só os que a pessoa confirmou ou que estão no site.

## 3. Marca real, nunca inventada

```bash
node $S/capturar-marca.mjs https://site-do-produto.com projeto/assets/marca
```
Salva logo (SVG/PNG do próprio site), ícone, og-image, prints desktop/hero/mobile, cores (fundo, texto,
acento dos botões, paleta por peso, variáveis CSS), fontes por papel e os textos reais (h1, h2, botões).
**Mostre `marca-capturada.md` à pessoa e espere o OK antes de animar.** Depois grave o kit em `marca.md`
(skill `studio-marca`). Logo nunca é redesenhado; se o script não achou, peça o arquivo.
Sem site: use `studio-marca` com a pessoa.

## 4. Referência estudada quadro a quadro

```bash
node $S/estudar-referencia.mjs referencia.mp4 projeto/referencia
```
Gera folhas de 1 quadro por segundo, um quadro por corte e `dados.md` com duração dos planos, cortes a
cada 10 s, movimento por segundo, trechos parados, paleta e acento, loudness, BPM e quantos cortes caem
na batida. **Olhe as folhas** e preencha a "Análise do motion designer" do fim do `dados.md` (estrutura,
ritmo, movimento, camadas, tipografia, cor, transições, assets, som, 3 detalhes que fazem parecer caro).
Para análise mais funda use `hyperframes:reverse-any-video` (reconstrói cena a cena) e, se a pessoa
permitir subagentes, passe a leitura das folhas a um modelo mais barato (Sonnet) para poupar tokens.
Copie o **formato** (estrutura, ritmo, movimento, layout), nunca a marca, o texto, o logo ou as pessoas.
Download de YouTube: `yt-dlp` (veja o README do marketplace); bloqueado, use o navegador da pessoa.

## 5. Grade de batidas, aprovada ANTES do código

Escolha o BPM (da referência ou 110–128 para anúncio) e gere a grade:
```bash
node $S/grade-batidas.mjs projeto/grade.md --dur 20 --bpm 120 --cenas "0:gancho,3:problema,7:virada,13:prova,17:cta"
```
Preencha cada linha: o que está na tela (estado), o que entra/sai e como, e o som. Cortes e entradas
grandes no **1** do compasso; detalhes nas outras batidas. **Mostre a tabela à pessoa e só escreva
código depois do OK** (modo sem paradas: siga). O `grade.json` dá os tempos exatos para o gerador.

## 6. Assets

- Logo, prints e textos: os da marca capturada.
- Ícones: SVG desenhado em código ou biblioteca (Lucide, Phosphor); nunca emoji como ícone.
- Imagens/vídeos/personagens: Runway (`generate_image`, `generate_video`), Higgsfield ou
  `hyperframes:media-use`. Um estilo só para todos os assets (mesma luz, mesma paleta, mesma lente).
- Profundidade 2.5D para fotos e quadros (efeito de lente, recorte e câmera com parallax):
  ```bash
  python3 $S/profundidade.py foto.jpg projeto/assets/foto-3d --tamanho 1080x1920 --movimento push
  ```
  Dá `profundidade.png`, `foco.jpg` (fundo desfocado), `frente.png` (sujeito com transparência, para pôr
  texto ATRÁS da pessoa: fundo → texto → frente) e `parallax.mp4`. Leia `$R/tecnicas.md`, "Profundidade".

## 7. Construção

Siga a grade linha por linha. Técnicas de movimento, camadas, câmera e transição em `$R/tecnicas.md`.
Determinismo sempre: tudo é função do tempo do quadro (sem `Math.random` sem semente, sem relógio de parede).
Trilha na mesma batida da grade: `node $S/trilha-batida.mjs projeto/assets/trilha.wav 20 --bpm 120`
(ou música licenciada com o BPM medido). Efeitos sonoros nas ações visíveis (entrada, impacto, clique).

## 8. Ciclo de crítica (o passo que mais melhora o resultado)

1. Render de prévia (meia resolução está bom) e estude o próprio render:
   `node $S/estudar-referencia.mjs previa.mp4 projeto/critica-N`
2. Olhe as folhas como diretor de arte exigente e dê nota de 1 a 10 para: gancho, hierarquia/legibilidade,
   movimento (curvas e ritmo), sincronia com a batida/voz, consistência de estilo, fidelidade à marca,
   acabamento (bordas, alinhamento, texto cortado), som. "O código rodou" não prova que está bonito.
3. Liste os problemas como P0 (quebra o vídeo), P1 (parece amador), P2 (polimento). Corrija os **3 piores**.
4. Repita até **todas as notas passarem de 8**, no máximo 4 voltas; aí sim o render final.
5. Com referência: `node $S/lado-a-lado.mjs referencia.mp4 previa.mp4 projeto/lado.mp4` e compare a
   folha `lado-folha.jpg` (referência em cima). Movimento médio abaixo de 70% da referência = falta vida.
6. Ritmo: se ficou rápido demais para ler, desacelere (cada texto precisa ficar parado tempo de leitura:
   ~0,3 s por palavra, mínimo 0,8 s). Se ficou parado, preencha com movimento de fundo e câmera.

Mostre a prévia à pessoa antes do render final (ou siga, no modo sem paradas). QA técnico: `node $S/qa.mjs`.

## 9. Salve o estilo como skill

Quando a pessoa aprovar um vídeo ("isso!", "ficou bom"), escreva o estilo como skill para repetir sem
reexplicar: invariantes (o que faz ser o estilo), visual fixo (fontes, cores, fundo, legenda, tamanhos),
blocos de conteúdo que mudam por vídeo, a grade típica, os prompts que funcionaram e o que a pessoa
recusou. Use `propose_skills` (ou a skill `skill-creator`) com o nome do estilo; modelo em `$R/prompts.md`.

## 10. Escala: 10 de uma vez

Com o estilo salvo: (a) **10 ângulos** do mesmo vídeo que deu certo (troque só o gancho, ou só o
desenvolvimento, mantendo o resto) ou (b) **10 ideias novas** no mesmo estilo. Uma grade por vídeo, um
render por vez, folha de contato de cada um; para muitos vídeos use `studio-serie`. Prompts em `$R/prompts.md`.

## Referências

| Assunto | Arquivo |
|---|---|
| Regras do estúdio (copiar como CLAUDE.md) | `references/regras-estudio.md` |
| Técnicas: movimento, camadas, câmera, transições, profundidade, som | `references/tecnicas.md` |
| Prompts prontos (marca, referência, crítica, lado a lado, salvar estilo, 10 ângulos) | `references/prompts.md` |
