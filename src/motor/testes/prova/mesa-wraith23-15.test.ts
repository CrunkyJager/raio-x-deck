// src/motor/testes/prova/mesa-wraith23-15.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, respE, resolveTudo, objN, naZona, terrenos, podeConjurar, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ---------- família: desconto de quem mira para qualquer mágica com alvos (reduzCusto aoMirar, pilha/desconto-alvo.ts) ----------
// Killian, Ink Duelist: "Spells you cast that target a creature cost {2} less to cast."
const KI = 'Killian, Ink Duelist';
const urso = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1;
prova(KI, 'Murder ({1}{B}{B}) mirando criatura custa {B}{B}: duas Swamps bastam', () => {
  const e = cena({ campo: [[0, KI], ...terrenos(2, 0, 'Swamp'), [1, GB]], mao: [[0, 'Murder']] });
  ok(podeConjurar(e, 'Murder'), 'conjura com 2'); conjura(e, 'Murder', urso(e));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso morreu'); ok(naZona(e, 0, 'cemiterio').includes('Murder'), 'Murder resolveu');
});
prova(KI, 'controle: sem Killian, duas Swamps não pagam Murder', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, GB]], mao: [[0, 'Murder']] }); ok(!podeConjurar(e, 'Murder'), 'não conjura');
});
prova('regra 601.2f', 'aoMirar na mágica: só se algum alvo escolhido bate; mirando jogador não há desconto; a fonte conta uma vez', () => {
  const e = cena({ campo: [[0, KI], [1, GB], [1, 'Ornithopter']], mao: [[0, 'Sign in Blood']] });
  const s = e.por(0, 'Sign in Blood', { zona: 'mao' }), d = { ...M.dadoDe(e, s), alvos: [{ f: { tipo: ['Creature'], zona: 'campo' } }, { f: { tipo: ['Creature'], zona: 'campo' } }] };
  const b = objN(e, 1, GB), o = objN(e, 1, 'Ornithopter');
  igual(M.descontoAlvo(e, 0, s, M.dadoDe(e, s), { g: 3 }, [[{ jog: 1 }]]).g, 3, 'jogador: sem desconto');
  igual(M.descontoAlvo(e, 0, s, d, { g: 3 }, [[{ o: b.id }], [{ o: o.id }]]).g, 1, 'duas criaturas: {2} só uma vez');
  igual(M.descontoAlvo(e, 0, s, d, { g: 3 }, null).g, 1, 'antes dos alvos: o melhor possível');
});

// ---------- família: desconto da N-ésima mágica do turno (reduzCusto se conta magias do turno, peça que já existia) ----------
// Alisaie Leveilleur: "Dualcast — The second spell you cast each turn costs {2} less to cast."
const AL = 'Alisaie Leveilleur', MS = 'Mind Stone', OR = 'Ornithopter';
prova(AL, 'a segunda mágica do turno custa {2} a menos: Mind Stone de graça depois do Ornithopter', () => {
  const e = cena({ campo: [[0, AL]], mao: [[0, OR], [0, MS], [0, MS]] });
  ok(!podeConjurar(e, MS), 'primeira mágica: preço cheio'); conjura(e, OR);
  ok(podeConjurar(e, MS), 'segunda: {2} a menos'); conjura(e, MS); ok(objN(e, 0, MS), 'Mind Stone no campo');
});
prova(AL, 'controle: a terceira mágica volta ao preço cheio (a pedra só dá {C})', () => {
  const e = cena({ campo: [[0, AL]], mao: [[0, OR], [0, MS], [0, MS]] }); conjura(e, OR); conjura(e, MS);
  ok(!podeConjurar(e, MS), 'terceira: cheio');
});
