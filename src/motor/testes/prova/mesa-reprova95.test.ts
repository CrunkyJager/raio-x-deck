// src/motor/testes/prova/mesa-reprova95.test.ts — EXARCH nuvem 30/12: provas de novo das consertadas (Xantcha, The Master, Biomancer's Familiar,
// Orzhov Advokist, Grand Master of Flowers, Raven Clan War-Axe). Esperado: Oracle; ângulos que faltavam nos casos do conserto.
import { prova, reprovada, cena, M, ok, igual, objN, resolveTudo, ativa, alvoObj, mais1, conj, andaAte, naZona, noCampo, terrenos } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const pronto = (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto');

// ───────── The Master, Multiplied: "Triggered abilities you control can't cause you to sacrifice or exile creature tokens you control."
// Gatilho de verdade: Fiend Hunter ("When enters, you may exile another target creature").
const TM = 'The Master, Multiplied', FH = 'Fiend Hunter';
const fichaDe = (e: any, j: number) => M.criarFichas(e, j, { tipos: ['Creature'], sub: ['Soldier'], cores: 'W', pt: [1, 1] }, 1)[0];
/** o jogador j conjura Fiend Hunter mirando a ficha (ou o Urso carta, quando alvoFicha=false) do jogador alvoCtrl; devolve o estado e o objeto alvo */
const caçador = (j: number, comMaster: boolean, alvoCtrl: number, alvoFicha: boolean) => {
  const e = cena({ jogs: 2, campo: [...(comMaster ? [[0, TM]] : []), ...terrenos(3, j, 'Plains'), ...(alvoFicha ? [] : [[alvoCtrl, GB]])], mao: [[j, FH]] });
  const alvo = alvoFicha ? fichaDe(e, alvoCtrl) : objN(e, alvoCtrl, GB); e.turno.ativo = j; e.perg = null!;
  M.avancar(e); conj(e, FH);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === alvo.id) : -1);
  return { e, alvo };
};
prova(TM, 'regra de verdade: meu Fiend Hunter (gatilho meu) NÃO exila a minha ficha de criatura — ela fica no campo', () => {
  const { alvo } = caçador(0, true, 0, true); igual(alvo.zona, 'campo', 'a ficha continua no campo');
});
prova(TM, 'regra: só vale para FICHA — o mesmo gatilho exila a criatura minha que não é ficha', () => {
  const { alvo } = caçador(0, true, 0, false); igual(alvo.zona, 'exilio', 'o Urso (carta) foi exilado');
});
prova(TM, 'regra: só vale para gatilhos MEUS — o Fiend Hunter do oponente exila a minha ficha mesmo com o Master', () => {
  const { alvo } = caçador(1, true, 0, true); ok(alvo.zona !== 'campo', 'a ficha saiu do campo');
});
prova(TM, 'regra: só vale para fichas que EU controlo — meu gatilho exila a ficha do oponente (o Master é meu)', () => {
  const { alvo } = caçador(0, true, 1, true); ok(alvo.zona !== 'campo', 'a ficha do oponente saiu do campo');
});
prova(TM, 'regra: sem o Master em campo o gatilho exila a minha ficha normalmente', () => {
  const { alvo } = caçador(0, false, 0, true); ok(alvo.zona !== 'campo', 'sem Master a ficha sai');
});

