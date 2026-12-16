#!/usr/bin/env python3
"""Painel do Raio-X: andamento da equipe + testes na nuvem. Gera ~/oficina/painel/index.html (a página se recarrega a cada 60 s).
Uso: painel.py [--laco]   (--laco: refaz a cada 60 s)"""
import json, os, re, subprocess, sys, time, html, datetime as dt

H = os.path.expanduser('~')
REPO = 'CrunkyJager/raio-x-deck'
PROVA = f'{H}/oficina/rx-exarch'
OUT = f'{H}/oficina/painel/index.html'


def sh(cmd, cwd=None, t=90):
    try:
        return subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True, timeout=t).stdout
    except Exception:
        return ''


def hora(iso):
    try:
        return (dt.datetime.fromisoformat(iso.replace('Z', '+00:00')).astimezone()).strftime('%H:%M')
    except Exception:
        return '—'


def dur(a, b):
    try:
        x = dt.datetime.fromisoformat(a.replace('Z', '+00:00'))
        y = dt.datetime.fromisoformat(b.replace('Z', '+00:00')) if b and not b.startswith('0001') else dt.datetime.now(dt.timezone.utc)
        return max(0, (y - x).total_seconds() / 60)
    except Exception:
        return 0


CACHE = {}


def vez(nome, seg):
    if time.time() - CACHE.get(nome, 0) >= seg:
        CACHE[nome] = time.time(); return True
    return False


def dados():
    d = CACHE.setdefault('d', {})
    if vez('lenta', 60):
        lenta(d)
    local(d)
    if vez('nuvem', 15):
        nuvem(d)
    return d


def lenta(d):
    sh('git fetch -q origin prova-cartas && git checkout -q --detach origin/prova-cartas', PROVA)
    try:
        j = json.loads(sh('node ferramentas/testada.mjs --json', PROVA))
        d['testada'] = {r['rot']: (r['testada'], r['total']) for r in j['res']}
    except Exception:
        d['testada'] = {}
    lotes = []
    for l in sh('git log --since="06:00" --format="%ci|%s" origin/prova-cartas', PROVA).splitlines():
        q, s = l.split('|', 1)
        m = re.search(r'[Ll]ote (\d+)', s)
        v = re.search(r'(\d+) (?:provas )?verdes,', s)
        r = re.search(r'(\d+) reprovadas?', s)
        if re.match(r'(EXARCH lote|Lote) \d+', s) and m and (v or r):   # Felipe 16/12: o 83 veio como 'Lote 83 do T69'
            lotes.append(dict(h=q[11:16], n=m.group(1), v=int(v.group(1)) if v else 0, r=int(r.group(1)) if r else 0))
        elif s.lower().startswith('conserta'):
            c = re.search(r'(\d+) reprovadas', s)
            lotes.append(dict(h=q[11:16], conserto=(s[:150] + "…") if len(s) > 150 else s, n='', v=0, r=0))
    d['lotes'] = lotes
    abertas = []
    try:
        for l in open(f'{PROVA}/planejamento/provas-falhas.md'):
            if l.startswith('|') and 'aberta' in l.split('|')[-2]:
                c = [x.strip() for x in l.split('|')]
                lote = re.search(r'lote (\d+)', c[-2])
                abertas.append((c[1], lote.group(1) if lote else ''))
    except Exception:
        pass
    d['abertas'] = abertas


def local(d):
    # equipe pelo mesmo estado da barra do tmux (@estado: "● cogitando · o que faz" ou "· rito concluído"), só os painéis de verdade
    d['equipe'] = []; vistos = set()
    for l in sh("tmux list-panes -a -F '#{window_name}|#{@nome}|#{@estado}'").splitlines():
        w, n, est = (l.split('|', 2) + ['', ''])[:3]
        if not n or n in vistos or not (w.startswith('·') or n == 'FARSEER'): continue
        if n not in ('FARSEER', 'EXARCH-SO', 'WRAITHSEER', 'WRAITHSEER-SO', 'WARLOCK', 'BONESINGER', 'SPIRITSEER', 'EXARCH'): continue
        vistos.add(n); est = re.sub(r'#\[[^\]]*\]', '', est).strip()
        d['equipe'].append((n, 'trabalhando' if est.startswith('●') else 'parado', est.split('·', 1)[1].strip() if '·' in est else est))
    d['carga'] = os.getloadavg()[0]


