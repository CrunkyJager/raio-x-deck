// src/motor/testes/prova/mesa-lider3012.test.ts — líder 30/12: Lux Artillery, a parte do sunburst (702.44). Esperado: Oracle.
import { prova, cena, M, ok, igual, respE, resolveTudo, objN, mais1 } from './ajuda';
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const LX = 'Lux Artillery', SO = 'Steel Overseer';

prova(LX, 'Whenever you cast an artifact creature spell, it gains sunburst: Steel Overseer {2} pago com Plains + Island entra com dois +1/+1', () => {
  const e = cena({ campo: [[0, LX], [0, 'Plains'], [0, 'Island']], mao: [[0, SO]] }); conjura(e, SO);
  igual(mais1(objN(e, 0, SO)), 2, 'duas cores gastas');
});
prova(LX, 'sunburst conta cores, não mana: {2} pago com dois Plains = um marcador; com Wastes (incolor) = nenhum', () => {
  const e = cena({ campo: [[0, LX], [0, 'Plains'], [0, 'Plains']], mao: [[0, SO]] }); conjura(e, SO);
  igual(mais1(objN(e, 0, SO)), 1, 'uma cor');
  const w = cena({ campo: [[0, LX], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, SO]] }); conjura(w, SO);
  igual(mais1(objN(w, 0, SO)), 0, 'incolor não é cor');
});
prova(LX, 'só mágica de criatura ARTEFATO: Grizzly Bears (criatura não artefato) entra sem marcador; controle sem a Lux: Overseer sem marcador', () => {
  const e = cena({ campo: [[0, LX], [0, 'Forest'], [0, 'Plains']], mao: [[0, 'Grizzly Bears']] }); conjura(e, 'Grizzly Bears');
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 0, 'Bears não é artefato');
  const c = cena({ campo: [[0, 'Plains'], [0, 'Island']], mao: [[0, SO]] }); conjura(c, SO);
  igual(mais1(objN(c, 0, SO)), 0, 'sem a Lux');
  ok(true);
});
prova(LX, 'duas Lux: cada sunburst funciona à parte (702.44b) → Plains + Island = quatro +1/+1', () => {
  const e = cena({ campo: [[0, LX], [0, LX], [0, 'Plains'], [0, 'Island']], mao: [[0, SO]] }); conjura(e, SO);
  igual(mais1(objN(e, 0, SO)), 4);
});
