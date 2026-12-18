// src/motor/testes/casos-familias-fam3.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, ramo conserto-fam3):
// cada peça genérica do motor testada direto (a carta reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bancoProprio } from '../../dados/cartas';
import { cena, M, objN, resolveTudo } from './prova/ajuda';

// 700.6: filtro "historico" vale nos dois sentidos (false = "that's not historic"); antes só o verdadeiro era testado
test('700.6 — filtro historico: false recusa artefato, lendária e Saga; aceita criatura comum', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Ashling, Flame Dancer'], [0, 'The Eldest Reborn'], [0, 'Grizzly Bears']] });
  const bate = (n: string, v: boolean) => M.bate(e, objN(e, 0, n), { historico: v }, { voce: 0 });
  for (const n of ['Sol Ring', 'Ashling, Flame Dancer', 'The Eldest Reborn']) { expect(bate(n, false)).toBe(false); expect(bate(n, true)).toBe(true); }
  expect(bate('Grizzly Bears', false)).toBe(true); expect(bate('Grizzly Bears', true)).toBe(false);
});

// 205.2/205.3: "artifact creature" (os dois tipos juntos) no filtro é tipoTodos; "tipo" com lista é "um destes" (artifact OR creature).
// Trava: carta cujo Oracle diz "<tipo A> <tipo B>" juntos e nunca "A or B"/"A and B" não pode filtrar com tipo [A, B]
// (Blacksmith's Skill dava +2/+2 ao Urso, criatura não-artefato).
test('Oracle "artifact creature" × banco: filtro com dois tipos juntos usa tipoTodos', () => {
  const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
  const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, unknown>;
  const ruim: string[] = [];
  const anda = (x: any, n: string, o: string, pai?: string) => {
    if (Array.isArray(x)) { x.forEach(y => anda(y, n, o, pai)); return; }
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x.tipo) && x.tipo.length === 2 && pai !== 'token' && !x.op && !x.modo) {
      const [a, b] = x.tipo.map((t: string) => t.toLowerCase());
      const junto = new RegExp(`\\b${a} ${b}|\\b${b} ${a}`).test(o), ou = new RegExp(`${a}s?,? (and/)?or ${b}|${b}s?,? (and/)?or ${a}|${a}s? and ${b}|${b}s? and ${a}`).test(o);
      if (junto && !ou) ruim.push(n);
    }
    for (const [k, v] of Object.entries(x)) anda(v, n, o, k);
  };
  const db = bancoProprio();
  for (const n of Object.keys(db)) anda(db[n], n, JSON.stringify(cdb[n] ?? '').toLowerCase());
  expect(ruim).toEqual([]);
});

test('205.2 — Blacksmith\'s Skill: tipoTodos [Artifact, Creature] não bate no Urso, bate no Ornithopter', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Ornithopter']] });
  expect(M.bate(e, objN(e, 0, 'Grizzly Bears'), { tipoTodos: ['Artifact', 'Creature'] }, { voce: 0 })).toBe(false);
  expect(M.bate(e, objN(e, 0, 'Ornithopter'), { tipoTodos: ['Artifact', 'Creature'] }, { voce: 0 })).toBe(true);
});

// 609.3 "If you do, … repeat this process": repetirTalvez com enquanto {pagou} não pergunta "repetir?"; repete enquanto
// o passo foi feito e para quando não há mais o que pôr (antes: pergunta em laço, o agente básico estourava 200 respostas)
test('609.3 — repetirTalvez enquanto: Cultivator Colossus põe os 2 terrenos da mão, compra 2 e para sem perguntar "repetir?"', () => {
  const e = cena({ mao: [[0, 'Forest'], [0, 'Swamp'], [0, 'Ornithopter']] });
  for (let k = 0; k < 5; k++) e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  const o = e.por(0, 'Cultivator Colossus', { zona: 'mao' }); const g0 = e.jogs[0].zonas.grimorio.length; let repetiu = 0;
  e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e);
  resolveTudo(e, (p: any) => { if (p.ctx && p.ctx.op === 'repetir') repetiu++; return -1; });
  const noCampo = (n: string) => e.campo.some((i: number) => e.objs[i].n === n);
  expect(noCampo('Forest') && noCampo('Swamp')).toBe(true);
  expect(g0 - e.jogs[0].zonas.grimorio.length).toBe(2);
  expect(repetiu).toBe(0);
});

