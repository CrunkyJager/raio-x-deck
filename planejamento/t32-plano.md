# T32 — marcas novas por carta (BONESINGER, 04/12/2026)

Roadmap: simétrico (todos ganham), trava (e quem sofre mais), goad, aleatório, troca de controle. Sem isso não há
peso para group hug, stax e caos (T27 parte 2 precisa delas). O roadmap ainda diz "converte.py/Forge": **não vale
mais**. As marcas saem do banco próprio (`banco/cartas/*.json`, tipos em `src/tipos/carta.ts`) e entram no `Perfil`
de `src/analise/banco.ts` (`perfilBanco`), com casos no Vitest (`banco.test.ts`).

## Decisão: marca é DERIVADA do dado, não etiqueta escrita à mão
O banco já descreve o efeito com `op`/`modo`/`quem`/`deQuem`. Uma etiqueta à mão (`"marcas":["stax"]`) duplicaria
o que a carta já diz e ficaria velha numa errata. Então `perfilBanco` lê a estrutura e devolve as marcas. Campo novo
no esquema só quando a carta tem algo que a estrutura não diz (ex.: "one spell each turn" de Rule of Law).

## Pedaço 1: o que o banco já tem (contagem em 3.649 cartas, script em scratchpad)
| Marca | Como reconhece no dado | Cartas hoje | Exemplos |
|---|---|---|---|
| **goad** | `op:'incitar'`, est `modo:'incitado'`/`'deveAtacar'` | 16 | Disrupt Decorum, Kardur, Grenzo, Bident of Thassa, Illusionist's Gambit |
| **troca de controle** | `op:'ganharControle'` (temporário = dentro de `efeitoTemporario`/"até o fim do turno"; troca = os dois lados) | 21 | Insurrection, Dack Fayden, Hellkite Tyrant, Captivating Vampire, Expropriate |
| **aleatório** | `dado`, `aleatorio` (descarte/modo/ordem ao acaso), cavar revelando o topo de outro (Chaos Warp) | 34 | Ancient Copper Dragon, Calix, Deadbridge Chant, Empty the Laboratory |
| **simétrico** | efeito com `quem:'cadaJogador'`, ou gatilho `deQuem/jog:'cadaJogador'` com `quem:'doEvento'` | ~75 | comprar 28 (Howling Mine, Kami of the Crescent Moon, Dictate of Kruphix), descartar 13 (Wheel of Fortune), sacrificar 14 (Fleshbag Marauder, Blasphemous Edict, Living Death), moer 7, dano 4 (Pyrohemia) |
| **trava** | est `modo` em naoPodeConjurar, aumentaCusto, ataqueCusta, bloqueioCusta, naoPodeAtivar, naoPodeAtacar, maxAtacantes, naoGanhaVida, naoDispara, custoProibido, oponentesNaoProcuram | ~60 | Ghostly Prison, Propaganda, Drannith Magistrate, Grand Abolisher, Aura of Silence, Silent Arbiter, Elesh Norn MoM |

Cuidado (vira caso negativo no Vitest): `maoMax` em você (Reliquary Tower, 20 cartas) **não é trava**; restrição
na própria carta (Topiary Stomper "não ataca até…") **não é trava**; edito só nos oponentes não é simétrico.

### Cartas-chave que FALTAM no banco (sem elas não há group hug/stax/caos de verdade)
Stax: Rule of Law, Sphere of Resistance, Winter Orb, Static Orb, Stranglehold, Collector Ouphe, Cursed Torpor/Torpor Orb,
Hushbringer, Null Rod, Armageddon, Vow of Duty. Group hug: Kynaios and Tiro, Phelddagrif, Minds Aglow, Veteran Explorer,
Zedruu, Coercive Portal, Council's Judgment. Caos/controle: Possibility Storm, Grip of Chaos, Scrambleverse, Warp World,
Threaten, Act of Treason, Bazaar Trader, Humble Defector, Gilded Drake, Vedalken Plotter, Evil Twin.
→ Pedaço 2 escreve estas (~32) no formato normal (`banco/testes/t32-*.json`, `fila.py`/`oraculo.py`), com campo novo no
esquema só se precisar (limite de mágicas por turno; terreno não desvira em todos).

## Onde a análise usa
1. `src/analise/banco.ts` — `Perfil.marcas = { goad, controle: ''|'temporario'|'permanente'|'troca', aleatorio, simetrico: string[] (ops), trava: { modos: string[], quem: 'oponentes'|'todos' } }`.
2. `src/analise/planos.ts` — `GOAD_RX` (regex no inglês) passa a ser reserva: `detecta` do goad olha `marcas.goad` do comandante. Os planos novos da T27 (group hug, stax, caos) detectam por marca: group hug = simétrico positivo (comprar/mana/ficha/terreno); stax = trava em todos/oponentes; caos = aleatório + troca de controle.
3. `src/analise/efeitos.ts` — `efetividade`, linha 162 (`P.goad && /\bgoad|…/`): troca a regex pela marca. Trava ganha nota por **quem sofre mais**: compara o alvo da trava com o `perfilDeck` do próprio deck (Aura of Silence num deck de artefatos sofre; Ghostly Prison num deck que não ataca não sofre; edito simétrico num deck de fichas sai na frente). Simétrico positivo vale menos fora de group hug (dá a 3 oponentes); simétrico negativo (Wheel, Living Death) vale pela vantagem relativa.
4. `src/analise/trocas.ts` — o "por quê" da troca cita a marca ("dá carta a todos", "trava você também").
5. Tela: etiqueta da marca no detalhe da carta (Svelte), sem tela nova.

