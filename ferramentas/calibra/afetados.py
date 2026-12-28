# Quais decks do banco de 30 a mudança atinge (Felipe 28/12: mudou 3 cartas, não precisa rodar os 30).
# Uso: python3 ferramentas/calibra/afetados.py BASE [TOPO=HEAD]  → imprime os decks (vírgula) ou TODOS. BASE = ramo/commit de antes (ex.: origin/main).
# Regras: carta em banco/cartas mudou → decks que têm a carta. Motor (src/motor, fora de testes) mudou → palavras do diff que
# aparecem em poucas cartas (op/kw/gatilho novo) → decks com essas cartas; palavra nenhuma rara → TODOS.
# Análise/sugestões (src/analise, src/montar), dados ou banco.json mudaram → TODOS (mudam as trocas de todo deck).
import json, os, re, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(R, 'ferramentas', 'calibra')
RARA = 40    # palavra em mais cartas que isso é campo comum (revelar, quando…): o código lê, não quer dizer que mudou. O banco cheio de domingo pega o que escapar
def git(*a): return subprocess.run(['git', '-C', R, *a], capture_output=True, text=True, check=True).stdout
def nome(x): return x.split(' // ')[0].strip().lower()
def decks_com(cartas, banco):
    return {k for k, d in banco.items() for ln in d['lista'].splitlines()
            if (m := re.match(r'\s*\d+x?\s+(.+?)\s*(\(|$)', ln)) and nome(m.group(1)) in cartas}
def main(base, topo='HEAD'):
    banco = json.load(open(os.path.join(D, 'banco.json')))
    mud = [f for f in git('diff', '--name-only', f'{base}...{topo}').splitlines() if f]
    eh_teste = lambda f: '/testes/' in f or '__snapshots__' in f or f.endswith(('.test.ts', '.snap'))
    todos = [f for f in mud if not eh_teste(f) and f.startswith(('src/analise/', 'src/montar/', 'src/dados/')) or f.endswith('calibra/banco.json')]
    if todos: return 'TODOS', f'mexeu em {todos[0]}'
    cartas = set(); motivo = []
    for f in mud:
        if f.startswith('banco/cartas/') and f.endswith('.json'):
            try: cartas.add(nome(json.loads(git('show', f'{topo}:{f}'))['n']))
            except subprocess.CalledProcessError: pass   # carta apagada
    if cartas: motivo.append(f'{len(cartas)} cartas mexidas')
    motor = [f for f in mud if f.startswith('src/motor/') and not eh_teste(f)]
    if motor:
        linhas = [l[1:] for l in git('diff', f'{base}...{topo}', '--', *motor).splitlines() if l[:1] in '+-' and l[:3] not in ('+++', '---')]
        pal = set(re.findall(r'\b[a-z][A-Za-z0-9_]{3,}', '\n'.join(linhas)))
        uso = {}   # palavra → cartas que a usam no json
        def termos(o, acc):   # chaves do json + valor de op/k/ev (efeito, palavra-chave, gatilho): o vocabulário que o motor lê
            if isinstance(o, dict):
                for k, v in o.items():
                    acc.add(k)
                    if k in ('op', 'k', 'ev') and isinstance(v, str): acc.add(v)
                    termos(v, acc)
            elif isinstance(o, list):
                for v in o: termos(v, acc)
            return acc
        for arq in os.listdir(os.path.join(R, 'banco', 'cartas')):
            c = json.load(open(os.path.join(R, 'banco', 'cartas', arq)))
            for w in pal & termos(c, set()): uso.setdefault(w, set()).add(nome(c['n']))
        raras = {w: c for w, c in uso.items() if len(c) <= RARA}
        if not raras: return 'TODOS', f'motor mudou ({motor[0]}) sem palavra própria de poucas cartas'
        for c in raras.values(): cartas |= c
        motivo.append('motor: ' + ', '.join(sorted(raras)[:8]))
    if not cartas: return '', 'nada que mude a Mesa nos decks'
    ds = decks_com(cartas, banco)
    return ','.join(sorted(ds)), '; '.join(motivo) + f' → {len(ds)}/{len(banco)} decks'
if __name__ == '__main__':
    so, por = main(*(sys.argv[1:3] or ['origin/main']))
    print(so); print(por, file=sys.stderr)
