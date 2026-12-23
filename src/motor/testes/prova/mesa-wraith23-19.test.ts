// src/motor/testes/prova/mesa-wraith23-19.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, terrenos, andaAte, resolveTudo, respE, noCampo, naZona } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ctxDe = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} });

// ── família "counters among …": a conta sobre filtro exigia marc (um tipo só); sem marc agora soma todos os tipos ──
test('regra: conta marcadores sobre filtro sem marc soma todos os tipos; com marc, só aquele', () => {
  const e = cena({ campo: [[0, 'Ornithopter'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  objN(e, 0, 'Ornithopter').marc = { '+1/+1': 2, charge: 3 }; objN(e, 0, 'Grizzly Bears').marc = { '-1/-1': 1 }; objN(e, 1, 'Llanowar Elves').marc = { '+1/+1': 5 };
  const f = { tipo: ['Artifact', 'Creature'], ctrl: 'voce', zona: 'campo' };
  ok(M.contaOk({ de: { f }, o: 'marcadores', junta: 'soma' }), 'sem marc é válido');
  igual(M.contar(e, { de: { f }, o: 'marcadores', junta: 'soma' }, ctxDe()), 6, 'todos os tipos, só os seus');
  igual(M.contar(e, { de: { f }, o: 'marcadores', junta: 'soma', marc: '+1/+1' }, ctxDe()), 2, 'com marc: só +1/+1');
});
const LA = 'Lux Artillery';
prova(LA, 'At the beginning of your end step, if there are thirty or more counters among artifacts and creatures you control, deals 10 damage to each opponent', () => {
  const e = cena({ passo: 'principal2', campo: [[0, LA], [0, 'Ornithopter'], [0, 'Grizzly Bears']] });
  objN(e, 0, 'Ornithopter').marc = { '+1/+1': 15 }; objN(e, 0, 'Grizzly Bears').marc = { charge: 10, '-1/-1': 1 }; objN(e, 0, LA).marc = { oil: 4 };
  andaAte(e, 'final'); const v0 = e.jogs[1].vida; M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, v0 - 10, '30 marcadores de vários tipos: 10 de dano');
});
prova(LA, 'controle: com 29 marcadores não causa dano', () => {
  const e = cena({ passo: 'principal2', campo: [[0, LA], [0, 'Ornithopter']] }); objN(e, 0, 'Ornithopter').marc = { '+1/+1': 20, charge: 9 };
  andaAte(e, 'final'); const v0 = e.jogs[1].vida; M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, v0, 'sem dano');
});

// ── família "cast this spell only before <passo>": conjurarSo só tinha passo exato/turno; agora antesDe (qualquer turno, antes do passo) ──
const BK = 'Berserk';
const podeBk = (e: any) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BK); };
const bkEm = (passo: string, ativo = 0) => { const e = cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, BK]] }); e.turno.passo = passo; e.turno.ativo = ativo;
  return !!M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === BK)]); };
test('regra: conjurarSo.antesDe deixa conjurar só antes do passo, em qualquer turno', () => {
  igual(M.carta(BK).conjurarSo, { antesDe: 'dano' });
  for (const [p, sim] of [['manutencao', true], ['principal1', true], ['atacantes', true], ['bloqueadores', true], ['dano', false], ['fimCombate', false], ['principal2', false], ['final', false]] as const)
    igual(bkEm(p), sim, p);
  igual(bkEm('bloqueadores', 1), true, 'no turno do oponente também');
});
prova(BK, 'Cast this spell only before the combat damage step: na principal 1 conjura e dá atropelar e +X/+0 (X = poder)', () => {
  const e = cena({ passo: 'principal1', campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, BK]] });
  ok(podeBk(e), 'oferece'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BK); resolveTudo(e);
  igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 4, 'poder dobrado');
});
prova(BK, 'controle: na segunda fase principal (depois do dano de combate) não pode conjurar', () => {
  ok(!bkEm('principal2'), 'não pode depois do dano'); ok(bkEm('principal1'), 'antes pode');
});

