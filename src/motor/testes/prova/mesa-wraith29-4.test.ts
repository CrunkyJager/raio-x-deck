// src/motor/testes/prova/mesa-wraith29-4.test.ts — WRAITHSEER nuvem 29/12: Chandra, Legacy of Fire; Comet, Stellar Pup; Warp World.
// O esperado vem do texto Oracle. O grimório da cena é só Wastes. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const leal = (o: any) => o.marc.loyalty || 0;
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const irAte = (e: any, n: number, passo: string) => { const pr = (x: any) => x.turno.n === n && x.turno.passo === passo;
  for (let g = 0; !pr(e) && !e.fim && g < 600; g++) { if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), pr); }
  if (!e.perg && !e.fim) M.avancar(e); };
const WA = 'Wastes', GB = 'Grizzly Bears';

// ───────── Chandra, Legacy of Fire: 0: tire um marcador de lealdade de cada um de quantos permanentes seus quiser; exile esse tanto do topo; pode jogá-las neste turno.
const CH = 'Chandra, Legacy of Fire';
const escolheTodos = (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'escolha') : -1;
prova(CH, '0 com Chandra e outro planeswalker: escolhe os dois, cada um perde 1, exila 2 do topo e pode jogá-las neste turno', () => {
  const e = cena({ campo: [[0, CH], [0, 'Ajani, Inspiring Leader'], ...terrenos(2, 0, 'Forest')], mao: [A] }); noGrim(e, GB); noGrim(e, 'Mountain');
  const c = objN(e, 0, CH), aj = objN(e, 0, 'Ajani, Inspiring Leader'), l0 = leal(c), a0 = leal(aj), g0 = grim(e);
  ativa(e, CH, 1); console.log(tipos(e)); resolveTudo(e, escolheTodos);
  igual(leal(c), l0 - 1, 'Chandra perde 1'); igual(leal(aj), a0 - 1, 'Ajani perde 1'); igual(grim(e), g0 - 2, 'dois do topo'); ok(exilio(e).includes(GB) && exilio(e).includes('Mountain'));
  M.avancar(e); const pode = (n: string, a: string) => e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n && e.objs[o.id].zona === 'exilio');
  ok(pode('Mountain', 'terreno'), 'pode jogar o terreno exilado'); ok(pode(GB, 'conjurar'), 'pode conjurar o Urso exilado (2 Florestas)');
});
prova(CH, '0: o que foi exilado só pode ser jogado NESTE turno; no turno seguinte não', () => {
  const e = cena({ campo: [[0, CH], [0, 'Forest'], [0, 'Forest']], mao: [A] }); noGrim(e, GB);
  ativa(e, CH, 1); resolveTudo(e, escolheTodos); ok(exilio(e).includes(GB)); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'neste turno pode');
  const t0 = e.turno.n; irAte(e, t0 + 2, 'principal1'); igual(e.turno.n, t0 + 2, 'meu turno seguinte'); igual(e.turno.passo, 'principal1');
  ok(exilio(e).includes(GB), 'segue no exílio'); ok(!(e.perg?.ops || []).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'no meu turno seguinte não pode mais');
});
prova(CH, '0 escolhendo nenhum permanente: nada perde lealdade e nada é exilado (a lealdade 0 do custo não conta)', () => {
  const e = cena({ campo: [[0, CH]], mao: [A] }); const c = objN(e, 0, CH), l0 = leal(c), g0 = grim(e);
  ativa(e, CH, 1); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1);
  igual(leal(c), l0); igual(grim(e), g0, 'nada exilado'); igual(exilio(e).length, 0);
});
prova(CH, '+1 (controle): {R} para cada planeswalker meu; com dois planeswalkers = 2 vermelhos', () => {
  const e = cena({ campo: [[0, CH], [0, 'Ajani, Inspiring Leader']], mao: [A] }); ativa(e, CH, 0); resolveTudo(e); igual(e.jogs[0].reserva.R, 2);
});

// regra genérica da família "tirar marcador de cada escolhido → esse tanto": escolherObjeto {ate:'qualquer'} + marcador tirar em 'anterior'
// dá ctx.resultado = quantos marcadores saíram de fato (um de cada escolhido); o efeito seguinte usa esse número (CR 122.8 / 608.2c)
prova('regra: tirar marcador de quantos quiser conta os que saíram', 'escolhe só UM dos dois planeswalkers: só ele perde 1 e só 1 carta é exilada', () => {
  const e = cena({ campo: [[0, CH], [0, 'Ajani, Inspiring Leader']], mao: [A] }); const c = objN(e, 0, CH), aj = objN(e, 0, 'Ajani, Inspiring Leader'), l0 = leal(c), a0 = leal(aj), g0 = grim(e);
  let k = 0; ativa(e, CH, 1); resolveTudo(e, (p: any) => p.tipo !== 'escolha' ? -1 : k++ === 0 ? p.ops.findIndex((o: any) => o.a === 'escolha' && o.id === aj.id) : p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'));
  igual(leal(c), l0, 'Chandra não escolhida'); igual(leal(aj), a0 - 1); igual(grim(e), g0 - 1, 'uma do topo');
});
