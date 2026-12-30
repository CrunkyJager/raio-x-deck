// src/motor/testes/prova/mesa-reprova78.test.ts — EXARCH nuvem 30/12: ângulos que as provas dos conserta-dores não cobriam
// (Tamiyo, the Moon Sage; Samut, Tyrant of Naktamun; Karoo; Sorin, Vengeful Bloodlord; Demon of Fate's Design). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, conj, ativa, podeConjurar, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', BO = 'Lightning Bolt', DV = 'Divination', IS = 'Island', MT = 'Mountain', PL = 'Plains';
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };

// ───────── Tamiyo, the Moon Sage — emblema: "Whenever a card is put into your graveyard from anywhere, you may return it to your hand."
const TA = 'Tamiyo, the Moon Sage';
prova(TA, '"your graveyard" é o do DONO: meu Urso controlado pelo oponente morre no meu Bolt e volta à minha mão; o Urso dele sob meu controle vai ao cemitério dele e fica', () => {
  const e = cena({ campo: [pw(TA, 8), [0, MT], [1, GB, { obj: { dono: 0 } }]], mao: [[0, BO], A] }); usaPW(e, TA, 2); joga(e, BO, ou(alvoN(e, GB, 1), sim));
  ok(naMaoN(e).includes(GB), 'meu Urso voltou à minha mão'); ok(!cemit(e).includes(GB)); ok(!cemit(e, 1).includes(GB), 'não foi ao cemitério do controlador');
  const f = cena({ campo: [pw(TA, 8), [0, MT], [0, GB, { obj: { dono: 1 } }]], mao: [[0, BO], A] }); usaPW(f, TA, 2); joga(f, BO, ou(alvoN(f, GB, 0), sim));
  ok(cemit(f, 1).includes(GB), 'Urso do oponente no cemitério dele'); ok(!naMaoN(f).includes(GB) && !naMaoN(f, 1).includes(GB), 'ninguém o devolve');
});
prova(TA, '3 jogadores: o Bolt do J2 mata meu Urso e ele volta à minha mão; o Urso do J1 morto pelo mesmo tipo de efeito fica no cemitério do J1', () => {
  const e = cena({ jogs: 3, campo: [pw(TA, 8), [0, GB], [1, GB]], mao: [A] }); usaPW(e, TA, 2);
  const u = objN(e, 0, GB), v = objN(e, 1, GB); M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 3 }, { voce: 2, este: v.id, alvos: [[{ o: u.id, ts: u.ts }]], ilegal: {}, lki: {} }, (_j: number, _t: string, os: any[]) => os[0]);
  M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 3 }, { voce: 2, este: u.id, alvos: [[{ o: v.id, ts: v.ts }]], ilegal: {}, lki: {} }, (_j: number, _t: string, os: any[]) => os[0]);
  e.perg = null; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, sim);
  ok(naMaoN(e).includes(GB), 'o meu voltou'); ok(cemit(e, 1).includes(GB), 'o do J1 fica'); ok(!naMaoN(e, 1).includes(GB));
});

