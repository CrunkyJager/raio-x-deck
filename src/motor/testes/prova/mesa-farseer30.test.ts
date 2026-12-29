// src/motor/testes/prova/mesa-farseer30.test.ts — FARSEER 29/12: faltas da fila-falta.txt consertadas no motor. Esperado: Oracle.
import { prova, cena, M, igual, ok, naZona, andaAte, conj, resolveTudo, terrenos, noCampo } from './ajuda';
const poeTopo = (e: any, j: number, n: string) => { const o = e.por(j, n, { zona: 'grimorio' }), g = e.jogs[j].zonas.grimorio; g.splice(g.indexOf(o.id), 1); g.push(o.id); return o; };
const topo = (e: any, j: number) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const fundo = (e: any, j: number, n: number) => e.jogs[j].zonas.grimorio.slice(0, n).map((id: number) => e.objs[id].n).sort();

// ── Abundance ── "If you would draw a card, you may instead choose land or nonland and reveal cards from the top of your library
// until you reveal a card of the chosen kind. Put that card into your hand and put all other cards revealed this way on the bottom
// of your library in any order." (subst compra talvez + opcoes: entra na pergunta 'dragar', estado/compras.ts)
const AB = 'Abundance';
const monta = (dono = 0) => {
  const e = cena({ campo: [[dono, AB]], passo: 'manutencao' });
  for (const j of [0, 1]) { poeTopo(e, j, 'Forest'); poeTopo(e, j, 'Serra Angel'); poeTopo(e, j, 'Grizzly Bears'); }   // topo: Bears, Serra, Forest
  return e;
};
const escolhe = (e: any, k: number | 'comprar', viu?: any[]) => (p: any) => {
  if (p.tipo !== 'dragar') return -1; if (viu) viu.push(p);
  return k === 'comprar' ? p.ops.findIndex((o: any) => o.a === 'comprar') : p.ops.findIndex((o: any) => o.a === 'emVez' && o.k === k);
};
prova(AB, 'na compra escolho terreno: revela até a Forest, ela vem para a mão e o urso e a Serra vão para o fundo', () => {
  const e = monta(); const m0 = e.jogs[0].zonas.mao.length, g0 = e.jogs[0].zonas.grimorio.length;
  andaAte(e, 'principal1', escolhe(e, 0));
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'uma carta a mais na mão');
  ok(naZona(e, 0, 'mao').includes('Forest'), 'a Forest veio');
  igual(fundo(e, 0, 2), ['Grizzly Bears', 'Serra Angel'], 'as reveladas no fundo');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'o grimório só perde a escolhida');
  ok(!e.jogs[0].compT || e.jogs[0].compT.t !== e.turno.n, 'não conta como compra');
});
prova(AB, 'escolhendo não-terreno: o urso de cima já é a carta, nada vai para o fundo', () => {
  const e = monta(); andaAte(e, 'principal1', escolhe(e, 1));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'o urso veio'); igual(topo(e, 0), 'Serra Angel', 'a Serra continua no topo');
});
prova(AB, 'é opcional: comprar normalmente pega a de cima', () => {
  const e = monta(); const viu: any[] = []; andaAte(e, 'principal1', escolhe(e, 'comprar', viu));
  igual(viu.length, 1, 'perguntou uma vez'); igual(viu[0].ops.map((o: any) => o.a), ['comprar', 'emVez', 'emVez'], 'comprar, terreno, não-terreno');
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'comprou o urso'); igual(topo(e, 0), 'Serra Angel');
  igual(e.jogs[0].compT.t, e.turno.n, 'foi compra de verdade');
});
prova(AB, 'vale em cada compra de um efeito ("draw two"): terreno e depois não-terreno', () => {
  const e = monta(); e.turno.passo = 'principal1';
  M.executar(e, { op: 'comprar', quem: 'voce', qtd: 2 }, { voce: 0, este: 0, alvos: [], ilegal: {}, lki: {} } as any, (j: number, t: string, ops: any[], c: any) => t === 'dragar' ? ops.find(o => o.a === 'emVez' && o.k === (c.i === 0 ? 0 : 1)) : ops[0]);
  const mao = naZona(e, 0, 'mao'); ok(mao.includes('Forest'), '1ª: a Forest (urso e Serra foram para o fundo)');
  igual(['Grizzly Bears', 'Serra Angel'].filter(n => mao.includes(n)).length, 1, '2ª: passa pelos Wastes até achar um dos dois do fundo');
  ok(naZona(e, 0, 'grimorio').every(n => n === 'Wastes' || n === 'Grizzly Bears' || n === 'Serra Angel'), 'grimório só com o resto');
});
prova(AB, 'controle: só nas minhas compras (o oponente compra normal, sem pergunta)', () => {
  const e = monta(1); const viu: any[] = []; andaAte(e, 'principal1', escolhe(e, 0, viu));
  igual(viu.length, 0, 'eu não sou perguntado'); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'comprei a de cima');
});

