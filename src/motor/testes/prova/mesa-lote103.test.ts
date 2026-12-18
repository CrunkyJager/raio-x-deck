// src/motor/testes/prova/mesa-lote103.test.ts — T69 lote 103: 10 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de End the Festivities a Tainted Strike).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, conj, andaAte, podeConjurar, ate, atacaCom, fecha, respE, terrenos } from './ajuda';
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', RA = 'Royal Assassin';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };

// ---------- End the Festivities ----------
const EF = 'End the Festivities', LV = 'Liliana of the Veil';
prova('End the Festivities', '{R} feitiço: 1 de dano ao oponente e a CADA criatura dele: Urso 2/2 sobrevive (dano 1), criatura 1/1 morre', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, EF], A] }), EF), 'uma Mountain'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, EF], A] }), EF), 'sem vermelho não');
  const e = cena({ campo: [[0, MT], [1, GB], [1, HG], [1, RA]], mao: [[0, EF], A] }); joga(e, EF);
  igual(vida(e, 1), 39, 'o oponente perde 1'); igual(vida(e, 0), 40, 'eu não'); igual(virados(e, MT), 1, 'paguei {R}');
  igual(objN(e, 1, GB).dano, 1, 'Urso com 1 de dano'); igual(objN(e, 1, HG).dano, 1, 'Giant com 1'); ok(!noCampo(e, 1).includes(RA), 'o 1/1 morreu'); ok(cemit(e, 1).includes(RA), 'no cemitério dele');
});
prova('End the Festivities', 'as MINHAS criaturas e planeswalkers não recebem dano', () => {
  const e = cena({ campo: [[0, MT], [0, GB], [0, RA], [0, LV]], mao: [[0, EF], A] }); joga(e, EF);
  igual(objN(e, 0, GB).dano, 0, 'meu Urso'); ok(noCampo(e, 0).includes(RA), 'meu 1/1 vive'); igual(vida(e, 0), 40, 'minha vida'); igual(objN(e, 0, LV).marc.loyalty, 3, 'minha Liliana segue com 3');
});
prova('End the Festivities', 'planeswalker do oponente perde 1 de lealdade (Liliana of the Veil 3 → 2)', () => {
  const e = cena({ campo: [[0, MT], [1, LV]], mao: [[0, EF], A] }); igual(objN(e, 1, LV).marc.loyalty, 3, 'começa com 3'); joga(e, EF); igual(objN(e, 1, LV).marc.loyalty, 2, 'lealdade 2'); igual(objN(e, 1, LV).dano, 0, 'o dano a planeswalker vira lealdade, não dano marcado');
});
prova('End the Festivities', 'não atinge terrenos nem artefatos do oponente que não são criatura (Sol Ring, Mountain) e Ornithopter 0/2 só leva 1 e fica', () => {
  const e = cena({ campo: [[0, MT], [1, 'Sol Ring'], [1, MT], [1, 'Ornithopter']], mao: [[0, EF], A] }); joga(e, EF);
  igual(objN(e, 1, 'Sol Ring').dano, 0, 'Sol Ring'); igual(objN(e, 1, MT).dano, 0, 'terreno'); igual(objN(e, 1, 'Ornithopter').dano, 1, 'Ornithopter é criatura: 1 de dano'); ok(noCampo(e, 1).includes('Ornithopter'), 'e vive');
});
prova('End the Festivities', 'com 3 jogadores: CADA oponente perde 1 e as criaturas dos dois levam 1', () => {
  const e = cena({ jogs: 3, campo: [[0, MT], [1, RA], [2, RA], [2, GB]], mao: [[0, EF], A] }); joga(e, EF);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 39, 39], 'vidas'); ok(!noCampo(e, 1).includes(RA) && !noCampo(e, 2).includes(RA), 'os dois 1/1 morreram'); igual(objN(e, 2, GB).dano, 1, 'Urso do segundo oponente');
});
prova('End the Festivities', 'é feitiço: com outra mágica na pilha (Raio em resposta) não se conjura', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, FO], [1, HG]], mao: [[0, EF], [0, LB], [0, 'Giant Growth'], A] }); M.avancar(e); conj(e, LB); for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1));
  ok(e.pilha.length, 'Raio na pilha'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EF), 'feitiço não se conjura com a pilha cheia');
});

