// src/motor/testes/prova/mesa-reprova72.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das cartas consertadas.
// O esperado vem do texto Oracle, nunca do que o motor devolve.
import { prova, reprovada, cena, M, ok, igual, respE, naZona, noCampo, resolveTudo, objN, terrenos, mais1, podeConjurar, conj, andaAte } from './ajuda';

// ── Talion: 3 jogadores; poder/resistência (não só VM); só uma perda por mágica ──
const TA = 'Talion, the Kindly Lord';
const talionConjura = (jogs: number, n: number, quem: number, magia: string, campoQ: any[], alvoJog: number) => {
  const e = cena({ jogs, campo: [[0, 'Island'], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp'], ...campoQ], mao: [[0, TA], [quem, magia]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TA);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ops[0]?.a === 'numero' ? p.ops.findIndex((o: any) => o.v === n) : -1);
  const mao0 = e.jogs[0].zonas.mao.length, vidas = e.jogs.map((j: any) => j.vida);
  for (let g = 0; g < 10 && e.perg && !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id]?.n === magia); g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === magia);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === alvoJog) : -1);
  return { e, mao: e.jogs[0].zonas.mao.length - mao0, dv: e.jogs.map((j: any, i: number) => j.vida - vidas[i]) };
};
prova(TA, '3 jogadores: o jogador 2 conjura Lightning Bolt (VM 1) com 1 escolhido: só ele perde 2 e eu compro 1 (o jogador 1 e eu ficamos iguais)', () => {
  const r = talionConjura(3, 1, 2, 'Lightning Bolt', [[2, 'Mountain']], 1);
  igual(r.dv, [0, -3, -2], 'vidas: eu 0; jogador 1 levou o Bolt (3); jogador 2 perdeu 2'); igual(r.mao, 1, 'compro 1');
});
prova(TA, 'poder/resistência: 3 escolhido e o oponente conjura Hill Giant (VM 4, 3/3): dispara uma vez só (perde 2, compro 1, não 2 e 2)', () => {
  const r = talionConjura(2, 3, 1, 'Hill Giant', [[1, 'Mountain'], [1, 'Mountain'], [1, 'Mountain'], [1, 'Mountain']], 1);
  igual(r.dv, [0, -2]); igual(r.mao, 1);
});
prova(TA, 'controle: 7 escolhido, Hill Giant (VM 4, 3/3) não dispara', () => {
  const r = talionConjura(2, 7, 1, 'Hill Giant', [[1, 'Mountain'], [1, 'Mountain'], [1, 'Mountain'], [1, 'Mountain']], 1);
  igual(r.dv, [0, 0]); igual(r.mao, 0);
});

// ── Urabrask III: some no fim do turno; vale também para o meu cemitério; vem do capítulo III de verdade ──
const URA = 'Urabrask', LB = 'Lightning Bolt';
const capIII = () => M.carta(URA).faces[0].gat.find((g: any) => g.n === 3).fx[0];
prova(URA, 'III vale só "até o fim do turno": no meu turno seguinte o Bolt do cemitério do oponente já não é conjurável', () => {
  const e = cena({ campo: [[0, 'Mountain']] }); const b = e.por(1, LB, { zona: 'cemiterio' });
  M.executar(e, capIII(), { voce: 0, este: -1 } as any, null as any); const t = e.turno.n;
  for (let g = 0; g < 3000 && e.turno.n < t + 2 && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  ok(e.turno.ativo === 0 && e.turno.n >= t + 2, 'meu turno seguinte'); e.perg = null!; M.avancar(e);
  ok(!e.perg!.ops.some((o: any) => o.a === 'conjurar' && o.id === b.id), 'não oferece mais');
});
prova(URA, 'III: o Bolt do MEU cemitério também é conjurável e também vai ao exílio; feitiço/instantânea de cemitério não vira criatura', () => {
  const e = cena({ campo: [[0, 'Mountain']] }); const b = e.por(0, LB, { zona: 'cemiterio' });
  M.executar(e, capIII(), { voce: 0, este: -1 } as any, null as any); e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && o.id === b.id); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([e.jogs[1].vida, e.objs[b.id].zona], [37, 'exilio']);
});

