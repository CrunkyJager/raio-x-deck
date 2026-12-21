// src/motor/testes/prova/mesa-wraith21-24.test.ts — WRAITHSEER nuvem 21/12: cartas com "falta" consertadas por família
// (Frenzied Baloth, …). O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena, M, ok, igual, objN, ate, atacaCom, fecha, andaAte } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const efTempDe = (n: string) => { const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; }; return ach(M.carta(n)); };
/** o oponente (1) já resolveu o Fog/Spore Frog: "prevent all combat damage that would be dealt this turn" */
const nevoa = (e: any) => M.executar(e, efTempDe('Spore Frog'), { voce: 1, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null as any);
const ataqueCom = (n: string, extra: any[] = []) => {
  const e = cena({ campo: [[0, n], ...extra] }); e.pend = []; nevoa(e); const v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); return v1 - vida(e, 1);
};

// ───────── Frenzied Baloth (família: "combat damage can't be prevented" = estática danoNaoPrevenivel soCombate/por no campo)
const FB = 'Frenzied Baloth';
prova(FB, '"Combat damage can\'t be prevented": com o Spore Frog do oponente, o Baloth (pressa) causa os 3 de combate', () => {
  igual(ataqueCom(FB), 3, 'dano de combate não prevenido');
});
prova(FB, 'controle: um Urso atacando com o mesmo Spore Frog é prevenido', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); ok(!M.danoNaoPrevenivel(e, true), 'sem estática');
  igual(ataqueCom('Grizzly Bears'), 0, 'prevenido');
});
prova('Questing Beast', '"Combat damage that would be dealt by creatures you control can\'t be prevented": o Urso também passa pela névoa', () => {
  const e = cena({ campo: [[0, 'Questing Beast'], [0, 'Grizzly Bears']] }); e.pend = []; nevoa(e); const v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(v1 - vida(e, 1), 2, 'Urso causa 2');
});

