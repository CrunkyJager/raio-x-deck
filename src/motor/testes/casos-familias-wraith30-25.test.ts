// src/motor/testes/casos-familias-wraith30-25.test.ts — casos de REGRA das famílias consertadas no ramo wraith30-25 (WRAITHSEER nuvem 30/12).
import { test, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cena, M, ativa, resolveTudo, andaAte } from './prova/ajuda';
import { bancoProprio } from '../../dados/cartas';

// Família "json que não bate com o Oracle" (Pick Your Poison descrevia outra carta, EXARCH 30/12): o oracleHash de cada
// arquivo do banco é sha1(texto Oracle)[:8] (banco/ferramentas/oraculo.py); o texto vem do cards-db.js (só para ler o
// texto). Arquivo escrito a partir do texto de OUTRA carta tem hash, valor de mana ou tipos diferentes: falha aqui.
test('banco × Oracle: oracleHash, valor de mana e tipos de cada carta batem com o texto da carta de mesmo nome', () => {
  const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
  const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, any[]>;
  const dir = new URL('../../../banco/cartas/', import.meta.url);
  const ruim: string[] = []; let vistas = 0;
  for (const arq of readdirSync(dir)) {
    const d = JSON.parse(readFileSync(new URL(arq, dir), 'utf8')); const c = cdb[d.n];
    if (!c || d.n.includes(' // ')) continue;   // dupla face: o cards-db guarda o texto de outro jeito
    vistas++;
    const hash = createHash('sha1').update(String(c[3] ?? '')).digest('hex').slice(0, 8);
    if (hash !== d.oracleHash || c[1] !== d.vm || !(d.tipos || []).every((t: string) => String(c[2]).includes(t))) ruim.push(d.n);
  }
  expect(vistas).toBeGreaterThan(4000);
  expect(ruim).toEqual([]);
});

// 611.2b + 514.2 (família "gatilho temporário com prazo", Basri, Devoted Paladin −1, EXARCH 30/12): efeitoTemporario com gat e
// dura fimDoTurno vira um efTemp com fim 'turno' que sai na limpeza; no turno seguinte o gatilho não existe mais. O caso
// reprovado contava o contador do próprio turno do −1 (o agente atacou nele). Trava: carta do banco cujo Oracle dá
// "whenever … this turn" por efeito usa dura fimDoTurno (nunca 'sempre' sem emblema, que não expiraria).
test('611.2b — gatilho de efeitoTemporario com dura fimDoTurno sai na limpeza e não dispara no turno seguinte', () => {
  const BD = 'Basri, Devoted Paladin';
  const e: any = cena({ campo: [[0, BD, { obj: { marc: { loyalty: 4 } } }], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] });
  e.perg = null; M.avancar(e); ativa(e, BD, 1); resolveTudo(e);
  expect(e.efTemp.filter((t: any) => t.gat.length && t.fim === 'turno').length).toBe(1);
  const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  andaAte(e, 'limpeza', semAtaque); andaAte(e, 'manutencao', semAtaque);
  expect((e.efTemp || []).some((t: any) => t.gat.length)).toBe(false);
  const db = bancoProprio(); const ruim: string[] = [];
  const anda = (x: any, n: string) => { if (Array.isArray(x)) x.forEach(y => anda(y, n)); else if (x && typeof x === 'object') {
    if (x.op === 'efeitoTemporario' && (x.gat || []).length && !x.emblema && !['fimDoTurno', 'proximoTurnoSeu', 'fimProximoTurnoSeu', 'proximoTurnoDele'].includes(x.dura)) ruim.push(n);
    Object.values(x).forEach(y => anda(y, n)); } };
  for (const n of Object.keys(db)) anda(db[n], n);
  expect(ruim).toEqual([]);
});

// 118.9 + 601.2b (família "custo alternativo de estática: spells you cast", Leyline of Mutation, EXARCH 30/12; conserto no
// wraith30-4, a linha se perdeu na junção v373): permanente que dá custo alternativo a mágicas por filtro só prende a zona
// "mao" quando o Oracle diz "from your hand"; sem isso vale em qualquer zona (comandante na zona de comando, mágica com
// permissão de outra zona). Trava: nenhuma carta do banco prende a mão sem o texto pedir.
test('118.9 — custoAlternativo por filtro só fica na mão quando o Oracle diz "from your hand"', () => {
  const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
  const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, any[]>;
  const db = bancoProprio(); const ruim: string[] = []; let vistas = 0;
  for (const n of Object.keys(db)) for (const s of ((db[n] as any).est || [])) {
    if (s.modo !== 'custoAlternativo' || !s.afeta || typeof s.afeta !== 'object') continue;
    vistas++;
    const mao = [s.afeta.zona].flat().includes('mao'), texto = String(cdb[n]?.[3] ?? '');
    if (mao && !/from (your|a player's) hand/i.test(texto)) ruim.push(n);
  }
  expect(vistas).toBeGreaterThanOrEqual(8);
  expect(ruim).toEqual([]);
});
