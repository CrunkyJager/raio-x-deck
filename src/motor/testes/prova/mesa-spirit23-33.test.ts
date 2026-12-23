// src/motor/testes/prova/mesa-spirit23-33.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Generous Patron … Tree of Redemption). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, fecha, atacaCom, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest';
// escolhe nos alvos os objetos pela ordem dada; depois o que não for objeto (pronto/parar)
const miraIds = (e: any, ids: number[]) => (p: any) => {
  if (p.tipo !== 'alvo') return -1;
  for (const id of ids) { const k = p.ops.findIndex((o: any) => o.o === id); if (k >= 0) return k; }
  const k = p.ops.findIndex((o: any) => o.o === undefined && o.jog === undefined); return k;
};

// ── Generous Patron ──
const GP = 'Generous Patron';
prova(GP, 'support 2 no Urso do oponente e no meu: +1/+1 em cada; pôr marcador em criatura que não controlo compra 1', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [1, GB]], mao: [[0, GP]] });
  const meu = objN(e, 0, GB), dele = objN(e, 1, GB); const m0 = e.jogs[0].zonas.mao.length;
  conjura(e, GP, miraIds(e, [dele.id, meu.id]));
  igual([mais1(meu), mais1(dele)], [1, 1], 'um marcador em cada'); igual(mais1(objN(e, 0, GP)), 0, '"other": nele não');
  igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1, 'comprou 1 (só pelo Urso do oponente)');
});
prova(GP, 'controle: marcador só nas minhas criaturas não compra', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [0, HG], [1, GB]], mao: [[0, GP]] });
  const m0 = e.jogs[0].zonas.mao.length;
  conjura(e, GP, miraIds(e, [objN(e, 0, GB).id, objN(e, 0, HG).id]));
  igual(mais1(objN(e, 1, GB)), 0); igual(e.jogs[0].zonas.mao.length, m0 - 1, 'não comprou');
});

// ── Shielded by Faith ──
const SF = 'Shielded by Faith';
prova(SF, 'Enchanted creature has indestructible; quando outra criatura entra, posso mudar a Aura para ela', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, FO), [0, HG]], mao: [[0, SF], [0, GB]] });
  const gi = objN(e, 0, HG);
  conjura(e, SF, miraIds(e, [gi.id])); ok(M.temKw(e, gi, 'indestrutivel'), 'o Gigante encantado é indestrutível');
  conjura(e, GB, sim); const u = objN(e, 0, GB);
  ok(M.temKw(e, u, 'indestrutivel'), 'a Aura foi para o Urso que entrou'); ok(!M.temKw(e, gi, 'indestrutivel'), 'o Gigante perdeu');
});
prova(SF, 'controle: "you may" — recusando, a Aura fica onde estava', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, FO), [0, HG]], mao: [[0, SF], [0, GB]] });
  const gi = objN(e, 0, HG); conjura(e, SF, miraIds(e, [gi.id]));
  conjura(e, GB, (p: any) => p.tipo === 'talvez' ? 1 : -1);
  ok(M.temKw(e, gi, 'indestrutivel'), 'continua no Gigante'); ok(!M.temKw(e, objN(e, 0, GB), 'indestrutivel'));
});

// ── Yeva, Nature's Herald ──
const YV = "Yeva, Nature's Herald";
prova(YV, 'Flash; posso conjurar criatura verde como se tivesse lampejo (no combate: o Urso sim, o Gigante vermelho não)', () => {
  const e = cena({ campo: [[0, YV], ...terrenos(2, 0, FO), ...terrenos(4, 0, 'Mountain')], mao: [[0, GB], [0, HG]], passo: 'inicioCombate' });
  ok(M.temKw(e, objN(e, 0, YV), 'lampejo'), 'Flash');
  ok(podeConjurar(e, GB), 'verde no combate'); ok(!podeConjurar(e, HG), 'vermelha não');
  const s = cena({ campo: [...terrenos(2, 0, FO), [0, HG]], mao: [[0, GB]], passo: 'inicioCombate' }); ok(!podeConjurar(s, GB), 'controle: sem a Yeva não');
});

