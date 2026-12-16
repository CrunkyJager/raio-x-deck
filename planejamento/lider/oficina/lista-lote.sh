#!/bin/bash
# lista-lote.sh N : gera ~/oficina/loteN-lista.txt (24 mais jogadas sem prova nem reprovada) e ordem-loteN.md a partir do origin/prova-cartas
N=$1; S=/tmp/claude-1000/s/083537989444/scratchpad; mkdir -p $S
cd ~/oficina/rx-esteira && git fetch -q && git checkout -q --detach origin/prova-cartas
node ferramentas/testada.mjs --faltam todas > $S/faltam.txt
node ferramentas/testada.mjs --json | python3 -c "import json,sys;print('\n'.join(json.load(sys.stdin)['reprovadas']))" > $S/rep.txt
python3 - $N <<'P'
import sys; sys.path.insert(0,'banco/ferramentas'); import oraculo
N=sys.argv[1]; idx=oraculo.carrega(); S='/tmp/claude-1000/s/083537989444/scratchpad/'
import os;skip=set(l.strip() for k in (1,2,3) for l in (open('/home/lucas/oficina/lote%d-lista.txt'%(int(N)-k)) if os.path.exists('/home/lucas/oficina/lote%d-lista.txt'%(int(N)-k)) else []));rep=set(l.strip() for l in open(S+'rep.txt'))
import glob,json,re
def temFalta(n):
    # Felipe 16/12: carta com "falta" no banco reprova com certeza → não vai ao EXARCH; vai à fila do WRAITHSEER (fila-falta.txt)
    a=oraculo.arquivo_de(n) if hasattr(oraculo,'arquivo_de') else None
    try: return a and '"falta"' in open(a).read()
    except Exception: return False
cand=[n for n in (l.strip() for l in open(S+'faltam.txt')) if n and n not in rep and n.lower() in idx]
ff=[n for n in cand if temFalta(n)]; open('/home/lucas/oficina/fila-falta.txt','w').write('\n'.join(sorted(ff,key=lambda n:idx[n.lower()].get('edhrec_rank') or 10**9))+'\n')
r=sorted(((idx[n.lower()].get('edhrec_rank') or 10**9),n) for n in cand if n not in set(ff))
open('/home/lucas/oficina/lote%s-lista.txt'%N,'w').write('\n'.join(n for _,n in [x for x in r if x[1] not in skip][:24])+'\n'); print(len(r),'faltam;', ', '.join(n for _,n in [x for x in r if x[1] not in skip][:24]))
P
H=$(git rev-parse --short origin/prova-cartas)
sed -e "s/65/$N/g" -e "s/1de3aac1/$H/" ~/oficina/ordem-lote65.md > ~/oficina/ordem-lote$N.md
