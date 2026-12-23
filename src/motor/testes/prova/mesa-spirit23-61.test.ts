// src/motor/testes/prova/mesa-spirit23-61.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Liquimetal Coating … Tormod, the Desecrator). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, opsDe, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ctxDe = (e: any, este = -1) => ({ voce: 0, este, alvos: [], ilegal: {}, lki: {} });
const executar = (e: any, fx: any, este = -1) => { e.perg = null; M.executar(e, fx, ctxDe(e, este) as any, ((_j: number, _t: string, ops: any[]) => ops[0]) as any); };
const doMeu = (e: any, f: (o: any) => boolean) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && f(o));
const fichas = (e: any) => doMeu(e, (o: any) => !!o.ficha);
const mataTodas = (e: any, j: number) => executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], ctrl: j === 0 ? 'voce' : 'oponente', zona: 'campo' } } });
const alvoPor = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (e.objs[o.o].ctrl === j || e.objs[o.o].dono === j)) : -1;
const GB = 'Grizzly Bears', SA = 'Serra Angel', HG = 'Hill Giant', FO = 'Forest', SW = 'Swamp';

// ── Liquimetal Coating ──
const LC = 'Liquimetal Coating';
prova(LC, '{T}: Target permanent becomes an artifact in addition to its other types until end of turn (terreno também)', () => {
  const e = cena({ campo: [[0, LC], [1, FO]] }); const f = objN(e, 1, FO);
  ativar(e, LC, alvoPor(e, FO, 1));
  ok(M.temTipo(e, f, 'Artifact'), 'virou artefato'); ok(M.temTipo(e, f, 'Land'), 'continua terreno'); ok(objN(e, 0, LC).virada, 'virou o Coating');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 1, FO), 'Artifact'), 'no outro turno não é mais artefato');
});
prova(LC, 'criatura alvo vira artefato criatura', () => {
  const e = cena({ campo: [[0, LC], [1, GB]] }); ativar(e, LC, alvoPor(e, GB, 1));
  const u = objN(e, 1, GB); ok(M.temTipo(e, u, 'Artifact') && M.temTipo(e, u, 'Creature'), 'artefato criatura');
});

// ── Shadow of the Second Sun ──
const SS = 'Shadow of the Second Sun';
prova(SS, 'na principal pós-combate do jogador encantado: uma fase inicial a mais (desvira e compra) no mesmo turno', () => {
  const e = cena({ campo: [[1, SS], ...terrenos(2, 0, FO)] }); objN(e, 1, SS).encJog = 0; const n = e.turno.n;
  andaAte(e, 'principal2'); for (const id of e.campo) if (e.objs[id].n === FO) e.objs[id].virada = true;
  const m0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'compra'); igual([e.turno.n, e.turno.ativo], [n, 0], 'mesmo turno');
  andaAte(e, 'final'); igual(e.turno.n, n, 'depois o final do mesmo turno');
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou na compra extra'); ok(e.campo.every((id: number) => e.objs[id].n !== FO || !e.objs[id].virada), 'desvirou');
});
prova(SS, 'controle: encantando o oponente, no meu turno não há fase extra', () => {
  const e = cena({ campo: [[0, SS]] }); objN(e, 0, SS).encJog = 1; const n = e.turno.n, m0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'principal2'); andaAte(e, 'final'); igual([e.turno.n, e.jogs[0].zonas.mao.length], [n, m0]);
});

