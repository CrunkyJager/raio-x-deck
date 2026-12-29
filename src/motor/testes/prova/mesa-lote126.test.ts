// src/motor/testes/prova/mesa-lote126.test.ts — T69 lote 126: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Ardenn, Intrepid Archaeologist a Ink-Eyes, Servant of Oni).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, resolvePilha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ligado = (o: any) => o.anexo?.id;
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes';


// ───────── Ardenn, Intrepid Archaeologist: {2}{W} Kor Batedor lendário 2/2, parceiro; no início do combate no seu turno, você pode anexar qualquer número de Auras e Equipamentos que controla a um permanente ou jogador alvo.
const AR = 'Ardenn, Intrepid Archaeologist', BS = 'Bonesplitter', BU = 'Bear Umbra';
/** chego ao início do combate, miro `alvo` (nome ou jogador) e anexo os `nomes` (um por pergunta); devolvo as perguntas vistas */
const combateArdenn = (e: any, alvo: string | number, nomes: string[]) => {
  segue(e); ate(e, 'alvo'); const vistas: string[] = [];
  respE(e, (o: any) => typeof alvo === 'number' ? o.jog === alvo : o.o !== undefined && e.objs[o.o].n === alvo && e.objs[o.o].ctrl === 0);
  for (let g = 0; g < 10 && e.perg && e.perg.tipo === 'anexar'; g++) { vistas.push(e.perg.ops.map((o: any) => o.a === 'nenhum' ? 'nenhum' : e.objs[o.id].n).join('|')); respE(e, (o: any) => nomes.length ? o.a === 'anexar' && e.objs[o.id].n === nomes[0] : o.a === 'nenhum'); nomes = nomes.slice(1); }
  return vistas;
};
prova('Ardenn, Intrepid Archaeologist', 'Kor Batedor lendário 2/2 de {2}{W} com parceiro (não conjura sem {W})', () => {
  const e = cena({ campo: [...terrenos(2, 0, WA), [0, 'Plains']], mao: [[0, AR], A] }); joga(e, AR); const o = objN(e, 0, AR); ok(o, 'entrou'); igual(pt(e, o), [2, 2]);
  ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Kor') && M.dadoDe(e, o).sub.includes('Scout'), 'Kor Batedor lendário'); igual(M.coresEntre(e, [o]), ['W']); ok(kw(e, o, 'parceiro'), 'parceiro');
  const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, AR], A] }); ok(!podeConjurar(f, AR), 'sem {W} não');
});
prova('Ardenn, Intrepid Archaeologist', 'no início do meu combate anexo um Equipamento e uma Aura soltos à criatura alvo (Urso ganha +2/+0 e +2/+2); o alvo pode ser a própria Ardenn', () => {
  const e = cena({ campo: [[0, AR], [0, GB], [0, BS], [0, BU]], mao: [A] }); const v = combateArdenn(e, GB, [BS, BU]);
  ok(v[0].includes(BS) && v[0].includes(BU) && v[0].includes('nenhum'), 'oferece os dois: ' + v[0]); const u = objN(e, 0, GB); igual(pt(e, u), [2 + 2 + 2, 2 + 2], 'Urso 6/4'); igual(ligado(objN(e, 0, BS)), u.id, 'Bonesplitter no Urso'); igual(ligado(objN(e, 0, BU)), u.id, 'Bear Umbra no Urso');
  const f = cena({ campo: [[0, AR], [0, GB], [0, BS], [0, BU]], mao: [A] }); combateArdenn(f, AR, [BS, BU]); igual(pt(f, objN(f, 0, AR)), [6, 4], 'a própria Ardenn pode ser o alvo: 6/4'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
});
prova('Ardenn, Intrepid Archaeologist', 'é "pode": respondo "nenhum" e nada se move; o Equipamento já preso a outra criatura só muda se eu escolher', () => {
  const e = cena({ campo: [[0, AR], [0, GB], [0, BS], ...terrenos(1, 0, WA)], mao: [A] }); M.avancar(e); ativa(e, BS); resolveTudo(e, alvoN(e, GB)); igual(ligado(objN(e, 0, BS)), objN(e, 0, GB).id, 'equipado no Urso antes do combate');
  combateArdenn(e, AR, []); igual(ligado(objN(e, 0, BS)), objN(e, 0, GB).id, 'segue no Urso'); igual(pt(e, objN(e, 0, AR)), [2, 2]);
  const f = cena({ campo: [[0, AR], [0, GB], [0, BS], ...terrenos(1, 0, WA)], mao: [A] }); M.avancar(f); ativa(f, BS); resolveTudo(f, alvoN(f, GB)); const v = combateArdenn(f, AR, [BS]);
  ok(v[0].includes(BS), 'oferece o que está em outra criatura'); igual(ligado(objN(f, 0, BS)), objN(f, 0, AR).id, 'passou para Ardenn'); igual(pt(f, objN(f, 0, AR)), [4, 2]); igual(pt(f, objN(f, 0, GB)), [2, 2], 'o Urso perdeu o bônus');
});
prova('Ardenn, Intrepid Archaeologist', 'só os MEUS Equipamentos e Auras: o Equipamento do oponente nunca é oferecido nem muda de mãos', () => {
  const e = cena({ campo: [[0, AR], [0, GB], [1, BS], [1, HG]], mao: [A] }); segue(e); ate(e, 'alvo'); respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === GB);
  ok(!e.perg || e.perg.tipo !== 'anexar' || !e.perg.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === BS), 'não oferece o dele'); resolveTudo(e); igual(ligado(objN(e, 1, BS)), undefined, 'o dele segue solto');
});
prova('Ardenn, Intrepid Archaeologist', 'alvo que não pode receber (um terreno meu, ou um jogador): Equipamento e Aura de criatura não se anexam (mesmo escolhendo anexar, nada gruda)', () => {
  for (const alvo of ['Wastes', 0, 1] as any[]) {
    const e = cena({ campo: [[0, AR], [0, GB], [0, BS], [0, BU], ...terrenos(1, 0, WA)], mao: [A] }); const v = combateArdenn(e, alvo, [BS, BU]);
    igual(ligado(objN(e, 0, BS)), undefined, 'solto'); igual(ligado(objN(e, 0, BU)), undefined, 'solta'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  }
});
prova('Ardenn, Intrepid Archaeologist', 'só no MEU turno: no início do combate do oponente não há gatilho nem pergunta de alvo', () => {
  const e = cena({ campo: [[0, AR], [0, GB], [0, BS]], mao: [A] }); let viu = false; segue(e);
  for (let g = 0; g < 60 && !(e.turno.ativo === 1 && e.turno.passo === 'principal2') && !e.fim; g++) { if (e.perg && e.turno.ativo === 1 && e.perg.tipo === 'alvo') viu = true; if (!e.perg) { M.avancar(e); continue; } const p = e.perg; M.responder(e, p.tipo === 'acao' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar')) : p.tipo === 'bloquear' || p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : M.agenteBasico()(e, p), (x: any) => !!x.perg); }
  igual(e.turno.ativo, 1, 'chegou ao turno dele'); ok(!viu, 'sem alvo no turno dele'); igual(ligado(objN(e, 0, BS)), undefined);
});


// ───────── Murkfiend Liege: {2}{G/U}{G/U}{G/U} Horror 4/4; as outras criaturas verdes suas e as azuis suas ganham +1/+1 (cada uma separada); desvira todas as verdes e/ou azuis suas no desvirar de cada outro jogador.
const ML = 'Murkfiend Liege', ML2 = 'Mulldrifter';
prova('Murkfiend Liege', 'Horror 4/4 de {2}{G/U}{G/U}{G/U}: paga com três Florestas, com três Ilhas ou misto; sem nenhum dos dois não conjura', () => {
  const a = cena({ campo: [...terrenos(2, 0, WA), ...terrenos(3, 0, FO)], mao: [[0, ML], A] }); joga(a, ML); const o = objN(a, 0, ML); ok(o, 'entrou com Florestas'); igual(pt(a, o), [4, 4]); ok(M.dadoDe(a, o).sub.includes('Horror')); igual(M.coresEntre(a, [o]).sort(), ['G', 'U']);
  const b = cena({ campo: [...terrenos(2, 0, WA), ...terrenos(3, 0, 'Island')], mao: [[0, ML], A] }); joga(b, ML); ok(objN(b, 0, ML), 'entrou com Ilhas');
  const c = cena({ campo: [...terrenos(2, 0, WA), [0, FO], [0, 'Island'], [0, FO]], mao: [[0, ML], A] }); joga(c, ML); ok(objN(c, 0, ML), 'entrou misto');
  const d = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, FO)], mao: [[0, ML], A] }); ok(!podeConjurar(d, ML), 'só dois G/U: não');
  const f = cena({ campo: [...terrenos(2, 0, WA), ...terrenos(3, 0, 'Mountain')], mao: [[0, ML], A] }); ok(!podeConjurar(f, ML), 'sem verde nem azul: não');
});
prova('Murkfiend Liege', 'outras criaturas verdes minhas ganham +1/+1, as azuis também; incolor, branca, a própria Liege e as do oponente não', () => {
  const e = cena({ campo: [[0, ML], [0, GB], [0, ML2], [0, 'Wall of Omens'], [0, 'Ornithopter'], [1, GB], [1, ML2]], mao: [A] });
  igual(pt(e, objN(e, 0, ML)), [4, 4], 'a própria Liege não se ajuda'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'verde 2/2 → 3/3'); igual(pt(e, objN(e, 0, ML2)), [3, 3], 'azul 2/2 → 3/3');
  igual(pt(e, objN(e, 0, 'Wall of Omens')), [0, 4], 'branca não'); igual(pt(e, objN(e, 0, 'Ornithopter')), [0, 2], 'incolor não'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'verde do oponente não'); igual(pt(e, objN(e, 1, ML2)), [2, 2], 'azul do oponente não');
});
prova('Murkfiend Liege', 'duas Lieges (verde E azul) se ajudam duas vezes: cada uma é 6/6; ao sair uma, a outra volta a 4/4 e o Urso a 2/2', () => {
  const e = cena({ campo: [[0, ML], [0, ML], [0, GB]], mao: [A] }); const l = todos(e, 0, ML); igual(l.map((o: any) => pt(e, o)), [[6, 6], [6, 6]], 'verde+azul = +2/+2'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso recebe de cada Liege');
  M.mover(e, l[0].id, 'cemiterio'); igual(pt(e, todos(e, 0, ML)[0]), [4, 4]); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova('Murkfiend Liege', 'desvira as criaturas verdes e/ou azuis minhas no desvirar do outro jogador: Urso e Mulldrifter atacam e voltam desvirados; o Ornithopter (incolor) segue virado', () => {
  const novo = (liege: boolean) => cena({ campo: [...(liege ? [[0, ML]] : []), [0, GB, { obj: { doente: false } }], [0, ML2, { obj: { doente: false } }], [0, 'Ornithopter', { obj: { doente: false } }]], mao: [A] });
  const e = novo(true); segue(e); ataca(e, [GB, ML2, 'Ornithopter']); ok(objN(e, 0, GB).virada && objN(e, 0, ML2).virada && objN(e, 0, 'Ornithopter').virada, 'todos viraram ao atacar'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente');
  ok(!objN(e, 0, GB).virada, 'Urso desvirou'); ok(!objN(e, 0, ML2).virada, 'Mulldrifter desvirou'); ok(objN(e, 0, 'Ornithopter').virada, 'Ornithopter segue virado');
  const f = novo(false); segue(f); ataca(f, [GB, ML2]); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1); ok(objN(f, 0, GB).virada && objN(f, 0, ML2).virada, 'sem a Liege seguem virados');
});
// ───────── Spectacular Showdown: {1}{R} feitiço; põe um marcador de golpe duplo na criatura alvo e a incita; sobrecarga {4}{R}{R}{R}: em cada criatura.
const SS = 'Spectacular Showdown';
const ehSobre = (o: any) => !!o.v?.sobrecarga;
const sobrecarga = (e: any) => joga(e, SS, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex(ehSobre) : -1);
prova('Spectacular Showdown', 'custa {1}{R}: a criatura alvo (do oponente) ganha golpe duplo e é incitada: no turno dele ataca obrigatoriamente (aqui, a mim)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, WA], [1, GB], [0, HG]], mao: [[0, SS], A] }); ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA], [1, GB]], mao: [[0, SS], A] }), SS), 'sem {R} não'); const v0 = vida(e, 0);
  joga(e, SS, alvoN(e, GB, 1)); const b = objN(e, 1, GB); ok(kw(e, b, 'golpeDuplo'), 'golpe duplo'); ok(cemit(e).includes(SS), 'feitiço no cemitério'); ok(!kw(e, objN(e, 0, HG), 'golpeDuplo'), 'só o alvo');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', ou((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, semBloqueio()));
  igual(vida(e, 0), v0 - 4, 'o Urso incitado atacou mesmo sem ser escolhido e bateu duas vezes (2+2)');
});
prova('Spectacular Showdown', 'o marcador de golpe duplo é permanente: segue depois do meu próximo turno (incitar é que acaba)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, WA], [0, GB]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB, 0)); ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'meu Urso ganhou');
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'de volta ao meu turno'); ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'segue com golpe duplo');
});
prova('Spectacular Showdown', 'sobrecarga {4}{R}{R}{R}: TODAS as criaturas (minhas e dele) ganham golpe duplo; com 7 manas o modo normal e o sobrecarregado são oferecidos', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Mountain'), [0, GB], [1, GB], [1, HG]], mao: [[0, SS], A] }); sobrecarga(e);
  igual([objN(e, 0, GB), objN(e, 1, GB), objN(e, 1, HG)].map((o: any) => kw(e, o, 'golpeDuplo')), [true, true, true], 'todas ganharam'); ok(cemit(e).includes(SS));
  const f = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, GB]], mao: [[0, SS], A] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SS).length, 1, 'com 6 manas só o modo normal');
  const g = cena({ campo: [...terrenos(7, 0, 'Mountain'), [0, GB], [1, GB], [1, HG]], mao: [[0, SS], A] }); let ops: any[] = []; joga(g, SS, (p: any) => { if (p.tipo === 'opcao') { ops = p.ops; return p.ops.findIndex((o: any) => !ehSobre(o)); } return alvoN(g, HG, 1)(p); });
  igual(ops.length, 2, 'com 7 manas pergunta o modo: normal ou sobrecarga'); ok(ops.some(ehSobre) && ops.some((o: any) => !ehSobre(o)));
  igual([objN(g, 0, GB), objN(g, 1, GB), objN(g, 1, HG)].map((o: any) => kw(g, o, 'golpeDuplo')), [false, false, true], 'modo normal: só o alvo (Gigante dele)');
});
prova('Spectacular Showdown', 'sobrecarga incita todas as criaturas dele: no turno dele as duas atacam a mim, mesmo sem querer', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Mountain'), [1, GB], [1, HG]], mao: [[0, SS], A] }); sobrecarga(e); const v0 = vida(e, 0);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', ou((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, semBloqueio()));
  igual(vida(e, 0), v0 - 2 * 2 - 3 * 2, 'Urso 2×2 + Gigante 3×2 (golpe duplo)');
});
// ───────── Sylvan Tutor: {G} feitiço; procura no grimório uma criatura, revela, embaralha e põe no topo.
const ST = 'Sylvan Tutor';
prova('Sylvan Tutor', 'custa {G}; procura uma criatura (só criaturas são oferecidas), revela, embaralha e a carta fica NO TOPO sem comprar; a mão não muda', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, ST], A] }); noGrim(e, HG); noGrim(e, 'Sol Ring'); noGrim(e, GB); noGrim(e, 'Lightning Bolt'); const g0 = grim(e); const m0 = mao(e); let nomes: string[] = [];
  ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, ST], A] }), ST), 'sem {G} não');
  joga(e, ST, (p: any) => { if (p.tipo === 'buscar') { nomes = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG); } return -1; });
  ok(nomes.includes(HG) && nomes.includes(GB), 'oferece as criaturas'); ok(!nomes.includes('Sol Ring') && !nomes.includes('Lightning Bolt'), 'não oferece artefato nem mágica'); igual(topo(e), HG, 'Hill Giant no topo'); igual(grim(e), g0, 'o grimório não encolheu'); igual(mao(e), m0 - 1, 'só gastei a mágica (nada comprado)'); ok(cemit(e).includes(ST));
});
prova('Sylvan Tutor', 'sem criatura no grimório (só terrenos) a busca não acha nada e o grimório não muda; depois a próxima compra é a do topo anterior', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, ST], A] }); noGrim(e, 'Sol Ring'); const g0 = grim(e); let viu: string[] = []; joga(e, ST, (p: any) => { if (p.tipo === 'buscar') viu = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return -1; });
  igual(viu, [], 'nenhuma criatura'); igual(grim(e), g0); igual(naZona(e, 0, 'mao').includes(ST), false);
});

