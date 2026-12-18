// src/motor/testes/prova/banco30-lote25.test.ts — T69 lote 25: banco de 30 por frequência (Santuários/Shrines: Go-Shintai,
// Honden, Sanctum; encantadoras: Mesa Enchantress, Satyr Enchanter, Enchantress's Presence, Sythis, Sigil of the Empty Throne,
// Jukai Naturalist, Destiny Spinner, Dryad of the Ilysian Grove, Weaver of Harmony; tutores e proteção de encantamento:
// Idyllic Tutor, Sterling Grove, Shrine Steward, Greater Auramancy; imposto de ataque: Ghostly Prison, Propaganda, Sphere of Safety).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, andaAte, mais1, tipos, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const pagar = (p: any) => p.ops.findIndex((o: any) => o.a === 'pagar');
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-1)].n;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
/** do passo final do oponente até a minha etapa de compra: a manutenção passa (gatilhos de manutenção) */
const manutencao = (campo: any[], f = (_p: any) => -1, extra: any = {}) => {
  const e = cena({ campo, passo: 'final', ...extra }); e.turno.ativo = (extra.jogs || 2) - 1; andaAte(e, 'compra', f); return e;
};
/** até a minha 1ª fase principal, resolvendo o gatilho de "início da fase principal" */
const principal = (campo: any[], f = (_p: any) => -1, extra: any = {}) => {
  const e = manutencao(campo, f, extra); M.avancar(e); resolveTudo(e, f); return e;
};
/** da 1ª principal até o meu passo final (gatilhos de "início do seu passo final" resolvidos) */
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f);
};

// ---------- Honden (manutenção, por Santuário) ----------
prova('Honden of Cleansing Fire', 'manutenção: 2 de vida por Santuário (com 2 Hondens: 4)', () => {
  const e = manutencao([[0, 'Honden of Cleansing Fire'], [0, 'Honden of Life\'s Web']]); igual(e.jogs[0].vida, 44);
});
prova('Honden of Seeing Winds', 'manutenção: compra 1 por Santuário', () => {
  const e = cena({ campo: [[0, 'Honden of Seeing Winds'], [0, 'Honden of Cleansing Fire']], passo: 'final' }); e.turno.ativo = 1;
  const m0 = mao(e); andaAte(e, 'compra'); igual(mao(e) - m0, 2, '2 Santuários: 2 cartas');
});
prova('Honden of Infinite Rage', 'manutenção: dano igual aos Santuários em qualquer alvo', () => {
  const e = manutencao([[0, 'Honden of Infinite Rage'], [0, 'Honden of Cleansing Fire'], [0, 'Honden of Seeing Winds']], alvoJ(1));
  igual(e.jogs[1].vida, 37);
});
prova('Honden of Life\'s Web', 'manutenção: um Espírito 1/1 por Santuário', () => {
  const e = manutencao([[0, 'Honden of Life\'s Web'], [0, 'Honden of Cleansing Fire']]);
  const f = fichas(e); igual(f.length, 2); ok(f.every((o: any) => pt(e, o).join() === '1,1'), '1/1');
});
prova('Honden of Night\'s Reach', 'manutenção: o oponente alvo descarta 1 por Santuário', () => {
  const e = manutencao([[0, 'Honden of Night\'s Reach'], [0, 'Honden of Cleansing Fire']], alvoJ(1), { mao: [[1, 'Forest'], [1, 'Island'], [1, 'Plains']] });
  igual(mao(e, 1), 1); igual(naZona(e, 1, 'cemiterio').length, 2);
});

