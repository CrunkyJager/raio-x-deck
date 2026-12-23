// src/motor/testes/prova/mesa-wraith23-16.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const joga = (e: any, n: string, face: any, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const A = [0, 'Ornithopter'];
const BANCO = 'banco/cartas/';
const cartas = () => fs.readdirSync(BANCO).map(f => JSON.parse(fs.readFileSync(BANCO + f, 'utf8')));

// ── família presságio (Omen): a face Omen escrita como Aventura ia para o exílio em vez de embaralhar ──
test('regra: toda carta com face Omen tem forma presagio (Omen não é Aventura: a carta é embaralhada no grimório)', () => {
  const erradas = cartas().filter(d => (d.faces || []).some((f: any) => (f.sub || []).includes('Omen')) && d.forma !== 'presagio').map(d => d.n);
  igual(erradas, []);
});
const BR = 'Bloomvine Regent';
prova('Bloomvine Regent // Claim Territory', 'Claim Territory: busca as Florestas e a carta é embaralhada no grimório (não vai ao exílio nem ao cemitério)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest')], mao: [[0, BR], A] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' });
  joga(e, BR, 0);
  ok(naZona(e, 0, 'grimorio').includes(BR), 'embaralhada no grimório');
  ok(!naZona(e, 0, 'exilio').includes(BR) && !naZona(e, 0, 'cemiterio').includes(BR) && !naZona(e, 0, 'mao').includes(BR), 'nem exílio, nem cemitério, nem mão');
  igual(noCampo(e, 0).filter((n: string) => n === 'Forest').length, 4, 'uma Floresta no campo');
});
prova('Bloomvine Regent // Claim Territory', 'controle: conjurado como Dragão, fica no campo', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest')], mao: [[0, BR], A] }); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BR && o.face == null); resolveTudo(e);
  ok(objN(e, 0, BR), 'no campo');
});

// ── família "entre as cartas moídas": o moer já deixa as cartas moídas lembradas (filtro lembrada), como o Wrenn and Realmbreaker ──
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const VX = 'Vorinclex', GB = 'Grizzly Bears', FO = 'Forest';
const grimorioVx = (e: any) => {   // por() põe no topo: a 11ª carta (Serra Angel) fica embaixo das dez moídas
  e.por(0, 'Serra Angel', { zona: 'grimorio' });
  for (let i = 0; i < 6; i++) e.por(0, 'Island', { zona: 'grimorio' });
  e.por(0, GB, { zona: 'grimorio' }); e.por(0, 'Llanowar Elves', { zona: 'grimorio' }); e.por(0, 'Ornithopter', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
};
prova('Vorinclex // The Grand Evolution', 'I — Mill ten cards; put up to two creature cards from among the milled cards onto the battlefield', () => {
  const e = cena({ campo: [[0, VX], ...terrenos(8, 0, FO)] }); grimorioVx(e); const g0 = e.jogs[0].zonas.grimorio.length;
  ativar(e, VX, 0);
  const saiu = noCampo(e, 0).filter((n: string) => [GB, 'Llanowar Elves', 'Ornithopter'].includes(n)).length;
  igual(saiu, 2, 'duas das três criaturas moídas no campo');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 10, 'moeu dez'); ok(naZona(e, 0, 'grimorio').includes('Serra Angel'), 'a 11ª fica no grimório');
  ok(!noCampo(e, 0).includes('Serra Angel'), 'a que não foi moída não sai');
  igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Island').length, 7, 'as Ilhas moídas ficam no cemitério');
});
prova('Vorinclex // The Grand Evolution', 'controle: criatura que já estava no cemitério não é "among the milled cards"', () => {
  const e = cena({ campo: [[0, VX], ...terrenos(8, 0, FO)] }); e.por(0, 'Serra Angel', { zona: 'cemiterio' });
  for (let i = 0; i < 10; i++) e.por(0, 'Island', { zona: 'grimorio' });
  ativar(e, VX, 0);
  ok(!noCampo(e, 0).includes('Serra Angel'), 'o Anjo antigo fica no cemitério'); ok(naZona(e, 0, 'cemiterio').includes('Serra Angel'));
});
test('regra: moer deixa as moídas lembradas para o efeito seguinte (f.lembrada)', () => {
  const e = cena({}); for (let i = 0; i < 3; i++) e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, GB, { zona: 'cemiterio' });
  e.por(0, 'Llanowar Elves', { zona: 'grimorio' });
  e.perg = null;
  const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }, ask: any = (_j: number, _t: string, ops: any[]) => ops[0];
  M.executar(e, { op: 'moer', quem: 'voce', qtd: 2 }, ctx, ask);
  M.executar(e, { op: 'mover', f: { tipo: ['Creature'], lembrada: true, dono: 'voce', zona: 'cemiterio' }, qtd: 2, de: 'cemiterio', para: 'mao' }, ctx, ask);
  igual(naZona(e, 0, 'mao').filter((n: string) => n === 'Llanowar Elves' || n === GB), ['Llanowar Elves'], 'só a moída volta');
});

