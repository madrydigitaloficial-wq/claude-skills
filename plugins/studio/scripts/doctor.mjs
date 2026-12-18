#!/usr/bin/env node
// Confere o que o Studio precisa nesta máquina.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const linhas = [];
let falhas = 0;
const item = (ok, nome, detalhe, dica) => {
  linhas.push(`${ok ? "✅" : "❌"} ${nome}${detalhe ? ` — ${detalhe}` : ""}${!ok && dica ? `\n   → ${dica}` : ""}`);
  if (!ok) falhas++;
};
const versao = (cmd, a = ["-version"]) => {
  try { return execFileSync(cmd, a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n")[0]; }
  catch { return null; }
};

const [maj, min] = process.versions.node.split(".").map(Number);
item(maj > 22 || (maj === 22 && min >= 19), "Node.js ≥ 22.19", `v${process.versions.node}`, "instale o Node 22 LTS ou mais novo: https://nodejs.org");

const ff = versao("ffmpeg");
item(!!ff, "FFmpeg", ff?.replace(/ Copyright.*/, ""), "macOS: brew install ffmpeg · Windows: winget install Gyan.FFmpeg · Linux: apt install ffmpeg");
const fp = versao("ffprobe");
item(!!fp, "FFprobe", fp?.replace(/ Copyright.*/, ""), "vem junto com o FFmpeg");

// Plugin HyperFrames instalado (cache de plugins do Claude Code)
const cache = join(homedir(), ".claude", "plugins");
let hf = false;
const procura = (dir, prof = 0) => {
  if (hf || prof > 5 || !existsSync(dir)) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (e.name === "hyperframes" && existsSync(join(dir, e.name, "scripts", "plugin-cli.mjs"))) { hf = true; return; }
    procura(join(dir, e.name), prof + 1);
  }
};
procura(cache);
item(hf, "Plugin HyperFrames", hf ? "instalado" : "não encontrado", "claude plugin install hyperframes@lorenzo-skills --scope user");

// Opcional: voz local (Kokoro) em português
let kokoro = false;
for (const py of ["python3", "python"]) {
  try { execFileSync(py, ["-c", "import kokoro_onnx, soundfile"], { stdio: "ignore" }); kokoro = true; break; } catch {}
}
linhas.push(`${kokoro ? "✅" : "⚪"} Voz local Kokoro (opcional)${kokoro ? " — instalada" : " — não instalada\n   → só se for usar a voz local: pip install kokoro-onnx soundfile"}`);

// Opcional: ferramentas do studio-motion-pro
const temPy = (mod) => ["python3", "python"].some((py) => { try { execFileSync(py, ["-c", `import ${mod}`], { stdio: "ignore" }); return true; } catch { return false; } });
const prof = temPy("onnxruntime, cv2, numpy");
linhas.push(`${prof ? "✅" : "⚪"} Profundidade 2.5D (opcional)${prof ? " — pronta" : " — não instalada\n   → só para o profundidade.py: pip install onnxruntime opencv-python-headless numpy"}`);
let pw = false;
try { execFileSync("node", ["-e", "require('playwright')"], { stdio: "ignore", cwd: process.cwd() }); pw = true; } catch {}
linhas.push(`${pw ? "✅" : "⚪"} Playwright (opcional)${pw ? " — instalado" : " — não encontrado nesta pasta\n   → só para o capturar-marca.mjs: npm i -D playwright && npx playwright install chromium"}`);

console.log(linhas.join("\n"));
console.log(falhas ? `\n${falhas} item(ns) para resolver antes do render.` : "\nTudo pronto.");
process.exit(falhas ? 1 : 0);
