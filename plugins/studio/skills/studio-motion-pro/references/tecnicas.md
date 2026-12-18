# Técnicas de motion profissional

## Estrutura que vende (anúncio de 15–30 s)

| Bloco | Tempo | O que acontece |
|---|---|---|
| Gancho | 0–3 s | a coisa mais forte primeiro: resultado, contraste, pergunta, objeto em movimento |
| Problema | 3–7 s | a dor em imagem, não em texto longo |
| Virada | 7–12 s | o produto entra (logo/UI real), mudança de cor/ritmo |
| Prova | 12–18 s | número real, antes/depois, UI funcionando, depoimento |
| CTA | últimos 2–4 s | logo + uma frase + botão; segura 1,5 s parado no fim para ler |

## Camadas e profundidade

- Fundo vivo: gradiente que respira, partículas, grade em perspectiva, bokeh, raios, formas 3D em wireframe.
  Movimento lento e contínuo, independente das cenas (faz a peça parecer "um mundo só").
- Meio: cards com sombra suave e borda de 1 px, mockups de celular/notebook com a UI real, fotos com moldura.
- Frente: título, cursor, mão, selo, legenda. Contraste máximo.
- **Texto atrás da pessoa:** `profundidade.py` → `fundo.jpg` atrás, texto no meio, `frente.png` na frente.
- **Foco de lente:** `foco.jpg` (sujeito nítido, fundo desfocado) ou desfoque animado no que recua.
- **Parallax 2.5D:** `parallax.mp4` (push, lateral, órbita, subida) transforma uma foto parada em plano de câmera.
  Use 3–5 s; mais que isso as bordas do recorte aparecem.

## Profundidade (`profundidade.py`)

- Modelo Depth Anything V2 Small (Apache-2.0), roda no CPU em segundos por foto.
- `--forca` controla o deslocamento (0,6 sutil, 1 padrão, 1,5 dramático); `--desfoque 0` desliga a lente.
- O sujeito é separado pelo limiar automático do mapa e fica só o maior pedaço: confira `frente.png`.
- O preenchimento atrás do sujeito (`fundo.jpg`) é borrado: serve para texto atrás e parallax curto, não para
  mostrar o fundo limpo por muito tempo.

## Câmera virtual

- Push-in lento contínuo em toda cena (escala 1 → 1,05–1,08).
- Deriva 3D: rotateX/Y de ±3–4° em perspectiva 1500–2000 px.
- Zoom-through entre cenas: a cena sai escalando para 1,3 com blur 12–16 px enquanto a nova entra de 0,84.
- Punch-in na palavra-chave da voz (escala 1,08–1,12 em 4 quadros, volta em 12).
- Tremor curto (3–5 px, 6 quadros) só em impacto.

## Tipografia cinética

- Palavra entra quando é dita (tempo da palavra da transcrição), com blur → nítido ou flip 3D (rotateX −80 → 0).
- Destaque em cor de acento + sublinhado que varre da esquerda para a direita.
- Números contam (0 → valor) em 12–20 quadros com ease-out; o último dígito "assenta" com overshoot leve.
- Lista: cada item entra com stagger, o anterior recua (opacidade 0,5, escala 0,96).

## Transições (do mais usado ao mais raro)

1. Corte seco na batida (a maioria; 113 de 119 transições nos reels de topo medidos).
2. Zoom-through com flash curto.
3. Máscara (círculo, barra, forma da marca) revelando a próxima cena.
4. Match cut: o mesmo formato vira outro objeto.
5. Whip pan com motion blur.
Glitch: só se pedido.

## UI de produto (SaaS)

- Recrie a interface em HTML com as cores, fontes e textos capturados, em vez de print parado.
- Cursor que se move com curva (bezier), clica com anel que expande, digita com cadência humana (40–80 ms/letra).
- Zoom na área da ação; o resto desfoca e escurece.

## Som

- Música com batida no BPM da grade (`trilha-batida.mjs --bpm`), ou licenciada com BPM medido.
- Efeitos: whoosh nas transições, pop/click nas entradas pequenas, impacto + sub nos momentos de virada,
  riser 1–2 s antes da revelação. Um efeito por ação visível, nunca dois ao mesmo tempo.
- Suspense (VSL): pad grave + pulso, corta para batida forte na revelação do produto.

## Ritmo e leitura

- Algo novo na tela a cada 0,8–1,5 s em anúncio; planos de 2–3 s em explicação.
- Texto parado tempo de leitura (0,3 s por palavra, mínimo 0,8 s).
- Se a crítica disser "rápido demais", aumente as pausas entre blocos, não a duração das animações.
