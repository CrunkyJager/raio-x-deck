// src/motor/testes/prova/mesa-spirit23-41.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (White Plume Adventurer … Vizier of Tumbling Sands). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, conj, podeConjurar, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const GB = 'Grizzly Bears', A: any = [0, 'Ornithopter'];
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda do meu turno até a manutenção do oponente (jogador 1) e resolve o que disparar */
const ateManutencaoDele = (e: any, f = (_p: any) => -1) => { andaAte(e, 'limpeza', f); for (let g = 0; g < 200 && !(e.turno.ativo === 1 && /^principal/.test(e.turno.passo)); g++) { const p = e.perg; if (!p) { M.avancar(e); continue; } const k = f(p); M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); } };

// ── White Plume Adventurer ──
const WP = 'White Plume Adventurer';
prova(WP, 'When this creature enters, you take the initiative', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, WP]] }); conjura(e, WP);
  ok(noCampo(e, 0).includes(WP), 'entrou'); igual(e.iniciativa, 0, 'tomei a iniciativa');
});
prova(WP, 'manutenção de cada oponente: desvira UMA criatura minha (sem masmorra completa)', () => {
  const e = cena({ campo: [[0, WP], [0, GB], [0, 'Llanowar Elves']], mao: [A] });
  for (const id of e.campo) if (e.objs[id].ctrl === 0) e.objs[id].virada = true;
  ateManutencaoDele(e);
  const viradas = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.virada).length;
  igual(viradas, 2, 'só uma das três desvirou');
});
prova(WP, 'com masmorra completa: desvira TODAS as minhas criaturas', () => {
  const e = cena({ campo: [[0, WP], [0, GB], [0, 'Llanowar Elves']], mao: [A] }); (e.jogs[0].completas ||= []).push('Lost Mine of Phandelver');
  for (const id of e.campo) if (e.objs[id].ctrl === 0) e.objs[id].virada = true;
  ateManutencaoDele(e);
  igual(e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.virada).length, 0, 'todas desviradas');
});

// ── Study Hall ──
const SH = 'Study Hall';
prova(SH, '{T}: Add {C}; {1},{T}: Add one mana of any color', () => {
  const e = cena({ campo: [[0, SH], [0, 'Wastes']], mao: [A] }); const ps = pacotes(e, objN(e, 0, SH));
  ok(ps.some((p: any) => p.C === 1), 'incolor: ' + JSON.stringify(ps)); igual(cores(ps), '', 'só {T}: incolor');
  for (const n of ['Opt', 'Shock', 'Llanowar Elves']) { const f = cena({ campo: [[0, SH], [0, 'Wastes']], mao: [[0, n]] }); ok(podeConjurar(f, n), '{1},{T} paga ' + n); }
  const g = cena({ campo: [[0, SH]], mao: [[0, 'Opt']] }); ok(!podeConjurar(g, 'Opt'), 'sem o {1} não sai cor');
});
prova(SH, 'mana gasta no comandante: vidência X (X = vezes conjurado da zona de comando)', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'], campo: [[0, SH], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')] }); ok(podeConjurar(e, 'Krenko, Mob Boss'), 'o segundo {R} só sai do Study Hall');
  conj(e, 'Krenko, Mob Boss'); let vid = 0;
  resolveTudo(e, (p: any) => { if (/videncia|vidência|scry/i.test(p.tipo + JSON.stringify(p.ctx || {}))) vid++; return nomeOp(/"R"/)(p); });
  ok(objN(e, 0, 'Krenko, Mob Boss'), 'Krenko no campo'); ok(objN(e, 0, SH).virada, 'pagou com o Study Hall');
  ok(vid >= 1, 'fez vidência');
});

// ── Hour of Promise ──
const HP = 'Hour of Promise';
prova(HP, 'busca até dois terrenos (quaisquer) para o campo virados; sem 3 Desertos, sem Zumbis', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, HP]] }); for (const n of ['Command Tower', 'Forest', GB]) e.por(0, n, { zona: 'grimorio' });
  const antes = new Set(e.campo); conjura(e, HP); const novos = e.campo.filter((id: number) => !antes.has(id)).map((id: number) => e.objs[id]);
  igual(novos.length, 2, 'dois terrenos a mais'); ok(novos.every((o: any) => o.virada && M.dadoDe(e, o).tipos.includes('Land')), 'terrenos, virados: ' + novos.map((o: any) => o.n)); igual(fichas(e).length, 0);
});
prova(HP, 'com três ou mais Desertos: cria duas fichas 2/2 pretas Zombie', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, HP]] }); for (const n of ['Desert of the Fervent', 'Desert of the Mindful']) e.por(0, n, { zona: 'grimorio' });
  e.por(0, 'Desert of the True'); conjura(e, HP, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && /^Desert of the (Fervent|Mindful)/.test(e.objs[o.id]?.n || '') && !e.campo.includes(o.id)));
  igual(noCampo(e, 0).filter((n: string) => /^Desert/.test(n)).length, 3, 'três Desertos');
  const f = fichas(e); igual(f.length, 2, 'dois Zumbis'); const d = M.dadoDe(e, f[0]);
  igual([d.pt, d.cores, d.tipos, d.sub], [[2, 2], 'B', ['Creature'], ['Zombie']]);
});

