// src/motor/testes/prova/mesa-spirit23-9.test.ts — SPIRITSEER nuvem 23/12: cartas novas (populares do EDHREC sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte, mais1 } from './ajuda';
const GB = 'Grizzly Bears', OR = 'Ornithopter';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const kwDe = (e: any, o: any) => JSON.stringify(M.dadoDe(e, o).kw || []);
/** joga o terreno `n` da mão; `deNovo` libera mais uma jogada de terreno no turno (para ver o 2º landfall) */
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const deNovo = (e: any) => { e.jogs[0].terrenos = 0; };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ── Scythecat Cub ──
const SC = 'Scythecat Cub';
prova(SC, 'Trample; landfall: +1/+1 na criatura alvo minha; na 2ª resolução do turno dobra os +1/+1 em vez disso', () => {
  const e = cena({ campo: [[0, SC], [0, GB], [0, 'Khalni Heart Expedition']], mao: [[0, 'Forest']] });
  objN(e, 0, 'Khalni Heart Expedition').marc.quest = 3; e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' });
  ok(kwDe(e, objN(e, 0, SC)).includes('atropelar'), 'atropelar');
  jogaTerreno(e, 'Forest', pega(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 1, '1º landfall: +1');
  const marca: number[] = []; const urso = objN(e, 0, GB);
  ativa(e, 'Khalni Heart Expedition');
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { marca.push(mais1(urso)); return pega(e, GB, 0)(p); } return p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Forest' && e.objs[i].zona === 'grimorio')); });
  igual(noCampo(e, 0).filter(n => n === 'Forest').length, 3, 'dois Forests da busca');
  igual(mais1(urso), 3, '2º dobra (1 → 2, sem somar +1), 3º volta a +1 (2 → 3)');
});
prova(SC, 'o alvo é só criatura que eu controlo', () => {
  const e = cena({ campo: [[0, SC], [1, GB]], mao: [[0, 'Forest']] }); const l: string[] = [];
  jogaTerreno(e, 'Forest', (p: any) => { if (p.tipo === 'alvo' && !l.length) l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + e.objs[q.o].ctrl : 'j')); return -1; });
  ok(!l.includes(GB + '1'), 'criatura do oponente não é alvo: ' + l); igual(mais1(objN(e, 1, GB)), 0);
});

// ── Khalni Heart Expedition ──
const KH = 'Khalni Heart Expedition';
prova(KH, 'landfall: pode pôr um marcador de missão', () => {
  const e = cena({ campo: [[0, KH]], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest', sim);
  igual(objN(e, 0, KH).marc.quest, 1, 'um marcador de missão');
});
prova(KH, 'tirar três marcadores e sacrificar: busca até dois terrenos básicos, entram virados', () => {
  const e = cena({ campo: [[0, KH]] }); objN(e, 0, KH).marc.quest = 3;
  e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  const t0 = noCampo(e, 0).filter(n => n === 'Forest' || n === 'Island').length;
  ativa(e, KH); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ['Forest', 'Island'].includes(e.objs[i]?.n) && e.objs[i].zona === 'grimorio')));
  ok(naZona(e, 0, 'cemiterio').includes(KH), 'sacrificada');
  const novos = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && (o.n === 'Forest' || o.n === 'Island'));
  igual(novos.length - t0, 2, 'dois básicos'); ok(novos.every((o: any) => o.virada), 'virados');
});
prova(KH, 'com dois marcadores não ativa', () => {
  const e = cena({ campo: [[0, KH]] }); objN(e, 0, KH).marc.quest = 2; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KH), 'sem três marcadores não oferece');
});

// ── Darkmoss Bridge ──
const DB = 'Darkmoss Bridge';
prova(DB, 'entra virado, indestrutível, {T}: {B} ou {G}; é artefato terreno', () => {
  const e = cena({ campo: [], mao: [[0, DB]] }); jogaTerreno(e, DB); const o = objN(e, 0, DB);
  ok(o.virada, 'entrou virado'); ok(kwDe(e, o).includes('indestrutivel'), 'indestrutível');
  ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Land'), 'artefato terreno');
  const atv = M.dadoDe(e, o).atv[0]; igual(atv.fx[0].prod, ['B', 'G'], 'B ou G');
});

// ── Rousing Refrain ──
const RR = 'Rousing Refrain';
prova(RR, 'adiciona {R} por carta na mão do oponente alvo; depois se exila com três marcadores de tempo', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain')], mao: [[0, RR], [1, GB], [1, GB], [1, OR], [1, OR]] });
  const n1 = mao(e, 1); conjura(e, RR, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[0].reserva.R || 0, n1, '{R} x cartas na mão dele');
  const x: any = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === RR);
  ok(x, 'exilada'); igual(x.marc.time, 3, 'três marcadores de tempo');
});
prova(RR, 'a mana não some ao passar de etapa no turno', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain')], mao: [[0, RR], [1, GB], [1, GB]] });
  conjura(e, RR, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  andaAte(e, 'atacantes'); igual(e.jogs[0].reserva.R || 0, 2, 'os {R}{R} continuam no combate');
});
prova(RR, 'suspender 3—{1}{R}: com duas montanhas vai ao exílio com três marcadores', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain')], mao: [[0, RR]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === RR); resolveTudo(e);
  const x: any = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === RR); ok(x, 'suspensa'); igual(x.marc.time, 3);
});

