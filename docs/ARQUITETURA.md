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
| Reportar problema e "Isso está errado?" | `src/reportar.ts`, `src/telas/Reportar.svelte` | Grava no Firestore (`reportes`); `ferramentas/reportes.mjs` lê; `ferramentas/gabarito/triagem.mjs` separa as correções da análise (T35/T36). |
| Atualização semanal | `banco/ferramentas/semanal.py`, `.github/workflows/dados.yml` | Toda terça baixa o Scryfall e abre PR com cartas novas, erratas e sumidas (T34). |
| Montar | `src/montar/`, `src/telas/montar/` | Construtor de deck com metas pelos decks médios. |

## Caminho de uma análise
1. `src/telas/Lista.svelte`: a pessoa cola a lista → `pagina.raioX.run()` (API em `src/analise/analise.ts`).
2. `analisar` (`src/analise/analisa.ts`): lê a lista (`parseList` em `cartas.ts`), acha o comandante (`guessCommanders`) e monta a `Analise` (tipos em `src/analise/tipos.ts`).
3. Cada carta vira funções (`rolesOf` em `cartas.ts`) e marcas pelo banco próprio (`banco.ts`, lendo `banco/cartas/*.json`); regex no inglês só para carta sem arquivo.
4. Plano: `planoDe` (`efeitos.ts`) passa o comandante por cada entrada do catálogo `planos.ts` (`peloBanco`, reserva `peloComandante`) e mistura os planos com peso (T30). A ideia escrita pela pessoa manda no plano (T28).
5. Faixas de cada função (`faixas.ts`, mudam com o plano), efetividade e peso de cada carta (`efeitos.ts`) → trocas sai → entra (`trocas.ts`).
6. As telas (`src/telas/Resumo`, `Analise`, `Trocas`) só desenham; o cálculo não toca no DOM (testes em `src/analise/*.test.ts`).

## Onde mexer
| Quero… | Onde | Como provar |
|---|---|---|
| Corrigir o que uma carta faz | `banco/cartas/<nome>.json` (esquema em `banco/esquema.json`); o que o motor não sabe vai em `falta` | caso no Vitest; `node ferramentas/lacunas.mjs --confere` |
| Carta nova de coleção nova | fila de `planejamento/t34-semanal.md` (robô semanal, `.github/workflows/dados.yml`) → escrever o JSON | mesma coisa; `node ferramentas/sem-registro.mjs` |
| Ensinar uma regra ao motor | `src/motor/` (mapa em `src/motor/MAPA.md`) | caso em `src/motor/testes/casos.test.ts` pela regra oficial; partidas com 0 erros |
| Mudar faixa de função | `src/analise/faixas.ts` | `faixas.test.ts` + banco de 30 decks |
| Mudar peso / quem sai e quem entra | `efeitos.ts` (efetividade) e `trocas.ts` | `trocas.test.ts` + banco de 30 (`banco-30.yml`), nunca só os 4 exemplos |
| Correção que veio de quem usa | `node ferramentas/gabarito/triagem.mjs` (T36) | plano aprovado entra no gabarito e conta no `mede.js`; carta/troca vai para `planejamento/correcoes.md` |
| Tela | `src/telas/` (Svelte 5), dados só por `src/dados/porta.ts` | abrir no navegador e ler as strings; trocar `RAIOX_V` |

## Roteiro: quero adicionar um plano
1. Escreva o plano em `planejamento/planos.md` (como o deck ganha, o que quer, exemplos de comandante). Tema (de que peças o deck é feito) não é plano.
2. Ponha o plano no gabarito: número e nome em `ferramentas/gabarito/planos.json → planos`, e marque nele os comandantes que jogam esse plano.
3. Uma entrada no `PLANOS` de `src/analise/planos.ts`, nada espalhado em `if`:
   - `k`, `n`, `sinonimos` (o que a pessoa escreve na ideia), `edh`, `tipo: 'plano'`;
   - `peloBanco(b)`: o que procurar no comandante do banco (gatilhos, efeitos, marcas; leituras prontas em `planos-banco.ts`); `peloComandante` é só a reserva para comandante sem arquivo;
   - `pelasCartas`: pista que aparece no quadro (não liga o plano);
   - `quer`, `frase`, e `faixas` se o plano muda quantas cartas de cada função o deck pede;
   - `pesa`: quanto cada carta vale para o plano (alimenta as trocas).
   O comandante pede algo que o banco ainda não descreve? Marca nova por carta (T32) antes, não regex.
4. Caso no Vitest (`src/analise/planos-*.test.ts`) com um comandante do plano e um que não é.
5. `node ferramentas/gabarito/mede.js`: o acerto do gabarito não pode cair (base em `ferramentas/gabarito/linha-base.json`); depois o banco de 30 decks no CI.
6. Ramo → commit → quem coordena junta (`CONTRIBUINDO.md`).

## Testes e CI
- `npm test` (Vitest: casos de regra do motor, fuzz, cálculo da análise), `npm run check` (tipos).
- `ferramentas/ci/verifica.py` compara com `ferramentas/ci/base.json`: 200 partidas com o robô básico, 20 com a IA, modo jogável, régua de lacunas, carga da 1ª tela, velocidade. Roda no GitHub a cada push (`.github/workflows/testes-e-site.yml`), que também publica o site.
- Banco de 30 decks do EDHREC (`ferramentas/calibra/`, workflow `banco-30.yml`): prova de que os pesos acertam. Pesado: por botão e aos domingos.
