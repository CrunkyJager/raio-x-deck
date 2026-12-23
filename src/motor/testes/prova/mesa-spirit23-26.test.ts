// src/motor/testes/prova/mesa-spirit23-26.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Ardyn, the Usurper … Ziatora, the Incinerator). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const veneno = (e: any, j: number) => { const m = /"(poison|veneno)":(\d+)/.exec(JSON.stringify(e.jogs[j])); return m ? +m[2] : 0; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const miraJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const sim = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : p.tipo === 'opcao' || p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.v?.sim) : -1;
const nao = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : p.tipo === 'opcao' || p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.v === false || o.a === 'nao') : -1;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const ataca = (e: any, n: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2'); };

// ── Ardyn, the Usurper ──
const AR = 'Ardyn, the Usurper';
prova(AR, 'Demons you control have menace, lifelink, and haste (o Archfiend sim; o Urso não)', () => {
  const e = cena({ campo: [[0, AR], [0, 'Archfiend of Despair'], [0, GB]] }); const d = objN(e, 0, 'Archfiend of Despair'), u = objN(e, 0, GB);
  igual(['ameaca', 'vinculoVida', 'pressa'].map(k => M.temKw(e, d, k)), [true, true, true]);
  igual(['ameaca', 'vinculoVida', 'pressa'].map(k => M.temKw(e, u, k)), [false, false, false]);
});
prova(AR, 'Starscourge: no início do combate exila card de criatura de um cemitério e cria cópia 5/5 preta Demônio (com ameaça, vínculo e ímpeto)', () => {
  const e = cena({ campo: [[0, AR], [1, HG, { zona: 'cemiterio' }]] });
  andaAte(e, 'atacantes', miraObj(e, HG));
  ok(naZona(e, 1, 'exilio').includes(HG), 'o Gigante foi exilado');
  const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(f[0].n, HG, 'cópia do Gigante'); igual(pt(e, f[0]), [5, 5]);
  igual(M.coresEntre(e, [f[0]]), ['B']); ok((M.dadoDe(e, f[0]).sub || []).includes('Demon'), 'Demônio');
  ok(M.temKw(e, f[0], 'pressa') && M.temKw(e, f[0], 'ameaca') && M.temKw(e, f[0], 'vinculoVida'), 'é Demônio: ganha as três do Ardyn');
});
prova(AR, 'controle: "up to one" — cemitérios sem criatura: nada é exilado e não há ficha', () => {
  const e = cena({ campo: [[0, AR], [1, LB, { zona: 'cemiterio' }]] }); ate(e, 'atacar');
  igual(fichas(e).length, 0); ok(naZona(e, 1, 'cemiterio').includes(LB), 'a mágica fica');
});

// ── Elspeth Conquers Death ──
const EC = 'Elspeth Conquers Death';
prova(EC, 'I — Exile target permanent an opponent controls with mana value 3 or greater (o Gigante sim; o Urso de VM 2 não é alvo)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [1, HG], [1, GB]], mao: [[0, EC]] });
  let viu: string[] = [];
  conjura(e, EC, (p: any) => { if (p.tipo === 'alvo') viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return miraObj(e, HG, 1)(p); });
  ok(naZona(e, 1, 'exilio').includes(HG), 'exilou o Gigante'); ok(!viu.includes(GB), 'o Urso não era alvo'); ok(!viu.includes('Plains'), 'terreno meu não');
});
/** saga com dois marcadores: anda até o III no meu próximo turno */
const terceiro = (e: any, f: (p: any) => number) => {
  (objN(e, 0, EC).marc as any).lore = 2;
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno');
  andaAte(e, 'principal1', f); e.perg = null; M.avancar(e); resolveTudo(e, f);
};
prova(EC, 'III — Return target creature card from your graveyard to the battlefield. Put a +1/+1 counter on it', () => {
  const e = cena({ campo: [[0, EC], [0, HG, { zona: 'cemiterio' }], [1, GB, { zona: 'cemiterio' }]] }); let viu: string[] = [];
  terceiro(e, (p: any) => { if (p.tipo === 'alvo') viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return miraObj(e, HG)(p); });
  ok(noCampo(e, 0).includes(HG), 'o Gigante voltou'); igual(mais1(objN(e, 0, HG)), 1, 'com um +1/+1'); igual(pt(e, objN(e, 0, HG)), [4, 4]);
  ok(!viu.includes(GB), 'o Urso do cemitério dele não é alvo'); ok(naZona(e, 0, 'cemiterio').includes(EC), 'sacrificada depois do III');
});
prova(EC, 'III — … or planeswalker card: volta com um marcador de lealdade a mais', () => {
  const AK = 'Ashiok, Dream Render'; const e = cena({ campo: [[0, EC], [0, AK, { zona: 'cemiterio' }]] });
  terceiro(e, miraObj(e, AK)); const a = objN(e, 0, AK); ok(a, 'Ashiok voltou');
  igual((a.marc as any).loyalty, 6, 'lealdade 5 + 1'); igual(mais1(a), 0, 'sem +1/+1');
});

