#!/usr/bin/env python3
"""Como junta-json.py, mas: lista de strings = união; texto/escalar em conflito = theirs (avisa)."""
import json,subprocess,sys
def g(s,f):
    t=subprocess.run(['git','show',f':{s}:{f}'],capture_output=True,text=True).stdout
    return json.loads(t) if t else None
def m(b,o,t,p=''):
    if o==t: return o
    if o==b: return t
    if t==b: return o
    if isinstance(o,dict) and isinstance(t,dict):
        b=b if isinstance(b,dict) else {}
        r={}
        for k in list(o)+[k for k in t if k not in o]:
            v=m(b.get(k),o.get(k),t.get(k),p+'.'+k)
            if v is not None: r[k]=v
        return r
    if isinstance(o,list) and isinstance(t,list) and all(isinstance(x,str) for x in o+t):
        return o+[x for x in t if x not in o]
    if isinstance(o,list) and isinstance(t,list) and isinstance(b,list) and len(o)==len(t)==len(b):
        return [m(x,y,z,p+f'[{i}]') for i,(x,y,z) in enumerate(zip(b,o,t))]
    print('theirs em',p); return t
for f in sys.argv[1:]:
    raw=subprocess.run(['git','show',f':2:{f}'],capture_output=True,text=True).stdout
    r=m(g(1,f),g(2,f),g(3,f))
    s=json.dumps(r,ensure_ascii=False,indent=2)+('\n' if raw.endswith('\n') else '')
    open(f,'w').write(s); print('ok',f)