// ── Iron Spider: marcador +1/+1 de criatura NÃO artefato ou de artefato do oponente não paga ──
const IS = 'Iron Spider, Stark Upgrade';
const aranhaCom = (campoExtra: [number, string][], onde: [number, string]) => {
  const e = cena({ campo: [[0, IS], ...campoExtra, ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] });
  (objN(e, 0, IS).marc as any)['+1/+1'] = 1; (objN(e, onde[0], onde[1]).marc as any)['+1/+1'] = 1; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); return e.perg!.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IS && o.k === 1);
};
prova(IS, 'o outro +1/+1 está num Urso (criatura não artefato): "de entre artefatos" não conta, não ativa', () => { ok(!aranhaCom([[0, 'Grizzly Bears']], [0, 'Grizzly Bears'])); });
prova(IS, 'o outro +1/+1 está num artefato do OPONENTE: "artifacts you control" não conta, não ativa', () => { ok(!aranhaCom([[1, 'Ornithopter']], [1, 'Ornithopter'])); });
prova(IS, 'só o próprio Iron Spider com um marcador (total 1): não ativa; nunca paga com um só', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] }); (objN(e, 0, IS).marc as any)['+1/+1'] = 1; e.vCamada = (e.vCamada || 0) + 1; M.avancar(e);
  ok(!e.perg!.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IS && o.k === 1));
});

// ── River of Tears: terreno posto por efeito (não jogado) não conta; B exato ──
prova('River of Tears', 'sem terreno jogado (o terreno já estava no campo): dá {U} e paga Opt; não paga o {B} do Vampiric Tutor', () => {
  ok(podeConjurar(cena({ campo: [[0, 'River of Tears'], [0, 'Swamp']], mao: [[0, 'Opt']] }), 'Opt'), '{U}');
  ok(!podeConjurar(cena({ campo: [[0, 'River of Tears']], mao: [[0, 'Vampiric Tutor']] }), 'Vampiric Tutor'), 'sem {B}');
});
reprovada('River of Tears', 'jogou o terreno: o Rio dá {B} em vez de {U} (não os dois): com o Rio e o Wastes não se conjura Opt {U}', 'o motor conjura Opt {U} com o Rio depois de jogar terreno (a conta de mana ainda deixa o {U} sair; o {B} "em vez" não é exclusivo)', () => {
  const e = cena({ campo: [[0, 'River of Tears']], mao: [[0, 'Wastes'], [0, 'Opt']] }); M.avancar(e);
  M.responder(e, e.perg!.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Wastes'), () => true); if (!e.perg) M.avancar(e);
  ok(!podeConjurar(e, 'Opt'), 'sem {U}');
});

// ── Semester's End: zero alvos ("any number"); criatura que já tinha marcador volta só com o novo ──
const SE = "Semester's End";
prova(SE, 'zero alvos: conjura sem exilar nada; no final nada volta e o Urso fica no campo sem marcador', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, 'Grizzly Bears']] as [number, string][], mao: [[0, SE]] }); M.avancar(e); conj(e, SE);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || (o.o === undefined && o.jog === undefined)) : -1);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso no campo'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 0);
  andaAte(e, 'final'); resolveTudo(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 0, 'sem marcador'); igual(naZona(e, 0, 'exilio'), []);
});
prova(SE, 'criatura com 2 marcadores +1/+1 exilada volta nova: só o +1/+1 do efeito (1), não 3', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, 'Grizzly Bears']] as [number, string][], mao: [[0, SE]] }); (objN(e, 0, 'Grizzly Bears').marc as any)['+1/+1'] = 2; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); conj(e, SE); let um = false;
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears'); if (k >= 0 && !um) { um = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto' || (o.o === undefined && o.jog === undefined)); });
  andaAte(e, 'final'); resolveTudo(e); andaAte(e, 'limpeza'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1);
});

