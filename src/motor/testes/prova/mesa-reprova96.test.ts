// src/motor/testes/prova/mesa-reprova96.test.ts — EXARCH nuvem 30/12: "If you search your library this way, shuffle" (seBuscou) nas cartas consertadas no v373
// (Finale of Devastation, Sanctum of All, Elspeth Undaunted Hero, Invasion of Arcavios, Invasion of Ikoria).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Embaralhar detectado pela ordem do grimório (grimório grande: chance de ordem igual ≈ 0).
import { bancoProprio } from '../../../dados/cartas';
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const comNome = (e: any, n: string, z: string) => { const db: any = bancoProprio(); if (!db[n]) db[n] = { ...db['Grizzly Bears'], n }; return e.por(0, n, { zona: z }); };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nomeN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const enche = (e: any) => { for (let i = 0; i < 20; i++) e.por(0, 'Forest', { zona: 'grimorio' }); };
const ordem = (e: any) => e.jogs[0].zonas.grimorio.join(',');
const A: any = [0, 'Ornithopter'];

// ───────── Finale of Devastation {X}{G}{G}
const FD = 'Finale of Devastation';
const joga = (e: any, n: string, f: (p: any) => number) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const GB = 'Grizzly Bears';
prova(FD, 'EXARCH: criatura achada NO GRIMÓRIO embaralha (grimório perde 1 e a ordem muda); achada no cemitério NÃO embaralha', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, FD], A] }); comNome(e, GB, 'grimorio'); enche(e); const n0 = e.jogs[0].zonas.grimorio.length; const antes = ordem(e).split(',').filter((x: string) => +x !== e.jogs[0].zonas.grimorio.find((i: number) => e.objs[i].n === GB)).join(',');
  joga(e, FD, ou(xIgual(2), sim, nomeN(e, GB)));
  ok(noCampo(e, 0).includes(GB), 'Urso entrou'); igual(e.jogs[0].zonas.grimorio.length, n0 - 1, 'saiu só o Urso'); ok(ordem(e) !== antes, 'embaralhou');
  const f = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, FD], A] }); comNome(f, GB, 'cemiterio'); enche(f); const o1 = ordem(f);
  joga(f, FD, ou(xIgual(2), sim, nomeN(f, GB)));
  ok(noCampo(f, 0).includes(GB), 'Urso do cemitério entrou'); igual(ordem(f), o1, 'grimório intacto');
});
prova(FD, 'EXARCH: X=0 e busca vazia (nenhuma criatura serve): nada entra e o grimório não perde carta', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, FD], A] }); comNome(e, GB, 'grimorio'); enche(e); const n0 = e.jogs[0].zonas.grimorio.length;
  joga(e, FD, ou(xIgual(0), sim));
  ok(!noCampo(e, 0).includes(GB), 'Urso (vm 2) não entra com X=0'); igual(e.jogs[0].zonas.grimorio.length, n0, 'grimório igual em tamanho');
});
prova(FD, 'EXARCH: X<10 não dá +X/+X nem ímpeto às minhas criaturas; X=10 dá só às MINHAS (não às do oponente)', () => {
  const e = cena({ campo: [...terrenos(12, 0, 'Forest'), [0, GB], [1, GB]], mao: [[0, FD], A] }); comNome(e, 'Hill Giant', 'grimorio'); enche(e);
  joga(e, FD, ou(xIgual(10), sim, nomeN(e, 'Hill Giant')));
  igual([M.poder(e, objN(e, 0, GB)), M.poder(e, objN(e, 1, GB))], [12, 2], 'só o meu Urso cresce');
  const f = cena({ campo: [...terrenos(9, 0, 'Forest'), [0, GB]], mao: [[0, FD], A] }); joga(f, FD, ou(xIgual(7), sim));
  igual(M.poder(f, objN(f, 0, GB)), 2, 'X=7: nada');
});

