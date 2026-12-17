Consertar no motor/banco as reprovadas do lote {N} (src/motor/testes/prova/mesa-lote{N}.test.ts; o motivo de cada uma está no caso reprovada(...) e na linha dela em planejamento/provas-falhas.md):
{LISTA}
REGRA NOVA (Felipe 16/12: "veja por que falham tanto e arrume a lógica, não fique martelando o mesmo erro"): conserte a CAUSA, não a carta.
Para cada carta:
1. Ache a causa geral: qual regra/peça do motor ou do formato do banco não dá conta (ex.: "mana em qualquer combinação" não existe no formato; fonte de mana com custo fora do plano de pagamento; "até X sair do campo" sem vínculo).
2. Procure no banco TODAS as outras cartas com o mesmo padrão (grep no Oracle/oraculo e no json de banco/cartas, incluindo as anotações "falta" com o mesmo motivo; lista ~/oficina/fila-falta.txt vem na ordem). Conserte de um jeito que valha para todas: peça genérica no motor ou campo novo no formato, nunca um caso só para o nome da carta.
3. Corrija os json das outras cartas do mesmo padrão (tire o "falta" que o conserto resolveu) e escreva 1 caso de regra genérico + o caso da carta.
4. Na tabela planejamento/provas-falhas.md: estado "consertada no <ramo> (WRAITHSEER nuvem), aguardando EXARCH · família: <nome curto> · cobre também: <cartas>".
Ao trocar reprovada por prova, escreva o nome por extenso: prova('Nome', ...). Mantenha o controle do caso (o que já saía certo).
Respeite o tamanho.test (teto de linhas por arquivo do motor): se estourar, mova peça para arquivo novo coerente.
Antes de cada commit: npx vitest run src/motor/testes/carta.test.ts, depois npm run check (confira o código de saída) e npx vitest run (bateria toda). Nada vermelho novo.
Um commit por FAMÍLIA, em português. Família que não der para consertar com segurança: deixe reprovada e explique por quê.
No RESUMO-NUVEM.md: por família = causa em 1 linha, o que mudou, cartas cobertas (as reprovadas + as outras do banco), números do vitest (verdes/pulados) e do check.
Para gastar pouco: não leia arquivos grandes inteiros (use grep/sed -n); rode os testes do lote e do carta.test enquanto trabalha; a bateria inteira só antes de cada commit.
