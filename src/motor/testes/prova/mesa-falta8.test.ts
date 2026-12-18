// src/motor/testes/prova/mesa-falta8.test.ts — 18/12: votação com quem votou (Expropriate), escolha só dos oponentes (Seize the
// Spotlight), quantidade pelo dado (Wand of Wonder) e exílio virado para baixo (406.3). O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, noCampo, naZona, objN, conj, ativa, andaAte, resolveTudo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const EX = 'Expropriate', SS = 'Seize the Spotlight', WW = 'Wand of Wonder', BM = 'Beseech the Mirror', PG = "Praetor's Grasp", URSO = 'Grizzly Bears', HG = 'Hill Giant';
const opDe = (p: any, id: number) => p.ops.findIndex((o: any) => o.id === id || o.o === id);
const iguais = (v: number[]) => (p: any) => p.tipo === 'voto' ? v[p.j] : -1;

/** quem joga os próximos n turnos */
const turnos = (e: any, n: number) => { const r: number[] = []; for (let k = 0; k < n; k++) { andaAte(e, 'final'); andaAte(e, 'manutencao'); r.push(e.turno.ativo); } return r; };
const expr = (campo: any[] = []) => { const e = cena({ jogs: 3, campo: [...terrenos(9, 0, 'Island'), ...campo], mao: [[0, EX]] }); M.avancar(e); conj(e, EX); return e; };
prova(EX, 'começa por você; cada voto de tempo é um turno extra seu, em seguida a ordem normal; a mágica é exilada', () => {
  const e = expr(), ordem: number[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'voto') ordem.push(p.j); return iguais([0, 0, 0])(p); });
  igual(ordem.filter((j, i) => ordem.indexOf(j) === i), [0, 1, 2]); igual(naZona(e, 0, 'exilio'), [EX]); igual(naZona(e, 0, 'cemiterio'), []);
  igual(turnos(e, 4), [0, 0, 0, 1], 'três votos, três turnos extras');
});
prova(EX, 'dinheiro: você escolhe uma permanente de que quem votou é DONO, mesmo controlada por outro, e fica com ela', () => {
  const e = expr([[1, HG], [1, 'Forest'], [1, URSO, { obj: { ctrl: 2 } }], [2, 'Sol Ring'], [0, 'Memnite']]);
  const urso = e.campo.find((id: number) => e.objs[id].n === URSO), vistas: string[][] = [];
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'voto') return p.j === 1 ? 1 : 0;
    const k = opDe(p, urso); if (k >= 0) { igual(p.j, 0, 'quem escolhe é você'); vistas.push(p.ops.map((o: any) => (e.objs[o.id ?? o.o] || {}).n).sort()); } return k;
  });
  igual(vistas, [['Forest', URSO, HG].sort()], 'uma pergunta só, com as três de quem votou');
  ok(noCampo(e, 0).includes(URSO)); ok(noCampo(e, 1).includes(HG) && noCampo(e, 2).includes('Sol Ring'));
  igual(turnos(e, 3), [0, 0, 1]); ok(noCampo(e, 0).includes(URSO), 'sem prazo');
});
prova(EX, 'a IA: você vota tempo; o oponente sem permanente vota dinheiro, que não custa nada a ele', () => {
  const e = expr([[2, HG]]), v: any = {}; const ag = M.agenteBasico(); resolveTudo(e, (p: any) => { const k = ag(e, p); if (p.tipo === 'voto') v[p.j] = p.ops[k].nome; return k; });
  igual([v[0], v[1]], ['tempo', 'dinheiro']);
});

const holofote = (votos: number[], escolhe = HG) => {
  const e = cena({ jogs: 3, campo: [...terrenos(3), [1, HG, { virada: true, doente: true }], [1, 'Memnite'], [2, URSO]], mao: [[0, SS]] });
  const id = objN(e, 1, escolhe).id, quem = new Set<number>(); M.avancar(e); conj(e, SS); const m = e.jogs[0].zonas.mao.length;
  resolveTudo(e, (p: any) => { if (p.tipo === 'voto') { quem.add(p.j); return votos[p.j]; } return opDe(p, id); });
  return { e, o: e.objs[id], quem: [...quem].sort(), comprou: e.jogs[0].zonas.mao.length - m };
};
const tesouros = (e: any) => noCampo(e, 0).filter((n: string) => n === 'Treasure').length;
prova(SS, 'só os oponentes escolhem; fama: você controla uma criatura dele, desvirada e com ímpeto, e ela volta no fim do turno', () => {
  const { e, o, quem, comprou } = holofote([0, 0, 1]); igual(quem, [1, 2]); igual([o.ctrl, o.virada, M.temKw(e, o, 'pressa')], [0, false, true]);
  ok(noCampo(e, 1).includes('Memnite'), 'uma criatura só'); ok(noCampo(e, 2).includes(URSO), 'de quem escolheu fortuna não'); igual([comprou, tesouros(e)], [1, 1]);
  andaAte(e, 'manutencao'); igual([o.ctrl, M.temKw(e, o, 'pressa')], [1, false]);
});
prova(SS, 'fortuna dos dois: você compra duas cartas e cria dois Tesouros; ninguém perde criatura', () => {
  const { e, comprou } = holofote([0, 1, 1]); igual([comprou, tesouros(e)], [2, 2]); ok(noCampo(e, 1).includes(HG) && noCampo(e, 2).includes(URSO));
});

