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
## Próximo
1. Lote 94 do SPIRITSEER (motor-faltas-94 @ ed8a3391: paradigma) e as 13 reprovadas quando o WRAITHSEER devolver.
2. Resto das masmorras (Ashiok, Knowledge Exploitation, Replicating Ring, Skull Raid, Withercrown, Alora, Candlekeep Sage, Dungeon Delver…).
3. Mesa: masmorras.txt (Safana + Dungeon Delver), Voja, Wilhelt, Stangg, Ultra Magnus; depois exemplos e banco30 por frequência.
