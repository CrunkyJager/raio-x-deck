// src/motor/testes/prova/mesa-wraith21-2.test.ts — WRAITHSEER nuvem 21/12: cartas com "falta" consertadas por família
// (Endless Foot Assault, Teferi Who Slows the Sunset, …). O esperado vem do texto Oracle, não do banco/cartas.
// O grimório da cena é só Wastes; o Ornithopter na mão segura a cena na principal1.
import { prova, cena, M, ok, igual, resolveTudo, naZona, objN, respE, ate, atacaCom, fecha, andaAte } from './ajuda';
const A: any = [0, 'Ornithopter'];
const leal = (o: any) => (o.marc as any)?.loyalty || 0;
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const usa = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); resolveTudo(e, f); };
const pw = (n: string, l: number, campo: any[] = [], resto: any = {}) => { const e = cena({ campo: [[0, n], ...campo], mao: [A], ...resto }); objN(e, 0, n).marc = { loyalty: l } as any; return e; };

// ───────── Endless Foot Assault (família: ficha atacando "aquele jogador" no para-cada-oponente — o motor já fazia, falta antiga)
const EF = 'Endless Foot Assault';
prova(EF, 'você ataca (3 jogadores): um Ninja 1/1 preto virado e atacando CADA oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, 'Grizzly Bears']] }); const v1 = vida(e, 1), v2 = vida(e, 2);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  const ns = fichas(e); igual(ns.length, 2, 'um Ninja por oponente'); ok(ns.every((o: any) => M.dadoDe(e, o).sub.includes('Ninja')), 'Ninjas');
  igual((e.turno.ataques || []).filter((r: any) => r.entrou).map((r: any) => r.def).sort(), [1, 2], 'cada Ninja entra atacando aquele jogador');
  igual([v1 - vida(e, 1), v2 - vida(e, 2)], [3, 1], 'Urso 2 + Ninja 1 no 1; Ninja 1 no 2');
});
prova(EF, 'controle: sem atacar não cria Ninja', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, 'Grizzly Bears']] }); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(fichas(e).length, 0);
});
