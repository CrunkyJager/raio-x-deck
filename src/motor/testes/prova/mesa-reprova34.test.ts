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
  M.mover(e, f.id, 'cemiterio'); e.perg = null!; M.avancar(e); resolveTudo(e);
  const volta = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Forest' && o.virada && !(o.marc?.['+1/+1']));
  ok(volta.length >= 1, 'a Floresta voltou virada');
  e.turno.n += 2;
  e.perg = null!; M.avancar(e); ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Bitter Work'), 'exaurido para sempre');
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
  const u = e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === 'Grizzly Bears'); M.mover(e, u!, 'cemiterio');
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
  const m = naZona(e, 0, 'mao').length; e.perg = null!; M.avancar(e); ativa(e, 'Jace, Architect of Thought', 1); resolveTudo(e);
  igual([naZona(e, 0, 'mao').length - m + e.jogs[0].zonas.grimorio.length, naZona(e, 0, 'cemiterio').length, objN(e, 0, 'Jace, Architect of Thought').marc.loyalty], [2, 0, 2]);
});

// ---------- Karn, Living Legacy: pagar mais do que o grimório tem ----------
prova('Karn, Living Legacy', '−1 pagando 3 com só 2 cartas no grimório: olha as 2, uma para a mão, a outra no fundo (nada se perde)', () => {
  const e = cena({ campo: [[0, 'Karn, Living Legacy'], ...terrenos(3, 0, 'Wastes')], mao: [A], grimorio: 0 });
  for (const n of ['Grizzly Bears', 'Lightning Bolt']) e.por(0, n, { zona: 'grimorio' }); objN(e, 0, 'Karn, Living Legacy').marc.loyalty = 4;
  const m = naZona(e, 0, 'mao').length; e.perg = null!; M.avancar(e); ativa(e, 'Karn, Living Legacy', 1); resolveTudo(e, escolheX(3));
  igual([naZona(e, 0, 'mao').length - m, e.jogs[0].zonas.grimorio.length, naZona(e, 0, 'cemiterio').length], [1, 1, 0]);
});

// ---------- Leyline Tyrant: pagar menos que o máximo; recusar ----------
prova('Leyline Tyrant', 'morre com 2 Montanhas: pago só {R} (X=1) → 1 de dano, só uma Montanha virada; pago 0 → nenhum dano', () => {
  const morre = (x: number) => { const e = cena({ campo: [[0, 'Leyline Tyrant'], [0, 'Mountain'], [0, 'Mountain']], mao: [A] }); const v = e.jogs[1].vida;
    M.executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo' } } } as any, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null); e.perg = null!; M.avancar(e);
    resolveTudo(e, ou(escolheX(x), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1, sim));
    return [v - e.jogs[1].vida, e.campo.filter((i: number) => e.objs[i].n === 'Mountain' && e.objs[i].virada).length]; };
  igual(morre(1), [1, 1]); igual(morre(0), [0, 0]);
});

// ---------- Mythos of Snapdax: 3 jogadores ----------
prova('Mythos of Snapdax', '3 jogadores, {B}{R} gasto: EU escolho as permanentes dos dois oponentes; sem {B}{R}: cada um escolhe as suas', () => {
  const rodada = (terras: string[]) => { const e = cena({ jogs: 3, campo: [...terras.map(t => [0, t]), [1, 'Grizzly Bears'], [1, 'Hill Giant'], [2, 'Grizzly Bears'], [2, 'Hill Giant']], mao: [[0, 'Mythos of Snapdax']] });
    M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Mythos of Snapdax'); const quem: Record<number, number[]> = { 1: [], 2: [] };
    resolveTudo(e, (p: any) => { const c = e.objs[p.ops[0]?.id ?? p.ops[0]?.o]?.ctrl; if (p.tipo === 'manter' && (c === 1 || c === 2)) quem[c].push(p.j); return -1; });
    igual([noCampo(e, 1).length, noCampo(e, 2).length], [1, 1], 'cada oponente fica com uma criatura'); return [...new Set(quem[1])].concat([...new Set(quem[2])]); };
  igual(rodada(['Plains', 'Plains', 'Swamp', 'Mountain']), [0, 0]); igual(rodada(['Plains', 'Plains', 'Swamp', 'Swamp']), [1, 2]);
});

// ---------- Requiem Monolith: só como feitiço ----------
prova('Requiem Monolith', 'Activate only as a sorcery: fora da fase principal a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, 'Requiem Monolith'], [1, 'Hill Giant']] }); const a = M.carta('Requiem Monolith').atv[0];
  igual(a.vel, 'feitico'); ok(M.velFeitico(e, 0), 'principal, pilha vazia'); e.turno.passo = 'inicioCombate'; ok(!M.velFeitico(e, 0), 'combate não');
});

