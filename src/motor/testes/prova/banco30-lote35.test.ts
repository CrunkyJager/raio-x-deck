// src/motor/testes/prova/banco30-lote35.test.ts — T69 lote 35: banco de 30 por frequência (cemitério e moer: The Master,
// Vault 12, Teval, Colossal Grave-Reaver, Six, The Gitrog Monster; artefatos: Jan Jansen, Urza, Chief Artificer; terrenos: Hall
// of Heliod's Generosity, Spara's Headquarters, The World Tree, White Lotus Hideout, Leyline of the Guildpact; Santuários: Crescent
// Island Temple, Northern/Southern Air Temple, The Spirit Oasis, Kyoshi Island Plaza, Aang's Journey; Zur the Enchanter, Zur,
// Eternal Schemer; Vivi Ornitier, Bilbo, Struggle for Project Purity). O esperado vem do texto Oracle, não do banco/cartas.
// O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, reprovada } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG35;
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
const marcJ = (e: any, j: number, k: string) => (e.jogs[j].marc || {})[k] || 0;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const santuario = (e: any, n: string, f = (_p: any) => -1) => joga(e, n, f);

// ---------- cemitério e moer ----------
prova('The Master, Transcendent', 'entra: jogador alvo ganha 2 marcadores de radiação', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Swamp'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'The Master, Transcendent']] });
  M.avancar(e); conj(e, 'The Master, Transcendent'); resolveTudo(e, alvoJ(1)); igual(marcJ(e, 1, 'rad'), 2, 'oponente com 2 rad'); igual(marcJ(e, 0, 'rad'), 0);
});
prova('Vault 12: The Necropolis', 'capítulo I: cada jogador ganha 3 marcadores de radiação', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Vault 12: The Necropolis']] });
  M.avancar(e); conj(e, 'Vault 12: The Necropolis'); resolveTudo(e); igual([marcJ(e, 0, 'rad'), marcJ(e, 1, 'rad')], [3, 3]);
});
prova('Teval, the Balanced Scale', 'ataca: moe 3 e pode devolver um terreno do cemitério virado; carta sai do cemitério: Zumbi 2/2', () => {
  const e = cena({ campo: [[0, 'Teval, the Balanced Scale']] }); ataca(e, ['Teval, the Balanced Scale'], ou(sim, pega(e, 'Wastes')));
  igual(naZona(e, 0, 'cemiterio').length, 2, 'moeu 3, um voltou'); const w = objN(e, 0, 'Wastes'); ok(w, 'Wastes no campo'); ok(w.virada, 'virado');
  const z = fichas(e); igual(z.length, 1, 'um Zumbi'); igual(pt(e, z[0]), [2, 2]);
});
reprovada('Colossal Grave-Reaver', 'entra: moe 3; criatura que vai do grimório ao cemitério: uma delas vai ao campo', 'Hill Giant no topo: entra, moe 3 (o Giant vai ao cemitério) e o Giant fica lá. Banco: vaiCemiterio de grimorio com grupo:true + mover em doEvento qtd 1; o Hedge Shredder (vaiCemiterio de grimorio sem grupo) funciona', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...terrenos(6, 0, 'Wastes')], mao: [[0, 'Colossal Grave-Reaver']] }); noGrim(e, 'Hill Giant');
  joga(e, 'Colossal Grave-Reaver', pega(e, 'Hill Giant')); ok(noCampo(e, 0).includes('Hill Giant'), 'o Giant moído entra'); igual(naZona(e, 0, 'cemiterio'), ['Wastes', 'Wastes']);
});
prova('Six', 'ataca: moe 3 e pode pôr um terreno delas na mão; no seu turno, permanentes não-terreno do cemitério têm retraçar', () => {
  const e = cena({ campo: [[0, 'Six']] }); const m0 = mao(e); ataca(e, ['Six'], ou(sim, pega(e, 'Wastes'))); igual(mao(e), m0 + 1, 'um Wastes para a mão'); igual(naZona(e, 0, 'cemiterio').length, 2);
  const f = cena({ campo: [[0, 'Six'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Wastes']] }); noCemit(f, 'Grizzly Bears'); ok(podeConjurar(f, 'Grizzly Bears'), 'Bears do cemitério descartando terreno');
  const g = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Wastes']] }); noCemit(g, 'Grizzly Bears'); ok(!podeConjurar(g, 'Grizzly Bears'), 'sem Six não');
});
prova('The Gitrog Monster', 'toque mortífero; um terreno a mais por turno; carta de terreno vai ao seu cemitério: compra 1', () => {
  const e = cena({ campo: [[0, 'The Gitrog Monster']], mao: [[0, 'Wastes'], [0, 'Wastes']] }); ok(M.temKw(e, objN(e, 0, 'The Gitrog Monster'), 'toqueMortifero'));
  jogaTerreno(e, 'Wastes'); jogaTerreno(e, 'Wastes'); igual(noCampo(e, 0).filter(n => n === 'Wastes').length, 2, 'dois terrenos no turno');
  const m0 = mao(e); M.mover(e, objN(e, 0, 'Wastes').id, 'cemiterio'); segue(e); resolveTudo(e); igual(mao(e), m0 + 1, 'terreno no cemitério: comprou');
});

// ---------- artefatos ----------
prova('Jan Jansen, Chaos Crafter', '{T}, sacrifica criatura artefato: 2 Tesouros; {T}, sacrifica artefato não-criatura: 2 Constructos 1/1', () => {
  const e = cena({ campo: [[0, 'Jan Jansen, Chaos Crafter'], [0, 'Ornithopter'], [0, 'Sol Ring']] }); M.avancar(e); ativa(e, 'Jan Jansen, Chaos Crafter', 0); resolveTudo(e, pega(e, 'Ornithopter'));
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificou o Ornithopter'); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 2, '2 Tesouros');
  const f = cena({ campo: [[0, 'Jan Jansen, Chaos Crafter'], [0, 'Ornithopter'], [0, 'Sol Ring']] }); M.avancar(f); ativa(f, 'Jan Jansen, Chaos Crafter', 1); resolveTudo(f, pega(f, 'Sol Ring'));
  ok(naZona(f, 0, 'cemiterio').includes('Sol Ring'), 'sacrificou o Sol Ring'); const c = fichas(f); igual(c.length, 2, '2 Constructos'); igual(pt(f, c[0]), [1, 1]); ok(M.temTipo(f, c[0], 'Artifact'), 'artefato');
});
prova('Urza, Chief Artificer', 'suas criaturas artefato têm ameaça; no seu passo final, Constructo 0/0 com +1/+1 por artefato seu', () => {
  const e = cena({ campo: [[0, 'Urza, Chief Artificer'], [0, 'Ornithopter'], [0, 'Grizzly Bears']] });
  ok(M.temKw(e, objN(e, 0, 'Ornithopter'), 'ameaca'), 'Ornithopter com ameaça'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'ameaca'), 'urso não');
  andaAte(e, 'final'); segue(e); resolveTudo(e); const c = fichas(e); igual(c.length, 1, 'um Constructo'); igual(pt(e, c[0]), [2, 2], 'Ornithopter + ele mesmo');
});

// ---------- terrenos ----------
prova("Hall of Heliod's Generosity", '{T}: {C}; {1}{W}, {T}: encantamento do seu cemitério no topo do grimório', () => {
  const e = cena({ campo: [[0, "Hall of Heliod's Generosity"], [0, 'Plains'], [0, 'Wastes']] }); ok(tem(pacotes(e, objN(e, 0, "Hall of Heliod's Generosity")), 'C'), '{C}');
  noCemit(e, 'Rhythm of the Wild'); M.avancar(e); ativa(e, "Hall of Heliod's Generosity");   // k conta só as ativar oferecidas (a de mana não entra)
  resolveTudo(e, pega(e, 'Rhythm of the Wild'));
  const g = e.jogs[0].zonas.grimorio; igual(e.objs[g[g.length - 1]].n, 'Rhythm of the Wild', 'no topo');
});
prova("Spara's Headquarters", 'entra virado; {T}: {G}, {W} ou {U}', () => {
  const e = entraVirado("Spara's Headquarters"); ok(tem(pacotes(e, desvira(objN(e, 0, "Spara's Headquarters"))), 'G', 'W', 'U'), 'G/W/U');
});
prova('The World Tree', 'entra virado; {T}: {G}; com 6+ terrenos seus terrenos dão qualquer cor', () => {
  const e = entraVirado('The World Tree', terrenos(4, 0, 'Wastes')); desvira(objN(e, 0, 'The World Tree')); ok(tem(pacotes(e, objN(e, 0, 'The World Tree')), 'G'), '{G}');
  ok(!tem(pacotes(e, objN(e, 0, 'Wastes')), 'R'), '5 terrenos: Wastes só {C}');
  const f = cena({ campo: [[0, 'The World Tree'], ...terrenos(5, 0, 'Wastes')] }); ok(tem(pacotes(f, objN(f, 0, 'Wastes')), 'W', 'U', 'B', 'R', 'G'), '6 terrenos: qualquer cor');
});
reprovada('White Lotus Hideout', '{T}: {C}; {1}, {T}: uma mana de qualquer cor', 'Hideout + Wastes não conjura Dark Ritual ({B}): fontesDeMana só mostra o {C} do Hideout; o filtro {1},{T} (dá 1 por 1) não entra no pagamento (o Darkwater Catacombs, 1 por 2, funciona)', () => {
  const e = cena({ campo: [[0, 'White Lotus Hideout'], [0, 'Wastes']], mao: [[0, 'Dark Ritual']] }); ok(podeConjurar(e, 'Dark Ritual'), '{B} com Wastes pagando o {1}');
  const f = cena({ campo: [[0, 'White Lotus Hideout']], mao: [[0, 'Dark Ritual']] }); ok(!podeConjurar(f, 'Dark Ritual'), 'sozinho não dá {B} para mágica comum');
});
prova('Leyline of the Guildpact', 'suas permanentes não-terreno têm todas as cores; seus terrenos têm todos os tipos básicos', () => {
  const e = cena({ campo: [[0, 'Leyline of the Guildpact'], [0, 'Wastes'], [0, 'Grizzly Bears'], [1, 'Wastes']] });
  ok(tem(pacotes(e, objN(e, 0, 'Wastes')), 'W', 'U', 'B', 'R', 'G'), 'Wastes dá as 5 cores'); const sub = (o: any) => M.dadoDe(e, o).sub || []; ok(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].every(t => sub(objN(e, 0, 'Wastes')).includes(t)), 'tem os 5 tipos básicos: ' + sub(objN(e, 0, 'Wastes')));
  ok(!sub(objN(e, 1, 'Wastes')).includes('Island'), 'do oponente não'); ok(!tem(pacotes(e, objN(e, 1, 'Wastes')), 'U'), 'Wastes do oponente só {C}');
});

// ---------- Santuários ----------
prova('Northern Air Temple', 'entra: oponentes perdem X e você ganha X (X = Santuários); outro Santuário entra: drena 1', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Northern Air Temple']] }); santuario(e, 'Northern Air Temple'); igual([vida(e, 0), vida(e, 1)], [41, 39]);
});
prova('Crescent Island Temple', 'entra: Monge 1/1 com proeza por Santuário; outro Santuário entra: mais um Monge', () => {
  const e = cena({ campo: [[0, 'Northern Air Temple'], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Crescent Island Temple']] }); santuario(e, 'Crescent Island Temple');
  const m = fichas(e); igual(m.length, 2, 'dois Santuários: 2 Monges'); igual(pt(e, m[0]), [1, 1]); ok(M.temKw(e, m[0], 'proeza'), 'proeza'); igual([vida(e, 0), vida(e, 1)], [41, 39], 'o Northern drenou 1');
});
prova('Southern Air Temple', 'entra: X marcadores +1/+1 em cada criatura sua (X = Santuários)', () => {
  const e = cena({ campo: [[0, 'Northern Air Temple'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Plains'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Southern Air Temple']] }); santuario(e, 'Southern Air Temple');
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 2, 'dois Santuários: +2'); igual(mais1(objN(e, 1, 'Hill Giant')), 0, 'do oponente não');
});
prova('The Spirit Oasis', 'entra: compra uma por Santuário; outro Santuário entra: compra 1', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'The Spirit Oasis'], [0, 'Northern Air Temple'], [0, 'Swamp']] }); santuario(e, 'The Spirit Oasis');
  igual(mao(e), 3, 'sozinho: compra 1 (2 na mão + 1)'); jogaTerreno(e, 'Swamp'); santuario(e, 'Northern Air Temple'); igual(mao(e), 2, 'outro Santuário: +1 (jogou Swamp e Northern, comprou 1)');
});
prova('Kyoshi Island Plaza', 'entra: busca até X básicos (X = Santuários) e põe virados', () => {
  const e = cena({ campo: [[0, 'Northern Air Temple'], [0, 'Forest'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Kyoshi Island Plaza']] }); santuario(e, 'Kyoshi Island Plaza', pega(e, 'Wastes'));
  const w = noCampo(e, 0).filter(n => n === 'Wastes').length; igual(w, 5, 'dois Wastes buscados'); igual(e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Wastes' && o.virada && o.ctrl === 0).length >= 2, true, 'virados');
});
prova("Aang's Journey", 'busca básico para a mão e ganha 2; com reforço: básico e Santuário', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, "Aang's Journey"]] }); joga(e, "Aang's Journey", pega(e, 'Wastes')); igual(naZona(e, 0, 'mao'), ['Wastes']); igual(vida(e, 0), 42);
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, "Aang's Journey"]] }); noGrim(f, 'Northern Air Temple');
  joga(f, "Aang's Journey", ou(sim, nomeOp(/kicker|refor/i), pega(f, 'Northern Air Temple'), pega(f, 'Wastes'))); igual(naZona(f, 0, 'mao').sort(), ['Northern Air Temple', 'Wastes']); igual(vida(f, 0), 42);
});

