// src/motor/testes/prova/mesa-lote99.test.ts — T69 lote 99: 10 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Deserted Temple a Feldon of the Third Path).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', SW = 'Swamp', W = 'Wastes';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;

// ---------- Deserted Temple ----------
const DT = 'Deserted Temple';
prova('Deserted Temple', 'Terreno sem custo: joga-se como terreno, entra DESVIRADO (o Oracle não diz "enters tapped") e não tem tipo básico', () => {
  const e = cena({ mao: [[0, DT]] }); const t = jogaTerreno(e, DT);
  ok(!t.virada, 'entra desvirado'); ok(M.dadoDe(e, t).tipos.includes('Land'), 'terreno'); ok(!(M.dadoDe(e, t).sub || []).length, 'sem subtipo');
});
prova('Deserted Temple', '{T}: {C} (incolor, não cor): Grizzly Bears {1}{G} sai com Temple + Floresta, não com Temple + Wastes; Lightning Bolt {R} não sai só com o Temple', () => {
  ok(podeConjurar(cena({ campo: [[0, DT], [0, FO]], mao: [[0, GB], A] }), GB), 'Temple paga o genérico');
  ok(!podeConjurar(cena({ campo: [[0, DT], [0, W]], mao: [[0, GB], A] }), GB), 'sem verde não');
  ok(!podeConjurar(cena({ campo: [[0, DT]], mao: [[0, LB], A] }), LB), 'C não paga {R}');
  ok(!podeConjurar(cena({ campo: [[0, DT]], mao: [[0, GB], A] }), GB), 'só uma mana: não');
});
prova('Deserted Temple', '{1},{T}: desvira terreno alvo — o Temple e um terreno meu virado: pago {1} com Wastes e a Montanha desvira', () => {
  const e = cena({ campo: [[0, DT], [0, W], [0, MT, { virada: true }]], mao: [A] }); const m = objN(e, 0, MT); ok(m.virada, 'virada antes');
  ativa(e, DT); resolveTudo(e, ou(alvoN(e, MT, 0)));
  ok(!m.virada, 'Montanha desvirou'); ok(objN(e, 0, DT).virada, 'o Temple virou (custo)'); ok(objN(e, 0, W).virada, 'a Wastes pagou {1}');
});
prova('Deserted Temple', 'o alvo é qualquer terreno: pode ser o do oponente e o próprio Temple; não oferece criatura', () => {
  const e = cena({ campo: [[0, DT], [0, W], [1, MT, { virada: true }], [0, GB]], mao: [A] }); const lista: string[] = [];
  ativa(e, DT); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') lista.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n + e.objs[o.o].ctrl : '?')); return -1; });
  ok(lista.includes(MT + '1') && lista.includes(DT + '0'), 'terrenos de qualquer um: ' + lista); ok(!lista.includes(GB + '0'), 'criatura não é alvo');
});
prova('Deserted Temple', 'sem mana para o {1} (só o Temple) a habilidade de desvirar não é oferecida', () => {
  const e = cena({ campo: [[0, DT], [0, MT, { virada: true }]], mao: [A] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DT), 'sem {1} extra não há como pagar: ' + tipos(e));
  const f = cena({ campo: [[0, DT], [0, W], [0, MT, { virada: true }]], mao: [A] }); M.avancar(f);
  ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DT), 'com a Wastes paga: oferecida');
});
// ---------- Hydroid Krasis ----------
const HK = 'Hydroid Krasis';
prova('Hydroid Krasis', 'custo {X}{G}{U}: precisa de verde E azul (Floresta + Ilha bastam com X=0); sem azul não sai, sem verde não sai', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, IS]], mao: [[0, HK], A] }), HK), 'G + U');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, HK], A] }), HK), 'sem azul'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS]], mao: [[0, HK], A] }), HK), 'sem verde');
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, HK], A] }); const o = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === HK)!]; const d = M.dadoDe(e, o); ok(d.tipos.includes('Creature') && d.sub.includes('Hydra'), 'criatura Hydra');
});
const krasis = (x: number, mao0 = 0) => { const e = cena({ campo: [...terr(x, W), [0, FO], [0, IS]], mao: [[0, HK], A] }); const m = mao(e), v = vida(e, 0), g = grim(e); conj(e, HK); resolveTudo(e, xis(x)); return { e, m, v, g }; };
prova('Hydroid Krasis', '{X}{G}{U}: com X=4 paga seis mana; entra com X marcadores +1/+1 (0/0 base → 4/4), voa e atropela', () => {
  const { e } = krasis(4); const o = objN(e, 0, HK); igual(pt(e, o), [4, 4], '4/4'); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar'), 'voar e atropelar');
});
prova('Hydroid Krasis', 'ao CONJURAR (gatilho de conjuração, antes de resolver): ganho metade de X em vida e compro metade de X, arredondado para baixo (X=4: +2 vida, 2 cartas)', () => {
  const { e, m, v } = krasis(4); igual(vida(e, 0), v + 2, 'vida +2'); igual(mao(e), m - 1 + 2, 'mão: -Krasis +2');
});
prova('Hydroid Krasis', 'X ímpar arredonda para baixo (X=5: +2 vida, 2 cartas; 5 marcadores)', () => {
  const { e, m, v } = krasis(5); igual(vida(e, 0), v + 2, 'vida +2'); igual(mao(e), m + 1, 'mão: -1 +2'); igual(pt(e, objN(e, 0, HK)), [5, 5]);
});
prova('Hydroid Krasis', 'X=1: metade arredonda para 0 (nada de vida nem de cartas) e fica 1/1', () => {
  const { e, m, v } = krasis(1); igual(vida(e, 0), v, 'sem vida'); igual(mao(e), m - 1, 'sem compra'); igual(pt(e, objN(e, 0, HK)), [1, 1]);
});
prova('Hydroid Krasis', 'X=0: entra 0/0 e morre; o gatilho de conjuração não dá nada', () => {
  const { e, m, v } = krasis(0); igual(vida(e, 0), v); igual(mao(e), m - 1); ok(cemit(e).includes(HK), 'morreu 0/0'); ok(!e.campo.some((i: number) => e.objs[i].n === HK), 'fora do campo');
});
reprovada('Hydroid Krasis', 'o gatilho é de CONJURAÇÃO: anulada a Krasis (Counterspell dele) eu ainda ganho e compro', 'anulada a Krasis o gatilho da pilha resolve sem efeito (vida 40, mão sem compra): perde o X ou some junto com a mágica', () => {
  const e = cena({ campo: [...terr(4, W), [0, FO], [0, IS], [1, IS], [1, IS]], mao: [[0, HK], A] }); e.por(1, 'Counterspell', { zona: 'mao' }); const m = mao(e), v = vida(e, 0);
  conj(e, HK); for (let g = 0; g < 10 && !(e.perg && e.perg.j === 1 && e.pilha.length); g++) { const k = xis(4)(e.perg); M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), () => false); }
  ok(e.perg && e.perg.j === 1, 'oponente pode responder: ' + tipos(e)); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e);
  ok(cemit(e).includes(HK), 'Krasis anulada'); igual(vida(e, 0), v + 2, 'ganhei mesmo assim'); igual(mao(e), m - 1 + 2, 'comprei mesmo assim');
});
// ---------- Rumor Gatherer ----------
const RG = 'Rumor Gatherer';
const joga = (e: any, n: string, f = (_p: any) => -1) => { conj(e, n); resolveTudo(e, f); };
/** conjura n e conta quantas vezes a vidência perguntou; responde 'topo' ou 'fundo' */
const jogaVid = (e: any, n: string, pos = 'topo') => { let v = 0; joga(e, n, (p: any) => { if (p.tipo === 'videncia') { v++; return p.ops.findIndex((o: any) => o.a === pos); } return -1; }); return v; };
prova('Rumor Gatherer', '{1}{W}{W} 2/1: custo (precisa de dois brancos) e P/R', () => {
  const e = cena({ campo: [...terr(3, PL)], mao: [[0, RG], A] }); ok(podeConjurar(e, RG)); conj(e, RG); resolveTudo(e); igual(pt(e, objN(e, 0, RG)), [2, 1]);
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, FO], [0, FO]], mao: [[0, RG], A] }), RG), 'só um branco: não');
});
prova('Rumor Gatherer', 'outra criatura minha entra: vidência 1 (pergunta topo/fundo) e NÃO compro na primeira vez', () => {
  const e = cena({ campo: [[0, RG], [0, FO], [0, FO]], mao: [[0, GB], A] }); const m = mao(e), g = grim(e); const v = jogaVid(e, GB, 'fundo');
  igual(v, 1, 'uma vidência'); igual(mao(e), m - 1, 'sem compra'); igual(grim(e), g, 'grimório igual (o card foi para o fundo, não saiu)');
});
prova('Rumor Gatherer', 'a SEGUNDA resolução no turno compra uma carta em vez de vidência; a terceira volta a ser vidência', () => {
  const e = cena({ campo: [[0, RG], ...terr(8, FO)], mao: [[0, GB], [0, GB], [0, GB], A] }); const m = mao(e);
  igual(jogaVid(e, GB), 1, '1ª: vidência'); igual(mao(e), m - 1, '1ª sem compra');
  igual(jogaVid(e, GB), 0, '2ª: sem vidência'); igual(mao(e), m - 2 + 1, '2ª comprou');
  igual(jogaVid(e, GB), 1, '3ª: vidência de novo'); igual(mao(e), m - 3 + 1, '3ª sem compra');
});
prova('Rumor Gatherer', 'não dispara por si mesmo (outra criatura): conjurar o próprio Rumor Gatherer não faz vidência', () => {
  const e = cena({ campo: [...terr(3, PL)], mao: [[0, RG], A] }); igual(jogaVid(e, RG), 0, 'nenhuma vidência');
});
prova('Rumor Gatherer', 'só criatura MINHA que entra: a do oponente não dispara; a minha (Ornithopter, artefato-criatura) dispara', () => {
  const e = cena({ campo: [[0, RG], [0, FO]], mao: [A] }); let v = 0; const f = (p: any) => { if (p.tipo === 'videncia') v++; return -1; };
  e.por(1, GB); resolveTudo(e, f); igual(v, 0, 'criatura do oponente: nada');
  const h = cena({ campo: [[0, RG]], mao: [A] }); let w = 0; joga(h, 'Ornithopter', (p: any) => { if (p.tipo === 'videncia') w++; return -1; }); igual(w, 1, 'Ornithopter é criatura artefato: dispara');
});
prova('Rumor Gatherer', 'a contagem de "segunda vez" zera no turno seguinte: no outro turno a primeira volta a ser vidência', () => {
  const e = cena({ campo: [[0, RG], ...terr(6, FO)], mao: [[0, GB], [0, GB], A] }); jogaVid(e, GB); jogaVid(e, GB);
  const prox = (x: any) => { andaAte(x, 'manutencao'); andaAte(x, 'principal1'); andaAte(x, 'manutencao'); andaAte(x, 'principal1'); };
  prox(e); const g = mao(e); e.por(0, GB, { zona: 'mao' }); const m2 = mao(e); igual(jogaVid(e, GB), 1, 'vidência de novo'); igual(mao(e), m2 - 1, 'sem compra'); ok(g >= 0);
});
// ---------- Spirebluff Canal ----------
const SC = 'Spirebluff Canal';
prova('Spirebluff Canal', 'entra DESVIRADO com 0, 1 ou 2 outros terrenos meus (o Oracle: "tapped unless you control two or fewer other lands")', () => {
  for (const n of [0, 1, 2]) { const e = cena({ campo: terr(n, MT), mao: [[0, SC]] }); ok(!jogaTerreno(e, SC).virada, `com ${n} outros: desvirado`); }
});
prova('Spirebluff Canal', 'com TRÊS ou mais outros terrenos meus entra virado', () => {
  for (const n of [3, 5]) { const e = cena({ campo: terr(n, MT), mao: [[0, SC]] }); ok(jogaTerreno(e, SC).virada, `com ${n} outros: virado`); }
});
prova('Spirebluff Canal', 'só conta terrenos MEUS (os do oponente e criaturas não contam)', () => {
  const e = cena({ campo: [...terr(2, MT), [1, MT], [1, MT], [1, MT], [0, GB]], mao: [[0, SC]] }); ok(!jogaTerreno(e, SC).virada, '2 meus + 3 dele: desvirado');
});
prova('Spirebluff Canal', '{T}: {U} ou {R} (uma só mana): Merfolk Looter {1}{U} não sai só com ela; Bolt {R} e Brainstorm {U} saem', () => {
  ok(podeConjurar(cena({ campo: [[0, SC]], mao: [[0, LB], A] }), LB), 'R');
  ok(podeConjurar(cena({ campo: [[0, SC]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'U');
  ok(!podeConjurar(cena({ campo: [[0, SC]], mao: [[0, 'Merfolk Looter'], A] }), 'Merfolk Looter'), 'só uma mana: {1}{U} não');
  ok(podeConjurar(cena({ campo: [[0, SC], [0, IS]], mao: [[0, 'Merfolk Looter'], A] }), 'Merfolk Looter'), 'Canal + Ilha: sim');
  ok(!podeConjurar(cena({ campo: [[0, SC]], mao: [[0, GB], A] }), GB), 'sem verde nem 2 manas');
});
prova('Spirebluff Canal', 'sem tipos básicos: não é Island nem Mountain (nada de subtipo) e é terreno sem custo', () => {
  const e = cena({ campo: [[0, SC]], mao: [A] }); const d = M.dadoDe(e, objN(e, 0, SC)); ok(d.tipos.includes('Land') && !(d.sub || []).length, 'só Land'); ok(!d.custo, 'sem custo');
});
// ---------- Radiant Grove ----------
const RV = 'Radiant Grove';
prova('Radiant Grove', 'Terreno Floresta Planície: tem os dois subtipos básicos; entra SEMPRE virado, mesmo sem outros terrenos', () => {
  const e = cena({ mao: [[0, RV]] }); const t = jogaTerreno(e, RV); ok(t.virada, 'virado'); const sub = M.dadoDe(e, t).sub || []; ok(sub.includes('Forest') && sub.includes('Plains'), 'Forest Plains: ' + sub);
});
prova('Radiant Grove', 'continua virado com muitos terrenos (incondicional) e desvira normalmente no meu próximo turno', () => {
  const e = cena({ campo: terr(4, MT), mao: [[0, RV]] }); ok(jogaTerreno(e, RV).virada, 'virado com 4 outros');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(!objN(e, 0, RV).virada, 'desvirou no meu turno');
});
prova('Radiant Grove', '{T}: {G} ou {W} (uma só mana): Bears {1}{G} precisa de duas fontes; Serra Angel branca e Llanowar Elves verde saem com uma', () => {
  ok(podeConjurar(cena({ campo: [[0, RV]], mao: [[0, 'Llanowar Elves'], A] }), 'Llanowar Elves'), 'G');
  ok(podeConjurar(cena({ campo: [[0, RV]], mao: [[0, 'Soul Warden'], A] }), 'Soul Warden'), 'W');
  ok(!podeConjurar(cena({ campo: [[0, RV]], mao: [[0, GB], A] }), GB), 'uma só mana: Bears {1}{G} não');
  ok(podeConjurar(cena({ campo: [[0, RV], [0, W]], mao: [[0, GB], A] }), GB), 'Grove + Wastes: sim');
  ok(!podeConjurar(cena({ campo: [[0, RV]], mao: [[0, LB], A] }), LB), 'não faz vermelho');
});
prova('Radiant Grove', 'paga {G}{W} junto com outro terreno: Burrowguard Mentor {G}{W} sai com Grove + Floresta (W do Grove) e com Grove + Planície (G do Grove)', () => {
  ok(podeConjurar(cena({ campo: [[0, RV], [0, FO]], mao: [[0, 'Burrowguard Mentor'], A] }), 'Burrowguard Mentor'), '{G}{W}: Grove (W) + Floresta (G)');
  ok(podeConjurar(cena({ campo: [[0, RV], [0, PL]], mao: [[0, 'Burrowguard Mentor'], A] }), 'Burrowguard Mentor'), '{G}{W}: Grove (G) + Planície (W)');
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, 'Burrowguard Mentor'], A] }), 'Burrowguard Mentor'), 'controle: sem verde não');
});
// ---------- Creeping Bloodsucker ----------
const CB = 'Creeping Bloodsucker';
const proxMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
prova('Creeping Bloodsucker', '{1}{B} Vampiro 1/2: custo (preto) e P/R', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, CB], A] }); ok(podeConjurar(e, CB)); conj(e, CB); resolveTudo(e); igual(pt(e, objN(e, 0, CB)), [1, 2]);
  ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, CB], A] }), CB), 'sem preto não sai');
});
/** anda até a minha manutenção (jogador 0) e devolve as vidas antes e depois dela */
const minhaManut = (e: any) => { for (let g = 0; g < 12 && !(e.turno.ativo === 0 && e.turno.passo === 'manutencao'); g++) { andaAte(e, 'manutencao'); if (e.turno.ativo !== 0) andaAte(e, 'principal1'); }
  ok(e.turno.ativo === 0 && e.turno.passo === 'manutencao', 'cheguei na minha manutenção'); const antes = e.jogs.map((j: any) => j.vida); andaAte(e, 'principal1'); return { antes, depois: e.jogs.map((j: any) => j.vida) }; };
