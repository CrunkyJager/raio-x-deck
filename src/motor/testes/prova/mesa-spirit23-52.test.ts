// src/motor/testes/prova/mesa-spirit23-52.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Capital City … Devilish Valet). Esperado: Oracle.
import fs from 'node:fs';
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const GB = 'Grizzly Bears', HG = 'Hill Giant', MT = 'Mountain', SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains';
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const destroi = (e: any, o: any) => M.executar(e, { op: 'destruir', em: 'este' }, { voce: 0, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const chute = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => v ? o.v?.chute : !o.v?.chute) : -1;
const fonte = (e: any, o: any) => { o.virada = false; return M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); };
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); ok(e.perg, 'sem pergunta'); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativar(e, eq, Math.max(0, k), miraObj(e, alvo, 0)); };

// ── Capital City ──
const CC = 'Capital City';
prova(CC, '{T}: Add {C}; {1}, {T}: Add one mana of any color', () => {
  const e = cena({ campo: [[0, CC]] }); const f = fonte(e, objN(e, 0, CC));
  ok(f, 'é fonte de mana'); const tem = JSON.stringify(f.pacotes); ok(tem.includes('"C"'), 'dá {C}: ' + tem);
});
prova(CC, 'Cycling {2}: descarta da mão e compra uma', () => {
  const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, CC]] }); const m0 = mao(e);
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === CC && e.objs[o.id].zona === 'mao'); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(CC), 'ciclada'); igual(mao(e), m0, 'saiu uma, entrou uma');
});

// ── Golgari Thug ──
const GT = 'Golgari Thug';
prova(GT, 'When this creature dies, put target creature card from your graveyard on top of your library', () => {
  const e = cena({ campo: [[0, GT]] }); e.por(0, HG, { zona: 'cemiterio' });
  destroi(e, objN(e, 0, GT)); M.avancar(e); resolveTudo(e, miraObj(e, HG));
  const g = e.jogs[0].zonas.grimorio; igual(e.objs[g[g.length - 1]].n === HG || e.objs[g[0]].n === HG, true, 'o Gigante no topo');
  ok(!naZona(e, 0, 'cemiterio').includes(HG), 'saiu do cemitério'); ok(naZona(e, 0, 'cemiterio').includes(GT));
});
prova(GT, 'Dredge 4: no lugar da compra, tritura quatro e volta à mão', () => {
  const e = cena({ campo: [] }); e.por(0, GT, { zona: 'cemiterio' }); e.perg = null; M.avancar(e);
  const draga = (p: any) => p.tipo === 'dragar' ? p.ops.findIndex((o: any) => o.a === 'dragar') : -1;
  const c0 = naZona(e, 0, 'cemiterio').length;
  for (const passo of ['manutencao', 'principal1', 'manutencao', 'principal1']) andaAte(e, passo, draga);
  ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === GT), 'Thug na mão'); igual(naZona(e, 0, 'cemiterio').length, c0 - 1 + 4, 'triturou quatro');
});

// ── Grow from the Ashes ──
const GA = 'Grow from the Ashes';
prova(GA, 'sem chute: um terreno básico do grimório para o campo', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, GA]] }); const t0 = noCampo(e, 0).length;
  conjura(e, GA, chute(false)); igual(noCampo(e, 0).length, t0 + 1, 'um terreno a mais'); ok(naZona(e, 0, 'cemiterio').includes(GA));
});
prova(GA, 'com chute {2}: dois terrenos básicos para o campo', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, GA]] }); const t0 = noCampo(e, 0).length;
  conjura(e, GA, chute(true)); igual(noCampo(e, 0).length, t0 + 2, 'dois terrenos a mais');
});

// ── Fervor ──
const FV = 'Fervor';
prova(FV, 'Creatures you control have haste (as do oponente não)', () => {
  const e = cena({ campo: [[0, FV], [0, GB], [1, HG]] });
  ok(M.temKw(e, objN(e, 0, GB), 'pressa'), 'minha'); ok(!M.temKw(e, objN(e, 1, HG), 'pressa'), 'a do oponente não');
});