// ── Breeches, Eager Pillager ──
const BR = 'Breeches, Eager Pillager', RG = 'Ragavan, Nimble Pilferer';
const modos: number[][] = [];
const escolheModo = (pega: number[]) => (p: any) => {
  if (p.tipo !== 'modo') return -1; modos.push(p.ops.map((x: any) => x.m));
  for (const m of pega) { const k = p.ops.findIndex((x: any) => x.m === m); if (k >= 0) return k; } return 0;
};
prova(BR, 'First strike; Pirata ataca: modo Tesouro (cria 1 Treasure)', () => {
  const e = cena({ campo: [[0, BR]] }); ok(M.temKw(e, objN(e, 0, BR), 'primeiroAtaque'));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BR)); fecha(e, 'atacar'); modos.length = 0;
  andaAte(e, 'principal2', escolheModo([0])); igual(fichas(e, 0, 'Treasure').length, 1, 'um Tesouro'); igual(modos[0], [0, 1, 2], 'os três modos');
});
prova(BR, 'dois Piratas atacam: o segundo gatilho não oferece o modo já escolhido (Tesouro no 1º; no 2º só os outros dois)', () => {
  const e = cena({ campo: [[0, BR], [0, RG]] }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BR)); atacaCom(e, objN(e, 0, RG)); fecha(e, 'atacar'); modos.length = 0;
  andaAte(e, 'principal2', escolheModo([0, 2]));
  igual(modos, [[0, 1, 2], [1, 2]], 'o segundo sem o Tesouro'); ok(naZona(e, 0, 'exilio').includes('Lightning Bolt'), 'o 2º exilou o topo');
});
reprovada(BR, '"Target creature can\'t block this turn": o Urso do oponente não bloqueia',
  'modo com alvo + naoRepeteNoTurno: escolherModos grava a memória do turno antes do replay da pergunta de alvo (ask.etapa); no replay o modo 1 já está "usado", a resposta gravada cai no modo 2 (exila o topo) e o Urso bloqueia', () => {
  const e = cena({ campo: [[0, BR], [1, GB]] }); const u = objN(e, 1, GB); let bloq = -1;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BR)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') bloq = p.ops.filter((o: any) => o.id === u.id).length; return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === u.id) : escolheModo([1])(p); });
  igual(bloq, 0, 'o Urso não pode bloquear');
});
prova(BR, 'modo exílio: exila o topo e posso jogá-lo neste turno', () => {
  const e = cena({ campo: [[0, BR]] }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BR)); fecha(e, 'atacar');
  andaAte(e, 'principal2', escolheModo([2])); ok(naZona(e, 0, 'exilio').includes('Lightning Bolt'), 'exilou o topo');
});

// ── Devastating Onslaught ──
const DO = 'Devastating Onslaught';
prova(DO, 'X=2: duas fichas cópia do Urso com pressa; sacrificadas no começo do próximo final', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [0, GB]], mao: [[0, DO]] });
  conjura(e, DO, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  const cs = fichas(e, 0, GB); igual(cs.length, 2, 'duas cópias'); ok(cs.every((o: any) => M.temKw(e, o, 'pressa')), 'com pressa');
  igual(pt(e, cs[0]), [2, 2]); andaAte(e, 'limpeza'); igual(fichas(e, 0, GB).length, 0, 'sacrificadas no final'); ok(noCampo(e, 0).includes(GB), 'o original fica');
});
prova(DO, 'controle: alvo só artefato ou criatura que EU controlo', () => {
  const e = cena({ campo: [[0, GB], [1, HG], [0, FO]] });
  const ids = M.alvosPossiveis(e, M.carta(DO).alvos[0], { voce: 0, este: -1 }).map((x: any) => x.o);
  ok(ids.includes(objN(e, 0, GB).id)); ok(!ids.includes(objN(e, 1, HG).id), 'do oponente não'); ok(!ids.includes(objN(e, 0, FO).id), 'terreno não');
});

// ── Master Biomancer ──
const MB = 'Master Biomancer';
prova(MB, 'Each other creature you control enters with +1/+1 igual ao poder dele (2): o Urso entra 4/4; ele mesmo não ganha', () => {
  const e = cena({ campo: [[0, MB], ...terrenos(2, 0, FO)], mao: [[0, GB]] });
  conjura(e, GB); const u = objN(e, 0, GB); igual(mais1(u), 2, 'dois marcadores'); igual(pt(e, u), [4, 4]); igual(mais1(objN(e, 0, MB)), 0);
});
prova(MB, 'controle: criatura do oponente entra sem marcador (o Urso que ele conjura no turno dele)', () => {
  const e = cena({ campo: [[0, MB], ...terrenos(2, 1, FO)], mao: [[1, GB]] });
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'principal1'); conjura(e, GB);
  const g = objN(e, 1, GB); ok(g, 'o oponente conjurou o Urso'); igual(mais1(g), 0, 'sem marcador');
});

