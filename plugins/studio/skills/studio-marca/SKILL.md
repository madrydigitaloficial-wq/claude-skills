---
name: studio-marca
description: Cria ou atualiza o kit de marca do Studio (studio/marca.md) com cores, fontes, voz, mascote, @ das redes, CTA padrão e público. Use na primeira vez que o Studio roda numa pasta, ou quando a pessoa quiser mudar a identidade dos vídeos.
---

# Kit de marca do Studio

Todos os vídeos de uma pasta leem `studio/marca.md`. Assim a série inteira fica com a mesma cara.

## Perguntas (uma mensagem só, com sugestões prontas)

1. **Nome e @** de cada rede (Instagram, TikTok, YouTube).
2. **Público** em uma frase e **tom** (ex.: "amigo que manja de tecnologia, informal, usa 'teu'").
3. **Cores**: fundo, texto e destaque em hex, ou "escolhe pra mim" (sugira 3 variações do
   catálogo `../studio/references/estilos.md` que combinem com o público).
4. **Logo / mascote / foto**: caminho de arquivo, ou nenhum. Nunca redesenhe um logo: use o arquivo.
5. **CTA padrão** e **palavra-chave** de DM (ex.: Comenta "STUDIO").

Se a pessoa disser "decide você", use `TL-01` e preencha o resto com marcações `<preencher>`.
Se ela mandou um site, leia o site para tirar cores, fontes e tom (ou `hyperframes capture <url> --json`).

## Contraste

Confira as cores com `node "${CLAUDE_PLUGIN_ROOT}/scripts/contraste.mjs" <fundo> <texto> <destaque>`.
Texto × fundo ≥ 4,5 e destaque × fundo ≥ 3. Se falhar, proponha o tom mais próximo que passa.

## Formato de `studio/marca.md`

```markdown
---
nome: <marca>
estilo_base: TL-01
---
# Marca

## Redes
- Instagram: @...
- TikTok: @...
- YouTube: @...

## Público e tom
<1 frase de público> · <tom> · tratamento: você/tu · gírias permitidas: <...> · proibido: <...>

## Cores
- Fundo: #0B0B0D
- Texto: #FFFFFF
- Destaque: #F26B1D

## Tipos
- Título: Archivo Black · Texto e legenda: Inter 800

## Elementos
- Logo: studio/assets/logo.svg (só no fim, nunca no quadro 0)
- Mascote: studio/assets/mascote.png (opcional)

## Voz
- Provedor: heygen | elevenlabs | kokoro | própria
- Voz: <id> · velocidade 1,08

## CTA padrão
Comenta "<PALAVRA>" que eu te mando <o quê>.

## Hashtags da marca
#<marca>
```

Copie logo, mascote e fontes para `studio/assets/`. Responda com um resumo de 4 linhas.