// ── família "as this is turned face up" (708.8): não havia substituição ao desvirar; agora subst ev viradaParaCima com muda.marcadores ──
const HH = 'Hooded Hydra';
const hidraVirada = () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Forest')], mao: [[0, HH]] }); e.pend = []; M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.baixo === 'metamorfose'), (x: any) => x.pilha.length > 0);
  M.avancar(e, (x: any) => !x.pilha.length);
  return { e, h: objN(e, 0, HH) };
};
test('regra: subst viradaParaCima só vale para a própria, com marcadores', () => {
  ok(M.substOk({ ev: 'viradaParaCima', quem: { este: true }, muda: { marcadores: { '+1/+1': 5 } } }), 'aceita');
  ok(!M.substOk({ ev: 'viradaParaCima', quem: { tipo: ['Creature'] }, muda: { marcadores: { '+1/+1': 5 } } }), 'outra: recusa');
});
prova(HH, 'As this creature is turned face up, put five +1/+1 counters on it (desvirada pela metamorfose fica 5/5)', () => {
  const { e, h } = hidraVirada(); ok(h && h.faceBaixo, 'entrou virada'); igual(M.poder(e, h), 2, '2/2 virada');
  ok(M.podeVirarParaCima(e, 0, h), 'pode desvirar por {3}{G}{G}'); M.virarParaCima(e, 0, h.id);
  ok(!h.faceBaixo, 'para cima'); igual((h.marc as any)['+1/+1'], 5, 'cinco marcadores'); igual([M.poder(e, h), M.resistencia(e, h)], [5, 5]);
  ok(e.campo.includes(h.id), 'continua no campo (não morre 0/0)');
});
prova(HH, 'controle: conjurada para cima com X=2 entra com dois marcadores (não cinco)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest')], mao: [[0, HH]] }); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HH && !o.baixo); resolveTudo(e, (p: any) => p.tipo === 'x' || p.tipo === 'valorX' ? p.ops.findIndex((o: any) => o.v === 2 || o.x === 2) : -1);
  const h = objN(e, 0, HH); ok(h, 'no campo'); ok(((h.marc as any)['+1/+1'] || 0) <= 2, 'no máximo X marcadores');
});

// ── família "only … can attack during that combat phase": faseExtra não restringia; agora soAtacam (filtro) vale só no combate extra ──
const DA = 'Dryad Arbor', GB = 'Grizzly Bears';
const comExtra = (so?: any) => {
  const e = cena({ passo: 'principal1', campo: [[0, DA], [0, GB]] }); e.perg = null;
  M.executar(e, { op: 'faseExtra', fase: 'combate', ...(so ? { soAtacam: so } : {}) }, ctxDe(), (_j: number, _t: string, ops: any[]) => ops[0]);
  andaAte(e, 'atacantes'); return e;
};
test('regra: faseExtra com soAtacam: só quem bate ataca no combate extra; no combate normal seguinte, todas', () => {
  ok(M.fxSuportado([{ op: 'faseExtra', fase: 'combate', soAtacam: { tipo: ['Land'] } }]), 'aceita');
  ok(!M.fxSuportado([{ op: 'faseExtra', fase: 'principal', soAtacam: { tipo: ['Land'] } }]), 'só em fase de combate');
  const e = comExtra({ tipo: ['Land'] });
  ok(M.podeAtacarObj(e, objN(e, 0, DA), 0), 'terreno criatura ataca'); ok(!M.podeAtacarObj(e, objN(e, 0, GB), 0), 'Urso não');
  andaAte(e, 'fimCombate'); andaAte(e, 'atacantes'); ok(!e.turno.soAtacam, 'restrição acabou com o combate extra');
  ok(M.podeAtacarObj(e, objN(e, 0, GB), 0), 'no combate normal o Urso ataca');
});
prova('Bumi, Unleashed', 'Only land creatures can attack during that combat phase (o combate extra do Bumi só deixa terrenos criatura atacarem)', () => {
  const fx = M.carta('Bumi, Unleashed').gat.find((g: any) => g.ev === 'dano').fx.find((f: any) => f.op === 'faseExtra');
  const e = comExtra(fx.soAtacam);
  ok(M.podeAtacarObj(e, objN(e, 0, DA), 0), 'terreno criatura ataca'); ok(!M.podeAtacarObj(e, objN(e, 0, GB), 0), 'criatura não terreno não ataca');
});
prova('Bumi, Unleashed', 'controle: combate extra sem restrição deixa todas atacarem', () => {
  const e = comExtra(); ok(M.podeAtacarObj(e, objN(e, 0, GB), 0), 'Urso ataca');
});

