---
name: studio-publicar
description: Agenda ou publica um vídeo do Studio no Instagram, TikTok e YouTube (e outras redes) pelo Metricool, com o texto de cada rede e a capa. Use quando a pessoa disser "posta", "agenda", "publica amanhã às 12h" sobre um vídeo pronto.
---

# Publicar pelo Metricool

O plugin Studio já registra o servidor MCP do Metricool (`https://ai.metricool.com/mcp`). Na primeira
vez, o Claude Code pede para entrar na conta do Metricool (`/mcp` → metricool → autenticar).
O Metricool precisa ter as redes conectadas na marca e um plano com acesso ao MCP/API.

## Regras de segurança

- Só agende ou publique o que a pessoa pediu **nesta conversa**, para as redes e horário que ela disse.
- Antes de enviar, mostre o resumo (redes, data, hora, fuso, primeira linha do texto, capa) e
  peça um "sim", a menos que o pedido já tenha dito tudo isso com clareza.
- Nunca suba o vídeo para um lugar público sem a pessoa aprovar o lugar.
- `autoPublish: true` só com pedido de publicar; se ela disser "deixa como rascunho", use `draft: true`.

## Passo a passo

1. **Pasta:** confirme que existem `entregas/video.mp4`, `entregas/post.md`, `entregas/capa.png`
   e que o `qa.md` termina em `APROVADO`. Se não, pare e diga o que falta.
2. **Marca no Metricool:** chame a ferramenta de marcas (`getBrands`/`get_brands`) e pegue o
   `blogId` e o fuso. Mais de uma marca: pergunte qual, uma vez, e anote em `studio/marca.md`.
3. **Horário:** converta o pedido ("amanhã ao meio-dia") para `AAAA-MM-DDTHH:MM:SS` no fuso da marca.
   Sem horário: use a ferramenta de melhor horário (`get_best_time_to_post`) para cada rede e proponha.
   A data não pode estar no passado.
4. **Mídia:** o Metricool recebe a mídia por **URL pública**.
   - Se o MCP tiver uma ferramenta de envio de mídia (procure por "media" ou "upload" na lista),
     use-a com o arquivo.
   - Se não tiver, peça à pessoa onde hospedar, com estas opções:
     a) Google Drive: compartilhar "qualquer pessoa com o link" e usar
        `https://drive.google.com/uc?export=download&id=<ID>` (arquivo < 100 MB);
     b) Dropbox: link de compartilhamento trocando `dl=0` por `dl=1`;
     c) um bucket dela (S3, R2, Cloudinary) com URL pública.
     Teste a URL com `curl -sI <url>`: tem que responder 200 com `content-type: video/mp4`.
5. **Monte um post por rede** (ou um post com vários `providers` quando o texto for o mesmo):
   - Instagram: `instagramData.type = "REEL"`, `showReelOnFeed: true`, texto da seção Instagram.
   - TikTok: `tiktokData` com `privacyOption: "PUBLIC_TO_EVERYONE"`, `title` = primeira linha.
   - YouTube: `youtubeData` com `type: "short"`, `title` (≤ 100), `privacy: "public"`,
     `madeForKids: false`, `category: "EDUCATION"` ou a que couber.
   - `media`: [URL do vídeo]; `publicationDate`: `{dateTime, timezone}`; `autoPublish: true`.
6. **Envie** com a ferramenta de agendamento (`createScheduledPost` no MCP remoto,
   `post_schedule_post` no pacote local). Se ela pedir revisão em vez de agendar direto,
   use `createScheduledPostForReview` e diga isso.
7. **Confirme** com a ferramenta de posts agendados (`getScheduledPosts`) que cada post está lá.
8. Escreva `publicacao.md` na pasta do vídeo: data, hora, fuso, redes, id de cada post, URL da mídia.

## Erros comuns

| Erro | O que fazer |
|---|---|
| Ferramentas do Metricool não aparecem | `/mcp` → metricool → autenticar; reinicie o Claude Code |
| "Reels must include a video" | a URL não é um MP4 direto; teste com `curl -sI` |
| Texto do X > 280 | não reescreva sozinho: mostre e peça a versão curta |
| Rede não conectada na marca | a pessoa conecta no painel do Metricool; não há atalho |
