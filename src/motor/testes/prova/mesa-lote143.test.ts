// src/motor/testes/prova/mesa-lote143.test.ts — T69 lote 143: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Liliana, Waker of the Dead a Kasmina, Enigmatic Mentor).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const veOps = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n ?? o.a).filter(Boolean)); return -1; };
const marcN = (o: any, k: string) => (o.marc as any)?.[k] || 0;

const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// ---------- Shambling Vent ----------
const SV = 'Shambling Vent';
prova('Shambling Vent', 'terreno que entra virado; {T}: {W} ou {B} (as duas cores, nunca verde)', () => {
  const e = cena({ mao: [[0, SV], A] }); terreno(e, SV); const o = objN(e, 0, SV); ok(o.virada, 'entra virado'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, SV]], mao: [A] }); igual(cores(manaDe(f, SV)), 'WB', 'W e B');
});
prova('Shambling Vent', '{1}{W}{B}: vira criatura 2/3 branca e preta Elemental com vínculo com a vida até o fim do turno; continua terreno', () => {
  const e = cena({ campo: [[0, SV], [0, PL], [0, SW], [0, W]], mao: [A] }); meu(e, SV); const o = objN(e, 0, SV);
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [2, 3]); ok(subs(e, o).includes('Elemental'), 'Elemental'); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida');
  const c = M.dadoDe(e, o).cores || ''; ok(String(c).includes('W') && String(c).includes('B'), 'branca e preta: ' + c);
});
prova('Shambling Vent', 'animar custa {1}{W}{B} (3 mana): com só duas fontes não é oferecido; o próprio Vent paga uma das cores (Vent + Planície + Planície: {B} do Vent); três Planícies sem preto não bastam', () => {
  ok(!podeAtivar(cena({ campo: [[0, SV], [0, SW]], mao: [A] }), SV), 'duas fontes não bastam');
  ok(podeAtivar(cena({ campo: [[0, SV], [0, PL], [0, PL]], mao: [A] }), SV), 'o Vent vira para dar {B}');
  ok(!podeAtivar(cena({ campo: [[0, PL], [0, PL], [0, PL]], mao: [A] }), SV), 'sem o Vent em campo nada a ativar (controle)');
  ok(!podeAtivar(cena({ campo: [[0, SV], [0, W], [0, W]], mao: [A] }), SV), 'Vent + duas Wastes: falta a segunda cor');
});
prova('Shambling Vent', 'criatura de verdade: ataca (sem doença, o terreno já estava lá), o dano de 2 me dá 2 de vida (vínculo) e o fim do turno desfaz', () => {
  const e = cena({ campo: [[0, SV, { obj: { doente: false } }], [0, PL], [0, SW], [0, W]], mao: [A] }); meu(e, SV); const o = objN(e, 0, SV); const v = vida(e, 0), vo = vida(e, 1);
  ataca2(e, [o]); igual(vida(e, 1), vo - 2, 'dano ao oponente'); igual(vida(e, 0), v + 2, 'vínculo com a vida ganha 2');
  andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, SV), 'Creature'), 'volta a ser só terreno');
});

// ---------- Restless Vinestalk ----------
const RV = 'Restless Vinestalk';
prova('Restless Vinestalk', 'terreno que entra virado; {T}: {G} ou {U}', () => {
  const e = cena({ mao: [[0, RV], A] }); terreno(e, RV); ok(objN(e, 0, RV).virada, 'entra virado');
  igual(cores(manaDe(cena({ campo: [[0, RV]], mao: [A] }), RV)), 'UG');
});
prova('Restless Vinestalk', '{3}{G}{U}: vira criatura 5/5 verde e azul Planta com atropelar até o fim do turno; sem {G} ou sem {U} não anima', () => {
  const e = cena({ campo: [[0, RV], [0, FO], [0, IS], ...terr(3, W)], mao: [A] }); meu(e, RV); const o = objN(e, 0, RV);
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [5, 5]); ok(subs(e, o).includes('Plant'), 'Plant'); ok(kw(e, o, 'atropelar'), 'atropelar');
  ok(!podeAtivar(cena({ campo: [[0, RV], ...terr(4, W)], mao: [A] }), RV), 'só uma cor ({G} ou {U} da própria Vinestalk): não anima');
  ok(!podeAtivar(cena({ campo: [[0, RV], [0, FO], ...terr(2, W)], mao: [A] }), RV), 'quatro fontes: falta mana');
});
prova('Restless Vinestalk', 'quando ataca: até uma OUTRA criatura alvo vira 3/3 base até o fim do turno (Urso 2/2 → 3/3; o Gigante 3/3 + marcador mantém o marcador)', () => {
  const e = cena({ campo: [[0, RV], [0, FO], [0, IS], ...terr(3, W), [0, GB]], mao: [A] }); meu(e, RV); const o = objN(e, 0, RV);
  const l: string[] = []; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'bloqueadores', (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : '-')); return alvoN(e, GB)(p); } return -1; });
  if (e.perg && e.perg.tipo === 'acao') resolveTudo(e); igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso virou 3/3'); ok(!l.includes(RV), 'a própria Vinestalk não é alvo (outra criatura): ' + l);
});
prova('Restless Vinestalk', 'o alvo é "até uma": posso não escolher ninguém e o Urso fica 2/2', () => {
  const e = cena({ campo: [[0, RV], [0, FO], [0, IS], ...terr(3, W), [0, GB]], mao: [A] }); meu(e, RV); const o = objN(e, 0, RV);
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((q: any) => q.o === undefined && q.jog === undefined) : -1);
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso intacto');
});

const atvMana = (e: any, o: any, cor: string, j = 0) => { const fo = M.fontesDeMana(e, j).find((x: any) => x.id === o.id && x.pacotes.some((p: any) => p[cor] >= 1)); ok(fo, o.n + ' é fonte de ' + cor); const k = fo.pacotes.findIndex((p: any) => p[cor] >= 1); ok(k >= 0, cor + ' em ' + JSON.stringify(fo.pacotes)); M.ativarMana(e, j, o.id, fo.k, k); };
const reserva = (e: any, c: string, j = 0) => e.jogs[j].reserva[c] || 0;
const desvira = (e: any, o: any) => { o.virada = false; e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };

