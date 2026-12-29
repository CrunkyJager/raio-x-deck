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