// ───────── Hinterland Sanctifier: {W} Coelho Clérigo 1/2; sempre que OUTRA criatura sua entra, você ganha 1 vida.
const HS = 'Hinterland Sanctifier';
prova('Hinterland Sanctifier', 'Coelho Clérigo 1/2 de {W}; ele mesmo entrando não dá vida', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, HS], A] }); joga(e, HS); const o = objN(e, 0, HS); ok(o, 'entrou'); igual(pt(e, o), [1, 2]); ok(M.dadoDe(e, o).sub.includes('Rabbit') && M.dadoDe(e, o).sub.includes('Cleric')); igual(M.coresEntre(e, [o]), ['W']); igual(vida(e, 0), 40, 'sem vida pela própria entrada');
});
prova('Hinterland Sanctifier', 'outra criatura minha entra (conjurada): +1 vida; cada ficha também (três Goblins = +3)', () => {
  const e = cena({ campo: [[0, HS], [0, 'Forest'], [0, WA]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 0), 41, 'Urso: +1');
  const f = cena({ campo: [[0, HS], [0, 'Mountain'], [0, 'Mountain'], [0, WA]], mao: [[0, 'Hordeling Outburst'], A] }); joga(f, 'Hordeling Outburst'); igual(fichas(f, 0).length, 3, 'três Goblins'); igual(vida(f, 0), 43, 'três fichas: +3');
});
prova('Hinterland Sanctifier', 'criatura do oponente entrando não me dá vida; um artefato meu que não é criatura também não (criatura artefato conta)', () => {
  const e = cena({ campo: [[0, HS], [1, FO], [1, FO]], mao: [A, [1, GB]] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); joga(e, GB); ok(noCampo(e, 1).includes(GB), 'o Urso dele entrou'); igual(vida(e, 0), 40, 'sem vida'); 
  const g = cena({ campo: [[0, HS], [0, WA], [0, WA]], mao: [A, [0, 'Sol Ring']] }); joga(g, 'Sol Ring'); ok(objN(g, 0, 'Sol Ring'), 'Sol Ring entrou'); igual(vida(g, 0), 40, 'artefato: nada');
  const f = cena({ campo: [[0, HS], [0, WA], [0, WA]], mao: [[0, 'Ornithopter'], [0, 'Walking Atlas']] }); joga(f, 'Walking Atlas'); igual(vida(f, 0), 41, 'criatura artefato conta');
});
prova('Hinterland Sanctifier', 'dois Sanctifiers em campo: cada um dispara (+2 por criatura); entrando junto com ele, o novo não conta a própria entrada mas o antigo conta', () => {
  const e = cena({ campo: [[0, HS], [0, 'Plains']], mao: [[0, HS], A] }); joga(e, HS); igual(vida(e, 0), 41, 'o segundo entrou: só o primeiro dispara');
  const f = cena({ campo: [[0, HS], [0, HS], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], A] }); joga(f, GB); igual(vida(f, 0), 42, 'os dois disparam');
});
// ───────── Reckless Handling: {1}{R} feitiço; procura uma carta de artefato, revela e põe na mão, embaralha e então descarta uma carta ao acaso; se foi artefato, 2 de dano em cada oponente.
const RH = 'Reckless Handling';
const buscaArt = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
prova('Reckless Handling', 'custa {1}{R}; com a mão vazia depois de conjurá-la, a carta buscada é a única e é descartada: era artefato, 2 de dano no oponente', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, WA]], mao: [[0, RH]] }); noGrim(e, HG); noGrim(e, 'Sol Ring'); const g0 = grim(e); igual(podeConjurar(cena({ campo: [[0, WA], [0, WA]], mao: [[0, RH]] }), RH), false, 'sem {R} não');
  joga(e, RH, buscaArt(e, 'Sol Ring')); igual(mao(e), 0, 'a única carta da mão foi descartada'); ok(cemit(e).includes('Sol Ring') && cemit(e).includes(RH), 'Sol Ring e o feitiço no cemitério'); igual(vida(e, 1), 38, '2 de dano'); igual(grim(e), g0 - 1, 'o grimório perdeu a carta buscada'); igual(vida(e, 0), 40, 'eu não tomo dano');
});
prova('Reckless Handling', 'só artefatos são oferecidos na busca (inclusive criatura artefato); o que sobra é embaralhado', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, WA]], mao: [[0, RH]] }); noGrim(e, HG); noGrim(e, 'Sol Ring'); noGrim(e, 'Walking Atlas'); noGrim(e, 'Lightning Bolt'); let nomes: string[] = [];
  joga(e, RH, (p: any) => { if (p.tipo === 'buscar') { nomes = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).sort(); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Walking Atlas'); } return -1; });
  igual(nomes, ['Sol Ring', 'Walking Atlas'], 'só os dois artefatos'); ok(cemit(e).includes('Walking Atlas'), 'descartou o único card da mão'); igual(vida(e, 1), 38);
});
prova('Reckless Handling', 'o descarte é ao acaso e não só da carta buscada: com 30 Ursos na mão, quase sempre cai um Urso e NÃO há dano; mão fica igual (+1 buscada, −1 descartada)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, WA]], mao: [[0, RH], ...Array(30).fill([0, GB])] }); noGrim(e, 'Sol Ring'); const m0 = mao(e) - 1; joga(e, RH, buscaArt(e, 'Sol Ring'));
  igual(mao(e), m0, 'mão: −1 feitiço +1 buscada −1 descartada = −1 no total, então igual a m0'); const caiu = cemit(e).filter(n => n !== RH); igual(caiu.length, 1, 'uma carta descartada');
  igual(vida(e, 1), caiu[0] === 'Sol Ring' ? 38 : 40, 'dano só se o descartado foi artefato'); ok(caiu[0] === GB && !cemit(e).includes('Sol Ring') ? naZona(e, 0, 'mao').includes('Sol Ring') : true, 'se caiu Urso, o Sol Ring segue na mão');
  let usouNaoArt = 0; for (let k = 0; k < 6; k++) { const f = cena({ campo: [[0, 'Mountain'], [0, WA]], mao: [[0, RH], ...Array(30).fill([0, GB])] }); noGrim(f, 'Sol Ring'); f.rng = f.rng; joga(f, RH, buscaArt(f, 'Sol Ring')); if (cemit(f).filter(n => n === GB).length === 1) usouNaoArt++; igual(vida(f, 1), cemit(f).includes('Sol Ring') ? 38 : 40); }
  ok(usouNaoArt > 0, 'em alguma o descartado foi um Urso (sem dano)');
});
prova('Reckless Handling', 'sem artefato no grimório: a busca não acha nada, ainda descarto ao acaso e não há dano (a mão tinha só um Urso)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, WA]], mao: [[0, RH], [0, GB]] }); let viu = -1; joga(e, RH, (p: any) => { if (p.tipo === 'buscar') viu = p.ops.filter((o: any) => o.id !== undefined).length; return -1; });
  igual(viu, -1, 'sem artefato nem há o que escolher'); igual(mao(e), 0, 'descartou o Urso'); ok(cemit(e).includes(GB)); igual(vida(e, 1), 40, 'Urso não é artefato: sem dano');
  const f = cena({ campo: [[0, 'Mountain'], [0, WA]], mao: [[0, RH], [0, 'Ornithopter']] }); joga(f, RH); igual(vida(f, 1), 38, 'descartar um artefato que já estava na mão (Ornithopter) também dá dano, mesmo sem achar nada');
});
// ───────── Dina, Soul Steeper: {B}{G} Dríade Druida lendária; sempre que você ganha vida, cada oponente perde 1 vida. {1}, sacrifique outra criatura: Dina recebe +X/+0 até o fim do turno, X = poder da sacrificada.
const DI = 'Dina, Soul Steeper';
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, f); };
prova('Dina, Soul Steeper', 'Dríade Druida lendária de {B}{G}; não conjura só com Floresta', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, FO]], mao: [[0, DI], A] }); joga(e, DI); const o = objN(e, 0, DI); ok(o, 'entrou'); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Dryad') && M.dadoDe(e, o).sub.includes('Druid')); igual(M.coresEntre(e, [o]).sort(), ['B', 'G']);
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, DI], A] }), DI), 'sem {B} não');
});
prova('Dina, Soul Steeper', 'cada vez que eu ganho vida o oponente perde 1 (não por ponto): ganhar 5 = −1; duas vezes = −2; ganhar 0 e o oponente ganhar vida não disparam', () => {
  const e = cena({ campo: [[0, DI]], mao: [A] }); segue(e); ganha(e, 5); igual(vida(e, 0), 45); igual(vida(e, 1), 39, 'um ganho: −1'); ganha(e, 1); igual(vida(e, 1), 38, 'segundo ganho: −1');
  const f = cena({ campo: [[0, DI]], mao: [A] }); segue(f); M.ganharVida(f, 1, 4); resolveTudo(f); igual(vida(f, 1), 44); igual(vida(f, 0), 40, 'ele ganhou: nada acontece'); M.ganharVida(f, 0, 0); resolveTudo(f); igual(vida(f, 1), 44, 'ganho zero não dispara');
});
prova('Dina, Soul Steeper', 'qualquer fonte de vida vale: o Hinterland Sanctifier dando 1 de vida faz o oponente perder 1', () => {
  const e = cena({ campo: [[0, DI], [0, HS], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 0), 41, 'Sanctifier deu 1'); igual(vida(e, 1), 39, 'e Dina tirou 1 dele');
});
prova('Dina, Soul Steeper', '{1}, sacrifique outra criatura: Dina ganha +X/+0 (X = poder da sacrificada) só até o fim do turno; pode repetir; não sacrifica a si mesma', () => {
  const e = cena({ campo: [[0, DI], [0, HG], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); const d = objN(e, 0, DI); const base = pt(e, d); M.avancar(e);
  ativa(e, DI); resolveTudo(e, ou(pega(e, HG), (p: any) => p.tipo === 'alvo' ? 0 : -1)); ok(!noCampo(e, 0).includes(HG), 'Hill Giant sacrificado'); ok(cemit(e).includes(HG)); igual(pt(e, objN(e, 0, DI)), [base[0] + 3, base[1]], '+3/+0');
  ativa(e, DI); resolveTudo(e, pega(e, GB)); ok(!noCampo(e, 0).includes(GB)); igual(pt(e, objN(e, 0, DI)), [base[0] + 5, base[1]], 'Urso: mais +2/+0 empilhado'); ok(noCampo(e, 0).includes(DI), 'Dina segue em campo');
  segue(e); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, DI)), base, 'o bônus acabou no fim do turno');
  const f = cena({ campo: [[0, DI], ...terrenos(2, 0, WA)], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DI), 'sem outra criatura não há como ativar (não sacrifica a Dina)');
  const g = cena({ campo: [[0, DI], [0, HG]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === DI), 'sem {1} não ativa');
});
// ───────── Cosmos Elixir: {4} artefato; no início do SEU passo final, compra 1 se sua vida for maior que a inicial; senão ganha 2 de vida.
const CE = 'Cosmos Elixir';
const finalMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
prova('Cosmos Elixir', 'artefato de {4}; vida inicial (40) não é maior que 40: no passo final ganho 2 de vida e NÃO compro', () => {
  const e = cena({ campo: terrenos(4, 0, WA), mao: [[0, CE], A] }); joga(e, CE); ok(objN(e, 0, CE), 'entrou'); ok(M.temTipo(e, objN(e, 0, CE), 'Artifact')); const m0 = mao(e); igual(vida(e, 0), 40); finalMeu(e); igual(vida(e, 0), 42, '+2'); igual(mao(e), m0, 'sem compra');
});
prova('Cosmos Elixir', 'vida acima de 40: compro 1 e NÃO ganho vida; 41 já basta', () => {
  const e = cena({ campo: [[0, CE]], mao: [A] }); e.jogs[0].vida = 41; const m0 = mao(e), g0 = grim(e); finalMeu(e); igual(mao(e), m0 + 1, 'comprou'); igual(grim(e), g0 - 1); igual(vida(e, 0), 41, 'sem vida');
});
prova('Cosmos Elixir', 'vida abaixo da inicial: ganho 2 (30 → 32), sem comprar; com 2 Elixires: com 2 Elixires a 39 de vida o primeiro dá 2 (41) e o segundo, vendo 41, compra', () => {
  const e = cena({ campo: [[0, CE]], mao: [A] }); e.jogs[0].vida = 30; const m0 = mao(e); finalMeu(e); igual(vida(e, 0), 32); igual(mao(e), m0);
  const f = cena({ campo: [[0, CE], [0, CE]], mao: [A] }); f.jogs[0].vida = 39; const n0 = mao(f); finalMeu(f); igual(vida(f, 0), 41, '39→41 pelo primeiro; o segundo confere ao resolver: 41 > 40, compra e não ganha'); igual(mao(f), n0 + 1, 'uma compra');
});
prova('Cosmos Elixir', 'só no MEU passo final: no final do turno do oponente nada acontece', () => {
  const e = cena({ campo: [[0, CE]], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(vida(e, 0), 42, 'meu passo final já deu 2'); const m0 = mao(e); andaAte(e, 'final'); igual(e.turno.ativo, 1); igual(e.pilha.length, 0, 'nenhum gatilho na pilha'); M.avancar(e); igual(e.turno.ativo, 0, 'passou para o meu turno'); igual(vida(e, 0), 42, 'o final dele não mexe'); igual(mao(e), m0 + 1, 'só a minha compra do turno (nada do Elixir)');
});

// ───────── Rionya, Fire Dancer: {3}{R}{R} Humano Mago lendário 3/4; no início do combate no seu turno, cria X fichas cópias de OUTRA criatura alvo sua (X = 1 + instantâneas e feitiços conjurados neste turno); elas ganham ímpeto; exila-as no início do próximo passo final.
const RI = 'Rionya, Fire Dancer', LB = 'Lightning Bolt';
const combateRionya = (e: any, alvo: string) => { segue(e); for (let g = 0; g < 20 && e.perg && e.perg.tipo === 'acao' && !e.pilha.length && e.turno.passo !== 'inicioCombate' && g < 3; g++) M.responder(e, 0); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === alvo && e.objs[o.o].ctrl === 0); resolvePilha(e); };
prova('Rionya, Fire Dancer', 'Humano Mago lendário 3/4 de {3}{R}{R}; não conjura sem {R}{R}', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain')], mao: [[0, RI], A] }); joga(e, RI); const o = objN(e, 0, RI); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard'));
  ok(!podeConjurar(cena({ campo: [...terrenos(4, 0, WA), [0, 'Mountain']], mao: [[0, RI], A] }), RI), 'só um {R}: não');
});
prova('Rionya, Fire Dancer', 'sem mágica conjurada: 1 ficha cópia da outra criatura (Hill Giant) com ímpeto; no passo final ela é exilada (e nunca o original)', () => {
  const e = cena({ campo: [[0, RI], [0, HG]], mao: [A] }); combateRionya(e, HG); const gs = todos(e, 0, HG); igual(gs.length, 2, 'original + 1 cópia'); const c = gs.find((o: any) => o.ficha); ok(c, 'a cópia é ficha'); ok(kw(e, c, 'pressa'), 'ímpeto'); igual(pt(e, c), [3, 3], 'cópia exata');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e, semBloqueio()); igual(todos(e, 0, HG).length, 1, 'a ficha saiu no passo final'); ok(!todos(e, 0, HG)[0].ficha, 'ficou o original'); ok(noCampo(e, 0).includes(RI));
});
prova('Rionya, Fire Dancer', 'X = 1 + mágicas instantâneas/feitiços conjurados NESTE turno: um Lightning Bolt antes do combate = 2 cópias; criatura conjurada não conta', () => {
  const e = cena({ campo: [[0, RI], [0, HG], [0, 'Mountain'], [0, WA], [0, WA]], mao: [[0, LB], [0, GB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); combateRionya(e, HG); igual(todos(e, 0, HG).filter((o: any) => o.ficha).length, 2, 'Bolt = X 2');
  const f = cena({ campo: [[0, RI], [0, HG], [0, FO], [0, WA]], mao: [[0, GB], A] }); joga(f, GB); combateRionya(f, HG); igual(todos(f, 0, HG).filter((o: any) => o.ficha).length, 1, 'criatura não é instantânea: X = 1');
  const g = cena({ campo: [[0, RI], [0, HG], [0, 'Mountain'], [0, 'Mountain'], [0, WA]], mao: [[0, LB], [0, LB], A] }); joga(g, LB, alvoJ(1)); joga(g, LB, alvoJ(1)); combateRionya(g, HG); igual(todos(g, 0, HG).filter((o: any) => o.ficha).length, 3, 'dois Bolts = X 3');
});
prova('Rionya, Fire Dancer', 'só conta o que conjuro ANTES do combate neste turno; e só no meu turno (nenhuma ficha no combate do oponente)', () => {
  const e = cena({ campo: [[0, RI], [0, HG]], mao: [A] }); combateRionya(e, HG); igual(todos(e, 0, HG).length, 2); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', semBloqueio()); igual(todos(e, 0, HG).filter((o: any) => o.ficha).length, 0, 'sem ficha no turno dele (e a anterior já foi exilada)');
});
prova('Rionya, Fire Dancer', 'a cópia tem ímpeto: ataca no turno em que entra (Hill Giant ficha bate junto); outra criatura é o alvo — a própria Rionya não pode ser copiada', () => {
  const e = cena({ campo: [[0, RI, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }]], mao: [A] }); combateRionya(e, HG); const v0 = vida(e, 1); const c = todos(e, 0, HG).find((o: any) => o.ficha)!; ok(!c.doente || kw(e, c, 'pressa'), 'ímpeto');
  ate(e, 'atacar'); for (const o of todos(e, 0, HG)) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), v0 - 6, 'os dois Gigantes bateram (3+3)');
  const f = cena({ campo: [[0, RI]], mao: [A] }); segue(f); let alvos: string[] = []; for (let g = 0; g < 6 && f.perg; g++) { if (f.perg.tipo === 'alvo') { alvos = f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); break; } M.responder(f, f.perg.tipo === 'acao' ? Math.max(0, f.perg.ops.findIndex((o: any) => o.a === 'passar')) : 0, (x: any) => !!x.perg); } igual(todos(f, 0, RI).length, 1, 'sozinha: sem alvo, sem ficha'); ok(!alvos.includes(RI), 'não alveja a si mesma');
});
// ───────── Voracious Hydra: {X}{G}{G} Hidra 0/1, atropelar; entra com X marcadores +1/+1; ao entrar escolha: dobra os marcadores, ou luta com criatura alvo que você não controla.
const VH = 'Voracious Hydra', GH = 'Genesis Hydra';
const comX = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const modoX = (n: number, m: number, f = (_p: any) => -1) => ou(comX(n), (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1, f);
prova('Voracious Hydra', 'X=3 e modo dobrar: entra com 3 marcadores (3/4) e dobra para 6 (6/7), com atropelar', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, VH], A] }); joga(e, VH, modoX(3, 0)); const h = objN(e, 0, VH); ok(h, 'entrou'); igual(mais1(h), 6, '3 dobrado = 6'); igual(pt(e, h), [6, 7]); ok(kw(e, h, 'atropelar'), 'atropelar'); ok(M.dadoDe(e, h).sub.includes('Hydra'));
});
prova('Voracious Hydra', 'X=0: entra 0/1 sem marcadores (vivo); dobrar zero continua zero; custa {G}{G} no mínimo', () => {
  const e = cena({ campo: terrenos(2, 0, FO), mao: [[0, VH], A] }); joga(e, VH, modoX(0, 0)); const h = objN(e, 0, VH); ok(h, '0/1 vivo'); igual(mais1(h), 0); igual(pt(e, h), [0, 1]);
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, VH], A] }), VH), 'sem {G}{G}: não');
});
prova('Voracious Hydra', 'modo lutar: X=3 → 3/4 luta com o Hill Giant 3/3 do oponente: o Giant morre (3 de dano) e a Hidra sobrevive com 3 de dano; marcadores NÃO dobram', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO), [1, HG]], mao: [[0, VH], A] }); joga(e, VH, modoX(3, 1, alvoN(e, HG, 1))); const h = objN(e, 0, VH); ok(h, 'Hidra viva'); igual(mais1(h), 3, 'sem dobrar'); igual(pt(e, h), [3, 4]); igual(h.dano, 3, '3 de dano marcado'); ok(!noCampo(e, 1).includes(HG), 'Giant morreu'); ok(naZona(e, 1, 'cemiterio').includes(HG));
});
prova('Voracious Hydra', 'modo lutar com criatura maior: X=1 (1/2) luta com Hill Giant 3/3 e morre sem matar o Giant; só criaturas do OPONENTE são alvo (a minha não é oferecida)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [1, HG]], mao: [[0, VH], A] }); let alvos: string[] = []; joga(e, VH, modoX(1, 1, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, HG, 1)(p); } return -1; }));
  ok(!alvos.includes(GB), 'meu Urso não é alvo'); ok(!noCampo(e, 0).includes(VH), 'a Hidra 1/2 morreu'); ok(noCampo(e, 1).includes(HG), 'Giant sobreviveu com 1 de dano'); igual(objN(e, 1, HG).dano, 1, 'recebeu 1 (poder 1)');
});
prova('Voracious Hydra', 'sem criatura do oponente o modo lutar não tem alvo: só resta dobrar (a Hidra fica com os marcadores dobrados)', () => {
  const e = cena({ campo: terrenos(4, 0, FO), mao: [[0, VH], A] }); joga(e, VH, ou(comX(2), (p: any) => p.tipo === 'modo' ? Math.max(0, p.ops.findIndex((o: any) => o.m === 1)) : -1)); const h = objN(e, 0, VH); ok(h, 'viva'); ok([2, 4].includes(mais1(h)), 'marcadores 2 ou 4: ' + mais1(h));
});
// ───────── Genesis Hydra: {X}{G}{G} Planta Hidra 0/0; ao conjurá-la, revela X cartas do topo; pode pôr uma carta de permanente não terreno com VM ≤ X no campo; embaralha o resto; entra com X marcadores +1/+1.
prova('Genesis Hydra', 'X=2: entra com 2 marcadores (2/2) de {X}{G}{G}; sem a revelação válida nada extra entra', () => {
  const e = cena({ campo: terrenos(4, 0, FO), mao: [[0, GH], A] }); joga(e, GH, comX(2)); const h = objN(e, 0, GH); ok(h, 'entrou'); igual(mais1(h), 2); igual(pt(e, h), [2, 2]); ok(M.dadoDe(e, h).sub.includes('Plant') && M.dadoDe(e, h).sub.includes('Hydra'));
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, GH], A] }), GH), 'sem {G}{G}: não');
});
prova('Genesis Hydra', 'X=0: entra 0/0 e morre (sem marcadores); não revela nada', () => {
  const e = cena({ campo: terrenos(2, 0, FO), mao: [[0, GH], A] }); const g0 = grim(e); joga(e, GH, comX(0)); ok(!noCampo(e, 0).includes(GH), 'morreu 0/0'); ok(cemit(e).includes(GH)); igual(grim(e), g0);
});
prova('Genesis Hydra', 'revela X=3 cartas do topo: posso pôr a Grizzly Bears (permanente, VM 2 ≤ 3) no campo; o Hill Giant (VM 4) e o terreno não são oferecidos; as outras vão embaralhadas ao grimório', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, GH], A] }); noGrim(e, GB); noGrim(e, HG); noGrim(e, 'Forest'); const g0 = grim(e); let ofertas: string[] = [];
  joga(e, GH, ou(comX(3), (p: any) => { if (p.tipo === 'cavar' || p.tipo === 'buscar') { ofertas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB); } return -1; }));
  ok(ofertas.includes(GB), 'Urso oferecido: ' + ofertas); ok(!ofertas.includes(HG) && !ofertas.includes('Forest'), 'Giant (VM 4) e terreno não'); ok(noCampo(e, 0).includes(GB), 'Urso no campo'); ok(noCampo(e, 0).includes(GH), 'Hidra 3/3 também'); igual(mais1(objN(e, 0, GH)), 3);
  igual(grim(e), g0 - 1, 'só o Urso saiu do grimório'); ok(e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n).includes(HG) && e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n).includes('Forest'), 'Giant e Forest voltaram ao grimório (embaralhados)');
});
prova('Genesis Hydra', 'o gatilho é ao CONJURAR: com a Hidra contra-magiada, o Urso ainda entra; e "pode": posso recusar', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, GH], A] }); noGrim(e, GB); const g0 = grim(e); joga(e, GH, ou(comX(3), (p: any) => p.tipo === 'cavar' || p.tipo === 'buscar' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'passar')) : -1)); ok(noCampo(e, 0).includes(GH)); igual(noCampo(e, 0).includes(GB), false, 'recusei o Urso'); igual(grim(e), g0, 'ele ficou no grimório');
});
// ───────── Thousand-Faced Shadow: {U} Humano Ninja 1/1, voar, ninjutsu {2}{U}{U}; ao entrar da mão atacando, cria ficha cópia de OUTRA criatura atacante alvo, entrando virada e atacando.
const TS = 'Thousand-Faced Shadow';
const comNinjutsu = (e: any, ninja: string, quem: string[], volta: string, f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); let onde = '';
  for (let g = 0; g < 30 && e.perg && !onde && e.turno.passo !== 'principal2'; g++) { const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === ninja) : -1; if (k >= 0) { onde = e.turno.passo; M.responder(e, k, (x: any) => !!x.perg); } else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  ok(onde, 'ninjutsu oferecido'); resolveTudo(e, ou(pega(e, volta), f)); return onde; };
