// src/motor/testes/prova/mesa-lote94.test.ts — T69 lote 94: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Valgavoth's Lair a Tormenting Voice).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string, j = 0) => Array(n).fill([j, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => ['escolherCarta', 'buscar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; };
const listaCartas = (e: any, l: string[]) => (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'cor' && o.v === c) : -1;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', LE = 'Llanowar Elves';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
/** o oponente (turno dele) conjura `nome` com `n` terrenos e eu respondo as perguntas com f */
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f);
};
/** jogo o terreno da mão; f responde as perguntas (a cor) */
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };

const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
/** desvira o permanente (a cena não passa de turno) e refaz a pergunta */
const desvira = (e: any, n: string) => { objN(e, 0, n).virada = false; e.vCamada = (e.vCamada || 0) + 1; e.perg = null!; M.avancar(e); };

// ---------- Valgavoth's Lair ----------
const VL = "Valgavoth's Lair";
prova("Valgavoth's Lair", 'Encantamento Terreno sem custo de mana: não se conjura, joga-se como terreno; entra virado', () => {
  const e = cena({ mao: [[0, VL], A] }); ok(!podeConjurar(e, VL), 'terreno não se conjura');
  terreno(e, VL, cor('R')); const o = objN(e, 0, VL); ok(o.virada, 'entra virado'); ok(M.temTipo(e, o, 'Land') && M.temTipo(e, o, 'Enchantment'), 'Encantamento Terreno'); igual(M.dadoDe(e, o).cores ?? '', '', 'incolor');
});
reprovada("Valgavoth's Lair", 'Hexproof: eu posso mirar a minha própria Lair (com Disenchant, sendo ela o único alvo)', 'o banco lê "Hexproof" como manto (shroud): nem o dono consegue mirar, e a palavra-chave antimagia (hexproof) não existe nela', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, VL]], mao: [[0, 'Disenchant'], A] }); ok(podeConjurar(e, 'Disenchant'), 'Disenchant em mim mesmo'); ok(kw(e, objN(e, 0, VL), 'antimagia'), 'hexproof');
});
prova("Valgavoth's Lair", 'o oponente não pode mirar nela com Disenchant (só em outro encantamento meu)', () => {
  const e = cena({ campo: [[0, VL], [0, 'Ghostly Prison']], mao: [A] }); const l: string[] = [];
  oponenteMira(e, 'Disenchant', PL, 2, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, 'Ghostly Prison', 0)(p); });
  ok(!l.includes(VL), 'a Lair não é alvo legal: ' + l); ok(noCampo(e, 0).includes(VL), 'a Lair segue no campo'); ok(!noCampo(e, 0).includes('Ghostly Prison'), 'a Prison foi destruída');
});
prova("Valgavoth's Lair", 'ao entrar escolho uma cor entre as cinco (nada de incolor)', () => {
  const e = cena({ mao: [[0, VL], A] }); const l: string[] = []; terreno(e, VL, (p: any) => { if (p.tipo === 'escolha') l.push(...p.ops.map((o: any) => o.v)); return cor('U')(p); });
  igual([...l].sort(), ['B', 'G', 'R', 'U', 'W'], 'as cinco cores');
});
prova("Valgavoth's Lair", '{T}: uma mana da cor escolhida (vermelho: Lightning Bolt sim, Grizzly Bears não); só uma mana por virar', () => {
  const e = cena({ mao: [[0, VL], [0, LB], [0, GB], A] }); terreno(e, VL, cor('R')); desvira(e, VL);
  ok(podeConjurar(e, LB), 'Bolt ({R}) com a Lair em vermelho'); ok(!podeConjurar(e, GB), 'Urso ({1}{G}) não: só uma mana, e vermelha');
  const f = cena({ mao: [[0, VL], [0, LB], A] }); terreno(f, VL, cor('B')); desvira(f, VL); ok(!podeConjurar(f, LB), 'escolhida preta: não paga o {R}');
});
prova("Valgavoth's Lair", 'a mana sai de fato da cor escolhida: com a Lair em verde conjuro um Llanowar Elves ({G}) e a Lair fica virada', () => {
  const e = cena({ mao: [[0, VL], [0, LE], A] }); terreno(e, VL, cor('G')); desvira(e, VL); joga(e, LE); ok(noCampo(e, 0).includes(LE), 'Elfo entrou'); igual(virados(e, VL), 1, 'a Lair virou');
});

