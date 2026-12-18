// src/motor/testes/prova/unluckiest.test.ts — T69: cartas do deck planejamento/decks/unluckiest-maldicoes.txt (WRAITHSEER, 11/12).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. Maldição presa a um jogador: e.por(j, nome, { obj: { encJog } }).
import { prova, cena, M, ok, igual, resolveTudo, naZona, noCampo, objN, conj, ate, atacaCom, fecha, andaAte, podeConjurar, terrenos, ativa, mais1, respE } from './ajuda';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** conjura a Aura na permanente `alvo` (do jogador j) */
const encanta = (e: any, aura: string, alvo: string, j = 0, f = (_p: any) => -1) => { M.avancar(e); conj(e, aura); resolveTudo(e, ou(alvoN(e, alvo, j), f)); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const tipos = (e: any, o: any) => M.dadoDe(e, o).tipos || [];
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
/** maldição de `dono` presa ao jogador `em` */
const maldicao = (e: any, dono: number, n: string, em: number) => e.por(dono, n, { obj: { encJog: em } });
/** 3 jogadores: a maldição é do jogador 2 e está presa ao 1; o 0 (da vez) ataca o 1 com um Hill Giant */
const atacaAmaldicoado = (n: string, f = (_p: any) => -1) => {
  const e = cena({ jogs: 3, campo: [[0, 'Hill Giant']] }); maldicao(e, 2, n, 1);
  ataca(e, 'Hill Giant', f); return e;
};

// ---------- "enchanted player is attacked": você e cada oponente que ataca ----------
prova('Curse of Disturbance', 'jogador encantado é atacado: o dono da maldição e o atacante (oponente dele) criam um Zumbi 2/2', () => {
  const e = atacaAmaldicoado('Curse of Disturbance');
  igual(fichas(e, 2).length, 1, 'Zumbi do dono'); igual(fichas(e, 0).length, 1, 'Zumbi do atacante'); igual(fichas(e, 1).length, 0, 'o atacado não');
  igual([M.poder(e, fichas(e, 2)[0]), M.resistencia(e, fichas(e, 2)[0])], [2, 2]);
});
prova('Curse of Disturbance', 'o próprio dono ataca o encantado: só um Zumbi', () => {
  const e = cena({ campo: [[0, 'Hill Giant']] }); maldicao(e, 0, 'Curse of Disturbance', 1); ataca(e, 'Hill Giant');
  igual(fichas(e, 0).length, 1);
});
prova('Curse of Opulence', 'jogador encantado é atacado: o dono e o atacante criam um Ouro', () => {
  const e = atacaAmaldicoado('Curse of Opulence');
  igual(fichas(e, 2).map((o: any) => o.n), ['Gold']); igual(fichas(e, 0).map((o: any) => o.n), ['Gold']);
});
prova('Curse of Verbosity', 'jogador encantado é atacado: o dono e o atacante compram 1', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Hill Giant']] }); maldicao(e, 2, 'Curse of Verbosity', 1); const m0 = mao(e, 0), m2 = mao(e, 2), m1 = mao(e, 1);
  ataca(e, 'Hill Giant'); igual([mao(e, 0) - m0, mao(e, 2) - m2, mao(e, 1) - m1], [1, 1, 0]);
});
prova('Curse of Vitality', 'jogador encantado é atacado: o dono e o atacante ganham 2', () => {
  const e = atacaAmaldicoado('Curse of Vitality'); igual([e.jogs[0].vida, e.jogs[2].vida, e.jogs[1].vida], [42, 42, 37]);
});
prova('Curse of Bounty', 'jogador encantado é atacado: o dono e o atacante desviram as não-terreno deles', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Hill Giant'], [0, 'Grizzly Bears'], [0, 'Mountain'], [2, 'Ornithopter'], [2, 'Island']] }); maldicao(e, 2, 'Curse of Bounty', 1);
  for (const [j, n] of [[0, 'Grizzly Bears'], [0, 'Mountain'], [2, 'Ornithopter'], [2, 'Island']] as const) objN(e, j, n).virada = true;
  ataca(e, 'Hill Giant');
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'urso do atacante desvirou'); ok(!objN(e, 2, 'Ornithopter').virada, 'Ornithopter do dono desvirou');
  ok(objN(e, 0, 'Mountain').virada && objN(e, 2, 'Island').virada, 'terrenos não');
});
prova('Curse of Chaos', 'um jogador ataca o encantado: o atacante pode descartar 1; se descartar, compra 1', () => {
  for (const quer of [true, false]) {
    const e = cena({ jogs: 3, campo: [[0, 'Hill Giant']], mao: [[0, 'Forest']] }); maldicao(e, 2, 'Curse of Chaos', 1); const m0 = mao(e);
    ataca(e, 'Hill Giant', (p: any) => p.tipo === 'talvez' ? (quer ? 0 : 1) : -1);
    igual(naZona(e, 0, 'cemiterio').length, quer ? 1 : 0, 'descartou'); igual(mao(e), m0, 'mão igual (troca 1 por 1, ou nada)');
    igual(e.jogs[0].zonas.grimorio.length, 30 - (quer ? 1 : 0), 'comprou só se descartou');
  }
});

// ---------- outras maldições ----------
prova('Curse of Bloodletting', 'dano ao jogador encantado é dobrado', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Shock']] }); maldicao(e, 0, 'Curse of Bloodletting', 1);
  joga(e, 'Shock', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(e.jogs[1].vida, 36, '2×2');
  const s = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Shock']] }); maldicao(s, 0, 'Curse of Bloodletting', 1);
  joga(s, 'Shock', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(s.jogs[0].vida, 38, 'em mim (não encantado): 2');
});
prova('Curse of Fool\'s Wisdom', 'jogador encantado compra: perde 2 e o dono ganha 2', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Opt']] }); maldicao(e, 1, 'Curse of Fool\'s Wisdom', 0);
  joga(e, 'Opt'); igual([e.jogs[0].vida, e.jogs[1].vida], [38, 42]);
});
prova('Curse of Exhaustion', 'jogador encantado não conjura mais de uma mágica por turno', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, 'Opt'], [0, 'Opt']] }); maldicao(e, 1, 'Curse of Exhaustion', 0);
  joga(e, 'Opt'); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt'), 'o 2º Opt não aparece');
  const s = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, 'Opt'], [0, 'Opt']] }); maldicao(s, 0, 'Curse of Exhaustion', 1);
  joga(s, 'Opt'); ok(podeConjurar(s, 'Opt'), 'quem não está encantado conjura a 2ª');
});

// ---------- Auras em terreno e em criatura ----------
for (const [n, terras] of [['Abundant Growth', 1], ['Urban Utopia', 2]] as const)
  prova(n, 'encanta terreno: compra 1 ao entrar; o terreno dá mana de qualquer cor', () => {
    const e = cena({ campo: [...terrenos(terras, 0, 'Forest'), [0, 'Wastes']], mao: [[0, n]] }); const m0 = mao(e);
    encanta(e, n, 'Wastes'); igual(mao(e), m0, 'saiu a Aura, entrou 1 (compra)');
    ok(tem(pacotes(e, objN(e, 0, 'Wastes')), 'W', 'U', 'B', 'R', 'G'), 'Wastes com as 5 cores');
  });
