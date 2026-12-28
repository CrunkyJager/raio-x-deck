# Roda a Mesa (todas as trocas ligadas × lista original) nos decks do banco.json e grava banco_<tag>.json.
# Uso: servidor na 8765 (T43: `npx vite --port 8765 --strictPort`); ~/.venv-pw/bin/python ferramentas/calibra/banco_mesa.py TAG [N=200] [paralelo=4]
# LOTE=10 mede só os próximos 10 que faltam (retoma do json); PORTA=8766 usa outro servidor (medir dois ramos lado a lado).
import json, os, sys, time, statistics as st
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
import urllib.request
# trava (28/12): servidor sem db/ (vite direto, sem o predev pedacos.mjs) devolve o index.html e todo deck falha por tempo
try: json.loads(urllib.request.urlopen('http://localhost:%s/db/indice.json' % os.environ.get('PORTA', '8765'), timeout=10).read(1 << 26))
except Exception as x: sys.exit('servidor sem db/indice.json (%s): rode node ferramentas/db/pedacos.mjs ou npm run dev' % x)
D = os.path.dirname(os.path.abspath(__file__))
tag = sys.argv[1]; N = sys.argv[2] if len(sys.argv) > 2 else '200'; PAR = int(sys.argv[3]) if len(sys.argv) > 3 else 4
banco = json.load(open(os.path.join(D, 'banco.json')))
OUT = os.path.join(D, f'banco_{tag}.json')
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
def um(path):
    lista = banco[path]['lista']
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1400, 'height': 1000}); erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        try:
            pg.goto('http://localhost:%s/?x=%d' % (os.environ.get('PORTA', '8765'), time.time())); pg.wait_for_function("!!window.RAIOX", timeout=60000)
            pg.evaluate("localStorage.setItem('raiox:n','%s'); localStorage.setItem('raiox:refsMeta','0'); localStorage.setItem('raiox:trocasMin','0'); localStorage.setItem('raiox:soTodas','%s')" % (N, '0' if os.environ.get('PARES') else '1'))   # só base × todas: ~7× mais rápido
            if FATIA is not None: pg.evaluate("localStorage.setItem('raiox:semente','%d')" % (20261119 + 7919 * FATIA))
            pg.reload(); pg.wait_for_function("!!window.RAIOX", timeout=60000)
            pg.fill('#deck-in', lista); pg.evaluate("RAIOX.run()")
            # T49 (v0.80.0): as cartas vêm em pedaços por cor; o run() baixa as cores do deck e só então analisa
            pg.wait_for_function("RAIOX.last && RAIOX.last.cmds && RAIOX.last.cmds.length > 0", timeout=120000); pg.wait_for_timeout(1500)
            pg.evaluate("location.hash='#trocas'"); pg.wait_for_timeout(3000)
            sw = pg.evaluate("RAIOX.swaps().filter(s=>s.on).map(s=>s.out+' → '+s.inn)")
            if not sw: return path, {'sw': [], 'd': 0, 'se': 0, 'base': None, 'erros': erros}
            pg.evaluate("location.hash='#mesa'"); pg.wait_for_timeout(1500)
            pg.locator('#m-tro').click()
            # 17/12: erro no Worker (a Mesa mostra "O motor falhou" em #m-out) para na hora; antes esperava as 2 h (Vivi na v0.313)
            pg.wait_for_function("(window.RAIOX_TESTE && window.RAIOX_TESTE.todas) || /O motor falhou/.test((document.querySelector('#m-out') || {}).textContent || '')", timeout=7200000, polling=2000)
            falhou = pg.evaluate("(document.querySelector('#m-out .v-bad') || {}).textContent || ''")
            if falhou and not pg.evaluate("!!(window.RAIOX_TESTE && window.RAIOX_TESTE.todas)"): return path, {'falha': falhou[:300], 'erros': erros}
            T = pg.evaluate("(()=>{const T=window.RAIOX_TESTE;return {base:T.base, todas:T.todas, pares:T.pares.map(t=>[t.out,t.inn,t.d,t.se])}})()")
            return path, {'sw': sw, 'd': T['todas']['d'], 'se': T['todas']['se'], 'base': T['base'], 'pares': T['pares'], 'erros': erros}
        except Exception as e:
            return path, {'falha': str(e)[:300], 'erros': erros}
        finally: b.close()
FATIA = None
faltam = [k for k in banco if k not in res or 'falha' in res[k]]
if os.environ.get('LOTE'): faltam = faltam[:int(os.environ['LOTE'])]
if os.environ.get('DESDE'):   # 28/12 (Felipe): só os decks que a mudança desde DESDE atinge (afetados.py); TODOS = sem filtro
    sys.path.insert(0, D); from afetados import main as afetados
    so, por = afetados(os.environ['DESDE']); print(f'decks atingidos: {por}', flush=True)
    if so == '': print('nenhum deck do banco atingido: nada a medir'); sys.exit(0)
    if so != 'TODOS': os.environ['SO'] = ','.join(x for x in [os.environ.get('SO', ''), so] if x)
if os.environ.get('SO'): faltam = [k for k in faltam if any(x in k for x in os.environ['SO'].split(','))]   # T68: só estes decks (pedaço do nome)
if os.environ.get('PARTE'):   # 16/12: PARTE=k/N roda só os decks de índice ≡ k (mod N) — banco dividido em N máquinas no CI
    # SOZINHOS (pedaços do nome, vírgula): decks longos ganham a última máquina só para eles (Vivi leva ~1 h)
    k, n = map(int, os.environ['PARTE'].split('/')); soz = [x for x in os.environ.get('SOZINHOS', '').split(',') if x]
    eh = lambda x: any(z in x for z in soz)
    # FATIAS=F: as F últimas máquinas jogam os SOZINHOS, cada uma com N/F partidas e semente própria (banco_junta.py soma as fatias)
    F = int(os.environ.get('FATIAS', '1')) if soz else 0
    if soz and k >= n - F:
        FATIA = k - (n - F); N = str(max(1, int(N) // F)); faltam = [x for x in faltam if eh(x)]
    else: faltam = [x for i, x in enumerate([y for y in faltam if not eh(y)]) if i % (n - F) == k]
with ThreadPoolExecutor(PAR) as ex:
    for path, r in ex.map(um, faltam):
        res[path if FATIA is None else f'{path}#{FATIA}'] = r; json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
        print(f"{path:55s} " + (f"falha {r['falha'][:80]}" if 'falha' in r else f"{len(r['sw']):2d} trocas  {r['d']:+5.1f} ±{r['se']:.1f}  base {r['base']}"), flush=True)
        if os.environ.get('PARES') and 'pares' in r:   # T68: com PARES=1, o delta de cada troca sozinha
            for sai, entra, d, se in r['pares']: print(f"    {sai} → {entra}: {d if d is None else f'{d:+.1f} ±{se:.1f}'}", flush=True)
ok = [r for r in res.values() if 'falha' not in r and r['sw']]
ds = [r['d'] for r in ok]
if ds: print(f"\n{tag}: {len(ok)} decks com trocas | média {st.mean(ds):+.2f} (erro da média ±{(sum(r["se"]**2 for r in ok)**.5/len(ok)):.2f}) | melhoram {sum(r['d']>1.5*r['se'] for r in ok)} | pioram {sum(r['d']<-1.5*r['se'] for r in ok)} | mediana {st.median(ds):+.1f}")
