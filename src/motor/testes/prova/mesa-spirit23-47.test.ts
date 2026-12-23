// src/motor/testes/prova/mesa-spirit23-47.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Ulamog's Crusher … Berserk).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, ativa, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', IS = 'Island';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const cemiterio = (e: any, j: number, n: number, nome = 'Ornithopter') => { for (let i = 0; i < n; i++) e.por(j, nome, { zona: 'cemiterio' }); };

// ── Ulamog's Crusher ──
const UC = "Ulamog's Crusher";
prova(UC, '{8} Eldrazi 8/8 incolor', () => {
  const e = cena({ campo: [[0, UC]] }); const o = objN(e, 0, UC); igual(pt(e, o), [8, 8]); igual(M.dadoDe(e, o).sub, ['Eldrazi']); igual(M.dadoDe(e, o).cores || '', '');
  ok(podeConjurar(cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, UC], [0, 'Ornithopter']] }), UC), 'oito');
  ok(!podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, UC], [0, 'Ornithopter']] }), UC), 'sete não');
});
prova(UC, 'Annihilator 2: ao atacar, o defensor (ele escolhe) sacrifica duas permanentes (de quatro sobram duas); depois leva 8', () => {
  const e = cena({ campo: [[0, UC], [1, 'Forest'], [1, IS], [1, 'Swamp'], [1, 'Mountain']] }); const quem: number[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'sacrificar') { quem.push(p.j); return 0; } return -1; });
  igual(quem, [1, 1], 'o oponente escolheu duas vezes'); igual(noCampo(e, 1).length, 2, 'sobraram 2'); igual(naZona(e, 1, 'cemiterio').length, 2, 'duas no cemitério');
  ok(noCampo(e, 0).includes(UC), 'o meu fica'); igual(vida(e, 1), 32, '40 − 8');
});
prova(UC, 'This creature attacks each combat if able: ataca sem eu escolher; controle: o Urso sozinho pode ficar ("pronto")', () => {
  const e = cena({ campo: [[0, UC]] }); const perguntas: string[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.j === 0 && p.tipo === 'atacar') perguntas.push(JSON.stringify(p.ops.map((o: any) => o.a))); return -1; });
  ok(!perguntas.some(x => x.includes('pronto')), 'nunca pôde ficar: ' + perguntas); igual(vida(e, 1), 32, 'atacou');
  const f = cena({ campo: [[0, GB]] }); ate(f, 'atacar'); ok(f.perg.ops.some((o: any) => o.a === 'pronto'), 'o Urso pode ficar');
});

