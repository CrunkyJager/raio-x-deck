// src/motor/testes/prova/mesa-wraith21-16.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, ate, atacaCom, fecha, andaAte, terrenos } from './ajuda';
const URSO = 'Grizzly Bears';
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pegaJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// ── família "condição sobre a carta descartada" (peça existente: conta lembradas com filtro, como o conivir do Ledger Shredder) ──
const GB = 'Great Gilded Boat';
for (const [desc, ficha] of [['Hill Giant', true], ['Island', false]] as const)
  prova(GB, `ao atacar: compra e descarta; ficha Human Soldier 1/1 só se a descartada não for terreno (${desc})`, () => {
    const e = cena({ campo: [[0, GB], [0, URSO]], mao: [[0, 'Island']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, URSO)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio, pega(e, desc), sim));
    ok(naZona(e, 0, 'cemiterio').includes(desc), 'descartou ' + desc);
    const f = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0);
    igual(f.map((o: any) => [M.dadoDe(e, o).sub, M.dadoDe(e, o).pt]), ficha ? [[['Human', 'Soldier'], [1, 1]]] : [], 'ficha');
  });

// ── família "alvo jogador OU permanente" (o campo ou do alvo valia só com filtro de objeto; agora vale com alvo-jogador) ──
const IR = 'Invasion of Regatha';
prova(IR, 'regra: 4 de dano em outra batalha alvo OU oponente alvo; 1 de dano em até uma criatura', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [1, 'Invasion of Vryn'], [1, 'Llanowar Elves']], mao: [[0, IR]] });
  const vr = objN(e, 1, 'Invasion of Vryn'); vr.marc.defense = 6; const v = e.jogs[1].vida; const vistos: any[] = [];
  M.avancar(e); conj(e, IR);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { vistos.push(p.ops.map((o: any) => o.jog ?? e.objs[o.o]?.n)); return vistos.length === 1 ? pega(e, 'Invasion of Vryn')(p) : pega(e, 'Llanowar Elves')(p); } return sim(p) >= 0 ? 0 : -1; });
  ok(vistos[0].includes('Invasion of Vryn') && vistos[0].includes(1), 'oferece a outra batalha e o oponente: ' + JSON.stringify(vistos));
  ok(!vistos[0].includes(IR), 'não a própria'); igual(e.jogs[1].vida, v, 'o oponente não levou');
  igual(vr.marc.defense, 2, 'a batalha perdeu 4 de defesa'); ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'a 1/1 levou 1') 
});
prova(IR, 'controle: mirando o oponente, ele leva 4', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain')], mao: [[0, IR]] }); const v = e.jogs[1].vida;
  M.avancar(e); conj(e, IR); resolveTudo(e, ou(pegaJ(1), sim)); igual(v - e.jogs[1].vida, 4);
});
prova('Chandra Nalaar', '+1: 1 de dano em jogador ou planeswalker alvo', () => {
  const e = cena({ campo: [[0, 'Chandra Nalaar'], [1, 'Chandra Nalaar']] }); const o = objN(e, 1, 'Chandra Nalaar'); const l = o.marc.loyalty;
  M.avancar(e); ativa(e, 'Chandra Nalaar'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o === o.id) : -1);
  igual(o.marc.loyalty, l - 1, 'planeswalker do oponente perdeu 1');
});

// ── Pestilent Cauldron: peças existentes (alvos mesmoJogador = "from a single graveyard"; exilar 'este' na mágica) ──
const PC = 'Pestilent Cauldron';
prova(PC, '{4},{T}: exila quatro cartas alvo de UM só cemitério e compra', () => {
  const e = cena({ campo: [[0, PC], ...terrenos(4, 0, 'Wastes')] }); for (const n of ['Forest', 'Island', 'Swamp']) e.por(1, n, { zona: 'cemiterio' }); for (const n of ['Hill Giant', URSO, 'Mountain', 'Plains']) e.por(0, n, { zona: 'cemiterio' });
  e.por(0, 'Island', { zona: 'grimorio' }); const vistos: string[][] = [];
  M.avancar(e); ativa(e, PC, 1);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].dono === 0 && e.objs[o.o].zona === 'cemiterio'); });
  ok(vistos.length > 1 && !vistos[1].includes('Forest'), 'depois do primeiro, só o mesmo cemitério: ' + JSON.stringify(vistos));
  igual(naZona(e, 0, 'exilio').length, 4, 'exilou quatro');
});
prova('Restorative Burst', 'volta até duas criaturas/terrenos/planeswalkers do cemitério à mão, cada jogador ganha 4 e a mágica vai para o exílio', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest')], mao: [[0, PC]] }); e.por(0, URSO, { zona: 'cemiterio' }); e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  const v = e.jogs[1].vida; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === PC && o.face === 0); ok(k >= 0, 'face Restorative Burst: ' + JSON.stringify(e.perg.ops).slice(0, 300)); M.responder(e, k);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : sim(p));
  ok(naZona(e, 0, 'mao').includes(URSO) && naZona(e, 0, 'mao').includes('Hill Giant'), 'voltaram'); igual(e.jogs[1].vida - v, 4, 'ganhou 4');
  igual([naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio')], [[PC], []], 'exilada, não no cemitério');
});

// ── Invasion of Vryn: a face de trás (Overloaded Mage-Ring) não tinha a habilidade escrita; faces com atv já existiam ──
const LB = 'Lightning Bolt';
prova('Overloaded Mage-Ring', '{1},{T}, sacrifica: copia mágica sua alvo (pode escolher novos alvos)', () => {
  const e = cena({ campo: [[0, 'Invasion of Vryn', { obj: { face: 0 } }], ...terrenos(2, 0, 'Mountain')], mao: [[0, LB]] }); const v = e.jogs[1].vida;
  M.avancar(e); conj(e, LB); M.responder(e, pegaJ(1)(e.perg)); M.avancar(e);
  ativa(e, 'Invasion of Vryn'); resolveTudo(e, ou((p: any) => p.tipo === 'alvo' ? Math.max(pega(e, LB)(p), pegaJ(1)(p)) : -1, sim));
  resolveTudo(e, ou(pegaJ(1), sim));
  igual([v - e.jogs[1].vida, naZona(e, 0, 'cemiterio').sort()], [6, ['Invasion of Vryn', LB].sort()], 'Bolt e a cópia; o anel foi sacrificado');
});

// ── Rowan Kenrith −8: emblema com gatilho "sempre que você ativa" + copiarHabilidade (peças existentes; o +2 é a 1ª ativação oferecida desde o wraith23-5) ──
const RK = 'Rowan Kenrith';
prova(RK, '−8: emblema "sempre que você ativar uma habilidade que não seja de mana, copie-a"', () => {
  const e = cena({ campo: [[0, RK], [0, PC]], mao: [[0, 'Island']] }); const o = objN(e, 0, RK); o.marc.loyalty = 8; (e as any).perg = null;
  M.avancar(e); ativa(e, RK, 2); resolveTudo(e, sim); ok(!noCampo(e, 0).includes(RK), 'Rowan foi com 0 de lealdade');
  M.avancar(e); ativa(e, PC, 0); resolveTudo(e, ou(pega(e, 'Island'), sim));
  igual(e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === 0).length, 2, 'a Peste e a cópia');
});
prova(RK, 'controle: sem o emblema, uma Peste só', () => {
  const e = cena({ campo: [[0, PC]], mao: [[0, 'Island']] }); M.avancar(e); ativa(e, PC, 0); resolveTudo(e, ou(pega(e, 'Island'), sim));
  igual(e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === 0).length, 1);
});
