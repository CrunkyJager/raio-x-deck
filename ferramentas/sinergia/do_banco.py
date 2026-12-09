#!/usr/bin/env python3
"""Gera sinergia-db.js (raiz do site) a partir do NOSSO banco de cartas (banco/cartas/*.json, escrito do Oracle).
Felipe 04/12/2026: "não quero mais usar o forge pra nada" → este gerador substitui extrai.py + gera_db.py (Forge).

Formato igual ao de antes: window.SINERGIA = {"Nome": [{alimenta}, {consome}]}, valores x10 inteiros.
Códigos: f ficha, e criatura entrando, m criatura morrendo, c marcador +1/+1, v ganho de vida, a artefato,
n encantamento, s mágica (instantânea/feitiço), g cemitério, t terreno entrando, k ataque, x anexo (aura/equipamento),
d compra; "T:Elf" = tribo.
Carta fora do banco: só o que ela É (tipos e tribo, da linha de tipo do cards-db.js, Scryfall).
uso: python3 ferramentas/sinergia/do_banco.py [--compara]   (--compara: diferença para o sinergia-db.js atual)
"""
import json, glob, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI))
REP, VEZ = 1.0, 0.4
COD = {'ficha': 'f', 'entra': 'e', 'morre': 'm', 'p1p1': 'c', 'vida': 'v', 'artefato': 'a', 'encant': 'n', 'magia': 's',
       'cemit': 'g', 'terreno': 't', 'ataque': 'k', 'anexo': 'x', 'compra': 'd'}
NAO_TRIBO = {'Treasure', 'Clue', 'Food', 'Blood', 'Gold', 'Equipment', 'Aura', 'Vehicle', 'Powerstone', 'Map', 'Junk', 'Incubator'}
KW_CEMIT = {'flashback', 'fuga', 'desenterrar', 'embalsamar', 'eternizar', 'perturbar', 'retracao', 'impulso', 'saquear', 'bis', 'delve'}
KW_P1P1 = {'evoluir', 'modular', 'enxertar', 'adaptar', 'reforcar', 'perseverar', 'treinar', 'tumulto'}
KW_ATAQUE = {'pressa', 'voar', 'atropelar', 'golpeDuplo', 'ameaca'}


def lista(x):
    return x if isinstance(x, list) else [x] if x is not None else []


def eh_este(q):
    return isinstance(q, dict) and (q.get('este') or q.get('equipada') is None and q == {'este': True})


def rec(f):
    """o que um filtro do esquema fala (para gatilho/estática que pagam por algo); {} se é a própria carta"""
    r = {}
    if not isinstance(f, dict) or f.get('este') and not f.get('ouEste'): return r
    if f.get('ctrl') == 'oponente': return r
    tipos, sub = lista(f.get('tipo')), lista(f.get('sub'))
    if f.get('ficha'): r['ficha'] = 1
    if 'Creature' in tipos or 'Permanent' in tipos or (not tipos and not sub and f.get('zona') == 'campo'): r['entra'] = 1
    if 'Artifact' in tipos: r['artefato'] = 1
    if 'Enchantment' in tipos: r['encant'] = 1
    if 'Land' in tipos: r['terreno'] = 1
    if 'Instant' in tipos or 'Sorcery' in tipos: r['magia'] = 1
    if f.get('equipada') or f.get('encantada') or 'Equipment' in sub or 'Aura' in sub: r['anexo'] = 1
    if f.get('comMarcador') == '+1/+1': r['p1p1'] = 1
    for t in sub:
        if t not in NAO_TRIBO: r['tribo:' + t] = 1
    return r


