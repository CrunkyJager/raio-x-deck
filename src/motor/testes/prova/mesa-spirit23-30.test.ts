// src/motor/testes/prova/mesa-spirit23-30.test.ts — SPIRITSEER nuvem 23/12: cartas novas (EDHREC) 23-30. Esperado: Oracle.
import { prova, respE, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, objN, terrenos, opsDe, andaAte, ate, atacaCom, fecha, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const fichas = (e: any, j = 0, n?: string) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j && (!n || e.objs[id].n === n));
const ativas = (e: any, n: string) => { if (!e.perg) M.avancar(e); return opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === n).length; };

// ── Heap Gate ──
const HG = 'Heap Gate', BG = 'Basilisk Gate';
prova(HG, '{1}, {T}, virar outro Portão desvirado seu: cria um Tesouro (os dois ficam virados)', () => {
  const e = cena({ campo: [[0, HG], [0, BG], ...terrenos(1)] }); ativa(e, HG, ativas(e, HG) - 1); resolveTudo(e);
  igual(fichas(e).length, 1, 'Tesouro'); ok(objN(e, 0, HG).virada && objN(e, 0, BG).virada, 'os dois Portões virados');
});
prova(HG, 'controle: sem outro Portão desvirado não cria Tesouro', () => {
  const e = cena({ campo: [[0, HG], ...terrenos(2)] }); const n = ativas(e, HG);
  if (n) { try { ativa(e, HG, n - 1); resolveTudo(e); } catch { /* recusado */ } } igual(fichas(e).length, 0);
});
prova(HG, '{T}: {C}; {1}, {T}: uma de qualquer cor (dado)', () => {
  const d = M.carta(HG); igual(d.atv[0].fx[0].prod, ['C']); igual(d.atv[1].fx[0].prod, 'qualquer'); igual(d.atv[1].custo.mana.g, 1);
});

// ── The Gold Saucer ──
const GS = 'The Gold Saucer';
const moeda = (cara: boolean) => {
  const e = cena({ campo: [[0, GS], ...terrenos(2)] }); const A = M.aleat;
  try { M.aleat = () => (cara ? 0.9 : 0.1); ativa(e, GS, 0); resolveTudo(e); } finally { M.aleat = A; }
  return fichas(e).length;
};
prova(GS, '{2}, {T}: joga uma moeda; ganhou, cria um Tesouro; perdeu, nada', () => { igual([moeda(true), moeda(false)], [1, 0]); });
prova(GS, '{3}, {T}, sacrificar dois artefatos: compra uma carta', () => {
  const e = cena({ campo: [[0, GS], ...terrenos(3), [0, 'Sol Ring'], [0, 'Mind Stone']] }); const m = naZona(e, 0, 'mao').length;
  ativa(e, GS, ativas(e, GS) - 1); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, m + 1, 'comprou'); ok(!noCampo(e, 0).includes('Sol Ring') && !noCampo(e, 0).includes('Mind Stone'), 'sacrificou os dois');
});

// ── Favorable Winds ──
const FW = 'Favorable Winds';
prova(FW, 'Creatures you control with flying get +1/+1 (sem voar e do oponente não)', () => {
  const e = cena({ campo: [[0, FW], [0, 'Serra Angel'], [0, 'Grizzly Bears'], [1, 'Serra Angel']] });
  const pt = (j: number, n: string) => { const o = objN(e, j, n); return [M.poder(e, o), M.resistencia(e, o)]; };
  igual([pt(0, 'Serra Angel'), pt(0, 'Grizzly Bears'), pt(1, 'Serra Angel')], [[5, 5], [2, 2], [4, 4]]);
});

