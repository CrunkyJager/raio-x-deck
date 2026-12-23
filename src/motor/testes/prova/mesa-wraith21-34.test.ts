// src/motor/testes/prova/mesa-wraith21-34.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, objN, ativa, ate, atacaCom, fecha, andaAte, resolveTudo, naZona, terrenos } from './ajuda';
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// ── família "a vida que AQUELE jogador perdeu neste turno" (contagem turno/vidaPerdida com quem 'doEvento') ──
const LO = 'Lolth, Spider Queen';
const comEmblema = (atacantes: string[], vidaPerdidaAntes = 0) => {
  const e = cena({ campo: [[0, LO], ...atacantes.map(n => [0, n])] }); const l = objN(e, 0, LO); (l.marc as any).loyalty = 8;
  M.avancar(e); ativa(e, LO, 2); resolveTudo(e);
  if (vidaPerdidaAntes) M.perderVida(e, 1, vidaPerdidaAntes);
  ate(e, 'atacar'); for (const id of e.campo.filter((k: number) => atacantes.includes(e.objs[k].n))) atacaCom(e, e.objs[id], { jog: 1 });
  fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); resolveTudo(e); return e;
};
prova(LO, '−8: emblema — oponente que leva 2 de combate de uma criatura sua perde mais 6 (total 8 no turno)', () => {
  const e = comEmblema(['Grizzly Bears']); igual(e.jogs[1].vida, 40 - 8);
});
prova(LO, '−8: duas criaturas no mesmo dano de combate disparam uma vez só (total 8, não 14)', () => {
  const e = comEmblema(['Grizzly Bears', 'Hill Giant']); igual(e.jogs[1].vida, 40 - 8);
});
prova(LO, '−8: se ele já perdeu 8 ou mais neste turno, não perde nada a mais', () => {
  const e = comEmblema(['Grizzly Bears'], 7); igual(e.jogs[1].vida, 40 - 7 - 2);
});
prova('regra: vida perdida pelo jogador do evento (contagem quem doEvento)', 'controle: sem o −8 o urso tira só 2', () => {
  const e = cena({ campo: [[0, LO], [0, 'Grizzly Bears']] }); M.avancar(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); resolveTudo(e);
  igual(e.jogs[1].vida, 38);
});

