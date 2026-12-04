# 005 — Motor de jogo próprio, regras completas
**Quando:** 24/11/2026 · **Quem:** Felipe

**Decisão:** motor escrito do zero (`src/motor/`), com as regras completas (CR), lendo o banco próprio. O motor velho (engine.js/mesa.js/forge-motor.js) foi apagado no T49 passo 4 (v0.81.0).

**Por quê:** a Mesa só prova os pesos se jogar certo; motor emprestado não lia as cartas do nosso formato.

**Regra que veio junto:** carta com peça que o motor não conhece não é oferecida — melhor não jogar do que jogar errado.