// ---------- Murmuring Mystic ----------
const MM = 'Murmuring Mystic';
const aves = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n.includes('Bird'));
prova('Murmuring Mystic', '{3}{U} criatura Humano Mago 1/5: custo, cor e corpo; entrar não cria nada', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, IS]], mao: [[0, MM], A] }), MM), 'quatro terrenos com Ilha'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, MM], A] }), MM), 'sem azul não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, MM], A] }), MM), 'três terrenos não');
  const e = cena({ campo: [...terr(3, W), [0, IS]], mao: [[0, MM], A] }); joga(e, MM); const o = objN(e, 0, MM); igual(pt(e, o), [1, 5]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard'), 'Humano Mago'); igual(fichas(e).length, 0, 'sem ficha ao entrar');
});
prova('Murmuring Mystic', 'ao conjurar uma instantânea: crio um Pássaro Ilusão 1/1 azul com voar', () => {
  const e = cena({ campo: [[0, MM], [0, MT]], mao: [[0, LB], A] }); M.avancar(e); conj(e, LB); alvoJ(1); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  resolveTudo(e, alvoJ(1)); igual(aves(e).length, 1, 'uma ficha'); igual(vida(e, 1), 37, 'o Raio resolveu');
  const a = aves(e)[0]; igual(pt(e, a), [1, 1]); igual(M.dadoDe(e, a).cores, 'U', 'azul'); ok(M.temTipo(e, a, 'Creature'), 'criatura'); ok(M.dadoDe(e, a).sub.includes('Bird') && M.dadoDe(e, a).sub.includes('Illusion'), 'Pássaro Ilusão'); ok(kw(e, a, 'voar'), 'voa');
});
prova('Murmuring Mystic', 'feitiço também conta (Divination); criatura e terreno não; duas mágicas = duas fichas', () => {
  const e = cena({ campo: [[0, MM], ...terr(3, IS)], mao: [[0, 'Divination'], A] }); joga(e, 'Divination'); igual(aves(e).length, 1, 'feitiço: uma ficha');
  const f = cena({ campo: [[0, MM], ...terr(2, FO)], mao: [[0, GB], A] }); joga(f, GB); igual(aves(f).length, 0, 'criatura não conta');
  const g = cena({ campo: [[0, MM], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); joga(g, LB, alvoJ(1)); joga(g, LB, alvoJ(1)); igual(aves(g).length, 2, 'duas mágicas, duas fichas'); igual(vida(g, 1), 34);
});
prova('Murmuring Mystic', 'só quando EU conjuro: a mágica do oponente não me dá ficha, nem a minha habilidade', () => {
  const e = cena({ campo: [[0, MM], [0, GB]], mao: [A] }); oponenteMira(e, LB, MT, 1, alvoN(e, GB, 0)); igual(aves(e).length, 0, 'Raio do oponente: nada'); igual(aves(e, 1).length, 0, 'nem para ele');
});
prova('Murmuring Mystic', 'dois Mystics: cada um cria a sua ficha (dois gatilhos)', () => {
  const e = cena({ campo: [[0, MM], [0, MM], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(aves(e).length, 2, 'duas fichas');
});

// ---------- Loran's Escape ----------
const LEs = "Loran's Escape";
const veScry = (l: any[]) => (p: any) => { if (p.tipo === 'videncia') { l.push(p.tipo + JSON.stringify(p.ops).slice(0, 150)); } return -1; };
prova("Loran's Escape", '{W} instantânea: custo e cor; alvo é artefato ou criatura (terreno e encantamento não)', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, GB]], mao: [[0, LEs], A] }), LEs), '{W} com alvo'); ok(!podeConjurar(cena({ campo: [[0, W], [0, GB]], mao: [[0, LEs], A] }), LEs), 'sem branco não');
  const e = cena({ campo: [[0, PL], [0, GB], [0, 'Ghostly Prison'], [1, HG], [1, 'Sol Ring']], mao: [A, [0, LEs]] }); M.avancar(e); conj(e, LEs); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort();
  igual(alvos, [GB, HG, 'Ornithopter', 'Sol Ring'].filter(n => n !== 'Ornithopter').sort(), 'criaturas (minhas e dele) e artefato; nem Plains nem Ghostly Prison');
});
prova("Loran's Escape", 'a criatura alvo ganha antimagia (hexproof) e indestrutível: sobrevive ao Day of Judgment, e o oponente não pode mirá-la', () => {
  const e = cena({ campo: [...terr(5, PL), [0, GB], [1, HG]], mao: [[0, LEs], [0, 'Day of Judgment'], A] }); const h = objN(e, 1, HG);
  joga(e, LEs, alvoN(e, GB)); const o = objN(e, 0, GB); ok(kw(e, o, 'antimagia'), 'hexproof'); ok(!kw(e, o, 'manto'), 'não é manto (shroud): eu ainda posso mirar'); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); ok(!kw(e, h, 'antimagia'), 'a do oponente não');
  joga(e, 'Day of Judgment'); ok(noCampo(e, 0).includes(GB), 'o Urso sobreviveu ao Day'); ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu');
});
prova("Loran's Escape", 'o oponente não consegue mirar a criatura protegida com Lightning Bolt (só o jogador é alvo)', () => {
  const e = cena({ campo: [[0, PL], [0, GB]], mao: [[0, LEs], A] }); joga(e, LEs, alvoN(e, GB)); const l: any[] = [];
  e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
  if (e.perg.tipo === 'alvo') l.push(...e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog' + o.jog)); ok(!l.includes(GB), 'Urso não é alvo: ' + l);
});
prova("Loran's Escape", 'artefato também vale: a Ornithopter ganha hexproof e indestrutível; o efeito dura só até o fim do turno', () => {
  const e = cena({ campo: [[0, PL], [0, 'Ornithopter']], mao: [[0, LEs]] }); joga(e, LEs, alvoN(e, 'Ornithopter')); const o = objN(e, 0, 'Ornithopter'); ok(kw(e, o, 'antimagia') && kw(e, o, 'indestrutivel'), 'ganhou os dois');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); andaAte(e, 'principal1'); const p = objN(e, 0, 'Ornithopter'); ok(!kw(e, p, 'antimagia') && !kw(e, p, 'indestrutivel'), 'acabou no fim do turno');
});
prova("Loran's Escape", 'Scry 1: depois do efeito olho a carta de cima e posso mandá-la ao fundo', () => {
  const e = cena({ campo: [[0, PL], [0, GB]], mao: [[0, LEs], A] }); noGrim(e, LB); const l: any[] = []; const g = e.jogs[0].zonas.grimorio; const topo0 = g[g.length - 1];
  joga(e, LEs, ou(alvoN(e, GB), veScry(l), (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'fundo') : -1)); igual(l.length, 1, 'uma pergunta de scry (1 carta)'); igual(g[0], topo0, 'a carta foi ao fundo'); igual(e.objs[topo0].n, LB);
  const f = cena({ campo: [[0, PL], [0, GB]], mao: [[0, LEs], A] }); noGrim(f, LB); const h = f.jogs[0].zonas.grimorio; const t1 = h[h.length - 1]; joga(f, LEs, ou(alvoN(f, GB), (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1)); igual(h[h.length - 1], t1, 'mantida no topo');
});

// ---------- Sage's Reverie ----------
const SR = "Sage's Reverie", RA = 'Rancor', WG = 'Wild Growth';
prova("Sage's Reverie", '{3}{W} Aura "Enchant creature": custo, cor; sem criatura para encantar não se conjura; terreno não é alvo', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, PL), [0, GB]], mao: [[0, SR], A] }), SR), 'quatro terrenos e uma criatura'); ok(!podeConjurar(cena({ campo: [...terr(3, PL), [0, GB]], mao: [[0, SR], A] }), SR), 'três não'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, GB]], mao: [[0, SR], A] }), SR), 'sem branco não');
  ok(!podeConjurar(cena({ campo: terr(4, PL), mao: [[0, SR]] }), SR), 'sem criatura nenhuma não');
  const e = cena({ campo: [...terr(4, PL), [0, GB], [1, HG]], mao: [[0, SR], A] }); M.avancar(e); conj(e, SR); const l = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); ok(l.includes(GB) && l.includes(HG) && !l.includes(PL), 'só criaturas (minhas e dele): ' + l);
});
prova("Sage's Reverie", 'sozinha: compro 1 carta (ela mesma conta) e a criatura encantada fica +1/+1', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB]], mao: [[0, SR]] }); joga(e, SR, alvoN(e, GB)); igual(mao(e), 1, 'comprei uma'); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(objN(e, 0, SR).anexo?.id, objN(e, 0, GB).id, 'anexada ao Urso');
});
prova("Sage's Reverie", 'com outra Aura minha em criatura (Rancor +2/+0): compro 2 e a criatura ganha +2/+2 (além do Rancor)', () => {
  const e = cena({ campo: [...terr(4, PL), [0, FO], [0, GB], [0, HG]], mao: [[0, SR], [0, RA]] }); joga(e, RA, alvoN(e, HG)); igual(pt(e, objN(e, 0, HG)), [5, 3], 'Rancor no Gigante');
  joga(e, SR, alvoN(e, GB)); igual(mao(e), 2, 'duas Auras em criaturas: comprei 2 (a Reverie saiu da mão)'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso +2/+2'); igual(pt(e, objN(e, 0, HG)), [5, 3], 'o Gigante só tem o Rancor');
});
prova("Sage's Reverie", 'Aura minha em TERRENO não conta (Wild Growth): compro 1 e +1/+1', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB], [0, FO]], mao: [[0, SR], [0, WG]] }); joga(e, WG, alvoN(e, FO)); igual(objN(e, 0, WG).anexo?.id, objN(e, 0, FO).id, 'Wild Growth na Floresta');
  joga(e, SR, alvoN(e, GB)); igual(mao(e), 1, 'só ela conta (a Reverie saiu da mão: 1 − 1 + 1)'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova("Sage's Reverie", 'Aura do OPONENTE na minha criatura não conta (ele controla a Rancor)', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB]], mao: [[0, SR]] }); oponenteMira(e, RA, FO, 1, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'Rancor dele no meu Urso'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 0, 'meu turno'); const m0 = mao(e);
  joga(e, SR, alvoN(e, GB)); igual(mao(e), m0, 'só a minha: comprei 1 (−1 da conjuração, +1)'); igual(pt(e, objN(e, 0, GB)), [5, 3], '2/2 + 2/+0 da Rancor dele + 1/+1 só da minha');
});
prova("Sage's Reverie", 'pode encantar a criatura do oponente (conta a Aura minha mesmo assim); o bônus segue o número de Auras: se a Rancor sai, cai para +1/+1', () => {
  const e = cena({ campo: [...terr(4, PL), [0, FO], [1, HG], [0, GB]], mao: [[0, SR], [0, RA]] }); joga(e, RA, alvoN(e, GB));
  joga(e, SR, alvoN(e, HG, 1)); igual(mao(e), 2, 'duas Auras minhas em criaturas'); igual(pt(e, objN(e, 1, HG)), [5, 5], 'Gigante dele +2/+2'); e.perg = null!; M.mover(e, objN(e, 0, RA).id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1; igual(pt(e, objN(e, 1, HG)), [4, 4], 'sem a Rancor, +1/+1');
});

// ---------- Divine Visitation ----------
const DV = 'Divine Visitation', KC = "Krenko's Command";
const anjos = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n.includes('Angel'));
prova('Divine Visitation', '{3}{W}{W} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(5, PL), mao: [[0, DV], A] }), DV), 'cinco'); ok(!podeConjurar(cena({ campo: terr(4, PL), mao: [[0, DV], A] }), DV), 'quatro não');
  ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, PL]], mao: [[0, DV], A] }), DV), 'um só branco não');
});
prova('Divine Visitation', 'cada ficha de criatura minha vira um Anjo 4/4 branco com voar e vigilância: Krenko\'s Command (dois Goblins) dá DOIS Anjos e nenhum Goblin', () => {
  const e = cena({ campo: [[0, DV], [0, MT], [0, MT]], mao: [[0, KC], A] }); joga(e, KC); const a = anjos(e); igual(a.length, 2, 'dois Anjos (a mesma quantidade)'); igual(fichas(e).length, 2, 'nenhum Goblin sobrou');
  igual(pt(e, a[0]), [4, 4]); igual(M.dadoDe(e, a[0]).cores, 'W', 'branco'); ok(M.dadoDe(e, a[0]).sub.includes('Angel'), 'Anjo'); ok(kw(e, a[0], 'voar') && kw(e, a[0], 'vigilancia'), 'voar e vigilância'); ok(M.temTipo(e, a[0], 'Creature'));
});
prova('Divine Visitation', 'sem a Visitation as fichas saem normais (controle): dois Goblins 1/1', () => {
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, KC], A] }); joga(e, KC); igual(fichas(e).length, 2); ok(fichas(e).every((o: any) => o.n.includes('Goblin')), 'Goblins'); igual(anjos(e).length, 0);
});
prova('Divine Visitation', 'só vale para fichas de CRIATURA: o Tesouro do Dockside Extortionist continua Tesouro', () => {
  const e = cena({ campo: [[0, DV], [1, 'Sol Ring'], [1, 'Sol Ring'], ...terr(3, MT)], mao: [[0, 'Dockside Extortionist'], A] }); joga(e, 'Dockside Extortionist'); const f = fichas(e); igual(f.length, 2, 'dois Tesouros (dois artefatos do oponente)'); ok(f.every((o: any) => o.n === 'Treasure'), 'Tesouros'); igual(anjos(e).length, 0);
});
prova('Divine Visitation', 'só as MINHAS fichas: as do oponente continuam Goblins; a Visitation do oponente não afeta as minhas', () => {
  const e = cena({ campo: [[0, DV], ...terr(2, MT, 1)], mao: [A, [1, KC]] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === KC); resolveTudo(e);
  igual(fichas(e, 1).length, 2, 'duas fichas dele'); ok(fichas(e, 1).every((o: any) => o.n.includes('Goblin')), 'Goblins dele'); igual(anjos(e, 1).length, 0);
  const f = cena({ campo: [[1, DV], [0, MT], [0, MT]], mao: [[0, KC], A] }); joga(f, KC); ok(fichas(f).every((o: any) => o.n.includes('Goblin')), 'a dele não troca as minhas'); igual(fichas(f).length, 2);
});
prova('Divine Visitation', 'vale para fichas feitas por gatilho também (Murmuring Mystic): o Pássaro vira Anjo 4/4', () => {
  const e = cena({ campo: [[0, DV], [0, 'Murmuring Mystic'], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(anjos(e).length, 1, 'um Anjo'); igual(aves(e).length, 0, 'sem Pássaro'); igual(pt(e, anjos(e)[0]), [4, 4]);
});

// ---------- Razaketh, the Foulblooded ----------
const RZ = 'Razaketh, the Foulblooded';
const pagaSac = (e: any, n: string) => (p: any) => /sacrific|custo|escolh/i.test(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n) : -1;
prova('Razaketh, the Foulblooded', '{5}{B}{B}{B} lendária Demônio 8/8 com voar e atropelar: custo (oito terrenos, três pretos)', () => {
  ok(podeConjurar(cena({ campo: terr(8, SW), mao: [[0, RZ], A] }), RZ), 'oito Pântanos'); ok(!podeConjurar(cena({ campo: terr(7, SW), mao: [[0, RZ], A] }), RZ), 'sete não'); ok(!podeConjurar(cena({ campo: [...terr(6, W), [0, SW], [0, SW]], mao: [[0, RZ], A] }), RZ), 'só dois pretos não');
  const e = cena({ campo: terr(8, SW), mao: [[0, RZ], A] }); joga(e, RZ); const o = objN(e, 0, RZ); igual(pt(e, o), [8, 8]); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar'), 'voar e atropelar'); ok(M.dadoDe(e, o).sub.includes('Demon') && (M.dadoDe(e, o).super || []).includes('Legendary'), 'Demônio lendário');
});
prova('Razaketh, the Foulblooded', 'pago 2 de vida e sacrifico OUTRA criatura: procuro qualquer carta, ponho na mão e embaralho', () => {
  const e = cena({ campo: [[0, RZ], [0, GB]], mao: [A] }); noGrim(e, LB); noGrim(e, SW); const l: string[] = []; const ord = e.jogs[0].zonas.grimorio.slice().join(','); const m0 = mao(e);
  M.avancar(e); ativa(e, RZ); resolveTudo(e, ou(pagaSac(e, GB), listaCartas(e, l), pegaCarta(e, LB)));
  igual(vida(e, 0), 38, 'paguei 2'); ok(cemit(e).includes(GB), 'o Urso foi sacrificado'); ok(noCampo(e, 0).includes(RZ), 'Razaketh fica'); ok(noMao(e).includes(LB), 'Raio na mão'); igual(mao(e), m0 + 1);
  ok(l.includes(LB) && l.includes(SW) && l.includes(W), 'qualquer carta (terreno também): ' + [...new Set(l)]); ok(e.jogs[0].zonas.grimorio.slice().join(',') !== ord, 'embaralhou'); igual(grim(e), 31, '32 − 1');
});
prova('Razaketh, the Foulblooded', 'não pode se sacrificar: sozinho em campo a habilidade não é oferecida; com outra criatura sim', () => {
  const e = cena({ campo: [[0, RZ]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RZ), 'sem outra criatura: nada');
  const f = cena({ campo: [[0, RZ], [0, GB]], mao: [A] }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RZ), 'com o Urso: oferecida');
});
prova('Razaketh, the Foulblooded', 'só pago 2 de vida se tiver: com 1 de vida não ativa; com 2 pode (e vai a 0)', () => {
  const e = cena({ campo: [[0, RZ], [0, GB]], mao: [A] }); e.jogs[0].vida = 1; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RZ), 'com 1 de vida não');
  const f = cena({ campo: [[0, RZ], [0, GB]], mao: [A] }); f.jogs[0].vida = 2; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RZ), 'com 2 sim');
});
prova('Razaketh, the Foulblooded', 'sem limite por turno: duas criaturas = duas ativações (4 de vida, duas cartas); o Razaketh em si nunca é sacrificado', () => {
  const e = cena({ campo: [[0, RZ], [0, GB], [0, HG]], mao: [A] }); noGrim(e, LB); noGrim(e, LB); M.avancar(e); const m0 = mao(e);
  ativa(e, RZ); resolveTudo(e, ou(pagaSac(e, GB), pegaCarta(e, LB))); M.avancar(e); ativa(e, RZ); resolveTudo(e, ou(pagaSac(e, HG), pegaCarta(e, LB)));
  igual(vida(e, 0), 36, 'paguei 4'); igual(mao(e), m0 + 2); igual(noCampo(e, 0), [RZ], 'só o Razaketh sobra');
});

