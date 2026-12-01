#!/usr/bin/env python3
"""divide-modulo.py — divide um arquivo grande do motor (pilha.ts, estado.ts...) em pedaços sem mudar o comportamento.

Uso:
  divide-modulo.py <raiz> <arquivo> --mapa            # lista os blocos (comando de nível superior) e o que cada um usa
  divide-modulo.py <raiz> <arquivo> --testa A-B ...   # para cada faixa de linhas, diz se ela pode sair sozinha
  divide-modulo.py <raiz> <arquivo> --aplica A-B:destino.ts ...   # move as faixas, exporta/importa o necessário

Regra de segurança: uma faixa só sai se o RESTO do arquivo não usar nenhum nome local dela
(o resto fala com ela só por M.*) e se ela não ATRIBUIR a um `let` que fica no resto
(import em ES é só leitura). O destino importa do arquivo de origem o que usa; a origem exporta.
O destino é importado em index.ts logo depois da origem (a ordem em M continua igual).
"""
import os, re, sys

KW = {'const', 'let', 'var', 'function', 'async'}


def blocos(L):
    """Comandos de nível superior: começa numa linha sem recuo (que não seja só '}' ou ')' ou comentário de continuação)."""
    ini = [i for i, l in enumerate(L) if l and not l[0].isspace() and not re.match(r'^[}\])]', l)]
    out = []
    for k, i in enumerate(ini):
        f = (ini[k + 1] if k + 1 < len(ini) else len(L)) - 1
        out.append((i, f))   # as linhas em branco depois do bloco vão junto com ele
    return out


def define(l):
    m = re.match(r'^(?:export )?(?:async )?(const|let|var|function\*?) +([A-Za-z0-9_$]+)', l)
    if not m: return []
    nomes = [m.group(2)]
    if m.group(1) in ('let', 'var', 'const'):
        # 'let a: Map<x, y> | null = null, b = 0;' — separa pelas vírgulas de nível zero da 1ª linha
        resto, prof, parte, partes = l[m.end():], 0, '', []
        for k, c in enumerate(resto):
            if c == '>' and k and resto[k - 1] == '=': continue   # '=>' não fecha nada
            if c in '<([{': prof += 1
            elif c in '>)]}': prof -= 1
            if c == ';' and prof <= 0: break
            if c == ',' and prof == 0: partes.append(parte); parte = ''
            else: parte += c
        partes.append(parte)
        nomes += [x.group(1) for x in (re.match(r' *([A-Za-z_$][A-Za-z0-9_$]*) *[:=]', q) for q in partes[1:]) if x]
    return [(n, m.group(1)) for n in nomes]


def sem_texto(s):
    """tira strings de uma linha e comentários (aproximado). Template literal fica: o ${nome} dentro dele é uso."""
    s = re.sub(r"'(?:\\.|[^'\\\n])*'", "''", s)
    s = re.sub(r'"(?:\\.|[^"\\\n])*"', '""', s)
    s = re.sub(r'//[^\n]*', '', s)
    return s.replace('...', ' ')   # spread não é acesso a propriedade


def usa(txt, nomes):
    """nomes locais que aparecem no texto (não conta '.nome'; chave de objeto conta, o que só deixa mais cauteloso)."""
    t = sem_texto(txt)
    return {n for n in nomes if re.search(r'(?<![\w.$])' + re.escape(n) + r'(?![\w$])', t)}


def atribui(txt, n):
    t = sem_texto(txt)
    return re.search(r'(?<![\w.$])' + re.escape(n) + r' *(?:[-+*/|&?]?=(?!=)|\+\+|--)', t) or re.search(r'(?:\+\+|--)' + re.escape(n) + r'(?![\w$])', t)


def analisa(L, faixa):
    a, b = faixa
    BL = blocos(L)
    defs = {}
    for i, f in BL:
        for n, k in define(L[i]): defs[n] = (i, k)
    dentro = {n for n, (i, _) in defs.items() if a <= i <= b}
    fora_txt = '\n'.join(L[:a] + L[b + 1:])
    dentro_txt = '\n'.join(L[a:b + 1])
    entra = sorted(usa(fora_txt, dentro))                     # o resto usa nomes da faixa → não pode sair
    sai = sorted(usa(dentro_txt, set(defs) - dentro))         # a faixa usa nomes do resto → exportar/importar
    lets = [n for n in sai if defs[n][1] in ('let', 'var') and atribui(dentro_txt, n)]
    return entra, sai, lets


def faixas(args):
    for x in args:
        r, _, dest = x.partition(':')
        a, b = r.split('-')
        yield int(a) - 1, int(b) - 1, dest


