#!/usr/bin/env node
// Trilha com batida para VSL/anúncio (tech/corporate moderno), sintetizada do zero: sem direitos autorais.
// Bumbo, palma, chimbal, baixo com "pump", arpejo em semicolcheias, pad e riser antes das viradas.
// Uso: node trilha-batida.mjs <saida.wav> <segundos> [--bpm 112] [--tom la] [--secoes "0:intro,8:groove,27.6:break,30:groove,57:build,59.2:final"]
//      [--voz voz.wav]   abaixa a trilha quando a voz fala (sidechain), para ficar por baixo sem brigar
// Seções: intro (pad, chimbal, bumbo leve), groove (tudo), break (pad + arpejo, sem bumbo), build (riser, caixa acelerando),
//         final (tudo + camada extra), outro (pad sumindo).
import { spawnSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [saida, seg, ...resto] = process.argv.slice(2);
if (!saida || !seg) { console.error("Uso: node trilha-batida.mjs <saida.wav> <segundos> [--bpm 112] [--tom la] [--secoes ...] [--voz voz.wav]"); process.exit(1); }
const opt = (n, d) => { const i = resto.indexOf(`--${n}`); return i >= 0 ? resto[i + 1] : d; };
const DUR = Number(seg), BPM = Number(opt("bpm", 112)), SR = 44100, N = Math.ceil(DUR * SR);
const RAIZ = { do: 130.81, re: 146.83, mi: 164.81, fa: 174.61, sol: 98.0, la: 110.0 }[opt("tom", "la")] ?? 110;
const secoes = String(opt("secoes", `0:intro,${Math.min(8, DUR / 6)}:groove,${DUR - 6}:build,${DUR - 3}:final`))
  .split(",").map((s) => { const [t, tipo] = s.split(":"); return { t: Number(t), tipo }; }).sort((a, b) => a.t - b.t);
const secaoEm = (t) => { let s = secoes[0]; for (const x of secoes) if (t >= x.t) s = x; return s; };
const proxSecao = (t) => secoes.find((x) => x.t > t + 1e-6);

const BEAT = 60 / BPM, BAR = BEAT * 4, S16 = BEAT / 4;
// i – VI – III – VII em lá menor (Am F C G), um compasso cada
const PROG = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]];
const hz = (semi, oit = 0) => RAIZ * Math.pow(2, semi / 12 + oit);

const L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const add = (i, v, pan = 0) => { if (i >= 0 && i < N) { L[i] += v * (1 - Math.max(0, pan)); R[i] += v * (1 + Math.min(0, pan)); } };

