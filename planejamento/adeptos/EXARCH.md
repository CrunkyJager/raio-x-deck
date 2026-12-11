# EXARCH — retomar (T69 "testada em jogo")
Ordem: ~/oficina/ordem-exarch-1012.md · fluxo: ~/oficina/fluxo-raiox.md (falha → WRAITHSEER, cópia FARSEER).
Ramo `prova-cartas` (pasta ~/oficina/rx-exarch). Contagem: `node ferramentas/testada.mjs` (`--faltam mesa` lista o que falta).
Casos: src/motor/testes/prova/ (ajuda.ts = ajudantes; prova('Carta', ...) conta, reprovada('Carta', ..., motivo, fn) fica pulada).
Rodar: `raiox-pesado npx vitest run src/motor/testes/prova`. Lotes de outros ramos: worktree em scratchpad com node_modules
(symlink /home/lucas/raio-x-j190/node_modules) e cópia da pasta prova.

## Estado 10/12 ~18h
- Lote 1/2: 78 cartas da Ivora (todas as do banco) — verdes.
- Lotes 91/92/93 do SPIRITSEER em lotes-spiritseer.test.ts: precisa de motor-faltas-93 + conserto-provas (Chandra) na main.
- Lote 3: masmorras.test.ts (deck da Safana) — verde na main.
- Lote 4: voja / wilhelt / stangg.test.ts — verdes na main, 13 reprovadas (provas-falhas.md) com o WRAITHSEER.
- Ajudantes: alvo de Aura é a pergunta 'encantar'; 'aMenosQue' (pagar/naoPagar) nos terrenos de choque; X vem em ordem decrescente;
  mana com custo não aparece como opção: testar por podeConjurar() ou M.fontesDeMana().
- T70 (fila por popularidade) aprovada.
- Reprovadas: ver planejamento/provas-falhas.md.
- Lote 94 (paradigma) aprovado; lote 5 = mesa-resto (Mesa 311/354); lotes 6–8 = krenko, lathril, edgar (exemplos). Reprovadas abertas: ver provas-falhas.md.
- Lote 9: banco30.test.ts (mais frequentes do banco de 30: choques, fetches, check lands, Counterspell, Rift…).
- A investigar: Rhystic Study — oponente conjura Bolt sem mana sobrando e eu não comprei (pode ser o caso, não confirmado).
- 10/12 ~21h: conserto-provas @ 1444458c provado (12 linhas → PROVADA em provas-falhas.md); lote 10 = banco30-equip.test.ts
  (equipamentos da Cloud: 35 verdes; reprovadas Puresteel Paladin, Akiri, Spire of Industry → WRAITHSEER); lote 95 do SPIRITSEER
  aprovado (Capstone, Bolas God-Pharaoh, Wrenn and Realmbreaker; em lotes-spiritseer.test.ts). Testada 564/4032.
- Ajudantes novos: equipar = última habilidade ativada oferecida (Shadowspear tem {1} antes); o grimório da cena é de Wastes
  (busca de básico pega Wastes); topo do grimório = fim do array (e.por empurra); modo escolhe por o.m.
## Próximo
1. Provar de novo as 15 reprovadas quando o WRAITHSEER devolver o hash.
2. Banco de 30 por frequência: `node ferramentas/testada.mjs --faltam banco30`.
