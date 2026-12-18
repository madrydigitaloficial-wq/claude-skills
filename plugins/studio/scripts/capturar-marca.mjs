#!/usr/bin/env node
// Captura a marca REAL de um site antes de animar: logo, cores, fontes, textos e prints.
// Uso: node capturar-marca.mjs <url> <pasta-saida> [--mobile-only] [--espera 2500]
// Escreve em <pasta-saida>: site-desktop.png, site-hero.png, site-mobile.png, logo-*.svg|png,
// marca-capturada.json e marca-capturada.md (a lista do que foi achado, para mostrar antes de animar).
// Precisa do Playwright com Chromium:  npm i -D playwright && npx playwright install chromium
// Banners de cookie são escondidos no DOM (nunca aceitos).
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const soMobile = flag("mobile-only");
const espera = Number(opt("espera", 2500));
const [url, saidaArg] = args;
if (!url || !saidaArg || !/^https?:\/\//.test(url)) {
  console.error("Uso: node capturar-marca.mjs <https://site> <pasta-saida> [--mobile-only] [--espera 2500]");
  process.exit(2);
}
const saida = resolve(saidaArg);
mkdirSync(saida, { recursive: true });

let chromium;
try {
  ({ chromium } = createRequire(join(process.cwd(), "x.js"))("playwright"));
} catch {
  try { ({ chromium } = await import("playwright")); } catch {
    console.error("Playwright não encontrado. Rode na pasta do projeto: npm i -D playwright && npx playwright install chromium");
    process.exit(2);
  }
}

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});

const ESCONDE_COOKIES = `
  for (const el of document.querySelectorAll('[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[aria-label*="cookie" i]')) {
    const r = el.getBoundingClientRect();
    if (r.height > 40 && getComputedStyle(el).position.match(/fixed|sticky/)) el.style.display = "none";
  }`;

async function abrir(viewport, mobile) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, locale: "pt-BR" });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  try { await page.waitForLoadState("networkidle", { timeout: 15000 }); } catch {}
  await page.waitForTimeout(espera);
  await page.evaluate(ESCONDE_COOKIES);
  return { ctx, page };
}

const resultado = { url, capturadoEm: new Date().toISOString(), arquivos: [] };

