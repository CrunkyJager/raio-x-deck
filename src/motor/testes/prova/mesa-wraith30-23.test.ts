// src/motor/testes/prova/mesa-wraith30-23.test.ts — WRAITHSEER nuvem 30/12: cartas com "falta", conserto pela causa.
// Família 1 (restrições de ataque e dano de combate a você): efeitoTemporario naoPodeAtacar com filtro + contra 'voce' e o ctrl 'cadaAtual'
//   preso no jogador da vez (fx/temporario.ts); atacaComDefensor contra 'atacouVoceUltimoTurno' (J.atacouUlt, fx/ataque.ts); filtro
//   feriuVoceEmCombateNoTurno (fx/dano-turno.ts). Orzhov Advokist, Weathered Sentinels, Witch-king of Angmar.
// Família 2 (prevenção e redireção de dano): o 'depois' da prevenção conhece o evento (em/quem doEvento = a fonte e quem a controla) e pode
//   causar dano (substdano.ts) — Comeuppance; alvo escolhido pelo controlador de outro alvo (escolheCtrlDe, pilha/escolher.ts) — Mogg Assassin.
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, andaAte, ate, fecha, respE, naZona, conj, resolveTudo } from './ajuda';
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

// ───────── Comeuppance: "Prevent all damage that would be dealt this turn to you and planeswalkers you control by sources you don't control.
// If damage from a creature source is prevented this way, Comeuppance deals that much damage to that creature. If damage from a noncreature
// source is prevented this way, Comeuppance deals that much damage to the source's controller."
const CU = 'Comeuppance';
const comCU = (campo: any[]) => { const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], ...campo], mao: [[0, CU], A] });
  e.perg = null; M.avancar(e); conj(e, CU); resolveTudo(e); return e; };
/** a fonte (do oponente) causa q de dano a mim, como um efeito dela */
const fonteBate = (e: any, n: string, q: number, quem: any = 'cadaOponente') => { const F = objN(e, 1, n);
  M.executar(e, { op: 'dano', quem, qtd: q }, { voce: 1, este: F.id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]); M.abe(e); };
prova(CU, 'regra: o depois da prevenção conhece a fonte (doEvento) e o controlador dela (controladorDoEvento)', () => {
  const e = comCU([[1, GB]]); const t = e.efTemp.find((x: any) => x.n === CU); ok(t && t.subst.every((x: any) => x.depois?.length === 2), 'efeito com depois');
});
prova(CU, 'dano de uma criatura do oponente em mim é prevenido e a Comeuppance causa o mesmo dano a ela (3 no Urso 2/2: morre)', () => {
  const e = comCU([[1, GB]]); fonteBate(e, GB, 3); igual(e.jogs[0].vida, 40, 'prevenido'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso morreu');
  igual(e.jogs[1].vida, 40, 'o controlador não leva');
});
prova(CU, 'dano de fonte que não é criatura (um terreno do oponente) é prevenido e vai ao controlador da fonte', () => {
  const e = comCU([[1, 'Mountain']]); fonteBate(e, 'Mountain', 3); igual(e.jogs[0].vida, 40, 'prevenido'); igual(e.jogs[1].vida, 37, 'o oponente levou 3');
});
prova(CU, 'dano no meu planeswalker também é prevenido e devolvido; fonte minha não é prevenida', () => {
  const e = comCU([[1, HG], [0, 'Chandra, Torch of Defiance', { obj: { marc: { loyalty: 4 } } }]]); const ch = objN(e, 0, 'Chandra, Torch of Defiance');
  fonteBate(e, HG, 2, 'cadaOponente'); igual(ch.marc.loyalty, 4, 'ninguém mirou a Chandra ainda');
  M.executar(e, { op: 'dano', em: { todos: { tipo: ['Planeswalker'], zona: 'campo' } }, qtd: 2 }, { voce: 1, este: objN(e, 1, HG).id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]);
  igual(ch.marc.loyalty, 4, 'prevenido na Chandra'); igual(objN(e, 1, HG).dano, 4, 'o Gigante levou 2 + 2');
  const f = comCU([[0, GB]]); M.executar(f, { op: 'dano', quem: 'voce', qtd: 2 }, { voce: 0, este: objN(f, 0, GB).id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]);
  igual(f.jogs[0].vida, 38, 'fonte minha: não previne');
});

// ───────── Mogg Assassin: "{T}: You choose target creature an opponent controls, and that opponent chooses target creature. Flip a coin. If you
// win the flip, destroy the creature you chose. If you lose the flip, destroy the creature your opponent chose."
const MA = 'Mogg Assassin';
const comMoeda = (ganha: boolean, fn: () => void) => { const a = M.aleat; M.aleat = () => (ganha ? 0.9 : 0.1); try { fn(); } finally { M.aleat = a; } };
/** ativa a Mogg; o alvo 0 é meu (HG do jogador 2), o alvo 1 o oponente dono do alvo 0 escolhe (meu Urso); quem: os jogadores perguntados */
const assassina = (ganha: boolean) => {
  const e = cena({ jogs: 3, campo: [[0, MA], [0, GB], [1, SA], [2, HG]], mao: [A] }); const quem: number[] = [];
  comMoeda(ganha, () => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === MA);
    resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; quem.push(p.j); const n = p.ctx?.i === 1 || quem.length === 2 ? GB : HG;
      return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); }); });
  return { e, quem };
};
prova(MA, 'regra: escolheCtrlDe 0 — quem escolhe o segundo alvo é o controlador do primeiro (o jogador 2, não o 1 nem eu)', () => {
  const { quem } = assassina(true); igual(quem, [0, 2], 'eu escolho o primeiro, o jogador 2 o segundo');
});
prova(MA, 'ganhei a moeda: destrói a criatura que eu escolhi (Gigante do jogador 2); perdi: a que o oponente escolheu (meu Urso)', () => {
  const g = assassina(true).e; ok(naZona(g, 2, 'cemiterio').includes(HG), 'Gigante destruído'); ok(objN(g, 0, GB), 'Urso fica');
  const p = assassina(false).e; ok(naZona(p, 0, 'cemiterio').includes(GB), 'Urso destruído'); ok(objN(p, 2, HG), 'Gigante fica');
});