// ── Windgrace's Judgment ──
const WJ = "Windgrace's Judgment";
const nomeDe = (e: any, o: any) => o.o !== undefined ? e.objs[o.o].n : undefined;
const pega = (e: any, ...ns: string[]) => (p: any) => {
  if (p.tipo !== 'alvo' && p.tipo !== 'sacrificar') return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
  const k = p.ops.findIndex((o: any) => ns.includes(nomeDe(e, o) ?? (o.id !== undefined ? e.objs[o.id].n : '')));
  return k >= 0 ? (ns.splice(ns.indexOf(nomeDe(e, p.ops[k]) ?? e.objs[p.ops[k].id].n), 1), k) : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum');
};
const mesaWJ = () => cena({ jogs: 3, campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(2, 0, 'Forest'), [0, 'Sol Ring'], [1, 'Grizzly Bears'], [1, 'Forest'], [2, 'Hill Giant'], [2, 'Mind Stone']] });
prova(WJ, 'para cada oponente escolhido, destrói um permanente não-terreno dele (um de cada)', () => {
  const e = mesaWJ(); e.por(0, WJ, { zona: 'mao' }); M.avancar(e); conj(e, WJ); const vistos: string[][] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vistos.push(p.ops.map((o: any) => nomeDe(e, o)).filter(Boolean)); return pega(e, 'Hill Giant', 'Grizzly Bears')(p); });
  igual(vistos[0].sort(), ['Grizzly Bears', 'Hill Giant', 'Mind Stone'], 'só não-terrenos dos oponentes (meu Sol Ring e o Forest não)');
  igual(vistos[1].sort(), ['Hill Giant', 'Mind Stone'], 'depois de escolher o do jogador 1, só sobram os do jogador 2');
  igual([noCampo(e, 1), noCampo(e, 2)], [['Forest'], ['Mind Stone']]); ok(noCampo(e, 0).includes('Sol Ring'));
});
prova(WJ, '"any number": pode escolher só um oponente (o outro fica intacto)', () => {
  const e = mesaWJ(); e.por(0, WJ, { zona: 'mao' }); M.avancar(e); conj(e, WJ); resolveTudo(e, pega(e, 'Mind Stone'));
  igual([noCampo(e, 1).length, noCampo(e, 2)], [2, ['Hill Giant']]);
});

// ── Roxanne, Starfall Savant ──
const RX = 'Roxanne, Starfall Savant';
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const maxPac = (e: any, o: any) => Math.max(0, ...pacotes(e, o).map((p: any) => Object.values(p).reduce((s: number, v: any) => s + (typeof v === 'number' ? v : 0), 0)));
const roxanne = () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), ...terrenos(2, 0, 'Forest'), [0, 'Sol Ring'], [1, 'Grizzly Bears']], mao: [[0, RX]] });
  M.avancar(e); conj(e, RX); resolveTudo(e, pega(e, 'Grizzly Bears')); return e;
};
prova(RX, 'ao entrar cria Meteorite virado; o Meteorite causa 2 de dano a qualquer alvo ao entrar', () => {
  const e = roxanne(); const met = fichas(e, 0, 'Meteorite'); igual(met.length, 1, 'um Meteorite');
  ok(e.objs[met[0]].virada, 'entra virado'); ok(M.dadoDe(e, e.objs[met[0]]).tipos.includes('Artifact'), 'artefato');
  ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), '2 de dano mataram o Urso');
});
prova(RX, 'ao atacar cria outro Meteorite (que mira o oponente: 2 de dano)', () => {
  const e = roxanne(); const rx = objN(e, 0, RX); rx.doente = false; const v = e.jogs[1].vida;
  ate(e, 'atacar'); atacaCom(e, rx); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(fichas(e, 0, 'Meteorite').length, 2); igual(e.jogs[1].vida, v - 2 - 4, '2 do Meteorite + 4 da Roxanne');
});
prova(RX, 'virar ficha de artefato para mana dá uma a mais do mesmo tipo (Meteorite 2; Sol Ring, que não é ficha, 2 normal)', () => {
  const e = roxanne(); const met = e.objs[fichas(e, 0, 'Meteorite')[0]]; met.virada = false; objN(e, 0, 'Sol Ring').virada = false;
  igual(maxPac(e, met), 2, 'Meteorite + Roxanne'); igual(maxPac(e, objN(e, 0, 'Sol Ring')), 2, 'Sol Ring sem bônus');
});