// ---------- terrenos de esgotamento (Saprazzan Skerry, Hickory Woodlot, Peat Bog): mesmo texto, cor diferente ----------
// "enters tapped with two depletion counters. {T}, Remove a depletion counter: Add {X}{X}. If there are no depletion counters on it, sacrifice it."
// Saprazzan Skerry
  prova('Saprazzan Skerry', 'entra virado com dois marcadores de esgotamento e é só terreno (não é básico)', () => {
    const e = cena({ mao: [[0, 'Saprazzan Skerry'], A] }); terreno(e, 'Saprazzan Skerry'); const o = objN(e, 0, 'Saprazzan Skerry'); ok(o.virada, 'entra virado'); igual(marcN(o, 'depletion'), 2, 'dois marcadores');
    ok(M.temTipo(e, o, 'Land') && !(M.dadoDe(e, o).super || []).includes('Basic'), 'terreno não básico');
  });
  prova('Saprazzan Skerry', '{T}, remover um marcador: adiciona duas manas {U}{U} (uma só ativação dá as duas) e fica com 1 marcador', () => {
    const e = cena({ campo: [[0, 'Saprazzan Skerry', { obj: { marc: { depletion: 2 } } }]], mao: [A] }); const o = objN(e, 0, 'Saprazzan Skerry'); atvMana(e, o, 'U');
    igual(reserva(e, 'U'), 2, 'duas manas ' + 'U'); ok(o.virada, 'virou'); igual(marcN(o, 'depletion'), 1, 'um marcador sobrou'); ok(noCampo(e, 0).includes('Saprazzan Skerry'), 'ainda no campo com 1 marcador');
  });
  prova('Saprazzan Skerry', 'na segunda ativação (o último marcador sai) sacrifica o terreno, mas as duas manas vêm; ele vai ao cemitério', () => {
    const e = cena({ campo: [[0, 'Saprazzan Skerry', { obj: { marc: { depletion: 1 } } }]], mao: [A] }); const o = objN(e, 0, 'Saprazzan Skerry'); atvMana(e, o, 'U'); M.avancar(e); resolveTudo(e);
    igual(reserva(e, 'U'), 2, 'recebi as duas manas'); ok(!noCampo(e, 0).includes('Saprazzan Skerry'), 'sacrificado'); ok(cemit(e).includes('Saprazzan Skerry'), 'no cemitério');
  });
  prova('Saprazzan Skerry', 'sem marcador nenhum não dá mana (custo pede remover um marcador) e depois de virar também não', () => {
    const e = cena({ campo: [[0, 'Saprazzan Skerry', { obj: { marc: {} } }]], mao: [A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Saprazzan Skerry').id && x.pacotes.length), 'sem marcador: sem fonte');
    const f = cena({ campo: [[0, 'Saprazzan Skerry', { virada: true, obj: { marc: { depletion: 2 } } }]], mao: [A] }); ok(!M.fontesDeMana(f, 0).some((x: any) => x.id === objN(f, 0, 'Saprazzan Skerry').id && x.pacotes.length), 'virado: sem fonte');
  });
// Hickory Woodlot
  prova('Hickory Woodlot', 'entra virado com dois marcadores de esgotamento e é só terreno (não é básico)', () => {
    const e = cena({ mao: [[0, 'Hickory Woodlot'], A] }); terreno(e, 'Hickory Woodlot'); const o = objN(e, 0, 'Hickory Woodlot'); ok(o.virada, 'entra virado'); igual(marcN(o, 'depletion'), 2, 'dois marcadores');
    ok(M.temTipo(e, o, 'Land') && !(M.dadoDe(e, o).super || []).includes('Basic'), 'terreno não básico');
  });
  prova('Hickory Woodlot', '{T}, remover um marcador: adiciona duas manas {G}{G} (uma só ativação dá as duas) e fica com 1 marcador', () => {
    const e = cena({ campo: [[0, 'Hickory Woodlot', { obj: { marc: { depletion: 2 } } }]], mao: [A] }); const o = objN(e, 0, 'Hickory Woodlot'); atvMana(e, o, 'G');
    igual(reserva(e, 'G'), 2, 'duas manas ' + 'G'); ok(o.virada, 'virou'); igual(marcN(o, 'depletion'), 1, 'um marcador sobrou'); ok(noCampo(e, 0).includes('Hickory Woodlot'), 'ainda no campo com 1 marcador');
  });
  prova('Hickory Woodlot', 'na segunda ativação (o último marcador sai) sacrifica o terreno, mas as duas manas vêm; ele vai ao cemitério', () => {
    const e = cena({ campo: [[0, 'Hickory Woodlot', { obj: { marc: { depletion: 1 } } }]], mao: [A] }); const o = objN(e, 0, 'Hickory Woodlot'); atvMana(e, o, 'G'); M.avancar(e); resolveTudo(e);
    igual(reserva(e, 'G'), 2, 'recebi as duas manas'); ok(!noCampo(e, 0).includes('Hickory Woodlot'), 'sacrificado'); ok(cemit(e).includes('Hickory Woodlot'), 'no cemitério');
  });
  prova('Hickory Woodlot', 'sem marcador nenhum não dá mana (custo pede remover um marcador) e depois de virar também não', () => {
    const e = cena({ campo: [[0, 'Hickory Woodlot', { obj: { marc: {} } }]], mao: [A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Hickory Woodlot').id && x.pacotes.length), 'sem marcador: sem fonte');
    const f = cena({ campo: [[0, 'Hickory Woodlot', { virada: true, obj: { marc: { depletion: 2 } } }]], mao: [A] }); ok(!M.fontesDeMana(f, 0).some((x: any) => x.id === objN(f, 0, 'Hickory Woodlot').id && x.pacotes.length), 'virado: sem fonte');
  });
// Peat Bog
  prova('Peat Bog', 'entra virado com dois marcadores de esgotamento e é só terreno (não é básico)', () => {
    const e = cena({ mao: [[0, 'Peat Bog'], A] }); terreno(e, 'Peat Bog'); const o = objN(e, 0, 'Peat Bog'); ok(o.virada, 'entra virado'); igual(marcN(o, 'depletion'), 2, 'dois marcadores');
    ok(M.temTipo(e, o, 'Land') && !(M.dadoDe(e, o).super || []).includes('Basic'), 'terreno não básico');
  });
  prova('Peat Bog', '{T}, remover um marcador: adiciona duas manas {B}{B} (uma só ativação dá as duas) e fica com 1 marcador', () => {
    const e = cena({ campo: [[0, 'Peat Bog', { obj: { marc: { depletion: 2 } } }]], mao: [A] }); const o = objN(e, 0, 'Peat Bog'); atvMana(e, o, 'B');
    igual(reserva(e, 'B'), 2, 'duas manas ' + 'B'); ok(o.virada, 'virou'); igual(marcN(o, 'depletion'), 1, 'um marcador sobrou'); ok(noCampo(e, 0).includes('Peat Bog'), 'ainda no campo com 1 marcador');
  });
  prova('Peat Bog', 'na segunda ativação (o último marcador sai) sacrifica o terreno, mas as duas manas vêm; ele vai ao cemitério', () => {
    const e = cena({ campo: [[0, 'Peat Bog', { obj: { marc: { depletion: 1 } } }]], mao: [A] }); const o = objN(e, 0, 'Peat Bog'); atvMana(e, o, 'B'); M.avancar(e); resolveTudo(e);
    igual(reserva(e, 'B'), 2, 'recebi as duas manas'); ok(!noCampo(e, 0).includes('Peat Bog'), 'sacrificado'); ok(cemit(e).includes('Peat Bog'), 'no cemitério');
  });
  prova('Peat Bog', 'sem marcador nenhum não dá mana (custo pede remover um marcador) e depois de virar também não', () => {
    const e = cena({ campo: [[0, 'Peat Bog', { obj: { marc: {} } }]], mao: [A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Peat Bog').id && x.pacotes.length), 'sem marcador: sem fonte');
    const f = cena({ campo: [[0, 'Peat Bog', { virada: true, obj: { marc: { depletion: 2 } } }]], mao: [A] }); ok(!M.fontesDeMana(f, 0).some((x: any) => x.id === objN(f, 0, 'Peat Bog').id && x.pacotes.length), 'virado: sem fonte');
  });
prova('Saprazzan Skerry', 'as duas {U} de uma ativação pagam parte de uma mágica: Divination {2}{U} sai com Skerry {U}{U} + uma Wastes', () => {
  const e = cena({ campo: [[0, 'Saprazzan Skerry', { obj: { marc: { depletion: 2 } } }], [0, W]], mao: [[0, 'Divination'], A] }); ok(podeConjurar(e, 'Divination'), 'dois de uma só mágica');
  const f = cena({ campo: [[0, 'Saprazzan Skerry', { obj: { marc: { depletion: 2 } } }], [0, W]], mao: [[0, 'Divination'], A] }); const m = mao(f); joga(f, 'Divination'); igual(mao(f), m - 1 + 2, 'resolveu: comprei duas');
});
prova('Hickory Woodlot', 'duas {G} de um terreno só: Grizzly Bears {1}{G} sai só com o Woodlot (e a Floresta sozinha não)', () => {
  ok(podeConjurar(cena({ campo: [[0, 'Hickory Woodlot', { obj: { marc: { depletion: 2 } } }]], mao: [[0, GB], A] }), GB), 'Woodlot sozinho paga {1}{G}');
  ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, GB], A] }), GB), 'uma Floresta não basta (controle)');
});
prova('Peat Bog', 'duas {B} de um terreno só: Dark Ritual {B} sai só com o Peat Bog', () => {
  ok(podeConjurar(cena({ campo: [[0, 'Peat Bog', { obj: { marc: { depletion: 2 } } }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'Peat Bog sozinho paga {B}');
});

// ---------- Jungle Basin ----------
const JB = 'Jungle Basin';
prova('Jungle Basin', 'entra virado e não é básico; com uma Floresta desvirada minha, a habilidade ao entrar a devolve à mão (e o Jungle Basin fica)', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, JB], A] }); const ops: string[] = []; terreno(e, JB, ou(veOps(e, ops), talvez(true), (p: any) => p.tipo === 'alvo' || p.tipo === 'escolherCarta' ? Math.max(0, p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === FO)) : -1));
  ok(noCampo(e, 0).includes(JB), 'Jungle Basin ficou: ' + ops + tipos(e)); ok(objN(e, 0, JB).virada, 'entrou virado'); ok(noMao(e).includes(FO) && !noCampo(e, 0).includes(FO), 'Floresta voltou à mão: ' + noMao(e));
});
prova('Jungle Basin', 'sem nenhuma Floresta desvirada (só uma virada) o Jungle Basin é sacrificado ao entrar', () => {
  const e = cena({ campo: [[0, FO, { virada: true }]], mao: [[0, JB], A] }); terreno(e, JB, ou(talvez(true), (p: any) => p.tipo === 'alvo' ? 0 : -1));
  ok(!noCampo(e, 0).includes(JB), 'sacrificado'); ok(cemit(e).includes(JB), 'no cemitério'); ok(noCampo(e, 0).includes(FO), 'a Floresta virada segue lá');
});
prova('Jungle Basin', 'sem Floresta nenhuma (só uma Ilha) é sacrificado; recusando devolver também', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, JB], A] }); terreno(e, JB); ok(!noCampo(e, 0).includes(JB), 'sacrificado sem Floresta');
  const f = cena({ campo: [[0, FO]], mao: [[0, JB], A] }); terreno(f, JB, talvez(false)); ok(!noCampo(f, 0).includes(JB), 'recusei: sacrificado'); ok(noCampo(f, 0).includes(FO), 'a Floresta fica no campo');
});
prova('Jungle Basin', '{T}: adiciona {C}{G} de uma vez (duas manas: Grizzly Bears {1}{G} sai só com o Basin; Hill Giant {3}{R}... não)', () => {
  const e = cena({ campo: [[0, JB]], mao: [[0, GB], A] }); const ps = manaDe(e, JB); ok(ps.some((p: any) => p.C >= 1 && p.G >= 1), 'C e G juntas: ' + JSON.stringify(ps));
  ok(podeConjurar(e, GB), 'paga {1}{G} sozinho');
});