// ── The Masamune ──
const MS = 'The Masamune';
const bloqueiaCom = (e: any, n: string) => (p: any) => p.tipo === 'bloquear' ? (k => k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'))(p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === n)) : -1;
prova(MS, 'As long as equipped creature is attacking, it has first strike (Urso equipado ataca, Urso bloqueia: só o bloqueador morre); Equip {2}', () => {
  const e = cena({ campo: [[0, MS], [0, GB], ...terrenos(2, 0, PL), [1, GB]] }); equipa(e, MS, GB);
  const b = objN(e, 0, GB); ok(JSON.stringify(objN(e, 0, MS)).includes(String(b.id)), 'equipada');
  ok(!M.temKw(e, b, 'primeiroAtaque'), 'parada: sem primeiro ataque');
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueiaCom(e, GB));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o bloqueador morreu'); ok(noCampo(e, 0).includes(GB), 'o meu bateu primeiro e ficou');
});
prova(MS, 'gatilho de morte da equipada dispara mais uma vez (Garna equipada: outra criatura parada morre → 2 de dano em cada oponente)', () => {
  const e = cena({ campo: [[0, MS], [0, 'Garna, Bloodfist of Keld'], [0, GB], ...terrenos(2, 0, PL)] }); equipa(e, MS, 'Garna, Bloodfist of Keld');
  const v1 = vida(e, 1); destroi(e, objN(e, 0, GB)); M.avancar(e); resolveTudo(e); igual(vida(e, 1), v1 - 2, 'duas vezes');
});

// "If a creature dying causes a triggered ability of this creature or an emblem you own to trigger, that ability triggers an additional time"
// (a parte do emblema): o emblema do Sephiroth (fx copiado da carta) — criatura morre: perde 1 / ganho 1, duas vezes com a Masamune presa.
const SEPH = JSON.parse(fs.readFileSync('banco/cartas/sephiroth-fabled-soldier.json', 'utf8'));
const EMB = SEPH.gat.find((g: any) => g.ev === 'morre').fx.find((f: any) => f.op === 'efeitoTemporario');
const emblema = (e: any, j: number) => M.executar(e, { ...EMB, se: undefined }, { voce: j, este: -1, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
prova(MS, 'emblema meu: criatura morre e o gatilho do emblema dispara uma vez a mais (Sephiroth: oponente −2, eu +2)', () => {
  const e = cena({ campo: [[0, MS], [0, GB], [0, HG], ...terrenos(2, 0, PL)] }); equipa(e, MS, GB); emblema(e, 0);
  const v0 = vida(e, 0), v1 = vida(e, 1); destroi(e, objN(e, 0, HG)); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1)], [v0 + 2, v1 - 2], 'duas vezes');
});
prova(MS, 'controle: Masamune solta (sem criatura equipada), o emblema dispara uma vez só', () => {
  const e = cena({ campo: [[0, MS], [0, HG]] }); emblema(e, 0);
  const v0 = vida(e, 0), v1 = vida(e, 1); destroi(e, objN(e, 0, HG)); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1)], [v0 + 1, v1 - 1], 'uma vez');
});
prova(MS, 'controle: emblema do oponente não dobra com a minha Masamune', () => {
  const e = cena({ campo: [[0, MS], [0, GB], [1, HG], ...terrenos(2, 0, PL)] }); equipa(e, MS, GB); emblema(e, 1);
  const v0 = vida(e, 0), v1 = vida(e, 1); destroi(e, objN(e, 1, HG)); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1)], [v0 - 1, v1 + 1], 'uma vez');
});

// ── Garna, Bloodfist of Keld ──
const GK = 'Garna, Bloodfist of Keld';
prova(GK, 'outra criatura minha que não atacava morre: 1 de dano em cada oponente (não compro)', () => {
  const e = cena({ jogs: 3, campo: [[0, GK], [0, GB]] }); const v = [vida(e, 0), vida(e, 1), vida(e, 2)], m0 = mao(e);
  destroi(e, objN(e, 0, GB)); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [v[0], v[1] - 1, v[2] - 1]); igual(mao(e), m0);
});
reprovada(GK, 'outra criatura minha que estava atacando morre: compro uma (sem dano)', 'o motor não guarda "estava atacando" na criatura que morreu (LKI 603.10a): objBate doEvento atacando dá falso e sai 1 de dano no lugar da compra', () => {
  const e = cena({ campo: [[0, GK], [0, GB], [1, HG]] }); const b = objN(e, 0, GB);
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar'); const v1 = vida(e, 1), m0 = mao(e);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === HG) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso morreu bloqueado'); igual([mao(e), vida(e, 1)], [m0 + 1, v1], 'comprei, sem dano ' + JSON.stringify(e.log.slice(-8)));
});
prova(GK, 'controle: a própria Garna morrendo não dispara', () => {
  const e = cena({ campo: [[0, GK]] }); const v1 = vida(e, 1); destroi(e, objN(e, 0, GK)); M.avancar(e); resolveTudo(e); igual(vida(e, 1), v1);
});