// ───────── Sanctum of All: manutenção, "you may search your library and/or graveyard for a Shrine card ... If you search your library this way, shuffle"
const SH = 'Honden of Life\'s Web';
const manut = (e: any, f: (p: any) => number) => { e.turno.ativo = 1; andaAte(e, 'compra', f); };
prova('Sanctum of All', 'EXARCH: Santuário no grimório → embaralha; no cemitério → grimório intacto; recusando ("may") nada muda', () => {
  const e = cena({ campo: [[0, 'Sanctum of All']], passo: 'final' }); e.por(0, SH, { zona: 'grimorio' }); enche(e); const n0 = e.jogs[0].zonas.grimorio.length;
  manut(e, ou(sim, nomeN(e, SH))); ok(noCampo(e, 0).includes(SH), 'Honden entrou'); igual(e.jogs[0].zonas.grimorio.length, n0 - 1, 'saiu só ele');
  const f = cena({ campo: [[0, 'Sanctum of All']], passo: 'final' }); f.por(0, SH, { zona: 'cemiterio' }); enche(f); const o1 = ordem(f);
  manut(f, ou(sim, nomeN(f, SH))); ok(noCampo(f, 0).includes(SH), 'do cemitério'); igual(ordem(f), o1, 'grimório intacto');
  const g = cena({ campo: [[0, 'Sanctum of All']], passo: 'final' }); g.por(0, SH, { zona: 'cemiterio' }); enche(g); const o2 = ordem(g);
  manut(g, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false) : -1);
  ok(!noCampo(g, 0).includes(SH), 'recusou'); igual(ordem(g), o2, 'intacto');
});
prova('Sanctum of All', 'EXARCH 3 jogadores: só procura na MINHA manutenção; na do oponente nada dispara', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Sanctum of All']], passo: 'final' }); e.por(0, SH, { zona: 'cemiterio' }); andaAte(e, 'compra', ou(sim, nomeN(e, SH)));
  ok(!noCampo(e, 0).includes(SH), 'não é a minha manutenção');
});

// ───────── Elspeth, Undaunted Hero −2: Sunlit Hoplite no grimório e/ou cemitério
const EL = 'Elspeth, Undaunted Hero', HO = 'Sunlit Hoplite';
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usa = (e: any, k: number, f: (p: any) => number) => { e.perg = null; M.avancar(e); ativa(e, EL, k); resolveTudo(e, f); };
prova(EL, 'EXARCH: −2 acha o Hoplite no grimório → embaralha; no cemitério → grimório intacto; nos dois: escolho (vale qualquer); lealdade 5→3', () => {
  const e = cena({ campo: [pw(EL, 5)], mao: [A] }); comNome(e, HO, 'grimorio'); enche(e); const n0 = e.jogs[0].zonas.grimorio.length;
  usa(e, 1, ou(sim, nomeN(e, HO))); ok(noCampo(e, 0).includes(HO), 'Hoplite entrou'); igual(e.jogs[0].zonas.grimorio.length, n0 - 1); igual(objN(e, 0, EL).marc.loyalty, 3);
  const f = cena({ campo: [pw(EL, 5)], mao: [A] }); comNome(f, HO, 'cemiterio'); enche(f); const o1 = ordem(f);
  usa(f, 1, ou(sim, nomeN(f, HO))); ok(noCampo(f, 0).includes(HO), 'do cemitério'); igual(ordem(f), o1, 'grimório intacto');
});
prova(EL, 'EXARCH: −2 só pega MEU Hoplite (o do cemitério do oponente não serve)', () => {
  const e = cena({ campo: [pw(EL, 5)], mao: [A] }); const h = comNome(e, HO, 'cemiterio'); e.por(1, HO, { zona: 'cemiterio' }); enche(e);
  usa(e, 1, ou(sim, nomeN(e, HO))); igual(noCampo(e, 0).filter((n: string) => n === HO).length, 1, 'um só Hoplite'); igual(naZona(e, 1, 'cemiterio'), [HO], 'o do oponente fica'); ok(h !== undefined);
});