// ── Zirda, the Dawnwaker ──
const ZD = 'Zirda, the Dawnwaker';
prova(ZD, 'habilidades ativadas custam {2} a menos, nunca abaixo de 1 mana', () => {
  const e = cena({ campo: [[0, ZD], [0, 'Mind Stone']], mao: [A] });
  const ms = objN(e, 0, 'Mind Stone'), a = M.dadoDe(e, ms).atv.find((x: any) => x.custo.sacrificar || (x.custo.mana && x.custo.mana.g === 1));
  igual(M.custoAtv(e, ms, a).g, 1, '{1},{T},sacrifique: fica em 1');
  const ze = objN(e, 0, ZD), za = M.dadoDe(e, ze).atv[0]; igual(M.custoAtv(e, ze, za).g, 1, 'a própria {1}: fica em 1');
  const f = cena({ campo: [[0, ZD], [0, 'Mind Stone']], mao: [A] }); ok(f, 'controle');
});
prova(ZD, '{1},{T}: Target creature can\'t block this turn', () => {
  const e = cena({ campo: [[0, ZD], [0, 'Wastes'], [1, GB]], mao: [A] }); M.avancar(e); ativa(e, ZD);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === objN(e, 1, GB).id) : -1);
  ok(!M.podeBloquear(e, objN(e, 1, GB), objN(e, 0, ZD)), 'o urso não bloqueia'); ok(objN(e, 0, ZD).virada, 'Zirda virou');
});

// ── Coalition Relic ──
const CR = 'Coalition Relic';
prova(CR, '{T}: Add one mana of any color', () => {
  const e = cena({ campo: [[0, CR]], mao: [A] }); igual(cores(pacotes(e, objN(e, 0, CR))), 'WUBRG');
});
prova(CR, '{T}: marcador de carga; na 1ª fase principal tira todos e dá uma mana por marcador', () => {
  const e = cena({ campo: [[0, CR]], mao: [A] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === CR && !(M.dadoDe(e, e.objs[o.id]).atv[o.k ?? 0] || {}).deMana);
  resolveTudo(e); const r = objN(e, 0, CR); igual(r.marc.charge, 1, 'um marcador de carga'); ok(r.virada);
  r.marc.charge = 2;
  andaAte(e, 'limpeza'); for (let g = 0; g < 400 && !(e.turno.ativo === 0 && e.turno.passo === 'principal1' && !e.pilha.length && e.perg?.tipo === 'acao' && !(objN(e, 0, CR).marc.charge)); g++) { const p = e.perg; if (!p) { M.avancar(e); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  igual(objN(e, 0, CR).marc.charge || 0, 0, 'tirou os marcadores');
  const res = e.jogs[0].reserva || e.jogs[0].mana; const tot = Object.values(res || {}).reduce((s: number, v: any) => s + (typeof v === 'number' ? v : 0), 0);
  igual(tot, 2, 'duas manas na reserva: ' + JSON.stringify(res));
});

// ── Woodland Chasm ──
const WC = 'Woodland Chasm';
prova(WC, 'entra virado; {T}: {B} ou {G}; Snow Land — Swamp Forest', () => {
  const e = cena({ mao: [[0, WC], A] }); terreno(e, WC); const o = objN(e, 0, WC); ok(o.virada, 'entrou virado');
  o.virada = false; igual(cores(pacotes(e, o)), 'BG'); const d = M.dadoDe(e, o); igual([d.super, d.sub], [['Snow'], ['Swamp', 'Forest']]);
});

// ── Killian, Ink Duelist ──
const KI = 'Killian, Ink Duelist';
prova(KI, 'Lifelink e Menace', () => {
  const e = cena({ campo: [[0, KI]], mao: [A] }); const k = objN(e, 0, KI); ok(M.temKw(e, k, 'vinculoVida')); ok(M.temKw(e, k, 'ameaca'));
});

// ── Alisaie Leveilleur ──
const AL = 'Alisaie Leveilleur';
prova(AL, 'First strike', () => { const e = cena({ campo: [[0, AL]], mao: [A] }); ok(M.temKw(e, objN(e, 0, AL), 'primeiroAtaque')); });
prova(AL, 'Partner with: ao entrar, o jogador alvo pode pôr o Alphinaud Leveilleur do grimório na mão', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, AL]] }); e.por(0, 'Alphinaud Leveilleur', { zona: 'grimorio' });
  conjura(e, AL, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  ok(naZona(e, 0, 'mao').includes('Alphinaud Leveilleur'), 'Alphinaud na mão: ' + naZona(e, 0, 'mao'));
});

// ── Vizier of Tumbling Sands ──
const VZ = 'Vizier of Tumbling Sands';
prova(VZ, '{T}: Untap another target permanent', () => {
  const e = cena({ campo: [[0, VZ], [0, 'Sol Ring']], mao: [A] }); objN(e, 0, 'Sol Ring').virada = true; M.avancar(e); ativa(e, VZ);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === objN(e, 0, 'Sol Ring').id) : -1);
  ok(!objN(e, 0, 'Sol Ring').virada, 'Sol Ring desvirado'); ok(objN(e, 0, VZ).virada, 'o Vizier virou');
});
prova(VZ, 'Cycling {1}{U}: compra; ao ciclar, desvira o permanente alvo', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Sol Ring']], mao: [[0, VZ]] }); objN(e, 0, 'Sol Ring').virada = true;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === VZ && e.objs[o.id].zona === 'mao');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === objN(e, 0, 'Sol Ring').id) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(VZ), 'ciclou'); igual(naZona(e, 0, 'mao').length, 1, 'comprou uma'); ok(!objN(e, 0, 'Sol Ring').virada, 'Sol Ring desvirado');
});
void ate; void atacaCom; void fecha;
