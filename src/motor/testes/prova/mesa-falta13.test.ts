// src/motor/testes/prova/mesa-falta13.test.ts — 18/12: aproveitar e o ∞ do passo final (The Mind Stone), fundir por habilidade ativada
// (Hanweir Battlements), emblema do oponente alvo (Ob Nixilis Reignited) e presente de Tesouro (Bilbo's Gambit). Esperado: Oracle e rulings.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, terrenos, objN, podeConjurar, andaAte, opsDe, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const MS = 'The Mind Stone', HB = 'Hanweir Battlements', HW = 'Hanweir Garrison', ON = 'Ob Nixilis Reignited', BG = "Bilbo's Gambit";
const URSO = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';

const pedra = (aproveita: boolean, alvo: string | null, donoDoUrso = 0) => {
  const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, MS], [0, HG]] }), u = e.por(donoDoUrso, URSO); u.ctrl = 0; M.avancar(e);
  if (aproveita) { const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === MS); ok(k.length > 0, 'aproveitar oferecido'); ativa(e, MS, k.length - 1); resolveTudo(e); }
  const vistos: string[] = []; const ts = u.ts; let perguntou = 0;
  const f = (p: any) => {
    if (p.tipo !== 'alvo') return -1; perguntou++;
    vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n));
    return alvo === null ? p.ops.findIndex((o: any) => o.o === undefined) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo);
  };
  andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f);
  return { e, u, ts, vistos, perguntou };
};
prova(MS, 'sem aproveitar, o passo final não faz nada', () => { const { u, ts, perguntou } = pedra(false, URSO); igual([perguntou, u.ts === ts], [0, true]); });
prova(MS, 'aproveitada: no passo final exila a alvo e ela volta como objeto novo; só mira não terreno seu e nunca a própria pedra', () => {
  const { e, u, ts, vistos } = pedra(true, URSO); igual([u.zona, u.ts !== ts, u.ctrl], ['campo', true, 0]);
  igual(vistos.slice().sort(), [URSO, HG]); ok(noCampo(e, 0).includes(MS));
});
prova(MS, '"até um": pode não escolher nenhum', () => { const { u, ts, perguntou } = pedra(true, null); igual([perguntou > 0, u.ts === ts], [true, true]); });
prova(MS, 'volta sob o controle do dono, não de quem controlava', () => {
  const { e } = pedra(true, URSO, 1); igual([noCampo(e, 1).includes(URSO), noCampo(e, 0).includes(URSO)], [true, false]);
});

const HWT = 'Hanweir, the Writhing Township';
const ativacoes = (e: any) => opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === HB).length;
const funde = (donoG = 0, ctrlG = 0) => {
  const e = cena({ campo: [...terrenos(5), [0, HB]] }), g = e.por(donoG, HW); g.ctrl = ctrlG; M.avancar(e);
  ativa(e, HB, ativacoes(e) - 1); resolveTudo(e); return { e, g };
};
const town = (e: any) => e.campo.map((i: number) => e.objs[i]).find((o: any) => M.dadoDe(e, o).n === HWT);
prova(HB, 'com a Hanweir Garrison: as duas viram uma 7/4 com atropelar e pressa, que não é terreno; valor de mana 3', () => {
  const { e } = funde(); const t = town(e); ok(t, 'fundiu');
  igual([M.poder(e, t), M.resistencia(e, t), M.temTipo(e, t, 'Creature'), M.temTipo(e, t, 'Land'), M.dadoDe(e, t).vm], [7, 4, true, false, 3]);
  igual([M.temKw(e, t, 'atropelar'), M.temKw(e, t, 'pressa')].map(Boolean), [true, true]); ok(!noCampo(e, 0).includes(HW), 'a Garrison não fica à parte');
});
prova(HB, 'ao sair do campo, as duas cartas vão para o cemitério', () => {
  const { e } = funde(); M.mover(e, town(e).id, 'cemiterio'); igual(naZona(e, 0, 'cemiterio').sort(), [HB, HW]);
});
prova(HB, 'a Garrison que é de outro dono não funde: as duas ficam no campo', () => {
  const { e, g } = funde(1, 0); ok(!town(e)); igual([g.zona, objN(e, 0, HB).zona], ['campo', 'campo']);
});
prova(HB, 'a fundida ataca no mesmo turno e cria dois Eldrazi Horror 3/2 virados e atacando: 7 + 3 + 3', () => {
  const { e } = funde(); const t = town(e), v = e.jogs[1].vida; ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); andaAte(e, 'principal2');
  const h = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha);
  igual(h.map((o: any) => [M.poder(e, o), M.resistencia(e, o), o.virada, M.dadoDe(e, o).sub]), [[3, 2, true, ['Eldrazi', 'Horror']], [3, 2, true, ['Eldrazi', 'Horror']]]); igual(v - e.jogs[1].vida, 13);
});