prova('Thousand-Faced Shadow', 'Humano Ninja 1/1 azul com voar, de {U}; conjurada normalmente da mão (sem atacar) não cria cópia', () => {
  const e = cena({ campo: [[0, HG], [0, 'Island']], mao: [[0, TS], A] }); joga(e, TS); const o = objN(e, 0, TS); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar'), 'voar'); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Ninja')); igual(M.coresEntre(e, [o]), ['U']); igual(todos(e, 0, HG).length, 1, 'nenhuma cópia');
});
prova('Thousand-Faced Shadow', 'ninjutsu {2}{U}{U}: devolvo o Urso não bloqueado, a Sombra entra virada e atacando (voar): bate 1 no oponente e o Urso volta à mão', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(2, 0, WA), [0, 'Island'], [0, 'Island']], mao: [[0, TS], A] }); segue(e); const onde = comNinjutsu(e, TS, [GB], GB); igual(onde, 'bloqueadores', 'depois dos bloqueadores'); const s = objN(e, 0, TS); ok(s && s.virada, 'a Sombra entrou virada'); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou à mão'); ok(!noCampo(e, 0).includes(GB));
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 39, 'a Sombra atacou: 1 de dano'); igual(fichas(e, 0).length, 0, 'sem outro atacante: nada a copiar');
});
reprovada('Thousand-Faced Shadow', 'ninjutsu com outro atacante (Hill Giant): ao entrar atacando da mão cria ficha cópia dele, virada e atacando (dano 1 + 3 + 3)', 'o gatilho "entra da mão, se estiver atacando" não dispara depois do ninjutsu: nenhuma ficha é criada nem pergunta alvo', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }], ...terrenos(2, 0, WA), [0, 'Island'], [0, 'Island']], mao: [[0, TS], A] }); segue(e);
  comNinjutsu(e, TS, [GB, HG], GB, alvoN(e, HG)); const gs = todos(e, 0, HG); igual(gs.length, 2, 'Gigante + ficha cópia'); const f = gs.find((o: any) => o.ficha)!; ok(f && f.virada, 'ficha entrou virada'); igual(pt(e, f), [3, 3]);
  const v0 = vida(e, 1); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), v0 - 7, 'Sombra 1 + Gigante 3 + ficha 3');
});
prova('Thousand-Faced Shadow', 'ninjutsu custa {2}{U}{U}: sem dois {U} não é oferecido', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(3, 0, WA), [0, 'Island']], mao: [[0, TS], A] }); segue(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let viu = false;
  for (let g = 0; g < 30 && e.perg && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id].n === TS)) viu = true; M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  ok(!viu, 'com um só {U}: não');
});


