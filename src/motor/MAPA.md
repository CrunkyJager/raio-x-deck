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
| `estado.ts` | só o índice: importa as partes de `estado/` | — |
| `estado/base.ts` | cores, zonas, carta do banco, caches de tipo e cor, faces, `TRAVA` | 712, 613 |
| `estado/dados.ts` | `M.dadoDe` (o que o objeto é agora) e as camadas, lote e índice do campo | 613 |
| `estado/pt-base.ts` | P/R base de estática com filtro ou de equipada (ptDefinido), número fixo ou contagem lida na hora (Aettir and Priwen, Porcelain Gallery) | 613.4b |
| `estado/sub-de.ts` | camada 4: estática continuo com `subDe` ganha os tipos de criatura de outro objeto (o último com junta ultimo), somando aos seus (Duplicant) | 613.1d, 205.3m |
| `estado/zonas.ts` | novo jogo, objetos, mover de zona, fasear, proibições | 400, 702.26 |
| `estado/ultima-info.ts` | última informação da criatura que saiu do campo (P/R, controlador, palavras-chave: `M.ultimaDe`) e a presa à fonte do gatilho (`M.presaRef`; conta `{de:'equipada'}`, fonte 'equipada': Fiendlash, Pain for All) | 608.2h, 113.7a |
| `estado/completado.ts` | completado (lealdade a menos por {P} pago com vida, `M.lealEntra`), permanente que vira ficha predefinida com as habilidades dela (`M.atvFichaDe`, Vraska −2 → Tesouro) | 702.150, 111.10 |
| `estado/jogo.ts` | descartar, vida, poder/resistência, anexos, estáticas | 120, 208, 301.5 |
| `estado/leituras.ts` | leituras pequenas dos filtros e alvos; `M.perdaTempTs`: "perdem todas as habilidades até o fim do turno" vindo de efeito temporário (Final Showdown, Sudden Spoiling; conjunto preso na resolução) | 613.1f, 611.2c |
| `estado/equipar-dado.ts` | equipar dado por camada vira habilidade ativada (Puresteel Paladin: "equip {0}") | 702.6, 613.1f |
| `estado/dano-combate.ts` | dano de combate pelo poder ou pela resistência (Huatli: estática danoPelaResist); kw danoComoNaoBloqueada (Zilortha) | 510.1a, 510.1c |
| `estado/poder-tripular.ts` | poder que conta para tripular e selar (Piloto do Prodigy's Prototype e do Country Roads: estáticas tripulaComMais/selaComMais); maior poder das criaturas do jogador | 702.122a, 702.171a |
| `estado/substzona.ts` | substituições de cemitério/morrer (a escolha do afetado, 616.1), comandante indo à mão/grimório (pergunta `cmdMao`), anular com exílio | 614.1a, 616.1, 903.9b |
| `estado/compras.ts` | comprar, substituições de compra, dragar, milagre | 121, 614.1a, 702.52, 702.94 |
| `estado/habilidades.ts` | palavras-chave, habilidades ativadas e desencadeadas que o objeto tem | 113, 702 |
| `estado/filtros.ts` | `M.bate` (filtros), `M.objetosQue`, `M.qtd`, condições | 109, 608.2 |
| `estado/mundo.ts` | regra do Mundo: dois ou mais permanentes Mundo, só o mais novo fica (ação de estado, chamada pelo turno.ts) | 704.5k |
| `estado/tipos-comum.ts` | tipos de criatura, "tipo em comum", tipo escolhido | 205.3m, 702.73a |
| `estado/filtros-hab.ts` | filtros de poder/resistência (poderAcimaBase, resistAcimaPoder) e de habilidade ativada (comHabMana, comAtvVirar) | 605.1a, 602.1 |
| `estado/auras.ts` | Aura que mira objeto ao conjurar e ao resolver, anexar `anterior`/`virarAura`, destruir guardando como estava | 303.4a, 608.3a/b, 608.2h |
| `qtd-diferenca.ts` | o que a quantidade soma e subtrai depois da conta: `soma` (número ou contada) e `menos` ("equal to the difference", Ancient Cellarspawn) | 107.1 |
| `fx/escolher-bloqueios.ts` | op escolherBloqueios: quem resolve declara os bloqueios dos defensores só neste combate, sem obrigar (Odric, Master Tactician; fica em e.turno.combate) | 509.1 |
| `combate-atrai.ts` | requisito do atacante "must be blocked if able" (est `deveSerBloqueada`, Anzrag): o defensor não fecha sem bloqueá-lo; IA básica `M.bloqueioDevido` | 509.1c |
| `estado/barra-kw.ts` | "can't have or gain [palavra-chave]" numa estática contínua (`barraKw` com `tiraKw`): a perda vence qualquer timestamp e o marcador (Archetype of Imagination) | 613.1f, 613.7 |
| `contagem.ts` | a forma única de contar ("quantas criaturas…") | 107 |
| `mana.ts` | reserva, fontes, pagar custos, imposto do comandante | 106, 601.2g, 605, 903.8 |
| `mana-plano.ts` | o plano automático de mana (quais fontes virar; fonte sem {T} — vida, vire outra permanente — entra uma vez por uso possível, campo `uso`), fontes-filtro (Signet, Selvala: custo em mana, pagas com o que já entrou; Spire of Industry: vida), a dor das fontes (Karplusan, Talisman), est multiplicaMana (Nyxbloom Ancient: permanente virada para mana produz ×N) | 605.3, 106.4, 614.1a |
| `mana-vida.ts` | símbolo colorido que pode sair em 2 de vida (estática vidaPorCor: K'rrik em todo custo; com f e qtd só N símbolos das mágicas que batem: Defiler of Vigor) | 107.4f, 601.2b |
| `mana-reducao.ts` | redução de custo com prazo: estática reduzCusto dada por efeitoTemporario (Will Kenrith −2), lida no reducoes do mana.ts; o 'voce' é quem recebeu | 601.2f, 611.2a |
| `mana-custo.ts` | fonte de mana cujo custo extra é pago com ela mesma (exilar esta, tirar marcador dela, '{1}, {T}, sacrifique esta', pôr marcador nela) entra no plano automático (Ether, Chromatic Star, baterias, Vivid, depletion) | 605.3, 118.3 |
| `mana-sac.ts` | fonte de mana que sacrifica outra ficha não criatura (Gilded Goose: Comida) entra no plano, por último; criatura fica para a IA (manaEsc) | 605.1a, 605.3a |
| `talvez.ts` | quem responde o "pode" de um efeito (`M.quemDecide`: "its controller may search" = o controlador; `decide:'voce'` = você) | 608.2d |
| `efeitos.ts` | o executor (`M.executar`), substituições (o que cada uma aceita), fichas, quantidade | 608, 614, 111 |
| `substdano.ts` | substituição e prevenção de dano (`M.substDano`): dobrar, somar (número ou contado), metade, teto, prevenir | 614.1a, 615, 616.1 |
| `fx/desviar-dano.ts` | op `prevenirDeFonte`: "a próxima vez que uma fonte à sua escolha causaria dano a você neste turno" (Deflecting Palm): escudo de uma vez em `e.efTemp` (`_fonte`, `_uma`) e o dano evitado volta no controlador da fonte (`devolve`); op `prevenirProximo`: escudo de N pontos no objeto alvo (Eiganjo Castle), gasto por `M.gastarEscudoPontos` | 615.7, 609.7a, 615.5, 615.7 |
| `substeventos.ts` | substituições de ações sem zona nem dano: proliferar N vezes (registra no `SUBST` de efeitos.ts) | 614.1a, 616.5 |
| `entrada.ts` | entrar no campo: `M.decidirEntrada` (pergunta) e `M.aplicarEntrada` (mexe) | 110.2, 614.1c, 614.12 |
| `fx/numero.ts` | op numeroSecreto (cada jogador escolhe um número em segredo) e os quem numMaior/numNaoMenor (Wheel of Misfortune) | 101.4 |
| `fx/magia-pilha.ts` | a mágica que já está na pilha muda: op dobrarX (Unbound Flourishing) e est copiaMais, a cópia a mais lida no copiarMagica (Twinning Staff) | 107.3, 614.1a |
| `fx/proliferar.ts` | op proliferar (N vezes, Tekuthal): a fila e a rodada ficam no ctx e cada rodada fecha uma etapa, senão a escolha de uma rodada se repete na seguinte | 701.34 |
| `fx/adaptar.ts` | op adaptar N (só põe os +1/+1 se não há nenhum) e op proximaAdaptacaoLivre (o.adaptaLivre = turno: a próxima adaptação desse turno ignora os marcadores; Biomancer's Familiar) | 701.46 |
| `fx/origem-gatilho.ts` | origem do efeito na resolução: M.resolvendoGatilhoDe (item com hab.gat, inclusive atrasado) e est gatilhoNaoTiraFicha lido em M.naoSacrificavel e no M.mover para o exílio (The Master, Multiplied) | 603.7, 701.21 |
| `fx/dobrar-marcadores.ts` | op dobrarMarcadores: cada tipo de marcador de permanentes (em) ou de um jogador (quem) dobra (Deepglow Skate, Aetheric Amplifier) | 701.10e |
| `fx/descobrir.ts` | op descobrir (701.57), cascata (702.85) e soFiltro: exila do topo até a 1ª que bate em f, terreno incluso; fundoCom 'anterior': o exilado pelo efeito anterior vai junto ao fundo (Possibility Storm) | 701.57, 702.85 |
| `fx/ripple.ts` | op ripple (revela N do topo, conjura de graça as de mesmo nome, resto no fundo; Thrumming Stone) e M.gatCascRipple, os gatilhos de cascata e ripple que o PROC.conjurar põe na fila | 702.60, 702.85 |
| `fx/repetir.ts` | op repetirTalvez: "you may repeat this process" (Ad Nauseam), `enquanto` (Cultivator Colossus), `perguntaTambem` (condição E pergunta: "if you roll 15 or higher… you may roll again", Delina) e `juntaCriadas` (criadas = as fichas de todas as voltas) | 608.2c |
| `pilha/suspender-ganho.ts` | anular com `para:'exilio'` e `suspender N`: exilada com N marcadores de tempo e, sem suspender, ganha suspender enquanto estiver no exílio (Delay) | 702.62a/b |
| `pilha/alvos-par.ts` | viabilidade das restrições ENTRE alvos (ctrlDiferentes, porJogador/porOponente, vmDiferentes, mesmoJogador) com mínimo ≥ 2: o temAlvos conta os que dá para escolher juntos | 601.2c, 115.3 |
| `pilha/alvo-hab.ts` | habilidade na pilha como alvo: quem controla, ativada/desencadeada, fonte (f 'habilidade' e f filtro + hab, Spider-Sense) | 115.1, 115.4 |
| `estado/topo.ts` | topoDe(g, n): as N do topo, do topo para baixo; N ≤ 0 = nenhuma (g.slice(-0) era o grimório inteiro). Toda leitura do topo (cavar, vidência, vigiar, revelar/olhar) passa por aqui | 107.3, 701.16 |
| `fx/*.ts` | a biblioteca `H`, um arquivo por família: zonas, conjurar, permanentes, controle (op ganharControle: troca, ao acaso, jogador alvo), temporario (op efeitoTemporario, T18; gatilho com `quem: alvoJogador` só em emblema, Ob Nixilis Reignited; `M.gastarGrupo`: `umDoGrupo` e `umPorTipo` do `jogar`), animar (T18), marcadores, jogo, topo (op `trocarTopo`: paga vida e troca as N do topo, Lim-Dûl's Vault), mover-se (mover com `paraSe`: as que batem vão para outra zona, Deadbridge Chant), videncia (vidência e vigiar; evento `videnciaFundo` com n, The Temporal Anchor); `anexada.ts` = ficha que entra presa (`token.anexadaA`, Stangg) | 608 |
| `gatilhos.ts` | habilidades desencadeadas | 603 |
| `gat-estado.ts` | gatilho de estado ("when … has no ice counters", Dark Depths): lido depois das ações de estado, uma vez enquanto pendente ou na pilha | 603.8 |
| `fx/aproveitar.ts` | harness (The Soul Stone): aproveitada até sair do campo; o ∞ lê se {palavra:'solved'} | — |
| `fx/porjogador.ts` | mover com porJogador: uma escolha na zona de cada jogador, entram juntas (Breach the Multiverse) | — |
| `fx/paradigma.ts` | paradigma: exila ao resolver e cria o atrasado que se repete (`sempre`) em cada primeira principal sua | 702.192a |
| `gatilhos-kw.ts` | gatilhos de palavra-chave: resguardo, proeza, suspender | 702.21, 702.108, 702.62 |
| `atrasados.ts` | gatilho atrasado: o que aceita e o mem que leva (lembradas, anterior, alvos) | 603.7 |
| `pilha.ts` | o processo com perguntas (`PROC`): conjurar, ativar, resolver | 405, 601, 602, 608 |
| `pilha/permissoes.ts` | de onde se pode jogar (cemitério, topo, flashback, fuga) | 601.3 |
| `pilha/flash-dado.ts` | flashback dado a cartas do cemitério: efeito temporário (Past in Flames) ou estática de permanente (Lier) | 702.34a |
| `pilha/pagar-vida.ts` | custo de mana fora da conjuração (imposto de combate, "a menos que pague"): phyrexiano em 2 de vida só no que falta (`planoPagar`, `pagarComVida`); `vidaPhy` (a vida que o plano pode gastar) e `TETO_VIDA` | 107.4f, 508.1d |
| `pilha/espera.ts` | Mesa: humano não passa sozinho (M.esperaHumano) | 117 |
| `pilha/alvos.ts` | alvo legal, alvos possíveis | 115 |
| `pilha/custos.ts` | custo físico, plano de mana, X máximo | 601.2f–h |
| `pilha/pagar.ts` | escolher e pagar custos, impostos por alvo | 601.2g–h |
| `pilha/mira.ts` | reduções de custo ao mirar (Professor Hojo, Strong Back): `reducaoAlvo`, `temReducaoMira` | 601.2f |
| `pilha/pagar-mao.ts` | pagamento de mana escolhido à mão pelo humano (`J.pagaAMao`, pergunta `pagarMana`); phyrexiano: mana ou vida é escolha de quem paga (pergunta `vidaFir`, do menor total de vida ao maior) | 601.2g–h, 106.4, 107.4f |
| `pilha/convocar.ts` | convocar: qual criatura paga qual símbolo (`ordemConvocar`: emparelhamento máximo cor ↔ criatura, as que não dão mana antes) | 702.51a |
| `pagar-simbolos.ts` | conta pura "esta reserva paga estes símbolos?" (motor e tela usam a mesma) | 107.4, 601.2h |
| `pilha/custosalt.ts` | flashback com vida a mais, freerunning (`kw corridaLivre`), soma das reveladas no custo adicional | 702.34a, 702.173a, 601.2b |
| `pilha/desanexar.ts` | "desanexe um Equipamento desta" como custo de habilidade (Captain America): escolhido antes dos alvos, o valor dele divide o dano (`conta de 'desanexadas'`) | 602.2b, 701.3d, 601.2d |
| `pilha/tirar-marcadores.ts` | "remova três marcadores de entre outras permanentes suas" como custo de habilidade (Tekuthal): `custo.tirarMarcadores = {f, qtd}`, qualquer tipo, escolhidos um a um | 602.2b, 118.3, 122.8 |
| `pilha/blitz.ts` | blitz: da carta (kw) ou dado por permanente (est `darBlitz`, Henzie: {1} a menos por vez que o comandante foi conjurado do comando); ímpeto, compra ao morrer, sacrifício na etapa final | 702.152 |
| `pilha/sacrificarX.ts` | "sacrifique quantas quiser" como custo adicional de mágica (Plumb the Forbidden) e a conta das sacrificadas | 601.2b |
| `pilha/xAlvo.ts` | X anunciado ao ativar com alvo que depende dele ("with mana value X"): −X, {X} e "Pay X {E}" só oferecem X com alvo legal; a viabilidade usa o 1º X viável (`M.listarXAlvo`) | 602.2b |
| `pilha/opcoes.ts` | chute, prole, sobrecarga, alternativos, replicar | 702 |
| `fx/revela-mao.ts` | mostrar a mão a quem escolhe o descarte (Pelakka Predation) | 701.16, 701.9 |
| `pilha/presente.ts` | presente: o que o oponente prometido recebe (carta, Peixe, Tesouro, turno extra) | 702.174 |
| `pilha/escolher.ts` | escolher alvos | 601.2c |
| `pilha/entre-alvos.ts` | vínculo entre alvos (doJogadorDe, juntoDe: Goblin Welder) | 608.2b |
| `pilha/modos.ts` | modos: viáveis, custo por modo (Spree, Tiered, Escalate) no podeConjurar, escolha (repetir, pontos) | 700.2, 601.2b, 601.2f |
| `pilha/dividir.ts` | dividir N entre os alvos ao conjurar; o N é o do efeito cuja condição vale (Shatterskull: X≥6 é 2X) | 601.2d |
| `pilha/copia.ts` | cifrar e cópia de mágica na pilha | 702.99, 707.10 |
| `pilha/conjurar.ts` | se pode conjurar e por quais faces e caminhos | 601, 715, 709 |
| `pilha/prioridade.ts` | opções de prioridade e o laço de passar | 117 |
| `pilha/manaesc.ts` | mana com escolha no custo (altares, Gilded Goose), mana restrita | 605.3, 106.6 |
| `combate-bloqueio.ts` | quem pode bloquear quem, bloquear uma a mais (bloqueiaMais), bloqueio obrigatório | 509.1b, 509.1c |
| `combate.ts` | atacar, bloquear, dano de combate, palavras-chave de combate | 506–511, 702 |
| `protecao.ts` | proteção de (cor, tipo, tudo, multicolorida, fora da identidade; `f` = filtro lido no objeto fonte: Geyadrone Dihada) | 702.16 |
| `turno.ts` | início, mulligan, fases, ações baseadas em estado, jogador que sai | 103, 500–514, 704, 800 |
| `ajuste.ts` | `M.ajustar`: corrigir a mesa à mão na Mesa (vida, veneno, marcador, virar, mover de zona) com a prioridade aberta; sem substituição nem gatilho, depois as ações de estado | 704 |
| `mao-max.ts` | tamanho máximo de mão (est maoMax de voce, cadaJogador e cadaOponente) | 402.2 |
| `quem-sem-em.ts` | quem controlador/dono sem em: o objeto do evento (gatilho) ou o 1º alvo | 608.2c |
| `desvirar.ts` | etapa de desvirar: o que desvira (naoDesv, naoDesvira, podeNaoDesvirar: storage lands) e os tetos maxDesvirar (Winter Orb, Static Orb) | 502.3 |
| `masmorras.ts` | infectar e veneno, masmorras, iniciativa, monarca | 309, 701.49, 702.90, 727 |
| `agentes.ts` | respostas simples às perguntas (a IA de verdade é outra tarefa) | — |
| `busca.ts` | qual carta o agente pega na busca: terreno da cor que falta, senão valor Raio-X (`ia/valor.ts`) | 701.19 |
| `ia/dragar.ts` | a IA na pergunta 'dragar' (Life from the Loam) e nas trocas de compra com opções (Abundance: terreno/não-terreno). Saiu de agentes.ts (29/12) | 702.52a |
| `ia/agente.ts` | T21: a IA que joga (`M.agenteIA`, `M.agenteDe(nome)`); a arena escolhe por lugar com `cfg.agentes` (padrão: básico). Régua: `ferramentas/ia-regua.mjs` | — |
| `ia/avaliar.ts`, `ia/valor.ts` | nota da posição (T09: `forca`/`avaliar`; T21: `forcaIA`/`avaliarIA` somam o valor Raio-X das cartas, lido de `perfilBanco`, com os pesos de PESO_K) | — |
| `ia/politica.ts` | T21: política barata, um passo à frente (`decidirAcao`/`escolherOlhando`: clona, responde cada opção, o básico joga até o fim do turno (5.1), `avaliarIA` dá a nota, troca só com ganho > MARGEM; `decidirAlvo`: mira o objeto de oponente que mais pesa) | — |
| `ia/montecarlo.ts` | T21 pedaço 4: Monte Carlo nas decisões grandes (`ehGrande`: conjurar carta de valor ≥5, era 3 até a 5.1; `determinizar` sorteia a mão oculta, movido da Mesa; `escolherMC`: 2 mundos pareados, o básico rola até o fim do turno do próximo jogador; `clonarLeve`). Entra só quando as 2 melhores notas ficam a menos de PERTO, 1 vez por turno (com 3 mundos e 2 vezes: ×3,6 no tempo e o mesmo Δ) | — |
| `ia/combate.ts` | T21 5.2: atacar e bloquear pelo passo à frente (`decidirCombate`: a do básico, pronto, todos e cada ataque/bloqueio); `decidirMulligan` pela mão (terreno + ramp barato, o que conjura até o 3º turno) | — |
| `ia/motivo.ts` | T21 pedaço 5: o motivo em português de cada decisão (`motivoAcao`: nota de cada opção no passo à frente ou média do Monte Carlo; `motivoAlvo`: por que mirou outro alvo) e `rotuloOp` (movido da Mesa). Vai para o registro com `M.log(e, nome, 'pensa:', texto)`; o narrador ainda ignora | — |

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

   Arquivo grande se divide por família, **em camadas sem ciclo**: a parte de baixo não importa a de cima.
   Use `ferramentas/divide-modulo.py <raiz> <arquivo> --plano A-B:destino.ts ...`. Ele mede o que cada trecho usa,
   recusa ciclo e recusa `let` alterado em outro arquivo (import é só leitura; trava compartilhada vai em objeto, como `TRAVA`).
   `src/motor/testes/tamanho.test.ts` é a catraca: a BASE só desce.
4. Comentário explica **a regra**. A carta aparece só como exemplo.
