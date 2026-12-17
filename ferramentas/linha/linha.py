#!/usr/bin/env python3
"""Linha de montagem dos adeptos na nuvem (Felipe 17/12: "ao finalizar já mandar para a próxima estação").

Roda no fim de cada máquina do adepto.yml (input linha=sim), na pasta do repositório, e:
  1. junta o ramo de saída na prova-cartas (conflito só em tabela/notas/casos → junta as listas; outro → para e avisa);
  2. abre a próxima estação:
     SPIRITSEER (escreveu 25 cartas) → EXARCH prova essas 25 · e outro SPIRITSEER pega as 25 seguintes
     EXARCH (provou um lote)        → WRAITHSEER conserta as reprovadas · e outro EXARCH pega 25 do banco sem teste
     WRAITHSEER                     → fim (o EXARCH reconfere no lote seguinte)
Limites (variáveis do repositório): LINHA_LIGADA=nao desliga; LINHA_MAX máquinas ao mesmo tempo (16);
LINHA_TETO_DIA máquinas abertas no dia (80); LINHA_SPIRIT máximo de SPIRITSEER ao mesmo tempo (4);
LINHA_META_RANK só cartas até essa posição de popularidade no EDHREC (10000).
Estado (cartas reservadas e contador de lotes) no ramo linha-estado, para duas máquinas não pegarem a mesma carta.
Uso: python3 linha.py estacao PAPEL SAIDA | escolher escrever|provar K | inicio
"""
import datetime, glob, json, os, re, subprocess, sys, tempfile

REPO = os.environ.get('GITHUB_REPOSITORY', 'CrunkyJager/raio-x-deck')
MAX = int(os.environ.get('LINHA_MAX') or 16)
TETO = int(os.environ.get('LINHA_TETO_DIA') or 80)
META = int(os.environ.get('LINHA_META_RANK') or 10000)   # Felipe 17/12: só as 10.000 mais jogadas (EDHREC); o resto entra sob demanda
_v = os.environ.get('LINHA_SPIRIT', ''); MAX_SPIRIT = int(_v) if _v.strip() else 4   # 0 = escrita pausada
LOTE = 25
MODELO = {'EXARCH': 'claude-sonnet-5-5', 'SPIRITSEER': 'claude-sonnet-5-5', 'WRAITHSEER': 'claude-opus-5-5'}


def sh(*a, ok=False, inp=None):
    r = subprocess.run(list(a), capture_output=True, text=True, input=inp)
    if r.returncode and not ok:
        raise SystemExit(f'falhou: {" ".join(a)[:200]}\n{r.stdout[-1500:]}{r.stderr[-1500:]}')
    return r.stdout if not ok else r


def log(m):
    print(m, flush=True)
    s = os.environ.get('GITHUB_STEP_SUMMARY')
    if s: open(s, 'a').write(m + '\n\n')


# ---------- estado (ramo linha-estado: reservas.txt "tag<TAB>carta", contador.txt) ----------
def estado_le(arq):
    sh('git', 'fetch', '-q', 'origin', 'linha-estado', ok=True)
    r = sh('git', 'show', f'origin/linha-estado:{arq}', ok=True)
    return r.stdout if r.returncode == 0 else ''


def estado_muda(fn, msg):
    """fn(reservas:list[str], contador:int) → (reservas, contador, resultado); grava com push e tenta de novo se outra máquina gravou antes"""
    for _ in range(8):
        sh('git', 'fetch', '-q', 'origin', 'linha-estado')
        res = [l for l in estado_le('reservas.txt').splitlines() if l.strip()]
        cont = int((estado_le('contador.txt') or '0').strip() or 0)
        res2, cont2, out = fn(res, cont)
        d = tempfile.mkdtemp()
        sh('git', 'worktree', 'add', '-q', '--detach', d, 'origin/linha-estado')
        open(f'{d}/reservas.txt', 'w').write('\n'.join(res2) + '\n')
        open(f'{d}/contador.txt', 'w').write(f'{cont2}\n')
        sh('git', '-C', d, 'commit', '-qam', msg, ok=True)
        p = sh('git', '-C', d, 'push', '-q', 'origin', 'HEAD:linha-estado', ok=True)
        sh('git', 'worktree', 'remove', '--force', d, ok=True)
        if p.returncode == 0: return out
    raise SystemExit('não consegui gravar o linha-estado (8 tentativas)')


def reservadas():
    return {l.split('\t', 1)[1] for l in estado_le('reservas.txt').splitlines() if '\t' in l}


def cartas_da_tag(tag):
    return [l.split('\t', 1)[1] for l in estado_le('reservas.txt').splitlines() if l.startswith(tag + '\t')]


# ---------- escolha das cartas ----------
def card_db():
    t = open('cards-db.js', encoding='utf-8').read()
    d = json.loads(t[t.index('{'):t.rindex('}') + 1])
    f = d['fields']; i = {k: f.index(k) for k in ('t', 'r', 'ban')}
    return {n: (c[i['t']], c[i['r']] or 10**9, c[i['ban']]) for n, c in d['cards'].items()}