prova('Kenrith\'s Transformation', 'compra 1; a criatura encantada perde as habilidades e é um Alce verde 3/3', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Kenrith\'s Transformation']] }); e.por(1, 'Serra Angel'); const m0 = mao(e);
  encanta(e, 'Kenrith\'s Transformation', 'Serra Angel', 1); const a = objN(e, 1, 'Serra Angel');
  igual(pt(e, a), [3, 3]); ok(!M.temKw(e, a, 'voar'), 'sem voar'); igual(M.dadoDe(e, a).sub, ['Elk']); igual(M.dadoDe(e, a).cores, 'G'); igual(mao(e), m0);
});
prova('Darksteel Mutation', 'a encantada é Inseto criatura artefato 0/1 indestrutível, sem as outras habilidades', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, 'Darksteel Mutation']] }); e.por(1, 'Serra Angel');
  encanta(e, 'Darksteel Mutation', 'Serra Angel', 1); const a = objN(e, 1, 'Serra Angel');
  igual(pt(e, a), [0, 1]); ok(M.temKw(e, a, 'indestrutivel') && !M.temKw(e, a, 'voar'), 'indestrutível, sem voar');
  ok(tipos(e, a).includes('Artifact') && tipos(e, a).includes('Creature'), 'artefato criatura'); igual(M.dadoDe(e, a).sub, ['Insect']);
});
prova('Imprisoned in the Moon', 'a encantada é terreno incolor com {T}: {C} e deixa de ser criatura', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Imprisoned in the Moon']] }); e.por(1, 'Serra Angel');
  encanta(e, 'Imprisoned in the Moon', 'Serra Angel', 1); const a = objN(e, 1, 'Serra Angel');
  igual(tipos(e, a), ['Land']); igual(M.dadoDe(e, a).cores || '', '');
  ok(M.fontesDeMana(e, 1).some((x: any) => x.id === a.id && x.pacotes.some((p: any) => p.C >= 1)), '{T}: {C}');
});
prova('Amphibian Downpour', 'a encantada perde as habilidades e é um Sapo azul 1/1', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Amphibian Downpour']] }); e.por(1, 'Serra Angel');
  encanta(e, 'Amphibian Downpour', 'Serra Angel', 1); const a = objN(e, 1, 'Serra Angel');
  igual(pt(e, a), [1, 1]); ok(!M.temKw(e, a, 'voar'), 'sem voar'); igual(M.dadoDe(e, a).sub, ['Frog']); igual(M.dadoDe(e, a).cores, 'U');
});
// 303.4f/g: a Aura que volta tem de se ligar a algo que possa encantar; sem criatura no campo ela fica no cemitério (conserto-fam3)
prova('Ghoulish Impetus', 'a encantada tem +1/+1 e toque mortífero; ao morrer, a Aura volta ao campo no próximo passo final, ligada a outra criatura', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Mountain'], [0, 'Hill Giant']], mao: [[0, 'Ghoulish Impetus'], [0, 'Lightning Bolt']] }); e.por(1, 'Grizzly Bears');
  encanta(e, 'Ghoulish Impetus', 'Grizzly Bears', 1); const a = objN(e, 1, 'Grizzly Bears');
  igual(pt(e, a), [3, 3]); ok(M.temKw(e, a, 'toqueMortifero'), 'toque mortífero');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 1));
  ok(naZona(e, 0, 'cemiterio').includes('Ghoulish Impetus'), 'Aura no cemitério');
  andaAte(e, 'limpeza'); ok(noCampo(e).includes('Ghoulish Impetus') || noCampo(e, 0).includes('Ghoulish Impetus'), 'voltou no passo final: ' + JSON.stringify(e.log.slice(-5)));
  const G = objN(e, 0, 'Ghoulish Impetus'); ok(G.anexo && G.anexo.id === objN(e, 0, 'Hill Giant').id, 'ligada ao Gigante (a única criatura)');
});
prova('Ghoulish Impetus', 'sem criatura nenhuma no campo a Aura não tem o que encantar e fica no cemitério (303.4g)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Mountain']], mao: [[0, 'Ghoulish Impetus'], [0, 'Lightning Bolt']] }); e.por(1, 'Grizzly Bears');
  encanta(e, 'Ghoulish Impetus', 'Grizzly Bears', 1); M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 1));
  andaAte(e, 'limpeza'); ok(naZona(e, 0, 'cemiterio').includes('Ghoulish Impetus'), 'fica no cemitério'); ok(!noCampo(e).includes('Ghoulish Impetus'));
});
prova('Shiny Impetus', 'a encantada tem +2/+2; quando ela ataca, você cria um Tesouro', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [0, 'Grizzly Bears']], mao: [[0, 'Shiny Impetus']] });
  encanta(e, 'Shiny Impetus', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
  andaAte(e, 'principal2', semBloqueio()); igual(fichas(e).map((o: any) => o.n), ['Treasure'], 'atacou sozinha (incitada: deve atacar): ' + JSON.stringify(e.log.slice(-8))); igual(e.jogs[1].vida, 36);
});
prova('Kaya\'s Ghostform', 'a encantada sua morre: volta ao campo sob seu controle', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Kaya\'s Ghostform'], [0, 'Lightning Bolt']] });
  encanta(e, 'Kaya\'s Ghostform', 'Grizzly Bears'); M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'urso voltou'); ok(naZona(e, 0, 'cemiterio').includes('Kaya\'s Ghostform'), 'a Aura foi');
});

// ---------- artefatos e criaturas ----------
prova('Bloodthirsty Blade', 'equipada +2/+0; {1}: anexa a uma criatura de oponente (como feitiço)', () => {
  const e = cena({ campo: [[0, 'Bloodthirsty Blade'], [0, 'Wastes']] }); e.por(1, 'Hill Giant');
  M.avancar(e); ativa(e, 'Bloodthirsty Blade'); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); igual(pt(e, objN(e, 1, 'Hill Giant')), [5, 3]);
});
prova('Mister Gutsy', 'conjura Aura/Equipamento: +1/+1 nele; ao morrer cria um Junk por marcador', () => {
  const e = cena({ campo: [[0, 'Mister Gutsy'], [0, 'Forest'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Rancor'], [0, 'Lightning Bolt']] });
  encanta(e, 'Rancor', 'Grizzly Bears'); igual(mais1(objN(e, 0, 'Mister Gutsy')), 1);
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Mister Gutsy', 0)); igual(fichas(e).map((o: any) => o.n), ['Junk']);
});
prova('Crystal Chimes', '{3}, {T}, sacrifica: as cartas de encantamento do seu cemitério voltam à mão', () => {
  const e = cena({ campo: [[0, 'Crystal Chimes'], ...terrenos(3, 0, 'Wastes')] }); for (const n of ['Rancor', 'Curse of Chaos', 'Grizzly Bears']) e.por(0, n, { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Crystal Chimes'); resolveTudo(e); igual(naZona(e, 0, 'cemiterio').sort(), ['Crystal Chimes', 'Grizzly Bears']);
  ok(naZona(e, 0, 'mao').includes('Rancor') && naZona(e, 0, 'mao').includes('Curse of Chaos'), 'encantamentos na mão');
});
prova('Decanter of Endless Water', 'sem limite de mão; {T}: mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Decanter of Endless Water']] }); ok(tem(pacotes(e, objN(e, 0, 'Decanter of Endless Water')), 'W', 'U', 'B', 'R', 'G'), 'cores');
  for (let i = 0; i < 10; i++) e.por(0, 'Grizzly Bears', { zona: 'mao' }); andaAte(e, 'limpeza'); M.avancar(e); ok(mao(e) >= 10, 'não descartou: ' + mao(e));
});
prova('Firebrand Archer', 'conjura mágica não-criatura: 1 de dano a cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Firebrand Archer'], [0, 'Island']], mao: [[0, 'Opt']] }); joga(e, 'Opt'); igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39]);
});
prova('Longshot, Rebel Bowman', 'não-criatura custa {1} a menos; conjura não-criatura: 2 de dano a cada oponente', () => {
  const e = cena({ campo: [[0, 'Longshot, Rebel Bowman'], ...terrenos(2, 0, 'Island')], mao: [[0, 'Divination'], [0, 'Hill Giant']] });
  ok(!podeConjurar(e, 'Hill Giant'), 'criatura não fica mais barata'); joga(e, 'Divination'); igual(e.jogs[1].vida, 38);
});