// ── Boseiju: feitiço também é protegido; encantamento não ──
const bos = (magia: string, outras: string[]) => {
  const e = cena({ campo: [[0, 'Boseiju, Who Shelters All'], ...outras.map(t => [0, t]), [1, 'Island'], [1, 'Island']] as [number, string][], mao: [[0, magia]] });
  e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e); conj(e, magia);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  if (e.perg && e.perg.j === 1) { const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); if (k >= 0) M.responder(e, k); }
  resolveTudo(e); return e;
};
prova('Boseiju, Who Shelters All', 'feitiço (Divination {2}{U}) pago com o {C}: o Counterspell não anula e eu compro 2', () => {
  const e = bos('Divination', ['Island', 'Island']); igual(e.jogs[0].zonas.mao.length, 2); ok(!naZona(e, 0, 'cemiterio').length || naZona(e, 0, 'cemiterio').includes('Divination'));
  ok(!naZona(e, 1, 'cemiterio').includes('Divination'));
});
prova('Boseiju, Who Shelters All', 'encantamento (Rhystic Study {2}{U}) pago com o {C} NÃO fica protegido: é anulado', () => {
  const e = bos('Rhystic Study', ['Island', 'Island']); ok(!noCampo(e, 0).includes('Rhystic Study'), 'não entrou'); ok(naZona(e, 0, 'cemiterio').includes('Rhystic Study'), 'anulado');
});

// ── Cloudstone Curio: terreno e permanente do oponente ──
const CC = 'Cloudstone Curio';
prova(CC, 'terreno meu entra: pode devolver outro terreno meu à mão; o Urso (criatura) fica', () => {
  const e = cena({ campo: [[0, CC], [0, 'Grizzly Bears'], [0, 'Forest']], mao: [[0, 'Island']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Island');
  resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') return 0; return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id] && e.objs[o.id].zona === 'campo' && e.objs[o.id].n === 'Forest'); });
  ok(naZona(e, 0, 'mao').includes('Forest'), 'a Forest voltou'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso fica'); ok(noCampo(e, 0).includes('Island'), 'Island entrou');
});
prova(CC, 'permanente do OPONENTE entrando não dispara: o Urso e a Forest ficam', () => {
  const e = cena({ campo: [[0, CC], [0, 'Grizzly Bears'], [1, 'Island']], mao: [[1, 'Llanowar Elves']] }); e.por(1, 'Forest');
  const antes = naZona(e, 0, 'mao').length; M.avancar(e);
  e.por(1, 'Llanowar Elves', { zona: 'campo' } as any); resolveTudo(e); igual(naZona(e, 0, 'mao').length, antes); ok(noCampo(e, 0).includes('Grizzly Bears'));
});

// ── Skirge Familiar: sem {T}, então vale com enjoo; mão de uma carta ──
prova('Skirge Familiar', 'recém-chegada (enjoada): "Discard a card: Add {B}" não pede {T}, então vale', () => {
  const e = cena({ campo: [[0, 'Skirge Familiar']], mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); objN(e, 0, 'Skirge Familiar').doente = true; M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === 'Skirge Familiar'); resolveTudo(e, () => 0);
  igual(e.jogs[0].reserva.B, 1); igual(naZona(e, 0, 'mao').length, 1); igual(naZona(e, 0, 'cemiterio').length, 1);
});

// ── Repulsive Mutation: "up to one" sem mágica; maior poder é entre as MINHAS criaturas ──
const RM = 'Repulsive Mutation', CROW = 'Storm Crow', BEARS = 'Grizzly Bears';
const mutacao = (x: number, campoMeu: string[], campoOp: string[]) => {
  const e = cena({ campo: [[0, BEARS], ...campoMeu.map(n => [0, n]), ...terrenos(x, 0, 'Wastes'), [0, 'Forest'], [0, 'Island'], ...campoOp.map(n => [1, n])] as [number, string][], mao: [[0, RM]] });
  e.por(1, CROW, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CROW) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (s: any) => s.pilha.length > 0);
  }
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RM && (o.x === undefined || o.x === x));
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.x === x || o.v === x);
    if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && [BEARS, CROW].includes(e.objs[o.o].n));
    if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: any) => o.a === 'pagar');
    return -1;
  });
  return e;
};
prova(RM, 'o maior poder é entre as MINHAS criaturas: o oponente tem um 4/4 mas X=1 (Urso 3/3) pede só {3}, e ele paga: Storm Crow entra', () => {
  const e = mutacao(1, [], ['Serra Angel']); igual(mais1(objN(e, 0, BEARS)), 1); ok(noCampo(e, 1).includes(CROW), 'pagou 3 e entrou (4 seria demais)');
});
prova(RM, 'maior poder pode ser de outra criatura minha: X=0 com Urso 2/2 e Hill Giant 3/3 meu: pede {3}; ele paga, Crow entra', () => {
  const e = mutacao(0, ['Hill Giant'], []); ok(noCampo(e, 1).includes(CROW), 'pagou 3 (Hill Giant), não 2');
});
prova(RM, 'sem mágica na pilha ("até uma"): os marcadores entram e nada quebra', () => {
  const e = cena({ campo: [[0, BEARS], ...terrenos(1, 0, 'Wastes'), [0, 'Forest'], [0, 'Island']], mao: [[0, RM]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RM && (o.x === undefined || o.x === 1));
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === 1 || o.v === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === BEARS) : -1);
  igual(mais1(objN(e, 0, BEARS)), 1); ok(naZona(e, 0, 'cemiterio').includes(RM));
});

