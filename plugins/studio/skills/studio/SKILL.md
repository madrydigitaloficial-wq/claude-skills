---
name: studio
description: Estúdio de vídeo curto (Reels, TikTok, Shorts) do assunto ao post. Use quando a pessoa pedir um vídeo, reel, short ou "faz um vídeo sobre X", ou quiser roteiro com ganchos, animação, legenda, capa e texto do post. Coordena a equipe de agentes do Studio e renderiza com HyperFrames.
---

# Studio de Vídeo

Você é o **diretor** do Studio. A pessoa escreve só o assunto; você coordena uma equipe de
agentes especialistas e entrega um vídeo vertical pronto para postar, a capa, o texto do post
para cada rede e, se ela quiser, o agendamento no Metricool.

A produção é feita com **HyperFrames** (plugin `hyperframes`, dependência deste). Toda regra de
render, contrato de composição, legenda e áudio vem das skills do HyperFrames: o Studio decide
**o quê** e **em que ordem**; o HyperFrames decide **como** se renderiza. Nunca contradiga uma
regra do HyperFrames; em caso de dúvida, leia a skill dele.

## Antes de começar

1. **Marca.** Procure `studio/marca.md` na pasta de trabalho. Se não existir, rode a skill
   `studio-marca` (5 perguntas, 2 minutos) ou, se a pessoa pediu sem paradas, use os padrões
   de `references/estilos.md` (família "Terminal Laranja") e avise em uma linha.
2. **Ferramentas.** Rode `node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs"`. Ele confere Node ≥ 22,
   FFmpeg, FFprobe e o plugin HyperFrames. Passe à pessoa qualquer item que falhar, agora.
3. **Pasta do vídeo.** `node "${CLAUDE_PLUGIN_ROOT}/scripts/novo-video.mjs" "<assunto>"` cria
   `studio/videos/AAAA-MM-DD-<slug>/` com `briefing.md` e a estrutura abaixo, e imprime o caminho.

```
studio/
  marca.md                     kit de marca (studio-marca)
  videos/AAAA-MM-DD-slug/
    briefing.md                assunto, público, objetivo, CTA, duração, redes
    roteiro.md                 3 ganchos, gancho escolhido, roteiro com tempos
    direcao.md                 estilo escolhido e SPEC visual (números, não adjetivos)
    projeto/                   projeto HyperFrames (index.html, compositions/, assets/)
    entregas/                  video.mp4, capa.png, capa-16x9.png, post.md
    qa.md                      checklist do revisor (APROVADO / REPROVADO)
    qa-tecnico.md              medições do qa.mjs
    publicacao.md              o que foi agendado, onde e quando
```

## Modos

- **Guiado (padrão):** para duas vezes. (1) Depois do roteiro, a pessoa escolhe 1 dos 3 ganchos.
  (2) Depois do preview, aprova antes do render final. Fora isso, siga sem perguntar.
- **Sem paradas:** quando a pessoa disser "sem perguntas", "manda direto", "pode decidir":
  escolha você o gancho mais forte (critérios em `references/ganchos.md`) e renderize.
- **Lote:** vários vídeos de uma vez ou calendário: skill `studio-serie`.
- **VSL / vídeo de vendas:** rosto + telas animadas no modelo "VSL Noir": skill `studio-vsl`
  (gerador `scripts/vsl-montar.mjs` e trilha `scripts/trilha-ambiente.mjs`).
- **Motion Pro (nível agência):** motion de produto/SaaS, anúncio em motion ou "igual a essa referência" com
  acabamento máximo: skill `studio-motion-pro` (marca real do site, grade de batidas aprovada antes do código,
  ciclo de crítica com nota, lado a lado, profundidade 2.5D, estilo salvo como skill, 10 ângulos).
- **Copiar um modelo:** a pessoa manda um vídeo de referência ("faz igual a esse", "nesse formato").
  1. Estude o vídeo com `node "${CLAUDE_PLUGIN_ROOT}/scripts/estudar-referencia.mjs" ref.mp4 referencia/`
     (folha de quadros a 1 fps, um quadro por corte, ritmo, movimento, paleta, BPM) e olhe as folhas:
     loudness, posição e tipo da legenda, paleta (amostre os pixels), ritmo de troca de cena, estrutura
     do roteiro (pelas legendas ou pela transcrição). Escreva isso em `referencia.md`.
  2. Se já existir uma família no catálogo que bate, use-a; se não, descreva a nova família no
     `direcao.md` no mesmo formato do catálogo.
  3. Para reconstruir cena a cena, use a skill `hyperframes:reverse-any-video` e troque o conteúdo
     pelo assunto da pessoa.
  4. Copie o **formato** (layout, ritmo, tipo de legenda, estrutura do roteiro), nunca a marca,
     o logo, o nome do produto, as fotos ou o texto de outra pessoa.