// ---------- terrenos e quem busca terreno ----------
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const desvirada = (e: any, o: any) => { o.virada = false; return pacotes(e, o); };
const basicaN = (_e: any, n: string) => ['Wastes', 'Forest', 'Island', 'Plains', 'Swamp', 'Mountain'].includes(n);
const basicas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && (M.dadoDe(e, o).super || []).includes('Basic'));
prova('Cliffgate', 'entra virado; escolhe cor que não é vermelho; {T}: {R} ou a cor escolhida', () => {
  const e = cena({ mao: [[0, 'Cliffgate']] }); const o = jogaTerreno(e, 'Cliffgate'); ok(o.virada, 'virado');
  const ps = desvirada(e, o); ok(tem(ps, 'R'), '{R}'); igual(ps.length, 2, '{R} ou a escolhida'); ok(!ps.every((p: any) => p.R), 'a escolhida não é vermelho');
});
prova('Vivid Crag', 'entra virado com dois marcadores de carga; {T}: {R}; {T} e tira um: qualquer cor', () => {
  const e = cena({ mao: [[0, 'Vivid Crag']] }); const o = jogaTerreno(e, 'Vivid Crag'); ok(o.virada, 'virado');
  igual(Object.values(o.marc as object).reduce((a: number, b: any) => a + b, 0), 2, '2 marcadores'); ok(tem(desvirada(e, o), 'R'), '{T}: {R}');
  // {T}, tira um marcador: qualquer cor — custo da própria fonte, o plano automático paga (mana-custo.ts, 16/12); sem marcador só o {R}
  const s = cena({ campo: [[0, 'Vivid Crag', { obj: { marc: { carga: 2 } } }]], mao: [[0, 'Opt']] }); const v = objN(s, 0, 'Vivid Crag');
  M.avancar(s); ok(podeConjurar(s, 'Opt'), 'o {U} sai tirando o marcador');
  respE(s, (x: any) => x.a === 'mana' && x.id === v.id && x.k === 1 && x.escolha === 1); igual(s.jogs[0].reserva.U, 1, '{U} na reserva'); igual(v.marc.carga, 1, 'tirou um');
  const z = cena({ campo: [[0, 'Vivid Crag']], mao: [[0, 'Opt']] }); ok(!podeConjurar(z, 'Opt'), 'sem marcador não há {U}');
});
prova('Ash Barrens', '{T}: {C}; reciclagem de básico {1}: busca terreno básico para a mão', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Ash Barrens']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Ash Barrens' && e.objs[o.id].zona === 'mao'); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, 1, 'um básico na mão'); ok(basicaN(e, naZona(e, 0, 'mao')[0]), 'básico: ' + naZona(e, 0, 'mao')); igual(naZona(e, 0, 'cemiterio'), ['Ash Barrens']);
  const s = cena({ campo: [[0, 'Ash Barrens']] }); ok(tem(pacotes(s, objN(s, 0, 'Ash Barrens')), 'C'), '{C}');
});
prova('Unexplored Territory', '{1}, {T}, sacrifica: busca terreno básico e põe no campo virado', () => {
  const e = cena({ campo: [[0, 'Unexplored Territory'], [0, 'Wastes']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  const b0 = basicas(e).length; M.avancar(e); ativa(e, 'Unexplored Territory'); resolveTudo(e); igual(basicas(e).length, b0 + 1, 'um básico a mais'); ok(basicas(e).filter((o: any) => o.virada).length >= 1, 'virado'); ok(!noCampo(e).includes('Unexplored Territory'), 'sacrificado');
});
prova('Wayfarer\'s Bauble', '{2}, {T}, sacrifica: busca terreno básico e põe no campo virado', () => {
  const e = cena({ campo: [[0, 'Wayfarer\'s Bauble'], ...terrenos(2, 0, 'Wastes')] }); e.por(0, 'Forest', { zona: 'grimorio' });
  const b0 = basicas(e).length; M.avancar(e); ativa(e, 'Wayfarer\'s Bauble'); resolveTudo(e); igual(basicas(e).length, b0 + 1, 'um básico a mais: ' + JSON.stringify(e.log.slice(-4))); ok(!noCampo(e).includes('Wayfarer\'s Bauble'), 'sacrificado');
});
prova('Troop of Ponies', '{2}, {T}, sacrifica: busca até dois básicos, um no campo virado e outro na mão', () => {
  const e = cena({ campo: [[0, 'Troop of Ponies'], ...terrenos(2, 0, 'Wastes')] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  const b0 = basicas(e).length; M.avancar(e); ativa(e, 'Troop of Ponies'); resolveTudo(e);
  igual(basicas(e).length, b0 + 1, 'um no campo: ' + JSON.stringify(e.log.slice(-4))); igual(naZona(e, 0, 'mao').filter(n => basicaN(e, n)).length, 1, 'um na mão'); ok(naZona(e, 0, 'cemiterio').includes('Troop of Ponies'), 'sacrificada');
});
prova('Spatial Anomaly', '{4}{R}, {T}, sacrifica: 2 de dano em criatura alvo e cria New Planet virado com mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Spatial Anomaly'], ...terrenos(5, 0, 'Mountain')] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); ativa(e, 'Spatial Anomaly'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 1));
  ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'urso morreu'); const p = objN(e, 0, 'New Planet'); ok(p && p.virada, 'New Planet virado');
  ok(tem(desvirada(e, p), 'W', 'U', 'B', 'R', 'G'), 'qualquer cor');
});

