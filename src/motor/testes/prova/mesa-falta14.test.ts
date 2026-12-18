// src/motor/testes/prova/mesa-falta14.test.ts — 18/12: descarte escolhido por você (Pelakka Predation), moedas (Ral Zarek), sacrificar ou
// descartar (Vision of Love, Chandra), vida igual ao valor de mana (Sorin), modular (Power Depot) e número de cores (Jared). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, terrenos, objN, mais1, opsDe } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const PP = 'Pelakka Predation', RZ = 'Ral Zarek', VL = 'Vision of Love', CH = 'Chandra, Spark Hunter', SO = 'Sorin the Mirthless', PD = 'Power Depot', JC = 'Jared Carthalion';
const URSO = 'Grizzly Bears', HG = 'Hill Giant', SOL = 'Sol Ring', SO5 = 'Steel Overseer';
const ultima = (e: any, n: string) => { const k = opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === n).length; ok(k > 0, n + ' ativa'); ativa(e, n, k - 1); };
const leal = (e: any, n: string, v: number) => { objN(e, 0, n).marc.loyalty = v; M.avancar(e); };

prova(PP, 'quem conjurou escolhe, e só entre as de valor de mana 3 ou mais', () => {
  const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, PP], [1, URSO], [1, HG], [1, 'Serra Angel'], [1, 'Forest']] }); M.avancar(e); conj(e, PP);
  const vi: any[] = []; resolveTudo(e, (p: any) => { if (p.tipo !== 'descartar') return -1; vi.push(p.j, p.ops.map((o: any) => e.objs[o.id].n).sort()); return p.ops.findIndex((o: any) => e.objs[o.id].n === HG); });
  igual(vi, [0, [HG, 'Serra Angel']]); igual(naZona(e, 1, 'cemiterio'), [HG]); igual(naZona(e, 1, 'mao').length, 3);
});
prova(PP, 'sem carta de valor 3 ou mais, nada é descartado', () => {
  const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, PP], [1, URSO], [1, 'Forest']] }); M.avancar(e); conj(e, PP); resolveTudo(e); igual(naZona(e, 1, 'mao').length, 2);
});

const moedas = (caras: number) => {
  const e = cena({ campo: [[0, RZ]] }); leal(e, RZ, 7); const A = M.aleat; let n = 0;
  try { M.aleat = () => (n++ < caras ? 0.9 : 0.1); ultima(e, RZ); resolveTudo(e); } finally { M.aleat = A; }
  return [n, (e.turnosExtra || []).filter((j: number) => j === 0).length];
};
prova(RZ, '−7: joga cinco moedas e ganha um turno extra por cara', () => { igual([moedas(0), moedas(3), moedas(5)], [[5, 0], [5, 3], [5, 5]]); });

// paga: 'sac' | 'desc' | 'nada'
const diz = (paga: string) => (p: any) => p.tipo !== 'talvez' ? -1 : p.ops.findIndex((o: any) => o.a === ((paga === 'sac' && p.ctx.op === 'sacrificar') || (paga === 'desc' && p.ctx.op === 'descartar') ? 'sim' : 'nao'));
const visao = (paga: string, artefato = true, naMao = true) => {
  const e = cena({ campo: [...terrenos(2), ...(artefato ? [[0, SOL]] : [])], mao: [[0, VL], ...(naMao ? [[0, URSO]] : [])] }); M.avancar(e); conj(e, VL); resolveTudo(e, diz(paga));
  return [naZona(e, 0, 'mao').length, noCampo(e, 0).includes(SOL), naZona(e, 0, 'mao').includes(URSO)];
};
prova(VL, 'sacrifica um artefato OU descarta uma carta, nunca os dois, e compra duas', () => { igual([visao('sac'), visao('desc')], [[3, false, true], [2, true, false]]); });
prova(VL, 'sem pagar não compra; dizer sim sem ter o que sacrificar nem descartar também não', () => {
  igual(visao('nada'), [1, true, true]); igual(visao('sac', false, false)[0], 0); igual(visao('desc', false, false)[0], 0);
});
const chandra = (paga: string) => {
  const e = cena({ campo: [[0, CH], [0, SOL]], mao: [[0, URSO]] }); leal(e, CH, 4); ativa(e, CH, 0); resolveTudo(e, diz(paga));
  return [naZona(e, 0, 'mao').length, noCampo(e, 0).includes(SOL), objN(e, 0, CH).marc.loyalty];
};
prova(CH, '+2: sacrificar artefato ou descartar, e compra uma', () => { igual([chandra('sac'), chandra('desc'), chandra('nada')], [[2, false, 6], [1, true, 6], [1, true, 6]]); });

