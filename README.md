# Kit de economia de tokens (Claude Code)

Marketplace pessoal de plugins. Cada ferramenta é baixada do **seu repositório oficial**;
este repositório só guarda a lista (`.claude-plugin/marketplace.json`), a skill própria
(`roteador-agente`) e os instaladores.

| Plugin / ferramenta | Repositório oficial | Para que serve |
|---|---|---|
| CodeGraph (CLI + MCP) | [colbymchenry/codegraph](https://github.com/colbymchenry/codegraph) | Grafo do código: menos leituras de arquivo ao programar |
| graphify | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | Grafo de qualquer pasta (docs, PDFs, código) |
| strategic-compact | [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) (`skills/strategic-compact`) | Diz quando compactar a sessão (`/compact`) |
| agent-browser | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Automação de navegador para agentes |
| token-cost | [peiris/token-cost](https://github.com/peiris/token-cost) | Contabiliza tokens e custo (`/token-cost`) |
| hyperframes | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (`skills/`) | Vídeo a partir de HTML (MP4): legendas, animações, slideshows |
| roteador-agente | este repositório | Escolhe agente e intensidade antes de responder |
| studio | este repositório (`plugins/studio`) | Estúdio de vídeo curto: do assunto ao post agendado (ver abaixo) |
| ffmpeg-skill | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | 41 ferramentas de FFmpeg com MCP: cortar, legendar, reenquadrar, loudness, exportar |
| motion-skills | [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills) | Explainers, gráficos animados, b-roll para vídeo de rosto, lower thirds, Remotion |
| motion-video-director | [mattypark/Motion-graphics-skill](https://github.com/mattypark/Motion-graphics-skill) | Planeja, anima, narra e faz sound design de vídeos completos |
| motion-graphics | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | Explainers (3 níveis de energia), b-roll em motion, recorte de objeto, passe de efeitos sonoros |
| threejs-skills | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | three.js atualizado: materiais, luz, shaders, pós-processamento (cenas 3D) |
| threejs-skill-package | [impertio-studio/three.js-claude-skill-package](https://github.com/impertio-studio/three.js-claude-skill-package) | Pacote grande de three.js (24 skills) |
| remotion | [remotion-dev/skills](https://github.com/remotion-dev/skills) | Skills oficiais do Remotion (vídeo em React): criar, animação, legendas, mapas, render |
| Ghost Editor | [kurbaitaev/ghost-editor](https://github.com/kurbaitaev/ghost-editor) | Vídeo de rosto cru → reel 9:16 pronto: melhores takes, cortes, legendas, motion, efeitos e trilhas (Mixkit). Instalada em `~/.claude/skills/ghost-editor` |
| yt-dlp, Whisper | [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp), [openai/whisper](https://github.com/openai/whisper) | Baixar vídeos de referência e transcrever áudio |

REA (`reverse-engineer-anything`) e Brag (`brag`, `brag-slim`) são skills da Anthropic que já vêm
na sua conta do Claude (prefixo `anthropic-skills:`); não precisam de instalação aqui.

## Studio de Vídeo (`studio`)

Você escreve o assunto; uma equipe de 9 agentes entrega um Reels/TikTok/Shorts pronto:

| Agente | Faz |
|---|---|
| roteirista | 3 ganchos (12 fórmulas, com nota) e roteiro falado com tempos |
| diretor-de-arte | escolhe 1 de 110 estilos (11 famílias × 10 paletas) e escreve o SPEC por cena |
| sonoplasta | voz (HeyGen, ElevenLabs, Kokoro local ou a sua), tempos de cada palavra, música, efeitos, mix a −14 LUFS |
| animador | monta o projeto HyperFrames em 1080×1920 preso aos tempos da voz |
| legendador | legenda palavra por palavra, palavra falada destacada |
| revisor | check, snapshots e QA técnico; devolve cada problema ao dono |
| capista | capa 9:16 (legível no grid) e 16:9 |
| redator-social | texto do post por rede, dentro dos limites (IG: até 5 hashtags) |
| publicador | agenda no Instagram, TikTok e YouTube pelo Metricool |

Como usar no Claude Code: *"faz um vídeo sobre &lt;assunto&gt;"* (ou `/studio:studio <assunto>`).
Outras skills: `/studio:studio-marca` (kit de marca, uma vez), `/studio:studio-serie` (vários vídeos
ou um calendário), `/studio:studio-publicar` ("posta amanhã ao meio-dia") e `/studio:studio-vsl`
(VSL / vídeo de vendas no modelo "VSL Noir": rosto + telas pretas com brilho laranja, palavras que
entram quando são ditas, cards, número, chat, três caminhos e oferta, com trilha ambiente própria).

`/studio:studio-motion-pro` é o método de estúdio de motion profissional (aprendido em 3 aulas de 2026 sobre
motion com Claude): regras do estúdio para copiar como `CLAUDE.md`, marca real capturada do site, referência
estudada quadro a quadro, grade de batidas aprovada antes do código, ciclo de crítica com nota até tudo passar
de 8, comparação lado a lado, profundidade 2.5D, estilo salvo como skill e lote de 10 ângulos. Ferramentas:

| Script (`plugins/studio/scripts`) | Faz |
|---|---|
| `capturar-marca.mjs <url> <pasta>` | logo, ícone, cores, fontes, textos e prints do site (Playwright) |
| `estudar-referencia.mjs <video> <pasta>` | folhas 1 quadro/s e por corte, ritmo, movimento, trechos parados, paleta, LUFS, BPM |
| `grade-batidas.mjs <saida.md> --dur --bpm` | tabela de estados batida por batida para aprovar antes do código |
| `lado-a-lado.mjs <ref> <nosso> <saida.mp4>` | vídeo e folha comparando referência e o nosso |
| `profundidade.py <foto> <pasta>` | mapa de profundidade, foco de lente, recorte da frente e câmera 2.5D com parallax |

Precisa de: Node.js ≥ 22, FFmpeg e o plugin `hyperframes` (instalado junto). Opcional: conta grátis
do HyperFrames/HeyGen (voz melhor e música), `pip install kokoro-onnx soundfile` (voz local) e uma
conta do Metricool com as redes conectadas (o plugin já registra o MCP; autentique em `/mcp`).
Confira tudo com `node <pasta do plugin>/scripts/doctor.mjs`.

## Instalar (uma vez por computador)

macOS / Linux:
```sh
git clone https://github.com/madrydigitaloficial-wq/claude-skills && sh claude-skills/install.sh
```
Windows (PowerShell):
```powershell
git clone https://github.com/madrydigitaloficial-wq/claude-skills; powershell -ExecutionPolicy Bypass -File claude-skills\install.ps1
```

Os plugins ficam no escopo **user**, então valem para todos os projetos atuais e futuros
daquele computador. Em cada projeto de código, rode `codegraph init` uma vez para criar o grafo.

Só plugins, sem instalar os CLIs: `SKIP_CLIS=1 sh install.sh`.

## Atualizar
```sh
claude plugin marketplace update lorenzo-skills
claude plugin update <plugin>@lorenzo-skills
codegraph upgrade
```

## Adicionar uma skill nova
Crie `plugins/<nome>/skills/<nome>/SKILL.md` e `plugins/<nome>/.claude-plugin/plugin.json`,
acrescente a entrada em `marketplace.json` e rode `claude plugin install <nome>@lorenzo-skills`.
Para uma ferramenta de outro repositório, use `"source": {"source": "github", "repo": "dono/repo"}`.