// ---------- criaturas e planeswalker ----------
prova('Silent Arbiter', 'só uma criatura ataca em cada combate', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [0, 'Grizzly Bears'], [1, 'Silent Arbiter']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); ok(!e.perg.ops.some((o: any) => o.a === 'atacar'), 'a segunda não ataca');
});
prova('Brash Taunter', 'indestrutível; recebe dano: causa esse tanto a um oponente alvo; {2}{R}, {T}: luta com outra criatura', () => {
  const e = cena({ campo: [[0, 'Brash Taunter'], ...terrenos(3, 0, 'Mountain')] }); e.por(1, 'Hill Giant');
  M.avancar(e); ativa(e, 'Brash Taunter'); resolveTudo(e, ou(alvoN(e, 'Hill Giant', 1), alvoJ(1)));
  ok(noCampo(e, 0).includes('Brash Taunter'), 'indestrutível, ficou'); igual(e.jogs[1].vida, 37, 'levou 3 do Hill Giant e passou ao oponente');
});
prova('Chandra, Acolyte of Flame', '0: dois Elementais 1/1 vermelhos com pressa, sacrificados no próximo passo final', () => {
  const e = cena({ campo: [[0, 'Chandra, Acolyte of Flame']] }); M.avancar(e); ativa(e, 'Chandra, Acolyte of Flame', 1); resolveTudo(e);
  const f = fichas(e); igual(f.length, 2); ok(f.every((o: any) => M.temKw(e, o, 'pressa') && M.dadoDe(e, o).cores === 'R'), 'vermelhos com pressa');
  andaAte(e, 'limpeza'); igual(fichas(e).length, 0, 'sacrificados');
});
prova('Chandra, Acolyte of Flame', '0: um marcador de lealdade em cada planeswalker vermelho seu', () => {
  const e = cena({ campo: [[0, 'Chandra, Acolyte of Flame']] }); const c = objN(e, 0, 'Chandra, Acolyte of Flame'); const l0 = c.marc.loyalty;
  M.avancar(e); ativa(e, 'Chandra, Acolyte of Flame', 0); resolveTudo(e); igual(c.marc.loyalty, l0 + 1);
});
prova('Untimely Malfunction', 'modo destruir artefato alvo', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, 'Untimely Malfunction']] }); e.por(1, 'Sol Ring');
  joga(e, 'Untimely Malfunction', ou((p: any) => p.tipo === 'modo' || p.tipo === 'escolher' ? 0 : -1, alvoN(e, 'Sol Ring', 1))); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruído');
});
prova('Cloud Key', 'escolhe um tipo ao entrar; mágicas suas desse tipo custam {1} a menos', () => {
  const e = cena({ campo: terrenos(5, 0, 'Island'), mao: [[0, 'Cloud Key'], [0, 'Divination']] });
  joga(e, 'Cloud Key', (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'Sorcery') : -1); igual(objN(e, 0, 'Cloud Key').escolha, { tipoCarta: 'Sorcery' });
  ok(podeConjurar(e, 'Divination'), 'Divination ({2}{U}) com 2 Islands');
});
prova('Disrupt Decorum', 'incita todas as criaturas que você não controla', () => {
  const e = cena({ jogs: 3, campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Disrupt Decorum']] }); e.por(1, 'Grizzly Bears'); e.por(2, 'Hill Giant'); e.por(0, 'Ornithopter');
  joga(e, 'Disrupt Decorum'); const inc = (o: any) => M.tempDe(e, 'incitado').some(({ s, t }: any) => M.tempAfeta(e, o, s, t));
  ok(inc(objN(e, 1, 'Grizzly Bears')) && inc(objN(e, 2, 'Hill Giant')), 'as dos oponentes'); ok(!inc(objN(e, 0, 'Ornithopter')), 'a minha não');
});

// ---------- maldições que buscam / contam maldições ----------
prova('Curse of Misfortunes', 'sua manutenção: pode buscar uma Curse de nome diferente das presas ao encantado e prendê-la a ele', () => {
  const e = cena({ jogs: 3, passo: 'desvirar' }); maldicao(e, 0, 'Curse of Misfortunes', 2);
  for (const n of ['Curse of Misfortunes', 'Curse of Vitality']) e.por(0, n, { zona: 'grimorio' });
  andaAte(e, 'compra', sim);
  const presas = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.encJog === 2).map((o: any) => o.n).sort();
  igual(presas, ['Curse of Misfortunes', 'Curse of Vitality'], 'Vitality presa ao mesmo jogador (a de mesmo nome não)');
});
prova('Curse of Unbinding', 'manutenção do encantado: ele revela do topo até uma criatura; ela entra sob seu controle e o resto vai ao cemitério dele', () => {
  const e = cena({ passo: 'final' }); maldicao(e, 0, 'Curse of Unbinding', 1);
  for (const n of ['Hill Giant', 'Opt', 'Shock']) e.por(1, n, { zona: 'grimorio' });   // topo: Shock, Opt, Hill Giant
  andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'turno do encantado');
  ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant sob meu controle'); igual(naZona(e, 1, 'cemiterio').sort(), ['Opt', 'Shock']);
});
prova('Curse of Vengeance', 'encantado conjura: marcador de rancor; quando ele perde o jogo, você ganha X e compra X', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Island']], mao: [[0, 'Opt']] }); const c = maldicao(e, 1, 'Curse of Vengeance', 0);
  joga(e, 'Opt'); igual(c.marc.spite, 1, 'um marcador');
  const s = cena({ jogs: 3, campo: [[0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const v = maldicao(s, 1, 'Curse of Vengeance', 2);
  v.marc = { spite: 3 }; s.jogs[2].vida = 3; const m1 = mao(s, 1);
  M.avancar(s); conj(s, 'Lightning Bolt'); resolveTudo(s, alvoJ(2)); ok(s.jogs[2].saiu, 'o encantado perdeu'); igual(s.turno.ativo, 0, 'ainda no meu turno');
  igual(s.jogs[1].vida, 43, 'ganhou 3: ' + JSON.stringify(s.log.slice(-5))); igual(mao(s, 1) - m1, 3, 'comprou 3');
});
prova('Curse of Shaken Faith', 'encantado conjura uma mágica que não é a 1ª do turno: 2 de dano nele', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Opt'], [0, 'Opt']] }); maldicao(e, 1, 'Curse of Shaken Faith', 0);
  joga(e, 'Opt'); igual(e.jogs[0].vida, 40, 'a 1ª não'); joga(e, 'Opt'); igual(e.jogs[0].vida, 38, 'a 2ª: 2 de dano');
});
prova('Maddening Hex', 'encantado conjura não-criatura: d6 de dano nele e a maldição passa a outro oponente do dono, ao acaso', () => {
  const e = cena({ jogs: 4, campo: [...terrenos(2, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], [0, 'Opt']] });
  const h = maldicao(e, 1, 'Maddening Hex', 0);
  joga(e, 'Grizzly Bears'); igual([e.jogs[0].vida, h.encJog], [40, 0], 'criatura: nada');
  joga(e, 'Opt'); const v = e.jogs[0].vida; ok(v >= 34 && v <= 39, `d6 de dano (vida ${v})`); ok(h.encJog === 2 || h.encJog === 3, 'foi para o 2 ou o 3 (nem o 0 nem o dono)');
});
prova('Maddening Hex', 'sem outro oponente a maldição fica onde está', () => {
  const e = cena({ campo: terrenos(1, 0, 'Island'), mao: [[0, 'Opt']] }); const h = maldicao(e, 1, 'Maddening Hex', 0);
  joga(e, 'Opt'); ok(e.jogs[0].vida < 40, 'levou dano'); igual(h.encJog, 0);
});
prova('Curse of Silence', 'ao entrar escolhe um nome; as mágicas com esse nome do encantado custam {2} a mais', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, 'Curse of Silence'], [1, 'Lightning Bolt'], [1, 'Opt'], [0, 'Lightning Bolt']] });
  const nome = (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'Lightning Bolt') : -1;
  const jog1 = (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
  joga(e, 'Curse of Silence', ou(jog1, nome)); const h = objN(e, 0, 'Curse of Silence');
  igual([h.encJog, h.escolha?.nome], [1, 'Lightning Bolt']);
  const bolt = (j: number) => e.jogs[j].zonas.mao.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Lightning Bolt');
  const opt = e.jogs[1].zonas.mao.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Opt');
  igual([M.aumentoMag(e, 1, bolt(1)), M.aumentoMag(e, 1, opt), M.aumentoMag(e, 0, bolt(0))], [2, 0, 0], 'só o Bolt do encantado');
});
prova('Curse of Silence', 'o encantado conjura a mágica do nome: o dono pode sacrificar a maldição e comprar', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Opt']] }); const h = maldicao(e, 1, 'Curse of Silence', 0); h.escolha = { nome: 'Opt' };
  const m1 = mao(e, 1);
  joga(e, 'Opt', sim); ok(naZona(e, 1, 'cemiterio').includes('Curse of Silence'), 'sacrificou'); igual(mao(e, 1), m1 + 1, 'comprou');
});
prova('Curse of Echoes', 'encantado conjura instantânea: cada outro jogador pode copiar e mirar de novo', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); maldicao(e, 1, 'Curse of Echoes', 0);
  const mira = (p: any) => p.tipo === 'alvo' || p.tipo === 'novoAlvo' ? p.ops.findIndex((o: any) => o.jog === (p.j === 0 ? 1 : 0)) : -1;
  joga(e, 'Lightning Bolt', ou(sim, mira));
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [34, 37, 40], 'o 1 e o 2 copiam no 0; o Bolt dele no 1');
});
prova('Eye of Nidhogg', 'a encantada é Dragão preto 4/2 com voar e toque mortífero, incitada; ao ir ao cemitério volta à mão do dono', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Mountain']], mao: [[0, 'Eye of Nidhogg'], [0, 'Lightning Bolt']] }); e.por(1, 'Grizzly Bears');
  encanta(e, 'Eye of Nidhogg', 'Grizzly Bears', 1); const a = objN(e, 1, 'Grizzly Bears');
  igual(pt(e, a), [4, 2]); ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'toqueMortifero'), 'voar e toque'); igual(M.dadoDe(e, a).cores, 'B'); igual(M.dadoDe(e, a).sub, ['Dragon']);
  ok(M.estDaEquipada(e, a, 'incitado').length > 0, 'incitada');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 1)); ok(naZona(e, 0, 'mao').includes('Eye of Nidhogg'), 'voltou à mão');
});
prova('Overwhelming Splendor', 'as criaturas do encantado perdem as habilidades e têm P/R base 1/1', () => {
  const e = cena({ campo: [[1, 'Serra Angel'], [0, 'Hill Giant']] }); maldicao(e, 0, 'Overwhelming Splendor', 1);
  const a = objN(e, 1, 'Serra Angel'); igual(pt(e, a), [1, 1]); ok(!M.temKw(e, a, 'voar'), 'sem voar'); igual(pt(e, objN(e, 0, 'Hill Giant')), [3, 3], 'as minhas não');
});
prova('Overwhelming Splendor', 'o encantado não ativa habilidades, fora as de mana e as de lealdade', () => {
  const e = cena({ campo: [[0, 'Mind Stone'], [0, 'Sol Ring'], [0, 'Jace Beleren'], [1, 'Mind Stone'], [0, 'Plains'], [0, 'Plains'], [1, 'Plains'], [1, 'Plains']] });
  maldicao(e, 1, 'Overwhelming Splendor', 0); const sb = e.por(0, 'Lonely Sandbar', { zona: 'mao' });
  const pode = (j: number, o: any) => M.atvDe(e, o).some((a: any, k: number) => !a.deMana && M.podeAtivar(e, j, o, k));
  ok(!pode(0, objN(e, 0, 'Mind Stone')), 'Mind Stone: não compra'); ok(!pode(0, sb), 'reciclar da mão também não');
  ok(pode(0, objN(e, 0, 'Jace Beleren')), 'lealdade pode'); ok(pacotes(e, objN(e, 0, 'Sol Ring')).length > 0, 'mana pode');
  ok(pode(1, objN(e, 1, 'Mind Stone')), 'o outro jogador ativa');
});