// ── família "a creature card put into a graveyard this way": o destruir já deixa as destruídas em movidos (f.lembrada); faltava só escrever ──
const NS = 'Necromantic Selection';
test('regra: depois de destruir, mover com f.lembrada só acha as destruídas por este efeito', () => {
  const e = cena({ campo: [[1, 'Serra Angel']] }); e.por(1, GB, { zona: 'cemiterio' }); e.perg = null;
  const ctx: any = ctxDe(), ask: any = (_j: number, _t: string, ops: any[]) => ops[0];
  M.executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo' } } }, ctx, ask);
  M.executar(e, { op: 'mover', f: { tipo: ['Creature'], lembrada: true, dono: 'qualquer', zona: 'cemiterio' }, qtd: 2, de: 'cemiterio', para: 'campo', sobControle: 'voce' }, ctx, ask);
  igual(noCampo(e, 0), ['Serra Angel'], 'só o Anjo destruído volta, sob meu controle'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso antigo fica');
});
prova(NS, 'Destroy all creatures, then return a creature card put into a graveyard this way under your control; black Zombie; exile Necromantic Selection', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp'), [0, GB], [1, 'Serra Angel']], mao: [[0, NS]] }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === NS);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Serra Angel'));
  const an = objN(e, 0, 'Serra Angel'); ok(an, 'Anjo do oponente volta sob meu controle');
  const d = M.dadoDe(e, an); ok((d.cores || '').includes('B') && (d.cores || '').includes('W'), 'preto além de branco'); ok((d.sub || []).includes('Zombie') && (d.sub || []).includes('Angel'), 'Zumbi além de Anjo');
  ok(!noCampo(e).includes(GB), 'Urso destruído'); ok(!noCampo(e).includes('Llanowar Elves'), 'a do cemitério de antes não volta');
  ok(naZona(e, 0, 'exilio').includes(NS), 'exilada');
});
prova(NS, 'controle: sem criaturas destruídas, nada volta (a criatura que já estava no cemitério fica)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp')], mao: [[0, NS]] }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === NS); resolveTudo(e);
  igual(noCampo(e).filter((n: string) => n !== 'Swamp'), [], 'nada volta'); ok(naZona(e, 0, 'exilio').includes(NS));
});

// ── família "double the unspent mana": nenhum op lia a reserva; agora op dobrarReserva (cada tipo dobra, restrita também) ──
const DC = 'Doubling Cube';
const soma = (R: any) => ['W', 'U', 'B', 'R', 'G', 'C'].reduce((s, c) => s + (R[c] || 0), 0);
test('regra: dobrarReserva dobra cada tipo da reserva de quem, e só dele', () => {
  const e = cena({}); e.perg = null;
  Object.assign(e.jogs[0].reserva, { B: 2, G: 1, C: 3 }); Object.assign(e.jogs[1].reserva, { R: 1 });
  M.executar(e, { op: 'dobrarReserva', quem: 'voce' }, ctxDe(), (_j: number, _t: string, ops: any[]) => ops[0]);
  igual([e.jogs[0].reserva.B, e.jogs[0].reserva.G, e.jogs[0].reserva.C, e.jogs[0].reserva.W], [4, 2, 6, 0]); igual(e.jogs[1].reserva.R, 1, 'oponente não');
});
prova(DC, '{3}, {T}: Double the amount of each type of unspent mana you have', () => {
  const e = cena({ campo: [[0, DC]] }); Object.assign(e.jogs[0].reserva, { B: 3, G: 2 }); e.perg = null; M.avancar(e);   // paga {3} da reserva; sobram 2
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === DC), (x: any) => x.pilha.length > 0);
  ok(e.pilha.length === 1, 'habilidade na pilha');
  const antes = { ...e.jogs[0].reserva }; M.avancar(e, (x: any) => !x.pilha.length);
  ok(soma(antes) > 0, 'sobrou mana para dobrar'); for (const c of ['B', 'G', 'C']) igual((e.jogs[0].reserva as any)[c], 2 * ((antes as any)[c] || 0), c);
});
prova(DC, 'controle: com a reserva vazia não cria mana', () => {
  const e = cena({ campo: [[0, DC], ...terrenos(3, 0, 'Wastes')] }); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === DC); resolveTudo(e); igual(soma(e.jogs[0].reserva), 0);
});

