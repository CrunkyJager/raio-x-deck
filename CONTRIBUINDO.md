# Como trabalhar no Raio-X

Guia curto para qualquer pessoa (ou sessão do Claude) mexer no projeto com o mesmo padrão de qualidade. Detalhes de cada parte ficam no `NOTAS.md` (procure a seção com `grep -n '^## ' NOTAS.md`) e no `src/motor/MAPA.md`.

## Objetivo
O Raio-X resume cada carta no **que ela faz e quanto pesa** (ramp, compra, remoção, proteção, plano do comandante…) para **decidir o deck**: o que entra, o que sai e por quê (`efetividade` em `src/analise/efeitos.ts`, `triangula`/`montarTrocas` em `src/analise/trocas.ts`). A Mesa simulada e o banco de 30 decks são a **prova** de que os pesos acertam.

## Começar
```
git clone https://github.com/CrunkyJager/raio-x-deck && cd raio-x-deck
npm ci
npm run dev            # site em http://localhost:5173 (ou --port 8765)
```
Estrutura: Vite + TypeScript + Svelte 5. Site estático no GitHub Pages (`main`).

| Onde | O que é |
|---|---|
| `src/analise/` | análise do deck: leitura da lista, funções, pesos, trocas (cálculo sem DOM) |
| `src/motor/` | motor de jogo próprio, regras completas (ler `MAPA.md` antes) |
| `banco/cartas/` | uma carta por arquivo, escrita a partir do texto Oracle; formato em `banco/esquema.json` |
| `src/mesa/`, `src/telas/` | Mesa simulada e Mesa ao vivo (motor num Worker) |
| `ferramentas/` | partidas no node, régua de lacunas, CI, banco de 30 |
| `planejamento/` | roadmap, planos, diário, `CONTINUAR.md` (onde parou) |

## Como ler uma carta
1. **Dado estruturado, nunca adivinhar o inglês.** O comportamento vem do arquivo da carta em `banco/cartas/<nome>.json`, escrito à mão a partir do Oracle (Scryfall). Regex no texto só como reserva para carta sem arquivo.
2. Carta nova ou errada: escreva/corrija o JSON seguindo `banco/esquema.json`; o que o motor ainda não sabe fazer vai no campo `falta` (aparece em `node ferramentas/lacunas.mjs`).
3. Para cada regra nova do motor, um caso em `src/motor/testes/casos.test.ts` (a carta, a situação e o resultado esperado pela regra oficial).

## Como mexer em plano
- **Plano** = como o deck ganha; **tema** = de que peças é feito. Seguir `planejamento/planos.md` (plano principal + secundário).
- **Não calibrar pelos 4 decks de exemplo** (Stangg, Krenko, Lathril, Edgar). Mudança de peso se valida no **banco de 30 decks do EDHREC** (`ferramentas/calibra/banco_mesa.py`).

## Como validar (sempre, antes de juntar)
```
npm run check && npm test                     # tipos + Vitest (motor e análise)
node ferramentas/lacunas.mjs --confere        # o que o motor ainda ignora
RAIOX_AGENTE=basico node ferramentas/partida.mjs Stangg 200 5   # erros tem que dar 0
python3 ferramentas/ci/verifica.py            # o mesmo relatório do CI
```
- Os números de referência ficam em `ferramentas/ci/base.json`. Mudou sem querer → investigar antes de seguir. Mudou de propósito → explicar no commit e atualizar a base.
- Coisa pesada (partidas, Vitest) com `nice -n 15`; no máximo 2 rodando ao mesmo tempo no mesmo PC.
- "No banco" ≠ "funciona": um deck só está pronto quando dá **no banco X/Y** e **motor joga X/Y** (`node ferramentas/motor-cobertura.mjs --por-carta`).
- Mexeu na tela: abrir no navegador e conferir; ler as strings novas.

## Como entra na main
1. Ramo próprio saindo da `main` (um assunto por ramo; cada um na sua pasta, ver `planejamento/coordenacao.md`).
2. Commits pequenos, em português. Push só do próprio ramo, nunca `--force`.
3. Quem coordena junta: validação igual à base → merge na `main` → tag `v0.x.y` → item no `CHANGELOG.md` e linha em `planejamento/diario.md`.
4. Mexeu no site: trocar `window.RAIOX_V` no `index.html` e pôr a mudança no `NOTAS.md`.

## Escrita
Tudo em português (interface, notas, commits, nomes no código). Funções com verbo no infinitivo (`contar`, `montarTrocas`); sim/não com `eh`/`tem`; nada com menos de 3 letras fora de laço.