// ── Lord of Extinction ──
const LE = 'Lord of Extinction';
prova(LE, 'P/T = cards in all graveyards (o meu e o do oponente)', () => {
  const e = cena({ campo: [[0, LE]] }); igual(pt(e, objN(e, 0, LE)), [0, 0], 'cemitérios vazios');
  e.por(0, GB, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' }); for (let i = 0; i < 3; i++) e.por(1, FO, { zona: 'cemiterio' });
  igual(pt(e, objN(e, 0, LE)), [5, 5], '2 meus + 3 do oponente');
});

// ── Blood for the Blood God! ──
const BB = 'Blood for the Blood God!';
const mesaBB = () => cena({ campo: [...terrenos(2, 0, SW), [0, 'Mountain'], ...terrenos(5, 0, FO), [0, GB], [0, GB], [1, HG]], mao: [[0, BB], [0, SA], [0, HG]] });
prova(BB, 'costs {1} less for each creature that died this turn (sem mortes, 8 terrenos não pagam {8}{B}{B}{R})', () => {
  const e = mesaBB(); ok(!podeConjurar(e, BB), 'sem mortes não dá');
  const s = mesaBB(); mataTodas(s, 0); mataTodas(s, 1); ok(podeConjurar(s, BB), 'com 3 mortes custa {5}{B}{B}{R}');
});
prova(BB, 'Discard your hand, then draw eight; 8 damage to each opponent; exile it', () => {
  const e = mesaBB(); mataTodas(e, 0); mataTodas(e, 1); const v1 = e.jogs[1].vida;
  conjura(e, BB);
  igual(naZona(e, 0, 'mao').length, 8, 'comprou oito'); ok(naZona(e, 0, 'cemiterio').includes(SA) && naZona(e, 0, 'cemiterio').includes(HG), 'descartou a mão');
  igual(e.jogs[1].vida, v1 - 8, '8 de dano no oponente'); ok(naZona(e, 0, 'exilio').includes(BB) && !naZona(e, 0, 'cemiterio').includes(BB), 'exilada');
});

// ── Victory Chimes ──
const VC = 'Victory Chimes';
prova(VC, 'Untap during each other player\'s untap step (o Urso virado não desvira)', () => {
  const e = cena({ campo: [[0, VC], [0, GB]] }); objN(e, 0, VC).virada = true; objN(e, 0, GB).virada = true;
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente');
  ok(!objN(e, 0, VC).virada, 'desvirou no turno do outro'); ok(objN(e, 0, GB).virada, 'o Urso continua virado');
});
prova(VC, '{T}: adds {C} (paga {2} com um terreno só)', () => {
  ok(podeConjurar(cena({ campo: [[0, VC], [0, FO]], mao: [[0, LC]] }), LC), 'com o Chimes'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, LC]] }), LC), 'sem ele não');
});

// ── Greenwarden of Murasa ──
const GW = 'Greenwarden of Murasa';
prova(GW, 'When it enters, you may return target card from your graveyard to your hand', () => {
  const e = cena({ campo: terrenos(6, 0, FO), mao: [[0, GW]] }); e.por(0, GB, { zona: 'cemiterio' });
  conjura(e, GW, alvoPor(e, GB, 0)); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou'); igual(pt(e, objN(e, 0, GW)), [5, 4]);
});
prova(GW, 'When it dies, you may exile it. If you do, return target card from your graveyard to your hand', () => {
  const e = cena({ campo: [[0, GW]] }); e.por(0, GB, { zona: 'cemiterio' });
  mataTodas(e, 0); M.avancar(e); resolveTudo(e, alvoPor(e, GB, 0));
  ok(naZona(e, 0, 'exilio').includes(GW), 'exilou o Greenwarden'); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou');
});
prova(GW, 'controle: se não exilar, não devolve', () => {
  const e = cena({ campo: [[0, GW]] }); e.por(0, GB, { zona: 'cemiterio' });
  mataTodas(e, 0); M.avancar(e);
  let perguntou = false;
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoPor(e, GB, 0)(p) : p.tipo === 'talvez' ? (perguntou = true, p.ops.findIndex((o: any) => o.a !== 'sim')) : -1);
  ok(perguntou, 'perguntou se exila'); ok(naZona(e, 0, 'cemiterio').includes(GW), 'ficou no cemitério'); ok(!naZona(e, 0, 'mao').includes(GB), 'sem exilar, Urso fica');
});

// ── Curtains' Call ──
const CC = 'Curtains\' Call';
prova(CC, 'Undaunted: custa {1} a menos por oponente (com 3 oponentes, {2}{B} paga; com 1, não)', () => {
  ok(podeConjurar(cena({ jogs: 4, campo: [...terrenos(3, 0, SW), [1, GB], [1, HG]], mao: [[0, CC]] }), CC), '3 oponentes: 3 Pântanos');
  ok(!podeConjurar(cena({ jogs: 2, campo: [...terrenos(3, 0, SW), [1, GB], [1, HG]], mao: [[0, CC]] }), CC), '1 oponente: 3 Pântanos não pagam {4}{B}');
});
prova(CC, 'Destroy two target creatures', () => {
  const e = cena({ campo: [...terrenos(5, 0, SW), [1, GB], [1, HG], [1, SA]], mao: [[0, CC]] });
  let k = 0; conjura(e, CC, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (k++ === 0 ? GB : HG)) : -1);
  ok(!noCampo(e, 1).includes(GB) && !noCampo(e, 1).includes(HG), 'os dois morreram'); ok(noCampo(e, 1).includes(SA), 'o Anjo fica');
});

