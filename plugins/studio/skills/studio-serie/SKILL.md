---
name: studio-serie
description: Planeja e produz uma série ou calendário de vídeos do Studio (ex.: 5 vídeos por semana sobre um tema), com pauta, ganchos, estilo consistente e agendamento em lote. Use quando a pessoa pedir vários vídeos, uma série, uma semana ou um mês de conteúdo.
---

# Série e calendário

## 1. Pauta

1. Leia `studio/marca.md`. Pergunte (uma vez) tema, quantidade, frequência e redes, ou use
   "5 vídeos, seg a sex, 12:00, Instagram + TikTok + YouTube".
2. Pesquise o tema na web quando depender de novidade.
3. Escreva `studio/series/<slug>/pauta.md`: uma linha por vídeo com título, formato (tutorial,
   lista, história, opinião), gancho provável (fórmula de `../studio/references/ganchos.md`, sem
   repetir fórmula em vídeos seguidos), objetivo/CTA e data de postagem.
4. Mostre a pauta e espere o "ok" (no modo sem paradas, siga).

## 2. Consistência

- Um estilo só para a série inteira (`estilo_serie` no topo de `pauta.md`).
- Mesma voz, mesma trilha base (variações da mesma faixa ou do mesmo clima), mesmo título fixo.
- Abertura reconhecível nos 0,5 s iniciais (cor, mascote ou bordão), mas o gancho continua sendo
  a primeira frase.

## 3. Produção

Para cada linha da pauta, rode o fluxo da skill `studio` em **modo sem paradas**, um vídeo de cada
vez (os agentes mexem em arquivos e no render; não rode dois vídeos ao mesmo tempo na mesma máquina).
Depois de cada vídeo, atualize `pauta.md` com o caminho de `entregas/` e o resultado do QA.

## 4. Revisão em lote

Ao fim, mostre uma tabela: vídeo, duração, gancho, QA, capa. A pessoa aprova todos ou aponta os que voltam.

## 5. Agendamento

Com aprovação, rode `studio-publicar` para cada vídeo na data da pauta. Confira no fim com a
ferramenta de posts agendados do Metricool e escreva o resumo em `pauta.md`.
