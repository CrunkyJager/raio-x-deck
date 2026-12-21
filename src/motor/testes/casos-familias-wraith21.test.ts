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
