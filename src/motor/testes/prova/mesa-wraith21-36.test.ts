// src/motor/testes/prova/mesa-wraith21-36.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, ativa, resolveTudo, naZona, naMao } from './ajuda';
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const pegaN = (e: any, n: string) => (p: any) => p.tipo === 'cavar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;

// ── família "condição sobre a carta pega" (se objBate em 'anterior' depois do cavar) + contagem masmorrasCompletas (309.7) ──
const EW = 'Ellywick Tumblestrum';
const comEw = (topo: string) => { const e = cena({ campo: [[0, EW]] }); e.por(0, topo, { zona: 'grimorio' }); return e; };
prova(EW, '−2: pega a criatura lendária do topo 6 e ganha 3 de vida', () => {
  const e = comEw('Krenko, Mob Boss'); const v = e.jogs[0].vida;
  M.avancar(e); ativa(e, EW, 1); resolveTudo(e, pegaN(e, 'Krenko, Mob Boss'));
  ok(naZona(e, 0, 'mao').includes('Krenko, Mob Boss'), 'na mão'); igual(e.jogs[0].vida - v, 3);
});
prova(EW, '−2 (controle): criatura não lendária vai para a mão sem ganhar vida', () => {
  const e = comEw('Grizzly Bears'); const v = e.jogs[0].vida;
  M.avancar(e); ativa(e, EW, 1); resolveTudo(e, pegaN(e, 'Grizzly Bears'));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'na mão'); igual(e.jogs[0].vida - v, 0);
});
prova(EW, '−7: emblema — suas criaturas têm atropelar e ímpeto e +2/+2 por masmorra completada de nome diferente', () => {
  const e = cena({ campo: [[0, EW], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  objN(e, 0, EW).marc.loyalty = 7; e.jogs[0].completas = ['Lost Mine of Phandelver', 'Tomb of Annihilation', 'Lost Mine of Phandelver'];
  M.avancar(e); ativa(e, EW, 2); resolveTudo(e); const u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 1, 'Hill Giant');
  igual([M.poder(e, u), M.resistencia(e, u), M.temKw(e, u, 'atropelar'), M.temKw(e, u, 'pressa')], [6, 6, true, true]);
  igual([M.poder(e, g), M.temKw(e, g, 'atropelar')], [3, false], 'a do oponente não');
});
prova('regra: masmorrasCompletas (309.7)', 'conta os nomes diferentes das masmorras completadas', () => {
  const e = cena({}); e.jogs[0].completas = ['A', 'B', 'A'];
  igual(M.qtdDe(e, { conta: { de: 'voce', o: 'masmorrasCompletas' } }, { voce: 0 }), 2);
});