// ── família jump-start (702.133a): não existia; agora kw saltoInicial = conjurar do cemitério pelo custo da carta + descartar 1, depois exila ──
const QD = 'Quasiduplicate';
const podeDoCem = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'cemiterio'); };
const fichasDe = (e: any, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n === n);
prova(QD, 'Jump-start: do cemitério, pagando {1}{U}{U} e descartando uma carta; cria a cópia e depois é exilada', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, 'Island')], mao: [[0, 'Serra Angel']] }); e.por(0, QD, { zona: 'cemiterio' });
  ok(podeDoCem(e, QD), 'oferece conjurar do cemitério');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === QD); resolveTudo(e);
  igual(fichasDe(e, GB).length, 1, 'ficha cópia do Urso');
  ok(naZona(e, 0, 'exilio').includes(QD) && !naZona(e, 0, 'cemiterio').includes(QD), 'exilada depois de resolver');
  ok(naZona(e, 0, 'cemiterio').includes('Serra Angel') && !naZona(e, 0, 'mao').includes('Serra Angel'), 'descartou o Anjo como custo');
});
prova(QD, 'controle: sem carta na mão para descartar, não conjura do cemitério; da mão vai ao cemitério', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, 'Island')] }); e.por(0, QD, { zona: 'cemiterio' });
  ok(!podeDoCem(e, QD), 'sem descarte, não oferece');
  const f = cena({ campo: [[0, GB], ...terrenos(3, 0, 'Island')], mao: [[0, QD]] }); if (!f.perg) M.avancar(f);
  respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === QD); resolveTudo(f);
  igual(fichasDe(f, GB).length, 1, 'cópia'); ok(naZona(f, 0, 'cemiterio').includes(QD), 'da mão: cemitério');
});
test('regra: saltoInicial só vale do cemitério e soma o descarte ao custo da carta', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island')] }); const o = e.por(0, QD, { zona: 'cemiterio' });
  ok(M.porFlash(e, 0, o), 'do cemitério conta como conjurar de lá'); igual(M.custoAdDe(e, 0, o, {}), { descartar: 1 });
  const m = e.por(0, QD, { zona: 'mao' }); ok(!M.porFlash(e, 0, m), 'da mão não'); igual(M.custoAdDe(e, 0, m, {}), undefined);
});