// ── Emrakul, the Promised End ── "When you cast this spell, you gain control of target opponent during that player's next turn.
// After that turn, that player takes an extra turn." (CR 722: op controlarTurno + extraDepois; fx/turnos.ts M.proximoAtivo/M.decisor)
const EM = 'Emrakul, the Promised End';
const turnosVistos = (e: any, n: number) => { const r: any[] = []; let ult = -1; for (let g = 0; g < 5000 && r.length < n && !e.fim; g++) {
  if (e.turno.n !== ult) { ult = e.turno.n; r.push([e.turno.ativo, M.decisor(e, e.turno.ativo)]); }
  if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); } return r; };
const conjEm = (jogs: number, alvo: number, mao: any[] = []) => {
  const e = cena({ jogs, campo: terrenos(13, 0, 'Mountain'), mao: [[0, EM], ...mao] }); conj(e, EM);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === alvo) : -1); return e;
};
prova(EM, 'ao conjurar: controlo o próximo turno do oponente alvo; depois dele, ele tem um turno extra (sem controle)', () => {
  const e = conjEm(3, 2);
  ok(noCampo(e, 0).includes(EM), 'Emrakul resolveu');
  // turnos: o meu (já em curso), o 1 normal, o 2 controlado por mim, o extra do 2 (dele), e volta a mim
  igual(turnosVistos(e, 5), [[0, 0], [1, 1], [2, 0], [2, 2], [0, 0]], 'ordem e quem decide');
});
prova(EM, 'no turno controlado, as perguntas do oponente são respondidas pelo meu agente (722.1)', () => {
  const e = conjEm(2, 1, [[1, 'Mountain'], [1, 'Grizzly Bears']]); const quem: number[] = [];
  const ag = (j: number) => (ee: any, p: any) => { if (ee.turno.ativo === 1 && (ee as any).ctrlAtual) quem.push(j); return Math.max(0, p.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a))); };
  for (let g = 0; g < 3000 && !(e.turno.ativo === 1 && (e as any).ctrlAtual) && !e.fim; g++) { if (!e.perg) M.avancar(e); else M.responder(e, M.responderCom(e, { 0: ag(0), 1: ag(1) }, e.perg)); }
  ok((e as any).ctrlAtual, 'chegou ao turno controlado');
  let dele = 0;
  for (let g = 0; g < 200 && (e as any).ctrlAtual && !e.fim; g++) { if (!e.perg) M.avancar(e); else { if (e.perg.j === 1) dele++; M.responder(e, M.responderCom(e, { 0: ag(0), 1: ag(1) }, e.perg)); } }
  ok(dele > 0, 'houve perguntas dele no turno'); ok(!quem.includes(1), 'o agente dele nunca foi chamado');
  igual(M.decisor(e, 1), 1, 'acabado o turno, ele volta a decidir');
  ok(naZona(e, 1, 'mao').includes('Grizzly Bears') && naZona(e, 1, 'mao').includes('Mountain'), 'minha IA não joga as cartas dele a favor dele');
});
prova(EM, 'custo: {13} menos 1 por tipo de card no meu cemitério', () => {
  const e = cena({ campo: terrenos(10, 0, 'Mountain'), mao: [[0, EM]] }); for (const n of ['Forest', 'Lightning Bolt', 'Grizzly Bears']) e.por(0, n, { zona: 'cemiterio' });
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EM), 'com 3 tipos, 10 terrenos bastam');
  const f = cena({ campo: terrenos(10, 0, 'Mountain'), mao: [[0, EM]] });
  M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === EM), 'sem cemitério, 10 não bastam');
});
prova(EM, 'controle: sem Emrakul a ordem é normal e cada um decide por si', () => {
  const e = cena({ jogs: 3 }); igual(turnosVistos(e, 4), [[0, 0], [1, 1], [2, 2], [0, 0]]);
});
