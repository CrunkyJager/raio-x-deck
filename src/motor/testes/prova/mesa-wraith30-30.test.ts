// src/motor/testes/prova/mesa-wraith30-30.test.ts — WRAITHSEER nuvem 30/12: as reprovadas antigas (mesa-reprova38/50) viradas em prova.
// Família 1 (busca obrigatória, campo opcional: buscar para 'campo' + paraOu, busca.ts): Scholar of New Horizons.
// Família 2 (esboço de caso sem a ação, mesa-reprova50: corpo completado; o motor já estava consertado): Ozai, Final Act, Ikra Shidiqi,
//   Guild Artisan, Detection Tower, Breaching Dragonstorm. The Warring Triad já passava (conserto do wraith30-18).
// O esperado vem do texto Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, respE, resolveTudo, terrenos, conj, ativa, naZona, noCampo, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const resolveCom = (e: any, f: (p: any) => number) => resolveTudo(e, f);
const A: any = [0, 'Ornithopter'];   // âncora: segura a cena na principal1

// Scholar of New Horizons — "{T}, Remove a counter from a permanent you control: Search your library for a Plains card and reveal it. If an
// opponent controls more lands than you, you may put that card onto the battlefield tapped. If you don't put the card onto the battlefield,
// put it into your hand. Then shuffle."
const SCH = 'Scholar of New Horizons';
const ativaScholar = (resposta: 'sim' | 'nao', terrenosOp: number) => {
  const e = cena({ campo: [[0, SCH], ...terrenos(terrenosOp, 1, 'Forest')], mao: [A] }); (objN(e, 0, SCH).marc as any)['+1/+1'] = 1; e.por(0, 'Plains', { zona: 'grimorio' }); e.perg = null; M.avancar(e);
  ativa(e, SCH); let perguntou = false;
  resolveCom(e, (p: any) => { if (p.tipo === 'talvez') { perguntou = true; return p.ops.findIndex((o: any) => o.a === resposta); }
    return p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1; });
  return { e, perguntou };
};
prova(SCH, 'oponente com mais terrenos: pode pôr a Plains no campo virada; recusando, ela vai à mão (não fica no grimório); tirou o marcador dela', () => {
  const sim = ativaScholar('sim', 2); ok(sim.perguntou, 'perguntou'); ok(objN(sim.e, 0, 'Plains')?.virada && noCampo(sim.e, 0).includes('Plains'), 'no campo virada');
  igual((objN(sim.e, 0, SCH).marc as any)['+1/+1'] || 0, 0, 'pagou com o marcador');
  const nao = ativaScholar('nao', 2); ok(naZona(nao.e, 0, 'mao').includes('Plains') && !naZona(nao.e, 0, 'grimorio').includes('Plains'), 'recusou: mão');
});
prova(SCH, 'oponente SEM mais terrenos: a Plains vai direto à mão, sem perguntar do campo', () => {
  const r = ativaScholar('sim', 0); ok(!r.perguntou, 'não perguntou'); ok(naZona(r.e, 0, 'mao').includes('Plains') && !noCampo(r.e, 0).includes('Plains'), 'mão');
});

// The Warring Triad — "{T}, Mill a card: Target player adds one mana of any color."
prova('The Warring Triad', 'alvo o oponente: o mana vai para a reserva dele e eu moo uma carta', () => {
  const e = cena({ campo: [[0, 'The Warring Triad']], mao: [A] }); const g0 = naZona(e, 0, 'grimorio').length;
  ativa(e, 'The Warring Triad'); resolveCom(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'escolha' ? 0 : -1);
  const soma = (j: number) => Object.values(e.jogs[j].reserva).reduce((a: number, b: any) => a + (b || 0), 0);
  igual([soma(0), soma(1)], [0, 1], 'o mana é do oponente'); igual(g0 - naZona(e, 0, 'grimorio').length, 1, 'moeu 1');
});

