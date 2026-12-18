# Catálogo de estilos (110)

11 famílias × 10 variações. A **família** define fundo, tipografia, movimento, legenda e
transições; a **variação** define a paleta e um detalhe próprio. O diretor de arte escolhe uma
variação pelo código (ex.: `TL-01`) e escreve no `direcao.md`; a marca da pessoa sobrescreve a
paleta quando existir (`studio/marca.md`).

Os nomes entre crases são blocos e componentes do registro do HyperFrames
(`hyperframes add <nome>`; veja a skill `hyperframes-registry`). Sempre confira o catálogo antes
de desenhar à mão um efeito que já existe.

Paleta = fundo / texto / destaque. Todas passam contraste ≥ 4,5:1 entre texto e fundo e ≥ 3:1
entre destaque e fundo. Destaque com `*` é **marca-texto**: vai atrás do texto escuro, nunca como
cor de letra sobre o fundo claro.

---

## TL — Terminal Laranja (3D de palco, mascote, telas de app)

O estilo do vídeo de referência. Palco escuro circular com luz de contorno, um monitor ou janela
de app no centro, mascote opcional em cima, título fixo em 2 linhas no topo.

- **Tipos:** Archivo Black (títulos, caixa alta), Inter 700 (legenda e UI).
- **Movimento:** câmera em `push-in` lento (2–3% por cena), `spring-pop` para itens que entram, `parallax-zoom` entre blocos.
- **Legenda:** `caption-highlight` (palavra falada em caixa na cor de destaque).
- **Transição:** `zoom-through-transition` entre blocos; `whip-pan-cut` só no gancho 2.
- **Blocos úteis:** `claude-exchange`, `typed-prompt`, `terminal-simulator`, `marker-checklist-card`, `native-notification-pop`, `success-check`, `cta-lockup`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| TL-01 | Clássico | #0B0B0D / #FFFFFF / #F26B1D | luz de contorno laranja no palco |
| TL-02 | Âmbar | #100C08 / #FFF6EA / #FFB020 | brilho quente, partículas de poeira |
| TL-03 | Ciano | #070B10 / #EAF6FF / #22C7F0 | grade fina no chão |
| TL-04 | Lima | #0A0D08 / #F4FFE8 / #9BE22D | monitor com borda neon |
| TL-05 | Magenta | #0E080D / #FFEFFB / #F0359A | reflexo no chão |
| TL-06 | Grafite claro | #1A1B1F / #FFFFFF / #FF7A3D | mais luz ambiente, sombras suaves |
| TL-07 | Vermelho | #0D0707 / #FFFFFF / #FF3B30 | pulso no beat (`beat-pulse-background`) |
| TL-08 | Dourado | #0C0A06 / #FFF8E5 / #E8B54A | `light-sweep-pass` no título |
| TL-09 | Violeta | #0A0812 / #F3EEFF / #8B5CF6 | `godrays` atrás do monitor |
| TL-10 | Monocromo | #0B0B0B / #FFFFFF / #FFFFFF | destaque por caixa branca e texto preto |

## KT — Kinetic Type (só tipografia)

Sem cenário: a frase é a imagem. Palavras gigantes ocupando 70–90% da largura.

- **Tipos:** League Gothic ou Oswald (títulos), Inter 900.
- **Movimento:** `headline-slam`, `per-word-rise`, `kinetic-type-swap`, `text-match-cut`.
- **Legenda:** a própria tipografia é a legenda; sem trilha de legenda separada.
- **Transição:** `type-match-cut`, `shutter-slam`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| KT-01 | Preto e amarelo | #000000 / #FFFFFF / #FFE600 | palavra-chave em amarelo |
| KT-02 | Papel | #F4F1EA / #111111 / #E4002B | grão de papel (`grain-overlay`) |
| KT-03 | Azul elétrico | #0026FF / #FFFFFF / #00F0FF | fundo de cor chapada |
| KT-04 | Vermelho total | #E10600 / #FFFFFF / #000000 | `char-slam-explode` no gancho |
| KT-05 | Verde ácido | #0B0B0B / #FFFFFF / #B6FF00 | `variable-font-flex` |
| KT-06 | Creme editorial | #FFF8EC / #1B1B1B / #D9400B | Playfair Display nos números |
| KT-07 | Contorno | #000000 / #FFFFFF / #FFFFFF | `outline-draw` alternando com preenchido |
| KT-08 | Gradiente | #12002B / #FFFFFF / #FF2E93 | `caption-gradient-fill` |
| KT-09 | Rosa chiclete | #D61F7A / #FFFFFF / #1A1A1A | `spring-pop` exagerado |
| KT-10 | Brutalista | #E6E6E6 / #000000 / #0000FF | Space Mono, grade aparente |

