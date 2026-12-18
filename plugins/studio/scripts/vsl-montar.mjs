#!/usr/bin/env node
// Monta um projeto HyperFrames no modelo de edição "VSL Noir" a partir de um roteiro de beats.
// Uso: node vsl-montar.mjs <beats.json> <pasta-do-projeto>
//
// beats.json (todos os tempos em segundos, no relógio da narração):
// {
//   "duracao": 60,                                   // opcional; padrão = fim do último beat
//   "aroll": "assets/aroll.mp4",                     // vídeo da pessoa falando (com o áudio da fala)
//   "narracao": "assets/voice/narracao.wav",         // use quando a voz NÃO está no aroll
//   "musica": { "src": "assets/music.mp3", "volume": 0.12 },
//   "palavras": "assets/voice/palavras.json",        // [{text,start,end}] tempos de cada palavra
//   "paleta": { ... },                               // opcional, sobrescreve PALETA abaixo
//   "enquadre": { "escala": 1.25, "topo": 0 },        // opcional, para A-roll quadrado ou horizontal
//   "beats": [
//     { "tipo": "rosto",  "inicio": 0, "fim": 3.2, "zoom": 1.0,
//       "pill": { "icone": "✦", "texto": "Feito com esta *tecnologia*", "check": 2.6 } },
//     { "tipo": "titulo", "inicio": 3.2, "fim": 6, "linha": "ou seja,", "destaque": "dor de cabeça", "abaixo": "" },
//     { "tipo": "cards",  "inicio": 6, "fim": 12, "linha": "até aqui", "destaque": "dor de cabeça",
//       "itens": [ { "icone": "▶", "texto": "Vários editores de *vídeo*", "chip": "dor de cabeça", "em": 7.1 } ] },
//     { "tipo": "numero", "inicio": 12, "fim": 15, "linha": "tudo isso roda por", "valor": "R$ 0,70", "abaixo": "uns setenta centavos" },
//     { "tipo": "chat",   "inicio": 15, "fim": 21, "nome": "Estrategista", "estado": "online",
//       "mensagens": [ { "de": "eu", "texto": "Quanto custou cada peça?", "em": 15.4 }, { "de": "ia", "texto": "O pesquisador: R$ 0,07", "em": 16.2 } ] },
//     { "tipo": "caminhos", "inicio": 21, "fim": 27, "linha": "sempre existiram", "destaque": "três caminhos",
//       "opcoes": [ { "nome": "Contratar", "em": 22 }, { "nome": "Aprender", "em": 23.5 }, { "nome": "Pronto", "em": 25 } ], "escolhido": 3 },
//     { "tipo": "oferta", "inicio": 27, "fim": 33, "selo": "PREÇO DE HOJE", "titulo": "Promocional",
//       "sub": "ESTÁ NO BOTÃO ABAIXO", "botao": "QUERO MEU ACESSO", "em": 28 }
//   ]
// }
// Texto entre *asteriscos* sai na cor de destaque. Uma palavra do título entra quando é dita
// (procura nas palavras do beat); sem tempo achado, entra 0,15 s depois da anterior.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const [arqBeats, pastaProj] = process.argv.slice(2);
if (!arqBeats || !pastaProj) {
  console.error("Uso: node vsl-montar.mjs <beats.json> <pasta-do-projeto>");
  process.exit(2);
}
const cfg = JSON.parse(readFileSync(arqBeats, "utf8"));
const proj = resolve(pastaProj);
mkdirSync(join(proj, "compositions"), { recursive: true });