class Carta:
    def __init__(self):
        self.p, self.u = {}, {}
        self.alvos = []   # alvos da mágica/habilidade em leitura: em {alvo: i} → o filtro deles

    def P(self, r, x):
        self.p[r] = max(self.p.get(r, 0), x)

    def U(self, r, x):
        self.u[r] = max(self.u.get(r, 0), x)

    def efeito(self, f, forca):
        """um efeito (fx) → o que produz/usa"""
        if not isinstance(f, dict): return
        op = f.get('op'); q = f.get('qtd')
        mult = 1.3 if (isinstance(q, int) and q >= 2) or q == 'X' or isinstance(q, dict) else 1.0
        voce = f.get('quem', 'voce') in ('voce', None)
        if op == 'ficha':
            tk = f.get('token') or {}
            if 'Creature' in lista(tk.get('tipos')):
                self.P('ficha', forca * mult); self.P('entra', forca * mult)
                for t in lista(tk.get('sub')):
                    if t not in NAO_TRIBO: self.P('tribo:' + t, forca * mult)
            elif 'Artifact' in lista(tk.get('tipos')) or tk.get('n') in NAO_TRIBO or tk.get('nome') in NAO_TRIBO or set(lista(tk.get('sub'))) & NAO_TRIBO:
                self.P('artefato', forca * mult)
                if 'Food' in (tk.get('nome'), tk.get('n')) or 'Food' in lista(tk.get('sub')): self.P('vida', forca * 0.6)   # Comida: 3 de vida
        elif op == 'copiarPermanente': self.P('entra', forca)
        elif op == 'marcador' and f.get('tipoMarc') == '+1/+1': self.P('p1p1', forca * (1.3 if not isinstance(f.get('em'), (str, type(None))) or f.get('em') == 'cada' else 1))
        elif op == 'proliferar': self.P('p1p1', forca * 0.7)
        elif op == 'ganharVida' and voce: self.P('vida', forca)
        elif op in ('moer', 'vigiar') and voce: self.P('cemit', forca)
        elif op == 'descartar' and voce: self.P('cemit', forca * 0.8)
        elif op in ('cavar', 'revelarTopo') and 'cemiterio' in json.dumps(f): self.P('cemit', forca * 0.6)
        elif op == 'comprar' and voce: self.P('compra', forca)
        elif op == 'sacrificar' and voce and f.get('em') != 'este':
            fl = f.get('f') or {}
            if not fl or set(lista(fl.get('tipo'))) & {'Creature', 'Permanent'}: self.P('morre', forca)
        elif op == 'mover':
            em = f.get('em'); alv = self.alvos[em['alvo']] if isinstance(em, dict) and isinstance(em.get('alvo'), int) and em['alvo'] < len(self.alvos) else None
            s = json.dumps(em) + json.dumps(f.get('f')) + json.dumps(alv) + json.dumps(f.get('de'))
            if '"cemiterio"' in s and f.get('para') in ('mao', 'campo', 'grimorio'): self.U('cemit', forca)
            if f.get('para') == 'campo' and '"Land"' in s: self.P('terreno', forca)
            if f.get('para') == 'cemiterio' and '"grimorio"' in s: self.P('cemit', forca)
        elif op == 'buscar':
            fl = json.dumps(f.get('f')); para = json.dumps(f.get('destinos') or f.get('para'))
            if '"Land"' in fl and '"campo"' in para: self.P('terreno', forca)
            if '"cemiterio"' in para: self.P('cemit', forca * 0.6)
        elif op == 'faseExtra' and 'combate' in json.dumps(f): self.P('ataque', forca)
        elif op == 'anexar': self.P('anexo', forca * 0.6)
        elif op == 'animar' and 'Land' in json.dumps(f): pass
        if isinstance(q, dict) and isinstance(q.get('conta'), dict) and isinstance(q['conta'].get('de'), dict):
            for k in rec(q['conta']['de'].get('f')):
                if k.startswith('tribo:') or k in ('artefato', 'encant', 'p1p1'): self.U(k, REP)
        # efeito dentro de efeito (modal, repetirCada, efeitoTemporario, gatilhoAtrasado, reflexo…)
        for k in ('fx', 'modos', 'senao', 'entao', 'quando'):
            for g in lista(f.get(k)):
                if isinstance(g, dict) and 'fx' in g and 'op' not in g:
                    for h in lista(g['fx']): self.efeito(h, forca)
                elif isinstance(g, list):
                    for h in g: self.efeito(h, forca)
                else: self.efeito(g, forca)

    def gatilho(self, g):
        ev, q = g.get('ev'), g.get('quem')
        este = isinstance(q, dict) and q.get('este') and not q.get('ouEste')
        forca = VEZ if ev == 'entra' and este else REP
        r = rec(q) if not este else {}
        if ev == 'entra' and not este:
            for k in r: self.U(k, REP)
        elif ev in ('morre', 'vaiCemiterio') and not este and (ev == 'morre' or g.get('de') == 'campo'):
            if isinstance(q, dict) and q.get('equipada'): self.U('morre', 0.7)
            elif r.get('entra') or r.get('artefato') or not r: self.U('morre', REP)
            if r.get('artefato'): self.U('artefato', 0.8)
        elif ev == 'vaiCemiterio' and g.get('de') != 'campo': self.U('cemit', 0.7)
        elif ev == 'saiCemiterio' or 'cemiterio' in lista(g.get('zonaAtiva')): self.U('cemit', REP)
        elif ev == 'sacrificado' and not este: self.U('morre', REP)
        elif ev == 'conjura' and not este:
            rr = dict(r)
            if not isinstance(q, dict) or not q or 'Creature' in lista(q.get('nao')): rr['magia'] = 1
            if isinstance(q, dict) and lista(q.get('tipo')) == ['Creature']: rr = {'entra': 1}
            rr.pop('ficha', None)
            for k in rr: self.U(k, REP)
        elif ev == 'ganhaVida' and g.get('jog', 'voce') == 'voce': self.U('vida', REP)
        elif ev == 'marcadorPosto' and g.get('marc') == '+1/+1': self.U('p1p1', REP)
        elif ev == 'fichaCriada': self.U('ficha', REP)
        elif ev in ('ataca', 'atacantesDeclarados', 'atacaJogador'): self.U('ataque', 0.5 if este else REP)
        elif ev in ('dano', 'danoUmaVez') and g.get('combate'):
            self.U('ataque', 0.5 if este else REP)
            if isinstance(q, dict) and q.get('equipada'): self.U('anexo', 0.6)
        elif ev == 'compra' and g.get('jog', 'voce') == 'voce': self.U('compra', REP)
        elif ev in ('descarta', 'moe'): self.U('cemit', 0.7)
        elif ev == 'jogaTerreno' and g.get('jog', 'voce') == 'voce': self.U('terreno', REP)
        self.alvos = lista(g.get('alvos'))
        for f in lista(g.get('fx')): self.efeito(f, forca)

    def estatica(self, s):
        modo, af = s.get('modo'), s.get('afeta')
        if modo == 'continuo':
            if af in ('equipada', 'encantada'): self.P('anexo', 0.9); return
            if isinstance(af, dict) and af.get('ctrl') != 'oponente' and 'Creature' in lista(af.get('tipo')) + lista(af.get('sub')) or isinstance(af, dict) and af.get('sub'):
                if s.get('p') or s.get('r') or s.get('kw') or s.get('habil'):
                    rr = rec(af); tri = any(k.startswith('tribo:') for k in rr)
                    for k in rr:
                        if k == 'entra':
                            if not tri: self.U('ficha', 0.6)
                        elif k.startswith('tribo:') or k in ('artefato', 'encant', 'anexo', 'ficha', 'p1p1'): self.U(k, REP)
                    if any((k.get('k') if isinstance(k, dict) else k) in KW_ATAQUE for k in lista(s.get('kw'))) and af.get('ctrl') == 'voce':
                        self.P('ataque', 0.6)
        elif modo == 'terraExtra': self.P('terreno', REP)
        elif modo == 'reduzCusto':
            for k in rec(s.get('afeta') or s.get('f')):
                if k != 'entra': self.U(k, REP)
        elif modo == 'custoAlternativo' and isinstance(af, dict):
            # lançar um tipo de outro jeito (Dracogenesis: Dragões de graça) paga por esse tipo como o redutor de custo
            for k in rec(af):
                if k != 'entra': self.U(k, REP)

    def kw(self, k):
        n = k.get('k') if isinstance(k, dict) else k
        if n in KW_CEMIT: self.U('cemit', 0.4)
        if n == 'dragar': self.P('cemit', REP)
        if n in ('afinidade', 'improvisar'): self.U('artefato', 0.7)
        if n == 'proeza': self.U('magia', 0.6)
        if n == 'vinculoVida': self.P('vida', 0.5)
        if n in KW_P1P1: self.P('p1p1', 0.5)
        if n == 'equipar':
            self.P('anexo', 0.9)
            if isinstance(k, dict):
                for t in rec(k.get('f')):
                    if t.startswith('tribo:'): self.U(t, 0.8)   # equipar mais barato numa tribo (Robe of the Archmagi)
        if n == 'concessao': self.P('anexo', 0.7)

    def face(self, d):
        for a in lista(d.get('atv')):
            c = a.get('custo') or {}
            sac = c.get('sacrificar')
            forca = VEZ if sac == 'este' else REP
            if sac and sac != 'este':
                t = set(lista((sac.get('f') or {}).get('tipo') if isinstance(sac, dict) else []))
                if t & {'Creature', 'Permanent'} or not t: self.P('morre', REP)
                if 'Artifact' in t: self.U('artefato', 0.7)
            if c.get('descartar') or c.get('descartarF'): self.P('cemit', 0.8)
            self.alvos = lista(a.get('alvos'))
            for f in lista(a.get('fx')): self.efeito(f, forca)
        if (d.get('custoAd') or {}).get('descartar'): self.P('cemit', 0.8)
        self.alvos = lista(d.get('alvos'))
        for f in lista(d.get('fx')): self.efeito(f, VEZ)
        for g in lista(d.get('gat')): self.gatilho(g)
        for s in lista(d.get('est')): self.estatica(s)
        for k in lista(d.get('kw')): self.kw(k)
        for sb in lista(d.get('subst')):
            ev = sb.get('ev') if isinstance(sb, dict) else None
            if ev == 'ficha': self.U('ficha', REP)
            elif ev == 'marcador' and '+1/+1' in json.dumps(sb): self.U('p1p1', REP)
            elif ev in ('ganharVida', 'ganhaVida'): self.U('vida', REP)