// ---------- Zur ----------
prova('Zur the Enchanter', 'voar; ataca: pode buscar encantamento VM ≤ 3 e pôr no campo', () => {
  const e = cena({ campo: [[0, 'Zur the Enchanter']] }); noGrim(e, 'Rhythm of the Wild'); noGrim(e, 'Northern Air Temple');
  ok(M.temKw(e, objN(e, 0, 'Zur the Enchanter'), 'voar')); ataca(e, ['Zur the Enchanter'], ou(sim, pega(e, 'Rhythm of the Wild'))); ok(noCampo(e, 0).includes('Rhythm of the Wild'), 'Rhythm no campo');
});
prova('Zur, Eternal Schemer', 'criaturas encantamento suas: toque mortífero, vínculo, antimagia; {1}{W}: encantamento não-Aura vira criatura P/R = VM', () => {
  const e = cena({ campo: [[0, 'Zur, Eternal Schemer'], [0, 'Rhythm of the Wild'], [0, 'Plains'], [0, 'Wastes']] }); M.avancar(e); ativa(e, 'Zur, Eternal Schemer'); resolveTudo(e, alvoN(e, 'Rhythm of the Wild'));
  const r = objN(e, 0, 'Rhythm of the Wild'); ok(M.temTipo(e, r, 'Creature'), 'virou criatura'); igual(pt(e, r), [3, 3], 'P/R = VM 3');
  ok(['toqueMortifero', 'vinculoVida', 'antimagia'].every(k => M.temKw(e, r, k)), 'as três'); ok(!M.temKw(e, objN(e, 0, 'Zur, Eternal Schemer'), 'toqueMortifero'), 'o Zur (não encantamento) não');
});

