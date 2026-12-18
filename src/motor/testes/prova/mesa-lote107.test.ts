// src/motor/testes/prova/mesa-lote107.test.ts — T69 lote 107: 10 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Thalia, Guardian of Thraben a Force of Despair).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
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
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const podeAtivar = (e: any, n: string, k?: number) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (k === undefined || o.k === k)); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const TB = ['escolherCarta', 'buscar', 'cavar'];
const pegaB = (e: any, ...ns: string[]) => { const resto = [...ns]; return (p: any) => { if (!TB.includes(p.tipo)) return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && resto.includes(e.objs[o.id]?.n)); if (i >= 0) { resto.splice(resto.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); }; };
const listaB = (e: any, l: string[]) => (p: any) => { if (TB.includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const proxTurnoMeu = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) { if (e.turno.passo === 'manutencao' && e.turno.ativo === 0 && e.turno.n > n) andaAte(e, 'principal1', f); else andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); } };
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f);
};
const eleOferece = (e: any, nome: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', CT = 'Counterspell';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
void [alvoJ, exil, kw, virados, fichas, subs, noGrim, noCemit, naMaoDe, podeAtivar, meu, ataca, talvez, pegaB, listaB, bloqueia, proxTurnoMeu, oponenteMira, eleOferece, marc, sai, tipos, reprovada, podeConjurar, ou, alvoN, mao, grim, vida, joga, A, cemit, noMao, terr, noCampo, pt, HG, GB, LB, SA, CT, SW, IS, FO, PL, MT, W, objN, ate, atacaCom, fecha, M, ok, igual, ativa, resolveTudo, naZona, respE, conj, andaAte];

// ---------- Thalia, Guardian of Thraben ----------
const TH = 'Thalia, Guardian of Thraben';
prova('Thalia, Guardian of Thraben', '{1}{W} criatura lendária Humano Soldado 2/1 com first strike', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, TH], A] }), TH), 'Plains + Wastes'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, TH], A] }), TH), 'um só não'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, TH], A] }), TH), 'sem branco não');
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, TH], A] }); joga(e, TH); const o = objN(e, 0, TH); ok(M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária');
  ok(subs(e, o).includes('Human') && subs(e, o).includes('Soldier'), 'Humano Soldado'); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'primeiroAtaque'), 'first strike'); igual(virados(e, PL) + virados(e, W), 2, 'paguei {1}{W}');
});
prova('Thalia, Guardian of Thraben', 'mágicas não-criatura custam {1} a mais: Lightning Bolt ({R}) não sai com uma Montanha e sai com duas (as duas viram)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, LB], A] }), LB), 'controle: sem Thalia uma Montanha basta');
  ok(!podeConjurar(cena({ campo: [[0, TH], [0, MT]], mao: [[0, LB], A] }), LB), 'com Thalia uma Montanha não');
  const e = cena({ campo: [[0, TH], [0, MT], [0, MT]], mao: [[0, LB], A] }); const v = vida(e, 1); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v - 3, 'o Raio saiu'); igual(virados(e, MT), 2, 'paguei {R} + {1}');
});
prova('Thalia, Guardian of Thraben', 'vale para todo tipo não-criatura: artefato (Sol Ring {1} → {2}), encantamento, feitiço e instantâneo; a Thalia no cemitério/mão não taxa', () => {
  ok(!podeConjurar(cena({ campo: [[0, TH], [0, W]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'Sol Ring com um só terreno não'); ok(podeConjurar(cena({ campo: [[0, TH], ...terr(2, W)], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'com dois sim');
  ok(!podeConjurar(cena({ campo: [[0, TH], ...terr(3, IS)], mao: [[0, 'Rhystic Study'], A] }), 'Rhystic Study'), 'encantamento {2}{U} + 1 não com três'); ok(podeConjurar(cena({ campo: [[0, TH], ...terr(4, IS)], mao: [[0, 'Rhystic Study'], A] }), 'Rhystic Study'), 'com quatro sim');
  ok(!podeConjurar(cena({ campo: [[0, TH], [0, IS]], mao: [[0, 'Opt'], A] }), 'Opt'), 'instantâneo {U} + 1 não com um'); ok(podeConjurar(cena({ campo: [[0, TH], ...terr(2, IS)], mao: [[0, 'Opt'], A] }), 'Opt'), 'com dois sim');
  ok(!podeConjurar(cena({ campo: [[0, TH], ...terr(2, SW), [1, HG]], mao: [[0, 'Doom Blade'], A] }), 'Doom Blade'), 'Doom Blade {1}{B} + 1 não com dois'); ok(podeConjurar(cena({ campo: [[0, TH], ...terr(3, SW), [1, HG]], mao: [[0, 'Doom Blade'], A] }), 'Doom Blade'), 'com três sim');
  ok(!podeConjurar(cena({ campo: [[0, TH], ...terr(2, FO)], mao: [[0, 'Rampant Growth'], A] }), 'Rampant Growth'), 'feitiço {1}{G} + 1 não com dois'); ok(podeConjurar(cena({ campo: [[0, TH], ...terr(3, FO)], mao: [[0, 'Rampant Growth'], A] }), 'Rampant Growth'), 'com três sim');
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, LB], [0, TH], A] }), LB), 'Thalia na mão não taxa'); ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, LB], A] }), LB) && (() => { const e = cena({ campo: [[0, MT]], mao: [[0, LB], A] }); noCemit(e, TH); return podeConjurar(e, LB); })(), 'Thalia no cemitério não taxa');
});
prova('Thalia, Guardian of Thraben', 'mágicas de criatura NÃO são taxadas (Urso {1}{G} com duas Florestas; Ornithopter {0} de graça; Ornithopter of Paradise artefato-criatura)', () => {
  const e = cena({ campo: [[0, TH], ...terr(2, FO)], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso entrou'); igual(virados(e, FO), 2, 'só {1}{G}, sem taxa');
  const f = cena({ campo: [[0, TH]], mao: [A] }); joga(f, 'Ornithopter'); ok(noCampo(f, 0).includes('Ornithopter'), 'artefato-criatura de custo 0 sem taxa');
  const g = cena({ campo: [[0, TH], ...terr(2, W)], mao: [[0, 'Ornithopter of Paradise'], A] }); joga(g, 'Ornithopter of Paradise'); ok(noCampo(g, 0).includes('Ornithopter of Paradise'), 'criatura de artefato não paga a mais'); igual(virados(g, W), 2, 'só {2}');
});
prova('Thalia, Guardian of Thraben', 'não taxa terreno (não é mágica) nem habilidade ativada (Prodigal Pyromancer {T}: 1 de dano)', () => {
  const e = cena({ campo: [[0, TH]], mao: [[0, MT], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === MT); resolveTudo(e); ok(noCampo(e, 0).includes(MT), 'terreno jogado de graça');
  const f = cena({ campo: [[0, TH], [0, 'Prodigal Pyromancer', { doente: false }]], mao: [A] }); const v = vida(f, 1); meu(f, 'Prodigal Pyromancer', alvoJ(1)); igual(vida(f, 1), v - 1, 'a habilidade não pagou taxa');
});
prova('Thalia, Guardian of Thraben', 'a taxa vale para o OPONENTE também: ele com uma Montanha não conjura o Raio; com duas conjura (1 só de graça sem Thalia)', () => {
  const e = cena({ campo: [[0, TH], [0, W]], mao: [A] }); e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); ok(!eleOferece(e, LB), 'uma Montanha: não oferece');
  const f = cena({ campo: [[0, TH], [0, W]], mao: [A] }); const v = vida(f, 0); oponenteMira(f, LB, MT, 2, alvoJ(0)); igual(vida(f, 0), v - 3, 'duas Montanhas: o Raio sai');
  const g = cena({ campo: [[0, W]], mao: [A] }); const w = vida(g, 0); oponenteMira(g, LB, MT, 1, alvoJ(0)); igual(vida(g, 0), w - 3, 'controle: sem Thalia uma Montanha basta');
});
prova('Thalia, Guardian of Thraben', 'quando a Thalia sai do campo a taxa acaba (o Raio volta a custar {R})', () => {
  const e = cena({ campo: [[0, TH], [0, MT]], mao: [[0, LB], A] }); ok(!podeConjurar(e, LB), 'taxado'); sai(e, objN(e, 0, TH)); e.perg = null!; ok(podeConjurar(e, LB), 'sem Thalia uma Montanha basta');
});
prova('Thalia, Guardian of Thraben', 'first strike: ataca e o Urso 2/2 que bloqueia morre antes de causar dano; a Thalia 2/1 sobrevive (sem first strike morreria)', () => {
  const e = cena({ campo: [[0, TH], [1, GB]], mao: [A] }); ataca(e, TH, bloqueia); ok(noCampo(e, 0).includes(TH), 'Thalia viva'); ok(cemit(e, 1).includes(GB), 'Urso morreu'); igual(vida(e, 1), 40, 'bloqueada: sem dano ao jogador');
  const f = cena({ campo: [[0, TH], [1, HG]], mao: [A] }); ataca(f, TH, bloqueia); ok(cemit(f, 0).includes(TH), 'contra o Gigante 3/3 (2 de first strike não mata) ela morre'); ok(noCampo(f, 1).includes(HG), 'o Gigante sobrevive');
});

// ---------- Professor Onyx ----------
const PO = 'Professor Onyx';
const loy = (e: any) => (objN(e, 0, PO).marc as any).loyalty;
const onyx = (campo: any[] = [], leal = 5, mao_: any[] = [A]) => cena({ campo: [[0, PO, { obj: { marc: { loyalty: leal } } }], ...campo], mao: mao_ });
const hab = (e: any, k: number, f = (_p: any) => -1) => meu(e, PO, f, k);
const pagaD = (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoPaga = (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
prova('Professor Onyx', '{4}{B}{B} planeswalker lendário (Liliana) com lealdade 5: precisa de BB', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, SW), ...terr(4, W)], mao: [[0, PO], A] }), PO), 'seis com BB'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(5, W)], mao: [[0, PO], A] }), PO), 'um preto não'); ok(!podeConjurar(cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, PO], A] }), PO), 'cinco não');
  const e = cena({ campo: terr(6, SW), mao: [[0, PO], A] }); joga(e, PO); const o = objN(e, 0, PO); ok(M.temTipo(e, o, 'Planeswalker')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Liliana')); igual(loy(e), 5, 'entra com 5');
});
prova('Professor Onyx', '+1: perco 1 de vida, olho as 3 do topo, uma vai para a mão e as outras duas para o cemitério; lealdade 6', () => {
  const e = onyx(); noGrim(e, GB); noGrim(e, HG); noGrim(e, SA); const v = vida(e, 0), m = mao(e), g = grim(e), c = cemit(e).length; const l: string[] = [];
  hab(e, 0, ou(listaB(e, l), pegaB(e, HG))); igual(vida(e, 0), v - 1, 'perdi 1'); igual(l.sort(), [GB, HG, SA].sort(), 'olhei exatamente as 3 do topo: ' + l); ok(noMao(e).includes(HG), 'o Gigante na mão'); igual(mao(e), m + 1); igual(grim(e), g - 3, 'três saíram do grimório'); igual(cemit(e).slice(-2).sort(), [GB, SA].sort(), 'as outras duas no cemitério'); igual(cemit(e).length, c + 2); igual(loy(e), 6);
});
prova('Professor Onyx', '+1 com grimório curto: com 2 cartas olho 2 e com 0 cartas só perco a vida', () => {
  const e = cena({ campo: [[0, PO, { obj: { marc: { loyalty: 5 } } }]], mao: [A], grimorio: 0 }); noGrim(e, GB); noGrim(e, HG); const m = mao(e); hab(e, 0, pegaB(e, GB)); igual(mao(e), m + 1, 'uma na mão'); igual(grim(e), 0); igual(cemit(e).length, 1, 'a outra no cemitério'); igual(loy(e), 6);
  const f = cena({ campo: [[0, PO, { obj: { marc: { loyalty: 5 } } }]], mao: [A], grimorio: 0 }); const v = vida(f, 0); hab(f, 0); igual(vida(f, 0), v - 1, 'perdi 1 mesmo sem grimório'); igual(mao(f), 1, 'nada veio'); igual(loy(f), 6);
});
prova('Professor Onyx', '−3: o oponente sacrifica a criatura de maior poder entre as DELE (Serra Angel 4 de 3 criaturas); as demais ficam; lealdade 2', () => {
  const e = onyx([[1, HG], [1, GB], [1, SA]]); hab(e, 1); ok(cemit(e, 1).includes(SA), 'a Serra dele foi'); ok(noCampo(e, 1).includes(HG) && noCampo(e, 1).includes(GB), 'as outras ficam'); igual(loy(e), 2);
});
prova('Professor Onyx', '−3 sem criatura dele não sacrifica nada (e a lealdade cai); minha criatura nunca é sacrificada', () => {
  const e = onyx([[0, SA]]); hab(e, 1); ok(noCampo(e, 0).includes(SA), 'a minha fica'); igual(loy(e), 2);
});
reprovada('Professor Onyx', '−3: a criatura de maior poder é a DELE mesmo se a minha for maior (Serra minha 4, Gigante dele 3: o Gigante é sacrificado)', 'o motor lê "maiorPoder" entre TODAS as criaturas do campo (e estritamente maior): com a minha Serra maior, ele não sacrifica nada', () => {
  const e = onyx([[0, SA], [1, HG]]); hab(e, 1); ok(cemit(e, 1).includes(HG), 'o Gigante dele vai'); igual(loy(e), 2);
});
reprovada('Professor Onyx', '−3: empate no maior poder entre as dele — ele escolhe uma das empatadas e sacrifica (dois Gigantes + Urso: um Gigante vai)', 'o motor exige poder ESTRITAMENTE maior que todas as outras: com dois Gigantes empatados ninguém é sacrificado', () => {
  const e = onyx([[1, HG], [1, HG], [1, GB]]); hab(e, 1); igual(cemit(e, 1).filter((n: string) => n === HG).length, 1, 'um Gigante sacrificado'); ok(noCampo(e, 1).includes(GB), 'o Urso fica');
});
reprovada('Professor Onyx', '−3 com dois oponentes: cada um sacrifica a criatura de maior poder DELE (jogador 1: Gigante entre Gigante e Urso; jogador 2: Serra)', 'o motor compara o poder com todas as criaturas do campo (inclusive dos outros oponentes): o Gigante do jogador 1 não é o maior global e não é sacrificado', () => {
  const f = cena({ jogs: 3, campo: [[0, PO, { obj: { marc: { loyalty: 5 } } }], [1, HG], [1, GB], [2, SA], [2, GB]], mao: [A] }); hab(f, 1); ok(cemit(f, 1).includes(HG) && noCampo(f, 1).includes(GB), 'jogador 1: Gigante'); ok(cemit(f, 2).includes(SA) && noCampo(f, 2).includes(GB), 'jogador 2: Serra');
});
prova('Professor Onyx', '−8: cada oponente pode descartar uma carta; quem não descarta perde 3 — repetido 7 vezes no total (sem mão e sem aceitar: perde 21)', () => {
  const e = onyx([], 8); const v = vida(e, 1); hab(e, 2, naoPaga); igual(vida(e, 1), v - 21, '7 × 3'); igual(vida(e, 0), 40, 'eu não perco'); ok(!noCampo(e, 0).includes(PO) && cemit(e, 0).includes(PO), 'lealdade 8 − 8 = 0: Onyx morre');
});
prova('Professor Onyx', '−8: aceitando descartar nas 7 vezes (mão de 7) ele não perde vida e a mão esvazia; com 3 cartas e aceitando sempre: descarta 3 e perde 3 × 4 = 12', () => {
  const e = onyx([], 8); naMaoDe(e, 1, ...Array(7).fill(GB)); const v = vida(e, 1); hab(e, 2, pagaD); igual(vida(e, 1), v, 'sem perda'); igual(mao(e, 1), 0, 'descartou 7'); igual(cemit(e, 1).length, 7);
  const f = onyx([], 8); naMaoDe(f, 1, GB, GB, GB); const w = vida(f, 1); hab(f, 2, pagaD); igual(mao(f, 1), 0); igual(cemit(f, 1).length, 3); igual(vida(f, 1), w - 12, 'as 4 últimas sem carta: 3 cada');
});
prova('Professor Onyx', '−8: com dois oponentes cada um decide por si (um descarta, o outro não)', () => {
  const e = cena({ jogs: 3, campo: [[0, PO, { obj: { marc: { loyalty: 8 } } }]], mao: [A] }); naMaoDe(e, 1, ...Array(7).fill(GB)); naMaoDe(e, 2, ...Array(7).fill(GB));
  hab(e, 2, (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? (p.j === 1 ? pagaD(p) : naoPaga(p)) : -1);
  igual(vida(e, 1), 40, 'jogador 1 descartou sempre'); igual(mao(e, 1), 0); igual(vida(e, 2), 40 - 21, 'jogador 2 recusou sempre'); igual(mao(e, 2), 7, 'a mão dele fica');
});
prova('Professor Onyx', 'só uma habilidade de lealdade por turno; −3 e −8 só aparecem com lealdade suficiente (−8 com 5 não)', () => {
  const e = onyx(); M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === PO).map((o: any) => o.k).sort(); ok(ks.includes(0) && ks.includes(1) && !ks.includes(2), 'com 5: +1 e −3, sem −8: ' + ks);
  hab(e, 0); ok(!podeAtivar(e, PO), 'segunda no mesmo turno não'); proxTurnoMeu(e); ok(podeAtivar(e, PO), 'no outro turno volta');
  const f = onyx([], 2); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === PO && o.k === 1), 'com 2 não dá −3');
});
prova('Professor Onyx', 'conjurar ou copiar instantâneo/feitiço MEU: cada oponente perde 2 e eu ganho 2 (Bolt: 2 + 3 de dano; eu +2)', () => {
  const e = onyx([MT, MT].map(t => [0, t]), 5, [[0, LB], A]); const v = vida(e, 1), w = vida(e, 0); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v - 5, '2 do Onyx + 3 do Raio'); igual(vida(e, 0), w + 2);
});
prova('Professor Onyx', 'feitiço também dispara; criatura/artefato/terreno não; a mágica do OPONENTE não dispara', () => {
  const e = onyx(terr(3, FO), 5, [[0, 'Rampant Growth'], A]); const v = vida(e, 1), w = vida(e, 0); joga(e, 'Rampant Growth'); igual(vida(e, 1), v - 2, 'feitiço'); igual(vida(e, 0), w + 2);
  const f = onyx(terr(2, FO), 5, [[0, GB], A]); const x = vida(f, 1); joga(f, GB); igual(vida(f, 1), x, 'criatura não');
  const g = onyx([[0, W]], 5, [A]); const y = vida(g, 1), z = vida(g, 0); oponenteMira(g, LB, MT, 1, alvoJ(1)); igual(vida(g, 1), y - 3 + 0, 'só o Raio dele em si mesmo (alvo ele)'); igual(vida(g, 0), z, 'não ganhei nada com a mágica dele');
  const h = onyx([[0, 'Sol Ring']], 5, [A]); igual(vida(h, 1), 40);
});
prova('Professor Onyx', 'com dois oponentes cada um perde 2 por mágica minha e eu ganho 2 uma vez só (Shock: +2 de dano no jogador 1)', () => {
  const f = cena({ jogs: 3, campo: [[0, PO, { obj: { marc: { loyalty: 5 } } }], [0, MT]], mao: [[0, 'Shock'], A] }); joga(f, 'Shock', alvoJ(1)); igual(vida(f, 1), 40 - 2 - 2, 'oponente 1: 2 do Onyx + 2 do Shock'); igual(vida(f, 2), 40 - 2, 'oponente 2'); igual(vida(f, 0), 40 + 2, 'eu +2 uma vez');
});
prova('Professor Onyx', 'COPIAR instantâneo/feitiço também dispara (Reverberate copia o Raio): conjurar Reverberate (2) + copiar (2) + conjurar Raio (2) = 6 de dreno, mais 3 + 3 dos dois Raios', () => {
  const e = onyx([...terr(5, MT)], 5, [[0, LB], [0, 'Reverberate'], A]); const v = vida(e, 1), w = vida(e, 0);
  M.avancar(e); conj(e, LB); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 1); conj(e, 'Reverberate'); resolveTudo(e, ou(talvez(false), alvoJ(1)));
  igual(vida(e, 1), v - 6 - 6, '3 drenos de 2 + dois Raios de 3'); igual(vida(e, 0), w + 6, 'ganhei 2 três vezes');
});
prova('Professor Onyx', 'a mágica do oponente (nem conjurar nem copiar) não dispara: o Raio dele não me drena nem o cura', () => {
  const e = onyx([[0, W]], 5, [A]); const y = vida(e, 1), z = vida(e, 0); oponenteMira(e, LB, MT, 1, alvoJ(1)); igual(vida(e, 1), y - 3, 'só o Raio'); igual(vida(e, 0), z, 'sem dreno em mim'); 
});

