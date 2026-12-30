// src/motor/testes/prova/mesa-reprova69.test.ts — EXARCH nuvem 30/12: ângulos extras das cartas consertadas no wraith29-8/9/10/11/12.
// Esperado: Oracle (Scryfall), não o JSON do banco.
import { prova, cena as cenaBase, M, ok, igual, objN, resolveTudo, naZona, noCampo, respE, terrenos, conj, opsDe, ativa, resolvePilha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', WK = 'White Knight', A: any = [0, 'Ornithopter'];
const marc = (o: any, t: string) => (o.marc || {})[t] || 0;
const alvos = (e: any, nomes: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const artesanato = (e: any, n: string, k: number, quer: string[]) => {
  const fila = [...quer]; ativa(e, n, k);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'custo') return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === fila[0]); if (i >= 0) { fila.shift(); return i; } return p.ops.findIndex((o: any) => o.a === 'parar'); });
};
const face = (e: any, n: string) => e.objs[e.campo.find((id: number) => M.dadoDe(e, e.objs[id]).n === n)];

// ── Demonic Junker: "for each player, destroy up to one target creature that player controls" — com 3 jogadores ──
const DJ = 'Demonic Junker';
const cenaDJ = (campo: any[]) => cena({ jogs: 3, campo: [...terrenos(7, 0, 'Swamp'), ...campo], mao: [[0, DJ], A] });
prova(DJ, '3 jogadores: uma criatura de CADA oponente (Serra Angel do j1, Hill Giant do j2) é destruída; sem criatura minha destruída, sem marcadores', () => {
  const e = cenaDJ([[0, GB], [1, SA], [1, GB], [2, HG], [2, GB]]); joga(e, DJ, alvos(e, [SA, HG]));
  ok(naZona(e, 1, 'cemiterio').includes(SA) && naZona(e, 2, 'cemiterio').includes(HG), 'as duas destruídas'); ok(noCampo(e, 1).includes(GB) && noCampo(e, 2).includes(GB) && noCampo(e, 0).includes(GB), 'os Ursos ficam');
  igual(marc(objN(e, 0, DJ), '+1/+1'), 0, 'nenhuma minha destruída');
});
prova(DJ, '3 jogadores: "até uma" por jogador — escolhendo a minha e a de um só oponente, o outro oponente fica; minha destruída: dois marcadores', () => {
  const e = cenaDJ([[0, HG], [1, SA], [2, GB]]); joga(e, DJ, alvos(e, [HG, SA]));
  ok(naZona(e, 0, 'cemiterio').includes(HG) && naZona(e, 1, 'cemiterio').includes(SA), 'as duas escolhidas'); ok(noCampo(e, 2).includes(GB), 'j2 não escolhido fica'); igual(marc(objN(e, 0, DJ), '+1/+1'), 2, '+2');
});

