// Medidas de vídeo e áudio usadas por estudar-referencia.mjs, lado-a-lado.mjs e grade-batidas.mjs.
// Só FFmpeg/ffprobe e Node; nada sai da máquina.
import { spawnSync } from "node:child_process";

export function sh(cmd, args, { buffer = false, maxBuffer = 1 << 30 } = {}) {
  const r = spawnSync(cmd, args, { encoding: buffer ? null : "utf8", maxBuffer });
  if (r.error) throw new Error(`${cmd} não encontrado (${r.error.message}). Instale o FFmpeg.`);
  return r;
}

export function probe(arq) {
  const r = sh("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate,sample_rate,channels", "-of", "json", arq]);
  if (r.status !== 0) throw new Error(`ffprobe falhou em ${arq}: ${r.stderr}`);
  const j = JSON.parse(r.stdout);
  const v = j.streams.find((s) => s.codec_type === "video");
  const a = j.streams.find((s) => s.codec_type === "audio");
  const [n, d] = (v?.r_frame_rate || "30/1").split("/").map(Number);
  return { dur: Number(j.format.duration), w: v?.width, h: v?.height, fps: d ? n / d : 30, audio: !!a, sr: a ? Number(a.sample_rate) : 0 };
}

const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;
export { fmt };

// Cortes por mudança de cena (limiar 0..1; 0.3 pega cortes secos, 0.2 pega também transições rápidas).
export function cortes(arq, limiar = 0.3) {
  const r = sh("ffmpeg", ["-hide_banner", "-nostats", "-i", arq, "-an", "-vf", `scale=320:-2,select='gt(scene,${limiar})',showinfo`, "-f", "null", "-"]);
  return [...r.stderr.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
}

// Movimento: % da tela que muda entre quadros a 10 fps (pixel conta se mudou mais de 6 níveis), por segundo.
export function movimento(arq, dur) {
  const W = 64, H = 112, FPS = 10;
  const r = sh("ffmpeg", ["-v", "error", "-i", arq, "-an", "-vf", `fps=${FPS},scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"], { buffer: true });
  const buf = r.stdout, N = W * H, n = Math.floor(buf.length / N);
  const dif = [];
  for (let i = 1; i < n; i++) {
    let s = 0; const a = (i - 1) * N, b = i * N;
    for (let k = 0; k < N; k++) if (Math.abs(buf[b + k] - buf[a + k]) > 6) s++;
    dif.push((100 * s) / N);
  }
  const porSeg = [];
  for (let s = 0; s < Math.ceil(dur); s++) {
    const fat = dif.slice(s * FPS, (s + 1) * FPS);
    porSeg.push(fat.length ? fat.reduce((x, y) => x + y, 0) / fat.length : 0);
  }
  return { porQuadro: dif, porSeg, fps: FPS };
}

// Trechos parados: >= minSeg com menos de `limiar` % da tela mudando de um quadro para o outro.
export function trechosParados(mov, limiar = 1.5, minSeg = 1.5) {
  const out = []; let ini = null;
  mov.porQuadro.forEach((v, i) => {
    const t = (i + 1) / mov.fps;
    if (v < limiar) { if (ini === null) ini = t; }
    else { if (ini !== null && t - ini >= minSeg) out.push([ini, t]); ini = null; }
  });
  const fim = mov.porQuadro.length / mov.fps;
  if (ini !== null && fim - ini >= minSeg) out.push([ini, fim]);
  return out;
}

// Paleta dominante: quadros a cada segundo em 48 px, cores em caixas de 16 níveis, junta as parecidas.
export function paleta(arq, k = 8) {
  const r = sh("ffmpeg", ["-v", "error", "-i", arq, "-an", "-vf", "fps=1,scale=48:-2", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], { buffer: true });
  const b = r.stdout, cont = new Map();
  for (let i = 0; i + 2 < b.length; i += 3) {
    const ch = ((b[i] >> 4) << 8) | ((b[i + 1] >> 4) << 4) | (b[i + 2] >> 4);
    const c = cont.get(ch) || [0, 0, 0, 0]; c[0] += b[i]; c[1] += b[i + 1]; c[2] += b[i + 2]; c[3]++; cont.set(ch, c);
  }
  const total = b.length / 3;
  const cores = [...cont.values()].map(([r_, g, bl, n]) => ({ rgb: [r_ / n, g / n, bl / n], n })).sort((a, c) => c.n - a.n);
  const grupos = [];
  for (const c of cores) {
    const g = grupos.find((x) => Math.hypot(x.rgb[0] - c.rgb[0], x.rgb[1] - c.rgb[1], x.rgb[2] - c.rgb[2]) < 48);
    if (g) g.n += c.n; else grupos.push({ ...c });
  }
  const hex = (a) => "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const sat = ([r_, g, bl]) => { const mx = Math.max(r_, g, bl), mn = Math.min(r_, g, bl); return mx ? (mx - mn) / mx : 0; };
  const top = grupos.sort((a, c) => c.n - a.n).slice(0, k).map((g) => ({ hex: hex(g.rgb), pct: +(100 * g.n / total).toFixed(1), sat: +sat(g.rgb).toFixed(2) }));
  const acento = grupos.filter((g) => sat(g.rgb) > 0.45 && Math.max(...g.rgb) > 90).sort((a, c) => c.n - a.n)[0];
  return { top, acento: acento ? hex(acento.rgb) : null };
}

// Loudness integrado (LUFS) e pico verdadeiro (dBTP).
export function loudness(arq) {
  const r = sh("ffmpeg", ["-hide_banner", "-nostats", "-i", arq, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const I = r.stderr.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)?.[0];
  const TP = r.stderr.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)?.[0];
  return { lufs: I ? Number(I) : null, pico: TP ? Number(TP) : null };
}

// BPM estimado por autocorrelação do envelope de ataques (bom para música com batida; é estimativa).
export function bpm(arq, ini = 0, dur = 0) {
  const SR = 11025, HOP = 256;
  const a = ["-v", "error"]; if (ini) a.push("-ss", String(ini)); a.push("-i", arq); if (dur) a.push("-t", String(dur));
  a.push("-vn", "-ac", "1", "-ar", String(SR), "-f", "f32le", "-");
  const r = sh("ffmpeg", a, { buffer: true });
  if (!r.stdout || r.stdout.length < SR * 4 * 4) return null;
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.length / 4));
  const n = Math.floor(x.length / HOP), env = new Float32Array(n);
  let ant = 0;
  for (let i = 0; i < n; i++) {
    let s = 0; for (let k = 0; k < HOP; k++) { const v = x[i * HOP + k]; s += v * v; }
    const e = Math.log(1e-9 + s / HOP); env[i] = Math.max(0, e - ant); ant = e;
  }
  const media = env.reduce((p, v) => p + v, 0) / n; for (let i = 0; i < n; i++) env[i] -= media;
  const fr = SR / HOP; let melhor = null;
  for (let b = 70; b <= 180; b += 0.5) {
    const lag = (60 / b) * fr, fim = n - Math.ceil(2 * lag) - 1; let s = 0;
    for (let i = 0; i < fim; i++) s += env[i] * (env[Math.round(i + lag)] + 0.5 * env[Math.round(i + 2 * lag)]);
    s /= Math.max(1, fim);
    s *= Math.exp(-0.5 * Math.pow(Math.log2(b / 120) / 0.9, 2));   // leve preferência por 120
    if (!melhor || s > melhor.s) melhor = { b, s };
  }
  return melhor ? Math.round(melhor.b) : null;
}

// Folhas de contato com o tempo escrito em cada quadro. Tenta com texto; se o FFmpeg não tiver fontes, sem texto.
export function folhas(arq, padrao, filtroSel, colunas = 6, linhas = 5, largura = 240) {
  const comTexto = `${filtroSel},scale=${largura}:-2,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=${colunas}x${linhas}:padding=4:color=0x111111`;
  const semTexto = `${filtroSel},scale=${largura}:-2,tile=${colunas}x${linhas}:padding=4:color=0x111111`;
  let r = sh("ffmpeg", ["-v", "error", "-y", "-i", arq, "-an", "-vf", comTexto, "-vsync", "vfr", padrao]);
  if (r.status !== 0) r = sh("ffmpeg", ["-v", "error", "-y", "-i", arq, "-an", "-vf", semTexto, "-vsync", "vfr", padrao]);
  return r.status === 0;
}