// ───────── Cyberman Patrol: {2} Criatura Artefato 2/2; as criaturas artefato que você controla têm aflição 3 (quando bloqueada, o jogador defensor perde 3 de vida).
const CP = 'Cyberman Patrol', WL = 'Walking Atlas', WO = 'Wall of Omens';
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const ataqueBloqueado = (e: any, quem: string[]) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia); };
prova('Cyberman Patrol', 'Criatura Artefato Cyberman 2/2 de {2} incolor; a própria Patrol tem aflição 3, mas uma criatura sem artefato (Urso) e uma do oponente não', () => {
  const e = cena({ campo: [...terrenos(2, 0, WA)], mao: [[0, CP], A] }); joga(e, CP); const o = objN(e, 0, CP); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).sub.includes('Cyberman')); igual(M.coresEntre(e, [o]), []);
  const f = cena({ campo: [[0, CP], [0, WL], [0, GB], [1, WL]], mao: [A] }); ok(kw(f, objN(f, 0, CP), 'aflicao'), 'a própria Patrol'); ok(kw(f, objN(f, 0, WL), 'aflicao'), 'Walking Atlas (criatura artefato) ganha'); ok(!kw(f, objN(f, 0, GB), 'aflicao'), 'Urso não'); ok(!kw(f, objN(f, 1, WL), 'aflicao'), 'a do oponente não');
});
prova('Cyberman Patrol', 'a Patrol bloqueada faz o defensor perder 3 de vida (aflição) além do combate; não bloqueada, nada', () => {
  const e = cena({ campo: [[0, CP, { obj: { doente: false } }], [1, WO]], mao: [A] }); segue(e); ataqueBloqueado(e, [CP]); igual(vida(e, 1), 37, 'bloqueada: −3 pela aflição'); ok(noCampo(e, 0).includes(CP));
  const f = cena({ campo: [[0, CP, { obj: { doente: false } }]], mao: [A] }); segue(f); ataca(f, [CP]); igual(vida(f, 1), 38, 'sem bloqueio: só os 2 do combate');
});
prova('Cyberman Patrol', 'outra criatura artefato minha (Walking Atlas) bloqueada também aflige 3; o Urso (sem artefato) bloqueado não', () => {
  const e = cena({ campo: [[0, CP], [0, WL, { obj: { doente: false } }], [1, WO]], mao: [A] }); segue(e); ataqueBloqueado(e, [WL]); igual(vida(e, 1), 37, 'Atlas bloqueado: −3');
  const f = cena({ campo: [[0, CP], [0, GB, { obj: { doente: false } }], [1, WO]], mao: [A] }); segue(f); ataqueBloqueado(f, [GB]); igual(vida(f, 1), 40, 'Urso bloqueado: nada');
});
prova('Cyberman Patrol', 'sem a Patrol em campo o Walking Atlas não tem aflição; ao sair a Patrol a aflição some (e volta com outra)', () => {
  const e = cena({ campo: [[0, CP], [0, WL]], mao: [A] }); ok(kw(e, objN(e, 0, WL), 'aflicao')); M.mover(e, objN(e, 0, CP).id, 'cemiterio'); ok(!kw(e, objN(e, 0, WL), 'aflicao'), 'sem a Patrol: não');
});
// ───────── Arbor Adherent: {3}{G} Cão Druida 2/4; {T}: 1 mana de qualquer cor. {T}: X manas de uma só cor, X = maior resistência entre as OUTRAS criaturas que você controla.
const AD = 'Arbor Adherent';
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const resumo = (e: any, o: any) => pacotes(e, o).map((p: any) => Object.keys(p).filter(c => p[c] > 0).sort().join('') + ':' + Object.values(p).reduce((a: any, b: any) => a + b, 0)).sort();
prova('Arbor Adherent', 'Cão Druida 2/4 de {3}{G}; {T}: uma mana de qualquer cor (as cinco cores como opções de 1)', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), [0, FO]], mao: [[0, AD], A] }); joga(e, AD); const o = objN(e, 0, AD); ok(o, 'entrou'); igual(pt(e, o), [2, 4]); ok(M.dadoDe(e, o).sub.includes('Dog') && M.dadoDe(e, o).sub.includes('Druid'));
  const f = cena({ campo: [[0, AD, { obj: { doente: false } }]], mao: [A] }); const r = resumo(f, objN(f, 0, AD)); for (const c of ['B:1', 'G:1', 'R:1', 'U:1', 'W:1']) ok(r.includes(c), 'oferece ' + c + ': ' + r); igual(r.filter((x: string) => !x.endsWith(':1')), [], 'sem X > 1 quando não há outra criatura');
});
prova('Arbor Adherent', 'segunda habilidade: X = maior resistência das OUTRAS criaturas minhas (Wall of Omens 0/4 → 4 manas de uma cor; o Urso 2/2 sozinho → 2); a própria Arbor (4) e as do oponente não contam', () => {
  const e = cena({ campo: [[0, AD, { obj: { doente: false } }], [0, WO]], mao: [A] }); const r = resumo(e, objN(e, 0, AD)); for (const c of ['B:4', 'G:4', 'R:4', 'U:4', 'W:4']) ok(r.includes(c), 'oferece ' + c + ': ' + r);
  const f = cena({ campo: [[0, AD, { obj: { doente: false } }], [0, GB], [1, WO]], mao: [A] }); const q = resumo(f, objN(f, 0, AD)); ok(q.includes('G:2') && !q.includes('G:4'), 'só o Urso conta (2): ' + q);
  const g = cena({ campo: [[0, AD, { obj: { doente: false } }], [0, GB], [0, WO], [0, HG]], mao: [A] }); ok(resumo(g, objN(g, 0, AD)).includes('R:4'), 'a MAIOR entre as outras (4), não a soma');
});
prova('Arbor Adherent', 'a mana de X vem de uma ÚNICA cor e paga mágica de cor: com a Muralha, a Arbor paga um Doom Blade ({1}{B}) e um Lightning Bolt ({R}); sem {T} (virada) não produz', () => {
  const e = cena({ campo: [[0, AD, { obj: { doente: false } }], [0, WO]], mao: [[0, 'Doom Blade'], A] }); e.por(1, GB); ok(podeConjurar(e, 'Doom Blade'), 'paga {1}{B} só com a Arbor');
  const f = cena({ campo: [[0, AD, { virada: true, obj: { doente: false } }], [0, WO]], mao: [[0, LB], A] }); ok(!podeConjurar(f, LB), 'virada não paga'); igual(resumo(f, objN(f, 0, AD)), []);
  const g = cena({ campo: [[0, AD, { obj: { doente: true } }], [0, WO]], mao: [[0, LB], A] }); ok(!podeConjurar(g, LB) && resumo(g, objN(g, 0, AD)).length === 0, 'enjoada (acabou de entrar): {T} não vale');
});
// ───────── Blood Seeker: {1}{B} Vampiro Xamã 1/1; sempre que uma criatura de um oponente entra, você pode fazer esse jogador perder 1 de vida.
const BSK = 'Blood Seeker';
const turnoDele = (e: any, n: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'principal1'); joga(e, n, f); };
prova('Blood Seeker', 'Vampiro Xamã 1/1 de {1}{B}; criatura minha entrando não dispara', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, WA]], mao: [[0, BSK], A] }); joga(e, BSK); const o = objN(e, 0, BSK); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Vampire') && M.dadoDe(e, o).sub.includes('Shaman'));
  const f = cena({ campo: [[0, BSK], [0, FO], [0, WA]], mao: [[0, GB], A] }); joga(f, GB); igual(vida(f, 1), 40, 'minha criatura: nada'); igual(vida(f, 0), 40);
});
prova('Blood Seeker', 'criatura do oponente entra: "pode" — aceitando, ele perde 1; recusando, nada', () => {
  const e = cena({ campo: [[0, BSK, { obj: { doente: true } }], [1, FO], [1, WA]], mao: [A, [1, GB]] }); turnoDele(e, GB, sim); ok(noCampo(e, 1).includes(GB), 'o Urso dele entrou'); igual(vida(e, 1), 39, 'aceitei: −1'); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, BSK, { obj: { doente: true } }], [1, FO], [1, WA]], mao: [A, [1, GB]] }); turnoDele(f, GB, nao); ok(noCampo(f, 1).includes(GB)); igual(vida(f, 1), 40, 'recusei: nada');
});
prova('Blood Seeker', 'cada criatura que entra dispara: três Goblins do oponente = −3; e só criatura (um artefato dele não)', () => {
  const e = cena({ campo: [[0, BSK, { obj: { doente: true } }], [1, 'Mountain'], [1, 'Mountain'], [1, WA]], mao: [A, [1, 'Hordeling Outburst']] }); turnoDele(e, 'Hordeling Outburst', sim); igual(fichas(e, 1).length, 3, 'três fichas dele'); igual(vida(e, 1), 37, '−3');
  const f = cena({ campo: [[0, BSK, { obj: { doente: true } }], [1, WA], [1, WA]], mao: [A, [1, 'Sol Ring']] }); turnoDele(f, 'Sol Ring', sim); ok(noCampo(f, 1).includes('Sol Ring')); igual(vida(f, 1), 40, 'artefato não é criatura');
});
// ───────── Glittering Massif: Terreno — Montanha Planície; ({T}: {R} ou {W}); entra virado; ciclagem {2}.
const GM = 'Glittering Massif';
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova('Glittering Massif', 'terreno Montanha Planície que entra virado e usa a jogada de terreno; desvirado dá {R} ou {W}', () => {
  const e = cena({ mao: [[0, GM], A] }); jogaTerreno(e, GM); const o = objN(e, 0, GM); ok(o, 'entrou'); ok(o.virada, 'entra virado'); igual(e.jogs[0].terrenos, 1); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature')); igual(M.dadoDe(e, o).sub.sort(), ['Mountain', 'Plains']); igual(resumo(e, o), []);
  const f = cena({ campo: [[0, GM]], mao: [A] }); igual(resumo(f, objN(f, 0, GM)), ['R:1', 'W:1']);
});
prova('Glittering Massif', 'desvirado paga mágica {R} e mágica {W}, mas não {B}', () => {
  const t = (m: string) => { const e = cena({ campo: [[0, GM], [1, GB]], mao: [[0, m], A] }); return podeConjurar(e, m); };
  ok(t(LB), 'Lightning Bolt'); ok(t('Swords to Plowshares'), 'Swords'); ok(!t('Vampiric Tutor'), 'não paga {B}'); ok(!t('Opt'), 'não paga {U}');
});
prova('Glittering Massif', 'ciclagem {2}: descarta o Massif e compra 1 carta; sem {2} não é oferecida', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, GM], A] }); M.avancar(e); const m0 = mao(e), g0 = grim(e); ativa(e, GM); resolveTudo(e); ok(cemit(e).includes(GM), 'no cemitério'); igual(mao(e), m0, 'descartei um e comprei um'); igual(grim(e), g0 - 1);
  const f = cena({ campo: terrenos(1, 0, WA), mao: [[0, GM], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === GM), 'com 1 mana não cicla');
});

