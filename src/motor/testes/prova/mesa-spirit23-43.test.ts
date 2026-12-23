// src/motor/testes/prova/mesa-spirit23-43.test.ts — SPIRITSEER nuvem 23/12: cartas novas (Secret Lair de Duna). Esperado: Oracle.
import { prova, respE, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, objN, terrenos, opsDe, andaAte, ate, atacaCom, fecha, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const compra = (e: any, j: number, n = 1, f = (_p: any) => -1) => { M.comprar(e, j, n); segue(e); resolveTudo(e, f); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j: number) => e.jogs[j].zonas.mao.length;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const conjuraveisAgora = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n + '@' + e.objs[o.id].zona); };
const terrenosAgora = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'terreno').map((o: any) => e.objs[o.id].n + '@' + e.objs[o.id].zona); };

// ── Princess Irulan Corrino ──
const PI = 'Princess Irulan Corrino';
prova(PI, 'Whenever you draw your second card each turn, you gain 2 life (a primeira não, a terceira não)', () => {
  const e = cena({ campo: [[0, PI]] }); const v = vida(e, 0);
  compra(e, 0); igual(vida(e, 0), v, 'primeira: nada'); compra(e, 0); igual(vida(e, 0), v + 2, 'segunda: +2'); compra(e, 0); igual(vida(e, 0), v + 2, 'terceira: nada');
});
prova(PI, 'Whenever an opponent draws their second card each turn, they lose 2 life', () => {
  const e = cena({ jogs: 3, campo: [[0, PI]] }); const v = [vida(e, 1), vida(e, 2)];
  compra(e, 1); compra(e, 1); igual([vida(e, 1), vida(e, 2)], [v[0] - 2, v[1]], 'só quem comprou a segunda perde');
});
prova(PI, '{T}: You and target opponent each draw two cards (e a segunda de cada um dispara as duas linhas)', () => {
  const e = cena({ campo: [[0, PI]] }); const m = [mao(e, 0), mao(e, 1)], v = [vida(e, 0), vida(e, 1)];
  ativa(e, PI); resolveTudo(e); igual([mao(e, 0), mao(e, 1)], [m[0] + 2, m[1] + 2], 'dois cada'); ok(objN(e, 0, PI).virada, 'virou');
  igual([vida(e, 0), vida(e, 1)], [v[0] + 2, v[1] - 2], 'eu ganho 2, o oponente perde 2');
});

// ── Muad'Dib, Prophet Foretold ──
const MD = "Muad'Dib, Prophet Foretold", HG = 'Hill Giant', FO = 'Forest';
const delirio = (e: any) => { for (const n of ['Forest', 'Grizzly Bears', 'Lightning Bolt', 'Sol Ring']) e.por(0, n, { zona: 'cemiterio' }); };
prova(MD, 'Delirium: com quatro tipos no cemitério posso conjurar a mágica do topo (e jogar o terreno do topo)', () => {
  const e = cena({ campo: [[0, MD], ...terrenos(4)] }); delirio(e); noGrim(e, HG); ok(conjuraveisAgora(e).includes(HG + '@grimorio'), 'Gigante do topo');
  const t = cena({ campo: [[0, MD]] }); delirio(t); noGrim(t, FO); ok(terrenosAgora(t).includes(FO + '@grimorio'), 'terreno do topo');
});
prova(MD, 'controle: com só três tipos no cemitério o topo não é jogável', () => {
  const e = cena({ campo: [[0, MD], ...terrenos(4)] }); for (const n of ['Forest', 'Grizzly Bears', 'Lightning Bolt']) e.por(0, n, { zona: 'cemiterio' });
  noGrim(e, HG); ok(!conjuraveisAgora(e).includes(HG + '@grimorio'), 'três tipos não bastam');
});
prova(MD, 'Landfall: whenever a land you control enters, you may mill a card (sim moe; não fica)', () => {
  for (const [f, n] of [[sim, 1], [nao, 0]] as const) {
    const e = cena({ campo: [[0, MD]], mao: [[0, FO]] }); const c0 = naZona(e, 0, 'cemiterio').length; M.avancar(e);
    respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO); resolveTudo(e, f);
    igual(naZona(e, 0, 'cemiterio').length, c0 + n, n ? 'moeu' : 'recusou');
  }
});

// ── Shai-Hulud ──
const SH = 'Shai-Hulud';
prova(SH, 'Trample, indestructible; ao entrar destrói todos os artefatos e encantamentos (de todos; criatura fica)', () => {
  const e = cena({ campo: [...terrenos(9, 0, FO), [0, 'Sol Ring'], [1, 'Mind Stone'], [1, 'Rhystic Study'], [1, 'Grizzly Bears']], mao: [[0, SH]] });
  joga(e, SH); ok(noCampo(e, 0).includes(SH), 'entrou');
  ok(!noCampo(e).includes('Sol Ring') && !noCampo(e).includes('Mind Stone') && !noCampo(e).includes('Rhystic Study'), 'artefatos e encantamentos saíram');
  ok(noCampo(e, 1).includes('Grizzly Bears'), 'criatura fica');
  const kws = M.carta(SH).kw.map((k: any) => k.k); ok(kws.includes('atropelar') && kws.includes('indestrutivel'));
});

