// src/motor/testes/prova/mesa-spirit-deck23-4.test.ts — SPIRITSEER nuvem 23/12: cartas de moeda dos decks Gorbag of Minas Morgul e Okaun/Zndrsplt.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa (Desperate Gambit, Fiery Gambit,
// Game of Chaos, Impulsive Maneuvers e Karplusan Minotaur ficaram só em falta: o motor não tem "jogar moedas até perder",
// dobrar/prevenir o próximo dano de uma fonte, nem gatilho "whenever you win/lose a coin flip").
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ativa } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const sim = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;
const nao = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === false || o.a === 'nao' || o.nao) : -1;
const comMoeda = <T,>(cara: boolean, fn: () => T): T => { const A = M.aleat; try { M.aleat = () => (cara ? 0.9 : 0.1); return fn(); } finally { M.aleat = A; } };
const fichas = (e: any, j = 0) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j).map((id: number) => e.objs[id]);
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
// a cena começa no meu turno: passa o do oponente e para na minha próxima manutenção já resolvida
const minhaManut = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'compra', f); };
const MT = 'Mountain', GB = 'Grizzly Bears';

// ── Chaotic Goo ({2}{R}{R} Ooze 0/0) ──
const CG = 'Chaotic Goo';
const goo = (cara: boolean, f: (p: any) => number) => comMoeda(cara, () => {
  const e = cena({ campo: [...terrenos(4, 0, MT)], mao: [[0, CG]] }); conjura(e, CG);
  igual(marc(objN(e, 0, CG), '+1/+1'), 3, 'entra com três +1/+1'); minhaManut(e, f); return marc(objN(e, 0, CG), '+1/+1');
});
prova(CG, 'This creature enters with three +1/+1 counters on it: 3/3', () => {
  const e = cena({ campo: [...terrenos(4, 0, MT)], mao: [[0, CG]] }); conjura(e, CG); const o = objN(e, 0, CG);
  igual([M.poder(e, o), M.resistencia(e, o)], [3, 3]);
});
prova(CG, 'manutenção, jogou a moeda: ganhou põe um +1/+1 (4), perdeu tira um (2)', () => { igual([goo(true, sim), goo(false, sim)], [4, 2]); });
prova(CG, 'you may: não jogou a moeda, fica com 3 (mesmo com a sorte de perder)', () => { igual(goo(false, nao), 3); });

// ── Frenetic Efreet ({1}{U}{R} Efreet 2/1, voar) ──
const FE = 'Frenetic Efreet';
prova(FE, 'Flying: 2/1 voador', () => { const e = cena({ campo: [[0, FE]] }); const o = objN(e, 0, FE); igual([M.poder(e, o), M.resistencia(e, o)], [2, 1]); ok(M.temKw(e, o, 'voar')); });
prova(FE, '{0}: ganhou a moeda, sai de fase (não está no campo nem no cemitério) e volta no meu próximo desvirar', () => comMoeda(true, () => {
  const e = cena({ campo: [[0, FE]] }); ativa(e, FE, 0); resolveTudo(e);
  ok(!noCampo(e, 0).includes(FE), 'fora de fase'); ok(!naZona(e, 0, 'cemiterio').includes(FE), 'não sacrificada');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0);
  ok(noCampo(e, 0).includes(FE), 'voltou no meu desvirar');
}));
prova(FE, '{0}: perdeu a moeda, sacrifica', () => comMoeda(false, () => {
  const e = cena({ campo: [[0, FE]] }); ativa(e, FE, 0); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes(FE), 'sacrificada');
}));

// ── Goblin Archaeologist ({1}{R} Goblin Artificer 1/2) ──
const GA = 'Goblin Archaeologist', SR = 'Sol Ring';
const arqueologo = (cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, GA], [0, MT], [1, SR]] }); const g = objN(e, 0, GA); g.doente = false; g.entrouT = -1;
  ativa(e, GA, 0); resolveTudo(e, alvoN(e, SR, 1));
  const o = objN(e, 0, GA); return [noCampo(e, 1).includes(SR), !!o && noCampo(e, 0).includes(GA), !!o && !!o.virada];
});
prova(GA, '{R},{T}: ganhou a moeda, destrói o artefato alvo e desvira o Arqueólogo', () => { igual(arqueologo(true), [false, true, false]); });
prova(GA, '{R},{T}: perdeu a moeda, o artefato fica e o Arqueólogo é sacrificado', () => { igual(arqueologo(false), [true, false, false]); });

