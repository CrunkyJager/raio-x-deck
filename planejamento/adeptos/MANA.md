# Adepto MANA — Dark Ritual e pagar mana na Mesa ao vivo (01/12)

Você está no worktree ~/raio-x-mana, ramo t55-mana (a partir da main v0.83.2). Responda curto, em português.
Regras: nice -n 15 em node/vitest/python pesado; no máximo 1 coisa pesada por vez. Não mexer em outros worktrees.
O coordenador (painel à esquerda) está mexendo no layout da mesa (Jogar.svelte e CSS .ja-lug/.ja-campo/.ja-zonas no
index.html): evite essas partes; seu trabalho é no fluxo da pergunta 'lanca' (src/mesa/arena-nova.ts ~linhas 380–430)
e no centro da mesa (.ja-meio / bloco {#if q.tipo === 'lanca'} do Jogar.svelte).

## O que o Felipe disse
"dark ritual não funcionou, a parte de tapar mana não tá funcionando, você já pode só clicar na carta que tem mana e não
ter que tapar as manas e conforme vai gerando as manas mostra qual você pode jogar, por isso tá bugando"

## O que o coordenador já mediu (no navegador, deck de teste Swamp + Dark Ritual + Gray Merchant)
- Clicar no Dark Ritual lança (o motor vira um Swamp sozinho). Mas a mágica fica NA PILHA e a tela volta com
  "Sua prioridade · responda ou passe" e só um botão "Passar". Para resolver o Ritual é preciso clicar "Passar" — o
  jogador lê isso como passar a vez e acha que o Ritual não funcionou.
- Depois de passar: resolve, "Reserva: BBB", mana 4, e as cartas que cabem ficam clicáveis. O motor está certo.
- Os botões "⚡ Swamp → {B}" (gerar mana na mão) confundem: o pagamento já é automático.

## O que fazer
1. Mágica própria na pilha sem resposta de ninguém: o botão principal vira "Resolver <nome> ▶" (não "Passar"), e a
   carta na pilha aparece no centro. Melhor ainda: se você lançou e ninguém pode responder, resolver sozinho.
2. Tirar da frente os botões de gerar mana de terreno básico/fonte simples (pagamento é automático). Manter só o que
   não é automático (ex.: mana com escolha/custo, rituais já são mágicas). Se tirar tudo quebrar algum caso, esconder
   atrás de um "mais ▾".
3. A mão mostra o que dá para lançar com a mana atual (reserva + fontes desvirada) — conferir que atualiza na hora
   depois do Ritual e que carta que não cabe fica apagada.
4. Testar no navegador (Playwright: ~/.venv-pw/bin/python; servidor `nice -n 15 npx vite --port 5202 --strictPort`
   depois de `node ferramentas/db/pedacos.mjs`). Roteiro pronto para copiar: /tmp/claude-1000/-home-lucas/1a64192e-88ce-4f98-9b33-454fca461796/scratchpad/rit.py
   (deck de teste rit.txt ao lado). Rodar também: npm run -s check, npx vitest run, node ferramentas/mesa-nova.mjs 7 --humano --x1.
5. Commit em português (git -c user.name=Crunky_Jager -c user.email=65680842+CrunkyJager@users.noreply.github.com),
   push do ramo t55-mana. NÃO fazer merge na main: avise o coordenador (SendMessage) com o que mudou e o resultado dos testes.