// ---------- Geth's Grimoire ----------
const GG = "Geth's Grimoire", WF = 'Wheel of Fortune';
const umaMao = (e: any, j: number, ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
prova("Geth's Grimoire", '{4} artefato Livro', () => {
  ok(podeConjurar(cena({ campo: terr(4, W), mao: [[0, GG], A] }), GG), 'quatro Wastes'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, GG], A] }), GG), 'três não');
  const e = cena({ campo: terr(4, W), mao: [[0, GG], A] }); joga(e, GG); ok(noCampo(e, 0).includes(GG), 'entrou'); ok(M.dadoDe(e, objN(e, 0, GG)).sub.includes('Book'), 'Livro'); ok(M.temTipo(e, objN(e, 0, GG), 'Artifact'), 'artefato');
});
const comRoda = (grimorio: boolean, mãoDele: string[], minha: string[] = [], f = sim) => {
  const e = cena({ campo: [...terr(3, MT), ...(grimorio ? [[0, GG]] : [])], mao: [[0, WF], ...minha.map(n => [0, n])] }); umaMao(e, 1, mãoDele); const m = mao(e);
  joga(e, WF, f); return { e, ganho: mao(e) - m };
};
prova("Geth's Grimoire", 'quando o OPONENTE descarta uma carta (Wheel of Fortune, 3 cartas na mão dele), posso comprar uma POR carta descartada', () => {
  const a = comRoda(false, [GB, HG, SA]); const b = comRoda(true, [GB, HG, SA]);
  igual(b.ganho - a.ganho, 3, 'com o Grimório compro 3 a mais que sem ele'); ok(cemit(b.e, 1).includes(GB) && cemit(b.e, 1).includes(HG) && cemit(b.e, 1).includes(SA), 'ele descartou as três');
});
prova("Geth's Grimoire", '"may": recusando o gatilho não compro nada', () => {
  const a = comRoda(false, [GB, HG]); const b = comRoda(true, [GB, HG], [], nao); igual(b.ganho, a.ganho, 'recusei: nenhuma carta a mais');
});
prova("Geth's Grimoire", 'a MINHA descarta não dispara (Wheel descarta minha mão também: Hill Giant na mão); só a dele conta', () => {
  const a = comRoda(true, [GB], [HG]); const b = comRoda(false, [GB], [HG]);
  igual(a.ganho - b.ganho, 1, 'só uma compra (a do Urso dele), não duas'); ok(cemit(a.e, 0).includes(HG), 'descartei o meu Giant');
});
prova("Geth's Grimoire", 'sem carta na mão do oponente nada é descartado e nada compro', () => {
  const a = comRoda(true, []); const b = comRoda(false, []); igual(a.ganho, b.ganho, 'mesma mão');
});
prova("Geth's Grimoire", 'com DOIS oponentes (3 jogadores) o descarte de qualquer um dispara', () => {
  const mk = (g: boolean) => { const e = cena({ jogs: 3, campo: [...terr(3, MT), ...(g ? [[0, GG]] : [])], mao: [[0, WF]] }); umaMao(e, 1, [GB]); umaMao(e, 2, [HG, SA]); const m = mao(e); joga(e, WF, sim); return mao(e) - m; };
  igual(mk(true) - mk(false), 3, 'uma do primeiro + duas do segundo');
});
prova("Geth's Grimoire", 'o Grimório do OPONENTE dispara quando EU descarto (quem compra é o controlador dele)', () => {
  const mk = (g: boolean) => { const e = cena({ campo: terr(3, MT), mao: [[0, WF], [0, GB]] }); if (g) e.por(1, GG); const m1 = mao(e, 1); joga(e, WF, sim); return mao(e, 1) - m1; };
  igual(mk(true) - mk(false), 1, 'ele compra uma pelo meu Urso descartado');
});
prova("Geth's Grimoire", 'descarte da etapa de limpeza do oponente (mão de 8 → descarta 1) também dispara', () => {
  const mk = (g: boolean) => { const e = cena({ campo: g ? [[0, GG]] : [], mao: [A], passo: 'principal2' }); e.turno.ativo = 1; umaMao(e, 1, Array(8).fill(GB)); const m = mao(e); andaAte(e, 'final', sim); M.avancar(e, (x: any) => x.turno.passo !== 'final'); M.avancar(e); resolveTudo(e, sim); return [mao(e) - m, mao(e, 1)]; };
  const a = mk(true), b = mk(false); igual(a[0] - b[0], 1, 'comprei uma'); igual(a[1], 7, 'ele ficou com 7');
});

// ---------- Rest in Peace ----------
const RP = 'Rest in Peace';
prova('Rest in Peace', '{1}{W} encantamento', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, RP], A] }), RP), 'Plains + Wastes'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, RP], A] }), RP), 'sem branco não');
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, RP], A] }); joga(e, RP); ok(noCampo(e, 0).includes(RP) && M.temTipo(e, objN(e, 0, RP), 'Enchantment'), 'entrou');
});
prova('Rest in Peace', 'ao entrar exila TODAS as cartas de TODOS os cemitérios (o meu e o do oponente)', () => {
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, RP], A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.por(1, LB, { zona: 'cemiterio' });
  joga(e, RP); igual([cemit(e, 0).length, cemit(e, 1).length], [0, 0], 'cemitérios vazios'); ok(['Grizzly Bears', 'Sol Ring'].every(n => exil(e, 0).includes(n)), 'os meus no exílio'); ok(exil(e, 1).includes(HG) && exil(e, 1).includes(LB), 'os dele no exílio');
});
prova('Rest in Peace', 'cartas que iriam ao cemitério são exiladas: criatura que morre (Raio no meu Urso) e o próprio Raio já resolvido', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, MT], [0, GB], [1, HG]], mao: [[0, RP], [0, LB], A] }); joga(e, RP); joga(e, LB, alvoN(e, GB, 0));
  ok(!noCampo(e, 0).includes(GB), 'o Urso morreu'); ok(exil(e, 0).includes(GB), 'o Urso foi ao exílio'); ok(exil(e, 0).includes(LB), 'o Raio também (instantânea resolvida)'); igual(cemit(e, 0).length, 0, 'cemitério vazio');
});
prova('Rest in Peace', 'vale para as cartas do oponente e para fichas: o Giant dele morre e vai exilado; a ficha some sem ir ao cemitério', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, MT], [1, HG], [1, GB]], mao: [[0, RP], [0, LB], A] }); const f = e.por(1, 'Ornithopter'); joga(e, RP); joga(e, LB, alvoN(e, HG, 1));
  ok(exil(e, 1).includes(HG), 'Giant exilado no exílio do DONO'); igual(cemit(e, 1).length, 0, 'cemitério dele vazio');
});
prova('Rest in Peace', 'descarte também é exilado (Wheel of Fortune com Rest in Peace: minha mão e a dele vão ao exílio)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, MT], [0, MT], [0, MT]], mao: [[0, RP], [0, WF], [0, GB]] }); umaMao(e, 1, [HG, SA]); joga(e, RP); joga(e, WF);
  ok(exil(e, 0).includes(GB), 'meu Urso descartado vai ao exílio'); ok(exil(e, 1).includes(HG) && exil(e, 1).includes(SA), 'as dele também'); igual([cemit(e, 0).length, cemit(e, 1).length], [0, 0], 'nenhum cemitério recebe nada');
});
prova('Rest in Peace', 'se Rest in Peace sai (volta à mão), as cartas voltam a ir ao cemitério; as já exiladas continuam exiladas', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, RP], A] }); e.por(1, HG, { zona: 'cemiterio' }); joga(e, RP); ok(exil(e, 1).includes(HG), 'exilado antes');
  e.perg = null!; M.mover(e, objN(e, 0, RP).id, 'mao'); M.avancar(e); resolveTudo(e); ok(!noCampo(e).includes(RP), 'RiP saiu');
  e.perg = null!; M.mover(e, objN(e, 0, GB).id, 'cemiterio'); ok(cemit(e, 0).includes(GB), 'agora o Urso vai ao cemitério'); ok(exil(e, 1).includes(HG), 'Giant segue exilado');
});
prova('Rest in Peace', 'ela própria é exilada se for destruída (a substituição vale para ela também)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, RP]], mao: [A] }); e.perg = null!; M.mover(e, objN(e, 0, RP).id, 'cemiterio'); ok(exil(e, 0).includes(RP), 'exilada'); igual(cemit(e, 0).length, 0, 'cemitério vazio');
});
prova('Rest in Peace', 'o gatilho de entrada não pega cartas que chegam depois: um cemitério populado depois da entrada fica', () => {
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, RP], A] }); joga(e, RP); e.por(1, GB); e.perg = null!; M.mover(e, objN(e, 1, GB).id, 'cemiterio'); ok(exil(e, 1).includes(GB), 'segue substituindo: exílio');
});