def nuvem(d):
    try:
        d['runs'] = json.loads(sh(f'gh run list -R {REPO} -L 40 --json databaseId,workflowName,headBranch,status,conclusion,createdAt,updatedAt,displayTitle'))
    except Exception:
        d['runs'] = []
    banco = next((r for r in d['runs'] if r['workflowName'] == 'Banco de 30 decks'), None)
    # Felipe 16/12: 01-05 = UM titular fixo por adepto (o que rodava no PC); outro run do mesmo papel rodando junto = extra (06-20)
    ad = [r for r in d['runs'] if r['workflowName'] == 'Adepto']
    # ritmo de hoje (Felipe 16/12: no lugar do quadro Equipe): minutos de cada adepto que terminou bem, por papel
    import datetime as _D
    _f = lambda x: _D.datetime.fromisoformat(x.replace('Z', '+00:00'))
    tempos = {}
    for r in ad:
        if r.get('conclusion') == 'success':
            tempos.setdefault(((r.get('displayTitle') or '').split(' ')[1:2] or ['?'])[0], []).append((_f(r['updatedAt']) - _f(r['createdAt'])).seconds / 60)
    d['tempos'] = tempos
    pap = lambda r: ((r.get('displayTitle') or '').split(' ')[1:2] or ['?'])[0]
    fixos, extras = [], []
    for P in FIXOS:
        meus = [r for r in ad if pap(r) == P]
        rod = sorted([r for r in meus if r['status'] != 'completed'], key=lambda r: r['createdAt'])
        tit = rod[0] if rod else (meus[0] if meus else None)   # gh lista do mais novo ao mais velho
        fixos.append((P, tit)); extras += rod[1:]
    extras += [r for r in ad if pap(r) not in FIXOS and r['status'] != 'completed']
    d['adeptos'], d['extras'] = fixos, extras
    d['runs'] = [r for r in d['runs'] if r['workflowName'] not in ('Adepto', 'Nuvem')][:8]
    d['banco'] = banco
    d['jobs'] = []
    if banco:
        try:
            d['jobs'] = json.loads(sh(f'gh run view {banco["databaseId"]} -R {REPO} --json jobs'))['jobs']
            d['jobs'] = [j for j in d['jobs'] if j['name'].startswith('banco (')]
            d['jobs'].sort(key=lambda j: int(re.sub(r'\D', '', j['name']) or 99))
        except Exception:
            pass
        pasta = f'{H}/oficina/bancos/painel-{banco["databaseId"]}'
        if banco['status'] == 'completed' and not os.path.exists(pasta):
            sh(f'gh run download {banco["databaseId"]} -R {REPO} -n banco-30 -D {pasta}')
        try:
            d['decks'] = json.load(open(f'{pasta}/ferramentas/calibra/banco_ci.json'))
        except Exception:
            d['decks'] = None
        # teste anterior que terminou bem: mostra o resultado embaixo enquanto o atual roda
        d['ant'] = None
        if banco['status'] != 'completed':
            for ant in (r for r in d['runs'] if r['workflowName'] == 'Banco de 30 decks' and r['conclusion'] == 'success'):
                pa = f'{H}/oficina/bancos/painel-{ant["databaseId"]}'
                if not os.path.exists(pa):
                    sh(f'gh run download {ant["databaseId"]} -R {REPO} -n banco-30 -D {pa}')
                try:
                    j = json.load(open(f'{pa}/ferramentas/calibra/banco_ci.json'))
                except Exception:
                    continue
                if len(j) >= 10:  # resultado completo (a rodada só do Vivi não serve)
                    d['ant'] = (hora(ant['createdAt']), j); break
    return d


TXT = {'success': 'passou', 'failure': 'falhou', 'cancelled': 'cancelado'}
COR = {'success': '#7bc96f', 'failure': '#e5534b', 'cancelled': '#8b8b8b', None: '#e3b341', '': '#e3b341'}


NMAQ = [15]
FIXOS = ['BONESINGER', 'SPIRITSEER', 'EXARCH', 'WRAITHSEER', 'WARLOCK']
NBANCO = 15   # máquinas do banco de 30 (workflow banco-30.yml); as 5 primeiras das 20 são dos adeptos


