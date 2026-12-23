// src/motor/testes/prova/mesa-wraith23-13.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, conj, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-resto.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
};
const talvez = (sn: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sn ? 'sim' : 'nao')) : -1;

// ---------- família: o resto do cavar pode ir ao fundo do grimório (cavar restoOu 'fundo', fx/zonas.ts) ----------
// Lurking Predators: "If it's a creature card, put it onto the battlefield. Otherwise, you may put that card on the bottom of your library."
const LP = 'Lurking Predators';
const espreita = (topo: string, sn: boolean) => {
  const e = cena({ campo: [[0, LP]] }); for (let i = 0; i < 3; i++) e.por(0, 'Forest', { zona: 'grimorio' }); const t = e.por(0, topo, { zona: 'grimorio' }).id;
  oponenteConjura(e, 'Brainstorm'); M.avancar(e); resolveTudo(e, talvez(sn)); return { e, t };
};
prova(LP, 'carta que não é criatura: se quiser, vai para o fundo do grimório', () => {
  const { e, t } = espreita(LB, true); const g = e.jogs[0].zonas.grimorio; igual(e.objs[t].zona, 'grimorio', 'no grimório'); igual(g[0], t, 'no fundo');
});
prova(LP, 'controle: se não quiser, fica no topo; criatura entra sem perguntar', () => {
  const a = espreita(LB, false); const g = a.e.jogs[0].zonas.grimorio; igual(g[g.length - 1], a.t, 'no topo');
  const b = espreita(HG, true); ok(noCampo(b.e, 0).includes(HG), 'o Gigante entrou');
});
prova('regra 401.4', "cavar restoOu 'fundo': só com resto grimório (topo)", () => {
  const s = { op: 'cavar', olha: 1, pega: 1, para: 'campo', resto: 'grimorio', restoOu: 'fundo' } as any;
  ok(M.fxSuportado([s]), 'aceita'); ok(!M.fxSuportado([{ ...s, resto: 'cemiterio' }]), 'resto cemitério não'); ok(!M.fxSuportado([{ ...s, fundo: true }]), 'já ao fundo não');
});

// ---------- família: a mágica anulada vai ao topo/fundo do grimório em vez do cemitério (anular para 'topo'|'fundo', substzona.ts + pilha.ts tirarDaPilha) ----------
// Memory Lapse: "Counter target spell. If that spell is countered this way, put it on top of its owner's library instead of into that player's graveyard."
const ML = 'Memory Lapse';
const lapso = (resp: string) => {
  const e = cena({ campo: [...terrenos(2), [1, 'Island'], [1, 'Island']], mao: [[0, LB]] });
  e.por(1, resp, { zona: 'mao' }); const v = e.jogs[1].vida; M.avancar(e); conj(e, LB);
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === resp); resolveTudo(e);
  const b = Object.values(e.objs).find((o: any) => o.n === LB) as any; return { e, b, dano: v - e.jogs[1].vida };
};
prova(ML, 'a mágica anulada vai para o topo do grimório do dono, não para o cemitério', () => {
  const { e, b, dano } = lapso(ML); igual(dano, 0, 'Bolt anulado'); igual(b.zona, 'grimorio', 'no grimório');
  const g = e.jogs[0].zonas.grimorio; igual(g[g.length - 1], b.id, 'no topo'); ok(!naZona(e, 0, 'cemiterio').includes(LB), 'não no cemitério');
});
prova(ML, 'controle: Counterspell comum põe a anulada no cemitério', () => {
  const { e, dano } = lapso('Counterspell'); igual(dano, 0, 'anulado'); ok(naZona(e, 0, 'cemiterio').includes(LB), 'no cemitério');
});
prova('regra 701.6', "anular para: exílio, topo ou fundo; outra zona não", () => {
  for (const z of ['exilio', 'topo', 'fundo']) ok(M.fxSuportado([{ op: 'anular', em: { alvo: 0 }, para: z } as any]), z);
  ok(!M.fxSuportado([{ op: 'anular', em: { alvo: 0 }, para: 'mao' } as any]), 'mão não');
});

// ---------- família: a mágica conjurada por uma permissão ganha palavra-chave até o fim do turno (podeJogar kwConj, pilha.ts kwTurno) ----------
// Thundermane Dragon: "If you cast a creature spell this way, it gains haste until end of turn."
const TD = 'Thundermane Dragon', CD = 'Colossal Dreadmaw';
const dragao = (daMao: boolean) => {
  const e = cena({ campo: [[0, TD], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']], mao: daMao ? [[0, CD]] : [] }); if (!daMao) e.por(0, CD, { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CD); resolveTudo(e); return e;
};
prova(TD, 'a criatura conjurada do topo do grimório entra com ímpeto', () => {
  const e = dragao(false); ok(noCampo(e, 0).includes(CD), 'entrou'); ok(M.temKw(e, objN(e, 0, CD), 'pressa'), 'tem ímpeto');
});
prova(TD, 'controle: a mesma criatura conjurada da mão não ganha ímpeto', () => {
  const e = dragao(true); ok(noCampo(e, 0).includes(CD), 'entrou'); ok(!M.temKw(e, objN(e, 0, CD), 'pressa'), 'sem ímpeto');
});
