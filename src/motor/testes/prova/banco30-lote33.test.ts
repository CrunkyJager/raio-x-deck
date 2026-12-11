// src/motor/testes/prova/banco30-lote33.test.ts — T69 lote 33: banco de 30 por frequência (rodas de compra: Prosperity, Peer
// into the Abyss, Echo of Eons, Winds of Change, Whispering Madness, Dark Deal, Wheel and Deal, Teferi's Puzzle Box; Anjos e
// ganho de vida; Land Tax, Luminarch Ascension, Cleansing Nova; Devoted Druid, Steam-Kin, Young Pyromancer, Rhythm of the Wild;
// redutores Pearl Medallion e Starnheim Aspirant; Myriad Landscape, Seraph Sanctuary). O esperado vem do texto Oracle
// (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG33;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, loga(f)); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** os modos vêm um por pergunta (a segunda traz 'pronto'): pega o primeiro de `ms` ainda oferecido, senão 'pronto' */
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Food');
const comida = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const reserva = (e: any, j = 0) => e.jogs[j].reserva || {};
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (n: string, campo: any[] = []) => { const e = cena({ campo, mao: [[0, n]] }); jogaTerreno(e, n); ok(objN(e, 0, n).virada, 'entra virado'); return e; };
const entraDesvirado = (n: string, campo: any[] = [], f = (_p: any) => -1, mao2: any[] = []) => { const e = cena({ campo, mao: [[0, n], ...mao2] }); jogaTerreno(e, n, f); ok(!objN(e, 0, n).virada, 'entra desvirado'); return e; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const desvira = (o: any) => Object.assign(o, { virada: false });
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
/** o oponente compra n (efeito direto do motor), e as habilidades disparadas resolvem */
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
/** o oponente descarta a carta `n` da mão dele (posta antes com e.por) */
const opDescarta = (e: any, n: string, f = (_p: any) => -1) => { const id = e.por(1, n, { zona: 'mao' }).id; M.descartar(e, 1, [id], { efeito: true }); segue(e); resolveTudo(e, loga(f)); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
/** ganha q de vida (efeito direto do motor) e as disparadas resolvem */
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
/** o meu próximo turno: passa pelo do oponente e para no passo pedido */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); andaAte(e, passo, loga(f)); igual(e.turno.ativo, 0); };

