// src/motor/testes/prova/mesa-reprova51.test.ts — EXARCH nuvem 23/12: ângulos extras das cartas consertadas (3 jogadores, controlador diferente).
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, resolveTudo, naZona, noCampo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

const GE = 'Grafted Exoskeleton';
prova(GE, 'preso à criatura do OPONENTE e desanexado: só quem controla sacrifica, a criatura dele fica', () => {
  const e = cena({ campo: [[0, GE], [1, 'Grizzly Bears']] }); e.perg = null;
  const X = objN(e, 0, GE), urso = objN(e, 1, 'Grizzly Bears');
  X.anexo = { id: urso.id, ts: urso.ts }; e.vCamada = (e.vCamada || 0) + 1;
  M.executar(e, { op: 'desanexar', em: 'este' }, { voce: 0, este: X.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  M.avancar(e); resolveTudo(e);
  ok(!naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'o Urso do oponente não pode ser sacrificado por mim');
});

prova('Virtue of Strength // Garenbrig Growth', 'três jogadores: a Floresta do oponente (sem o encantamento dele) rende só G', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Virtue of Strength'], [1, 'Forest'], [0, 'Forest']] });
  const f1 = objN(e, 1, 'Forest'); M.ativarMana(e, 1, f1.id, 0);
  igual(e.jogs[1].reserva.G, 1, 'oponente: 1');
  const f0 = objN(e, 0, 'Forest'); M.ativarMana(e, 0, f0.id, 0);
  igual(e.jogs[0].reserva.G, 3, 'eu: 3');
});

prova('Failure // Comply', 'três jogadores: os dois oponentes ficam sem conjurar o nome; eu posso', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Plains'], [0, 'Failure', { zona: 'cemiterio' }]], mao: [[1, 'Lightning Bolt'], [2, 'Lightning Bolt'], [0, 'Lightning Bolt']] }); M.avancar(e);
  for (let g = 0; g < 20 && !(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Failure')); g++) { if (e.perg) break; M.avancar(e); }
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Failure' && o.face !== 'esq'); ok(k >= 0, 'Comply oferecida');
  M.responder(e, k);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ctx?.o === 'nome' ? p.ops.findIndex((o: any) => o.v === 'Lightning Bolt') : -1);
  const mao = (j: number) => e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === 'Lightning Bolt')!];
  ok(M.naoConjura(e, 1, mao(1)) && M.naoConjura(e, 2, mao(2)), 'ambos os oponentes bloqueados'); ok(!M.naoConjura(e, 0, mao(0)), 'eu posso');
});
void reprovada; void noCampo;
