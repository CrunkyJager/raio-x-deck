// src/motor/testes/prova/mesa-farseer28.test.ts — FARSEER 28/12: faltas da fila-falta.txt consertadas no motor. Esperado: Oracle.
import { prova, cena as cenaBase, M, igual, ok, noCampo, objN, respE, resolveTudo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const custoDe = (e: any, n: string) => { const c = M.custoComImposto(e, e.objs[e.por(0, n, { zona: 'mao' }).id]); return [c.g || 0, (c.p || []).join(',')]; };

// ── Defiler of Vigor ──
const DV = 'Defiler of Vigor';
prova(DV, 'mágica verde de permanente: um {G} pode sair em 2 de vida; instantânea verde e permanente de outra cor ficam cheias', () => {
  const e = cena({ campo: [[0, DV]] });
  igual(custoDe(e, 'Grizzly Bears'), [1, 'G/P'], '{1}{G}: o G pode ser 2 de vida');
  igual(custoDe(e, 'Craterhoof Behemoth'), [5, 'G/P,G,G'], 'só um {G} por Defiler');
  igual(custoDe(e, 'Giant Growth'), [0, 'G'], 'instantânea não é mágica de permanente');
  igual(custoDe(e, 'Serra Angel'), [3, 'W,W'], 'não verde');
});
prova(DV, 'dois Defilers: dois {G}; o do oponente não vale para mim', () => {
  const e = cena({ campo: [[0, DV], [0, DV], [1, DV]] });
  igual(custoDe(e, 'Craterhoof Behemoth'), [5, 'G/P,G/P,G'], 'um por Defiler meu');
});
prova(DV, 'em jogo: com só uma Ilha conjura o Grizzly Bears pagando 2 de vida, e o gatilho dá +1/+1 nas minhas criaturas', () => {
  const e = cena({ campo: [[0, DV], [0, 'Island']], mao: [[0, 'Grizzly Bears']] });
  const v0 = e.jogs[0].vida; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'o urso entrou');
  igual(e.jogs[0].vida, v0 - 2, '2 de vida no lugar do {G}');
  igual((objN(e, 0, DV).marc as any)?.['+1/+1'], 1, '+1/+1 no Defiler');
});

// ── Y'shtola Rhul ── "At the beginning of your end step, exile target creature you control, then return it to the battlefield
// under its owner's control. Then if it's the first end step of the turn, there is an additional end step after this step."
// (faseExtra fase 'final' + condição primeiroFinal; etapa-extra.ts, depoisDoPasso em combate.ts)
const YR = "Y'shtola Rhul", GB = 'Grizzly Bears';
const finais = (comY: boolean) => {
  const e = cena({ campo: [[0, GB], ...(comY ? [[0, YR]] : [])] }); const ts0 = objN(e, 0, GB).ts;
  let n = 0, voltas = 0, ult = '';
  const olha = (x: any) => { const k = x.turno.passo === 'final' && x.turno.ativo === 0 ? 'final' : x.turno.passo; if (k === 'final' && ult !== 'final') n++; ult = k; return x.turno.ativo !== 0; };
  for (let g = 0; g < 600 && e.turno.ativo === 0 && !e.fim; g++) {
    if (!e.perg) { M.avancar(e, olha); continue; }
    const p = e.perg;
    const k = p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : 0;
    if (p.tipo === 'alvo') voltas++;
    M.responder(e, k, olha);
  }
  return { e, n, voltas, mudou: !!objN(e, 0, GB) && objN(e, 0, GB).ts !== ts0 };
};
prova(YR, 'duas etapas finais no turno: a Y\'shtola dispara nas duas (exila e devolve o urso) e não cria uma terceira', () => {
  const { n, voltas, mudou, e } = finais(true);
  igual(voltas, 2, 'dois gatilhos: um no início de cada etapa final (a 2ª não cria uma 3ª)'); ok(n >= 1); ok(mudou, 'o urso voltou como objeto novo');
  ok(noCampo(e, 0).includes(GB), 'o urso está no campo'); igual(e.turno.ativo, 1, 'o turno passou');
});
prova(YR, 'controle: sem a Y\'shtola, uma etapa final só', () => { igual(finais(false).n, 1); });