// ---------- Curse of Hospitality: atropelar contra o encantado; dano de combate nele exila o topo e o atacante pode jogar ----------
/** o 0 ataca `alvo` com o Hill Giant (3/3) e o Grizzly Bears (2/2) do `alvo` bloqueia: com atropelar passa 1 */
const giganteBloqueado = (alvo: number, em: number) => {
  const e = cena({ jogs: 3, campo: [[0, 'Hill Giant'], [0, 'Mountain'], [alvo, 'Grizzly Bears']] }); maldicao(e, 2, 'Curse of Hospitality', em);
  const ll = e.por(alvo, 'Llanowar Elves', { zona: 'grimorio' }); const g = objN(e, 0, 'Hill Giant'), u = objN(e, alvo, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, g, { jog: alvo }); fecha(e, 'atacar');
  let bloqueou = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === u.id); if (!bloqueou && k >= 0) { bloqueou = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(bloqueou, 'o urso bloqueou'); return { e, ll };
};
prova('Curse of Hospitality', 'atacando o encantado: atropelar passa 1; o dano de combate exila o topo dele e o atacante (não o dono da maldição) pode jogá-lo com mana de qualquer cor', () => {
  const { e, ll } = giganteBloqueado(1, 1);
  igual(e.jogs[1].vida, 39, 'atropelar: 3 no urso 2/2, passa 1'); igual(ll.zona, 'exilio', 'topo do encantado exilado');
  const p = (e.permJogar || []).find((x: any) => x.id === ll.id); ok(!!p && p.j === 0 && p.qualquerCor, 'permissão do atacante');
  ok(M.podeConjurar(e, 0, ll), 'Mountain paga o {G}'); ok(!M.podeConjurar(e, 2, ll), 'o dono da maldição não');
});
prova('Curse of Hospitality', 'atacando outro jogador: sem atropelar e nada exilado', () => {
  const { e, ll } = giganteBloqueado(2, 1);
  igual(e.jogs[2].vida, 40, 'sem atropelar'); igual(ll.zona, 'grimorio');
});

