#!/usr/bin/env python3
"""conf.py ARQ N ours|theirs|both|both-rev|union|file:CAMINHO  — resolve o N-ésimo (1..) bloco de conflito.
union: lista de 'strings' entre aspas na 1ª linha de cada lado → junta as do outro lado que faltam (antes do fecha-colchete)."""
import sys,re
f,n,modo=sys.argv[1],int(sys.argv[2]),sys.argv[3]
L=open(f).read().split('\n'); out=[]; i=0; k=0
while i<len(L):
    if L[i].startswith('<<<<<<< '):
        k+=1; a=[];b=[]; i+=1
        while not L[i].startswith('======='): a.append(L[i]); i+=1
        i+=1
        while not L[i].startswith('>>>>>>> '): b.append(L[i]); i+=1
        i+=1
        if k!=n: out+=['<<<<<<< HEAD',*a,'=======',*b,'>>>>>>> origin/prova-cartas']; continue
        if modo=='ours': out+=a
        elif modo=='theirs': out+=b
        elif modo=='both': out+=a+b
        elif modo=='both-rev': out+=b+a
        elif modo.startswith('file:'): out+=open(modo[5:]).read().rstrip('\n').split('\n')
        elif modo=='union':
            assert len(a)==len(b)==1, 'union só com 1 linha'
            qa=re.findall(r"'([^']*)'",a[0]); extra=[s for s in re.findall(r"'([^']*)'",b[0]) if s not in qa]
            line=a[0]
            if extra:
                pos=line.index(']')
                line=line[:pos]+''.join(", '%s'"%s for s in extra)+line[pos:]
            out.append(line); print('acrescentei',extra)
        continue
    out.append(L[i]); i+=1
open(f,'w').write('\n'.join(out))