// ── Shambling Ghast ──
const SG = 'Shambling Ghast';
prova(SG, 'When this creature dies, choose one — target creature an opponent controls gets -1/-1 until end of turn', () => {
  const e = cena({ campo: [[0, SG], [0, 'Mountain'], [1, GB]], mao: [[0, LB]] });
  conjura(e, LB, ou((p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === SG) ? miraObj(e, SG)(p) : -1, modo(0), miraObj(e, GB, 1)));
  ok(naZona(e, 0, 'cemiterio').includes(SG), 'morreu'); igual(pt(e, objN(e, 1, GB)), [1, 1], 'o Urso dele -1/-1'); igual(fichas(e).length, 0, 'sem Tesouro');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'até o fim do turno');
});
prova(SG, '• Create a Treasure token', () => {
  const e = cena({ campo: [[0, SG], [0, 'Mountain']], mao: [[0, LB]] });
  conjura(e, LB, ou((p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === SG) ? miraObj(e, SG)(p) : -1, modo(1)));
  const f = fichas(e); igual(f.length, 1); igual(f[0].n, 'Treasure');
});

// ── Tyrranax Rex ──
const TR = 'Tyrranax Rex';
prova(TR, 'Trample, ward {4}, haste, toxic 4', () => {
  const e = cena({ campo: [[0, TR]] }); const r = objN(e, 0, TR);
  igual(['atropelar', 'resguardo', 'pressa', 'toxico'].map(k => M.temKw(e, r, k)), [true, true, true, true]); igual(pt(e, r), [8, 8]);
});
prova(TR, 'This spell can\'t be countered (o Urso na pilha pode)', () => {
  const e = cena({ mao: [[0, TR], [0, GB]] });
  const id = (n: string) => (Object.values(e.objs).find((o: any) => o.n === n && o.zona === 'mao') as any).id as number;
  const ids = [TR, GB].map(id); for (const i of ids) M.mover(e, i, 'pilha');
  igual(ids.map(i => M.anular(e, i)), [false, true]);
});
prova(TR, 'haste + toxic 4: ataca no turno em que entrou; o jogador leva 8 e quatro marcadores de veneno', () => {
  const e = cena({ campo: [[0, TR, { doente: true }]] }); ataca(e, TR);
  igual(vida(e, 1), 32); igual(veneno(e, 1), 4);
});

// ── Loyal Guardian ──
const LG = 'Loyal Guardian', SR = 'Sram, Senior Edificer';
prova(LG, 'Lieutenant — no início do combate, se controlo meu comandante: +1/+1 em cada criatura minha (a do oponente não)', () => {
  const e = cena({ cmd: [SR], campo: [[0, LG], [0, GB], [1, GB]] }); const c = e.por(0, SR); c.cmd = true;
  ate(e, 'atacar');
  igual([mais1(objN(e, 0, LG)), mais1(objN(e, 0, GB)), mais1(c), mais1(objN(e, 1, GB))], [1, 1, 1, 0]);
  ok(M.temKw(e, objN(e, 0, LG), 'atropelar'), 'atropelar');
});
prova(LG, 'controle: sem o comandante no campo, nada', () => {
  const e = cena({ cmd: [SR], campo: [[0, LG], [0, GB]] }); ate(e, 'atacar');
  igual([mais1(objN(e, 0, LG)), mais1(objN(e, 0, GB))], [0, 0]);
});

// ── Mirrorworks ──
const MW = 'Mirrorworks', SOL = 'Sol Ring';
prova(MW, 'outro artefato não-ficha entra: pago {2} e crio uma ficha cópia (a ficha não dispara de novo)', () => {
  const e = cena({ campo: [[0, MW], ...terrenos(3, 0, 'Wastes')], mao: [[0, SOL]] });
  conjura(e, SOL, sim);
  igual(noCampo(e, 0).filter(n => n === SOL).length, 2, 'dois Sol Ring'); igual(fichas(e).map((f: any) => f.n), [SOL], 'uma é ficha');
});
prova(MW, 'controle: sem pagar, só o original; sem mana para {2} também não copia (Ornithopter sem terreno)', () => {
  const e = cena({ campo: [[0, MW], ...terrenos(3, 0, 'Wastes')], mao: [[0, SOL]] }); conjura(e, SOL, nao);
  igual(fichas(e).length, 0);
  const s = cena({ campo: [[0, MW]], mao: [[0, 'Ornithopter']] }); conjura(s, 'Ornithopter', sim); igual(fichas(s).length, 0, 'sem mana: o Ornithopter de {0} fica sozinho');
});