def main():
    raiz, arq, modo, *resto = sys.argv[1:]
    p = os.path.join(raiz, 'src/motor', arq)
    L = open(p).read().split('\n')
    if modo == '--mapa':
        for i, f in blocos(L):
            d = define(L[i])
            print(f'{i + 1:5}-{f + 1:<5} {",".join(n for n, _ in d) or L[i][:60]}')
        return
    if modo == '--testa':
        for a, b, _ in faixas(resto):
            entra, sai, lets = analisa(L, (a, b))
            ok = not entra and not lets
            print(f'{a + 1}-{b + 1} ({b - a + 1} linhas): {"PODE SAIR" if ok else "NÃO"}'
                  + (f'\n   o resto usa: {", ".join(entra)}' if entra else '')
                  + (f'\n   atribui let de fora: {", ".join(lets)}' if lets else '')
                  + f'\n   importa {len(sai)}: {", ".join(sai)}')
        return
    if modo in ('--plano', '--aplica'):
        # cada destino recebe faixas; o arquivo de origem fica com o resto e é o TOPO (importa de todos, ninguém importa dele)
        BL = blocos(L)
        dono = {}
        for a, b, dest in faixas(resto):
            for i, f in BL:
                if a <= i <= b:
                    if f > b and any(L[x].strip() for x in range(b + 1, f + 1)): sys.exit(f'faixa {a + 1}-{b + 1} corta o bloco {i + 1}-{f + 1}')
                    dono[i] = dest
        arqs = {arq: []}
        for i, f in BL: arqs.setdefault(dono.get(i, arq), []).append((i, f))
        defs = {}
        for d, bs in arqs.items():
            for i, f in bs:
                for n, k in define(L[i]): defs[n] = (d, k)
        txt = {d: '\n'.join('\n'.join(L[i:f + 1]) for i, f in bs) for d, bs in arqs.items()}
        imps = {d: {} for d in arqs}
        ruim = []
        for d in arqs:
            for n in usa(txt[d], {n for n, (dd, _) in defs.items() if dd != d}):
                o, k = defs[n]
                if o == arq: ruim.append(f'{d} usa {n} (fica em {arq}: mova junto)')
                if k in ('let', 'var') and atribui(txt[d], n): ruim.append(f'{d} atribui o let {n} de {o}')
                imps[d].setdefault(o, set()).add(n)
        # ciclo entre destinos
        def ciclo(d, vis):
            if d in vis: return vis[vis.index(d):] + [d]
            for o in imps[d]:
                if o != arq:
                    c = ciclo(o, vis + [d])
                    if c: return c
        for d in arqs:
            c = ciclo(d, [])
            if c: ruim.append('ciclo: ' + ' → '.join(c)); break
        for d in arqs:
            if d == arq: continue
            n = sum(f - i + 1 for i, f in arqs[d])
            print(f'{d}: {n} linhas; importa ' + '; '.join(f'{o}: {", ".join(sorted(v))}' for o, v in imps[d].items()))
        print(f'{arq} fica com {sum(f - i + 1 for i, f in arqs[arq])} linhas')
        if ruim: print('NÃO DÁ:\n  ' + '\n  '.join(sorted(set(ruim)))); sys.exit(1)
        if modo == '--plano': print('ok'); return
        cab = [l for l in L[:6] if l.startswith('import ')]
        exp = {n for d in imps for v in imps[d].values() for n in v}
        motor = os.path.join(raiz, 'src/motor')
        for d, bs in arqs.items():
            p2 = os.path.join(motor, d)
            corpo = []
            for i, f in bs:
                bl = L[i:f + 1]
                if any(n in exp for n, _ in define(bl[0])) and not bl[0].startswith('export '): bl = ['export ' + bl[0]] + bl[1:]
                corpo += bl
            def rel(o):
                r = os.path.relpath(os.path.join(motor, o), os.path.dirname(p2))
                return (r if r.startswith('.') else './' + r).removesuffix('.ts')
            ims = [f"import {{ {', '.join(sorted(v))} }} from '{rel(o)}';" for o, v in sorted(imps[d].items())]
            if d == arq:
                saida = corpo[:]
                k = max((x for x, l in enumerate(saida) if l.startswith('import ')), default=-1)
                ordem = list(dict.fromkeys(d2 for _, _, d2 in faixas(resto)))   # na ordem do plano (a ordem em M)
                lados = [f"import '{rel(d2)}';" for d2 in ordem if d2 not in imps[arq]]
                saida[k + 1:k + 1] = lados + ims
            else:
                cab2 = [re.sub(r"from '\./([^']+)'", lambda m: f"from '{rel(m.group(1) + '.ts')}'", c) for c in cab]
                saida = [f'// src/motor/{d} — parte de {arq} (dividido em 01/12/2026; ver MAPA.md).'] + cab2 + ims + [''] + corpo
            os.makedirs(os.path.dirname(p2), exist_ok=True)
            open(p2, 'w').write('\n'.join(saida).rstrip('\n') + '\n')
        print('exportados:', len(exp), 'nomes')

main()
