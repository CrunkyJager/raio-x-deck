// src/motor/testes/prova/mesa-wraith30-8.test.ts — WRAITHSEER nuvem 30/12: as reprovadas do EXARCH, conserto pela causa.
// Família 1 (CR 601.2b antes de 601.2c: o X do custo adicional "sacrifique X" é anunciado antes dos alvos; pilha/sacrificarX.ts
// anunciarSacXAd): Immoral Bargain. Família 2 (reflexo com x: "where X is the number of creatures tapped this way", 608.2h;
// fx/conjurar.ts): Invasion of New Phyrexia (Teferi Akosa of Zhalfir −3). O esperado vem do texto Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', HG = 'Hill Giant', SW = 'Swamp', FO = 'Forest', W = 'Wastes';
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };

// ───────── família 1: regra genérica — o X do "sacrifique X" (custo adicional) já vale na escolha dos alvos
prova('regra: X do custo adicional antes dos alvos', '601.2b/601.2c: mágica com custoAd "sacrifique X" e alvos min X — o X perguntado vem antes da pergunta de alvo, e o teto do X são os alvos possíveis', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [0, GB], [0, GB], [1, HG]], mao: [[0, 'Immoral Bargain'], A] }); const ordem: string[] = []; const xs: number[] = [];
  joga(e, 'Immoral Bargain', (p: any) => { if (p.tipo === 'x' || p.tipo === 'alvo') ordem.push(p.tipo); if (p.tipo === 'x') xs.push(...p.ops.map((o: any) => o.v)); return p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1; });
  igual(ordem[0], 'x', 'X primeiro: ' + ordem); ok(ordem.includes('alvo'), 'depois os alvos'); ok(Math.max(...xs) <= 3, 'X ≤ minhas 3 criaturas: ' + xs);
});
// ───────── Immoral Bargain: {1}{B}{G} feitiço. "As an additional cost to cast this spell, sacrifice X creatures. Destroy X target nonland permanents."
const IB = 'Immoral Bargain';
prova('Immoral Bargain', 'X = 1: sacrifico o Urso e destruo o Hill Giant do oponente; o terreno dele fica', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [1, HG], [1, FO]], mao: [[0, IB], A] }); joga(e, IB, ou(xEsc(1), alvoN(e, HG, 1)));
  ok(!noCampo(e, 0).includes(GB), 'Urso sacrificado'); ok(naZona(e, 0, 'cemiterio').includes(GB)); ok(!noCampo(e, 1).includes(HG), 'Gigante destruído'); ok(noCampo(e, 1).includes(FO), 'terreno intacto');
});
prova('Immoral Bargain', 'X = 2: sacrifico duas criaturas e destruo exatamente duas permanentes não-terreno (criatura e artefato); terreno nunca é alvo', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [0, GB], [1, HG], [1, 'Sol Ring'], [1, FO]], mao: [[0, IB], A] }); const l: string[] = [];
  joga(e, IB, ou(xEsc(2), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }, alvoN(e, HG, 1), alvoN(e, 'Sol Ring', 1)));
  ok(!l.includes(FO) && !l.includes(W) && !l.includes(SW), 'terreno não é alvo'); ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes('Sol Ring'), 'dois destruídos'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 0, 'dois Ursos sacrificados');
});
prova('Immoral Bargain', 'controle: com uma criatura minha o X vai no máximo a 1; X = 0 não sacrifica nem destrói nada', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [1, HG]], mao: [[0, IB], A] }); const xs: number[] = [];
  joga(e, IB, ou((p: any) => { if (p.tipo === 'x') xs.push(...p.ops.map((o: any) => o.v)); return -1; }, xEsc(0)));
  ok(Math.max(...xs) <= 1, 'X máximo 1: ' + xs); ok(noCampo(e, 0).includes(GB), 'X = 0: Urso fica'); ok(noCampo(e, 1).includes(HG), 'nada destruído');
});

