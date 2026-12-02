# Roda a Mesa (todas as trocas ligadas × lista original, window.RAIOX_MEDIR) nos decks do banco.json e grava banco_<tag>.json.
# Uso: `node ferramentas/db/pedacos.mjs` (gera db/) e servidor na 8765 (T43: `npx vite --port 8765 --strictPort`); ~/.venv-pw/bin/python ferramentas/calibra/banco_mesa.py TAG [N=500] [paralelo=4]
# LOTE=10 mede só os próximos 10 que faltam (retoma do json); PORTA=8766 usa outro servidor (medir dois ramos lado a lado).
# T44: SEMBANCO=1 desliga o banco próprio (RAIOX.semBanco) e mede só com etiquetas + regex, na mesma versão.
import json, os, sys, time, statistics as st
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__))
tag = sys.argv[1]; N = sys.argv[2] if len(sys.argv) > 2 else '500'; PAR = int(sys.argv[3]) if len(sys.argv) > 3 else 4
banco = json.load(open(os.path.join(D, 'banco.json')))
OUT = os.path.join(D, f'banco_{tag}.json')
def um(path, sem=os.environ.get('SEMBANCO') == '1'):
    lista = banco[path]['lista']
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1400, 'height': 1000}); erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        try:
            pg.goto('http://localhost:%s/?x=%d' % (os.environ.get('PORTA', '8765'), time.time())); pg.wait_for_function("!!(window.RAIOX && window.RAIOX.semBanco)", timeout=120000)
            pg.evaluate("localStorage.setItem('raiox:n','%s'); localStorage.setItem('raiox:refsMeta','0')" % N)
            pg.reload(); pg.wait_for_function("!!(window.RAIOX && window.RAIOX.semBanco)", timeout=120000)
            if sem: pg.evaluate("RAIOX.semBanco(true)")
            # T49: o run baixa antes os pedaços do banco por cor; espera a análise pronta em vez de um tempo fixo
            pg.fill('#deck-in', lista); pg.evaluate("RAIOX.run()"); pg.wait_for_function("RAIOX.last && !RAIOX.last.empty", timeout=120000); pg.wait_for_timeout(500)
            pg.evaluate("location.hash='#trocas'"); pg.wait_for_timeout(3000)
            sw = pg.evaluate("RAIOX.swaps().filter(s=>s.on).map(s=>s.out+' → '+s.inn)")
            if not sw: return path, {'sw': [], 'd': 0, 'se': 0, 'base': None, 'erros': erros}
            pg.evaluate("location.hash='#mesa'"); pg.wait_for_timeout(1500)
            # T44: só a lista original × todas as trocas (2 torneios pelo 'variantes'; o botão "Testar trocas" joga 12)
            # T44 P4: com limite de tempo (MEDIDA_MAX minutos, padrão 25): a medida roda no Worker e a página fica livre para a espera
            pg.evaluate("n => { window.__M = null; window.RAIOX_MEDIR(n).then(r => { window.__M = r; }, e => { window.__M = { erro: String(e) }; }); }", int(N))
            pg.wait_for_function("!!window.__M", timeout=int(float(os.environ.get('MEDIDA_MAX', '25')) * 60000), polling=5000)
            T = pg.evaluate("window.__M")
            if 'erro' in T: raise RuntimeError(T['erro'])
            return path, {'sw': T['sw'], 'N': T['N'], 'd': T['todas']['d'], 'se': T['todas']['se'], 'base': T['base'], 'todas': T['todas'], 'erros': erros}
        except Exception as e:
            return path, {'falha': str(e)[:300], 'erros': erros}
        finally: b.close()
if __name__ == '__main__':
    res = json.load(open(OUT)) if os.path.exists(OUT) else {}
    faltam = [k for k in banco if k not in res or 'falha' in res[k]]
    if os.environ.get('LOTE'): faltam = faltam[:int(os.environ['LOTE'])]
    with ThreadPoolExecutor(PAR) as ex:
        for path, r in ex.map(um, faltam):
            res[path] = r; json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
            print(f"{path:55s} " + (f"falha {r['falha'][:80]}" if 'falha' in r else f"{len(r['sw']):2d} trocas  {r['d']:+5.1f} ±{r['se']:.1f}  base {r['base']['wr']:.3f} t{r['base']['tMed']:.1f} → {r['todas']['wr']:.3f} t{r['todas']['tMed']:.1f}"), flush=True)
    ok = [r for r in res.values() if 'falha' not in r and r['sw']]
    ds = [r['d'] for r in ok]
    if not ok: sys.exit(f'{tag}: nenhum deck medido ainda')
    print(f"\n{tag}: {len(ok)} decks com trocas | média {st.mean(ds):+.2f} (erro da média ±{(sum(r["se"]**2 for r in ok)**.5/len(ok)):.2f}) | melhoram {sum(r['d']>1.5*r['se'] for r in ok)} | pioram {sum(r['d']<-1.5*r['se'] for r in ok)} | mediana {st.median(ds):+.1f}")