// ── God-Eternal Bontu ──
const BO = 'God-Eternal Bontu';
const bontu = (...sac: string[]) => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, 'Sol Ring'], [0, 'Grizzly Bears']], mao: [[0, BO]] });
  M.avancar(e); conj(e, BO); const m = naZona(e, 0, 'mao').length; resolveTudo(e, pega(e, ...sac)); return [e, naZona(e, 0, 'mao').length - m] as const;
};
prova(BO, 'ao entrar sacrifica quantas outras permanentes quiser e compra esse tanto', () => {
  const [e, comprou] = bontu('Sol Ring', 'Grizzly Bears', 'Swamp'); igual(comprou, 3);
  ok(!noCampo(e, 0).includes('Sol Ring') && !noCampo(e, 0).includes('Grizzly Bears')); igual(noCampo(e, 0).filter((n: string) => n === 'Swamp').length, 4);
  ok(M.temKw(e, objN(e, 0, BO), 'ameaca'), 'ameaça');
});
prova(BO, 'controle: sacrificar nenhuma não compra', () => {
  const [e, comprou] = bontu(); igual(comprou, 0); ok(noCampo(e, 0).includes(BO));
});
prova(BO, 'ao morrer pode ir para o grimório em terceiro a partir do topo', () => {
  const e = cena({ campo: [[0, BO], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] }); const g = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); conj(e, 'Murder'); resolveTudo(e, pega(e, BO));
  ok(!naZona(e, 0, 'cemiterio').includes(BO)); igual(e.jogs[0].zonas.grimorio.length, g + 1); igual(e.objs[e.jogs[0].zonas.grimorio.at(-3)].n, BO);
});
prova(BO, 'exilada do campo: também pode ir em terceiro no grimório', () => {
  const e = cena({ campo: [[0, BO], [0, 'Plains']], mao: [[0, 'Swords to Plowshares']] });
  M.avancar(e); conj(e, 'Swords to Plowshares'); resolveTudo(e, pega(e, BO));
  ok(!naZona(e, 0, 'exilio').includes(BO)); igual(e.objs[e.jogs[0].zonas.grimorio.at(-3)].n, BO);
});

