#!/usr/bin/env python3
"""Junta 3 vias um JSON em conflito no git (campo a campo). Uso: junta-json.py arquivo..."""
import json,subprocess,sys
def g(s,f):
    t=subprocess.run(['git','show',f':{s}:{f}'],capture_output=True,text=True).stdout
    return json.loads(t) if t else None
class C(Exception): pass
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
    if isinstance(o,list) and isinstance(t,list) and isinstance(b,list) and len(o)==len(t)==len(b):
        return [m(x,y,z,p+f'[{i}]') for i,(x,y,z) in enumerate(zip(b,o,t))]
    raise C(p)
for f in sys.argv[1:]:
    if subprocess.run(['git','ls-files','-u','--',f],capture_output=True,text=True).stdout.count('\n')<3: print('pulei (sem conflito)',f); continue
    raw=subprocess.run(['git','show',f':2:{f}'],capture_output=True,text=True).stdout
    try: r=m(g(1,f),g(2,f),g(3,f))
    except C as e: print('CONFLITO REAL',f,e); continue
    if r is None: print('vazio, pulei',f); continue
    ind=2 if '\n  ' in raw else None
    s=json.dumps(r,ensure_ascii=False,indent=ind,separators=None if ind else (',',':'))
    if raw.endswith('\n'): s+='\n'
    open(f,'w').write(s); subprocess.run(['git','add',f]); print('ok',f)
