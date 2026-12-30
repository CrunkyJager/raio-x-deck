// src/motor/testes/prova/mesa-wraith30-35.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas consertadas pela causa. Esperado: Oracle (Scryfall).
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, naZona, objN, ate, atacaCom, fecha, andaAte } from './ajuda';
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

