# 004 — Banco de cartas próprio, escrito do Oracle
**Quando:** 25/11/2026 · **Quem:** Felipe

**Decisão:** o comportamento de cada carta é escrito por nós a partir do texto Oracle (Scryfall, público), um arquivo por carta em `banco/cartas/`, formato `banco/esquema.json`. Nada copiado do Forge; ele serve só para conferir divergência.

**Por quê:** adivinhar o inglês com regex foi o erro do projeto; dado estruturado e próprio é conferível e livre de licença de terceiros.