// ---------- The Indomitable ----------
const TI = 'The Indomitable', BW = 'Bespoke Battlewagon', GF = 'Greedy Freebooter';
const tripula = (e: any, ...ns: string[]) => { ativa(e, TI); resolveTudo(e, (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
prova('The Indomitable', '{2}{U}{U} artefato lendário Veículo 6/6 com trample e tripular 3; parado não é criatura', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, IS), ...terr(2, W)], mao: [[0, TI], A] }), TI), 'quatro com UU'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, TI], A] }), TI), 'um azul não'); ok(!podeConjurar(cena({ campo: terr(3, IS), mao: [[0, TI], A] }), TI), 'três não');
  const e = cena({ campo: terr(4, IS), mao: [[0, TI], A] }); joga(e, TI); const o = objN(e, 0, TI); ok(M.temTipo(e, o, 'Artifact')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Vehicle')); ok(!M.temTipo(e, o, 'Creature'), 'parado não é criatura'); ok(kw(e, o, 'atropelar'), 'trample');
});
prova('The Indomitable', 'tripular 3: com o Gigante (poder 3) vira criatura 6/6 até o fim do turno e o Gigante vira; Urso (2) sozinho não basta; Urso + Urso (4) bastam', () => {
  const e = cena({ campo: [[0, TI], [0, HG]], mao: [A] }); M.avancar(e); tripula(e, HG); const o = objN(e, 0, TI); ok(M.temTipo(e, o, 'Creature'), 'virou criatura'); igual(pt(e, o), [6, 6]); ok(objN(e, 0, HG).virada, 'o Gigante virou'); ok(kw(e, o, 'atropelar'));
  const f = cena({ campo: [[0, TI], [0, GB]], mao: [A] }); ok(!podeAtivar(f, TI), 'poder 2 não basta');
  const g = cena({ campo: [[0, TI], [0, GB], [0, GB]], mao: [A] }); M.avancar(g); tripula(g, GB); ok(M.temTipo(g, objN(g, 0, TI), 'Creature'), 'dois Ursos (2 + 2 = 4)');
  const h = cena({ campo: [[0, TI], [0, HG]], mao: [A] }); M.avancar(h); tripula(h, HG); andaAte(h, 'manutencao'); ok(!M.temTipo(h, objN(h, 0, TI), 'Creature'), 'volta a ser só artefato no fim do turno');
});
prova('The Indomitable', 'Veículo tripulado ataca sem trample bloqueado: com trample o excedente passa (6 contra um Gigante 3/3: 3 no jogador) e eu compro', () => {
  const e = cena({ campo: [[0, TI, { doente: false }], [0, HG], [1, HG]], mao: [A] }); M.avancar(e); tripula(e, HG); const v = vida(e, 1), m = mao(e), g = grim(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, TI)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia);
  igual(vida(e, 1), v - 3, '6 − 3 de resistência do bloqueador = 3 atropelam'); ok(cemit(e, 1).includes(HG), 'o Gigante dele morreu'); igual(mao(e), m + 1, 'comprei uma'); igual(grim(e), g - 1);
});
prova('The Indomitable', 'qualquer criatura MINHA que causa dano de combate a jogador compra: o Urso solto (2) e o Veículo não bloqueados = duas cartas; sem dano ao jogador, nada', () => {
  const e = cena({ campo: [[0, TI], [0, GB], [0, HG]], mao: [A] }); const m = mao(e); ataca(e, GB); igual(mao(e), m + 1, 'o Urso causou dano ao jogador: compro'); igual(vida(e, 1), 38);
  const f = cena({ campo: [[0, TI], [0, GB], [1, HG]], mao: [A] }); const n = mao(f); ataca(f, GB, bloqueia); igual(mao(f), n, 'bloqueado: dano à criatura, não compra'); igual(vida(f, 1), 40);
});
prova('The Indomitable', 'duas criaturas minhas causando dano ao jogador = duas cartas; criatura do OPONENTE me causando dano não me faz comprar', () => {
  const e = cena({ campo: [[0, TI], [0, GB], [0, HG]], mao: [A] }); const m = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(mao(e), m + 2, 'duas');
  const f = cena({ campo: [[0, TI], [1, HG]], mao: [A] }); const n = mao(f); andaAte(f, 'manutencao'); andaAte(f, 'principal2'); igual(f.turno.ativo, 1, 'turno do oponente'); ok(vida(f, 0) < 40, 'o Gigante dele me atacou: ' + vida(f, 0)); igual(mao(f), n, 'não comprei');
});
prova('The Indomitable', 'do cemitério: posso conjurar com três ou mais Piratas e/ou Veículos MEUS virados (Pirata + 2 Veículos); com duas só, ou com uma desvirada, não', () => {
  const base = (extra: any[]) => { const e = cena({ campo: [...terr(4, IS), ...extra], mao: [A] }); noCemit(e, TI); return e; };
  ok(podeConjurar(base([[0, GF, { virada: true }], [0, BW, { virada: true }], [0, 'Boosted Sloop', { virada: true }]]), TI), 'Pirata + dois Veículos virados');
  ok(podeConjurar(base([[0, BW, { virada: true }], [0, BW, { virada: true }], [0, BW, { virada: true }]]), TI), 'três Veículos virados (mesmo parados, não criaturas)');
  ok(podeConjurar(base([[0, GF, { virada: true }], [0, GF, { virada: true }], [0, GF, { virada: true }]]), TI), 'três Piratas virados');
  ok(!podeConjurar(base([[0, GF, { virada: true }], [0, BW, { virada: true }]]), TI), 'só dois virados não');
  ok(!podeConjurar(base([[0, GF, { virada: true }], [0, BW, { virada: true }], [0, 'Boosted Sloop']]), TI), 'o terceiro desvirado não conta');
  ok(!podeConjurar(base([[0, GF, { virada: true }], [0, BW, { virada: true }], [0, HG, { virada: true }]]), TI), 'virado mas nem Pirata nem Veículo (Gigante) não conta');
  ok(!podeConjurar(base([[1, GF, { virada: true }], [1, BW, { virada: true }], [1, 'Boosted Sloop', { virada: true }]]), TI), 'virados do oponente não contam');
  ok(!podeConjurar(cena({ campo: [...terr(4, IS), [0, GF, { virada: true }], [0, BW, { virada: true }], [0, 'Boosted Sloop', { virada: true }]], mao: [A] }), TI), 'sem a carta no cemitério nada a conjurar');
});
prova('The Indomitable', 'conjurada do cemitério paga o custo normal e entra no campo; sem mana suficiente não; só conjurar (não há outra permissão)', () => {
  const e = cena({ campo: [...terr(4, IS), [0, GF, { virada: true }], [0, BW, { virada: true }], [0, 'Boosted Sloop', { virada: true }]], mao: [A] }); noCemit(e, TI); joga(e, TI); ok(noCampo(e, 0).includes(TI), 'entrou'); ok(!cemit(e).includes(TI), 'saiu do cemitério'); igual(virados(e, IS), 4, 'paguei {2}{U}{U}');
  const f = cena({ campo: [...terr(3, IS), [0, GF, { virada: true }], [0, BW, { virada: true }], [0, 'Boosted Sloop', { virada: true }]], mao: [A] }); noCemit(f, TI); ok(!podeConjurar(f, TI), 'com três terrenos não');
});

