// src/motor/testes/prova/mesa-lote105.test.ts — T69 lote 105: as 10 cartas mais jogadas do EDHREC ainda sem prova (Greedy Freebooter a Dawn of Hope).
// O esperado vem do texto Oracle (cards-db.js / Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const vida = (e: any, j: number) => e.jogs[j].vida;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const topo = (e: any, j = 0) => e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1];
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const podeAtivar = (e: any, n: string, k?: number) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (k === undefined || o.k === k)); };
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const TB = ['escolherCarta', 'buscar'];
const pegaB = (e: any, ...ns: string[]) => { const resto = [...ns]; return (p: any) => { if (!TB.includes(p.tipo)) return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && resto.includes(e.objs[o.id]?.n)); if (i >= 0) { resto.splice(resto.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); }; };
const listaB = (e: any, l: string[]) => (p: any) => { if (TB.includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const naPrincipalDele = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); igual(e.turno.ativo, 1, 'turno do oponente'); };
const naMinhaPrincipal = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', CT = 'Counterspell';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
/** mata uma criatura minha/dele com Lightning Bolt (a Montanha paga) */
const bolt = (e: any, alvo: string, j: number) => { e.por(0, MT); e.por(0, LB, { zona: 'mao' }); e.perg = null!; joga(e, LB, ou(alvoN(e, alvo, j))); };

// ---------- Greedy Freebooter ----------
const GF = 'Greedy Freebooter';
prova(GF, '{B} criatura Humano Pirata 1/1: custo, cor e tipos', () => {
  ok(podeConjurar(cena({ campo: [[0, SW]], mao: [[0, GF], A] }), GF), 'um Pântano paga'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, GF], A] }), GF), 'Montanha não');
  const e = cena({ campo: [[0, GF]], mao: [A] }); const o = objN(e, 0, GF); igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Creature')); igual(M.dadoDe(e, o).sub, ['Human', 'Pirate']);
});
prova(GF, 'quando morre: vidência 1 (pergunta, deixo no topo) e crio um Tesouro', () => {
  const e = cena({ campo: [[0, GF]], mao: [A] }); noGrim(e, LB);
  bolt(e, GF, 0); ok(cemit(e).includes(GF), 'morreu');
  igual(tesouros(e).length, 1, 'um Tesouro'); ok(M.temTipo(e, tesouros(e)[0], 'Artifact'), 'Tesouro é artefato');
});
prova(GF, 'a vidência 1 pergunta pela carta do topo: mandar ao fundo troca o topo; manter deixa no topo', () => {
  const v = (fundo: boolean) => { const e = cena({ campo: [[0, GF]], mao: [A] }); const t0 = noGrim(e, LB).id; const t1 = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 2]; let visto = 0;
    e.por(0, MT); e.por(0, LB, { zona: 'mao' }); joga(e, LB, ou(alvoN(e, GF, 0), (p: any) => { if (p.tipo !== 'videncia') return -1; visto++; return p.ops.findIndex((o: any) => (o.a === 'fundo') === fundo); })); return { e, t0, t1, visto }; };
  const a = v(true); igual(a.visto, 1, 'uma pergunta de vidência'); ok(topo(a.e) !== a.t0, 'o topo mudou'); igual(a.e.jogs[0].zonas.grimorio[0], a.t0, 'foi ao fundo');
  const b = v(false); igual(b.visto, 1); igual(topo(b.e), b.t0, 'ficou no topo');
});
prova(GF, 'só quando MORRE: entrar, atacar e levar dano sem morrer não dão Tesouro nem vidência', () => {
  const e = cena({ campo: [], mao: [[0, GF], A] }); noGrim(e, LB); let visto = 0; const f = (p: any) => { if (p.tipo === 'videncia') visto++; return -1; };
  e.por(0, SW); joga(e, GF, f); igual(tesouros(e).length, 0); igual(visto, 0);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GF)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); igual(tesouros(e).length, 0); igual(visto, 0); igual(vida(e, 1), 39);
});
prova(GF, 'o Tesouro dá mana de qualquer cor (sacrifica) e o Freebooter some do campo: pago Lightning Bolt só com ele', () => {
  const e = cena({ campo: [[0, GF]], mao: [A] }); bolt(e, GF, 0); igual(tesouros(e).length, 1);
  e.por(0, LB, { zona: 'mao' }); e.perg = null!; ok(podeConjurar(e, LB), 'Tesouro paga {R}');
  e.objs[objN(e, 0, MT).id].virada = true; ok(podeConjurar(e, LB), 'com a Montanha virada, o Tesouro paga'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); igual(tesouros(e).length, 0, 'Tesouro sacrificado');
});
prova(GF, 'o Tesouro vai para QUEM CONTROLA: Freebooter do oponente morre e o Tesouro é dele', () => {
  const e = cena({ campo: [[1, GF]], mao: [A] }); bolt(e, GF, 1); ok(cemit(e, 1).includes(GF), 'cemitério dele');
  igual(tesouros(e, 1).length, 1, 'Tesouro dele'); igual(tesouros(e, 0).length, 0, 'nenhum para mim');
});
prova(GF, 'dois Freebooters morrendo juntos (Mutilate com dois Pântanos): dois Tesouros e duas vidências', () => {
  const e = cena({ campo: [[0, GF], [0, GF], ...terr(2, SW), ...terr(2, W)], mao: [[0, 'Mutilate'], A] }); let visto = 0;
  joga(e, 'Mutilate', (p: any) => { if (p.tipo === 'videncia') visto++; return -1; }); igual(cemit(e).filter(n => n === GF).length, 2, 'os dois morreram'); igual(tesouros(e).length, 2, 'dois Tesouros'); igual(visto, 2, 'duas vidências');
});