// ---------- Day of Judgment ----------
const DJ = 'Day of Judgment';
prova('Day of Judgment', '{2}{W}{W} feitiço: custo e cor; castável sem criatura nenhuma (não tem alvo)', () => {
  ok(podeConjurar(cena({ campo: terr(4, PL), mao: [[0, DJ], A] }), DJ), 'quatro Planícies'); ok(!podeConjurar(cena({ campo: terr(3, PL), mao: [[0, DJ], A] }), DJ), 'três não'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, PL]], mao: [[0, DJ], A] }), DJ), 'um só branco não');
  const e = cena({ campo: terr(4, PL), mao: [[0, DJ]] }); joga(e, DJ); ok(cemit(e).includes(DJ), 'resolveu sem criaturas'); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.cemiterio[0]], 'Sorcery'), 'feitiço');
});
prova('Day of Judgment', 'destrói TODAS as criaturas, minhas e do oponente, inclusive artefato criatura e ficha; deixa terrenos, artefatos e encantamentos', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB], [0, 'Ornithopter'], [1, HG], [1, SA], [0, 'Sol Ring'], [1, 'Ghostly Prison'], [1, MT], [0, MT], [0, MT]], mao: [[0, DJ], [0, KC]] }); joga(e, KC); igual(fichas(e).length, 2, 'dois Goblins de ficha');
  joga(e, DJ); igual(fichas(e).length, 0, 'as fichas morreram'); igual(noCampo(e).filter((n: string) => ![PL, MT].includes(n)).sort(), ['Ghostly Prison', 'Sol Ring'], 'só sobra o que não é criatura');
  ok(cemit(e).includes(GB) && cemit(e).includes('Ornithopter'), 'as minhas no cemitério'); ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes(SA), 'as dele no cemitério'); igual(noCampo(e).filter((n: string) => n === PL).length, 4, 'terrenos ficam');
});
prova('Day of Judgment', 'indestrutível sobrevive (Blightsteel Colossus); planeswalker e terreno em criatura não são "criatura" (Mutavault parado fica)', () => {
  const e = cena({ campo: [...terr(4, PL), [0, 'Blightsteel Colossus'], [1, 'Mutavault'], [1, HG]], mao: [[0, DJ]] }); joga(e, DJ); ok(noCampo(e, 0).includes('Blightsteel Colossus'), 'indestrutível sobrevive'); ok(noCampo(e, 1).includes('Mutavault'), 'Mutavault não animada fica'); ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu');
});
prova('Day of Judgment', 'terreno animado é criatura e morre (Mutavault animada com {1}); uma Mutavault parada em outro lugar fica', () => {
  const e = cena({ campo: [...terr(4, PL), [0, 'Mutavault'], [0, 'Mutavault']], mao: [[0, DJ]] }); M.avancar(e); ativa(e, 'Mutavault', 1); resolveTudo(e); ok(M.temTipo(e, e.objs[e.campo.find((i: number) => e.objs[i].n === 'Mutavault' && M.temTipo(e, e.objs[i], 'Creature')) as number], 'Creature'), 'uma está animada');
  joga(e, DJ); igual(noCampo(e, 0).filter((n: string) => n === 'Mutavault').length, 1, 'a animada morreu, a outra ficou'); igual(cemit(e).filter((n: string) => n === 'Mutavault').length, 1);
});
prova('Day of Judgment', 'só em velocidade de feitiço: no combate (com a pilha vazia) e com algo na pilha não é oferecida; na principal é', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB]], mao: [[0, DJ], A] }); objN(e, 0, GB).doente = false; ok(podeConjurar(e, DJ), 'principal: sim'); const vistos: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  for (let g = 0; e.perg && e.turno.passo !== 'principal2' && g < 30; g++) { if (e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DJ)) vistos.push(e.turno.passo); M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.turno.passo === 'principal2'); }
  igual(vistos, [], 'nunca oferecida no combate: ' + vistos); e.perg = null!; M.avancar(e); ok(podeConjurar(e, DJ), 'principal 2: sim');
});

// ---------- Honest Rutstein ----------
const HR = 'Honest Rutstein';
prova('Honest Rutstein', '{1}{B}{G} lendária Humano Bruxo 3/2: custo, cores', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, W]], mao: [[0, HR], A] }), HR), 'três terrenos B e G'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W], [0, W]], mao: [[0, HR], A] }), HR), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W], [0, W]], mao: [[0, HR], A] }), HR), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO]], mao: [[0, HR], A] }), HR), 'dois terrenos não (a própria Rutstein não se reduz)');
  const e = cena({ campo: [[0, SW], [0, FO], [0, W]], mao: [[0, HR], A] }); joga(e, HR); const o = objN(e, 0, HR); igual(pt(e, o), [3, 2]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Warlock') && (M.dadoDe(e, o).super || []).includes('Legendary'), 'Humano Bruxo lendário');
});
prova('Honest Rutstein', 'ao entrar: devolvo uma criatura do MEU cemitério para a mão (só criatura; não a do cemitério do oponente)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W]], mao: [[0, HR], A] }); noCemit(e, GB); noCemit(e, LB); noCemit(e, HG, 1); const l: string[] = [];
  joga(e, HR, ou(listaAlvo(e, l), alvoN(e, GB))); ok(l.length === 0 || (l.includes(GB) && !l.includes(LB) && !l.includes(HG)), 'alvos: ' + l); ok(noMao(e).includes(GB), 'Urso na mão'); ok(cemit(e).includes(LB), 'Raio ficou'); ok(cemit(e, 1).includes(HG), 'Gigante do oponente ficou');
});
prova('Honest Rutstein', 'dois alvos possíveis: eu escolho qual volta (o outro fica)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W]], mao: [[0, HR], A] }); noCemit(e, GB); noCemit(e, HG); joga(e, HR, alvoN(e, HG)); ok(noMao(e).includes(HG) && !noMao(e).includes(GB), 'só o Gigante voltou'); ok(cemit(e).includes(GB));
});
prova('Honest Rutstein', 'sem criatura no cemitério o gatilho não faz nada (e não trava)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W]], mao: [[0, HR], A] }); noCemit(e, LB); const m0 = mao(e); joga(e, HR); ok(noCampo(e, 0).includes(HR)); igual(mao(e), m0 - 1, 'só saiu a Rutstein da mão'); ok(cemit(e).includes(LB));
});
prova('Honest Rutstein', 'minhas mágicas de criatura custam {1} a menos (só o genérico): Serra Angel {3}{W}{W} com quatro terrenos; três não; Llanowar Elves {G} não baixa', () => {
  ok(podeConjurar(cena({ campo: [[0, HR], ...terr(4, PL)], mao: [[0, SA], A] }), SA), 'quatro'); ok(!podeConjurar(cena({ campo: [[0, HR], ...terr(3, PL)], mao: [[0, SA], A] }), SA), 'três não');
  ok(!podeConjurar(cena({ campo: [[0, HR], [0, W]], mao: [[0, LE], A] }), LE), 'o {G} do Elfo é de cor: não zera'); ok(podeConjurar(cena({ campo: [[0, HR], [0, FO]], mao: [[0, LE], A] }), LE), 'com Floresta sim');
  ok(podeConjurar(cena({ campo: [[0, HR], [0, FO]], mao: [[0, GB], A] }), GB), 'Urso {1}{G} fica {G}: uma Floresta basta'); ok(!podeConjurar(cena({ campo: [[0, HR], [0, W]], mao: [[0, GB], A] }), GB), 'sem verde não');
  const e = cena({ campo: [[0, HR], ...terr(4, PL)], mao: [[0, SA], A] }); joga(e, SA); ok(noCampo(e, 0).includes(SA)); igual(e.campo.filter((i: number) => e.objs[i].n === PL && e.objs[i].virada).length, 4, 'paguei {2}{W}{W}');
});
prova('Honest Rutstein', 'só criaturas e só as minhas: Lightning Bolt continua {R}; a Day of Judgment {2}{W}{W} não baixa; a criatura do oponente também não', () => {
  ok(!podeConjurar(cena({ campo: [[0, HR], [0, W]], mao: [[0, LB], A] }), LB), 'Bolt sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, HR], ...terr(3, PL)], mao: [[0, DJ], A] }), DJ), 'feitiço: sem desconto');
  const e = cena({ campo: [[0, HR], [1, HG]], mao: [A, [1, SA]] }); e.por(1, PL); e.por(1, PL); e.por(1, PL); e.por(1, PL); e.turno.ativo = 1; e.perg = null!; M.avancar(e); let visto = false;
  for (let g = 0; e.perg && g < 8; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SA)) visto = true; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.turno.ativo === 0); if (!e.perg) M.avancar(e, (x: any) => x.turno.ativo === 0 || !!x.perg); }
  ok(!visto, 'ele não consegue a Serra Angel ({3}{W}{W}) com quatro terrenos');
});

// ---------- Mutavault ----------
const MV = 'Mutavault';
prova('Mutavault', 'terreno sem custo: {T}: {C}; entra desvirado; sem animar não é criatura', () => {
  const e = cena({ mao: [[0, MV], [0, 'Sol Ring'], A] }); terreno(e, MV); const o = objN(e, 0, MV); ok(!o.virada, 'entra desvirado'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'só terreno');
  ok(M.fontesDeMana(e, 0).some((f: any) => f.id === o.id && f.pacotes.some((k: any) => k.C === 1)), 'dá {C}'); ok(podeConjurar(e, 'Sol Ring'), 'paga o Sol Ring ({1}) com {C}');
});
prova('Mutavault', '{1}: vira criatura 2/2 com todos os tipos de criatura até o fim do turno; continua terreno', () => {
  const e = cena({ campo: [[0, W], [0, MV]], mao: [A] }); M.avancar(e); ativa(e, MV); resolveTudo(e); const o = objN(e, 0, MV); igual(pt(e, o), [2, 2]); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(virados(e, W), 1, 'paguei {1}');
  e.por(0, 'Elvish Archdruid'); igual(pt(e, objN(e, 0, MV)), [3, 3], 'é Elfo (todos os tipos): o Archdruid dá +1/+1');
});
prova('Mutavault', 'a habilidade custa {1}: pago com a própria Mutavault ({T} para {C}) ela anima e fica virada', () => {
  const e = cena({ campo: [[0, MV]], mao: [A] }); M.avancar(e); ativa(e, MV); resolveTudo(e); const o = objN(e, 0, MV); ok(M.temTipo(e, o, 'Creature'), 'animou pagando com ela mesma'); ok(o.virada, 'ficou virada');
});
prova('Mutavault', 'dura só até o fim do turno: no turno seguinte volta a ser só terreno', () => {
  const e = cena({ campo: [[0, MV], [0, W]], mao: [A] }); M.avancar(e); ativa(e, MV); resolveTudo(e); ok(M.temTipo(e, objN(e, 0, MV), 'Creature')); andaAte(e, 'final'); e.perg = null!; M.avancar(e); andaAte(e, 'principal1'); ok(!M.temTipo(e, objN(e, 0, MV), 'Creature'), 'acabou');
});
prova('Mutavault', 'ataca: 2 de dano ao oponente (terreno jogado há turnos não tem enjoo); jogada neste turno tem enjoo', () => {
  const e = cena({ campo: [[0, W], [0, MV]], mao: [A] }); M.avancar(e); ativa(e, MV); resolveTudo(e); ok(!objN(e, 0, MV).virada, 'paguei com a Wastes'); const v = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, MV)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), v - 2, 'dois de dano');
  const f = cena({ campo: [[0, W]], mao: [[0, MV], A] }); terreno(f, MV); ok(objN(f, 0, MV).doente, 'jogada neste turno: com enjoo (não pode atacar nem {T} como criatura)');
});
prova('Mutavault', 'animada morre como criatura: Lightning Bolt (3) a mata e ela vai ao cemitério; parada o Raio não a alcança', () => {
  const e = cena({ campo: [[0, MV], [0, W]], mao: [A] }); M.avancar(e); ativa(e, MV); resolveTudo(e);   const f = cena({ campo: [[0, W], [0, MV], [0, MT]], mao: [A, [0, LB]] }); M.avancar(f); ativa(f, MV); resolveTudo(f); joga(f, LB, alvoN(f, MV, 0)); ok(!noCampo(f, 0).includes(MV), 'morreu'); ok(cemit(f).includes(MV), 'no cemitério');
  const g = cena({ campo: [[0, MV], [0, MT]], mao: [A, [0, LB]] }); M.avancar(g); conj(g, LB); ok(g.perg.tipo !== 'alvo' || !g.perg.ops.some((o: any) => o.o !== undefined && g.objs[o.o].n === MV), 'parada não é alvo');
});

