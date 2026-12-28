// src/motor/testes/prova/mesa-spirit-deck23-5.test.ts — SPIRITSEER nuvem 23/12: cartas novas dos decks Gorbag of Minas Morgul e Okaun/Zndrsplt (moedas).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, podeConjurar, ativa } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
// moedas: sequência de resultados (true = ganha/cara); a última se repete
const comMoedas = <T,>(seq: boolean[], fn: () => T): T => { const A = M.aleat; let i = 0;
  try { M.aleat = () => (seq[Math.min(i++, seq.length - 1)] ? 0.9 : 0.1); return fn(); } finally { M.aleat = A; } };
const comMoeda = <T,>(cara: boolean, fn: () => T): T => comMoedas([cara], fn);
const IS = 'Island', MT = 'Mountain', GB = 'Grizzly Bears';
const ataca = (e: any, n: string, f = (_p: any) => -1) => { const o = objN(e, 0, n); o.doente = false; o.entrouT = -1; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e, f); return o; };

// ── Krark's Thumb ({2} artefato lendário) ──
const KT = "Krark's Thumb";
prova(KT, 'Legendary Artifact: com {2} entra no campo como artefato lendário', () => {
  const e = cena({ campo: [...terrenos(2, 0, MT)], mao: [[0, KT]] }); conjura(e, KT);
  const o = objN(e, 0, KT); ok(o, 'no campo'); const d = M.dadoDe(e, o); ok(d.tipos.includes('Artifact') && d.super.includes('Legendary'));
});

// ── Mogg Assassin ({2}{R} Goblin Assassin 2/1) ──
const MA = 'Mogg Assassin';
prova(MA, 'Creature — Goblin Assassin 2/1 por {2}{R} (a habilidade {T} com alvo escolhido pelo oponente fica em falta)', () => {
  const e = cena({ campo: [...terrenos(3, 0, MT)], mao: [[0, MA]] }); conjura(e, MA); igual(pt(e, objN(e, 0, MA)), [2, 1]);
});

// ── Mutalith Vortex Beast ({4}{U}{R} 6/6, atropelar) ──
const MV = 'Mutalith Vortex Beast';
const vortex = (seq: boolean[]) => {
  const e = cena({ jogs: 3, campo: [...terrenos(4, 0, MT), ...terrenos(2, 0, IS)], mao: [[0, MV]] }); const v = [vida(e, 1), vida(e, 2)];
  comMoedas(seq, () => conjura(e, MV)); return [mao(e), v[0] - vida(e, 1), v[1] - vida(e, 2), noCampo(e, 0).includes(MV)];
};
prova(MV, 'Trample: 6/6 com atropelar', () => { const e = cena({ campo: [[0, MV]] }); const o = objN(e, 0, MV); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'atropelar')); });
prova(MV, 'ao entrar, uma moeda por oponente (2): ganhou as duas → compra 2, ninguém leva dano', () => { igual(vortex([true]), [2, 0, 0, true]); });
prova(MV, 'perdeu as duas → 3 de dano em cada oponente, não compra', () => { igual(vortex([false]), [0, 3, 3, true]); });
prova(MV, 'ganhou a 1ª e perdeu a 2ª → compra 1 e só o oponente da moeda perdida leva 3', () => { igual(vortex([true, false]), [1, 0, 3, true]); });

// ── Stitch in Time ({1}{U}{R} feitiço) ──
const ST = 'Stitch in Time';
const stitch = (cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, MT], ...terrenos(2, 0, IS)], mao: [[0, ST]] }); conjura(e, ST);
  return [(e.turnosExtra || []).filter((j: number) => j === 0).length, naZona(e, 0, 'cemiterio').includes(ST)];
});
prova(ST, 'ganhou a moeda: um turno extra depois deste', () => { igual(stitch(true), [1, true]); });
prova(ST, 'perdeu a moeda: nada de turno extra', () => { igual(stitch(false), [0, true]); });
const stitchKT = (seq: boolean[], polegar: boolean) => {   // a cena fica fora das moedas: só as jogadas pela mágica leem a sequência
  const e = cena({ campo: [[0, MT], ...terrenos(2, 0, IS), ...(polegar ? [[0, KT]] : [])], mao: [[0, ST]] } as any); M.avancar(e);
  comMoedas(seq, () => conjura(e, ST)); return (e.turnosExtra || []).filter((j: number) => j === 0).length;
};
prova(KT, "If you would flip a coin, instead flip two coins and ignore one: com o Thumb, perde e ganha = fica com a que ganhou (Stitch in Time)", () => {
  igual([stitchKT([false, true], false), stitchKT([false, true], true), stitchKT([false, false], true), stitchKT([true, false], true)], [0, 1, 0, 1],
    'sem Thumb a 1ª perde; com Thumb basta uma das duas');
});