// ---------- Teferi, Who Slows the Sunset: −7 também compra no desvirar/compra de CADA oponente (3 jogadores) ----------
prova('Teferi, Who Slows the Sunset', '−7 (3 jogadores): desvira o que é meu no desvirar de CADA oponente e compro 1 na compra de cada um', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Teferi, Who Slows the Sunset'], [0, 'Grizzly Bears']], mao: [A] }); objN(e, 0, 'Teferi, Who Slows the Sunset').marc.loyalty = 8;
  M.avancar(e); ativa(e, 'Teferi, Who Slows the Sunset', 2); resolveTudo(e); objN(e, 0, 'Grizzly Bears').virada = true;
  const m0 = naZona(e, 0, 'mao').length;
  const v1 = chega(e, 1, 'principal1', (x: any) => ({ urso: !objN(x, 0, 'Grizzly Bears').virada, mao: naZona(x, 0, 'mao').length - m0 })); igual(v1, { urso: true, mao: 1 }, 'turno do 1: desvirei e comprei');
  objN(e, 0, 'Grizzly Bears').virada = true; const m1 = naZona(e, 0, 'mao').length;
  const v2 = chega(e, 2, 'principal1', (x: any) => ({ urso: !objN(x, 0, 'Grizzly Bears').virada, mao: naZona(x, 0, 'mao').length - m1 })); igual(v2, { urso: true, mao: 1 }, 'turno do 2: idem');
});

// ---------- Teyo: o planeswalker do oponente mais próximo é atacável; os dos outros não ----------
prova('Teyo, Geometric Tactician', '−2 esquerda (3 jogadores): posso atacar os planeswalkers do jogador 1 (o mais próximo), não os do jogador 2', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Teyo, Geometric Tactician'], [1, 'Jace, Mirror Mage'], [2, 'Jace, Mirror Mage']], mao: [A] }); objN(e, 0, 'Teyo, Geometric Tactician').marc.loyalty = 3;
  M.avancar(e); ativa(e, 'Teyo, Geometric Tactician', 1); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'esquerda') : -1);
  const pws = M.alvosAtaque(e, 0).filter((t: any) => t.o !== undefined).map((t: any) => e.objs[t.o].ctrl);
  igual([...new Set(pws)], [1]);
});

// ---------- Ugin's Mastery: borda do poder total, magia incolor que não é criatura ----------
prova("Ugin's Mastery", 'poder total 5 (Hill Giant 3 + Urso 2) não chega a 6; e mágica incolor que não é criatura (Sol Ring) não manifesta', () => {
  const e = cena({ campo: [[0, "Ugin's Mastery"], [0, 'Hill Giant'], [0, 'Grizzly Bears']], mao: [A] }); e.por(0, 'Serra Angel', { zona: 'grimorio' });
  M.executar(e, { op: 'manifestar', quem: 'voce' } as any, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null);
  const m: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.faceBaixo && o.ctrl === 0); ok(m, 'manifestada');
  ate(e, 'atacar'); for (const n of ['Hill Giant', 'Grizzly Bears']) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); resolveTudo(e, ou(sim, semBloqueio)); ok(m.faceBaixo, '5 < 6: continua virada para baixo');
  const f = cena({ campo: [[0, "Ugin's Mastery"], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); f.por(0, 'Serra Angel', { zona: 'grimorio' }); f.perg = null!; M.avancar(f); conj(f, 'Sol Ring'); resolveTudo(f);
  igual(f.campo.filter((i: number) => f.objs[i].faceBaixo).length, 0);
});

// ---------- Vronos: vigilância, tipos e permanência pelos turnos seguintes ----------
prova('Vronos, Masked Inquisitor', '−7: o Construto é artefato criatura com vigilância e segue 9/9 não-bloqueável depois de um turno inteiro', () => {
  const e = cena({ campo: [[0, 'Vronos, Masked Inquisitor'], [0, 'Sol Ring'], [1, 'Grizzly Bears']] }); objN(e, 0, 'Vronos, Masked Inquisitor').marc.loyalty = 7;
  M.avancar(e); ativa(e, 'Vronos, Masked Inquisitor', 2); resolveTudo(e, ou(nomeN(e, 'Sol Ring'), sim));
  const s = objN(e, 0, 'Sol Ring'); igual([M.temTipo(e, s, 'Artifact'), M.temTipo(e, s, 'Creature'), (M.dadoDe(e, s).sub || []).includes('Construct'), M.temKw(e, s, 'vigilancia'), M.resistencia(e, s)], [true, true, true, true, 9]);
  chega(e, 0, 'principal1', (x: any) => x.turno.n >= 3); const t = objN(e, 0, 'Sol Ring');
  igual([M.poder(e, t), M.temTipo(e, t, 'Creature'), M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), t)], [9, true, false], 'no meu turno seguinte');
});

