#!/usr/bin/env node
// Grade de batidas: a tabela de estados do vídeo, batida por batida, para aprovar ANTES de escrever código.
// Uso: node grade-batidas.mjs <saida.md> --dur 20 [--bpm 120 | --musica trilha.mp3] [--fps 30]
//        [--cenas "0:gancho,4:problema,8:solucao,14:prova,18:cta"] [--passo 1|2|4]
//   --passo  de quantas em quantas batidas vira uma linha (padrão 2 a 120 BPM ou mais, 1 abaixo)
// Escreve <saida.md> (tabela para preencher: o que está na tela, o que entra, som) e <saida>.json
// (tempos exatos em segundos e quadros, para o gerador). Use o MESMO BPM na trilha-batida.mjs.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { bpm as estimarBpm, probe, fmt } from "./lib-analise.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const musica = opt("musica", null);
let BPM = Number(opt("bpm", 0));
const FPS = Number(opt("fps", 30));
let DUR = Number(opt("dur", 0));
const cenasTxt = opt("cenas", "");
let passo = Number(opt("passo", 0));
const [saida] = args;
if (!saida || (!DUR && !musica)) {
  console.error('Uso: node grade-batidas.mjs <saida.md> --dur 20 [--bpm 120 | --musica trilha.mp3] [--fps 30] [--cenas "0:gancho,4:problema"] [--passo 2]');
  process.exit(2);
}
if (musica) {
  if (!DUR) DUR = probe(musica).dur;
  if (!BPM) { BPM = estimarBpm(musica) || 120; console.error(`BPM estimado da música: ${BPM}`); }
}
if (!BPM) BPM = 120;
if (!passo) passo = BPM >= 110 ? 2 : 1;

const B = 60 / BPM, compasso = 4;
const cenas = cenasTxt ? cenasTxt.split(",").map((s) => { const [t, ...n] = s.split(":"); return { t: Number(t), nome: n.join(":").trim() }; }).sort((a, b) => a.t - b.t) : [];
const cenaEm = (t) => [...cenas].reverse().find((c) => t + 1e-6 >= c.t)?.nome ?? "";

const linhas = [];
for (let i = 0; i * B < DUR - 1e-6; i += passo) {
  const t = i * B;
  linhas.push({ batida: i + 1, compasso: Math.floor(i / compasso) + 1, tempoNoCompasso: (i % compasso) + 1, t: +t.toFixed(3), quadro: Math.round(t * FPS), cena: cenaEm(t), forte: i % compasso === 0 });
}
const tabela = [
  `# Grade de batidas: ${BPM} BPM · ${DUR.toFixed(1)} s · ${FPS} fps`, "",
  `Uma batida = ${B.toFixed(3)} s = ${(B * FPS).toFixed(1)} quadros. Compasso de ${compasso} = ${(B * compasso).toFixed(2)} s.`,
  "Cortes e entradas importantes no **1** do compasso (linhas em negrito); detalhes nas outras batidas.",
  "Preencha as três últimas colunas e mostre a tabela à pessoa. Só escreva código depois do OK.", "",
  "| Compasso.batida | Tempo | Quadro | Cena | Na tela (estado) | O que entra / sai e como | Som |",
  "|---|---|---|---|---|---|---|",
  ...linhas.map((l) => {
    const id = `${l.compasso}.${l.tempoNoCompasso}`;
    return `| ${l.forte ? `**${id}**` : id} | ${fmt(l.t)} | ${l.quadro} | ${l.cena} |  |  |  |`;
  }), "",
];
mkdirSync(dirname(resolve(saida)), { recursive: true });
writeFileSync(saida, tabela.join("\n"));
writeFileSync(saida.replace(/\.md$/i, "") + ".json", JSON.stringify({ bpm: BPM, fps: FPS, duracao: DUR, batida: B, linhas }, null, 2));
console.log(tabela.slice(0, 16).join("\n") + (linhas.length > 8 ? `\n... (${linhas.length} linhas em ${saida})` : ""));
