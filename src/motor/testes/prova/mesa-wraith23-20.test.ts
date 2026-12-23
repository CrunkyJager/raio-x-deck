// src/motor/testes/prova/mesa-wraith23-20.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, objN, respE, resolveTudo, terrenos, noCampo, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "mana que sairia vira <cor>" (106.4): manaFica só sabia virar incolor; agora viraCor ──
const OZ = 'Ozai, the Phoenix King';
test('regra: manaFica viraCor troca a mana que sairia pela cor; incolor segue virando {C}', () => {
  const e = cena({ campo: [[0, OZ], [1, 'Horizon Stone']] });
  e.jogs[0].reserva = { ...M.zeroMana(), G: 2, U: 1 }; e.jogs[1].reserva = { ...M.zeroMana(), B: 3 };
  M.esvaziarReservas(e);
  igual(e.jogs[0].reserva.R, 3, 'Ozai: 3 vermelhas'); igual(e.jogs[0].reserva.G, 0); igual(e.jogs[1].reserva.C, 3, 'Horizon Stone: incolor');
});
prova(OZ, 'If you would lose unspent mana, that mana becomes red instead', () => {
  const e = cena({ campo: [[0, OZ]] }); e.jogs[0].reserva = { ...M.zeroMana(), W: 1, B: 1, C: 2 };
  M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 4, 'tudo vira vermelha'); igual(e.jogs[0].reserva.C, 0);
});
prova(OZ, 'controle: o oponente perde a mana normalmente', () => {
  const e = cena({ campo: [[0, OZ]] }); e.jogs[1].reserva = { ...M.zeroMana(), G: 2 };
  M.esvaziarReservas(e); igual(e.jogs[1].reserva.G + e.jogs[1].reserva.R, 0, 'sumiu');
});

// ── família "jogador perde todos os marcadores" (122.1): tipoMarc 'todos' só valia para objeto; agora também com quem (jogador) ──
const FA = 'Final Act';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const modos = (quero: number[]) => (p: any) => {
  if (p.tipo !== 'modo') return -1;
  const k = p.ops.findIndex((o: any) => o.m !== undefined && quero.includes(o.m) && !(p.ja || []).includes(o.m));
  return k >= 0 ? k : p.ops.findIndex((o: any) => o.m === undefined);
};
test('regra: marcador tipoMarc todos com quem tira veneno e os de J.marc do jogador', () => {
  const e = cena({}); e.jogs[1].veneno = 4; e.jogs[1].marc = { energy: 3, experience: 2 }; e.jogs[0].marc = { energy: 5 };
  M.executar(e, { op: 'marcador', quem: 'cadaOponente', tipoMarc: 'todos', tirar: true, qtd: 1 }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} });
  igual([e.jogs[1].veneno || 0, e.jogs[1].marc.energy, e.jogs[1].marc.experience, e.jogs[0].marc.energy], [0, 0, 0, 5]);
});
prova(FA, '• Each opponent loses all counters (quinto modo)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, FA]] });
  e.jogs[1].veneno = 3; e.jogs[1].marc = { energy: 4 }; e.jogs[0].marc = { energy: 2 };
  conjura(e, FA, modos([4]));
  igual([e.jogs[1].veneno || 0, e.jogs[1].marc.energy, e.jogs[0].marc.energy], [0, 0, 2], 'o oponente perde, você não');
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'sem o modo das criaturas, ficam');
});
prova(FA, 'controle: os quatro primeiros modos seguem (criaturas e cemitérios)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, FA]] }); e.jogs[1].marc = { energy: 4 };
  conjura(e, FA, modos([0]));
  ok(!noCampo(e).includes('Grizzly Bears'), 'destruída'); igual(e.jogs[1].marc.energy, 4, 'sem o quinto modo, fica');
});

// ── Ikra Shidiqi: o banco não tinha o gatilho (a peça {de evento, o resist} já existia: dano de combate de criatura sua) ──
const IK = 'Ikra Shidiqi, the Usurper';
prova(IK, "Whenever a creature you control deals combat damage to a player, you gain life equal to that creature's toughness", () => {
  const e = cena({ campo: [[0, IK], [0, 'Grizzly Bears']] }); e.pend = []; const v0 = e.jogs[0].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.jogs[0].vida, v0 + 2, 'ganha 2 (resistência do Grizzly Bears)');
});
prova(IK, 'controle: atacando com a própria Ikra (3/7), ganha 7', () => {
  const e = cena({ campo: [[0, IK]] }); e.pend = []; const v0 = e.jogs[0].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, IK)); fecha(e, 'atacar');
  andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.jogs[0].vida, v0 + 7);
});
