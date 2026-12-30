// src/motor/testes/prova/mesa-reprova76.test.ts — EXARCH nuvem 30/12: ângulos que as provas dos conserta-dores não cobriam. Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, respE, resolveTudo, terrenos, conj, ativa, noCampo, andaAte, ate, atacaCom, fecha, podeConjurar } from './ajuda';

const GB = 'Grizzly Bears', HG = 'Hill Giant';
const viradasNaoFloresta = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.virada && M.temTipo(e, o, 'Land') && o.n !== 'Forest').length;
const conjSH = (e: any) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Shai-Hulud'); resolveTudo(e); };

// Shai-Hulud — "destroy all artifacts and enchantments. For each player who controlled a permanent destroyed this way, search your library for a basic land card or a Desert card. Put those cards onto the battlefield tapped" (VOCÊ busca, um por jogador afetado)
prova('Shai-Hulud', '3 jogadores, só os oponentes perdem permanente (um artefato do J1, um encantamento do J2): eu busco DOIS terrenos, mesmo sem perder nada', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(9, 0, 'Forest'), [1, 'Sol Ring'], [2, 'Rhystic Study']], mao: [[0, 'Shai-Hulud']] });
  conjSH(e);
  ok(!noCampo(e, 1).includes('Sol Ring') && !noCampo(e, 2).includes('Rhystic Study'), 'destruídos');
  igual(viradasNaoFloresta(e, 0), 2, 'dois terrenos para mim'); igual([viradasNaoFloresta(e, 1), viradasNaoFloresta(e, 2)], [0, 0], 'os oponentes não buscam nada');
});
prova('Shai-Hulud', 'encantamento conta como artefato: só um encantamento meu destruído = um terreno; terrenos entram virados', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(9, 0, 'Forest'), [0, 'Rhystic Study']], mao: [[0, 'Shai-Hulud']] });
  conjSH(e); igual(viradasNaoFloresta(e, 0), 1);
});

// Squall, SeeD Mercenary — "Whenever a creature you control attacks alone, it gains double strike"
prova('Squall, SeeD Mercenary', 'criatura do OPONENTE atacando sozinha não ganha golpe duplo (só "you control")', () => {
  const e = cena({ campo: [[1, 'Squall, SeeD Mercenary'], [0, HG]] }); const h = objN(e, 0, HG); h.doente = false;   // a Squall é do oponente; quem ataca sozinha sou eu
  ate(e, 'atacar'); atacaCom(e, h, { jog: 1 }); fecha(e, 'atacar'); resolveTudo(e);
  ok(!M.temKw(e, h, 'golpeDuplo'), 'sem golpe duplo');
});

// Maester Seymour — "Monstrosity X, where X is the number of counters among creatures you control."
prova('Maester Seymour', 'X = 0 (nenhum marcador): fica monstruosa e não ganha marcador; e uma segunda ativação nada faz mesmo com marcadores novos', () => {
  const e = cena({ campo: [[0, 'Maester Seymour'], [0, GB], ...terrenos(10, 0, 'Forest')] }); const s = objN(e, 0, 'Maester Seymour');
  M.avancar(e); ativa(e, 'Maester Seymour'); resolveTudo(e);
  igual((s.marc as any)['+1/+1'] || 0, 0, 'X = 0'); ok(s.monstro, 'monstruosa');
  (objN(e, 0, GB).marc as any) = { '+1/+1': 3 }; if (!e.perg) M.avancar(e); ativa(e, 'Maester Seymour'); resolveTudo(e);
  igual((s.marc as any)['+1/+1'] || 0, 0, 'já monstruosa: nenhum marcador novo');
});
prova('Maester Seymour', '3 jogadores: marcadores nas criaturas dos DOIS oponentes não entram na conta; só os da minha outra criatura', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Maester Seymour'], [0, GB], [1, GB], [2, GB], ...terrenos(10, 0, 'Forest')] });
  (objN(e, 0, GB).marc as any) = { '+1/+1': 1 }; (objN(e, 1, GB).marc as any) = { '+1/+1': 4 }; (objN(e, 2, GB).marc as any) = { shield: 6 };
  M.avancar(e); ativa(e, 'Maester Seymour'); resolveTudo(e); igual(((objN(e, 0, 'Maester Seymour').marc as any) || {})['+1/+1'], 1);
});

