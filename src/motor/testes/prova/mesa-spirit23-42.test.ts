// src/motor/testes/prova/mesa-spirit23-42.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Blitzball … Seal of Cleansing).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const joga = (e: any, n: string, face: any, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const sim = (p: any) => (p.tipo === 'talvez' || p.tipo === 'sim') ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const GB = 'Grizzly Bears', A = [0, 'Ornithopter'];
const poe = (e: any) => { e.perg = null; M.avancar(e); resolveTudo(e); };

// ── Blitzball ──
const BZ = 'Blitzball';
prova(BZ, '{T}: Add one mana of any color (paga o {G} do Llanowar Elves sozinho)', () => {
  const e = cena({ campo: [[0, BZ]], mao: [[0, 'Llanowar Elves'], A] }); conjura(e, 'Llanowar Elves');
  ok(noCampo(e, 0).includes('Llanowar Elves'), 'conjurou com a mana do Blitzball'); ok(objN(e, 0, BZ).virada, 'virou');
});
prova(BZ, 'controle: virado, não dá mana (o Elfo fica na mão)', () => {
  const e = cena({ campo: [[0, BZ, { virada: true }]], mao: [[0, 'Llanowar Elves'], A] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Llanowar Elves'), 'sem mana');
});

// ── Bloomvine Regent // Claim Territory ──
const BR = 'Bloomvine Regent', BRN = 'Bloomvine Regent // Claim Territory';
prova(BRN, 'Flying; quando ele entra, você ganha 3 de vida', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest')], mao: [[0, BR], A] }); const v0 = vida(e, 0); conjura(e, BR);
  const r = objN(e, 0, BR); ok(r && M.temKw(e, r, 'voar'), 'no campo, com voar'); igual(vida(e, 0), v0 + 3);
});
prova(BRN, 'another Dragon you control enters: +3 de vida; criatura que não é Dragão nem Dragão do oponente: nada', () => {
  const e = cena({ campo: [[0, BR]] }); const v0 = vida(e, 0);
  e.por(0, 'Balefire Dragon'); poe(e); igual(vida(e, 0), v0 + 3, 'Dragão meu');
  e.por(0, GB); poe(e); igual(vida(e, 0), v0 + 3, 'Urso não');
  e.por(1, 'Balefire Dragon'); poe(e); igual(vida(e, 0), v0 + 3, 'Dragão do oponente não');
});
prova(BRN, 'Claim Territory: até duas Florestas básicas, uma no campo virada e a outra na mão', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest')], mao: [[0, BR], A] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  const m0 = mao(e); joga(e, BR, 0);
  const fl = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Forest'); igual(fl.length, 4, 'uma Floresta a mais no campo');
  igual(fl.filter((o: any) => o.virada).length >= 1, true, 'entrou virada');
  igual(naZona(e, 0, 'mao').filter((n: string) => n === 'Forest').length, 1, 'outra na mão'); igual(mao(e), m0 - 1 + 1);
  ok(!naZona(e, 0, 'mao').includes('Island') && !noCampo(e, 0).includes('Island'), 'Ilha não serve');
});

// ── Songbirds' Blessing ──
const SB = "Songbirds' Blessing";
const comBencao = (aura: boolean) => {
  const e = cena({ campo: [[0, GB]] }); const u = objN(e, 0, GB);
  e.por(0, SB, { obj: { anexo: { id: u.id, ts: u.ts } } });
  if (aura) e.por(0, 'Rancor', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  e.perg = null; return [e, u];
};
prova(SB, 'enchanted creature attacks: revela até achar uma Aura e pode pô-la no campo; o resto vai para o fundo', () => {
  const [e, u] = comBencao(true); const g0 = e.jogs[0].zonas.grimorio.length;
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Rancor') : sim(p));
  ok(noCampo(e, 0).includes('Rancor'), 'Rancor no campo'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'só a Aura saiu do grimório');
  const g = e.jogs[0].zonas.grimorio; ok(['Forest', 'Island'].includes(e.objs[g[0]].n) || ['Forest', 'Island'].includes(e.objs[g[1]].n), 'as reveladas foram para o fundo');
});
prova(SB, 'If you don\'t, put it into your hand', () => {
  const [e, u] = comBencao(true); const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => (p.ctx?.para === 'mao') ? o.id !== undefined && e.objs[o.id].n === 'Rancor' : o.a === 'nenhum') : (p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1));
  ok(!noCampo(e, 0).includes('Rancor'), 'não pôs no campo'); ok(naZona(e, 0, 'mao').includes('Rancor'), 'foi para a mão'); igual(mao(e), m0 + 1);
});