// ───────── família 2: Invasion of New Phyrexia // Teferi Akosa of Zhalfir. "−3: Tap any number of untapped creatures you control.
// When you do, shuffle target nonland permanent an opponent controls with mana value X or less into its owner's library,
// where X is the number of creatures tapped this way."
const INP = 'Invasion of New Phyrexia';
const teferi = (campo: any[]) => {
  const e = cena({ campo: [[0, INP], ...campo], mao: [A] }); e.perg = null; const t = objN(e, 0, INP); t.face = 0; t.marc.loyalty = 5; t.doente = false; return { e, t };
};
const virarN = (n: number) => { let k = 0; return (p: any) => p.tipo === 'virar' || (p.tipo === 'escolherCarta' && p.meta?.ctx?.op === 'virar') ? (k++ < n ? p.ops.findIndex((o: any) => o.id !== undefined) : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum')) : -1; };
prova('regra: reflexo com X da contagem', '608.2h: reflexo x {conta resultado} — o X do gatilho reflexo é o número fixado ao criar; o alvo "VM ≤ X" usa esse X', () => {
  const f = { op: 'reflexo', x: { conta: { de: 'resultado' } }, quando: { ev: 'reflexo', alvos: [{ f: { tipo: ['Permanent'], vm: { max: 'X' }, zona: 'campo' } }], fx: [{ op: 'destruir', em: { alvo: 0 } }] } };
  ok(M.fxSuportado([f]), 'aceito'); const e = cena({}); e.perg = null; const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {}, resultado: 3 };
  M.executar(e, f as any, ctx, null as any); igual(e.pend[e.pend.length - 1].mem.x, 3, 'X = 3 guardado no reflexo');
});
prova(INP, 'Teferi −3: viro duas criaturas minhas → X = 2: o Grizzly Bears (VM 2) do oponente vai ao grimório; lealdade 5 → 2', () => {
  const { e, t } = teferi([[0, GB], [0, 'Llanowar Elves'], [1, GB], [1, HG], [1, FO]]); const g0 = e.jogs[1].zonas.grimorio.length; const vistos: string[] = [];
  ativa(e, INP, 2); resolveTudo(e, ou(virarN(2), (p: any) => { if (p.tipo === 'alvo') vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }, alvoN(e, GB, 1)));
  igual(t.marc.loyalty, 2, '−3'); ok(!noCampo(e, 1).includes(GB), 'Urso do oponente saiu'); igual(e.jogs[1].zonas.grimorio.length, g0 + 1, 'foi ao grimório dele');
  ok(!vistos.includes(HG), 'Hill Giant (VM 4) não é alvo com X = 2'); ok(!vistos.includes(FO), 'terreno não'); ok(!vistos.some((n: string) => n === 'Llanowar Elves'), 'minha não');
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.virada && o.n !== INP).length, 2, 'viradas as duas');
});
prova(INP, 'Teferi −3: com quatro viradas o Hill Giant (VM 4) já é alvo e volta ao grimório do dono', () => {
  const { e } = teferi([[0, GB], [0, GB], [0, GB], [0, GB], [1, HG]]);
  ativa(e, INP, 2); resolveTudo(e, ou(virarN(4), alvoN(e, HG, 1))); ok(!noCampo(e, 1).includes(HG), 'Gigante embaralhado'); ok(e.jogs[1].zonas.grimorio.some((i: number) => e.objs[i].n === HG));
});
prova(INP, 'controle: Teferi −3 sem virar nenhuma ("When you do" não acontece): nada sai do campo do oponente', () => {
  const { e, t } = teferi([[0, GB], [1, 'Ornithopter']]);
  ativa(e, INP, 2); resolveTudo(e, virarN(0)); igual(t.marc.loyalty, 2); ok(noCampo(e, 1).includes('Ornithopter'), 'Ornithopter (VM 0) fica: X = 0 mas não virei');
});