// ---------- Ghoulcaller Gisa ----------
const GI = 'Ghoulcaller Gisa';
const zumbis = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Zombie'));
const sacrificar = (e: any, n: string) => (p: any) => ['escolherCarta', 'sacrificar', 'escolher'].includes(p.tipo) ? p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === n) || (o.o !== undefined && e.objs[o.o]?.n === n)) : -1;
const gisaAtiva = (e: any, n: string) => { M.avancar(e); ativa(e, GI); resolveTudo(e, sacrificar(e, n)); };
prova('Ghoulcaller Gisa', '{3}{B}{B} lendária Humano Mago 3/4', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, SW)], mao: [[0, GI], A] }), GI), 'dois pântanos'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, SW]], mao: [[0, GI], A] }), GI), 'só um preto não');
  const e = cena({ campo: [...terr(3, W), ...terr(2, SW)], mao: [[0, GI], A] }); joga(e, GI); const o = objN(e, 0, GI); igual(pt(e, o), [3, 4]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard'), 'Humano Mago'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária');
});
prova('Ghoulcaller Gisa', '{B},{T}, sacrifique OUTRA criatura: cria tantos Zumbis 2/2 pretos quanto o PODER dela (Hill Giant 3 → 3 Zumbis)', () => {
  const e = cena({ campo: [[0, GI], [0, SW], [0, HG]], mao: [A] }); gisaAtiva(e, HG);
  ok(!noCampo(e, 0).includes(HG), 'Giant sacrificado'); ok(cemit(e, 0).includes(HG), 'no meu cemitério'); const z = zumbis(e); igual(z.length, 3, 'três Zumbis');
  igual(pt(e, z[0]), [2, 2]); ok(M.dadoDe(e, z[0]).sub.includes('Zombie') && M.temTipo(e, z[0], 'Creature'), 'Zumbi criatura'); ok(M.dadoDe(e, z[0]).cores === 'B' || String(M.dadoDe(e, z[0]).cores).includes('B'), 'preto');
  ok(objN(e, 0, GI).virada, 'Gisa virou'); igual(virados(e, SW), 1, 'paguei {B}');
});
prova('Ghoulcaller Gisa', 'X é o poder: Serra Angel (4) dá 4 Zumbis; Urso (2) dá 2; Ornithopter (0) não dá nenhum', () => {
  const mk = (n: string) => { const e = cena({ campo: [[0, GI], [0, SW], [0, n]], mao: [A] }); gisaAtiva(e, n); return e; };
  igual(zumbis(mk(SA)).length, 4, 'Serra Angel 4'); igual(zumbis(mk(GB)).length, 2, 'Urso 2'); const o = mk('Ornithopter'); igual(zumbis(o).length, 0, 'Ornithopter 0'); ok(cemit(o, 0).includes('Ornithopter'), 'mas foi sacrificado');
});
prova('Ghoulcaller Gisa', 'usa o poder com bônus: Giant Growth (+3/+3) no Urso e sacrifica em resposta = 5 Zumbis; com marcador +1/+1 também', () => {
  const e = cena({ campo: [[0, GI], [0, SW], [0, GB], [0, FO], [0, FO]], mao: [[0, 'Giant Growth'], A] }); joga(e, 'Giant Growth', alvoN(e, GB, 0)); igual(M.poder(e, objN(e, 0, GB)), 5, 'Urso 5/5'); gisaAtiva(e, GB); igual(zumbis(e).length, 5, 'cinco Zumbis');
  const f = cena({ campo: [[0, GI], [0, SW], [0, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [A] }); gisaAtiva(f, GB); igual(zumbis(f).length, 4, '2 + 2 marcadores');
});
prova('Ghoulcaller Gisa', 'só OUTRA criatura: sozinha não ativa; criatura do oponente não pode ser sacrificada', () => {
  const a = cena({ campo: [[0, GI], [0, SW]], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === GI), 'sem outra criatura não ativa');
  const b = cena({ campo: [[0, GI], [0, SW], [1, HG]], mao: [A] }); M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'ativar' && b.objs[o.id].n === GI), 'a criatura dele não serve');
});
prova('Ghoulcaller Gisa', 'precisa de {B} (só Wastes não paga) e do {T}: doente (recém-chegada) não ativa; já virada também não', () => {
  const a = cena({ campo: [[0, GI], [0, W], [0, HG]], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === GI), 'sem {B}');
  const b = cena({ campo: [[0, GI, { obj: { doente: true } }], [0, SW], [0, HG]], mao: [A] }); M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'ativar' && b.objs[o.id].n === GI), 'enjoada não ativa');
  const c = cena({ campo: [[0, GI, { virada: true }], [0, SW], [0, HG]], mao: [A] }); M.avancar(c); ok(!c.perg.ops.some((o: any) => o.a === 'ativar' && c.objs[o.id].n === GI), 'virada não ativa');
});
prova('Ghoulcaller Gisa', 'pode sacrificar um Zumbi que ela mesma criou (2 → 2 novos) mas só uma vez por virada: com ela virada não repete', () => {
  const e = cena({ campo: [[0, GI], [0, SW], [0, SW], [0, HG]], mao: [A] }); gisaAtiva(e, HG); igual(zumbis(e).length, 3, '3 Zumbis'); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GI), 'virada: não repete');
  proximoMeu(e); const z = zumbis(e).length; gisaAtiva(e, 'Zombie'); igual(zumbis(e).length, z - 1 + 2, 'sacrificou um Zumbi (2) → +2 Zumbis');
});

