# Linha de base dos testes (T02, 23/11/2026)

Node v26.13.1 LTS em ~/.local/opt/node (links em ~/.local/bin), checksum conferido.
Rodado sobre a árvore com as alterações pela metade (NOTAS.md, analise.js, converte.py, forge-db.js, index.html), sem mexer nelas.

- `python3 ferramentas/forge/testa.py`: 161/161 ✔
- `node ferramentas/partida.js Stangg 200 5`: Stangg 17.5% | Krenko 34.5% | Lathril 8.5% | Edgar 38.0% | turno médio 9.1 | **erros 0** | ~5 s
- `node ferramentas/lacunas.js`: roda; principais grupos ignorados = fichas (6), morrer/cemitério (5), bônus P/T (4), conjurar (3), equipamento (3), marcadores (3).
- lacunas por exemplo: Stangg 1/65, Krenko 36/65, Lathril 23/65, Edgar 33/64 (iguais às NOTAS: nada regrediu).

## v0.81.0 — 30/11/2026 · motor novo (motor velho apagado no T49 passo 4)
- `node ferramentas/partida-nova.mjs X 200 5` (erros 0 em todos), motor joga 1874/1874 do banco:
  - Stangg: Stangg 1.5 | Krenko 43.5 | Lathril 25.0 | Edgar 30.0 | turno 10.3 | ~127 s
  - Krenko: Krenko 34.5 | Stangg 2.0 | Lathril 28.0 | Edgar 35.5 | turno 10.7 | ~170 s
  - Lathril: Lathril 17.0 | Stangg 2.0 | Krenko 56.5 | Edgar 24.5 | turno 10.0
  - Edgar: Edgar 21.0 | Stangg 2.5 | Krenko 51.5 | Lathril 25.0 | turno 10.5
- Vitest 788 (1 pulado) · testa 161/161 · lacunas-novo 1874 cartas, 17 com falta · 1ª tela 0,91 MB.
- Partidas mais lentas (Krenko 5002/5140): ~16 s. Meta 150 ms/partida fica para tarefa própria (cache entre estados).