const sorin = (carta: string, pega: boolean) => {
  const e = cena({ campo: [[0, SO]] }); e.por(0, carta, { zona: 'grimorio' }); const g = e.jogs[0].zonas.grimorio; leal(e, SO, 4); const v = e.jogs[0].vida, topo = g[g.length - 1];
  igual(e.objs[topo].n, carta); ativa(e, SO, 0);
  resolveTudo(e, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => (o.id === topo) === pega) : p.tipo === 'talvez' ? (pega ? 0 : 1) : -1);
  return [naZona(e, 0, 'mao').includes(carta), v - e.jogs[0].vida, g[g.length - 1] === topo];
};
prova(SO, '+1: pôs na mão, perde o valor de mana; deixou no topo, não perde nada; terreno custa 0', () => {
  igual([sorin(HG, true), sorin(HG, false), sorin('Forest', true)], [[true, 4, false], [false, 0, true], [true, 0, false]]);
});

const depot = (sim: boolean, extra = 0) => {
  const e = cena({ campo: [[0, SO5], [0, URSO]], mao: [[0, PD]] }); M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === PD); ok(k >= 0, 'jogar o terreno'); M.responder(e, k);
  const d = objN(e, 0, PD); igual([mais1(d), d.virada, M.temTipo(e, d, 'Creature')], [1, true, false]); d.marc['+1/+1'] += extra;
  M.mover(e, d.id, 'cemiterio'); e.perg = null; M.avancar(e); const vi: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vi.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.tipo === 'talvez' ? (sim ? 0 : 1) : -1; });
  ok(!vi.includes(URSO), 'só criatura artefato'); return [mais1(objN(e, 0, SO5)), mais1(objN(e, 0, URSO))];
};
prova(PD, 'modular 1: entra virada com um marcador; ao ir para o cemitério, pode passar todos para uma criatura artefato', () => { igual([depot(true), depot(true, 2), depot(false)], [[1, 0], [3, 0], [0, 0]]); });

prova(JC, '−3: cada criatura recebe marcadores pelo número de cores dela (incolor 0, uma 1, cinco 5)', () => {
  const faz = (a: string, b: string) => {
    const e = cena({ campo: [[0, JC], [0, a], [0, b]] }); leal(e, JC, 5); ativa(e, JC, 1);
    const jaFoi: number[] = []; resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && !jaFoi.includes(o.o)); if (k >= 0) jaFoi.push(p.ops[k].o); return k; });
    return [mais1(objN(e, 0, a)), mais1(objN(e, 0, b))];
  };
  igual(faz(URSO, SO5), [1, 0]); igual(faz('Sliver Hivelord', URSO), [5, 1]);
});
const volta = (n: string) => {
  const e = cena({ campo: [[0, JC]] }); e.por(0, n, { zona: 'cemiterio' }); e.por(0, URSO, { zona: 'cemiterio' }); leal(e, JC, 6); ultima(e, JC); const vi: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vi.push(...p.ops.map((o: any) => e.objs[o.o].n)); return -1; }); ok(!vi.includes(URSO), 'só multicolorida');
  return [naZona(e, 0, 'mao').includes(n), naZona(e, 0, 'mao').length, noCampo(e, 0).filter((x: string) => x === 'Treasure').length];
};
prova(JC, '−6: volta a multicolorida à mão; só se tiver as cinco cores compra uma e cria dois Tesouros', () => { igual([volta('Sliver Hivelord'), volta('Boros Charm')], [[true, 2, 2], [true, 1, 0]]); });