// ── Tavern Scoundrel ({1}{R} Human Rogue 1/3) ──
const TS = 'Tavern Scoundrel';
const pegaUrso = (e: any) => (p: any) => p.ops ? p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o]?.n === GB) || (o.id !== undefined && p.tipo !== 'acao' && e.objs[o.id]?.n === GB)) : -1;
prova(TS, '{1}, {T}, Sacrifice another permanent: Flip a coin — paga com a Montanha, vira e sacrifica o Urso', () => {
  comMoeda(true, () => {
    const e = cena({ campo: [[0, TS], [0, MT], [0, GB]] }); const t = objN(e, 0, TS); igual(pt(e, t), [1, 3]); t.doente = false; t.entrouT = -1;
    M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TS); resolveTudo(e, pegaUrso(e));
    ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso sacrificado'); ok(objN(e, 0, TS).virada, 'virou'); ok(noCampo(e, 0).includes(TS), 'ele mesmo fica');
    ok(M.fxSuportado(M.dadoDe(e, objN(e, 0, TS)).atv[0].fx), 'a moeda é efeito que o motor faz');
  });
});
const tavern = (cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, TS], [0, MT], [0, GB]] }); const t = objN(e, 0, TS); t.doente = false; t.entrouT = -1;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TS); resolveTudo(e, pegaUrso(e));
  return noCampo(e, 0).filter((n: string) => n === 'Treasure').length;
});
prova(TS, 'Whenever you win one or more coin flips, create two Treasure tokens: ganhou → 2 Tesouros', () => { igual(tavern(true), 2); });
prova(TS, 'controle: perdeu a moeda → nenhum Tesouro', () => { igual(tavern(false), 0); });
prova(TS, 'controle: sozinho (sem outra permanente) não ativa', () => {
  const e = cena({ campo: [[0, TS]] }); const t = objN(e, 0, TS); t.doente = false; t.entrouT = -1; M.avancar(e);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TS), 'sem {1} nem o que sacrificar');
});

// ── Two-Headed Giant ({2}{R}{R} Giant Warrior 4/4) ──
const TH = 'Two-Headed Giant';
const gigante = (seq: boolean[]) => {
  const e = cena({ campo: [[0, TH]] }); const o = comMoedas(seq, () => ataca(e, TH)); return [kw(e, o, 'golpeDuplo'), kw(e, o, 'ameaca')];
};
prova(TH, 'ataca e as duas moedas dão cara: golpe duplo até o fim do turno', () => { igual(gigante([true, true]), [true, false]); });
prova(TH, 'as duas dão coroa: ameaça até o fim do turno', () => { igual(gigante([false, false]), [false, true]); });
prova(TH, 'uma cara e uma coroa: nada', () => { igual(gigante([true, false]), [false, false]); });
prova(TH, 'golpe duplo: o 4/4 causa 8 sem bloqueio', () => {
  comMoeda(true, () => { const e = cena({ campo: [[0, TH]] }); const v = vida(e, 1); ataca(e, TH);
    for (let g = 0; g < 200 && e.turno.passo !== 'principal2' && !e.fim; g++) { M.avancar(e); if (e.perg) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto') >= 0 ? e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto') : 0); }
    igual(v - vida(e, 1), 8); });
});