// ---------- Together Forever ----------
const TF = 'Together Forever';
const marcs = (o: any) => Object.values(o.marc || {}).reduce((s: number, v: any) => s + (typeof v === 'number' ? v : 0), 0);
const sup = (campo: any[] = [], extra: any = {}) => cena({ campo: [...terr(2, PL), ...campo], mao: [[0, TF], A], ...extra });
const escolheAlvos = (e: any, ...ns: [string, number][]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; if (k < ns.length) { const i = alvoN(e, ns[k][0], ns[k][1])(p); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
prova(TF, '{W}{W} encantamento: custo e cor; não é criatura', () => {
  ok(podeConjurar(cena({ campo: terr(2, PL), mao: [[0, TF], A] }), TF), 'dois Planícies'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, TF], A] }), TF), 'um branco só não');
  const e = cena({ campo: terr(2, PL), mao: [[0, TF], A] }); const o = e.objs[e.jogs[0].zonas.mao[0]]; ok(M.temTipo(e, o, 'Enchantment')); ok(!M.temTipo(e, o, 'Creature'));
});
prova(TF, 'apoiar 2 ao entrar: até duas criaturas-alvo diferentes ganham um marcador +1/+1 cada (Urso e Gigante)', () => {
  const e = sup([[0, GB], [0, HG], [0, 'Serra Angel']]); joga(e, TF, escolheAlvos(e, [GB, 0], [HG, 0]));
  igual(mais1(objN(e, 0, GB)), 1); igual(mais1(objN(e, 0, HG)), 1); igual(mais1(objN(e, 0, SA)), 0, 'a terceira não'); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]);
});
prova(TF, '"até duas": posso escolher só uma ou nenhuma', () => {
  const e = sup([[0, GB], [0, HG]]); joga(e, TF, escolheAlvos(e, [GB, 0])); igual(mais1(objN(e, 0, GB)), 1); igual(mais1(objN(e, 0, HG)), 0);
  const f = sup([[0, GB], [0, HG]]); joga(f, TF, escolheAlvos(f)); igual(mais1(objN(f, 0, GB)) + mais1(objN(f, 0, HG)), 0, 'nenhuma'); ok(noCampo(f).includes(TF), 'a mágica entra mesmo assim');
});
prova(TF, 'não escolhe a mesma criatura duas vezes (dois marcadores no mesmo alvo)', () => {
  const e = sup([[0, GB], [0, HG]]); const l: string[][] = []; let k = 0;
  joga(e, TF, (p: any) => { if (p.tipo !== 'alvo') return -1; const nomes = p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.a); l.push(nomes); if (k++ === 0) return alvoN(e, GB, 0)(p); return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(l.length >= 2, 'segunda pergunta de alvo'); ok(!l[1].includes(GB), 'o Urso já escolhido não volta: ' + l[1]); igual(mais1(objN(e, 0, GB)), 1);
});
prova(TF, 'o alvo é "criatura" qualquer: posso apoiar a criatura do oponente', () => {
  const e = sup([[0, GB], [1, HG]]); joga(e, TF, escolheAlvos(e, [HG, 1])); igual(mais1(objN(e, 1, HG)), 1); igual(pt(e, objN(e, 1, HG)), [4, 4]);
});
const comTF = (campo: any[], marc: boolean) => { const e = cena({ campo: [[0, TF], ...terr(3, PL), [0, MT], ...campo.map(([j, n, c]: any) => [j, n, c && marc ? { obj: { marc: { '+1/+1': 1 } } } : {}])], mao: [A] }); return e; };
prova(TF, '{1}: a criatura com marcador que morrer neste turno volta à mão do dono (Bolt no Urso marcado)', () => {
  const e = comTF([[0, GB, true]], true); meu(e, TF, alvoN(e, GB, 0)); bolt(e, GB, 0);
  ok(noMao(e).includes(GB), 'voltou à mão'); ok(!cemit(e).includes(GB), 'não ficou no cemitério');
});
prova(TF, 'sem a habilidade a criatura marcada vai ao cemitério (controle)', () => {
  const e = comTF([[0, GB, true]], true); bolt(e, GB, 0); ok(cemit(e).includes(GB), 'cemitério'); ok(!noMao(e).includes(GB));
});
prova(TF, 'só criaturas COM marcador são alvo: Gigante sem marcador não aparece na lista', () => {
  const e = comTF([[0, GB, true], [0, HG, false], [1, SA, true]], true); const l: string[] = []; meu(e, TF, ou(noAlvo(e, l), alvoN(e, GB, 0))); ok(l.includes(GB) && l.includes(SA), 'as marcadas: ' + l); ok(!l.includes(HG), 'a sem marcador não: ' + l);
});
prova(TF, 'sem nenhuma criatura marcada a habilidade não é oferecida', () => {
  const e = comTF([[0, GB, false]], false); ok(!podeAtivar(e, TF), 'sem alvo legal');
});
prova(TF, 'custa {1}: sem mana disponível não é oferecida', () => {
  const e = cena({ campo: [[0, TF], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); ok(!podeAtivar(e, TF), 'sem terreno');
});
prova(TF, 'vale só neste turno: no turno seguinte, se a criatura morrer, vai ao cemitério', () => {
  const e = comTF([[0, GB, true]], true); meu(e, TF, alvoN(e, GB, 0)); naMinhaPrincipal(e); bolt(e, GB, 0); ok(cemit(e).includes(GB), 'cemitério'); ok(!noMao(e).includes(GB));
});
prova(TF, 'vale só para a criatura escolhida: outra marcada que morre no mesmo turno vai ao cemitério', () => {
  const e = comTF([[0, GB, true], [0, 'Llanowar Elves', true]], true); meu(e, TF, alvoN(e, GB, 0)); bolt(e, 'Llanowar Elves', 0); ok(cemit(e).includes('Llanowar Elves'), 'Elfo no cemitério'); ok(!noMao(e).includes('Llanowar Elves')); ok(objN(e, 0, GB), 'o Urso segue vivo');
});
prova(TF, 'criatura do oponente escolhida volta à mão DELE (dono), não à minha', () => {
  const e = comTF([[1, GB, true]], true); meu(e, TF, alvoN(e, GB, 1)); bolt(e, GB, 1); ok(noMao(e, 1).includes(GB), 'mão dele'); ok(!noMao(e, 0).includes(GB), 'não na minha');
});

// ---------- Steelbane Hydra ----------
const SH = 'Steelbane Hydra';
const hidra = (x: number, extra: any[] = []) => { const e = cena({ campo: [...terr(2 + x, FO), ...extra], mao: [[0, SH], A] }); M.avancar(e); conj(e, SH); if (e.perg && e.perg.tipo === 'x') respE(e, (o: any) => o.a === 'x' && o.v === x); resolveTudo(e); return e; };
prova(SH, '{X}{G}{G} criatura Tartaruga Hidra 0/0: custo mínimo GG (X=0) e cor', () => {
  ok(podeConjurar(cena({ campo: terr(2, FO), mao: [[0, SH], A] }), SH), 'GG'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, SH], A] }), SH), 'um G só não'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, SH], A] }), SH), 'sem verde não');
});
prova(SH, 'entra com X marcadores +1/+1: X=3 vira 3/3; X=1 vira 1/1; Hidra Tartaruga', () => {
  const e = hidra(3); const o = objN(e, 0, SH); igual(mais1(o), 3); igual(pt(e, o), [3, 3]); igual(M.dadoDe(e, o).sub, ['Turtle', 'Hydra']);
  const f = hidra(1); igual(pt(f, objN(f, 0, SH)), [1, 1]);
});
prova(SH, 'X=0: entra sem marcadores como 0/0 e morre', () => {
  const e = hidra(0); ok(!noCampo(e).includes(SH), 'não fica no campo'); ok(cemit(e).includes(SH), 'cemitério');
});
prova(SH, 'o X que posso escolher é limitado pela mana: com 5 Florestas o maior X é 3', () => {
  const e = cena({ campo: terr(5, FO), mao: [[0, SH], A] }); M.avancar(e); conj(e, SH); ok(e.perg.tipo === 'x', 'pergunta do X'); igual(e.perg.ops.map((o: any) => o.v), [3, 2, 1, 0]);
});
const alvosHidra = (e: any, l: string[]) => ou(noAlvo(e, l));
prova(SH, '{2}{G}, tirar um marcador: destrói artefato ou encantamento alvo (Sol Ring do oponente)', () => {
  const e = hidra(3, [[0, FO], [0, FO], [0, FO], [1, 'Sol Ring']]); meu(e, SH, alvoN(e, 'Sol Ring', 1));
  ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(cemit(e, 1).includes('Sol Ring')); igual(mais1(objN(e, 0, SH)), 2, 'tirou um marcador (custo)');
});
prova(SH, 'alvos: artefatos (também criatura artefato) e encantamentos de ambos; criatura comum e terreno não', () => {
  const e = hidra(2, [[0, FO], [0, FO], [0, FO], [1, 'Sol Ring'], [1, 'Dawn of Hope'], [0, 'Ornithopter'], [1, GB], [1, IS]]); const l: string[] = []; meu(e, SH, ou(noAlvo(e, l), alvoN(e, 'Sol Ring', 1)));
  ok(l.includes('Sol Ring') && l.includes('Ornithopter'), 'artefatos: ' + l); ok(!l.includes(GB) && !l.includes(IS) && !l.includes(FO), 'criatura/terreno não: ' + l);
});
prova(SH, 'encantamento também: destrói o Dawn of Hope do oponente', () => {
  const e = hidra(2, [[0, FO], [0, FO], [0, FO], [1, 'Dawn of Hope'], [1, 'Sol Ring']]); meu(e, SH, alvoN(e, 'Dawn of Hope', 1)); ok(!noCampo(e, 1).includes('Dawn of Hope')); ok(noCampo(e, 1).includes('Sol Ring'), 'só o alvo');
});
prova(SH, 'o marcador é custo: Hidra com 1 marcador ativa e vira 0/0 (morre); sem marcador não é oferecida', () => {
  const e = hidra(1, [[0, FO], [0, FO], [0, FO], [1, 'Sol Ring']]); meu(e, SH, alvoN(e, 'Sol Ring', 1)); ok(!noCampo(e, 1).includes('Sol Ring'), 'destruiu'); ok(cemit(e).includes(SH), 'Hidra 0/0 morreu');
  const f = cena({ campo: [[0, SH], ...terr(3, FO), [1, 'Sol Ring']], mao: [A] }); ok(!podeAtivar(f, SH), 'sem marcador não ativa');
});
prova(SH, 'custa {2}{G}: com três Wastes (sem verde) não é oferecida', () => {
  const e = cena({ campo: [[0, SH, { obj: { marc: { '+1/+1': 2 } } }], ...terr(3, W), [1, 'Sol Ring']], mao: [A] }); ok(!podeAtivar(e, SH), 'sem G');
  const f = cena({ campo: [[0, SH, { obj: { marc: { '+1/+1': 2 } } }], ...terr(2, W), [0, FO], [1, 'Sol Ring']], mao: [A] }); ok(podeAtivar(f, SH), 'com G sim');
});
prova(SH, 'pode ativar mais de uma vez (dois marcadores, seis terrenos): destrói dois artefatos', () => {
  const e = cena({ campo: [[0, SH, { obj: { marc: { '+1/+1': 3 } } }], ...terr(6, FO), [1, 'Sol Ring'], [1, 'Mind Stone']], mao: [A] }); meu(e, SH, alvoN(e, 'Sol Ring', 1)); meu(e, SH, alvoN(e, 'Mind Stone', 1));
  ok(!noCampo(e, 1).includes('Sol Ring') && !noCampo(e, 1).includes('Mind Stone'), 'os dois destruídos'); igual(mais1(objN(e, 0, SH)), 1);
});