// 122.1d: marcador stun — se a permanente com stun fosse desvirar (no desvirar do turno ou por efeito), remove-se um stun
// em vez disso. Antes nada no motor lia "stun" (Unstoppable Slasher desvirava com 2 stun; Cryogen Relic não atordoava)
test('122.1d — stun: Urso virado com 2 stun fica virado nos dois primeiros desvirar e só desvira no terceiro', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const o = objN(e, 0, 'Grizzly Bears'); o.virada = true; o.marc.stun = 2;
  M.desvirarObj(e, o); expect([o.virada, o.marc.stun]).toEqual([true, 1]);
  M.desvirarObj(e, o); expect([o.virada, o.marc.stun]).toEqual([true, 0]);
  M.desvirarObj(e, o); expect(o.virada).toBe(false);
  const d = objN(e, 0, 'Grizzly Bears'); d.marc.stun = 1; M.desvirarObj(e, d); expect(d.marc.stun).toBe(1);   // desvirada: nada a substituir
});

// 115.3: o mesmo objeto pode ser alvo de cada palavra "target", a menos que o texto diga "another target": no formato é
// diferenteDe: N no 2º grupo. Trava: Oracle "target … another target" na mesma frase com 2+ grupos de alvo sem modo
// tem de ter diferenteDe (Saheeli copiava o Sol Ring nele mesmo; Garruk, Savage Herald e Ulvenwald Tracker iguais)
test('Oracle "target … another target" × banco: o 2º grupo de alvos tem diferenteDe', () => {
  const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
  const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, unknown>;
  const ruim: string[] = [], db = bancoProprio();
  const anda = (x: any, n: string) => {
    if (Array.isArray(x)) { x.forEach(y => anda(y, n)); return; }
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x.alvos) && x.alvos.length >= 2 && x.alvos.every((a: any) => a.modo === undefined && typeof a.f === 'object')
      && !x.alvos.some((a: any) => a.diferenteDe !== undefined)) ruim.push(n);
    Object.values(x).forEach(v => anda(v, n));
  };
  for (const n of Object.keys(db)) if (/\btarget\b[^.]*\banother target\b/i.test(JSON.stringify(cdb[n] ?? ''))) anda(db[n], n);
  expect(ruim).toEqual([]);
});

// 603.4/601.2i: o X de "When you cast" é o da mágica quando foi conjurada; o evento 'conjura' guarda o X, e o gatilho
// lê dele mesmo depois que a mágica saiu da pilha (anulada: Hydroid Krasis, Genesis Hydra, Zaxara perdiam o X e davam 0)
test('603.4 — valorX do evento conjura sobrevive à mágica que saiu da pilha', () => {
  const e = cena({ mao: [[0, 'Hydroid Krasis']] }); const o = objN(e, 0, 'Hydroid Krasis') || e.objs[e.jogs[0].zonas.mao[0]];
  const q = { conta: { de: 'evento', o: 'valorX' } };
  expect(M.qtdDe(e, q, { voce: 0, ev: { ev: 'conjura', id: o.id, j: 0, x: 4 } })).toBe(4);   // a carta já não está na pilha
  expect(M.qtdDe(e, q, { voce: 0, ev: { ev: 'conjura', id: o.id, j: 0 } })).toBe(0);
});

// 303.4f/g: Aura posta no campo sem ser conjurada liga-se ao que ela pode encantar (quem a controla escolhe); sem nada
// legal ela fica onde estava. Vale para todo mover para o campo, não só os com anexarA (Brilliant Restoration, Replenish,
// Sun Titan, Starfield of Nyx… punham a Aura solta no campo)
test('303.4f — mover para o campo sem anexarA: Bear Umbra do cemitério liga-se ao Urso; sem criatura fica no cemitério', () => {
  const fx = { op: 'mover', em: { todos: { sub: ['Aura'], dono: 'voce', zona: 'cemiterio' } }, de: 'cemiterio', para: 'campo' };
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const u = e.por(0, 'Bear Umbra', { zona: 'cemiterio' });
  M.executar(e, fx, { voce: 0, este: u.id }, undefined as any);
  const U = e.objs[u.id], B = objN(e, 0, 'Grizzly Bears'); expect(U.zona).toBe('campo'); expect(U.anexo && U.anexo.id).toBe(B.id);
  const v = cena({ campo: [[0, 'Forest']] }); const w = v.por(0, 'Bear Umbra', { zona: 'cemiterio' });
  M.executar(v, fx, { voce: 0, este: w.id }, undefined as any); expect(v.objs[w.id].zona).toBe('cemiterio');
});
