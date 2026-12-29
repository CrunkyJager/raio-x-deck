#!/usr/bin/env python3
"""T34 parte 2: gerador do cards-db.js (base de nomes do site) a partir do bulk oracle-cards do Scryfall.
Linha de cada carta, na ordem de CARD_DB.fields:
  m   custo (faces sem custo ficam de fora: "{3}{B}{B}" na transformável, "{1}{R} // {1}{U}" na split)
  v   valor de mana (cmc)          t  linha de tipo         o  texto Oracle (faces com texto juntas com \\n//\\n)
  ci  identidade de cor (letras em ordem alfabética)        r  edhrec_rank (0 = sem rank)
  gc  game changer (0/1)           pm mana que produz (letras em ordem alfabética, C = incolor)
  usd preço em dólar (usd, senão usd_foil/usd_etched; 0 = sem preço)                ban banida no Commander (0/1)
  tags índices de CARD_DB.tags = oracle tags do tagger do Scryfall (otag:…), buscadas na API só para as cartas novas
  p   poder ("4 // 8" quando as faces têm poder)
Entram as cartas com legalidade "legal" ou "banned" no Commander (a base de 18/11/2026 tem só isso, mais 10 que perderam
a legalidade depois e ficam). Apelido (flavor_name do Universes Within) vai para CARD_DB.alias.

uso: python3 ferramentas/db/cards_db.py [--bulk ARQ] [--base ARQ] [--tudo] [--sem-tags] [--confere]
  --base: outro cards-db.js (testes); padrão o da raiz.
  padrão: acrescenta as cartas novas no fim (com tags do Scryfall) e atualiza nas que já existem os campos de regra
          (m v t o ci gc pm ban p): errata e lista de banidas entram, rank e preço não (mudam toda semana; diff enorme).
  --tudo: também rank e preço de todas.   --sem-tags: não chama a API (carta nova entra com tags []).
  --confere: não grava; sai com 1 se o cards-db.js mudaria.
1ª linha da saída: "cards-db: N novas | M atualizadas | K apelidos novos"."""
import gzip, json, os, sys, time, urllib.parse, urllib.request
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
sys.path.insert(0, os.path.join(RAIZ, 'banco', 'ferramentas'))
import oraculo

ARQ = os.path.join(RAIZ, 'cards-db.js')
PREFIXO = 'window.CARD_DB='
CABECALHO = {'User-Agent': 'RaioXDoDeck/1.0 (base de cartas)', 'Accept': 'application/json'}
REGRA = ['m', 'v', 't', 'o', 'ci', 'gc', 'pm', 'ban', 'p']
FORA = {'token', 'double_faced_token', 'art_series', 'emblem', 'front_card'}

def ler_base(arq=ARQ):
    txt = open(arq, encoding='utf-8').read()
    return json.loads(txt[len(PREFIXO):].rstrip().rstrip(';'))

def texto_base(db):
    return PREFIXO + json.dumps(db, ensure_ascii=False, separators=(',', ':')) + ';\n'

def cartas_do_bulk(arq):
    """nome → carta do Scryfall, só legais/banidas no Commander; nome repetido (carta de teste, playtest) perde para a legal"""
    op = gzip.open if arq.endswith('.gz') else open
    out = {}
    with op(arq, 'rt', encoding='utf-8') as f:
        linhas = f if arq.endswith(('.jsonl', '.jsonl.gz')) else json.load(f)
        for l in linhas:
            c = json.loads(l) if isinstance(l, str) else l
            if c.get('layout') in FORA: continue
            if c.get('legalities', {}).get('commander') not in ('legal', 'banned'): continue
            velha = out.get(c['name'])
            if velha is None or (velha['legalities']['commander'] != 'legal' and c['legalities']['commander'] == 'legal'):
                out[c['name']] = c
    return out

def _num(x):
    return int(x) if float(x).is_integer() else x