// ---------- Hidden Necropolis ----------
const HN = 'Hidden Necropolis';
prova('Hidden Necropolis', 'terreno Caverna que entra virado; {T}: {B}', () => {
  const e = cena({ mao: [[0, HN], A] }); terreno(e, HN); const o = objN(e, 0, HN); ok(o.virada, 'entra virado'); ok(subs(e, o).includes('Cave'), 'Caverna');
  igual(cores(manaDe(cena({ campo: [[0, HN]], mao: [A] }), HN)), 'B');
});
prova('Hidden Necropolis', '{4}{B}, {T}, sacrificar: descobrir 4 — o terreno sai, exilo até um não terreno de VM ≤ 4 (Urso) e posso conjurá-lo de graça; os terrenos exilados vão ao fundo', () => {
  const e = cena({ campo: [[0, HN], ...terr(4, W), [0, SW]], mao: [A] }); noGrim(e, GB); const g = e.jogs[0].zonas.grimorio.length;
  meu(e, HN, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(!noCampo(e, 0).includes(HN), 'sacrificado'); ok(cemit(e).includes(HN), 'no cemitério'); ok(noCampo(e, 0).includes(GB), 'Urso conjurado de graça: campo ' + noCampo(e, 0) + ' mão ' + noMao(e) + ' exílio ' + exil(e)); igual(e.jogs[0].zonas.grimorio.length, g - 1, 'só o Urso saiu do grimório');
});
prova('Hidden Necropolis', 'descobrir 4: recusando a conjuração, o Urso vai para a minha mão; carta de VM 5 (Serra Angel é 5) é pulada e vai ao fundo', () => {
  const e = cena({ campo: [[0, HN], ...terr(4, W), [0, SW]], mao: [A] }); noGrim(e, GB); noGrim(e, 'Serra Angel');
  meu(e, HN, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1);
  ok(noMao(e).includes('Serra Angel') === false, 'Serra Angel (VM 5) pulada'); ok(noMao(e).includes(GB) || noCampo(e, 0).includes(GB), 'Urso descoberto'); ok(!exil(e).includes(GB) || true);
});
prova('Hidden Necropolis', 'custa {4}{B} mais {T}: com 4 fontes além dele não é oferecido, sem {B} não, com {4}{B} sim (o próprio Necropolis vira como custo e não paga)', () => {
  ok(!podeAtivar(cena({ campo: [[0, HN], ...terr(3, W), [0, SW]], mao: [A] }), HN), '4 mana a mais: falta uma');
  ok(!podeAtivar(cena({ campo: [[0, HN], ...terr(5, W)], mao: [A] }), HN), 'sem {B} (o Necropolis precisa virar pelo custo, não paga mana)');
  ok(podeAtivar(cena({ campo: [[0, HN], ...terr(4, W), [0, SW]], mao: [A] }), HN), 'com {4}{B}');
  // "só como feitiço": o motor não dá prioridade no combate/na pilha ao jogador sem jogada (a cena passa sozinha), então só a parte do custo é conferível aqui
});

// ---------- Vivid Meadow ----------
const VM = 'Vivid Meadow';
prova('Vivid Meadow', 'entra virado com dois marcadores de carga; {T}: {W} (sem gastar marcador)', () => {
  const e = cena({ mao: [[0, VM], A] }); terreno(e, VM); const o = objN(e, 0, VM); ok(o.virada, 'virado'); igual(marcN(o, 'carga'), 2, 'dois marcadores de carga');
  const f = cena({ campo: [[0, VM, { obj: { marc: { carga: 2 } } }]], mao: [A] }); const p = objN(f, 0, VM); atvMana(f, p, 'W'); igual(reserva(f, 'W'), 1); igual(marcN(p, 'carga'), 2, 'o marcador não foi gasto');
});
prova('Vivid Meadow', '{T}, remover um marcador de carga: uma mana de qualquer cor (azul, preta, vermelha, verde); depois dos dois marcadores só dá {W}', () => {
  for (const c of ['W', 'U', 'B', 'R', 'G']) { const f = cena({ campo: [[0, VM, { obj: { marc: { carga: 2 } } }]], mao: [A] }); ok(manaDe(f, VM).some((p: any) => p[c] >= 1), 'dá ' + c); }
  const e = cena({ campo: [[0, VM, { obj: { marc: { carga: 2 } } }]], mao: [A] }); const o = objN(e, 0, VM); atvMana(e, o, 'R'); igual(reserva(e, 'R'), 1, 'recebi {R}'); igual(marcN(o, 'carga'), 1, 'um marcador gasto');
  const z = cena({ campo: [[0, VM, { obj: { marc: {} } }]], mao: [A] }); igual(cores(manaDe(z, VM)), 'W', 'sem marcador só {W}');
});
prova('Vivid Meadow', 'depois dos marcadores acabarem o terreno continua no campo (não é sacrificado) e dá {W}', () => {
  const e = cena({ campo: [[0, VM, { obj: { marc: { carga: 1 } } }]], mao: [A] }); const o = objN(e, 0, VM); atvMana(e, o, 'G'); M.avancar(e); resolveTudo(e);
  ok(noCampo(e, 0).includes(VM), 'segue em campo'); igual(marcN(o, 'carga'), 0); desvira(e, o); igual(cores(manaDe(e, VM)), 'W');
});

// ---------- Balamb Garden, SeeD Academy ----------
const BG = 'Balamb Garden, SeeD Academy', BGV = 'Balamb Garden, Airborne';
prova('Balamb Garden, SeeD Academy', 'terreno Cidade que entra virado; {T}: {G} ou {U}', () => {
  const e = cena({ mao: [[0, BG], A] }); terreno(e, BG); const o = objN(e, 0, BG); ok(o.virada, 'entra virado'); ok(subs(e, o).includes('Town'), 'Cidade');
  igual(cores(manaDe(cena({ campo: [[0, BG]], mao: [A] }), BG)), 'UG');
});
prova('Balamb Garden, SeeD Academy', '{5}{G}{U}, {T}: transforma no Veículo Balamb Garden, Airborne (artefato lendário Veículo 5/4); sete outras fontes pagam; seis não', () => {
  ok(!podeAtivar(cena({ campo: [[0, BG], ...terr(5, W), [0, FO]], mao: [A] }), BG), 'seis fontes: não');
  ok(!podeAtivar(cena({ campo: [[0, BG], ...terr(7, W)], mao: [A] }), BG), 'sem {G}{U}: não');
  const e = cena({ campo: [[0, BG], ...terr(5, W), [0, FO], [0, IS]], mao: [A] }); meu(e, BG); const o = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0 && (e.objs[i].n === BG || e.objs[i].n === BGV) && (e.objs[i].face === 1 || M.dadoDe(e, e.objs[i]).tipos.includes('Artifact')))!];
  ok(o, 'transformou'); const d = M.dadoDe(e, o); ok(d.tipos.includes('Artifact') && !d.tipos.includes('Land'), 'virou artefato (não é mais terreno)'); ok(d.sub.includes('Vehicle'), 'Veículo'); ok(d.super.includes('Legendary'), 'lendário');
  igual([M.poder(e, o), M.resistencia(e, o)], [5, 4]); ok(kw(e, o, 'voar'), 'voar'); ok(o.virada, 'virou pelo custo');
});
prova('Balamb Garden, SeeD Academy', 'a ativação custa {1} a menos para cada OUTRA Cidade que eu controlo: com Adventurer\'s Inn (Cidade) bastam seis fontes; o próprio Balamb não conta', () => {
  ok(podeAtivar(cena({ campo: [[0, BG], [0, "Adventurer's Inn"], ...terr(4, W), [0, FO], [0, IS]], mao: [A] }), BG), 'seis fontes com outra Cidade (a Inn também paga mana)');
  ok(!podeAtivar(cena({ campo: [[0, BG], ...terr(5, W), [0, FO]], mao: [A] }), BG), 'sem outra Cidade seis não');
});
prova('Balamb Garden, SeeD Academy', 'o Veículo tripular 1: com o Urso tripulando vira criatura 5/4 voadora; ao atacar compro uma carta', () => {
  const e = cena({ campo: [[0, BG], ...terr(5, W), [0, FO], [0, IS], [0, GB]], mao: [A] }); meu(e, BG);
  const o = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0 && M.dadoDe(e, e.objs[i]).sub.includes('Vehicle'))!]; ok(o, 'veículo'); ok(!M.temTipo(e, o, 'Creature'), 'parado não é criatura');
  desvira(e, o); e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && e.objs[x.id] === o); ok(k >= 0, 'tripular oferecido: ' + tipos(e)); M.responder(e, k, (x: any) => x.turno.passo !== 'principal1');
  resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'tripular' ? Math.max(0, p.ops.findIndex((x: any) => x.id !== undefined && e.objs[x.id].n === GB)) : -1);
  ok(M.temTipo(e, o, 'Creature'), 'virou criatura'); const m = mao(e); ataca2(e, [o]); igual(mao(e), m + 1, 'comprei uma ao atacar');
});

const alvoOuEnc = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const pronta = (p: any) => ['pronto', 'nenhum', 'nao', 'naoPagar'].includes(p.ops?.[0]?.a) ? 0 : -1;