// ── Necrogoyf ──
const NG = 'Necrogoyf';
prova(NG, 'poder = cartas de criatura em todos os cemitérios (resistência 4)', () => {
  const e = cena({ campo: [[0, NG]], mao: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Forest'], [0, 'Opt']] });
  const o = objN(e, 0, NG); igual([M.poder(e, o), M.resistencia(e, o)], [0, 4], 'cemitérios vazios');
  for (const id of [...e.jogs[0].zonas.mao, ...e.jogs[1].zonas.mao]) M.mover(e, id, 'cemiterio');
  igual(M.poder(e, objN(e, 0, NG)), 2, 'Urso e Gigante (terreno e mágica não contam)');
});
prova(NG, 'na manutenção de cada jogador, esse jogador descarta uma carta (a do oponente também)', () => {
  const e = cena({ campo: [[0, NG]], mao: [[1, 'Hill Giant'], [1, 'Forest']] });
  andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'turno do oponente'); igual(naZona(e, 1, 'mao').length + naZona(e, 1, 'cemiterio').length, 2); igual(naZona(e, 1, 'cemiterio').length, 1, 'descartou uma');
  igual(naZona(e, 0, 'cemiterio').length, 0, 'eu não descarto no turno dele');
});
prova(NG, 'loucura {1}{B}{B}: descartada, pode ser conjurada pela loucura', () => {
  const d = M.carta(NG); const k = d.kw.find((x: any) => x.k === 'loucura'); igual(k.custo, { g: 1, p: ['B', 'B'] });
});

// ── Flayer of Loyalties ──
const FL = 'Flayer of Loyalties';
const flayer = () => {
  const e = cena({ campo: [...terrenos(10, 0, 'Wastes'), [1, 'Grizzly Bears'], [1, 'Forest'], [1, 'Sol Ring'], [1, 'Mind Stone']], mao: [[0, FL]] });
  objN(e, 1, 'Grizzly Bears').virada = true; M.avancar(e); conj(e, FL); resolveTudo(e, pega(e, 'Grizzly Bears')); return e;
};
prova(FL, 'ao conjurar: ganha a criatura alvo até o fim do turno, desvira, base 10/10 com atropelar e pressa', () => {
  const e = flayer(); const u = objN(e, 0, 'Grizzly Bears'); ok(u, 'Urso é meu'); ok(!u.virada, 'desvirado');
  igual([M.poder(e, u), M.resistencia(e, u)], [10, 10]); ok(M.temKw(e, u, 'atropelar') && M.temKw(e, u, 'pressa'), 'atropelar e pressa');
  ok(noCampo(e, 0).includes(FL), 'o Flayer também entra'); ok(M.temKw(e, u, 'aniquilador'), 'aniquilador 2 dado ao Urso');
});
prova(FL, 'no fim do turno o Urso volta ao dono, 2/2 sem as habilidades', () => {
  const e = flayer(); andaAte(e, 'limpeza'); M.avancar(e); const u = objN(e, 1, 'Grizzly Bears'); ok(u, 'voltou');
  igual([M.poder(e, u), M.resistencia(e, u)], [2, 2]); ok(!M.temKw(e, u, 'atropelar'));
});
prova(FL, 'o próprio Flayer: 10/10, atropelar e aniquilador 2', () => {
  const e = cena({ campo: [[0, FL], [1, 'Forest'], [1, 'Sol Ring'], [1, 'Mind Stone']] }); const f = objN(e, 0, FL); f.doente = false;
  ok(M.temKw(e, f, 'atropelar')); ate(e, 'atacar'); atacaCom(e, f); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => o.a === 'sacrificar') : -1);
  igual(noCampo(e, 1).length, 1, 'sacrificou duas');
});

// ── Honored Dreyleader ──
const HD = 'Honored Dreyleader';
prova(HD, 'ao entrar: um +1/+1 por outro Esquilo e/ou Comida seu (o do oponente não conta)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Chatterfang, Squirrel General'], [1, 'Chatterfang, Squirrel General']], mao: [[0, HD]] });
  M.avancar(e); conj(e, HD); resolveTudo(e); const h = objN(e, 0, HD); igual(mais1(h), 1); ok(M.temKw(e, h, 'atropelar'));
});
prova(HD, 'outro Esquilo ou Comida seu entra: +1/+1 (Gilded Goose cria Comida: +1; o Ganso não é Esquilo)', () => {
  const e = cena({ campo: [[0, HD], ...terrenos(1, 0, 'Forest')], mao: [[0, 'Gilded Goose']] });
  M.avancar(e); conj(e, 'Gilded Goose'); resolveTudo(e); igual(mais1(objN(e, 0, HD)), 1);
});

// ── Overmaster ──
const OV = 'Overmaster';
const contra = (comOver: boolean, criaturaAntes = false) => {
  const e = cena({ campo: [...terrenos(2), ...(criaturaAntes ? terrenos(2, 0, 'Forest') : []), [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt'], ...(comOver ? [[0, OV]] : []), ...(criaturaAntes ? [[0, 'Grizzly Bears']] : [])] });
  e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e);
  if (comOver) { const m = naZona(e, 0, 'mao').length; conj(e, OV); resolveTudo(e); igual(naZona(e, 0, 'mao').length, m, 'Overmaster saiu e comprou uma'); }
  if (criaturaAntes) { M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); }
  const v = e.jogs[1].vida; M.avancar(e); conj(e, 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e);
  return v - e.jogs[1].vida;
};
prova(OV, 'a próxima instantânea/feitiço deste turno não pode ser anulada (Bolt passa pelo Counterspell); controle: sem Overmaster é anulado', () => {
  igual([contra(true), contra(false)], [3, 0]);
});
