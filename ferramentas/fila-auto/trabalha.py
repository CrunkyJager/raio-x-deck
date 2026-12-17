#!/usr/bin/env python3
"""T46 — fila automática de cartas pelo PC (ideia do Edigar, 25/11).

Pedidos chegam como listas de deck em ~/.cache/raiox/fila-auto/pedidos/*.txt (quem põe lá: o leitor da planilha
do Apps Script, ou à mão). Este script pega o pedido mais antigo, acha as cartas fora do banco, chama `claude -p`
(conta do PC: Max no trabalho, Pro em casa) para escrevê-las em lotes, roda valida.py e os testes e faz commit
num ramo `fila-auto`. Carta escrita aqui sai com rev.por = "fila-auto" (provisória até revisão).
T70 (Felipe 10/12, "vamos ter que fazer todas as cartas"): sem pedido colado, a fila não fica parada — gera o pedido
fundo.txt com as próximas cartas fora do banco por popularidade (edhrec_rank do Scryfall, só legais em Commander).
Pedido colado (planilha, Firestore, à mão) sempre passa na frente do fundo.

uso: python3 ferramentas/fila-auto/trabalha.py [--firestore] [--planilha] [--seco] [--teto N] [--lote N] [--repo CAMINHO] [--sem-push]
  --firestore antes, traz a main e transforma as faltas que a Mesa grava no Firestore (ferramentas/faltas.mjs) num pedido
  --planilha  antes, pega 1 pedido novo do web app (Apps Script em apps-script/)
  --seco   não chama o Claude nem faz commit: só mostra o que faria
  --teto   cartas por dia neste PC (padrão 300; casa/Pro: 50)
  --sem-fundo  sem pedido colado, não gera o fundo por popularidade (nuvem: só o que os jogadores pediram)
  --model  modelo do claude -p (padrão claude-opus-5-5; nunca Fable)
  --publica  no fim, leva o ramo da fila para a main (só fast-forward, com npm run check + ferramentas/ci/verifica.py
             verdes); o CI publica o site. Rejeitado (main andou) → tenta de novo na próxima volta do cron.
Sem custo de API: usa o `claude` logado no PC.
"""
import datetime, json, os, re, subprocess, sys, time

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.expanduser('~/.cache/raiox/fila-auto')
PED, FEITOS, CONTA = (os.path.join(BASE, d) for d in ('pedidos', 'feitos', 'conta'))
TRAVA = os.path.join(BASE, 'trava')
BASICOS = {'Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Wastes'}
SECOES = {'commander', 'deck', 'sideboard', 'maybeboard', 'companion'}
FUNDO = 'fundo.txt'   # T70: pedido gerado pela própria fila quando não há pedido colado


def arg(nome, padrao):
    return sys.argv[sys.argv.index(nome) + 1] if nome in sys.argv else padrao


def nome_da_linha(l):
    """'1x Sol Ring (C21) 263' / 'Sol Ring' → 'Sol Ring' (None se a linha não é carta)"""
    l = l.strip()
    if not l or l.startswith(('#', '//')) or l.endswith(':') or l.lower() in SECOES:
        return None
    m = re.match(r'(\d+)x?\s+(.+)$', l)
    nome = m.group(2) if m else l
    return re.sub(r'\s*\([A-Z0-9]+\).*$', '', nome).replace(' *F*', '').strip() or None


def faltam(texto, repo):
    oraculo = oraculo_de(repo)
    feitas = oraculo.nossas()
    vistos, fora, sem_oracle = set(), [], []
    for l in texto.splitlines():
        n = nome_da_linha(l)
        if not n or n in BASICOS or n in vistos:
            continue
        vistos.add(n)
        c = oraculo.acha(n)
        if not c:
            sem_oracle.append(n)
            continue
        if c['name'] not in feitas and n not in feitas:
            fora.append(c['name'])
    return fora, len(vistos), sem_oracle


def oraculo_de(repo):
    sys.path.insert(0, os.path.join(repo, 'banco', 'ferramentas'))
    import oraculo
    return oraculo


