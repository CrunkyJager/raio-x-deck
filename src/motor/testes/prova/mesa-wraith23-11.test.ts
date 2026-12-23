// src/motor/testes/prova/mesa-wraith23-11.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-spirit23-24.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// ---------- família: efeito temporário do controlador do objeto alvo (efeitoTemporario quem 'controladorDoAlvo', fx/temporario.ts) ----------
// Render Silent: "Counter target spell. Its controller can't cast spells this turn."
const RS = 'Render Silent';
prova(RS, 'anula o Brainstorm e o oponente não pode conjurar mais neste turno (eu posso)', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, RS]] }); oponenteConjura(e, 'Brainstorm');
  ok(!M.naoConjura(e, 1), 'antes: pode'); conjura(e, RS);
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulado'); ok(M.naoConjura(e, 1), 'o controlador não conjura'); ok(!M.naoConjura(e, 0), 'eu conjuro');
});
prova(RS, 'controle: no turno seguinte o oponente volta a poder conjurar', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, RS]] }); oponenteConjura(e, 'Brainstorm'); conjura(e, RS);
  const t = e.turno.n; M.avancar(e, (x: any) => x.turno.n > t); ok(!M.naoConjura(e, 1), 'passou o turno');
});
prova('regra 611.2a', "efeitoTemporario quem 'controladorDoAlvo': vale para o controlador do alvo 0; sem objeto alvo, ninguém", () => {
  const ef = { op: 'efeitoTemporario', quem: 'controladorDoAlvo', dura: 'fimDoTurno', est: [{ modo: 'naoPodeConjurar', afeta: 'voce' }] } as any;
  ok(M.fxSuportado([ef]), 'aceito'); ok(!M.fxSuportado([{ ...ef, quem: 'controladorDoAlvo', em: { alvo: 0 } }]), 'com em: não');
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); M.avancar(e); const B = objN(e, 1, 'Grizzly Bears');
  const lki = { alvos: [[{ ...B }]] }, ctx = { voce: 0, este: -1, alvos: [[{ o: B.id }]], ilegal: {}, lki } as any;
  M.executar(e, ef, ctx, () => ({ a: 'nao' })); ok(M.naoConjura(e, 1), 'o dono do Urso'); ok(!M.naoConjura(e, 0), 'eu não');
  const e2 = cena(); M.avancar(e2); M.executar(e2, ef, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, () => ({ a: 'nao' })); ok(!M.naoConjura(e2, 0) && !M.naoConjura(e2, 1), 'ninguém');
  igual(noCampo(e, 1), ['Grizzly Bears']);
});