def decks_da_maquina(k, n=None, soz=('vivi-ornitier',), F=4):
    if (n or NMAQ[0]) != 10: soz, F = (), 0   # 16/12: em 15 máquinas o Vivi não tem máquina só dele
    try: b = list(json.load(open(f'{H}/oficina/rx-junta322/ferramentas/calibra/banco.json')))
    except Exception: return ''
    n = n or NMAQ[0]
    eh = lambda x: any(z in x for z in soz)
    if F and k >= n - F: return f'Vivi Ornitier (fatia {k - (n - F) + 1} de {F})'
    f = [x for i, x in enumerate([y for y in b if not eh(y)]) if i % (n - F) == k]
    nm = lambda w: ' '.join(t.capitalize() for t in (w[:2] if w[0] in ('the', 'ms', 'go', 'sir', 'old') else w[:1]))
    return ', '.join(nm(x.split('/')[0].split('-')) for x in f)


def pagina(d):
    NMAQ[0] = NBANCO
    if len(d['jobs']) != NBANCO: d['jobs'] = []   # teste antigo (18 máquinas) fica fora do quadro
    e = html.escape
    t = d['testada']
    bi = t.get('banco inteiro', (0, 1))
    pct = 100 * bi[0] / max(1, bi[1])
    mini = ''.join(
        f'<div class="mi"><span>{e(k)}</span><div class="bar"><i style="width:{100*a/max(1,b):.1f}%"></i></div><b>{a}<small>/{b}</small></b></div>'
        for k, (a, b) in t.items() if k != 'banco inteiro')
    # lotes de hoje: gráfico de colunas (verde = provadas, vermelho = reprovadas), consertos em lista
    ls = [x for x in d['lotes'] if x['n']][::-1][-16:]
    mxl = max([x['v'] + x['r'] for x in ls] + [1])
    colunas = ''.join(
        f'<div class="cl" title="lote {x["n"]} às {x["h"]}: {x["v"]} provadas, {x["r"]} reprovadas"><em>{x["v"]}</em>'
        f'<div class="pi"><i class="r" style="height:{100*x["r"]/mxl:.0f}%"></i><i class="v" style="height:{100*x["v"]/mxl:.0f}%"></i></div><small>{x["n"]}</small></div>'
        for x in ls)
    tv, tr = sum(x['v'] for x in ls), sum(x['r'] for x in ls)
    cons = [x for x in d['lotes'] if not x['n']][:6]
    consertos = ''.join(f'<li><b>{x["h"]}</b>{e(re.sub(r"^Conserta ", "", x["conserto"]))}</li>' for x in cons) or '<li>nenhum ainda hoje</li>'
    ab = d['abertas'][-24:]
    abertas = ''.join(f'<i>{e(n.split(",")[0])}<small>{l}</small></i>' for n, l in ab) or '<i class="ok">fila zerada</i>'
    equipe = ''.join(
        f'<div class="ad {"tr" if s == "trabalhando" else "pa"}"><div><b>{e(n)}</b><span>{"trabalhando" if s == "trabalhando" else "parado"}</span></div><em>{e(o[:80])}</em></div>'
        for n, s, o in d['equipe'])
    runs = ''.join(
        f'<div class="rn"><b>{hora(r["createdAt"])}</b><span>{e(r["workflowName"].replace(" (Scryfall)", ""))}<small>{e(r["headBranch"])}</small></span>'
        f'<em style="color:{COR.get(r["conclusion"] or None, "#e3b341")}">{e(TXT.get(r["conclusion"], r["conclusion"]) or "rodando")}</em>'
        f'<small>{dur(r["createdAt"], r["updatedAt"] if r["status"] == "completed" else None):.0f} min</small></div>' for r in d['runs'][:8])
    mx = max([dur(j.get('startedAt') or '', j.get('completedAt')) for j in d['jobs']] + [1])
    num = lambda j: int(re.sub(r'\D', '', j['name']) or 0)
    ICO = {'success': '✔', 'failure': '✘', 'cancelled': '■'}
    jobs = ''
    def caixa(r, n, papel=None):
        if not r:
            return f'<div class="mq cz"><div class="mh"><b>{n:02d}</b><span>·</span><em>livre</em></div><div class="ch"><i>{e(papel or "adepto")}</i></div></div>'
        c = r.get('conclusion') or ''; m = dur(r['createdAt'], r['updatedAt'] if r['status'] == 'completed' else None)
        st = 'ok' if c == 'success' else 'ko' if c == 'failure' else 'cz' if c else 'rd'
        pp = ((r.get('displayTitle') or '').split(' ')[1:2] or ['?'])[0]
        return (f'<div class="mq {st}"><div class="mh"><b>{n:02d}</b><span>{ICO.get(c, "⚙")}</span><em>{m:.0f} min</em></div>'
                f'<div class="bar"><i style="width:{min(100, 100*m/max(mx, 1)):.0f}%"></i></div><div class="ch"><i>{e(pp)}</i><i>{e(((r.get("displayTitle") or "").split(" ")[3:4] or [r["headBranch"]])[0])}</i></div></div>')
    for i, (P, r) in enumerate(d.get('adeptos', [])):   # 01-05: titular fixo de cada adepto
        jobs += caixa(r, i + 1, P)
    jobs_ad, jobs = jobs, ''   # Felipe 16/12: faixa separa adeptos (01-05) do teste dos decks (06-20)
    # Felipe 16/12: sempre 20 caixas = 5 adeptos + 15 do banco. Teste antigo com outro nº de máquinas não entra no quadro.
    pork = {num(j): j for j in d['jobs']}
    vagas = [k for k in range(NBANCO) if not (pork.get(k) and pork[k].get('status') != 'completed')][::-1]
    poex = dict(zip(vagas, d.get('extras', [])))   # Felipe 16/12: adepto extra usa uma das 15 (06-20)
    for k in range(NBANCO):
        j = pork.get(k)
        if k in poex:
            jobs += caixa(poex[k], k + 6); continue
        if not j:
            chips = ''.join(f'<i>{e(x.strip())}</i>' for x in decks_da_maquina(k).split(', ') if x.strip())
            jobs += f'<div class="mq cz"><div class="mh"><b>{k + 6:02d}</b><span>·</span><em>livre</em></div><div class="ch">{chips}</div></div>'; continue
        m = dur(j.get('startedAt') or '', j.get('completedAt'))
        c = j.get('conclusion') or ''
        st = 'ok' if c == 'success' else 'ko' if c == 'failure' else 'cz' if c else 'rd'
        chips = ''.join(f'<i>{e(x.strip())}</i>' for x in decks_da_maquina(k).replace('Vivi Ornitier (fatia ', 'Vivi ').replace(' de ', '/').rstrip(')').split(', ') if x.strip())
        jobs += (f'<div class="mq {st}"><div class="mh"><b>{k + 6:02d}</b><span>{ICO.get(c, "⚙")}</span><em>{m:.0f} min</em></div>'
                 f'<div class="bar"><i style="width:{100*m/mx:.0f}%"></i></div><div class="ch">{chips}</div></div>')
    prontas = sum(1 for j in d['jobs'] if j.get('status') == 'completed')
    falhas = sum(1 for j in d['jobs'] if j.get('conclusion') == 'failure')
    nj = max(1, len(d['jobs']))
    def cartoes(dd):
      decks = ''
      if dd:
        for k, r in sorted(dd.items(), key=lambda x: -(x[1].get('d') or -99)):
            w = k.split('/')[0].split('-'); nome = ' '.join(x.capitalize() for x in (w[:2] if w[0] in ('the', 'ms', 'go', 'sir', 'old', 'cloud', 'teysa') else w[:1]))
            if 'falha' in r:
                decks += f'<div class="dc ko" title="{e(r["falha"])}"><b>{e(nome)}</b><span>falhou</span></div>'
            else:
                s = '▲' if r['d'] > 1.5 * r['se'] else ('▼' if r['d'] < -1.5 * r['se'] else '·')
                decks += (f'<div class="dc {"ok" if s == "▲" else "ko" if s == "▼" else ""}" title="{len(r["sw"])} trocas"><b>{e(nome)}</b>'
                          f'<span>{s} {r["d"]:+.1f}<small> ±{r["se"]:.1f}</small></span></div>')
      return decks
    decks = cartoes(d.get('decks'))
    ant = ''
    if not decks and d.get('ant'):
        ant = (f'<div class="an"><h3>Resultado do teste dos decks anterior <small>(começou às {d["ant"][0]})</small></h3><div class="dg">{cartoes(d["ant"][1])}</div>'
               '<div class="leg">▲ as trocas ajudam o deck · ▼ pioram · · sem diferença clara</div></div>')
    b = d['banco'] or {}
    estado = TXT.get(b.get('conclusion'), b.get('conclusion')) or 'rodando'
    agora = time.strftime('%H:%M:%S')
    carga = d['carga']
    corc = '#7bc96f' if carga < 10 else '#e3b341' if carga < 14 else '#e5534b'
    ncol = 5 if len(d['jobs']) <= 10 else 6
    if decks:
        ant = (f'<div class="an"><h3>Resultado do teste dos decks</h3><div class="dg">{decks}</div>'
               '<div class="leg">▲ as trocas ajudam o deck · ▼ pioram · · sem diferença clara</div></div>')
    mgmax = 'none'
    corpo_banco = (f'<div class="fx"><span>Titulares</span><small>uma máquina para cada adepto, sempre no mesmo lugar</small></div><div class="mg ad1">{jobs_ad}</div>'
                   f'<div class="fx"><span>Livres</span><small>15 máquinas · adeptos extras</small></div><div class="mg dk">{jobs}</div>')  # Felipe 16/12: 'fodase os decks' → sem resultado/barra dos decks
    _ls = [x for x in d['lotes'] if x['n']]; _tp = d.get('tempos', {})
    _med = lambda P: (f"{sum(_tp[P]) / len(_tp[P]):.0f} min" if _tp.get(P) else '—')
    _lin = [('lotes testados', str(len(_ls))), ('cartas aprovadas', str(sum(x['v'] for x in _ls))), ('cartas reprovadas', str(sum(x['r'] for x in _ls))),
            ('um lote leva', _med('EXARCH')), ('um conserto leva', _med('WRAITHSEER'))]
    ritmo = ''.join(f'<div class="rt"><span>{a}</span><b>{b}</b></div>' for a, b in _lin)
    return f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<title>Painel do Raio-X</title><style>