// ── família "custa {N} a menos se mirar …" (est reduzCusto afeta 'este' com seAlvo: o desconto depende do alvo escolhido, 601.2f) ──
// o oponente conjura Lightning Bolt mirando `alvo`; devolve com a prioridade comigo e o Bolt na pilha (mesmo roteiro de mesa-wraith21-0)
const boltFoi = (x: any) => x.jogs[1].zonas.cemiterio.some((id: number) => x.objs[id].n === 'Lightning Bolt');
const boltDoOponente = (e: any, alvo: number) => {
  e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; e.perg && g < 30 && !(e.pilha.length && e.perg.j === 0) && !boltFoi(e); g++) {
    const p = e.perg; let k = -1;
    if (p.j === 1 && p.tipo === 'alvo') k = p.ops.findIndex((o: any) => o.o === alvo);
    else if (p.j === 1 && !e.pilha.length) k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
    if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(e, k >= 0 ? k : 0, (x: any) => (x.perg && x.perg.j === 0 && x.pilha.length > 0) || boltFoi(x));
  }
};
const NW = 'Not of This World';
const oferecida = (e: any) => !!e.perg && e.perg.j === 0 && e.pilha.length > 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === NW);
const comUrso = (marc: number, wastes = 0) => {
  const e = cena({ campo: [...terrenos(wastes, 0, 'Wastes'), [0, 'Grizzly Bears', { doente: true, obj: { marc: marc ? { '+1/+1': marc } : {} } }]], mao: [[0, NW]] });
  boltDoOponente(e, objN(e, 0, 'Grizzly Bears').id); return e;
};
const viradas = (e: any) => e.campo.filter((id: number) => e.objs[id].n === 'Wastes' && e.objs[id].virada).length;
const responder = (e: any) => {   // devolve quantos Wastes ficaram virados ao conjurar (o maior visto antes de o turno andar)
  let n = 0; const olha = (x: any) => { if (x.turno.ativo === 1) n = Math.max(n, viradas(x)); return false; };
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === NW), olha);
  resolveTudo(e, (p: any) => { olha(e); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Lightning Bolt') : -1; });
  return n;
};
prova(NW, 'Bolt mirando sua criatura de poder 7: sai por {0} (sem terreno nenhum) e anula o Bolt', () => {
  const e = comUrso(5); ok(oferecida(e), 'oferecida sem mana'); responder(e);
  igual(naZona(e, 1, 'cemiterio'), ['Lightning Bolt']); igual(naZona(e, 0, 'cemiterio'), [NW]); igual(objN(e, 0, 'Grizzly Bears').dano || 0, 0, 'o urso não levou dano');
});
prova(NW, 'controle: Bolt mirando criatura sua de poder 2 — sem desconto, sem terreno não dá para conjurar', () => {
  const e = comUrso(0); ok(!oferecida(e), 'não oferecida');
});
prova('regra: reduzCusto seAlvo (custa a menos conforme o alvo escolhido)', 'com 7 Wastes e alvo que mira poder 7, os 7 terrenos ficam desvirados', () => {
  const e = comUrso(5, 7); ok(oferecida(e)); igual(responder(e), 0, 'nada pago'); igual(naZona(e, 1, 'cemiterio'), ['Lightning Bolt']);
});
prova('regra: reduzCusto seAlvo (custa a menos conforme o alvo escolhido)', 'controle: com 7 Wastes e alvo de poder 2, paga os 7', () => {
  const e = comUrso(0, 7); ok(oferecida(e)); igual(responder(e), 7, 'pagou 7');
  igual(naZona(e, 1, 'cemiterio'), ['Lightning Bolt']); ok(e.campo.includes(objN(e, 0, 'Grizzly Bears').id), 'anulou: urso vivo');
});

// ── família "tipo e cor também fora do campo" (continuo com afeta zona lista sem o campo: tipo a mais e cores, 611.3a) ──
const EM = 'Encroaching Mycosynth', ML = 'Mycosynth Lattice';
const artefato = (e: any, o: any) => M.temTipo(e, o, 'Artifact');
prova(EM, 'criatura na mão, no cemitério e mágica de criatura na pilha são artefato; terreno na mão não', () => {
  const e = cena({ campo: [[0, EM], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Forest']] });
  const mao = (n: string) => e.por(0, n, { zona: 'mao' });
  ok(artefato(e, mao('Grizzly Bears')), 'na mão'); ok(!artefato(e, mao('Forest')), 'terreno não');
  ok(artefato(e, e.por(0, 'Hill Giant', { zona: 'cemiterio' })), 'no cemitério');
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Llanowar Elves'), (x: any) => x.pilha.length > 0);
  const p = e.pilha.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Llanowar Elves'); ok(p, 'na pilha'); ok(artefato(e, p), 'mágica na pilha é artefato');
});
prova(EM, 'controle: a carta do oponente fora do campo não vira artefato; no campo, a sua não-terreno vira', () => {
  const e = cena({ campo: [[0, EM], [0, 'Grizzly Bears'], [0, 'Forest']], mao: [[1, 'Hill Giant']] });
  ok(!artefato(e, e.por(1, 'Hill Giant', { zona: 'mao' })), 'do oponente'); ok(artefato(e, objN(e, 0, 'Grizzly Bears')), 'no campo');
  ok(!artefato(e, objN(e, 0, 'Forest')), 'terreno no campo não');
});
prova(ML, 'cartas fora do campo de qualquer jogador são incolores', () => {
  const e = cena({ campo: [[0, ML]], mao: [[0, 'Grizzly Bears'], [1, 'Lightning Bolt']] });
  igual([M.dadoDe(e, e.por(0, 'Grizzly Bears', { zona: 'mao' })).cores, M.dadoDe(e, e.por(1, 'Lightning Bolt', { zona: 'mao' })).cores], ['', '']);
});
prova('regra: controle tipo/cor fora do campo', 'sem Mycosynth/Lattice, o urso na mão é verde e não é artefato', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); const u = e.por(0, 'Grizzly Bears', { zona: 'mao' });
  ok(!artefato(e, u)); igual(M.dadoDe(e, u).cores, 'G');
});

// ── família "reescolher quem a criatura atacante ataca" (op mudarAtacado; 506.2, 508.1b) ──
const MS = 'Misleading Signpost';
// 3 jogadores: o Urso ataca J2 (1); na declaração de atacantes conjuro o Signpost ({2}{U}, lampejo) e escolho `para`
const comPlaca = (para: any) => {
  const e = cena({ jogs: 3, campo: [[0, 'Grizzly Bears'], [0, 'Island'], [0, 'Island'], [0, 'Island']], mao: [[0, MS]] }); const u = objN(e, 0, 'Grizzly Bears');
  let feito = false, mudou = false;
  for (let g = 0; g < 120 && e.turno.passo !== 'principal2' && !e.fim; g++) {
    if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; }
    const p = e.perg, achar = (f: (o: any) => boolean) => p.ops.findIndex(f);
    if (p.tipo === 'atacar') { const k = achar((o: any) => o.a === 'atacar' && o.id === u.id && o.jog === 1); M.responder(e, k >= 0 ? k : achar((o: any) => o.a === 'pronto')); continue; }
    if (p.j === 0 && p.tipo === 'acao' && !feito && e.turno.passo === 'atacantes') {
      const k = achar((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MS); if (k >= 0) { feito = true; M.responder(e, k); continue; }
    }
    if (p.tipo === 'alvo') { M.responder(e, achar((o: any) => o.o === u.id)); continue; }
    if (p.tipo === 'escolha' && p.ctx && p.ctx.o === 'mudarAtacado') { mudou = true; M.responder(e, achar((o: any) => (para.jog !== undefined ? o.jog === para.jog : o.o === para.o))); continue; }
    const k = p.tipo === 'acao' ? achar((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? achar((o: any) => o.a === 'pronto') : M.agenteBasico()(e, p); M.responder(e, k);
  }
  ok(feito && mudou, 'conjurei o Signpost na declaração de atacantes e escolhi'); return e;
};
prova(MS, 'ao entrar: o Urso que atacava J2 passa a atacar J3; o dano vai para J3', () => {
  const e = comPlaca({ jog: 2 }); igual([e.jogs[1].vida, e.jogs[2].vida], [40, 38]);
});
prova(MS, '"you may": deixando como está, o dano segue para J2', () => {
  const e = comPlaca({ jog: 1 }); igual([e.jogs[1].vida, e.jogs[2].vida], [38, 40]);
});
prova('regra: reescolher o atacado (mudarAtacado)', 'não pode atacar o próprio controlador: você não está entre as opções', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Grizzly Bears']] }); ok(!M.alvosAtaque(e, 0).some((x: any) => x.jog === 0));
});

// ── reprovadas nesta rodada (motivo em planejamento/provas-falhas.md) ──
reprovada("Tarrian's Journal", 'Tomb of Aclazotz: a criatura conjurada do cemitério assim entra com marcador de finalidade e é Vampiro',
  'falta prender a permissão à mágica conjurada por ela (o podeJogar do efeito temporário não marca a mágica; "conjurada do cemitério" pegaria as de outras fontes)', () => {});
reprovada('Tevesh Szat, Doom of Fools', '−10: ganha o controle de todos os comandantes e põe no campo os da zona de comando; +1 compra mais uma se era comandante',
  'falta "comandantes de todos os jogadores" (o filtro comandante lê só os seus) e pôr no campo da zona de comando de outro jogador sob seu controle', () => {});
reprovada('Sorin Markov', '−7: você controla o jogador alvo durante o próximo turno dele',
  'o motor não tem controle de turno (CR 720): quem responde as perguntas do jogador é sempre ele mesmo', () => {});
reprovada('Karn, Living Legacy', '−7: emblema "virar um artefato desvirado seu: 1 de dano em qualquer alvo"',
  'emblema só tem estática e gatilho; habilidade ativada de emblema (114.4) precisa entrar nas opções de prioridade sem objeto-fonte (mesma família de Ob Nixilis of the Black Oath)', () => {});
