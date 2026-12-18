#!/usr/bin/env node
// Plano B para os tempos das palavras quando não dá para transcrever (sem rede, sem Whisper).
// Junta as falas (um .wav por linha), mede onde cada uma tem voz e reparte o tempo
// entre as palavras pelo número de letras. Preciso o bastante para legenda de 1–3 palavras;
// quando houver transcrição, prefira ela.
//
// Uso: node tempos-estimados.mjs <saida-narracao.wav> <saida-palavras.json> --inicio 0.2 --pausa 0.15 \
//        "<fala 1>" 1.wav "<fala 2>" 2.wav ...
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args.splice(i, 2)[1]) : d; };
const inicio = opt("inicio", 0.2);
const pausa = opt("pausa", 0.15);
const [saidaWav, saidaJson, ...pares] = args;
if (!saidaWav || !saidaJson || pares.length < 2 || pares.length % 2) {
  console.error('Uso: node tempos-estimados.mjs narracao.wav palavras.json [--inicio 0.2] [--pausa 0.15] "<fala 1>" 1.wav "<fala 2>" 2.wav ...');
  process.exit(2);
}

const ff = (a) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...a], { encoding: "utf8" });
const duracao = (f) => Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout);
// Onde a voz começa e termina dentro do arquivo (silêncio abaixo de -40 dB).
const voz = (f) => {
  const d = duracao(f);
  const log = ff(["-i", f, "-af", "silencedetect=noise=-40dB:d=0.08", "-f", "null", "-"]).stderr;
  const ini = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, Number(m[1])));
  const fim = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const a = ini[0] !== undefined && ini[0] < 0.02 && fim[0] !== undefined ? fim[0] : 0;
  const ultimo = ini.length ? ini[ini.length - 1] : d;
  const b = ultimo > a + 0.1 && (fim.length < ini.length) ? ultimo : d;
  return { d, a, b };
};
const peso = (w) => Math.max(2, w.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").length) + 1;

const palavras = [];
const entradas = [];
const filtros = [];
let t = inicio;
for (let i = 0; i < pares.length; i += 2) {
  const fala = pares[i], arq = pares[i + 1];
  const { d, a, b } = voz(arq);
  const ws = fala.split(/\s+/).filter(Boolean);
  const total = ws.reduce((s, w) => s + peso(w), 0);
  let cur = t + a;
  for (const w of ws) {
    const dur = ((b - a) * peso(w)) / total;
    palavras.push({ id: `w${palavras.length}`, text: w, start: +cur.toFixed(3), end: +(cur + dur).toFixed(3), linha: i / 2 + 1 });
    cur += dur;
  }
  entradas.push("-i", arq);
  t += d + pausa;
}

// narração = silêncio inicial + falas com pausa entre elas, 48 kHz
const n = pares.length / 2;
const parts = [`anullsrc=r=48000:cl=mono:d=${inicio}[s0]`];
let cadeia = "[s0]";
for (let k = 0; k < n; k++) {
  parts.push(`[${k}:a]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur=${k < n - 1 ? pausa : 0}[v${k}]`);
  cadeia += `[v${k}]`;
}
filtros.push(...parts, `${cadeia}concat=n=${n + 1}:v=0:a=1[out]`);
const r = ff(["-y", ...entradas, "-filter_complex", filtros.join(";"), "-map", "[out]", saidaWav]);
if (r.status !== 0) { console.error(r.stderr.slice(-800)); process.exit(1); }
writeFileSync(saidaJson, JSON.stringify(palavras, null, 2));
console.log(`${palavras.length} palavras · narração ${duracao(saidaWav).toFixed(2)} s → ${saidaWav}`);
