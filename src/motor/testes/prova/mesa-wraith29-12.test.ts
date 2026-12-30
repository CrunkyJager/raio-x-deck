// src/motor/testes/prova/mesa-wraith29-12.test.ts — WRAITHSEER nuvem 29/12: reprovadas do lote 136 (Gandalf the White, Settle the Wreckage) consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, objN, andaAte, conj, respE, naZona, noCampo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const vida = (e: any, j: number) => e.jogs[j].vida;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
/** põe `n` (meu, no campo) no cemitério e resolve o que disparar mirando o oponente */
const morre = (e: any, n: string) => { const o = objN(e, 0, n); e.perg = null; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, ou(alvoJ(1), sim)); };
const BS = 'Boggart Shenanigans', GC = 'Goblin Chieftain', KR = 'Krenko, Mob Boss';

// ── família: dobraGatilho/naoDispara com evs pela CAUSA (sair do campo, morrer), não pelo nome do gatilho (CR 603.2d, 700.4) ──
// Caso de regra: "is put into a graveyard from the battlefield" (Boggart Shenanigans) é um gatilho de morte quando é criatura (700.4),
// então Teysa Karlov ("a creature dying causes a triggered ability… triggers an additional time") dobra e Hushbringer ("dying don't cause") cala.
prova('Teysa Karlov', 'regra: criatura morrendo dispara "vai ao cemitério vindo do campo" (Boggart Shenanigans) uma vez a mais — 2 de dano em vez de 1', () => {
  const e = cena({ campo: [[0, 'Teysa Karlov'], [0, BS], [0, GC]], mao: [A] }); morre(e, GC); igual(40 - vida(e, 1), 2, 'duas vezes');
  const f = cena({ campo: [[0, BS], [0, GC]], mao: [A] }); morre(f, GC); igual(40 - vida(f, 1), 1, 'controle: sem a Teysa, uma vez');
});
prova('Hushbringer', 'regra: criatura morrendo não faz disparar "vai ao cemitério vindo do campo" (Boggart Shenanigans)', () => {
  const e = cena({ campo: [[0, 'Hushbringer'], [0, BS], [0, GC]], mao: [A] }); morre(e, GC); igual(vida(e, 1), 40, 'nada');
});
// Gandalf the White: "a legendary permanent or an artifact entering or LEAVING the battlefield causes…" — morrer e ir ao cemitério do campo são sair (a prova do Blood Artist está em mesa-lote136.test.ts)
prova('Gandalf the White', 'lendária saindo do campo (Krenko indo ao cemitério) dispara o Boggart Shenanigans duas vezes; Goblin comum, uma', () => {
  const e = cena({ campo: [[0, 'Gandalf the White'], [0, BS], [0, GC], [0, KR]], mao: [A] }); morre(e, GC); igual(40 - vida(e, 1), 1, 'Goblin comum: uma');
  morre(e, KR); igual(40 - vida(e, 1), 3, 'Krenko lendário: mais duas');
});
prova('Gandalf the White', 'controle: com Blood Artist, criatura lendária morrendo sem a Gandalf dispara uma vez só', () => {
  const e = cena({ campo: [[0, 'Blood Artist'], [0, KR]], mao: [A] }); morre(e, KR); igual(40 - vida(e, 1), 1, 'uma');
});

// ── família: "pode" (talvez) decidido pelo jogador ALVO quando o quem é {alvo: N} (CR 608.2d: quem a frase diz que pode) ──
// O quemDecide só reconhecia o quem em texto (alvoJogador, controlador…); o objeto {alvo: N} caía em quem conjurou.
/** turno do oponente: ele ataca com `quem` e eu fico com a prioridade com o ataque declarado (como em mesa-lote136) */
const ataqueDele = (cfg: any, quem: string[]) => {
  const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'atacantes');
  for (let g = 0; g < 40 && e.turno.passo === 'atacantes'; g++) {
    if (!e.perg) M.avancar(e); if (!e.perg) break; const p = e.perg;
    if (p.j === 0 && p.tipo === 'acao' && e.turno.combate?.atk?.length) return e;
    let k = -1; if (p.tipo === 'atacar') k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 0 && quem.includes(e.objs[o.id].n) && !(e.objs[o.id] as any)._ja);
    if (k >= 0) { (e.objs[p.ops[k].id] as any)._ja = true; M.responder(e, k); continue; }
    M.responder(e, Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')));
  }
  throw new Error('não cheguei na prioridade com o ataque declarado');
};
const ST = 'Settle the Wreckage', HG = 'Hill Giant', FO = 'Forest';
/** responde "pode buscar?" com `resp` anotando quem foi perguntado */
const anota = (quem: number[], resp: string) => (p: any) => { if (p.tipo === 'talvez') { quem.push(p.j); return p.ops.findIndex((o: any) => o.a === resp); } return p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1; };
prova('Settle the Wreckage', 'regra: "that player may search" — a pergunta vai ao jogador ALVO (j1); ele aceitando, a básica entra virada; recusando, nada', () => {
  const e = ataqueDele({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Wastes'), [1, HG]], mao: [[0, ST]] }, [HG]); e.por(1, FO, { zona: 'grimorio' });
  conj(e, ST); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); const q: number[] = []; resolveTudo(e, anota(q, 'sim'));
  igual(q, [1], 'quem decide é o alvo'); ok(naZona(e, 1, 'exilio').includes(HG), 'atacante exilado'); ok(e.campo.some((id: number) => e.objs[id].ctrl === 1 && e.objs[id].virada && ['Forest', 'Wastes'].includes(e.objs[id].n)), 'básica virada');
  const f = ataqueDele({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Wastes'), [1, HG]], mao: [[0, ST]] }, [HG]); const n0 = noCampo(f, 1).length;
  conj(f, ST); respE(f, (o: any) => o.a === 'alvo' && o.jog === 1); const r: number[] = []; resolveTudo(f, anota(r, 'nao')); igual(r, [1]); igual(noCampo(f, 1).length - n0, -1, 'recusou: só perdeu o atacante');
});
prova('Path to Exile', 'controle: "its controller may search" (quem: controlador) segue perguntando ao controlador da criatura exilada', () => {
  const e = cena({ campo: [[0, 'Plains'], [1, 'Grizzly Bears']], mao: [[0, 'Path to Exile']] }); e.perg = null; M.avancar(e); conj(e, 'Path to Exile');
  const q: number[] = []; resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : anota(q, 'sim')(p)); igual(q, [1]); igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']);
});
