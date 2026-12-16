# EXARCH — retomar (T69 "testada em jogo")
Ordem: ~/oficina/ordem-exarch-1012.md · fluxo: ~/oficina/fluxo-raiox.md (falha → WRAITHSEER, cópia FARSEER).
Ramo `prova-cartas` (pasta ~/oficina/rx-exarch). Contagem: `node ferramentas/testada.mjs` (`--faltam mesa` lista o que falta).
Casos: src/motor/testes/prova/ (ajuda.ts = ajudantes; prova('Carta', ...) conta, reprovada('Carta', ..., motivo, fn) fica pulada).
Rodar: `raiox-pesado npx vitest run src/motor/testes/prova`. Lotes de outros ramos: worktree em scratchpad com node_modules
(symlink /home/lucas/raio-x-j190/node_modules) e cópia da pasta prova.

## Estado 10/12 ~18h
- Lote 1/2: 78 cartas da Ivora (todas as do banco) — verdes.
- Lotes 91/92/93 do SPIRITSEER em lotes-spiritseer.test.ts: precisa de motor-faltas-93 + conserto-provas (Chandra) na main.
- Lote 3: masmorras.test.ts (deck da Safana) — verde na main.
- Lote 4: voja / wilhelt / stangg.test.ts — verdes na main, 13 reprovadas (provas-falhas.md) com o WRAITHSEER.
- Ajudantes: alvo de Aura é a pergunta 'encantar'; 'aMenosQue' (pagar/naoPagar) nos terrenos de choque; X vem em ordem decrescente;
  mana com custo não aparece como opção: testar por podeConjurar() ou M.fontesDeMana().
- T70 (fila por popularidade) aprovada.
- Reprovadas: ver planejamento/provas-falhas.md.
- Lote 94 (paradigma) aprovado; lote 5 = mesa-resto (Mesa 311/354); lotes 6–8 = krenko, lathril, edgar (exemplos). Reprovadas abertas: ver provas-falhas.md.
- Lote 9: banco30.test.ts (mais frequentes do banco de 30: choques, fetches, check lands, Counterspell, Rift…).
- A investigar: Rhystic Study — oponente conjura Bolt sem mana sobrando e eu não comprei (pode ser o caso, não confirmado).
- 10/12 ~21h: conserto-provas @ 1444458c provado (12 linhas → PROVADA em provas-falhas.md); lote 10 = banco30-equip.test.ts
  (equipamentos da Cloud: 35 verdes; reprovadas Puresteel Paladin, Akiri, Spire of Industry → WRAITHSEER); lote 95 do SPIRITSEER
  aprovado (Capstone, Bolas God-Pharaoh, Wrenn and Realmbreaker; em lotes-spiritseer.test.ts). Testada 564/4032.
- Ajudantes novos: equipar = última habilidade ativada oferecida (Shadowspear tem {1} antes); o grimório da cena é de Wastes
  (busca de básico pega Wastes); topo do grimório = fim do array (e.por empurra); modo escolhe por o.m.