// ── Quest for Renewal ──
const QR = 'Quest for Renewal';
const marcQ = (e: any) => (objN(e, 0, QR).marc as any).quest || 0;
prova(QR, 'Whenever a creature you control becomes tapped, may put a quest counter (uma por criatura)', () => {
  const e = cena({ campo: [[0, QR], [0, GB], [0, 'Hill Giant'], [1, GB]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); resolveTudo(e, sim);
  igual(marcQ(e), 2, 'duas criaturas viraram');
});
const turnoDele = (e: any) => { const dele = (x: any) => x.turno.ativo === 1 && x.turno.passo !== 'desvirar';
  for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); }
  igual(e.turno.ativo, 1, 'turno do oponente'); };
const comQuest = (n: number) => { const e = cena({ campo: [[0, QR], [0, GB, { virada: true }], [0, 'Forest', { virada: true }]] }); (objN(e, 0, QR).marc as any).quest = n; turnoDele(e); return e; };
prova(QR, 'com quatro marcadores desvira suas criaturas no passo de desvirar de cada outro jogador (terreno não)', () => {
  const e = comQuest(4); ok(!objN(e, 0, GB).virada, 'criatura desvirou'); ok(objN(e, 0, 'Forest').virada, 'terreno não (só criaturas)');
});
reprovada(QR, 'controle: com três marcadores não desvira nada no turno do outro', 'desvirar.ts desvirarDe ignora o se da estática desviraNoTurnoDeOutro: desvira mesmo com 3 marcadores', () => {
  const e = comQuest(3); ok(objN(e, 0, GB).virada, 'continua virada');
});

// ── Cut Your Losses ──
const CL = 'Cut Your Losses';
prova(CL, 'Target player mills half their library, rounded down (31 → 15)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island')], mao: [[0, CL], A] }); e.por(1, 'Forest', { zona: 'grimorio' });
  const g0 = e.jogs[1].zonas.grimorio.length; igual(g0, 31);
  conjura(e, CL, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : (p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1));
  igual(e.jogs[1].zonas.grimorio.length, 16, 'moeu 15'); igual(naZona(e, 1, 'cemiterio').length, 15);
});

// ── Auroral Procession ──
const AP = 'Auroral Procession';
prova(AP, 'Return target card from your graveyard to your hand (instantâneo; só do seu cemitério)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [[0, AP], A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, 'Hill Giant', { zona: 'cemiterio' });
  let viu: string[] = [];
  conjura(e, AP, (p: any) => { if (p.tipo !== 'alvo') return -1; viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB)(p); });
  ok(naZona(e, 0, 'mao').includes(GB), 'Urso na mão'); ok(!viu.includes('Hill Giant'), 'cemitério do oponente não é alvo');
  ok(M.carta(AP).tipos.includes('Instant'), 'instantâneo');
});

