# ferramentas/ci/testa-montar.py — abre o Montar num navegador e vai até o passo 4 com 4 comandantes (18/12: o passo 3 abria vazio
# e nenhum teste pegou). Uso: python3 ferramentas/ci/testa-montar.py URL [PASTA dos prints]. Sai com 1 se algum passo não abrir.
import sys
from playwright.sync_api import sync_playwright

COMANDANTES = ['Krenko, Mob Boss', "Atraxa, Praetors' Voice", 'Grand Arbiter Augustin IV', 'Edgar Markov']
URL, PASTA = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)


def caminho(g, c):
    g.goto(URL + '#montar', timeout=60000)
    g.locator('#g-q1').fill(c, timeout=60000)
    g.get_by_text('Busca por nome').first.wait_for(timeout=30000)
    g.get_by_text('Escolher este').first.click()
    g.get_by_text('Passo 2 ·').first.wait_for(timeout=30000)
    g.locator('button:visible').filter(has_text='Montar junto').first.click()
    g.get_by_text('Passo 3 ·').first.wait_for(timeout=30000)
    if PASTA:
        g.screenshot(path=f'{PASTA}/passo3-{c[:6]}.png')
    g.locator('button:visible').filter(has_text='Ajuste fino').first.click()
    g.wait_for_timeout(3000)
    t = g.inner_text('body')
    n = len(t) - t.rindex('Ajuste fino')
    if n < 300:
        raise RuntimeError(f'passo 4 quase vazio ({n} letras)')
    return n


def tenta(b, c):
    x = b.new_context(viewport={'width': 1400, 'height': 1500})
    g, erros = x.new_page(), []
    g.on('pageerror', lambda e: erros.append(str(e)[:200]))
    try:
        n = caminho(g, c)
        return (not erros, f'{n} letras no passo 4' if not erros else f'erro na página: {erros}')
    except Exception as e:
        return False, f'{str(e)[:200]} {erros}'
    finally:
        x.close()


with sync_playwright() as p:
    b, ruim = p.chromium.launch(), 0
    for c in COMANDANTES:
        for vez in (1, 2):   # a busca usa a internet: uma segunda chance
            certo, msg = tenta(b, c)
            print('ok' if certo else 'FALHOU', c, f'(vez {vez})', msg)
            if certo:
                break
        ruim |= not certo
    b.close()
sys.exit(ruim)
