// src/motor/testes/prova/mesa-wraith21-36.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, ativa, resolveTudo, naZona, conj } from './ajuda';
const respE0 = (e: any, n: string) => conj(e, n);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const pegaN = (e: any, n: string) => (p: any) => p.tipo === 'cavar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;

// ── família "condição sobre a carta pega" (se objBate em 'anterior' depois do cavar) + contagem masmorrasCompletas (309.7) ──
const EW = 'Ellywick Tumblestrum';
const comEw = (topo: string) => { const e = cena({ campo: [[0, EW]] }); e.por(0, topo, { zona: 'grimorio' }); return e; };
prova(EW, '−2: pega a criatura lendária do topo 6 e ganha 3 de vida', () => {
  const e = comEw('Krenko, Mob Boss'); const v = e.jogs[0].vida;
  M.avancar(e); ativa(e, EW, 1); resolveTudo(e, pegaN(e, 'Krenko, Mob Boss'));
  ok(naZona(e, 0, 'mao').includes('Krenko, Mob Boss'), 'na mão'); igual(e.jogs[0].vida - v, 3);
});
prova(EW, '−2 (controle): criatura não lendária vai para a mão sem ganhar vida', () => {
  const e = comEw('Grizzly Bears'); const v = e.jogs[0].vida;
  M.avancar(e); ativa(e, EW, 1); resolveTudo(e, pegaN(e, 'Grizzly Bears'));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'na mão'); igual(e.jogs[0].vida - v, 0);
});
prova(EW, '−7: emblema — suas criaturas têm atropelar e ímpeto e +2/+2 por masmorra completada de nome diferente', () => {
  const e = cena({ campo: [[0, EW], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  objN(e, 0, EW).marc.loyalty = 7; e.jogs[0].completas = ['Lost Mine of Phandelver', 'Tomb of Annihilation', 'Lost Mine of Phandelver'];
  M.avancar(e); ativa(e, EW, 2); resolveTudo(e); const u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 1, 'Hill Giant');
  igual([M.poder(e, u), M.resistencia(e, u), M.temKw(e, u, 'atropelar'), M.temKw(e, u, 'pressa')], [6, 6, true, true]);
  igual([M.poder(e, g), M.temKw(e, g, 'atropelar')], [3, false], 'a do oponente não');
});
prova('regra: masmorrasCompletas (309.7)', 'conta os nomes diferentes das masmorras completadas', () => {
  const e = cena({}); e.jogs[0].completas = ['A', 'B', 'A'];
  igual(M.qtdDe(e, { conta: { de: 'voce', o: 'masmorrasCompletas' } }, { voce: 0 }), 2);
});

// ── família face de trás com gatilho ao conjurar mágica de N cores (quem nCores no ev conjura; cavar f nCores) ──
const IR = 'Invasion of Ravnica';
const paragon = (mao: string, topo: string[]) => {
  const e = cena({ campo: [[0, IR, { obj: { face: 0 } }], [0, 'Mountain'], [0, 'Plains']], mao: [[0, mao]] }); e.vCamada = (e.vCamada || 0) + 1;
  for (const n of topo) e.por(0, n, { zona: 'grimorio' }); return e;
};
const conjurarRW = (e: any, n: string) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); ok(k >= 0, 'conjura ' + n); M.responder(e, k); };
prova(IR, 'Guildpact Paragon: conjurar mágica de exatamente duas cores olha 6 e põe na mão uma de duas cores', () => {
  const e = paragon('Boros Swiftblade', ['Grizzly Bears', 'Izzet Charm']); const g0 = e.jogs[0].zonas.grimorio.length;
  conjurarRW(e, 'Boros Swiftblade'); resolveTudo(e, pegaN(e, 'Izzet Charm'));
  ok(naZona(e, 0, 'mao').includes('Izzet Charm'), 'Izzet Charm na mão'); ok(!naZona(e, 0, 'mao').includes('Grizzly Bears'), 'o Urso (uma cor) não');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'o resto voltou ao grimório');
});
prova(IR, 'Guildpact Paragon (controle): mágica de uma cor não dispara', () => {
  const e = paragon('Lightning Bolt', ['Izzet Charm']); conjurarRW(e, 'Lightning Bolt'); resolveTudo(e);
  ok(!naZona(e, 0, 'mao').includes('Izzet Charm'), 'não olhou');
});

