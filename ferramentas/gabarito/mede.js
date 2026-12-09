// T06/T29 — linha de base: passa cada comandante do gabarito (planos.json) pelo catálogo de planos (src/analise/planos.ts,
// o planoDe só com o comandante) e compara com o plano principal/secundário revisado pelo Felipe.
// Só o comandante entra (o próprio deck não prova o plano, T28); sem ideia escrita.
// Uso: node ferramentas/gabarito/mede.js  → imprime o resumo e grava linha-base.json / linha-base.md ao lado.
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..', '..'), aqui = __dirname;
globalThis.window = globalThis;   // os arquivos de dados gravam em window.*
// os dados do site (cards-db, sinergia-db…) entram no global, como os <script> do index; a porta (src/dados/porta.ts) lê dali
for (const arq of ['cards-db.js', 'sinergia-db.js', 'forge-db.js', 'papeis-ia.js']) if (fs.existsSync(path.join(raiz, arq))) vm.runInThisContext(fs.readFileSync(path.join(raiz, arq), 'utf8'), { filename: arq });
// T61: o cálculo vem de módulos sem DOM (src/analise/*.ts) pelo Vite, que resolve o TypeScript e o import.meta.glob do banco próprio
(async function () {
const { createServer } = await import('vite');
const vite = await createServer({ root: raiz, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const { planoDe } = await vite.ssrLoadModule('/src/analise/efeitos.ts');
const { C } = await vite.ssrLoadModule('/src/analise/cartas.ts');
const { PLANOS, FRASE } = await vite.ssrLoadModule('/src/analise/planos.ts');
await vite.close();

const gab = JSON.parse(fs.readFileSync(path.join(aqui, 'planos.json'), 'utf8'));
// T29: número do gabarito (planos.md v3) → k do catálogo, pelo nome sem o parêntese ("Terrenos do cemitério (lands)" = "Terrenos do cemitério")
// ou pela parte antes da barra ("Toolbox / cadeia de tutor" = "Toolbox")
const limpar = (s) => s.replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase();
const NUM_K = {}, K_NUM = {};
for (const [num, nomePlano] of Object.entries(gab.planos)) {
  const pl = PLANOS.find(p => limpar(p.n) === limpar(nomePlano)) || PLANOS.find(p => limpar(p.n) === limpar(nomePlano.split(' / ')[0]));
  if (!pl) throw new Error(`plano ${num} "${nomePlano}" do gabarito não está no catálogo (src/analise/planos.ts)`);
  NUM_K[num] = pl.k; K_NUM[pl.k] = +num;
}
// a ordem do principal é a do quadro (FRASE: o primeiro plano ligado com frase é o que aparece); os sem frase vão depois, na ordem do catálogo
const ORDEM = [...FRASE, ...PLANOS.map(p => p.k).filter(k => !FRASE.includes(k))];

// nome do gabarito → cartas: nome exato, alias, frente de dupla face ("Esika, God of the Tree" → "Esika… // The Prismatic Bridge") ou parceiros ("A // B")
const DBC = globalThis.CARD_DB.cards, ALIAS = globalThis.CARD_DB.alias || {};
function acharUma(nome) { if (DBC[nome]) return C(nome); if (ALIAS[nome] && DBC[ALIAS[nome]]) return C(ALIAS[nome]); const k = Object.keys(DBC).find(x => x.startsWith(nome + ' // ')); return k ? C(k) : null; }
function achar(nome) { const c = acharUma(nome); if (c) return [c]; const ps = nome.split(' // ').map(acharUma); return ps.length > 1 && ps.every(Boolean) ? ps : null; }
function prever(cmds) {
  const P = planoDe({ cmds, uniq: [], cmdThemes: new Set(), tribe: null, ideia: '' });
  // T30: os planos de lado (meia força) também entram; a ordem é a do peso na mistura e, no empate, a do quadro
  const ativos = new Set([...P.ativos, ...(P.fracos || [])]), fator = (k) => ((P.mistura || []).find(m => m.k === k) || {}).fator || 0;
  const todos = ORDEM.filter(k => ativos.has(k) && K_NUM[k]).sort((a, b) => fator(b) - fator(a)).map(k => K_NUM[k]);   // a tribo não é plano do gabarito
  return { principal: todos[0] || null, todos, ativos: P.ativos, fracos: (P.fracos || []).filter(k => K_NUM[k]).map(k => K_NUM[k]) };
}

const nomeP = (i) => i == null ? '(sem palpite)' : `${i} ${gab.planos[i]}`;
const linhas = [], faltam = [];
for (const c of gab.comandantes) {
  const cards = achar(c.nome); if (!cards) { faltam.push(c.nome); continue; }
  const p = prever(cards), certos = [c.principal, ...c.secundario];
  linhas.push({ nome: c.nome, ci: c.ci, gab_principal: c.principal, gab_sec: c.secundario, prev_principal: p.principal, prev_todos: p.todos, ativos: p.ativos,
    exato: p.principal === c.principal, principal_no_gab: p.principal != null && certos.includes(p.principal), gab_nos_prev: p.todos.includes(c.principal),
    falsos: p.todos.filter(x => !certos.includes(x)), fracos: p.fracos, fracos_certos: p.fracos.filter(x => certos.includes(x)) });
}
const n = linhas.length, contar = (k) => linhas.filter(l => l[k]).length, pct = (x) => (100 * x / n).toFixed(1).replace('.', ',') + '%';
const semPalpite = linhas.filter(l => l.prev_principal == null).length;
const nFalsos = linhas.reduce((s, l) => s + l.falsos.length, 0);
// por plano do gabarito (principal), quantas vezes o catálogo liga cada plano sem ele estar no gabarito, e os pares de erro
const porPlano = {}, pares = {};
for (const num of Object.keys(gab.planos)) porPlano[num] = { n: 0, ok: 0, achou: 0, falsos: 0 };
for (const l of linhas) {
  const pp = porPlano[l.gab_principal]; pp.n++; if (l.exato) pp.ok++; if (l.gab_nos_prev) pp.achou++;
  for (const x of l.falsos) porPlano[x].falsos++;
  if (!l.exato) { const chave = `${nomeP(l.gab_principal)} → ${nomeP(l.prev_principal)}`; pares[chave] = (pares[chave] || 0) + 1; }
}
const res = { data: new Date().toISOString().slice(0, 10), versao_gabarito: gab.versao, n, faltam, exato: contar('exato'), principal_no_gab: contar('principal_no_gab'), gab_nos_prev: contar('gab_nos_prev'), sem_palpite: semPalpite, falsos: nFalsos, mapa: NUM_K, linhas };
fs.writeFileSync(path.join(aqui, 'linha-base.json'), JSON.stringify(res, null, 1));

const tPlano = Object.entries(porPlano).filter(([, v]) => v.n || v.falsos).sort((a, b) => b[1].n - a[1].n || b[1].falsos - a[1].falsos)
  .map(([k, v]) => `| ${nomeP(+k)} | \`${NUM_K[k]}\` | ${v.n} | ${v.ok} | ${v.achou} | ${v.falsos} |`);
const tPares = Object.entries(pares).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `| ${k} | ${v} |`);
const md = `# Linha de base do plano (T29, ${res.data})

Gabarito: \`planos.json\` (${gab.versao}), ${n} comandantes${faltam.length ? `, faltam na base: ${faltam.join(', ')}` : ''}.
Sistema medido: o catálogo de planos (\`src/analise/planos.ts\`, \`peloComandante\` de cada plano, via \`planoDe\`), **só o comandante** (sem as 99, sem ideia escrita).
Rodar de novo: \`node ferramentas/gabarito/mede.js\`. O CI (\`ferramentas/ci/verifica.py\`) trava se exato, previsto no gabarito ou gabarito nos palpites cair abaixo de \`ferramentas/ci/base.json\`.

## Resultado
| Medida | Acerto |
|---|---|
| Principal exato | **${res.exato}/${n} (${pct(res.exato)})** |
| Principal previsto está no gabarito (principal ou secundário) | ${res.principal_no_gab}/${n} (${pct(res.principal_no_gab)}) |
| Principal do gabarito aparece entre os planos ligados | ${res.gab_nos_prev}/${n} (${pct(res.gab_nos_prev)}) |
| Sem plano nenhum | ${semPalpite}/${n} |
| Planos ligados que não estão no gabarito (falsos, soma) | ${nFalsos} |

## Como se lê
Cada número do gabarito (planos.md v3) vira o plano do catálogo de mesmo nome. O principal previsto é o primeiro plano ligado na ordem do quadro (\`FRASE\`); a tribo não conta (não é plano do gabarito).

## Por plano
"Achou" = o plano principal do gabarito está entre os ligados; "falsos" = vezes que o plano liga num comandante cujo gabarito não o tem.

| Plano (gabarito) | k | Comandantes (principal) | Exato | Achou | Falsos |
|---|---|---|---|---|---|
${tPlano.join('\n')}

## Erros mais comuns (gabarito → previsto)
| Par | Vezes |
|---|---|
${tPares.join('\n')}
`;
fs.writeFileSync(path.join(aqui, 'linha-base.md'), md);
console.log(`T29: ${n} comandantes · exato ${res.exato} (${pct(res.exato)}) · previsto no gabarito ${res.principal_no_gab} (${pct(res.principal_no_gab)}) · gabarito nos planos ligados ${res.gab_nos_prev} (${pct(res.gab_nos_prev)}) · sem plano ${semPalpite} · falsos ${nFalsos}${faltam.length ? ' · faltam ' + faltam.length : ''}`);
const nFr = linhas.reduce((s, l) => s + l.fracos.length, 0), nFrOk = linhas.reduce((s, l) => s + l.fracos_certos.length, 0);
console.log(`T30: planos de lado (meia força) ${nFr}, no gabarito ${nFrOk}, falsos ${nFr - nFrOk}`);
for (const l of linhas.filter(l => l.fracos.length)) console.log(`  ${l.nome}: ${l.fracos.map(x => nomeP(x) + (l.fracos_certos.includes(x) ? ' ✓' : ' ✗')).join(', ')}`);
})().catch(e => { console.error(e); process.exit(1); });
