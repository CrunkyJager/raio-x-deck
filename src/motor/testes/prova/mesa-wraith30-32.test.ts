// src/motor/testes/prova/mesa-wraith30-32.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas viradas ou consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, podeConjurar } from './ajuda';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;

// ── Ether: a habilidade de mana com gatilho atrasado segue sendo fonte no plano de pagamento ──
prova('Ether', '{T}, exila: {U} paga a Divination ({2}{U}) com duas Montanhas; a próxima instantânea ou feitiço deste turno é copiada (compra 4)', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Divination']] });
  ok(podeConjurar(e, 'Divination'), 'a Ether entra como fonte de {U}');
  const m0 = naZona(e, 0, 'mao').length; conj(e, 'Divination'); resolveTudo(e, sim);
  ok(naZona(e, 0, 'exilio').includes('Ether'), 'Ether exilada ao pagar');
  igual(naZona(e, 0, 'mao').length - m0, 3, 'Divination saiu (−1) e comprou 2 + 2 da cópia');
});
prova('Ether', 'controle: sem a Ether, duas Montanhas não pagam a Divination', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Divination']] }); ok(!podeConjurar(e, 'Divination'));
});
prova('Ether', 'regra (601.2g-i, 603.7): duas Ethers viradas para pagar a mesma Divination criam dois atrasados e os dois copiam (compra 6); um atrasado antigo não dispara duas vezes', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Ether'], [0, 'Mountain']], mao: [[0, 'Divination']] });
  const m0 = naZona(e, 0, 'mao').length; conj(e, 'Divination'); resolveTudo(e, sim);
  igual(naZona(e, 0, 'mao').length - m0, 5, 'Divination (−1) + 2 + 2 + 2');
});
