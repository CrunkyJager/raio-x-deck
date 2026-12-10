#!/usr/bin/env python3
"""T34: atualização semanal. Baixa o bulk oracle-cards do Scryfall e marca o que pede trabalho no banco próprio:
- errata: carta de banco/cartas cujo texto Oracle mudou (oracleHash ≠ hash do texto atual) → revisar;
- sumiu: carta de banco/cartas que o Scryfall não acha mais (pelo id nem pelo nome) → conferir;
- nova: carta legal no Commander que o cards-db.js não conhecia (coleção nova) → escrever. Rode antes do gerador do
  cards-db.js (ferramentas/db/cards_db.py), que acrescenta a carta na base; a nova fica na fila (lida do t34-semanal.md
  anterior) até ganhar arquivo em banco/cartas.
Grava planejamento/t34-semanal.md (sem data dentro: o arquivo só muda quando a fila muda, e aí o robô abre PR).
uso: python3 banco/ferramentas/semanal.py [--baixa] [--bulk ARQ]
     --baixa: baixa o bulk do dia para o cache (~/.cache/raiox/scryfall/) e usa ele; sem isso usa o mais novo do cache.
Saída: 1ª linha = resumo ("semanal: N erratas | M sumiram | K novas"). Só dados públicos do Oracle; nada do Forge."""
import gzip, json, os, re, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import oraculo

ARQ_FILA = os.path.join(oraculo.RAIZ, 'planejamento', 't34-semanal.md')
CABECALHO = {'User-Agent': 'RaioXDoDeck/1.0 (atualizacao semanal)', 'Accept': 'application/json'}

def baixar():
    """bulk oracle-cards do dia → cache; devolve (caminho, data de atualização do Scryfall)"""
    with urllib.request.urlopen(urllib.request.Request('https://api.scryfall.com/bulk-data/oracle-cards', headers=CABECALHO), timeout=60) as r:
        meta = json.load(r)
    os.makedirs(oraculo.CACHE, exist_ok=True)
    # o Scryfall dá o jsonl.gz (jsonl_download_uri); o download_uri antigo é um .json cru, que gravamos comprimido
    if meta.get('jsonl_download_uri'):
        url, destino, comprime = meta['jsonl_download_uri'], os.path.join(oraculo.CACHE, 'oracle-cards-semanal.jsonl.gz'), False
    else:
        url, destino, comprime = meta['download_uri'], os.path.join(oraculo.CACHE, 'oracle-cards-semanal.json.gz'), True
    with urllib.request.urlopen(urllib.request.Request(url, headers={**CABECALHO, 'Accept': '*/*'}), timeout=600) as r, \
         (gzip.open(destino, 'wb') if comprime else open(destino, 'wb')) as f:
        while True:
            bloco = r.read(1 << 20)
            if not bloco: break
            f.write(bloco)
    return destino, meta.get('updated_at', '')

def nomes_da_base():
    """nomes (e apelidos) que o site conhece pelo cards-db.js"""
    txt = open(os.path.join(oraculo.RAIZ, 'cards-db.js'), encoding='utf-8').read()
    db = json.loads(re.sub(r'^window\.CARD_DB\s*=\s*', '', txt).rstrip().rstrip(';'))
    return set(db['cards']) | set(db.get('alias', {}))

def novas_da_fila():
    """nomes da seção Novas do t34-semanal.md gravado (as da semana anterior seguem na fila até ganhar arquivo)"""
    if not os.path.exists(ARQ_FILA): return set()
    txt = open(ARQ_FILA, encoding='utf-8').read()
    if '## Novas' not in txt: return set()
    return {m.group(1) for m in re.finditer(r'^\| \d+ \| (.+?) \| [A-Z0-9]* \|', txt.split('## Novas', 1)[1], re.M)}

def cartas_unicas():
    """uma carta do Scryfall por oracle_id"""
    vistos = {}
    for c in oraculo.carrega().values():
        vistos.setdefault(c.get('oracle_id'), c)
    return vistos

def celula(s):
    return str(s).replace('|', '/').replace('\n', ' ')

