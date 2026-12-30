// src/motor/testes/prova/mesa-wraith30-23.test.ts — WRAITHSEER nuvem 30/12: cartas com "falta", conserto pela causa.
// Família 1 (restrições de ataque e dano de combate a você): efeitoTemporario naoPodeAtacar com filtro + contra 'voce' e o ctrl 'cadaAtual'
//   preso no jogador da vez (fx/temporario.ts); atacaComDefensor contra 'atacouVoceUltimoTurno' (J.atacouUlt, fx/ataque.ts); filtro
//   feriuVoceEmCombateNoTurno (fx/dano-turno.ts). Orzhov Advokist, Weathered Sentinels, Witch-king of Angmar.
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, andaAte, ate, fecha, respE, naZona } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel';
const pronto = (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto');
const semCombate = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? pronto(p) : -1;
/** anda até o passo no turno de j (os outros combates passam sem atacar/bloquear; f responde o resto) */
const ateTurno = (e: any, j: number, passo: string, f = (_p: any) => -1) => {
  for (let g = 0; g < 12 && !(e.turno.ativo === j && e.turno.passo === passo); g++) {
    const resp = (p: any) => { const k = f(p); return k >= 0 ? k : semCombate(p); };
    if (e.turno.passo === passo) andaAte(e, passo === 'final' ? 'manutencao' : 'final', resp); else andaAte(e, passo, resp);
  }
  igual([e.turno.ativo, e.turno.passo], [j, passo], 'chegou no turno');
};
/** no turno de j, os alvos que a criatura n pode atacar (jogadores) */
const alvosDe = (e: any, n: string, j: number) => { ateTurno(e, j, 'principal1'); e.jogs[j].zonas.mao.length = 0; ate(e, 'atacar');
  return [...new Set(e.perg.ops.filter((o: any) => o.a === 'atacar' && e.objs[o.id].n === n && o.jog !== undefined).map((o: any) => o.jog))].sort(); };
/** no turno de j, ataca com as criaturas nomeadas (todas em alvo) e passa os bloqueios */
const atacaTudo = (e: any, j: number, ns: string[], alvo: number) => { ateTurno(e, j, 'principal1'); e.jogs[j].zonas.mao.length = 0; ate(e, 'atacar');
  for (const n of ns) respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === n && o.jog === alvo); fecha(e, 'atacar'); };

