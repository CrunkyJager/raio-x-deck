// src/motor/testes/prova/mesa-falta1.test.ts — consertos da fila "falta" (WRAITHSEER nuvem, 16/12): cartas que o banco
// anotava como "falta" e que uma peça genérica do motor/formato passou a cobrir. O esperado vem do texto Oracle (Scryfall).
import { prova, cena, M, ok, igual, ativa, resolveTudo, noCampo, objN } from './ajuda';
const OT = 'Ornithopter', SOL = 'Sol Ring', GB = 'Grizzly Bears';
const xsDe = (xs: number[][]) => (p: any) => { if (p.tipo === 'x') xs.push(p.ops.map((o: any) => o.v)); return -1; };
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const alvosN = (e: any, ...ns: string[]) => (p: any) => p.tipo !== 'alvo' ? -1 : p.ops.findIndex((o: any) => o.o !== undefined && ns.includes(e.objs[o.o].n) && !e.objs[o.o]._ja && (e.objs[o.o]._ja = 1));

// ---------- família "exatamente X alvos" (min 'X'): o teto do X são os alvos possíveis ----------
const DY = 'Dyfed, the Guiding Hand';
prova(DY, '−X: desvire X artefatos alvo (exatamente X): X=2 desvira os dois virados; o X não passa do número de artefatos; criatura não é alvo', () => {
  const e = cena({ campo: [[0, DY], [0, SOL], [0, OT], [0, GB]] }); objN(e, 0, DY).marc.loyalty = 4;
  for (const n of [SOL, OT, GB]) objN(e, 0, n).virada = true;
  const xs: number[][] = []; e.perg = null!; M.avancar(e); ativa(e, DY, 1); resolveTudo(e, ou(xsDe(xs), xis(2), alvosN(e, SOL, OT)));
  ok(xs.length === 1 && Math.max(...xs[0]) === 2, 'X até 2 (dois artefatos), não até a lealdade 4: ' + JSON.stringify(xs));
  ok(!objN(e, 0, SOL).virada && !objN(e, 0, OT).virada, 'os dois artefatos desviraram'); ok(objN(e, 0, GB).virada, 'o Urso continua virado');
  igual(objN(e, 0, DY).marc.loyalty, 2, 'lealdade 4 − 2');
});
prova(DY, '+1: cria duas Pedras de Poder viradas (controle do que já saía certo)', () => {
  const e = cena({ campo: [[0, DY]] }); objN(e, 0, DY).marc.loyalty = 4; e.perg = null!; M.avancar(e); ativa(e, DY, 0); resolveTudo(e);
  igual(noCampo(e, 0).filter((n: string) => n === 'Powerstone').length, 2, 'duas Powerstone'); igual(objN(e, 0, DY).marc.loyalty, 5);
});
