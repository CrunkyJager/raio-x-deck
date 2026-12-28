// src/motor/testes/prova/mesa-farseer28.test.ts — FARSEER 28/12: faltas da fila-falta.txt consertadas no motor. Esperado: Oracle.
import { prova, cena as cenaBase, M, igual, ok, noCampo, objN, respE, resolveTudo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const custoDe = (e: any, n: string) => { const c = M.custoComImposto(e, e.objs[e.por(0, n, { zona: 'mao' }).id]); return [c.g || 0, (c.p || []).join(',')]; };

// ── Defiler of Vigor ──
const DV = 'Defiler of Vigor';
prova(DV, 'mágica verde de permanente: um {G} pode sair em 2 de vida; instantânea verde e permanente de outra cor ficam cheias', () => {
  const e = cena({ campo: [[0, DV]] });
  igual(custoDe(e, 'Grizzly Bears'), [1, 'G/P'], '{1}{G}: o G pode ser 2 de vida');
  igual(custoDe(e, 'Craterhoof Behemoth'), [5, 'G/P,G,G'], 'só um {G} por Defiler');
  igual(custoDe(e, 'Giant Growth'), [0, 'G'], 'instantânea não é mágica de permanente');
  igual(custoDe(e, 'Serra Angel'), [3, 'W,W'], 'não verde');
});
prova(DV, 'dois Defilers: dois {G}; o do oponente não vale para mim', () => {
  const e = cena({ campo: [[0, DV], [0, DV], [1, DV]] });
  igual(custoDe(e, 'Craterhoof Behemoth'), [5, 'G/P,G/P,G'], 'um por Defiler meu');
});
prova(DV, 'em jogo: com só uma Ilha conjura o Grizzly Bears pagando 2 de vida, e o gatilho dá +1/+1 nas minhas criaturas', () => {
  const e = cena({ campo: [[0, DV], [0, 'Island']], mao: [[0, 'Grizzly Bears']] });
  const v0 = e.jogs[0].vida; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  ok(noCampo(e, 'Grizzly Bears'), 'o urso entrou');
  igual(e.jogs[0].vida, v0 - 2, '2 de vida no lugar do {G}');
  igual((objN(e, 0, DV).marc as any)?.['+1/+1'], 1, '+1/+1 no Defiler');
});