const nix = () => {
  const e = cena({ campo: [[0, ON], ...terrenos(1)], mao: [[0, LB]] }); objN(e, 0, ON).marc.loyalty = 8; M.avancar(e);
  const k = opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === ON).length; ativa(e, ON, k - 1); resolveTudo(e); return e;
};
const vidas = (e: any) => [e.jogs[0].vida, e.jogs[1].vida];
prova(ON, '−8: o emblema é do oponente: cada carta que QUALQUER jogador compra tira 2 dele, mesmo sem o Ob Nixilis', () => {
  const e = nix(); ok(!noCampo(e, 0).includes(ON), 'lealdade 0: foi para o cemitério'); const v = vidas(e);
  M.comprar(e, 1, 1); e.perg = null; M.avancar(e); resolveTudo(e); igual(vidas(e), [v[0], v[1] - 2], 'o oponente comprou 1');
  M.comprar(e, 0, 2); e.perg = null; M.avancar(e); resolveTudo(e); igual(vidas(e), [v[0], v[1] - 6], 'eu comprei 2');
});

const gambito = (presente: boolean) => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Mountain'), ...terrenos(2, 1, 'Mountain')], mao: [[0, BG], [0, LB], [0, LB], [0, 'Forest'], [1, LB]] }); M.avancar(e);
  conj(e, LB); const f = (p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.jog === 1) ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.presente === presente) : -1;
  for (let g = 0; e.perg.tipo !== 'acao' && g < 9; g++) { const k = f(e.perg); M.responder(e, k >= 0 ? k : 0); }
  conj(e, BG); resolveTudo(e, f); return e;
};
prova(BG, 'sem presente: a mágica volta à mão do dono e o turno segue normal', () => {
  const e = gambito(false); igual([naZona(e, 0, 'mao').filter((n: string) => n === LB).length, e.jogs[1].vida], [2, 40]);
  ok(!noCampo(e, 1).includes('Treasure'), 'ninguém ganhou Tesouro'); ok(podeConjurar(e, LB), 'posso conjurar de novo');
});
prova(BG, 'com presente: o oponente ganha um Tesouro e ninguém conjura mais neste turno; no seguinte, volta ao normal', () => {
  const e = gambito(true); igual([naZona(e, 0, 'mao').filter((n: string) => n === LB).length, e.jogs[1].vida], [2, 40]);
  igual([e.turno.n, e.turno.passo], [2, 'principal1'], 'ainda é o mesmo turno'); igual(noCampo(e, 1).filter((n: string) => n === 'Treasure').length, 1); ok(!noCampo(e, 0).includes('Treasure'));
  ok(!podeConjurar(e, LB), 'eu não posso'); ok(M.naoConjura(e, 1, e.objs[e.jogs[1].zonas.mao.find((i: number) => e.objs[i].n === LB)]), 'o oponente também não');
  andaAte(e, 'manutencao'); e.perg = null; M.avancar(e); ok(!M.naoConjura(e, 1, e.objs[e.jogs[1].zonas.mao.find((i: number) => e.objs[i].n === LB)]), 'acabou o turno');
});
