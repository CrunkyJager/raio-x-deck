// src/motor/testes/prova/mesa-wraith21-38.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, objN, resolveTudo, respE, naZona, andaAte, ativa } from './ajuda';

// ── família "Will of the council" (votar com vence 'mais': só o mais votado vale; votoEm: voto num objeto, sem mirar) ──
const CJ = "Council's Judgment", CP = 'Coercive Portal';
const votaEm = (e: any, nomes: string[]) => (p: any) => p.tipo !== 'voto' || !nomes[p.j] ? -1 : p.ops.findIndex((o: any) => e.objs[o.id].n === nomes[p.j]);
const julga = (jogs: number, campo: any[], nomes: string[]) => {
  const e = cena({ jogs, campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], ...campo], mao: [[0, CJ]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CJ); resolveTudo(e, votaEm(e, nomes)); return e;
};
prova(CJ, '3 jogadores: 2 votos no Hill Giant, 1 no Urso — exila só o Giant (não mira: nem pergunta alvo)', () => {
  const e = julga(3, [[1, 'Hill Giant'], [2, 'Grizzly Bears'], [0, 'Llanowar Elves']], ['Hill Giant', 'Grizzly Bears', 'Hill Giant']);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant')); ok(e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'Urso fica');
});
prova(CJ, 'empate 1 a 1 a 1: exila as três mais votadas; terreno e permanente sua não entram no voto', () => {
  const e = julga(3, [[1, 'Hill Giant'], [2, 'Grizzly Bears'], [1, 'Llanowar Elves'], [0, 'Wall of Omens']], ['Hill Giant', 'Grizzly Bears', 'Llanowar Elves']);
  igual([...naZona(e, 1, 'exilio'), ...naZona(e, 2, 'exilio')].sort(), ['Grizzly Bears', 'Hill Giant', 'Llanowar Elves']);
  ok(e.campo.some((id: number) => e.objs[id].n === 'Wall of Omens'), 'a sua fica');
});
prova(CJ, 'IA: cada um vota no que vale mais e não é dele', () => {
  const e = julga(2, [[1, 'Hill Giant'], [1, 'Llanowar Elves']], []);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'));
});
const portal = (resp: (p: any) => number) => {
  const e = cena({ campo: [[0, CP], [1, 'Hill Giant'], [0, 'Forest']], passo: 'desvirar' }); const n0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'compra', resp); igual(e.turno.ativo, 0); return { e, comprou: e.jogs[0].zonas.mao.length - n0 };
};
prova(CP, 'empate (1 a 1): homenagem — compra 1, nada é destruído', () => {
  const { e, comprou } = portal((p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.nome === (p.j === 0 ? 'carnificina' : 'homenagem')) : -1);
  igual(comprou, 1, 'comprou 1 (homenagem)'); ok(e.campo.some((id: number) => e.objs[id].n === 'Hill Giant')); ok(e.campo.some((id: number) => e.objs[id].n === CP));
});
prova(CP, 'carnificina com mais votos: sacrifica o Portal e destrói toda permanente não terreno', () => {
  const { e, comprou } = portal((p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.nome === 'carnificina') : -1);
  igual(comprou, 0, 'não compra'); ok(!e.campo.some((id: number) => e.objs[id].n === 'Hill Giant' || e.objs[id].n === CP)); ok(e.campo.some((id: number) => e.objs[id].n === 'Forest'));
});
prova('regra: votar sem vence (Council\'s dilemma) continua valendo cada voto', 'controle: Tivit ainda passa pelo ok do op', () => {
  ok(M.fxSuportado([{ op: 'votar', votos: ['a', 'b'], modos: [[{ op: 'comprar', quem: 'voce', qtd: 1 }], [{ op: 'comprar', quem: 'voce', qtd: 1 }]] }], { topo: false }));
  ok(!M.fxSuportado([{ op: 'votar', votos: ['a', 'b'], empate: 0, modos: [[{ op: 'comprar', quem: 'voce', qtd: 1 }], [{ op: 'comprar', quem: 'voce', qtd: 1 }]] }], { topo: false }), 'empate sem vence: inválido');
});

