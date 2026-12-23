// src/motor/testes/prova/mesa-spirit23-27.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Flaming Tyrannosaurus … Tectonic Giant). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const GB = 'Grizzly Bears', SA = 'Serra Angel', HG = 'Hill Giant', MT = 'Mountain', SW = 'Swamp', IS = 'Island';
const alvoJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const destroi = (e: any, o: any) => M.executar(e, { op: 'destruir', em: 'este' }, { voce: 1, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
const fichasN = (e: any, j: number, n: string) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === j && e.objs[i].n === n).length;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);

// ── Flaming Tyrannosaurus ──
const FT = 'Flaming Tyrannosaurus', FL = 'Faithless Looting';
prova(FT, 'Paradox: conjurar mágica de fora da mão (flashback do Faithless Looting) dá 3 de dano a qualquer alvo e põe +1/+1 nele', () => {
  const e = cena({ campo: [[0, FT], ...terrenos(3, 0, MT)], mao: [[0, FL]] });
  const id = e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === FL); M.mover(e, id, 'cemiterio');
  const v0 = vida(e, 1); conjura(e, FL, alvoJog(1));
  igual(vida(e, 1), v0 - 3, '3 no oponente'); igual(mais1(objN(e, 0, FT)), 1, '+1/+1'); igual(pt(e, objN(e, 0, FT)), [6, 6]);
  ok(naZona(e, 0, 'exilio').includes(FL), 'flashback exila');
});
prova(FT, 'controle: mágica conjurada da mão não dispara o Paradox; tem ameaça', () => {
  const e = cena({ campo: [[0, FT], ...terrenos(1, 0, MT)], mao: [[0, FL]] }); const v0 = vida(e, 1);
  conjura(e, FL, alvoJog(1)); igual(vida(e, 1), v0); igual(mais1(objN(e, 0, FT)), 0);
  ok(M.temKw(e, objN(e, 0, FT), 'ameaca'), 'ameaça');
});
prova(FT, 'When this creature dies, it deals damage equal to its power to each opponent (5 + 2 marcadores = 7 em cada um)', () => {
  const e = cena({ jogs: 3, campo: [[0, FT]] }); const o = objN(e, 0, FT); o.marc['+1/+1'] = 2;
  const v1 = vida(e, 1), v2 = vida(e, 2), v0 = vida(e, 0); destroi(e, o); M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(FT), 'morreu'); igual([vida(e, 1), vida(e, 2), vida(e, 0)], [v1 - 7, v2 - 7, v0], 'só os oponentes');
});

// ── Mendicant Core, Guidelight ──
const MC = 'Mendicant Core, Guidelight', OR = 'Ornithopter';
prova(MC, "power is equal to the number of artifacts you control (ela + Sol Ring + Ornithopter = 3; resistência 3)", () => {
  const e = cena({ campo: [[0, MC], [0, 'Sol Ring'], [0, OR], [1, 'Sol Ring']] }); igual(pt(e, objN(e, 0, MC)), [3, 3]);
});
prova(MC, 'Max speed: conjurar mágica de artefato, pagar {1} e copiar (dois Ornithopters, um ficha)', () => {
  const e = cena({ campo: [[0, MC], ...terrenos(1, 0, IS)], mao: [[0, OR]] }); M.ligarMotores(e); e.jogs[0].vel = 4;
  conjura(e, OR, sim); igual(noCampo(e, 0).filter((n: string) => n === OR).length, 2, 'original + cópia'); igual(fichasN(e, 0, OR), 1);
  ok(objN(e, 0, IS).virada, 'pagou {1}');
});
prova(MC, 'controle: com velocidade 3 não copia', () => {
  const e = cena({ campo: [[0, MC], ...terrenos(1, 0, IS)], mao: [[0, OR]] }); M.ligarMotores(e); e.jogs[0].vel = 3;
  conjura(e, OR, sim); igual(noCampo(e, 0).filter((n: string) => n === OR).length, 1);
});
prova(MC, 'Start your engines!: conjurada sem velocidade, começa em 1', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, IS]], mao: [[0, MC]] }); igual(e.jogs[0].vel || 0, 0); conjura(e, MC); ok(noCampo(e, 0).includes(MC)); igual(e.jogs[0].vel, 1);
});

