# Junction (working title)

A data structures and algorithms course with every example in C, C++ and Python.
Live at https://naturallmgw.github.io/learn-dsa/

- Astro + MDX. Lessons are `src/pages/lessons/<slug>.mdx`; the course outline is `src/data/curriculum.js`.
- `npm ci && npm run build` builds the site into `dist/`. Pushing to `main` deploys it with GitHub Actions.
- `python3 tools/check.py` compiles and runs every program (gcc, g++, python3) and checks its output,
  and runs every challenge against its solution.
- Animations live in `viz/*.js` (`node tools/bundle-viz.mjs` joins them into `public/viz.js`).
- Figures are drawn by `tools/figs/<line>.mjs` (`node tools/figs/build.mjs`).
- Progress is kept in localStorage under `dsa-done` and synced by the NLM Learn hub's `/sync.js`.
