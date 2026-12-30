// src/motor/testes/prova/mesa-wraith30-36.test.ts — WRAITHSEER nuvem 30/12: reprovadas viradas (consertos pela causa). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const transforma = (e: any, o: any) => { M.executar(e, { op: 'transformar', em: 'este' } as any, { voce: o.ctrl, alvos: [], ilegal: {}, lki: {}, este: o.id } as any, () => ({ a: 'nao' })); M.porGatilhos(e); if (!e.perg) M.avancar(e); resolveTudo(e); };
const cem = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'cemiterio' }); };

// ── família: gatilho "quando transforma em [face]" (712.6d: dispara com o gatilho da face nova) + vínculo "a criatura posta no campo por esta" ──
const HL = 'Havengul Laboratory';
prova('Regra: gatilho ao transformar', 'dispara só na face que tem o gatilho (a nova); transformar de volta não dispara de novo', () => {
  const e = cena({ campo: [[0, HL]] }); cem(e, 0, 'Grizzly Bears', 'Hill Giant'); const L = objN(e, 0, HL);
  transforma(e, L); igual(L.face, 0, 'Havengul Mystery'); igual(noCampo(e, 0).filter((n: string) => n === 'Grizzly Bears' || n === 'Hill Giant').length, 1, 'uma criatura voltou');
  transforma(e, L); igual(L.face ?? null, null, 'de volta ao Laboratory'); igual(noCampo(e, 0).filter((n: string) => n === 'Grizzly Bears' || n === 'Hill Giant').length, 1, 'sem novo retorno');
});
prova(HL, 'Havengul Mystery: ao transformar, volta criatura alvo do seu cemitério; quando ela sai do campo, transforma de volta', () => {
  const e = cena({ campo: [[0, HL], [1, 'Hill Giant']] }); cem(e, 0, 'Grizzly Bears'); cem(e, 1, 'Colossal Dreadmaw'); const L = objN(e, 0, HL);
  transforma(e, L); ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Urso do meu cemitério voltou'); ok(naZona(e, 1, 'cemiterio').includes('Colossal Dreadmaw'), 'o do oponente não é alvo');
  ok(M.temTipo(e, L, 'Land') && L.face === 0, 'é Havengul Mystery');
  M.mover(e, objN(e, 1, 'Hill Giant').id, 'cemiterio'); M.porGatilhos(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(L.face, 0, 'outra criatura saindo não transforma');
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); M.porGatilhos(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(L.face ?? null, null, 'a criatura trazida saiu: transforma de volta');
});