// ── Rain of Filth ──
const RF = 'Rain of Filth';
prova(RF, 'Until end of turn, lands you control gain "Sacrifice this land: Add {B}" (a Ilha sacrificada dá {B})', () => {
  const e = cena({ campo: [[0, SW], [0, IS], [1, IS]], mao: [[0, RF]] }); conjura(e, RF);
  const sac = (o: any) => (M.atvDe(e, o) || []).some((a: any) => a.custo?.sacrificar === 'este' && JSON.stringify(a.fx).includes('"B"'));
  ok(sac(objN(e, 0, IS)), 'a minha Ilha ganhou "Sacrifice this land: Add {B}"'); ok(sac(objN(e, 0, SW)), 'o Pântano virado também');
  ok(!sac(objN(e, 1, IS)), 'a do oponente não');
  const pac = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, IS).id).flatMap((x: any) => x.pacotes);
  ok(pac.some((x: any) => x.B >= 1), 'a Ilha agora dá {B}');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao');
  ok(!sac(objN(e, 0, IS)), 'acaba no fim do turno');
});

// ── Stinkweed Imp ──
const SI = 'Stinkweed Imp';
prova(SI, 'Whenever this creature deals combat damage to a creature, destroy that creature (bloqueado pelo Hill Giant, o Giant morre)', () => {
  const e = cena({ campo: [[0, SI], [1, SA]] }); const s = objN(e, 0, SI); ok(M.temKw(e, s, 'voar'), 'voar');
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(naZona(e, 1, 'cemiterio').includes(SA), 'o Anjo 4/4 levou 1 e foi destruído'); ok(naZona(e, 0, 'cemiterio').includes(SI), 'o Imp levou 4');
});
prova(SI, 'controle: dano que não é de combate não destrói (Imp sem combate, Anjo inteiro)', () => {
  const e = cena({ campo: [[0, SI], [1, SA]] }); andaAte(e, 'principal2', semBloqueio()); ok(noCampo(e, 1).includes(SA));
});
prova(SI, 'Dredge 5: no lugar da compra, mói cinco e o Imp volta do cemitério para a mão', () => {
  const e = cena({ campo: [] }); const s = e.por(0, SI, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); const g0 = grim(e), m0 = mao(e);
  const drag = (p: any) => p.tipo === 'dragar' ? p.ops.findIndex((o: any) => o.a === 'dragar') : -1;
  andaAte(e, 'manutencao', drag); andaAte(e, 'principal1', drag); andaAte(e, 'manutencao', drag); andaAte(e, 'principal1', drag);
  ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === SI), 'Imp na mão'); igual(grim(e), g0 - 5, 'moeu cinco'); igual(mao(e), m0 + 1);
  ok(s);
});

// ── Starstorm ──
const ST = 'Starstorm';
prova(ST, 'deals X damage to each creature (X = 2: Ursos dos dois lados morrem, Hill Giant fica)', () => {
  const e = cena({ campo: [...terrenos(4, 0, MT), [0, GB], [1, GB], [1, HG]], mao: [[0, ST]] }); conjura(e, ST, (p: any) => p.tipo === 'x' ? 0 : -1);
  ok(naZona(e, 0, 'cemiterio').includes(GB)); ok(naZona(e, 1, 'cemiterio').includes(GB)); ok(noCampo(e, 1).includes(HG), 'Giant 3/3 sobrevive');
  igual(objN(e, 1, HG).dano, 2);
});
prova(ST, 'Cycling {3}: descarta e compra uma', () => {
  const e = cena({ campo: terrenos(3, 0, MT), mao: [[0, ST]] }); const m0 = mao(e); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ST && e.objs[o.id].zona === 'mao'); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(ST)); igual(mao(e), m0);
});

// ── Irma, Part-Time Mutant ──
const IR = 'Irma, Part-Time Mutant';
prova(IR, 'no começo do combate: vira cópia do Serra Angel com o nome Irma, mais +1/+1 (5/5 com voar)', () => {
  const e = cena({ campo: [[0, IR], [0, SA]] }); andaAte(e, 'principal2', semBloqueio(miraObj(e, SA)));
  const i = objN(e, 0, IR); ok(i, 'o nome continua Irma'); igual(mais1(i), 1); igual(pt(e, i), [5, 5]); ok(M.temKw(e, i, 'voar'), 'voar do Anjo');
  ok(JSON.stringify(M.dadoDe(e, i).gat || []).includes('inicioCombate'), 'e tem esta habilidade');
});
prova(IR, 'up to one: sem outra criatura, só ganha o +1/+1 (2/2)', () => {
  const e = cena({ campo: [[0, IR]] }); andaAte(e, 'principal2', semBloqueio());
  igual(mais1(objN(e, 0, IR)), 1); igual(pt(e, objN(e, 0, IR)), [2, 2]);
});

