// src/motor/testes/prova/mesa-wraith21-31.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, resolveTudo, objN, respE, terrenos, mais1, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };

// ── família "another target player" (alvo exceto 'doEvento': não o jogador que fez o evento) ──
const LP = 'The Lord of Pain';
prova(LP, 'você conjura a 1ª mágica do turno: o dano igual ao VM vai a outro jogador, nunca a você', () => {
  const e = cena({ campo: [[0, LP], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  conjura(e, 'Grizzly Bears'); igual([e.jogs[0].vida, e.jogs[1].vida], [v0, v1 - 2]);
});
prova('regra: alvo jogador exceto doEvento (115.1, "another target player")', 'o jogador do evento não é alvo legal; os outros são', () => {
  const e = cena({ campo: [[0, LP]] }); const a = { f: 'jogador', exceto: 'doEvento' }, ctx = { voce: 0, este: objN(e, 0, LP).id, ev: { ev: 'conjura', j: 1 } };
  ok(M.alvoSuportado(a), 'aceito no formato');
  igual([M.alvoLegal(e, a, { jog: 1 }, ctx), M.alvoLegal(e, a, { jog: 0 }, ctx)], [false, true]);
});
