// src/motor/testes/prova/mesa-wraith30-28.test.ts — WRAITHSEER nuvem 30/12 (ramo wraith30-28).
// Família "if you/a player does" conta o que aconteceu, não a escolha (608.2c): o "sim" de um marcador opcional só vale
// como "fez" se algum marcador foi de fato posto/tirado. Orzhov Advokist reaberta pelo EXARCH 30/12.
import { prova, cena, M, ok, igual, objN, mais1, andaAte, naZona } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const sim = ((_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.a === 'sim') ?? ops[0]) as any;
const compra = { op: 'comprar', quem: 'voce', qtd: 1, se: { pagou: true } } as any;
/** roda "you may <marcador>. If you do, draw a card" respondendo sim; devolve quantas cartas o jogador 0 comprou */
const seFizer = (campo: any[], marc: any) => {
  const e = cena({ jogs: 2, campo }); for (let i = 0; i < 5; i++) e.por(0, 'Island', { zona: 'grimorio' });
  const este = e.campo.find((id: number) => e.objs[id].ctrl === 0); const ctx = { voce: 0, este, alvos: [], lki: {} } as any;
  const antes = naZona(e, 0, 'mao').length; M.executar(e, { ...marc, talvez: true }, ctx, sim); M.executar(e, compra, ctx, sim);
  return naZona(e, 0, 'mao').length - antes;
};
prova('Ingenious Prodigy', 'regra 608.2c: "you may remove a +1/+1 counter from it. If you do, draw" — sem marcador para tirar, o "sim" não compra', () => {
  igual(seFizer([[0, 'Ingenious Prodigy']], { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1, tirar: true }), 0, 'não tirou, não comprou');
});
prova('Ingenious Prodigy', 'regra: com marcador para tirar, o "sim" tira e compra', () => {
  const n = (() => { const e = cena({ jogs: 2, campo: [[0, 'Ingenious Prodigy']] }); for (let i = 0; i < 5; i++) e.por(0, 'Island', { zona: 'grimorio' });
    const o = objN(e, 0, 'Ingenious Prodigy'); o.marc['+1/+1'] = 1; const ctx = { voce: 0, este: o.id, alvos: [], lki: {} } as any;
    M.executar(e, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1, tirar: true, talvez: true } as any, ctx, sim); M.executar(e, compra, ctx, sim);
    igual(mais1(o), 0, 'tirou o marcador'); return naZona(e, 0, 'mao').length; })();
  igual(n, 1, 'comprou 1');
});
prova('Orzhov Advokist', 'regra: "may put counters on a creature you control. If you do" — sem criatura, o "sim" não conta como fez', () => {
  igual(seFizer([[0, 'Plains']], { op: 'marcador', quem: 'voce', em: { um: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, tipoMarc: '+1/+1', qtd: 2 }), 0, 'sem criatura: não comprou');
  igual(seFizer([[0, GB]], { op: 'marcador', quem: 'voce', em: { um: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, tipoMarc: '+1/+1', qtd: 2 }), 1, 'com criatura: pôs e comprou');
});

// Orzhov Advokist em jogo: "At the beginning of your upkeep, each player may put two +1/+1 counters on a creature they control.
// If a player does, creatures that player controls can't attack you or planeswalkers you control until your next turn."
const OA = 'Orzhov Advokist';
const pronto = (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto');
const semCombate = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? pronto(p) : -1;
const ateTurno = (e: any, j: number, passo: string, f = (_p: any) => -1) => {
  for (let g = 0; g < 12 && !(e.turno.ativo === j && e.turno.passo === passo); g++) {
    const resp = (p: any) => { const k = f(p); return k >= 0 ? k : semCombate(p); };
    if (e.turno.passo === passo) andaAte(e, passo === 'final' ? 'manutencao' : 'final', resp); else andaAte(e, passo, resp);
  }
  igual([e.turno.ativo, e.turno.passo], [j, passo], 'chegou no turno');
};
const advokist = (campo: any[], dizSim: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, OA], ...campo] });
  ateTurno(e, 2, 'principal1'); ateTurno(e, 0, 'principal1', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (dizSim.includes(p.j) ? 'sim' : 'nao')) : -1);
  return e;
};
const restritos = (e: any) => (e.efTemp || []).filter((x: any) => x.est.some((s: any) => s.modo === 'naoPodeAtacar')).map((x: any) => x.est[0].afeta.ctrl);
prova(OA, 'Oracle "If a player does": quem diz sim sem criatura não pôs marcador e fica livre; quem pôs fica restrito', () => {
  const e = advokist([[1, GB]], [1, 2]);
  igual(mais1(objN(e, 1, GB)), 2, 'o jogador 1 pôs 2'); const r = restritos(e);
  ok(r.includes('jog1'), 'jogador 1 restrito'); ok(!r.includes('jog2'), 'jogador 2 (sem criatura) livre');
});
prova(OA, 'Oracle: jogador com criatura que diz não fica livre e sem marcador', () => {
  const e = advokist([[1, GB], [2, HG]], [1]);
  igual(mais1(objN(e, 2, HG)), 0, 'jogador 2 não pôs'); const r = restritos(e);
  ok(r.includes('jog1'), 'jogador 1 restrito'); ok(!r.includes('jog2'), 'jogador 2 livre');
});
