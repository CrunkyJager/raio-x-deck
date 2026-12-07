# Pedidos de mudança no esquema (adepto B → coordenador)

| carta | frase do Oracle | proposta | decisão |
|---|---|---|---|
| Rogue's Passage (e outras "target creature can't be blocked this turn") | "Target creature can't be blocked this turn." | escrevi `efeitoTemporario` com `em:{alvo:0}` e `est:[{modo:"naoPodeSerBloqueada"}]` sem `afeta`; confirmar que `est` sem `afeta` dentro de efeitoTemporario vale para o `em` (ou criar `afeta:"alvo"`) || OK: est sem afeta dentro de efeitoTemporario vale para o `em`. |
| Path of Ancestry | "When that mana is spent to cast a creature spell that shares a creature type with your commander, scry 1." | gatilho ao gastar a mana: campo `aoGastar` no fx mana (filtro da mágica + fxs). Por ora em `falta` || Feito: fx mana `aoGastar:{f,fx}`. |
| Chaos Warp | "reveals the top card of their library. If it's a permanent card, they put it onto the battlefield." | usei `cavar` olha 1, pega 1, `revelar`, f Permanent, para campo, resto grimorio; o `revelarTopo` do vocabulário não tem descrição de campos — descrever ou tirar || Usar `cavar` (como fez). `revelarTopo` não usar; sai na T45. |
| Hardened Scales | "If one or more +1/+1 counters would be put on a creature you control, that many plus one…" | `subst` ev `marcador` sem campo do tipo: criar `marc` (como no `gat`) para dizer "+1/+1". Por ora `muda.soma:1` + `falta` || Feito: `subst.marc` ('+1/+1'). |
| Cavern of Souls | "Spend this mana only to cast a creature spell of the chosen type, and that spell can't be countered." | campo no fx mana (ex.: `naoAnulavel:true`) para a mágica paga com ela. Por ora em `falta` || Feito: fx mana `naoAnulavel:true`. |
| Arcane Denial (e "draw up to N") | "may draw up to two cards" | `qtd` com `ate:true` (0 a N, quem escolhe). Por ora `talvez` + qtd 2 e a frase em `falta` || Feito: `qtd:{ate:N}` (tirar o talvez). |
| Akroma's Will | "protection from each color" | usei 5 `protecao` (de W/U/B/R/G); o rx usa `de:"cadaCor"`. Escolher um e pôr no vocabulário || `kw protecao de:'cadaCor'` (uma palavra só). |
| Spire of Industry | "Activate only if you control an artifact." | `se` (cond) no `atv`. Por ora `se` no fx mana e a frase em `falta` || Feito: `atv.se`. |
| Syr Konrad, the Grim | "a creature card is put into a graveyard from anywhere other than the battlefield" | campo `de`/`naoDe` (zona de origem) no `gat` vaiCemiterio || Feito: `gat.de` / `gat.naoDe` (zona). |
| Esper Sentinel | "their first noncreature spell each turn" | `limite` `umaPorTurnoPorJogador` (cada oponente tem a sua primeira) || Feito: limite `umaPorTurnoPorJogador`. |
| Harmonic Prodigy | "If a triggered ability of a Shaman or another Wizard you control triggers" | `dobraGatilho` com `afeta` = fonte do gatilho; confirmar (o `causa` é o objeto do evento) || OK: `afeta` = fonte do gatilho. |
| Guardian Project / Kutzil | "doesn't have the same name as…" / "power greater than its base power" | filtro `nomeUnico` e `poderAcimaBase` || Feito: filtro `nomeUnico` e `poderAcimaBase`. |
| Amrou Kithkin | "can't be blocked by creatures with power 3 or greater" | `est` naoPodeSerBloqueada não tem campo do bloqueador: usei `f` (o rx/motor lê `por`, que o esquema não aceita). Escolher um e pôr no esquema || Fica `por` (o motor já lê): `est.por`. Trocar f→por no Amrou. |
| Kolaghan's Command / Jace / Liliana / Blood Artist | "Target player discards / draws / sacrifices…" | usei alvo `{f:"jogador"}` + `quem:"alvoJogador"`; com vários alvos (Kolaghan) não diz QUAL alvo é o jogador. Proposta: `quem:{alvo:N}` || Feito: `quem:{alvo:N}`. E alvo de modo: `alvos[i].modo:N` (Kolaghan). |
| Chandra, Torch of Defiance | "You may cast that card. If you don't, …" | `jogar` não distingue conjurar de jogar; o "se não fizer" usei `se.pagou:false` (o rx usa objBate anterior) || Feito: `jogar.soConjurar:true`; 'se não fizer' = `se.pagou:false` (certo). |
| Fireball | "any number of targets, divided evenly…; costs {1} more for each target beyond the first" | alvo variável com divisão igual + imposto por alvo. Por ora 1 alvo e `falta` || Feito: alvo `max:'qualquer'`, `dividir:'igual'` e `impostoPorAlvo` na carta. |
| Windfall | "draws cards equal to the greatest number of cards a player discarded this way" | contagem do maior descarte do efeito (ex.: `conta:"maiorEntreJogadores"` com `de:"descartadas"`; hoje o nome existe sem descrição). Por ora o comprar está em `falta` | decidido 8dde966: `qtd {conta:"maiorDescarte"}`; escrito |
| Belladonna Took | "if this is the first time this ability has resolved this turn. If it's the second time… third time…" | contagem de vezes que ESTA habilidade resolveu no turno (o `resolvidasNoTurno` não diz de quê). Por ora só o ganho de vida e o resto em `falta` | decidido 8dde966: `conta:"resolucoesDestaHabNoTurno"` (conta a resolução atual: 1ª=1); escrito |
| Incubation Druid | "Add one mana of any type that a land you control could produce" | prod dos terrenos SEUS (o `refletida` é dos oponentes, Exotic Orchard); ex.: `prod:"refletidaSua"`. Por ora a mana está em `falta` | resolvido: prod `deSeusTerrenos` (v0.4.0) |
| Unbreakable Formation (Addendum) | "If you cast this spell during your main phase" | o bloco 7 usou `turno:'seu'` + conjurada, que aceita a instantânea no combate do seu turno | decidido FARSEER: cond `conjuradaNaPrincipal:true` (momento de conjurar; implica turno seu). Vale para todo Addendum |
| Wear // Tear (também Gisela, bloco 5) | "Fuse (You may cast one or both halves of this card from your hand.)" | kw `fundir` (sem custo; conjura as duas metades da mão pagando os dois custos somados, alvos das duas). Por ora `falta` nas duas faces | decidido FARSEER: kw `fusao` (Fuse). Gisela NÃO é Fuse, é Meld (712.4, junta com Bruna): fica em `falta` por ora; escrito |
| Valakut Awakening | "Put any number of cards from your hand on the bottom of your library, then draw that many cards plus one" | `qtd {ate:'qualquer'}` (como `alvo.max:'qualquer'`). Por ora `maoInteira` + talvez e `falta` | decidido FARSEER: `qtd {ate:'qualquer'}`; escrito |
| Ancient Copper/Gold/Silver Dragon | "roll a d20" | o bloco 8 usou média 10 + falta | decidido FARSEER: `qtd {dado:20}` (o motor rola com semente; a análise usa a média (N+1)/2 = 10,5); escrito |
| Ashaya, Soul of the Wild | "are Forest lands in addition to their other types" | o bloco 9 pôs "Forest" em est.tipo | decidido FARSEER: est `sub` (tipo ["Land"] + sub ["Forest"]); o Forest dá o {T}: G (305.6) |
| Assemble the Entmoot | "create an X/X … where X is the life you gained this turn" | o bloco 9 escreveu 0/0 + X marcadores | decidido FARSEER: token.pt aceita qtd (contagem fixada ao criar) |
| Bolas's Citadel | "pay life equal to its mana value rather than pay its mana cost" | `custoAlternativo` com `pagar {vida:{conta:'vmDoEvento'}}` (hoje vida só aceita número ou X). Por ora `falta` || decidido FARSEER: custoAtv.vida aceita qtd (anyOf); `vida {conta:'vmDoEvento'}` |
| Bloodghast | "has haste as long as an opponent has 10 or less life" | cond de vida de oponente (ex.: `vidaOponenteMax: 10`, algum oponente). Por ora a pressa está em `falta` || decidido FARSEER: cond `vidaOponenteMax: 10` (algum oponente) |
| Bloodchief Ascension | "if an opponent lost 2 or more life this turn" | contagem de UM oponente (hoje `vidaPerdidaOpsNoTurno` soma os oponentes); escrito com a soma + `falta` || decidido FARSEER: conta `maiorVidaPerdidaOpNoTurno` (o oponente que mais perdeu) + `cond.conta min 2` |
| Circle of Power, Cornered by Black Mages (bloco 11) | ficha Wizard com gatilho | `token.gat` | decidido FARSEER: `token.gat` (array de gat) |
| Urza, Chief Artificer (bloco 7) e outros 'artifact creature' | filtro tipo é 'ou' | filtro 'E' entre tipos | decidido FARSEER: filtro `tipoTodos` (todos os tipos); Urza passa a `tipoTodos [Artifact, Creature]` |
| Cloud, Ex-SOLDIER (bloco 11) | "as long as it's equipped" escrito como modificada | filtro só de Equipamento | decidido FARSEER: filtro `comEquipamento` (par do `encantada`, Calix) |
| Damning Verdict (bloco 12) | "creatures with no counters" | filtro sem marcador | decidido FARSEER: filtro `semMarcador` |
| Devoted Druid (bloco 12) | "Put a -1/-1 counter on this creature:" como custo | custoAtv pôr marcador | decidido FARSEER: custoAtv `porMarcador {tipo, qtd}` |
| Demon of Fate's Design (bloco 12) | "life equal to the sacrificed creature's mana value" | vm do sacrificado | decidido FARSEER: conta `vmDoSacrificado` |
| Curiosity (bloco 12) | "Whenever enchanted creature deals damage to an opponent" | gatilho na Aura + dano só a oponente | decidido FARSEER: gat NA Aura com `quem {equipada:true}` (a criatura anexada) + gat `aOponente`; quem compra = voce |
| Drivnod, Carnage Dominus (bloco 13) | "Exile three creature cards from your graveyard:" | exilarDe com filtro e qtd | decidido FARSEER: custoAtv `exilarDe` aceita a zona OU `{zona, f, qtd}` |
| Dour Port-Mage (bloco 13) | "leave the battlefield without dying" | gat sai sem morte | decidido FARSEER: gat `naoMorre: true` com ev `sai` |
| tipoMarc (bloco 13) | nomes de marcador | padrão | decidido FARSEER: inglês do Oracle (growth, charge…) |

## Faltas em lote (bloco 15, para o FARSEER decidir junto)
Contagem: cartas do banco com a frase em `falta` (811 cartas) e cartas da fila que ainda não escrevemos (774) com a mecânica no Oracle.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| rad (marcador em jogador + regra da principal 1) | 2 | 14 | Bloatfly Swarm, Contaminated Drink (Feral Ghoul já põe `marcador rad` em jogador) | regra do motor no início da principal 1 (revela N do topo, moer, perde 1 por não-terreno e tira o marcador); o esquema já escreve o marcador | |
| revelar ATÉ achar N | 2 | 6 | Empty the Laboratory, Etali | `cavar.ate {f, qtd}` (revela até achar qtd que batem em f; resto conforme `resto`) | |
| historic (artefato, lendário ou Saga) | 1 | 3 | Excalibur | filtro `historico: true` | |
| mover marcadores | 1 | 3 | Forgotten Ancient | op `moverMarcador {de, para, tipoMarc, qtd}` | |
| fim de combate | 1 | 3 | Flamerush Rider | passo `fimCombate` (gatilhoAtrasado: exilar a ficha) | |
| o Anel te tenta | 3 | 0 | Boromir Warden, Call of the Ring, Frodo | op `tentarAnel` + cond `portadorDoAnel` | |
| níveis de Classe | 2 | 1 | Caretaker's Talent, Fighter Class | `niveis: [{n, custo, est/gat/atv}]` na carta (o kw `classe` já existe sem campos) | |
| exílio jogável | 1 | 6 | Expressive Iteration | já dá com `cavar para exilio` + `jogar` `lembrada` `dura fimDoTurno` (Birgi); a falta da Expressive é o cavar com 3 destinos: `cavar.destinos` como no buscar | |
| descartar ao acaso | 1 | 2 | Gamble | `descartar.aleatorio: true` | |
| rebound | 1 | 0 | Ephemerate | kw `rebote` | |
| Room (destrancar porta) | 2 | 0 | Dazzling Theater, Funeral Room | gat `destranca` + atv de destrancar como feitiço | |
| monstruoso | 2 | 0 | Alpha Deathclaw, Giggling Skitterspike | kw `monstruosidade n` + cond `monstruoso` | |
| meld | 2 | 0 | Gisela the Broken Blade, Bruna | forma `meld` | |
| dash | 1 | 1 | Flamerush Rider | kw `investida custo` | |

## Faltas em lote (bloco 16, para o FARSEER decidir junto)
Contagem: banco 861 cartas / fila 724 ainda não escritas. As do bloco 15 seguem na tabela acima (rad agora 2/13 — Glowing One já põe o marcador; meld 3/1 com Hanweir Garrison).

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| poder do sacrificado | 1 | 1 | Greater Good (escrito comprar 3) | conta `poderDoSacrificado` (par do `vmDoSacrificado`) | |
| explorar | 1 | 4 | Hakbal of the Surging Soul | op `explorar {em}` (revela o topo: terreno vai à mão, senão +1/+1 e pode moer) | |
| moer como gatilho | 1 | 5 | Glowing One | gat `moe {jog, f}` (por carta moída que bate em f) | |
| amass | 2 | 2 | Dreadhorde Invasion, Gleaming Overseer | op `amass {sub, qtd}` | |
| popular | 1 | 2 | Growing Ranks | op `popular` (ficha copiando uma ficha de criatura sua à escolha) | |
| cor "ou" no filtro | 1 | 0 | Goblin Anarchomancer (escrito como duas reduções) | filtro `cor` aceitar lista (o motor já aceita array em `estado.ts:186`; o esquema só string) | |
| um alvo por oponente | 2 | 0 | Bronzebeak Foragers, Grasp of Fate | alvo `porControlador: true` | |
| desvirar outras como custo | 1 | 0 | Halo Fountain (escrito com `se` de N viradas) | custoAtv `desvirarOutros {f, qtd}` | |
| sacrificar este E outras | 1 | 0 | Glass-Cast Heart (escrito só as 13 Blood) | custoAtv `sacrificar` aceitar lista | |
| replicar, morph, skulk, olhar a mão | 1 cada | 0 | Hatchery Sliver, Grim Haruspex, Gollum, Gitaxian Probe | kw `replicar custo`, `morph custo`, `espreitar`; olhar a mão sem efeito no jogo (pode ficar falta) | |

## Decisões do lote do bloco 15 (FARSEER 25/11)
- rad: SEM campo novo; marcador `rad` em jogador (op marcador) + regra do motor no início da principal 1 (fila do A).
- revelar até achar: fx `ateAchar {f, qtd}` no cavar.
- historic: filtro `historico: true`.
- mover marcadores: op `moverMarcador` (`em` = de onde, `paraObj` = quem recebe, `tipoMarc`, `qtd`).
- fim de combate: passo `fimCombate`.
- Anel: op `tentarAnel` + cond `portadorDoAnel`.
- Classe: `niveis: [{n, custo, est/gat/atv}]` na carta.
- exílio jogável: `destinos` vale também no cavar (Expressive Iteration).
- ao acaso: fx `aleatorio: true` no descartar.
- deHabil vale também no reduzCusto (Forensic Gadgeteer).
- Ficam em `falta` por ora (≤2 cartas): rebound, Room, monstruoso, meld, dash.

## Decisões do lote do bloco 16 (FARSEER 25/11)
- conta `poderDoSacrificado` (Greater Good).
- op `explorar` (701.44), op `amassar` (`sub` = tipo do Exército, `qtd`), op `popular`.
- gat ev `moe` (uma ou mais cartas moídas; `quem`/`f` filtram as cartas).
- filtro `cor` aceita lista = alguma destas. Goblin Anarchomancer: UMA redução com `cor ["R","G"]` (escrito com 2 reduções = −2 numa mágica RG: ERRADO).
- alvo `porOponente: true`.
- Ficam em `falta` por ora: desvirarOutros no custo, sacrificar este + outras, replicar, morph, skulk, marcadores do Gluntch.

## Faltas em lote (bloco 17, para o FARSEER decidir junto)
Contagem: banco 911 cartas / fila 674 ainda não escritas. Todas raras: nenhuma passa de 1/1.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| bestow (concessão) | 1 | 1 | Indebted Spirit (parte da Aura escrita como `equipada`) | kw `concessao custo` | |
| prowl | 1 | 0 | Hunting Velociraptor | kw `espreitar custo` (ou deixar falta) | |
| velocidade (Start your engines / Max speed) | 1 | 0 | Howlsquad Heavy | deixar falta | |
| cond "criou ficha neste turno" | 1 | 0 | Idol of Oblivion (escrito sem a condição) | cond `fichaCriadaNoTurno` | |
| tirar do combate / combate extra do oponente | 1 | 0 | Illusionist's Gambit | deixar falta | |
| não bloqueia nem é bloqueada por não-Spirit | 1 | 0 | Hei Bai (ficha) | deixar falta | |
| contar oponentes que levaram dano | 1 | 0 | Hordewing Skaab (escrito 1 por gatilho) | deixar falta | |
| "ou Ugin planeswalker" no alvo | 1 | 0 | Haven of the Spirit Dragon | alvo com lista de filtros (ou deixar falta) | |