// ---- instrumentos (cada um escreve direto no buffer) ----
function kick(t0, amp = 1) {
  const n = Math.floor(0.42 * SR); let fase = 0;
  for (let k = 0; k < n; k++) {
    const t = k / SR, f = 46 + 110 * Math.exp(-t * 32);
    fase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t * 7.5), click = k < 90 ? (1 - k / 90) * 0.35 * rnd() : 0;
    const v = amp * (Math.sin(fase) * env * 0.95 + click);
    add(Math.floor(t0 * SR) + k, v);
  }
}
function clap(t0, amp = 0.5) {
  const n = Math.floor(0.22 * SR); let lp = 0, hp = 0, prev = 0;
  for (let k = 0; k < n; k++) {
    const t = k / SR; let env = Math.exp(-t * 22);
    for (const off of [0, 0.011, 0.022]) if (t >= off && t < off + 0.008) env += 0.9;
    const x = rnd(); lp += 0.35 * (x - lp); hp = lp - prev; prev = lp; // banda ~1–3 kHz
    add(Math.floor(t0 * SR) + k, amp * hp * env * 1.6, k % 2 ? 0.15 : -0.15);
  }
}
function hat(t0, amp = 0.18, aberto = false) {
  const n = Math.floor((aberto ? 0.22 : 0.05) * SR); let prev = 0;
  for (let k = 0; k < n; k++) {
    const t = k / SR, x = rnd(), h = x - prev; prev = x;
    add(Math.floor(t0 * SR) + k, amp * h * Math.exp(-t * (aberto ? 14 : 70)), 0.35);
  }
}
function nota(t0, f, dur, amp, { tipo = "saw", corte = 2400, decai = 6, pan = 0, ataque = 0.004 } = {}) {
  const n = Math.floor(dur * SR); let fase = 0, lp = 0; const a = Math.min(1, (2 * Math.PI * corte) / SR);
  for (let k = 0; k < n; k++) {
    const t = k / SR; fase += f / SR; if (fase >= 1) fase -= 1;
    const osc = tipo === "saw" ? 2 * fase - 1 : tipo === "sq" ? (fase < 0.5 ? 1 : -1) : Math.sin(2 * Math.PI * fase);
    lp += a * (osc - lp);
    const env = Math.min(1, t / ataque) * Math.exp(-t * decai) * (k > n - 200 ? (n - k) / 200 : 1);
    add(Math.floor(t0 * SR) + k, amp * lp * env, pan);
  }
}
function riser(tFim, dur, amp = 0.35) {
  const n = Math.floor(dur * SR), i0 = Math.floor((tFim - dur) * SR); let lp = 0, prev = 0;
  for (let k = 0; k < n; k++) {
    const p = k / n, x = rnd(); const a = 0.02 + 0.5 * p * p; lp += a * (x - lp); const h = lp - prev * 0.6; prev = lp;
    const tom = Math.sin(2 * Math.PI * (200 + 900 * p * p) * (k / SR)) * 0.25 * p;
    add(i0 + k, amp * (h * 1.4 + tom) * p * p, Math.sin(k / SR * 9) * 0.3);
  }
}
function impacto(t0, amp = 0.9) {
  const n = Math.floor(1.4 * SR); let fase = 0, lp = 0;
  for (let k = 0; k < n; k++) {
    const t = k / SR; fase += (2 * Math.PI * (38 + 60 * Math.exp(-t * 10))) / SR; lp += 0.08 * (rnd() - lp);
    add(Math.floor(t0 * SR) + k, amp * (Math.sin(fase) * Math.exp(-t * 2.6) + lp * 1.5 * Math.exp(-t * 5)));
  }
}