// ---------- Trophy Mage ----------
const TM = 'Trophy Mage';
const mago = (extra: any[] = [], campo: any[] = []) => { const e = cena({ campo: [[0, IS], ...terr(2, W), ...campo], mao: [[0, TM], A] }); for (const n of extra) noGrim(e, n); return e; };
prova(TM, '{2}{U} criatura Humano Mago 2/2: custo, cor e tipos', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TM], A] }), TM), 'U + 2'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, TM], A] }), TM), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, TM], A] }), TM), 'dois não');
  const e = cena({ campo: [[0, TM]], mao: [A] }); const o = objN(e, 0, TM); igual(pt(e, o), [2, 2]); igual(M.dadoDe(e, o).sub, ['Human', 'Wizard']);
});
prova(TM, 'ao entrar: procuro artefato de custo 3 e ponho na mão (Chromatic Lantern); o grimório perde a carta', () => {
  const e = mago(['Chromatic Lantern']); const g = grim(e); joga(e, TM, pegaB(e, 'Chromatic Lantern'));
  ok(noMao(e).includes('Chromatic Lantern'), 'na mão'); igual(grim(e), g - 1, 'saiu do grimório'); ok(noCampo(e).includes(TM));
});
prova(TM, 'só artefato de custo EXATAMENTE 3: Sol Ring (1), Mind Stone (2), Chromatic Lantern (3), Burnished Hart (criatura artefato, 3) e Divination (feitiço, 3) — só os dois artefatos de 3 aparecem', () => {
  const e = mago(['Sol Ring', 'Mind Stone', 'Chromatic Lantern', 'Burnished Hart', 'Divination', 'Darksteel Citadel', 'Wall of Omens']); const l: string[] = []; joga(e, TM, listaB(e, l));
  ok(l.includes('Chromatic Lantern') && l.includes('Burnished Hart'), 'os de custo 3: ' + l); ok(!l.includes('Sol Ring') && !l.includes('Mind Stone'), 'custo 1 e 2 não: ' + l); ok(!l.includes('Divination') && !l.includes('Wall of Omens'), 'não-artefato não: ' + l);
});
prova(TM, 'é "pode": recuso e nada vai para a mão; a mão e o grimório ficam como estavam', () => {
  const e = mago(['Chromatic Lantern']); const g = grim(e); const m = mao(e); joga(e, TM, ou(talvez(false), pegaB(e, 'Chromatic Lantern')));
  ok(!noMao(e).includes('Chromatic Lantern'), 'não pegou'); igual(grim(e), g, 'grimório igual'); igual(mao(e), m - 1, 'só a conjurada saiu da mão (Âncora fica)');
});
prova(TM, 'sem artefato de custo 3 no grimório: nada acontece e a criatura entra normalmente', () => {
  const e = mago(['Sol Ring', 'Mind Stone']); const m = mao(e); joga(e, TM, pegaB(e, 'Sol Ring', 'Mind Stone')); ok(noCampo(e).includes(TM)); igual(mao(e), m - 1, 'mão sem acréscimo'); ok(!noMao(e).includes('Sol Ring') && !noMao(e).includes('Mind Stone'));
});
prova(TM, 'procuro só no MEU grimório: o artefato de custo 3 do grimório do oponente não aparece', () => {
  const e = mago(['Chromatic Lantern']); noGrim(e, 'Burnished Hart', 1); const l: string[] = []; joga(e, TM, listaB(e, l)); ok(l.includes('Chromatic Lantern')); ok(!l.includes('Burnished Hart'), 'o dele não: ' + l);
});
prova(TM, 'embaralha depois de procurar: o topo deixa de ser a carta que pus por último', () => {
  const e = mago(); for (const n of ['Mind Stone', 'Sol Ring', 'Chromatic Lantern', 'Divination', 'Wall of Omens', 'Hill Giant', 'Serra Angel']) noGrim(e, n); const antes = [...e.jogs[0].zonas.grimorio]; joga(e, TM, pegaB(e, 'Chromatic Lantern'));
  const depois = e.jogs[0].zonas.grimorio; const semLanterna = antes.filter((i: number) => e.objs[i].n !== 'Chromatic Lantern'); ok(JSON.stringify(depois) !== JSON.stringify(semLanterna), 'a ordem mudou (embaralhou)');
});
prova(TM, 'só ao ENTRAR: o Mago já em campo não procura de novo no turno seguinte', () => {
  const e = mago(['Chromatic Lantern']); joga(e, TM, ou(talvez(false))); const l: string[] = []; naMinhaPrincipal(e, listaB(e, l)); igual(l.length, 0, 'sem nova busca');
});