// ── Sunbird Standard: P/R = número de cores entre as exiladas (contadas uma vez cada); {T}: uma mana de cada cor delas ──
const SS = 'Sunbird Standard', SE = 'Sunbird Effigy';
prova(SS, 'duas exiladas da MESMA cor (Serra Angel e White Knight, brancas) dão 1/1, não 2/2; só uma cor de mana', () => {
  const e = cena({ campo: [[0, SS], ...terrenos(5, 0, 'Wastes')] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, WK, { zona: 'cemiterio' }); M.avancar(e);
  artesanato(e, SS, 0, [SA, WK]); const o = face(e, SE); ok(o, 'voltou'); igual([M.poder(e, o), M.resistencia(e, o)], [1, 1]);
  igual([...M.coresDeProd(e, o, M.atvDe(e, o).find((a: any) => a.deMana).fx[0].prod)].sort(), ['W']);
});
prova(SS, 'exilada multicolorida (Ral, Storm Conduit: azul e vermelha) mais uma branca: 3 cores → 3/3', () => {
  const e = cena({ campo: [[0, SS], ...terrenos(5, 0, 'Wastes')] }); e.por(0, 'Ral, Storm Conduit', { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' }); M.avancar(e);
  artesanato(e, SS, 0, ['Ral, Storm Conduit', SA]); const o = face(e, SE); ok(o, 'voltou'); igual([M.poder(e, o), M.resistencia(e, o)], [3, 3]);
});
prova(SS, 'só exilada incolor (Ornithopter): zero cores → 0/0, o Effigy morre por regra (704.5f)', () => {
  const e = cena({ campo: [[0, SS], ...terrenos(5, 0, 'Wastes')] }); e.por(0, 'Ornithopter', { zona: 'cemiterio' }); M.avancar(e);
  artesanato(e, SS, 0, ['Ornithopter']); resolveTudo(e); ok(!noCampo(e, 0).includes(SE) && !noCampo(e, 0).includes(SS), 'Effigy 0/0 não fica no campo');
});

// ── Master's Guide-Mural: material do cemitério; Manufactory só com artefato que entrou neste turno ──
const MG = "Master's Guide-Mural", MM = "Master's Manufactory";
prova(MG, 'o material pode ser artefato do CEMITÉRIO (Sol Ring); a face Manufactory entrou neste turno e já cria o Golem 4/4 ({T})', () => {
  const e = cena({ campo: [[0, MG], ...terrenos(5, 0, 'Plains'), [0, 'Island'], [0, 'Island']] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); M.avancar(e);
  artesanato(e, MG, 0, ['Sol Ring']); const o = face(e, MM); ok(o, 'voltou como ' + MM); ok(naZona(e, 0, 'exilio').includes('Sol Ring'), 'Sol Ring exilado');
  e.perg = null; M.avancar(e); const k = opsDe(e, 'ativar').findIndex((x: any) => x.id === o.id); ok(k >= 0, 'ativação oferecida: a Manufactory (artefato) entrou neste turno');
  respE(e, (x: any) => x.a === 'ativar' && x.id === o.id); resolveTudo(e);
  const g = e.campo.map((id: number) => e.objs[id]).filter((x: any) => M.dadoDe(e, x).sub?.includes('Golem')); igual(g.length, 1, 'um Golem'); igual([M.poder(e, g[0]), M.resistencia(e, g[0])], [4, 4]);
});
prova(MG, 'Manufactory sem artefato entrado neste turno: não cria o Golem (a ativação não é oferecida ou não resolve)', () => {
  const e = cena({ campo: [[0, MG], ...terrenos(4, 0, 'Plains'), [0, 'Island'], [0, 'Island'], [0, 'Sol Ring']] }); M.avancar(e);
  artesanato(e, MG, 0, ['Sol Ring']); const o = face(e, MM); ok(o, 'voltou'); e.turno.entraram = null; e.perg = null; M.avancar(e);
  if (opsDe(e, 'ativar').some((x: any) => x.id === o.id)) { respE(e, (x: any) => x.a === 'ativar' && x.id === o.id); resolveTudo(e); }
  ok(!e.campo.some((id: number) => M.dadoDe(e, e.objs[id]).sub?.includes('Golem')), 'sem Golem');
});

// ── Dynaheir: "{T}: When you next activate an ability this turn by spending four or more mana, copy that ability." ──
const DY = 'Dynaheir, Invoker Adept', SP = 'Spectral Sailor';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const ativaSailor = (e: any, k = 0) => { e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SP); ok(ops.length > k, 'Sailor oferecido'); M.responder(e, e.perg.ops.indexOf(ops[k])); resolveTudo(e); };
const dyn = (e: any) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === DY); resolveTudo(e); };
prova(DY, 'depois do {T}, a próxima ativação com 4+ mana é copiada (compra 2); a seguinte, no mesmo turno, não (compra 1)', () => {
  const e = cena({ campo: [[0, DY], [0, SP], [0, SP], ...terrenos(6, 0, 'Island'), ...terrenos(2, 0, 'Wastes')], mao: [A] }); M.avancar(e);
  dyn(e); const m0 = mao(e); ativaSailor(e, 0); igual(mao(e) - m0, 2, 'original + cópia'); const m1 = mao(e); ativaSailor(e, 0); igual(mao(e) - m1, 1, 'só uma vez');
});
prova(DY, 'controle: sem ativar o {T} da Dynaheir nada é copiado (compra 1)', () => {
  const e = cena({ campo: [[0, DY], [0, SP], ...terrenos(4, 0, 'Island')], mao: [A] }); M.avancar(e); const m0 = mao(e); ativaSailor(e, 0); igual(mao(e) - m0, 1);
});
prova(DY, 'ativação com menos de 4 mana (Mind Stone, {1}) não é copiada; a de {3}{U} que vem depois ainda é', () => {
  const e = cena({ campo: [[0, DY], [0, SP], [0, 'Mind Stone'], ...terrenos(5, 0, 'Island')], mao: [A] }); M.avancar(e); dyn(e);
  e.perg = null; M.avancar(e); const ms = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Mind Stone' && (o as any).k === 1);
  if (ms >= 0) { M.responder(e, ms); resolveTudo(e); }
  const m0 = mao(e); ativaSailor(e, 0); igual(mao(e) - m0, 2, 'Sailor ainda copiado (a de 1 mana não consumiu)');
});

// ── Jaya's Phoenix: copia só a PRÓXIMA habilidade de lealdade ──
const JP = "Jaya's Phoenix", NI = "Nissa, Nature's Artisan", RL = 'Ral, Storm Conduit';
const leal = (e: any, n: string, l: number) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'ativar') && e.objs[o.id].n === n && M.atvDe(e, e.objs[o.id])[(o as any).k]?.lealdade === l); ok(k >= 0, `lealdade ${l} de ${n} não oferecida`); M.responder(e, k); resolveTudo(e); };
prova(JP, 'a Fênix só copia a PRÓXIMA: a primeira habilidade (Ral +2) gasta a cópia; a segunda (Nissa +3: 3 de vida) vale só 3, não 6', () => {
  const e = cena({ campo: [[0, JP], [0, NI], [0, RL]], mao: [A] }); M.avancar(e);
  const { andaAte, ate, atacaCom, fecha } = require_ajuda(); ate(e, 'atacar'); atacaCom(e, objN(e, 0, JP)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(e.jogs[1].vida, 37, 'a Fênix bateu'); leal(e, RL, 2); const v0 = e.jogs[0].vida; leal(e, NI, 3); igual(e.jogs[0].vida - v0, 3, 'Nissa não é copiada');
});
prova(JP, 'controle: sem a Fênix bater, Nissa +3 ganha só 3', () => {
  const e = cena({ campo: [[0, JP], [0, NI]], mao: [A] }); M.avancar(e); const v0 = e.jogs[0].vida; leal(e, NI, 3); igual(e.jogs[0].vida - v0, 3);
});
function require_ajuda() { return { andaAte: AJ.andaAte, ate: AJ.ate, atacaCom: AJ.atacaCom, fecha: AJ.fecha }; }
import * as AJ from './ajuda';
void resolvePilha;
