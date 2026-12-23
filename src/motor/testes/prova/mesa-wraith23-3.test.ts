// src/motor/testes/prova/mesa-wraith23-3.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ctxDe = (e: any, o: any) => ({ voce: o.ctrl, este: o.id, alvos: [], ilegal: {}, lki: {} });
const semPergunta = () => ({ a: 'nao' });

// ── família "imposto de ataque com prazo" (efeitoTemporario est ataqueCusta: custoCombate lê também o e.efTemp) ──
const SY = 'Summon: Yojimbo';
prova(SY, 'II/III: até seu próximo turno, criatura que ataca você paga {2}; a outro jogador não; no seu turno acaba', () => {
  const e = cena({ campo: [[0, SY]], jogadores: 3 }); e.perg = null; const Y = objN(e, 0, SY);
  const urso = e.por(1, 'Grizzly Bears'), caps = M.dadoDe(e, Y).gat.filter((g: any) => g.ev === 'capitulo').map((g: any) => g.n);
  igual(caps, [1, 2, 3, 4], 'os 4 capítulos escritos');
  igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 0 }), { g: 0, p: [] }, 'antes do II: livre');
  const II = M.dadoDe(e, Y).gat.find((g: any) => g.n === 2); ok(M.fxSuportado(II.fx), 'aceito');
  for (const f of II.fx) M.executar(e, f, ctxDe(e, Y), semPergunta);
  igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 0 }), { g: 2, p: [] }, 'atacar você: {2}');
  M.mover(e, Y.id, 'cemiterio'); igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 0 }), { g: 2, p: [] }, 'vale mesmo com a Saga fora (611.2b)');
  M.fimProxTurno(e, 0); igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 0 }), { g: 0, p: [] }, 'seu próximo turno: acabou');
});
prova('regra: imposto de ataque com prazo (508.1d, 611.2b)', 'efeitoTemporario ataqueCusta soma com a estática no campo (Ghostly Prison) e o "você" é quem o criou', () => {
  const e = cena({ campo: [[0, 'Ghostly Prison']] }); e.perg = null; const urso = e.por(1, 'Grizzly Bears');
  const f = { op: 'efeitoTemporario', quem: 'voce', dura: 'proximoTurnoSeu', est: [{ modo: 'ataqueCusta', afeta: { tipo: ['Creature'], zona: 'campo' }, contra: { jog: 'voce' }, custo: { g: 2 } }] };
  ok(M.fxSuportado([f]), 'aceito'); ok(!M.fxSuportado([{ ...f, est: [{ ...f.est[0], contra: { jog: 'cadaOponente' } }] }]), 'contra outro: não aceito');
  M.executar(e, f, ctxDe(e, objN(e, 0, 'Ghostly Prison')), semPergunta);
  igual(M.custoCombate(e, 'ataqueCusta', urso, { jog: 0 }), { g: 4, p: [] }, '{2} da Prison + {2} do efeito');
  igual(M.custoCombate(e, 'ataqueCusta', e.por(0, 'Grizzly Bears'), { jog: 1 }), { g: 0, p: [] }, 'atacar o oponente: livre');
});