// ---------- Survival of the Fittest ----------
const SV = 'Survival of the Fittest';
const sobrev = (mao_: string[], grim_: string[], extra: any[] = []) => { const e = cena({ campo: [[0, SV], ...terr(3, FO), ...extra], mao: [...mao_.map(n => [0, n]), A] }); for (const n of grim_) noGrim(e, n); return e; };
const descarta = (e: any, n: string) => (p: any) => (p.tipo === 'custo' || p.tipo === 'escolherCarta') ? p.ops.findIndex((o: any) => o.a === 'descartar' && e.objs[o.id].n === n) : -1;
prova(SV, '{1}{G} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(2, FO), mao: [[0, SV], A] }), SV), 'dois Florestas'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SV], A] }), SV), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, SV], A] }), SV), 'um não');
  const e = cena({ campo: terr(2, FO), mao: [[0, SV], A] }); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Enchantment'));
});
prova(SV, '{G}, descartar uma criatura: procuro QUALQUER criatura e ponho na mão (Serra Angel); a descartada vai ao cemitério', () => {
  const e = sobrev([GB], [SA, 'Divination']); const g = grim(e); meu(e, SV, ou(descarta(e, GB), pegaB(e, SA)));
  ok(cemit(e).includes(GB), 'Urso descartado'); ok(noMao(e).includes(SA), 'Serra na mão'); ok(!noMao(e).includes(GB)); igual(grim(e), g - 1, 'grimório -1'); igual(e.campo.filter((i: number) => e.objs[i].n === FO && e.objs[i].virada).length, 1, 'gastou um G');
});
prova(SV, 'a busca só mostra criaturas (não Divination nem terreno artefato), inclusive de qualquer custo', () => {
  const e = sobrev([GB], [SA, 'Divination', 'Sol Ring', HG, 'Ornithopter']); const l: string[] = []; meu(e, SV, ou(descarta(e, GB), listaB(e, l)));
  ok(l.includes(SA) && l.includes(HG) && l.includes('Ornithopter'), 'criaturas: ' + l); ok(!l.includes('Divination') && !l.includes('Sol Ring'), 'não-criatura não: ' + l);
});
prova(SV, 'só descarta CRIATURA: com só Lightning Bolt na mão a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, SV], ...terr(3, FO)], mao: [[0, LB]] }); ok(!podeAtivar(e, SV), 'sem criatura na mão');
  const f = cena({ campo: [[0, SV], ...terr(3, FO)], mao: [[0, LB], [0, GB]] }); ok(podeAtivar(f, SV), 'com criatura sim');
});
prova(SV, 'a escolha do descarte só lista criaturas da mão (Bolt e Divination não)', () => {
  const e = sobrev([GB, LB, 'Divination'], [SA]); const l: string[] = [];
  meu(e, SV, (p: any) => { if (p.tipo === 'custo') l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return descarta(e, GB)(p) >= 0 ? descarta(e, GB)(p) : pegaB(e, SA)(p); });
  ok(!l.includes(LB) && !l.includes('Divination'), 'não-criaturas fora: ' + l); ok(cemit(e).includes(GB));
});
prova(SV, 'o descarte é custo: sem verde para o {G} não é oferecida', () => {
  const e = cena({ campo: [[0, SV], ...terr(3, W)], mao: [[0, GB]] }); ok(!podeAtivar(e, SV), 'só Wastes');
});
prova(SV, 'descartar é custo: mesmo sem criatura no grimório a criatura é descartada (e nada vem)', () => {
  const e = sobrev([GB], []); meu(e, SV, ou(descarta(e, GB), pegaB(e))); ok(cemit(e).includes(GB), 'descartou'); ok(!noMao(e).includes(GB));
});
prova(SV, 'pode ativar de novo no mesmo turno (cadeia): descarto a Serra que busquei para buscar outra', () => {
  const e = sobrev([GB], [SA, HG]); meu(e, SV, ou(descarta(e, GB), pegaB(e, SA))); ok(noMao(e).includes(SA)); meu(e, SV, ou(descarta(e, SA), pegaB(e, HG))); ok(cemit(e).includes(SA), 'Serra descartada'); ok(noMao(e).includes(HG), 'Gigante na mão');
});
prova(SV, 'sem restrição de momento (não é feitiço): ativo no turno do oponente', () => {
  const e = sobrev([GB], [SA]); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar');
  ok(e.perg && e.perg.j === 0 && e.turno.ativo === 1, 'tenho a prioridade no turno dele'); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SV), 'ativar é oferecido');
});
prova(SV, 'embaralha depois de procurar: a ordem do grimório muda', () => {
  const e = sobrev([GB], ['Mind Stone', 'Sol Ring', 'Divination', 'Wall of Omens', SA, 'Chromatic Lantern', 'Darksteel Citadel']); const antes = [...e.jogs[0].zonas.grimorio]; meu(e, SV, ou(descarta(e, GB), pegaB(e, SA)));
  const semSA = antes.filter((i: number) => e.objs[i].n !== SA); ok(JSON.stringify(e.jogs[0].zonas.grimorio) !== JSON.stringify(semSA), 'embaralhou');
});