// ── família gatilho de estado (603.8: "when … has no ice counters on it" — dispara pela condição, por qualquer meio, uma vez) ──
const DD = 'Dark Depths';
const fundo = (gelo: number) => {
  const e = cena({ campo: [[0, DD], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']] }); objN(e, 0, DD).marc.ice = gelo; return e;
};
const temMarit = (e: any) => e.campo.some((id: number) => e.objs[id].n === 'Marit Lage' && e.objs[id].ctrl === 0);
prova(DD, 'a habilidade {3} tira o último marcador: sacrifica e cria Marit Lage 20/20 voando indestrutível', () => {
  const e = fundo(1); M.avancar(e); ativa(e, DD); resolveTudo(e);
  ok(!e.campo.some((id: number) => e.objs[id].n === DD), 'sacrificada'); ok(temMarit(e), 'Marit Lage');
  const m = e.objs[e.campo.find((id: number) => e.objs[id].n === 'Marit Lage')!]; igual([M.poder(e, m), M.temKw(e, m, 'voar'), M.temKw(e, m, 'indestrutivel')], [20, true, true]);
});
prova(DD, 'sem marcador por outro meio (não pela habilidade): o gatilho de estado dispara igual, uma vez só', () => {
  const e = fundo(0); M.avancar(e);
  igual(e.pilha.filter((id: number) => e.objs[id].hab && e.objs[id].hab.fonte === objN(e, 0, DD).id).length, 1, 'um gatilho na pilha');
  resolveTudo(e); ok(temMarit(e)); ok(naZona(e, 0, 'cemiterio').includes(DD));
});
prova('regra: controle Dark Depths com gelo', 'com 2 marcadores, tirar um não sacrifica nem cria nada', () => {
  const e = fundo(2); M.avancar(e); ativa(e, DD); resolveTudo(e);
  ok(e.campo.some((id: number) => e.objs[id].n === DD)); ok(!temMarit(e)); igual(objN(e, 0, DD).marc.ice, 1);
});

// ── família escolhas de cada jogador juntas (escolherObjeto acumula dentro do repetirCada; o efeito seguinte pega todas, 101.4) ──
const DP = 'Druid of Purification';
const druida = (resp: (p: any, e: any) => number) => {
  const e = cena({ jogs: 3, campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Sol Ring'], [1, 'Mind Stone'], [2, 'Arcane Signet'], [1, 'Grizzly Bears']], mao: [[0, DP]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DP); resolveTudo(e, (p: any) => resp(p, e)); return e;
};
const vivo = (e: any, n: string) => e.campo.some((id: number) => e.objs[id].n === n);
prova(DP, 'cada jogador escolhe um artefato que você não controla; os escolhidos são destruídos juntos no fim (Sol Ring seu fica)', () => {
  let vistos = 0;
  const e = druida((p: any, e: any) => {
    if (p.tipo === 'escolha') { vistos++; ok(!p.ops.some((o: any) => e.objs[o.id].n === 'Sol Ring'), 'o seu não é opção');
      ok(vivo(e, 'Mind Stone') && vivo(e, 'Arcane Signet'), 'nada destruído antes de todos escolherem');
      return p.ops.findIndex((o: any) => e.objs[o.id].n === (p.j === 1 ? 'Arcane Signet' : 'Mind Stone')); }
    return p.tipo === 'talvez' ? 0 : -1;
  });
  ok(vistos === 3, 'três escolheram: ' + vistos); ok(!vivo(e, 'Mind Stone') && !vivo(e, 'Arcane Signet')); ok(vivo(e, 'Sol Ring'));
});
prova(DP, 'pode não escolher: se ninguém escolhe, nada é destruído', () => {
  const e = druida((p: any) => p.tipo === 'talvez' ? 1 : -1); ok(vivo(e, 'Mind Stone') && vivo(e, 'Arcane Signet'));
});
prova('regra: controle Zenos (escolherObjeto sem acumula)', 'escolher sozinho continua só do controlador e fica na fonte', () => {
  ok(!M.fxSuportado([{ op: 'escolherObjeto', quem: 'cadaAtual', f: { tipo: ['Creature'], zona: 'campo' } }], { topo: false }), 'cadaAtual sem acumula: inválido');
  ok(M.fxSuportado([{ op: 'escolherObjeto', f: { tipo: ['Creature'], zona: 'campo' } }], { topo: false }));
});

// ── família revelar de uma de duas zonas (Eladamri: "from your hand or the top of your library" = modal; revelar não-criatura não faz nada) ──
const EK = 'Eladamri, Korvecdal';
const eladamri = (mao: string[], topo: string, modo: number) => {
  const e = cena({ campo: [[0, EK], [0, 'Forest'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']], mao: mao.map(n => [0, n]) });
  e.campo.forEach((id: number) => { e.objs[id].doente = false; });
  const g = e.jogs[0].zonas.grimorio, t = e.por(0, topo, { zona: 'grimorio' }); g.splice(g.indexOf(t.id), 1); g.push(t.id);
  M.avancar(e); ativa(e, EK);
  resolveTudo(e, (p: any) => p.tipo === 'modo' || (p.ops[0] && p.ops[0].a === 'modo') ? modo : -1); return e;
};
prova(EK, 'controle: sem duas outras criaturas desviradas não ativa', () => {
  const e = cena({ campo: [[0, EK], [0, 'Forest'], [0, 'Grizzly Bears']] }); e.campo.forEach((id: number) => { e.objs[id].doente = false; }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === EK));
});
prova(EK, 'da mão: põe a criatura revelada no campo', () => {
  const e = eladamri(['Hill Giant'], 'Island', 0); ok(e.campo.some((id: number) => e.objs[id].n === 'Hill Giant'));
});
prova(EK, 'do topo: criatura vai ao campo; terreno no topo fica lá', () => {
  const e = eladamri([], 'Hill Giant', 1); ok(e.campo.some((id: number) => e.objs[id].n === 'Hill Giant'), 'Giant do topo');
  const f = eladamri([], 'Island', 1), g = f.jogs[0].zonas.grimorio;
  igual(f.objs[g[g.length - 1]].n, 'Island', 'Island fica no topo'); ok(!f.campo.some((id: number) => f.objs[id].n === 'Island'));
});

// ── reprovadas nesta rodada (sem tempo seguro na máquina de 60 min; motivo em provas-falhas.md) ──
reprovada('Doc Aurlock, Grizzled Genius', 'tramar da mão custa {2} a menos', 'falta redução no custo de tramar (M.tramaDe paga o custo cheio; a reduzCusto só vê mágica na pilha)', () => {});
reprovada('Dragonfire Blade', 'equipar custa {1} a menos por cor da criatura alvo', 'falta redução de custo de ativação que lê o alvo escolhido (601.2f depois de 601.2c)', () => {});
reprovada("Dragonhawk, Fate's Tempest", 'na sua próxima etapa final, 2 de dano a cada oponente por carta que ainda estiver no exílio', 'falta gatilho atrasado que guarda as cartas exiladas pelo cavar (mem.lembradas do atrasado só pega fichas/alvos)', () => {});
