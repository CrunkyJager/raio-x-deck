# Resumo EXARCH nuvem 23/12 (reprova37)

Reprovei as 29 cartas "aguardando EXARCH" lendo o Oracle (cards-db/banco) e os casos de mesa-wraith21-14…23. Casos novos em `src/motor/testes/prova/mesa-reprova37.test.ts`.

**PROVADAS (27):** Chandra Nalaar, Pestilent Cauldron, Great Gilded Boat, Ether, Chandra the Firebrand, Magosi the Waterveil, Chronatog Totem, Stranglehold, Mu Yanling Sky Dancer, Boommobile, Shore Leave Planet, Emrakul the World Anew, Fangs of Kalonia, Brazen Borrower, Bruenor Battlehammer, Aven Interrupter, Assault Formation, Armored Skyhunter, Chandra's Incinerator, Raven Clan War-Axe, Grand Master of Flowers, Chandra Pyrogenius, Infinite Guideline Station, Invasion of Ravnica, Garruk Veiled Butcher, Tomb of Urami, Shelldock Isle.

**REABERTAS (2):**
- Dragonfire Blade: o JSON ainda tem `falta` (equipar {1} a menos por cor da criatura alvo); nenhum caso do WRAITHSEER testava isso. Caso `reprovada(...)`.
- Volatile Stormdrake: o Lightning Bolt conjurado de verdade não mira o drake (a antimagia lista a zona `mao` e a mágica ainda está na mão ao escolher o alvo). O caso do WRAITHSEER usava a mágica "na pilha" montada à mão. Caso `reprovada(...)`.

Ângulos novos (passam): 3 jogadores (Chandra Nalaar/Pyrogenius −8/−10, Stranglehold, Aven, Garruk), X=0, Pestilent com 3+3 cartas e cemitério do oponente, Emrakul com conjuração real e turno seguinte, Ether/Firebrand sem gastar o gatilho com criatura, gatilho do Ether acaba no turno, Mu Yanling com Island posterior, Shore Leave com lendária, Grand Master com o alvo realmente sem atacar/bloquear, Skyhunter recusando anexar, Invasion com incolor, Assault Formation fim do turno, Chronatog bônus acaba, Boommobile mana some.

**Testes:** `npm run check` saída 0 (0 erros); `npx vitest run`: 235 arquivos passaram, 12015 testes passaram, 27 pulados (reprovadas). Tabela `planejamento/provas-falhas.md` atualizada (36 linhas). Sem push; motor e banco intocados.
