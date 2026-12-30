// src/motor/testes/prova/mesa-wraith30-35.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas consertadas pela causa. Esperado: Oracle (Scryfall).
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, ate, atacaCom, fecha, andaAte, ativa, resolveTudo, podeConjurarAgora, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família: quem escolhe no mover (decide = um jogador que não é você) ──
// mover com f e decide: quem escolhe as cartas é o jogador dito (alvoJogador, atacado = o defensor), não o controlador do efeito.
test('regra: mover com decide atacado — o jogador defensor do ataque escolhe as cartas (508.5), e decide voce volta a ser quem resolve', () => {
  const e = cena({ jogs: 3 }); const a = e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.por(0, 'Ornithopter', { zona: 'cemiterio' });
  const quem: number[] = []; const ask = (j: number, _t: string, ops: any[]) => { quem.push(j); return ops.findIndex((o: any) => o.id === a.id || o.o === a.id) >= 0 ? ops[ops.findIndex((o: any) => o.id === a.id || o.o === a.id)] : ops[0]; };
  const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {}, ev: { ev: 'ataca', def: 2 } };
  M.executar(e, { op: 'mover', f: { tipo: ['Card'], dono: 'voce', zona: 'cemiterio' }, qtd: 1, de: 'cemiterio', para: 'mao', decide: 'atacado' } as any, ctx, ask);
  igual(quem[0], 2, 'o defensor (jogador 2) escolhe');
  quem.length = 0; M.executar(e, { op: 'mover', f: { tipo: ['Card'], dono: 'voce', zona: 'cemiterio' }, qtd: 1, de: 'cemiterio', para: 'mao', decide: 'voce' } as any, ctx, ask);
  igual(quem[0], 0, 'decide voce: quem resolve escolhe');
});
const KW = 'The Kami War';
prova(KW, 'O-Kagachi Made Manifest ataca o jogador 2: é o JOGADOR DEFENSOR quem escolhe a carta não-terreno do meu cemitério; ela volta à minha mão e O-Kagachi ganha +X/+0 (X = VM dela)', () => {
  const e = cena({ jogs: 3 }); const k = e.por(0, KW, { obj: { face: 0 } }); k.doente = false;
  e.por(0, 'Forest', { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  ok(M.dadoDe(e, k).n === 'O-Kagachi Made Manifest', 'transformada');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'The Kami War'), { jog: 2 }); fecha(e, 'atacar');
  const quem: number[] = []; let opsVistas: string[] = [];
  andaAte(e, 'principal2', (p: any) => {
    if (p.tipo === 'escolherCarta') { quem.push(p.j); opsVistas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); const i = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring'); return i; }
    return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  });
  igual(quem, [2], 'pergunta ao defensor (jogador 2), não a mim nem ao jogador 1');
  ok(!opsVistas.includes('Forest'), 'terreno não é opção'); ok(opsVistas.includes('Grizzly Bears'), 'não-terreno é opção');
  ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'a escolhida volta à MINHA mão');
  igual(e.jogs[2].vida, 40 - 7, 'O-Kagachi 6/6 + 1 (VM do Sol Ring) = 7 de dano');
});

// ── família: permissão de conjurar do exílio que vale "enquanto você controlar X" (jogar dura sempre + seJogar controla) ──
// Lukka, Coppercoat Outcast: "+1: Exile the top three cards of your library. Creature cards exiled this way gain 'You may cast
// this card from exile as long as you control a Lukka planeswalker.' −2: Exile target creature you control, then reveal cards from
// the top of your library until you reveal a creature card with higher mana value. Put that card onto the battlefield and the rest
// on the bottom of your library in a random order."
const LK = 'Lukka, Coppercoat Outcast';
const lukkaMais1 = (e: any) => { ativa(e, LK, 0); resolveTudo(e); };
prova(LK, '+1: exila as 3 do topo; a criatura exilada pode ser conjurada do exílio enquanto eu controlar um Lukka; o terreno exilado não', () => {
  const e = cena({ campo: [[0, LK], ...terrenos(3, 0, 'Forest'), ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Ornithopter']] });
  e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(0, 'Mountain', { zona: 'grimorio' }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  lukkaMais1(e); igual(naZona(e, 0, 'exilio').sort(), ['Grizzly Bears', 'Hill Giant', 'Mountain'], 'as três do topo');
  ok(podeConjurarAgora(e, 'Grizzly Bears'), 'criatura exilada: pode conjurar'); ok(podeConjurarAgora(e, 'Hill Giant'), 'a outra também');
  const m = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Mountain'); ok(!M.permJogar(e, 0, m), 'terreno exilado: sem permissão');
});
prova(LK, 'controle: sem Lukka no campo a permissão não vale; com um planeswalker Lukka de novo (outro objeto), volta a valer', () => {
  const e = cena({ campo: [[0, LK], ...terrenos(3, 0, 'Forest'), ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Ornithopter']] });
  e.por(0, 'Mountain', { zona: 'grimorio' }); e.por(0, 'Mountain', { zona: 'grimorio' }); e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  lukkaMais1(e); ok(podeConjurarAgora(e, 'Grizzly Bears'), 'com Lukka');
  M.mover(e, objN(e, 0, LK).id, 'cemiterio'); ok(!podeConjurarAgora(e, 'Grizzly Bears'), 'sem Lukka: não');
  e.por(0, LK); ok(podeConjurarAgora(e, 'Grizzly Bears'), 'um Lukka de novo no campo (objeto novo): volta a valer');
});
prova(LK, '−2: exila minha criatura (VM 2) e revela até uma criatura de VM MAIOR: pula a de VM 1 e o terreno, põe a de VM 4 no campo; o resto vai ao fundo', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] }); const l = e.por(0, LK); (l.marc as any).loyalty = 5;
  e.por(0, 'Plains', { zona: 'grimorio' }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Llanowar Elves', { zona: 'grimorio' });
  ativa(e, LK, 1); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1);
  ok(naZona(e, 0, 'exilio').includes('Grizzly Bears'), 'exilada'); ok(noCampo(e, 0).includes('Hill Giant'), 'VM 4 > 2 no campo');
  ok(!noCampo(e, 0).includes('Llanowar Elves'), 'VM 1 não serve'); const g = naZona(e, 0, 'grimorio'); igual(g[g.length - 1], 'Plains', 'a de baixo do achado fica no topo');
  igual(g.slice(0, 2).sort(), ['Forest', 'Llanowar Elves'], 'reveladas no fundo');
});