// ── Piper of the Swarm ──
const PS = 'Piper of the Swarm', BR = 'Burglar Rat';
prova(PS, 'Rats you control have menace; {1}{B},{T}: cria um Rato 1/1 preto (com ameaça; o Piper não é Rato)', () => {
  const e = cena({ campo: [[0, PS], ...terrenos(2, 0, 'Swamp'), [1, BR]] }); ativar(e, PS, 0);
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['B']); ok((M.dadoDe(e, f[0]).sub || []).includes('Rat'), 'Rato');
  ok(M.temKw(e, f[0], 'ameaca'), 'a ficha tem ameaça'); ok(!M.temKw(e, objN(e, 0, PS), 'ameaca'), 'o Piper não');
  ok(!M.temKw(e, objN(e, 1, BR), 'ameaca'), 'Rato do oponente não'); ok(objN(e, 0, PS).virada, 'virou');
});
prova(PS, '{2}{B}{B},{T}, sacrifique três Ratos: ganho o controle da criatura alvo', () => {
  const e = cena({ campo: [[0, PS], ...terrenos(4, 0, 'Swamp'), [0, BR], [0, BR], [0, BR], [1, HG]] });
  ativar(e, PS, 1, miraObj(e, HG, 1));
  ok(noCampo(e, 0).includes(HG), 'o Gigante é meu'); igual(naZona(e, 0, 'cemiterio').filter(n => n === BR).length, 3, 'três Ratos sacrificados');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(noCampo(e, 0).includes(HG), 'para sempre');
});
prova(PS, 'controle: com só dois Ratos não ativa a terceira', () => {
  const e = cena({ campo: [[0, PS], ...terrenos(4, 0, 'Swamp'), [0, BR], [0, BR], [1, HG]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PS && (o.k ?? o.i ?? 0) === 1), 'não dá');
});

// ── Keen Duelist ──
const KD = 'Keen Duelist';
prova(KD, 'na manutenção: eu e o oponente revelamos o topo; cada um perde o VM da carta do outro e põe a sua na mão', () => {
  const e = cena({ campo: [[0, KD]], passo: 'principal2' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1');
  e.por(0, HG, { zona: 'grimorio' }); e.por(1, LB, { zona: 'grimorio' });
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); resolveTudo(e, miraJog(1)); if (e.turno.passo === 'manutencao') andaAte(e, 'compra', miraJog(1));
  igual([vida(e, 0), vida(e, 1)], [39, 36], 'eu perco 1 (Bolt dele), ele perde 4 (meu Gigante)');
  ok(naZona(e, 0, 'mao').includes(HG), 'o Gigante na minha mão'); ok(naZona(e, 1, 'mao').includes(LB), 'o Bolt na mão dele');
});

// ── Rottenmouth Viper ──
const RV = 'Rottenmouth Viper';
prova(RV, 'entra: um marcador de praga; o oponente sem mão e sem permanente não-terreno perde 4', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp')], mao: [[0, RV]] }); conjura(e, RV);
  igual((objN(e, 0, RV).marc as any).blight, 1); igual(vida(e, 1), 36);
});
prova(RV, 'ataca: segundo marcador; para cada marcador (2) o oponente perde 4 a menos que sacrifique/descarte (mais 6 de combate)', () => {
  const e = cena({ campo: [[0, RV]] }); ataca(e, RV);
  igual((objN(e, 0, RV).marc as any).blight, 1, 'atacou: um (não entrou pela mágica)'); igual(vida(e, 1), 40 - 4 - 6);
  const s = cena({ campo: [[0, RV, { obj: { marc: { blight: 1 } } }]] }); ataca(s, RV); igual(vida(s, 1), 40 - 8 - 6, 'dois marcadores: duas vezes');
});
prova(RV, 'controle: o oponente com uma carta na mão e um Urso pode descartar/sacrificar em vez de perder 4', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [1, GB]], mao: [[0, RV], [1, LB]] }); conjura(e, RV);
  const pagou = naZona(e, 1, 'cemiterio').length; ok(vida(e, 1) === 36 || pagou === 1, 'perdeu 4 ou pagou com carta/permanente'); ok(vida(e, 1) + 4 * pagou >= 36);
});

// ── Ziatora, the Incinerator ──
const ZI = 'Ziatora, the Incinerator';
prova(ZI, 'voar; no meu final posso sacrificar outra criatura: dano igual ao poder dela no alvo e três Tesouros', () => {
  const e = cena({ campo: [[0, ZI], [0, HG]], passo: 'principal2' }); ok(M.temKw(e, objN(e, 0, ZI), 'voar'), 'voa');
  andaAte(e, 'limpeza', ou(sim, (p: any) => p.tipo === 'sacrificar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1, miraJog(1)));
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'sacrificou o Gigante'); igual(vida(e, 1), 37, '3 de dano');
  igual(fichas(e).map((f: any) => f.n), ['Treasure', 'Treasure', 'Treasure']); ok(noCampo(e, 0).includes(ZI), 'Ziatora fica');
});
prova(ZI, 'controle: sem outra criatura, nada (não sacrifica a si mesma, sem Tesouro)', () => {
  const e = cena({ campo: [[0, ZI]], passo: 'principal2' }); andaAte(e, 'limpeza', ou(sim, miraJog(1)));
  ok(noCampo(e, 0).includes(ZI)); igual(fichas(e).length, 0); igual(vida(e, 1), 40);
});