def campos(c):
    """carta do Scryfall → dicionário campo → valor (sem tags)"""
    faces = c.get('card_faces') or []
    precos = c.get('prices') or {}
    usd = precos.get('usd') or precos.get('usd_foil') or precos.get('usd_etched')
    return {
        'm': c.get('mana_cost') or ' // '.join(f['mana_cost'] for f in faces if f.get('mana_cost')),
        'v': _num(c.get('cmc', 0)),
        't': c.get('type_line', ''),
        'o': '\n//\n'.join(f['oracle_text'] for f in faces if f.get('oracle_text')) if faces else c.get('oracle_text', ''),
        'ci': ''.join(sorted(c.get('color_identity', []))),
        'r': c.get('edhrec_rank') or 0,
        'gc': 1 if c.get('game_changer') else 0,
        'pm': ''.join(sorted(c.get('produced_mana') or [])),
        'usd': float(usd) if usd else 0,
        'ban': 1 if c.get('legalities', {}).get('commander') == 'banned' else 0,
        'p': c['power'] if 'power' in c else ' // '.join(f['power'] for f in faces if 'power' in f),
    }

def _busca(q):
    """todas as cartas de uma busca do Scryfall (nomes); [] se nada"""
    nomes, url = [], 'https://api.scryfall.com/cards/search?' + urllib.parse.urlencode({'q': q, 'unique': 'cards'})
    while url:
        time.sleep(0.12)   # o Scryfall pede 50–100 ms entre pedidos
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=CABECALHO), timeout=60) as r:
                j = json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404: return nomes   # "nenhuma carta"
            raise
        nomes += [x['name'] for x in j.get('data', [])]
        url = j.get('next_page') if j.get('has_more') else None
    return nomes

def tags_das_novas(nomes, lista_tags):
    """nome → [índices de tags]: uma busca otag:TAG por tag, com as novas em OR (em blocos de 15 nomes)"""
    out = {n: [] for n in nomes}
    frente = {n.split(' // ')[0]: n for n in nomes}
    blocos = [list(frente)[i:i + 15] for i in range(0, len(frente), 15)]
    for i, tag in enumerate(lista_tags):
        for bloco in blocos:
            q = f'otag:{tag} (' + ' or '.join('!"' + n.replace('"', '') + '"' for n in bloco) + ')'
            for achada in _busca(q):
                n = frente.get(achada.split(' // ')[0])
                if n and i not in out[n]: out[n].append(i)
    return out

def atualizar(db, bulk, tudo=False, com_tags=True):
    """aplica o bulk no db (em memória); devolve (novas, atualizadas, apelidos novos)"""
    F = db['fields']; pos = {k: F.index(k) for k in F}
    frentes = {n.split(' // ')[0]: n for n in db['cards'] if ' // ' in n}
    atualizadas, novas = [], []
    for nome, c in bulk.items():
        frente = nome.split(' // ')[0]
        chave = nome if nome in db['cards'] else frente if frente in db['cards'] else frentes.get(frente)
        if chave is None:
            novas.append(nome); continue
        linha, novo = db['cards'][chave], campos(c)
        mudou = False
        for k in (REGRA + ['r', 'usd'] if tudo else REGRA):
            if linha[pos[k]] != novo[k]: linha[pos[k]] = novo[k]; mudou = True
        if mudou: atualizadas.append(chave)
    tags = tags_das_novas(novas, db['tags']) if (novas and com_tags) else {}
    for nome in novas:
        novo = campos(bulk[nome]); novo['tags'] = sorted(tags.get(nome, []))
        db['cards'][nome] = [novo[k] for k in F]
    apelidos = 0
    for nome, c in bulk.items():
        fl = c.get('flavor_name')
        if fl and fl != nome and fl not in db['cards'] and fl not in db['alias']:
            db['alias'][fl] = nome; apelidos += 1
    return novas, atualizadas, apelidos

if __name__ == '__main__':
    a = sys.argv
    bulk_arq = a[a.index('--bulk') + 1] if '--bulk' in a else oraculo.arquivo_bulk()
    arq_base = a[a.index('--base') + 1] if '--base' in a else ARQ
    db = ler_base(arq_base); antes = texto_base(db)
    novas, atualizadas, apelidos = atualizar(db, cartas_do_bulk(bulk_arq), tudo='--tudo' in a, com_tags='--sem-tags' not in a)
    depois = texto_base(db)
    print(f'cards-db: {len(novas)} novas | {len(atualizadas)} atualizadas | {apelidos} apelidos novos | bulk {os.path.basename(bulk_arq)}')
    for n in novas[:30]: print('  nova        ' + n)
    for n in atualizadas[:30]: print('  atualizada  ' + n)
    if '--confere' in a:
        sys.exit(0 if depois == antes else 1)
    if depois != antes:
        open(arq_base, 'w', encoding='utf-8').write(depois)