// ───────── Xantcha, Sleeper Agent: "enters under the control of an opponent of your choice. ... can't attack its owner or planeswalkers its owner
// controls. {3}: Xantcha's controller loses 2 life and you draw a card. Any player may activate this ability."
const XA = 'Xantcha, Sleeper Agent';
const xantcha = (escolhe: number, jogs = 3) => {
  const e = cena({ jogs, campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, XA]] }); e.perg = null!; M.avancar(e);
  const ofertados: number[] = [];
  conj(e, XA); resolveTudo(e, (p: any) => { if (!p.ops.some((o: any) => o.a === 'jogador')) return -1; p.ops.forEach((o: any) => ofertados.push(o.jog)); return p.ops.findIndex((o: any) => o.jog === escolhe); });
  return { e, ofertados };
};
prova(XA, 'Oracle: "an opponent of your choice" — só oponentes são oferecidos (eu não), e com 3 jogadores a escolha é real', () => {
  const { e, ofertados } = xantcha(2);
  ok(!ofertados.includes(0), 'eu não sou opção'); ok(ofertados.includes(1) && ofertados.includes(2), 'os dois oponentes são opções'); ok(objN(e, 2, XA), 'o jogador 2 controla');
});
prova(XA, 'Oracle: "any player" — um terceiro jogador (nem dono nem controlador) ativa {3}: paga ele, o controlador perde 2 e ELE compra', () => {
  const { e } = xantcha(1); for (let i = 0; i < 3; i++) e.por(2, 'Mountain', { zona: 'campo' });
  const v = e.jogs.map((j: any) => j.vida), m2 = e.jogs[2].zonas.mao.length, m0 = e.jogs[0].zonas.mao.length;
  e.turno.ativo = 2; e.perg = null!; M.avancar(e);
  e.por(2, 'Island', { zona: 'mao' }); const m2b = e.jogs[2].zonas.mao.length;
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === XA), 'o jogador 2 pode ativar a Xantcha do jogador 1');
  ativa(e, XA); resolveTudo(e);
  igual(e.jogs[1].vida, v[1] - 2, 'o controlador (1) perdeu 2'); igual(e.jogs[2].vida, v[2], 'quem ativou não perde'); igual(e.jogs[0].vida, v[0], 'o dono não perde');
  igual(e.jogs[2].zonas.mao.length, m2b + 1, 'quem ativou comprou'); igual(e.jogs[0].zonas.mao.length, m0, 'o dono não comprou'); void m2;
});
prova(XA, 'Oracle: o controlador também pode ativar — ele perde 2 e ele mesmo compra', () => {
  const { e } = xantcha(1); for (let i = 0; i < 3; i++) e.por(1, 'Mountain', { zona: 'campo' });
  const v1 = e.jogs[1].vida, m1 = e.jogs[1].zonas.mao.length; e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  ativa(e, XA); resolveTudo(e); igual(e.jogs[1].vida, v1 - 2, 'perdeu 2'); igual(e.jogs[1].zonas.mao.length, m1 + 1, 'comprou 1');
});

