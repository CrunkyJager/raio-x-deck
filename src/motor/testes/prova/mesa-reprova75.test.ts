// src/motor/testes/prova/mesa-reprova75.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das cartas consertadas
// (wraith30-3, wraith23-12/13/15/16). O esperado vem do texto Oracle, nunca do que o motor devolve.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const HG = 'Hill Giant', GB = 'Grizzly Bears', BO = 'Lightning Bolt', MT = 'Mountain';
const T = (n: number, t: string, j = 0): any[] => Array.from({ length: n }, () => [j, t]);
const vida = (e: any, j: number) => e.jogs[j].vida;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const presa = (e: any, n: string, c: string) => { const o = objN(e, 0, c); e.por(0, n, { obj: { anexo: { id: o.id, ts: o.ts } } }); e.vCamada = (e.vCamada || 0) + 1; e.pend = []; };

// ── Fiendlash / Blazing Sunsteel / Pain for All: 3 jogadores, alvo que não é o primeiro oponente, dano maior que a resistência ──
prova('Fiendlash', '3 jogadores: o gatilho da criatura morta mira o jogador 2 (não só o 1): ele perde 5, o jogador 1 nada', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Fiendlash'], [0, HG], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Fiendlash', HG);
  joga(e, BO, ou(alvoN(e, HG), alvoJ(2))); ok(!noCampo(e, 0).includes(HG), 'morreu'); igual([vida(e, 1), vida(e, 2)], [40, 35]);
});
prova('Blazing Sunsteel', 'dano é o levado, não o letal: Urso 2/2 equipado leva 3 do Bolt e causa 3 (não 2) ao jogador 2, num jogo de 3', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Blazing Sunsteel'], [0, GB], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Blazing Sunsteel', GB);
  igual(M.poder(e, objN(e, 0, GB)), 4, '2 + 1 por oponente (2 oponentes)');
  joga(e, BO, ou(alvoN(e, GB), alvoJ(2))); ok(!noCampo(e, 0).includes(GB), 'morreu'); igual([vida(e, 1), vida(e, 2)], [40, 37]);
});
prova('Pain for All', 'dano maior que a resistência: Urso 2/2 encantado leva 3 do Bolt e causa 3 ao oponente', () => {
  const e = cena({ campo: [[0, GB], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Pain for All', GB);
  joga(e, BO, alvoN(e, GB)); ok(!noCampo(e, 0).includes(GB), 'morreu'); igual(vida(e, 1), 37);
});

// ── Lurking Predators: 3 jogadores, o terceiro conjura ──
prova('Lurking Predators', '3 jogadores: mágica do jogador 2 também dispara; a criatura do topo entra e o topo muda', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Lurking Predators']] }); const t = e.por(0, HG, { zona: 'grimorio' }).id;
  e.por(2, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 3; i++) e.por(2, 'Island'); e.turno.ativo = 2; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 2 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'jogador 2 conjurou'); M.avancar(e); resolveTudo(e);
  igual(e.objs[t].zona, 'campo', 'Gigante entrou'); igual(e.objs[t].ctrl, 0, 'sob meu controle');
});

// ── Thundermane Dragon: o ímpeto serve de verdade (ataca no mesmo turno) ──
prova('Thundermane Dragon', 'criatura conjurada do topo ataca no mesmo turno (ímpeto); a da mão ficaria doente', () => {
  const e = cena({ campo: [[0, 'Thundermane Dragon'], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']] }); e.por(0, 'Colossal Dreadmaw', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Colossal Dreadmaw'); resolveTudo(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Colossal Dreadmaw'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual(vida(e, 1), 34, 'Dreadmaw 6/6 atacou e acertou');
});

// ── World at War: o par extra vale só neste turno (no turno seguinte, um combate só) ──
prova('World at War', 'conjurada na 2ª principal: no turno do oponente que segue há um combate só', () => {
  const e = cena({ campo: [...terrenos(5)], mao: [[0, 'World at War']] }); const porTurno: number[] = [0, 0, 0], ev0 = M.evento;
  M.avancar(e); M.evento = (x: any, v: any) => { if (v.ev === 'fase' && v.passo === 'inicioCombate') porTurno[x.turno.ativo]++; return ev0(x, v); };
  try { andaAte(e, 'principal2'); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'World at War'); resolveTudo(e);
    for (let g = 0; g < 600 && !(e.turno.ativo === 1 && e.turno.passo === 'final'); g++) { if (!e.perg) M.avancar(e, (x: any) => x.turno.ativo === 1 && x.turno.passo === 'final'); else M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, e.perg), (x: any) => x.turno.ativo === 1 && x.turno.passo === 'final'); }
  } finally { M.evento = ev0; }
  igual(porTurno[0], 2, 'meu turno: dois combates'); igual(porTurno[1], 1, 'turno do oponente: um');
});

// ── Zirda: equipar é habilidade ativada (desconto), mínimo {1}, só de quem controla Zirda ──
prova('Zirda, the Dawnwaker', 'Equipar {2}{R} custa {R}: uma Montanha basta; a Zirda do oponente não dá desconto a mim', () => {
  const e = cena({ campo: [[0, 'Zirda, the Dawnwaker'], [0, 'Fiendlash'], [0, GB], ...T(1, MT)], mao: [A] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Fiendlash'), 'equipar oferecido com 1 terreno');
  const f = cena({ campo: [[1, 'Zirda, the Dawnwaker'], [0, 'Fiendlash'], [0, GB], ...T(1, MT)], mao: [A] }); M.avancar(f);
  ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Fiendlash'), 'sem desconto: não oferecido');
});

// ── Cut Your Losses: 3 jogadores, a cópia escolhe outro alvo; X=0 mói uma vez só ──
prova('Cut Your Losses', '3 jogadores: sacrifica o Urso (poder 2), a cópia mira o jogador 2 e a original o 1: cada um mói metade', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(6, 0, 'Island'), [0, GB]], mao: [[0, 'Cut Your Losses']] }); const g1 = e.jogs[1].zonas.grimorio.length, g2 = e.jogs[2].zonas.grimorio.length;
  let n = 0; if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Cut Your Losses');
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : p.tipo === 'alvo' ? ((alvoQ: number) => p.ops.findIndex((o: any) => o.jog === alvoQ))(n++ === 0 ? 1 : 2) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso sacrificado');
  igual([e.jogs[1].zonas.grimorio.length, e.jogs[2].zonas.grimorio.length], [g1 - Math.floor(g1 / 2), g2 - Math.floor(g2 / 2)], 'cada um perdeu metade, arredondada para baixo');
});

// ── Bloomvine Regent: Omen sem Floresta no grimório; a Omen não ganha os 3 de vida do Dragão ──
prova('Bloomvine Regent // Claim Territory', 'grimório sem Floresta: nada a buscar, a carta é embaralhada mesmo assim e não se ganha vida', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest')], mao: [[0, 'Bloomvine Regent'], A] }); const v0 = vida(e, 0);
  for (const id of [...e.jogs[0].zonas.grimorio]) if (e.objs[id].n === 'Forest') M.mover(e, id, 'exilio');
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Bloomvine Regent' && o.face === 0); resolveTudo(e);
  ok(naZona(e, 0, 'grimorio').includes('Bloomvine Regent'), 'embaralhada'); igual(noCampo(e, 0).filter((n: string) => n === 'Forest').length, 3, 'nenhuma Floresta nova'); igual(vida(e, 0), v0, 'sem vida');
});
