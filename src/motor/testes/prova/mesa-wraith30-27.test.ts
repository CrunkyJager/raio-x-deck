// src/motor/testes/prova/mesa-wraith30-27.test.ts — WRAITHSEER 30/12: reprovadas do EXARCH, conserto pela causa.
// Esperado: Oracle (Scryfall), nunca o JSON do banco.
// Família 1 (mana restrita a habilidades no teto do X: "Spend this mana only to activate abilities"; o maior X da ativada era
//   calculado sem o 'para' = a habilidade, então a mana restrita não entrava; pilha/xAlvo.ts opsXAtivar): Boommobile, The Enigma Jewel.
// Família 2 (buscar com resultado usado depois na mesma resolução: o buscar 'fica' guarda a achada como lembrada, filtros de VM
//   contra o sacrificado escolhem o destino e "you may pay {X}, where X is the difference" = pagando {mana x} com xPaga contado,
//   efeitos.ts/fx/amenosque.ts pagandoComo): Transmute Artifact.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, noCampo, terrenos, conj, objN, ativa, naZona } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const xs = (e: any) => e.perg && e.perg.tipo === 'x' ? e.perg.ops.map((o: any) => o.v) : null;

// ── regra genérica: a mana "only to activate abilities" conta para o X de QUALQUER habilidade ativada ({X} do Mirror Entity)
prova('The Enigma Jewel', '{T}: {C}{C} "Spend this mana only to activate abilities": sem terrenos, o {X} do Mirror Entity chega a X=2 (2/2)', () => {
  const e = cena({ campo: [[0, 'The Enigma Jewel'], [0, 'Mirror Entity']] }); e.perg = null;
  ativa(e, 'Mirror Entity', 0); const vs = xs(e);
  ok(vs && vs.includes(2) && !vs.includes(3), 'X de 0 a 2 (as duas manas restritas): ' + JSON.stringify(vs));
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : sim(p));
  igual(M.poder(e, objN(e, 0, 'Mirror Entity')), 2, 'Mirror Entity 2/2');
});

prova('Boommobile', 'só as 4 manas restritas do "enters": {X}{2}{R} pergunta X (0 ou 1) e com X=1 dá 1 de dano e põe o +1/+1', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Boommobile']] });
  conj(e, 'Boommobile');
  for (let g = 0; g < 40 && e.pilha.length; g++) { if (!e.perg) M.avancar(e, (x: any) => !x.pilha.length); if (!e.perg) break; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.v === 'R')), (x: any) => !x.pilha.length); }
  ok(noCampo(e, 0).includes('Boommobile'), 'entrou'); const v = e.jogs[1].vida; M.avancar(e);
  ativa(e, 'Boommobile', 0); igual(xs(e), [1, 0], 'X até 1 (4 manas = {1}{2}{R})');
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : sim(p));
  igual(v - e.jogs[1].vida, 1, '1 de dano'); igual(objN(e, 0, 'Boommobile').marc['+1/+1'], 1, 'um +1/+1');
});

// ───────── Família 2: Transmute Artifact ("Sacrifice an artifact. If you do, search your library for an artifact card. If that card's
// mana value is less than or equal to the sacrificed artifact's mana value, put it onto the battlefield. If it's greater, you may pay
// {X}, where X is the difference. If you do, put it onto the battlefield. If you don't, put it into its owner's graveyard. Then shuffle.")
const TA = 'Transmute Artifact';
const transmutar = (ilhas: number, sac: string, acha: string, paga: boolean) => {
  const e = cena({ campo: [...terrenos(ilhas, 0, 'Island'), [0, sac]], mao: [[0, TA]] }); e.por(0, acha, { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  e.perg = null; M.avancar(e); conj(e, TA); let pagar = false;
  resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === acha)
    : p.tipo === 'aMenosQuePagar' ? (pagar = p.ops.some((o: any) => o.a === 'pagar'), p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar'))) : -1);
  return { e, pagar, soltas: e.campo.filter((id: number) => e.objs[id].n === 'Island' && !e.objs[id].virada).length };
};
prova(TA, 'VM do achado ≤ VM do sacrificado (Sol Ring 1 → Ornithopter 0): entra sem pagar nada (nem pergunta)', () => {
  const r = transmutar(3, 'Sol Ring', 'Ornithopter', true);
  ok(noCampo(r.e, 0).includes('Ornithopter') && !noCampo(r.e, 0).includes('Sol Ring'), 'Ornithopter no campo, Sol Ring sacrificado');
  igual([r.pagar, r.soltas], [false, 1], 'sem oferta de pagar; a terceira Ilha fica solta');
});
prova(TA, 'regra "pay {X}, where X is the difference": Ornithopter 0 → Mind Stone 2 paga {2} (2 Ilhas) e entra', () => {
  const r = transmutar(4, 'Ornithopter', 'Mind Stone', true);
  ok(noCampo(r.e, 0).includes('Mind Stone'), 'Mind Stone no campo'); igual([r.pagar, r.soltas], [true, 0], 'ofereceu e gastou as 2 Ilhas restantes');
});
prova(TA, 'VM maior e não paga: o achado vai ao cemitério do dono (Mind Stone), e o grimório é embaralhado com o resto', () => {
  const r = transmutar(4, 'Ornithopter', 'Mind Stone', false);
  ok(!noCampo(r.e, 0).includes('Mind Stone'), 'não entrou'); ok(naZona(r.e, 0, 'cemiterio').includes('Mind Stone'), 'Mind Stone no cemitério');
  igual(r.soltas, 2, 'nada pago'); ok(!naZona(r.e, 0, 'grimorio').includes('Mind Stone'), 'saiu do grimório');
});
prova(TA, 'VM maior sem mana para a diferença ({2} com 1 Ilha): não dá para pagar, vai ao cemitério', () => {
  const r = transmutar(3, 'Ornithopter', 'Mind Stone', true);
  igual(r.pagar, false, 'pagar não é oferecido'); ok(naZona(r.e, 0, 'cemiterio').includes('Mind Stone'), 'Mind Stone no cemitério');
});