// ── The Second Doctor ──
const SD = 'The Second Doctor';
prova(SD, 'Players have no maximum hand size (todos; sem ele, 7)', () => {
  const e = cena({ campo: [[0, SD]] }); ok(M.maoMax(e, 0) > 1000 && M.maoMax(e, 1) > 1000, 'eu e o oponente');
  igual(M.maoMax(cena({ campo: [] }), 1), 7, 'sem ele');
});
prova(SD, 'At the beginning of your end step, each player may draw a card', () => {
  const e = cena({ campo: [[0, SD]] }); const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length;
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], [m0 + 1, m1 + 1]);
});
prova(SD, 'controle: quem recusa não compra (may)', () => {
  const e = cena({ campo: [[0, SD]] }); const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length;
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1);
  igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], [m0, m1]);
});

// ── Hungering Hydra ──
const HH = 'Hungering Hydra';
prova(HH, 'enters with X +1/+1 counters (X=3: 3/3)', () => {
  const e = cena({ campo: terrenos(4, 0, FO), mao: [[0, HH]] }); conjura(e, HH, (p: any) => p.tipo === 'x' ? 0 : -1);
  const h = objN(e, 0, HH); igual((h.marc as any)['+1/+1'], 3); igual(pt(e, h), [3, 3]);
});
prova(HH, 'Whenever it is dealt damage, put that many +1/+1 counters on it', () => {
  const e = cena({ campo: [[0, HH]] }); const h = objN(e, 0, HH); h.marc = { '+1/+1': 3 };
  executar(e, { op: 'dano', em: { todos: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, qtd: 2 }); M.avancar(e); resolveTudo(e);
  igual((objN(e, 0, HH).marc as any)['+1/+1'], 5, '3 + 2');
});
prova(HH, 'can\'t be blocked by more than one creature', () => {
  const e = cena({ campo: [[0, HH], [1, GB], [1, 'Llanowar Elves']] }); const h = objN(e, 0, HH); h.marc = { '+1/+1': 3 };
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); ate(e, 'bloquear');
  respE(e, (o: any) => o.a === 'bloquear' && o.id === objN(e, 1, GB).id && o.atk === h.id);
  ok(!opsDe(e, 'bloquear').some((o: any) => o.id === objN(e, 1, 'Llanowar Elves').id && o.atk === h.id), 'o 2º bloqueador não entra');
});

// ── Tormod, the Desecrator ──
const TD = 'Tormod, the Desecrator';
prova(TD, 'Whenever one or more cards leave your graveyard, create a tapped 2/2 black Zombie (duas juntas = uma; do oponente não)', () => {
  const e = cena({ campo: [[0, TD]] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' });
  executar(e, { op: 'exilar', em: { todos: { dono: 'voce', zona: 'cemiterio' } } }); M.avancar(e); resolveTudo(e);
  const z = fichas(e); igual(z.length, 1, 'uma ficha'); ok((M.dadoDe(e, z[0]).sub || []).includes('Zombie'), 'Zumbi');
  igual(pt(e, z[0]), [2, 2]); igual(M.dadoDe(e, z[0]).cores, 'B', 'preta'); ok(z[0].virada, 'virada');
  const s = cena({ campo: [[0, TD]] }); const c = s.por(1, GB, { zona: 'cemiterio' }); M.mover(s, c.id, 'exilio'); M.avancar(s); resolveTudo(s); igual(fichas(s).length, 0, 'cemitério do oponente não');
});
prova(TD, 'Partner; 4/2 lendário', () => {
  const e = cena({ campo: [[0, TD]] }); const t = objN(e, 0, TD); ok(M.temKw(e, t, 'parceiro'), 'parceiro'); igual(pt(e, t), [4, 2]);
});
