# Linha de base do plano (T29, 2026-12-10)

Gabarito: `planos.json` (T05 23/11/2026 (21 duvidosos revisados pelo Felipe)), 109 comandantes.
Sistema medido: o catálogo de planos (`src/analise/planos.ts`, `peloComandante` de cada plano, via `planoDe`), **só o comandante** (sem as 99, sem ideia escrita).
Rodar de novo: `node ferramentas/gabarito/mede.js`. O CI (`ferramentas/ci/verifica.py`) trava se exato, previsto no gabarito ou gabarito nos palpites cair abaixo de `ferramentas/ci/base.json`.

## Resultado
| Medida | Acerto |
|---|---|
| Principal exato | **67/109 (61,5%)** |
| Principal previsto está no gabarito (principal ou secundário) | 75/109 (68,8%) |
| Principal do gabarito aparece entre os planos ligados | 77/109 (70,6%) |
| Sem plano nenhum | 22/109 |
| Planos ligados que não estão no gabarito (falsos, soma) | 32 |

## Como se lê
Cada número do gabarito (planos.md v3) vira o plano do catálogo de mesmo nome. O principal previsto é o primeiro plano ligado pela ordem do site (`compararPlanos`: peso na mistura; no empate, o plano que menos comandantes ligam, tabela de `ferramentas/planos-raridade.mjs`); a tribo não conta (não é plano do gabarito).

## Por plano
"Achou" = o plano principal do gabarito está entre os ligados; "falsos" = vezes que o plano liga num comandante cujo gabarito não o tem.

| Plano (gabarito) | k | Comandantes (principal) | Exato | Achou | Falsos |
|---|---|---|---|---|---|
| 8 Trapaça de custo (cheat) | `trapaca` | 5 | 1 | 1 | 2 |
| 15 Enchantress / artefatos (valor por tipo) | `enchant` | 5 | 3 | 4 | 1 |
| 4 Criaturas grandes (stompy) | `grande` | 4 | 2 | 3 | 2 |
| 10 Dreno / group slug | `dreno` | 4 | 2 | 2 | 2 |
| 13 Terrenos do cemitério (lands) | `terrcemit` | 4 | 3 | 3 | 1 |
| 9 Aristocratas | `aristo` | 4 | 3 | 4 | 0 |
| 14 Blink / ETB | `blink` | 4 | 2 | 2 | 0 |
| 22 Mill (oponentes) | `mill` | 4 | 4 | 4 | 0 |
| 28 Punir mão (wheel/descarte) | `mao` | 4 | 3 | 3 | 0 |
| 29 Goad / política | `goad` | 4 | 2 | 2 | 0 |
| 31 Group hug | `hug` | 4 | 4 | 4 | 0 |
| 34 Combo infinito | `combo` | 4 | 1 | 1 | 0 |
| 3 Aggro | `ataque` | 3 | 1 | 3 | 4 |
| 16 Spellslinger | `spells` | 3 | 2 | 2 | 3 |
| 17 Storm / turno explosivo | `storm` | 3 | 3 | 3 | 3 |
| 12 Landfall | `landfall` | 3 | 3 | 3 | 2 |
| 1 Voltron | `voltron` | 3 | 2 | 3 | 1 |
| 21 Valor do cemitério (self-mill) | `cemit` | 3 | 2 | 3 | 1 |
| 23 Controle (draw-go) | `controle` | 3 | 1 | 1 | 1 |
| 33 Superamigos (planeswalkers) | `pw` | 3 | 1 | 1 | 1 |
| 5 Veneno (infect/toxic) | `veneno` | 3 | 3 | 3 | 0 |
| 6 Combate extra | `combates` | 3 | 2 | 2 | 0 |
| 7 Tempo / devolver | `tempo` | 3 | 2 | 2 | 0 |
| 19 Fireball / mágica X | `fireball` | 3 | 1 | 3 | 0 |
| 20 Reanimador | `reanimar` | 3 | 1 | 2 | 0 |
| 35 Vitória alternativa | `altwin` | 3 | 2 | 2 | 0 |
| 27 Roubo (theft) | `roubo` | 2 | 1 | 1 | 3 |
| 2 Ir largo (go-wide) | `largo` | 2 | 2 | 2 | 2 |
| 24 Limpa e reconstrói | `limpa` | 2 | 2 | 2 | 1 |
| 30 Pillow fort | `fort` | 2 | 0 | 0 | 1 |
| 11 Ganho de vida que vira dano | `vida` | 2 | 2 | 2 | 0 |
| 18 Turnos extras | `turnos` | 2 | 0 | 0 | 0 |
| 26 Destruição de terrenos (MLD) | `mld` | 2 | 1 | 1 | 0 |
| 36 Toolbox / cadeia de tutor | `toolbox` | 1 | 1 | 1 | 1 |
| 25 Stax / trava | `stax` | 1 | 1 | 1 | 0 |
| 32 Caos | `caos` | 1 | 1 | 1 | 0 |

## Erros mais comuns (gabarito → previsto)
| Par | Vezes |
|---|---|
| 8 Trapaça de custo (cheat) → (sem palpite) | 4 |
| 10 Dreno / group slug → (sem palpite) | 2 |
| 19 Fireball / mágica X → 17 Storm / turno explosivo | 2 |
| 30 Pillow fort → (sem palpite) | 2 |
| 33 Superamigos (planeswalkers) → (sem palpite) | 2 |
| 34 Combo infinito → (sem palpite) | 2 |
| 1 Voltron → 30 Pillow fort | 1 |
| 3 Aggro → 15 Enchantress / artefatos (valor por tipo) | 1 |
| 3 Aggro → 8 Trapaça de custo (cheat) | 1 |
| 4 Criaturas grandes (stompy) → 8 Trapaça de custo (cheat) | 1 |
| 4 Criaturas grandes (stompy) → (sem palpite) | 1 |
| 6 Combate extra → (sem palpite) | 1 |
| 7 Tempo / devolver → 3 Aggro | 1 |
| 9 Aristocratas → 20 Reanimador | 1 |
| 13 Terrenos do cemitério (lands) → 15 Enchantress / artefatos (valor por tipo) | 1 |
