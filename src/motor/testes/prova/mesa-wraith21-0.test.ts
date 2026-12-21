// src/motor/testes/prova/mesa-wraith21-0.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, objN, noCampo, terrenos } from './ajuda';

const terr = (n: number, t: string) => terrenos(n, 0, t) as [number, string][];
const noCampoN = (e: any, j: number) => noCampo(e, j);

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nomeN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
// carta sua de fora do jogo (400.11): fica em zonas.foraDoJogo (no jogo de verdade vem de Deck.foraDoJogo)
const foraDoJogo = (e: any, j: number, n: string) => { const o = e.por(j, n, { zona: 'exilio' }); const ex = e.jogs[j].zonas.exilio;
  ex.splice(ex.indexOf(o.id), 1); e.jogs[j].zonas.foraDoJogo.push(o.id); o.zona = 'foraDoJogo'; return o; };

// ---------- família: fora do jogo (400.11) ----------
prova('Karn, the Great Creator', '−2: põe na mão um artefato seu de fora do jogo', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); foraDoJogo(e, 0, 'Sol Ring');
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, ou(sim, nomeN(e, 'Sol Ring')));
  igual(naZona(e, 0, 'mao'), ['Sol Ring']); igual(naZona(e, 0, 'foraDoJogo'), []);
  igual(objN(e, 0, 'Karn, the Great Creator').marc.loyalty, 3, 'lealdade 5 − 2');
});
prova('Karn, the Great Creator', '−2: ou um artefato seu exilado (controle: o de fora do jogo fica)', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); foraDoJogo(e, 0, 'Sol Ring'); e.por(0, 'Mind Stone', { zona: 'exilio' });
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, ou(sim, nomeN(e, 'Mind Stone')));
  igual(naZona(e, 0, 'mao'), ['Mind Stone']); igual(naZona(e, 0, 'foraDoJogo'), ['Sol Ring']);
});
prova('Karn, the Great Creator', 'controle: carta de fora do jogo não é "qualquer zona" nem do oponente', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); foraDoJogo(e, 1, 'Sol Ring');
  ok(!M.idsDaZona(e, 'qualquer').some((id: number) => e.objs[id].zona === 'foraDoJogo'), 'qualquer sem fora do jogo');
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, ou(sim, nomeN(e, 'Sol Ring')));
  igual(naZona(e, 0, 'mao'), [], 'o Sol Ring é do oponente');
});
prova('Vivien, Arkbow Ranger', '−5: pode pôr na mão uma criatura sua de fora do jogo', () => {
  const e = cena({ campo: [[0, 'Vivien, Arkbow Ranger']] }); foraDoJogo(e, 0, 'Grizzly Bears');
  objN(e, 0, 'Vivien, Arkbow Ranger').marc.loyalty = 5;   // só o −5 é oferecido (sem criatura para o +1 e o −3)
  ativa(e, 'Vivien, Arkbow Ranger', 0); resolveTudo(e, ou(sim, nomeN(e, 'Grizzly Bears')));
  igual(naZona(e, 0, 'mao'), ['Grizzly Bears']);
});
prova('Invasion of Arcavios', 'ao entrar: busca instantânea/feitiço no grimório, cemitério e/ou fora do jogo', () => {
  const e = cena({ mao: [[0, 'Invasion of Arcavios']], campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); foraDoJogo(e, 0, 'Counterspell');
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar'); M.responder(e, k, () => false);
  resolveTudo(e, ou(nomeN(e, 'Counterspell'), sim));
  igual(naZona(e, 0, 'mao'), ['Counterspell']); igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']);
});
