// src/motor/testes/prova/mesa-wraith21-26.test.ts — WRAITHSEER nuvem 21/12 (ramo wraith-faltas21-26): faltas consertadas pela causa
// (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, terrenos, resolveTudo, resolvePilha } from './ajuda';
import { manaMax } from '../../pilha/custos';
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : -1; };
const ctxDe = (e: any, o: any) => ({ voce: o.ctrl, este: o.id, lki: {} }) as any;

// ── família mão máxima somada ("maximum hand size is reduced/increased by N": est maoMax com soma) ──
const JG = 'Jin-Gitaxias, Core Augur';
prova(JG, "Each opponent's maximum hand size is reduced by seven: 7 − 7 = 0; a minha continua 7", () => {
  const e = cena({ campo: [[0, JG]] }); igual([M.maoMax(e, 0), M.maoMax(e, 1)], [7, 0]);
});
prova(JG, 'a redução soma com outro número: Twenty-Toed Toad do oponente (mão 20) fica 20 − 7 = 13', () => {
  const e = cena({ campo: [[0, JG], [1, 'Twenty-Toed Toad']] }); igual(M.maoMax(e, 1), 13);
});
prova(JG, 'controle: oponente sem máximo (Reliquary Tower) continua sem máximo', () => {
  const e = cena({ campo: [[0, JG], [1, 'Reliquary Tower']] }); igual(M.maoMax(e, 1), Infinity);
});

// ── família mana que paga mágica filtrada OU qualquer habilidade (so.qualquerHabilidade) ──
const KR = 'Karn, Legacy Reforged';
const manaKarn = (e: any) => { const k = objN(e, 0, KR); M.executar(e, M.dadoDe(e, k).gat[0].fx[0], ctxDe(e, k), undefined as any); return e.jogs[0].restrita; };
prova(KR, "This mana can't be spent to cast nonartifact spells: paga Sol Ring, não paga Grizzly Bears", () => {
  const e = cena({ campo: [[0, KR], [0, 'Ornithopter']], mao: [[0, 'Sol Ring'], [0, 'Grizzly Bears']] }); manaKarn(e);
  const mao = e.jogs[0].zonas.mao.map((id: number) => e.objs[id]);
  igual(mao.map((o: any) => M.restritaPara(e, 0, o).length), [1, 0], 'artefato sim, criatura não-artefato não');
});
prova(KR, 'a mesma mana paga habilidade de fonte não-artefato: Mutavault virado ganha a ativada de {1}', () => {
  const e = cena({ campo: [[0, KR], [0, 'Ornithopter'], [0, 'Mutavault']] }); objN(e, 0, 'Mutavault').virada = true;
  const n0 = nAtv(e, 'Mutavault'); (e as any).perg = null; manaKarn(e); M.avancar(e);
  ok(nAtv(e, 'Mutavault') > n0, 'com a mana do Karn o {1}: vira 2/2 fica disponível');
});

// ── família Join forces (pagando X com juntaForcas: cada jogador paga quanto quiser, X = total) ──
const MA = 'Minds Aglow';
const conjMA = (e: any, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MA); M.responder(e, k); resolveTudo(e, f); };
prova(MA, 'Join forces: eu pago 2 e o oponente 3 → X = 5: cada jogador compra cinco', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(3, 1, 'Island')], mao: [[0, MA]] });
  const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length;
  const paga = (p: any) => p.tipo !== 'escolha' || p.ctx?.op !== 'pagarX' ? -1 : p.ops.findIndex((o: any) => o.v === (p.j === 0 ? 2 : 3));
  conjMA(e, paga);
  igual([e.jogs[0].zonas.mao.length - m0, e.jogs[1].zonas.mao.length - m1], [-1 + 5, 5], 'cada um compra X = 2 + 3');
});
prova(MA, 'controle: ninguém tem mana sobrando → X = 0, ninguém compra', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, MA]] }); const m1 = e.jogs[1].zonas.mao.length;
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar')); resolvePilha(e);
  igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length, e.jogs[0].zonas.cemiterio.length], [0, m1 + (e.turno.ativo === 1 ? 1 : 0), 1],
    'resolveu sem compra (sem nada a fazer, a vez passa sozinha e o oponente só compra a do turno dele)');
});