// ---------- Pathrazer of Ulamog ----------
const PU = 'Pathrazer of Ulamog';
const paz = (campoDele: any[], extra: any = {}) => cena({ campo: [[0, PU], ...campoDele], mao: [A], ...extra });
const atacaPU = (e: any, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, PU)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova(PU, '{11} criatura Eldrazi 9/9 incolor: custo 11 genérico', () => {
  ok(podeConjurar(cena({ campo: terr(11, W), mao: [[0, PU], A] }), PU), 'onze'); ok(!podeConjurar(cena({ campo: terr(10, W), mao: [[0, PU], A] }), PU), 'dez não');
  const e = cena({ campo: [[0, PU]], mao: [A] }); const o = objN(e, 0, PU); igual(pt(e, o), [9, 9]); igual(M.dadoDe(e, o).sub, ['Eldrazi']); igual(M.dadoDe(e, o).cores || '', '');
});
prova(PU, 'aniquilador 3: o defensor sacrifica três permanentes À ESCOLHA DELE (a pergunta é do oponente)', () => {
  const e = paz([[1, GB], [1, HG], [1, SA], [1, FO], [1, IS]]); const quem: number[] = []; const l: string[] = [];
  atacaPU(e, (p: any) => { if (p.tipo === 'sacrificar') { quem.push(p.j); l.push(...p.ops.map((o: any) => e.objs[o.id]?.n)); const i = p.ops.findIndex((o: any) => ['Forest', 'Island'].includes(e.objs[o.id]?.n)); return i; } return -1; });
  igual(quem, [1, 1, 1], 'o oponente escolheu as três vezes'); ok(!l.includes(PU), 'o Pathrazer (meu) nunca é opção');
  igual(noCampo(e, 1).length, 2, 'sobraram 2 das 5'); ok(!noCampo(e, 1).includes(FO) && !noCampo(e, 1).includes(IS), 'sacrificou os terrenos');
});
prova(PU, 'aniquilador acontece ao ATACAR (antes do dano): permanentes sacrificados e depois dano sem bloqueio = 9', () => {
  const e = paz([[1, GB], [1, HG], [1, SA], [1, FO], [1, IS]]); atacaPU(e); igual(noCampo(e, 1).length, 2); igual(vida(e, 1), 31, '40 − 9');
});
prova(PU, 'com menos de três permanentes ele sacrifica todas (duas)', () => {
  const e = paz([[1, FO], [1, IS]]); atacaPU(e); igual(noCampo(e, 1).length, 0); ok(cemit(e, 1).includes(FO) && cemit(e, 1).includes(IS)); igual(vida(e, 1), 31);
});
prova(PU, 'o aniquilador só mexe com o defensor: minhas permanentes ficam todas', () => {
  const e = paz([[1, GB], [1, HG], [1, SA]], {}); e.por(0, GB); e.por(0, FO); const antes = noCampo(e, 0).length; atacaPU(e); igual(noCampo(e, 0).length, antes);
});
prova(PU, 'três jogadores: ataco o jogador 2 e só ele sacrifica (o jogador 1 não perde nada)', () => {
  const e = cena({ jogs: 3, campo: [[0, PU], [1, GB], [1, HG], [1, FO], [2, GB], [2, HG], [2, SA], [2, FO]], mao: [A] }); ate(e, 'atacar'); const pu = objN(e, 0, PU); const k = e.perg.ops.findIndex((o: any) => o.a === 'atacar' && o.id === pu.id && o.jog === 2); ok(k >= 0, 'posso atacar o jogador 2');
  M.responder(e, k, (x: any) => x.turno.passo === 'principal2'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(noCampo(e, 1).length, 3, 'jogador 1 intacto'); igual(noCampo(e, 2).length, 1, 'jogador 2: 4 − 3');
});
prova(PU, 'não pode ser bloqueado por UMA criatura: Hill Giant não recebe a opção de bloquear', () => {
  const e = paz([[1, HG], [1, FO], [1, FO], [1, FO]]); let viu = false; atacaPU(e, (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear' && e.objs[o.atk]?.n === PU)) viu = true; return p.ops ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(!viu, 'nenhuma opção de bloquear o Pathrazer'); igual(vida(e, 1), 31); ok(!cemit(e, 1).includes(HG), 'Hill Giant não bloqueou nem morreu');
});
const bloqueiaTodos = (e: any) => (p: any) => { if (p.tipo !== 'bloquear') return -1; const i = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.atk]?.n === PU); return i >= 0 ? i : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova(PU, 'dois bloqueadores ainda não bastam: o dano passa para o jogador', () => {
  const e = paz([[1, HG], [1, GB], [1, FO], [1, FO], [1, FO]]); atacaPU(e, bloqueiaTodos(e)); igual(vida(e, 1), 31, 'sem bloqueio válido: 9 no jogador');
});
prova(PU, 'três bloqueadores bastam: ele é bloqueado e o jogador não leva o dano (Pathrazer 9 de dano mata os três)', () => {
  const e = paz([[1, HG], [1, GB], [1, 'Llanowar Elves'], [1, FO], [1, FO], [1, FO]]); atacaPU(e, bloqueiaTodos(e)); igual(vida(e, 1), 40, 'nada no jogador'); ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes(GB), 'bloqueadores morreram');
});

// ---------- Resonating Lute ----------
const RL = 'Resonating Lute';
const lute = (campo: any[], maoX: any[] = [], extra: any = {}) => cena({ campo: [[0, RL], ...campo], mao: [...maoX.map((x: any) => typeof x === 'string' ? [0, x] : x), A], ...extra });
prova(RL, '{2}{U}{R} artefato: custo e cores (precisa de U e R)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT], ...terr(2, W)], mao: [[0, RL], A] }), RL), 'quatro com U e R'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, RL], A] }), RL), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, RL], A] }), RL), 'sem azul não');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, W]], mao: [[0, RL], A] }), RL), 'três não'); const e = cena({ campo: [[0, RL]], mao: [A] }); ok(M.temTipo(e, objN(e, 0, RL), 'Artifact'));
});
reprovada(RL, 'meus terrenos viram "{T}: dois manas de uma cor": um Wastes sozinho paga Lightning Bolt ({R}) — a mágica resolve', 'o terreno não ganha a habilidade dada pelo Alaúde: o Wastes só mostra o próprio {T}: {C} (nem aparece o segundo ativar), e o mana restrito de dois nunca entra no pagamento (Lightning Bolt/Divination continuam impagáveis)', () => {
  const e = lute([[0, W]], [[0, LB]]); ok(podeConjurar(e, LB), 'Bolt com um Wastes'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, W]], mao: [[0, LB], A] }); ok(!podeConjurar(f, LB), 'controle: sem o Alaúde o Wastes não paga {R}');
});
reprovada(RL, 'são DOIS manas por terreno: Divination ({2}{U}) paga com Ilha + Wastes (4 manas), mas não com um terreno só (2)', 'o terreno não ganha a habilidade dada pelo Alaúde: o Wastes só mostra o próprio {T}: {C} (nem aparece o segundo ativar), e o mana restrito de dois nunca entra no pagamento (Lightning Bolt/Divination continuam impagáveis)', () => {
  const e = lute([[0, IS], [0, W]], ['Divination']); ok(podeConjurar(e, 'Divination'), 'duas terras'); const m = mao(e); joga(e, 'Divination'); igual(mao(e), m - 1 + 2, 'comprou duas');
  ok(!podeConjurar(lute([[0, IS]], ['Divination']), 'Divination'), 'um terreno só: 2 manas, falta 1');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [['0', 'Divination'], A].map((x: any, i: number) => i === 0 ? [0, 'Divination'] : x) }), 'Divination'), 'controle: sem o Alaúde, 2 manas não pagam 3');
});
reprovada(RL, 'os dois manas são de UMA cor: com um Wastes só não pago {B}{R} (Terminate); com dois Wastes pago', 'o terreno não ganha a habilidade dada pelo Alaúde: o Wastes só mostra o próprio {T}: {C} (nem aparece o segundo ativar), e o mana restrito de dois nunca entra no pagamento (Lightning Bolt/Divination continuam impagáveis)', () => {
  const e = lute([[0, W]], ['Terminate'], {}); e.por(1, GB); ok(!podeConjurar(e, 'Terminate'), 'um terreno: BB ou RR, não BR');
  const f = lute([[0, W], [0, W]], ['Terminate']); f.por(1, GB); ok(podeConjurar(f, 'Terminate'), 'dois terrenos: um B e outro R');
});
reprovada(RL, 'só para instantâneas e feitiços: não paga criatura (Hill Giant {3}{R} com duas Montanhas) nem artefato (Sol Ring)', 'o terreno não ganha a habilidade dada pelo Alaúde: o Wastes só mostra o próprio {T}: {C} (nem aparece o segundo ativar), e o mana restrito de dois nunca entra no pagamento (Lightning Bolt/Divination continuam impagáveis)', () => {
  ok(!podeConjurar(lute([[0, MT], [0, MT]], [HG]), HG), 'Gigante não: o mana do Alaúde não vale para criatura');
  ok(podeConjurar(lute([[0, IS], [0, IS]], ['Divination']), 'Divination'), 'controle: o feitiço paga com os manas do Alaúde (2 Ilhas = 4);');
  const e = lute([[0, W]], ['Mind Stone', GB]); ok(!podeConjurar(e, GB), 'Urso ({1}{G}) não: um Wastes dá 2 restritos'); ok(!podeConjurar(e, 'Mind Stone'), 'Mind Stone ({2}) não: o mana restrito não paga artefato');
});
reprovada(RL, 'não paga habilidade ativada: Steelbane Hydra ({2}{G}) com Floresta + Wastes não ativa (precisaria dos manas restritos)', 'o terreno não ganha a habilidade dada pelo Alaúde: o Wastes só mostra o próprio {T}: {C} (nem aparece o segundo ativar), e o mana restrito de dois nunca entra no pagamento (Lightning Bolt/Divination continuam impagáveis)', () => {
  const e = lute([[0, FO], [0, W]]); e.por(0, 'Steelbane Hydra', { obj: { marc: { '+1/+1': 2 } } }); e.por(1, 'Sol Ring'); ok(!podeAtivar(e, 'Steelbane Hydra'), 'sem os restritos só há 2 manas');
});
reprovada(RL, 'só os terrenos de QUEM CONTROLA o Alaúde: o oponente com Wastes não paga Counterspell ({U}{U}) com um terreno', 'o terreno não ganha a habilidade dada pelo Alaúde: o Wastes só mostra o próprio {T}: {C} (nem aparece o segundo ativar), e o mana restrito de dois nunca entra no pagamento (Lightning Bolt/Divination continuam impagáveis)', () => {
  const e = lute([[0, MT]], [[0, LB]]); e.por(1, W); naMaoDe(e, 1, CT); M.avancar(e); conj(e, LB); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  let viu = false; for (let g = 0; e.pilha.length && e.perg && g < 6; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')) viu = true; M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); }
  ok(!viu, 'ele não pode pagar UU com um terreno só'); igual(vida(e, 1), 37, 'Bolt resolveu');
});
prova(RL, '{T}: compro uma carta, só com sete ou mais cartas na mão: com 7 compra; com 6 não é oferecida', () => {
  const e = lute([], [GB, HG, SA, LB, 'Divination', 'Sol Ring']); igual(mao(e), 7, 'sete com a Âncora'); ok(podeAtivar(e, RL), 'sete: oferecida'); const g = grim(e); meu(e, RL); igual(mao(e), 8); igual(grim(e), g - 1);
  const f = lute([], [GB, HG, SA, LB, 'Divination']); igual(mao(f), 6); ok(!podeAtivar(f, RL), 'seis: não');
});
prova(RL, 'a habilidade vira o Alaúde: só uma vez por vez (virado, não pode de novo mesmo com a mão cheia)', () => {
  const e = lute([], [GB, HG, SA, LB, 'Divination', 'Sol Ring']); meu(e, RL); igual(mao(e), 8); ok(e.objs[objN(e, 0, RL).id].virada, 'virou'); ok(!podeAtivar(e, RL), 'virado não ativa');
});
prova(RL, 'se a mão cair para seis (jogo uma carta) a compra deixa de ser oferecida', () => {
  const e = lute([[0, W]], [GB, HG, SA, LB, 'Divination', 'Sol Ring']); ok(podeAtivar(e, RL)); e.por(0, 'Mind Stone', { zona: 'mao' }); e.perg = null!; ok(podeAtivar(e, RL), 'oito ainda'); const id = e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === 'Mind Stone')!; M.mover(e, id, 'cemiterio'); M.mover(e, e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === GB)!, 'cemiterio'); e.perg = null!; ok(!podeAtivar(e, RL), 'seis: não');
});

