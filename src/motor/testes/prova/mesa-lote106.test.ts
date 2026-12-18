// src/motor/testes/prova/mesa-lote106.test.ts — T69 lote 106: as 10 cartas mais jogadas do EDHREC ainda sem prova (Neoform a Thirsting Roots).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', SR = 'Sol Ring', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';

// ---- Neoform
const NF = 'Neoform', MH = 'Manglehorn', LE = 'Llanowar Elves';
prova('Neoform', '{U}{G}; feitiço; sem criatura minha para sacrificar não se conjura', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, FO], [0, GB]], mao: [[0, NF], A] }), NF), 'com criatura e {U}{G}: conjura');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, FO]], mao: [[0, NF], A] }), NF), 'sem criatura: o custo adicional não se paga');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, FO], [1, GB]], mao: [[0, NF], A] }), NF), 'criatura do oponente não serve');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], [0, GB]], mao: [[0, NF], A] }), NF), 'sem {G}');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, GB]], mao: [[0, NF], A] }), NF), 'sem {U}');
});
prova('Neoform', 'sacrifica criatura de valor 2: busca criatura de valor 3 (e só ela), põe no campo com um marcador +1/+1', () => {
  const e = cena({ campo: [[0, IS], [0, FO], [0, GB]], mao: [[0, NF], A] }); noGrim(e, MH); noGrim(e, DM); noGrim(e, HG); const g = grim(e);
  joga(e, NF);
  ok(cemit(e).includes(GB), 'Grizzly sacrificado'); ok(cemit(e).includes(NF), 'Neoform no cemitério');
  const o = objN(e, 0, MH); igual(marc(o), 1, 'um marcador +1/+1'); igual(pt(e, o), [3, 3], '2/2 com o marcador');
  igual(grim(e), g - 1, 'saiu uma do grimório'); ok(!noCampo(e).includes(HG) && !noCampo(e).includes(DM), 'as de outro valor ficam');
});
prova('Neoform', 'a criatura entra de verdade no campo: o gatilho de entrada dela dispara (Manglehorn destrói o artefato)', () => {
  const e = cena({ campo: [[0, IS], [0, FO], [0, GB], [1, SR]], mao: [[0, NF], A] }); noGrim(e, MH); joga(e, NF, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SR) : -1);
  ok(noCampo(e, 0).includes(MH), 'Manglehorn entrou'); ok(!noCampo(e, 1).includes(SR), 'o gatilho destruiu o Sol Ring'); ok(cemit(e, 1).includes(SR));
});
prova('Neoform', 'valor do sacrificado + 1: criatura de valor 1 busca valor 2; ficha (valor 0) busca valor 1', () => {
  const a = cena({ campo: [[0, IS], [0, FO], [0, LE]], mao: [[0, NF], A] }); noGrim(a, GB); noGrim(a, MH); noGrim(a, 'Ornithopter'); joga(a, NF);
  ok(noCampo(a, 0).includes(GB), 'valor 1 → valor 2 (Grizzly)'); ok(!noCampo(a, 0).includes(MH)); igual(marc(objN(a, 0, GB)), 1);
  const b = cena({ campo: [[0, IS], [0, FO], [0, 'Ornithopter']], mao: [[0, NF]] }); noGrim(b, LE); noGrim(b, GB); joga(b, NF);
  ok(noCampo(b, 0).includes(LE), 'Ornithopter valor 0 → valor 1 (Llanowar Elves)'); igual(marc(objN(b, 0, LE)), 1);
});
prova('Neoform', 'sem criatura do valor certo no grimório: o sacrifício acontece e nada entra', () => {
  const e = cena({ campo: [[0, IS], [0, FO], [0, GB]], mao: [[0, NF], A] }); noGrim(e, HG); noGrim(e, DM); const g = grim(e);
  joga(e, NF); ok(cemit(e).includes(GB), 'sacrificou'); igual(noCampo(e, 0).filter(n => n === HG || n === DM).length, 0, 'nada entrou'); igual(grim(e), g, 'grimório igual');
});
prova('Neoform', 'com duas criaturas, escolho qual sacrificar; o valor dela define a busca', () => {
  const e = cena({ campo: [[0, IS], [0, FO], [0, GB], [0, HG]], mao: [[0, NF], A] }); noGrim(e, MH); noGrim(e, DM); noGrim(e, 'Serra Angel'); 
  joga(e, NF, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === GB));
  ok(cemit(e).includes(GB) && noCampo(e, 0).includes(HG), 'Grizzly sacrificado, Hill Giant fica'); ok(noCampo(e, 0).includes(MH), 'valor 3');
});
prova('Neoform', 'só criatura (carta que não é criatura de valor certo não vem); o oponente não é afetado', () => {
  const e = cena({ campo: [[0, IS], [0, FO], [0, GB]], mao: [[0, NF], A] }); noGrim(e, 'Mind Stone'); noGrim(e, 'Divination'); const g1 = grim(e, 1); const m1 = mao(e, 1);
  joga(e, NF); ok(!noCampo(e, 0).includes('Mind Stone') && !noCampo(e, 0).includes('Divination'), 'não-criatura de valor 2/3 não entra'); igual(grim(e, 1), g1); igual(mao(e, 1), m1);
});

// ---- Manamorphose
const MM = 'Manamorphose';
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
const cores = (cs: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'escolha') return -1; const c = cs[k++]; return p.ops.findIndex((o: any) => o.v === c); }; };
const reserva = (e: any) => { const r = e.jogs[0].reserva; return Object.fromEntries(Object.entries(r).filter(([, v]) => (v as number) > 0)); };
prova('Manamorphose', '{1}{R/G}, instantânea: custa dois (paga com Mountain+Forest ou com dois de Floresta/Montanha); sem {R} nem {G} não conjura', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, SW]], mao: [[0, MM], A] }), MM), '{R} + {B} genérico');
  ok(podeConjurar(cena({ campo: [[0, FO], [0, IS]], mao: [[0, MM], A] }), MM), '{G} híbrido');
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, IS]], mao: [[0, MM], A] }), MM), 'sem vermelho nem verde');
  ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, MM], A] }), MM), 'só um terreno');
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, MM], A] }); const o = e.por(0, MM, { zona: 'mao' }); ok(M.temTipo(e, o, 'Instant'), 'instantânea');
});
prova('Manamorphose', 'adiciona duas manas de qualquer combinação de cores: duas da mesma cor', () => {
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, MM], A] }); joga(e, MM, cor('U')); igual(reserva(e), { U: 2 }, 'UU');
});
prova('Manamorphose', 'duas cores diferentes (a escolha é por mana)', () => {
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, MM], A] }); joga(e, MM, cores(['W', 'B'])); igual(reserva(e), { W: 1, B: 1 }, 'W e B');
  const f = cena({ campo: [[0, FO], [0, MT]], mao: [[0, MM], A] }); joga(f, MM, cores(['R', 'G'])); igual(reserva(f), { R: 1, G: 1 });
});
prova('Manamorphose', 'compra uma carta (o saldo da mão é zero: gasta ela mesma, compra uma)', () => {
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, MM], A] }); const m = mao(e), g = grim(e); joga(e, MM, cor('G'));
  igual(mao(e), m - 1 + 1, 'saiu a Manamorphose, entrou uma'); igual(grim(e), g - 1); ok(cemit(e).includes(MM), 'vai ao cemitério');
});
prova('Manamorphose', 'a mana serve para pagar mágica com a combinação certa; e some no fim da etapa', () => {
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, MM], [0, DV], A] }); joga(e, MM, cores(['U', 'U']));
  e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DV) === false, 'Divination {2}{U} precisa de três: só tenho duas');
  const f = cena({ campo: [[0, MT], [0, MT], [0, MT]], mao: [[0, MM], [0, DV], A] }); f.por(0, 'Manamorphose', { zona: 'mao' }); // terceiro terreno paga genérico
  joga(f, MM, cores(['U', 'U'])); ok(ofertas(f, 'conjurar').includes(DV), 'UU na reserva + um Montanha paga {2}{U}');
});

