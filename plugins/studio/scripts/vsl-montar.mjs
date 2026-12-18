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
// efeitos sonoros: as cenas empurram {nome, t (absoluto), vol}; no fim viram <audio> (biblioteca de efeitos do HyperFrames)
const sfx = [];
const som = (nome, t, vol = 0.3) => { if (cfg.sfx !== false && t >= 0) sfx.push({ nome, t: fx(t), vol }); };
// destaque: palavras da legenda do rosto que saem em laranja
const chaveLeg = new Set((cfg.destaquesLegenda || []).map((w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));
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
  .palco { position: absolute; inset: 0; perspective: 1400px; }
  .cam { position: absolute; inset: 0; transform-style: preserve-3d; }
  .brilhoT { position: absolute; left: 140px; width: 800px; height: 260px; border-radius: 50%;
      background: radial-gradient(closest-side, rgba(248,150,60,0.42), rgba(248,150,60,0) 100%); filter: blur(20px); opacity: 0; }
  .sub { position: absolute; height: 8px; border-radius: 4px; background: linear-gradient(90deg, ${P.iconeAtivoA}, ${P.iconeAtivoB});
      box-shadow: 0 0 24px rgba(248,150,60,0.7); transform-origin: left center; transform: scaleX(0); }
  .shine { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; }
  .shine i { position: absolute; top: -20%; bottom: -20%; width: 34%; left: 0; display: block;
      background: linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,226,190,0.25) 50%, rgba(255,255,255,0) 100%); }
  .anel { position: absolute; inset: -6px; border-radius: 22px; border: 3px solid ${P.destaqueA}; opacity: 0; }
  .dots { position: absolute; display: flex; gap: 10px; padding: 22px 26px; border-radius: 22px; background: #1E1B18; border: 1.5px solid ${P.borda}; opacity: 0; }
  .dots i { width: 12px; height: 12px; border-radius: 50%; background: ${P.cinza}; display: block; }
  .faisca { position: absolute; width: 10px; height: 10px; border-radius: 50%; background: ${P.iconeAtivoA}; box-shadow: 0 0 14px ${P.iconeAtivoA}; opacity: 0; }
  .linha { position: absolute; left: 120px; width: 768px; text-align: center; font-size: 34px; font-weight: 500; color: ${P.cinza}; }
  .dest { position: absolute; left: 100px; width: 808px; text-align: center; font-size: 92px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.02; }
  .w { display: inline-block; margin: 0 0.12em; will-change: transform, filter, opacity; }
  .hi { background: linear-gradient(100deg, ${P.destaqueB} 0%, ${P.destaqueA} 30%, #FFE3BF 45%, ${P.destaqueA} 60%, ${P.destaqueB} 100%);
      background-size: 260% 100%; background-position: 100% 0; -webkit-background-clip: text; background-clip: text; color: transparent;
      filter: drop-shadow(0 0 18px rgba(248,140,50,0.35)); }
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
const entra = (sel, t, extra = "") => `tl.fromTo("${sel}", { opacity: 0, y: 26, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: "power3.out"${extra} }, ${fx(t)});`;
const estoura = (sel, t) => `tl.fromTo("${sel}", { opacity: 0, y: 60, scale: 0.4, rotationX: -70, filter: "blur(16px)" }, { opacity: 1, y: 0, scale: 1, rotationX: 0, filter: "blur(0px)", duration: 0.46, ease: "back.out(1.7)" }, ${fx(t)});`;

const lado = (id) => (Number(id.replace(/\D/g, "")) % 2 ? 1 : -1);
function cenaGrafica(id, b, corpo, js, extraCss = "") {
  const d = fx(b.fim - b.inicio);
  return `<template>
  <style>${CSS_BASE}${extraCss}</style>
  <div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
    <div id="${id}-palco" class="palco clip" data-layout-allow-overflow data-start="0" data-duration="${d}">
      <div id="${id}-cam" class="cam" data-layout-allow-overflow>
${corpo}
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    // entra com zoom-through, deriva com a câmera e sai com zoom + desfoque
    tl.fromTo("#${id}-palco", { scale: 1.16, opacity: 0, filter: "blur(18px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.38, ease: "expo.out" }, 0);
    tl.fromTo("#${id}-cam", { scale: 1, rotation: ${lado(id) * -0.6}, y: 10 }, { scale: 1.06, rotation: ${lado(id) * 0.6}, y: -10, duration: ${d}, ease: "sine.inOut" }, 0);
${js.map((l) => "    " + l).join("\n")}
    tl.to("#${id}-palco", { opacity: 0, scale: 0.9, filter: "blur(14px)", duration: 0.18, ease: "power2.in" }, ${fx(Math.max(0, d - 0.18))});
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
    const linhas = Math.ceil(b.destaque.length / 16), h = 104 * linhas, fim = tt[tt.length - 1] + 0.3;
    const larg = Math.min(560, 40 + b.destaque.length * 34 / linhas);
    corpo.push(`      <div id="${id}-gl" class="brilhoT" style="top:${y + h / 2 - 130}px"></div>`);
    corpo.push(`      <div class="dest" style="top:${y}px">${pedaco(tk, "hi", `${id}-d`)}</div>`);
    corpo.push(`      <div id="${id}-ul" class="sub" style="top:${y + h + 6}px; left:${Math.round((W - larg) / 2)}px; width:${Math.round(larg)}px"></div>`);
    js.push(`tl.fromTo("#${id}-gl", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, ${fx(tt[0])});`);
    const dCena = b.fim - b.inicio, repGl = Math.floor((dCena - tt[0] - 0.7) / 0.9) - 1;
    if (repGl >= 0) js.push(`tl.to("#${id}-gl", { opacity: 0.55, scale: 1.08, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: ${repGl} }, ${fx(tt[0] + 0.5)});`);
    tk.forEach((_, i) => js.push(estoura(`#${id}-d${i}`, tt[i])));
    const durBrilho = Math.min(1.1, dCena - fim - 0.05);
    if (durBrilho > 0.3) tk.forEach((_, i) => js.push(`tl.fromTo("#${id}-d${i}", { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", duration: ${fx(durBrilho)}, ease: "power1.inOut" }, ${fx(fim)});`));
    js.push(`tl.to("#${id}-ul", { scaleX: 1, duration: 0.45, ease: "expo.out" }, ${fx(fim - 0.1)});`);
    som("whoosh-short", b.inicio + tt[0] - 0.12, 0.22);
    som("impact-bass-1", b.inicio + fim - 0.25, 0.3);
    y += h + 20;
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
      som("click", b.inicio + 0.1, 0.25);
    }
    (b.itens || []).forEach((it, i) => {
      const em = fx((it.em ?? b.inicio + 0.6 + i * 0.9) - b.inicio);
      const sx = i % 2 ? 1 : -1;
      t.corpo.push(`      <div id="${id}-c${i}" class="card" style="top:${y}px">
        <div style="position:relative; flex:0 0 76px"><div id="${id}-c${i}r" class="anel"></div><div id="${id}-c${i}i" class="ic">${esc(it.icone || "•")}<div id="${id}-c${i}on" class="on">${esc(it.icone || "•")}</div></div></div>
        <div><div class="ct">${rich(it.texto)}</div>${it.chip ? `<div class="chip">${esc(it.chip)}</div>` : ""}</div>
        <div class="shine"><i id="${id}-c${i}s"></i></div>
      </div>`);
      t.js.push(`tl.fromTo("#${id}-c${i}", { opacity: 0, x: ${sx * 180}, rotationY: ${sx * -38}, scale: 0.86, filter: "blur(14px)" }, { opacity: 1, x: 0, rotationY: 0, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "back.out(1.4)" }, ${em});`);
      const repF = Math.floor((b.fim - b.inicio - em - 0.5) / 1.3) - 1;
      if (repF >= 0) t.js.push(`tl.to("#${id}-c${i}", { y: ${i % 2 ? 9 : -9}, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: ${repF} }, ${fx(em + 0.5)});`);
      t.js.push(`tl.fromTo("#${id}-c${i}on", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" }, ${fx(em + 0.25)});`);
      t.js.push(`tl.fromTo("#${id}-c${i}i", { scale: 1 }, { scale: 1.22, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1 }, ${fx(em + 0.25)});`);
      const resta = b.fim - b.inicio - em;
      t.js.push(`tl.fromTo("#${id}-c${i}r", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.9, duration: ${fx(Math.max(0.1, Math.min(0.6, resta - 0.3)))}, ease: "power2.out" }, ${fx(em + 0.27)});`);
      if (resta > 1.0) t.js.push(`tl.fromTo("#${id}-c${i}s", { xPercent: -150, skewX: -18 }, { xPercent: 420, skewX: -18, duration: ${fx(Math.min(0.9, resta - 0.4))}, ease: "power2.inOut" }, ${fx(em + 0.35)});`);
      som(i % 2 ? "whoosh-short" : "whoosh", b.inicio + em - 0.06, 0.2);
      som("pop", b.inicio + em + 0.22, 0.32);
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
    js.push(`tl.fromTo("#${id}-win", { opacity: 0, y: 80, rotationX: 28, scale: 0.88, filter: "blur(14px)" }, { opacity: 1, y: 0, rotationX: 0, scale: 1, filter: "blur(0px)", duration: 0.55, ease: "back.out(1.3)" }, 0.05);`);
    let y = 470;
    (b.mensagens || []).forEach((m, i) => {
      const eu = m.de === "eu";
      const em = fx((m.em ?? b.inicio + 0.5 + i) - b.inicio);
      const linhas = Math.ceil(String(m.texto).length / 34);
      corpo.push(`      <div id="${id}-m${i}" style="position:absolute; ${eu ? "right:300px" : "left:150px"}; top:${y}px; max-width:560px; padding:20px 26px; border-radius:22px; font-size:30px; line-height:1.3;
        ${eu ? `background:linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); color:#1A0E04; font-weight:600` : `background:#1E1B18; color:${P.texto}; border:1.5px solid ${P.borda}`}">${rich(m.texto)}</div>`);
      const td = fx(em - 0.55), temDots = td >= 0.3;
      if (temDots) corpo.push(`      <div id="${id}-t${i}" class="dots" style="${eu ? "right:300px" : "left:150px"}; top:${y}px"><i id="${id}-t${i}a"></i><i id="${id}-t${i}b"></i><i id="${id}-t${i}c"></i></div>`);
      if (temDots) {
        js.push(`tl.fromTo("#${id}-t${i}", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.16, ease: "back.out(2)" }, ${td});`);
        ["a", "b", "c"].forEach((k, q) => js.push(`tl.fromTo("#${id}-t${i}${k}", { y: 0 }, { y: -10, duration: 0.07, ease: "sine.inOut", yoyo: true, repeat: 3 }, ${fx(td + 0.05 + q * 0.06)});`));
        js.push(`tl.to("#${id}-t${i}", { opacity: 0, scale: 0.8, duration: 0.08 }, ${fx(em - 0.05)});`);
        som("typing", b.inicio + td, 0.16);
      }
      js.push(`tl.fromTo("#${id}-m${i}", { opacity: 0, scale: 0.6, x: ${eu ? 60 : -60}, filter: "blur(10px)" }, { opacity: 1, scale: 1, x: 0, filter: "blur(0px)", duration: 0.4, ease: "back.out(1.8)" }, ${em});`);
      som(eu ? "pop" : "notification", b.inicio + em, eu ? 0.32 : 0.22);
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
    const faiscas = Array.from({ length: 14 }, (_, k) => `<div id="${id}-f${k}" class="faisca" style="left:${W / 2 - 5}px; top:875px"></div>`).join("");
    const corpo = `      <div id="${id}-aura" class="brilhoT" style="top:620px; height:520px; opacity:0"></div>${faiscas}
      <div id="${id}-box" style="position:absolute; left:120px; top:580px; width:768px; height:600px; border-radius:30px; background:${P.card}; border:1.5px solid ${P.borda}; box-shadow:0 40px 90px rgba(0,0,0,0.6); text-align:center">
        <div style="margin:56px auto 0; display:inline-flex; align-items:center; gap:10px; padding:8px 20px; border-radius:999px; border:1.5px solid rgba(255,77,61,0.5); font-size:28px; font-weight:700; letter-spacing:0.1em"><span style="width:10px;height:10px;border-radius:50%;background:${P.vermelho}"></span>${esc(b.selo || "PREÇO DE HOJE")}</div>
        <div id="${id}-tt" class="hi" style="font-size:80px; font-weight:800; letter-spacing:-0.04em; margin-top:34px">${esc(b.titulo || "")}</div>
        <div style="font-size:28px; color:${P.cinza}; letter-spacing:0.1em; margin-top:8px">${esc(b.sub || "")}</div>
        <div id="${id}-bt" style="margin:46px auto 0; width:540px; padding:28px 0; border-radius:18px; background:linear-gradient(160deg, ${P.iconeAtivoA}, ${P.iconeAtivoB}); color:#1A0E04; font-size:34px; font-weight:800; letter-spacing:0.06em; box-shadow:0 18px 40px rgba(226,105,26,0.45); position:relative; overflow:hidden">${esc(b.botao || "QUERO MEU ACESSO")} →<div class="shine"><i id="${id}-bs"></i></div></div>
        <div id="${id}-sf" style="font-size:54px; color:${P.destaqueA}; margin-top:26px">↓</div>
      </div>`;
    const js = [
      `tl.fromTo("#${id}-box", { opacity: 0, scale: 0.55, rotationX: 35, y: 120, filter: "blur(18px)" }, { opacity: 1, scale: 1, rotationX: 0, y: 0, filter: "blur(0px)", duration: 0.6, ease: "back.out(1.5)" }, ${em});`,
      `tl.fromTo("#${id}-tt", { opacity: 0, scale: 1.6, filter: "blur(18px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, ${fx(em + 0.25)});`,
      `tl.fromTo("#${id}-tt", { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", duration: 1.2, ease: "power1.inOut" }, ${fx(em + 0.7)});`,
      `tl.fromTo("#${id}-bt", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2.4)" }, ${fx(em + 0.5)});`,
      `tl.to("#${id}-bt", { scale: 1.05, duration: 0.45, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(0, Math.floor((b.fim - b.inicio - em - 1.1) / 0.45) - 1)} }, ${fx(em + 1)});`,
      `tl.fromTo("#${id}-bs", { xPercent: -150, skewX: -18 }, { xPercent: 420, skewX: -18, duration: 0.8, ease: "power2.inOut", repeat: ${Math.max(0, Math.floor((b.fim - b.inicio - em - 1.1) / 1.4) - 1)}, repeatDelay: 0.6 }, ${fx(em + 0.9)});`,
      `tl.fromTo("#${id}-aura", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, ${em});`,
      `tl.to("#${id}-aura", { opacity: 0.6, scale: 1.08, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(0, Math.floor((b.fim - b.inicio - em - 0.7) / 0.8) - 1)} }, ${fx(em + 0.6)});`,
    ];
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2, r = 330 + (k % 3) * 70;
      js.push(`tl.fromTo("#${id}-f${k}", { x: 0, y: 0, opacity: 1, scale: 1 }, { x: ${Math.round(Math.cos(ang) * r)}, y: ${Math.round(Math.sin(ang) * r * 0.8)}, opacity: 0, scale: 0.3, duration: 0.9, ease: "expo.out" }, ${fx(em + 0.3)});`);
    }
    som("impact-bass-2", b.inicio + em - 0.35, 0.34);
    som("sparkle", b.inicio + em + 0.3, 0.26);
    som("chime", b.inicio + em + 0.55, 0.22);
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
  const ehChave = (w) => chaveLeg.has(w.text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
  legHtml.push(`    <div id="lg${i}" class="lg">${g.ws.map((w, k) => `<span id="lg${i}w${k}" class="w${ehChave(w) ? " kwl" : ""}">${esc(w.text)}</span>`).join(" ")}</div>`);
  g.ws.forEach((w) => { if (ehChave(w)) som("click-soft", w.start, 0.18); });
  legJs.push(`tl.set("#lg${i}", { visibility: "visible", opacity: 1 }, ${ini});`);
  g.ws.forEach((w, k) => legJs.push(`tl.fromTo("#lg${i}w${k}", { opacity: 0, scale: 1.45, y: 14, filter: "blur(8px)" }, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 0.22, ease: "back.out(2.2)" }, ${fx(Math.max(ini, w.start - 0.02))});`));
  legJs.push(`tl.set("#lg${i}", { opacity: 0, visibility: "hidden" }, ${fim});`);
});
const pills = [], pillJs = [];
rostos.forEach((r, i) => {
  if (!r.pill) return;
  const d = fx(r.fim - r.inicio);
  pills.push(`    <div id="pl${i}" class="pill clip" data-start="${fx(r.inicio)}" data-duration="${d}"><div class="pic">${esc(r.pill.icone || "✦")}</div><div class="ptx">${rich(r.pill.texto)}</div><div class="pck"><div id="pl${i}k" class="pok">✓</div></div></div>`);
  pillJs.push(`tl.fromTo("#pl${i}", { opacity: 0, y: 60, scale: 0.7, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "back.out(1.8)" }, ${fx(r.inicio + 0.25)});`);
  som("pop", r.inicio + 0.3, 0.28);
  if (r.pill.check) {
    pillJs.push(`tl.fromTo("#pl${i}k", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, ${fx(r.pill.check)});`);
    pillJs.push(`tl.fromTo("#pl${i}", { boxShadow: "0 0 0 rgba(248,150,60,0)" }, { boxShadow: "0 0 40px rgba(248,150,60,0.55)", duration: 0.25, yoyo: true, repeat: 1 }, ${fx(r.pill.check)});`);
    som("ping", r.pill.check, 0.25);
  }
});
writeFileSync(join(proj, "compositions", "legendas.html"), `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Inter", sans-serif; }
    .lg { position: absolute; left: 120px; width: 660px; top: 1010px; text-align: center; font-size: 50px; font-weight: 700; color: #fff;
      text-shadow: 0 3px 14px rgba(0,0,0,0.65); opacity: 0; visibility: hidden; letter-spacing: -0.01em; }
    .w { display: inline-block; }
    .kwl { color: ${P.destaqueA}; font-size: 60px; text-shadow: 0 0 22px rgba(248,150,60,0.6), 0 3px 14px rgba(0,0,0,0.65); }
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
  const meio = fx(r.inicio + d / 2);
  arollJs.push(`tl.fromTo("#ar${i}w", { scale: ${fx(z + 0.18)}, filter: "blur(10px)" }, { scale: ${z}, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, ${fx(r.inicio)});`);
  if (d > 4) {
    arollJs.push(`tl.to("#ar${i}w", { scale: ${fx(z + 0.03)}, duration: ${fx(d / 2 - 0.45)}, ease: "none" }, ${fx(r.inicio + 0.45)});`);
    arollJs.push(`tl.set("#ar${i}w", { scale: ${fx(z + 0.1)} }, ${meio});`);
    arollJs.push(`tl.to("#ar${i}w", { scale: ${fx(z + 0.13)}, duration: ${fx(d / 2)}, ease: "none" }, ${meio});`);
  } else arollJs.push(`tl.to("#ar${i}w", { scale: ${fx(z + 0.04)}, duration: ${fx(d - 0.45)}, ease: "none" }, ${fx(r.inicio + 0.45)});`);
});
// ---------- fundo vivo (global, por baixo de tudo) ----------
let semente = 11; const rnd = () => ((semente = (semente * 1664525 + 1013904223) >>> 0) / 4294967296);
const bpm = cfg.bpm || 0, D = duracao;
const fundoHtml = [], fundoJs = [];
const blobs = [
  { c: "rgba(232,110,30,0.55)", w: 900, x: 90, y: 300 }, { c: "rgba(180,60,20,0.45)", w: 760, x: 420, y: 900 }, { c: "rgba(255,170,80,0.30)", w: 620, x: -80, y: 1200 },
];
blobs.forEach((bl, k) => {
  fundoHtml.push(`      <div id="bl${k}" data-layout-allow-overflow style="position:absolute; left:${bl.x}px; top:${bl.y}px; width:${bl.w}px; height:${bl.w}px; border-radius:50%; background:radial-gradient(closest-side, ${bl.c}, rgba(0,0,0,0) 100%); filter:blur(30px)"></div>`);
  const per = 7 + k * 2.3;
  fundoJs.push(`tl.fromTo("#bl${k}", { x: ${k % 2 ? 120 : -120}, y: ${k % 2 ? -80 : 80}, scale: 0.9 }, { x: ${k % 2 ? -140 : 140}, y: ${k % 2 ? 90 : -90}, scale: 1.15, duration: ${fx(per)}, ease: "sine.inOut", yoyo: true, repeat: ${Math.ceil(D / per)} }, 0);`);
});
fundoHtml.push(`      <div id="chao" data-layout-ignore style="position:absolute; left:-40%; width:180%; top:1050px; height:1400px; transform-origin:50% 0; transform:perspective(900px) rotateX(64deg); opacity:0.5;
        background-image: linear-gradient(rgba(248,160,80,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(248,160,80,0.22) 2px, transparent 2px); background-size: 90px 90px;
        -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000 30%, rgba(0,0,0,0) 95%); mask-image: linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000 30%, rgba(0,0,0,0) 95%)"></div>`);
fundoJs.push(`tl.fromTo("#chao", { backgroundPosition: "0px 0px" }, { backgroundPosition: "0px ${Math.round(D * 60)}px", duration: ${fx(D)}, ease: "none" }, 0);`);
for (let k = 0; k < 42; k++) {
  const x = Math.round(rnd() * W), tam = fx(2 + rnd() * 5), per = fx(5 + rnd() * 7), atraso = fx(-rnd() * per), op = fx(0.25 + rnd() * 0.6);
  fundoHtml.push(`      <div id="pt${k}" data-layout-ignore style="position:absolute; left:${x}px; top:0; width:${tam}px; height:${tam}px; border-radius:50%; background:#FFC78A; box-shadow:0 0 ${Math.round(tam * 3)}px #FF9A40; opacity:${op}"></div>`);
  fundoJs.push(`tl.fromTo("#pt${k}", { y: ${H + 40}, x: 0 }, { y: -40, x: ${Math.round((rnd() - 0.5) * 160)}, duration: ${per}, ease: "none", repeat: ${Math.ceil((D - atraso) / per) + 1} }, ${atraso});`);
}
fundoHtml.push(`      <div id="feixe" data-layout-ignore style="position:absolute; top:-30%; height:160%; width:340px; left:0; background:linear-gradient(90deg, rgba(255,190,120,0), rgba(255,190,120,0.10), rgba(255,190,120,0)); transform:rotate(18deg)"></div>`);
fundoJs.push(`tl.fromTo("#feixe", { x: -500 }, { x: ${W + 300}, duration: 3.2, ease: "sine.inOut", repeat: ${Math.ceil(D / 6.5)}, repeatDelay: 3.3 }, 1);`);
fundoHtml.push(`      <div id="pulso" data-layout-ignore style="position:absolute; left:-10%; top:10%; width:120%; height:70%; background:radial-gradient(closest-side, rgba(255,140,50,0.22), rgba(0,0,0,0) 100%); opacity:0"></div>`);
if (bpm) for (let t = 0; t < D; t += 60 / bpm) { fundoJs.push(`tl.set("#pulso", { opacity: 0.9 }, ${fx(t)});`); fundoJs.push(`tl.to("#pulso", { opacity: 0, duration: ${fx(60 / bpm * 0.9)}, ease: "power2.out" }, ${fx(t + 0.001)});`); }
fundoHtml.push(`      <div style="position:absolute; inset:0; background:radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)"></div>`);
writeFileSync(join(proj, "compositions", "fundo.html"), `<template>
  <div id="root" data-composition-id="fundo" data-width="${W}" data-height="${H}" style="position:absolute; inset:0; overflow:hidden; background:radial-gradient(ellipse 90% 60% at 50% 40%, #120804 0%, ${P.fundo} 75%)">
${fundoHtml.join("\n")}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${fundoJs.map((l) => "    " + l).join("\n")}
    window.__timelines["fundo"] = tl;
  </script>
</template>
`);

// ---------- flash e whoosh em cada corte ----------
const flashJs = [];
beats.forEach((b, i) => {
  if (i === 0) return;
  const vemDoRosto = beats[i - 1].tipo === "rosto", vaiProRosto = b.tipo === "rosto";
  flashJs.push(`tl.set("#flash", { opacity: ${vemDoRosto || vaiProRosto ? 0.55 : 0.3} }, ${fx(b.inicio)});`);
  flashJs.push(`tl.to("#flash", { opacity: 0, duration: 0.28, ease: "power2.out" }, ${fx(b.inicio + 0.001)});`);
  som(vemDoRosto || vaiProRosto ? "whoosh" : "whoosh-short", b.inicio - 0.1, vemDoRosto || vaiProRosto ? 0.34 : 0.26);
});

const temVozNoAroll = cfg.aroll && !cfg.narracao;
const audios = [];
const durMidia = (f) => { const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(proj, f)], { encoding: "utf8" }); const v = Number(r.stdout); return v > 0 ? Math.min(v, duracao) : duracao; };
if (cfg.narracao) audios.push(`      <audio id="voz" src="${esc(cfg.narracao)}" class="clip" data-start="0" data-duration="${fx(durMidia(cfg.narracao))}" data-track-index="5"></audio>`);
if (temVozNoAroll) audios.push(`      <audio id="voz" src="${esc(cfg.aroll)}" class="clip" data-start="0" data-duration="${fx(duracao)}" data-track-index="5"></audio>`);
// efeitos: copia da biblioteca do HyperFrames e distribui em faixas sem sobreposição
const dirSfx = cfg.sfxDir || (() => {
  const base = join(process.env.HOME || "/root", ".claude", "plugins", "cache");
  const r = spawnSync("bash", ["-lc", `ls -d ${base}/*/hyperframes/*/media-use/audio/assets/sfx 2>/dev/null | sort -V | tail -1`], { encoding: "utf8" });
  return r.stdout.trim();
})();
const manifesto = dirSfx && existsSync(join(dirSfx, "manifest.json")) ? JSON.parse(readFileSync(join(dirSfx, "manifest.json"), "utf8")) : {};
mkdirSync(join(proj, "assets", "sfx"), { recursive: true });
const fimFaixa = [];
let usados = 0;
sfx.sort((a, b) => a.t - b.t).forEach((c, k) => {
  const m = manifesto[c.nome]; if (!m) return;
  const arq = m.file || `${c.nome}.mp3`, origem = join(dirSfx, arq);
  if (!existsSync(origem)) return;
  if (!existsSync(join(proj, "assets", "sfx", arq))) writeFileSync(join(proj, "assets", "sfx", arq), readFileSync(origem));
  const d = Math.min(m.duration || 1, duracao - c.t); if (d <= 0.05) return;
  let f = fimFaixa.findIndex((fim) => fim <= c.t); if (f < 0) { f = fimFaixa.length; fimFaixa.push(0); }
  fimFaixa[f] = c.t + d;
  audios.push(`      <audio id="fx${k}" src="assets/sfx/${esc(arq)}" class="clip" data-start="${c.t}" data-duration="${fx(d)}" data-volume="${c.vol}" data-track-index="${10 + f}"></audio>`);
  usados++;
});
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
      #flash { position: absolute; inset: 0; z-index: 5; pointer-events: none; opacity: 0; mix-blend-mode: screen;
        background: radial-gradient(ellipse at 50% 45%, rgba(255,236,210,0.9), rgba(255,150,60,0.5) 45%, rgba(0,0,0,0) 80%); }
      #grao { position: absolute; inset: -50%; z-index: 6; pointer-events: none; opacity: 0.07;
        background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${fx(duracao)}" data-width="${W}" data-height="${H}" data-fps="${FPS}">
      <div id="fundo" data-composition-id="fundo" data-composition-src="compositions/fundo.html" data-start="0" data-duration="${fx(duracao)}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>
${aroll.join("\n")}
      <div id="sombra" class="clip" data-start="0" data-duration="${fx(duracao)}" data-track-index="2" data-track-kind="graphics"></div>
${hosts.join("\n")}
      <div id="grao" class="clip" data-start="0" data-duration="${fx(duracao)}" data-track-index="7" data-track-kind="graphics" data-layout-allow-overflow></div>
      <div id="flash" class="clip" data-start="0" data-duration="${fx(duracao)}" data-track-index="4" data-track-kind="graphics"></div>
      <div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="${fx(duracao)}" data-track-index="3" data-track-kind="captions" data-width="${W}" data-height="${H}"></div>
${audios.join("\n")}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${arollJs.map((l) => "      " + l).join("\n")}
${flashJs.map((l) => "      " + l).join("\n")}
      tl.fromTo("#grao", { x: 0, y: 0 }, { x: 40, y: -30, duration: ${fx(duracao)}, ease: "steps(${Math.round(duracao * 12)})" }, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log(`${beats.length} beats → ${arquivos.length} cenas gráficas, ${rostos.length} trechos de rosto, ${grupos.length} grupos de legenda, ${usados} efeitos sonoros · ${duracao}s · ${proj}`);
