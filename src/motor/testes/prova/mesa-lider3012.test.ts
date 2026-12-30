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

// ── Drowner of Truth ──
const DT = 'Drowner of Truth';
const spawns = (e: any) => e.campo.filter((id: number) => (e.objs[id].sub || []).includes('Spawn') || (M.dadoDe(e, e.objs[id]).sub || []).includes('Spawn')).length;
prova(DT, 'When you cast this spell, if {C} was spent to cast it, create two 0/1 Eldrazi Spawn (pago com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Island'], [0, 'Island']], mao: [[0, DT]] }); conjura(e, DT);
  igual(spawns(e), 2);
});
prova(DT, 'controle: paga tudo com Forest/Island (sem {C}) → nenhuma ficha; a criatura 7/6 entra', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Island'], [0, 'Island']], mao: [[0, DT]] }); conjura(e, DT);
  igual(spawns(e), 0); ok(e.campo.some((id: number) => e.objs[id].n === DT), 'no campo');
});

// ── Chocobo Camp ──
const CB = 'Chocobo Camp';
prova(CB, '{T}: Add {G}. When you next cast a Bird creature spell this turn, it enters with an additional +1/+1 counter (Birds of Paradise pago com a Camp)', () => {
  const e = cena({ campo: [[0, CB]], mao: [[0, 'Birds of Paradise']] }); conjura(e, 'Birds of Paradise');
  igual(mais1(objN(e, 0, 'Birds of Paradise')), 1);
});
prova(CB, 'só a PRÓXIMA mágica de Pássaro: dois Birds of Paradise no mesmo turno, pagos com a Camp e um Forest → só o primeiro ganha', () => {
  const e = cena({ campo: [[0, CB], [0, 'Forest']], mao: [[0, 'Birds of Paradise'], [0, 'Birds of Paradise']] }); conjura(e, 'Birds of Paradise'); conjura(e, 'Birds of Paradise');
  const bs = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Birds of Paradise');
  igual(bs.length, 2); igual(bs.map((o: any) => mais1(o)).sort(), [0, 1]);
});
prova(CB, 'controle: Grizzly Bears (não é Pássaro) entra sem marcador; Birds pago com Forest (a Camp não virou) entra sem marcador', () => {
  const e = cena({ campo: [[0, CB], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); conjura(e, 'Grizzly Bears');
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 0);
  const f = cena({ campo: [[0, 'Forest'], [0, CB, { virada: true }]], mao: [[0, 'Birds of Paradise']] }); conjura(f, 'Birds of Paradise');
  igual(mais1(objN(f, 0, 'Birds of Paradise')), 0, 'sem a mana da Camp');
});
