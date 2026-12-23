// src/motor/testes/prova/mesa-wraith23-7.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const comX = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x) : -1;
const GB = 'Grizzly Bears';
void ativa;

// ── família "dano excedente causado assim" (120.10): o dano devolve o EXCEDENTE em resultado (excedente: resultado) ──
const HP = 'Hell to Pay';
const tesouros = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.n === 'Treasure');
prova(HP, 'X=5 no Urso 2/2: morre e cria 3 Tesouros virados (5 − 2 de letal)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(e, HP, ou(comX(5), alvoN(e, GB, 1)));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso morreu'); const t = tesouros(e); igual(t.length, 3, 'três Tesouros'); ok(t.every((o: any) => o.virada), 'virados');
});
prova(HP, 'controle: X=2 mata o Urso sem excedente (nenhum Tesouro); X=1 deixa 1 de dano', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(e, HP, ou(comX(2), alvoN(e, GB, 1))); ok(naZona(e, 1, 'cemiterio').includes(GB)); igual(tesouros(e).length, 0);
  const n = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(n, HP, ou(comX(1), alvoN(n, GB, 1))); igual(objN(n, 1, GB).dano, 1); igual(tesouros(n).length, 0);
});
prova('regra: excedente com dano já marcado (120.10)', 'Urso 2/2 com 1 de dano: X=3 dá 2 de excedente (letal é só 1)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] }); objN(e, 1, GB).dano = 1;
  conjura(e, HP, ou(comX(3), alvoN(e, GB, 1))); igual(tesouros(e).length, 2);
});
