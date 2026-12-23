// src/motor/testes/prova/mesa-wraith21-35.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, objN, resolveTudo, conj, naZona, ate, atacaCom, fecha, alvoObj } from './ajuda';
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const cincoCores = () => ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(t => [0, t]);
const escolheJogar = (e: any, nome: string | null) => (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => nome === null ? o.a === 'nenhum' : o.a === 'jogar' && e.objs[o.id].n === nome) : -1;

// ── família "exila do topo e escolhe UMA das exiladas" (cavar ateAchar + jogar qtd 1/um: "you may cast one of them … put the other into your hand"; "choose one of them. You may play that card") ──
const IA = 'Invasion of Alara';
const comInvasao = (nome: string | null) => {
  const e = cena({ campo: cincoCores(), mao: [[0, IA]] });
  for (const n of ['Hill Giant', 'Forest', 'Divination', 'Craterhoof Behemoth']) e.por(0, n, { zona: 'grimorio' });   // topo: Craterhoof (vm 8), Divination, Forest, Hill Giant
  M.avancar(e); conj(e, IA); resolveTudo(e, escolheJogar(e, nome)); return e;
};
prova(IA, 'exila até duas não-terreno de VM ≤ 4 (Divination e Hill Giant); conjura o Hill Giant de graça, Divination vai para a mão, Craterhoof e Forest ao fundo', () => {
  const e = comInvasao('Hill Giant');
  ok(objN(e, 0, 'Hill Giant'), 'Hill Giant no campo'); ok(naZona(e, 0, 'mao').includes('Divination'), 'Divination na mão');
  const g = naZona(e, 0, 'grimorio'); igual([g.slice(0, 2).sort(), naZona(e, 0, 'exilio')], [['Craterhoof Behemoth', 'Forest'], []]);
});
prova(IA, 'sem conjurar nenhuma: uma vai para a mão e a outra ao fundo com as outras (nada fica no exílio)', () => {
  const e = comInvasao(null);
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Hill Giant'));
  igual([naZona(e, 0, 'mao').filter((n: string) => n === 'Hill Giant' || n === 'Divination').length, naZona(e, 0, 'grimorio').slice(0, 3).filter((n: string) => n !== 'Wastes').length, naZona(e, 0, 'exilio')], [1, 3, []]);
});
const JY = 'Jaya, Fiery Negotiator';
prova(JY, '−1: exila as duas do topo, escolhe uma; só essa pode ser jogada neste turno', () => {
  const e = cena({ campo: [[0, JY]] });
  for (const n of ['Grizzly Bears', 'Hill Giant']) e.por(0, n, { zona: 'grimorio' });
  const o = objN(e, 0, JY); M.avancar(e);
  const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && x.id === o.id && x.k === 1); ok(k >= 0, 'ativa −1'); M.responder(e, k);
  resolveTudo(e, (p: any) => p.tipo === 'um' ? p.ops.findIndex((x: any) => e.objs[x.id].n === 'Hill Giant') : -1);
  const ex = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]);
  igual(ex.map((x: any) => x.n).sort(), ['Grizzly Bears', 'Hill Giant']);
  igual(ex.filter((x: any) => (e.permJogar || []).some((p: any) => p.id === x.id && p.ts === x.ts)).map((x: any) => x.n), ['Hill Giant']);
});
prova('regra: cavar até achar N que batem', 'controle: o terreno e a de VM alto no caminho não contam e não ficam no exílio', () => {
  const e = comInvasao('Hill Giant'); ok(!naZona(e, 0, 'exilio').includes('Craterhoof Behemoth'));
});