// Lux Artillery — "At the beginning of YOUR end step, if there are thirty or more counters ..."
prova('Lux Artillery', 'no final do turno do OPONENTE não dispara, nem com 30 marcadores meus', () => {
  const e = cena({ campo: [[0, 'Lux Artillery'], [0, GB, { virada: true }]] }); (objN(e, 0, GB).marc as any) = { '+1/+1': 30 };
  e.turno.ativo = 1; andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual([e.jogs[0].vida, e.jogs[1].vida], [40, 40]);
});

// Radagast of Rhosgobel — "The first creature spell you cast each turn costs {2} less and can be cast as though it had flash."
prova('Radagast of Rhosgobel', 'no turno do OPONENTE a primeira criatura que eu conjuro ainda tem lampejo', () => {
  const e = cena({ campo: [[0, 'Radagast of Rhosgobel']], mao: [[0, GB]] }); e.turno.ativo = 1; (e as any).perg = null;
  const o = e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((x: any) => x.n === GB); ok(M.lampejoDado(e, 0, o), 'lampejo no turno dele');
});

// White Lotus Tile — "enters tapped. {T}: Add X mana of any one color, X = greatest number of creatures you control with a creature type in common"
prova('White Lotus Tile', 'conjurada de verdade: entra virada (não paga nada no mesmo turno)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, GB], [0, GB], [0, GB]], mao: [[0, 'White Lotus Tile'], [0, 'Victory Chimes']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'White Lotus Tile'); resolveTudo(e);
  ok(objN(e, 0, 'White Lotus Tile').virada, 'entrou virada'); ok(!podeConjurar(e, 'Victory Chimes'), 'nem os 3 Ursos nem Wastes viradas: sem mana');
});
prova('White Lotus Tile', 'X = 0 sem criaturas: não é fonte de mana; tipos diferentes (Urso + Gigante) valem 1', () => {
  const e = cena({ campo: [[0, 'White Lotus Tile']], mao: [[0, 'Victory Chimes']] });
  ok(!podeConjurar(e, 'Victory Chimes'), 'sem criaturas: sem mana');
  const f = cena({ campo: [[0, 'White Lotus Tile'], [0, GB], [0, HG]], mao: [[0, 'Victory Chimes']] });
  ok(!podeConjurar(f, 'Victory Chimes'), 'Urso e Gigante não têm tipo em comum: X = 1, não paga {3}');
});

// Haunting Voyage — "Choose a creature type. Return up to two creature cards of that type from your graveyard ... foretold: all"
const tipo = (nome: string) => (p: any) => p.tipo === 'escolha' || p.tipo === 'tipoCriatura' ? Math.max(0, p.ops.findIndex((o: any) => o.v === nome)) : -1;
const viagem = (prevista: boolean, gy: [number, string][], escolhe: string) => {
  const e = cena({ campo: [...Array(7).fill(0).map(() => [0, 'Swamp'])], mao: [[0, 'Haunting Voyage'], ...gy.filter(g => g[0] === 0).map(([, n]) => [0, n])] });
  for (const id of [...e.jogs[0].zonas.mao]) if (e.objs[id].n !== 'Haunting Voyage') M.mover(e, id, 'cemiterio');
  gy.forEach(([j, n]) => { if (j === 1) e.por(1, n, { zona: 'cemiterio' }); });
  if (prevista) { const v = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === "Haunting Voyage")!]; M.mover(e, v.id, 'exilio'); Object.assign(v, { previsto: 1, faceBaixo: true, olham: [0] }); }
  (e as any).perg = null; conj(e, 'Haunting Voyage'); resolveTudo(e, tipo(escolhe)); return e;
};
const contaCampo = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;
prova('Haunting Voyage', 'prevista: só volta o tipo escolhido (Gigante fica) e só do MEU cemitério (Urso do oponente fica)', () => {
  const e = viagem(true, [[0, GB], [0, GB], [0, GB], [0, HG], [1, GB]], 'Bear');
  igual(contaCampo(e, 0, GB), 3, 'meus 3 Ursos'); igual(contaCampo(e, 0, HG), 0, 'Gigante não é do tipo'); igual(contaCampo(e, 1, GB) + contaCampo(e, 0, 'Grizzly Bears') - 3, 0, 'o Urso do oponente não voltou');
});
prova('Haunting Voyage', 'da mão com três Ursos no cemitério: no máximo dois, mesmo havendo mais do tipo', () => {
  const e = viagem(false, [[0, GB], [0, GB], [0, GB], [0, GB]], 'Bear'); igual(contaCampo(e, 0, GB), 2);
});
prova('Haunting Voyage', 'prevista com cemitério sem nenhuma criatura do tipo: não volta nada e não trava', () => {
  const e = viagem(true, [[0, HG], [1, GB]], 'Bear'); igual(contaCampo(e, 0, HG), 0);
});

