#!/usr/bin/env node
// QA técnico do Studio para um MP4 vertical.
// Uso: node qa.mjs <video.mp4> [--redes instagram,tiktok,youtube] [--corrigir] [--json]
// Escreve qa-tecnico.md na pasta do vídeo (a pasta acima de entregas/) e sai com 1 se algo falhar.
// --corrigir: normaliza o áudio para -14 LUFS / -1 dBTP (dois passos, vídeo copiado sem reencode)
//             e move o moov para o início (+faststart). O original fica como <nome>.antes-qa.mp4.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, statSync, renameSync, writeFileSync, openSync, readSync, closeSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const corrigir = flag("corrigir");
const saidaJson = flag("json");
const redes = opt("redes", "instagram,tiktok,youtube").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const arquivo = args[0] && resolve(args[0]);
if (!arquivo || !existsSync(arquivo)) {
  console.error("Uso: node qa.mjs <video.mp4> [--redes instagram,tiktok,youtube] [--corrigir] [--json]");
  process.exit(2);
}

const ALVO_LUFS = -14, TOL_LUFS = 1, MAX_TP = -1;
// Duração máxima (s) por rede e duração acima da qual o alcance cai.
const LIMITES = {
  instagram: { max: 20 * 60, aviso: 180 },
  tiktok: { max: 60 * 60, aviso: 180 },
  youtube: { max: 180, aviso: 180 },
  linkedin: { max: 10 * 60, aviso: 90 },
  x: { max: 140, aviso: 140 },
  facebook: { max: 15 * 60, aviso: 90 },
};

const run = (cmd, a) => execFileSync(cmd, a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
// FFmpeg escreve os filtros de análise no stderr; devolve stderr + stdout.
const ffmpegErr = (a) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...a], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return (r.stderr || "") + (r.stdout || "");
};

function sondar(f) {
  const j = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", f]));
  const v = j.streams.find((s) => s.codec_type === "video");
  const a = j.streams.find((s) => s.codec_type === "audio");
  return { j, v, a };
}