// ---------- Ringsight ----------
const RS = 'Ringsight', BK = 'Bard, King of Dale';
const portador = (e: any, j = 0) => { const a = e.jogs[j].anel; return a && a.p ? e.objs[a.p.id] : null; };
/** 1ª pergunta de carta = escolher o Portador (nome `por`, ou a primeira opção); 2ª = a busca (grava as opções em `l` e pega `pega`) */
const anelEBusca = (e: any, por: string | null, l: string[], pega?: string) => { let k = 0; return (p: any) => { if (!TB.includes(p.tipo)) return -1; k++; const ops = p.ops.filter((o: any) => o.id !== undefined);
  if (k === 1 && por !== null && ops.some((o: any) => e.objs[o.id].zona === 'campo')) { return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === por); }
  l.push(...ops.map((o: any) => e.objs[o.id].n)); return pega ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === pega) : -1; }; };
const rsCena = (campo: any[], topo: string[] = []) => { const e = cena({ campo: [[0, IS], [0, SW], [0, W], [0, W], ...campo], mao: [[0, RS], A] }); for (const n of topo) noGrim(e, n); return e; };
const OFERTA = ['Serra Angel', LB, 'Giant Growth', 'Opt', 'Doom Blade', BK, 'Sol Ring', 'Mountain'];
prova('Ringsight', '{1}{U}{B} feitiço: custo e cores (precisa de U e B)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, SW], [0, W]], mao: [[0, RS], A] }), RS), 'U + B + 1'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W], [0, W]], mao: [[0, RS], A] }), RS), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W], [0, W]], mao: [[0, RS], A] }), RS), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, SW]], mao: [[0, RS], A] }), RS), 'só dois não');
  const e = rsCena([]); M.avancar(e); ok(M.temTipo(e, e.objs[e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RS).id], 'Sorcery'));
});
prova('Ringsight', 'o Anel me tenta: com UMA criatura ela vira o Portador sem perguntar e o Anel vai ao nível 1; sem criatura o Anel tenta do mesmo jeito (nível 1, sem Portador)', () => {
  const e = rsCena([[0, GB]]); joga(e, RS); igual(e.jogs[0].anel.n, 1, 'Anel nível 1'); ok(portador(e) && portador(e).n === GB, 'Portador: Urso'); ok(M.ehPortador(e, objN(e, 0, GB)));
  const f = rsCena([]); joga(f, RS); igual(f.jogs[0].anel.n, 1, 'sem criatura o Anel tenta do mesmo jeito'); ok(!portador(f), 'sem Portador');
});
prova('Ringsight', 'com duas criaturas escolho qual vira o Portador (o Gigante); a outra não é Portador', () => {
  const e = rsCena([[0, GB], [0, HG]]); joga(e, RS, anelEBusca(e, HG, [])); ok(portador(e) && portador(e).n === HG, 'Portador: Gigante'); ok(M.ehPortador(e, objN(e, 0, HG))); ok(!M.ehPortador(e, objN(e, 0, GB)));
});
reprovada('Ringsight', 'o Anel sobe UM nível (nível 1) também quando preciso escolher o Portador entre duas criaturas', 'a tentação com escolha de Portador (duas criaturas) sobe o Anel dois níveis: anel.n = 2 depois de um só Ringsight', () => {
  const e = rsCena([[0, GB], [0, HG]]); joga(e, RS, anelEBusca(e, HG, [])); igual(e.jogs[0].anel.n, 1, 'Anel nível 1');
});
prova('Ringsight', 'busco carta que compartilha cor com uma criatura LENDÁRIA minha: com Thalia (branca) só as brancas são ofertadas (Serra Angel e Bard WU sim; Raio, Opt, Doom Blade, Sol Ring, terreno e Giant Growth não); revelo, vai para a mão e embaralho', () => {
  const e = rsCena([[0, TH]], OFERTA); const l: string[] = []; const m = mao(e), g = grim(e); joga(e, RS, anelEBusca(e, null, l, 'Serra Angel'));
  igual(l.sort(), ['Bard, King of Dale', 'Serra Angel'].sort(), 'só as brancas (Serra e Bard WU): ' + l); ok(noMao(e).includes('Serra Angel'), 'na mão'); igual(mao(e), m - 1 + 1, 'saiu o Ringsight, entrou a Serra'); igual(grim(e), g - 1, 'uma carta saiu do grimório');
});
prova('Ringsight', 'carta multicolor também serve se dividir UMA cor: com Thalia (W) a Bard (WU) é ofertada; só vermelhas/verdes/incolores não', () => {
  const e = rsCena([[0, TH]], OFERTA); const l: string[] = []; joga(e, RS, anelEBusca(e, null, l)); ok(l.includes(BK), 'Bard (W/U) divide o branco: ' + l); ok(l.includes('Serra Angel')); ok(!l.includes(LB) && !l.includes('Giant Growth') && !l.includes('Sol Ring') && !l.includes('Mountain'), 'sem vermelho/verde/incolor: ' + l);
});
prova('Ringsight', 'lendária de duas cores (Bard, WU): ofertadas as brancas E as azuis (Serra, Opt, Bard); preto/vermelho/verde não', () => {
  const e = rsCena([[0, BK]], OFERTA); const l: string[] = []; joga(e, RS, anelEBusca(e, null, l)); ok(l.includes('Serra Angel') && l.includes('Opt'), 'W e U: ' + l); ok(!l.includes('Doom Blade') && !l.includes(LB) && !l.includes('Giant Growth'), 'B/R/G não: ' + l);
});
prova('Ringsight', 'o Anel tenta ANTES da busca: o Portador escolhido (Urso verde) vira lendário e as cartas verdes passam a valer; com Thalia, brancas e verdes', () => {
  const e = rsCena([[0, GB]], OFERTA); const l: string[] = []; joga(e, RS, anelEBusca(e, GB, l)); ok(l.includes('Giant Growth'), 'verde ofertada porque o Urso virou lendário: ' + l); ok(!l.includes(LB) && !l.includes('Serra Angel'), 'só verde: ' + l);
  const f = rsCena([[0, TH], [0, GB]], OFERTA); const m: string[] = []; joga(f, RS, anelEBusca(f, GB, m)); ok(m.includes('Giant Growth') && m.includes('Serra Angel'), 'brancas (Thalia) e verdes (Urso lendário): ' + m); ok(!m.includes(LB), 'vermelho não');
});
prova('Ringsight', 'sem criatura lendária minha não acho nada: nem planeswalker lendário (Onyx), nem lendária do oponente, nem criatura comum — e a mão não muda', () => {
  const l: string[] = []; const e = rsCena([[0, PO]], OFERTA); const m = mao(e); joga(e, RS, anelEBusca(e, null, l)); igual(l, [], 'nada ofertado (Onyx não é criatura)'); igual(mao(e), m - 1, 'só saiu o Ringsight');
  const f = rsCena([[1, TH]], OFERTA); const l2: string[] = []; joga(f, RS, anelEBusca(f, null, l2)); igual(l2, [], 'Thalia do oponente não conta');
  const g = rsCena([], OFERTA); const l3: string[] = []; joga(g, RS, anelEBusca(g, null, l3)); igual(l3, [], 'sem criatura nada');
});
prova('Ringsight', 'o Anel sobe um nível por Ringsight (nível 2 na segunda vez)', () => {
  const e = rsCena([[0, GB], [0, IS], [0, SW], [0, W], [0, W]]); e.por(0, RS, { zona: 'mao' }); joga(e, RS); igual(e.jogs[0].anel.n, 1); joga(e, RS); igual(e.jogs[0].anel.n, 2, 'nível 2');
});