// ── Chani, Blade of Sietch Tabr ──
const CH = 'Chani, Blade of Sietch Tabr', DS = 'Ifnir Deadlands', GB = 'Grizzly Bears';
const alvoNome = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova(CH, 'Double strike; You may play an additional land on each of your turns (dois terrenos no turno; sem ela, um)', () => {
  const e = cena({ campo: [[0, CH]], mao: [[0, FO], [0, FO]] }); ok(M.temKw(e, objN(e, 0, CH), 'golpeDuplo'));
  jogaTerreno(e, FO, alvoNome(e, CH)); ok(terrenosAgora(e).includes(FO + '@mao'), 'o segundo terreno ainda é oferecido');
  const c = cena({ campo: [[0, GB]], mao: [[0, FO], [0, FO]] }); jogaTerreno(c, FO); ok(!terrenosAgora(c).includes(FO + '@mao'), 'controle: sem a Chani só um');
});
prova(CH, 'Landfall: +1/+1 na criatura alvo; terreno que não é Deserto não dá pressa/resguardo', () => {
  const e = cena({ campo: [[0, CH], [0, GB, { doente: true }]], mao: [[0, FO]] }); jogaTerreno(e, FO, alvoNome(e, GB));
  const g = objN(e, 0, GB); igual(mais1(g), 1, '+1/+1 no Urso'); ok(!M.temKw(e, g, 'pressa') && !M.temKw(e, g, 'antimagia'), 'Floresta não é Deserto');
});
prova(CH, 'If that land is a Desert, that creature gains vigilance, hexproof, and haste until end of turn', () => {
  const e = cena({ campo: [[0, CH], [0, GB, { doente: true }]], mao: [[0, DS]] }); jogaTerreno(e, DS, alvoNome(e, GB));
  const g = objN(e, 0, GB); igual(mais1(g), 1); ok(['vigilancia', 'antimagia', 'pressa'].every(k => M.temKw(e, g, k)), 'as três');
  andaAte(e, 'final'); andaAte(e, 'limpeza'); M.avancar(e); ok(!M.temKw(e, objN(e, 0, GB), 'pressa'), 'acabou no fim do turno');
});

// ── Reverend Mother Jessica ──
const RJ = 'Reverend Mother Jessica', LE = 'Llanowar Elves';
prova(RJ, 'Prowess, prowess: uma mágica não-criatura dá +2/+2 até o fim do turno', () => {
  const e = cena({ campo: [[0, RJ], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  const o = objN(e, 0, RJ); igual([M.poder(e, o), M.resistencia(e, o)], [4, 4]);
});
prova(RJ, 'ataca: para cada oponente vira e incita até uma criatura dele com poder menor (a de poder igual/maior não serve)', () => {
  const e = cena({ jogs: 3, campo: [[0, RJ], [1, LE], [1, HG], [2, GB], [2, LE]] }); const vistos: string[][] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RJ)); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].ctrl + ':' + e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined); });
  igual(vistos.length, 2, 'um alvo por oponente'); ok(vistos.flat().every(x => x.endsWith(LE)), 'só Elfos (poder 1 < 2): ' + JSON.stringify(vistos));
  for (const j of [1, 2]) { const l = objN(e, j, LE); ok(l.virada && M.tempNoObj(e, l, 'incitado'), 'Elfo do jogador ' + j + ' virado e incitado'); }
  ok(!objN(e, 1, HG).virada && !objN(e, 2, GB).virada, 'Gigante e Urso intactos');
});

// ── Mohiam, Imperial Truthsayer ──
const MO = 'Mohiam, Imperial Truthsayer';
prova(MO, '{T}: olha o topo do grimório do jogador alvo e pode pô-lo no cemitério dele (ou deixar)', () => {
  for (const pora of [true, false]) {
    const e = cena({ campo: [[0, MO]] }); noGrim(e, HG, 1); ativa(e, MO);
    resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.jog === 1); if (p.tipo === 'vigiar' || p.tipo === 'videncia' || p.tipo === 'escolha') { const k = p.ops.findIndex((o: any) => pora ? (o.a === 'cemiterio' || o.para === 'cemiterio') : (o.a === 'topo' || o.para === 'topo' || o.a === 'pronto')); return k; } return -1; });
    igual(naZona(e, 1, 'cemiterio').includes(HG), pora, pora ? 'foi para o cemitério dele' : 'ficou no topo');
  }
});

