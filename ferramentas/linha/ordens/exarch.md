Lote {N} do T69: prove EXATAMENTE estas {QTD} cartas, nem mais nem menos, num arquivo src/motor/testes/prova/mesa-lote{N}.test.ts, conferindo cada uma pelo Oracle (texto oficial, em banco/cartas/<carta>.json):
{LISTA}
Jeito de escrever prova: copie o de um lote recente (src/motor/testes/prova/mesa-lote11*.test.ts); dicas em planejamento/adeptos/EXARCH.md, leia só o trecho que precisar (grep), não o arquivo inteiro. Escreva o nome da carta por extenso em cada prova('Nome', ...) e reprovada('Nome', ...). Teste cada carta a fundo: tudo o que o Oracle diz, não só o caso feliz.
Reprovada → reprovada('Nome', ...) + linha em planejamento/provas-falhas.md com estado "aberta (EXARCH linha)"; NÃO conserte o motor.
Para gastar pouco: rode só o seu arquivo (npx vitest run src/motor/testes/prova/mesa-lote{N}.test.ts) enquanto escreve; a bateria inteira (npx vitest run) só UMA vez, no fim. Não leia arquivos grandes inteiros (use grep/sed -n).
No fim: npm run check (confira o código de saída), commit em português com "X verdes, Y reprovadas" na mensagem.
No RESUMO-NUVEM.md: X verdes, Y reprovadas (nome + motivo de cada uma em 1 linha), números do check e do vitest.