prova('Creeping Bloodsucker', 'na MINHA manutenção o oponente leva 1 de dano (40 → 39)', () => {
  const { antes, depois } = minhaManut(cena({ campo: [[0, CB]], mao: [A] })); igual(depois[1], antes[1] - 1);
});
prova('Creeping Bloodsucker', 'com dois oponentes o dano vai a CADA um (1 em cada) na minha manutenção', () => {
  const { antes, depois } = minhaManut(cena({ jogs: 3, campo: [[0, CB]], mao: [A] })); igual([depois[1], depois[2]], [antes[1] - 1, antes[2] - 1]);
});
prova('Creeping Bloodsucker', 'eu GANHO vida igual ao dano causado (1 com um oponente, 2 com dois)', () => {
  const { antes, depois } = minhaManut(cena({ campo: [[0, CB]], mao: [A] })); igual(depois[0], antes[0] + 1);
  const t = minhaManut(cena({ jogs: 3, campo: [[0, CB]], mao: [A] })); igual(t.depois[0], t.antes[0] + 2);
});
prova('Creeping Bloodsucker', 'só na MINHA manutenção ("your upkeep"): na manutenção do oponente nada acontece', () => {
  // ninguém ataca (o agente básico atacaria com o Bloodsucker e o dano de combate se confundiria com o do gatilho)
  const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  const e = cena({ campo: [[0, CB]], mao: [A] }); const v1 = vida(e, 1); andaAte(e, 'manutencao', semAtaque); andaAte(e, 'principal1', semAtaque); igual(vida(e, 1), v1, 'manutenção dele: nada');
  const f = cena({ campo: [[1, CB]], mao: [A] }); andaAte(f, 'manutencao', semAtaque); andaAte(f, 'principal1', semAtaque); const v0 = vida(f, 0); igual(vida(f, 1), 40 + 1 - 0, 'controle: na manutenção DELE o Bloodsucker dele me tira 1 e ele ganha 1');
  andaAte(f, 'manutencao', semAtaque); andaAte(f, 'principal1', semAtaque); igual(vida(f, 0), v0, 'a minha: nada');
});
// ---------- Cryptic Command ----------
const CC = 'Cryptic Command';
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade, com a mágica na pilha */
const oponenteConjura = (e: any, nome: string, n = 2, terra = FO) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1; M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e);
};
const MAGICA = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].zona === 'pilha') : -1;
/** modo 0 = anular, 1 = devolver, 2 = virar as criaturas do oponente, 3 = comprar */
const cripto = (modos: number[], { campo = [] as any[], oponente = true, devolve = '' } = {}) => {
  const e = cena({ campo: [...terr(4, IS), ...campo], mao: [[0, CC], A] }); if (oponente) oponenteConjura(e, GB);
  const m = mao(e); const f = ou(modosSeq(...modos), MAGICA(e, GB), devolve ? alvoN(e, devolve) : () => -1);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CC); resolveTudo(e, f); return { e, m };
};
prova('Cryptic Command', '{1}{U}{U}{U}: custo (três azuis e um genérico) e é uma instantânea', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, IS), [0, W]], mao: [[0, CC], A] }), CC), '3 Ilhas + Wastes');
  ok(!podeConjurar(cena({ campo: [...terr(2, IS), [0, W], [0, W]], mao: [[0, CC], A] }), CC), 'só dois azuis: não');
  ok(!podeConjurar(cena({ campo: terr(3, IS), mao: [[0, CC], A] }), CC), 'só três manas: não');
  const e = cena({ campo: terr(4, IS), mao: [[0, CC], A] }); const cc = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === CC)!]; ok(M.dadoDe(e, cc).tipos.includes('Instant'), 'instantânea');
});
prova('Cryptic Command', 'anular + comprar: a mágica do oponente (Bears) é anulada e eu compro uma carta', () => {
  const { e, m } = cripto([0, 3]); ok(!e.campo.some((i: number) => e.objs[i].n === GB), 'Bears não entrou'); ok(cemit(e, 1).includes(GB), 'Bears no cemitério dele'); igual(mao(e), m - 1 + 1, 'comprei uma');
});
prova('Cryptic Command', 'anular + devolver: anula a mágica e devolve ao dono um permanente alvo (meu Hill Giant) para a mão', () => {
  const { e, m } = cripto([0, 1], { campo: [[0, HG]], devolve: HG }); ok(cemit(e, 1).includes(GB), 'anulada'); ok(noMao(e).includes(HG), 'Hill Giant voltou à mão'); ok(!e.campo.some((i: number) => e.objs[i].n === HG), 'saiu do campo'); igual(mao(e), m - 1 + 1);
});
prova('Cryptic Command', 'anular + virar: anula a mágica e vira TODAS as criaturas do oponente (as minhas não)', () => {
  const { e } = cripto([0, 2], { campo: [[0, HG], [1, HG], [1, GB]] }); ok(cemit(e, 1).includes(GB), 'anulada');
  const dele = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && ['Hill Giant', GB].includes(o.n)); igual(dele.length, 2); ok(dele.every((o: any) => o.virada), 'as dele viradas');
  ok(!objN(e, 0, HG).virada, 'a minha não');
});
prova('Cryptic Command', 'devolver + virar (sem mágica alvo): devolve o permanente do oponente e vira as outras criaturas dele', () => {
  const e = cena({ campo: [...terr(4, IS), [1, HG], [1, GB], [0, HG]], mao: [[0, CC], A] }); const f = ou(modosSeq(1, 2), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG && e.objs[o.o].ctrl === 1) : -1);
  conj(e, CC); resolveTudo(e, f); ok(naZona(e, 1, 'mao').includes(HG), 'Hill Giant dele voltou à mão dele'); ok(objN(e, 1, GB).virada, 'Bears dele virado'); ok(!objN(e, 0, HG).virada, 'a minha não');
});
prova('Cryptic Command', 'devolver + comprar: sem criaturas nem mágica; devolve o alvo (devolve um TERRENO do oponente) e compro', () => {
  const e = cena({ campo: [...terr(4, IS), [1, MT]], mao: [[0, CC], A] }); const m = mao(e);
  conj(e, CC); resolveTudo(e, ou(modosSeq(1, 3), alvoN(e, MT, 1))); ok(naZona(e, 1, 'mao').includes(MT), 'Montanha dele na mão dele'); igual(mao(e), m - 1 + 1, 'comprei');
});
prova('Cryptic Command', 'virar + comprar (nenhum alvo): vira as criaturas do oponente e compro; nenhuma pergunta de alvo', () => {
  const e = cena({ campo: [...terr(4, IS), [1, HG], [0, GB]], mao: [[0, CC], A] }); const m = mao(e); let alvos = 0;
  conj(e, CC); resolveTudo(e, ou((p: any) => { if (p.tipo === 'alvo') alvos++; return -1; }, modosSeq(2, 3))); igual(alvos, 0, 'sem alvo'); ok(objN(e, 1, HG).virada, 'virou'); ok(!objN(e, 0, GB).virada, 'minha não'); igual(mao(e), m - 1 + 1);
});
prova('Cryptic Command', 'ESCOLHE DOIS: depois de escolher o primeiro modo, o mesmo não é oferecido de novo; depois do segundo não pergunta mais modo', () => {
  const e = cena({ campo: terr(4, IS), mao: [[0, CC], A] }); const vistos: number[][] = []; const m0 = mao(e);
  conj(e, CC); resolveTudo(e, (p: any) => { if (p.tipo === 'modo') { vistos.push(p.ops.map((o: any) => o.m)); } return modosSeq(2, 3)(p); });
  ok(vistos.length >= 2, 'perguntou duas vezes: ' + JSON.stringify(vistos)); ok(!vistos[1].includes(2), 'o modo 2 já escolhido não volta: ' + JSON.stringify(vistos)); igual(mao(e), m0 - 1 + 1, 'só dois modos: comprou 1 e mais nada');
});
prova('Cryptic Command', 'sem mágica na pilha o modo "anular" não é oferecido (sem alvo legal)', () => {
  const e = cena({ campo: terr(4, IS), mao: [[0, CC], A] }); const vistos: number[] = []; conj(e, CC); resolveTudo(e, (p: any) => { if (p.tipo === 'modo') vistos.push(...p.ops.map((o: any) => o.m)); return modosSeq(2, 3)(p); });
  ok(vistos.length && !vistos.includes(0), 'sem modo 0: ' + vistos);
});
// ---------- Unstoppable Slasher ----------
const US = 'Unstoppable Slasher';
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const marc = (o: any, k: string) => (o.marc as any)?.[k] || 0;
/** mato o Slasher de verdade (Lightning Bolt meu nele), com mana de sobra */
const matar = (e: any) => { e.por(0, LB, { zona: 'mao' }); e.por(0, MT); e.perg = null!; M.avancar(e); conj(e, LB); resolveTudo(e, alvoN(e, US)); };
const slasher = (extra: any[] = [], mao0: any[] = []) => cena({ campo: [[0, US], ...extra], mao: [...mao0, A] });
prova('Unstoppable Slasher', '{2}{B} Zumbi Assassino 2/3 com toque mortal: custo (um preto) e P/R', () => {
  const e = cena({ campo: [[0, SW], [0, W], [0, W]], mao: [[0, US], A] }); ok(podeConjurar(e, US)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, US], A] }), US), 'sem preto não');
  conj(e, US); resolveTudo(e); const o = objN(e, 0, US); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'toqueMortifero'), 'toque mortal');
});
prova('Unstoppable Slasher', 'dano de combate ao jogador: ele PERDE metade da vida (arredondada para cima) — vida 40: 2 de dano e perde 19 → 19', () => {
  const e = slasher(); ataca(e, US); igual(vida(e, 1), 19, '40 -2 = 38, perde 19');
});
prova('Unstoppable Slasher', 'arredonda para CIMA: com 41 de vida (39 após o dano) perde 20 e fica com 19; com vida ímpar baixa (5 → 3 → perde 2 → 1)', () => {
  const e = slasher(); e.jogs[1].vida = 41; ataca(e, US); igual(vida(e, 1), 19, '39 - 20');
  const f = slasher(); f.jogs[1].vida = 5; ataca(f, US); igual(vida(f, 1), 1, '3 - 2');
});
prova('Unstoppable Slasher', 'bloqueado: o dano vai à criatura, não ao jogador — não há perda de metade da vida; toque mortal mata o bloqueador', () => {
  const e = slasher([[1, HG]]); ataca(e, US, bloqueia); igual(vida(e, 1), 40, 'a vida dele intacta'); ok(!e.campo.some((i: number) => e.objs[i].n === HG), 'Hill Giant morreu (toque mortal)'); ok(cemit(e, 1).includes(HG), 'no cemitério dele');
});
prova('Unstoppable Slasher', 'morre SEM marcadores: volta ao campo VIRADO, com dois marcadores de atordoamento (stun)', () => {
  const e = slasher(); matar(e); const o = objN(e, 0, US); ok(o.virada, 'virado'); igual(marc(o, 'stun'), 2, 'dois stun'); ok(!cemit(e).includes(US), 'não ficou no cemitério');
});
prova('Unstoppable Slasher', 'o segundo morrer: agora TEM marcadores (stun), não volta — fica no cemitério', () => {
  const e = slasher(); matar(e); ok(!!objN(e, 0, US), 'voltou da primeira'); matar(e); ok(cemit(e).includes(US), 'cemitério'); ok(!e.campo.some((i: number) => e.objs[i].n === US), 'fora do campo');
});
prova('Unstoppable Slasher', 'com um marcador +1/+1 ao morrer (3/4 → dois Bolts): NÃO volta ("if it had no counters on it")', () => {
  const e = cena({ campo: [[0, US, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); matar(e); ok(!!objN(e, 0, US), 'Bolt só: 3 dano no 3/4 sobrevive'); matar(e);
  ok(cemit(e).includes(US) && !e.campo.some((i: number) => e.objs[i].n === US), 'morreu de vez');
});
reprovada('Unstoppable Slasher', 'atordoado: no meu próximo desvirar o stun é removido em vez de desvirar (2 stun = fica virado em dois turnos meus; no terceiro desvira)', 'o motor não implementa o marcador stun (122.1g): no meu 1º desvirar o Slasher desvira e continua com 2 stun (nada no src/motor lê "stun")', () => {
  const e = slasher(); matar(e); const prox = () => { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); };
  prox(); let o = objN(e, 0, US); ok(o.virada, 'virado no 1º'); igual(marc(o, 'stun'), 1, '1 stun');
  prox(); o = objN(e, 0, US); ok(o.virada, 'virado no 2º'); igual(marc(o, 'stun'), 0, '0 stun');
  prox(); o = objN(e, 0, US); ok(!o.virada, 'desvirou no 3º');
});
prova('Unstoppable Slasher', 'morto em combate (bloqueado por um Hill Giant 3/3): volta ao meu campo virado com dois stun', () => {
  const e = slasher([[1, HG]]); ataca(e, US, bloqueia); const o = objN(e, 0, US); ok(o.virada && marc(o, 'stun') === 2, 'o Slasher morreu (3 de dano) e voltou virado com 2 stun');
});
// ---------- Malcolm, Alluring Scoundrel ----------
const MA = 'Malcolm, Alluring Scoundrel';
const descarta = (e: any, n: string) => (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === n) : -1;
const jogaDesc = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJoga = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
/** Malcolm (com `n` marcadores chorus) ataca; f responde às perguntas do dano; devolve a cena depois do combate */
const malcolm = (n: number, f: (e: any) => (p: any) => number, mao0: any[] = [[0, GB]], extra: any[] = []) => {
  const e = cena({ campo: [[0, MA, { obj: { marc: n ? { chorus: n } : {} } }], ...extra], mao: [...mao0, A] }); const m = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, MA)); fecha(e, 'atacar'); andaAte(e, 'principal2', f(e)); return { e, m };
};
prova('Malcolm, Alluring Scoundrel', '{1}{U} lendária Sereia Pirata 2/1 com voar e lampejo', () => {
  const e = cena({ campo: [[0, IS], [0, W]], mao: [[0, MA], A] }); ok(podeConjurar(e, MA)); conj(e, MA); resolveTudo(e); const o = objN(e, 0, MA); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'voar') && kw(e, o, 'lampejo'), 'voar e lampejo');
  const d = M.dadoDe(e, o); ok((d.super || []).includes('Legendary') && d.sub.includes('Siren') && d.sub.includes('Pirate'), 'lendária Siren Pirate'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, MA], A] }), MA), 'sem azul não');
});
prova('Malcolm, Alluring Scoundrel', 'lampejo: conjurável no turno do oponente', () => {
  const e = cena({ campo: [[0, IS], [0, W]], mao: [[0, MA], A], passo: 'principal2' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  ok(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MA), 'oferecida no turno dele: ' + tipos(e));
});
prova('Malcolm, Alluring Scoundrel', 'voar: um Hill Giant (sem voar nem alcance) não pode bloqueá-lo; o dano de 2 passa ao jogador', () => {
  const f = cena({ campo: [[0, MA], [1, HG]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, MA)); fecha(f, 'atacar'); let bloq = false;
  andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) bloq = true; return -1; });
  ok(!bloq, 'bloqueio não oferecido'); igual(vida(f, 1), 38, '2 de dano');
});
prova('Malcolm, Alluring Scoundrel', 'dano de combate ao jogador: ganha um marcador chorus; compro uma e descarto uma (descartada vai ao cemitério; a mão fica igual)', () => {
  const { e, m } = malcolm(0, e => descarta(e, GB)); igual(marc(objN(e, 0, MA), 'chorus'), 1, '1 chorus'); igual(mao(e), m, 'comprei uma e descartei uma'); ok(cemit(e).includes(GB), 'Bears no cemitério'); igual(grim(e), 29, 'comprei do grimório');
});
prova('Malcolm, Alluring Scoundrel', 'com menos de 4 marcadores depois do dano (2 → 3) não posso conjurar a descartada de graça', () => {
  const { e } = malcolm(2, e => ou(descarta(e, GB), jogaDesc)); igual(marc(objN(e, 0, MA), 'chorus'), 3); ok(cemit(e).includes(GB), 'ficou no cemitério'); ok(!e.campo.some((i: number) => e.objs[i].n === GB), 'Bears não entrou');
});
prova('Malcolm, Alluring Scoundrel', 'com QUATRO ou mais depois do dano (3 → 4): posso conjurar a descartada sem pagar: Grizzly Bears entra sem mana (nenhum terreno em campo)', () => {
  const { e } = malcolm(3, e => ou(descarta(e, GB), jogaDesc)); igual(marc(objN(e, 0, MA), 'chorus'), 4); ok(e.campo.some((i: number) => e.objs[i].n === GB && e.objs[i].ctrl === 0), 'Bears no meu campo'); ok(!cemit(e).includes(GB), 'saiu do cemitério');
});
prova('Malcolm, Alluring Scoundrel', 'é "pode": recusando a descartada fica no cemitério; com 5 marcadores (4 → 5) também vale', () => {
  const { e } = malcolm(4, e => ou(descarta(e, GB), naoJoga)); ok(cemit(e).includes(GB) && !e.campo.some((i: number) => e.objs[i].n === GB), 'recusei');
  const f = malcolm(4, e => ou(descarta(e, GB), jogaDesc)).e; igual(marc(objN(f, 0, MA), 'chorus'), 5); ok(f.campo.some((i: number) => f.objs[i].n === GB), '5 marcadores também vale');
});
prova('Malcolm, Alluring Scoundrel', 'terreno descartado não pode ser conjurado (o texto manda CONJURAR): com 4 marcadores a descartada Planície não vai ao campo', () => {
  const { e } = malcolm(3, e => ou(descarta(e, PL), jogaDesc), [[0, PL]]); ok(cemit(e).includes(PL), 'Planície ficou no cemitério'); ok(!e.campo.some((i: number) => e.objs[i].n === PL), 'não entrou');
});
prova('Malcolm, Alluring Scoundrel', 'bloqueado (Malcolm voa: bloqueado por criatura com voar) o dano é ao bloqueador: nenhum marcador e nenhuma compra', () => {
  const e = cena({ campo: [[0, MA], [1, 'Serra Angel']], mao: [A] }); const m = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, MA)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(mao(e), m, 'sem compra'); ok(!e.campo.some((i: number) => e.objs[i].n === MA), 'Malcolm morreu (2/1 contra Serra 4/4)');
});
prova('Malcolm, Alluring Scoundrel', 'só ao ATACAR e causar dano ao jogador: só de entrar em campo (sem atacar) não ganha marcador', () => {
  const e = cena({ campo: [[0, IS], [0, W]], mao: [[0, MA], A] }); conj(e, MA); resolveTudo(e); igual(marc(objN(e, 0, MA), 'chorus'), 0);
});
// ---------- Feldon of the Third Path ----------
const FE = 'Feldon of the Third Path', SA = 'Serra Angel', WO = 'Wall of Omens';
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const feldon = (cemit0: any[], extra: any[] = [], mao0: any[] = []) => { const e = cena({ campo: [[0, FE], ...terr(3, MT), ...extra], mao: [...mao0, A] }); for (const [j, n] of cemit0) e.por(j, n, { zona: 'cemiterio' }); return e; };
const copia = (e: any, n: string) => { ativa(e, FE); resolveTudo(e, alvoN(e, n)); return fichas(e)[0]; };
prova('Feldon of the Third Path', '{1}{R}{R} lendária Humana Artífice 2/3: custo (dois vermelhos) e P/R', () => {
  const e = cena({ campo: terr(3, MT), mao: [[0, FE], A] }); ok(podeConjurar(e, FE)); conj(e, FE); resolveTudo(e); const o = objN(e, 0, FE); igual(pt(e, o), [2, 3]);
  const d = M.dadoDe(e, o); ok((d.super || []).includes('Legendary') && d.sub.includes('Human') && d.sub.includes('Artificer'), 'lendária Humano Artífice'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, W], [0, W]], mao: [[0, FE], A] }), FE), 'um só vermelho não');
});
prova('Feldon of the Third Path', '{2}{R},{T}: ficha cópia de criatura do meu cemitério (Grizzly Bears): 2/2, ARTEFATO além de criatura, com pressa; o original continua no cemitério; Feldon vira e as três Montanhas pagam', () => {
  const e = feldon([[0, GB]]); const f = copia(e, GB); ok(f, 'ficha criada'); igual(f.n, GB, 'cópia do Bears'); igual(pt(e, f), [2, 2]);
  ok(M.temTipo(e, f, 'Artifact') && M.temTipo(e, f, 'Creature'), 'artefato criatura'); ok(kw(e, f, 'pressa'), 'pressa'); ok(cemit(e).includes(GB), 'o original fica no cemitério'); ok(objN(e, 0, FE).virada, 'Feldon virou'); igual(e.campo.filter((i: number) => e.objs[i].n === MT && e.objs[i].virada).length, 3, 'pagou três');
});
prova('Feldon of the Third Path', 'a cópia tem as habilidades da carta copiada (Serra Angel: 4/4 com voar e vigilância; Wall of Omens: ao entrar compro uma carta)', () => {
  const e = feldon([[0, SA]]); const f = copia(e, SA); igual(pt(e, f), [4, 4]); ok(kw(e, f, 'voar') && kw(e, f, 'vigilancia'), 'voar e vigilância'); ok(kw(e, f, 'pressa'), 'e pressa também');
  const g = feldon([[0, WO]]); const m = mao(g); copia(g, WO); igual(mao(g), m + 1, 'a ficha entrou: gatilho de ETB compra uma');
});
prova('Feldon of the Third Path', 'a ficha tem pressa: ataca no mesmo turno em que foi criada', () => {
  const e = feldon([[0, GB]]); const f = copia(e, GB); ate(e, 'atacar'); atacaCom(e, f); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 38, 'a ficha causou 2');
});
prova('Feldon of the Third Path', 'o alvo é criatura no MEU cemitério: criatura do cemitério do oponente e carta que não é criatura (Lightning Bolt) não são alvos', () => {
  const e = feldon([[0, GB], [0, SA], [0, LB], [1, HG]]); const lista: string[] = []; ativa(e, FE); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') lista.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n + e.objs[o.o].dono : '-')); return -1; });
  ok(lista.includes(GB + '0') && lista.includes(SA + '0'), 'meus Bears e Serra são alvos: ' + lista); ok(!lista.includes(HG + '1'), 'Hill Giant do oponente não'); ok(!lista.includes(LB + '0'), 'Bolt não');
  const g = feldon([[0, LB]]); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === FE), 'sem criatura no cemitério não há alvo: não é oferecida');
});
prova('Feldon of the Third Path', 'precisa de {T} e de {2}{R}: com só duas Montanhas ou virado, não é oferecida; recém-conjurado (enjoado) também não pode virar', () => {
  const e = cena({ campo: [[0, FE], [0, MT], [0, MT]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar'), 'duas Montanhas: não');
  const f = cena({ campo: [[0, FE, { virada: true }], ...terr(3, MT)], mao: [A] }); f.por(0, GB, { zona: 'cemiterio' }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar'), 'virado: não');
  const g = cena({ campo: [[0, FE, { doente: true }], ...terr(3, MT)], mao: [A] }); g.por(0, GB, { zona: 'cemiterio' }); g.perg = null!; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar'), 'enjoado: não');
});
prova('Feldon of the Third Path', 'a ficha é SACRIFICADA no começo do próximo passo final (não fica no campo nem como carta no cemitério)', () => {
  const e = feldon([[0, GB]]); const f = copia(e, GB); igual(fichas(e).length, 1, 'existe antes'); void f; andaAte(e, 'final'); const sf = (x: any) => x.turno.passo !== 'final'; M.avancar(e, sf); resolveTudo(e);
  igual(fichas(e).length, 0, 'ficha sumiu'); igual(cemit(e).filter((n: string) => n === GB).length, 1, 'só o original no cemitério (ficha não vira carta)');
});
prova('Feldon of the Third Path', 'ainda está lá antes do final: depois de usar na principal a ficha existe até o passo final', () => {
  const e = feldon([[0, GB]]); copia(e, GB); andaAte(e, 'principal2'); igual(fichas(e).length, 1, 'ainda no principal 2');
});
prova('Feldon of the Third Path', 'instantânea: ativado no turno do OPONENTE a ficha é sacrificada no passo final DELE', () => {
  const e = feldon([[0, GB]]); e.turno.ativo = 1; e.perg = null!; M.avancar(e); ativa(e, FE); resolveTudo(e, alvoN(e, GB)); igual(fichas(e).length, 1, 'ficha criada no turno dele');
  andaAte(e, 'final'); M.avancar(e, (x: any) => x.turno.passo !== 'final'); resolveTudo(e); igual(fichas(e).length, 0, 'sacrificada no final dele');
});
