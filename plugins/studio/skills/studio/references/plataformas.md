# Especificações por rede (conferido em dez/2026)

Confira de novo a cada trimestre; as redes mudam limites sem aviso. Fontes: guia de
limites do Metricool (metricool.com/instagram-limits), Ajuda do YouTube, Buffer (via zebracat.ai).

## Vídeo (um arquivo serve às três)

| Item | Valor de entrega |
|---|---|
| Resolução | 1080×1920 (9:16) |
| Quadros | 30 fps constantes |
| Vídeo | H.264 High, yuv420p, `+faststart` |
| Áudio | AAC-LC 48 kHz estéreo, 128–320 kbps |
| Loudness | −14 LUFS integrado, pico real ≤ −1 dBTP |
| Tamanho | até 250 MB (folga para todas) |

| Rede | Duração máxima | Recomendado | Observação |
|---|---|---|---|
| Instagram Reels | até 20 min (liberação gradual) | 30–60 s | acima de 3 min não é mostrado a quem não te segue |
| TikTok | 10 min gravando, 60 min enviando | 30–60 s | |
| YouTube Shorts | 3 min | 30–60 s | acima de 3 min vira vídeo normal |

## Zona segura (1080×1920)

Texto e produto só entre **y 288 e 1248** e **x 120 a 888** (abaixo de y 840 a largura útil cai
para 780 px por causa da barra de ações do TikTok). Fora disso, só textura e fundo.
`hyperframes check` avisa `outside_safe_zone`.

## Texto do post

| Rede | Limite | Hashtags | Observação |
|---|---|---|---|
| Instagram | 2.200 caracteres; só ~125 aparecem antes do "mais" | **até 5** (limite desde dez/2025) | 1ª linha = gancho; CTA antes do "mais" |
| TikTok | 4.000 caracteres | 3–5 | palavras-chave na 1ª linha ajudam a busca |
| YouTube Shorts | título 100 caracteres (use ≤ 60); descrição 5.000 | 3 na descrição | título com a palavra que a pessoa buscaria |
| LinkedIn | 3.000 caracteres | 3 | tom mais sóbrio |
| X | 280 caracteres | 1–2 | o Metricool recusa acima de 280 |

## Capa

| Rede | Tamanho | Observação |
|---|---|---|
| Reels / TikTok | 1080×1920; o grid do perfil corta para 1080×1350 (IG) e 3:4 | título dentro do recorte central |
| YouTube | 1280×720 (16:9), ≤ 2 MB, JPG/PNG | só para vídeos longos ou o card do canal |