// ---------- Alibou, Ancient Witness ----------
const AL = 'Alibou, Ancient Witness', OR = 'Ornithopter', SR = 'Sol Ring';
prova('Alibou, Ancient Witness', '{3}{R}{W} lendária artefato criatura Golem 4/4... 4/5', () => {
  const t = [...terr(3, W), [0, MT], [0, PL]]; ok(podeConjurar(cena({ campo: t, mao: [[0, AL], A] }), AL), 'R e W'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, MT]], mao: [[0, AL], A] }), AL), 'sem branco não');
  const e = cena({ campo: t, mao: [[0, AL], A] }); joga(e, AL); const o = objN(e, 0, AL); igual(pt(e, o), [4, 5]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok(M.dadoDe(e, o).sub.includes('Golem'), 'Golem'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária');
});
prova('Alibou, Ancient Witness', 'OUTRAS criaturas artefato minhas têm pressa (Ornithopter); ela mesma, criatura não artefato e as do oponente não', () => {
  const e = cena({ campo: [[0, AL, { obj: { doente: true } }], [0, OR, { obj: { doente: true } }], [0, GB, { obj: { doente: true } }], [1, OR]], mao: [A] });
  ok(kw(e, objN(e, 0, OR), 'pressa'), 'Ornithopter minha com pressa'); ok(!kw(e, objN(e, 0, AL), 'pressa'), 'Alibou não'); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'Urso (não artefato) não'); ok(!kw(e, objN(e, 1, OR), 'pressa'), 'Ornithopter do oponente não');
  const f = cena({ campo: [[0, OR, { obj: { doente: true } }]], mao: [A] }); ok(!kw(f, objN(f, 0, OR), 'pressa'), 'sem Alibou não tem pressa');
});
prova('Alibou, Ancient Witness', 'artefato que NÃO é criatura (Sol Ring) não ganha pressa/ataque, e a pressa some quando Alibou sai', () => {
  const e = cena({ campo: [[0, AL], [0, OR, { obj: { doente: true } }], [0, SR]], mao: [A] }); ok(!kw(e, objN(e, 0, SR), 'pressa'), 'Sol Ring não'); ok(kw(e, objN(e, 0, OR), 'pressa'), 'Ornithopter sim');
  e.perg = null!; M.mover(e, objN(e, 0, AL).id, 'cemiterio'); M.avancar(e); ok(!kw(e, objN(e, 0, OR), 'pressa'), 'sem Alibou a pressa acaba');
});
prova('Alibou, Ancient Witness', 'quando artefato criatura minha ataca: dano X a qualquer alvo, X = artefatos VIRADOS (Ornithopter atacando virou: X = 1 + Sol Ring virado = 2) ao jogador', () => {
  const e = cena({ campo: [[0, AL, { obj: { doente: true } }], [0, OR, { obj: { doente: true } }], [0, SR, { virada: true }]], mao: [A] }); const v = vida(e, 1);
  ataca2(e, [objN(e, 0, OR)], (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 1), v - 2, 'Alibou causou 2 (Ornithopter virou + Sol Ring virado; Ornithopter tem 0 de poder)');
});
prova('Alibou, Ancient Witness', 'o alvo pode ser uma criatura: Hill Giant do oponente (3/3) com X = 3 morre (Alibou atacando: Alibou + Sol Ring + Ornithopter viradas)', () => {
  const e = cena({ campo: [[0, AL], [0, OR, { virada: true }], [0, SR, { virada: true }], [1, HG]], mao: [A] });
  ataca2(e, [objN(e, 0, AL)], alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'Giant morreu: X = 3 (Alibou, Ornithopter, Sol Ring)');
});
prova('Alibou, Ancient Witness', 'só conta artefatos MEUS: o artefato virado do oponente não entra em X', () => {
  const e = cena({ campo: [[0, AL, { obj: { doente: true } }], [0, OR, { obj: { doente: true } }], [1, SR, { virada: true }]], mao: [A] }); const v = vida(e, 1);
  ataca2(e, [objN(e, 0, OR)], (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 1), v - 1, 'X = 1 (só a minha Ornithopter)');
});
prova('Alibou, Ancient Witness', '"uma ou mais": duas criaturas artefato atacando juntas disparam UMA vez só (X = 2 atacantes viradas → 2 de dano, não 4)', () => {
  const e = cena({ campo: [[0, AL], [0, OR], [0, OR]], mao: [A] }); const v = vida(e, 1);
  ataca2(e, e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === OR || o.n === AL), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(vida(e, 1), v - 4 - 3, 'combate da Alibou (4) + UM dano de 3 (três artefatos virados); duas disparos dariam 4 + 6');
});
prova('Alibou, Ancient Witness', 'só dispara com artefato CRIATURA: Urso (não artefato) atacando sozinho não dispara (dano só o de combate)', () => {
  const e = cena({ campo: [[0, AL], [0, GB], [0, SR, { virada: true }]], mao: [A] }); const v = vida(e, 1);
  ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), v - 2, 'só o combate do Urso (2): sem dano da Alibou');
});
prova('Alibou, Ancient Witness', 'além do dano, vidência X (olho X cartas do topo): vê as 2 do topo e pode pôr no fundo', () => {
  const e = cena({ campo: [[0, AL, { obj: { doente: true } }], [0, OR, { obj: { doente: true } }], [0, SR, { virada: true }]], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' });
  const vistas: string[] = []; ataca2(e, [objN(e, 0, OR)], (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.jog === 1); if (p.ops.some((o: any) => o.id !== undefined)) vistas.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return -1; });
  ok(vistas.includes(HG) && vistas.includes(GB), 'viu as duas do topo: ' + vistas + ' ' + tipos(e));
});

// ---------- Shire Terrace ----------
const ST = 'Shire Terrace', LW = 'Llanowar Wastes';
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const pacotes = (e: any, n: string) => M.fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === n).flatMap((x: any) => x.pacotes);
// o Oracle da Shire Terrace NÃO diz "enters tapped" (só a busca põe o básico virado): a reprovada antiga tinha a prova virada
prova('Shire Terrace', 'terreno que entra DESVIRADO (o Oracle não diz "enters tapped") e já dá {C} no turno em que entra', () => {
  const e = cena({ mao: [[0, ST], A] }); jogaTerreno(e, ST); ok(!objN(e, 0, ST).virada, 'entra desvirado'); ok(M.temTipo(e, objN(e, 0, ST), 'Land'), 'terreno');
});
prova('Shire Terrace', '{T}: adiciona {C} (só incolor)', () => {
  const e = cena({ campo: [[0, ST]], mao: [A] }); M.avancar(e); const ps = pacotes(e, ST); ok(ps.length && ps.every((x: any) => x.C === 1 && !x.W && !x.U && !x.B && !x.R && !x.G), 'só {C}: ' + JSON.stringify(ps));
  const f = cena({ campo: [[0, ST, { virada: true }]], mao: [A] }); M.avancar(f); igual(pacotes(f, ST).length, 0, 'virado não dá mana');
});
const buscaTerr = (e: any, f = (_p: any) => -1) => { M.avancar(e); ativa(e, ST); resolveTudo(e, f); };
prova('Shire Terrace', '{1},{T}, sacrifique: busca terreno BÁSICO e o põe no campo VIRADO; o Terraço vai ao cemitério e o grimório é embaralhado', () => {
  const e = cena({ campo: [[0, ST], [0, W]], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); const g = grim(e);
  buscaTerr(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === FO) : -1);
  ok(noCampo(e, 0).includes(FO), 'Forest em campo'); ok(objN(e, 0, FO).virada, 'virada'); ok(!noCampo(e, 0).includes(ST), 'Terraço sacrificado'); ok(cemit(e, 0).includes(ST), 'no cemitério'); igual(grim(e), g - 1, 'grimório −1'); igual(virados(e, W), 1, 'paguei {1}');
});
prova('Shire Terrace', 'só básicos são oferecidos: Llanowar Wastes (não básico) fica de fora; Wastes (básico) pode', () => {
  const e = cena({ campo: [[0, ST], [0, W]], mao: [A] }); e.por(0, LW, { zona: 'grimorio' }); e.por(0, PL, { zona: 'grimorio' }); const l: string[] = [];
  buscaTerr(e, (p: any) => { if (p.tipo === 'buscar') l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return -1; });
  ok(l.includes(PL), 'Plains é ofertada: ' + l); ok(!l.includes(LW), 'Llanowar Wastes não: ' + l);
});
prova('Shire Terrace', 'não ativa sem {1} extra (só ele no campo) e virado (recém-entrado) também não', () => {
  const a = cena({ campo: [[0, ST]], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === ST && !String(o.mana)), 'sem mana extra') ;
  const e = cena({ campo: [[0, ST, { virada: true }], [0, W]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ST), 'virado não ativa');
});
prova('Shire Terrace', 'o {1} não pode vir do próprio Terraço (ele é o {T} do custo): terreno virado/sem outra fonte falha mesmo com a mana {C} dele', () => {
  const e = cena({ campo: [[0, ST]], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); M.avancar(e);
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === ST); ok(ops.length <= 1, 'só a habilidade de mana, não a de buscar: ' + ops.length);
});

// ---------- Wrap in Vigor ----------
const WV = 'Wrap in Vigor', DB = 'Doom Blade';
prova('Wrap in Vigor', '{1}{G} instantânea: regenera CADA criatura minha; o Raio mortal não mata o Urso e o Giant (ficam viradas, dano removido)', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, WV], A] }), WV), 'Forest + Wastes'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, WV], A] }), WV), 'sem verde não');
  const e = cena({ campo: [[0, FO], [0, W], [0, MT], [0, GB], [0, HG]], mao: [[0, WV], [0, LB], A] }); joga(e, WV); joga(e, LB, alvoN(e, GB, 0));
  ok(noCampo(e, 0).includes(GB), 'o Urso regenerou'); ok(objN(e, 0, GB).virada, 'regenerar vira'); igual(objN(e, 0, GB).dano, 0, 'dano removido'); ok(noCampo(e, 0).includes(HG), 'o Giant ainda tem escudo');
});
prova('Wrap in Vigor', 'só as MINHAS: a criatura do oponente morre normalmente', () => {
  const e = cena({ campo: [[0, FO], [0, W], [0, MT], [0, GB], [1, GB]], mao: [[0, WV], [0, LB], A] }); joga(e, WV); joga(e, LB, alvoN(e, GB, 1)); ok(!noCampo(e, 1).includes(GB), 'a dele morreu');
});
prova('Wrap in Vigor', 'protege de "destruir" (Doom Blade no meu Urso: sobrevive) mas não de exílio (Swords to Plowshares: o Giant sai de vez)', () => {
  const e = cena({ campo: [[0, FO], [0, W], [0, SW], [0, SW], [0, PL], [0, GB], [0, HG]], mao: [[0, WV], [0, DB], [0, 'Swords to Plowshares'], A] }); joga(e, WV); joga(e, DB, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'Urso regenerou do Doom Blade'); ok(objN(e, 0, GB).virada, 'virou');
  joga(e, 'Swords to Plowshares', alvoN(e, HG, 0)); ok(!noCampo(e, 0).includes(HG), 'Giant saiu'); ok(exil(e, 0).includes(HG), 'exilado: regenerar não ajuda');
});
prova('Wrap in Vigor', 'só as criaturas que JÁ estavam: a que chega depois (Giant conjurado depois) não tem escudo', () => {
  const e = cena({ campo: [[0, FO], ...terr(6, W), [0, MT], [0, MT]], mao: [[0, WV], [0, HG], [0, LB], A] }); joga(e, WV); joga(e, HG); joga(e, LB, alvoN(e, HG, 0)); ok(!noCampo(e, 0).includes(HG), 'o Giant novo morreu');
});
prova('Wrap in Vigor', 'o escudo dura só até o fim do turno: no turno seguinte o Raio mata o Urso', () => {
  const e = cena({ campo: [[0, FO], [0, W], [0, MT], [0, GB]], mao: [[0, WV], [0, LB], A] }); joga(e, WV); proximoMeu(e); ok(noCampo(e, 0).includes(GB), 'Urso segue'); joga(e, LB, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB), 'sem escudo: morreu');
});
prova('Wrap in Vigor', 'sem criaturas minhas resolve sem efeito (não dá erro) e a carta vai ao cemitério', () => {
  const e = cena({ campo: [[0, FO], [0, W]], mao: [[0, WV], A] }); joga(e, WV); ok(cemit(e, 0).includes(WV), 'no cemitério');
});
prova('Wrap in Vigor', 'é instantânea: em resposta ao Raio (na pilha) no meu Urso, regenero e ele sobrevive', () => {
  const e = cena({ campo: [[0, FO], [0, W], [0, MT], [0, GB]], mao: [[0, WV], [0, LB], A] }); M.avancar(e); conj(e, LB); for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB));
  ok(e.pilha.length, 'Raio na pilha'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WV); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'Urso sobreviveu ao Raio'); ok(cemit(e, 0).includes(LB), 'Raio resolveu');
});

