# Legenda palavra por palavra

Siga `hyperframes/references/captions.md` (regras de tempo, grupos, kill no fim de cada grupo,
zona segura). Isto aqui é o **padrão visual do Studio** por cima dessas regras.

## Tempos das palavras

1. Voz feita no HeyGen: os tempos de cada palavra já vêm na resposta (`word_timestamps`).
2. Voz local (Kokoro) ou narração da própria pessoa: transcreva com
   `hyperframes transcribe assets/voice/narracao.wav --model small --language pt --json`.
   **Nunca** use o modelo padrão `small.en` em português: ele traduz para inglês.
3. Confira o texto transcrito contra o roteiro palavra a palavra. Onde divergir, **o texto vem do
   roteiro e o tempo vem da transcrição** (alinhe por posição, não por texto).

## Padrão visual

- **Grupos de 1 a 3 palavras** (energia alta). Quebra em ponto, vírgula, pausa ≥ 150 ms ou 3 palavras.
- **Palavra falada destacada:** caixa arredondada (raio 10–14 px) na cor de destaque da marca,
  texto em cor de contraste; as outras palavras do grupo em branco com sombra suave.
  Componente base: `caption-highlight` (ou `caption-pill-karaoke`).
- **Tipo:** Inter 800–900, 54–64 px (use `fitTextFontSize` com a largura da caixa).
- **Caixa da legenda:** `left: 120px; width: 660px` (x 120–780), porque abaixo de y 840 a barra de
  ações do TikTok come a direita. O centro da legenda fica em x 450, não em 540: é de propósito.
  No máximo ~16 caracteres por grupo; palavra longa vai sozinha.
- **Posição:** base da legenda em y ≈ 1180–1248 (`bottom: 672–740px`), o mais baixo que a zona segura
  permite, nunca sobre rosto nem sobre o elemento principal da cena.
- **Entrada:** cada palavra troca de destaque no seu `start` exato; o grupo entra com escala
  0,92→1 em 0,08 s. Sem fade palavra a palavra e no grupo ao mesmo tempo.
- **Números** em algarismos ("100 estilos"), mesmo que a fala diga "cem".
- **Palavras-chave** (nome do produto, número, verbo do CTA) podem ganhar +10% de tamanho.
  No máximo uma por grupo.

## Variação: legenda no topo (família AN)

Quando o meio da tela é de um card de interface e a base tem uma etiqueta: legenda em y 300–420,
Inter 800 44–52 px, palavras já ditas em branco, próximas em cinza 50%, palavra falada com 4 colchetes
de canto na cor de destaque (10 px, traço 3 px) em vez de caixa cheia. Sem título fixo nesse layout:
a etiqueta inferior faz esse papel.

## Título fixo (topo)

Separado da legenda: 2 linhas em caixa alta, linha 1 em branco, linha 2 na cor de destaque,
Archivo Black 56–64 px, caixa `left: 120px; width: 768px` (x 120–888), topo em y ≈ 300. Troca a cada bloco do roteiro com `per-word-rise` ou
corte seco. Vem do campo "Tela" do `roteiro.md`.

## Checklist

- [ ] Nenhum grupo aparece antes da sua primeira palavra nem fica depois da última.
- [ ] Primeira legenda começa entre 0,1 e 0,3 s.
- [ ] Texto da legenda = texto do roteiro (ortografia e acentos conferidos).
- [ ] `hyperframes check` sem `outside_safe_zone` nem `text_occluded` nas legendas.
