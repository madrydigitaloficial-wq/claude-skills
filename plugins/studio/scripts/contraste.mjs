#!/usr/bin/env node
// Contraste WCAG entre cores. Uso: node contraste.mjs <fundo> <texto> [destaque]
// Sai com código 1 se texto×fundo < 4,5 ou destaque×fundo < 3.
const [fundo, texto, destaque] = process.argv.slice(2);
if (!fundo || !texto) {
  console.error("Uso: node contraste.mjs <#fundo> <#texto> [#destaque]");
  process.exit(2);
}
const lum = (hex) => {
  const h = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`cor inválida: ${hex}`);
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const razao = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
let ok = true;
const t = razao(fundo, texto);
console.log(`texto × fundo:    ${t.toFixed(2)}:1 ${t >= 4.5 ? "OK" : "FALHA (mínimo 4,5)"}`);
if (t < 4.5) ok = false;
if (destaque) {
  const a = razao(fundo, destaque);
  console.log(`destaque × fundo: ${a.toFixed(2)}:1 ${a >= 3 ? "OK" : "FALHA (mínimo 3; ou use como marca-texto atrás de texto escuro)"}`);
  if (a < 3) ok = false;
}
process.exit(ok ? 0 : 1);
