// ferramentas/testada.mjs — T69 "testada em jogo X/Y": cartas do banco com caso de prova que joga a carta
// (src/motor/testes/prova/*.test.ts). Conta pelo 1º argumento de prova('Nome', ...); reprovada('Nome', ...) é
// caso com falha anotada (planejamento/provas-falhas.md) e não conta como testada.
// Uso: node ferramentas/testada.mjs [--faltam fonte] [--json]
//   fontes: mesa (decks dos reportes: planejamento/decks/*.txt, Stangg e os oponentes Voja/Wilhelt), exemplos (os 4),
//   banco30 (ferramentas/calibra/banco.json), gabarito (comandantes de ferramentas/gabarito/planos.json)
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const raiz = new URL('..', import.meta.url).pathname;
const arg = process.argv.slice(2);

// banco próprio: nome → arquivo
const banco = new Set();
for (const a of readdirSync(raiz + 'banco/cartas')) if (a.endsWith('.json')) banco.add(JSON.parse(readFileSync(raiz + 'banco/cartas/' + a, 'utf8')).n);

// casos: prova('Nome' | reprovada('Nome'
const testada = new Map(), reprovada = new Map();
const pasta = raiz + 'src/motor/testes/prova/';
// laço com tupla: o nome é o 1º texto de cada tupla do nível de cima ([['Noble Hierarch', ['G', 'W']]] não conta 'G')
const primeirosDeTupla = lista => { const r = []; let nivel = 0, pegar = false;
  for (let i = 0; i < lista.length; i++) { const c = lista[i];
    if (c === "'" || c === '"') { const s = lerStr(lista.slice(i)); if (pegar && nivel === 2) r.push(s); pegar = false; i += s.length + 1 + (s.match(/['"]/g) || []).length; }
    else if (c === '[') { nivel++; pegar = nivel === 2; } else if (c === ']') { nivel--; pegar = false; } else if (c === ',') pegar = false; }
  return r; };
const lerStr = s => { const q = s[0]; let i = 1, r = ''; while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; r += s[i++]; } return r; };
for (const a of readdirSync(pasta)) if (a.endsWith('.test.ts')) {
  const t = readFileSync(pasta + a, 'utf8');
  for (const m of t.matchAll(/^\s*(prova|reprovada)\(\s*(['"`])/gm)) {
    const n = lerStr(t.slice(m.index + m[0].length - 1)); const mapa = m[1] === 'prova' ? testada : reprovada;
    mapa.set(n, (mapa.get(n) || 0) + 1);
  }
  // nome em constante (16/12, EXARCH nuvem): const CP = 'Cragcrown Pathway'; prova(CP, ...)
  // 28/12: também várias na mesma linha (const SK = 'Skirk Ridge Exhumer', FG = 'Festering Goblin';)
  //   só linha feita inteira de nomes entre aspas; a mesma constante redeclarada dentro de um caso não conta
  const umaDecl = /(\w+)\s*=\s*'((?:\\.|[^'\\])*)'|(\w+)\s*=\s*"((?:\\.|[^"\\])*)"/g;
  const consts = new Map([...t.matchAll(/^const\s+(.*?);?\s*$/gm)]
    .filter(l => l[1].replace(umaDecl, '').replace(/[\s,]/g, '') === '')
    .flatMap(l => [...l[1].matchAll(umaDecl)].map(x => [x[1] || x[3], (x[2] ?? x[4]).replace(/\\(.)/g, '$1')])));
  for (const m of t.matchAll(/^\s*(prova|reprovada)\(\s*(\w+)\s*,/gm)) if (consts.has(m[2])) {
    const n = consts.get(m[2]), mapa = m[1] === 'prova' ? testada : reprovada; mapa.set(n, (mapa.get(n) || 0) + 1); }
  // caso em laço: for (const t of ['A', 'B']) prova(t, ...) / for (const [t, x] of [['A', 1], ...]) prova(t, ...)
  for (const m of t.matchAll(/for \(const (\[?\s*\w+)[^)]*? of (\[[^\n]*?\]|\[[\s\S]*?\]\])\s*(?:as const)?\s*\)\s*\{?\s*\n?\s*(prova|reprovada)\(\s*(\w+)/g)) {
    const tupla = m[1].trim().startsWith('['), lista = m[2], mapa = m[3] === 'prova' ? testada : reprovada;
    const nomes = tupla ? primeirosDeTupla(lista) : [...lista.matchAll(/(['"])((?:\\.|(?!\1).)*)\1/g)].map(x => x[2]);
    for (const n of nomes) mapa.set(n.replace(/\\'/g, "'"), (mapa.get(n) || 0) + 1);
  }
}
const ok = n => testada.has(n) && !reprovada.has(n);

// fontes
const g = globalThis; g.window = g;
const daLista = txt => txt.split('\n').map(l => l.trim()).filter(l => /^\d+\s/.test(l)).map(l => l.replace(/^\d+\s+/, '').replace(/\s+\(.*$/, '').trim());
req(raiz + 'exemplos.js'); req(raiz + 'oponentes.js');
const fontes = {};
const mesa = new Set(['Ultra Magnus, Tactician']);
for (const a of readdirSync(raiz + 'planejamento/decks')) if (a.endsWith('.txt')) daLista(readFileSync(raiz + 'planejamento/decks/' + a, 'utf8')).forEach(n => mesa.add(n));
for (const [k, l] of Object.entries(g.OPONENTES)) if (/^(Voja|Wilhelt)/.test(k)) daLista(l).forEach(n => mesa.add(n));
daLista(g.EXEMPLOS['Stangg, Echo Warrior']).forEach(n => mesa.add(n));
fontes.mesa = mesa;
fontes.exemplos = new Set(Object.values(g.EXEMPLOS).flatMap(daLista));
fontes.banco30 = new Set(Object.values(JSON.parse(readFileSync(raiz + 'ferramentas/calibra/banco.json', 'utf8'))).flatMap(d => daLista(d.lista)));
const gab = JSON.parse(readFileSync(raiz + 'ferramentas/gabarito/planos.json', 'utf8'));
fontes.gabarito = new Set(Object.values(gab.comandantes || {}).flatMap(x => Array.isArray(x) ? x.map(c => c.nome) : [x.nome]).filter(Boolean));

const linha = (rot, nomes) => { const noBanco = [...nomes].filter(n => banco.has(n)); const t = noBanco.filter(ok).length;
  return { rot, testada: t, total: noBanco.length, pct: noBanco.length ? Math.round(1000 * t / noBanco.length) / 10 : 0 }; };
const res = [linha('banco inteiro', banco), ...Object.entries(fontes).map(([k, v]) => linha(k, v))];
if (arg.includes('--json')) { console.log(JSON.stringify({ res, reprovadas: [...reprovada.keys()] }, null, 1)); process.exit(0); }
const k = arg.indexOf('--faltam');
if (k >= 0) { const f = fontes[arg[k + 1]] || banco; console.log([...f].filter(n => banco.has(n) && !ok(n)).join('\n')); process.exit(0); }
for (const r of res) console.log(`testada em jogo ${String(r.testada).padStart(4)}/${String(r.total).padEnd(5)} ${String(r.pct).padStart(5)}%  ${r.rot}`);
const fora = [...testada.keys()].filter(n => !banco.has(n));
if (fora.length) console.log('caso com nome fora do banco (confira a grafia):', fora.join(', '));
if (reprovada.size) console.log('reprovadas (falha anotada):', [...reprovada.keys()].join(', '));