// ---------- Whelming Wave ----------
const WW = 'Whelming Wave', JW = 'Junk Winder', XY = 'Xyris, the Writhing Storm', SF = 'Scourge of Fleets';
const ondaCena = (campo: any[]) => cena({ campo: [...terr(2, IS), ...terr(2, W), ...campo], mao: [[0, WW], A] });
prova('Whelming Wave', '{2}{U}{U} feitiço: custo e cor (precisa de UU)', () => {
  ok(podeConjurar(ondaCena([]), WW), 'quatro com UU'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, WW], A] }), WW), 'um azul não'); ok(!podeConjurar(cena({ campo: terr(3, IS), mao: [[0, WW], A] }), WW), 'três não');
  const e = ondaCena([]); M.avancar(e); ok(M.temTipo(e, e.objs[e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WW).id], 'Sorcery'));
});
prova('Whelming Wave', 'devolve TODAS as criaturas à mão do dono: as minhas e as do oponente; o Onda vai para o cemitério', () => {
  const e = ondaCena([[0, GB], [0, HG], [1, SA], [1, GB]]); joga(e, WW); igual(noCampo(e).filter((n: string) => [GB, HG, SA].includes(n)), [], 'nenhuma criatura no campo'); ok(noMao(e, 0).includes(GB) && noMao(e, 0).includes(HG), 'minhas na minha mão'); ok(noMao(e, 1).includes(SA) && noMao(e, 1).includes(GB), 'dele na dele'); ok(cemit(e).includes(WW), 'o feitiço no cemitério'); igual(mao(e, 1), 2);
});
prova('Whelming Wave', 'só criaturas: artefato, encantamento e terrenos ficam; artefato-criatura (Ornithopter) volta', () => {
  const e = ondaCena([[0, 'Sol Ring'], [0, 'Rhystic Study'], [0, 'Ornithopter'], [1, 'Mutavault']]); joga(e, WW); ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 0).includes('Rhystic Study'), 'artefato e encantamento ficam'); ok(noCampo(e, 1).includes('Mutavault'), 'terreno dele fica'); ok(!noCampo(e, 0).includes('Ornithopter') && noMao(e, 0).includes('Ornithopter'), 'a criatura-artefato voltou à mão'); igual(noCampo(e, 0).filter((n: string) => n === IS).length, 2, 'meus terrenos ficam');
});
prova('Whelming Wave', 'fichas de criatura somem (deixam de existir em vez de ir para a mão)', () => {
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, 'Dragon Fodder'], [0, WW], A] }); joga(e, 'Dragon Fodder'); for (const t of [IS, IS, W, W]) e.por(0, t); e.perg = null!; ok(fichas(e).length === 2, 'duas fichas Goblin'); const m = mao(e); joga(e, WW); igual(fichas(e).length, 0, 'fichas sumiram'); igual(mao(e), m - 1, 'nenhuma ficha na mão (só saiu o feitiço)'); igual(noMao(e).filter((n: string) => /Goblin/.test(n)).length, 0);
});
prova('Whelming Wave', 'exceção: Krakens, Leviatãs, Serpentes ficam (Scourge of Fleets, Xyris, Junk Winder), e todas as outras criaturas voltam', () => {
  const e = ondaCena([[0, SF], [1, XY], [1, JW], [0, HG], [1, GB]]); joga(e, WW); ok(noCampo(e, 0).includes(SF), 'Kraken meu fica'); ok(noCampo(e, 1).includes(XY), 'Leviatã dele fica'); ok(noCampo(e, 1).includes(JW), 'Serpente dele fica'); ok(!noCampo(e).includes(HG) && !noCampo(e).includes(GB), 'as comuns voltam'); ok(noMao(e, 0).includes(HG) && noMao(e, 1).includes(GB));
});
prova('Whelming Wave', 'a criatura que eu controlo mas pertence ao oponente volta para a mão do DONO', () => {
  const e = ondaCena([[0, HG, { obj: { dono: 1 } }]]); igual(objN(e, 0, HG).dono, 1); joga(e, WW); ok(!noCampo(e).includes(HG)); ok(noMao(e, 1).includes(HG), 'na mão do dono'); ok(!noMao(e, 0).includes(HG), 'não na minha');
});
prova('Whelming Wave', 'com o campo sem criaturas não faz nada; e as criaturas devolvidas podem ser conjuradas de novo', () => {
  const e = ondaCena([[0, 'Sol Ring']]); joga(e, WW); ok(noCampo(e, 0).includes('Sol Ring')); igual(mao(e), 1, 'só a âncora');
  const f = cena({ campo: [...terr(2, IS), ...terr(2, W), [0, FO], [0, W], [0, GB]], mao: [[0, WW], A] }); joga(f, WW); ok(noMao(f).includes(GB)); ok(podeConjurar(f, GB), 'o Urso pode ser conjurado de novo'); joga(f, GB); ok(noCampo(f, 0).includes(GB), 'Urso conjurado de novo');
});