// ---------- rodas de compra ----------
prova('Prosperity', 'cada jogador compra X', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Prosperity']] }); const o0 = mao(e, 1);
  joga(e, 'Prosperity', xIgual(2)); igual(mao(e), 2, 'eu: 2'); igual(mao(e, 1) - o0, 2, 'oponente: 2');
});
prova('Peer into the Abyss', 'jogador alvo compra metade do grimório e perde metade da vida (arredonda para cima)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Peer into the Abyss']] }); const g = grim(e, 1), m0 = mao(e, 1);
  e.jogs[1].vida = 39; joga(e, 'Peer into the Abyss', alvoJ(1)); igual(g - grim(e, 1) - (e.turno.ativo === 1 ? 1 : 0), Math.ceil(g / 2), 'metade do grimório (' + g + ' antes, ' + grim(e, 1) + ' depois, turno de ' + e.turno.ativo + ' ' + e.turno.passo + ')'); igual(vida(e, 1), 19, '39 perde 20');
});
prova('Echo of Eons', 'cada um embaralha mão e cemitério no grimório e compra sete; flashback {2}{U}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Echo of Eons'], [0, 'Hill Giant']] }); naMaoDe(e, 1, 'Grizzly Bears'); noCemit(e, 'Forest'); noCemit(e, 'Forest', 1);
  joga(e, 'Echo of Eons'); igual(mao(e), 7); igual(mao(e, 1), 7); ok(!naZona(e, 0, 'cemiterio').includes('Forest') && !naZona(e, 1, 'cemiterio').includes('Forest'), 'cemitérios voltaram');
  ok(naZona(e, 0, 'cemiterio').includes('Echo of Eons'), 'Echo no cemitério');
  const f = cena({ campo: [[0, 'Island'], ...terrenos(2, 0, 'Wastes')] }); noCemit(f, 'Echo of Eons'); ok(podeConjurar(f, 'Echo of Eons'), 'flashback com 3 manas');
});
prova('Winds of Change', 'cada um embaralha a mão no grimório e compra o mesmo tanto', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Winds of Change'], [0, 'Hill Giant'], [0, 'Grizzly Bears']] }); naMaoDe(e, 1, 'Grizzly Bears', 'Hill Giant', 'Forest');
  joga(e, 'Winds of Change'); igual(mao(e), 2); igual(mao(e, 1), 3);
});
prova('Whispering Madness', 'cada um descarta a mão e compra o maior número descartado', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Whispering Madness'], [0, 'Hill Giant']] }); naMaoDe(e, 1, 'Grizzly Bears', 'Hill Giant', 'Forest');
  joga(e, 'Whispering Madness'); igual(mao(e), 3, 'eu descartei 1, compro 3'); igual(mao(e, 1), 3); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'descartado');
});
prova('Dark Deal', 'cada um descarta a mão e compra esse tanto menos um', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Dark Deal'], [0, 'Hill Giant'], [0, 'Grizzly Bears']] }); naMaoDe(e, 1, 'Grizzly Bears', 'Hill Giant', 'Forest');
  joga(e, 'Dark Deal'); igual(mao(e), 1); igual(mao(e, 1), 2); ok(naZona(e, 1, 'cemiterio').includes('Forest'), 'oponente descartou');
});
prova('Wheel and Deal', 'oponentes alvo descartam a mão e compram sete; você compra 1', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Wheel and Deal'], [0, 'Hill Giant']] }); naMaoDe(e, 1, 'Grizzly Bears', 'Forest');
  joga(e, 'Wheel and Deal', ou(alvoJ(1), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(mao(e, 1), 7); igual(mao(e), 2, 'minha mão fica e compro 1'); ok(naZona(e, 1, 'cemiterio').includes('Forest'), 'descartou');
});
prova("Teferi's Puzzle Box", 'na compra de cada jogador: mão para o fundo e compra o mesmo tanto', () => {
  const e = cena({ campo: [[0, "Teferi's Puzzle Box"]], mao: [[0, 'Hill Giant'], [0, 'Grizzly Bears']] }); meuProximo(e, 'compra'); andaAte(e, 'principal1');
  igual(mao(e), 3, '2 trocadas + a compra normal'); ok(!naZona(e, 0, 'mao').includes('Hill Giant'), 'Giant foi para o fundo'); igual(e.jogs[0].zonas.grimorio[0] !== undefined, true);
});
// ---------- Anjos e ganho de vida ----------
prova('Archangel of Thune', 'voar, vínculo; ganhou vida: +1/+1 em cada criatura sua', () => {
  const e = cena({ campo: [[0, 'Archangel of Thune'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const a = objN(e, 0, 'Archangel of Thune');
  ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'vinculoVida'), 'voar e vínculo'); ganha(e, 2);
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1); igual(mais1(a), 1); igual(mais1(objN(e, 1, 'Hill Giant')), 0, 'do oponente não');
});
prova('Exemplar of Light', 'ganhou vida: +1/+1 nele; marcador nele: compra 1 (uma vez por turno)', () => {
  const e = cena({ campo: [[0, 'Exemplar of Light']] }); const a = objN(e, 0, 'Exemplar of Light'); ok(M.temKw(e, a, 'voar'), 'voar');
  ganha(e, 1); igual(mais1(a), 1); igual(mao(e), 1, 'comprou'); ganha(e, 1); igual(mais1(a), 2); igual(mao(e), 1, 'só uma vez por turno');
});
prova('Resplendent Angel', 'fim do turno: ganhou 5+ de vida, Anjo 4/4 voar e vigilância; {3}{W}{W}{W}: +2/+2 e vínculo', () => {
  const e = cena({ campo: [[0, 'Resplendent Angel']] }); ganha(e, 5); andaAte(e, 'final'); segue(e); resolveTudo(e);
  const t = fichas(e).find((o: any) => o.n === 'Angel' || (M.dadoDe(e, o).sub || []).includes('Angel')); ok(t, 'Anjo criado'); igual(pt(e, t), [4, 4]); ok(M.temKw(e, t, 'voar') && M.temKw(e, t, 'vigilancia'), 'voar e vigilância');
  const f = cena({ campo: [[0, 'Resplendent Angel']] }); ganha(f, 4); andaAte(f, 'final'); segue(f); resolveTudo(f); igual(fichas(f).length, 0, 'com 4 não');
  const g = cena({ campo: [[0, 'Resplendent Angel'], ...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Wastes')] }); M.avancar(g); ativa(g, 'Resplendent Angel'); resolveTudo(g);
  const r = objN(g, 0, 'Resplendent Angel'); igual(pt(g, r), [5, 5]); ok(M.temKw(g, r, 'vinculoVida'), 'vínculo');
});
prova('Segovian Angel', 'voar e vigilância', () => { const e = cena({ campo: [[0, 'Segovian Angel']] }); const a = objN(e, 0, 'Segovian Angel'); igual(pt(e, a), [1, 1]); ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'vigilancia')); });
prova('Angel of Finality', 'entra: exila o cemitério do jogador alvo', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Angel of Finality']] }); noCemit(e, 'Hill Giant', 1); noCemit(e, 'Forest', 1); noCemit(e, 'Forest', 0);
  joga(e, 'Angel of Finality', alvoJ(1)); igual(naZona(e, 1, 'cemiterio').length, 0); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado'); ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'o meu fica');
});
prova('Thraben Watcher', 'outras criaturas suas que não são ficha: +1/+1 e vigilância', () => {
  const e = cena({ campo: [[0, 'Thraben Watcher'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const t = M.criarFicha(e, 0, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'] } as any);
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'vigilancia'), 'vigilância'); igual(pt(e, objN(e, 0, 'Thraben Watcher')), [2, 2], 'ele não');
  igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3], 'do oponente não'); const tk = fichas(e)[0] || t; ok(!M.temKw(e, tk, 'vigilancia'), 'ficha não');
});
prova('Seraph Sanctuary', 'entra: ganha 1; Anjo seu entra: ganha 1; {T}: {C}', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, 'Seraph Sanctuary'], [0, 'Segovian Angel']] }); jogaTerreno(e, 'Seraph Sanctuary'); igual(vida(e, 0), 41);
  ok(tem(pacotes(e, objN(e, 0, 'Seraph Sanctuary')), 'C'), '{C}'); joga(e, 'Segovian Angel'); igual(vida(e, 0), 42, 'Anjo entrou');
});
prova('Starnheim Aspirant', 'Anjos custam {2} a menos', () => {
  const e = cena({ campo: [[0, 'Starnheim Aspirant'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Thraben Watcher'], [0, 'Hill Giant']] });
  ok(podeConjurar(e, 'Thraben Watcher'), 'Watcher {2}{W}{W} com WW'); ok(!podeConjurar(e, 'Hill Giant'), 'Giant não é Anjo');
});
// ---------- encantamentos brancos ----------
prova('Land Tax', 'na sua manutenção, se oponente tem mais terrenos: até 3 básicos para a mão', () => {
  const e = cena({ campo: [[0, 'Land Tax'], [0, 'Plains'], ...terrenos(2, 1, 'Forest')] }); noGrim(e, 'Plains'); noGrim(e, 'Plains'); noGrim(e, 'Plains'); noGrim(e, 'Plains');
  const m0 = mao(e); meuProximo(e, 'manutencao'); andaAte(e, 'principal1', ou(sim, pega(e, 'Plains')));
  igual(mao(e) - m0, 4, '3 básicos + compra'); igual(naZona(e, 0, 'mao').filter(n => n === 'Plains').length >= 3, true, 'três Plains: ' + naZona(e, 0, 'mao'));
  const f = cena({ campo: [[0, 'Land Tax'], [0, 'Plains'], [1, 'Forest']] }); const n0 = mao(f); meuProximo(f, 'manutencao'); andaAte(f, 'principal1', sim); igual(mao(f) - n0, 1, 'mesma quantidade: nada');
});
prova('Luminarch Ascension', 'fim do turno do oponente sem perder vida: marcador de missão; com 4+: {1}{W} Anjo 4/4 voar', () => {
  const e = cena({ campo: [[0, 'Luminarch Ascension']] }); const l = objN(e, 0, 'Luminarch Ascension'); andaAte(e, 'compra'); andaAte(e, 'final'); igual(e.turno.ativo, 1); segue(e); resolveTudo(e, sim);
  igual(l.marc?.quest || 0, 1, 'um marcador');
  const f = cena({ campo: [[0, 'Luminarch Ascension', { obj: { marc: { quest: 3 } } }], [0, 'Plains'], [0, 'Wastes']] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Luminarch Ascension'), 'com 3 não ativa');
  const g = cena({ campo: [[0, 'Luminarch Ascension', { obj: { marc: { quest: 4 } } }], [0, 'Plains'], [0, 'Wastes']] }); M.avancar(g); ativa(g, 'Luminarch Ascension'); resolveTudo(g);
  const t = fichas(g)[0]; ok(t, 'ficha'); igual(pt(g, t), [4, 4]); ok(M.temKw(g, t, 'voar'), 'voar');
});
prova('Cleansing Nova', 'modo: destrói todas as criaturas, ou todos os artefatos e encantamentos', () => {
  const ini = () => cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Land Tax']], mao: [[0, 'Cleansing Nova']] });
  const e = ini(); joga(e, 'Cleansing Nova', modos(0)); igual(noCampo(e).filter(n => ['Grizzly Bears', 'Hill Giant'].includes(n)).length, 0, 'criaturas foram'); ok(noCampo(e).includes('Sol Ring'), 'Sol Ring fica');
  const f = ini(); joga(f, 'Cleansing Nova', modos(1)); ok(!noCampo(f).includes('Sol Ring') && !noCampo(f).includes('Land Tax'), 'artefato e encantamento foram'); ok(noCampo(f).includes('Hill Giant'), 'Giant fica');
});
// ---------- verde e vermelho ----------
prova('Devoted Druid', '{T}: {G}; marcador −1/−1: desvira', () => {
  const e = cena({ campo: [[0, 'Devoted Druid', { virada: true }]] }); const d = objN(e, 0, 'Devoted Druid'); M.avancar(e); ativa(e, 'Devoted Druid'); resolveTudo(e);
  ok(!d.virada, 'desvirou'); igual(d.marc?.['-1/-1'] || 0, 1); igual(pt(e, d), [-1, 1]); ok(tem(pacotes(e, d), 'G'), '{G}');
});
prova('Runaway Steam-Kin', 'mágica vermelha: +1/+1 (até 3); tira 3: {R}{R}{R}', () => {
  const e = cena({ campo: [[0, 'Runaway Steam-Kin'], ...terrenos(4)], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']] }); const s = objN(e, 0, 'Runaway Steam-Kin');
  for (let i = 0; i < 4; i++) joga(e, 'Lightning Bolt', alvoJ(1)); igual(mais1(s), 3, 'para em 3'); igual(vida(e, 1), 28);
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && o.id === s.id); ok(k >= 0, 'mana oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 300));
  M.responder(e, k, () => true); igual(reserva(e).R, 3, '{R}{R}{R}'); igual(mais1(s), 0, 'tirou os 3');
});
prova('Young Pyromancer', 'conjura instantânea/feitiço: Elemental 1/1 vermelho', () => {
  const e = cena({ campo: [[0, 'Young Pyromancer'], ...terrenos(3)], mao: [[0, 'Lightning Bolt'], [0, 'Grizzly Bears']] }); joga(e, 'Lightning Bolt', alvoJ(1));
  const t = fichas(e); igual(t.length, 1); igual(pt(e, t[0]), [1, 1]); ok((M.dadoDe(e, t[0]).sub || []).includes('Elemental'), 'Elemental');
});
prova('Rhythm of the Wild', 'criaturas não-ficha suas entram com +1/+1 ou ímpeto (tumulto)', () => {
  const e = cena({ campo: [[0, 'Rhythm of the Wild'], [0, 'Forest'], [0, 'Wastes'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], [0, 'Elvish Mystic']] });
  joga(e, 'Grizzly Bears', (p: any) => p.ops.findIndex((o: any) => /\+1\/\+1|marc/i.test(JSON.stringify(o)))); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'escolheu marcador');
  joga(e, 'Elvish Mystic', (p: any) => p.ops.findIndex((o: any) => /pressa|imped|haste/i.test(JSON.stringify(o)))); ok(M.temKw(e, objN(e, 0, 'Elvish Mystic'), 'pressa'), 'escolheu ímpeto');
});
// ---------- redutores e terrenos ----------
prova('Pearl Medallion', 'mágicas brancas custam {1} a menos', () => {
  const s = cena({ campo: [[0, 'Pearl Medallion'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Starnheim Aspirant'], [0, 'Hill Giant']] });
  ok(podeConjurar(s, 'Starnheim Aspirant'), 'Aspirant {2}{W} com WW'); ok(!podeConjurar(s, 'Hill Giant'), 'Giant {3}{R} não');
});
prova('Myriad Landscape', 'entra virado; {T}: {C}; {2},{T}, sacrifica: dois básicos do mesmo tipo virados', () => {
  const v = entraVirado('Myriad Landscape'); ok(tem(pacotes(v, desvira(objN(v, 0, 'Myriad Landscape'))), 'C'), '{C}');
  const e = cena({ campo: [[0, 'Myriad Landscape'], [0, 'Wastes'], [0, 'Wastes']] }); noGrim(e, 'Forest'); noGrim(e, 'Forest'); noGrim(e, 'Island');
  M.avancar(e); ativa(e, 'Myriad Landscape'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === 'Forest') || o.v === 'Forest'));
  ok(naZona(e, 0, 'cemiterio').includes('Myriad Landscape'), 'sacrificado'); const fs = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Forest');
  igual(fs.length, 2, 'dois Forest: ' + noCampo(e, 0)); ok(fs.every((o: any) => o.virada), 'virados'); ok(naZona(e, 0, 'grimorio').includes('Island'), 'Island fica');
});
// ---------- pedidos do SPIRITSEER (motor-faltas-112: barganha, 702.166) ----------
const barganha = (com: boolean, sac?: string) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.barganha === com)
  : p.tipo === 'custo' && sac ? p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && fichasOuObj(p, o, sac)) : -1;
let EST: any = null; const fichasOuObj = (_p: any, o: any, n: string) => EST.objs[o.id ?? o.o]?.n === n;
prova('Realm-Scorcher Hellkite', 'voar e ímpeto; barganha (ficha serve): ao entrar, 4 manas; sem barganha nada; {1}{R}: 1 de dano', () => {
  const e = EST = cena({ campo: terrenos(6) , mao: [[0, 'Realm-Scorcher Hellkite']] }); comida(e); e.cfg.log = true;
  M.avancar(e); conj(e, 'Realm-Scorcher Hellkite'); resolveTudo(e, ou(barganha(true, 'Food'), (p: any) => p.ops.findIndex((o: any) => o.a === 'cor')));
  igual(comidas(e).length, 0, 'a Comida (ficha) foi sacrificada'); const h = objN(e, 0, 'Realm-Scorcher Hellkite'); ok(h, 'no campo');
  ok(M.temKw(e, h, 'voar') && M.temKw(e, h, 'pressa'), 'voar e ímpeto'); const rec = e.log.filter((l: string) => /Hellkite|recebe|mana/.test(l)); const g = rec.findIndex((l: string) => /gatilho de Realm-Scorcher/.test(l)); igual(rec.slice(g + 1).filter((l: string) => /recebe [WUBRG]$/.test(l)).length, 4, 'barganhada: 4 manas: ' + rec.slice(-6).join(' | '));
  const f = EST = cena({ campo: terrenos(8), mao: [[0, 'Realm-Scorcher Hellkite']] }); comida(f); M.avancar(f); conj(f, 'Realm-Scorcher Hellkite'); resolveTudo(f, barganha(false));
  igual(comidas(f).length, 1, 'sem barganha: a Comida fica'); igual(Object.values<number>(reserva(f)).reduce((a, x) => a + x, 0), 0, 'sem mana');
  ativa(f, 'Realm-Scorcher Hellkite'); resolveTudo(f, alvoJ(1)); igual(vida(f, 1), 39, '{1}{R}: 1 de dano');
});
prova('Beseech the Mirror', 'busca e exila; barganhada: conjura de graça se VM ≤ 4, senão vai para a mão; sem barganha: para a mão', () => {
  const roda = (com: boolean, alvo: string) => {
    const e = EST = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, 'Land Tax']], mao: [[0, 'Beseech the Mirror']] }); noGrim(e, alvo);
    joga(e, 'Beseech the Mirror', ou(barganha(com, 'Land Tax'), pega(e, alvo), sim, (p: any) => p.ops.findIndex((o: any) => o.a === 'jogar' || o.a === 'conjurar')));
    return e;
  };
  const a = roda(true, 'Hill Giant'); ok(naZona(a, 0, 'cemiterio').includes('Land Tax'), 'barganhou o encantamento'); ok(noCampo(a, 0).includes('Hill Giant'), 'VM 4: conjurada de graça: ' + noCampo(a, 0));
  const b = roda(true, 'Archangel of Thune'); ok(naZona(b, 0, 'mao').includes('Archangel of Thune'), 'VM 5: vai para a mão'); ok(!noCampo(b, 0).includes('Archangel of Thune'), 'não conjurou');
  const c = roda(false, 'Hill Giant'); ok(noCampo(c, 0).includes('Land Tax'), 'sem barganha: Land Tax fica'); ok(naZona(c, 0, 'mao').includes('Hill Giant'), 'Giant na mão'); ok(!noCampo(c, 0).includes('Hill Giant'));
});
