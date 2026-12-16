---
name: raiox
description: Projeto Raio-X do Deck (~/raio-x-deck, site de análise de decks de Commander/MTG do Felipe, GitHub CrunkyJager/raio-x-deck). Use quando o Felipe digitar /raiox, pedir para retomar/continuar o Raio-X, ou mexer em analise.js, montar.js, mesa, motor, Forge (forge-db.js/converte.py), planos, roadmap ou testes do projeto. Para montar/precificar um deck sem mexer no código, use mtg-decks.
---

# Raio-X do Deck

**Objetivo (Felipe 16/12):** mistura de Scryfall + Moxfield + Untap com o que gostamos do Arena, para jogar com os amigos em call. Ou seja: site livre onde as pessoas jogam Magic com os seus decks — mesa tipo Untap, com animações e ajudas para não ser complicado e chato de jogar — mais a ajuda na criação do deck e as sugestões (função/peso de cada carta: o que entra, o que sai e por quê; `efetiv`/`triangula` em `analise.js`). Os adeptos provam as cartas para elas jogarem certo na Mesa; o banco de 30 decks é só portão. Funciona sem o Claude.

## Começo de sessão
1. `raiox-retomar` → andamento, arquivo de retomar, git curto. Seguir a tarefa "AGORA" dele.
2. Ler só o trecho que precisa: `grep -n`/`sed -n`. Nunca o arquivo inteiro (analise.js tem ~1,9 mil linhas; cards-db/forge-db/papeis-ia são JSON de 1 linha — **nunca** dar cat neles).

