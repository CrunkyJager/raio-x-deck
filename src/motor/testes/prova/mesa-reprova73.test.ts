// src/motor/testes/prova/mesa-reprova73.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das cartas consertadas
// (wraith23-7, wraith23-8). O esperado vem do texto Oracle, nunca do que o motor devolve.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const comX = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x) : -1;
const pega = (e: any, n: string) => (p: any) => (p.ops || []).findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const vida = (e: any, j: number) => e.jogs[j].vida;
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', OR = 'Ornithopter';
const tesouros = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && o.n === 'Treasure');

// ── Hell to Pay: "Create a tapped Treasure for each 1 excess damage dealt to a permanent this way" ──
prova('Hell to Pay', 'X=0: nenhum dano, o Urso fica e nenhum Tesouro', () => {
  const e = cena({ campo: [...terrenos(1, 0, 'Mountain'), [1, GB]], mao: [[0, 'Hell to Pay']] });
  conjura(e, 'Hell to Pay', ou(comX(0), alvoN(e, GB, 1))); ok(noCampo(e, 1).includes(GB), 'Urso fica'); igual(objN(e, 1, GB).dano || 0, 0); igual(tesouros(e).length, 0);
});
prova('Hell to Pay', '3 jogadores: X=4 na criatura do 3º jogador (Urso 2/2): 2 Tesouros viram para MIM, não para o dono do Urso', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(5, 0, 'Mountain'), [2, GB]], mao: [[0, 'Hell to Pay']] });
  conjura(e, 'Hell to Pay', ou(comX(4), alvoN(e, GB, 2))); ok(naZona(e, 2, 'cemiterio').includes(GB)); igual(tesouros(e, 0).length, 2, 'meus'); igual(tesouros(e, 2).length, 0, 'dele');
});

// ── Fecund Greenshell: "Whenever Fecund Greenshell or another creature YOU control with toughness greater than its power enters" ──
const FG = 'Fecund Greenshell';
prova(FG, 'criatura do OPONENTE com resistência > poder (Sylvan Caryatid 0/3) entrando não dispara: o topo fica no grimório', () => {
  const e = cena({ campo: [[0, FG], ...terrenos(3, 1, 'Forest')], mao: [[1, 'Sylvan Caryatid']] }); const t = e.por(0, 'Forest', { zona: 'grimorio' });
  e.turno.ativo = 1; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sylvan Caryatid'); resolveTudo(e);
  ok(noCampo(e, 1).includes('Sylvan Caryatid'), 'o Caryatid entrou'); igual(e.objs[t.id].zona, 'grimorio', 'meu topo intocado');
});
prova(FG, 'o próprio Greenshell (4/6) entrando dispara: Floresta do topo entra virada', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, FG]] }); const t = e.por(0, 'Forest', { zona: 'grimorio' });
  conjura(e, FG, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(e.objs[t.id].zona, 'campo', 'Floresta entrou'); ok(e.objs[t.id].virada, 'virada');
});

// ── Magewright's Stone: "target creature that has an activated ability with {T} in its cost" — de qualquer controlador ──
const MW = "Magewright's Stone";
prova(MW, 'a criatura do oponente com {T} (Prodigal Pyromancer virado) é alvo legal e desvira', () => {
  const e = cena({ campo: [[0, MW], [0, 'Wastes'], [1, 'Prodigal Pyromancer', { virada: true }]] }); M.avancar(e); ativa(e, MW);
  resolveTudo(e, alvoN(e, 'Prodigal Pyromancer')); ok(!objN(e, 1, 'Prodigal Pyromancer').virada, 'desvirou');
});
prova(MW, 'só com criatura sem habilidade de {T} (Urso virado) a Pedra não oferece ativação', () => {
  const e = cena({ campo: [[0, MW], [0, 'Wastes'], [0, GB, { virada: true }]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === MW), 'sem alvo legal');
});

// ── Sovereign Okinec Ahau: "Each creature YOU control with power greater than its base power" ──
const SO = 'Sovereign Okinec Ahau';
prova(SO, 'criatura do oponente com marcadores não ganha nada; criatura minha com poder reduzido (abaixo da base) também não', () => {
  const e = cena({ campo: [[0, SO], [1, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, HG, { obj: { marc: { '-1/-1': 1 } } }]] }); const s = objN(e, 0, SO); s.doente = false;
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); resolveTudo(e);
  igual((objN(e, 1, GB).marc as any)['+1/+1'], 2, 'Urso do oponente igual'); igual((objN(e, 0, HG).marc as any)['+1/+1'] || 0, 0, 'Giant sem ganho');
});
prova(SO, 'só ao atacar: sem atacar, o Urso com marcadores não ganha nada no meu turno', () => {
  const e = cena({ campo: [[0, SO], [0, GB, { obj: { marc: { '+1/+1': 2 } } }]] }); andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual((objN(e, 0, GB).marc as any)['+1/+1'], 2);
});

// ── Silver-Fur Master: a redução tira só o genérico do ninjutsu, e só o MEU ──
const SF = 'Silver-Fur Master', ND = 'Ninja of the Deep Hours';
const ofereceNinjutsu = (campo: any[]) => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...campo], mao: [[0, ND], [0, OR]] }); M.avancar(e); e.perg = null; M.avancar(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let viu = false;
  for (let g = 0; g < 30 && e.perg && !viu && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id].n === ND)) viu = true; else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar'))); }
  return viu;
};
prova(SF, 'a redução é só do genérico: com Pântano no lugar da Ilha ({U} do Ninjutsu {1}{U}) não paga', () => { ok(!ofereceNinjutsu([[0, SF], [0, 'Swamp']]), 'sem {U} não'); });
prova(SF, 'Mestre do OPONENTE não reduz o meu ninjutsu: com uma Ilha só, não paga {1}{U}', () => { ok(!ofereceNinjutsu([[1, SF], [0, 'Island']]), 'não'); });