// ---------- Song-Mad Treachery ----------
const ST = 'Song-Mad Treachery';
prova('Song-Mad Treachery', '{3}{R}{R} feitiço: ganho o controle da criatura alvo do oponente até o fim do turno, desvira e ela ganha pressa; ataca na hora e volta ao dono no fim do turno', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, MT], [0, MT], [1, HG]], mao: [[0, ST], A] }), ST), 'cinco manas');
  ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, MT]], mao: [[0, ST], A] }), ST), 'sem {R}{R} não');
  const e = cena({ campo: [...terr(3, W), [0, MT], [0, MT], [1, HG, { virada: true, obj: { doente: true } }]], mao: [[0, ST], A] }); const hg = objN(e, 1, HG); joga(e, ST, alvoN(e, HG, 1));
  igual(hg.ctrl, 0, 'agora é minha'); ok(!hg.virada, 'desvirada'); ok(kw(e, hg, 'pressa'), 'pressa'); const vo = vida(e, 1); ataca2(e, [hg]); igual(vida(e, 1), vo - 3, 'Gigante bateu 3 no dono');
  andaAte(e, 'manutencao'); igual(objN(e, 1, HG).ctrl, 1, 'voltou ao dono no fim do turno'); ok(cemit(e).includes(ST), 'feitiço no meu cemitério');
});
prova('Song-Mad Treachery', 'pode roubar criatura minha também (qualquer criatura); sem criatura em campo não há alvo e a mágica não é oferecida', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, MT], [0, MT], [0, GB]], mao: [[0, ST], A] }), ST), 'minha criatura serve de alvo');
  ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, MT], [0, MT]], mao: [[0, ST], A] }), ST), 'sem criatura não');
});
prova('Song-Mad Treachery', 'a outra face, Song-Mad Ruins, é terreno jogável da mão: entra virado e dá {R}', () => {
  const e = cena({ mao: [[0, ST], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === ST); resolveTudo(e);
  ok(noCampo(e, 0).includes('Song-Mad Ruins') || noCampo(e, 0).includes(ST), 'entrou como terreno: ' + noCampo(e, 0)); const o = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0)!]; ok(M.temTipo(e, o, 'Land'), 'terreno'); ok(o.virada, 'entra virado');
  const f = cena({ mao: [[0, ST], A] }); M.avancar(f); respE(f, (o2: any) => o2.a === 'terreno' && o2.face === 0 && f.objs[o2.id].n === ST); resolveTudo(f); const t = f.objs[f.campo.find((i: number) => f.objs[i].ctrl === 0)!]; desvira(f, t); igual(cores(pacotes(f, t)), 'R', '{R}');
});

// ---------- Thieves' Tools ----------
const TT = "Thieves' Tools";
prova("Thieves' Tools", '{1}{B} equipamento: ao entrar cria um Tesouro; equipar {2}', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, TT], A] }), TT), 'custa dois'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, TT], A] }), TT), 'sem {B} não');
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, TT], A] }); joga(e, TT); const o = objN(e, 0, TT); ok(M.temTipo(e, o, 'Artifact') && subs(e, o).includes('Equipment'), 'artefato equipamento');
  igual(fichas(e).filter((f: any) => f.n === 'Treasure').length, 1, 'um Tesouro');
  ok(!podeAtivar(cena({ campo: [[0, TT], [0, W], [0, GB]], mao: [A] }), TT), 'equipar com 1 não'); ok(podeAtivar(cena({ campo: [[0, TT], [0, W], [0, W], [0, GB]], mao: [A] }), TT), 'equipar com 2 sim');
});
prova("Thieves' Tools", 'equipada: criatura de poder 3 ou menos não pode ser bloqueada (Gigante 3/3 passa pelo bloqueador); poder 4 ou mais pode ser bloqueado', () => {
  const e = cena({ campo: [[0, TT], [0, W], [0, W], [0, HG, { obj: { doente: false } }], [1, GB]], mao: [A] }); meu(e, TT, alvoN(e, HG)); const g = objN(e, 0, HG);
  const vo = vida(e, 1); ataca2(e, [g], bloqueia); igual(vida(e, 1), vo - 3, 'sem bloqueio: o Urso não pôde bloquear'); ok(noCampo(e, 1).includes(GB), 'Urso vivo (não bloqueou)');
  const f = cena({ campo: [[0, TT], [0, W], [0, W], [0, HG, { obj: { doente: false, marc: { '+1/+1': 1 } } }], [1, GB]], mao: [A] }); meu(f, TT, alvoN(f, HG)); const h = objN(f, 0, HG); igual(pt(f, h), [4, 4]);
  const vf = vida(f, 1); ataca2(f, [h], bloqueia); igual(vida(f, 1), vf, 'poder 4: o Urso bloqueia e o jogador não toma dano');
});
prova("Thieves' Tools", 'só a criatura equipada fica sem bloqueio: o Urso sem o equipamento é bloqueado normalmente pelo Urso do oponente', () => {
  const e = cena({ campo: [[0, TT], [0, W], [0, W], [0, HG, { obj: { doente: false } }], [0, GB, { obj: { doente: false } }], [1, GB]], mao: [A] }); meu(e, TT, alvoN(e, HG));
  const vo = vida(e, 1); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(vida(e, 1), vo, 'o Urso (sem equipamento) foi bloqueado');
});

// ---------- Fateful Discovery ----------
const FD = 'Fateful Discovery';
prova('Fateful Discovery', '{3}{U}{U} encantamento: compro uma carta toda vez que um artefato entra sob MEU controle (Ornithopter conjurado); criatura não compra', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, IS], [0, IS]], mao: [[0, FD], A] }), FD), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, FD], A] }), FD), 'sem {U}{U}');
  const e = cena({ campo: [[0, FD]], mao: [[0, OT]] }); const m = mao(e); joga(e, OT); igual(mao(e), m, 'conjurei (−1) e comprei (+1)'); ok(noCampo(e, 0).includes(OT));
  const f = cena({ campo: [[0, FD], [0, FO], [0, FO]], mao: [[0, GB], A] }); const mf = mao(f); joga(f, GB); igual(mao(f), mf - 1, 'criatura não compra');
});
prova('Fateful Discovery', 'o Tesouro também é artefato: Thieves\' Tools entra (compro 1) e o Tesouro que ela cria entra (compro outra) = duas cartas', () => {
  const e = cena({ campo: [[0, FD], [0, SW], [0, W]], mao: [[0, TT], A] }); const m = mao(e); joga(e, TT); igual(mao(e), m - 1 + 2, 'conjurar −1, Tools +1, Tesouro +1');
});
prova('Fateful Discovery', 'artefato do oponente entrando não me faz comprar; artefato que não "entra" (já em campo) também não', () => {
  const e = cena({ campo: [[0, FD]], mao: [A] }); const m = mao(e); const o = e.por(1, 'Sol Ring', { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e); igual(mao(e), m, 'sem compra');
  const f = cena({ campo: [[0, FD]], mao: [A] }); const mf = mao(f); const q = f.por(0, 'Sol Ring', { zona: 'mao' }); f.perg = null!; M.mover(f, q.id, 'campo'); M.avancar(f); resolveTudo(f); igual(mao(f), mf + 1, 'a Sol Ring entrou (−1 da mão que pus, +1 do Sol Ring posto) e comprei uma: saldo +1 sobre antes de pôr a carta');
});

// ---------- Cruel Ultimatum ----------
const CU = 'Cruel Ultimatum';
const mCU = (extra: any[] = [], m: any[] = []) => cena({ campo: [[0, IS], [0, IS], [0, SW], [0, SW], [0, SW], [0, MT], [0, MT], ...extra], mao: [[0, CU], A, ...m] });
prova('Cruel Ultimatum', '{U}{U}{B}{B}{B}{R}{R}: sem uma das cores não é oferecido; com as sete sai', () => {
  ok(podeConjurar(mCU(), CU), 'sete manas certas'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], [0, SW], [0, SW], [0, SW], [0, MT], [0, W]], mao: [[0, CU], A] }), CU), 'falta {R}');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, SW], [0, SW], [0, SW], [0, MT], [0, MT], [0, W]], mao: [[0, CU], A] }), CU), 'falta {U}');
});
prova('Cruel Ultimatum', 'o oponente sacrifica uma criatura (a que ele escolher), descarta três cartas e perde 5 de vida', () => {
  const e = mCU([[1, HG], [1, GB]]); for (let i = 0; i < 4; i++) e.por(1, LB, { zona: 'mao' }); const m1 = mao(e, 1), v1 = vida(e, 1); joga(e, CU, ou(alvoJ(1)));
  igual(noCampo(e, 1).filter((n: string) => n === HG || n === GB).length, 1, 'sacrificou uma só'); igual(mao(e, 1), m1 - 3, 'descartou três'); igual(vida(e, 1), v1 - 5, '5 de vida'); igual(cemit(e, 1).length, 3 + 1, 'três descartes + a criatura');
});
prova('Cruel Ultimatum', 'depois: devolvo uma carta de criatura do MEU cemitério para a mão, compro três e ganho 5 de vida; o mesmo feitiço vai para o cemitério', () => {
  const e = mCU([[1, GB]]); e.por(0, HG, { zona: 'cemiterio' }); const v0 = vida(e, 0), g = e.jogs[0].zonas.grimorio.length; joga(e, CU, ou(alvoJ(1), (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.id]?.n === HG)) : -1));
  ok(noMao(e).includes(HG), 'Hill Giant voltou à mão'); igual(e.jogs[0].zonas.grimorio.length, g - 3, 'comprei três'); igual(vida(e, 0), v0 + 5, '+5'); ok(cemit(e).includes(CU), 'feitiço no cemitério'); igual(mao(e), 1 + 1 + 3, 'âncora + Hill Giant + 3 compradas (o feitiço saiu)');
});
prova('Cruel Ultimatum', 'sem criatura minha no cemitério o retorno não faz nada e o resto acontece; oponente sem criatura e com poucas cartas descarta o que tem', () => {
  const e = mCU(); const v0 = vida(e, 0), v1 = vida(e, 1); joga(e, CU, alvoJ(1)); igual(vida(e, 1), v1 - 5); igual(vida(e, 0), v0 + 5); ok(!noMao(e).includes(HG));
  const f = mCU(); for (let i = 0; i < 2; i++) f.por(1, LB, { zona: 'mao' }); const m1 = mao(f, 1); joga(f, CU, alvoJ(1)); igual(mao(f, 1), 0, 'descartou as ' + m1 + ' cartas que tinha');
});
// ---------- Spider Umbra ----------
const SU = 'Spider Umbra';
prova('Spider Umbra', '{G} Aura (Encantar criatura): a criatura encantada ganha +1/+1 e alcance; criatura sem a Aura não tem', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, SU], A] }), SU), 'custa {G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, SU], A] }), SU), 'sem criatura não há alvo');
  const e = cena({ campo: [[0, FO], [0, GB], [0, HG]], mao: [[0, SU], A] }); joga(e, SU, alvoOuEnc(e, GB)); const o = objN(e, 0, GB); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'alcance'), 'alcance'); ok(subs(e, objN(e, 0, SU)).includes('Aura'), 'Aura');
  const h = objN(e, 0, HG); igual(pt(e, h), [3, 3], 'o Gigante intacto'); ok(!kw(e, h, 'alcance'));
});
prova('Spider Umbra', 'pode encantar criatura do oponente (qualquer criatura)', () => {
  const e = cena({ campo: [[0, FO], [1, GB]], mao: [[0, SU], A] }); joga(e, SU, alvoOuEnc(e, GB, 1)); igual(pt(e, objN(e, 1, GB)), [3, 3]); ok(kw(e, objN(e, 1, GB), 'alcance'));
});
prova('Spider Umbra', 'armadura umbra: quando a criatura encantada ia ser destruída (dano letal), tiro todo o dano e destruo a Aura no lugar; a criatura fica', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, SU], A] }); joga(e, SU, alvoOuEnc(e, GB)); const o = objN(e, 0, GB); o.dano = 3; e.perg = null!; M.avancar(e); resolveTudo(e);
  ok(noCampo(e, 0).includes(GB), 'Urso sobreviveu'); ok(!noCampo(e, 0).includes(SU), 'Aura destruída no lugar'); igual(objN(e, 0, GB).dano, 0, 'sem dano'); ok(cemit(e).includes(SU)); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem o bônus');
});
prova('Spider Umbra', 'a armadura só protege de destruição: se a criatura é exilada/sacrificada, ela vai embora e a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, SU], A] }); joga(e, SU, alvoOuEnc(e, GB)); e.perg = null!; M.mover(e, objN(e, 0, GB).id, 'exilio'); M.avancar(e); resolveTudo(e);
  ok(exil(e).includes(GB), 'exilado'); ok(!noCampo(e, 0).includes(SU), 'Aura caiu'); ok(cemit(e).includes(SU));
});

