# T44 P4: com o banco × sem o banco, deck a deck (os dois braços do mesmo deck em sequência), gravando por deck em
# banco_<tag>com.json e banco_<tag>sem.json (mesmo formato do banco_mesa.py, que faz cada medida).
# Uso (vite na 8765): nice -n 15 ~/.venv-pw/bin/python ferramentas/calibra/t44_medida.py TAG [N=500] [paralelo=3]
# Antes de cada medida olha a memória e a carga: "available" < 1500 MB ou carga de 1 min > 10 → paralelo cai em 1 (até 1).
# PARAR_AS=23:30 (padrão): não começa medida nova depois desse horário. MEDIDA_MAX=25 (min): medida que passa disso vira 'falha' (banco_mesa.py).
# 'laço': partidas cortadas pelo teto do modo leve (src/mesa/arena-nova.ts), original → todas as trocas.
# 'erro': partidas em que o motor lançou exceção (modo leve: fim 'erro', vence quem tem mais permanentes, como no laço).
import json, os, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
sys.argv = [sys.argv[0]] + sys.argv[1:]
tag = sys.argv[1]; N = sys.argv[2] if len(sys.argv) > 2 else '500'; PAR = int(sys.argv[3]) if len(sys.argv) > 3 else 3
sys.argv = [sys.argv[0], tag + 'com', N]
import banco_mesa as bm
D = os.path.dirname(os.path.abspath(__file__))
OUT = {sem: os.path.join(D, f'banco_{tag}{"sem" if sem else "com"}.json') for sem in (False, True)}
RES = {sem: (json.load(open(f)) if os.path.exists(f) else {}) for sem, f in OUT.items()}
trava = threading.Condition(); par = [PAR]; ativos = [0]
hh, mm = map(int, os.environ.get('PARAR_AS', '23:30').split(':'))
def tarde(): t = time.localtime(); return (t.tm_hour, t.tm_min) >= (hh, mm)
def folga():
    disp = next(int(l.split()[1]) // 1024 for l in open('/proc/meminfo') if l.startswith('MemAvailable'))
    return disp, os.getloadavg()[0]
def mede(job):
    path, sem = job
    if tarde(): return
    disp, carga = folga()
    with trava:
        if (disp < 1500 or carga > 10) and par[0] > 1:
            par[0] -= 1; print(f'  [guarda] disponível {disp} MB, carga {carga:.1f} → paralelo {par[0]}', flush=True)
        while ativos[0] >= par[0]: trava.wait()
        if tarde(): trava.notify_all(); return
        ativos[0] += 1
    try:
        t0 = time.time(); _, r = bm.um(path, sem)
    finally:
        with trava: ativos[0] -= 1; trava.notify_all()
    with trava:
        if True:
            RES[sem][path] = r; json.dump(RES[sem], open(OUT[sem], 'w'), ensure_ascii=False, indent=1)
            braco = 'sem' if sem else 'com'
            txt = f"falha {r['falha'][:80]}" if 'falha' in r else (f"{len(r['sw']):2d} trocas  {r['d']:+5.1f} ±{r['se']:.1f}  vit {r['base']['wr']:.3f} → {r['todas']['wr']:.3f}  turno {r['base']['tMed']:.1f} → {r['todas']['tMed']:.1f}  laço {r['base'].get('laco', '?')} → {r['todas'].get('laco', '?')}  erro {r['base'].get('erro', '?')} → {r['todas'].get('erro', '?')}" if r['sw'] else 'sem trocas')
            print(f"{time.strftime('%H:%M')} {braco} {path:45s} {txt}  ({time.time()-t0:.0f} s)", flush=True)
REFAZ = os.environ.get('REFAZ_FALHA') == '1'   # padrão: falha (timeout) não é refeita sozinha
jobs = [(k, sem) for k in bm.banco for sem in (False, True) if k not in RES[sem] or (REFAZ and 'falha' in RES[sem][k])]
print(f'{len(jobs)} medidas a fazer, N={N}, paralelo {PAR}', flush=True)
with ThreadPoolExecutor(PAR) as ex: list(ex.map(mede, jobs))
