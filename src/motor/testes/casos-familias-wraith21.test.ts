// src/motor/testes/casos-familias-wraith21.test.ts — casos de REGRA das famílias consertadas em 21/12 (ramo wraith-faltas21-3, WRAITHSEER nuvem),
// com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela em prova/mesa-wraith21-3.test.ts).
import { test, expect } from 'vitest';
import { cena, M, objN, resolveTudo, ativa, terrenos } from './prova/ajuda';
import { equiparDe } from '../estado/jogo';

// 702.xx firebending: "gains firebending N" = gatilho ataca → N {R} que ficam até o fim do combate, dado por modificar.gat
// (Fire Nation Palace). Família "dobra de fogo/terra concedida": Fire Nation Turret, Bitter Work, The Legend of Kyoshi (earthbend escrito por peças)
test('firebending dado por efeito — Fire Nation Palace dá dobra de fogo 4 ao Urso: o Urso ganha o gatilho ao atacar → {R}{R}{R}{R} até o fim do combate', () => {
  const e: any = cena({ campo: [[0, 'Fire Nation Palace'], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Mountain')] });
  const u = objN(e, 0, 'Grizzly Bears'), alvo = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === u.id) : -1;
  ativa(e, 'Fire Nation Palace'); resolveTudo(e, alvo);
  const fogo = M.gatDe(e, u).filter((g: any) => g.ev === 'ataca' && g.fx.some((f: any) => f.op === 'mana' && f.ficaNoCombate));
  expect(fogo.map((g: any) => g.fx[0].qtd)).toEqual([4]);
  expect(M.gatDe(e, objN(e, 0, 'Fire Nation Palace')).length).toBe(0);
});

// 702.6a: "Equip—[custo]" é a palavra-chave equipar mesmo sem mana (pagar) e "Activate only once each turn" fica na
// palavra-chave (limite). Família "equipar com custo que não é mana": Pact Weapon, Dark Knight's Greatsword, My Precious
test('702.6a — kw equipar com pagar {descartar:1} e limite umaPorTurno vira habilidade de feitiço com esse custo e limite', () => {
  const a = equiparDe({ k: 'equipar', custo: {}, pagar: { descartar: 1 }, limite: 'umaPorTurno' } as any);
  expect([a._equipar, a.vel, a.custo.descartar, a.limite, M.custoSuportado(a.custo)]).toEqual([true, 'feitico', 1, 'umaPorTurno', true]);
  expect(equiparDe({ k: 'equipar', custo: { g: 1 } } as any).limite).toBeUndefined();
});

// 107.3 / 118.3: "Remove X counters" no custo = tirarMarcador {qtd: 0, umOuMais: true} (X de 0 até todos) e o X lido no efeito
// por {conta:{de:'custo',o:'marcadores'}}. Família: Hourglass of the Lost (e Arcee, Mana Battery)
test('118.3 — custo tirar X marcadores (de 0) + {T} + exilar esta é aceito; mover todos do cemitério com VM = X é aceito', () => {
  const X = { conta: { de: 'custo', o: 'marcadores' } };
  expect(M.custoSuportado({ virar: true, tirarMarcador: { tipo: 'time', qtd: 0, umOuMais: true }, exilarEste: true } as any)).toBe(true);
  expect(M.fxSuportado([{ op: 'mover', em: { todos: { tipo: ['Permanent'], nao: ['Land'], dono: 'voce', zona: 'cemiterio', vm: { min: X, max: X } } }, de: 'cemiterio', para: 'campo' }] as any)).toBe(true);
});

// 306.x/613: planeswalker que "durante o seu turno é criatura" = est continuo afeta este com se.turno (Gideon Blackblade); a
// condição junta outras chaves no mesmo objeto (todas valem). Família: Kaito, Bane of Nightmares (com lealdade ≥ 1)
test('613 — Gideon Blackblade é criatura 4/4 indestrutível no turno do controlador e não no do oponente', () => {
  const e: any = cena({ campo: [[0, 'Gideon Blackblade']] }); const g = objN(e, 0, 'Gideon Blackblade');
  expect([M.temTipo(e, g, 'Creature'), M.poder(e, g), M.temKw(e, g, 'indestrutivel')]).toEqual([true, 4, true]);
  e.turno.ativo = 1; expect(M.temTipo(e, g, 'Creature')).toBe(false);
});

// 702.51a + 611.2: "the next spell you cast this turn has convoke" — o convocar dado por efeito temporário proximaMagica
// vale para a mágica que está sendo conjurada (M.kwDaProxima, o mesmo do improvisar do Archway of Innovation) e só para ela
test('702.51a — convocar da próxima mágica: vale para quem fez, enquanto nenhuma mágica o gastou', () => {
  const e: any = cena({ mao: [[0, 'Hill Giant'], [1, 'Hill Giant']] });
  const t: any = { ctrl: 0, proxMag: true, mag: null, est: [{ modo: 'continuo', afeta: { ctrl: 'voce', zona: 'pilha' }, kw: [{ k: 'convocar' }] }], subst: [], gat: [], fim: 'turno', ts: ++e.ts };
  e.efTemp = [t]; const meu = e.objs[e.jogs[0].zonas.mao[0]], dele = e.objs[e.jogs[1].zonas.mao[0]];
  expect([M.convoca(e, 0, meu), M.convoca(e, 1, dele), M.improvisa(e, 0, meu)]).toEqual([true, false, false]);
  t.mag = { id: -5, ts: 0 }; expect(M.convoca(e, 0, meu)).toBe(false);
});

// 903.3d: "<carta> can be your commander" — planeswalker lendário com esse texto vai para a zona de comando e é conjurado
// de lá (desde a v0.340, Tasha). Família: Jeska, Thrice Reborn, Greensleeves (o "falta" pedia o que já funciona)
test('903.3d — Greensleeves (planeswalker) começa na zona de comando e é conjurada de lá com {4}{G}{G}', () => {
  const G = 'Greensleeves';
  const e: any = cena({ cmd: [G], campo: Array(6).fill([0, 'Forest']), mao: [[0, 'Ornithopter']] });
  M.avancar(e); expect(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === G)).toBe(true);
});
