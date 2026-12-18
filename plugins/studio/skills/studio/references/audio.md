# Voz, música, efeitos e mix

Siga `/media-use` e `hyperframes/references/sound.md`. Aqui está o padrão do Studio.

## Voz

Ordem de preferência (o sonoplasta pergunta só uma vez se faltar acesso):

1. **Voz da própria pessoa**: arquivo que ela mandou → `assets/voice/narracao.wav`.
2. **HeyGen** (entrar no HyperFrames é grátis e dá 3 min/mês de Voice Turbo): melhor
   qualidade e já traz os tempos de cada palavra. Clone de voz se a marca tiver.
3. **ElevenLabs** com `ELEVENLABS_API_KEY` (modelo multilíngue v2).
4. **Kokoro local** (`hyperframes tts`): grátis e offline. Vozes em português:
   `pf_dora` (feminina) e `pm_alex` / `pm_santa` (masculinas); a voz já escolhe `--lang pt-br`. Qualidade inferior;
   avise a pessoa em uma linha. Precisa de `pip install kokoro-onnx soundfile` uma vez.

**Tempos das palavras sem transcrição** (sem internet no primeiro uso do Whisper, por exemplo):
`node "${CLAUDE_PLUGIN_ROOT}/scripts/tempos-estimados.mjs" assets/voice/narracao.wav assets/voice/palavras.json "<fala 1>" assets/voice/1.wav "<fala 2>" assets/voice/2.wav ...`
junta as falas com 0,2 s de entrada e 0,15 s entre elas e reparte o tempo de cada fala pelas letras.
Serve para legenda de 1–3 palavras; com transcrição disponível, prefira a transcrição.

Regras: velocidade 1,05–1,12× para vídeo curto; uma frase por arquivo (`assets/voice/<id>.wav`)
quando for corrigir uma frase sem refazer tudo; o `id` de cada frase é o número da linha do roteiro.
Remova silêncios internos > 350 ms. A voz é o relógio do vídeo.

## Música

- Busca pelo **clima e andamento**, não pelo assunto: "eletrônica minimalista tensa, 110–124 bpm,
  cresce para um drop brilhante".
- Entra no compasso mais forte (não na introdução calma); muda **uma vez** no gancho 2 ou no payoff;
  termina num fim de compasso com fade de 0,5 s sob o CTA.
- Volume sob voz: ~0,14 (≈ −20 a −24 dB abaixo da voz), com ducking quando há fala.
- Sem provedor de música: entregue sem trilha e diga como adicionar. Nunca componha música em código.
- Só música com licença para uso (catálogo HeyGen, faixa da pessoa, Openverse com crédito).

## Efeitos (poucos e exatos)

| Som | Só em |
|---|---|
| whoosh | corte de bloco, card grande voando |
| pop | badge, check, número ou ícone pousando |
| click | clique de cursor visível |
| tick suave | texto digitando |
| riser → impacto | o payoff, **uma vez** no vídeo |

Alterne 2–3 versões de cada som repetido. Transiente 1 quadro depois da imagem. Efeito 3–6 dB
acima da música.

## Mix e entrega

- Alvo: **−14 LUFS integrado, pico real ≤ −1 dBTP** (`hyperframes normalize-audio` antes do render;
  `qa.mjs --corrigir` confere e corrige no arquivo final).
- Confira o arquivo renderizado com `hyperframes audio entregas/video.mp4 --json`: há som, os
  impactos caem nas imagens, loudness no alvo. Diga na entrega que foi **medido**, não ouvido.
