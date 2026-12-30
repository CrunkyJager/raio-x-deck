// src/motor/testes/prova/mesa-reprova99.test.ts — EXARCH nuvem 30/12: ângulos que faltavam (Ether, Unscythe). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, objN, conj, resolveTudo, mana } from './ajuda';
const LB = 'Lightning Bolt';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : p.tipo === 'talvez' ? 0 : -1;

prova('Ether', 'uma mágica que não é instantânea nem feitiço (criatura) conjurada depois não gasta o atrasado: a Bolt seguinte ainda é copiada', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, LB]] }); const v = e.jogs[1].vida;
  mana(e, 'Ether'); conj(e, 'Grizzly Bears'); resolveTudo(e, sim);
  conj(e, LB); resolveTudo(e, alvoJ(1)); igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia');
});
const UK = 'Unscythe, Killer of Kings';
prova(UK, '"you may exile": recusando, o card fica no cemitério e não vem Zumbi', () => {
  const e: any = cena({ campo: [[0, UK], [0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Forest'], [1, 'Hill Giant']], mao: [[0, 'Ancient Animus']] });
  objN(e, 0, UK).anexo = { id: objN(e, 0, 'Grizzly Bears').id, ts: objN(e, 0, 'Grizzly Bears').ts }; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); conj(e, 'Ancient Animus'); let k = 0;
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ['Grizzly Bears', 'Hill Giant'][Math.min(k++, 1)]) : p.tipo === 'talvez' ? 1 : -1);
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Gigante morreu e ficou no cemitério');
  igual(e.campo.filter((i: number) => e.objs[i].ficha).length, 0, 'sem Zumbi');
});
