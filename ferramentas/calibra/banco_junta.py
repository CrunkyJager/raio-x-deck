# Junta as partes do banco de 30 rodadas em máquinas separadas (CI, PARTE=k/N): partes/*/banco_ci.json → banco_ci.json + resumo.
# Uso: python3 ferramentas/calibra/banco_junta.py PASTA_DAS_PARTES
import json, os, sys, glob, statistics as st
D = os.path.dirname(os.path.abspath(__file__))
res = {}
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*', 'ferramentas', 'calibra', 'banco_ci.json'))): res.update(json.load(open(f)))
# fatias (deck#0, deck#1…: mesmo deck, sementes diferentes, N igual) → um só: média dos d, erro = raiz(soma se²)/F
fat = {}
for k in [k for k in res if '#' in k]: fat.setdefault(k.split('#')[0], []).append(res.pop(k))
for path, rs in fat.items():
    ok = [r for r in rs if 'falha' not in r and r.get('sw')]
    if len(ok) < len(rs): res[path] = next(r for r in rs if 'falha' in r); continue
    res[path] = {'sw': ok[0]['sw'], 'd': sum(r['d'] for r in ok) / len(ok), 'se': sum(r['se'] ** 2 for r in ok) ** .5 / len(ok),
                 'base': sum(r['base'] for r in ok) / len(ok), 'fatias': len(ok), 'erros': sum((r.get('erros') or [] for r in ok), [])}
json.dump(res, open(os.path.join(D, 'banco_ci.json'), 'w'), ensure_ascii=False, indent=1)
for path, r in res.items():
    print(f"{path:55s} " + (f"falha {r['falha'][:80]}" if 'falha' in r else f"{len(r['sw']):2d} trocas  {r['d']:+5.1f} ±{r['se']:.1f}  base {r['base']}"))
ok = [r for r in res.values() if 'falha' not in r and r['sw']]
ds = [r['d'] for r in ok]
if ds: print(f"\nci: {len(ok)} decks com trocas | média {st.mean(ds):+.2f} (erro da média ±{(sum(r['se']**2 for r in ok)**.5/len(ok)):.2f}) | melhoram {sum(r['d']>1.5*r['se'] for r in ok)} | pioram {sum(r['d']<-1.5*r['se'] for r in ok)} | mediana {st.median(ds):+.1f}")