// ---------- lote 108 (SPIRITSEER escreveu; prova aqui) ----------
prova('Curse of Predation', 'uma criatura ataca o encantado: ganha um marcador +1/+1; atacando outro, não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Hill Giant'], [0, 'Grizzly Bears']] }); maldicao(e, 2, 'Curse of Predation', 1);
  const g = objN(e, 0, 'Hill Giant'), u = objN(e, 0, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, g); atacaCom(e, u, { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(pt(e, g), [4, 4], 'atacou o encantado'); igual(pt(e, u), [2, 2], 'atacou o 2'); igual(e.jogs[1].vida, 36);
});
prova('Curse of Thirst', 'manutenção do encantado: dano igual ao nº de Curses presas a ele (as presas a outro não contam)', () => {
  const e = cena({ jogs: 3, passo: 'final' }); maldicao(e, 0, 'Curse of Thirst', 1); maldicao(e, 2, 'Curse of Vitality', 1); maldicao(e, 0, 'Curse of Opulence', 2);
  andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'turno do encantado'); igual(e.jogs[1].vida, 38, '2 maldições nele');
});
prova('Curse of Obsession', 'compra do encantado: +2 cartas; final dele: descarta a mão inteira', () => {
  const e = cena({ passo: 'final' }); maldicao(e, 0, 'Curse of Obsession', 1); const m1 = mao(e, 1);
  andaAte(e, 'principal1'); igual(e.turno.ativo, 1); igual(mao(e, 1) - m1, 3, 'compra normal + 2');
  andaAte(e, 'limpeza'); igual(mao(e, 1), 0, 'descartou a mão'); ok(naZona(e, 1, 'cemiterio').length >= m1 + 3 - 1, 'no cemitério');
});
prova("Trespasser's Curse", 'criatura entra sob o encantado: ele perde 1 e o dono da maldição ganha 1; sob outro jogador, não', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Llanowar Elves']] }); maldicao(e, 1, "Trespasser's Curse", 0);
  joga(e, 'Llanowar Elves'); igual([e.jogs[0].vida, e.jogs[1].vida], [39, 41], 'Elfo do encantado entrou');
  const s = cena({ campo: [[0, 'Forest']], mao: [[0, 'Llanowar Elves']] }); maldicao(s, 0, "Trespasser's Curse", 1);
  joga(s, 'Llanowar Elves'); igual([s.jogs[0].vida, s.jogs[1].vida], [40, 40], 'o meu Elfo com a maldição no outro');
});
prova('Curse of the Restless Dead', 'terreno entra sob o encantado: o dono da maldição cria um Zumbi 2/2 com decair; terreno de outro, não', () => {
  const e = cena({ mao: [[0, 'Forest']] }); maldicao(e, 1, 'Curse of the Restless Dead', 0);
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); const z = fichas(e, 1);
  igual(z.length, 1, 'Zumbi do dono da maldição'); igual(pt(e, z[0]), [2, 2]); ok(M.temKw(e, z[0], 'decaida'), 'decair'); igual(fichas(e, 0).length, 0);
  const s = cena({ mao: [[0, 'Forest']] }); maldicao(s, 0, 'Curse of the Restless Dead', 1);
  M.avancar(s); respE(s, (o: any) => o.a === 'terreno'); resolveTudo(s); igual(fichas(s, 0).length, 0, 'terreno meu não');
});
prova('Curse of Surveillance', 'manutenção do encantado: os jogadores-alvo (não ele) compram 1 por Curse presa a ele', () => {
  const e = cena({ jogs: 3, passo: 'final' }); maldicao(e, 0, 'Curse of Surveillance', 1); maldicao(e, 2, 'Curse of Vitality', 1);
  const m0 = mao(e, 0), m2 = mao(e, 2); const vistos: number[] = [];
  andaAte(e, 'compra', (p: any) => { if (p.tipo !== 'alvo') return -1; for (const o of p.ops) if (o.jog !== undefined) vistos.push(o.jog);
    const k = p.ops.findIndex((o: any) => o.jog === 0 || o.jog === 2); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); });
  igual(e.turno.ativo, 1); ok(vistos.length > 0 && !vistos.includes(1), 'perguntou os alvos, sem o encantado');
  igual([mao(e, 0) - m0, mao(e, 2) - m2], [2, 2], '2 maldições nele: cada alvo compra 2');
});

// ---------- Unluckiest: as que não são maldição ----------
prova('Forge of Heroes', '{T}: comandante criatura que entrou neste turno ganha +1/+1; planeswalker, lealdade', () => {
  const e = cena({ cmd: ['Grizzly Bears'], campo: [[0, 'Forge of Heroes']] }); const g = e.por(0, 'Grizzly Bears', { obj: { cmd: true } });
  ativa(e, 'Forge of Heroes'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mais1(g), 1, 'marcador +1/+1');
  const s = cena({ cmd: ['The Unluckiest Planeswalker'], campo: [[0, 'Forge of Heroes']] }); const p = s.por(0, 'The Unluckiest Planeswalker', { obj: { cmd: true } });
  const l0 = p.marc.loyalty || 0; ativa(s, 'Forge of Heroes'); resolveTudo(s, alvoN(s, 'The Unluckiest Planeswalker')); igual((p.marc.loyalty || 0) - l0, 1, 'lealdade +1'); igual(mais1(p), 0);
});
prova('Forge of Heroes', 'comandante que entrou em turno anterior ou criatura que não é comandante: não é alvo', () => {
  const e = cena({ campo: [[0, 'Forge of Heroes'], [0, 'Hill Giant']] }); const g = e.por(0, 'Grizzly Bears', { obj: { cmd: true, tEntrou: 1 } });
  M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Forge of Heroes').length, 0, 'sem alvo: só a de mana'); igual(mais1(g), 0);
});
const presa = (e: any, j: number, aura: string, em: any) => e.por(j, aura, { obj: { anexo: { id: em.id, ts: em.ts } } });
const ativaUltima = (e: any, n: string) => { M.avancar(e); const ks = e.perg.ops.map((o: any, i: number) => [o, i]).filter(([o]: any) => o.a === 'ativar' && e.objs[o.id].n === n);
  ok(ks.length, 'ativar ' + n + ' não oferecido'); M.responder(e, ks[ks.length - 1][1], () => false); };