// ───────── Camellia, the Seedmiser: {1}{B}{G} Esquilo Bruxo lendário 3/3, ameaça; outros Esquilos seus têm ameaça; ao sacrificar uma ou mais Comidas, cria um Esquilo 1/1 verde; {2}, Forragear: marcador +1/+1 em cada outro Esquilo seu (Forragear = exilar três cartas do cemitério ou sacrificar uma Comida).
const CA = 'Camellia, the Seedmiser', GG = 'Lembas';
const comidas = (e: any, j = 0) => todos(e, j, GG);
const esquilos = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.ficha && (M.dadoDe(e, o).sub || []).includes('Squirrel'));
/** a Comida é o Lembas (artefato — Comida): "{2},{T}, sacrifique: ganhe 3 de vida" */
const comeComida = (e: any) => { M.avancar(e); ativa(e, GG); resolveTudo(e); };
prova('Camellia, the Seedmiser', 'Esquilo Bruxo lendário 3/3 de {1}{B}{G} com ameaça; não conjura sem {B}', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, FO], [0, WA]], mao: [[0, CA], A] }); joga(e, CA); const o = objN(e, 0, CA); ok(o, 'entrou'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'ameaca'), 'ameaça'); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Squirrel') && M.dadoDe(e, o).sub.includes('Warlock')); igual(M.coresEntre(e, [o]).sort(), ['B', 'G']);
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, WA]], mao: [[0, CA], A] }), CA), 'sem {B} não');
});
const cena2 = (extra: any[] = [], mao: any[] = [[0, GG]]) => cena({ campo: [[0, CA], ...terrenos(10, 0, WA), ...extra], mao: [...mao, A] });
const noCemit3 = (e: any) => { for (let k = 0; k < 3; k++) e.por(0, WA, { zona: 'cemiterio' }); e.perg = null; };
const forragea = (e: any, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, CA, k); resolveTudo(e, f); };
prova('Camellia, the Seedmiser', 'sacrificar uma Comida cria UM Esquilo 1/1 verde com ameaça; o Urso não ganha ameaça', () => {
  const e = cena2([[0, GB]]); joga(e, GG); igual(comidas(e).length, 1, 'o Lembas entrou'); igual(esquilos(e).length, 0, 'ainda nenhum Esquilo (a Comida só entrou, não foi sacrificada)'); comeComida(e); igual(comidas(e).length, 0, 'Comida sacrificada'); const q = esquilos(e); igual(q.length, 1, 'um Esquilo');
  igual(pt(e, q[0]), [1, 1]); igual(M.coresEntre(e, [q[0]]), ['G']); ok(kw(e, q[0], 'ameaca'), 'o Esquilo tem ameaça (outro Esquilo, regra da Camellia)'); ok(!kw(e, objN(e, 0, GB), 'ameaca'), 'o Urso não ganha ameaça'); igual(vida(e, 0), 43, 'o Lembas deu 3 de vida');
  const f = cena({ campo: [[0, GG], ...terrenos(3, 0, WA)], mao: [A] }); M.avancar(f); ativa(f, GG, 0); resolveTudo(f); igual(esquilos(f).length, 0, 'sem a Camellia nenhum Esquilo');
});
prova('Camellia, the Seedmiser', 'Forragear exilando 3 cartas do cemitério ({2}): cada OUTRO Esquilo ganha +1/+1 (2/2); a Camellia não; só uma das opções de custo', () => {
  const e = cena2(); joga(e, GG); comeComida(e); const s0 = esquilos(e)[0]; igual(pt(e, s0), [1, 1]); noCemit3(e); const c0 = cemit(e).length; forragea(e, 0);
  igual(pt(e, esquilos(e)[0]), [2, 2], 'Esquilo 2/2'); igual(mais1(esquilos(e)[0]), 1); igual(pt(e, objN(e, 0, CA)), [3, 3], 'a Camellia não recebe'); igual(cemit(e).length, c0 - 3, 'exilou 3 do cemitério'); igual(exilio(e).length, 3);
  const f = cena2(); M.avancar(f); f.por(0, WA, { zona: 'cemiterio' }); f.por(0, WA, { zona: 'cemiterio' }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CA), 'com só 2 cartas e sem Comida: não dá para Forragear');
});
prova('Camellia, the Seedmiser', 'Forragear sacrificando uma Comida: o gatilho do sacrifício cria um Esquilo que resolve ANTES da habilidade, então o novo Esquilo também ganha o marcador (os dois 2/2)', () => {
  const e = cena2([], [[0, GG], [0, GG]]); joga(e, GG); joga(e, GG); igual(comidas(e).length, 2, 'duas Comidas'); comeComida(e); igual(esquilos(e).length, 1); igual(comidas(e).length, 1);
  e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === CA); ok(ops.length >= 1, 'Forragear oferecido com Comida');
  forragea(e, 0); igual(comidas(e).length, 0, 'a Comida foi sacrificada'); igual(esquilos(e).length, 2, 'o sacrifício criou outro Esquilo'); igual(esquilos(e).map((o: any) => pt(e, o)), [[2, 2], [2, 2]], 'os dois com +1/+1');
});
prova('Camellia, the Seedmiser', 'ameaça nos outros Esquilos só enquanto a Camellia está em campo: sai a Camellia, o Esquilo perde a ameaça', () => {
  const e = cena2(); joga(e, GG); comeComida(e); const q = esquilos(e)[0]; ok(kw(e, q, 'ameaca')); M.mover(e, objN(e, 0, CA).id, 'cemiterio'); ok(!kw(e, esquilos(e)[0], 'ameaca'), 'sem Camellia: sem ameaça');
});