// ---------- Sunhome, Fortress of the Legion ----------
const SF = 'Sunhome, Fortress of the Legion';
const dobra = (e: any, nome: string, j = 0) => kw(e, objN(e, j, nome), 'golpeDuplo');
prova('Sunhome, Fortress of the Legion', 'terreno sem custo: {T}: {C}', () => {
  const e = cena({ campo: [[0, SF]], mao: [[0, 'Sol Ring'], A] }); const o = objN(e, 0, SF); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature')); ok(M.fontesDeMana(e, 0).some((f: any) => f.id === o.id && f.pacotes.some((k: any) => k.C === 1)), 'dá {C}'); ok(podeConjurar(e, 'Sol Ring'), 'paga um {1}');
});
prova('Sunhome, Fortress of the Legion', '{2}{R}{W},{T}: a criatura alvo ganha golpe duplo até o fim do turno; custo: precisa de R, W, mais 2 e a própria Sunhome virada (quatro outros terrenos)', () => {
  const pode = (campo: any[]) => { const e = cena({ campo: [[0, SF], [0, GB], ...campo], mao: [A] }); M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SF); };
  ok(pode([[0, MT], [0, PL], [0, W], [0, W]]), 'R, W e dois quaisquer: sim'); ok(!pode([[0, MT], [0, PL], [0, W]]), 'só três outros: não (a Sunhome não paga a si mesma)'); ok(!pode([[0, PL], [0, W], [0, W], [0, W]]), 'sem vermelho não'); ok(!pode([[0, MT], [0, W], [0, W], [0, W]]), 'sem branco não');
  const e = cena({ campo: [[0, SF], [0, GB], [0, MT], [0, PL], [0, W], [0, W]], mao: [A] }); M.avancar(e); ativa(e, SF); resolveTudo(e, alvoN(e, GB)); ok(dobra(e, GB), 'Urso com golpe duplo'); ok(objN(e, 0, SF).virada, 'Sunhome virou'); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length, 5, 'cinco terrenos virados');
});
prova('Sunhome, Fortress of the Legion', 'golpe duplo de verdade: o Urso 2/2 atacando sem bloqueio causa 4 de dano; só até o fim do turno', () => {
  const e = cena({ campo: [[0, SF], [0, GB], [0, MT], [0, PL], [0, W], [0, W]], mao: [A] }); M.avancar(e); ativa(e, SF); resolveTudo(e, alvoN(e, GB)); const v = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), v - 4, 'dois golpes de 2');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); andaAte(e, 'principal1'); ok(!dobra(e, GB), 'acabou');
});
prova('Sunhome, Fortress of the Legion', 'o alvo pode ser qualquer criatura, inclusive a do oponente', () => {
  const e = cena({ campo: [[0, SF], [1, HG], [0, GB], [0, MT], [0, PL], [0, W], [0, W]], mao: [A] }); const l: string[] = []; M.avancar(e); ativa(e, SF); resolveTudo(e, ou(listaAlvo(e, l), alvoN(e, HG, 1))); ok(l.includes(HG) && l.includes(GB), 'ambas: ' + l); ok(dobra(e, HG, 1), 'Gigante dele ganhou golpe duplo'); ok(!dobra(e, GB), 'o meu Urso não');
});

// ---------- Guardian of Faith ----------
const GF = 'Guardian of Faith';
const faseado = (e: any, n: string, j = 0) => (Object.values(e.objs) as any[]).find((o: any) => o.n === n && o.ctrl === j)?.zona === 'faseado';
/** escolhe os alvos (vários) pelo nome e termina com 'pronto' */
const alvosVarios = (e: any, ...ns: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && ns.includes(e.objs[o.o].n) && !e._ja?.includes(o.o)); if (k >= 0) { (e._ja ||= []).push(p.ops[k].o); return k; } return Math.max(0, p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar')); };
prova('Guardian of Faith', '{1}{W}{W} 3/2 Espírito Cavaleiro com lampejo e vigilância: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(3, PL), mao: [[0, GF], A] }), GF), 'três Planícies'); ok(!podeConjurar(cena({ campo: terr(2, PL), mao: [[0, GF], A] }), GF), 'dois não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, GF], A] }), GF), 'um branco só não');
  const e = cena({ campo: terr(3, PL), mao: [[0, GF], A] }); joga(e, GF); const o = objN(e, 0, GF); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'lampejo') && kw(e, o, 'vigilancia'), 'lampejo e vigilância'); ok(M.dadoDe(e, o).sub.includes('Spirit') && M.dadoDe(e, o).sub.includes('Knight'), 'Espírito Cavaleiro');
});
prova('Guardian of Faith', 'lampejo: conjurável no turno do oponente (instantâneo)', () => {
  const e = cena({ campo: terr(3, PL), mao: [[0, GF], A] }); e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); let visto = false;
  for (let g = 0; e.perg && g < 10 && !visto; g++) { if (e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GF)) visto = true; else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.turno.ativo === 0); if (!e.perg && !visto) M.avancar(e, (x: any) => x.turno.ativo === 0 || !!x.perg); }
  ok(visto, 'oferecido a mim durante o turno dele');
});
prova('Guardian of Faith', 'ao entrar: qualquer número de OUTRAS criaturas minhas saem de fase (duas de três); a do oponente e a própria Guardiã não são alvo', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB], [0, HG], [0, LE], [1, SA]], mao: [[0, GF], A] }); const l: string[] = []; M.avancar(e); conj(e, GF); resolveTudo(e, ou(listaAlvo(e, l), alvosVarios(e, GB, HG)));
  ok(!l.includes(GF) && !l.includes(SA), 'só as outras minhas: ' + l); ok(l.includes(GB) && l.includes(HG) && l.includes(LE), 'as três minhas ofertadas: ' + l);
  ok(faseado(e, GB) && faseado(e, HG), 'Urso e Gigante saíram de fase'); ok(!faseado(e, LE), 'o Elfo ficou'); ok(noCampo(e, 0).includes(LE) && noCampo(e, 0).includes(GF), 'Elfo e Guardiã no campo'); ok(!noCampo(e, 0).includes(GB), 'Urso fora do campo'); ok(noCampo(e, 1).includes(SA), 'a Serra do oponente intacta');
});
prova('Guardian of Faith', '"qualquer número": posso escolher nenhuma (nada sai de fase) e posso escolher todas', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB], [0, HG]], mao: [[0, GF], A] }); M.avancar(e); conj(e, GF); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar')) : -1); ok(!faseado(e, GB) && !faseado(e, HG), 'nenhuma: tudo no campo');
  const f = cena({ campo: [...terr(3, PL), [0, GB], [0, HG]], mao: [[0, GF], A] }); M.avancar(f); conj(f, GF); resolveTudo(f, alvosVarios(f, GB, HG)); ok(faseado(f, GB) && faseado(f, HG), 'as duas saíram de fase');
});
prova('Guardian of Faith', 'saem de fase até o MEU próximo desvirar: voltam ao campo no começo do meu turno seguinte (não no do oponente)', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB]], mao: [[0, GF], A] }); M.avancar(e); conj(e, GF); resolveTudo(e, alvosVarios(e, GB)); ok(faseado(e, GB), 'fora');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 1, 'turno dele'); ok(faseado(e, GB), 'durante o turno dele segue fora');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 0, 'meu turno'); ok(!faseado(e, GB), 'voltou'); ok(noCampo(e, 0).includes(GB), 'Urso de volta ao campo');
});
prova('Guardian of Faith', 'fora de fase não pode ser alvo nem sofrer dano: o Raio do oponente não encontra o Urso', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB]], mao: [[0, GF], A] }); M.avancar(e); conj(e, GF); resolveTudo(e, alvosVarios(e, GB)); const l: string[] = [];
  e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); if (e.perg.tipo === 'alvo') l.push(...e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog' + o.jog));
  ok(!l.includes(GB), 'Urso não é alvo: ' + l);
});

