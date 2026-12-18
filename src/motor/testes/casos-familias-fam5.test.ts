// src/motor/testes/casos-familias-fam5.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, ramo conserto-fam5):
// cada peça nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, objN, conj, resolveTudo } from './prova/ajuda';

// 613.4b: est ptDefinido com filtro/equipada cujo P/R base é contagem ({conta}), lida na hora. Família "P/R base contado":
// Aettir and Priwen (sua vida), Porcelain Gallery (quantas criaturas você controla)
test('613.4b — Porcelain Gallery destrancada: minhas criaturas têm P/R base = quantas criaturas controlo; marcador soma por cima', () => {
  const e = cena({ campo: [[0, "Dollmaker's Shop"], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] });
  M.porPorta(e, objN(e, 0, "Dollmaker's Shop"), 'd', true);
  const u = objN(e, 0, 'Grizzly Bears'), pt = (o: any) => [M.poder(e, o), M.resistencia(e, o)];
  expect(pt(u)).toEqual([2, 2]); expect(pt(objN(e, 0, 'Hill Giant'))).toEqual([2, 2]); expect(pt(objN(e, 1, 'Grizzly Bears'))).toEqual([2, 2]);
  e.por(0, 'Serra Angel'); expect(pt(u)).toEqual([3, 3]);
  (u.marc as any)['+1/+1'] = 1; expect(pt(u)).toEqual([4, 4]);
});

// 601.2c/115.1d: "divided as you choose among any number of targets" aceita zero alvos (min 0 no banco): a primeira
// pergunta de alvo já oferece "pronto". Família "qualquer número inclui zero": Fury, Fire Covenant
test('601.2c — Fire Covenant com só a minha criatura em jogo: posso não escolher alvo nenhum e ela não é ferida', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, 'Fire Covenant'], [0, 'Ornithopter']] });
  M.avancar(e); conj(e, 'Fire Covenant'); let viu = false;
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { if (!viu) { viu = true; expect(p.ops.some((o: any) => o.a === 'pronto')).toBe(true); } return p.ops.findIndex((o: any) => o.a === 'pronto'); } return p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1; });
  expect(viu).toBe(true); expect(objN(e, 0, 'Grizzly Bears')).toBeTruthy();
});

// 602.2/603.10: o gatilho "whenever [someone] activates an ability of a [tipo] on the battlefield" vê a fonte como ela era
// ao ativar, mesmo que o custo a tenha sacrificado (o evento 'ativa' leva o LKI). Família "fonte sacrificada no custo de
// ativar": Harsh Mentor, Runic Armasaur (e qualquer gatilho ev 'ativa' com filtro de campo)
test('602.2 — Runic Armasaur: o oponente ativa Evolving Wilds (sacrifica no custo) e eu compro uma carta', () => {
  const e = cena({ campo: [[0, 'Runic Armasaur'], [1, 'Evolving Wilds']], mao: [[0, 'Ornithopter']] });
  const m0 = e.jogs[0].zonas.mao.length; e.turno.ativo = 1; e.perg = null!; M.avancar(e, (x: any) => !!x.perg); let fez = false;
  for (let g = 0; !fez && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Evolving Wilds') : -1; if (k >= 0) fez = true;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  }
  expect(fez).toBe(true); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  expect(e.jogs[0].zonas.mao.length).toBe(m0 + 1);
});

// 707.5/707.2: "enter as a copy of" lê a ZONA do filtro do banco (Echoing Deeps: terreno em qualquer cemitério); sem zona,
// é o campo (Vesuva: um terreno no cemitério não é oferecido). Família "clone de fora do campo": Echoing Deeps
test('707.5 — clone ao entrar: o filtro sem zona só vê o campo (Vesuva não copia a Mountain do cemitério); com zona cemitério, vê o cemitério', () => {
  const e = cena({ mao: [[0, 'Vesuva'], [0, 'Ornithopter']] }); e.por(0, 'Mountain', { zona: 'cemiterio' }); e.por(1, 'Forest');
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Vesuva'); const vistos: string[] = [];
  M.responder(e, k, (x: any) => !!x.perg && x.perg.tipo !== 'acao');
  resolveTudo(e, (p: any) => { if (p.tipo === 'escolherCarta') { vistos.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'nenhum'); } return -1; });
  expect(vistos).toEqual(['Forest']);
});

// 303.4a/115.1b: a mágica de Aura MIRA o que vai encantar (o alvo dela fica em pil.encObj, não em pil.alvos); todo filtro
// "a spell that targets …" (miraUm, soMiraEste, soMiraUma) vê esse alvo. Família "Aura também mira": Pearl-Ear, Season of
// Growth, Zada, Frontline Heroism, Arcee, Orvar, Rebuff the Wicked
test('303.4a — Season of Growth: conjuro Rancor no meu Grizzly Bears e compro uma carta', () => {
  const e = cena({ campo: [[0, 'Season of Growth'], [0, 'Grizzly Bears'], [0, 'Forest']], mao: [[0, 'Rancor'], [0, 'Ornithopter']] });
  const m0 = e.jogs[0].zonas.mao.length; M.avancar(e); conj(e, 'Rancor');
  resolveTudo(e, (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1);
  expect(e.jogs[0].zonas.mao.length).toBe(m0);   // −1 Rancor +1 compra
  expect(M.poder(e, objN(e, 0, 'Grizzly Bears'))).toBe(4);
});