def no_banco():
    s = set()
    for a in glob.glob('banco/cartas/*.json'):
        try: n = json.load(open(a, encoding='utf-8'))['n']
        except Exception: continue
        s.add(n); s.add(n.split(' // ')[0])
    return s


def escolher(modo, k):
    db, res = card_db(), reservadas()
    if modo == 'escrever':
        feitas = no_banco()
        cand = [n for n, (t, r, ban) in db.items() if not ban and not t.startswith('Basic') and n not in feitas
                and n.split(' // ')[0] not in feitas and n not in res]
    else:  # provar: no banco, sem prova em jogo, não reprovada, sem "falta" (essas vão direto ao WRAITHSEER)
        faltam = [l.strip() for l in sh('node', 'ferramentas/testada.mjs', '--faltam', 'todas').splitlines() if l.strip()]
        rep = set(json.loads(sh('node', 'ferramentas/testada.mjs', '--json')).get('reprovadas', []))
        falta = set()
        for a in glob.glob('banco/cartas/*.json'):
            t = open(a, encoding='utf-8').read()
            if '"falta"' in t:
                try: falta.add(json.loads(t)['n'])
                except Exception: pass
        cand = [n for n in faltam if n not in rep and n not in falta and n not in res]
    rank = lambda n: db.get(n, db.get(n.split(' // ')[0], ('', 10**9, 0)))[1]
    return sorted((n for n in cand if rank(n) <= META), key=rank)[:k]


def reservar(tag, cartas):
    def fn(res, cont): return res + [f'{tag}\t{c}' for c in cartas], cont, None
    estado_muda(fn, f'reserva {tag}: {len(cartas)} cartas')


def novo_lote():
    def fn(res, cont): return res, cont + 1, cont
    return estado_muda(fn, 'contador de lote')


# ---------- lote do EXARCH: cartas verdes e reprovadas pelo arquivo de teste (mesma leitura do testada.mjs) ----------
def cartas_do_lote(t):
    P, R = set(), set()
    for k, n in re.findall(r"^\s*(prova|reprovada)\(\s*['\"]((?:\\.|[^'\"])+)", t, re.M): (P if k == 'prova' else R).add(n.replace("\\'", "'"))
    cs = dict(re.findall(r"^\s*const (\w+)\s*=\s*['\"]((?:\\.|[^'\"])*)['\"]\s*;?\s*$", t, re.M))
    for k, v in re.findall(r"^\s*(prova|reprovada)\(\s*(\w+)\s*,", t, re.M):
        if v in cs: (P if k == 'prova' else R).add(cs[v].replace("\\'", "'"))
    return P - R, R


# ---------- limites ----------
def ocupacao():
    js = json.loads(sh('gh', 'run', 'list', '-R', REPO, '--workflow', 'adepto.yml', '-L', '200', '--json', 'status,conclusion,displayTitle,createdAt'))
    hoje = (datetime.datetime.utcnow() - datetime.timedelta(hours=3)).date()
    ativos = [r for r in js if r['status'] != 'completed']
    dia = [r for r in js if r.get('conclusion') != 'cancelled' and (datetime.datetime.fromisoformat(r['createdAt'].replace('Z', '+00:00')) - datetime.timedelta(hours=3)).date() == hoje]
    return ativos, dia


def pode(papel):
    if (os.environ.get('LINHA_LIGADA') or 'sim') == 'nao': log('linha DESLIGADA (variável LINHA_LIGADA=nao)'); return False
    ativos, dia = ocupacao()
    if len(dia) >= TETO: log(f'teto do dia: {len(dia)} máquinas abertas hoje (LINHA_TETO_DIA={TETO}); não abro {papel}'); return False
    if len(ativos) - 1 >= MAX: log(f'{len(ativos) - 1} máquinas rodando (LINHA_MAX={MAX}); não abro {papel}'); return False
    if papel == 'SPIRITSEER' and (MAX_SPIRIT <= 0 or sum(1 for r in ativos if r['displayTitle'].startswith('adepto SPIRITSEER')) - 1 >= MAX_SPIRIT):
        log(f'SPIRITSEER: limite LINHA_SPIRIT={MAX_SPIRIT}; não abro'); return False
    return True


def ordem(papel, **kv):
    t = sh('git', 'show', f'origin/main:ferramentas/linha/ordens/{papel.lower()}.md')
    for k, v in kv.items(): t = t.replace('{' + k + '}', str(v))
    return t


def dispara(papel, saida, texto):
    idt = datetime.datetime.utcnow().strftime('%m%d%H%M%S') + '-linha'
    sh('gh', 'workflow', 'run', 'adepto.yml', '-R', REPO, '--ref', 'main', '-f', f'papel={papel}', '-f', 'base=prova-cartas',
       '-f', f'saida={saida}', '-f', f'modelo={MODELO[papel]}', '-f', f'id={idt}', '-f', f'ordem={texto}', '-f', 'linha=sim')
    log(f'→ abri {papel} em {saida}')


