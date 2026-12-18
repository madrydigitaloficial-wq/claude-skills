#!/usr/bin/env node
// Comparação lado a lado: referência | nosso, em vídeo e em folha de quadros nos mesmos tempos.
// Uso: node lado-a-lado.mjs <referencia.mp4> <nosso.mp4> <saida.mp4> [--altura 960] [--pontos 8] [--relativo]
//   --relativo  compara pela porcentagem do vídeo (use quando as durações são diferentes)
// Escreve <saida.mp4> (áudio do nosso) e <saida>-folha.jpg (pares de quadros, referência em cima).
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { probe, sh, fmt, movimento } from "./lib-analise.mjs";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const relativo = flag("relativo");
const altura = Number(opt("altura", 960)) & ~1;
const pontos = Number(opt("pontos", 8));
const [ref, nosso, saidaArg] = args;
if (!ref || !nosso || !saidaArg) { console.error("Uso: node lado-a-lado.mjs <referencia.mp4> <nosso.mp4> <saida.mp4> [--altura 960] [--pontos 8] [--relativo]"); process.exit(2); }
const saida = resolve(saidaArg);
mkdirSync(dirname(saida), { recursive: true });
const A = probe(ref), B = probe(nosso);
const dur = Math.max(A.dur, B.dur);
const rot = (t) => `drawtext=text='${t}':x=16:y=16:fontsize=${Math.round(altura / 28)}:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8`;

function video(comTexto) {
  const fA = relativo ? `setpts=PTS*${(dur / A.dur).toFixed(5)},` : "";
  const fB = relativo ? `setpts=PTS*${(dur / B.dur).toFixed(5)},` : "";
  const tA = comTexto ? `,${rot("REFERÊNCIA")}` : "", tB = comTexto ? `,${rot("NOSSO")}` : "";
  const fc = `[0:v]${fA}scale=-2:${altura},fps=30,tpad=stop_mode=clone:stop_duration=${dur}${tA}[a];` +
             `[1:v]${fB}scale=-2:${altura},fps=30,tpad=stop_mode=clone:stop_duration=${dur}${tB}[b];[a][b]hstack=inputs=2,pad=ceil(iw/2)*2:ceil(ih/2)*2[v]`;
  const a = ["-v", "error", "-y", "-i", ref, "-i", nosso, "-filter_complex", fc, "-map", "[v]"];
  if (B.audio) a.push("-map", "1:a", "-c:a", "aac", "-b:a", "160k");
  a.push("-t", dur.toFixed(3), "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", saida);
  return sh("ffmpeg", a);
}
let r = video(true);
if (r.status !== 0) r = video(false);
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }

// folha: N tempos, referência em cima e nosso embaixo
const tempos = Array.from({ length: pontos }, (_, i) => (i + 0.5) / pontos);
const larg = 200;
const entradas = [], filtros = [];
tempos.forEach((p, i) => {
  const ta = relativo ? p * A.dur : Math.min(p * dur, A.dur - 0.05);
  const tb = relativo ? p * B.dur : Math.min(p * dur, B.dur - 0.05);
  entradas.push("-ss", ta.toFixed(2), "-i", ref, "-ss", tb.toFixed(2), "-i", nosso);
  filtros.push(`[${2 * i}:v]scale=${larg}:-2,setsar=1,pad=${larg}:ceil(ih/2)*2[a${i}];[${2 * i + 1}:v]scale=${larg}:-2,setsar=1[b${i}];[b${i}][a${i}]scale2ref=w=iw:h=ih[b${i}s][a${i}r];[a${i}r][b${i}s]vstack[p${i}]`);
});
const fc = filtros.join(";") + ";" + tempos.map((_, i) => `[p${i}]`).join("") + `hstack=inputs=${pontos}[f]`;
const folha = saida.replace(/\.mp4$/i, "") + "-folha.jpg";
const rf = sh("ffmpeg", ["-v", "error", "-y", ...entradas, "-filter_complex", fc, "-map", "[f]", "-frames:v", "1", folha]);
if (rf.status !== 0) console.error("a folha falhou:", rf.stderr.slice(0, 400));

const mA = movimento(ref, A.dur), mB = movimento(nosso, B.dur);
const med = (m) => m.porSeg.reduce((s, v) => s + v, 0) / Math.max(1, m.porSeg.length);
console.log(`lado a lado: ${saida}`);
if (rf.status === 0) console.log(`folha: ${folha} (tempos ${tempos.map((p) => fmt(p * (relativo ? B.dur : dur))).join(", ")}; referência em cima)`);
console.log(`duração: referência ${A.dur.toFixed(1)} s · nosso ${B.dur.toFixed(1)} s`);
console.log(`movimento médio (% da tela mudando por quadro): referência ${med(mA).toFixed(1)}% · nosso ${med(mB).toFixed(1)}%${med(mB) < 0.7 * med(mA) ? "  ← falta movimento no nosso" : ""}`);