// ---------- Mutilate ----------
const MU = 'Mutilate';
const mut = (swamps: number, campo: any[] = [], wastes = 2) => cena({ campo: [...terr(swamps, SW), ...terr(wastes, W), ...campo], mao: [[0, MU], A] });
prova(MU, '{2}{B}{B} feitiço: custo e cor (precisa de BB)', () => {
  ok(podeConjurar(mut(2), MU), 'dois Pântanos + 2'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(3, W)], mao: [[0, MU], A] }), MU), 'um preto só não'); ok(!podeConjurar(cena({ campo: terr(3, SW), mao: [[0, MU], A] }), MU), 'três não');
  const e = mut(2); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'));
});
prova(MU, 'todas as criaturas ganham -1/-1 por Pântano meu: com 2 Pântanos Hill Giant 3/3 vira 1/1, Serra Angel 4/4 vira 2/2; Urso 2/2 morre', () => {
  const e = mut(2, [[0, HG], [1, SA], [1, GB]]); joga(e, MU); igual(pt(e, objN(e, 0, HG)), [1, 1]); igual(pt(e, objN(e, 1, SA)), [2, 2]); ok(cemit(e, 1).includes(GB), 'Urso dele morreu'); ok(!noCampo(e, 1).includes(GB));
});
prova(MU, 'afeta as MINHAS criaturas também (não só as do oponente)', () => {
  const e = mut(2, [[0, GB], [0, SA]]); joga(e, MU); ok(cemit(e, 0).includes(GB), 'meu Urso morreu'); igual(pt(e, objN(e, 0, SA)), [2, 2]);
});
prova(MU, 'conta só os MEUS Pântanos (calculado na resolução, com eles virados pelo custo): os do oponente não contam', () => {
  const e = mut(2, [[0, SA], [1, SW], [1, SW], [1, SW]]); joga(e, MU); igual(pt(e, objN(e, 0, SA)), [2, 2], 'só -2/-2');
});
prova(MU, 'quatro Pântanos: -4/-4 mata Serra Angel 4/4; Pântano não é criatura e continua', () => {
  const e = cena({ campo: [...terr(4, SW), [1, SA], [1, HG]], mao: [[0, MU], A] }); joga(e, MU); ok(cemit(e, 1).includes(SA) && cemit(e, 1).includes(HG), 'as duas morreram'); igual(noCampo(e, 0).filter(n => n === SW).length, 4, 'meus terrenos ficam');
});
prova(MU, 'terreno com subtipo Swamp conta (Watery Grave é Island Swamp): Pântano + Watery Grave = -2/-2', () => {
  const e = cena({ campo: [[0, SW], [0, 'Watery Grave'], ...terr(2, W), [1, GB], [1, HG]], mao: [[0, MU], A] }); joga(e, MU, (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1);
  ok(cemit(e, 1).includes(GB), 'Urso morreu com -2/-2'); igual(pt(e, objN(e, 1, HG)), [1, 1]);
});
prova(MU, 'dura até o fim do turno: Hill Giant sobrevivente volta a 3/3 no turno seguinte', () => {
  const e = mut(2, [[1, HG]]); joga(e, MU); igual(pt(e, objN(e, 1, HG)), [1, 1]); naPrincipalDele(e); igual(pt(e, objN(e, 1, HG)), [3, 3], 'voltou');
});
prova(MU, 'só quem estava em campo na resolução: criatura que entra depois NÃO leva -N/-N', () => {
  const e = mut(2); joga(e, MU); const n = entra(e, HG, 1); igual(pt(e, n), [3, 3]);
});
prova(MU, 'o -N/-N no poder também: o Gigante 3/3 fica com poder 1 (não só a resistência)', () => {
  const e = mut(2, [[1, HG]]); joga(e, MU); igual(M.poder(e, objN(e, 1, HG)), 1); igual(M.resistencia(e, objN(e, 1, HG)), 1);
});

// ---------- Consuming Corruption ----------
const CC = 'Consuming Corruption';
const cons = (swamps: number, campo: any[] = [], wastes = 0) => cena({ campo: [...terr(swamps, SW), ...terr(wastes, W), ...campo], mao: [[0, CC], A] });
prova(CC, '{B}{B} instantânea: custo e cor', () => {
  ok(podeConjurar(cons(2, [[1, GB]]), CC), 'dois Pântanos'); ok(!podeConjurar(cons(1, [[1, GB]], 1), CC), 'um preto só não'); ok(!podeConjurar(cons(0, [[1, GB]], 3), CC), 'sem preto não');
  const e = cons(2, [[1, GB]]); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant'), 'é instantânea');
});
prova(CC, 'X = Pântanos que EU controlo: com 3 Pântanos dá 3 de dano à criatura alvo (Hill Giant 3/3 morre) e eu ganho 3', () => {
  const e = cons(3, [[1, HG]]); joga(e, CC, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'morreu'); igual(vida(e, 0), 43, '40 + 3');
});
prova(CC, 'dano de verdade na criatura que sobrevive (Serra Angel recebe 3 e fica viva) e a vida é ganha igual', () => {
  const e = cons(3, [[1, SA]]); joga(e, CC, alvoN(e, SA, 1)); ok(noCampo(e, 1).includes(SA), 'Serra viva'); igual(objN(e, 1, SA).dano, 3, '3 de dano'); igual(vida(e, 0), 43);
});
prova(CC, 'os Pântanos do oponente não contam: dois meus e três dele = X 2', () => {
  const e = cons(2, [[1, SA], [1, SW], [1, SW], [1, SW]]); joga(e, CC, alvoN(e, SA, 1)); igual(objN(e, 1, SA).dano, 2); igual(vida(e, 0), 42);
});
prova(CC, 'terreno Island Swamp conta como Pântano (Watery Grave): Pântano + Watery Grave = X 2', () => {
  const e = cena({ campo: [[0, SW], [0, 'Watery Grave'], [1, SA]], mao: [[0, CC], A] }); joga(e, CC, ou(alvoN(e, SA, 1), (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1)); igual(objN(e, 1, SA).dano, 2); igual(vida(e, 0), 42);
});
prova(CC, 'alvo: criatura OU planeswalker, de qualquer controlador; jogador e terreno não', () => {
  const e = cons(2, [[1, GB], [0, HG], [1, 'Garruk, Primal Hunter'], [1, FO]]); const l: string[] = []; joga(e, CC, ou(noAlvo(e, l), alvoN(e, GB, 1)));
  ok(l.includes(GB) && l.includes(HG) && l.includes('Garruk, Primal Hunter'), 'criaturas e planeswalker: ' + l); ok(!l.includes(FO) && !l.includes('j0') && !l.includes('j1'), 'terreno e jogador não: ' + l);
});
prova(CC, 'planeswalker alvo perde lealdade igual ao dano: Garruk com 5 de lealdade e dois Pântanos fica com 3; ganho 2', () => {
  const e = cena({ campo: [...terr(2, SW), [1, 'Garruk, Primal Hunter', { obj: { marc: { loyalty: 5 } } }]], mao: [[0, CC], A] }); joga(e, CC, alvoN(e, 'Garruk, Primal Hunter', 1)); igual((objN(e, 1, 'Garruk, Primal Hunter').marc as any).loyalty, 3); igual(vida(e, 0), 42);
});
prova(CC, 'a vida ganha é X (não o dano real): criatura minha mirada também me dá X (Gigante meu morre, ganho 3)', () => {
  const e = cons(3, [[0, HG]]); joga(e, CC, alvoN(e, HG, 0)); ok(cemit(e, 0).includes(HG)); igual(vida(e, 0), 43);
});
prova(CC, 'alvo que sai antes da resolução: a mágica anulada e eu NÃO ganho vida (Counterspell do oponente na mágica)', () => {
  const e = cons(2, [[1, GB]]); e.por(1, IS); e.por(1, IS); naMaoDe(e, 1, CT); M.avancar(e); conj(e, CC); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.o !== undefined);
  for (let g = 0; e.pilha.length && e.perg && g < 8; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT) : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar')); }
  igual(vida(e, 0), 40, 'sem ganho'); ok(noCampo(e, 1).includes(GB), 'Urso intacto');
});
prova(CC, 'instantânea: posso conjurar no turno do oponente', () => {
  const e = cons(2, [[1, GB]]); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar');
  ok(e.perg && e.perg.j === 0 && e.turno.ativo === 1, 'prioridade minha'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CC), 'oferecida');
});

