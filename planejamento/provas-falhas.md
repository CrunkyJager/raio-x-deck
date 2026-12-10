# Provas que falharam (T69 "testada em jogo")
Carta jogada numa cena mínima (src/motor/testes/prova/*.test.ts) e conferida pelo texto Oracle. Falhou → o caso fica
como `reprovada(...)` (pulado, com o motivo) e vai ao WRAITHSEER consertar; ele devolve o hash e o EXARCH prova de novo.
Contagem: `node ferramentas/testada.mjs`.

| carta | o que o Oracle diz | o que o motor fez | caso | estado |
|---|---|---|---|---|
| Chandra, Heart of Fire | −9: busca no cemitério e no grimório as instantâneas/feitiços vermelhos, exila, pode conjurá-los neste turno; adiciona seis {R} | só adiciona os seis {R}; nada é buscado nem exilado (o banco marca "falta") | lotes-spiritseer.test.ts "−9: exila as instantâneas/feitiços vermelhos…" (reprovada) | consertada no conserto-provas @ aa7ac776; provada de novo: passa (10/12) |
| Gilded Drake | "This ability still resolves if its target becomes illegal": alvo sumiu → não troca → sacrifica o Drake | anula a habilidade inteira; o Drake fica (falta mantida no lote 93) | lotes-spiritseer.test.ts "alvo que fica ilegal…" (reprovada) | consertada no conserto-provas @ 2b31a59b; provada de novo na junta 283: passa (10/12) |
| Zedruu the Greathearted | manutenção: ganha X e compra X, X = permanentes seus que oponentes controlam | qtd "X" sem definição: ganha 0, compra 0 (o {U}{R}{W} de doar funciona) | lotes-spiritseer.test.ts "na sua manutenção…" (reprovada) | consertada no conserto-provas @ 2b31a59b; provada de novo na junta 283: passa (10/12) |
