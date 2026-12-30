// src/motor/testes/prova/mesa-wraith30-17.test.ts — WRAITHSEER nuvem 30/12: reaberta Vraska the Unseen (+1). Esperado: Oracle.
// Família: gatilho temporário "até seu próximo turno, sempre que uma criatura causar dano de combate a ESTE" (efeitoTemporario
// dura proximoTurnoSeu + gat ev dano combate recebe {este}). Consertado no v0.361 (FARSEER, mesa-farseer31); aqui a conferência.
import { prova, cena, M, igual, ok, objN, ativa, atacaCom, fecha, naZona, noCampo, resolveTudo } from './ajuda';

// Oracle: "+1: Until your next turn, whenever a creature deals combat damage to Vraska the Unseen, destroy that creature."
const VU = 'Vraska the Unseen';
const passa = (e: any) => M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a))));
const ateAtaqueDo = (e: any, j: number) => { for (let g = 0; g < 3000 && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } if (e.perg.tipo === 'atacar' && e.turno.ativo === j) return; passa(e); } throw new Error('não chegou ao ataque'); };
const ateFimCombate = (e: any) => { const n = e.turno.n; for (let g = 0; g < 3000 && !e.fim && e.turno.n === n && !['principal2', 'final'].includes(e.turno.passo); g++) { if (!e.perg) M.avancar(e); else passa(e); } };
const comMais1 = (campo: any[]) => {
  const e = cena({ campo: [[0, VU], ...campo] }); objN(e, 0, VU).marc.loyalty = 5;
  M.avancar(e); ativa(e, VU, 0); resolveTudo(e); igual(objN(e, 0, VU).marc.loyalty, 6, '+1'); return e;
};

prova(VU, 'controle (Oracle): depois do +1, o urso que dá dano de combate nela é destruído e ela perde 2', () => {
  const e = comMais1([[1, 'Grizzly Bears']]); ateAtaqueDo(e, 1); const u = objN(e, 1, 'Grizzly Bears'); u.doente = false;
  atacaCom(e, u, { o: objN(e, 0, VU).id }); fecha(e, 'atacar'); ateFimCombate(e);
  igual(objN(e, 0, VU).marc.loyalty, 4, 'levou 2'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'destruído');
});
prova(VU, 'regra (o "this" é só a Vraska): dano de combate em OUTRO planeswalker meu não destrói quem atacou', () => {
  const e = comMais1([[0, 'Garruk Wildspeaker'], [1, 'Grizzly Bears']]); objN(e, 0, 'Garruk Wildspeaker').marc.loyalty = 5;
  ateAtaqueDo(e, 1); const u = objN(e, 1, 'Grizzly Bears'); u.doente = false;
  atacaCom(e, u, { o: objN(e, 0, 'Garruk Wildspeaker').id }); fecha(e, 'atacar'); ateFimCombate(e);
  igual(objN(e, 0, 'Garruk Wildspeaker').marc.loyalty, 3, 'Garruk levou 2'); ok(noCampo(e, 1).includes('Grizzly Bears'), 'o urso fica');
  igual(objN(e, 0, VU).marc.loyalty, 6, 'Vraska intacta');
});
prova(VU, 'regra ("whenever" = cada criatura): duas criaturas dão dano nela no mesmo combate, as duas são destruídas', () => {
  const e = comMais1([[1, 'Grizzly Bears'], [1, 'Hill Giant']]); objN(e, 0, VU).marc.loyalty = 9;
  ateAtaqueDo(e, 1); const v = objN(e, 0, VU); for (const n of ['Grizzly Bears', 'Hill Giant']) { const c = objN(e, 1, n); c.doente = false; atacaCom(e, c, { o: v.id }); }
  fecha(e, 'atacar'); ateFimCombate(e);
  igual(objN(e, 0, VU).marc.loyalty, 4, 'levou 2+3'); const cem = naZona(e, 1, 'cemiterio');
  ok(cem.includes('Grizzly Bears') && cem.includes('Hill Giant'), 'as duas destruídas');
});