function loudness(f) {
  const log = ffmpegErr(["-i", f, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const resumo = log.slice(log.lastIndexOf("Summary:"));
  const I = Number((resumo.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]);
  const tp = Number((resumo.match(/True peak:[\s\S]*?Peak:\s+(-?[\d.]+|-inf) dBFS/) || [])[1]);
  return { I, tp };
}

function primeiroQuadro(f) {
  const log = ffmpegErr(["-i", f, "-frames:v", "1", "-vf", "signalstats,metadata=print", "-f", "null", "-"]);
  const ymax = Number((log.match(/lavfi\.signalstats\.YMAX=(\d+)/) || [])[1]);
  const yavg = Number((log.match(/lavfi\.signalstats\.YAVG=([\d.]+)/) || [])[1]);
  return { ymax, yavg };
}

function inicioDoSom(f) {
  const log = ffmpegErr(["-t", "3", "-i", f, "-map", "0:a:0", "-af", "silencedetect=noise=-40dB:d=0.05", "-f", "null", "-"]);
  const ini = log.match(/silence_start: (-?[\d.]+)/);
  const fim = log.match(/silence_end: ([\d.]+)/);
  if (ini && Number(ini[1]) <= 0.01) return fim ? Number(fim[1]) : 3;
  return 0;
}

function faststart(f) {
  const fd = openSync(f, "r");
  const buf = Buffer.alloc(64);
  let pos = 0;
  try {
    const tam = statSync(f).size;
    while (pos < tam) {
      readSync(fd, buf, 0, 16, pos);
      let size = buf.readUInt32BE(0);
      const tipo = buf.toString("ascii", 4, 8);
      if (size === 1) size = Number(buf.readBigUInt64BE(8));
      if (tipo === "moov") return true;
      if (tipo === "mdat") return false;
      if (size < 8) return false;
      pos += size;
    }
  } finally { closeSync(fd); }
  return false;
}

function normalizar(f) {
  const p1 = ffmpegErr(["-i", f, "-map", "0:a:0", "-af", `loudnorm=I=${ALVO_LUFS}:TP=${MAX_TP - 0.5}:LRA=11:print_format=json`, "-f", "null", "-"]);
  const m = JSON.parse(p1.slice(p1.lastIndexOf("{"), p1.lastIndexOf("}") + 1));
  const antes = join(dirname(f), basename(f, ".mp4") + ".antes-qa.mp4");
  const tmp = join(dirname(f), basename(f, ".mp4") + ".qa-tmp.mp4");
  const filtro = `loudnorm=I=${ALVO_LUFS}:TP=${MAX_TP - 0.5}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  const durOrig = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).trim();
  const r = spawnSync("ffmpeg", ["-hide_banner", "-y", "-i", f, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy", "-t", durOrig,
    "-af", filtro, "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", tmp], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("ffmpeg falhou ao normalizar:\n" + r.stderr.slice(-800));
  renameSync(f, antes);
  renameSync(tmp, f);
  return antes;
}

function avaliar(f) {
  const res = [];
  const add = (ok, nome, valor, esperado, dono, grave = true) => res.push({ ok, nome, valor, esperado, dono, grave });
  const { j, v, a } = sondar(f);
  const dur = Number(j.format.duration);
  const tamMB = statSync(f).size / 1e6;

  add(!!v && v.width === 1080 && v.height === 1920, "Resolução", v ? `${v.width}×${v.height}` : "sem vídeo", "1080×1920", "animador");
  const [n, d] = (v?.avg_frame_rate || "0/1").split("/").map(Number);
  const fps = d ? n / d : 0;
  add(Math.abs(fps - 30) < 0.05 || Math.abs(fps - 60) < 0.05, "Quadros por segundo", fps.toFixed(2), "30 (ou 60)", "animador");
  add(v?.codec_name === "h264", "Codec de vídeo", v?.codec_name, "h264", "animador");
  add(v?.pix_fmt === "yuv420p", "Formato de cor", v?.pix_fmt, "yuv420p", "animador");
  add(!!a, "Faixa de áudio", a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels} canal(is)` : "ausente", "aac 48000 Hz", "sonoplasta");
  if (a) {
    add(a.codec_name === "aac", "Codec de áudio", a.codec_name, "aac", "sonoplasta");
    add(Number(a.sample_rate) === 48000, "Taxa de amostragem", a.sample_rate, "48000", "sonoplasta", false);
    const { I, tp } = loudness(f);
    add(Number.isFinite(I) && Math.abs(I - ALVO_LUFS) <= TOL_LUFS, "Loudness integrado", `${I} LUFS`, `${ALVO_LUFS} ±${TOL_LUFS} LUFS`, "sonoplasta");
    add(Number.isFinite(tp) && tp <= MAX_TP, "Pico real", `${tp} dBTP`, `≤ ${MAX_TP} dBTP`, "sonoplasta");
    const ini = inicioDoSom(f);
    add(ini <= 0.3, "Som começa em", `${ini.toFixed(2)} s`, "≤ 0,30 s", "sonoplasta");
  }
  const q = primeiroQuadro(f);
  add(q.ymax >= 60, "Quadro 0 não é preto", `brilho máx. ${q.ymax}, médio ${q.yavg?.toFixed?.(0)}`, "brilho máx. ≥ 60", "animador");
  add(faststart(f), "Início rápido (moov no começo)", faststart(f) ? "sim" : "não", "sim", "render", false);
  add(tamMB <= 250, "Tamanho do arquivo", `${tamMB.toFixed(1)} MB`, "≤ 250 MB", "render");
  for (const r of redes) {
    const L = LIMITES[r];
    if (!L) continue;
    add(dur <= L.max, `Duração para ${r}`, `${dur.toFixed(1)} s`, `≤ ${L.max} s`, "roteirista");
    if (dur <= L.max && dur > L.aviso) add(false, `Alcance em ${r}`, `${dur.toFixed(1)} s`, `≤ ${L.aviso} s recomendado`, "roteirista", false);
  }
  return { dur, res };
}

let { dur, res } = avaliar(arquivo);
let corrigido = null;
const precisaAudio = res.some((r) => !r.ok && ["Loudness integrado", "Pico real", "Taxa de amostragem", "Início rápido (moov no começo)"].includes(r.nome));
if (corrigir && precisaAudio && res.some((r) => r.nome === "Faixa de áudio" && r.ok)) {
  corrigido = normalizar(arquivo);
  ({ dur, res } = avaliar(arquivo));
}

const falhas = res.filter((r) => !r.ok && r.grave);
const avisos = res.filter((r) => !r.ok && !r.grave);
const pastaVideo = basename(dirname(arquivo)) === "entregas" ? dirname(dirname(arquivo)) : dirname(arquivo);
const md = [
  `# QA técnico — ${basename(arquivo)}`,
  "",
  `${new Date().toISOString().slice(0, 16).replace("T", " ")} · duração ${dur.toFixed(1)} s · redes: ${redes.join(", ")}`,
  corrigido ? `\nÁudio normalizado e faststart aplicado. Original guardado em \`${basename(corrigido)}\`.` : "",
  "",
  "| | Item | Valor | Esperado | Dono |",
  "|---|---|---|---|---|",
  ...res.map((r) => `| ${r.ok ? "✅" : r.grave ? "❌" : "⚠️"} | ${r.nome} | ${r.valor ?? "—"} | ${r.esperado} | ${r.dono} |`),
  "",
  falhas.length ? `**REPROVADO** (${falhas.length} item(ns)${avisos.length ? `, ${avisos.length} aviso(s)` : ""})` : `**APROVADO**${avisos.length ? ` com ${avisos.length} aviso(s)` : ""}`,
  "",
].join("\n");
writeFileSync(join(pastaVideo, "qa-tecnico.md"), md);
if (saidaJson) console.log(JSON.stringify({ arquivo, duracao: dur, corrigido, aprovado: !falhas.length, itens: res }, null, 2));
else console.log(md);
process.exit(falhas.length ? 1 : 0);