def o_que_e(c, tipos, sub, tribos):
    if 'Creature' in tipos:
        c.p['entra'] = max(c.p.get('entra', 0), 0.25)
        for t in sub:
            if t in tribos: c.p['tribo:' + t] = max(c.p.get('tribo:' + t, 0), 1.0)
    if 'Artifact' in tipos: c.P('artefato', 0.6)
    if 'Enchantment' in tipos: c.P('encant', 0.6)
    if 'Instant' in tipos or 'Sorcery' in tipos: c.P('magia', 0.6)
    if 'Equipment' in sub or 'Aura' in sub: c.P('anexo', 0.9)


def linha_tipo(t):
    t = (t or '').split(' // ')[0]
    a, _, b = t.partition('—')
    return a.split(), b.split()


def cv(d):
    o = {}
    for k, v in d.items():
        c = 'T:' + k[6:] if k.startswith('tribo:') else COD.get(k)
        if c and round(v * 10): o[c] = round(v * 10)
    return o


def main():
    raw = open(os.path.join(RAIZ, 'cards-db.js'), encoding='utf-8').read()
    DB = json.loads(raw[raw.index('{'):raw.rindex('}') + 1]); iT = DB['fields'].index('t')
    banco = {}
    for f in glob.glob(os.path.join(RAIZ, 'banco/cartas/*.json')):
        d = json.load(open(f, encoding='utf-8')); banco[d['n']] = d
    tribos = set()
    for v in DB['cards'].values():
        a, b = linha_tipo(v[iT])
        if 'Creature' in a or 'Kindred' in a or 'Tribal' in a: tribos.update(b)
    for d in banco.values():
        if 'Creature' in lista(d.get('tipos')): tribos.update(lista(d.get('sub')))
    tribos -= NAO_TRIBO
    out = {}
    for n, v in DB['cards'].items():
        c = Carta()
        d = banco.get(n) or banco.get(n.split(' // ')[0])
        if d:
            o_que_e(c, lista(d.get('tipos')), lista(d.get('sub')), tribos)
            c.face(d)
            for fc in lista(d.get('faces')):
                if isinstance(fc, dict): c.face(fc)
        else:
            a, b = linha_tipo(v[iT]); o_que_e(c, a, b, tribos)
        for dd in (c.p, c.u):
            for k in [k for k in dd if k.startswith('tribo:') and k[6:] not in tribos]: del dd[k]
        p, u = cv(c.p), cv(c.u)
        if p or u: out[n] = [p, u]
    return out, banco


