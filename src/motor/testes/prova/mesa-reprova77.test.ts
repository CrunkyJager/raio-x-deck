// src/motor/testes/prova/mesa-reprova77.test.ts — EXARCH nuvem 30/12: ângulos que as provas dos conserta-dores não cobriam. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, respE, resolveTudo, terrenos, conj, noCampo, naZona } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// Screaming Nemesis — "Whenever Screaming Nemesis is dealt damage, it deals that much damage to any other target. If a player is dealt damage this way, they can't gain life for the rest of the game."
const SN = 'Screaming Nemesis';
const grito = (jogs: number, qtd: number, alvo: (p: any, e: any) => number) => {
  const e = cena({ jogs, campo: [[0, SN], [1, 'Hill Giant']] }); e.perg = null;
  const n = objN(e, 0, SN), g = objN(e, 1, 'Hill Giant');
  M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd }, { voce: 1, este: g.id, alvos: [[{ o: n.id, ts: n.ts }]], ilegal: {}, lki: {} }, (_j: number, _t: string, os: any[]) => os[0]);
  M.avancar(e, (x: any) => !!x.perg);
  resolveTudo(e, (p: any) => p.tipo !== 'alvo' ? -1 : alvo(p, e));
  return e;
};
prova(SN, '3 jogadores: mirando o J2, só o J2 fica sem ganhar vida; o J1 (outro oponente) ainda ganha', () => {
  const e = grito(3, 2, (p: any) => p.ops.findIndex((o: any) => o.a === 'alvo' && o.jog === 2));
  igual(e.jogs[2].vida, 38, '2 no J2'); igual(e.jogs[1].vida, 40, 'J1 intacto');
  M.ganharVida(e, 2, 5); igual(e.jogs[2].vida, 38, 'J2 não ganha');
  M.ganharVida(e, 1, 5); igual(e.jogs[1].vida, 45, 'J1 ganha');
});
prova(SN, 'dano letal (3 numa 3/3): ela morre e o gatilho ainda causa 3 no oponente, que fica sem ganhar vida', () => {
  const e = grito(2, 3, (p: any) => p.ops.findIndex((o: any) => o.a === 'alvo' && o.jog === 1));
  ok(!noCampo(e, 0).includes(SN), 'morreu'); igual(e.jogs[1].vida, 37, '3 no oponente');
  M.ganharVida(e, 1, 5); igual(e.jogs[1].vida, 37, 'não ganha');
});

// Ral, Monsoon Mage — "Whenever you cast an instant or sorcery spell during your turn, flip a coin. If you lose the flip, Ral deals 1 damage to you. If you win the flip, you may exile Ral. If you do, return him to the battlefield transformed" // Ral, Leyline Prodigy: "Ral enters with an additional loyalty counter on him for each instant and sorcery spell you've cast this turn."
const RM = 'Ral, Monsoon Mage', LB = 'Lightning Bolt';
const comMoedas = (seq: number[], fn: () => void) => { const velho = M.aleat; let i = 0; M.aleat = (_e: any) => i < seq.length ? seq[i++] : 0.9; try { fn(); } finally { M.aleat = velho; } };
const raio = (e: any) => { if (!e.perg) M.avancar(e); conj(e, LB);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1); };
prova(RM, 'perde a 1ª moeda (1 de dano em mim, segue criatura), ganha a 2ª: Ral entra com 2 + 2 mágicas = 4 de lealdade', () => {
  const e = cena({ campo: [[0, RM], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); e.perg = null;
  comMoedas([0.1], () => raio(e)); const r1 = objN(e, 0, RM);
  ok(r1 && r1.face !== 0, 'perdeu: segue criatura ' + r1?.face); igual(e.jogs[0].vida, 39, '1 de dano em mim');
  comMoedas([0.9], () => {  
    raio(e); const r: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === RM);
    ok(r && r.face === 0, 'transformou'); igual(r.marc.loyalty, 4, '2 + 2 mágicas'); igual(e.jogs[1].vida, 34, 'os dois raios');
  });
});

// Okaun, Eye of Chaos — "Partner with Zndrsplt, Eye of Wisdom (When this creature enters, target player may put Zndrsplt into their hand from their library, then shuffle.)"
const OK = 'Okaun, Eye of Chaos', ZN = 'Zndrsplt, Eye of Wisdom';
prova(OK, 'jogando o Okaun de verdade: o gatilho de entrar pede jogador alvo e o alvo (oponente, 3 jogadores) pega o Zndrsplt do grimório DELE', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Mountain'), mao: [[0, OK]] });
  e.por(2, ZN, { zona: 'grimorio' }); e.por(0, ZN, { zona: 'grimorio' });
  let pediu = false; conj(e, OK);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { pediu = true; return p.ops.findIndex((o: any) => o.jog === 2); } return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1; });
  ok(noCampo(e, 0).includes(OK), 'Okaun entrou'); ok(pediu, 'pediu jogador alvo');
  ok(naZona(e, 2, 'mao').includes(ZN), 'J2 pegou o Zndrsplt'); ok(!naZona(e, 2, 'grimorio').includes(ZN), 'saiu do grimório do J2');
  ok(!naZona(e, 0, 'mao').includes(ZN) && naZona(e, 0, 'grimorio').includes(ZN), 'o meu ficou no grimório');
});