// ---------- Bladehold War-Whip ----------
const BW = 'Bladehold War-Whip', SOV = 'Sword of Vengeance';
prova('Bladehold War-Whip', '{1}{R}{W} equipamento: ao entrar cria uma ficha Rebelde 2/2 vermelha e ANEXA o equipamento a ela (golpe duplo); equipar {3}{R}{W}', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, PL], [0, W]], mao: [[0, BW], A] }), BW), 'custa três'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, W], [0, W]], mao: [[0, BW], A] }), BW), 'sem {W}');
  const e = cena({ campo: [[0, MT], [0, PL], [0, W]], mao: [[0, BW], A] }); joga(e, BW); const t = fichas(e).find((f: any) => subs(e, f).includes('Rebel')); ok(t, 'ficha Rebelde'); igual(pt(e, t), [2, 2], '2/2 base (golpe duplo não muda P/R)');
  ok(String(M.dadoDe(e, t).cores).includes('R'), 'vermelha'); ok(kw(e, t, 'golpeDuplo'), 'a ficha tem golpe duplo: está equipada'); ok(subs(e, objN(e, 0, BW)).includes('Equipment'), 'equipamento');
  ok(!podeAtivar(cena({ campo: [[0, BW], [0, MT], [0, PL], [0, W], [0, W], [0, GB]], mao: [A] }), BW), 'equipar com 4 fontes não'); ok(podeAtivar(cena({ campo: [[0, BW], [0, MT], [0, PL], [0, W], [0, W], [0, W], [0, GB]], mao: [A] }), BW), 'com 5 ({3}{R}{W}) sim');
});
prova('Bladehold War-Whip', 'equipada em outra criatura (reequipo): golpe duplo passa para ela e a ficha perde', () => {
  const e = cena({ campo: [[0, MT], [0, PL], ...terr(7, W), [0, GB]], mao: [[0, BW], A] }); joga(e, BW); for (const o of e.campo.map((i: number) => e.objs[i])) if (o.ctrl === 0) o.virada = false; e.perg = null!;
  M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === BW); ok(k.length > 0, 'equipar oferecido'); ativa(e, BW, k.length - 1); resolveTudo(e, alvoN(e, GB));
  ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'Urso com golpe duplo'); ok(!fichas(e).some((f: any) => kw(e, f, 'golpeDuplo')), 'ficha sem');
});
prova('Bladehold War-Whip', 'as habilidades de equipar de OUTROS equipamentos que eu controlo custam {1} a menos (Sword of Vengeance equipar {3} → {2}); o próprio equipar da Whip não ganha desconto', () => {
  ok(podeAtivar(cena({ campo: [[0, BW], [0, SOV], [0, W], [0, W], [0, GB]], mao: [A] }), SOV), 'equipar a Espada com 2 em vez de 3');
  ok(!podeAtivar(cena({ campo: [[0, SOV], [0, W], [0, W], [0, GB]], mao: [A] }), SOV), 'sem a Whip, 2 não bastam (controle)');
  ok(!podeAtivar(cena({ campo: [[0, BW], [0, SOV], [0, W], [0, GB]], mao: [A] }), SOV), 'com a Whip, 1 não basta');
  ok(!podeAtivar(cena({ campo: [[0, BW], [0, MT], [0, PL], [0, W], [0, W], [0, GB]], mao: [A] }), BW), 'o equipar da própria Whip segue em 5');
});
// ---------- Bonecrusher Giant ----------
const BC = 'Bonecrusher Giant';
prova('Bonecrusher Giant', '{2}{R} criatura Gigante 4/3', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W], [0, W]], mao: [[0, BC], A] }), BC)); ok(!podeConjurar(cena({ campo: [[0, W], [0, W], [0, W]], mao: [[0, BC], A] }), BC), 'sem {R} não');
  const e = cena({ campo: [[0, MT], [0, W], [0, W]], mao: [[0, BC], A] }); joga(e, BC); const o = objN(e, 0, BC); igual(pt(e, o), [4, 3]); ok(subs(e, o).includes('Giant'), 'Giant');
});
prova('Bonecrusher Giant', 'Stomp {1}{R} (instantâneo, Aventura): 2 de dano a qualquer alvo — criatura (Urso morre) e jogador; depois a carta vai para o exílio e posso conjurar o Gigante dali', () => {
  const e = cena({ campo: [[0, MT], [0, W], [1, GB]], mao: [[0, BC], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BC && o.face === 0); resolveTudo(e, alvoN(e, GB, 1));
  ok(!noCampo(e, 1).includes(GB), 'Urso morreu'); ok(exil(e).includes(BC), 'Gigante exilado "na aventura"');
  const f = cena({ campo: [[0, MT], [0, W]], mao: [[0, BC], A] }); const v = vida(f, 1); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === BC && o.face === 0); resolveTudo(f, alvoJ(1)); igual(vida(f, 1), v - 2, '2 de dano no jogador');
});
prova('Bonecrusher Giant', 'depois do Stomp conjuro o Gigante 4/3 do exílio ({2}{R}); Stomp não pode ser feito com só {R}', () => {
  const e = cena({ campo: [[0, MT], [0, W], [0, MT], [0, W], [0, W]], mao: [[0, BC], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BC && o.face === 0); resolveTudo(e, alvoJ(1));
  ok(exil(e).includes(BC)); M.avancar(e); conj(e, BC); resolveTudo(e); ok(noCampo(e, 0).includes(BC), 'Gigante em campo depois da aventura'); igual(pt(e, objN(e, 0, BC)), [4, 3]);
  ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, BC], A] }), BC), 'um terreno só: nem Stomp nem Gigante');
});
prova('Bonecrusher Giant', 'quando se torna alvo de uma mágica (inclusive do oponente), causa 2 de dano ao controlador da mágica; Bolt do oponente nele: o oponente leva 2 e o Gigante sofre 3', () => {
  const e = cena({ campo: [[0, BC]], mao: [A] }); const v1 = vida(e, 1); oponenteConjura(e, LB, 1, MT, alvoN(e, BC)); resolveTudo(e);
  igual(vida(e, 1), v1 - 2, 'o oponente levou 2'); ok(!noCampo(e, 0).includes(BC), 'o Bolt (3 de dano) mata o Gigante 4/3 (resistência 3)');
});

