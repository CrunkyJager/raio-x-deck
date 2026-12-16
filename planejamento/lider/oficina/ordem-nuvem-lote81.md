Lote 81 do T69 (as 24 cartas mais jogadas do EDHREC ainda sem prova no banco): prove EXATAMENTE estas 24 cartas, nem mais nem menos, num arquivo src/motor/testes/prova/mesa-lote81.test.ts, conferindo cada uma pelo Oracle (texto oficial, em banco/cartas/<carta>.json):
- City of Traitors
- Nezahal, Primal Tide
- Cragcrown Pathway
- Deflecting Palm
- Sheoldred's Edict
- Suture Priest
- Plumb the Forbidden
- Crackle with Power
- Up the Beanstalk
- Barkchannel Pathway
- Lonely Sandbar
- Tekuthal, Inquiry Dominus
- Glasspool Mimic
- Sodden Verdure
- Summon: Bahamut
- Mirrormade
- Augur of Autumn
- Spymaster's Vault
- Ravenous Chupacabra
- Fiery Inscription
- Midgar, City of Mako
- Fireshrieker
- Tyrite Sanctum
- Thriving Grove
Mesmas regras de sempre (planejamento/adeptos/EXARCH.md: dicas e jeito de escrever prova). Escreva o nome da carta por extenso em cada prova('Nome', ...) e reprovada('Nome', ...), sem constante (o contador testada.mjs lê o texto). Teste cada carta a fundo: tudo o que o Oracle diz, não só o caso feliz.
Reprovada → reprovada('Nome', ...) + linha em planejamento/provas-falhas.md com estado "aberta (EXARCH nuvem 16/12)"; NÃO conserte o motor.
No fim: npm run check (confira o código de saída), npx vitest run src/motor/testes/prova, commit em português com "X verdes, Y reprovadas" na mensagem.
No RESUMO-NUVEM.md: X verdes, Y reprovadas (nome + motivo de cada uma em 1 linha), números do check e do vitest.
