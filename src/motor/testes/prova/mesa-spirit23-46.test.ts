// src/motor/testes/prova/mesa-spirit23-46.test.ts — SPIRITSEER nuvem 23/12 (lote 46): cartas novas do banco, conferidas pelo Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ativa, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const comAleat = <T>(v: number, fn: () => T): T => { const al = M.aleat; try { M.aleat = () => v; return fn(); } finally { M.aleat = al; } };
const GB = 'Grizzly Bears', EV = 'Elvish Visionary', HG = 'Hill Giant', CD = 'Colossal Dreadmaw';
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;

// ── Ghostway ──
const GW = 'Ghostway';
prova(GW, 'Exile each creature you control; voltam no começo da próxima etapa final (a do oponente fica)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, EV], [0, GB], [1, HG]], mao: [[0, GW]] });
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, GW);
  ok(naZona(e, 0, 'exilio').includes(EV) && naZona(e, 0, 'exilio').includes(GB), 'exiladas'); ok(noCampo(e, 1).includes(HG), 'a do oponente não sai');
  igual(e.jogs[0].zonas.mao.length, m0 - 1, 'nada voltou ainda');
  andaAte(e, 'limpeza'); ok(noCampo(e, 0).includes(EV) && noCampo(e, 0).includes(GB), 'voltaram no final');
  igual(e.jogs[0].zonas.mao.length, m0, 'o Visionary entrou de novo e comprou');
});

// ── Reckless Endeavor ──
const RE = 'Reckless Endeavor';
prova(RE, 'd12 = 3: 3 de dano em cada criatura (as duas lados) e 3 Tesouros', () => {
  const e = cena({ campo: [...terrenos(7, 0), [0, GB], [1, HG], [1, CD]], mao: [[0, RE]] });
  comAleat(0.2, () => conjura(e, RE));
  ok(naZona(e, 0, 'cemiterio').includes(GB) && naZona(e, 1, 'cemiterio').includes(HG), 'a 2/2 e a 3/3 morrem');
  ok(noCampo(e, 1).includes(CD), 'a 6/6 fica'); igual(objN(e, 1, CD).dano, 3, 'com 3 de dano');
  igual(noCampo(e, 0).filter((n: string) => n === 'Treasure').length, 3, 'três Tesouros');
});

// ── Out of the Tombs ──
const OT = 'Out of the Tombs';
prova(OT, 'manutenção: 2 marcadores eon e moe tantos quanto os marcadores (2, depois 4)', () => {
  const e = cena({ campo: [[0, OT]] }); const g0 = e.jogs[0].zonas.grimorio.length;
  meuProximo(e, 'compra'); const o = objN(e, 0, OT);
  igual((o.marc as any).eon, 2); igual(e.jogs[0].zonas.cemiterio.length, 2, 'moeu 2');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 2, 'só moeu (a compra ainda não)');
});
prova(OT, 'comprar com o grimório vazio: em vez disso devolve criatura do cemitério ao campo; sem criatura, perde', () => {
  const e = cena({ campo: [[0, OT], [0, GB, { zona: 'cemiterio' }]], grimorio: 0 });
  M.comprar(e, 0, 1); resolveTudo(e); ok(!e.fim, 'não perdeu'); ok(noCampo(e, 0).includes(GB), 'o Urso voltou');
  const s = cena({ campo: [[0, OT], [0, 'Lightning Bolt', { zona: 'cemiterio' }]], grimorio: 0 });
  M.comprar(s, 0, 1); resolveTudo(s); ok(String((s.jogs[0] as any).saiu || '').includes('perde'), 'sem criatura: perde');
  const c = cena({ campo: [[0, OT], [0, GB, { zona: 'cemiterio' }]], grimorio: 3 });
  M.comprar(c, 0, 1); resolveTudo(c); ok(naZona(c, 0, 'cemiterio').includes(GB), 'controle: com grimório compra normal');
});

// ── Blasting Station ──
const BS = 'Blasting Station';
prova(BS, '{T}, sacrifique criatura: 1 de dano em qualquer alvo; criatura entra: pode desvirar', () => {
  const e = cena({ campo: [[0, BS], [0, GB]] }); M.avancar(e); ativa(e, BS);
  resolveTudo(e, ou(alvoJ(1), alvoN(e, GB))); igual(e.jogs[1].vida, 39); ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrificou');
  ok(objN(e, 0, BS).virada, 'virou'); e.por(1, HG); M.avancar(e); resolveTudo(e, sim); ok(!objN(e, 0, BS).virada, 'criatura do oponente entrou: desvirou');
});

// ── Mob Rule ──
const MR = 'Mob Rule';
prova(MR, 'modo poder 4+: ganho o controle, desviro e dou pressa (a de poder 3 fica com o dono)', () => {
  const e = cena({ campo: [...terrenos(6, 0), [1, CD, { virada: true }], [1, GB]], mao: [[0, MR]] });
  conjura(e, MR, modo(0)); const d = e.objs[e.campo.find((id: number) => e.objs[id].n === CD)];
  igual(d.ctrl, 0, 'roubei a 6/6'); ok(!d.virada, 'desvirada'); ok(M.temKw(e, d, 'pressa'), 'com pressa');
  ok(noCampo(e, 1).includes(GB), 'o Urso fica');
});
prova(MR, 'modo poder 3 ou menos: só as pequenas', () => {
  const e = cena({ campo: [...terrenos(6, 0), [1, CD], [1, GB, { virada: true }]], mao: [[0, MR]] });
  conjura(e, MR, modo(1)); ok(noCampo(e, 0).includes(GB), 'roubei o Urso'); ok(noCampo(e, 1).includes(CD), 'a 6/6 fica');
});