## Regras (não negociar)
- **Tarefas NA ORDEM do roadmap** (T03 antes de T04…). Nunca adiantar uma T sem perguntar; tarefa que depende do Felipe → perguntar na hora (AskUserQuestion), não pular.
- **Não parar entre partes (Felipe 24/11).** Acabou uma parte/tarefa → publicar e emendar a próxima do roadmap na mesma resposta, sem esperar ele falar. O hook `sac-teto.py` bloqueia o fim da resposta enquanto a conversa está abaixo de 200k (`~/sac-fila/estado/teto_k_raiox`); a 200k ele pede o retomar e roda o autoclear, que volta com `/raiox`. Parar só se ele pedir, se a tarefa depende dele (AskUserQuestion) ou se o roadmap acabou: `touch ~/sac-fila/estado/.raiox_parar` (o `raiox-retomar` apaga). Sem subagentes; conta Max compartilhada com o SAC.
- **NUNCA encerrar a resposta antes dos 200k (Felipe 09/12, repetido várias vezes).** Encerrar = o autoclear nunca roda e o trabalho para. "Esperando adepto/CI" NÃO é motivo para parar: o líder pega trabalho próprio (próxima T do roadmap que não dependa dos adeptos, pendência do CONTINUAR, segurança, revisão do ramo de um adepto) e só confere os avisos entre um passo e outro. Sem trabalho nenhum → abrir a próxima T do roadmap. Mensagem curta ao Felipe só no meio do trabalho, sem fechar o turno.
- **"No banco" ≠ "funciona" (Felipe 25/11).** Deck entregue = "no banco X/Y" E "motor joga X/Y" (`motor-cobertura.mjs --por-carta`). **"Motor joga" ≠ "funciona" (Felipe 10/12):** só dizer "funciona" com "testada em jogo X/Y" (caso que joga a carta e confere pelo Oracle; adepto EXARCH, T69). Dar os 3 números juntos. Revisar UI lendo as strings no código, sem print. Fim do expediente: `planejamento/CONTINUAR.md` na main é a fonte para retomar (casa/amanhã).
- **Dado estruturado antes de regex.** Função/peso da carta vem do banco próprio (`banco/cartas`) + Scryfall. Regex no inglês só como reserva para carta sem dado. Adivinhar frase do inglês foi o erro do projeto.
- **Não calibrar pelos 4 exemplos** (Stangg, Krenko, Lathril, Edgar). Validar no banco de 30 decks do EDHREC (`ferramentas/calibra/banco*.py`).
- T45 (09/12, v0.256): o Forge saiu do repositório (conversor, testa.py, cartas-rx). Função/peso vêm só do banco próprio (`banco/cartas`).
- O Felipe NÃO mexe no repo. As alterações soltas (NOTAS.md, analise.js, converte.py, forge-db.js, index.html) são da sessão Claude de 19/11: Forge revertido (banco 30 piorou +0,68→−0,23), cópia no ramo `forge-pesos` + 2º conserto local. Repo local estava 5 commits atrás do GitHub (20/11): `git fetch` antes de tudo.
- **Adeptos na NUVEM (Felipe 16/12: "deixa aqui só o essencial"; "quem já foi para a VM fecha aqui").** EXARCH, WRAITHSEER, BONESINGER e SPIRITSEER rodam numa máquina do GitHub: `raiox-adepto PAPEL BASE SAIDA ordem.md [modelo]` (ordem completa no arquivo, com a lista de cartas DENTRO, nunca caminho ~/oficina; EXARCH = `claude-sonnet-5-5`, resto Opus). `RAIOX_ADEPTO_SEM_ESPERA=1` só dispara; o resultado volta no ramo SAIDA + RESUMO. O líder junta o ramo de saída (prova-nuvem-N → prova-cartas; conserto → EXARCH prova de novo). Lista do lote: `~/oficina/lista-lote.sh N`. Só o WARLOCK (Mesa/site) fica no PC. Das 20 máquinas do GitHub: 5 fixas para adeptos, 15 para o banco de 30 (Felipe 16/12). `forja-equipe subir` pula quem tem `"nuvem": true`.
- **CPU (Felipe 30/11: 5 adeptos travaram o PC a 100%; 02/12: 3 pesados bateram 100% → `raiox-pesado` tem 2 vagas no PC todo, o líder também usa).** No máximo 2 adeptos rodando coisa pesada ao mesmo tempo; todo node/vitest/python pesado com `nice -n 15` (o `raiox-testes` já usa); Vitest limitado a 4 workers (`vitest.config.ts`); WSL com `processors=16` no `.wslconfig`. Antes de abrir adepto, `uptime`: carga > 12 → não abrir.
- **Nome do adepto (30/11, barra da Forja):** abrir com `claude -n adepto-motor` (ou `adepto-site`/`RAIOX-A`) → vira ◇ BONESINGER; `-n adepto-banco` (ou `adepto-cartas`/`RAIOX-B`) → ◈ SPIRITSEER. Outro nome fica "SERVITOR" solto na barra, fora do esquadrão do Farseer; nome novo → pôr no `_titulos` do `~/.claude/forja-papeis.json`.
- **Equipe (MUNITORUM 04/12):** `forja-equipe ver` = quem está aberto/parado; `forja-equipe subir RAIO-X` reabre BONESINGER/SPIRITSEER (pasta e ordem em `~/.claude/equipes/RAIO-X.json`; WARLOCK só sob demanda: `forja-equipe abrir RAIO-X WARLOCK`). Mudou área/ramo/ordem de um adepto → atualize o json. Já faz a barra/espelho abaixo sozinho.
- **`forja-equipe abrir` já espelha sozinho: NÃO rodar `forja-espelhar` depois (16/12: espelho e barra duplicados bugaram o WRAITHSEER-SO).** Só para adepto aberto na mão.
- **Barra única da Câmara das Runas (02/12):** depois de abrir o adepto num painel (`split-window -P -F '#{pane_id}'`), rode `forja-espelhar <pane_id>`: o adepto vai para a janela escondida "·NOME", fica o espelho na coluna da direita e todos recebem ordens pela barra embaixo (clique no espelho = escolhe o alvo). Nome novo de adepto → também na lista `_layout.ordem` do forja-papeis.json.
- Responder curto, em português. **NÃO perguntar (Felipe 04/12: "parou de ficar me pedindo e perguntando tudo")**: ok/aprovação/escolha do roadmap → escolher a recomendada, fazer, anotar em CONTINUAR.md "Decidi sem você (revisar)" e seguir. AskUserQuestion só para o irreversível ou algo que só ele tem (login, arquivo). **Exceto se ele avisou que saiu ou deu hora para desligar (Felipe 04/12): aí NUNCA AskUserQuestion — escolher a opção recomendada, aplicar, anotar em CONTINUAR.md "Decidi sem você (revisar)" e seguir; a hora de fechar/desligar manda.**
- Teto 200k em qualquer painel (o hook reconhece a sessão pelo `/raiox`). Chegou perto → deixar o retomar em dia; o autoclear entra sozinho. Se o hook falhar, rodar `~/.claude/bin/autoclear.sh "" "/raiox"` sem avisar.
- Nome do produto: "Raio-X" por enquanto. Não puxar o assunto de nome.

