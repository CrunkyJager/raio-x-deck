# T49 — Arquitetura de jogo e site leve (plano, 30/11)

Meta (roadmap): 1ª carga < 1,5 MB · nenhuma tela lê global · motor velho fora · testes e partidas iguais.

## Medida de partida (30/11, v0.79.0)
| O quê | Tamanho | Quem lê |
|---|---|---|
| cards-db.js (`window.CARD_DB`) | 8,2 MB | analise.ts, main.ts, mesa-ui.js |
| sinergia-db.js (`window.SINERGIA`) | 1,7 MB | analise.ts |
| precos-myp.js (`window.PRECOS_MYP`) | 0,7 MB | analise.ts |
| forge-motor.js | 0,6 MB | motor/engine.js (motor velho) |
| papeis-ia.js (`window.PAPEIS_IA`) | 0,4 MB | analise.ts, montar.ts, Janelas/Ideia/Cores.svelte |
| motor/engine.js + mesa.js + worker.js | 0,1 MB | Mesa (motor velho) |
| oponentes-edhrec.js, exemplos.js | 0,06 MB | mesa-ui.js, Lista.svelte |
| **scripts clássicos** | **11,8 MB** | |
| bundle do Vite (dist/assets) | ~1 MB (0,56 MB é Firebase) | |

O código não pesa: o peso são os dados carregados inteiros antes de qualquer tela.

## Passos (cada um: testes verdes → ramo → main → tag)
1. **Régua.** `ferramentas/ci/carga.mjs`: soma o que a página baixa antes de mostrar a 1ª tela (scripts do index + bundle de entrada, sem os pedaços sob demanda). Entra no `raiox-testes` com a base ao lado.
2. **Porta única dos dados** (`src/dados/`): `cartas(nomes) → Promise<{nome: carta}>`, `nomes()` (busca/autocompletar), `papeis(nomes)`, `sinergia(nomes)`, `precos(nomes)`. Por enquanto lê os globais; as telas passam a pedir por aqui (troca mecânica, sem mudar comportamento).
3. **Dados em pedaços.** Gerador parte cards-db/sinergia/preços/papéis em pedaços por identidade de cor (32 arquivos JSON em `public/db/`, ver Decisão abaixo) + índice de nomes leve. A porta busca só os pedaços ⊆ identidade do deck. Os 4 scripts grandes saem do index.
4. **Motor velho fora.** Mesa só no `worker-novo.ts`; saem motor/engine.js, mesa.js, worker.js, forge-motor.js. Antes: conferir que o motor novo cobre o que o combos-velho.test cobria (portar os casos que faltarem).
5. **Estado + ações na Mesa.** A Mesa vira Svelte que só desenha o estado vindo do Worker e manda ações (`{tipo, k}`); mesa-ui.js sai.
6. **Sem global.** `window.RAIOX`, `RAIOX_TELAS`, `RAIOX_METAS`, `CARD_DB`… viram imports; `globais.d.ts` some.
7. **Prova final.** carga < 1,5 MB; Vitest, partidas e banco de 30 iguais à linha de base; site testado no Chrome headless (Analisar, Montar, Mesa).

Decisão 30/11 (medida): o texto Oracle é 5,2 dos 8 MB do cards-db e alimenta temas/funções por regex (THEMES, ROLES), então não sai do pool ainda. Pedaços **por identidade de cor** (32): a análise só varre cartas ⊆ identidade do deck. Deck de 1 cor 1,8 MB · 2 cores ~3,1 MB · 3 cores ~4,5 MB · 5 cores 8 MB (cru; gzip ~¼). Ordem na tela: índice de nomes (nome → identidade, ~0,7 MB) lê a lista colada → baixa os pedaços ⊆ identidade → analisa. Mais leve depois: pré-calcular temas/funções por carta (dado estruturado) e deixar o texto só para a janela de detalhe.

Risco: a análise hoje varre o CARD_DB inteiro em alguns lugares (sugestões de troca, metas do Montar). Nesses, a porta entrega um resumo pré-calculado (pedaço próprio) em vez do banco inteiro — mapear no passo 2.