// Fist of Suns — "You may pay {W}{U}{B}{R}{G} rather than pay the mana cost for spells you cast."
const FS = 'Fist of Suns';
const cincoCores = (j = 0): any[] => [[j, 'Plains'], [j, 'Island'], [j, 'Swamp'], [j, 'Mountain'], [j, 'Forest']];
const opsConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n) : []; };
const viradosMeus = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length;
prova(FS, 'mágica de {R} (Lightning Bolt): o alternativo de 5 manas ainda é oferecido ao lado do normal; escolhido, vira os cinco terrenos e o raio resolve', () => {
  const e = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, 'Lightning Bolt'], [0, 'Ornithopter']] }); const ops = opsConj(e, 'Lightning Bolt');
  igual(ops.length, 2, 'normal e alternativo'); ok(ops.some((o: any) => o.altCaro), 'tem o alternativo');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt' && o.altCaro);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(viradosMeus(e), 5, 'os cinco'); igual(e.jogs[1].vida, 37, 'o raio resolveu');
});
prova(FS, 'X = 0 pelo alternativo (601.2b/107.3): Walking Ballista paga {W}{U}{B}{R}{G}, entra sem marcador e morre 0/0', () => {
  const e = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, 'Walking Ballista'], [0, 'Ornithopter']] }); opsConj(e, 'Walking Ballista');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Walking Ballista' && o.altCaro);
  resolveTudo(e);
  igual(viradosMeus(e), 5, 'pagou os cinco'); ok(!noCampo(e, 0).includes('Walking Ballista'), 'não fica no campo'); ok(naZona(e, 0, 'cemiterio').includes('Walking Ballista'), 'morreu 0/0');
});

// River of Tears — "{T}: Add {U}. If you played a land this turn, add {B} instead."
const RT = 'River of Tears';
const pacotesRio = (e: any, j: number) => M.fontesDeMana(e, j, {}).filter((f: any) => e.objs[f.id].n === RT).flatMap((f: any) => f.pacotes.map((p: any) => Object.keys(p).filter(c => p[c] > 0).map(c => p[c] + c).join('')));
prova(RT, 'turno do OPONENTE: ele joga um terreno; o meu Rio segue dando {U} (quem jogou não fui eu)', () => {
  const e = cena({ campo: [[0, RT]], mao: [[1, 'Wastes']] }); e.turno.ativo = 1; e.perg = null;
  M.avancar(e); M.responder(e, e.perg!.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Wastes'), () => true);
  ok(noCampo(e, 1).includes('Wastes'), 'o oponente jogou'); igual(pacotesRio(e, 0), ['1U'], 'meu Rio: {U}');
});
prova(RT, 'terreno posto no campo por efeito (Rampant Growth) não é "jogar terreno": o Rio segue dando {U}', () => {
  const e = cena({ campo: [[0, RT], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); e.por(0, 'Swamp', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Rampant Growth'); resolveTudo(e);
  igual(noCampo(e, 0).length, 4, 'um terreno básico entrou: ' + noCampo(e, 0)); ok(naZona(e, 0, 'cemiterio').includes('Rampant Growth'), 'resolveu');
  objN(e, 0, RT).virada = false;   // o pagamento pode ter virado o Rio: só a mana que ele daria importa igual(pacotesRio(e, 0), ['1U'], 'só {U}');
});

// Duplicant — "Imprint — When Duplicant enters, you may exile target nontoken creature. As long as a card exiled with Duplicant is a creature card, Duplicant has the power, toughness, and creature types of the last creature card exiled with Duplicant. It's still a Shapeshifter."
const DU = 'Duplicant';
const conjDu = (e: any, escolhe: (p: any, k: number) => number) => { let k = 0; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? escolhe(p, k++) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1); };
const alvoNome = (e: any, p: any, n: string) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n);
prova(DU, 'P/R do CARD exilado, não da criatura no campo: Hill Giant com dois +1/+1 (5/5) exilado deixa o Duplicant 3/3 Giant', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, 'Hill Giant']] as [number, string][], mao: [[0, DU]] });
  (objN(e, 1, 'Hill Giant').marc as any) = { '+1/+1': 2 };
  conjDu(e, (p: any) => alvoNome(e, p, 'Hill Giant')); const d = objN(e, 0, DU);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilou'); igual([M.poder(e, d), M.resistencia(e, d)], [3, 3]);
  igual([...(M.dadoDe(e, d).sub || [])].sort(), ['Giant', 'Shapeshifter']);
});
prova(DU, 'com Panharmonicon o gatilho dispara duas vezes (Serra Angel e Hill Giant exiladas): vale o ÚLTIMO card exilado', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [0, 'Panharmonicon'], [1, 'Serra Angel'], [1, 'Hill Giant']] as [number, string][], mao: [[0, DU]] });
  conjDu(e, (p: any, k: number) => alvoNome(e, p, k === 0 ? 'Serra Angel' : 'Hill Giant'));
  const ex = naZona(e, 1, 'exilio'); ok(ex.includes('Serra Angel') && ex.includes('Hill Giant'), 'os dois exilados: ' + ex);
  const ultimo = ex[ex.length - 1], d = objN(e, 0, DU);
  const esperado = ultimo === 'Serra Angel' ? { pr: [4, 4], sub: ['Angel', 'Shapeshifter'] } : { pr: [3, 3], sub: ['Giant', 'Shapeshifter'] };
  igual([M.poder(e, d), M.resistencia(e, d)], esperado.pr, 'P/R do último (' + ultimo + ')'); igual([...(M.dadoDe(e, d).sub || [])].sort(), esperado.sub);
});