// ---- Kiora, Behemoth Beckoner
const KB = 'Kiora, Behemoth Beckoner', HC = 'Craven Giant';
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
prova('Kiora, Behemoth Beckoner', '{2}{G/U}: planeswalker lendária Kiora com lealdade 7; paga com verde ou com azul', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, SW], [0, SW]], mao: [[0, KB], A] }), KB), '{G}');
  ok(podeConjurar(cena({ campo: [[0, IS], [0, SW], [0, SW]], mao: [[0, KB], A] }), KB), '{U}');
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, MT]], mao: [[0, KB], A] }), KB), 'sem verde nem azul');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, KB], A] }), KB), 'só dois terrenos');
  const e = cena({ campo: [[0, FO], [0, SW], [0, SW]], mao: [[0, KB], A] }); joga(e, KB); const o = objN(e, 0, KB);
  ok(M.temTipo(e, o, 'Planeswalker'), 'planeswalker'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária'); igual(lo(e, KB), 7, 'lealdade 7');
});
prova('Kiora, Behemoth Beckoner', 'criatura com poder 4 ou mais que entra sob meu controle: compro uma carta', () => {
  const e = cena({ campo: [pw(KB, 7)], mao: [A] }); const o = entra(e, HC, 0); igual(M.poder(e, o), 4, 'poder exatamente 4'); igual(mao(e), 1 + 1, 'comprou uma (Ornithopter + 1)');
  const f = cena({ campo: [pw(KB, 7)], mao: [A] }); entra(f, DM); igual(mao(f), 2, 'poder 6 também compra');
});
prova('Kiora, Behemoth Beckoner', 'poder 3 ou menos não compra (Hill Giant 3/3, Grizzly 2/2)', () => {
  const e = cena({ campo: [pw(KB, 7)], mao: [A] }); entra(e, HG); entra(e, GB); igual(mao(e), 1, 'nenhuma compra');
});
prova('Kiora, Behemoth Beckoner', 'criatura do oponente com poder 4+ não faz comprar; só as minhas', () => {
  const e = cena({ campo: [pw(KB, 7)], mao: [A] }); const m = mao(e); entra(e, DM, 1); igual(mao(e), m, 'não comprou'); igual(mao(e, 1), 0 + 0, 'oponente também não');
});
prova('Kiora, Behemoth Beckoner', 'cada criatura grande dispara uma vez: duas entradas, duas compras', () => {
  const e = cena({ campo: [pw(KB, 7)], mao: [A] }); entra(e, DM); entra(e, HC); igual(mao(e), 3);
});
prova('Kiora, Behemoth Beckoner', '−1: desvira uma permanente alvo (terreno virado meu); lealdade 7 → 6; paga mágica com ele', () => {
  const e = cena({ campo: [pw(KB, 7), [0, FO, { virada: true }], [0, FO, { virada: true }]], mao: [A] });
  meu(e, KB, alvoN(e, FO)); igual(lo(e, KB), 6, 'lealdade 6'); igual(e.campo.filter((i: number) => e.objs[i].n === FO && !e.objs[i].virada).length, 1, 'um desvirou');
});
prova('Kiora, Behemoth Beckoner', '−1 alcança qualquer permanente: criatura virada minha, e a do oponente', () => {
  const e = cena({ campo: [pw(KB, 7), [0, GB, { virada: true }], [1, HG, { virada: true }]], mao: [A] }); meu(e, KB, alvoN(e, HG, 1)); ok(!objN(e, 1, HG).virada, 'do oponente desvirou'); ok(objN(e, 0, GB).virada, 'a minha ficou virada');
  const f = cena({ campo: [pw(KB, 7), [0, GB, { virada: true }]], mao: [A] }); meu(f, KB, alvoN(f, GB, 0)); ok(!objN(f, 0, GB).virada, 'criatura minha');
});
prova('Kiora, Behemoth Beckoner', 'uma ativação de lealdade por turno; a lealdade vai a 0 e ela morre', () => {
  const e = cena({ campo: [pw(KB, 7), [0, FO, { virada: true }]], mao: [A] }); meu(e, KB, alvoN(e, FO)); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KB), 'segunda no mesmo turno não é oferecida');
  const f = cena({ campo: [pw(KB, 1), [0, FO, { virada: true }]], mao: [A] }); meu(f, KB, alvoN(f, FO)); ok(!noCampo(f).includes(KB), 'lealdade 0 vai ao cemitério'); ok(cemit(f).includes(KB));
});