if __name__ == '__main__':
    out, banco = main()
    if '--compara' in sys.argv:
        raw = open(os.path.join(RAIZ, 'sinergia-db.js'), encoding='utf-8').read()
        S = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
        nb = [n for n in banco if n in S or n in out]
        igual = sum(1 for n in nb if S.get(n) == out.get(n))
        print(f'cartas do banco: {len(nb)} · iguais ao Forge {igual} ({igual / len(nb):.0%})')
        import collections
        falta, sobra = collections.Counter(), collections.Counter()
        for n in nb:
            a, b = S.get(n, [{}, {}]), out.get(n, [{}, {}])
            for i, lado in enumerate('pu'):
                for k in a[i]:
                    if k not in b[i]: falta[lado + ':' + (k if not k.startswith('T:') else 'T')] += 1
                for k in b[i]:
                    if k not in a[i]: sobra[lado + ':' + (k if not k.startswith('T:') else 'T')] += 1
        print('Forge tinha e o nosso não:', falta.most_common(14))
        print('nosso tem e o Forge não:', sobra.most_common(14))
        sys.exit()
    txt = ('// Sinergia: o que cada carta alimenta e consome, lido do banco próprio (banco/cartas, escrito do Oracle). '
           'Gerado por ferramentas/sinergia/do_banco.py\nwindow.SINERGIA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(RAIZ, 'sinergia-db.js'), 'w', encoding='utf-8').write(txt)
    print('sinergia-db.js:', len(out), 'cartas,', len(txt) // 1024, 'KB')