## UI — Demo de app (telas reais, cursor)

Para tutorial de produto. A tela do app ocupa 80% da largura dentro de um aparelho ou janela.

- **Tipos:** Inter 700/900.
- **Movimento:** `ui-focus-zoom`, `cursor-zoom-follow`, `press-ripple`, `screen-flow-carousel`.
- **Legenda:** `caption-pill-karaoke`.
- **Transição:** `shared-axis-z`, `page-slide`.
- **Blocos:** `vfx-iphone-device`, `browser-device-stage`, `app-showcase`, `onboarding-stepper-flow`, `settings-toggle-flow`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| UI-01 | Claro limpo | #F5F6F8 / #101114 / #2F6BFF | sombra suave no aparelho |
| UI-02 | Escuro pro | #0D0F12 / #F2F4F7 / #4F8CFF | brilho de vidro |
| UI-03 | Liquid glass | #DDE6F3 / #0A0A0A / #0062D1 | `ios26-liquid-glass` |
| UI-04 | Verde fintech | #06140E / #EFFFF6 / #19D37A | `count-up` em valores |
| UI-05 | Roxo SaaS | #0F0A1F / #F4F0FF / #7C5CFF | `mesh-gradient-bg` |
| UI-06 | Laranja | #FFF6EF / #1C1006 / #D24E00 | cursor grande (`oversized-cursor`) |
| UI-07 | Mono | #FFFFFF / #000000 / #000000 | só preto e branco, foco no fluxo |
| UI-08 | Turquesa | #04161A / #E9FDFF / #00C2C7 | `touch-indicator` |
| UI-09 | Notificações | #0B0B0F / #FFFFFF / #34C759 | `notification-pileup` |
| UI-10 | Multi-tela | #111318 / #FFFFFF / #FFB300 | `multi-device-splay` |

## ED — Editorial (revista, colagem)

Para opinião, notícia e explicação. Recortes, papel, marca-texto.

- **Tipos:** Playfair Display (títulos), Inter (texto).
- **Movimento:** `paper-collage-reveal`, `marker-highlight`, `torn-paper-rip`, `stagger-cascade`.
- **Legenda:** `caption-editorial-emphasis`.
- **Transição:** `directional-wipe`, `ink-bleed-reveal`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| ED-01 | Jornal | #F2EEE3 / #151515 / #D7261E | `halftone-field` |
| ED-02 | Revista moda | #FFFFFF / #0A0A0A / #FF2D55 | fotos recortadas |
| ED-03 | Colagem vox | #F7E9D7 / #1E1E1E / #FFCC00* | `vox-annotate` |
| ED-04 | Arquivo | #E9E1CF / #2A2118 / #A33B20 | sépia leve |
| ED-05 | Marca-texto | #FFFFFF / #111111 / #FFF200* | `marker-highlight` em cada frase |
| ED-06 | Noite | #121212 / #EDEDED / #FF6B35 | papel escuro |
| ED-07 | Azul jornal | #EAF0F7 / #0E1A2B / #1F5EFF | `news-ticker` |
| ED-08 | Riso | #F5F0E6 / #1B1B1B / #D4247F | duas cores sobrepostas |
| ED-09 | Caderno | #FDFCF7 / #1A1A1A / #2B59FF | linhas de caderno |
| ED-10 | Manchete | #000000 / #FFFFFF / #E10600 | `split-flap-board` no título |

## WB — Quadro branco (desenhado à mão)

Para ensinar passo a passo.