// ── família revelar até achar com VM = resultado do dado (rolarDado grava ctx.dado; cavar ateAchar com vm {igual: {conta: dado}}) ──
const BT = 'Bag of Tricks';
const bolsa = (v: number) => {
  const e = cena({ campo: [[0, BT], ...Array(5).fill([0, 'Forest'])] });
  for (const n of ['Grizzly Bears', 'Hill Giant', 'Lightning Bolt']) e.por(0, n, { zona: 'grimorio' });
  const orig = M.aleat; M.aleat = () => (v - 1) / 8 + 0.01;   // o d8 sai v
  try { M.avancar(e); ativa(e, BT); resolveTudo(e); } finally { M.aleat = orig; }
  return e;
};
prova(BT, 'd8 = 2: revela Lightning Bolt e Hill Giant (VM 4) até o Grizzly Bears (VM 2), que entra no campo; os revelados vão ao fundo', () => {
  const e = bolsa(2); ok(e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'Urso no campo');
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Hill Giant'), 'Gigante não');
  const g = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n); igual(g.slice(0, 2).sort(), ['Hill Giant', 'Lightning Bolt'], 'no fundo');
});
prova(BT, 'd8 = 4 (controle): o primeiro de VM 4 é o Hill Giant, que entra; o Urso fica no grimório', () => {
  const e = bolsa(4); ok(e.campo.some((id: number) => e.objs[id].n === 'Hill Giant'), 'Gigante no campo');
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'Urso não');
});
prova('Proteus Staff', 'a criatura alvo vai ao fundo; revela até uma criatura e só ela entra (o Lightning Bolt revelado vai ao fundo, não ao campo)', () => {
  const e = cena({ campo: [[0, 'Proteus Staff'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [1, 'Hill Giant']] });
  for (const n of ['Grizzly Bears', 'Lightning Bolt']) e.por(1, n, { zona: 'grimorio' });
  M.avancar(e); ativa(e, 'Proteus Staff'); resolveTudo(e);
  igual(e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 1).map((o: any) => o.n), ['Grizzly Bears']);
});

// ── família "carta de um cemitério" escolhida na resolução, sem mirar (mover f com dono 'qualquer'; o padrão do f é o seu cemitério) ──
const LN = 'Liliana, the Necromancer';
const escolheTudo = (e: any, nomes: string[]) => (p: any) => {
  if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant');
  const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id] && e.objs[o.id].zona === 'cemiterio' && nomes.includes(e.objs[o.id].n));
  return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nao');
};
prova(LN, '−7: destrói o Hill Giant e, na resolução, põe sob seu controle o próprio Gigante destruído e o Urso do seu cemitério', () => {
  const e = cena({ campo: [[0, LN], [1, 'Hill Giant']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); objN(e, 0, LN).marc.loyalty = 7;
  M.avancar(e); ativa(e, LN, 2); resolveTudo(e, escolheTudo(e, ['Hill Giant', 'Grizzly Bears']));
  const meus = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0).map((o: any) => o.n).sort();
  igual(meus, ['Grizzly Bears', 'Hill Giant']);
});
prova('Extract from Darkness', 'cada um moe dois; você põe sob seu controle uma criatura de QUALQUER cemitério (aqui, a do oponente)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Extract from Darkness']] });
  e.por(1, 'Colossal Dreadmaw', { zona: 'cemiterio' });
  M.avancar(e); respE0(e, 'Extract from Darkness'); resolveTudo(e, escolheTudo(e, ['Colossal Dreadmaw']));
  ok(e.campo.some((id: number) => e.objs[id].n === 'Colossal Dreadmaw' && e.objs[id].ctrl === 0), 'o Dreadmaw do oponente é meu');
});

// ── família animar que troca o tipo ("becomes a … Dragon creature", sem "that's still a planeswalker": tiraTipo + trocaSub, 205.1a) ──
const SK = 'Sarkhan, the Dragonspeaker';
prova(SK, '+1: vira Dragão 4/4 lendário voador, indestrutível, com ímpeto; deixa de ser planeswalker: dano não tira lealdade', () => {
  const e = cena({ campo: [[0, SK], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); M.avancar(e); ativa(e, SK, 0); resolveTudo(e); const o = objN(e, 0, SK);
  igual([M.temTipo(e, o, 'Creature'), M.temTipo(e, o, 'Planeswalker'), M.poder(e, o), M.bate(e, o, { sub: ['Dragon'] }, { voce: 0 }), M.bate(e, o, { super: ['Legendary'] }, { voce: 0 })],
    [true, false, 4, true, true]);
  const l = o.marc.loyalty; M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o === o.id) : -1);
  igual([o.marc.loyalty, o.dano], [l, 3], 'lealdade igual; 3 de dano marcado');
  ok(e.campo.includes(o.id), 'indestrutível, segue no campo');
});
prova('regra: controle Gideon, Ally of Zendikar', '"that\'s still a planeswalker": o Gideon animado continua planeswalker', () => {
  const e = cena({ campo: [[0, 'Gideon, Ally of Zendikar']] }); M.avancar(e); ativa(e, 'Gideon, Ally of Zendikar', 0); resolveTudo(e);
  const o = objN(e, 0, 'Gideon, Ally of Zendikar'); igual([M.temTipo(e, o, 'Creature'), M.temTipo(e, o, 'Planeswalker')], [true, true]);
});
