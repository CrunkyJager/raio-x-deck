# Mapa do motor

Leia isto antes de mexer no motor. As regras de trabalho estão no fim.

## Como uma carta vira jogo
1. **A carta é dado**: `banco/cartas/<nome>.json` (formato descrito em `src/tipos/carta.ts`). Nenhuma carta é código.
2. A carta é montada com **peças**:
   - `fx`: efeito (82 tipos)
   - `gat`: gatilho
   - `est`: efeito estático
   - `atv`: habilidade ativada
   - `subst`: substituição
   - `kw`: palavra-chave

   Peças menores entram dentro delas: filtro, alvo, quantidade, condição.
3. **Um único executor** (`M.executar`, em efeitos.ts) olha o `op` de cada efeito e chama a função dele na biblioteca `H`.
4. **Uma peça que o motor não conhece faz a carta NÃO ser oferecida** (`M.fxSuportado`). É melhor não jogar a carta do que jogar errado.
5. **O núcleo nunca decide.** Toda escolha vira uma pergunta (`e.perg`), e quem responde é o agente: a IA ou o jogador na Mesa.

## Arquivos
| Arquivo | O que faz | Capítulos da CR |
|---|---|---|
| `nucleo.ts` | o objeto `M`, onde cada módulo pendura as suas funções | — |
| `estado.ts` | estado do jogo, zonas, objetos, filtros, condições, camadas | 400, 613, 700 |
| `contagem.ts` | a forma única de contar ("quantas criaturas…") | 107 |
| `mana.ts` | reserva, fontes, pagar custos, imposto do comandante | 106, 601.2g, 605, 903.8 |
| `efeitos.ts` | a biblioteca `H` de efeitos, substituições, fichas, quantidade | 608, 614, 111 |
| `gatilhos.ts` | habilidades desencadeadas | 603 |
| `pilha.ts` | prioridade, pilha, alvos, conjurar, ativar, resolver | 117, 405, 115, 601, 602, 608 |
| `combate.ts` | atacar, bloquear, dano de combate, palavras-chave de combate | 506–511, 702 |
| `turno.ts` | início, mulligan, fases, ações baseadas em estado, jogador que sai | 103, 500–514, 704, 800 |
| `masmorras.ts` | infectar e veneno, masmorras, iniciativa, monarca | 309, 701.49, 702.90, 727 |
| `agentes.ts` | respostas simples às perguntas (a IA de verdade é outra tarefa) | — |

## Portas únicas (um só caminho para cada mudança de estado)
- **Marcadores** em permanente: `M.porMarcadores`. Em jogador: `M.marcadorJogador`. Assim, Doubling Season, Hardened Scales e Darksteel Angel valem para qualquer carta.
- **Vida**: `M.ganharVida` / `M.perderVida`. **Veneno**: `M.marcadorJogador`.
- **Dano**: `M.substDano`, depois `M.danoEm` (em permanente) ou `M.danoJogador` (em jogador).
- **Mudar de zona**: `M.mover`. **Entrar no campo**: `M.entrarPermanente`. **Controle**: pela camada 2 ou por `M.mover`.
- **Contar**: `M.contar`. Não crie um nome de contagem novo.
- **Fichas**: `M.criarFichas`.

`src/motor/testes/portas.test.ts` trava escrita direta fora dessas portas.

## Regras de trabalho
1. **Carta nova** usa peça que já existe. Se faltar algo:
   - ou cria uma opção **genérica**, com o número da regra da CR no comentário;
   - ou a carta fica "sem suporte".

   Nunca um `if` pelo nome da carta, e nunca uma opção que só aquela carta usa.
2. **Mudança de estado** passa pela porta dela, nunca direto.
3. **Tamanho**:
   - arquivo com até cerca de 400 linhas;
   - linha com até 160 caracteres;
   - uma instrução por linha.

   Arquivo grande se divide por família.
4. Comentário explica **a regra**. A carta aparece só como exemplo.