// ---------- Hull Breach ----------
const HB = 'Hull Breach', SR = 'Sol Ring', RSt = 'Rhystic Study', PH = 'Phyrexian Arena';
const modoK = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const alvosSeq = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return -1; }; };
const hbCena = (campo: any[]) => cena({ campo: [[0, MT], [0, FO], ...campo], mao: [[0, HB], A] });
prova('Hull Breach', '{R}{G} feitiço: custo e cores (precisa de R e G)', () => {
  ok(podeConjurar(hbCena([[1, SR]]), HB), 'R + G com alvo'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, W], [1, SR]], mao: [[0, HB], A] }), HB), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W], [1, SR]], mao: [[0, HB], A] }), HB), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], [1, SR]], mao: [[0, HB], A] }), HB), 'sem verde (dois vermelhos) não');
  const e = hbCena([[1, SR]]); M.avancar(e); ok(M.temTipo(e, e.objs[e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HB).id], 'Sorcery'));
});
prova('Hull Breach', 'sem alvo legal (nem artefato nem encantamento no campo) não se conjura; com só criatura/terreno também não', () => {
  ok(!podeConjurar(hbCena([]), HB), 'campo sem alvo'); ok(!podeConjurar(hbCena([[1, HG], [1, W]]), HB), 'criatura e terreno não são alvos');
});
prova('Hull Breach', 'modo 1: destrói o artefato alvo (do oponente ou meu); o encantamento e os outros artefatos ficam', () => {
  const e = hbCena([[1, SR], [1, 'Mind Stone'], [1, RSt]]); joga(e, HB, ou(modoK(0), alvoN(e, SR))); ok(cemit(e, 1).includes(SR), 'Sol Ring destruído'); ok(noCampo(e, 1).includes('Mind Stone') && noCampo(e, 1).includes(RSt), 'o resto fica'); ok(cemit(e).includes(HB));
  const f = hbCena([[0, SR]]); joga(f, HB, ou(modoK(0), alvoN(f, SR))); ok(cemit(f, 0).includes(SR), 'pode mirar o MEU artefato');
});
prova('Hull Breach', 'modo 1 também mira criatura-artefato (Ornithopter)', () => {
  const e = hbCena([[1, 'Ornithopter']]); joga(e, HB, ou(modoK(0), alvoN(e, 'Ornithopter'))); ok(cemit(e, 1).includes('Ornithopter'), 'destruído');
});
prova('Hull Breach', 'modo 2: destrói o encantamento alvo; artefatos ficam', () => {
  const e = hbCena([[1, RSt], [1, PH], [1, SR]]); joga(e, HB, ou(modoK(1), alvoN(e, RSt))); ok(cemit(e, 1).includes(RSt), 'Rhystic Study destruído'); ok(noCampo(e, 1).includes(PH) && noCampo(e, 1).includes(SR), 'Arena e Sol Ring ficam');
});
prova('Hull Breach', 'modo 3: destrói o artefato alvo E o encantamento alvo (dois alvos, só os escolhidos)', () => {
  const e = hbCena([[1, SR], [1, 'Mind Stone'], [1, RSt], [1, PH]]); joga(e, HB, ou(modoK(2), alvosSeq(e, SR, RSt))); ok(cemit(e, 1).includes(SR) && cemit(e, 1).includes(RSt), 'os dois destruídos'); ok(noCampo(e, 1).includes('Mind Stone') && noCampo(e, 1).includes(PH), 'os outros ficam');
});
prova('Hull Breach', 'os modos oferecidos dependem dos alvos: só artefato = modos 1; só encantamento = modo 2; os dois tipos = os três', () => {
  const ofertas = (campo: any[]) => { const e = hbCena(campo); const ms: number[] = []; M.avancar(e); conj(e, HB); if (e.perg.tipo === 'modo') ms.push(...e.perg.ops.filter((o: any) => o.m !== undefined).map((o: any) => o.m)); return ms.sort(); };
  const a = ofertas([[1, SR]]), b = ofertas([[1, RSt]]), c = ofertas([[1, SR], [1, RSt]]);
  ok(!a.includes(1) && !a.includes(2), 'só artefato: sem o modo do encantamento nem o de dois alvos: ' + a); ok(!b.includes(0) && !b.includes(2), 'só encantamento: ' + b); ok(c.includes(0) && c.includes(1) && c.includes(2), 'os três: ' + c);
  const d = hbCena([[1, SR]]); joga(d, HB, alvoN(d, SR)); ok(cemit(d, 1).includes(SR), 'só com artefato: o modo 1 é o único possível e funciona');
});

