# Checklist do revisor

O revisor só aprova com **todos** os itens verdes. Cada item vermelho vai para o agente dono.

## Técnico (automático)

- [ ] `hyperframes check --json` sem erros; avisos justificados por escrito. → animador / legendador
- [ ] `qa.mjs` verde: 1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz, −14 ±1 LUFS, pico ≤ −1 dBTP,
      quadro 0 não preto, áudio começa em ≤ 0,3 s, duração dentro das redes pedidas. → sonoplasta / animador

## Conteúdo

- [ ] O gancho escolhido está falado **e** escrito na tela no quadro 0. → animador
- [ ] O vídeo cumpre a promessa do gancho. → roteirista
- [ ] Nenhum número, nome, resultado ou depoimento sem fonte no briefing. → roteirista
- [ ] Ortografia e acentos de toda palavra na tela. → legendador / animador
- [ ] CTA de uma ação só, igual no vídeo e no post. → roteirista / redator-social

## Visual (olhe os snapshots: um por bloco + quadro 0 + último quadro)

- [ ] Nenhum texto fora da zona segura nem cortado. → animador
- [ ] Mudança visual a cada 2–4 s; nada parado > 3 s. → animador
- [ ] Legenda sincronizada (confira 5 palavras ao acaso com `snapshot --at`). → legendador
- [ ] Paleta e tipos iguais ao `direcao.md`. → animador
- [ ] Contraste do texto legível em todos os blocos. → diretor de arte

## Som

- [ ] Voz inteligível em todo o vídeo; música não mascara a voz. → sonoplasta
- [ ] Todo efeito tem causa visível; nenhum efeito igual repetido 3 vezes seguidas. → sonoplasta

## Saída

Escreva `qa.md` na pasta do vídeo: data, versão, cada item com ✅/❌ e, para cada ❌, o agente
dono e a correção pedida em uma frase. Última linha: `APROVADO` ou `REPROVADO (n itens)`.