// ---------- Eldritch Immunity ----------
const EI = 'Eldritch Immunity';
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, f); };
const opcaoSobrecarga = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.sobrecarga) : -1;
/** lista dos meus alvos legais do Raio do oponente (quem ele pode mirar); [] se a mágica nem foi oferecida */
const alvosDoRaio = (e: any, quem: string[] = []) => { e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); return e.perg.tipo === 'alvo' ? e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog' + o.jog) : quem; };
prova('Eldritch Immunity', '{C} instantânea Kindred Eldrazi: precisa de mana INCOLOR (Plains não paga, Wastes sim)', () => {
  ok(podeConjurar(cena({ campo: [[0, W], [0, GB]], mao: [[0, EI], A] }), EI), 'Wastes paga {C}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, GB]], mao: [[0, EI], A] }), EI), 'Plains não paga {C}'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, EI], A] }), EI), 'sem criatura minha não há alvo');
  const e = cena({ campo: [[0, W], [0, GB]], mao: [[0, EI], A] }); joga(e, EI, alvoN(e, GB)); const c = e.objs[e.jogs[0].zonas.cemiterio[0]]; ok(M.temTipo(e, c, 'Instant') && M.temTipo(e, c, 'Kindred') && M.dadoDe(e, c).sub.includes('Eldrazi'), 'Kindred Instant Eldrazi');
});
prova('Eldritch Immunity', 'alvo: só criatura MINHA (a do oponente não é alvo legal)', () => {
  const e = cena({ campo: [[0, W], [0, GB], [0, HG], [1, SA]], mao: [[0, EI], A] }); const l: string[] = []; joga(e, EI, ou(listaAlvo(e, l), alvoN(e, GB))); igual(l.sort(), [GB, HG], 'só as minhas');
});
prova('Eldritch Immunity', 'proteção contra cada cor até o fim do turno: o oponente não mira com Lightning Bolt (vermelho) e uma criatura vermelha não pode bloqueá-la; a incolor pode', () => {
  const e = cena({ campo: [[0, W], [0, GB]], mao: [[0, EI], A] }); joga(e, EI, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'protecao'), 'tem proteção'); const l = alvosDoRaio(e); ok(!l.includes(GB), 'Bolt não mira o Urso: ' + l);
  const f = cena({ campo: [[0, W], [0, GB], [1, HG], [1, 'Ornithopter']], mao: [[0, EI], A] }); joga(f, EI, alvoN(f, GB)); let r: string[] = []; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => f.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(!r.includes(HG), 'Gigante vermelho não bloqueia: ' + r); ok(r.includes('Ornithopter'), 'a Ornithopter incolor bloqueia: ' + r);
});
prova('Eldritch Immunity', 'só até o fim do turno e só a criatura escolhida (a outra continua alvo do Raio)', () => {
  const e = cena({ campo: [[0, W], [0, GB], [0, HG]], mao: [[0, EI], A] }); joga(e, EI, alvoN(e, GB)); ok(!kw(e, objN(e, 0, HG), 'protecao'), 'o Gigante não ganhou'); const l = alvosDoRaio(e); ok(l.includes(HG) && !l.includes(GB), 'só o Gigante é alvo: ' + l);
  const f = cena({ campo: [[0, W], [0, GB]], mao: [[0, EI], A] }); joga(f, EI, alvoN(f, GB)); andaAte(f, 'final'); f.perg = null!; M.avancar(f); andaAte(f, 'principal1'); ok(!kw(f, objN(f, 0, GB), 'protecao'), 'acabou no fim do turno');
});
prova('Eldritch Immunity', 'Sobrecarga {4}{C}: cada criatura minha ganha proteção (não a do oponente); a opção só aparece com cinco terrenos', () => {
  const e = cena({ campo: [[0, W], ...terr(4, PL), [0, GB], [0, HG], [1, SA]], mao: [[0, EI], A] }); joga(e, EI, ou(opcaoSobrecarga, alvoN(e, GB))); ok(kw(e, objN(e, 0, GB), 'protecao') && kw(e, objN(e, 0, HG), 'protecao'), 'as duas minhas'); ok(!kw(e, objN(e, 1, SA), 'protecao'), 'a do oponente não'); igual(virados(e, PL) + virados(e, W), 5, 'paguei cinco'); const l = alvosDoRaio(e); ok(!l.includes(GB) && !l.includes(HG), 'nenhuma é alvo: ' + l);
  const f = cena({ campo: [[0, W], ...terr(4, PL), [0, GB], [0, HG]], mao: [[0, EI], A] }); joga(f, EI, ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.sobrecarga) : -1, alvoN(f, GB))); ok(kw(f, objN(f, 0, GB), 'protecao') && !kw(f, objN(f, 0, HG), 'protecao'), 'pelo custo normal só o alvo'); igual(virados(f, PL) + virados(f, W), 1, 'paguei só {C}');
  const g = cena({ campo: [[0, W], ...terr(3, PL), [0, GB], [0, HG]], mao: [[0, EI], A] }); let viu = false; joga(g, EI, (p: any) => { if (p.tipo === 'opcao') viu = true; return alvoN(g, GB)(p); }); ok(!viu, 'com quatro terrenos nem pergunta a opção'); ok(!kw(g, objN(g, 0, HG), 'protecao'));
});

// ---------- Angel's Grace ----------
const AG = "Angel's Grace";
const autoRaio = (e: any) => joga(e, LB, alvoJ(0));
prova("Angel's Grace", '{W} instantânea com segundo dividido: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, PL]], mao: [[0, AG], A] }), AG), 'uma Planície'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, AG], A] }), AG), 'sem branco não');
  const e = cena({ campo: [[0, PL]], mao: [[0, AG], A] }); joga(e, AG); const c = e.objs[e.jogs[0].zonas.cemiterio[0]]; ok(M.temTipo(e, c, 'Instant') && c.n === AG); ok(kw(e, c, 'segundoDividido'), 'segundo dividido');
});
prova("Angel's Grace", 'dano que levaria minha vida abaixo de 1 a deixa em 1: com 3 de vida, meu próprio Raio (3) me deixa com 1; mais um Raio e continuo com 1 e no jogo', () => {
  const e = cena({ campo: [[0, PL], [0, MT], [0, MT]], mao: [[0, AG], [0, LB], [0, LB], A] }); e.jogs[0].vida = 3; joga(e, AG); autoRaio(e); igual(vida(e, 0), 1, 'ficou em 1, não 0'); ok(!e.fim, 'ainda jogando'); autoRaio(e); igual(vida(e, 0), 1, 'o segundo Raio também'); ok(!e.fim, 'ainda jogando');
  const c = cena({ campo: [[0, MT]], mao: [[0, LB], A] }); c.jogs[0].vida = 3; autoRaio(c); ok(c.fim || vida(c, 0) <= 0, 'controle: sem a Graça eu morro');
});
prova("Angel's Grace", 'dano maior que a vida: com 2 de vida o Raio (3) deixa em 1; não impede o dano que não leva abaixo de 1 (40 → 37)', () => {
  const e = cena({ campo: [[0, PL], [0, MT]], mao: [[0, AG], [0, LB], A] }); e.jogs[0].vida = 2; joga(e, AG); autoRaio(e); igual(vida(e, 0), 1);
  const f = cena({ campo: [[0, PL], [0, MT]], mao: [[0, AG], [0, LB], A] }); joga(f, AG); autoRaio(f); igual(vida(f, 0), 37, 'dano comum passa normalmente');
});
prova("Angel's Grace", '"não pode perder o jogo": perder vida sem ser por dano (perder 50) leva a 0 ou menos, mas o jogo não acaba neste turno; no turno seguinte eu perco', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, AG], A] }); joga(e, AG); M.perderVidaFx(e, [0], 50); ok(vida(e, 0) <= 0, 'vida ≤ 0: ' + vida(e, 0)); ok(!e.fim, 'o jogo segue (não posso perder)');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); andaAte(e, 'manutencao'); ok(e.fim, 'acabou o efeito: perco (vida ≤ 0)');
});
prova("Angel's Grace", '"oponentes não podem vencer": com a Graça o oponente não vence mesmo eu tendo 0 de vida (e o efeito vale até o fim do turno, não só para o dano)', () => {
  const e = cena({ campo: [[0, PL], [0, MT]], mao: [[0, AG], A] }); joga(e, AG); e.jogs[0].vida = 0; e.perg = null!; M.avancar(e); ok(!e.fim, 'no fim de todos os checks o jogo não acabou'); const f = cena({ campo: [[0, PL]], mao: [A] }); f.jogs[0].vida = 0; f.perg = null!; M.avancar(f); ok(f.fim, 'controle: sem a Graça, vida 0 perde');
});
prova("Angel's Grace", 'segundo dividido: com a Graça na pilha o oponente não pode responder com Lightning Bolt', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, AG], A] }); e.por(1, LB, { zona: 'mao' }); e.por(1, MT); M.avancar(e); conj(e, AG); let podia = false;
  for (let g = 0; e.perg && e.pilha.length && g < 10; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')) podia = true; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.pilha.length === 0); }
  ok(!podia, 'ele nunca teve o Raio oferecido com a Graça na pilha');
});

// ---------- Vile Entomber ----------
const VE = 'Vile Entomber';
prova('Vile Entomber', '{2}{B}{B} Zumbi Bruxo 2/2 com toque mortal: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(4, SW), mao: [[0, VE], A] }), VE), 'quatro'); ok(!podeConjurar(cena({ campo: terr(3, SW), mao: [[0, VE], A] }), VE), 'três não'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, SW]], mao: [[0, VE], A] }), VE), 'um preto só não');
  const e = cena({ campo: terr(4, SW), mao: [[0, VE], A] }); joga(e, VE); const o = objN(e, 0, VE); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'toqueMortifero'), 'toque mortal'); ok(M.dadoDe(e, o).sub.includes('Zombie') && M.dadoDe(e, o).sub.includes('Warlock'), 'Zumbi Bruxo');
});
prova('Vile Entomber', 'ao entrar: procuro QUALQUER carta (terreno ou não) e ponho no CEMITÉRIO (não na mão), depois embaralho', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, VE], A] }); noGrim(e, LB); noGrim(e, FO); const l: string[] = []; const ord = e.jogs[0].zonas.grimorio.slice().join(','); const m0 = mao(e);
  joga(e, VE, ou(listaCartas(e, l), pegaCarta(e, LB))); ok(cemit(e).includes(LB), 'Raio no cemitério'); ok(!noMao(e).includes(LB), 'não está na mão'); igual(mao(e), m0 - 1, 'só a Entomber saiu da mão'); ok(l.includes(LB) && l.includes(FO) && l.includes(W), 'qualquer tipo: ' + [...new Set(l)]);
  igual(grim(e), 31, '32 − 1'); ok(e.jogs[0].zonas.grimorio.slice().join(',') !== ord, 'embaralhou');
});
prova('Vile Entomber', 'procura no MEU grimório (o do oponente fica igual) e a criatura fica no campo', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, VE], A] }); const g1 = grim(e, 1); joga(e, VE); igual(grim(e, 1), g1, 'o dele não muda'); igual(cemit(e).length, 1, 'uma carta no meu cemitério'); ok(noCampo(e, 0).includes(VE));
});
prova('Vile Entomber', 'toque mortal: bloqueada por um Hill Giant 3/3, a Entomber 2/2 mata o Gigante (e morre)', () => {
  const e = cena({ campo: [[0, VE], [1, HG]], mao: [A] }); objN(e, 0, VE).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, VE)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); ok(cemit(e, 1).includes(HG), 'o Gigante morreu com 2 de dano'); ok(cemit(e).includes(VE), 'a Entomber também');
});