// ── Thrumming Stone ── "Spells you cast have ripple 4." (702.60a: ao conjurar, revela as 4 do topo, pode conjurar de graça as
// de mesmo nome; o resto vai ao fundo. As conjuradas assim também têm ripple: a corrente segue.) kw ripple; op ripple (fx/conjurar.ts)
const TS = 'Thrumming Stone';
const ondula = (comPedra: boolean, aceita = true) => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], ...(comPedra ? [[0, TS]] : [])], mao: [[0, GB]], grimorio: 0 });
  for (const n of ['Island', 'Island', 'Island', GB, 'Hill Giant', GB, 'Serra Angel']) e.por(0, n, { zona: 'grimorio' });   // o último é o topo
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB);
  resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === (aceita ? 'jogar' : 'nao')) : -1);
  return e;
};
prova(TS, 'conjura o Grizzly Bears: revela 4, conjura de graça os 2 Grizzly Bears revelados (que também têm ripple); o resto vai ao fundo', () => {
  const e = ondula(true), G = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n);
  igual(noCampo(e, 0).filter((n: string) => n === GB).length, 3, 'três ursos no campo');
  igual(G.length, 5, 'saíram só os 2 ursos do grimório'); ok(!G.includes(GB), 'nenhum urso sobrou');
  ok(G.includes('Serra Angel') && G.includes('Hill Giant'), 'as outras reveladas voltaram ao grimório (fundo; os ripples dos ursos também revelam)');
});
prova(TS, 'controle: recusar conjurar — só o urso da mão; as 4 reveladas vão ao fundo', () => {
  const e = ondula(true, false), G = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n);
  igual(noCampo(e, 0).filter((n: string) => n === GB).length, 1); igual(G.length, 7); ok(G.slice(-3).every((n: string) => n === 'Island'), 'Ilhas no topo');
});
prova(TS, 'controle: sem a Thrumming Stone não revela nada', () => {
  const e = ondula(false), G = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n);
  igual(noCampo(e, 0).filter((n: string) => n === GB).length, 1); igual(G[G.length - 1], 'Serra Angel', 'topo intacto');
});

// ── Gonti, Night Minister ── "Whenever a creature deals combat damage to one of your opponents, its controller looks at the top
// card of that player's library and exiles it face down. They may play that card for as long as it remains exiled. Mana of any
// type can be spent to cast that spell." (cavar decide 'controlador' + jogar quem 'controlador': quem controla a fonte do dano)
const GN = 'Gonti, Night Minister';
const golpe = (fctrl: number, jog: number) => {
  const e = cena({ jogs: 3, campo: [[0, GN], [fctrl, 'Hill Giant']] }); e.perg = null;
  for (const j of [0, 1, 2]) e.por(j, 'Sol Ring', { zona: 'grimorio' });
  const topo = e.jogs[jog].zonas.grimorio.at(-1), fonte = objN(e, fctrl, 'Hill Giant');
  M.evento(e, { ev: 'dano', fonte: fonte.id, fctrl, combate: true, q: 3, jog }); M.avancar(e); resolveTudo(e); return { e, x: e.objs[topo] };
};
prova(GN, '3 jogadores: a criatura do oponente fere o OUTRO oponente; o controlador dela olha, exila virado e pode jogar (eu não)', () => {
  const { e, x } = golpe(1, 2);
  igual([x.zona, !!x.faceBaixo, x.olham], ['exilio', true, [1]], 'exilada virada; só o controlador da criatura vê');
  igual([!!M.permJogar(e, 1, x), !!M.permJogar(e, 0, x), !!M.permJogar(e, 2, x)], [true, false, false], 'quem pode jogar');
});
prova(GN, 'minha criatura fere um oponente: eu olho e jogo; dano no dono do Gonti (não é oponente dele) não dispara', () => {
  const { e, x } = golpe(0, 1);
  igual([x.zona, x.olham, !!M.permJogar(e, 0, x), !!M.permJogar(e, 1, x)], ['exilio', [0], true, false]);
  const c = golpe(1, 0); igual(c.x.zona, 'grimorio', 'o Gonti não olha o dano em mim');
});