// ---------- Outpost Siege ----------
const OS = 'Outpost Siege';
const modoOS = (v: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const osCena = (modo: string, campo: any[] = [], mao_: any[] = [A]) => { const e = cena({ campo: [...terr(4, MT), ...campo], mao: [[0, OS], ...mao_] }); joga(e, OS, modoOS(modo)); return e; };
prova('Outpost Siege', '{3}{R} encantamento: custo e cor; ao entrar escolho Khans ou Dragons (as duas são oferecidas)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, OS], A] }), OS), 'um vermelho + 3'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, OS], A] }), OS), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, OS], A] }), OS), 'três não');
  const e = cena({ campo: terr(4, MT), mao: [[0, OS], A] }); const ofer: string[] = []; joga(e, OS, (p: any) => { if (p.tipo === 'escolha') ofer.push(...p.ops.map((o: any) => o.v)); return p.tipo === 'escolha' ? 0 : -1; }); igual(ofer.sort(), ['Dragons', 'Khans'], 'as duas opções'); ok(M.temTipo(e, objN(e, 0, OS), 'Enchantment'));
});
prova('Outpost Siege', 'Khans: no começo da MINHA manutenção exilo a carta do topo e posso jogá-la neste turno (Raio de Raios: conjuro do exílio)', () => {
  const e = osCena('Khans'); noGrim(e, LB); const g = grim(e); proxTurnoMeu(e); igual(grim(e), g - 2, 'a compra do turno e a carta exilada saíram do topo');
  ok(exil(e).includes(LB), 'o Raio foi para o exílio'); ok(podeConjurar(e, LB), 'posso conjurá-lo do exílio neste turno'); const v = vida(e, 1); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v - 3, 'o Raio exilado funcionou'); ok(cemit(e).includes(LB));
});
prova('Outpost Siege', 'Khans: terreno exilado também pode ser jogado (jogada de terreno do turno)', () => {
  const e = osCena('Khans', [], []); noGrim(e, 'Forest'); proxTurnoMeu(e); ok(exil(e).includes('Forest')); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'), 'a Floresta exilada pode ser jogada');
});
prova('Outpost Siege', 'Khans: a permissão é só "até o fim do turno" — a carta não jogada continua exilada e no turno seguinte não dá mais para conjurá-la', () => {
  const e = osCena('Khans'); noGrim(e, LB); proxTurnoMeu(e); ok(exil(e).includes(LB)); const m = mao(e); void m; proxTurnoMeu(e); ok(exil(e).includes(LB), 'segue exilada (o topo novo também foi exilado)'); ok(!podeConjurar(e, LB) , 'sem permissão: não conjura mais');
});
prova('Outpost Siege', 'Khans: só na MINHA manutenção (na do oponente nada é exilado); a cada turno meu, uma carta', () => {
  const e = osCena('Khans'); const g = grim(e); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); igual(grim(e), g, 'o grimório não mudou na manutenção dele'); proxTurnoMeu(e); igual(grim(e), g - 2, 'compra + uma exilada no meu');
});
prova('Outpost Siege', 'Khans não dá dano: criatura minha saindo do campo não faz nada', () => {
  const e = osCena('Khans', [[0, GB]]); const v = vida(e, 1); sai(e, objN(e, 0, GB)); igual(vida(e, 1), v, 'sem dano'); igual(vida(e, 0), 40);
});
prova('Outpost Siege', 'Dragons: quando uma criatura MINHA morre, 1 de dano em qualquer alvo: o oponente (vida 40 → 39)', () => {
  const e = osCena('Dragons', [[0, GB]]); const v = vida(e, 1); const l: string[] = []; const x = objN(e, 0, GB); e.perg = null!; M.mover(e, x.id, 'cemiterio'); M.avancar(e);
  resolveTudo(e, ou((p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; }, alvoJ(1))); igual(vida(e, 1), v - 1, '1 no oponente'); igual(vida(e, 0), 40, 'em mim nada');
});
prova('Outpost Siege', 'Dragons: o alvo pode ser criatura (o Gigante dele ganha 1 de dano) ou até eu mesmo; a lista traz jogadores e criaturas dos dois lados', () => {
  const e = osCena('Dragons', [[0, GB], [0, HG], [1, SA]]); const l: string[] = []; const x = objN(e, 0, GB); e.perg = null!; M.mover(e, x.id, 'cemiterio'); M.avancar(e);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + q.o : q.jog !== undefined ? 'j' + q.jog : '-')); return p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].n === SA); } return -1; });
  ok(l.some((n: string) => n.startsWith(HG)) && l.some((n: string) => n.startsWith(SA)) && l.includes('j0') && l.includes('j1'), 'qualquer alvo: ' + l); igual(objN(e, 1, SA).dano, 1, '1 de dano na Serra Angel');
});
prova('Outpost Siege', 'Dragons: criatura que sai por exílio ou volta para a mão também conta (qualquer saída do campo); duas criaturas = dois danos', () => {
  const e = osCena('Dragons', [[0, GB], [0, HG]]); const v = vida(e, 1); const b = objN(e, 0, GB), h = objN(e, 0, HG); e.perg = null!; M.mover(e, b.id, 'exilio'); M.avancar(e); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), v - 1, 'exílio: 1');
  e.perg = null!; M.mover(e, h.id, 'mao'); M.avancar(e); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), v - 2, 'mão: mais 1');
});
prova('Outpost Siege', 'Dragons: criatura do OPONENTE saindo e permanente que não é criatura minha saindo (Sol Ring) não disparam; sem manutenção exilada', () => {
  const e = osCena('Dragons', [[1, GB], [0, 'Sol Ring']]); const v = vida(e, 1); const g = grim(e); sai(e, objN(e, 1, GB)); sai(e, objN(e, 0, 'Sol Ring')); igual(vida(e, 1), v, 'sem dano'); igual(vida(e, 0), 40); igual(e.pilha.length, 0, 'nada na pilha');
  proxTurnoMeu(e); igual(grim(e), g - 1, 'só a compra do turno: Dragons não exila o topo');
});