- **Tipos:** Nunito 800, setas e caixas desenhadas.
- **Movimento:** `whiteboard-ink`, `hw-write-title`, `hw-arrow`, `hw-callout-circle`, `svg-stroke-trace`.
- **Legenda:** `caption-highlight` em tom de caneta.
- **Transição:** `hw-scribble-transition`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| WB-01 | Quadro branco | #FFFFFF / #1A1A1A / #E53935 | caneta vermelha |
| WB-02 | Lousa | #1F2A24 / #F2F2EC / #FFD54F | giz |
| WB-03 | Papel quadriculado | #FBFBF7 / #1C2541 / #2F80ED | grade azul |
| WB-04 | Blueprint | #0B3D91 / #FFFFFF / #8FD3FF | linhas técnicas |
| WB-05 | Post-it | #FFF9C4 / #222222 / #D84315 | notas coladas |
| WB-06 | Kraft | #CDA56E / #2B1D0E / #7A1F00 | papel pardo |
| WB-07 | Neon à mão | #0A0A0A / #FFFFFF / #39FF14 | traço brilhante |
| WB-08 | Infantil | #FFFFFF / #333333 / #FF4081 | cores primárias |
| WB-09 | Fluxo | #FFFFFF / #111111 / #00A86B | `hw-pipeline` |
| WB-10 | Mapa mental | #FAFAFA / #222222 / #7E57C2 | `hw-text-cloud` |

## DT — Dados (gráficos e números)

Para números, comparações e rankings. Só com dados verdadeiros e com fonte.

- **Tipos:** Inter 900 nos números, JetBrains Mono nos rótulos.
- **Movimento:** `count-up`, `number-wheel`, `animated-bar-chart`, `chart-story`.
- **Legenda:** `caption-pill-karaoke`.
- **Blocos:** `bar-chart-race`, `data-chart`, `mk-line-graph`, `heatmap`, `world-map`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| DT-01 | Terminal | #050805 / #D6FFD6 / #00FF66 | grade de fósforo |
| DT-02 | Financeiro | #0A1020 / #F0F4FF / #00D084 | positivo verde, negativo #FF4D4F |
| DT-03 | Claro | #FFFFFF / #111827 / #2563EB | estilo relatório |
| DT-04 | Bloomberg | #000000 / #FFB000 / #FFFFFF | âmbar sobre preto |
| DT-05 | Pastel | #FFF7F0 / #2B2B2B / #D8562E | barras arredondadas |
| DT-06 | Mapa | #0E1726 / #E8EEF8 / #5EEAD4 | `us-map-flow` / `world-map` |
| DT-07 | Ranking | #111111 / #FFFFFF / #FFD000 | `ai-answer-rank` |
| DT-08 | Comparação | #0C0C0C / #FFFFFF / #FF3366 | `comparison-split` |
| DT-09 | Progresso | #0B0F1A / #FFFFFF / #7C3AED | `conic-progress-ring` |
| DT-10 | Placar | #101010 / #FFFFFF / #00E5FF | `split-flap-board` nos números |

## CN — Cinemático (luz, profundidade, partículas)

Para lançamentos e frases de impacto.

- **Tipos:** Outfit 700, tracking largo (`tracking-in`).
- **Movimento:** `cinematic-zoom`, `rack-focus`, `light-leak`, `vfx-anamorphic-flare`, `camera-dolly-zoom`.
- **Legenda:** `caption-neon-glow` discreto ou `caption-weight-shift`.
- **Transição:** `transitions-light`, `flash-through-white`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| CN-01 | Noite azul | #03060F / #E6EEFF / #5AA9FF | `starfield` |
| CN-02 | Pôr do sol | #1A0A06 / #FFF1E6 / #FF7A30 | `organic-light-leak-overlay` |
| CN-03 | Nebulosa | #070313 / #F2E9FF / #C084FC | `nebula` |
| CN-04 | Metal | #0A0A0A / #F5F5F5 / #C0C0C0 | `liquid-metal` |
| CN-05 | Aurora | #020A0A / #E9FFFB / #2EF2C8 | `aurora` |
| CN-06 | Vidro | #0A0F14 / #FFFFFF / #8AD4FF | `glass-hero` |
| CN-07 | Fogo | #0D0300 / #FFF4E8 / #FF4D00 | `ridged-burn` |
| CN-08 | Holograma | #050510 / #E8FBFF / #6EF3FF | `hologram` |
| CN-09 | Prisma | #08080A / #FFFFFF / #FF5EDB | `prism` |
| CN-10 | Galáxia | #000005 / #FFFFFF / #FFD36E | `spiral-galaxy` |

## PX — Pixel / Retrô digital

Para tecnologia, games e nostalgia.

