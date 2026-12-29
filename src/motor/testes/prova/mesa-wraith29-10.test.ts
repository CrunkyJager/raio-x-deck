// src/motor/testes/prova/mesa-wraith29-10.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA (ramo wraith29-10).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, terrenos, naZona, noCampo, objN, conj, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', A: any = [0, 'Ornithopter'];
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };

// ── família "busca com destino à escolha" (buscar paraOu): "put it into your hand or graveyard" ──
// Dina's Guidance {1}{B}{G} Instant: "Search your library for a creature card, reveal it, put it into your hand or graveyard, then shuffle."
const DG = "Dina's Guidance";
const cenaDG = () => { const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, DG], A] }); for (const n of [SA, 'Lightning Bolt', HG]) e.por(0, n, { zona: 'grimorio' }); return e; };
const busca = (e: any, n: string, destino?: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === n) : p.tipo === 'destinoOu' && destino ? p.ops.findIndex((o: any) => o.a === destino) : -1;
prova("Dina's Guidance", 'a criatura achada vai ao CEMITÉRIO se eu escolher; o grimório perde só ela', () => {
  const e = cenaDG(); const g0 = e.jogs[0].zonas.grimorio.length; joga(e, DG, busca(e, HG, 'cemiterio'));
  ok(naZona(e, 0, 'cemiterio').includes(HG) && !naZona(e, 0, 'mao').includes(HG), 'Hill Giant no cemitério'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'uma a menos no grimório');
});
prova("Dina's Guidance", 'controle: escolhendo a mão (ou sem escolher) a criatura vai para a MÃO; Lightning Bolt nunca é oferecido', () => {
  const e = cenaDG(); let ofertas: string[] = []; joga(e, DG, (p: any) => { if (p.tipo === 'buscar') ofertas = p.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n); return busca(e, SA, 'mao')(p); });
  ok(naZona(e, 0, 'mao').includes(SA), 'Serra Angel na mão'); ok(!ofertas.includes('Lightning Bolt') && ofertas.includes(HG), 'só criaturas: ' + ofertas);
  const f = cenaDG(); joga(f, DG, busca(f, SA)); ok(naZona(f, 0, 'mao').includes(SA), 'padrão: mão');
});

// ── família "um alvo para cada jogador" (alvos porJogador com max = teto POR jogador) ──
// Demonic Junker: "When this Vehicle enters, for each player, destroy up to one target creature that player controls. If a creature you controlled was destroyed this way, put two +1/+1 counters on this Vehicle."
const DJ = 'Demonic Junker';
const cenaDJ = (campo: any[]) => cena({ campo: [...terrenos(7, 0, 'Swamp'), ...campo], mao: [[0, DJ], A] });
const alvos = (e: any, nomes: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Demonic Junker', 'ao entrar destrói uma criatura de CADA jogador (a minha Hill Giant e a Serra Angel do oponente): dois marcadores +1/+1; os Ursos ficam', () => {
  const e = cenaDJ([[0, GB], [0, HG], [1, SA], [1, GB]]); joga(e, DJ, alvos(e, [HG, SA]));
  ok(naZona(e, 0, 'cemiterio').includes(HG) && naZona(e, 1, 'cemiterio').includes(SA), 'as duas destruídas'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(GB), 'uma por jogador');
  igual(mais1(objN(e, 0, DJ)), 2, 'minha foi destruída: +2');
});
prova('Demonic Junker', 'controle: nunca duas criaturas do mesmo jogador (pedindo as duas do oponente só uma morre); destruindo só a do oponente, sem marcadores', () => {
  const e = cenaDJ([[1, SA], [1, HG]]); joga(e, DJ, alvos(e, [SA, HG]));
  igual(naZona(e, 1, 'cemiterio').filter((n: string) => n === SA || n === HG).length, 1, 'só uma do oponente'); igual(mais1(objN(e, 0, DJ)), 0, 'nenhuma minha: sem marcadores');
});

