// src/motor/testes/prova/mesa-wraith29-5.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" consertadas pela causa.
import { test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
// O esperado vem do texto Oracle. O grimório da cena é só Wastes. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes', HG = 'Hill Giant';
const vida = (e: any, j = 0) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const alvoN = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const paga = (p: any) => ['talvez', 'pagar', 'aMenosQuePagar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const joga = (e: any, n: string, r = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, r); };
void noCampo;

// ───────── família pagar-vida: "you may pay N/X life. If you do, …" é custo (119.4: só paga a vida que tem), não "perder vida" opcional.
// Mask of Griselbrand: "Whenever equipped creature dies, you may pay X life, where X is its power. If you do, draw X cards."
const MK = 'Mask of Griselbrand';
const mascara = (v: number) => { const e = cena({ campo: [[0, MK], [0, HG], ...terrenos(4, 0, WA)], mao: [A] }); M.avancar(e); ativa(e, MK); resolveTudo(e, alvoN(e, HG));
  e.jogs[0].vida = v; e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, 'Mountain'); return e; };
prova('Mask of Griselbrand', 'regra 119.4 (pagar vida é custo): com vida igual a X paga, fica em 0 e perde; com vida menor não há opção "pagar"', () => {
  const e = mascara(3), m = mao(e) - 1; let viuPagar = false;
  joga(e, 'Lightning Bolt', ou(alvoN(e, HG), (p: any) => { if (p.tipo === 'aMenosQuePagar') viuPagar = p.ops.some((o: any) => o.a === 'pagar'); return paga(p); }));
  ok(viuPagar, 'com 3 de vida pode pagar 3'); igual(vida(e, 0), 0, 'pagou tudo'); igual(e.fim?.vencedor, 1, 'com 0 de vida perde (704.5a)'); void m;
  const f = mascara(2), n = mao(f) - 1; let ofereceu = false;
  joga(f, 'Lightning Bolt', ou(alvoN(f, HG), (p: any) => { if (p.tipo === 'aMenosQuePagar' && p.ops.some((o: any) => o.a === 'pagar')) ofereceu = true; return paga(p); }));
  ok(cemit(f).includes(HG)); ok(!ofereceu, 'sem opção pagar'); igual(vida(f, 0), 2, 'vida igual'); igual(mao(f), n, 'nada comprado');
});
prova('Mask of Griselbrand', 'controle: com 20 de vida e Hill Giant (3) paga 3 e compra 3', () => {
  const e = mascara(20), m = mao(e) - 1; joga(e, 'Lightning Bolt', ou(alvoN(e, HG), paga)); igual(vida(e, 0), 17); igual(mao(e), m + 3);
});

// ───────── família dono-do-vinculado: "the exiled card's owner [faz X]" = quem 'dono' do objeto exilado por este (exiladaPorEste).
// Unidentified Hovership: "When this Vehicle enters, exile up to one target creature with toughness 5 or less. When this Vehicle
// leaves the battlefield, the exiled card's owner manifests dread." Flying; crew 1.
const UH = 'Unidentified Hovership';
const viradas = (e: any, j: number) => noCampo(e, j).filter((n: string) => n !== WA).length;
const nave = (alvo: string | null) => { const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, UH], [0, 'Disenchant'], A] }); e.por(1, 'Grizzly Bears'); e.por(0, 'Plains'); e.por(0, 'Plains');
  joga(e, UH, alvo ? alvoN(e, alvo, 1) : (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === undefined) : -1); return e; };
prova('Unidentified Hovership', 'entra exilando o Urso do oponente; ao sair do campo (Disenchant) o DONO do Urso manifesta pavor: o oponente ganha uma 2/2 virada para baixo', () => {
  const e = nave('Grizzly Bears'); ok(naZona(e, 1, 'exilio').includes('Grizzly Bears'), 'Urso exilado'); igual(viradas(e, 1), 0);
  const g1 = e.jogs[1].zonas.grimorio.length;
  joga(e, 'Disenchant', alvoN(e, UH, 0)); ok(naZona(e, 0, 'cemiterio').includes(UH), 'Nave destruída');
  const fd: any[] = Object.values(e.objs).filter((o: any) => o.zona === 'campo' && o.ctrl === 1 && o.viradaComo === 'manifestar'); igual(fd.length, 1, 'oponente manifestou');
  igual(e.jogs[1].zonas.grimorio.length, g1 - 2, 'pavor: olhou 2, uma ao campo e outra ao cemitério'); igual([M.poder(e, fd[0]), M.resistencia(e, fd[0])], [2, 2]);
  ok(!Object.values(e.objs).some((o: any) => o.zona === 'campo' && o.ctrl === 0 && o.viradaComo === 'manifestar'), 'eu não manifesto');
});
prova('Unidentified Hovership', 'controle: sem exilar nada ("up to one"), ao sair do campo ninguém manifesta', () => {
  const e = nave(null); joga(e, 'Disenchant', alvoN(e, UH, 0)); ok(naZona(e, 0, 'cemiterio').includes(UH));
  ok(!Object.values(e.objs).some((o: any) => o.zona === 'campo' && o.viradaComo === 'manifestar'), 'ninguém manifesta');
});
// regra 607.2a (habilidades ligadas): carta que lê "exiled with this / the exiled card" (exiladaPorEste) tem de MARCAR o exílio
// (comEste, dura enquantoNoCampo ou ateSair); exilar sem marca deixava a outra habilidade sem achar nada (Hovership, Drach'Nyen).
test('regra 607.2a: todo exilar de carta que lê exiladaPorEste marca o exílio (comEste/dura/ateSair)', () => {
  const ruins: string[] = []; const pasta = 'banco/cartas/';
  for (const a of readdirSync(pasta)) { const s = readFileSync(pasta + a, 'utf8'); if (!s.includes('"exiladaPorEste":true') || s.includes('"comEste":true')) continue;
    const anda = (x: any): boolean => Array.isArray(x) ? x.some(anda) : !!x && typeof x === 'object' && ((x.op === 'exilar' && !x.comEste && !x.dura && !x.ateSair) || Object.values(x).some(anda));
    if (anda(JSON.parse(s))) ruins.push(a); }
  igual(ruins, [], 'exilar sem marca');
});
// Drach'Nyen: "When Drach'Nyen enters, exile up to one target creature. Equipped creature has menace and gets +X/+0, where X is the exiled card's power."
const DN = "Drach'Nyen";
prova(DN, 'entra exilando o Hill Giant do oponente; a equipada ganha ameaça e +3/+0 (poder da exilada)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp'), [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, DN], A] }); e.por(1, HG);
  joga(e, DN, alvoN(e, HG, 1)); ok(naZona(e, 1, 'exilio').includes(HG), 'Gigante exilado'); ativa(e, DN); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  const u = objN(e, 0, 'Grizzly Bears'); igual(M.poder(e, u), 5, '2 + 3'); igual(M.resistencia(e, u), 2); ok(M.temKw(e, u, 'ameaca'), 'ameaça');
});