- **Tipos:** Space Mono, JetBrains Mono.
- **Movimento:** `scramble-reveal`, `matrix-decode`, `grid-pixelate-wipe`, `stop-motion-cadence`.
- **Legenda:** `caption-matrix-decode` ou `caption-glitch-rgb`.
- **Transição:** `glitch`, `transitions-grid`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| PX-01 | Matrix | #000000 / #C8FFC8 / #00FF41 | chuva de caracteres |
| PX-02 | CRT âmbar | #0D0900 / #FFD9A0 / #FFB000 | `scan-band` |
| PX-03 | Vaporwave | #1B0036 / #FFFFFF / #FF71CE | `stripes` |
| PX-04 | Game Boy | #0F380F / #9BBC0F / #8BAC0F | `ordered-dither-pass` |
| PX-05 | ASCII | #000000 / #FFFFFF / #FFFFFF | `ascii-render-pass` |
| PX-06 | Glitch RGB | #050505 / #FFFFFF / #FF0055 | `rgb-glitch-text` |
| PX-07 | Windows 95 | #008080 / #FFFFFF / #FFFF00 | janelas cinza |
| PX-08 | Arcade | #0A0014 / #FFFFFF / #FFE000 | `slot-machine-roll` |
| PX-09 | Camcorder | #101010 / #FFFFFF / #FF2020 | `camcorder-hud` |
| PX-10 | Hacker HUD | #00080A / #BFFFF5 / #00FFD1 | `telemetry-hud` |

## SC — Social nativo (prints de redes e chats)

Para reações, histórias de cliente e bastidores.

- **Tipos:** Inter (o que a rede usa).
- **Movimento:** `chat-thread`, `message-thread-reveal`, `scroll-feed`, `notification-stack`.
- **Legenda:** `caption-emoji-pop` (só com emoji que a marca usa) ou `caption-highlight`.
- **Blocos:** `x-post`, `reddit-post`, `yt-comment-card`, `instagram-follow`, `tiktok-follow`, `testimonial-card`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| SC-01 | iMessage | #FFFFFF / #000000 / #0A84FF | balões azuis |
| SC-02 | WhatsApp | #0B141A / #E9EDEF / #25D366 | fundo do app |
| SC-03 | Comentário | #0F0F0F / #FFFFFF / #FF0033 | `yt-comment-card` como gancho |
| SC-04 | Tweet | #000000 / #E7E9EA / #1D9BF0 | `x-post` |
| SC-05 | Reddit | #0B1416 / #F2F4F5 / #FF4500 | `reddit-post` |
| SC-06 | Notificação | #111111 / #FFFFFF / #FF3B30 | `notification-cascade` |
| SC-07 | Prova social | #FFFFFF / #111111 / #FFB800* | `star-rating-fill`, `social-proof-card` |
| SC-08 | Spotify | #121212 / #FFFFFF / #1DB954 | `spotify-card` |
| SC-09 | Slack | #1A1D21 / #D1D2D3 / #ECB22E | `slack-notification-ad` |
| SC-10 | Feed | #FFFFFF / #262626 / #E1306C | `scroll-feed` |

## MN — Minimal premium (muito espaço, pouco movimento)

Para marca pessoal, consultoria e produto caro.

- **Tipos:** Inter 400/700 ou EB Garamond.
- **Movimento:** `soft-blur-in`, `staggered-fade-up`, `drift-hold`, `focus-blur-resolve`. Tudo com `power2`, sem bounce.
- **Legenda:** `caption-weight-shift`.
- **Transição:** `fade-through`, `transitions-blur`.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| MN-01 | Branco | #FFFFFF / #111111 / #111111 | só peso da fonte destaca |
| MN-02 | Preto | #000000 / #F5F5F5 / #F5F5F5 | idem invertido |
| MN-03 | Areia | #EFE8DD / #2B2620 / #B5651D | Garamond nos títulos |
| MN-04 | Oliva | #F1F2EA / #22261C / #6B7A2B | verde musgo |
| MN-05 | Azul marinho | #0B1B2E / #F3F6FA / #C9A227 | dourado discreto |
| MN-06 | Concreto | #D9D9D6 / #1E1E1E / #B23A16 | laranja pontual |
| MN-07 | Blush | #F8EDEB / #3A2E2C / #A94F40 | tons de pele |
| MN-08 | Grafite | #2B2D31 / #F2F2F2 / #9BD1E5 | azul gelo |
| MN-09 | Mármore | #F4F4F2 / #1C1C1C / #8C7B6B | `marble` muito sutil |
| MN-10 | Luxo | #0A0A0A / #EDE6D6 / #C8A96A | `gloss-sweep` no logo |