- 10/12 ~23h: lote 11 = banco30-ff.test.ts (FF do deck da Cloud, 35 verdes); conserto-provas @ d45b4099 (Puresteel, Akiri,
  Spire) e @ 42e20d74 (Trailblazer's Boots) provados; lotes 96/97 do SPIRITSEER provados (Glimpse the Impossible, Mnemonic
  Betrayal, Lion's Eye Diamond). Nenhuma reprovada aberta. Testada 598/4032. Lote 12 = banco30-fichas.test.ts (20 cartas).
- Armadilhas do ajudante: podeConjurar lê a pergunta já aberta (mexer no grimório antes dela); passarAte(e,'final') para ANTES
  da prioridade (M.avancar põe o gatilho do passo final na pilha); sem jogada além de mana o laço passa sozinho e a reserva
  some (testar LED/mana com custo por M.fontesDeMana + M.ativarMana); resolveTudo pode passar o turno.
- 11/12 ~00h30: lote 12 (banco30-fichas, 21) e lote 13 (banco30-fichas2, 23) verdes; lotes 98/99 do SPIRITSEER provados;
  conserto-lacunas-1 @ 7b9a4a2b provado (Hordechief, Huatli, Prodigy's Prototype, Country Roads). Testada 643/4032.
- ATENÇÃO: prova() PULA (não falha) quando falta carta de apoio no banco; conferir "skipped" com --reporter=verbose (↓)
  antes de dizer verde. npm run check: contar "error TS" (a última linha é só do svelte-check).
- Gilded Goose: a mana com sacrifício de Comida vem como 'manaEsc' e não entra no pagamento automático (passado ao WRAITHSEER).
- 11/12 ~00h35: lote 14 (banco30-lote14, 23) e lote 15 (banco30-lote15, Fallout, 30) verdes. Testada 692/4032.
- O contador (ferramentas/testada.mjs) só lê o nome escrito direto em prova('Nome' ou num laço for (...of [...]):
  nada de prova(variavel, ...). Palavras-chave: hexproof = 'antimagia', deathtouch = 'toqueMortifero'; radiação = jogs[j].marc.rad.
- 11/12 ~00h40: lote 16 (banco30-lote16, 25 verdes); reprovada Bloodchief Ascension (dreno com 3 missões) → WRAITHSEER. Testada 713/4032.
- 11/12 ~00h50: lote 17 (banco30-lote17, 24 verdes no conserto-lacunas-1 @ 7b9a4a2b: Witness, Harrow, Living Death,
  Tear Asunder, terrenos com ciclagem, landfall); reprovadas Victimize e Dread Return (flashback só de sacrifício) → WRAITHSEER.
  Llanowar Wastes: no main ainda só dá {C}; no conserto-lacunas-1 dá B/G com dano. Testada 732/4032.
- Custo extra de sacrificar terreno: se o sacrificado era a única fonte da cor, a conjuração é cancelada sem aviso
  (Crop Rotation sacrificando o Forest); no caso, escolher sacrificar o outro terreno.
- 11/12 ~00h55: lote 100 do SPIRITSEER (motor-faltas-100 @ 1c3118c0) provado: Rise of the Witch-king 3/3 (o sacrificado não aparece;
  criatura antiga volta; sem sacrificar, nada volta). Chandra, Heart of Fire −9 e Zedruu (manutenção) falham lá e já falhavam no lote 99.
- 11/12 ~01h: conserto-lacunas-1 @ d067511a: Bloodchief Ascension PROVADA (lotes 16 e 17 verdes lá). Abertas: Victimize, Dread Return.
- 11/12 ~01h10: conserto-lacunas-1 @ ef012074: Victimize e Dread Return (flashback) PROVADAS; lotes 16+17 = 52/52 lá. Nenhuma reprovada aberta.
- 11/12 ~01h20: lote 101 do SPIRITSEER (motor-faltas-101 @ 1b8c5033) provado: Turntimber Symbiosis 3/3 (VM ≤ 3 entra 5/5; Serra sem
  marcador; com Hardened Scales entra com 4 = entra COM os marcadores); Throne of the Dead Three (casos.test.ts) segue verde.
- 11/12 ~01h55: lote 18 (banco30-lote18, 35 verdes no conserto-lacunas-1 @ bfcbf542: Field of the Dead, Dreamroot Cascade, moer
  (Sidisi, Nyx Weaver, Skull Prophet), saída do cemitério (Insidious Roots, Kishla, Kheru, Teval's Judgment), Jarad, Wight, Ashnod's
  Altar, KCI, Mox Opal). Reprovada Breya (sacrificar dois artefatos não é oferecido) → WRAITHSEER. Gilded Goose no plano automático
  PROVADA @ bfcbf542 (o caso antigo do fichas2 aceita 'mana' ou 'manaEsc'). No main ainda falham Azorius Signet e Goose (precisam do
  conserto-lacunas-1). Habilidade de mana com sacrifício: opção 'manaEsc'; responder com parada ()=>true e ler a reserva na hora. Testada 758/4032.
- 11/12 ~02h30: junta-291 @ 7bcdf485 (pasta prova inteira, 887 verdes): LED 3/3, Tarrian's Journal 3/3, Gilded Goose, Magmatic Galleon 4/4,
  Niv-Mizzet, Visionary 2/2 e Azorius Signet verdes (resultado ao FARSEER); Breya segue reprovada (espera hash do WRAITHSEER).
  Lote 102 do SPIRITSEER (motor-faltas-102 @ 43621543): Manabarbs 3/3 (quem paga com terreno toma; artefato não dispara).
  Lote 19 (banco30-lote19, 19 verdes na junta-291: talismãs, terrenos-artefato e pontes, Flooded Strand, Academy Ruins,
  Inventors' Fair, Thopter Foundry). Shatter não está no banco/cartas: usar Naturalize. ativa(e, n, k): k conta só as
  'ativar' da carta (habilidade de mana não entra). Testada 772/4032.
- 11/12 ~02h30: lote 20 (banco30-lote20, 16 verdes: pontes, Seat/Vault, Scalding Tarn, Strix, Sculptor, Foundry Inspector, Thought
  Monitor, Jhoira, Myr Retriever, Solemn, Ornithopter of Paradise). Breya PROVADA em conserto-lacunas-1 @ 929c48cd (3 modos; lotes
  18-20 = 74/74 lá). Nenhuma reprovada aberta.
- 11/12 ~02h38: Moonsnare Prototype @ 4ed10c92: canalizar PROVADO (topo e fundo, o dono escolhe); a mana ({T} + virar outro
  artefato/criatura) REPROVADA (não paga Sol Ring) → WRAITHSEER. Lotes 18-20 76/77 lá.
- 11/12 ~08h40: Moonsnare reconferida @ 4ed10c92 (canalizar 2/2; mana segue reprovada → WRAITHSEER). origin/main (v0.290.0)
  juntado no ramo (merge, sem reescrever). Lote 21 (banco30-lote21, 27 verdes no main: Izzet Signet, Lotus Petal, Simian Spirit
  Guide, Orzhov Basilica, Tainted Field, Temple of Silence, Shivan Reef, Fiery Islet, Fertile Ground, Guttersnipe, Consider, Opt,
  Gitaxian Probe, Windfall, Frantic Search, Grapeshot, Doomed Traveler, Reassembling Skeleton, Ophiomancer, Pitiless Plunderer,
  Mirkwood Bats, Grim Haruspex, Pawn of Ulamog, Hallowed Spiritkeeper, Curiosity). Simian: exilar da mão vem como 'manaEsc' (fora
  do plano automático, como sacrificar). No main falham Breya (3) e Moonsnare fundo: o conserto está só no conserto-lacunas-1
  (929c48cd/4ed10c92 fora do main). Testada 813/4083.
- 11/12 ~09h: lote 22 (banco30-lote22, 22 verdes no main: Preordain, Ponder, Snap, Pongify, Strike It Rich (flashback), Archmage
  Emeritus, Storm-Kiln Artist, Stormcatch Mentor, Coruscation Mage, Harmonic Prodigy (gatilho do Mago dobra), Riverpyre Verge,
  Training Center, Thundering Falls, Frostboil/Shineshadow Snarl, Fetid Heath, Mox Amber, Orzhov Enforcer, Ministrant of Obligation,
  Ophidian Eye, Sigil of Sleep). Subtipo: M.dadoDe(e, o).sub (M.temTipo só vê tipo). cards-db "p" é só o poder. Testada 834/4083.
- 11/12 ~09h30: Moonsnare (mana) PROVADA em conserto-lacunas-2 @ da6404c6 (caso virou prova + caso novo: 2 Moonsnare + Ornithopter =
  um {C}: Sol Ring sim, Mind Stone não). Lá sozinho falham 18 do lotes-spiritseer (consertos do main fora do ramo); da6404c6 + origin/main
  juntos (merge de teste, só conflito no snapshot da análise): pasta prova 965/965. Nenhuma reprovada aberta.
- 11/12 ~10h: origin/main v0.292.0 juntado (merge). Lote 23 (banco30-lote23, 24 verdes: Arasta of the Endless Web, Esper Sentinel,
  Icetill Explorer, Meren of Clan Nel Toth (2), River Kelpie (2), Wonder, The Scarab God, Welcome the Dead, Sai, Forensic Gadgeteer,
  Enthusiastic Mechanaut, Reckless Fireweaver, Marionette Master (2), Scrap Trawler, Myr Battlesphere, Sculpting Steel, Phyrexian
  Metamorph, Unwinding Clock, Padeem, Time Sieve, Nim Deathmantle). REPROVADA: Sword of the Meek (volta do cemitério mas não se anexa)
  → WRAITHSEER. Gatilho de "oponente conjura": depois do cast, M.avancar antes do resolveTudo. Na pasta prova só falha a mana da
  Moonsnare (conserto na junta-294). Testada 856/4083, banco30 558/1538.
- 11/12 ~11h: prioridade do Felipe (via FARSEER): decks sisay-lendas e magda. magda.test.ts (14 verdes + 3 esperando Magda/Axgard
  Cavalry no banco; REPROVADAS: God-Pharaoh's Statue (custo +{2} dos oponentes não vale) e Maskwood Nexus (metamorfo dado não conta
  como tipo) → WRAITHSEER). sisay.test.ts (39 verdes: 10 duais, Ancient Tomb, Mana Confluence, Cradle, Caverns, Starting Town,
  Hierarchs, Bloom Tender, Faeburrow, Mana Vault, Orrery, Relic, Halfling, Mox Diamond, Chrome Mox, Kinnan, Dismember, Abrupt Decay,
  Eladamri's Call, Swan Song, Mental Misstep, Rhystic, Remora, Bowmasters, Tataru, Ioreth, Silence, Sisay x2). Testada 906/4083.
  Faltam no Sisay: Mindbreak Trap, Force of Will, Flusterstorm, Oath of Teferi, Aminatou, Nicol Bolas, Oko, Wishclaw, Deflecting Swat,
  Fierce Guardianship, Boseiju, Otawara, Touch the Spirit Realm, Dihada, Ertai, Tyvar, The One Ring, Legolas's Quick Reflexes, Strix
  Serenade, Marvin. Na Magda: Blazing Firesinger, Flare of Duplication, Return the Favor.
- 11/12 ~11h40: lote 2 dos decks do Felipe (as que faltavam já estavam no banco). sisay.test.ts +21 verdes: Force of Will (vida +
  carta azul exilada), Flusterstorm, Mindbreak Trap, Fierce Guardianship e Deflecting Swat (grátis com comandante; Swat desvia
  Unsummon), Strix Serenade, Ertai (modo m:1), Aminatou +1/−1, Nicol Bolas −3, Oko +2/+1, Wishclaw (entra com 3, busca, troca de
  dono), Boseiju e Otawara (canalizar), Touch the Spirit Realm, Dihada +2, Tyvar (ímpeto p/ ativar, +1), The One Ring, Legolas's
  Quick Reflexes, Marvin. magda.test.ts +3: Flare of Duplication (sacrifica criatura vermelha), Return the Favor (spree copia),
  Blazing Firesinger (cópia de Seething Song custa {2}{R}; ler a reserva antes de trocar de etapa). REPROVADAS → WRAITHSEER:
  Oath of Teferi (atrasado guarda o ts de antes do exílio: a carta não volta; Eerie Interlude igual), Nicol Bolas +1 (descarta em
  vez de exilar mão/permanente), Dihada −3 (sem Tesouros). Dica: o `joga` com o 2º avancar pode passar do turno (Ertai/Legolas):
  conjurar direto. Testada 926/4083, mesa 426/448. Na pasta prova só falha a mana da Moonsnare (junta-294).
- 11/12 ~12h: fila-auto do pedido felipe-1112-sisay: sisay.test.ts +26 provas das 16 cartas novas (Gold-Forged Thopteryx,
  Interceptor, Shadow's Hound, Clive's Hideaway, Derevi (gatilho: M.avancar + conj + resolveTudo)…); arquivo 79 ok / 8 skip.
  REPROVADAS → WRAITHSEER: Fire Covenant (X depois dos alvos, divide 0), Lavinia/Boromir (gatilho dispara mas não anula; restrição
  de VM anotada em falta), Agatha's Soul Cauldron (ganhaAtivadas só com afeta 'este'; exilar não grava exPor; marcador anotado em
  falta). Pendente: quando o conserto do Oath of Teferi/Eerie Interlude chegar ao main, trocar o teste (M.avancar; conj; resolveTudo)
  e tirar o reprovada. Nicol Bolas +1 e Dihada −3 são do banco, não do motor. origin/main v0.293.0 juntado (Moonsnare dentro).
- 11/12 ~13h30: lote 24 (banco30-lote24.test.ts, 32 verdes): Indatha/Ketria/Raugrin Triome, Enlightened Tutor, Fabricate, Whir of
  Invention (X com ilhas), Thoughtcast, Organic Extinction (improvisar com 8 Ornithopter paga), Emry (afinidade, moe 4, conjura
  artefato do cemitério), Trash for Treasure, Daretti −2, Efficient Construction, Stridehangar Automaton, Thopter Spy Network,
  Weapons Manufacturing, Marionette Apprentice, Urza LHA (Construto), Mystic Forge, Master Transmuter, Ripples of Undeath, Shigeki,
  Afterlife from the Loam, Awaken the Honored Dead (cap. I), Mutational Advantage, Season of the Burrow (5 Coelhos).
  REPROVADAS → WRAITHSEER: Whir of Invention (improvisar não entra no X: com 3 ilhas + 2 artefatos o X sai 0), Daretti +2 (descarta
  e não compra). Dica: gatilho na minha manutenção/1ª principal: cena({passo:'final'}) + e.turno.ativo = 1 + andaAte('compra').
  Pasta prova 1116 ok / 0 falha. Testada 959/4099, banco30 595/1538.
- 11/12 ~14h30: juntados origin/main e conserto-whir (WRAITHSEER @ 3ffdb6aa: improvisar paga o X). Whir of Invention e Daretti +2
  viraram prova (o +2 já passava no main). Pasta prova 1121 ok / 0 falha.
- 11/12 ~15h: juntado origin/motor-faltas-106 (SPIRITSEER @ 77c832f4; conflito só na ordem dos casos do lote 104/106 em casos.test.ts).
  Dihada −3 virou prova (Tesouros). Oath of Teferi continua REPROVADA: o 77c832f4 conserta a lealdade dupla (606.3), não a volta da
  permanente exilada no passo final (teste já usa M.avancar; conj; resolveTudo). Pasta prova 1122 ok / 0 falha.
- 11/12 ~15h40: juntado origin/conserto-covenant (WRAITHSEER @ a6e50feb). Viraram prova: Oath of Teferi (moveAlvoDe em atrasados.ts),
  Fire Covenant (responder 'pronto' depois do 1º alvo; com −1 o agente divide entre os dois), Agatha's Soul Cauldron (ativadas das
  exiladas; a cena ignora {marc} no 3º campo: pôr objN(...).marc à mão). Seguem reprovadas: Agatha (reflexo do +1/+1), Lavinia x2,
  Nicol Bolas +1 (banco), Sword of the Meek, God-Pharaoh's Statue, Maskwood Nexus. Pasta prova 1125 ok / 0 falha.
- 11/12 ~14h20: juntado origin/main (v0.296.0; conflito só na ordem dos casos do lote 104 em casos.test.ts, ficou a do main).
  testada.mjs: o laço `for (...) {` com chave não era lido (Triomes do lote 24 contavam como faltando) — consertado.
  Lote 25 (banco30-lote25.test.ts, 38 verdes): Honden x5 (manutenção, por Santuário), Sanctum of All (busca no grimório/cemitério;
  6+ Santuários dobram o gatilho), Stone Fangs, Fruitful Harvest, Shattered Heights, Tranquil Light, Go-Shintai x6 (passo final
  pagando {1}; Life's Origin: ficha Santuário e devolve encantamento), Shrine Steward, Enchantress's Presence, Satyr Enchanter,
  Mesa Enchantress, Sythis, Sigil of the Empty Throne, Jukai Naturalist, Destiny Spinner (não anula + terreno X/X), Dryad of the
  Ilysian Grove, Weaver of Harmony (+1/+1), Idyllic Tutor, Sterling Grove, Greater Auramancy, Ghostly Prison, Propaganda, Sphere
  of Safety. REPROVADA → WRAITHSEER: Sanctum of Calm Waters (compra e não descarta: talvez no gat não grava ctx.pagou).
  Dica: Go-Shintai no passo final: cena com passo 'principal2', senão o agente ataca no meio. Com 3 jogadores, ativo = 2 antes
  da minha manutenção. Pasta prova 1163 ok / 0 falha. Testada 1001/4149, banco30 632/1538.
- 11/12 ~14h40: lote 26 (banco30-lote26.test.ts, 35 verdes, aristocratas): Zulaport, Bastion, Elas il-Kor, Meathook, Teysa Karlov e
  Drivnod (dobram gatilho de morte), Grave Pact, Dictate of Erebos, Hunted Witness, Indebted Spirit, Sifter, Teysa Orzhov Scion,
  Broodmoth, Athreos, Liliana Dreadhorde, Phyrexian Altar/Tower, High Market, Bartolomé, Warren Soultrader, Priest of Forgotten
  Gods, Deadly Dispute, Corrupted Conviction, Diabolic Intent, Braids, Bolas's Citadel, Toxic Deluge, Despark, Mystical Tutor,
  Gamble, Shattered Sanctum. Nenhuma reprovada. Dica: sacrificar CRIATURA por mana (Altar, Tower) não entra no plano automático
  (mana-sac.ts): o teste ativa o 'manaEsc' antes de conjurar. Juntado origin/main @ 354bdd4c. Pasta prova 1200 ok / 0 falha.
  Testada 1032/4149, banco30 663/1538.
- 11/12 ~15h10: lote 27 (banco30-lote27.test.ts, 31 verdes, landfall e terrenos): Lotus Cobra, Courser of Kruphix, Tireless
  Tracker, Rampaging Baloths, Emeria Angel, Omnath (Rage e Roil), Risen Reef, Roil Elemental, Retreat to Coralhelm, Mossborn
  Hydra, Ancient Greenwarden, Aesi, Springheart Nantuko, Azusa, Exploration, Explore, Ramunap Excavator, Growth Spiral,
  Scapeshift, Splendid Reclamation, Fabled Passage, Boros Garrison, Simic Growth Chamber, Essence Warden, Howling Mine,
  Night's Whisper, Sheoldred the Apocalypse, Go for the Throat, Mortify. REPROVADA → WRAITHSEER: Valakut Exploration (passo
  final: a ligação 607 entre os dois gatilhos não é guardada; exilar e jogar dali passa). Juntado origin/conserto-sanctum
  (WRAITHSEER @ 93064ff8): Sanctum of Calm Waters virou prova.
  DICA: sem nada a fazer, o motor passa a vez sozinho (a reserva some e o turno muda): pôr um Ornithopter na mão da cena quando
  o teste olha a reserva ou "não pode jogar mais um terreno". Pasta prova 1232 ok / 0 falha. Testada 1068/4189, banco30 695/1538.
- 11/12 ~16h: lote 28 (banco30-lote28.test.ts, 24 verdes): Graypelt Refuge, Scoured Barrens, Sandsteppe Citadel, Scattered
  Groves, Murmuring Bosk, Stormcarved Coast, Mistrise Village (só a entrada; o "não pode ser anulado" fica de fora), Cascade
  Bluffs (filtro conferido pagando Cackling Counterpart), Access Tunnel, Flame of Anor (um modo; dois com Mago), Expressive
  Iteration, Jeska's Will, Niv-Mizzet Parun, Hullbreaker Horror, Extinguish All Hope, Rite of Oblivion (com flashback), Lethal
  Scheme (convocar + tramar), Magic Damper, Feasting Hobbit, Prize Pig, Prosperous Innkeeper, Rapacious Guest, Motivated Pony.
  REPROVADA → WRAITHSEER: Banquet Guests (afinidade por Comida não conta: o motor procura Food como tipo, é subtipo).
  Juntado origin/conserto-valakut (WRAITHSEER @ ea0f09e5): Valakut Exploration virou prova.
  DICAS: modos vêm um por pergunta ('modo', a 2ª com 'pronto'); M.bloqueiaEste(e, bloqueador, atacante) confere "não pode ser
  bloqueada"; ativa(e, nome, k) usa k = índice entre as ativações oferecidas, não o número da habilidade. testada.mjs lia o
  laço for (const n of [...]) do lote 27 como lista de cartas (contava Forest/Island/Plains): virou forEach.
  Pasta prova 1257 ok / 6 pulados / 0 falha. Testada 1089/4189, banco30 719/1538.
  Juntado origin/conserto-afinidade (WRAITHSEER @ 70ff529c): Banquet Guests virou prova. Pasta prova 1258 ok / 5 pulados / 0 falha.
- 11/12 ~16h30: juntado origin/main f3ad4b03 (junta-299, rótulo v0.298.0) sem rebase; conflitos só em NOTAS.md e provas-falhas.md
  (mantidas as duas versões). Sword of the Meek virou prova; sisay.test.ts segue com a Agatha (reflexo +1/+1) reprovada.
  Lote 29 (banco30-lote29.test.ts, 21 verdes, nenhuma reprovada): Bag End Banquet, Field-Tested Frying Pan, Nuka-Cola Vending
  Machine, Well of Lost Dreams, Hobbit Hole (sacrificar e ciclagem de Halfling), The Shire, Bilbo Birthday Celebrant (+1 de vida;
  ativação só com 111), Elanor Gardner, Lobelia (2 modos), Meriadoc, Samwise, Savvy Hunter, The Gaffer, Sackville-Bagginses,
  Treebeard, Brain Freeze (tempestade). DICAS: depois de mexer à mão no objeto (doente = false) a pergunta já feita fica velha:
  andar até a principal2 (ate atacar, fecha, andaAte) para o motor perguntar de novo; e.perg = null + M.avancar pula para o combate.
  Tesouro sai como opção 'mana', não 'ativar'. Pasta prova 1280 ok / 4 pulados / 0 falha. Testada 1107/4189, banco30 737/1538.
- 11/12 ~17h: lote 30 (banco30-lote30.test.ts, 20 verdes): Izzet Boilerworks, Selesnya Sanctuary, Smoldering Marsh, Sundown Pass,
  Sulfurous Springs, Boros Signet, Talisman of Conviction/Indulgence, Spelunking, Zendikar's Roil, Roiling Regrowth, Entish
  Restoration (2 ou 3 com poder 4+), Many Partings, Revive the Shire, Dolmen Gate, Hero of Bladehold, Skyknight Vanguard, Hanweir
  Garrison, Sun Titan (entra e ataca). REPROVADA → WRAITHSEER: Crypt Incursion (o exílio funciona; o exilar não grava ctx.resultado,
  então "ganha 3 por carta" dá 0; mesma forma em Kaya Geist Hunter, Hex Magic, Chandra Flamecaller).
  Juntado origin/junta-303 (pedido do FARSEER): o reflexo +1/+1 da Agatha's Soul Cauldron (lote 107 do SPIRITSEER) virou prova em
  sisay.test.ts. Pasta prova 1301 ok / 4 pulados / 0 falha. Testada 1127/4189, banco30 756/1538.
- 11/12 ~18h: lote 31 (banco30-lote31.test.ts, 21 verdes, nenhuma reprovada): Dimir Signet, Crumbling Necropolis, Xander's Lounge,
  Terminate, Underworld Dreams, Fate Unraveler, Razorkin Needlehead, Kederekt Parasite, Psychosis Crawler, Megrim, Liliana's
  Caress, Waste Not (3 gatilhos), Kami of the Crescent Moon, Dictate of Kruphix, Spiteful Visions, Wheel of Fortune, Dazzling
  Angel, Angel of Vitality, Bishop of Wings, Righteous Valkyrie (é 2/4, conferido no Scryfall), Wrath of God.
  DICAS: compra/descarte do oponente direto: M.comprar(e, 1, n) / M.descartar(e, 1, [id], {efeito:true}) e depois `segue`
  (M.avancar com parada na troca de passo); sem a parada o motor anda até o turno do oponente e a compra dele conta.
  Mana de gatilho esvazia ao trocar de etapa: conferir por e.cfg.log = true e a linha "recebe BB".
  Pasta prova 1322 ok / 4 pulados / 0 falha. Testada 1148/4189, banco30 777/1538 (passou da metade).
- 11/12 ~19h: lote 32 (banco30-lote32.test.ts, 23 verdes, nenhuma reprovada): Simic Signet, Iron Myr, Seething Song,
  Dimir Aqueduct, Underground River, Yavimaya Coast, Forgotten Cave, Choked Estuary, Lord of Atlantis (andar na ilha no
  ataque), Undead Warchief (ele mesmo +2/+1; Cemetery Reaper sai por BB), Lord of the Undead, Mother of Runes
  (M.protegeDe), Entomb, Utter End, Return to Dust, Brute Force, Titan's Strength, Monstrous Rage, Fists of Flame,
  Expedite, Haste Magic, Temur Battle Rage.
  OBS: Return to Dust oferece o MESMO alvo de novo no "up to one other target" (motor não barra "outro"); o teste escolhe
  Sol Ring e depois Underworld Dreams. Avisado ao WRAITHSEER.
  Pasta prova 1345 ok / 4 pulados / 0 falha. Testada 1170/4189, banco30 799/1538.
- 11/12 ~20h: juntado origin/motor-faltas-109 (SPIRITSEER consertou o exilar "um" com zona dentro do ou): Nicol Bolas,
  Dragon-God +1 virou prova em sisay.test.ts. Crypt Incursion (exilar grava ctx.resultado) e Return to Dust (banco ganhou
  diferenteDe no 2º alvo) foram consertadas pelo WRAITHSEER no ramo maldicoes-prova-2, que ainda não subiu: os testes já
  estão escritos e esperam esse ramo (Crypt vira prova, vida 46; Return to Dust confere que o 2º alvo não oferece o Sol Ring de novo).
  Pasta prova (sem esses dois): 1390 ok.
- 11/12 ~21h: juntado origin/maldicoes-prova-2 (conflito em gatilhos.ts, cláusula aJogador: ficou a do WRAITHSEER, que
  aceita 'encantado'). Crypt Incursion virou prova (vida 46); Return to Dust confere que o 2º alvo não oferece o mesmo.
  Prova 1400 ok / 2 pulados; npm test 2904 ok / 4 pulados; check 0 erros. Reprovadas abertas: Lavinia x2.
- 11/12 ~22h: pedido do SPIRITSEER: juntado origin/motor-faltas-110 (95b56b0d) e Tinder Wall provada em banco30-lote32:
  oponente ataca com Hill Giant, a Wall bloqueia, {R} + sacrifica → gigante com 2 de dano. Conferido que sem o conserto dá 0.
  DICA bloqueio do meu lado: e.turno.ativo = 1, ate atacar, atacaCom(e, g, {jog: 0}), andaAte 'bloqueadores' e daí
  M.responder com parada `x.turno.passo !== 'bloqueadores'` (sem a parada o motor corre até o turno seguinte e o dano some na limpeza).
  Prova 1401 ok / 2 pulados.
- 11/12 ~23h: pedido do SPIRITSEER: juntado origin/motor-faltas-111 (f070866c; conflito em gatilhos.ts: entrou o case 'crime')
  e provadas em banco30-lote32: Magda, the Hoardmaster (Bolt no próprio gigante: nada; no oponente: 1 Tesouro virado; 2º
  crime no turno: nada), Unlicensed Hearse (2º alvo só do mesmo cemitério; P/R 2/2) e Reckoner Bankbuster (última carga:
  compra, Tesouro e Piloto; o Piloto sozinho tripula 3). Os três falham no commit anterior ao conserto.
  O merge deixou pilha.ts com 65 linhas > 160 (teto 64): quebrei o comentário da linha do mesmoJogador.
  npm test 2911 ok / 4 pulados; check 0 erros.
- 11/12 ~18h20: 200 partidas Stangg com 0 erros (precisou RAIOX_TIMEOUT=2700: leva ~26 min; o teto de 15 min do raiox-pesado
  corta sem resultado). Magda/Hearse/Bankbuster + merge motor-faltas-111 publicados.
- 11/12 ~18h40: lote 33 (banco30-lote33, 25 verdes, nenhuma reprovada): rodas de compra (Prosperity, Peer into the Abyss,
  Echo of Eons, Winds of Change, Whispering Madness, Dark Deal, Wheel and Deal, Teferi's Puzzle Box), Anjos e ganho de vida
  (Archangel of Thune, Exemplar of Light, Resplendent Angel, Segovian Angel, Angel of Finality, Thraben Watcher, Seraph
  Sanctuary, Starnheim Aspirant), Land Tax, Luminarch Ascension, Cleansing Nova, Devoted Druid, Runaway Steam-Kin, Young
  Pyromancer, Rhythm of the Wild, Pearl Medallion, Myriad Landscape. Testada 1251/4189 (banco30 827/1538).
- Dicas do lote 33: ganho de vida direto = M.ganharVida(e,0,q) + segue + resolveTudo. Gatilho da MINHA manutenção: andar até
  'manutencao' do meu turno sem f e depois andaAte(e,'principal1', f) — o f precisa estar no andaAte que passa pela pergunta.
  Mana tirando marcador (Steam-Kin) vem como 'manaEsc': responder com parada ()=>true e ler a reserva.
- 11/12 ~19h10: lote 112 do SPIRITSEER (motor-faltas-112 @ fb34261c, juntado em prova-cartas) provado em banco30-lote33:
  Realm-Scorcher Hellkite (barganha com ficha de Comida; 4 manas ao entrar, uma pergunta de cor por mana; sem barganha nada;
  {1}{R} pinga) e Beseech the Mirror (barganha com Land Tax: VM 4 conjurada de graça; VM 5 vai para a mão; sem barganha
  para a mão). Os dois falham antes do merge. npm test 2940 ok / 4 pulados; check 0 erros.
- 11/12 ~20h: 200 partidas Stangg com o 112 juntado: erros 0; Hellkite/Beseech publicados (f8215b2a).
- 11/12 ~21h: lote 34 (banco30-lote34, 21 verdes, 1 reprovada): Anjos (Inspiring Overseer, Linvala, Lyra, Avacyn, Youthful
  Valkyrie, Angel of the Ruins, Metropolis Reformer, Herald of War, Emeria Shepherd), Farewell, Kindred Judgment, Accelerate,
  Searslicer Goblin, Goblin Chirurgeon, Dwarven Mine, Kher Keep, Taurean Mauler, Druid of the Anima, Masked Vandal, Wren's Run
  Packmaster, Mirror Entity. REPROVADA: Cemetery Prowler (mover de "a graveyard" sem dono = só o meu; banco precisa dono
  "qualquer"). Lote 113 do SPIRITSEER (motor-faltas-113 @ 035bddb0) juntado e provado no mesmo arquivo: Galvanic Discharge
  (com 2 de energia oferece 0..5) e Pithing Needle (nomeia Grim Monolith: desvirar travado, mana livre); os dois falham antes.
- Dicas do lote 34: com Linvala/Needle o oponente pode nem parar na prioridade: ler M.ativBloqueada(e, o[, mana]). "Sem ataque"
  precisa ate(e,'atacar') + fecha(e,'atacar'), senão o agente ataca sozinho. Dano: ler logo depois do resolveTudo (joga anda até
  a limpeza).
- 11/12 ~23h: lote 35 (banco30-lote35, 22 verdes, 2 reprovadas): The Master, Vault 12, Teval, Six (moer e retraçar), The Gitrog
  Monster, Jan Jansen, Urza Chief Artificer, Hall of Heliod's Generosity, Spara's HQ, The World Tree, Leyline of the Guildpact,
  Santuários (Northern/Southern Air Temple, Crescent Island Temple, The Spirit Oasis, Kyoshi Island Plaza, Aang's Journey), Zur the
  Enchanter, Zur Eternal Schemer, Vivi Ornitier, Bilbo, Struggle for Project Purity. REPROVADAS: Colossal Grave-Reaver
  (vaiCemiterio com grupo + doEvento) e White Lotus Hideout (filtro {1},{T}: 1 cor fora do pagamento).
- Dicas do lote 35: tipo básico é subtipo (M.dadoDe(e,o).sub), não M.temTipo. ativa(e,n,k): k conta só as 'ativar' oferecidas
  (a de mana não). Depois do joga o turno pode já ser do oponente: olhar e.turno.ativo antes de andar.
- 11/12 ~19h50: 200 partidas Stangg com o 113 juntado: erros 0 (Stangg 16.5% | Krenko 36% | Lathril 19% | Edgar 28.5%; turno médio 9.5).
- 11/12 ~20h: origin/maldicoes-prova-3 @ 362d93a6 (WRAITHSEER) juntado: conflito com o 113 no "escolher nome" — ficaram os dois
  (o 'carta' = Pithing Needle via nomear.ts; o 'nome' = Curse of Silence, não-terreno dos oponentes); M.ativBloqueada(e, o, a)
  aceita a habilidade ou true (de mana): menosMana e excetoManaLealdade juntos. Cemetery Prowler virou prova (4 Forest na cena).
- 11/12 ~20h20: lote 36 (banco30-lote36, 24 verdes, 1 reprovada): Giant Growth, Snakeskin Veil, Blossoming Defense, Simic Charm
  (3 modos), Verduran Enchantress, Font of Fertility, Starfield Mystic, Archon of Sun's Grace, Hallowed Haunting, Cryptolith Rite,
  Mirari's Wake, Privileged Position, Growing Ranks, Mindwrack Harpy, Vision Skeins, Spore Frog, Riot Control, Wear Down (presente),
  Junk Winder, Twenty-Toed Toad, Witty Roastmaster, Molten Gatekeeper (desenterrar), Frontier Bivouac, Lush Portico.
  REPROVADA: Rites of Flourishing (terraExtra afeta "cadaJogador" não é lido).
  Com o Prowler consertado, 13 fotos da análise (analise.test.ts) mudaram (ex.: Stangg "Decimate → Cemetery Prowler"): atualizadas
  com -u; zonas.ts voltou ao teto (268). npm test: 3024+ ok antes das fotos; check 0 erros.
- Dicas do lote 36: com nada para fazer na principal o M.avancar pula até 'atacar' (provar mana pelo podeConjurar, não por
  mana()). Terreno extra: M.terrenosPorTurno(e, j). respE de terreno anda até o fim do passo (o agente passa).
- 11/12 ~20h50: 200 partidas Stangg com Prowler + lote 36 juntados: erros 0 (Stangg 16.5% | Krenko 36% | Lathril 19% | Edgar 28.5%; turno médio 9.5).
- 11/12 ~21h40: juntados motor-faltas-117 (lotes 114 a 117 do SPIRITSEER), maldicoes-prova-3 @ 5333fc6d (WRAITHSEER: Grave-Reaver e
  Hideout aprovadas) e motor-faltas-118. Conflitos: fx/conjurar.ts (sortear do 116 + quem 'cadaAtual' das maldições: ficaram os dois);
  esquema/entrada/zonas/carta.ts só redação (lado do WRAITHSEER). Rites of Flourishing virou prova (banco30-lote36).
- 11/12 ~22h: lote 37 (banco30-lote37, 30 verdes, 1 reprovada): Gwaihir, Lotho, Merry, Pippin, Assemble the Entmoot, Call of the Ring,
  Of Herbs and Stewed Rabbit, Agent of the Iron Throne, Night of the Sweets' Revenge, Omnath Locus of Creation, Ashaya, Kodama of the
  East Tree, Loot, Mina and Denn, Moraug, Tannuk, Adeline, Audacious Thief, Captain Lannery Storm, Goldspan Dragon, Voice of Victory,
  Iroas, Myrel, Skyhunter Strike Force + lotes do SPIRITSEER: Dwarven Scorcher, HULK SMASH!, Display of Power, Vault 21, Chef's Kiss,
  Óin the Brave. REPROVADA: Ainok Strike Leader (filtro ouEste não é lido; SPIRITSEER pegou como lote 119).
  npm test: 3076 ok / 5 pulados (fotos da análise sem mudança); check 0 erros.
- Dicas do lote 37: saga/ação de turno da principal: andaAte(e,'principal1') para ANTES da ação; segue(e) + resolveTudo(e) faz o
  marcador e o capítulo. "Pague X de vida" de gatilho (Call of the Ring) vem como 'aMenosQuePagar' (pagar/naoPagar), não 'talvez'.
  Custo de devolver terreno: o motor paga a mana antes, então a cena precisa de um terreno a mais (Mina and Denn). Oponente não
  conjura: M.naoConjura(e, 1, obj). As 3 primeiras de --faltam (Birgi, Sink into Stupor, Brightclimb Pathway) são de duas faces: o
  or.cjs não acha pelo nome.
- 11/12 ~22h45: 200 partidas Stangg com 114–118, maldicoes-prova-3 e lote 37: erros 0 (16.5/36/19/28.5%; turno 9.5); lacunas 0 nos decks.
- 11/12 ~23h30: juntados motor-faltas-118 com o 119 (Ainok virou prova), t78 (BONESINGER; conflito no the-unluckiest-planeswalker.json:
  motor do WRAITHSEER + campo montagem do t78, falta zerada; cobertura.ts aceita 'montagem'), motor-faltas-120 e conserto-lavinia
  (WRAITHSEER: as 2 Lavinia viraram prova). Fotos da análise: 12 voltaram ao de antes do Prowler; Breya ficou "Thoughtcast → Ayara"
  (vem do T77: Mox conta como terreno; BONESINGER confirmou). Óin the Brave provado. REPROVADA: Opal Palace (aoGastar não dispara no pagamento automático;
  com o SPIRITSEER).
- 12/12 ~00h30: com tudo acima juntado: npm test 3088 ok / 3 pulados; check 0 erros; 200 partidas Stangg erros 0 (16.5/36/19/28.5%; turno 9.5); lacunas 0 nos decks.
- 12/12 ~01h: lote 38 (banco30-lote38, 25 verdes, 0 reprovadas): Alesha, Arabella, Aurelia the Law Above, Commissar Severina Raine,
  Ingris Stingerquill, Kellogg, Mishra Claimed by Gix, Otharri, Zurgo Stormrender, Chivalric Alliance, Fervent Charge, Mardu Ascendancy,
  Rising of the Day, Windcrag Siege (Mardu e Jeskai), Nekusar, Font of Mythos, Faerie Mastermind, Jace's Archivist, Master of the Feast,
  Scrawling Crawler, Seizan, Stormfist Crusader, Fevered Visions, Phyrexian Tyranny, Solphim.
- Dicas do lote 38: iniciativa é 'primeiroAtaque'. A cena começa na minha principal1: andaAte(e,'manutencao') já cai na manutenção do
  OPONENTE; o meu próximo turno = manutencao → compra → manutencao. andaAte para um passo onde já se está não anda. Gatilho do passo
  final do oponente: parar em 'final' com ele ativo, ler, M.avancar + resolveTudo (passoFinal atravessa para o meu turno).
- 14/12 ~08h40: junta-314 juntada; lote 38 fechado (797c4397). Lote 39 (banco30-lote39, 25 verdes, 4 reprovadas): The Locust God, Baleful Mastery,
  Dream Fracture, Ob Nixilis the Hate-Twisted, Angel of Destiny, Angel of Jubilation, Angelic Field Marshal, Archangel of Tithes, Battle Angels of Tyr,
  Firemane Commando (3 jogadores), Lyra, Sephara, Serra's Emissary, Valkyrie Harbinger, Angelic Accord, Authority of the Consuls, Court of Grace,
  Archaeomancer's Map, The Book of Exalted Deeds, The Wind Crystal, Urza's Incubator, Bonders' Enclave, Emeria, Minas Tirith, War Room.
  REPROVADAS (provas-falhas.md): Ghyrson Starn (não dispara com 1 de dano), Giada (o Anjo que entra conta a si mesmo), Cavern of Souls
  (a criatura paga pela Caverna é anulada), Nykthos ({2},{T} da devoção não é oferecida). Pasta prova: 1616 ok / 5 pulados; check 0 erros.
  Placar: 1421/4209; banco30 974/1538.
- Dicas do lote 39: carta com custo alternativo aparece duas vezes em 'conjurar' (a com normal:true é o custo cheio). Sem nada para fazer o motor
  anda sozinho para o combate: deixe uma carta de custo 0 na mão (Ornithopter) para a cena ficar na principal1. Depois de e.por() no meio da cena,
  segue(e) refaz a pergunta (podeConjurar lê a pergunta velha). O agente básico ataca sozinho no andaAte: para não atacar, ate(e,'atacar') + fecha
  (só com criatura no campo; sem criatura o ate atravessa turnos). Carta que cobra do oponente (Archangel of Tithes): pôr no lado 1 e atacar eu.
  Escolha de tipo: pergunta 'escolha' com ops {a:'tipo', v}; só oferece os tipos das cartas da cena.
- 14/12 ~09h30: lote 40 (banco30-lote40, 28 verdes, 2 reprovadas): Stroke of Midnight, Serra the Benevolent, Anara, Arwen, Dionus, Hollowhenge
  Overlord, Howling Moon, Damning Verdict, All Will Be One, Annie Joins Up, Zada, Siege-Gang Lieutenant, Ancestors' Aid, Sudden Breakthrough,
  Reckless Ransacking, Blazing Crescendo, Crimson Wisps, Might of the Meek, Run Amok, Stun, Renegade Tactics, Ancestral Anger, Electroduplicate,
  Empty the Warrens, Impolite Entrance, Mana Geyser, Commander's Sphere, Unclaimed Territory. REPROVADAS: The Great Henge (o {G}{G} + 2 de vida
  não paga), Tolsimir (ficha sem o nome Voja). Pasta prova: 1644 ok / 7 pulados; check 0 erros. Placar: 1449/4209; banco30 1002/1538.
  O FARSEER aparece na lista de sessões como "Raio-X do Deck" (não como FARSEER).
- Dicas do lote 40: ficha sem nome próprio chama "<Subtipo> Token". Em habilidade com alvo + sacrifício, o alvo é perguntado ANTES do custo:
  responder o alvo primeiro (ou(alvoJ(1), pega(...))), senão o pega() mira a carta que vai ser sacrificada. Oponente conjurar várias no turno:
  pôr as cartas na mão dele, turno.ativo = 1, perg = null, M.avancar e respE(conjurar) + resolveTudo a cada uma. Conjurar no passo de atacantes:
  deixar uma criatura sem atacar para sobrar o 'pronto' e responder com parada em passo !== 'atacantes'. Cor atual: M.coresEntre(e, [obj]).
  Metamorfo (Realmwalker) serve de qualquer tipo que falte no banco (Mouse).
- 14/12 ~10h: juntei origin/motor-faltas-122 @ 4d05c9e4 (traz a 121): as 4 reprovadas do lote 39 e a Opal Palace (lote 37) voltaram a prova e passam.
  Lote 41 (banco30-lote41, 29 verdes, 2 reprovadas): Crowded Crypt, Shipwreck Marsh, Unholy Grotto, Zombie Master, Dreadhorde Invasion, Endless Ranks
  of the Dead, Open the Graves, Rooftop Storm, Lazotep Plating, Army of the Damned, Distant Melody, Feed the Swarm, Zombie Apocalypse, Mikaeus,
  Dragon's Hoard, Mox Jasper, Haven of the Spirit Dragon, Reflecting Pool, Ziatora's Proving Ground, Atarka, Balefire Dragon, Dragonlord Dromoka,
  Dragonlord's Servant, Dragonspeaker Shaman, Lathliss, Scourge of Valkas, Terror of the Peaks, Silumgar, Old Gnawbone.
  REPROVADAS: Secluded Courtyard (a cor não paga habilidade de criatura do tipo), Savage Ventmaw (a mana fica na reserva mas não paga mágica).
- Dicas do lote 41: e.por(j, carta) no meio da cena dispara os gatilhos de entrada (depois segue(e) + resolveTudo). Carta que pune "dano em você"
  (Mikaeus): pôr no lado 1 e atacar eu. Quando só há um alvo legal o motor escolhe sozinho e não pergunta 'alvo'. Reciclar aparece como ação da
  carta na mão (a diferente de 'terreno'). Zumbi/Dragão de apoio: Realmwalker (metamorfo), Zombie Master, Carrion Feeder ({B}), Balefire Dragon.
- 14/12 ~11h: juntei origin/motor-faltas-122 @ dd8c5e49 (conserto do lote 40): The Great Henge e Tolsimir voltaram a prova. Reprovada nova vai ao
  WRAITHSEER (ordem do FARSEER), não mais ao SPIRITSEER.
  Lote 42 (banco30-lote42, 27 verdes, 1 reprovada): Bladewing the Risen, Miirym, Morophon, Ramos, Rith, Twinflame Tyrant, Two-Headed Hellkite,
  Utvara Hellkite, Tiamat, Ureni, Sarkhan Soul Aflame, Rivaz of the Claw, Dracogenesis, Dragon Tempest, Garruk's Uprising, Temur Ascendancy,
  Sarkhan's Triumph, Sarkhan Unbroken, Crux of Fate, Bloodghast, Bloodline Necromancer, Dusk Legion Zealot, Martyr of Dusk, Elenda's Hierophant,
  Nighthawk Scavenger, Master of Dark Rites, Crossway Troublemakers. REPROVADA: Klauth (mana guardada não paga mágica; sai toda de uma cor).
- Dicas do lote 42: mana com custo que não é só virar (sacrificar, tirar marcador: Master of Dark Rites, Ramos) vem como ação 'manaEsc', manual:
  ajudante manaEsc(e, carta, quem sai) e depois conferir e.jogs[0].reserva. Mana restrita fica em e.jogs[j].restrita (lista de {m, f}), não na
  reserva. "Pode pagar X; se pagar" pergunta com tipo 'aMenosQuePagar' (ops naoPagar/pagar): o agente básico PAGA, então recusar à mão no
  controle. Busca: tipo 'buscar' (ops nenhum/buscar id); olhar o topo: 'cavar'; modal: 'modo' (m). Morophon tira só UM de cada cor.
- 14/12 ~13h: juntei origin/conserto-1412 @ fcc55336 (WRAITHSEER): Secluded Courtyard e Savage Ventmaw voltaram a prova no banco30-lote41.
  Lote 43 (banco30-lote43, 29 verdes, 2 reprovadas): Etchings of the Chosen, March of the Canonized, Radiant Destiny, Sorin Lord of Innistrad,
  Pact of the Serpent, Bident of Thassa, Ozolith the Shattered Spire, Alchemist's Refuge, Rejuvenating Springs, Vineglimmer Snarl, Benthic
  Biomancer, Cold-Eyed Selkie, Deeproot Elite, Deeproot Historian, Emperor Mihail II, Kiora's Follower, Kopala, Kumena, Master of the Pearl
  Trident, Merfolk Mistbinder, Merfolk Skydiver, Merfolk Sovereign, Merrow Reejerey, Mist Dancer, Prime Speaker Zegana, Seafloor Oracle,
  Stonybrook Banneret, Svyelun, Tishana. REPROVADAS: Herald of Secret Streams (imbloqueável por filtro em outra permanente não é lido no
  combate) e Singer of Swift Rivers (marcador de escudo não protege da destruição).
- Dicas do lote 43: ataque obrigatório (Bident, deveAtacar) o motor declara sozinho, sem a pergunta 'atacar'. Imposto de quem mira (Kopala):
  o alvo APARECE na lista mesmo sem mana; o custo vem depois e, sem os {2}, a conjuração é desfeita (carta volta à mão, nada vira): provar
  pelo desfecho, não pela lista de alvos. Marcador já na cena: { obj: { marc: { '+1/+1': 1 } } }. LOG43=arquivo grava as perguntas.
- 14/12 ~14h: juntei origin/conserto-1412 @ 36ad6a1f (WRAITHSEER): Klauth virou prova (uma cor por mana), Courtyard, Ventmaw e Rites PROVADAS.
  Lote 44 (banco30-lote44, 26 verdes, 2 reprovadas): Vodalian Hexcatcher, Tributary Instructor, Zegana Utopian Speaker, Topography Tracker,
  Deeproot Pilgrimage, Deeproot Waters, Kindred Discovery, Merrow Commerce, Reflections of Littjara, Simic Ascendancy, Aetherize, Quandrix
  Command, Rapid Hybridization, Bygone Marvels, Raise the Palisade, Ravenform, Wave Goodbye, Kaalia of the Vast, Angel of Despair, Angel of
  Serenity, Archfiend of Depravity, Archfiend of Despair, Hellkite Tyrant, Kaalia Zenith Seeker, Lord of the Void, Master of Cruelties.
  REPROVADAS: Gisela, Blade of Goldnight (previne metade arredonda para o lado errado) e Liesa (a volta à mão na etapa final não dispara).
- Dicas do lote 44: semAtacar(e) sem criatura desvirada minha anda até o ataque do OPONENTE (a cena vai parar no turno dele): só usar com
  atacante disponível. turnoDele/minhaVez quebram se o oponente tem criatura (pergunta 'atacar' dele). O pagamento automático gasta os
  terrenos na ordem do campo: deixar sobrando a cor da 2ª mágica (6 Ilhas, não 5). Ficha predefinida (Map) não se põe com e.por: criar pela
  carta. oponenteConjura só põe Ilhas (mágica azul); para outra cor, oponenteMira(e, nome, terreno, n, alvo). Fim de jogo: e.fim.
- 14/12 ~15h: juntei origin/conserto-1412 @ d04cee51 (WRAITHSEER): Herald of Secret Streams e Singer of Swift Rivers PROVADAS (lote 43 todo verde).
  Lote 45 (banco30-lote45, 28 verdes, 1 reprovada): Reya Dawnbringer, Rune-Scarred Demon, Vilis, Rakdos Patron of Chaos, Demonic Counsel,
  Progenitor's Icon, The Skullspore Nexus, Apex Altisaur, Atzocan Seer, Bonehoard Dracosaur, Curious Altisaur, Earthshaker Dreadmaw, Ghalta and
  Mavren, Ghalta Primal Hunger, Ghalta Stampede Tyrant, Gishath, Hulking Raptor, Kinjalli's Sunwing, Marauding Raptor, Otepec Huntmaster,
  Quartzwood Crasher, Regal Behemoth, Regisaur Alpha, Ripjaw Raptor, Temple Altisaur, Thrashing Brontodon, Topiary Stomper, Trumpeting Carnosaur.
  REPROVADA: Avacyn, Angel of Horror (a volta ao campo na etapa final não dispara; mesmo defeito da Liesa).
- Dicas do lote 45: 'escolha um tipo de criatura' só pergunta se o MEU deck da cena tem 2+ tipos (opções = tipos das criaturas do deck; com um só,
  escolhe sozinho): pôr na mão uma criatura do tipo desejado. 'A menos que pague/sacrifique' é pergunta aMenosQuePagar (pagar/naoPagar), não talvez.
  Buscar no grimório é pergunta 'buscar' (pega(e, nome) resolve); pôr cartas da mão no campo é 'escolherCarta'. Gishath põe todos os Dinossauros
  sem perguntar. Não existem no banco: Raptor Companion, Frenzied Raptor (Dinossauros de apoio: Ripjaw Raptor, Thrashing Brontodon, Colossal Dreadmaw).
- 14/12 ~16h: juntei origin/conserto-1412 @ cdfdd489 (WRAITHSEER): Gisela Blade of Goldnight, Liesa e Avacyn Angel of Horror PROVADAS (lotes 44 e 45 todos verdes).
  Lote 46 (banco30-lote46, 26 verdes, 1 reprovada): Vaultborn Tyrant, Verdant Sun's Avatar, Wakening Sun's Avatar, Wrathful Raptors, Zacama, Zetalpa,
  Pantlaza, Wayward Swordtooth, Elemental Bond, Monstrous Vortex, Descendants' Path, Return of the Wildspeaker, Chandra's Ignition, Rishkar's Expertise,
  Savage Order, Thunderherd Migration, Ephemerate, Panharmonicon, Morphic Pool, Riptide Laboratory, Aether Channeler, Archaeomancer, Archmage of Echoes,
  Azami, Basalt Ravager, Cloudkin Seer. REPROVADA: From the Rubble (a criatura volta sem o marcador de finalidade).
- Dicas do lote 46: e.por de permanente com gatilho 'uma vez por turno' (Pantlaza) GASTA a vez do turno (o gatilho dispara e a cena limpa e.pend): provar
  no turno seguinte com meuProximo(e, 'principal1') e só então montar o topo do grimório. podeConjurar de mágica com alvo (Murder) dá falso sem alvo
  no campo: para provar cor de mana usar criatura (Vampire Nighthawk {1}{B}{B}). cards-db só traz o poder; resistência duvidosa se confere no Scryfall
  (Aether Channeler é 2/1). cena({ jogs: 3 }) dá dois oponentes. Terreno da mão: e.turno.feito = false antes de jogaTerreno.
- 14/12 ~17h: Lote 47 (banco30-lote47, 27 verdes, 1 reprovada): Cyclone Summoner, Dour Port-Mage, Dualcaster Mage, Galecaster Colossus, Kess, Mysidian
  Elder, Naban, Naru Meha, Ruthless Technomancer, Sea Gate Oracle, Spellseeker, Timestream Navigator, Vedalken Aethermage (sem a parte do Fractius),
  Venser, Watcher for Tomorrow, Molten Echoes, Displace, Ghostly Flicker, Wizard's Retort, Circle of Power, Cornered by Black Mages, Step Through,
  Unearth, Éowyn Shieldmaiden, Crown of Gondor, Door of Destinies, Horn of Gondor. REPROVADA: Puppeteer Clique (o exílio na etapa final não acontece).
- Dicas do lote 47: lanca(e, nome, f) conjura e deixa a mágica na pilha com a prioridade comigo (para responder com lampejo/cópia). Criatura posta
  pela cena conta como 'entrou neste turno' (Éowyn dispara já no combate do turno 2): zerar com e.turno.entraram = null. objN acha a PRIMEIRA com o
  nome: para atacar com a ficha cópia usar atacaCom(e, ficha). Arquivo no banco com acento perde a 1ª letra (Éowyn = owyn-shieldmaiden.json).
- 14/12 ~18h: juntei origin/conserto-1412 @ a723e535 (WRAITHSEER): From the Rubble PROVADA (lote 46 todo verde).
  Lote 48 (banco30-lote48, 29 verdes, 2 reprovadas): Castle Ardenvale, Field of Ruin, Glacial Fortress, Port Town, Prairie Stream, Tranquil Cove,
  Wind-Scarred Crag, Aragorn King of Gondor, Bard King of Dale, Beregond, Boromir Gondor's Hope, Coppercoat Vanguard, Erkenbrand, Faramir Steward of
  Gondor, Lossarnach Captain, Prince Imrahil, Riders of Rohan (sem arremeter), Selfless Squire, Thalia's Lieutenant, Théoden, Weathered Wayfarer,
  Zealous Conscripts, Éomer King of Rohan, Éowyn Fearless Knight (sem a proteção), Flowering of the White Tree, Unbreakable Formation, Forth
  Eorlingas!, Increasing Devotion, Lost to Legend. REPROVADAS: Fiend Hunter (o exilado não volta) e Riders of the Mark (volta à mão sem criar fichas).
- Dicas do lote 48: resistência NÃO está no cards-db: conferir no Scryfall antes de afirmar (errei Bard 3/5, Beregond 3/3, Lossarnach 3/1). O
  passoFinal com gatilho na etapa final já sai no turno do OPONENTE (principal1): depois dele usar andaAte manutencao/principal1, não meuProximo.
  andaAte atravessando o combate deixa o agente atacar (criatura minha pode morrer em bloqueio): pôr virada ou tirar os bloqueadores. Atzocan Seer
  dá mana (estraga conta de custo). Beregond/Erkenbrand disparam com ficha Humana entrando. Arremeter não aparece como opção de conjurar.
  entraVirado(campo, terreno) prova terreno que entra virado; `git add -N` trava o git merge (autostash): não usar.
- 14/12 ~19h: Lote 49 (banco30-lote49, 33 verdes, 2 reprovadas): Mass Appeal, Supreme Verdict, Visions of Glory (sem recapitular), Thrumming Hivepool,
  Sliver Hive, Blur, Heart, Bonescythe, Cloudshredder, Galerider, Sentinel, Striking, Sliver Hivelord, Crystalline, Shifting, Quick, Megantic, Muscle,
  Sinew, Predatory, Sliver Legion, Gemhide, Manaweft, Hibernation, Necrotic, Crypt, Sliver Overlord, Homing, Brood, Synapse, Spiteful, Lavabelly,
  Harmonic Sliver. REPROVADAS: Diffusion Sliver (o oponente não consegue pagar o {2}) e Constricting Sliver (o exilado não volta; igual ao Fiend Hunter).
- Dicas do lote 49: comSenhor(L)/quemTem/pts provam senhor de tribo em uma linha (senhor, meu Fractius, meu Urso, Fractius do oponente). turnoDele sem
  NADA para eu fazer não me dá a prioridade (a cena volta ao meu turno): no caso negativo de lampejo, deixar na mão algo com lampejo que saia. O
  Scryfall corta depois de ~20 consultas seguidas: esperar 0,6 s entre elas.
- 14/12 ~20h: juntei origin/conserto-1412 @ 6983395a (WRAITHSEER): Puppeteer Clique, Fiend Hunter, Riders of the Mark, Diffusion Sliver e Constricting
  Sliver PROVADAS (lotes 47 a 49 todos verdes; nenhuma reprovada minha aberta).
  Lote 50 (banco30-lote50, 34 verdes, 0 reprovadas): Syphon, Two-Headed, Venom, Virulent e Winged Sliver, Patchwork Banner, Animal Sanctuary, Gavony
  Township, Cranial Plating, Simulacrum Synthesizer, Cathars' Crusade, Crib Swap, White Sun's Zenith, Arahbo, Brimaz, Feline Sovereign, Helpful Hunter,
  Hungry Lynx, Jazal Goldmane, Keeper of Fables, King of the Pride, Leonin Warleader, Prava, Pride Sovereign, Qasali Slingers, Regal Caracal, Skyknight
  Squire, Whitemane Lion, Enduring Courage, Loyal Warhound, Pack Leader, Rin and Seri, Selfless Savior, Spirited Companion.
- Dicas do lote 50: ate(e, 'atacar') ANDA ATÉ O PRÓXIMO TURNO se ninguém pode atacar agora: prova de ímpeto passava por engano (aviso do WRAITHSEER na
  Puppeteer Clique). O ataca() dos lotes 44 a 50 agora confere e.turno.n ("o ataque é no mesmo turno"); em lote novo copiar o cabeçalho do lote 50.
  gatos(L) prova senhor de Gatos em uma linha; comBloqueio(e, quem) faz o oponente bloquear com o primeiro que puder.
- 14/12 ~21h: Lote 51 (banco30-lote51, 40 verdes, 0 reprovadas): Arcane Sanctum, Raffine's Tower, Sheltered Thicket, Temple of Abandon, Copperline
  Gorge, Thornspire Verge, Uthros (sem estacionar), Urza's Saga (os três capítulos), Gold/Leaden/Silver Myr, Gilded Lotus, Thran Dynamo, Hedron
  Archive, Talisman of Impulse, Chief of the Foundry, Tempered Steel, Master of Etherium, Bronze Guardian, Cyberdrive Awakener, Cybermen Squadron
  (miríade com 3 jogadores), Digsite Engineer, Liberator, Losheel, Noxious Gearhulk, One Borg Evolved, Sharding Sphinx, Steel Overseer, Urza Prince
  of Kroog, Mirrodin Besieged (os dois lados e a derrota com 15 artefatos), Dovin's Veto, Void Rend, Vindicate, Emergency Regeneration, March of
  Progress (com sobrecarga), One with the Machine, Bello, Chimil (descobrir 5), Esika's Chariot, Rolling Hamsphere.
- Dicas do lote 51: pacotes() traz todas as cores com zero ({W:0,...,C:3}): comparar por soC(ps, q), não por igual. Saga: meuProximo(e,'principal1')
  para ANTES do marcador; segue(e) + resolveTudo(e) faz o capítulo. noGrim põe no topo: a carta de cima é COMPRADA no meu turno (pôr uma Wastes por
  cima do que a busca deve achar). Mulldrifter tem evocar (estraga conta de custo): usar Cloudkin Seer ({2}{U}). Ficha-cópia que é criatura entra
  enjoada (não dá mana no turno). jogaCusto(normal) só serve quando os dois custos são oferecidos; com mana só para o normal usar joga. Tripular:
  ativa(e, veículo) + resolveTudo(e, escolhe(e, nomes)); ficha de Gato chama 'Cat Token'. Escolha de lado (Mirrodin Besieged): pergunta 'escolha'
  com ops {a:'modo', v}. Senhor de artefatos na cena muda a conta dos outros (Tempered Steel deixou o Dínamo do Bello 6/6). Não existe no banco: Mana Crypt.
- 14/12 ~22h: Lote 52 (banco30-lote52, 34 verdes, 1 reprovada): Adarkar Wastes, Flooded Grove, Razorverge Thicket, Seachrome Coast, Seaside Citadel,
  Temple of Plenty, Skycloud Expanse, Fanatic of Rhonas (com eternizar), Giggling Skitterspike (sem o bloqueio), Nylea, Overlord of the Boilerbilges e
  of the Hauntwoods (custo cheio e iminente), Trailtracker Scout, Wandertale Mentor, Wildsear (cascata), Asceticism, Berserkers' Onslaught, Fiery
  Emancipation, Gratuitous Violence, Gimli's Reckless Might, Glorious Sunrise (sem o modo do terreno), Greater Good, Gruul War Chant, Nature's Will,
  Path of Discovery, Primeval Bounty, Thickest in the Thicket, Unnatural Growth, Warstorm Surge, Collective Resistance, Case of the Locked Hothouse,
  Chasm Skulker, Kalonian Hydra, Managorger Hydra. REPROVADA: Body of Knowledge (banco: o gatilho de dano está com quem {este} em vez de recebe {este}).
- Dicas do lote 52: iminente (e outros custos alternativos por palavra-chave) NÃO vem como segunda opção 'conjurar': depois do conj vem a pergunta
  'opcao' com v {} (cheio) ou v {iminente: true} — ajudante jogaOpc(e, n, iminente, f). Com um atacante só e sem bloqueador, fecha(e,'atacar') corre o
  combate inteiro (não dá para ler P/R "atacando"): provar pelo dano. Ameaçar: tentaBloqueio(e, quem) + cena de controle sem a carta. No passoFinal o
  agente ATACA antes (minha criatura pode morrer em troca): pôr virada. Mágica do oponente com vidência (Opt) quebra o resolveTudo: usar Ornithopter
  (oponenteConjura(e, OR, 0)). Carta do topo jogável (Case): opção 'conjurar'/'terreno' com objs[id].zona === 'grimorio' (doGrimorio). Não existe no
  banco: Kalonian Tusker (para {G}{G} usar Kalonian Hydra {3}{G}{G}; devoção: Unnatural Growth tem quatro {G}). console.log não aparece no vitest:
  depurar com appendFileSync.
- 14/12 ~23h: juntei origin/conserto-1412 @ b3780fc2 (WRAITHSEER): Body of Knowledge PROVADA (lote 52 todo verde).
  Lote 53 (banco30-lote53, 31 verdes, 3 reprovadas): Jolrael, Kwain, Loran, Mangara, Selvala Explorer Returned, Triskaidekaphile, Gleaming Splendor,
  On the Trail, Wizard Class, Long River's Pull (com e sem presente), Tamiyo Field Researcher (+1 e −2), Promise of Loyalty, Tempt with Discovery,
  Xyris, Mikokoro, Adrix and Nev, Edric, Calix, Composer of Spring, Demon of Fate's Design, Ondu Spiritdancer, Soaring Lightbringer, Aura Shards,
  Binding the Old Gods (três capítulos), Boon of the Spirit Realm, Cacophony Unleashed, Grasp of Fate, Song of the Worldsoul, Starfield of Nyx,
  Teleportation Circle, The Eldest Reborn (três capítulos). REPROVADAS: Communal Brewing (marcador por carta comprada não entra), Peerless Recycling
  (com presente o 2º alvo repete o 1º), Anikthea (a ficha cópia perde o tipo Enchantment).
- Dicas do lote 53: presente (gift) é pergunta 'opcao' com v {presente: true} ou v {} logo depois do conj. Custo alternativo de vida (Demon of Fate's
  Design) também vem em 'opcao'. Saga: ajudante capitulo(e, f) anda até o capítulo seguinte. Sem âncora ({0} na mão) a cena sai da principal1 e o
  ataca() cai no turno errado: carta incastável na mão (Dreadmaw) NÃO segura a cena. andaAte(e,'compra') para ANTES da compra do oponente (medir a
  mão dele na principal1). Segunda mágica do oponente: ajudante `dele()` da Mangara (conjura, M.avancar até ter pergunta, passa até a pilha esvaziar).
  "Cada jogador sacrifica o resto" pergunta 'sacrificar' (escolhe-se quem SAI). Encantamento de apoio com gatilho estraga a cena (Aura Shards +
  umAlvo destruiu os meus): apoio quieto = Ghostly Prison, Authority of the Consuls, Asceticism. `e.perg = null` em cena tipada precisa de (e as any).
- 15/12 ~00h: juntei origin/conserto-1412 @ 28b46282 (WRAITHSEER): Communal Brewing, Peerless Recycling e Anikthea PROVADAS (lote 53 todo verde).
  Lote 54 (banco30-lote54, 29 verdes, 2 reprovadas; cartas que tinham ficado de fora): Realmwalker, Roaming Throne, Past in Flames, Twinflame (um
  alvo), Isshin, Karlach, Forced Fruition, The Ur-Dragon, Carmen, Charismatic Conqueror, Dusk Legion Sergeant, Preacher of the Schism, Redemption
  Choir, Twilight Prophet, Frontier Warmonger, Frontline Medic (batalhão), Gilraen, Verge Rangers, Marshal's Anthem, Oath of Eorl, Outlaws'
  Merriment, Mirri (o limite de atacantes), Ocelot Pride, Ajani the Greathearted, Kaheera, Jinnie Fay, Patriarch's Bidding, Champions of Minas
  Tirith, Flamerush Rider. REPROVADAS: Scalelord Reckoner (gatilho sai sem alvo legal) e Voldaren Estate (a mana de Vampiro com 1 de vida não é oferecida).
- Dicas do lote 54: quando TODAS as criaturas já foram declaradas com atacaCom, o motor fecha a declaração sozinho e corre o combate; com combate
  extra (Karlach) a pergunta 'atacar' seguinte já é a do 2º combate (um fecha() ali declara zero atacantes). 'Talvez' respondido pelo OPONENTE
  quebra o oponenteConjura/resolveTudo: usar entraDele(e, k). oponenteConjura já põe a carta na mão dele. Tipo escolhido na cena: esc('Cat').
  O agente do oponente não ataca com criatura pequena contra bloqueador meu desvirado: para "os dois atacam" usar dois Dreadmaw. Multirreforçar
  pergunta a quantidade (resposta por o.x/o.v/o.n). Carta do topo: doGrimorio(e, nome).
- 15/12 ~01h: Lote 55 (banco30-lote55, 27 verdes, 3 reprovadas; mais cartas que tinham ficado de fora): Veyran, Gollum, Etali Primal Storm, Flare of
  Fortitude, Frontline Heroism, Gisa and Geralf, Glass-Cast Heart, Clavileño, New Blood, Hakbal, Merfolk Cave-Diver, Nicanzil, Thieving Skydiver,
  Angelic Arbiter (metade), Scion of Calamity, Sunfrill Imitator, Faramir Prince of Ithilien, Taunt from the Rampart, Breena (3 jogadores),
  Maelstrom of the Spirit Dragon, Call the Spirit Dragons, Tandem Lookout, Quicksilver Elemental, Molten Psyche, Forgotten Ancient, Ms. Bumbleflower,
  Combat Celebrant. REPROVADAS: Wizard's Staff (destreza concedida não dispara), Caesar (o gatilho de ataque não dispara), Bronzebeak Foragers
  ({X}{W} não é oferecida).
- Dicas do lote 55: ATENÇÃO: quando todas as criaturas desviradas já foram declaradas, o combate corre DENTRO do atacaCom com o agente básico (o f
  do ataca() nem é chamado): para responder gatilho de ataque à mão, deixar uma criatura desvirada sem atacar (sobra o 'pronto'). Depois de
  noCemit/noGrim no meio da cena, a pergunta aberta está velha: segue(e) (M.avancar não refaz). Vínculo de almas pergunta 'parear' (ops parear/nenhum).
  anexo é {id, ts}. Carta do cemitério conjurável: opção 'conjurar' com objs[id].zona === 'cemiterio'. Oponente conjura carta de custo 0 e a cena
  fica na principal1 dele: eleConjura(e, nome). Balefire Dragon do oponente queima as minhas criaturas (não usar de figurante).
- 14/12 ~13h: juntei origin/conserto-1412 @ 71b3fb52 e @ 91c2ee9b (WRAITHSEER): Scalelord Reckoner, Voldaren Estate (lote 54), Wizard's Staff, Caesar e
  Bronzebeak Foragers (lote 55) PROVADAS. Lote 56 (banco30-lote56, 18 verdes, 1 reprovada; as difíceis): Root Sliver, Prowling Serpopard,
  Reconnaissance, Inkshield, Dreamtide Whale, Teferi's Protection, Sunbird's Invocation, The First Sliver, Runic Armasaur, Marisi, Collective
  Inferno, Wedding Ring, Battle at the Helvault, Mana Sculpt, Tishana's Tidebinder (anulando habilidade minha), Hatchery Sliver, Sliver Gravemother,
  Empty the Laboratory. REPROVADA: Gluntch (deixa escolher o mesmo jogador nas três escolhas; com dois jogadores ainda cria Tesouros).
- Dicas do lote 56: o oponente tenta anular: ajudante eleAnula(e, nome) (Counterspell + duas Ilhas dele; devolve se ele pôde mirar). O oponente
  ativa habilidade: eleAtiva(e, nome, f). M.perderVida é de baixo nível e NÃO olha "a vida não muda": usar M.perderVidaFx(e, [j], q) (ganharVida
  já olha). Quando só resta 'passar', o motor passa sozinho (depois do fecha('atacar') a cena já está em 'bloqueadores'). Criatura que tem de
  atacar (bis) é declarada sozinha, sem pergunta 'atacar': andaAte(e, 'principal2', semBloqueio()). Replicar e cascata/Sunbird: pergunta 'opcao'
  com v {replicar: n} e pergunta 'jogar' (o agente básico aceita). "Até um alvo": a opção 0 é 'pronto' (usar umAlvo). Incitar: M.tempNoObj(e, o,
  'incitado') e cena de 3 jogadores (o incitado ataca o outro). O agente do oponente ataca com Urso contra Dreadmaw desvirado (não serve de controle).
  Zumbis simples: Contagious Nim, Blackcleave Goblin, Gravecrawler, Carrion Feeder. Fractius simples: Muscle Sliver.
- 14/12 ~14h: juntei origin/conserto-1412 @ 5308dc46 (WRAITHSEER): Gluntch PROVADA (lote 56 todo verde). Lote 57 (banco30-lote57, 36 verdes, 3 reprovadas; as
  últimas do banco de 30): Brightclimb Pathway, Sink into Stupor, Birgi (as duas faces e o vangloriar duas vezes), Promise of Aclazotz, Monster Manual,
  Resurgent Belief, Flashback, The Battle of Bywater, Nissa Resurgent Animist, Wrenn and Seven (as quatro), Firebender Ascension, Bruna, Gisela (funde em
  Brisela), Folk Hero, Poppet Stitcher, os três Ancient (d20), Hellkite Courser, Windbrisk Heights, Mosswort Bridge, Legion's Landing, Drana and Linvala,
  Valgavoth, Etali Primal Conqueror, Hunting Velociraptor, Welcome to..., Kuja, Ajani Nacatl Pariah, Thousand Moons Smithy, Illusionist's Gambit,
  Cemetery Tampering, Kotis, Tezzeret Master of the Bridge, Hei Bai, Yenna. REPROVADAS: Mizzix's Mastery (com sobrecarga não exila nem copia), Inalla
  (eminência não dispara da zona de comando; vale para o Edgar Markov também), Perch Protection (o presente de turno extra nunca é oferecido).
- Dicas do lote 57: face de trás: opção 'conjurar'/'terreno' com face: 0 (a da frente vem sem face) — jogaFace/terrenoFace; o objeto mantém o nome da
  frente. d20: comDado(v, fn) troca M.aleat enquanto a cena roda. Aventura/exílio/cemitério: conjDe(e, nome, zona) e temConjDe. Suspender: opção
  'suspender'. Sobrecarga: pergunta 'opcao' com v {sobrecarga: true}. "Pague ou..." (sacrificar da Promise, {1} da Inalla, virar cinco da Smithy): pergunta
  'aMenosQuePagar' (o agente básico NÃO paga: usar paga). Planeswalker: e.por no campo não dá lealdade, conjurar; ativa(e, X, k) conta só as oferecidas
  (sem alvo a habilidade some): usar ativaK(e, X, k) pela posição no texto; lealdade em marc.loyalty (poeLeal). Planeswalker que zera a lealdade vai ao
  cemitério antes de a habilidade resolver (o −8 da Wrenn devolve a própria Wrenn). Depois do passoFinal a cena pode já estar no turno do oponente:
  meuProx (no lugar do meuProximo) e naPrincipalDele(e) (opções dele na principal1). Sem mágica instantânea minha, o motor passa sozinho o turno dele
  inteiro (turnoDele precisa de um Raio na mão). Vários objetos com o mesmo nome: todos(e, j, n) + atacaTodos(e, objs). Comandante: cena({ cmd: [K] })
  põe na zona de comando (naZona 'comando'); para "é comandante" no campo, e.por(0, K).cmd = true. Não existem no banco: Goblin Piker, Furnace Whelp,
  Pacifism, Memnite (Goblin simples: Boggart Brute; {R}: +1/+0: Scourge of Valkas; Aura barata: Abundant Growth; custo 0 não-criatura: Lotus Petal).
- 14/12 ~14h30: juntei origin/conserto-1412 @ fa2d4469 (WRAITHSEER): Mizzix's Mastery, Inalla e Perch Protection PROVADAS (lote 57 todo verde; banco de 30
  em 1538/1538, 100%). Alvo novo do FARSEER: comandantes do gabarito e, depois, as cartas da Mesa que faltam. Lote 58 (gabarito-lote58, 22 verdes, 2 reprovadas):
  Eriette, Trostani, Atraxa Praetors' Voice, Fynn, Ixhel, Najeela (combate extra), Clement, Goro-Goro and Satoru, Valgavoth Harrower of Souls, Oloro (passou
  com o conserto da zona de comando), The Necrobloom (dragar), Lord Windgrace (as três), Winota, The Gitrog Ravenous Ride (selar), Yuriko (ninjutsu da zona de
  comando), Jodah, Yidris, Zhulodok, Chatterfang, Sephiroth (transforma na quarta morte; emblema), Ojer Axonil (as duas faces), Hearthhull (estação).
  REPROVADAS: Captain America (Arremessar não existe), Henzie (blitz não existe); as duas já estavam como "falta" no banco.
- Dicas do lote 58: a cena NÃO começa com o terreno do turno jogado (turno.feito é outra coisa): para provar "terreno a mais", jogar um antes. No meuProximo o
  agente ataca no primeiro turno com o que estiver desvirado: pôr o comandante { virada: true } quando o dano atrapalha a conta. Objeto posto pela cena conta
  como "entrou neste turno". Aura pergunta 'encantar' (não 'alvo'): usar pega(e, nome, j). Mana restrita ("só para criatura") não aparece em
  M.fontesDeMana sem o 'para': provar com podeConjurar. Selar/estacionar: ativa + pega(e, criatura). Estação e as outras ativadas: ativasDe(e, X) e o.k.
  Ninjutsu: opção 'ativar' com o objeto na mão/zona de comando, oferecida no passo 'bloqueadores'. Veneno: e.jogs[j].veneno. Ímpeto é kw 'pressa'; travessia
  é 'caminhadaTerreno'. Cascata: noGrim do card de valor menor e joga (o agente aceita 'jogar'). Humano simples: White Knight; lendárias baratas: Sram, Mox
  Amber; incolor de valor 7: Platinum Angel; toque mortífero: Typhoid Rats; Aura de criatura: Madcap Skills; Equipamento: Vulshok Morningstar; fichas: Dragon Fodder.
- 14/12 ~15h: lote 59 (gabarito-lote59, 19 verdes, 3 reprovadas): Toph (dobra de terra), Atraxa Grand Unifier, Brago, Orvar (as duas, com o Burglar Rat
  do oponente), Fire Lord Azula (mana de combate e cópia), Talrand, Prismari, Storm Force of Nature, Narset, Zaxara, Zimone, Hashaton, Terra, Quintorius,
  Captain N'ghathrod, Hope Estheim, Phenax (devoção), Alela, Hylda (os três modos). REPROVADAS: Mr. House (dado), Obeka (terminar o turno), as duas "falta"
  no banco, e Magus Lucea Kane (o {T}: {C}{C} dela não vira fonte de mana).
- Dicas do lote 59: se a mágica não puder ser paga, o motor passa o meu turno e a pergunta aberta vira a do oponente ("opção não existe: [passar, terreno]"
  é falta de mana: o pagamento automático gasta a Montanha no genérico). Alvo único legal não é perguntado: para conferir a lista de alvos, pôr dois
  legais. Fireball: bola(e, x) e bolaMax(e) (pergunta 'x' com ops {a:'x', v}). "Qualquer número de alvos": alvos(e, ...nomes). No combate com a prioridade
  minha: ateConjurar(e, nome). Descarte forçado pelo oponente: oponenteMira(e, 'Burglar Rat', 'Swamp', 2, f) com a mão de um card só. Virar criatura dele:
  Dispatch. Sair do cemitério: Reassembling Skeleton. Devoção azul/preta: Underworld Dreams (3), Dictate of Kruphix (2), Phyrexian Arena (2).
- 14/12 ~15h30: juntei origin/conserto-1412 @ 647dadb5 (WRAITHSEER): Captain America e Henzie PROVADAS (lote 58 todo verde). Lote 60 (gabarito-lote60, 13
  verdes, 8 reprovadas; fim da fila do gabarito): Y'shtola, Child of Alara, Grand Arbiter Augustin IV, Numot, Kefka (as duas faces), Tinybones, Killian,
  Nelly Borca (três jogadores), Queen Marchesa, Kynaios and Tiro, Nicol Bolas the Ravager (as quatro do planeswalker), K'rrik, Knuckles (vitória com trinta
  artefatos). REPROVADAS: Zo-Zu (nenhum terreno dispara), Commodore Guff (a mana da ficha de Mago), Esika (a Ponte põe o resto no topo), e as cinco que o
  banco já marca como "falta": Deadpool (troca de texto), Maralen (uma vez por turno), Tivit (votos dos oponentes), Pramikon (direção), Ramses (vitória).
- Dicas do lote 60: mão do oponente começa vazia: naMaoDe(e, 1, nome). Custo maior para o oponente: pôr um Ornithopter na mão dele (âncora) e olhar
  naPrincipalDele(e). passoFinal com criatura minha desvirada: passar semAtq (senão o agente ataca e muda a conta). Monarca: e.monarca = j. Vitória:
  venci(e) (e.fim.vencedor). Três jogadores: cena({ jogs: 3 }); as opções de 'atacar' trazem o.jog. Planeswalker posto pela cena: e.por + poeLeal.
  Carta em qualquer zona: Object.values(e.objs).find(x => x.n === nome).zona.
- 16/12 ~9h: lote 61 (mesa-lote61, 26 verdes, 0 reprovadas; cartas da Mesa de Axgard Cavalry a Peter Parker's Camera): Axgard Cavalry, Barkform
  Harvester, Battered Golem, Bloodfire Dwarf, Calamity of Cinders (convocar), Careening Mine Cart, Cathartic Pyre, Daily Bugle Newspaper, Dori, Dwarven
  Grunt/Mauler/Trader, Enslaved Dwarf, Flywheel Racer, Ghostfire Slice, Gilded Ghoda, Hangar Scrounger, High-Speed Hoverbike, Holdout Settlement, HYDRA
  Assault Robot, Karn Argent Defender, Liberated Dwarf, Lifecraft Engine, Manhole Missile, Mobile Homestead, Peter Parker's Camera. Mesa em 552/578;
  faltam 26 (lote 62, lista fixa do FARSEER, feito em paralelo com uma cópia Sonnet para comparar).
- 16/12 ~9h30: lote 62 (mesa-lote62, lista fixa do FARSEER, 20 verdes, 4 reprovadas): Plundering Barbarian, Stalactite Dagger, Stoke the Flames
  (convocar), Sudden Shock (segundo dividido: o Counterspell dele não aparece), Survivors' Encampment, Universal Automaton (Krenko conta como Goblin),
  Vault Robber, Volatile Fault, Dungeon Delver (Tumba: Trapped Entry duas vezes), Candlekeep Sage, Knowledge Exploitation (rondar com Alora), Alora,
  Brazen Bluff, Jaya's Phoenix, Akki Battle Squad (combate extra), Carpet of Flowers, Champions of the Perfect, Grove of the Guardian, The Key to the
  Vault, Etali's Favor. REPROVADAS: Three Tree Mascot (mana duas vezes no turno), Zoyowa's Justice (descobrir do dono não acontece), Kozilek's Command
  (modo exilar criatura testado antes do X), The Reality Chip ("falta" no banco: jogar do topo).
- Dicas do lote 62: mágica com alvo contra Counterspell: eleAnulaAlvo (responde o alvo antes de passar). ativa(e, X, k) conta só as opções 'ativar'
  (as de mana são 'mana'): para a segunda habilidade de terreno use ativaK(e, X, 1). Comandante que entra do comando: cena({ cmd: [Sram] }) +
  conjDe(e, Sram, 'comando'). Aventurar: a pergunta da masmorra aceita nomeOp(/Tomb of Annihilation/). Modificada: o.marc['+1/+1'] = 1.
- 16/12 ~10h30: lote 63 (exemplos-lote63, as 15 cartas dos 4 exemplos que faltavam; 14 verdes, 1 reprovada): One with the Kami, Silkguard,
  Thornbite Staff (Xamã entra: anexa), Three Tree City (podeConjurar Snoop com as Wastes no {2}), Conspicuous Snoop (ganha a ativada do Krenko do topo),
  Goblin Lackey, Goblin Recruiter, Wirewood Lodge, High Perfect Morcant, Ruthless Winnower, Growing Rites of Itlimoc, Galadhrim Ambush, Finale of
  Devastation, Vampire Socialite. REPROVADA: Grenzo (o modo incitar nunca é oferecido). Pedido do FARSEER: Stalactite Dagger e Carpet of Flowers
  testadas a fundo e viradas em reprovada (Dagger: Urso equipado + Lord of Atlantis 3/3; Carpet: recusa na 1ª principal, a 2ª não pergunta).
  Juntei conserto-1412 @ c9bd4b28: Zoyowa's Justice e Kozilek's Command PROVADAS. testada.mjs: o laço com tupla não lê mais as cores ['G','W'] como nome.
- Dicas do lote 63: o andaAte deixa o agente responder perguntas no meio do combate (modo de gatilho de dano): use atacaPerg (exemplos-lote63).
  Mana com custo ({2},{T}) não aparece em pacotes: teste por podeConjurar. Testar o EFEITO (tipos, P/T, segunda vez), não só a marca (FARSEER 16/12).

- 16/12: lote 64 (mesa-lote64, lista fixa do FARSEER: as 24 mais jogadas do EDHREC sem prova; 23 verdes, 1 reprovada): Urborg, Temple of the False God,
  City of Brass (dano também virada sem ser por mana), Deserted Beach, Haunted Ridge, Sea of Clouds (3 jogadores), Mystic Sanctuary, Prismatic Vista,
  Cabal Coffers (com Urborg), Takenuma (canalizar; {1} a menos por lenda), Fell the Profane (Fell Mire paga 3 ou virado), Malakir Rebirth (volta uma vez,
  só neste turno), Sign in Blood, Exsanguinate, Unexpected Windfall, Deadly Rollick (comandante do oponente/na zona de comando não vale), Worldly Tutor,
  Mana Drain, Animate Dead, Sylvan Library (paga por uma, devolve outra), Morbid Opportunist, Grand Abolisher, Jet Medallion. REPROVADA: Sensei's
  Divining Top (o {1} nunca pergunta a ordem). Testada 2129/4209.
- Dicas do lote 64: pagar vida para o terreno entrar desvirado é a pergunta 'aMenosQue' (não 'aMenosQuePagar'): pagaVida/naoVida em mesa-lote64. Virar
  sem mana: M.virarObj. opCompra compra para o OPONENTE (M.comprar(e, 1, n)); para mim, M.comprar(e, 0, n). Com o Grand Abolisher o oponente só ganha
  prioridade se tiver algo permitido (pôr um Evolving Wilds dele). cavar com resto 'grimorio' não pergunta a ordem (Ponder/Preordain idem).
- 16/12 lote 67 (mesa-lote67.test.ts, ramo prova-sonnet-67): 21 verdes, 3 reprovadas (Bender's Waterskin, Redirect Lightning, Bolt Bend). Junto:
  conserto-1412 @ f5242f3e (Three Tree Mascot PROVADA; Ramses aberta de novo). Testada 2190/4209.
- Dicas do lote 67: e.por/M.mover NÃO disparam "entra virado" (usar conjuração de verdade); carta do oponente mirando: ter uma ativada em campo
  (Prodigal Pyromancer) senão a pilha resolve sozinha quando não há resposta.
- 16/12 nuvem: lote 83 (mesa-lote83.test.ts, lista fixa do FARSEER, 24 cartas + Mana Reflection; 19 cartas verdes, 5 reprovadas): reprovadas Shark Typhoon
  (X do ciclar não chega ao gatilho), Light Up the Stage (a permissão acaba no começo do próximo turno), Wheel of Misfortune, Vraska Betrayal's Sting e
  Coveted Jewel (as três com "falta" no banco: a carta inteira fica pulada se usar prova(), por isso só reprovada()). Consertadas conferidas (Portal to
  Phyrexia, Combustible Gearhulk, Nyxbloom Ancient, Arcane Lighthouse, Necromancy, Drakuseth, Great Train Heist, Tezzeret Cruel Captain, Mishra's Bauble): PROVADAS.
- Dicas do lote 83: dobra (warp) e custo alternativo com mana de sobra viram a pergunta 'opcao' ({} normal / {dobra:true}); habilidade que alvo único legal não
  pergunta o alvo (pôr dois legais para ver a lista); oponente que atacou fica virado no meu turno (usar Wall of Omens como bloqueador); proximoMeu só serve
  a partir da principal do meu turno (depois de andaAte('final') use um laço até ativo === 0). Ward: pergunta 'aMenosQuePagar' (pagar/naoPagar) dentro do resolveTudo.
## Próximo
0. (16/12 tarde) Lote 64 revisto a pedido do FARSEER (achados do Sonnet): Mana Drain (X), Animate Dead (White Knight) e Sylvan Library (pago, pago, recuso) confirmadas e viradas em reprovada → 20/24. (16/12) Lote 64 fechado (23/24, Sensei's Divining Top reprovada → WRAITHSEER); esperar o próximo pedido do FARSEER. (16/12 ~10h30) Lote 63 fechado; esperar a lista do lote 64 do FARSEER. Abertas: Mr. House, Obeka, Deadpool, Maralen, Tivit, Pramikon, Ramses, Three Tree Mascot, The Reality Chip, Grenzo, Stalactite Dagger, Carpet of Flowers. (antes) Lote 62 fechado; juntei conserto-1412 @ 04ec8dd4: Magus Lucea Kane, Zo-Zu, Commodore Guff e Esika PROVADAS (gabarito 98/105). Abertas com o WRAITHSEER: Mr. House, Obeka, Deadpool, Maralen, Tivit, Pramikon, Ramses e as 4 do lote 62. Próximo: o que o FARSEER mandar (Mesa 572/578). (14/12 15h30) Placar: banco de 30 em 1538/1538 (100%); gabarito em 94/105 (a fila acabou: restam as 11 reprovadas). Próximo alvo, por ordem do FARSEER: as cartas da Mesa que faltam (526/578; `node ferramentas/testada.mjs --faltam mesa`). Reprovadas abertas com o WRAITHSEER: lote 59 (Mr. House, Obeka, Magus Lucea Kane) e lote 60 (Zo-Zu, Commodore Guff, Esika, Deadpool, Maralen, Tivit, Pramikon, Ramses). Quando ele avisar o hash: git fetch; git merge --no-edit origin/conserto-1412; rodar o lote; fechar as linhas como PROVADA em planejamento/provas-falhas.md.
1. Lote 56 do banco de 30 (só restam as deixadas de fora que o lote 54 não pegou; `--faltam banco30` dá a lista exata): `node ferramentas/testada.mjs --faltam banco30` (Ainok volta a prova quando vier o lote 119) (deixadas de fora, complicadas: Kotis, Hei Bai, Yenna, Tezzeret Master of the Bridge, Resurgent Belief, Wizard's Staff, Quicksilver Elemental, Tandem Lookout, Veyran, Flashback, Mizzix's Mastery, Inkshield, Gollum; do lote 38 ficaram Breena (precisa 2 oponentes), Caesar, Etali, Karlach, Firebender Ascension, Reconnaissance, Teferi's Protection, Forced Fruition, Molten Psyche, Isshin, The Battle of Bywater, Nissa Resurgent Animist, Wrenn and Seven).; do lote 39 ficaram Bruna, Gisela, Birgi, Sink into Stupor, Brightclimb Pathway (duas faces); do lote 40 ficaram Folk Hero, Flare of Fortitude, Realmwalker, Roaming Throne, Frontline Heroism, Past in Flames, Twinflame; do lote 41 ficaram Gisa and Geralf, Poppet Stitcher, Empty the Laboratory, The Ur-Dragon, Maelstrom of the Spirit Dragon, Scalelord Reckoner; do lote 42 ficaram os três Ancient (d20), Hellkite Courser, Call the Spirit Dragons, Clavileño, Glass-Cast Heart, Voldaren Estate, Windbrisk Heights, Carmen, Charismatic Conqueror, Dusk Legion Sergeant, Preacher of the Schism, Redemption Choir).; do lote 43 ficaram New Blood, Hakbal, Merfolk Cave-Diver, Nicanzil, Thieving Skydiver, Tishana's Tidebinder, Legion's Landing, Promise of Aclazotz. Do lote 44 ficaram Angelic Arbiter e Drana and Linvala (pedem o oponente conjurando/atacando/ativando à mão). Do lote 45 ficaram Valgavoth, Bronzebeak Foragers, Hunting Velociraptor, Runic Armasaur, Scion of Calamity, Sunfrill Imitator, Mosswort Bridge; sem dado no cards-db: Monster Manual, Etali Primal Conqueror. Do lote 46 ficaram Inalla (eminência), Runic Armasaur, Sunfrill Imitator; sem dado no cards-db: Welcome to . . . Do lote 47 ficaram Inalla, Mana Sculpt; sem dado no cards-db: Kuja, Genome Sorcerer. Do lote 48 ficaram Champions of Minas Tirith, Combat Celebrant, Faramir Prince of Ithilien, Flamerush Rider, Frontier Warmonger, Frontline Medic, Gilraen, Verge Rangers, Marshal's Anthem, Oath of Eorl, Outlaws' Merriment. Do lote 49 ficaram Taunt from the Rampart, The First Sliver, Hatchery Sliver, Root Sliver, Sliver Gravemother. Do lote 50 ficaram Patriarch's Bidding, Jinnie Fay, Kaheera, Marisi, Mirri Weatherlight Duelist, Ocelot Pride, Prowling Serpopard, Ajani the Greathearted; sem dado no cards-db: Ajani Nacatl Pariah, Thousand Moons Smithy. Do lote 51 não ficou nenhuma (parei em Thornspire Verge; a próxima é Fanatic of Rhonas). Do lote 52 ficaram Collective Inferno, Sunbird's Invocation, Ms. Bumbleflower, Wedding Ring, Dreamtide Whale, Forgotten Ancient (a próxima da fila é Gluntch, the Bestower). Do lote 53 ficaram Gluntch, Illusionist's Gambit, Perch Protection, Battle at the Helvault, Cemetery Tampering (a fila do banco de 30 acabou: restam só as deixadas de fora desta lista).