// ───────── família exila-e-volta-transformada: "Exile this, then return it to the battlefield transformed" = mover este ao exílio +
// mover anterior do exílio ao campo transformada (objeto novo, 400.7; como Clive, Ifrit's Dominant), não o transformar no lugar.
// Crystal Fragments: "Equipped creature gets +1/+1. {5}{W}{W}: Exile this Equipment, then return it to the battlefield transformed under
// its owner's control. Activate only as a sorcery. Equip {1}" // Summon: Alexander (Saga Construct 4/3, voar): I, II — Prevent all damage
// that would be dealt to creatures you control this turn. III — Tap all creatures your opponents control.
const CF = 'Crystal Fragments', SA = 'Summon: Alexander';
const alexandre = (deles = HG) => { const e = cena({ campo: [[0, CF], [0, 'Grizzly Bears'], ...terrenos(7, 0, 'Plains')], mao: [[0, 'Lightning Bolt'], [0, 'Mountain'], A] }); e.por(1, deles);
  const id0 = objN(e, 0, CF).id; M.avancar(e); ativa(e, CF, 0); resolveTudo(e); return { e, id0 }; };
prova(CF, '{5}{W}{W}: exila e volta transformada: Summon: Alexander, Saga criatura 4/3 com voar e 1 marcador de saga', () => {
  const { e, id0 } = alexandre(); const s = objN(e, 0, CF); ok(!!s && M.dadoDe(e, s).n === SA, 'voltou como Alexander'); void id0; ok(M.temTipo(e, s, 'Creature') && M.temTipo(e, s, 'Enchantment'));
  igual([M.poder(e, s), M.resistencia(e, s)], [4, 3]); ok(M.temKw(e, s, 'voar'), 'voar'); igual(s.marc.lore || 0, 1, 'capítulo I');
});
prova(CF, 'capítulo I: neste turno o Lightning Bolt no meu Urso é prevenido; no Hill Giant do oponente, não', () => {
  const { e } = alexandre(); e.por(0, 'Mountain'); joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 0)); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso vivo');
  const f = alexandre().e; f.por(0, 'Mountain'); joga(f, 'Lightning Bolt', alvoN(f, HG, 1)); ok(naZona(f, 1, 'cemiterio').includes(HG), 'o do oponente morre');
});
prova(CF, 'controle: sem transformar (Equipamento parado), o Bolt mata o Urso; o ativado é só de feitiço e custa {5}{W}{W}', () => {
  const e = cena({ campo: [[0, CF], [0, 'Grizzly Bears'], ...terrenos(6, 0, 'Plains')], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CF && o.k === 0), 'com 6 não ativa');
  const f = cena({ campo: [[0, CF], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoN(f, 'Grizzly Bears', 0)); ok(naZona(f, 0, 'cemiterio').includes('Grizzly Bears'));
});
const irAte = (e: any, n: number, passo: string) => { const pr = (x: any) => x.turno.n === n && x.turno.passo === passo;
  for (let g = 0; !pr(e) && !e.fim && g < 600; g++) { if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), pr); } };
prova(CF, 'capítulo III (dois turnos meus depois): vira todas as criaturas dos oponentes; as minhas ficam desviradas; depois a Saga é sacrificada', () => {
  const { e } = alexandre('Ornithopter'); const t0 = e.turno.n; irAte(e, t0 + 4, 'principal2');
  const op = objN(e, 1, 'Ornithopter'); ok(op && op.virada, 'Ornithopter do oponente virado');
  ok(!noCampo(e, 0).includes(CF), 'Saga sacrificada depois do III (714.4)');
});