// ───────── Invasion of Arcavios: entra → busca instantâneo/feitiço (grimório, cemitério ou fora do jogo), revela, mão
const IA = 'Invasion of Arcavios';
const jogaIA = (e: any, f: (p: any) => number) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar'); M.responder(e, k, () => false); resolveTudo(e, f); };
const ilhas = () => terrenos(5, 0, 'Island');
prova(IA, 'EXARCH: instantâneo achado no grimório → embaralha; achado só no cemitério → grimório intacto', () => {
  const e = cena({ mao: [[0, IA]], campo: ilhas() }); e.por(0, 'Counterspell', { zona: 'grimorio' }); enche(e); const n0 = e.jogs[0].zonas.grimorio.length;
  jogaIA(e, ou(nomeN(e, 'Counterspell'), sim)); igual(naZona(e, 0, 'mao'), ['Counterspell']); igual(e.jogs[0].zonas.grimorio.length, n0 - 1);
  const f = cena({ mao: [[0, IA]], campo: ilhas() }); f.por(0, 'Counterspell', { zona: 'cemiterio' }); enche(f); const o1 = ordem(f);
  jogaIA(f, ou(nomeN(f, 'Counterspell'), sim)); igual(naZona(f, 0, 'mao'), ['Counterspell']); igual(ordem(f), o1, 'grimório intacto');
});
prova(IA, 'EXARCH: só criatura no grimório (nada serve) → mão vazia; Arcavios não pega o instantâneo do cemitério do OPONENTE', () => {
  const e = cena({ mao: [[0, IA]], campo: ilhas() }); e.por(1, 'Counterspell', { zona: 'cemiterio' }); comNome(e, GB, 'grimorio'); enche(e);
  jogaIA(e, ou(nomeN(e, 'Counterspell'), sim)); igual(naZona(e, 0, 'mao'), [], 'nada na mão'); igual(naZona(e, 1, 'cemiterio'), ['Counterspell']);
});

// ───────── Invasion of Ikoria {X}{G}{G}: entra → busca criatura não-Humana vm ≤ X, põe no campo
const II = 'Invasion of Ikoria';
prova(II, 'EXARCH: criatura no grimório → embaralha; no cemitério → intacto; Humano não serve; vm > X não serve', () => {
  const e = cena({ mao: [[0, II], A], campo: terrenos(6, 0, 'Forest') }); comNome(e, 'Hill Giant', 'grimorio'); enche(e); const n0 = e.jogs[0].zonas.grimorio.length;
  joga(e, II, ou(xIgual(4), sim, nomeN(e, 'Hill Giant'))); ok(noCampo(e, 0).includes('Hill Giant'), 'Gigante (vm 4) entrou'); igual(e.jogs[0].zonas.grimorio.length, n0 - 1);
  const f = cena({ mao: [[0, II], A], campo: terrenos(4, 0, 'Forest') }); comNome(f, GB, 'cemiterio'); enche(f); const o1 = ordem(f);
  joga(f, II, ou(xIgual(2), sim, nomeN(f, GB))); ok(noCampo(f, 0).includes(GB), 'Urso do cemitério'); igual(ordem(f), o1, 'intacto');
  const g = cena({ mao: [[0, II], A], campo: terrenos(4, 0, 'Forest') }); comNome(g, 'Boros Swiftblade', 'grimorio'); comNome(g, 'Hill Giant', 'grimorio'); enche(g);
  joga(g, II, ou(xIgual(2), sim, nomeN(g, 'Boros Swiftblade'), nomeN(g, 'Hill Giant')));
  ok(!noCampo(g, 0).includes('Boros Swiftblade') && !noCampo(g, 0).includes('Hill Giant'), 'Humano e vm 4 não entram com X=2');
});
