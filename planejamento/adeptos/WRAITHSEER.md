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

## Feito (rodada 3, 16/12)
- Ramses de novo @ eec61162 (PASSOU no EXARCH-SONNET; faltava o teto do tamanho.test, resolvido nesta rodada).
- Lote 64-66 @ 8987ffb5 (enviado ao EXARCH-SONNET): Mana Drain, Animate Dead, Sensei's Divining Top, Sylvan Library, Aetherflux, Ozolith, Ragavan, Rakdos Charm,
  Plaza of Heroes, Conjurer's Closet. Peças novas em estado/lembrancas.ts (teto de tamanho). 12 cartas "random order" com aleatorio.
- Fila dividida (FARSEER 16/12): WRAITHSEER-SO (Sonnet) pega os lotes 67-69; NÃO mexer nessas 12.

## Abertas (fila)
- Inspiring Statuary, Chain of Vapor (lote 77); Pramikon. (16/12: Archway of Innovation, Demonic Consultation, Sword of Hearth and Home, Deadpool, Mr. House, Curse of the Swine, The Mycosynth Gardens, Carpet, Dagger, Grenzo, Reality Chip, Riveteers, Castle Garenbrig, Maralen, Tivit, Obeka consertados, aguardando EXARCH)
