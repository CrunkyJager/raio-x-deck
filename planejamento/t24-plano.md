# T24 — aposentar o motor velho (BONESINGER, 04/12/2026)

## Pedaço 1: quem ainda usa cada arquivo velho (git grep, ramo t24-migracao = v0.174.0)
| Arquivo | Estado | Quem ainda cita |
|---|---|---|
| `motor/engine.js` | **já apagado** (T49 passo 4, v0.81.0, 30/11) | só comentários: `src/main.ts:4`, `src/mesa/modelo.ts`, `simulada.ts`, `arena.ts`, `worker.ts`, `simulada.test.ts` ("porte de…", "mesmo formato do…") |
| `motor/mesa.js` | **já apagado** (idem) | só comentários (idem) |
| `forge-motor.js` | **já apagado** (idem) | só docs: `planejamento/motor.md`, `t49-plano.md` |
| `ferramentas/lacunas.js` | **já apagado**; a régua é `ferramentas/lacunas.mjs` (motor novo) | `lacunas.mjs:2` (comentário), `linha-base.md:8` (histórico) |
| `oponentes-edhrec.js` | **no ar** | `index.html:1114` (script), `src/dados/porta.ts:22` (`oponentesEdhrec`), `src/mesa/mesa.svelte.ts:144` (30 decks "extra", desmarcados por padrão na Mesa) |

Resto do escopo, conferido:
- **Banco de 30** (`ferramentas/calibra/banco_mesa.py`): roda a Mesa do site, que desde a v0.81.0 é o motor novo (`src/mesa/worker.ts`). Nada a migrar.
- **Análise da T09**: `worker.ts` tipo `analisar` → `analisarParaTela` (motor novo). Nada a migrar.
- **Motor novo padrão**: já é o único (não há chave "beta" nem motor velho no site).

## Pedaço 2: migrar (o que falta de verdade)
1. **Decks de oponente próprios.** Ferramenta `ferramentas/oponentes.mjs` monta um deck para cada um dos 30 comandantes de hoje (nome + tema são fato, não lista do EDHREC) só com dado público (Scryfall, `cards-db.js`) e os pesos do próprio Raio-X (`efetividade`/plano): terrenos pela fórmula, cotas de ramp/compra/remoção/proteção e o resto pelo plano. Saída `oponentes.js` (`window.OPONENTES`), fonte "deck do Raio-X". Mesmo papel de hoje: extras, desmarcados por padrão.
2. Trocar `oponentesEdhrec` → `oponentes` em `porta.ts`, `mesa.svelte.ts` e `index.html` (`?v=`/`RAIOX_V`).
3. Comentários que dizem que o motor velho "continua" (`src/main.ts:4`, `lacunas.mjs:2`) e `planejamento/motor.md` §1 marcados como histórico.

## Pedaço 3: apagar
- `oponentes-edhrec.js` sai do repositório (`git rm`). Conferir `git grep OPONENTES_EDHREC` = 0.
- Testes: `raiox-testes` igual à base (os 30 extras não entram na Mesa padrão nem no partida.mjs, então a base não muda); Vitest igual.

## Fica de fora (anotado, decisão segura)
- `exemplos.js` (4 decks médios do EDHREC: Stangg/Krenko/Lathril/Edgar) é régua de todos os testes e o padrão da Mesa: trocar mudaria toda a base. Não está no escopo da T24; fica como pendência (licencas.md já aponta o risco).
- `ferramentas/calibra/banco.json` (30 decks médios do EDHREC) é calibração offline, permitido em `decisoes.md` §3.

## Andamento
- Pedaço 1 (04/12 08h05): este levantamento.
- Pedaço 2 (04/12): `ferramentas/oponentes.mjs` + `oponentes.js`; `porta.oponentes()`; Mesa com fonte "deck montado pelo Raio-X", id `rx:` (escolha salva `ed:` migra sozinha); comentários e docs (motor.md, decisoes.md, licencas.md, NOTAS.md). Parceiros ("Frodo // Sam") viram dois comandantes.
- Pedaço 3 (04/12): `oponentes-edhrec.js` apagado. raiox-testes = base (10,5/36,0/17,5/36,0 t9,7, erros 0; lacunas 485; Vitest 1094/1; carga 0,93 MB). Voja/Teysa/Omnath novos × 3 exemplos, 5 partidas cada: erros 0. Banco de 30 não rodado: a Mesa padrão (sem escolha salva, como no banco_mesa.py) usa só os exemplos; os 30 são extras desmarcados, então é igual por construção.
