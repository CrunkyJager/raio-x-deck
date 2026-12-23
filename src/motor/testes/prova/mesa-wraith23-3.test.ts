// src/motor/testes/prova/mesa-wraith23-3.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, ativa, alvoObj, resolveTudo, naZona, noCampo, terrenos } from './ajuda';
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

// ── família "quando este Equipamento se solta" (ev desanexa: M.soltarAnexo em todo lugar que solta; em desanexado) ──
const GE = 'Grafted Exoskeleton';
const prende = (e: any, x: any, t: any) => { x.anexo = { id: t.id, ts: t.ts }; e.vCamada = (e.vCamada || 0) + 1; };
prova(GE, 'equipar em outra: sacrifica a que levava; o Equipamento sair do campo: sacrifica a que leva; +2/+2 e infectar', () => {
  const e = cena({ campo: [[0, GE], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], ...terrenos(2, 0, 'Forest')] }); e.perg = null;
  const X = objN(e, 0, GE), urso = objN(e, 0, 'Grizzly Bears'), elfo = objN(e, 0, 'Llanowar Elves'); prende(e, X, urso);
  igual(M.poder(e, urso), 4, '+2/+2');
  ativa(e, GE, 0); alvoObj(e, 'Llanowar Elves'); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'o urso foi sacrificado'); ok(M.anexadoA(e, X)?.id === elfo.id, 'agora no elfo');
  M.mover(e, X.id, 'cemiterio'); e.perg = null; M.avancar(e); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'saiu: o elfo foi sacrificado');
});
prova('regra: "becomes unattached" (701.3d, 704.5n)', 'desanexar e a ação de estado disparam; a criatura que sai do campo não deixa nada a sacrificar', () => {
  const e = cena({ campo: [[0, GE], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.perg = null;
  const X = objN(e, 0, GE), urso = objN(e, 0, 'Grizzly Bears'), elfo = objN(e, 0, 'Llanowar Elves');
  ok(M.fxSuportado([{ op: 'sacrificar', em: 'desanexado' }]), 'aceito');
  prende(e, X, urso); M.executar(e, { op: 'desanexar', em: 'este' }, { voce: 0, este: X.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  M.avancar(e); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'desanexar: sacrifica');
  prende(e, X, elfo); M.mover(e, elfo.id, 'exilio'); e.perg = null; M.avancar(e); resolveTudo(e);
  igual(noCampo(e, 0), [GE], 'o elfo saiu; o Equipamento fica (nada a sacrificar)'); ok(!X.anexo, 'solto pela ação de estado');
});
