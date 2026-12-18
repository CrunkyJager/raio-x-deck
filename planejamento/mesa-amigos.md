# Mesa com os amigos — plano (WARLOCK, 17/12/2026)

Objetivo do Felipe (16/12): um site livre para **jogar Magic com os amigos em call**: cartas do Scryfall, deck do
Moxfield, mesa como a do Untap e o que gostamos do Arena (animações, ajudas para não ficar complicado).
Este documento é só o plano: **nenhum código de rede foi escrito aqui**. Chat e voz ficam fora: eles já estão na call.

## 1. O que já existe

| Peça | Onde | Serve para |
|---|---|---|
| Motor com regras completas, determinístico | `src/motor/` | Só usa a semente da partida (nada de `Math.random`/`Date.now` no motor nem na IA, conferido em 17/12). Mesma semente + mesmas escolhas = mesma partida em qualquer navegador. É a base de tudo abaixo. |
| Mesa ao vivo com IA | `src/mesa/mesa.svelte.ts`, `arena.ts`, `worker.ts`, `src/telas/mesa/` | Você joga contra 1 ou 3 IAs (fácil/médio/difícil); o motor roda num Worker; `cfg.humano.ks` já aceita **vários lugares humanos** e `cfg.agentes[j]` diz a IA de cada lugar. |
| **X1 com amigo (T47)** | `mesa.svelte.ts` (`x1Criar`, `x1Entrar`, `x1Recebe`), `ferramentas/mesa.mjs --x1`, `ferramentas/x1-navegador.py` | Já é "lockstep": os dois navegadores rodam o mesmo motor com a mesma semente e só trocam a **lista de escolhas** (`{tp:'esc', v, n}`). Sala por link `?sala=<id>` no PeerJS (WebRTC, servidor público só apresenta os dois). Limites: só 2 jogadores, sem reconectar (quem recarrega perde a partida), sem IA em cadeira vazia, depende do servidor público do PeerJS e de WebRTC passar pela rede (4G/CGNAT às vezes não passa sem TURN). |
| Cada um vê do próprio lugar | `meuLugar()`, `Jogar.svelte` | A tela já desenha a mão só de quem joga naquele navegador; a dos outros aparece como número. |
| Firebase | `src/conta/firebase.ts` (app único + App Check desligado até a `SITE_KEY`), `src/conta/nuvem.svelte.ts` (login, Meus Decks), `firestore.rules` | Login e decks salvos (`usuarios/<uid>/decks`), filas abertas `faltas/` e `pedidas/`, `reportes/`. |
| Reportar | `src/reportar.ts`, `Reportar.svelte` | O reporte leva semente, escolhas (`esc=`) e deck: refaz a partida igual. No jogo em rede, isso vira de graça a prova de uma dessincronia. |
| Janela de fim, passe automático, setas, sons, pilha explicada | `fim.ts`, `passe.ts`, `Setas.svelte`, `sons.ts`, `resumo-efeito.ts` | As ajudas que já valem para a partida em rede sem mudança. |

## 2. O que falta para "jogar com os amigos"

1. **Sala por código ou link**: criar a sala, mostrar um código curto (6 letras, sem 0/O/1/I) e o link `?sala=COD`.
2. **Saguão com 4 cadeiras**: cada cadeira é um amigo (nome + deck colado ou escolhido em Meus Decks) ou uma **IA** (dificuldade). O dono começa; nesse momento a semente e os decks ficam fixos.
3. **Cada jogador no seu navegador vendo só a própria mão** (a tela já faz; ver a seção 4 sobre o que o código ainda deixa ver).
4. **Ações sincronizadas pelo motor**: só a escolha anda pela rede; cada navegador aplica e confere (escolha fora das opções da pergunta aberta, ou de quem não é a vez, é recusada pelo próprio motor de cada um).
5. **IA ocupando cadeira vazia**: a IA roda igual em todos os navegadores (é determinística), ninguém precisa "ser dono" dela. Cadeira de quem caiu pode passar para a IA (vira uma escolha especial na lista, para todos trocarem no mesmo ponto).
6. **Reconectar**: recarregou a página ou caiu a internet → lê o início + a lista de escolhas e refaz a partida até o ponto atual (hoje o X1 perde tudo).
7. **Presença**: "Fulano caiu", "esperando Fulano".
8. **Desistir em rede** (104.3a): hoje "Desistir" só larga a partida neste navegador; em rede tem que ser uma escolha na lista ("Fulano desistiu" para todos) e o motor tirar o jogador (800.4a). Pede um caso de regra (WRAITHSEER/EXARCH).
9. **Conferir a sincronia**: de tempos em tempos cada navegador publica um resumo (hash) do estado; se divergir, aviso + reporte automático com semente e escolhas.

