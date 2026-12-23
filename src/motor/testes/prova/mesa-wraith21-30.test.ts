// src/motor/testes/prova/mesa-wraith21-30.test.ts — WRAITHSEER nuvem 21/12 (faltas 21-30): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const IS = 'Island';

// ── família "o oponente pula o turno extra" (subst turnoExtra já existia: Trouble in Pairs) ──
const SH = 'Stranglehold';
prova(SH, 'If an opponent would begin an extra turn, that player skips that turn instead (o meu não)', () => {
  for (const [quem, pula] of [[1, true], [0, false]] as const) {
    const e = cena({ campo: [[0, SH]] }); (e.turnosExtra ||= []).push(quem);
    igual(M.pulaTurnoExtra(e, quem), pula, 'jogador ' + quem);
  }
  const s = cena({ campo: [] }); igual(M.pulaTurnoExtra(s, 1), false, 'controle: sem o encantamento ninguém pula');
});
prova(SH, 'Your opponents can\'t search libraries (o que já saía certo)', () => {
  ok(JSON.stringify(M.dadoDe(cena({ campo: [[0, SH]] }), objN(cena({ campo: [[0, SH]] }), 0, SH)).est).includes('oponentesNaoProcuram'));
});

// ── família warp (palavra dobra já existia: Haliya) ──
const SV = 'Starfield Vocalist';
prova(SV, 'Warp {1}{U}: com só duas Ilhas entra pela dobra e é exilada no próximo final', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS)], mao: [[0, SV]] }); conjura(e, SV);
  ok(noCampo(e, 0).includes(SV), 'entrou por {1}{U}'); andaAte(e, 'final'); andaAte(e, 'limpeza');
  ok(naZona(e, 0, 'exilio').includes(SV), 'exilada no final');
});
prova(SV, 'controle: com {3}{U} pode conjurar pelo custo cheio e ficar', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS)], mao: [[0, SV]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SV);
  resolveTudo(e, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1);
  andaAte(e, 'final'); andaAte(e, 'limpeza'); ok(noCampo(e, 0).includes(SV), 'pelo custo cheio fica');
});

