# dedup-tabela.py ARQ: linhas da tabela com a mesma carta (1ª coluna) → fica a que não diz "aberta (" (a mais nova), no lugar da 1ª
import sys
f=sys.argv[1]; L=open(f).read().split('\n'); vistos={}; out=[]
for l in L:
    k=l.split('|')[1].strip() if l.startswith('| ') and l.count('|')>5 else None
    if k and k not in ('carta',) and not k.startswith('---'):
        if k in vistos:
            i=vistos[k]
            if 'aberta (' in out[i] and 'aberta (' not in l: out[i]=l
            continue
        vistos[k]=len(out)
    out.append(l)
open(f,'w').write('\n'.join(out))