// ---- Arcane Bombardment
const AB = 'Arcane Bombardment';
const sim = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const nao = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const emOp = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const cenaAB = (cem: string[], mana = 3, m: any[] = [[0, DV], A]) => { const e = cena({ campo: [[0, AB], ...terr(mana, IS)], mao: m }); for (const n of cem) e.por(0, n, { zona: 'cemiterio' }); return e; };
prova('Arcane Bombardment', '{4}{R}{R}, encantamento; precisa dos dois {R}', () => {
  ok(podeConjurar(cena({ campo: [...terr(6, MT)], mao: [[0, AB], A] }), AB), 'seis terrenos com RR');
  ok(!podeConjurar(cena({ campo: [...terr(5, MT)], mao: [[0, AB], A] }), AB), 'cinco não bastam');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(5, IS)], mao: [[0, AB], A] }), AB), 'só um {R}');
  const e = cena({ campo: [...terr(6, MT)], mao: [[0, AB], A] }); joga(e, AB); ok(M.temTipo(e, objN(e, 0, AB), 'Enchantment'), 'encantamento');
});
prova('Arcane Bombardment', 'primeira mágica instantânea/feitiço do turno: exilo uma do cemitério e conjuro a cópia de graça (Bolt copiado no oponente)', () => {
  const e = cenaAB([LB]); const m = mao(e); joga(e, DV, ou(sim, emOp));
  igual(vida(e, 1), 37, 'o Bolt copiado causou 3 ao oponente'); ok(exil(e).includes(LB), 'o original ficou exilado'); ok(!cemit(e).includes(LB), 'saiu do cemitério');
  ok(cemit(e).includes(DV), 'a mágica que conjurei fica no cemitério'); igual(mao(e), m - 1 + 2, 'Divination resolveu'); igual(e.jogs[0].vida, 40);
});
prova('Arcane Bombardment', 'é uma cópia: não paga custo de mana e a cópia não vai ao cemitério', () => {
  const e = cenaAB([LB], 3); joga(e, DV, ou(sim, emOp)); igual(e.campo.filter((i: number) => e.objs[i].zona === 'campo' && !e.objs[i].virada && e.objs[i].n === IS).length, 0, 'gastei só os 3 do Divination'); 
  igual(cemit(e).filter(n => n === LB).length, 0, 'sem Bolt no cemitério (cópia some)'); igual(exil(e).filter(n => n === LB).length, 1);
});
prova('Arcane Bombardment', 'posso recusar conjurar a cópia: a carta ainda é exilada e nada acontece', () => {
  const e = cenaAB([LB]); joga(e, DV, nao); ok(exil(e).includes(LB), 'exilada mesmo assim'); igual(vida(e, 1), 40, 'sem dano'); igual(vida(e, 0), 40);
});
prova('Arcane Bombardment', 'a mágica que disparou é excluída: com só ela no cemitério depois de resolver, nada é exilado', () => {
  const e = cenaAB([]); joga(e, DV, ou(sim, emOp)); igual(exil(e).length, 0, 'nada exilado'); ok(cemit(e).includes(DV), 'Divination fica no cemitério');
  const f = cenaAB(['Hill Giant', 'Grizzly Bears']); joga(f, DV, ou(sim, emOp)); igual(exil(f).length, 0, 'criaturas no cemitério não contam'); igual(cemit(f).length, 3);
});
prova('Arcane Bombardment', 'só instantâneas e feitiços do cemitério: aleatória entre as duas elegíveis, uma só é exilada', () => {
  const vistos = new Set<string>();
  for (let s = 0; s < 12; s++) {
    const e = cenaAB([LB, 'Brainstorm', HG]); for (let i = 0; i < s; i++) M.embaralhar(e, e.jogs[1].zonas.grimorio); joga(e, DV, ou(nao));
    const ex = exil(e); igual(ex.length, 1, 'uma só exilada'); ok(ex[0] === LB || ex[0] === 'Brainstorm', 'a criatura não é elegível: ' + ex); ok(cemit(e).includes(HG)); vistos.add(ex[0]);
  }
  ok(vistos.size === 2, 'a escolha é aleatória: as duas aparecem em 12 jogos (' + [...vistos] + ')');
});
prova('Arcane Bombardment', 'só a primeira do turno: a segunda mágica não dispara', () => {
  const e = cenaAB([LB, 'Brainstorm'], 6, [[0, DV], [0, DV], A]); joga(e, DV, ou(nao)); igual(exil(e).length, 1, 'primeira disparou'); joga(e, DV, ou(nao)); igual(exil(e).length, 1, 'segunda não'); igual(cemit(e).filter(n => n === DV).length, 2);
});
prova('Arcane Bombardment', 'criatura e artefato não disparam; só instantânea/feitiço', () => {
  const e = cenaAB([LB], 3, [[0, GB], A]); e.por(0, FO); e.por(0, FO); joga(e, GB, ou(nao)); igual(exil(e).length, 0, 'criatura não dispara');
  const f = cenaAB([LB], 3, [[0, SR], A]); joga(f, SR, ou(nao)); igual(exil(f).length, 0, 'Sol Ring não dispara');
});
prova('Arcane Bombardment', 'se a primeira do turno foi criatura, a primeira INSTANTÂNEA/FEITIÇO (a segunda mágica) ainda dispara', () => {
  const e = cenaAB([LB], 4, [[0, GB], [0, DV], A]); e.por(0, FO); e.por(0, FO); joga(e, GB, ou(nao)); igual(exil(e).length, 0); joga(e, DV, ou(nao)); igual(exil(e).length, 1, 'Divination foi a primeira instantânea/feitiço');
});
prova('Arcane Bombardment', 'só minhas mágicas: a do oponente não dispara (nem exila do meu cemitério)', () => {
  const e = cenaAB([LB], 3, [A]); e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); 
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); ok(k >= 0, 'oponente pode conjurar'); M.responder(e, k, (x: any) => x.pilha.length > 0);
  const l: string[] = []; andaAte(e, 'final', (p: any) => { l.push(p.tipo); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1; });
  ok(!exil(e).length, 'nada exilado: ' + exil(e) + l);
});
const proxTurno = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
prova('Arcane Bombardment', 'no turno seguinte a primeira dispara de novo', () => {
  const e = cenaAB([LB, 'Brainstorm'], 6, [[0, DV], [0, DV], A]); joga(e, DV, ou(nao)); igual(exil(e).length, 1);
  proxTurno(e); joga(e, DV, ou(nao)); igual(exil(e).length, 2, 'segundo turno dispara outra vez');
});
prova('Arcane Bombardment', 'copio TODAS as cartas exiladas por ela (as de turnos anteriores também) e escolho quantas conjurar', () => {
  const e = cenaAB([LB], 6, [[0, DV], [0, DV], A]); joga(e, DV, nao); ok(exil(e).includes(LB)); igual(vida(e, 1), 40, 'recusei a cópia do primeiro turno');
  e.por(0, 'Shock', { zona: 'cemiterio' }); proxTurno(e); const oferecidas: string[] = [];
  joga(e, DV, (p: any) => { if (p.tipo === 'jogar') { oferecidas.push(p.ops.map((o: any) => o.a === 'jogar' ? e.objs[o.id].n : o.a).join(',')); const k = p.ops.findIndex((o: any) => o.a === 'jogar' && e.objs[o.id].n === LB); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); } return emOp(p); });
  ok(oferecidas.length >= 1 && oferecidas[0].includes(LB), 'a cópia do Bolt do turno anterior é oferecida: ' + oferecidas); igual(vida(e, 1), 37, 'Bolt copiado causou 3'); igual(exil(e).length, 2, 'Shock também foi exilado agora');
});
prova('Arcane Bombardment', 'posso conjurar várias cópias de uma vez (qualquer número)', () => {
  const e = cenaAB([LB], 6, [[0, DV], [0, DV], A]); joga(e, DV, nao); e.por(0, 'Shock', { zona: 'cemiterio' }); proxTurno(e);
  joga(e, DV, ou(sim, emOp)); igual(vida(e, 1), 40 - 3 - 2, 'Bolt (3) e Shock (2) copiados');
});