// Reveillark — "When this creature leaves the battlefield, return up to two target creature cards with power 2 or less from your graveyard. Evoke {5}{W}"
const lark = (evoca: boolean, gy: [number, string][], terras = 6) => {
  const e = cena({ campo: [...Array(terras).fill(0).map(() => [0, 'Plains'])], mao: [[0, 'Reveillark'], ...gy.filter(g => g[0] === 0).map(([, n]) => [0, n])] });
  for (const id of [...e.jogs[0].zonas.mao]) if (e.objs[id].n !== 'Reveillark') M.mover(e, id, 'cemiterio');
  gy.forEach(([j, n]) => { if (j === 1) e.por(1, n, { zona: 'cemiterio' }); });
  (e as any).perg = null; conj(e, 'Reveillark');
  if (e.perg && e.perg.tipo === 'opcao') M.responder(e, e.perg.ops.findIndex((o: any) => evoca ? o.v && o.v.alt !== undefined : !(o.v && o.v.alt !== undefined)));
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && o.o !== undefined) : -1);
  return e;
};
prova('Reveillark', 'evoke: criatura de poder 3 (Hill Giant) e a do cemitério do oponente não voltam; só poder ≤ 2 do meu', () => {
  const e = lark(true, [[0, HG], [0, GB], [1, GB]]);
  ok(!noCampo(e, 0).includes('Reveillark'), 'sacrificada'); igual(contaCampo(e, 0, GB), 1, 'meu Urso volta'); igual(contaCampo(e, 0, HG), 0, 'Gigante (poder 3) fica'); igual(contaCampo(e, 1, GB) + contaCampo(e, 0, GB) - 1, 0, 'o do oponente fica');
});
prova('Reveillark', 'com 5 terrenos só a conjuração normal é possível (evoke custa {5}{W} = 6) e ela não é sacrificada', () => {
  const e = cena({ campo: [...Array(5).fill(0).map(() => [0, 'Plains'])], mao: [[0, 'Reveillark']] }); (e as any).perg = null; ok(podeConjurar(e, 'Reveillark'));
  conj(e, 'Reveillark'); ok(!e.perg || e.perg.tipo !== 'opcao' || !e.perg.ops.some((o: any) => o.v && o.v.alt !== undefined), 'evoke não oferecido');
  resolveTudo(e); ok(noCampo(e, 0).includes('Reveillark'), 'ficou');
});
prova('Reveillark', 'conjurada normal e depois destruída: o gatilho de sair também devolve (não é só do evoke)', () => {
  const e = lark(false, [[0, GB]]); ok(noCampo(e, 0).includes('Reveillark'), 'no campo');
  M.mover(e, objN(e, 0, 'Reveillark').id, 'cemiterio'); (e as any).perg = null; M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && o.o !== undefined) : -1);
  igual(contaCampo(e, 0, GB), 1, 'Urso voltou');
});
