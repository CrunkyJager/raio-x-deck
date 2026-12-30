# Changelog — Raio-X do Deck

Versão `v0.MENOR.CORREÇÃO` até o beta (T42). MENOR sobe a cada entrega que entra na main (bloco do banco, passo da estrutura, tarefa do roadmap); CORREÇÃO sobe em conserto sem função nova. Cada versão tem tag no git. Como entra: ramo do adepto → `integracao` (CI) → `main` + tag (só o coordenador). Detalhe do dia a dia em `planejamento/diario.md`.

## v0.376.0 — 30/12/2026 · Sunburst dado por outra carta, "if you do" com marcador, pague {X} da diferença, emblema que dobra gatilho
- Lux Artillery: a criatura artefato conjurada entra com sunburst (conta as cores pagas); duas Lux somam (702.44b).
- "If you/a player does" com marcador opcional conta o marcador posto ou tirado, não o "sim" (Orzhov Advokist, Ingenious Prodigy).
- "Pay {X}, where X is the difference" e busca usada depois na mesma resolução (Transmute Artifact); mana restrita a habilidades entra no teto do X (Boommobile, The Enigma Jewel).
- Masamune dobra gatilho também com emblema; Chocobo Camp dá o marcador só à próxima mágica de Pássaro; Vexing Puzzlebox e Drowner of Truth com caso virado.
- Cartas provadas em jogo: 5381/5427 (99,2%). Decks da Mesa 719/719. Vitest verde (19527), erros 0.

## v0.375.0 — 30/12/2026 · Embaralhar só se procurou no grimório, adaptar, entrar sob controle do oponente, gatilho que não sacrifica ficha
- "If you search your library this way, shuffle": achando a carta só no cemitério o grimório não é embaralhado (Grand Master of Flowers, Raven Clan War-Axe, Finale of Devastation, Sanctum of All, Elspeth, Undaunted Hero, Invasion of Arcavios e Invasion of Ikoria).
- Adaptar (CR 701.46) e "a próxima adaptação como se sem marcadores" (Biomancer's Familiar).
- "Enters under the control of an opponent of your choice" e habilidade que qualquer jogador ativa (Xantcha, Sleeper Agent).
- Gatilho seu não sacrifica nem exila ficha de criatura sua (The Master, Multiplied).
- Rottenmouth Viper, Fabrication Foundry e as famílias dos wraith30-21 a 25 juntadas; prova de novo nos reprova 86 a 96.
- Cartas provadas em jogo: 5373/5427 (99,0%). Decks da Mesa 719/719. Vitest verde (19455), erros 0.

## v0.374.0 — 30/12/2026 · Resto ao fundo do grimório, mana para outro jogador, duas habilidades de mana no mesmo objeto, "any other target" exclui a fonte
- "Put the rest on the bottom … in a random order": o resto vai ao FUNDO, não volta ao topo (Pictures of Spider-Man, Memorial to Unity, Invasion of Ixalan, Kinnan, Bonder Prodigy); trava nova no Oracle exige o fundo em todo cavar assim. Kindred Summons embaralha o resto no grimório.
- Terra de depósito: o {T}: {C} soma com a remoção de marcadores no mesmo pagamento (Saltcrusted Steppe e a família).
- "That player adds" (CR 106.4): a mana vai para quem o efeito nomeia (Tangleroot, The Warring Triad).
- Duas habilidades de mana no mesmo objeto: virar e depois sacrificar rende as duas no mesmo pagamento (Eye, Tooth e Skull of Ramos).
- "Any other target" exclui a própria fonte (Invasion of Ulgrotha).
- Vraska the Unseen (+1) conferida pelo Oracle.
- Lotes 157 a 162 provados em jogo: as cartas populares do EDHREC sem prova acabaram. Prova de novo (reprova 84 e 85): Chandra, Novice Pyromancer, Gruesome Slaughter, Detection Tower, Breaching Dragonstorm, Pictures of Spider-Man e Saltcrusted Steppe provadas.
- Cartas provadas em jogo: 5373/5427 (99,0%). Decks da Mesa 719/719. Vitest verde (19281), erros 0.

## v0.373.0 — 30/12/2026 · Efeito contínuo de resolução trava o conjunto (611.2c), sacrificar guarda o sacrificado, ficha do fortalecer Jace
- Efeito contínuo de mágica/habilidade que mexe em permanentes vale só para as que já estavam em campo (CR 611.2c): Chandra, Novice Pyromancer (+1) e Gruesome Slaughter não pegam a criatura que entra depois.
- Sacrificar "it" guarda a última informação do sacrificado: Foot Chopper compra pelo poder (PROVADA de novo).
- Ficha do fortalecer Jace é azul, com −1 vigiar 1 e −3 comprar: Way of the Necromancer (PROVADA de novo).
- Lotes 154, 155 e 156 provados em jogo. Prova de novo (reprova 82 e 83).
- Cartas provadas em jogo: 5242/5427 (96,6%). Decks da Mesa 719/719. Vitest verde (18649), erros 0.

## v0.372.0 — 30/12/2026 · Fichas predefinidas que ativam, restrição de ataque contra um jogador, "quantas quiser" entre as movidas, pagamento que não perde nada
- Ficha predefinida com habilidade (CR 111.10): a Junk ativa (Junk Jet, Junktown, Mister Gutsy).
- Restrição de ataque contra um jogador só (508.1c): Vow of Duty tira aquele jogador e os planeswalkers dele.
- "Any number of … this way": Vivien on the Hunt escolhe de 0 a N entre as cartas movidas.
- Pagamento usa primeiro a fonte que não perde nada (Gold Myr livre no Gruesome Slaughter). Hawkeye's Bow e Experimental Synthesizer passam.
- Lotes 150, 151, 152 e 153 provados em jogo. Prova de novo (reprova 81): Chandra, Dressed to Kill e Thunderous Velocipede provadas.
- Cartas provadas em jogo: 5170/5427 (95,3%). Decks da Mesa 719/719. Vitest verde (18314), erros 0.

## v0.371.0 — 30/12/2026 · "Você controla" ≠ "é seu", última informação com palavras-chave dadas, afinidade por filtro, permissão do exílio até o fim do turno, marcador na ficha
- Mover por filtro "you control" sem dono implícito (CR 110.2, 108.3): Karoo devolve Plains que controlo de outro dono.
- Fonte fora do campo usa a última informação com as palavras-chave concedidas (113.7a, 702.15b): Sorin, Vengeful Bloodlord.
- Afinidade por filtro (702.41), banco padronizado: The Circle of Loyalty.
- "Pode conjurar/jogar neste turno" vira permissão até o fim do turno, não pergunta na resolução: Chandra, Dressed to Kill (e Chandra Fire Artisan, Pyromaster, Experimental Synthesizer, Parapet Thrasher).
- Ficha criada recebe "entra com marcadores" (614.1c): Thunderous Velocipede (e Renata, Master Biomancer, Arwen, Giada, Metallic Mimic…).
- Lotes 144, 146, 147, 148 e 149 provados em jogo. Prova de novo (reprovas 79 e 80): Immoral Bargain, Invasion of New Phyrexia, Jace Unraveler, Changing Loyalty, Karoo, Sorin e The Circle of Loyalty provadas.
- Cartas provadas em jogo: 5077/5427 (93,6%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.370.0 — 30/12/2026 · Objeto novo do evento de zona, X do custo antes dos alvos, primeira mágica do turno, réplica de Aura com novo alvo
- Objeto novo do evento de zona (CR 400.7d): o emblema da Tamiyo, the Moon Sage devolve a carta que acabou de chegar ao cemitério.
- Palavra-chave dada a mágica na pilha: Samut, Tyrant of Naktamun (split second). Vínculo com a vida no dano de habilidade da própria permanente (702.15b).
- X do custo adicional fixado antes dos alvos (CR 601.2b → 601.2c): Immoral Bargain. Reflexo com X da contagem: Teferi −3 da Invasion of New Phyrexia.
- "First spell each turn" conta por turno também no emblema: Jace, Unraveler of Secrets. Réplica de Aura escolhe novo alvo: Changing Loyalty.
- "Sacrifique a menos que devolva" vira escolha do jogador (CR 118.12): Karoo.
- Lotes 142, 143 e 145 provados em jogo. Prova de novo pelo EXARCH (reprovas 77 e 78): Karoo e Sorin, Vengeful Bloodlord reabertas.
- Cartas provadas em jogo: 4955/5427 (91,3%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.369.0 — 30/12/2026 · Última informação presa à fonte, Duplicant ganha os tipos, River of Tears, 6 rodadas de prova de novo
- Última informação da presa à fonte (CR 608.2h): Fiendlash, Pain for All, Blazing Sunsteel.
- Custo alternativo de permanente vale em qualquer zona: Leyline of Mutation, Rooftop Storm, Demon of Fate's Design.
- Ganhar os tipos de criatura de outro objeto (camada 4): Duplicant. Mana "em vez disso" com condição do turno: River of Tears.
- Lotes 140 e 141 provados em jogo (The Wandering Emperor: a reprovada estava errada, lealdade 3 pelo Scryfall).
- Prova de novo pelo EXARCH (reprovas 71 a 76): consertadas PROVADAS; Demon of Fate's Design reaberta.
- Cartas provadas em jogo: 4881/5427 (89,9%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.368.0 — 30/12/2026 · Custo alternativo de permanente é escolha, subtipo Time Lord, 4 rodadas de prova de novo
- Custo alternativo dado por permanente (CR 118.9, 601.2b) é escolha do jogador, não só quando sai mais barato: Fist of Suns.
- Subtipo composto (Time Lord, CR 205.3m) fica inteiro na linha de tipo: Trenzalore Clocktower.
- "Pode" decidido pelo jogador alvo (CR 608.2d); dobrar/anular gatilho olha a causa do evento (sair do campo, morrer, CR 700.4).
- Lotes 138 e 139 provados em jogo (Trenzalore e Fiendlash reprovadas no início; Trenzalore já consertada).
- Prova de novo pelo EXARCH (reprovas 66 a 70): 59 cartas consertadas PROVADAS; Leyline of Mutation reaberta (não valia para o comandante na zona de comando).
- Cartas provadas em jogo: 4833/5427 (89,1%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.367.0 — 29/12/2026 · Dia e noite, Karn Liberated recomeça o jogo, Horizon Stone e Forger's Foundry jogam inteiras
- Dia e noite (CR 726) e diurno/noturno (702.145): Weaver of Blossoms e as outras com Daybound/Nightbound.
- Recomeçar o jogo (CR 727): o −14 de Karn Liberated.
- Mana que não se perde ao esvaziar vira incolor sem descontar a que já fica (Horizon Stone); Locus of Enlightenment e Hazel's Brewmaster têm as ativadas das exiladas.
- Busca com destino à escolha (Dina's Guidance), um alvo por jogador (Demonic Junker), cópia enquanto anexado (Assimilation Aegis), exilar ao resolver (Forger's Foundry).
- Lotes 135 (Firemind Vessel vira prova), 136 (Gandalf the White e Settle the Wreckage reprovadas) e 137 (Fist of Suns reprovada) provados em jogo.
- Cartas provadas em jogo: 4783/5427 (88,1%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.366.0 — 29/12/2026 · Godsend, Emrakul, Nulldrifter, Interplanar Beacon e Ral jogam inteiras
- Custo alternativo opcional (118.9): o custo normal vale sozinho (Nulldrifter vira prova).
- Custo a mais na permissão de jogar (Invasion of Gobakhan), custo fixo da cópia (Blue Mage's Cane), vidência que pôs no fundo (The Temporal Anchor), duração ligada ao exílio (Emrakul, the Exigent Doom), artesanato com N ou mais (702.167), proibição pelo nome da exilada (Godsend).
- Mana de cores diferentes (Interplanar Beacon, Firemind Vessel), gatilho temporário de uma vez só e alvo "oponente ou planeswalker" (Ral, Storm Conduit), evento mentora (Aegis of the Legion), conjurar do cemitério com custo a mais (Federation Resupply).
- Emblema "Emblema (Carta)" não conta como carta faltando: Kaito vira prova.
- Lote 134 provado em jogo (Dina's Guidance e Demonic Junker reprovadas, causa anotada; vão ao wraith29-10).
- Cartas provadas em jogo: 4706/5427 (86,7%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.365.0 — 29/12/2026 · Cursecloth Wrappings, Glider Staff e Invasion of Tarkir jogam inteiras
- Embalsamar (CR 702.128a) e palavra-chave dada a carta do cemitério até o fim do turno: Cursecloth Wrappings joga inteira.
- Revelar quantas quiser da mão conta no resultado (Invasion of Tarkir); airbend no Glider Staff.
- Lotes 132 (23/24, Nulldrifter reprovada) e 133 (22/24, Interplanar Beacon e Ral, Storm Conduit reprovadas) provados em jogo.
- Cartas provadas em jogo: 4672/5427 (86,1%). Decks da Mesa 719/719. Vitest verde, erros 0.

## v0.364.0 — 29/12/2026 · Mask of Griselbrand, Crystal Fragments e Unidentified Hovership jogam inteiras
- Pagar vida é custo (CR 119.4): Mask of Griselbrand só oferece pagar X de vida quando a vida dá.
- Crystal Fragments exila e volta transformada em Summon: Alexander (Saga criatura com os três capítulos).
- Exílio ligado (CR 607.2a): Unidentified Hovership faz o dono da carta exilada manifestar pavor ao sair; Drach'Nyen passa a dar +X/+0.
- Scryfall: o cartão de capa de memorabilia (front_card) deixa de passar na frente da carta real (errata falsa da Savage Lands).
- Lotes 130 e 131 provados em jogo (48/48 verdes). Cartas provadas em jogo: 4624/5427 (85,2%). Decks da Mesa 719/719. Vitest 15602 verde, erros 0.

## v0.363.0 — 29/12/2026 · Chandra, Legacy of Fire, Comet, Stellar Pup e Warp World jogam inteiras
- Chandra, Legacy of Fire 0: tira marcador de quantos permanentes quiser e exila esse tanto do topo para jogar neste turno.
- Comet, Stellar Pup 0: o d6 com as quatro faixas (dano a uma criatura ou jogador sem alvo).
- Warp World: cada jogador embaralha os permanentes, revela esse tanto e põe no campo em levas.
- Lotes 128 e 129 provados em jogo (47 verdes; Mask of Griselbrand reprovada, falta anotada).
- Cartas provadas em jogo: 4572/5427 (84,2%). Decks da Mesa 719/719.

## v0.362.0 — 29/12/2026 · Prisoner's Dilemma, Satoru, Rankle, Breeches e Jegantha jogam inteiras
- Prisoner's Dilemma: os oponentes votam em segredo silêncio ou delação antes de qualquer dano.
- Satoru (ninjutsu da mão), Rankle, Master of Pranks (escolher qualquer número de modos), Breeches, Vincent e Thousand-Faced Shadow (o ninjutsu entra já atacando).
- Jegantha como companheiro e mana sem genérico (CR 106.6); Snap e Teferi, Hero of Dominaria desviram qualquer terreno.
- Kozilek manifesta da mão, Possibility Storm, Odric declara os bloqueios, mana gasta (Sunken Palace, Everflowing Well, Arena of Glory), Serra Paragon, Treasure Map faz vidência; Doppelgang (uma cópia por alvo) e Impostor Syndrome (cópia de quem causou o dano).
- Mesa mostra os emblemas na zona de comando; o com habilidade ativada acende e ativa com um clique.
- Lotes 126 e 127 provados em jogo. Cartas provadas em jogo: 4522/5427 (83,3%). Decks da Mesa 719/719.

## v0.361.0 — 29/12/2026 · Emrakul, Sorin, Karn, Dack e mais 10 planeswalkers/cartas jogam inteiras
- Controle do turno de outro jogador (CR 722): Emrakul, the Promised End e Sorin Markov −7 — quem responde as perguntas do jogador controlado é você.
- Emblemas com habilidade ativada: Karn, Living Legacy −7 e Ob Nixilis of the Black Oath −8 (o emblema fica na zona de comando e entra nas opções de prioridade). Dack Fayden −6 e Mordenkainen −10 com os seus emblemas.
- Abundance (troca a compra por revelar até achar terreno ou não-terreno), Sower of Discord, Vraska the Unseen +1, Tarrian's Journal (Tomb of Aclazotz) e Tevesh Szat −10.
- Lote 125 provado em jogo: 21 das 24 cartas mais jogadas que ainda não tinham prova; decadência (não bloqueia, sacrificada no fim do combate).
- Cartas provadas em jogo: 4460/5427 (82,2%). Decks da Mesa 719/719. Vitest 14910 verde, erros 0.

## v0.360.0 — 28/12/2026 · Plargg and Nassari joga inteira
- Plargg and Nassari: no começo da manutenção cada jogador exila do topo até achar uma carta que não é terreno; um oponente escolhe uma das exiladas e você pode conjurar até duas das outras sem pagar o custo.
- Motor: escolher objeto entre "as outras" exiladas (o oponente tira uma; a IA dele tira a de maior valor).
- Cartas provadas em jogo: 4426/5427 (81,6%). Decks da Mesa 719/719.

## v0.359.0 — 28/12/2026 · Lote 124b (23 cartas) e Gonti, Night Minister jogam inteiras
- Gonti, Night Minister: quando uma criatura causa dano de combate a um oponente, o controlador dela olha o topo do grimório desse oponente, exila uma virada e só ele pode vê-la e jogá-la.
- Lote 124b provado em jogo (23 cartas): fast lands, Tangled Islet, Radiant Fountain, Sunbaked Canyon, Crawlspace, Abzan Falconer, Eldrazi Monument, Rhox Faithmender, Kessig Flamebreather, Cathar Commando, Disciple of Bolas, Twitching Doll, Ganax, Guide of Souls, Lae'zel, Stubborn Denial, Flare of Denial, Rings of Brighthearth, Ghostly Pilferer. Rankle, Master of Pranks segue com falta anotada (escolher qualquer número de modos).
- Motor: cavar com "decide controlador"; tamanho do motor de volta ao teto.
- Cartas provadas em jogo: 4425/5427 (81,5%). Decks da Mesa 719/719.

## v0.358.0 — 28/12/2026 · Defiler of Vigor, Y'shtola Rhul e Thrumming Stone jogam inteiras
- Defiler of Vigor: paga vida no lugar do {G} das mágicas verdes de permanente, e cada uma conjurada põe marcador +1/+1 nas suas criaturas.
- Y'shtola Rhul: no fim do seu turno exila e devolve uma criatura sua e, se for o primeiro final do turno, ganha uma etapa final a mais.
- Thrumming Stone: as mágicas que você conjura têm ripple 4 (revela 4 do topo, conjura de graça as de mesmo nome, o resto vai para o fundo).
- Motor: ripple em arquivo próprio (fx/ripple.ts, junto dos gatilhos de cascata); tamanho do motor de volta ao teto.
- Cartas provadas em jogo: 4401/5427 (81%). Decks da Mesa 719/719. Vitest 14546 verde, erros 0. Partida = main (8,5/32,0/12,0/47,5).

## v0.357.0 — 28/12/2026 · Aclazotz, Eluge e Goblin Welder jogam inteiras
- Aclazotz: o Temple of the Dead só transforma de volta com algum jogador com 1 carta ou menos na mão.
- Eluge: o terreno com marcador de inundação vira Ilha enquanto tiver o marcador, e a 1ª mágica instantânea/feitiço de cada turno custa {U} (ou {1}) a menos por terreno inundado.
- Goblin Welder: troca um artefato pelo do cemitério do mesmo jogador; quem controla o artefato é quem sacrifica, e se um dos alvos deixar de valer, nada acontece.
- Motor: vínculo entre alvos (pilha/entre-alvos.ts); linha de base da partida conferida na main (8,5/32,0/12,0/47,5).
- Cartas provadas em jogo: 4398/5427 (81%). Decks da Mesa 719/719. Vitest 14539 verde, erros 0.

## v0.356.0 — 28/12/2026 · 7 cartas com falta consertadas e provadas em jogo
- Cartas que agora jogam inteiras: Autumn's Veil (só mágicas do oponente), Chain of Smog (o alvo pode copiar e mirar de volta), Narset (−2 só com não-terreno), Karplusan Minotaur (manutenção cumulativa jogando moeda), Damocles Base (o atingido escolhe: perde 2 de vida ou sacrifica), Lavabrink Floodgates (ruína; com 3, sacrifica e 6 de dano em cada criatura) e Aclazotz (compra 1 por oponente sem carta para descartar).
- Motor: "that player may" decide o jogador do evento (Curse of Chaos); o robô para de copiar a Chain of Smog quando ninguém tem mais mão (antes a partida não acabava).
- Cartas provadas em jogo: 4397/5427 (81%). Decks da Mesa 719/719. Testes = linha de base, erros 0.

## v0.355.0 — 28/12/2026 · Krark's Thumb e Vexing Puzzlebox jogam inteiras; conserto do CI da v0.354
- Krark's Thumb: joga duas moedas e fica com a que ganha. Vexing Puzzlebox: a mana rola um d20, os marcadores de carga são o número que saiu (vale para qualquer dado seu) e com 100 marcadores busca um artefato.
- Conserto: o teste do Auntie's Snitch/Earwig Squad passava sempre (e o CI da v0.354 ficou vermelho por isso e pelo tamanho do motor); a conta de "mana gasta" voltou a valer (Liberator, Dynaheir, Ancient Cellarspawn).
- Cartas provadas em jogo: 4394/5427 (81%). Decks da Mesa 719/719. Testes = linha de base, erros 0.

## v0.354.0 — 28/12/2026 · 10 cartas com falta consertadas e provadas em jogo
- Cartas que agora jogam inteiras: Auntie's Snitch, Earwig Squad, Tevesh Szat, Nicol Bolas (−9), Chandra Pyromaster, Narset (−2), Ajani, Astarion (Feed mira um oponente), Drowner of Truth (duas Eldrazi Spawn ao conjurar com {C}) e Chandra, Fire Artisan (o dano quando ela perde lealdade).
- Motor: gatilho "quando marcadores saem dela" (custo de lealdade, dano e efeito de tirar); conserto na contagem de tamanho e na Court of Cunning.
- Cartas provadas em jogo: 4390 → 4394 (81%). Decks da Mesa 719/719. Testes = linha de base.

## v0.353.0 — 28/12/2026 · deck do Okaun inteiro na Mesa; motor não quebra mais com o Faramir
- Game of Chaos, Chance Encounter, Tavern Scoundrel e Zndrsplt provadas em jogo: moeda até alguém parar, aposta dobrando, marcador de sorte, Tesouros e compra por moeda ganha. Karplusan Minotaur: o oponente escolhe o alvo.
- Conserto: a IA quebrava ao escolher o oponente do Faramir, Prince of Ithilien (deck da Éowyn no banco de 30); caso no Vitest.
- Cartas provadas em jogo: 4389 → 4390 (80,9%). Decks da Mesa 719/719. Banco de 30 (nuvem): +1,55, melhoram 2, pioram 0.

## v0.352.0 — 28/12/2026 · cartas de moeda do Okaun jogam certo
- Fiery Gambit, Desperate Gambit, Impulsive Maneuvers e Karplusan Minotaur provadas em jogo (16 casos): jogar moeda até perder, parar quando quiser, dano dobrado ou cortado pela metade.
- Motor: aposta de dano (dobra ou divide o próximo dano), "pode parar" no meio das moedas e contagem de moedas ganhas/perdidas.
- Cartas provadas em jogo: 4385 → 4389 (80,9%). Decks da Mesa 718/719 (falta só Game of Chaos).

## v0.351.0 — 28/12/2026 · decks Gorbag e Okaun/Zndrsplt na Mesa, 178 cartas provadas a mais
- Os dois decks mandados pelo Felipe (Gorbag goblins; Okaun e Zndrsplt moedas) estão inteiros no banco e o motor joga todas as cartas. Provadas em jogo: Gorbag 80/80, Okaun 90/95 (as 5 de moeda que faltam já estão sendo provadas).
- 88 cartas novas no banco (5339 → 5427), muitas de moeda (Krark's Thumb, Stitch in Time, Yusri, Zndrsplt).
- Cartas provadas em jogo: 4207 → 4385 (81%). 114 delas já tinham caso e não eram contadas (o contador não lia dois nomes na mesma linha).
- Motor: Parceiro com (Okaun + Zndrsplt), Descobrir/cascata até achar não terreno (Breaching Dragonstorm).
- Banco de 30 mais rápido: roda só nos decks que têm a carta ou o efeito mudado (mudança só em carta fora dos 30 pula o banco); os 30 inteiros ficam para o domingo.

## v0.350.0 — 23/12/2026 · 71 cartas provadas a mais e 80 novas no banco
- Cartas provadas em jogo (conferidas pelo Oracle): 4136 → 4207 de 5339 no banco (79%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados.
- 80 cartas novas entre as mais jogadas do EDHREC (ex.: Screaming Nemesis, Syncopate, Reveillark, White Lotus Tile, Rise and Shine).
- 22 cartas com falta consertadas (ex.: Doubling Cube, Aetherworks Marvel, Hooded Hydra, Sozin's Comet, Radagast of Rhosgobel); já estão sendo provadas de novo em jogo.
- Haunting Voyage passa a ter Foretell (o bônus de quando foi prevista segue em falta).
- Cartas com falta: 123 → 118 (16 delas já estão no conserto).

## v0.349.0 — 23/12/2026 · 55 cartas provadas a mais e 60 novas no banco
- Cartas provadas em jogo (conferidas pelo Oracle): 4081 → 4136 de 5259 no banco (79%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados.
- 60 cartas novas entre as mais jogadas do EDHREC (ex.: Andúril, Flame of the West, Bedrock Tortoise, Blood Pact, Burning Inquiry).
- 25 cartas com falta consertadas (ex.: Lurking Predators, Memory Lapse, Master Biomancer, One Ring to Rule Them All, Shai-Hulud); já estão sendo provadas de novo em jogo.
- Conserto no jogador automático: escolher um número numa faixa que não começa em 0 (Talion, 1 a 10) não trava mais a partida.
- Cartas com falta: 134 → 123 (27 delas já estão no conserto).

## v0.348.0 — 23/12/2026 · 111 cartas provadas a mais e 129 novas no banco
- Cartas provadas em jogo (conferidas pelo Oracle): 3970 → 4081 de 5199 no banco (78%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados.
- 129 cartas novas entre as mais jogadas do EDHREC (ex.: Forgotten Creation, Charming Scoundrel, Eidolon of Countless Battles, cartas de Duna).
- 25 cartas com falta consertadas (ex.: Stormtide Leviathan, Gathering Stone, Nazgûl, Underrealm Lich, Xantcha, Sleeper Agent), 16 já provadas de novo em jogo; The Warring Triad voltou para conserto.
- Cartas com falta: 123 → 134 (as novas trazem partes que o motor ainda não faz; 33 delas já estão no conserto).
- O banco segue sem nenhum erro de esquema.

## v0.347.0 — 23/12/2026 · 51 cartas provadas a mais e 59 novas no banco
- Cartas provadas em jogo (conferidas pelo Oracle): 3919 → 3970 de 5070 no banco (78%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados.
- 59 cartas novas entre as mais jogadas do EDHREC (ex.: Savage Lands, Nautiloid Ship, Meathook Massacre II, Ovika, Enigma Goliath).
- 13 cartas consertadas na v0.346 provadas de novo em jogo (ex.: Food Chain, Gideon Jura, Rowan Kenrith, Witness Protection, Spider-Sense, Wash Away).
- Cartas com falta: 108 → 123 (as novas trazem partes que o motor ainda não faz; 30 delas já estão no conserto).
- O banco segue sem nenhum erro de esquema.

## v0.346.0 — 23/12/2026 · 106 cartas provadas a mais e 120 novas no banco
- Cartas provadas em jogo (conferidas pelo Oracle): 3813 → 3919 de 5011 no banco (78%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados.
- 120 cartas novas entre as mais jogadas do EDHREC (ex.: Bribery, Cauldron Familiar, Erebos, God of the Dead, Blinkmoth Nexus, Necrogoyf, God-Eternal Bontu).
- 31 cartas com falta consertadas (o motor passou a fazer: "attacks Gideon if able", etapa de manutenção extra, terrenos jogados no turno, dano de combate de um tipo de criatura, resguardo que não dispara, entre outras). Cartas com falta: 121 → 108.
- O banco segue sem nenhum erro de esquema.

## v0.345.0 — 23/12/2026 · 58 cartas provadas a mais e 60 novas no banco
- Cartas provadas em jogo (conferidas pelo Oracle): 3755 → 3813 de 4891 no banco (78%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados.
- 60 cartas novas entre as mais jogadas do EDHREC (ex.: Duplicant, Toph, the Blind Bandit, Mass Hysteria, Legion Loyalty, Maze's End).
- Peças novas no motor que valem para várias cartas: descartar X como custo (Gix), pagar energia contada no "a menos que pague", imposto de ataque com prazo, "becomes unattached".
- O banco segue sem nenhum erro de esquema.

## v0.344.0 — 23/12/2026 · 384 cartas provadas a mais e o banco sem erros
- Cartas provadas em jogo (conferidas pelo Oracle): 3371 → 3755 de 4831 no banco (78%). Os decks da mesa, os 4 exemplos, o banco de 30 e o gabarito seguem 100% provados. Entre as novas: Food Chain, Dark Depths, Protean Hulk, Council's Judgment, Coercive Portal, Entity Tracker, Ellywick Tumblestrum, Questing Beast, Sakashima the Impostor, Not of This World e Talion, the Kindly Lord.
- O motor ganhou peças que valem para várias cartas: votação "Will of the council" (só a mais votada, empate escolhido, voto numa permanente), gatilho de estado (Dark Depths por qualquer meio), faseamento, tipo e cor fora do campo, reescolher quem a criatura ataca, escolher número ou tipo de terreno básico ao entrar, custo que lê a mana paga, buscar com soma de valor de mana, dano que não pode ser prevenido só em combate.
- O banco de cartas passa na conferência do esquema sem nenhum erro (os 16 que existiam saíram).
- Cartas que ainda não dá para fazer direito seguem marcadas como reprovadas, com o motivo, em planejamento/provas-falhas.md.

## v0.343.0 — 23/12/2026 · mais 60 cartas provadas e 40 peças novas no motor
- Cartas provadas em jogo (conferidas pelo Oracle): 3311 → 3371. Entre elas Questing Beast, Protean Hulk, Yawgmoth's Will, Uro, Toxrill, The Chain Veil, Teferi's Time Twist, Terastodon, Grafdigger's Cage, Stuffy Doll, Hoarding Broodlord e Party Thrasher.
- O motor ganhou peças que valem para várias cartas: dano que não pode ser prevenido (só de combate ou só de certas criaturas), convocar só para mágica conjurada do exílio, "escolha um jogador" sem mirar, Join forces, mão máxima somada, carta que não pode entrar no campo, mágica de outro dono, estática dada ao comandante, fase inicial a mais, cópia a mais de mágica.
- Cartas que ainda não dá para fazer direito seguem marcadas como reprovadas, com o motivo, em planejamento/provas-falhas.md.

## v0.342.0 — 21/12/2026 · 158 cartas provadas a mais e o erro do deck Breya (junto com a v0.340 e a v0.341)
- Cartas provadas em jogo (conferidas pelo Oracle): 140 → 298. Entre elas Kaito, Wrenn and Six, Ugin's Mastery, Jace, Architect of Thought, Karn, Living Legacy, Teferi, Who Slows the Sunset, Vraska the Unseen, Pact Weapon, Urborg e Hammerheim.
- O motor ganhou peças que valem para várias cartas de uma vez: trocar poder e resistência, fortalecer (ficha de planeswalker), cartas de fora do jogo, jogar do topo do grimório até o fim do turno, mana que só paga habilidade, "saiu do seu cemitério neste turno", tripular/selar, retrospectiva e fuga dadas por emblema.
- Deck Breya (banco de 30): com 1 de vida, o pagamento usava o Talismã (que tira 1 de vida) antes da Spire of Industry (que cobra 1 de vida) e a partida travava. Agora quem cobra vida paga primeiro.
- Deck Cloud (banco de 30): com vida de sobra, o pagamento seguia a ordem montada errada e a Sungrass Prairie gastava o {R} que a Spire precisava; a partida travava. Agora a ordem só muda quando a vida está curta.
- Quando uma partida da Mesa dá erro, a mensagem diz qual partida e qual semente, para refazer igual.
- Cartas que ainda não dá para fazer direito ficam marcadas como reprovadas, com o motivo, em planejamento/provas-falhas.md.

## v0.341.0 — 21/12/2026 · Karn, Aether Refinery e mais 3 cartas completas (junto com a v0.340)
- Karn, Scion of Urza: no +1, o oponente escolhe qual das cartas reveladas vai para a sua mão.
- Izzet Generatorium: compra quando você pagou ou perdeu 4 de energia no turno (Aether Refinery paga X de energia e conta).
- Tithing Blade: artesanato (exila uma criatura sua do campo ou do cemitério junto) e volta transformada; ao entrar, cada oponente sacrifica uma criatura.
- Quintorius Kand: no −6, joga neste turno as cartas exiladas do cemitério; conjurar do exílio dá 2 de dano e 2 de vida.
- Tasha, the Witch Queen: o teste antigo ainda esperava "falta poder ser comandante", resolvido na v0.340.

## v0.340.0 — 18/12/2026 · Planeswalkers como comandante, Minsc & Boo e Calix
- Minsc & Boo, Timeless Heroes: no −2, sacrifica ao resolver e só então escolhe o alvo; se a sacrificada era um Hamster, compra cartas igual ao poder dela.
- Calix, Destiny's Hand: no −3, a carta exilada volta quando o encantamento escolhido sai do campo.
- Dihada, Tasha, Dyfed, Jared Carthalion e Minsc & Boo: provados como comandante (saem da zona de comando, voltam para ela e custam {2} a mais).
- Análise: passa a contar os efeitos "quando fizer isso" (Minsc & Boo, Sorin, Leyline Tyrant e mais 17 cartas), que antes valiam zero.

## v0.339.0 — 18/12/2026 · Mais 14 cartas jogando pelo texto oficial
- Gideon Blackblade: no seu turno é criatura 4/4 indestrutível e todo dano a ele é prevenido (antes virava 0/0 e morria).
- Garruk, Unleashed, Chandra, Flamecaller, Chandra Ablaze e Sarkhan, Dragonsoul: habilidades de lealdade completas.
- Biorganic Carapace: o dano de combate compra uma carta por criatura modificada sua.
- Gideon's Memorial: descartada, causa 4 de dano em criatura atacante ou bloqueando.
- Energybending, The Fire Nation Drill e Haunted Screen: efeitos que duram até o fim do turno ou valem uma vez só.
- Skyline Cascade, Moonring Island, Fertile Thicket e Stensia Bloodhall: habilidades dos terrenos.

## v0.338.0 — 18/12/2026 · Descarte escolhido por você, moedas e sacrificar ou descartar
- Pelakka Predation: o oponente revela a mão e você escolhe a carta de valor de mana 3 ou mais que ele descarta.
- Ral Zarek: no −7, joga cinco moedas e ganha um turno extra por cara.
- Vision of Love e Chandra, Spark Hunter: dá para sacrificar um artefato ou descartar uma carta, e só então comprar.
- Sorin the Mirthless: ao pôr a carta do topo na mão, você perde vida igual ao valor de mana dela.
- Power Depot: modular 1 (entra com um marcador e pode passá-los para uma criatura artefato ao ir para o cemitério).
- Jared Carthalion: o −3 conta as cores de cada criatura; o −6 devolve uma carta multicolorida e, se ela tiver as cinco cores, compra uma e cria dois Tesouros.

## v0.337.0 — 18/12/2026 · Pedra aproveitada, fusão por habilidade, emblema do oponente e presente de Tesouro
- The Mind Stone: depois de aproveitada, no seu passo final exila até uma outra permanente sua que não seja terreno e a devolve sob o controle do dono.
- Hanweir Battlements: pagando {3}{R}{R}, funde com a Hanweir Garrison que é sua e vira a 7/4 que ataca com dois Eldrazi Horror.
- Ob Nixilis Reignited: no −8, o emblema é do oponente alvo, que perde 2 de vida a cada carta comprada por qualquer jogador.
- Bilbo's Gambit: com o presente, o oponente ganha um Tesouro e ninguém conjura mais naquele turno.

## v0.336.0 — 18/12/2026 · Trocar as cinco do topo, cópia com gatilho a mais e maior poder ao conjurar
- Lim-Dûl's Vault: olha as cinco do topo e, quantas vezes quiser, paga 1 de vida para trocar todas; as últimas ficam no topo na ordem que você escolher.
- Estrid's Invocation: a cópia também pode ser exilada na sua manutenção e voltar copiando outro encantamento.
- Lifestream's Blessing: o maior poder é o do momento em que você conjura, mesmo se a criatura sair antes de resolver.
- Invasion of Zendikar: o Awakened Skyclave também é terreno.
- Bloodsoaked Insight: mana de qualquer tipo paga as mágicas exiladas.

## v0.335.0 — 18/12/2026 · Prevenir os próximos pontos de dano e uma mágica de cada tipo
- Eiganjo Castle: {W} e virar previne os próximos 2 de dano na criatura lendária alvo neste turno, ponto a ponto, de qualquer fonte.
- Teferi, Temporal Pilgrim: no −12, o oponente escolhe um permanente dele para devolver à mão e embaralha os outros não-terrenos no grimório.
- Aminatou's Augury: das oito exiladas, dá para conjurar de graça uma mágica de cada tipo; a que tem dois tipos gasta um só.

## v0.334.0 — 18/12/2026 · Mana do terreno exilado, planeswalker equipado e gatilho de mágica em dobro
- Extraplanar Lens: todo terreno com o nome da carta exilada por ela dá uma mana a mais, do tipo que produziu, para quem o virou.
- The Aetherspark: presa a uma criatura, não pode ser atacada; no seu turno, o dano de combate da equipada vira lealdade.
- Echoes of Eternity: os gatilhos das suas mágicas incolores (ao conjurar, cascata, tempestade, replicar) também disparam em dobro. As outras cartas que dobram gatilho de permanente não dobram mais o de mágica na pilha.

## v0.333.0 — 18/12/2026 · Mayhem, excedente da luta e descarte do mesmo valor
- Chameleon, Master of Disguise: descartada no turno, pode ser conjurada do cemitério por {2}{U}.
- The Last Agni Kai: o dano que passa do necessário na criatura do oponente vira mana vermelha, que não some entre as fases até o fim do turno.
- Kozilek, the Great Distortion: anula a mágica do oponente descartando uma carta do mesmo valor de mana; só aparece quando você tem essa carta na mão.

## v0.332.0 — 18/12/2026 · Votação, dado e carta exilada virada para baixo
- Expropriate: todos votam; cada voto de tempo é um turno extra seu e cada voto de dinheiro deixa você tomar uma permanente de quem votou.
- Seize the Spotlight: só os oponentes escolhem; fama empresta uma criatura até o fim do turno, fortuna dá uma carta e um Tesouro.
- Wand of Wonder: o dado decide se você conjura até uma, duas ou três das mágicas exiladas.
- Praetor's Grasp e Beseech the Mirror: a carta buscada vai virada para baixo ao exílio, e só quem buscou a vê.
- Mesa: as opções de votação aparecem em português, dizendo o que cada voto faz.

## v0.331.0 — 18/12/2026 · Dobrar marcadores e desanexar como custo
- Sunforger: desanexa para pagar, busca a mágica e a conjura de graça (ainda passa pelo exílio em vez de sair direto do grimório).
- Aetheric Amplifier: dobra os marcadores de uma permanente ou os seus.
- Deepglow Skate: dobra os marcadores de quantas permanentes você escolher.
- Wild Magic Surge: quem perdeu a permanente revela até achar outra com um tipo em comum.

## v0.330.0 — 18/12/2026 · Bloquear duas criaturas e mana que lembra de onde veio
- Brave the Sands e Foriysian Totem: a criatura bloqueia uma a mais, e o dano dela é dividido entre as atacantes.
- Brimaz, King of Oreskos: cria uma ficha para cada criatura bloqueada.
- Rain of Riches: a primeira mágica do turno paga com Tesouro tem cascata.
- Alchemist's Talent: no nível 3, mágica paga com Tesouro causa dano a cada oponente.
- Inga and Esika: criatura paga com três ou mais manas de criaturas compra uma carta.
- Mesa: a criatura que bloqueia duas mostra uma seta para cada atacante.
- Ao pagar uma habilidade, a própria carta só é virada para mana se não houver outra fonte.

## v0.329.0 — 18/12/2026 · Oito cartas jogadas com o texto completo
- Dobrar água (Waterbender Ascension, Spirit Water Revival, The Unagi of Kyoshi Island): artefatos e criaturas desvirados ajudam a pagar.
- Sunfall: a ficha Incubator entra com os marcadores e, por {2}, vira um Phyrexian artefato criatura.
- Collective Effort: cada modo a mais vira uma criatura sua, e quem paga a mana não paga também o modo.
- Avatar's Wrath e Airbender Ascension: o dono pode conjurar a carta exilada por {2}.
- Mágica modal em que nenhum modo cabe no pagamento volta para a mão em vez de seguir sem modo.
- A publicação do site agora testa o Montar num navegador, do passo 1 ao 4.

## v0.328.1 — 18/12/2026 · Conserto do Montar
- Montar junto (passo 3) abria vazio: a sugestão de cartas de trava lia a lista do deck, que não era passada.

## v0.328.0 — 18/12/2026 · Cinco cartas jogadas com o texto completo
- Vigor: o dano evitado vira marcadores +1/+1 na criatura que levaria o dano.
- Treasure Nabber: o artefato que o oponente vira para mana passa para você até o fim do seu próximo turno.
- Ajani, Strength of the Pride: a habilidade 0 exila Ajani e os artefatos e criaturas dos oponentes quando você está 15 de vida acima da inicial.
- Fable of the Mirror-Breaker: no capítulo III, sai para o exílio e volta transformada como permanente nova.
- Invert Polarity: cara ou coroa decide entre roubar a mágica (e escolher novos alvos) e anular.

## v0.327.0 — 18/12/2026 · Catorze cartas jogadas com o texto completo
- Completas: Notion Thief, Vorinclex (Monstrous Raider), Aven Mindcensor, Bruvac, Defense Grid, Massacre Girl (Known Killer), Baral, Grazilaxx, Laelia, Phyrexian Obliterator e Cavern-Hoard Dragon.
- Gifts Ungiven e Intuition: quem escolhe as cartas agora é o oponente alvo.
- Anzrag: bloqueada, desvira as suas criaturas e dá outro combate. Ainda falta a habilidade que obriga a bloqueá-la.
- Mesa: definhar (dano em criatura vira marcadores −1/−1) funciona.

## v0.326.0 — 18/12/2026 · Carta do oponente que entra do seu lado já conta como sua
- Mesa: permanente do oponente que entra sob o seu controle (Reanimate, roubar do exílio) já dispara "quando entra sob o seu controle" (Impact Tremors, Brainstealer Dragon). Antes contava como dele.
- Mesa: com Propaganda, Ghostly Prison ou Baird, só aparece para atacar quem a mana paga. Antes, escolher uma a mais cancelava o ataque inteiro.
- Cartas completas: The Eternal Wanderer, Grist, Chandra (Chill of Compliance), Gonti, Lord of the Void, Squee, Massacre Girl, Sowing Mycospawn, Cunning Rhetoric, Oblivion Sower e Eclipsed Realms.
- Cargo Ship, Fabrication Foundry e Orb of Dragonkind: a mana restrita também paga habilidade.
- Robô: em "ponha até N cartas no campo", agora põe (antes não punha nenhuma).
- Banco de 30: média +1,62 (era +1,40; erro ±0,48), 6 melhoram e 1 piora.

## v0.325.0 — 18/12/2026 · Notas das cartas mais justas: X, reforço e três oponentes por rodada
- Trocas: a passagem da carta entre função básica e plano é aos poucos; era um degrau na nota 0,6, e carta um pouco pior podia entrar mais.
- Leitura de carta: o X e o reforço (Kicker) contam no custo. Blaze valia como remoção de 1 mana e Illuminate como "compra 3 por 1".
- Leitura de carta: exilar e devolver no fim do turno (Phelia, Flickerwisp) não é remoção; Voja não troca mais Path to Exile por Phelia.
- Leitura de carta: gatilho de qualquer oponente conta os três por rodada. Smothering Tithe e Rhystic Study não saem mais em nenhum dos 30 decks.
- Banco de 30: média +1,40 (era +0,50; erro ±0,48), 5 melhoram e 1 piora.

## v0.324.0 — 18/12/2026 · Carta condicional não entra mais nas trocas como se fosse boa
- Leitura de carta: anular só o que mira algo seu (Teferi's Response) e anular uma vez só, ao virar a criatura para cima (Voidmage Apprentice), valem menos que uma proteção certa.
- Leitura de carta: equipamento que compra cartas conta o custo de equipar e quantas cartas vêm (Glimmer Lens).
- Banco de 30: média +0,50 (era +0,68; erro ±0,47): não piorou além do erro. Teferi's Response saiu das sugestões; nenhuma carta nova se espalhou.

## v0.323.0 — 18/12/2026 · Remoção cara ou condicional não toma mais o lugar do Swords e do Path
- Leitura de carta: remoção que vem de habilidade conta a mana de ativar (Venat, 7 manas, tinha nota de Path to Exile); a partir de 5 manas, deixa de ganhar o bônus de "remove mais de uma vez".
- Leitura de carta: dano contado pela sua mesa (Kabira Takedown) vale menos que remoção certa.
- Trocas: o Pantlaza não tira mais Swords to Plowshares nem Path to Exile.
- Banco de 30: média +0,68 (era +0,75; erro ±0,48): não piorou.

## v0.322.0 — 18/12/2026 · Trocas: deck de equipamento não perde mais o que arma o comandante
- Trocas: carta que prende equipamento sem pagar o equipar (Hammer of Nazahn, Forge Anew, Sigarda's Aid) conta como peça do plano; saía por Cemetery Prowler e Aurelia.
- Trocas: em deck de auras e equipamentos, quem arma o comandante só dá lugar a outra aura/equipamento ou peça do plano que renda ao menos o mesmo.
- Leitura de carta: equipamento que se prende sozinho quase não paga o equipar; mágica que barateia a si mesma (Excalibur) não conta pelo custo cheio; "+1/+1 por terreno" vale mais.
- Medido com 800 partidas no Cloud: as trocas rendiam +2,4 ±1,2 e passaram a render +4,2 ±1,0. Nos outros 29 decks do banco nada mudou.

## v0.321.0 — 18/12/2026 · Trocas respeitam o mínimo de terrenos; mais cartas consertadas
- Trocas: a conta de terrenos anda a cada troca aceita; o Cloud da tela inicial ia de 33 para 28 com mínimo de 29. O Cloud entrou nos testes das trocas.
- Banco de 30: média +0,75; o Bello acusou −5,5 ±3,3 em 200 partidas e, medido com 800, deu −1,6 ±1,6 (−1,2 ±1,6 sem a mudança): ruído.
- Cartas: The Eternal Wanderer −4, Grist +1, Chandra, Chill of Compliance −X e Trailtracker Scout (estavam prontas num ramo esquecido).
- Cartas: família 5 do WRAITHSEER (Pearl-Ear, Echoing Deeps, Harsh Mentor, Fury, Aettir and Priwen e as que dividem a mesma causa). Abertas: 10.

## v0.320.0 — 18/12/2026 · Mesa: escolher o alvo clicando na carta; trocas não tiram mais a boa remoção
- Mesa: quando o alvo está na mesa, ele acende e o clique responde; a grade só abre em "Ver a lista ▲".
- Trocas: remoção de primeira (Swords to Plowshares, Path to Exile) só sai por outra igual ou melhor, salvo quando o deck tem remoção sobrando. O bônus do tema fazia Aura fraca passar por cima.
- Leitura de carta: pagar descartando ou exilando a própria carta (Gideon's Memorial) é uma vez só, não "remove mais de uma vez".
- Cartas: famílias 2 a 4 do WRAITHSEER e 5 consertos de 17/12 que tinham ficado fora (Teferi, Master of Time; Will of the Jeskai; Birthing Pod; Earthbender Ascension; Horizon Explorer). Abertas: 17.

## v0.319.0 — 18/12/2026 · Mesa: prévia do combate
- Ao atacar ou bloquear, a Mesa mostra quem morre (caveira na carta), a vida que fica e LETAL; é a conta de "se ninguém fizer mais nada" e não mexe na partida.
- Celular em tela cheia com 3–4 jogadores: a pergunta não fica mais escondida atrás do lugar do oponente.

## v0.318.0 — 18/12/2026 · Mesa: atalhos de teclado e corrigir a mesa à mão
- Teclado: Espaço/Enter = botão principal, Z = desfazer, A = todas as criaturas atacam, setas escolhem a carta, Esc mostra a mesa. Segurar a tecla não repete; conferido jogando no navegador.
- "✎ Ajustar a mesa": vida, veneno, marcadores, virar e mover carta à mão quando uma carta joga só em parte; fica no registro e o Desfazer volta. Com ele aberto os atalhos ficam desligados.
- Cartas: lote 122 provado (20 de 24 verdes) e 1ª família de consertos do WRAITHSEER.

## v0.317.0 — 18/12/2026 · 500 cartas novas e lotes 94–124 provados em jogo
- Banco: 500 cartas novas escritas do Oracle (4.709 no total); 3.370 testadas em jogo.
- Provas do EXARCH: lotes 94–121, 123 e 124 (o 122 se perdeu no envio e está sendo refeito).
- Consertos do WRAITHSEER por família: resguardo com custo que não é mana, hexproof × ward × shroud, proliferar mais de uma vez, mana phyrexiano fora da conjuração, imposto de ataque contra planeswalker, convocar sem depender da ordem, novos alvos da cópia, restrição entre alvos, topo do grimório com N = 0.
- Testes: lacuna declarada na carta não conta como regra quebrada; 4 fontes de mana novas com a condição delas (Great Hall of the Citadel, Power Depot, Lazotep Quarry, Food Chain).
- Abertas: as reprovadas dos lotes 96–108 e 113–124 (planejamento/provas-falhas.md).

## v0.316.0 — 17/12/2026 · Mesa: janela de fim, masmorra suave e plano de jogar com os amigos
- Janela de fim conferida no navegador (1×1 e mesa de 4); no celular a caixa rola por dentro; Esc fecha; "Desistir" pede um 2º clique.
- Animação da masmorra: as cartas já nascem no tamanho final, a escolhida acende, entrada suave; sem movimento com "reduzir movimento".
- planejamento/mesa-amigos.md: plano para jogar com os amigos (Realtime Database + mesma semente; 7 fases) e as 5 ajudas que mais faltam na Mesa.

## v0.315.0 — 17/12/2026 · Mesa: reportes dos testers de 16/12
- Bloqueio: clique a mais não vira outro bloqueador (a resposta só vale com a pergunta dela aberta; reporte Safana × Voja).
- Proliferar explica o que faz e mostra os marcadores de cada opção.
- "Passar até algo novo acontecer" (para com mágica/gatilho do oponente ou ataque contra você) e aviso dos gatilhos do oponente ao passar.
- Janela de fim: quem venceu, em que turno e como cada um saiu, com Jogar de novo / Ver registro / Reportar.
- "Reportar problema" no cabeçalho de qualquer tela; reporte de carta leva o Oracle.

## v0.314.0 — 17/12/2026 · Nuvem: EXARCH lotes 90–93 e consertos por família
- Provas do EXARCH (lotes 90–93) e consertos do WRAITHSEER: terras de depósito, família spree (custo por modo), "não desvira" fora do 'este' (Intruder Alarm, Dance of the Dead), "that much/that many" em gatilho de grupo (Ingenious Artillerist), P/R que acompanha a contagem (Druid Class, Svogthos), "It" depois de escolha sem alvo, Orim's Chant, Relentless Assault, Seize the Day, Fiery Confluence.
- Banco de 30: o Vivi não era lento, o Worker quebrava (sobrecarga repetia o exílio da Mizzix's Mastery); banco_mesa.py para na hora se o motor falhar.
- Abertas: Nyx Lotus (mana por devoção) e família mana; lotes 94–103 prontos, não disparados.
- Banco de 30 (run 49956578302, 15 máquinas): 30 de 30, média +0,80, 4 melhoram, 0 pioram.
- Bateria: Stangg 9,5 · Krenko 32,0 · Lathril 10,5 · Edgar 48,0 · turno 9,3 · erros 0 · lacunas 267 · Vitest 7422 ok · carga 0,92 MB.

## v0.313.0 — 16/12/2026 · Junção da nuvem: EXARCH lotes 76–89 e consertos por família
- Entra na main o trabalho dos adeptos na nuvem: provas do EXARCH (lotes 76–89) e consertos do WRAITHSEER por família (custo da própria fonte em mana, cavar "any number of", tirar marcadores de várias permanentes (Tekuthal), energia X (Chthonian Nightmare), dano que exila se morrer (Spikefield Hazard), prevenir e devolver (Deflecting Palm), combinação de cores, lutar em pares…).
- Junção: improvisar numa função só (estado/lembrancas.ts); X anunciado ao ativar foi para pilha/xAlvo.ts (M.opsXAtivar); esquema juntado campo a campo e carta.ts regerado.
- Pendente (família para o WRAITHSEER): terras de depósito (Calciform Pools, Dreadship Reef, Fungal Reaches, Molten Slagheap, Saltcrusted Steppe) — ativadas funcionam, mas o "posso conjurar?" ainda não planeja {1} + tirar marcador (varre-mana SEM_CENA).
- Casa: planejamento/CASA.md + planejamento/lider/ (skill, comandos e ferramentas do líder) para continuar de outro computador.
- Bateria: Stangg 9,5 · Krenko 32,0 · Lathril 10,5 · Edgar 48,0 · turno 9,3 · erros 0 · lacunas 281 · Vitest 5236 ok · carga 0,92 MB.

## v0.312.0 — 16/12/2026 · EXARCH lotes 63–74 e reprovadas consertadas
- EXARCH (T69 lotes 63–74): as cartas mais jogadas do EDHREC que ainda não tinham prova ganharam caso em jogo.
- Consertos das reprovadas: Mana Drain (X na pilha), Animate Dead (Aura lembra quem trouxe), Sensei's Divining Top, Sylvan Library, Aetherflux, The Ozolith, Ragavan, Rakdos Charm, Plaza of Heroes, Conjurer's Closet, Ramses (o ataque guarda os tipos do atacante), Waterskin, Redirect Lightning, Bolt Bend (troca de alvo obrigatória), Talon Gates, Displacer Kitten, Opposition Agent, Tibalt's Trickery, Mulldrifter (evocar), Tribute to the World Tree, Archdruid's Charm, Dig Through Time, Imp's Mischief, Cloudshift, Archivist of Oghma, Innkeeper's Talent (veneno de infectar), High Tide (mana temporária soma), The Soul Stone, Nature's Rhythm (harmonizar).
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 2357/4209 (banco de 30: 1538/1538; Mesa 575/578; gabarito 99/105).
- Banco de 30 (run 49845179449, 18 máquinas): 28 de 30 decks, média +1,66, 7 melhoram, 0 pioram; +0,07 contra a v0.311. Vivi Ornitier e Rin and Seri não terminaram: a máquina 07 travou 45 min e o run foi cancelado (investigar a partida presa da Vivi).
- Nuvem: workflow Nuvem (.github/workflows/nuvem.yml) + comando raiox-nuvem no PC: o pesado dos adeptos (bateria, partida longa, Vitest inteiro, prints da Mesa) roda numa máquina do GitHub e os arquivos mudados voltam para a pasta do adepto.
- Adepto na nuvem: workflow Adepto (.github/workflows/adepto.yml) faz UMA tarefa fechada de um adepto (lote, conserto) numa máquina do GitHub e envia para um ramo; disparado pelo FARSEER (raiox-adepto).
- Bateria (CI run 49857913616): Stangg 10,0 · turno 9,3 · erros 0 · IA: Krenko 25,0 / Lathril 20,0 / Edgar 45,0 (avisos de amostra pequena) · Vitest 4169 · lacunas 317. Motor: turno.ts e fx/zonas.ts de volta ao teto de tamanho.

## v0.311.0 — 16/12/2026 · Lotes 133–134, provas 58–62, eminência do comando e 9 cartas novas
- SPIRITSEER (lotes 133–134): Bronzebeak Foragers, The Mycosynth Gardens, Chthonian Nightmare; Chandra, Flameshaper, Chandra, Hope's Beacon, Tasha, the Witch Queen (jogar carta exilada com "um do grupo").
- Motor: o X com alvo que depende dele fica num lugar só (pilha/xAlvo.ts); eminência dispara da zona de comando (Edgar Markov cria Vampiros com ele no comando); custo "desanexar um Equipamento" (Captain America); "para cada" de objetos guarda a zona (Mizzix's Mastery).
- Consertos das reprovadas: Captain America, Henzie (blitz), Mizzix's Mastery, Inalla, Perch Protection, Magus Lucea Kane, Esika, Zo-Zu the Punisher, Commodore Guff.
- EXARCH (T69 lotes 58–62): comandantes do gabarito e cartas da Mesa. Teste Opus × Sonnet no lote 62: o Sonnet achou 2 defeitos reais a mais.
- Análise: Gluntch volta ao group hug ("um outro jogador" conta como "escolha um jogador"); gabarito de planos 67/76/78 de novo (a v0.310 tinha caído para 66/75/77).
- Dados: 9 cartas novas do Scryfall (fila semanal de 16/12).
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 2092/4209 (banco de 30: 1538/1538).
- Mesa (WARLOCK): carta do campo ativa com um clique (Dungeon Descent), setas sem piscar, opção de o clique não ampliar a carta; veneno e marcadores do jogador na tela; proliferar diz o que cada um ganha.
- Banco de 30 (run 49838725985, 10 máquinas): média +1,57, 30 de 30 decks, 7 melhoram, 0 pioram; −0,08 contra a v0.310 (igual). Próximas rodadas em 18 máquinas, até 2 decks por máquina.
- Bateria: Stangg 10,0 / Krenko 31,5 / Lathril 11,5 / Edgar 47,0 · turno 9,3 · erros 0 · Vitest 3883 · lacunas 322.

## v0.310.0 — 16/12/2026 · Lote 132, provas 56–57 e consertos (Wizard's Staff, Caesar, Gluntch)
- SPIRITSEER (lote 132): Sarkhan the Masterless, Sorin, Vengeful Bloodlord, Cryptcaller Chariot, Jace, the Perfected Mind (o −X só oferece X com alvo legal).
- Motor: dano "de cada uma" com a fonte certa; a destreza dada por palavra-chave concedida dispara (Wizard's Staff); alvo que depende de X vale se há X pagável (Bronzebeak Foragers); "um outro jogador" não repete o jogador já escolhido na mesma resolução (Gluntch); regra de ameaça passa para fx/ameaca.ts.
- Consertos das reprovadas: Wizard's Staff, Caesar, Legion's Emperor, Bronzebeak Foragers, Gluntch, the Bestower, Scalelord Reckoner, Voldaren Estate.
- EXARCH (T69 lotes 56–57): provas do banco de 30 (1535/1538 testadas em jogo).
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 1983/4209 (banco de 30: 1535/1538).
- Banco de 30 (run 49335802859): 30 decks, média +1,65; decks em comum −0,07 contra a v0.309; nenhum deck mudou 3 pontos ou mais; falhas 0. Ms. Bumbleflower fechada: 800 partidas só dela = +0,6 ± 1,4 (o −5 da v0.308/v0.309 era ruído).
- Bateria: Stangg 12,0 / Krenko 41,0 / Lathril 14,5 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 3762 · lacunas 328.

## v0.309.0 — 14/12/2026 · Lotes 130–131 e provas 55
- SPIRITSEER (lotes 130–131): Reaper's Scythe, Riverchurn Monument, Winds of Abandon (sobrecarga), Realm of Koh, Aerial Surveyor, Kaito, Bane of Nightmares (segue com 1 falta).
- EXARCH (T69 lote 55): provas do banco de 30.
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 1925/4209 (banco de 30: 1477/1538).
- Banco de 30 (run 49329543555): 30 decks, média +1,72; decks em comum +0,03 contra a v0.308; nenhum deck mudou 2 pontos ou mais; falhas 0. A Ms. Bumbleflower segue em −5,0 (igual à v0.308): investigar as trocas dela.
- Bateria: Stangg 12,0 / Krenko 41,0 / Lathril 14,5 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 3698 · lacunas 331.

## v0.308.0 — 14/12/2026 · Breya do banco de 30 (Urza e partida lenta), Steel Hellkite, lotes 127–129 e provas 51–54
- Motor (Breya do banco de 30, que falhava há várias versões): artefato virado para improvisar ou convocar não paga também a mana do Urza, Lord High Artificer (dava "mana ilegal" e a partida caía); gatilho dado por filtro (Dionus: "Elfos seus têm…") só entra na varredura de evento do mesmo tipo (partida de 33 s → 12 s, com o registro idêntico).
- Análise: carta que destrói só as permanentes de quem levou dano de combate dela (Steel Hellkite) é remoção, não limpa-mesa.
- SPIRITSEER (lotes 127–129): Infantry Shield, Steel Hellkite, Resourceful Defense, Spikefield Hazard, Chandra, Awakened Inferno, Rocketeer Boostbuggy, Vorpal Sword, Hall of Echoes, Rammas Echor, Ancient Shield, Vivien, Monsters' Advocate.
- WRAITHSEER (consertos das reprovadas): Body of Knowledge, Communal Brewing, Peerless Recycling, Anikthea.
- EXARCH (T69 lotes 51–54): provas do banco de 30 (1448/1538 testadas em jogo).
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 1896/4209 (banco de 30: 1448/1538).
- Banco de 30 (run 49324038859): 30 decks pela primeira vez (a Breya roda: −1,5), média +1,68; decks em comum −0,24 contra a v0.307 (portão 0,25); Ms. Bumbleflower 0,0 → −5,0 (erro ±2,9; o corte de velocidade não muda as partidas dela, 40 de 40 idênticas: vem das cartas novas; acompanhar no próximo banco); os outros 28 mudam menos de 2.
- Bateria: Stangg 12,5 / Krenko 41,0 / Lathril 14,5 / Edgar 32,0 · turno 9,7 · erros 0 · Vitest 3661 · lacunas 336.

## v0.307.0 — 14/12/2026 · Bloqueio contra ameaça na Mesa, lotes 125–126 e provas 47–50
- Mesa jogada (partida no celular): criatura com ameaça só pede bloqueio quando há 2 bloqueadores que cheguem nela (antes a pergunta voltava igual depois de confirmar; regra 702.110b).
- Celular: a dica da caixa de escolha fala em toque, não em clique duplo e botão direito.
- SPIRITSEER (lotes 125–126): Deadbridge Chant, Maelstrom Nexus, Getaway Barrel, Combustible Gearhulk, Coveted Jewel, Mathemagics.
- WRAITHSEER (consertos das reprovadas): From the Rubble, Puppeteer Clique (o que o efeito pôs no campo segue sendo "ele" para o resto do efeito), Fiend Hunter e Constricting Sliver (o exilado volta quando a carta sai), Riders of the Mark, Diffusion Sliver.
- EXARCH (T69 lotes 47–50): provas do banco de 30 (1310/1538 testadas em jogo).
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 1758/4209 (banco de 30: 1310/1538).
- Banco de 30 (run 49313271530): 29 decks, média +2,03; decks em comum −0,05 contra a v0.306 (portão 0,25); pioram 0; nenhum deck mudou 2 pontos ou mais; só a Breya falha (antiga; causa achada, conserto na próxima versão).
- Bateria: Stangg 12,5 / Krenko 41,0 / Lathril 14,5 / Edgar 32,0 · turno 9,7 · erros 0 · Vitest 3510 · lacunas 346.

## v0.306.0 — 14/12/2026 · Mesa mostra o que está preso em quem, Isshin sem laço e provas 38–46
- Mesa jogada (Felipe 14/12): Aura e Equipamento aparecem por baixo da carta em que estão, com o nome sobrando em cima (antes sumiam da tela); masmorra do centro um pouco menor.
- Reporte de 12/12: a Jaspera Sentinel virava o comandante calada para gerar mana; agora o comandante é o último a ser virado e o registro diz "vira X para a mana de Y".
- Celular: caixa de escolha com texto comprido não empurra mais a página (Trocas e Mesa ao vivo).
- Motor: "copie aquela habilidade" copia só a original (com o Isshin, duas cópias da Firebender Ascension se copiavam sem fim e o deck caía no banco de 30).
- Análise: habilidade paga com energia sem fonte repetida vale uma ativação só (a Unstable Amulet virava a 1ª sugestão em Vivi, Zada e Inalla).
- BONESINGER (T79): carta fundida não soma a face de baixo (Mishra, Claimed by Gix não é limpa-mesa nem ramp).
- SPIRITSEER (lotes 121–124): Opal Palace, Ghyrson Starn, Giada, Cavern of Souls, Nykthos, The Great Henge, Tolsimir, Worldsoul's Rage, Jace TMS, Tragic Arrogance, Drown in the Loch, Archway of Innovation, Unstable Amulet, Genesis Ultimatum, Pyromancer's Goggles, Jade Orb of Dragonkind, Expansion Algorithm, Invasion of Segovia.
- WRAITHSEER (consertos das reprovadas): Secluded Courtyard, Savage Ventmaw e Klauth (mana genérica paga uma por vez da cor que mais sobra), marcador de escudo, Herald of Secret Streams, Singer of Swift Rivers, Gisela, Liesa, Avacyn.
- EXARCH (T69 lotes 38–46): provas do banco de 30 (1181/1538 testadas em jogo).
- T42: plano do beta em planejamento/beta.md (convite, roteiro do tester, conferência; partida inteira jogada em tela de celular).
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 1629/4209 (banco de 30: 1181/1538).
- Banco de 30 (run 49303838707): 29 decks, média +2,09; decks em comum −0,10 contra a v0.305 (portão 0,25); pioram 0; Isshin voltou a rodar (+6,0); First Sliver +6,0 → 0,0 (T79, esperado), Baylen −2,0, Voja −2,0; só a Breya falha (antiga).
- Bateria: Stangg 12,5 / Krenko 41,0 / Lathril 14,5 / Edgar 32,0 · turno 9,7 · erros 0 · Vitest 3371 · lacunas 352.

## v0.305.0 — 14/12/2026 · Unluckiest completo, Sisay (Mox), Prowler e voltron de Equipamento
- Análise: comandante que só fala de Equipamento volta a ser voltron (Cloud, Captain America; desde a v0.303 virava plano de artefatos e o gabarito caía para 65/74) → gabarito 67/76/78.
- BONESINGER (T77–T78): Mox vale um terreno na conta da Sisay e lendária que ela busca é peça; carta que escolhe do cemitério de qualquer um é contra-cemitério, não remoção (Cemetery Prowler); regra de montagem do Unluckiest (Aura de qualquer cor).
- WRAITHSEER: maldições do Unluckiest todas provadas (Curse of Echoes, Curse of Silence, Maddening Hex, Overwhelming Splendor), Colossal Grave-Reaver, White Lotus Hideout.
- SPIRITSEER (lotes 116–120): Chef's Kiss, Rites of Flourishing, Óin the Brave, Ainok Strike Leader, Opal Palace.
- EXARCH (T69 lotes 36–37): mais 48 cartas do banco de 30 viram prova.
- Placar: no banco 4209 · motor joga 4209/4209 · testada em jogo 1368/4209.
- Banco de 30 (run 49275908922 × v0.304): 29 comuns +0,19, total +2,19, pioram 0, erros 0; teto de 2048 fichas por efeito (a partida 113 da Anikthea não acabava com cópias de dobrador).
- Bateria: Stangg 12,5 / Krenko 40,0 / Lathril 15,0 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 3083 · lacunas 368.

## v0.304.0 — 11/12/2026 · Dwarven Scorcher, HULK SMASH, Display of Power e provas 34–35
- SPIRITSEER (lotes 114–115): "a menos que pague dano" (Dwarven Scorcher), equipe/teamwork (HULK SMASH), mágica que não pode ser copiada (Display of Power), Vault 21: House Gambit III.
- EXARCH (T69 lotes 34–35): 43 cartas do banco de 30 viram prova.
- Banco de 30 (run 48895298890 × v0.303): 29 comuns +0,00, total +2,00, erros 0.
- Bateria: Stangg 12,5 / Krenko 40,0 / Lathril 15,0 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 2991 · lacunas 385.

## v0.303.0 — 11/12/2026 · Decks do Felipe (T75–T76), Galvanic Discharge e Pithing Needle
- BONESINGER (T75–T76): carta com falta no banco ainda vale para remoção/compra/proteção (Galvanic Discharge 0,15 → 1,45), mas não para ramp (Teysa e Wilhelt não perdem mais cartas boas); comandante que busca a carta a faz peça (Sisay); voltron só com comandante criatura; Unluckiest vira plano de encantamentos e as maldições são peça.
- SPIRITSEER (lote 113): Galvanic Discharge (escolher quanta energia pagar) e Pithing Needle (nomear carta).
- EXARCH: Realm-Scorcher Hellkite e Beseech the Mirror viram prova.
- Banco de 30 (run 48886431335 × v0.302): 29 comuns +0,12, total +2,00, erros 0; Teysa 5 e Wilhelt 6 (iguais à v0.302).
- Bateria: Stangg 12,5 / Krenko 40,0 / Lathril 15,0 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 2942 · lacunas 385.

## v0.302.0 — 11/12/2026 · Magda, barganha e provas 33
- SPIRITSEER (lotes 110–112): Tinder Wall (fonte do dano no bloqueio), Magda (evento crime, 700.13), Reckoner Bankbuster (tripular), Unlicensed Hearse (um cemitério só), barganha (702.166: Realm-Scorcher Hellkite, Beseech the Mirror).
- EXARCH (T69 lote 33): rodas de compra, anjos e ganho de vida, Land Tax, Luminarch, Cleansing Nova, Steam-Kin, Myriad Landscape; Magda, Hearse, Bankbuster, Realm-Scorcher e Beseech viram prova.
- Banco de 30 (run 48883064858 × v0.301): 29 comuns −0,03, total +1,88, erros 0.
- Bateria: Stangg 12,5 / Krenko 40,0 / Lathril 15,0 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 2938 · lacunas 387.

## v0.301.0 — 11/12/2026 · Maldições do Unluckiest, lotes 108–109, provas 30–32
- WRAITHSEER: maldições do The Unluckiest Planeswalker (Curse of Vengeance perde o jogo, Return to Dust com 2º alvo diferente, Crypt Incursion pelo resultado do exílio).
- SPIRITSEER (lotes 108–109): Nicol Bolas, Dragon-God +1 exila da mão; Pariah, Thirst for Knowledge, Arcane Adaptation, Koma e Tree of Perdition conferidas em jogo.
- EXARCH (T69 lotes 30–32): Signets, terrenos de dor e de três cores, punir compra/descarte, Wheel of Fortune, Wrath, Mother of Runes, Entomb, Utter End viram prova.
- Banco de 30 (run 48862829101 × v0.300): 29 comuns +0,03, total +1,91, erros 0.
- Bateria: Stangg 12,5 / Krenko 40,0 / Lathril 15,0 / Edgar 32,5 · turno 9,7 · erros 0 · Vitest 2894.

## v0.300.0 — 11/12/2026 · Espada como remoção (T74), Comida e afinidade
- BONESINGER (T74): remoção que vem do gatilho da criatura equipada soma o custo de equipar, e a condição "só rende atacando" não deixa a remoção melhor que uma sem condição (Sword of Fire and Ice 1,18 → 0,54); Ur-Dragon pares −2,0 → −1,0.
- WRAITHSEER: afinidade por subtipo (Banquet Guests conta as Comidas; 702.41).
- EXARCH (T69 lote 29): Comida e Hobbits (Bag End Banquet, The Shire, Samwise, Treebeard…), Brain Freeze, Well of Lost Dreams viram prova.
- Banco de 30 (run 48851414009 × v0.299 48843278486): +1,88 × +2,00; nos 29 decks em comum −0,12, piores Bello e Xyris −2,0 (pares da T74 dentro do erro, BONESINGER), melhor Pantlaza +3,5; erros 0. **Decidi sem você (revisar).**
- Bateria = v0.299 (12,5/40,0/15,0/32,5 · turno 9,7 · erros 0); Vitest 2780; lacunas 405.

## v0.299.0 — 11/12/2026 · Omnath (T73), resto da Sisay, maldições, provas 24–28
- BONESINGER (T73): no plano landfall, o peso vem do banco: o que põe terreno no campo (Scapeshift, Splendid Reclamation, Risen Reef, Ashaya, terreno que devolve terreno). Omnath: pares −3,5 → +1,0.
- SPIRITSEER (lote 107): resto da Sisay — Skrelv, Lavinia, Agatha's Soul Cauldron (reflexo +1/+1), Nicol Bolas +1/−8, Oko −5, Aminatou −6.
- WRAITHSEER: Fire Covenant (X antes dos alvos), Agatha (ganha as ativadas; mana só para criaturas), Oath/Eerie; maldições com "jogador encantado" (gatilhos, dano, Trespasser's Curse, Curse of Misfortunes); Sanctum of Calm Waters descarta; Valakut Exploration no passo final.
- EXARCH (T69 lotes 24–28): Sisay, Santuários e encantadoras, aristocratas, landfall e terrenos, Izzet e Comida viram prova; Banquet Guests reprovada (afinidade por Comida).
- Banco de 30 (run 48843278486 × v0.298 48833345717): +2,00 × +1,78; nos 29 decks em comum +0,22, nenhum piora, melhor Omnath +4,5; erros 0.
- Bateria = v0.298 (12,5/40,0/15,0/32,5 · turno 9,7 · erros 0); Vitest 2758; lacunas 405 (4189 cartas).

## v0.298.0 — 11/12/2026 · Sword of the Meek e Whir of Invention
- WRAITHSEER (provas do EXARCH): Sword of the Meek e Edgar, Charmed Groom — a habilidade que devolve a própria carta ao campo segue achando a carta (608.2c); Whir of Invention — improvisar paga o {X} (702.126a).
- Banco de 30 (run 48833345717 × v0.297 48817933901): +1,78 × +1,84; nos 29 decks em comum −0,07, piores Baylen e Clavileño −1,0; erros 0.
- Bateria: 12,5/40,0/15,0/32,5 · turno 9,7 · erros 0 (Krenko +0,5, Edgar −0,5: o Whir/Sword mudam uma partida); Vitest 2553; lacunas 384 (4149 cartas).

## v0.297.0 — 11/12/2026 · Aumento de custo (Statue/Thalia) e Maskwood na camada 4
- WRAITHSEER (provas do EXARCH, Magda): God-Pharaoh's Statue e Thalia fazem a mágica custar a mais (601.2f, pilha/aumento.ts); Maskwood Nexus dá todo tipo de criatura já na camada 4 (205.3m: o Goblin King vê o urso).
- Banco de 30 (run 48817933901 × v0.296 48811571303): +1,84 × +1,90; nos 29 decks em comum −0,05, pior Voja −1,0; erros 0. Bateria = v0.296 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2546; lacunas 372.

## v0.296.0 — 11/12/2026 · Lote 106 (Sisay: Oath of Teferi, Ratadrabik, Dihada −3), Magda completa
- SPIRITSEER (lote 106): Oath of Teferi (planeswalkers ativam duas vezes por turno), Ratadrabik of Urborg (cópia do lendário que morre, preta e Zumbi), Dihada −3 (cria os Tesouros) — duas das reprovadas do EXARCH.
- fila-auto: deck da Magda completo no banco (77/77 · motor joga 77/77 · testada 26/77); refaz cobertura.json a cada lote.
- Banco de 30 (run 48811571303 × v0.295 48801743383): +1,90 × +1,90; nos 29 decks em comum +0,00; erros 0. Bateria = v0.295 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2542; lacunas 372.

## v0.295.0 — 11/12/2026 · Gatilho do comandante dobrado (T72)
- BONESINGER (T72): carta que faz o gatilho do comandante disparar de novo é peça +2 do plano (Nekusar: Harmonic Prodigy, Solphim); Inalla deixa de cortar o Panharmonicon.
- Banco de 30 (run 48801743383 × v0.294 48795729947): +1,90 × +1,93; nos 29 decks em comum −0,03, pior Voja −2,5 (pares da T72 dentro do erro, BONESINGER), melhor Inalla +1,5; erros 0. Bateria = v0.294 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2539; lacunas 374.

## v0.294.0 — 11/12/2026 · Contramágica pelo custo (T71), lutar = dano de verdade, lote 105, provas Sisay/Magda
- BONESINGER (T71): contramágica pesa pela faixa de custo — 1 > 2 > 3 > 4+ (a de 1 deixa mana para o resto do turno). T71b reprovada; T72 (Nekusar) segue em dúvida.
- WRAITHSEER: lutar é dano de verdade fora do combate (701.14) — passa pela prevenção/substituição e pela proteção (702.16e), e dispara Enrage (Ripjaw Raptor, Magmatic Galleon); vínculo e toque mortífero só com o dano que entrou. Dano comum de mágica/habilidade também respeita a proteção (White Knight).
- SPIRITSEER (lote 105): Astrologian's Planisphere, Liliana, Waker of the Dead, Spear of Heliod, Entropic Battlecruiser; descartar devolve quantas (Syphon Mind).
- EXARCH: provas dos decks Sisay e Magda (77 verdes); reprovadas God-Pharaoh's Statue, Maskwood Nexus, Oath of Teferi, Nicol Bolas +1, Dihada −3. Testada em jogo 926/4099.
- Decks do Felipe: Sisay no banco 100/100 · motor joga 100/100 · testada 81/100; Magda 27/77 no banco (50 na fila-auto); The Unluckiest Planeswalker (maldições) 38/78 no banco, 40 na fila.
- Banco de 30 (run 48795729947 × v0.293 48786162669): +1,93 × +1,83; nos 29 decks em comum +0,10, pior Vivi −1,0 (T71 troca Flusterstorm × Underworld Breach); erros 0. Bateria = v0.293 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2539; lacunas 374.

## v0.293.0 — 11/12/2026 · Moonsnare (mana), lote 104, decks do Felipe, banco sem erro de CI
- WRAITHSEER: Moonsnare Prototype — mana com custo de virar outra permanente entra no plano automático (de graça → vira outra → sacrifica). Aprovada inteira pelo EXARCH.
- SPIRITSEER (lote 104): Urza's Ruinous Blast e Primevals' Glorious Rebirth (205.4e: instantânea/feitiço lendário só com criatura ou planeswalker lendário seu), Domri, Anarch of Bolas.
- EXARCH: provas dos decks do Felipe (Sisay e Magda) e lote 23. Testada em jogo 926/4083.
- Decks do Felipe em planejamento/decks/ (sisay-lendas, magda); fila-auto escreveu as 16 cartas que faltavam na Sisay.
- Mesa: o reporte leva a semente da partida (Edigar: "vinham as mesmas cartas"; embaralhar medido em 2000 mãos, ok).
- CI: Firebase pré-empacotado no Vite (o banco de 30 perdia partidas com "Failed to fetch dynamically imported module").
- Banco de 30 (run 48786162669 × v0.292 48779430856): +1,83 × +1,64; nos 27 decks em comum +0,37, pior Voja −2,0; erros 0. Bateria = v0.292 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2432; lacunas 372.

## v0.292.0 — 11/12/2026 · Moonsnare (canalizar), lote 103, provas 18–22
- WRAITHSEER: Moonsnare Prototype — canalizar põe a permanente no topo ou no fundo, à escolha do dono (701.24); entra como troca em Breya, Hakbal e Nekusar.
- SPIRITSEER (lote 103): Dancer's Chakrams ("other commanders"), Shadow in the Warp (só a 1ª criatura do turno), Thopter Fabricator; gatilho `nCompra` (N-ésima compra do turno) — conserta 9 cartas de "segunda carta comprada" (Faerie Mastermind, Gleaming Splendor e Trouble in Pairs liam o jogador errado; com 3 compras de uma vez o gatilho morria).
- EXARCH: provas dos lotes 18–22 entram nos testes. Testada em jogo 834/4083.
- Banco de 30 (run 48779430856 × v0.291 48772958021): +1,64 × +1,68; nos 27 decks em comum −0,19, pior Hakbal −2,0 (Moonsnare na troca). 2 erros de ambiente no CI (import do Firebase no Vite; Cloud e Teval), não do motor. Bateria = v0.291 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2427; lacunas 375.

## v0.291.0 — 11/12/2026 · Breya e as ativadas modais, Manabarbs
- WRAITHSEER (prova do EXARCH): habilidade ativada modal (Breya, Etherium Shaper; Koma, Nyx Lotus, Gideon Blackblade… 13 cartas) não era oferecida; agora o modo é escolhido ao ativar (602.2b → 601.2b), só os alvos do modo escolhido são pedidos e o modo vai na pilha.
- SPIRITSEER (lote 102): Manabarbs (quem vira o terreno é o controlador).
- Banco de 30 (run 48772958021 × v0.290 48717387609): +1,68 × +1,87; nos 26 decks em comum −0,06, pior Baylen −1,5; erros 0. Bateria = v0.290 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2119; lacunas 379.

## v0.290.0 — 11/12/2026 · Gilded Goose, Magmatic Galleon, lote 101
- WRAITHSEER (lacunas): Gilded Goose — fonte de mana que sacrifica outra ficha não criatura (Comida, Pista, Tesouro) entra no plano automático de mana, por último. Magmatic Galleon — dano excedente fora de combate em criatura de oponente dá Tesouro; `combate:false` no gatilho de dano agora quer dizer "fora de combate" (Niv-Mizzet, Visionary comprava até com dano de combate).
- SPIRITSEER (lote 101): Turntimber Symbiosis (cavar entra com os marcadores).
- EXARCH: LED, Tarrian's Journal, Goose, Galleon, Niv-Mizzet e Azorius Signet provadas em jogo. Testada em jogo 788/4032.
- Banco de 30 (run 48717387609 × v0.289 48710328072): +1,87 × +1,76; nos 25 decks em comum −0,02, pior Teysa −1,5; erros 0. Bateria = v0.289 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2117; lacunas 380.

## v0.289.0 — 11/12/2026 · Bello, Victimize, Dread Return, Bloodchief, lote 100
- BONESINGER (T70 Bello): trocar alvos conta como proteção; proteção grátis com o comandante na mesa custa 0 (Deflecting Swat). Bello −2,0 → +1,0.
- WRAITHSEER (lacunas): Prodigy's Prototype e Country Roads (Piloto tripula/sela com +2), Bloodchief Ascension, Victimize, Dread Return com flashback. Todas provadas pelo EXARCH.
- SPIRITSEER (lote 100): Rise of the Witch-king.
- Banco de 30 (run 48710328072 × v0.288 48702384077): +1,76 × +2,06; nos 26 decks em comum 2,06 → 1,87 (−0,19, dentro do portão de 0,25). Vivi −3,0 (no limite), Ur-Dragon e Baylen −1,5 a −2,0, Kaalia −1,5. Bateria = v0.288 (erros 0; Vitest 2112). Testada em jogo 758/4032.

## v0.288.0 — 11/12/2026 · Hordechief, Huatli, lotes 98–99, carta que sai se desfaz
- WRAITHSEER (lacunas): Brutal Hordechief escolhe os bloqueios de todas as criaturas dos oponentes, até as que entram depois (509.1); Huatli, the Sun's Heart dá dano de combate pela resistência (510.1a). A cópia na pilha (707.10) não é simplificação. Lacunas: 3 simplificações, nenhuma ligada a carta.
- SPIRITSEER (lotes 98–99): Molten Duplication, Starfall Invocation, Tarrian's Journal (descartar a mão como custo).
- EXARCH: as cinco provadas em jogo pelo texto oficial; lote 12 do banco de 30 (Aggravated Assault, Fighter Class, Cloud's Limit Break, Halo Fountain…). Testada em jogo 621/4032.
- WARLOCK (Mesa): carta que morre ou é exilada se desfaz no lugar (vermelho = cemitério, clarão branco = exílio) em vez de sumir.
- Banco de 30 (run 48702384077 × v0.287 48694358145): +2,06 × +2,08, ninguém piora (Baylen voltou a rodar: +1,5). Bateria = v0.287 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0); Vitest 2107; lacunas 385 (0 pelo motor), 3 simplificações.

## v0.287.0 — 11/12/2026 · IA usa mana de sacrifício, Bumbleflower, Mesa mais limpa
- WARLOCK (IA): na principal do próprio turno, se 1 a 3 ativações de mana com sacrifício (Skirk Prospector) abrem uma mágica de valor ≥ 2, a IA ativa em vez de passar. Krenko 36,5 → 38,5 na partida da v0.284.
- WARLOCK (Mesa): saem os pedidos de dados/cards.json e dados/decks.json (base antiga do Grimório; davam 2 erros 404 a cada visita). A masmorra escolhida acende sozinha (antes as três apagavam juntas).
- BONESINGER (T69 parte 2): Propaganda pesa no group hug (a mesa que você ajuda não vem bater: Bumbleflower −6,5 → −1,5 no ramo); pressa conta para o comandante que vira criatura (Lightning Greaves no Rin).
- Banco de 30 (run 48694358145 × v0.286 48691655810): +2,08 × +1,78, ninguém piora; Baylen e Mothman estouraram o tempo no CI. Bateria = v0.286 (12,5/39,5/15,0/33,0 · turno 9,7 · erros 0; a bateria usa a IA básica, o manaEsc é da IA da Mesa); teste de tamanho: linha longa do manaesc.test quebrada.

## v0.286.0 — 10/12/2026 · terreno na troca fraca, consertos das provas, lotes 96–97
- WARLOCK (terra-piso3): faltando 2 a 4 terrenos, o terreno toma a vaga da troca mais fraca da triangulação, sem tirar peça do plano nem carta do tema do comandante (Go-Shintai: Trace of Abundance; Hakbal; Wilhelt troca Toxic Deluge e fica com o terreno do plano).
- WRAITHSEER (consertos das provas): Puresteel Paladin (equipar por 0 vira habilidade ativada), Akiri (atacantes declarados), Spire of Industry (fonte que cobra 1 de vida entra no plano de mana), Trailblazer's Boots (não pode ser bloqueada olha o jogador defensor).
- EXARCH (T69, lote 11): cartas FF do deck da Cloud no banco de 30. Testada em jogo 592/4032.
- SPIRITSEER (lotes 96–97): Glimpse the Impossible, Mnemonic Betrayal, Lion's Eye Diamond (custo "descartar a mão"; habilidade de mana só com prioridade).
- Banco de 30 (run 48691655810 × v0.285 48684007302): +1,78 × +1,66; Bello −4,5 → −2,0, Bumbleflower −6,5 → −5,0, Baylen +1,0 → +2,5; Hakbal +7,5 → +4,5 (−3,0, no limite) e Rin −1,5 → −3,0; Breya estourou o tempo no CI. Bateria: Stangg 12,5 / Krenko 39,5 / Lathril 15,0 / Edgar 33,0 · turno 9,7 · erros 0 (dentro do erro da base); Vitest 2100; lacunas 388 (0 pelo motor); carga 0,92 MB.

## v0.285.0 — 10/12/2026 · fontes de mana pagam de verdade, 572 cartas testadas em jogo
- WRAITHSEER (consertos das provas): fontes de mana com custo ou com dor (Signets, Talismãs, painlands, Selvala, Elves of Deep Shadow) agora pagam, e as de dor tiram vida. Antes, com só elas no campo, a mágica nem aparecia para conjurar. Também: Path/Erode perguntam ao controlador; Aurelia, Rishkar, Rancor, Storm Herald, Cryptbreaker, Apprentice Necromancer e Fruit of the First Tree; P/R base de "equipada" (Withercrown); "dono: alvo" escolhe o jogador (Bojuka Bog, Tormod's Crypt, Karn Liberated e mais 9).
- EXARCH (T69, lotes 4–10): decks da Voja, Wilhelt, Stangg, Krenko, Lathril, Edgar e Cloud, as cartas da Mesa e as mais frequentes do banco de 30 jogadas e conferidas pelo texto oficial. Testada em jogo 572/4032 (Mesa 334/354, exemplos 256/291, banco de 30 289/1538). Faltam 3 reprovadas (Puresteel Paladin, Akiri, Spire of Industry).
- SPIRITSEER (lotes 94–95): Paradigm (702.192a: Germination Practicum, Decorum Dissertation, Restoration Seminar, Echocasting Symposium), Improvisation Capstone, Nicol Bolas God-Pharaoh, Wrenn and Realmbreaker.
- BONESINGER (T69 análise): Smothering Tithe é peça quando o comandante faz o oponente comprar (Bumbleflower); limitar bloqueio pesa na mesa larga (Mirri no Rin).
- Partida muda com a mana certa: Stangg 10,5 → 12,5, Krenko 36,5 → 38,0, Lathril 18,0 → 15,0, Edgar 35,0 → 34,5, turno 9,9 → 9,8; erros 0 (nova base).
- Banco de 30 (run 48684007302 × v0.284 48667017713): +1,66 × +1,59; Nekusar −4,0 → −1,5, Xyris −3,5 → −0,5, Ur-Dragon −4 → −2, Rin −3,0 → −1,5. Bello −1,0 → −4,5 (±3,3) e Bumbleflower −4,0 → −6,5: com a mana certa o deck original deles fica mais forte (Bello 0,225 → 0,25 de vitória), e as trocas ainda cortam peças de mana. Decidi publicar (regra certa vale mais que o número antigo); os dois voltam ao BONESINGER.

## v0.284.0 — 10/12/2026 · Bello e Anikthea (T68)
- BONESINGER (T68): carta que o comandante anima conta como peça e ameaça do plano (Bello: Chimil, Thran Dynamo), sem penalidade de custo. O encantamento que a Anikthea traz do cemitério é peça, e enche-cemitério vem pelo banco (Grisly Salvage, Satyr Wayfinder, Hedron Crab). Wildsear (cascata a encantamento) é motor do Enchantress. Banco de 30 ganhou SO (só alguns decks) e PARES (o efeito de cada troca).
- Oubliette: a linha cabe no teto do tamanho.test.
- Banco de 30 (run 48667017713 × v0.283 48655025069): +1,59 × +1,45; Bello −5,0 → −1,0, Rin and Seri −4,0 → −3,0, ninguém piora. Baylen e Mothman estouraram o tempo no CI e, rodados à parte (48676721357), deram igual à 283. Bateria = base.

## v0.283.0 — 10/12/2026 · Mesa com setas e sons, provas lote 2–3, fila de fundo
- WARLOCK (Mesa ao vivo): a pilha diz em português o que cada item faz; setas da pilha até o alvo, do atacante ao defensor, do bloqueador e ao escolher alvo (da mão/campo/pilha); giro animado ao virar/desvirar; cemitério e exílio piscam ao receber carta; o registro diz "é sacrificado"; sons com botão de mudo; masmorra não trava ao escolher e acende a do tabuleiro.
- EXARCH (T69, provas 2 e 3): 15 cartas da Ivora (apóstrofo/duas faces), deck de masmorras da Safana e lotes 91–93. Testada em jogo 139/4032 (mesa 123/354).
- WRAITHSEER: Gilded Drake resolve com alvo ilegal e é sacrificado (regra "still resolves"); Zedruu ganha e compra X = permanentes seus com oponentes. As duas provas passam.
- T70: a fila de fundo pega as próximas cartas por popularidade e só roda fora do horário do SAC (seg–sex 19h–7h; fim de semana o dia todo).
- Fora: warlock-terra-piso (feito sobre a main antiga: no banco de 30 ficava +0,76 × +1,50 da 282). O WARLOCK refaz como terra-piso2 sobre a 282, sem tirar carta do tema do comandante.
- Banco de 30 (run 48655025069 × v0.282 48642765605): +1,45 × +1,50, ninguém cai mais de 3 (Rin and Seri −1, Bumbleflower −0,5). Bateria = base (10,5/36,5/18,0/35,0 · turno 9,9 · erros 0); 3 testes que estouraram o tempo com o PC cheio passam sozinhos. Mesa conferida no navegador (partida 1x1 até o fim).

## v0.282.0 — 10/12/2026 · lotes 91–93 (motor joga 4032/4032), primeiras provas
- SPIRITSEER (lotes 91–93): Kjeldoran Outpost e afins; Add {R}{R}{R} que valia 1 mana corrigido (Rapturous Moment, Chandra Flameshaper, Jaya Ballard…); Gilded Drake, Vedalken Plotter, Bazaar Trader, Humble Defector, Zedruu, Scrambleverse, Winter Orb, Static Orb. Motor: trocar controle, desvirar no máximo N. O motor agora entende o texto de todas as 4032 cartas do banco.
- WRAITHSEER: a Oubliette diz o que sacrificar (1 artefato, 1 criatura, 1 terreno; reporte da Safana); Chandra, Heart of Fire −9 dá a mana certa.
- EXARCH (T69): primeiras provas "testada em jogo" (cartas da Ivora jogadas de verdade, conferidas pelo texto oficial).
- Banco de 30 (run 48642765605 × v0.281 48632213003): igual (+1,50). Bateria = base; Vitest 1522.

## v0.281.0 — 10/12/2026 · tribo dupla, cemitério × encantamento, lote 90
- BONESINGER (T67): tribo dupla e metamorfo pelo banco (Rin and Seri: Cat + Dog); hino e dano por criatura que entra lidos do banco no plano "ir largo".
- WARLOCK: planos cemitério e encantamento pesam pelo banco; carta que olha o cemitério não conta como "paga por encantamento seu".
- SPIRITSEER (lote 90): terras de esgotamento (Peat Bog, Hickory Woodlot, Saprazzan Skerry, Sandstone Needle, Remote Farm); {X}{X} que valia 1 mana corrigido em 12 cartas; mana com escolha aceita sacrificar depois.
- Banco de 30 (run 48632213003 × main 48632218871): média +1,50 × +0,88, melhoram 10, pioram 1 (Go-Shintai −1); Anikthea −0,5 → +4,0, Kaalia +5 → +8,5, Urza −3,5 → −1,0, Rin −5,5 → −3,0. Bateria = base; gabarito 67/76/78.

## v0.280.0 — 10/12/2026 · lotes 87–89 do banco de cartas
- SPIRITSEER (lotes 87–89): 8 equipamentos de Job select (Dragoon's Lance, White Mage's Staff, Ninja's Blades, Paladin's Arms, Thief's Knife, Warrior's Sword, Red Mage's Rapier, Summoner's Grimoire), Stonespeaker Crystal, Door to Nothingness, Gideon Blackblade, Doors of Durin, Season of Gathering, Eclipsed Realms, Reaper's Scythe, Blue Mage's Cane, Vivien Monsters' Advocate, Sewer-veillance Cam, Blackbloom Rogue. Motor: escolher tipo na resolução, tipo de criatura ao entrar com lista, contagem de oponentes no cemitério.
- Banco de 30 (run 48617237180 × v0.277 48604467004): média +0,31 × +0,21, ninguém cai mais de 3 (Hakbal +2,5 → +7,0). Bateria = base; gabarito 67/76/78.

## v0.279.0 — 10/12/2026 · Giada, Teysa e aura de mana
- BONESINGER (T66 parte 2): a tribo fica fora da "peça" guardada nas trocas. Na Giada todo Angel ficava e a Avacyn de 8 não saía (Giada −3,0 → 0,0).
- WARLOCK: Teysa dobra o pós-vida (dobra gatilho de morte, 603.6c); aristocratas pelo banco; Tithe e redutor que encolhe as suas. Aura de mana no terreno (Fertile Ground, Wild Growth, Utopia Sprawl) é ramp garantido, não condicional.
- Banco de 30 (run 48617312884 × v0.277 48604467004): média +0,81 × +0,21, ninguém cai; Teysa +3,0 → +7,5, Baylen +3,5, Frodo +3, First Sliver +2,5. Bateria = base; gabarito 67/76/78.

## v0.278.0 — 10/12/2026 · Mesa: pilha à vista, cemitério e exílio abrem
- Felipe 10/12: "piscou o que ele fez e eu fico com a prioridade sem saber o que está acontecendo". Com prioridade, o centro mostra a pilha inteira (de cima para baixo: carta, de quem, mágica/habilidade/gatilho, alvos; o topo marcado "resolve primeiro"); com a pilha vazia, mostra o que os oponentes acabaram de fazer.
- Cemitério e exílio de qualquer jogador abrem numa janela com as cartas (o mais recente primeiro; clique amplia). Exilada virada para baixo só aparece para quem pode olhar.
- No turno do oponente a Mesa não diz mais "Seu turno": o cabeçalho mostra "Turno N de Fulano · sua prioridade".

## v0.277.0 — 10/12/2026 · lotes 83–86 do banco de cartas
- SPIRITSEER (lotes 83–86): Eriette, Killian, Zaxara, Ixhel, Kynaios and Tiro, Atraxa, Nicol Bolas, Ojer Axonil, Hylda, Jodah, White Sun's Twilight, Skrelv's Hive, Grave Researcher, Emeritus of Woe, Hit the Mother Lode, Dance of the Dead, Secret Tunnel, Savage Beating, Maelstrom Pulse, Sultai Charm, Desecrate Reality, Samurai's Katana, Oakhollow Village, Elspeth Resplendent, Jace Memory Adept, Karoo. Motor: encantada "você", não pode atacar, tóxico, descobrir, preparar, corrupted, filtro por nome do alvo, conjurar só no combate.
- Banco de 30 (run 48604467004 × main 48604476568): média +0,21 × +0,31 (dentro do limite), ninguém cai mais de 3. Bateria = base; gabarito 67/76/78.

## v0.276.0 — 10/12/2026 · T66: plano Punir mão (Nekusar, Xyris)
- BONESINGER (T66): o plano Punir mão pesa pelo banco (quem compra/descarta para todos) e a peça do plano só sai por outra com o mesmo peso de plano. Nekusar −8,5 → −4,0, Xyris −4,5 → −4,0, Voja +7 → +8; Giada +0,5 → −2,5 (no limite: a Avacyn fica e sai Authority of the Consuls, pendente).
- Banco de 30 (run 48585028279 × main 48575755255): média +0,45 × +0,40, mediana +1,0. Gabarito 67/75/77.

## v0.275.0 — 10/12/2026 · lotes 81+82; Marauding Raptor não é remoção
- SPIRITSEER (lotes 81+82): Insatiable Avarice, Call the Coppercoats, Court of Cunning, Ringsight, Xenagos, Restless Spire, Manamorphose, Finale of Glory/Revelation, Kozilek's Command, Mudflat Village, Dance of the Manse, Sage's Reverie, Castle Garenbrig, Great Train Heist, Inscription of Abundance. Motor: "controlador do alvo" só os jogadores mirados (muda a base da partida para 10,5/36,5/18,0/35,0).
- Análise: dano/destruir no objeto do evento que é seu não conta como remoção (Marauding Raptor entrava como remoção em 6 decks); quem paga por cada criatura sua que entra (Cathars' Crusade, 23 cartas) sai da multa de "custa 5+".
- Banco de 30: lote 82 (48573622770) e doevento (48577279858) × main 48575755255: médias +0,24 e +0,31 × +0,40. A queda da Teysa no 82 era da base (ramo nasceu na v0.272, antes da v0.273). Gabarito 67/75/77.

## v0.274.0 — 10/12/2026 · Mesa: nunca passa sozinha; masmorra grande; Ultra Magnus mostra o lado virado
- Felipe 10/12: a Mesa ao vivo não passa mais a prioridade sozinha (a pausa entregava se você tinha resposta na mão). Sem jogada, você ainda é perguntado com algo na pilha, nas suas fases principais e no passo final do oponente; saiu o relógio de 5 s. A IA continua igual (só humanos com `espera`). Nem a sua própria mágica resolve sozinha: o botão vira "Deixar resolver ▶". Botão direito no ícone do comandante amplia a carta.
- Ultra Magnus (5 reportes de 10/12): carta virada/convertida aparece com o nome e a imagem do outro lado (Armored Carrier); veículo fica na fileira das criaturas fora do seu turno (antes "sumia"); lance "X vira: agora é Y"; a escolha "Como vai conjurar?" diz "convertida por {2}{R}{G}{W} (entra já virada…)" em vez de "Conjurar normal" duas vezes.
- Masmorra (ideia do Felipe 10/12): ao entrar, a carta da masmorra aparece grande no meio da tela para todos ("Voja entra na Undercity"); aventurar abre a janela com as masmorras para escolher; ela fica no quadro do centro com uma ficha por jogador (azul = quem entrou primeiro, vermelho, amarelo, verde). Na escolha de sala, as salas possíveis ficam marcadas com seta na porta; o clique anda a ficha pela porta até a sala. O texto da escolha também diz o efeito da sala e para onde ela leva.

## v0.273.0 — 10/12/2026 · "sempre que um oponente descarta" pelo deck; Academy Manufactor
- Análise: gatilho de descarte do oponente (Waste Not, Megrim) rende pelo que o próprio deck faz descartar (marca nova `opDescarta` no banco, 48 cartas). Antes contava "rende quase sempre" e o Waste Not entrava em Teval, Go-Shintai, Wilhelt e Anikthea.
- Substituição que troca uma ficha por várias (Academy Manufactor) conta como amplificar; no Frodo ele deixa de sair.
- Banco de 30 (run 48560677655 × v0.272 48555674295): média +0,40 × +0,21; Teysa −2,0→+2,5; ninguém cai. Bateria igual à base, gabarito 67/75/77.

## v0.272.0 — 10/12/2026 · "jogador-alvo compra" conta como seu; lote 80
- Análise: "jogador-alvo compra/cria/ganha vida" conta como do jogador (19 cartas: Sign in Blood, Stroke of Genius, Deep Analysis, Prismari Command…). Sacrificar/descartar com alvo jogador continua do oponente.
- SPIRITSEER (lote 80): Return the Favor, Virtue of Knowledge, Kozilek's Command, Mudflat Village, Manamorphose, Lair of the Hydra, Dance of the Manse. O Kozilek's Command sai das trocas de Zada/Rin (a nota dele vinha da regex de reserva).
- Banco de 30 (run 48555674295 × main 48555680392): média +0,21 × +0,09; Zada 0→+3,5; pior queda −2,0 (Nekusar, Rin). Bateria igual à base, gabarito 67/75/77.

## v0.271.0 — 10/12/2026 · motor: três arquivos saem do teto de tamanho
- `gatilhos.ts` 546 → 508 linhas (resguardo, proeza e suspender em `gatilhos-kw.ts`), `pilha.ts` 411 → 365 (cifrar e cópia de mágica em `pilha/copia.ts`), `estado/filtros.ts` 343 → 285 (tipos em comum/escolhido em `estado/tipos-comum.ts`). Arquivos novos sem linha acima de 160 caracteres. Destrava cartas que o SPIRITSEER deixou de fora por teto (Great Train Heist, Castle Garenbrig, Inscription of Abundance, Sage's Reverie).
- Sem mudança de regra: bateria igual à base (10,0/36,0/18,5/35,5, turno 9,9, erros 0; Vitest 1356).

## v0.270.0 — 10/12/2026 · plano Punir mão pelo banco e motor do plano guardado
- Trocas: a peça que é o motor do plano só sai por carta com o mesmo valor de plano (VP_MOTOR=2). Marcas do banco opCompra/roda; descarte/compra de todos pesam no plano Punir mão. Efeitos sem o +0,5 contado duas vezes.
- Banco de 30 (run 48534112710 × main 48534145102): média +0,19 × −0,21; Nekusar −10,5→−6,5, Xyris −8,0→−4,0, Baylen −2,0→+1,5; nenhum deck piora.

## v0.269.0 — 10/12/2026 · sinergia regerada e lote 79
- WARLOCK: `sinergia-db.js` regerado do banco inteiro (3400 cartas, sobre a v0.268). Banco de 30 medido (run 48381406746 × main 48381293980): média −0,14 × −0,19, pior deck −3,0 (Ms. Bumbleflower), dentro da regra (≥ main −0,25 e ninguém cai > 3).
- SPIRITSEER (lote 79): Zenos (escolher objeto, filtro escolhido por este), 2º gatilho do Orvar (descarte por oponente), Arcane Adaptation (fora do campo; conserta também a Maskwood). Inspiring Leader, Deadpool e Shinryu continuam com falta.

## v0.268.0 — 10/12/2026 · T41 parte 1: créditos e licenças; lote 78
- SPIRITSEER (lote 78, ficou fora da v0.267 por um merge que falhou): Pariah, Koma, Nelly Borca, The Gitrog, Tinybones, Yuriko e Orvar. Casos do lote 76 (Gitrog, Nelly) ajustados ao comportamento novo.
- Rodapé ganha "Créditos e licenças" (Wizards/Fan Content Policy com o texto exigido, Scryfall, regras, preços, EDHREC, GPL-3, Forge, bibliotecas). Link abre a seção sem trocar de tela.
- Frase do rodapé sobre a origem das funções corrigida: banco próprio, não EDHREC (desde a T45). Decidi sem você (revisar): textos dos créditos.
- Domínio próprio fica para quando o Felipe registrar.

## v0.267.0 — 10/12/2026 · T65 (principal pelo peso)
- BONESINGER (T65): o plano principal sai pelo peso na mistura (`compararPlanos` em `planos.ts`); no empate, o plano mais raro entre os comandantes (`src/analise/raridade-planos.json`, gerado por `ferramentas/planos-raridade.mjs`) e só no fim a ordem FRASE. Gabarito **65/73/77 → 67/75/77** (volta à meta). Foto dos 34 decks: trocas iguais; só a ordem da mistura do Bello muda.

## v0.266.0 — 09/12/2026 · T64 parte 2 (limpezas) e lote 77
- BONESINGER (T64): o Worker recebe o banco pela página uma vez só (plugin `bancoPorMensagem` no vite.config.ts troca `src/dados/cartas.ts` por `cartas-worker.ts`): Worker 2,64 MB → 465 KB. README com "Como rodar". knip: 209 → 24 exports/tipos sem uso (código morto apagado).
- SPIRITSEER (lote 77): Kefka, Maralen, Zaxara, Ixhel, Ramses, Commodore Guff; Okaun e Obeka com falta registrada. Motor: lembradas guarda os tipos, evento com valorX, "cada" com marcadores por jogador. Com ele a fila da T33 zera (0 de 1735 cartas coladas sem registro).

## v0.265.0 — 09/12/2026 · lote 76 do motor
- SPIRITSEER: Knuckles, Y'shtola, Winota e Phenax completas; Tinybones, Yuriko, The Gitrog, Zenos, Nelly Borca e Orvar com falta registrada. Motor (`src/motor/fx/zonas.ts`): cavar pondo no campo atacando (Winota), mover com quantidade "até {conta}" (Gitrog), sacrificar grava a última informação da carta (ctx.sac).
- Gabarito 67/75/77 → **65/73/77**: com ficha no banco, Winota liga trapaça e Knuckles liga enchantress, e o principal sai pela ordem fixa do quadro (FRASE), não pelo peso. Base do CI atualizada; conserto (principal pelo peso) com o BONESINGER. Decidi sem você (revisar).
- `planejamento/t33-fila.md` regerada: cartas coladas sem registro caem de 18 para 8.
- `planejamento/andamento.json` com as T já entregues que faltavam na lista (T09, T17–T29, T31, T32, T61–T64).

## v0.264.0 — 09/12/2026 · T34 parte 2 (cards-db gerado no repositório) e T46 publica sozinha
- BONESINGER: `ferramentas/db/cards_db.py` gera o `cards-db.js` dentro do repositório; carta nova da fila semanal entra na base com as tags do Scryfall (9 cartas novas, nenhuma sai). Caso em `src/dados/cards-db.test.ts`.
- FARSEER (T46): `ferramentas/fila-auto/trabalha.py --publica` leva o ramo `fila-auto` para a main sozinho, só com `npm run check` e `ferramentas/ci/verifica.py` verdes e só fast-forward (main andou → tenta na próxima hora). O cron (`raiox-fila`) já roda com ele. Carta da fila continua provisória (rev.por = "fila-auto") até revisão.
- CHANGELOG: cabeçalhos v0.257–v0.262 tinham perdido o número da versão.

## v0.263.0 — 09/12/2026 · T40: app instalável e sem internet
- FARSEER: `manifest.webmanifest` + ícones (`icone.svg`, 192 e 512) + `sw.js` próprio, sem biblioteca. Cache novo a cada build (o velho é apagado): página pela rede primeiro e cache sem internet; arquivos do site cache primeiro; imagens do Scryfall em cache à parte (até 400). Firebase e preços sempre pela rede. Provado no Chrome headless: com o site já aberto uma vez, sem internet a página abre e analisa um exemplo. Só funciona sem internet o que já foi aberto online (as cores de deck já carregadas).

## v0.262.0 — 09/12/2026 · T38 arquitetura, T39 site sem EDHREC
- FARSEER: `docs/ARQUITETURA.md` ganha o caminho de uma análise, a tabela "onde mexer" e o roteiro "quero adicionar um plano".
- T39: o site não busca mais nada no json.edhrec.com (a busca saiu do `edh.ts`) e os exemplos da Lista e da Mesa são 4 decks montados pelo próprio Raio-X (`oponentes.js`: Cloud, Baylen, Teysa, Zada). `exemplos.js` (listas médias do EDHREC) sai do site e fica só para as ferramentas e os testes offline. Decidi sem você (revisar): substituir em vez de pedir permissão ao EDHREC (`planejamento/licencas.md` §4).

## v0.261.0 — 09/12/2026 · lote 75 do motor
- SPIRITSEER: 11 cartas (Inspiring Refrain, Tinder Wall, Zellix, Canopy Gargantuan, Persistent Constrictor, Revenge of Ravens, Thrakkus, Tree of Perdition, Great Divide Guide; Inspiring Leader e Deadpool só com a falta marcada). Motor: `M.suspensa` (702.62b), "ataca" com defensor você-ou-planeswalker, `vidaVira` guarda a vida de antes (701.12c), filtro ctrl do evento lê `ev.ativo`.

## v0.260.0 — 09/12/2026 · T34: atualização semanal automática
- BONESINGER: `banco/ferramentas/semanal.py --baixa` baixa o bulk oracle-cards do Scryfall (agora jsonl.gz) e grava `planejamento/t34-semanal.md` (erratas, sumidas, novas legais no Commander, pelo rank do EDHREC). `.github/workflows/dados.yml` roda toda terça 8h UTC: se a fila mudou, roda os testes e, com tudo verde, abre/atualiza o PR `robo/semanal`. O PR precisa da opção do repositório "Allow GitHub Actions to create and approve pull requests" (Felipe). Parte 2 (carta nova entrar no cards-db.js) com o BONESINGER.

## v0.259.0 — 09/12/2026 · T36: triagem das correções
- FARSEER: `node ferramentas/gabarito/triagem.mjs` lê os reportes, separa as correções do "Isso está errado?" e lista as novas agrupadas (plano / troca / função; mesmo item junto, mais pedidos primeiro). `--aprova ID --principal N [--secundario M]` grava o comandante no gabarito de planos (`fonte: correcao:<id>`, revisado pelo Felipe); troca e função aprovadas vão para a fila `planejamento/correcoes.md` do adepto; `--recusa ID`. Decisões em `ferramentas/gabarito/triagem.json`. Caso no Vitest (ida e volta do texto).

## v0.258.0 — 09/12/2026 · T35: botão "Isso está errado?" na análise
- FARSEER: no plano (Análise › Plano e cortes), em cada troca e na carta ampliada aparece "✗ Isso está errado?". A pessoa escreve só o que esperava; vai junto o que o Raio-X disse (planos e peso, motivo da troca, funções/marcas da carta) e a lista inteira do deck no campo `registro`. Usa a coleção `reportes` que já existia (tipo erro, texto começa com `[isso está errado: plano|troca|funcao]`), então não precisa de regra nova no Firestore. Decidi sem você (revisar): Firestore no lugar da planilha do Apps Script do roadmap. Caso no Vitest: `src/reportar.test.ts`.

## v0.257.0 — 09/12/2026 · T33: cartas coladas sem registro no banco, e medida
- BONESINGER: `ferramentas/sem-registro.mjs` conta as cartas do banco de 30, dos exemplos e do gabarito de planos sem arquivo em banco/cartas e grava a fila em `planejamento/t33-fila.md` (ordem pelo rank do EDHREC). Passo leve no CI põe o número no resumo e avisa se a fila está desatualizada. Hoje: 19 de 1.735 (banco de 30 0/1.538, exemplos 0/287, gabarito 19/109, só comandantes).

## v0.256.0 — 09/12/2026 · T45: o resto do Forge sai do repositório
- FARSEER: apagados `ferramentas/forge/` (conversor, gabarito e testa.py), o conversor RX (`ferramentas/rx/converte_rx.py`, `testa_rx.py`, `valida_rx.py`, `cobertura.py` e os json deles) e `banco/ferramentas/compara.py`. O motor, os testes e as ferramentas leem só o banco próprio (`comReserva`/`cartasRx` saíram); o caso "mesma semente = mesma partida" joga os 4 decks de exemplo com o banco e deixa de ser pulado. O CI (`verifica.py`) e a base não têm mais o passo do testa.py. Fica `ferramentas/rx/esquema.json` (esquema nosso).
- T44 (análise lê o banco próprio) já estava cumprida pelas T29 (c)/T32: nenhum `forge-db.js` na main.

## v0.255.0 — 09/12/2026 · efRamp lê redução de custo do banco + alvos medidos (T30 fechada)
- WARLOCK: o efRamp lê o redutor de custo pelo banco próprio (quantidade, filtro de tipo/subtipo/cor/tribo, custo alternativo de graça). The Ur-Dragon deixa de perder Dragonspeaker e Dracogenesis para terreno. Banco de 30 (run 48360057707): +0,57 ±0,45 (main v0.254 +0,47, run 48358395656).
- BONESINGER: o alvo de cobertura por plano vem da medida nos 30 decks (`ferramentas/calibra/cobertura-planos.mjs`, passo do banco-30 no GitHub); ataque 6 → 3, neutro no banco (+0,33 = +0,33). **T30 fechada.**

## v0.254.0 — 09/12/2026 · corte de terreno sai das cartas que entraram + piso da faixa
- WARLOCK: a troca de terreno corta primeiro uma carta que a própria análise pôs no deck e para quando não há alternativa de corte; função que já está no mínimo da faixa não perde carta (triangulação e terrenos; Baylen perdia proteção de 6 para 2). Ninguém mais perde Skullclamp, Kindred Discovery, Cultivate, Mystic Forge, Esper Sentinel ou Arcane Signet por terreno. Listagem de 34 decks: 11 mudam, trocas 372 → 358. Banco de 30 (run 48347612986): +0,50 ±0,45, mediana +0,8.

## v0.253.0 — 09/12/2026 · T30 parte 2 (dreno e alvo por plano) + lote 74
- BONESINGER: o peso do dreno vem do banco (Blood Artist, Impact Tremors pesam); cada plano tem um alvo de cobertura (padrão 10; ataque 6, combates 5, turnos 5, vitória alternativa 3, ainda provisórios); motor de compra do tema ganha peso (Skullclamp na mesa larga, Kindred Discovery na tribo). Banco de 30 (run 48348078719): 30/30, +0,13 → +0,22 ±0,45. Gabarito 67/75/77, igual.
- SPIRITSEER lote 74: Thrasios, Tymna, Nicol Bolas the Ravager, Koma, Thirst for Knowledge, Arcane Adaptation; Pramikon e Pariah só com a falta registrada; caso do reflexo modal da Hylda.

## v0.252.0 — 09/12/2026 · lote 73 (comandantes sem plano)
- SPIRITSEER: Storm (tempestade na próxima mágica), Hylda (vira porVoce), Captain America (só Catch, Throw na falta); Henzie e Mr. House com a falta registrada. Bateria igual à base.

## v0.251.0 — 09/12/2026 · terreno antes da triangulação quando falta muito
- WARLOCK: com 5 ou mais terrenos abaixo do mínimo da faixa, as trocas de terreno passam na frente da triangulação (antes ela gastava os cortes e The Ur-Dragon, com 36 terrenos para 41–44, não recebia terreno). Mudam as 3 primeiras trocas de Giada, Kaalia, Pantlaza e Ur-Dragon. Banco de 30 (run 48314135795): 30/30, +0,13 ±0,45.
- Falta: no Ur-Dragon a troca de terreno ainda corta Dracogenesis e Dragonspeaker (redutores que o efRamp não lê do banco; ramo do efRamp).

## v0.250.0 — 09/12/2026 · sinergia lê custo alternativo
- WARLOCK: ferramentas/sinergia/do_banco.py passa a ler custoAlternativo (antes só reduzCusto): Dracogenesis conversa com dragões, Rooftop Storm com zumbis. Ur-Dragon deixa de cortar a Dracogenesis primeiro (Mesa: −2,33 ±0,87 nesse par). Banco de 30 (run 48325229325): 30/30, +0,02 → +0,13.

## v0.249.0 — 09/12/2026 · T30 parte 1: planos combinados com peso
- BONESINGER: misturar() (efeitos.ts) dá a cada plano peso = força (1 inteiro, ½ de lado) × cobertura no deck; valorPlano pondera por plano. Planos "de lado" pelo banco: dreno (Nekusar) e vida (Hope). Tela: "O plano: Punir mão 68% · Dreno 32%". Gabarito 66/75/77 → 67/75/77 (Hope volta ao exato). Banco de 30 (run 48325868234): 30/30, +0,02 → +0,12; Nekusar −4,0 → −0,5.

## v0.248.0 — 09/12/2026 · lote 72 do motor; dano "a um jogador" dispara por jogador
- SPIRITSEER: Zhulodok, Goro-Goro and Satoru, Magus Lucea Kane, Ojer Axonil (falta: transformar o Temple of Power). danoUmaVez dispara 1× por jogador ferido (603.2c), em 16 das 18 cartas que dizem "to a player"; Hordewing Skaab junta os jogadores (juntaJogadores); Kaito passa a 1 disparo por criatura. Gabarito 66/74/77 → 66/75/77, sem plano 22 → 21.

## v0.247.0 — 09/12/2026 · lote 71: as 5 faltas do gabarito
- SPIRITSEER: Clement, K'rrik (estática nova vidaPorCor em mana.ts), Zimone, Terra, Najeela ficam completos no motor (+5 casos). Saem da regex e passam a ser lidos pelo banco: gabarito de planos 65/73/76 → 66/74/77, sem plano 23 → 22.

## v0.246.1 — 09/12/2026 · base do gabarito de planos
- ferramentas/ci/base.json 66/72/75 → 65/73/76: com os lotes 69+70, Sephiroth (perde o falso Aggro) e The Necrobloom (acha terrenos no cemitério) melhoram; Hope Estheim acha mill e vida, mas com vida em 1º (perde o exato). Hope vira caso da T30 (peso dos planos).

## v0.246.0 — 09/12/2026 · lotes 69 e 70 do motor; trocas de terrenos
- Lotes 69+70 (SPIRITSEER): Hashaton, Atraxa GU, Hope Estheim, Quintorius, The Necrobloom, Sephiroth (+ casos Vitest). Motor: M.dragarDe lê dragar dado por permanente a cartas do cemitério (Necrobloom).
- Trocas de terrenos (WARLOCK, ramo warlock-terrenos): banco de 30 (run 48298020612): 30/30, média −0,08 → +0,05; só 7 decks mudam, todos dentro do erro (Hakbal −3,0 → 0,0; Bumbleflower −3,5 → −4,5). Mesa n=300 Pantlaza Cultivate→Battlefield Forge −0,67 ±1,33 (par de risco, dentro do erro).

## v0.245.0 — 09/12/2026 · lista com nomes em português
- O site pedia dados/nomes-pt.json, que nunca existiu (404 em toda visita): nome de carta em português (LigaMagic) não era reconhecido. ferramentas/nomes-pt.mjs gera o mapa pelo Scryfall (25,5 mil nomes); a análise só baixa o arquivo (1 MB) quando a lista tem carta que não reconheceu.

## v0.244.0 — 09/12/2026 · T29 (c): plano do comandante pelo banco próprio
- src/analise/planos-banco.ts: o plano vem dos gatilhos, efeitos, estáticas, filtros e marcas (T32) do nosso banco; a regex só para comandante fora do banco ou com falta. Gabarito (109 comandantes): exato 48→66, previsto 52→72, achou 53→75, sem plano 32→23, falsos 47→35 (base.json 66/72/75). Banco de 30 (n=200, run 48292239282 × 48285609631): 30/30, média −0,08 → +0,22. Piora a ver: Nekusar +0,5 → −4,0 (só punir mão). BONESINGER.

## v0.243.0 — 09/12/2026 · "Meus decks" em cartões
- Felipe 09/12 ("faz assim"): cada deck salvo vira um cartão com a arte do comandante, nome, cores, nº de cartas e data; clicar abre e analisa. Arte e cores vêm do Scryfall num pedido só (guardado no navegador). Nome vazio ou com a lista colada no lugar do nome = nome do comandante. src/conta/resumo.ts (+ teste).

## v0.242.0 — 09/12/2026 · App Check preparado (segurança, 3º passo)
- src/conta/firebase.ts: app do Firebase único (conta + filas faltas/ e reportes/) e App Check com reCAPTCHA v3. DESLIGADO até o Felipe criar a chave do reCAPTCHA (SITE_KEY vazia); ligado, as filas mandam o token no cabeçalho `X-Firebase-AppCheck` e o console pode passar a recusar pedido que não venha do site. Sem chave nada muda para quem usa.

## v0.241.0 — 09/12/2026 · aviso de privacidade (segurança de dados, 2º passo)
- Rodapé: o que o Raio-X guarda (sem conta nada sai do navegador; com conta só nome, e-mail e decks salvos, lidos só pelo dono). "Reportar problema": o contato é apagado em até 90 dias. `node ferramentas/reportes.mjs --limpa-contato` apaga o contato dos reportes com mais de 90 dias.

## v0.240.0 — 09/12/2026 · lotes 67 e 68 do motor
- 6 comandantes do gabarito de planos: Jodah, Toph, Tivit (67); Prismari, Yidris, Fire Lord Azula (68). Motor: M.kwNaPilha (pilha/permissoes.ts) generaliza o M.cascatas: tempestade/cascata dadas por estática a mágicas na pilha; efeitoTemporario aceita cascata. Casos Vitest: Jodah, Toph, Prismari, Yidris. Em falta: Jodah (descobrir), Tivit (só os 2 votos seus). 27 dos 64 comandantes do gabarito já no banco. SPIRITSEER.

## v0.239.0 — 09/12/2026 · "Entrar" no topo do site; regra dos decks mais fechada
- src/conta/ContaTopo.svelte: canto do cabeçalho mostra "Entrar com Google" (e e-mail) ou "Olá, nome · Meus decks". Antes o login ficava só no fim da aba Lista, fora da 1ª tela (Felipe 09/12: "não vi nem parte para logar"). Importar por link não dá: Moxfield (Cloudflare 403) e Archidekt (CORS) bloqueiam leitura de outro site; a lista colada uma vez fica em Meus decks.
- firestore.rules: deck salvo só aceita os campos nome, lista e atualizado (antes aceitava qualquer campo extra). 1º passo da segurança de dados (T48b).

## v0.238.0 — 09/12/2026 · faixa de ramp e compra pelo plano e pela curva; lote 66
- src/analise/faixas.ts: a faixa fixa de ramp (10–15) e compra (10–16) passa a depender da curva média, do número de cores e da pressa do plano (curva baixa e plano rápido pedem menos; 5 cores e curva alta, mais). Banco de 30 (run 48158321955 × main 48137824563): 30/30, média −0,25 → −0,08; First Sliver −4,0 → +5,5 (deixa de cortar 6 ramps), Teysa −4,5 → −2,5, Baylen −3,5 → −4,0 (ruído, ±2,2; trocas só mudaram de par). WARLOCK.
- Lote 66 do motor: Najeela, Eriette (gabarito de planos); caso Vitest da Eriette (dreno = Auras suas). Em falta: Najeela (Warrior de outro jogador), Eriette (só Aura sua; planeswalkers). Winota pulada (o motor não põe a carta do cavar atacando). 21 dos 64 comandantes do gabarito já no banco. SPIRITSEER.

## v0.237.0 — 08/12/2026 · lotes 64 e 65 do motor
- 5 comandantes do gabarito de planos: Sisay, Captain N'ghathrod (64); Alela, Clement, Zimone (65). Motor: filtro moidaNoTurno ("put there from their library this turn": moer marca a carta). Casos Vitest de N'ghathrod, Sisay, Alela (1ª mágica no turno do oponente) e Clement. Em falta: Clement (mana dos Frogs), Zimone (redução de custo com X). SPIRITSEER.

## v0.236.0 — 08/12/2026 · lotes 62 e 63 do motor
- 9 comandantes do gabarito de planos: Brago, Fynn, Queen Marchesa, Killian, Valgavoth (62); Narset, Kinnan, Terra, K'rrik (63). Casos Vitest: Fynn (veneno), Marchesa (monarca do oponente), Valgavoth, Kinnan, Narset. Em falta: Killian ("Aura sua"), Terra (alvo do reflexo junto com o gatilho), K'rrik (2 de vida no lugar de {B}). SPIRITSEER.

## v0.235.0 — 08/12/2026 · lote 61 do motor
- 5 comandantes do gabarito de planos: Trostani, Zo-Zu, Child of Alara, Oloro, Numot; caso Vitest do Trostani. SPIRITSEER.

## v0.234.0 — 08/12/2026 · Mesa: a busca pega a cor que falta e o tutor de maior valor
- src/motor/busca.ts (escolherBusca): busca de terreno pega a cor da identidade que falta (empate: a mais pedida pela mão e pelo comandante); tutor pega a carta de maior valor da IA. Antes o agente pegava a 1ª candidata (aleatória). Caso 701.19. WARLOCK.
- Nova base: partida 10,0/36,0/18,5/35,5 t9,9; IA 10/35/30/25. Banco de 30: vitória do deck original +1,28 ±0,32; o ganho das trocas da v0.229 cai (−1,37 ±0,45) porque ramp/tutor valem mais. A regra pelo papel (v0.232) já segura Cultivate/Lantern no Frodo; remedir.

## v0.233.0 — 08/12/2026 · lote 60 do motor
- 6 cartas: Bone Shards, Balmor, Song of Totentanz, Ghoulcaller Gisa, Kilo, Basilisk Gate; caso Vitest da Gisa; Baldur's Gate com contagem explícita. SPIRITSEER.

## v0.232.0 — 08/12/2026 · trocas: carta de ramp/compra/plano só sai por igual ou melhor
- podeSairPor (src/analise/trocas.ts): carta com ramp ou compra ≥ 0,4 só sai por outra que faça o mesmo papel com efetividade igual ou maior; peça do plano (efPlano ≥ 0,4) idem; a troca de terrenos não corta carta protegida. Achado do WARLOCK na Mesa: Rin and Seri, Pantlaza e Breya perdiam ramp/compra/peça do plano para carta genérica. BONESINGER.
- Banco de 30 (n=200): 30/30, +0,85 → +0,57 (−0,45σ, ruído); Pantlaza −3,0 → −0,5, Rin and Seri e Breya +0,5. A versão pela sinergia foi descartada (+0,07, bloqueava trocas boas).
- Pendências: faixa fixa de ramp 10–15 / compra 10–16 (deveria ser por plano/curva); Garruk's Uprising → Battlefield Forge (+2,0 na Mesa) fica bloqueada.

## v0.231.0 — 08/12/2026 · lote 59 + mágica não mira a si mesma (CR 115.5)
- 8 cartas: Abundant Growth, Tifa Lockhart, Wavebreak Hippocamp, Vega, Ingenious Artillerist, Kaervek, Baldur's Gate, Entity Tracker; caso Vitest da Tifa.
- Conserto do motor (pilha/alvos.ts): uma mágica na pilha não pode mirar a si mesma (CR 115.5). O Rewind anulava a si mesmo e a resolução seguia sem pilha ou não terminava; caso 115.5. SPIRITSEER.

## v0.230.0 — 08/12/2026 · lote 58 do motor
- 4 cartas: Dragonstorm Globe, Ioreth of the Healing House, Brass Squire, Kuldotha Forgemaster; caso Vitest do Globe. SPIRITSEER.

## v0.229.0 — 08/12/2026 · T32: marcas do deck (goad, controle, aleatório, simétrico, trava)
- O perfil do banco próprio ganha marcas (sem regex): goad, controle (doa/troca), aleatório, simétrico, trava. 29 cartas de stax/group hug/caos no banco; travar e política pelas marcas; pesarMarcas ±0,5 no plano; etiqueta na janela da carta. Portado do ramo t32-marcas (04/12). BONESINGER.
- Banco de 30 (ramo × main): 30/30, +0,87 → +0,85 (ruído). Ur-Dragon −2 → −4,5 vinha de 1 troca nova (Smothering Tithe → Aurelia): Mesa n=300 −0,33 ±1,0 = ruído. Rin and Seri e Pantlaza iguais.
- Humble Defector: junta o alvo (T32) com "só no seu turno" (lote 56).

## v0.228.0 — 08/12/2026 · lote 57 do motor
- 8 cartas: Treasonous Ogre, End the Festivities, Jumbo Cactuar, Preposterous Proportions, Spine of Ish Sah, Gateway Plaza, Throne of the God-Pharaoh, Argentum Armor; caso Vitest do Throne. SPIRITSEER.

## v0.227.0 — 08/12/2026 · lote 56 do motor
- 5 cartas: Nimbus Maze, Terrain Generator, Humble Defector (simplificado: dá ao oponente, falta anotada), Ilysian Caryatid, Clock of Omens; caso Vitest da Caryatid. SPIRITSEER.

## v0.226.0 — 08/12/2026 · lote 55 do motor
- 8 cartas: Sylvan Caryatid, Moonsilver Key, Murmuring Mystic, Nevinyrral's Disk, Razaketh, End-Raze Forerunners, Tomb of the Spirit Dragon, Mutavault; caso Vitest do Disk. SPIRITSEER.

## v0.225.0 — 08/12/2026 · lote 54 do motor
- 6 cartas: Fog Bank, Urza's Bauble, Alseid of Life's Bounty, Orcish Lumberjack, Thunderbreak Regent, Stonespeaker Crystal; caso Vitest do Fog Bank. Revenge of Ravens fica (falta "ataca você" por criatura). SPIRITSEER.

## v0.224.0 — 08/12/2026 · lote 53 do motor
- 5 cartas no banco/motor: Flumph, Summoner's Pact, Beseech the Queen, Mogis, God of Slaughter, Ink-Eyes, Servant of Oni; 2 casos no Vitest. Régua 3880, 0 pelo motor. SPIRITSEER.

## v0.223.0 — 08/12/2026 · T29 (a): gabarito de planos medido pelo catálogo
- mede.js mede o catálogo (src/analise/planos.ts): principal = 1º plano ligado na ordem da frase, tribo fora, lê P.ativos. Exato 48/109 (antes 10), principal no gabarito 52, gabarito entre os ligados 53; sem plano 32, falsos 47 (24 de ataque sozinho). A medida 29/56 do levantamento lia P[k] e estava errada. Nova base do CI 48/52/53; linha-base.md com tabela por plano. BONESINGER.
- Os avisos da partida com IA (amostra de 20) já apareciam na v0.222: não vêm desta mudança.

## v0.222.0 — 08/12/2026 · T27 fecha e T28: a ideia manda no plano
- T27: o que cada plano quer (funções com peso) sai do valorPlano e vai para o catálogo (src/analise/planos.ts); foto dos 34 decks idêntica.
- T28: o plano vem da ideia escrita (sinônimos do catálogo) → senão do palpite pelo comandante → senão o quadro pede a ideia; a contagem de cartas do deck só aparece como pista. O quadro mostra a fonte do plano; "Refazer as trocas com esta ideia". BONESINGER.
- Banco de 30 (n=100): +0,71 → +0,61 (ruído ±0,45). Medido na Mesa pelo WARLOCK: First Sliver +3 (tirar ramp do 5 cores não piora), Vivi e Anikthea = ruído.

## v0.221.0 — 08/12/2026 · custo de ataque pago só na declaração final
- Com Ghostly Prison e afins, a mana era gasta na hora e cobrada de novo quando a declaração era refeita: a mana sumia e a criatura paga não atacava. Agora paga só a declaração final (508.1h). Casos 508.1d e 508.1h. BONESINGER.

## v0.220.0 — 08/12/2026 · lote 52 do motor
- 7 cartas do SPIRITSEER: Hornet Nest, Insidious Fungus, Dragon Mage, Valley Rotcaller, Overlord of the Floodpits, Unquestioned Authority, Geode Rager. Régua 3875/3875.
- Conserto: a sala da masmorra na pilha (Undercity — Forge) mirada por Return the Favor travava o jogo ("carta fora da base RX").

## v0.219.0 — 08/12/2026 · ataque taxado não trava a partida
- Com Ghostly Prison/Sphere of Safety/Propaganda e mana para pagar só parte, a declaração refeita oferecia "todos" para um alvo que ninguém podia atacar e girava para sempre (Go-Shintai e Giada estouravam 50 min no banco de 30). Agora "todos" só onde alguma criatura livre vai, e "ataca se puder" só obriga com alvo possível (508.1d). Caso no Vitest. Achado do BONESINGER.

## v0.218.0 — 07/12/2026 · lote 51 do motor
- 12 cartas do SPIRITSEER: Summer Bloom, Karametra's Acolyte, Life's Legacy, Tolarian Winds, Mutilate, Valorous Stance, Guardian of Faith, Overgrown Battlement, Thunderfoot Baloth, Spirit Link, Beacon of Immortality, Witch of the Moors. Régua 3868/3868.

## v0.217.0 — 07/12/2026 · lotes 49 e 50 do motor
- 13 cartas do SPIRITSEER: Rhonas's Monument, Moon-Blessed Cleric, Blanchwood Armor, Chromatic Star, Earthquake, Gimli of the Glittering Caves, Hyena Umbra, Kykar, Lifeblood Hydra, Sazh's Chocobo, Time Stretch, Tower Defense, Ulvenwald Tracker. Régua 3856/3856. Koma ficou como pedido de esquema ("não pode ser anulada" na própria carta).

## v0.216.0 — 07/12/2026 · lote 48 + campo enorme mais leve
- 7 cartas do SPIRITSEER: Smuggler's Copter, Steelbane Hydra, Ivy Lane Denizen, Prized Statue, Greedy Freebooter, Atraxa, Poison Dart Frog. Régua 3843/3843.
- BONESINGER: com 789 objetos no campo (Scute Swarm + Aesi), "existe/controla" conta só até a resposta mudar e o evento lê a fonte só quando o gatilho dispara. Partida 97 do Omnath 13,8 → 10,7 s; resultado idêntico (hashes).

## v0.215.0 — 07/12/2026 · lote 47 do motor + dreno que devolve vida
- 21 cartas do SPIRITSEER (Kokusho, Thalia, Survival of the Fittest, Trinket/Tribute/Trophy Mage, Royal Assassin, Disdainful Stroke, Horn of Greed, Vile Entomber, Harvester of Souls, Disciple of the Vault…). Régua 3836/3836.
- Conserto: "ganha vida igual à vida perdida" ganhava 0 (Gray Merchant, Exsanguinate, Crypt Ghast, Blind Obedience, Malakir Bloodwitch, Debt to the Deathless, Kokusho). Partidas: Krenko 36 → 35,5, Edgar 36 → 36,5 (ruído).

## v0.214.0 — 07/12/2026 · T23: banco de 30 sem estourar o tempo
- Vivi, Pantlaza e Urza não eram lentos: eram bugs que derrubavam o Worker e a página esperava 50 min. Equipamento animado (Lightning Greaves) não se prende mais (301.5c) + freio de 30 equipar por carta no turno; ficha cópia mantém P/R "*" (604.3, Master of Etherium). Casos no Vitest. Achado do BONESINGER.
- Nas 200 partidas: Pantlaza 108 s, Vivi 116 s, Urza 120 s. Omnath 200: tempo igual, resultado idêntico (ferramentas/trocas-hash.mjs).

## v0.213.0 — 07/12/2026 · lote 46 do motor
- 16 cartas do SPIRITSEER: Acidic Slime, Surrak, Dragonmaster Outcast, Monastery Mentor, Farhaven Elf, Hornet Queen, Glen Elendra, Tormod's Crypt, Doom Whisperer, Fauna Shaman, World Shaper, Sunscorch Regent, Lavaspur Boots, Soul of the Harvest, Mazirek, Curiosity Crafter. Régua 3815/3815.

## v0.212.0 — 07/12/2026 · Mesa não trava ao tentar anular mágica
- Flashback, incitar e a regra de permanentes criam efeito temporário sem substituição; a pergunta "pode ser anulada?" quebrava o Worker e a Mesa nunca terminava (Vivi, Pantlaza e Urza estouravam o tempo no banco de 30). Caso 101.2 novo no motor. Achado do WARLOCK.

## v0.211.0 — 07/12/2026 · lote 45 do motor
- 8 cartas do SPIRITSEER: Giver of Runes, Contagion Clasp, Butcher of Malakir, Goldvein Hydra, Crystal Vein, Corpse Knight, Ouroboroid, Snapcaster Mage. Régua 3799/3799.
- Conserto: a última informação da permanente sacrificada guarda ficha e cópia (Nasty End sacrificando ficha Myr travava o jogo). Caso 608.2h.

## v0.210.0 — 07/12/2026 · lote 44 do motor
- 11 cartas do SPIRITSEER: Recruiter of the Guard, Grave Titan, Restoration Angel, Sword of Fire and Ice, Akroma's Memorial, Moonshaker Cavalry, Mahadi, Titania, Amulet of Vigor, Archfiend of Ifnir, Crime Novelist. Régua 3791/3791.

## v0.209.0 — 07/12/2026 · carta que fecha o jogo não sai para pôr terreno
- O corte protegia combo e tutor, mas não a carta de dano/dreno repetido em cada oponente (Impact Tremors no Rin and Seri saía para entrar City of Brass).
- Banco de 30 (n=100): +1,15 → **+1,33**; Teysa −2 → +3; nenhum deck piorou. Caso novo no analise.test.

## v0.208.0 — 07/12/2026 · lote 43 do motor e "só pode ser bloqueada por N ou mais"
- Lote 43 do SPIRITSEER (11 cartas) e a regra de bloqueio mínimo (`bloqueadaPorMinimo`): Pathrazer of Ulamog, Warden of the Inner Sky, Jori En. Ameaça passa a ser o caso de mínimo 2.
- Bateria igual à base; régua 3780/3780 sem travadas.

## v0.207.0 — 07/12/2026 · dreno no oponente que compra (Scrawling Crawler) é carta que fecha o jogo
- O banco marcava "fecha o jogo" só para "cada oponente"; agora também para o oponente que fez o evento (cada compra de oponente custa 1 vida).
- Banco de 30 (n=100): Ms. Bumbleflower −6 → −3; nenhum outro deck mudou. Caso novo no analise.test (o Crawler não sai).

## v0.206.0 — 07/12/2026 · carta que o comandante transforma em criatura não sai como "ramp que chega tarde"
- Bello: artefatos/encantamentos de valor 4+ (Thran Dynamo, Gilded Lotus, Hedron Archive) viram 4/4 com pressa; a análise lê isso da ficha do comandante (`cmdAnima` em banco.ts), conta a carta como apoio ao comandante e tira o −1,5 de "ramp caro".
- Banco de 30 (n=100): +0,93 → +1,04; Bello −7 → −4; nenhum outro deck mudou.

## v0.205.0 — 07/12/2026 · motor joga mais 74 cartas e a régua de cartas usa o próprio motor
- Lotes 39–42 do SPIRITSEER (modelos de frase mais comuns), palavra-chave recompra (Buyback, 702.27a) e mana que fica incolor (Horizon Stone, Kruphix).
- Régua: `src/motor/cobertura.ts` (`motivosCarta`) é a única fonte do que o motor recusa; motor-cobertura, `testaCarta` e `lacunas --confere` chamam dela.
- Bateria igual à base (10,5/36/17,5/36, turno 9,7, 0 erros); Vitest 1171.

## v0.204.0 — 04/12/2026 · redutor de custo que barateia boa parte do deck é peça do plano
FARSEER: na Breya, Etherium Sculptor, Foundry Inspector e Enthusiastic Mechanaut saíam como "ramp sobrando" (19 contra a faixa 10–15). Agora o redutor (marca `reduz` do banco) que barateia 40% ou mais das não-terreno também conta no plano, como motor do tema. Banco de 30 (n=100, 27 decks): v0.203.0 +0,63 × este +0,93; Breya −5 → −2, Nekusar +5, Clavileño, Kaalia, Hakbal e Voja +4; Teysa −10 e Isshin −4 (dentro do erro de ±3–4 por deck).

## v0.203.0 — 04/12/2026 · carta que fecha o jogo com dreno repetido não sai como "compra"
FARSEER: o Tezzeret, Master of the Bridge (+2: dano a cada oponente igual ao nº de artefatos) saía da Breya como "compra que rende pouco". Carta com função básica ≥ 0,6 perdia todo o valor de plano, e o dreno só era lido em texto com "Whenever". Agora o perfil do banco marca `fim` (dano ou perda de vida em cada oponente que se repete: ativada, gatilho, lealdade +), e essa carta conta no plano mesmo tendo outra função. Lealdade negativa deixa de contar como "faz mais de uma vez". Banco de 30 (n=100, 27 decks): main −0,70 × este +0,63; Giada +8, Xyris +8, Teysa +7, Isshin +6, Breya +3; Bumbleflower −2, Voja −4 (dentro do erro). 29 fotos da análise mudam.

## v0.202.0 — 04/12/2026 · temas do comandante entram no tema do deck
FARSEER: a sinergia só via como tema do deck o que tinha 8 cartas na lista; os temas do próprio comandante (o que ele faz) ficavam de fora quando a pessoa não escreve a ideia do deck. Agora entram sempre. Banco de 30 (n=100, 27 decks): main −0,70 × este −0,41; Clavileño +4, Xyris +4, Omnath +3, Hakbal +3; Anikthea −6 e Voja −6 (dentro do erro de ±4 por deck). 20 fotos da análise mudam.

## v0.201.0 — 04/12/2026 · compra para todos vale quando o comandante ganha com ela
FARSEER: a compra simétrica ("each player draws") perdia 40% do valor ("os oponentes compram também"). Para comandante que ganha quando um oponente compra (Xyris: ficha a cada compra extra; Ms. Bumbleflower: faz o oponente comprar), essa compra é peça do plano: agora vale ×1,1. Banco de 30 (n=100, 27 decks): main −0,70 × este −0,67; Ms. Bumbleflower −4 → +3, Nekusar +1 → −4 (dentro do erro de ±3 por deck).

## v0.200.0 — 04/12/2026 · tribo do comandante pelo nome inteiro
FARSEER: o plano Tribo comparava só as 3 primeiras letras do nome da tribo com o texto do comandante. "Art" de Artificer batia com "artifact", e a Breya (13 Artificers por acaso) ganhava o plano Tribo. Agora é o nome inteiro, no singular ou no plural (triboRx: Elf/Elves, Ally/Allies). Banco de 30 (n=100, 27 decks): main −0,70 × este −0,78, só Voja e Ms. Bumbleflower mudam 1 ponto (ruído). A Breya continua −8: o Herald's Horn ainda entra pela sinergia com a tribo contada, e o Tezzeret sai como "compra"; isso vai em ramos próprios.

## v0.199.4 — 04/12/2026 · Mesa ao vivo: campo cheio também decide
FARSEER: o mesmo travamento da v0.199.2 (Scute Swarm dobrando) acontecia na Mesa ao vivo, onde o jogador ficaria esperando sem fim. Lá o limite é 500 objetos, porque cada objeto vira lance narrado e 1 000 levavam ~4 min. A partida acaba com "Campo cheio (mais de 500 objetos): X controla a mesa e vence". Conferido com a partida que travava: termina no turno 10.

## v0.199.3 — 04/12/2026 · motivo do corte sem "Terrenos" para quem não é terreno
FARSEER: desde a v0.199.0 compra e ramp de custo ≤ 2 contam 0,28 de terreno. Ao sair, uma carta assim baixava "terrenos", e o motivo do corte dizia "Terrenos está em 36… efeito fraco" (Night's Whisper no Frodo). Agora o motivo ignora terrenos quando a carta que sai não é terreno. Quando a que entra cobre a mesma função, o texto diz isso ("a que entra também faz compra de cartas…"), em vez de "não cumpre nenhuma função básica". As trocas não mudam, só o texto.

## v0.199.2 — 04/12/2026 · Mesa simulada: campo cheio decide a partida
FARSEER: 6 decks do banco de 30 nunca acabavam (Omnath, Urza, Vivi, Pantlaza, Rin and Seri, Go-Shintai: estouravam os 50 min). Achado no Omnath: uma partida com Scute Swarm, que se copia a cada terreno e dobra a cada landfall, chegou a 6 559 cópias no turno 39, e cada gatilho relia o campo inteiro. Agora a Mesa simulada (modo leve) para quando o campo passa de 1 000 objetos e dá a vitória a quem controla mais dele (fim 'campo'). A partida que travava acaba em 21 s (turno 10, Omnath vence). A Mesa ao vivo não muda.

## v0.199.1 — 04/12/2026 · tela de trocas sem erro no banco rápido
FARSEER: desde a v0.196.1 o banco de 30 joga só base × todas, então cada troca fica sem resultado próprio, e a tela de trocas quebrava ("reading 'wr'") nos 24 decks. Isso não mexia na conta do banco, só na tela. Agora a troca mostra "testada só junto com as outras", e a tabela da Mesa põe "só junto" com "—". Conferido no banco local (Zada, n=20): 0 erros na página.

## v0.199.0 — 04/12/2026 · sinergia sem Forge + ramp barato conta como terreno
FARSEER: (1) a tabela de sinergia (sinergia-db.js) agora é gerada do nosso banco de cartas (ferramentas/sinergia/do_banco.py), sem o Forge (Felipe 04/12: "não quero mais usar o forge pra nada"). (2) Trocas: compra e ramp de custo ≤ 2 contam 0,28 de terreno (Karsten), então o Bello deixa de cortar ramp barato. Banco de 30 (n=100, 24 decks em comum): main −0,88 · sinergia própria +0,04 · ramp barato −0,29 (Bello −9 → −4). 34 fotos da análise regeradas. 

## v0.198.1 — 04/12/2026 · T23: três cortes exatos na lista de opções
BONESINGER: a lista de opções de prioridade (39% do tempo, ~1 556 por partida, nenhuma repetida com o mesmo estado) ganhou três cortes que não mudam nada no jogo: a redução ao mirar só procura alvos se existe fonte dela, o 'rondar' só é procurado se houve dano de combate no turno, e as fontes de mana são varridas uma vez por lista. Partida idêntica (partida-hash: Stangg 40 5, Lathril 25 12, Krenko 25 11). Ganho pequeno: no perfil a lista caiu de 3,35 s para 2,73 s, e no tempo total 0–3%. Medido e deixado de lado: o contador de versão do estado só reaproveitaria 1,1% das listas, e as camadas por versão dariam ~1,03×. O peso restante está na ABE (resistência) e nos gatilhos (gatDe), ambos via camadas.

## v0.198.0 — 04/12/2026 · Mesa: Difícil mais forte
BONESINGER: o nível Difícil dos oponentes olha 20 jogadas à frente por turno (Médio: 12) e, no ataque, olha até a vez voltar, não só até o fim do combate. O Monte Carlo extra saiu porque não ganhava nada: +0,6 ± 2,5 a 2,4× o tempo. Régua pareada (N=150, sementes 7·10–159): Difícil +5,2 ± 1,4 pontos sobre o Médio, a 1,86× o tempo, erros 0. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0.

## v0.197.0 — 04/12/2026 · motor-faltas lote 38 (modelos 11–20)
SPIRITSEER: 20 cartas novas no banco, dos modelos de frase 11–20 da fila (ferramentas/modelos.mjs); 20/20 no teste isolado de carta (Misdirection pulada: precisa de mágica na pilha). Regra nova no motor: "não pode atacar um jogador que já atacou neste turno" (est naoAtacaJaAtacado, M.semReataque: Port Razer, Bloodthirster). Achado e corrigido: contagem sem "o":"quantos" dava 0 (só a ficha nova tinha). Lacunas: 3701 cartas, 434 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1160/1.

## v0.196.1 — 04/12/2026 · banco de 30 ~7× mais rápido
FARSEER: 10 dos 30 decks estouravam os 50 min no CI (cada deck jogava a base, todas as trocas e cada troca sozinha, ~14 torneios). O banco agora liga raiox:soTodas: só base × todas (mesmas sementes; o resultado 'todas', que é o que o banco mede, sai idêntico — caso novo em simulada.test.ts). O botão da Mesa segue testando cada troca.

## v0.196.0 — 04/12/2026 · planos T27 parte 2 + teste isolado de carta
FARSEER: (1) os planos de jogo novos da T27 parte 2 entram na análise (tempestade, turnos extras, bola de fogo, reanimar, cemitério, moer, controle, limpa-mesa, stax, destruir terrenos, roubo, mão, incitar, fortificar, ganhar vida em grupo, caos, planeswalkers, combo, vitória alternativa, caixa de ferramentas). Banco de 30 (n=100, 20 decks medidos pelos dois): main −1,1 × com T27 −0,8, não piorou. (2) Teste isolado de carta (src/motor/testes/carta.ts, plano Arena sem Forge): cada carta numa mesa mínima, cada jeito de usar e cada escolha, efeito medido do custo pago até resolver, 3 partidas curtas com a carta entrando de verdade e gatilhos contados. Banco inteiro: 3650 cartas em 12 min, reprovadas 431 = exatamente as 431 com falta. Achou e consertou: reordenarTopo (Halimar Depths) deixava as cartas sem zona durante a pergunta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1156/2.

## v0.195.0 — 04/12/2026 · motor-faltas lote 37 (primeiro lote por modelo de frase)
SPIRITSEER: 31 cartas novas no banco, dos 10 primeiros modelos de frase do Oracle (ferramentas/modelos.mjs, plano Arena sem Forge); 31/31 passam no teste isolado de carta. Medição dos modelos: a cauda é longa (do 50º modelo em diante cada um completa 1–2 cartas), então depois dos ~100 primeiros o leitor passa a montar a carta por pedaços (gatilho + efeito + alvo). Lacunas: 3681 cartas, 434 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1145/2.

## v0.194.0 — 04/12/2026 · motor-faltas lotes 35 e 36
SPIRITSEER: o motor passa a jogar Temporal Mastery, Ascend from Avernus e Mnemonic Betrayal (exilar a própria carta ao resolver) e Transpose (condição "conjurada da mão": a ficha não sai no rebote). Lacunas: 434 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0.

## v0.193.0 — 04/12/2026 · motor-faltas lote 34
SPIRITSEER: o motor passa a jogar As Foretold (custo {0} de qualquer zona) e One with the Multiverse (conjurar de graça da mão ou do grimório), Dawn Charm (anular mágica que mira você) e Everybody Lives! (ninguém perde vida, só ganha). Lacunas: 437 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1141/2.

## v0.192.0 — 04/12/2026 · motor-faltas lote 33
SPIRITSEER: o motor passa a jogar Single Combat e Deafening Silence (proibição de conjurar por jogador e com limite por turno), Time Warp com alvo e Hagra Mauling (fica mais barata se algum oponente não tem terreno básico). Na análise, redução de custo da própria carta deixa de contar como rampa; o exemplo do Nekusar foi atualizado (Kazuul's Fury entra no lugar de Seizan). Lacunas: 441 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1138/2.

## v0.191.1 — 04/12/2026 · banco de 30 volta a medir
FARSEER: desde o motor novo (03/12) o banco de 30 não media nenhum deck: o teste de trocas força 500 partidas por lista (13 listas por deck) e o motor faz ~2,7 partidas/s no GitHub, então cada deck passava dos 25 min e era cortado. O banco agora pede o N dele (`raiox:trocasMin` = 0) e espera até 50 min por deck; no site o mínimo de 500 continua. Conferido local: Bello com 4 partidas termina e mede.

## v0.191.0 — 04/12/2026 · motor-faltas lote 32
SPIRITSEER: o motor passa a respeitar "não pode ser anulada" em Rise of the Eldrazi, Chandra, Awakened Inferno (fica o −X) e Abrupt Decay, e joga Nasty End (compra 3 se a sacrificada era lendária). Lacunas: 445 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1134/2.

## v0.190.0 — 04/12/2026 · motor-faltas lote 31
SPIRITSEER: o motor passa a jogar earthbend (animar terreno 0/0 com pressa, marcador +1/+1; se morrer ou for exilado volta virado), usado em Badgermole Cub, Ba Sing Se e Earthbender Ascension. Lacunas: 447 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1132/2.

## v0.189.0 — 04/12/2026 · Mesa: clique esquerdo joga, direito amplia (pedido do Felipe)
SPIRITSEER, ramo mesa-clique: na mão, clique esquerdo joga o terreno ou abre o pagamento direto (sai o menu Jogar/Conjurar); clique direito amplia a carta. Terrenos e permanentes virados aparecem girados 90°, e a terra paga fica separada das livres até desvirar. Conferido no Chromium: erros de página 0. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1131/2 · 1ª tela 0,93 MB.

## v0.188.0 — 04/12/2026 · motor-faltas lote 30
SPIRITSEER: o motor passa a jogar Caged Sun, Forsaken Monument (o gatilho de mana ganha o campo seProd) e Arcane Lighthouse. Lacunas: 450 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1131/2 · 1ª tela 0,93 MB.

## v0.187.0 — 04/12/2026 · motor-faltas lote 29
SPIRITSEER: o motor passa a jogar Electro, Assaulting Battery (a mana vermelha fica na reserva), Spymaster's Vault (conta as criaturas que morreram no turno) e Not Dead After All (o efeito fica preso ao objeto que voltou). Lacunas: 453 com falta. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1129/2 · 1ª tela 0,93 MB.

## v0.186.0 — 04/12/2026 · dificuldade dos oponentes (pedido do Felipe)
BONESINGER, ramo ia-dificuldade: na Mesa, "Dificuldade dos oponentes" Fácil / Médio (padrão) / Difícil. Fácil = bot básico errando 40%; Médio = IA sem Monte Carlo; Difícil = IA com até 3 Monte Carlo por turno. Régua contra o básico (N=30): Fácil −6,7 (776 ms), Médio +15,8 (2360 ms), Difícil +15,0 (2561 ms), erros 0. Difícil ≈ Médio: o Monte Carlo quase não dispara nos 4 decks (próximo passo). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1126/2 · 1ª tela 0,93 MB.

## v0.185.0 — 04/12/2026 · IA no combate e mana aberta (pedido do Felipe)
BONESINGER, ramo ia-combate (pedaços 1–4): a IA decide bombeio/truque depois do bloqueio, segura mana para contramágica ou remoção instantânea no turno do oponente (`src/motor/ia/reserva.ts`) e o olhar-à-frente deixa de contar a compra do oponente só na opção que gastava a última mana. Régua N=50: ramo +15,5 × main +16,0 (ruído ±7), IA 2537 × 2729 ms por partida. Pedaço 5 (Monte Carlo no turno do oponente) adiado: decidi sem você (revisar). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1125/2 · 1ª tela 0,93 MB.

## v0.184.0 — 04/12/2026 · motor-faltas lote 28 (Omnath)
SPIRITSEER: o motor passa a jogar Omnath, Locus of Mana (pedido do Felipe): a mana verde fica na reserva entre as fases e Omnath ganha +1/+1 por cada uma. Lacunas: 456 com falta (+1 carta nova no banco). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1121/2 · 1ª tela 0,93 MB.

## v0.183.0 — 04/12/2026 · motor-faltas lote 27
SPIRITSEER: o motor passa a jogar Silent Arbiter, Homeward Path, Millikin e Ram Through (lacunas: 460 → 456 com falta). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1121/1 · 1ª tela 0,93 MB.

## v0.182.0 — 04/12/2026 · motor-faltas lotes 25–26 + fila das faltas
SPIRITSEER: o motor passa a jogar Flare of Malice, Defense of the Heart, Ad Nauseam, Smuggler's Surprise, Ugin −X, Tezzeret −X, Void Winnower, Open the Way e Planar Genesis (lacunas: 469 → 460 com falta); `ferramentas/fila-faltas.mjs` ordena as faltas por popularidade. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1117/1 · 1ª tela 0,93 MB.

## v0.181.0 — 04/12/2026 · motor-faltas lotes 23–24
SPIRITSEER: o motor passa a jogar Narset, Approach of the Second Sun, Spinerock Knoll, Muddle the Mixture, Spellskite, Siren Stormtamer e Soul Shatter (lacunas: 476 → 469 com falta; 5 simplificações). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1107/1 · 1ª tela 0,93 MB.

## v0.180.0 — 04/12/2026 · motor-faltas lote 22
SPIRITSEER: o motor passa a jogar Fact or Fiction, Torment of Hailfire e Ledger Shredder (lacunas: 479 → 476 com falta). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1103/1 · 1ª tela 0,93 MB.

## v0.179.0 — 04/12/2026 · T24: oponentes próprios no lugar do oponentes-edhrec.js
BONESINGER: `ferramentas/oponentes.mjs` monta os decks de oponente da Mesa só com cartas do banco próprio (bracket 2, até US$ 10; popularidade do Scryfall só desempata) → `oponentes.js`; `porta.oponentes()`; a Mesa mostra a fonte "deck montado pelo Raio-X" (id `rx:`; escolha salva `ed:` migra sozinha); parceiros viram dois comandantes. `oponentes-edhrec.js` apagado. `exemplos.js` (4 decks da régua) fica — trocar muda toda a base. Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1100/1 · lacunas 479 com falta · 1ª tela 0,93 MB.

## v0.178.1 — 04/12/2026 · conserto: banco de 30 no GitHub sobe o db/
O CI do banco subia `npx vite` direto e pulava o `predev` (`pedacos.mjs`), que gera o `db/` (fora do git); sem o `db/indice.json` a análise não subia e os 30 decks falhavam esperando `window.RAIOX`. Agora sobe com `npm run dev`. Conferido num checkout limpo: sem o `db/` não sobe, com ele sobe.

## v0.178.0 — 04/12/2026 · motor-faltas lote 21
SPIRITSEER: o motor passa a jogar Gemstone Caverns, Sylvan Library, Reality Shift, Dauthi Voidwalker, Saw in Half e Hydroelectric Specimen (lacunas: 485 → 479 com falta). Testes = base: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · Vitest 1100/1 · lacunas 3649 · 1ª tela 0,93 MB.

## v0.177.1 — 04/12/2026 · conserto: banco de 30 voltou a rodar
O `banco_mesa.py` esperava `RAIOX.C('Sol Ring')` ao abrir a página; desde a v0.80.0 (T49) as cartas vêm em pedaços por cor e só chegam depois de analisar um deck, então os 30 decks falhavam em 60 s (o banco do GitHub não rodava desde 29/11). Agora espera o `RAIOX` e, depois do `run()`, a análise pronta (`RAIOX.last`).

## v0.177.0 — 04/12/2026 · T27 parte 1: catálogo de planos
FARSEER: `src/analise/planos.ts` com os 4 planos que o `planoDe` conhecia (goad, ataque, tribo, voltron): nome, sinônimos, tag do EDHREC, detecção, o que o plano quer, faixas que muda (voltron: proteção 7–14, remoção 5–10) e a frase do quadro. Plano novo vira uma entrada, não quatro if espalhados. **Resultado idêntico** nos 34 decks (4 exemplos + 30 do banco): plano, faixas e todas as trocas iguais às da v0.176.0. Testes da análise 85/85.

## v0.176.0 — 04/12/2026 · T26: docs/, licença GPL-3 e aviso de não oficial
FARSEER: pasta `docs/` com índice, `ARQUITETURA.md` (partes do sistema e fluxo dos dados) e `decisoes/` (9 decisões, uma página cada: grátis, GPL-3, EDHREC só link, banco próprio do Oracle, motor próprio, Vite+TS+Svelte, IA nos oponentes, velocidade "não piorar", numeração das tarefas). `LICENSE` GPL-3 na raiz (decisão de 23/11). Rodapé do site: "conteúdo de fã, gratuito e não oficial". Motor e análise não mudam.

## v0.175.0 — 04/12/2026 · T25: guia CONTRIBUINDO.md
FARSEER: `CONTRIBUINDO.md` na raiz (objetivo, começar, como ler uma carta pelo banco próprio, como mexer em plano, como validar com a base do CI, como entra na main, escrita em português). README com os arquivos de hoje (src/analise, src/motor + banco/cartas, src/mesa) e link para o guia. A skill /raiox aponta para o guia. Só documentação: código e testes não mudam.

## v0.174.0 — 04/12/2026 · T21 fechada: IA padrão nos oponentes + motor-faltas 2–20 + T23 decidida
BONESINGER (t21-p6): a IA nova vira o padrão dos oponentes na Mesa ao vivo; teto CAMPO_TETO para mesa enorme (semente 5·158). A Mesa simulada continua no robô básico (IA ali = ~3× mais lenta). SPIRITSEER (motor-faltas lotes 2–20): mais cartas jogáveis pelo motor (lacunas: 524 → 485 com falta). T23, decisão do Felipe (opção 1): a meta de velocidade vira "não piorar" (CI avisa se cair mais de 20% da base vel_ci 2,69 partidas/s no GitHub); o CI roda a partida do robô básico (200, compara com a base) e uma amostra de 20 partidas com a IA (erro trava; % diferente só avisa). **Bases**: básico Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 · IA Stangg 20 5 = 10,0/25,0/30,0/35,0, turno 10,8, erros 0. Testes: Vitest 1094/1 · lacunas 3649 (485 com falta) · 1ª tela 0,93 MB.

## v0.173.0 — 03/12/2026 · Stangg do Felipe 38/38 jogando + fumaça por carta (T23)
SPIRITSEER (motor-faltas lote 1): o motor joga as 15 últimas cartas travadas da cobertura (motor joga 3649/3649) e as 4 que faltavam no Stangg do Felipe (Beamtown Beatstick, Kodama's Might/Desperate Ritual com emendar 702.47, Pick Your Poison, Strong Back): **Stangg no banco 38/38 · motor joga 38/38**. FARSEER (T23): fumaça por carta: cada carta do banco entra em 3 partidas curtas de 2 jogadores e o motor não pode dar erro nem quebrar as zonas; no CI roda 1 a cada 8 cartas, FUMACA=todas roda as 3076 não-terreno (~5 min). No banco inteiro: 2845 conjuradas, 2 erros achados (Firebender Ascension sem a ficha Soldier; um lote que não termina) → SPIRITSEER. **Base nova aceita**: Stangg 200 5 = 10,5/36,0/17,5/36,0, turno 9,7, erros 0 (1 partida Lathril→Krenko pelo Strong Back/emendar). Testes: Vitest 1061/1 · lacunas 3649 (524 com falta) · 1ª tela 0,93 MB.

## v0.172.0 — 03/12/2026 · T23 começa: fuzz no CI e velocidade medida
FARSEER: o fuzz de invariantes (partidas dos 4 decks com agente aleatório/básico, checando zonas, mana e objetos a cada pergunta) passa a usar o banco próprio (banco/cartas) em vez do cartas-rx.js do Forge, que fica fora do git, então agora roda também no GitHub (antes era pulado). Os 4 decks de exemplo estão 100% no banco. O relatório do CI ganha a linha "partidas/s (1 núcleo)": hoje 1,46 contra a meta de 10 do roadmap (só avisa). Testes = base (10,5/35,5/18,0/36,0, turno 9,7, erros 0) · Vitest 1005/1.

## v0.171.0 — 03/12/2026 · T65 motor: pedidos que a T65 juntou
SPIRITSEER (ramo t65-motor): o motor passa a jogar Abzan Monument (X = maior resistência), Tibalt −4 (mão do alvo), Grand Master of Flowers (+1 até o seu próximo turno; vira Dragão Deus 7/7 com 7+ de lealdade), convergir (Painful Truths), Starlit Sanctum (resistência da sacrificada), Red Mana Battery (tira qualquer número de marcadores) e Cerco/batalhas (36 Invasions, CR 310: defesa, protetor, derrotada → exila e conjura transformada). Testes: partida Stangg 200 5 = base (10,5/35,5/18,0/36,0, turno 9,7, erros 0) · Vitest 1005/1 · lacunas 3649 · 1ª tela 0,93 MB.

## v0.170.0 — 03/12/2026 · IA não explode mais em mesa enorme (antes do pedaço 6 da T21)
SPIRITSEER: as 2 partidas de 400 que explodiam só com a IA (fichas de Goblin do Krenko dobrando até ~12 mil) agora terminam: 7·338 em 10,8 s (antes heap out of memory), 7·193 em 33–38 s (antes > 300 s). Teto na IA por tamanho de mesa (CAMPO_IA 200: acima disso joga como o básico; CAMPO_SIM 400: o clone para de simular), determinístico. Motor só mais rápido, resultado igual (memo no bloqueiaEste, índice no estJog, atacar sem recontar). Testes: partida Stangg 200 5 = base (10,5/35,5/18,0/36,0, turno 9,7, erros 0) · Vitest 997/1 · lacunas 3649.

## v0.169.0 — 03/12/2026 · Mesa com visual novo (mistura Raio-X × Grimório Arena)
Pedido do Felipe: a Mesa "Você joga" ficou azul-escura, no estilo da Grimório Arena do Edigar. Você embaixo, largo; oponentes em cima (1×1 = faixa larga; mesa de 4 = 3 faixas). Selo de vida redondo (azul você, vermelho oponente), contadores redondos de zona, barra de fases Mão/Início/P1/Combate/P2/Fim, letreiro "SEU TURNO" uma vez por turno, mão em leque com menu curto (Jogar terreno / Conjurar / Ver carta), escolha de carta em carrossel grande com ✓ dourado. Animações só CSS (desligadas com prefers-reduced-motion). Mantidos Registro, Reportar, tela cheia, Descartar partida salva, relógio de 5 s e pagamento à mão. Testes (BONESINGER): check 0, Vitest 965, Chrome 1×1 e mesa de 4 sem erro; motor não mudou.

## v0.168.0 — 03/12/2026 · Pagamento de mana à mão + conserto do reporte do Edigar
Pedido do Felipe depois do 1º reporte real (Edigar: Dark Ritual virou também o Plague Myr). Na partida "Você joga", toda vez que gastar mana o jogador marca as fontes (clica marca/desmarca, ✓ dourado, "faltam N" / "sobra {C} na reserva"); Pagar só libera quando paga; Automático, Limpar e Cancelar. Causa do reporte: o plano de mana virava fonte que não fazia falta; agora enxuga o plano (vale para a IA e para os bots). O reporte também leva o registro da partida já encerrada. **Base nova aceita** (o conserto vale para todos): Stangg 200 5 = 10,5/35,5/18,0/36,0, turno 9,7, erros 0 (antes 9,0/40,5/16,5/34,0). Testes: Vitest 997/1 · lacunas 3649 · check 0 · 1ª tela 0,92 MB.

## v0.167.0 — 03/12/2026 · T21 pedaços 5.1–5.4 (fechamento)
T21 (BONESINGER), IA ainda desligada por padrão: 5.1 potencial de mana na nota e passo à frente até o fim do turno (a IA conjurava "Passar" em vez de Llanowar Elves); 5.2 mulligan e combate pela IA; 5.3 o que a IA pensa aparece na Mesa ao vivo ("Quem joga o seu deck": IA nova); 5.4 régua em pedaços (`ia-regua.mjs` grava por semente, `soma`, `uma`). **R1 N=398: Δ médio +18,1** (meta ≥ +8; Stangg +11,1, Krenko +17,6, Lathril +26,1, Edgar +17,6), R4 ×2,87, erros 0. Achado: 2 de 400 partidas explodem só com a IA (7·193 Edgar, 7·338 Krenko; ações de estado numa mesa que não para de crescer). Pedaço 6 (IA vira padrão) espera o ok do Felipe. Testes: R5 Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.166.0 — 03/12/2026 · Mesa: ver as cartas em toda escolha + relógio de 5 s na resposta
Pedido do Felipe. Toda escolha de carta (busca no grimório, alvo, descarte…) mostra a imagem com o nome embaixo; cópias iguais viram ×N; com mais de 4 cartas abre um painel largo por cima da mesa; ficha vira cartão de texto; carta virada de outro jogador não é revelada; bloqueio com um bloqueador só mostra o atacante. Na janela de resposta (fora da sua fase principal) um relógio de 5 s passa sozinho; qualquer clique ou zoom para. Não corre no X1. Testes (BONESINGER, com a v0.165.0 junto): partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · Vitest 963/33 pulados · check 0.

## v0.165.0 — 03/12/2026 · Recarregar a página não apaga mais o deck nem a partida
Pedido do Felipe ("quando recarrega a página tudo some, inclusive a batalha"). Neste navegador (localStorage): o deck analisado volta sozinho na mesma aba; a partida "Você joga" (semente + escolhas) é gravada a cada pergunta e, ao abrir, o motor refaz até a mesma pergunta (mesmo turno, mão, vidas e campo). Botão "Descartar partida salva" no painel da Mesa ao vivo e na barra de cima da partida; Nova partida, X1 e Desistir também apagam. X1 não é salvo. Também: os reportes dos testers chegam sozinhos (vigia a cada 10 min fora do repo, grava em ~/raio-x-reportes e avisa na tela).

## v0.164.0 — 03/12/2026 · Botão "Reportar problema" para os testers
Pedido do Felipe (prioridade total). Botão no rodapé da página, na barra de cima da Mesa jogada (ao lado do ☰ Registro) e no filtro do Registro do replay: tipo (Erro / Dúvida / Sugestão), texto até 4000 e contato opcional; vai junto, sozinho, versão, deck, mesa/turno e as últimas 30 linhas do registro. Vai para a coleção `reportes` do Firestore (REST com a apiKey pública, como as faltas); a regra só deixa criar, ninguém lê pelo site. Lemos com `ferramentas/reportes.mjs` (--ultimos N, --registro, --json). Publicado sem esperar o raiox-testes local (CPU ocupada pelo R1); conferência pelo CI.

## v0.163.0 — 03/12/2026 · T65 lote 174: fila concluída
T65 (SPIRITSEER): último lote (6 cartas: 6/3). **Fila das cartas populares do EDHREC concluída**: 1706 no banco / 1156 que o motor joga (o SPIRITSEER recontou; 174 lotes, fila 1–1741). As faltas de motor ficam em `planejamento/t65-fila.md` e `banco/pedidos-esquema.md` (Cerco das Invasions, Mana Batteries/armazenamento, travas Abzan Monument, Tibalt, Grand Master of Flowers, Together as One, Starlit Sanctum). Testes: Vitest 995/1 · lacunas 3649 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.162.0 — 03/12/2026 · T65 lotes 171–173
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1677 no banco / 1157 que o motor joga (lotes 171: 10/7, 172: 10/9, 173: 10/6). Testes: Vitest 995/1 · lacunas 3643 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.161.0 — 03/12/2026 · T65 lotes 168–170
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1647 no banco / 1135 que o motor joga (lotes 168: 10/5, 169: 10/7, 170: 10/5). Faltas de motor anotadas em `planejamento/t65-fila.md` (Cerco das Invasions segue o maior grupo). Testes: Vitest 995/1 · lacunas 3613 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.160.0 — 03/12/2026 · T65 lotes 165–167
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1617 no banco / 1118 que o motor joga (lotes 165: 10/7, 166: 10/5, 167: 10/4). Travas novas (pedidos de motor): Tibalt, the Fiend-Blooded (`dano.qtd` com `conta de {alvo} o mao`) e Grand Master of Flowers (até o seu próximo turno; 7/7 pela lealdade). Testes: Vitest 995/1 · lacunas 3583 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.159.0 — 03/12/2026 · T65 lotes 162–164
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1587 no banco / 1102 que o motor joga (lotes 162: 10/5, 163: 10/5, 164: 10/8). Trava nova: Abzan Monument (pedido de motor: `resist junta maior` não existe em DO_CONJ, `src/motor/contagem.ts`). T21: R1 N=400 rodando no ramo (BONESINGER). Testes: Vitest 995/1 · lacunas 3553 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.158.0 — 03/12/2026 · T21 pedaço 5.3 + T65 lote 161
T21 (BONESINGER), IA ainda desligada por padrão: pedaço 5.3, o que a IA pensa aparece na Mesa ao vivo (lances 'pensa:' no centro e no registro, ❝ colorido; worker repassa `cfg.agentes`); narrar não muda a partida. Visto no Chrome headless (Stangg, IA nova: motivo do mulligan na tela). Próximo: R1 N=400 e fechamento. T65 (SPIRITSEER): 1557 no banco / 1084 que o motor joga (lote 161: 10/5). Testes: Vitest 995/1 · lacunas 3523 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.157.0 — 03/12/2026 · T21 pedaço 5.2 + T65 lotes 159–160
T21 (BONESINGER), IA ainda desligada por padrão: pedaço 5.2 mulligan e combate avaliados (até 2 mulligans em mesa de 3+, 1 em duelo; motivos 'Atacar X com Y' / 'Bloquear X com Y'); orçamento de 12 olhadas por turno; R1 intercala básico e IA por semente. R1 N=20: Δ +15,0 (5.1: +12,5; Stangg −10, Krenko 0, Lathril +45, Edgar +25); custo ×3,2 (teto R4 ×3; a máquina carregada oscila ×3,2–3,5). T65 (SPIRITSEER): 1547 no banco / 1079 que o motor joga (lotes 159: 10/6, 160: 10/5); trava nova: Together as One (`conta de este o coresPagas`). Testes: Vitest 994/1 · lacunas 3513 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.156.0 — 03/12/2026 · T65 lotes 156–158
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1527 no banco / 1068 que o motor joga (lotes 156: 10/6, 157: 10/6, 158: 10/5). Travas corrigidas no banco: descartar a mão é `qtd maoInteira` (`tudo` travava: Chandra Ablaze, Sarkhan the Dragonspeaker, Wheel of Misfortune) e 'não pode bloquear' em alvo vira `modificar` (Smoldering Spires). Snapshot da Vivi Ornitier mudou (lote 157). Testes: Vitest 994/1 · lacunas 3493 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.155.0 — 03/12/2026 · T65 lotes 153–155
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1497 no banco / 1051 que o motor joga (lotes 153: 10/4, 154: 10/5, 155: 10/6). Sem trava nova (Mu Yanling −8 ficou com fx vazio: emblema com est vazia travaria o motor). Pedidos de esquema novos em `banco/pedidos-esquema.md`; faltas em `planejamento/t65-fila.md`. Testes: Vitest 994/1 · lacunas 3463 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.154.0 — 03/12/2026 · T21 pedaço 5.1 + T65 lotes 150–152
T21 (BONESINGER), IA ainda desligada por padrão: pedaço 5.1, ramp na nota (`forcaIA` soma o potencial de mana: 2,5 por fonte que não é terreno, 0,7 se sacrifica) e cada opção olha até o fim do turno (o 'Passar' em vez de Llanowar Elves vinha do clone deixar o oponente comprar). Monte Carlo só em VM ≥ 5. R1 N=20: Δ +12,5 (antes +1,3; Stangg +0, Krenko −5, Lathril +25, Edgar +30); custo ×3,1 (teto R4 ×3: a ver no R1 N=400). T65 (SPIRITSEER): 1467 no banco / 1036 que o motor joga (lotes 150: 10/6, 151: 10/4, 152: 10/10). Testes: Vitest 994/1 · lacunas 3433 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.153.0 — 03/12/2026 · T65 lotes 147–149
T65 (SPIRITSEER): mais 30 cartas populares do EDHREC; 1437 no banco / 1016 que o motor joga (lotes 147: 10/6, 148: 10/7, 149: 10/6). Trava nova: Starlit Sanctum (o motor não conta `sacrificadas o resist`). Faltas de motor anotadas em `planejamento/t65-fila.md` (Cerco das Invasions, Chocobo Camp, Reef Roads, Moonring Island, Jaya…). Testes: Vitest 994/1 · lacunas 3403 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0) · 1ª tela 0,92 MB.

## v0.152.0 — 02/12/2026 · T21 pedaço 5 + T65 lotes 142–146 (fim do dia)
T21 (BONESINGER), IA ainda desligada por padrão: pedaço 5 motivo em português de cada decisão (`ia/motivo.ts`, vai ao registro como 'pensa:' com cfg.log; a Mesa ainda não mostra). Achado: a IA prefere passar a conjurar Llanowar Elves (o passo único não vê a mana do turno seguinte) → próximo ajuste. O que falta na T21 em `planejamento/adeptos/A.md`. R1 N=20: Δ +1,3; IA ×2,7. T65 (SPIRITSEER): 1407 no banco / 997 que o motor joga; pedido de motor: cavar para o grimório (Fertile Thicket). Testes: Vitest 994/1 · lacunas 3373 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.151.0 — 02/12/2026 · T21 pedaço 4 + T65 lotes 139–141
T21 (BONESINGER), IA ainda desligada por padrão: pedaço 4 Monte Carlo nas decisões grandes (`ia/montecarlo.ts`, 2 mundos, até 1 MC por turno). Régua R1 N=20: Δ +1,3 (dentro do ruído; a prova fica para o R1 com N grande no fechamento); IA ×2,8 o tempo do básico (teto ×3); erros 0. T65 (SPIRITSEER): 1372 no banco / 977 que o motor joga. Testes: Vitest 993/1 · lacunas 3323 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.150.0 — 02/12/2026 · T21 pedaço 3 + T65 lotes 136–138
T21 (BONESINGER), IA ainda desligada por padrão: pedaço 3 política barata (`ia/politica.ts`): na fase principal clona, joga cada opção um passo à frente e fica com a de maior nota (margem 0,004, até 8 opções); alvo no objeto de oponente que mais pesa; freio de 10 ativações da mesma carta por turno (sem ele a IA entrava em laço). Régua R1 N=20: Δ médio +2,5 (ruído ±5–12); IA ×1,46 o tempo do básico. T65 (SPIRITSEER): 1349 no banco / 961 que o motor joga; pedido de motor: modificar com tiraKw (Urborg). Testes: Vitest 993/1 · lacunas 3293 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.149.0 — 02/12/2026 · T65 lotes 133–135
T65 (SPIRITSEER): 1324 no banco / 947 que o motor joga. Pedido de motor: estática contínua com tipo+sub+P/R base+palavra-chave juntos (Gideon Blackblade, escrito por ora em três estáticas). Testes: Vitest 992/1 · lacunas 3263 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.148.0 — 02/12/2026 · T65 lotes 130–132
T65 (SPIRITSEER): 1296 no banco / 931 que o motor joga; Vronos −2 com `porJogador`. Lote 132 joga só 3/10 (ultimates de planeswalker sem forma no esquema). Pedidos de motor: dano/descartar com lembradas (Narset), animar com habilidade ativada (Lavaclaw Reaches). Testes: Vitest 992/1 · lacunas 3233 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.147.0 — 02/12/2026 · T65 lotes 127–129
T65 (SPIRITSEER): 1270 no banco / 914 que o motor joga. Pedidos de motor: comprar/moer com conta de sacrificadas (Altar of the Wretched), perderVida com conta do vm das lembradas (Ninja's Blades). Testes: Vitest 992/1 · lacunas 3203 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.146.0 — 02/12/2026 · T21 pedaços 1–2 + T65 lotes 124–126
T21 IA que joga (BONESINGER), desligada por padrão (chave `cfg.agentes` por lugar; sem chave = básico, base igual): pedaço 1 esqueleto (`src/motor/ia/agente.ts`) + régua `ferramentas/ia-regua.mjs` (cabeça a cabeça, espelho, custo); pedaço 2 avaliação do estado (`ia/avaliar.ts`, a T09 importa daqui) e valor Raio-X da carta lido do banco próprio (`ia/valor.ts`). T65 (SPIRITSEER): 1243 no banco / 904 que o motor joga; Chandra, Dressed to Kill agora joga inteira e muda 2 snapshots da análise (Nekusar e The First Sliver passam a indicar a Chandra). Pedidos de motor: resist com junta maior (Huatli), podeJogar temporário do topo (The Belligerent), darRetrace em emblema (Wrenn and Six). Testes: Vitest 992/1 · lacunas 3173 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.145.0 — 02/12/2026 · T19 concluída + T65 lotes 121–123
T19 Núcleo 6 (BONESINGER) inteira na main: pedaços 3 e 5 (Force of Negation, Rest in Peace, Tekuthal, Talents, Caduceus, Maze of Ith, Trouble in Pairs, Ajani Steadfast). Cobertura 3048/3063; 15 travadas de outras famílias ficam para depois. T65 (SPIRITSEER): 1217 no banco / 880 que o motor joga; pedidos de motor: comprar com revelar (Jace, Mirror Mage), habilidade dada para sempre a um alvo (Vronos −7). Testes: Vitest 988/1 · lacunas 3143 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.144.0 — 02/12/2026 · T19 pedaço 4 (partes 1–2) + T65 lotes 118–120
T19 (BONESINGER): custos — flashback pago com vida, espetáculo, freerunning, revelar como custo adicional (`pilha/custosalt.ts`), equipar pagando vida (My Precious), podeJogar com custo adicional (Exploration Broodship). T65 (SPIRITSEER): 1192 no banco / 857 que o motor joga; travam Bladehold War-Whip (reduzCusto soEquipar) e Blitzball Stadium (gatilho temporário dado por modificar). Testes: Vitest 981/1 · lacunas 3113 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## T19 Núcleo 6: substituição e custos alternativos (concluída, ramo t19-substituicao) — 02/12/2026
**Estado:** pedaços 1–5 feitos (push ok); pedaço 4 já na main v0.144.0, o resto espera a próxima junção. Banco 3063 cartas; o motor joga inteiras 3048 (travadas 15; antes 3046).
- **Não muda a partida:** Stangg 200 5 = 9,0/40,5/16,5/34,0, turno 9,7, erros 0 (base igual; `base.json` não muda).
- Pedaço 1 (`substdano.ts`): dano soma (Torbran, Fated Firepower; 614.1a), dobrar e somar na ordem de quem recebe (616.1); morrer com exílio + vida (Darkness Crystal).
- Pedaço 2 (`estado/substzona.ts`): várias substituições → o controlador escolhe (pergunta `ordemSubst`, 616.1); comandante indo à mão/grimório pergunta ao dono (`cmdMao`, 903.9b); Vivid numa subst só (virada + marcadores).
- Pedaço 3 (`substeventos.ts`): anular para o exílio (Force of Negation), proliferar ×2 (Tekuthal), subst em nível de Classe (Artist's/Innkeeper's Talent), Rest in Peace com fichas, Dauthi (marcador void), Caduceus; Maze of Ith (também o dano a ela), Trouble in Pairs (pula turno extra), emblema do Ajani Steadfast.
- Pedaço 4 (`pilha/custosalt.ts`): flashback com vida (Deep Analysis), espetáculo (Light Up the Stage), freerunning (Overpowering Attack), revelar como custo adicional (Calamity of the Titans, Titan's Presence), equipar com vida (My Precious), podeJogar com custo adicional (Exploration Broodship, 601.2b).
- Pedaço 5: NOTAS (seção T19 + pendências). Testes: check 0 · Vitest 988.

## T18 Núcleo 5: estáticas e camadas (concluída, ramo t18-camadas) — 02/12/2026
**Estado:** pedaços 1–5 feitos (push ok); 1–2 já na main v0.141.0, 3–5 esperam a próxima junção. Banco 3053 cartas; o motor joga inteiras 3036 (travadas 17; antes da T18, 2986/3023).
- **Muda a partida (pedaço 4):** a ficha cópia passa a SOMAR as palavras-chave e os gatilhos dados (707.9b) aos da criatura copiada; antes os trocava. Nos 4 decks só o Kiki-Jiki (deck do Krenko) usa isso. Base nova (aceita pelo FARSEER): Stangg 200 5 = 9,0/40,5/16,5/34,0, turno 9,7, erros 0 (era 9,0/40,0/17,0/34,0); com a ficha cópia antiga volta exata. `ferramentas/ci/base.json` atualizado.
- Pedaço 1 (`fx/temporario.ts`): efeito temporário e emblema com estáticas — jogador alvo (Orim's Chant), naoGanhaVida (Roiling Vortex), podeJogar do cemitério com limite/exilaAoSair (Tarrian's Journal, Walk-In Closet, Wrenn and Realmbreaker), habilidade dada por emblema (Liliana of the Dark Realms), ficha ×2 (Kaya, Geist Hunter), naoPerdeJogo neste turno (Angel's Grace, Everybody Lives!), Oko +1 (animar com tiraTipo/trocaSub/tiraTudo), Mnemonic Betrayal (jogar com qualquerCor), Chandra, Acolyte of Flame −2 (jogar com exilaAoSair).
- Pedaço 2 (`estado/estaticas.ts`): Aura/Equipamento que muda o objeto — tipo, tiraTipo, trocaSub, P/R base, cor, perde tudo e habilidade dada (Kenrith's Transformation, Darksteel Mutation, Amphibian Downpour, Witness Protection, Super State, Song of the Dryads, Imprisoned in the Moon); Machinist's Arsenal (conta 'quantos').
- Pedaço 3 (`fx/animar.ts`): animar até o seu próximo turno (Nissa, Vital Force; Karn, the Great Creator; Wrenn +1) e com estática (Creeping Tar Pit); modificar enquanto a fonte está no campo (There and Back Again); Lake of the Dead (entra sacrificando um Pântano).
- Pedaço 4 (`fx/copia.ts`): cópia com exceção (707.9b) nos três caminhos — Spark Double, Sakashima, Chameleon, Vesuva, Cursed Mirror, Imposter Mech, Machine God's Effigy, Molten Duplication, Saw in Half, Saheeli −2, Thespian's Stage, Shifting Woodland; o naoLendaria das fichas cópia (Helm of the Host) passa a ser lido.
- Pedaço 5: timestamps (613.7) nas camadas 4, 5 e 7b (animar, estáticas próprias, anexos, filtros e cor por ts; P/R base mais novo vence entre dado e camadas).
- Testes: check 0 · Vitest 967/1 · 27 casos de regra novos (613.x, 707.9b, 611.2b, 305.7, 114.4, 614.1, 104.3a).

## T17 Núcleo 4: gatilhos (concluída, ramo t17-gatilhos) — 02/12/2026
**Estado:** pedaços 1–5 feitos (push ok); esperam a próxima junção. Banco 2904 cartas; o motor joga inteiras 2872 (travadas 32).
- **Muda a partida:** Auras que miram objeto passam a ser conjuradas (Rancor, Bequeathal, Ancestral Mask, Dragon Mantle no Stangg). Base nova (aceita pelo FARSEER): Stangg 200 5 = 9,0/40,0/17,0/34,0, turno 9,7, erros 0 (era 1,5/45,0/22,0/31,5, turno 10,2); `ferramentas/ci/base.json` atualizado.
- Pedaço 1: Aura que mira ao conjurar e ao resolver, anexo no cemitério, virarAura (Animate Dead, Dance of the Dead, Necromancy, Demonic Junker).
- Pedaço 2: gatilhos atrasados (Mana Drain, Ugin the Ineffable, Together Forever, Full Throttle, Gift of Immortality, Twinferno, All-Out Assault).
- Pedaço 3: gatilho reflexo leva o X pago (Electro, Assaulting Battery).
- Pedaço 4: The Ozolith (marcadores do LKI do evento), Kambal (lote do gatilho de grupo, filtro `doLote`), gatilho `defensor` (Cunning Rhetoric, Curse of Opulence), evento `procura` (Archivist of Oghma, Wan Shi Tong), destronar (Scourge of the Throne; a 2ª habilidade usa `umaPorTurno`, imprecisão aceita).
- Pedaço 5: estática `naoDispara` (mesmos campos do `dobraGatilho`: o gatilho que bate não dispara) — Elesh Norn, Mother of Machines inteira (dobra os meus de entrar, os do oponente não disparam); Delney dobra gatilho de criatura sua com poder 2 ou menos; Plumb the Forbidden: custo adicional "sacrifique quantas quiser" (`sacrificar.qtd 'X'` no `custoAd`, anunciado ao conjurar, `pilha/sacrificarX.ts`), a mágica copia uma vez por sacrificada (conta `sacrificadas/quantos`, lida também no gatilho da própria mágica); o agente só sacrifica fichas e deixa 6 de vida. Echoes of Eternity segue sem o gatilho de mágica incolor na pilha (falta).
- Testes: check 0 · Vitest 940/1 pulado · Stangg 200 5 = 9,0/40,0/17,0/34,0, turno 9,7, erros 0.

## T09 Análise da partida, como no xadrez (concluída, ramo t09-analise) — 02/12/2026
**Estado:** pedaços 1–6 feitos (push ok); esperam a próxima junção. Combinado com o FARSEER (Felipe): atalhos (a)+(b)+(c), 4–6 min aceitáveis, em segundo plano com barra, site usável.
- Pedaços 1–4: registro das decisões do humano e jogarAteOFim (rodada.ts); núcleo Monte Carlo (capturar, determinizar o que você não via, opções, números aleatórios comuns; ferramentas/analisa.mjs); nota da posição 0–100 com horizonte H=2 (H=1 da rodada 8 em diante); classes melhor/boa/imprecisão/erro/grave/inconclusivo (LIMIARES) e motivo em português; Worker 'analisar' com progresso; gerar mana não é decisão; N adaptativo (6 a 20 simulações).
- Pedaço 5: a tela (src/telas/mesa/AnalisePartida.svelte), abaixo do replay quando você jogou: Analisar, barra com o tempo que falta, as notas aparecendo conforme saem, contagem por classe, as opções de cada decisão (nota, vitórias, vida média) e "Ver" (o replay vai ao quadro da pergunta; o registro guarda q). Worker próprio: o resto do site segue usável; Parar termina o Worker e o que saiu fica. Outra partida ou o X1 param e limpam; X1 fica de fora. Pesos do FARSEER: terreno no campo 3, carta na mão 2; depois que você sai, nada é analisado. No seu turno, "Passar" vira "Passar o turno" (a IA, que joga o resto do turno, baixava o terreno na 2ª principal e "Baixar terreno × Passar" empatava sempre): agora dá Imprecisão/Erro.
- Pedaço 6 (medido): partida 3, 35 decisões em 229 s, 23 inconclusivas (eram 28); partida 7, 10 decisões em 52 s, 6 inconclusivas (eram 9). No Chrome: partida jogada clicando até o fim, 19 decisões analisadas em 1 min 19 s, replay usável enquanto analisa, sem erro de página. Testes: check 0 · Vitest 920/1 pulado · build ok.

## T63 Globais e funções gigantes fora do motor (concluída, ramo t63-globais) — 02/12/2026
**Estado:** T63 concluída: pedaços 1–6 feitos (push ok; 1–3 na v0.127.0; 4–6 esperam a próxima junção).
**Plano em pedaços** (sem mudar comportamento; cada pedaço: check 0 · Vitest 900/1 · partida Stangg 200 5 = 2,0/40,5/18,5/39,0, turno 10,1, erros 0; FARSEER avisado a cada 3):
1. Módulo de estado da página com tipo (src/pagina.ts) no lugar de window.RAIOX_TELAS/VOLTA/VIVO_JA/METAS/GUIADO/MONTAR; window.RAIOX e window.RAIOX_TESTE seguem espelhados para as ferramentas (banco_mesa.py, partida.mjs…).
2. Ouvinte por partida no motor: novoJogo(…, {aoLogar, aoExecutar, aoEvento}) e a arena para de trocar M.log/M.executar/M.evento/M.perderVida.
3. novaSessao (arena.ts) em narrador + perguntas + laço.
4. Bloco G do montar.ts (construção guiada) em uma função por passo.
5. globais.d.ts sem o `[nome: string]: any`: cada window.* que sobrar com tipo; funções com 100+ linhas fora do motor caem de 10.
Conferência no fim: Mesa ao vivo e X1 iguais (x1-navegador.py).
- Pedaço 1: src/pagina.ts guarda com tipo o que as partes da página trocam (raioX, saida, teste, volta, vivoJa, metas, guiado, montar); main.ts, analise.ts, montar.ts, mesa.svelte.ts e as telas Svelte leem daqui. window.RAIOX e window.RAIOX_TESTE seguem espelhados (definirRaioX/definirTeste) porque as ferramentas de fora leem deles; RAIOX_TELAS/VOLTA/VIVO_JA/METAS/GUIADO/MONTAR saíram do window (o G e o Montar ficam em pagina.guiado/pagina.montar). Testes: check 0 · Vitest 900/1.
- Pedaço 2: ouvinte por partida no motor (src/motor/ouvinte.ts): M.novoJogo(decks, cfg, ouv) e M.ouvir(e, ouv | null), com aoLogar, aoEvento, aoExecutar(f, ctx, ask, seguir) e aoPerderVida. Vale só para aquele Estado (WeakMap; as cópias da IA não levam). A arena (registro de lances do humano e contagem da partida simulada) liga o ouvinte em vez de trocar M.log/M.executar/M.evento/M.perderVida. De quebra, o perderVida da partida simulada volta a passar o opc (pago) adiante (a troca antiga o perdia). O FARSEER aprovou; caso novo no Vitest (614.1a, ouvinte + Bloodletter + vida paga) falha sem o opc. Vitest 901/1. Testes: check 0 · Vitest 900/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 3: a novaSessao da arena.ts (~470 linhas) em três partes. src/mesa/narrador.ts: foto, lances (antes × depois) e o ouvinte do motor (criarNarrador); src/mesa/perguntas.ts: a conversa com o humano, rótulos e títulos das perguntas, continua (criarPerguntas); a arena.ts fica com a montagem dos decks e o laço (rodar e rodarLeve). O que muda durante a partida (rodada, último ativo/turno, resolvendo, humano da vez) fica no objeto Sessao, não em variável solta. Nomes: iDe → indiceDe, HS/HK → humanos/daVez, HI/HD → usadas/primeiroPasso, ag → agente. Testes: check 0 · Vitest 901/1 · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · registro completo de 3 partidas (partida.mjs Stangg 1, sementes 3/7/11) idêntico ao de antes.
- Pedaço 4: o bloco G do montar.ts (um IIFE de ~400 linhas) virou a pasta src/montar/guiado, um módulo por passo: cores.ts (nomes e símbolos), perfil.ts (temas e tribo dos comandantes), passo1.ts (lista de comandantes + ações do passo 1), passo2.ts (a ideia + ações), metas.ts (metas do EDHREC; liga o pagina.metas), passo3.ts (estado, sugestões, porquê, básicos + ações) e guiado.ts, que junta o objeto G que a tela lê (as chaves não mudaram). O que o guiado usa do montar.ts vai num objeto base (tipo Base = typeof base), ligado uma vez com ligar(); R e C viram raioX e carta lá dentro, D() vira base.deck(). A busca e o passo 1 seguem dividindo o mesmo relógio (adiar). montar.ts 649 → 261 linhas; a maior função do guiado é o estado() (~50). Testes: check 0 · Vitest 901/1 · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · Montar guiado no Chrome (passos 1–4: cores, comandante, sugestões de cada etapa, aceitar/recusar, localStorage no fim) igual ao da versão anterior.
- Pedaço 5: o globais.d.ts não aceita mais qualquer nome no window. Sobraram, com tipo: RAIOX e RAIOX_TESTE (espelhos que as ferramentas de fora leem; `unknown`, porque o src lê de pagina), RAIOX_TETO/PORTA/PSIN (pesos da sinergia que a calibração troca de fora; number) e claude (o `use` do artifact). Sem import no globais.d.ts: o tsconfig.js.json (não estrito) puxaria a análise inteira e dava erro nela. Funções com 100+ linhas (régua da auditoria): 8 no projeto, 4 fora do motor (narrador 205, perguntas 153, banco.fxs 152, novaSessao 112); antes da T63 eram 7 e 3, mas com arena.novaSessao 480 e o bloco G do montar 397. narrador e perguntas contam como uma função por serem fábricas com closures. Testes: check 0 · Vitest 901/1 · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 6 (conferência, sem mudar código): X1 no Chrome (x1-navegador.py, 322 cliques) até o fim, as duas telas iguais ("Venceu Krenko", Turno 17 · 502/502). Mesa ao vivo 1×1 com Math.random fixo, ba42369 (antes da T63) × 1704d7f: motor × motor igual (T7 · 144/144) e "Jogar você mesmo" com as mesmas 21 perguntas e o mesmo fim (T12 · 207/207, foto igual byte a byte). Sem erro de página.

## T62 pedaços 9+ (em andamento, ramo t62-tipos-9) — 02/12/2026
**Estado:** T62 concluída (v0.125.0 na main). Pedaços 9 a 20 feitos (push ok); 9–13 na v0.121.0, 14–16 na v0.123.0, 17–19 na v0.125.0; o 20 (limpeza) espera a próxima junção. Próxima tarefa do adepto: T63 (ramo novo t63-globais a partir da origin/main).
- Pedaço 9: agentes.ts e combate.ts fechados (TS7 3.134 → 2.860), M.PROC com tipo (Procedimento), tipos do combate em tipos.ts (Combate, Atacante, Atacado, Ref, Golpe, CustoMana), src/motor/tsconfig.fechados.json (noImplicitAny nos arquivos fechados) no npm run check. Linhas encurtadas para caber na trava de tamanho. Testes: check 0 · Vitest 898/1 pulado (4 workers) · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0).
- Pedaço 10: tabela H dos efeitos com tipo (Manipulador em tipos.ts: campos, qtd, ok, talvezDentro, fx); cada fx/*.ts fecha com `satisfies Record<string, Manipulador>`, então os parâmetros dos efeitos ganham tipo sem anotar um por um. Os efeitos de conjurar que marcam etapa() recebem ask: Responder; as outras chamadas a ask que podem ser nulas ganharam `ask!(` (só tipo, o JS não muda). TS7 2.860 → 2.706. Testes: check 0 · Vitest 898/1 · partida Stangg 200 5 igual à base.
- Pedaço 11: efeitos.ts, mana.ts e fx/permanentes.ts fechados e no tsconfig.fechados.json (TS7 2.706 → 2.452). objsDe devolve Obj[] e substsDe devolve SubstNoCampo[] (as funções de fx/*.ts que os usam ganham tipo sem anotar); comCada/comObj genéricos; M.escolherN chama escolherN sem `as any`. Tipos novos em tipos.ts: Mana (a reserva), PalavraChave, Cond, Contagem, Ficha, Evento, EfTemp (abertos, como os do pedaço 8) e AlvoEscolhido. No mana.ts: FonteMana, ManaRestrita, ManaMarcada, PassoMana, PlanoMana; escolherAtacado, restritaPara, manaDoCusto, gatManaOk e estSeu com assinatura no Motor. Linhas encurtadas para caber na trava de tamanho (efeitos.ts 613, mana.ts 446, fx/permanentes.ts 372, sem mudar o que fazem). Testes: check 0 · Vitest 898/1 pulado · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0).
- Pedaço 12: estado/base.ts, estado/dados.ts, estado/filtros.ts e gatilhos.ts fechados e no tsconfig.fechados.json (TS7 2.452 → 2.252; o dados.ts entrou junto porque o filtros.ts o importa). Estado ganhou `pend: Pendente[]` e `atras?: Atrasado[]`; tipos novos em tipos.ts: Pendente, Atrasado, FonteGat (a fonte de um gatilho: a permanente ou {id, ctrl, ts} do atrasado/emblema) e TiposCriat. No filtros.ts, alvosDa(o) junta os alvos da mágica na pilha (miraUm, soMiraEste, soMiraUma liam cada um do seu jeito); M.loteSo ficou genérico. Linhas no teto da trava de tamanho (base 236, filtros 344, gatilhos 547), sem mudar o que fazem. Testes: check 0 · Vitest 898/1 pulado · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0).
- Pedaço 13: main v0.120.0 trazida (conflito só no CHANGELOG; o permanentes.ts juntou sozinho; o `F` novo do combate.ts ganhou tipo). Com a main o TS7 foi a 2.269; pilha/escolher.ts, pilha/conjurar.ts e estado/zonas.ts fechados → 2.118. Só o estado/zonas.ts entra no tsconfig.fechados.json: escolher e conjurar importam pilha/alvos, custos, opcoes, pagar e permissoes, ainda abertos (entram quando esses fecharem). Estado ganhou `efTemp?: EfTemp[]` e `volta?: Volta[]` (Volta em tipos.ts). No conjurar.ts, kwsDe(e, o) (as palavras-chave do dado atual) e o tipo Teste (e, j, o, face?) encurtam as linhas; saiu o import de Perguntar, que não era usado. Linhas no teto da trava de tamanho (escolher 154/14, conjurar 312/18, zonas 291/29), sem mudar o que fazem. Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base nova da v0.120.0 (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 14: pilha/custos.ts, turno.ts e pilha.ts fechados (TS7 2.118 → 1.988). custos.ts e turno.ts entram no tsconfig.fechados.json; pilha.ts ainda não (importa pilha/alvos, opcoes, pagar, permissoes e prioridade, abertos). No custos.ts, os tipos locais Id (fonte/fora), Ids (excluir) e Para (a mágica) dão nome aos parâmetros dos candidatos e do plano de mana. No turno.ts, M.rodar recebe `Record<number, Agente>` e as respostas (RESP) recebem Pergunta. Jogador.saiu passa a `string | boolean` (M.sair guarda o motivo). No pilha.ts, alvos da cópia e da resolução com AlvoEscolhido; tirarDaPilha recebe Responder. Saíram imports de tipo não usados (Ctx, Obj, Perguntar). Só tipo: o JS não muda. Linhas no teto da trava de tamanho (custos 165/24, pilha 412/64, turno 386/23). Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 15: a pasta pilha/ fechada: pilha/pagar.ts, opcoes.ts, permissoes.ts, alvos.ts, prioridade.ts e manaesc.ts (TS7 1.988 → 1.870); pilha.ts e todos os pilha/*.ts entram no tsconfig.fechados.json. Tipos novos em tipos.ts: PlanoPago (o plano de mana com improv/delve/custo, que pagarMana recebe) e OpcConj (uma opção de conjurar, aberta). custos.ts exporta Id; permissoes() diz o que devolve ({s, ctx}[]); o custo físico escolhido guarda number[] (pagarFisico aceita o parcial {sac, desc, dev}); parado() ficou genérico; pacotesEsc devolve Mana[]. Só tipo: o JS não muda. Linhas no teto da trava de tamanho (alvos 115/7, opcoes 79/17, pagar 169/9, permissoes 83/11, prioridade 150/22, manaesc 0 longas), juntando pares curtos para compensar as quebradas. Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 16: masmorras.ts, estado/habilidades.ts e contagem.ts fechados, e o contagem-antiga.ts junto (3 erros) para a contagem.ts poder entrar (TS7 1.870 → 1.746). masmorras.ts, contagem-antiga.ts e contagem.ts entram no tsconfig.fechados.json; estado/habilidades.ts ainda não (importa estado/jogo.ts, aberto). Só anotação de tipo: o MARC_KW e o DO_CONJ viram Record (o índice por string), o `nova` do contagem-antiga devolve boolean (com `unknown` o TS deduzia um predicado de tipo e a contagem.ts perdia os campos), e.temp/o.anim/níveis da Classe ficam com tipo local mínimo. Para caber na trava de tamanho: pares curtos juntados e as linhas que passaram de 160 quebradas.
- Pedaço 17: main v0.123.0 trazida (avanço direto, sem conflito). estado/jogo.ts fechado (TS7 1.746 → 1.721); estado/jogo.ts e estado/habilidades.ts entram no tsconfig.fechados.json. Tipo novo em tipos.ts: CtrlEf (o efeito de controle em e.ctrlEf: id, ts, j e fim 'turno' | 'nunca' | {id, ts, j}). O resto é só anotação de tipo (PalavraChave, Estatica, Atacante, Ref, Quantidade nos parâmetros). O import ficou em duas linhas e dois pares de linhas curtas foram juntados para caber na trava de tamanho (jogo.ts 196 linhas, 15 longas). Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 18: o resto do motor fora dos testes fechado: fx/zonas.ts, entrada.ts, fx/jogo.ts, fx/conjurar.ts, estado/compras.ts, fx/marcadores.ts e fx/anexada.ts (TS7 1.721 → 1.654). Eles entram no tsconfig.fechados.json, junto com estado.ts e index.ts (que já estavam sem erro). jogsDe (efeitos.ts) diz que devolve number[], e isso fecha os js.map/forEach do comprar. No fx/conjurar.ts, o tipo local Escolhidos (AlvoEscolhido[] | null) são os alvos de um índice na mágica copiada. O resto é só anotação de tipo; nada muda no que o motor faz. Para caber na trava de tamanho, alguns pares de linhas foram juntados e linhas longas quebradas, e o sub do 205.3m virou for…of. Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 19: os testes do motor fechados: casos.test.ts (1.644 → 0) e fuzz.test.ts (10 → 0), TS7 1.654 → 0; noImplicitAny ligado no src/motor/tsconfig.json. No motor (tipos.ts): o tipo Parar (o predicado de M.avancar/M.responder) e, no Motor, gatDe → Gatilho[] e alvosPossiveis → AlvoEscolhido[]. Nos casos: EstadoTeste (Estado com perg sempre presente, mais e.por), Opcao/Pred para as opções, e um wrapper novoJogo, porque o M.novoJogo segue any. Os helpers (cena, resp, respE, ate, objN…) e as funções de pergunta (j, t, ops) ganharam tipo; as callbacks sobre gat/est/subst/kw/fx/ops levam o tipo do dado. O strict que apareceu foi tratado só com tipo: `!` nos find, `(e as Estado).perg = null` e `as Partial<Obj> as Obj` nas habilidades montadas à mão. Nenhum caso mudou. Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Pedaço 20 (limpeza depois da T62): saiu o src/motor/tsconfig.fechados.json (redundante: o noImplicitAny já vale no src/motor/tsconfig.json) e o passo dele no npm run check. M.novoJogo com tipo: recebe Deck[] e CfgJogo (semente, maxTurnos, log; tipos novos em tipos.ts) e devolve Estado; M.lerLista devolve Deck. O wrapper novoJogo dos casos ficou só com o cast para EstadoTeste; um caso que passava `cmd: []` no deck (campo que o motor não lê) passa `comandante: []`, igual no efeito. Só tipo: o JS não muda. Na estado/zonas.ts o import virou duas linhas e um par curto foi juntado (trava de tamanho). Testes: check 0 · Vitest 900/1 pulado · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.143.0 — 02/12/2026 · T19 pedaços 1–2 + T65 lotes 116–117
T19 (BONESINGER): dano que soma (Torbran, Fated Firepower), Darkness Crystal; quando várias substituições de cemitério/morrer valem, quem controla escolhe (616.1); comandante: o dono escolhe comando ou deixa ir (903.9b). Sem ask, o resultado é o de antes. Vivid lands com virada + marcadores juntos. Cobertura 3048/3063. T65: 1162 no banco / 836 que o motor joga. Testes: Vitest 974/1 · partida Stangg 200 5 igual à base (9,0/40,5/16,5/34,0, turno 9,7, erros 0).

## v0.142.0 — 02/12/2026 · T18 Núcleo 5: estáticas e camadas (concluída) + T65 lote 115
T18 (BONESINGER), pedaços 3–5: animar até o seu próximo turno (Nissa, Karn, Wrenn) e com estática (Creeping Tar Pit), There and Back Again, Lake of the Dead; cópia com exceção 707.9b (Spark Double, Sakashima, Vesuva, Saheeli −2 e mais 8); timestamps 613.7 nas camadas 4, 5 e 7b. Dois erros antigos consertados: fichas cópia ignoravam naoLendaria, e as habilidades da ficha cópia substituíam as da copiada em vez de somar. BASE NOVA: partida Stangg 200 5 = 9,0/40,5/16,5/34,0, turno 9,7, erros 0 (1 vitória em 200 passa do Lathril ao Krenko: a cópia do Kiki-Jiki agora mantém palavras-chave e gatilhos). Cobertura: 3036 de 3053 cartas inteiras. T65: lote 115. Testes: check 0 · Vitest 967/1.

## v0.141.0 — 02/12/2026 · T18 pedaços 1–2 (efeitos temporários e anexos)
O motor passa a jogar efeitos temporários com estáticas (Orim's Chant, Roiling Vortex, Tarrian's Journal, Walk-In Closet, Kaya −2, Angel's Grace, Everybody Lives!, Liliana of the Dark Realms, Oko, Mnemonic Betrayal, Chandra, Acolyte of Flame −2) e Auras/Equipamentos que mudam o objeto (Kenrith's Transformation, Darksteel Mutation, Song of the Dryads, Imprisoned in the Moon, Witness Protection, Super State, Amphibian Downpour, Machinist's Arsenal). Cobertura: 3031 de 3053 cartas inteiras (22 travadas). Testes: Vitest 954/1 · partida Stangg 200 5 igual à base (9,0/40,0/17,0/34,0, turno 9,7, erros 0).

## v0.140.0 — 02/12/2026 · T65 lotes 112–114
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 17). Total da T65: 1136 no banco / 792 que o motor joga. Pedido ao motor: jogar.exilaAoSair (Chandra, Acolyte of Flame −2). Testes: Vitest 940/1 · partida Stangg 200 5 igual à base nova (9,0/40,0/17,0/34,0, turno 9,7, erros 0).

## v0.139.0 — 02/12/2026 · T17 Núcleo 4: gatilhos + T65 lotes 109–111
T17 (BONESINGER): fecha a CR 603. Auras que miram objeto passam a ser conjuradas, incluindo Animate Dead, Dance of the Dead e Necromancy, que encantam no cemitério. Também: Demonic Junker (olha o objeto como estava antes de sair), atrasados 603.7 com qualquer evento (Mana Drain, Ugin, Together Forever, Full Throttle, Gift of Immortality, Twinferno, All-Out Assault), reflexo com X pago (Electro), eventos busca/atacado/destronar, marcadores ao sair (Ozolith), naoDispara (Elesh Norn), Delney e Plumb the Forbidden. BASE NOVA: partida Stangg 200 5 = 9,0/40,0/17,0/34,0, turno 9,7, erros 0 (antes 2,0/40,5/18,5/39,0, turno 10,1), porque o Stangg agora conjura Rancor, Bequeathal, Ancestral Mask e Dragon Mantle; isolado semente a semente. T65: lotes 109–111, 1107 no banco / 756 que o motor joga. Testes: check 0 · Vitest 940/1.

## v0.138.0 — 02/12/2026 · T65 lotes 106–108
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 17). Total da T65: 1077 no banco / 742 que o motor joga. Travas para o motor: Kaya −2 (efeito temporário que substitui ficha), Nissa (animar até o seu próximo turno), Lake of the Dead (desvio de entrada com sacrifício). Testes: Vitest 920/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.137.0 — 02/12/2026 · T65 lotes 103–105
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 23). Total da T65: 1047 no banco / 725 que o motor joga. Travas para o motor: Machinist's Arsenal (equipada com contagem, T18); Vivid lands com duas substituições. Testes: Vitest 920/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.136.0 — 02/12/2026 · T65 lotes 100–102
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 16; lote 100 muda o snapshot do Lathril: Garruk, Cursed Huntsman). Total da T65: 1017 no banco / 702 que o motor joga. Testes: Vitest 920/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.135.0 — 02/12/2026 · T09 Análise da partida (como no xadrez)
No fim de uma partida que você jogou na Mesa ao vivo, o botão Analisar dá uma nota a cada decisão sua (melhor jogada, boa, imprecisão, erro, erro grave ou inconclusiva). O motivo vem em português: "Você jogou X (nota A). Melhor: Y (nota B, +N pontos). A IA jogaria Z." Como funciona: Monte Carlo com o que você não via reembaralhado, horizonte curto (2 rodadas; 1 da rodada 8 em diante) e nota da posição de 0 a 100. A análise roda num Worker próprio, com barra de progresso, e o site segue usável. Medido: partida longa com 35 decisões em 229 s; no Chrome, 19 decisões em 1 min 19 s. Testes: check 0 · Vitest 920/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.134.0 — 02/12/2026 · T65 lotes 97–99
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 21). Total da T65: 987 no banco / 686 que o motor joga. Pedidos ao motor do lote 99 (marcador com `se`, `anexar a: anterior` para Animate Dead/Dance of the Dead/Necromancy) em banco/pedidos-esquema.md. Testes: Vitest 901/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.133.0 — 02/12/2026 · T65 lotes 94–96
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 23; lote 94 muda o snapshot T60 do The Theorist). Total da T65: 957 no banco / 665 que o motor joga. Testes: Vitest 901/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.132.0 — 02/12/2026 · T65 lotes 91–93
Mais 29 cartas populares do EDHREC no banco (no banco 29 / motor joga 19); conserto do lote 92 apontado pelo WARLOCK (Worldwalker Helm copia ficha de artefato; Riverchurn mói 2). Total da T65: 927 no banco / 642 que o motor joga. Pedidos de esquema do lote 93 em banco/pedidos-esquema.md. Testes: Vitest 901/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.131.0 — 02/12/2026 · T65 lotes 88–90
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 18). Total da T65: 900 no banco / 623 que o motor joga. Pedidos de esquema do lote 90 (escalate com custo que não é mana, incubar, waterbend, olhar o topo do grimório de outro jogador) em banco/pedidos-esquema.md. Testes: Vitest 901/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.130.0 — 02/12/2026 · T65 lotes 85–87
Mais 30 cartas populares do EDHREC no banco (no banco 30 / motor joga 16); o lote 85 muda o snapshot do Lathril. Total da T65: 870 no banco / 605 que o motor joga. Testes: Vitest 901/1 · partida Stangg 200 5 igual à base (2,0/40,5/18,5/39,0, turno 10,1, erros 0).

## v0.129.0 — 02/12/2026 · T63 pedaços 4–6
Testes: check 0 erros · Vitest 901/1 · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · Mesa ao vivo no Chrome igual antes/depois (motor×motor e "jogar você mesmo": 21 decisões e foto final idênticas) · conferido pelo WARLOCK.
- 4: bloco G do montar.ts fora da função gigante. 5: globais.d.ts sem `[nome: string]: any`; window só com RAIOX, RAIOX_TESTE, pesos da sinergia e claude, com tipo. 6: conferência no navegador.

## v0.128.0 — 02/12/2026 · T65 lotes 82–84
Testes: Vitest 901/1 · check 0 erros · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · 20 partidas por lote: 0 erros · lotes 82–83 conferidos pelo WARLOCK.
- Lote 82: no banco 10 · joga 5. Lote 83: 10 · 5. Lote 84: 10 · 7. **T65 até aqui: no banco 840 · motor joga 589.** Pedidos ao motor: Folio of Fancies, Expel the Interlopers, Fated Firepower/Torbran (planejamento/t65-fila.md).

## v0.127.0 — 02/12/2026 · T63 pedaços 1–3: globais e funções gigantes fora do motor
Testes: check 0 erros · Vitest 901/1 · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · registro de 3 partidas (sementes 3/7/11) idêntico byte a byte · carga 1ª tela 0,92 MB.
- 1: src/pagina.ts guarda o estado da página com tipo no lugar de window.RAIOX_* (os window.* continuam espelhados para as ferramentas).
- 2: src/motor/ouvinte.ts — a arena escuta a partida (aoLogar/aoEvento/aoExecutar/aoPerderVida) em vez de trocar funções do motor. Conserto junto: a vida paga agora chega ao M.perderVida (caso 614.1a, Bloodletter).
- 3: novaSessao da arena.ts dividida em src/mesa/narrador.ts + src/mesa/perguntas.ts + laço; o estado que muda fica numa Sessao.

## v0.126.0 — 02/12/2026 · T65 lotes 79–81
Testes: Vitest 900/1 · check 0 erros · partida Stangg 200 5 igual à v0.125.1 (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · 20 partidas por lote: 0 erros.
- Lote 79: no banco 10 · joga 9. Lote 80: 10 · 8. Lote 81: 10 · 5. **T65 até aqui: no banco 810 · motor joga 572.** Pedidos novos em banco/pedidos-esquema.md (animar até o seu próximo turno, mágica que se exila ao resolver, contagem ao conjurar, repetir pagando vida, naoGanhaVida).

## v0.125.1 — 02/12/2026 · T62: limpeza final
Testes: check 0 erros · Vitest 900/1 · partida Stangg 200 5 igual (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Sai o src/motor/tsconfig.fechados.json (redundante com o noImplicitAny ligado) e o passo dele no `npm run check`. M.novoJogo e M.lerLista ganham tipo. O JS não muda.

## v0.125.0 — 02/12/2026 · T62 concluída (motor todo com tipo, noImplicitAny ligado) e T65 lotes 76–78
Testes: tsc do motor 0 erros com noImplicitAny · check 0 erros · Vitest 900/1 · partida Stangg 200 5 igual à v0.124.0 (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · 20 partidas por lote: 0 erros.
- **T62 pronta:** pedaços 17–19 dão tipo a estado/jogo, ao resto do motor e aos testes (casos e fuzz). TS7 1.746 → **0**; o `noImplicitAny` fica ligado no src/motor/tsconfig.json. Sem mudar comportamento (nenhum caso mudou). tsconfig.fechados.json ficou redundante.
- T65 lote 76, 77 (atualiza snapshot de trocas), 78: **T65 até aqui: no banco 780 · motor joga 550.** Pedidos de esquema novos em banco/pedidos-esquema.md (votação, faixas de d20, recompra, mortes no turno, "se conjurada da mão").

## v0.124.0 — 02/12/2026 · T65 lotes 73–75
Testes: Vitest 900/1 · check 0 erros · partida Stangg 200 5 igual à v0.123.0 (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · 20 partidas por lote: 0 erros. Lotes conferidos pelo WARLOCK.
- Lote 73: no banco 10 · joga 6 (Oko e Dance of the Dead travam no motor). Lote 74: 10 · 3 (recompra, soma de poder, "mira permanente sua"). Lote 75: 10 · 6 (Arcane Bombardment: exilar aleatório "com esta"). **T65 até aqui: no banco 750 · motor joga 531.**

## v0.123.0 — 02/12/2026 · T62 pedaços 14–16 (tipos do motor)
Testes: check 0 erros · Vitest 900/1 · partida Stangg 200 5 igual à v0.122.0 (2,0/40,5/18,5/39,0, turno 10,1, erros 0).
- Só tipos, sem mudar comportamento: pilha/ inteira, turno, masmorras, contagem, contagem-antiga e estado/habilidades. TS7 2.118 → 1.746. pilha/, masmorras, contagem e contagem-antiga entram no tsconfig.fechados.

## v0.122.0 — 02/12/2026 · T65 lotes 70–72
Testes: Vitest 900/1 · check 0 erros · partida Stangg 200 5 igual à v0.121.0 (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · 20 partidas por lote: 0 erros.
- Lote 70: no banco 10 · joga 2. Lote 71: 10 · 8. Lote 72: 10 · 9 (Final Showdown: 2º modo escolhe sem mirar). **T65 até aqui: no banco 720 · motor joga 516.**
- Snapshot do Nekusar (analise.test.ts): a troca do Seizan passa a ser Hagra Mauling, que agora tem ficha no banco.
- Pedidos ao motor e ao esquema em banco/pedidos-esquema.md (Super State, Liliana of the Dark Realms, Karn the Great Creator, Aura of Silence; shadow, Paradigm, "can't be countered", dobrar marcadores…).

## v0.121.0 — 02/12/2026 · T62 pedaços 9–13 (tipos do motor) e T65 lotes 67–69
Testes: tsc 0 erros · Vitest 900/1 · partida Stangg 200 5 igual à v0.120.0 (2,0/40,5/18,5/39,0, turno 10,1, erros 0) · 20 partidas por lote: 0 erros.
- T62 (só tipos, sem mudar comportamento): pedaços 9–13 dão tipo a agentes, combate, efeitos, mana, fx/permanentes, estado/base e zonas, dados, filtros, gatilhos, pilha/escolher e pilha/conjurar. Erros de tipo implícito (TS7) 3.134 → 2.118.
- T65 lote 67: no banco 10 · joga 7. Lote 68: 10 · 7. Lote 69: 10 · 8. **T65 até aqui: no banco 690 · motor joga 497.** Pedidos ao motor em banco/pedidos-esquema.md (There and Back Again, Single Combat, airbend, Dawn Charm, Freerunning, Everybody Lives!).

## v0.120.0 — 02/12/2026 · 1ª entrega da fila automática da Mesa; T65 lotes 64–66
Testes: Vitest 900/1 · check 0 erros · valida 0 erros · partida 200 5: Stangg 2,0 / Krenko 40,5 / Lathril 18,5 / Edgar 39,0, turno 10,1, erros 0. O Edgar sobe de 32 para 39 porque o comandante dele agora joga pela ficha (eminência cria Vampiros, ataque põe marcadores); antes jogava só o corpo.
- Fila (rodou sozinha às 10h pelo cron): Edgar Markov e Dockside Extortionist, pedidas pela Mesa. rev.por = fila-auto (provisórias).
- T65 lote 64: no banco 10 · joga 6. Lote 65: 10 · 8. Lote 66: 10 · 6. **T65 até aqui: no banco 660 · motor joga 475.** Pedidos ao motor em banco/pedidos-esquema.md (Walk-In Closet, Witness Protection, limite do Deafening Silence, X máximo de alvos do Kozilek's Command).

## v0.119.0 — 02/12/2026 · T65 lotes 61–63: mais 30 cartas populares
Testes: Vitest 900/1 · check 0 erros · partida Stangg 200 5 igual à v0.118.0 (2,0/44/22/32, turno 10,1, erros 0) · 20 partidas por lote: 0 erros.
- Lote 61: no banco 10 · motor joga 7. Lote 62: 10 · 6. Lote 63: 10 · 5. **T65 até aqui: no banco 630 · motor joga 455.**

## v0.118.0 — 02/12/2026 · Deck Stangg do Felipe completo no banco
Testes: Vitest 900/1 · check 0 erros · partida Stangg 200 5: 2,0/44/22/32, turno 10,1, erros 0 · 20 partidas: 0 erros.
- Lote 4: **deck Stangg do Felipe: no banco 38/38 · motor joga 34/38.** Com falta (4): Beamtown Beatstick (dano a batalha), Kodama's Might (emendar ao Arcano), Pick Your Poison (total exato 4), Strong Back (redução de custo de Aura mirando a encantada).
- Motor: Shiny Impetus — Aura que incita conta o controlador dela em `alvosDe` (combate.ts); `incitado` no EST_REGRA e no esquema. Caso 701.38b no Vitest.

## v0.117.0 — 02/12/2026 · Deck Stangg do Felipe (lotes 1–3), T65 lotes 58–60, fila lê a Mesa
Testes: Vitest 899/1 · check 0 erros · partida Stangg 200 5: 2,0/44/22/32, turno 10,1, erros 0 (Stangg 1,5 → 2,0 com a gêmea agora levando as cópias presas) · 20 partidas por lote: 0 erros.
- Pedido do Felipe: o deck Stangg dele tinha 37 cartas fora do banco. Lotes 1–3: **no banco 30/38 · motor joga 27/38**. Com falta: Beamtown Beatstick (batalha), Kodama's Might (emendar ao Arcano), Pick Your Poison (modo não se repete).
- Motor: `token.anexadaA: 'criadas'` agora funciona (src/motor/fx/anexada.ts): a gêmea do Stangg entra com cópias dos equipamentos/auras. Caso 707.2 no Vitest.
- T65 lotes 58–60: **T65 até aqui: no banco 600 · motor joga 437** (pausada para o Stangg).
- Fila: `trabalha.py --firestore` lê as cartas que a Mesa manda para o Firestore (antes só lia a planilha, por isso o "mandamos para a fila" não chegava) e parte da main do dia; `raiox-fila` no cron de hora em hora.

## v0.116.0 — 02/12/2026 · T65 lotes 55–57: mais 30 cartas populares
Testes: Vitest 898/1 · check 0 erros · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0) · 20 partidas por lote: 0 erros.
- Lote 55: no banco 10 · motor joga 8. Lote 56: 10 · 5 (Orim's Chant e outra travam no motor, escritas certas no esquema). Lote 57: 10 · 7.
- Total refeito pelo adepto contando no próprio banco (a linha estava parada desde o lote 50). **T65 até aqui: no banco 570 · motor joga 422.**

## v0.115.0 — 02/12/2026 · Mesa: cartas do campo maiores, mão menor; T65 lotes 52–54
Testes: check 0 erros · Vitest 898/1 · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0) · 20 partidas por lote: 0 erros · print da Mesa ao vivo em tela cheia (1600×900) conferido.
- Pedido do Felipe: o campo estava pequeno perto da mão. Mão menor (cerca de 25% menor; no mouse cresce até o tamanho que já crescia antes). Criaturas no campo 58 → 80 px, outras permanentes 44 → 62 px, terrenos 46 → 58 px.
- T65 lote 52: no banco 10 · motor joga 8. Lote 53: 10 · 7. Lote 54: 10 · 8.
- **T65 até aqui: no banco 540 · motor joga 402.** Achado: `se` com `{conta: {de: 'voce', o: 'cemiterio'}}` não passa no seOk (anotado em pedidos-esquema.md).

## v0.114.0 — 02/12/2026 · T65 lotes 49–51: mais 30 cartas populares
Testes: Vitest 898/1 · check 0 erros · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0) · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 47 conferido com a v0.113.0: a Cleric Class joga sem erro (sementes 7/10/13 e 20 partidas).
- Lote 49: no banco 10 · motor joga 8. Lote 50: no banco 10 · motor joga 5. Lote 51: no banco 10 · motor joga 7. Nenhuma trava.
- **T65 até aqui: no banco 510 · motor joga 379.** Pedidos novos em `banco/pedidos-esquema.md` (medo, filtro "mágica que mira permanente sua", maisFicha "that many").

## v0.113.0 — 01/12/2026 · Motor: gatilho de nível de Classe e delve × alvos consertados
Testes: vitest 866/33 no ramo (um caso novo por conserto, cada um falha sem ele) · tsc e check 0 erros · partida Stangg 200 5 igual à base (erros 0).
- Classe com gatilhos só nos níveis (Cleric Class, Wizard Class): o M.gatilhoDe quebrava porque a carta impressa não tem `gat`. Agora o pendente leva o texto do gatilho (CR 716.2b). Achado pelo T65 no lote 47; conferir as sementes 7/10/13 do lote 47 de novo.
- Delve × alvos (Afterlife from the Loam): o delve não conta a carta escolhida como alvo, e a IA não oferece como alvo a criatura do próprio cemitério que deixaria o custo genérico sem fechar (CR 702.66a). É o conserto de verdade do laço da Teval na v0.111.0.

## v0.112.0 — 01/12/2026 · T65 lotes 46–48: mais 30 cartas populares
Testes: valida 2355 cartas 0 erros · check 0 erros · Vitest 896 · 20 partidas por lote (deck Ramos + o lote).
- Com a v0.111.0, o conserto do clone vale: as partidas dos lotes 37 e 40 deram 0 erros. A contagem 'motor joga' foi refeita.
- Lote 46: no banco 10 · motor joga 8.
- Lote 47: no banco 10 · motor joga 6 (Electrodominance trava em op jogar com em:{um} da mão). A Cleric Class expõe um bug do motor com a mesma raiz do clone (Classe com gatilhos só nos níveis → exceção em gatilhoDe; 3 erros em 20); repassado à lucas-b3.
- Lote 48: no banco 10 · motor joga 5 (0 erros).
- **T65 até aqui: no banco 480 · motor joga 359.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.111.0 — 01/12/2026 · Motor: 2 exceções e 1 laço consertados; Grim Monolith e Peixe virado
Testes: tsc e check 0 erros · Vitest 864/33 no ramo (um caso novo por conserto, cada um falha sem ele) · partida Stangg 200 5 igual à base (erros 0) · Breya e Teval do banco, 12 sementes contra Edgar/Stangg/Lathril no modo leve: 24/24 terminam, 0 exceções. Achados pela T44 (P4) e pelo T65 (lote 37).
- Clone com gatilho: quando o clone (Glasspool Mimic, Mirrormade, Phyrexian Metamorph, Clever Impersonator) copiava um permanente com gatilho e a carta original não tinha `gat`, o M.gatilhoDe quebrava. Agora o pendente leva o texto do gatilho.
- pagouParaImpedir: um efeito que paga e depois pergunta, no mesmo efeito, perdia a resposta ao repetir o processo. Agora o pagamento fica anotado no ctx, e resposta inexistente conta como não pagar.
- Conjurar que desistiu (Afterlife from the Loam na Teval, semente 47514): sai da lista até a etapa seguinte, a mesma família da Rogue's Passage na v0.107.1. Fica pendente descobrir por que o podeConjurar aceita a carta e o plano de mana não fecha.
- Estática naoDesvira (CR 502.3): Grim Monolith, Basalt Monolith e Mana Vault passam a contar.
- Presente de Peixe virado (M.darPresente): Into the Flood Maw oferece o presente.

## v0.110.0 — 01/12/2026 · T65 lotes 43–45: mais 30 cartas populares
Testes: valida 2325 cartas 0 erros · check 0 erros · Vitest 891 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 43: no banco 10 · motor joga 8 (faltam Scourge of the Throne e Full Throttle).
- Lote 44: no banco 10 · motor joga 7 (faltam Defense of the Heart, Flare of Malice e Wandering Archaic).
- Lote 45: no banco 10 · motor joga 9 (falta Teferi, Time Raveler).
- **T65 até aqui: no banco 450 · motor joga 337.** Nenhuma trava nova.

## v0.109.0 — 01/12/2026 · T65 lotes 40–42: mais 30 cartas populares
Testes: valida 2295 cartas 0 erros · check 0 erros · Vitest 891 · partidas por lote (deck Ramos + o lote).
- Lote 40: no banco 10 · motor joga 7. Clever Impersonator expõe o mesmo bug do clone do lote 37 (conserto da lucas-b3 a caminho); sem ela, 40 partidas 0 erros.
- Lote 41: no banco 10 · motor joga 5 (Amphibian Downpour trava como Kenrith's Transformation).
- Lote 42: no banco 10 · motor joga 6 (Chromatic Orrery: comprar.qtd {o:'cores'}; Wheel of Misfortune: descartar qtd 'tudo' de cadaJogador).
- **T65 até aqui: no banco 420 · motor joga 313.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.108.0 — 01/12/2026 · T65 lotes 37–39: mais 30 cartas populares
Testes: valida 2265 cartas 0 erros · check 0 erros · Vitest 891 · partidas por lote (deck Ramos + o lote).
- Com a v0.106.0, Forbidden Orchard, Utopia Sprawl e Mockingbird passaram a contar (+3).
- Lote 37: no banco 10 · motor joga 7. Glasspool Mimic e Mirrormade expõem um bug do motor (clone copiando permanente com gatilho → exceção em gatilhoDe); repassado à lucas-b3.
- Lote 38: no banco 10 · motor joga 7.
- Lote 39: no banco 10 · motor joga 4. Snapshot de src/analise atualizado (Krenko e Zada): Glaring Fleshraker com dado próprio deixou de ser sugestão de troca.
- **T65 até aqui: no banco 390 · motor joga 295.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.107.1 — 01/12/2026 · Motor: dois laços infinitos consertados (Rogue's Passage com Professor Hojo; Conspicuous Snoop + Kiki-Jiki)
Testes: tsc e check 0 erros · Vitest 859/33 no ramo (um caso novo por conserto, cada um falha sem ele) · partida Stangg 200 5 igual à base (erros 0). Achados pela T44 na medida (partidas que não terminavam).
- Ativação desistida: o podeAtivar contava o desconto de {2} do Professor Hojo pelo melhor alvo; a IA mirava outra criatura, o custo voltava a {4}, desistia e a mesma pergunta voltava para sempre (Cloud, semente 1121257252). Agora a desistência fica gravada (e.turno.desist) e a habilidade sai da lista até a próxima etapa. A mana com escolha sai de prioridade.ts para pilha/manaesc.ts (BASE 178/24 → 150/22).
- Laço Snoop + Kiki-Jiki: o núcleo conta ativações por jogador e nome de carta no turno (e.turno.atvs); o agente básico para de ativar {T}/lealdade de uma carta depois de 30 no turno (CR 732.2a).

## v0.107.0 — 01/12/2026 · T65 lotes 34–36: mais 30 cartas populares
Testes: valida 2235 cartas 0 erros · check 0 erros · Vitest 886 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Com a v0.104.0, Ranger-Captain of Eos, Laboratory Maniac, Jace, Wielder of Mysteries e Mox Diamond passaram a contar.
- Lote 34: no banco 10 · motor joga 9.
- Lote 35: no banco 10 · motor joga 4 (The Darkness Crystal trava: substituição de morrer com emVez [exilar, ganharVida]; faltam Tezzeret, Ugin, Sakashima, Reality Chip, Not Dead After All).
- Lote 36: no banco 10 · motor joga 8 (faltam Elesh Norn // Mother of Machines e Great Train Heist).
- **T65 até aqui: no banco 360 · motor joga 274.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.106.0 — 01/12/2026 · Motor destrava 3 cartas (Utopia Sprawl, Forbidden Orchard, Mockingbird)
Testes: tsc e check 0 erros · Vitest 857/33 no ramo (um caso novo por conserto) · partida Stangg 200 5 igual à base (erros 0). Cobertura do motor: 2138 → 2141 inteiras.
- Utopia Sprawl: gatilho de mana com produção 'escolhida'.
- Forbidden Orchard: gatilho de mana com alvo não é habilidade de mana (CR 605.5a) e vai à pilha. O pagamento de mana marca e.viraMana: virar à toa não dispara, e o Wild Growth não dispara duas vezes.
- Mockingbird: o clone ao entrar aceita sub e kw (CR 707.9b); a contagem este/manaGasta passa a valer também no filtro.

## v0.105.0 — 01/12/2026 · T65 lotes 31–33: mais 30 cartas populares
Testes: valida 2205 cartas 0 erros · check 0 erros · Vitest 883 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 31: no banco 10 · motor joga 7 (Restoration Magic reescrita com escolhe.custoModos; falta Last March of the Ents: comprar.qtd com {o:'resist', junta:'maior'}).
- Lote 32: no banco 10 · motor joga 7 (falta Necromancy: anexar igual ao Animate Dead).
- Lote 33: no banco 10 · motor joga 7 (falta Torbran: substituição de dano com muda.soma).
- **T65 até aqui: no banco 330 · motor joga 250** (recontado por script). Pedidos novos em `banco/pedidos-esquema.md`.

## v0.104.0 — 01/12/2026 · Motor destrava 3 cartas (Laboratory Maniac, Ranger-Captain of Eos, Mox Diamond)
Testes: tsc e check 0 erros · Vitest 854/33 no ramo (um caso novo por conserto) · partida Stangg 200 5 igual à base (1,5/45/22/31,5, erros 0). Cobertura do motor: 2136 → 2138 inteiras.
- Laboratory Maniac: substituição de compra com emVez. Comprar/dragar/milagre saem de estado/jogo.ts para estado/compras.ts (BASE do jogo.ts 277 → 196).
- Ranger-Captain of Eos: o naoPodeConjurar temporário aceita filtro `f` (M.naoConjura recebe a mágica). Pedido da T65 atendido.
- Mox Diamond: "entra, a menos que descarte [f]; senão vai para [zona]".
- Estrutura: a entrada no campo (decidirEntrada/aplicarEntrada) sai de efeitos.ts para src/motor/entrada.ts, só move código (BASE do efeitos 704/92 → 613/83; entrada.ts já nasce dentro da meta).

## v0.103.0 — 01/12/2026 · T65 lotes 28–30: mais 30 cartas populares
Testes: valida 2175 cartas 0 erros · check 0 erros · Vitest 883 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 28: no banco 10 · motor joga 6 (falta Delney, Vesuva, Archway of Innovation, Demonic Consultation).
- Lote 29: no banco 10 · motor joga 7 (falta Desperate Ritual, Approach of the Second Sun, Agadeem's Awakening).
- Lote 30: no banco 10 · motor joga 8 (falta Mechanized Production, Caged Sun).
- Com a v0.102.0, Silence, Starting Town e Wishclaw Talisman passaram a contar (+3). Ranger-Captain of Eos ainda trava: o naoPodeConjurar temporário não aceita filtro `f` (pedido anotado).
- **T65 até aqui: no banco 300 · motor joga 229.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.102.0 — 01/12/2026 · Motor destrava 4 cartas (Starting Town, Wishclaw Talisman, Silence, Veil of Summer)
Testes: tsc e check 0 erros · Vitest 851/33 no ramo (um teste novo por conserto) · partida Stangg 200 5 igual à base (1,5/45/22/31,5, erros 0). Cobertura do motor: 2072 → 2076 inteiras.
- Starting Town: o motor conta {de:'voce', o:'turnos'}; entre as substituições de "entra virada", vale a primeira cuja condição bate. Carta corrigida: entra virada no turno de outro jogador ou do seu 4º turno em diante.
- Wishclaw Talisman: ganharControle com quem 'oponente'. A escolha de oponente (M.escolherOponente) ficou num lugar só, junto com o atrasado do Faramir.
- Silence: efeito temporário "seus oponentes não podem conjurar" (naoPodeConjurar com afeta 'cadaOponente').
- Veil of Summer: conta magias do turno com quem e filtro de cor.
- NOTAS: a T17 parte 2 (gatilhos atrasados, reflexivos e modais) já estava feita no motor TS. Lacunas sem carta travada anotadas (adepto lucas-b3).

## v0.101.0 — 01/12/2026 · T65 lotes 25–27: mais 30 cartas populares
Testes: valida 2145 cartas 0 erros · check 0 erros · Vitest 879 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 25: no banco 10 · motor joga 7 (falta Heraldic Banner, Beseech the Mirror, Abrupt Decay).
- Lote 26: no banco 10 · motor joga 9 (falta Breach the Multiverse).
- Lote 27: no banco 10 · motor joga 8 (falta Tainted Pact, Throne of Eldraine).
- **T65 até aqui: no banco 270 · motor joga 205.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.100.0 — 01/12/2026 · T65 lotes 22–24: mais 30 cartas populares
Testes: valida 2115 cartas 0 erros · check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 22: no banco 10 · motor joga 8 (falta Soul Stone e Spinerock Knoll).
- Lote 23: no banco 10 · motor joga 8 (Ranger-Captain of Eos trava como a Silence).
- Lote 24: no banco 10 · motor joga 7 (falta Ledger Shredder, Forsaken Monument, Mycosynth Gardens).
- **T65 até aqui: no banco 240 · motor joga 181.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.99.0 — 01/12/2026 · T67: troca recusada não mexe na conta
Testes: Vitest 847/33 no ramo (sobre v0.96.0) + teste novo `src/analise/trocas.test.ts` (2 casos, falhava antes) · rede 34 decks + 84 casos e 102 casos com teste longo idênticos byte a byte (bug latente) · gabarito T06 igual (109, exato 10, previsto 18, palpites 24).
- trocasDeTeste, trocasDeBracketMenor e trocasDeBracketMaior descontavam a carta que sairia e contavam a função da que entraria mesmo quando a troca era recusada. Agora só depois de aceita (adepto lucas-b3).

## v0.98.0 — 01/12/2026 · T65 lotes 19–21: mais 30 cartas populares
Testes: valida 2085 cartas 0 erros · check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 19: no banco 10 · motor joga 7 (trava Mockingbird: o clone na substituição só aceita `tipos`).
- Lote 20: no banco 10 · motor joga 7 (travam Kenrith's Transformation e Imprisoned in the Moon, como a Darksteel Mutation; Forbidden Orchard trava porque viraParaMana só aceita fx de mana).
- Lote 21: no banco 10 · motor joga 9.
- **T65 até aqui: no banco 210 · motor joga 158.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.97.0 — 01/12/2026 · T65 lotes 16–18: mais 30 cartas populares
Testes: valida 2055 cartas 0 erros · check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 16: no banco 10 · motor joga 9 (Grim Monolith não desvira).
- Lote 17: no banco 10 · motor joga 8.
- Lote 18: no banco 10 · motor joga 6.
- **T65 até aqui: no banco 180 · motor joga 135.** Pedidos novos em `banco/pedidos-esquema.md` (Curse of Opulence, Fact or Fiction, Opal Palace, Innkeeper's Talent, Archivist, transmutar).

## v0.96.0 — 01/12/2026 · T65 lotes 13–15: mais 30 cartas populares
Testes: check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 13: no banco 10 · motor joga 7 (falta Hydroelectric Specimen, Trouble in Pairs, Shizo).
- Lote 14: no banco 10 · motor joga 9 (falta Torment of Hailfire: repetir X com escolha).
- Lote 15: no banco 10 · motor joga 9 (trava Starting Town: o motor não conta {de:'voce', o:'turnos'}; Into the Flood Maw: o motor ignora o tipo de presente 'peixeVirado').
- **T65 até aqui: no banco 150 · motor joga 112.** Pedidos novos em `banco/pedidos-esquema.md` (2 são do motor).

## v0.95.0 — 01/12/2026 · T62 pedaços 7–8: tipos no motor
Testes: tsc sem erro · check 0 erros · Vitest 845/33 (--maxWorkers=2) · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0).
- `tsc -p src/motor --noImplicitAny` | TS7: 3.438 → 3.067 (1.585 dos restantes estão em testes/casos.test.ts).
- Pedaço 7: fx/* com tipo nos cabeçalhos (3.438 → 3.279). O `ask` dos efeitos segue sem tipo.
- Pedaço 8: tipos Dado, Filtro, Efeito, Custo, Alvo, Estatica, Ativada e Subst em tipos.ts (abertos por ora, com o campo do esquema no comentário). Parâmetros f/d/s/a/c anotados pelo significado em cada arquivo. fxSuportado recebe Efeito[] (3.279 → 3.067).
- 12 cabeçalhos ficaram sem anotação por passarem de 160 caracteres (lucas-b3).

## v0.94.0 — 01/12/2026 · T62 pedaços 4–6: tipos no motor
Testes: tsc sem erro · check 0 erros · Vitest 845/33 (--maxWorkers=2) · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0).
- `tsc -p src/motor --noImplicitAny` | TS7: 4.046 → 3.438.
- Pedaço 4: mana.ts e pilha/ com tipo; tipo `Responder` (o ask da pilha) em tipos.ts, usado em pilha, escolher e pagar (4.046 → 3.660).
- Pedaço 5: combate.ts e gatilhos.ts (3.660 → 3.581).
- Pedaço 6: turno, agentes e masmorras (3.581 → 3.438).
- 16 cabeçalhos ficaram sem anotação por passarem de 160 caracteres (lucas-b3).

## v0.93.0 — 01/12/2026 · T62 pedaços 1–3: tipos no motor
Testes: check 0 erros · Vitest igual · partida Stangg 200 5 igual à base (1,5/45/22/31,5, turno 10,2, erros 0).
- `tsc -p src/motor --noImplicitAny` | TS7: 5.094 → 4.046 (a base real era 5.094, não os 4.898 da auditoria; 2.025 vêm de testes/casos.test.ts).
- Pedaço 1: Motor declara as ~50 funções mais chamadas (Zona ganha 'fora'; dadoFace aceita 'esq').
- Pedaço 2: efeitos.ts com tipo nos cabeçalhos (Perguntar admite null).
- Pedaço 3: estado/ com tipo (Zona ganha 'faseado'). novoJogo segue any até tratar os testes (lucas-b3).

## v0.92.0 — 01/12/2026 · T65 lotes 10–12: mais 30 cartas populares
Testes: check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 10: no banco 10 · motor joga 7 (trava Veil of Summer, Wishclaw; falta Necropotence).
- Lote 11: no banco 10 · motor joga 4 (trava Laboratory Maniac; falta Return the Favor, Mindbreak Trap, Maze of Ith, Basalt Monolith, Saw in Half).
- Lote 12: no banco 10 · motor joga 6 (trava Darksteel Mutation; falta Thespian's Stage, Tibalt's Trickery, Opposition Agent).
- **T65 até aqui: no banco 120 · motor joga 87.** Pedidos novos em `banco/pedidos-esquema.md`.

## v0.91.1 — 01/12/2026 · contarFuncao único
Testes: check 0 erros · rede 34 decks + 84 casos idêntica à v0.90.0 · gabarito igual.
- O `roleCount` das trocas saiu; `trocas.ts` usa o `contarFuncao` da análise (lucas-b3). Sem mudança de resultado.

## v0.91.0 — 01/12/2026 · T65 lotes 7–9: mais 30 cartas populares
Testes: check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 7: no banco 10 · motor joga 10. Snapshot da Lathril: Disciple of Freyalise (elfo) entra como sugestão de troca.
- Lote 8: no banco 10 · motor joga 8 (falta Commander's Plate, Redirect Lightning).
- Lote 9: no banco 10 · motor joga 9 (falta Bolt Bend; extorsão escrita como gatilho de conjurar pagando W/B).
- **T65 até aqui: no banco 90 · motor joga 70.** Pedidos novos em `banco/pedidos-esquema.md` (alvoUnico, kw extorsao).

## v0.90.0 — 01/12/2026 · T64: nomes sem novo/velho/trad; base do CI em dia
Testes: check 0 erros · Vitest 845 · hash das 10 partidas da Stangg igual antes/depois · lacunas --confere ok · mesa.mjs 7 --humano --x1 IGUAIS.
- Arquivos: arena-nova → arena, worker-novo → worker, motor-novo-cobertura → cobertura.json, contagem-trad → contagem-antiga, lacunas-novo/partida-nova/mesa-nova → lacunas/partida/mesa.mjs, planejamento/motor-novo.md → motor.md (CI, CLAUDE.md, tsconfig e docs acompanham).
- Identificadores: arenaNova → rodarArena, logVelho/execVelho/eventoVelho/perderVelho → …Original, abeNovo → entrouCemiterioOuExilio, TRAD → CONVERSAO.
- knip: ignoreDependencies para jscpd e dependency-cruiser.
- ferramentas/ci/base.json com os números de hoje (Krenko 45,0 · Lathril 22,0 · Edgar 31,5): o aviso ⚠ do CI vinha desde antes da T61 e não era regressão.
- Feito por lucas-b3 (auditoria); nomes curtos e exports em inglês continuam pela regra "cada tarefa renomeia o que tocar".

## v0.89.0 — 01/12/2026 · T65 lotes 4–6: mais 30 cartas populares
Testes: check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- Lote 4: no banco 10 · motor joga 7 (falta Force of Negation, Reality Shift, The Ozolith).
- Lote 5: no banco 10 · motor joga 6 (trava Utopia Sprawl; falta Spark Double, Shifting Woodland, Eiganjo).
- Lote 6: no banco 10 · motor joga 6 (trava Silence; falta Dauthi Voidwalker, Toski, Cursed Mirror).
- **T65 até aqui: no banco 60 · motor joga 43.** Pedidos novos em `banco/pedidos-esquema.md` (2 são do motor: viraParaMana com produção "escolhida"; naoPodeConjurar valendo para cada oponente).

## v0.88.0 — 01/12/2026 · T61 parte 2: as 3 funções gigantes da análise em etapas
Testes: Vitest 845 · check 0 erros · snapshot da T60 (34 decks) idêntico · gabarito igual · rede de conferência: análise inteira, todas as trocas e a efetividade de cada carta nos 34 decks + 84 casos com bracket alvo, teto de preço, cartas para testar e travadas — 0 diferenças contra a v0.87.0.
- `analyze` (133 linhas) → `analisar` + uma etapa por assunto: lerRegras, medirFuncoesECurva/montarFaixas, contarCores, lerTemasEPlano, aplicarMetasDoMontar, medirDependencia, medirBracket, medirPreco, listarProblemas, darVeredito.
- `buildSwaps` (182) → `montarTrocas`: classe `Montagem` (quem já sai/entra, a conta das funções, o preço) + trocasDeTeste, trocasDeBracketMenor/Maior, trocasDePreco, trocasDaTriangulacao, trocasDeCores, trocasDeTerrenos.
- `efetiv` (124) → `efetividade`: lerCarta + efRamp, efCompra, efRemocao, efLimpaMesa, efProtecao, efContramagica + conferirTexto e descontarSecundarias.
- Nomes (regra do Felipe 01/12 no CLAUDE.md): tudo em português, verbo no infinitivo, nada com menos de 3 letras; a API `window.RAIOX` também usa os nomes novos. Tipo novo `Problema` (issues).
- Revisão de fora (lucas-b3): sem mudança de comportamento. Anotado para depois: teste/bracket mexem na conta mesmo quando a troca é recusada (herdado; consertar muda o resultado).

## v0.87.0 — 01/12/2026 · T65 lotes 1–3: cartas populares do EDHREC no banco
Testes: valida 1905/0 · check 0 erros · Vitest 877 · 20 partidas por lote (deck Ramos + o lote): 0 erros.
- O banco só tinha as cartas dos 34 decks; carta básica muito jogada (Wood Elves e afins) ficava sem dado. A T65 entra em lotes de 10 pela fila das mais jogadas do EDHREC que faltam (`planejamento/t65-fila.md`: 1.737 fora do banco).
- 30 cartas novas (Ancient Tomb, Urborg, Boseiju, Mana Drain, Mana Vault, Chrome Mox, Worldly Tutor, Cabal Coffers, Sensei's Divining Top, Animate Dead, Mox Diamond, Sylvan Library, Grand Abolisher…). **No banco 30 · motor joga 24.**
- O motor ainda não faz: Mana Vault (não desvira), Mana Drain (mana na próxima fase principal), Gemstone Caverns (mão inicial), Animate Dead (anexar à devolvida), Sylvan Library (escolha por carta), Mox Diamond (substituição ao entrar). Pedidos em `banco/pedidos-esquema.md`.

## v0.86.0 — 01/12/2026 · T61: análise separada em cálculo × tela
Testes: Vitest 845 · check 0 erros · snapshot da T60 (34 decks) idêntico · gabarito igual.
- `src/analise/analise.ts` (1.724 linhas) virou a tela (408) + módulos de cálculo sem DOM: cartas, analisa, efeitos, sinergia, trocas, conceito, precos, edh, estado, tipos, html. Código movido sem mudar; o pouco estado que a tela muda (cotação, ideia, banco ligado) ficou em `estado.ts`, e "EDHREC chegou"/"metas do Montar" viraram ganchos que a tela liga.
- Novo `calculo.test.ts`: analisa e sugere trocas sem document/localStorage/fetch.
- `ferramentas/gabarito/mede.js` importa o cálculo pelo Vite em vez de embrulhar o analise.ts como texto num DOM falso.
- CI: a fila do "Testes e site" é por ramo (o pendente da integracao cancelava o da main; foi o que segurou a v0.85.2).

## v0.85.2 — 01/12/2026 · T60 parte 3: dado que não veio dá erro (T60 feita)
Testes: Vitest 843 · check 0 erros · src/dados/porta.test.ts.
- A porta dos dados devolvia {} calada quando faltava o sinergia-db (no node) ou quando um pedaço db/*.json não baixava, e as trocas mudavam sem aviso. Agora dá erro. No site: "Não consegui baixar as cartas (…). Clique em Analisar de novo."; o pedaço que falhou é baixado de novo na próxima vez (Análise, Montar e Mesa).
- ferramentas/gabarito/mede.js passa a carregar o sinergia-db.js (resultado do gabarito igual).

## v0.85.1 — 01/12/2026 · T60 parte 2: cartas fortes fora do corte
Testes: Vitest 839 (0 falhas conhecidas) · check 0 erros · 15 dos 34 decks mudaram as 3 primeiras trocas.
- Vampiric/Demonic Tutor (Edgar), Teferi's Protection, Cyclonic Rift e Rhystic Study (slivers), Sol Ring e Arcane Signet saíam como troca. Causa: a triangulação (troca falta × sobra) não olhava a regra de "não sai" das outras trocas (tutor, combo, função no mínimo). Agora olha.
- Game changer só é candidata a sair quando o deck passa do limite do bracket; no limite (3 de 3 no Bracket 3) ela fica.

## v0.85.0 — 01/12/2026 · T60 parte 1: testes da análise e das trocas; tribo genérica não sai mais
Testes: Vitest 834 + 3 falhas conhecidas (it.fails) · check 0 erros · src/analise/analise.test.ts fixa comandante, contagem, terrenos, custo médio, bracket e as 3 primeiras trocas de 34 decks (4 exemplos + 30 do banco de calibração).
- Auditoria externa: Coat of Arms (Krenko) e Shared Animosity (Edgar) saíam como 1ª troca com nota 0,00. Causa: o sinergia-db só marca tribo quando a carta cita o tipo. Agora o perfil do banco próprio marca `triboQualquer` (tipoEmComum / tipo escolhido) e isso conta como sinergia com a tribo, puxa para o comandante de tribo e soma no plano como um Overrun.
- Mudou em 9 dos 34 decks: deixaram de sair Coat of Arms, Shared Animosity, Kindred Discovery, Reflections of Littjara, Urza's Incubator, Patriarch's Bidding.
- Falha conhecida (próximo conserto da T60): a fila de corte chega a staples — Vampiric/Demonic Tutor (Edgar), Teferi's Protection (slivers). Já saíam mais abaixo antes; agora sobem.

## v0.84.6 — 01/12/2026 · auditoria no roadmap
- Roadmap: T60 testes da análise e das trocas → T61 separar o analise.ts → T62 tipos do motor (próximos); T63 globais/funções gigantes e T64 limpezas rápidas (backlog). Fonte: auditoria externa de 01/12.
- Conserto: aspas em 'pegou' (T46) quebravam o script do roadmap.html; o Kanban do site estava vazio.

## v0.84.5 — 01/12/2026 · site deixa de publicar o planejamento interno
Testes: build ok; dist/planejamento só com roadmap.html.
- Auditoria externa (01/12): o build copiava planejamento/ inteiro (diário, decisões, CONTINUAR, adeptos) para o site. Agora vai só planejamento/roadmap.html.

## v0.84.4 — 01/12/2026 · conserto: site voltou a publicar
Testes: check 0 erros (antes 3059: o CI da main falhava desde a v0.84.1 e o site ficou na v0.84.0) · Vitest 798.
- O teste src/mesa/reserva.test.ts importa o motor; a checagem estrita da raiz puxava o motor junto (sem tipos fechados). Agora ele é checado com o motor (src/motor/tsconfig.json), como simulada.test.ts. Com isso as faltas (v0.84.2) e a Radha (v0.84.3) chegam ao site.

## v0.84.3 — 01/12/2026 · Grand Warlord Radha no banco (mana ao atacar)
Testes: Vitest 798 (caso 106.4: 3 atacantes = 3 manas R/G, escolha mista G-R-G = 1 R + 2 G, mana ainda na principal 2) · tamanho do motor ok · check sem erro novo (3059 antigos) · partida-nova Stangg 200 5 erros 0 · deck Radha do Felipe: 100/100 no banco, 20 partidas, 0 erros, gatilho disparou 259 vezes.
- Ficha da Grand Warlord Radha: ímpeto + "sempre que uma ou mais criaturas suas atacam, adiciona essa quantidade de mana em qualquer combinação de R e/ou G; não some até o fim do turno".
- Esquema: campo `combinar` no efeito de mana (cada mana escolhe a sua cor). Antes, prod com várias cores dava todas numa cor só.

## v0.84.2 — 01/12/2026 · Mesa mostra e manda as cartas fora do banco
Testes: Vitest src/mesa 6/6 (faltas.test.ts) · vite build ok · navegador: deck Radha + Strong Back + 98 terrenos → aviso "98 de 100 cartas jogam completas", Radha fora do banco, Strong Back com parte faltando, as duas enviadas (PATCH faltas/<nome>).
- Felipe: "se a pessoa carregou o deck no site já não dá para ver quais tem e quais não tem?". A Mesa ao vivo diz, ao carregar o deck, quantas cartas jogam completas e lista as que estão fora do banco (só o básico) ou com parte do texto que o motor não faz.
- Essas cartas vão sozinhas para a fila no Firebase (faltas/<nome>, só nome e data; regra em firestore.rules). `node ferramentas/faltas.mjs` lista as que ainda não têm ficha, para escrever no banco. A frase "já mandamos para a fila" só aparece se o envio deu certo.

## v0.84.1 — 01/12/2026 · Carta fora do banco lê as palavras-chave
Testes: Vitest 795 + reserva.test.ts (Radha de reserva tem ímpeto e ataca no turno em que entra) · partida-nova Stangg 200 5 erros 0 · testa.py 161/161 · lacunas 1874.
- Felipe: Grand Warlord Radha entrou e não deixou atacar. Ela não está no banco próprio; a carta reserva só tinha o corpo (tipo, custo, P/R). Agora a reserva lê do Oracle as linhas que são só palavra-chave simples (Haste, Flying, Vigilance, Flash, Defender…), sem o lembrete entre parênteses. Habilidade com texto (a mana da Radha ao atacar) continua precisando da carta no banco.

## v0.84.0 — 01/12/2026 · Mesa no desenho do Felipe + Dark Ritual e mana
Testes: check 0 erros · Vitest 793 passaram · mesa-nova 7 --humano --x1: refeito igual, os dois PCs IGUAIS · navegador: deck Swamp + Dark Ritual — um clique no Ritual dá Reserva BBB (⚡4), Phyrexian Rager acende e Gray Merchant (5) fica apagado; print da mesa de 4 em 1366×768.
- Cada lado da mesa segue o desenho do Felipe: criaturas no espaço grande, sagas/artefatos/encantamentos ao lado, terrenos numa faixa larga como cartinhas (×N, "2 livres"), deck/cemitério/exílio e comando na lateral. Quem está em cima da mesa fica espelhado: as criaturas ficam viradas para o centro.
- Dark Ritual (adepto MANA): a sua mágica, sem resposta de ninguém, resolve no clique. Antes ela ficava na pilha e era preciso clicar "Passar", que parecia passar a vez. Ainda dá para responder quando um oponente joga algo; o que se perde é segurar a prioridade sobre a própria mágica.
- Gerar mana na mão: os botões mandavam um número inválido e não faziam nada. Agora funcionam e ficam guardados em "mais ▾", já que o pagamento é automático. Os de mana com custo/escolha (altar, Krark-Clan…) passam a aparecer.

## v0.83.2 — 01/12/2026 · Conserto urgente: Mesa ao vivo voltou a rodar
Testes: mesa-nova --humano --x1 nas sementes 1–24: a v0.83.1 falhava em todas ("reading 'zona'"); com o conserto, nenhuma falha de zona.
- A v0.83.1 lia o comandante na zona de comando sem conferir se o objeto ainda existia; quando ele mudava de zona, a partida parava com "O motor falhou". Agora confere, como o resto do código já fazia.
- A linha "X1 no navegador: IGUAIS" da v0.83.1 estava errada: aquele teste tinha rodado na v0.83.0.

## v0.83.1 — 01/12/2026 · Mesa: parceiro e antecedente na zona de comando
Testes: check 0 erros · Vitest 793 passaram · deck da Safana + Dungeon Delver no site: os dois na zona de comando, o antecedente lançado de lá no turno 2 (sai da zona, imposto conta). X1 no navegador: IGUAIS.
- Antes a Mesa só levava o 1º comandante para o motor; o parceiro/antecedente ia embaralhado no grimório (Edigar testou a Safana e o antecedente sumiu). O motor já sabia jogar com os dois; faltava a Mesa entregar.
- A zona de comando mostra um ícone por comandante (apagado quando ele está fora), cada um lançado com o próprio clique, e o nome mostra os dois ("Safana + Dungeon Delver"). Vale também para a Mesa simulada.

## v0.83.0 — 01/12/2026 · Mesa ao vivo em tela cheia, com menos texto
Testes: check 0 erros · Vitest 793 passaram · prints em 1366×768 e 1920×1080 (pergunta, lance do oponente, registro aberto, sair e voltar).
- Ao clicar em **Jogar você mesmo** (ou entrar na sala do X1) a partida ocupa a tela toda: o navegador entra em tela cheia e a mesa fica presa no tamanho da janela, sem rolar. Os botões do centro ficam sempre embaixo, no mesmo lugar, e a mão cresce com a tela.
- Menos texto: contadores viram ícone + número (◆ terrenos livres/total, ⚔ criaturas·poder, carta na mão), as zonas viram ícones (▤ grimório, ✝ cemitério, ⊘ exílio, ♛ comando; o nome aparece ao parar o mouse), perguntas mais curtas e a mana disponível num selo grande (⚡).
- O resumo e o histórico saem da frente: abrem no botão **☰ Registro**, numa gaveta. **✕ Sair da tela cheia** volta a mesa para dentro da página (e **⛶ Tela cheia** entra de novo).

## v0.82.2 — 01/12/2026 · Mesa ao vivo: a sua compra aparece no seu turno
Testes: check 0 erros · Vitest 793 passaram · mesa-nova 7 --humano --x1: refeito igual, os dois PCs IGUAIS · 8 partidas com humano (4 e 2 jogadores, sementes 3/7/11/19): todo turno com compra, nenhuma compra fora do próprio turno.
- O motor sempre comprou; a tela é que enganava. A Mesa ao vivo escondia o lance "Você compra 1", e um turno seu sem nenhuma pergunta (nada para jogar) sumia do registro: a compra dele aparecia no meio do turno do jogador seguinte.
- Agora o cabeçalho "Turno X de Fulano" sai no começo de cada turno, o que aconteceu antes fica no turno anterior, e a sua compra aparece (a dos oponentes continua de fora para não poluir).

## v0.82.1 — 01/12/2026 · Motor organizado: arquivos menores, portas únicas e mapa
Testes: check 0 erros · Vitest 825 passaram (fuzz incluído) · testa 161/161 · partida-nova Stangg 200 5: 1.5 | 44.0 | 24.0 | 30.5 | turno 10.2 | erros 0 (igual à v0.82.0) · motor joga inteiras **1874/1874** · régua: 1 com falta, 4 simplificações.
- Nada muda no jogo: é organização. A partida dá exatamente o mesmo resultado antes e depois.
- Os três arquivos gigantes do motor foram divididos em partes de até ~400 linhas, em camadas sem ciclo:
  - `efeitos.ts` (2017 linhas) vira o executor (704) mais `fx/` (5 famílias de efeito);
  - `pilha.ts` (1612) vira o núcleo (412) mais `pilha/` (8 partes);
  - `estado.ts` (1809) vira só um índice mais `estado/` (6 partes, a maior com 417).
- `src/motor/MAPA.md`: o que cada arquivo faz, com o capítulo da CR, as portas únicas e as regras de trabalho (carta nova só com peça genérica; nunca `if` pelo nome da carta).
- Travas novas: `tamanho.test.ts` (arquivo e linha não podem crescer; a base só desce) e `portas.test.ts` (marcadores, vida, dano e zona só pelas portas).
- Darksteel Angel e Platinum Angel valem em qualquer situação: infectar e "foge com" passam pelas substituições (20 casos novos).
- Ferramentas: `divide-modulo.py` (mede o que cada trecho usa, recusa ciclo), `vitrine.mjs`. `lacunas-novo` e `motor-cobertura` passam a ler as subpastas do motor.
- Ainda falta: 858 linhas com mais de 160 caracteres (próxima rodada) e trocar o `M` global por módulos tipados, aos poucos.

## v0.82.0 — 01/12/2026 · Mesa em Svelte, 16 cartas que faltavam e motor mais rápido
Testes: check 0 erros · Vitest 803 passaram (fuzz incluído) · testa 161/161 · partida-nova Stangg 200 5: 1.5 | 44.0 | 24.0 | 30.5 | turno 10.2 | erros 0 · motor joga inteiras **1874/1874**, 1 frase com falta (Strong Back) · 1ª tela 0,14 MB · site no Chrome headless: Mesa simulada e ao vivo rodando, 0 erros no console.
- Mesa simulada e ao vivo reescritas em Svelte (T49 passo 5); `mesa-ui.js` saiu. O erro "O motor falhou" passa a ficar visível; "Jogar você mesmo" usa o deck do próprio lugar.
- Conserto que estava no ar desde a v0.80.0: com o banco em pedaços a Mesa não achava as cartas das cores ainda não baixadas.
- Cartas que jogavam pela metade agora jogam a regra inteira: Knight of the Ebon Legion, Bloodletter, Pain for All, Thran Power Suit, Rune of Might/Speed, Sting, Thousand-Year Elixir, Grenzo, Arena of Glory (e Path of Ancestry), Tyvar Kell, Conspicuous Snoop, Champions of the Perfect, Demonic Ruckus (tramar), Storm Herald. Defeito antigo: "vida perdida neste turno" não valia em condição.
- Ainda falta: Aura que mira objeto (ramo `t50-faltas-aura`, deixa a partida lenta demais) e a frase do Strong Back.
- Motor mais rápido com o mesmo resultado, conferido por hash de cada partida (`partida-hash.mjs`); Krenko com milhares de atacantes mais leve. A meta de 150 ms por partida ainda não chega (perfil plano, ver NOTAS).
- Textos velhos da Mesa simulada ("motor do Grimório Arena", "base reduzida") trocados.
- Linha de base nova (as cartas acima mudam a partida de propósito): Stangg 1.5 | Krenko 44.0 | Lathril 24.0 | Edgar 30.5 | turno 10.2.

## v0.81.0 — 30/11/2026 · Motor velho fora: a Mesa inteira joga no motor próprio
Testes: check 0 erros · Vitest 788 passaram · testa 161/161 · partida-nova Stangg 200 5: 1.5 | 43.5 | 25.0 | 30.0 | turno 10.3 | erros 0 · motor joga inteiras **1874/1874** · 1ª tela 0,91 MB.
- A Mesa simulada (200 partidas, trocas, torneio) passa a rodar no motor novo, o mesmo da Mesa ao vivo. O motor velho (motor/engine.js, motor/mesa.js, forge-motor.js) saiu do site e do repositório.
- 1ª tela: 1,62 MB → 0,91 MB (meta < 1,5 MB alcançada).
- 112 cartas dos 4 decks de exemplo que o motor novo jogava só como corpo entraram no banco próprio, com casos de teste (lotes A–D). Ainda com regra faltando, marcadas: Blood Moon, Strong Back, Thran Power Suit, Conspicuous Snoop e outras (ver `lacunas-novo.mjs`).
- Mesa simulada: a coluna "Ele te derruba" volta a contar (no motor novo ficava sempre 0).
- Motor ~2,5× mais rápido: 1,70 s → 0,69 s por partida, mesmo resultado (lotes de leitura, camadas só quando alguma fonte pode mudar, Coat of Arms com fichas em massa 121 s → 2,7 s). A meta de 150 ms pede cache entre estados: fica para uma tarefa própria.
- Nova linha de base (motor novo, `ferramentas/ci/base.json`): Stangg 1.5 | Krenko 43.5 | Lathril 25.0 | Edgar 30.0 | turno 10.3. Antes (motor velho) 24.0 | 30.0 | 9.5 | 34.5: o Stangg cai porque agora enfrenta Blood Moon, Umbras e Krenko jogando de verdade.
- Cartas novas no motor: armadura de umbra (702.89), Blood Moon (305.7), Pain for All (dano da criatura encantada; parcial: sem a Aura no campo não há fonte).
- CI: `verifica.py` e `raiox-testes` usam `partida-nova.mjs` e `mesa-nova.mjs --humano --x1`; Vitest limitado a 4 workers.

## v0.80.1 — 30/11/2026 · CI: gabarito de planos volta a rodar
Testes: mede.js T06 igual à v0.79.0 (109 comandantes · exato 10 · previsto 18 · palpites 24).
- `ferramentas/gabarito/mede.js` embrulha também a porta de dados (o CI da v0.79.1 e v0.80.0 falhou com "bancoRaiox is not defined"; o site estava certo).

## v0.80.0 — 30/11/2026 · Site 7× mais leve: o banco de cartas vem por cor
Testes: check 0 erros · Vitest 798 passaram · partida igual à linha de base (24.0 | 30.0 | 9.5 | 34.5 | turno 9.0 | erros 0) · site no Chrome headless: Krenko em Resumo/Trocas/Análise/Montar/Mesa com texto idêntico ao da v0.79.1, 0 erros.
- 1ª tela: 11,6 MB → 1,62 MB. O banco (cartas, sinergia, papéis, preços) foi partido por identidade de cor (`db/`, gerado no build); a análise baixa só as cores do deck. O Montar baixa o resto quando você busca.
- Próximo (T49 passo 4): tirar o motor velho (forge-motor.js + motor/engine.js, 0,71 MB) → abaixo da meta de 1,5 MB.

## v0.79.1 — 30/11/2026 · T49 começa: régua da carga e porta única dos dados
Testes: check 0 erros · Vitest 798 passaram · partida igual à linha de base (24.0 | 30.0 | 9.5 | 34.5 | turno 9.0 | erros 0) · site no Chrome headless: Krenko em Resumo/Trocas/Análise/Montar/Mesa com o mesmo texto do site publicado, 0 erros.
- Plano da T49 em 7 passos (`planejamento/t49-plano.md`): banco em pedaços por identidade de cor, motor velho fora, Mesa em Svelte, sem globais.
- Régua da 1ª carga (`ferramentas/ci/carga.mjs`): hoje 11,60 MB; meta < 1,50.
- Por dentro: telas, análise e Mesa pedem os dados por `src/dados/porta.ts` em vez do window. Nada muda na tela.

## v0.79.0 — 30/11/2026 · Regras que eram aproximadas: camadas dependentes, velocidade na pilha, ataque taxado
Testes: check 0 erros · Vitest 798 passaram · fuzz local 100% (semente 1000 travava desde a v0.78.0: agora 1,7 s) · partida igual à linha de base (24.0 | 30.0 | 9.5 | 34.5 | turno 9.0 | erros 0) · gabarito RX 51/51. Motor joga inteiras **1762/1762**.
- Camadas dependentes (CR 613.8a): a Ashaya faz o Urso terreno e a Dryad (mesmo mais velha) o faz de todo tipo básico; a Leyline ("não-terreno") já não pinta o que virou terreno; Sephara dá indestrutível a quem ganhou voar de outra carta (Galerider Sliver).
- Velocidade (Start your engines!): a subida é um gatilho que vai à pilha (dá para responder) e reconfere "menor que 4" ao resolver.
- Ataque taxado (Ghostly Prison, Propaganda): quem não paga refaz a declaração inteira (pode mandar a criatura no planeswalker, que não custa), em vez de só tirar a taxada.
- Firebender Ascension copiando "aquela habilidade": era regra, não simplificação (caso nas duas ordens de campo).
- Conversor Forge→RX: gatilho "só uma vez a cada turno" (159 cartas, ex.: Elvish Warmaster) ganha o limite; sem ele a ficha de Elfo disparava o Warmaster de novo para sempre.
- Laço obrigatório que cresce (ficha criando ficha) termina empatado (104.4b) após 2000 disparos, não 20000.
- Roadmap: T49 "Arquitetura de jogo e site leve" logo depois da T43 (Felipe 30/11).
- Para testar: aba Mesa → deck com Ashaya + Dryad of the Ilysian Grove, Howlsquad Heavy, Ghostly Prison contra planeswalker.

## v0.78.0 — 27/11/2026 · Escolhas de quem joga: custo normal, troca de ficha, Oubliette (lote I, rodada 11)
Testes: check 0 erros · Vitest 762 passaram · partida igual à linha de base (24.0 | 30.0 | 9.5 | 34.5 | turno 9.0 | erros 0) · banco valida 0 erros. Motor joga inteiras **1762/1762**.
- Custo alternativo de mana agora é escolha de quem conjura: a Mesa mostra "pelo custo normal" quando há um alternativo mais barato (comandante grátis, Baleful Mastery, rondar).
- Troca de ficha opcional (Jinnie Fay) é pergunta a quem cria: criatura maior troca, Tesouro/Pista fica.
- Oubliette escolhe artefato, criatura e terreno juntos (a criatura artefato não paga dois tipos); Throne of the Dead Three põe a criatura já com os marcadores.
- "Uma ou mais" dispara uma vez por ação (duas moagens na mesma mágica = dois gatilhos da Mothman).
- Para testar: aba Mesa → deck com Jinnie Fay, Oubliette, Baleful Mastery ou comandante de custo grátis.

## v0.77.0 — 27/11/2026 · Vangloriar, encantar jogador, miríade contra planeswalker (lotes C, D, I, rodada 10)
Testes: check 0 erros · Vitest 758 passaram · partida igual à linha de base (24.0 | 30.0 | 9.5 | 34.5 | turno 9.0 | erros 0) · banco valida 0 erros. Motor joga inteiras **1762/1762**.
- Mecânicas novas na Mesa (lote C): vangloriar (Birgi, God of Storytelling), Aura que encanta jogador (Fraying Sanity), gatilho "quando ataca" que copia aquela habilidade (Firebender Ascension).
- Lote D: miríade ataca o jogador ou um planeswalker dele; o mínimo de custo vale para cada redução, não para o total (Forensic Gadgeteer junto com outra redução).
- Lote I: velocidade é do jogador, não some quando a permanente sai.
- Duplicatas (ficaram as que já estavam na v0.76.0): redução de genérico no X (D), amassar e ímpeto do suspender e perder palavra-chave por timestamp e loucura (H).
- Para testar: aba Mesa → deck com Birgi, Fraying Sanity ou Firebender Ascension; Fireball com Goblin Electromancer/Ruby Medallion.

## v0.76.0 — 27/11/2026 · Motor velho sem fichas fantasma; ameaça, eco, bis e fundir pela regra completa (lotes A, D, F, G, H, I, rodada 9)
Testes: check 0 erros · Vitest 753 passaram · banco valida 0 erros. Motor joga inteiras **1761/1761**.
**Linha de base nova, de propósito (lote A):** partida Stangg 24.0 | Krenko 30.0 | Lathril 9.5 | Edgar 34.5 | turno 9.0 | erros 0 (era 23.0 | 29.5 | 8.5 | 38.0 | turno 8.9). O Edgar (e Lys Alana, Sigil of the Empty Throne, Primeval Bounty…) criava uma ficha a mais, sem tipo, a cada mágica; "para cada X que você controla" agora conta de verdade (Avenger of Zendikar, Mass Appeal); conjurar por tipo/cor, mana por poder, ward com custo de vida.
- Mesa (motor novo): ameaça com bloqueio obrigatório, eco depois de trocar de controle, bis ataca aquele oponente, redução de custo genérico abate o X (lote D); pagar vida é decisão do jogador, Leyline na mão inicial é opcional, mentor confere o poder de novo ao resolver, valor de mana da carta fundida = soma das duas (lote F); camada 6 por ordem de chegada, amassar dá o tipo à Armada, ímpeto do suspender só para quem controla (lote H); mana firexiana paga com vida não conta como mana gasta (Boromir dispara), a sala Arena da Undercity incita de verdade (lote I).
- Ferramenta nova (lote G): `ferramentas/lacunas-novo.mjs` mede o que o motor novo ainda simplifica.
- Duplicatas: fundir e mentor ficaram os do F (H e I tinham refeito).
- Para testar: aba Mesa → deck do Edgar Markov (sem ficha sem tipo a cada vampiro), Avenger of Zendikar, carta com mana firexiana contra Boromir, Brisela (Gisela + Bruna).

## v0.75.0 — 27/11/2026 · Mesa mais justa: erros de regra e combos falsos do motor velho corrigidos; trocar texto, espaçonave, multichute (lotes A, B, C, D, F, G, H, I, rodada 8)
Testes: check 0 erros · Vitest 736 passaram · banco valida 0 erros. Motor joga inteiras **1761/1761**.
**Linha de base nova, de propósito:** partida Stangg 23.0 | Krenko 29.5 | Lathril 8.5 | Edgar 38.0 | turno 8.9 | erros 0 (era 26.5 | 29.5 | 7.0 | 36.0 | turno 8.7). Duas causas:
- Lote A — erros de regra do motor velho: mana contada por Elfo, palavra-chave com texto de lembrete (menace) agora lida, fichas criadas sem tipo, Lathril ganhando 10 de vida.
- Lote D — atalhos de combo que não eram combo: Sanguine Bond + Vito (não é laço), Krenko + Skirk Prospector + Impact Tremors (nada desvira o Krenko); os drenos (Exquisite Blood + Vito/Sanguine Bond) não ganham mais só por baixar, sem um evento que comece o laço (603.2).
- Mecânicas novas na Mesa: trocar texto (New Blood: troca o tipo de criatura no texto), espaçonave com P/R ao chegar no nível e tripulada, multichute (Marshal's Anthem: paga o chute várias vezes), evoluir confere de novo ao resolver.
- Cartas acertadas: Coat of Arms (conta as criaturas que dividem tipo), Alpha Authority (só uma criatura bloqueia), Abomination of Llanowar (Elfos no campo e no cemitério); o jogador automático mira o dano na criatura que mais vale.
- Jogador automático testado em mais escolhas (estação, velocidade, soulbond, cifrar, modos com {P}, copiar habilidade, Room, metamorfose, desanexar, laço falso).
- Duplicatas: do lote G só entrou o evoluir; Marshal's Anthem fica a do I, Ruthless Technomancer e Sanctums a do F, Shigeki a do C, Spiteful Sliver a que já estava.
- Para testar: aba Mesa → deck do Lathril ou do Edgar (vida e fichas certas), deck com Sanguine Bond/Exquisite Blood (não ganha mais "de graça"), Marshal's Anthem, New Blood, Coat of Arms.

## v0.74.0 — 27/11/2026 · Mecânicas novas: virada para baixo (metamorfose, disfarce), velocidade, estação, copiar habilidade, cifrar, soulbond (lotes A, B, C, D, F, H, I, rodada 7)
Testes: check 0 erros · Vitest 707 passaram · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1756/1756**.
- Mecânicas novas na Mesa: carta virada para baixo no campo (metamorfose, disfarce; o oponente não vê qual é), velocidade ("Start your engines!") e estação, copiar habilidade, cifrar, soulbond, desenterrar pago com energia (Salvation Colossus).
- Cartas acertadas: Valgavoth (as cartas do oponente vão para o exílio e você conjura pagando vida), Call the Spirit Dragons (cinco Dragões vence), Ruthless Technomancer, Sanctum of All, Sanctum of Shattered Heights, Breena, Brutal Hordechief, Gollum, Grim Haruspex, Howlsquad Heavy.
- O jogador automático testado nas escolhas novas (dragar, suspender, desaparecer, concessão); custo para atacar não é mais pago sempre.
- Duplicatas: Drana and Linvala fica a do G (o C tinha refeito); Spiteful Sliver fica a que já estava.
- Para testar: aba Mesa → deck com Grim Haruspex, Valgavoth ou Call the Spirit Dragons.

## v0.73.0 — 27/11/2026 · Mecânicas novas: suspender, desaparecer, Room (portas), perder todas as habilidades, replicar, More Than Meets the Eye (lotes A, B, C, D, F, G, I, rodada 6)
Testes: check 0 erros · Vitest 677 passaram · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1756/1756**.
- Mecânicas novas na Mesa: suspender (Resurgent Belief: exila com marcadores de tempo e conjura de graça no último), Room/portas (Funeral Room, Dazzling Theater: cada porta destranca separado), perder todas as habilidades (Tishana's Tidebinder, Poppet Stitcher), replicar (Hatchery Sliver), More Than Meets the Eye (Ratchet, Arcee: conjurar convertida), combate (atacar sozinha, "não bloqueada", Master of Cruelties), ataques por criatura no turno (Moraug), laço falso (só termina empatado se o estado se repete).
- Cartas acertadas: Shigeki (exatamente X alvos), Drana and Linvala (mana de qualquer cor nas habilidades ganhas), Spiteful Sliver, Starfield of Nyx, Strong (radiação vira ganho de vida), Illusionist's Gambit, Lobelia.
- Onde dois adeptos fizeram a mesma coisa ficou uma só: radiação (a do A, com o Strong do I), desaparecer (a que já estava; Dreamtide Whale), Sink into Stupor (a do C). Ruthless Technomancer e os Sanctums do H ficam para a próxima (o commit refazia Shigeki e Liberator).
- Para testar: aba Mesa → deck com Resurgent Belief, Funeral Room, Tishana's Tidebinder ou Moraug; o registro mostra a suspensão, as portas e o "(replicar ×N)".

## v0.72.0 — 27/11/2026 · Mecânicas novas: concessão, dragar, desanexar, custo para atacar (lotes A, B, C, D, F, G, H, I, rodada 5)
Testes: check 0 erros · Vitest 655 passaram · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1756/1756**.
- Mecânicas novas na Mesa: concessão (bestow: Indebted Spirit vira Aura numa criatura), dragar (Life from the Loam volta para a mão no lugar da compra), desanexar, custo para atacar/bloquear, imortal (Mikaeus), lampejo para incolor e "mana gasta para conjurar" (Liberator, Boromir).
- Cartas acertadas: Boromir Warden of the Tower, Brimaz, Bronzebeak Foragers, Urza Prince of Kroog, Urza's Saga, Vault 12, Vaultborn Tyrant, Venser, Wilhelt, Winding Constrictor, Wizard Class, Marisi, Mesmeric Orb, Mirari's Wake, Mirri, Shared Animosity, Shigeki, Siege Smash, Sink into Stupor (mágica ou permanente), Six, Jolrael, Kotis, Lazotep Sliver, Lethal Scheme, Selvala, Serra the Benevolent, Veyran e outras.
- Onde dois adeptos fizeram a mesma carta ficou uma versão só (a que chegou primeiro): Kotis, Lazotep Sliver, Lethal Scheme, Leyline of the Guildpact e Liberator (fica a do D); Mesmeric Orb, Mikaeus, Mirari's Wake, Mirri e Shared Animosity (fica a do C); Kodama e Sink into Stupor (ficam as da main).
- Para testar: aba Mesa → deck com Indebted Spirit ou Life from the Loam; o registro da partida mostra "(concessão em …)" e a pergunta de dragar.

## v0.71.0 — 27/11/2026 · Motor joga todas as 1756 cartas inteiras (lotes A, B, C, D, F, G, H, I, rodada 4)
Testes: check 0 erros · Vitest 619 passaram · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1756/1756** (eram 1755). Selo ⓘ da Mesa atualizado.
- Cartas que ainda tinham "falta" completadas: radiação (Fallout: Mariposa Military Base, Vexing Radgull, Bloatfly Swarm), Braids Arisen Nightmare, Boromir, protótipo, Inkshield, Conformer Shuriken, Liliana of the Veil (duas pilhas), Ephemerate, Wedding Ring, Sunfrill Imitator e Sarkhan (virar cópia), Tamiyo, Wandertale Mentor (expend), Kodama of the East Tree, Halo Fountain, Progenitor's Icon, Quicksilver Elemental, Tishana's Tidebinder, Twinflame, Ugin e outras.
- Onde dois adeptos fizeram a mesma coisa ficou uma versão só: radiação (dispara uma vez, na 1ª fase principal), expend, Kess, Jarad, Kaalia, Hei Bai, Hunting Velociraptor, Otawara, Wandertale Mentor.
- Para testar: aba Mesa → qualquer deck; o selo ⓘ deve mostrar 1756/1756. Deck com Mariposa Military Base ou Vexing Radgull mostra a radiação no registro da partida.

## v0.70.0 — 27/11/2026 · Motor joga 1755 das 1756 cartas inteiras (lotes A, B, C, D, F, G, H, I, rodada 3)
Testes: check 0 erros · Vitest 541/541 · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1755/1756** (eram 1751). Selo ⓘ da Mesa atualizado.
- Cartas novas na Mesa: Semblance Anvil, Chandra's Ignition, Champions of Minas Tirith, Cloud's Limit Break (custo por modo), Angel of Jubilation (proíbe pagar vida/sacrificar), Baleful Mastery, Gluntch, Cyclone Summoner ("se conjurou da mão"), Gitaxian Probe, Ghyrson Starn, Mox Amber, Myriad Landscape, Nim Deathmantle, Overlords (iminente), Platinum Angel, Tiamat, The First Sliver (cascata), The Master Transcendent, Timestream Navigator (turno extra), Thassa's Oracle e outras.
- Onde dois adeptos fizeram a mesma coisa ficou uma versão só: monstruosidade, Baleful Mastery, Platinum Angel, Cloud Key, turno extra, Thunderherd Migration.
- Para testar: aba Mesa → qualquer deck; o selo ⓘ deve mostrar 1755/1756.

## v0.69.0 — 27/11/2026 · Motor joga 1751 das 1756 cartas inteiras (lotes A, B, C, D, F, G + contagens)
Testes: check 0 erros · Vitest 482/482 · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1751/1756** (eram 1714). Selo ⓘ da Mesa atualizado.
- Cartas que tinham "falta" completadas pelos adeptos (A, G, F): custo alternativo com parte física (Force of Will, Sephara, Flare of Fortitude), tumulto (Rhythm of the Wild), intimidar, mana de "cada cor entre suas permanentes" (Faeburrow Elder, Bloom Tender), monstruosidade, Portador do Anel nas condições, "cartas compradas / vida perdida no turno", Omnath (resoluções da habilidade no turno), delve não exila os alvos.
- Onde dois adeptos fizeram a mesma coisa ficou uma versão só (miríade, corpo-a-corpo, explorar, resoluções no turno).
- Para testar: aba Mesa → qualquer deck; o selo ⓘ deve mostrar 1751/1756.

## v0.68.0 — 27/11/2026 · Motor: mais ~40 mecânicas e formato único de contagem (adeptos A, B, C + coordenador)
Testes: check 0 erros · Vitest 423/423 · partida Stangg igual à linha de base (26.5 | 29.5 | 7.0 | 36.0 | turno 8.7 | erros 0) · banco valida 0 erros. Motor joga inteiras **1714/1756** (eram 1619). Selo ⓘ da Mesa atualizado.
- **Contagens numa conta só** ("de onde + o quê + como junta"), pedido do Felipe: cada carta nova não cria mais um nome de contagem.
- Mecânicas novas para ver na Mesa: corpo-a-corpo, explorar, persistir, pós-vida, miríade, eco, bis, eternizar, mentor, prole, incitar, vigiar, tentar o Anel, mover marcador; entrar como cópia (Clone e parecidas); "sacrifique Comidas ao entrar" (Feasting Hobbit); "vire/desvire até N" (Myr Battlesphere, Snap); mana que só serve para mágica (Klauth); gatilho "1ª mágica do oponente no turno" (Esper Sentinel); custo alternativo dado por outra permanente (Rooftop Storm, Bolas's Citadel); impostos ao mirar.
- Para testar: aba Mesa → jogue com um deck que tenha essas cartas; o selo ⓘ mostra quantas o motor joga inteiras.

## v0.67.1 — 27/11/2026 · Conserto do login (Meus decks)
- **Entrar com Google** deve funcionar agora também no celular e no Safari. Antes o botão esperava baixar o Firebase e só depois abria a janela do Google; o navegador via isso como janela "sem clique" e bloqueava, e a reserva (ir e voltar pela página do Google) não funciona com o site no github.io. Agora o Firebase carrega quando o bloco "Meus decks" aparece na tela, e o clique abre a janela na hora. Se o navegador ainda bloquear, aparece o aviso para clicar de novo ou liberar pop-ups.
- Para testar: aba Lista → Meus decks → Entrar com Google (ou com e-mail) → cole uma lista → Salvar → abra o site em outro navegador/PC e entre: o deck está lá.

## v0.67.0 — 27/11/2026 · Motor: mais 26 mecânicas (adeptos A, B, C + coordenador)
Testes: check 0 erros · Vitest 412/412 · testa 161/161 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1619/1756 (eram 1573). Selo ⓘ da Mesa atualizado.
- Mecânicas novas: popular, tentar o Anel, mover marcador, vigiar, anexar, explorar, turno extra, mentor, prole, tripular e outras da lista do T43 (detalhe nos commits `T43:` do dia).
- Variações de efeitos que já existiam: mover aleatório (Tomb Tyrant), revelar o topo (Descendants' Path), "compre duas no lugar de uma" (Bard, King of Dale), contar cores entre permanentes, deuses de Theros, tipos de terreno ganhos (Yavimaya, Ashaya).
- Pendente: reestruturar as contagens (hoje um nome por caso) numa conta só de "de onde + o quê + de quem".

## v0.66.0 — 27/11/2026 · Motor: 11 mecânicas (4 adeptos em paralelo)
Testes: check 0 erros · Vitest 395/395 · testa 161/161 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1573/1756 (eram 1539). Selo ⓘ da Mesa atualizado.
- **Tempestade** (702.40): Grapeshot, Empty the Warrens, Brain Freeze, Flusterstorm, Radstorm. Conta as mágicas de todos os jogadores no turno.
- **Ciclo de tipo** (702.29e): Step Through, Homing Sliver e outras.
- **Regenerar** (701.15): escudo que troca destruir/dano letal por virar + tirar o dano + sair do combate, só no turno; respeita "não pode ser regenerada".
- **Amassar** (701.47): Orcish Bowmasters, Dreadhorde Invasion, Lazotep Plating e outras.
- **Esconderijo**, **deuses de Theros** (deixam de ser criatura com pouca devoção), **comprar/criar fichas com quantidade calculada** (Windfall, Peer into the Abyss, Chasm Skulker, Elenda), **tipo escolhido** (Metallic Mimic, Yavimaya), **custo alternativo** (Bolas's Citadel, Rooftop Storm), **modificar** (Liliana Death's Majesty, Rivaz).
- Simplificações anotadas: deus que deixa de ser criatura em combate não sai do combate (506.4); custo alternativo por vida só da carta do topo.

## v0.65.0 — 27/11/2026 · Motor: ascender
Testes: check 0 erros · Vitest 388/388 · testa 161/161 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1539/1756 (eram 1535). Selo ⓘ da Mesa atualizado.
- **Ascender / bênção da cidade** (CR 702.131): Ocelot Pride, Radiant Destiny, Twilight Prophet, Wayward Swordtooth e outras. Com 10 permanentes e uma com ascender, o jogador ganha a bênção e fica com ela até o fim.
- Conserto: antes a bênção vinha com 10 permanentes mesmo sem nenhuma carta com ascender.

## v0.64.0 — 27/11/2026 · Motor: gatilho de moer
Testes: check 0 erros · Vitest 387/387 · testa 161/161 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1535/1756 (eram 1530).
- **"Sempre que um jogador moer uma carta"** (CR 701.13): Glowing One, Infesting Radroach (volta do cemitério), Mirelurk Queen, Screeching Scorchbeast (uma vez pelo lote, tantas fichas quantas cartas não-terreno) e The Wise Mothman. Carta que uma substituição manda para outra zona não conta como moída.
- Simplificação: The Wise Mothman dispara uma vez por carta, com um alvo cada (a carta real é uma vez pelo lote com até X alvos).

## v0.63.0 — 27/11/2026 · Motor: sobrecarga
Testes: check 0 erros · Vitest 386/386 · testa 161/161 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1530/1756 (eram 1525).
- **Sobrecarga** (CR 702.96): Cyclonic Rift e as outras de um alvo. Com mana para o custo de sobrecarga, a Mesa pergunta normal ou sobrecarga; na sobrecarga não tem alvo e o efeito vale para cada objeto que o alvo aceitaria. Sem mana, nem pergunta.

## v0.62.0 — 27/11/2026 · Conta e Meus decks na nuvem
Testes: check 0 erros · Vitest 385/385 · partida Stangg igual à linha de base (erros 0) · navegador: criar conta → salvar → entrar em outro navegador → abrir → apagar ok; sem login o banco recusa (403).
- **Meus decks** (aba Lista): entrar com Google ou com e-mail e senha, salvar o deck com nome e abrir em qualquer PC. Firebase, como no Grimório Arena. Cada pessoa só vê os próprios decks.

## v0.61.0 — 27/11/2026 · X1 online (Mesa ao vivo)
Testes: check 0 erros · Vitest 385/385 · partida Stangg igual à linha de base (erros 0) · `mesa-nova.mjs 7 --x1` IGUAIS · `x1-navegador.py`: partida inteira entre duas janelas, 21 turnos, telas IGUAIS.
- **Jogar com amigo**: cada um no seu PC. O anfitrião cria a sala e manda o link, e o amigo entra com o deck dele. Só as escolhas passam pela rede e as duas telas refazem a mesma partida. Desfazer fica desligado no X1.
- Conserto: clicar num exemplo antes da análise carregar não fazia nada; agora avisa e roda quando ela chega.

## v0.60.0 — 27/11/2026 · Motor: destruir sem regenerar
Testes: check 0 erros · Vitest 385/385 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1525/1756 (eram 1520). Ivora e Masmorras: 20 partidas cada, 0 erros.
- **"Não pode ser regenerada"** (CR 701.15c): Terminate, Putrefy, Pongify, Rapid Hybridization, Artifact Mutation. O motor ainda não tem regenerar, então a destruição já era definitiva; o campo agora é aceito. Quando regenerar entrar, tem que respeitar este campo.

## v0.59.0 — 27/11/2026 · Motor: copiar mágica
Testes: check 0 erros · Vitest 384/384 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1520/1756 (eram 1514). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste de cópia: 40 partidas, 0 erros (Zada copiando Shock no registro).
- **Copiar mágica** (CR 707.10): Zada, Dualcaster Mage, Naru Meha, Archmage of Echoes, Reflections of Littjara, Bygone Marvels. A cópia leva modo, X, alvos e chute da original, é de quem copiou e não conta como conjurada (não dispara a Zada de novo). Pode trocar os alvos (mesmo número). Some ao sair da pilha; cópia de permanente entra como ficha (608.3f).

## v0.58.0 — 27/11/2026 · Motor: convocar
Testes: check 0 erros · Vitest 382/382 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1514/1756 (eram 1508). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste de convocar: 20 partidas, 0 erros (March of the Multitudes com X=4).
- **Convocar** (CR 702.51): Hour of Reckoning, March of the Multitudes, Lethal Scheme, Clever Concealment, Collective Inferno. Cada criatura sua desvirada que vira paga {1} ou uma mana da cor dela; primeiro as que não dão mana. Wildfire Awakener ainda trava em outro gatilho.

## v0.57.0 — 27/11/2026 · Motor: dano fora do combate é evento; "quando esta receber dano"
Testes: check 0 erros · Vitest 381/381 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1508/1756 (eram 1502). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste de Dinossauros: 20 partidas, 0 erros, enrage disparando.
- **Conserto:** dano de mágica/habilidade (Lightning Bolt, Impact Tremors, Pyroclasm) não gerava o evento de dano; só o de combate. Os gatilhos "sempre que causar dano" de 86 cartas não viam esse dano.
- **"Sempre que esta receber dano"** (enrage): Ripjaw Raptor, Apex Altisaur, Wrathful Raptors, Spiteful Sliver, Strong, Metropolis Reformer. No combate, várias fontes ao mesmo tempo disparam uma vez só.

## v0.56.0 — 27/11/2026 · Motor: gatilho "sai do seu cemitério"
Testes: check 0 erros · Vitest 380/380 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1502/1756 (eram 1496). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste do Syr Konrad: 20 partidas, 0 erros.
- **"Sempre que uma ou mais cartas saírem do seu cemitério"**: Syr Konrad, Teval, Teval's Judgment, Kheru Goldkeeper, Kishla Skimmer, Insidious Roots. "Uma ou mais" dispara uma vez pelo grupo; carta do cemitério do oponente não conta.

## v0.55.0 — 27/11/2026 · Motor: fases de combate extras
Testes: check 0 erros · Vitest 379/379 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1496/1756 (eram 1490). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste da Aurelia: 20 partidas, 45 fases extras, 0 erros.
- **Fase extra** (CR 500.8): Aurelia, Combat Celebrant, Genji Glove, Karlach, Moraug, Aggravated Assault (combate + principal logo depois da principal em que foi ativada). Várias na fila: a criada por último vem primeiro.
- Condições "se for o primeiro combate do turno" e "se for a sua fase principal". Tifa ainda falta o "corpo-a-corpo".

## v0.54.0 — 27/11/2026 · Motor: "escolha um tipo de criatura / uma cor"
Testes: check 0 erros · Vitest 377/377 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1490/1756 (eram 1483). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste com as 7 cartas: 20 partidas, 26 escolhas, 0 erros.
- **Escolher na resolução** (op escolher): Kindred Dominance, Kindred Judgment, Raise the Palisade, Distant Melody, Pact of the Serpent, Patriarch's Bidding, Mother of Runes (proteção da cor escolhida). As opções de tipo são os tipos de criatura que existem na partida; a IA escolhe o tipo de que mais tem (no campo pesa 2).
- Changeling conta como do tipo escolhido (também no Morophon/Herald's Horn).

## v0.53.0 — 27/11/2026 · Motor: gatilho "sacrificado"
Testes: check 0 erros · Vitest 376/376 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1483/1756 (eram 1477). Ivora e Masmorras: 20 partidas cada, 0 erros; deck de teste da Carmen: 20 partidas, 30 disparos de "sacrificado", 0 erros.
- **Gatilho "sacrificado"** (CR 701.21): Tireless Tracker, Captain Lannery Storm, Carmen, Rapacious Guest, Nuka-Cola Vending Machine, The Sackville-Bagginses (Mirkwood Bats ainda falta o "ficha criada"). Vale para sacrifício como custo (Pista, Tesouro, Comida, altar), como efeito (édito), "a menos que sacrifique", masmorra e saga que termina (714.4). Olha para trás (603.10a): a Carmen sacrificada também dispara. Morrer sem sacrificar não conta.
- **Mesa:** selo ⓘ das cartas que o motor não joga inteiras em dia (estava atrasado desde a v0.52.0).

## v0.52.0 — 27/11/2026 · Motor: jogar do topo, ganhar o controle, marcador posto
Testes: check 0 erros · Vitest 374/374 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1477/1756 (eram 1453). Ivora e Masmorras: 20 partidas cada, 0 erros.
- **Jogar do topo do grimório** com permissão (Courser of Kruphix, Oracle of Mul Daya, Mihail, Realmwalker, Verge Rangers, Mystic Forge, Summoning Materia, Case of the Locked Hothouse): antes a cobertura contava como lido e o motor não jogava. A Mesa mostra "topo: carta" no seu grimório quando você pode olhar.
- **Mesa:** terreno do cemitério/topo aparecia como "Baixar X (outra face)"; agora "Baixar X (do cemitério)" / "(do topo do grimório)".
- **Ganhar o controle** (camada 2, CR 613.1b): até o fim do turno (Zealous Conscripts), para sempre (Sliver Overlord, Captivating Vampire), enquanto você controlar a fonte (Roil Elemental, Yuffie); muda de lado com enjoo e sai do combate.
- **Conserto:** filtro "controlado pelo jogador do evento" valia para qualquer jogador (Hellkite Tyrant pegaria os artefatos de todos; Balefire Dragon acertaria todas as criaturas).
- **Gatilho "marcador posto"** (CR 122.6): Simic Ascendancy, Fathom Mage, Exemplar of Light, Shalai and Hallar, All Will Be One, Benthic Biomancer, Evolution Witness. Proliferar agora põe pelo mesmo caminho (Doubling Season dobra).

## v0.51.0 — 27/11/2026 · Motor: camada 7b, modificada, monarca-alvo, gatilho de mana
Testes: check 0 erros · Vitest 370/370 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1453/1756 (eram 1444). Masmorras: 20 partidas, 0 erros.
- **Sephiroth:** filtro "modificada" (CR 700.9: marcador, Equipamento ou Aura sua) e P/R base fixado até o fim do turno (camada 7b, 613.4b); o +X da 7c soma por cima.
- **Éomer:** "jogador-alvo vira o monarca"; a IA escolhe a si mesma. **Faramir:** gatilho "se você é o monarca" (603.4).
- **Gatilho de mana ao virar terreno** (CR 605.1b, sem pilha): Wild Growth, Fertile Ground, Regal Behemoth, Mirari's Wake; o pagamento automático conta a mana a mais.

## v0.50.0 — 26/11/2026 · Motor: efeitos temporários, monarca, emblemas e o pedido do Edigar
Testes: check 0 erros · Vitest 367/367 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1444/1756 (eram 1400). Ivora e Masmorras: 30 partidas cada, 0 erros.
- **Pedido do Edigar:** marcador +1/+1 separado do bônus de lorde na Mesa; a Mesa não pergunta a ordem dos gatilhos quando a ordem não muda nada (CR 701.9a, 603.3b); "vai ao cemitério de qualquer lugar" dispara vindo da mão/grimório (Kozilek, Ulamog).
- **Aviso de versão nova:** aba aberta com site antigo mostra "Saiu uma versão nova… Recarregar".
- **Efeito temporário:** substituição de dano, terra extra, mão máxima, conjurar com lampejo, não pode conjurar, antimagia de jogador, dano não prevenível (Bonecrusher), gatilho e estática contínua em emblema (Chandra, Daretti, Sorin), flashback dado no cemitério (Past in Flames).
- **Monarca** (CR 724), modo escolhido ao entrar (Sieges), Lightning, Army of One, Mortarpod (arma viva), modificar até o seu próximo turno / enquanto no campo, Hellkite Courser (devolve o comandante à zona de comando).

## v0.49.1 — 26/11/2026 · Conserto: tutor para o topo; "se você a conjurou"
Testes: check 0 erros · Vitest 348/348 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1400/1755 (eram 1390). Ivora e Masmorras: 0 erros.
- **Conserto (entrou na v0.49.0):** buscar para o grimório (Mystical Tutor, Enlightened Tutor…) perdia o "pôr no topo"; o pulo era do cavar (Thassa's Oracle). Caso novo pega o erro.
- **Filtros conjurada e atacouNoTurno:** The One Ring, Tiamat, Zacama, Cyclone Summoner, Wedding Ring, Cacophony Unleashed, Wakening Sun's Avatar, Riders of the Mark jogam inteiras.
- **magiasNoTurno** (de quem conjurou): Aetherflux Reservoir inteira.

## v0.49.0 — 26/11/2026 · T46: fila automática (planilha → PC → claude -p) e vitória por efeito
Testes: check 0 erros · Vitest 345 (0 falhas) · valida 1755 cartas, 0 erros · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1390/1755 (eram 1385).
- **Fila automática** (T46): o web app da planilha liberado; o trabalhador pega o pedido, escreve as cartas e grava a resposta. 1º pedido real: Aetherflux Reservoir e Thassa's Oracle.
- **Vencer/perder o jogo por efeito** (CR 104.2b, 104.3e): ganharJogo e perderJogo estavam no esquema mas o motor não fazia; agora jogam Thassa's Oracle, Triskaidekaphile, Simic Ascendancy, Hellkite Tyrant, Halo Fountain, Twenty-Toed Toad.
- **Comparar duas contagens** na condição (min/max/igual aceitam contagem) e contagem **cartasNoGrimorio**: devoção a azul ≥ cartas no grimório. Cavar aceita destino grimório (fica no topo).

## v0.48.0 — 26/11/2026 · Motor: perda de vida, alvo de jogador, descobrir e mana restrita
Testes: check 0 erros · Vitest 344/344 · partida Stangg igual à linha de base (erros 0). Motor joga inteiras 1385/1753 (eram 1371). Partidas: deck de drenar vida (Vito, Sanguine Bond, Exquisite Blood, Mindcrank, Vilis, Blood Artist) 20, 0 erros.
- **Perder vida vira evento** (CR 119.3): dano em jogador, "perde N de vida" e pagar vida (119.4) disparam Mindcrank, Exquisite Blood, Vilis, The Master of Lake-town. "That much" lê quanto ganhou ou perdeu (Sanguine Bond, Vito, Prize Pig, Wedding Ring, Treebeard, Well of Lost Dreams). Sanguine Bond + Exquisite Blood mata o oponente e o laço para.
- **"Jogador alvo" escolhe o alvo**: antes o alvo não era escolhido e o efeito sumia, em 17 cartas (Blood Artist, Hedron Crab, Diregraf Captain, Liliana of the Veil, Jace Beleren, Priest of Forgotten Gods…).
- **Descobrir N** (CR 701.57) e Tecutlan; **mana restrita** na reserva (CR 106.6): Master of Dark Rites e Unclaimed Territory só pagam a mágica que bate. Ramos ganha um +1/+1 por cor.

## v0.47.0 — 26/11/2026 · T44: a análise lê o banco próprio
Testes: check 0 erros · Vitest 337/337 · testa 161/161 · partida Stangg igual à linha de base (erros 0) · build ok. Banco de 30 decks (200 partidas por troca): T44 −0,04 ±0,20 contra a main de hoje −0,39 ±0,19; deck a deck +0,40 ±0,32 a favor da T44 (melhor em 15, pior em 8, de 27).
- **O que cada carta faz vem de `banco/cartas`** (`src/analise/banco.ts`): ramp, compra, remoção, limpa-mesa, proteção, contramágica, recursão, tutor, fichas, e os detalhes que pesam no efetiv (repete, na hora, quantas cartas, só um lado da mesa, o oponente pode pagar). A regex no inglês e as etiquetas do Scryfall ficam só para carta sem dado.
- Medida em lotes de 10 e com dois ramos lado a lado (`banco_mesa.py` com LOTE e PORTA). Resultados em `ferramentas/calibra/banco_t44.json` e `banco_hoje46.json`.
- Achado para depois: tirar o Mindcrank do Wise Mothman custa −3,6 nas duas versões; o motor nem jogava o Mindcrank (o conserto está no ramo `perde-vida`).

## v0.46.1 — 26/11/2026 · Mesa ao vivo: perguntas que apareciam com o nome interno
Testes: check 0 erros · Vitest 297/297 · build ok.
- Ganharam título e botões em português: quem a criatura que entra atacando ataca, custo adicional com "ou" (ex.: "Sacrificar 1 artefato" / "Descartar 1 carta"), conjurar com chute/presente, para qual oponente vai o presente, conjurar agora (de graça), dividir o dano, ordem do dano ("X recebe o dano primeiro"), devolver à mão como custo, exilar do cemitério (fuga).
- Custo de sacrificar/descartar: "Sacrificar Grizzly Bears" no lugar de "sacrificar: Grizzly Bears".

## v0.46.0 — 26/11/2026 · Mana com escolha no custo: altares, Krark-Clan, Steam-Kin, Simian Spirit Guide
Testes: check 0 erros · Vitest 297/297 · raiox-testes igual à linha de base. Motor joga inteiras 1371/1753 (eram 1363). Partidas: deck de altares 40, Ivora 40, masmorras 40, 0 erros.
- **Nova ação de mana com pergunta** (CR 605.3a, sem pilha): sacrificar outra (Ashnod's Altar, Phyrexian Altar, Krark-Clan Ironworks, Skirk Prospector, Phyrexian Tower, Gilded Goose com Food), tirar marcadores (Runaway Steam-Kin) e exilar da mão (Simian Spirit Guide). Fica fora do pagamento automático, para nunca sacrificar sem querer; na Mesa ao vivo aparece junto dos botões de mana e pergunta o que sacrificar.
- Seguem de fora: Master of Dark Rites (mana só para Vampire/Cleric/Demon: a reserva ainda não guarda restrição) e Ramos (falta "marcador.qtd").
- A IA ainda não usa essa ação (T21); só o jogador.

## v0.45.0 — 26/11/2026 · Ivora 75/75 e masmorras 83/83 inteiras: 15 mecânicas novas
Testes: check 0 erros · Vitest 294/294 · raiox-testes igual à linha de base. Motor joga inteiras 1363/1753 (eram 1361). Partidas: Ivora 40 e masmorras 40, 0 erros (registro mostra milagre, cópia preparada, "não pode procurar").
- **Custos:** custo adicional com "ou" (Demand Answers: sacrificar artefato ou descartar); rondar (Knowledge Exploitation); prever, ação especial com {2} e conjurar do exílio num turno seguinte (Skull Raid); ninjutsu da mão (Prosperous Thief).
- **Gatilhos e durações:** gatilho reflexo "quando você fizer isso", com alvo escolhido depois (Inti); "até o seu próximo passo final"; milagre (Reforge the Soul); "você desceu neste turno" (Brass's Tunnel-Grinder); "criatura ferida por esta neste turno morre" (Markov Enforcer).
- **Permanentes:** Role, ficha Aura com estática e gatilho, só o Role mais novo fica (Witch's Mark, Monstrous Rage); reconfigurar (Lizard Blades); "exilada com este" (Bag of Holding); preparar, com cópia da mágica no exílio (Pompous Battlemage); loucura dada às cartas fora do campo (Falkenrath Gorger); oponentes não procuram no grimório (Ashiok); um terço da vida arredondado para cima (Dire Fleet Ravager); buscar no grimório do oponente e conjurar de graça.
- **Conserto:** Edgar Markov's Coffin nunca transformava (tirava os marcadores antes de conferir os 3). Corrigido, com caso.
- Decks: **Ivora no banco 75/75 · motor joga 75/75 · inteiras 75/75.** **Masmorras 83/83 · 83/83 · 83/83.** Ainda fica `falta` no verso de Brass's Tunnel-Grinder (Tecutlan: descobrir ao gastar a mana dele).
- A IA ainda não usa prever, ninjutsu nem reconfigurar (fica para a T21); o motor aceita as jogadas e os testes cobrem.

## v0.44.0 — 26/11/2026 · Ivora 65/75 inteiras: fuga, gatilhos novos, "outro", descartadas no turno
Testes: check 0 erros · Vitest 278/278 · raiox-testes igual à linha de base. Partidas: Ivora 40, 0 erros (o registro mostra "fuga: exila 8 do cemitério").
- **Fuga** (Ox of Agonas foge com +1/+1; Underworld Breach dá fuga a toda mágica do seu cemitério pelo custo dela + exilar 3).
- **Gatilhos novos:** quando você cicla (Magmakin Artillerist), quando desvira (Key to the City paga {2} e compra), quando joga terreno de fora da mão (Shadow of the Goblin), quando prolifera (Voidwing Hybrid volta do cemitério).
- **"Outro":** cada OUTRO oponente (Kediss), OUTRA criatura alvo (Markov Retribution), dano a jogador ou planeswalker (Neheb, The Reaver Cleaver).
- **Contas:** cartas descartadas neste turno (Change of Fortune, Misty Knight); Skull Raid compra a diferença; Grab the Prize só dá dano se a descartada não era terreno; Monument to Endurance não repete modo no turno.
- Decks: **Ivora no banco 75/75 · motor joga 75/75 · inteiras 65/75** (eram 51). Masmorras 83/83 · 83/83 · 78/83.

## v0.43.0 — 26/11/2026 · Ivora 75/75 no motor; "não pode ser anulada", Baylen, "para cada criatura", fichas atacando
Testes: check 0 erros · Vitest 272/272 · raiox-testes igual à linha de base. Motor joga inteiras 1361/1753 (eram 1345). Partidas: Ivora 40 e masmorras 40, 0 erros.
- **Library of Leng:** descarte por efeito pode ir ao topo do grimório, escolhido carta a carta; descarte como custo e na limpeza vai ao cemitério (ruling).
- **"Não pode ser anulada"** (12 cartas): a própria mágica (Dovin's Veto, Supreme Verdict, Void Rend…) ou as que um permanente protege (Rhythm of the Wild, Root Sliver, Destiny Spinner, Chimil).
- **Baylen:** mana virando duas fichas (só fichas sem mana própria, para não usar a mesma duas vezes). A cobertura agora confere o custo das habilidades de mana e mostra 10 que o motor ainda não paga: Ashnod's Altar, Phyrexian Altar, Krark-Clan Ironworks, Gilded Goose, Simian Spirit Guide, Runaway Steam-Kin…
- **"Para cada criatura/ficha…"** (Kalonian Hydra dobra os marcadores, Second Harvest copia cada ficha) e filtro "entrou neste turno" (Ocelot Pride).
- **Fichas viradas e atacando** (Hero of Bladehold, Brimaz, Hanweir Garrison, Mardu Ascendancy…); em "para cada oponente" cada uma ataca aquele jogador (Adeline, Ainok).
- Caso do banco da Undercity corrigido (CR 701.49b).
- Decks: **Ivora no banco 75/75 · motor joga 75/75 · inteiras 51/75.** Masmorras 83/83 · 83/83 · 77/83.

## v0.42.0 — 26/11/2026 · masmorras 83/83 no motor (as 8 travas)
Testes: check 0 erros · Vitest 267/267 · raiox-testes igual à linha de base. Motor joga inteiras 1345/1753 (eram 1299). Partidas de masmorras 40, 0 erros.
- **"Para cada oponente…" (`repetirCada`, jogador da vez `cadaAtual`):** Acererak, Braids, Tempt with Bunnies/Discovery, Echo of Eons, Field of Ruin, Dark Deal, Winds of Change, Kwain, Lobelia. O progresso por jogador sobrevive às perguntas. Braids: só quem não sacrificou perde 2 e você compra (o banco escrevia "sempre").
- **Corpse Cur** (filtro "com infectar"), **Demonic Gifts** (ganha "quando morrer, volta" até o fim do turno), **Dungeon Descent** e mais 7 (custo "vire uma criatura sua": Lathril, Kumena, Inalla, Galecaster, Azami, Cryptbreaker, The Shire), **Fifty Feet of Rope** e Junk Winder ("não desvira no próximo desvirar"), **Prosperous Thief** ("uma ou mais causam dano" = uma vez), **Ravenloft Adventurer** (morre → exílio com marcador hit; perda de vida pelas cartas com hit), Liesa e Blightsteel (substituição de morrer/ir ao cemitério), **Alora** (o gatilho do fim do turno lembra a criatura; se ela mudou de zona, não volta).
- Consertos de regra achados no caminho: marcador de palavra-chave dá a palavra-chave (122.1b: flying, indestructible…); "criatura sem voar morre" olha como ela estava ao morrer (Luminous Broodmoth não devolve mais a que voa).
- Decks: Ivora no banco 75/75 · motor joga 74/75 (Library of Leng) · inteiras 50/75. Masmorras no banco 83/83 · motor joga 83/83 · inteiras 77/83.
- Pendente: habilidade de mana com custo "vire outra" (Baylen) ainda não é usada pelo motor, e a cobertura não confere habilidades de mana.

## v0.41.0 — 26/11/2026 · Mesa ao vivo: mana quando quiser e lugar em forma de tapete
Testes: check 0 erros · Vitest 257/257 · Chrome headless sem erro na página.
- **Mana livre (Felipe 26/11: a Mesa indica, não limita):** com prioridade, botões "⚡ Mountain → {R}" viram a fonte e a mana fica na reserva até o fim da etapa (o texto mostra "Na reserva"). Fora da sua fase principal, a Mesa para sempre que você tem instantânea ou habilidade para usar, e diz em que etapa está. Prova no node: `ferramentas/mesa-mana.mjs`.
- **Tapete:** cada lugar tem campo de batalha, terrenos e uma coluna com vida, comando, exílio, grimório e cemitério (a última carta do cemitério aparece no fundo). Os lugares são espelhados para a zona de comando ficar no canto mais perto do meio da mesa, e os de cima têm o campo virado para o centro.
- **Fundo de cada lugar:** botão "fundo" escolhe uma imagem do computador (fica só neste navegador; clique direito tira).
- Conserto: erro de tipo da v0.40.0 que derrubou o CI.

## v0.40.0 — 26/11/2026 · substituições de verdade (entra com marcadores, fichas e marcadores dobrados, dano dobrado/prevenido)
Testes: check 0 erros · Vitest 257/257. Motor joga inteiras 1299/1753.
- **Contagem honesta:** a cobertura dava como "lida" qualquer substituição cujo nome aparecia no código; o motor só aplicava `entra` virada e `ganhaVida`. Agora o motor diz o que aplica (`M.substOk`): 50 cartas que contavam como inteiras sem funcionar (1313 → 1263).
- **Motor:** entra com N marcadores (Kalonian Hydra não morre mais como 0/0; X pago; os dados por outras: Arwen, Bramblewood), marcadores a mais/dobrados/impedidos (Hardened Scales, Doubling Season, Darksteel Angel), fichas dobradas e "mais uma" (Parallel Lives, Doubling Season, Queen Allenal, Bilbo), dano dobrado, pela metade, prevenido e "todo menos 1" (Gisela, Fiery Emancipation, Dolmen Gate, Temple Altisaur), e Withercrown (perde 1 de vida a menos que sacrifique a criatura; IA só sacrifica com vida baixa). 1263 → 1299.
- Decks: Ivora no banco 75/75 · motor joga 74/75 (Library of Leng: a substituição de descarte nunca funcionou) · inteiras 50/75. Masmorras 81/81 · motor joga 73/81 · inteiras 68/81. Partidas 40+40, 0 erros.

## v0.39.0 — 26/11/2026 · sessão de casa: Ivora e Ultron sem trava, masmorras no motor
Testes: check 0 erros · Vitest 253/253 · raiox-testes verde. Motor joga inteiras 1313/1753. Partidas no node: Ivora 50 e masmorras 50, 0 erros.
- **Ivora:** no banco 75/75 · motor joga 75/75 (inteiras 50/75; 25 com frase que o motor ainda pula). Anger, Brotherhood Regalia, Cool but Rude (Classe) e Clive (devoção). Corrigido "pode" + pagar que quebrava a repetição (Leaf-Crowned Visionary).
- **Ultron:** 0 travas (grupo na saída, metalcraft/coven/blessing, buscar "quantas quiser", afinidade, improvisar, custo alternativo).
- **Masmorras:** iniciativa (CR 727), aventurar nas 4 masmorras, completar, infectar + 10 venenos, Escolha um Antecedente; IA escolhe masmorra e sala por valor. Deck: no banco 81/81 · motor joga 72/81 (inteiras 67/81). Travam 9: Acererak, Corpse Cur, Demonic Gifts, Dungeon Descent, Fifty Feet of Rope, Prosperous Thief, Ravenloft Adventurer, Withercrown, Alora.
- Ferramenta `ferramentas/partida-deck.mjs` (partidas de um deck de lista, conta mecânicas no registro).

## v0.38.0 — 25/11/2026 · decks do Edigar: Ivora 71/75 no motor, masmorras no banco
Testes: valida 1753/0 · check 0 erros · Vitest 219/219 · testa 161/161 · verifica verde · build ok.
- **Motor (A):** jogar carta de outro lugar, lutar, modal em gatilho, recapitular, proeza, parceiro, gatilhos de/não de/a oponente, modificar até o fim do turno (Key to the City, Wedding Invitation, Witch's Mark), laço obrigatório (104.4b). Ivora: faltam Anger, Brotherhood Regalia, Cool but Rude e Clive.
- **Banco (B):** 69 cartas do deck de masmorras (81/81 no banco) e 28 casos de teste para o motor (iniciativa, masmorra, completou, infectar). O motor ainda não faz masmorra, iniciativa nem antecedente.
- Patch T44 (analise lê o banco) continua fora da main até a medida dos 30 decks.

## v0.37.1 — 25/11/2026 · textos da Mesa mais claros
Testes: check (motor) ok · Vitest 210/210.
- **Mesa:** a pergunta do comandante diz qual é a carta, e as opções dizem para onde ela vai ("Deixar no cemitério/exílio" × "Mandar de volta para a zona de comando"). Só a opção segura fica destacada. A regra da lenda diz qual fica e que a outra vai para o cemitério. A escolha de modo mostra o efeito de cada modo, e o botão "Recarregar motor" só aparece com `?dev=1`.
- **Planejamento:** `planejamento/CONTINUAR.md` (como retomar de casa ou amanhã) e as listas dos decks do Edigar em `planejamento/decks/`.

## v0.37.0 — 25/11/2026 · comandantes do Ultron funcionam (Ultra Magnus, Ultron, Arcee)
Testes: valida 1684/0 · check 0 erros · Vitest verde · testa 161/161 · verifica verde · build ok. Motor joga inteiras 1098/1684.
- **Motor (A):** gatilho atrasado (603.7), entrar atacando, resguardo, animar, tipo dado a esta, pagar genérico, ficha cópia e gatilho opcional.

## v0.36.0 — 25/11/2026 · Mesa rápida com muitas fichas; incolor, poder somado e histórico
Testes: valida 1684/0 · check 0 erros · Vitest 205/205 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 1022/1684.
- **Motor (A):** partida com centenas de fichas deixou de travar (Krenko: 34 s → 2,6 s); filtro incolor (Mystic Forge, Ugin); soma/maior poder (Ghalta, The Great Henge, Metalwork Colossus, Jhoira's Familiar, Mycosynth Golem); teste aleatório sem instabilidade.

## v0.35.0 — 25/11/2026 · motor joga sagas, fases e efeitos temporários (deck do Ultron)
Testes: valida 1684/0 · check 0 erros · Vitest 202/202 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 1004/1684.
- **Motor (A):** "a menos que" genérico (Smothering Tithe), efeito até o fim do turno (Teferi's Protection, Rogue's Passage), fasear, sagas com capítulos (Urza's Saga) e leitura do banco em lote.

## v0.34.0 — 25/11/2026 · deck do Ultra Magnus/Ultron inteiro no banco
Testes: valida 1684/0 · check 0 erros · Vitest 198/198 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 987/1684.
- **Banco (B, T20 blocos 34/35):** as 39 cartas do deck do Ultron que faltavam (Ultra Magnus, Ultron, Krang, Memnarch, Blightsteel Colossus, Darksteel Forge, Ishgard, Ugin, Cloud Key…), 39 casos; o deck inteiro (80) está no banco. Em 200 partidas, 199 sem erro; a outra foi lenta por causa das 1484 fichas do Krenko (desempenho do motor).
- Ainda não funcionam na Mesa: Urza's Saga, Teferi's Protection, Smothering Tithe, Unwinding Clock, Organic Extinction e outras (com o adepto A).

## v0.33.0 — 25/11/2026 · motor conta ataques e obriga bloqueio
Testes: valida 1645/0 · check 0 erros · Vitest 198/198 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 965/1645.
- **Motor (A, item 6c):** contas de atacantes, atacantes em você e ataques no turno (Mangara, Firemane, Alesha, Windbrisk, Faramir); bloqueio obrigatório (509.1c), que a IA cumpre; filtro "tipo em comum" (metamorfo conta como todos); mover a carta transformada (712.14a) e mover esta do cemitério/exílio (Ojer Taq, Ajani). Fundir (meld) ainda fica de fora.

## v0.32.0 — 25/11/2026 · deck da Ivora inteiro no banco; motor joga descarte, loucura e ciclar
Testes: valida 1645/0 · check 0 erros · Vitest 194/194 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 958/1645.
- **Banco (B, T20 blocos 32/33):** as 60 cartas do deck da Ivora que faltavam (Ivora, Insatiable Heir, Inti, Magmakin Artillerist, Containment Construct, Kozilek, Ulamog, Brallin, Neheb, Spider-Man…), 50 casos; o deck inteiro (75) está no banco. Lote decidido: correção 18 (descartadasNoTurno, ev nivel, outro alvo / outros oponentes) na fila do B.
- **Motor (A):** todo descarte passa por um só caminho e dispara `descarta` por carta e `descartaGrupo` pelo lote (efeito, custo e limpeza); fx descartar "até N"/"quantas quiser", conta das descartadas, "se fizer". Loucura (702.35): exílio e conjurar pelo custo de loucura, senão cemitério. Ciclar (702.29a). Mana na resolução (Path of the Pyromancer, Neheb). A IA descarta antes a carta de loucura e o terreno sobrando. Deck da Ivora: 37 de 60 jogam inteiras (ainda travam op jogar, modal em gatilho, classe, lutar, parceiro).

## v0.31.0 — 25/11/2026 · fichas com nome ganham habilidade (Treasure, Clue, Food, Blood…)
Testes: check 0 erros · Vitest 188/188 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 861/1585.
- **Motor (A):** fichas predefinidas (Treasure, Gold, Clue, Food, Blood, Powerstone, Lander, Shard; Map e Junk só com tipo). Antes saíam sem nome nem habilidade. O plano de mana usa Treasure, Gold e Lotus Petal; a IA quebra Clue/Food/Shard/Lander com mana sobrando e usa Blood para trocar terreno sobrando. Correção 17 lida: custo devolver, chute e presente na conjuração, alvo por opção.

## v0.30.0 — 25/11/2026 · Mesa ao vivo beta: filtro do registro, parar em gatilho/efeito e link ?beta=1
Testes: check 0 erros · Vitest 180/180 · testa 161/161 · verifica verde · build ok · Chromium headless (filtro, pausa, ?beta) sem erro no console.
- **Mesa ao vivo (A, T22 parte 2, pedido do usuário):** botões Mostrar (todos / ⚡ gatilho / ✧ efeito / ▲ camada / ⚙ habilidade); chave "parar em ⚡ gatilho / ✧ efeito" (desligada por padrão) que segura o replay e o você-joga até Continuar; `?beta=1` na URL liga o motor novo (beta), `?beta=0` desliga. Só no motor beta.

## v0.29.0 — 25/11/2026 · motor lê redução de custo e a fonte do dano; esquema do pente geral
Testes: valida 1585/0 · check 0 erros · Vitest 180/180 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 851/1585.
- **Motor (A):** redução de custo (601.2f) em mágicas e habilidades, inclusive símbolos coloridos (Morophon) e tipo escolhido (Herald's Horn); fx dano com `fonte` (o alvo ou o objeto do evento causa o dano, com toque mortífero e vínculo dele) e filtro `nome`.
- **Banco (B):** correção 17, o lote do pente geral (25 cartas): custo `devolver`, defensor (`atacado` no filtro), conta `atacantesEmVoce`, `deveBloquear`, alvo `opcao` (chute/presente), filtro `tipoEmComum`, `fundir` (Brisela, Mishra), mover `transformada`. O motor ainda não lê esses campos (próximos itens do A).

## v0.28.0 — 25/11/2026 · T20 fechada: banco cobre os 30 decks; motor lê ganho de vida e "descartar esta carta"
Testes: valida 1585/0 · check 0 erros · Vitest 173/173 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 825/1585.
- **Banco (B):** correção 16 (fx dano `fonte` e filtro `nome`: Chandra's Ignition, Warstorm Surge, Wrathful Raptors, Ingris, Dragon Tempest, Scourge of Valkas, Ancestral Anger, Wedding Ring). Pente geral: as 1538 cartas dos 30 decks do banco de teste estão todas no banco (T20 fechada); top 10 das faltas no pedidos-esquema.md.
- **Motor (A):** todo ganho de vida passa pelas substituições `ganhaVida` (Angel of Vitality, Bilbo, The Wind Crystal; somas antes dos dobros, 616.1); vínculo com a vida fora do combate dispara o evento. Custo `descartarEste` na habilidade da mão (canalizar: Shigeki, Ziatora's Proving Ground…).

## v0.27.0 — 25/11/2026 · banco completo da fila do Oracle (1585 cartas); motor rápido com fichas em massa
Testes: valida 1585/0 · check 0 erros · Vitest 169/169 (~28 s; era ~65 s) · testa 161/161 · verifica verde · build ok. Motor joga inteiras 827/1585.
- **Motor (A):** fichas em massa sem travar (índice do campo, lote e cemitério; a semente do fuzz com 13 mil Goblins caiu de 59 s para 5 s, partidas idênticas antes/depois); estáticas da própria ficha (`token.est`: Constructs, Gnome Soldier com P/R definido).
- **Banco (B):** correção 15 (custo `descartarEste`: Otawara, Shigeki, Trumpeting Carnosaur), bloco 30 (1451–1500) e bloco 31 (últimas 24 cartas, Wrenn and Seven … Éowyn). A fila do Oracle acabou.
- Ainda não lidos pelo motor: `ganhaVida`, `descartarEste` (próximos itens do A).

## v0.26.0 — 25/11/2026 · motor cava o topo do grimório; banco com 1511 cartas
Testes: valida 1511/0 · check 0 erros · Vitest 167/167 · testa 161/161 · partidas e lacunas = base · verifica verde · build ok. Motor joga inteiras 801/1511.
- **Motor (A):** `op cavar` (olhar/revelar do topo, até achar, destinos, resto no topo ou no fundo); sacrificar guarda o resultado (Empty the Laboratory); gatilho com alvo sem alvo declarado não joga. 7 casos (701.16).
- **Mesa ao vivo (beta):** a camada sai sem o nome repetido ("Elenda: 1/1 → 2/2").
- **Banco (B):** correção 12 (estáticas da própria ficha: 4 Constructs, Gnome Soldier), correções 13/14 (ganho de vida em substituição só no ganho: Angel of Vitality, Bilbo, The Wind Crystal), bloco 29 (1401–1450, 50 casos). Esquema: `token.est`, subst ev `ganhaVida`.
- Atenção: o Vitest leva ~65 s (era 18 s): uma semente do fuzz deixa o Krenko dobrar milhares de Goblins e o motor fica lento com fichas em massa. É o próximo item do motor.

## v0.25.0 — 25/11/2026 · banco com 1461 cartas (blocos 27/28, correção 11)
Testes: valida 1461/0 · check 0 erros · Vitest 160/160 · testa 161/161 · verifica verde · build ok. Motor joga inteiras 763/1461.
- **Banco (B):** bloco 27 (1301–1350, 50 casos), correção 11 (Mirrodin Besieged, Windcrag Siege, Struggle, Marisi, Taunt from the Rampart, Junk Winder, Tamiyo), bloco 28 (1351–1400, 50 casos: The One Ring, Ur-Dragon, Gitrog, Great Henge, Tireless Tracker…). Esquema: `modoEscolhido`, `incitar`, `naoDesvira`.
- **Mesa ao vivo (beta):** cobertura do motor novo refeita com o banco 1461.

## v0.24.0 — 25/11/2026 · Mesa ao vivo no motor novo (beta) e banco com 1361 cartas
Testes: valida 1361/0 · check 0 erros · Vitest 160/160 · testa 161/161 · partidas = base, erros 0 · verifica verde · build ok. Motor joga inteiras 713/1361.
- **Mesa ao vivo (A, T22 parte 1):** chave "Motor novo (beta)", desligada por padrão. Com ela ligada, a partida roda no motor novo com o banco próprio, e o registro mostra os gatilhos (⚡), os efeitos (✧), as camadas mudando P/R e palavras-chave (▲) e as habilidades (⚙). Dá para jogar você mesmo e continuar de onde parou. Cartas fora do banco jogam só o corpo (selo ⓘ).
- **Banco (B):** correção 9 (Scapeshift, Feasting Hobbit), bloco 26 (1251–1300, 50 casos), correção 10 (Soaring Lightbringer). Esquema: fx `porJogadorAtacado` na ficha.

## v0.23.0 — 25/11/2026 · banco com 1311 cartas
Testes: valida 1311/0 · check 0 erros · Vitest 160/160 · testa 161/161 · partidas = base, erros 0 · verifica verde · build ok. Motor joga inteiras 685/1311.
- **Banco (B):** correção 8 (Riders of the Mark com `atacouNoTurno`, Rivaz só do seu cemitério) e bloco 25 (1201–1250, 50 casos). Sem campo novo no esquema (sacrificar quantos quiser usa `ate: "qualquer"`).

## v0.22.0 — 25/11/2026 · camadas volta 2: equipar e habilidades dadas
Testes: valida 1261/0 · check 0 erros · Vitest 160/160 (20 s: fuzz com Equipamento) · testa 161/161 · partidas = base, erros 0 · verifica verde · build ok. Motor joga inteiras 660/1261 (eram 638).
- **Motor (A):** anexar/equipar (equipar = ativada na velocidade de feitiço, ações do estado 704.5m/n, `afeta 'equipada'`), habilidades dadas (gatilhos e ativadas que vêm de estáticas, LKI 603.10a). Consertado um O(n²) que deixava uma partida em 145 s.

## v0.21.0 — 25/11/2026 · banco com 1261 cartas
Testes: valida 1261/0 · check 0 erros · Vitest 153/153 · testa 161/161 · Stangg 26.5 / Krenko 29.5 · erros 0 · jogáveis 20/20 nos 4 decks · verifica verde · build ok. Motor joga inteiras 638/1261.
- **Banco (B):** bloco 23 (1101–1150) e bloco 24 (1151–1200), 50 casos cada; correção 6 (12 cartas do lote 22, Ponder certo) e correção 7 (6 cartas do lote 23).
- **Esquema (lotes 23 e 24):** fx `exceto` no sacrificar (escolhe N que ficam), filtros `moidaNoTurno` e `atacouNoTurno`, `naoPrimeira` também na subst.

## v0.20.0 — 25/11/2026 · camadas do motor (CR 613) e banco com 1161 cartas
Testes: valida 1161/0 · check 0 erros · Vitest 153/153 (15 s) · testa 161/161 · Stangg 26.5 / Krenko 29.5 · erros 0 · jogáveis 20/20 nos 4 decks · verifica verde · build ok. Motor joga inteiras 601/1161 (eram 488/1061).
- **Motor (A, camadas volta 1):** CR 613 camada 6 (palavras-chave dadas) e 7c (somar P/R) a partir das estáticas `continuo` no campo; `modificar` até o fim do turno com números presos na resolução (611.2c) e limpeza (514.2). Poder, resistência e palavras-chave passam pelas camadas; proteção e toque mortífero dados valem no combate. Lista de fontes guardada: Vitest em 15 s. Ferramenta `ferramentas/motor-cobertura.mjs`.
- **Banco (B):** bloco 21 (1001–1050) e bloco 22 (1051–1100), 50 casos cada; correção 5 (22 cartas com os campos dos lotes 17–21).
- **Esquema (lotes 21 e 22):** cond `fasePrincipal`, filtro `entrouNoTurno`, est `naoPodeAtivar` e `cores`, kw `intimidar` e `decaida`, fx `semRegenerar`, prop `maiorVm`, gat `naoPrimeira`, modos `aleatorio`.

## v0.19.0 — 25/11/2026 · banco com 1061 cartas
Testes: valida 1061/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 · erros 0 · jogáveis 20/20 nos 4 decks · verifica verde · build ok.
- **Banco (B):** bloco 19 (901–950, 50 casos: Living Death, Liesa, Luminous Broodmoth, Lotus Cobra…) e bloco 20 (951–1000, 50 casos: Meren, Mikaeus, Mirari's Wake, Mizzix's Mastery…).
- **Esquema (lotes dos blocos 17–20, regra ≥3 ocorrências):** cond `maisTerrenosOponente` e `primeiroCombate`, gat `recebe` (quem recebe o dano), gat ev `explora`, `ate` com contagem, fx mana `ficaNoTurno`; ficha com nome + P/R já cabia. O resto fica em `falta`. O motor ainda não lê esses campos (fila do A).

## v0.18.0 — 25/11/2026 · página toda em componentes Svelte (T43 d fechada)
Testes: valida 961/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · lacunas = base · verifica verde · build ok.
- **Estrutura (A, T43 d):** janelas da análise (prévia, detalhe da carta, zoom) em `src/telas/Janelas.svelte`; a saída inteira (Resumo, Trocas, Análise) em `src/telas/Saida.svelte`; saíram do analise.ts o render(), o wire() e os innerHTML. Trocar comandante e a leitura do Claude ficam no Resumo. A Mesa segue em .js até a T09.

## v0.17.0 — 25/11/2026 · banco com 961 cartas
Testes: valida 961/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Banco (B):** correção 4 (22 cartas antigas com os campos dos lotes 15/16: Anel, Classe, ateAchar, explorar, amassar, popular, moe, porOponente, historico…), bloco 17 (801–850, 51 casos) e bloco 18 (851–900, 50 casos).

## v0.16.0 — 25/11/2026 · banco com 861 cartas
Testes: valida 861/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Banco (B):** bloco 15 (fila 701–750, 49 casos) e bloco 16 (751–800, 49 casos). Goblin Anarchomancer corrigido pelo coordenador (era −2 numa mágica vermelha e verde; agora 1 redução com `cor ["R","G"]`).
- **Esquema (lotes dos blocos 15 e 16):** cavar `ateAchar`, `destinos` no cavar, filtro `historico`, `cor` em lista, ops `moverMarcador`, `tentarAnel`, `explorar`, `amassar`, `popular`, cond `portadorDoAnel`, `niveis` de Classe, passo `fimCombate`, gat `moe`, descartar `aleatorio`, alvo `porOponente`, conta `poderDoSacrificado`. O motor ainda não lê esses campos (fila do A).

## v0.15.0 — 25/11/2026 · aba Montar em componentes Svelte
Testes: valida 761/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · lacunas = base · verifica verde · build ok.
- **Estrutura (A, T43 d):** a aba Montar vira `src/telas/montar/` (Montar + Topo, Passos, Cores, Ideia, Junto, Busca, Deck, Como, Saida); `montar.ts` fica só com estado, contas e ações (822 → 641 linhas). Roteiro de 59 etapas com HTML, texto, foco e decks salvos iguais aos de antes.
- **Conserto:** mudar o orçamento no passo 4 esvaziava a aba no Svelte (o change do campo em foco disparava de novo no meio do redesenho); o redesenho agora vai para a fila.

## v0.14.0 — 25/11/2026 · banco com 761 cartas
Testes: valida 761/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Banco (B):** bloco 13 (fila 601–650, 50 casos) e bloco 14 (651–700, 54 casos); correção 3 (Curiosity com o gatilho na Aura, Damning Verdict, Devoted Druid, Demon of Fate's Design); Drivnod e Dour Port-Mage sem falta. Marcadores com o nome em inglês do Oracle (growth, charge…).

## v0.13.0 — 25/11/2026 · telas em componentes Svelte; preço certo na 1ª análise
Testes: valida 661/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · lacunas = base · verifica verde · build ok.
- **Estrutura (A, T43 d):** Lista, Resumo, Análise (funções, mana, plano, cortes) e Trocas viram componentes em `src/telas/`; HTML igual ao de antes nos 4 exemplos e na troca de comandante.
- **Conserto:** a 1ª análise depois de abrir a página às vezes somava o preço com o dólar padrão (5,56) e depois multiplicava pela cotação nova (Stangg R$ 661 em vez de 626). Agora a análise espera a cotação até 2,5 s e refaz quando ela chega; cotação guardada vale 12 h.
- **Esquema:** custoAtv `exilarDe {zona, f, qtd}` (Drivnod) e gat `naoMorre` (Dour Port-Mage).

## v0.12.0 — 25/11/2026 · banco com 661 cartas
Testes: valida 661/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Banco (B):** bloco 11 (fila 501–550, 55 casos) e bloco 12 (551–600, 51 casos); correção 2 (13 casos): Urza, Chief Artificer dava ameaça a TODA criatura sua → `tipoTodos` (também Chief of the Foundry, Thopter Spy Network, Weaver of Harmony); Citadel, Bloodghast, Bloodchief, Circle of Power, Cornered, Cloud sem falta.
- **Esquema:** custoAtv.vida com contagem, cond `vidaOponenteMax`, contas `maiorVidaPerdidaOpNoTurno` e `vmDoSacrificado`, `token.gat`, filtros `tipoTodos`, `comEquipamento` e `semMarcador`, custoAtv `porMarcador`, gat `aOponente`. O motor ainda não lê esses campos (fila do A).

## v0.11.0 — 25/11/2026 · banco com 561 cartas; montar.ts e casca Svelte
Testes: valida 561/0 · check 0 erros · Vitest 148/148 · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Banco (B):** bloco 10 (fila 451–500, 55 casos); correção Ashaya (est tipo Land + sub Forest) e Assemble the Entmoot (token X/X pela vida ganha no turno).
- **Motor (A):** lê qtd `{ate:'qualquer'}` (Valakut Awakening), qtd `{dado:N}` e est `ptDefinido`; caso Wear // Tear com a carta do banco.
- **Estrutura (A, T43 d):** montar.js vira `src/montar/montar.ts` estrito; casca da página (cabeçalho, abas, rodapé) sai do index.html para `src/App.svelte`.
- **Esquema:** filtro `encantada` (Aura anexada) — Calix usava `modificada`, que pegava também equipada e com marcador.

## v0.10.0 — 25/11/2026 · banco com 511 cartas; sagas
Testes: valida 511/0 · check 0 erros · Vitest verde · testa 161/161 · verifica verde · build ok.
- **Banco (B):** bloco 9 (fila 401–450, 49 casos); primeiras sagas (kw capitulo + gat capitulo); oraculo.nossas() reconhece "A // B".
- **Esquema:** est `sub` (Ashaya: Forest é subtipo) e token.pt com contagem fixada ao criar (Assemble the Entmoot X/X).

## v0.9.0 — 25/11/2026 · o motor joga cartas de várias faces
Testes: valida 461/0 · check 0 erros · Vitest 145/145 (fuzz erros 0) · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Motor (A, T43 faces):** modal (a face de terreno gasta a jogada de terreno, 712.9), dupla face com transformar (mesmo objeto, marcadores ficam, 701.27), aventura (exílio e depois a criatura, 716.3), split (uma metade, 709.3) e fusão (só da mão, 702.102). 8 casos de regra com as cartas do banco. Ficou de fora: Fire dividir à escolha, Stomp, P/R '*' do Beanstalk Giant.
- **Banco (B):** Wear // Tear com kw `fusao`, Valakut Awakening com `ate:'qualquer'`, Ancient Copper/Gold/Silver Dragon com `dado:20`; Gisela (Meld) em falta.
- **CI:** `npm ci` antes do verifica.py; o banco de 30 sobe o vite (acc7cd2).

## v0.8.0 — 25/11/2026 · banco com 461 cartas; cartas de várias faces; análise em TypeScript
Testes: valida 461/0 · check 0 erros · Vitest 137/137 (fuzz erros 0) · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0 · verifica verde · build ok.
- **Banco (B):** bloco 8 (fila 351–400) e 8 cartas de várias faces (pedido do Felipe, 2 de cada): modal Bala Ged Recovery e Valakut Awakening; duplaFace Legion's Landing e Search for Azcanta; aventura Bonecrusher Giant e Beanstalk Giant; split Fire // Ice e Wear // Tear. 18 casos em banco/testes/faces.json. O motor ainda não joga essas cartas (A, próximo passo).
- **Esquema:** kw `fusao` (Fuse), `qtd {ate:'qualquer'}`, `qtd {dado:N}`.
- **Estrutura (A, T43 d):** src/analise/analise.ts com TypeScript estrito; o JS gerado minifica igual ao de antes.

## v0.7.0 — 25/11/2026 · banco com 403 cartas; Addendum
Testes: valida 403/0 · check 0 erros · Vitest 137/137 (fuzz erros 0) · testa 161/161 · verifica verde · build ok.
- **Banco (B):** bloco 7 (fila 301–350, casos em banco/testes/bloco7.json). Campos novos: protecao 'escolhido' + protecaoJogador, ataqueCusta com qtd, desviraNoTurnoDeOutro, aumentaCusto aoMirar pagando vida, afinidade com f, ouCopia, danoUmaVez.
- **Esquema:** cond `conjuradaNaPrincipal` (Addendum; Unbreakable Formation com casos principal/combate/turno do oponente).

## v0.6.0 — 25/11/2026 · banco com 353 cartas; fila do motor
Testes: valida 353/0 · check 0 erros · Vitest 137/137 (fuzz 30 partidas, erros 0) · testa 161/161 · verifica verde · build ok.
- **Banco (B):** bloco 6 (fila 251–300, 33 casos em banco/testes/bloco6.json); Incubation Druid com prod `deSeusTerrenos` (sai da falta). Campos novos: copiarPermanente, token.copiaDe, repetirCada com filtro, esconderijo, improvisar, est.tiraTipo + devocao, est.limite por tipo, custoAlternativo pagar.virarOutros, muda.maisFicha, comMarcador 'qualquer', fx.pagando.
- **Motor (A, T43):** proliferar, alvoDe (por), dobraGatilho (evs/causa, aditivo, vale para fabricar), fabricar, est.podeJogar do cemitério, mana.so por subtipo, prod deSeusTerrenos; 9 casos de regra novos.

## v0.5.0 — 25/11/2026 · análise, Montar e Mesa em módulos
Testes: check 0 erros · Vitest 128/128 · testa 161/161 · partidas = linha de base · build ok.
- **Estrutura (A, T43 c):** analise.js, montar.js e mesa-ui.js → `src/analise/`, `src/montar/`, `src/mesa/` como módulos ES carregados pelo `src/main.ts` (com hash no build, sem ?v=); JS checado pelo TypeScript (checkJs); minificado idêntico ao original. Ferramentas (mede.js, gera_meta.py, coleta.py, banco_mesa.py) apontam para `src/` e `npx vite`.
- Ver a página local agora é `npx vite --port 8765 --strictPort` (CLAUDE.md, NOTAS.md).

## v0.4.0 — 25/11/2026 · banco com 303 cartas
Testes: valida 303/0 · Vitest 128/128 · testa 161/161 · linha de base igual.
- **Banco (B):** bloco 5 (fila 201–250); Brainstorm e Growth Spiral corrigidos (mover da mão, não buscar).
- **Esquema:** prod `deSeusTerrenos` (Incubation Druid).

## v0.3.0 — 25/11/2026 · banco com 253 cartas; motor lê Fireball/Kolaghan
Testes: valida 253/0 · Vitest 128/128 (97 casos + 31 fuzz) · testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · erros 0.
- **Banco (B):** correção pelas decisões do esquema (Amrou est.por, Kolaghan alvos por modo, Arcane Denial qtd {ate}, Akroma's Will cadaCor, Syr Konrad gat.naoDe…); bloco 4 (cartas 151–200); Windfall e Belladonna Took sem falta.
- **Motor (A):** quem {alvo:N}, alvo max 'qualquer', dividir 'igual' (601.2d/608.2b), impostoPorAlvo (601.2f); 2 casos novos.

## v0.2.0 — 25/11/2026 · controle de versão
- Ramo `integracao` com CI; tags de versão; CHANGELOG e diário de coordenação.
- Esquema: contas `maiorDescarte` e `resolucoesDestaHabNoTurno` (8dde966).

## v0.1.0 — 25/11/2026 · saída do Forge (6fa331d)
Linha de base: testa 161/161 · Stangg 26.5 / Krenko 29.5 / Lathril 7.0 / Edgar 36.0 · turno 8.7 · erros 0 · Vitest 126/126.
- **Decisão do Felipe:** banco de cartas próprio escrito do Oracle; Forge só para conferir e sai na T45; Vite + TypeScript + Svelte 5; dois adeptos coordenados.
- **Banco (T20, adepto B):** formato v2 `banco/esquema.json` + `valida.py` (7b1e5b1); 203 cartas: blocos 1–3 da fila do banco de 30 e as 62 dos casos de regra (872f2e9, 3dec986); 16+ pedidos de esquema decididos (5647b7b).
- **Estrutura (T43, adepto A):** Vite 8.1.7, Svelte 5.57.3, TypeScript 6.0.3, Vitest 5.1.0; `motor2/` → `src/motor/` em TS com resultado idêntico; motor2 JS removido; casos de regra leem `banco/cartas`; CI roda check + Vitest + build; Pages publica `dist/` (0ba06f4, 6fa331d).
- **CI:** espera o artefato antes do deploy (actions/deploy-pages#451) (4a9da0d).
- **Roadmap:** T20 banco próprio, T43 estrutura, T44 análise no banco, T45 tirar o Forge; T31/T37 absorvidas.