// ---- Escape to the Wilds
const EW = 'Escape to the Wilds';
const cenaEW = (extra: any[] = [], topo = [MT, FO, HG, LB, DV], grimorio = 30) => { const e = cena({ campo: [...terr(3, MT), ...terr(2, FO), ...extra], mao: [[0, EW], A], grimorio }); for (const n of [...topo].reverse()) noGrim(e, n); return e; };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const jogaTerreno = (e: any, n: string) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); };
const oferta = (e: any, a: string, n: string) => ofertas(e, a).includes(n);
prova('Escape to the Wilds', '{3}{R}{G}, feitiço: exilo as cinco de cima do grimório (viradas para cima)', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, MT), ...terr(2, FO)], mao: [[0, EW], A] }), EW), 'RG + 3');
  ok(!podeConjurar(cena({ campo: [...terr(5, MT)], mao: [[0, EW], A] }), EW), 'sem {G}'); ok(!podeConjurar(cena({ campo: [...terr(5, FO)], mao: [[0, EW], A] }), EW), 'sem {R}'); ok(!podeConjurar(cena({ campo: [...terr(4, MT), [0, FO]], mao: [[0, EW], A] }), EW) === false, 'RG + 3 com 5 terrenos');
  const e = cenaEW(); const g = grim(e); joga(e, EW); igual(exil(e), [MT, FO, HG, LB, DV], 'as cinco do topo, na ordem'); igual(grim(e), g - 5); ok(cemit(e).includes(EW));
});
prova('Escape to the Wilds', 'posso jogar terreno exilado; terreno adicional: com o terreno do turno já jogado ainda jogo um, e não dois', () => {
  const e = cenaEW(); joga(e, EW); e.jogs[0].terrenos = 1; jogaTerreno(e, MT); ok(noCampo(e, 0).filter(n => n === MT).length === 4, 'Mountain do exílio entrou'); 
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'um só adicional: o Forest já não pode');
});
prova('Escape to the Wilds', 'com o terreno normal ainda por jogar: duas jogadas de terreno neste turno, de qualquer lugar (exílio e mão)', () => {
  const e = cenaEW(); e.por(0, PL, { zona: 'mao' }); e.turno.feito = false; joga(e, EW); jogaTerreno(e, MT); jogaTerreno(e, FO); e.perg = null!; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'a terceira não'); igual(noCampo(e, 0).filter(n => n === FO).length, 3);
  const f = cenaEW(); f.por(0, PL, { zona: 'mao' }); f.turno.feito = false; joga(f, EW); jogaTerreno(f, PL); jogaTerreno(f, MT); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'mão + exílio: dois no total');
});
prova('Escape to the Wilds', 'o terreno adicional vale só neste turno: no meu próximo turno só um', () => {
  const e = cenaEW(); e.por(0, PL, { zona: 'mao' }); e.por(0, PL, { zona: 'mao' }); e.por(0, PL, { zona: 'mao' }); joga(e, EW); proximoMeu(e);
  e.perg = null!; M.avancar(e); jogaTerreno(e, PL); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'só um no turno seguinte (inclusive do exílio)');
});
prova('Escape to the Wilds', 'conjuro mágicas exiladas pagando o custo normal (Lightning Bolt, Hill Giant, Divination)', () => {
  const e = cenaEW([...terr(3, MT), ...terr(6, IS)]); joga(e, EW);
  ok(oferta(e, 'conjurar', LB), 'Bolt do exílio'); ok(oferta(e, 'conjurar', HG), 'Hill Giant do exílio'); ok(oferta(e, 'conjurar', DV), 'Divination do exílio');
  joga(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 1), 37, 'Bolt do exílio causou 3'); ok(cemit(e).includes(LB), 'vai ao cemitério');
  e.perg = null!; M.avancar(e); ok(oferta(e, 'conjurar', HG), 'Hill Giant ainda: ' + JSON.stringify(e.perg.ops.map((o: any) => o.a + (e.objs[o.id]?.n || '')))); joga(e, HG); ok(noCampo(e, 0).includes(HG), 'Hill Giant entrou'); const m = mao(e); joga(e, DV); igual(mao(e), m + 2);
});
prova('Escape to the Wilds', 'sem mana não conjuro (preciso pagar): sem terrenos sobrando, nada de mágica exilada', () => {
  const e = cenaEW(); joga(e, EW); ok(!oferta(e, 'conjurar', HG) && !oferta(e, 'conjurar', LB), 'cinco terrenos virados');
});
prova('Escape to the Wilds', 'a permissão dura até o fim do meu PRÓXIMO turno: ainda posso jogar no turno seguinte', () => {
  const e = cenaEW([...terr(9, IS)]); joga(e, EW); proximoMeu(e); e.turno.feito = false; ok(oferta(e, 'conjurar', HG), 'Hill Giant ainda jogável'); ok(oferta(e, 'conjurar', LB)); ok(oferta(e, 'terreno', MT), 'terreno ainda');
});
prova('Escape to the Wilds', 'depois do fim do meu próximo turno, as cartas ficam exiladas para sempre', () => {
  const e = cenaEW([...terr(9, IS)]); joga(e, EW); proximoMeu(e); proximoMeu(e); e.turno.feito = false; igual(exil(e).length, 5, 'continuam no exílio');
  ok(!oferta(e, 'conjurar', HG) && !oferta(e, 'conjurar', LB) && !oferta(e, 'conjurar', DV), 'sem permissão'); ok(!oferta(e, 'terreno', MT), 'nem terreno');
});
prova('Escape to the Wilds', 'o oponente não joga as minhas cartas exiladas (nem terreno, nem mágica)', () => {
  const e = cenaEW(); joga(e, EW); for (let i = 0; i < 5; i++) e.por(1, MT); e.turno.ativo = 1; e.jogs[1].terrenos = 0; e.perg = null!; M.avancar(e);
  const ops = (M as any).opcoesPrioridade(e, 1).filter((o: any) => ['conjurar', 'terreno'].includes(o.a));
  ok((M as any).opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].zona === 'exilio'), 'controle: eu vejo as minhas');
  ok(!ops.some((o: any) => e.objs[o.id].zona === 'exilio'), 'o oponente não vê as minhas cartas exiladas: ' + ops.map((o: any) => e.objs[o.id].n));
});
prova('Escape to the Wilds', 'grimório com menos de cinco: exilo só as que tem', () => {
  const e = cenaEW([], [MT, FO, HG], 0); igual(grim(e), 3, 'só três'); joga(e, EW); igual(exil(e).length, 3); igual(grim(e), 0);
});