def abre_exarch(cartas, n=None):
    n = n if n is not None else novo_lote()
    reservar(f'prova-linha-{n}', cartas)
    dispara('EXARCH', f'prova-linha-{n}', ordem('EXARCH', N=n, QTD=len(cartas), LISTA=''.join(f'- {c}\n' for c in cartas)))


def abre_spirit():
    cartas = escolher('escrever', LOTE)
    if not cartas: log('nenhuma carta nova para escrever'); return
    n = novo_lote(); reservar(f'escreve-linha-{n}', cartas)
    dispara('SPIRITSEER', f'escreve-linha-{n}', ordem('SPIRITSEER', LISTA=''.join(f'- {c}\n' for c in cartas)))


# ---------- junção na prova-cartas ----------
UNIAO = ('planejamento/provas-falhas.md', 'NOTAS.md')


def junta(saida):
    for tentativa in range(6):
        sh('git', 'fetch', '-q', 'origin', 'prova-cartas', saida)
        sh('git', 'checkout', '-q', '-B', 'linha-junta', 'origin/prova-cartas')
        m = sh('git', 'merge', '-q', '--no-edit', f'origin/{saida}', '-m', f'linha: junta {saida} no prova-cartas', ok=True)
        if m.returncode:
            for f in sh('git', 'diff', '--name-only', '--diff-filter=U').split():
                if f.startswith('banco/testes/') and f.endswith('.json'):
                    a = json.loads(sh('git', 'show', f':2:{f}')); b = json.loads(sh('git', 'show', f':3:{f}'))
                    vis = {(c.get('carta'), c.get('situacao')) for c in a.get('casos', [])}
                    a.setdefault('casos', []).extend(c for c in b.get('casos', []) if (c.get('carta'), c.get('situacao')) not in vis)
                    open(f, 'w', encoding='utf-8').write(json.dumps(a, ensure_ascii=False, indent=2) + '\n')
                elif f in UNIAO or f.startswith('planejamento/adeptos/'):
                    tmp = tempfile.mkdtemp(); x = {}
                    for s, nm in ((1, 'base'), (2, 'nos'), (3, 'eles')):
                        x[nm] = f'{tmp}/{nm}'; open(x[nm], 'w', encoding='utf-8').write(sh('git', 'show', f':{s}:{f}', ok=True).stdout)
                    sh('git', 'merge-file', '--union', x['nos'], x['base'], x['eles'], ok=True)
                    open(f, 'w', encoding='utf-8').write(open(x['nos'], encoding='utf-8').read())
                else:
                    sh('git', 'merge', '--abort', ok=True)
                    log(f'CONFLITO em {f} juntando {saida}: fica para o FARSEER (ramo {saida} enviado, nada juntado)'); return False
                sh('git', 'add', f)
            sh('git', 'commit', '-q', '--no-edit')
        c = sh('npm', 'run', '-s', 'check', ok=True)
        if c.returncode:
            log(f'check falhou depois de juntar {saida}: não juntei (fica para o FARSEER)\n{c.stdout[-800:]}'); return False
        if sh('git', 'push', '-q', 'origin', 'HEAD:prova-cartas', ok=True).returncode == 0:
            log(f'juntado {saida} → prova-cartas {sh("git", "rev-parse", "--short", "HEAD").strip()}'); return True
        log(f'prova-cartas andou (outra máquina juntou antes); tento de novo ({tentativa + 1})')
    log(f'não consegui enviar {saida} à prova-cartas em 6 tentativas'); return False


# ---------- estação ----------
def estacao(papel, saida):
    if not junta(saida): sys.exit(1)
    if papel == 'SPIRITSEER':
        feitas = no_banco()
        cartas = [c for c in cartas_da_tag(saida) if c in feitas or c.split(' // ')[0] in feitas]
        log(f'{len(cartas)} cartas escritas por {saida}')
        if cartas and pode('EXARCH'): abre_exarch(cartas)
        if pode('SPIRITSEER'): abre_spirit()
    elif papel == 'EXARCH':
        n = re.sub(r'\D', '', saida.rsplit('-', 1)[-1]); arq = f'src/motor/testes/prova/mesa-lote{n}.test.ts'
        if os.path.exists(arq):
            P, R = cartas_do_lote(open(arq, encoding='utf-8').read())
            log(f'lote {n}: {len(P)} verdes, {len(R)} reprovadas')
            if R and pode('WRAITHSEER'):
                dispara('WRAITHSEER', f'conserto-linha-{n}', ordem('WRAITHSEER', N=n, LISTA=''.join(f'- {c}\n' for c in sorted(R))))
        if pode('EXARCH'):
            cartas = escolher('provar', LOTE)
            if cartas: abre_exarch(cartas)
    else:
        log(f'{papel} {saida}: juntado; fim da linha')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['estacao']: estacao(a[1], a[2])
    elif a[:1] == ['escolher']: print('\n'.join(escolher(a[1], int(a[2]))))
    elif a[:1] == ['inicio']:   # o FARSEER liga a linha: um SPIRITSEER e um EXARCH
        if pode('SPIRITSEER'): abre_spirit()
        if pode('EXARCH'): abre_exarch(escolher('provar', LOTE))
    else: print(__doc__)