// ── Yusri, Fortune's Flame ({1}{U}{R} Efreet 2/3, voar) ──
const YU = "Yusri, Fortune's Flame";
const numero = (n: number) => (p: any) => p.ops && p.ops.some((o: any) => o.v === n) && p.ops.length > 1 && p.ops.every((o: any) => typeof o.v === 'number') ? p.ops.findIndex((o: any) => o.v === n) : -1;
const yusri = (n: number, cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, YU]] }); const m0 = mao(e), v0 = vida(e, 0); ataca(e, YU, numero(n)); return { e, compra: mao(e) - m0, dano: v0 - vida(e, 0) };
});
prova(YU, 'Flying: 2/3 voador', () => { const e = cena({ campo: [[0, YU]] }); const o = objN(e, 0, YU); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'voar')); });
prova(YU, 'ataca, escolhe 3, ganha as 3 → compra 3, sem dano', () => { const r = yusri(3, true); igual([r.compra, r.dano], [3, 0]); });
prova(YU, 'escolhe 3, perde as 3 → não compra e leva 2 por moeda perdida (6)', () => { const r = yusri(3, false); igual([r.compra, r.dano], [0, 6]); });
prova(YU, 'escolhe 2: ganha uma e perde outra → compra 1, leva 2', () => {
  const e = cena({ campo: [[0, YU]] }); const m0 = mao(e), v0 = vida(e, 0); comMoedas([true, false], () => ataca(e, YU, numero(2))); const r = [mao(e) - m0, v0 - vida(e, 0)];
  igual(r, [1, 2]);
});
prova(YU, 'ganhou as cinco: neste turno conjura da mão sem pagar (Hill Giant sem terreno); com quatro, não', () => {
  const tem = (n: number) => comMoeda(true, () => { const e = cena({ campo: [[0, YU]], mao: [[0, 'Hill Giant']] }); ataca(e, YU, numero(n));
    andaAte(e, 'principal2'); return podeConjurar(e, 'Hill Giant'); });
  ok(tem(5), 'com 5 ganhas: conjura grátis'); ok(!tem(4), 'controle: com 4 não');
});

