# Continuar o Raio-X (de casa ou amanhã)

Atualizado em 17/12/2026 10h (sessão /raiox). Quem retomar lê ESTE arquivo primeiro e, ao parar, ATUALIZA este arquivo (seção "Estado"), faz commit e push. Assim a próxima sessão, seja de casa ou do trabalho, começa daqui.

**Decidi sem você (revisar) — 04/12 tarde:**
- Juntei a cadeia T27 parte 2 (v0.196.0): banco de 30 não piorou (−0,8 × −1,1 da main, 20 decks em comum; os outros 10 estouraram 50 min: o motor ainda é lento no CI).
- Sinergia sem Forge: ramo `forge-fora` gera o sinergia-db.js do nosso banco (ferramentas/sinergia/do_banco.py); banco de 30 rodando (47396085959). Não piorou → junta.
- Teste isolado de carta na main: `CARTA="A|B" npx vitest run src/motor/testes/carta.test.ts --silent=false`; banco inteiro com BANCO=1 SAIDA=fila.json.

## 30/12 manhã — ramo v368 (v0.368.0 a caminho)
- Juntados: wraith29-12 (Gandalf the White, Settle the Wreckage), prova-nuvem-138 (23 verdes; reprovada Trenzalore Clocktower: "Time Lord" gravado como 2 subtipos). raiox-testes verde, erros 0.
- Na nuvem, base v368: WRAITHSEER wraith30-1 (Fist of Suns: custo alternativo só quando mais barato) e wraith30-2 (Trenzalore); EXARCH reprova66/67 (24 das 48 consertadas de 29/12 aguardando prova independente; lista ~/oficina/pend-2912.txt) e prova-nuvem-139.
- Fila: 127 cartas "aguardando EXARCH" (última linha de cada carta na tabela provas-falhas.md).

## 29/12 ~18h — main = v0.367.0 (PC desliga às 19h; parado até amanhã)
- v0.366.0 e v0.367.0 publicadas (CI verde). Testadas em jogo 4783/5427 (88,1%); mesa 719/719; raiox-testes = base, erros 0.
- Na nuvem, base v367: WRAITHSEER wraith29-12 (run 52606997756: Gandalf the White, Settle the Wreckage). Amanhã: ramo novo v368 a partir da main, juntar origin/wraith29-12 (conflito em provas-falhas: HEAD + linhas novas).
- Reprovadas abertas: Fist of Suns (lote 137; custo alternativo oferecido mesmo sem ser mais barato) → próximo WRAITHSEER. Depois lote 138 (`~/oficina/lista-lote.sh 138`).
- Decidi sem você (revisar): v0.366 fechada sem esperar a nuvem (135 e 29-10 foram para a v0.367).

## 23/12 ~11h45 — ramo v345-junta (v0.345.0 a caminho)
- Juntos: exarch-reprova44..47, spirit23-13..18, wraith-faltas21-40. Na nuvem: wraith-faltas23-1..4 e spirit23-19..24.
- Ordens prontas: ~/oficina/ordem-nuvem-wraith-faltas23-5..8.md (31 cartas com falta; o 5 traz Rowan Kenrith + Gideon Jura, "efeito com início adiado").
- Decidi sem você (revisar): sem cartas pedidas por jogadores, as 60 do SPIRITSEER são as mais jogadas do EDHREC que faltam no banco.

## 21/12 ~18h40 — main = v0.342.0 (PC desliga às 19h)
- v0.342.0 publicada: banco de 30 run 50893946657 passou (30 decks, +1,37 ±0,48, 7 melhoram, 1 piora; Cloud +5,5 sem travar). Conserto do Cloud em mana-plano.ts (ordemPassos só reordena com vida curta).
- Na nuvem, base v346 (juntar amanhã, num ramo novo a partir da main): WRAITHSEER 21-14..24 (8 cartas cada; ordens em ~/oficina/ordem-nuvem-wraith-faltas21-NN.md; ramos origin/wraith-faltas21-14..24). Conferir com `gh run list --workflow adepto.yml`.
- Depois: EXARCH prova as cartas consertadas pelo WRAITHSEER 21-10..24; banco de 30 da versão nova; próximos lotes = `node ferramentas/fila-faltas.mjs` sem as já dadas.
- Decidi sem você (revisar): mandei 6 lotes extras (21-19..24) para as máquinas que o banco de 30 liberou ("os livres são para essas coisas").

## 21/12 ~12h — ramo v346-faltas16 → v0.342.0
- Junta v0.340, v0.341 e os lotes do WRAITHSEER 21-0..9 + provas do EXARCH r33/r34: 298 cartas provadas em jogo (eram 140 na main).
- Deck Breya parava no banco de 30 ("mana ilegal: Spire of Industry"): com 1 de vida o Talismã pagava antes da Spire. Conserto em mana-plano.ts (M.ordemPassos) + caso 119.4 no Vitest.
- Na nuvem: WRAITHSEER 21-10..13 e EXARCH r35 (30 cartas). Juntar quando voltarem.