// ───────── Orzhov Advokist: "At the beginning of your upkeep, each player may put two +1/+1 counters on a creature they control. If a player does,
// creatures that player controls can't attack you or planeswalkers you control until your next turn."
const OA = 'Orzhov Advokist';
const A: any = [0, 'Ornithopter'];
const semCombate = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? pronto(p) : -1;
const ateTurno = (e: any, j: number, passo: string, f = (_p: any) => -1) => {
  for (let g = 0; g < 12 && !(e.turno.ativo === j && e.turno.passo === passo); g++) {
    const resp = (p: any) => { const k = f(p); return k >= 0 ? k : semCombate(p); };
    if (e.turno.passo === passo) andaAte(e, passo === 'final' ? 'manutencao' : 'final', resp); else andaAte(e, passo, resp);
  }
  igual([e.turno.ativo, e.turno.passo], [j, passo], 'chegou no turno');
};
const advokist = (campo: any[], sim: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, OA], ...campo], mao: [A] });
  ateTurno(e, 2, 'principal1'); ateTurno(e, 0, 'principal1', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim.includes(p.j) ? 'sim' : 'nao')) : -1);
  return e;
};
const restricoes = (e: any) => (e.efTemp || []).filter((x: any) => x.est.some((s: any) => s.modo === 'naoPodeAtacar'));
reprovada(OA, 'Oracle "If a player does": jogador SEM criatura não tem onde pôr os marcadores — nenhuma restrição para ele', 'o "sim" do jogador sem criatura vale como "fez": ele fica restrito sem ter posto marcador (se.pagou vem da resposta, não do marcador posto)', () => {
  const e = advokist([[1, GB]], [1, 2]);   // o jogador 2 diz sim mas não controla criatura
  igual(mais1(objN(e, 1, GB)), 2, 'o jogador 1 pôs'); const alvos = restricoes(e).map((x: any) => x.est[0].afeta.ctrl);
  ok(alvos.includes('jog1'), 'jogador 1 restrito'); ok(!alvos.includes('jog2'), 'jogador 2 (sem criatura) livre');
});
prova(OA, 'Oracle: ninguém aceita → nenhuma restrição e nenhum marcador', () => {
  const e = advokist([[1, GB], [2, HG]], []);
  igual(restricoes(e).length, 0, 'sem restrição'); igual(mais1(objN(e, 1, GB)) + mais1(objN(e, 2, HG)), 0, 'sem marcadores');
});
prova(OA, 'Oracle: todos aceitam → todos restritos e cada um com seus 2 marcadores (só numa criatura)', () => {
  const e = advokist([[1, GB], [1, GB], [2, HG]], [1, 2]);
  igual(mais1(objN(e, 1, GB)) + e.campo.filter((i: number) => e.objs[i].ctrl === 1 && e.objs[i].n === GB).map((i: number) => mais1(e.objs[i])).reduce((a: number, b: number) => a + b, 0) - mais1(objN(e, 1, GB)), 2, 'jogador 1: 2 marcadores no total');
  igual(mais1(objN(e, 2, HG)), 2, 'jogador 2 também'); igual(restricoes(e).length >= 2, true, 'duas restrições');
});

