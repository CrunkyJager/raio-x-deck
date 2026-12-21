// src/motor/testes/prova/mesa-wraith21-11.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "mana restrita que também paga habilidade" (so.ouHabilidade: já existia; a falta estava desatualizada) ──
const reservaPara = (fonte: string, para: string, hab: boolean) => {
  const e = cena({ campo: [[0, fonte], [0, 'Mind Stone'], [0, 'Scourge of Valkas']], mao: [[0, 'Ornithopter'], [0, 'Lightning Bolt']] }); e.pend = [];
  const f = objN(e, 0, fonte), fx = M.carta(fonte).atv.find((x: any) => x.deMana && x.fx[0].so).fx[0];
  M.executar(e, fx, { voce: 0, este: f.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const o = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n === para) || e.por(0, para, { zona: 'mao' });
  return M.somaMana(M.reservaCom(e, 0, hab ? { ...o, hab: { fonte: o.id } } : o));
};
for (const n of ['Cargo Ship', 'Fabrication Foundry']) {
  prova(n, 'a mana restrita paga mágica de artefato e habilidade de artefato; não paga habilidade de criatura nem instantânea', () => {
    igual([reservaPara(n, 'Mind Stone', true), reservaPara(n, 'Scourge of Valkas', true), reservaPara(n, 'Ornithopter', false), reservaPara(n, 'Lightning Bolt', false)], [1, 0, 1, 0]);
  });
}