// ── Consult the Star Charts ──
const CS = 'Consult the Star Charts';
const chute = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => v ? o.v?.chute : !o.v?.chute) : -1;
prova(CS, 'sem chute: olha X = terrenos (4), uma para a mão, o resto embaixo', () => {
  const e = cena({ campo: terrenos(4, 0, IS), mao: [[0, CS]] }); const m0 = mao(e), g0 = grim(e);
  conjura(e, CS, chute(false)); igual(mao(e), m0 - 1 + 1, 'saiu a mágica, entrou uma'); igual(grim(e), g0 - 1);
});
prova(CS, 'com chute {1}{U}: duas para a mão', () => {
  const e = cena({ campo: terrenos(4, 0, IS), mao: [[0, CS]] }); const m0 = mao(e), g0 = grim(e);
  conjura(e, CS, chute(true)); igual(mao(e), m0 - 1 + 2); igual(grim(e), g0 - 2);
});

// ── Thief of Sanity ──
const TS = 'Thief of Sanity';
prova(TS, 'dano de combate a jogador: olha as três do topo dele, exila uma virada e o resto vai ao cemitério; conjuro com mana de qualquer tipo', () => {
  const e = cena({ campo: [[0, TS], ...terrenos(2, 0, SW)] }); e.por(1, GB, { zona: 'grimorio' });
  const t = objN(e, 0, TS); const c0 = e.jogs[1].zonas.cemiterio.length;
  ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'escolher' || p.tipo === 'carta' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) : -1));
  igual(e.jogs[1].zonas.exilio.length, 1, 'uma exilada'); igual(e.jogs[1].zonas.cemiterio.length, c0 + 2, 'duas no cemitério');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); resolveTudo(e);
  ok(noCampo(e, 0).includes(GB), 'conjurei o Urso verde com Pântanos');
});

// ── Witch's Oven ──
const WO = "Witch's Oven";
prova(WO, '{T}, sacrifique criatura: um Food (Urso, resistência 2)', () => {
  const e = cena({ campo: [[0, WO], [0, GB]] }); ativar(e, WO, 0, miraObj(e, GB));
  ok(naZona(e, 0, 'cemiterio').includes(GB)); igual(fichasN(e, 0, 'Food'), 1); ok(objN(e, 0, WO).virada);
});
prova(WO, 'resistência 4 ou mais: dois Foods (Serra Angel 4/4)', () => {
  const e = cena({ campo: [[0, WO], [0, SA]] }); ativar(e, WO, 0, miraObj(e, SA));
  ok(naZona(e, 0, 'cemiterio').includes(SA)); igual(fichasN(e, 0, 'Food'), 2);
});

// ── Tectonic Giant ──
const TG = 'Tectonic Giant';
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
prova(TG, 'ataca → modo 1: 3 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, TG]] }); const g = objN(e, 0, TG); const v1 = vida(e, 1) - 3, v2 = vida(e, 2);   // o atacado leva também os 3 do combate
  ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(modo(0)));
  igual([vida(e, 1), vida(e, 2)], [v1 - 3, v2 - 3]);
});
prova(TG, 'ataca → modo 2: exila as duas do topo, escolhe uma e pode jogá-la (até o fim do meu próximo turno)', () => {
  const e = cena({ campo: [[0, TG]] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); const g = objN(e, 0, TG); const g0 = grim(e);
  ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar'); e.turno.feito = false;
  andaAte(e, 'principal2', semBloqueio(ou(modo(1), (p: any) => p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === 'Forest') : -1)));
  igual(grim(e), g0 - 2, 'duas exiladas'); igual(naZona(e, 0, 'exilio').sort(), ['Forest', GB]);
  M.avancar(e); const fo = e.perg.ops.find((o: any) => o.a === 'terreno' && e.objs[o.id].zona === 'exilio');
  ok(fo && e.objs[fo.id].n === 'Forest', 'posso jogar a Floresta escolhida do exílio');
  ok(!e.perg.ops.some((o: any) => e.objs[o.id]?.n === GB && e.objs[o.id].zona === 'exilio'), 'o Urso não escolhido não');
});
prova(TG, 'alvo de mágica de oponente (Shock): modo 1, 3 em cada oponente', () => {
  const e = cena({ campo: [[0, TG]] }); e.por(1, 'Shock', { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; M.avancar(e); const v1 = vida(e, 1);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Shock'); resolveTudo(e, ou(miraObj(e, TG), modo(0)));
  igual(vida(e, 1), v1 - 3, 'o Giant deu 3 no oponente');
});