// ---------- Sanctum ----------
prova('Sanctum of Stone Fangs', '1ª principal: cada oponente perde X, você ganha X uma vez (X = Santuários)', () => {
  const e = principal([[0, 'Sanctum of Stone Fangs'], [0, 'Honden of Life\'s Web']], () => -1, { jogs: 3 });
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [42, 38, 38]);
});
prova('Sanctum of Calm Waters', '1ª principal: pode comprar X; se comprar, descarta 1', () => {   // conserto-sanctum @ 93064ff8
  const e = cena({ campo: [[0, 'Sanctum of Calm Waters'], [0, 'Honden of Life\'s Web']], passo: 'final' }); e.turno.ativo = 1;
  andaAte(e, 'compra'); const m0 = mao(e), c0 = naZona(e, 0, 'cemiterio').length; M.avancar(e); resolveTudo(e, sim);
  igual(mao(e) - m0, 2, '1 da etapa de compra + 2 do Sanctum − 1 descartada'); igual(naZona(e, 0, 'cemiterio').length - c0, 1, 'uma no cemitério');
});
prova('Sanctum of Fruitful Harvest', '1ª principal: X manas de uma cor', () => {
  const e = principal([[0, 'Sanctum of Fruitful Harvest'], [0, 'Honden of Life\'s Web'], [0, 'Honden of Cleansing Fire']]);
  ok(Object.values(e.jogs[0].reserva).some((v: any) => v === 3), '3 manas de uma cor na reserva: ' + JSON.stringify(e.jogs[0].reserva));
});
prova('Sanctum of Shattered Heights', '{1}, descarta terreno: X de dano em criatura', () => {
  const e = cena({ campo: [[0, 'Sanctum of Shattered Heights'], [0, 'Honden of Life\'s Web'], [0, 'Wastes'], [1, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Sanctum of Shattered Heights'); resolveTudo(e, ou(pega(e, 'Forest', 0), pega(e, 'Grizzly Bears')));
  ok(!noCampo(e, 1).includes('Grizzly Bears'), '2 de dano matou o urso'); igual(naZona(e, 0, 'cemiterio'), ['Forest']);
});
prova('Sanctum of Tranquil Light', '{5}{W} menos {1} por Santuário: vira a criatura alvo', () => {
  const e = cena({ campo: [[0, 'Sanctum of Tranquil Light'], [0, 'Honden of Life\'s Web'], ...terrenos(4, 0, 'Plains'), [1, 'Grizzly Bears']] });
  M.avancar(e); ativa(e, 'Sanctum of Tranquil Light'); resolveTudo(e, pega(e, 'Grizzly Bears'));
  ok(objN(e, 1, 'Grizzly Bears').virada, 'urso virado com 4 terras (2 Santuários)');
});
prova('Sanctum of All', 'manutenção: busca um Santuário no grimório e põe no campo', () => {
  const e = cena({ campo: [[0, 'Sanctum of All']], passo: 'final' }); e.turno.ativo = 1; noGrim(e, 'Honden of Life\'s Web');
  andaAte(e, 'compra', ou(sim, pega(e, 'Honden of Life\'s Web'))); ok(noCampo(e, 0).includes('Honden of Life\'s Web'), 'Honden no campo');
});
prova('Sanctum of All', 'manutenção: ou no cemitério', () => {
  const e = cena({ campo: [[0, 'Sanctum of All']], passo: 'final' }); e.turno.ativo = 1; noCemit(e, 'Honden of Life\'s Web');
  andaAte(e, 'compra', ou(sim, pega(e, 'Honden of Life\'s Web'))); ok(noCampo(e, 0).includes('Honden of Life\'s Web'), 'Honden no campo');
});
prova('Sanctum of All', 'com 6 Santuários, gatilho de outro Santuário dispara mais uma vez', () => {
  const e = manutencao([[0, 'Sanctum of All'], [0, 'Honden of Cleansing Fire'], [0, 'Sanctum of Stone Fangs'], [0, 'Sanctum of Calm Waters'],
    [0, 'Sanctum of Tranquil Light'], [0, 'Sanctum of Shattered Heights']]);
  igual(e.jogs[0].vida, 64, 'Cleansing Fire duas vezes: 2 × 12');
});

// ---------- Go-Shintai (passo final, pagando {1}) ----------
prova('Go-Shintai of Shared Purpose', 'passo final: paga {1}, um Espírito 1/1 por Santuário', () => {
  const e = cena({ campo: [[0, 'Go-Shintai of Shared Purpose'], [0, 'Honden of Cleansing Fire'], [0, 'Wastes']], passo: 'principal2' });
  passoFinal(e, ou(sim, pagar)); igual(fichas(e).length, 2);
});
prova('Go-Shintai of Boundless Vigor', 'passo final: paga {1}, +1/+1 por Santuário no Santuário alvo; atropelar', () => {
  const e = cena({ campo: [[0, 'Go-Shintai of Boundless Vigor'], [0, 'Honden of Cleansing Fire'], [0, 'Wastes']], passo: 'principal2' });
  const g = objN(e, 0, 'Go-Shintai of Boundless Vigor'); ok(M.temKw(e, g, 'atropelar'), 'atropelar');
  passoFinal(e, ou(sim, pagar, pega(e, 'Go-Shintai of Boundless Vigor'))); igual(mais1(g), 2);
});
prova('Go-Shintai of Hidden Cruelty', 'passo final: paga {1}, destrói criatura com resistência ≤ Santuários', () => {
  const e = cena({ campo: [[0, 'Go-Shintai of Hidden Cruelty'], [0, 'Honden of Cleansing Fire'], [0, 'Wastes'], [1, 'Grizzly Bears']], passo: 'principal2' });
  ok(M.temKw(e, objN(e, 0, 'Go-Shintai of Hidden Cruelty'), 'toqueMortifero'), 'toque mortífero');
  passoFinal(e, ou(sim, pagar, pega(e, 'Grizzly Bears'))); ok(!noCampo(e, 1).includes('Grizzly Bears'), 'urso destruído');
});
prova('Go-Shintai of Lost Wisdom', 'passo final: paga {1}, jogador alvo moe X', () => {
  const e = cena({ campo: [[0, 'Go-Shintai of Lost Wisdom'], [0, 'Honden of Cleansing Fire'], [0, 'Wastes']], passo: 'principal2' }); const g0 = grim(e, 1);
  ok(M.temKw(e, objN(e, 0, 'Go-Shintai of Lost Wisdom'), 'voar'), 'voa');
  passoFinal(e, ou(sim, pagar, alvoJ(1))); igual(g0 - grim(e, 1), 2);
});
prova('Go-Shintai of Ancient Wars', 'passo final: paga {1}, X de dano no jogador alvo', () => {
  const e = cena({ campo: [[0, 'Go-Shintai of Ancient Wars'], [0, 'Honden of Cleansing Fire'], [0, 'Wastes']], passo: 'principal2' });
  ok(M.temKw(e, objN(e, 0, 'Go-Shintai of Ancient Wars'), 'primeiroAtaque'), 'primeiro golpe');
  passoFinal(e, ou(sim, pagar, alvoJ(1))); igual(e.jogs[1].vida, 38);
});
prova('Go-Shintai of Life\'s Origin', 'ele ou outro Santuário não-ficha entra: ficha Santuário 1/1', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, 'Go-Shintai of Life\'s Origin']] }); joga(e, 'Go-Shintai of Life\'s Origin');
  igual(fichas(e).length, 1, 'uma ficha ao entrar'); ok(M.temTipo(e, fichas(e)[0], 'Enchantment'), 'ficha é encantamento');
  const s = cena({ campo: [[0, 'Go-Shintai of Life\'s Origin'], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Go-Shintai of Boundless Vigor']] });
  joga(s, 'Go-Shintai of Boundless Vigor'); igual(fichas(s).length, 1, 'outro Santuário: mais uma');
});
prova('Go-Shintai of Life\'s Origin', '{W}{U}{B}{R}{G}, {T}: devolve encantamento do cemitério ao campo', () => {
  const e = cena({ campo: [[0, 'Go-Shintai of Life\'s Origin'], [0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Forest']] });
  noCemit(e, 'Ghostly Prison'); M.avancar(e); ativa(e, 'Go-Shintai of Life\'s Origin'); resolveTudo(e, pega(e, 'Ghostly Prison'));
  ok(noCampo(e, 0).includes('Ghostly Prison'), 'Prison no campo');
});
prova('Shrine Steward', 'ao entrar: busca uma Aura ou um Santuário para a mão', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, 'Shrine Steward']] }); noGrim(e, 'Honden of Life\'s Web');
  joga(e, 'Shrine Steward', ou(sim, pega(e, 'Honden of Life\'s Web'))); igual(naZona(e, 0, 'mao'), ['Honden of Life\'s Web']);
});

// ---------- encantadoras ----------
for (const [t, cor] of [['Enchantress\'s Presence', 'Forest'], ['Satyr Enchanter', 'Forest'], ['Mesa Enchantress', 'Plains']] as const) {
  prova(t, 'conjurar encantamento: compra 1', () => {
    const e = cena({ campo: [[0, t], ...terrenos(2, 0, cor), [0, 'Plains']], mao: [[0, 'Ghostly Prison']] });
    joga(e, 'Ghostly Prison', sim); igual(mao(e), 1);
    const s = cena({ campo: [[0, t], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); joga(s, 'Grizzly Bears', sim); igual(mao(s), 0, 'criatura não');
  });
}
prova('Sythis, Harvest\'s Hand', 'conjurar encantamento: ganha 1 e compra 1', () => {
  const e = cena({ campo: [[0, 'Sythis, Harvest\'s Hand'], ...terrenos(3, 0, 'Plains')], mao: [[0, 'Ghostly Prison']] });
  joga(e, 'Ghostly Prison'); igual([mao(e), e.jogs[0].vida], [1, 41]);
});
prova('Sigil of the Empty Throne', 'conjurar encantamento: Anjo 4/4 que voa', () => {
  const e = cena({ campo: [[0, 'Sigil of the Empty Throne'], ...terrenos(3, 0, 'Plains')], mao: [[0, 'Ghostly Prison']] });
  joga(e, 'Ghostly Prison'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 4]); ok(M.temKw(e, f[0], 'voar'), 'voa');
});
prova('Jukai Naturalist', 'encantamento custa {1} a menos; vínculo com a vida', () => {
  const e = cena({ campo: [[0, 'Jukai Naturalist'], ...terrenos(2, 0, 'Plains')], mao: [[0, 'Ghostly Prison'], [0, 'Hill Giant']] });
  ok(M.temKw(e, objN(e, 0, 'Jukai Naturalist'), 'vinculoVida'), 'vínculo');
  ok(podeConjurar(e, 'Ghostly Prison'), 'Prison com 2 terras'); ok(!podeConjurar(e, 'Hill Giant'), 'criatura não fica mais barata');
});
prova('Destiny Spinner', 'suas mágicas de criatura e encantamento não podem ser anuladas', () => {
  const e = cena({ campo: [[0, 'Destiny Spinner']], mao: [[0, 'Grizzly Bears'], [0, 'Ghostly Prison'], [0, 'Lightning Bolt'], [1, 'Hill Giant']] });
  const id = (n: string) => Object.values(e.objs).find((o: any) => o.n === n && o.zona === 'mao')!.id as number;
  const ids = ['Grizzly Bears', 'Ghostly Prison', 'Lightning Bolt', 'Hill Giant'].map(id); for (const i of ids) M.mover(e, i, 'pilha');
  igual(ids.map(i => M.anular(e, i)), [false, false, true, true], 'só criatura/encantamento seus ficam');
});
prova('Destiny Spinner', '{3}{G}: terreno seu vira X/X atropelar e ímpeto (X = encantamentos)', () => {
  const e = cena({ campo: [[0, 'Destiny Spinner'], [0, 'Ghostly Prison'], ...terrenos(4, 0, 'Forest'), [0, 'Wastes']] });
  M.avancar(e); ativa(e, 'Destiny Spinner'); resolveTudo(e, pega(e, 'Wastes'));
  const w = objN(e, 0, 'Wastes'); ok(M.temTipo(e, w, 'Creature') && M.temTipo(e, w, 'Land'), 'criatura e terreno');
  igual(pt(e, w), [2, 2]); ok(M.temKw(e, w, 'atropelar') && M.temKw(e, w, 'pressa'), 'atropelar e ímpeto');
});
prova('Dryad of the Ilysian Grove', 'um terreno a mais por turno; seus terrenos são de todo tipo básico', () => {
  const e = cena({ campo: [[0, 'Dryad of the Ilysian Grove'], [0, 'Wastes']], mao: [[0, 'Forest'], [0, 'Island']] });
  const w = objN(e, 0, 'Wastes'); ok(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].every(t => (M.dadoDe(e, w).sub || []).includes(t)), 'Wastes tem os 5 tipos');
  for (const n of ['Forest', 'Island']) { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); }
  ok(noCampo(e, 0).includes('Forest') && noCampo(e, 0).includes('Island'), 'jogou dois terrenos');
});
prova('Weaver of Harmony', 'outras criaturas-encantamento suas +1/+1', () => {
  const e = cena({ campo: [[0, 'Weaver of Harmony'], [0, 'Destiny Spinner'], [0, 'Grizzly Bears']] });
  igual(pt(e, objN(e, 0, 'Destiny Spinner')), [3, 4]); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]); igual(pt(e, objN(e, 0, 'Weaver of Harmony')), [2, 2], 'ele mesmo não');
});