// ---- Dictate of the Twin Gods
const DT = 'Dictate of the Twin Gods';
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const bolt = (e: any, alvo: (p: any) => number) => joga(e, LB, alvo);
prova('Dictate of the Twin Gods', '{3}{R}{R}, encantamento com lampejo: pode ser conjurado em qualquer momento (na pilha do oponente, ou no turno dele)', () => {
  const e = cena({ campo: [...terr(5, MT)], mao: [[0, DT], A] }); const o = e.por(0, DT, { zona: 'mao' }); ok(M.temTipo(e, o, 'Enchantment'), 'encantamento'); ok(M.temKw(e, o, 'lampejo'), 'lampejo');
  ok(!podeConjurar(cena({ campo: [...terr(4, MT)], mao: [[0, DT], A] }), DT), 'quatro terrenos não bastam');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(4, IS)], mao: [[0, DT], A] }), DT), 'só um {R}');
  const f = cena({ campo: [...terr(5, MT)], mao: [[0, DT], A] }); f.turno.ativo = 1; f.perg = null!; M.avancar(f); ok(f.perg.ops.some((x: any) => x.a === 'conjurar' && f.objs[x.id].n === DT), 'no turno do oponente');
});
prova('Dictate of the Twin Gods', 'dano a jogador dobrado: Lightning Bolt (3) causa 6', () => {
  const e = cena({ campo: [[0, DT], ...terr(1, MT)], mao: [[0, LB], A] }); bolt(e, alvoJ(1)); igual(vida(e, 1), 34, '40 − 6'); igual(vida(e, 0), 40);
});
prova('Dictate of the Twin Gods', 'dano a criatura dobrado: Bolt causa 6 e mata a Giant Spider 2/4 (sem Dictate ela sobrevive com 3)', () => {
  const e = cena({ campo: [[0, DT], ...terr(1, MT), [1, 'Giant Spider']], mao: [[0, LB], A] }); bolt(e, alvoN(e, 'Giant Spider')); ok(!noCampo(e, 1).includes('Giant Spider'), 'Giant Spider (2/4) morre com 6'); 
  const f = cena({ campo: [[0, 'Mind Stone'], ...terr(1, MT), [1, 'Giant Spider']], mao: [[0, LB], A] }); bolt(f, alvoN(f, 'Giant Spider')); ok(noCampo(f, 1).includes('Giant Spider'), 'sem Dictate: 3 de dano não mata o 2/4'); 
});
prova('Dictate of the Twin Gods', 'sem o Dictate o dano é simples (controle)', () => {
  const e = cena({ campo: [...terr(1, MT)], mao: [[0, LB], A] }); bolt(e, alvoJ(1)); igual(vida(e, 1), 37);
});
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const oponenteConjura = (e: any, nome: string, alvo = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 2; i++) e.por(1, MT); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = alvo(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.pilha.length && e.perg && g < 20; g++) { if (e.perg.tipo !== 'acao') { M.responder(e, Math.max(0, alvo(e.perg))); continue; } M.responder(e, passa(e), (x: any) => !x.pilha.length || x.turno.passo !== 'principal1'); }
};
prova('Dictate of the Twin Gods', 'vale para qualquer fonte: o Bolt do oponente em mim também é dobrado (6)', () => {
  const e = cena({ campo: [[0, DT]], mao: [A] }); oponenteConjura(e, LB, alvoJ(0)); igual([vida(e, 0), vida(e, 1), e.pilha.length, cemit(e, 1)], [34, 40, 0, [LB]], 'perdi 6'); igual(vida(e, 1), 40);
  const f = cena({ campo: [], mao: [A] }); oponenteConjura(f, LB, alvoJ(0)); igual(vida(f, 0), 37, 'controle sem Dictate: 3');
});
prova('Dictate of the Twin Gods', 'o Dictate do oponente também vale para as minhas fontes', () => {
  const e = cena({ campo: [[1, DT], ...terr(1, MT)], mao: [[0, LB], A] }); bolt(e, alvoJ(1)); igual(vida(e, 1), 34);
});
prova('Dictate of the Twin Gods', 'dano de combate a jogador dobrado: Grizzly Bears (2) causa 4', () => {
  const e = cena({ campo: [[0, DT], [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 36, '40 − 4');
  const f = cena({ campo: [[0, GB]], mao: [A] }); objN(f, 0, GB).doente = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2'); igual(vida(f, 1), 38, 'sem Dictate: 2');
});
prova('Dictate of the Twin Gods', 'dano de combate entre criaturas dobrado nos dois lados', () => {
  const e = cena({ campo: [[0, DT], [0, GB], [1, 'Giant Spider']], mao: [A] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(!noCampo(e, 1).includes('Giant Spider'), 'Spider 2/4 recebeu 4 e morreu'); ok(!noCampo(e, 0).includes(GB), 'Bears 2/2 recebeu 4 (dobro de 2)'); igual(vida(e, 1), 40, 'bloqueado: sem dano no jogador');
});
prova('Dictate of the Twin Gods', 'dano a planeswalker (permanente) também dobra: Bolt tira 6 de lealdade', () => {
  const e = cena({ campo: [[0, DT], ...terr(1, MT), [1, 'Jace Beleren', { obj: { marc: { loyalty: 10 } } }]], mao: [[0, LB], A] });
  const k = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Jace Beleren') : -1; bolt(e, k); igual(lo(e, 'Jace Beleren', 1), 4, '10 − 6');
});
prova('Dictate of the Twin Gods', 'dois Dictates: dobra duas vezes (Bolt causa 12)', () => {
  const e = cena({ campo: [[0, DT], [0, DT], ...terr(1, MT)], mao: [[0, LB], A] }); bolt(e, alvoJ(1)); igual(vida(e, 1), 28, '40 − 12');
});
prova('Dictate of the Twin Gods', 'não dobra o que não é dano: perder vida (Sign in Blood: 2) segue simples', () => {
  const e = cena({ campo: [[0, DT], ...terr(2, SW)], mao: [[0, 'Sign in Blood'], A] }); joga(e, 'Sign in Blood', alvoJ(1)); igual(vida(e, 1), 38, 'perdeu 2, não 4');
});

// ---- Sceptre of Eternal Glory
const SC = 'Sceptre of Eternal Glory';
const tp = (n: number, t: string, j = 0) => Array(n).fill(0).map(() => [j, t, { virada: true }]);   // terrenos já virados
const pacotes = (e: any, n: string) => (M as any).fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === n).flatMap((x: any) => x.pacotes);
const maior = (ps: any[]) => Math.max(0, ...ps.map((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) as number));
prova('Sceptre of Eternal Glory', '{4}, artefato lendário (conjura com quatro manas e não com três)', () => {
  const e = cena({ campo: terr(4, W), mao: [[0, SC], A] }); const o = e.por(0, SC, { zona: 'mao' }); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).super.includes('Legendary'), 'artefato lendário');
  ok(podeConjurar(e, SC), '{4}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, SC], A] }), SC), 'três não bastam');
});
reprovada('Sceptre of Eternal Glory', '{T}: adiciona uma mana de qualquer cor (cinco cores), sem precisar de terrenos', 'a primeira habilidade de mana nunca aparece: sozinha em campo não há fonte de mana nem opção "mana" (fontesDeMana vazio)', () => {
  const f = cena({ campo: [[0, SC]], mao: [A] }); const ps = pacotes(f, SC); ok('WUBRG'.split('').every(c => ps.some((p: any) => p[c] === 1)), 'as cinco cores'); igual(maior(ps), 1, 'sem terrenos: só uma mana');
});
reprovada('Sceptre of Eternal Glory', '{T}: uma mana de qualquer cor paga mágica colorida (Lightning Bolt) mas só uma mana', 'a habilidade de uma mana não existe: o Lightning Bolt {R} não é oferecido com o Sceptre sozinho', () => {
  ok(podeConjurar(cena({ campo: [[0, SC]], mao: [[0, LB], A] }), LB), 'Bolt {R}'); ok(!podeConjurar(cena({ campo: [[0, SC]], mao: [[0, 'Mind Stone'], A] }), 'Mind Stone'), 'uma mana não paga {2}');
  const e = cena({ campo: [[0, SC]], mao: [[0, LB], A] }); joga(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 1), 37); ok(objN(e, 0, SC).virada, 'Sceptre virou');
});
prova('Sceptre of Eternal Glory', 'três ou mais terrenos com o MESMO nome: {T}: três manas de uma só cor', () => {
  const e = cena({ campo: [[0, SC], ...tp(3, IS)], mao: [A] }); const ps = pacotes(e, SC); igual(maior(ps), 3, 'três manas'); ok(ps.some((p: any) => p.U === 3) && ps.some((p: any) => p.R === 3) && ps.some((p: any) => p.G === 3), 'qualquer cor, as três da mesma');
  ok(!ps.some((p: any) => Object.keys(p).filter(k => p[k] > 0).length > 1), 'nunca misturando cores');
  ok(podeConjurar(cena({ campo: [[0, SC], ...tp(3, IS)], mao: [[0, DV], A] }), DV), '{2}{U} pago só com as três do Sceptre');
  ok(podeConjurar(cena({ campo: [[0, SC], ...tp(3, MT)], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant') === false, 'Hill Giant custa quatro: três manas não bastam');
  ok(podeConjurar(cena({ campo: [[0, SC], [0, 'Wastes'], ...tp(3, MT)], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant'), 'com mais um terreno desvirado: três do Sceptre + um');
});
prova('Sceptre of Eternal Glory', 'quatro terrenos do mesmo nome também valem; cinco também (três ou mais)', () => {
  igual(maior(pacotes(cena({ campo: [[0, SC], ...tp(4, W)], mao: [A] }), SC)), 3); igual(maior(pacotes(cena({ campo: [[0, SC], ...tp(6, FO)], mao: [A] }), SC)), 3, 'continua três, não mais');
});
prova('Sceptre of Eternal Glory', 'só dois terrenos iguais: não há a de três; terrenos de nomes diferentes não contam juntos', () => {
  ok(maior(pacotes(cena({ campo: [[0, SC], ...tp(2, IS)], mao: [A] }), SC)) < 3, 'dois Island: só uma mana');
  ok(maior(pacotes(cena({ campo: [[0, SC], ...tp(1, IS), ...tp(1, FO), ...tp(1, MT), ...tp(1, SW)], mao: [A] }), SC)) < 3, 'quatro terrenos de nomes diferentes: só uma');
  ok(maior(pacotes(cena({ campo: [[0, SC], ...tp(2, IS), ...tp(2, FO)], mao: [A] }), SC)) < 3, 'dois pares: nenhum nome com três');
});
prova('Sceptre of Eternal Glory', 'só os MEUS terrenos contam; terrenos do oponente não', () => {
  ok(maior(pacotes(cena({ campo: [[0, SC], ...tp(2, IS), ...tp(3, IS, 1)], mao: [A] }), SC)) < 3, 'dois meus + três dele: não vale');
  igual(maior(pacotes(cena({ campo: [[0, SC], ...tp(3, IS), ...tp(1, FO, 1)], mao: [A] }), SC)), 3, 'três meus valem');
});
prova('Sceptre of Eternal Glory', 'só terrenos: três criaturas/artefatos com o mesmo nome não contam; terrenos virados contam igual', () => {
  ok(maior(pacotes(cena({ campo: [[0, SC], [0, GB], [0, GB], [0, GB]], mao: [A] }), SC)) < 3, 'criaturas iguais não são terrenos');
  ok(maior(pacotes(cena({ campo: [[0, SC], [0, 'Mind Stone'], [0, 'Mind Stone'], [0, 'Mind Stone']], mao: [A] }), SC)) < 3, 'artefatos também não');
});
prova('Sceptre of Eternal Glory', 'ela vira ao produzir: só uma ativação por turno (não paga duas vezes)', () => {
  const e = cena({ campo: [[0, SC], ...tp(3, IS)], mao: [[0, DV], [0, DV], A] }); joga(e, DV); ok(objN(e, 0, SC).virada); ok(!podeConjurar(e, DV), 'sem outra fonte, o segundo Divination não paga');
});

// ---- Manglehorn
const MG = 'Manglehorn';
const simTalvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
prova('Manglehorn', '{2}{G}, criatura Besta 2/2', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO]], mao: [[0, MG], A] }); joga(e, MG); const o = objN(e, 0, MG); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Beast'), 'Besta');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, MG], A] }), MG), 'dois terrenos não'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, MG], A] }), MG), 'sem {G}');
});
prova('Manglehorn', 'ao entrar posso destruir um artefato alvo: o Sol Ring do oponente vai ao cemitério', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO], [1, SR]], mao: [[0, MG], A] }); joga(e, MG, ou(simTalvez(true), alvoN(e, SR))); ok(!noCampo(e, 1).includes(SR), 'destruído'); ok(cemit(e, 1).includes(SR), 'no cemitério do dono');
  ok(noCampo(e, 0).includes(MG), 'Manglehorn fica');
});
prova('Manglehorn', 'é "pode": recusando, o artefato fica', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO], [1, SR]], mao: [[0, MG], A] }); joga(e, MG, simTalvez(false)); ok(noCampo(e, 1).includes(SR), 'ficou'); ok(noCampo(e, 0).includes(MG));
});
prova('Manglehorn', 'o alvo pode ser artefato MEU (qualquer artefato), e criatura-artefato (Ornithopter) também', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO], [0, SR], [1, 'Mind Stone']], mao: [[0, MG], A] }); const l: string[] = [];
  joga(e, MG, ou(simTalvez(true), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((o: any) => e.objs[o.o]?.n)); return alvoN(e, SR)(p); })); ok(l.includes(SR) && l.includes('Mind Stone'), 'as duas opções: ' + l); ok(cemit(e, 0).includes(SR), 'o meu Sol Ring foi destruído');
  const f = cena({ campo: [[0, FO], [0, FO], [0, FO], [1, OT]], mao: [[0, MG], A] }); joga(f, MG, ou(simTalvez(true), alvoN(f, OT))); ok(!noCampo(f, 1).includes(OT), 'artefato-criatura destruído');
});
prova('Manglehorn', 'só artefatos são alvo: sem artefato nenhum não há pergunta nem destruição (criatura/encantamento ficam)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO], [1, GB]], mao: [[0, MG], A] }); const l: string[] = []; joga(e, MG, (p: any) => { if (p.tipo !== 'acao') l.push(p.tipo); return -1; }); ok(noCampo(e, 1).includes(GB), 'Bears ficam'); ok(!l.includes('alvo'), 'sem pergunta de alvo: ' + l);
});
prova('Manglehorn', 'artefatos do OPONENTE entram virados: Sol Ring conjurado por ele fica virado', () => {
  const e = cena({ campo: [[0, MG]], mao: [A] }); oponenteConjura(e, SR); ok(noCampo(e, 1).includes(SR), 'Sol Ring entrou'); ok(objN(e, 1, SR).virada, 'entrou virado');
});
prova('Manglehorn', 'sem o Manglehorn o artefato do oponente entra desvirado (controle); os meus entram desvirados com ele', () => {
  const e = cena({ campo: [], mao: [A] }); oponenteConjura(e, SR); ok(!objN(e, 1, SR).virada, 'controle: desvirado');
  const f = cena({ campo: [[0, MG], [0, MT]], mao: [[0, SR], A] }); joga(f, SR); ok(noCampo(f, 0).includes(SR) && !objN(f, 0, SR).virada, 'meu Sol Ring entra desvirado');
});
prova('Manglehorn', 'só artefatos: criatura que não é artefato do oponente e terreno entram normalmente; só vale enquanto Manglehorn está no campo', () => {
  const e = cena({ campo: [[0, MG]], mao: [A] }); oponenteConjura(e, 'Goblin Guide'); ok(noCampo(e, 1).includes('Goblin Guide') && !objN(e, 1, 'Goblin Guide').virada, 'criatura que não é artefato entra desvirada');
  const f = cena({ campo: [[0, MG]], mao: [A] }); const o = objN(f, 0, MG); f.perg = null!; M.mover(f, o.id, 'cemiterio'); M.avancar(f); oponenteConjura(f, SR); ok(!objN(f, 1, SR).virada, 'sem Manglehorn: desvirado');
});
prova('Manglehorn', 'o artefato do oponente que já estava no campo não é virado', () => {
  const e = cena({ campo: [[1, SR]], mao: [[0, MG], A] }); e.por(0, FO); e.por(0, FO); e.por(0, FO); joga(e, MG, simTalvez(false)); ok(!objN(e, 1, SR).virada, 'continua desvirado');
});