## AN — Anúncio Noir (mesa escura, UI flutuante, legenda no topo)

Formato de anúncio de "agência dentro do Claude": foto de uma mesa com monitor, bem escura e
desfocada, luz quente; no centro, um card de interface flutuando com borda e brilho na cor de
destaque; a legenda fica **no topo**; embaixo, uma etiqueta em pílula resume o bloco.

- **Fundo:** foto real de mesa/escritório (da pessoa, do banco do HeyGen ou gerada), escurecida
  para brilho médio ≤ 40, desfoque 6–10 px, vinheta; `push-in` lento de 3% por bloco; luz vazando
  na cor de destaque (`organic-light-leak-overlay` a 20%). Tratamento via `hyperframes media-treatment`.
- **Tipos:** Inter 800 (legenda e cards), Archivo Black (números grandes como "12 PROFISSIONAIS").
- **Legenda no topo:** y 300–420, 1–3 palavras; palavras ditas em branco, as que virão em cinza 50%;
  a palavra falada com **colchetes de canto** (4 cantos de 10 px, traço 3 px, na cor de destaque).
- **Card central:** raio 18 px, fundo #141416 a 92%, borda 2 px de destaque, sombra de brilho
  0 0 40px destaque/35%; cabeçalho em caixa alta 22 px com bolinha "ao vivo" à esquerda e status à direita.
  Conteúdos: chat com a IA (`claude-exchange`, `typed-prompt`), grade de agentes com ícone de letra,
  print real de ferramenta (ex.: gerenciador de anúncios) com `ui-focus-zoom`, celulares com criativos
  (`multi-device-splay`), cartão "Revisor · CONFERIDO" (`success-check`).
- **Etiqueta inferior:** pílula de destaque com texto em caixa alta 30 px, girada −2°, entra com
  `spring-pop` em cada bloco (y ≈ 1180). Rodapé pequeno com a marca (y ≈ 1250).
- **Contador:** números que sobem em cascata ("3 → 12 PROFISSIONAIS") com `count-up` e `stagger-lattice`.
- **CTA:** logo/nome do produto num card + botão "Clique aqui abaixo" + seta que pulsa para baixo.
- **Ritmo:** troca de card a cada 1,5–2,5 s; nunca mais que 3 s no mesmo card.

| Código | Nome | Paleta | Detalhe |
|---|---|---|---|
| AN-01 | Noir vermelho | #0C0A09 / #FFFFFF / #F44A1E | o da referência |
| AN-02 | Noir âmbar | #0D0A06 / #FFF7EA / #FF9F1C | luz de abajur |
| AN-03 | Noir azul | #070A10 / #EEF4FF / #3D8BFF | monitor frio |
| AN-04 | Noir verde | #070C09 / #EFFFF4 / #22C55E | painel de métricas |
| AN-05 | Noir roxo | #0B0812 / #F5F0FF / #8B5CF6 | neon discreto |
| AN-06 | Noir ciano | #061012 / #E8FDFF / #22D3EE | estilo terminal |
| AN-07 | Noir rosa | #100810 / #FFF0F8 / #F43F8E | beleza/moda |
| AN-08 | Noir dourado | #0C0A05 / #FFF8E6 / #E5B53A | premium/infoproduto |
| AN-09 | Noir branco | #0B0B0B / #FFFFFF / #F5F5F5 | destaque em caixa branca e texto preto |
| AN-10 | Claro de dia | #EDE7DF / #141414 / #D9480F | mesa clara, foto de dia |

---

## Como escolher

1. **Assunto pede:** anúncio de produto/serviço digital → AN; tutorial de app → UI ou TL; opinião/notícia → ED ou KT; números → DT;
   ensinar conceito → WB; lançamento → CN; reação/história → SC; marca premium → MN; tech/games → PX.
2. **Marca manda na paleta:** se `marca.md` tem cores, use a família escolhida com as cores da
   marca (fundo, texto, destaque) e diga isso no `direcao.md`.
3. **Série consistente:** vídeos da mesma série usam a mesma variação.
4. **Contraste:** confira texto × fundo ≥ 4,5:1 e destaque × fundo ≥ 3:1 se trocar a paleta.