prova("Rowan's Talent", 'o planeswalker encantado ganha [+1]: até uma criatura +2/+0, iniciativa e atropelar; ativar lealdade dele copia a habilidade', () => {
  const e = cena({ campo: [[0, 'The Unluckiest Planeswalker'], [0, 'Grizzly Bears']] }); const p = objN(e, 0, 'The Unluckiest Planeswalker'), g = objN(e, 0, 'Grizzly Bears');
  presa(e, 0, "Rowan's Talent", p); const l0 = p.marc.loyalty;
  ativaUltima(e, 'The Unluckiest Planeswalker'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), sim));
  igual(p.marc.loyalty - l0, 1, '+1 uma vez só (a cópia não paga)'); igual(pt(e, g), [6, 2], 'a original e a cópia: +4/+0');
  ok(M.temKw(e, g, 'primeiroAtaque') && M.temKw(e, g, 'atropelar'), 'iniciativa e atropelar');
});
prova("Liliana's Talent", 'criatura causa dano ao planeswalker encantado: é destruída', () => {
  const e = cena({ campo: [[1, 'The Unluckiest Planeswalker'], [0, 'Hill Giant']] }); const p = objN(e, 1, 'The Unluckiest Planeswalker'), h = objN(e, 0, 'Hill Giant');
  presa(e, 1, "Liliana's Talent", p); ate(e, 'atacar'); atacaCom(e, h, { o: p.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(h.zona, 'cemiterio', 'o Gigante foi destruído');
});
prova("Liliana's Talent", 'o planeswalker encantado ganha [−8]: todas as criaturas de todos os cemitérios entram sob seu controle', () => {
  const e = cena({ campo: [[0, 'The Unluckiest Planeswalker']] }); const p = objN(e, 0, 'The Unluckiest Planeswalker'); p.marc.loyalty = 8;
  presa(e, 0, "Liliana's Talent", p); const b = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), h = e.por(1, 'Hill Giant', { zona: 'cemiterio' }), f = e.por(1, 'Forest', { zona: 'cemiterio' });
  ativaUltima(e, 'The Unluckiest Planeswalker'); resolveTudo(e);
  igual([b.zona, h.zona, f.zona], ['campo', 'campo', 'cemiterio']); igual(h.ctrl, 0, 'o Gigante do oponente vem para mim');
});
prova('Puppet Master, String Puller', 'você ataca: incita a criatura-alvo do oponente e ela não bloqueia neste turno; incitada bate num oponente seu: Tesouro', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Puppet Master, String Puller'], [0, 'Hill Giant'], [1, 'Grizzly Bears']] });
  const b = objN(e, 1, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant'); let bloqueios = 0;
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { bloqueios += p.ops.filter((o: any) => o.a === 'bloquear' && o.id === b.id).length; return p.ops.findIndex((o: any) => o.a === 'pronto'); } return alvoN(e, 'Grizzly Bears')(p); });
  igual(bloqueios, 0, 'o Urso incitado não pode bloquear'); igual(e.jogs[1].vida, 37, 'o Gigante passou');
  ok(M.tempNoObj(e, b, 'incitado'), 'Urso incitado'); igual(fichas(e, 0).length, 0);
  andaAte(e, 'final'); andaAte(e, 'principal2', semBloqueio()); igual(e.turno.ativo, 1);
  igual(e.jogs[2].vida, 38, 'o Urso incitado atacou o 2'); igual(fichas(e, 0).filter((o: any) => o.n === 'Treasure').length, 1, 'Tesouro');
});
prova('Alicia Masters, Skilled Sculptor', 'começo do seu combate: se você conjurou mágica não-criatura neste turno, Tesouro; criatura, não; a do oponente, não', () => {
  const e = cena({ campo: [[0, 'Alicia Masters, Skilled Sculptor'], [0, 'Mountain']], mao: [[0, 'Shock']] });
  joga(e, 'Shock'); ate(e, 'atacar'); igual(fichas(e, 0).filter((o: any) => o.n === 'Treasure').length, 1, 'Choque: Tesouro');
  const s = cena({ campo: [[0, 'Alicia Masters, Skilled Sculptor'], [0, 'Forest']], mao: [[0, 'Llanowar Elves']] });
  joga(s, 'Llanowar Elves'); ate(s, 'atacar'); igual(fichas(s, 0).length, 0, 'criatura não conta');
  const o = cena({ campo: [[0, 'Alicia Masters, Skilled Sculptor']] }); o.jogs[1].conjH = { t: o.turno.n, l: [o.por(1, 'Shock', { zona: 'cemiterio' })] };
  ate(o, 'atacar'); igual(fichas(o, 0).length, 0, 'mágica do oponente não conta');
});
prova('Alicia Masters, Skilled Sculptor', 'Sense the Good: no seu final, cada jogador ganha o controle das criaturas de que é dono', () => {
  const e = cena({ campo: [[0, 'Alicia Masters, Skilled Sculptor'], [1, 'Hill Giant'], [0, 'Grizzly Bears']] });
  const h = objN(e, 1, 'Hill Giant'), g = objN(e, 0, 'Grizzly Bears'); h.ctrl = 0; g.ctrl = 1;
  andaAte(e, 'limpeza'); igual([h.ctrl, g.ctrl], [1, 0]);
});
prova('Alexios, Deimos of Kosmos', 'ataca todo combate se puder, mas não o dono; na manutenção de cada jogador, esse jogador o controla, desvira e põe +1/+1', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Alexios, Deimos of Kosmos']] }); const a = objN(e, 1, 'Alexios, Deimos of Kosmos'); a.ctrl = 0;
  andaAte(e, 'principal2'); igual(e.jogs.map((x: any) => x.vida), [40, 40, 36], 'atacou o 3 sozinho, não o dono (2)');
  andaAte(e, 'principal1'); igual(e.turno.ativo, 1); igual([a.ctrl, mais1(a), a.virada], [1, 1, false], 'o 2 pegou na manutenção dele');
});
prova('Alexios, Deimos of Kosmos', 'não pode ser sacrificado: nem por efeito (Innocent Blood) nem para pagar custo (Village Rites)', () => {
  const e = cena({ campo: [[0, 'Alexios, Deimos of Kosmos'], [0, 'Grizzly Bears'], [0, 'Swamp']], mao: [[0, 'Innocent Blood']] });
  const a = objN(e, 0, 'Alexios, Deimos of Kosmos'), g = objN(e, 0, 'Grizzly Bears');
  joga(e, 'Innocent Blood', (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => o.id === a.id) : -1);
  igual([a.zona, g.zona], ['campo', 'cemiterio'], 'o Urso foi no lugar');
  const s = cena({ campo: [[0, 'Alexios, Deimos of Kosmos'], [0, 'Swamp']], mao: [[0, 'Village Rites']] });
  ok(!podeConjurar(s, 'Village Rites'), 'sem outra criatura: não paga o custo');
});
const oponenteConjura = (e: any, nome: string) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
for (const exila of [true, false]) prova('Brazen Bluff', exila ? 'o dono da mágica-alvo a exila: você não conjura nada' : 'o dono não exila: você pode conjurar uma não-criatura da mão sem pagar', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Brazen Bluff'], [0, 'Divination'], [0, 'Grizzly Bears']] }); oponenteConjura(e, 'Brainstorm');
  const quem: number[] = [];
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brazen Bluff');
  resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') { quem.push(p.j); return p.j === 1 ? (exila ? 0 : 1) : 0; }
    return p.tipo === 'jogar' || p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Divination') : -1; });
  igual(quem[0], 1, 'quem decide exilar é o dono da mágica');
  const bs = objN(e, 1, 'Brainstorm') || Object.values<any>(e.objs).find((o: any) => o.n === 'Brainstorm');
  if (exila) { igual(bs.zona, 'exilio'); ok(Object.values<any>(e.objs).some((o: any) => o.n === 'Divination' && o.zona === 'mao'), 'Divination ficou na mão'); }
  else { ok(Object.values<any>(e.objs).some((o: any) => o.n === 'Divination' && o.zona === 'cemiterio'), 'conjurou Divination de graça');
    ok(Object.values<any>(e.objs).some((o: any) => o.n === 'Grizzly Bears' && o.zona === 'mao'), 'criatura não'); }
});
prova("Smoke Spirits' Aid", 'até X criaturas-alvo ganham cada uma uma ficha Aura Smoke Blessing; a encantada morre: 1 de dano ao controlador dela e você cria um Tesouro', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, "Smoke Spirits' Aid"]] });
  const g = objN(e, 0, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant'); const escolhidos: string[] = [];
  joga(e, "Smoke Spirits' Aid", (p: any) => { if (p.tipo === 'x') return 0;
    if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.o !== undefined && !escolhidos.includes(e.objs[o.o].n) && ['Grizzly Bears', 'Hill Giant'].includes(e.objs[o.o].n));
      if (k >= 0) { escolhidos.push(e.objs[p.ops[k].o].n); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); } return -1; });
  const bencaos = fichas(e, 0).filter((o: any) => o.n === 'Smoke Blessing');
  igual(bencaos.length, 2, 'duas Smoke Blessing'); ok(bencaos.some((o: any) => o.anexo?.id === g.id) && bencaos.some((o: any) => o.anexo?.id === h.id), 'presas ao Urso e ao Gigante');
  ok(M.temTipo(e, bencaos[0], 'Enchantment') && (M.dadoDe(e, bencaos[0]).sub || []).includes('Aura'), 'Aura');
  M.mover(e, h.id, 'cemiterio'); M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, 39, '1 de dano ao controlador do Gigante'); igual(fichas(e, 0).filter((o: any) => o.n === 'Treasure').length, 1, 'Tesouro para mim');
});
const reserva = (e: any, j: number) => Object.values<number>(e.jogs[j].reserva).reduce((a, b) => a + b, 0);
prova('Bigger on the Inside', 'a permanente encantada ganha {T}: o jogador-alvo adiciona duas manas de uma cor (vai para ele, não para você)', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Mountain'], [1, 'Mountain']] }); const f = objN(e, 0, 'Forest'); presa(e, 0, 'Bigger on the Inside', f);   // terreno na mão: a prioridade para (sem opção o passo anda e a mana some)
  ativaUltima(e, 'Forest'); resolveTudo(e, alvoJ(1));
  igual(reserva(e, 1), 2, 'duas manas no oponente'); igual(reserva(e, 0), 0, 'nada para mim');
  ok(Object.values<number>(e.jogs[1].reserva).some(v => v === 2), 'de uma cor só');
});
prova('Bigger on the Inside', 'a próxima mágica que o jogador-alvo conjurar neste turno tem cascata', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); const f = objN(e, 0, 'Forest'); presa(e, 0, 'Bigger on the Inside', f);
  e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Llanowar Elves', { zona: 'grimorio' });
  ativaUltima(e, 'Forest'); resolveTudo(e, ou(alvoJ(0), (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'G') : -1));
  joga(e, 'Grizzly Bears', sim);
  igual(Object.values<any>(e.objs).filter((o: any) => o.n === 'Llanowar Elves' && o.zona === 'campo').length, 1, 'cascata achou o Elfo do topo');
});
const opsLeal = (e: any, n: string) => { M.avancar(e); return e.perg.ops.map((o: any, i: number) => [o, i]).filter(([o]: any) => (o.a === 'ativar' || o.a === 'mana') && e.objs[o.id].n === n); };
const ativaLeal = (e: any, n: string, leal: number) => { const ks = opsLeal(e, n).filter(([o]: any) => M.atvDe(e, e.objs[o.id])[o.k]?.lealdade === leal);
  ok(ks.length, `lealdade ${leal} não oferecida`); M.responder(e, ks[0][1], () => false); };