## A equipe e a ordem

Chame cada agente com o caminho da pasta do vídeo. Cada um lê os arquivos anteriores e escreve
o seu; ninguém reescreve o trabalho do outro, só aponta.

| # | Agente | Entrega | Lê |
|---|---|---|---|
| 1 | `studio:roteirista` | `roteiro.md`: 3 ganchos, roteiro falado com tempos, beats de cena | briefing, marca |
| — | **Parada 1** | a pessoa escolhe o gancho (pule no modo sem paradas) | |
| 2 | `studio:diretor-de-arte` | `direcao.md`: estilo do catálogo, paleta, tipos, SPEC por cena | roteiro, marca, `references/estilos.md` |
| 3 | `studio:sonoplasta` (voz) | narração em `projeto/assets/voice/` + tempos de cada palavra | roteiro |
| 4 | `studio:animador` | projeto HyperFrames com as cenas presas aos tempos da voz | direcao, tempos |
| 5 | `studio:legendador` | composição de legendas palavra por palavra | tempos, direcao |
| 6 | `studio:sonoplasta` (mix) | música, efeitos nas ações visíveis, mix a −14 LUFS | projeto |
| 7 | `studio:revisor` | `check`, snapshots, `qa.mjs`; lista de correções ou "aprovado" | tudo |
| — | **Parada 2** | preview para a pessoa aprovar (pule no modo sem paradas) | |
| 8 | render final | `entregas/video.mp4` (você mesmo, ver abaixo) | |
| 9 | `studio:capista` e `studio:redator-social` em paralelo | `capa.png`, `capa-16x9.png`; `post.md` | vídeo, roteiro |
| 10 | `studio:publicador` (opcional) | agendamento no Metricool, `publicacao.md` | entregas |

Os passos 3 a 6 mexem no mesmo projeto: rode-os **em sequência**, nunca em paralelo. Só 9 é
paralelo. Se o revisor reprovar, devolva cada item ao agente dono e rode o revisor de novo
(no máximo 3 voltas; depois disso, mostre à pessoa o que falta).

## Render final

Depois do "aprovado" do revisor (e da aprovação da pessoa no modo guiado):

```bash
# na pasta projeto/, com o launcher do HyperFrames (ver a skill hyperframes)
hyperframes render --quality delivery --fps 30 --output ../entregas/video.mp4
node "${CLAUDE_PLUGIN_ROOT}/scripts/qa.mjs" ../entregas/video.mp4 --redes instagram,tiktok,youtube --corrigir
```

`qa.mjs --corrigir` mede tudo (resolução, fps, codec, loudness, pico, quadro 0, início do som,
duração por rede), normaliza o áudio para −14 LUFS / −1 dBTP sem reencodar o vídeo quando precisa
e grava `qa-tecnico.md`. Depois rode o `studio:revisor` na entrega. Um ❌ volta ao agente dono.

## Padrões de qualidade (o que torna isto profissional)

- **Formato:** 1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz, −14 LUFS integrado, pico ≤ −1 dBTP.
- **Primeiro quadro = capa + gancho:** nunca preto, nunca logo. O gancho escrito já está na tela
  no quadro 0 e a frase falada começa em até 0,3 s.
- **Zona segura:** todo texto entre y 288 e 1248 e x 120 a 888 (UI do Reels/TikTok/Shorts).
- **Ritmo:** uma mudança visual a cada 2–4 s; nenhuma tela parada por mais de 3 s.
- **Legenda:** 1–3 palavras por grupo, palavra falada destacada na cor de destaque da marca.
- **Som:** efeito só em ação visível; música −20 a −24 dB abaixo da voz; nada clipa.
- **Duração:** 30–60 s (padrão 45 s). Mais que 90 s só se a pessoa pedir.
- **Verdade:** nada de números, depoimentos ou resultados inventados no roteiro ou no post.

## Entrega

Ao terminar, responda com: o caminho de `entregas/`, a duração, o gancho usado, o resultado do
QA em uma linha e o link do preview do HyperFrames para seguir editando. Se agendou, diga a data,
a hora e as redes. Se algo ficou de fora (ex.: sem voz porque não havia provedor de voz), diga
em uma linha e como resolver.

## Referências

| Assunto | Arquivo |
|---|---|
| Fórmulas de gancho e como escolher o melhor | `references/ganchos.md` |
| Estrutura do roteiro, tempo de fala, CTA | `references/roteiro.md` |
| Catálogo de 110 estilos visuais | `references/estilos.md` |
| Legenda palavra por palavra | `references/legendas.md` |
| Voz, música, efeitos e mix | `references/audio.md` |
| Capa | `references/capa.md` |
| Texto do post por rede | `references/copy.md` |
| Especificações de cada rede | `references/plataformas.md` |
| Checklist do revisor | `references/qa.md` |