def populares(repo, n):
    """T70: as n cartas mais jogadas (menor edhrec_rank) legais em Commander e ainda fora do banco"""
    oraculo = oraculo_de(repo)
    feitas, vistas, out = oraculo.nossas(), set(), []
    for c in sorted((c for c in oraculo.carrega().values() if c.get('edhrec_rank')), key=lambda c: c['edhrec_rank']):
        nome = c['name']
        if nome in vistas:
            continue
        vistas.add(nome)
        if (c.get('legalities') or {}).get('commander') != 'legal' or 'Basic' in c.get('type_line', '').split(' — ')[0]:
            continue
        if nome in feitas or nome.split(' // ')[0] in feitas:
            continue
        out.append(nome)
        if len(out) >= n:
            break
    return out


def horario_sac(agora=None):
    """True no horário do SAC (seg–sex, 7h às 19h): aí a fila só faz carta colada, o fundo espera (FARSEER 10/12)."""
    agora = agora or datetime.datetime.now()
    return agora.weekday() < 5 and 7 <= agora.hour < 19


def proximo(repo, n, seco=False, agora=None):
    """pedido da vez → (arquivo, texto): o colado mais antigo (a qualquer hora); sem colado e fora do horário do SAC,
    o fundo (grava pedidos/fundo.txt, menos no --seco). (None, '') se não há nada a fazer."""
    coladas = sorted((os.path.getmtime(os.path.join(PED, f)), f) for f in os.listdir(PED) if f.endswith('.txt') and f != FUNDO)
    if coladas:
        arq = coladas[0][1]
        return arq, open(os.path.join(PED, arq)).read()
    if '--sem-fundo' in sys.argv:   # nuvem (17/12): só o que os jogadores pediram; o fundo é dos lotes dos adeptos
        return None, ''
    if horario_sac(agora):
        return None, ''
    p = os.path.join(PED, FUNDO)
    if os.path.exists(p):   # fundo de uma volta que não terminou: segue com ele (faltam() tira o que já entrou)
        texto = open(p).read()
        if faltam(texto, repo)[0]:
            return FUNDO, texto
    nomes = populares(repo, n)
    if not nomes:
        return None, ''
    texto = '\n'.join(nomes) + '\n'
    if not seco:
        open(p, 'w').write(texto)
    return FUNDO, texto


def gasto_hoje():
    os.makedirs(CONTA, exist_ok=True)
    p = os.path.join(CONTA, datetime.date.today().isoformat())
    return int(open(p).read() or 0) if os.path.exists(p) else 0, p


def roda(cmd, repo, tempo=900):
    r = subprocess.run(cmd, cwd=repo, capture_output=True, text=True, timeout=tempo)
    return r.returncode, (r.stdout + r.stderr)[-3000:]


def escreve(cartas, repo):
    """um claude -p por lote; devolve (ok, saída)"""
    ordem = open(os.path.join(AQUI, 'ordem.md')).read().replace('{CARTAS}', '\n'.join('- ' + c for c in cartas))
    cmd = ['timeout', '1500', 'claude', '-p', ordem, '--model', arg('--model', 'claude-opus-5-5'),   # nunca Fable (Felipe 16/12) '--permission-mode', 'acceptEdits',
           '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--disable-slash-commands',
           '--max-turns', '80', '--output-format', 'json',
           '--allowedTools', 'Read,Write,Edit,Glob,Grep,Bash(python3 banco/*),Bash(grep *),Bash(cut *),Bash(ls *)']
    return roda(cmd, repo, 1600)


CFG = os.path.expanduser('~/.config/raiox')


def web(**q):
    """chama o web app da planilha (url e chave em ~/.config/raiox/fila-url e fila-chave)"""
    import urllib.parse, urllib.request
    url = open(os.path.join(CFG, 'fila-url')).read().strip()
    q['chave'] = open(os.path.join(CFG, 'fila-chave')).read().strip()
    with urllib.request.urlopen(url + '?' + urllib.parse.urlencode(q), timeout=60) as r:
        return json.loads(r.read().decode())