## 3. Caminhos técnicos

Todos os três são "lockstep" (o que o T47 já faz): o tráfego é pequeno, ~100 bytes por escolha, umas 400–900 escolhas
numa mesa de 4. Os limites grátis abaixo são os do plano Spark do Firebase que conheço (**conferir no console antes da fase 1**: Google muda cotas).

### A. Firestore só com as ações
`salas/{cod}` (dono, formato, vida, criada), `salas/{cod}/lugares/{j}` (uid, nome, lista, ia), `salas/{cod}/esc/{n}`
(j, v, uid) e cada navegador escuta com `onSnapshot`.
- **Custo:** grátis até 50 mil leituras, 20 mil gravações e 20 mil exclusões por dia, 1 GiB guardado. Cada escolha = 1 gravação + 1 leitura por jogador ouvindo: mesa de 4 com ~800 escolhas ≈ 800 gravações + 3.200 leituras → **~15 partidas de 4 por dia** no projeto inteiro (as cotas são divididas com decks, reportes e filas). Passou disso, o Blaze cobra centavos, mas exige cartão.
- **Presença:** não tem nativa (precisa de "batimento" gravando a cada 30 s, o que gasta mais gravações).
- **Prós:** já usamos (SDK carregado, regras no repositório); consultas e regras conhecidas.
- **Contras:** cobra por operação, e jogo é muita operação pequena; latência ~100–300 ms (ok para Magic).

### B. WebRTC entre navegadores (PeerJS, o que o T47 já faz)
- **Custo:** zero (servidor público do PeerJS só apresenta). TURN próprio para redes que bloqueiam (4G/CGNAT, empresa) custaria (Twilio/Cloudflare cobram por GB) ou depende de servidor grátis instável.
- **Prós:** já funciona no X1; latência mínima; nada guardado em servidor.
- **Contras:** com 4 pessoas vira estrela no anfitrião: **o anfitrião caiu, a sala morreu**; reconectar exige que o anfitrião guarde e reenvie a lista; ~10–20% das conexões domésticas/móveis não passam sem TURN; o servidor do PeerJS é de terceiros, sem garantia.

### C. Firebase Realtime Database (mesmo projeto, outro banco)
Mesma ideia do A, mas no banco "ao vivo" do Firebase: `/salas/$cod/{meta, lugares, inicio, esc, presenca}`.
- **Custo:** grátis até 100 conexões simultâneas, 1 GB guardado e 10 GB baixados por mês. Cobra por **volume**, não por operação: mesa de 4 ≈ 800 × 100 B × 4 ≈ 0,3 MB → dezenas de milhares de partidas por mês. O limite real é **100 pessoas conectadas ao mesmo tempo** (25 mesas de 4), folgado para os amigos.
- **Presença nativa:** `onDisconnect()` marca "caiu" sozinho quando a aba fecha ou a internet cai.
- **Prós:** feito para isto (muitas gravações pequenas, ouvir em tempo real); reconectar = ler `inicio` + `esc`; mesmas contas (Auth anônima/Google) e mesmo App Check do Firestore.
- **Contras:** mais um produto para ativar no console (só o Felipe pode: "Realtime Database > Criar", região us-central1); regras em outra linguagem (JSON); limpar salas velhas não tem TTL automático (o dono apaga no fim; uma ferramenta no node limpa as esquecidas).

