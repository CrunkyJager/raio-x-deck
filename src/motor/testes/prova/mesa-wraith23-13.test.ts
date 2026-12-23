// src/motor/testes/prova/mesa-wraith23-13.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, conj, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-resto.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
};
const talvez = (sn: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sn ? 'sim' : 'nao')) : -1;

// ---------- família: o resto do cavar pode ir ao fundo do grimório (cavar restoOu 'fundo', fx/zonas.ts) ----------
// Lurking Predators: "If it's a creature card, put it onto the battlefield. Otherwise, you may put that card on the bottom of your library."
const LP = 'Lurking Predators';
const espreita = (topo: string, sn: boolean) => {
  const e = cena({ campo: [[0, LP]] }); for (let i = 0; i < 3; i++) e.por(0, 'Forest', { zona: 'grimorio' }); const t = e.por(0, topo, { zona: 'grimorio' }).id;
  oponenteConjura(e, 'Brainstorm'); M.avancar(e); resolveTudo(e, talvez(sn)); return { e, t };
};
prova(LP, 'carta que não é criatura: se quiser, vai para o fundo do grimório', () => {
  const { e, t } = espreita(LB, true); const g = e.jogs[0].zonas.grimorio; igual(e.objs[t].zona, 'grimorio', 'no grimório'); igual(g[0], t, 'no fundo');
});
prova(LP, 'controle: se não quiser, fica no topo; criatura entra sem perguntar', () => {
  const a = espreita(LB, false); const g = a.e.jogs[0].zonas.grimorio; igual(g[g.length - 1], a.t, 'no topo');
  const b = espreita(HG, true); ok(noCampo(b.e, 0).includes(HG), 'o Gigante entrou');
});
prova('regra 401.4', "cavar restoOu 'fundo': só com resto grimório (topo)", () => {
  const s = { op: 'cavar', olha: 1, pega: 1, para: 'campo', resto: 'grimorio', restoOu: 'fundo' } as any;
  ok(M.fxSuportado([s]), 'aceita'); ok(!M.fxSuportado([{ ...s, resto: 'cemiterio' }]), 'resto cemitério não'); ok(!M.fxSuportado([{ ...s, fundo: true }]), 'já ao fundo não');
});
