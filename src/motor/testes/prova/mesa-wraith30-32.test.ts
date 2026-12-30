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

// ── família "ferida pela anexada neste turno" (filtro feridaPelaAnexadaNoTurno: o.feridaPor com a permanente a que este está anexado) ──
const UK = 'Unscythe, Killer of Kings';
const alvoN = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[Math.min(k++, ns.length - 1)]) : p.tipo === 'talvez' ? 0 : -1; };
const lutaUK = (equipa: boolean) => {
  const e: any = cena({ campo: [[0, UK], [0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Forest'], [1, 'Hill Giant']], mao: [[0, 'Ancient Animus']] });
  if (equipa) { objN(e, 0, UK).anexo = { id: objN(e, 0, 'Grizzly Bears').id, ts: objN(e, 0, 'Grizzly Bears').ts }; e.vCamada = (e.vCamada || 0) + 1; }
  M.avancar(e); conj(e, 'Ancient Animus'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 'Hill Giant')); return e;
};
prova(UK, 'a equipada (urso 5/5) luta e mata o Hill Giant: pode exilar o card e cria um Zumbi 2/2 preto', () => {
  const e = lutaUK(true); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'o Gigante foi exilado do cemitério');
  const z = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0);
  igual(z.length, 1, 'um Zumbi'); igual([M.dadoDe(e, z[0]).sub, M.dadoDe(e, z[0]).cores], [['Zombie'], 'B']);
});
prova(UK, 'regra: a criatura que lutou NÃO equipada fere e mata, mas o gatilho não vê (dano de outra fonte que não a anexada)', () => {
  const e: any = cena({ campo: [[0, UK], [0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Forest'], [1, 'Llanowar Elves']], mao: [[0, 'Ancient Animus']] });
  M.avancar(e); conj(e, 'Ancient Animus'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 'Llanowar Elves'));
  ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'o Elfo morreu e ficou no cemitério');
  igual(e.campo.filter((i: number) => e.objs[i].ficha).length, 0, 'sem Zumbi');
});
