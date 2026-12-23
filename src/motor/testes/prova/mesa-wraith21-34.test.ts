// src/motor/testes/prova/mesa-wraith21-34.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, ativa, ate, atacaCom, fecha, andaAte, resolveTudo } from './ajuda';
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// ── família "a vida que AQUELE jogador perdeu neste turno" (contagem turno/vidaPerdida com quem 'doEvento') ──
const LO = 'Lolth, Spider Queen';
const comEmblema = (atacantes: string[], vidaPerdidaAntes = 0) => {
  const e = cena({ campo: [[0, LO], ...atacantes.map(n => [0, n])] }); const l = objN(e, 0, LO); (l.marc as any).loyalty = 8;
  M.avancar(e); ativa(e, LO, 2); resolveTudo(e);
  if (vidaPerdidaAntes) M.perderVida(e, 1, vidaPerdidaAntes);
  ate(e, 'atacar'); for (const id of e.campo.filter((k: number) => atacantes.includes(e.objs[k].n))) atacaCom(e, e.objs[id], { jog: 1 });
  fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); resolveTudo(e); return e;
};
prova(LO, '−8: emblema — oponente que leva 2 de combate de uma criatura sua perde mais 6 (total 8 no turno)', () => {
  const e = comEmblema(['Grizzly Bears']); igual(e.jogs[1].vida, 40 - 8);
});
prova(LO, '−8: duas criaturas no mesmo dano de combate disparam uma vez só (total 8, não 14)', () => {
  const e = comEmblema(['Grizzly Bears', 'Hill Giant']); igual(e.jogs[1].vida, 40 - 8);
});
prova(LO, '−8: se ele já perdeu 8 ou mais neste turno, não perde nada a mais', () => {
  const e = comEmblema(['Grizzly Bears'], 7); igual(e.jogs[1].vida, 40 - 7 - 2);
});
prova('regra: vida perdida pelo jogador do evento (contagem quem doEvento)', 'controle: sem o −8 o urso tira só 2', () => {
  const e = cena({ campo: [[0, LO], [0, 'Grizzly Bears']] }); M.avancar(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); resolveTudo(e);
  igual(e.jogs[1].vida, 38);
});
