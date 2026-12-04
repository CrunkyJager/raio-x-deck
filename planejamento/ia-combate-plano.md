# ia-combate — plano (BONESINGER, 04/12/2026)

Pedido do Felipe (04/12): a IA passa a decidir também no combate e deixa de gastar toda a mana na principal quando vale segurar.

## Onde a IA decide hoje
- `src/motor/ia/agente.ts`: `acao` → `decidirAcao`; `alvo` → `decidirAlvo`; `atacar`/`bloquear` → `decidirCombate`; resto → básico.
- `src/motor/ia/politica.ts:45` (`decidirAcao`): só olha à frente com **a vez dela, passo `principal*` e pilha vazia**. Fora disso devolve a resposta do básico.
- `olharAFrente(e,p,k,basico,soCombate)`: clona, responde k, deixa o básico jogar até o fim do turno (ou do combate, com `soCombate`) e dá `avaliarIA`. `escolherOlhando` compara as opções (MARGEM 0,004; Monte Carlo quando fica PERTO e a decisão é grande; orçamento `OLHADAS_TURNO` = 12 por turno).
- Básico (`src/motor/agentes.ts:71-140`, pergunta `acao`): terreno → mágica mais cara → equipar/selar/tripular/nível… → `{T}`/lealdade. **Habilidade de mana sem `{T}` (bombeio `{R}: +1/+0`) ele nunca ativa**, e instantânea com alvo no próprio turno ele conjura já na principal.
- O combate tem prioridade em todo passo (`turno.ts`: `atacantes`/`bloqueadores`/`dano` fazem a ação do turno e depois a prioridade normal), então a pergunta `acao` já chega à IA depois do bloqueio declarado; hoje ela só repassa ao básico.

## O que muda (pedaços)
1. **Este plano.**
2. **Agir nos bloqueadores.** Em `decidirAcao`, além da principal: na vez dela, passo `bloqueadores`, pilha vazia e bloqueio já declarado (`e.turno.combate` com `bl` de todos os defensores), as candidatas são "passar" + cada `ativar`/`conjurar` (instantânea) com chave única. `olharAFrente(..., soCombate=true)` mede até o fim do combate; ganha quem dá mais nota (o dano entra na vida/força dos oponentes no `avaliarIA`). Ativações repetidas (bombeio `{R}` cinco vezes) seguem uma a uma: cada nova pergunta é outro passo à frente, limitado por `MAX_ATV` e pelo orçamento de olhadas (o combate ganha um orçamento próprio pequeno para não roubar o da principal).
3. **Segurar a mana para depois do bloqueio.** Na principal 1, quando a opção do básico é instantânea/ativação que também caberia depois do bloqueio (bombeio, truque de combate), a IA compara "fazer agora" × "passar e fazer no bloqueio" com o passo à frente atravessando o combate (o básico do clone, no bloqueio, usa a regra do pedaço 2 → precisa de um agente de clone que já seja a política de combate barata, sem Monte Carlo).
4. **Reserva de mana para o turno dos outros (acréscimo do Felipe).** Regra barata: no fim da principal 2, mão com contramágica (`anular`) ou remoção instantânea → a IA deixa de jogar o que custaria a mana dela se o que deixa de jogar vale menos (`valorCarta`/nota). No turno do oponente o básico já conjura instantânea com alvo; falta conjurar contramágica na pilha do outro (conferir em `agentes.ts` se já responde à pilha).
5. **Monte Carlo atravessando o turno do oponente**, só em decisão grande (`ehGrande`), de olho na CPU (R4 ≤ ×3).

## Caso de prova
- Omnath, Locus of Mana (o SPIRITSEER põe no banco). Até lá: **Scourge of Valkas** (`{R}: +1/+0`) e **Knight of the Ebon Legion** (`{2}{B}: +3/+3`), que já estão no banco.
- Teste no Vitest (`src/motor/ia/combate-acao.test.ts`): mesa montada com a criatura atacando sem bloqueio e 3 terrenos desvirados → a IA bombeia depois do bloqueio e o oponente perde mais vida que com o básico; com a criatura bloqueada por uma 4/4 → bombeia até matar o bloqueador ou passa, conforme a nota.
- Pedaço 4: deck azul com contramágica guarda a mana em X% das vezes que podia (medir a % dos decks do banco de 30 com counter antes/depois).

## Régua
`raiox-pesado` para tudo: `ia-regua` e `partida IA 20 5` sem erro; a linha de base não pode piorar; tempo da IA ≤ ×3 do atual.

## Decidi sem você (revisar)
- Orçamento de olhadas separado para o combate (4 por turno) em vez de dividir as 12 da principal.
- Pedaço 3 (segurar para o bloqueio) vem antes da reserva para o turno do oponente, porque reaproveita o mesmo passo à frente.

## Andamento
- **Pedaço 2 (04/12):** `decidirAcao` abre também depois do bloqueio (`ehDepoisDoBloqueio`); orçamento à parte `OLHADAS_COMBATE` = 8. Achado no caminho: `olharAFrente` parava a troca de turno só entre perguntas; sem pergunta no meio (sem mana) o motor andava até a principal do turno seguinte e a compra do oponente entrava só na opção que gastava a última mana. A parada agora vai também para dentro do `M.responder`.
- Truque de combate (`ehTruqueDeCombate`, pelo `fx` da carta: só `modificar`/`efeitoTemporario` até o fim do turno, sem `{T}`) não entra como candidata na principal 1: espera o bloqueio. O agente do clone (`comTruques`) bombeia o atacante depois do bloqueio quando ajuda (sem bloqueio, ou para matar/sobreviver ao bloqueador), para o passo à frente do ataque enxergar o bombeio.
- Teste: `src/motor/ia/combate-acao.test.ts` (Scourge of Valkas + 3 Mountain: básico 4 de dano, IA 7, as 3 ativações no passo de bloqueadores).
- **Pedaço 4 (04/12, adiantado: é barato e independente do 3):** `src/motor/ia/reserva.ts`. Na principal da IA, com resposta na mão (instantânea com `anular`, ou instantânea com alvo que destrói/exila — lido do `fx`), a jogada do básico que deixaria de caber junto com a resposta só sai se vale mais que ela (`valorCarta`); senão a IA joga a mais cara que ainda cabe junto, ou passa. No turno dos outros o básico já conjura instantânea com alvo (a contramágica entra quando há mágica na pilha). Teste: 3 Island + Counterspell + Darksteel Myr → o básico baixa o Myr, a IA guarda.
- Achado: no valor Raio-X, Counterspell (0,56) vale menos que Divination (0,8): a reserva só segura contra carta de pouco valor. Se o Felipe quiser segurar mais, o peso de `anular`/remoção em `PESO_K` é o botão.
- **Truque instantâneo (04/12):** Giant Growth e afins (instantânea com alvo, `fx` só bônus até o fim do turno) também esperam o bloqueio, em qualquer passo do próprio turno (o básico conjurava na principal, no início do combate e na declaração de atacantes).
- **Régua (04/12, N=50 semente 7):** ramo R1 Δ +15,5 × main +16,0 (ruído ±7); R2 igual; R4 erros 0, IA 2537 × 2729 ms/partida. Partida IA Stangg 20 5: erros 0. Os 4 decks de exemplo quase não têm bombeio/contramágica: a régua mostra que nada piorou, não o ganho (o ganho está nos testes).