// ── Lost Monarch of Ifnir: "a player" = qualquer jogador; bloqueado/sem dano não conta ──
const LM = 'Lost Monarch of Ifnir';
prova(LM, '3 jogadores: o Zumbi fere o 3º jogador (não o 2º): mói 3 e devolve o Hill Giant', () => {
  const e = cena({ jogs: 3, campo: [[0, LM, { obj: { doente: false } }]], mao: [[0, OR]] }); for (const n of ['Forest', 'Island', HG]) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, LM), { jog: 2 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : pega(e, HG)(p)); if (!e.perg) M.avancar(e); resolveTudo(e, pega(e, HG));
  igual(vida(e, 2), 36); ok(['Forest', 'Island'].every(n => naZona(e, 0, 'cemiterio').includes(n)), 'mói'); ok(naZona(e, 0, 'mao').includes(HG), 'Giant volta');
});
prova(LM, 'o Zumbi nem ataca: nada de dano de combate, nada moído', () => {
  const e = cena({ campo: [[0, LM, { obj: { doente: false } }]], mao: [[0, OR]] }); for (const n of ['Forest', 'Island']) e.por(0, n, { zona: 'grimorio' });
  andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); if (!e.perg) M.avancar(e); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio'), []);
});

// ── Repercussion: 3 jogadores — só o controlador do ferido leva ──
prova('Repercussion', '3 jogadores: Raio no Hill Giant do 3º jogador: só ele leva 3; o 2º jogador e eu não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Repercussion'], [0, 'Mountain'], [2, HG]], mao: [[0, LB]] });
  conjura(e, LB, alvoN(e, HG, 2)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 40, 37]);
});

// ── Moldering Gym // Weight Room: manifest dread com um card só no grimório ──
prova('Moldering Gym', 'Weight Room com só 1 card no grimório: manifesta esse card (5/5 com três +1/+1), sem erro', () => {
  const e = cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, 'Moldering Gym']] });
  while (e.jogs[0].zonas.grimorio.length) M.mover(e, e.jogs[0].zonas.grimorio[0], 'exilio'); e.por(0, HG, { zona: 'grimorio' }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Moldering Gym' && o.face === 0); resolveTudo(e);
  const m = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === HG); ok(m && m.viradaComo === 'manifestar', 'manifestou'); igual([M.poder(e, m), M.resistencia(e, m)], [5, 5]);
});

// ── Rags // Riches: com 3 jogadores de verdade, cada oponente entrega a SUA ──
prova('Rags', '3 jogadores: Riches — cada oponente escolhe uma criatura DELE e as duas passam a ser minhas (a outra de cada um fica)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(7, 0, 'Island'), [1, HG], [1, GB], [2, 'Serra Angel'], [2, 'Llanowar Elves'], [0, OR], [0, 'Rags', { zona: 'cemiterio' }]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Rags' && o.face !== 'esq'); resolveTudo(e);
  const dono = (n: string) => e.campo.filter((id: number) => e.objs[id].n === n).map((id: number) => e.objs[id].ctrl);
  const meus = e.campo.filter((id: number) => e.objs[id].ctrl === 0 && [HG, GB, 'Serra Angel', 'Llanowar Elves'].includes(e.objs[id].n)).length;
  igual(meus, 2, 'uma de cada oponente'); igual(e.campo.filter((id: number) => e.objs[id].ctrl === 1 && [HG, GB].includes(e.objs[id].n)).length, 1, 'o 2º jogador ficou com uma');
  igual(e.campo.filter((id: number) => e.objs[id].ctrl === 2 && ['Serra Angel', 'Llanowar Elves'].includes(e.objs[id].n)).length, 1, 'o 3º ficou com uma'); igual(dono(OR), [0]);
});
prova('Rags', 'oponente sem criatura nenhuma: Riches não falha e ganho a do outro', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(7, 0, 'Island'), [2, GB], [0, 'Rags', { zona: 'cemiterio' }]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Rags' && o.face !== 'esq'); resolveTudo(e); igual(objN(e, 0, GB)?.ctrl, 0);
});

// ── Failure // Comply: 3 jogadores — o nome vale para TODOS os oponentes ──
prova('Failure', 'Comply com 3 jogadores: nomeio Lightning Bolt; nenhum dos dois oponentes conjura; eu sim', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Plains'], [0, 'Failure', { zona: 'cemiterio' }]], mao: [[1, LB], [2, LB], [0, LB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Failure' && o.face !== 'esq');
  resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ctx?.o === 'nome' ? p.ops.findIndex((o: any) => o.v === LB) : -1);
  const da = (j: number) => e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === LB)!];
  ok(M.naoConjura(e, 1, da(1)), 'oponente 1 não'); ok(M.naoConjura(e, 2, da(2)), 'oponente 2 não'); ok(!M.naoConjura(e, 0, da(0)), 'eu posso');
});

// ── The Endstone: oponente nunca muda; vida abaixo da metade sobe ──
prova('The Endstone', 'com 3 jogadores: no meu final só a MINHA vida vira 20 (5 → 20); as dos oponentes ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, 'The Endstone']] }); e.jogs[0].vida = 5; e.jogs[1].vida = 33; e.jogs[2].vida = 7; andaAte(e, 'limpeza');
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [20, 33, 7]);
});