// ── família exiladas pagam o genérico (exilaParaPagar, junto do delve em pilha/exilar-paga.ts) ──
const MS = 'March of Swirling Mist';
const conjMS = (e: any, X: number) => { M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MS));
  resolvePilha(e); let g = 0; while (e.perg && e.perg.tipo !== 'acao' && g++ < 20) M.responder(e, e.perg.tipo === 'x' ? e.perg.ops.findIndex((o: any) => o.v === X)
    : e.perg.tipo === 'alvo' ? Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'alvo')) : 0); resolvePilha(e); };
prova(MS, 'uma Island e X = 2: exila UMA carta azul da mão ({2} a menos) e as duas criaturas saem de fase', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Grizzly Bears'], [0, 'Ornithopter']], mao: [[0, MS], [0, 'Counterspell'], [0, 'Ponder'], [0, 'Lightning Bolt']] });
  conjMS(e, 2);
  igual([e.jogs[0].zonas.exilio.length, e.jogs[0].zonas.mao.length, e.jogs[0].zonas.cemiterio.length], [1, 2, 1], '1 azul exilada; Bolt (vermelha) fica');
  ok(e.objs[e.jogs[0].zonas.exilio[0]].n !== 'Lightning Bolt', 'só carta azul paga');
  igual(((e as any).faseados || []).length, 2, 'até X = 2 criaturas saem de fase');
});
prova(MS, 'controle: sem carta azul na mão, uma Island só paga X = 0', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Grizzly Bears']], mao: [[0, MS], [0, 'Lightning Bolt']] }); M.avancar(e);
  const o = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === MS)!];
  igual([manaMax(e, 0, null, o), e.jogs[0].zonas.exilio.length], [1, 0]);
});

// ── família habilidade dada ao comandante (est doComandante: a fonte é cada comandante-criatura seu) ──
const IL = 'Inspiring Leader';
const ficha = (e: any, j: number) => { M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'], cores: 'W' } } as any,
  { voce: j, este: -1, lki: {} } as any, null as any); return e.objs[e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j).pop()]; };
prova(IL, "Commander creatures you own have 'Creature tokens you control get +2/+2': com o meu comandante, a minha ficha 3/3", () => {
  const e = cena({ campo: [[0, IL], [0, 'Grizzly Bears', { obj: { cmd: true } }]] }); (e as any).pend = [];
  const f = ficha(e, 0); igual([M.poder(e, f), M.resistencia(e, f)], [3, 3]);
});
prova(IL, 'o meu comandante sob controle do oponente: a ficha DELE ganha +2/+2, a minha não', () => {
  const e = cena({ campo: [[0, IL], [1, 'Grizzly Bears', { obj: { cmd: true, dono: 0 } }]] }); (e as any).pend = [];
  const minha = ficha(e, 0), dele = ficha(e, 1); igual([M.poder(e, minha), M.poder(e, dele)], [1, 3]);
});
prova(IL, 'dois comandantes-criatura meus: cada um tem a habilidade, a ficha ganha +4/+4', () => {
  const e = cena({ campo: [[0, IL], [0, 'Grizzly Bears', { obj: { cmd: true } }], [0, 'Ornithopter', { obj: { cmd: true } }]] }); (e as any).pend = [];
  igual(M.poder(e, ficha(e, 0)), 5);
});
prova(IL, 'controle: sem comandante no campo, a ficha fica 1/1', () => {
  const e = cena({ campo: [[0, IL], [0, 'Grizzly Bears']] }); (e as any).pend = []; igual(M.poder(e, ficha(e, 0)), 1);
});