const PALETA = {
  fundo: "#030201", brilho: "#3A1D07", texto: "#F4F0EA", cinza: "#A39B93", apagado: "#5E5853",
  destaqueA: "#F8AA52", destaqueB: "#C9651C", card: "#13110F", borda: "rgba(255,255,255,0.08)",
  icone: "#2A2622", iconeAtivoA: "#FCA33E", iconeAtivoB: "#E2691A", vermelho: "#FF4D3D",
  ...(cfg.paleta || {}),
};
const P = PALETA;
const W = 1080, H = 1920, FPS = 30;
const beats = cfg.beats || [];
const duracao = cfg.duracao || Math.max(...beats.map((b) => b.fim));
let palavras = [];
if (cfg.palavras && existsSync(join(proj, cfg.palavras))) palavras = JSON.parse(readFileSync(join(proj, cfg.palavras), "utf8"));

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const fx = (n) => Number(n.toFixed(3));
// "texto com *destaque*" -> [{w, hi}]
const tokens = (txt) => {
  const out = [];
  let hi = false;
  for (const parte of String(txt || "").split(/(\*)/)) {
    if (parte === "*") { hi = !hi; continue; }
    for (const w of parte.split(/\s+/).filter(Boolean)) out.push({ w, hi });
  }
  return out;
};
// tempos locais de entrada de cada token, casando com as palavras faladas no beat
function tempos(toks, b, desde) {
  const faladas = palavras.filter((p) => p.start >= b.inicio - 0.3 && p.start < b.fim);
  let j = 0, ultimo = desde;
  return toks.map((t) => {
    const alvo = norm(t.w);
    let achou = null;
    for (let k = j; k < Math.min(faladas.length, j + 6); k++) {
      if (norm(faladas[k].text) === alvo) { achou = faladas[k]; j = k + 1; break; }
    }
    const loc = achou ? Math.max(0.05, achou.start - b.inicio) : ultimo + 0.15;
    ultimo = Math.max(loc, ultimo + 0.06);
    return fx(ultimo);
  });
}

const CSS_BASE = `
  #root { position: absolute; inset: 0; overflow: hidden; font-family: "Inter", sans-serif; color: ${P.texto}; }
  .fundo { position: absolute; inset: -4%; background:
      radial-gradient(ellipse 62% 36% at 50% 36%, ${P.brilho} 0%, rgba(0,0,0,0) 100%),
      radial-gradient(ellipse 90% 60% at 50% 45%, #0B0604 0%, ${P.fundo} 80%); }
  .grade { position: absolute; left: 0; right: 0; bottom: 0; height: 38%; opacity: 0.22;
      background-image: radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1.4px); background-size: 34px 34px;
      -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0)); mask-image: linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0)); }
  .palco { position: absolute; inset: 0; }
  .linha { position: absolute; left: 120px; width: 768px; text-align: center; font-size: 34px; font-weight: 500; color: ${P.cinza}; }
  .dest { position: absolute; left: 100px; width: 808px; text-align: center; font-size: 92px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.02; }
  .w { display: inline-block; margin: 0 0.12em; will-change: transform, filter, opacity; }
  .hi { background: linear-gradient(180deg, ${P.destaqueA}, ${P.destaqueB}); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .dest .w:not(.hi) { color: ${P.texto}; }
  .card { position: absolute; left: 120px; width: 660px; border-radius: 22px; background: ${P.card}; border: 1.5px solid ${P.borda};
      box-shadow: 0 30px 60px rgba(0,0,0,0.55); padding: 26px 30px; display: flex; align-items: center; gap: 26px; }
  .ic { width: 76px; height: 76px; flex: 0 0 76px; border-radius: 18px; background: ${P.icone}; display: flex; align-items: center; justify-content: center;
      font-size: 36px; color: rgba(255,255,255,0.55); position: relative; overflow: hidden; }
  .ic .on { position: absolute; inset: 0; border-radius: 18px; background: linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); opacity: 0;
      display: flex; align-items: center; justify-content: center; color: #fff; }
  .ct { font-size: 38px; font-weight: 600; line-height: 1.15; }
  .chip { display: inline-flex; align-items: center; gap: 10px; margin-top: 10px; padding: 5px 14px; border-radius: 999px;
      border: 1.5px solid rgba(248,170,82,0.35); background: rgba(248,170,82,0.08); font-size: 28px; color: ${P.cinza}; }
  .chip::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: ${P.destaqueA}; }
  .kw { color: ${P.destaqueA}; }
`;

const pedaco = (toks, cls, ids) => toks.map((t, i) => `<span id="${ids}${i}" class="w${t.hi || cls === "hi" ? " hi" : ""}">${esc(t.w)}</span>`).join(" ");
const rich = (txt) => esc(txt).replace(/\*([^*]+)\*/g, '<span class="kw">$1</span>');

// entrada padrão: desfoque -> nítido
const entra = (sel, t, extra = "") => `tl.fromTo("${sel}", { opacity: 0, y: 10, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.24, ease: "power2.out"${extra} }, ${fx(t)});`;