// ───────── Grand Master of Flowers / Raven Clan War-Axe: "search your library and/or graveyard ... If you search your library this way, shuffle."
const GM = 'Grand Master of Flowers', MK = 'Monk of the Open Hand', RV = 'Raven Clan War-Axe', EV = 'Eivor, Battle-Ready';
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const enche = (e: any, n = 12) => { for (let i = 0; i < n; i++) e.por(0, 'Forest', { zona: 'grimorio' }); };
const escolhe = (nome: string) => (e: any) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === nome);
const emb = (e: any) => { let n = 0; const f = M.embaralhar; M.embaralhar = (...a: any[]) => { n++; return (f as any)(...a); }; return { n: () => n, volta: () => { M.embaralhar = f; } }; };
const casos: [string, string, string, () => any, (e: any) => void][] = [
  [GM, MK, 'seu grimório', () => cena({ campo: [[0, GM]] }), e => { leal(e, GM, 3); ativa(e, GM, 0); }],
  [RV, EV, 'seu grimório', () => cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Plains']], mao: [[0, RV]] }), e => { M.avancar(e); conj(e, RV); }],
];
for (const [carta, alvo, , mk, joga] of casos) {
  for (const onde of ['grimorio', 'cemiterio'] as const) prova(carta, `Oracle: ${alvo} no ${onde} → ${onde === 'grimorio' ? 'embaralha' : 'NÃO embaralha'}`, () => {
    const e = mk(); e.por(0, alvo, { zona: onde }); enche(e); const cont = emb(e);
    try { joga(e); resolveTudo(e, escolhe(alvo)(e)); } finally { cont.volta(); }
    ok(naZona(e, 0, 'mao').includes(alvo), `${alvo} na mão`); igual(cont.n(), onde === 'grimorio' ? 1 : 0, 'vezes que embaralhou');
  });
  prova(carta, `Oracle: ${alvo} nos dois lugares, escolhendo o do grimório → embaralha; escolhendo o do cemitério → não`, () => {
    for (const pega of ['grimorio', 'cemiterio'] as const) {
      const e = mk(); e.por(0, alvo, { zona: 'grimorio' }); e.por(0, alvo, { zona: 'cemiterio' }); enche(e); const cont = emb(e);
      try { joga(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === alvo && e.objs[o.id ?? o.o].zona === pega)); } finally { cont.volta(); }
      ok(naZona(e, 0, 'mao').includes(alvo), 'na mão'); igual(cont.n(), pega === 'grimorio' ? 1 : 0, `pegou do ${pega}`);
    }
  });
}
prova(GM, 'Oracle: o 2º +1 não acha nada em lugar nenhum → mão vazia; sobe a lealdade de qualquer jeito (+1)', () => {
  const e = cena({ campo: [[0, GM]] }); enche(e); leal(e, GM, 3); ativa(e, GM, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  igual(naZona(e, 0, 'mao'), [], 'nada na mão'); igual(objN(e, 0, GM).marc.loyalty, 4, 'lealdade 4');
});
prova(RV, 'Oracle: o oponente ter Eivor no grimório/cemitério dele não conta — só procura nas minhas zonas', () => {
  const e = cena({ jogs: 2, campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Plains']], mao: [[0, RV]] }); e.por(1, EV, { zona: 'cemiterio' }); e.por(1, EV, { zona: 'grimorio' }); enche(e);
  M.avancar(e); conj(e, RV); resolveTudo(e, escolhe(EV)(e)); igual(naZona(e, 0, 'mao'), [], 'nada vem do oponente'); igual(naZona(e, 1, 'cemiterio'), [EV], 'cemitério dele intacto');
});

// ───────── Biomancer's Familiar: "{T}: The next time target creature adapts this turn, it adapts as though it had no +1/+1 counters on it."
const BF = "Biomancer's Familiar";
const adapta = (e: any, o: any, q = 2) => M.executar(e, { op: 'adaptar', qtd: q } as any, { voce: o.ctrl, este: o.id, alvos: [], lki: {} } as any, null);
prova(BF, 'Oracle: o alvo pode ser criatura do oponente (qualquer criatura) e a marca vale para ela', () => {
  const e = cena({ campo: [[0, BF], [1, GB]] }); const o = objN(e, 1, GB); o.marc = { '+1/+1': 2 } as any; objN(e, 0, BF).doente = false;
  ativa(e, BF); alvoObj(e, GB); resolveTudo(e); adapta(e, o, 3); igual(mais1(o), 5, '2 + 3: adaptou mesmo com marcador');
});
prova(BF, 'Oracle: a marca é da criatura alvo — outra criatura com marcador continua não adaptando', () => {
  const e = cena({ campo: [[0, BF], [0, GB], [0, HG]] }); const a = objN(e, 0, GB), b = objN(e, 0, HG); a.marc = { '+1/+1': 1 } as any; b.marc = { '+1/+1': 1 } as any;
  objN(e, 0, BF).doente = false; ativa(e, BF); alvoObj(e, GB); resolveTudo(e); adapta(e, b, 2); igual(mais1(b), 1, 'a outra não adapta'); adapta(e, a, 2); igual(mais1(a), 3, 'o alvo adapta');
});
prova(BF, 'Oracle: sem marcador a adaptação é normal e a marca é gasta ("next time") — depois com marcador não adapta', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); const o = objN(e, 0, GB); objN(e, 0, BF).doente = false;
  ativa(e, BF); alvoObj(e, GB); resolveTudo(e); adapta(e, o, 2); igual(mais1(o), 2, 'adaptou'); adapta(e, o, 2); igual(mais1(o), 2, 'segunda: já tem marcador, marca já gasta');
});
prova(BF, 'Oracle: sem ativar, criatura com marcador não adapta', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); const o = objN(e, 0, GB); o.marc = { '+1/+1': 1 } as any; adapta(e, o, 3); igual(mais1(o), 1, 'não adapta');
});
prova(BF, 'Oracle: criatura virada/{T} — o Familiar com enjoo não pode ativar {T}', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); objN(e, 0, BF).doente = true; M.avancar(e);
  ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BF)), 'não é oferecido com enjoo');
});