// ── Zndrsplt, Eye of Wisdom ({4}{U} Homunculus 1/4) ──
const ZN = 'Zndrsplt, Eye of Wisdom';
prova(ZN, 'Legendary Creature 1/4 com parceiro com Okaun', () => {
  const e = cena({ campo: [...terrenos(5, 0, IS)], mao: [[0, ZN]] }); conjura(e, ZN); const o = objN(e, 0, ZN); igual(pt(e, o), [1, 4]);
  ok(M.dadoDe(e, o).kw.some((k: any) => k.k === 'parceiroCom' && k.de === 'Okaun, Eye of Chaos'));
});
prova(ZN, 'Partner with: ao entrar, o jogador alvo pode pôr o Okaun do grimório na mão', () => {
  const e = cena({ campo: [...terrenos(5, 0, IS)], mao: [[0, ZN]] }); e.por(0, 'Okaun, Eye of Chaos', { zona: 'grimorio' });
  conjura(e, ZN, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  ok(naZona(e, 0, 'mao').includes('Okaun, Eye of Chaos'), 'Okaun na mão: ' + naZona(e, 0, 'mao'));
});
const zndr = (seq: boolean[]) => {
  const e = cena({ campo: [[0, ZN]] }); andaAte(e, 'inicioCombate'); const m0 = mao(e);
  comMoedas(seq, () => { if (!e.perg) M.avancar(e); resolveTudo(e); }); return mao(e) - m0;
};
prova(ZN, 'início do combate: moedas até perder; cada moeda ganha compra 1 (ganha, ganha, perde → compra 2)', () => { igual(zndr([true, true, false]), 2); });
prova(ZN, 'controle: perdeu a primeira → não compra', () => { igual(zndr([false]), 0); });

// IA: "escolher um oponente" com a opção em jog (Faramir, Prince of Ithilien / escolherOponente) — antes lia só op.v e quebrava
prova('Faramir, Prince of Ithilien', 'IA: oponente com menos vida também quando a opção vem em jog', () => {
  const e = cena({ jogs: 4 }); e.jogs[1].vida = 30; e.jogs[2].vida = 7; e.jogs[3].vida = 20;
  const ops = [1, 2, 3].map(j => ({ a: 'jogador', jog: j }));
  igual(M.oponenteFraco(e, { j: 0, ops }), 1);
  igual(M.oponenteFraco(e, { j: 0, ops: [1, 2, 3].map(v => ({ a: 'jogador', v })) }), 1);
});

prova("Auntie's Snitch", 'Prowl {1}{B}: com 2 Pântanos só conjura depois que um Goblin ou Ladino seu causou dano de combate a jogador; sem isso precisa de 3', () => {
  for (const rondou of [false, true]) {
    const e = cena({ campo: [...terrenos(2, 0, 'Swamp')], mao: [[0, "Auntie's Snitch"]] });
    if (rondou) e.jogs[0].danoCombT = { t: e.turno.n, sub: ['Goblin'] };
    const s = e.jogs[0].zonas.mao[0];
    igual(!!M.podeConjurar(e, 0, e.objs[s]), rondou, rondou ? 'pelo rondar' : 'sem dano de Goblin/Ladino');
    if (rondou) { conjura(e, "Auntie's Snitch"); ok(noCampo(e, 0).includes("Auntie's Snitch"), 'entrou pelo rondar'); }
  }
});

prova('Earwig Squad', 'Prowl {2}{B}: pelo rondar entra e exila 3 cartas do grimório do oponente alvo; pelo custo normal não exila nada', () => {
  for (const rondou of [false, true]) {
    const e = cena({ campo: [...terrenos(rondou ? 3 : 5, 0, 'Swamp')], mao: [[0, 'Earwig Squad']] });
    if (rondou) e.jogs[0].danoCombT = { t: e.turno.n, sub: ['Rogue'] };
    const g = e.jogs[1].zonas.grimorio.length, x = e.jogs[1].zonas.exilio.length;
    conjura(e, 'Earwig Squad', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
    ok(noCampo(e, 0).includes('Earwig Squad'), 'entrou');
    igual([g - e.jogs[1].zonas.grimorio.length, e.jogs[1].zonas.exilio.length - x], rondou ? [3, 3] : [0, 0], rondou ? 'rondar: 3 exiladas' : 'normal: nada');
  }
});

prova('Tevesh Szat, Doom of Fools', '+1: sacrifica outra criatura e compra 2; se era comandante, compra 3', () => {
  for (const cmd of [false, true]) {
    const e = cena({ campo: [[0, 'Tevesh Szat, Doom of Fools'], [0, GB]] });
    const b = objN(e, 0, GB); if (cmd) b.cmd = true;
    const m = mao(e);
    ativa(e, 'Tevesh Szat, Doom of Fools', 1); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
    ok(!noCampo(e, 0).includes(GB), 'sacrificou'); igual(mao(e) - m, cmd ? 3 : 2, cmd ? 'comandante: 3' : 'comum: 2');
  }
});

prova('Nicol Bolas, Planeswalker', '−9 mirando planeswalker: 7 de dano nele, o controlador descarta 7 e sacrifica 7 permanentes', () => {
  const NB = 'Nicol Bolas, Planeswalker';
  const e = cena({ campo: [[0, NB], [1, 'Tevesh Szat, Doom of Fools'], ...Array(8).fill([1, GB])], mao: Array(8).fill([1, GB]) });
  objN(e, 0, NB).marc = { loyalty: 9 };
  if (!e.perg) M.avancar(e);
  const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === NB && o.k === 2); ok(i >= 0, '−9 oferecido');
  M.responder(e, i, (x: any) => x.turno.passo !== 'principal1');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Tevesh Szat, Doom of Fools') : -1);
  ok(!noCampo(e, 1).includes('Tevesh Szat, Doom of Fools'), 'planeswalker saiu'); igual([mao(e, 1), noCampo(e, 1).length], [1, 1], 'descartou 7 e sacrificou 7');
  igual(vida(e, 1), 40, 'o jogador não levou dano');
});

prova('Chandra, Pyromaster', '+1: 1 de dano no jogador alvo ou no planeswalker alvo, e 1 numa criatura alvo que não pode bloquear', () => {
  const CP = 'Chandra, Pyromaster', TS = 'Tevesh Szat, Doom of Fools';
  for (const pw of [false, true]) {
    const e = cena({ campo: [[0, CP], [1, TS], [1, 'Llanowar Elves']] });
    ativa(e, CP, 0);
    resolveTudo(e, (p: any) => p.tipo !== 'alvo' ? -1 : p.ops.findIndex((o: any) => pw ? o.o !== undefined && e.objs[o.o].n === TS : o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === 'Llanowar Elves')));
    igual([vida(e, 1), objN(e, 1, TS).marc.loyalty], pw ? [40, 3] : [39, 4], pw ? 'planeswalker: −1 de lealdade' : 'jogador: −1 de vida');
  }
});