// ───────── Orzhov Advokist: "If a player does, creatures that player controls can't attack you or planeswalkers you control until your next turn"
const OA = 'Orzhov Advokist';
const advokist = (sim: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, OA], [1, GB], [2, HG]], mao: [A] });
  ateTurno(e, 2, 'principal1'); ateTurno(e, 0, 'principal1', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim.includes(p.j) ? 'sim' : 'nao')) : -1);
  return e;
};
prova(OA, 'regra: naoPodeAtacar com filtro ctrl cadaAtual num efeitoTemporario dentro do repetirCada fica preso no jogador da vez (611.2c)', () => {
  const e = advokist([1]); const t = (e.efTemp || []).find((x: any) => x.est.some((s: any) => s.modo === 'naoPodeAtacar'));
  ok(t, 'o efeito existe'); igual(t.est[0].afeta.ctrl, 'jog1', 'preso no jogador 1'); igual(t.fim, 0, 'até o meu próximo turno');
});
prova(OA, 'quem pôs os marcadores (jogador 1) não ataca a mim, só o jogador 2; quem recusou (jogador 2) ainda me ataca', () => {
  const e = advokist([1]); igual(e.objs[objN(e, 1, GB).id].marc['+1/+1'], 2, 'o Urso ganhou 2 marcadores');
  ok(!objN(e, 2, HG).marc['+1/+1'], 'o Gigante não'); igual(alvosDe(e, GB, 1), [2], 'o Urso só ataca o jogador 2');
  igual(alvosDe(e, HG, 2), [0, 1], 'o jogador 2 ataca qualquer um');
});
prova(OA, 'a restrição acaba no começo do meu próximo turno', () => {
  const e = advokist([1]); ateTurno(e, 0, 'manutencao', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  ok(!(e.efTemp || []).some((x: any) => x.est.some((s: any) => s.modo === 'naoPodeAtacar')), 'o efeito acabou');
});

// ───────── Weathered Sentinels: "can attack players who attacked you during their last turn as though it didn't have defender"
const WS = 'Weathered Sentinels';
prova(WS, 'regra: atacaComDefensor contra atacouVoceUltimoTurno — sem ninguém ter me atacado, o defensor segura', () => {
  const e = cena({ jogs: 3, campo: [[0, WS], [1, GB], [2, HG]], mao: [A] }); ateTurno(e, 2, 'final'); igual(alvosDe(e, WS, 0), [], 'não ataca ninguém');
});
prova(WS, 'o jogador 1 me atacou no turno dele: a Sentinela ataca só o jogador 1 (não o 2, que não atacou)', () => {
  const e = cena({ jogs: 3, campo: [[0, WS], [1, GB], [2, HG]], mao: [A] });
  atacaTudo(e, 1, [GB], 0); ateTurno(e, 2, 'final'); igual(alvosDe(e, WS, 0), [1], 'só o jogador 1');
});
prova(WS, 'quem atacou outro jogador (não a mim) não libera a Sentinela', () => {
  const e = cena({ jogs: 3, campo: [[0, WS], [1, GB], [2, HG]], mao: [A] });
  atacaTudo(e, 1, [GB], 2); ateTurno(e, 2, 'final'); igual(alvosDe(e, WS, 0), [], 'ninguém me atacou');
});

// ───────── Witch-king of Angmar: "Whenever one or more creatures deal combat damage to you, each opponent sacrifices a creature of their
// choice that dealt combat damage to you this turn. The Ring tempts you."
const WK = 'Witch-king of Angmar';
prova(WK, 'regra: filtro feriuVoceEmCombateNoTurno — só a criatura que causou dano de COMBATE a mim neste turno', () => {
  const e = cena({ campo: [[0, WK], [1, GB], [1, SA]], mao: [A] }); const b = objN(e, 1, GB), s = objN(e, 1, SA);
  b.feriuJog = { t: e.turno.n, ts: b.ts, js: [0], jc: [0] }; s.feriuJog = { t: e.turno.n, ts: s.ts, js: [0], jc: [] };
  const f = { tipo: ['Creature'], zona: 'campo', feriuVoceEmCombateNoTurno: true }, ctx = { voce: 0, este: objN(e, 0, WK).id };
  ok(M.bate(e, b, f, ctx), 'o Urso (combate) bate'); ok(!M.bate(e, s, f, ctx), 'a Anjo (dano fora de combate) não');
});
prova(WK, 'o oponente me ataca com Urso e Gigante (a Anjo fica): ele sacrifica um dos dois, nunca a Anjo; o Anel me tenta uma vez', () => {
  const e = cena({ campo: [[0, WK], [1, GB], [1, HG], [1, SA]], mao: [A] }); objN(e, 0, WK).virada = true;   // não bloqueia
  atacaTudo(e, 1, [GB, HG], 0); andaAte(e, 'final', semCombate);
  igual(e.jogs[0].vida, 40 - 5, 'levei 2 + 3'); const cem = naZona(e, 1, 'cemiterio');
  igual(cem.length, 1, 'sacrificou uma'); ok(cem[0] === GB || cem[0] === HG, 'uma das que me feriram'); ok(objN(e, 1, SA), 'a Anjo fica');
  igual(e.jogs[0].anel?.n, 1, 'o Anel me tentou uma vez (um disparo pelo lote de dano)');
});

// ───────── Jeska, Thrice Reborn: lealdade inicial por comandante conjurado, 0 (dano de combate triplicado) e −X ficam para depois
reprovada('Jeska, Thrice Reborn', 'lealdade inicial, 0 e −X', 'três peças sem ligação com esta família: contagem de comandantes conjurados da zona de comando (903.8) para a lealdade inicial, substituição de dano "triplicado até seu próximo turno" presa à criatura alvo e habilidade −X com até três alvos; fica o falta', () => {});

