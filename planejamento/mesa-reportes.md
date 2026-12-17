# Mesa: triagem dos reportes dos testers (WARLOCK, dono da Mesa desde 10/12/2026)

Tipos: **TELA** (conserto meu) · **REGRA** (carta joga errado → EXARCH faz o caso, WRAITHSEER conserta) ·
**EXPLICAÇÃO** (regra certa, mas a tela não explicou) · **FEITO** (já consertado na main).

| Quando | Reporte | Tipo | O que é / o que foi feito |
|---|---|---|---|
| 16/12 tester | Proliferar: "a pergunta mostra as cartas mas não diz o que está acontecendo" | FEITO (TELA) | Título "Proliferar: escolha quem ganha +1 de cada marcador que já tem"; cada opção diz os marcadores dela ("Muro · +1/+1 ×3", "Voja · veneno 1", e "(de Fulano)" se for de outro); o Pronto diz "os escolhidos ganham +1". perguntas.ts (marcadoresTexto), caso em src/mesa/proliferar.test.ts. |
| 16/12 Safana × Voja (ULPY, semente 60212359) | "eu não bloqueei com o comandante" (turno 7: "Você bloqueia: Safana×Voja, Secret Door×Voja") | FEITO (TELA) | Nem a tela vinha marcada nem a IA declarou: foi um clique a mais. A resposta é a posição da opção, e o bloqueio pergunta um bloqueador por vez (a lista encolhe). O 2º clique na mesma tela (clique duplo + Confirmar) entrava como resposta da pergunta seguinte, e a mesma posição já era o Safana. A trava da tela não funcionava (o Jogar lia T só ao nascer). Agora a resposta leva o número da pergunta e só vale com ela aberta (src/mesa/resposta.ts), e a trava é lida das props. Cena montada em src/mesa/bloqueio.test.ts. |
| 14/12 09:44 adepto (teste) | TESTE do Claude antes do beta | — | Conferência do beta (T42): o reporte chega. Pode apagar. |
| 12/12 12:28 Stangg | "pus uma Aura no comandante e ele virou também" | FEITO | A Jaspera Sentinel ("{T}, vire outra criatura sua: mana") pagou a Spider Umbra virando o Stangg recém-conjurado, sem linha no registro. Agora o comandante é o último a ser virado e o registro diz "vira X para a mana de Y" (mana.ts, caso em prova/voja.test.ts). |
| 10/12 19:45 WARLOCK | seta ao escolher alvo; registro dizia "morre" para carta sacrificada | FEITO | mesa-01: seta da fonte (campo, pilha ou mão) até cada alvo possível; o registro diz "é sacrificado" (ex.: Treasure). |
| 10/12 15:40 Felipe | "tenho a prioridade mas não sei o que está acontecendo" | TELA | A pilha já aparece inteira no centro (b358c976). Faltava dizer o que cada item faz: agora cada mágica/habilidade da pilha diz em português o que faz e em quem ("Anula Ultra Magnus", "Exila Ivora; no fim do turno, ...") — src/mesa/resumo-efeito.ts (mesa-01). |
| 10/12 13:00 Ivora | "descartei a mão inteira e o efeito da comandante não funcionou" | EXPLICAÇÃO | Valakut Awakening põe as cartas no fundo do grimório: não é descarte, a Ivora não ganha marcador. O resumo da pilha agora mostra o que a carta faz. |
| 10/12 12:48 Ivora | "conjurei, as habilidades apareceram, não funcionaram e ela morreu" | EXPLICAÇÃO | Não morreu: a Phelia exilou a Ivora ao atacar e devolveu no fim do turno (e o gatilho de entrar deu o Blood de novo). Na pilha agora aparece "Exila Ivora; no fim do turno, ...". |
| 10/12 12:47 Ivora | "passa a minha prioridade sozinho" | FEITO | 8943f964 e 71e4d517 (v0.274.0): a Mesa nunca passa sozinha, nem na própria mágica. |
| 10/12 12:41 Ultra Magnus | "aparece e some quando ataco, sem virar" | FEITO | a83e71cc (v0.274.0): mostra o lado virado e o veículo não some fora do seu turno. |
| 10/12 12:39 Ultra Magnus | "tenho mana para o convertido (+2 de imposto), mas não aparece a opção" | FEITO (conferir) | Motor: da zona de comando, com imposto 1 e 7 terrenos, podeConjurar = sim (teste local). A opção "convertida (entra já virada)" ganhou nome em a83e71cc. Se voltar a acontecer, pedir o registro. |
| 10/12 12:38 Ultra Magnus | "como ele morreu? só piscou" | EXPLICAÇÃO | Null Elemental Blast anulou (ele é multicolorido) e ele voltou ao comando. Agora a pilha diz "Anula Ultra Magnus, Tactician" antes do botão. |
| 10/12 12:37 Ultra Magnus | "Conjurar normal / Conjurar normal" | FEITO | a83e71cc: a convertida tem nome. |
| 10/12 12:30 Ultra Magnus | "não consigo clicar no comandante" | FEITO | 71e4d517: botão direito amplia o comandante. |
| 10/12 12:25 Safana | "por que ela foi ao cemitério se sacrifiquei a terra?" | EXPLICAÇÃO | Oubliette: descarta 1 e sacrifica 1 artefato, 1 criatura e 1 terreno. A Safana era a única criatura. A pergunta agora diz "Sacrifique 1 artefato, 1 criatura e 1 terreno: vão todos juntos" (precisa do ctx de a8de9651, ramo conserto-provas do WRAITHSEER). |
| 10/12 12:19 | "Oubliette: qual o efeito? não mostra" | FEITO | c21d00fd: a escolha de sala mostra o efeito. Imagem da sala: item 3 da ordem. |
| 10/12 12:16 sugestão | parar de passar prioridade sozinho; mostrar a masmorra (não só o nome) | FEITO / TELA | Prioridade: v0.274.0. Imagem da masmorra e das salas: em andamento (mesa-01). |
| 03/12 16:54 edigar | Plague Myr: mana incolor gasta errado | REGRA (antigo) | Pagamento automático; passar ao EXARCH se ainda acontecer. |
| 03/12 (2) | TESTE do Claude | — | Pode apagar. |