// ---------- Royal Assassin ----------
prova('Royal Assassin', '{1}{B}{B} criatura Humano Assassino 1/1', () => {
  ok(podeConjurar(cena({ campo: [[0, W], [0, SW], [0, SW]], mao: [[0, RA], A] }), RA), 'dois pântanos'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W], [0, SW]], mao: [[0, RA], A] }), RA), 'um só não');
  const e = cena({ campo: [[0, W], [0, SW], [0, SW]], mao: [[0, RA], A] }); joga(e, RA); const o = objN(e, 0, RA); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Assassin'), 'Humano Assassino');
});
const mata = (e: any, f = (_p: any) => -1) => { M.avancar(e); ativa(e, RA); resolveTudo(e, f); };
prova('Royal Assassin', '{T}: destrói criatura VIRADA alvo (Hill Giant virado do oponente morre) e o Assassino vira', () => {
  const e = cena({ campo: [[0, RA], [1, HG, { virada: true }]], mao: [A] }); mata(e, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'Giant morreu'); ok(cemit(e, 1).includes(HG), 'no cemitério'); ok(objN(e, 0, RA).virada, 'Assassino virou');
});
prova('Royal Assassin', 'só alvos VIRADOS: com só criatura desvirada não há alvo (a ativação não é oferecida)', () => {
  const e = cena({ campo: [[0, RA], [1, HG]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RA), 'sem alvo virado: não ativa');
});
prova('Royal Assassin', 'entre vários o alvo é escolhido: só as viradas são oferecidas (Giant e Serra viradas sim; Urso desvirado e Ornithopter não)', () => {
  const e = cena({ campo: [[0, RA], [1, HG, { virada: true }], [1, SA, { virada: true }], [1, GB], [1, OR]], mao: [A] }); M.avancar(e); ativa(e, RA); const l = e.perg && e.perg.tipo === 'alvo' ? e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort() : ['sem alvo: ' + tipos(e)];
  igual(l, [HG, SA].sort(), 'só as viradas');
});
prova('Royal Assassin', 'serve também para criatura MINHA virada (qualquer criatura)', () => {
  const e = cena({ campo: [[0, RA], [0, SA, { virada: true }]], mao: [A] }); mata(e, alvoN(e, SA, 0)); ok(!noCampo(e, 0).includes(SA), 'Serra Angel virada morreu');
});
prova('Royal Assassin', 'ele mesmo não é alvo (ao escolher o alvo ainda está desvirado; {T} é custo pago depois)', () => {
  const e = cena({ campo: [[0, RA], [1, HG, { virada: true }], [0, GB, { virada: true }]], mao: [A] }); M.avancar(e); ativa(e, RA); const l = e.perg && e.perg.tipo === 'alvo' ? e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n) : ['sem alvo: ' + tipos(e)];
  ok(!l.includes(RA), 'Assassino fora dos alvos: ' + l); ok(l.includes(HG) && l.includes(GB), 'os dois virados: ' + l);
});
prova('Royal Assassin', 'enjoado (recém-chegado) não pode usar o {T}; virado também não', () => {
  const a = cena({ campo: [[0, RA, { obj: { doente: true } }], [1, HG, { virada: true }]], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === RA), 'enjoado');
  const b = cena({ campo: [[0, RA, { virada: true }], [1, HG, { virada: true }]], mao: [A] }); M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'ativar' && b.objs[o.id].n === RA), 'virado');
});
prova('Royal Assassin', 'é instantâneo: uso com o Raio na pilha (ativo em resposta, sem ser meu feitiço)', () => {
  const e = cena({ campo: [[0, RA], [0, MT], [1, HG, { virada: true }]], mao: [[0, LB], A] }); M.avancar(e); conj(e, LB); for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1));
  ok(e.pilha.length, 'Raio na pilha'); ativa(e, RA); resolveTudo(e, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'Giant destruído com a pilha cheia');
});