def busca_planilha():
    """pega 1 pedido 'novo' da planilha e grava em pedidos/<id>.txt"""
    try:
        r = web(acao='pegar', pc=os.uname().nodename)
    except Exception as e:
        print('planilha fora do ar:', e); return
    if r.get('id'):
        open(os.path.join(PED, r['id'] + '.txt'), 'w').write(r['deck'])
        print('pedido novo da planilha:', r['id'])


def atualiza(repo):
    """o ramo da fila parte da main de hoje (senão escreve carta que já existe); False se não deu"""
    lock = lambda: roda(['git', 'rev-parse', 'HEAD:package-lock.json'], repo)[1]
    antes = lock()
    roda(['git', 'fetch', '-q', 'origin'], repo)
    r, saida = roda(['git', 'merge', '-q', '--no-edit', 'origin/main'], repo)
    if r:
        roda(['git', 'merge', '--abort'], repo); print('não juntei a main no ramo da fila:\n' + saida[-600:])
    elif lock() != antes:
        roda(['npm', 'ci', '--no-audit', '--no-fund'], repo, 900)
    return not r


def busca_firestore(repo):
    """Felipe 02/12: a Mesa grava as cartas do deck fora do banco em faltas/<nome> (src/mesa/faltas.ts) → pedidos/firestore.txt"""
    r, saida = roda(['node', 'ferramentas/faltas.mjs', '--json'], repo, 120)
    if r:
        print('Firestore fora do ar:', saida[-300:]); return
    nomes = [x['nome'] for x in json.loads(saida.strip().splitlines()[-1])]
    p = os.path.join(PED, 'firestore.txt')
    if nomes:
        open(p, 'w').write('\n'.join(nomes) + '\n'); print(f'Firestore: {len(nomes)} cartas pedidas pela Mesa')
    elif os.path.exists(p):
        os.remove(p)


def avisa_planilha(arq, estado, n):
    if re.fullmatch(r'[0-9a-f]{8}\.txt', arq):
        try: web(acao='marcar', id=arq[:-4], estado=estado, cartas=n)
        except Exception as e: print('não marquei na planilha:', e)