## Faltas em lote (bloco 18, para o FARSEER decidir junto)
Contagem: banco 961 cartas / fila 624 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| cond "oponente controla mais terrenos que você" | 2 | 3 | Archaeomancer's Map, Land Tax (escritos sem a condição) | cond `maisTerrenosOponente` (ou `compara` com o jogador do evento) | |
| primeiro combate do turno | 2 | 1 | Genji Glove, Karlach (escritos como uma vez por turno) | cond `primeiroCombate` | |
| mana que não some entre passos | 2 | 1 | Birgi, Klauth | fx mana `ficaNoTurno` | |
| ficha com nome próprio + P/R | 2 | 2 | Ingris (Cadet), Kher Keep (Kobolds) | token `nome` junto com `pt` (nome só como rótulo) | |
| "até X" no buscar | 1 | 2 | Kyoshi Island Plaza (escrito X) | qtd `ate` aceitar contagem | |
| dobrar marcadores | 1 | 1 | Kalonian Hydra (escrito repetirCada + `marcadoresNoEvento` em `cadaAtual`) | op `dobrarMarcadores` ou confirmar a leitura | |
| conjurada do cemitério (filtro / exílio / custo adicional) | 2 | 0 | Kess, Kotis | deixar falta | |
| não desvira no próximo desvirar | 1 | 0 | Junk Winder | deixar falta | |
| contar dano prevenido | 1 | 0 | Inkshield | deixar falta | |
| Companion | 1 | 0 | Kaheera | deixar falta | |
| custo com dois filtros (um Pântano E uma Floresta) | 1 | 0 | Jarad (escrito 2 entre Pântano/Floresta) | deixar falta | |
| um de cada subtipo no cavar | 1 | 0 | Kaalia, Zenith Seeker (escrito até 3 entre os tipos) | deixar falta | |

## Faltas em lote (bloco 19, para o FARSEER decidir junto)
Contagem: banco 1011 cartas / fila 574 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| cond "oponente controla mais terrenos que você" | 3 | 2 | Archaeomancer's Map, Land Tax, Loyal Warhound (escritos sem a condição) | cond `maisTerrenosOponente` (soma ao lote do bloco 18) | |
| mana gasta na mágica | 2 | 0 | Liberator (escrito sem a condição), Mana Sculpt (escrito com vmDoAlvo) | conta `manaGasta` ou deixar vm | |
| afflict | 1 | 0 | Lazotep Sliver | kw `aflingir` n + gat "fica bloqueada" | |
| conivir | 1 | 0 | Lethal Scheme ("cada criatura que convocou") | deixar falta | |
| dragar | 1 | 0 | Life from the Loam | deixar falta | |
| travar habilidades ativadas | 1 | 0 | Linvala, Keeper of Silence | est `naoPodeAtivar` com afeta | |
| continuo que muda cor / todas as cores | 1 | 0 | Leyline of the Guildpact (também mão inicial) | deixar falta | |
| "um de cada tipo de permanente" | 1 | 0 | Liliana, Dreadhorde General −9 | deixar falta | |
| N-ésima do topo | 1 | 0 | Lost to Legend (escrito no topo) | deixar falta | |
| subst de dano a jogador E aos permanentes dele | 1 | 0 | Lightning, Army of One (escrito só o jogador) | subst `jog` valer para os permanentes dele (`eSeus`) | |
| N atacantes contra você | 1 | 0 | Mangara (escrito sem a condição) | deixar falta | |
| mágica incolor no filtro | 1 | 0 | Liberator (escrito só artefato) | filtro `incolor` | |
| exilada virada para baixo | 1 | 3 | Lobelia | deixar falta | |

## Faltas em lote (bloco 20, para o FARSEER decidir junto)
Contagem: banco 1061 cartas / fila 524 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| gatilho "é causado dano A esta" (enrage, ganhar o dano) | 2 | 4 | Apex Altisaur, Metropolis Reformer (Marauding Raptor e Body of Knowledge já escritos de outro jeito) | gat dano com `em` (quem recebe) além do `quem` (fonte) | |
| gatilho "uma criatura sua explora" | 1 | 3 | Merfolk Cave-Diver | gat ev `explora` | |
| devolver permanente à mão como custo | 2 | 0 | Master Transmuter, Mina and Denn | custoAtv `devolver {f, qtd}` | |
| multikicker (alvos até vezesKicker) | 1 | 0 | Marshal's Anthem (escrito: quantos quiser) | alvo `max` aceitar qtd | |
| incitar (goad) | 1 | 0 | Marisi | deixar falta | |
| gatilho de desvirar | 1 | 0 | Mesmeric Orb | deixar falta | |
| desenterrar (unearth) | 1 | 0 | Molten Gatekeeper | deixar falta | |
| ataca sozinha / não bloqueada / vida vira 1 | 1 | 0 | Master of Cruelties | deixar falta | |
| restrição de bloqueio e ataque | 1 | 0 | Mirri | deixar falta | |
| naoPodeConjurar só no combate | 1 | 0 | Marisi | deixar falta | |
| modo escolhido ao entrar (Mirran/Phyrexian) | 2 | 0 | Windcrag Siege, Mirrodin Besieged (os dois modos escritos) | cond `escolhido` com o nome do modo | |

