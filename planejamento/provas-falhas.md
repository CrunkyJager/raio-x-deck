# Provas que falharam (T69 "testada em jogo")
Carta jogada numa cena mínima (src/motor/testes/prova/*.test.ts) e conferida pelo texto Oracle. Falhou → o caso fica
como `reprovada(...)` (pulado, com o motivo) e vai ao WRAITHSEER consertar; ele devolve o hash e o EXARCH prova de novo.
Contagem: `node ferramentas/testada.mjs`.

| carta | o que o Oracle diz | o que o motor fez | caso | estado |
|---|---|---|---|---|