(Fora da lista: um **servidor que roda o motor** — Cloudflare Durable Objects, Fly.io — é o único jeito de esconder de verdade a mão dos outros, mas o motor pesado não cabe no tempo de CPU dos planos grátis e passa a ter servidor para manter. Fica para quando houver desconhecidos jogando.)

### Recomendação: **C (Realtime Database) com o lockstep do T47**
Cabe no grátis com folga, tem presença e reconexão quase de graça, não depende de WebRTC passar na rede de ninguém,
e reaproveita o T47 inteiro (só troca o "cano" por onde as escolhas andam). O PeerJS fica como segundo cano até a fase 3 estar firme.

## 4. Segurança e trapaça

- **Ações:** não dá para trapacear jogando: cada navegador refaz a partida com o próprio motor e recusa escolha que não é da pergunta aberta (`respostaVale` já faz isso para cliques velhos). A regra do banco ainda garante que só o dono de uma cadeira grava escolha com aquele `j`, que escolha não é reescrita nem apagada, e tamanhos.
- **Informação (limite honesto):** no lockstep **todo navegador tem o estado inteiro** (mão dos outros, ordem do grimório, semente). A tela não mostra, mas quem abrir as ferramentas do navegador consegue ver. Para amigos em call, aceitável ("modo de confiança", escrito na tela da sala). Esconder de verdade só com servidor rodando o motor (ver acima).
- **Abuso:** Auth anônima obrigatória para gravar; App Check quando o Felipe criar a `SITE_KEY` (pendência antiga); sala com no máximo 4 cadeiras e 5.000 escolhas; lista de deck < 20.000 caracteres (o mesmo limite de `usuarios/<uid>/decks`); só o dono apaga a sala.
- **Dessincronia** (bug do motor, não trapaça): hash do quadro a cada 25 escolhas em `/salas/$cod/hash/$n/$uid`; divergiu → aviso e reporte automático (semente + escolhas refazem igual).

Regras do Realtime Database (rascunho para a fase 1, testar no emulador antes de publicar):
```json
{ "rules": { "salas": { "$cod": {
  ".read": "auth != null && $cod.matches(/^[A-HJ-NP-Z2-9]{6}$/)",
  "meta":    { ".write": "auth != null && (!data.exists() || data.child('dono').val() === auth.uid)",
               ".validate": "newData.hasChildren(['dono', 'criada', 'fmt', 'vida']) && newData.child('dono').val() === auth.uid" },
  "lugares": { "$j": {
    ".write": "auth != null && $j.matches(/^[0-3]$/) && !root.child('salas/' + $cod + '/inicio').exists() && (!data.exists() || data.child('uid').val() === auth.uid || root.child('salas/' + $cod + '/meta/dono').val() === auth.uid)",
    ".validate": "newData.child('nome').isString() && newData.child('nome').val().length < 60 && (newData.child('ia').exists() || (newData.child('uid').val() === auth.uid && newData.child('lista').isString() && newData.child('lista').val().length < 20000))" } },
  "inicio":  { ".write": "auth != null && !data.exists() && root.child('salas/' + $cod + '/meta/dono').val() === auth.uid" },
  "esc": { "$n": {
    ".write": "auth != null && !data.exists() && root.child('salas/' + $cod + '/inicio').exists() && root.child('salas/' + $cod + '/lugares/' + newData.child('j').val() + '/uid').val() === auth.uid",
    ".validate": "$n.matches(/^[0-9]{1,4}$/) && newData.child('v').isString() && newData.child('v').val().length < 2000" } },
  "presenca": { "$uid": { ".write": "auth != null && auth.uid === $uid" } }
} } } }
```
(O "dono passa a cadeira de quem caiu para a IA" grava em `esc` uma escolha `{j: lugar do dono, v: '{"tp":"ia","lugar":k}'}`: é a vez dele que vale, e todos trocam no mesmo ponto.)