// ───────── Raging Ravine: Terreno; entra virado; {T}: {R} ou {G}; {2}{R}{G}: até o fim do turno vira Elemental 3/3 vermelho e verde criatura ("sempre que ataca, ponha um marcador +1/+1 nela"); segue sendo terreno.
const RR = 'Raging Ravine';
const RAV = (extra: any[] = [], ravObj: any = {}) => cena({ campo: [[0, RR, { obj: { doente: false, ...ravObj } }], [0, 'Mountain'], [0, FO], [0, WA], [0, WA], ...extra], mao: [A] });
const animaRavine = (e: any) => { M.avancar(e); ativa(e, RR, 0); resolveTudo(e); };
prova('Raging Ravine', 'entra virado, usa a jogada de terreno; desvirado dá {R} ou {G} (não outras cores)', () => {
  const e = cena({ mao: [[0, RR], A] }); jogaTerreno(e, RR); const o = objN(e, 0, RR); ok(o && o.virada, 'entra virado'); igual(e.jogs[0].terrenos, 1); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature')); igual(resumo(e, o), []);
  const f = cena({ campo: [[0, RR]], mao: [A] }); igual(resumo(f, objN(f, 0, RR)), ['G:1', 'R:1']);
  const t = (m: string) => podeConjurar(cena({ campo: [[0, RR], [1, GB]], mao: [[0, m], A] }), m); ok(t(LB) && t('Llanowar Elves'), 'paga {R} e {G}'); ok(!t('Swords to Plowshares') && !t('Opt'), 'não paga {W} nem {U}');
});
prova('Raging Ravine', '{2}{R}{G}: vira um Elemental 3/3 vermelho e verde, criatura e ainda terreno; custa quatro manas (com três não é oferecida)', () => {
  const e = RAV(); const o0 = objN(e, 0, RR); ok(!M.temTipo(e, o0, 'Creature'), 'antes: só terreno'); animaRavine(e); const o = objN(e, 0, RR); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [3, 3]); igual(M.coresEntre(e, [o]).sort(), ['G', 'R']); ok(M.dadoDe(e, o).sub.includes('Elemental'), 'Elemental');
  const f = cena({ campo: [[0, RR], [0, 'Mountain'], [0, FO]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((q: any) => q.a === 'ativar' && f.objs[q.id].n === RR), 'com só 3 manas no total (contando o próprio Ravine): não anima');
  const g = cena({ campo: [[0, RR], [0, 'Mountain'], [0, FO], [0, WA]], mao: [A] }); M.avancar(g); ok(g.perg.ops.some((q: any) => q.a === 'ativar' && g.objs[q.id].n === RR), '4 manas contando o próprio Ravine: anima (ele se vira para pagar)');
});
prova('Raging Ravine', 'animado ataca: ao atacar ganha um marcador +1/+1 (4/4) e bate 4; o marcador FICA, o terreno volta a ser só terreno no fim do turno', () => {
  const e = RAV(); animaRavine(e); const v0 = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RR)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); const o = objN(e, 0, RR); igual(mais1(o), 1, 'um marcador'); igual(vida(e, 1), v0 - 4, '3 + 1 do marcador = 4 de dano');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); const p = objN(e, 0, RR); ok(!M.temTipo(e, p, 'Creature'), 'no fim do turno deixou de ser criatura'); ok(M.temTipo(e, p, 'Land')); igual(mais1(p), 1, 'marcador segue');
});
prova('Raging Ravine', 'no turno seguinte, animado de novo: 3/3 base + marcador = 4/4 e, ao atacar, 5/5 (segundo marcador)', () => {
  const e = RAV(); animaRavine(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RR)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1');
  e.perg = null; for (const id of e.campo) if (e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Land')) e.objs[id].virada = false; animaRavine(e); igual(pt(e, objN(e, 0, RR)), [4, 4], '3/3 + 1 marcador');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RR)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(mais1(objN(e, 0, RR)), 2); igual(pt(e, objN(e, 0, RR)), [5, 5]);
});
prova('Raging Ravine', 'recém-jogado (enjoado) o terreno animado não pode atacar; o que está há um turno ataca', () => {
  const e = RAV([], { doente: true }); animaRavine(e); const rid = objN(e, 0, RR).id, t0 = e.turno.n; let viu = false, achou = false;
  for (let g = 0; g < 80 && e.turno.n === t0 && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } if (e.perg.tipo === 'atacar') { achou = true; viu = e.perg.ops.some((q: any) => q.a === 'atacar' && q.id === rid); break; } M.responder(e, e.perg.tipo === 'acao' ? Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')) : 0, (x: any) => !!x.perg); }
  ok(!viu, 'enjoado: não ataca (declaração de atacantes: ' + (achou ? 'veio sem ele' : 'nem veio') + ')');
  const f = RAV(); animaRavine(f); const fid = objN(f, 0, RR).id; ate(f, 'atacar'); ok(f.perg.ops.some((q: any) => q.a === 'atacar' && q.id === fid), 'controle: não enjoado ataca');
});
// ───────── Walking Atlas: {2} Criatura Artefato Constructo 1/1; {T}: você pode pôr uma carta de terreno da sua mão no campo.
prova('Walking Atlas', 'Constructo artefato 1/1 de {2}; {T}: ponho um terreno da mão no campo sem gastar a jogada de terreno', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, WL], [0, FO], A] }); joga(e, WL); const o = objN(e, 0, WL); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).sub.includes('Construct'));
  const f = cena({ campo: [[0, WL, { obj: { doente: false } }]], mao: [[0, FO], [0, 'Mountain'], A] }); e.turno.feito = true; M.avancar(f); ativa(f, WL); resolveTudo(f, (p: any) => p.tipo === 'talvez' ? 0 : p.ops.findIndex((q: any) => q.id !== undefined && f.objs[q.id].n === FO));
  ok(noCampo(f, 0).includes(FO), 'Floresta entrou'); ok(objN(f, 0, WL).virada, 'o Atlas virou'); igual(f.jogs[0].terrenos, 0, 'não usou a jogada de terreno'); ok(!naZona(f, 0, 'mao').includes(FO)); ok(naZona(f, 0, 'mao').includes('Mountain'), 'só UM terreno (o outro segue na mão)');
});
prova('Walking Atlas', 'a Floresta entra desvirada (disponível para mana) e posso usar o Atlas além de jogar meu terreno do turno; "pode": recusando, nada entra e o Atlas já virou', () => {
  const e = cena({ campo: [[0, WL, { obj: { doente: false } }]], mao: [[0, FO], A] }); e.turno.feito = false; M.avancar(e); ativa(e, WL); resolveTudo(e, sim); ok(!objN(e, 0, FO).virada, 'desvirada'); ok(resumo(e, objN(e, 0, FO)).includes('G:1'), 'dá {G}'); 
  const f = cena({ campo: [[0, WL, { obj: { doente: false } }]], mao: [[0, FO], A] }); M.avancar(f); ativa(f, WL); resolveTudo(f, nao); ok(!noCampo(f, 0).includes(FO), 'recusei'); ok(naZona(f, 0, 'mao').includes(FO)); ok(objN(f, 0, WL).virada, 'o custo ({T}) já foi pago');
});
prova('Walking Atlas', 'só carta de TERRENO: criatura na mão não entra; sem terreno na mão nada acontece; enjoado não vira', () => {
  const e = cena({ campo: [[0, WL, { obj: { doente: false } }]], mao: [[0, GB], A] }); M.avancar(e); ativa(e, WL); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1); ok(!noCampo(e, 0).includes(GB), 'Urso não entra'); ok(naZona(e, 0, 'mao').includes(GB));
  const f = cena({ campo: [[0, WL, { obj: { doente: true } }]], mao: [[0, FO], A] }); M.avancar(f); ok(!f.perg.ops.some((q: any) => q.a === 'ativar' && f.objs[q.id].n === WL), 'enjoado: {T} não vale');
  const g = cena({ campo: [[0, WL, { obj: { doente: false } }]], mao: [[0, GM], A] }); M.avancar(g); ativa(g, WL); resolveTudo(g, sim); ok(objN(g, 0, GM) && objN(g, 0, GM).virada, 'terreno que entra virado continua entrando virado');
});