// ── Goblin Bomb ({1}{R} encantamento) ──
const BO = 'Goblin Bomb';
prova(BO, 'manutenção, jogou a moeda: ganhou põe um fuse, perdeu tira um; you may: sem jogar, nada', () => {
  const bomba = (cara: boolean, f: (p: any) => number, ini = 2) => comMoeda(cara, () => {
    const e = cena({ campo: [[0, BO]] }); (objN(e, 0, BO).marc ||= {} as any)['fuse'] = ini; minhaManut(e, f); return marc(objN(e, 0, BO), 'fuse');
  });
  igual([bomba(true, sim), bomba(false, sim), bomba(true, nao)], [3, 1, 2]);
});
prova(BO, 'Remove five fuse counters and sacrifice it: 20 de dano no jogador alvo', () => {
  const e = cena({ campo: [[0, BO]] }); (objN(e, 0, BO).marc ||= {} as any)['fuse'] = 5; const v = vida(e, 1);
  ativa(e, BO, 0); resolveTudo(e, alvoJ(1)); igual(v - vida(e, 1), 20); ok(naZona(e, 0, 'cemiterio').includes(BO), 'sacrificada');
});
prova(BO, '20 de dano no planeswalker alvo', () => {
  const PW = 'Ajani Goldmane'; const e = cena({ campo: [[0, BO], [1, PW]] }); (objN(e, 0, BO).marc ||= {} as any)['fuse'] = 5;
  ativa(e, BO, 0); resolveTudo(e, alvoN(e, PW, 1)); ok(!noCampo(e, 1).includes(PW), 'o planeswalker morreu');
});
prova(BO, 'controle: com quatro fuse não ativa', () => {
  const e = cena({ campo: [[0, BO]] }); (objN(e, 0, BO).marc ||= {} as any)['fuse'] = 4; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BO), 'sem a habilidade');
});

// ── Goblin Kaboomist ({1}{R} Goblin Warrior 1/2) ──
const GK = 'Goblin Kaboomist';
const kaboom = (cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, GK]] }); minhaManut(e);
  const minas = fichas(e).filter((o: any) => o.n === 'Land Mine'); const k = objN(e, 0, GK);
  return [minas.length, minas.length ? M.temTipo(e, minas[0], 'Artifact') : false, k ? k.dano || 0 : -1];
});
prova(GK, 'manutenção: cria um artefato Land Mine; ganhou a moeda, sem dano', () => { igual(kaboom(true), [1, true, 0]); });
prova(GK, 'manutenção: perdeu a moeda, causa 2 de dano a si mesmo (1/2 morre)', () => { const r = kaboom(false); igual(r.slice(0, 2), [1, true]); igual(r[2], -1, 'morreu'); });
prova(GK, 'Land Mine: {R}, sacrifique: 2 de dano na criatura atacante sem voar (não serve em voadora nem em quem não ataca)', () => {
  const e = cena({ campo: [[0, GK]] }); comMoeda(true, () => minhaManut(e));
  const mina = fichas(e).find((o: any) => o.n === 'Land Mine'); const a = M.dadoDe(e, mina).atv[0];
  igual(a.custo, { mana: { p: ['R'] }, sacrificar: 'este' }); igual(a.fx, [{ op: 'dano', em: { alvo: 0 }, qtd: 2 }]);
  const s = cena({ campo: [[1, GB], [1, 'Serra Angel'], [1, 'Hill Giant']] }); const u = objN(s, 1, GB), an = objN(s, 1, 'Serra Angel'); s.turno.combate = { atk: [u, an].map((o: any) => ({ id: o.id, ts: o.ts, jog: 0 })) } as any;
  const ids = M.alvosPossiveis(s, a.alvos[0], { voce: 0, este: -1 }).map((x: any) => x.o);
  igual([ids.includes(u.id), ids.includes(an.id), ids.includes(objN(s, 1, 'Hill Giant').id)], [true, false, false]);
});