function cenaGrafica(id, b, corpo, js, extraCss = "") {
  const d = fx(b.fim - b.inicio);
  return `<template>
  <style>${CSS_BASE}${extraCss}</style>
  <div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
    <div class="fundo" data-layout-allow-overflow></div><div class="grade"></div>
    <div id="${id}-palco" class="palco clip" data-layout-allow-overflow data-start="0" data-duration="${d}">
${corpo}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#${id}-palco", { scale: 1 }, { scale: 1.035, duration: ${d}, ease: "none" }, 0);
${js.map((l) => "    " + l).join("\n")}
    tl.to("#${id}-palco", { opacity: 0, filter: "blur(8px)", duration: 0.14, ease: "power2.in" }, ${fx(Math.max(0, d - 0.14))});
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
}

function titulo(id, b, topo = 520) {
  const corpo = [], js = [];
  let y = topo;
  if (b.linha) {
    const tk = tokens(b.linha), tt = tempos(tk, b, 0);
    corpo.push(`      <div class="linha" style="top:${y}px">${pedaco(tk, "", `${id}-l`)}</div>`);
    tk.forEach((_, i) => js.push(entra(`#${id}-l${i}`, tt[i])));
    y += 52;
  }
  if (b.destaque) {
    const tk = tokens(b.destaque), tt = tempos(tk, b, js.length ? 0.2 : 0);
    corpo.push(`      <div class="dest" style="top:${y}px">${pedaco(tk, "hi", `${id}-d`)}</div>`);
    tk.forEach((_, i) => js.push(entra(`#${id}-d${i}`, tt[i], ", scale: 1")));
    y += 104 * Math.ceil(b.destaque.length / 16);
  }
  if (b.abaixo) {
    const tk = tokens(b.abaixo), tt = tempos(tk, b, 0.4);
    corpo.push(`      <div class="linha" style="top:${y + 10}px; color:${P.texto}; font-size:38px">${pedaco(tk, "", `${id}-a`)}</div>`);
    tk.forEach((_, i) => js.push(entra(`#${id}-a${i}`, tt[i])));
    y += 70;
  }
  return { corpo, js, y };
}

