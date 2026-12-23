// Draws the lesson figures. Each tools/figs/<line>.mjs exports { 'fig-name': (V) => svg }.
// V is the same drawing kit the animations use (viz/00-core.js), so figures and animations match.
//   node tools/figs/build.mjs            # every figure
//   node tools/figs/build.mjs a1-race    # only these
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
const here = new URL('./', import.meta.url);
const ctx = { window: {}, document: { readyState: 'complete' }, console };
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../../viz/00-core.js', import.meta.url), 'utf8'), ctx);
const V = ctx.window.JViz;
// figure-only extras: a panel title, a free label, an arrow with a label
V.title = (x, y, t) => V.text(x, y, t, 'v-lab', 'start');
V.note = (x, y, t, a) => V.text(x, y, t, 'v-s', a || 'start');
const only = process.argv.slice(2);
let n = 0;
for (const f of readdirSync(here).filter((f) => /^[a-l]\.mjs$/.test(f)).sort()) {
  const defs = (await import(new URL(f, here))).default;
  for (const [name, draw] of Object.entries(defs)) {
    if (only.length && !only.includes(name)) continue;
    writeFileSync(new URL(`../../src/figs/${name}.svg`, import.meta.url), draw(V) + '\n');
    n++;
  }
}
console.log(`${n} figures written`);