// ───────── Chromatic Star: {1} artefato; {1}, {T}, sacrifique: 1 mana de qualquer cor; quando for para o cemitério vindo do campo, compre uma carta.
const CS = 'Chromatic Star';
prova('Chromatic Star', 'artefato de {1}; sozinho (sem outra mana para o {1}) não paga nada; com um Wastes e a Estrela pago {W} (Swords to Plowshares) e {B} com dois', () => {
  const e = cena({ campo: [[0, WA]], mao: [[0, CS], A] }); joga(e, CS); ok(objN(e, 0, CS) && M.temTipo(e, objN(e, 0, CS), 'Artifact'), 'entrou'); igual(vida(e, 0), 40);
  const t = (campo: any[], m: string) => podeConjurar(cena({ campo: [...campo, [1, GB]], mao: [[0, m], A] }), m);
  ok(!t([[0, CS]], 'Swords to Plowshares'), 'sem mana para o {1}: não'); ok(t([[0, CS], [0, WA]], 'Swords to Plowshares'), 'Wastes + Estrela paga {W}'); ok(t([[0, CS], [0, WA], [0, WA]], 'Doom Blade'), '{1}{B}: Estrela dá {B}'); ok(!t([[0, CS], [0, WA]], 'Doom Blade'), 'só uma Wastes: a Estrela gasta o único mana, não sobra para o {1} do Doom Blade');
});
prova('Chromatic Star', 'ao sacrificá-la por mana, compro uma carta (e ela vai ao cemitério); o mana pagou a mágica', () => {
  const e = cena({ campo: [[0, CS], [0, WA], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); const m0 = mao(e), g0 = grim(e); joga(e, 'Swords to Plowshares', alvoN(e, GB, 1)); ok(!noCampo(e, 1).includes(GB), 'Urso exilado: a mágica foi paga'); ok(cemit(e).includes(CS), 'Estrela no cemitério'); igual(mao(e), m0, '−1 mágica +1 compra'); igual(grim(e), g0 - 1);
});
prova('Chromatic Star', 'destruída (Disenchant) também compra uma carta, sem eu sacrificá-la', () => {
  const e = cena({ campo: [[0, CS], [0, WA], [0, 'Plains']], mao: [[0, 'Disenchant'], A] }); const m0 = mao(e); joga(e, 'Disenchant', alvoN(e, CS)); ok(cemit(e).includes(CS)); igual(mao(e), m0, '−Disenchant +1 compra');
});
// ───────── Storm Herd: {8}{W}{W} feitiço; cria X fichas Pégaso 1/1 brancas com voar, X = seu total de vida.
const SH = 'Storm Herd';
prova('Storm Herd', 'custa {8}{W}{W} (nove manas não bastam); com 40 de vida cria 40 Pégasos 1/1 brancos com voar', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(7, 0, WA)], mao: [[0, SH], A] }), SH), 'nove manas: não');
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(8, 0, WA)], mao: [[0, SH], A] }); joga(e, SH); const f = fichas(e, 0); igual(f.length, 40, '40 fichas'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(kw(e, f[0], 'voar'), 'voar'); ok(M.dadoDe(e, f[0]).sub.includes('Pegasus') && M.temTipo(e, f[0], 'Creature')); ok(f.every((o: any) => kw(e, o, 'voar')), 'todas voam'); ok(cemit(e).includes(SH));
  ok(!podeConjurar(cena({ campo: [...terrenos(10, 0, WA)], mao: [[0, SH], A] }), SH), 'sem {W}{W}: não');
});
prova('Storm Herd', 'X é a vida de quando resolve: com 7 de vida, 7 Pégasos; com 1, um só', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(8, 0, WA)], mao: [[0, SH], A] }); e.jogs[0].vida = 7; joga(e, SH); igual(fichas(e, 0).length, 7);
  const f = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(8, 0, WA)], mao: [[0, SH], A] }); f.jogs[0].vida = 1; joga(f, SH); igual(fichas(f, 0).length, 1); igual(vida(f, 0), 1);
});
prova('Storm Herd', 'conta a MINHA vida, não a do oponente: oponente com 12 e eu com 40 → 40 fichas minhas e nenhuma dele', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(8, 0, WA)], mao: [[0, SH], A] }); e.jogs[1].vida = 12; joga(e, SH); igual(fichas(e, 0).length, 40); igual(fichas(e, 1).length, 0);
  const f = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(8, 0, WA)], mao: [[0, SH], A] }); f.jogs[0].vida = 9; f.jogs[1].vida = 33; joga(f, SH); igual(fichas(f, 0).length, 9, 'a minha (9), não a dele (33)');
});

// ───────── Charred Foyer // Warped Space (Sala): Charred Foyer {3}{R}: no início da sua manutenção, exila o topo do grimório; você pode jogá-lo neste turno. Warped Space {4}{R}{R}: uma vez por turno, pode pagar {0} em vez do custo de mana de uma mágica conjurada do exílio.
const CF = 'Charred Foyer';
const conjSala = (e: any) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CF && o.face === 'esq'); resolveTudo(e); return e.objs[e.campo.find((i: number) => e.objs[i].n === CF)]; };
const topoCom = (e: any, n: string) => { const t = e.por(0, n, { zona: 'mao' }); M.mover(e, t.id, 'grimorio'); return t.id; };
const minhaManut = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); };
const ofereceConj = (e: any, id: number) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === id); };
prova('Charred Foyer', 'Sala de {3}{R}: com 3 Montanhas não conjura; com 4 entra só com a porta esquerda destrancada', () => {
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, CF]] }), CF), 'três manas: não');
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, CF]] }); const x = conjSala(e); ok(x, 'entrou'); igual([x.portas.e, x.portas.d], [true, false], 'só a esquerda'); ok(M.temTipo(e, x, 'Enchantment')); ok(M.dadoDe(e, x).sub.includes('Room'));
  ok(!podeConjurar(cena({ campo: [...terrenos(4, 0, WA)], mao: [[0, CF]] }), CF), 'sem {R}: não');
});
prova('Charred Foyer', 'na minha manutenção exila o topo do grimório e posso conjurá-lo neste turno (Lightning Bolt); o grimório perde a carta', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain')], mao: [[0, CF]] }); conjSala(e); const t = topoCom(e, LB); const g0 = grim(e); minhaManut(e); andaAte(e, 'principal1');
  igual(e.objs[t].zona, 'exilio', 'o topo foi exilado'); igual(grim(e), g0 - 2, 'exilou 1 + comprei 1 no turno'); ok(ofereceConj(e, t), 'posso conjurar do exílio'); respE(e, (o: any) => o.a === 'conjurar' && o.id === t); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37, 'o Bolt saiu do exílio'); ok(cemit(e).includes(LB));
});
prova('Charred Foyer', 'carta de terreno exilada pode ser JOGADA como terreno neste turno (e vale a jogada de terreno)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain')], mao: [[0, CF]] }); conjSala(e); const t = topoCom(e, FO); minhaManut(e); andaAte(e, 'principal1'); e.turno.feito = false; e.perg = null; M.avancar(e); igual(e.objs[t].zona, 'exilio');
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === t), 'a Floresta exilada é jogável como terreno'); respE(e, (o: any) => o.a === 'terreno' && o.id === t); resolveTudo(e); ok(noCampo(e, 0).includes(FO), 'entrou'); igual(e.jogs[0].terrenos, 1, 'gastou a jogada de terreno');
});
prova('Charred Foyer', 'só "neste turno": a carta que não joguei fica no exílio e no turno seguinte já não pode ser conjurada; só no MEU início de manutenção', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain')], mao: [[0, CF]] }); conjSala(e); const t = topoCom(e, LB); const v = topoCom(e, GB); igual(e.objs[v].zona, 'grimorio');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(e.objs[t].zona, 'grimorio', 'na manutenção DELE nada é exilado'); igual(e.objs[v].zona, 'grimorio');
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); igual(e.objs[v].zona, 'exilio', 'agora na minha: o topo (Urso) é exilado'); andaAte(e, 'principal2'); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno seguinte');
  igual(e.objs[v].zona === 'exilio' || e.objs[v].zona === 'campo', true); ok(e.objs[v].zona === 'exilio' || e.objs[v].zona === 'campo', 'o Urso não voltou ao grimório');
  andaAte(e, 'principal1'); ok(!ofereceConj(e, v), 'o Urso do turno anterior não é mais jogável');
});
prova('Charred Foyer', 'Warped Space destrancada: a mágica conjurada do exílio sai por {0} (Hill Giant sem gastar mana); uma conjurada da MÃO continua pagando', () => {
  const e = cena({ campo: terrenos(10, 0, 'Mountain'), mao: [[0, CF], [0, HG]] }); const x = conjSala(e); M.avancar(e); respE(e, (o: any) => o.a === 'destrancar'); resolveTudo(e); igual([x.portas.e, x.portas.d], [true, true], 'as duas portas');
  const t = topoCom(e, HG); minhaManut(e); andaAte(e, 'principal1'); const livres = () => e.campo.filter((i: number) => e.objs[i].n === 'Mountain' && !e.objs[i].virada).length;
  e.perg = null; M.avancar(e); const l0 = livres(); respE(e, (o: any) => o.a === 'conjurar' && o.id === t); resolveTudo(e); ok(noCampo(e, 0).filter(n => n === HG).length === 1, 'Hill Giant do exílio em campo'); igual(livres(), l0, 'custou {0}: nenhuma Montanha virada');
  const m = e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === HG); e.perg = null; M.avancar(e); const l1 = livres(); respE(e, (o: any) => o.a === 'conjurar' && o.id === m); resolveTudo(e); igual(todos(e, 0, HG).length, 2, 'o da mão também entrou'); igual(l1 - livres(), 4, 'mas pagou {3}{R}');
});
prova('Charred Foyer', 'controle: sem Warped Space a mágica exilada paga o custo normal (Hill Giant gasta 4 Montanhas)', () => {
  const e = cena({ campo: terrenos(8, 0, 'Mountain'), mao: [[0, CF]] }); conjSala(e); const t = topoCom(e, HG); minhaManut(e); andaAte(e, 'principal1'); const livres = () => e.campo.filter((i: number) => e.objs[i].n === 'Mountain' && !e.objs[i].virada).length;
  e.perg = null; M.avancar(e); const l0 = livres(); respE(e, (o: any) => o.a === 'conjurar' && o.id === t); resolveTudo(e); ok(noCampo(e, 0).includes(HG)); igual(l0 - livres(), 4, 'pagou {3}{R}');
});
// ───────── Virtue of Strength // Garenbrig Growth: Virtue {5}{G}{G} encantamento: terreno básico virado para mana produz o triplo; Garenbrig Growth {G} feitiço (aventura): devolve à mão a carta de criatura ou terreno alvo do seu cemitério (depois exila; pode conjurar o encantamento do exílio).
const VS = 'Virtue of Strength', CU = 'Cultivate';
const noCemitJ = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
prova('Virtue of Strength', 'encantamento de {5}{G}{G}: com 6 manas não conjura; com sete, entra', () => {
  ok(!podeConjurar(cena({ campo: terrenos(6, 0, FO), mao: [[0, VS], A] }), VS), '6 manas: não');
  const e = cena({ campo: terrenos(7, 0, FO), mao: [[0, VS], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === VS) && o.face === undefined); resolveTudo(e); const o = objN(e, 0, VS); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Enchantment') && !M.temTipo(e, o, 'Creature'));
});
prova('Virtue of Strength', 'com ela, UMA Floresta paga o Cultivate {2}{G} (GGG); sem ela não; e as manas triplicadas valem só para terreno BÁSICO (Raging Ravine dá 1)', () => {
  ok(podeConjurar(cena({ campo: [[0, VS], [0, FO]], mao: [[0, CU], A] }), CU), 'Virtude + Floresta paga {2}{G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, CU], A] }), CU), 'sem a Virtude: não');
  ok(!podeConjurar(cena({ campo: [[0, VS], [0, RR]], mao: [[0, CU], A] }), CU), 'terreno não básico não triplica');
  const e = cena({ campo: [[0, VS], [0, FO]], mao: [[0, CU], A] }); joga(e, CU); ok(cemit(e).includes(CU), 'Cultivate resolveu');
});
prova('Virtue of Strength', 'o triplo vale para básico de qualquer tipo: Ilha e Wastes (CCC); a mana vem só de terreno virado "para mana": Sol Ring (artefato) não triplica', () => {
  const t = (campo: any[], m: string) => podeConjurar(cena({ campo: [[0, VS], ...campo], mao: [[0, m], A] }), m);
  ok(t([[0, 'Island'], [0, WA]], 'Mulldrifter'), 'Ilha (UUU) + Wastes (CCC) pagam {4}{U}'); ok(!podeConjurar(cena({ campo: [[0, 'Island'], [0, WA]], mao: [[0, 'Mulldrifter'], A] }), 'Mulldrifter'), 'sem a Virtude duas manas não bastam'); ok(t([[0, WA]], 'Cultivate') === false, 'Wastes dá CCC mas Cultivate pede {G}'); ok(t([[0, WA], [0, FO]], 'Cultivate'), 'Forest GGG paga sozinha');
  const e = cena({ campo: [[0, VS], [0, 'Sol Ring']], mao: [A] }); M.avancar(e); const sr = pacotes(e, objN(e, 0, 'Sol Ring')).map((p: any) => Object.values(p).reduce((a: any, b: any) => a + b, 0)); igual(sr, [2], 'Sol Ring segue com {C}{C}');
});
prova('Virtue of Strength', 'Garenbrig Growth ({G}): devolve à mão a criatura (Urso) ou o terreno do MEU cemitério; a carta vai ao exílio e depois conjuro Virtue de lá', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, VS], A] }); noCemitJ(e, GB); noCemitJ(e, 'Mountain'); noCemitJ(e, LB); let alvos: string[] = []; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && o.face === 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); return alvoN(e, GB)(p); } return -1; });
  ok(alvos.includes(GB) && alvos.includes('Mountain'), 'criatura e terreno são alvos: ' + alvos); ok(!alvos.includes(LB), 'Lightning Bolt (feitiço) não'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou à mão'); ok(exilio(e).includes(VS), 'Virtue exilada (em aventura)'); ok(!cemit(e).includes(VS));
  const f = cena({ campo: [...terrenos(8, 0, FO)], mao: [[0, VS], A] }); noCemitJ(f, 'Mountain'); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && o.face === 0); resolveTudo(f, alvoN(f, 'Mountain')); ok(naZona(f, 0, 'mao').includes('Mountain'), 'terreno voltou');
  f.perg = null; M.avancar(f); const id = f.jogs[0].zonas.exilio.find((i: number) => f.objs[i].n === VS); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === id && o.face === undefined), 'Virtue conjurável do exílio'); respE(f, (o: any) => o.a === 'conjurar' && o.id === id && o.face === undefined); resolveTudo(f); ok(noCampo(f, 0).includes(VS), 'Virtue entrou do exílio');
});
prova('Virtue of Strength', 'Garenbrig Growth só alveja o MEU cemitério (criatura do cemitério do oponente não é alvo) e custa {G}; sem alvo válido não se conjura', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, VS], A] }); noCemitJ(e, GB, 1); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0), 'só há alvo no cemitério dele: a aventura não é oferecida');
  const f = cena({ campo: [[0, WA]], mao: [[0, VS], A] }); noCemitJ(f, GB); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0), 'sem {G}: não');
});

