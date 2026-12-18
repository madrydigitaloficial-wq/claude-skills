#!/usr/bin/env node
// Gera uma trilha de fundo "pad ambiente" (sem bateria, sem melodia), do tipo usado em VSL:
// um colchão contínuo que fica ~15 dB abaixo da voz. Feita só com FFmpeg, então não tem direito autoral.
// Uso: node trilha-ambiente.mjs <saida.wav> <segundos> [--tom la|do|re|mi|fa|sol] [--clima escuro|claro]
import { spawnSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [saida, seg, ...resto] = process.argv.slice(2);
if (!saida || !seg) {
  console.error("Uso: node trilha-ambiente.mjs <saida.wav> <segundos> [--tom la] [--clima escuro|claro]");
  process.exit(1);
}
const opt = (n, d) => { const i = resto.indexOf(`--${n}`); return i >= 0 ? resto[i + 1] : d; };
const dur = Number(seg);
const raiz = { do: 130.81, re: 146.83, mi: 164.81, fa: 174.61, sol: 196.0, la: 110.0 }[opt("tom", "la")] ?? 110;
const clima = opt("clima", "escuro");
// progressão em semitons a partir da raiz: escuro = i–VI–III–VII (menor), claro = I–V–vi–IV
const prog = clima === "claro"
  ? [[0, 4, 7, 11], [7, 11, 14, 19], [9, 12, 16, 19], [5, 9, 12, 16]]
  : [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 10]];
const acorde = 6; // segundos por acorde
const f = (s) => raiz * Math.pow(2, s / 12);
// Sintetiza em Node (24 kHz, mono): cada acorde é uma soma de senos levemente desafinados,
// com envelope em seno² que entra e sai devagar e cruza com o próximo acorde.
const SR = 24000, N = Math.ceil(dur * SR), ciclo = acorde * prog.length;
const buf = Buffer.alloc(44 + N * 2);
const parciais = prog.map((notas) => notas.flatMap((s) => [[f(s), 1], [f(s) * 1.003, 0.6], [f(s + 12), 0.25]]));
for (let n = 0; n < N; n++) {
  const t = n / SR;
  let v = 0;
  prog.forEach((_, k) => {
    const fase = (t + ciclo - k * acorde) % ciclo;
    if (fase >= acorde * 1.5) return;
    const env = Math.sin((Math.PI * fase) / (acorde * 1.5)) ** 2;
    let soma = 0;
    for (const [fr, a] of parciais[k]) soma += a * Math.sin(2 * Math.PI * fr * t);
    v += env * soma;
  });
  v *= 0.04 * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.11 * t));
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + n * 2);
}
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 2, 40);
const bruto = join(tmpdir(), `pad-${process.pid}.wav`);
writeFileSync(bruto, buf);
const r = spawnSync("ffmpeg", [
  "-y", "-v", "error", "-i", bruto,
  "-f", "lavfi", "-i", `anoisesrc=color=pink:amplitude=0.004:duration=${dur}:sample_rate=48000`,
  "-filter_complex",
  "[0]aresample=48000,lowpass=f=1800,pan=stereo|c0=c0|c1=c0,aecho=0.8:0.7:120|260:0.35|0.25[p];" +
  "[1]lowpass=f=900,highpass=f=200,pan=stereo|c0=c0|c1=c0[n];" +
  `[p][n]amix=inputs=2:weights=1 1:normalize=0,afade=t=in:d=1.5,afade=t=out:st=${Math.max(0, dur - 2.5)}:d=2.5,loudnorm=I=-20:TP=-2:LRA=6`,
  "-ar", "48000", "-c:a", "pcm_s16le", saida,
], { stdio: "inherit" });
unlinkSync(bruto);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`trilha: ${saida} · ${dur}s · ${clima} · raiz ${raiz} Hz`);
