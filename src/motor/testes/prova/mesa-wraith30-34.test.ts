// src/motor/testes/prova/mesa-wraith30-34.test.ts — WRAITHSEER nuvem 30/12: reprovadas viradas (consertos pela causa). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, mais1, andaAte, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ── família: convergir em permanente (207.2c: a mana gasta para conjurá-la segue na permanente que a mágica vira) ──
const CC = 'Crystalline Crawler';
prova('Regra: convergir em permanente', 'a permanente que resolve guarda as cores gastas; posta no campo sem conjurar conta 0', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 2, 'W e U: duas cores (incolor não conta)');
  const s = cena({ mao: [[0, CC]] }); const o = s.jogs[0].zonas.mao.map((i: number) => s.objs[i]).find((x: any) => x.n === CC);
  o.coresPagas = 3; M.mover(s, o.id, 'campo');
  igual(mais1(objN(s, 0, CC)), 0, 'não conjurada: nenhuma mana foi gasta (resto antigo não vale)');
});
prova('Crystalline Crawler', 'Converge — This creature enters with a +1/+1 counter on it for each color of mana spent to cast it (W, U, B, R: quatro)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 4);
});