// ---- Pyrohemia
const PY = 'Pyrohemia';
const noFinal = (e: any) => { andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); };
prova('Pyrohemia', '{2}{R}{R}, encantamento', () => {
  ok(podeConjurar(cena({ campo: terr(4, MT), mao: [[0, PY], A] }), PY), 'quatro com RR'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, PY], A] }), PY), 'três não');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(3, IS)], mao: [[0, PY], A] }), PY), 'só um {R}');
  const e = cena({ campo: terr(4, MT), mao: [[0, PY], [0, GB], A] }); joga(e, PY); ok(M.temTipo(e, objN(e, 0, PY), 'Enchantment'));
});
prova('Pyrohemia', '{R}: 1 de dano a cada criatura (minha e do oponente) e a cada jogador (eu também)', () => {
  const e = cena({ campo: [[0, PY], [0, MT], [0, GB], [1, 'Giant Spider']], mao: [A] }); meu(e, PY);
  igual(objN(e, 0, GB).dano, 1, 'minha criatura leva 1'); igual(objN(e, 1, 'Giant Spider').dano, 1, 'a do oponente leva 1'); igual(vida(e, 0), 39, 'eu perco 1'); igual(vida(e, 1), 39, 'o oponente perde 1');
});
prova('Pyrohemia', 'cada ativação custa {R}: duas ativações = 2 de dano e matam o Grizzly Bears 2/2; só {R} (Island não paga)', () => {
  const e = cena({ campo: [[0, PY], [0, MT], [0, MT], [0, GB], [1, 'Giant Spider']], mao: [A] }); meu(e, PY); meu(e, PY, undefined, 0); ok(!noCampo(e, 0).includes(GB), 'Bears morreu (2 de dano)'); ok(noCampo(e, 1).includes('Giant Spider'), 'Spider 2/4 sobrevive'); igual(vida(e, 0), 38); igual(vida(e, 1), 38);
  ok(!podeAtivar(cena({ campo: [[0, PY], [0, IS], [0, GB]], mao: [A] }), PY), 'Island não paga {R}');
  ok(!podeAtivar(cena({ campo: [[0, PY], [0, GB]], mao: [A] }), PY), 'sem terreno não ativa');
});
prova('Pyrohemia', 'o dano mata criaturas 1/1 de qualquer lado; sem criaturas continua a atingir os jogadores', () => {
  const e = cena({ campo: [[0, PY], [0, MT], [0, LE], [1, LE]], mao: [A] }); meu(e, PY); ok(!noCampo(e).includes(LE), 'os dois Elfos morrem'); igual(vida(e, 0), 39); igual(vida(e, 1), 39);
});
prova('Pyrohemia', 'no começo de CADA etapa final, se não há criatura em campo, é sacrificada; no meu fim de turno', () => {
  const e = cena({ campo: [[0, PY]], mao: [A] }); andaAte(e, 'principal2'); ok(noCampo(e).includes(PY), 'na principal sem criaturas ainda fica (só no fim)'); noFinal(e); ok(!noCampo(e).includes(PY), 'sacrificada'); ok(cemit(e).includes(PY), 'no cemitério');
});
prova('Pyrohemia', 'com uma criatura em campo (minha) não é sacrificada no fim do turno', () => {
  const e = cena({ campo: [[0, PY], [0, GB]], mao: [A] }); noFinal(e); ok(noCampo(e).includes(PY), 'ficou');
  const f = cena({ campo: [[0, PY], [1, GB]], mao: [A] }); noFinal(f); ok(noCampo(f).includes(PY), 'criatura do oponente também segura');
});
prova('Pyrohemia', 'também no fim do turno do OPONENTE (cada etapa final)', () => {
  const e = cena({ campo: [[0, PY]], mao: [A] }); e.turno.ativo = 1; e.turno.passo = 'principal2'; e.perg = null!; noFinal(e); ok(!noCampo(e).includes(PY), 'sacrificada no fim do turno dele');
  const f = cena({ campo: [[0, PY], [0, GB]], mao: [A] }); f.turno.ativo = 1; f.turno.passo = 'principal2'; f.perg = null!; noFinal(f); ok(noCampo(f).includes(PY), 'com criatura fica');
});
prova('Pyrohemia', 'se a ativação mata a última criatura, ela é sacrificada no fim do turno', () => {
  const e = cena({ campo: [[0, PY], [0, MT], [0, LE]], mao: [A] }); meu(e, PY); ok(!noCampo(e).includes(LE)); noFinal(e); ok(!noCampo(e).includes(PY), 'sem criaturas no fim: sacrificada');
});