// ---------- Wand of the Worldsoul: o efeito acaba no fim do turno se não conjurei nada ----------
prova('Wand of the Worldsoul', 'ativei e não conjurei: no turno seguinte a próxima mágica NÃO tem convocar (efeito só "this turn")', () => {
  const e = cena({ campo: [[0, 'Wand of the Worldsoul'], [0, 'Mountain'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'Hill Giant']] }); objN(e, 0, 'Wand of the Worldsoul').virada = false;
  ativa(e, 'Wand of the Worldsoul', 0); resolveTudo(e); ok(podeConjurar(e, 'Hill Giant'), 'neste turno com convocar');
  chega(e, 0, 'principal1', (x: any) => x.turno.n >= 3); ok(!podeConjurar(e, 'Hill Giant'), 'no turno seguinte não');
});

// ---------- The Kami War III: volta como objeto novo → enjoada (não ataca no turno em que volta) ----------
prova('The Kami War', 'III: a Saga volta transformada no mesmo turno e não pode atacar (sem pressa: é objeto novo)', () => {
  const e: any = cena({ campo: [[0, 'The Kami War'], [1, 'Grizzly Bears']] }); const s = objN(e, 0, 'The Kami War'); (s.marc as any).lore = 2;
  for (const p of ['final', 'principal1', 'final', 'principal1']) andaAte(e, p); igual(e.turno.ativo, 0); M.avancar(e); resolveTudo(e);
  const v = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && M.dadoDe(e, o).n === 'O-Kagachi Made Manifest'); ok(v, 'voltou transformada');
  e.perg = null!; M.avancar(e); ate(e, 'atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === v.id), 'enjoada: não aparece para atacar');
});

// ---------- Fire Nation Turret: "up to one" (sem alvo é legal) e só no MEU combate ----------
prova('Fire Nation Turret', 'sem escolher alvo (up to one = 0) nada ganha +2/+0; no combate do oponente o gatilho não dispara', () => {
  const e = cena({ campo: [[0, 'Fire Nation Turret'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  andaAte(e, 'inicioCombate', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1);
  igual([M.poder(e, objN(e, 0, 'Grizzly Bears')), M.poder(e, objN(e, 1, 'Hill Giant'))], [2, 3], 'ninguém ganhou +2');
  const d = chega(e, 1, 'inicioCombate', (x: any) => ({ tmp: M.poder(x, objN(x, 1, 'Hill Giant')), urso: M.poder(x, objN(x, 0, 'Grizzly Bears')) }));
  igual(d, { tmp: 3, urso: 2 }, 'início de combate do oponente: nenhum bônus');
});

// ---------- Kaya the Inexorable: o emblema também conjura da MÃO ----------
prova('Kaya the Inexorable', '−7: emblema — a lendária que está na mão também é conjurada de graça na manutenção', () => {
  const e = cena({ campo: [[0, 'Kaya the Inexorable']] }); objN(e, 0, 'Kaya the Inexorable').marc.loyalty = 7;
  M.avancar(e); ativa(e, 'Kaya the Inexorable', 2); resolveTudo(e, sim); e.por(0, 'Sram, Senior Edificer', { zona: 'mao' });
  const carta = 'Sram, Senior Edificer', n0 = e.turno.n;
  for (let g = 0; g < 800 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) {
    if (!e.perg) { M.avancar(e); continue; }
    const p = e.perg; let k = p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
    if (k < 0) k = p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === carta && o.a !== 'ativar' && o.a !== 'terreno' && p.tipo !== 'acao'));
    if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto' || o.a === 'nenhum');
    M.responder(e, k >= 0 ? k : 0, () => false);
  }
  ok(noCampo(e, 0).includes(carta), 'Sram entrou sem pagar')
});

// ---------- Pact Weapon: "Equip—Discard a card": eu escolho qual carta descartar; 2 cartas na mão ----------
prova('Pact Weapon', 'equipar descartando: com duas cartas na mão descarta só UMA (Hill Giant escolhido), a outra fica', () => {
  const e = cena({ campo: [[0, 'Pact Weapon'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter'], [0, 'Hill Giant']] });
  M.avancar(e); ativa(e, 'Pact Weapon', 0); resolveTudo(e, ou(nomeN(e, 'Grizzly Bears', 0), nomeN(e, 'Hill Giant')));
  igual([M.anexadoA(e, objN(e, 0, 'Pact Weapon'))?.id === objN(e, 0, 'Grizzly Bears').id, naZona(e, 0, 'cemiterio').length, naZona(e, 0, 'mao').length], [true, 1, 1], 'anexou e descartou exatamente uma');
});