const cenas = {
  titulo(id, b) {
    const t = titulo(id, b, 760);
    return cenaGrafica(id, b, t.corpo.join("\n"), t.js);
  },
  cards(id, b) {
    // centraliza o bloco (título + cards) perto de y=860, sem subir acima de 300
    const hTit = (b.linha ? 52 : 0) + (b.destaque ? 104 * Math.ceil(b.destaque.length / 16) : 0) + (b.abaixo ? 70 : 0);
    const hCards = (b.itens || []).reduce((s, it) => s + (it.chip ? 168 : 128), 0);
    const topo = Math.max(300, Math.round(860 - (hTit + 40 + hCards) / 2));
    const t = titulo(id, b, topo);
    let y = t.y + 40;
    // "passo": { "atual": 2, "total": 3 } desenha barras de progresso acima do título
    if (b.passo) {
      const n = b.passo.total || 3, at = b.passo.atual || 1, bw = 96, gap = 14, x0 = Math.round((W - (n * bw + (n - 1) * gap)) / 2);
      for (let k = 1; k <= n; k++) {
        const cor = k < at ? `linear-gradient(90deg, ${P.iconeAtivoA}, ${P.iconeAtivoB})` : "rgba(255,255,255,0.10)";
        t.corpo.push(`      <div style="position:absolute; left:${x0 + (k - 1) * (bw + gap)}px; top:${topo - 64}px; width:${bw}px; height:8px; border-radius:4px; background:${cor}; opacity:${k < at ? 0.55 : 1}">${k === at ? `<div id="${id}-pp" style="position:absolute; inset:0; border-radius:4px; background:linear-gradient(90deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); transform-origin:left center"></div>` : ""}</div>`);
      }
      t.js.push(`tl.fromTo("#${id}-pp", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, 0.08);`);
    }
    (b.itens || []).forEach((it, i) => {
      const em = fx((it.em ?? b.inicio + 0.6 + i * 0.9) - b.inicio);
      t.corpo.push(`      <div id="${id}-c${i}" class="card" style="top:${y}px">
        <div class="ic">${esc(it.icone || "•")}<div id="${id}-c${i}on" class="on">${esc(it.icone || "•")}</div></div>
        <div><div class="ct">${rich(it.texto)}</div>${it.chip ? `<div class="chip">${esc(it.chip)}</div>` : ""}</div>
      </div>`);
      t.js.push(`tl.fromTo("#${id}-c${i}", { opacity: 0, y: 34, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.34, ease: "power3.out" }, ${em});`);
      t.js.push(`tl.fromTo("#${id}-c${i}on", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" }, ${fx(em + 0.25)});`);
      y += it.chip ? 168 : 128;
    });
    return cenaGrafica(id, b, t.corpo.join("\n"), t.js);
  },
  numero(id, b) {
    const t = titulo(id, { ...b, destaque: "", abaixo: "" }, 600);
    const v = String(b.valor);
    const m = v.match(/^(.*?)(\d[\d.,]*)(.*)$/);
    t.corpo.push(`      <div id="${id}-n" class="dest hi" style="top:${t.y + 10}px; left:120px; width:768px; font-size:150px; letter-spacing:-0.05em"><span id="${id}-nv">${esc(v)}</span></div>`);
    const em = fx((b.em ?? b.inicio + 0.3) - b.inicio);
    t.js.push(`tl.fromTo("#${id}-n", { opacity: 0, scale: 0.86, filter: "blur(16px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.4, ease: "power3.out" }, ${em});`);
    if (m && !/[.,]\d{3}/.test(m[2]) && Number(m[2].replace(",", ".")) >= 10 && Number.isInteger(Number(m[2]))) {
      const alvo = Number(m[2]);
      t.js.push(`const ${id.replace(/-/g, "_")}o = { v: 0 }; tl.to(${id.replace(/-/g, "_")}o, { v: ${alvo}, duration: 0.9, ease: "power2.out", onUpdate: () => { document.querySelector("#${id}-nv").textContent = ${JSON.stringify(m[1])} + Math.round(${id.replace(/-/g, "_")}o.v) + ${JSON.stringify(m[3])}; } }, ${em});`);
    }
    if (b.abaixo) {
      const tk = tokens(b.abaixo), tt = tempos(tk, b, em + 0.4);
      t.corpo.push(`      <div class="linha" style="top:${t.y + 240}px; color:${P.texto}; font-size:40px; font-weight:600">${pedaco(tk, "", `${id}-s`)}</div>`);
      tk.forEach((_, i) => t.js.push(entra(`#${id}-s${i}`, tt[i])));
    }
    return cenaGrafica(id, b, t.corpo.join("\n"), t.js);
  },
  chat(id, b) {
    const corpo = [], js = [];
    corpo.push(`      <div id="${id}-win" style="position:absolute; left:120px; top:300px; width:768px; height:940px; border-radius:34px; background:${P.card}; border:1.5px solid ${P.borda}; box-shadow:0 40px 80px rgba(0,0,0,0.6)">
        <div style="position:absolute; left:0; right:0; top:34px; text-align:center; font-size:30px; font-weight:600"><span style="color:${P.destaqueA}">✳</span> ${esc(b.nome || "Claude")} <span style="color:${P.cinza}; font-weight:500; font-size:28px">${esc(b.estado || "")}</span></div>
        <div style="position:absolute; left:34px; right:34px; top:100px; height:1px; background:${P.borda}"></div>
      </div>`);
    js.push(`tl.fromTo("#${id}-win", { opacity: 0, y: 40, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.36, ease: "power3.out" }, 0.05);`);
    let y = 470;
    (b.mensagens || []).forEach((m, i) => {
      const eu = m.de === "eu";
      const em = fx((m.em ?? b.inicio + 0.5 + i) - b.inicio);
      const linhas = Math.ceil(String(m.texto).length / 34);
      corpo.push(`      <div id="${id}-m${i}" style="position:absolute; ${eu ? "right:300px" : "left:150px"}; top:${y}px; max-width:560px; padding:20px 26px; border-radius:22px; font-size:30px; line-height:1.3;
        ${eu ? `background:linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); color:#1A0E04; font-weight:600` : `background:#1E1B18; color:${P.texto}; border:1.5px solid ${P.borda}`}">${rich(m.texto)}</div>`);
      js.push(`tl.fromTo("#${id}-m${i}", { opacity: 0, y: 18, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.28, ease: "power2.out" }, ${em});`);
      y += 60 + linhas * 40 + 26;
    });
    return cenaGrafica(id, b, corpo.join("\n"), js);
  },
  caminhos(id, b) {
    const t = titulo(id, b, 420);
    const ops = b.opcoes || [];
    const y = t.y + 80;
    ops.forEach((o, i) => {
      const x = 120 + i * 264, em = fx((o.em ?? b.inicio + 0.8 + i) - b.inicio);
      const esc_ = b.escolhido === i + 1;
      t.corpo.push(`      <div id="${id}-o${i}" style="position:absolute; left:${x}px; top:${y}px; width:240px; height:330px; border-radius:22px; background:${P.card}; border:1.5px solid ${P.borda}; overflow:hidden">
        <div style="position:absolute; right:18px; top:6px; font-size:120px; font-weight:800; color:rgba(255,255,255,0.06)">${i + 1}</div>
        <div id="${id}-q${i}" style="position:absolute; left:24px; bottom:24px; font-size:64px; font-weight:700; color:${P.apagado}">?</div>
        <div id="${id}-t${i}" style="position:absolute; left:24px; bottom:26px; font-size:34px; font-weight:700; opacity:0">${esc(o.nome)}<div style="font-size:28px; color:${P.cinza}; letter-spacing:0.08em; margin-top:4px">${esc(b.rotulo || "CAMINHO")} ${i + 1}</div></div>
        ${esc_ ? `<div id="${id}-g${i}" style="position:absolute; inset:0; border-radius:22px; border:2px solid ${P.destaqueA}; box-shadow: inset 0 0 50px rgba(248,170,82,0.25); opacity:0"></div>` : ""}
      </div>`);
      t.js.push(`tl.fromTo("#${id}-o${i}", { opacity: 0, y: 30, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }, ${fx(Math.max(0.1, 0.2 + i * 0.12))});`);
      t.js.push(`tl.to("#${id}-q${i}", { opacity: 0, duration: 0.12 }, ${em});`);
      t.js.push(`tl.fromTo("#${id}-t${i}", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25, ease: "power2.out" }, ${em});`);
      if (esc_) t.js.push(`tl.fromTo("#${id}-g${i}", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${fx(em + 0.1)});`);
    });
    return cenaGrafica(id, b, t.corpo.join("\n"), t.js);
  },
  oferta(id, b) {
    const em = fx((b.em ?? b.inicio + 0.3) - b.inicio);
    const corpo = `      <div id="${id}-box" style="position:absolute; left:120px; top:580px; width:768px; height:600px; border-radius:30px; background:${P.card}; border:1.5px solid ${P.borda}; box-shadow:0 40px 90px rgba(0,0,0,0.6); text-align:center">
        <div style="margin:56px auto 0; display:inline-flex; align-items:center; gap:10px; padding:8px 20px; border-radius:999px; border:1.5px solid rgba(255,77,61,0.5); font-size:28px; font-weight:700; letter-spacing:0.1em"><span style="width:10px;height:10px;border-radius:50%;background:${P.vermelho}"></span>${esc(b.selo || "PREÇO DE HOJE")}</div>
        <div id="${id}-tt" class="hi" style="font-size:80px; font-weight:800; letter-spacing:-0.04em; margin-top:34px">${esc(b.titulo || "")}</div>
        <div style="font-size:28px; color:${P.cinza}; letter-spacing:0.1em; margin-top:8px">${esc(b.sub || "")}</div>
        <div id="${id}-bt" style="margin:46px auto 0; width:540px; padding:28px 0; border-radius:18px; background:linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); color:#1A0E04; font-size:34px; font-weight:800; letter-spacing:0.06em; box-shadow:0 18px 40px rgba(226,105,26,0.45)">${esc(b.botao || "QUERO MEU ACESSO")} →</div>
        <div id="${id}-sf" style="font-size:54px; color:${P.destaqueA}; margin-top:26px">↓</div>
      </div>`;
    const js = [
      `tl.fromTo("#${id}-box", { opacity: 0, y: 40, filter: "blur(16px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.4, ease: "power3.out" }, ${em});`,
      `tl.fromTo("#${id}-tt", { opacity: 0, filter: "blur(18px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.45, ease: "power2.out" }, ${fx(em + 0.25)});`,
      `tl.fromTo("#${id}-bt", { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, ${fx(em + 0.5)});`,
    ];
    const d = b.fim - b.inicio;
    for (let t = em + 1; t < d - 0.9; t += 0.8) {
      js.push(`tl.to("#${id}-sf", { y: 16, duration: 0.4, ease: "sine.inOut" }, ${fx(t)});`);
      js.push(`tl.to("#${id}-sf", { y: 0, duration: 0.4, ease: "sine.inOut" }, ${fx(t + 0.4)});`);
    }
    return cenaGrafica(id, b, corpo, js);
  },
};

