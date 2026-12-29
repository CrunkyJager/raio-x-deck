// src/motor/testes/prova/mesa-wraith29-9.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" (e reprovadas do lote 133) consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, podeConjurar, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes', RL = 'Ral, Storm Conduit', JB = 'The Theorist, Jace Beleren';

// ── família: mana de cores diferentes (combinar: "diferentes") ──
// Firemind Vessel: entra virado; {T}: duas manas de cores diferentes.
prova('Firemind Vessel', 'entra virado; {T}: duas manas de cores diferentes — Vessel + 2 Wastes paga Ral ({2}{U}{R}) mas não The Theorist ({2}{U}{U})', () => {
  const e = cena({ campo: [[0, 'Firemind Vessel'], ...terrenos(2, 0, WA)], mao: [[0, RL], A] }); ok(podeConjurar(e, RL), 'U+R');
  const g = cena({ campo: [[0, 'Firemind Vessel'], ...terrenos(2, 0, WA)], mao: [[0, JB], A] }); ok(!podeConjurar(g, JB), 'UU não');
  const h = cena({ campo: terrenos(4, 0, WA), mao: [[0, 'Firemind Vessel'], A] }); M.avancar(h); respE(h, (o: any) => o.a === 'conjurar' && h.objs[o.id].n === 'Firemind Vessel'); resolveTudo(h);
  ok(objN(h, 0, 'Firemind Vessel').virada, 'entra virado');
});
// controle da família: Great Hall of the Citadel é "any combination of colors" (Oracle) — segue combinar: true e paga {U}{U} de lendária
prova('Great Hall of the Citadel', 'controle: "two mana in any combination of colors" (não "different"): Hall + 3 Wastes paga The Theorist ({2}{U}{U}, lendário)', () => {
  const g = cena({ campo: [[0, 'Great Hall of the Citadel'], ...terrenos(3, 0, WA)], mao: [[0, JB], A] }); ok(podeConjurar(g, JB), 'UU de qualquer combinação');
});