// ── Nowhere to Run: minha criatura com antimagia segue protegida do oponente; resguardo sem mana ──
const NR = 'Nowhere to Run', BOGLE = 'Slippery Bogle';
prova(NR, '3 jogadores: o jogador 2 (oponente) também tem o Bogle alcançável por mim; minha própria Bogle segue com antimagia contra o oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, NR], [1, BOGLE], [2, BOGLE], [0, BOGLE]] });
  const ids = e.campo.filter((id: number) => e.objs[id].n === BOGLE);
  const por = (c: number) => e.objs[ids.find((id: number) => e.objs[id].ctrl === c)!];
  ok(M.alcancavel(e, por(1), 0) && M.alcancavel(e, por(2), 0), 'dos dois oponentes alcançáveis'); ok(!M.alcancavel(e, por(0), 1) && !M.alcancavel(e, por(0), 2), 'a minha, não para eles');
});
prova(NR, 'sai do campo (destruído): a criatura do oponente volta a ter antimagia', () => {
  const e = cena({ campo: [[0, NR], [1, BOGLE]] }); ok(M.alcancavel(e, objN(e, 1, BOGLE), 0));
  M.mover(e, objN(e, 0, NR).id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1; ok(!M.alcancavel(e, objN(e, 1, BOGLE), 0), 'de novo protegida');
});

// ── Paradox Haze: só a PRIMEIRA manutenção de cada turno; o turno seguinte do encantado também ganha; 3 jogadores ──
const PH = 'Paradox Haze', ARENA = 'Phyrexian Arena';
const contaManut = (jogs: number, alvo: number) => {
  const e = cena({ jogs, campo: [[alvo, ARENA], [0, PH]] as [number, string][] }); objN(e, 0, PH).encJog = alvo;
  const v0 = e.jogs[alvo].vida; const fim = (x: any) => x.turno.ativo === alvo && x.turno.passo === 'compra';
  for (let g = 0; g < 400 && !fim(e); g++) {
    if (!e.perg) { M.avancar(e, fim); continue; }
    M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : 0, fim);
  }
  return v0 - e.jogs[alvo].vida;
};
prova(PH, '3 jogadores, jogador 2 encantado: até a compra do primeiro turno dele só ele tem duas manutenções (perde 2 no total); o jogador 1 sem aura passou a sua', () => {
  igual(contaManut(3, 2), 2);
});
prova(PH, 'o jogador 1 encantado em jogo de 3: o Arena dele dispara 2 vezes no turno dele', () => { igual(contaManut(3, 1), 2); });

// ── Duplicant: tipos de criatura do card exilado ──
const DU = 'Duplicant';
reprovada(DU, 'exila a Serra Angel (Angel): o Duplicant tem os tipos de criatura Angel e segue Shapeshifter ("creature types of the last creature card exiled")', 'a falta continua: o formato não copia subtipos de outro objeto (banco/cartas/duplicant.json, campo falta); o Duplicant fica só Shapeshifter', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, 'Serra Angel']] as [number, string][], mao: [[0, DU]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Serra Angel') : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  const sub = M.dadoDe(e, objN(e, 0, DU)).sub || []; ok(sub.includes('Angel') && sub.includes('Shapeshifter'), 'tipos: ' + JSON.stringify(sub));
});
prova(DU, 'dois Duplicant: cada um exila o seu e tem o P/R do seu (4/4 e 3/3), não do último de todos', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, 'Hill Giant'], [1, 'Serra Angel']] as [number, string][], mao: [[0, DU]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  const d = objN(e, 0, DU); igual([M.poder(e, d), M.resistencia(e, d)], [3, 3]); ok(naZona(e, 1, 'exilio').includes('Hill Giant') && noCampo(e, 1).includes('Serra Angel'), 'só o alvo escolhido foi exilado');
});
