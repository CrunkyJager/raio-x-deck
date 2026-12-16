# WRAITHSEER — retomar (16/12)
Ramo conserto-1412, pasta ~/oficina/rx-wraith. Ordem: ~/oficina/ordem-wraithseer-1612.md.

## Feito hoje (EXARCH avisado)
- c1414038 Magus Lucea Kane; 04ec8dd4 Esika, Zo-Zu (+ Polluted Bonds), Commodore Guff — PROVADAS (EXARCH @ 32f895db).
- c9bd4b28 Zoyowa's Justice (descobrir com quem) e Kozilek's Command (modo com alvo testado com X livre).

## Em andamento, SEM commit (no worktree; cópia em planejamento/adeptos/wraithseer-wip-1612.patch)
- Three Tree Mascot: limite umaPorTurno na mana (mana.ts varreFontes/ativarMana, mana-plano.ts filtrosDeMana).
  Falha: agora nem o 1º Llanowar sai (opções: passar, conjurar Ornithopter, mana do Mascot). Suspeita: o plano
  (mana-plano.ts ~l.156, ativarMana) roda e grava o uso antes de pagar de verdade, ou o filtro entra duas vezes.
- Ramses: condição nova `se.atacadoPor` (esquema + carta.ts gerado + efeitos.ts seOk + filtros.ts condicao) e gatilho
  perdeJogo jog qualquer → ganharJogo. Prova falha: "venci, mesmo com o terceiro jogador vivo" — conferir se o
  'qualquer' do relJog vale e se r.jog bate com o jogador que perdeu (o objeto ainda vivo?).

## Abertas (fila)
- Maralen: uma vez por turno, entre todas as exiladas pela Maralen no turno (precisa permissão de grupo, não por gatilho).
- Tivit (voto de todos), Pramikon (lugar à mesa/direção), Deadpool (trocar caixa de texto), Mr. House (evento de dado +
  mana de Tesouro gasta), Obeka (terminar o turno, 723.1), The Reality Chip (jogar do topo).
- FARSEER 16/12 (ramo origin/prova-sonnet-62 @ d8e160e9): Stalactite Dagger (todos os tipos de criatura de verdade,
  não só a palavra metamorfo) e Carpet of Flowers (recusar a mana não gasta a vez do turno).