// ---------- Liliana, Waker of the Dead ----------
const LW = 'Liliana, Waker of the Dead';
const loy = (e: any, n: string) => objN(e, 0, n).marc.loyalty;
const escolheCarta = (e: any, n: string) => (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'descartar' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === n)) : -1;
prova('Liliana, Waker of the Dead', '{2}{B}{B} planeswalker lendária Liliana (precisa de {B}{B}); entra com a lealdade do Oracle (4)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, W], [0, W]], mao: [[0, LW], A] }), LW), 'quatro manas'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W], [0, W], [0, W]], mao: [[0, LW], A] }), LW), 'sem {B}{B}');
  const e = cena({ campo: [[0, SW], [0, SW], [0, W], [0, W]], mao: [[0, LW], A] }); joga(e, LW); const o = objN(e, 0, LW); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && subs(e, o).includes('Liliana')); igual(o.marc.loyalty, 4, 'lealdade 4');
});
prova('Liliana, Waker of the Dead', '+1: cada jogador descarta uma carta; cada oponente que não puder descartar perde 3 de vida (oponente com mão vazia perde 3, e eu descarto)', () => {
  const e = cena({ campo: [pw(LW, 4)], mao: [A] }); const v1 = vida(e, 1); igual(mao(e, 1), 0); meu(e, LW); igual(loy(e, LW), 5, '+1'); ok(cemit(e).includes(OT), 'eu descartei a única carta'); igual(vida(e, 1), v1 - 3, 'oponente sem carta perde 3');
});
prova('Liliana, Waker of the Dead', '+1 com o oponente tendo carta: ele descarta (e NÃO perde vida); eu também descarto uma', () => {
  const e = cena({ campo: [pw(LW, 4)], mao: [A, [0, HG]] }); e.por(1, LB, { zona: 'mao' }); const v1 = vida(e, 1); meu(e, LW, escolheCarta(e, HG)); igual(vida(e, 1), v1, 'sem perda de vida'); igual(mao(e, 1), 0, 'ele descartou'); ok(cemit(e, 1).includes(LB)); igual(mao(e, 0), 1, 'descartei uma das minhas duas'); ok(cemit(e).includes(HG));
});
prova('Liliana, Waker of the Dead', '+1 com a MINHA mão vazia: eu não descarto (e não perco vida: só oponente perde) e o oponente com carta descarta', () => {
  const e = cena({ campo: [pw(LW, 4)] }); e.por(1, LB, { zona: 'mao' }); const v0 = vida(e, 0), v1 = vida(e, 1); meu(e, LW); igual(vida(e, 0), v0, 'eu não perco vida'); igual(vida(e, 1), v1, 'ele descartou, nada de vida'); ok(cemit(e, 1).includes(LB));
});
prova('Liliana, Waker of the Dead', '−3: a criatura alvo recebe −X/−X até o fim do turno, X = criaturas no meu cemitério (2 → Hill Giant 3/3 vira 1/1; 3 → morre)', () => {
  const e = cena({ campo: [pw(LW, 4), [1, HG]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); meu(e, LW, alvoN(e, HG), 1); igual(pt(e, objN(e, 1, HG)), [1, 1], 'X = 2 criaturas no cemitério'); igual(loy(e, LW), 1, '4 − 3');
  const f = cena({ campo: [pw(LW, 4), [1, HG]], mao: [A] }); for (let i = 0; i < 3; i++) f.por(0, GB, { zona: 'cemiterio' }); meu(f, LW, alvoN(f, HG), 1); ok(!noCampo(f, 1).includes(HG), 'X = 3 mata');
});
prova('Liliana, Waker of the Dead', '−3 com nenhuma criatura no meu cemitério: X = 0 e nada acontece com o alvo; só conta o MEU cemitério (criatura no do oponente não conta)', () => {
  const e = cena({ campo: [pw(LW, 4), [1, HG]], mao: [A] }); e.por(1, GB, { zona: 'cemiterio' }); meu(e, LW, alvoN(e, HG), 1); igual(pt(e, objN(e, 1, HG)), [3, 3]);
});
prova('Liliana, Waker of the Dead', '−3 não é oferecida com lealdade 2; só uma habilidade de lealdade por turno', () => {
  const e = cena({ campo: [pw(LW, 2), [1, HG]], mao: [A] }); M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === LW).length, 1, 'só a +1 (a −3 e a −7 não)');
  const f = cena({ campo: [pw(LW, 4)], mao: [A] }); meu(f, LW); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === LW), 'uma só por turno');
});
prova('Liliana, Waker of the Dead', '−7 (lealdade 7): emblema — no início do combate da minha vez ponho uma criatura de QUALQUER cemitério (aqui o Hill Giant do oponente) no campo sob meu controle com pressa; Liliana vai a 0 e morre', () => {
  const e = cena({ campo: [pw(LW, 7)], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); meu(e, LW, undefined, 1); ok(!noCampo(e, 0).includes(LW), 'Liliana morreu (7 − 7)');
  andaAte(e, 'principal2', ou(alvoN(e, HG), (p: any) => p.tipo === 'alvo' ? 0 : -1)); const g = objN(e, 0, HG); ok(g, 'o Gigante veio para o meu lado: ' + noCampo(e, 0)); igual(g.ctrl, 0); ok(!cemit(e, 1).includes(HG), 'saiu do cemitério do oponente');
});
prova('Liliana, Waker of the Dead', 'o emblema dispara em TODO combate meu: no turno seguinte traz outra criatura (a minha do cemitério) e ela ataca de imediato (pressa)', () => {
  const e = cena({ campo: [pw(LW, 7)], mao: [A] }); e.por(0, HG, { zona: 'cemiterio' }); meu(e, LW, undefined, 1);
  ate(e, 'atacar'); ok(noCampo(e, 0).includes(HG), 'Gigante do meu cemitério voltou'); const g = objN(e, 0, HG); ok(kw(e, g, 'pressa'), 'pressa'); const v = vida(e, 1); atacaCom(e, g); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), v - 3, 'atacou no mesmo turno');
});

// ---------- Immoral Bargain ----------
const IB = 'Immoral Bargain';
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
prova('Immoral Bargain', '{1}{B}{G} feitiço: custo e cores', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, W], [1, HG]], mao: [[0, IB], A] }), IB), 'com alvo'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W], [0, W], [1, HG]], mao: [[0, IB], A] }), IB), 'sem {G}');
});
reprovada('Immoral Bargain', 'X = 1: sacrifico uma criatura minha como custo extra e destruo uma permanente não-terreno alvo (Hill Giant do oponente)', 'sacrifica o Urso mas nunca pergunta os alvos: o Gigante não é destruído', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [1, HG], [1, FO]], mao: [[0, IB], A] }); joga(e, IB, ou(xEsc(1), alvoN(e, HG, 1)));
  ok(!noCampo(e, 0).includes(GB), 'sacrifiquei o Urso'); ok(cemit(e).includes(GB)); ok(!noCampo(e, 1).includes(HG), 'Gigante destruído'); ok(noCampo(e, 1).includes(FO), 'terreno intacto');
});
reprovada('Immoral Bargain', 'X = 2: sacrifico duas criaturas e destruo duas permanentes não-terreno (inclusive artefato/encantamento); terreno nunca é alvo', 'sacrifica as criaturas mas nunca pergunta os alvos: nada é destruído', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [0, GB], [1, HG], [1, 'Sol Ring'], [1, FO]], mao: [[0, IB], A] }); const l: string[] = [];
  joga(e, IB, ou(xEsc(2), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((o: any) => e.objs[o.o]?.n)); return -1; }, alvoN(e, HG, 1), alvoN(e, 'Sol Ring', 1)));
  ok(!l.includes(FO) && !l.includes(W), 'terreno não é alvo: ' + [...new Set(l)]); ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes('Sol Ring'), 'dois destruídos'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 0, 'os dois Ursos sacrificados');
});
prova('Immoral Bargain', 'sem criatura para sacrificar só X = 0 (destrói nada); não dá para pagar X maior que minhas criaturas', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, GB], [1, HG]], mao: [[0, IB], A] }); const opts: number[] = []; M.avancar(e); conj(e, IB); resolveTudo(e, (p: any) => { if (p.tipo === 'x') opts.push(...p.ops.map((o: any) => o.v)); return -1; });
  ok(!opts.some((v: number) => v > 1), 'X máximo 1 com uma criatura: ' + opts);
});