/** quatro jogadores, cada oponente com Floresta e depois um Raio no topo; devolve a vida que o jogador 1 perdeu */
const varinha = (dado: number, quer = true) => {
  const e = cena({ jogs: 4, campo: [...terrenos(4), [0, WW]] }); for (const j of [1, 2, 3]) { e.por(j, 'Lightning Bolt', { zona: 'grimorio' }); e.por(j, 'Forest', { zona: 'grimorio' }); }
  const v = e.jogs[1].vida, a = M.aleat; M.avancar(e); M.aleat = () => (dado - 0.5) / 20;
  try { ativa(e, WW); resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === (quer ? 'jogar' : 'nenhum')) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); } finally { M.aleat = a; }
  return { e, raios: (v - e.jogs[1].vida) / 3, exilio: [1, 2, 3].flatMap(j => naZona(e, j, 'exilio')) };
};
prova(WW, '1 a 9: uma mágica; 10 a 19: duas; 20: três; de graça, e as outras exiladas ficam no exílio', () => {
  for (const [d, n] of [[1, 1], [9, 1], [10, 2], [19, 2], [20, 3]]) { const { raios, exilio } = varinha(d); igual([raios, exilio], [n, Array(3 - n).fill('Lightning Bolt')], 'dado ' + d); }
});
prova(WW, 'é "até": pode não conjurar nenhuma; a Floresta volta ao grimório', () => {
  const { e, raios, exilio } = varinha(20, false); igual([raios, exilio.length], [0, 3]); for (const j of [1, 2, 3]) ok(naZona(e, j, 'grimorio').includes('Forest'));
});

const espelho = (carta: string, conjura: boolean) => {
  const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, 'Sol Ring']], mao: [[0, BM]] }); const c = e.por(0, carta, { zona: 'grimorio' }); let virada = false;
  M.avancar(e); conj(e, BM);
  resolveTudo(e, (p: any) => {
    if (c.zona === 'exilio') { virada = !!c.faceBaixo && c.olham.join() === '0'; }
    if (p.tipo === 'opcao') return p.ops.findIndex((o: any) => o.v.barganha); if (p.tipo === 'jogar') return p.ops.findIndex((o: any) => o.a === (conjura ? 'jogar' : 'nenhum'));
    return opDe(p, c.id);
  });
  return { e, c, virada };
};
prova(BM, 'a carta buscada fica virada para baixo no exílio (só você olha); conjurada de graça, entra virada para cima', () => {
  const { e, c, virada } = espelho(HG, true); ok(virada, 'virada no exílio'); igual([c.zona, !!c.faceBaixo, M.poder(e, c)], ['campo', false, 3]);
});
prova(BM, 'não conjurada, vai para a mão', () => { const { c, virada } = espelho(HG, false); ok(virada); igual([c.zona, !!c.faceBaixo], ['mao', false]); });

const garra = (carta: string, campo: any[] = []) => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(4, 0, 'Mountain'), ...campo], mao: [[0, PG]] }); const c = e.por(1, carta, { zona: 'grimorio' }); let quem = -1;
  M.avancar(e); conj(e, PG); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.jog === 1); const k = opDe(p, c.id); if (k >= 0) quem = p.j; return k; });
  return { e, c, quem };
};
prova(PG, 'você procura no grimório do oponente e exila virada para baixo: só você olha; pode conjurá-la pagando o custo', () => {
  const { e, c, quem } = garra(HG); igual([quem, c.zona, c.faceBaixo, c.olham], [0, 'exilio', true, [0]]);
  ok(e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === c.id), 'oferecida para você'); conj(e, HG); resolveTudo(e);
  igual([c.zona, c.ctrl, c.dono, !!c.faceBaixo, M.poder(e, c)], ['campo', 0, 1, false, 3]);
});
prova(PG, 'terreno exilado também pode ser jogado; o dono não pode jogar a carta', () => {
  const { e, c } = garra('Forest'); const k = e.perg.ops.findIndex((o: any) => o.id === c.id && o.a !== 'conjurar'); ok(k >= 0, 'terreno não oferecido');
  const f = garra('Forest'); f.e.turno.ativo = 1; f.e.perg = null; M.avancar(f.e); ok(!(f.e.perg.j === 1 && f.e.perg.ops.some((o: any) => o.id === f.c.id)), 'o dono não');
  M.responder(e, k); igual([c.zona, c.ctrl], ['campo', 0]);
});
prova(PG, 'vale enquanto continuar exilada: no seu turno seguinte ainda pode', () => {
  const { e, c } = garra(HG); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0);
  M.avancar(e); igual(c.zona, 'exilio'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === c.id));
});
prova(PG, 'Ashiok do oponente só proíbe procurar no próprio grimório: a Garra procura no dele', () => {
  const { c } = garra(HG, [[1, 'Ashiok, Dream Render']]); igual([c.zona, c.faceBaixo], ['exilio', true]);
});