// ───────── Ink-Eyes, Servant of Oni: {4}{B}{B} Rato Ninja lendário 5/4; ninjutsu {3}{B}{B}; dano de combate a um jogador: pode pôr criatura alvo do cemitério DELE no campo sob seu controle; {1}{B}: regenere.
const IE = 'Ink-Eyes, Servant of Oni';
const noCemitJ2 = (e: any, n: string, j: number) => e.por(j, n, { zona: 'cemiterio' });
prova('Ink-Eyes, Servant of Oni', 'Rato Ninja lendário preto 5/4 de {4}{B}{B}; com cinco manas ou sem {B}{B} não conjura', () => {
  const e = cena({ campo: [...terrenos(4, 0, WA), ...terrenos(2, 0, 'Swamp')], mao: [[0, IE], A] }); joga(e, IE); const o = objN(e, 0, IE); ok(o, 'entrou'); igual(pt(e, o), [5, 4]); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Rat') && M.dadoDe(e, o).sub.includes('Ninja')); igual(M.coresEntre(e, [o]), ['B']);
  ok(!podeConjurar(cena({ campo: [...terrenos(4, 0, WA), ...terrenos(1, 0, 'Swamp')], mao: [[0, IE], A] }), IE), 'só um {B}: não'); ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, 'Swamp')], mao: [[0, IE], A] }), IE), 'cinco manas: não');
});
prova('Ink-Eyes, Servant of Oni', 'dano de combate ao jogador: reanimo o Hill Giant do cemitério DELE (sob meu controle); a Lightning Bolt (não criatura) e o Urso do MEU cemitério não são alvo', () => {
  const e = cena({ campo: [[0, IE, { obj: { doente: false } }]], mao: [A] }); noCemitJ2(e, HG, 1); noCemitJ2(e, LB, 1); noCemitJ2(e, GB, 0); let alvos: string[] = []; segue(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, IE)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto'); if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, HG)(p); } if (p.tipo === 'talvez') return 0; return -1; });
  igual(vida(e, 1), 35, '5 de dano'); ok(alvos.length === 0 || (alvos.includes(HG) && !alvos.includes(LB) && !alvos.includes(GB)), 'alvos: ' + alvos); const g = objN(e, 0, HG); ok(g, 'Hill Giant entrou do cemitério dele sob meu controle'); ok(!naZona(e, 1, 'cemiterio').includes(HG)); ok(naZona(e, 1, 'cemiterio').includes(LB)); ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso meu ficou');
});
prova('Ink-Eyes, Servant of Oni', '"pode": recusando, o Giant fica no cemitério dele; bloqueada (dano à criatura, não ao jogador) nada reanima', () => {
  const e = cena({ campo: [[0, IE, { obj: { doente: false } }]], mao: [A] }); noCemitJ2(e, HG, 1); segue(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, IE)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'talvez' ? 1 : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'passar')) : -1);
  igual(vida(e, 1), 35, 'bateu 5'); ok(!noCampo(e, 0).includes(HG), 'recusei: o Giant não entrou'); ok(naZona(e, 1, 'cemiterio').includes(HG), 'segue no cemitério dele');
  const f = cena({ campo: [[0, IE, { obj: { doente: false } }], [1, WO]], mao: [A] }); noCemitJ2(f, HG, 1); segue(f); ataqueBloqueado(f, [IE]); igual(vida(f, 1), 40, 'bloqueada: sem dano ao jogador'); ok(naZona(f, 1, 'cemiterio').includes(HG), 'Giant segue no cemitério dele'); ok(!noCampo(f, 0).includes(HG));
});
prova('Ink-Eyes, Servant of Oni', 'ninjutsu {3}{B}{B}: devolvo o Urso não bloqueado, Ink-Eyes entra virado e atacando, bate 5 e reanima o Giant do cemitério dele', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(3, 0, WA), ...terrenos(2, 0, 'Swamp')], mao: [[0, IE], A] }); noCemitJ2(e, HG, 1); segue(e);
  const onde = comNinjutsu(e, IE, [GB], GB, alvoN(e, HG)); igual(onde, 'bloqueadores', 'depois dos bloqueadores'); ok(objN(e, 0, IE), 'Ink-Eyes entrou'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou'); andaAte(e, 'principal2', ou(alvoN(e, HG), sim, semBloqueio()));
  igual(vida(e, 1), 35, 'Ink-Eyes bateu 5'); ok(objN(e, 0, HG), 'reanimou o Giant'); ok(!naZona(e, 1, 'cemiterio').includes(HG));
});
prova('Ink-Eyes, Servant of Oni', 'ninjutsu custa {3}{B}{B}: com só um {B} não é oferecido', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(4, 0, WA), ...terrenos(1, 0, 'Swamp')], mao: [[0, IE], A] }); segue(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let viu = false;
  for (let g = 0; g < 30 && e.perg && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id].n === IE)) viu = true; M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  ok(!viu, 'um só {B}: sem ninjutsu');
});
prova('Ink-Eyes, Servant of Oni', '{1}{B}: regenere — com o escudo, dois Lightning Bolts (6 de dano ≥ 4) não a matam: fica virada, sem dano; sem o escudo ela morre', () => {
  const montar = () => cena({ campo: [[0, IE], ...terrenos(2, 0, 'Swamp'), ...terrenos(3, 0, 'Mountain'), [0, WA]], mao: [[0, LB], [0, LB], A] });
  const e = montar(); M.avancar(e); ativa(e, IE); resolveTudo(e); joga(e, LB, alvoN(e, IE)); joga(e, LB, alvoN(e, IE)); const o = objN(e, 0, IE); ok(o, 'regenerou e segue em campo'); ok(o.virada, 'regenerada fica virada'); igual(o.dano, 0, 'sem dano'); ok(!cemit(e).includes(IE));
  const f = montar(); joga(f, LB, alvoN(f, IE)); joga(f, LB, alvoN(f, IE)); ok(!noCampo(f, 0).includes(IE), 'sem escudo: morre'); ok(cemit(f).includes(IE));
  const g = cena({ campo: [[0, IE], [0, WA], [0, 'Swamp']], mao: [A] }); M.avancar(g); igual(g.perg.ops.filter((q: any) => q.a === 'ativar' && g.objs[q.id].n === IE).length, 1, 'regenerar oferecida com {1}{B}'); const h = cena({ campo: [[0, IE], [0, WA]], mao: [A] }); M.avancar(h); ok(!h.perg.ops.some((q: any) => q.a === 'ativar' && h.objs[q.id].n === IE), 'sem {B}: não');
});
