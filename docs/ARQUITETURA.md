# Arquitetura

Site estático (GitHub Pages), feito com Vite + TypeScript + Svelte 5. Tudo roda no navegador; não há servidor próprio. A única nuvem é o Firebase (login, Meus decks, reportes).

```
lista do jogador ──► src/analise ──► funções, pesos, plano, trocas (sai → entra)
                         │
       db/ (pedaços) ◄───┘  carregados por src/dados/porta.ts
                         │
                         ▼
                    src/mesa ──Worker──► src/motor + banco/cartas ──► partida simulada / ao vivo
```

## Partes
| Parte | Onde | O que faz |
|---|---|---|
| Dados das cartas | `cards-db.js`, `papeis-ia.js`, `sinergia-db.js`, `precos-myp.js` → `db/` | O `ferramentas/db/pedacos.mjs` (roda antes do dev/build) quebra os dados em `db/indice.json` + um pedaço por cor. A página baixa só o índice e as cores do deck (1ª tela < 1 MB). |
| Porta dos dados | `src/dados/porta.ts` | Único lugar que lê os dados; as telas nunca leem global direto. |
| Análise | `src/analise/` | Lê a lista (Moxfield, Archidekt, LigaMagic, MTGO), calcula funções, curva, mana, temas, plano, bracket, preço e as trocas. Cálculo sem DOM (`analisa.ts`, `efeitos.ts`, `trocas.ts`…); `analise.ts` é só a tela. |
| Banco de cartas | `banco/cartas/*.json`, `banco/esquema.json` | Cada carta escrita por nós a partir do texto Oracle (Scryfall). Carta é dado, não código. |
| Motor | `src/motor/` | Regras completas do Magic. Um executor só; toda escolha vira pergunta para um agente (IA ou jogador). Peça desconhecida → a carta não é oferecida. Mapa em `src/motor/MAPA.md`. |
| Agentes | `src/motor/agentes.ts`, `src/motor/ia/` | Robô básico e a IA (padrão dos oponentes na Mesa ao vivo desde a v0.174.0). |
| Mesa | `src/mesa/`, `src/telas/mesa/` | Mesa simulada (muitas partidas para medir o deck) e ao vivo (você joga). O motor roda num Worker; `mesa.svelte.ts` guarda o estado e as telas só desenham. |
| X1 online | Mesa ao vivo | Dois PCs rodam o mesmo motor com a mesma semente; só as escolhas andam pela rede (PeerJS). |
| Conta e Meus decks | `src/conta/` | Firebase Auth + Firestore (`usuarios/<uid>/decks`); regras em `firestore.rules`. |
| Reportar problema | `src/reportar.ts` | Grava no Firestore (`reportes`); `ferramentas/reportes.mjs` lê. |
| Montar | `src/montar/`, `src/telas/montar/` | Construtor de deck com metas pelos decks médios. |

## Testes e CI
- `npm test` (Vitest: casos de regra do motor, fuzz, cálculo da análise), `npm run check` (tipos).
- `ferramentas/ci/verifica.py` compara com `ferramentas/ci/base.json`: 200 partidas com o robô básico, 20 com a IA, modo jogável, régua de lacunas, carga da 1ª tela, velocidade. Roda no GitHub a cada push (`.github/workflows/testes-e-site.yml`), que também publica o site.
- Banco de 30 decks do EDHREC (`ferramentas/calibra/`, workflow `banco-30.yml`): prova de que os pesos acertam. Pesado: por botão e aos domingos.