// ── Yuna, Grand Summoner ──
const YU = 'Yuna, Grand Summoner';
prova(YU, 'Grand Summon — {T}: mana de qualquer cor; a próxima criatura neste turno entra com dois +1/+1 a mais (a segunda não)', () => {
  const e = cena({ campo: [[0, YU], [0, 'Forest']], mao: [[0, GB], [0, 'Llanowar Elves'], A] });
  conjura(e, GB); const u = objN(e, 0, GB); ok(u, 'Urso pago com Yuna + Floresta'); igual(mais1(u), 2, 'dois +1/+1'); igual(pt(e, u), [4, 4]);
  e.por(0, 'Forest'); e.perg = null; conjura(e, 'Llanowar Elves'); igual(mais1(objN(e, 0, 'Llanowar Elves')), 0, 'a segunda não');
});
reprovada(YU, 'outra permanente sua com marcadores vai ao cemitério: põe esse número de +1/+1 na criatura-alvo', 'a conta marcadores (de evento) sem marc só lê marcadorPosto: no evento de zona (morreu com 3 +1/+1) dá 0, não lê o marcLki (contagem.ts)', () => {
  const e = cena({ campo: [[0, YU], [0, GB], [0, 'Hill Giant']] }); const u = objN(e, 0, GB); (u.marc as any)['+1/+1'] = 3;
  e.perg = null; M.mover(e, u.id, 'cemiterio');
  M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoN(e, 'Hill Giant')(p) : sim(p));
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso morreu'); igual(mais1(objN(e, 0, 'Hill Giant')), 3, 'três no Gigante');
});
prova(YU, 'controle: sem marcadores não dispara; permanente do oponente com marcadores também não', () => {
  const e = cena({ campo: [[0, YU], [0, GB], [1, 'Hill Giant'], [0, 'Llanowar Elves']] }); (objN(e, 1, 'Hill Giant').marc as any)['+1/+1'] = 2;
  e.perg = null; for (const n of [GB, 'Llanowar Elves']) M.mover(e, objN(e, 0, n).id, 'cemiterio'); M.mover(e, objN(e, 1, 'Hill Giant').id, 'cemiterio');
  M.avancar(e); let pediu = false; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') pediu = true; return -1; });
  ok(!pediu, 'nenhum alvo pedido'); igual(mais1(objN(e, 0, YU)), 0);
});

// ── Quasiduplicate ──
const QD = 'Quasiduplicate';
prova(QD, 'Create a token that\'s a copy of target creature you control', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Hill Giant'], [1, GB]], mao: [[0, QD], A] }); let viu: string[] = [];
  conjura(e, QD, (p: any) => { if (p.tipo !== 'alvo') return -1; viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, 'Hill Giant')(p); });
  const f = fichas(e); igual(f.map((o: any) => o.n), ['Hill Giant'], 'ficha cópia'); igual(pt(e, f[0]), [3, 3]); ok(!viu.includes(GB), 'criatura do oponente não é alvo');
});

// ── Chittering Witch ──
const CW = 'Chittering Witch';
prova(CW, 'When this enters, create 1/1 black Rats equal to the number of opponents (3 oponentes → 3)', () => {
  const e = cena({ jogs: 4, campo: [...terrenos(4, 0, 'Swamp')], mao: [[0, CW], A] }); conjura(e, CW);
  const f = fichas(e); igual(f.length, 3); ok(f.every((o: any) => o.n.includes('Rat') || M.dadoDe(e, o).sub?.includes('Rat')), 'Ratos'); igual(pt(e, f[0]), [1, 1]);
  ok(M.dadoDe(e, f[0]).cores.includes('B'), 'pretos');
  const s = cena({ campo: [...terrenos(4, 0, 'Swamp')], mao: [[0, CW], A] }); conjura(s, CW); igual(fichas(s).length, 1, 'com 1 oponente: 1');
});
prova(CW, '{1}{B}, Sacrifice a creature: Target creature gets -2/-2 until end of turn', () => {
  const e = cena({ campo: [[0, CW], [0, GB], ...terrenos(2, 0, 'Swamp'), [1, 'Hill Giant']] });
  ativa(e, CW); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoN(e, 'Hill Giant')(p) : (p.tipo === 'sacrificar' || p.tipo === 'escolha' || p.tipo === 'custo') ? p.ops.findIndex((o: any) => (o.o !== undefined ? e.objs[o.o] : e.objs[o.id])?.n === GB) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrificou o Urso'); igual(pt(e, objN(e, 1, 'Hill Giant')), [1, 1], '3/3 → 1/1');
});

// ── Seal of Cleansing ──
const SC = 'Seal of Cleansing';
prova(SC, 'Sacrifice this enchantment: Destroy target artifact or enchantment', () => {
  const e = cena({ campo: [[0, SC], [1, 'Sol Ring'], [1, GB]] }); let viu: string[] = [];
  ativa(e, SC); resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, 'Sol Ring')(p); });
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'Sol Ring destruído'); ok(naZona(e, 0, 'cemiterio').includes(SC), 'selo sacrificado'); ok(!viu.includes(GB), 'criatura não é alvo');
});
prova(SC, 'também destrói encantamento', () => {
  const e = cena({ campo: [[0, SC], [1, 'Rhystic Study']] });
  ativa(e, SC); resolveTudo(e, alvoN(e, 'Rhystic Study')); ok(naZona(e, 1, 'cemiterio').includes('Rhystic Study'));
});