// ---------- desktop: dados + prints ----------
if (!soMobile) {
  const { ctx, page } = await abrir({ width: 1440, height: 900 }, false);
  await page.screenshot({ path: join(saida, "site-hero.png") });
  await page.screenshot({ path: join(saida, "site-desktop.png"), fullPage: true });
  resultado.arquivos.push("site-hero.png", "site-desktop.png");

  const dados = await page.evaluate(() => {
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05; };
    const area = (el) => { const r = el.getBoundingClientRect(); return Math.min(r.width, innerWidth) * Math.min(r.height, 4000); };
    const rgb = (c) => { const m = c && c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m) return null;
      if (m[4] !== undefined && Number(m[4]) < 0.5) return null; return [Number(m[1]), Number(m[2]), Number(m[3])]; };
    const hex = (a) => "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    const cores = {};
    const soma = (c, papel, peso) => { const a = rgb(c); if (!a) return; const h = hex(a);
      cores[h] ??= { hex: h, rgb: a, fundo: 0, texto: 0, botao: 0, borda: 0 }; cores[h][papel] += peso; };
    const todos = [...document.querySelectorAll("body, body *")].filter(vis).slice(0, 6000);
    for (const el of todos) {
      const s = getComputedStyle(el);
      soma(s.backgroundColor, "fundo", area(el) / 1e4);
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
        soma(s.color, "texto", Math.max(1, el.textContent.trim().length / 20));
      if (el.matches('button, [role="button"], a[class*="btn" i], a[class*="button" i], input[type="submit"]')) {
        soma(s.backgroundColor, "botao", 50); soma(s.color, "botao", 5);
      }
      if (parseFloat(s.borderTopWidth) > 0) soma(s.borderTopColor, "borda", 1);
    }
    const bodyBg = rgb(getComputedStyle(document.body).backgroundColor) || rgb(getComputedStyle(document.documentElement).backgroundColor);
    // variáveis CSS do :root que parecem cor
    const vars = {};
    for (const sheet of [...document.styleSheets]) {
      let regras; try { regras = sheet.cssRules; } catch { continue; }
      for (const r of [...regras]) {
        if (!r.style || !/^(:root|html|body)$/.test((r.selectorText || "").trim())) continue;
        for (const p of [...r.style]) if (p.startsWith("--")) {
          const v = r.style.getPropertyValue(p).trim();
          if (/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i.test(v) && Object.keys(vars).length < 200) vars[p] = v;
        }
      }
    }
    // fontes por papel
    const fam = (sel) => { const el = [...document.querySelectorAll(sel)].find(vis); if (!el) return null; const s = getComputedStyle(el);
      return { familia: s.fontFamily, peso: s.fontWeight, tamanho: s.fontSize, entrelinha: s.lineHeight, caixa: s.textTransform, espacamento: s.letterSpacing }; };
    const fontes = { h1: fam("h1"), h2: fam("h2"), h3: fam("h3"), texto: fam("p"), botao: fam('button, a[class*="btn" i], [role="button"]'), menu: fam("nav a") };
    const carregadas = [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family.replace(/"/g, "")} ${f.weight} ${f.style}`);
    const googleFonts = [...document.querySelectorAll('link[href*="fonts.googleapis"]')].map((l) => l.href);
    // logo
    const cand = [];
    const seletores = ['header [class*="logo" i] svg', 'header [class*="logo" i] img', '[class*="logo" i] svg', '[class*="logo" i] img',
      'img[alt*="logo" i]', 'img[src*="logo" i]', 'header a[href="/"] svg', 'header a[href="/"] img', 'a[href="/"] svg', 'a[href="/"] img', "header svg", "header img"];
    const vistos = new Set();
    for (const sel of seletores) for (const el of document.querySelectorAll(sel)) {
      if (vistos.has(el) || !vis(el)) continue; vistos.add(el);
      const r = el.getBoundingClientRect(); if (r.top > 400 || r.width < 16) continue;
      if (el.tagName.toLowerCase() === "svg") {
        const c = el.cloneNode(true); c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        if (!c.getAttribute("viewBox")) c.setAttribute("viewBox", `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`);
        const cor = getComputedStyle(el).color; c.setAttribute("style", `color:${cor}`);
        cand.push({ tipo: "svg", seletor: sel, w: Math.round(r.width), h: Math.round(r.height), svg: c.outerHTML.replace(/currentColor/g, cor) });
      } else cand.push({ tipo: "img", seletor: sel, w: Math.round(r.width), h: Math.round(r.height), src: el.currentSrc || el.src, alt: el.alt || "" });
      if (cand.length >= 4) break;
    }
    if (!cand.length) {  // sem pista de "logo": o primeiro desenho à esquerda na barra do topo
      const topo = [...document.querySelectorAll("svg, img")].filter((el) => { if (!vis(el) || (el.tagName.toLowerCase() === "svg" && el.parentElement?.closest("svg"))) return false;
        const r = el.getBoundingClientRect(); return r.top < 140 && r.width >= 40 && r.height >= 14 && r.left < innerWidth / 3; })
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).slice(0, 2);
      for (const el of topo) {
        const r = el.getBoundingClientRect();
        if (el.tagName.toLowerCase() === "svg") {
          const c = el.cloneNode(true); c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          if (!c.getAttribute("viewBox")) c.setAttribute("viewBox", `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`);
          const cor = getComputedStyle(el).color;
          cand.push({ tipo: "svg", seletor: "topo à esquerda", w: Math.round(r.width), h: Math.round(r.height), svg: c.outerHTML.replace(/currentColor/g, cor) });
        } else cand.push({ tipo: "img", seletor: "topo à esquerda", w: Math.round(r.width), h: Math.round(r.height), src: el.currentSrc || el.src, alt: el.alt || "" });
      }
    }
    const meta = (n) => document.querySelector(`meta[name="${n}"], meta[property="${n}"]`)?.content || null;
    const icones = [...document.querySelectorAll('link[rel*="icon" i]')].map((l) => ({ rel: l.rel, href: l.href, sizes: l.sizes?.value || "" }));
    const textos = {
      titulo: document.title,
      descricao: meta("description") || meta("og:description"),
      h1: [...document.querySelectorAll("h1")].filter(vis).map((e) => e.innerText.trim()).filter(Boolean).slice(0, 3),
      h2: [...document.querySelectorAll("h2")].filter(vis).map((e) => e.innerText.trim()).filter(Boolean).slice(0, 8),
      botoes: [...new Set([...document.querySelectorAll('button, a[class*="btn" i], [role="button"]')].filter(vis).map((e) => e.innerText.trim()).filter((t) => t && t.length < 40))].slice(0, 8),
    };
    return { cores: Object.values(cores), bodyBg: bodyBg && hex(bodyBg), vars, fontes, carregadas: [...new Set(carregadas)].slice(0, 20), googleFonts,
      logos: cand, icones, ogImage: meta("og:image"), themeColor: meta("theme-color"), textos };
  });

  // papéis das cores
  const sat = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === 0 ? 0 : (mx - mn) / mx; };
  const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const por = (k) => [...dados.cores].sort((a, b) => b[k] - a[k]).filter((c) => c[k] > 0);
  const fundo = por("fundo")[0]?.hex || dados.bodyBg;
  const texto = por("texto")[0]?.hex;
  const acentoBotao = por("botao").find((c) => sat(c.rgb) > 0.25)?.hex;
  const acentoGeral = [...dados.cores].filter((c) => sat(c.rgb) > 0.35 && lum(c.rgb) > 30)
    .sort((a, b) => (b.fundo + b.texto + b.botao) - (a.fundo + a.texto + a.botao))[0]?.hex;
  const paleta = [...dados.cores].map((c) => ({ hex: c.hex, peso: +(c.fundo + c.texto + c.botao + c.borda).toFixed(1) }))
    .sort((a, b) => b.peso - a.peso).slice(0, 12);
  const marcaVar = /brand|primary|accent|secondary|main|cta|marca/i;
  const vars = Object.fromEntries(Object.entries(dados.vars).sort(([a], [b]) => marcaVar.test(b) - marcaVar.test(a)).slice(0, 24));
  resultado.cores = { fundo, texto, acento: acentoBotao || acentoGeral || dados.themeColor || null, themeColor: dados.themeColor, paleta, variaveisCss: vars };
  resultado.fontes = { ...dados.fontes, carregadas: dados.carregadas, googleFonts: dados.googleFonts };
  resultado.textos = dados.textos;

  // logos e ícones
  resultado.logos = [];
  let n = 0;
  for (const l of dados.logos) {
    n++;
    if (l.tipo === "svg") {
      const f = `logo-${n}.svg`; writeFileSync(join(saida, f), l.svg); resultado.logos.push({ arquivo: f, ...l, svg: undefined });
    } else if (l.src) {
      try {
        const r = await page.request.get(l.src); if (!r.ok()) throw new Error(r.status());
        const tipo = (r.headers()["content-type"] || "").split(";")[0];
        const ext = tipo.includes("svg") ? "svg" : tipo.includes("png") ? "png" : tipo.includes("webp") ? "webp" : tipo.includes("jpeg") ? "jpg" : (l.src.split("?")[0].split(".").pop() || "img").slice(0, 4);
        const f = `logo-${n}.${ext}`; writeFileSync(join(saida, f), await r.body()); resultado.logos.push({ arquivo: f, ...l });
      } catch (e) { resultado.logos.push({ erro: String(e.message || e), ...l }); }
    }
  }
  const icone = [...dados.icones].sort((a, b) => (parseInt(b.sizes) || (b.rel.includes("apple") ? 180 : 0)) - (parseInt(a.sizes) || (a.rel.includes("apple") ? 180 : 0)))[0];
  for (const [nome, src] of [["icone", icone?.href], ["og-image", dados.ogImage]]) {
    if (!src) continue;
    try {
      const r = await page.request.get(src); if (!r.ok()) continue;
      const tipo = (r.headers()["content-type"] || "").split(";")[0];
      const ext = tipo.includes("svg") ? "svg" : tipo.includes("png") ? "png" : tipo.includes("icon") ? "ico" : tipo.includes("webp") ? "webp" : "jpg";
      writeFileSync(join(saida, `${nome}.${ext}`), await r.body()); resultado.arquivos.push(`${nome}.${ext}`);
    } catch {}
  }
  await ctx.close();
}

