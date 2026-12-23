// Joins viz/*.js (the player in 00-core.js, then one file of animations per line)
// into public/viz.js and starts the player once every kind is registered.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../viz/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
let out = '// Built by tools/bundle-viz.mjs from viz/*.js. Edit those files, not this one.\n';
for (const f of files) out += `\n// ===== ${f}\n` + readFileSync(new URL(f, dir), 'utf8');
out += "\n(function () { var V = window.JViz; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', V.start); else V.start(); })();\n";
writeFileSync(new URL('../public/viz.js', import.meta.url), out);
console.log(`viz.js: ${files.length} files, ${out.length} bytes`);
