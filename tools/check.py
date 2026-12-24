#!/usr/bin/env python3
"""Check every lesson: compile and run each <Code> block in C, C++ and Python and compare
with its output fence; run every <Challenge> against its own solution (must pass) and its
starter (must fail); check figures, animations and quizzes.

  python3 tools/check.py              # all lessons
  python3 tools/check.py big-o heaps  # only these slugs
  python3 tools/check.py --fill x     # write real output into output fences that say FILL

Programs are compiled with gcc -std=c17 and g++ -std=c++20 (-O2 -Wall -Wextra, warnings are errors)
and run with python3. Results are cached by code hash in /tmp/dsacheck-cache.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).resolve().parent.parent
LES = ROOT / 'src/pages/lessons'
FIGS = ROOT / 'src/figs'
CACHE = pathlib.Path('/tmp/dsacheck-cache'); CACHE.mkdir(exist_ok=True)
FILL = '--fill' in sys.argv
CODE = re.compile(r'<Code\b((?:[^>"\']|"[^"]*"|\'[^\']*\')*)>(.*?)</Code>', re.S)
CHAL = re.compile(r'<Challenge\b((?:[^>"\']|"[^"]*"|\'[^\']*\')*)>(.*?)</Challenge>', re.S)
PROP = re.compile(r'(\w+)=(?:"([^"]*)"|\'([^\']*)\')')
FENCE = re.compile(r'^```(\w+)[^\n]*\n(.*?)\n```', re.S | re.M)

def harness():
    js = (ROOT / 'public/widgets.js').read_text()
    m = re.search(r'// JUNCTION-HARNESS-START\n(.*?)// JUNCTION-HARNESS-END', js, re.S)
    out = subprocess.run(['node', '-e', m.group(1) + '\nprocess.stdout.write(HARNESS)'], capture_output=True, text=True)
    return out.stdout
HARNESS = harness()
VIZ = set(re.findall(r"kinds\[['\"]([\w-]+)['\"]\]", ''.join(p.read_text() for p in (ROOT / 'viz').glob('*.js'))))

def run_lang(lang, code, stdin):
    key = hashlib.sha1(f'{lang}\0{code}\0{stdin}'.encode()).hexdigest()
    cf = CACHE / key
    if cf.exists(): return json.loads(cf.read_text())
    with tempfile.TemporaryDirectory() as d:
        if lang == 'python':
            f = os.path.join(d, 'main.py'); open(f, 'w').write(code + '\n')
            cmd = [sys.executable, '-I', f]; err = ''
        else:
            f = os.path.join(d, 'main.c' if lang == 'c' else 'main.cpp'); open(f, 'w').write(code + '\n')
            exe = os.path.join(d, 'a.out')
            cc = ['gcc', '-std=c17'] if lang == 'c' else ['g++', '-std=c++20']
            r = subprocess.run(cc + ['-O2', '-Wall', '-Wextra', f, '-o', exe] + (['-lm'] if lang == 'c' else []), capture_output=True, text=True)
            if r.returncode or r.stderr.strip():
                res = {'ok': False, 'msg': ('does not compile' if r.returncode else 'compiler warnings') + '\n' + r.stderr[:2000]}
                cf.write_text(json.dumps(res)); return res
            cmd = [exe]
        try:
            p = subprocess.run(cmd, input=stdin, capture_output=True, text=True, timeout=30, cwd=d)
        except subprocess.TimeoutExpired:
            return {'ok': False, 'msg': 'timed out'}
        res = {'ok': True, 'out': (p.stdout + p.stderr).rstrip(), 'code': p.returncode}
    cf.write_text(json.dumps(res))
    return res

def run_challenge(src, tests, limit=60):
    prog = HARNESS + '\nimport json, sys, io\n_s = sys.stdout\nsys.stdout = io.StringIO()\n_r = _j_check(' + repr(src) + ', ' + repr(tests) + ')\nsys.stdout = _s\nprint(json.dumps(_r))\n'
    key = hashlib.sha1(prog.encode()).hexdigest(); cf = CACHE / ('ch' + key)
    if cf.exists(): return json.loads(cf.read_text())
    try:
        p = subprocess.run([sys.executable, '-I', '-c', prog], capture_output=True, text=True, timeout=limit)
        res = json.loads(p.stdout.strip().split('\n')[-1]) if p.stdout.strip() else [['err', 'harness', p.stderr[-1500:]]]
    except subprocess.TimeoutExpired:
        return [['err', 'timeout', f'took over {limit} s']]
    cf.write_text(json.dumps(res))
    return res

def check_file(path, pool):
    src = path.read_text()
    errs, jobs, fills = [], [], []
    ncode = 0
    for m in CODE.finditer(src):
        props = {k: a or b for k, a, b in PROP.findall(m.group(1))}
        title = props.get('title', '?')
        fences = FENCE.findall(m.group(2))
        langs = {l: c for l, c in fences}
        if not {'c', 'cpp', 'python', 'text'} <= set(langs):
            errs.append(f'{title}: needs c, cpp, python and text fences (has {[l for l, _ in fences]})'); continue
        ncode += 1
        stdin = props.get('stdin', '').replace('\\n', '\n')
        for lang in ('c', 'cpp', 'python'):
            jobs.append((title, lang, langs['text'], m.group(0), pool.submit(run_lang, lang, langs[lang], stdin), props.get('mask')))
    for title, lang, want, block, fut, mask in jobs:
        r = fut.result()
        if not r['ok']: errs.append(f'{title} [{lang}]: {r["msg"]}'); continue
        if r['code'] != 0: errs.append(f'{title} [{lang}]: exit code {r["code"]}\n{r["out"][-800:]}')
        if FILL and want.strip() == 'FILL':
            if lang == 'python':
                fills.append((block, block.replace('```text\nFILL\n```', '```text\n' + r['out'] + '\n```', 1)))
                print(f'--- {title}\n{r["out"]}')
        elif mask and re.sub(mask, '#', r['out']) != re.sub(mask, '#', want.rstrip()):
            errs.append(f'{title} [{lang}]: output differs (after masking {mask})\n--- shown\n{want.rstrip()[:1500]}\n--- got\n{r["out"][:1500]}')
        elif not mask and r['out'] != want.rstrip():
            errs.append(f'{title} [{lang}]: output differs\n--- shown\n{want.rstrip()[:1500]}\n--- got\n{r["out"][:1500]}')
    nch = 0
    for m in CHAL.finditer(src):
        props = {k: a or b for k, a, b in PROP.findall(m.group(1))}
        title = props.get('title', '?'); body = m.group(2)
        head = body.split('<details')[0]
        py = [c for l, c in FENCE.findall(head) if l == 'python']
        if len(py) < 2: errs.append(f'challenge {title}: needs a starter and a tests fence'); continue
        starter, tests = py[0], py[1]
        sol = CODE.search(body)
        if not sol: errs.append(f'challenge {title}: no <Code> solution'); continue
        spy = dict(FENCE.findall(sol.group(2))).get('python')
        nch += 1
        ntests = sum(1 for l in tests.split('\n') if any(o in l for o in (' ==> ', ' ~~> ', ' ~=> ')))
        if ntests < 3: errs.append(f'challenge {title}: only {ntests} tests')
        r = run_challenge(spy, tests)
        bad = [x for x in r if x[0] != 'ok']
        if bad: errs.append(f'challenge {title}: solution fails {bad[:3]}')
        r2 = run_challenge(starter, tests, limit=8)   # a slow starter that times out counts as failing
        if all(x[0] == 'ok' for x in r2): errs.append(f'challenge {title}: the starter already passes')
    for name in re.findall(r'<Fig name="([^"]+)"', src):
        if not (FIGS / f'{name}.svg').exists(): errs.append(f'missing figure {name}')
    for kind in re.findall(r'<Viz kind="([^"]+)"', src):
        if kind not in VIZ: errs.append(f'missing animation {kind}')
    nq = 0
    for q in re.findall(r'<Quiz q=\{(\[.*?\])\}\s*/>', src, re.S):
        p = subprocess.run(['node', '-e', f'process.stdout.write(JSON.stringify({q}))'], capture_output=True, text=True)
        try:
            for x in json.loads(p.stdout):
                nq += 1
                if not (0 <= x['a'] < len(x['o'])): errs.append(f'quiz answer out of range: {x["q"]}')
                if not x.get('w'): errs.append(f'quiz has no explanation: {x["q"]}')
        except Exception as e:
            errs.append(f'quiz does not parse: {e} {p.stderr[:300]}')
    if any(l.startswith(('<Fig', '<Viz')) and '\\"' in l for l in src.split('\n')): errs.append('\\" inside a Fig or Viz attribute breaks the build')
    _inf = False
    for _n, _l in enumerate(src.split('\n'), 1):
        if _l.startswith('```'): _inf = not _inf; continue
        if _inf or _l.startswith(('<Quiz', '{q:', ']}', '<Fig', '<Viz', '<Code', '<Challenge', '<Callout', 'import ')): continue
        _t = re.sub(r'`[^`]*`', '', _l)
        if re.search(r'[{}]', _t): errs.append(f'line {_n}: a brace outside code breaks MDX')
    if fills:
        for a, b in fills: src = src.replace(a, b, 1)
        path.write_text(src)
    return ncode, nch, nq, src.count('<details>'), errs

def main():
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    files = sorted(LES.glob('*.mdx'))
    if only: files = [f for f in files if f.stem in only]
    total = 0
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as pool:
        for f in files:
            n, c, q, d, errs = check_file(f, pool)
            status = 'ok' if not errs else f'{len(errs)} problem(s)'
            print(f'{f.stem}: {n} programs x3, {c} challenges, {q} quiz questions, {d} details: {status}')
            for e in errs: print('  - ' + e.replace('\n', '\n    '))
            total += len(errs)
    print(f'\n{len(files)} lessons, {total} problems')
    sys.exit(1 if total else 0)

if __name__ == '__main__':
    main()