// ---------- Dawn of Hope ----------
const DH = 'Dawn of Hope';
const alvorada = (campo: any[] = [], mao_: any[] = [], extra: any = {}) => cena({ campo: [[0, DH], ...campo], mao: [...mao_, A], ...extra });
const paga = (v: boolean) => (p: any) => (p.tipo === 'aMenosQuePagar' || p.tipo === 'talvez') ? p.ops.findIndex((o: any) => v ? (o.a === 'pagar' || o.a === 'sim') : (o.a === 'naoPagar' || o.a === 'nao')) : -1;
prova(DH, '{1}{W} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, DH], A] }), DH), 'W + 1'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, DH], A] }), DH), 'sem branco não'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, DH], A] }), DH), 'um não');
  const e = cena({ campo: terr(2, PL), mao: [[0, DH], A] }); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Enchantment'));
});
prova(DH, 'ganho vida (Soul Warden vê criatura entrar): posso pagar {2} e compro uma carta', () => {
  const e = alvorada([[0, 'Soul Warden'], ...terr(2, W)]); const m = mao(e); const v = vida(e, 0); entra(e, GB, 0, paga(true)); igual(vida(e, 0), v + 1, 'ganhou 1 do Guardião');
  igual(mao(e), m + 1, 'comprou 1'); igual(e.campo.filter((i: number) => e.objs[i].n === W && e.objs[i].virada).length, 2, 'gastou os dois manas');
});
prova(DH, 'recuso pagar: não compro e não gasto mana', () => {
  const e = alvorada([[0, 'Soul Warden'], ...terr(2, W)]); const m = mao(e); entra(e, GB, 0, paga(false)); igual(mao(e), m, 'sem compra'); igual(e.campo.filter((i: number) => e.objs[i].n === W && e.objs[i].virada).length, 0);
});
prova(DH, 'sem os {2} disponíveis não compro (um Wastes só)', () => {
  const e = alvorada([[0, 'Soul Warden'], [0, W]]); const m = mao(e); entra(e, GB, 0, paga(true)); igual(mao(e), m, 'sem compra'); igual(vida(e, 0), 41, 'a vida foi ganha mesmo assim');
});
prova(DH, 'uma compra por EVENTO de ganhar vida, não por ponto: Consuming Corruption (3 Pântanos) dá 3 de vida e compra só uma', () => {
  const e = alvorada([...terr(3, SW), ...terr(2, W), [1, HG]], [[0, CC]]); const m = mao(e); joga(e, CC, ou(alvoN(e, HG, 1), paga(true))); igual(vida(e, 0), 43, 'ganhou 3'); igual(mao(e), m - 1 + 1, 'uma carta comprada (CC saiu da mão)');
});
prova(DH, 'cada ganho de vida é um gatilho: dois Soul Wardens com duas criaturas = duas oportunidades de comprar', () => {
  const e = alvorada([[0, 'Soul Warden'], ...terr(4, W)]); const m = mao(e); entra(e, GB, 0, paga(true)); entra(e, 'Wall of Omens', 0, paga(true)); igual(mao(e), m + 2 + 1, 'duas pagas + o Wall of Omens compra 1 ao entrar');
});
prova(DH, 'só quando EU ganho vida: vida do oponente (Soul Warden dele) não dispara', () => {
  const e = alvorada([...terr(2, W), [1, 'Soul Warden']]); const m = mao(e); let perguntou = false; entra(e, GB, 1, (p: any) => { if (p.tipo === 'aMenosQuePagar' || p.tipo === 'talvez') perguntou = true; return -1; }); ok(!perguntou, 'não perguntou'); igual(mao(e), m); igual(vida(e, 1), 41);
});
prova(DH, 'perder vida não dispara (Lightning Bolt em mim)', () => {
  const e = alvorada([[0, MT], ...terr(2, W)], []); naMaoDe(e, 1, LB); e.por(1, MT); let perguntou = false; const m = mao(e);
  e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && g < 6; g++) { if (e.perg.tipo === 'aMenosQuePagar' || e.perg.tipo === 'talvez') perguntou = true; if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB)) { conj(e, LB); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 0); } else M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); if (vida(e, 0) < 40) break; }
  resolveTudo(e); ok(vida(e, 0) < 40, 'levei dano'); ok(!perguntou); igual(mao(e), m);
});
const soldado = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n !== 'Treasure');
prova(DH, '{3}{W}: crio uma ficha 1/1 branca Soldado com vínculo de vida', () => {
  const e = alvorada([[0, PL], ...terr(3, W)]); meu(e, DH); const s = soldado(e); igual(s.length, 1, 'uma ficha'); igual(pt(e, s[0]), [1, 1]); ok(M.dadoDe(e, s[0]).sub.includes('Soldier'), 'Soldado'); ok(M.temTipo(e, s[0], 'Creature')); ok(kwv(e, s[0]), 'vínculo de vida'); igual(String(M.dadoDe(e, s[0]).cores || ''), 'W');
});
const kwv = (e: any, o: any) => M.temKw(e, o, 'vinculoVida');
prova(DH, 'a habilidade custa {3}{W}: sem branco ou com três manas não é oferecida; com oito manas faço duas', () => {
  ok(!podeAtivar(alvorada(terr(4, W)), DH), 'sem branco'); ok(!podeAtivar(alvorada([[0, PL], ...terr(2, W)]), DH), 'três não');
  const e = alvorada(terr(8, PL)); meu(e, DH); meu(e, DH); igual(soldado(e).length, 2, 'duas fichas');
});
prova(DH, 'sem restrição de momento: posso criar o Soldado no turno do oponente', () => {
  const e = alvorada([[0, PL], ...terr(3, W)]); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar');
  ok(e.perg && e.perg.j === 0 && e.turno.ativo === 1, 'prioridade minha no turno dele'); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DH), 'ativar oferecido');
});
prova(DH, 'o Soldado de vínculo de vida me faz ganhar 1 ao causar dano — e isso dispara Dawn of Hope (posso pagar {2} e comprar)', () => {
  const e = alvorada([[0, PL], ...terr(5, W)]); meu(e, DH); const s = soldado(e)[0]; s.doente = false; const m = mao(e); const v = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); andaAte(e, 'principal2', paga(true)); igual(vida(e, 0), v + 1, 'ganhei 1'); igual(vida(e, 1), 39); igual(mao(e), m + 1, 'comprei');
});
