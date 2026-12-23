// The course's lines and stops as JSON, read by the NLM Learn hub
// (https://naturallmgw.github.io/) to show progress per course and per line.
import { T } from '../data/curriculum.js';
const lessons = import.meta.glob('./lessons/*.mdx');

export function GET() {
  const tracks = T.map((t) => ({
    id: t.id,
    name: t.name,
    mods: t.mods.map((m) => ({ id: m[0], title: m[1], lesson: m[5] && lessons[`./lessons/${m[5]}.mdx`] ? m[5] : null })),
  }));
  return new Response(JSON.stringify({ tracks }), { headers: { 'Content-Type': 'application/json' } });
}