// ---------- Brilliant Restoration ----------
const BR = 'Brilliant Restoration';
const brCena = (cem: [number, string][], campo: any[] = [], extra = 0) => { const e = cena({ campo: [...terr(4, PL), ...terr(3 + extra, W), ...campo], mao: [[0, BR], A] }); for (const [j, n] of cem) noCemit(e, n, j); e.perg = null!; return e; };
prova('Brilliant Restoration', '{3}{W}{W}{W}{W} feitiço: precisa de quatro brancos; com três brancos ou seis terrenos não', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, PL), ...terr(3, W)], mao: [[0, BR], A] }), BR), 'sete com WWWW'); ok(!podeConjurar(cena({ campo: [...terr(3, PL), ...terr(4, W)], mao: [[0, BR], A] }), BR), 'WWW não'); ok(!podeConjurar(cena({ campo: [...terr(4, PL), ...terr(2, W)], mao: [[0, BR], A] }), BR), 'seis não');
  const e = brCena([]); M.avancar(e); ok(M.temTipo(e, e.objs[e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BR).id], 'Sorcery')); joga(e, BR); igual(virados(e, PL) + virados(e, W), 7, 'paguei os sete');
});
prova('Brilliant Restoration', 'devolve ao campo TODOS os artefatos e encantamentos do MEU cemitério (Sol Ring, Rhystic Study, Mind Stone), sob meu controle', () => {
  const e = brCena([[0, SR], [0, RSt], [0, 'Mind Stone']]); joga(e, BR); ok(noCampo(e, 0).includes(SR) && noCampo(e, 0).includes(RSt) && noCampo(e, 0).includes('Mind Stone'), 'os três voltaram: ' + noCampo(e, 0)); ok(!cemit(e).includes(SR) && !cemit(e).includes(RSt), 'saíram do cemitério'); ok(cemit(e).includes(BR), 'o feitiço vai ao cemitério depois');
});
prova('Brilliant Restoration', 'só do MEU cemitério: artefato/encantamento no cemitério do oponente fica lá', () => {
  const e = brCena([[0, SR], [1, 'Mind Stone'], [1, PH]]); joga(e, BR); ok(noCampo(e, 0).includes(SR)); ok(!noCampo(e).includes('Mind Stone') && !noCampo(e).includes(PH), 'dele não'); ok(cemit(e, 1).includes('Mind Stone') && cemit(e, 1).includes(PH), 'seguem no cemitério dele');
});
prova('Brilliant Restoration', 'só artefatos e encantamentos: criatura comum, instantâneo, feitiço, terreno e planeswalker ficam no cemitério', () => {
  const e = brCena([[0, SR], [0, GB], [0, LB], [0, 'Rampant Growth'], [0, 'Forest'], [0, PO]]); joga(e, BR); ok(noCampo(e, 0).includes(SR)); const fora = [GB, LB, 'Rampant Growth', 'Forest', PO]; ok(fora.every(n => cemit(e).includes(n) && !noCampo(e, 0).includes(n)), 'o resto fica: ' + cemit(e));
});
prova('Brilliant Restoration', 'criatura-artefato (Ornithopter) volta, pois a carta é artefato; entra como criatura', () => {
  const e = brCena([[0, 'Ornithopter']]); joga(e, BR); const o = objN(e, 0, 'Ornithopter'); ok(o && M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'voltou criatura artefato');
});
prova('Brilliant Restoration', 'cemitério sem artefato/encantamento: nada acontece (o feitiço resolve); e as cartas voltam de uma vez — dois Sol Rings voltam os dois', () => {
  const e = brCena([[0, GB]]); const c = noCampo(e, 0).length; joga(e, BR); igual(noCampo(e, 0).length, c, 'nada entrou'); ok(cemit(e).includes(GB) && cemit(e).includes(BR));
  const f = brCena([[0, SR], [0, SR]]); joga(f, BR); igual(noCampo(f, 0).filter((n: string) => n === SR).length, 2, 'os dois');
});
prova('Brilliant Restoration', 'artefato que volta (Sol Ring) entra desvirado e pode produzir mana', () => {
  const e = brCena([[0, SR]]); joga(e, BR); ok(!objN(e, 0, SR).virada, 'entrou desvirado');
});
reprovada('Brilliant Restoration', 'Aura devolvida (Bear Umbra) entra ligada a uma criatura minha (escolho o que ela encanta; sem criatura legal ela ficaria no cemitério)', 'a Aura volta ao campo sem ser ligada a nada (anexo nulo, sem pergunta): o Urso fica 2/2 e a Umbra sobra solta no campo', () => {
  const e = brCena([[0, 'Bear Umbra']], [[0, GB]]); joga(e, BR, (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  ok(noCampo(e, 0).includes('Bear Umbra'), 'a Aura voltou'); igual(M.poder(e, objN(e, 0, GB)), 4, 'o Urso ganhou +2/+2 da Umbra');
});

// ---------- Inscription of Abundance ----------
const IA = 'Inscription of Abundance';
const chuteIA = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.chute === v) : -1;
const modosIA = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const iaCena = (campo: any[], n = 2, cor = FO) => cena({ campo: [...terr(n, cor), ...campo], mao: [[0, IA], A] });
prova('Inscription of Abundance', '{1}{G} instantâneo: custo e cor (precisa de G); com o chute {2}{G} a mais ela custa 5 no total', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W], [0, GB]], mao: [[0, IA], A] }), IA), 'G + 1'); ok(!podeConjurar(cena({ campo: terr(2, W).concat([[0, GB]]), mao: [[0, IA], A] }), IA), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, IA], A] }), IA), 'um terreno não');
  const e = iaCena([[0, GB]]); M.avancar(e); ok(M.temTipo(e, e.objs[e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === IA).id], 'Instant'));
});
prova('Inscription of Abundance', 'modo 1: duas marcas +1/+1 na criatura alvo (a minha, ou a do oponente)', () => {
  const e = iaCena([[0, GB], [1, HG]]); joga(e, IA, ou(modosIA(0), alvoN(e, GB, 0))); igual(mais1(objN(e, 0, GB)), 2); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(mais1(objN(e, 1, HG)), 0, 'a dele não');
  const f = iaCena([[0, GB], [1, HG]]); joga(f, IA, ou(modosIA(0), alvoN(f, HG, 1))); igual(mais1(objN(f, 1, HG)), 2, 'pode mirar a dele'); igual(pt(f, objN(f, 1, HG)), [5, 5]);
});
prova('Inscription of Abundance', 'modo 2: o jogador alvo ganha vida igual ao MAIOR poder entre as criaturas DELE (eu: Gigante 3 e Urso 2 → 3; Serra do oponente não conta)', () => {
  const e = iaCena([[0, GB], [0, HG], [1, SA]]); const v = vida(e, 0); joga(e, IA, ou(modosIA(1), alvoJ(0))); igual(vida(e, 0), v + 3, 'maior poder minha: 3'); igual(vida(e, 1), 40, 'ele não ganhou');
  const f = iaCena([[0, GB], [0, HG], [1, SA]]); joga(f, IA, ou(modosIA(1), alvoJ(1))); igual(vida(f, 1), 44, 'o oponente alvo: a Serra dele = 4'); igual(vida(f, 0), 40);
});
prova('Inscription of Abundance', 'modo 2 sem criatura do alvo: ganha 0 (nada); poder atual conta (criatura com marcas: Urso 2/2 com duas marcas = 4)', () => {
  const e = iaCena([[1, SA]]); const v = vida(e, 0); joga(e, IA, ou(modosIA(1), alvoJ(0))); igual(vida(e, 0), v, 'sem criatura minha: 0');
  const f = iaCena([[0, GB, { obj: { marc: { '+1/+1': 2 } } }]]); joga(f, IA, ou(modosIA(1), alvoJ(0))); igual(vida(f, 0), 44, 'poder 4');
});
prova('Inscription of Abundance', 'modo 3: minha criatura luta com a do oponente — Gigante meu 3/3 contra Urso dele 2/2: o Urso morre, o Gigante fica com 2 de dano; cada uma causa dano à outra', () => {
  const e = iaCena([[0, HG], [1, GB]]); joga(e, IA, ou(modosIA(2), alvoN(e, HG, 0), alvoN(e, GB, 1))); ok(cemit(e, 1).includes(GB), 'Urso dele morreu'); igual(objN(e, 0, HG).dano, 2, 'o Gigante levou 2'); ok(noCampo(e, 0).includes(HG));
  const f = iaCena([[0, GB], [1, HG]]); joga(f, IA, ou(modosIA(2), alvoN(f, GB, 0), alvoN(f, HG, 1))); ok(cemit(f, 0).includes(GB), 'meu Urso morre'); igual(objN(f, 1, HG).dano, 2, 'o Gigante dele levou 2 e sobrevive'); ok(noCampo(f, 1).includes(HG));
});
prova('Inscription of Abundance', 'modo 3: os alvos certos — o primeiro é criatura MINHA, o segundo é criatura que eu NÃO controlo (a lista do primeiro não traz a do oponente)', () => {
  const e = iaCena([[0, GB], [0, HG], [1, SA], [1, GB]]); const a: string[] = [], b: string[] = []; let k = 0;
  joga(e, IA, ou(modosIA(2), (p: any) => { if (p.tipo !== 'alvo') return -1; const l = k++ === 0 ? a : b; l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n + e.objs[o.o].ctrl : o.jog !== undefined ? 'j' + o.jog : '-')); return 0; }));
  igual(a.sort(), [GB + '0', HG + '0'].sort(), 'primeiro: só as minhas: ' + a); igual(b.sort(), [GB + '1', SA + '1'].sort(), 'segundo: só as dele: ' + b);
});
prova('Inscription of Abundance', 'sem o chute só UM modo: com dois modos escolhidos o segundo não vale (só o primeiro age); o chute não é pedido com só 2 terrenos', () => {
  const e = iaCena([[0, GB], [1, HG]]); const v = vida(e, 0); joga(e, IA, ou(modosIA(0, 1), alvoN(e, GB, 0), alvoJ(0))); igual(mais1(objN(e, 0, GB)), 2, 'primeiro modo'); igual(vida(e, 0), v, 'o segundo modo não aconteceu sem chute');
});
prova('Inscription of Abundance', 'com o chute ({1}{G}+{2}{G} = cinco terrenos): qualquer número de modos — os três na ordem (marcas no Urso → 4/4; ganho X = maior poder 4; luta com o Gigante dele: o Gigante morre)', () => {
  const e = iaCena([[0, GB], [1, HG]], 5); const v = vida(e, 0); joga(e, IA, ou(chuteIA(true), modosIA(0, 1, 2), alvoN(e, GB, 0), alvoJ(0), alvoN(e, GB, 0), alvoN(e, HG, 1)));
  igual(mais1(objN(e, 0, GB)), 2, 'marcas'); igual(vida(e, 0), v + 4, 'ganhei 4 (o Urso já tinha as marcas: 4/4)'); ok(cemit(e, 1).includes(HG), 'o Gigante 3/3 morreu para o Urso 4/4'); igual(objN(e, 0, GB).dano, 3, 'o Urso levou 3'); igual(virados(e, FO), 5, 'paguei o chute');
});
prova('Inscription of Abundance', 'com o chute posso escolher só dois modos (marcas + luta) e sem chute o chute não é pago (dois terrenos viram)', () => {
  const e = iaCena([[0, GB], [1, HG]], 5); joga(e, IA, ou(chuteIA(true), modosIA(0, 2), alvoN(e, GB, 0), alvoN(e, GB, 0), alvoN(e, HG, 1))); igual(mais1(objN(e, 0, GB)), 2); ok(cemit(e, 1).includes(HG), 'luta'); 
  const f = iaCena([[0, GB]], 5); joga(f, IA, ou(chuteIA(false), modosIA(0), alvoN(f, GB, 0))); igual(virados(f, FO), 2, 'sem chute: só {1}{G}');
});

