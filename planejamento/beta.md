# T42 — Beta com jogadores

Objetivo: 5 a 10 pessoas usando o Raio-X com os próprios decks por 2 semanas. É o teste que nenhum gabarito substitui.

Site: https://crunkyjager.github.io/raio-x-deck/

## O que só o Felipe faz
- Escolher quem convidar (ideal: decks de planos diferentes, lista abaixo).
- Mandar o convite (texto pronto abaixo).

## Quem convidar (para cobrir planos variados)
Pedir, se der, um deck de cada tipo. Entre parênteses, o que o Raio-X mais precisa ver testado:
1. Tribal de criaturas (ir largo, lordes).
2. Voltron (Auras e Equipamentos no comandante).
3. Encantamentos ou artefatos (enchantress, afinidade).
4. Cemitério (reanimar, moer).
5. Mágicas (spellslinger, tempestade).
6. Controle ou stax (poucas criaturas).
7. Fichas com dobradores (Doubling Season e parecidos).
8. Terrenos (landfall).
9. Combo (ganha com 2 ou 3 cartas).
10. Um deck "estranho" (planeswalker de comandante, parceiros, Background).

## Convite (WhatsApp)
Fala! Estou fazendo um site que analisa deck de Commander e queria sua ajuda para testar.

Você cola a lista do seu deck e ele mostra o que está bem montado, o que falta (ramp, compra, remoção, terrenos) e sugere trocas explicando o porquê. Também dá para jogar uma partida com o deck contra robôs.

É de graça e não precisa instalar nada: https://crunkyjager.github.io/raio-x-deck/

O que eu queria de você:

1. Colar um deck seu e ver se a análise bate com o que você sabe dele.

2. Olhar as trocas sugeridas e me dizer qual você achou errada.

3. Jogar uma partida na "Mesa ao vivo".

Achou algo errado ou estranho? Tem um botão "Reportar problema" na página. É só escrever com as suas palavras, o resto vai junto sozinho.

## Roteiro do tester (o que olhar)
- **Lista:** todas as cartas foram reconhecidas? Alguma com nome errado ou sem imagem?
- **Resumo e Análise:** o plano que o site achou é o plano do deck? As faltas (ramp, compra, remoção, terrenos) fazem sentido?
- **Trocas:** tem troca que tira carta importante do deck? Tem sugestão que não tem nada a ver?
- **Mesa ao vivo:** alguma carta fez coisa errada? Ficou sem entender o que aconteceu em algum momento?
- **Geral:** travou, ficou lento, texto confuso, botão que não achou.

## Como eu acompanho (sem depender do Felipe)
- `node ferramentas/reportes.mjs` todo começo de sessão; cada reporte vira linha em `planejamento/mesa-reportes.md` (FEITO / EXPLICAÇÃO / TELA / REGRA).
- Carta colada que não está no banco entra sozinha na fila (T70); o SPIRITSEER escreve.
- Regra errada em jogo: EXARCH prova, SPIRITSEER/WRAITHSEER conserta.
- Resposta ao tester: o Felipe manda; eu deixo o texto pronto em português simples.

## Antes de mandar o convite (conferência)
- [x] Site no ar com a versão nova (14/12: v0.305 publicada; o site tinha ficado parado na v0.302 desde 11/12 porque o teste do gabarito estava vermelho e segurava a publicação).
- [x] Partida ao vivo do começo ao fim sem erro com 3 decks (14/12, robô clicando no Chrome: Krenko, Lathril e Edgar contra o Cloud, 0 erros na página). Falta uma pessoa jogar com deck próprio.
- [x] Botão "Reportar problema" chegando (14/12: teste LRINXLBj mandado pelo site no ar e lido com `reportes.mjs`).
- [x] Celular (390 px, 14/12): Resumo, Trocas e a entrada da Mesa ao vivo cabem na tela (as caixas de escolha compridas empurravam a página; consertado). Partida inteira jogada pelo robô em 390 px (14/12, Lathril contra o Cloud): acabou sem erro e sem nada fora da tela.
- [x] Aviso de privacidade visível (14/12): a caixa de reporte diz que o contato só serve para responder e é apagado em até 90 dias (Reportar.svelte).

## Depois de 2 semanas
- Contar: quantos decks, quantos reportes, quantos viraram conserto.
- Perguntar a cada um: "usaria de novo? o que faltou?" (o Felipe pergunta; eu junto as respostas).
- Fechar a T42 com o resumo no CONTINUAR.
