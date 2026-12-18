Escreva no banco estas cartas novas (rev.por = "nuvem"), a partir do Oracle:
{LISTA}
Para cada carta:
1. `python3 banco/ferramentas/mostra.py "<nome>"` mostra o texto do Oracle e o esqueleto. Leia `banco/esquema.json` só nos trechos de que precisar (grep), e copie o jeito de cartas parecidas que já estão em `banco/cartas/`.
2. Grave `banco/cartas/<arquivo>.json` com `rev.por = "nuvem"` (provisória). Use só campos do esquema. O que o esquema não cobre vai em `falta`, com a frase do Oracle; não invente campo.
3. Ponha 1 caso de teste por carta em `banco/testes/nuvem.json` (mesmo formato dos blocos).
4. `python3 banco/valida.py` tem que dar 0 erros no fim.

Não mexa em nada fora de `banco/cartas/` e `banco/testes/nuvem.json`. Antes do commit: npx vitest run src/motor/testes/carta.test.ts e npm run check (confira o código de saída). Um commit em português com as cartas escritas. Responda no fim só: cartas escritas e as faltas.
Para gastar pouco: não leia arquivos grandes inteiros (esquema.json, testes) — use grep/sed -n; rode carta.test e check só no fim, antes do commit.
