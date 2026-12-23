// src/motor/testes/prova/mesa-reprova49.test.ts — EXARCH nuvem 23/12: ângulos que as provas dos conserta-dores não cobriam. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, respE, alvoObj, resolveTudo, terrenos, opsDe } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ctxDe = (e: any, o: any) => ({ voce: o.ctrl, este: o.id, alvos: [], ilegal: {}, lki: {} });
const semPergunta = () => ({ a: 'nao' });

// Summon: Yojimbo — "creatures can't attack you unless their controller pays {2}": com 3 jogadores só vale contra quem criou o efeito
// e não vale contra um planeswalker dele (508.1d: o imposto é de atacar "você").
const SY = 'Summon: Yojimbo';
prova(SY, 'II com 3 jogadores: o imposto é só para atacar o controlador da Saga (outro jogador e planeswalker dele ficam livres)', () => {
  const e = cena({ campo: [[0, SY], [0, 'Ajani Goldmane']], jogs: 3 }); e.perg = null; const Y = objN(e, 0, SY);
  const urso = e.por(1, 'Grizzly Bears'), ajani = objN(e, 0, 'Ajani Goldmane');
  for (const f of M.dadoDe(e, Y).gat.find((g: any) => g.n === 2).fx) M.executar(e, f, ctxDe(e, Y), semPergunta);
  igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 0 }), { g: 2, p: [] }, 'atacar o dono da Saga: {2}');
  igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 2 }), { g: 0, p: [] }, 'atacar o terceiro jogador: livre');
  igual(M.custoCombate(e, 'ataqueCusta', urso, { o: ajani.id, ts: ajani.ts } as any), { g: 0, p: [] }, 'atacar o planeswalker: livre');
  igual(M.custoCombate(e, 'ataqueCusta', e.por(0, 'Grizzly Bears'), { jog: 1 }), { g: 0, p: [] }, 'as criaturas do dono não pagam para atacar outro');
});

// Suppression Ray — "Tap all creatures target player controls": com 3 jogadores só o alvo vira; as do terceiro e as minhas não.
const SR = 'Suppression Ray';
prova(SR, '3 jogadores: vira só as criaturas do jogador alvo (as do outro oponente e as minhas ficam); com {E}{E} atordoa 2 delas', () => {
  const e = cena({ jogs: 3, campo: [...Array(5).fill(0).map(() => [0, 'Plains']), [0, 'Serra Angel'], [1, 'Hill Giant'], [1, 'Grizzly Bears'], [2, 'Llanowar Elves']], mao: [[0, SR]] });
  e.jogs[0].marc = { energy: 2 }; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SR && !o.face);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  resolveTudo(e, (p: any) => p.ctx?.op === 'pagarX' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  const vir = (j: number, n: string) => objN(e, j, n).virada, st = (j: number, n: string) => objN(e, j, n).marc.stun || 0;
  igual([vir(1, 'Hill Giant'), vir(1, 'Grizzly Bears'), vir(2, 'Llanowar Elves'), vir(0, 'Serra Angel')], [true, true, false, false]);
  igual([st(1, 'Hill Giant') + st(1, 'Grizzly Bears'), st(2, 'Llanowar Elves'), st(0, 'Serra Angel'), e.jogs[0].marc.energy || 0], [2, 0, 0, 0]);
});

// Trial — "all creatures blocking or blocked by target creature": mirando um BLOQUEADOR volta o atacante bloqueado por ele (do oponente,
// para a mão do dono dele); outro bloqueador do mesmo atacante não é "bloqueado por" nem "bloqueando" o alvo e fica.
const TR = 'Trial';
prova(TR, 'mira o bloqueador Grizzly Bears: só o atacante que ele bloqueia (Hill Giant) volta à mão do dono; o outro bloqueador e o alvo ficam', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']], mao: [[0, TR]] });
  const hg = objN(e, 1, 'Hill Giant'), gb = objN(e, 0, 'Grizzly Bears'), le = objN(e, 0, 'Llanowar Elves');
  e.turno.combate = { atk: [{ id: hg.id, ts: hg.ts, alvo: { jog: 0 }, def: 0, bloq: [{ id: gb.id, ts: gb.ts }, { id: le.id, ts: le.ts }], bloqueado: true }] } as any;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TR && (!o.face || o.face === 'esq'));
  alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  igual(e.jogs[1].zonas.mao.map((id: number) => e.objs[id].n), ['Hill Giant'], 'o Giant vai para a mão do dono (oponente)');
  igual([gb.zona, le.zona, e.jogs[0].zonas.mao.length], ['campo', 'campo', 0]);
});

// Inquisitive Glimmer — "Unlock costs YOU pay cost {1} less": a Glimmer do oponente não ajuda.
prova('Inquisitive Glimmer', 'a Glimmer do oponente não reduz o meu destrancar: 6 Planícies não bastam', () => {
  const e = cena({ campo: [[1, 'Inquisitive Glimmer'], ...terrenos(6, 0, 'Plains')] as [number, string][], mao: [[0, "Dollmaker's Shop"]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "Dollmaker's Shop" && o.face === 'esq'); resolveTudo(e);
  if (!e.perg) M.avancar(e); ok(opsDe(e, 'destrancar').length === 0, 'não destranca');
});
prova('Inquisitive Glimmer', 'limite: com 5 Planícies (Shop {1} + Gallery {5} = 6) não destranca', () => {
  const e = cena({ campo: [[0, 'Inquisitive Glimmer'], ...terrenos(5, 0, 'Plains')] as [number, string][], mao: [[0, "Dollmaker's Shop"]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "Dollmaker's Shop" && o.face === 'esq'); resolveTudo(e);
  if (!e.perg) M.avancar(e); ok(opsDe(e, 'destrancar').length === 0, 'não destranca');
});

// Scroll Rack — "put that many cards from the top of your library into your hand": com menos cartas no grimório que exiladas, vem só o que há
// (121.5: ninguém perde por isso) e as exiladas voltam ao topo do mesmo jeito.
prova('Scroll Rack', 'grimório com 1 carta e 2 exiladas: a única do grimório vai à mão (mão 2) e as 2 exiladas voltam ao topo (grimório 2), sem perder o jogo', () => {
  const e = cena({ campo: [[0, 'Scroll Rack'], [0, 'Island']], mao: [[0, 'Hill Giant'], [0, 'Grizzly Bears'], [0, 'Forest']] });
  M.avancar(e); const J = e.jogs[0]; J.zonas.grimorio = J.zonas.grimorio.slice(-1); const unica = J.zonas.grimorio[0]; const pegos: string[] = [];
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Scroll Rack');
  resolveTudo(e, (p: any) => {
    if (p.ctx?.op === 'trocarMaoTopo') { const alvos = ['Hill Giant', 'Grizzly Bears'], k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === alvos[pegos.length]);
      if (k >= 0) { pegos.push(e.objs[p.ops[k].id].n); return k; } return p.ops.findIndex((o: any) => o.a === 'nenhum'); }
    if (p.ctx?.op === 'reordenarTopo') return 0;
    return -1;
  });
  ok(J.zonas.mao.includes(unica), 'a única do grimório está na mão'); igual([J.zonas.mao.length, J.zonas.grimorio.length, J.zonas.exilio.length, !!J.saiu], [2, 2, 0, false]);
});