Se ficar o caminho A, o equivalente no `firestore.rules`: `match /salas/{cod}/esc/{n} { allow create: if request.auth != null && get(/databases/$(db)/documents/salas/$(cod)/lugares/$(request.resource.data.j)).data.uid == request.auth.uid && request.resource.data.keys().hasOnly(['j','v','uid']) && request.resource.data.v.size() < 2000; allow update, delete: if false; }` (cada `get` conta uma leitura a mais por escrita).

## 5. Fases (cada uma cabe num lote do WARLOCK, com teste)

| Fase | O que entra | Como se confere |
|---|---|---|
| 0 | Tirar o X1 do `mesa.svelte.ts` (662 linhas) para `src/mesa/sala.ts` com um "cano" trocável (`Cano = { enviar(o), aoReceber(f), fechar() }`); PeerJS vira um cano. Sem mudança para quem joga. | `ferramentas/mesa.mjs --x1` IGUAIS; `x1-navegador.py` IGUAIS. |
| 1 | Determinismo com 4 lugares: 2 humanos + 2 IAs (fácil, médio e difícil) em "dois PCs" terminam iguais. Ligar Auth anônima e o Realtime Database (**só o Felipe**: ativar no console). Regras acima + teste no emulador. | `mesa.mjs --x1 --4` (opção nova desta fase) IGUAIS nas 3 dificuldades; teste das regras (grava fora da vez = recusado). |
| 2 | Saguão: criar sala (código + link), 4 cadeiras (amigo/IA), deck colado ou de Meus Decks, "Começar" grava `inicio` (semente, decks, agentes). | Headless: 2 navegadores entram pelo código e veem o mesmo saguão. |
| 3 | Partida pelo Realtime Database: escolhas em `esc/n`, "esperando Fulano", Desfazer desligado em rede. | Headless: 2 navegadores + 2 IAs jogam até o fim, quadros IGUAIS, janela de fim nos dois. |
| 4 | Reconectar e presença: recarregar refaz até o ponto; `onDisconnect` mostra "caiu"; dono passa a cadeira para a IA. | Headless: fechar um navegador no meio, abrir de novo, seguir igual. |
| 5 | Desistir em rede (104.3a, motor tira o jogador; caso de regra com o WRAITHSEER/EXARCH) e fim: janela para todos, "Jogar de novo" na mesma sala, dono apaga a sala; ferramenta que limpa salas com mais de 24 h. | Caso no Vitest + headless. |
| 6 | Hash de sincronia a cada 25 escolhas e reporte automático da divergência. | Teste com uma escolha adulterada: aviso aparece. |

## 6. As 5 ajudas do Arena/Untap que mais faltam na Mesa hoje (em ordem de valor)

Olhando o código de 17/12 (o que já existe: passe automático, setas, pilha explicada, pagamento automático, desfazer, sons, giro/entrada/saída de carta, números de vida flutuando, zonas clicáveis, masmorra).

1. **[FEITO 18/12] Prévia do combate (Arena).** Ao declarar bloqueio/ataque, mostrar o dano que cada criatura vai causar, quem morre (caveira na carta), a vida que fica e "letal" no jogador. Hoje a pergunta de bloqueio só lista os pares (`perguntas.ts`, rótulo "Bloquear X com Y"); é onde mais se erra e mais se pergunta na call. O motor já tem o cálculo de dano (`combate.ts`); falta uma leitura "e se" que não mexe no estado.
   - **Feito (18/12, WARLOCK; refeito porque o código do dia 17 se perdeu no envio):** `src/mesa/previa-combate.ts` joga o combate numa cópia (`clonarLeve`) com a escolha da tela, sem ninguém responder nem bloquear mais, até sair do combate. Bloqueio: cada opção traz `pv` (perguntas.ts; a marcada, ou a do Pronto sem marcar). Ataque: mensagem `previa` ao Worker a cada clique (`previa.svelte.ts`). Tela: `PreviaCombate.svelte` (texto + caveira/contorno nas cartas que morrem, pelo `data-oid`). Testes em `previa-combate.test.ts`.