// ───────── Samut, Tyrant of Naktamun — "Instant and sorcery spells you control have split second." (702.61a: nenhum jogador)
const SM = 'Samut, Tyrant of Naktamun';
const oferece = (e: any, j: number, n: string) => !!e.perg && e.perg.j === j && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
prova(SM, '3 jogadores: nem o J1 nem o J2 (cada um com Bolt e Montanha) respondem à minha Divination; ela resolve e os Bolts ficam nas mãos', () => {
  const e = cena({ jogs: 3, campo: [[0, SM], ...terrenos(3, 0, IS), [1, MT], [2, MT]], mao: [[0, DV], A] }); e.por(1, BO, { zona: 'mao' }); e.por(2, BO, { zona: 'mao' });
  const m0 = naMaoN(e).length; e.perg = null; M.avancar(e); conj(e, DV);
  for (let g = 0; g < 10 && e.pilha.length && e.perg; g++) { ok(!oferece(e, 1, BO) && !oferece(e, 2, BO), 'ninguém responde'); M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar'))); }
  resolveTudo(e); igual(naMaoN(e).length, m0 + 1, 'Divination resolveu'); igual(naMaoN(e, 1), [BO]); igual(naMaoN(e, 2), [BO]);
});
prova(SM, '"nenhum jogador": eu também não respondo à minha Divination com o meu Bolt (com a Montanha livre)', () => {
  const e = cena({ campo: [[0, SM], ...terrenos(3, 0, IS), [0, MT]], mao: [[0, DV], [0, BO], A] }); e.perg = null; M.avancar(e); conj(e, DV);
  ok(e.pilha.length === 0 || !oferece(e, 0, BO), 'meu Bolt não é oferecido com a Divination na pilha');
});

// ───────── Karoo — "sacrifice it unless you return an untapped Plains you control to its owner's hand."
const KA = 'Karoo';
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
reprovada(KA, '"to its owner\'s hand": o Plains do oponente sob meu controle volta à mão DELE e o Karoo fica', 'o mover por filtro (fx/zonas.ts) põe dono "voce" implícito: Plains que controlo mas é do oponente não é candidato e o Karoo é sacrificado mesmo dizendo sim', () => {
  const e = cena({ campo: [[0, PL, { obj: { dono: 1 } }]], mao: [[0, KA], A] }); jogaTerreno(e, KA, sim);
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); ok(naMaoN(e, 1).includes(PL), 'na mão do dono'); ok(!naMaoN(e).includes(PL), 'não na minha');
});
prova(KA, '"you control": só o oponente tem Plains desvirado; o Karoo é sacrificado mesmo dizendo sim e o Plains dele fica', () => {
  const e = cena({ campo: [[1, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA, sim);
  ok(!noCampo(e, 0).includes(KA), 'sacrificado'); ok(noCampo(e, 1).includes(PL), 'Plains do oponente intacto'); ok(!naMaoN(e, 1).includes(PL));
});
prova(KA, 'dois Plains desvirados: aceitar devolve um só (o outro fica)', () => {
  const e = cena({ campo: [[0, PL], [0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA, ou(sim, (p: any) => p.tipo !== 'acao' && p.ops.length ? 0 : -1));
  ok(noCampo(e, 0).includes(KA)); igual(noCampo(e, 0).filter(n => n === PL).length, 1, 'um Plains em campo'); igual(naMaoN(e).filter(n => n === PL).length, 1, 'um na mão');
});

// ───────── Sorin, Vengeful Bloodlord — vínculo no seu turno vale no dano do +2 (702.15b)
const SO = 'Sorin, Vengeful Bloodlord';
prova(SO, '3 jogadores: +2 no J2 (39) me cura 1; o J1 fica com 40', () => {
  const e = cena({ jogs: 3, campo: [pw(SO, 4)], mao: [A] }); usaPW(e, SO, 0, alvoJ(2)); igual(e.jogs[2].vida, 39); igual(e.jogs[1].vida, 40); igual(e.jogs[0].vida, 41, 'vínculo');
});
reprovada(SO, 'o Sorin sai do campo com o +2 na pilha: a fonte usa a última informação (tinha vínculo no meu turno, 113.7a): 1 de dano e eu ganho 1', 'fonteDado só lê as camadas com a permanente no campo; fora dele cai nas palavras-chave impressas e o vínculo concedido some (vida 40, esperado 41)', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, SO, 0);
  M.responder(e, alvoJ(1)(e.perg), (x: any) => x.pilha.length > 0);
  ok(e.pilha.length, 'habilidade na pilha'); M.mover(e, objN(e, 0, SO).id, 'cemiterio'); e.perg = null; M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, 39, 'a habilidade resolve sem a fonte'); igual(e.jogs[0].vida, 41, 'LKI: vínculo');
});

// ───────── Demon of Fate's Design — "Once during each of your turns, you may cast an enchantment spell by paying life equal to its mana value rather than paying its mana cost."
const DF = "Demon of Fate's Design", SY = "Sythis, Harvest's Hand";   // Sythis: {G}{W}, VM 2
const comImposto = (terras: number) => { const e = cena({ cmd: [SY], campo: [[0, DF], ...terrenos(terras, 0, 'Wastes')], mao: [A] }); const s = e.jogs[0].zonas.comando.find((id: number) => e.objs[id].n === SY); e.jogs[0].imposto[s] = 1; return e; };   // já conjurada 1 vez do comando
prova(DF, 'imposto de comandante (903.8: custo adicional, vale com custo alternativo): Sythis na 2ª vez sem mana não sai; com 2 Wastes sai pagando 2 de vida e as duas Wastes', () => {
  ok(!podeConjurar(comImposto(0), SY), 'sem mana o {2} de imposto não fecha');
  const f = comImposto(2); ok(podeConjurar(f, SY), 'com {2}'); joga(f, SY); ok(noCampo(f, 0).includes(SY), 'entrou'); igual(f.jogs[0].vida, 38, '2 de vida (VM 2)');
  igual(f.campo.filter((id: number) => f.objs[id].n === 'Wastes' && f.objs[id].virada).length, 2, 'as duas Wastes pagaram o imposto');
});
prova(DF, '"each of your turns": usado no meu turno, volta no meu turno seguinte (e no do oponente não serve)', () => {
  const e = cena({ campo: [[0, DF]], mao: [[0, 'Rhystic Study'], [0, 'Smothering Tithe'], A] }); joga(e, 'Rhystic Study'); igual(e.jogs[0].vida, 37);
  ok(!podeConjurar(e, 'Smothering Tithe'), 'mesmo turno: não');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno de novo');
  ok(podeConjurar(e, 'Smothering Tithe'), 'turno novo: de novo pela vida');
});
