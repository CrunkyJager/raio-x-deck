// src/motor/testes/prova/banco30-lote16.test.ts — T69 lote 16: banco de 30 por frequência (proliferar, marcadores,
// moer, Konrad, Casualties, terrenos). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, podeConjurar, conj, mais1, passarAte } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const ficha = (e: any, j: number, n = 'Grizzly Bears', o: any = {}) => { const x = e.por(j, n, o); x.ficha = { n, tipos: ['Creature'], pt: [2, 2] }; return x; };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cincoCores = (ps: any[]) => [...'WUBRG'].every(c => ps.some((p: any) => p[c] === 1));
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;   // X vem em ordem decrescente: 0 = o maior que cabe
const criaturasFicha = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.temTipo(e, o, 'Creature'));
const comSub = (e: any, s: string, j = 0) => fichas(e, j).filter((o: any) => (M.dadoDe(e, o).sub || []).includes(s));
const grim = (e: any, j: number) => e.jogs[j].zonas.grimorio.length;
const turnoDele = (e: any) => { const dele = (x: any) => x.turno.ativo === 1 && x.turno.passo === 'principal1';   // a principal dele: gatilhos da manutenção já resolvidos
  for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); } igual(e.turno.ativo, 1, 'turno do oponente'); };

const rad = (e: any, j: number) => (e.jogs[j].marc || {}).rad || 0;
const desvirado = (e: any, n: string) => { const o = objN(e, 0, n); o.virada = false; return o; };
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const topoDele = (e: any, ns: string[]) => { for (const n of ns) e.por(1, n, { zona: 'grimorio' }); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const bloqueaveis = (e: any, ids: number[]) => { const vistos: any[] = []; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') vistos.push(...p.ops.filter((o: any) => ids.includes(o.atk))); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); return vistos; };
const elspeth0 = (campo: any[]) => { const e = cena({ campo: [[0, 'Elspeth, Storm Slayer'], ...campo] }); const m0 = mao(e); M.avancar(e); ativa(e, 'Elspeth, Storm Slayer', 1); resolveTudo(e, sim); return { e, m0 }; };
const crabLand = (campo: any[], nomesTopo = ['Grizzly Bears', 'Hill Giant', 'Lightning Bolt'], f = (_p: any) => -1) => {
  const e = cena({ campo: [[0, 'Ruin Crab'], ...campo], mao: [[0, 'Forest']] }); topoDele(e, nomesTopo); const g1 = grim(e, 1);
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'); resolveTudo(e, f); return { e, g1 };
};
const aoFinal = (e: any) => {   // até o passo final respondendo pronto/passar; o avancar põe o gatilho do passo final na pilha
  const fim = (x: any) => x.turno.passo === 'final';
  for (let g = 0; !fim(e) && g < 100; g++) { M.avancar(e, fim); if (!fim(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar')), fim); }
  M.avancar(e); resolveTudo(e, sim);
};
const urso1 = (): any => [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }];
const noUrso = (e: any) => (p: any) => p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Grizzly Bears' && e.objs[o.o ?? o.id]?.ctrl === 0);
const bolt = (e: any, alvo: (p: any) => number = alvoJ(1)) => joga(e, 'Lightning Bolt', alvo);

// ---------- marcadores e proliferar ----------
prova('Winding Constrictor', 'marcadores em artefato/criatura sua: um a mais', () => { const { e } = elspeth0([[0, 'Winding Constrictor'], [0, 'Grizzly Bears']]); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2); });
prova('Winding Constrictor', 'você ganharia marcadores: um a mais (radiação)', () => {
  const e = cena({ campo: [[0, 'Winding Constrictor']], mao: [[0, 'Mariposa Military Base']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Mariposa Military Base'); resolveTudo(e, sim); igual(rad(e, 0), 3);
});
prova('Branching Evolution', 'marcadores +1/+1 em criatura sua: o dobro', () => { const { e } = elspeth0([[0, 'Branching Evolution'], [0, 'Grizzly Bears']]); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2); });
prova('Hardened Scales', 'marcadores +1/+1 em criatura sua: um a mais', () => {
  const { e } = elspeth0([[0, 'Hardened Scales'], [0, 'Grizzly Bears'], [1, 'Hill Giant']]); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2); igual(mais1(objN(e, 1, 'Hill Giant')), 0, 'do oponente não');
});
prova('Inexorable Tide', 'você conjura mágica: prolifera', () => {
  const e = cena({ campo: [[0, 'Inexorable Tide'], [0, 'Mountain'], urso1()], mao: [[0, 'Lightning Bolt']] }); bolt(e, ou(alvoJ(1), noUrso(e))); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2);
});
prova('Atomize', 'destrói permanente não-terreno alvo; prolifera', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...terrenos(2, 0, 'Wastes'), urso1(), [1, 'Mind Stone']], mao: [[0, 'Atomize']] });
  joga(e, 'Atomize', ou(alvoN(e, 'Mind Stone'), noUrso(e))); igual(noCampo(e, 1), []); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2);
});
prova('Radstorm', 'tempestade; prolifera (cada cópia também)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Island'], ...terrenos(3, 0, 'Wastes'), urso1()], mao: [[0, 'Lightning Bolt'], [0, 'Radstorm']] });
  bolt(e); joga(e, 'Radstorm', noUrso(e)); igual(mais1(objN(e, 0, 'Grizzly Bears')), 3, '1 + cópia (1) + original (1)');
});
prova('Vexing Radgull', 'dano de combate: sem radiação ganha duas; com radiação, prolifera', () => {
  const e = cena({ campo: [[0, 'Vexing Radgull']] }); ataca(e, ['Vexing Radgull']); igual(rad(e, 1), 2); ok(M.temKw(e, objN(e, 0, 'Vexing Radgull'), 'voar'), 'voar');
  const f = cena({ campo: [[0, 'Vexing Radgull']] }); f.jogs[1].marc = { ...(f.jogs[1].marc || {}), rad: 1 };
  ataca(f, ['Vexing Radgull'], (p: any) => p.ops.findIndex((o: any) => o.jog === 1 || o.j === 1)); igual(rad(f, 1), 2, 'proliferou: 1 → 2');
});
prova('Inspiring Call', 'compra 1 por criatura sua com +1/+1; elas ganham indestrutível', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(2, 0, 'Wastes'), urso1(), [0, 'Hill Giant', { obj: { marc: { '+1/+1': 2 } } }], [0, 'Llanowar Elves']], mao: [[0, 'Inspiring Call']] });
  const m0 = mao(e); joga(e, 'Inspiring Call'); igual(mao(e) - m0, -1 + 2); ok(M.temKw(e, objN(e, 0, 'Hill Giant'), 'indestrutivel') && !M.temKw(e, objN(e, 0, 'Llanowar Elves'), 'indestrutivel'), 'só as com marcador');
});
prova('Contaminated Drink', 'compra X e ganha metade de X em radiação (arredonda para cima)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Contaminated Drink']] }); const m0 = mao(e);
  joga(e, 'Contaminated Drink', (p: any) => p.tipo === 'x' ? 0 : -1); igual(mao(e) - m0, -1 + 3); igual(rad(e, 0), 2);
});
prova('Nuclear Fallout', 'cada criatura −2X/−2X; cada jogador ganha X radiações', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Wastes'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Nuclear Fallout']] });
  joga(e, 'Nuclear Fallout', (p: any) => p.tipo === 'x' ? 0 : -1); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'urso −2/−2 morre'); igual(pt(e, objN(e, 1, 'Hill Giant')), [1, 1]); igual([rad(e, 0), rad(e, 1)], [1, 1]);
});