// ── Ghost Vacuum ──
const GV = 'Ghost Vacuum';
prova(GV, '{T}: exila carta alvo de um cemitério; {6},{T}, sacrifique: as criaturas exiladas com ele voltam sob meu controle, 1/1 Spirit com marcador de voar', () => {
  const e = cena({ campo: [[0, GV], ...terrenos(6, 0, 'Wastes')] }); const h = e.por(1, HG, { zona: 'cemiterio' }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' });
  ativar(e, GV, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === h.id) : -1);
  ok(naZona(e, 1, 'exilio').includes(HG), 'o Gigante exilado'); andaAte(e, 'principal2'); objN(e, 0, GV).virada = false;
  ativar(e, GV, 1); ok(naZona(e, 0, 'cemiterio').includes(GV), 'sacrificado');
  const g = objN(e, 0, HG); ok(g, 'o Gigante no meu campo'); igual(pt(e, g), [1, 1], '1/1');
  ok((M.dadoDe(e, g).sub || []).includes('Spirit') && (M.dadoDe(e, g).sub || []).includes('Giant'), 'Spirit além de Giant'); ok(M.temKw(e, g, 'voar'), 'marcador de voar');
});
prova(GV, 'controle: a segunda habilidade só como feitiço (no combate não é oferecida)', () => {
  const e = cena({ campo: [[0, GV], [0, GB], ...terrenos(6, 0, 'Wastes')], passo: 'inicioCombate' }); M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GV && (o.k ?? o.i) === 1), 'fora da principal não');
});

// ── Ingenious Prodigy ──
const IP = 'Ingenious Prodigy';
prova(IP, 'Skulk; entra com X +1/+1 (X=2: 2/3)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, IP]] });
  conjura(e, IP, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  const o = objN(e, 0, IP); igual(mais1(o), 2); igual(pt(e, o), [2, 3]); ok(M.temKw(e, o, 'furtividade'), 'skulk');
});
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
prova(IP, 'na minha manutenção, com marcador: posso tirar um +1/+1 e comprar (aceitando: 1 marcador a menos e uma carta a mais que recusando)', () => {
  const rodar = (aceita: boolean) => {
    const e = cena({ campo: [[0, IP]] }); for (let i = 0; i < 5; i++) e.por(0, 'Wastes', { zona: 'grimorio' }); const o = objN(e, 0, IP); (o.marc as any)['+1/+1'] = 2;
    meuProximo(e, 'principal1', (p: any) => p.tipo === 'talvez' ? (aceita ? 0 : 1) : -1);
    return [mais1(objN(e, 0, IP)), e.jogs[0].zonas.mao.length];
  };
  const [m1, h1] = rodar(true), [m0, h0] = rodar(false);
  igual([m1, m0], [1, 2], 'marcadores'); igual(h1, h0 + 1, 'uma carta a mais');
});
prova(IP, 'controle: sem marcador o gatilho não acontece ("if this creature has one or more")', () => {
  const e = cena({ campo: [[0, IP]] }); for (let i = 0; i < 5; i++) e.por(0, 'Wastes', { zona: 'grimorio' }); let pergunta = 0;
  meuProximo(e, 'principal1', (p: any) => { if (p.tipo === 'talvez') pergunta++; return -1; }); igual(pergunta, 0);
});

// ── Tiller Engine ──
const TE = 'Tiller Engine', GG = 'Dimir Guildgate';
prova(TE, 'terreno meu entra virado: modo 1 desvira o terreno', () => {
  const e = cena({ campo: [[0, TE]], mao: [[0, GG]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === GG);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 0) : -1);
  ok(!objN(e, 0, GG).virada, 'o Guildgate desvirado');
});
prova(TE, 'modo 2: vira permanente alvo não-terreno do oponente (o Urso; o terreno dele não é alvo)', () => {
  const e = cena({ campo: [[0, TE], [1, GB], [1, FO]], mao: [[0, GG]] }); const u = objN(e, 1, GB);
  const ids = M.alvosPossiveis(e, M.carta(TE).gat[0].alvos[0], { voce: 0, este: objN(e, 0, TE).id }).map((x: any) => x.o);
  ok(ids.includes(u.id)); ok(!ids.includes(objN(e, 1, FO).id), 'terreno não'); ok(!ids.includes(objN(e, 0, TE).id), 'o meu não');
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === GG);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === u.id) : -1);
  ok(u.virada, 'o Urso virou'); ok(objN(e, 0, GG).virada, 'o Guildgate continua virado');
});
prova(TE, 'controle: terreno que entra desvirado não dispara', () => {
  const e = cena({ campo: [[0, TE]], mao: [[0, FO]] }); let modo = 0; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO);
  resolveTudo(e, (p: any) => { if (p.tipo === 'modo') modo++; return -1; }); igual(modo, 0);
});

// ── Tree of Redemption ──
const TR = 'Tree of Redemption';
prova(TR, 'Defender; {T}: troca a vida (40) com a resistência (13): fico com 13 e ela vira 0/40', () => {
  const e = cena({ campo: [[0, TR]] }); const t = objN(e, 0, TR); ok(M.temKw(e, t, 'defensor')); const v0 = e.jogs[0].vida;
  ativar(e, TR); igual(e.jogs[0].vida, 13, 'vida = 13'); igual(pt(e, objN(e, 0, TR)), [0, v0], 'resistência = vida antiga');
});