## Decisões dos lotes dos blocos 17–20 (FARSEER 25/11)
Regra: 3 ou mais ocorrências (banco + fila) → campo novo; o resto fica em `falta`.
- cond `maisTerrenosOponente`: `"algum"` (Land Tax, Loyal Warhound) ou `"doEvento"` (Archaeomancer's Map). Reescrever as 3 cartas.
- gat `recebe` (filtro de quem RECEBE o dano no ev `dano`; `quem` continua = fonte). Enrage → `recebe {este: true}`. Reescrever Apex Altisaur e Metropolis Reformer.
- gat ev `explora` (`quem` = a criatura que explorou). Reescrever Merfolk Cave-Diver.
- ficha com nome + P/R: o esquema JÁ aceita `token {nome, pt, …}` (nome só como rótulo). Reescrever Ingris e Kher Keep.
- qtd `ate` aceita contagem (`{"ate": {"conta": …}}`). Reescrever Kyoshi Island Plaza.
- cond `primeiroCombate`. Reescrever Genji Glove e Karlach.
- fx mana `ficaNoTurno`. Reescrever Birgi e Klauth.
- Kalonian Hydra: a leitura com repetirCada fica (sem op nova).
- Ficam em `falta`: bestow, prowl, velocidade, fichaCriadaNoTurno, combate do oponente, Hei Bai, Hordewing, alvo "ou Ugin", Kess/Kotis, Junk Winder, Inkshield, Companion, Jarad, Kaalia, mana gasta (Mana Sculpt segue com vmDoAlvo), afflict, conivir, dragar, naoPodeAtivar, Leyline, Liliana −9, N-ésima do topo, Lightning (eSeus), Mangara, incolor, Lobelia, devolver no custo, multikicker, goad, desvirar, unearth, Master of Cruelties, Mirri, Marisi, modo escolhido ao entrar.

## Faltas em lote (bloco 21, para o FARSEER decidir junto)
Contagem: banco 1111 cartas / fila 474 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| "fase principal" na condição (não só turno seu) | 2 | 1 | Moraug (escrito: turno seu) | cond `faseprincipal` | |
| "entrou neste turno" (Food entrou, fichas que entraram) | 2 | 1 | Motivated Pony, Ocelot Pride (junto do fichaCriadaNoTurno do 17) | filtro `entrouNoTurno` | |
| Role (ficha de Aura com efeito) | 1 | 1 | Monstrous Rage (escrito: +1/+1 e atropelar direto na criatura) | token `est` ou Roles nomeadas no motor | |
| travar habilidades ativadas | 1 | 1 | Myrel (junto do naoPodeAtivar do 19) | deixar falta | |
| marcador de qualquer tipo no filtro | 2 | 0 | Mutational Advantage (escrito: +1/+1) | `comMarcador: "qualquer"` | |
| intimidar (intimidate) | 2 | 0 | Nim Deathmantle (e Mikaeus do 20) | kw `intimidar` | |
| vira cor / perde tipos de criatura | 2 | 0 | Nim Deathmantle | deixar falta | |
| explora terreno / não-terreno | 1 | 0 | Nicanzil (escritas as duas com ev `explora`) | cond do card revelado | |
| o resto 1/0 | | | Moraug (ataques por criatura), Mox Amber (cores das lendárias), New Blood (troca de texto), Nightkin Ambusher (rad do defensor) | deixar falta | |

## Decisões do lote do bloco 21 (FARSEER 25/11)
Regra ≥3 ocorrências (somando os lotes anteriores).
- cond `fasePrincipal` (Moraug).
- filtro `entrouNoTurno` (Motivated Pony, Ocelot Pride; Idol of Oblivion = `ficha` + `entrouNoTurno`).
- est modo `naoPodeAtivar` com `afeta` (Linvala do 19 + Myrel).
- kw `intimidar` (Mikaeus do 20 + Nim Deathmantle).
- est `cores` = passa a ter só estas cores (Nim Deathmantle 'B', Leyline of the Guildpact 'WUBRG'); perder tipos já é `tiraTipo`.
- Ficam em `falta`: Role, comMarcador qualquer, explora terreno/não-terreno, o resto 1/0.
- Reescrever na correção 5: Moraug, Motivated Pony, Ocelot Pride, Idol of Oblivion, Linvala, Myrel, Mikaeus, Nim Deathmantle, Leyline of the Guildpact.

## Faltas em lote (bloco 22, para o FARSEER decidir junto)
Contagem: banco 1161 cartas / fila 424 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| não pode ser regenerada | 5 | 2 | Pongify, Artifact Mutation e outras | fx `semRegenerar` no destruir | |
| decayed | 3 | 1 | Poppet Stitcher, Crowded Crypt… | kw `decaida` | |
| habilidade custa {1} a menos por objeto | 2 | 2 | Otawara (por lendária) | reduzCusto `deHabil` com qtd contagem no atv | |
| maior valor de mana entre | 2 | 1 | One with the Machine | prop `maiorVm` | |
| exceto a primeira compra do passo de compra | 2 | 1 | Orcish Bowmasters, Bard | gat compra `naoPrimeira` | |
| ao acaso (modal) | 2 | 1 | Outlaws' Merriment (Gamble já tem descartar aleatorio) | modal `aleatorio` | |
| impending | 2 | 0 | os dois Overlords | deixar falta | |
| canalizar (descartar esta como custo) | 2 | 0 | Otawara, Shigeki | custoAtv `descartarEste` | |
| perde todas as habilidades | 2 | 0 | Poppet Factory | deixar falta | |
| o resto 1/0 | | | Peer into the Abyss (arredondar para cima), Patriarch's Bidding (cada jogador escolhe), Perch Protection (exila a si), Phelia (quem controla a que voltou) | deixar falta | |

## Decisões do lote do bloco 22 (FARSEER 25/11)
- fx `semRegenerar` no destruir (7 ocorrências).
- kw `decaida` (decayed).
- habilidade mais barata por objeto: o est `reduzCusto` com `deHabil` já aceita `qtd` com contagem; usar isso (Otawara), sem campo novo.
- prop `maiorVm` na contagem (`{"conta": filtro, "prop": "maiorVm"}`, One with the Machine).
- gat `naoPrimeira` no ev compra (Orcish Bowmasters, Bard).
- `aleatorio` também vale para os modos (Outlaws' Merriment).
- Ficam em `falta`: impending, canalizar (2/0), perde todas as habilidades, o resto 1/0.
- Ponder: está escrito só como embaralhar + compra. Falta olhar as 3 do topo e reordenar (cavar olha 3, resto no topo em qualquer ordem). Corrigir.
- Reescrever na correção 6: as 7 de não regenerar, as de decayed, Otawara, One with the Machine, Bowmasters, Bard, Outlaws' Merriment e Ponder.

## Correção 6 (adepto B, 25/11): o que não coube
- Bard, King of Dale: a dobra de compra é `subst` (ev compra, mult 2) e `naoPrimeira` só existe no `gat`; o valida recusou. Fica a falta. Proposta: aceitar `naoPrimeira` também na subst de compra.
- Otawara: `reduzCusto` com `afeta "este"` e `deHabil`; a habilidade é da mão (canalizar), e a est não tem zona onde vale. Fica a falta do canalizar.

## Faltas em lote (bloco 23, para o FARSEER decidir junto)
Contagem: banco 1211 cartas / fila 374 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| escolhe N e sacrifica o resto | 3 | 0 | Archfiend of Depravity, Ajani Nacatl Pariah, Promise of Loyalty | op `sacrificar` com `exceto` N escolhidas por jogador | |
| moída neste turno | 1 | 2 | Raul (fila: Tato Farmer, The Master) | filtro `moidaNoTurno` | |
| exert | 2 | 0 | Pride Sovereign, Combat Celebrant | deixar falta | |
| copiar habilidades ativadas | 2 | 0 | Quicksilver Elemental, Drana and Linvala | deixar falta | |
| o resto 1/0 | | | Preacher (maior vida), Hojo (1ª habilidade com alvo mais barata), Progenitor's Icon (só a próxima mágica), Yao Guai (vm total ≤ X), Quicksilver (mana azul como qualquer cor) | deixar falta | |

## Decisões do lote do bloco 23 (FARSEER 25/11)
- fx `exceto {qtd, porTipo?}` no sacrificar: cada jogador escolhe N que ficam e sacrifica o resto (Archfiend of Depravity, Ajani Nacatl Pariah, Promise of Loyalty).
- filtro `moidaNoTurno` (Raul; fila: Tato Farmer, The Master).
- subst `naoPrimeira` (Bard), igual ao gat.
- Ficam em `falta`: exert, copiar habilidades ativadas, o resto 1/0.
- Reescrever na correção 7: Archfiend, Ajani Nacatl Pariah, Promise of Loyalty, Raul, Bard.

## Faltas em lote (bloco 24, decidido)
Contagem: banco 1261 cartas / fila 324 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| atacou neste turno | 2 | 1 | Riders of the Mark, Faramir (fila: Searslicer Goblin) | filtro `atacouNoTurno` (como `entrouNoTurno`) | filtro `atacouNoTurno` (correção 8: Riders; Faramir é "atacou você", fica falta) |
| dash | 2 | 0 | Riders of Rohan, Flamerush Rider | kw `investida` com custo (pressa + volta à mão no fim do turno) | falta |
| mana de uma cor só | 2 | 0 | Gilded Lotus, Sanctum of Fruitful Harvest | prod `umaCor` (qualquer, mas toda da mesma) | falta |
| descartar com filtro no custo | 1 | 1 | Sanctum of Shattered Heights (fila: Tortured Existence) | custo `descartar {f, qtd}` além do número | falta |
| o resto 1/0 | | | Reforge the Soul (milagre), Resurgent Belief (suspender), Rith (dano excedente), Ruthless Technomancer (sacrificar X no custo), Runic Armasaur (ev ativa habilidade), Retreat to Coralhelm (virar ou desvirar), Sanctum of All (grimório e/ou cemitério), Righteous Valkyrie (vida inicial + 7: escrito vidaMin 47) | deixar falta | falta |

## Decisões do lote do bloco 24 (FARSEER 25/11)
- filtro `atacouNoTurno` (Riders of the Mark + 2 da fila). Reescrever Riders na correção 8.
- Ficam em `falta`: dash (também 2 no lote 15), mana de uma cor só, descartar com filtro no custo (1/1), o resto 1/0.

## Faltas em lote (bloco 25, para o FARSEER decidir junto)
Contagem: banco 1311 cartas / fila 274 ainda não escritas. Nenhuma falta nova se repete na fila.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| sacrificar quantos quiser | 2 | 0 | Scapeshift, Feasting Hobbit | qtd `{ate:"qualquer"}` no sacrificar (hoje escrito "tudo") | decidido FARSEER: `qtd {ate:"qualquer"}`; escrito (correção 9) |
| o resto 1/0 | | | Sarkhan Soul Aflame (vira cópia até o fim do turno), Season of the Burrow (modos por {P}, repetidos), Selfless Squire (ev dano prevenido), Selvala Explorer Returned (parley: escrito a média, metade dos jogadores), Selvala Heart of the Wilds (maior poder que cada outra), Serra the Benevolent (emblema vida não cai abaixo de 1), Siege Smash (split second) | deixar falta | falta |

## Faltas em lote (bloco 26, para o FARSEER decidir junto)
Contagem: banco 1361 cartas / fila 224 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| retrace | 2 | 0 | Deeproot Historian, Six | kw `retrace` concedida às cartas do cemitério (est continuo `afeta` cemitério, como o bis do Homing/Mist Dancer) | |
| bestow (concedido) | 2 | 0 | Indebted Spirit, Springheart Nantuko | kw `concedido` com custo; a parte Aura fica como `equipada` | |
| ficha por jogador atacado | 3 | 0 | Adeline, Ainok Strike Leader, Soaring Lightbringer | `repetirCada` por jogador atacado, ficha atacando `atacado` | |
| ficha de artefato com +1/+1 por artefato | 2 | 0 | Simulacrum Synthesizer (e o Construct do lote anterior) | `est` na ficha | |
| o resto 1/0 | | | Silumgar (só o jogador defensor), Sink into Stupor (mágica OU permanente no mesmo alvo), Sliver Gravemother (regra de lenda; bis {X} = vm da carta), Spelunking (4 de vida se for Cave), Spiteful Sliver (jogador ou planeswalker), Starfield of Nyx (P/R base = vm de cada encantamento) | deixar falta | |


## Decisões do lote do bloco 26 (FARSEER 25/11)
- fx `porJogadorAtacado` no op ficha (cria para cada jogador atacado, atacando aquele jogador). Reescrever Adeline, Ainok Strike Leader e Soaring Lightbringer na correção 10.
- Ficam em `falta`: retrace, bestow, ficha com +1/+1 por artefato (2 cada), o resto 1/0.

## Faltas em lote (bloco 27, para o FARSEER decidir junto)
Contagem: banco 1411 cartas / fila 174 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| modo escolhido ao entrar | 3 | 0 | Mirrodin Besieged, Windcrag Siege, Struggle for Project Purity | cond `modoEscolhido: N` no gat/est (hoje os dois modos estão escritos) | |
| cascata | 1 | 1 | The First Sliver (Wildsear na fila) | kw `cascata` (e concedida a mágicas Sliver por est continuo na pilha) | |
| incitar (goad) | 2 | 0 | Marisi, Taunt from the Rampart | fx `incitar` com `dura` | |
| não desvira no próximo desvirar | 2 | 0 | Junk Winder, Tamiyo Field Researcher | fx `naoDesvira` no virar | |
| virar cópia | 2 | 0 | Sarkhan Soul Aflame, Sunfrill Imitator | op `virarCopia` com `dura` e `exceto` | |
| o resto 1/0 | | | Strong (ganha vida em vez de perder na radiação), Struggle (Enclave: só quem ataca VOCÊ), Tamiyo +1 (quem compra é você, a criatura pode ser de outro), Tandem Lookout (soulbond), Tataru Taru (não é o turno DAQUELE jogador), Tear Asunder (chute troca o alvo), Teval's Judgment (modo não escolhido neste turno), The Book of Exalted Deeds (não pode perder o jogo) | deixar falta | |

## Decisões do lote do bloco 27 (FARSEER 25/11)
Somando os lotes anteriores: cond `modoEscolhido` (3), op `incitar` (Marisi do 20 + 2), fx `naoDesvira` (Junk Winder do 18 + 2). Reescrever na correção 11. Ficam em `falta`: cascata (1/1), virar cópia, o resto 1/0. Leituras do bloco 27 aprovadas.

## Faltas em lote (bloco 28, para o FARSEER decidir junto)
Contagem: banco 1461 cartas / fila 124 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| ficha com P/R contado | 3 | 0 | Thousand Moons Smithy (as duas faces), Simulacrum Synthesizer, o Construct do lote do bloco 25 | `est` ptDefinido na ficha (hoje saem 0/0) | APROVADO: `token.est` (correção 12) |
| maior poder da mesa | 2 | 0 | Thickest in the Thicket, Selvala | cond `maiorPoder: {f}` (você controla a de maior poder, empate vale) | falta (2/0, volta na 3ª) |
| ganho de vida em substituição | 2 | 0 | The Wind Crystal, Angel of Vitality | subst ev `ganhaVida` (hoje `vidaMuda` pega perda também) | APROVADO na 3ª (Bilbo): subst ev `ganhaVida` (correção 14) |
| o resto 1/0 | | | Master of Lake-town (cemitérios com 7+), The Master Transcendent (volta como Mutante 3/3 verde), The Skullspore Nexus (P/R da ficha = soma do poder de quem morreu), The Ur-Dragon (eminência numa est), The Water Crystal (moer +4), The Wise Mothman (até X alvos), Thieving Skydiver (chute X ≥ 1), Thousand Moons Smithy (virar 5 como custo; mana da Barracks), Thunderherd Migration (revelar OU pagar {1}), Tiamat (nomes diferentes), Tifa (uma vez por grupo de dano), Timestream Navigator (ir para o fundo é custo), Tishana's Tidebinder (anular habilidade), Tolsimir Midnight's Light (deve bloquear), Topography Tracker (explorar duas vezes), Tortured Existence (descartar com filtro), Trailblazer's Boots (caminhada não básica; o `nao` do filtro é de tipo), Trailtracker Scout (gastar 8), The Reaver Cleaver (ou planeswalker) | deixar falta | falta |

## Decisões do lote do bloco 28 (FARSEER 25/11)
Ficha com P/R contado: campo `token.est` (lista de `est` da própria ficha, `afeta: este`). Reescritos na correção 12: Constructs de Digsite Engineer, Simulacrum Synthesizer, Urza Chief Artificer e Urza Lord High Artificer; Gnome Soldier das duas faces de Thousand Moons Smithy. Maior poder da mesa e ganho de vida em substituição ficam em `falta` (2/0). The Wind Crystal perde o `subst` vidaMuda (dobrava a perda). Trailblazer's Boots: o `nao` já pega supertipo. O resto 1/0 fica falta.

## Pente no subst vidaMuda (correção 13, a pedido do FARSEER)
Oracle com "If you would gain life" no banco: 3 (Angel of Vitality, Bilbo Birthday Celebrant, The Wind Crystal); na fila: 0. As três agora estão sem o `subst` (vidaMuda pegava a perda também) e só com a falta. Com 3, o lote "ganho de vida em substituição" passa a 3/0: proposta subst ev `ganhaVida` (`muda` soma/mult), para o lote 29. Decisão do FARSEER: APROVADO, subst ev `ganhaVida` (jog + muda soma/mult), só ganho; a perda segue em vidaMuda. Refeitas na correção 14.

## Faltas em lote (bloco 29, para o FARSEER decidir junto)
Contagem: banco 1511 cartas / fila 74 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| descartar esta carta como custo (canalizar e parecidas) | 3 | 1 | Otawara, Shigeki, Trumpeting Carnosaur (Ziatora's Proving Ground na fila) | custoAtv `descartarEste: true` (atv `zona mao`) | APROVADO (FARSEER): custoAtv `descartarEste`; refeitas na correção 15; usar no Ziatora's Proving Ground quando sair da fila |
| ficha-cópia com exceção (P/R, tipo a mais) | 2 | 1 | Urza Prince of Kroog (1/1 Soldier), Vaultborn Tyrant (também artefato) (Yenna na fila) | no token com `copiaDe`: `pt`/`tipos`/`sub` valem como exceção por cima da cópia | falta (2/1); volta ao lote com 3 |
| VM da carta revelada | 2 | 0 | Twilight Prophet, Caustic Bronco | conta `vmDoRevelado` depois do cavar | falta (2/0); volta ao lote com 3 |
| rad de um jogador / de todos | 2 | 0 | Vault 12 (total de rad), Vexing Radgull (se ele não tem rad) | conta `marcadoresDoJogador` com `de` e `quem` | falta (2/0); volta ao lote com 3. Vault 12 conferido no Oracle: o capítulo II é o TOTAL de rad entre os jogadores (não 'cada jogador com rad'), sem contagem: segue falta |
| o resto 1/0 | | | Twenty-Toed Toad (marcadores de qualquer tipo), Twinflame (uma cópia por alvo), Ultimate Magic: Holy (conjurada do exílio), Underworld Breach (dar escape; Jurassic Park na fila), Unnatural Growth (dobrar P/R), Urza's Saga (custo de mana {0}/{1}, não VM), Uthros (estação), Valgavoth (substituição no cemitério do oponente + jogar pagando vida), Venser (devolver mágica), Veyran (dobrar também na cópia), Vincent (cada OUTRO oponente), Visions of Glory (flashback mais barato pelo comandante) | deixar falta | falta (FARSEER) |

## Faltas em lote (bloco 30, para o FARSEER decidir junto)
Contagem: banco 1561 cartas / fila 24 ainda não escritas.

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| a fonte do dano é outro objeto (a criatura que entrou, a alvo, a ferida) | 3 | 0 | Chandra's Ignition (criatura alvo causa), Warstorm Surge (a que entrou), Wrathful Raptors (o Dinossauro ferido) | fx dano com `fonte` (`{alvo:n}` / `doEvento`) | aprovado (FARSEER 25/11): correção 16 (+ Ingris, Dragon Tempest, Scourge of Valkas) |
| filtro por nome | 3 | 0 | Ancestral Anger (cartas com esse nome no cemitério), Gollum (oponente que levou dano de criatura chamada Gollum), Wedding Ring (oponente que controla um Wedding Ring) | filtro `nome` (string; o próprio nome da carta) | aprovado: correção 16 (Ancestral Anger, Wedding Ring; Gollum segue falta pelo histórico de dano) |
| conjurada DA MÃO | 2 | 0 | Cyclone Summoner, Wakening Sun's Avatar (Wildsear também, mas depende da cascata) | filtro `conjuradaDe: "mao"` | |
| redução de custo de UMA habilidade ativada | 2 | 0 | Otawara (a da mão), Voldaren Estate (o {5} da Blood, por Vampiro) | reduzCusto `deHabil` com índice da atv | |
| cascata | 2 | 0 | The First Sliver, Wildsear | kw `cascata` (com `f` para "magias de encantamento da mão") | |
| gatilho de subir de nível (Classe) | 2 | 0 | Caretaker's Talent, Wizard Class | niveis[].fx (efeito ao ganhar o nível) | |
| Role com estática/gatilho | 2 | 0 | Monstrous Rage, Witch's Mark | ficha Role com `est`/`gat` (token.est já existe; falta `gat` com afeta encantada) | |
| gastar N (expend) | 2 | 0 | Trailtracker Scout (8), Wandertale Mentor (4) | gat ev `gasta` com `n` | |
| dar escape | 2 | 0 | Underworld Breach, Jurassic Park | kw `escape` + est continuo dando kw no cemitério | |
| o resto 1/0 | | | War Room (vida = cores da identidade do comandante), Wave Goodbye (sem marcador +1/+1 especificamente), Wayward Swordtooth (negar a bênção), Wear Down (2 alvos com presente), Welcome the Dead (cartas no cemitério no turno), Welcome to… cap. I (animar 1 artefato por oponente), Well of Lost Dreams (pagar X no gatilho), Wilhelt (sem decaída), Winding Constrictor (marcador no jogador), Wolf-Skull Shaman (parentesco), Wrath of God (não regenera) | deixar falta | |

## Faltas em lote (bloco 31, para o FARSEER decidir junto)
Contagem: banco 1585 cartas / fila 0 (a fila acabou no bloco 31).

| falta | no banco | na fila | cartas do banco | proposta | decisão |
|---|---|---|---|---|---|
| marcadores de qualquer tipo | 2 | 0 | Twenty-Toed Toad (lote 29), Zack Fair (passa os marcadores dele) | `tipoMarc: "qualquer"` no marcador/moverMarcador e na conta marcadoresNoEste | |
| o resto 1/0 | | | Wrenn and Seven (0: QUALQUER número de terrenos da mão), Yuffie (ninjutsu), Zack Fair (última informação do sacrificado), Zada (mágica que mira SÓ a Zada; uma cópia por criatura diferente), Éowyn Fearless Knight (proteção das cores de outro objeto), Éowyn Shieldmaiden (Humano que entrou neste turno e já saiu) | deixar falta | |

Decisão do FARSEER (25/11): lotes 30 (2/0 e 1/0) e 31 ficam como falta.

Notas do bloco 31: Ziatora's Proving Ground usa o custoAtv `descartarEste` aprovado (atv `zona mao`, {3}: compra 1). Yenna não conta para "ficha-cópia com exceção" (lote 29): o "isn't legendary" já é `naoLendaria`; o lote segue 2/0.

## Pente geral das faltas (25/11, depois da correção 16)
Banco 1585 cartas; 271 com falta; 313 faltas. Cobertura dos 30 decks (ferramentas/calibra/banco.json): 1538 cartas distintas sem básicos, todas no banco (falta 0).
Agrupado por conceito (contagem = faltas; o texto livre não se repete igual). Em **negrito** os subgrupos que já passam da regra dos 3.

| # | conceito | faltas | cartas | proposta | decisão |
|---|---|---|---|---|---|
| 1 | custos de atv/conjuração que faltam | 13 | **devolver à mão como custo: Master Transmuter, Mina and Denn, Shigeki** (+ Yuffie ninjutsu); descartar com filtro: Sanctum of Shattered Heights, Tortured Existence; fundo do grimório (Timestream Navigator), desvirar outras (Halo Fountain), grupo + este (Glass-Cast Heart), dois filtros (Jarad), X (Ruthless Technomancer), ou pagar (Thunderherd), custo adicional no podeJogar (Kotis) | custoAtv `devolver` (f); `descartar` com f | aprovado só devolver (FARSEER 25/11): correção 17, custoAtv `devolver` (este / {f,qtd}); o resto falta |
| 2 | jogador defensor / atacado / "atacou você" | 12 | **defensor: Conformer Shuriken, Silumgar, Nightkin Ambusher, Trailblazer's Boots**; **atacou/ataca você: Mangara, Struggle (Enclave), Firemane Commando, Faramir**; atacando aquele jogador: Adeline, Ainok; Frontier Warmonger, Angel of Destiny | ctrl/jog `defensor`; cond `atacouVoce` | aprovado (correção 17): defensor = `atacado` (jogador já tinha; agora filtro ctrl/dono) e conta `atacantesEmVoce`; Nightkin segue falta (rad no jogador); Adeline/Ainok/Frontier/Angel não entram |
| 3 | alvos condicionados | 12 | um por jogador/controlador: Afterlife from the Loam, Battle at the Helvault, Cloud's Limit Break, Zada; **alvo muda com presente/chute: Long River's Pull, Wear Down, Tear Asunder**; **nº de alvos = X: Marshal's Anthem, Shigeki, Wise Mothman**; Rampaging Yao Guai (soma vm), Twinflame | alvos `umPor`; `alvosSe` (presente/chute); max = qtd | aprovado só presente/chute (correção 17): alvo `opcao`; o resto falta |
| 4 | regras de ataque e bloqueio | 11 | **bloqueia se puder: Fighter Class, Tolsimir, Brutal Hordechief**; não bloqueia por poder/tipo: Feasting Hobbit, Hei Bai; imposto: Archangel of Tithes, Champions of Minas Tirith; limites: Mirri (×2), Master of Cruelties (×2); ficha bloqueando: Brimaz | fx `deveBloquear` | aprovado só bloqueia se puder (correção 17): est `deveBloquear` (+ `atacante`); o resto falta |
| 5 | histórico do turno/jogo | 11 | Angelic Arbiter (×2), Elanor, Éowyn Shieldmaiden, Agent Frank Horrigan, Welcome the Dead, Fraying Sanity, Moraug, Rith, Gollum, Frodo | contas no turno (sacrificadas, entraram, atacou) | |
| 6 | tipo/cor/P-R que muda ("in addition", "becomes") | 11 | Afterlife from the Loam, Captivating Vampire, Nim Deathmantle, Bello, Cacophony Unleashed, The Master Transcendent, Enduring Courage, Enduring Vitality, New Blood, Urza Prince of Kroog, Vaultborn Tyrant | animar/mover com `sub`/`tipos`/`tiraTipo`; cópia com exceção | |
| 7 | habilidades na pilha (copiar, travar, ganhar, mirar) | 9 | Weaver of Harmony, Drana and Linvala (×2), Quicksilver Elemental (×2), Tishana's Tidebinder, Deflecting Swat, Runic Armasaur, Professor Hojo | deixar falta (motor não tem habilidade como objeto) | |
| 8 | redução de custo de habilidade / equipar | 9 | Professor Hojo, Voldaren Estate, Otawara, Crown of Gondor, Forge Anew (×2), Visions of Glory, Forensic Gadgeteer, The Ur-Dragon | reduzCusto `deHabil` com índice; `equipar` | |
| 9 | compartilha tipo (criatura/carta/terreno) | 8 | **tipo de criatura: Descendants' Path, Folk Hero, Path of Ancestry, Shared Animosity, Wolf-Skull Shaman**; tipo de carta: Braids, Cemetery Prowler; terreno: Myriad Landscape | filtro `tipoEmComum` (com este/comandante/evento) | aprovado só tipo de criatura (correção 17): filtro `tipoEmComum` (este/comandante/doEvento/filtro); o resto falta |
| 10 | marcadores em jogador / rad | 8 | All Will Be One (×2), Winding Constrictor, Vault 12, Vexing Radgull, Mariposa (×2), Strong | marcador no jogador; conta rad | |

Logo abaixo do top 10: palavras-chave sem vocabulário (~35, quase todas 1 cada; **fundir 4: Gisela, Bruna, Hanweir Garrison, Mishra**; 2 cada: dash, impending, bestow, retrace, cascata, monstruosidade, exercer, Room, nível de Classe, gastar N); comparação na mesa (maior poder/vida/VM) 6; mana com restrição de cor 6; **volta do exílio transformada 3 (Ajani, Ojer Taq, Welcome to… III)**; metade arredonda para cima 2.

Decisão do FARSEER (25/11), correção 17: fundir (op `fundir` + forma `fundir`, faces[0] = a carta fundida: Gisela → Brisela, Mishra → Mishra, Lost to Phyrexia; Bruna e Hanweir Garrison só o lembrete) e volta transformada (fx `transformada` no mover: Ajani, Ojer Taq, Welcome to … III) aprovados. Linhas 5, 6, 7, 8, 10 e o resto ficam falta.

## Blocos 32/33 — deck da Ivora (Felipe testou; 60 cartas fora do banco, 25/11)
60 cartas escritas (Ivora primeiro), 50 casos em banco/testes/bloco32.json e bloco33.json; o deck inteiro (75) agora está no banco.
**Motor (não é esquema, é do adepto A / coordenador):** o motor não dispara `ev: descarta` nem joga `loucura`. No deck da Ivora são 16 cartas que vivem de descarte (Ivora, Inti, Magmakin, Containment Construct, Marauding Mako, Glint-Horn, Surly Badgersaur, Cool but Rude nv2, Bag of Holding, Brallin, Monument to Endurance, Spider-Man, Anje's Ravager e Stensia (loucura)…): no banco estão escritas, na Mesa não disparam.

| # | falta | cartas | proposta | decisão |
|---|---|---|---|---|
| 1 | descartadas no turno / "discarded this way" | Change of Fortune, Misty Knight (no turno); Path of the Pyromancer, Brass's Tunnel-Grinder, Neheb (escritas com `lembrados`) | conta `descartadasNoTurno`; confirmar que `descartar` grava `lembrados` | **sim** (5) |
| 2 | gatilhos que faltam | ciclar (Magmakin), subir de nível de Classe (Cool but Rude nv3; já Caretaker's Talent), desvirar (Key to the City; já Mesmeric Orb), jogar terreno (Shadow of the Goblin) | ev `cicla`, `nivel`, `desvira`, `jogaTerreno` | só `nivel` (3 com Caretaker's Talent e Wizard Class); `desvira` 2, `cicla` 1, `jogaTerreno` 1 = falta |
| 3 | "outro alvo" / "cada outro oponente" | Markov Retribution (another target creature), Kediss (each other opponent); junto com a Chandra's Ignition (`outro`) | alvo `diferenteDe: i`; jogador `outrosOponentes` (≠ doEvento) | **sim** (3) |
| 4 | dar palavra-chave a carta fora do campo | Falkenrath Gorger (loucura = custo de mana dela); Tectonic Reformation foi escrita como est continuo na mão | `kw.custo: "proprio"` | falta (2) |
| 5 | palavras-chave sem vocabulário | fuga (Ox of Agonas), reconfigurar (Lizard Blades, escrito como equipar {2}), preparada (Pompous Battlemage), descer (Brass's Tunnel-Grinder), descobrir por mana gasta (Tecutlan) | deixar falta (1 cada) | falta |
| 6 | o resto 1/0 | Demand Answers (custoAd "A ou B"), Grab the Prize (condição na carta descartada no custo), Bag of Holding ("exiled with this"), Monument to Endurance (modo não escolhido no turno), Markov Enforcer (criatura que recebeu dano deste no turno), Inti (alvo do gatilho reflexo; "até sua próxima etapa final"), Neheb (jogador OU planeswalker), Library of Leng (só descarte por efeito, não custo) | deixar falta | falta |

## Decisões do lote dos blocos 32/33 (FARSEER 25/11)
Regra ≥3 ocorrências (somando os lotes anteriores). Correção 18 do esquema:
- conta `descartadasNoTurno` e `descartar` sempre grava `lembrados` ("discarded this way"): Change of Fortune, Misty Knight, Path of the Pyromancer, Brass's Tunnel-Grinder, Neheb.
- ev `nivel` (gatilho de subir de nível de Classe, `niveis[].fx`): Caretaker's Talent, Wizard Class, Cool but Rude.
- alvo `diferenteDe` + jogador `outrosOponentes`: Chandra's Ignition, Markov Retribution, Kediss.
- Ficam em `falta`: ev `desvira` (2), `cicla` (1), `jogaTerreno` (1), `kw.custo: "proprio"` (2), fuga/reconfigurar/preparada/descer/descobrir por mana, o resto 1/0.
- Motor (adepto A): `ev descarta` + loucura em andamento; depois ler a correção 18.

## Blocos 34/35 — deck do Ultra Magnus/Ultron do Edigar (39 cartas fora do banco, 25/11)
39 cartas escritas (Ultra Magnus primeiro), 39 casos em banco/testes/bloco34.json e bloco35.json; o deck inteiro (80 sem básicos) agora está no banco. Mesa: 200 partidas do deck contra os 3 exemplos, 0 erros.
**Motor (adepto A / coordenador):** filtro `cor: "C"` não casa com incolor (estado.ts:366 procura 'C' em `cores`, que é '' na carta incolor). Pega a Mystic Forge (já no banco), o Ugin, Eye of the Storms (gatilho de mágica incolor e o −11) e serve à Liberator. Proposta: `cor: "C"` = `cores` vazio.
**Living metal** (Ultra Magnus, Arcee, Ratchet) foi escrito sem falta: est `continuo` em `este` com `tipo: ["Creature"]` e `se: {turno: "seu"}`.

| # | falta | cartas | proposta | decisão |
|---|---|---|---|---|
| 1 | More Than Meets the Eye (conjurar já convertida) | Ultra Magnus, Arcee, Ratchet | kw `maisQueOlhos` com `custo`: conjura e entra com a face de trás (como `transformada` no mover) | **sim** (3) |
| 2 | "não pode perder o jogo / oponentes não podem ganhar" | Platinum Angel, Darksteel Angel (+ 1 que já estava como falta) | est `naoPerde` (afeta voce) | **sim** (3) |
| 3 | desenterrar | Salvation Colossus (pagar 8 energia) + Unearth {R} que já estava | kw `desenterrar` com `custo`/`pagar` | falta (2) |
| 4 | tipo de CARTA escolhido / em comum com a exilada | Cloud Key (escrito: artefato), Semblance Anvil (redução toda falta); junto da linha 9 (Braids, Cemetery Prowler) | filtro `tipo: ["escolhido"]` e `tipoEmComum: "lembrada"` | **sim** (4) |
| 5 | o resto 1 cada | infect (Blightsteel), protótipo (Cradle Clearcutter: só a 3/6), tirar N marcadores à escolha como custo (Arcee: escrito 1), mágica que mira o que é seu (Arcee Coupe), gatilho reflexo "when you do" (Ratchet: alvo junto do gatilho) | deixar falta | falta |

## Decisões do lote dos blocos 34/35 (FARSEER 25/11)
Regra ≥3 ocorrências (somando os lotes anteriores). Correção 19 do esquema:
- kw `maisQueOlhos` com `custo` (conjura já convertida): Ultra Magnus, Arcee, Ratchet.
- est `naoPerde` (afeta voce): Platinum Angel, Darksteel Angel + a que já estava.
- filtro `tipo: ["escolhido"]` (tipo de carta) e `tipoEmComum: "lembrada"`: Cloud Key, Semblance Anvil, Braids, Cemetery Prowler.
- Ficam em `falta`: desenterrar (2), infect (1; candidato forte, peso alto no Blightsteel), protótipo, tirar N marcadores como custo, mágica que mira o que é seu, gatilho reflexo "when you do".

## Blocos 36/37 — deck de masmorras da Safana do Edigar (69 cartas fora do banco, 25/11)
69 cartas escritas, 69 casos em banco/testes/bloco36.json e bloco37.json. Deck: no banco 81/81; motor joga 70/81 (travadas: Safana, Acererak, Alora, Demonic Gifts, Escape Tunnel, Fifty Feet of Rope, Imoen, Prosperous Thief, Replicating Ring, Slip Through Space, Withercrown). Atenção: "motor joga" conta só o que está escrito; o que está em `falta` (abaixo) não joga em nenhuma carta.
**Formato das faltas novas:** string em `falta` começando com etiqueta fixa (dá para achar com `grep '\[iniciativa\]' banco/cartas/*.json`), o texto da carta e uma `(proposta: ...)`:
- `[iniciativa]` tomar a iniciativa (proposta fx `{op: tomarIniciativa, quem: voce}`) e "if you have the initiative" (proposta cond `se: {temIniciativa: true}`): Safana, Aarakocra Sneak, Feywild Caretaker (2), Imoen, Passageway Seer (2), Ravenloft Adventurer, Rilsa Rael, Sarevok's Tome (2), Underdark Explorer.
- `[masmorra]` venture into the dungeon (proposta fx `{op: aventurar, quem: voce}`): Acererak, Bar the Gate, Clattering Skeletons, Dungeon Descent, Fates' Reversal, Fifty Feet of Rope, Precipitous Drop, Secret Door, Shortcut Seeker, Yuan-Ti Fang-Blade, Zombie Ogre; Dungeon Delver (salas disparam 2×: proposta est `dobraGatilho` com ev `sala`).
- `[completou]` "if you've completed a dungeon" (proposta cond `se: {completouMasmorra: true}`, com `nome` para Tomb of Annihilation) e gat `completaMasmorra`: Safana, Acererak, Imoen, Precipitous Drop, Ravenloft Adventurer, Rilsa Rael, Sarevok's Tome, Dungeon Crawler (gatilho).
- `[infect]` (proposta kw `infectar`): Blackcleave Goblin, Blighted Agent, Contagious Nim, Core Prowler, Corpse Cur (+ filtro "com infect"), Necropede, Phyrexian Digester, Plague Myr, Plague Stinger — com o Blightsteel são 10.
- Antecedente: `kw escolhaAntecedente` já existia (Safana, Alora, Imoen); os antecedentes (Candlekeep Sage, Dungeon Delver) são `est continuo` em `{tipo Creature, comandante, dono voce}` com `habil`.
**Casos para o A dos pedidos 1–4:** `banco/testes/pedidos-masmorras.json` (28).
**Escrito sem falta:** veneno/toxic/poisonous como `marcador` no jogador `tipoMarc: "veneno"` (toxic = gat dano de combate em jogador → marcador em `doEvento`). Motor: precisa da regra dos 10 venenos (704.5c).

| # | falta | cartas | proposta | decisão |
|---|---|---|---|---|
| 1 | iniciativa | 10 cartas (acima) | fx `tomarIniciativa` + cond `temIniciativa` | ACEITO (coord. casa 25/11): + gat ev `tomaIniciativa` |
| 2 | venture / masmorra | 12 cartas | fx `aventurar`; est `dobraGatilho` ev `sala` | ACEITO: gat ev `sala` (evs do dobraGatilho é livre) |
| 3 | completou masmorra | 8 cartas | cond `completouMasmorra` (+nome), gat `completaMasmorra` | ACEITO: `completouMasmorra: true` ou `{nome}`; gat ev `completaMasmorra` |
| 4 | infect | 9 + Blightsteel | kw `infectar` | ACEITO |
| 5 | o resto 1 cada | Dire Fleet Ravager (um terço da vida), Ashiok (oponentes não procuram), Knowledge Exploitation (prowl; buscar no grimório do oponente), Prosperous Thief (ninjutsu, 2ª ocorrência), Skull Raid (foretell; "fewer discarded"), Voidwing Hybrid (ev prolifera), Fifty Feet of Rope (não desvira sem virar) | deixar falta | ACEITO (fica em falta) |
| 6 | negação do `completouMasmorra {nome}` (reescrita 25/11, casa) | Acererak the Archlich: "When Acererak enters, if you **haven't** completed Tomb of Annihilation, return Acererak to its owner's hand and venture into the dungeon." | `completouMasmorra: {nome: "Tomb of Annihilation", nao: true}` (o `false` já nega o booleano, como `monarca: false` do Court of Grace; o `{nome}` não tem como negar). Hoje: volta e aventura sempre + falta `[completou]` | FEITO (conferido 30/11, adepto-faltas): o motor já lê `{nome, nao: true}` (masmorras.ts) e a carta já usa; sem falta |

**Reescrita das cartas (adepto B, casa 25/11, ramo `casa-masmorras-banco`):** as 31 cartas com etiqueta + Blightsteel usam os campos aceitos; casos em `banco/testes/correcao-masmorras.json`. Convenção usada: `temIniciativa: false` / `completouMasmorra: false` = "não tem"/"não completou" (para o "instead": Safana, Sarevok's Tome, Precipitous Drop). Zombie Ogre "if a creature died this turn" = `se: {palavra: "morbid"}` (a palavra já existia no vocabulário do `conta se`). Corpse Cur: filtro `kw: ["infectar"]` (já existia; sem pedido). Fica falta: só o Acererak (pedido 6) e o Tie Up do Fifty Feet of Rope (item 5).

## Adepto cartas-d (T49 passo 4, 30/11/2026)
| carta | frase do Oracle | proposta | decisão |
|---|---|---|---|
| Bloodletter of Aclazotz | "If an opponent would lose life during your turn, they lose twice that much life instead." | subst `ev: 'perdeVida'` (jog + muda.mult), como o `ganhaVida`. Por ora escrito como subst `dano` jog oponente + turno seu (cobre o dano) e o resto em `falta` | FEITO (adepto-faltas 30/11): subst ev `perdeVida` (jog + se + muda soma/mult) no M.perderVida, vale também para a perda que vem de dano (120.3a; o subst `dano` saiu para não dobrar duas vezes); pagar vida não muda |
| Knight of the Ebon Legion | "if a player lost 4 or more life this turn" | contagem `de:'turno', o:'vidaPerdida'` com `quem:'jogadores'` (você e oponentes, junta maior). Por ora só oponentes + `falta` | FEITO (adepto-faltas 30/11): `quem: 'jogadores'` (soma/maior); e a contagem `vidaPerdida` de turno passou a valer em condição (antes lia null: Knight, Bloodchief e Luminarch Ascension nunca disparavam) |
| Tyvar Kell (emblema) | "Whenever you cast an Elf spell, it gains haste until end of turn" | dar kw à mágica conjurada que vale quando ela vira permanente (`modificar em doEvento` no gat conjura). Por ora em `falta` | FEITO (adepto-faltas 30/11): `modificar` em `doEvento` (a mágica na pilha) só com kw e dura fimDoTurno; o M.mover passa o efeito para a permanente que ela vira |

## Adepto-faltas (T50, 30/11/2026): as 17 cartas com `falta` (ramo `t50-faltas`)
Campos novos no esquema (todos com caso no Vitest, número da CR):
| campo | onde | para quê (carta) |
|---|---|---|
| contagem `quem: 'jogadores'` | conta de turno vidaPerdida/compras | "if a player lost 4 or more life this turn" (Knight of the Ebon Legion) |
| subst ev `perdeVida` | M.perderVida | Bloodletter of Aclazotz |
| alvo `exceto: 'equipada'` | alvoLegal | "any other target" (Pain for All) |
| filtro `anexadoA: 'equipada'` | M.bate | "for each Aura and Equipment attached to it" (Thran Power Suit, Strong Back) |
| est `soEquipar` (reduzCusto deHabil aoMirar) | reducaoAlvo | só as de equipar (Strong Back) |
| filtro `comAnexo: 'equipada'` | M.bate | a criatura equipada pelo Equipamento encantado (Rune of Might/Speed) |
| filtro `combateCom` | M.bate | "blocking or blocked by a Goblin or Orc" (Sting) |
| est modo `ativaComoPressa` | M.enjooAtv | Thousand-Year Elixir |
| fx jogar `qualquerCor` | custoBase | Grenzo, Havoc Raiser |
| fx mana `aoGastar.semPilha` | M.gastaMarcada | Arena of Glory (sem semPilha = gatilho: Path of Ancestry passou a funcionar) |
| est modo `revelaTopo` | M.topoRevelado | Conspicuous Snoop (+ `ganhaAtivadas` com filtro no topo do grimório) |
| custo `exilarDe` zona `campo` | candExi | behold de um Elfo seu (Champions of the Perfect); a exilada no custo fica ligada à permanente (607.2a) |
| kw `tramar` (plot) | pilha.ts | Demonic Ruckus (702.170) |
| fx mover `anexarA` | mover | Storm Herald (303.4f) |
Sem campo novo: Blood Moon (já jogava: só tirada a falta), Tyvar Kell (modificar doEvento com kw na mágica), Acererak (já lia `nao`).
Fica em `falta` (1): Strong Back "Aura spells you cast that target enchanted creature cost {3} less" — o motor novo ainda não conjura Aura que mira objeto (pilha.ts, podeConjurarFace: só Aura de jogador e concessão); depende disso.

## Adepto populares (T65, 01/12/2026): cartas mais jogadas do EDHREC
| carta | frase do Oracle | proposta | decisão |
|---|---|---|---|
| Mana Vault | "This artifact doesn't untap during your untap step." | est modo `naoDesvira` (afeta este/filtro), o permanente do Grim/Basalt Monolith | |
| Mana Drain | "At the beginning of your next main phase" | gat `passo: 'proximaPrincipal'` no gatilhoAtrasado (a 2ª principal do mesmo turno se conjurada na 1ª). Escrito como principal1 do seu próximo turno | |
| Animate Dead | "Enchant creature card in a graveyard … Return enchanted creature card to the battlefield under your control and attach this Aura to it." | op anexar `a: 'anterior'` (a criatura que o mover anterior devolveu); motor: conjurar Aura que encanta carta no cemitério (hoje `auraNaoConjura` em pilha/conjurar.ts) | |
| Gemstone Caverns | "If this card is in your opening hand and you're not the starting player … with a luck counter on it. If you do, exile a card from your hand." | kw `comecaNoCampo` com `naoPrimeiro`, `comMarc {sorte:1}` e custo `exilarDe mao` | |
| Mox Diamond | "If this artifact would enter, you may discard a land card instead … If you don't, put it into its owner's graveyard." | escrito com subst entra `muda.para: cemiterio` + `aMenosQue` descartar terreno (já no esquema); o motor ainda não lê `muda.para` no entra (motor-cobertura) | |
| Sylvan Library | "choose two cards in your hand drawn this turn. For each of those cards, pay 4 life or put the card on top" | filtro `compradaNoTurno` + aMenosQue por carta (repetirCada). Escrito: devolve 2 a menos que pague 8 | |
| Force of Negation | "If that spell is countered this way, exile it instead of putting it into its owner's graveyard." | fx anular `para: 'exilio'` (destino da anulada) | |
| Reality Shift | "Its controller manifests the top card of their library." | op `manifestar` (quem, qtd: topo virado para baixo como 2/2, 701.40) | |
| The Ozolith | "Whenever a creature you control leaves the battlefield, if it had counters on it, put those counters on The Ozolith." | moverMarcador qtd `tudo` com em `doEvento` (LKI do objeto do evento); e `tudo` de objeto no campo (hoje só de quem saiu) | |
| Utopia Sprawl | "Whenever enchanted Forest is tapped for mana, its controller adds an additional one mana of the chosen color." | motor: gat viraParaMana com `prod: 'escolhida'` (a cor escolhida ao entrar da Aura; mana.ts gatManaOk só aceita lista/qualquer/doTerreno) | |
| Spark Double | "except it enters with an additional +1/+1 counter … loyalty counter … and it isn't legendary" | copiarPermanente na entrada com `naoLendaria` e `comMarc` (como a ficha copiaDe já tem naoLendaria) | |
| Shifting Woodland | "This land becomes a copy of target permanent card in your graveyard until end of turn." | copiarPermanente com fonte no cemitério + dura fimDoTurno; e cond delirium (4 tipos no cemitério) | |
| Eiganjo, Seat of the Empire | "target attacking or blocking creature" | filtro `bloqueando: true` (ou `emCombate: true` no filtro de objeto) | |
| Silence | "Your opponents can't cast spells this turn." | motor: efeitoTemporario est naoPodeConjurar com `afeta: 'cadaOponente'` (tempEstOk só aceita 'voce') | |
| Dauthi Voidwalker | "Shadow" / "exile it with a void counter on it" / "Choose an exiled card an opponent owns with a void counter on it" | kw `sombra` (702.28); subst vaiCemiterio com `muda.marcadores` no exílio; filtro de exilada `comMarcador` | |
| Toski, Bearer of Secrets | "This spell can't be countered." | campo de carta `naoAnulavel: true` (a mágica dela) | |
| Cursed Mirror | "become a copy of any creature on the battlefield until end of turn, except it has haste" | copiarPermanente na entrada com `dura: 'fimDoTurno'` e `kw` | |
| Commander's Plate | "has protection from each color that's not in your commander's color identity" | kw protecao `de: 'foraDoComandante'` (cores fora da identidade do comandante) | |
| Redirect Lightning | "target spell or ability with a single target" | filtro `alvoUnico: true` em magicaOuHab | |
| Bolt Bend | "target spell or ability with a single target" | o mesmo `alvoUnico: true` da Redirect Lightning | |
| Crypt Ghast, Blind Obedience | "Extort" | kw `extorsao` (702.101); hoje escrita como gat conjura com `pagando` W/B (a regra, sem atalho) | |
| Veil of Summer | "if an opponent has cast a blue or black spell this turn" / "Spells you control can't be countered this turn" / "hexproof from blue and from black" | motor: conta `de:turno o:magias` com `quem:'oponentes'` e `f` (cor) — o esquema já aceita, o contagem.ts não; efeito temporário `naoAnulavel` para suas mágicas; kw antimagia com `de` (cor) | |
| Necropotence | "Skip your draw step." | est `pularEtapa: 'compra'` (CR 614.1b, substituição) | |
| Wishclaw Talisman | "An opponent gains control of this artifact." | motor: ganharControle com `quem: 'oponente'` (hoje só 'voce') | |
| Laboratory Maniac | "If you would draw a card while your library has no cards in it, you win the game instead." | motor: subst `ev: compra` com `emVez` (hoje só `muda.mult`); escrita com `se` grimório vazio + emVez ganharJogo | |
| Mindbreak Trap | "If an opponent cast three or more spells this turn, you may pay {0}" | o mesmo `conta de:turno o:magias quem:'oponente'` da Veil of Summer (por oponente) para o custoAlternativo | |
| Maze of Ith | "Prevent all combat damage that would be dealt to and dealt by that creature this turn." | op `prevenirDanoCombate` em alvo, nos dois sentidos (hoje só semDanoCombate = o dano que ela causa) | |
| Basalt Monolith (e Mana Vault) | "This artifact doesn't untap during your untap step." | est `naoDesvira` em 'este' (502.3) | |
| Saw in Half | "except their power is half … toughness is half … Round up each time." | token copiaDe com `ptMetadeCima: true` (707.9b) | |
| Return the Favor | "Copy target instant spell, sorcery spell, activated ability, or triggered ability" / "with a single target" | filtro de magicaOuHab só instantânea/feitiço; `alvoUnico` (Bolt Bend) | |
| Darksteel Mutation | "is an Insect artifact creature with base power and toughness 0/1 … loses all other abilities, card types" | motor: est continuo em `equipada` com `pBase`/`rBase` e `tiraTipo` (o esquema aceita; jogo.ts CONT_OK não) | |
| Thespian's Stage | "becomes a copy of target land, except it has this ability" | copiarPermanente com `mantemAtv: true` (hoje só `mantemGat`, desencadeadas) | |
| Tibalt's Trickery | "Choose 1, 2, or 3 at random. Its controller mills … exiles until a nonland card with a different name … may cast it free" | `qtd: {aleatorio: [1,3]}` no moer + cavar `ateAchar` com `nomeDiferenteDe` e jogar grátis pelo controlador da anulada | |
| Opposition Agent | "You control your opponents while they're searching their libraries … they exile each card they find" | est `controlaBuscaOponente` (busca do oponente vai ao exílio e você pode jogar) | |
| Hydroelectric Specimen | "change the target of target instant or sorcery spell with a single target to this creature" | o alvo único já sai com o filtro `soMiraUma: {}` (Imp's Mischief, lote 14); falta trocarAlvos com `para: "este"` | |
| Trouble in Pairs | "If an opponent would begin an extra turn, that player skips that turn instead" | subst `ev: "turnoExtra"` com `jog: "oponente"` e `muda.impedir` | |
| Shizo, Death's Storehouse | "Target legendary creature gains fear until end of turn" | kw `medo` (702.36: só bloqueada por artefato criatura e/ou criatura preta) | |
| Torment of Hailfire | "Repeat the following process X times. Each opponent loses 3 life unless that player sacrifices a nonland permanent of their choice or discards a card." | `repetir: X` (repetir o bloco N vezes) + `aMenosQue` com custo à escolha (`ou: [sacrificar, descartar]`) | |
| Starting Town | "enters tapped unless it's your first, second, or third turn of the game" | MOTOR: contar `{de: 'voce', o: 'turnos'}` (já no esquema; o motor não conta, a carta trava) | |
| Into the Flood Maw | "Gift a tapped Fish" | MOTOR: ler `ofertaPresente` com `tipo: 'peixeVirado'` (hoje só o presente 'carta'; sem isso nunca escolhe o presente) | |
| Curse of Opulence | "Whenever enchanted player is attacked … Each opponent attacking that player does the same" | gat atacaJogador com `atacado: 'encantado'` (hoje `jog` é o atacante) e ficha para `quem: 'doEvento'` atacante | |
| Fact or Fiction | "An opponent separates those cards into two piles. Put one pile into your hand" | op `separarPilhas` (cavar com `separa: 'oponente'`): o oponente divide, você escolhe a pilha (CR 701.21 já tem duasPilhas para permanentes) | |
| Opal Palace | "If you spend this mana to cast your commander, it enters with … additional +1/+1 counters … equal to the number of times it's been cast from the command zone" | mana com `aoGastar` que marca o comandante + contagem de conjurações da zona de comando | |
| Innkeeper's Talent | "Level 3: If you would put one or more counters on a permanent or player, put twice that many" | `niveis[].subst` (hoje o nível só aceita est/gat/atv); e subst marcador em jogador | |
| Archivist of Oghma | "Whenever an opponent searches their library" | gat `ev: 'busca'` com `jog: 'oponente'` (o motor emite no buscar) | |
| Muddle the Mixture | "Transmute {1}{U}{U}" | kw `transmutar` com custo (702.53: descartar, buscar carta de mesmo valor de mana, só como feitiço) | |
| Mockingbird | "enter as a copy of any creature … with mana value less than or equal to the amount of mana spent … except it's a Bird … and it has flying" | MOTOR: subst entra copiarPermanente aceitar `sub` e `kw` (hoje só `tipos`); e `conta de:este o:manaGasta` na entrada | |
| Castle Garenbrig | "Spend this mana only to cast creature spells or activate abilities of creatures" | `so` da mana aceitar habilidade (`soHabDe: filtro`) além de mágica | |
| Lion's Eye Diamond | "Discard your hand, Sacrifice this artifact: Add three mana of any one color" | custo `descartar: 'tudo'` (hoje só inteiro) e mana `umaCor: true` | |
| Kenrith's Transformation, Imprisoned in the Moon | "Enchanted creature loses all abilities and is a green Elk creature with base power and toughness 3/3" / "Enchanted permanent is a colorless land with '{T}: Add {C}'" | MOTOR: o mesmo da Darksteel Mutation (est continuo em `equipada` com tiraTudo, tipo/tiraTipo, pBase/rBase, cores, habil) | |
| Forbidden Orchard | "Whenever you tap this land for mana, target opponent creates a 1/1 colorless Spirit creature token" | MOTOR: gat viraParaMana com fx que não é mana e com alvo (vai à pilha, 605.1b não vale) | |
| Kaya's Ghostform | "When enchanted permanent dies or is put into exile, return that card to the battlefield" | gat `ev: 'sai'` com `para: 'exilio'` (ou `ev: 'exilada'`) para a encantada | |
| The Soul Stone | "Harness The Soul Stone. (Once harnessed, its ∞ ability is active.)" | op `aproveitar` (701.64) + campo `infinito` (habilidades que só valem aproveitada) | |
| Spinerock Knoll | "if an opponent was dealt 7 or more damage this turn" | contagem `{de: 'turno', o: 'dano', quem: 'cadaOponente'}` (máximo entre oponentes) | |
| Ranger-Captain of Eos | "Your opponents can't cast noncreature spells this turn." | MOTOR: a v0.102.0 já aceita o da Silence; falta aceitar `f` (`nao: ['Creature']`) no naoPodeConjurar do efeitoTemporario — ainda trava || feito na v0.104 |
| Nature's Rhythm | "Harmonize {X}{G}{G}{G}{G}" | kw `harmonizar` com custo (702.180: do cemitério, virar criatura reduz pelo poder, depois exila) | |
| Ledger Shredder | "this creature connives" | op `tramar` (701.50: compra 1, descarta 1, marcador +1/+1 se descartou não-terreno) | |
| Forsaken Monument | "Whenever you tap a permanent for {C}, add an additional {C}" | gat viraParaMana com `produziu: ['C']` (filtro pela mana produzida, não pelo terreno) | |
| The Mycosynth Gardens | "This land becomes a copy of target nontoken artifact you control with mana value X" | copiarPermanente em `este` com alvo e `vm: X` (sem dura: permanente) | |
| Heraldic Banner | "Creatures you control of the chosen color get +1/+0" | filtro `cor: 'escolhida'` (a cor escolhida ao entrar, como `sub: ['escolhido']`) | |
| Beseech the Mirror | "Bargain … If this spell was bargained, you may cast the exiled card without paying its mana cost if that spell's mana value is 4 or less" | kw `barganha` (702.166: custo adicional opcional de sacrificar artefato/encantamento/ficha) + cond `conjuradaCom: 'barganha'` | |
| Abrupt Decay | "This spell can't be countered." | campo de carta `naoAnulavel: true` (o mesmo pedido da Toski) | |
| Breach the Multiverse | "For each player, choose a creature or planeswalker card in that player's graveyard. Put those cards onto the battlefield under your control. Then each creature you control becomes a Phyrexian" | repetirCada por jogador com mover `um` do cemitério dele `sobControle: voce`; modificar `sub` +Phyrexian dura sempre | |
| Tainted Pact | "Repeat this process until you put a card into your hand or you exile two cards with the same name" | cavar `ateAchar` com parada por nome repetido e escolha de pegar a cada carta | |
| Throne of Eldraine | "Spend this mana only to cast monocolored spells of that color" / "Spend only mana of the chosen color to activate this ability" | mana `so` com `monocolor: true` + cor escolhida; custo de ativação com `soCor: 'escolhida'` | |
| Delney, Streetwise Lookout | "If a triggered ability of a creature you control with power 2 or less triggers, that ability triggers an additional time" | est `dobraGatilho` com filtro da fonte (hoje só `dobraGatilhoEntrar`) | |
| Vesuva | "You may have this land enter tapped as a copy of any land" | MOTOR: clone na subst de entrar com `virada: true` | |
| Archway of Innovation | "The next spell you cast this turn has improvise" | efeitoTemporario `proximaMagica` com kw `improvisar` | |
| Demonic Consultation | "Choose a card name … reveal cards from the top … until you reveal a card with the chosen name" | escolher `o: 'nome'` + cavar `ateAchar: {nome: 'escolhido'}` com resto no exílio | |
| Desperate Ritual | "Splice onto Arcane {1}{R}" | kw `unir` com custo e `sub` alvo (702.47: soma os efeitos desta à mágica Arcana conjurada) | |
| Approach of the Second Sun | "If this spell was cast from your hand and you've cast another spell named Approach of the Second Sun this game, you win the game" | cond `conjurouNome: {de: 'partida', min: 1}` (outra mágica de mesmo nome conjurada na partida) + `conjuradaCom: 'mao'` | |
| Agadeem's Awakening | "any number of target creature cards that each have a different mana value X or less" | alvos com `vmDiferentes: true` | |
| Mechanized Production | "if you control eight or more artifacts with the same name as one another, you win the game" | cond `mesmoNome: {f, min: 8}` + ganharJogo | |
| Caged Sun | "Creatures you control of the chosen color get +1/+1" / "Whenever a land's ability causes you to add one or more mana of the chosen color, add an additional one" | filtro `cor: 'escolhida'` (Heraldic Banner) + gat viraParaMana com `produziu: 'escolhida'` | |
| Last March of the Ents | "Draw cards equal to the greatest toughness among creatures you control" / "This spell can't be countered" | MOTOR: comprar.qtd com `{conta de: {f}, o: 'resist', junta: 'maior'}`; campo `naoAnulavel` (Toski, Abrupt Decay) | |
| Chain of Vapor | "that permanent's controller may sacrifice a land … they may copy this spell and may choose a new target" | copiarMagica `quem: 'controlador'` com `pagando: {sacrificar: terreno}` | |
| Narset, Parter of Veils | "Each opponent can't draw more than one card each turn." | est `compraMax: 1` em `cadaOponente` (a 1ª compra do turno vale, a partir da 2ª é ignorada) | |
| Necromancy | "it becomes an Aura with 'enchant creature put onto the battlefield with Necromancy' … attach this enchantment to it" / "sacrifices it at the beginning of the next cleanup step" | MOTOR: op anexar de encantamento que vira Aura (o mesmo do Animate Dead); gatilhoAtrasado na limpeza se `conjuradaCom: 'lampejo'` | |
| Arcane Lighthouse | "creatures your opponents control lose hexproof and shroud and can't have hexproof or shroud" | efeitoTemporario est continuo com `tiraKw: ['antimagia','manto']` e `naoGanhaKw` | |
| Combustible Gearhulk | "target opponent may have you draw three cards. If the player doesn't, you mill three cards, then … damage equal to the total mana value" | op `escolher` pelo oponente (`quem: alvoJogador`, `o: 'modo'`) entre dois blocos de fx | |
| Torbran, Thane of Red Fell | "it deals that much damage plus 2 instead" | MOTOR: subst dano com `muda.soma` (hoje só mult/metade/prevenir) | |
| Spellskite | "Change a target of target spell or ability to this creature" | trocarAlvos com `para: 'este'` (o mesmo da Hydroelectric Specimen) | |
| Badgermole Cub | "earthbend 1" | op `dobrarTerra` (terreno alvo seu vira criatura 0/0 com pressa + N marcadores; volta virado ao morrer/ser exilado) | |
| Jace, Wielder of Mysteries | "If you would draw a card while your library has no cards in it, you win the game instead" | MOTOR: o mesmo do Laboratory Maniac (subst compra com emVez ganharJogo) || feito na v0.104 |
| Ram Through | "If the creature you control has trample, excess damage is dealt to that creature's controller instead" | dano com `excessoAoControlador: true` (se a fonte tem atropelar) | |
| The Darkness Crystal | "If a nontoken creature an opponent controls would die, instead exile it and you gain 2 life" / "target creature card exiled with The Darkness Crystal" | MOTOR: subst morre com emVez [exilar, ganharVida] (hoje trava) e o exílio da substituição marcar `exiladaPorEste` | |
| Tezzeret, Cruel Captain | "If it's not a creature, it becomes a 0/0 Robot artifact creature" | animar com `se` (não é criatura) no emblema, com pBase/rBase 0 e sub Robot | |
| Ugin, the Ineffable | "Exile the top card … face down and look at it … When that token leaves the battlefield, put the exiled card into your hand" | exilar topo `faceBaixo` + ficha com gat sai que move a `lembrada` para a mão | |
| Sakashima of a Thousand Faces | "except it has Sakashima's other abilities" | clone na subst com `mantemHabil: true` (o mesmo pedido do Thespian's Stage) | |
| The Reality Chip | "As long as The Reality Chip is attached to a creature, you may play lands and cast spells from the top of your library" | est podeJogar com `se: {anexada: true}` | |
| Not Dead After All | "create a Wicked Role token attached to it" | ficha predefinida `Wicked Role` (Papel; 303.7) com `anexadaA` | |
| Elesh Norn, Mother of Machines | "Permanents entering don't cause abilities of permanents your opponents control to trigger" | est `naoDisparaGatilho` com `evs: ['entra']` e `afeta` as permanentes dos oponentes (Torpor Orb, Hushbringer) | |
| Great Train Heist | "Whenever a creature you control deals combat damage to that player this turn" | gat dano com `jog: 'alvoJogador'` (o jogador alvo da mágica) no efeitoTemporario | |
| Glasspool Mimic, Mirrormade, Clever Impersonator (BUG) | clone copiando permanente com gatilho | MOTOR (bug, não esquema): em gatilhos.ts `mudado = dgat !== ((F.ficha || dadoFace(carta(F.n))).gat || dgat)` dá falso quando a carta original não tem `gat`; o pendente vai sem `g` e `M.gatilhoDe` quebra (`Cannot read properties of undefined (reading '0')`). Usar também `F.clone` (como na linha 287). Repro: deck do lote 37, semente 3 | |
| Plumb the Forbidden | "you may sacrifice one or more creatures. When you do, copy this spell for each creature sacrificed" | custoAd sacrificar `qtd: 'X'` opcional + gat conjura copiarMagica `qtd: {conta de: sacrificadas}` | |
| Nezahal, Primal Tide | "This spell can't be countered." | `naoAnulavel` (Toski, Abrupt Decay, Last March) | |
| Glasspool Mimic | "except it's a Shapeshifter Rogue in addition to its other types" | MOTOR: clone na subst aceitar `sub` (o mesmo da Mockingbird) | |
| Spymaster's Vault | "connives X, where X is the number of creatures that died this turn" | op `tramar` com qtd (Ledger Shredder) + contagem `{de: turno, o: mortes}` | |
| Tekuthal, Inquiry Dominus | "If you would proliferate, proliferate twice instead" / "Remove three counters from among other artifacts, creatures, and planeswalkers you control" | subst `ev: prolifera` com `muda.mult`; custo `tirarMarcadores: {qtd, f}` | |
| Silent Arbiter | "No more than one creature can block each combat." | est `maxBloqueadores` (como maxAtacantes) | |
| Soul Shatter | "a creature or planeswalker with the greatest mana value among creatures and planeswalkers they control" | filtro `maiorVm: true` (como `maiorPoder`) | |
| Sphere Grid | "Unlock Ability — Creatures you control with +1/+1 counters on them have reach and trample" | destrancar (709.5, Rooms) com custo; est que só vale destrancada | |
| The Black Gate | "Choose a player with the most life or tied for most life. Target creature can't be blocked by creatures that player controls" | escolher jogador com `maisVida` + naoPodeSerBloqueada `por: {ctrl: 'escolhido'}` | |
| Homeward Path | "Each player gains control of all creatures they own." | ganharControle `quem: 'dono'` em todas as criaturas | |
| Wan Shi Tong, Librarian | "draw half X cards, rounded down" / "Whenever an opponent searches their library" | qtd `{conta de X, div: 2}`; gat `busca` (Archivist of Oghma) | |
| Millikin | "{T}, Mill a card: Add {C}" | custo `moer: 1` | |
| Ezuri's Predation | "Each of those tokens fights a different one of those creatures" | lutar `com: {todos: f}` pareando `criadas` uma a uma | |
| Steel Hellkite | "Destroy each nonland permanent with mana value X whose controller was dealt combat damage by this creature this turn" | filtro `ctrl: 'feridosPorEste'` (já é jogador) + vm X; `limite: umaPorTurno` na ativada | |
| Siren Stormtamer | "Counter target spell or ability that targets you or a creature you control" | filtro de magicaOuHab `miraUm: {ctrl: voce}` ou jogador você | |
| Amphibian Downpour | "Enchanted creature loses all abilities and is a blue Frog creature with base power and toughness 1/1" | MOTOR: o mesmo da Darksteel Mutation/Kenrith's Transformation | |
| Insatiable Avarice | "Search your library for a card, then shuffle and put that card on top" | buscar `para: 'grimorio'` com `posicao: 1` depois do embaralhar | |
| Vraska, Betrayal's Sting | "Compleated" / "Target creature becomes a Treasure artifact" / "they get a number of poison counters equal to the difference" | kw `completado` (702.150); est continuo vira Treasure (Darksteel); marcador poison `ate: 9` | |
| Electro, Assaulting Battery | "You don't lose unspent red mana as steps and phases end" / "When Electro leaves the battlefield, you may pay {X}" | est `manaNaoEsvai: ['R']`; gat sai com `pagando: {mana: {x:1}}` + reflexo | |
| Secret Tunnel | "Two target creatures you control that share a creature type can't be blocked this turn" | alvos 2 com `tipoEmComum: true` | |
| Chromatic Orrery | "Draw a card for each color among permanents you control" | MOTOR: comprar.qtd com `{conta de: {f}, o: 'cores'}` | |
| Wheel of Misfortune | "Each player secretly chooses a number … Each player who didn't choose the lowest number discards their hand, then draws seven cards" | MOTOR: descartar `qtd: 'tudo'` com `quem: 'cadaJogador'`; op `escolherNumero` secreto por jogador | |
| Light Up the Stage | "Spectacle {R}" | kw `espetaculo` com custo (702.137: custo alternativo se um oponente perdeu vida no turno) | |
| Coveted Jewel | "Whenever one or more creatures an opponent controls attack you and aren't blocked, that player draws three cards and gains control of this artifact" | gat `naoBloqueada` agrupado do atacante + ganharControle `quem: doEvento` | |
| Scourge of the Throne | "Dethrone" / "attacks for the first time each turn, if it's attacking the player with the most life … additional combat phase" | kw `destronar` (702.105); gat ataca com `primeiraNoTurno` e `se: {atacadoMaisVida}` | |
| Full Throttle | "At the beginning of each combat this turn, untap all creatures that attacked this turn" | efeitoTemporario gat inicioCombate com desvirar `{atacouNoTurno: true}` | |
| Defense of the Heart | "if an opponent controls three or more creatures" | cond `existe` com `porJogador: 'oponente'` (algum oponente sozinho) | |
| Flare of Malice | "a creature or planeswalker with the greatest mana value" | filtro `maiorVm` (o mesmo da Soul Shatter) | |
| Wandering Archaic | Explore the Vastlands: "Each player looks at the top five cards … may reveal a land card and/or an instant or sorcery card … Each player gains 3 life" | cavar `quem: cadaJogador` com `umDeCada` [terreno, instantânea/feitiço] na face de aventura | |
| Teferi, Time Raveler | "Each opponent can cast spells only any time they could cast a sorcery." | est `soComoFeitico` em `cadaOponente` | |
| Finale of Revelation | "If X is 10 or more, instead shuffle your graveyard into your library, draw X cards, untap up to five lands, and you have no maximum hand size" | já dá com `se` X≥10 em cada fx + efeitoTemporario maoMax `dura: sempre` — falta só o `senao` (cond 'instead') | |
| Ad Nauseam | "You may repeat this process any number of times" | op `repetir` com `talvez` (o mesmo pedido da Torment of Hailfire) | |
| Cleric Class (BUG) | Classe com gatilho só nos níveis | MOTOR (bug): em gatilhos.ts `mudado = dgat !== ((base).gat || dgat)` dá falso quando a carta não tem `gat` no topo e o nível 2/3 acrescenta gatilhos; o pendente vai sem `g` e `M.gatilhoDe` quebra (`reading '1'`). Repro: deck do lote 47 com Ramos (sementes 7, 10, 13). Trocar o `|| dgat` por `|| []` resolve os dois casos (clone e Classe) | |
| Electrodominance | "You may cast a spell with mana value X or less from your hand without paying its mana cost" | MOTOR: op jogar com `em: {um: filtro na mão}` e `gratis` | |
| Carpet of Flowers | "At the beginning of each of your main phases, if you haven't added mana with this ability this turn" | gat fase `passo: ['principal1','principal2']` com `limite: umaPorTurno` contando só quando adicionou | |
| Halimar Depths | "look at the top three cards of your library, then put them back in any order" | op `reordenarTopo` (videncia sem fundo) | |
| Deflecting Palm | "The next time a source of your choice would deal damage to you this turn, prevent that damage … deals that much damage to that source's controller" | escolher fonte + subst dano `vezes: 1` com `depois` dano ao controlador | |
| Shiny Impetus | "Enchanted creature … is goaded" | est continuo `incitada: true` em `equipada` | |
| Embercleave | "When Embercleave enters, attach it to target creature you control" | MOTOR: op anexar de Equipamento ao entrar (o mesmo do Animate Dead/Necromancy) | |
| Shalai, Voice of Plenty | "You … have hexproof" | est `protecaoJogador` com kw antimagia em `voce` | |
| Kambal, Profiteering Mayor | "for each of them, create a tapped token that's a copy of it" | ficha `copiaDe: 'doEvento'` por objeto do grupo, `virada`, `limite: umaPorTurno` | |
| Avatar's Wrath | "airbend all other creatures" / "your opponents can't cast spells from anywhere other than their hands" | op `dobrarAr` (exila; o dono pode conjurar por {2}); efeitoTemporario naoPodeConjurar com `f.zona` fora da mão (Drannith) | |
| Exploration Broodship | "you may cast a permanent spell from your graveyard by sacrificing a land in addition to paying its other costs" | est podeJogar com `custoAd` (custo adicional ao conjurar daquela zona) | |
| Echoes of Eternity | "If a triggered ability of a colorless spell you control … triggers an additional time" | est dobraGatilho com `afeta` que inclua mágicas na pilha (`zona: ['campo','pilha']`) | |
| Deep Analysis | "Flashback—{1}{U}, Pay 3 life" | kw flashback com `pagar` (custo que não é mana, como no resguardo) | |
| Invasion of Ikoria | Cerco (Siege): oponente protege, derrotada → exilar e conjurar transformada; Zilortha "as though it weren't blocked" | MOTOR: batalha Siege; est `danoComoNaoBloqueada` | |
| Caduceus, Staff of Hermes | "Prevent all damage that would be dealt to this creature" concedido com condição | est continuo com subst concedida (prevenir) | |

- **T65 motor (ramo t65-motor, 03/12) — FEITO:** conta `resist` junta `maior` (Abzan Monument, Huatli); conta `{de:{alvo:N}, o:'mao'}` (Tibalt −4); modificar com est naoPodeAtacar/naoPodeBloquear e dura proximoTurnoSeu + est continuo de 'este' com pBase/rBase (Grand Master of Flowers); conta `de este o coresPagas` (convergir: Together as One, Painful Truths); conta `de sacrificadas o resist` (Starlit Sanctum, Momentous Fall); tirarMarcador `qtd: 0` vale 0 (Mana Batteries); **Cerco** (campo `def` no esquema, protetor, atacar batalha, ABE 704.5v/w, derrota → exila e conjura transformada: 20 Invasions sem outra falta); marcador de lealdade do banco (`loyalty`) = o do motor (antes o motor usava `lealdade` e as 20 cartas com marcador `loyalty` não liam a lealdade).
- T65 lote 174: Rulebreaker, mana que cria Gremlin ao gastar em Aura e Auras presas a você passam a oponente (The Unluckiest Planeswalker); Standard Procedure fora do Commander; planeswalker 'pode ser seu comandante' (Greensleeves)
- T65 lote 173: lealdade −X (Dyfed); tirarMarcador 'qualquer número' com qtd 0: o motor (pilha.ts, mn = qtd || 1) exige pelo menos 1, então a Mana Battery sem marcador não dá a mana base; entrar sacrificando uma Floresta (Heart of Yavimaya); bloquear uma criatura adicional (Foriysian Totem); manutenção cumulativa e troca da mana dos terrenos básicos (Naked Singularity)
- T65 lote 172: contagem 'oponentes que você atacou neste turno' para mana (Battlefront, The Beacon of Kahless)
- T65 lote 171: ficha com 'sacrifique outra criatura; se não puder, 7 de dano' (Lord of the Pit, Thomil −5); gatilho 'ataca junto com outra ficha' (Valor's Reach Tag Team); pôr cartas da mão no campo viradas para baixo como 5/5 (Tezzeret, Cruel Machinist −7)
- T65 lote 170: revelar o topo e comprar se for terreno ou dupla face (Invasion of Pyrulea); conceder kw a 'permanentes transformadas' (Gargantuan Slabhorn); pular o próximo turno (Chronatog Totem); ganhar controle de todas as criaturas até o fim do turno (Rowan −9); sair de fase até o fim do seu próximo turno (Teferi, Timeless Voyager −8)
- T65 lote 169: dano de combate como se não bloqueada (Garruk, Savage Herald −7); conceder habilidade ativada de ganhar controle a um subtipo (Sorin, Vampire Lord −8); 'pode escolher não desvirar' (Icatian Store)
- T65 lote 168: fx/est 'perde todas as habilidades' (semHabil no modificar: Primordial Plasm); prevenir o dano de uma fonte à escolha (Prahv); gatilho 'morre uma criatura ferida pela equipada neste turno' (Unscythe); 'pode escolher não desvirar' (Hollow Trees)
- T65 lote 167: modificar com dura proximoTurnoSeu (naoPodeAtacar/naoPodeBloquear até o seu próximo turno) e est continuo que vira criatura 7/7 com pBase/rBase pela lealdade (Grand Master of Flowers); contagem do turno 'permanente foi do campo ao cemitério' (Ashen Reaper)
- T65 lote 165: MOTOR: **mão do jogador alvo** como quantidade (`conta {de:{alvo:N}, o:'mao'}`; Tibalt, the Fiend-Blooded −4). ESQUEMA: **Cerco** (Invasion of Moag), **sacrificar todos os seus terrenos como custo** (Tomb of Urami).
- T65 lote 164: ESQUEMA: **desencadeada reflexa** "when you do" com alvo próprio (Novel Nunchaku).
- T65 lote 163: ESQUEMA: **qualquer grimório** na condição (Shelldock Isle), **rolar dado** (Bag of Tricks), **mana por marcadores removidos** (Bottomless Vault), **prevenir dano a si** no turno (Gideon, Martial Paragon).
- T65 lote 162: MOTOR: **resist junta maior** (Abzan Monument: resistência da ficha = maior resistência entre suas criaturas). ESQUEMA: **Cerco** (Invasion of Belenon), **Beam me up** (Federation Resupply).
- T65 lote 161: ESQUEMA: **alvos todos do mesmo cemitério** (Pestilent Cauldron), **mágica que se exila ao resolver** (Restorative Burst), **recrutar** (Great Gilded Boat: ficha se o descartado não for terreno).
- T65 lote 160: MOTOR: **`conta de este o coresPagas` como qtd** (Together as One, Painful Truths). ESQUEMA: **marcador de escudo ao usar mentor** (Aegis of the Legion), **'perde o jogo' dado às criaturas** (Vraska −10).
- T65 lote 159: ESQUEMA: **animar dando habilidade ativada** (Spawning Pool: '{B}: Regenerate this creature' até o fim do turno).
- T65 lote 158: ESQUEMA: **condição sobre a cor do card descartado** (Chandra Ablaze +1), **ativar só uma vez** (Haunted Screen; igual ao Exhaust do lote 154).
- T65 lote 157: ESQUEMA: **substituir pagar vida por exilar do topo** (Ashiok), **buscar no grimório e/ou cemitério** (Raven Clan War-Axe), **ataque obrigatório no próximo turno do jogador alvo** (Rowan +2).
- T65 lote 156: ESQUEMA: **lealdade −X** (Chandra Nalaar), **filtro multicolorida / exatamente duas cores** (Infinite Guideline Station, Invasion of Ravnica; já pedido no lote 151).
- T65 lote 155: ESQUEMA: **prevenir todo o dano a este neste turno** (Gideon, Champion of Justice 0), **'se você sacrificou' no sacrificar de cadaJogador** (Garruk −2), **contar oponentes que não descartaram 2 não-terreno** (Garruk −3).
- T65 lote 154: ESQUEMA: **mana restrita a ativar habilidades** (Boommobile), **Exhaust: ativar só uma vez** (Boommobile), **escolha vilã** (Damocles Base), **copiar a próxima instantânea/feitiço do turno** (Ether), **pular o próximo turno** (Magosi).
- T65 lote 51: kw **medo** (fear, 702.36) — Cover of Darkness dá medo ao tipo escolhido. Filtro **"mira uma permanente sua"** para mágica na pilha — Rebuff the Wicked. **maisFicha com qtd = quantas fichas o evento cria** — Chatterfang ("plus that many").
- T65 lote 52: kw proteção **de multicoloridas** — Stonecoil Serpent. Gatilho "sai do campo" com **os marcadores que ela tinha** (LKI) para pôr em alvo — Resourceful Defense.
- T65 lote 53: filtro **multicolorida** (mágica/permanente) — Null Elemental Blast (o mesmo do lote 52). **subst no nível da Classe** — Artist's Talent nível 3 (+2 de dano não-combate; o mesmo do Innkeeper's Talent e do `muda.soma` do Torbran). **dobrarTerra** (earthbend) — Ba Sing Se (mesmo pedido da Badgermole Cub).
- T65 lote 54: **lealdade −X** (custo de lealdade variável) — Ugin, the Spirit Dragon. Clone **"exceto o nome"** e kw **caos** (mayhem: conjurar do cemitério se descartada no turno) — Chameleon, Master of Disguise. MOTOR: `se` com `{conta de voce o cemiterio}` não passa no `seOk` (Stitch Together escrita com `{de: {f: dono voce zona cemiterio}, o: quantos}`).
- T65 lote 55: **feitiço lendário** (só conjura com criatura ou planeswalker lendário) — Urza's Ruinous Blast. **moer N e pegar entre as moídas** (hoje escrito como cavar com resto no cemitério, sem gatilho de moer) — Smuggler's Surprise.
- T65 lote 56: **custo descartar com vm X** que fixa o vm da mágica anulada — Kozilek, the Great Distortion. Filtro **vm par** — Void Winnower. Contagem **cemitério do controlador do alvo** — Drown in the Loch. MOTOR: efeitoTemporario `naoPodeConjurar afeta alvoJogador` e `naoPodeAtacar` geral (Orim's Chant); contagem `{de: cada, o: grimorio}` no repetirCada de jogadores (Maddening Cacophony).
- T65 lote 57: filtro **vm total** de várias cartas escolhidas — Lively Dirge. **Empenho (strive)** com qualquer número de alvos — Call the Coppercoats. Filtro **mesmo nome da carta exilada por esta** e mana **de um tipo que o terreno produziu** — Extraplanar Lens. MOTOR: `exilar` com `comEste` trava (o `mover para exilio comEste` passa).
- T65 lote 58: **destruídas não-ficha** no `resultado` — Blood Money. **Senão** do cavar ("if you don't, put a card into your hand") — Planar Genesis. **Nomes diferentes** ao mover do cemitério (o `nomesDiferentes` só vale para buscar) — Eerie Ultimatum. MOTOR: `buscar qtd: 'tudo'` trava (`{ate: 'qualquer'}` passa).
- T65 lote 59: contagem **criaturas que morreram no turno** — Barad-dûr. Ficha cópia **"artefato além dos outros tipos"** — Molten Duplication. Saga III **exilar e voltar transformada** — Fable of the Mirror-Breaker. MOTOR: `buscar` não aceita `para exilio` com `comEste`/`faceBaixo` (Praetor's Grasp).
- T65 lote 60: contagem **soma de vm das mágicas conjuradas no turno** — Call Forth the Tempest. **Tesouros pela diferença do vm descoberto** — Hit the Mother Lode. **Lealdade −X** de novo — Tezzeret the Seeker. MOTOR: `{conta de este o coresPagas}` (converge) não existe no motor novo — Painful Truths trava.
- T65 lote 61: **bloquear criatura a mais** — Brave the Sands. **Máximo de atacantes num planeswalker** — The Eternal Wanderer. Gatilho atrasado **na etapa final do dono** (deQuem 'dono') — The Eternal Wanderer +1. **Lampejo se mira comandante** — Timely Ward.
- T65 lote 62: kw **tóxico N** e palavra **corrompido** — White Sun's Twilight, Skrelv's Hive. Filtro **atacando ou bloqueando** — Razorgrass Ambush. **Substituição de mana** (dobrar a mana produzida) — Mana Reflection. MOTOR: Aura que vira a permanente em terreno (Song of the Dryads) trava como a Darksteel Mutation.
- T65 lote 63: efeito que **deixa preparada** (só há a kw entraPreparada; M.preparar já existe no motor) — Grave Researcher. **Aura volta presa** na etapa final — Gift of Immortality. Filtro **Aura presa a criatura** — Sage's Reverie. **Mana do dano excedente** da luta e mana vermelha que não some — The Last Agni Kai. MOTOR: `efeitoTemporario` com est `naoPerdeJogo` (dura fimDoTurno) trava — Angel's Grace (falta um case no tempEstOk; M.naoPerde já lê o jogador).
- T65 lote 64: MOTOR: `efeitoTemporario` com est `podeJogar` (de cemitério, `exilaAoSair`) trava — Walk-In Closet // Forgotten Cellar; e substituição "carta que iria ao cemitério de qualquer lugar neste turno vai ao exílio" (não há subst temporária geral). **Sobrecarga com efeito por objeto** ("for each creature exiled this way") — Winds of Abandon. **custoAlternativo de qualquer zona** (As Foretold: só a mão escrita). `naoPodeConjurar` para `cadaJogador` com `limite` por turno (Deafening Silence): conferir se M.naoConjura lê.
- T65 lote 65: MOTOR: est contínuo que **afeta a criatura encantada** (vira 1/1 Citizen, perde habilidades) trava — Witness Protection. **Compra a mais se a sacrificada era lendária** — Nasty End (ficou compra 2).
- T65 lote 66: **Turno extra para outro jogador** (alvo) — Time Warp. **Revelar até achar permanente que divide um tipo** com a destruída — Wild Magic Surge. Modos de comando que **miram jogador** — Kozilek's Command. **earthbend N** (terreno vira criatura 0/0 com pressa e marcadores) — Earthbender Ascension. Conferir no motor: `historico` no filtro do podeJogar do topo (Crystal Skull) e `max` X nos alvos (Kozilek's Command).
- T65 lote 67: MOTOR: `modificar` com `est` (naoPodeBloquear) e `dura` enquantoNoCampo trava (só fimDoTurno) — There and Back Again. **custoAlternativo de mão ou topo** — One with the Multiverse. **Gatilho por nível da Classe** e filtro **mágica paga com mana de Tesouro** — Alchemist's Talent.
- T65 lote 68: **filtro de mágica que mira você** ("that targets you") — Dawn Charm. **Freerunning** (custo alternativo depois de dano de combate com Assassino/comandante) — Overpowering Attack. **Jogadores não perdem vida nem o jogo neste turno** (efeitoTemporario naoPerdeJogo/vidaNaoMuda trava) — Everybody Lives!.
- T65 lote 69: MOTOR: **`naoPodeConjurar` com filtro para todos os jogadores** (hoje só `voce` sem filtro ou `cadaOponente`) — Single Combat. **Airbend** (exila; o dono pode conjurar por {2}) — Airbender Ascension (e Avatar's Wrath).
- T65 lote 70: MOTOR: **Aura com P/R base** (`pBase`/`rBase` em est `afeta equipada`) — Super State. **Emblema que dá habilidade de mana** (efeitoTemporario contínuo com `habil`) — Liliana of the Dark Realms. ESQUEMA: **shadow** (kw) — Minas Morgul; **cavar até a soma dos vm chegar a N** — Improvisation Capstone; **Paradigm** — Improvisation Capstone; **"can't be countered"** na carta — Rise of the Eldrazi.
- T65 lote 71: MOTOR: **`animar` até o seu próximo turno** (dura proximoTurnoSeu) — Karn, the Great Creator. **aumentaCusto sem aoMirar** (taxa para mágica do oponente por tipo; o motor só lê aoMirar) — Aura of Silence. ESQUEMA: **dobrar marcadores** (de uma permanente e do jogador) — Aetheric Amplifier; **carta de fora do jogo** (wish) — Karn, the Great Creator; ~~escolher criatura sem mirar — Final Showdown~~ (já existe: `em:{um:…}`).
- T65 lote 72: ESQUEMA: **cópia que muda de tipo** ("except it's a Vehicle artifact with crew 3 and loses all other card types") — Imposter Mech.
- T65 lote 73: MOTOR: **efeitoTemporario contínuo com `afeta {alvo:0}` e P/R base** (vira Alce 3/3 sem habilidades) — Oko, Thief of Crowns. ESQUEMA: **trocar controle** entre duas permanentes ("Exchange control") — Oko; **desanexar como custo** e **conjurar do grimório** — Sunforger; **"put into your graveyard this way"** (só as destruídas por esta) — Starfall Invocation.
- T65 lote 74: ESQUEMA: **recompra (buyback)** com custo — Constant Mists; **manter criaturas até soma de poder N e sacrificar o resto** — Slaughter the Strong; **filtro "mágica/habilidade que mira permanente sua"** — Not of This World; **alvo "habilidade que você controla"** — Virtue of Knowledge; **filtro que pega carta e ficha** no vaiCemiterio — Rest in Peace; **dano ao jogador do evento** (quem vira o terreno) — Manabarbs; **entra com marcadores extras** em mover/cavar — Turntimber Symbiosis.
- T65 lote 75: MOTOR: **exilar uma carta aleatória do cemitério "com esta"** e conjurar cópias de graça das exiladas — Arcane Bombardment. ESQUEMA: **custo de energia X** — Chthonian Nightmare; **gatilho atrasado "quando esta criatura morrer neste turno"** — Together Forever; **é criatura fora do campo** e **repetir enquanto moer Inseto** — Grist, the Hunger Tide.
- T65 lote 76: MOTOR: **`perderVida` com `aMenosQue` de cada oponente (quem cadaAtual descarta)** — Professor Onyx. ESQUEMA: **modal que com chute escolhe quantos quiser** — Inscription of Abundance; **cara ou coroa** (ganhar controle da mágica) — Invert Polarity.
- T65 lote 77: MOTOR: **subst de entrada com `virada` e `marcadores` juntos** (Llanowar Reborn, escrito em duas subst); **efeitoTemporario contínuo em mágica na pilha** (emblema de tempestade do Ral, Crackling Wit). ESQUEMA: **escolher o tipo de marcador de uma permanente** — Ichormoon Gauntlet; **uma mágica de cada tipo de carta** — Aminatou's Augury.
- T65 lote 78: ESQUEMA: **votação (Council's dilemma)** — Expropriate; **resultado de dado em faixas (d20: 1–9/10–19/20)** — Wand of Wonder; **recompra (buyback)** — Reiterate; **contar criaturas mortas no turno** — Emeritus of Woe; **"se conjurada da mão"** — Transpose.
- T65 lote 79: ESQUEMA: **X mínimo de habilidade ativada ("X can't be 0")** — Lair of the Hydra. MOTOR (já anotado): `perderVida.aMenosQue` com cadaAtual fora de repetirCada (Professor Onyx; Court of Ambition escrito por dentro do repetirCada).
- T65 lote 80: MOTOR: `efeitoTemporario` com `est` `naoGanhaVida` (Roiling Vortex: {R}: oponentes não ganham vida neste turno); `ganharVida.qtd` com `conta de:"sacrificadas" o:"resist"` (Momentous Fall; o comprar com `o:"poder"` passa).
- T65 lote 81: MOTOR: `animar` com duração "até o seu próximo turno" (Wrenn and Realmbreaker +1); gatilho atrasado no final com condição "se ainda estiverem exiladas" (Mnemonic Betrayal). ESQUEMA: **mágica que se exila ao resolver** (Temporal Mastery, Mnemonic Betrayal; já pedido em Perch Protection); **contagem feita ao conjurar** (Lifestream's Blessing: "as you cast this spell"); **repetir quantas vezes quiser pagando vida** (Lim-Dûl's Vault).
- T65 lote 82: ESQUEMA: **`subst dano` `muda.soma` com contagem** (marcadores fire de Fated Firepower); **filtro `atacando: 'voce'`** ("whenever an opponent attacks you", Cunning Rhetoric); **gatilho atrasado que acaba no fim do turno** ("when you cast your next instant or sorcery spell this turn", Twinferno); **copiarPermanente "exceto que tem …"** (Estrid's Invocation). MOTOR: `subst dano soma` (Torbran e Fated Firepower travam no motor-cobertura); `jogar.qualquerCor` (Cunning Rhetoric).
- T65 lote 83: ESQUEMA: **filtro 'compartilha uma cor com' uma lendária sua** (Ringsight); **copiarPermanente com alvo e duração fimDoTurno** (Saheeli, Sublime Artificer −2); **sacrificar com `exceto` escolhido por você, não por cada jogador** (Tragic Arrogance); aproveitar/∞ (The Mind Stone, já anotado na Soul Stone). MOTOR: `repetirCada` cadaOponente com moer `conta de:"cada" o:"mao"` (Folio of Fancies; igual Maddening Cacophony).
- T65 lote 84: ESQUEMA: **alvo 'qualquer número de jogadores'** para moer (Court of Cunning). MOTOR: `escolher o:"numero"` + filtro `poder.min` com `conta de:"escolhido"` (Expel the Interlopers).
- T65 lote 85: MOTOR: **op dobrarTerra** (Earthbend X, The Legend of Kyoshi; mesmo pedido da Badgermole Cub/Ba Sing Se). ESQUEMA: **mana X de uma cor só** (Avatar Kyoshi) e **gatilho de mana gasta numa mágica vermelha → copiar** (Pyromancer's Goggles).
- T65 lote 86: ESQUEMA: **Entwine** (modal com os dois modos pagando extra, Savage Beating), **restrição de conjurar só no combate do seu turno**, **dado d20 com faixas de resultado** (Wyll's Reversal), **condição sobre X** (Finale of Glory: X ≥ 10), **mana em combinação de cores** (Manamorphose), **lista fechada para escolher tipo** (Eclipsed Realms).
- T65 lote 87: ESQUEMA: **feitiço lendário** (só conjura com criatura/planeswalker lendário), **Paradigm** (de novo, Decorum Dissertation), **exilar em vez de morrer o que levou dano desta** (Spikefield Hazard), **copiarPermanente com exceção de tipo** (Machine God's Effigy: vira artefato não criatura), **redirecionar atacante** (Misleading Signpost), **filtro 'entrou neste turno'** (Oakhollow Village).
- T65 lote 88: ESQUEMA: **mana de qualquer tipo para conjurar as cartas exiladas** (Bloodsoaked Insight), **filtro por subtipo na carta-alvo** (Mudflat Village: Bat/Lizard/Rat/Squirrel), **criaturas conjuradas neste turno não podem ser anuladas** (Domri, Anarch of Bolas +1), **condição 'vida ≥ inicial + 15'** (Ajani, Strength of the Pride, habilidade 0).
- T65 lote 89: ESQUEMA: **mover 'até N' sem alvo** (Worldsoul's Rage: até X terrenos da mão/cemitério), **mobilizar com N variável** (Infantry Shield: X = poder da equipada), **filtro 'não Aura'** + **vira 4/4 com X ≥ 6** (Dance of the Manse). MOTOR: **`modificar.habil`** com gatilho (Strength of Will: dano recebido → marcadores).
- T65 lote 90: ESQUEMA: **escalate com custo que não é mana** (Collective Effort: virar criatura sua desvirada), **op incubar** (Sunfall: Incubate X = criaturas exiladas), **waterbend** (Spirit Water Revival: virar artefatos/criaturas para pagar o custo a mais), **olhar o topo do grimório de outro jogador e decidir** (Jace, the Mind Sculptor +2).
- T65 lote 91: ESQUEMA: **substituição de dano com 'quem' = alvo** e **prevenir só os próximos N** (Eiganjo Castle), **meld** (Hanweir Battlements). MOTOR: **`animar.habil`** com est naoPodeSerBloqueada (Creeping Tar Pit).
- T65 lote 92: ESQUEMA: **Exhaust** (ativada só uma vez por jogo; Riverchurn Monument), **lealdade −X** de novo (Chandra, Awakened Inferno; pedido desde o lote 54), **mágica não pode ser anulada** (Chandra), **'se fosse morrer neste turno, exila'** (Chandra −X), **oponente escolhe um permanente dele** (Teferi, Temporal Pilgrim −12). MOTOR: `moer.qtd` com `{conta: {de: {alvo:0}, o: cemiterio}}` (Riverchurn).
- T65 lote 93: ESQUEMA: **cada jogador escolhe uma cor** (Selective Obliteration), **custo adicional de revelar carta da mão + comparar poder** (Titan's Presence), **lealdade duas vezes por turno** (Oath of Teferi), **waterbend** de novo (Waterbender Ascension), **'e' em cond** (Lunar Convocation: ganhou E perdeu vida; escrito com o 2º se no fx). Exhaust por alvo com a conta do próprio alvo (Riverchurn Monument).
- T65 lote 94: ESQUEMA: **mover com destino conforme o tipo da carta sorteada** (Deadbridge Chant: criatura vai ao campo, senão à mão; escrito passando pela mão).
- T65 lote 95: ESQUEMA: **presente de Tesouro** e **condição 'se o presente foi prometido' no fx** (Bilbo's Gambit), **Paradigm** de novo (Restoration Seminar), **Cerco** de novo (Invasion of Zendikar; a face Awakened Skyclave é terreno além dos outros tipos). MOTOR: `modificar` com `subst` (prevenir o dano que o alvo causa: Kor Haven escrito com semDanoCombate).
- T65 lote 96: ESQUEMA: **'segunda carta comprada no turno'** no ev compra (Thopter Fabricator), **reduzCusto só para a primeira mágica de um tipo no turno** (Shadow in the Warp), **Paradigm** de novo (Echocasting Symposium).
- T65 lote 97: ESQUEMA: **ficha que tripula como se tivesse poder maior** (Shorikai: Pilot +2), **completado** (lealdade menor por {P} pago com vida; Nissa, Ascended Animist, como a Vraska do lote 41), **paridade de vm no filtro** e **adamante de mana incolor** (Desecrate Reality).
- T65 lote 98: ESQUEMA: **filtro 'mesmo nome do alvo'** (Maelstrom Pulse: destrói também os outros com o mesmo nome), **lealdade em velocidade de instantâneo no turno de qualquer jogador** (emblema do Teferi, Temporal Archmage −10), **tornar artefato fora do campo** (mágicas na pilha e cards fora do campo, Encroaching Mycosynth).
- T65 lote 108: ESQUEMA: **restrição de ataque 'só o oponente mais próximo à esquerda/direita'** (Teyo −2), **alvos de qualquer controlador com efeito conforme o controlador** (Teferi, Who Slows the Sunset +1: desvira os seus, vira os outros), **desvirar na etapa de desvirar do oponente** (emblema do Teferi −7), **condição 'defensor tem mais terrenos que você'** (Aerial Surveyor), **kw dada até o seu próximo turno conforme tipo controlado** (Doors of Durin). MOTOR: **desvio de entrada com `aMenosQue` sacrificar** (Lake of the Dead: entra só se sacrificar um Pântano).
- T65 lote 109: ESQUEMA: **proliferar N vezes** (Expansion Algorithm: `proliferar` sem `qtd`), **magia paga com a mana deste faz outra permanente virar cópia dela** (The Myriad Pools).
- T65 lote 110: ESQUEMA: **lealdade −X** (Jace, the Perfected Mind; já pedido com o Ugin), **compleated** (entra com 2 de lealdade a menos se pagou vida), **condição 'primeira mágica do turno'** para dar habilidade (Maelstrom Nexus), **exílio até o encantamento alvo sair** (Calix −3), **mana em qualquer combinação de duas cores** (Xenagos +1), **oponente escolhe entre as reveladas** e **marcador de prata no exílio** (Karn, Scion of Urza), **escolha do marcador de habilidade** (Elspeth Resplendent +1). MOTOR: **contagem `lembradas` o poder** e **condição sobre o tipo da sacrificada** (Minsc & Boo −2).
- T65 lote 111: ESQUEMA: **filtro monocolorida** (Sultai Charm), **filtro 'causou dano a você neste turno'** (Spear of Heliod), **lealdade como instantânea no turno em que entrou** (The Wandering Emperor), **'não bloqueia nem é bloqueada por não-X'** (ficha do Realm of Koh), **pagar qualquer quantidade de mana como X do efeito** e **emblema com habilidade ativada** (Karn, Living Legacy), **sacrificar a menos que devolva** (Karoo).
- T65 lote 112: ESQUEMA: **lealdade −X** e **lealdade inicial por conjurações da zona de comando** (Jeska, Thrice Reborn), **planeswalker que vira criatura no seu turno** (Kaito, Bane of Nightmares), **contar oponentes que perderam vida no turno** (Kaito), **custo de equipar que não é mana (descartar)** (Pact Weapon), **tirar marcador como custo de habilidade de mana** e **entra com marcadores além de virado** (Sandstone Needle), **pagar qualquer quantidade de {E}** (Aether Refinery). MOTOR (BONESINGER): **modificar/perderVida com {conta:{de:'lembradas',o:'vm'}}** e **comprar.revelar** (Pact Weapon, O-Kagachi Made Manifest).
- T65 lote 113: ESQUEMA: **escolher uma das cartas exiladas para poder jogar** (Chandra, Flameshaper +2), **gatilho de criatura que ataca você ou um planeswalker seu** (ataca com defensor; Sarkhan the Masterless), **cada objeto de um grupo causa dano separado** (cada Dragão causa 1, Sarkhan), **estática que dá convocar às suas mágicas não criatura** (Caetus, Sea Tyrant of Segovia).
- T65 lote 153: ESQUEMA: **perder palavra-chave em modificar temporário** (Mu Yanling +2: 'perde voar' até o seu próximo turno; só existe `tiraKw` em continuo/animar), **mover para o topo do grimório** (The Unicomplex: `para grimorio` sem dizer topo), **tirar X marcadores como custo para X manas** (Saltcrusted Steppe), **marcador de ruína escolhido por cada jogador na manutenção** (Lavabrink Floodgates).
- T65 lote 151: ESQUEMA: **filtro multicolorida** (Jared Carthalion −6), **'P/R base e perde habilidades' temporário em alvo** (Will Kenrith +2), **redução de custo para outro jogador até o seu próximo turno** (Will Kenrith −2). MOTOR: **`marcador qtd conta de {alvo} o cores`** (Jared −3).
- T65 lote 150: ESQUEMA: **alvo 'jogador ou planeswalker'** (Sarkhan, Dragonsoul −3; hoje só jogador).
- T65 lote 149: MOTOR: **`conta de sacrificadas o resist`** (Starlit Sanctum; o esquema aceita, o motor só lê poder/vm). ESQUEMA: **marcador de finalidade** (Chaos Shrine's Black Crystal), **filtro 'bloqueando'** (Gideon's Memorial), **exilar do topo até achar N** (Invasion of Alara).
- T65 lote 148: ESQUEMA: **olhar o topo do grimório de outro jogador** (Moonring Island), **contar cores entre suas permanentes** (Case of the Shattered Pact), **gatilho 'quando você ataca neste turno' preso a uma criatura escolhida** (Jaya −2).
- T65 lote 147: ESQUEMA: **mana que marca a próxima mágica de um subtipo** (Chocobo Camp), **equipar só uma vez por turno** (Dark Knight's Greatsword).
- T65 lote 146: ESQUEMA: **'ataca um oponente' (não planeswalker)** (Garruk, Curse Breaker −4), **contar criaturas modificadas** (Biorganic Carapace), **forçar ataque a este planeswalker** (Gideon Jura +2).
- T65 lote 145: ESQUEMA: **buscar no grimório, cemitério ou fora do jogo** (Invasion of Arcavios), **exilar até este sair** e **equipada vira cópia da exilada** (Assimilation Aegis), **buscar: VM ≤ 2 para o campo, senão para a mão** (Guidelight Pathmaker), **gatilho ao tirar marcadores de lealdade** (Chandra, Fire Artisan).
- T65 lote 144: MOTOR: **`cavar` com `para: grimorio`** (Fertile Thicket). ESQUEMA: **prevenir o dano que um permanente causaria** e **emblema 'não perde enquanto tiver Gideon'** (Gideon of the Trials), **sacrificar ao ser alvo** (ficha do Jace, Cunning Castaway).
- T65 lote 143: ESQUEMA: **'não desvira na próxima etapa de desvirar' em alvo** (Skyline Cascade), **mana para habilidade de fonte artefato** e **exilar artefatos de VM total X como custo** (Fabrication Foundry).
- T65 lote 142: ESQUEMA: **dar fuga às cartas do cemitério** (The Grim Captain's Locker), **emblema com habilidade ativada de sacrifício** (Ob Nixilis −8).
- T65 lote 141: ESQUEMA: **desanexar** (Elbrus), **contemplar (behold)** e **fortalecer Jace** (Theorist's Sanctum), **proteção contra permanentes com marcador** (Geyadrone Dihada), **olhar o topo X = vida e pôr vários no campo** (Ajani, Outland Chaperone), **mana que exila a mágica + conjurar as exiladas** (Forger's Foundry), **tipo de criatura em comum** (Holy Frazzle-Cannon).
- T65 lote 140: ESQUEMA: **criatura que lutou no turno** (Boxing Ring), **anexar Equipamento escolhido a uma ficha** e **mover da mão OU do cemitério** (Nahiri, the Lithomancer), **animar os terrenos buscados** (Nissa, Worldwaker −7), **comandante da zona de comando para a mão** (Netherborn Altar), **perder caminhadas** (Hammerheim).
- T65 lote 139: ESQUEMA: **dar habilidade ativada a um grupo até o fim do turno** (Gruesome Slaughter).
- T65 lote 138: ESQUEMA: **fortalecer Jace X** e **'ataca você ou seus planeswalkers'** (Jace, Reality Sculptor), **voltar a transformar quando a criatura sai** (Havengul Mystery), **você escolhe a carta descartada da mão revelada** (Pelakka Predation), **alvos `max: 'X'`** (Immoral Bargain; escrito só com `min 'X'`).
- T65 lote 137: MOTOR: **`modificar` com `tiraKw`** (Urborg). ESQUEMA: **fortalecer (empower) Jace** (Way of the Pyromancer), **mana que não esvazia** (Colossal Plow), **mover marcador para outra permanente** (Agent's Toolkit), **tirar X marcadores como custo de mana** (Molten Slagheap).
- T65 lote 136: ESQUEMA: **cemitério de oponente com N cartas** (Blackbloom Rogue), **olhar a mão e exilar com imposto para o dono jogar** (Invasion of Gobakhan), **gatilho 'ao pôr no fundo na vidência'** (The Temporal Anchor), **lealdade −X** (Chandra, Flamecaller; já pedido).
- T65 lote 135: MOTOR: **est continuo com tipo+sub+pBase+kw juntos** (Gideon Blackblade; escrito separado). ESQUEMA: **'a criatura que o tripulou'** (Subterranean Schooner), **prevenir dano a este no seu turno** e **escolher uma palavra-chave** (Gideon Blackblade), **entrar como cópia de criatura de um cemitério** (Lazotep Convert).
- T65 lote 134: ESQUEMA: **moeda** (Plasma Caster; também Ral Zarek), **comparar nº de criaturas com oponente** (Garruk, Unleashed −2).
- T65 lote 133: ESQUEMA: **'outro alvo' (exceto este)** — `exceto` só aceita 'equipada' (Invasion of Tarkir), **revelar N da mão como contagem** (Invasion of Tarkir), **trocar P/R** (Wandering Fumarole), **carta saiu do seu cemitério neste turno** (Essence Anchor).
- T65 lote 132: MOTOR: **`animar` com `habil.atv`** (Lavaclaw Reaches). ESQUEMA: **trocar mão e grimório** (Mordenkainen −10), **gatilho atrasado só neste turno** (Adaptive Training Post), **alvo jogador OU planeswalker com efeito no controlador** (Nicol Bolas, Planeswalker −9), **pular turnos** e **moedas** (Ral Zarek, Guest Lecturer −7), **virar ou desvirar à escolha** (Sewer-veillance Cam). Obs.: `porJogador` existe nos alvos (um por jogador): usado no Lich's Relic e no Vronos −2.
- T65 lote 131: ESQUEMA: **oponente ganha o controle deste** (Pumpkin Bombs), **perder vida pelo VM da carta pega** (Sorin the Mirthless +1), **dobra de ar (airbend)** (Glider Staff), **exilar do topo até somar VM N** (Dream Harvest).
- T65 lote 130: MOTOR: **`dano` com `conta de lembradas o vm`** e **`descartar` com `f`** (Narset of the Ancient Way −2). ESQUEMA: **perder o jogo como efeito** (Door to Nothingness; também Vraska the Unseen).
- T65 lote 129: MOTOR: **`perderVida` com `conta de lembradas o vm`** (Ninja's Blades: trava). ESQUEMA: **kw medo (fear)** (Mask of Riddles), **dar embalsamar** (Cursecloth Wrappings), **perder o jogo como efeito** (Vraska the Unseen −7), **mana não gasta como contagem e que não esvazia** (Omnath, Locus of the Void), **'a criatura que causou dano a este' (fonte do dano)** (Vraska +1).
- T65 lote 128: ESQUEMA: **dono escolhe topo ou fundo** (Moonsnare Prototype), **gatilho bloqueia/é bloqueada com escolha entre as criaturas** e **nome proibido de conjurar** (Godsend), **perder resistência a magia/indestrutível** (Fire Nation Drill), **'uma ou mais' criaturas causam dano de combate** (Automated Assembly Line).
- T65 lote 127: MOTOR: **`comprar`/`moer` com `conta de sacrificadas`** (Altar of the Wretched: trava), **`mana.so` com `nao`** (Chandra, Chill of Compliance; escrita com a lista de tipos). ESQUEMA: **lealdade −X** (Chandra, Chill of Compliance; já pedido no lote 112), **marcador de atordoamento**, **dano em excesso como gatilho** (Magmatic Galleon), **Artesanato** (Altar of the Wretched).
- T65 lote 126: ESQUEMA: **buscar com nomes diferentes + oponente escolhe uma** (Emergent Ultimatum), **sem máximo de mão / não perde por vida ≤ 0 / perde sem cartas na mão** (Marina Vendrell's Grimoire).
- T65 lote 125: ESQUEMA: **oponente separa em pilhas** (Jace, Architect of Thought −2; existe `duasPilhas` mas é outra forma), **distribuir marcadores** (Ajani, Sleeper Agent −3), **Compleated** (Ajani), **manifestar pavor** (Unidentified Hovership), **'só pode ser bloqueada por [tipo]'** (Deluxe Dragster), **habilidade dada à equipada com cópia de carta** (Blue Mage's Cane).
- T65 lote 124: MOTOR: **contagem `resist` com `junta: maior`** (Huatli −3: trava; Momentous Fall igual), **`podeJogar` temporário do topo do grimório** (The Belligerent), **`darRetrace` em emblema** (Wrenn and Six −7). ESQUEMA: **dano de combate pela resistência** (Huatli), **equipar mais barato pelo poder do alvo** (Belt of Giant Strength), **recomeçar o jogo** (Karn Liberated). Obs.: a contagem `manaGasta` existe (serve para o emblema da Chandra, Dressed to Kill).
- T65 lote 123: ESQUEMA: **`leal: 'X'`** (Nissa, Steward of Elements; escrita com marcadores ao entrar), **gatilho 'ativa habilidade de lealdade'** (Ajani Unrelenting), **mana com gatilho ao ser gasta** (Lapis Orb), **d6 com tabela de resultados** (Comet), **escolher um de cada tipo e sacrificar o resto** (Mythos of Snapdax), **não pode conjurar nos N primeiros turnos** e **tramar a partir de efeito** (Jace Reawakened).
- T65 lote 122: MOTOR: **habilidade dada para sempre a um alvo** (`animar.habil`/`modificar est` em alvo: Vronos −7). ESQUEMA: **um alvo por oponente** (Vronos −2), **tirar todos os marcadores** e **'não levou dano de combate desde seu último turno'** (Marchesa), **retrace** (Wrenn and Six −7). Obs.: `diferenteDe` existe nos alvos (Markov Retribution) — serve para o Ral Zarek +1.
- T65 lote 121: MOTOR: **`comprar` com `revelar`** (Jace, Mirror Mage; Pact Weapon). ESQUEMA: **cópia com exceções (não lendária, lealdade inicial)** (Jace), **tirar lealdade pelo VM da carta comprada** (Jace 0), **escolher o tipo de marcador** (Vivien +1), **gatilho atrasado só neste turno** (Vivien −2), **contar jogadores que perderam vida no turno** (Reaper's Scythe), **gatilho dado até o fim do turno + escolha do controlador do alvo** (Requiem Monolith).
- T65 lote 120: ESQUEMA: **'morre ou é exilada'** (Kaya the Inexorable +1, como Kaya's Ghostform), **conjurar de graça de várias zonas** (Kaya −7), **X = mana gasta na mágica** (Chandra, Dressed to Kill −7), **alvos diferentes entre grupos** (Ral Zarek +1), **moedas** (Ral Zarek −7), **escolher entre sacrificar e descartar como efeito** (Vision of Love; mesmo da Chandra, Spark Hunter).
- T65 lote 119: MOTOR: **`reduzCusto` com `soEquipar`** (Bladehold War-Whip, Strong Back: trava), **gatilho dado por `modificar` até o fim do turno** (Blitzball Stadium). ESQUEMA: **trocar controle em roda (esquerda/direita)** (Aminatou −6), **'é [subtipo] além dos outros' em est continuo de equipada** (Samurai's Katana), **mana só para habilidade ativada** e **Artesanato** (The Enigma Jewel), **compra por tipo de marcador** (Blitzball Stadium).
- T65 lote 118: ESQUEMA: **exilar do topo até achar não-terreno (do oponente) e conjurar de graça neste turno** (Nicol Bolas, God-Pharaoh +2), **carta no exílio dá habilidade a um terreno até ser conjurada** (Emrakul, the Exigent Doom). Obs.: `conta de doEvento` não existe; usar `de: evento`.
- T65 lote 117: ESQUEMA: **escolher entre sacrificar artefato ou descartar como efeito** (Chandra, Spark Hunter +2). Terras de esgotamento seguem com a falta da Sandstone Needle (entrar com marcadores; tirar marcador como custo).
- T65 lote 116: ESQUEMA: **dobra de fogo (firebending N)** (Fire Nation Turret), **'cada oponente que não pôde'** (Liliana, Waker of the Dead +1), **ganhar todos os tipos básicos de terreno** (Energybending), **custo tirar X marcadores** (Hourglass of the Lost), **exilar N do cemitério → mana por carta + jogar** (Quintorius Kand −6), **tirar lealdade de vários permanentes como contagem** (Chandra, Legacy of Fire 0). Obs.: `conta de equipada` não é aceita no `se` do est (Thieves' Tools escrita com filtro no `afeta`).
- T65 lote 115: ESQUEMA: **dar convocar à próxima mágica** (Wand of the Worldsoul), **exaurir** de novo + **dobrarTerra** de novo (Bitter Work). MOTOR (BONESINGER): `modificar` com `est ptDefinido` no alvo trava (Restless Vinestalk escrita com `animar`).
- T65 lote 114: ESQUEMA: **qualquer número de jogadores alvo** (Jace, Memory Adept −7), **alvo jogador ou planeswalker** (Sorin, Vengeful Bloodlord +2), **lealdade −X** de novo (Sorin), **um alvo por oponente no cemitério de cada um** (Tasha, the Witch Queen +1). MOTOR (BONESINGER): **jogar.exilaAoSair** (conjurar do cemitério e exilar depois, Chandra, Acolyte of Flame −2).
- T65 lote 107: ESQUEMA: **herdar as habilidades de lealdade dos outros planeswalkers** (Nicol Bolas, Dragon-God), **oponente escolhe exilar da mão ou um permanente** (Bolas +1), **perder o jogo com condição por oponente** (Bolas −8: sem criatura/planeswalker lendário), **energia paga/perdida no turno** (Izzet Generatorium). MOTOR: **`efeitoTemporario` com `subst ficha`** (Kaya, Geist Hunter −2: dobra fichas até o fim do turno) e **`animar` com `dura proximoTurnoSeu`** (Nissa, Vital Force +1; já travava o Karn, the Great Creator).
- T65 lote 106: ESQUEMA: **subst de dano 'previne todo menos 1'** (emblema do Ajani Steadfast −7), **craft** (Tithing Blade: exilar este + criatura do campo ou do cemitério, volta transformado), **regra das lendas desligada neste turno** (Hall of Echoes), **n-ésima carta comprada no turno** de novo (Astrologian's Planisphere: terceira).
- T65 lote 105: nada novo (10/10 escritas sem falta).
- T65 lote 104: ESQUEMA: **contar cartas postas no cemitério por um efeito** (Dihada −3: Tesouro por carta do resto do cavar), **planeswalker comandante** (Dihada). MOTOR: `subst entra` com `virada` e `marcadores` na mesma `muda` trava (Vivid Creek/Grove; escrito em duas subst).
- T65 lote 103: ESQUEMA: **companheiro** (Jegantha), **mana que não paga custo genérico** (Jegantha), **gatilho de mana gasta** (Jade Orb of Dragonkind: Dragão entra com +1/+1 e resistência a magia; Sunken Palace: copia a mágica/habilidade), **revelar carta como custo adicional** (Calamity of the Titans), **manifestar / face para baixo** (Ugin's Mastery; já pedido no Reality Shift). MOTOR: `est continuo afeta equipada` com p/r de contagem (Machinist's Arsenal).
- T65 lote 102: ESQUEMA: **esquadrão** (Endless Foot Assault), **exaltado** (Rammas Echor), **emblema dado a outro jogador** (Ob Nixilis Reignited −8), **gatilho atrasado só neste turno** (All-Out Assault). MOTOR: `gatilhoAtrasado` com `quando atacantesDeclarados` (All-Out Assault).
- T65 lote 101: ESQUEMA: **lealdade −X** (Chandra, Hope's Beacon; já pedido no Ugin/Chandra, Awakened Inferno), **'uma ou mais' com 'that many'** num só gatilho (Cryptcaller Chariot), **impulso de só uma entre as exiladas** (Chandra +1), **custo de equipar com vida** (My Precious), **'perdeu menos de N neste turno'** (Lolth −8). MOTOR: nada novo.
- T65 lote 100: ESQUEMA: **redução de custo de habilidade ativada** (Tezzeret, Betrayer of Flesh: a primeira de artefato por turno custa {2} a menos), **'a menos que descarte um <tipo>'** (Tezzeret +1), **descartar a mão como custo** (Tarrian's Journal), **controlar o turno de outro jogador** (Sorin Markov −7), **comandantes de todos / da zona de comando** (Tevesh Szat −10), **impulso até exilar outra** (Unstable Amulet). MOTOR: `efeitoTemporario` com `est podeJogar` (Tarrian's Journal).
- T65 lote 99: ESQUEMA: **potência de X na quantidade** (Mathemagics: compra 2ˣ), **'outro' relativo à criatura equipada** (Dancer's Chakrams: 'other commanders you control'). MOTOR: `se` no `marcador` (Demonic Junker: +1/+1 só se destruiu criatura sua) e `anexar a: anterior` (Animate Dead, Dance of the Dead, Necromancy).
- T19 pedaço 2 (02/12): `subst entra` aceita `muda: {virada: true, marcadores: {...}}` na MESMA substituição (só `quem: {este: true}`). Vivid Creek/Grove reescritas assim; as outras Vivid (Meadow, Marsh, Crag, na fila) já devem vir numa subst só. `muda.soma` agora é `qtd` (número ou contagem): Fated Firepower.
- T19 pedaço 4 (02/12): **flashback com vida** = kw flashback `pagar: {vida: N}` (Deep Analysis). **Espetáculo** = est custoAlternativo com `se` "oponente perdeu vida no turno" (Light Up the Stage; não precisa de kw). **Freerunning** = kw `corridaLivre {custo}` (Overpowering Attack). **Revelar como custo adicional** = `custoAd.revelar {f}` + contagem `{de: 'reveladas', o: 'vm'|'poder', junta: 'soma'}` (Calamity of the Titans, Titan's Presence); em condição de efeito vale também `{de: {alvo: N}, o: 'poder'}`.
- T19 pedaço 4 (parte 2): **equipar com vida** = kw equipar `pagar: {vida: N}` (My Precious); Allure of Power reescrita com `custoAd.sacrificar`. **podeJogar com custo adicional** = est podeJogar `custoAd` (Exploration Broodship: sacrificar um terreno). Ficam com falta (motor): Inscription of Abundance (com chute escolhe quantos quiser: os modos são escolhidos antes do chute no conjurar), Wand of the Worldsoul (dar convocar à próxima mágica), Spirit Water Revival (waterbend).
- T19 pedaço 3 (02/12): **anular para o exílio** = op anular `para: 'exilio'` (Force of Negation). **Rest in Peace** sem `quem` (fichas também). **Dauthi Voidwalker**: emVez [exilar doEvento, marcador void]. **Substituição de proliferar** = subst ev `proliferar` jog voce muda.mult (Tekuthal). **Subst em nível de Classe** = `niveis[].subst` (Artist's Talent; Innkeeper's Talent escrito como Doubling Season). **Prevenir dano à equipada** = subst dano `quem: {equipada: true}` + prevenir (Caduceus).
- T19 pedaço 3 (parte 2): **semDanoCombate `recebido: true`** (Maze of Ith: também o dano a ela). **subst ev `turnoExtra`** jog + muda.impedir (Trouble in Pairs). Emblema do Ajani Steadfast = efeitoTemporario dura sempre com subst dano `teto: 1`. Ficam com falta: Deflecting Palm (escudo de fonte escolhida que devolve o dano), Mana Reflection (substituição de mana).
- Koma, World-Eater: 'This spell can't be countered' na carta inteira (fora do fx) não tem campo no esquema (naoAnulavel só existe em fx). Proposta: naoAnulavel no nível da carta. (SPIRITSEER 07/12)