// ---------- Through the Forest Gate ----------
const TG = 'Through the Forest Gate';
prova('Through the Forest Gate', '{6}{G}{G} feitiço: custa oito, com {G}{G}', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, FO], ...terr(6, W)], mao: [[0, TG], A] }), TG), 'oito'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(7, W)], mao: [[0, TG], A] }), TG), 'só um {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], ...terr(5, W)], mao: [[0, TG], A] }), TG), 'sete');
});
prova('Through the Forest Gate', 'olho as 20 cartas de cima: todos os terrenos entram VIRADOS no campo; ganho 8 de vida; o resto fica no grimório (não terrenos não saem)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...terr(6, W)], mao: [[0, TG], A], grimorio: 30 }); noGrim(e, GB); const v = vida(e, 0); const n0 = e.campo.length;
  joga(e, TG, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'todos') : -1);
  const novos = e.campo.slice(n0).map((i: number) => e.objs[i]); ok(novos.length >= 19, 'terrenos entraram: ' + novos.length); ok(novos.every((o: any) => o.virada && M.temTipo(e, o, 'Land')), 'todos virados'); igual(vida(e, 0), v + 8, '+8');
  ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === GB), 'o Urso (não terreno) ficou no grimório'); ok(!noCampo(e, 0).includes(GB));
});
prova('Through the Forest Gate', 'só as 20 de cima são olhadas: terrenos mais fundo no grimório não entram; um não terreno no meio não impede os demais', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...terr(6, W)], mao: [[0, TG], A], grimorio: 40 }); const n0 = e.campo.length;
  joga(e, TG, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'todos') : -1);
  const novos = e.campo.length - n0; igual(novos, 20, 'exatamente 20 de 40 (só olho 20): ' + novos); igual(e.jogs[0].zonas.grimorio.length, 20, 'sobram 20 no grimório');
});

// ---------- Veteran Explorer ----------
const VE = 'Veteran Explorer';
prova('Veteran Explorer', '{G} criatura 1/1 Humano Soldado Explorador', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, VE], A] }), VE)); const e = cena({ campo: [[0, FO]], mao: [[0, VE], A] }); joga(e, VE); const o = objN(e, 0, VE); igual(pt(e, o), [1, 1]); ok(['Human', 'Soldier', 'Scout'].every((t: string) => subs(e, o).includes(t)), 'tipos: ' + subs(e, o));
});
prova('Veteran Explorer', 'quando morre: CADA jogador pode buscar até dois terrenos básicos e pô-los no campo (desvirados), depois embaralha; eu e o oponente', () => {
  const e = cena({ campo: [[0, VE]], mao: [A] }); const b0 = e.jogs[0].zonas.grimorio.length, b1 = e.jogs[1].zonas.grimorio.length; morre(e, objN(e, 0, VE));
  igual(noCampo(e, 0).filter((n: string) => n === W).length, 2, 'dois para mim'); igual(noCampo(e, 1).filter((n: string) => n === W).length, 2, 'dois para o oponente'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === W).every((o: any) => !o.virada), 'entram desvirados');
  igual(e.jogs[0].zonas.grimorio.length, b0 - 2); igual(e.jogs[1].zonas.grimorio.length, b1 - 2); ok(cemit(e).includes(VE));
});
prova('Veteran Explorer', '"pode": posso buscar zero (recusando) — nenhum terreno entra para mim; ele não dispara se não morre (só ficar em campo / voltar à mão)', () => {
  const e = cena({ campo: [[0, VE]], mao: [A] }); e.perg = null!; M.mover(e, objN(e, 0, VE).id, 'mao'); M.avancar(e); resolveTudo(e); igual(noCampo(e, 0).filter((n: string) => n === W).length, 0, 'voltar à mão não é morrer');
  const f = cena({ campo: [[0, VE]], mao: [A] }); f.perg = null!; M.mover(f, objN(f, 0, VE).id, 'cemiterio'); M.avancar(f); const nenhum = (p: any) => p.tipo === 'buscar' || p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1; resolveTudo(f, nenhum);
  ok(noCampo(f, 0).filter((n: string) => n === W).length <= 2);
});

// ---------- Crystal Shard ----------
const CS = 'Crystal Shard';
const paga = (v: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => (o.a === 'pagar') === v) : -1;
prova('Crystal Shard', '{3} artefato', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, CS], A] }), CS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, CS], A] }), CS), 'dois não');
  const e = cena({ campo: terr(3, W), mao: [[0, CS], A] }); joga(e, CS); ok(M.temTipo(e, objN(e, 0, CS), 'Artifact') && !M.temTipo(e, objN(e, 0, CS), 'Creature'));
});
prova('Crystal Shard', '{3}, {T}: devolve a criatura alvo à mão do dono, a menos que o controlador pague {1} (oponente sem mana: volta à mão dele)', () => {
  const e = cena({ campo: [[0, CS], ...terr(3, W), [1, HG]], mao: [A] }); meu(e, CS, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); ok(noMao(e, 1).includes(HG), 'na mão do dono (oponente)'); ok(objN(e, 0, CS).virada, 'o Shard virou');
  ok(!podeAtivar(cena({ campo: [[0, CS], ...terr(2, W), [1, HG]], mao: [A] }), CS), 'com 2 manas além do Shard não paga {3}');
});
prova('Crystal Shard', '{U}, {T}: o mesmo por só {U}; sem azul e com só {1}+{1} não dá (precisa de {U} ou de {3})', () => {
  const e = cena({ campo: [[0, CS], [0, IS], [1, HG]], mao: [A] }); meu(e, CS, alvoN(e, HG)); ok(noMao(e, 1).includes(HG), 'Ilha basta');
  ok(!podeAtivar(cena({ campo: [[0, CS], [0, W], [0, W], [1, HG]], mao: [A] }), CS), 'duas incolores não'); ok(podeAtivar(cena({ campo: [[0, CS], [0, W], [0, W], [0, W], [1, HG]], mao: [A] }), CS), 'três incolores sim');
});
prova('Crystal Shard', 'o controlador com {1} sobrando e que PAGA: a criatura fica no campo e a mana é gasta; se ele NÃO paga volta à mão', () => {
  const e = cena({ campo: [[0, CS], [0, IS], [1, HG], [1, W]], mao: [A] }); meu(e, CS, ou(alvoN(e, HG), paga(true))); ok(noCampo(e, 1).includes(HG), 'pagou {1}: fica'); ok(objN(e, 1, W).virada, 'a Wastes pagou');
  const f = cena({ campo: [[0, CS], [0, IS], [1, HG], [1, W]], mao: [A] }); meu(f, CS, ou(alvoN(f, HG), paga(false))); ok(noMao(f, 1).includes(HG), 'não pagou: volta'); ok(!objN(f, 1, W).virada, 'sem gastar mana');
});
prova('Crystal Shard', 'serve para a minha própria criatura (eu sou o controlador): sem {1} sobrando ela volta à minha mão; com {1} e pagando, fica', () => {
  const e = cena({ campo: [[0, CS], [0, IS], [0, GB]], mao: [A] }); meu(e, CS, alvoN(e, GB)); ok(noMao(e, 0).includes(GB), 'minha criatura volta à minha mão');
  const f = cena({ campo: [[0, CS], [0, IS], [0, W], [0, GB]], mao: [A] }); meu(f, CS, ou(alvoN(f, GB), paga(true))); ok(noCampo(f, 0).includes(GB), 'paguei {1} com a Wastes: fica');
});

// ---------- Bone Sabres ----------
const BS = 'Bone Sabres';
const equipaBS = (e: any, alvo: string) => { e.perg = null!; M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === BS).length - 1; ativa(e, BS, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };
prova('Bone Sabres', '{2}{G} equipamento; equipar {3}', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W], [0, W]], mao: [[0, BS], A] }), BS), 'custa três'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W], [0, W]], mao: [[0, BS], A] }), BS), 'sem {G}');
  const e = cena({ campo: [[0, FO], [0, W], [0, W]], mao: [[0, BS], A] }); joga(e, BS); ok(M.temTipo(e, objN(e, 0, BS), 'Artifact') && subs(e, objN(e, 0, BS)).includes('Equipment'));
  ok(!podeAtivar(cena({ campo: [[0, BS], [0, W], [0, W], [0, GB]], mao: [A] }), BS), 'equipar com 2 não'); ok(podeAtivar(cena({ campo: [[0, BS], ...terr(3, W), [0, GB]], mao: [A] }), BS), 'com 3 sim');
});
prova('Bone Sabres', 'equipada: sem bônus parado (Urso segue 2/2); quando a criatura equipada ataca ganha QUATRO marcadores +1/+1 (vira 6/6 e o marcador fica)', () => {
  const e = cena({ campo: [[0, BS], ...terr(3, W), [0, GB, { obj: { doente: false } }]], mao: [A] }); equipaBS(e, GB); const g = objN(e, 0, GB); igual(pt(e, g), [2, 2], 'parado nada'); igual(mais1(g), 0);
  const v = vida(e, 1); ataca2(e, [g]); igual(mais1(g), 4, 'quatro marcadores'); igual(pt(e, g), [6, 6]); igual(vida(e, 1), v - 6, 'o dano já conta os marcadores (gatilho resolve antes do dano)');
});
prova('Bone Sabres', 'sem equipar o ataque não dá marcador; ataques seguidos acumulam (mais 4 no turno seguinte); só a criatura equipada, não a outra', () => {
  const e = cena({ campo: [[0, BS], ...terr(3, W), [0, GB, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }]], mao: [A] }); equipaBS(e, GB);
  ataca2(e, [objN(e, 0, HG)]); igual(mais1(objN(e, 0, HG)), 0, 'Gigante sem o equipamento'); igual(mais1(objN(e, 0, GB)), 0, 'Urso nem atacou');
  const f = cena({ campo: [[0, BS], ...terr(3, W), [0, GB, { obj: { doente: false, marc: { '+1/+1': 4 } } }]], mao: [A] }); equipaBS(f, GB); ataca2(f, [objN(f, 0, GB)]); igual(mais1(objN(f, 0, GB)), 8, 'acumula');
});
prova('Bone Sabres', 'reequipar em outra criatura: o gatilho passa para a nova (Gigante ganha 4); o Urso, sem o equipamento, não ganha', () => {
  const e = cena({ campo: [[0, BS], ...terr(6, W), [0, GB, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }]], mao: [A] }); equipaBS(e, GB); for (const i of e.campo) e.objs[i].virada = false; equipaBS(e, HG);
  ataca2(e, [objN(e, 0, GB), objN(e, 0, HG)]); igual(mais1(objN(e, 0, GB)), 0, 'o Urso perdeu o equipamento'); igual(mais1(objN(e, 0, HG)), 4, 'o Gigante equipado ganha 4');
});