def main():
    seco = '--seco' in sys.argv
    teto, lote = int(arg('--teto', 300)), int(arg('--lote', 10))
    repo = os.path.abspath(arg('--repo', os.path.join(AQUI, '..', '..')))
    for d in (PED, FEITOS):
        os.makedirs(d, exist_ok=True)
    if '--firestore' in sys.argv:
        if not seco and not atualiza(repo):
            return 1
        busca_firestore(repo)
    if '--planilha' in sys.argv and not seco:
        busca_planilha()
    if os.path.exists(TRAVA) and time.time() - os.path.getmtime(TRAVA) < 3600:
        print('outro trabalhador rodando (trava)'); return 0
    usado, conta = gasto_hoje()
    if usado >= teto:
        print(f'teto do dia: {usado}/{teto}'); return 0
    arq, texto = proximo(repo, lote, seco)
    if not arq:
        print('fila vazia (fundo só fora do horário do SAC)' if horario_sac() else 'fila vazia (e nenhuma carta legal fora do banco)')
        return 0
    if arq == FUNDO:
        print('sem pedido colado: fundo por popularidade (edhrec_rank)')
    fora, total, sem = faltam(texto, repo)
    print(f'{arq}: {total} cartas, {len(fora)} fora do banco' + (f', sem Oracle: {", ".join(sem)}' if sem else ''))
    fazer = fora[:teto - usado]
    if seco:
        for i in range(0, len(fazer), lote):
            print(f'  lote {i // lote + 1}: ' + ' · '.join(fazer[i:i + lote]))
        print(f'  hoje {usado}/{teto}; sobram {len(fora) - len(fazer)} para amanhã'); return 0
    open(TRAVA, 'w').write(str(os.getpid()))
    try:
        for i in range(0, len(fazer), lote):
            parte = fazer[i:i + lote]
            ok, saida = escreve(parte, repo)
            v, sv = roda(['python3', 'banco/valida.py'], repo)
            # carta nova que o motor ainda não joga muda a cobertura (carta.test confere src/mesa/cobertura.json)
            roda(['node', 'ferramentas/motor-cobertura.mjs', '--por-carta', 'src/mesa/cobertura.json'], repo)
            t, st = roda(['npx', 'vitest', 'run'], repo)
            if v or t:
                roda(['git', 'checkout', '--', 'banco', 'src/mesa/cobertura.json'], repo); roda(['git', 'clean', '-fdq', 'banco/cartas', 'banco/testes'], repo)
                print(f'  lote {i // lote + 1} REPROVADO (valida {v}, testes {t}); desfeito\n' + sv[-600:] + st[-600:])
                avisa_planilha(arq, 'erro', usado); return 1
            roda(['git', 'add', 'banco', 'src/mesa/cobertura.json'], repo)
            roda(['git', 'commit', '-qm', f'fila-auto: {len(parte)} cartas provisórias do pedido {arq} ({", ".join(parte[:4])}…)'], repo)
            usado += len(parte); open(conta, 'w').write(str(usado))
            print(f'  lote {i // lote + 1}: {len(parte)} cartas ok (hoje {usado}/{teto})')
        if '--sem-push' not in sys.argv:
            roda(['git', 'push', '-q', 'origin', 'HEAD:fila-auto'], repo)
        if len(fazer) == len(fora):
            feito = f'fundo-{datetime.datetime.now():%Y%m%d-%H%M}.txt' if arq == FUNDO else arq
            os.replace(os.path.join(PED, arq), os.path.join(FEITOS, feito))
            avisa_planilha(arq, 'feito', len(fora))
    finally:
        os.path.exists(TRAVA) and os.remove(TRAVA)
    return 0


def publica(repo):
    """T46 (09/12): carta provisória chega ao site sem mão humana. Só com os mesmos portões do CI, e nunca força."""
    roda(['git', 'fetch', '-q', 'origin'], repo)
    _, novos = roda(['git', 'rev-list', '--count', 'origin/main..HEAD'], repo)
    if not novos.strip().isdigit() or int(novos) == 0:
        return 0
    if os.path.exists(TRAVA) and time.time() - os.path.getmtime(TRAVA) < 3600:
        return 0   # outro trabalhador escrevendo cartas
    open(TRAVA, 'w').write(str(os.getpid()))
    try:
        return _publica(repo, novos)
    finally:
        os.path.exists(TRAVA) and os.remove(TRAVA)


def _publica(repo, novos):
    if roda(['git', 'merge-base', '--is-ancestor', 'origin/main', 'HEAD'], repo)[0] and not atualiza(repo):
        return 1
    pesado = ['env', 'RAIOX_TIMEOUT=2400', 'raiox-pesado']
    for cmd in (['npm', 'run', 'check'], ['python3', 'ferramentas/ci/verifica.py']):
        r, saida = roda(pesado + cmd, repo, 2700)
        if r:
            print(f'publicar: {" ".join(cmd)} REPROVOU; fica só no ramo fila-auto\n' + saida[-800:]); return 1
    for tent in range(3):
        r, saida = roda(['git', 'push', '-q', 'origin', 'HEAD:main'], repo)
        if r == 0:
            print('publicado na main (' + novos.strip() + ' commits)'); return 0
        # a main andou durante os testes (ela mesma já passou pelo CI): junta e confere só o banco antes de tentar de novo
        if not atualiza(repo) or roda(['python3', 'banco/valida.py'], repo)[0]:
            break
    print('publicar: main andou, tento na próxima volta\n' + saida[-400:])
    return r


if __name__ == '__main__':
    r = main()
    if '--publica' in sys.argv and '--seco' not in sys.argv and r == 0:
        r = publica(os.path.abspath(arg('--repo', os.path.join(AQUI, '..', '..'))))
    sys.exit(r)
