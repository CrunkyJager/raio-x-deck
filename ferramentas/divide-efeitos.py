#!/usr/bin/env python3
# Divide a tabela H de src/motor/efeitos.ts em src/motor/fx/<familia>.ts (mecânico: o texto de cada efeito não muda).
import re, sys, os
raiz = sys.argv[1]
P = os.path.join(raiz, 'src/motor/efeitos.ts')
L = open(P).read().split('\n')
ini = next(i for i, l in enumerate(L) if l.startswith('const H = {'))
fim = next(i for i in range(ini, len(L)) if L[i] == '};')
corpo = L[ini + 1:fim]
# pedaços: comentários logo antes de uma chave vão junto com ela
pedacos, atual, pend = [], None, []
for l in corpo:
    m = re.match(r'^  ([a-zA-Z]+): *\{', l)
    if m:
        atual = [m.group(1), pend + [l]]; pedacos.append(atual); pend = []
    elif pend or l.startswith('  //'):
        pend.append(l)
    else:
        atual[1].append(l)
assert not pend, pend
FAM = {
  'zonas': 'cartas mudando de zona: comprar, descartar, moer, buscar, cavar, mover, exilar, destruir, sacrificar… (CR 400, 701)',
  'conjurar': 'jogar e copiar mágicas e habilidades, anular, escolhas e repetições (CR 601, 608, 707)',
  'permanentes': 'mudar permanentes: modificar, controle, animar, fichas, cópia, virar, transformar, anexar (CR 613, 701, 111)',
  'marcadores': 'marcadores: pôr, mover, proliferar, monstruosidade, nível, radiação (CR 122)',
  'jogo': 'dano, vida, mana, combate, turnos extras e mecânicas de jogo (CR 120, 119, 106, 500, 506)',
}
QUAL = {}
for k in 'comprar descartar moer revelarTopo embaralhar buscar cavar videncia vigiar mover exilar destruir sacrificar regenerar esconder olharMao explorar desaparecer persistir fasear'.split(): QUAL[k] = 'zonas'
for k in 'jogar descobrir loucura milagre suspensoTira suspensoConjura copiarMagica copiarHabilidade trocarAlvos anular bis reflexo gatilhoAtrasado repetirCada escolher duasPilhas'.split(): QUAL[k] = 'conjurar'
for k in 'modificar ganharControle trocarTexto efeitoTemporario animar copiarPermanente ficha popular fabricar miriade virar desvirar transformar fundir amassar anexar desanexar parear soltar'.split(): QUAL[k] = 'permanentes'
for k in 'marcador moverMarcador proliferar monstruosidade subirNivel radiacao'.split(): QUAL[k] = 'marcadores'
for k in 'dano lutar ganharVida perderVida vidaVira ganharJogo perderJogo mana velocidade resguardo incitar ninjutsu tirarDoCombate semDanoCombate limitarBloqueio turnoExtra faseExtra tripulada selar resolverCaso tentarAnel'.split(): QUAL[k] = 'jogo'
faltam = [k for k, _ in pedacos if k not in QUAL]
assert not faltam, faltam
# nomes de nível superior do resto de efeitos.ts (o que os efeitos podem usar)
resto = L[:ini] + L[fim + 1:]
nomes = []
for l in resto:
    m = re.match(r'^(?:const|let|function|var) ([A-Za-z0-9_]+)', l)
    if m and m.group(1) not in ('H',): nomes.append(m.group(1))
    # 'let a = 0, b = 0;' declara mais de um nome na mesma linha
    if re.match(r'^(?:let|var) [A-Za-z0-9_]+ = [^,;(]+,', l):
        nomes += re.findall(r', *([A-Za-z0-9_]+) =', l.split(';')[0])
# SERVO (definido depois da tabela, só fabricar usa) vai para a família
servo = [l for l in L[fim + 1:] if l.startswith('const SERVO')]
usados_total = set()
os.makedirs(os.path.join(raiz, 'src/motor/fx'), exist_ok=True)
for fam, desc in FAM.items():
    linhas = [l for k, ls in pedacos if QUAL[k] == fam for l in ls]
    txt = '\n'.join(linhas)
    extra = []
    if fam == 'permanentes' and servo and re.search(r'\bSERVO\b', txt): extra = servo
    us = [n for n in nomes if n != 'SERVO' and re.search(r'(?<![\w.$])' + re.escape(n) + r'\b', txt)]
    usados_total.update(us)
    cab = [f'// src/motor/fx/{fam}.ts — biblioteca de efeitos: {desc}.',
           '// Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.',
           "import { M } from '../nucleo';",
           'import { ' + ', '.join(['H'] + us) + " } from '../efeitos';"] + extra + ['', 'Object.assign(H, {']
    open(os.path.join(raiz, f'src/motor/fx/{fam}.ts'), 'w').write('\n'.join(cab + linhas + ['});', '']))
# efeitos.ts: tira a tabela, exporta o que as famílias usam
novo = L[:ini] + ['export const H: any = {};   // a tabela de efeitos é preenchida pelos arquivos de src/motor/fx/ (um por família)'] + \
       [l for l in L[fim + 1:] if not l.startswith('const SERVO')]
exp = usados_total - {'H'}
for i, l in enumerate(novo):
    m = re.match(r'^(const|let|function|var) ([A-Za-z0-9_]+)', l)
    if m and m.group(2) in exp: novo[i] = 'export ' + l
open(P, 'w').write('\n'.join(novo))
# index.ts: famílias logo depois de efeitos
I = os.path.join(raiz, 'src/motor/index.ts'); s = open(I).read()
s = s.replace("import './efeitos';\n", "import './efeitos';\n" + ''.join(f"import './fx/{f}';\n" for f in FAM), 1)
open(I, 'w').write(s)
for fam in FAM: print(fam, sum(1 for k, _ in pedacos if QUAL[k] == fam), 'efeitos')
print('exportados de efeitos.ts:', sorted(exp))