// ---------- Force of Despair ----------
const FD = 'Force of Despair', DB = 'Doom Blade';
const naVezDele = (e: any) => { e.perg = null!; e.turno.ativo = 1; M.avancar(e); };
prova('Force of Despair', '{1}{B}{B} instantâneo: custo e cor (precisa de BB) no meu turno', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, SW), [0, W]], mao: [[0, FD], A] }), FD), 'BB + 1'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, FD], A] }), FD), 'um preto não'); ok(!podeConjurar(cena({ campo: terr(2, SW), mao: [[0, FD], A] }), FD), 'dois terrenos não');
  const e = cena({ campo: terr(3, SW), mao: [[0, FD], A] }); M.avancar(e); ok(M.temTipo(e, e.objs[e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FD).id], 'Instant'));
});
const maisPretos = (e: any, n = 3) => { for (let i = 0; i < n; i++) e.por(0, SW); e.perg = null!; };
prova('Force of Despair', 'destrói TODAS as criaturas que entraram neste turno (as minhas), inclusive fichas e artefato-criatura; Sol Ring/terrenos não', () => {
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, GB], [0, 'Dragon Fodder'], [0, FD], [0, 'Ornithopter'], A] }); joga(e, 'Dragon Fodder'); e.por(0, FO); e.por(0, FO); e.perg = null!; joga(e, GB); joga(e, 'Ornithopter'); maisPretos(e);
  ok(noCampo(e, 0).includes(GB) && fichas(e).length === 2 && noCampo(e, 0).includes('Ornithopter'), 'entraram: ' + noCampo(e, 0));
  joga(e, FD); ok(cemit(e).includes(GB), 'meu Urso morreu'); igual(fichas(e).length, 0, 'fichas morreram'); ok(cemit(e).includes('Ornithopter'), 'artefato-criatura morreu'); ok(noCampo(e, 0).filter((n: string) => n === SW).length === 3, 'terrenos ficam');
});
prova('Force of Despair', 'só as que entraram NESTE turno: a criatura do turno anterior (de qualquer lado) fica; a que acabou de entrar morre', () => {
  const e = cena({ campo: [[0, FO], [0, W], [0, HG], [1, SA]], mao: [[0, FD], [0, GB], A] }); proxTurnoMeu(e); joga(e, GB); maisPretos(e); ok(noCampo(e, 0).includes(GB)); joga(e, FD); ok(!noCampo(e, 0).includes(GB), 'a que entrou morreu'); ok(noCampo(e, 0).includes(HG) && noCampo(e, 1).includes(SA), 'as antigas ficam');
});
prova('Force of Despair', 'não toca em permanentes que não são criatura: artefato (Sol Ring) e encantamento que entraram neste turno ficam', () => {
  const e = cena({ campo: [...terr(3, SW), ...terr(2, W)], mao: [[0, 'Sol Ring'], [0, FD], A] }); joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring')); joga(e, FD); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring fica'); ok(cemit(e).includes(FD));
});
prova('Force of Despair', 'no meu turno NÃO há custo alternativo: sem mana, com carta preta na mão, não conjuro', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, FD], [0, DB], A] }); ok(!podeConjurar(e, FD), 'meu turno: precisa pagar');
});
prova('Force of Despair', 'fora do meu turno posso exilar uma carta PRETA da mão em vez de pagar: Doom Blade exilado, sem gastar mana, e as criaturas que entraram neste turno morrem', () => {
  const e = cena({ campo: [...terr(2, W), [0, MT]], mao: [[0, GB], [0, FD], [0, DB], A] }); e.por(0, FO); e.por(0, FO); joga(e, GB); ok(noCampo(e, 0).includes(GB)); naVezDele(e); ok(podeConjurar(e, FD), 'na vez dele, sem BB, a alternativa aparece');
  const m = mao(e); joga(e, FD, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'custo' || p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id].n === DB) || o.v?.alt)) : -1);
  ok(exil(e).includes(DB), 'Doom Blade exilado como custo'); ok(!noMao(e).includes(DB) && !noMao(e).includes(FD), 'saíram da mão'); igual(mao(e), m - 2, 'duas cartas a menos'); ok(cemit(e).includes(FD) && !noCampo(e, 0).includes(GB), 'o Urso (entrou neste turno) morreu');
});
prova('Force of Despair', 'custo alternativo: a carta exilada precisa ser preta — só com carta não preta (Grizzly Bears) na mão não se conjura sem mana; e a própria Force não serve de custo', () => {
  const e = cena({ campo: [[0, HG]], mao: [[0, FD], [0, GB], A] }); naVezDele(e); ok(!podeConjurar(e, FD), 'só carta verde/incolor na mão: não');
  const f = cena({ campo: [[0, HG]], mao: [[0, FD], A] }); naVezDele(f); ok(!podeConjurar(f, FD), 'só a Force (e a âncora): não');
});
prova('Force of Despair', 'fora do meu turno também posso pagar o custo normal {1}{B}{B} (e a carta preta fica na mão)', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, W]], mao: [[0, FD], [0, DB], A] }); naVezDele(e); joga(e, FD, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !(o.v && o.v.alt)) : -1); ok(cemit(e).includes(FD)); ok(noMao(e).includes(DB), 'Doom Blade segue na mão'); igual(virados(e, SW) + virados(e, W), 3, 'paguei o custo normal');
});
prova('Force of Despair', 'na vez do oponente: a criatura que ELE conjurou neste turno morre quando respondo com a Force pelo custo alternativo (exilando Doom Blade), e a minha criatura antiga fica', () => {
  const e = cena({ campo: [[0, HG, { obj: { tEntrou: 1 } }]], mao: [[0, FD], [0, DB], A] }); e.por(1, GB, { zona: 'mao' }); e.por(1, FO); e.por(1, FO); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB);
  for (let g = 0; e.pilha.length && g < 10; g++) { if (e.perg.j === 0 && !e.pilha.length) break; respE(e, (o: any) => o.a === 'passar'); }
  ok(noCampo(e, 1).includes(GB), 'o Urso dele resolveu: ' + noCampo(e, 1)); e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.perg && e.perg.j === 0, 'tenho prioridade: ' + tipos(e));
  conj(e, FD); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'custo' || p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id].n === DB) || o.v?.alt)) : -1);
  ok(cemit(e, 1).includes(GB), 'o Urso dele morreu'); ok(noCampo(e, 0).includes(HG), 'meu Gigante (de antes) fica'); ok(exil(e).includes(DB), 'Doom Blade exilado');
});