// ── Nissa's Pilgrimage ──
const NP = "Nissa's Pilgrimage";
const florestas = (e: any) => { for (let k = 0; k < 4; k++) e.por(0, FO, { zona: 'grimorio' }); };
prova(NP, 'duas Florestas básicas: uma no campo virada, a outra na mão', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, NP]] }); florestas(e); const t0 = noCampo(e, 0).length, m0 = mao(e);
  conjura(e, NP); igual(noCampo(e, 0).length, t0 + 1); igual(mao(e), m0 - 1 + 1, 'uma Floresta na mão');
  const nova = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === FO && o.virada && !o.usada);
  ok(nova.length >= 1, 'a do campo entrou virada');
});
prova(NP, 'Spell mastery (duas instantâneas/feitiços no cemitério): três Florestas, uma no campo e duas na mão', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, NP]] }); florestas(e); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, 'Divination', { zona: 'cemiterio' });
  const t0 = noCampo(e, 0).length, m0 = mao(e); conjura(e, NP);
  igual(noCampo(e, 0).length, t0 + 1); igual(mao(e), m0 - 1 + 2, 'duas na mão');
});

// ── Chrome Host Seedshark ──
const CH = 'Chrome Host Seedshark';
const incubadoras = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && (M.dadoDe(e, o).sub || []).includes('Incubator'));
prova(CH, 'Whenever you cast a noncreature spell, incubate X (Divination: Incubadora com 3 marcadores); voar', () => {
  const e = cena({ campo: [[0, CH], ...terrenos(3, 0, IS)], mao: [[0, 'Divination']] }); ok(M.temKw(e, objN(e, 0, CH), 'voar'));
  conjura(e, 'Divination'); const i = incubadoras(e); igual(i.length, 1); igual(i[0].marc['+1/+1'], 3);
});
prova(CH, 'controle: mágica de criatura não incuba', () => {
  const e = cena({ campo: [[0, CH], ...terrenos(2, 0, FO)], mao: [[0, GB]] }); conjura(e, GB); igual(incubadoras(e).length, 0);
});

// ── Redemption Arc ──
const RA = 'Redemption Arc';
prova(RA, 'Enchanted creature has indestructible and is goaded (no turno dele ataca, e não a mim com 3 jogadores)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(3, 0, PL), [1, GB]], mao: [[0, RA]] }); conjura(e, RA, miraObj(e, GB, 1));
  const b = objN(e, 1, GB); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível'); destroi(e, b); ok(noCampo(e, 1).includes(GB), 'não foi destruído');
  const v0 = vida(e, 0), v2 = vida(e, 2); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', semBloqueio());
  igual([vida(e, 0), vida(e, 2)], [v0, v2 - 2], 'atacou o outro');
});
prova(RA, '{1}{W}: Exile enchanted creature', () => {
  const e = cena({ campo: [...terrenos(5, 0, PL), [1, HG]], mao: [[0, RA]] }); conjura(e, RA, miraObj(e, HG, 1));
  ativar(e, RA); ok(naZona(e, 1, 'exilio').includes(HG), 'exilado'); ok(!noCampo(e, 1).includes(HG));
});

// ── Devilish Valet ──
const DV = 'Devilish Valet';
prova(DV, 'Alliance: outra criatura minha entra → dobra o poder até o fim do turno (1 → 2 → 4); atropelar e ímpeto', () => {
  const e = cena({ campo: [[0, DV], ...terrenos(4, 0, FO)], mao: [[0, GB], [0, 'Llanowar Elves']] }); const d = objN(e, 0, DV);
  ok(M.temKw(e, d, 'atropelar') && M.temKw(e, d, 'pressa'), 'kw'); igual(pt(e, d), [1, 3]);
  conjura(e, GB); igual(pt(e, d), [2, 3]); conjura(e, 'Llanowar Elves'); igual(pt(e, d), [4, 3]);
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(M.poder(e, objN(e, 0, DV)), 1, 'acabou no fim do turno');
});
prova(DV, 'controle: criatura do oponente entrando não dobra', () => {
  const e = cena({ campo: [[0, DV]] }); e.por(1, GB); M.avancar(e); resolveTudo(e); igual(M.poder(e, objN(e, 0, DV)), 1);
});
void SW; void MT; void ou;
