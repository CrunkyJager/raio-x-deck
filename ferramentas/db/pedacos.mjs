// T49 passo 3 — parte os dados grandes (cards-db, sinergia, papéis, preços) em pedaços por identidade de cor.
// Saída em db/ (fora do git; roda no predev/prebuild): db/indice.json = {fields, tags, alias, ci: {nome: chave}, data}
// e db/<chave>.json = {nome: {c: linha do CARD_DB, s?: sinergia, i?: papéis da IA, m?: preço MYP}} — chave = cores em
// ordem WUBRG ("C" = incolor). A análise de um deck só precisa dos pedaços contidos na identidade dele.
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import vm from 'node:vm';
const raiz = new URL('../../', import.meta.url).pathname;
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js', 'precos-myp.js']) vm.runInContext(readFileSync(raiz + f, 'utf8'), ctx, { filename: f });
const { CARD_DB: D, SINERGIA: S = {}, PAPEIS_IA: P = {}, PRECOS_MYP: M = { p: {} } } = ctx.window;
const ci = D.fields.indexOf('ci');
export const chave = s => 'WUBRG'.split('').filter(c => (s || '').includes(c)).join('') || 'C';
const ped = {}, idx = {};
for (const [n, l] of Object.entries(D.cards)) {
  const k = chave(l[ci]); idx[n] = k;
  const e = { c: l }; if (S[n]) e.s = S[n]; if (P[n]) e.i = P[n]; if (M.p[n] != null) e.m = M.p[n];
  (ped[k] = ped[k] || {})[n] = e;
}
rmSync(raiz + 'db', { recursive: true, force: true }); mkdirSync(raiz + 'db');
const indice = { fields: D.fields, tags: D.tags, alias: D.alias || {}, ci: idx, data: M.data || '' };
writeFileSync(raiz + 'db/indice.json', JSON.stringify(indice));
let tot = 0; for (const [k, v] of Object.entries(ped)) { const s = JSON.stringify(v); tot += s.length; writeFileSync(raiz + `db/${k}.json`, s); }
const sem = [S, P, M.p].map(o => Object.keys(o).filter(n => !(n in D.cards)).length);
console.log(`db/: ${Object.keys(ped).length} pedaços, ${(tot / 1048576).toFixed(2)} MB + índice ${(JSON.stringify(indice).length / 1048576).toFixed(2)} MB · fora do banco (ficam de fora): sinergia ${sem[0]}, papéis ${sem[1]}, preços ${sem[2]}`);
