// src/motor/testes/prova/mesa-wraith21-9.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, ativa, resolveTudo, objN, respE, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const jaces = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.n === 'Jace').map((o: any) => o.marc.loyalty || 0);

// ── família "fortalecer [tipo] N" (op fortalecer: ficha planeswalker do tipo, criada com lealdade 0 se não houver) ──
const WP = 'Way of the Pyromancer';
prova(WP, 'ao entrar: fortalecer Jace 2 cria a ficha Jace com 2 de lealdade; a estática dá a ela +1: {R}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain')], mao: [[0, WP]] }); conjura(e, WP);
  igual(jaces(e), [2], 'uma ficha Jace com 2');
  const j = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Jace');
  igual([!!j.ficha, M.temTipo(e, j, 'Planeswalker'), (M.dadoDe(e, j).super || []).includes('Legendary')], [true, true, true]);
});
prova("Theorist's Sanctum", '{2}{U}, {T}: fortalecer Jace 2 — com ficha Jace, só marca a que já existe', () => {
  const e = cena({ campo: [[0, "Theorist's Sanctum"], ...terrenos(3, 0, 'Island')] }); e.perg = null;
  M.executar(e, { op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 1 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ativa(e, "Theorist's Sanctum", 0); resolveTudo(e); igual(jaces(e), [3], 'mesma ficha, 1 + 2');
});
prova('Jace, Reality Sculptor', '+1: fortalecer Jace X, X = suas Ilhas (a carta Jace não conta: só ficha)', () => {
  const e = cena({ campo: [[0, 'Jace, Reality Sculptor'], ...terrenos(3, 0, 'Island'), [0, 'Forest']] }); e.perg = null;
  ativa(e, 'Jace, Reality Sculptor', 0); resolveTudo(e); igual(jaces(e), [3]);
  igual(objN(e, 0, 'Jace, Reality Sculptor').marc.loyalty, 6, 'o próprio só ganha o +1');
});
prova('regra: fortalecer (forma do amassar 701.47)', 'sem ficha do tipo, cria com lealdade 0 e não morre (marcadores antes de 704.5i); carta planeswalker do tipo não serve', () => {
  const e = cena({ campo: [[0, 'Jace, Reality Sculptor']] }); e.perg = null;
  ok(M.fxSuportado([{ op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 2 }]), 'aceito');
  M.executar(e, { op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 0 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual(jaces(e), [0], 'criou com 0'); M.avancar(e); igual(jaces(e), [], 'com 0 sai pelas ações de estado');
});