// ---------- Search for Tomorrow ----------
const ST = 'Search for Tomorrow';
const tempo = (o: any) => (o?.marc as any)?.time || 0;
const suspensa = (e: any, n: string) => e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === n);
prova('Search for Tomorrow', '{2}{G} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, ST], A] }), ST), 'Floresta + 2'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, ST], A] }), ST), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, ST], A] }), ST), 'dois não');
});
prova('Search for Tomorrow', 'procura um terreno BÁSICO e o põe no campo DESVIRADO (não entra virado), depois embaralha; não básico não é oferecido', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, ST], A] }); noGrim(e, IS); noGrim(e, 'Evolving Wilds'); noGrim(e, GB); const l: string[] = []; const ord = e.jogs[0].zonas.grimorio.slice().join(',');
  joga(e, ST, ou(listaCartas(e, l), pegaCarta(e, IS))); ok(noCampo(e, 0).includes(IS), 'Ilha no campo'); igual(virados(e, IS), 0, 'desvirada'); ok(l.includes(IS) && !l.includes('Evolving Wilds') && !l.includes(GB), 'só básicos: ' + [...new Set(l)]); ok(e.jogs[0].zonas.grimorio.slice().join(',') !== ord, 'embaralhou'); igual(grim(e), 32, '35 − ... o grimório perdeu a Ilha: 33 − 1');
});
prova('Search for Tomorrow', 'Suspender 2—{G}: do hand pago {G}, vai ao exílio com dois marcadores de tempo; com só uma Floresta é a única opção', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, ST], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ST), 'sem {2}{G}: não conjura'); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === ST); resolveTudo(e);
  const o = suspensa(e, ST); ok(o, 'exilada'); igual(tempo(o), 2, 'dois marcadores'); igual(virados(e, FO), 1, 'paguei {G}'); ok(!noMao(e).includes(ST), 'saiu da mão');
  const f = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, ST], A] }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'suspender' && f.objs[o.id].n === ST) && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === ST), 'com três terrenos: as duas opções');
  const g = cena({ campo: terr(3, W), mao: [[0, ST], A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'suspender'), 'sem verde não suspende');
});
prova('Search for Tomorrow', 'suspensa: tira um marcador a cada manutenção MINHA; ao tirar o último conjuro de graça e pego o básico', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, ST], A] }); noGrim(e, IS); const gr = e.jogs[0].zonas.grimorio; gr.unshift(gr.pop()!); M.avancar(e); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === ST); resolveTudo(e); const f = (p: any) => ou((q: any) => q.tipo === 'jogar' ? q.ops.findIndex((o: any) => o.a === 'jogar') : -1, sim, pegaCarta(e, IS))(p);
  andaAte(e, 'manutencao'); andaAte(e, 'principal1', f); ok(e.turno.ativo === 1, 'turno do oponente'); igual(tempo(suspensa(e, ST)), 2, 'o upkeep dele não tira');
  andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); ok(e.turno.ativo === 0); igual(tempo(suspensa(e, ST)), 1, 'minha manutenção: 1 marcador'); ok(!noCampo(e, 0).includes(IS), 'ainda não');
  andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); resolveTudo(e, f); ok(noCampo(e, 0).includes(IS), 'Ilha entrou'); ok(cemit(e).includes(ST), 'a mágica foi ao cemitério'); ok(!suspensa(e, ST), 'saiu do exílio'); igual(virados(e, IS), 0, 'desvirada'); igual(virados(e, FO), 0, 'não gastei mana na conjuração livre');
});
prova('Search for Tomorrow', 'suspensa: "pode" conjurar — se recuso, não entra terreno e a carta fica no exílio (sem marcadores)', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, ST], A] }); noGrim(e, IS); M.avancar(e); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === ST); resolveTudo(e); const f = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'naoJogar') : -1; const t0 = noCampo(e, 0).length;
  for (let i = 0; i < 4; i++) { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); } resolveTudo(e, f); igual(noCampo(e, 0).length, t0, 'nenhum terreno'); ok(suspensa(e, ST), 'segue no exílio'); igual(tempo(suspensa(e, ST)), 0, 'sem marcadores');
});

// ---------- Evacuation ----------
const EV = 'Evacuation';
prova('Evacuation', '{3}{U}{U} instantânea: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, EV], A] }), EV), 'cinco com duas Ilhas'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, EV], A] }), EV), 'uma Ilha só não'); ok(!podeConjurar(cena({ campo: terr(4, IS), mao: [[0, EV], A] }), EV), 'quatro não');
});
prova('Evacuation', 'devolve TODAS as criaturas às mãos dos donos (minhas e do oponente, artefato criatura, Mutavault animada); não mexe em terreno, artefato nem encantamento; fichas somem', () => {
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS), [0, GB], [0, 'Ornithopter'], [0, 'Mutavault'], [1, HG], [1, SA], [0, 'Sol Ring'], [1, 'Ghostly Prison']], mao: [[0, EV], A] }); M.avancar(e); ativa(e, 'Mutavault'); resolveTudo(e); const m0 = mao(e), n0 = mao(e, 1);
  joga(e, EV); ok(noMao(e).includes(GB) && noMao(e).includes('Ornithopter') && noMao(e).includes('Mutavault'), 'minhas na mão (inclusive a artefato criatura e a Mutavault animada)'); ok(noMao(e, 1).includes(HG) && noMao(e, 1).includes(SA), 'dele na mão dele'); ok(noCampo(e).filter((n: string) => [GB, HG, SA].includes(n)).length === 0, 'campo sem criaturas');
  ok(!noCampo(e, 0).includes('Mutavault'), 'a Mutavault animada saiu do campo'); igual(noCampo(e, 0).filter((n: string) => n === W).length, 3, 'terrenos ficam'); ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 1).includes('Ghostly Prison'), 'artefato e encantamento ficam'); igual(mao(e, 1), n0 + 2, 'dele +2'); igual(mao(e), m0 - 1 + 3, 'minha mão: −Evacuation +3 criaturas');
});
prova('Evacuation', 'ficha de criatura que volta à mão deixa de existir (Goblins do Krenko\'s Command)', () => {
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS), ...terr(2, MT)], mao: [[0, KC], [0, EV], A] }); joga(e, KC); igual(fichas(e).length, 2); joga(e, EV); igual(fichas(e).length, 0, 'fichas sumiram'); ok(!noMao(e).some((n: string) => n.includes('Goblin')), 'nem na mão');
});
prova('Evacuation', 'instantânea: posso conjurar no combate (atacante do oponente volta à mão)', () => {
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS), [1, GB]], mao: [[0, EV], A] }); ok(podeConjurar(e, EV), 'principal: sim'); const f = cena({ campo: [...terr(3, W), ...terr(2, IS), [1, GB]], mao: [[0, EV], A] }); f.por(1, LB, { zona: 'mao' }); let visto = false;
  f.turno.ativo = 1; f.perg = null!; M.avancar(f); for (let g = 0; f.perg && g < 14 && !visto; g++) { if (f.perg.j === 0 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === EV)) visto = true; else M.responder(f, Math.max(0, f.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.turno.ativo === 0); if (!f.perg && !visto) M.avancar(f, (x: any) => x.turno.ativo === 0 || !!x.perg); }
  ok(visto, 'oferecida durante o turno do oponente');
});

// ---------- As Foretold ----------
const AF = 'As Foretold';
const comTempo = (e: any, n: number) => { (objN(e, 0, AF).marc as any).time = n; e.vCamada = (e.vCamada || 0) + 1; e.perg = null!; M.avancar(e); };
prova('As Foretold', '{2}{U} encantamento: custo e cor; ao entrar não tem marcador de tempo', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, AF], A] }), AF), 'três com Ilha'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, AF], A] }), AF), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, AF], A] }), AF), 'dois não');
  const e = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, AF], A] }); joga(e, AF); igual(tempo(objN(e, 0, AF)), 0, 'zero marcadores');
});
prova('As Foretold', 'no começo da MINHA manutenção ganha um marcador de tempo (a do oponente não conta)', () => {
  const e = cena({ campo: [[0, AF]], mao: [A] }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 1); igual(tempo(objN(e, 0, AF)), 0, 'a dele: nada');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 0); igual(tempo(objN(e, 0, AF)), 1, 'a minha: 1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(tempo(objN(e, 0, AF)), 2, 'mais uma: 2');
});
prova('As Foretold', 'sem marcadores (X=0) só mágica de valor 0 sai de graça: Lightning Bolt ({R}, valor 1) sem terreno não é conjurável', () => {
  const e = cena({ campo: [[0, AF]], mao: [[0, LB], A] }); ok(!podeConjurar(e, LB), 'valor 1 > 0'); const f = cena({ campo: [[0, AF]], mao: [[0, 'Ornithopter'], A] }); ok(podeConjurar(f, 'Ornithopter'), 'Ornithopter (valor 0) sai de graça');
});
prova('As Foretold', 'com 1 marcador: Lightning Bolt (valor 1) sai por {0}; Grizzly Bears (valor 2) não', () => {
  const e = cena({ campo: [[0, AF]], mao: [[0, LB], [0, GB], A] }); comTempo(e, 1); ok(podeConjurar(e, LB), 'Raio de graça'); ok(!podeConjurar(e, GB), 'Urso (valor 2) não'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'o Raio resolveu'); ok(cemit(e).includes(LB));
  const f = cena({ campo: [[0, AF], [0, MT]], mao: [[0, LB], A] }); comTempo(f, 1); joga(f, LB, alvoJ(1)); igual(virados(f, MT), 0, 'a Montanha nem foi usada');
});
prova('As Foretold', 'com 2 marcadores o Urso (valor 2) sai de graça; Serra Angel (valor 5) não', () => {
  const e = cena({ campo: [[0, AF]], mao: [[0, GB], [0, SA], A] }); comTempo(e, 2); ok(podeConjurar(e, GB), 'Urso'); ok(!podeConjurar(e, SA), 'Serra Angel não'); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'entrou no campo');
});
prova('As Foretold', '"uma vez por turno": depois da primeira mágica grátis a segunda precisa de mana', () => {
  const e = cena({ campo: [[0, AF]], mao: [[0, LB], [0, LB], A] }); comTempo(e, 3); joga(e, LB, alvoJ(1)); ok(!podeConjurar(e, LB), 'a segunda não sai de graça'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, AF], [0, MT]], mao: [[0, LB], [0, LB], A] }); comTempo(f, 3); joga(f, LB, alvoJ(1)); ok(podeConjurar(f, LB), 'com uma Montanha pago a segunda'); joga(f, LB, alvoJ(1)); igual(vida(f, 1), 34, 'duas mágicas');
});
prova('As Foretold', 'com mana sobrando vêm duas opções (grátis e custo normal): pagando o custo normal a Montanha vira e a grátis do turno continua disponível para a outra mágica', () => {
  const e = cena({ campo: [[0, AF], [0, MT]], mao: [[0, LB], [0, LB], A] }); comTempo(e, 1); M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB).length, 4, 'dois Raios × (grátis, normal)');
  jogaCusto(e, LB, true, alvoJ(1)); igual(virados(e, MT), 1, 'paguei {R}'); igual(vida(e, 1), 37); jogaCusto(e, LB, false, alvoJ(1)); igual(vida(e, 1), 34, 'o segundo saiu de graça (a grátis não foi gasta)'); igual(virados(e, MT), 1, 'sem mana a mais');
});

