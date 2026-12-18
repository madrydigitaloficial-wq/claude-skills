#!/usr/bin/env node
// Cria a pasta de um vídeo do Studio: studio/videos/AAAA-MM-DD-<slug>/
// Uso: node novo-video.mjs "<assunto>" [--raiz <pasta>] [--duracao 45] [--redes instagram,tiktok,youtube]
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args.splice(i, 2)[1] : def;
};
const raiz = resolve(opt("raiz", process.cwd()));
const duracao = Number(opt("duracao", "45"));
const redes = opt("redes", "instagram,tiktok,youtube");
const assunto = args.join(" ").trim();
if (!assunto) {
  console.error('Uso: node novo-video.mjs "<assunto>" [--raiz <pasta>] [--duracao 45] [--redes instagram,tiktok,youtube]');
  process.exit(1);
}

const slug = assunto
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  .split("-").slice(0, 6).join("-") || "video";
const d = new Date();
const hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

let pasta = join(raiz, "studio", "videos", `${hoje}-${slug}`);
for (let n = 2; existsSync(pasta); n++) pasta = join(raiz, "studio", "videos", `${hoje}-${slug}-${n}`);

for (const sub of ["projeto", "entregas"]) mkdirSync(join(pasta, sub), { recursive: true });

const temMarca = existsSync(join(raiz, "studio", "marca.md"));
writeFileSync(join(pasta, "briefing.md"), `# Briefing

- **Assunto:** ${assunto}
- **Público:** ${temMarca ? "ver studio/marca.md" : "<preencher>"}
- **Objetivo:** <leads | seguidores | salvar | venda | compartilhar>
- **CTA:** ${temMarca ? "CTA padrão de studio/marca.md" : "<preencher>"}
- **Duração alvo:** ${duracao} s
- **Redes:** ${redes}
- **Estilo:** ${temMarca ? "estilo_base de studio/marca.md" : "o diretor de arte escolhe"}
- **Fatos e fontes:** <links ou "nenhum número no roteiro">
- **Modo:** guiado
`);

console.log(pasta);
