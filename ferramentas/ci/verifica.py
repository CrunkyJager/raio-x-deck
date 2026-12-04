#!/usr/bin/env python3
"""Testes rápidos do Raio-X (local e no GitHub Actions). Sai com erro se algo piorou.
Trava: testa.py < 100% · partida com erros · gabarito de planos abaixo da base.
Só avisa: % de vitória da partida diferente da base (pode ser mudança de propósito).
Uso: python3 ferramentas/ci/verifica.py   (resumo em markdown; no Actions vai para o resumo do commit)"""
import json, os, re, subprocess, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
base = json.load(open(os.path.join(RAIZ, 'ferramentas/ci/base.json'), encoding='utf-8'))
linhas, falhas, avisos = ['## Raio-X — testes', '', '| teste | agora | base | |', '|---|---|---|---|'], [], []

def roda(cmd, env=None):
    r = subprocess.run(cmd, cwd=RAIZ, capture_output=True, text=True, env={**os.environ, **(env or {})})
    return r.returncode, r.stdout + r.stderr

# 1) conversor do Forge: gabarito de cartas 100%
if not os.path.exists('forge-db.js'):  # Forge fora do site (main): não há o que testar; src/ não vai pro git
    linhas.append(f"| testa.py (cartas) | pulado: sem forge-db.js | {base['testa']} | – |")
else:
    rc, out = roda([sys.executable, 'ferramentas/forge/testa.py'])
    m = re.search(r'(\d+)/(\d+) casos certos', out)
    ok = rc == 0 and m and m.group(1) == m.group(2)
    linhas.append(f"| testa.py (cartas) | {m.group(0) if m else 'falhou'} | {base['testa']} | {'✔' if ok else '✘'} |")
    if not ok: falhas.append('testa.py abaixo de 100%:\n' + out[-1500:])

# 2) partida no motor (sementes fixas → resultado repetível)
# T23 (Felipe 04/12, opção 1): a base do CI é o robô básico (200 partidas, rápido); a IA (padrão na Mesa desde a T21
# pedaço 6, ~3× mais lenta) roda numa amostra de 20 partidas mais abaixo.
rc, out = roda(['node', 'ferramentas/partida.mjs', 'Stangg', '200', '5'], {'RAIOX_AGENTE': 'basico'})
ult = [l for l in out.splitlines() if 'turno médio' in l]
if rc or not ult:
    falhas.append('partida.mjs não rodou:\n' + out[-1500:]); linhas.append('| partida | falhou | | ✘ |')
else:
    l = ult[-1]; err = int(re.search(r'erros (\d+)', l).group(1))
    agora = {k: float(v) for k, v in re.findall(r'([A-Za-zÀ-ú ]+?): ([\d.]+)%', l)}
    agora = {k.strip(' |'): v for k, v in agora.items()}; agora['turno'] = float(re.search(r'turno médio ([\d.]+)', l).group(1))
    for k, b in base['partida'].items():
        a = agora.get(k); dif = a is None or abs(a - b) > 1e-9
        linhas.append(f"| partida {k} | {a} | {b} | {'⚠' if dif else '✔'} |")
        if dif: avisos.append(f'partida {k}: {a} (base {b})')
    linhas.append(f"| partida erros | {err} | 0 | {'✔' if err == 0 else '✘'} |")
    if err: falhas.append(f'partida.mjs com {err} erros:\n' + out[-1500:])
    # T23 (Felipe 04/12): meta de velocidade = NÃO PIORAR. No GitHub (CI=true) avisa se cair mais de 20% da base
    # vel_ci; fora dele (PC carregado com adeptos) só mostra.
    ms = re.search(r'(\d+) ms', l)
    if ms:
        vel, vb = 200 / (int(ms.group(1)) / 1000), base.get('vel_ci', 0)
        pior = bool(os.environ.get('CI')) and vb and vel < 0.8 * vb
        linhas.append(f"| partidas/s (básico, 1 núcleo) | {vel:.2f} | {vb} no CI | {'⚠' if pior else '✔'} |")
        if pior: avisos.append(f'velocidade {vel:.2f} partidas/s: caiu mais de 20% da base do CI ({vb})')

