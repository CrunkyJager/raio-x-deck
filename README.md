# Raio-X do Deck

Análise de decks de Commander (Magic: The Gathering): funções do deck, curva, base de mana, plano de jogo, trocas sugeridas (sai → entra) e mesa simulada.

Site estático: só HTML e JavaScript, tudo roda no navegador. Publicado pelo GitHub Pages.

## Arquivos

- `index.html` — página e estilos
- `src/analise/` — leitura da lista, análise, pesos e trocas sugeridas
- `src/motor/` + `banco/cartas/` — motor de jogo próprio e as cartas escritas a partir do Oracle
- `src/mesa/`, `src/telas/` — Mesa simulada e Mesa ao vivo (motor num Worker)
- `cards-db.js` — base de cartas (Scryfall + EDHREC); `papeis-ia.js` — o que cada carta faz, em português; `exemplos.js` — decks de exemplo

## Como rodar

Precisa de Node 22 ou mais novo.

```
npm ci                 # instala as dependências
npm run dev            # site em http://localhost:5173
npm run build          # gera o site em dist/ (é o que vai ao GitHub Pages)
npm run check          # tipos (svelte-check + tsc)
npm test               # testes do motor e da análise (Vitest)
```

Para trabalhar no projeto: [CONTRIBUINDO.md](CONTRIBUINDO.md). Arquitetura e decisões: [docs/](docs/). Licença: GPL-3 ([LICENSE](LICENSE)).

## Imagens

As imagens vêm do Scryfall na hora em que a carta aparece (`api.scryfall.com/cards/named?format=image`), com uma fila de ~110 ms entre pedidos, como o Scryfall pede. Ao ampliar uma carta, é usada a versão `large`.

Dados e imagens de cartas: [Scryfall](https://scryfall.com). Este projeto não é afiliado ao Scryfall nem à Wizards of the Coast.
