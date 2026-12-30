// src/motor/testes/prova/mesa-wraith30-26.test.ts — WRAITHSEER nuvem 30/12: reprovadas do EXARCH consertadas pela causa. Esperado: Oracle.
// Família adaptar (701.46): op adaptar N (só põe se não há +1/+1) e proximaAdaptacaoLivre (fx/adaptar.ts) — Biomancer's Familiar.
import { prova, cena, M, ok, igual, objN, resolveTudo, ativa, alvoObj, mais1, conj, andaAte, ate, atacaCom, fecha } from './ajuda';
const GB = 'Grizzly Bears';
const adapta = (e: any, o: any, q = 2) => M.executar(e, { op: 'adaptar', qtd: q } as any, { voce: o.ctrl, este: o.id, alvos: [], lki: {} } as any, null);

// ───────── Biomancer's Familiar: "{T}: The next time target creature adapts this turn, it adapts as though it had no +1/+1 counters on it."
const BF = "Biomancer's Familiar";
prova(BF, 'regra (701.46a): adaptar N põe N marcadores +1/+1 só se a criatura não tem nenhum; com marcador não faz nada', () => {
  const e = cena({ campo: [[0, GB]] }); const o = objN(e, 0, GB);
  adapta(e, o); igual(mais1(o), 2, 'sem marcador: adapta'); adapta(e, o); igual(mais1(o), 2, 'já tem: não adapta de novo');
});
prova(BF, 'Oracle: {T} na criatura alvo — a próxima adaptação deste turno ignora os marcadores (uma vez só)', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); const o = objN(e, 0, GB); o.marc = { '+1/+1': 1 } as any; objN(e, 0, BF).doente = false;
  ativa(e, BF); alvoObj(e, GB); resolveTudo(e); ok(objN(e, 0, BF).virada, 'o Familiar virou');
  adapta(e, o, 3); igual(mais1(o), 4, 'adaptou como se não tivesse: 1 + 3'); adapta(e, o, 3); igual(mais1(o), 4, 'a segunda não ganha');
});
prova(BF, 'Oracle: "this turn" — no turno seguinte a marca não vale mais', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); const o = objN(e, 0, GB); o.marc = { '+1/+1': 1 } as any; objN(e, 0, BF).doente = false;
  ativa(e, BF); alvoObj(e, GB); resolveTudo(e); e.turno.n += 1; adapta(e, o, 3); igual(mais1(o), 1, 'não adaptou');
});

// Família controle e entrada: subst entra muda.ctrl 'oponenteEscolhido' (entrada.ts M.ctrlNaEntrada, 614.12) e atv qualquerJogador
// (pilha/prioridade.ts, 602.2: quem ativa paga e controla a habilidade) — Xantcha, Sleeper Agent.
// ───────── Xantcha: "Xantcha enters under the control of an opponent of your choice. Xantcha attacks each combat if able and can't attack its
//   owner or planeswalkers its owner controls. {3}: Xantcha's controller loses 2 life and you draw a card. Any player may activate this ability."
const pronto = (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto');
const ateTurno = (e: any, j: number, passo: string) => {   // como em mesa-wraith30-23: os outros combates passam sem atacar
  const resp = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? pronto(p) : -1;
  for (let g = 0; g < 12 && !(e.turno.ativo === j && e.turno.passo === passo); g++)
    if (e.turno.passo === passo) andaAte(e, passo === 'final' ? 'manutencao' : 'final', resp); else andaAte(e, passo, resp);
  igual([e.turno.ativo, e.turno.passo], [j, passo], 'chegou no turno');
};
const XA = 'Xantcha, Sleeper Agent', JB = 'Jace Beleren';
const xantcha = (escolhe: number, extra: any[] = [], jogs = 3) => {
  const e = cena({ jogs, campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain'], ...extra], mao: [[0, XA]] }); e.perg = null!; M.avancar(e);
  conj(e, XA); resolveTudo(e, (p: any) => p.ops.some((o: any) => o.a === 'jogador') ? p.ops.findIndex((o: any) => o.jog === escolhe) : -1); return e;
};
prova(XA, 'regra (614.12): entra já sob o controle do oponente escolhido — sem gatilho na pilha', () => {
  const e = xantcha(2); const o = objN(e, 2, XA); ok(o, 'o jogador 2 controla'); igual(o.dono, 0, 'o dono segue sendo eu'); igual(e.pilha.length, 0, 'nada na pilha');
});
prova(XA, 'Oracle: ataca todo combate, mas nunca o dono nem os planeswalkers do dono — vai no outro oponente', () => {
  const e = xantcha(1, [[0, JB]]); const o = objN(e, 1, XA); o.doente = false; o.entrouT = -1;
  ateTurno(e, 1, 'final');   // o combate do jogador 1 passa com "pronto": o "attacks each combat if able" declara a Xantcha
  igual(e.jogs.map((j: any) => j.vida), [40, 40, 35], 'só o jogador 2 levou os 5'); igual(objN(e, 0, JB).marc.loyalty, 3, 'o Jace do dono intacto');
});
prova(XA, 'Oracle: em mesa de dois, o único oponente do controlador é o dono — a Xantcha não ataca ninguém', () => {
  const e = xantcha(1, [[0, JB]], 2); const o = objN(e, 1, XA); o.doente = false; o.entrouT = -1; const v0 = e.jogs[0].vida;
  ateTurno(e, 1, 'final'); igual(e.jogs[0].vida, v0, 'o dono não levou dano'); igual(objN(e, 0, JB).marc.loyalty, 3, 'nem o Jace');
});
prova(XA, 'Oracle: qualquer jogador ativa {3} — o dono (não controlador) paga, o controlador perde 2 e quem ativou compra', () => {
  const e = xantcha(1, [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']]); const v1 = e.jogs[1].vida, v0 = e.jogs[0].vida, m0 = e.jogs[0].zonas.mao.length;
  e.perg = null!; M.avancar(e); ativa(e, XA); resolveTudo(e);
  igual(e.jogs[1].vida, v1 - 2, 'o controlador perdeu 2'); igual(e.jogs[0].vida, v0, 'eu não perco'); igual(e.jogs[0].zonas.mao.length, m0 + 1, 'eu comprei');
});