// ── Dockside Chef ──
const DC = 'Dockside Chef';
prova(DC, '{1}{B}, sacrificar artefato ou criatura: compra uma carta (sacrifico o Urso)', () => {
  const e = cena({ campo: [[0, DC], [0, GB], ...terrenos(2, 0, 'Swamp')] }); const m0 = mao(e); M.avancar(e);
  ativa(e, DC, 0); resolveTudo(e, (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1);
  igual(mao(e), m0 + 1, 'comprou 1'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso sacrificado'); ok(noCampo(e, 0).includes(DC));
});
prova(DC, 'o artefato também paga (Ornithopter); 1/2 criatura encantamento', () => {
  const e = cena({ campo: [[0, DC], [0, 'Ornithopter'], ...terrenos(2, 0, 'Swamp')] }); const m0 = mao(e); M.avancar(e);
  ativa(e, DC, 0); resolveTudo(e, (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Ornithopter') : -1);
  igual(mao(e), m0 + 1); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'));
  const o = objN(e, 0, DC); igual(pt(e, o), [1, 2]); ok(M.dadoDe(e, o).tipos.includes('Enchantment'));
});

// ── Summon: Leviathan ──
const SL = 'Summon: Leviathan';
prova(SL, 'I — devolve à mão do dono cada criatura que não é Kraken/Leviathan/Merfolk/Octopus/Serpent (Ursos dos dois voltam; Tritão e a própria Saga ficam)', () => {
  const e = cena({ campo: [...terrenos(6, 0, IS), [0, GB], [1, GB], [1, HG], [0, 'Merfolk Looter']], mao: [[0, SL]] }); joga(e, SL);
  ok(noCampo(e, 0).includes(SL), 'a Saga (Leviathan) fica'); ok(noCampo(e, 0).includes('Merfolk Looter'), 'o Tritão fica');
  ok(naZona(e, 0, 'mao').includes(GB), 'meu Urso na minha mão'); ok(naZona(e, 1, 'mao').includes(GB) && naZona(e, 1, 'mao').includes(HG), 'os dele na mão dele');
  igual((objN(e, 0, SL).marc as any).lore, 1, 'um marcador de saber');
});
prova(SL, 'Ward {2}; criatura 6/6', () => {
  const e = cena({ campo: [[0, SL]] }); const o = objN(e, 0, SL); igual(pt(e, o), [6, 6]);
  const k = (M.dadoDe(e, o).kw || []).find((x: any) => x.k === 'resguardo') as any; ok(k, 'resguardo'); igual(k.custo, { g: 2 });
});
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
prova(SL, 'II — no meu turno seguinte, quando um Merfolk ataca compro uma carta (o Urso atacando junto não compra)', () => {
  const e = cena({ campo: [...terrenos(6, 0, IS), [0, 'Merfolk Looter']], mao: [[0, SL]] }); joga(e, SL); e.por(0, GB);
  proximoMeu(e); e.perg = null!; M.avancar(e); resolveTudo(e); igual((objN(e, 0, SL).marc as any).lore, 2, 'capítulo II'); const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Merfolk Looter')); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual(mao(e), m0 + 1, 'uma carta: só o Tritão');
});
prova(SL, 'controle: capítulo II acaba no fim do turno (no turno do oponente o Tritão dele atacando não me dá carta)', () => {
  const e = cena({ campo: [...terrenos(6, 0, IS), [1, 'Merfolk Looter']], mao: [[0, SL]] }); joga(e, SL);
  proximoMeu(e); e.perg = null!; M.avancar(e); resolveTudo(e); igual((objN(e, 0, SL).marc as any).lore, 2); andaAte(e, 'manutencao'); const m0 = mao(e);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' && p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'atacar') : -1);
  igual(mao(e), m0, 'nada');
});

// ── Squall, SeeD Mercenary ──
const SQ = 'Squall, SeeD Mercenary';
prova(SQ, 'dano de combate a jogador: devolve do meu cemitério ao campo uma carta de permanente de vm ≤ 3 (Urso)', () => {
  const e = cena({ campo: [[0, SQ]] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SQ)); fecha(e, 'atacar'); const alvos: string[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') { alvos.push(...p.ops.map((o: any) => e.objs[o.o]?.n)); return p.ops.findIndex((o: any) => e.objs[o.o]?.n === GB); } return -1; });
  ok(noCampo(e, 0).includes(GB), 'Urso voltou'); ok(!alvos.includes(HG), 'Gigante (vm 4) não é alvo: ' + alvos); ok(vida(e, 1) < 40, 'causou dano');
});
prova(SQ, 'controle: só do MEU cemitério (o Urso do oponente não é alvo); 3/4 W/B lendária', () => {
  const e = cena({ campo: [[0, SQ]] }); e.por(1, GB, { zona: 'cemiterio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SQ)); fecha(e, 'atacar'); andaAte(e, 'principal2');
  ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(GB), 'ficou no cemitério'); igual(pt(e, objN(e, 0, SQ)), [3, 4]);
});

// ── Visions of Beyond ──
const VB = 'Visions of Beyond';
for (const [nome, meu, dele, compra] of [['nenhum cemitério com 20: compra 1', 0, 0, 1], ['meu cemitério com 20: compra 3', 20, 0, 3], ['cemitério do oponente com 20: compra 3', 0, 20, 3], ['10 + 10 (nenhum com 20): compra 1', 10, 10, 1], ['os dois com 20: compra 3 (não 5)', 20, 20, 3]] as const) {
  prova(VB, nome, () => {
    const e = cena({ campo: [[0, IS]], mao: [[0, VB]] }); cemiterio(e, 0, meu); cemiterio(e, 1, dele); const m0 = mao(e);
    joga(e, VB); igual(mao(e), m0 - 1 + compra);
  });
}

// ── Jeweled Amulet ──
const JA = 'Jeweled Amulet';
prova(JA, '{1}, {T}: põe um marcador de carga; só sem marcador de carga (desvirado à mão, não ativa de novo)', () => {
  const e = cena({ campo: [[0, JA], ...terrenos(2, 0, 'Wastes')] }); M.avancar(e); ativa(e, JA, 0); resolveTudo(e);
  const o = objN(e, 0, JA); igual((o.marc as any).charge, 1, 'um marcador'); ok(o.virada, 'virou');
  o.virada = false; e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((x: any) => x.a === 'ativar' && x.id === o.id && !x.mana), 'com marcador não ativa');
});

// ── Prismatic Omen ──
const PO = 'Prismatic Omen';
prova(PO, 'meus terrenos têm todos os tipos básicos (Floresta paga Opt e Lightning Bolt)', () => {
  const e = cena({ campo: [[0, PO], [0, 'Forest']] }); const f = objN(e, 0, 'Forest');
  for (const t of ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']) ok((M.dadoDe(e, f).sub || []).includes(t), t);
  ok(podeConjurar(cena({ campo: [[0, PO], [0, 'Forest']], mao: [[0, 'Opt']] }), 'Opt'), 'azul'); ok(podeConjurar(cena({ campo: [[0, PO], [0, 'Forest']], mao: [[0, LB]] }), LB), 'vermelho');
});
prova(PO, 'controle: os terrenos do oponente não mudam; sem o Omen a Floresta não paga Opt', () => {
  const e = cena({ campo: [[0, PO], [1, 'Forest']] }); ok(!(M.dadoDe(e, objN(e, 1, 'Forest')).sub || []).includes('Island'));
  ok(!podeConjurar(cena({ campo: [[0, 'Forest']], mao: [[0, 'Opt']] }), 'Opt'));
});

// ── Aether Hub ──
const AH = 'Aether Hub';
prova(AH, 'entra e me dá {E}; {T}: {C}', () => {
  const e = cena({ mao: [[0, AH]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === AH); resolveTudo(e);
  ok(noCampo(e, 0).includes(AH)); igual(e.jogs[0].marc.energy, 1, 'uma energia');
  ok(podeConjurar(cena({ campo: [[0, AH]], mao: [[0, 'Ornithopter'], [0, 'Memnite']] }), 'Ornithopter'));
});
prova(AH, '{T}, pagar {E}: mana de qualquer cor (com energia paga Llanowar; sem energia não)', () => {
  const e = cena({ campo: [[0, AH]], mao: [[0, 'Llanowar Elves']] }); e.jogs[0].marc = { energy: 1 }; M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && o.k === 1 && o.escolha === 4); conj(e, 'Llanowar Elves'); resolveTudo(e);
  ok(noCampo(e, 0).includes('Llanowar Elves'), 'pagou {G}'); igual(e.jogs[0].marc.energy || 0, 0, 'gastou');
  ok(!podeConjurar(cena({ campo: [[0, AH]], mao: [[0, 'Llanowar Elves']] }), 'Llanowar Elves'), 'sem energia só {C}');
});

// ── Esior, Wardwing Familiar ──
const ES = 'Esior, Wardwing Familiar';
const boltDele = (e: any, mont: number) => { for (let i = 0; i < mont; i++) e.por(1, 'Mountain'); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); };
prova(ES, 'mágica do oponente que mira meu comandante custa {3} a mais (1 Montanha: desfeita; 4 Montanhas: resolve)', () => {
  const um = cena({ campo: [[0, ES]] }); objN(um, 0, ES).cmd = true; const c1 = um.por(0, GB); c1.cmd = true; boltDele(um, 1); respE(um, (o: any) => um.objs[o.o]?.n === GB && um.objs[o.o]?.ctrl === 0);
  ok(noCampo(um, 0).includes(GB) && !um.pilha.length, 'sem os {3}: desfeita'); igual(naZona(um, 1, 'mao'), [LB]);
  const qu = cena({ campo: [[0, ES]] }); const c4 = qu.por(0, GB); c4.cmd = true; boltDele(qu, 4); resolveTudo(qu, alvoN(qu, GB, 0));
  ok(naZona(qu, 0, 'cemiterio').includes(GB) || naZona(qu, 0, 'comando').includes(GB), 'resolveu'); igual(qu.campo.filter((i: number) => qu.objs[i].ctrl === 1 && qu.objs[i].virada).length, 4, 'pagou {R} + {3}');
});
prova(ES, 'controle: mirar criatura que não é comandante custa o normal; voar e parceiro', () => {
  const e = cena({ campo: [[0, ES], [0, GB]] }); boltDele(e, 1); resolveTudo(e, alvoN(e, GB, 0)); ok(naZona(e, 0, 'cemiterio').includes(GB), 'Bolt com 1 Montanha');
  const o = objN(e, 0, ES); ok(M.temKw(e, o, 'voar')); ok((M.dadoDe(e, o).kw || []).some((x: any) => x.k === 'parceiro')); igual(pt(e, o), [1, 3]);
});

// ── Berserk ──
const BK = 'Berserk';
prova(BK, 'atropelar e +X/+0 (X = poder): Urso 4/2 com atropelar; atacou → destruído no final', () => {
  const e = cena({ campo: [[0, GB], [0, 'Forest']], mao: [[0, BK]] }); joga(e, BK, alvoN(e, GB, 0)); const u = objN(e, 0, GB);
  igual(pt(e, u), [4, 2]); ok(M.temKw(e, u, 'atropelar'));
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 36, '4 de dano');
  andaAte(e, 'limpeza'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'destruído no final');
});
prova(BK, 'controle: sem atacar não é destruído; o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [[0, GB], [0, 'Forest']], mao: [[0, BK]] }); joga(e, BK, alvoN(e, GB, 0));
  andaAte(e, 'limpeza', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); andaAte(e, 'manutencao'); ok(noCampo(e, 0).includes(GB), 'ficou'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