// ---------- outros ----------
prova('Vivi Ornitier', 'você conjura mágica não-criatura: +1/+1 nela e 1 de dano em cada oponente', () => {
  const e = cena({ campo: [[0, 'Vivi Ornitier'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Grizzly Bears']] }); joga(e, 'Lightning Bolt', alvoJ(1));
  igual(mais1(objN(e, 0, 'Vivi Ornitier')), 1); igual(vida(e, 1), 36, '3 do Bolt + 1 da Vivi');
});
prova('Bilbo, Fellow Conspirator', 'você criaria Comida: cria Comida e Tesouro', () => {
  const e = cena({ campo: [[0, 'Bilbo, Fellow Conspirator'], [0, 'Forest']], mao: [[0, 'Many Partings']] }); joga(e, 'Many Partings', pega(e, 'Wastes'));
  igual(fichas(e).map((o: any) => o.n).sort(), ['Food', 'Treasure']);
});
prova('Struggle for Project Purity', 'Irmandade: na sua manutenção cada oponente compra 1 e você compra 1 por carta comprada assim', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Struggle for Project Purity']] }); joga(e, 'Struggle for Project Purity', nomeOp(/brotherhood|irmandade/i));
  if (e.turno.ativo === 0) andaAte(e, 'compra');   // o joga pode já ter passado para o turno do oponente
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); const m0 = mao(e), o0 = mao(e, 1);
  andaAte(e, 'principal1'); igual(mao(e, 1), o0 + 1, 'oponente comprou 1'); igual(mao(e), m0 + 2, 'eu: 1 do gatilho + 1 da compra');
});
