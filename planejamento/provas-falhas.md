# Provas que falharam (T69 "testada em jogo")
Carta jogada numa cena mínima (src/motor/testes/prova/*.test.ts) e conferida pelo texto Oracle. Falhou → o caso fica
como `reprovada(...)` (pulado, com o motivo) e vai ao WRAITHSEER consertar; ele devolve o hash e o EXARCH prova de novo.
Contagem: `node ferramentas/testada.mjs`.

| carta | o que o Oracle diz | o que o motor fez | caso | estado |
|---|---|---|---|---|
| Chandra, Heart of Fire | −9: busca no cemitério e no grimório as instantâneas/feitiços vermelhos, exila, pode conjurá-los neste turno; adiciona seis {R} | só adiciona os seis {R}; nada é buscado nem exilado (o banco marca "falta") | lotes-spiritseer.test.ts "−9: exila as instantâneas/feitiços vermelhos…" (reprovada) | consertada no conserto-provas @ aa7ac776 (e 2b31a59b); provada de novo: passa (10/12) |
| Gilded Drake | "This ability still resolves if its target becomes illegal": alvo sumiu → não troca → sacrifica o Drake | anula a habilidade inteira; o Drake fica (falta mantida no lote 93) | lotes-spiritseer.test.ts "alvo que fica ilegal…" (reprovada) | consertada no conserto-provas @ 2b31a59b; provada de novo: passa (10/12) |
| Zedruu the Greathearted | manutenção: ganha X e compra X, X = permanentes seus que oponentes controlam | qtd "X" sem definição: ganha 0, compra 0 (o {U}{R}{W} de doar funciona) | lotes-spiritseer.test.ts "na sua manutenção…" (reprovada) | consertada no conserto-provas @ 2b31a59b; provada de novo: passa (10/12) |
| Gruul Signet, Mossfire Valley, Talisman of Dominance, Karplusan Forest, Selvala, Heart of the Wilds | fontes de mana com custo ({1},{T}: {R}{G}; {G},{T}: X) ou com efeito a mais (1 de dano em você) pagam mágicas | o motor não usa essas habilidades no pagamento: com só elas no campo, a mágica nem aparece para conjurar (e não viram opção "mana" na prioridade) | stangg/voja/wilhelt.test.ts "(paga um …)" (reprovada) | com o WRAITHSEER (10/12) |
| Aurelia, the Warleader | 1º ataque no turno: desvira as criaturas e há um combate extra depois desta fase | desvira, mas não há combate extra (fimCombate → 2º principal; 5 de dano só) | voja.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Path to Exile (e Erode) | "Its controller may search": quem decide é o dono da criatura exilada | o "pode buscar" é perguntado a quem conjurou (jogador 0); a busca em si é do jogador certo | voja.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Rishkar, Peema Renegade | criatura sua com marcador tem "{T}: {G}" | o urso com +1/+1 não vira fonte de mana | voja.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Apprentice Necromancer | a criatura devolvida ganha pressa e é sacrificada no próximo final | volta sem pressa (modificar/gatilho atrasado miram o alvo do cemitério, objeto que já mudou de zona) | wilhelt.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Cryptbreaker | "Tap three untapped Zombies you control" (pode incluir ele mesmo) | banco usa virarOutros: com ele + 2 Zumbis a habilidade não é oferecida | wilhelt.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Storm Herald | ao entrar devolve Auras do cemitério ao campo, anexadas a criaturas suas | o Rancor fica no cemitério | stangg.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Fruit of the First Tree | criatura ENCANTADA morre: ganha X e compra X (X = resistência) | gatilho com quem: "equipada" não dispara para Aura: vida 40, mão 0 | stangg.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Rancor | ao ir do campo ao cemitério volta à mão | a criatura morre e o Rancor não volta à mão | stangg.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Withercrown | encantada tem poder base 0 | Hill Giant encantado segue com poder 3 (ptDefinido pBase em "equipada" não vale para Aura) | mesa-resto.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Null Elemental Blast | modo: destrói permanente multicolorido alvo | sem mágica na pilha nada acontece: a Voja (RGW) fica; não pergunta modo nem alvo | mesa-resto.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Skirk Prospector | sacrifica um Goblin: {R} | igual às fontes com custo: não entra no pagamento (Bolt não aparece com ela + um Goblin) | krenko.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Battle Hymn, Brightstone Ritual | adiciona {R} por criatura sua / por Goblin no campo | mágica de mana com qtd conta "quantos" dá 0 (reserva vazia com 3 Goblins); Dark Ritual (qtd fixa) funciona | krenko.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Elves of Deep Shadow | {T}: {B} e 1 de dano em você | mesma família das fontes com efeito extra: não paga (Cremate não aparece) | lathril.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Tyvar Kell | Elfos seus têm "{T}: {B}" | a habilidade de mana dada não aparece em fontesDeMana (família do Rishkar) | lathril.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Bojuka Bog | ao entrar exila o cemitério do jogador alvo | mirando o oponente, o cemitério dele fica (exilar todos com dono "alvo") | edgar.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Orzhov Signet, Rakdos Signet, Talisman of Hierarchy, Caves of Koilos | fontes com custo/dano pagam | mesma família do Gruul Signet/Talisman: não pagam | edgar.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Chromatic Lantern | seus terrenos têm "{T}: uma mana de qualquer cor" | o Wastes continua só com {C} (habilidade de mana dada; família Rishkar/Tyvar) | banco30.test.ts (reprovada) | com o WRAITHSEER (10/12) |
| Battlefield Forge | {T}: {R}/{W} com 1 de dano | família Talisman/Karplusan: não paga | banco30.test.ts (reprovada) | com o WRAITHSEER (10/12) |