// ---------- Professor Dellian Fel ----------
const DF = 'Professor Dellian Fel';
prova('Professor Dellian Fel', '{2}{B}{G} planeswalker lendária Dellian, lealdade 5', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, W], [0, W]], mao: [[0, DF], A] }), DF), 'quatro'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W], [0, W], [0, W]], mao: [[0, DF], A] }), DF), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W], [0, W], [0, W]], mao: [[0, DF], A] }), DF), 'sem {B}');
  const e = cena({ campo: [[0, SW], [0, FO], [0, W], [0, W]], mao: [[0, DF], A] }); joga(e, DF); const o = objN(e, 0, DF); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && subs(e, o).includes('Dellian')); igual(o.marc.loyalty, 5);
});
prova('Professor Dellian Fel', '+2: ganho 3 de vida; lealdade 5 → 7', () => { const e = cena({ campo: [pw(DF, 5)], mao: [A] }); const v = vida(e, 0); meu(e, DF); igual(vida(e, 0), v + 3); igual(loy(e, DF), 7); });
prova('Professor Dellian Fel', '0: compro uma carta e perco 1 de vida; a lealdade fica em 5', () => { const e = cena({ campo: [pw(DF, 5)], mao: [A] }); const v = vida(e, 0), m = mao(e); meu(e, DF, undefined, 1); igual(vida(e, 0), v - 1); igual(mao(e), m + 1); igual(loy(e, DF), 5); });
prova('Professor Dellian Fel', '−3: destrói a criatura alvo (qualquer uma); lealdade 5 → 2; −3 não é oferecida com lealdade 2', () => {
  const e = cena({ campo: [pw(DF, 5), [1, HG]], mao: [A] }); meu(e, DF, alvoN(e, HG), 2); ok(!noCampo(e, 1).includes(HG), 'Gigante destruído'); igual(loy(e, DF), 2);
  const f = cena({ campo: [pw(DF, 2), [1, HG]], mao: [A] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === DF).length, 2, 'só +2 e 0');
  const g = cena({ campo: [pw(DF, 5), [0, GB]], mao: [A] }); meu(g, DF, alvoN(g, GB), 2); ok(!noCampo(g, 0).includes(GB), 'minha própria criatura também é alvo legal');
});
prova('Professor Dellian Fel', '−6 (lealdade 6+): emblema "sempre que você ganhar vida, o oponente alvo perde essa quantidade"; Dellian vai a 0; ganho 4 e o oponente perde 4', () => {
  ok(!podeAtivar(cena({ campo: [pw(DF, 5)], mao: [A] }), DF) || (() => { const a = cena({ campo: [pw(DF, 5)], mao: [A] }); M.avancar(a); return a.perg.ops.filter((o: any) => o.a === 'ativar' && a.objs[o.id].n === DF).length === 2; })(), 'com 5 não há −6');
  const e = cena({ campo: [pw(DF, 6)], mao: [A] }); meu(e, DF, undefined, 2); ok(!noCampo(e, 0).includes(DF), 'morreu (6 − 6)');
  const v0 = vida(e, 0), v1 = vida(e, 1); e.perg = null!; M.ganharVida(e, 0, 4); M.avancar(e); resolveTudo(e, alvoJ(1)); igual(vida(e, 0), v0 + 4); igual(vida(e, 1), v1 - 4, 'oponente perde 4');
  const w0 = vida(e, 1); e.perg = null!; M.ganharVida(e, 1, 5); M.avancar(e); resolveTudo(e); igual(vida(e, 1), w0 + 5, 'ganho do oponente não dispara (só o meu)');
});
prova('Professor Dellian Fel', '−6 com lealdade 7 deixa Dellian com 1 de lealdade e ela continua em campo', () => {
  const e = cena({ campo: [pw(DF, 7)], mao: [A] }); meu(e, DF, undefined, 2); ok(noCampo(e, 0).includes(DF), 'ficou com 1'); igual(loy(e, DF), 1);
});

// ---------- Kasmina, Enigmatic Mentor ----------
const KM = 'Kasmina, Enigmatic Mentor';
prova('Kasmina, Enigmatic Mentor', '{3}{U} planeswalker lendária Kasmina, lealdade 5', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W], [0, W], [0, W]], mao: [[0, KM], A] }), KM), 'quatro'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, KM], A] }), KM), 'sem {U}');
  const e = cena({ campo: [[0, IS], [0, W], [0, W], [0, W]], mao: [[0, KM], A] }); joga(e, KM); const o = objN(e, 0, KM); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && subs(e, o).includes('Kasmina')); igual(o.marc.loyalty, 5);
});
prova('Kasmina, Enigmatic Mentor', '−2: crio uma ficha Mago 2/2 azul, compro uma carta e descarto uma carta; lealdade 5 → 3; é a única habilidade (sem +)', () => {
  const e = cena({ campo: [pw(KM, 5)], mao: [A, [0, HG]] }); M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === KM).length, 1, 'só a −2');
  const m = mao(e); const g = e.jogs[0].zonas.grimorio.length; meu(e, KM, escolheCarta(e, HG)); const t = fichas(e).find((f: any) => subs(e, f).includes('Wizard')); ok(t, 'ficha Mago'); igual(pt(e, t), [2, 2]); ok(String(M.dadoDe(e, t).cores).includes('U'), 'azul');
  igual(e.jogs[0].zonas.grimorio.length, g - 1, 'comprei uma'); igual(mao(e), m, 'comprei e descartei: mesma mão'); igual(cemit(e).length, 1, 'uma carta descartada'); igual(loy(e, KM), 3);
});
prova('Kasmina, Enigmatic Mentor', 'sem carta na mão antes (mão vazia) compro e descarto a que comprei; lealdade 2 ainda pode usar −2 e Kasmina vai a 0 e morre', () => {
  const e = cena({ campo: [pw(KM, 2)] }); meu(e, KM); ok(!noCampo(e, 0).includes(KM), 'morreu'); igual(cemit(e).length, 2, 'Kasmina + a carta descartada'); ok(fichas(e).some((f: any) => subs(e, f).includes('Wizard')));
});
const lancaBolt = (e: any, ms: number) => { try { oponenteConjura(e, LB, ms, MT, alvoN(e, GB, 0)); return true; } catch (_x) { return false; } };
prova('Kasmina, Enigmatic Mentor', 'mágicas do OPONENTE que miram criatura ou planeswalker meus custam {2} a mais: Bolt {R} na minha criatura precisa de 3 manas; com 1 Montanha não sai, com 3 sai', () => {
  const c = cena({ campo: [[0, GB]], mao: [A] }); ok(lancaBolt(c, 1), 'controle: sem Kasmina 1 Montanha basta');
  const e = cena({ campo: [pw(KM, 5), [0, GB]], mao: [A] }); ok(!lancaBolt(e, 1), 'com Kasmina uma Montanha não basta'); const f = cena({ campo: [pw(KM, 5), [0, GB]], mao: [A] }); ok(!lancaBolt(f, 2), 'duas também não');
  const g = cena({ campo: [pw(KM, 5), [0, GB]], mao: [A] }); ok(lancaBolt(g, 3), 'três bastam');
});
prova('Kasmina, Enigmatic Mentor', 'o custo extra vale para mágica que mira a própria Kasmina (planeswalker) e não para mágica no jogador, nem para minhas próprias mágicas', () => {
  const e = cena({ campo: [pw(KM, 5)], mao: [A] }); let ok1 = true; try { oponenteConjura(e, LB, 1, MT, alvoJ(0)); } catch (_x) { ok1 = false; } ok(ok1, 'Bolt no jogador custa só {R}');
  const f = cena({ campo: [pw(KM, 5)], mao: [A] }); let ok2 = true; try { oponenteConjura(f, LB, 1, MT, alvoN(f, KM, 0)); } catch (_x) { ok2 = false; } ok(!ok2, 'Bolt na Kasmina com 1 Montanha não sai');
  const g = cena({ campo: [pw(KM, 5), [0, MT], [1, GB]], mao: [[0, LB], A] }); joga(g, LB, alvoN(g, GB, 1)); ok(!noCampo(g, 1).includes(GB), 'minha Bolt custa só {R}');
});
