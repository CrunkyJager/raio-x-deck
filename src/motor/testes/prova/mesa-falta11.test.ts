// src/motor/testes/prova/mesa-falta11.test.ts — 18/12: prevenir os próximos N de dano no alvo (Eiganjo Castle), o oponente escolhe e
// devolve um permanente antes de embaralhar (Teferi, Temporal Pilgrim) e uma mágica de cada tipo (Aminatou's Augury). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, resolveTudo, terrenos, objN, podeConjurar, passarAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const EC = 'Eiganjo Castle', TP = 'Teferi, Temporal Pilgrim', AA = "Aminatou's Augury";
const ISA = 'Isamaru, Hound of Konda', KZ = 'Kozilek, Butcher of Truth', URSO = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';

const alvo = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === n) : -1;
const previne = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === EC);
const protege = (e: any, n: string) => { M.avancar(e); const k = previne(e); ok(k >= 0, 'oferece a habilidade'); M.responder(e, k); resolveTudo(e, alvo(e, n)); };
prova(EC, 'previne 2 do raio na lendária: a 10/10 fica com 1 de dano e o próximo raio passa inteiro', () => {
  const e = cena({ campo: [[0, EC], [0, 'Plains'], ...terrenos(2), [0, KZ]], mao: [[0, LB], [0, LB]] }); protege(e, KZ);
  igual([objN(e, 0, EC).virada, objN(e, 0, 'Plains').virada], [true, true], 'pagou {W} e virou');
  conj(e, LB); resolveTudo(e, alvo(e, KZ)); igual(objN(e, 0, KZ).dano, 1);
  conj(e, LB); resolveTudo(e, alvo(e, KZ)); igual(objN(e, 0, KZ).dano, 4, 'escudo gasto');
});
prova(EC, 'o escudo é de pontos: 1 de uma fonte e 1 de outra; só na criatura alvo', () => {
  const e = cena({ campo: [[0, EC], [0, 'Plains'], [0, ISA], [0, KZ], [1, HG]] }); protege(e, ISA);
  const f = objN(e, 1, HG), d = (n: string, q: number) => M.substDano(e, q, { fonte: f, o: objN(e, 0, n) });
  igual([d(KZ, 3), d(ISA, 1), d(ISA, 1), d(ISA, 1)], [3, 0, 0, 1]); igual(M.substDano(e, 2, { fonte: f, jog: 0 }), 2, 'jogador não');
});
prova(EC, 'só mira criatura lendária: com um Grizzly Bears apenas, não dá para ativar', () => {
  const e = cena({ campo: [[0, EC], [0, 'Plains'], [0, URSO]] }); M.avancar(e); igual(previne(e), -1);
});
prova(EC, 'vale só neste turno', () => {
  const e = cena({ campo: [[0, EC], [0, 'Plains'], [0, KZ], [1, HG]] }); protege(e, KZ); const n = e.turno.n;
  for (let g = 0; e.turno.n === n && g < 200; g++) passarAte(e, e.turno.passo === 'manutencao' ? 'compra' : 'manutencao');
  igual(M.substDano(e, 3, { fonte: objN(e, 1, HG), o: objN(e, 0, KZ) }), 3);
});

const ultima = (outros: any[], escolha: string) => {
  const e = cena({ campo: [[0, TP], [0, URSO], ...outros] }); objN(e, 0, TP).marc.loyalty = 12; M.avancar(e); const quem: number[] = [], ops: string[] = [];
  const t = objN(e, 0, TP), k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === t.id && M.atvDe(e, t)[o.k ?? o.i]?.lealdade === -12);
  ok(k >= 0, 'oferece o −12: ' + JSON.stringify(e.perg.ops)); const g = e.jogs[1].zonas.grimorio.length; M.responder(e, k);
  resolveTudo(e, (p: any) => {
    const i = p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === escolha); if (i >= 0) { quem.push(p.j); ops.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n)); } return i;
  });
  return { e, quem, ops, entrou: e.jogs[1].zonas.grimorio.length - g };
};
prova(TP, '−12: o oponente escolhe um permanente dele e devolve à mão; os outros não-terrenos vão para o grimório', () => {
  const { e, quem, ops, entrou } = ultima([[1, HG], [1, URSO], [1, 'Sol Ring'], [1, 'Forest']], HG);
  igual(quem, [1], 'quem escolhe é o oponente'); ok(ops.includes('Forest'), 'terreno também pode');
  igual([e.jogs[1].zonas.mao.filter((id: number) => e.objs[id].n === HG).length, noCampo(e, 1), entrou], [1, ['Forest'], 2]);
  ok(noCampo(e, 0).includes(URSO), 'o seu fica');
});
prova(TP, '−12: se ele devolve um terreno, todos os não-terrenos são embaralhados', () => {
  const { e, entrou } = ultima([[1, HG], [1, URSO], [1, 'Forest'], [1, 'Forest']], 'Forest');
  igual([noCampo(e, 1), entrou, naZona(e, 1, 'mao').includes('Forest')], [['Forest'], 2, true]);
});

/** Augury resolvido com estas cartas no topo do grimório */
const augurio = (topo: string[]) => {
  const e = cena({ campo: terrenos(8, 0, 'Island'), mao: [[0, AA]] }); for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  M.avancar(e); conj(e, AA); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => ['Forest'].includes(e.objs[o.id ?? o.o]?.n) || o.a === 'sim' || o.v === true)); return e;
};
const pode = (e: any, ns: string[]) => ns.map(n => podeConjurar(e, n));
const joga = (e: any, n: string) => { conj(e, n); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.jog === 1)); };
prova(AA, 'põe um terreno no campo e conjura de graça uma criatura e uma instantânea, mas não a segunda criatura', () => {
  const e = augurio(['Forest', URSO, HG, LB, 'Shock', 'Divination', 'Sol Ring', 'Mountain']);
  ok(noCampo(e, 0).includes('Forest'), 'terreno'); igual(pode(e, [URSO, HG, LB, 'Shock', 'Sol Ring']), [true, true, true, true, true]);
  joga(e, URSO); igual(pode(e, [HG, LB, 'Shock', 'Sol Ring']), [false, true, true, true]);
  joga(e, LB); igual([e.jogs[1].vida, ...pode(e, ['Shock', 'Sol Ring', 'Divination'])], [37, false, true, true]);
});
prova(AA, 'criatura artefato usa um tipo só: ainda sai uma criatura OU um artefato, não os dois', () => {
  const topo = ['Ornithopter', URSO, 'Sol Ring', 'Island', 'Island', 'Island', 'Island', 'Island'];
  const a = augurio(topo); joga(a, 'Ornithopter'); igual(pode(a, [URSO, 'Sol Ring']), [true, true]);
  joga(a, URSO); igual(pode(a, ['Sol Ring']), [false]);
  const b = augurio(topo); joga(b, URSO); joga(b, 'Sol Ring'); igual(pode(b, ['Ornithopter']), [false], 'os dois tipos gastos');
});
