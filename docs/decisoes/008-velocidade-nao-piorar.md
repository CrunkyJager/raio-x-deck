# 008 — Velocidade: meta é não piorar
**Quando:** 04/12/2026 (T23, opção 1) · **Quem:** Felipe

**Decisão:** a meta de 10 partidas/s do roadmap vira "não piorar": o CI avisa se a velocidade cair mais de 20% da base (`vel_ci` em `ferramentas/ci/base.json`). O CI roda 200 partidas com o robô básico e uma amostra de 20 com a IA (erro trava; porcentagem diferente só avisa).

**Por quê:** chegar a 10/s pede recálculo incremental na base do motor (risco alto); hoje são ~2,7/s no GitHub.