2. **[FEITO 18/12, WARLOCK: vida, veneno, marcador, virar, mover; falta criar ficha e dado/moeda] Corrigir a mesa à mão (Untap).** Ajustar vida, marcadores, criar ficha, rolar dado/moeda, mover uma carta de zona — com linha no registro ("Felipe ajustou a vida de Voja: 12 → 10"). Com amigos é o que impede a partida de parar quando uma carta ainda joga só em parte (aviso "Com parte do texto que o motor ainda não faz" no `AoVivo.svelte`). Em rede vira uma escolha na lista como qualquer outra; pede uma operação no motor (WRAITHSEER).
   - **Feito (18/12):** botão "✎ Ajustar a mesa" (`src/telas/mesa/Ajuste.svelte`) com a sua prioridade aberta, ligado de uma pergunta para a outra. Clique na carta (mesa, mão, cemitério/exílio) ou na barra do jogador. Vai como resposta `{aj, txt}` (`src/mesa/ajuste.ts`), aplicada por `M.ajustar` (`src/motor/ajuste.ts`): sem substituição nem gatilho, depois as ações de estado. Registro: "Ajuste manual de Você: vida de Baylen: 40 → 35". **Falta:** criar ficha, rolar dado/moeda, ajustar marcador de jogador (energia etc.), substituição de cemitério de outra carta (Rest in Peace) ainda vale ao mover para o cemitério.
3. **[FEITO 18/12] Escolher o alvo clicando na carta da mesa (Arena).** Hoje alvo com carta abre a janela de grade por cima da mesa (`comCarta` em `Jogar.svelte`), e a mesa some justo quando é preciso olhar para ela. As setas já sabem onde está cada carta (`data-oid`): acender as cartas que podem ser alvo e responder com um clique nelas (a grade fica para cemitério/grimório).
   - **Feito (18/12, WARLOCK; refeito porque o código do dia 17 se perdeu no envio):** se algum alvo da pergunta está na mesa, a grade não abre. `src/mesa/alvo-mesa.ts` diz quais opções têm o alvo à vista (carta, Aura/Equipamento preso, terreno, jogador) e `src/telas/mesa/AlvoNaMesa.svelte` acende cada um (o preso sobe para dar para tocar no celular; o grupo de terrenos pelo nome) e responde ao clique; passando o mouse, a seta sai da fonte até o alvo (`data-am`). "Ver a lista ▲" abre a grade de antes como reserva (cemitério, pilha…). Testes em `alvo-mesa.test.ts`. **Falta:** seta da Aura conjurada da mão (a fonte não está desenhada na hora da pergunta; o mesmo acontecia na grade).
4. **Paradas por etapa e "sempre deixar resolver" (Arena).** Hoje o passe é tudo ou nada (`passe.ts`: até o meu turno / até algo novo), e o "até algo novo" para em todo gatilho de oponente, mesmo o mesmo gatilho de toda manutenção. Faltam: marcar em quais etapas parar (manutenção, combate, final do oponente) e "sempre deixar resolver o gatilho desta carta" (vale até o fim da partida).
5. **[FEITO 18/12] Atalhos de teclado (Arena).** Nenhum na Mesa (`Jogar.svelte` não ouve teclado; só o Esc da janela de fim, 17/12). Espaço/Enter = Passar/Deixar resolver/Confirmar, Z = Desfazer, A = atacar com todas, Esc = fechar janela/voltar à escolha, setas para andar na grade de escolha. Barato e acelera muito quem joga sério.
