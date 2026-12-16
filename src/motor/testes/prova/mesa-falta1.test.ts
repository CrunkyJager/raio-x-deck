// src/motor/testes/prova/mesa-falta1.test.ts — consertos da fila "falta" (WRAITHSEER nuvem, 16/12): cartas que o banco
// anotava como "falta" e que uma peça genérica do motor/formato passou a cobrir. O esperado vem do texto Oracle (Scryfall).
import { prova, cena, M, ok, igual, ativa, resolveTudo, noCampo, objN, andaAte } from './ajuda';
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

// ---------- família "pode escolher não desvirar" (est podeNaoDesvirar; storage lands) ----------
// cena no passo de desvirar do meu turno; quer = a resposta ao "desvira?"; volta as perguntas feitas
const naDesvirada = (campo: any[], quer: boolean) => {
  const e = cena({ campo, passo: 'desvirar' }); e.turno.feito = false; const pergs: string[] = [];
  andaAte(e, 'principal1', (p: any) => { if (p.tipo === 'talvez' && p.ctx && p.ctx.op === 'desvirar') { pergs.push(e.objs[p.ctx.id].n); return p.ops.findIndex((o: any) => (o.a === 'sim') === quer); } return -1; });
  M.avancar(e); resolveTudo(e); return { e, pergs };
};
const armaz = (o: any) => (o.marc as any)?.storage || 0;
for (const [n, cor] of [['Sand Silos', 'U'], ['Hollow Trees', 'G'], ['Icatian Store', 'W'], ['Bottomless Vault', 'B'], ['Dwarven Hold', 'R']]) {
  prova(n, `pode escolher não desvirar: fica virada e a manutenção põe 1 marcador de armazenamento; desvirando, nenhum; {T}, tira 2: {${cor}}{${cor}}`, () => {
    const f = naDesvirada([[0, n, { virada: true }], [0, 'Island', { virada: true }]], false); const o = objN(f.e, 0, n);
    igual(f.pergs, [n], 'pergunta só pela terra de armazenamento (a Ilha desvira sem perguntar)'); ok(o.virada, 'escolhi não desvirar: continua virada'); igual(armaz(o), 1, 'virada na manutenção: +1 marcador');
    ok(!objN(f.e, 0, 'Island').virada, 'a Ilha desvirou');
    const g = naDesvirada([[0, n, { virada: true }]], true); const q = objN(g.e, 0, n); ok(!q.virada, 'escolhi desvirar'); igual(armaz(q), 0, 'desvirada: sem marcador');
    const h = cena({ campo: [[0, n]] }); const t = objN(h, 0, n); (t.marc as any).storage = 2;
    const ps = M.fontesDeMana(h, 0).filter((x: any) => x.id === t.id).flatMap((x: any) => x.pacotes);
    ok(ps.some((p: any) => p[cor] === 2), `com 2 marcadores dá {${cor}}{${cor}}: ` + JSON.stringify(ps));
  });
}
