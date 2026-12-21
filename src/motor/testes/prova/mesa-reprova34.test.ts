// src/motor/testes/prova/mesa-reprova34.test.ts — EXARCH nuvem 21/12: ângulos que faltavam nas cartas consertadas (R34).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, mana, resolveTudo, naZona, noCampo, objN, terrenos, conj, andaAte, ate, atacaCom, fecha, respE, podeConjurar } from './ajuda';

const A: any = [0, 'Ornithopter'];
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const nomeN = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n && (j === undefined || e.objs[o.o ?? o.id].ctrl === j));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const escolheX = (v: number) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
/** anda (passando prioridade, agente básico nas perguntas) até o passo do jogador; devolve o que `ler` viu ao chegar */
const chega = (e: any, j: number, passo: string, ler: (x: any) => any = () => true) => { let visto: any; const para = (x: any) => x.turno.ativo === j && x.turno.passo === passo && !!(visto = ler(x));
  for (let g = 0; g < 400 && !visto && !e.fim; g++) { if (!e.perg) { M.avancar(e, para); continue; } if (visto) break; const p = e.perg;
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), para); } return visto; };

// ---------- Bitter Work: "When it dies or is exiled, return it to the battlefield tapped"; exaurir vale para o jogo todo ----------
prova('Bitter Work', 'Terra dobrada que morre volta ao campo virada (Oracle: "return it to the battlefield tapped"); exaurir: nem no turno seguinte ativa de novo', () => {
  const e = cena({ campo: [[0, 'Bitter Work'], ...terrenos(5, 0, 'Forest')] });
  ativa(e, 'Bitter Work'); resolveTudo(e);
  const f: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => (o.marc?.['+1/+1'] || 0) === 4); ok(f, 'terra dobrada');
  M.mover(e, f.id, 'cemiterio'); e.perg = null; M.avancar(e); resolveTudo(e);
  const volta = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Forest' && o.virada && !(o.marc?.['+1/+1']));
  ok(volta.length >= 1, 'a Floresta voltou virada');
  e.turno.n += 2;
  e.perg = null; M.avancar(e); ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Bitter Work'), 'exaurido para sempre');
});