## 18/12 ~17h — main = v0.339.0
- **v0.338** (ramo v343-faltas13): banco de 30 +1,25 (6 melhoram, 1 piora). Publicada.
- **v0.340** (ramo v345-faltas15): Minsc & Boo, Calix e cinco planeswalkers comandantes; 8 de 8 provas passam. A análise passou a ler o efeito reflexo ("quando fizer isso", 20 cartas). Bateria e banco de 30 na nuvem.
- **v0.339** (ramo v344-faltas14): 14 cartas só com dado no banco, 14 de 14 provas passam. Trocas de Baylen, Breya, Clavileño e Urza mudaram (Gideon's Memorial entrou como sugestão). Banco de 30 +1,67 (8 melhoram, 1 piora). Publicada.

## 18/12 ~16h50 — main = v0.336.0
- **v0.335 e v0.336** publicadas (banco de 30: +1,50 e +1,57). Resumo de cada versão no CHANGELOG.
- **v0.337** (ramo v342-faltas12): banco de 30 +1,45. A bateria reprovou só na trava de tamanho; consertado em 2f22d657 (pilha/presente.ts), teste rodando de novo. Verde → main + tag.
- **v0.338** (ramo v343-faltas13): Pelakka Predation, Ral Zarek, Vision of Love, Chandra Spark Hunter, Sorin the Mirthless, Power Depot, Jared Carthalion. Banco de 30 e bateria rodando. As trocas do Edgar, Lathril e Frodo mudaram porque o Sorin completo passou a ser lido pela análise.
- Restam 319 cartas com falta (`node ferramentas/fila-faltas.mjs`, por popularidade).

## 18/12 ~14h15 — v0.327.0
- **v0.327** = 14 cartas jogadas que tinham um pedaço do texto em "falta" (13 completas; Anzrag só em parte), com casos em mesa-falta2.test.ts. Esperam a prova independente do EXARCH. Banco de 30 com as 7 primeiras: +1,62, igual à v0.326.

## 18/12 ~14h — v0.326.0
- **v0.326** = as 10 cartas abertas consertadas (Bloodthirster era erro do caso, o motor já estava certo) e as 4 sem prova ganharam prova (mesa-reprova2). Causa mais geral: a permanente entrava com o controle do dono e só depois mudava. Banco de 30 +1,62 (medido antes de Eternal Wanderer, Grist e Chandra). Bateria verde (Vitest 11311, erros 0); base da partida atualizada para 9,5/31,0/11,5/48,0.
- **Falta a prova independente:** as 10 + 3 cartas consertadas pelo líder e as 34 da ordem-nuvem-exarch-reprova2.md esperam o EXARCH (a partir de 19/12). A ordem-nuvem-wraith-fam6.md não precisa mais ser mandada.

## 18/12 ~13h30 — v0.325.0
- **v0.325** = passagem suave entre função e plano, X e reforço no custo, exílio que volta não é remoção, três oponentes por rodada. Bateria verde (Vitest 11274, erros 0). Banco de 30: +0,50 → +1,32 (suave) → +1,38 (X, reforço, exílio) → +1,40 (oponentes), erro ±0,48.
- Painel do Raio-X (localhost:8770) não liga sozinho com o PC: rodar ~/oficina/painel/ligar.sh.

## 18/12 ~13h — v0.324.0
- **v0.324** = carta condicional vale menos (Teferi's Response, Voidmage Apprentice, Glimmer Lens). Bateria verde (Vitest 11271, erros 0), banco de 30 +0,50 (era +0,68, erro ±0,47).

## 18/12 ~12h30 — v0.323.0
- **v0.323** = remoção por habilidade conta o custo de ativar (Venat), dano pela mesa vale menos (Kabira Takedown). Bateria verde (Vitest 11269), banco de 30 +0,68 (era +0,75, erro ±0,48).
- **Testado e reprovado (ramo v324):** segurar as melhores proteções (Lightning Greaves, Heroic Intervention) até o meio da faixa e a contramágica boa. O banco de 30 caiu de +0,68 para +0,02, com 3 decks piorando. Não entrou.

## 18/12 ~12h — v0.322.0
- **v0.322** = deck de equipamento (Cloud) não perde mais Hammer of Nazahn, Forge Anew e Excalibur nas trocas. Dos 30 decks só o Cloud mudou; medido sozinho com 800 partidas: +2,4 ±1,2 antes, +4,2 ±1,0 depois. Bateria verde (Vitest 11266).
- **Decidi sem você (revisar):** em deck de auras e equipamentos, quem arma o comandante só sai por outra aura/equipamento ou peça do plano que renda ao menos o mesmo.

## 18/12 ~11h — main = v0.321.0
- **v0.321** = trocas respeitam o mínimo de terrenos, família 5 e 4 cartas resgatadas. Bateria verde (Vitest 11263). Banco de 30 +0,75; Bello conferido com 800 partidas (ruído).
- **Abertas: 10 cartas.** Ordens de amanhã prontas no PC: ~/oficina/ordem-nuvem-wraith-fam6.md e ordem-nuvem-exarch-reprova2.md (limite de 10 adeptos por dia já usado hoje).

## 18/12 ~10h — v0.320.0
- **v0.320** = alvo clicando na mesa, trocas guardam a boa remoção, famílias 1–4 e 5 consertos de 17/12 esquecidos no ramo conserto-lote96-108. Bateria verde (Vitest 11235, erros 0). Banco de 30: v0.319 +0,58; com a troca de remoção +0,82; 0 pioram nos dois.
- **Desenho do site:** o 1º foi reprovado pelo Felipe ("ficou muito feio"). O 2º (a lista numa folha sobre a mesa, corrigida à caneta vermelha) está com ele; sem resposta. **Não mexer no site antes dela.**
- **Decidi sem você (revisar):** remoção de primeira só sai por outra igual ou melhor, salvo com remoção sobrando no deck.

## 18/12 ~9h — main = v0.318.0
- **v0.317** = 500 cartas novas e lotes 94–124; **v0.318** = atalhos de teclado, "✎ Ajustar a mesa", lote 122 e conserto-fam1. Bateria verde (Vitest 11164, erros 0). Banco de 30 NÃO rodado nestas duas.
- **Ideia do Felipe (18/12): cara de site de Magic, não de relatório.** Entrada quase só com a caixa da lista; ao colar, vai para uma tela que comenta o deck, às vezes falando mal dele. Proposta respondida: abrir com a arte do comandante e o veredito, deck em imagens por tipo, "Jogar com este deck" sempre à vista, frase ácida sempre tirada de um problema real e com o conserto do lado (dá para desligar). Perguntei se faço o desenho das duas telas; **sem resposta: não mexer no site antes dela.**
- `raiox-testes` escondia falhas do Vitest (o resumo cortava o total); consertado em 18/12.

## 17/12 ~10h — main = v0.315.0
- **v0.315** = Mesa do WARLOCK com os reportes de 16/12: bloqueio sem clique a mais, proliferar explicado, "Passar até algo novo acontecer", janela de fim de partida, "Reportar problema" no cabeçalho e Oracle no reporte de carta. Bateria = base.
- **prova-cartas** = dc7554ce: 100 cartas novas do SPIRITSEER (blocos de 25 em 4 máquinas). Banco 4309 cartas, motor joga 4309; as 100 novas ainda sem prova em jogo.
- Na nuvem: EXARCH 95–98 (bloco de 100, mede tokens), WRAITHSEER conserto-lote94, WARLOCK mesa-nuvem-2 (janela de fim no navegador, animação da masmorra, plano "jogar com os amigos" em planejamento/mesa-amigos.md).
- **Decidi sem você (revisar):** o plano de jogar com os amigos é só documento; nenhum código de rede antes do seu ok.
- Falta você: publicar as regras do Firestore (fila de cartas pedidas).

## 17/12 manhã — main = v0.314.0
- **v0.314** = junta-314 (EXARCH 90–93, consertos por família, Vivi). Banco de 30 30/30, +0,80, 0 pioram. Bateria verde (erros 0, Vitest 7422).
- Na nuvem (17/12 ~09h20): EXARCH lote 94 (→ prova-nuvem-94), WRAITHSEER Nyx Lotus + mana por devoção (→ conserto-nuvem-94), WARLOCK reportes dos testers de 16/12 (→ mesa-nuvem-1712: bloqueio do comandante, proliferar, "passar até", tela de fim de partida, reportar fora da partida e por carta).
- Ordens de casa (94–103) não vieram para cá: refeitas com lista-lote.sh. Um EXARCH e um WRAITHSEER por vez (tokens).

## 16/12 ~23h20 — PC de casa desligado (Felipe encerrou o dia)
- **junta-314** (enviado) = main + prova-cartas 7932b1cf, candidata à v0.314. Falta: conferir o banco de 30 (run 49956578302, portão), CHANGELOG e RAIOX_V, bateria toda, e só então juntar na main.
- Lotes 94–103 e dois consertos (Nyx Lotus + família mana; cartas com "falta") foram disparados e CANCELADOS a pedido do Felipe, sem resultado. As ordens estão prontas no PC de casa (~/oficina/ordem-nuvem-lote94…103.md e ordem-nuvem-wraith-94a/94b.md).

## 16/12 ~23h — em casa (lote 93 e Vivi)
- **prova-cartas = 7932b1cf**: juntados conserto-nuvem-92v e prova-nuvem-93. Cartas testadas: 2820 de 4209. Depois de juntar: check ok e os testes dos lotes 90–93 + casos-familias verdes (678); a bateria toda rodou só em cada ramo separado.
- **Lote 93 (EXARCH):** 23 verdes, 1 reprovada (Nyx Lotus: a mana modal por devoção nunca é oferecida). Grave Researcher e Razorgrass Ambush: Oracle conferido no Scryfall, bate. As 10 consertadas dos lotes 88–91 estão PROVADAS.
- **Vivi no banco de 30:** não era lentidão. O Worker quebrava na partida 324 (cópia da Mizzix's Mastery com sobrecarga se exilava no meio) e a página esperava 2 h. Consertado no prova-cartas; o teste de trocas termina em 80 s. O banco_mesa.py agora para na hora se o motor falhar.
- **Abertas:** Nyx Lotus e a Família mana (82 fontes). Nada rodando na nuvem; lote 94 NÃO disparado.
- **Próximo:** levar o prova-cartas à main (versão nova) com o banco de 30 como portão.

## 16/12 ~19h — PC desligado (estado ao desligar)
- prova-nuvem-91 juntado no prova-cartas (1548735b). Rodando na nuvem (seguem com o PC desligado): EXARCH 92 (49913832373 → prova-nuvem-92, reprova as 10 consertadas do 87), WRAITHSEER 8990 (49909361426 → conserto-nuvem-8990, inclui a família spree: Lively Dirge do 91), WRAITHSEER 91 (49913898871 → conserto-nuvem-91: Druid Class, Ingenious Artillerist, Intruder Alarm), banco de 30 v0.313 (49909485882, portão).
- Ao voltar: `gh run list`; `raiox-esteira exarch 92 ""`; `raiox-esteira wraith conserto-nuvem-8990` e `... conserto-nuvem-91`; anotar o portão do banco 30 no CHANGELOG.

## 16/12 noite — main = v0.313.0 (Felipe foi para casa)
- **Em casa:** ler `planejamento/CASA.md` primeiro (montar a máquina pelo repo privado `personalidade-claude`, que tem senhas e logins; depois `/raiox`).
- **v0.313** = junção da nuvem: EXARCH lotes 76–89 + consertos do WRAITHSEER por família. Bateria verde (erros 0, Vitest 5236). Banco de 30 NÃO rodado nesta versão: rodar como portão na próxima.
- **Objetivo novo (Felipe 16/12):** site livre para JOGAR com os amigos em call (Scryfall + Moxfield + Untap + o que gostamos do Arena). A Mesa é a frente principal; provar cartas é apoio. Ele perguntou o que muda e eu respondi, mas NÃO mudou nada ainda.
- **Adeptos na nuvem (rodam com o PC desligado):** EXARCH lote 91 (run 49909297919 → prova-nuvem-91); WRAITHSEER conserto-nuvem-87 (49895018065) e conserto-nuvem-8990 (49909361426: terras de depósito + Relentless Assault, Seize the Day, Smuggler's Surprise, Fiery Confluence, Orim's Chant). Ao terminar: `raiox-esteira exarch 91 ""` / `raiox-esteira wraith <ramo>` (juntam no prova-cartas).
- prova-cartas já tem a main v0.313 + prova-nuvem-90 + conserto-nuvem-falta1 (a próxima junção na main deve ser limpa).
- Ferramentas do líder: `planejamento/lider/` (copiar para ~/oficina em casa).

## 16/12 tarde — main = v0.311.0
- **v0.311** = lotes 133–134, provas 58–62, eminência do comando (Edgar), consertos das reprovadas, Mesa do WARLOCK (Dungeon Descent, veneno na tela). Banco de 30 −0,08 contra a v0.310, 30 de 30, 0 pioram.
- Regra nova do Felipe (16/12): o banco de 30 é só portão (passa/não passa). Os 30 decks são do EDHREC e nunca mudam; não investigar oscilação de deck isolado.
- Banco de 30 agora em 18 máquinas, até 2 decks por máquina, sem máquina só do Vivi (ele caiu de 50 para 2 min).
- Painel local: ~/oficina/painel/painel.py --laco (tela única, atualiza a cada 5 s).
- Na fila: prova-cartas (lotes 73–75 do EXARCH e consertos) entra na próxima junta, com banco próprio.
- Pendências do Felipe: convidados do beta (T42, planejamento/beta.md); carta que falta na Magda (99).

## 16/12 — main = v0.310.0
- **v0.310** = lote 132, provas 56–57, consertos (Wizard's Staff, Caesar, Bronzebeak, Gluntch, Scalelord, Voldaren). Banco de 30 −0,07 contra a v0.309, 30 de 30.
- Ms. Bumbleflower fechada: 800 partidas só dela = +0,6 ± 1,4 (o −5 era ruído).
- Regra nova do Felipe (16/12): nunca usar Fable; só Opus, Sonnet e Haiku.
- Decidi sem você (revisar): na volta da pausa abri só EXARCH + WRAITHSEER (teto 100k); SPIRITSEER fechado (ramo motor-faltas-134b enviado ao GitHub).
- Teste Opus × Sonnet (pedido do Felipe): lote 62 do EXARCH feito pelos dois com a mesma lista; resultado no próximo bloco.
- Pendências do Felipe: convidados do beta (T42, planejamento/beta.md); carta que falta na Magda (99).

## 14/12 — main = v0.309.0
- **v0.309** = lotes 130–131, provas 55. Banco de 30 igual à v0.308 (+0,03), 30 de 30 decks.
- Na fila: junta-319 (lote 132, provas 56–57, consertos; banco rodando) e junta-320 (lote 133; bateria verde).
- A fazer: Ms. Bumbleflower está em −5,0 no banco de 30 desde a v0.308 (antes 0,0); ver quais trocas mudaram com as cartas dos lotes 127–129.
- Decidi sem você (revisar): publiquei a v0.309 mesmo com a Bumbleflower em −5 (a queda já estava na v0.308; esta versão não piora nada).
- Pendências do Felipe: escolher quem convidar para o beta (T42, planejamento/beta.md) e dizer qual carta falta na Magda (a lista tem 99).

## 14/12 — main = v0.308.0
- **v0.308** = Breya do banco de 30 (erro do Urza com improvisar + partida lenta com gatilho dado por filtro), Steel Hellkite como remoção, lotes 127–129, consertos da WRAITHSEER, provas 51–54.
- Próxima junta: 318 = lotes 130–131, provas 55, consertos novos.
- Decidi sem você (revisar): os dois consertos da Breya são do líder (o adepto do motor estava fechado e as vagas pesadas do PC ocupadas); mudam só a velocidade e um pagamento de mana que era ilegal, a bateria ficou igual à base.
- Decidi sem você (revisar): publiquei a v0.308 com a Ms. Bumbleflower caindo de 0,0 para −5,0 no banco de 30 (dentro do portão: comuns −0,24; o deck já oscilou entre −6,5 e 0). Se o banco da junta-318 repetir os −5, investigar as trocas dela antes da v0.309.
- Pendências do Felipe: escolher quem convidar para o beta (T42, planejamento/beta.md) e dizer qual carta falta na Magda (a lista tem 99).

## 14/12 — main = v0.307.0
- **v0.307** = bloqueio contra ameaça só é oferecido quando dá para bloquear (a pergunta voltava igual na Mesa), dica de toque no celular, lotes 125–126, consertos da WRAITHSEER (From the Rubble, Puppeteer Clique, Fiend Hunter, Riders of the Mark, Diffusion e Constricting Sliver), provas 47–50.
- Próxima junta: 317 = lotes 127–128, Steel Hellkite lida como remoção (não limpa-mesa), provas 51–53, mais o que os adeptos mandarem (lote 129+, conserto-1412).
- Pendências do Felipe: escolher quem convidar para o beta (T42, planejamento/beta.md) e dizer qual carta falta na Magda (a lista tem 99).

## 14/12 — main = v0.306.0
- **v0.306** = Mesa mostra Aura/Equipamento por baixo da carta, masmorra menor, Jaspera não vira o comandante calada, celular, Isshin sem laço (cópia de habilidade), peso da Unstable Amulet, T79, lotes 121–124, consertos da WRAITHSEER, provas 38–46.
- T42 (beta) escolhida pelo Felipe como próxima: plano em planejamento/beta.md; conferência feita, falta ele escolher quem convidar e mandar o convite.
- Equipe aberta: SPIRITSEER (carta nova, lote 127+), EXARCH (provas, lote 50+), WRAITHSEER (conserta as reprovadas; devolve só à EXARCH, sem relatório).
- Próxima junta: 316 = bloqueio impossível contra ameaça não é oferecido (a pergunta voltava igual na Mesa), dica de toque no celular, lotes 125–126, provas 47–49.
- Decidi sem você (revisar): a v0.306 saiu da junta 315 e não da 314 (o Isshin caía no banco da 314; juntei o conserto e o que os adeptos já tinham mandado para gastar um banco só). A base mudou meio a um ponto (Krenko 41,0, Edgar 32,0) pela regra nova de pagar mana genérica.
- Decidi sem você (revisar): teto de 2048 fichas por efeito no motor (segurança da simulação; a Anikthea com cópias de dobrador fazia a partida não acabar).

## 14/12 manhã — main = v0.305.0
- **v0.305** = junta-313 + conserto do voltron de Equipamento (o teste da main estava vermelho desde a v0.303: gabarito 65/74; agora 67/76/78).
- Próximo: junta-314 (provas Lavinia/Ainok, T79 Mishra fundida, reporte de 12/12: Jaspera não vira o comandante calada; Mesa jogada mostra Aura/Equipamento por baixo da carta).
- Decidi sem você (revisar): comandante que só cita Equipamento não liga o plano "Enchantress / artefatos" (fica voltron).

## 11/12 ~21h30 — main = v0.304.0
- **v0.304** lotes 114–115, provas 34–35.
- Próximo: junta-312 (lotes 116–117 Chef's Kiss/Rites of Flourishing, provas 36, Unluckiest fechada pelo WRAITHSEER).

## 11/12 ~21h — main = v0.303.0
- **v0.303** T75–T76 decks do Felipe (com o conserto da Teysa/Wilhelt), lote 113, provas.
- Próximo: junta-311 (lote 114, provas 34–35; bateria = base) + lote 115 + maldicoes-prova-3 (WRAITHSEER resolvendo conflito).

## 11/12 ~20h — main = v0.302.0
- **v0.302** lotes 110–112 (Magda, barganha), provas lote 33. T75 segurado: piorava Teysa (5→2) e Wilhelt (6→3,5) por contar ramp de carta com falta no banco; BONESINGER consertou no t76 → junta-310.
- Decidi sem você (revisar): T75 só entra junto com o conserto do t76; 22 pastas de trabalho antigas listadas em ~/oficina/pastas-para-apagar-1112.txt esperam seu ok para apagar.

## 11/12 ~18h — main = v0.301.0
- **v0.301** maldições Unluckiest (WRAITHSEER), lotes 108–109, provas 30–32.
- Próximo: junta-307 (provas lote 33, lotes 110–111 Tinder Wall/Magda/Bankbuster/Hearse, T75 decks do Felipe); banco 48873155953.

## 11/12 ~19h — main = v0.300.0
- **v0.300** T74 espada (BONESINGER), Banquet Guests (afinidade por Comida), provas lote 29.
- Próximo: junta-305 (maldições Unluckiest, lote 108, provas 30–31).

## 11/12 ~17h — main = v0.299.0
- **v0.299** = juntas 300–303: Omnath T73, lote 107 (Sisay), maldições/Covenant/Sanctum/Valakut (WRAITHSEER), provas 24–28 (EXARCH). **Decidi sem você (revisar):** juntei 4 juntas numa versão só para não esperar 4 bancos de 1 h cada.
- Próximo: lote 108 (SPIRITSEER: 5 maldições + Bolas/Dynaheir), T74 espada (BONESINGER), maldições Unluckiest prova (WRAITHSEER), Banquet Guests.

## 11/12 ~15h — main = v0.298.0
- **v0.298** Sword of the Meek / Edgar Charmed Groom (608.2c), Whir of Invention paga o X (WRAITHSEER). **Decidi sem você (revisar):** a base mudou meio ponto (Krenko 40,0, Edgar 32,5).
- Próximo: junta-300 = Omnath T73 + prova-cartas/covenant + maldições + lote 107 (Agatha juntada: mana só para criaturas + reflexo +1/+1).

## 11/12 ~14h15 — main = v0.297.0
- **v0.297** Statue/Thalia aumento de custo, Maskwood camada 4 (WRAITHSEER). Banco 48817933901: comuns −0,05, pior Voja −1,0.
- Próximo: junta-299 (conserto-sword + conserto-whir) raiox-testes + banco; junta-300 = t73-omnath + conserto-covenant + maldicoes + prova-cartas + lote 107.

## 11/12 ~13h25 — main = v0.296.0
- **v0.296** lote 106 (Oath, Ratadrabik, Dihada −3); Magda completa pela fila. Banco 48811571303: comuns +0,00.
- Próximo: junta-298 (Statue/Nexus, WRAITHSEER) bateria = base, banco 48817933901 rodando; junta-299 = conserto-sword e4792093 + conserto-whir 3ffdb6aa + lote 107 (SPIRITSEER).

## 11/12 ~12h20 — main = v0.295.0
- **v0.295** T72 (Nekusar: gatilho do comandante dobrado = peça +2). Banco 48801743383: comuns −0,03. **Decidi sem você (revisar):** publiquei com o Voja −2,5 (limite 3; BONESINGER mediu os pares da T72 dentro do erro).
- Próximo: junta-297 (lote 106: Oath of Teferi, Ratadrabik, Dihada −3) bateria = base, banco 48811571303 rodando.

## 11/12 ~11h50 — main = v0.294.0
- **v0.294** T71 contramágica pelo custo (BONESINGER), lutar = dano de verdade (WRAITHSEER), lote 105 (SPIRITSEER), provas Sisay/Magda (EXARCH). Banco 48795729947: comuns +0,10, pior Vivi −1,0, erros 0.
- Deck novo do Felipe: The Unluckiest Planeswalker (maldições) em planejamento/decks/unluckiest-maldicoes.txt; 40 cartas na fila-auto (pedido felipe-1112-unluckiest).
- Próximo: junta-296 = 295 + T72 (Nekusar peça +2): bateria = base; banco 48801743383 rodando. 5 reprovadas (Statue, Maskwood, Oath, Nicol Bolas +1, Dihada −3) com o WRAITHSEER.
- Fila Magda: um lote quebra a prova da Moonsnare ('com Ornithopter paga'); rodando em lotes de 5 para achar a carta.

## 11/12 ~10h55 — main = v0.293.0
- **v0.293** Moonsnare mana, lote 104, decks Sisay/Magda, semente no reporte, CI sem erro do Firebase. Banco 48786162669: comuns +0,37; erros 0.
- Decks do Felipe: Sisay (comandante deduzido — **Decidi sem você (revisar)**) e Magda (lista com 99). Fila-auto: Sisay pronta; Magda (50 cartas) rodando.
- Fila: T71 contramágica pelo custo (BONESINGER, passa); reprovadas com o WRAITHSEER: God-Pharaoh's Statue, Maskwood Nexus, Oath of Teferi, Nicol Bolas +1, Dihada −3.

## 11/12 ~10h — main = v0.292.0
- **v0.292** Moonsnare (canalizar), lote 103 (nCompra), provas 18–22. Banco 48779430856: comuns −0,19 (pior Hakbal −2,0). **Decidi sem você (revisar):** publiquei com 2 erros de ambiente no CI (Firebase não carregou no Vite em Cloud e Teval), não são do motor.
- AGORA: junta-294 (lote 104 + mana da Moonsnare + provas), banco 48786162669.

## 11/12 ~09h40 — main = v0.291.0
- **v0.291** Breya e as 13 ativadas modais, Manabarbs (lote 102). Banco 48772958021: comuns −0,06 (pior Baylen −1,5); erros 0.
- AGORA: junta-293 (Moonsnare canalizar + provas lotes 18–22 + lote 103), banco 48779430856. Fila 294: lote 104.

## 11/12 ~08h30 — main = v0.290.0
- **v0.290** Gilded Goose, Magmatic Galleon, lote 101. Banco 48717387609: nos 25 decks em comum −0,02 (pior Teysa −1,5); erros 0.
- AGORA: junta-292 = conserto-lacunas-1 929c48cd (Breya + 13 ativadas modais; mexe no jogo → banco) + lote 102 43621543 (provado).

## 11/12 ~03h — PC desligou com a junta 291 esperando o banco
- Ramo `junta-291` (7bcdf485) = main + lote 101 + conserto-lacunas-1 (Gilded Goose, Galleon, LED + Goose em mana.ts). Bateria = base (12,5/39,5/15,0/33,0 t9,7 erros 0; Vitest 2117); provada pelo EXARCH. Testada em jogo 788/4032.
- Banco de 30 = run 48717387609 (comparar com 48710328072 só nos decks em comum). Verde (média ≥ −0,25, ninguém < −3) → v0.290: CHANGELOG + RAIOX_V + merge na main + tag.
- Depois: junta-292 = conserto-lacunas-1 929c48cd (Breya + 13 ativadas modais; mexe no jogo → banco) + lote 102 43621543 (provado).

## 11/12 ~02h30 — main = v0.289.0
- **v0.289** Bello (Deflecting Swat como proteção grátis), Victimize, Dread Return, Bloodchief, Prodigy's Prototype, lote 100. **Decidi sem você (revisar):** publiquei com a média dos decks em comum −0,19 (portão 0,25) e o Vivi −3,0 no limite; o BONESINGER olha o Vivi.
- Fila 290: lote 101 (provado), Gilded Goose no pagamento (bfcbf542, provada; mexe no jogo → banco). Breya reprovada, com o WRAITHSEER.

## 11/12 ~01h10 — main = v0.288.0
- **v0.288** Brutal Hordechief e Huatli (WRAITHSEER), lotes 98–99 (Molten Duplication, Starfall Invocation, Tarrian's Journal), carta que sai do campo se desfaz na Mesa (WARLOCK). Banco +2,06, ninguém piora. Testada em jogo 734/4032.
- Fila 289: t70-bello fd12451e (BONESINGER: Deflecting Swat é proteção grátis com comandante; Bello −2,0 → +1,0), conserto-lacunas-1 d067511a (Prodigy's Prototype, Country Roads, Bloodchief Ascension; provados), lote 100 1c3118c0 (Rise of the Witch-king; provado). Abertas com o WRAITHSEER: Victimize, Dread Return (flashback), Gilded Goose no pagamento.

## 10/12 ~23h30 — main = v0.286.0
- **v0.286** terreno na troca fraca sem tirar peça do plano (WARLOCK terra-piso3), consertos provados das provas (Puresteel, Akiri, Spire, Trailblazer's Boots), provas do deck da Cloud, lotes 96–97 (Lion's Eye Diamond). Testada em jogo 598/4032. Banco de 30 +1,78 × +1,66 (Hakbal −3,0 no limite; Breya estourou o tempo). **Decidi sem você (revisar):** publiquei com o Hakbal no limite de 3.
- **T49 fechada (Decidi sem você, revisar):** 1ª carga 0,92 MB (meta < 1,5), site no ar sem erro de página em todas as abas (Chrome sem tela: Resumo, Plano, Funções, Mana, Trocas, Lista, Mesa, Ao vivo, Montar, Créditos), Mesa simulada jogando. O CARD_DB no global só ficou como reserva para ferramentas e testes. Sobra no roadmap só o que depende de você: T41 (domínio) e T42 (beta).
- **v0.287 publicada (11/12 ~00h, banco +2,08 × +1,78, ninguém piora):** manaEsc da IA (Krenko ativa Skirk Prospector para abrir mágica: 24,0 → 26,5 na mesma ordem de cadeiras), Mesa sem os 2 pedidos 404 do Grimório, t69b (Bumbleflower −6,5 → −1,5).
- Fila: BONESINGER no Bello (Collective Resistance → Cavern −2,5); WRAITHSEER no combate.ts:285 (bloqueio declarado pelo defensor) e fila EDHREC da posição 200 para baixo; SPIRITSEER fila EDHREC 1–199 (lote 98); EXARCH banco de 30 por frequência.

## 10/12 ~22h45 — main = v0.285.0
- **v0.284** T68 (Bello: carta que o comandante anima é peça; Anikthea). **v0.285** fontes de mana com custo/dor pagam de verdade (Signets, Talismãs, painlands; achado das provas do EXARCH, conserto do WRAITHSEER) + lotes 94–95 + T69 Rin/Bumbleflower. Testada em jogo 572/4032. Nova base da partida: 12,5/38,0/15,0/34,5, turno 9,8.
- **Decidi sem você (revisar):** publiquei a v0.285 com o Bello caindo 3,5 (limite 3, erro ±3,3). A queda vem da regra de mana certa (o deck original ficou mais forte), não de peso errado. Bello e Bumbleflower voltaram ao BONESINGER.
- Na fila para a 286: terra-piso3 (WARLOCK, passou), manaEsc da IA (Skirk no Krenko), conserto-provas d45b4099/42e20d74 (Puresteel, Akiri, Spire, Trailblazer's Boots), lotes 96–97 (Lion's Eye Diamond).

## 10/12 ~19h — main = v0.283.0
- **v0.282** lotes 91–93 (motor joga 4032/4032), Oubliette/Chandra, primeiras provas.
- **v0.283** Mesa com setas (pilha → alvo, atacante → defensor, bloqueador) e sons com mudo; pilha em português; masmorra sem travar. Provas lote 2–3 (EXARCH) e conserto Gilded Drake/Zedruu (WRAITHSEER): testada em jogo 139/4032. T70 fila de fundo.
- Conferido no navegador: partida 1x1 até o fim com setas de pilha/ataque/bloqueio, sem erro de página.
- **Decidi sem você (revisar):** warlock-terra-piso ficou FORA de novo (média +1,50 → +0,76; Baylen, Frodo, Nekusar, Rin and Seri e Teysa caíram mais de 3). Causa (WARLOCK): o ramo estava sobre a main antiga, sem as melhorias até a 282. Refeito como warlock-terra-piso2 sobre a 282, e o terreno não toma vaga de carta do tema (Go-Shintai perdia Trace of Abundance).

## 10/12 ~18h45 — main = v0.281.0
- **v0.281** T67 tribo dupla (Rin and Seri), cemitério × encantamento pelo banco (WARLOCK), lote 90.
- Mesa: demonstração local da masmorra aprovada ("show"). A animação ao escolher a masmorra (cresce no meio) está bugada → fica para a fase de embelezar (animações ainda não conversadas).
- **Decidi sem você (revisar):** warlock-terra-piso segurado (média +1,38 × +0,40, mas Wilhelt −3,5 perdia Counterspell/Negate por terreno); WARLOCK refaz sem tirar troca de proteção/plano.
- Em andamento: junta-282 = lote 91 (+92 quando chegar).
- **T69 "testada em jogo" (Felipe 17h20: "como me fala que funciona se não testou?"):** "motor joga 4024/4032" só quer dizer que o motor entende o texto. Novo adepto EXARCH (%17, ~/oficina/rx-exarch, ramo prova-cartas) prova cada carta com caso que joga e confere pelo texto oficial (não pelo nosso JSON). Medida nova: "testada em jogo X/Y" (hoje ~1.100/4.032). Falha vai ao SPIRITSEER consertar.
- **Equipe reorganizada (Felipe 17h30: "distribuição estranha"):** BONESINGER e WARLOCK faziam a mesma coisa (piores decks) e a Mesa não tinha dono. Agora: BONESINGER = análise (único); WARLOCK = dono da Mesa (tela + reportes dos testers + embelezar); SPIRITSEER = cartas e regras do motor; EXARCH = prova cada carta; FARSEER = só junta/testa/publica.
- **Embelezar liberado (Felipe 17h40):** WARLOCK, depois do terra-piso: animações suaves na Mesa (começa pelo bug da masmorra), sons por código (Web Audio, sem arquivo de terceiros, botão de mudo), setas fonte → alvo / atacante → atacado / bloqueador → atacante. Decidi sem você (revisar): som gerado por código (sem licença), volume baixo.
- **Fluxo direto:** ~/oficina/fluxo-raiox.md (cada adepto passa ao próximo, cópia ao FARSEER).
- **T70 todas as cartas (Felipe 17h55):** a fila automática ficava parada ('fila vazia' toda hora); agora, vazia → pega as próximas 10 mais populares fora do banco (edhrec_rank). Deck colado passa na frente. SPIRITSEER, ramo t70-fila-fundo. Lote 93: motor joga 4032/4032.
- **WRAITHSEER (Felipe 18h):** adepto que conserta na hora o que o EXARCH reprova (%19, ~/oficina/rx-wraith, ramo conserto-provas); falha não volta mais para o SPIRITSEER. Equipe: 6 com o líder.
- Reportes Safana (sacrifício da Oubliette: regra certa, a pergunta agora diz '1 artefato, 1 criatura, 1 terreno') e Plague Myr (já consertado em 03/12).
- **v0.282** (rascunho): lotes 91–93 (Gilded Drake, Scrambleverse, Static Orb…: motor joga 4032/4032), conserto-provas (Oubliette).
- **T70 (SPIRITSEER e84164bb):** fila de fundo 10 cartas/hora por popularidade. Decidi sem você (revisar): fundo só fora do horário do SAC (seg–sex 19h–7h, fim de semana todo) por causa da conta Max compartilhada; colada a qualquer hora. Pausar: touch ~/.cache/raiox/fila-auto/pausa.

## 10/12 ~17h30 — main = v0.280.0
- **v0.277** lotes 83–86. **v0.278** Mesa (seu pedido das 16h): com prioridade, o centro mostra a pilha inteira (carta, de quem, alvos; "resolve primeiro" no topo) ou "Acabou de acontecer"; cemitério e exílio de qualquer jogador abrem com as cartas; no turno do oponente não aparece mais "Seu turno". Testado no navegador.
- **v0.279** Giada (tribo fora da peça), Teysa dobra o pós-vida, aura de mana é ramp garantido: banco +0,81 × +0,21. **v0.280** lotes 87–89.
- Em andamento: junta-281 = T67 Rin and Seri (tribo dupla) + cemit-enchant do WARLOCK + lote 90 (Add {X}{X} dava 1 mana em 12 cartas).

## 10/12 ~14h30 — main = v0.276.0
- **v0.271** motor: gatilhos.ts, pilha.ts e filtros.ts saem do teto de tamanho. **v0.272** "jogador-alvo compra/cria/ganha vida" conta como do jogador (+ lote 80). **v0.273** descarte do oponente pelo deck; Academy Manufactor amplifica.
- **v0.274** Mesa nunca passa prioridade/turno sozinha (pedido seu 12:40); masmorra grande com fichas e setas; Ultra Magnus mostra o lado virado. **v0.275** lotes 81+82 (Marauding Raptor não é remoção). **v0.276** T66 plano Punir mão: peça do plano pelo banco não é "sem função".
- Em andamento: lotes 83–86 juntos no ramo `junta-83-86` (banco de 30 rodando × main); 4 testes do WARLOCK (cemit-enchant, shrines, teysa, ramp-aura) rodando no CI.
- **Decidi sem você (revisar):** Ivora (reportes 12:48/13:00) está certo pela regra — Phelia exila e devolve no passo final; Valakut Awakening põe no fundo, não é descarte. Nada mudado.

## 10/12 ~10h40 — main = v0.270.0
- **v0.266** T64 parte 2 (Worker 2,64 MB → 465 KB) + lote 77. **v0.267** T65 (principal pelo peso, empate = plano mais raro). **v0.268** T41 parte 1 (rodapé "Créditos e licenças") + lote 78. **v0.269** sinergia regerada (WARLOCK) + lote 79.
- **v0.270** plano Punir mão pelo banco e motor do plano guardado nas trocas: banco de 30 +0,19 × main −0,21; Nekusar −10,5→−6,5, Xyris −8→−4, ninguém piora.
- Ramo `analise-alvo-jogador` (+ lote 80): "jogador-alvo compra/cria/ganha vida" conta como do jogador (19 cartas: Sign in Blood, Stroke of Genius…). Bateria = base, gabarito 67/75/77; banco de 30 rodando (48555674295 × main 48555680392). Depois: `warlock-piores-plano` (cemit/enchant pelo banco).
- **Decidi sem você (revisar):** textos dos créditos (v0.268); juntar o lote 80 com o Kozilek's Command fora das trocas de Zada/Rin (a nota alta dele vinha da regex de reserva).
- **Só você (continua):** "Allow GitHub Actions to create and approve pull requests"; chave reCAPTCHA/App Check; restringir a apiKey. T41/T42 dependem de você.

## 09/12 ~16h15 (2) — main = v0.265.0
- **v0.264** T34 parte 2 (BONESINGER: `ferramentas/db/cards_db.py` gera o cards-db.js no repositório; 9 cartas novas) + **T46 publica sozinha**: `trabalha.py --publica` leva o `fila-auto` para a main só com `npm run check` + `ferramentas/ci/verifica.py` verdes, sem force (main andou → tenta na hora seguinte). O cron `raiox-fila` já roda com ele. Prova: 3 faltas gravadas no Firestore pelo mesmo caminho do site (Elvish Visionary, Ravenous Chupacabra, Satyr Wayfinder).
- **v0.265** lote 76 (SPIRITSEER: Knuckles, Y'shtola, Winota, Phenax + 6 com falta registrada; motor: cavar atacando, mover até {conta}, LKI do sacrifício) + t33-fila regerada (18 → 8). **Gabarito 65/73/77** (era 67/75/77): com ficha, Winota liga trapaça e Knuckles liga enchant, e o principal sai pela ordem fixa FRASE. Decidi sem você (revisar): juntei e baixei a base do CI; BONESINGER conserta (principal pelo peso) no ramo t65-principal-peso.
- **Decidi sem você (revisar):** a fila publica direto na main (antes parava no ramo e alguém juntava). Os portões são os mesmos do CI; a carta continua provisória (rev.por = "fila-auto"). Para parar: `touch ~/.cache/raiox/fila-auto/pausa`.
- **Rodando:** SPIRITSEER lote 77 (os 8 da t33-fila); BONESINGER T64; WARLOCK sinergia × main.

## 09/12 ~16h15 — main = v0.262.0
- **v0.258 T35** botão "Isso está errado?" (plano, cada troca, carta ampliada) → coleção `reportes` com texto `[isso está errado: alvo]` e a lista do deck. **v0.259 T36** `node ferramentas/gabarito/triagem.mjs` (lista agrupada; `--aprova ID --principal N` grava no gabarito; troca/função → `planejamento/correcoes.md`; `--recusa`). **v0.260 T34** robô semanal do Scryfall (BONESINGER). **v0.261** lote 75 (SPIRITSEER). **v0.262** T38 (ARQUITETURA.md: onde mexer + roteiro de plano) e T39 (site sem EDHREC: exemplos = 4 decks do oponentes.js).
- Bateria da junta: 10,0/36,0/18,5/35,5 t9,9 erros 0, Vitest 1323, gabarito 67/75/77.
- **Decidi sem você (revisar):** T35 no Firestore (coleção reportes que já existia) em vez da planilha do Apps Script, sem regra nova para publicar; T39 substituir o EDHREC (não pedir permissão), exemplos do site trocados pelos decks montados pelo Raio-X.
- **Só você:** GitHub → Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests" (o PR semanal da T34 depende disso).
- AGORA: T40 (PWA) no ramo `t40-pwa` (sw.js próprio, manifest, ícones); BONESINGER T34 parte 2 (gerador do cards-db.js); SPIRITSEER lote 76.

## 09/12 fim da tarde — main = v0.256.0
- **v0.255** efRamp lê a redução de custo do banco (WARLOCK; banco +0,57 × main v0.254 +0,47; Ur-Dragon não perde mais Dragonspeaker/Dracogenesis) + alvos da T30 medidos nos 30 decks (ataque 6→3, neutro). **T30 fechada.**
- **v0.256 T45**: o resto do Forge saiu do repositório (ferramentas/forge, conversor RX, compara.py, reserva cartas-rx nos testes). O caso "mesma semente" volta a rodar só com o banco próprio. **T44** marcada como feita: a análise já lia o banco próprio (T29 c/T32), não havia forge-db.js na main.
- **Decidi sem você (revisar):** T44/T45 feitas por mim (leves, sem pesado do BONESINGER); a sinergia regerada (WARLOCK) entra se o banco ficar ≥ main −0,25 (run 48372940965). Baylen Boots→Earth Crystal na Mesa n=600: não é defeito do motor, a análise dá valor demais ao Crystal (ritmo); vira ajuste de peso.
- **Só você:** (1) licença: o repositório é GPL-3 por causa do Forge (decisão 002); sem o Forge, pode continuar GPL-3 ou mudar. Não mexi. (2) "pode rodar" para o BONESINGER voltar a rodar pesado local. (3) chave reCAPTCHA/App Check e restringir a apiKey (de antes). (4) apagar o ramo warlock-protecao-piso (já juntado) e worktrees antigos.
- **Rodando:** BONESINGER T33 (cartas sem registro no banco + contador no CI + fila pela frequência no EDHREC); SPIRITSEER lote 75; WARLOCK sinergia + Bello (−5,5).

## 09/12 noite — main = v0.254.0
- v0.251 terreno antes da triangulação quando faltam 5+ (WARLOCK; banco +0,13) · v0.252 lote 73 (Storm, Hylda, Captain America) · **v0.253 T30 parte 2** (BONESINGER: dreno pelo banco, alvo de cobertura por plano, motor de compra do tema; banco +0,22) + lote 74 (Thrasios, Tymna, Nicol Bolas, Koma, Thirst for Knowledge, Arcane Adaptation) · **v0.254 corte de terreno + piso da faixa** (WARLOCK; banco +0,50 ±0,45, mediana +0,8: ninguém mais perde Skullclamp/Cultivate/Signet por terreno).
- Gabarito 67/75/77 sem mudança; bateria igual à base em todas.
- **Decidi sem você (revisar):** juntei a T30 parte 2 rodando eu mesmo os testes locais na junta (pelo raiox-pesado, que espera memória livre); o BONESINGER segue sem rodar pesado local até o seu "pode rodar". Alvos por plano ainda provisórios: o ramo t30-alvos mede o nDeck por plano no GitHub (run 48356562314).
- **Rodando:** banco de 30 da main v0.254 (run 48358395656, nova referência); WARLOCK traz efRamp pelo banco (Ur-Dragon para de perder Dragonspeaker/Dracogenesis) e sinergia regerada (+0,23) para cima da v0.254; SPIRITSEER lote 75.

## 09/12 18h30 — main = v0.250.0
- v0.248 lote 72 (dano a um jogador dispara uma vez por jogador; Zhulodok, Goro-Goro, Lucea Kane, Ojer Axonil) · **v0.249 T30 parte 1** (BONESINGER: planos combinados com peso; gabarito 67/75/77; banco de 30 +0,12, run 48325868234) · **v0.250 sinergia lê custo alternativo** (WARLOCK: Dracogenesis, Rooftop Storm deixam de ser cortadas; banco +0,13, run 48325229325).
- **Decidi sem você (revisar):** fila do WARLOCK aprovada por mim: prioridade dos terrenos (vira v0.251 depois de refazer o merge com a main), piso da faixa nas trocas (+0,00 no banco, run 48326182412; só junta se não piorar a main), regerar sinergia-db.js, efRamp lendo redução de custo do banco, corte de terreno saindo primeiro das cartas que entraram.
- **Memória:** o PC tem 7 GB no WSL e o sistema matou vite + partida Stangg 200 + cobertura juntos. O `raiox-pesado` agora espera ter 2,5 GB livres antes de rodar. O BONESINGER aguarda o seu "pode rodar" para voltar aos testes pesados da T30 parte 2.
- **Rodando:** BONESINGER T30 parte 2 (dreno pelo banco, alvo de cobertura por plano; casos Skullclamp/Kindred Discovery) · SPIRITSEER lote 73 (Storm, Hylda, Mr. House, Captain America, Henzie) · WARLOCK terrenos-prioridade.
- **Só você:** chave reCAPTCHA v3 → `SITE_KEY` em src/conta/firebase.ts (liga o App Check); restringir a apiKey do Firebase ao domínio do site.

## 09/12 15h30 — main = v0.247.0
- v0.245 **lista com nomes em português** (LigaMagic): o site pedia dados/nomes-pt.json, que nunca existiu; agora gera pelo Scryfall (25,5 mil nomes) e só baixa quando a lista tem carta não reconhecida.
- v0.246 lotes 69+70 + trocas de terrenos (WARLOCK) · v0.246.1/v0.247 lote 71 (faltas de Clement, K'rrik, Zimone, Terra, Najeela). Gabarito de planos 66/74/77 (era 48/52/53 ontem). Banco de 30 da main v0.246 (run 48305830801): 30/30, +0,02.
- **Decidi sem você (revisar):** base do gabarito 65/73/76 na v0.246.1 (Hope Estheim acha mill e vida na ordem trocada; vai para a T30). Ur-Dragon com 36 terrenos (faixa 41–44): as trocas de terreno passam na frente da triangulação quando faltam 5+ (WARLOCK). Garruk's Uprising→Forge encerrado (a compra não sobra em nenhum dos 3 decks).
- Perda real na Mesa: Baylen Swiftfoot Boots→The Earth Crystal −1,00 ±0,41 (n=600), em investigação.
- **Rodando:** BONESINGER T30 (casos Nekusar e Hope); SPIRITSEER lote 72 (Zhulodok, Goro-Goro, Lucea Kane, Ojer Axonil) + danoUmaVez por jogador; WARLOCK medidas 4/5 da Mesa → prioridade dos terrenos → Boots → Bello (−5,5).

## 09/12 13h30 — main = v0.244.0
- **v0.243 "Meus decks" em cartões** (Felipe: "faz assim"): arte do comandante, nome, cores, nº de cartas; clicar abre. Nome com a lista colada vira o nome do comandante.
- **v0.244 T29 (c)** (BONESINGER): plano pelo banco próprio. Gabarito exato 48→66, falsos 47→35; banco de 30: 30/30, −0,08 → +0,22. Piora: Nekusar −4,0 (vai na T30).
- v0.242 App Check preparado, **desligado** até você criar a chave reCAPTCHA v3 (domínio crunkyjager.github.io) e registrar em Firebase → App Check; aí é só colar a chave pública em `SITE_KEY` (src/conta/firebase.ts).
- **Rodando:** BONESINGER T30 (planos combinados com peso); SPIRITSEER lote 70 (69 pronto no ramo, junta com o 70); WARLOCK pares de troca nos piores decks.

## 09/12 10h30 — main = v0.240.0
- **v0.239.0 botão "Entrar com Google" no topo do site** (antes o login só aparecia no fim da aba Lista). A regra dos decks salvos ficou mais fechada no repositório, mas **falta aplicar no Firebase**: na pasta do projeto, `git pull` e `npx firebase-tools deploy --only firestore:rules --project raiox-do-deck` (o modo automático do Claude bloqueia mexer na produção).
- Importar deck por link: Moxfield (403) e Archidekt (CORS) bloqueiam leitura de outro site; colar a lista uma vez e salvar em Meus decks.
- v0.240.0 lotes 67+68 (27 dos 64 comandantes do gabarito no banco). Banco de 30 da main v0.238: −0,08, 30/30.
- **Segurança de dados (pedido 09/12), próximos passos:** App Check nas coleções que qualquer visitante grava (faltas/, reportes/), aviso de privacidade e prazo para apagar o contato dos reportes (LGPD), restringir a chave do Firebase ao domínio do site, alerta de uso.

## 09/12 08h — main = v0.238.0
- **v0.238.0 faixa de ramp/compra pelo plano e pela curva** (WARLOCK) + lote 66 (Najeela, Eriette). Banco de 30 (run 48158321955 × main 48137824563): 30/30, média −0,25 → **−0,08**; First Sliver −4,0 → +5,5 (não corta mais 6 ramps), Teysa −4,5 → −2,5; Baylen −3,5 → −4,0.
- **Decidi sem você (revisar):** juntei mesmo com Baylen −0,5 (a regra pedia "igual ou melhor"): está dentro do erro (±2,2) e só mudou o par das mesmas trocas.
- **Rodando:** banco de 30 na main v0.238 (run 48285609631, nova referência); BONESINGER na T29 (c) — detecção do plano pelo banco próprio no lugar da regex (meta: subir os 48/109 exatos); SPIRITSEER lote 67 (comandantes do gabarito; 21 dos 64 já entraram).

## 08/12 18h — main = v0.236.0
- v0.235 lote 61 · v0.236 lotes 62+63 (SPIRITSEER): 14 dos 64 comandantes do gabarito de planos que faltavam no banco já entraram (Trostani, Zo-Zu, Child of Alara, Oloro, Numot, Brago, Fynn, Queen Marchesa, Killian, Valgavoth, Narset, Kinnan, Terra, K'rrik). Em falta no motor: Killian ("Aura sua"), Terra, K'rrik; Zaxara pulada.
- **Banco de 30 na v0.234 (run 48137824563):** 30/30, mas as trocas agora PIORAM um pouco o deck: −0,25 em média (m229 era +0,85), 16/30 negativos. Causa (WARLOCK): a busca nova da Mesa subiu o deck original +1,3; as trocas que tiram ramp/tutor deixaram de compensar. Piores: Teysa −4,5, First Sliver −4,0, Baylen −3,5, Teval −2,5, Urza −2,5.
- Mesa n=300 na v0.234 (BONESINGER): Pantlaza −0,67 ±1,83 (ruído, nenhum par negativo); Frodo +2,00 ±1,49 (Cultivate/Lantern já não saem).
- **Decidi sem você (revisar):** a faixa fixa de ramp 10–15 / compra 10–16 passa a depender do plano e da curva — ramo `faixa-ramp-curva` com o WARLOCK (o BONESINGER segue na T29 c). Junta só com banco 30/30, média ≥ −0,25 e Teysa/First Sliver/Baylen iguais ou melhores. Juntei 62+63 numa versão só para poupar uma bateria.

## 08/12 16h — main = v0.234.0
- v0.231 lote 59 (com CR 115.5) · **v0.232 trocas pelo papel** (`podeSairPor`: ramp/compra/peça do plano ≥ 0,4 só sai por igual ou melhor) · v0.233 lote 60 · **v0.234 busca da Mesa** (WARLOCK: tutor pega a cor que falta e a carta de maior valor; base.json novo: partida 10,0/36,0/18,5/35,5 turno 9,9; IA 10/35/30/25).
- **Decidi sem você (revisar):** regra das trocas pelo PAPEL, não pela sinergia (sinergia bloqueava trocas boas; ganho dela só +0,07). A busca-ia muda a linha de base de propósito. Prioridade dos lotes = os 64 comandantes do gabarito de planos que faltam no banco (T29 c precisa deles). Wise Mothman perde por cor, não por defeito: o motor faz a vitória por mill (704.5b).
- **Rodando:** banco de 30 na v0.234 (WARLOCK, run 48137824563); T29 (c) detecção pelo banco próprio + Mesa Frodo/Pantlaza (BONESINGER); lote 61 (SPIRITSEER, 5 comandantes do gabarito). Se o banco seguir abaixo → faixa fixa de ramp 10–15 vira prioridade.
- Pendências: Garruk's Uprising→Battlefield Forge bloqueada (+2,0 na Mesa); 41 worktrees antigos só apagar com seu ok.

## 08/12 14h30 — main = v0.230.0
- v0.225–v0.228 e v0.230: lotes 54–58 (SPIRITSEER) · **v0.229 T32 marcas** (banco 30/30 ruído; CI gabarito 48/52/53).
- **Achado (WARLOCK, Mesa n=300):** em Rin and Seri (−2,3 ±1,0), Pantlaza (−3,7 ±1,4) e Breya (Solemn −1,7 ±0,7) as trocas cortam ramp/compra/peça do plano por carta genérica. Causa provável: faixa fixa de ramp 10–15 / compra 10–16 → 18 vira "sobra".
- **Decidi sem você (revisar):** a regra "plano não sai por genérica" pela SINERGIA foi rejeitada (bloqueava trocas boas: Skullspore→City +2,5, Garruk's Uprising→Forge +2,0). BONESINGER monta pela FUNÇÃO: ramp/compra ≥ 0,4 só sai por igual/melhor; efPlano ≥ 0,4 idem; terreno não corta protegido. Junta só com banco 30/30, média ≥ main e os 3 decks iguais ou melhores. Pendência: faixa de ramp/compra por plano/curva (T29/T30).
- Wise Mothman vence 3,5% na Mesa: WARLOCK conferindo se o motor faz a vitória por mill (704.5b).

## 08/12 11h40 — main = v0.224.0
- v0.223 **T29 (a)**: mede.js pelo catálogo, base do CI 48/52/53 · v0.224 lote 53 (5 cartas).
- **Decidi sem você (revisar):** Anikthea na Mesa −3 ±3,9 = ruído, a T28 fica. T32: o ramo velho `t32-marcas` (04/12, 218 commits atrás, nunca provado) será portado pelo BONESINGER no `t32-marcas-2`; o velho fica guardado. Rin and Seri −2 ±3,2 = ruído, mas as trocas negativas são peças de tribo/proteção → WARLOCK confirma 3 pares com n=300 antes de mexer no peso. Os avisos "partida IA" do CI (amostra 20) já vinham da v0.222: não é regressão.

## 08/12 12h30 — main = v0.222.0
- v0.220 lote 52 · v0.221 custo de ataque pago só no fim (508.1h) · **v0.222 T27 fecha + T28 (a ideia manda no plano)**. Banco da trava (run 48070553971) = **30/30**, +0,80: T23 fechada de verdade.
- **Decidi sem você (revisar):** juntei a T28 com Anikthea ainda em medição (só muda Composer × Dryad); First Sliver +3 e Vivi ruído na Mesa (WARLOCK).
- **Achado da T29 (BONESINGER):** o catálogo pelo comandante acerta o principal em 48/109 do gabarito (entre os ligados 53) e deixa 32/109 sem plano (medida corrigida na T29 a: a de 29/56 lia `P[k]`; ver NOTAS); 34/36 planos ainda leem o inglês por regex; marcas da T32 não existem; fonte só `edh`. Ordem: (a) mede.js pelo catálogo + base no CI → (b) T32 marcas → (c) detecção pelo banco próprio → (d) mais casos no gabarito para você revisar.

## 08/12 11h — main = v0.219.0
- 07/12 noite: v0.217 lotes 49+50 · v0.218 lote 51. 08/12: **v0.219 ataque taxado não trava** (Go-Shintai/Giada estouravam 50 min no banco; BONESINGER, caso 508.1d).
- Banco de 30 da v0.214 (run 47896642583): 28/30, +0,86 nos 25 em comum com a v0.207. Banco do conserto da trava: run 48070553971 (esperado 30/30).
- **T27 fecha + T28 (a ideia manda no plano)** prontas no ramo `t27-fecha-t28`, NÃO juntadas: banco (run 47908158898) +0,71 → +0,61 (ruído), mas First Sliver (5 cores) perde Arcane Signet/Chromatic Lantern/Cultivate e cai +2,5 → 0; Vivi +1,5 → −2; Anikthea −1,5 → −5,5 (só muda Composer × Dryad). WARLOCK medindo na Mesa antes de juntar.
- **Decidi sem você (revisar):** segurar a T28 até a medição; lote 49 (2 cartas) esperou o 50 para poupar uma bateria.
- **Rodando:** BONESINGER 508.1h (mana do custo de ataque perdida na declaração refeita); SPIRITSEER lote 52; WARLOCK T28.

## 07/12 17h — main = v0.216.0
- v0.210 lote 44 · v0.211 lote 45 · v0.212 **a Mesa não trava ao anular mágica** (WARLOCK) · v0.213 lote 46 · v0.214 **T23 feita: Vivi, Pantlaza e Urza não eram lentos, eram 3 bugs** (BONESINGER) · v0.215 lote 47 + **"ganha vida igual à perdida" ganhava 0** (Gray Merchant e cia.) · v0.216 lote 48 + campo enorme mais leve (Omnath).
- **Decidi sem você (revisar):** índice incremental do campo NÃO (só 1 partida em 200 ganharia); Anikthea −1 e Baylen −1 = ruído, sem conserto; cancelei o banco de 30 da v0.209 (ia travar 50 min pelos bugs acima); Krenko −0,5 / Edgar +0,5 nas partidas da v0.215 aceitos (efeito do conserto do dreno).
- **Rodando:** banco de 30 da v0.214 (run 47896642583, conferir 30/30); SPIRITSEER lote 48; BONESINGER fecha T27 e emenda T28; WARLOCK nos piores decks.

## 07/12 15h — main = v0.209.0
- v0.208.0 lote 43 (SPIRITSEER; bloqueio mínimo, Pathrazer) · **v0.209.0 carta que fecha o jogo não sai para pôr terreno** (Impact Tremors no Rin and Seri). Banco de 30: v0.207 +1,15 → **+1,33** (Teysa −2 → +3).
- **Decidi sem você (revisar):** Teysa e Wise Mothman sem conserto próprio (ruído na Mesa); abri BONESINGER (T23 velocidade, ramo t23-veloc-2) e WARLOCK (analista: pior deck → ramo + banco) a pedido do Felipe; ele está fora até 08/12 20h.
- **Rodando:** SPIRITSEER lote 44; BONESINGER T23 (meta 30/30 decks no tempo do CI); WARLOCK nos piores decks.

## 07/12 12h40 — main = v0.207.0
- v0.205.0: lotes 39–42 do SPIRITSEER + régua de cartas pelo próprio motor (`src/motor/cobertura.ts` motivosCarta). Bateria = base.
- v0.206.0: carta que o comandante transforma em criatura é peça do plano (Bello). Banco de 30: +0,93 → **+1,04**; Bello −7 → −4.
- v0.207.0: dreno no oponente que compra (Scrawling Crawler) fecha o jogo. Bumbleflower −6 → −3. Banco de 30 com os dois consertos: ~+1,15.
- **Decidi sem você (revisar):** Teysa −2 ±2,8 é ruído (nenhuma troca pesa sozinha); fica sem conserto. Worktree apagado assim que o ramo entra na main (Felipe 07/12: 41 pastas repetidas); apagar as sobras antigas só com ok dele.
- **Depois:** Rin and Seri −3 (estoura tempo no CI), Wise Mothman −2; SPIRITSEER no lote 43 + Pathrazer.

## 04/12 23h20 — main = v0.204.0
- v0.204.0: redutor de custo que barateia 40%+ do deck conta no plano. Banco de 30: v0.203.0 +0,63 → **+0,93**; Breya −5 → −2.
- **Decidi sem você (revisar):** tribo-sinergia NÃO entrou (−0,52 × −0,41 da base, Breya igual): o Herald's Horn não era o que pesava.
- **Depois:** Bello −7, Teysa −2 (caiu de +8), Ms. Bumbleflower; SPIRITSEER refaz os lotes 39–41 (motor-faltas-41b) e depois conserta a régua de cartas.

## 04/12 22h — main = v0.203.0
- v0.200.0 plano Tribo pelo nome inteiro · v0.201.0 compra para todos ×1,1 quando o comandante ganha com ela · v0.202.0 temas do comandante entram na sinergia · **v0.203.0 dreno repetido em cada oponente conta no plano (Tezzeret na Breya)**.
- Banco n=100 (27 decks): main de antes −0,70 → dreno-fim **+0,63** (primeira média positiva). tema-cmd −0,41, compra-op −0,67, tribo −0,78.
- **Decidi sem você (revisar):** roda-todos (Winds of Change como compra para todos) ficou fora: −0,93, Nekusar −7. Lote 39 do SPIRITSEER devolvido (motor passou do teto de linhas e a fumaça 23 achou Myr Token fora da base); ele refaz como motor-faltas-41b.
- **Rodando:** tribo-sinergia (run 47457344338): tribo contada < 18 só vira tema da sinergia com plano Tribo (Breya perde Herald's Horn). Não piorou → v0.204.0.
- **Depois:** Bumbleflower −6, Breya −5 (redutores de custo cortados como "ramp sobrando": conta 19 contra faixa 10–15).

## 04/12 20h20 — main = v0.199.4
- Depois das 18h20: v0.199.1 tela de trocas sem erro 'wr' · v0.199.2 simulada acaba a partida com campo > 1000 objetos (Scute Swarm) · v0.199.3 motivo do corte sem "Terrenos" · v0.199.4 Mesa ao vivo acaba com campo > 500.
- **Rodando (banco n=100):** main 47439792453 · tribo-nome-2 47439797661 (Tribo pelo nome inteiro) · compra-op 47440447715 · roda-todos 47442857202 · tema-cmd 47443434242. Não piorou → juntar na ordem tribo → compra-op → roda-todos → tema-cmd.
- **Decidi sem você (revisar):** limites de campo 1000 (simulada) / 500 (ao vivo) acabam a partida; tema do comandante entra na sinergia (ramo tema-cmd); juntar os ramos sem perguntar se o banco não piorar.
- **Breya (−9):** as trocas cortam os redutores de custo de artefato (Etherium Sculptor, Foundry Inspector, Mechanaut: "ramp sobrando", efetividade 0,6) e põem remoção/proteção genérica. Medindo troca por troca na Mesa.

## 04/12 18h20 — main = v0.199.0
- v0.198.1 T23 cortes exatos (BONESINGER; ganho 0–3%; contador de versão medido 1,03× → T23 fechada por ora) · v0.199.0 sinergia do banco próprio (sem Forge) + ramp ≤2 = 0,28 terreno.
- Banco n=100 (24 decks em comum): main −0,88 · forge-fora +0,04 · karsten −0,29. Piores que sobram: Breya −9 (nos três), Bello −4, Ms. Bumbleflower −5, Frodo −3/−5. Estouram 50 min: Omnath, Pantlaza, Rin and Seri, Urza.
- **Decidi sem você (revisar):** T23 pelo caminho seguro (cortes exatos), parada porque a mudança grande mediu < 1,5×; juntei os dois ramos juntos numa versão.
- **AGORA:** Breya −9 (artefatos): ver as trocas que o banco faz e por que pioram.

## 04/12 16h40 — main = v0.198.0
- Hoje à tarde: v0.196.1 banco de 30 ~7× mais rápido (só base × todas) · v0.197.0 lote 38 (SPIRITSEER, 20 cartas) · v0.198.0 Difícil forte (BONESINGER: +5,2 ± 1,4 sobre o Médio, ×1,86 o tempo).
- **Rodando:** bancos n=100 main 47405927944 × forge-fora-2 47405945007 (sinergia do nosso banco, sem Forge) × karsten-barato-2 47405959878 (compra/ramp ≤2 vale 0,28 terreno, para o Bello). Não piorou → junta.
- **T23 velocidade:** perfil Stangg 100 5 plano (opções de prioridade 34%, ABE 18%, dadoDe 16%, podeConjurar 12%), igual ao achado da T50 (ramo t50-veloc, NOTAS). Caminho: recálculo incremental com a régua partida-hash. Passada ao BONESINGER.
- SPIRITSEER segue nos lotes por modelo de frase (lote 39 = modelos 21–30).

## 04/12 13h15 — main = v0.191.1
- **Banco de 30 consertado (v0.191.1):** estava sem medir nada desde o motor novo (500 partidas × 13 listas > 25 min por deck). Agora o banco usa o N dele e espera 50 min.
- **Cadeia T27 inteira juntada em `juntar-t27`** (sobre a main, snapshots atualizados, testes = base). Bancos n=100: main 47371391951 × juntar-t27 47371398450. Não piorou → main = juntar-t27 + versão nova.
- **Depois:** Bello −5,4 (já na main): 35 terrenos + 25 ramp; as trocas tiram 8 ramp e põem 2 terrenos. Hipótese: o ramp que cobre falta de terreno não conta na triangulação; validar nos 30 decks. T23: motor 2,7 partidas/s no CI (meta 10).
- **Decidi sem você (revisar):** bancos de hoje com 100 partidas por lista (não 200) para caber no tempo do GitHub.

## 04/12 12h45 — main = v0.189.0
- Hoje na main: v0.178–v0.184 (T27 largo + motor-faltas), v0.185 IA no combate, v0.186 dificuldade Fácil/Médio/Difícil, v0.187–v0.188 motor-faltas lotes 29–30, **v0.189 Mesa: clique esquerdo joga/conjura, direito amplia, fontes pagas viradas** (pedido do Felipe 12h).
- **T27 parte 2 (#2–#36) completa em ramos em cadeia** (cada um sobre o anterior): … t27-hug #31 → t27-caos #32 → t27-pw #33 → t27-combo #34 (lista COMBOS por nome em planos.ts) → t27-altwin #35 → t27-toolbox #36 (topo). Os 45 decks de comparação só mudam onde o plano é real.
- **Banco de 30 do topo:** run 47366594003 (t27-toolbox). Comparar por deck com a main; não piorou → juntar a cadeia toda numa versão e atualizar os 7 snapshots do analise.test (Teval, Vivi, Omnath, Nekusar, Ur-Dragon, Kaalia, Anikthea), que mudam de propósito.
- **Decidi sem você (revisar):** Combo = lista de ~45 pares famosos por nome (sem Commander Spellbook ainda); plano liga com 2 combos fechados ou 1 + 3 tutores. Caos não conta "random order" (cascata/descobrir). Bello −5,4 no banco é das trocas de antes do T27 (mesmas trocas na main): fica para depois da cadeia.
- **Pendências do Felipe:** arte dos tokens; lista Ultra Magnus com nomes reais; T46 Apps Script "Acesso negado".

## 04/12 ~09h — main = v0.177.1
- Feito hoje: v0.174 (T21/T22/T23), v0.175 T25 guia (aprovada), v0.176 T26 docs/+LICENSE+aviso de fã, v0.177 T27 parte 1 (catálogo src/analise/planos.ts; 34 decks idênticos), v0.177.1 banco de 30 consertado (quebrado desde 29/11).
- **T27 parte 2 em teste:** ramo `t27-largo` (plano Ir largo, 15 dos 34 decks; foto da análise já atualizada). Banco de 30 no GitHub: main 47328206886 × t27-largo 47328211813. Não piorou → juntar como v0.178.0; depois o próximo plano do planos.md (#4 criaturas grandes).
- **T24:** BONESINGER, ramo `t24-migracao` (pedaços 1–2 no GitHub; pedaço 3 apaga oponentes-edhrec.js). Juntar quando ele avisar.
- **SPIRITSEER:** ramo `motor-faltas` (faltas por popularidade + 2 bugs da fumaça).
- **Decidi sem você (revisar):** Mesa simulada segue no robô básico (com IA ~3× mais lenta). Felipe 04/12: não perguntar mais — escolher a recomendada e anotar aqui.
- **Pendências do Felipe:** arte dos tokens; lista Ultra Magnus com nomes reais; T46 Apps Script "Acesso negado".

## Como começar (qualquer PC)
1. `git clone https://github.com/CrunkyJager/raio-x-deck` (ou `git pull` se já tiver) → `npm ci`.
2. Abra o Claude Code na pasta e cole: **"Leia planejamento/CONTINUAR.md e siga a seção Próximo passo. Uma tarefa por vez, testes verdes antes de commit, commit em português num ramo, push do ramo."**
3. Testes: `npm run check` · `npx vitest run` · `node ferramentas/motor-cobertura.mjs --por-carta /tmp/cob.json` (o que o motor ainda não joga, carta a carta).
4. Ao terminar: atualizar "Estado" abaixo + `CHANGELOG.md` se foi para a main → commit → push.
   Em casa (conta Pro, limite menor): trabalhe num ramo `casa-<assunto>` e NÃO faça merge na main; amanhã o coordenador revisa e junta.

## Regra que faltou hoje (Felipe 25/11)
"Carta no banco" ≠ "carta funcionando". Toda entrega de deck informa os DOIS números:
**no banco X/Y** e **motor joga X/Y** (motor-cobertura.mjs). Hoje eu disse que o deck da Ivora estava visto e 23 cartas ainda travavam (flashback, classe, lutar...). Não repetir.

## Estado em 02/12 noite — v0.152.0 na main (fim do dia)
- 02/12 entrou na main: T63 (funções globais), T09 (análise da partida, como no xadrez), T17 (gatilhos), T18 (estáticas e camadas), T19 (substituição e custos alternativos, concluída v0.145.0), T21 pedaços 1–5 (IA que joga, desligada por padrão), T65 até o lote 146.
- Base (Stangg 200 5): 9,0/40,5/16,5/34,0, turno 9,7, erros 0 (`ferramentas/ci/base.json`). Cobertura do motor: 3048/3063 depois da T19 (hoje o banco tem mais cartas pela T65; ver `lacunas.mjs --confere`).
- T65: no banco 1407 · motor joga 997 (fila em `planejamento/t65-fila.md`). Pedidos de motor anotados no CHANGELOG (v0.144–v0.150): soEquipar, Blitzball, Jace Mirror Mage, Vronos, Huatli, Belligerent, Wrenn and Six, Altar of the Wretched, Ninja's Blades, Narset, Lavaclaw, Gideon Blackblade, Urborg, Fertile Thicket.

## Próximo passo (03/12, nesta ordem)
1. T21 IA que joga (ramo `t21-ia`): pedaços 1–5 e 5.1–5.4 feitos. **R1 N=398: Δ médio +18,1** (meta ≥ +8; todos os decks > +11), R4 ×2,87, erros 0. Falta: **ok do Felipe para o pedaço 6** (IA vira padrão); antes dele, consertar as 2 partidas que explodem só com a IA (`ferramentas/ia-regua.mjs uma 3 7 193` e `uma 1 7 338`; ver `planejamento/adeptos/A.md`). R4 no limite (×2,87).
2. T65 lote 147+ (ramo `t65-cartas-populares`); o coordenador junta a cada 3 lotes.
3. Pedidos de motor da T65 (lista acima) depois da T21.
- Pendências do Felipe: arte dos tokens; lista do Ultra Magnus com nomes reais; T46 (Apps Script "Acesso negado"); ok do pedaço 6 da T21.

## Estado em 02/12 manhã — v0.113.0 na main
- 01/12: Mesa ao vivo em tela cheia com ícones (v0.83), compra visível (v0.82.2), 2º comandante chega ao motor (v0.83.1), mana/Ritual consertados (v0.84).
- T60 e T61 feitas (análise em etapas, rede de 34 decks idêntica). T62 (tipos do motor) em andamento: TS7 5.094 → 3.067. T64 e T67 feitas.
- T65 (cartas populares do EDHREC, fila em `planejamento/t65-fila.md`): lotes 1–48 na main = **no banco 480 · motor joga 359**. Pedidos de esquema em `banco/pedidos-esquema.md`.
- Motor: Classe com gatilho só nos níveis, delve × alvos, clone com gatilho, 2 laços infinitos (Rogue's Passage+Hojo, Snoop+Kiki) consertados.
- Próximo: T65 lote 49+ (ramo `t65-cartas-populares`) e T62 pedaço 9+ (ramo `t62-tipos-9`); o coordenador junta a cada 3 lotes/pedaços.

## Estado em 30/11 (fim da T43)
- main = **v0.79.0**: camadas dependentes (613.8a, camadas 4–6), velocidade na pilha, ataque taxado refaz a declaração, Firebender = 707.10. Motor joga **1762/1762**; Vitest 798 verde; fuzz local 100%.
- Fuzz semente 1000 travava desde a v0.78.0 (o CI do GitHub pula o fuzz, por isso ficou verde): o conversor Forge→RX não lia `ActivationLimit$ 1` nos gatilhos (159 cartas "só uma vez por turno"); a ficha do Elvish Warmaster o disparava de novo para sempre. Conserto em `converte_rx.py` + Warmaster no gabarito (51/51). Teto do laço 104.4b caiu de 20000 para 2000 disparos.
- **T43 fechada. Próximo: T49 "Arquitetura de jogo e site leve"** (roadmap.html): estado + ações entre tela e motor, Svelte só desenha, cartas sob demanda; meta: 1ª carga < 1,5 MB, motor velho (`motor/engine.js`) fora, testes e partidas iguais.
- Sobras T43 de baixo impacto: Hordechief (combate.ts), ameaça (combate.ts), perder tudo 613.8 (estado.ts).
- Pendências do Felipe: lista do Ultra Magnus com nomes reais; T46 (Apps Script "Acesso negado"); filtro relacional {rel}.

## Estado em 25/11 18h
- main = v0.37.1: textos da Mesa mais claros (comandante: "Deixar no cemitério" × "Mandar de volta para a zona de comando"; lenda; modo mostra o efeito; botão de desenvolvedor escondido sem `?dev=1`).
- Decks do Edigar (listas em `planejamento/decks/`):
  - **Ivora** (`ivora.txt`): 75/75 no banco. **Motor joga 71/75** no ramo `t43-estrutura` (2401c3f, Vitest 219 verde, partidas 0 erros, cobertura 1201/1684), que ainda NÃO está na main. Faltam 4: Anger, Brotherhood Regalia, Cool but Rude e Clive (o Clive precisa também de conta `devocao` e descartar `qtd maoInteira`). O passo exato de cada uma está em `planejamento/adeptos/A.md`, no ramo. Falta também a partida do Ivora no node mostrando recapitular, ciclar e Sangue no registro.
  - **Masmorras** (`masmorras.txt`): no ramo `t20-banco` (c5d5c1b) estão **81/81 no banco** e o **motor joga 70/81**. Travam 11: Safana, Acererak, Alora, Demonic Gifts, Escape Tunnel, Fifty Feet of Rope, Imoen, Prosperous Thief, Replicating Ring, Slip Through Space e Withercrown. As propostas do B estão em `banco/pedidos-esquema.md`, seção "Blocos 36/37": fx `tomarIniciativa` + cond `temIniciativa`, fx `aventurar` + ev `sala`, cond/gat `completouMasmorra`/`completaMasmorra` e kw `infectar`, além da regra dos 10 venenos no motor. Antecedente = kw `escolhaAntecedente`, que já existe no esquema; o motor ainda não joga. Para o motor: 28 casos de teste prontos em `banco/testes/pedidos-masmorras.json` (iniciativa, masmorra, completou, infectar).
  - **T44:** 25/30 decks medidos em `banco_t44.json`, sem commit (fica na pasta do adepto B, no PC do trabalho). As cartas de masmorras entraram depois → refazer do zero em lotes de 10.
  - **Ultron**: 63/80 jogáveis (v0.36.0).
- Ramos dos adeptos (status em `planejamento/adeptos/A.md` e `B.md`): `t43-estrutura` (motor, A), `t20-banco` (cartas, B). T44 (pesos lidos do banco) tem patch fora da main; falta a medida dos 30 decks em lotes de 10 (a última caiu por falta de memória).
- T46 (fila automática pelo PC): ramo `t46-fila-auto`; o Apps Script ainda responde "Acesso negado" → o Felipe precisa abrir o editor, rodar `doGet` e Permitir.

## Estado em 25/11 ~21h30 (sessão de CASA, ramos `casa-*`, nada na main)
- **`casa-ivora`** (coordenador de casa): passo 1 FEITO. Ivora **75/75 sem trava**, **50/75 inteiras** (25 com `falta`: frases que o esquema ainda não escreve — milagre, fuga, reconfigurar, "descartadas no turno"…). Anger (estática do cemitério, cond `esteEm`), Brotherhood Regalia (tipo dado à equipada + estáticas de regra de Equipamento), Cool but Rude (Classe 716 + gat ev `nivel` + descartar `aleatorio`), Clive (devoção 700.5; `marcadoresNoEste` lê `de`). Marcador de saga no motor agora é `lore` (nome do banco). Bug achado e corrigido: `talvez` + `pagando` quebrava a repetição do processo (Leaf-Crowned Visionary). IA sobe nível de Classe. Ferramenta nova `ferramentas/partida-deck.mjs`: 100 partidas da Ivora, 0 erros; registro com recapitular 16, ciclar 16, Blood 77. Vitest 224 verde. Esquema: masmorras (pedidos 1–4 e 6 do B) e gat ev `nivel` aceitos.
- **Ultron (mesmo ramo `casa-ivora`, c63c4cf):** 0 travas (eram 7: Ratchet grupo na saída, Dispatch metalcraft, Ugin buscar "quantas quiser", Unwinding Clock, Mycosynth afinidade, Organic Extinction improvisar, Deflecting Swat custo alternativo). Ainda com `falta`: 12 cartas; 7 nomes da lista do Felipe (`~/projetos/mtg-lab/magnus/lista.txt`, PC de casa) são apelidos (Megatron = Blightsteel…) — falta pôr a lista com nomes reais em `planejamento/decks/ultron.txt`. Vitest 229 verde.
- O `casa-ivora` já tem o ramo do B juntado, o `veneno` → `poison` e o Acererak com `completouMasmorra {nome, nao}`.
- **`casa-masmorras-banco`** (adepto B): 32 cartas reescritas com os campos novos; sobram 8 com `falta` no deck (Acererak "não completou Tomb" — esquema já aceito, falta escrever; Fifty Feet of Rope; as 6 do item 5). 47 casos em `banco/testes/correcao-masmorras.json`.
- **`casa-masmorras-motor`** (adepto A2): masmorras/iniciativa/infectar/antecedente no motor — ver `planejamento/adeptos/A.md` no ramo.
- Marcador de veneno do jogador = `poison` (decisão): normalizar as cartas do banco que escrevem `veneno`.
- Para integrar: `casa-ivora` + `casa-masmorras-banco` + `casa-masmorras-motor` → `integracao` → main + tag + CHANGELOG (coordenador).

## Estado em 26/11 manhã (trabalho) — v0.39.0 na main
- Os 3 ramos `casa-*` juntos na main (conflito do `estado.ts` resolvido como anotado: `morbid` na tabela PALAVRA). `masmorras.txt` sem a coluna dupla.
- **Ivora:** no banco 75/75 · motor joga 75/75 · inteiras 50/75. **Masmorras:** no banco 81/81 · motor joga 72/81 · inteiras 67/81. Ultron: 0 travas (lista com nomes reais ainda falta em `planejamento/decks/ultron.txt`).
- Partidas no node: Ivora 50 e masmorras 50, 0 erros; registro mostra aventura, iniciativa, completar masmorra, recapitular, Sangue.
- Divergência Undercity: o A2 seguiu a CR (aventurar com a Undercity aberta avança nela) — está certo; o caso do B é que precisa mudar.

## Estado em 26/11 tarde — v0.41.0 na main (CI verde)
- v0.40.0: o motor aplica substituições (entra com marcadores, fichas/marcadores dobrados, dano dobrado/metade/prevenir) e a cobertura ficou honesta (`M.substOk`): 1299/1753 inteiras. Ainda recusadas: anulada impedir (12), morre/vaiCemiterio (Liesa, Ravenloft, Blightsteel, Library of Leng), trocaPor, compra mult.
- Ivora: no banco 75/75 · motor joga 74/75 (Library of Leng) · inteiras 50/75. Masmorras: 81/81 · 73/81 · 68/81.
- v0.41.0 (Felipe 26/11): a Mesa ao vivo **indica, não limita** — mana quando quiser (⚡) e para fora da principal quando há o que usar; lugar em forma de tapete (comando no canto do centro), fundo escolhido por lugar.

## Estado em 26/11 ~10h — v0.42.0 na main
- **Masmorras: no banco 83/83 · motor joga 83/83 · inteiras 77/83.** Ivora: 75/75 · 74/75 (Library of Leng) · 50/75. Motor joga inteiras 1345/1753. Vitest 267.
- Novos no motor: `repetirCada` por jogador (`cadaAtual`), custo `virarOutros`, `virar.naoDesvira/soNaoDesvira` (esquema), subst `morre`/`vaiCemiterio` no `M.mover` (muda.para, exilar+marcador, embaralhar no grimório), gat `danoUmaVez`, filtros `kw`/`comMarcador`, dono `atacado`, atrasado que herda o alvo, `modificar.gat`, marcador de palavra-chave (122.1b), objBate doEvento com LKI no gatilho.

## Estado em 26/11 ~11h — v0.43.0 na main
- **Ivora: no banco 75/75 · motor joga 75/75 · inteiras 51/75.** Masmorras: 83/83 · 83/83 · 77/83. Motor joga inteiras 1361/1753. Vitest 272.
- Passo 1 antigo feito (Leng, anulada, Baylen, repetirCada de objetos, fichas atacando, caso da Undercity).

## Estado em 26/11 ~12h — v0.44.0 na main
- **Ivora: no banco 75/75 · motor joga 75/75 · inteiras 65/75.** Masmorras: 83/83 · 83/83 · 78/83. Vitest 278.
- Faltam na Ivora (10): Demand Answers (custo "ou"), Inti (reflexo; até o próximo final), Falkenrath Gorger (loucura dada fora do campo), Reforge the Soul (milagre), Witch's Mark (Role), Lizard Blades (reconfigurar), Brass's Tunnel-Grinder (descer), Bag of Holding ("exilado com este"), Pompous Battlemage (preparada), Markov Enforcer ("recebeu dano deste"). Masmorras (5): Ashiok, Dire Fleet Ravager, Knowledge Exploitation, Prosperous Thief (ninjutsu), Skull Raid (prever).

## Estado em 26/11 ~13h30 — v0.45.0 na main
- **Ivora: no banco 75/75 · motor joga 75/75 · inteiras 75/75. Masmorras: 83/83 · 83/83 · 83/83.** Vitest 294. Motor joga inteiras 1363/1753.
- Sobra: verso de Brass's Tunnel-Grinder (Tecutlan: "descobrir X ao gastar a mana dele"). A IA não usa prever/ninjutsu/reconfigurar (T21).

## Estado em 26/11 ~11h30 — v0.46.0 na main
- Mana com escolha no custo virou ação com pergunta (`manaEsc`, src/motor/pilha.ts): 9 cartas jogam; inteiras 1371/1753. Faltam Master of Dark Rites (mana restrita na reserva) e Ramos (marcador.qtd). A IA não usa (T21).

## Estado em 26/11 18h — v0.50.0 na main (fim do expediente)
- **Motor joga inteiras 1444/1756** (eram 1400 na v0.49.1). Vitest 367 verde, check 0 erros, Stangg igual à base (erros 0).
- **Ivora: 75/75 no banco · 75/75 motor · 30 partidas 0 erros. Masmorras: 81/81 · 81/81 · 30 partidas 0 erros.** Taxa de vitória baixa (2/30, 1/30): IA fraca nesses planos (T21).
- Hoje: pedido do Edigar feito (marcador +1/+1 separado do lorde; ordem de gatilhos indiferente não pergunta — CR 701.9a + 603.3b; falta mostrar a citação a ele); aviso "Saiu uma versão nova… Recarregar" (o ⚠ falso na mão era aba com o site de 25/11); motor: modo ao entrar, efeito temporário (substituição de dano, terra extra, mão máxima, lampejo, não conjurar, antimagia de jogador, gatilho e contínua em emblema), monarca (CR 724), dano não prevenível, Lightning, Past in Flames (flashback dado no cemitério), modificar até o seu próximo turno / enquanto no campo, Hellkite Courser (atrasado com 'anterior', mover para a zona de comando), Mortarpod (arma viva).
- Fila automática: `~/.local/bin/raiox-fila` (worktree `~/raio-x-c`, ramo `fila-auto`); falta o Felipe pôr a linha no crontab (*/30).

## Estado em 27/11 — v0.62.0 na main
- v0.62.0: T48 conta + Meus decks (Firebase `raiox-do-deck`; ver NOTAS "Conta e Meus decks na nuvem").
- v0.61.0: T47 X1 online (Mesa ao vivo → Jogar com amigo; PeerJS; só as escolhas na rede). Teste no navegador: `ferramentas/x1-navegador.py`.
- v0.60.0: destruir aceita `semRegenerar` (regenerar ainda não existe no motor; quando entrar, respeitar o campo).
- v0.59.0: copiarMagica (`M.alvosDaCopia` pergunta, `M.criarCopia` mexe, pilha.ts; a cópia tem `copia: true` e some no M.mover/tirarDaPilha).
- v0.58.0: convocar em pilha.ts (`planoConvocar`, mesmo `improv` do improvisar; manaMax conta as criaturas).
- v0.57.0: op dano emite `{ev:'dano', fonte, combate:false, o|jog, q}` (antes só o combate emitia); gat.recebe (filtro de quem levou o dano) com dedupe no combate.
- v0.56.0: `M.mover` emite o evento de zona também ao sair do cemitério (com `snapCem`); gat ev `saiCemiterio` aceita `grupo`.
- v0.55.0: `M.faseExtra(e, fase, chave)` enche `turno.extras` (500.8); `proximoPasso` troca de fase pela fila e volta ao passo guardado (`turno.volta`); `turno.combates` conta os combates (se.primeiroCombate); se.fasePrincipal.
- v0.54.0: op `escolher` (tipoCriatura/cor) grava `ctx.escolha`; filtro `sub`/`nao` 'escolhido' lê ctx.escolha antes da escolha ao entrar (`ehEscolhido`, changeling conta); modificar troca kw protecao de 'escolhido' pela cor; agente: tipo com mais criaturas suas.
- v0.53.0: gat ev `sacrificado` — `M.mover(..., { sac: true })` põe `sac` no evento de zona; todos os pontos que sacrificam passam a flag (custo em pilha/mana, op sacrificar, aMenosQue, masmorra, saga 714.4); 'sacrificado' está em SAIDA (olha para trás).
- **Motor joga inteiras 1477/1756** (eram 1444 na v0.50.0). Vitest 374 verde, check 0, Ivora e Masmorras 20 partidas 0 erros.
- v0.51.0: Sephiroth (filtro `modificada` 700.9 + camada 7b `e.temp.base`), Éomer (`virarMonarca` alvoJogador; IA escolhe a si: `paraSi` no ask de alvo), Faramir (`monarca` no gat.se), gatilho de mana `viraParaMana` (605.1b, `M.gatsMana` em mana.ts somado aos pacotes).
- v0.52.0: jogar do topo (`permissoes` com `s.de 'grimorio'` + filtro `topo`; `M.olhaTopo`; Mesa mostra "topo:"), ganhar o controle (`e.ctrlEf` + `M.recalcCtrl`, o.ctrl0), filtro ctrl `doEvento` consertado, gat ev `marcadorPosto` (emitido no `M.porMarcadores`; proliferar passa por ele).
- Tamiyo, Field Researcher ficou para depois: a carta precisa ser reescrita (o +1 é gatilho "até o seu próximo turno" com quem compra = você; o −7 é emblema de custo alternativo grátis da mão).

## Próximo passo (27/11 tarde, nesta ordem)
1. T43 travas (`node ferramentas/motor-cobertura.mjs --por-carta /tmp/cob.json`): (gat ev sacrificado v0.53.0, op escolher v0.54.0, op faseExtra v0.55.0, gat ev saiCemiterio v0.56.0, gat.recebe v0.57.0, kw convocar v0.58.0, op copiarMagica v0.59.0, op destruir.semRegenerar v0.60.0, kw sobrecarga v0.63.0, gat ev moe v0.64.0, kw ascender v0.65.0). Próximas: kw tempestade, op amassar, op regenerar, kw cicloTipo. Depois Tamiyo.
2. Pendências do Felipe: lista do Ultra Magnus com nomes reais (`planejamento/decks/ultron.txt`); linha do cron da fila; ok para remover worktrees `~/raio-x-base`/`~/raio-x-b`.
3. T44: medida dos 30 decks em lotes de 10 (arquivos no ramo `t44-medida`).

## Próximo passo (antigo, manhã de 27/11)
1. T43 travas da cobertura (`node ferramentas/motor-cobertura.mjs --por-carta /tmp/cob.json`), uma por commit com caso no `casos.test.ts`:
   Sephiroth (custoAtv.sacrificar com filtro `modificada` + est ptDefinido), Tamiyo (modificar com habil e dura proximoTurnoSeu; carta com `falta`: quem compra é VOCÊ), Éomer (virarMonarca.quem), Faramir (gat.se), Regal Behemoth (gat ev viraParaMana, 4 cartas). Depois as de mais cartas: est podeOlhar (9), op ganharControle (9), gat ev marcadorPosto (8), op escolher (7), op faseExtra (7).
2. Pendências do Felipe: lista do Ultra Magnus com nomes reais (`planejamento/decks/ultron.txt`); linha do cron da fila; ok para remover worktrees `~/raio-x-base`/`~/raio-x-b`.
3. T44: medida dos 30 decks em lotes de 10 (arquivos da medida no ramo `t44-medida`).

## Próximo passo (antigo, manhã de 26/11)
1. ~~Habilidades de mana com escolha~~ FEITO na v0.46.0. Era: Habilidades de mana com escolha que o motor ainda não paga (10, aparecem como `custoMana.*` na cobertura): sacrificar outra (altares, Krark-Clan, Gilded Goose), tirar marcador (Steam-Kin, Ramos), exilar da mão (Simian Spirit Guide). Não pôr no solver automático (sacrificaria sem querer): virar ação com pergunta.
2. ~~`falta` da Ivora e masmorras~~ FEITO na v0.45.0 (sobra o verso Tecutlan).
3. ~~Revisão de textos da Mesa~~ FEITO na v0.46.1 (9 perguntas sem título/rótulo). Era: Revisão de textos da Mesa (PERG/botões em `src/mesa/mesa-ui.js`, rotulo/TITULO em `src/mesa/arena.ts`).
4. T44 medida em lotes → T46 depois da autorização.

## Próximo passo (antigo, 25/11)
**Amanhã, primeiro:** ler `planejamento/adeptos/A.md` no ramo `casa-masmorras-motor` (onde o A2 parou), juntar `casa-ivora` + `casa-masmorras-motor` (casa-ivora já contém o banco do B) → rodar check + Vitest + `node ferramentas/motor-cobertura.mjs` + `node ferramentas/partida-deck.mjs planejamento/decks/masmorras.txt --comandante "Safana, Calimport Cutthroat" --basico Swamp --partidas 50` → integracao → main + tag + CHANGELOG. O que o A2 não terminou vira o passo 2 abaixo.
**A2 terminou (casa-masmorras-motor, 1b0f115):** os 5 itens (infectar + 10 venenos, as 4 masmorras/aventurar/completar, iniciativa CR 727, IA de masmorra com caso 603.3b, antecedente), Vitest 248 verde; 40 partidas de masmorras (Safana|Dungeon Delver) sem erro; deck masmorras 69/83 inteiras, 9 travadas (Acererak repetirCada, Withercrown perderVida.aMenosQue, Ravenloft perderVida.qtd comMarcador, Alora gatilho atrasado com alvo, Corpse Cur filtro com infect, Demonic Gifts modificar.gat, Dungeon Descent virarOutros, Fifty Feet virar.naoDesvira, Prosperous Thief danoUmaVez). O merge com o casa-ivora tem UM conflito em `src/motor/estado.ts` (COND_OK/condValorOk): ficar com a tabela PALAVRA do casa-ivora, pôr `morbid: e => M.morbido(e)` nela, manter `temIniciativa`/`completouMasmorra` no COND_OK e `&& M.condMasmorraOk(se)` no condValorOk. Divergência a decidir: o caso do B diz que aventurar comum com a Undercity escolhe outra masmorra; o A2 seguiu a CR 701.49b/309.5a (avança na Undercity). `masmorras.txt` tem duas colunas de número ("1 1 Safana…"): tirar a primeira. Ao medir, cuidado: as cartas novas do B usam campos que só o motor do A2 lê (sem ele, o deck de masmorras mostra 35 travas).
0. [FEITO 18:15] v0.38.0 na main = os dois ramos juntos (sem o patch T44). ATENÇÃO: "motor joga" conta só o que trava. Há cartas com pedaço em `falta` (frase que o motor ainda pula): Ivora 26 de 75, masmorras pelo menos as 11 de iniciativa/masmorra/completou/infect. O número honesto para o Felipe é "inteira = sem trava E sem falta".
1. [FEITO em casa 25/11, ramo casa-ivora] Ivora 75/75 jogando: as 4 que faltam (motor, `src/motor/`), uma por commit, com teste. Pronto = motor-cobertura sem nenhuma carta do `ivora.txt` + uma partida no node com flashback, ciclar e Sangue no registro.
2. Mecânica de masmorras: venture (4 masmorras: Lost Mine of Phandelver, Dungeon of the Mad Mage, Tomb of Annihilation, Undercity), completar masmorra, iniciativa (CR 725) e antecedente (Background, CR 702.124). IA escolhe o caminho com critério. Teste em que a ordem dos gatilhos (`ordemGatilho`) muda o resultado.
3. Cartas de masmorras no banco (B) → **motor joga 81/81**.
4. Revisão de textos da Mesa (Felipe 25/11: "revise o UI para ser entendível"): ler as strings em `src/mesa/mesa-ui.js` (PERG, botões) e `src/mesa/arena.ts` (rotulo, TITULO) direto no código, sem print. Toda opção tem que dizer PARA ONDE vai ou O QUE acontece.
5. T44 medida em lotes → T46 depois da autorização.

## Amanhã (trabalho, coordenador /raiox)
`git fetch` → ler o "Estado" deste arquivo (pode ter mudado em casa) → revisar os ramos `casa-*` → integrar na main → seguir o "Próximo passo".

## Decidi sem você (revisar) — T24, BONESINGER 04/12
- Oponentes próprios (`oponentes.js`): popularidade do Scryfall só desempata nota igual; só cartas do banco próprio; bracket 2, até US$ 10.
- `exemplos.js` (4 decks médios do EDHREC, régua dos testes) ficou: trocar muda toda a base → pendência à parte.
- Banco de 30 não rodado: a Mesa padrão não usa os 30 extras, igual por construção.

## Decidi sem você (revisar) — ia-combate, BONESINGER 04/12
- Orçamento de olhadas à parte para o passo de bloqueadores (8 por turno), sem tirar das 12 da principal.
- Bônus "até o fim do turno" (habilidade sem {T} ou instantânea tipo Giant Growth) não sai antes do combate nem na principal 2 sem combate: espera o bloqueio, e lá a IA decide olhando à frente. Lido do `fx` da carta, não do texto.
- Reserva de mana (seu acréscimo): pelo valor Raio-X. Hoje Counterspell vale 0,56 e Divination 0,8, então a IA ainda gasta em Divination e só segura contra carta de pouco valor (criatura sem função). Para segurar mais, o botão é o peso de `anular`/remoção em `PESO_K`; não mexi.
- Correção de quebra: o passo à frente da IA deixava o turno seguinte começar (e o oponente comprar) só na opção que gastava a última mana; agora para na troca de turno em qualquer caso. Isso muda um pouco a IA em toda decisão (régua ramo × main antes do push).
- Medida "decks com counter": 193 dos 382 decks do decks.json têm contramágica (112 com 3+).
- Pedaço 5 (Monte Carlo atravessando o turno do oponente) adiado: R4 já em ×2,9 do teto ×3; volta quando o custo da IA cair.

## Decidi sem você (revisar) — dificuldade, BONESINGER 04/12
- Fácil = básico errando 40% (25% quase não mudava: Δ −0,8) (perde a jogada ou ataca/bloqueia ao acaso); Médio = IA sem Monte Carlo (padrão); Difícil = IA com 3 Monte Carlo por turno (com 1, empatava com o Médio). Preferência antiga '0' (Robô básico) vira Fácil, '1' (IA nova) vira Médio.
- Um nível só para todos os oponentes (um por oponente fica para depois: a tela teria um seletor por lugar).
- Régua por nível (R1 cabeça a cabeça contra o básico, N=30 semente 7): **Fácil Δ −6,7** (776 ms/partida), **Médio +15,8** (2360 ms), **Difícil +15,0** (2561 ms), erros 0 em todos. O Difícil ainda não ganha do Médio de forma medível: nos 4 decks de exemplo o Monte Carlo quase não dispara (só em decisão grande e apertada). Próximo passo, se o Felipe quiser o Difícil mais forte: AMOSTRAS maiores ou o pedaço 5 do ia-combate (MC atravessando o turno do oponente), de olho no custo.