*{{box-sizing:border-box}}
.fd{{display:flex;flex-direction:column}} .fd .fila{{flex:1}} .rt{{display:flex;justify-content:space-between;font-size:13px;padding:3px 0;color:#b9ad95}} .rt b{{color:#e8dcc0}} .leg2{{margin-top:10px;padding-top:8px;border-top:1px solid #3a3226;font-size:12px;line-height:1.7;color:#b9ad95}} .leg2 b{{color:#e3b341;font-weight:600;margin-right:4px}}
html,body{{height:100%;margin:0;overflow:hidden}}
body{{background:radial-gradient(ellipse at 50% -20%,#2a2010 0,#120f0b 60%);color:#e8dcc0;font:14px/1.35 system-ui,sans-serif;
 display:grid;grid-template-rows:auto 1fr;gap:12px;padding:12px 16px}}
small{{color:#9a8a6a}} .ok{{color:#7bc96f}} .ko{{color:#e5534b}}
header{{display:grid;grid-template-columns:auto auto 1fr auto;gap:22px;align-items:center;background:linear-gradient(90deg,#241c10,#1a150f);
 border:1px solid #4a3c22;border-bottom:2px solid #b8860b;border-radius:8px;padding:8px 18px}}
h1{{font:700 21px Georgia,serif;color:#e3b341;letter-spacing:.08em;margin:0;white-space:nowrap}}
h1 small{{display:block;font:12px system-ui;letter-spacing:0;color:#9a8a6a}}
.anel{{--p:{pct:.1f};width:78px;height:78px;border-radius:50%;display:grid;place-items:center;
 background:conic-gradient(#e3b341 calc(var(--p)*1%),#2c251a 0);box-shadow:0 0 18px #b8860b44}}
.anel div{{width:60px;height:60px;border-radius:50%;background:#1a150f;display:grid;place-items:center;font:700 16px Georgia,serif;color:#f2d27a}}
.kp{{display:flex;align-items:center;gap:14px}} .kp b{{font:700 34px Georgia,serif;color:#f2d27a;line-height:1}} .kp small{{display:block;font-size:12px}}
.mis{{display:grid;grid-template-columns:repeat(2,minmax(180px,1fr));gap:3px 22px}}
.mi{{display:grid;grid-template-columns:72px 1fr 80px;gap:8px;align-items:center;font-size:12px}} .mi b{{text-align:right}}
.pc{{text-align:right;font-size:12px;color:#9a8a6a}} .pc b{{display:block;font:700 20px Georgia,serif;color:{corc}}}
.bar{{background:#2c251a;height:8px;border-radius:5px;overflow:hidden}} .bar i{{display:block;height:100%;background:linear-gradient(90deg,#b8860b,#e3b341)}}
main{{display:grid;grid-template-columns:minmax(250px,1.05fr) 2.6fr minmax(280px,1.25fr);gap:12px;min-height:0}}
.col{{display:grid;gap:12px;min-height:0}} .col.a{{grid-template-rows:auto 1fr}} .col.cc{{grid-template-rows:1fr auto auto}}
.c{{background:#1c1813e6;border:1px solid #4a3c22;border-top:3px solid #b8860b;border-radius:8px;padding:10px 14px;min-height:0;overflow:hidden;position:relative;display:flex;flex-direction:column}}
.c.fd:after{{content:"";position:absolute;left:0;right:0;bottom:0;height:26px;background:linear-gradient(transparent,#1c1813)}}
h2{{font:600 13px Georgia,serif;color:#e3b341;text-transform:uppercase;letter-spacing:.09em;margin:0 0 8px;display:flex;gap:8px;align-items:baseline}}
h2 small{{margin-left:auto;font:12px system-ui;letter-spacing:0;text-transform:none}}
.ad{{padding:5px 9px;margin:0 0 5px;border-radius:5px;background:#2a2318;border-left:3px solid #555}}
.ad div{{display:flex;justify-content:space-between;align-items:center}} .ad b{{font-size:13px;letter-spacing:.04em}}
.ad span{{font-size:11px;color:#9a8a6a}} .ad.tr{{border-left-color:#7bc96f}} .ad.tr span{{color:#7bc96f}}
.ad.tr span:before{{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#7bc96f;margin-right:5px;vertical-align:1px;animation:pulsa 1.6s ease-in-out infinite}}
.ad em{{display:block;font-size:11.5px;color:#b8a77e;font-style:normal;line-height:1.3}}
.fila{{display:flex;flex-wrap:wrap;gap:5px;align-content:flex-start}}
.fila i{{font-style:normal;font-size:12px;background:#2e1c18;border:1px solid #5a2f28;border-radius:12px;padding:2px 9px}} .fila i small{{margin-left:5px;font-size:10px}}
.bh{{display:flex;gap:26px;align-items:flex-end;margin-bottom:10px}} .bh b{{font:700 30px Georgia,serif;color:#f2d27a;line-height:1;display:block}} .bh small{{font-size:12px}}
.bh .bar{{flex:1;height:10px;align-self:center}}
.mg{{display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:auto;gap:8px;flex:none}}
.fx{{display:flex;align-items:center;gap:10px;margin:12px 0 8px;color:#e3b341;font:600 11px/1 Georgia,serif;letter-spacing:.14em;text-transform:uppercase}}
.fx::after{{content:'';flex:1;height:1px;background:linear-gradient(90deg,#6b5530,transparent)}} .fx small{{color:#8b7a5a;letter-spacing:.04em;text-transform:none;font:11px sans-serif}}
.mq{{background:linear-gradient(180deg,#2a2318,#1b1712);border:1px solid #4a3c22;border-left:4px solid #e3b341;border-radius:7px;padding:10px 12px;display:flex;flex-direction:column;overflow:hidden}}
.mq.ok{{border-left-color:#7bc96f}} .mq.ko{{border-left-color:#e5534b;background:#2a1715}} .mq.cz{{border-left-color:#8b8b8b;opacity:.7}}
.mh{{display:flex;align-items:baseline;gap:7px;margin-bottom:5px}} .mh b{{font:700 30px Georgia,serif;color:#e3b341;line-height:1}} .mh span{{font-size:18px}}
.mq.ok .mh span{{color:#7bc96f}} .mq.ko .mh span{{color:#e5534b}} .mq.rd .mh span{{display:inline-block;animation:gira 3s linear infinite;color:#e3b341}}
.mh em{{margin-left:auto;font-style:normal;font-weight:700;font-size:16px;white-space:nowrap}}
.mq .bar{{height:9px;margin:4px 0 10px}} .mq.ok .bar i{{background:#7bc96f}} .mq.ko .bar i{{background:#e5534b}}
.mq.rd .bar i,.bh .bar i{{background:repeating-linear-gradient(45deg,#e3b341 0 8px,#b8860b 8px 16px);background-size:23px 23px;animation:anda 1s linear infinite}}
.ch{{display:flex;flex-wrap:wrap;gap:5px;align-content:flex-start}} .ch i{{font-style:normal;font-size:13px;background:#3a3022;border:1px solid #4a3c22;border-radius:11px;padding:2px 10px}}
.mg.mini{{flex:0 0 auto;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));grid-auto-rows:auto;margin-top:10px}} .mg.mini .mh b{{font-size:16px}} .mg.mini .mh span{{font-size:13px}} .mg.mini .ch,.mg.mini .bar,.mg.mini em{{display:none}} .mg.mini .mq{{padding:3px 8px}} .mg.mini .mh{{margin:0}}
.dg{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;align-content:start}}
.dc{{background:#2a2318;border-radius:5px;padding:5px 9px;border-left:4px solid #6b5a3a;display:flex;justify-content:space-between;gap:6px;align-items:center;font-size:12.5px}}
.dc b{{font-weight:500;line-height:1.25}} .dc span{{font-weight:700;white-space:nowrap}}
.dc.ok{{border-left-color:#7bc96f;background:#1d2a19}} .dc.ok span{{color:#7bc96f}} .dc.ko{{border-left-color:#e5534b;background:#2a1715}} .dc.ko span{{color:#e5534b}}
h2{{white-space:nowrap}} h2 small{{overflow:hidden;text-overflow:ellipsis}}
.an{{flex:none}}
.c.mb{{min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#6b5530 transparent}}
.mg.dk .mq{{padding:7px 10px}} .mg.dk .mh b{{font-size:22px}} .mg.dk .mh em{{font-size:13px}} .mg.dk .ch i{{font-size:11px}}
h3{{font:600 12px Georgia,serif;color:#e3b341;text-transform:uppercase;letter-spacing:.08em;margin:14px 0 8px;padding-top:10px;border-top:1px solid #3a3022}} h3 small{{text-transform:none;letter-spacing:0;font:11px system-ui}}
.leg{{font-size:11.5px;color:#9a8a6a;margin-top:6px}}
.gr{{display:flex;align-items:flex-end;gap:4px;flex:1;min-height:110px;padding-top:4px}}
.cl{{flex:1;display:flex;flex-direction:column;align-items:center;height:100%;min-width:0}} .cl em{{font:600 10px system-ui;font-style:normal;color:#7bc96f}}
.pi{{flex:1;width:100%;display:flex;flex-direction:column-reverse;justify-content:flex-start;background:#221d15;border-radius:3px 3px 0 0;overflow:hidden}}
.pi i{{display:block;width:100%}} .pi .v{{background:linear-gradient(0deg,#4f8f45,#7bc96f)}} .pi .r{{background:#e5534b;order:-1}}
.pi{{flex-direction:column-reverse}} .pi .v{{order:0}} .pi .r{{order:1}}
.cl small{{font-size:10px}}
.cs{{list-style:none;margin:0;padding:0;font-size:12px}} .cs li{{padding:4px 0;border-bottom:1px solid #2c251a;line-height:1.35;color:#c8a2f0}}
.cs b{{color:#9a8a6a;font-weight:500;margin-right:7px}}
.rn{{display:grid;grid-template-columns:42px 1fr auto 46px;gap:8px;align-items:center;font-size:12.5px;padding:3px 0;border-bottom:1px solid #2c251a}}
.rn b{{color:#9a8a6a;font-weight:500}} .rn span{{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}} .rn span small{{margin-left:6px}} .rn em{{font-style:normal}} .rn>small{{text-align:right}}
@media (max-height:1000px){{ .mg .mq{{padding:6px 10px}} .mg .mh b{{font-size:21px}} .mg .mh em{{font-size:13px}} .mq .bar{{margin:4px 0}} .dc{{padding:3px 8px;font-size:12px}} .dg{{gap:4px}} .fx{{margin:8px 0 6px}} .bh{{margin-bottom:4px}} .bh b{{font-size:24px}} }}
@media (max-height:800px){{ .mg .ch i{{font-size:10.5px;padding:1px 6px}} .mg .mh b{{font-size:18px}} .mg{{gap:6px}} }}
body.off header{{border-bottom-color:#e5534b}} body.off h1 small:after{{content:" · sem conexão com o painel";color:#e5534b}}
.bh .bar.fim i{{background:#7bc96f;animation:none}}
.mq .mh,.mq .bar{{flex-shrink:0}} .mq .ch{{min-height:0}} .ch i{{white-space:nowrap}}
@media (max-width:1600px){{ .mq{{padding:7px 8px}} .mh{{gap:4px}} .mh b{{font-size:20px}} .mh span{{font-size:12px}} .mh em{{font-size:11.5px}} .mq .bar{{height:6px;margin:2px 0 6px}} .ch{{gap:3px}} .ch i{{font-size:11px;padding:0 6px}} }}

@keyframes pulsa{{50%{{opacity:.25;box-shadow:0 0 0 #7bc96f}}0%,100%{{box-shadow:0 0 6px #7bc96f}}}} @keyframes gira{{to{{transform:rotate(360deg)}}}} @keyframes anda{{to{{background-position:23px 0}}}}
</style></head><body>
<header>
<h1>⚙ Painel do Raio-X<small>ao vivo · <span id="rel">{agora}</span></small></h1>
<div class="kp"><div class="anel"><div>{pct:.0f}%</div></div><div><b>{bi[0]}</b><small>de {bi[1]} cartas testadas em jogo</small></div></div>
<div class="mis">{mini}</div>
<div class="pc"><b>{carga:.1f}</b>carga do PC</div>
</header>
<main>
<div class="col a">
<div class="c"><h2>Ritmo de hoje</h2>{ritmo}</div>
<div class="c fd"><h2>Fila de consertos <small>{len(d["abertas"])} reprovadas</small></h2><div class="fila">{abertas}</div><div class="leg2"><b>BONESINGER</b> motor e site<br><b>SPIRITSEER</b> escreve as cartas novas<br><b>EXARCH</b> testa as cartas jogando<br><b>WRAITHSEER</b> conserta as cartas reprovadas<br><b>WARLOCK</b> Mesa e reportes dos testers</div></div>
</div>
<div class="c mb"><h2>Trabalho no projeto</h2>
{corpo_banco}</div>
<div class="col cc">
<div class="c"><h2>Lotes de hoje <small><span class="ok">{tv} provadas</span> · <span class="ko">{tr} reprovadas</span></small></h2><div class="gr">{colunas}</div></div>
<div class="c"><h2>Consertos de hoje</h2><ul class="cs">{consertos}</ul></div>
<div class="c fd"><h2>Testes na nuvem</h2>{runs}</div>
</div>
</main>
<script>
// ao vivo: busca a página a cada 3 s e troca só os painéis que mudaram (a animação não reinicia)
async function vivo(){{
  try{{
    const t = await (await fetch('index.html?'+Date.now(),{{cache:'no-store'}})).text();
    const n = new DOMParser().parseFromString(t,'text/html');
    const a = document.querySelectorAll('header,.c'), b = n.querySelectorAll('header,.c');
    if (a.length !== b.length) {{ document.body.innerHTML = n.body.innerHTML; }}
    else b.forEach((x,i)=>{{ if (a[i].innerHTML !== x.innerHTML) a[i].innerHTML = x.innerHTML; }});
    document.body.classList.remove('off');
  }}catch(e){{ document.body.classList.add('off'); setTimeout(()=>location.reload(), 5000); }}
}}
if (location.protocol === 'file:') setTimeout(()=>location.reload(), 5000); else setInterval(vivo,3000);
</script></body></html>'''


def uma():
    h = pagina(dados())
    open(OUT + '.tmp', 'w').write(h)
    os.replace(OUT + '.tmp', OUT)


if __name__ == '__main__':
    while True:
        try:
            uma()
        except Exception as ex:
            print('erro', ex, flush=True)
        if '--laco' not in sys.argv:
            break
        time.sleep(3)