// ---------- monta ----------
const hosts = [], arquivos = [];
const rostos = beats.filter((b) => b.tipo === "rosto");
beats.forEach((b, i) => {
  if (b.tipo === "rosto") return;
  const id = `b${String(i + 1).padStart(2, "0")}`;
  const f = cenas[b.tipo];
  if (!f) throw new Error(`tipo de beat desconhecido: ${b.tipo}`);
  writeFileSync(join(proj, "compositions", `${id}.html`), f(id, b));
  arquivos.push(`${id}.html`);
  hosts.push(`      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${fx(b.inicio)}" data-duration="${fx(b.fim - b.inicio)}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`);
});

// legendas + pílula só nos trechos de rosto
const grupos = [];
for (const r of rostos) {
  const ws = palavras.filter((p) => p.start >= r.inicio && p.start < r.fim);
  let cur = [];
  ws.forEach((w, k) => {
    cur.push(w);
    const txt = cur.map((c) => c.text).join(" ");
    if (cur.length === 3 || txt.length > 14 || /[.,!?;:]$/.test(w.text) || k === ws.length - 1) { grupos.push({ ws: cur, fim: r.fim }); cur = []; }
  });
}
const legHtml = [], legJs = [];
grupos.forEach((g, i) => {
  const ini = fx(Math.max(0, g.ws[0].start - 0.03));
  const prox = grupos[i + 1]?.ws[0].start ?? Infinity;
  const fim = fx(Math.min(g.ws[g.ws.length - 1].end + 0.25, prox - 0.02, g.fim));
  legHtml.push(`    <div id="lg${i}" class="lg">${g.ws.map((w, k) => `<span id="lg${i}w${k}" class="w">${esc(w.text)}</span>`).join(" ")}</div>`);
  legJs.push(`tl.set("#lg${i}", { visibility: "visible", opacity: 1 }, ${ini});`);
  g.ws.forEach((w, k) => legJs.push(`tl.fromTo("#lg${i}w${k}", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.14, ease: "power2.out" }, ${fx(Math.max(ini, w.start - 0.02))});`));
  legJs.push(`tl.set("#lg${i}", { opacity: 0, visibility: "hidden" }, ${fim});`);
});
const pills = [], pillJs = [];
rostos.forEach((r, i) => {
  if (!r.pill) return;
  const d = fx(r.fim - r.inicio);
  pills.push(`    <div id="pl${i}" class="pill clip" data-start="${fx(r.inicio)}" data-duration="${d}"><div class="pic">${esc(r.pill.icone || "✦")}</div><div class="ptx">${rich(r.pill.texto)}</div><div class="pck"><div id="pl${i}k" class="pok">✓</div></div></div>`);
  pillJs.push(`tl.fromTo("#pl${i}", { opacity: 0, y: 24, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }, ${fx(r.inicio + 0.15)});`);
  if (r.pill.check) pillJs.push(`tl.fromTo("#pl${i}k", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2.5)" }, ${fx(r.pill.check)});`);
});
writeFileSync(join(proj, "compositions", "legendas.html"), `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Inter", sans-serif; }
    .lg { position: absolute; left: 120px; width: 660px; top: 1010px; text-align: center; font-size: 50px; font-weight: 700; color: #fff;
      text-shadow: 0 3px 14px rgba(0,0,0,0.65); opacity: 0; visibility: hidden; letter-spacing: -0.01em; }
    .w { display: inline-block; }
    .pill { position: absolute; left: 120px; width: 660px; top: 1120px; height: 96px; border-radius: 48px; display: flex; align-items: center; gap: 22px; padding: 0 22px;
      background: rgba(30,28,26,0.72); border: 1.5px solid rgba(255,255,255,0.10); backdrop-filter: blur(14px); color: #fff; font-size: 32px; font-weight: 500; }
    .pic { width: 58px; height: 58px; border-radius: 14px; background: linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); display: flex; align-items: center; justify-content: center; font-size: 28px; }
    .ptx { flex: 1; } .kw { color: ${P.destaqueA}; }
    .pck { width: 46px; height: 46px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.25); position: relative; }
    .pok { position: absolute; inset: -2px; border-radius: 50%; background: linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); color: #1A0E04; font-weight: 900; font-size: 26px; display: flex; align-items: center; justify-content: center; opacity: 0; }
  </style>
  <div id="root" data-composition-id="legendas" data-width="${W}" data-height="${H}">
${pills.join("\n")}
${legHtml.join("\n")}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${[...pillJs, ...legJs].map((l) => "    " + l).join("\n")}
    window.__timelines["legendas"] = tl;
  </script>
</template>
`);