prova('Narset of the Ancient Way', '−2: compra 1, descarta uma não-terreno de VM 4 e causa 4 de dano na criatura alvo', () => {
  const NA = 'Narset of the Ancient Way';
  const e = cena({ campo: [[0, NA], [1, 'Serra Angel']], mao: [[0, 'Serra Angel']] });
  ativa(e, NA, 1);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim')
    : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Serra Angel')
    : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Serra Angel'));
  ok(naZona(e, 0, 'cemiterio').includes('Serra Angel'), 'descartou o Serra Angel'); ok(!noCampo(e, 1).includes('Serra Angel'), '4 de dano matou a 4/4');
});
prova('Narset of the Ancient Way', '−2: "if a nonland card is discarded this way": descartando terreno, não há gatilho (nem pede alvo)', () => {
  const NA = 'Narset of the Ancient Way';
  const e = cena({ campo: [[0, NA], [1, 'Serra Angel']], mao: [[0, 'Forest']] }); let alvo = 0;
  ativa(e, NA, 1);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'alvo' ? (alvo++, p.ops.findIndex((o: any) => o.o !== undefined))
    : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Forest'));
  ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'descartou a Floresta'); igual(alvo, 0, 'sem pedido de alvo'); ok(noCampo(e, 1).includes('Serra Angel'));
});

prova('Ajani, Sleeper Agent', '+1: revela o topo; não sendo criatura nem planeswalker, PODE pôr no fundo (sim → fundo, não → fica no topo)', () => {
  const AJ = 'Ajani, Sleeper Agent';
  for (const fundo of [false, true]) {
    const e = cena({ campo: [[0, AJ]] }); const g = e.jogs[0].zonas.grimorio, topo = g[g.length - 1];
    ativa(e, AJ, 0);
    resolveTudo(e, (p: any) => { const k = p.ops.findIndex((o: any) => o.a === (fundo ? 'sim' : 'nao') || o.z === (fundo ? 'fundo' : 'grimorio')); return k; });
    const g2 = e.jogs[0].zonas.grimorio; igual(fundo ? g2[0] : g2[g2.length - 1], topo, fundo ? 'foi ao fundo' : 'ficou no topo');
  }
});

prova('Chandra, Fire Artisan', 'quando marcadores de lealdade saem dela (custo −7 ou dano), causa esse tanto de dano ao oponente alvo; o +1 não dispara', () => {
  const CF = 'Chandra, Fire Artisan', alvoOp = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
  { const e = cena({ campo: [[0, CF]] }); ativa(e, CF, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : alvoOp(p));
    igual([vida(e, 1), objN(e, 0, CF).marc.loyalty], [40, 5], '+1: nenhum marcador saiu, sem dano'); }
  { const e = cena({ campo: [[0, CF]] }); const o = objN(e, 0, CF); o.marc.loyalty = 7; ativa(e, CF, 1);
    resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((x: any) => x.a === 'nao') : alvoOp(p));
    igual(vida(e, 1), 33, '−7: 7 marcadores saíram = 7 de dano'); }
  const raio = (lea: number) => { const e = cena({ campo: [[0, CF], ...terrenos(1, 0, MT)], mao: [[0, 'Lightning Bolt']] }); const o = objN(e, 0, CF); o.marc.loyalty = lea;
    let n = 0; conjura(e, 'Lightning Bolt', (p: any) => { if (p.tipo !== 'alvo') return -1; const b = n++ === 0; return p.ops.findIndex((x: any) => b ? x.o === o.id : x.jog === 1); }); return { e, o }; };
  { const { e, o } = raio(4); igual([vida(e, 1), o.marc.loyalty], [37, 1], 'Raio (3) nela com 4: tirou 3, causou 3'); }
  { const { e } = raio(2); igual(vida(e, 1), 38, 'Raio (3) nela com 2: só os 2 que tinha saem, causa 2 (mesmo morrendo)'); ok(!noCampo(e, 0).includes(CF), 'morreu'); }
});
