# T65 — cartas populares fora do banco

Fonte: EDHREC top cards (geral + por cor, baixado em 01/12/2026, `json.edhrec.com/pages/top/*.json`). Ordem: nº de decks que jogam a carta (absoluto). % = decks com a carta / decks que podem jogá-la (identidade de cor). Cor: W U B R G, C = incolor/terreno, M = multicolor. Já no banco antes do T65: 1.875 cartas.
Faltavam 1737 das 2.548 cartas das listas do EDHREC.

## Andamento

(lote N: no banco X / motor joga Y; "joga" = inteira, sem `falta`)

- lote 1 (fila 1–10): no banco 10 / motor joga 8 — Mana Vault e Mana Drain com falta. 20 partidas com Ramos: 0 erros.
- lote 2 (fila 11–20): no banco 10 / motor joga 8 — Animate Dead e Gemstone Caverns com falta. 20 partidas com Ramos: 0 erros.
- lote 3 (fila 21–30): no banco 10 / motor joga 8 — Sylvan Library com falta; Mox Diamond o motor não lê (subst entra `para`). 20 partidas com Ramos: 0 erros.
- lote 4 (fila 31–40): no banco 10 / motor joga 7 — Force of Negation (exilar a anulada), Reality Shift (manifestar), The Ozolith (marcadores de quem sai) com falta. 20 partidas com Ramos: 0 erros.
- lote 5 (fila 41–50): no banco 10 / motor joga 6 — Utopia Sprawl trava (gatilho de mana com cor escolhida); Spark Double, Shifting Woodland e Eiganjo com falta. 20 partidas com Ramos: 0 erros.
- lote 6 (fila 51–60): no banco 10 / motor joga 6 — Silence trava (efeito temporário de 'oponentes não conjuram'); Dauthi Voidwalker, Toski e Cursed Mirror com falta. 20 partidas com Ramos: 0 erros.
- lote 7 (fila 61–70): no banco 10 / motor joga 10 — nenhuma com falta nem trava. 20 partidas com Ramos: 0 erros. Snapshot da Lathril mudou (Disciple of Freyalise, elfo, virou sugestão de troca).
- lote 8 (fila 71–80): no banco 10 / motor joga 8 — Commander's Plate (proteção das cores fora da identidade) e Redirect Lightning (só mágica de alvo único) com falta. 20 partidas com Ramos: 0 erros.
- lote 9 (fila 81–90): no banco 10 / motor joga 9 — Bolt Bend com falta (só mágica de alvo único). Extorsão (Crypt Ghast, Blind Obedience) escrita como gatilho de conjurar pagando W/B. 20 partidas com Ramos: 0 erros.
- lote 10 (fila 91–100): no banco 10 / motor joga 7 — Veil of Summer trava (contar mágica azul/preta de oponente no turno) e tem falta; Wishclaw Talisman trava (oponente ganha o controle); Necropotence com falta (pular a compra). 20 partidas com Ramos: 0 erros.
- lote 11 (fila 101–110): no banco 10 / motor joga 4 — Laboratory Maniac trava (substituir compra por vitória); Return the Favor, Mindbreak Trap, Maze of Ith, Basalt Monolith e Saw in Half com falta. 20 partidas com Ramos: 0 erros.
- lote 12 (fila 111–120): no banco 10 / motor joga 6 — Darksteel Mutation trava (aura com P/R base e perda de tipos); Thespian's Stage, Tibalt's Trickery e Opposition Agent com falta. 20 partidas com Ramos: 0 erros.
- lote 13 (fila 121–130): no banco 10 / motor joga 7 — nenhuma trava; Hydroelectric Specimen, Trouble in Pairs e Shizo com falta. Evocar (Mulldrifter) = custoAlternativo + gatilho de entrar com conjuradaCom alternativo; exaltado (Ignoble Hierarch) = atacantesDeclarados com 1 atacante. 20 partidas com Ramos: 0 erros.
- lote 14 (fila 131–140): no banco 10 / motor joga 9 — nenhuma trava; Torment of Hailfire com falta (repetir X vezes com escolha de sacrificar/descartar; escrito como perder 3×X). Fog = efeitoTemporario com subst dano de combate; Imp's Mischief usa o filtro `soMiraUma: {}` (mágica de alvo único); Plaguecrafter = repetirCada com descarte se não tem criatura/planeswalker. 20 partidas com Ramos: 0 erros.
- lote 15 (fila 141–150): no banco 10 / motor joga 9 — Starting Town trava (a contagem `{de:'voce', o:'turnos'}` está no esquema mas o motor não conta). Into the Flood Maw: presente Peixe (`ofertaPresente tipo 'peixeVirado'`) o motor ignora (só lê o presente 'carta'), então joga só o modo sem presente. Snuff Out "não-preta" = `cor: [W,U,R,G,C]`. 20 partidas com Ramos: 0 erros.
- lote 16 (fila 151–160): no banco 10 / motor joga 9 — nenhuma trava; Grim Monolith com falta (não desvira na sua etapa, mesmo pedido do Basalt Monolith). MDFC com terreno = `forma: 'modal'` + face Land com subst entra virada aMenosQue vida 3. Mover "tudo" de uma zona: `em: {todos: filtro}` (o `f` + `qtd: 'tudo'` trava). 20 partidas com Ramos: 0 erros.
- lote 17 (fila 161–170): no banco 10 / motor joga 8 — nenhuma trava; Curse of Opulence (gatilho "o jogador encantado é atacado"; o atacante também cria Gold) e Fact or Fiction (oponente separa em duas pilhas; escrito como pegar 2 das 5) com falta. Mentor of the Meek = comprar com `pagando` {1}; Sundering Eruption = MDFC com terreno + naoPodeBloquear `semKw: [voar]`. 20 partidas com Ramos: 0 erros.
- lote 18 (fila 171–180): no banco 10 / motor joga 6 — nenhuma trava; Opal Palace (marcadores no comandante), Innkeeper's Talent (nível 3 dobra marcadores: o nível da Classe não aceita `subst`), Archivist of Oghma (gatilho de oponente buscar) e Muddle the Mixture (transmutar) com falta. Riveteers Overlook = sacrificar este + reflexo. 20 partidas com Ramos: 0 erros.
- lote 19 (fila 181–190): no banco 10 / motor joga 7 — Mockingbird trava (o clone na subst de entrar só aceita `tipos`; a carta pede `sub: [Bird]` e `kw: voar`); Castle Garenbrig (a mana também paga habilidade de criatura) e Lion's Eye Diamond (descartar a mão é custo; 3 manas de UMA cor) com falta. Whip of Erebos = mover com `exilaAoSair` + gatilhoAtrasado (modelo Salvation Colossus). 20 partidas com Ramos: 0 erros.
- lote 20 (fila 191–200): no banco 10 / motor joga 7 — Kenrith's Transformation e Imprisoned in the Moon travam (mesmo motivo da Darksteel Mutation: est continuo em `equipada` com `tiraTudo`/pBase/tipo); Forbidden Orchard trava (gatilho viraParaMana só aceita fx de mana; aqui cria ficha para o oponente alvo). Cor nova do objeto = `cores` no est continuo. 20 partidas com Ramos: 0 erros.
- lote 21 (fila 201–210): no banco 10 / motor joga 9 — nenhuma trava; Kaya's Ghostform com falta ("or is put into exile": só o morrer escrito). Isochron Scepter = imprimir como Chrome Mox (`comEste`) + jogar cópia grátis da `exiladaPorEste`; Eldritch Evolution = buscar vm ≤ `{conta de: sacrificadas, o: vm, soma: 2}`; Drannith Magistrate = naoPodeConjurar com `f.zona` fora da mão. 20 partidas com Ramos: 0 erros.
- lote 22 (fila 211–220): no banco 10 / motor joga 8 — nenhuma trava; The Soul Stone (aproveitar/∞) e Spinerock Knoll ("se um oponente levou 7 ou mais de dano no turno") com falta. High Tide = efeitoTemporario com gat viraParaMana em Island e mana para `quem: controlador`; Bitter Triumph = custoAd `ou` (descartar 1 / vida 3). 20 partidas com Ramos: 0 erros.
- lote 23 (fila 221–230): no banco 10 / motor joga 8 — Ranger-Captain of Eos trava (o mesmo da Silence: efeitoTemporario naoPodeConjurar em `cadaOponente`); Nature's Rhythm com falta (harmonizar). Brash Taunter = gat dano com `recebe: {este}`. 20 partidas com Ramos: 0 erros.
- lote 24 (fila 231–240): no banco 10 / motor joga 7 — nenhuma trava; Ledger Shredder (tramar: o marcador se descartou não-terreno), Forsaken Monument ({C} adicional ao virar) e The Mycosynth Gardens (virar cópia de artefato de vm X) com falta. Urza's Tower/Mine/Power Plant = 2ª habilidade de mana com `se` controla + existe (subtipos `Urza's` + `Mine`/`Tower`/`Power-Plant` separados, CR 205.3i); Ledger Shredder = 2ª mágica como a Dreamtide Whale. 20 partidas com Ramos: 0 erros.
- lote 25 (fila 241–250): no banco 10 / motor joga 7 — nenhuma trava; Heraldic Banner (+1/+0 da cor escolhida: o filtro `cor` não lê 'escolhida'), Beseech the Mirror (barganha) e Abrupt Decay (não pode ser anulada) com falta. Curse of the Swine = alvos `min: 'X'` (exatamente X); Xorn = subst ficha `maisFicha` (modelo Bilbo). 20 partidas com Ramos: 0 erros.
- lote 26 (fila 251–260): no banco 10 / motor joga 9 — nenhuma trava; Breach the Multiverse com falta (escolher uma criatura/planeswalker de cada cemitério e virar Phyrexian; só o moer 10 escrito). Mórbido = `se: {palavra: 'morbid'}` (Tragic Slip, com `nao` para o outro ramo); Rite of Replication = chute + `conjuradaCom: kicker`; Spell Pierce = anular com `aMenosQue` do controlador. 20 partidas com Ramos: 0 erros.
- lote 27 (fila 261–270): no banco 10 / motor joga 8 — nenhuma trava; Tainted Pact (repetir até achar nome repetido; escrito como pegar o topo) e Throne of Eldraine (restrições de gasto da cor escolhida) com falta. Grim Hireling = sacrificar `qtd: 'X'` + modificar com `{conta de X, mult −1}`; Burgeoning = gat jogaTerreno de oponente. 20 partidas com Ramos: 0 erros.
- lote 28 (fila 271–280): no banco 10 / motor joga 6 — nenhuma trava; Delney (gatilho a mais de criatura de poder ≤2), Vesuva (a cópia entra virada), Archway of Innovation (próxima mágica com improvisar) e Demonic Consultation (nomear carta; escrito como tutor) com falta. Peregrine Drake = desvirar `em: {todos: terrenos}` com `qtd: {ate: 5}`; City on Fire = subst dano `por: {ctrl: voce}` mult 3 (modelo Fiery Emancipation). 20 partidas com Ramos: 0 erros.
- lote 29 (fila 281–290): no banco 10 / motor joga 7 — nenhuma trava; Desperate Ritual (unir ao Arcano), Approach of the Second Sun (vitória na 2ª conjuração) e Agadeem's Awakening (valores de mana diferentes) com falta. All Is Dust = sacrificar `qtd: 'tudo'` com `nao: ['Colorless']`; Sejiri Shelter = MDFC + escolher cor e proteção `de: 'escolhido'`. 20 partidas com Ramos: 0 erros.
- lote 30 (fila 291–300): no banco 10 / motor joga 8 — nenhuma trava; Mechanized Production (vitória com 8 artefatos de mesmo nome) e Caged Sun (+1/+1 e mana extra da cor escolhida) com falta. Sokenzan = canalizar com reduzCusto `deHabil` (modelo Otawara); Defile = modificar `{conta Swamps, mult −1}`. 20 partidas com Ramos: 0 erros.
- com a v0.102.0 (motor passou a jogar Silence, Starting Town e Wishclaw Talisman; Veil of Summer segue com falta; Ranger-Captain of Eos ainda trava: o `f` não-criatura no naoPodeConjurar temporário): +3.
- lote 31 (fila 301–310): no banco 10 / motor joga 7 (Restoration Magic reescrita no lote 33 com `custoModos`) — Last March of the Ents trava (comprar com `{conta o: resist, junta: maior}`) e tem falta (não pode ser anulada; "any number" escrito como todas); Chain of Vapor (copiar ao sacrificar terreno), e Narset (máximo de 1 compra por turno dos oponentes) com falta. Windborn Muse = ataqueCusta (modelo Ghostly Prison); Serra Ascendant = est com `se: {vidaMin: 30}`. 20 partidas com Ramos: 0 erros.
- lote 32 (fila 311–320): no banco 10 / motor joga 7 — Necromancy trava (op anexar, como o Animate Dead) e tem falta (sacrificar na limpeza se conjurada com lampejo; vira Aura); Arcane Lighthouse (tirar antimagia/manto) e Combustible Gearhulk (escolha do oponente; escrito como comprar 3) com falta. Force of Vigor = custoAlternativo exilando carta verde fora do seu turno (modelo Force of Will); Training Grounds = reduzCusto `deHabil` com `minimo: 1`; Omniscience = custoAlternativo `gratis` na mão. 20 partidas com Ramos: 0 erros.
- lote 33 (fila 321–330): no banco 10 / motor joga 7 — Torbran trava (subst dano com `muda.soma`); Spellskite (o novo alvo é esta criatura) e Badgermole Cub (dobrar terra) com falta. Escalonado/Farra = modal com `escolhe.custoModos` (Three Steps Ahead; Restoration Magic do lote 31 corrigida); Heliod = est tiraTipo Creature com devoção a branco ≤4. 20 partidas com Ramos: 0 erros.
- lote 34 (fila 331–340): no banco 10 / motor joga 9 (Jace joga desde a v0.104) — Jace, Wielder of Mysteries trava (o mesmo do Laboratory Maniac: subst compra com emVez ganharJogo); Ram Through com falta (excesso com atropelar vai ao controlador). Ram Through = dano com `fonte: {alvo: 0}`; Hunter's Insight = modificar com `gat` concedido até o fim do turno. 20 partidas com Ramos: 0 erros.
- com a v0.104 (motor joga Ranger-Captain of Eos, Laboratory Maniac, Jace, Wielder of Mysteries e Mox Diamond): +4 (contagem por script: lote-populares-*.json, inteiras na cobertura e sem falta).
- lote 35 (fila 341–350): no banco 10 / motor joga 4 — The Darkness Crystal trava (subst morre com emVez exilar + ganharVida) e tem falta; Tezzeret, Cruel Captain (emblema não anima o artefato), Ugin, the Ineffable (+1 exila face para baixo), Sakashima (a cópia mantém as outras habilidades), The Reality Chip (jogar do topo só anexada) e Not Dead After All (Papel Perverso) com falta. Marvin = est ganhaAtivadas; Stock Up = cavar com `fundo`. 20 partidas com Ramos: 0 erros.
- lote 36 (fila 351–360): no banco 10 / motor joga 8 — nenhuma trava; Elesh Norn, Mother of Machines (entrar não dispara gatilhos dos oponentes) e Great Train Heist (o gatilho do Treasure vale para qualquer jogador, não só o oponente alvo) com falta. Elesh Norn = est `dobraGatilho` com `evs: ['entra']` (modelo Panharmonicon); Great Train Heist = Farra com `custoModos` + faseExtra combate; Sheoldred's Edict = modal de sacrificar. 20 partidas com Ramos: 0 erros.
- lote 37 (fila 361–370): no banco 10 / motor joga 7 — nenhuma trava; Plumb the Forbidden (sacrificar e copiar), Nezahal (não pode ser anulada) e Glasspool Mimic (+Shapeshifter Rogue no clone) com falta. **BUG DO MOTOR achado**: clone na subst de entrar (Glasspool Mimic, Mirrormade, e já o Phyrexian Metamorph) copiando permanente COM gatilho quando a carta original NÃO tem `gat` → `M.gatilhoDe` lê `carta(n).gat[k]` de undefined (gatilhos.ts: `mudado` compara com `(base.gat || dgat)`, dá falso e o pendente vai sem `g`). 20 partidas com Ramos: 1 erro (esse); sem Glasspool e Mirrormade, 60 partidas: 0 erros. Avisado ao FARSEER. Com a v0.111.0 (conserto do clone): 20 partidas, 0 erros.
- com a v0.107.0 (motor joga Forbidden Orchard, Utopia Sprawl e Mockingbird): +3.
- lote 38 (fila 371–380): no banco 10 / motor joga 7 — nenhuma trava; Spymaster's Vault (tramar X), Tekuthal (proliferar duas vezes; remover marcadores como custo) e Silent Arbiter (máximo de 1 bloqueador) com falta. Midgar = terreno com face Aventura (`forma: aventura`); Revel in Riches = manutenção com `existe` 10 Treasures + ganharJogo. 20 partidas com Ramos: 0 erros.
- lote 39 (fila 381–390): no banco 10 / motor joga 4 — nenhuma trava; Soul Shatter (o de maior vm), Sphere Grid (destrancar), The Black Gate (jogador com mais vida), Homeward Path (cada um retoma as suas), Wan Shi Tong (metade de X; busca do oponente) e Millikin (moer é custo) com falta. Requisition Raid = Farra com `custoModos` e `ctrl: 'alvo'`; Painful Quandary = perderVida com `aMenosQue` descartar. Snapshot da análise (Krenko e Zada) mudou: Glaring Fleshraker com dado próprio deixou de ser sugestão. 20 partidas com Ramos: 0 erros.
- lote 40 (fila 391–400): no banco 10 / motor joga 7 — nenhuma trava; Ezuri's Predation (cada ficha luta com uma diferente), Steel Hellkite ({X}: destruir por vm) e Siren Stormtamer (alvo restrito a você/suas criaturas) com falta. Shark Typhoon = gat conjura com X/X `{conta de evento o vm}` + gat cicla com `zonaAtiva: ['cemiterio']`. 20 partidas com Ramos: 1 erro = o bug do clone (Clever Impersonator); sem ela, 40 partidas: 0 erros. Com a v0.111.0: 20 partidas, 0 erros.
- lote 41 (fila 401–410): no banco 10 / motor joga 5 — Amphibian Downpour trava (o mesmo da Kenrith's Transformation); Insatiable Avarice (topo depois de embaralhar), Secret Tunnel ({4}: duas criaturas de tipo em comum), Vraska, Betrayal's Sting (completado, −2 e −9) e Electro (mana vermelha não se esvai; dano de X ao sair) com falta. Aniquilador (Artisan of Kozilek) = gat ataca com sacrificar `quem: 'atacado'` 2; Arachnogenesis = efeitoTemporario com subst dano de combate `por: {nao: Spider}` prevenir; Warp = kw `dobra`. 20 partidas com Ramos: 0 erros.
- lote 42 (fila 411–420): no banco 10 / motor joga 6 — Chromatic Orrery trava (comprar com `{conta o: cores}`) e Wheel of Misfortune trava (descartar `qtd: 'tudo'` com `quem: cadaJogador`) e tem falta (números secretos; escrito como roda sem dano); Light Up the Stage (espetáculo) e Coveted Jewel (oponente que ataca sem bloqueio toma o artefato) com falta. Kardur = incitar ao entrar; Neheb = mana `{conta de turno o vidaPerdida quem oponentes junta soma}`; Sheltered by Ghosts = exilar `dura: enquantoNoCampo`. 20 partidas com Ramos: 0 erros.
- lote 43 (fila 421–430): no banco 10 / motor joga 8 — nenhuma trava; Scourge of the Throne (destronar; combate extra no 1º ataque contra quem tem mais vida) e Full Throttle (desvirar quem atacou a cada combate) com falta. Valakut = gat entra de Mountain com `existe` ≥6 Mountains; Astral Cornucopia = subst entra com `muda.marcadores.charge = X`; Undying Malice = modificar com gat morre concedido. 20 partidas com Ramos: 0 erros.
- lote 44 (fila 431–440): no banco 10 / motor joga 7 — nenhuma trava; Defense of the Heart (3 criaturas de UM oponente), Flare of Malice (a de maior vm) e Wandering Archaic (aventura Explore the Vastlands) com falta. Martial Coup = destruir com `se` X≥5 antes de criar as fichas; Pollywog Prodigy = vm ≤ poder−1; Haliya = `{conta de turno o vidaGanha}` ≥3. 20 partidas com Ramos: 0 erros.
- lote 45 (fila 441–450): no banco 10 / motor joga 9 — nenhuma trava; Teferi, Time Raveler com falta (oponentes só conjuram como feitiço). Prismari Command = modal 2 de 4 com jogador alvo por modo (`quem: {alvo: N}`); Staff of Compleation = 5 ativadas com custo de vida; Lindblum = terreno com face Aventura instantânea; Ulamog = gat conjura com 2 alvos + cavar 20 do atacado para o exílio. 20 partidas com Ramos: 0 erros.
- lote 46 (fila 451–460): no banco 10 / motor joga 8 — nenhuma trava; Finale of Revelation (X≥10) e Ad Nauseam (repetir à vontade) com falta. Genesis Wave = cavar X com `f` de permanente vm ≤X para o campo e resto no cemitério; Chronicle of Victory = escolher tipo de criatura + `sub: ['escolhido']`; Muraganda Raceway = `palavra: maxspeed`. 20 partidas com Ramos: 0 erros.
- lote 47 (fila 461–470): no banco 10 / motor joga 6 — Electrodominance trava (op jogar com `em: {um: …}` da mão); Carpet of Flowers (também na 2ª fase principal), Halimar Depths (reordenar o topo) e Deflecting Palm (prevenir de uma fonte e devolver o dano; sem fx) com falta. Cleric Class = subst ganhaVida `muda.soma: 1` + níveis com gat. **BUG DO MOTOR**: Classe sem `gat` no topo e com gat nos níveis (Cleric Class) quebra `M.gatilhoDe` ao subir de nível (o mesmo `(base.gat || dgat)` do clone, em gatilhos.ts). 20 partidas com Ramos: 3 erros (esse); sem a Cleric Class, 40 partidas: 0 erros. Avisado ao FARSEER. Com a v0.113.0 (conserto do gatilho de nível): sementes 7/10/13 e 20 partidas, 0 erros.
- com a v0.111.0 o motor destravou mais 3 cartas da T65 (+3).
- lote 48 (fila 471–480): no banco 10 / motor joga 5 — nenhuma trava; Shiny Impetus (incitada enquanto encantada), Embercleave (anexar ao entrar), Shalai (você com antimagia), Kambal (copiar fichas dos oponentes) e Avatar's Wrath (dobrar ar; restrição de conjurar) com falta. Ominous Seas = custo `tirarMarcador`; Delayed Blast Fireball = prever + `conjuradaCom: exilio`; Avatar's Wrath = exilar `{todos: …, naoAlvo: 0}`. 20 partidas com Ramos: 0 erros.
- lote 49 (fila 481–490): no banco 10 / motor joga 8 — nenhuma trava; Exploration Broodship (sacrificar terreno como custo a mais para conjurar do cemitério) e Echoes of Eternity (gatilho a mais de mágica incolor na pilha) com falta. No Mercy = gat dano `jog: voce` + destruir `doEvento` (modelo Mikaeus); Fling = `custoAd` sacrificar + `{conta de sacrificadas o poder}`; Comet Storm = multichute com alvos `max: {conta kicker, soma 1}`; Shatterskull = X dividido com dobro se X≥6. 20 partidas com Ramos: 0 erros.
- lote 50 (fila 491–500): no banco 10 / motor joga 5 — nenhuma trava; Invasion of Ikoria (Cerco; Zilortha dano como se não bloqueada), Deep Analysis (flashback pagando 3 de vida), Mantle of the Ancients (devolver Auras/Equipamentos anexados), Rain of Riches (cascata com mana de Treasure) e Caduceus (prevenir dano concedido) com falta. Invasion = buscar `ouCemiterio` vm ≤X; Adagia = estação 12+ com ficha `copiaDe` + `super: Legendary`; Monumental Henge = cavar `historico` com `fundo`. 20 partidas com Ramos: 0 erros.
- **total T65: no banco 630 / motor joga 455** (570/422 na v0.116.0 + lotes 58–63) (conferido no banco: cartas com `rev.teste` lote-populares, sem `falta` e sem trava; lotes 51–55 tinham ficado fora da soma)

## Como continuar (estado 01/12 20:40)
- lote 51 (fila 501–510): no banco 10 / motor joga 7 — nenhuma trava; Cover of Darkness (medo para o tipo escolhido; não há kw medo), Chatterfang ("that many" Squirrels: maisFicha cria uma só) e Rebuff the Wicked (só mágica que mira permanente sua) com falta. Obscuring Haze = custoAlternativo grátis com comandante + subst dano `por` criatura de oponente prevenir; Stump Stomp = modal com terreno + dano `fonte: {alvo: 0}`; Sneak Attack = mover da mão + pressa + gatilhoAtrasado sacrificar `lembrada`; Decree of Pain = destruir `semRegenerar` + comprar `resultado` + gat cicla −2/−2. 20 partidas com Ramos: 0 erros.
- lote 52 (fila 511–520): no banco 10 / motor joga 8 — nenhuma trava; Resourceful Defense (pôr os marcadores de quem saiu do campo) e Stonecoil Serpent (proteção contra multicoloridas) com falta. Westvale Abbey = duplaFace terreno→Ormendahl com custo sacrificar 5 + transformar + desvirar; Coiling Oracle = cavar 1 `f` terreno para o campo e `resto: mao`; Heliod's Intervention = modal com alvos `max: {conta X}` e vida 2X; Natural Order = `custoAd` sacrificar verde. 20 partidas com Ramos: 0 erros.
- lote 53 (fila 521–530): no banco 10 / motor joga 7 — nenhuma trava; Null Elemental Blast (só multicoloridas), Artist's Talent (nível 3: subst no nível da Classe) e Ba Sing Se (dobrar terra) com falta. Final Fortune = turnoExtra + gatilhoAtrasado `proximoTurno` com perderJogo; Fell the Mighty = destruir `poder: {min: {conta poder do alvo, soma 1}}`; It That Betrays = aniquilador + gat sacrificado de oponente não-ficha → mover `sobControle: voce`; Fire Nation Palace = modificar com gat ataca de mana `ficaNoCombate` (dobrar fogo). 20 partidas com Ramos: 0 erros.
- lote 54 (fila 531–540): no banco 10 / motor joga 8 — nenhuma trava; Ugin, the Spirit Dragon (−X) e Chameleon (exceto o nome; caos/mayhem) com falta. Limiar (Stitch Together) = dois mover com `se` de `{conta de {f: dono voce, zona cemiterio}, o quantos}` (o `{de voce, o cemiterio}` trava no `seOk`); Ulamog, the Defiler = resguardo `pagar` sacrificar 2 + subst entra com `{conta exílio o vm junta maior}` + aniquilador X dos marcadores; Eldrazi Conscription = est `habil.gat` aniquilador; The Grey Havens = mana `coresEntre` lendárias no cemitério. 20 partidas com Ramos: 0 erros.
- lote 55 (fila 541–550): no banco 10 / motor joga 8 — nenhuma trava; Smuggler's Surprise (moer 4 escrito como cavar com resto no cemitério) e Urza's Ruinous Blast (restrição do feitiço lendário) com falta. Smuggler's = Spree com `custoModos`; Fiery Confluence = modal 3 com `repete: [0,1]` e o modo de alvo escrito 3 vezes; Parting Gust = gatilhoAtrasado com `se: {nao: {palavra: promisedgift}}`; Renewed Solidarity = repetirCada fichas `sub: escolhido` + `entrouNoTurno` com `copiaDe: cadaAtual`; Waterlogged Teachings = buscar `ou` instantânea / kw lampejo. 20 partidas com Ramos: 0 erros.
- lote 56 (fila 551–560): no banco 10 / motor joga 5 — **2 travas do motor** (escritas certas no esquema): Orim's Chant (`efeitoTemporario` com `naoPodeConjurar afeta alvoJogador` e `naoPodeAtacar` de todas as criaturas: o tempEstOk só aceita você/cadaOponente e `naoPodeAtacar contra voce`) e Maddening Cacophony (`repetirCada` com moer `{conta de cada o grimorio, divCima 2}`: a contagem do grimório do jogador da vez não existe). Kozilek, the Great Distortion (descartar vm X para anular vm X), Void Winnower (vm par) e Drown in the Loch (cemitério do controlador do alvo; escrito com a soma dos cemitérios dos oponentes) com falta. Kozilek = comprar `{conta de voce o mao, mult −1, soma 7}`; Thousand-Year Storm = copiarMagica `{conta de turno o magias f instantânea/feitiço, soma −1}`; Smuggler's Share = repetirCada cadaOponente com `compras quem cadaAtual` e `entraram f terreno ctrl cadaAtual`; Springleaf Parade = est `habil.atv` de mana nas fichas. 20 partidas com Ramos: 0 erros.
- lote 57 (fila 561–570): no banco 10 / motor joga 7 — nenhuma trava (Extraplanar Lens travava com `exilar.comEste`; reescrita com `mover para exilio comEste`); Lively Dirge (vm TOTAL ≤4 de duas criaturas; escrito com cada uma ≤4), Call the Coppercoats (empenho/strive: qualquer número de oponentes alvo; escrito com um) e Extraplanar Lens (mana extra de terreno com o mesmo nome da exilada) com falta. Unleash Fury = modificar `p: {conta poder do alvo}`; Traverse the Outlands = buscar `{ate: {conta poder junta maior}}` para o campo virado; Quantum Misalignment = ficha `copiaDe` + `naoLendaria` com kw rebote; Susur Secundi = estação 12+ com custo vida + sacrificar e comprar `{conta sacrificadas o poder}`. 20 partidas com Ramos: 0 erros.
- lote 58 (fila 571–580): no banco 10 / motor joga 7 — nenhuma trava (Nissa travava com `buscar qtd: 'tudo'`; reescrita com `{ate: 'qualquer'}`); Planar Genesis (sem terreno, uma carta para a mão), Blood Money (Tesouro só por criatura NÃO-ficha destruída; o `resultado` conta as fichas) e Eerie Ultimatum (nomes diferentes) com falta. Druid Class = Classe com terraExtra no nível 2 e `animar` P/R = terrenos no nível 3; Spirit Mantle = kw proteção `de: 'Creature'`; Winds of Rath = filtro `encantada: false`; Nissa = gat viraParaMana Forest + `animar` Elemental 0/0 + emblema efeitoTemporario com est indestrutível; Proft's = `{conta de turno o compras, soma −1}`. 20 partidas com Ramos: 0 erros.
- lote 59 (fila 581–590): no banco 10 / motor joga 5 — nenhuma trava (Praetor's Grasp travava com `buscar comEste/faceBaixo`; reescrita com `jogar em: anterior`); Praetor's Grasp (exilar virada para baixo), Molten Duplication (a cópia vira artefato também), Open the Way (X ≤ nº de jogadores), Fable of the Mirror-Breaker (III: exilar e voltar transformada; escrito como transformar no lugar) e Barad-dûr (só se uma criatura morreu no turno: não há essa contagem) com falta. Fable = saga `capitulo` + face Reflection com atv modelo Kiki-Jiki; Open the Way = cavar `ateAchar {f terreno, qtd X}` para o campo virado e resto embaixo aleatório; Intruder Alarm = est `naoDesvira` em criaturas; Barad-dûr = subst entra virada `se: {nao: existe lendária}` + amassar `X` com mana `{x: 2}`. 20 partidas com Ramos: 0 erros.
- lote 60 (fila 591–600): no banco 10 / motor joga 3 — Painful Truths trava (converge: `{conta de este o coresPagas}` só existe na contagem antiga, o motor novo não conta); The Aetherspark (não pode ser atacada; lealdade pelo dano de combate), Seize the Spotlight (fama ou fortuna; escrito tudo fortuna), Call Forth the Tempest (dano = soma de vm das mágicas do turno), Hit the Mother Lode (Tesouros pela diferença), Tezzeret the Seeker (−X) e Season of Gathering (escolher artefato OU encantamento; escrito artefato) com falta. Season of Gathering = modal `pontos`/`maxPontos` (modelo Season of the Burrow); Gift of the Viper = marcadores reach/deathtouch; Khalni Ambush = MDFC + `lutar` entre dois alvos. 20 partidas com Ramos: 0 erros.
- lote 61 (fila 601–610): no banco 10 / motor joga 7 — nenhuma trava; Timely Ward (lampejo se mira comandante), The Eternal Wanderer (máx. 1 atacante nele; −4; o +1 volta na etapa final do DONO) e Brave the Sands (bloquear uma criatura a mais) com falta. Nyx Lotus = modal de 5 modos de mana, um por cor, com `{conta de voce o devocao, cores: C}`; Darkness = efeitoTemporario subst dano de combate prevenir; Circuitous Route = buscar `ou` básica/Gate; Anticausal Vestige = kw `dobra` (warp) + gat sai com mover da mão vm ≤ terrenos. 20 partidas com Ramos: 0 erros.
- lote 62 (fila 611–620): no banco 10 / motor joga 6 — Song of the Dryads trava (o mesmo da Darksteel Mutation: est continuo em `equipada` com `tiraTudo`/tipo Land); White Sun's Twilight e Skrelv's Hive (tóxico: não há kw; corrompido) e Razorgrass Ambush (atacante OU bloqueadora; escrito só atacante) e Mana Reflection (não há substituição de mana; só falta) com falta. Ácaro = ficha com est `naoPodeBloquear afeta este`; White Sun's Twilight = destruir com `se` X≥5 antes de criar as fichas (modelo Martial Coup); Get Lost = Map para `controlador em alvo 0`; Power Fist = est habil.gat dano com marcadores `{conta de evento o dano}`. 20 partidas com Ramos: 0 erros.
- lote 63 (fila 621–630): no banco 10 / motor joga 5 — Gift of Immortality (a Aura voltar presa na etapa final), Grave Researcher (efeito que deixa preparada: só existe a kw entraPreparada), Sage's Reverie (Aura presa a CRIATURA: conta todas as suas Auras), The Last Agni Kai (mana do dano excedente; não perder mana vermelha) e Angel's Grace (naoPerdeJogo por efeitoTemporario trava; ficou só o dano que deixa em 1) com falta. Touch the Spirit Realm = exilar `dura enquantoNoCampo` + canalizar como atv zona mão com gatilho atrasado (modelo Eerie Interlude); Divine Visitation = subst ficha `trocaPor` Anjo 4/4; Passionate Archaeologist = Background com habil.gat conjura `de: exilio`. 20 partidas com Ramos: 0 erros.
- lote 64 (fila 631–640): no banco 10 / motor joga 6 — Winds of Abandon (sobrecarga: um básico POR criatura exilada), As Foretold (mágica de qualquer zona, escrito só a mão), Deafening Silence (naoPodeConjurar `cadaJogador` com `limite 1`: conferir se o motor lê o limite) com falta; Walk-In Closet trava (MOTOR: `efeitoTemporario` com est `podeJogar` de cemitério, Forgotten Cellar; e a troca cemitério→exílio de tudo no turno está na falta). Eldritch Immunity/Winds = kw sobrecarga; As Foretold = custoAlternativo `gratis` `limite 1` com vm ≤ marcadores time; Norn's Annex = ataqueCusta {W/P}; Black Sun's Zenith = marcador -1/-1 X em todas + volta ao grimório; Split Up/Warping Wail = modal (Scion 1/1). 20 partidas com Ramos: 0 erros.
- lote 65 (fila 641–650): no banco 10 / motor joga 8 — Witness Protection trava (MOTOR: est contínuo que afeta a criatura equipada/encantada, vira Citizen 1/1 sem habilidades) e Nasty End com falta (compra 3 se a sacrificada era lendária; ficou compra 2). Copy Enchantment = entra como cópia; Dreamstone Hedron = mana CCC + virar/sacrificar compra 3; Sonic Screwdriver = mana "qualquer"; Wound Reflection = perde o que já perdeu no turno; Chart a Course = descarta só se não atacou. 20 partidas com Ramos: 0 erros.
- lote 66 (fila 651–660): no banco 10 / motor joga 6 — Time Warp (mira um jogador; escrito só você), Wild Magic Surge (o controlador revela até achar permanente que divide um tipo e põe no campo), Kozilek's Command (os dois primeiros modos miram jogador) e Earthbender Ascension (earthbend 2 ao entrar) com falta. Crystal Skull = podeOlhar/podeJogar do topo com filtro `historico`; Virtue of Persistence = mover do cemitério `sobControle` voce (Aventura Locthwain Scorn); Kozilek's Command = alvos com `max` X + Scion 0/1; Silundi Vision = cavar 6 com face terreno; Flicker of Fate = exilar e voltar. 20 partidas com Ramos: 0 erros.
- lote 67 (fila 661–670): no banco 10 / motor joga 7 — There and Back Again trava (MOTOR: `modificar` com est naoPodeBloquear só aceita `dura` fimDoTurno; aqui é enquanto a Saga está no campo), One with the Multiverse (mágica grátis também do topo) e Alchemist's Talent (nível 3: dano ao conjurar com mana de Tesouro) com falta. Bootleggers' Stash/Alchemist's Talent = est contínuo com `habil` nos terrenos/Tesouros; Frostcliff Siege = escolher modo Jeskai/Temur (modelo Windcrag Siege); Will of the Jeskai = modal com `maxSe` comandante (modelo Jeska's Will) + flashback temporário; Jidoor = Aventura Overture moe metade do grimório. 20 partidas com Ramos: 0 erros.
- lote 68 (fila 671–680): no banco 10 / motor joga 7 — com falta: Dawn Charm (o modo de anular só vale contra mágica que mira você; filtro 'mira você' não existe), Overpowering Attack (Freerunning) e Everybody Lives! (jogadores não perdem vida nem o jogo). Birthing Pod = buscar com `vm` min/max = vm da sacrificada + 1 e `vel` feitico; Reckless Impulse = cavar para o exílio + jogar até o próximo turno seu; Crippling Fear = escolher tipo e `nao:[escolhido]`; Overpowering Attack = desvirar quem `atacouNoTurno` + faseExtra. 20 partidas com Ramos: 0 erros.
- lote 69 (fila 681–690): no banco 10 / motor joga 8 — com falta: Single Combat (você também fica sem conjurar criatura/planeswalker; `naoPodeConjurar` com filtro só vale para oponentes no motor) e Airbender Ascension (airbend só exila; falta conjurar por {2}). Single Combat = sacrificar com qtd = quantas −1 por jogador (`ctrl` cadaAtual); Sudden Spoiling = efeitoTemporario com est contínuo `tiraTudo` + pt [0,2] nas criaturas do jogador-alvo; Teferi, Master of Time = lealdade com `vel` instantaneo; Will of the Mardu = modelo Will of the Jeskai; Coldsteel Heart = entra virado + escolher cor + mana `escolhida`. 20 partidas com Ramos: 0 erros. Total 690 no banco / 497 joga.
- lote 70 (fila 691–700): no banco 10 / motor joga 2 — travam Super State (MOTOR: est contínuo `afeta equipada` com P/R base 9/9) e Liliana of the Dark Realms (MOTOR: emblema com `habil` nos Pântanos; efeitoTemporario contínuo não aceita habil). Com falta: Minas Morgul (shadow), Improvisation Capstone (soma de vm ≥ 4 e Paradigm), Glimpse the Impossible (Eldrazi Spawn no fim), Rise of the Eldrazi (não pode ser anulada), Rise of the Witch-king (só se sacrificou, outra carta) e Hagra Mauling (desconto sem básico). Snapshot Nekusar: troca do Seizan passa a ser Hagra Mauling (antes Kazuul's Fury). Wrenn's Resolve = modelo Reckless Impulse; Laughing Mad = custoAd descartar + flashback. 20 partidas com Ramos: 0 erros. Ramo trouxe a origin/main v0.121.0 (lotes 67–69) antes do lote 70. Total 700 no banco / 499 joga.
- lote 71 (fila 701–710): no banco 10 / motor joga 8 (depois do conserto do lote 72) — trava Karn, the Great Creator (MOTOR: `animar` com dura proximoTurnoSeu). Com falta: Aetheric Amplifier (dobrar marcadores). Final Showdown: o 2º modo escolhe sem mirar com `em:{um:…}` (consertado no lote 72). Carnelian Orb = mana com `aoGastar` em Dragão (pressa); Insight Engine = marcador charge + comprar pela conta; Aura of Silence = aumentaCusto para artefato/encantamento do oponente; Strength of the Harvest = Aura modal com terreno, +X/+X por criatura e/ou encantamento (`ou`); The Key to the Vault = modelo do cavar pelo dano + jogar grátis; Final Showdown = Spree com `custoModos`. 20 partidas com Ramos: 0 erros. Total 710 no banco / 506 joga.
- lote 72 (fila 711–720): no banco 10 / motor joga 9 — com falta: Imposter Mech (a cópia vira Veículo com tripular 3). Combat Research = Aura com `habil` gat + est com `se objBate` lendária (resguardo {1}); Season of Weaving = modelo Season of Gathering (`pontos`/`maxPontos`/`repete`, cópia com `copiaDe:{um}`); Flare of Cultivation = custoAlternativo do Flare + buscar com destinos (Cultivate); Doom Blade = cor sem B (modelo Snuff Out); Bloodline Bidding = convocar + escolher tipo + mover do cemitério. Final Showdown (lote 71) consertado: `em:{um:…}` no lugar do alvo. 20 partidas com Ramos: 0 erros. Total 720 no banco / 516 joga.
- lote 73 (fila 721–730): no banco 10 / motor joga 6 — travam Oko, Thief of Crowns (MOTOR: efeitoTemporario contínuo com `afeta {alvo}` e P/R base, para o +1 Alce 3/3) e Dance of the Dead (MOTOR: Aura que encanta carta no cemitério, como Animate Dead). Com falta: Oko (−5 troca controle; o motor dá a um oponente), Sunforger (desanexar é custo; conjura do grimório passando pelo exílio) e Starfall Invocation (volta qualquer criatura sua do cemitério, não só as destruídas). Greed = custo com `vida`; Spiteful Banditry = dano X ao entrar + Tesouro com `limite umaPorTurno`; Deathreap Ritual = passo final de cada jogador com `morbid`; Kindred Summons = escolher tipo + cavar `ateAchar` com qtd = quantas do tipo (modelo Empty the Laboratory); Broken Bond = modelo Eureka Moment. 20 partidas com Ramos: 0 erros. Total 730 no banco / 522 joga.
- lote 74 (fila 731–740): no banco 10 / motor joga 3 — com falta: Rest in Peace (fichas também; o filtro é de carta), Constant Mists (recompra), Slaughter the Strong (manter criaturas até soma de poder 4: só falta, sem fx), Manabarbs (dano ao controlador do terreno), Virtue of Knowledge (a cópia só de habilidade sua), Not of This World (só o que mira permanente sua; desconto de {7}) e Turntimber Symbiosis (marcadores depois de entrar). Virtue of Knowledge = aventura + `dobraGatilho` evs entra; Vraska's Fall = sacrificar criatura ou planeswalker + marcador poison; Turntimber = modelo Agadeem (MDFC com vida 3) + cavar 7. 20 partidas com Ramos: 0 erros (testes já pelo `raiox-pesado`). Total 740 no banco / 525 joga.
- lote 75 (fila 741–750): no banco 10 / motor joga 6 — trava Arcane Bombardment (MOTOR: exilar `aleatorio` com `comEste`; e falta as cópias conjuradas de graça). Com falta: Chthonian Nightmare (pagar X de energia), Together Forever (gatilho atrasado "quando ela morrer neste turno") e Grist, the Hunger Tide (é criatura fora do campo; repetir se moeu Inseto). Energia = marcador `energy` no jogador; Glittering Stockpile = marcador stash + escolher cor e mana pela conta; Dawn of Hope = ganhaVida com `pagando`; Grist −2 = sacrificar talvez + reflexo; Pyrohemia = dano em todas as criaturas e em cada jogador; Dictate of the Twin Gods = subst dano `mult` 2 (modelo Fiery Emancipation). 20 partidas com Ramos: 0 erros. Total 750 no banco / 531 joga.
- lote 76 (fila 751–760): no banco 10 / motor joga 7 — trava Professor Onyx (MOTOR: `perderVida` com `aMenosQue` quem cadaAtual, no −8 escrito 7 vezes). Com falta: Inscription of Abundance (com chute escolhe quantos quiser) e Invert Polarity (moeda; escrito só como anular). Crackling Doom/Onyx −3 = sacrificar com `maiorPoder`; Outpost Siege = modelo Windcrag Siege (Khans/Dragons) + Reckless Impulse; Force of Despair = modelo Force of Vigor + `entrouNoTurno`; Assemble the Legion = marcador muster + fichas pela conta; The Indomitable = podeJogar do cemitério com 3+ Piratas/Veículos virados. 20 partidas com Ramos: 0 erros. Ramo trouxe a origin/main v0.123.0 depois do lote 75 (check, Vitest e valida ok). Total 760 no banco / 538 joga.
- lote 77 (fila 761–770): no banco 10 / motor joga 7 (nenhuma trava). Snapshot de trocas atualizado (vitest -u só do analise.test.ts): Bow of Nylea, antes lido pela regex, deixou de ser sugerido em 3 decks (Mothman, Hakbal, Bumbleflower). Com falta: Ichormoon Gauntlet (marcador de qualquer tipo em qualquer permanente; escrito só lealdade em planeswalker), Aminatou's Augury (uma mágica de cada tipo; escrito como todas) e Ral, Crackling Wit (emblema de tempestade: efeitoTemporario contínuo em mágica na pilha trava o motor). Ichormoon = `habil` atv de lealdade nos planeswalkers; The Queen of Dale = recrutar com `primeiraNoTurno` + ficha se `objBate anterior` não-terreno (modelo Lethal Scheme); Black Mage's Rod = ficha Herói + `anexar` a `criadas`; Neoform = modelo Birthing Pod com `custoAd` + marcador em `anterior`; Llanowar Reborn = enxerto com duas `subst` de entrada (virada e marcadores juntos travam o motor) + `moverMarcador` para `doEvento`; Abundant Countryside = mana `so` criatura. 20 partidas com Ramos: 0 erros. check 0 erros, Vitest ok, valida 0 erros. Total 770 no banco / 545 joga.
- lote 78 (fila 771–780): no banco 10 / motor joga 5 (nenhuma trava). Com falta: Expropriate (votação do Council's dilemma; escrito 1 turno extra), Wand of Wonder (d20 → X de 1 a 3; escrito pode conjurar todas as exiladas), Reiterate (sem recompra no esquema), Emeritus of Woe (ficar preparada se 2+ criaturas morreram no turno) e Transpose (a ficha só se conjurada da mão; sai também no rebote). Wand of Wonder = `cavar` com `ateAchar` em cada oponente + `jogar` `lembrada` (modelo Improvisation Capstone); Two-Handed Axe = aventura + `modificar` `doEvento` com `conta de:"evento" o:"poder"` (de:"doEvento" não valida); The Seriema = estação com est 7+; Manor Gate = escolher cor na entrada. 20 partidas com Ramos: 0 erros. check 0 erros, Vitest ok (sem snapshot novo), valida 0 erros. Total 780 no banco / 550 joga.
- lote 79 (fila 781–790): no banco 10 / motor joga 9 (nenhuma trava). Com falta: Lair of the Hydra ("X can't be 0"). Court of Ambition = duas manutenções com `se monarca` true/false e `repetirCada` cadaOponente + `perderVida` `aMenosQue` cadaAtual descartar (o aMenosQue com cadaAtual fora do repetirCada trava o motor: é o caso do Professor Onyx); Urabrask's Forge = ficha X/1 com o gatilho de sacrificar no fim (modelo Kiki-Jiki); Eldrazi Confluence = modal com o modo de alvo triplicado e `repete` só no da ficha (modelo Fiery Confluence); Powerbalance = `jogar` `topo` com `vm igual conta de:"evento" o:"vm"`; Timeless Lotus = cinco `mana` numa atv. 20 partidas com Ramos: 0 erros. check 0 erros, Vitest ok (sem snapshot novo), valida 0 erros. Total 790 no banco / 559 joga.
- lote 80 (fila 791–801; Beamtown Beatstick, 798, já estava no banco desde o lote Stangg 1, entrou Escape to the Wilds, 801): no banco 10 / motor joga 8. Travadas: Roiling Vortex (`efeitoTemporario` com `naoGanhaVida`: "can't gain life this turn"), Momentous Fall (`ganharVida.qtd` com `conta de:"sacrificadas" o:"resist"`). Ghoulish Impetus = `incitado` + `gatilhoAtrasado` final devolvendo a Aura; Heartless Summoning = `reduzCusto` 2 nas criaturas na pilha + continuo −1/−1; Pemmin's Aura = quatro atv na `equipada` (a última modal +1/−1 ou −1/+1); Kabira Takedown = dano `quantos` criaturas suas + face terreno; Sea Gate = modelo Thriving; Escape to the Wilds = `cavar` 5 + `jogar` `proximoTurnoSeu` + `terraExtra`. 20 partidas com Ramos: 0 erros. check 0 erros, valida 0 erros. Total 800 no banco / 567 joga.
- lote 81 (fila 802–811): no banco 10 / motor joga 5. Travadas: Mnemonic Betrayal (devolver ao cemitério no final "se ainda estiverem exiladas" + exila a si), Wrenn and Realmbreaker (+1 anima até o seu próximo turno; −2 moer escrito como olhar 3), Temporal Mastery (exila a si ao resolver), Lifestream's Blessing (maior poder contado ao conjurar), Lim-Dûl's Vault (repetir pagando 1 de vida; escrito como vidência 5). Soul's Fire = dano com fonte no alvo 0; Black Dragon Gate = modelo Thriving; Bite Down, Jwari Disruption, Villainous Wealth sem lacuna. 20 partidas com Ramos: 0 erros. check 0 erros, valida 0 erros, Vitest 900 ok. Total 810 no banco / 572 joga.
- lote 82 (fila 812–821): no banco 10 / motor joga 5. Travadas: Fated Firepower (subst dano `soma` só aceita número, não a contagem de marcadores; Torbran também não joga: `subst dano soma` falta no motor), Cunning Rhetoric (filtro `atacando` não tem 'voce', lê qualquer ataque do oponente; `jogar.qualquerCor` falta no motor), Twinferno (gatilho atrasado "neste turno" sem fim), Estrid's Invocation (a cópia não ganha a habilidade de piscar na manutenção), Ascend from Avernus (exila a si). Leechridden Swamp / Mistveil Plains = atv com `se` contando permanentes da cor; Mind's Dilation = conjura `primeiraNoTurno` + cavar + jogar grátis; Tyvar = `ativaComoPressa` + lealdade; Emeria's Call = MDFC modelo Agadeem. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 900 ok. Total 820 no banco / 577 joga.
- lote 83 (fila 822–831): no banco 10 / motor joga 5. Travadas: Ringsight (filtro sem 'compartilha cor com uma lendária sua': busca qualquer carta), Saheeli, Sublime Artificer (−2 vira cópia até o fim do turno: copiarPermanente sem alvo/duração), The Mind Stone (aproveitar/∞ fora do esquema, modelo Soul Stone), Tragic Arrogance (quem escolhe o que fica é você, o motor deixa cada jogador escolher), Folio of Fancies (motor: `repetirCada` com moer pela mão de cada oponente, igual Maddening Cacophony). Hull Breach = modal com 2 alvos no modo 3; Traumatize = moer metade (modelo Jidoor); Retreat to Hagra = landfall modal; Planar Engineering = sacrifica 2 terrenos + 4 básicos virados. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 900 ok. Total 830 no banco / 582 joga.
- lote 84 (fila 832–841): no banco 10 / motor joga 7. Travadas: Expel the Interlopers (motor: `escolher o:numero` + destruir com poder ≥ escolhido), Court of Cunning ("any number of target players" escrito como cada oponente), Germination Practicum (Paradigm, modelo Improvisation Capstone). Vat of Rebirth = marcadores de óleo + `tirarMarcador` no custo, vel feitiço; Firdoch Core = metamorfo + animar 4/4; Parasitic Impetus = modelo Ghoulish Impetus; Infectious Bite = dano com `fonte` alvo 0 + veneno. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 900 ok. Total 840 no banco / 589 joga.
- lote 108 (fila 1072–1081): no banco 10 / motor joga 5. Travada no motor: Lake of the Dead (`subst entra muda para cemiterio` com `aMenosQue` sacrificar Pântano; o desvio só aceita descartar). Com falta: Teyo, Geometric Tactician (−2 esquerda/direita: ataque só ao oponente mais próximo), Teferi, Who Slows the Sunset (+1 vira os alvos dos outros: escrito só com os seus; emblema −7 sem o desvirar na etapa de desvirar do oponente), Doors of Durin (atropelar/resistência a magia com Dwarf/Elf), Aerial Surveyor (condição 'o defensor tem mais terrenos'). Formas: Haystack = `fasear` alvo (modelo Robe of Stars); Doors of Durin = gat `atacantesDeclarados` + vidência 2 + `mover` do topo `virada atacando` (modelo Kaalia); Resonating Lute = `continuo` em terrenos com `habil.atv` de mana `umaCor so instantânea/feitiço` + compra com mão ≥ 7; Robe of the Archmagi = 2 kw equipar (um com filtro Shaman/Warlock/Wizard) + gat dano de combate `conta de evento o dano`; Hex Magic = exilar a mão + comprar `de resultado` + `jogar lembrada proximoFinalSeu` (modelo Haste Magic); Flickering Hound = conjura criatura → pisca (modelo Ephemerate). 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 920 ok. Total 1077 no banco / 742 joga.
- lote 109 (fila 1082–1091): no banco 10 / motor joga 8. Com falta: Expansion Algorithm (proliferar X vezes: escrito uma vez, proliferar não tem quantidade), The Everflowing Well (Myriad Pools: a outra permanente vira cópia da magia paga com a mana dela). Formas: Entropic Battlecruiser = `estacao` + 1+ gat `descarta` do oponente perde 3 + ataca `repetirCada` cadaOponente descarta 1 / perde 3 se `resultado` = 0; Horn of Valhalla = `afeta equipada` p/r por criaturas suas + aventura Ysgard's Call fichas X; Hoard Hauler = Tesouros por artefato `ctrl doEvento`; Dancing from Dark to Dawn = marcadores pela `vm` do evento + landfall Bear; Tomb Fortress = `exilarEste` `vel feitico` moer 4 + `mover` criatura do cemitério; Samut = `continuo` dá `segundoDividido` às suas instantâneas/feitiços na pilha; The Everflowing Well = duplaFace, descend 8 como `fase manutencao` com 8 permanentes no cemitério → `transformar`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 920 ok. Total 1087 no banco / 750 joga.
- lote 110 (fila 1092–1101): no banco 10 / motor joga 2. Com falta: Maelstrom Nexus (primeira mágica do turno escrita como 'só uma mágica conjurada neste turno'), Restless Spire (primeiro ataque só no seu turno), Calix, Destiny's Hand (−3 sem a volta quando o encantamento sai), Xenagos, the Reveler (+1 qualquer combinação de {R}/{G}), Minsc & Boo (−2: sacrifício como custo; compra X se Hamster ficou de fora), Elspeth Resplendent (+1 escolha do marcador de habilidade: escrito voar), Karn, Scion of Urza (oponente escolhe e marcador de prata), Jace, the Perfected Mind (compleated; −X). Formas: Shefet Dunes = custo `vida` 1 para {W} + sacrificar Deserto `vel feitico`; Restless Vents = descartar `talvez` → comprar `se pagou`; Karn −2 = Construct com `continuo` por artefatos (modelo Digsite Engineer); Jace −2 = `de jogadores o cemiterio min 20`; Minsc −2 = `de sacrificadas o poder`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 920 ok. Total 1097 no banco / 752 joga.
- lote 111 (fila 1102–1111): no banco 10 / motor joga 4. Com falta: Realm of Koh (Spirit só não bloqueia/é bloqueado por não-Spirit: escrito 'não pode bloquear'), The Wandering Emperor (lealdade como instantânea no turno em que entrou), Sultai Charm (criatura monocolorida), Spear of Heliod (só criatura que te causou dano neste turno), Karoo (sacrifica se não devolver Planície), Karn, Living Legacy (−1 pagar qualquer mana; −7 emblema com habilidade ativada). Formas: Bant Charm = modal com `mover` ao fundo e `anular` instantânea; Archangel Elspeth −2 = `modificar` sub Angel + voar `dura sempre`; Nihil Spellbomb = `vaiCemiterio de campo` + comprar `pagando {B}`; Hidden Cataract = `descobrir` 4 `vel feitico`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 920 ok. Total 1107 no banco / 756 joga.
- lote 112 (fila 1112–1121): no banco 10 / motor joga 4. Com falta: Jeska, Thrice Reborn (lealdade inicial = vezes que conjurou comandante da zona de comando, escrita 0; 0: triplica dano de combate a oponente; −X), Kaito, Bane of Nightmares (criatura Ninja 3/4 com resguardo no seu turno; 0 compra 1 por oponente que perdeu vida, escrito sempre 1), Sandstone Needle (marcadores de esgotamento por gatilho; tirar é efeito, não custo), The Kami War (cap. III exila e volta transformada; quem escolhe no O-Kagachi é o defensor), Pact Weapon (Equipar—descartar como habilidade que anexa), Aether Refinery (paga toda a energia; ficha 0/0 com marcadores). Travadas: Pact Weapon e O-Kagachi (modificar/perderVida com VM da carta lembrada), Pact Weapon (comprar.revelar).
- lote 113 (fila 1122–1131): no banco 10 / motor joga 7. Com falta: Chandra, Flameshaper (+2: escolhe UMA das três exiladas, escrito pode jogar as três), Sarkhan the Masterless (gatilho só para quem ataca você ou seus planeswalkers, escrito qualquer criatura de oponente; 1 de dano por Dragão, escrito um dano só), Invasion of Segovia (regras do Cerco; Caetus dá convocar às mágicas não criatura).
- lote 174 (fila 1732–1741): no banco 6 / motor joga 3 — The Unluckiest Planeswalker, Greensleeves, Red Mana Battery, White Mana Battery, Green Mana Battery, Standard Procedure; fim da fila
- lote 173 (fila 1722–1731): no banco 10 / motor joga 6 — Heart of Yavimaya, Spatial Anomaly, Horn of Ramos, Foriysian Totem, Blue Mana Battery, Dyfed, the Guiding Hand, Ravaged Highlands, Naked Singularity, Black Mana Battery, Weatherseed Totem; sem trava
- lote 172 (fila 1712–1721): no banco 10 / motor joga 9 — Temporal Anomaly, Bog Wreckage, Basri, Devoted Paladin, Gaseous Anomaly, Thunder Totem, Mu Yanling, Celestial Wind, Artificial Anomaly, The Beacon of Kahless, Seafloor Debris, Timberland Ruins; sem trava
- lote 171 (fila 1702–1711): no banco 10 / motor joga 7 — Thomil, the Destroyer, Rustic Clachan, Sultai Monument, Invasion of Kylem, Subspace Anomaly, Abandoned Outpost, Altar of Shadows, Hellion Crucible, D-7 Battle Cruiser, Tezzeret, Cruel Machinist; sem trava
- lote 170 (fila 1692–1701): no banco 10 / motor joga 5 — Invasion of Pyrulea, Rowan, Fearless Sparkmage, Temur Monument, Fountain of Cho, Jiang Yanggu, Keldon Necropolis, Chronatog Totem, Mercadian Bazaar, Invasion of Xerex, Teferi, Timeless Voyager; sem trava
- lote 169 (fila 1682–1691): no banco 10 / motor joga 7 — Dune Drifter, Tooth of Ramos, Garruk, Savage Herald, Jeskai Monument, Sorin, Vampire Lord, Starnheim Memento, Icatian Store, Vivien of the Arkbow, Skull of Ramos, Elspeth, Undaunted Hero; sem trava
- lote 168 (fila 1672–1681): no banco 10 / motor joga 5 — Prahv, Keldon Megaliths, Invasion of Muraganda, Unscythe, Eye of Ramos, Hollow Trees, Daru Encampment, Rushwood Grove, Invasion of Lorwyn, Vivien, Nature's Avenger; sem trava
- lote 167 (fila 1662–1671): no banco 10 / motor joga 4 — Invasion of Kamigawa, Heart of Ramos, Transwarp Hub, Tolaria, Grand Master of Flowers, Turntimber Grove, Invasion of Ulgrotha, Cloudspire Skycycle, Invasion of Azgol, Orzhova; trava Grand Master of Flowers
- lote 166 (fila 1652–1661): no banco 10 / motor joga 5 — Balduvian Trading Post, Sand Silos, Getaway Barrel, U.S.S. Voyager, Gideon the Oathsworn, Q Continuum, Saprazzan Cove, Teferi's Isle, Meltstrider's Gear, Tundra Tank; terrenos de armazenamento com tirarMarcador umOuMais; faltam faseamento, prevenção do +2 de Gideon, criatura ao acaso do Barrel
- lote 165 (fila 1642–1651): no banco 10 / motor joga 7 — trava Tibalt, the Fiend-Blooded (pedido MOTOR: `dano.qtd` com `conta de {alvo} o mao` — mão do jogador alvo — não existe em src/motor/contagem.ts). Com falta: Invasion of Moag (Cerco), Tomb of Urami (sacrificar todos os seus terrenos é CUSTO; escrito como efeito). Formas: Subway Train = `reflexo` `pagando` {G} → busca básico; Tangleroot = conjura `cadaJogador` criatura → `mana quem doEvento`; Tomb of Urami = mana + dano em você `se` sem Ogro; Nissa −4 = cavar 2 terrenos campo, resto mão; Tibalt −6 = ganharControle `todos` + desvirar + pressa. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1620 no banco / 1105 joga.
- lote 164 (fila 1632–1641): no banco 10 / motor joga 8 — nenhuma trava. Com falta: Dwarven Hold (pode não desvirar; tirar N marcadores de armazenamento = N {R}, escrito como {T}: {R}), Novel Nunchaku (a luta é desencadeada reflexa: o 2º alvo escolhido depois de anexar; escrito com os dois alvos na entrada). Formas: Grim Reaper's Scythe = `saiCemiterio` grupo + custo sacrificar `f/qtd 2` + marcador finality; Everything Pizza = três alvos (jogador, qualquer alvo, criatura `min 0`); Vivien's Arkbow = cavar X com `vm max X`; Hunter's Axe = `habil` com gat ataca `modal` atropelar/toque mortífero; Shuttlecraft Galileo = Estação 6+ voar + ataca dá voar a até 7 atacantes. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1610 no banco / 1098 joga.
- lote 163 (fila 1622–1631): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Shelldock Isle (a condição vale para qualquer grimório com 20 ou menos; escrito só o seu), Invasion of Eldraine (Cerco), Gideon, Martial Paragon (0: prevenir o dano a ele no turno), Bag of Tricks (rolar d8 e revelar até criatura com esse VM), Bottomless Vault (pode não desvirar; tirar N marcadores de armazenamento = N {B}, escrito como {T}: {B}). Formas: Spacecraft com Estação = `est` contínuo com `se` conta de marcadores de carga ≥6 (U.S.S. Discovery, U.S.S. Enterprise-A); Worzel −1 = cavar 6 `ou` planeswalker / Planície básica. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1600 no banco / 1090 joga.
- lote 162 (fila 1612–1621): no banco 10 / motor joga 5 — trava Abzan Monument (pedido MOTOR: `resist junta maior` não existe em DO_CONJ, src/motor/contagem.ts). Com falta: Soldevi Excavations, Fungal Reaches, Invasion of Belenon (Cerco), Federation Resupply (Beam me up). Formas: Vulshok Factory = ficha com pt `conta` de marcadores de carga; Genesis Device = sacrificar `ate qualquer` + buscar `conta` das sacrificadas; Maturation Chamber = ficha com `qtd conta` de carga. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1590 no banco / 1085 joga.
- lote 161 (fila 1602–1611): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Pestilent Cauldron (os 4 alvos do mesmo cemitério; Restorative Burst exila-se), Great Gilded Boat (recrutar: ficha se o descartado não for terreno), Chandra, Pyrogenius (−10 alvo planeswalker), Liliana, the Necromancer (−7 as do cemitério escolhidas na resolução; escrito como alvo, `sobControle voce` — `ctrl` não vale no mover), Vivien, Arkbow Ranger (−5 de fora do jogo). Formas: Mu Yanling −10 = virar `todos` criaturas de oponente + `turnoExtra`; Legacy Weapon = subst `vaiCemiterio emVez` grimório + embaralhar; Pestilent Cauldron = moer `conta de turno o vidaGanha` + Pest com gat morre; Vivien +1 = marcador em alvos `dividir`; Vivien −3 = dano `conta de {alvo 0} o poder` com `fonte`; Bard's Bow = ficha + anexar `criadas`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1580 no banco / 1080 joga.
- lote 160 (fila 1592–1601): no banco 10 / motor joga 5 — trava: Together as One (o motor não lê `conta de este o coresPagas` no comprar/dano/ganharVida; a Painful Truths já trava pelo mesmo motivo) → pedido de motor. Com falta: Kjeldoran Outpost (sacrificar Plains ou ir ao cemitério; escrito como gatilho ao entrar, modelo Lotus Field), Invasion of Regatha (Cerco; alvo batalha), Aegis of the Legion (escudo ao usar mentor), Vraska, Scheming Gorgon (−10 perde o jogo ao sofrer dano). Formas: Ni'Var Science Academy e Quark's Bar = modelo The Unicomplex (função `lenta`); Disciples of the Inferno = 2 subst `dano por {nao Creature, ctrl voce} soma 2` (oponente / criatura ou batalha) + `proeza`; Gruul War Plow = est atropelar + animar 4/4; Nissa −10 = cavar 10 `pega ate 10` [Creature, Land] para campo. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1570 no banco / 1075 joga.
- lote 159 (fila 1582–1591): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Invasion of Dominaria, Invasion of Kaladesh e Invasion of Vryn (Cerco; Overloaded Mage-Ring copiar mágica), Spawning Pool (o {B}: regenerar só existe enquanto é criatura — animar não dá habilidade ativada; escrito como habilidade do terreno). Formas: Rope = est `bloqueadaPorUmSo afeta equipada` + sacrificar para comprar; Nissa Revane = buscar `nome Nissa's Chosen` / `qtd ate qualquer` Elfos; Ajani −3 = exilar + ganharVida `quem controlador em alvo`; Mardu Monument = 3 fichas + `modificar em criadas` ameaça e pressa; Aetherwing = `ptDefinido` por artefatos seus; Fogwell's Gym = custo `descartar 1`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1560 no banco / 1070 joga.
- lote 158 (fila 1572–1581): no banco 10 / motor joga 5 — travas corrigidas: descartar a mão é `qtd maoInteira` (`tudo` trava o motor) — Chandra Ablaze −2, emblema do Sarkhan, the Dragonspeaker e também Wheel of Misfortune (lote 42) consertada. Com falta: Chandra Ablaze (+1 dano só se o descartado for vermelho), Haunted Screen ({7} uma vez só), Ellywick Tumblestrum (−2 vida se lendária; −7 emblema de masmorras), Foul Roads (Pilot tripula como +2), Sarkhan (+1 deixa de ser planeswalker). Formas: Detective's Satchel = 2 Clue + atv `se conta de turno o sacrificadas f Artifact min 1`; Earthrumbler = custo `exilarDe cemiterio` + animar; Elspeth, Sun's Nemesis = `fuga` com `exilar 4`; Federation Outpost = modelo The Unicomplex (lote 153); Jace −8 = `repetirCada` mão e cemitério ao grimório + embaralhar. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1550 no banco / 1064 joga.
- lote 157 (fila 1562–1571): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Ashiok, Wicked Manipulator (pagar vida vira exilar do topo; fichas com gatilho condicional; −7 soma de VM no exílio), Raven Clan War-Axe (procurar também no cemitério), Rocketeer Boostbuggy (Exhaust uma vez só), Rowan Kenrith (+2 ataque obrigatório no turno do outro; −8 emblema de copiar habilidade; Partner with). Formas: Anthropological Mission = gat conjura `nao Creature` + marcador quest + comprar + descartar `se quest max 2` (conta depois do marcador); Madblind Mountain = atv `se existe {cor R, ctrl voce} min 2`; Umara Wizard = MDFC com gat conjura `ou [Instant/Sorcery, sub Wizard]`; Rowan −2 = dano `todos {Creature virada ctrl alvo}`. Snapshot da análise mudou (vivi-ornitier/spellslinger: Umara Wizard deixou de ser sugerida, entram Arcane Infusion e Nezahal) — atualizado. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1540 no banco / 1059 joga.
- lote 156 (fila 1552–1561): no banco 10 / motor joga 6 — trava corrigida: Smoldering Spires com `efeitoTemporario est naoPodeBloquear afeta {alvo:0}` trava o motor → `modificar em alvo est [naoPodeBloquear afeta este]`. Com falta: Stensia Bloodhall (alvo planeswalker), Infinite Guideline Station (contar permanentes multicoloridas), Invasion of Ravnica (Cerco; 'não exatamente duas cores'), Chandra Nalaar (−X lealdade variável; alvo planeswalker). Formas: Borg Scout Sphere = `estacao` 6+ com `tipoTodos [Artifact, Creature]` voando; Explorer's Cache = subst entra com 2 +1/+1, gat morre `comMarcador +1/+1`, `moverMarcador` para alvo; Ajani −9 = marcador `conta de voce o vida`; Chandra Nalaar −8 = dano em `todos {Creature ctrl alvo}`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1530 no banco / 1053 joga.
- lote 155 (fila 1542–1551): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Gideon, Champion of Justice (0: prevenir dano a ele), Garruk, Veiled Butcher (−2 Besta só se você sacrificou; −3 compra condicional), Chandra, the Firebrand (−2 copiar a próxima instantânea/feitiço), Master's Guide-Mural (Craft escrito como transformar; condição da Manufactory). Formas: Jaya = subst `dano por {cor R, ctrl voce, outro} muda soma 1` (modelo Torbran/Fiery Emancipation); Garruk = subst `vaiCemiterio` de criatura de oponente `para exilio` (modelo Rest in Peace); Gideon 0 = animar `p/r conta de este o marcadores marc loyalty`; Gideon +1 = marcador loyalty `conta de {Creature ctrl alvo}`; Chandra Novice −1 = lealdade com `deMana`; Colossal Dreadmask = GERME; Galadhrim Bow = anexar + desvirar alvo. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1520 no banco / 1047 joga.
- lote 154 (fila 1532–1541): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Boommobile (mana só para habilidades; Exhaust uma vez só), Damocles Base (escolha vilã: escrito só o sacrifício de criatura não-ficha), Invasion of Karsus (Cerco), Ether (copiar a próxima instantânea/feitiço), Magosi, the Waterveil (pular turno / turno extra). Formas: Drach'Nyen = exilar alvo ao entrar + est continuo equipada `p conta de {exiladaPorEste} o poder` + ameaça; Refraction Elemental = `resguardo pagar vida 2` (não `custo`); Ether = custo `exilarEste`; Nomad Stadium = modelo Cabal Pit (CEM7); Boommobile = mana `qualquer qtd 4` (uma cor só por padrão) + atv `x:1` dano X. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1510 no banco / 1041 joga.
- lote 153 (fila 1522–1531): no banco 10 / motor joga 4 — nenhuma trava (Mu Yanling −8 ficou com fx vazio: o efeitoTemporario de emblema com est vazia trava o motor). Com falta: Saltcrusted Steppe (tirar X marcadores de armazenamento), Chandra, Pyromaster (+1 alvo planeswalker e criatura do mesmo jogador; −7 três cópias grátis), Mu Yanling, Sky Dancer (+2 perde voar; −8 emblema das Islands), Shore Leave Planet (vira cópia de criatura), Lavabrink Floodgates (marcadores de ruína por jogador e 6 em cada criatura), Invasion of Ixalan (Cerco). Formas: Pursue the Past = descartar talvez + comprar 2 `se pagou` + flashback; Dwarven Shortsword = ficha + `anexar a criadas`; The Unicomplex = subst virada se `existe outro Land max 1` + gat com o mesmo teste ao contrário e `op modal` (criatura do cemitério ao grimório / vigiar 1); Mascot Exhibition = 3 fichas. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1500 no banco / 1036 joga.
- lote 152 (fila 1512–1521): no banco 10 / motor joga 10 — nenhuma trava, nenhuma falta. Formas: Type-03 Borg Vessel = `estacao` 7+ (criatura voadora + gat conjura com o mesmo `se`) e reduzCusto de artefatos; Vicious Rivalry = `custoAd vida X` + destruir `todos ou [Artifact, Creature] vm max X`; Svogthos = animar + est `ptDefinido` (cartas de criatura no seu cemitério); Liliana, Death Mage −7 = perderVida `conta de {f: Creature dono alvo cemitério} mult 2` (`conta de {alvo} o cemiterio` o motor não lê); Liliana −3 = perderVida `quem controlador em alvo`; Akoum Warrior = MDFC criatura/terreno; Memorial to Unity = modelo Pictures of Spider-Man. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1490 no banco / 1032 joga.
- lote 151 (fila 1502–1511): no banco 10 / motor joga 4 — nenhuma trava. Com falta: Chandra, Flame's Catalyst (−8 conjurar grátis da mão), Invasion of Mercadia e Invasion of Ergamon (Cerco), Lukka, Coppercoat Outcast (+1 conjurar do exílio com Lukka; −2 revelar até VM maior), Will Kenrith (+2 base 0/3 sem habilidades; −2 redução para o jogador; −8 emblema do jogador alvo), Jared Carthalion (−3 marcadores = nº de cores, escrito 1; −6 só multicolorida). Formas: Pictures of Spider-Man = cavar 5 `pega ate 2` criaturas `para mao` + `resto grimorio aleatorio` (sem o `para` o motor trava); Lukka −7 = dano em cada oponente `conta de {f: suas} o poder junta soma`; Kyren Flamewright = custo `descartar 1` + 2 Elementais e +1/+0 com pressa; Truga Cliffcharger = descartar talvez + buscar `ou` [Land, Battle] `se pagou`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1480 no banco / 1022 joga.
- lote 150 (fila 1492–1501): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Sarkhan, Dragonsoul (−3 também em planeswalker), Calciform Pools (tirar X marcadores de armazenamento por mana), Wild Roads (Piloto tripula como +2), Chandra, Heart of Fire (−9 buscar e conjurar as vermelhas; só a mana escrita). Formas: Arlinn = subst entra `sub [Wolf, Werewolf]` com marcador +1/+1 a mais; Atmospheric Greenhouse = `estacao` 8+ criatura voadora com atropelar; Chandra, Bold Pyromancer −7 = dano no jogador alvo + `todos` criatura/planeswalker `ctrl alvo`; Sarkhan −9 = buscar Dragões `qtd ate qualquer`; Chandra +1 = descartar `maoInteira` + cavar 3 e jogar no turno. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1470 no banco / 1018 joga.
- lote 149 (fila 1482–1491): no banco 10 / motor joga 6 — Starlit Sanctum trava (o motor não conta `sacrificadas o resist`). Com falta: Invasion of Alara (Cerco; exilar até duas não-terreno de VM ≤ 4, escrito como revelar 2; dividir marcadores), Gideon's Memorial (da mão também em criatura bloqueando), Chaos Shrine's Black Crystal (marcador de finalidade). Formas: Centaur Garden = limiar como `atv.se existe f cemitério min 7` (a `conta de {f}` em atv.se o motor não lê) + mana com dano 1; Gideon's Memorial = mana `so Planeswalker` + `descartarEste` com `zona mao`; Awaken the Maelstrom = ficha `copiaDe um`; Instrument of the Bards = buscar `vm min=max` marcadores harmony + Tesouro `se objBate anterior Legendary`; Ark of Hunger = saiCemiterio `grupo` + moer e jogar a lembrada. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1460 no banco / 1012 joga.
- lote 148 (fila 1472–1481): no banco 10 / motor joga 7 — nenhuma trava. Com falta: Moonring Island (olhar o topo do grimório do jogador alvo), Case of the Shattered Pact (resolver com cinco cores), Jaya, Fiery Negotiator (−1 escolher uma das duas; −2 dano por atacantes). Formas: Royal Talon Fighter Jet = subst entra com X marcadores + gat entra/ataca Soldados `conta de este o marcadores marc +1/+1`; Glowcap Lantern = equipada `habil.gat` ataca → `explorar este` + podeOlhar o topo; Broodheart Engine = vigiar na manutenção + alvo `ou` [Creature, Vehicle] no cemitério; Grove of the Guardian = custo `virarOutros qtd 2`; Jaya −8 = emblema com `copiarMagica qtd 2`; Jace −9 = ganharControle alvos 0–3. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1450 no banco / 1006 joga.
- lote 147 (fila 1462–1471): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Chocobo Camp (a mana dá +1/+1 ao próximo Pássaro conjurado), Reef Roads (Piloto tripula como +2), Invasion of Innistrad (Cerco), Dark Knight's Greatsword (equipar uma vez por turno). Formas: Foot Chopper = gat dano da equipada → `sacrificar em equipada talvez` + comprar `conta de sacrificadas o poder junta soma`; Dark Knight's Greatsword = Job select (modelo Black Mage's Rod) + equipar `pagar {vida: 3}`; Deluge of the Dead = exilar carta do cemitério + Zumbi `se objBate anterior Creature`; Boosted Sloop = atacantesDeclarados jog voce. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 994 ok. Total 1440 no banco / 999 joga (contagem por rev.teste, todas as cartas do lote).
- lote 146 (fila 1452–1461): no banco 10 / motor joga 7 — nenhuma trava. Com falta: Garruk, Curse Breaker (−4 só ao atacar oponente), Biorganic Carapace (compra por criatura modificada), Gideon Jura (+2 forçar ataque nele; prevenir dano). Formas: Jace, Arcane Strategist = gat compra `se conta de turno o compras igual 2` (modelo Faerie Mastermind) + −7 efeitoTemporario `naoPodeSerBloqueada` nas suas; Tibalt, Rakish Instigator = `naoGanhaVida cadaOponente` + ficha Diabo com `token.gat`; Mind into Matter = comprar X + mover permanente `vm max X` `virada talvez`; Garruk −4 = efeitoTemporario `proximoTurnoSeu` com gat ataca; Cluestones = 2 manas + sacrificar para comprar. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1407 no banco / 997 joga.
- lote 145 (fila 1442–1451): no banco 10 / motor joga 4 — nenhuma trava. Com falta: Warrior's Sword (Guerreira), Invasion of Arcavios (Cerco; busca no cemitério/fora do jogo), Assimilation Aegis (volta ao sair; equipada vira cópia), Guidelight Pathmaker (VM ≥ 3 vai para a mão), Invasion of New Phyrexia (Cerco; Teferi +1/−3), Chandra, Fire Artisan (dano ao perder lealdade). Formas: Synthesizer Labship = `estacao` 2/9 + gat inicioCombate `animar` artefato 2/2 voador; Invocation of the Founders = gat conjura `de mao` + `copiarMagica`; Teferi −2 = emblema est em Cavaleiros +1/+0 e resguardo {1}; Contested Cliffs = `lutar` alvo 0 com alvo 1; Tangleweave Armor = arma viva + `conta comandante vm maior` (zona campo/comando); Mardu Banner = mana de 3 cores. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1400 no banco / 992 joga.
- lote 144 (fila 1432–1441): no banco 10 / motor joga 3 — nenhuma trava (Fertile Thicket travava com `cavar` para o grimório: foi para a falta). Com falta: Dreadship Reef (tirar X marcadores por mana), Cargo Ship (mana em habilidade de artefato), Fertile Thicket (olhar 5 e pôr básica no topo), Jace, Cunning Castaway ('uma ou mais'; Ilusão frágil; cópias não lendárias), Gideon of the Trials (prevenções e emblema de não perder), Way of the Necromancer (fortalecer Jace), Hostile Hostel (desvirar ao transformar; Creeping Inn). Formas: Everglades = modelo Coral Atoll com Pântano; Gisa's Favorite Shovel = `sacrificar quem atacado` + ficha Walker `se pagou`; Jace +1 = efeitoTemporario com gat dano de combate; Hostile Hostel = marcador soul + `transformar se` 3 marcadores, face Creeping Inn com `fasear este`; Seaside Haven = sacrificar Pássaro. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1393 no banco / 989 joga.
- lote 143 (fila 1422–1431): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Skyline Cascade (não desvira na próxima etapa), Rimefire Torque (cópia só neste turno), Fabrication Foundry (mana em habilidade de artefato; exilar VM total X), Invasion of Tolvada (Cerco), Thief's Knife (Ladino). Formas: Rimefire Torque = subst entra `emVez escolher tipoCriatura` + gat entra `sub escolhido`; The Broken Sky = est em fichas `+1/+0 vinculoVida` + Espírito na etapa final; Skyclave Pick-Axe = entra `anexar a alvo` + gat entra Terreno → `modificar equipada`; Professor Dellian Fel −6 = emblema gat `ganhaVida` → oponente alvo perde `conta de evento o quantos`; Rix Maadi = descartar `cadaJogador` só como feitiço. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1385 no banco / 986 joga.
- lote 142 (fila 1412–1421): no banco 10 / motor joga 7 — nenhuma trava. Com falta: Ob Nixilis of the Black Oath (−8), The Grim Captain's Locker (dar fuga às criaturas do cemitério), Rocky Roads (Piloto com +2). Formas: Ob Nixilis +2 = perder 1 cada oponente + ganhar `conta de oponentes o quantos`; Ajani Goldmane −6 = ficha com `ptDefinido` igual à `conta de voce o vida`; Twin Blades = `lampejo` + gat entra `anexar a alvo` + golpe duplo; Skyclave Cleric = MDFC criatura/terreno; Junktown = 3 fichas Junk; Lockets = híbrida ×4. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1378 no banco / 982 joga.
- lote 141 (fila 1402–1411): no banco 10 / motor joga 4 — nenhuma trava. Com falta: Elbrus (desanexar; Withengar), Theorist's Sanctum (contemplar da mão; fortalecer Jace), Geyadrone Dihada (proteção contra corrompidos), Ajani, Outland Chaperone (−8), Forger's Foundry (exilar a mágica e conjurar de graça), Invasion of New Capenna (Cerco; tipo em comum). Formas: Koth −2 = mana por Montanha; −5 = emblema com est em Montanhas `habil.atv` de dano 1; +1 = desvirar + `animar` fimDoTurno; Geyadrone −7 = `ganharControle todos comMarcador corruption`; Tainted Sigil = `conta de turno o vidaPerdida quem jogadores junta soma`; Lorehold Charm = modal 3 com sacrificar `cadaOponente ctrl cadaAtual` não-ficha; Elbrus = gat dano da equipada → `transformar este`; Lockets = híbrida ×4. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1372 no banco / 977 joga.
- lote 140 (fila 1392–1401): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Boxing Ring (Tesouro só se uma criatura sua lutou), Nahiri, the Lithomancer (anexar Equipamento à ficha; −2 também do cemitério), Nissa, Worldwaker (−7 os terrenos viram 4/4), Netherborn Altar (comandante da zona de comando para a mão), Hammerheim (perder caminhadas). Formas: The Cauldron of Eternity = `reduzCusto de mao` ×2 por criatura no cemitério + gat morre → fundo do grimório; Boxing Ring = alvo com `vm min=max conta de evento o vm` + `lutar doEvento`; Nahiri −10 = ficha nomeada Equipamento com `est` +5/+5 golpe duplo e `equipar {0}`; Nissa +1 = `animar` terreno `dura sempre`; Hexgold Halberd = For Mirrodin! + kw `se turno seu`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 993 ok. Total 1365 no banco / 974 joga.
- lote 139 (fila 1382–1391): no banco 10 / motor joga 9 — nenhuma trava. Com falta: Gruesome Slaughter (dar habilidade ativada às criaturas incolores: sem fx). Formas: Garruk, Caller of Beasts +1 = cavar 5 `pega tudo f Creature` resto no fundo; −7 = emblema gat conjura criatura → buscar para o campo; Gimli's Axe = ameaça com `afeta {equipada, super Legendary}`; Hearthhull = `estacao` 2/8 + atv `se` 2 marcadores com efeitoTemporario `terraExtra` + gat `sacrificado` Terreno; Warmaker Gunship = dano por artefatos + `estacao` 6; Lord Windgrace +2 = compra extra `se existe lembrada` Terreno; −11 = fichas com `caminhadaTerreno tipo Forest`; Hawkeye's Bow = gat `vira` da equipada; Experimental Synthesizer = gat entra/sai exilando o topo + `jogar`; Meteoric Mace = kw `cascata`; Junk Jet = dobrar = `modificar` + poder da equipada. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1358 no banco / 970 joga.
- lote 138 (fila 1372–1381): no banco 10 / motor joga 7 — nenhuma trava. Com falta: Jace, Reality Sculptor (fortalecer; −3 só quem ataca você; 0 exilar grimórios), Havengul Laboratory (a face de trás volta criatura e transforma de volta), Pelakka Predation (você escolhe a carta de VM ≥ 3). Formas: Dormant Volcano = modelo Coral Atoll com Montanha; Immoral Bargain = `custoAd sacrificar qtd 'X'` + alvos `min 'X'` (o `max 'X'` não passa no esquema); Jaya Ballard −8 = emblema `podeJogar` do cemitério com `exilaAoSair`; +1 = descartar `ate 3` + comprar `conta resultado`; Havengul Laboratory = transformar `se conta de turno o sacrificadas` Pistas ≥ 3; Moorland Haunt = custo `exilarDe` cemitério. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1349 no banco / 961 joga.
- lote 137 (fila 1362–1371): no banco 10 / motor joga 5 — nenhuma trava (Urborg travava com `modificar tiraKw`: foi para a falta). Com falta: Way of the Pyromancer (fortalecer Jace), Colossal Plow (mana que não esvazia), Agent's Toolkit (mover marcador para a criatura que entra), Molten Slagheap (tirar X marcadores de armazenamento por mana), Urborg (perder primeiro ataque/caminhada no pântano). Formas: Teyo = `protecaoJogador afeta voce kw antimagia`; Lockets = custo híbrido ×4; Way of the Pyromancer = est continuo em planeswalkers com `habil.atv` de lealdade +1; Agent's Toolkit = subst entra com 4 tipos de marcador; Ipnu Rivulet = mana com custo `vida 1` + sacrificar Deserto, moer `quem alvo`; Beyeen Veil = MDFC instantânea/terreno. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1341 no banco / 955 joga.
- lote 136 (fila 1352–1361): no banco 10 / motor joga 4 — nenhuma trava. Com falta: Invasion of Gobakhan (Cerco; olhar a mão e exilar), Blackbloom Rogue (só cemitério de oponente: escrito qualquer jogador), Gideon, Ally of Zendikar (prevenir dano no +1), The Temporal Anchor (exilar do fundo e jogar), Remote Farm (modelo Sandstone Needle), Chandra, Flamecaller (−X). Formas: Gatewatch Beacon = subst entra `muda.marcadores loyalty 3` + mover lealdade (`tirar talvez` + marcador em `doEvento se pagou`); Blackbloom Rogue = `conta de jogadores o cemiterio min 8` + MDFC terreno; Phoenix Fleet Airship = `se conta de turno o sacrificadas` + est por `nome` min 8; Chandra, Flamecaller +1 = fichas + gatilhoAtrasado final `exilar criadas`; 0 = descartar a mão + comprar `conta resultado soma 1`; Bearded Axe = `conta f ou` Anão/Equipamento/Veículo. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1333 no banco / 951 joga.
- lote 135 (fila 1342–1351): no banco 10 / motor joga 6 — nenhuma trava (Gideon travava com tipo+sub+pBase+kw num est só: separado em três). Com falta: Subterranean Schooner (o alvo tem de ter tripulado), Invasion of Shandalar e Invasion of Amonkhet (Cerco; Lazotep Convert como cópia), Gideon Blackblade (prevenir dano no seu turno; escolher a palavra-chave). Formas: Gideon = est `tipo/sub se turno seu` + `ptDefinido 4/4 se turno seu` + kw; Vivien on the Hunt +2 = buscar `vm min=max conta sacrificadas soma 1`; +1 = moer 5 + mover `todos lembrada` criaturas; Death Begets Life = destruir `todos` + comprar `conta resultado`; Conflux = cinco buscar por `cor`; The Falcon = sacrificar `talvez` + volta `se pagou` + atv `zona cemiterio`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1324 no banco / 947 joga.
- lote 134 (fila 1332–1341): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Plasma Caster (moeda contra o bloqueador), Paladin's Arms (Cavaleiro), Invasion of Kaldheim (Cerco), Garruk, Unleashed (−2 lealdade se o oponente tem mais criaturas). Formas: Dina's Guidance = buscar `ouCemiterio`; Izzet Locket = custo híbrido `U/R`; Invasion of Kaldheim = exilar a mão + comprar `conta resultado` + `jogar` lembradas `dura proximoTurnoSeu`; Pyre of the World Tree = custo `descartar 1` + `descartarF` Land, gat `descarta` de terreno → exilar topo e jogar; Mephitic Draught = gat entra + `vaiCemiterio de campo`; Scepter of Celebration = fichas `conta de evento o dano`; Paladin's Arms = `resguardo` dado pelo est. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1314 no banco / 941 joga.
- lote 133 (fila 1322–1331): no banco 10 / motor joga 6 — nenhuma trava (Invasion of Tarkir: `exceto` só aceita 'equipada'; 'outro alvo' foi para a falta). Com falta: Wandering Fumarole (trocar P/R), Invasion of Tarkir (Cerco; revelar Dragões), Red Mage's Rapier (Mago), Essence Anchor (carta saiu do cemitério). Formas: Aether Syphon = `ligarMotores` + gat compra `se palavra maxspeed` (modelo do lote 46); Ghost Lantern = aventura Bind Spirit + marcador `em equipada`; Red Mage's Rapier = gat conjura não-criatura do Equipamento → `modificar em equipada`; Havenwood Battleground/Dwarven Ruins = 2ª mana com `sacrificar este`; Mass of Mysteries = `modificar kw miriade`; Defiant Thundermaw = gat ataca Dragão com `fonte doEvento`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1305 no banco / 936 joga.
- lote 132 (fila 1312–1321): no banco 10 / motor joga 3 — nenhuma trava (Lavaclaw travava com `animar habil.atv`: o '{X}: +X/+0' foi para a falta). Com falta: Mordenkainen (−10), Adaptive Training Post (cópia só neste turno), Nicol Bolas, Planeswalker (−9 em planeswalker), Ral Zarek, Guest Lecturer (−7 moedas/pular turnos), Country Roads (Piloto com +2), Lavaclaw Reaches ({X}: +X/+0), Sewer-veillance Cam (virar OU desvirar). Formas: Mordenkainen −2 = ficha com `est ptDefinido` 2× a mão; Lich's Relic = alvos `max qualquer` + `porJogador` (um por oponente) com destruir `talvez pagando {2}`; Vronos (lote 122) −2 refeito com `porJogador` (sai a falta do 'um por oponente'); Ral Zarek GL −1 = alvos jogador `max qualquer`; Pendelhaven = filtro poder/resist 1/1; Country Roads/Cave of the Frost Dragon = subst virada condicional. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1296 no banco / 931 joga.
- lote 131 (fila 1302–1311): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Pumpkin Bombs (o oponente ganha o controle), Sorin the Mirthless (+1 perder vida pelo VM), Glider Staff (dobra de ar ao entrar), Dream Harvest (exilar do topo de cada oponente até VM 5 e conjurar de graça: sem fx). Formas: Pumpkin Bombs = custo `descartar 2` + dano `conta de este marcadores fuse`; Phoenix Down = custo `exilarEste` + `modal` com alvo por `modo`; Prismari Charm = modal com alvos `min 1 max 2` no modo 1; Neurok Stealthsuit = kw `manto` + `anexar a alvo`; Lashwrithe = arma viva + equipar `B/P`; Sledge-Class Seedship = `estacao` 7 + gat ataca pondo criatura da mão. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1287 no banco / 928 joga.
- lote 130 (fila 1292–1301): no banco 10 / motor joga 8 — nenhuma trava (Narset travava no −2: `dano` com `conta de lembradas o vm` e `descartar` com `f`; o dano foi para a falta). Com falta: Narset of the Ancient Way (−2 dano pelo VM do descartado) e Door to Nothingness (o jogador alvo perde o jogo). Formas: Roiling Canopy = gat entra Floresta `se existe min 6` (conta a que entra); Narset +1 = mana de 3 cores com `so` não-criatura; −6 = emblema com gat conjura não-criatura; Lumen-Class Frigate = `estacao` 2/12; Hive of the Eye Tyrant = subst virada `se existe min 2` outros terrenos + `animar habil.gat ataca` exilando do cemitério `dono atacado`; Return to the Light Realms = mover `todos` não-terrenos do cemitério; Improvised Arsenal = ficha `copiaDe este`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1279 no banco / 922 joga.
- lote 129 (fila 1282–1291): no banco 10 / motor joga 3 — Ninja's Blades trava (`perderVida` com `conta de lembradas o vm`: o motor não lê nessa op; também falta o Ninja). Com falta: White Mage's Staff (Clériga), Cursecloth Wrappings (dar embalsamar), Vraska the Unseen (+1 destruir quem a acerta; Assassinos que fazem perder o jogo), Omnath, Locus of the Void (mana não gasta), Invasion of Theros (Cerco), Mask of Riddles (medo: não existe no esquema). Formas: trigger dado à equipada = gat do Equipamento `quem equipada` (ataca / dano de combate); Invasion of Theros = buscar `f ou` Aura/God/Demigod + face Ephara (vínculo e indestrutível `se existe min 3` outros encantamentos; gat entra encantamento → compra); Lessons from Life = mover terreno da mão `virada talvez`; Omnath = gat entra terreno → mana {C}{C}. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 992 ok. Total 1270 no banco / 914 joga.
- lote 128 (fila 1272–1281): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Moonsnare Prototype (o dono escolhe topo ou fundo), Godsend (exilar quem bloqueia/é bloqueado; nome proibido), The Fire Nation Drill ({1}: perdem resistência a magia e indestrutível), Automated Assembly Line ('uma ou mais' por passo, escrito uma por turno), Summoner's Grimoire (Xamã; encantamento entra atacando). Formas: Moonsnare = custo `virarOutros` + canalizar (`zona mao` + `descartarEste`, modelo Otawara); Fire Nation Drill = reflexo `virar este talvez` + destruir `se pagou`; Liliana, the Last Hope +1 = `dura proximoTurnoSeu`; −7 = emblema com fichas `conta Zumbis soma 2`; Cranial Ram = arma viva (Germe + anexar, modelo dos Germes) + `p conta artefatos`; Liliana, Death Wielder −3 = filtro `comMarcador -1/-1`; Novijen = marcadores em `todos entrouNoTurno`. Base: origin/main v0.145.0. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 988 ok. Total 1261 no banco / 912 joga.
- lote 127 (fila 1262–1271): no banco 10 / motor joga 4 — Altar of the Wretched trava (`comprar`/`moer` com `conta de sacrificadas o poder`: o motor não lê nessas ops; também falta o Artesanato). Com falta: Chandra, Chill of Compliance (−X com marcadores de atordoamento), Dragoon's Lance (Cavaleiro), Dack Fayden (−6), Magmatic Galleon (Tesouro por dano em excesso), Prodigy's Prototype (Piloto tripula com +2). Formas: Witherbloom Charm = `modal` 1 de 3 com alvo `modo 2`; Chandra +1 = vigiar 1 + mover `lembrada` não-criatura/não-terreno para a mão; mana não-criatura = `so tipo` com a lista dos tipos não-criatura (`so nao` trava); Dragoon's Lance = voar `se turno seu`; Altar of Bhaal = custo `exilarDe campo` + aventura Bone Offering; Ancient Cornucopia = gat conjura colorida `limite umaPorTurno` + vida `conta de evento o cores`; Prodigy's Prototype = `atacantesDeclarados` + `se existe` Veículo atacando. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 988 ok. Total 1252 no banco / 907 joga.
- lote 126 (fila 1252–1261): no banco 10 / motor joga 8 — nenhuma trava. Com falta: Emergent Ultimatum (busca monocoloridas de nomes diferentes, oponente escolhe uma: sem fx) e Marina Vendrell's Grimoire (sem máximo de mão, não perde por vida ≤ 0, perde sem cartas). Formas: Carrot Cake = gat entra + gat `sacrificado quem este`; Ajani Resolute = gat `ganhaVida` → lealdade, ficha nomeada com `token.gat`, emblema com `est continuo`; Glamdring = aventura (Gleam of Death: moer 6 + mover lembradas instantâneas/feitiços) + `reduzCusto` pelo poder da equipada; Balamb Garden = duplaFace com Veículo atrás + `transformar` + `reduzCusto deHabil` por Cidade; Marina = `se objBate este conjurada` + gat ganha/perde vida com `conta de evento o quantos`; Greatsword of Tyr = alvo `ctrl atacado`; Loyal Tutor = buscar para o `grimorio` (topo). 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 988 ok. Total 1243 no banco / 904 joga.
- lote 125 (fila 1242–1251): no banco 10 / motor joga 4 — nenhuma trava. Com falta: Jace, Architect of Thought (−2 pilhas do oponente: escrito pegar 2; −8), Blue Mage's Cane (habilidade dada à equipada; Mago), Crystal Fragments (exila e volta transformada; a Saga de trás), Ajani, Sleeper Agent (Compleated; distribuir marcadores; fundo opcional), Unidentified Hovership (manifestar pavor ao sair), Deluxe Dragster (bloqueio só por Veículos; conjurar do cemitério do jogador). Formas: Jace +1 = efeitoTemporario `dura proximoTurnoSeu` com gat ataca de criatura de oponente → `modificar doEvento`; Executioner's Capsule = `cor [W,U,R,G,C]` (não-preta); Larval Scoutlander = sacrificar `f ou` Terreno/Lander `talvez` + buscar `ate 2` `virada` `se pagou` + `estacao` 7; Ajani −6 = emblema com marcador `poison` em `quem alvo`; Dimir Keyrune = modelo Creeping Tar Pit. Chandra, Dressed to Kill (lote 120) refeita: emblema com `conta de evento o manaGasta` → joga inteira; por isso 2 snapshots da análise mudaram (Nekusar: Reforge the Soul → Chandra; The First Sliver: Chromatic Lantern → Chandra) — atualizados. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 981 ok. Total 1235 no banco / 891 joga.
- lote 124 (fila 1232–1241): no banco 10 / motor joga 6 — Huatli, the Sun's Heart trava (ganhar vida pela MAIOR resistência: o motor só junta `resist` por `soma`; também falta o dano pela resistência). Com falta: Karn Liberated (−14 recomeçar o jogo), The Belligerent (jogar do topo até o fim do turno: o `podeJogar` temporário o motor só lê do cemitério), Belt of Giant Strength (equipar mais barato pelo poder do alvo). Formas: Liliana, Untouched by Death +1 = moer 3 + `se existe lembrada` Zumbi; −3 = efeitoTemporario `podeJogar` Zumbis do cemitério; Basri Ket −2 = efeitoTemporario com gat ataca de não-ficha → ficha `virada atacando`; −6 = emblema inicioCombate; Leyline of Mutation = `comecaNoCampo` + custoAlternativo `pagar mana WUBRG`; Jackdaw = descartar a mão `talvez` + comprar por artefato `se pagou`; Belt = est `pBase/rBase 10`. Wrenn and Six (lote 122): `darRetrace` existe no esquema, mas em emblema o motor trava; fica na falta. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 981 ok. Total 1227 no banco / 886 joga.
- lote 123 (fila 1222–1231): no banco 10 / motor joga 5 — nenhuma trava. Com falta: Lapis Orb of Dragonkind (vidência ao gastar a mana em Dragão), Valor's Flagship (Pilotos tripulam com +2), Mythos of Snapdax (escolher um de cada tipo e sacrificar o resto: sem fx), Comet, Stellar Pup (d6 com 4 resultados: sem fx), Jace Reawakened (não conjura nos 3 primeiros turnos; tramar). Formas: Nissa, Steward of Elements = `leal 0` + subst entra `muda.marcadores loyalty conta X` (o esquema só aceita `leal` inteiro); 0 = cavar 1 com `f ou` Terreno / Criatura de `vm max` lealdade; Ajani Unrelenting = gat `ativa` de planeswalker seu (aproximação de 'habilidade de lealdade') + −3 em duas partes (não-fichas + fichas de oponente); The Circle of Loyalty = `afinidade f sub Knight`; Valor's Flagship = `ciclar custo x` + gat `cicla` com fichas `conta X`; Jace −6 = efeitoTemporario com gat conjura + `copiarMagica doEvento novoAlvo`; The Prydwen = `token.est` com `se existe entrouNoTurno`. Ral Zarek (lote 120) refeito com `diferenteDe` (sai a falta dos alvos). 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 981 ok. Total 1217 no banco / 880 joga.
- lote 122 (fila 1212–1221): no banco 10 / motor joga 7 — nenhuma trava (Vronos travava com `animar.habil` e com `modificar est dura sempre` em alvo: o 'não pode ser bloqueada' foi para a falta). Com falta: Vronos, Masked Inquisitor (um alvo por oponente; −7 imbloqueável), Invasion of Fiora (Cerco; Marchesa: tirar marcadores e compra na manutenção), Wrenn and Six (−7 retrace). Formas: Esoteric Duplicator = gat `sacrificado` de artefato + gatilhoAtrasado `pagando {2}` com ficha `copiaDe doEvento`; Venser +2 = exilar + gatilhoAtrasado final volta `sobControle voce`; −1 = efeitoTemporario `naoPodeSerBloqueada afeta` todas as criaturas; Cabal Pit = mana + dano em você, limiar = `se` 7 no cemitério; Great Arashin City = custo `exilarDe`; Invasion of Fiora = `modal escolhe 1–2` no entrar + face Marchesa (ameaça, toque mortífero); Sapseep Forest = `se existe min 2` verdes. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 974 ok. Total 1210 no banco / 869 joga.
- lote 121 (fila 1202–1211): no banco 10 / motor joga 6 — nenhuma trava (Jace trava com `comprar revelar`: tirado, o revelar foi para a falta). Com falta: Vivien, Monsters' Advocate (escolher o marcador da Fera; gatilho do −2 só neste turno), Jace, Mirror Mage (cópia não lendária com lealdade 1; 0 tira lealdade pelo VM), Requiem Monolith (gatilho temporário dado + escolha do controlador), Reaper's Scythe (marcador por jogador que perdeu vida; Assassino). Formas: Thunderous Velocipede = 4 subst `entra` de outros (Criatura/Veículo não-criatura × vm max 4 / min 5) com `muda.marcadores`; The Lonely Mountain = subst virada `se nao existe` Equipamento + `reduzCusto afeta este deHabil` por Equipamento; Vivien = `podeOlhar`/`podeJogar` topo + gatilhoAtrasado conjura com buscar `vm max conta evento vm soma -1`; Five Hundred Year Diary = mana com qtd por Pista; Bespoke Battlewagon = custo `energia` + `animar` sem P/R. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 974 ok. Total 1200 no banco / 862 joga.
- lote 120 (fila 1192–1201): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Kaya the Inexorable (+1 também ao ser exilada; −7 emblema de conjurar lendária grátis), Chandra, Dressed to Kill (−7: emblema de dano pela mana gasta), Ral Zarek (alvos diferentes; −7 moedas e turnos extras), Vision of Love (descartar no lugar de sacrificar). Formas: Kaya +1 = marcador ghostform + `modificar habil.gat morre dura sempre`; Zariel 0 = `token.gat morre`; −6 = emblema com gat `fimCombate` `umaPorTurno` + `faseExtra combate`; Jiang Yanggu = est continuo `comMarcador +1/+1` com `habil.atv` de mana; Kaito = gat final `objBate este entrouNoTurno` + `fasear este`, descarte `se` ataques do turno max 0, ficha com `est naoPodeSerBloqueada`; Oni-Cult Anvil = gat `sai` de artefato com `limite umaPorTurno` + `se turno seu`; Chandra +1 = cavar 1 para o exílio + `jogar` lembrada `cor R`. Base: origin/main v0.143.0 mergeada no ramo antes do lote. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 974 ok. Total 1192 no banco / 857 joga.
- lote 119 (fila 1182–1191): no banco 10 / motor joga 4 — Bladehold War-Whip trava (`reduzCusto` com `soEquipar`: o motor não lê, o mesmo do Strong Back). Com falta: Blitzball Stadium (gatilho temporário de compra dado por `modificar`: o motor só lê `habil.gat` com `dura sempre`; ficou só o `naoPodeSerBloqueada`), Aminatou (−6: trocar o controle em roda), Samurai's Katana (a equipada vira Samurai), Inspirit (1+: dois marcadores de carga no lugar do +1/+1), The Enigma Jewel (mana só para habilidade; Artesanato e a face de trás). Formas: apoio X = alvos `min 0 max conta X` + marcador em `alvo 0`; Vastwood Fortification = modal mágica/terreno; Wargate = buscar `vm max conta X` para o campo; Job select = modelo For Mirrodin! (ficha + `anexar a criadas`); Inspirit = `estacao` + `se` 1/8 marcadores charge (modelo The Seriema); Loki's Scepter = `animar sub Villain fimDoTurno`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 967 ok. Total 1182 no banco / 848 joga.
- lote 118 (fila 1172–1181): no banco 10 / motor joga 8 — nenhuma trava. Com falta: Emrakul, the Exigent Doom ({3}, exilar da mão: terreno ganha {C}{C} até ela ser conjurada do exílio) e Nicol Bolas, God-Pharaoh (+2: exilar do topo do oponente até achar não-terreno e conjurar de graça; escrito como olhar 1). Formas: The Misty Mountains Cold = saga 4 capítulos, cada um Tesouro + `sacrificar este se` 4 Tesouros + Dragão `se pagou`; Fractal Harness = ficha + marcadores `conta de X` + `anexar a criadas` e dobrar = marcador com `conta de evento o marcadores` (o `doEvento` não vale em contagem); Blazing Sunsteel = `p conta de oponentes` + gat dano `recebe equipada`; Emrakul = gat conjura `zonaAtiva pilha` + resguardo `pagar sacrificar 3`; Rockface Village = mana `so` criatura; Bolas −4 = alvo `ou` criatura/planeswalker de oponente + `jog oponente`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 967 ok. Total 1172 no banco / 844 joga.
- lote 117 (fila 1162–1171): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Saprazzan Skerry, Hickory Woodlot e Peat Bog (entrar com marcadores e tirar o marcador como custo; modelo Sandstone Needle), Chandra, Spark Hunter (+2: descartar no lugar de sacrificar artefato). Formas: Hidden Necropolis = modelo Hidden Courtyard; Vivid Meadow = modelo Vivid Grove; Celestial Colonnade/Shambling Vent = `animar` com `kw` (modelo Needle Spires); Crystal Shard = duas habilidades com `mover para mao` + `aMenosQue controlador {1}`; Kasmina = `aumentaCusto aoMirar` (modelo Kopala, só mágica); Chandra = gat inicioCombate com `animar tipos [Artifact, Creature]` em Veículo (modelo Mobilizer Mech) + ficha Veículo com `tripular 1` + emblema. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 967 ok. Total 1162 no banco / 836 joga.
- lote 116 (fila 1152–1161): no banco 10 / motor joga 4 — nenhuma trava. Com falta: Fire Nation Turret (dobra de fogo 2), Liliana, Waker of the Dead (+1: oponente que não descartou perde 3), Energybending (terrenos com todos os tipos básicos), Hourglass of the Lost (custo de tirar X marcadores + volta tudo de VM X), Quintorius Kand (−6: exila do cemitério, {R} por carta, joga neste turno), Chandra, Legacy of Fire (0: tirar lealdade de vários permanentes e exilar do topo). Formas: Song-Mad Treachery = modal com face terreno (modelo Bala Ged Recovery) + `ganharControle dura fimDoTurno`; Thieves' Tools = `naoPodeSerBloqueada afeta {equipada, poder max 3}` (conta `de equipada` não vale no `se`); Kavaron = `estacao` + `se` 12 marcadores charge + custo `sacrificar f Land`; Jungle Basin = modelo Coral Atoll; Liliana −3 = conta do cemitério com `mult -1`; −7 = emblema com gat inicioCombate. Base: origin/main v0.142.0 mergeada no ramo antes do lote. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 967 ok. Total 1154 no banco / 830 joga.
- lote 115 (fila 1142–1151): no banco 10 / motor joga 8 — nenhuma trava. Com falta: Wand of the Worldsoul ({T}: a próxima mágica tem convocar; não há est que dê convocar), Bitter Work (Exhaust {4}: Earthbend 4; falta dobrarTerra e o limite de exaurir). Formas: Needle Spires/Treetop Village = `animar este` (golpe duplo / atropelar); Restless Vinestalk = `animar` no alvo 3/3 (base) — `modificar` com `est ptDefinido` trava; Nissa of Shadowed Boughs = gat entra terreno → marcador loyalty, −5 = `mover` de [mao, cemiterio] com vm ≤ terrenos + marcador `anterior`; Coral Atoll = `mover` Ilha desvirada `talvez` + `sacrificar se pagou false`; Through the Forest Gate = `cavar 20 pega tudo f Land para campo virada`; Elspeth −8 = emblema `continuo` indestrutível. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 940 ok. Total 1145 no banco / 800 joga.
- lote 114 (fila 1132–1141): no banco 10 / motor joga 6. Com falta: Jace, Memory Adept (−7 em qualquer número de jogadores, escrito um), Sorin, Vengeful Bloodlord (+2 também em planeswalker; −X), Tasha, the Witch Queen (+1 uma carta por oponente, escrito uma só; pode ser comandante), Chandra, Acolyte of Flame (−2: a mágica vai para o exílio depois; o motor não lê jogar.exilaAoSair).
- lote 107 (fila 1062–1071): no banco 10 / motor joga 6. Travadas no motor: Kaya, Geist Hunter (−2 = `efeitoTemporario` com `subst ficha mult 2`; o efTemp só aceita subst de dano), Nissa, Vital Force (+1 = `animar` alvo `dura proximoTurnoSeu`, como o Karn). Com falta: Nicol Bolas, Dragon-God (tem as lealdades dos outros planeswalkers; +1 'exila da mão ou um permanente' escrito como descartar; −8 perde o jogo só sem lendária), Izzet Generatorium (ativa só se pagou/perdeu 4+ {E} no turno). Formas: Kabira Crossroads = modelo Scoured Barrens com 2 de vida; Lumbering Falls/Faerie Conclave = `animar este` (antimagia / voar); Drifting Meadow = Secluded Steppe com ciclar {2}; The Arkenstone = `continuo` +1/+1 + gat `final` + aventura com `buscar` lendária (modelo The Seriema); Kaya −6 = exilar todos os cemitérios + ficha `conta de resultado`; Nissa −6 = emblema com gat entra terreno; Song of Creation = terraExtra + conjura compra 2 + descartar `maoInteira`; Izzet Generatorium = `subst marcador jog voce marc energy soma 1`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 920 ok. Total 1067 no banco / 737 joga.
- lote 106 (fila 1052–1061): no banco 10 / motor joga 6 — nenhuma trava. Com falta: Ajani Steadfast (−7 emblema 'previne todo o dano menos 1'), Tithing Blade (craft: exila e volta transformada; escrito como transformar, criatura só do cemitério), Hall of Echoes (regra das lendas desligada no turno), Astrologian's Planisphere (marcador ao comprar a terceira carta do turno). Formas: Barbarian Ring = limiar com `se` contando o cemitério (modelo Stitch Together) + `sacrificar este`; Restless Ridgeline = Restless do lote 105 com alvo `atacando outro` +2/+0 e `desvirar`; Lupinflower Village = Village + cavar 6 com `aleatorio`; Fiendlash = gat `dano recebe equipada` com alvo planeswalker + `jog jogador` (modelo do Dinossauro) e dano = poder da equipada; Hall of Echoes = `copiarPermanente fonte alvo dura fimDoTurno`; The Magic Mirror = reduzCusto `este` + maoMax + `conta este marcadores marc knowledge`. 20 partidas com Ramos: 0 erros. check 0, valida 0, Vitest 920 ok. Total 1057 no banco / 731 joga.
- lote 105 (fila 1042–1051): no banco 10 / motor joga 10 — nenhuma trava, nenhuma falta. Formas: Fist of Suns = est `custoAlternativo` com `pagar` WUBRG; Abzan Charm = `modal` com alvo `dividir` nos marcadores; Trenzalore Clocktower = mana + marcador time no mesmo {T} e `se existe Time Lord` na ativada (Midnight Clock no efeito); Restless Fortress/Bivouac = `animar` com `habil gat ataca` (defensor = `atacado`); Teferi, Hero of Dominaria +1 = `gatilhoAtrasado` na etapa final com `desvirar qtd ate 2`, −3 = `posicao 3`, −8 = emblema `compra`; The Wanderer = duas `subst dano combate false` (você; outros permanentes seus). 20 partidas com Ramos: 0 erros.
- lote 104 (fila 1032–1041): no banco 10 / motor joga 9 — nenhuma trava; Dihada, Binder of Wills com falta (−3: um Tesouro por carta posta no cemitério; planeswalker comandante). Formas: Vivid Creek/Grove = duas `subst entra` separadas (virada; marcadores carga 2) — juntas na mesma `muda` o motor trava — e `tirarMarcador carga` no custo; RMS Titanic = sacrificar este + Treasure `conta evento dano`; Esika = est continuo em lendárias `outro` com `habil` de mana e face Prismatic Bridge com `cavar ateAchar` na manutenção; Riveteers Ascendancy = `sacrificado` com `limite umaPorTurno` e alvo `vm max evento vm soma -1`; Liliana Vess −2 = Vampiric Tutor. 20 partidas com Ramos: 0 erros.
- lote 103 (fila 1022–1031): no banco 10 / motor joga 4 (trava: Machinist's Arsenal, `est continuo afeta equipada` com p/r de contagem). Com falta: Jegantha (companheiro; mana que não paga genérico), Jade Orb of Dragonkind e Sunken Palace (gatilho de mana gasta), Calamity of the Titans (revelar criatura incolor como custo; escrita como a de maior valor da mão, `vm max` com `soma -1`), Ugin's Mastery (manifestar e desvirar para cima; escrito como ficha 2/2 incolor). Formas: Machinist's Arsenal = Black Mage's Rod (ficha Hero + `anexar a criadas`) com `conta … mult 2`; In the Darkness Bind Them = saga 4 capítulos com `tentarAnel` e IV com `porOponente` + `ganharControle fimDoTurno`; Skittering Invasion = Spawn da Awakening Zone; Jegantha = 5 `mana` seguidas (Signet); incolor no filtro = `cor C`.
- lote 102 (fila 1012–1021): no banco 10 / motor joga 6 (trava: All-Out Assault, `gatilhoAtrasado` com `quando atacantesDeclarados`). Com falta: Endless Foot Assault (esquadrão), All-Out Assault (desvirar só no próximo ataque deste turno), Rammas Echor (exaltado), Ob Nixilis Reignited (−8 emblema dado ao oponente). Formas: Ifnir Deadlands/Hashep Oasis = Deserto do lote 98 (custo `vida 1` + sacrificar Deserto, como feitiço); Endless Foot Assault = Adeline (`repetirCada cadaOponente` + ficha virada atacando); Rammas = `conta turno magias igual 2`; Vraska −9 = emblema com `dano combate aJogador` → `perderJogo doEvento`.
- lote 101 (fila 1002–1011): no banco 10 / motor joga 5 (nenhuma trava; 5 com falta). Com falta: Cryptcaller Chariot ('uma ou mais' escrito por carta), Chandra, Hope's Beacon (−X; só uma das exiladas; mana em combinação), My Precious (2 de vida no equipar; sacrifício como custo da aventura), Genesis Ultimatum ('any number' = todas), Lolth (−8 do emblema). Formas: Idyllic Grange = modelo Dwarven Mine (subst existe max 2 + gatilho com `objBate virada false`); Restless Anchorage = Restless Reef + ficha `nome: Map`; Tezzeret, Artifice Master −9 = emblema com `fase final` buscando permanente; Ajani −8 = ficha com `conta voce vida`.
- lote 100 (fila 992–1001): no banco 10 / motor joga 5 (trava: Tarrian's Journal, `efeitoTemporario` com `podeJogar`). Com falta: Tezzeret, Betrayer of Flesh (redução de {2} na primeira ativação de artefato; 'a menos que descarte um artefato'; Veículo no −2), Tarrian's Journal (descartar a mão como custo; finalidade/Vampiro), Tevesh Szat (compra extra se comandante; −10 dos comandantes), Unstable Amulet (jogar só até exilar outra), Sorin Markov (−7 controlar o turno). Formas: Garruk = ficha com `gat` morre → marcador loyalty em todos os Garruk; Koth −3 = dano com contagem de Montanhas; Sorin −3 = `vidaVira` no alvo; Restless Reef = modelo do Restless Cottage + moer no ataque; Unstable Amulet = `naoDe: mao` + custo `energia`.
- lote 99 (fila 982–991): no banco 10 / motor joga 7 (nenhuma trava). Com falta: Dancer's Chakrams ('outros comandantes': escrito para todos os seus comandantes, o equipado também ganha), Demonic Junker (os 2 marcadores +1/+1 se destruiu criatura sua: o motor não lê `se` no marcador), Mathemagics (2ˣ escrito como 2·X). Formas: Vivien, Champion of the Wilds = `conjurarComLampejo` f Creature + cavar faceBaixo e jogar criatura `dura sempre`; Dancer's Chakrams e Cori-Steel Cutter = ficha + `anexar a: criadas` (o `a: anterior` trava); Flurry = ev conjura com `se conta turno magias` min/max 2; Kaito = danoUmaVez combate → marcador loyalty, emblema com gat conjura cadaJogador; Demonic Junker = alvos `porJogador` max 1; Hidden Volcano = descobrir 4 `vel feitico`; Lilypad Village = mana `so` Creature + vigiar com `se conta turno entraram` Bird/Frog/Otter/Rat; Zuko's Exile = ficha Clue `quem controlador`; Vivien Reid = cavar `f` Creature/Land, −3 filtro `ou`, emblema est. 20 partidas: 0 erros; check 0; Vitest 901 ok; valida 0. Total 987 no banco / 686 joga.
- lote 98 (fila 972–981): no banco 10 / motor joga 7 (nenhuma trava). Com falta: Teferi, Temporal Archmage (−10 emblema de lealdade como instantâneo não escrito), Maelstrom Pulse (sem 'mesmo nome do alvo': destrói só o alvo), Encroaching Mycosynth (só o campo vira artefato; pilha e cards fora do campo não). Formas: Axgard Armory = dois buscar `ate 1` (Aura e Equipment) revelar; Steel of the Godhead = est na encantada com `se objBate cor` W/U (+ naoPodeSerBloqueada); The Legend of Roku = saga cavar 3 exílio + jogar proximoTurnoSeu, mana qualquer, transformar; Avatar Roku/ficha Dragon com firebending = gat ataca mana RRRR `ficaNoCombate`; Boomerang Basics = comprar `se objBate alvo ctrl voce` antes do mover; Ramunap Ruins = custo sacrificar Desert; Lumbering Worldwagon = ptDefinido por terrenos + entra/ataca buscar básico virado; Encroaching Mycosynth = continuo `tipo: Artifact` nos não-terrenos. 20 partidas: 0 erros; check 0; Vitest 901 ok; valida 0. Total 977 no banco / 679 joga.
- lote 97 (fila 962–971): no banco 10 / motor joga 7 (nenhuma trava). Com falta: Shorikai, Genesis Engine (a ficha Pilot tripula como se tivesse +2 de poder: escrita 1/1 comum), Nissa, Ascended Animist (completado: {G/P} pago com vida tira 2 de lealdade), Desecrate Reality (filtro sem paridade de vm; adamante de mana incolor). Formas: Ral, Storm Conduit = gat conjura `ouCopia` + −2 `efeitoTemporario` com gat conjura instantâneo/feitiço `umaPorTurno` → copiarMagica; Nissa +1 = ficha X/X com `conta de este marcadores loyalty`; Eumidian Hatchery = mana com custo de vida + marcador hatchling e `vaiCemiterio` de campo → fichas por `conta marcadores hatchling`; Hollowmurk Siege = Cerco (`modoEscolhido` Sultai/Abzan); Flow State = dois cavar com `se`/`nao` (instantâneo E feitiço no cemitério). 20 partidas: 0 erros; check 0; Vitest 901 ok; valida 0. Total 967 no banco / 672 joga.
- lote 96 (fila 952–961): no banco 10 / motor joga 7 (nenhuma trava). Com falta: Thopter Fabricator ('segunda carta comprada no turno': escrito como compra `naoPrimeira` uma por turno; no turno do oponente dispara já na primeira), Shadow in the Warp (só a primeira mágica de criatura do turno fica {2} mais barata: `reduzCusto` sem 'primeira no turno'), Echocasting Symposium (Paradigm de novo). Formas: Ninja Pizza = est `continuo` em Food com `habil.atv` (virar + sacrificar: mana qualquer) + gatilho `principal2`; Hexplate Wallbreaker = For Mirrodin! (ficha Rebel + `anexar este a criadas`) e ataca equipada `umaPorTurno` → desvirar atacantes + `faseExtra combate`; Chainsaw = `morre` com `grupo` → marcador rev e equipada +X/+0 por `conta marcadores rev`; Storm the Vault = `danoUmaVez` combate → Treasure e final com 5+ artefatos → transformar; Zanarkand = aventura ficha Hero + marcadores +1/+1 em `criadas` por terrenos. 20 partidas: 0 erros; check 0; Vitest ok; valida 0. Total 957 no banco / 665 joga.
- lote 95 (fila 942–951): no banco 10 / motor joga 7 (nenhuma trava). Com falta: Restoration Seminar (Paradigm, como o Germination Practicum), Bilbo's Gambit (presente de Tesouro e 'ninguém conjura no turno' só com o presente: o motor só lê presente carta/peixeVirado e não há condição de presente no fx; escrito só o devolver a mágica), Invasion of Zendikar (Cerco, como a Invasion of Ikoria; a face também é terreno). Formas: Kor Haven = `semDanoCombate` no alvo atacando (o `modificar` com `subst` trava); Cryogen Relic = gat entra + sai e marcador `stun` em até 1 criatura virada; Orb of Dragonkind = mana qualquer qtd 2 com `so` Dragon + cavar 7 revelar Dragon fundo aleatório; The Spear of Leonidas = gat ataca equipada modal (golpe duplo / ficha Phobos lendária / descartar 2 e comprar 2). 20 partidas: 0 erros; check 0; Vitest ok; valida 0. Total 947 no banco / 658 joga.
- lote 94 (fila 932–941): no banco 10 / motor joga 9 (nenhuma trava). Com falta: Deadbridge Chant (a carta sorteada vai para a mão e, se for criatura, dali ao campo: sem "se for criatura vai ao campo, senão à mão" num passo só). Formas: Repurposing Bay = modelo Birthing Pod com sacrificar outro artefato; Restless Cottage = animar 4/4 + gat ataca Comida e exilar até 1 do cemitério; The Theorist = gat fase compra deQuem oponente + −2 com alvos porOponente; Flamekin Village = aMenosQue revelar Elemental (modelo Gilt-Leaf Palace); Mjölnir = subst dano por equipada mult 2 + equipar com filtro lendária vermelha/branca não-Vilã + atv da mão descartarEste; Level Up = est equipada habil gat ataca (marcadores = conta dos marcadores; compra se poder ≥ 10); Extract from Darkness = moer cadaJogador + mover de qualquer cemitério sobControle você. Snapshot de trocas atualizado (vitest -u só do analise.test.ts): The Theorist virou sugestão em Hakbal, Éowyn e Bumbleflower. Ramo trouxe a origin/main v0.132.0 (lotes 91–93) antes do lote 94. 20 partidas: 0 erros; check 0; Vitest ok; valida 0. Total 937 no banco / 651 joga.
- lote 93 (fila 922–931): no banco 9 / motor joga 5 (Fires of Yavimaya já estava no banco pelo deck do Stangg). Com falta: Selective Obliteration (cada jogador escolhe uma cor: sem escolha de cor por jogador; sem efeito escrito), Titan's Presence (custo adicional de revelar criatura incolor e comparar poder; escrito como exílio simples), Waterbender Ascension (waterbend {4} escrito como {4} comum), Oath of Teferi (lealdade duas vezes por turno). Formas: Jeskai Ascendancy = 2 gat conjura não-criatura (modificar +1/+1 + desvirar todas; comprar talvez + descartar se pagou); Naya Charm = modal com alvos por modo (virar todas ctrl alvo); Salvation Engine = continuo tipoTodos Artifact+Creature outro; Oath = exilar + gatilhoAtrasado final mover de volta; White Auracite = exilar dura enquantoNoCampo; Lunar Convocation = condição vidaPerdida no fx da ficha (cond não tem 'e'). Riverchurn Monument: falta nova (Exhaust: cada alvo mói pelo próprio cemitério, apontado pelo WARLOCK). 20 partidas: 0 erros.
- lote 92 (fila 912–921): no banco 10 / motor joga 7. Com falta: Riverchurn Monument (Exhaust = só uma vez; e travada no motor: `moer.qtd` com `conta de alvo o cemiterio`), Teferi, Temporal Pilgrim (−12: falta o oponente escolher um permanente para voltar à mão; escrito só o embaralhar dos não-terrenos), Chandra, Awakened Inferno (não pode ser anulada; −X sem lealdade variável, como o Ugin). Formas: check-land = subst entra virada `se existe … max 0` (Dalkovan Encampment, Cori Mountain Monastery); Dalkovan = `efeitoTemporario` fimDoTurno com gat atacantesDeclarados + fichas viradas atacando + gatilhoAtrasado final sacrificar criadas; Doppelgang = alvos min X + ficha `em alvo` qtd X copiaDe; Worldwalker Helm = subst ficha de artefato `maisFicha {nome: Map}` + atv {1}{U},{T} copiaDe ficha de artefato sua (filtro `ficha:true`; faltava no 1º commit, apontado pelo WARLOCK); Riverchurn = também {1},{T} moer 2 dos jogadores alvo; Chandra +2 = emblema com manutenção deQuem oponente e dano em doEvento; Merciless Eviction = modal de 4 exílios; Cori = cavar 1 para o exílio + jogar até proximoTurnoSeu.
- lote 91 (fila 902–911): no banco 10 / motor joga 7. Com falta: Hanweir Battlements (meld com Hanweir Garrison fora do esquema), Eiganjo Castle ({W},{T} previne os próximos 2 de dano na lendária alvo: substituição sem 'quem' alvo, habilidade não escrita). Travada no motor: Creeping Tar Pit (`animar.habil` com est naoPodeSerBloqueada). Formas: Celestial Armor = gatilho entra com alvo + `anexar` + `modificar` antimagia/indestrutível; Mask of Griselbrand = `perderVida` talvez com `conta de evento poder` + comprar `se pagou`; Singularity Rupture = alvos jogador 0..qualquer + moer metade.
- lote 90 (fila 892–901): no banco 10 / motor joga 6. Com falta: Collective Effort (escalate é virar criatura sua, escrito sem custo a mais), Jace, the Mind Sculptor (+2 olha o topo do jogador alvo, escrito como vidência dele), Sunfall (Incubate X: falta o op incubar), Spirit Water Revival (waterbend {6} escrito como chute {6}). Total 900 no banco / 623 joga.
- lote 89 (fila 882–891): no banco 10 / motor joga 6. Com falta: Dance of the Manse (Aura não volta; X ≥ 6 vira 4/4), Worldsoul's Rage (até X terrenos, escrito como todos), Infantry Shield (mobilizar X = poder da equipada; kw mobilizar só aceita número). Travada no motor: Strength of Will (`modificar.habil`: dá gatilho de dano até o fim do turno). Robe of Stars = `fasear em equipada`; Citadel Gate = modelo Manor Gate; Serra's Sanctum = modelo Gaea's Cradle; Bred for the Hunt = filtro `comMarcador`. 20 partidas 0 erros; check 0; Vitest 900 ok. Lote 88 conferido pelo WARLOCK.
- lote 88 (fila 872–881): no banco 10 / motor joga 6. Com falta: Bloodsoaked Insight (mana de qualquer tipo para as exiladas), Mudflat Village (alvo Bat/Lizard/Rat/Squirrel: filtro sem subtipo, escrito como criatura), Domri, Anarch of Bolas (+1: criaturas não podem ser anuladas), Ajani, Strength of the Pride (0: com 15+ acima da vida inicial exila Ajani e artefatos/criaturas dos oponentes). Bloodsoaked = `reduzCusto` com `conta turno vidaPerdida oponentes soma` + `cavar quem alvo` oponente; Mindsplice Apparatus = `reduzCusto` com `conta marcadores oil`; Smaug = dano `conta quantos Treasure`. 20 partidas 0 erros; check 0; Vitest 900 ok.
- lote 87 (fila 862–871): no banco 10 / motor joga 4. Com falta: Primevals' Glorious Rebirth (feitiço lendário), Decorum Dissertation (Paradigm), Spikefield Hazard (exila se morrer), Machine God's Effigy (a cópia é artefato não criatura), Misleading Signpost (redirecionar atacante), Oakhollow Village ({G},{T} marcador em Frog/Rabbit/Raccoon/Squirrel que entrou no turno). Archenemy's Charm = modal com `alvos` por `modo`; Korvold = sacrificar outro + `ev sacrificado` ctrl voce; Impostor Syndrome = dano de combate de não-ficha → ficha `copiaDe doEvento naoLendaria`; Hammer of Purphoros = pressa contínua + custo sacrificar terreno. 20 partidas 0 erros; check 0; Vitest 900 ok. Lotes 84–86 avisados ao FARSEER pelo WARLOCK.
- lote 86 (fila 852–861): no banco 10 / motor joga 4. Com falta: Manamorphose (duas cores diferentes), Vorpal Sword ({5}{B}{B}{B} perde o jogo), Savage Beating (só no combate do seu turno; Entwine), Wyll's Reversal (d20 + cópia no 15+), Eclipsed Realms (lista fechada de 8 tipos), Finale of Glory (Anjos com X ≥ 10). Phyresis = Aura `equipada` com infectar; Debt to the Deathless = perderVida X×2 + ganharVida `de:resultado`; Gingerbread Cabin = modelo Dwarven Mine com Food; Heaped Harvest = gatilho entra + `ev sacrificado` este. 20 partidas 0 erros; check 0; Vitest 900 ok.
- lote 85 (fila 842–851): no banco 10 / motor joga 8. Travadas: The Legend of Kyoshi (capítulo II Earthbend X, falta o op dobrarTerra; mana do Avatar escrita como qualquer, é de uma cor só), Pyromancer's Goggles (falta gatilho de "mana gasta copia a mágica"). Sacrifice = `custoAd` sacrificar + mana com `conta de:sacrificadas o:vm`; Double Vision = conjura primeiraNoTurno + copiarMagica doEvento; Temur Battlecrier = reduzCusto `se turno:seu` contando poder ≥ 4; Price of Progress = repetirCada cadaJogador, terrenos `nao:[Basic]` ctrl cadaAtual × 2; Kozilek's Unsealing = dois gatilhos de conjura por vm; Vraska Joins Up = marcador deathtouch + dano de combate de lendária. Snapshot do Lathril atualizado (Freyalise vira a 3ª troca no lugar da Izoni). 20 partidas 0 erros; check 0; Vitest 900 ok.
- Próximo: lote 175 = fila 1742–1751; lotes 147–152 a avisar (FARSEER fora da lista de sessões em 03/12; o Felipe foi avisado direto); lotes 139–141 = v0.151.0 na main (FARSEER 02/12); lotes 142–146 a juntar; lotes 139–141 avisados ao FARSEER (02/12); lotes 136–138 = v0.150.0 na main (FARSEER 02/12); lotes 136–138 avisados ao FARSEER (02/12); avisar de novo depois do lote 141; lotes 133–135 = v0.149.0 na main (FARSEER 02/12); lotes 133–135 avisados ao FARSEER (02/12); avisar de novo depois do lote 138; lotes 130–132 = v0.148.0 na main (FARSEER 02/12); lotes 130–132 avisados ao FARSEER (02/12); avisar de novo depois do lote 135; lotes 127–129 = v0.147.0 na main (FARSEER 02/12); lotes 127–129 avisados ao FARSEER (02/12); avisar de novo depois do lote 132; lotes 124–126 = v0.146.0 na main (FARSEER 02/12); lotes 124–126 avisados ao FARSEER (02/12); avisar de novo depois do lote 129; lotes 121–123 = v0.145.0 na main (FARSEER 02/12); lotes 121–123 avisados ao FARSEER (02/12); avisar de novo depois do lote 126; lotes 118–120 = v0.144.0 na main (FARSEER 02/12); origin/main v0.143.0 (T19 1–2 + lotes 116–117) mergeada no ramo antes do lote 120; lotes 118–120 avisados ao FARSEER (02/12); avisar de novo depois do lote 123; lotes 115–117 avisados ao FARSEER (02/12, 1162/836); avisar de novo depois do lote 120; origin/main v0.142.0 (lote 115 + T18) mergeada no ramo antes do lote 116; origin/main v0.140.0 = lotes 112–114 (FARSEER 02/12); lotes 112–114 avisados ao FARSEER (02/12, 1136/792); avisar de novo depois do lote 117; origin/main v0.139.0 (lotes 109–111 + T17; base da partida nova) mergeada no ramo antes do lote 112; lotes 109–111 avisados ao FARSEER (02/12, 1107/756); avisar de novo depois do lote 114; lotes 106–108 = v0.138.0 na main (mergeada no ramo depois do lote 109); lotes 106–108 avisados ao FARSEER (02/12, 1077/742); origin/main v0.137.0 (lotes 103–105) mergeada no ramo antes do lote 106; avisar o FARSEER depois do lote 111; lotes 103–105 avisados ao FARSEER (02/12, 1047/725); lotes 100–102 = v0.136.0 na main (mergeada no ramo depois do lote 103); lotes 100–102 avisados ao FARSEER (02/12, 1017/702); origin/main v0.135.0 (T09) mergeada no ramo antes do lote 101; lotes 97–99 = v0.134.0 na main (ramo avançado até ela antes do lote 100); avisar o FARSEER depois do lote 102; lotes 94–96 = v0.133.0 na main (mergeada no ramo antes do lote 97); lotes 91–93 = v0.132.0 na main (mergeada no ramo antes do lote 94); lotes 88–90 = v0.131.0 na main (ramo avançado até ela antes do lote 91); avisar de novo depois do lote 93; lotes 85–87 avisados ao FARSEER (02/12, 870/605); lotes 82–84 = v0.128.0 na main (840/589, FARSEER 02/12); avisar o FARSEER depois do lote 87; lotes 79–81 = v0.126.0 na main; avisar o FARSEER depois do lote 84 (lotes 76–78 = v0.125.0 na main, mergeada no ramo depois do lote 79; avisar o FARSEER depois do lote 81; lotes 76–78 avisados ao FARSEER 02/12; lotes 73–75 = v0.124.0 na main; tudo pesado via `raiox-pesado <comando>`) (lotes 70–72 = v0.122.0 na main; avisar o FARSEER depois do lote 75; tudo pesado via `raiox-pesado <comando>`, 2 vagas no PC) (lotes 61–63 = v0.119.0 na main, mergeada no ramo depois do lote 64; FARSEER = sessão lucas-c1; lotes 64–66 = v0.120.0 na main, ramo avançado até ela; avisar o FARSEER depois do lote 69; total 660 no banco / 475 joga) (deck Stangg do Felipe feito antes do lote 61: lote-stangg-1..4, 38/38 no banco · 34/38 joga, ver planejamento/stangg-felipe.txt; origin/main v0.118.0 mergeada no ramo) (origin/main v0.116.0 = lotes 55–57, total 570/422, mergeada no ramo depois do lote 58; avisar o FARSEER depois do lote 60). Lotes 52–54 = v0.115.0 na main. Lotes 52–54 avisados ao FARSEER (02/12 ~09h). origin/main v0.114.0 (lotes 49–51) mergeada no ramo antes do lote 53. Lotes 49–51 avisados ao FARSEER (02/12 ~08h30); avisar de novo depois do lote 54. Lote 47 conferido com a v0.113.0 (Cleric Class 0 erros). Lotes 9–50 feitos (46–48 avisados ao FARSEER; conserto do clone na v0.111.0; bug da Classe avisado) (40–42 avisados ao FARSEER) (31–33 avisados ao FARSEER) (25–27 avisados ao FARSEER) (22–24 = v0.100.0) (19–21 = v0.98.0) (16–18 = v0.97.0); origin/main v0.96.0 (lotes 13–15) mergeada no ramo; ramo rebaseado na origin/main v0.90.0 (nomes da T64: partida.mjs, lacunas.mjs, mesa.mjs; BRIEF corrigido). Lotes 1–6 já juntos pelo FARSEER (v0.89.0); lotes 7–9 avisados em 01/12 ~19h; lotes 10–12 avisados em 01/12 ~19h10. Parar até 23h30 (PC desliga 00:00). Base é origin/main (a main local está velha).
- Ferramentas em `.adepto/` (grava.py, deck.py, lotes/lN.py; fora do git): `grava.py lote.py N` completa o esqueleto do `banco/ferramentas/mostra.py` com as partes escritas e grava `banco/testes/lote-populares-N.json`; `deck.py` monta deck de teste com Ramos + o lote + 30 criaturas do banco.
- Por lote: `mostra.py` nos 10 nomes → escrever → `valida.py` → `motor-cobertura.mjs --cartas` (o que trava) → partida-deck 20 partidas → `npm run check && npm test` → pedidos-esquema.md + linha aqui → commit.
- "motor joga" = inteira na cobertura E sem `falta`.
- cartas-rx.js é link simbólico local para ~/raio-x-deck/cartas-rx.js (gitignore), o partida-deck precisa dele.

## Fila

| # | carta | % | cor | decks |
|---|---|---|---|---|
| 1 | Ancient Tomb | 9.1 | C | 976224 |
| 2 | Urborg, Tomb of Yawgmoth | 8.8 | C | 940129 |
| 3 | Boseiju, Who Endures | 19.0 | G | 930580 |
| 4 | Temple of the False God | 8.2 | C | 882710 |
| 5 | City of Brass | 8.0 | C | 859701 |
| 6 | Deadly Rollick | 14.9 | B | 808894 |
| 7 | Mana Confluence | 7.1 | C | 764254 |
| 8 | Mana Drain | 14.2 | U | 748462 |
| 9 | Mana Vault | 5.7 | C | 606296 |
| 10 | Chrome Mox | 5.6 | C | 601357 |
| 11 | Worldly Tutor | 11.3 | G | 551875 |
| 12 | Mystic Sanctuary | 10.4 | U | 548473 |
| 13 | Gemstone Caverns | 5.1 | C | 543458 |
| 14 | Prismatic Vista | 4.8 | C | 510274 |
| 15 | Fell the Profane | 9.2 | B | 501855 |
| 16 | Cabal Coffers | 9.2 | B | 498098 |
| 17 | Ash Barrens | 4.5 | C | 484456 |
| 18 | Animate Dead | 8.9 | B | 480814 |
| 19 | Sensei's Divining Top | 4.4 | C | 469407 |
| 20 | Malakir Rebirth | 8.6 | B | 465453 |
| 21 | Sign in Blood | 8.5 | B | 462751 |
| 22 | Morbid Opportunist | 8.3 | B | 451467 |
| 23 | Takenuma, Abandoned Mire | 8.3 | B | 449408 |
| 24 | Mox Diamond | 4.1 | C | 444383 |
| 25 | Everflowing Chalice | 4.1 | C | 441449 |
| 26 | Grand Abolisher | 8.7 | W | 437234 |
| 27 | Sylvan Library | 8.7 | G | 428567 |
| 28 | Infernal Grasp | 7.9 | B | 426894 |
| 29 | Untimely Malfunction | 8.0 | R | 424290 |
| 30 | Withering Torment | 7.8 | B | 424095 |
| 31 | Unexpected Windfall | 7.9 | R | 421745 |
| 32 | Exsanguinate | 7.7 | B | 418814 |
| 33 | Jet Medallion | 3.9 | C | 416737 |
| 34 | Force of Negation | 7.9 | U | 415189 |
| 35 | Ragavan, Nimble Pilferer | 7.5 | R | 401854 |
| 36 | Reality Shift | 7.6 | U | 401014 |
| 37 | Witch Enchanter | 8.0 | W | 400955 |
| 38 | Scavenger Grounds | 3.7 | C | 395527 |
| 39 | The Ozolith | 3.5 | C | 379557 |
| 40 | Skyshroud Claim | 7.7 | G | 375721 |
| 41 | Harmonize | 7.5 | G | 365032 |
| 42 | Whispersilk Cloak | 3.4 | C | 359578 |
| 43 | Sevinne's Reclamation | 7.1 | W | 355019 |
| 44 | Sapphire Medallion | 3.2 | C | 347314 |
| 45 | Utopia Sprawl | 7.1 | G | 346882 |
| 46 | Buried Alive | 6.4 | B | 346861 |
| 47 | Spark Double | 6.4 | U | 338387 |
| 48 | Shifting Woodland | 6.9 | G | 337896 |
| 49 | Eiganjo, Seat of the Empire | 6.7 | W | 334534 |
| 50 | Pact of Negation | 6.3 | U | 333944 |
| 51 | Nature's Claim | 6.7 | G | 327374 |
| 52 | Silence | 6.5 | W | 323707 |
| 53 | Helm of the Host | 3.0 | C | 323417 |
| 54 | Demolition Field | 3.0 | C | 321612 |
| 55 | Damnation | 5.9 | B | 321219 |
| 56 | Dauthi Voidwalker | 5.9 | B | 319586 |
| 57 | Toski, Bearer of Secrets | 6.5 | G | 318946 |
| 58 | Rakdos Charm | 14.9 | M | 315899 |
| 59 | Walking Ballista | 2.9 | C | 312318 |
| 60 | Cursed Mirror | 5.8 | R | 310016 |
| 61 | Cabal Ritual | 5.6 | B | 301993 |
| 62 | Urza's Cave | 2.8 | C | 301046 |
| 63 | Gaea's Cradle | 6.1 | G | 297759 |
| 64 | Soul Warden | 5.9 | W | 296105 |
| 65 | Disciple of Freyalise | 6.0 | G | 294948 |
| 66 | Ohran Frostfang | 6.0 | G | 294729 |
| 67 | Conjurer's Closet | 2.7 | C | 294199 |
| 68 | Expedition Map | 2.7 | C | 293804 |
| 69 | Plaza of Heroes | 2.7 | C | 292908 |
| 70 | Red Elemental Blast | 5.5 | R | 291812 |
| 71 | Treasure Vault | 2.7 | C | 291194 |
| 72 | Commander's Plate | 2.7 | C | 285514 |
| 73 | Mystic Monastery | 27.7 | M | 285239 |
| 74 | Mental Misstep | 5.4 | U | 285146 |
| 75 | Rise of the Dark Realms | 5.2 | B | 283822 |
| 76 | Redirect Lightning | 7.1 | R | 283445 |
| 77 | Bender's Waterskin | 3.5 | C | 281145 |
| 78 | Pyroblast | 5.3 | R | 280581 |
| 79 | Culling the Weak | 5.1 | B | 278777 |
| 80 | Diabolic Tutor | 5.1 | B | 275233 |
| 81 | Avacyn's Pilgrim | 12.3 | ? | 275118 |
| 82 | Bolt Bend | 5.1 | R | 272790 |
| 83 | Read the Bones | 5.0 | B | 272055 |
| 84 | Overwhelming Stampede | 5.5 | G | 270169 |
| 85 | Blasphemous Edict | 5.0 | B | 269886 |
| 86 | Liquimetal Torque | 2.5 | C | 269190 |
| 87 | Crypt Ghast | 5.0 | B | 269039 |
| 88 | Massacre Wurm | 5.0 | B | 268955 |
| 89 | Blind Obedience | 5.4 | W | 268812 |
| 90 | Chord of Calling | 5.5 | G | 268793 |
| 91 | Veil of Summer | 5.5 | G | 268226 |
| 92 | Relic of Legends | 2.5 | C | 267350 |
| 93 | Necropotence | 4.9 | B | 266316 |
| 94 | Wishclaw Talisman | 4.9 | B | 265667 |
| 95 | Green Sun's Zenith | 5.4 | G | 264812 |
| 96 | Pinnacle Monk | 5.0 | R | 263808 |
| 97 | Burnished Hart | 2.5 | C | 263165 |
| 98 | Strip Mine | 2.5 | C | 263126 |
| 99 | Emergence Zone | 2.4 | C | 262807 |
| 100 | Imperial Seal | 4.8 | B | 259845 |
| 101 | Return the Favor | 4.9 | R | 259682 |
| 102 | Displacer Kitten | 4.9 | U | 259514 |
| 103 | Laboratory Maniac | 4.9 | U | 258611 |
| 104 | Mindbreak Trap | 4.8 | U | 255691 |
| 105 | Springleaf Drum | 2.4 | C | 255452 |
| 106 | Talon Gates of Madara | 2.4 | C | 253138 |
| 107 | Maze of Ith | 2.4 | C | 252633 |
| 108 | Basalt Monolith | 2.3 | C | 250382 |
| 109 | Worn Powerstone | 2.3 | C | 248995 |
| 110 | Saw in Half | 4.6 | B | 248682 |
| 111 | Emerald Medallion | 2.3 | C | 244477 |
| 112 | Reprieve | 4.9 | W | 244171 |
| 113 | Bedevil | 11.5 | M | 243928 |
| 114 | Thespian's Stage | 2.3 | C | 243339 |
| 115 | Teferi's Ageless Insight | 4.6 | U | 242582 |
| 116 | Selfless Spirit | 4.8 | W | 242042 |
| 117 | Darksteel Mutation | 4.8 | W | 241384 |
| 118 | Champion of Lambholt | 4.9 | G | 239503 |
| 119 | Tibalt's Trickery | 4.5 | R | 237671 |
| 120 | Opposition Agent | 4.3 | B | 235938 |
| 121 | Mulldrifter | 4.4 | U | 234976 |
| 122 | Arbor Elf | 4.8 | G | 234578 |
| 123 | Hydroelectric Specimen | 4.4 | U | 234410 |
| 124 | Minamo, School at Water's Edge | 4.4 | U | 234012 |
| 125 | Strionic Resonator | 2.2 | C | 233068 |
| 126 | Bitterblossom | 4.3 | B | 232728 |
| 127 | Trouble in Pairs | 4.6 | W | 231069 |
| 128 | Ignoble Hierarch | 25.0 | M | 227258 |
| 129 | Shizo, Death's Storehouse | 4.2 | B | 226266 |
| 130 | Boggart Trawler | 4.2 | B | 225617 |
| 131 | Tribute to the World Tree | 4.6 | G | 225440 |
| 132 | Archdruid's Charm | 4.6 | G | 225228 |
| 133 | Torment of Hailfire | 4.1 | B | 224484 |
| 134 | Dig Through Time | 4.2 | U | 223381 |
| 135 | Imp's Mischief | 4.1 | B | 221689 |
| 136 | The Earth Crystal | 5.4 | G | 221353 |
| 137 | Noxious Revival | 4.5 | G | 220781 |
| 138 | Fog | 4.5 | G | 220765 |
| 139 | Plaguecrafter | 4.1 | B | 220484 |
| 140 | Rite of Flame | 4.1 | R | 220403 |
| 141 | Altar of Dementia | 2.1 | C | 220094 |
| 142 | Borne Upon a Wind | 4.2 | U | 219874 |
| 143 | Starting Town | 2.4 | C | 219225 |
| 144 | Bontu's Monument | 2.0 | C | 218893 |
| 145 | Goreclaw, Terror of Qal Sisma | 4.5 | G | 218652 |
| 146 | All That Glitters | 4.4 | W | 218429 |
| 147 | Snuff Out | 4.0 | B | 217678 |
| 148 | Treasure Cruise | 4.1 | U | 217296 |
| 149 | Consecrated Sphinx | 4.1 | U | 216852 |
| 150 | Into the Flood Maw | 4.1 | U | 216551 |
| 151 | Sea Gate Restoration | 4.1 | U | 216297 |
| 152 | Bridgeworks Battle | 4.4 | G | 214943 |
| 153 | Knight of the White Orchid | 4.3 | W | 214553 |
| 154 | Grim Monolith | 2.0 | C | 214251 |
| 155 | Midnight Clock | 4.1 | U | 214165 |
| 156 | Dramatic Reversal | 4.0 | U | 212604 |
| 157 | Haywire Mite | 4.3 | G | 212554 |
| 158 | Wood Elves | 4.3 | G | 211975 |
| 159 | Intangible Virtue | 4.2 | W | 211670 |
| 160 | Culling Ritual | 10.8 | M | 211440 |
| 161 | Mentor of the Meek | 4.2 | W | 210644 |
| 162 | Mayhem Devil | 9.9 | M | 210629 |
| 163 | Krosan Grip | 4.3 | G | 210536 |
| 164 | Black Market | 3.9 | B | 210455 |
| 165 | Pyretic Ritual | 3.9 | R | 210178 |
| 166 | Curse of Opulence | 3.9 | R | 208992 |
| 167 | Sundering Eruption | 3.9 | R | 208881 |
| 168 | Fact or Fiction | 3.9 | U | 207370 |
| 169 | Changeling Outcast | 3.8 | B | 207342 |
| 170 | Chain Reaction | 3.9 | R | 207275 |
| 171 | Opal Palace | 1.9 | C | 206917 |
| 172 | Charcoal Diamond | 3.8 | B | 206327 |
| 173 | Deathrite Shaman | 10.5 | M | 205530 |
| 174 | Narset's Reversal | 3.9 | U | 205229 |
| 175 | Innkeeper's Talent | 4.2 | G | 205137 |
| 176 | Archivist of Oghma | 4.1 | W | 204830 |
| 177 | Grim Tutor | 3.8 | B | 203783 |
| 178 | Seize the Spoils | 3.8 | R | 203732 |
| 179 | Riveteers Overlook | 1.9 | C | 203579 |
| 180 | Muddle the Mixture | 3.9 | U | 203535 |
| 181 | Terrasymbiosis | 5.3 | G | 203011 |
| 182 | Whip of Erebos | 3.7 | B | 202890 |
| 183 | Palladium Myr | 1.9 | C | 202363 |
| 184 | Imperial Recruiter | 3.8 | R | 201990 |
| 185 | Castle Garenbrig | 4.1 | G | 201211 |
| 186 | Lion's Eye Diamond | 1.9 | C | 200275 |
| 187 | Enduring Innocence | 4.0 | W | 200106 |
| 188 | Mockingbird | 3.8 | U | 199934 |
| 189 | Sheoldred, Whispering One | 3.7 | B | 199216 |
| 190 | Cloudshift | 4.0 | W | 198736 |
| 191 | Elvish Spirit Guide | 4.0 | G | 198276 |
| 192 | Loyal Apprentice | 3.7 | R | 197612 |
| 193 | Forbidden Orchard | 1.8 | C | 197524 |
| 194 | Fire Diamond | 3.7 | R | 197431 |
| 195 | Oran-Rief, the Vastwood | 4.0 | G | 196603 |
| 196 | Aqueous Form | 3.7 | U | 196400 |
| 197 | Kenrith's Transformation | 4.0 | G | 195990 |
| 198 | Imprisoned in the Moon | 3.7 | U | 195799 |
| 199 | Elspeth, Sun's Champion | 3.9 | W | 195701 |
| 200 | Noble Hierarch | 15.8 | ? | 195033 |
| 201 | Valley Floodcaller | 3.7 | U | 194933 |
| 202 | Kaya's Ghostform | 3.6 | B | 194481 |
| 203 | Vanquish the Horde | 3.9 | W | 194481 |
| 204 | Leyline of Anticipation | 3.7 | U | 194401 |
| 205 | Isochron Scepter | 1.8 | C | 193939 |
| 206 | Soul's Attendant | 3.9 | W | 193913 |
| 207 | Eldritch Evolution | 3.9 | G | 193450 |
| 208 | Sylvan Safekeeper | 3.9 | G | 193400 |
| 209 | Drannith Magistrate | 3.8 | W | 192653 |
| 210 | Castle Locthwain | 3.5 | B | 192609 |
| 211 | The Soul Stone | 4.6 | B | 191106 |
| 212 | Dryad Arbor | 3.9 | G | 191032 |
| 213 | Enduring Tenacity | 3.5 | B | 190842 |
| 214 | Snow-Covered Forest | 3.9 | G | 190753 |
| 215 | Tocasia's Welcome | 3.8 | W | 190008 |
| 216 | Goblin Electromancer | 8.9 | M | 189954 |
| 217 | High Tide | 3.6 | U | 189909 |
| 218 | Spinerock Knoll | 3.6 | R | 189778 |
| 219 | Bitter Triumph | 3.5 | B | 189396 |
| 220 | Ornithopter | 1.8 | C | 189023 |
| 221 | Meteor Golem | 1.8 | C | 188667 |
| 222 | Nature's Rhythm | 4.2 | G | 186769 |
| 223 | Ranger-Captain of Eos | 3.7 | W | 186586 |
| 224 | Snow-Covered Swamp | 3.4 | B | 186458 |
| 225 | Golgari Signet | 9.5 | M | 186349 |
| 226 | Snow-Covered Island | 3.5 | U | 186078 |
| 227 | Return to Nature | 3.8 | G | 185394 |
| 228 | Brash Taunter | 3.5 | R | 184274 |
| 229 | High Fae Trickster | 3.5 | U | 183763 |
| 230 | Sky Diamond | 3.5 | U | 183674 |
| 231 | Evendo, Waking Haven | 4.8 | G | 183086 |
| 232 | Enduring Curiosity | 3.5 | U | 183042 |
| 233 | Urza's Tower | 1.7 | C | 182887 |
| 234 | Urza's Mine | 1.7 | C | 181702 |
| 235 | Urza's Power Plant | 1.7 | C | 181467 |
| 236 | Ledger Shredder | 3.4 | U | 181371 |
| 237 | Forsaken Monument | 1.7 | C | 181344 |
| 238 | The Mycosynth Gardens | 1.7 | C | 180420 |
| 239 | Witch's Cottage | 3.3 | B | 180274 |
| 240 | Lotus Field | 1.7 | C | 180216 |
| 241 | Heraldic Banner | 1.7 | C | 178929 |
| 242 | Ghost Quarter | 1.7 | C | 178677 |
| 243 | Beseech the Mirror | 3.3 | B | 178300 |
| 244 | Talrand, Sky Summoner | 3.4 | U | 178283 |
| 245 | Abrupt Decay | 9.1 | M | 178268 |
| 246 | Ayara, First of Locthwain | 3.3 | B | 177767 |
| 247 | Nadier's Nightblade | 3.3 | B | 177384 |
| 248 | Xorn | 3.3 | R | 176959 |
| 249 | Blade of Selves | 1.6 | C | 176027 |
| 250 | Curse of the Swine | 3.3 | U | 176023 |
| 251 | Elesh Norn, Grand Cenobite | 3.5 | W | 175901 |
| 252 | Kappa Cannoneer | 3.3 | U | 175895 |
| 253 | Breach the Multiverse | 3.2 | B | 175693 |
| 254 | Yawgmoth, Thran Physician | 3.2 | B | 175652 |
| 255 | Rite of Replication | 3.3 | U | 175509 |
| 256 | Zuran Orb | 1.6 | C | 175129 |
| 257 | Spell Pierce | 3.3 | U | 174941 |
| 258 | Disrupt Decorum | 3.3 | R | 174321 |
| 259 | Tragic Slip | 3.2 | B | 173772 |
| 260 | Essence Flux | 3.3 | U | 173632 |
| 261 | Burgeoning | 3.5 | G | 173255 |
| 262 | Descent into Avernus | 3.2 | R | 172720 |
| 263 | Serum Visions | 3.3 | U | 172717 |
| 264 | Reconnaissance Mission | 3.3 | U | 172137 |
| 265 | Dismember | 3.2 | B | 172129 |
| 266 | Tainted Pact | 3.2 | B | 172116 |
| 267 | Grim Hireling | 3.2 | B | 171737 |
| 268 | Shared Roots | 5.3 | G | 171477 |
| 269 | Archmage of Runes | 3.2 | U | 171159 |
| 270 | Throne of Eldraine | 1.6 | C | 170907 |
| 271 | Delney, Streetwise Lookout | 3.4 | W | 170778 |
| 272 | Vesuva | 1.6 | C | 170472 |
| 273 | Archway of Innovation | 3.2 | U | 170378 |
| 274 | City on Fire | 3.2 | R | 170146 |
| 275 | Revitalizing Repast | 8.7 | M | 170044 |
| 276 | Demonic Consultation | 3.1 | B | 169123 |
| 277 | Archon of Cruelty | 3.1 | B | 168675 |
| 278 | Pull from Tomorrow | 3.2 | U | 168355 |
| 279 | Peregrine Drake | 3.2 | U | 168297 |
| 280 | Eladamri's Call | 8.7 | M | 168181 |
| 281 | Resculpt | 3.2 | U | 168039 |
| 282 | Desperate Ritual | 3.2 | R | 168029 |
| 283 | Cut a Deal | 3.3 | W | 167567 |
| 284 | Solve the Equation | 3.2 | U | 167106 |
| 285 | Approach of the Second Sun | 3.3 | W | 167085 |
| 286 | Fountainport | 1.6 | C | 167027 |
| 287 | Sejiri Shelter | 3.3 | W | 165626 |
| 288 | All Is Dust | 1.5 | C | 164873 |
| 289 | Crashing Drawbridge | 1.5 | C | 164710 |
| 290 | Agadeem's Awakening | 3.0 | B | 164562 |
| 291 | Cabal Stronghold | 3.0 | B | 164496 |
| 292 | Cabaretti Courtyard | 1.5 | C | 163608 |
| 293 | Mechanized Production | 3.1 | U | 163371 |
| 294 | Dispel | 3.1 | U | 163344 |
| 295 | Caged Sun | 1.5 | C | 163126 |
| 296 | Sokenzan, Crucible of Defiance | 3.1 | R | 162949 |
| 297 | Karmic Guide | 3.2 | W | 162775 |
| 298 | Wilderness Reclamation | 3.3 | G | 162504 |
| 299 | Blighted Woodland | 3.3 | G | 162497 |
| 300 | Defile | 3.0 | B | 162135 |
| 301 | Chain of Vapor | 3.1 | U | 161513 |
| 302 | Restoration Magic | 3.9 | W | 161256 |
| 303 | Last March of the Ents | 3.3 | G | 161107 |
| 304 | Narset, Parter of Veils | 3.0 | U | 161079 |
| 305 | Eerie Interlude | 3.2 | W | 160190 |
| 306 | Fumigate | 3.2 | W | 159837 |
| 307 | Monologue Tax | 3.2 | W | 159746 |
| 308 | Windborn Muse | 3.2 | W | 159735 |
| 309 | Serra Ascendant | 3.2 | W | 159120 |
| 310 | Mines of Moria | 3.0 | R | 158979 |
| 311 | Force of Vigor | 3.2 | G | 158803 |
| 312 | Arcane Lighthouse | 1.5 | C | 158291 |
| 313 | Abandoned Air Temple | 4.8 | W | 158242 |
| 314 | Pest Infestation | 3.2 | G | 157602 |
| 315 | Rewind | 3.0 | U | 157564 |
| 316 | Training Grounds | 3.0 | U | 157341 |
| 317 | Combustible Gearhulk | 3.0 | R | 157308 |
| 318 | Omniscience | 3.0 | U | 157296 |
| 319 | Rivendell | 3.0 | U | 157173 |
| 320 | Necromancy | 2.9 | B | 156968 |
| 321 | Herd Heirloom | 3.5 | G | 156554 |
| 322 | Castle Vantress | 3.0 | U | 156518 |
| 323 | Syphon Mind | 2.9 | B | 156200 |
| 324 | Swarmyard | 1.5 | C | 156053 |
| 325 | Spellskite | 2.9 | U | 155831 |
| 326 | Three Steps Ahead | 2.9 | U | 155350 |
| 327 | Krosan Verge | 1.4 | C | 154792 |
| 328 | Torbran, Thane of Red Fell | 2.9 | R | 154704 |
| 329 | Heliod, Sun-Crowned | 3.1 | W | 154295 |
| 330 | Badgermole Cub | 4.7 | G | 154062 |
| 331 | Unwind | 2.9 | U | 153360 |
| 332 | Barren Moor | 2.8 | B | 152368 |
| 333 | Slip Out the Back | 2.9 | U | 151613 |
| 334 | Wurmcoil Engine | 1.4 | C | 151338 |
| 335 | Hunter's Insight | 3.1 | G | 151325 |
| 336 | Jace, Wielder of Mysteries | 2.9 | U | 151177 |
| 337 | Tranquil Thicket | 3.1 | G | 150655 |
| 338 | Ram Through | 3.1 | G | 150292 |
| 339 | Marauding Blight-Priest | 2.8 | B | 149927 |
| 340 | Secret Rendezvous | 3.0 | W | 149852 |
| 341 | Tezzeret, Cruel Captain | 1.7 | C | 149554 |
| 342 | The Darkness Crystal | 3.2 | B | 149466 |
| 343 | Ugin, the Ineffable | 1.4 | C | 148490 |
| 344 | Strix Serenade | 2.8 | U | 148255 |
| 345 | Sakashima of a Thousand Faces | 2.8 | U | 148156 |
| 346 | Marvin, Murderous Mimic | 1.4 | C | 147697 |
| 347 | Thriving Heath | 2.9 | W | 147675 |
| 348 | The Reality Chip | 2.8 | U | 147147 |
| 349 | Stock Up | 2.9 | U | 147139 |
| 350 | Not Dead After All | 2.7 | B | 146960 |
| 351 | Wall of Omens | 2.9 | W | 146584 |
| 352 | Elesh Norn, Mother of Machines | 2.9 | W | 146124 |
| 353 | Marble Diamond | 2.9 | W | 146065 |
| 354 | Snow-Covered Plains | 2.9 | W | 145511 |
| 355 | Drakuseth, Maw of Flames | 2.7 | R | 145501 |
| 356 | City of Traitors | 1.4 | C | 145243 |
| 357 | Great Train Heist | 2.7 | R | 145209 |
| 358 | Ethereal Armor | 2.9 | W | 144673 |
| 359 | Sheoldred's Edict | 2.7 | B | 144534 |
| 360 | Crackle with Power | 2.7 | R | 144133 |
| 361 | Suture Priest | 2.9 | W | 144063 |
| 362 | Plumb the Forbidden | 2.7 | B | 143960 |
| 363 | Firebrand Archer | 2.7 | R | 143811 |
| 364 | Up the Beanstalk | 2.9 | G | 142833 |
| 365 | Nezahal, Primal Tide | 2.7 | U | 142784 |
| 366 | Summon: Bahamut | 1.6 | C | 142739 |
| 367 | Lonely Sandbar | 2.7 | U | 142451 |
| 368 | Glasspool Mimic | 2.7 | U | 142033 |
| 369 | Flare of Duplication | 2.7 | R | 141958 |
| 370 | Mirrormade | 2.7 | U | 141906 |
| 371 | Spymaster's Vault | 2.6 | B | 140956 |
| 372 | Midgar, City of Mako | 3.1 | B | 140880 |
| 373 | Formidable Speaker | 4.1 | G | 140729 |
| 374 | Tekuthal, Inquiry Dominus | 2.7 | U | 140691 |
| 375 | Fiery Inscription | 2.6 | R | 140480 |
| 376 | Silent Arbiter | 1.3 | C | 140022 |
| 377 | Tyrite Sanctum | 1.3 | C | 139868 |
| 378 | Brainsurge | 2.6 | U | 139712 |
| 379 | Triumph of the Hordes | 2.9 | G | 139654 |
| 380 | Revel in Riches | 2.6 | B | 139487 |
| 381 | Requisition Raid | 2.8 | W | 139344 |
| 382 | Soul Shatter | 2.6 | B | 139021 |
| 383 | Sphere Grid | 3.3 | G | 138843 |
| 384 | Glaring Fleshraker | 1.3 | C | 138820 |
| 385 | The Black Gate | 2.6 | B | 138755 |
| 386 | Homeward Path | 1.3 | C | 138608 |
| 387 | Wan Shi Tong, Librarian | 3.9 | U | 138568 |
| 388 | Millikin | 1.3 | C | 138517 |
| 389 | Goblin Engineer | 2.6 | R | 137683 |
| 390 | Painful Quandary | 2.5 | B | 137216 |
| 391 | Umbral Collar Zealot | 3.2 | B | 136898 |
| 392 | Ezuri's Predation | 2.8 | G | 136681 |
| 393 | Thriving Bluff | 2.6 | R | 136658 |
| 394 | Cascading Cataracts | 1.3 | C | 136584 |
| 395 | Steel Hellkite | 1.3 | C | 136536 |
| 396 | Clever Impersonator | 2.6 | U | 136306 |
| 397 | Shrine of the Forsaken Gods | 1.3 | C | 135782 |
| 398 | Shark Typhoon | 2.6 | U | 135415 |
| 399 | Siren Stormtamer | 2.6 | U | 135409 |
| 400 | Wasteland | 1.3 | C | 135126 |
| 401 | Thriving Moor | 2.5 | B | 135068 |
| 402 | Artisan of Kozilek | 1.3 | C | 134931 |
| 403 | Arachnogenesis | 2.8 | G | 134744 |
| 404 | Lórien Revealed | 2.5 | U | 134541 |
| 405 | Insatiable Avarice | 2.5 | B | 134293 |
| 406 | Weftstalker Ardent | 3.2 | R | 134270 |
| 407 | Secret Tunnel | 1.9 | C | 134195 |
| 408 | Vraska, Betrayal's Sting | 2.5 | B | 134175 |
| 409 | Electro, Assaulting Battery | 3.4 | R | 134001 |
| 410 | Amphibian Downpour | 2.5 | U | 133845 |
| 411 | Wheel of Misfortune | 2.5 | R | 133647 |
| 412 | Light Up the Stage | 2.5 | R | 133260 |
| 413 | Kardur, Doomscourge | 6.2 | M | 132604 |
| 414 | Neheb, the Eternal | 2.5 | R | 132166 |
| 415 | Coveted Jewel | 1.2 | C | 132090 |
| 416 | Primal Vigor | 2.7 | G | 131909 |
| 417 | Chromatic Orrery | 1.2 | C | 131864 |
| 418 | Patriar's Seal | 1.2 | C | 131794 |
| 419 | Migration Path | 2.7 | G | 131779 |
| 420 | Sheltered by Ghosts | 2.6 | W | 131564 |
| 421 | Bushwhack | 2.7 | G | 131540 |
| 422 | Scourge of the Throne | 2.5 | R | 131201 |
| 423 | Full Throttle | 2.5 | R | 130771 |
| 424 | Duelist's Heritage | 2.6 | W | 130291 |
| 425 | Valakut, the Molten Pinnacle | 2.4 | R | 130144 |
| 426 | Snow-Covered Mountain | 2.4 | R | 129621 |
| 427 | Astral Cornucopia | 1.2 | C | 129338 |
| 428 | Dakmor Salvage | 2.4 | B | 129022 |
| 429 | Vibrant Cityscape | 1.7 | C | 128997 |
| 430 | Undying Malice | 2.4 | B | 128581 |
| 431 | Explosive Vegetation | 2.6 | G | 128518 |
| 432 | Defense of the Heart | 2.6 | G | 128491 |
| 433 | Haliya, Guided by Light | 3.2 | W | 127906 |
| 434 | Maestros Theater | 1.2 | C | 127855 |
| 435 | Flare of Malice | 2.3 | B | 127074 |
| 436 | Wandering Archaic | 1.2 | C | 126882 |
| 437 | Pollywog Prodigy | 2.4 | U | 126842 |
| 438 | Martial Coup | 2.5 | W | 126807 |
| 439 | Experimental Augury | 2.4 | U | 126338 |
| 440 | Sylvan Scrying | 2.6 | G | 126215 |
| 441 | Guildless Commons | 1.2 | C | 125970 |
| 442 | Prismari Command | 5.9 | M | 125815 |
| 443 | Enter the Enigma | 2.4 | U | 125275 |
| 444 | Teferi, Time Raveler | 6.0 | M | 125017 |
| 445 | Awaken the Woods | 2.5 | G | 124817 |
| 446 | Pristine Talisman | 1.2 | C | 124765 |
| 447 | Staff of Compleation | 1.2 | C | 124678 |
| 448 | Persist | 2.3 | B | 124635 |
| 449 | Lindblum, Industrial Regency | 2.8 | R | 124468 |
| 450 | Ulamog, the Ceaseless Hunger | 1.2 | C | 124450 |
| 451 | Shimmer Myr | 1.2 | C | 124360 |
| 452 | Finale of Revelation | 2.4 | U | 124290 |
| 453 | Brokers Hideout | 1.2 | C | 124197 |
| 454 | Ad Nauseam | 2.3 | B | 123599 |
| 455 | Genesis Wave | 2.5 | G | 123169 |
| 456 | Chronicle of Victory | 1.9 | C | 123106 |
| 457 | Brass's Bounty | 2.3 | R | 122848 |
| 458 | Bulk Up | 2.3 | R | 122378 |
| 459 | Muraganda Raceway | 1.2 | C | 122250 |
| 460 | Colossal Majesty | 2.5 | G | 122069 |
| 461 | Adventurer's Inn | 1.3 | C | 121956 |
| 462 | Rootborn Defenses | 2.4 | W | 121776 |
| 463 | Carpet of Flowers | 2.5 | G | 121397 |
| 464 | Electrodominance | 2.3 | R | 120915 |
| 465 | Halimar Depths | 2.3 | U | 120859 |
| 466 | Boltwave | 2.3 | R | 120772 |
| 467 | Cleric Class | 2.4 | W | 119984 |
| 468 | Deflecting Palm | 5.7 | M | 119833 |
| 469 | Vampiric Rites | 2.2 | B | 119068 |
| 470 | The Eternity Elevator | 1.4 | C | 118916 |
| 471 | Shiny Impetus | 2.2 | R | 118838 |
| 472 | Regrowth | 2.4 | G | 118664 |
| 473 | Embercleave | 2.2 | R | 118659 |
| 474 | Shalai, Voice of Plenty | 6.1 | M | 118346 |
| 475 | Kambal, Profiteering Mayor | 5.7 | M | 118245 |
| 476 | Ominous Seas | 2.2 | U | 118118 |
| 477 | Legion Leadership | 5.5 | M | 117438 |
| 478 | Avatar's Wrath | 3.5 | W | 117317 |
| 479 | Legolas's Quick Reflexes | 2.4 | G | 117257 |
| 480 | Delayed Blast Fireball | 2.2 | R | 117029 |
| 481 | Exploration Broodship | 3.0 | G | 116850 |
| 482 | Shatterskull Smashing | 2.2 | R | 116828 |
| 483 | Echoes of Eternity | 1.1 | C | 116522 |
| 484 | Reverberate | 2.2 | R | 116401 |
| 485 | No Mercy | 2.1 | B | 116258 |
| 486 | Fake Your Own Death | 2.1 | B | 116219 |
| 487 | Feign Death | 2.1 | B | 115647 |
| 488 | Fling | 2.2 | R | 115559 |
| 489 | Comet Storm | 2.2 | R | 115354 |
| 490 | Secluded Steppe | 2.3 | W | 115207 |
| 491 | Invasion of Ikoria | 2.3 | G | 114833 |
| 492 | Adagia, Windswept Bastion | 2.9 | W | 114781 |
| 493 | Deep Analysis | 2.2 | U | 114633 |
| 494 | Mantle of the Ancients | 2.3 | W | 114582 |
| 495 | Gaea's Gift | 2.3 | G | 114523 |
| 496 | Monumental Henge | 2.3 | W | 114262 |
| 497 | Concordant Crossroads | 2.3 | G | 114165 |
| 498 | Rain of Riches | 2.1 | R | 114161 |
| 499 | Caduceus, Staff of Hermes | 2.3 | W | 114031 |
| 500 | Fracture | 5.5 | M | 113892 |
| 501 | Obscuring Haze | 2.3 | G | 113442 |
| 502 | Stump Stomp | 5.7 | M | 113328 |
| 503 | Cover of Darkness | 2.1 | B | 113268 |
| 504 | Hangarback Walker | 1.1 | C | 113225 |
| 505 | Diamond Pick-Axe | 2.1 | R | 112762 |
| 506 | Lifecrafter's Bestiary | 2.3 | G | 112700 |
| 507 | Sneak Attack | 2.1 | R | 112591 |
| 508 | Chatterfang, Squirrel General | 5.7 | M | 112586 |
| 509 | Rebuff the Wicked | 2.2 | W | 112404 |
| 510 | Decree of Pain | 2.1 | B | 112269 |
| 511 | Resourceful Defense | 2.2 | W | 112005 |
| 512 | Westvale Abbey | 2.1 | B | 111965 |
| 513 | Natural Order | 2.3 | G | 111906 |
| 514 | Erode | 4.8 | W | 111757 |
| 515 | Stonecoil Serpent | 1.0 | C | 111616 |
| 516 | Coastal Piracy | 2.1 | U | 111589 |
| 517 | Coiling Oracle | 5.5 | M | 111416 |
| 518 | In Garruk's Wake | 2.1 | B | 111372 |
| 519 | Uthros Research Craft | 2.7 | U | 111194 |
| 520 | Heliod's Intervention | 2.2 | W | 111190 |
| 521 | Horizon of Progress | 1.0 | C | 111092 |
| 522 | Final Fortune | 2.1 | R | 111054 |
| 523 | Fell the Mighty | 2.2 | W | 111026 |
| 524 | Null Elemental Blast | 1.0 | C | 110809 |
| 525 | Artist's Talent | 2.1 | R | 110618 |
| 526 | Xenagos, God of Revels | 5.5 | M | 109734 |
| 527 | Ba Sing Se | 3.4 | G | 109291 |
| 528 | Freed from the Real | 2.1 | U | 109253 |
| 529 | It That Betrays | 1.0 | C | 109179 |
| 530 | Fire Nation Palace | 3.1 | R | 108812 |
| 531 | Ugin, the Spirit Dragon | 1.0 | C | 108475 |
| 532 | Unnatural Restoration | 2.2 | G | 108461 |
| 533 | The Grey Havens | 1.0 | C | 108275 |
| 534 | Stitch Together | 2.0 | B | 107731 |
| 535 | Ulamog, the Defiler | 1.0 | C | 107318 |
| 536 | Eldrazi Conscription | 1.0 | C | 106850 |
| 537 | Seize the Day | 2.0 | R | 106794 |
| 538 | Relentless Assault | 2.0 | R | 106776 |
| 539 | Awakening Zone | 2.2 | G | 106070 |
| 540 | Chameleon, Master of Disguise | 2.8 | U | 105973 |
| 541 | Smuggler's Surprise | 2.2 | G | 105745 |
| 542 | Time Wipe | 5.1 | M | 105386 |
| 543 | Fiery Confluence | 2.0 | R | 105374 |
| 544 | Parting Gust | 2.1 | W | 104702 |
| 545 | Galadriel's Dismissal | 2.1 | W | 104598 |
| 546 | Pirate's Pillage | 2.0 | R | 104582 |
| 547 | Renewed Solidarity | 2.2 | W | 104460 |
| 548 | Urza's Ruinous Blast | 2.1 | W | 104164 |
| 549 | Overprotect | 2.1 | G | 103968 |
| 550 | Waterlogged Teachings | 4.6 | M | 103743 |
| 551 | Kozilek, the Great Distortion | 1.0 | C | 103307 |
| 552 | Maddening Cacophony | 2.0 | U | 103288 |
| 553 | Unmarked Grave | 1.9 | B | 103285 |
| 554 | Smuggler's Share | 2.1 | W | 103201 |
| 555 | Springleaf Parade | 3.6 | G | 103046 |
| 556 | Orim's Chant | 2.1 | W | 102888 |
| 557 | Thousand-Year Storm | 4.8 | M | 102877 |
| 558 | Void Winnower | 1.0 | C | 102541 |
| 559 | Drown in the Loch | 4.5 | M | 102263 |
| 560 | Prismatic Lens | 1.0 | C | 102161 |
| 561 | Unleash Fury | 1.9 | R | 102076 |
| 562 | Oversold Cemetery | 1.9 | B | 101354 |
| 563 | Lively Dirge | 1.9 | B | 101333 |
| 564 | Call the Coppercoats | 2.0 | W | 101315 |
| 565 | Susur Secundi, Void Altar | 2.4 | B | 101155 |
| 566 | Bitterbloom Bearer | 2.6 | B | 100869 |
| 567 | Izzet Charm | 4.7 | M | 100818 |
| 568 | Extraplanar Lens | 0.9 | C | 100443 |
| 569 | Traverse the Outlands | 2.0 | G | 100398 |
| 570 | Quantum Misalignment | 1.9 | U | 100101 |
| 571 | Druid Class | 2.0 | G | 100051 |
| 572 | Spirit Mantle | 2.0 | W | 100003 |
| 573 | Unstoppable Plan | 2.0 | U | 99979 |
| 574 | Origin of Metalbending | 3.1 | G | 99879 |
| 575 | Planar Genesis | 4.9 | M | 99870 |
| 576 | Blood Money | 1.8 | B | 99855 |
| 577 | Nissa, Who Shakes the World | 2.0 | G | 99329 |
| 578 | Winds of Rath | 2.0 | W | 98917 |
| 579 | Eerie Ultimatum | 10.6 | M | 98854 |
| 580 | Proft's Eidetic Memory | 1.9 | U | 98590 |
| 581 | Overrun | 2.0 | G | 98501 |
| 582 | Praetor's Grasp | 1.8 | B | 98335 |
| 583 | Molten Duplication | 1.8 | R | 98316 |
| 584 | Open the Way | 2.0 | G | 98282 |
| 585 | Intruder Alarm | 1.9 | U | 98145 |
| 586 | Profane Tutor | 1.8 | B | 98135 |
| 587 | Fable of the Mirror-Breaker | 1.8 | R | 97431 |
| 588 | Paradise Mantle | 0.9 | C | 97317 |
| 589 | Supernatural Stamina | 1.8 | B | 97211 |
| 590 | Barad-dûr | 1.8 | B | 97071 |
| 591 | Painful Truths | 1.8 | B | 97039 |
| 592 | Gift of the Viper | 2.0 | G | 96841 |
| 593 | The Aetherspark | 0.9 | C | 96566 |
| 594 | Seize the Spotlight | 1.8 | R | 96539 |
| 595 | Khalni Ambush | 2.0 | G | 96334 |
| 596 | Call Forth the Tempest | 1.8 | R | 96218 |
| 597 | The Walls of Ba Sing Se | 1.4 | C | 95972 |
| 598 | Hit the Mother Lode | 1.8 | R | 95610 |
| 599 | Tezzeret the Seeker | 1.8 | U | 95327 |
| 600 | Season of Gathering | 1.9 | G | 95237 |
| 601 | Insurrection | 1.8 | R | 95137 |
| 602 | Psychic Corrosion | 1.8 | U | 95071 |
| 603 | Timely Ward | 1.9 | W | 94979 |
| 604 | Circuitous Route | 1.9 | G | 94681 |
| 605 | The Eternal Wanderer | 1.9 | W | 94679 |
| 606 | Brave the Sands | 1.9 | W | 94376 |
| 607 | Darkness | 1.7 | B | 94329 |
| 608 | Cycle of Renewal | 2.9 | G | 94276 |
| 609 | Anticausal Vestige | 1.1 | C | 94268 |
| 610 | Nyx Lotus | 0.9 | C | 94154 |
| 611 | White Sun's Twilight | 1.9 | W | 93936 |
| 612 | Skrelv's Hive | 1.9 | W | 93933 |
| 613 | Scheming Symmetry | 1.7 | B | 93930 |
| 614 | Extravagant Replication | 1.8 | U | 93843 |
| 615 | Get Lost | 1.9 | W | 93613 |
| 616 | Razorgrass Ambush | 1.9 | W | 93297 |
| 617 | Song of the Dryads | 1.9 | G | 92649 |
| 618 | Mana Reflection | 1.9 | G | 92569 |
| 619 | Power Fist | 1.9 | G | 92125 |
| 620 | True Conviction | 1.8 | W | 92030 |
| 621 | Touch the Spirit Realm | 1.8 | W | 91435 |
| 622 | Gift of Immortality | 1.8 | W | 91411 |
| 623 | Passionate Archaeologist | 1.7 | R | 91324 |
| 624 | Grave Researcher | 3.6 | B | 91230 |
| 625 | Loran's Escape | 1.8 | W | 91112 |
| 626 | Sage's Reverie | 1.8 | W | 90679 |
| 627 | Divine Visitation | 1.8 | W | 90572 |
| 628 | The Last Agni Kai | 2.5 | R | 90317 |
| 629 | Day of Judgment | 1.8 | W | 90023 |
| 630 | Angel's Grace | 1.8 | W | 89584 |
| 631 | Eldritch Immunity | 0.8 | C | 89308 |
| 632 | Winds of Abandon | 1.8 | W | 89294 |
| 633 | As Foretold | 1.7 | U | 88811 |
| 634 | Norn's Annex | 1.8 | W | 88811 |
| 635 | Search for Tomorrow | 1.8 | G | 88643 |
| 636 | Black Sun's Zenith | 1.6 | B | 88635 |
| 637 | Walk-In Closet // Forgotten Cellar | 1.8 | G | 88417 |
| 638 | Split Up | 1.8 | W | 88050 |
| 639 | Deafening Silence | 1.7 | W | 87308 |
| 640 | Warping Wail | 0.8 | C | 87279 |
| 641 | Shinka, the Bloodsoaked Keep | 1.6 | R | 87014 |
| 642 | Copy Enchantment | 1.6 | U | 86882 |
| 643 | Tormenting Voice | 1.6 | R | 86857 |
| 644 | Dreamstone Hedron | 0.8 | C | 86749 |
| 645 | Whirlwind of Thought | 8.4 | M | 86530 |
| 646 | Witness Protection | 1.6 | U | 86464 |
| 647 | Sonic Screwdriver | 0.8 | C | 86273 |
| 648 | Wound Reflection | 1.6 | B | 85969 |
| 649 | Chart a Course | 1.6 | U | 85867 |
| 650 | Nasty End | 1.6 | B | 85770 |
| 651 | Winged Boots | 1.6 | U | 85391 |
| 652 | Time Warp | 1.6 | U | 85210 |
| 653 | Crystal Skull, Isu Spyglass | 1.6 | U | 85199 |
| 654 | Wild Magic Surge | 1.6 | R | 84994 |
| 655 | Hero's Downfall | 1.6 | B | 84957 |
| 656 | Silundi Vision | 1.6 | U | 84946 |
| 657 | Flicker of Fate | 1.7 | W | 84318 |
| 658 | Virtue of Persistence | 1.5 | B | 84027 |
| 659 | Kozilek's Command | 0.8 | C | 83926 |
| 660 | Earthbender Ascension | 2.6 | G | 83746 |
| 661 | Bootleggers' Stash | 1.7 | G | 83604 |
| 662 | Frostcliff Siege | 5.1 | M | 83384 |
| 663 | One with the Multiverse | 1.6 | U | 83311 |
| 664 | There and Back Again | 1.6 | R | 83285 |
| 665 | Alchemist's Talent | 1.6 | R | 83232 |
| 666 | Overkill | 1.8 | B | 83022 |
| 667 | Sunhome, Fortress of the Legion | 3.9 | M | 82930 |
| 668 | Will of the Jeskai | 1.7 | R | 82683 |
| 669 | Fractured Sanity | 1.6 | U | 82418 |
| 670 | Jidoor, Aristocratic Capital | 1.8 | U | 82350 |
| 671 | Maelstrom Wanderer | 8.2 | M | 82224 |
| 672 | Relic of Sauron | 7.5 | M | 82214 |
| 673 | Drown in Ichor | 1.5 | B | 81993 |
| 674 | Dawn Charm | 1.6 | W | 81941 |
| 675 | Crash Through | 1.5 | R | 81865 |
| 676 | Overpowering Attack | 1.5 | R | 81839 |
| 677 | Reckless Impulse | 1.5 | R | 81742 |
| 678 | Birthing Pod | 1.7 | G | 81435 |
| 679 | Everybody Lives! | 1.6 | W | 81354 |
| 680 | Crippling Fear | 1.5 | B | 81205 |
| 681 | Personal Tutor | 1.5 | U | 81197 |
| 682 | Will of the Mardu | 1.8 | W | 81106 |
| 683 | Single Combat | 1.6 | W | 80943 |
| 684 | Mana Tithe | 1.6 | W | 80793 |
| 685 | Sudden Spoiling | 1.5 | B | 80707 |
| 686 | Teferi, Master of Time | 1.5 | U | 80648 |
| 687 | Garruk, Primal Hunter | 1.6 | G | 80560 |
| 688 | Coldsteel Heart | 0.8 | C | 80556 |
| 689 | Duty Beyond Death | 1.8 | W | 80223 |
| 690 | Airbender Ascension | 2.4 | W | 80193 |
| 691 | Minas Morgul, Dark Fortress | 1.5 | B | 80114 |
| 692 | Super State | 0.9 | C | 80067 |
| 693 | Improvisation Capstone | 3.2 | R | 79947 |
| 694 | Laughing Mad | 1.8 | R | 79903 |
| 695 | Liliana of the Dark Realms | 1.5 | B | 79865 |
| 696 | Wrenn's Resolve | 1.5 | R | 79659 |
| 697 | Glimpse the Impossible | 1.5 | R | 79552 |
| 698 | Rise of the Eldrazi | 0.7 | C | 79546 |
| 699 | Rise of the Witch-king | 4.1 | M | 79450 |
| 700 | Hagra Mauling | 1.5 | B | 79258 |
| 701 | Aetheric Amplifier | 0.8 | C | 78991 |
| 702 | Karn, the Great Creator | 0.7 | C | 78227 |
| 703 | Carnelian Orb of Dragonkind | 1.5 | R | 77893 |
| 704 | Insight Engine | 1.9 | U | 77869 |
| 705 | Aura of Silence | 1.5 | W | 77275 |
| 706 | Lightning Strike | 1.4 | R | 77030 |
| 707 | Agna Qel'a | 2.2 | U | 76502 |
| 708 | Strength of the Harvest | 4.0 | M | 76497 |
| 709 | The Key to the Vault | 1.4 | U | 76199 |
| 710 | Final Showdown | 1.5 | W | 76127 |
| 711 | Imposter Mech | 1.4 | U | 76091 |
| 712 | Ondu Inversion | 1.5 | W | 75952 |
| 713 | Combat Research | 1.4 | U | 75874 |
| 714 | Bloodline Bidding | 2.4 | B | 75866 |
| 715 | Eureka Moment | 3.7 | M | 75731 |
| 716 | Flare of Cultivation | 1.5 | G | 75664 |
| 717 | Gut Shot | 1.4 | R | 75610 |
| 718 | Season of Weaving | 1.4 | U | 75596 |
| 719 | Doom Blade | 1.4 | B | 75592 |
| 720 | Jaya's Immolating Inferno | 1.4 | R | 75493 |
| 721 | Greed | 1.4 | B | 75153 |
| 722 | Dance of the Dead | 1.4 | B | 75098 |
| 723 | Oko, Thief of Crowns | 3.7 | M | 74705 |
| 724 | Blacksmith's Skill | 1.5 | W | 74650 |
| 725 | Sunforger | 3.5 | M | 74416 |
| 726 | Spiteful Banditry | 1.4 | R | 74342 |
| 727 | Deathreap Ritual | 3.8 | M | 73854 |
| 728 | Broken Bond | 1.5 | G | 73846 |
| 729 | Kindred Summons | 1.5 | G | 73787 |
| 730 | Starfall Invocation | 1.5 | W | 73761 |
| 731 | Rest in Peace | 1.5 | W | 73567 |
| 732 | Wrap in Vigor | 1.5 | G | 73432 |
| 733 | Constant Mists | 1.5 | G | 73163 |
| 734 | Tainted Strike | 1.3 | B | 73104 |
| 735 | Slaughter the Strong | 1.5 | W | 73086 |
| 736 | Manabarbs | 1.4 | R | 73035 |
| 737 | Virtue of Knowledge | 1.4 | U | 72810 |
| 738 | Not of This World | 0.7 | C | 72783 |
| 739 | Vraska's Fall | 1.3 | B | 72770 |
| 740 | Turntimber Symbiosis | 1.5 | G | 72580 |
| 741 | Chthonian Nightmare | 1.3 | B | 72476 |
| 742 | Together Forever | 1.4 | W | 72450 |
| 743 | Glittering Stockpile | 1.4 | R | 72399 |
| 744 | Grim Backwoods | 3.7 | M | 71996 |
| 745 | Dawn of Hope | 1.4 | W | 71779 |
| 746 | Consuming Corruption | 1.3 | B | 71777 |
| 747 | Grist, the Hunger Tide | 3.6 | M | 71459 |
| 748 | Pyrohemia | 1.3 | R | 71185 |
| 749 | Arcane Bombardment | 1.3 | R | 71104 |
| 750 | Dictate of the Twin Gods | 1.3 | R | 70968 |
| 751 | Professor Onyx | 1.3 | B | 70765 |
| 752 | Crackling Doom | 6.8 | M | 70532 |
| 753 | Outpost Siege | 1.3 | R | 70348 |
| 754 | Whelming Wave | 1.3 | U | 70334 |
| 755 | Force of Despair | 1.3 | B | 70247 |
| 756 | Assemble the Legion | 3.3 | M | 70131 |
| 757 | Desolate Lighthouse | 3.3 | M | 70077 |
| 758 | Inscription of Abundance | 1.4 | G | 70073 |
| 759 | The Indomitable | 1.3 | U | 69856 |
| 760 | Invert Polarity | 3.3 | M | 69760 |
| 761 | Ichormoon Gauntlet | 1.3 | U | 69751 |
| 762 | The Queen of Dale | 4.6 | W | 69621 |
| 763 | Naturalize | 1.4 | G | 69354 |
| 764 | Bow of Nylea | 1.4 | G | 69236 |
| 765 | Black Mage's Rod | 1.5 | B | 69173 |
| 766 | Aminatou's Augury | 1.3 | U | 69000 |
| 767 | Neoform | 3.4 | M | 68982 |
| 768 | Llanowar Reborn | 1.4 | G | 68974 |
| 769 | Ral, Crackling Wit | 3.3 | M | 68891 |
| 770 | Abundant Countryside | 1.1 | C | 68798 |
| 771 | Two-Handed Axe | 1.3 | R | 68605 |
| 772 | The Seriema | 1.7 | W | 67946 |
| 773 | Expropriate | 1.3 | U | 67920 |
| 774 | Wand of Wonder | 1.3 | R | 67712 |
| 775 | Heritage Reclamation | 1.5 | G | 67591 |
| 776 | Merchant Scroll | 1.3 | U | 67579 |
| 777 | Reiterate | 1.3 | R | 67567 |
| 778 | Emeritus of Woe | 2.8 | B | 67444 |
| 779 | Transpose | 1.5 | B | 67148 |
| 780 | Manor Gate | 1.4 | G | 67105 |
| 781 | Staff of the Storyteller | 1.3 | W | 67093 |
| 782 | Timeless Lotus | 10.9 | M | 66952 |
| 783 | Urabrask's Forge | 1.3 | R | 66787 |
| 784 | Shivan Gorge | 1.3 | R | 66777 |
| 785 | Court of Ambition | 1.2 | B | 66613 |
| 786 | Urban Evolution | 3.3 | M | 66566 |
| 787 | Eldrazi Confluence | 0.6 | C | 66533 |
| 788 | Careful Study | 1.3 | U | 66452 |
| 789 | Lair of the Hydra | 1.4 | G | 66318 |
| 790 | Powerbalance | 1.2 | R | 66265 |
| 791 | Pemmin's Aura | 1.2 | U | 66041 |
| 792 | Ghoulish Impetus | 1.2 | B | 66017 |
| 793 | Heartless Summoning | 1.2 | B | 65680 |
| 794 | Momentous Fall | 1.3 | G | 65494 |
| 795 | Kiora, Behemoth Beckoner | 3.2 | M | 65400 |
| 796 | Aether Spellbomb | 1.2 | U | 65249 |
| 797 | Kabira Takedown | 1.3 | W | 65098 |
| 798 | Beamtown Beatstick | 1.2 | R | 65078 |
| 799 | Roiling Vortex | 1.2 | R | 65070 |
| 800 | Sea Gate | 1.2 | U | 64986 |
| 801 | Escape to the Wilds | 3.3 | M | 64904 |
| 802 | Mnemonic Betrayal | 2.9 | M | 64627 |
| 803 | Lifestream's Blessing | 1.6 | G | 64622 |
| 804 | Soul's Fire | 1.2 | R | 64516 |
| 805 | Black Dragon Gate | 1.2 | B | 64500 |
| 806 | Jwari Disruption | 1.2 | U | 64500 |
| 807 | Bite Down | 1.3 | G | 64439 |
| 808 | Villainous Wealth | 6.3 | M | 64409 |
| 809 | Temporal Mastery | 1.2 | U | 64118 |
| 810 | Lim-Dûl's Vault | 2.8 | M | 63989 |
| 811 | Wrenn and Realmbreaker | 1.3 | G | 63897 |
| 812 | Ascend from Avernus | 1.3 | W | 63791 |
| 813 | Cunning Rhetoric | 1.2 | B | 63740 |
| 814 | Leechridden Swamp | 1.2 | B | 63719 |
| 815 | Mind's Dilation | 1.2 | U | 63656 |
| 816 | Twinferno | 1.2 | R | 63243 |
| 817 | Fated Firepower | 1.6 | R | 63148 |
| 818 | Estrid's Invocation | 1.2 | U | 63140 |
| 819 | Tyvar, Jubilant Brawler | 3.2 | M | 62849 |
| 820 | Mistveil Plains | 1.3 | W | 62694 |
| 821 | Emeria's Call | 1.2 | W | 62588 |
| 822 | Ringsight | 2.8 | M | 62525 |
| 823 | Hull Breach | 3.1 | M | 62501 |
| 824 | Traumatize | 1.2 | U | 62436 |
| 825 | Retreat to Hagra | 1.1 | B | 62390 |
| 826 | Folio of Fancies | 1.2 | U | 62346 |
| 827 | Saheeli, Sublime Artificer | 2.9 | M | 62290 |
| 828 | The Mind Stone | 3.0 | W | 62273 |
| 829 | Sleight of Hand | 1.2 | U | 62038 |
| 830 | Tragic Arrogance | 1.2 | W | 62035 |
| 831 | Planar Engineering | 2.8 | G | 61996 |
| 832 | Vat of Rebirth | 1.1 | B | 61897 |
| 833 | Firdoch Core | 1.0 | C | 61831 |
| 834 | Expel the Interlopers | 1.2 | W | 61803 |
| 835 | Court of Cunning | 1.2 | U | 61695 |
| 836 | Infectious Bite | 1.3 | G | 61536 |
| 837 | Volrath's Stronghold | 1.1 | B | 61334 |
| 838 | Storm Herd | 1.2 | W | 61235 |
| 839 | Parasitic Impetus | 1.1 | B | 61215 |
| 840 | Raise the Past | 1.2 | W | 61072 |
| 841 | Germination Practicum | 2.8 | G | 61021 |
| 842 | Sacrifice | 1.1 | B | 60922 |
| 843 | Double Vision | 1.1 | R | 60835 |
| 844 | The Legend of Kyoshi | 1.9 | G | 60591 |
| 845 | Temur Battlecrier | 7.9 | M | 60548 |
| 846 | Geist of Saint Thalia | 6.0 | U | 60527 |
| 847 | Price of Progress | 1.1 | R | 60420 |
| 848 | Kozilek's Unsealing | 1.1 | U | 60353 |
| 849 | Freyalise, Llanowar's Fury | 1.2 | G | 60316 |
| 850 | Pyromancer's Goggles | 1.1 | R | 60139 |
| 851 | Vraska Joins Up | 3.1 | M | 60098 |
| 852 | Phyresis | 1.1 | B | 60009 |
| 853 | Manamorphose | 3.0 | M | 59863 |
| 854 | Debt to the Deathless | 2.9 | M | 59682 |
| 855 | Vorpal Sword | 1.1 | B | 59664 |
| 856 | Gingerbread Cabin | 1.2 | G | 59343 |
| 857 | Savage Beating | 1.1 | R | 58959 |
| 858 | Heaped Harvest | 1.2 | G | 58947 |
| 859 | Wyll's Reversal | 1.1 | R | 58804 |
| 860 | Eclipsed Realms | 0.9 | C | 58796 |
| 861 | Finale of Glory | 1.2 | W | 58772 |
| 862 | Archenemy's Charm | 1.4 | B | 58766 |
| 863 | Primevals' Glorious Rebirth | 2.8 | M | 58454 |
| 864 | Korvold, Fae-Cursed King | 6.4 | M | 57989 |
| 865 | Decorum Dissertation | 2.4 | B | 57971 |
| 866 | Spikefield Hazard | 1.1 | R | 57938 |
| 867 | Machine God's Effigy | 1.1 | U | 57777 |
| 868 | Hammer of Purphoros | 1.1 | R | 57653 |
| 869 | Impostor Syndrome | 1.5 | U | 57630 |
| 870 | Misleading Signpost | 1.1 | U | 57549 |
| 871 | Oakhollow Village | 1.2 | G | 57312 |
| 872 | Rip Apart | 2.7 | M | 57292 |
| 873 | Sundering Growth | 3.0 | M | 57233 |
| 874 | Bloodsoaked Insight | 2.7 | M | 57004 |
| 875 | Mudflat Village | 1.0 | B | 56918 |
| 876 | Domri, Anarch of Bolas | 2.9 | M | 56859 |
| 877 | Ajani, Strength of the Pride | 1.1 | W | 56519 |
| 878 | Smaug the Magnificent | 2.5 | R | 56321 |
| 879 | Raging Ravine | 2.8 | M | 56253 |
| 880 | Mindsplice Apparatus | 1.1 | U | 55979 |
| 881 | Momentary Blink | 2.7 | M | 55957 |
| 882 | Dance of the Manse | 2.7 | M | 55714 |
| 883 | Robe of Stars | 1.1 | W | 55713 |
| 884 | Worldsoul's Rage | 2.8 | M | 55705 |
| 885 | Desert of the Fervent | 1.0 | R | 55597 |
| 886 | Tablet of Discovery | 2.3 | R | 55592 |
| 887 | Bred for the Hunt | 2.7 | M | 55545 |
| 888 | Infantry Shield | 1.1 | R | 55160 |
| 889 | Serra's Sanctum | 1.1 | W | 55000 |
| 890 | Citadel Gate | 1.1 | W | 54849 |
| 891 | Strength of Will | 1.5 | G | 54747 |
| 892 | Cliffgate | 1.0 | R | 54658 |
| 893 | Collective Effort | 1.1 | W | 54379 |
| 894 | Chocobo Racetrack | 1.3 | G | 54285 |
| 895 | Chitterspitter | 1.1 | G | 54104 |
| 896 | Tolaria West | 1.0 | U | 53957 |
| 897 | Jace, the Mind Sculptor | 1.0 | U | 53896 |
| 898 | Hidden Hideout | 1.0 | C | 53887 |
| 899 | Sunfall | 1.1 | W | 53416 |
| 900 | Khalni Garden | 1.1 | G | 53394 |
| 901 | Spirit Water Revival | 1.5 | U | 53281 |
| 902 | Tangled Florahedron | 1.1 | G | 53175 |
| 903 | Celestial Armor | 1.1 | W | 53172 |
| 904 | Singularity Rupture | 3.8 | M | 52944 |
| 905 | Hanweir Battlements | 1.0 | R | 52919 |
| 906 | Eiganjo Castle | 1.0 | W | 52552 |
| 907 | Glasswing Grace | 2.5 | M | 52528 |
| 908 | Brokers Ascendancy | 5.0 | M | 52478 |
| 909 | Desert of the True | 1.0 | W | 52221 |
| 910 | Mask of Griselbrand | 1.0 | B | 52112 |
| 911 | Creeping Tar Pit | 2.3 | M | 52022 |
| 912 | Parhelion II | 1.0 | W | 51996 |
| 913 | Riverchurn Monument | 1.0 | U | 51909 |
| 914 | Dalkovan Encampment | 1.1 | W | 51755 |
| 915 | Doppelgang | 2.5 | M | 51471 |
| 916 | Worldwalker Helm | 1.0 | U | 51228 |
| 917 | Teferi, Temporal Pilgrim | 1.0 | U | 51220 |
| 918 | Merciless Eviction | 2.5 | M | 51121 |
| 919 | Chandra, Awakened Inferno | 1.0 | R | 51074 |
| 920 | Flagstones of Trokair | 1.0 | W | 50861 |
| 921 | Cori Mountain Monastery | 1.0 | R | 50540 |
| 922 | Selective Obliteration | 0.5 | C | 50124 |
| 923 | Jeskai Ascendancy | 4.9 | M | 50014 |
| 924 | Titan's Presence | 0.5 | C | 49814 |
| 925 | Naya Charm | 4.6 | M | 49730 |
| 926 | Waterbender Ascension | 1.4 | U | 48935 |
| 927 | Salvation Engine | 1.0 | W | 48896 |
| 928 | Oath of Teferi | 2.4 | M | 48852 |
| 929 | White Auracite | 1.1 | W | 48725 |
| 930 | Fires of Yavimaya | 2.5 | M | 48657 |
| 931 | Lunar Convocation | 2.4 | M | 48516 |
| 932 | Repurposing Bay | 0.9 | U | 48288 |
| 933 | Restless Cottage | 2.5 | M | 48215 |
| 934 | The Theorist, Jace Beleren | 3.1 | U | 48005 |
| 935 | Flamekin Village | 0.9 | R | 47966 |
| 936 | Mjölnir, Hammer of Thor | 2.4 | R | 47588 |
| 937 | Level Up | 1.9 | G | 47487 |
| 938 | Skarrg, the Rage Pits | 2.4 | M | 47268 |
| 939 | Deadbridge Chant | 2.4 | M | 47239 |
| 940 | Desert of the Indomitable | 1.0 | G | 47072 |
| 941 | Extract from Darkness | 2.1 | M | 46893 |
| 942 | Nephalia Drownyard | 2.1 | M | 46819 |
| 943 | Cryogen Relic | 1.1 | U | 46551 |
| 944 | Restoration Seminar | 2.0 | W | 46540 |
| 945 | Bilbo's Gambit | 3.1 | W | 46331 |
| 946 | Yavimaya Hollow | 0.9 | G | 46298 |
| 947 | Kor Haven | 0.9 | W | 46290 |
| 948 | Orb of Dragonkind | 0.9 | R | 46257 |
| 949 | Invasion of Zendikar | 0.9 | G | 46108 |
| 950 | The Spear of Leonidas | 0.9 | R | 45926 |
| 951 | Desert of the Mindful | 0.9 | U | 45905 |
| 952 | Zanarkand, Ancient Metropolis | 1.1 | G | 45807 |
| 953 | Thopter Fabricator | 0.9 | U | 45772 |
| 954 | Ninja Pizza | 1.8 | G | 45691 |
| 955 | Shadow in the Warp | 2.3 | M | 45496 |
| 956 | Hexplate Wallbreaker | 0.9 | R | 45473 |
| 957 | Smoldering Crater | 0.8 | R | 45014 |
| 958 | Hidden Nursery | 0.9 | G | 44889 |
| 959 | Chainsaw | 0.8 | R | 44761 |
| 960 | Echocasting Symposium | 1.9 | U | 44742 |
| 961 | Storm the Vault | 2.1 | M | 44713 |
| 962 | Ral, Storm Conduit | 2.1 | M | 44702 |
| 963 | Shorikai, Genesis Engine | 2.1 | M | 44585 |
| 964 | Nissa, Ascended Animist | 0.9 | G | 44573 |
| 965 | Grave Venerations | 1.4 | B | 44370 |
| 966 | Rakdos Joins Up | 2.1 | M | 44341 |
| 967 | Eumidian Hatchery | 1.0 | B | 44265 |
| 968 | Argoth, Sanctum of Nature | 0.9 | G | 44258 |
| 969 | Hollowmurk Siege | 3.0 | M | 44198 |
| 970 | Flow State | 1.8 | U | 44145 |
| 971 | Desecrate Reality | 0.4 | C | 44041 |
| 972 | Samut, Hazoret's Champion | 4.6 | R | 44014 |
| 973 | Axgard Armory | 2.1 | M | 43918 |
| 974 | Teferi, Temporal Archmage | 0.8 | U | 43793 |
| 975 | The Legend of Roku | 1.2 | R | 43514 |
| 976 | Maelstrom Pulse | 2.2 | M | 43345 |
| 977 | Boomerang Basics | 1.2 | U | 43094 |
| 978 | Steel of the Godhead | 2.1 | M | 42854 |
| 979 | Ramunap Ruins | 0.8 | R | 42828 |
| 980 | Lumbering Worldwagon | 0.9 | G | 42783 |
| 981 | Encroaching Mycosynth | 0.8 | U | 42531 |
| 982 | Vivien, Champion of the Wilds | 0.9 | G | 42385 |
| 983 | Dancer's Chakrams | 1.0 | W | 42230 |
| 984 | Cori-Steel Cutter | 0.9 | R | 41912 |
| 985 | Kaito, Cunning Infiltrator | 0.8 | U | 41863 |
| 986 | Demonic Junker | 0.8 | B | 41787 |
| 987 | Hidden Volcano | 0.8 | R | 41717 |
| 988 | Lilypad Village | 0.8 | U | 41566 |
| 989 | Zuko's Exile | 0.6 | C | 41536 |
| 990 | Mathemagics | 1.4 | U | 41442 |
| 991 | Vivien Reid | 0.8 | G | 41401 |
| 992 | Tezzeret, Betrayer of Flesh | 0.8 | U | 41219 |
| 993 | Tarrian's Journal | 0.7 | B | 40652 |
| 994 | Remote Isle | 0.8 | U | 40419 |
| 995 | Garruk, Cursed Huntsman | 2.1 | M | 40232 |
| 996 | Tevesh Szat, Doom of Fools | 0.7 | B | 40176 |
| 997 | Maul of the Skyclaves | 0.8 | W | 40105 |
| 998 | Unstable Amulet | 0.7 | R | 39841 |
| 999 | Koth, Fire of Resistance | 0.7 | R | 39805 |
| 1000 | Sorin Markov | 0.7 | B | 39717 |
| 1001 | Restless Reef | 1.8 | M | 39573 |
| 1002 | Idyllic Grange | 0.8 | W | 39541 |
| 1003 | Cryptcaller Chariot | 0.8 | B | 39481 |
| 1004 | Chandra, Hope's Beacon | 0.7 | R | 39365 |
| 1005 | Ajani, Caller of the Pride | 0.8 | W | 39365 |
| 1006 | My Precious | 1.7 | B | 39340 |
| 1007 | Troop of Ponies | 1.3 | C | 39197 |
| 1008 | Tezzeret, Artifice Master | 0.7 | U | 39159 |
| 1009 | Genesis Ultimatum | 3.9 | M | 38912 |
| 1010 | Restless Anchorage | 1.9 | M | 38831 |
| 1011 | Lolth, Spider Queen | 0.7 | B | 38829 |
| 1012 | Endless Foot Assault | 1.5 | W | 38794 |
| 1013 | Ifnir Deadlands | 0.7 | B | 38773 |
| 1014 | All-Out Assault | 4.8 | M | 38661 |
| 1015 | Polluted Mire | 0.7 | B | 38544 |
| 1016 | Rammas Echor, Ancient Shield | 0.8 | W | 38256 |
| 1017 | Hashep Oasis | 0.8 | G | 37918 |
| 1018 | Ob Nixilis Reignited | 0.7 | B | 37630 |
| 1019 | Desert of the Glorified | 0.7 | B | 37342 |
| 1020 | Vraska, Golgari Queen | 1.9 | M | 37302 |
| 1021 | Moss Diamond | 0.8 | G | 37113 |
| 1022 | Machinist's Arsenal | 0.9 | W | 36911 |
| 1023 | Jegantha, the Wellspring | 6.0 | M | 36749 |
| 1024 | Jade Orb of Dragonkind | 0.7 | G | 36558 |
| 1025 | Calamity of the Titans | 0.3 | C | 36422 |
| 1026 | Voyage Home | 2.1 | M | 36418 |
| 1027 | In the Darkness Bind Them | 3.3 | M | 36023 |
| 1028 | Skittering Invasion | 0.3 | C | 35922 |
| 1029 | Sunken Palace | 0.7 | U | 35915 |
| 1030 | Ugin's Mastery | 0.3 | C | 35700 |
| 1031 | Abandon Attachments | 2.9 | M | 35437 |
| 1032 | Vivid Creek | 0.7 | U | 35160 |
| 1033 | RMS Titanic | 0.7 | R | 35146 |
| 1034 | Esika, God of the Tree | 5.7 | M | 35124 |
| 1035 | Kishla Village | 0.8 | G | 34929 |
| 1036 | Riveteers Ascendancy | 3.8 | M | 34802 |
| 1037 | Vivid Grove | 0.7 | G | 34783 |
| 1038 | Long-Range Sensor | 0.8 | R | 34773 |
| 1039 | Wand of Orcus | 0.6 | B | 34709 |
| 1040 | Liliana Vess | 0.6 | B | 34694 |
| 1041 | Dihada, Binder of Wills | 3.3 | M | 34615 |
| 1042 | Peacewalker Colossus | 0.7 | W | 34613 |
| 1043 | Fist of Suns | 5.6 | M | 34511 |
| 1044 | Abzan Charm | 3.7 | M | 34470 |
| 1045 | Trenzalore Clocktower | 0.7 | U | 34466 |
| 1046 | Restless Fortress | 1.6 | M | 34278 |
| 1047 | Restless Bivouac | 1.6 | M | 34212 |
| 1048 | Teferi, Hero of Dominaria | 1.6 | M | 34126 |
| 1049 | Arc Reactor | 0.9 | C | 34048 |
| 1050 | The Wanderer | 0.7 | W | 33819 |
| 1051 | Oboro, Palace in the Clouds | 0.6 | U | 33806 |
| 1052 | Barbarian Ring | 0.6 | R | 33801 |
| 1053 | Ajani Steadfast | 0.7 | W | 33791 |
| 1054 | Tithing Blade | 0.6 | B | 33615 |
| 1055 | Restless Ridgeline | 1.7 | M | 33612 |
| 1056 | Lupinflower Village | 0.7 | W | 33376 |
| 1057 | Hall of Echoes | 1.7 | C | 33361 |
| 1058 | Fiendlash | 0.6 | R | 33219 |
| 1059 | Elspeth Tirel | 0.7 | W | 33159 |
| 1060 | Astrologian's Planisphere | 0.7 | U | 33138 |
| 1061 | The Magic Mirror | 0.6 | U | 33065 |
| 1062 | Kabira Crossroads | 0.7 | W | 33036 |
| 1063 | Nicol Bolas, Dragon-God | 3.0 | M | 32970 |
| 1064 | The Arkenstone | 1.6 | W | 32944 |
| 1065 | Lumbering Falls | 1.6 | M | 32907 |
| 1066 | Drifting Meadow | 0.7 | W | 32902 |
| 1067 | Kaya, Geist Hunter | 1.6 | M | 32858 |
| 1068 | Nissa, Vital Force | 0.7 | G | 32809 |
| 1069 | Faerie Conclave | 0.6 | U | 32376 |
| 1070 | Song of Creation | 3.2 | M | 32370 |
| 1071 | Izzet Generatorium | 1.5 | M | 32295 |
| 1072 | Teyo, Geometric Tactician | 0.6 | W | 32274 |
| 1073 | Teferi, Who Slows the Sunset | 1.6 | M | 32269 |
| 1074 | Haystack | 0.6 | W | 32063 |
| 1075 | Doors of Durin | 1.6 | M | 31965 |
| 1076 | Resonating Lute | 7.6 | M | 31948 |
| 1077 | Robe of the Archmagi | 0.6 | U | 31905 |
| 1078 | Aerial Surveyor | 0.6 | W | 31754 |
| 1079 | Hex Magic | 1.7 | R | 31751 |
| 1080 | Flickering Hound | 3.3 | W | 31735 |
| 1081 | Lake of the Dead | 0.6 | B | 31651 |
| 1082 | Scour from Existence | 0.3 | C | 31533 |
| 1083 | Entropic Battlecruiser | 0.7 | B | 31508 |
| 1084 | Expansion Algorithm | 1.3 | U | 31357 |
| 1085 | Horn of Valhalla | 0.6 | W | 31285 |
| 1086 | Hoard Hauler | 0.6 | R | 31281 |
| 1087 | Dancing from Dark to Dawn | 2.3 | G | 31174 |
| 1088 | Tomb Fortress | 0.6 | B | 31165 |
| 1089 | Samut, Tyrant of Naktamun | 3.3 | U | 31107 |
| 1090 | The Everflowing Well | 0.6 | U | 31091 |
| 1091 | Nissa, Voice of Zendikar | 0.6 | G | 31000 |
| 1092 | Maelstrom Nexus | 5.0 | M | 30942 |
| 1093 | Restless Spire | 1.4 | M | 30918 |
| 1094 | Calix, Destiny's Hand | 1.6 | M | 30780 |
| 1095 | Xenagos, the Reveler | 1.5 | M | 30672 |
| 1096 | Minsc & Boo, Timeless Heroes | 1.5 | M | 30661 |
| 1097 | Elspeth Resplendent | 0.6 | W | 30406 |
| 1098 | Karn, Scion of Urza | 0.3 | C | 30298 |
| 1099 | Restless Vents | 1.4 | M | 30287 |
| 1100 | Shefet Dunes | 0.6 | W | 30157 |
| 1101 | Jace, the Perfected Mind | 0.6 | U | 30154 |
| 1102 | Realm of Koh | 0.8 | B | 30122 |
| 1103 | The Wandering Emperor | 0.6 | W | 30007 |
| 1104 | Sultai Charm | 2.9 | M | 29963 |
| 1105 | Archangel Elspeth | 0.6 | W | 29958 |
| 1106 | Bant Charm | 2.8 | M | 29847 |
| 1107 | Spear of Heliod | 0.6 | W | 29811 |
| 1108 | Nihil Spellbomb | 0.5 | B | 29767 |
| 1109 | Hidden Cataract | 0.6 | U | 29765 |
| 1110 | Karoo | 0.6 | W | 29705 |
| 1111 | Karn, Living Legacy | 0.3 | C | 29656 |
| 1112 | Dowsing Device | 0.6 | R | 29521 |
| 1113 | Wisdom of Ages | 1.2 | U | 29457 |
| 1114 | Glimmer Lens | 0.6 | W | 29340 |
| 1115 | Jeska, Thrice Reborn | 0.5 | R | 29285 |
| 1116 | Kaito, Bane of Nightmares | 1.4 | M | 29254 |
| 1117 | Slippery Karst | 0.6 | G | 29134 |
| 1118 | Sandstone Needle | 0.5 | R | 29115 |
| 1119 | The Kami War | 4.7 | M | 29100 |
| 1120 | Pact Weapon | 0.5 | B | 28975 |
| 1121 | Aether Refinery | 0.5 | R | 28951 |
| 1122 | Chandra, Flameshaper | 0.5 | R | 28908 |
| 1123 | Tamiyo, the Moon Sage | 0.5 | U | 28817 |
| 1124 | Proteus Staff | 0.5 | U | 28764 |
| 1125 | Fateful Discovery | 2.0 | U | 28692 |
| 1126 | Introduction to Annihilation | 0.3 | C | 28673 |
| 1127 | Battlemage's Bracers | 0.5 | R | 28649 |
| 1128 | Sarkhan the Masterless | 0.5 | R | 28642 |
| 1129 | Hall of Storm Giants | 0.5 | U | 28620 |
| 1130 | Assassin Gauntlet | 0.5 | U | 28533 |
| 1131 | Invasion of Segovia | 0.5 | U | 28482 |
| 1132 | Jace, Unraveler of Secrets | 0.5 | U | 28453 |
| 1133 | Jace, Memory Adept | 0.5 | U | 28288 |
| 1134 | Changing Loyalty | 1.1 | B | 28251 |
| 1135 | Garruk Wildspeaker | 0.6 | G | 28194 |
| 1136 | Sorin, Vengeful Bloodlord | 1.4 | M | 28189 |
| 1137 | Sarkhan, Fireblood | 0.5 | R | 28162 |
| 1138 | Tasha, the Witch Queen | 1.2 | M | 27988 |
| 1139 | Restless Prairie | 1.4 | M | 27829 |
| 1140 | Hidden Courtyard | 0.6 | W | 27795 |
| 1141 | Chandra, Acolyte of Flame | 0.5 | R | 27769 |
| 1142 | Wand of the Worldsoul | 0.5 | W | 27572 |
| 1143 | Needle Spires | 1.3 | M | 27562 |
| 1144 | Elspeth, Knight-Errant | 0.5 | W | 27562 |
| 1145 | Nissa of Shadowed Boughs | 1.4 | M | 27462 |
| 1146 | Pre-War Formalwear | 0.5 | W | 27442 |
| 1147 | Through the Forest Gate | 2.0 | G | 27439 |
| 1148 | Bitter Work | 3.0 | M | 27417 |
| 1149 | Coral Atoll | 0.5 | U | 27392 |
| 1150 | Restless Vinestalk | 1.3 | M | 27362 |
| 1151 | Treetop Village | 0.6 | G | 27187 |
| 1152 | Fire Nation Turret | 0.8 | R | 27115 |
| 1153 | Liliana, Waker of the Dead | 0.5 | B | 27075 |
| 1154 | Song-Mad Treachery | 0.5 | R | 27055 |
| 1155 | Thieves' Tools | 0.5 | B | 27013 |
| 1156 | Energybending | 0.4 | C | 26877 |
| 1157 | Hourglass of the Lost | 0.5 | W | 26867 |
| 1158 | Quintorius Kand | 1.3 | M | 26774 |
| 1159 | Chandra, Legacy of Fire | 0.5 | R | 26581 |
| 1160 | Kavaron, Memorial World | 0.6 | R | 26580 |
| 1161 | Jungle Basin | 0.5 | G | 26578 |
| 1162 | Saprazzan Skerry | 0.5 | U | 26575 |
| 1163 | Hickory Woodlot | 0.5 | G | 26216 |
| 1164 | Peat Bog | 0.5 | B | 26186 |
| 1165 | Hidden Necropolis | 0.5 | B | 26088 |
| 1166 | Vivid Meadow | 0.5 | W | 25988 |
| 1167 | Chandra, Spark Hunter | 0.5 | R | 25901 |
| 1168 | Celestial Colonnade | 1.2 | M | 25835 |
| 1169 | Shambling Vent | 1.2 | M | 25791 |
| 1170 | Crystal Shard | 0.5 | U | 25639 |
| 1171 | Kasmina, Enigmatic Mentor | 0.5 | U | 25597 |
| 1172 | Combine Chrysalis | 1.3 | M | 25591 |
| 1173 | Bone Sabres | 0.5 | G | 25534 |
| 1174 | Okina, Temple to the Grandfathers | 0.5 | G | 25382 |
| 1175 | Rockface Village | 0.5 | R | 25312 |
| 1176 | Cruel Ultimatum | 2.3 | M | 25234 |
| 1177 | Fractal Harness | 0.5 | G | 25211 |
| 1178 | Emrakul, the Exigent Doom | 1.2 | C | 25210 |
| 1179 | Nicol Bolas, God-Pharaoh | 2.3 | M | 25130 |
| 1180 | Blazing Sunsteel | 0.5 | R | 25127 |
| 1181 | The Misty Mountains Cold | 1.6 | R | 24988 |
| 1182 | Blitzball Stadium | 0.6 | U | 24965 |
| 1183 | Vastwood Fortification | 0.5 | G | 24841 |
| 1184 | Environmental Sciences | 0.2 | C | 24731 |
| 1185 | Loki's Scepter | 1.3 | R | 24714 |
| 1186 | Aminatou, the Fateshifter | 2.2 | M | 24711 |
| 1187 | Wargate | 2.4 | M | 24688 |
| 1188 | Samurai's Katana | 0.5 | R | 24684 |
| 1189 | Bladehold War-Whip | 1.2 | M | 24621 |
| 1190 | Inspirit, Flagship Vessel | 3.8 | M | 24434 |
| 1191 | The Enigma Jewel | 0.5 | U | 24413 |
| 1192 | Daydream | 1.1 | W | 24359 |
| 1193 | Zariel, Archduke of Avernus | 0.5 | R | 24205 |
| 1194 | Jiang Yanggu, Wildcrafter | 0.5 | G | 24197 |
| 1195 | Kaya the Inexorable | 1.2 | M | 24177 |
| 1196 | Chandra, Dressed to Kill | 0.5 | R | 24111 |
| 1197 | Kaito Shizuki | 1.1 | M | 24105 |
| 1198 | Ral Zarek | 1.1 | M | 24047 |
| 1199 | Oni-Cult Anvil | 1.1 | M | 23992 |
| 1200 | Vision of Love | 1.3 | R | 23991 |
| 1201 | Introduction to Prophecy | 0.2 | C | 23968 |
| 1202 | Thunderous Velocipede | 0.5 | G | 23839 |
| 1203 | The Lonely Mountain | 1.5 | R | 23807 |
| 1204 | Vivien, Monsters' Advocate | 0.5 | G | 23726 |
| 1205 | Five Hundred Year Diary | 0.4 | U | 23667 |
| 1206 | Vivid Marsh | 0.4 | B | 23634 |
| 1207 | Sinister Monolith | 0.4 | B | 23580 |
| 1208 | Jace, Mirror Mage | 0.4 | U | 23497 |
| 1209 | Bespoke Battlewagon | 0.4 | U | 23385 |
| 1210 | Requiem Monolith | 0.5 | B | 23188 |
| 1211 | Reaper's Scythe | 0.5 | B | 23162 |
| 1212 | Dragonback Assault | 3.0 | M | 23007 |
| 1213 | Esoteric Duplicator | 0.4 | U | 22986 |
| 1214 | Vronos, Masked Inquisitor | 0.4 | U | 22976 |
| 1215 | Cabal Pit | 0.4 | B | 22811 |
| 1216 | Venser, the Sojourner | 1.1 | M | 22756 |
| 1217 | Great Arashin City | 0.5 | B | 22688 |
| 1218 | Invasion of Fiora | 0.4 | B | 22637 |
| 1219 | Sapseep Forest | 0.5 | G | 22457 |
| 1220 | Necklace of Girion | 1.6 | G | 22371 |
| 1221 | Wrenn and Six | 1.1 | M | 22326 |
| 1222 | Lapis Orb of Dragonkind | 0.4 | U | 22291 |
| 1223 | Ajani Unrelenting | 1.4 | R | 22237 |
| 1224 | The Circle of Loyalty | 0.4 | W | 22163 |
| 1225 | Valor's Flagship | 0.5 | W | 22099 |
| 1226 | Mythos of Snapdax | 2.1 | M | 21967 |
| 1227 | Comet, Stellar Pup | 1.0 | M | 21808 |
| 1228 | Waterbending Scroll | 0.6 | U | 21776 |
| 1229 | Nissa, Steward of Elements | 1.1 | M | 21764 |
| 1230 | Jace Reawakened | 0.4 | U | 21734 |
| 1231 | The Prydwen, Steel Flagship | 0.4 | W | 21685 |
| 1232 | Memorial to Glory | 0.4 | W | 21682 |
| 1233 | Liliana, Untouched by Death | 0.4 | B | 21647 |
| 1234 | Karn Liberated | 0.2 | C | 21620 |
| 1235 | The Belligerent | 1.0 | M | 21604 |
| 1236 | Basri Ket | 0.4 | W | 21544 |
| 1237 | Leyline of Mutation | 3.7 | M | 21519 |
| 1238 | Huatli, the Sun's Heart | 1.1 | M | 21459 |
| 1239 | Jackdaw | 1.0 | M | 21457 |
| 1240 | Belt of Giant Strength | 0.4 | G | 21303 |
| 1241 | The Fair Basilica | 0.4 | W | 21172 |
| 1242 | Jace, Architect of Thought | 0.4 | U | 21147 |
| 1243 | Executioner's Capsule | 0.4 | B | 21009 |
| 1244 | Blue Mage's Cane | 0.5 | U | 20990 |
| 1245 | Crystal Fragments | 0.5 | W | 20950 |
| 1246 | Larval Scoutlander | 0.5 | G | 20878 |
| 1247 | Ajani, Sleeper Agent | 1.1 | M | 20757 |
| 1248 | Norn's Wellspring | 0.4 | W | 20733 |
| 1249 | Unidentified Hovership | 0.4 | W | 20699 |
| 1250 | Deluxe Dragster | 0.4 | U | 20653 |
| 1251 | Dimir Keyrune | 0.9 | M | 20576 |
| 1252 | Emergent Ultimatum | 2.0 | M | 20552 |
| 1253 | Carrot Cake | 0.4 | W | 20500 |
| 1254 | Ajani Resolute | 1.4 | W | 20478 |
| 1255 | Glamdring, Foe-hammer | 1.4 | U | 20419 |
| 1256 | Balamb Garden, SeeD Academy | 1.5 | M | 20396 |
| 1257 | The Hunter Maze | 0.4 | G | 20390 |
| 1258 | Marina Vendrell's Grimoire | 0.4 | U | 20314 |
| 1259 | Hissing Quagmire | 1.0 | M | 20305 |
| 1260 | Loyal Tutor | 2.0 | W | 20260 |
| 1261 | Greatsword of Tyr | 0.4 | W | 20150 |
| 1262 | Vivid Crag | 0.4 | R | 20056 |
| 1263 | Witherbloom Charm | 4.9 | M | 20029 |
| 1264 | Chandra, Chill of Compliance | 0.9 | U | 20023 |
| 1265 | Dragoon's Lance | 0.5 | W | 20001 |
| 1266 | Altar of the Wretched | 0.4 | B | 19975 |
| 1267 | Dack Fayden | 0.9 | M | 19917 |
| 1268 | Magmatic Galleon | 0.4 | R | 19783 |
| 1269 | Prodigy's Prototype | 1.0 | M | 19782 |
| 1270 | Ancient Cornucopia | 0.4 | G | 19531 |
| 1271 | Altar of Bhaal | 0.4 | B | 19512 |
| 1272 | Moonsnare Prototype | 0.4 | U | 19461 |
| 1273 | Godsend | 0.4 | W | 19454 |
| 1274 | The Fire Nation Drill | 0.5 | B | 19361 |
| 1275 | Liliana, the Last Hope | 0.4 | B | 19258 |
| 1276 | Automated Assembly Line | 0.4 | W | 19212 |
| 1277 | Novijen, Heart of Progress | 0.9 | M | 19206 |
| 1278 | Summoner's Grimoire | 0.5 | G | 19191 |
| 1279 | Spatial Contortion | 0.2 | C | 19178 |
| 1280 | Cranial Ram | 0.9 | M | 19142 |
| 1281 | Liliana, Death Wielder | 0.4 | B | 19136 |
| 1282 | White Mage's Staff | 0.4 | W | 19130 |
| 1283 | Cursecloth Wrappings | 0.4 | B | 19032 |
| 1284 | Ajani's Anguish | 1.9 | R | 19002 |
| 1285 | Vraska the Unseen | 1.0 | M | 18952 |
| 1286 | Omnath, Locus of the Void | 1.0 | C | 18906 |
| 1287 | Invasion of Theros | 0.9 | M | 18899 |
| 1288 | The Dross Pits | 0.3 | B | 18891 |
| 1289 | Mask of Riddles | 0.8 | M | 18819 |
| 1290 | Lessons from Life | 3.3 | M | 18813 |
| 1291 | Ninja's Blades | 0.4 | B | 18756 |
| 1292 | Roiling Canopy | 2.1 | G | 18707 |
| 1293 | Narset of the Ancient Way | 1.8 | M | 18667 |
| 1294 | Stirring Wildwood | 1.0 | M | 18621 |
| 1295 | Return to the Light Realms | 1.8 | W | 18459 |
| 1296 | Blood Fountain | 0.3 | B | 18449 |
| 1297 | Lumen-Class Frigate | 0.5 | W | 18346 |
| 1298 | Ajani, Adversary of Tyrants | 0.4 | W | 18240 |
| 1299 | Hive of the Eye Tyrant | 0.3 | B | 18217 |
| 1300 | Door to Nothingness | 2.9 | M | 17920 |
| 1301 | Improvised Arsenal | 0.6 | R | 17911 |
| 1302 | Pumpkin Bombs | 0.4 | R | 17889 |
| 1303 | Blighted Steppe | 0.4 | W | 17849 |
| 1304 | Phoenix Down | 0.4 | W | 17808 |
| 1305 | Sledge-Class Seedship | 0.5 | G | 17804 |
| 1306 | Neurok Stealthsuit | 0.3 | U | 17790 |
| 1307 | Lashwrithe | 0.3 | B | 17725 |
| 1308 | Sorin the Mirthless | 0.3 | B | 17696 |
| 1309 | Glider Staff | 0.5 | W | 17674 |
| 1310 | Prismari Charm | 4.1 | M | 17671 |
| 1311 | Dream Harvest | 2.2 | M | 17651 |
| 1312 | Mordenkainen | 0.3 | U | 17651 |
| 1313 | Cave of the Frost Dragon | 0.4 | W | 17588 |
| 1314 | Adaptive Training Post | 0.4 | U | 17572 |
| 1315 | Nicol Bolas, Planeswalker | 1.6 | M | 17568 |
| 1316 | Ral Zarek, Guest Lecturer | 0.7 | B | 17554 |
| 1317 | Country Roads | 0.4 | W | 17552 |
| 1318 | Lavaclaw Reaches | 0.8 | M | 17541 |
| 1319 | Lich's Relic | 1.8 | B | 17425 |
| 1320 | Pendelhaven | 0.4 | G | 17399 |
| 1321 | Sewer-veillance Cam | 0.6 | U | 17316 |
| 1322 | Wandering Fumarole | 0.8 | M | 17261 |
| 1323 | Aether Syphon | 0.3 | U | 17214 |
| 1324 | Invasion of Tarkir | 0.3 | R | 17151 |
| 1325 | Ghost Lantern | 0.3 | B | 17094 |
| 1326 | Red Mage's Rapier | 0.4 | R | 17039 |
| 1327 | Havenwood Battleground | 0.3 | G | 17011 |
| 1328 | Mass of Mysteries | 7.2 | M | 16981 |
| 1329 | Pyrite Spellbomb | 0.3 | R | 16981 |
| 1330 | Dwarven Ruins | 0.3 | R | 16895 |
| 1331 | Essence Anchor | 0.3 | U | 16752 |
| 1332 | Plasma Caster | 0.3 | R | 16693 |
| 1333 | Paladin's Arms | 0.4 | W | 16657 |
| 1334 | Dina's Guidance | 4.6 | M | 16626 |
| 1335 | Izzet Locket | 0.8 | M | 16610 |
| 1336 | Invasion of Kaldheim | 0.3 | R | 16518 |
| 1337 | The Autonomous Furnace | 0.3 | R | 16508 |
| 1338 | Garruk, Unleashed | 0.3 | G | 16488 |
| 1339 | Makindi Stampede | 0.3 | W | 16486 |
| 1340 | Mephitic Draught | 0.3 | B | 16398 |
| 1341 | Scepter of Celebration | 0.3 | G | 16383 |
| 1342 | Subterranean Schooner | 0.3 | U | 16334 |
| 1343 | Invasion of Shandalar | 0.3 | G | 16302 |
| 1344 | Death Begets Life | 2.0 | M | 16164 |
| 1345 | Conflux | 2.6 | M | 16155 |
| 1346 | Melded Moxite | 0.4 | R | 16107 |
| 1347 | The Falcon, Airship Restored | 0.3 | B | 16092 |
| 1348 | Vivien on the Hunt | 0.3 | G | 16014 |
| 1349 | Gideon Blackblade | 0.3 | W | 15953 |
| 1350 | Invasion of Amonkhet | 0.7 | M | 15938 |
| 1351 | Vitu-Ghazi, the City-Tree | 0.8 | M | 15901 |
| 1352 | Gatewatch Beacon | 0.3 | W | 15726 |
| 1353 | Invasion of Gobakhan | 0.3 | W | 15715 |
| 1354 | Blackbloom Rogue | 0.3 | B | 15633 |
| 1355 | Dragonspark Reactor | 0.3 | R | 15507 |
| 1356 | Phoenix Fleet Airship | 0.4 | B | 15502 |
| 1357 | Gideon, Ally of Zendikar | 0.3 | W | 15465 |
| 1358 | The Temporal Anchor | 0.3 | U | 15443 |
| 1359 | Remote Farm | 0.3 | W | 15435 |
| 1360 | Chandra, Flamecaller | 0.3 | R | 15413 |
| 1361 | Bearded Axe | 0.3 | R | 15393 |
| 1362 | Teyo, the Shieldmage | 0.3 | W | 15340 |
| 1363 | Rakdos Locket | 0.7 | M | 15309 |
| 1364 | Way of the Pyromancer | 1.4 | R | 15274 |
| 1365 | Colossal Plow | 0.3 | W | 15178 |
| 1366 | Agent's Toolkit | 0.7 | M | 15114 |
| 1367 | Beyeen Veil | 0.3 | U | 14943 |
| 1368 | Dimir Locket | 0.7 | M | 14898 |
| 1369 | Molten Slagheap | 0.7 | M | 14857 |
| 1370 | Ipnu Rivulet | 0.3 | U | 14787 |
| 1371 | Urborg | 0.3 | B | 14753 |
| 1372 | Dormant Volcano | 0.3 | R | 14741 |
| 1373 | Jace, Reality Sculptor | 1.5 | U | 14716 |
| 1374 | Kazandu Mammoth | 0.3 | G | 14580 |
| 1375 | Havengul Laboratory | 0.3 | B | 14552 |
| 1376 | New Benalia | 0.3 | W | 14514 |
| 1377 | Moorland Haunt | 0.7 | M | 14412 |
| 1378 | Immoral Bargain | 3.6 | M | 14239 |
| 1379 | Pelakka Predation | 0.3 | B | 14230 |
| 1380 | Jaya Ballard | 0.3 | R | 14126 |
| 1381 | The Surgical Bay | 0.3 | U | 14119 |
| 1382 | Garruk, Caller of Beasts | 0.3 | G | 14106 |
| 1383 | Gimli's Axe | 0.3 | R | 14082 |
| 1384 | Hearthhull, the Worldseed | 2.4 | M | 13957 |
| 1385 | Warmaker Gunship | 0.3 | R | 13846 |
| 1386 | Lord Windgrace | 1.5 | M | 13792 |
| 1387 | Hawkeye's Bow | 0.7 | R | 13780 |
| 1388 | Experimental Synthesizer | 0.3 | R | 13756 |
| 1389 | Meteoric Mace | 0.3 | R | 13711 |
| 1390 | Gruesome Slaughter | 0.1 | C | 13653 |
| 1391 | Junk Jet | 0.3 | R | 13616 |
| 1392 | The Cauldron of Eternity | 0.3 | B | 13601 |
| 1393 | Boxing Ring | 0.3 | G | 13563 |
| 1394 | Zof Consumption | 0.2 | B | 13552 |
| 1395 | Memorial to Genius | 0.3 | U | 13481 |
| 1396 | Nahiri, the Lithomancer | 0.3 | W | 13476 |
| 1397 | Nissa, Worldwaker | 0.3 | G | 13456 |
| 1398 | Hexgold Halberd | 0.3 | R | 13418 |
| 1399 | Netherborn Altar | 0.2 | B | 13373 |
| 1400 | Hammerheim | 0.3 | R | 13346 |
| 1401 | Goblin Burrows | 0.3 | R | 13319 |
| 1402 | Koth of the Hammer | 0.2 | R | 13282 |
| 1403 | Elbrus, the Binding Blade | 0.2 | B | 13249 |
| 1404 | Theorist's Sanctum | 1.3 | U | 13232 |
| 1405 | Geyadrone Dihada | 1.2 | M | 13101 |
| 1406 | Ajani, Outland Chaperone | 0.4 | W | 13066 |
| 1407 | Tainted Sigil | 0.6 | M | 13063 |
| 1408 | Lorehold Charm | 2.9 | M | 12971 |
| 1409 | Forger's Foundry | 0.2 | U | 12948 |
| 1410 | Invasion of New Capenna | 0.6 | M | 12824 |
| 1411 | Azorius Locket | 0.6 | M | 12822 |
| 1412 | Ob Nixilis of the Black Oath | 0.2 | B | 12821 |
| 1413 | Boros Locket | 0.6 | M | 12677 |
| 1414 | Orzhov Locket | 0.6 | M | 12651 |
| 1415 | Boots of Speed | 0.2 | R | 12596 |
| 1416 | The Grim Captain's Locker | 0.2 | B | 12575 |
| 1417 | Rocky Roads | 0.2 | R | 12565 |
| 1418 | Junktown | 0.2 | R | 12514 |
| 1419 | Skyclave Cleric | 0.2 | W | 12504 |
| 1420 | Ajani Goldmane | 0.2 | W | 12501 |
| 1421 | Twin Blades | 0.4 | R | 12482 |
| 1422 | Skyline Cascade | 0.2 | U | 12480 |
| 1423 | Rimefire Torque | 0.4 | U | 12385 |
| 1424 | Fabrication Foundry | 0.2 | W | 12372 |
| 1425 | Invasion of Tolvada | 0.6 | M | 12242 |
| 1426 | Skyclave Pick-Axe | 0.2 | G | 12171 |
| 1427 | Thief's Knife | 0.3 | U | 12077 |
| 1428 | Ebon Stronghold | 0.2 | B | 12064 |
| 1429 | Professor Dellian Fel | 3.0 | M | 12040 |
| 1430 | Witch's Cauldron | 0.2 | B | 11991 |
| 1431 | Rix Maadi, Dungeon Palace | 0.6 | M | 11952 |
| 1432 | Dreadship Reef | 0.5 | M | 11938 |
| 1433 | Cargo Ship | 0.3 | U | 11915 |
| 1434 | Everglades | 0.2 | B | 11877 |
| 1435 | Gisa's Favorite Shovel | 0.2 | B | 11805 |
| 1436 | Fertile Thicket | 0.2 | G | 11757 |
| 1437 | Jace, Cunning Castaway | 0.2 | U | 11755 |
| 1438 | Gideon of the Trials | 0.2 | W | 11700 |
| 1439 | Way of the Necromancer | 1.1 | B | 11692 |
| 1440 | Seaside Haven | 0.6 | M | 11685 |
| 1441 | Hostile Hostel | 0.2 | B | 11672 |
| 1442 | Synthesizer Labship | 0.3 | U | 11665 |
| 1443 | Warrior's Sword | 0.3 | R | 11604 |
| 1444 | Invasion of Arcavios | 0.2 | U | 11482 |
| 1445 | Assimilation Aegis | 0.6 | M | 11436 |
| 1446 | Guidelight Pathmaker | 0.7 | M | 11428 |
| 1447 | Invasion of New Phyrexia | 0.5 | M | 11423 |
| 1448 | Chandra, Fire Artisan | 0.2 | R | 11342 |
| 1449 | Mardu Banner | 1.1 | M | 11258 |
| 1450 | Contested Cliffs | 0.6 | M | 10931 |
| 1451 | Tangleweave Armor | 0.2 | G | 10902 |
| 1452 | Boros Cluestone | 0.5 | M | 10886 |
| 1453 | Garruk, Curse Breaker | 0.8 | G | 10878 |
| 1454 | Jace, Arcane Strategist | 0.2 | U | 10760 |
| 1455 | Izzet Cluestone | 0.5 | M | 10723 |
| 1456 | Mind into Matter | 2.9 | M | 10702 |
| 1457 | Biorganic Carapace | 1.0 | M | 10684 |
| 1458 | Tibalt, Rakish Instigator | 0.2 | R | 10585 |
| 1459 | Gideon Jura | 0.2 | W | 10506 |
| 1460 | Rapturous Moment | 2.5 | M | 10407 |
| 1461 | Rakdos Cluestone | 0.5 | M | 10389 |
| 1462 | Forbidding Watchtower | 0.2 | W | 10228 |
| 1463 | Dimir Cluestone | 0.5 | M | 10216 |
| 1464 | Boosted Sloop | 0.6 | M | 10118 |
| 1465 | Chocobo Camp | 0.3 | G | 10038 |
| 1466 | Reef Roads | 0.2 | U | 10037 |
| 1467 | Raugrin Crystal | 1.0 | M | 9944 |
| 1468 | Foot Chopper | 0.3 | B | 9895 |
| 1469 | Sejiri Steppe | 0.2 | W | 9824 |
| 1470 | Invasion of Innistrad | 0.2 | B | 9820 |
| 1471 | Dark Knight's Greatsword | 0.2 | B | 9791 |
| 1472 | Glowcap Lantern | 0.2 | G | 9734 |
| 1473 | Broodheart Engine | 0.6 | M | 9643 |
| 1474 | Moonring Island | 0.2 | U | 9622 |
| 1475 | Royal Talon Fighter Jet | 0.5 | W | 9471 |
| 1476 | Orzhov Cluestone | 0.5 | M | 9450 |
| 1477 | Case of the Shattered Pact | 0.1 | C | 9386 |
| 1478 | Hard-Won Jitte | 0.3 | R | 9315 |
| 1479 | Grove of the Guardian | 0.5 | M | 9300 |
| 1480 | Jaya, Fiery Negotiator | 0.2 | R | 9293 |
| 1481 | Jace, Ingenious Mind-Mage | 0.2 | U | 9244 |
| 1482 | Invasion of Alara | 1.5 | M | 9243 |
| 1483 | Centaur Garden | 0.2 | G | 9214 |
| 1484 | Davriel, Rogue Shadowmage | 0.2 | B | 9186 |
| 1485 | Gideon's Memorial | 0.9 | W | 9173 |
| 1486 | Chaos Shrine's Black Crystal | 0.2 | B | 9137 |
| 1487 | Ark of Hunger | 2.3 | M | 9107 |
| 1488 | Starlit Sanctum | 0.4 | M | 9106 |
| 1489 | Looming Spires | 0.2 | R | 9003 |
| 1490 | Veloheart Bike | 0.2 | G | 8976 |
| 1491 | Instrument of the Bards | 0.2 | G | 8947 |
| 1492 | Sarkhan, Dragonsoul | 0.2 | R | 8939 |
| 1493 | Calciform Pools | 0.4 | M | 8873 |
| 1494 | Sandstone Bridge | 0.2 | W | 8837 |
| 1495 | Arlinn, Voice of the Pack | 0.2 | G | 8768 |
| 1496 | Ghitu Encampment | 0.2 | R | 8731 |
| 1497 | Atmospheric Greenhouse | 0.2 | G | 8691 |
| 1498 | Wild Roads | 0.2 | G | 8620 |
| 1499 | Chandra, Heart of Fire | 0.2 | R | 8617 |
| 1500 | Azorius Cluestone | 0.4 | M | 8605 |
| 1501 | Chandra, Bold Pyromancer | 0.2 | R | 8565 |
| 1502 | Piranha Marsh | 0.2 | B | 8560 |
| 1503 | Chandra, Flame's Catalyst | 0.2 | R | 8552 |
| 1504 | Invasion of Mercadia | 0.2 | R | 8500 |
| 1505 | Lukka, Coppercoat Outcast | 0.2 | R | 8452 |
| 1506 | Blighted Fen | 0.2 | B | 8392 |
| 1507 | Will Kenrith | 0.2 | U | 8363 |
| 1508 | Obelisk of Grixis | 0.8 | M | 8315 |
| 1509 | Pictures of Spider-Man | 0.2 | G | 8248 |
| 1510 | Jared Carthalion | 1.3 | M | 8216 |
| 1511 | Invasion of Ergamon | 0.4 | M | 8205 |
| 1512 | Type-03 Borg Vessel | 1.7 | W | 8166 |
| 1513 | Vicious Rivalry | 2.2 | M | 8111 |
| 1514 | Soaring Seacliff | 0.2 | U | 8107 |
| 1515 | Expanded Anatomy | 0.1 | C | 8056 |
| 1516 | Akoum Warrior | 0.1 | R | 7933 |
| 1517 | Svogthos, the Restless Tomb | 0.4 | M | 7923 |
| 1518 | Memorial to Unity | 0.2 | G | 7851 |
| 1519 | Azorius Keyrune | 0.4 | M | 7819 |
| 1520 | Duskmantle, House of Shadow | 0.3 | M | 7766 |
| 1521 | Liliana, Death Mage | 0.1 | B | 7669 |
| 1522 | Saltcrusted Steppe | 0.4 | M | 7634 |
| 1523 | Chandra, Pyromaster | 0.1 | R | 7591 |
| 1524 | Pursue the Past | 2.0 | M | 7497 |
| 1525 | Mu Yanling, Sky Dancer | 0.1 | U | 7447 |
| 1526 | Dwarven Shortsword | 0.5 | W | 7439 |
| 1527 | Shore Leave Planet | 1.5 | U | 7417 |
| 1528 | Lavabrink Floodgates | 0.1 | R | 7415 |
| 1529 | Mascot Exhibition | 0.1 | C | 7367 |
| 1530 | The Unicomplex | 1.3 | B | 7316 |
| 1531 | Invasion of Ixalan | 0.1 | G | 7283 |
| 1532 | Boommobile | 0.1 | R | 7264 |
| 1533 | Damocles Base, Sword of Kang | 0.4 | B | 7163 |
| 1534 | Drach'Nyen | 0.3 | M | 7129 |
| 1535 | Invasion of Karsus | 0.1 | R | 7129 |
| 1536 | Ether | 0.2 | U | 7096 |
| 1537 | Golgari Locket | 0.4 | M | 7024 |
| 1538 | Jeskai Banner | 0.7 | M | 6974 |
| 1539 | Magosi, the Waterveil | 0.1 | U | 6845 |
| 1540 | Blighted Cataract | 0.1 | U | 6839 |
| 1541 | Nomad Stadium | 0.1 | W | 6795 |
| 1542 | Galadhrim Bow | 0.1 | G | 6793 |
| 1543 | Colossal Dreadmask | 0.1 | G | 6753 |
| 1544 | Svyelunite Temple | 0.1 | U | 6727 |
| 1545 | Gideon, Champion of Justice | 0.1 | W | 6725 |
| 1546 | Jaya, Venerated Firemage | 0.1 | R | 6718 |
| 1547 | Chandra, Novice Pyromancer | 0.1 | R | 6708 |
| 1548 | Garruk, Veiled Butcher | 0.4 | B | 6651 |
| 1549 | Chandra, the Firebrand | 0.1 | R | 6647 |
| 1550 | Savai Crystal | 0.6 | M | 6637 |
| 1551 | Master's Guide-Mural | 0.3 | M | 6449 |
| 1552 | Ajani, Wise Counselor | 0.1 | W | 6440 |
| 1553 | Borg Scout Sphere | 1.3 | U | 6429 |
| 1554 | Guac & Marshmallow Pizza | 0.3 | G | 6395 |
| 1555 | Memorial to War | 0.1 | R | 6365 |
| 1556 | Stensia Bloodhall | 0.3 | M | 6304 |
| 1557 | Explorer's Cache | 0.1 | G | 6289 |
| 1558 | Infinite Guideline Station | 1.6 | M | 6216 |
| 1559 | Invasion of Ravnica | 0.1 | C | 6205 |
| 1560 | Chandra Nalaar | 0.1 | R | 6179 |
| 1561 | Smoldering Spires | 0.1 | R | 6176 |
| 1562 | Anthropological Mission | 1.2 | U | 6172 |
| 1563 | Ashiok, Wicked Manipulator | 0.1 | B | 6143 |
| 1564 | Obelisk of Esper | 0.5 | M | 6142 |
| 1565 | Madblind Mountain | 0.1 | R | 6122 |
| 1566 | Ragged Short Spear | 0.4 | R | 6121 |
| 1567 | Raven Clan War-Axe | 0.3 | M | 6111 |
| 1568 | Umara Wizard | 0.1 | U | 6062 |
| 1569 | Rocketeer Boostbuggy | 0.4 | M | 6061 |
| 1570 | Rowan Kenrith | 0.1 | R | 6009 |
| 1571 | Anchovy & Banana Pizza | 0.2 | B | 6006 |
| 1572 | Chandra Ablaze | 0.1 | R | 5980 |
| 1573 | Earthrumbler | 0.1 | G | 5923 |
| 1574 | Detective's Satchel | 0.3 | M | 5921 |
| 1575 | Haunted Screen | 1.0 | M | 5868 |
| 1576 | Ellywick Tumblestrum | 0.1 | G | 5863 |
| 1577 | Elspeth, Sun's Nemesis | 0.1 | W | 5858 |
| 1578 | Federation Outpost | 1.1 | W | 5824 |
| 1579 | Jace, the Living Guildpact | 0.1 | U | 5820 |
| 1580 | Foul Roads | 0.1 | B | 5779 |
| 1581 | Sarkhan, the Dragonspeaker | 0.1 | R | 5739 |
| 1582 | Rope | 0.1 | G | 5722 |
| 1583 | Nissa Revane | 0.1 | G | 5703 |
| 1584 | Invasion of Dominaria | 0.1 | W | 5639 |
| 1585 | Ajani, Inspiring Leader | 0.1 | W | 5593 |
| 1586 | Spawning Pool | 0.1 | B | 5551 |
| 1587 | Mardu Monument | 0.7 | M | 5530 |
| 1588 | Teetering Peaks | 0.1 | R | 5503 |
| 1589 | Invasion of Kaladesh | 0.3 | M | 5502 |
| 1590 | Fogwell's Gym | 0.3 | R | 5462 |
| 1591 | Invasion of Vryn | 0.1 | U | 5462 |
| 1592 | Kjeldoran Outpost | 0.1 | W | 5452 |
| 1593 | Ni'Var Science Academy | 1.2 | U | 5427 |
| 1594 | Gruul War Plow | 0.3 | M | 5415 |
| 1595 | Chandra, Flame's Fury | 0.1 | R | 5356 |
| 1596 | Quark's Bar | 0.9 | R | 5303 |
| 1597 | Invasion of Regatha | 0.1 | R | 5273 |
| 1598 | Aegis of the Legion | 0.2 | M | 5253 |
| 1599 | Together as One | 0.1 | C | 5200 |
| 1600 | Nissa, Genesis Mage | 0.1 | G | 5186 |
| 1601 | Vraska, Scheming Gorgon | 0.1 | B | 5152 |
| 1602 | Mu Yanling | 0.1 | U | 5141 |
| 1603 | Infernal Idol | 0.1 | B | 5060 |
| 1604 | Ruins of Trokair | 0.1 | W | 4970 |
| 1605 | Pestilent Cauldron | 0.3 | M | 4962 |
| 1606 | Great Gilded Boat | 0.3 | U | 4892 |
| 1607 | Chandra, Pyrogenius | 0.1 | R | 4857 |
| 1608 | Legacy Weapon | 0.8 | M | 4856 |
| 1609 | Liliana, the Necromancer | 0.1 | B | 4829 |
| 1610 | Bard's Bow | 0.1 | G | 4818 |
| 1611 | Vivien, Arkbow Ranger | 0.1 | G | 4808 |
| 1612 | Soldevi Excavations | 0.1 | U | 4803 |
| 1613 | Vulshok Factory | 0.1 | R | 4678 |
| 1614 | Stolen Stark Tech | 0.2 | B | 4662 |
| 1615 | Abzan Monument | 0.6 | M | 4534 |
| 1616 | Fungal Reaches | 0.2 | M | 4527 |
| 1617 | Genesis Device | 1.1 | G | 4487 |
| 1618 | Maturation Chamber | 1.0 | W | 4453 |
| 1619 | Invasion of Belenon | 0.1 | W | 4426 |
| 1620 | Zagoth Crystal | 0.4 | M | 4390 |
| 1621 | Federation Resupply | 1.0 | W | 4389 |
| 1622 | Shelldock Isle | 0.1 | U | 4369 |
| 1623 | Worzel, the Protector | 0.3 | W | 4347 |
| 1624 | Abzan Banner | 0.5 | M | 4323 |
| 1625 | Invasion of Eldraine | 0.1 | B | 4300 |
| 1626 | Gideon, Martial Paragon | 0.1 | W | 4277 |
| 1627 | U.S.S. Discovery, at Black Alert | 0.9 | G | 4269 |
| 1628 | Bag of Tricks | 0.1 | G | 4204 |
| 1629 | Indatha Crystal | 0.5 | M | 4195 |
| 1630 | Bottomless Vault | 0.1 | B | 4195 |
| 1631 | U.S.S. Enterprise-A, Free Spirit | 0.8 | W | 4184 |
| 1632 | Grim Reaper's Scythe | 0.2 | B | 4172 |
| 1633 | Everything Pizza | 2.4 | M | 4168 |
| 1634 | Vivien's Arkbow | 0.1 | G | 4145 |
| 1635 | Unbender Tine | 0.2 | M | 4142 |
| 1636 | Hunter's Axe | 0.5 | G | 4067 |
| 1637 | Ketria Crystal | 0.4 | M | 3948 |
| 1638 | Novel Nunchaku | 0.2 | G | 3941 |
| 1639 | Shuttlecraft Galileo | 0.9 | W | 3930 |
| 1640 | Dwarven Hold | 0.1 | R | 3837 |
| 1641 | Crude Bent Blade | 0.3 | B | 3836 |
| 1642 | Blighted Gorge | 0.1 | R | 3761 |
| 1643 | Subway Train | 0.1 | G | 3698 |
| 1644 | U.S.S. Enterprise-E, Sovereign | 0.8 | W | 3664 |
| 1645 | Tangleroot | 0.1 | G | 3638 |
| 1646 | Maze Skullbomb | 0.1 | G | 3635 |
| 1647 | Invasion of Moag | 0.2 | M | 3616 |
| 1648 | Temur Banner | 0.4 | M | 3586 |
| 1649 | Nissa, Nature's Artisan | 0.1 | G | 3576 |
| 1650 | Tibalt, the Fiend-Blooded | 0.1 | R | 3566 |
| 1651 | Tomb of Urami | 0.1 | B | 3553 |
| 1652 | Balduvian Trading Post | 0.1 | R | 3504 |
| 1653 | Sand Silos | 0.1 | U | 3483 |
| 1654 | Getaway Barrel | 0.2 | R | 3469 |
| 1655 | U.S.S. Voyager, Lone Wanderer | 0.9 | G | 3434 |
| 1656 | Gideon, the Oathsworn | 0.1 | W | 3428 |
| 1657 | Q Continuum | 0.9 | G | 3384 |
| 1658 | Saprazzan Cove | 0.1 | U | 3320 |
| 1659 | Teferi's Isle | 0.1 | U | 3261 |
| 1660 | Meltstrider's Gear | 0.1 | G | 3202 |
| 1661 | Tundra Tank | 0.1 | B | 3176 |
| 1662 | Invasion of Kamigawa | 0.1 | U | 3160 |
| 1663 | Heart of Ramos | 0.1 | R | 3144 |
| 1664 | Transwarp Hub | 0.6 | U | 3143 |
| 1665 | Tolaria | 0.1 | U | 3126 |
| 1666 | Grand Master of Flowers | 0.1 | W | 3094 |
| 1667 | Turntimber Grove | 0.1 | G | 3078 |
| 1668 | Invasion of Ulgrotha | 0.1 | B | 3002 |
| 1669 | Cloudspire Skycycle | 0.2 | M | 2989 |
| 1670 | Invasion of Azgol | 0.1 | M | 2965 |
| 1671 | Orzhova, the Church of Deals | 0.1 | M | 2924 |
| 1672 | Prahv, Spires of Order | 0.1 | M | 2880 |
| 1673 | Keldon Megaliths | 0.1 | R | 2857 |
| 1674 | Invasion of Muraganda | 0.1 | G | 2825 |
| 1675 | Unscythe, Killer of Kings | 0.2 | M | 2737 |
| 1676 | Eye of Ramos | 0.1 | U | 2709 |
| 1677 | Hollow Trees | 0.1 | G | 2661 |
| 1678 | Daru Encampment | 0.1 | W | 2647 |
| 1679 | Rushwood Grove | 0.1 | G | 2550 |
| 1680 | Invasion of Lorwyn | 0.1 | M | 2532 |
| 1681 | Vivien, Nature's Avenger | 0.0 | G | 2391 |
| 1682 | Dune Drifter | 0.1 | M | 2377 |
| 1683 | Tooth of Ramos | 0.0 | W | 2377 |
| 1684 | Garruk, Savage Herald | 0.0 | G | 2368 |
| 1685 | Jeskai Monument | 0.3 | M | 2358 |
| 1686 | Sorin, Vampire Lord | 0.0 | B | 2266 |
| 1687 | Starnheim Memento | 0.0 | W | 2265 |
| 1688 | Icatian Store | 0.0 | W | 2258 |
| 1689 | Vivien of the Arkbow | 0.0 | G | 2253 |
| 1690 | Skull of Ramos | 0.0 | B | 2213 |
| 1691 | Elspeth, Undaunted Hero | 0.0 | W | 2193 |
| 1692 | Invasion of Pyrulea | 0.1 | M | 2175 |
| 1693 | Rowan, Fearless Sparkmage | 0.0 | R | 2127 |
| 1694 | Temur Monument | 0.3 | M | 2101 |
| 1695 | Fountain of Cho | 0.0 | W | 2073 |
| 1696 | Jiang Yanggu | 0.0 | G | 2066 |
| 1697 | Keldon Necropolis | 0.0 | R | 2054 |
| 1698 | Chronatog Totem | 0.0 | U | 1986 |
| 1699 | Mercadian Bazaar | 0.0 | R | 1974 |
| 1700 | Invasion of Xerex | 0.1 | M | 1911 |
| 1701 | Teferi, Timeless Voyager | 0.0 | U | 1894 |
| 1702 | Thomil, the Destroyer | 0.1 | B | 1873 |
| 1703 | Rustic Clachan | 0.0 | W | 1855 |
| 1704 | Sultai Monument | 0.2 | M | 1854 |
| 1705 | Invasion of Kylem | 0.1 | M | 1713 |
| 1706 | Subspace Anomaly | 0.4 | W | 1639 |
| 1707 | Abandoned Outpost | 0.0 | W | 1613 |
| 1708 | Altar of Shadows | 0.0 | B | 1608 |
| 1709 | Hellion Crucible | 0.0 | R | 1578 |
| 1710 | D-7 Battle Cruiser | 0.3 | R | 1544 |
| 1711 | Tezzeret, Cruel Machinist | 0.0 | U | 1518 |
| 1712 | Temporal Anomaly | 0.4 | G | 1454 |
| 1713 | Bog Wreckage | 0.0 | B | 1443 |
| 1714 | Basri, Devoted Paladin | 0.0 | W | 1367 |
| 1715 | Gaseous Anomaly | 0.3 | U | 1360 |
| 1716 | Thunder Totem | 0.0 | W | 1268 |
| 1717 | Mu Yanling, Celestial Wind | 0.0 | U | 1174 |
| 1718 | Artificial Anomaly | 0.2 | B | 1132 |
| 1719 | The Beacon of Kahless | 0.2 | R | 1033 |
| 1720 | Seafloor Debris | 0.0 | U | 1000 |
| 1721 | Timberland Ruins | 0.0 | G | 987 |
| 1722 | Heart of Yavimaya | 0.0 | G | 938 |
| 1723 | Spatial Anomaly | 0.2 | R | 887 |
| 1724 | Horn of Ramos | 0.0 | G | 877 |
| 1725 | Foriysian Totem | 0.0 | R | 860 |
| 1726 | Blue Mana Battery | 0.0 | U | 860 |
| 1727 | Dyfed, the Guiding Hand | 0.1 | U | 854 |
| 1728 | Ravaged Highlands | 0.0 | R | 822 |
| 1729 | Naked Singularity | 0.1 | M | 810 |
| 1730 | Black Mana Battery | 0.0 | B | 671 |
| 1731 | Weatherseed Totem | 0.0 | G | 669 |
| 1732 | The Unluckiest Planeswalker | 0.0 | R | 544 |
| 1733 | Greensleeves | 0.0 | G | 542 |
| 1734 | Red Mana Battery | 0.0 | R | 512 |
| 1735 | White Mana Battery | 0.0 | W | 427 |
| 1736 | Green Mana Battery | 0.0 | G | 407 |
| 1737 | Standard Procedure | 0.0 | C | 43 |
