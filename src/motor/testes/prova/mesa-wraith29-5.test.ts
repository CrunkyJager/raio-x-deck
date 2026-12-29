// src/motor/testes/prova/mesa-wraith29-5.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" consertadas pela causa.
// O esperado vem do texto Oracle. O grimório da cena é só Wastes. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes', HG = 'Hill Giant';
const vida = (e: any, j = 0) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const alvoN = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const paga = (p: any) => ['talvez', 'pagar', 'aMenosQuePagar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const joga = (e: any, n: string, r = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, r); };
void noCampo;

// ───────── família pagar-vida: "you may pay N/X life. If you do, …" é custo (119.4: só paga a vida que tem), não "perder vida" opcional.
// Mask of Griselbrand: "Whenever equipped creature dies, you may pay X life, where X is its power. If you do, draw X cards."
const MK = 'Mask of Griselbrand';
const mascara = (v: number) => { const e = cena({ campo: [[0, MK], [0, HG], ...terrenos(4, 0, WA)], mao: [A] }); M.avancar(e); ativa(e, MK); resolveTudo(e, alvoN(e, HG));
  e.jogs[0].vida = v; e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, 'Mountain'); return e; };
prova('Mask of Griselbrand', 'regra 119.4 (pagar vida é custo): com vida igual a X paga, fica em 0 e perde; com vida menor não há opção "pagar"', () => {
  const e = mascara(3), m = mao(e) - 1; let viuPagar = false;
  joga(e, 'Lightning Bolt', ou(alvoN(e, HG), (p: any) => { if (p.tipo === 'aMenosQuePagar') viuPagar = p.ops.some((o: any) => o.a === 'pagar'); return paga(p); }));
  ok(viuPagar, 'com 3 de vida pode pagar 3'); igual(vida(e, 0), 0, 'pagou tudo'); igual(e.fim?.vencedor, 1, 'com 0 de vida perde (704.5a)'); void m;
  const f = mascara(2), n = mao(f) - 1; let ofereceu = false;
  joga(f, 'Lightning Bolt', ou(alvoN(f, HG), (p: any) => { if (p.tipo === 'aMenosQuePagar' && p.ops.some((o: any) => o.a === 'pagar')) ofereceu = true; return paga(p); }));
  ok(cemit(f).includes(HG)); ok(!ofereceu, 'sem opção pagar'); igual(vida(f, 0), 2, 'vida igual'); igual(mao(f), n, 'nada comprado');
});
prova('Mask of Griselbrand', 'controle: com 20 de vida e Hill Giant (3) paga 3 e compra 3', () => {
  const e = mascara(20), m = mao(e) - 1; joga(e, 'Lightning Bolt', ou(alvoN(e, HG), paga)); igual(vida(e, 0), 17); igual(mao(e), m + 3);
});