// Ozai, the Phoenix King — "If you would lose unspent mana, that mana becomes red instead."
prova('Ozai, the Phoenix King', 'reserva de 1 azul + 2 pretos ao esvaziar vira 3 vermelhos; sem o Ozai some', () => {
  const e = cena({ campo: [[0, 'Ozai, the Phoenix King']] }); e.perg = null; e.jogs[0].reserva = { ...M.zeroMana(), U: 1, B: 2 }; M.esvaziarReservas(e);
  igual([e.jogs[0].reserva.R, e.jogs[0].reserva.U, e.jogs[0].reserva.B], [3, 0, 0]);
  const f = cena({}); f.perg = null; f.jogs[0].reserva = { ...M.zeroMana(), U: 1 }; M.esvaziarReservas(f); igual(f.jogs[0].reserva.U + f.jogs[0].reserva.R, 0, 'sem ele some');
});

// Final Act — "Choose one or more — … • Each opponent loses all counters."
prova('Final Act', 'só o quinto modo: os dois oponentes perdem veneno e energia; eu não', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(6, 0, 'Swamp')], mao: [[0, 'Final Act']] });
  e.jogs[1].veneno = 3; e.jogs[2].marc = { energy: 2 }; e.jogs[0].veneno = 1; e.perg = null; M.avancar(e); conj(e, 'Final Act');
  resolveCom(e, (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => o.m === 4 && !(p.ja || []).includes(4)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.m === undefined); });
  igual([e.jogs[1].veneno || 0, e.jogs[2].marc.energy || 0, e.jogs[0].veneno], [0, 0, 1]);
});

// Ikra Shidiqi, the Usurper — "Whenever a creature you control deals combat damage to a player, you gain life equal to that creature's toughness."
prova('Ikra Shidiqi, the Usurper', 'Hill Giant (3/3) passa sem bloqueio: ganho 3 (a resistência DELA, não a da Ikra)', () => {
  const e = cena({ campo: [[0, 'Ikra Shidiqi, the Usurper'], [0, 'Hill Giant']] }); e.pend = []; const v0 = e.jogs[0].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.jogs[0].vida - v0, 3);
});

// Guild Artisan — commander creatures you own have "Whenever this creature attacks a player, if no opponent has more life than that player, create two Treasure tokens."
prova('Guild Artisan', 'eu com 40, oponentes 30 e 25: atacando o de 30 crio dois Tesouros (minha vida não conta)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Guild Artisan']] }); const k = e.por(0, 'Grizzly Bears'); k.cmd = true; k.doente = false; k.entrouT = -1; e.perg = null;
  e.jogs[0].vida = 40; e.jogs[1].vida = 30; e.jogs[2].vida = 25;
  ate(e, 'atacar'); atacaCom(e, k, { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.campo.filter((id: number) => e.objs[id].ctrl === 0 && e.objs[id].n === 'Treasure').length, 2);
});

// Detection Tower — "{1}, {T}: Until end of turn, your opponents and creatures your opponents control with hexproof can be the targets of spells and abilities you control as though they didn't have hexproof."
prova('Detection Tower', 'depois de ativar: o Slippery Bogle do oponente é alvo das minhas; não das do próprio oponente mudar nada para ele', () => {
  const e = cena({ campo: [[0, 'Detection Tower'], [0, 'Mountain'], [1, 'Slippery Bogle']] }); const bogle = objN(e, 1, 'Slippery Bogle');
  ok(!M.alcancavel(e, bogle, 0), 'antes não'); e.perg = null; M.avancar(e); ativa(e, 'Detection Tower', 0); resolveTudo(e, () => -1);
  ok(M.alcancavel(e, bogle, 0), 'depois sim');
});

// Breaching Dragonstorm — "When this enchantment enters, exile cards from the top of your library until you exile a nonland card. You may cast that
// card without paying its mana cost if its mana value is 8 or less. If you don't, put that card into your hand."
prova('Breaching Dragonstorm', 'acha o Darksteel Monolith (vm 8) e recusa conjurar: vai à mão; o terreno de cima fica exilado', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, 'Breaching Dragonstorm']] }); e.pend = []; e.jogs[0].zonas.grimorio.length = 0;
  for (const n of ['Island', 'Darksteel Monolith', 'Forest']) e.por(0, n, { zona: 'grimorio' }); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Breaching Dragonstorm'); resolveCom(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'mao') : -1);
  ok(naZona(e, 0, 'mao').includes('Darksteel Monolith') && !noCampo(e, 0).includes('Darksteel Monolith'), 'na mão');
  ok(naZona(e, 0, 'exilio').includes('Forest'), 'Forest exilada'); igual(naZona(e, 0, 'grimorio'), ['Island']);
});