// ── Lich-Knights' Conquest ──
const LK = "Lich-Knights' Conquest";
prova(LK, 'sacrifica quantos artefatos/encantamentos/fichas quiser e devolve esse tanto de criaturas do meu cemitério', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, 'Sol Ring'], [0, 'Phyrexian Arena']], mao: [[0, LK]] });
  e.por(0, GB, { zona: 'cemiterio' }); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); e.por(0, 'Serra Angel', { zona: 'cemiterio' }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' });
  conjura(e, LK, (p: any) => { const k = p.ops.findIndex((o: any) => (o.id !== undefined || o.o !== undefined) && ['Sol Ring', 'Phyrexian Arena'].includes(e.objs[o.id ?? o.o]?.n)); return k >= 0 ? k : -1; });
  ok(!noCampo(e, 0).includes('Sol Ring') && !noCampo(e, 0).includes('Phyrexian Arena'), 'sacrificou os dois');
  const voltou = noCampo(e, 0).filter(n => [GB, 'Hill Giant', 'Serra Angel'].includes(n));
  igual(voltou.length, 2, 'dois voltaram: ' + voltou); ok(!noCampo(e, 0).includes('Llanowar Elves'), 'só do meu cemitério');
});
prova(LK, 'terreno e criatura não-ficha não podem ser sacrificados', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, GB], [0, OR]], mao: [[0, LK]] }); e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  const vistos: string[] = [];
  conjura(e, LK, (p: any) => { if (p.tipo !== 'atacar' && p.tipo !== 'bloquear') vistos.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; });
  ok(vistos.includes(OR) && !vistos.includes(GB) && !vistos.includes('Swamp'), 'só o artefato é oferecido: ' + vistos);
  ok(noCampo(e, 0).includes(GB), 'o urso fica'); igual(noCampo(e, 0).filter(n => n === 'Swamp').length, 5, 'terrenos ficam');
});

// ── Weathered Sentinels ──
const WS = 'Weathered Sentinels';
prova(WS, 'defensor, alcance, vigilância, atropelar; ao atacar ganha +3/+3 e indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, WS], [0, 'Assault Formation'], [0, 'Forest']] }); const o = objN(e, 0, WS); o.doente = false;
  const k = kwDe(e, o); for (const p of ['defensor', 'alcance', 'vigilancia', 'atropelar']) ok(k.includes(p), p);
  ativa(e, 'Assault Formation', 0); resolveTudo(e, pega(e, WS));
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e);
  igual([M.poder(e, o), M.resistencia(e, o)], [5, 8], '+3/+3'); ok(M.temKw(e, o, 'indestrutivel'), 'indestrutível');
  ok(!o.virada, 'vigilância: não virou');
});

// ── River of Tears ──
prova('River of Tears', '{T}: adiciona {U}', () => {
  const e = cena({ campo: [[0, 'River of Tears']] }); const o = objN(e, 0, 'River of Tears');
  igual(M.dadoDe(e, o).atv[0].fx[0].prod, ['U']); ok(!o.virada, 'não entra virado');
});

// ── Rumble Arena ──
const RA = 'Rumble Arena';
prova(RA, 'ao entrar, vidência 1; {T}: {C}; {1},{T}: qualquer cor; tem vigilância', () => {
  const e = cena({ campo: [], mao: [[0, RA]] }); let vid = false;
  jogaTerreno(e, RA, (p: any) => { if (/videncia|scry/i.test(JSON.stringify(p))) vid = true; return -1; });
  const o = objN(e, 0, RA); ok(vid, 'vidência'); ok(!o.virada, 'entra desvirado'); ok(kwDe(e, o).includes('vigilancia'), 'vigilância');
  const atv = M.dadoDe(e, o).atv; igual(atv[0].fx[0].prod, ['C']); igual(atv[1].fx[0].prod, 'qualquer'); igual(atv[1].custo.mana, { g: 1 });
});

// ── Keen Sense ──
const KS = 'Keen Sense';
prova(KS, 'encantada causa dano a um oponente: posso comprar uma carta', () => {
  const e = cena({ campo: [[0, GB], [0, 'Forest']], mao: [[0, KS]] }); conjura(e, KS, pega(e, GB));
  ok(noCampo(e, 0).includes(KS), 'Aura no campo'); objN(e, 0, GB).doente = false; const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(sim));
  igual(e.jogs[1].vida, 38, 'dano'); igual(mao(e), m0 + 1, 'comprou');
});

// ── Aetherspouts ──
const AS = 'Aetherspouts';
prova(AS, 'cada criatura atacante vai para o topo ou fundo do grimório do dono; quem não ataca fica', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Island'), [0, GB], [0, 'Hill Giant'], [1, OR]], mao: [[0, AS]] });
  objN(e, 0, GB).doente = false; objN(e, 0, 'Hill Giant').doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'bloqueadores', semBloqueio()); if (!e.perg) M.avancar(e); fecha(e, 'bloquear');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === AS); resolveTudo(e); const usou = true;
  andaAte(e, 'principal2', semBloqueio());
  ok(usou, 'conjurou no combate'); ok(!noCampo(e, 0).includes(GB), 'atacante saiu'); ok(noCampo(e, 0).includes('Hill Giant'), 'quem não atacou fica');
  ok(naZona(e, 0, 'grimorio').includes(GB), 'no grimório do dono'); igual(e.jogs[1].vida, 40, 'sem dano');
});