# 2a) IA (T21 pedaço 6): amostra de 20 partidas; erro trava, % diferente da base só avisa
rc, out = roda(['node', 'ferramentas/partida.mjs', 'Stangg', '20', '5'])
ult = [l for l in out.splitlines() if 'turno médio' in l]
if rc or not ult:
    falhas.append('partida.mjs (IA) não rodou:\n' + out[-1500:]); linhas.append('| partida IA | falhou | | ✘ |')
else:
    l = ult[-1]; err = int(re.search(r'erros (\d+)', l).group(1))
    agora = {k.strip(' |'): float(v) for k, v in re.findall(r'([A-Za-zÀ-ú ]+?): ([\d.]+)%', l)}
    for k, b in base.get('partida_ia', {}).items():
        a = agora.get(k); dif = a is None or abs(a - b) > 1e-9
        linhas.append(f"| partida IA {k} | {a} | {b} | {'⚠' if dif else '✔'} |")
        if dif: avisos.append(f'partida IA {k}: {a} (base {b})')
    linhas.append(f"| partida IA erros | {err} | 0 | {'✔' if err == 0 else '✘'} |")
    if err: falhas.append(f'partida.mjs (IA) com {err} erros:\n' + out[-1500:])

# 2b) modo jogável (T08 → T49 no motor novo): um "humano robô" responde todas as perguntas, a partida chega ao fim
# e refeita do zero com as mesmas respostas dá o mesmo jogo; e o X1 (T47) não dessincroniza
rc, out = roda(['node', 'ferramentas/mesa.mjs', '7', '--humano', '--x1'])
ok = rc == 0 and 'humano: fim' in out and 'refeito do zero' in out and 'DESSINCRONIZOU' not in out and 'demais' not in out
linhas.append(f"| jogável (humano + X1) | {'ok' if ok else 'falhou'} | fim, refeito igual | {'✔' if ok else '✘'} |")
if not ok: falhas.append('mesa.mjs --humano --x1 falhou:\n' + out[-1500:])

# 2c) régua do motor novo (lacunas.mjs --confere, ~0,2 s): lê o banco, os 30 decks e as simplificações de src/motor
rc, out = roda(['node', 'ferramentas/lacunas.mjs', '--confere'])
linhas.append(f"| lacunas (régua) | {out.strip().splitlines()[-1][:80] if out.strip() else 'falhou'} | ✔ | {'✔' if rc == 0 else '✘'} |")
if rc: falhas.append('lacunas.mjs --confere falhou:\n' + out[-1500:])

# 3) gabarito de planos (T05/T06): não pode cair
gab = os.path.join(RAIZ, 'ferramentas/gabarito')
guarda = {f: open(os.path.join(gab, f), encoding='utf-8').read() for f in ('linha-base.json', 'linha-base.md')}
rc, out = roda(['node', 'ferramentas/gabarito/mede.js'])
try:
    res = json.load(open(os.path.join(gab, 'linha-base.json'), encoding='utf-8'))
finally:
    for f, t in guarda.items(): open(os.path.join(gab, f), 'w', encoding='utf-8').write(t)  # mede.js reescreve; devolve o original
if rc:
    falhas.append('mede.js não rodou:\n' + out[-1500:]); linhas.append('| gabarito de planos | falhou | | ✘ |')
else:
    for k, b in base['gabarito'].items():
        a = res[k]; s = '✔' if a == b else ('⬆' if a > b else '✘')
        linhas.append(f"| planos {k} | {a}/{res['n']} | {b} | {s} |")
        if a < b: falhas.append(f'gabarito de planos caiu: {k} {a} (base {b})')
        elif a > b: avisos.append(f'gabarito {k} subiu para {a}: atualizar ferramentas/ci/base.json')

linhas += [''] + [f'- ⚠ {a}' for a in avisos] + [f'- ✘ {f}' for f in falhas]
linhas.append('' if falhas else '\n**Tudo verde.**' if not avisos else '\n**Verde, com avisos.**')
txt = '\n'.join(linhas)
print(txt)
if os.environ.get('GITHUB_STEP_SUMMARY'):
    open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8').write(txt + '\n')
sys.exit(1 if falhas else 0)