// A-roll: um <video> por trecho de rosto, com punch-in alternado 1.0 / 1.12 (ou o zoom pedido)
const aroll = [], arollJs = [];
// "enquadre": { "escala": 1.25, "topo": 0 } para gravação quadrada/horizontal: o vídeo ocupa a largura
// vezes a escala, encostado no topo, e some num degradê embaixo (em vez de um zoom de 1,78x no rosto).
const enq = cfg.enquadre;
const estiloVideo = enq ? (() => {
  const lado = Math.round(W * (enq.escala ?? 1.25)), alt = Math.round(lado / (enq.proporcao ?? 1));
  const mask = "linear-gradient(to bottom, #000 0%, #000 74%, rgba(0,0,0,0) 100%)";
  return ` style="inset:auto; left:${Math.round((W - lado) / 2)}px; top:${enq.topo ?? 0}px; width:${lado}px; height:${alt}px; -webkit-mask-image:${mask}; mask-image:${mask}"`;
})() : "";
rostos.forEach((r, i) => {
  if (!cfg.aroll) return;
  const d = fx(r.fim - r.inicio);
  const z = r.zoom ?? (i % 2 ? 1.12 : 1.0);
  aroll.push(`      <div id="ar${i}w" class="arw"><video id="ar${i}" src="${esc(cfg.aroll)}"${estiloVideo} class="clip" data-start="${fx(r.inicio)}" data-duration="${d}" data-media-start="${fx(r.inicio)}" data-track-index="0" muted playsinline></video></div>`);
  arollJs.push(`tl.fromTo("#ar${i}w", { scale: ${z} }, { scale: ${fx(z + 0.025)}, duration: ${d}, ease: "none" }, ${fx(r.inicio)});`);
});
const temVozNoAroll = cfg.aroll && !cfg.narracao;
const audios = [];
const durMidia = (f) => { const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(proj, f)], { encoding: "utf8" }); const v = Number(r.stdout); return v > 0 ? Math.min(v, duracao) : duracao; };
if (cfg.narracao) audios.push(`      <audio id="voz" src="${esc(cfg.narracao)}" class="clip" data-start="0" data-duration="${fx(durMidia(cfg.narracao))}" data-track-index="5"></audio>`);
if (temVozNoAroll) audios.push(`      <audio id="voz" src="${esc(cfg.aroll)}" class="clip" data-start="0" data-duration="${fx(duracao)}" data-track-index="5"></audio>`);
if (cfg.musica?.src) audios.push(`      <audio id="musica" src="${esc(cfg.musica.src)}" class="clip" data-start="0" data-duration="${fx(duracao)}" data-volume="${cfg.musica.volume ?? 0.12}" data-fade-in="1" data-fade-out="2" data-track-index="6"></audio>`);

writeFileSync(join(proj, "index.html"), `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${P.fundo}; }
      #root { position: relative; width: 100%; height: 100%; overflow: hidden; }
      .arw { position: absolute; inset: 0; overflow: hidden; z-index: 0; }
      .arw video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      #sombra { position: absolute; left: 0; right: 0; bottom: 0; height: 42%; z-index: 1;
        background: linear-gradient(to top, rgba(3,2,1,0.96) 0%, rgba(3,2,1,0.7) 35%, rgba(3,2,1,0) 100%); }
      #legendas { z-index: 4; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${fx(duracao)}" data-width="${W}" data-height="${H}" data-fps="${FPS}">
${aroll.join("\n")}
      <div id="sombra" class="clip" data-start="0" data-duration="${fx(duracao)}" data-track-index="2" data-track-kind="graphics"></div>
${hosts.join("\n")}
      <div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="${fx(duracao)}" data-track-index="3" data-track-kind="captions" data-width="${W}" data-height="${H}"></div>
${audios.join("\n")}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${arollJs.map((l) => "      " + l).join("\n")}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log(`${beats.length} beats → ${arquivos.length} cenas gráficas, ${rostos.length} trechos de rosto, ${grupos.length} grupos de legenda · ${duracao}s · ${proj}`);
