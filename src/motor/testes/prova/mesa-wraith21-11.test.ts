// src/motor/testes/prova/mesa-wraith21-11.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, ate, atacaCom, fecha, andaAte, resolveTudo, noCampo } from './ajuda';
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

// ── família "Equipamento que se transforma em criatura" (desanexar + transformar; gatilho perdeJogo de qualquer jogador) ──
const EB = 'Elbrus, the Binding Blade', WU = 'Withengar Unbound', URSO = 'Grizzly Bears';
const elbrus = () => {
  const e = cena({ campo: [[0, EB], [0, URSO]], jogs: 3 }); e.pend = [];
  const b = objN(e, 0, EB), u = objN(e, 0, URSO); b.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  ok(M.poder(e, u) === 3, 'equipada: +1/+0');
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); resolveTudo(e);
  return { e, b: e.objs[b.id], u };
};
prova(EB, 'a equipada dá dano de combate a um jogador: desanexa Elbrus e depois transforma (Withengar 13/13 solto no campo)', () => {
  const { e, b, u } = elbrus();
  igual([b.zona, b.n === WU || M.dadoDe(e, b).n === WU, !!b.anexo, M.temTipo(e, b, 'Creature'), M.poder(e, b), M.poder(e, u)], ['campo', true, false, true, 13, 2]);
});
prova(EB, 'Withengar: sempre que um jogador perde o jogo, põe 13 marcadores +1/+1 nele', () => {
  const { e, b } = elbrus(); e.jogs[2].vida = 0; M.avancar(e); resolveTudo(e); ok(e.jogs[2].saiu, 'o 2 perdeu');
  igual([b.marc['+1/+1'] || 0, M.poder(e, b)], [13, 26]); ok(noCampo(e, 0).length === 2);
});
prova(EB, 'controle: sem dano a jogador, segue equipamento preso e não transforma', () => {
  const e = cena({ campo: [[0, EB], [0, URSO]] }); const b = objN(e, 0, EB), u = objN(e, 0, URSO); b.anexo = { id: u.id, ts: u.ts };
  M.avancar(e); igual([M.temTipo(e, b, 'Creature'), !!b.anexo], [false, true]);
});