def montar():
    por_id = cartas_unicas()
    erratas, sumiram, registradas = [], [], set()
    for arq in sorted(os.listdir(os.path.join(oraculo.BANCO, 'cartas'))):
        if not arq.endswith('.json'): continue
        d = json.load(open(os.path.join(oraculo.BANCO, 'cartas', arq), encoding='utf-8'))
        c = por_id.get(d.get('id')) or oraculo.acha(d['n'])
        registradas.add(d['n'])
        if not c: sumiram.append((d['n'], arq)); continue
        registradas.add(c['name'])
        h = oraculo.hash8(c)
        if h != d.get('oracleHash'):
            erratas.append((c.get('edhrec_rank') or 10**9, d['n'], arq, d.get('oracleHash', '—'), h))
    base = nomes_da_base() - novas_da_fila()
    novas = []
    for c in por_id.values():
        if c.get('legalities', {}).get('commander') != 'legal': continue
        nm = c['name']
        if nm in base or nm.split(' // ')[0] in base or nm in registradas or nm.split(' // ')[0] in registradas: continue
        novas.append((c.get('edhrec_rank') or 10**9, nm, c.get('set', '').upper(), c.get('released_at', ''), c.get('type_line', '')))
    erratas.sort(); novas.sort(key=lambda x: (x[0], x[3], x[1]))
    return erratas, sumiram, novas

def rank(r):
    return '—' if r >= 10**9 else r

def texto_fila(erratas, sumiram, novas):
    linhas = ['# T34 — fila da atualização semanal (Scryfall)', '',
              'Gerada por `python3 banco/ferramentas/semanal.py --baixa` (o robô `.github/workflows/dados.yml` roda toda semana e abre PR',
              'quando esta fila muda). Não editar à mão. Ordem: rank do EDHREC (`edhrec_rank` do Scryfall, menor = mais decks).', '',
              f'semanal: {len(erratas)} erratas | {len(sumiram)} sumiram | {len(novas)} novas', '',
              '## Erratas (o texto Oracle mudou: revisar o arquivo e trocar o oracleHash)', '']
    if erratas:
        linhas += ['| # | carta | arquivo | hash gravado | hash do Scryfall | rank EDHREC |', '|---|---|---|---|---|---|']
        linhas += [f'| {i} | {celula(n)} | banco/cartas/{a} | {hg} | {hs} | {rank(r)} |' for i, (r, n, a, hg, hs) in enumerate(erratas, 1)]
    else:
        linhas.append('nenhuma')
    linhas += ['', '## Sumiram do Scryfall (conferir o nome/id)', '']
    linhas += [f'- {celula(n)} (banco/cartas/{a})' for n, a in sumiram] or ['nenhuma']
    linhas += ['', '## Novas (legais no Commander, fora do cards-db.js e do banco: escrever)', '']
    if novas:
        linhas += ['| # | carta | coleção | lançada | tipo | rank EDHREC |', '|---|---|---|---|---|---|']
        linhas += [f'| {i} | {celula(n)} | {s} | {d} | {celula(t)} | {rank(r)} |' for i, (r, n, s, d, t) in enumerate(novas, 1)]
    else:
        linhas.append('nenhuma')
    return '\n'.join(linhas) + '\n'

if __name__ == '__main__':
    data = ''
    if '--baixa' in sys.argv:
        caminho, data = baixar()
        oraculo.arquivo_bulk = lambda: caminho
    elif '--bulk' in sys.argv:
        caminho = sys.argv[sys.argv.index('--bulk') + 1]
        oraculo.arquivo_bulk = lambda: caminho
    erratas, sumiram, novas = montar()
    txt = texto_fila(erratas, sumiram, novas)
    open(ARQ_FILA, 'w', encoding='utf-8').write(txt)
    print(f'semanal: {len(erratas)} erratas | {len(sumiram)} sumiram | {len(novas)} novas'
          + (f' | Scryfall de {data[:10]}' if data else f' | bulk {os.path.basename(oraculo.arquivo_bulk())}'))
    for r, n, a, hg, hs in erratas[:20]: print(f'  errata  {n}  ({hg} → {hs})')
    for n, a in sumiram[:20]: print(f'  sumiu   {n}')
    for r, n, s, d, t in novas[:20]: print(f'  nova    {n}  [{s} {d}]')
    if len(novas) > 20: print(f'  … mais {len(novas) - 20} novas (ver planejamento/t34-semanal.md)')