// ── família "cópia enquanto anexado, da exilada por este" (anexadaCopia + exilar dura enquantoNoCampo, 607.2a / 707.2) ──
// Assimilation Aegis {1}{W}{U} Equipment: "When this Equipment enters, exile up to one target creature until this Equipment leaves the battlefield.
// Whenever this Equipment becomes attached to a creature, for as long as this Equipment remains attached to it, that creature becomes a copy of a creature card exiled with this Equipment. Equip {2}"
const AA = 'Assimilation Aegis';
const cenaAA = () => cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Island'), [0, GB], [1, SA]], mao: [[0, AA], A] });
const alvoAA = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const equipa = (e: any, em: string) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === AA); M.responder(e, k); resolveTudo(e, alvoAA(e, em)); };
prova('Assimilation Aegis', 'exila a Serra Angel do oponente; equipada no meu Urso, ele vira cópia dela (4/4, voar, nome Serra Angel); a Aegis saindo, a Serra Angel volta ao oponente e o Urso volta a ser Urso', () => {
  const e = cenaAA(); joga(e, AA, alvoAA(e, SA)); ok(naZona(e, 1, 'exilio').includes(SA), 'Serra Angel exilada');
  const urso = objN(e, 0, GB); equipa(e, GB); const d = M.dadoDe(e, urso);
  igual(d.n, SA, 'nome copiado'); igual([M.poder(e, urso), M.resistencia(e, urso)], [4, 4], '4/4'); ok(M.temKw(e, urso, 'voar'), 'voar');
  M.mover(e, objN(e, 0, AA).id, 'cemiterio'); resolveTudo(e);
  ok(noCampo(e, 1).includes(SA), 'Serra Angel voltou ao oponente'); const u2 = e.objs[urso.id]; igual(M.dadoDe(e, u2).n, GB, 'Urso de novo'); igual([M.poder(e, u2), M.resistencia(e, u2)], [2, 2]);
});
prova('Assimilation Aegis', 'controle: sem exilar nada, a equipada continua ela mesma (2/2 Urso)', () => {
  const e = cenaAA(); joga(e, AA, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); ok(noCampo(e, 1).includes(SA), 'nada exilado');
  const urso = objN(e, 0, GB); equipa(e, GB); igual(M.dadoDe(e, urso).n, GB); igual([M.poder(e, urso), M.resistencia(e, urso)], [2, 2]);
});

// ── família "mana que muda o destino da mágica" (aoGastar semPilha + op exilarAoResolver, 614.1a/607.2a) ──
// Forger's Foundry {2}{U}: "{T}: Add {U}. When you spend this mana to cast an instant or sorcery spell with mana value 3 or less, you may exile that spell
// instead of putting it into its owner's graveyard as it resolves. {3}{U}{U}, {T}: You may cast any number of spells from among cards exiled with this artifact
// without paying their mana costs. Activate only as a sorcery."
const FF = "Forger's Foundry";
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const cenaFF = (mao: any[]) => cena({ campo: [[0, FF], ...terrenos(5, 0, 'Island')], mao: [...mao, A] });
const comFF = (e: any, n: string, f: (p: any) => number) => { e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === FF)); conj(e, n); resolveTudo(e, f); };
prova("Forger's Foundry", 'Opt pago com a mana dela: ao resolver posso exilá-la em vez do cemitério; depois {3}{U}{U},{T} conjura de graça a exilada por ela', () => {
  const e = cenaFF([[0, 'Opt']]); comFF(e, 'Opt', sim); ok(naZona(e, 0, 'exilio').includes('Opt') && !naZona(e, 0, 'cemiterio').includes('Opt'), 'Opt no exílio');
  objN(e, 0, FF).virada = false; const m0 = e.jogs[0].zonas.mao.length; e.perg = null; M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === FF && (o as any).k === 1)); resolveTudo(e, sim);
  ok(naZona(e, 0, 'cemiterio').includes('Opt'), 'Opt conjurado de novo (agora ao cemitério): ' + naZona(e, 0, 'exilio')); ok(e.jogs[0].zonas.mao.length >= m0, 'comprou');
});
prova("Forger's Foundry", 'controle: recusando, o Opt vai ao cemitério; com a Foundry virada (Opt pago só com Ilhas) nem pergunta e vai ao cemitério', () => {
  const e = cenaFF([[0, 'Opt']]); comFF(e, 'Opt', nao); ok(naZona(e, 0, 'cemiterio').includes('Opt'), 'recusei: cemitério');
  const f = cenaFF([[0, 'Opt']]); objN(f, 0, FF).virada = true; let perguntou = false; f.perg = null; M.avancar(f); conj(f, 'Opt');
  resolveTudo(f, (p: any) => { if (p.tipo === 'talvez' && p.ctx?.op === 'exilarAoResolver') perguntou = true; return sim(p); });
  ok(!perguntou && naZona(f, 0, 'cemiterio').includes('Opt'), 'sem a mana dela: cemitério, sem pergunta');
});
