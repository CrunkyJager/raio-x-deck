# Raio-X em casa — como continuar de outro computador

Felipe 16/12: continuar o trabalho em casa com o mesmo Claude (instruções, personalidade, ferramentas).
**Senhas e logins NÃO ficam aqui** (este repo é público). Eles ficam no repo PRIVADO `CrunkyJager/personalidade-claude`, pasta `segredos/`.

## 1. Montar a máquina (uma vez)
1. WSL + Node 22 + Python 3 + `gh` + Claude Code.
2. `gh auth login` (conta CrunkyJager) → `gh repo clone CrunkyJager/personalidade-claude ~/pacote-personalidade`.
3. No Claude Code: "Instala meu pacotão que está em ~/pacote-personalidade, seguindo o LEIA-ME, segredos inclusos". Ele põe CLAUDE.md, skills (incluindo a `raiox`), memórias, comandos `raiox-*`, tmux/bash e os logins.
4. `gh repo clone CrunkyJager/raio-x-deck ~/raio-x-deck && cd ~/raio-x-deck && npm ci`.
5. `mkdir -p ~/oficina && cp -r ~/raio-x-deck/planejamento/lider/oficina/* ~/oficina/` (ferramentas do líder). Se a skill/comandos não vieram pelo pacote: `cp planejamento/lider/skill/*.md ~/.claude/skills/raiox/` e `cp planejamento/lider/comandos/* ~/.local/bin/ && chmod +x ~/.local/bin/raiox-*`.

## 2. Retomar
- Abrir `claude` em `~/raio-x-deck` e digitar `/raiox`. O ponto exato onde parei fica em `planejamento/CONTINUAR.md` (main) — ele é a fonte; o arquivo de retomar do PC do trabalho (`~/sac-fila/v3/estado/retomar_outros_1.md`) não existe em casa.
- Os adeptos rodam NA NUVEM (GitHub Actions, workflow "Adepto"): não dependem de qual PC está ligado. `gh run list -R CrunkyJager/raio-x-deck` mostra o que está rodando; `raiox-adepto` dispara; `raiox-esteira` junta.
- Só um PC por vez como líder: antes de começar em casa, confira que o do trabalho não está juntando ramos (`gh run list` e o último commit da main).

## 3. O que tem em `planejamento/lider/`
| Pasta | O quê |
|---|---|
| `skill/` | a skill `/raiox` (regras do líder) e o mapa de arquivos |
| `comandos/` | `raiox-retomar`, `raiox-testes`, `raiox-fim`, `raiox-adepto`, `raiox-esteira`, `raiox-nuvem`… |
| `oficina/` | `lista-lote.sh` (lote do EXARCH), `conf.py`/`junta-json*.py` (resolver conflito na junção), ordens-modelo dos adeptos da nuvem, painel (localhost:8770) |

Caminhos dentro dos scripts usam `/home/lucas`; em casa, troque pelo seu usuário se for outro.