// ── família perturbar (disturb, 702.146a): não existia; kw perturbar {custo} = do cemitério, transformada, pelo custo; entra transformada ──
const LV = 'Lunarch Veteran', LP = 'Luminous Phantom';
const destroi = (e: any, f: any) => { e.perg = null; M.executar(e, { op: 'destruir', em: { todos: { ...f, zona: 'campo' } } }, { voce: 1, este: -1, alvos: [], ilegal: {}, lki: {} } as any, ((_j: number, _t: string, ops: any[]) => ops[0]) as any); M.avancar(e); resolveTudo(e); };
const noCampoFace = (e: any) => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.n === LV);
prova('Lunarch Veteran // Luminous Phantom', 'Disturb {1}{W}: do cemitério, transformada: Luminous Phantom 1/1 voadora; outra criatura sua sai do campo: +1 de vida', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains')], mao: [A] }); e.por(0, LV, { zona: 'cemiterio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LV && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e);
  const f = noCampoFace(e); ok(f, 'no campo');
  igual(M.dadoDe(e, f).n, LP, 'entrou transformada'); ok(M.temKw(e, f, 'voar'), 'voa');
  const v0 = e.jogs[0].vida; destroi(e, { nome: GB });
  igual(e.jogs[0].vida, v0 + 1, 'Urso saiu: +1');
});
prova('Lunarch Veteran // Luminous Phantom', 'If Luminous Phantom would be put into a graveyard from anywhere, exile it instead (perturbada que morre vai ao exílio)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains')], mao: [A] }); e.por(0, LV, { zona: 'cemiterio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LV && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e);
  const f = noCampoFace(e); ok(f, 'no campo'); destroi(e, { tipo: ['Creature'] });
  ok(naZona(e, 0, 'exilio').includes(LV) && !naZona(e, 0, 'cemiterio').includes(LV), 'exilada');
});
prova('Lunarch Veteran // Luminous Phantom', 'controle: com uma só mana não conjura do cemitério; da mão entra de frente (Lunarch Veteran)', () => {
  const e = cena({ campo: [...terrenos(1, 0, 'Plains')], mao: [A] }); e.por(0, LV, { zona: 'cemiterio' });
  if (!e.perg) M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LV), 'sem {1}{W}');
  const g = cena({ campo: [...terrenos(1, 0, 'Plains')], mao: [[0, LV]] }); if (!g.perg) M.avancar(g);
  respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === LV); resolveTudo(g);
  igual(M.dadoDe(g, noCampoFace(g)).n, LV, 'frente');
});

// ── família "jogadores distintos entre os afetados": contagem lembradas junta controladores (LKI do efeito anterior) ──
const SH = 'Shai-Hulud';
const terrasViradas = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.virada && M.temTipo(e, o, 'Land') && o.n !== 'Forest').length;
prova(SH, 'ETB: destrói artefatos e encantamentos; para cada jogador que controlava um destruído, um básico ou Deserto no campo virado', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(9, 0, 'Forest'), [0, 'Ornithopter'], [1, 'Ornithopter'], [1, 'Sol Ring'], [2, GB]], mao: [[0, SH], A] });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SH); resolveTudo(e);
  ok(objN(e, 0, SH), 'Shai-Hulud no campo'); ok(!noCampo(e, 1).includes('Sol Ring') && !noCampo(e, 0).includes('Ornithopter'), 'artefatos destruídos');
  igual(terrasViradas(e, 0), 2, 'você e o jogador 1 (dois artefatos dele contam uma vez); o 2 não tinha nenhum');
  ok(noCampo(e, 2).includes(GB), 'o Urso fica');
});
prova(SH, 'controle: sem artefato nem encantamento destruído, nenhum terreno', () => {
  const e = cena({ campo: [...terrenos(9, 0, 'Forest'), [1, GB]], mao: [[0, SH], A] });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SH); resolveTudo(e);
  igual(terrasViradas(e, 0), 0);
});
test('regra: lembradas quantos junta controladores = jogadores distintos que controlavam as movidas (LKI)', () => {
  const e = cena({ jogs: 3 }); const a = e.por(1, 'Sol Ring'), b = e.por(1, 'Ornithopter'), c = e.por(2, 'Sol Ring');
  const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {}, movidos: [a, b, c].map(o => ({ id: o.id, ts: o.ts, antes: { ...o } })) };
  for (const o of [a, b, c]) M.mover(e, o.id, 'cemiterio');
  igual(M.contar(e, { de: 'lembradas', o: 'quantos', junta: 'controladores' }, ctx), 2);
});

// ── Mohiam: fica em falta (reprovada) — três peças ao mesmo tempo, nenhuma genérica pronta ──
reprovada('Mohiam, Imperial Truthsayer', 'fim do seu turno: pague {2}; exila o topo de dois jogadores-alvo; cada não terreno: o dono perde vida = VM e fica tramada',
  'faltam: (1) gatilho reflexivo "you may pay {2}. When you do" com dois jogadores-alvo; (2) exilar o topo de CADA alvo (cavar só lê um quem); (3) por carta exilada, perder vida o DONO dela e tramar no exílio sem mover (repetirCada anterior não tem quem donoDoAtual nem op de tramar no lugar)', () => {});