// ---------- tutores e proteção ----------
prova('Idyllic Tutor', 'busca um encantamento para a mão', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, 'Idyllic Tutor']] }); noGrim(e, 'Ghostly Prison'); noGrim(e, 'Grizzly Bears');
  joga(e, 'Idyllic Tutor', pega(e, 'Ghostly Prison')); igual(naZona(e, 0, 'mao'), ['Ghostly Prison']);
});
prova('Sterling Grove', '{1}, sacrifica: busca encantamento e põe no topo', () => {
  const e = cena({ campo: [[0, 'Sterling Grove'], [0, 'Wastes']] }); noGrim(e, 'Ghostly Prison'); noGrim(e, 'Forest');
  M.avancar(e); ativa(e, 'Sterling Grove'); resolveTudo(e, pega(e, 'Ghostly Prison'));
  igual(topo(e), 'Ghostly Prison'); ok(!noCampo(e, 0).includes('Sterling Grove'), 'sacrificado');
});
for (const t of ['Sterling Grove', 'Greater Auramancy']) {
  prova(t, 'seus outros encantamentos têm manto: Disenchant só acerta ele mesmo', () => {
    const e = cena({ campo: [[1, t], [1, 'Ghostly Prison'], ...terrenos(2, 0, 'Plains')], mao: [[0, 'Disenchant']] });
    M.avancar(e); conj(e, 'Disenchant');
    if (e.perg && e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Ghostly Prison'), 'Prison não é alvo');
    resolveTudo(e); ok(noCampo(e, 1).includes('Ghostly Prison'), 'Prison fica'); ok(!noCampo(e, 1).includes(t), t + ' destruído');
  });
}
prova('Greater Auramancy', 'criatura encantada sua tem manto', () => {
  const e = cena({ campo: [[0, 'Greater Auramancy'], [0, 'Destiny Spinner'], [0, 'Grizzly Bears']] });
  ok(M.temKw(e, objN(e, 0, 'Destiny Spinner'), 'manto'), 'criatura-encantamento é "outro encantamento": manto');
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'manto'), 'urso sem Aura: sem manto');
});