// ---------- Blitzball Stadium: "can't be blocked this turn" de verdade (o caso do banco só recusa bloquear) ----------
prova('Blitzball Stadium', 'a criatura alvo não pode ser bloqueada: o Gigante do oponente não tem a opção de bloquear; sem a habilidade ele tem', () => {
  const mk = (usa: boolean) => { const e = cena({ campo: [[0, 'Blitzball Stadium'], ...terrenos(3, 0, 'Island'), [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
    if (usa) { M.avancar(e); ativa(e, 'Blitzball Stadium', 0); resolveTudo(e, nomeN(e, 'Grizzly Bears')); }
    return M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears')); };
  igual([mk(true), mk(false)], [false, true]);
});

// ---------- Endless Foot Assault: "Whenever you attack" = um gatilho por ataque (não por atacante), só no MEU ataque ----------
prova('Endless Foot Assault', 'dois atacantes (3 jogadores): ainda um Ninja por oponente (2 no total), não 4', () => {
  const e = cena({ jogs: 3, campo: [['0' as any, ''] as any].slice(1).concat([[0, 'Endless Foot Assault'], [0, 'Grizzly Bears'], [0, 'Hill Giant']]) });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); atacaCom(e, objN(e, 0, 'Hill Giant'), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(fichas(e).length, 2, 'um por oponente');
});
prova('Endless Foot Assault', 'o oponente atacando no turno dele não me dá Ninja', () => {
  const e = cena({ campo: [[0, 'Endless Foot Assault'], [1, 'Grizzly Bears']] });
  chega(e, 1, 'principal2', (x: any) => { const u = x.objs[x.campo.find((i: number) => x.objs[i].n === 'Grizzly Bears')]; return !!u; });
  ok(e.jogs[0].vida < 40, 'o Urso do oponente me bateu (houve ataque)'); igual(fichas(e, 0).length, 0);
});

// ---------- Hourglass of the Lost: põe um marcador de tempo ao dar {W}; só como feitiço; X não passa dos marcadores ----------
prova('Hourglass of the Lost', '{T}: {W} põe um marcador de tempo (Oracle); sem fase principal (início de combate) a 2ª habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, 'Hourglass of the Lost']], mao: [A] });
  const h = objN(e, 0, 'Hourglass of the Lost'); h.marc.time = 0; M.avancar(e); mana(e, 'Hourglass of the Lost'); resolveTudo(e);
  igual([h.virada, h.marc.time || 0], [true, 1], 'virou para {W} e ganhou 1 marcador de tempo');
  const f = cena({ campo: [[0, 'Hourglass of the Lost']], mao: [A] }); const g = objN(f, 0, 'Hourglass of the Lost'); g.marc.time = 3; const at = M.carta('Hourglass of the Lost').atv[1];
  igual(at.vel, 'feitico'); ok(M.velFeitico(f, 0), 'na principal com pilha vazia pode'); f.turno.passo = 'inicioCombate'; ok(!M.velFeitico(f, 0), 'fora da principal não');
});
prova('Hourglass of the Lost', 'com 1 marcador de tempo não dá para pagar X = 2: o Urso (VM 2) fica no cemitério', () => {
  const e = cena({ campo: [[0, 'Hourglass of the Lost', { marc: { time: 1 } }]], mao: [[0, 'Grizzly Bears']] }); const h = objN(e, 0, 'Hourglass of the Lost'); h.marc.time = 1;
  const u = e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === 'Grizzly Bears'); M.mover(e, u, 'cemiterio');
  let maxX = -1; M.avancar(e); ativa(e, 'Hourglass of the Lost', 0); resolveTudo(e, (p: any) => { if (p.tipo === 'x') { maxX = Math.max(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 1); } return -1; });
  ok(maxX <= 1, 'X até 1: ' + maxX); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'Urso não voltou');
});

// ---------- Invasion of Fiora (Marchesa): dano ao OUTRO jogador não conta como "dealt combat damage" a mim ----------
prova('Invasion of Fiora', 'Marchesa, 3 jogadores: o oponente que bate em outro jogador (não em mim) não me tira a compra da manutenção', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Invasion of Fiora', { obj: { face: 1 } }], [1, 'Grizzly Bears']] }); const v = e.jogs[0].vida;
  ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 1, 'Grizzly Bears'), { jog: 2 }); fecha(e, 'atacar'); resolveTudo(e); ok(e.jogs[2].vida < 40, 'bateu no jogador 2');
  const m = naZona(e, 0, 'mao').length; for (let k = 0; k < 8 && !(e.turno.ativo === 0 && e.turno.passo === 'principal1'); k++) andaAte(e, e.turno.passo === 'principal1' ? 'principal2' : 'principal1');
  igual(e.turno.ativo, 0); igual([naZona(e, 0, 'mao').length - m, e.jogs[0].vida], [2, v - 1], 'compra 1 (upkeep) + 1 (passo de compra), perde 1');
});

// ---------- Jace Reawakened: "your first, second, or third turns" contam os SEUS turnos, não os da mesa ----------
prova('Jace Reawakened', '3 jogadores: no meu 2º turno (turno 4 da mesa) ainda não conjuro; o contador de turnos é só meu', () => {
  const e = cena({ jogs: 3, campo: terrenos(4, 0, 'Island'), mao: [[0, 'Jace Reawakened']] });
  e.jogs[0].turnos = 1; const antes = podeConjurar(e, 'Jace Reawakened'); chega(e, 0, 'principal1', (x: any) => x.turno.n > 3);
  igual([antes, e.jogs[0].turnos, podeConjurar(e, 'Jace Reawakened')], [false, 2, false], 'o 1º e o 2º turno meus');
});

// ---------- Jace, Architect of Thought: grimório curto (menos de 3 cartas) ----------
prova('Jace, Architect of Thought', '−2 com só 2 cartas no grimório: revela as 2, nenhuma se perde (mão + fundo = 2)', () => {
  const e = cena({ campo: [['0' as any, ''] as any].slice(1).concat([[0, 'Jace, Architect of Thought']]), grimorio: 0 });
  for (const n of ['Grizzly Bears', 'Lightning Bolt']) e.por(0, n, { zona: 'grimorio' }); objN(e, 0, 'Jace, Architect of Thought').marc.loyalty = 4;
  const m = naZona(e, 0, 'mao').length; e.perg = null; M.avancar(e); ativa(e, 'Jace, Architect of Thought', 1); resolveTudo(e);
  igual([naZona(e, 0, 'mao').length - m + e.jogs[0].zonas.grimorio.length, naZona(e, 0, 'cemiterio').length, objN(e, 0, 'Jace, Architect of Thought').marc.loyalty], [2, 0, 2]);
});
