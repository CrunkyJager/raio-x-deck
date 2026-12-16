# Raio-X — mapa do repositório (lido sob demanda)

## Mapa do repositório
| Arquivo | O que é |
|---|---|
| `CLAUDE.md` | instruções do repo (objetivo, publicação, testes) |
| `NOTAS.md` | organização do código, motor, pendências em ordem (grep na seção) |
| `index.html` | página; `window.RAIOX_V` e `?v=AAAAMMDDHHMM` trocam a cada publicação |
| `src/analise/` | T61: `analise.ts` = tela; cálculo sem DOM em `cartas.ts` (C, THEMES, ROLES), `analisa.ts` (analyze), `efeitos.ts` (efetiv, planoDe), `sinergia.ts`, `trocas.ts` (triangula, buildSwaps), `conceito.ts`, `precos.ts`, `estado.ts` (est) |
| `montar.js` | aba Montar: construtor, metas (bloco META), ida e volta com Moxfield |
| `mesa-ui.js` | interface da Mesa simulada/ao vivo (roda o motor num Worker) |
| `src/motor/`, `banco/cartas/`, `src/mesa/arena-nova.ts` | motor de jogo próprio (motor velho apagado no T49 passo 4) |
| `cards-db.js` | base de cartas (JSON, 1 linha) |
| `forge-db.js` | funções+parâmetros por carta lidos dos roteiros do Forge (GPL-3), gerado por `converte.py` |
| `papeis-ia.js` | papéis por carta (JSON) |
| `exemplos.js`, `oponentes-edhrec.js` | 4 decks de exemplo; oponentes do EDHREC |
| `ferramentas/forge/converte.py`, `testa.py`, `esperado.json`, `faltam.txt`, `src/` | conversor Forge → forge-db; gabarito; fonte do Forge (não mexer em src/) |
| `ferramentas/partida-nova.mjs`, `lacunas-novo.mjs`, `mesa-nova.mjs` | partidas no node (motor novo); o que o motor ignora |
| `ferramentas/calibra/` | `banco_coleta.py`/`banco_mesa.py` (banco de 30), `coleta.py`→`formula.py`→`gera_meta.py` (metas do Montar) |
| `planejamento/roadmap.html` | tarefas T00–T26 (fase, sessões, custo) — fonte do andamento |
| `planejamento/andamento.json` | feito/atual/nota |
| `planejamento/planos.md` | 36 planos em 7 famílias (T04 aprovada 23/11) |
| `planejamento/licencas.md`, `linha-base.md` | licenças (Forge GPL, Scryfall, EDHREC); resultados de referência dos testes |