// ---------- imposto de ataque ----------
/** declara todo ataque que for oferecido */
const todasAtacam = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'atacar') : -1;
for (const t of ['Ghostly Prison', 'Propaganda']) {
  prova(t, 'atacar você custa {2} por criatura', () => {
    const e = cena({ campo: [[1, t], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')] });
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
    igual(e.perg && e.perg.tipo, 'custoCombate', 'pergunta o custo'); igual(e.perg.ctx.custo, { g: 2, p: [] });
    M.responder(e, pagar(e.perg)); andaAte(e, 'principal2'); igual(e.jogs[1].vida, 38);
    const s = cena({ campo: [[1, t], [0, 'Grizzly Bears'], [0, 'Wastes']] }); andaAte(s, 'principal2', todasAtacam); igual(s.jogs[1].vida, 40, 'sem {2}, não ataca');
  });
}
prova('Sphere of Safety', 'atacar você custa {X} por criatura (X = encantamentos do defensor)', () => {
  const e = cena({ campo: [[1, 'Sphere of Safety'], [1, 'Honden of Life\'s Web'], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  igual(e.perg && e.perg.tipo, 'custoCombate', 'pergunta o custo'); igual(e.perg.ctx.custo.g, 2, '2 encantamentos: {2}');
  M.responder(e, pagar(e.perg)); andaAte(e, 'principal2'); igual(e.jogs[1].vida, 38);
});
void mais1; void podeConjurar;