// ── família "protection from Ring-bearers": a proteção por filtro (kw protecao f) e o filtro portador já existiam; faltava escrever ──
const LN = 'Lord of the Nazgûl';
const nazgul = () => {
  const e = cena({ campo: [[0, LN], [0, GB], [1, 'Serra Angel'], [1, 'Llanowar Elves']] });
  const an = objN(e, 1, 'Serra Angel'); e.jogs[1].anel = { ...(e.jogs[1].anel || {}), p: { id: an.id, ts: an.ts } };
  return { e, lord: objN(e, 0, LN), an, elfo: objN(e, 1, 'Llanowar Elves') };
};
const prot = (e: any, alvo: any, F: any) => M.protegeDe(e, alvo, M.dadoDe(e, F), F);
test('regra: protecao com f {portador} protege só do Portador do Anel atual', () => {
  const { e, an, elfo } = nazgul(); ok(M.ehPortador(e, an), 'o Anjo é o Portador');
  ok(M.bate(e, an, { portador: true, zona: 'campo' }, { voce: 0 }) && !M.bate(e, elfo, { portador: true, zona: 'campo' }, { voce: 0 }));
});
prova(LN, 'Wraiths you control have protection from Ring-bearers', () => {
  const { e, lord, an, elfo } = nazgul();
  ok(prot(e, lord, an), 'o Espectro tem proteção do Portador'); ok(!prot(e, lord, elfo), 'não da criatura que não é Portador');
});
prova(LN, 'controle: criatura sua que não é Espectro não ganha a proteção', () => {
  const { e, an } = nazgul(); ok(!prot(e, objN(e, 0, GB), an), 'o Urso não tem proteção');
});

// ── família "you may cast from among them; put the rest on the bottom": a escolhida e não conjurada ficava no exílio. O formato já tinha
// a peça (mover das lembradas que seguem no exílio, como Beseech the Mirror / Gríma); faltava escrever ──
const AM = 'Aetherworks Marvel';
const marvel = (conjura: boolean) => {
  const e = cena({ campo: [[0, AM], [0, 'Forest'], [0, 'Forest']] }); e.jogs[0].marc = { ...(e.jogs[0].marc || {}), energy: 6 };
  e.jogs[0].zonas.grimorio.length = 0; e.por(0, 'Ornithopter', { zona: 'grimorio' });
  for (let i = 0; i < 5; i++) e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, 'Serra Angel', { zona: 'grimorio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === AM);
  resolveTudo(e, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar') : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === (conjura ? 'jogar' : 'nenhum')) : -1);
  return e;
};
prova(AM, 'Look at the top six; you may cast a spell from among them free; put the rest on the bottom (a não conjurada também vai ao fundo)', () => {
  const e = marvel(false); const g = naZona(e, 0, 'grimorio');
  ok(!naZona(e, 0, 'exilio').includes('Serra Angel'), 'não fica no exílio'); ok(g.includes('Serra Angel'), 'voltou ao grimório');
  igual(g.length, 7, 'as sete no grimório'); igual(e.jogs[0].marc.energy || 0, 0, 'pagou 6 energia');
  const topo = g[0] === 'Ornithopter' || g[g.length - 1] === 'Ornithopter'; ok(topo, 'a 7ª carta (Ornithopter) ficou no topo');
});
prova(AM, 'controle: conjurando, o Anjo vai ao campo de graça', () => {
  const e = marvel(true); ok(noCampo(e, 0).includes('Serra Angel'), 'no campo'); igual(naZona(e, 0, 'grimorio').length, 6);
});

// ── reprovadas: sem base genérica segura nesta rodada ──
reprovada('Slicer, Hired Muscle', 'na manutenção de cada oponente, pode dar o controle a ele até o fim do turno; desvira, incita e não pode ser sacrificado; senão converte',
  'três peças sem base: controle cedido pelo dono a outro jogador por escolha ("you may have that player gain control"), "can\'t be sacrificed" e converter como efeito (op); e "convert it at end of combat" pede gatilho atrasado de fim de combate que transforma', () => {});
reprovada('Lux Artillery', 'Whenever you cast an artifact creature spell, it gains sunburst',
  'sunburst (702.44) não existe como palavra-chave no motor; dar kw a mágica na pilha já existe (modificar em doEvento), falta a kw sunburst ler as cores gastas ao entrar', () => {});