// ---------- mobile ----------
{
  const { ctx, page } = await abrir({ width: 390, height: 844 }, true);
  await page.screenshot({ path: join(saida, "site-mobile.png"), fullPage: true });
  resultado.arquivos.push("site-mobile.png");
  await ctx.close();
}
await browser.close();

writeFileSync(join(saida, "marca-capturada.json"), JSON.stringify(resultado, null, 2));
const f = (o) => (o ? `${o.familia.split(",")[0].replace(/"/g, "")} ${o.peso} ${o.tamanho}${o.caixa !== "none" ? " " + o.caixa : ""}` : "não achado");
const md = [
  `# Marca capturada: ${url}`, "",
  `Capturado em ${resultado.capturadoEm}. Mostre esta lista à pessoa ANTES de animar e corrija o que estiver errado.`, "",
  "## Logo", ...(resultado.logos?.length ? resultado.logos.map((l) => `- ${l.arquivo || "(falhou: " + l.erro + ")"}: ${l.tipo} ${l.w}x${l.h} (${l.seletor})`) : ["- nenhum logo achado: peça o arquivo à pessoa (nunca redesenhe um logo)"]),
  "", "## Cores",
  `- fundo: ${resultado.cores?.fundo ?? "?"}`, `- texto: ${resultado.cores?.texto ?? "?"}`, `- acento (botões): ${resultado.cores?.acento ?? "?"}`,
  `- theme-color: ${resultado.cores?.themeColor ?? "nenhum"}`,
  `- paleta por peso: ${(resultado.cores?.paleta || []).map((c) => `${c.hex} (${c.peso})`).join(", ")}`,
  ...(Object.keys(resultado.cores?.variaveisCss || {}).length ? ["- variáveis CSS: " + Object.entries(resultado.cores.variaveisCss).slice(0, 16).map(([k, v]) => `${k}: ${v}`).join("; ")] : []),
  "", "## Fontes",
  `- títulos (h1): ${f(resultado.fontes?.h1)}`, `- subtítulos (h2): ${f(resultado.fontes?.h2)}`, `- texto: ${f(resultado.fontes?.texto)}`, `- botão: ${f(resultado.fontes?.botao)}`,
  `- carregadas: ${(resultado.fontes?.carregadas || []).join(", ") || "nenhuma web font"}`,
  "", "## Textos reais do site (use estes, não invente promessas)",
  `- título: ${resultado.textos?.titulo ?? ""}`, ...(resultado.textos?.h1 || []).map((t) => `- h1: ${t.replace(/\n/g, " ")}`),
  ...(resultado.textos?.h2 || []).map((t) => `- h2: ${t.replace(/\n/g, " ")}`), `- botões: ${(resultado.textos?.botoes || []).join(" | ")}`,
  "", "## Arquivos", ...resultado.arquivos.map((a) => `- ${a}`), "",
].join("\n");
writeFileSync(join(saida, "marca-capturada.md"), md);
console.log(md);