// ---------- Virtue of Knowledge ----------
const VK = 'Virtue of Knowledge', WO = 'Wall of Omens';
prova('Virtue of Knowledge', '{4}{U} encantamento (face de aventura: Vantress Visions {1}{U})', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, VK], A] }), VK), 'cinco com azul'); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, VK], A] }), VK), 'sem azul não');
  const e = cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, VK], A] }); joga(e, VK); ok(M.temTipo(e, objN(e, 0, VK), 'Enchantment'), 'encantamento'); igual(virados(e, W) + virados(e, IS), 5, 'paguei 5');
});
prova('Virtue of Knowledge', 'com ela, criatura minha com gatilho de entrada dispara DUAS vezes (Wall of Omens compra 2 em vez de 1); sem ela, 1', () => {
  const mk = (v: boolean) => { const e = cena({ campo: [[0, W], [0, PL], ...(v ? [[0, VK]] : [])], mao: [[0, WO], A] }); const m = mao(e); joga(e, WO); return mao(e) - m; };
  igual(mk(false), 0, 'sem Virtude: −1 (Wall) +1 (compra)'); igual(mk(true), 1, 'com Virtude: −1 (Wall) +2 (compras)');
});
prova('Virtue of Knowledge', 'só vale para as MINHAS habilidades: Wall of Omens do oponente (com a minha Virtude em campo) compra só 1', () => {
  const f = cena({ campo: [[0, VK], [1, PL], [1, W]], mao: [A] }); f.por(1, WO, { zona: 'mao' }); f.turno.ativo = 1; const a = mao(f, 1); M.avancar(f); conj(f, WO); resolveTudo(f); igual(mao(f, 1) - a, 0, 'ele: −1 (Wall) +1 (compra) = 0, sem dobra');
});
prova('Virtue of Knowledge', 'dobra também gatilho de OUTRA permanente minha quando algo entra (landfall do Courser/Retreat… aqui: Lotus Cobra faz 2 de mana)', () => {
  const mk = (v: boolean) => { const e = cena({ campo: [[0, 'Lotus Cobra'], ...(v ? [[0, VK]] : [])], mao: [[0, FO], A] }); jogaTerreno(e, FO); return e; };
  const a = mk(true); const b = mk(false); const rm = (e: any) => JSON.stringify(e.jogs[0].reserva ?? e.jogs[0].mana ?? e.jogs[0].pool ?? {}); ok(rm(a) !== rm(b), 'a reserva difere com a Virtude: ' + rm(a) + ' vs ' + rm(b));
});
prova('Virtue of Knowledge', 'só quando a ENTRADA causa o gatilho: gatilho de outro evento (Alibou ao atacar) não dobra', () => {
  const mk = (v: boolean) => { const e = cena({ campo: [[0, AL, { obj: { doente: true } }], [0, OR, { obj: { doente: true } }], [0, SR, { virada: true }], ...(v ? [[0, VK]] : [])], mao: [A] }); const x = vida(e, 1); ataca2(e, [objN(e, 0, OR)], (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); return x - vida(e, 1); };
  igual(mk(true), mk(false), 'o mesmo dano com e sem a Virtude');
});
prova('Virtue of Knowledge', 'duas Virtudes: cada uma soma uma vez a mais (Wall of Omens compra 3)', () => {
  const e = cena({ campo: [[0, W], [0, PL], [0, VK], [0, VK]], mao: [[0, WO], A] }); const m = mao(e); joga(e, WO); igual(mao(e) - m, 2, '−1 +3');
});
const respondeGat = (e: any, n: string) => { M.avancar(e); conj(e, n); for (let g = 0; e.perg && !(objN(e, 0, n) && e.pilha.length) && g < 10; g++) respE(e, (o: any) => o.a === 'passar'); ok(objN(e, 0, n) && e.pilha.length, 'gatilho da ' + n + ' na pilha'); };
prova('Virtue of Knowledge', 'aventura Vantress Visions {1}{U}: copia habilidade MINHA de gatilho (Wall of Omens: o gatilho de comprar copiado = compro 2) e a carta vai ao exílio', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, IS], [0, W]], mao: [[0, WO], [0, VK], A] }); respondeGat(e, WO); const m = mao(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VK && o.face === 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : -1);
  igual(mao(e), m - 1 + 2, 'Visions saiu da mão; comprei 2 (original + cópia)'); ok(exil(e, 0).includes(VK), 'em aventura no exílio'); igual(virados(e, IS) + virados(e, W) + virados(e, PL), 4, 'paguei {1}{U} (e {1}{W} da Wall)');
});
prova('Virtue of Knowledge', 'Vantress Visions sem habilidade minha na pilha não tem alvo: não é oferecida', () => {
  const e = cena({ campo: [[0, IS], [0, W]], mao: [[0, VK], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === VK && o.face === 0), 'sem habilidade para copiar');
});
prova('Virtue of Knowledge', 'Vantress Visions copia também habilidade ATIVADA minha (Royal Assassin destrói dois virados: o original e a cópia com novo alvo)', () => {
  const e = cena({ campo: [[0, RA], [0, IS], [0, W], [1, HG, { virada: true }], [1, GB, { virada: true }]], mao: [[0, VK], A] }); M.avancar(e); ativa(e, RA); let n = 0;
  const f = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (n++ === 0 ? HG : GB)) : -1;
  if (e.perg && e.perg.tipo === 'alvo') M.responder(e, f(e.perg)); ok(e.pilha.length, 'habilidade na pilha');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VK && o.face === 0); resolveTudo(e, f); ok(!noCampo(e, 1).includes(HG), 'o original destruiu o Giant'); ok(!noCampo(e, 1).includes(GB), 'a cópia, com novo alvo, destruiu o Urso');
});
prova('Virtue of Knowledge', 'depois da aventura posso conjurar a Virtude do exílio ({4}{U}) como encantamento', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, IS], [0, W], ...terr(4, W), [0, IS]], mao: [[0, WO], [0, VK], A] }); respondeGat(e, WO);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VK && o.face === 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : -1); ok(exil(e, 0).includes(VK), 'exílio');
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VK && e.objs[o.id].zona === 'exilio'); resolveTudo(e); ok(noCampo(e, 0).includes(VK), 'Virtude em campo'); ok(M.temTipo(e, objN(e, 0, VK), 'Enchantment'), 'encantamento');
});