## Comandos
| Comando | O que faz |
|---|---|
| `raiox-retomar` | onde parei + pendências + git |
| `raiox-testes` | partida Stangg 200 5, lacunas, Vitest, carga — só o resumo, com a linha de base ao lado (~4 min) |
| `raiox-fim "<nota>" [--feito Txx] [--atual Tyy]` | gasto PEDIDO/CONVERSA + andamento.json + borda do tmux + nota no retomar |
| `raiox-andamento [--ver]` | borda do tmux: ⚜ OPUS RAIO-X barra · n/27 · fase tarefa |
| `python3 -m http.server 8765` | ver o site local (Chrome headless: `~/.venv-pw/bin/python` + playwright) |

Linha de base (`ferramentas/ci/base.json`, 16/12 v0.311, eminência do Edgar no comando): Stangg 10.0 / Krenko 31.5 / Lathril 11.5 / Edgar 47.0 · turno 9.3 · **erros 0** · gabarito 67/76/78. Mudou sem querer → investigar antes de seguir.

## Mapa do repositório
Guia de trabalho do projeto (ler carta, plano, validar, juntar): `CONTRIBUINDO.md` na raiz do repo (T25). Esta skill só aponta para ele e obriga a validação.
Tabela de arquivos em `~/.claude/skills/raiox/mapa.md` (ler só quando precisar achar um arquivo).

## Como mexer
- **Função/peso de uma carta:** o arquivo dela em `banco/cartas/<nome>.json`; faltou → escrever/corrigir a carta (lote do adepto) com caso no Vitest.
- **Plano/tema:** plano = como o deck ganha; tema = de que peças é feito. Seguir `planos.md` (principal + secundário).
- **Validar:** `raiox-testes` sempre; mudança de peso → também banco de 30 (`banco_mesa.py TAG`, servidor na 8765).
- **Banco de 30 = só portão (Felipe 16/12):** os 30 decks são do EDHREC e nunca mudam; o banco só confere se as trocas sugeridas ajudam. Passa/não passa por versão; NÃO investigar oscilação de deck isolado (Bumbleflower foi ruído, trabalho infinito).
- **Worktree (Felipe 07/12: 41 pastas repetidas, 7,6 GB):** juntou o ramo na main → `git worktree remove <pasta>` na hora; node_modules por symlink (`ln -s ~/raio-x-j190/node_modules`), nunca npm ci em worktree. Apagar sobras antigas só com ok dele.
- **Publicar** (sem pedir ok, Felipe 24/11; sem pendências pela metade): ramo novo → commit em português → push do ramo → `raiox-testes` → merge na `main` → push (GitHub Pages). Se mexeu no site: NOTAS.md em dia, trocar `?v=`/`RAIOX_V`.

## Fim de tarefa
0. Testar a lógica do que fez antes de dizer pronto (Felipe 24/11): rodar o caso de verdade e conferir se os números fazem sentido.
1. `raiox-testes` (se mexeu em código).
2. Reescrever `~/sac-fila/v3/estado/retomar_outros_1.md` (Regras / Feito / AGORA / Depois / Pendências do Felipe), curto.
3. `raiox-fim "<nota>" --feito Txx --atual Tyy` e informar ao Felipe o PEDIDO/CONVERSA.
4. Só marcar tarefa como feita depois do ok dele quando ela depende de aprovação (ex.: T04).