## Pedaços
| # | O quê | Validação |
|---|---|---|
| 1 | este plano | — |
| 2 | `Perfil.marcas` em banco.ts + casos Vitest (positivo e negativo de cada marca, inclusive Reliquary Tower/Topiary Stomper) | `raiox-pesado npx vitest run src/analise/banco.test.ts`; nada muda na nota ainda |
| 3 | escrever as ~32 cartas que faltam (stax/hug/caos) + o que o esquema precisar | testes do banco (`banco/valida.py`), motor-cobertura das novas |
| 4 | goad e troca de controle no `efetividade` e em `planos.ts` (regex vira reserva) | raiox-testes = base; foto da análise (snapshot) só muda onde a marca mudou |
| 5 | trava com "quem sofre mais" + simétrico (positivo/negativo) no `efetividade` | raiox-testes; banco de 30 no GitHub antes × depois |
| 6 | aleatório; etiqueta na tela; trocas.ts; NOTAS/CHANGELOG | raiox-testes; RAIOX_V se mexeu no site |

Peso inicial de cada marca: pequeno (±0,5 a ±1,5, na faixa do goad de hoje, `v += 1.5`) e só fora dos 4 exemplos;
quem decide é o banco de 30 (regra do projeto).

## Andamento
- Pedaço 1 (04/12): este levantamento.
- Pedaço 2 (04/12): `Perfil.marcas` em `banco.ts` (`marcasDe`) + 7 casos em `banco.test.ts`. Hoje no banco: goad 7, controle 21, aleatório 7, simétrico 63, trava 36 (28 só oponentes, 8 todos). Ajustes do despejo: `naoPodeBloquear` é evasão (não trava); `maoMax` sem número tira o limite (Folio); `bloqueioCusta` pega quem bloqueia as suas (Archangel of Tithes); `incitado` em Aura/equipamento é goad (Ghoulish Impetus). Nota ainda não muda: raiox-testes = base (10,5/36,0/17,5/36,0, erros 0), Vitest 1107/1.
- Pedaço 3 (04/12): 29 cartas novas (`banco/testes/t32-marcas.json`): stax (Rule of Law, Sphere, Winter/Static Orb, Stranglehold, Collector Ouphe, Null Rod, Cursed Totem, Torpor Orb, Hushbringer, Armageddon, Vow of Duty), group hug (Kynaios and Tiro, Phelddagrif, Minds Aglow, Veteran Explorer, Zedruu, Coercive Portal, Council's Judgment), caos/controle (Possibility Storm, Grip of Chaos, Scrambleverse, Warp World, Threaten, Act of Treason, Bazaar Trader, Humble Defector, Gilded Drake, Vedalken Plotter). Evil Twin ficou de fora (não é caos). Esquema: modo novo `maxDesvirar` (Orbs; motor ainda não faz → `falta`). Marca de controle separa `doa` (Zedruu) e `troca` (Gilded Drake, Oko). Possibility Storm, Grip of Chaos e Warp World são só `falta` → sem marca pelo dado (a reserva por regex cobre até o motor saber). raiox-testes = base; lacunas 479 → 494.
- Pedaço 4 (04/12): `stax` e `politics` saem de SEMPRE_RESERVA: para carta do banco vêm das marcas (trava → stax; goad ou doar controle → política); regex só para carta fora do banco ou com `falta`. Goad no `valorPlano` (efeitos.ts) e no `detecta` do plano goad (planos.ts) pela marca (`marcasBanco`). Foto da análise: só Ms. Bumbleflower muda (Propaganda agora conta como travar e fica; sai Scrawling Crawler). raiox-testes = base. Troca de controle ainda sem peso próprio (vai com simétrico no pedaço 5).
- Pedaço 5 (04/12): `marcasNoPlano` no `valorPlano` (efeitos.ts), ±0,5 cada: trava só nos oponentes +0,5; trava em todos pesa quem sofre mais (`sofreTrava`: ataque × plano de ataque; tipo travado × fatia do seu deck, ex. Null Rod num deck de artefatos); simétrico que dá (compra/mana/ficha) −0,5 "dá também a cada oponente", +0,5 se o comandante pune a compra do oponente (Nekusar, Xyris: marca `puneCompra`) ou já dá aos oponentes (Bumbleflower: `daOponente`) ou o plano é goad; simétrico que tira (sacrificar/destruir/exilar) +0,5 com fichas, −0,5 com criatura de verdade; roubo temporário +0,5 no plano de ataque. Conferido nos 34 decks (52 cartas pesadas, lista no scratchpad): o primeiro corte penalizava Howling Mine no Nekusar — consertado com `puneCompra`. Foto da análise igual (só as 3 primeiras trocas); raiox-testes = base. Banco de 30 no GitHub disparado no ramo.
- Pedaço 6 (04/12): etiquetas das marcas na janela da carta (`nomesMarcas` → `R.marcasNomes`, Janelas.svelte); o "por quê" das trocas já cita as marcas pelo `valorPlano.why` (whyCut). Aleatório só vira etiqueta (peso vem com o plano caos da T27). NOTAS.md em dia; RAIOX_V fica para a junção. raiox-testes = base, Vitest 1110/1.