// ---- sequência ----
const pump = new Float32Array(N).fill(1); // ganho do sidechain do bumbo (baixo e pad "respiram")
const marcaPump = (t0) => { const i0 = Math.floor(t0 * SR), n = Math.floor(BEAT * 0.9 * SR); for (let k = 0; k < n && i0 + k < N; k++) pump[i0 + k] = Math.min(pump[i0 + k], 0.25 + 0.75 * Math.min(1, k / (n * 0.7))); };
const viradas = new Set();
for (let b = 0; b * BEAT < DUR; b++) {
  const t = b * BEAT, s = secaoEm(t).tipo, naBarra = b % 4, compasso = Math.floor(b / 4), acorde = PROG[compasso % 4];
  const prox = proxSecao(t);
  const fimDeSecao = prox && prox.t - t <= BEAT * 4 + 1e-6 && prox.t - t > 0;
  // bumbo
  if (s === "groove" || s === "final") { kick(t, 0.62); marcaPump(t); }
  else if (s === "intro" && naBarra === 0) { kick(t, 0.7); marcaPump(t); }
  else if (s === "build" && naBarra % 2 === 0) { kick(t, 0.8); marcaPump(t); }
  // palma
  if ((s === "groove" || s === "final") && (naBarra === 1 || naBarra === 3)) clap(t, 0.42);
  if (s === "build") for (let q = 0; q < 4; q++) clap(t + q * S16, 0.12 + 0.3 * ((t - secaoEm(t).t) / Math.max(1, (prox?.t ?? DUR) - secaoEm(t).t)));
  // chimbal
  if (s !== "outro") {
    for (let q = 0; q < 4; q++) {
      const th = t + q * S16, forte = q === 2;
      if (s === "intro" && !forte) continue;
      hat(th, forte ? 0.16 : 0.07, forte && (s === "final" || (s === "groove" && naBarra === 3)));
    }
  }
  // baixo: colcheias na fundamental
  if (s === "groove" || s === "final" || s === "build") {
    for (let q = 0; q < 2; q++) nota(t + q * BEAT / 2 + 0.02, hz(acorde[0], -1), BEAT / 2 - 0.03, 0.26, { tipo: "saw", corte: s === "build" ? 700 : 520, decai: 3 });
  }
  // arpejo em semicolcheias
  if (s !== "intro" || compasso % 2 === 1) {
    const padrao = [0, 1, 2, 1];
    for (let q = 0; q < 4; q++) {
      const semi = acorde[padrao[q]] + (q === 3 && naBarra % 2 ? 12 : 0);
      nota(t + q * S16, hz(semi, 2), S16 * 1.6, s === "intro" ? 0.12 : 0.17, { tipo: "sq", corte: s === "break" ? 1800 : 3000, decai: 16, pan: q % 2 ? 0.4 : -0.4 });
    }
  }
  // pad: um acorde por compasso
  if (naBarra === 0 && s !== "build") {
    for (const semi of acorde) for (const det of [-0.08, 0.08]) nota(t, hz(semi + det, 1), BAR, 0.09, { tipo: "saw", corte: s === "break" ? 900 : 1300, decai: 0.25, ataque: 0.25, pan: det * 5 });
  }
  if (fimDeSecao && naBarra === 0 && !viradas.has(prox.t)) { viradas.add(prox.t); riser(prox.t, Math.min(prox.t, 3.2), prox.tipo === "final" ? 0.45 : 0.28); }
}
for (const x of secoes) if (x.t > 0.5 && (x.tipo === "groove" || x.tipo === "final")) impacto(x.t, x.tipo === "final" ? 1 : 0.7);

// aplica o pump no buffer inteiro (o bumbo também respira, mas só levemente: soa como "sidechain")
let pico = 0;
for (let i = 0; i < N; i++) { const g = 0.55 + 0.45 * pump[i]; L[i] *= g; R[i] *= g; pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i])); }
const buf = Buffer.alloc(44 + N * 4);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round((L[i] / pico) * 0.9 * 32767), 44 + i * 4); buf.writeInt16LE(Math.round((R[i] / pico) * 0.9 * 32767), 46 + i * 4); }
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
const bruto = join(tmpdir(), `batida-${process.pid}.wav`);
writeFileSync(bruto, buf);

const voz = opt("voz", null);
const cadeia = "aecho=0.8:0.5:" + Math.round(S16 * 3000) + ":0.18,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,alimiter=limit=0.95";
const args = voz
  ? ["-y", "-v", "error", "-i", bruto, "-i", voz, "-filter_complex",
     `[0]${cadeia},afade=t=out:st=${Math.max(0, DUR - 1.5)}:d=1.5[m];[1]aresample=44100,pan=stereo|c0=c0|c1=c0,asplit=2[k][x];[m][k]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=350:makeup=1[d];[x]anullsink;[d]loudnorm=I=-18:TP=-1.5:LRA=8`,
     "-ar", "48000", "-c:a", "pcm_s16le", saida]
  : ["-y", "-v", "error", "-i", bruto, "-af", `${cadeia},afade=t=out:st=${Math.max(0, DUR - 1.5)}:d=1.5,loudnorm=I=-18:TP=-1.5:LRA=8`, "-ar", "48000", "-c:a", "pcm_s16le", saida];
const r = spawnSync("ffmpeg", args, { stdio: "inherit" });
unlinkSync(bruto);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`trilha: ${saida} · ${DUR}s · ${BPM} bpm · ${secoes.map((s) => `${s.t}s ${s.tipo}`).join(", ")}${voz ? " · com sidechain da voz" : ""}`);
