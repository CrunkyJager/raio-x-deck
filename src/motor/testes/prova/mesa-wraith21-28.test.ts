// src/motor/testes/prova/mesa-wraith21-28.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, andaAte, resolveTudo, respE, naZona } from './ajuda';
const inicioCombate = (e: any) => { andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); };

// ── família furtividade (skulk, 702.118b: não pode ser bloqueada por criatura de poder maior) ──
const OL = 'Odric, Lunarch Marshal', GO = 'Gollum, Obsessed Stalker';
prova(GO, 'skulk: o Urso 2/2 não bloqueia o Gollum 1/1; um 1/1 bloqueia', () => {
  const e = cena({ campo: [[0, GO], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const g = objN(e, 0, GO);
  igual([M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), g), M.bloqueiaEste(e, objN(e, 1, 'Llanowar Elves'), g)], [false, true]);
});
prova(OL, 'início do combate: o Gollum tem skulk, então todas as suas criaturas ganham skulk; Odric 3/3 não é bloqueado pelo 4/4', () => {
  const e = cena({ campo: [[0, OL], [0, GO], [1, 'Grizzly Bears'], [1, 'Hill Giant']] });
  e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Hill Giant').forEach((o: any) => { o.marc['+1/+1'] = 1; });
  inicioCombate(e); const o = objN(e, 0, OL);
  ok(M.temKw(e, o, 'furtividade'), 'Odric ganhou skulk');
  igual([M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), o), M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), o)], [false, true]);
});
prova(OL, 'controle: sem criatura com skulk, ninguém ganha skulk', () => {
  const e = cena({ campo: [[0, OL], [0, 'Grizzly Bears']] }); inicioCombate(e);
  ok(!M.temKw(e, objN(e, 0, OL), 'furtividade') && !M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'furtividade'));
});
prova('regra: furtividade (skulk, 702.118b)', 'poder igual bloqueia; poder maior não', () => {
  const e = cena({ campo: [[0, GO], [1, 'Grizzly Bears']] }); const g = objN(e, 0, GO); g.marc['+1/+1'] = 1;
  ok(M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), g), '2 contra 2');
});

// ── família "todos os tipos de terreno não básico" (205.3i: escrito como a lista inteira de subtipos de terreno não básico) ──
const PN = 'Planar Nexus';
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const maxC = (ps: any[]) => Math.max(0, ...ps.map((p: any) => (p.C || 0) + (Array.isArray(p) ? p.filter((c: string) => c === 'C').length : 0)));
prova(PN, "é Mine e Power-Plant: com o Nexus, a Urza's Tower dá {C}{C}{C}", () => {
  const e = cena({ campo: [[0, PN], [0, "Urza's Tower"]] }); M.avancar(e);
  igual(maxC(pacotes(e, objN(e, 0, "Urza's Tower"))), 3);
});
prova(PN, 'é Gate, Desert, Cave, Sphere, Locus, Lair, Town, Tower e Urza\'s; não é tipo básico (Forest) nem de criatura', () => {
  const e = cena({ campo: [[0, PN]] }); const o = objN(e, 0, PN);
  igual(['Gate', 'Desert', 'Cave', 'Sphere', 'Locus', 'Lair', 'Town', 'Tower', "Urza's", 'Forest', 'Elf'].map(s => M.bate(e, o, { sub: [s] }, { voce: 0 })),
    [true, true, true, true, true, true, true, true, true, false, false]);
});
prova('regra: controle Planar Nexus', "sem o Nexus a Urza's Tower sozinha dá só {C}", () => {
  const e = cena({ campo: [[0, "Urza's Tower"]] }); M.avancar(e); igual(maxC(pacotes(e, objN(e, 0, "Urza's Tower"))), 1);
});

// ── família cópia com habilidade a mais (copiarPermanente gat: "except it's an Illusion … and it has 'When … becomes the target …, sacrifice it'") ──
const PI = 'Phantasmal Image';
const comImagem = () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, PI]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === PI); resolveTudo(e); return e;
};
prova(PI, 'entra como cópia do Hill Giant (3/3, Illusion a mais) e, ao virar alvo, é sacrificada', () => {
  const e = comImagem(); const c: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'a cópia está no campo'); igual([M.poder(e, c), M.bate(e, c, { sub: ['Illusion'] }, { voce: 0 }), M.bate(e, c, { sub: ['Giant'] }, { voce: 0 })], [3, true, true]);
  M.evento(e, { ev: 'alvoDe', id: c.id, por: objN(e, 1, 'Hill Giant').id, j: 1 }); M.avancar(e); resolveTudo(e);
  ok(!e.campo.includes(c.id), 'sacrificada'); ok(naZona(e, 0, 'cemiterio').includes(PI), 'no cemitério');
});
prova('regra: controle Hill Giant original', 'o Hill Giant de verdade virar alvo não sacrifica nada', () => {
  const e = comImagem(); const g = objN(e, 1, 'Hill Giant');
  M.evento(e, { ev: 'alvoDe', id: g.id, por: g.id, j: 0 }); M.avancar(e); resolveTudo(e); ok(e.campo.includes(g.id));
});

// ── família "spells you cast from exile have convoke" (M.afetaAoConjurar: a carta sendo conjurada conta como conjurada da zona onde está, 601.2a) ──
const PT = 'Party Thrasher', HB = 'Hoarding Broodlord';
prova(PT, 'mágica não criatura conjurada do exílio tem convoke; da mão não; criatura do exílio não', () => {
  const e = cena({ campo: [[0, PT], [0, 'Grizzly Bears']] });
  const ex = e.por(0, 'Lightning Bolt', { zona: 'exilio' }), mao = e.por(0, 'Lightning Bolt', { zona: 'mao' }), cri = e.por(0, 'Hill Giant', { zona: 'exilio' });
  igual([M.convoca(e, 0, ex), M.convoca(e, 0, mao), M.convoca(e, 0, cri)], [true, false, false]);
});
prova(HB, 'qualquer mágica conjurada do exílio (até criatura) tem convoke; da mão não', () => {
  const e = cena({ campo: [[0, HB]] });
  igual([M.convoca(e, 0, e.por(0, 'Hill Giant', { zona: 'exilio' })), M.convoca(e, 0, e.por(0, 'Hill Giant', { zona: 'mao' }))], [true, false]);
});
prova('regra: convoke dado a "spells you cast from exile" (702.51, 601.2a)', 'controle: sem a fonte, a mágica do exílio não tem convoke; do oponente não conta', () => {
  const e = cena({ campo: [[1, PT]] }); igual(M.convoca(e, 0, e.por(0, 'Lightning Bolt', { zona: 'exilio' })), false);
});