prova('The Unluckiest Planeswalker', '+1: uma mana de qualquer cor; gasta numa Aura neste turno, cria um Gremlin 1/1 vermelho', () => {
  const e = cena({ campo: [[0, 'The Unluckiest Planeswalker']], mao: [[0, 'Curse of Opulence']] }); const p = objN(e, 0, 'The Unluckiest Planeswalker'); const l0 = p.marc.loyalty;
  ativaLeal(e, 'The Unluckiest Planeswalker', 1); resolveTudo(e, (q: any) => q.tipo === 'escolha' ? q.ops.findIndex((o: any) => o.v === 'R') : -1);
  igual(p.marc.loyalty - l0, 1); igual(reserva(e, 0), 1, 'uma mana');
  M.avancar(e); conj(e, 'Curse of Opulence'); resolveTudo(e, alvoJ(1));
  const g = fichas(e, 0).filter((o: any) => o.n === 'Gremlin'); igual(g.length, 1, 'Gremlin'); igual(pt(e, g[0]), [1, 1]); ok((M.dadoDe(e, g[0]).cores || '').includes('R'), 'vermelho');
});
prova('The Unluckiest Planeswalker', '+1: a mana gasta em mágica que não é Aura não cria Gremlin', () => {
  const e = cena({ campo: [[0, 'The Unluckiest Planeswalker']], mao: [[0, 'Shock']] });
  ativaLeal(e, 'The Unluckiest Planeswalker', 1); resolveTudo(e, (q: any) => q.tipo === 'escolha' ? q.ops.findIndex((o: any) => o.v === 'R') : -1);
  joga(e, 'Shock'); igual(fichas(e, 0).length, 0);
});
prova('The Unluckiest Planeswalker', '−3: descarta a mão, compra o dobro das Auras que você controla; cada Aura presa a você passa a um oponente à sua escolha', () => {
  const e = cena({ jogs: 3, campo: [[0, 'The Unluckiest Planeswalker'], [0, 'Forest']], mao: [[0, 'Shock'], [0, 'Grizzly Bears']] });
  const f = objN(e, 0, 'Forest'); presa(e, 0, 'Bigger on the Inside', f); const c = maldicao(e, 1, 'Curse of Vitality', 0);
  ativaLeal(e, 'The Unluckiest Planeswalker', -3); resolveTudo(e, (q: any) => q.tipo === 'jogador' ? q.ops.findIndex((o: any) => o.jog === 2) : -1);
  igual(naZona(e, 0, 'cemiterio').sort(), ['Grizzly Bears', 'Shock'], 'descartou a mão'); igual(mao(e, 0), 2, '1 Aura minha: compra 2');
  igual(c.encJog, 2, 'a maldição que estava em mim foi para o oponente escolhido');
});
for (const bate of [true, false]) prova("Jaya's Phoenix", bate ? 'dano de combate a jogador: a próxima habilidade de lealdade que você ativar neste turno é copiada' : 'sem dano de combate: nada é copiado', () => {
  const e = cena({ campo: [[0, "Jaya's Phoenix"], [0, 'The Unluckiest Planeswalker']], mao: [[0, 'Mountain']] }); const p = objN(e, 0, 'The Unluckiest Planeswalker'), l0 = p.marc.loyalty;
  if (bate) { ataca(e, "Jaya's Phoenix"); igual(e.jogs[1].vida, 37, 'a Fênix bateu'); } else andaAte(e, 'principal2', (q: any) => q.tipo === 'atacar' ? q.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  ativaLeal(e, 'The Unluckiest Planeswalker', 1); resolveTudo(e, (q: any) => q.tipo === 'escolha' ? q.ops.findIndex((o: any) => o.v === 'R') : -1);
  igual(reserva(e, 0), bate ? 2 : 1, 'a cópia do +1 também dá mana'); igual(p.marc.loyalty - l0, 1, 'só a original paga');
});