// ---- Thirsting Roots
const TR = 'Thirsting Roots';
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const pega = (e: any, ...ns: string[]) => (p: any) => { if (p.tipo === 'acao' || p.tipo === 'modo') return -1; const k = p.ops.findIndex((o: any) => ns.includes(e.objs[o.id ?? o.o]?.n)); return k; };
prova('Thirsting Roots', '{G}, feitiço: custa uma mana verde (Island não paga)', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, TR], A] }), TR)); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, TR], A] }), TR), 'sem {G}');
  const e = cena({ campo: [[0, FO]], mao: [[0, TR], A] }); const o = e.por(0, TR, { zona: 'mao' }); ok(M.temTipo(e, o, 'Sorcery'), 'feitiço');
});
prova('Thirsting Roots', 'modo 1: busco uma terra básica e ponho na mão (e embaralho)', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, TR], A] }); noGrim(e, MT); const m = mao(e), g = grim(e); joga(e, TR, ou(modo(0), pega(e, MT)));
  ok(naZona(e, 0, 'mao').includes(MT), 'Mountain na mão'); igual(mao(e), m - 1 + 1); igual(grim(e), g - 1); ok(cemit(e).includes(TR));
});
prova('Thirsting Roots', 'modo 1: só terra BÁSICA: terreno não básico e carta que não é terreno não vêm', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, TR], A], grimorio: 0 }); noGrim(e, 'Temple of the False God'); noGrim(e, GB); noGrim(e, MT);
  const l: string[] = []; joga(e, TR, ou(modo(0), (p: any) => { if (p.tipo !== 'acao' && p.tipo !== 'modo') l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return pega(e, MT)(p); }));
  ok(l.includes(MT) && !l.includes('Temple of the False God') && !l.includes(GB), 'opções: ' + l); ok(naZona(e, 0, 'mao').includes(MT));
});
prova('Thirsting Roots', 'modo 1: sem terra básica no grimório não acha nada e embaralha mesmo assim', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, TR], A], grimorio: 0 }); noGrim(e, GB); noGrim(e, 'Temple of the False God'); const m = mao(e); joga(e, TR, modo(0)); igual(mao(e), m - 1, 'nada na mão'); igual(grim(e), 2, 'o grimório continua com as duas');
});
prova('Thirsting Roots', 'modo 1: tipos de básica (Swamp, Plains, Island...) qualquer um das cinco; Wastes (básico não congelado) também é básico', () => {
  for (const t of [SW, PL, IS, 'Wastes']) { const e = cena({ campo: [[0, FO]], mao: [[0, TR], A], grimorio: 0 }); noGrim(e, t); joga(e, TR, ou(modo(0), pega(e, t))); ok(naZona(e, 0, 'mao').includes(t), t); }
});
prova('Thirsting Roots', 'modo 2: prolifera: marcador +1/+1 de criatura e lealdade de planeswalker ganham mais um', () => {
  const e = cena({ campo: [[0, FO], [0, GB], pw('Jace Beleren', 3)], mao: [[0, TR], A] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; 
  const sel = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : -1; joga(e, TR, ou(modo(1), sel, sel));
  igual(marc(objN(e, 0, GB)), 2, 'Grizzly com +1/+1 vira dois'); igual(lo(e, 'Jace Beleren'), 4, 'lealdade 3 → 4');
});
prova('Thirsting Roots', 'modo 2: "qualquer número": posso proliferar só alguns (nenhum, ou só um deles)', () => {
  const e = cena({ campo: [[0, FO], [0, GB], pw('Jace Beleren', 3)], mao: [[0, TR], A] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; joga(e, TR, ou(modo(1), (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(marc(objN(e, 0, GB)), 1, 'nenhum escolhido: nada muda'); igual(lo(e, 'Jace Beleren'), 3);
});
prova('Thirsting Roots', 'modo 2: jogadores com marcador de veneno também (o do oponente sobe de 3 para 4)', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, TR], A] }); e.jogs[1].veneno = 3; const sel = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : -1; joga(e, TR, ou(modo(1), sel, sel)); igual(e.jogs[1].veneno, 4);
});
prova('Thirsting Roots', 'modo 2: só dá mais um de cada tipo que já existe (permanente sem marcador não ganha; sem alvo legal não faz nada)', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, TR], A] }); const sel = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : -1; joga(e, TR, ou(modo(1), sel, sel));
  igual(marc(objN(e, 0, GB)), 0, 'sem marcador não ganha'); ok(cemit(e).includes(TR));
});
prova('Thirsting Roots', 'escolhe UM modo só: com o modo 2 não busca terra, com o modo 1 não prolifera', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, TR], A] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; noGrim(e, MT); const m = mao(e), g = grim(e);
  const sel = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : -1; joga(e, TR, ou(modo(1), sel, sel)); igual(mao(e), m - 1, 'modo 2: nenhuma terra'); igual(grim(e), g);
  const f = cena({ campo: [[0, FO], [0, GB]], mao: [[0, TR], A] }); objN(f, 0, GB).marc = { '+1/+1': 1 } as any; noGrim(f, MT); joga(f, TR, ou(modo(0), pega(f, MT))); igual(marc(objN(f, 0, GB)), 1, 'modo 1: sem proliferar');
});