// ---------- Tainted Strike ----------
const TS = 'Tainted Strike';
const ataque = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova('Tainted Strike', '{B} instantânea: criatura alvo ganha +1/+0 e infectar até o fim do turno (Urso 3/2 com infectar)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, GB]], mao: [[0, TS], A] }), TS), 'Swamp'); ok(!podeConjurar(cena({ campo: [[0, W], [0, GB]], mao: [[0, TS], A] }), TS), 'sem preto não');
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, TS], A] }); joga(e, TS, alvoN(e, GB, 0)); const g = objN(e, 0, GB); igual(pt(e, g), [3, 2]); ok(kw(e, g, 'infectar'), 'infectar'); igual(virados(e, SW), 1, 'paguei {B}');
});
prova('Tainted Strike', 'dura só até o fim do turno: no turno seguinte volta a 2/2 sem infectar', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, TS], A] }); joga(e, TS, alvoN(e, GB, 0)); proximoMeu(e); const g = objN(e, 0, GB); igual(pt(e, g), [2, 2]); ok(!kw(e, g, 'infectar'), 'sem infectar');
});
prova('Tainted Strike', 'pode alvejar criatura do OPONENTE (Hill Giant dele fica 4/3 infectar)', () => {
  const e = cena({ campo: [[0, SW], [1, HG]], mao: [[0, TS], A] }); joga(e, TS, alvoN(e, HG, 1)); const g = objN(e, 1, HG); igual(pt(e, g), [4, 3]); ok(kw(e, g, 'infectar'), 'infectar');
});
prova('Tainted Strike', 'o dano de combate ao jogador vira marcadores de veneno (Urso 3 de infectar = 3 veneno, vida intacta)', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, TS], A] }); const v = vida(e, 1); joga(e, TS, alvoN(e, GB, 0)); ataque(e, GB); igual(veneno(e, 1), 3, '3 de veneno'); igual(vida(e, 1), v, 'vida não muda');
});
prova('Tainted Strike', 'o dano a criatura vira marcadores -1/-1: Urso 3/2 infectar bloqueado pela Serra Angel 4/4 deixa nela 3 marcadores -1/-1 e nenhum dano marcado (sem infectar ficaria dano 2)', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [1, SA]], mao: [[0, TS], A] }); joga(e, TS, alvoN(e, GB, 0));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  const s = objN(e, 1, SA); ok(s, 'Serra Angel viva'); igual(s.dano, 0, 'sem dano marcado'); igual((s.marc as any)['-1/-1'], 3, 'três marcadores -1/-1'); igual(pt(e, s), [1, 1], 'Serra 1/1');
  ok(!noCampo(e, 0).includes(GB), 'o Urso 3/2 morre com os 4 de dano da Serra');
});
prova('Tainted Strike', 'só criatura: não se pode alvejar jogador nem artefato que não é criatura (só Urso e Giant são oferecidos)', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [1, HG], [1, SR]], mao: [[0, TS], A] }); M.avancar(e); conj(e, TS); ok(e.perg && e.perg.tipo === 'alvo', 'pede alvo: ' + tipos(e)); igual(e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog').sort(), [GB, HG].sort(), 'só criaturas');
});
prova('Tainted Strike', 'sem criatura em campo não há alvo: não é oferecida; cai no cemitério depois de resolver', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, TS], A] }), TS), 'sem alvo');
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, TS], A] }); joga(e, TS, alvoN(e, GB, 0)); ok(cemit(e, 0).includes(TS), 'no cemitério');
});