// ---------- Winds of Abandon ----------
const WA = 'Winds of Abandon';
const terrenosDe = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
prova('Winds of Abandon', '{1}{W} feitiço: custo e cor; alvo é criatura que EU NÃO controlo (a minha não é alvo; sem criatura dele não se conjura)', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, PL), [1, HG]], mao: [[0, WA], A] }), WA), 'dois terrenos e criatura dele'); ok(!podeConjurar(cena({ campo: [[0, PL], [1, HG]], mao: [[0, WA], A] }), WA), 'um terreno não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [1, HG]], mao: [[0, WA], A] }), WA), 'sem branco não');
  ok(!podeConjurar(cena({ campo: [...terr(2, PL), [0, GB]], mao: [[0, WA], A] }), WA), 'só criatura minha: sem alvo, não conjura'); const e = cena({ campo: [...terr(2, PL), [0, GB], [1, HG], [1, SA]], mao: [[0, WA], A] }); const l: string[] = []; joga(e, WA, ou(listaAlvo(e, l), alvoN(e, HG))); igual(l.sort(), [HG, SA], 'só as dele');
});
prova('Winds of Abandon', 'exila a criatura alvo e o controlador dela busca um BÁSICO para o campo VIRADO, depois embaralha (o meu grimório não muda)', () => {
  const e = cena({ campo: [...terr(2, PL), [1, HG], [1, MT]], mao: [[0, WA], A] }); noGrim(e, IS, 1); noGrim(e, 'Evolving Wilds', 1); const l: string[] = []; const g0 = grim(e), ord = e.jogs[1].zonas.grimorio.slice().join(','); const n0 = terrenosDe(e, 1).length;
  joga(e, WA, ou(alvoN(e, HG), listaCartas(e, l), pegaCarta(e, IS))); ok(exil(e, 1).includes(HG), 'Gigante exilado'); ok(!cemit(e, 1).includes(HG), 'não morreu'); igual(terrenosDe(e, 1).length, n0 + 1, 'ele ganhou um terreno'); igual(virados(e, IS, 1), 1, 'a Ilha entrou VIRADA'); ok(!l.includes('Evolving Wilds'), 'não básico fora: ' + [...new Set(l)]); igual(grim(e), g0, 'meu grimório intacto'); ok(e.jogs[1].zonas.grimorio.slice().join(',') !== ord, 'ele embaralhou'); ok(cemit(e).includes(WA));
});
prova('Winds of Abandon', 'ele pode não achar: sem básico no grimório só perde a criatura (e a carta que fosse terreno não básico não entra)', () => {
  const e = cena({ campo: [...terr(2, PL), [1, HG]], mao: [[0, WA], A] }); e.jogs[1].zonas.grimorio.length = 0; noGrim(e, 'Evolving Wilds', 1); const n0 = terrenosDe(e, 1).length; joga(e, WA, alvoN(e, HG)); ok(exil(e, 1).includes(HG)); igual(terrenosDe(e, 1).length, n0, 'nenhum terreno novo');
});
prova('Winds of Abandon', 'exilar uma ficha também dá o terreno (a ficha foi exilada): Goblin do Krenko\'s Command do oponente', () => {
  const e = cena({ campo: [...terr(2, PL), ...terr(2, MT, 1)], mao: [[0, WA], A, [1, KC]] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === KC); resolveTudo(e);
  igual(fichas(e, 1).length, 2); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 0, 'meu turno'); const n0 = terrenosDe(e, 1).length; joga(e, WA, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ficha)) : -1); igual(fichas(e, 1).length, 1, 'uma ficha exilada'); igual(terrenosDe(e, 1).length, n0 + 1, 'e ele ganhou um terreno');
});
prova('Winds of Abandon', 'Sobrecarga {4}{W}{W}: exila CADA criatura que não controlo e cada controlador busca um básico por criatura exilada (as minhas ficam)', () => {
  const e = cena({ campo: [...terr(6, PL), [0, GB], [1, HG], [1, SA], [1, LE]], mao: [[0, WA], A] }); for (let i = 0; i < 3; i++) noGrim(e, IS, 1); const n0 = terrenosDe(e, 1).length;
  joga(e, WA, ou(opcaoSobrecarga, pegaCarta(e, IS))); ok(exil(e, 1).includes(HG) && exil(e, 1).includes(SA) && exil(e, 1).includes(LE), 'as três dele exiladas'); ok(noCampo(e, 0).includes(GB), 'o meu Urso fica'); igual(terrenosDe(e, 1).length, n0 + 3, 'três terrenos para ele'); igual(virados(e, IS, 1), 3, 'três Ilhas viradas'); igual(virados(e, PL), 6, 'paguei seis');
  const f = cena({ campo: [...terr(5, PL), [1, HG]], mao: [[0, WA], A] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'conjurar' && f.objs[o.id].n === WA).length, 1, 'com cinco só o custo normal');
});
prova('Winds of Abandon', 'Sobrecarga com dois oponentes: cada um busca pelos SEUS exilados', () => {
  const e = cena({ jogs: 3, campo: [...terr(6, PL), [1, HG], [2, SA], [2, LE]], mao: [[0, WA], A] }); for (let i = 0; i < 3; i++) { noGrim(e, IS, 1); noGrim(e, FO, 2); } const a1 = terrenosDe(e, 1).length, a2 = terrenosDe(e, 2).length;
  joga(e, WA, opcaoSobrecarga); igual(terrenosDe(e, 1).length, a1 + 1, 'o 1 perdeu uma e ganhou um'); igual(terrenosDe(e, 2).length, a2 + 2, 'o 2 perdeu duas e ganhou dois');
});

// ---------- Norn's Annex ----------
const NA = "Norn's Annex";
const pagarCombate = (p: any) => p.ops.findIndex((o: any) => o.a === 'pagar');
prova("Norn's Annex", '{3}{W/P}{W/P} artefato: com 3 terrenos mais 4 de vida (duas vezes 2 de vida); com cinco terrenos (duas Planícies) também sai; dois terrenos só não', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, NA], A] }); ok(podeConjurar(e, NA), 'três terrenos + 4 de vida'); joga(e, NA); ok(noCampo(e, 0).includes(NA)); igual(vida(e, 0), 36, 'paguei 4 de vida'); ok(M.temTipo(e, objN(e, 0, NA), 'Artifact'), 'artefato');
  const f = cena({ campo: [...terr(3, W), ...terr(2, PL)], mao: [[0, NA], A] }); joga(f, NA); ok(noCampo(f, 0).includes(NA), 'com Planícies também'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, NA], A] }), NA), 'dois terrenos não');
});
prova("Norn's Annex", 'criaturas não podem atacar VOCÊ sem pagar {W} por criatura: pergunta o custo; pagando com Planície o ataque sai; recusando não ataca', () => {
  const e = cena({ campo: [[1, NA], [0, GB], [0, PL]] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); igual(e.perg && e.perg.tipo, 'custoCombate', 'pergunta o custo');
  M.responder(e, pagarCombate(e.perg)); andaAte(e, 'principal2'); igual(vida(e, 1), 38, 'o Urso bateu'); igual(virados(e, PL), 1, 'paguei {W} com a Planície');
  const g = cena({ campo: [[1, NA], [0, GB], [0, PL]] }); objN(g, 0, GB).doente = false; ate(g, 'atacar'); atacaCom(g, objN(g, 0, GB)); fecha(g, 'atacar'); M.responder(g, g.perg.ops.findIndex((o: any) => o.a !== 'pagar')); andaAte(g, 'principal2'); igual(vida(g, 1), 40, 'recusei o custo: não atacou'); igual(virados(g, PL), 0, 'e não gastei a Planície');
});
prova("Norn's Annex", 'o custo é POR criatura: dois atacantes e duas Planícies = dois pagamentos; com uma Planície só um deles ataca', () => {
  const e = cena({ campo: [[1, NA], [0, GB], [0, HG], [0, PL], [0, PL]] }); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar');
  for (let g = 0; e.perg && e.perg.tipo === 'custoCombate' && g < 4; g++) M.responder(e, pagarCombate(e.perg)); andaAte(e, 'principal2'); igual(virados(e, PL), 2, 'duas Planícies viradas'); igual(vida(e, 1), 35, 'os dois bateram (2 + 3)');
});
reprovada("Norn's Annex", 'sem mana branca o atacante paga {W/P} com 2 de vida por criatura', 'o imposto de ataque só aceita {W} em mana: sem Planície nenhuma o motor nem pergunta o custo e a criatura não ataca (Oracle: {W/P} pode ser pago com 2 de vida)', () => {
  const e = cena({ campo: [[1, NA], [0, GB]] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); const v0 = vida(e, 0); M.responder(e, pagarCombate(e.perg)); andaAte(e, 'principal2'); igual(vida(e, 0), v0 - 2); igual(vida(e, 1), 38);
});
reprovada("Norn's Annex", 'atacar um planeswalker meu também custa {W/P} por criatura', 'o ataque a um planeswalker do dono do Annex não é taxado: o Urso atacou a Elspeth com a Planície desvirada, sem pergunta de custo (loyalty 4 → 2)', () => {
  const e = cena({ campo: [[1, NA], [1, 'Elspeth, Knight-Errant'], [0, GB], [0, PL]] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { o: objN(e, 1, 'Elspeth, Knight-Errant').id }); fecha(e, 'atacar'); igual(e.perg && e.perg.tipo, 'custoCombate', 'pagar para atacar o planeswalker');
});
prova("Norn's Annex", 'só taxa quem ataca o DONO do Annex: o meu Annex não taxa o meu ataque ao oponente', () => {
  const f = cena({ campo: [[0, NA], [0, GB]] }); objN(f, 0, GB).doente = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); ok(!f.perg || f.perg.tipo !== 'custoCombate', 'meu Annex não taxa o meu ataque'); andaAte(f, 'principal2'); igual(vida(f, 1), 38);
});

// ---------- Black Sun's Zenith ----------
const BZ = "Black Sun's Zenith";
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const menos1 = (o: any) => (o.marc as any)?.['-1/-1'] || 0;
prova("Black Sun's Zenith", '{X}{B}{B} feitiço: custo mínimo {B}{B}; cada X soma um genérico', () => {
  ok(podeConjurar(cena({ campo: terr(2, SW), mao: [[0, BZ], A] }), BZ), 'X=0 com dois Pântanos'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, BZ], A] }), BZ), 'um preto só não'); ok(!podeConjurar(cena({ campo: terr(1, SW), mao: [[0, BZ], A] }), BZ), 'um terreno não');
  const e = cena({ campo: terr(4, SW), mao: [[0, BZ], A] }); M.avancar(e); conj(e, BZ); const l: number[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'x') l.push(...p.ops.map((o: any) => o.v)); return xis(0)(p); }); ok(l.includes(0) && l.includes(2) && !l.includes(3), 'X até 2 com 4 terrenos: ' + l);
});
prova("Black Sun's Zenith", 'X=2: ponho dois marcadores −1/−1 em CADA criatura (minhas e dele): 2/2 morre, 3/3 vira 1/1; marcador fica', () => {
  const e = cena({ campo: [...terr(4, SW), [0, GB], [0, HG], [1, SA], [1, GB]], mao: [[0, BZ], A] }); joga(e, BZ, xis(2)); ok(!noCampo(e).includes(GB), 'os dois Ursos (2/2) morreram'); const h = objN(e, 0, HG), s = objN(e, 1, SA); igual(menos1(h), 2, 'dois marcadores no Gigante'); igual(pt(e, h), [1, 1]); igual(pt(e, s), [2, 2], 'Serra Angel 4/4 → 2/2'); ok(cemit(e).includes(GB) && cemit(e, 1).includes(GB));
});
prova("Black Sun's Zenith", 'X=0 não muda criatura nenhuma; e a carta SE EMBARALHA no grimório (não vai ao cemitério): X=1 mata o Elfo 1/1', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB], [1, SA]], mao: [[0, BZ], A] }); const g0 = grim(e); joga(e, BZ, xis(0)); igual(pt(e, objN(e, 0, GB)), [2, 2], 'nada'); igual(pt(e, objN(e, 1, SA)), [4, 4]); igual(grim(e), g0 + 1, 'voltou ao grimório'); ok(!cemit(e).includes(BZ), 'não está no cemitério'); ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === BZ), 'está no grimório');
  const f = cena({ campo: [...terr(3, SW), [0, LE], [0, GB]], mao: [[0, BZ], A] }); joga(f, BZ, xis(1)); ok(!noCampo(f).includes(LE), 'Elfo 1/1 morreu'); igual(pt(f, objN(f, 0, GB)), [1, 1]); const ord = f.jogs[0].zonas.grimorio.slice().join(','); ok(ord.length > 0);
});
prova("Black Sun's Zenith", 'embaralha o grimório (a ordem muda) e não toca o do oponente', () => {
  const e = cena({ campo: terr(2, SW), mao: [[0, BZ], A] }); const ord = e.jogs[0].zonas.grimorio.slice().join(','); const o1 = e.jogs[1].zonas.grimorio.slice().join(','); joga(e, BZ, xis(0)); ok(e.jogs[0].zonas.grimorio.slice().join(',') !== ord, 'embaralhou'); igual(e.jogs[1].zonas.grimorio.slice().join(','), o1, 'o dele igual');
});

