// src/motor/testes/prova/mesa-wraith30-14.test.ts — WRAITHSEER 30/12: as reprovadas do EXARCH (lote 152), conserto pela causa.
// Família 1 (o "sacrifique-o" com em também guarda a lembrança do sacrificado, ctx.sac, fx/zonas.ts): Foot Chopper.
// Família 2 (a ficha da ação "fortalecer Jace" tem o molde do Oracle: azul, [−1]: Surveil 1 e [−3]: Draw a card, fx/amassar.ts):
//   Way of the Necromancer (e Way of the Pyromancer, Theorist's Sanctum, Jace, Reality Sculptor, que usam a mesma ação).
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, objN, naZona, noCampo, conj, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const HG = 'Hill Giant', GB = 'Grizzly Bears', SA = 'Serra Angel', SW = 'Swamp', WA = 'Wastes', MT = 'Mountain';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const ctxDe = (j = 0): any => ({ voce: j, alvos: [], ilegal: {}, lki: {} });
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jaces = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.ficha && x.ctrl === j && M.temTipo(e, x, 'Planeswalker'));
const leal = (o: any) => (o.marc as any)?.loyalty || 0;
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);

// ───────── Família 1: sacrificar com em guarda ctx.sac (701.21, 608.2h: "its power" é o último estado conhecido)
prova('Foot Chopper', 'regra: "sacrifique-o (em). Se fizer, ganhe vida igual à resistência / compre igual ao poder" lê o sacrificado (LKI)', () => {
  const e = cena({ campo: [[0, HG], [0, SA]], mao: [A] }); const ctx = ctxDe(); const v0 = vida(e, 0), m0 = mao(e);
  M.executar(e, { op: 'sacrificar', em: { todos: { nome: SA, ctrl: 'voce', zona: 'campo' } } }, ctx, () => ({ a: 'nao' }));
  ok(naZona(e, 0, 'cemiterio').includes(SA), 'sacrificada'); ok(ctx.pagou, 'se fizer');
  M.executar(e, { op: 'ganharVida', quem: 'voce', qtd: { conta: { de: 'sacrificadas', o: 'resist', junta: 'soma' } } }, ctx, () => ({ a: 'nao' }));
  M.executar(e, { op: 'comprar', quem: 'voce', qtd: { conta: { de: 'sacrificadas', o: 'poder', junta: 'soma' } } }, ctx, () => ({ a: 'nao' }));
  igual(vida(e, 0), v0 + 4, 'resistência 4 da Serra Angel'); igual(mao(e), m0 + 4, 'poder 4'); ok(noCampo(e, 0).includes(HG), 'o Gigante fica');
  const f = cena({ campo: [[1, SA]], mao: [A] }); const c2 = ctxDe(); M.executar(f, { op: 'sacrificar', em: { todos: { nome: SA, zona: 'campo' } } }, c2, () => ({ a: 'nao' }));
  ok(noCampo(f, 1).includes(SA), 'a do oponente não se sacrifica por mim'); ok(!c2.sac, 'nada lembrado');
});
prova('Foot Chopper', 'Hill Giant 3/3 equipado bate no jogador: sacrifico e compro 3; a ficha Ninja 1/1 equipada: compro 1', () => {
  const e = cena({ campo: [[0, 'Foot Chopper'], [0, HG], ...Array(2).fill([0, WA])], mao: [A] });
  e.perg = null; M.avancar(e); ativa(e, 'Foot Chopper', 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1);
  objN(e, 0, HG).doente = false; const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : sim(p));
  igual(vida(e, 1), 37); ok(naZona(e, 0, 'cemiterio').includes(HG)); igual(mao(e), m0 + 3, 'três cartas'); ok(noCampo(e, 0).includes('Foot Chopper'));
  const f = cena({ campo: [[0, SW], [0, WA]], mao: [[0, 'Foot Chopper'], A] }); joga(f, 'Foot Chopper'); const n = f.campo.map((i: number) => f.objs[i]).find((x: any) => x.ficha); n.doente = false;
  const n0 = mao(f); ate(f, 'atacar'); atacaCom(f, n); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : sim(p));
  igual(vida(f, 1), 39); igual(mao(f), n0 + 1, 'uma carta (poder 1)');
});

// ───────── Família 2: a ficha do "fortalecer Jace" (empower)
prova('Way of the Necromancer', 'regra: fortalecer Jace sem Jace ficha cria a ficha AZUL lendária Jace com [−1]: Surveil 1 e [−3]: Draw a card; com uma, só põe lealdade', () => {
  const e = cena({ campo: [[0, GB]], mao: [A] }); const ctx = ctxDe();
  M.executar(e, { op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 4 }, ctx, () => ({ a: 'nao' })); const j = jaces(e);
  igual(j.length, 1); ok(cor(e, j[0]).includes('U'), 'azul'); ok((M.dadoDe(e, j[0]).super || []).includes('Legendary')); igual(leal(j[0]), 4);
  const atv = M.dadoDe(e, j[0]).atv || []; igual(atv.map((a: any) => a.lealdade), [-1, -3], 'as duas habilidades'); igual(atv.map((a: any) => a.fx[0].op), ['vigiar', 'comprar']);
  M.executar(e, { op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 2 }, ctx, () => ({ a: 'nao' })); igual(jaces(e).length, 1, 'não cria outra'); igual(leal(jaces(e)[0]), 6);
});
prova('Way of the Necromancer', 'a ficha Jace (2 de lealdade) usa o −1: vigio 1 e fica com 1; o −3 não cabe em 2', () => {
  const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, 'Way of the Necromancer'], A] }); joga(e, 'Way of the Necromancer'); const j = jaces(e)[0];
  ok(cor(e, j).includes('U'), 'azul'); igual(leal(j), 2); e.perg = null; M.avancar(e);
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && o.id === j.id); igual(ops.length, 1, 'só o −1 (o −3 pede 3): ' + JSON.stringify(ops));
  let vigiou = false; ativa(e, 'Jace', 0); resolveTudo(e, (p: any) => { if (p.tipo === 'vigiar') { vigiou = true; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; });
  ok(vigiou, 'vigiar 1'); igual(leal(j), 1); igual(naZona(e, 0, 'cemiterio').length, 1, 'a carta vigiada foi ao cemitério');
});
prova('Way of the Necromancer', 'com 4 de lealdade (Way of the Pyromancer + Way of the Necromancer) o −3 compra uma carta', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, MT], [0, MT]], mao: [[0, 'Way of the Necromancer'], [0, 'Way of the Pyromancer'], A] });
  joga(e, 'Way of the Pyromancer'); joga(e, 'Way of the Necromancer'); igual(jaces(e).length, 1, 'uma só ficha Jace'); const j = jaces(e)[0]; igual(leal(j), 4);
  e.perg = null; M.avancar(e); const at = M.dadoDe(e, j).atv || []; const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && o.id === j.id);
  const k = ops.findIndex((o: any) => at[o.k] && at[o.k].lealdade === -3); ok(k >= 0, 'o −3 oferecido: ' + JSON.stringify(ops)); const m0 = mao(e);
  ativa(e, 'Jace', k); resolveTudo(e); igual(mao(e), m0 + 1, 'comprou uma'); igual(leal(j), 1, '4 − 3');
});
