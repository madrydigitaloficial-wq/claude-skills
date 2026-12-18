#!/usr/bin/env node
// Estudo quadro a quadro de um vídeo (a referência OU o nosso render, para o ciclo de crítica).
// Uso: node estudar-referencia.mjs <video.mp4> <pasta-saida> [--limiar 0.3] [--parado 1.5]
//   --parado  % da tela mudando abaixo do qual um trecho conta como parado
// Escreve na pasta:
//   folha-01.jpg ...   um quadro por segundo (30 por folha), com o tempo escrito
//   cortes-01.jpg ...  o primeiro quadro depois de cada corte
//   dados.json, dados.md  formato, cortes e duração dos planos, ritmo, movimento por segundo,
//                         trechos parados, paleta e acento, loudness, BPM e quantos cortes caem na batida
// Depois OLHE as folhas e preencha a análise do motion designer (modelo no fim de dados.md).
import { mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { probe, cortes, movimento, trechosParados, paleta, loudness, bpm, folhas, fmt } from "./lib-analise.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const limiar = Number(opt("limiar", 0.3));
const limParado = Number(opt("parado", 1.5));
const [video, pastaArg] = args;
if (!video || !pastaArg) { console.error("Uso: node estudar-referencia.mjs <video.mp4> <pasta-saida> [--limiar 0.3] [--parado 1.5]"); process.exit(2); }
const pasta = resolve(pastaArg); mkdirSync(pasta, { recursive: true });

const info = probe(video);
console.error(`estudando ${video} (${info.dur.toFixed(1)} s, ${info.w}x${info.h})...`);

folhas(video, join(pasta, "folha-%02d.jpg"), "fps=1", 6, 5, info.w >= info.h ? 320 : 200);
folhas(video, join(pasta, "cortes-%02d.jpg"), `select='eq(n\\,0)+gt(scene\\,${limiar})'`, 6, 4, info.w >= info.h ? 320 : 200);

const cs = cortes(video, limiar);
const limites = [0, ...cs, info.dur];
const planos = limites.slice(1).map((t, i) => +(t - limites[i]).toFixed(2)).filter((d) => d > 0.04);
const ord = [...planos].sort((a, b) => a - b);
const mediana = ord.length ? ord[Math.floor(ord.length / 2)] : info.dur;
const porDez = []; for (let t = 0; t < info.dur; t += 10) porDez.push(cs.filter((c) => c >= t && c < t + 10).length);

const mov = movimento(video, info.dur);
const parados = trechosParados(mov, limParado, 1.5);
const tempoParado = parados.reduce((s, [a, b]) => s + b - a, 0);
const pal = paleta(video);
const som = info.audio ? loudness(video) : { lufs: null, pico: null };
const batida = info.audio ? bpm(video) : null;

// quantos cortes caem a até 70 ms de uma batida (testa a fase que mais acerta)
let naBatida = null;
if (batida && cs.length >= 3) {
  const per = 60 / batida; let melhor = 0;
  for (let f = 0; f < per; f += 0.01) {
    const ok = cs.filter((c) => { const d = ((c - f) % per + per) % per; return Math.min(d, per - d) <= 0.07; }).length;
    melhor = Math.max(melhor, ok);
  }
  naBatida = Math.round((100 * melhor) / cs.length);
}

const barra = (v) => "▁▂▃▄▅▆▇█"[Math.max(0, Math.min(7, Math.floor(v / 3)))];
const dados = {
  video, duracao: +info.dur.toFixed(2), formato: `${info.w}x${info.h}`, fps: +info.fps.toFixed(2),
  cortes: cs.map((c) => +c.toFixed(2)), planos: { n: planos.length, mediana, media: +(info.dur / Math.max(1, planos.length)).toFixed(2), menor: ord[0], maior: ord.at(-1) },
  cortesPor10s: porDez, movimentoPorSeg: mov.porSeg.map((v) => +v.toFixed(2)),
  trechosParados: parados.map(([a, b]) => [+a.toFixed(1), +b.toFixed(1)]), segundosParados: +tempoParado.toFixed(1),
  paleta: pal, loudness: som, bpm: batida, cortesNaBatidaPct: naBatida,
  folhas: readdirSync(pasta).filter((f) => /^(folha|cortes)-\d+\.jpg$/.test(f)).sort(),
};
writeFileSync(join(pasta, "dados.json"), JSON.stringify(dados, null, 2));

const md = `# Estudo de ${video}

| Medida | Valor |
|---|---|
| Duração / formato | ${fmt(info.dur)} · ${dados.formato} · ${dados.fps} fps |
| Cortes secos | ${cs.length} (limiar ${limiar})${cs.length === 0 ? " · nenhum corte seco: as trocas são animadas, veja a folha" : ""} |
| Duração dos planos | mediana ${mediana.toFixed(2)} s · média ${dados.planos.media} s · de ${ord[0]?.toFixed(2)} a ${ord.at(-1)?.toFixed(2)} s |
| Cortes a cada 10 s | ${porDez.join(" · ")} |
| Movimento por segundo (% da tela mudando) | ${mov.porSeg.map(barra).join("")} · média ${(mov.porSeg.reduce((a, b) => a + b, 0) / Math.max(1, mov.porSeg.length)).toFixed(1)}% |
| Trechos parados (≥ 1,5 s com menos de ${limParado}% da tela mexendo) | ${parados.length ? parados.map(([a, b]) => `${fmt(a)}–${fmt(b)}`).join(", ") : "nenhum"} (${tempoParado.toFixed(1)} s, ${Math.round((100 * tempoParado) / info.dur)}%) |
| Paleta (peso na tela) | ${pal.top.map((c) => `${c.hex} ${c.pct}%`).join(" · ")} |
| Cor de acento | ${pal.acento ?? "nenhuma saturada"} |
| Áudio | ${som.lufs ?? "sem áudio"} LUFS · pico ${som.pico ?? "-"} dBFS |
| BPM estimado | ${batida ?? "-"}${naBatida !== null ? ` · ${naBatida}% dos cortes caem na batida` : ""} |

Folhas: ${dados.folhas.join(", ")}

## Análise do motion designer (preencha olhando as folhas)

Olhe cada folha e cada corte como um motion designer sênior e escreva, com números:
1. **Estrutura:** gancho (0–3 s), desenvolvimento, virada, prova, CTA. Tempo de cada bloco.
2. **Ritmo:** duração dos planos por bloco; onde acelera, onde respira; se os cortes seguem a batida.
3. **Movimento:** como cada elemento entra e sai (escala, blur, máscara, deslize, 3D), curva (ease-out forte,
   mola, linear), duração em quadros, stagger entre itens, câmera (push, pan, órbita, parallax).
4. **Camadas:** fundo (cor, textura, partículas, grade), meio (cards, UI, fotos), frente (texto, cursor, mão).
   O que se mexe SEMPRE no fundo.
5. **Tipografia:** família parecida, peso, caixa, tamanho em px a 1080 de largura, como a palavra entra.
6. **Cor:** fundo, texto, acento (use a paleta acima), brilhos e sombras, grão.
7. **Transições:** cada tipo e quantas vezes (corte seco, whip, zoom-through, máscara, match cut).
8. **Assets:** fotos, ícones, 3D, mockups, UI, mascote; estilo (flat, vidro, papel, colagem, realista).
9. **Som:** música (gênero, BPM), efeitos em quais ações, voz.
10. **Os 3 detalhes que fazem parecer caro** e **os 3 que não vamos copiar** (marca, logo, texto, pessoas de outro).
`;
writeFileSync(join(pasta, "dados.md"), md);
console.log(md);