// ---------- Helm of Awakening ----------
const HE = 'Helm of Awakening';
prova('Helm of Awakening', '{2} artefato: custo; entra sem efeito sobre si mesmo (só reduz mágicas depois)', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, HE], A] }), HE), 'dois'); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, HE], A] }), HE), 'um não'); const e = cena({ campo: terr(2, W), mao: [[0, HE], A] }); joga(e, HE); ok(M.temTipo(e, objN(e, 0, HE), 'Artifact'));
});
reprovada('Helm of Awakening', 'TODAS as mágicas custam {1} a menos (qualquer tipo): Serra Angel {3}{W}{W} com quatro Planícies, Day of Judgment {2}{W}{W} com três, Divination {2}{U} com dois', 'o desconto não existe: com o Helm em campo a Serra Angel continua exigindo cinco terrenos e a Day of Judgment quatro (o banco filtra tipo "Spell", que não é tipo de carta)', () => {
  ok(podeConjurar(cena({ campo: [[0, HE], ...terr(4, PL)], mao: [[0, SA], A] }), SA), 'Serra {2}{W}{W}'); ok(!podeConjurar(cena({ campo: [[0, HE], ...terr(3, PL)], mao: [[0, SA], A] }), SA), 'três não');
  ok(podeConjurar(cena({ campo: [[0, HE], ...terr(3, PL)], mao: [[0, DJ], A] }), DJ), 'feitiço {1}{W}{W}'); ok(podeConjurar(cena({ campo: [[0, HE], ...terr(2, IS)], mao: [[0, 'Divination'], A] }), 'Divination'), 'Divination');
});
reprovada('Helm of Awakening', 'só reduz o genérico: Grizzly Bears {1}{G} fica {G} (uma Floresta basta); Lightning Bolt {R} e Llanowar Elves {G} continuam exigindo a cor', 'mesma causa: nenhum desconto é aplicado (o Urso continua custando dois)', () => {
  ok(podeConjurar(cena({ campo: [[0, HE], [0, FO]], mao: [[0, GB], A] }), GB), 'Urso com uma Floresta'); ok(!podeConjurar(cena({ campo: [[0, HE], [0, W]], mao: [[0, GB], A] }), GB), 'sem verde não');
});
reprovada('Helm of Awakening', 'vale para as mágicas do OPONENTE também (Serra Angel dele com quatro Planícies, no turno dele)', 'mesma causa: sem desconto o oponente precisa de cinco terrenos para a Serra Angel', () => {
  const e = cena({ campo: [[0, HE], ...terr(4, PL, 1)], mao: [A, [1, SA]] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); let visto = false;
  for (let g = 0; e.perg && g < 8 && !visto; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SA)) visto = true; else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.turno.ativo === 0); if (!e.perg && !visto) M.avancar(e, (x: any) => x.turno.ativo === 0 || !!x.perg); }
  ok(visto, 'ele conjura a Serra Angel com quatro terrenos');
});
reprovada('Helm of Awakening', 'empilha com outro desconto: com Honest Rutstein em campo a criatura custa {2} a menos (Serra Angel com três Planícies)', 'mesma causa: só o desconto da Rutstein vale (a Serra continua pedindo quatro terrenos)', () => {
  ok(podeConjurar(cena({ campo: [[0, HE], [0, HR], ...terr(3, PL)], mao: [[0, SA], A] }), SA), 'três com os dois'); ok(!podeConjurar(cena({ campo: [[0, HE], [0, HR], ...terr(2, PL)], mao: [[0, SA], A] }), SA), 'dois não');
});

// ---------- Split Up ----------
const SU = 'Split Up';
const modoM = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
prova('Split Up', '{1}{W}{W} feitiço: custo, cores; escolha de um modo (destruir viradas / destruir desviradas)', () => {
  ok(podeConjurar(cena({ campo: terr(3, PL), mao: [[0, SU], A] }), SU), 'três'); ok(!podeConjurar(cena({ campo: terr(2, PL), mao: [[0, SU], A] }), SU), 'dois não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, SU], A] }), SU), 'um branco só não');
  const e = cena({ campo: [...terr(3, PL), [0, GB]], mao: [[0, SU], A] }); M.avancar(e); conj(e, SU); igual(e.perg.tipo, 'modo'); igual(e.perg.ops.filter((o: any) => o.a === 'modo').length, 2, 'dois modos');
});
prova('Split Up', 'modo 1: destrói TODAS as criaturas viradas (minhas e do oponente); as desviradas ficam', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB, { virada: true }], [0, HG], [1, SA, { virada: true }], [1, LE]], mao: [[0, SU], A] }); joga(e, SU, modoM(0)); ok(!noCampo(e).includes(GB) && !noCampo(e).includes(SA), 'as viradas morreram'); ok(noCampo(e, 0).includes(HG) && noCampo(e, 1).includes(LE), 'as desviradas ficam'); ok(cemit(e).includes(GB) && cemit(e, 1).includes(SA));
});
prova('Split Up', 'modo 2: destrói TODAS as criaturas desviradas; as viradas ficam', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB, { virada: true }], [0, HG], [1, SA, { virada: true }], [1, LE]], mao: [[0, SU], A] }); joga(e, SU, modoM(1)); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(SA), 'as viradas ficam'); ok(!noCampo(e, 0).includes(HG) && !noCampo(e, 1).includes(LE), 'as desviradas morreram'); ok(cemit(e).includes(HG) && cemit(e, 1).includes(LE));
});
prova('Split Up', 'só criaturas: terreno virado, artefato e encantamento não morrem em nenhum dos modos; fichas desviradas somem no modo 2', () => {
  const e = cena({ campo: [...terr(3, PL), [0, 'Sol Ring', { virada: true }], [1, 'Ghostly Prison'], [0, MT], [0, MT]], mao: [[0, SU], [0, KC], A] }); joga(e, KC); igual(fichas(e).length, 2); joga(e, SU, modoM(1)); igual(fichas(e).length, 0, 'Goblins desvirados (acabaram de entrar) morreram'); ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 1).includes('Ghostly Prison'), 'artefato e encantamento ficam'); igual(noCampo(e, 0).filter((n: string) => n === PL).length, 3, 'terrenos ficam');
  const f = cena({ campo: [...terr(3, PL), [0, 'Mutavault', { virada: true }]], mao: [[0, SU], A] }); joga(f, SU, modoM(0)); ok(noCampo(f, 0).includes('Mutavault'), 'Mutavault virada, não animada: não é criatura');
});
prova('Split Up', 'sem nenhuma criatura nos dois modos: resolve sem erro', () => {
  const e = cena({ campo: terr(3, PL), mao: [[0, SU], A] }); joga(e, SU, modoM(0)); ok(cemit(e).includes(SU));
});

// ---------- Deafening Silence ----------
const DS = 'Deafening Silence';
prova('Deafening Silence', '{W} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, PL]], mao: [[0, DS], A] }), DS), 'uma Planície'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, DS], A] }), DS), 'sem branco não'); const e = cena({ campo: [[0, PL]], mao: [[0, DS], A] }); joga(e, DS); ok(noCampo(e, 0).includes(DS));
});
prova('Deafening Silence', 'cada jogador só pode conjurar UMA mágica que não seja criatura por turno: depois do primeiro Raio o segundo Raio e o feitiço não são oferecidos', () => {
  const e = cena({ campo: [[0, DS], [0, MT], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], [0, 'Divination'], A] }); ok(podeConjurar(e, LB), 'a primeira sim'); joga(e, LB, alvoJ(1)); ok(!podeConjurar(e, LB), 'a segunda Bolt não'); ok(!podeConjurar(e, 'Divination'), 'nem outro tipo'); igual(vida(e, 1), 37);
});
prova('Deafening Silence', 'criaturas não contam: mágica de criatura depois (e antes) da primeira não criatura é conjurável', () => {
  const e = cena({ campo: [[0, DS], [0, W], [0, FO], [0, FO], [0, MT]], mao: [[0, LB], [0, GB], [0, LE], A] }); joga(e, GB); ok(podeConjurar(e, LB), 'a criatura não gastou a quota'); joga(e, LB, alvoJ(1)); ok(podeConjurar(e, LE), 'e depois do Raio ainda dá criatura'); joga(e, LE); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(LE), 'duas criaturas e um Raio');
});
prova('Deafening Silence', 'vale para o OPONENTE: no turno dele a segunda mágica não criatura não é oferecida; a primeira sim', () => {
  const e = cena({ campo: [[0, DS]], mao: [A] }); e.por(1, LB, { zona: 'mao' }); e.por(1, LB, { zona: 'mao' }); for (let i = 0; i < 2; i++) e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  igual(e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB).length >= 1, true, 'a primeira é oferecida'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'a segunda não'); igual(vida(e, 0), 37, 'só um Raio');
});
prova('Deafening Silence', 'zera no turno seguinte: a quota volta', () => {
  const e = cena({ campo: [[0, DS], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); joga(e, LB, alvoJ(1)); ok(!podeConjurar(e, LB)); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 0); ok(podeConjurar(e, LB), 'no meu turno seguinte volto a poder');
});
prova('Deafening Silence', 'habilidades e terrenos não contam: ativar uma habilidade e jogar terreno depois do Raio é permitido', () => {
  const e = cena({ campo: [[0, DS], [0, MT], [0, 'Mutavault']], mao: [[0, LB], [0, FO], A] }); joga(e, LB, alvoJ(1)); ativa(e, 'Mutavault'); resolveTudo(e); ok(M.temTipo(e, objN(e, 0, 'Mutavault'), 'Creature'), 'habilidade ativada'); terreno(e, FO); ok(noCampo(e, 0).includes(FO), 'terreno jogado');
});

// ---------- Tormenting Voice ----------
const TV = 'Tormenting Voice';
const descarta = (e: any, n: string) => (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.a === 'descartar' && e.objs[o.id]?.n === n) : -1;
prova('Tormenting Voice', '{1}{R} feitiço: custo e cor; precisa de OUTRA carta na mão para descartar', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, TV], A] }), TV), 'dois terrenos e uma carta para descartar'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, TV], A] }), TV), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, TV], A] }), TV), 'um terreno não');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, TV]] }), TV), 'sem outra carta para descartar não conjura');
});
prova('Tormenting Voice', 'custo adicional: descarto uma carta (a que EU escolho) e compro duas: descartei o Urso, vieram as duas de cima', () => {
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, TV], [0, GB], [0, HG]] }); noGrim(e, LB); noGrim(e, SA); const m0 = mao(e); joga(e, TV, descarta(e, GB)); ok(cemit(e).includes(GB), 'Urso descartado'); ok(noMao(e).includes(HG), 'Gigante ficou'); ok(noMao(e).includes(LB) && noMao(e).includes(SA), 'as duas de cima vieram'); igual(mao(e), m0 - 2 + 2, 'saiu Voice e Urso, entraram duas'); ok(cemit(e).includes(TV)); igual(grim(e), 30, 'duas saíram do grimório');
});
prova('Tormenting Voice', 'o descarte é custo: acontece mesmo se escolho outra carta (Gigante), e posso descartar um terreno; o oponente não compra', () => {
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, TV], [0, GB], [0, HG]] }); const m1 = mao(e, 1); joga(e, TV, descarta(e, HG)); ok(cemit(e).includes(HG) && noMao(e).includes(GB), 'o outro descartado'); igual(mao(e, 1), m1, 'oponente não compra');
  const f = cena({ campo: [[0, MT], [0, W]], mao: [[0, TV], [0, PL]] }); joga(f, TV, descarta(f, PL)); ok(cemit(f).includes(PL), 'terreno descartado'); igual(mao(f), 2, 'duas cartas novas');
});
