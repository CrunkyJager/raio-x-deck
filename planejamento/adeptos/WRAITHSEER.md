# WRAITHSEER — retomar (16/12)
Ramo conserto-1412, pasta ~/oficina/rx-wraith. Ordem: ~/oficina/ordem-wraithseer-1612.md.

## Feito hoje (EXARCH avisado)
- c1414038 Magus Lucea Kane; 04ec8dd4 Esika, Zo-Zu (+ Polluted Bonds), Commodore Guff — PROVADAS (EXARCH @ 32f895db).
- c9bd4b28 Zoyowa's Justice (descobrir com quem) e Kozilek's Command (modo com alvo testado com X livre).

## Feito (rodada 2, 16/12)
- Three Tree Mascot: o limite uma vez por turno vale na habilidade de mana (mana.ts/mana-plano.ts); o motor já estava certo,
  a prova tentava conjurar o 2º Llanowar e quebrava — agora confere com podeConjurar.
- Ramses: condição `se.atacadoPor` (esquema, carta.ts, efeitos.ts, filtros.ts) e aceita em gatilho (gatilhos.ts:37 — era isso
  que travava); prova com controle (Urso não é Assassino: não vence).
- Quem prova agora (lote 65+): EXARCH-SONNET; avisos de conserto vão para ele.
- EXARCH @ 1b549723: Zoyowa's Justice e Kozilek's Command PROVADAS.

## Abertas (fila)
- PRIMEIRO: Ramses de novo (EXARCH-SONNET @ 6f7a6aa8): Assassino atacante que morreu antes ainda conta (foiAtacadoPor exige o objeto vivo). Bender's Waterskin, Redirect Lightning, Bolt Bend (troca de alvo obrigatória, 115.7a).
- Maralen: uma vez por turno, entre todas as exiladas pela Maralen no turno (precisa permissão de grupo, não por gatilho).
- Tivit (voto de todos), Pramikon (lugar à mesa/direção), Deadpool (trocar caixa de texto), Mr. House (evento de dado +
  mana de Tesouro gasta), Obeka (terminar o turno, 723.1), The Reality Chip (jogar do topo).
- EXARCH 16/12 (em provas-falhas): Grenzo, Havoc Raiser (modo incitar nunca oferecido).
- FARSEER/EXARCH 16/12: Stalactite Dagger (todos os tipos de criatura de verdade,
  não só a palavra metamorfo) e Carpet of Flowers (recusar a mana não gasta a vez do turno).
- Lote 64 (ramo origin/prova-sonnet-64 @ 8e7cdc7e, mesa-lote64.test.ts; depois das acima): Mana Drain (X da anulada no
  valor de mana), Animate Dead (proteção contra preto: Aura ao cemitério e criatura sacrificada), Sensei's Divining Top
  ({1} não pergunta a ordem; Ponder/Preordain usam o mesmo cavar), Sylvan Library (3ª escolha; carta paga volta ao topo).
  Conferir cada uma pelo Oracle antes de mexer.
- Lote 65 (origin/prova-cartas @ 4857ec88, linhas em provas-falhas): Aetherflux Reservoir, The Ozolith, Ragavan, Rakdos Charm.
- Lote 66 (EXARCH-SONNET, prova-cartas @ 4f18f78e): Plaza of Heroes (mana só para lendária), Conjurer's Closet (roubada volta ao dono).
- Lote 68 (prova-cartas @ d3f4b1a8): Talon Gates of Madara, Displacer Kitten, Opposition Agent, Tibalt's Trickery.
- Lote 69 (prova-cartas @ 52a354d9): Mulldrifter, Tribute to the World Tree, Archdruid's Charm, Dig Through Time, Imp's Mischief.