// ---------- morte, moer ----------
prova('Syr Konrad, the Grim', 'outra criatura morre: 1 de dano a cada oponente', () => {
  const e = cena({ campo: [[0, 'Syr Konrad, the Grim'], ...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, 'Murder']] }); joga(e, 'Murder', alvoN(e, 'Hill Giant')); igual(e.jogs[1].vida, 39);
});
prova('Syr Konrad, the Grim', '{1}{B}: cada jogador mói 1 (criatura moída: 1 de dano)', () => {
  const e = cena({ campo: [[0, 'Syr Konrad, the Grim'], [0, 'Swamp'], [0, 'Wastes']] }); topoDele(e, ['Grizzly Bears']); const g0 = grim(e, 0), g1 = grim(e, 1);
  M.avancar(e); ativa(e, 'Syr Konrad, the Grim', 0); resolveTudo(e); igual([g0 - grim(e, 0), g1 - grim(e, 1)], [1, 1]); igual(e.jogs[1].vida, 39, 'Bears moído');
});
prova('The Master of Lake-town', 'toque mortífero; jogador perde vida: mói essa quantidade', () => {
  const e = cena({ campo: [[0, 'The Master of Lake-town'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const g1 = grim(e, 1); bolt(e); igual(g1 - grim(e, 1), 3);
  ok(M.temKw(e, objN(e, 0, 'The Master of Lake-town'), 'toqueMortifero'), 'toque mortífero');
});
prova('Tato Farmer', 'terreno entra: pode ganhar duas radiações; {T}: terreno moído neste turno entra virado sob seu controle', () => {
  const { e } = crabLand([[0, 'Tato Farmer']], ['Wastes', 'Wastes', 'Wastes'], sim); igual(rad(e, 0), 2); const t0 = noCampo(e, 0).length;
  M.avancar(e); ativa(e, 'Tato Farmer', 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : -1);
  igual(noCampo(e, 0).length, t0 + 1, 'um Wastes do cemitério dele'); const w = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.dono === 1); igual(w.length, 1); ok(w[0].virada, 'virado');
});
prova('Cauldron of Essence', 'criatura sua morre: oponentes perdem 1 e você ganha 1', () => {
  const e = cena({ campo: [[0, 'Cauldron of Essence'], ...terrenos(3, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, 'Murder']] }); joga(e, 'Murder', alvoN(e, 'Grizzly Bears')); igual([e.jogs[1].vida, e.jogs[0].vida], [39, 41]);
});
prova('Cauldron of Essence', '{1}{B}{G},{T}, sacrifique criatura: volta criatura alvo do seu cemitério', () => {
  const e = cena({ campo: [[0, 'Cauldron of Essence'], [0, 'Swamp'], [0, 'Forest'], [0, 'Wastes'], [0, 'Hill Giant']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Cauldron of Essence', 0); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), (p: any) => p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Hill Giant')));
  ok(noCampo(e, 0).includes('Grizzly Bears') && !noCampo(e, 0).includes('Hill Giant'), 'Bears voltou, Hill Giant sacrificado'); igual(e.jogs[1].vida, 39, 'o sacrifício drena');
});
prova('Bloodchief Ascension', 'passo final: oponente perdeu 2+ no turno → marcador de missão', () => {
  const e = cena({ campo: [[0, 'Bloodchief Ascension'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); bolt(e); aoFinal(e);
  igual((objN(e, 0, 'Bloodchief Ascension').marc || {}).quest || (objN(e, 0, 'Bloodchief Ascension').marc || {}).missao, 1);
});
reprovada('Bloodchief Ascension', 'com 3+ marcadores: carta vai ao cemitério do oponente → ele perde 2 e você ganha 2', 'com 3 marcadores de missão, Murder no Hill Giant do oponente: o "may" é perguntado e aceito, mas ninguém perde nem ganha vida (40/40)', () => {
  const e = cena({ campo: [[0, 'Bloodchief Ascension', { obj: { marc: { quest: 3 } } }], ...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, 'Murder']] });
  joga(e, 'Murder', ou(alvoN(e, 'Hill Giant'), sim)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Hill Giant no cemitério dele'); igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42]);
});
prova('Fraying Sanity', 'encanta jogador; passo final: ele mói tantas quantas foram ao cemitério dele no turno', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, 'Wastes'], [0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Fraying Sanity'], [0, 'Lightning Bolt']] });
  joga(e, 'Fraying Sanity', (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  bolt(e, alvoN(e, 'Grizzly Bears')); aoFinal(e); igual(naZona(e, 1, 'cemiterio').length, 2, 'o urso foi ao cemitério: mói 1 (conta pelo cemitério: o turno dele já comprou)');
});
prova('Casualties of War', 'escolhe um ou mais: destrói artefato, criatura, encantamento, terreno, planeswalker', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Wastes'), [1, 'Mind Stone'], [1, 'Hill Giant'], [1, 'Parallel Lives'], [1, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Casualties of War']] });
  const usados: number[] = [];
  joga(e, 'Casualties of War', (p: any) => {
    if (p.tipo === 'modo') { const k = p.ops.findIndex((o: any) => o.a === 'modo' && o.m < 4 && !usados.includes(o.m)); if (k >= 0) { usados.push(p.ops[k].m); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }
    return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.ctrl === 1) : -1;
  });
  igual(noCampo(e, 1), [], 'artefato, criatura, encantamento e terreno dele'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'o meu fica');
});

// ---------- artefatos e terrenos ----------
prova('Conduit of Worlds', 'você pode jogar terrenos do seu cemitério', () => {
  const e = cena({ campo: [[0, 'Conduit of Worlds']] }); e.por(0, 'Forest', { zona: 'cemiterio' }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'), 'Forest do cemitério');
});
prova('Hedge Shredder', 'ataca: pode moer 2; terrenos que vão do grimório ao cemitério entram virados', () => {
  const e = cena({ campo: [[0, 'Hedge Shredder'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'Hedge Shredder'); resolveTudo(e, pega(e, 'Grizzly Bears'));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hedge Shredder')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(sim));
  const w = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.n === 'Wastes'); igual(w.length, 2, 'os 2 Wastes moídos entraram'); ok(w.every((o: any) => o.virada), 'virados');
});
prova('Cephalid Coliseum', '{T}: {U} com 1 de dano', () => { const e = cena({ campo: [[0, 'Cephalid Coliseum']] }); ok(tem(pacotes(e, objN(e, 0, 'Cephalid Coliseum')), 'U'), '{U}'); });
prova('Command Beacon', '{T}: {C}', () => { const e = cena({ campo: [[0, 'Command Beacon']] }); ok(tem(pacotes(e, objN(e, 0, 'Command Beacon')), 'C'), '{C}'); });
prova('Crypt of Agadeem', 'entra virado; {T}: {B}', () => {
  const e = cena({ mao: [[0, 'Crypt of Agadeem']] }); jogaTerreno(e, 'Crypt of Agadeem'); ok(objN(e, 0, 'Crypt of Agadeem').virada, 'virado'); ok(tem(pacotes(e, desvirado(e, 'Crypt of Agadeem')), 'B'), '{B}');
});
