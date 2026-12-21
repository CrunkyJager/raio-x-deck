// src/motor/testes/prova/mesa-wraith21-14.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, andaAte, ativa, mana } from './ajuda';
const LB = 'Lightning Bolt';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const bolt = (e: any) => { conj(e, LB); resolveTudo(e, ou(alvoJ(1), sim)); };

// ── família "copiar a próxima instantânea/feitiço deste turno" (gatilhoAtrasado ev conjura nesteTurno: dispara uma vez só, 603.7c) ──
prova('Ether', '{T}, exilar: adiciona {U}; a próxima instantânea ou feitiço que você conjurar neste turno é copiada (só a próxima)', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); const v = e.jogs[1].vida;
  mana(e, 'Ether'); ok(naZona(e, 0, 'exilio').includes('Ether'), 'Ether exilada');
  bolt(e); igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia');
  bolt(e); igual(v - e.jogs[1].vida, 9, 'a segunda não é copiada');
});
prova('Ether', 'regra: habilidade de mana com gatilho atrasado não usa a pilha (605.3b) e o gatilho acaba no fim do turno', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain']], mao: [[0, LB]] }); mana(e, 'Ether'); igual(e.pilha.length, 0, 'sem pilha');
  const t = e.turno.n; andaAte(e, 'final', sim); andaAte(e, 'principal1', sim); ok(e.turno.n > t, 'virou o turno'); ok(!(e.atras || []).length, 'o atrasado de conjura morreu com o turno');
});
prova('Chandra, the Firebrand', '−2: copia a próxima instantânea ou feitiço que você conjurar neste turno; a seguinte não', () => {
  const e = cena({ campo: [[0, 'Chandra, the Firebrand'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); const v = e.jogs[1].vida;
  leal(e, 'Chandra, the Firebrand', 3); ativa(e, 'Chandra, the Firebrand', 1); resolveTudo(e);
  bolt(e); igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia'); bolt(e); igual(v - e.jogs[1].vida, 9, 'só a próxima');
  const f = cena({ campo: [[0, 'Mountain']], mao: [[0, LB]] }); const w = f.jogs[1].vida; bolt(f); igual(w - f.jogs[1].vida, 3, 'controle: sem o −2, sem cópia');
});

// ── família "pular turno" (op pularTurno: o jogador deve N turnos; fx/turnos.ts M.proximoAtivo, 500.11/614.10) ──
const MG = 'Magosi, the Waterveil';
const proximos = (e: any, k: number) => { const r: number[] = []; for (let i = 0; i < k; i++) { const t = e.turno.n; andaAte(e, 'final', sim); while (e.turno.n === t) andaAte(e, 'manutencao', sim); r.push(e.turno.ativo); } return r; };
prova(MG, '{U},{T}: põe marcador eon e você pula o seu próximo turno; o seguinte acontece', () => {
  const e = cena({ campo: [[0, MG], [0, 'Island']] }); ativa(e, MG, 0); resolveTudo(e);
  igual((objN(e, 0, MG).marc as any).eon, 1, 'marcador eon'); igual(proximos(e, 3), [1, 1, 0], 'oponente, (meu pulado) oponente, eu');
  const f = cena({ campo: [[0, 'Island']] }); igual(proximos(f, 2), [1, 0], 'controle: sem Magosi, alterna');
});
prova(MG, '{T}, tirar marcador eon e voltar à mão do dono: você joga um turno extra depois deste', () => {
  const e = cena({ campo: [[0, MG]] }); (objN(e, 0, MG).marc as any).eon = 1; ativa(e, MG, 0); resolveTudo(e);
  igual(naZona(e, 0, 'mao'), [MG], 'voltou à mão'); igual(proximos(e, 2), [0, 1], 'turno extra meu, depois o oponente');
  const f = cena({ campo: [[0, MG]] }); M.avancar(f); ok(!(f.perg?.ops || []).some((o: any) => o.a === 'ativar'), 'controle: sem marcador eon (e sem {U}) não ativa');
});
prova('Chronatog Totem', 'regra: {0} só se for criatura e uma vez por turno: +3/+3 até o fim do turno e você pula o próximo turno', () => {
  const e = cena({ campo: [[0, 'Chronatog Totem'], [0, 'Island'], [0, 'Island']] }); M.avancar(e);
  igual(e.perg.ops.filter((o: any) => o.a === 'ativar').length, 1, 'artefato: só a de animar');
  ativa(e, 'Chronatog Totem', 0); resolveTudo(e); ativa(e, 'Chronatog Totem', 0); resolveTudo(e);
  const o = objN(e, 0, 'Chronatog Totem'); igual([M.poder(e, o), M.resistencia(e, o)], [4, 5], '1/2 +3/+3');
  M.avancar(e); igual(e.perg.ops.filter((x: any) => x.a === 'ativar' && e.objs[x.id].n === 'Chronatog Totem').length, 0, 'o {0} só uma vez por turno');
  igual(proximos(e, 2), [1, 1], 'meu próximo turno pulado');
});
prova('Stranglehold', 'turno extra de oponente é pulado; o seu não', () => {
  const e = cena({ campo: [[0, 'Stranglehold']] }); e.turnosExtra = [1]; igual(proximos(e, 2), [1, 0], 'o extra do oponente some');
  const f = cena({ campo: [[0, 'Stranglehold']] }); f.turnosExtra = [0]; igual(proximos(f, 2), [0, 1], 'o meu fica');
});

// ── família "emblema que dá habilidade ativada a permanentes" (efeitoTemporario emblema + est continuo habil) ──
const MU = 'Mu Yanling, Sky Dancer';
prova(MU, '−8: emblema "Islands que você controla têm {T}: compre um card"; as do oponente não', () => {
  const e = cena({ campo: [[0, MU], [0, 'Island'], [1, 'Island']] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  leal(e, MU, 8); ativa(e, MU, 2); resolveTudo(e); M.avancar(e);
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Island'); igual(ops.map((o: any) => e.objs[o.id].ctrl), [0], 'só a minha Island');
  const m = naZona(e, 0, 'mao').length; ativa(e, 'Island', 0); resolveTudo(e); igual(naZona(e, 0, 'mao').length, m + 1, 'comprou');
  const f = cena({ campo: [[0, 'Island']] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar'), 'controle: sem emblema, Island só dá mana');
});

// ── família "mana de gatilho só para ativar habilidades" (op mana com so {habilidade}: J.restrita soH, como The Enigma Jewel) ──
const BM = 'Boommobile';
const resolveVermelho = (e: any) => { for (let g = 0; g < 40 && e.pilha.length; g++) { if (!e.perg) M.avancar(e, (x: any) => !x.pilha.length); if (!e.perg) break;
  const k = e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.v === 'R'); M.responder(e, k, (x: any) => !x.pilha.length); } };
prova(BM, 'ao entrar: quatro manas de qualquer cor que só pagam habilidades ativadas (não conjuram)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, BM], [0, LB]] });
  conj(e, BM); resolveVermelho(e); ok(noCampo(e, 0).includes(BM), 'entrou');
  const r = (e.jogs[0] as any).restrita || []; igual(r.reduce((s: number, x: any) => s + Object.values(x.m).reduce((a: number, b: any) => a + b, 0), 0), 4, 'quatro restritas');
  ok(r.every((x: any) => x.soH), 'só para habilidades'); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar'), 'não paga o Bolt');
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BM), 'paga a habilidade do Boommobile');
});

// ── família "terreno vira cópia de criatura até o fim do turno" (copiarPermanente em este dura fimDoTurno + naoLendaria/maisTipos/maisSub) ──
const SL = 'Shore Leave Planet', SA = 'Serra Angel';
prova(SL, '{4}{U}: vira cópia de criatura sua até o fim do turno, não lendária e Robot artefato; depois volta a ser o terreno', () => {
  const e = cena({ campo: [[0, SL], [0, SA], ...Array(5).fill(0).map(() => [0, 'Island'])] }); M.avancar(e);
  ativa(e, SL, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SA) : sim(p));
  const o = e.objs[e.campo.find((id: number) => e.objs[id].n !== 'Island' && e.objs[id].id !== objN(e, 0, SA).id)!];
  igual([M.poder(e, o), M.resistencia(e, o), M.temTipo(e, o, 'Creature'), M.temTipo(e, o, 'Artifact'), M.temTipo(e, o, 'Land')], [4, 4, true, true, false], 'cópia do Anjo, artefato');
  const t = e.turno.n; andaAte(e, 'final', sim); while (e.turno.n === t) andaAte(e, 'manutencao', sim);
  ok(!M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'voltou a ser terreno');
});
