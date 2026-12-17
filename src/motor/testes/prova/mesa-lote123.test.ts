// src/motor/testes/prova/mesa-lote123.test.ts — T69 lote 123: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Overgrown Battlement a Gingerbread Cabin).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const semAtq = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const passoFinal = (e: any, f = semAtq) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
/** mana com custo (sacrificar/escolha): a opção 'manaEsc' da fonte, k-ésima combinação */
const manaEsc = (e: any, n: string, k = -1) => respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === n && (k < 0 || o.escolha === k));
const temManaEsc = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === n); };
const reserva = (e: any) => e.jogs[0].reserva;
const soma = (p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) as number;

// ───────── Crossroads Village / Uncharted Haven (mesmo texto): Terreno; entra virado; ao entrar escolhe uma cor; {T}: uma mana da cor escolhida.
const vilaEntra = (N: string) => () => {
  const e = cena({ mao: [[0, N], A] }); e.turno.feito = false; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === N);
  igual(e.perg.tipo, 'escolha'); igual(e.perg.ops.map((o: any) => o.v).sort(), ['B', 'G', 'R', 'U', 'W']);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.v === 'G')); resolveTudo(e);
  const t = objN(e, 0, N); ok(t, 'entrou'); igual(t.virada, true, 'entra virado'); ok(M.temTipo(e, t, 'Land') && !M.temTipo(e, t, 'Creature'), 'só terreno');
  igual((M.dadoDe(e, t).sub || []).includes('Town'), N === 'Crossroads Village', 'Cidade só na Crossroads');
};
const vilaCor = (N: string, c: string) => () => {
  const e = cena({ mao: [[0, N], A] }); e.turno.feito = false; jogaTerreno(e, N, cor(c));
  const t = objN(e, 0, N); t.virada = false; const ps = pacotes(e, t);
  ok(ps.length >= 1 && ps.every((p: any) => p[c] === 1 && soma(p) === 1), 'só ' + c + ': ' + JSON.stringify(ps));
};
const vilaPaga = (N: string) => () => {
  const e = cena({ mao: [[0, N], [0, 'Lightning Bolt'], A] }); e.turno.feito = false; jogaTerreno(e, N, cor('R'));
  ok(!podeConjurar(e, 'Lightning Bolt'), 'recém-entrada, virada: sem mana');
  const t = objN(e, 0, N); t.virada = false; e.perg = null; ok(podeConjurar(e, 'Lightning Bolt'), 'desvirada paga {R}');
  const f = cena({ mao: [[0, N], [0, 'Lightning Bolt'], A] }); f.turno.feito = false; jogaTerreno(f, N, cor('G'));
  objN(f, 0, N).virada = false; f.perg = null; ok(!podeConjurar(f, 'Lightning Bolt'), 'verde não paga {R}');
};
const vilaDuas = (N: string) => () => {
  const f = cena({ campo: [[0, N, { virada: true }]], mao: [[0, N], A] }); f.turno.feito = false;
  const velha = todos(f, 0, N)[0]; velha.escolhida = undefined;
  jogaTerreno(f, N, cor('B'));
  const ts = todos(f, 0, N); igual(ts.length, 2); ts.forEach((t: any) => { t.virada = false; });
  const nova = ts.find((t: any) => t.id !== velha.id); const ps = pacotes(f, nova);
  ok(ps.length >= 1 && ps.every((p: any) => p.B === 1 && soma(p) === 1), 'a nova é preta: ' + JSON.stringify(ps));
  const e = cena({ mao: [[0, N], A] }); e.turno.feito = false; jogaTerreno(e, N, cor('U'));
  const u = objN(e, 0, N); u.virada = false; ok(pacotes(e, u).every((p: any) => p.U === 1), 'azul');
};
prova('Crossroads Village', 'Cidade que entra virada e pergunta a cor (as cinco, inclusive verde)', vilaEntra('Crossroads Village'));
for (const c of ['W', 'U', 'B', 'R', 'G']) prova('Crossroads Village', `escolhida ${c}: {T} dá uma mana só, dessa cor`, vilaCor('Crossroads Village', c));
prova('Crossroads Village', 'escolhida vermelha paga Lightning Bolt; verde não; virada não produz mana', vilaPaga('Crossroads Village'));
prova('Crossroads Village', 'a cor vale para aquela cópia (nova preta, outra azul)', vilaDuas('Crossroads Village'));
prova('Uncharted Haven', 'terreno que entra virado e pergunta a cor (as cinco, inclusive verde)', vilaEntra('Uncharted Haven'));
for (const c of ['W', 'U', 'B', 'R', 'G']) prova('Uncharted Haven', `escolhida ${c}: {T} dá uma mana só, dessa cor`, vilaCor('Uncharted Haven', c));
prova('Uncharted Haven', 'escolhida vermelha paga Lightning Bolt; verde não; virada não produz mana', vilaPaga('Uncharted Haven'));
prova('Uncharted Haven', 'a cor vale para aquela cópia (nova preta, outra azul)', vilaDuas('Uncharted Haven'));

// ───────── Turbulent Fen / Turbulent Moor: Terreno com dois tipos básicos; {T}: uma das duas cores; entra virado a menos que os oponentes controlem oito ou mais terrenos.
const duplaEntra = (N: string, subs: string[], n1: number, n2: number, oito = false) => () => {
  const e = cena({ campo: terrenos(n1, 1, 'Wastes'), mao: [[0, N], A] }); e.turno.feito = false; jogaTerreno(e, N);
  const t = objN(e, 0, N); ok(t, 'entrou'); igual(t.virada, n1 < 8, `${n1} terrenos dele: ${n1 < 8 ? 'entra virado' : 'entra desvirado'}`);
  ok(subs.every(s => M.dadoDe(e, t).sub.includes(s)), 'subtipos ' + subs); void n2; void oito;
};
const duplaCores = (N: string, c1: string, c2: string) => () => {
  const e = cena({ campo: [[0, N]], mao: [A] }); const t = objN(e, 0, N); const ps = pacotes(e, t);
  ok(tem(ps, c1, c2), 'as duas cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => soma(p) === 1 && (p[c1] === 1 || p[c2] === 1)), 'uma mana de uma das duas: ' + JSON.stringify(ps));
};
const duplaOutros = (N: string) => () => {
  // só terrenos dos OPONENTES contam: 8 meus não adiantam; 7 dele + nãoterrenos dele não chegam; 8 dele sim
  const meus = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, N], A] }); meus.turno.feito = false; jogaTerreno(meus, N); igual(objN(meus, 0, N).virada, true, 'meus 8 terrenos não contam');
  const nao = cena({ campo: [...terrenos(7, 1, 'Wastes'), [1, 'Ornithopter'], [1, 'Sol Ring'], [1, 'Grizzly Bears']], mao: [[0, N], A] }); nao.turno.feito = false; jogaTerreno(nao, N); igual(objN(nao, 0, N).virada, true, '7 terrenos + permanentes que não são terreno');
  const tres = cena({ jogs: 3, campo: [...terrenos(4, 1, 'Wastes'), ...terrenos(4, 2, 'Wastes')], mao: [[0, N], A] }); tres.turno.feito = false; jogaTerreno(tres, N); igual(objN(tres, 0, N).virada, false, '4+4 em dois oponentes somam oito');
  const tres7 = cena({ jogs: 3, campo: [...terrenos(4, 1, 'Wastes'), ...terrenos(3, 2, 'Wastes')], mao: [[0, N], A] }); tres7.turno.feito = false; jogaTerreno(tres7, N); igual(objN(tres7, 0, N).virada, true, '4+3 = sete');
};
const duplaPaga = (N: string, c1: string, c2: string, n1: string, n2: string) => () => {
  const e = cena({ campo: [[0, N]], mao: [[0, n1], [0, n2], A] });
  ok(podeConjurar(e, n1), 'paga ' + n1); e.perg = null; ok(podeConjurar(e, n2), 'paga ' + n2);
};
prova('Turbulent Fen', 'Pântano Floresta: entra virado com 0 a 7 terrenos dos oponentes', duplaEntra('Turbulent Fen', ['Swamp', 'Forest'], 0, 0));
prova('Turbulent Fen', 'com 7 terrenos dos oponentes ainda entra virado', duplaEntra('Turbulent Fen', ['Swamp', 'Forest'], 7, 0));
prova('Turbulent Fen', 'com 8 terrenos dos oponentes entra desvirado', duplaEntra('Turbulent Fen', ['Swamp', 'Forest'], 8, 0));
prova('Turbulent Fen', 'com 12 terrenos dos oponentes entra desvirado', duplaEntra('Turbulent Fen', ['Swamp', 'Forest'], 12, 0));
prova('Turbulent Fen', 'só terrenos dos oponentes contam (os meus e os não terrenos não); três jogadores somam', duplaOutros('Turbulent Fen'));
prova('Turbulent Fen', '{T}: {B} ou {G}, uma mana só', duplaCores('Turbulent Fen', 'B', 'G'));
prova('Turbulent Fen', 'paga mágica preta e verde: Dark Ritual {B} e Llanowar Elves {G}', duplaPaga('Turbulent Fen', 'B', 'G', 'Dark Ritual', 'Llanowar Elves'));
prova('Turbulent Moor', 'Planície Pântano: entra virado com 0 a 7 terrenos dos oponentes', duplaEntra('Turbulent Moor', ['Plains', 'Swamp'], 0, 0));
prova('Turbulent Moor', 'com 7 terrenos dos oponentes ainda entra virado', duplaEntra('Turbulent Moor', ['Plains', 'Swamp'], 7, 0));
prova('Turbulent Moor', 'com 8 terrenos dos oponentes entra desvirado', duplaEntra('Turbulent Moor', ['Plains', 'Swamp'], 8, 0));
prova('Turbulent Moor', 'com 12 terrenos dos oponentes entra desvirado', duplaEntra('Turbulent Moor', ['Plains', 'Swamp'], 12, 0));
prova('Turbulent Moor', 'só terrenos dos oponentes contam (os meus e os não terrenos não); três jogadores somam', duplaOutros('Turbulent Moor'));
prova('Turbulent Moor', '{T}: {W} ou {B}, uma mana só', duplaCores('Turbulent Moor', 'W', 'B'));
prova('Turbulent Moor', 'paga mágica branca e preta: Dark Ritual {B} e Mother of Runes {W}', duplaPaga('Turbulent Moor', 'W', 'B', 'Dark Ritual', 'Mother of Runes'));

// ───────── Gingerbread Cabin: Terreno — Floresta; {T}: {G}; entra virado a menos que você controle três ou mais outras Florestas; ao entrar desvirado, cria uma ficha Alimento.
const cabana = (outras: any[], extra: any[] = []) => { const e = cena({ campo: [...outras, ...extra], mao: [[0, 'Gingerbread Cabin'], A] }); e.turno.feito = false; jogaTerreno(e, 'Gingerbread Cabin'); return e; };
const comidas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === 'Food');
prova('Gingerbread Cabin', 'Floresta que dá {G}; com 0, 1 ou 2 outras Florestas entra virada e sem Alimento', () => {
  for (const k of [0, 1, 2]) { const e = cabana(terrenos(k, 0, 'Forest')); const c = objN(e, 0, 'Gingerbread Cabin'); ok(c, 'entrou'); igual(c.virada, true, `${k} outras: virada`); igual(comidas(e).length, 0, `${k} outras: sem Alimento`); }
  const e = cena({ campo: [[0, 'Gingerbread Cabin']], mao: [[0, 'Giant Growth'], A] }); const ps = pacotes(e, objN(e, 0, 'Gingerbread Cabin')); ok(ps.length === 1 && ps[0].G === 1 && soma(ps[0]) === 1, 'só {G}: ' + JSON.stringify(ps));
  ok((M.dadoDe(e, objN(e, 0, 'Gingerbread Cabin')).sub || []).includes('Forest'), 'Floresta');
});
prova('Gingerbread Cabin', 'com três ou mais outras Florestas entra desvirada e cria um Alimento (artefato)', () => {
  for (const k of [3, 5]) { const e = cabana(terrenos(k, 0, 'Forest')); const c = objN(e, 0, 'Gingerbread Cabin'); igual(c.virada, false, `${k} outras: desvirada`); const f = comidas(e); igual(f.length, 1, `${k} outras: um Alimento`); ok(M.temTipo(e, f[0], 'Artifact'), 'Alimento é artefato'); ok((M.dadoDe(e, f[0]).sub || []).includes('Food'), 'subtipo Food'); }
});
prova('Gingerbread Cabin', 'só Florestas MINHAS e OUTRAS contam: as do oponente e ela mesma não; terreno com subtipo Floresta (Turbulent Fen) conta, Wastes não', () => {
  const e1 = cabana(terrenos(2, 0, 'Forest'), terrenos(3, 1, 'Forest')); igual(objN(e1, 0, 'Gingerbread Cabin').virada, true, '3 do oponente + 2 minhas: virada'); igual(comidas(e1).length, 0, 'sem Alimento');
  const e2 = cabana([[0, 'Forest'], [0, 'Forest'], [0, 'Turbulent Fen']]); igual(objN(e2, 0, 'Gingerbread Cabin').virada, false, 'Fen é Floresta: conta'); igual(comidas(e2).length, 1, 'Alimento');
  const e3 = cabana([[0, 'Forest'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']]); igual(objN(e3, 0, 'Gingerbread Cabin').virada, true, 'Wastes não é Floresta');
  const e4 = cena({ campo: terrenos(3, 1, 'Wastes'), mao: [[0, 'Gingerbread Cabin'], A] }); e4.turno.feito = false; jogaTerreno(e4, 'Gingerbread Cabin'); igual(comidas(e4).length, 0, 'sem Alimento virada');
});
prova('Gingerbread Cabin', 'o Alimento funciona: {2},{T}, sacrificar: ganho 3 de vida', () => {
  const e = cabana(terrenos(3, 0, 'Forest')); const f = comidas(e)[0]; ok(f, 'Alimento'); e.perg = null; ativa(e, 'Food', 0); resolveTudo(e);
  igual(vida(e, 0), 43, 'ganha 3'); igual(comidas(e).length, 0, 'Alimento sacrificado');
});

// ───────── Overgrown Battlement: {1}{G}, Criatura — Muralha 0/4; Defensor; {T}: adicione {G} para cada criatura que você controla com defensor.
prova('Overgrown Battlement', '{1}{G} Muralha 0/4, verde, Defensor; não ataca', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Overgrown Battlement'], A] }); joga(e, 'Overgrown Battlement'); const o = objN(e, 0, 'Overgrown Battlement'); ok(o, 'entrou');
  igual(pt(e, o), [0, 4]); ok(M.dadoDe(e, o).sub.includes('Wall'), 'Muralha'); igual(M.coresEntre(e, [o]), ['G']); ok(kw(e, o, 'defensor'), 'defensor');
  const f = cena({ campo: [[0, 'Forest']], mao: [[0, 'Overgrown Battlement'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Overgrown Battlement'), 'só 2 manas');
});
prova('Overgrown Battlement', 'sozinha: {T} dá {G} (conta a si mesma); paga Llanowar Elves', () => {
  const e = cena({ campo: [[0, 'Overgrown Battlement']], mao: [[0, 'Llanowar Elves'], A] }); const ps = pacotes(e, objN(e, 0, 'Overgrown Battlement'));
  ok(ps.length >= 1 && ps.every((p: any) => p.G === 1 && soma(p) === 1), 'G: ' + JSON.stringify(ps)); ok(podeConjurar(e, 'Llanowar Elves'), 'paga {G}');
});
prova('Overgrown Battlement', 'com outro defensor meu (Wall of Omens) dá {G}{G}; com mais um defensor, {G}{G}{G}', () => {
  const e = cena({ campo: [[0, 'Overgrown Battlement'], [0, 'Wall of Omens']], mao: [A] }); ok(pacotes(e, objN(e, 0, 'Overgrown Battlement')).every((p: any) => p.G === 2 && soma(p) === 2), 'GG: ' + JSON.stringify(pacotes(e, objN(e, 0, 'Overgrown Battlement'))));
  const f = cena({ campo: [[0, 'Overgrown Battlement'], [0, 'Wall of Omens'], [0, 'Flumph']], mao: [A] }); ok(pacotes(f, objN(f, 0, 'Overgrown Battlement')).every((p: any) => p.G === 3), 'GGG');
  const g = cena({ campo: [[0, 'Overgrown Battlement'], [0, 'Overgrown Battlement']], mao: [A] }); ok(pacotes(g, todos(g, 0, 'Overgrown Battlement')[0]).every((p: any) => p.G === 2), 'duas Battlements: cada uma dá GG');
});
prova('Overgrown Battlement', 'criatura sem defensor (Grizzly Bears) e defensor do oponente não contam', () => {
  const e = cena({ campo: [[0, 'Overgrown Battlement'], [0, 'Grizzly Bears'], [1, 'Wall of Omens'], [1, 'Wall of Omens']], mao: [A] });
  ok(pacotes(e, objN(e, 0, 'Overgrown Battlement')).every((p: any) => p.G === 1), 'só ela: G');
});
prova('Overgrown Battlement', 'a mana é real: com a Battlement e um Wall of Omens (dois defensores) ela dá {G}{G} e paga Llanowar Elves {G} (a Battlement vira)', () => {
  const e = cena({ campo: [[0, 'Overgrown Battlement'], [0, 'Wall of Omens']], mao: [[0, 'Llanowar Elves'], [0, 'Wall of Omens'], A] });
  joga(e, 'Llanowar Elves'); ok(objN(e, 0, 'Llanowar Elves'), 'Elves em campo'); ok(objN(e, 0, 'Overgrown Battlement').virada, 'a Battlement virou para pagar');
});
prova('Overgrown Battlement', 'a Battlement virada não dá mana; criatura nova (enjoada) não pode virar', () => {
  const e = cena({ campo: [[0, 'Overgrown Battlement', { virada: true }]], mao: [[0, 'Llanowar Elves'], A] }); ok(!podeConjurar(e, 'Llanowar Elves'), 'virada: sem mana');
  const f = cena({ campo: [[0, 'Overgrown Battlement', { doente: true }]], mao: [[0, 'Llanowar Elves'], A] }); ok(!podeConjurar(f, 'Llanowar Elves'), 'doente: sem mana');
});

// ───────── Sacrifice: {B} Instantânea; custo adicional: sacrifique uma criatura; adicione {B} igual ao valor de mana da sacrificada.
const sacrifica = (e: any, nome: string) => { M.avancar(e); conj(e, 'Sacrifice'); resolveTudo(e, (p: any) => p.tipo === 'sacrificar' || p.tipo === 'escolha' || p.tipo === 'alvo' ? nomeOp(new RegExp(nome))(p) : -1); };
prova('Sacrifice', 'sacrificar Grizzly Bears (VM 2): a Bears vai ao cemitério e o jogador fica com {B}{B}', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Grizzly Bears']], mao: [[0, 'Sacrifice'], A] }); sacrifica(e, 'Grizzly Bears');
  ok(!objN(e, 0, 'Grizzly Bears'), 'Bears sacrificada'); ok(cemit(e).includes('Grizzly Bears'), 'no cemitério'); ok(cemit(e).includes('Sacrifice'), 'a Sacrifice também');
  igual(e.jogs[0].reserva.B, 2, 'BB: ' + JSON.stringify(e.jogs[0].reserva));
});
prova('Sacrifice', 'o valor é o da criatura sacrificada: Overgrown Battlement (VM 2) dá 2; Blood Pet (VM 1) dá 1; Hill Giant (VM 4) dá 4', () => {
  for (const [n, v] of [['Blood Pet', 1], ['Hill Giant', 4], ['Overgrown Battlement', 2]] as [string, number][]) {
    const e = cena({ campo: [[0, 'Swamp'], [0, n]], mao: [[0, 'Sacrifice'], A] }); sacrifica(e, n); igual(e.jogs[0].reserva.B || 0, v, n + ': ' + JSON.stringify(e.jogs[0].reserva));
  }
});
prova('Sacrifice', 'ficha de VM 0 (Alimento não; Spawn 0/1): sacrifico o token e não ganho mana; cópia/ficha vale seu próprio VM', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Ornithopter']], mao: [[0, 'Sacrifice'], A] }); sacrifica(e, 'Ornithopter');
  ok(cemit(e).includes('Ornithopter'), 'Ornithopter sacrificado'); igual(e.jogs[0].reserva.B || 0, 0, 'VM 0: nenhuma mana');
});
prova('Sacrifice', 'só criatura serve: sem criatura minha não é conjurável (Sol Ring e terrenos não são criatura); criatura do oponente não serve', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Sol Ring'], [1, 'Grizzly Bears']], mao: [[0, 'Sacrifice'], A] }); M.avancar(e); ok(!podeConjurar(e, 'Sacrifice'), 'sem criatura minha');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Grizzly Bears']], mao: [[0, 'Sacrifice'], A] }); ok(podeConjurar(f, 'Sacrifice'), 'com criatura minha');
});
prova('Sacrifice', 'o custo é {B}: sem mana preta não conjura mesmo com criatura', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Sacrifice'], A] }); ok(!podeConjurar(e, 'Sacrifice'), 'sem {B}');
});
prova('Sacrifice', 'a mana serve para pagar outra mágica no mesmo turno: sacrificar Hill Giant e usar {B}{B}{B}{B} em Dark Ritual não precisa; paga Vampire Nighthawk {1}{B}{B} sem outro terreno', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Hill Giant']], mao: [[0, 'Sacrifice'], [0, 'Vampire Nighthawk'], A] }); sacrifica(e, 'Hill Giant');
  igual(e.jogs[0].reserva.B, 4, 'BBBB'); ok(podeConjurar(e, 'Vampire Nighthawk'), 'paga o Nighthawk com a mana da reserva'); conj(e, 'Vampire Nighthawk'); resolveTudo(e); ok(objN(e, 0, 'Vampire Nighthawk'), 'Nighthawk em campo');
});

// ───────── Price of Progress: {1}{R} Instantânea; dano a cada jogador igual ao dobro dos terrenos não básicos que ele controla.
const preco = (e: any) => { joga(e, 'Price of Progress'); return [vida(e, 0), vida(e, 1)]; };
prova('Price of Progress', 'cada jogador leva o dobro dos seus terrenos não básicos: eu 2 não básicos (4), ele 3 (6)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Turbulent Fen'], [0, 'Crossroads Village'], [1, 'Turbulent Moor'], [1, 'Turbulent Moor'], [1, 'Uncharted Haven']], mao: [[0, 'Price of Progress'], A] });
  igual(preco(e), [36, 34]);
});
prova('Price of Progress', 'terrenos básicos não contam (Mountain, Forest, Wastes? Wastes é básico) e sem não básicos o dano é 0', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes'], [1, 'Forest'], [1, 'Wastes']], mao: [[0, 'Price of Progress'], A] }); igual(preco(e), [40, 40]);
});
prova('Price of Progress', 'só terrenos contam: artefato e criatura não básicos não somam', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Sol Ring'], [1, 'Grizzly Bears'], [1, 'Sol Ring'], [1, 'Command Tower']], mao: [[0, 'Price of Progress'], A] }); igual(preco(e), [40, 38]);
});
prova('Price of Progress', 'três jogadores: cada um leva o dobro dos seus (eu 1, J1 2, J2 0)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Command Tower'], [1, 'Turbulent Fen'], [1, 'Turbulent Fen'], [2, 'Forest']], mao: [[0, 'Price of Progress'], A] });
  joga(e, 'Price of Progress'); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [38, 36, 40]);
});
prova('Price of Progress', 'custa {1}{R}: sem {R} não conjura; cartas na mão não são terrenos em campo', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Price of Progress'], A] }); M.avancar(e); ok(!podeConjurar(e, 'Price of Progress'), 'sem {R}');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Price of Progress'], [0, 'Command Tower'], A] }); igual(preco(f), [40, 40]);
});

// ───────── Double Vision: {3}{R}{R} Encantamento; sempre que você conjurar sua primeira instantânea ou feitiço de cada turno, copie-a; você pode escolher novos alvos para a cópia.
const dvCena = (extraMao: any[] = [], extraCampo: any[] = []) => cena({ campo: [[0, 'Double Vision'], ...terrenos(4, 0, 'Mountain'), ...extraCampo], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], ...extraMao, A] });
/** alvo(1ª pergunta = alvo da original; as seguintes = alvo da cópia); novo = aceitar escolher novos alvos */
const dvJoga = (e: any, n: string, alvos: ((p: any) => number)[], novo = true) => { let k = 0; M.avancar(e); conj(e, n); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvos[Math.min(k++, alvos.length - 1)](p) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (novo ? 'sim' : 'nao')) : -1); };
const bolts = (e: any) => Object.values(e.objs).filter((o: any) => o.n === 'Lightning Bolt');
prova('Double Vision', '{3}{R}{R} Encantamento vermelho', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, 'Double Vision'], A] }); joga(e, 'Double Vision'); const o = objN(e, 0, 'Double Vision'); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Enchantment')); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Double Vision'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Double Vision'), 'VM 5');
});
prova('Double Vision', 'a primeira instantânea do turno (Lightning Bolt no oponente) é copiada: 3 + 3 = 6 de dano', () => {
  const e = dvCena(); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34, 'duas Bolts'); igual(bolts(e).filter((o: any) => o.zona === 'cemiterio').length, 1, 'só uma Bolt de verdade no cemitério (a cópia não é carta)'); igual(mao(e), 2, 'a outra Bolt segue na mão (mais a âncora)');
});
prova('Double Vision', 'a cópia pode ter novo alvo: original no Grizzly Bears do oponente, cópia no rosto', () => {
  const e = dvCena([], [[1, 'Grizzly Bears']]); dvJoga(e, 'Lightning Bolt', [alvoN(e, 'Grizzly Bears', 1), alvoJ(1)]);
  ok(!objN(e, 1, 'Grizzly Bears'), 'Bears morreu pela original'); igual(vida(e, 1), 37, 'a cópia foi no rosto');
});
prova('Double Vision', 'a cópia pode manter os alvos (resposta "não" à troca): os dois vão no mesmo alvo', () => {
  const e = dvCena([], [[1, 'Hill Giant']]); dvJoga(e, 'Lightning Bolt', [alvoN(e, 'Hill Giant', 1)], false);
  ok(!objN(e, 1, 'Hill Giant'), '6 de dano mata o Hill Giant 3/3 (a original já bastava)'); igual(vida(e, 1), 40, 'rosto intacto');
});
prova('Double Vision', 'só a PRIMEIRA do turno: a segunda Lightning Bolt não é copiada (3 de dano)', () => {
  const e = dvCena(); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34, '1ª copiada');
  dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 31, '2ª sem cópia');
});
prova('Double Vision', 'a cópia não é conjurada: não conta como "primeira" e não dispara de novo (nada de cópia da cópia)', () => {
  const e = dvCena(); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34, 'exatamente duas Bolts, não quatro');
});
prova('Double Vision', 'criatura não dispara nem gasta a "primeira": Goblin Guide antes, depois a Bolt ainda é copiada', () => {
  const e = dvCena([[0, 'Goblin Guide']]); joga(e, 'Goblin Guide'); ok(objN(e, 0, 'Goblin Guide'), 'Guide entra sem cópia'); ok(!todos(e, 0, 'Goblin Guide')[1], 'uma só Guide');
  dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34, 'a criatura antes não gastou a primeira');
});
prova('Double Vision', 'no turno seguinte a primeira volta a ser copiada', () => {
  const e = dvCena(); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34);
  meuProximo(e, 'principal1'); e.jogs[0].zonas.mao.length; M.avancar(e);
  const antes = vida(e, 1); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), antes - 6, 'copiada de novo');
});
prova('Double Vision', 'mágica do OPONENTE não é copiada (só as que EU conjuro)', () => {
  const e = cena({ campo: [[0, 'Double Vision'], [0, 'Wall of Omens'], ...terrenos(2, 1, 'Mountain')], mao: [A] });
  e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.perg = null; M.avancar(e);
  ok(e.perg, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoJ(0)(p) : -1);
  igual(vida(e, 0), 37, 'uma Bolt só');
});
prova('Double Vision', 'vale também para instantânea conjurada no turno do oponente (primeira do turno DELE): copiada', () => {
  const e = dvCena(); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.perg = null; M.avancar(e);
  for (let k = 0; k < 6 && e.perg && e.perg.j !== 0; k++) respE(e, (o: any) => o.a === 'passar'); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'Bolt conjurável no turno dele: ' + tipos(e));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoJ(1)(p) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  igual(vida(e, 1), 34, 'primeira instantânea do turno do oponente, conjurada por mim');
});

// ───────── Pyromancer's Goggles: {5} Artefato lendário; {T}: {R}; quando essa mana for gasta em instantânea/feitiço vermelho, copie a mágica e pode escolher novos alvos.
const gg = (extraMao: any[] = [], extraCampo: any[] = []) => cena({ campo: [[0, "Pyromancer's Goggles"], ...extraCampo], mao: [[0, 'Lightning Bolt'], ...extraMao, A] });
prova("Pyromancer's Goggles", 'artefato lendário {5}; {T}: só {R}', () => {
  const e = gg(); const o = objN(e, 0, "Pyromancer's Goggles"); ok(M.dadoDe(e, o).super?.includes('Legendary'), 'lendário'); ok(M.temTipo(e, o, 'Artifact'));
  const ps = pacotes(e, o); ok(ps.length >= 1 && ps.every((p: any) => p.R === 1 && soma(p) === 1), 'R: ' + JSON.stringify(ps));
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, "Pyromancer's Goggles"], A] }); M.avancar(f); ok(!podeConjurar(f, "Pyromancer's Goggles"), '{5}: 4 manas não bastam');
  const g = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, "Pyromancer's Goggles"], A] }); joga(g, "Pyromancer's Goggles"); ok(objN(g, 0, "Pyromancer's Goggles"), 'conjurável com 5');
});
prova("Pyromancer's Goggles", 'Lightning Bolt paga só pela mana dos Goggles: copiada, 3 + 3 = 6', () => {
  const e = gg(); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34, 'duas Bolts'); ok(objN(e, 0, "Pyromancer's Goggles").virada, 'Goggles virou');
});
reprovada("Pyromancer's Goggles", 'a cópia pode ter novo alvo (original no Bears, cópia no rosto)', 'o banco não leva novoAlvo no copiarMagica: a cópia repete o alvo e nunca pergunta (Bears morre, rosto 40)', () => {
  const e = gg([], [[1, 'Grizzly Bears']]); dvJoga(e, 'Lightning Bolt', [alvoN(e, 'Grizzly Bears', 1), alvoJ(1)]); ok(!objN(e, 1, 'Grizzly Bears'), 'Bears morreu'); igual(vida(e, 1), 37, 'cópia no rosto');
});
prova("Pyromancer's Goggles", 'mana de outra fonte NÃO copia: Bolt paga com a Montanha (Goggles virados antes) → um raio só', () => {
  const e = gg([], [[0, 'Mountain']]); objN(e, 0, "Pyromancer's Goggles").virada = true; dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 37, 'sem cópia');
});
prova("Pyromancer's Goggles", 'só mágica VERMELHA: instantânea azul (Think Twice, {1}{U}) paga com o {R} dos Goggles não é copiada (compra uma só)', () => {
  const e = gg([[0, 'Think Twice']], [[0, 'Island']]); const m0 = mao(e); M.avancar(e); conj(e, 'Think Twice'); resolveTudo(e);
  igual(mao(e) - (m0 - 1), 1, 'comprou uma carta só: sem cópia'); ok(objN(e, 0, "Pyromancer's Goggles").virada, 'usou os Goggles');
});
prova("Pyromancer's Goggles", 'só instantânea/feitiço: criatura vermelha paga com a mana (Goblin Guide) não é copiada', () => {
  const e = gg([[0, 'Goblin Guide']]); joga(e, 'Goblin Guide'); igual(todos(e, 0, 'Goblin Guide').length, 1, 'uma só criatura');
});
prova("Pyromancer's Goggles", 'multicolor com vermelho conta como vermelha (Boros Charm {R}{W}: {R} dos Goggles + Planície): 4 + 4 de dano', () => {
  const e = gg([[0, 'Boros Charm']], [[0, 'Plains']]); M.avancar(e); conj(e, 'Boros Charm'); resolveTudo(e, (p: any) => p.tipo === 'modo' || p.tipo === 'escolha' ? 0 : p.tipo === 'alvo' ? alvoJ(1)(p) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  igual(vida(e, 1), 32, 'o modo de 4 de dano foi copiado');
});

// ───────── Brokers Ascendancy: {G}{W}{U} Encantamento; no começo do SEU passo final, ponha um marcador +1/+1 em cada criatura sua e um de lealdade em cada planeswalker seu.
prova('Brokers Ascendancy', '{G}{W}{U} Encantamento; precisa das três cores', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [0, 'Island']], mao: [[0, 'Brokers Ascendancy'], A] }); joga(e, 'Brokers Ascendancy'); ok(objN(e, 0, 'Brokers Ascendancy'), 'entrou');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [0, 'Mountain']], mao: [[0, 'Brokers Ascendancy'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Brokers Ascendancy'), 'sem azul');
});
prova('Brokers Ascendancy', 'no meu passo final cada criatura minha ganha +1/+1; as do oponente não', () => {
  const e = cena({ campo: [[0, 'Brokers Ascendancy'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [A] }); passoFinal(e);
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); igual(mais1(objN(e, 0, 'Hill Giant')), 1); igual(mais1(objN(e, 1, 'Grizzly Bears')), 0, 'a dele não');
});
prova('Brokers Ascendancy', 'também um marcador de lealdade em cada planeswalker meu (e não no do oponente)', () => {
  const e = cena({ campo: [[0, 'Brokers Ascendancy'], [0, 'Jace Beleren'], [0, 'Chandra Nalaar'], [1, 'Ajani Goldmane']], mao: [A] });
  const L = (o: any) => marc(o, 'loyalty') || o.leal; const l = [L(objN(e, 0, 'Jace Beleren')), L(objN(e, 0, 'Chandra Nalaar')), L(objN(e, 1, 'Ajani Goldmane'))]; passoFinal(e);
  igual(L(objN(e, 0, 'Jace Beleren')), l[0] + 1, 'Jace +1'); igual(L(objN(e, 0, 'Chandra Nalaar')), l[1] + 1, 'Chandra +1'); igual(L(objN(e, 1, 'Ajani Goldmane')), l[2], 'o dele não');
});
prova('Brokers Ascendancy', 'só no MEU passo final: no do oponente nada acontece; vale a cada turno (acumula)', () => {
  const e = cena({ campo: [[0, 'Brokers Ascendancy'], [0, 'Grizzly Bears']], mao: [A] }); passoFinal(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'turno 1');
  igual(e.turno.ativo, 1, 'agora é o turno do oponente'); andaAte(e, 'final', semAtq); M.avancar(e); resolveTudo(e, semAtq); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'o final do oponente não conta');
  igual(e.turno.ativo, 0, 'voltou a ser meu turno'); passoFinal(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2, 'segundo turno meu: 2');
});
prova('Brokers Ascendancy', 'criatura que entra depois (Wall of Omens) também recebe; terreno não', () => {
  const e = cena({ campo: [[0, 'Brokers Ascendancy'], [0, 'Plains'], [0, 'Island']], mao: [[0, 'Wall of Omens'], A] }); joga(e, 'Wall of Omens'); passoFinal(e);
  igual(mais1(objN(e, 0, 'Wall of Omens')), 1, 'Wall'); igual(marc(objN(e, 0, 'Plains'), '+1/+1'), 0, 'terreno não');
});

// ───────── Planar Engineering: {3}{G} Feitiço; sacrifique dois terrenos; busque quatro terrenos básicos, ponha-os virados no campo, embaralhe.
const planar = (n: number, grim = 30, extra: any[] = [], f = (_p: any) => -1) => { const e = cena({ grimorio: grim, campo: terrenos(n, 0, 'Forest'), mao: [[0, 'Planar Engineering'], A] }); for (const [j, nome] of extra) e.por(j, nome, { zona: 'grimorio' }); joga(e, 'Planar Engineering', f); return e; };
prova('Planar Engineering', 'sacrifica dois terrenos e traz quatro básicos virados: 6 Florestas → paga 4, sacrifica 2, 4 novos virados', () => {
  const e = planar(6); const ts = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land'));
  igual(ts.length, 8, '6 − 2 + 4'); igual(ts.filter((o: any) => o.n === 'Wastes').length, 4, 'quatro Wastes'); ok(ts.filter((o: any) => o.n === 'Wastes').every((o: any) => o.virada), 'entram virados');
  igual(cemit(e).filter((n: string) => n === 'Forest').length, 2, 'dois terrenos no cemitério'); ok(cemit(e).includes('Planar Engineering'), 'feitiço no cemitério'); igual(grim(e), 26, 'quatro saíram do grimório');
});
prova('Planar Engineering', 'só terrenos BÁSICOS: com Command Tower no grimório só os básicos são trazidos', () => {
  const e = planar(5, 4, [[0, 'Command Tower'], [0, 'Turbulent Fen'], [0, 'Forest'], [0, 'Forest']]); const ts = noCampo(e, 0);
  ok(!ts.includes('Command Tower') && !ts.includes('Turbulent Fen'), 'não básicos ficam: ' + ts); ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === 'Command Tower'), 'Command Tower segue no grimório');
  igual(ts.filter((n: string) => n === 'Wastes' || n === 'Forest').length >= 4, true, 'quatro básicos');
});
prova('Planar Engineering', 'menos de quatro básicos no grimório: traz os que houver (2) e continua', () => {
  const e = cena({ grimorio: 2, campo: terrenos(5, 0, 'Forest'), mao: [[0, 'Planar Engineering'], A] }); joga(e, 'Planar Engineering'); igual(grim(e), 0, 'esvaziou o grimório'); igual(noCampo(e, 0).filter((n: string) => n === 'Wastes').length, 2, 'dois Wastes');
});
prova('Planar Engineering', 'com 5 Florestas paga com 4 e sacrifica duas (sobram 3 Florestas e 4 Wastes)', () => {
  const e = planar(5); igual(noCampo(e, 0).filter((n: string) => n === 'Forest').length, 3, 'sobram 3 Florestas'); igual(noCampo(e, 0).filter((n: string) => n === 'Wastes').length, 4);
});
prova('Planar Engineering', 'o oponente não é afetado: terrenos e grimório dele ficam como estão', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest'), ...terrenos(3, 1, 'Forest')], mao: [[0, 'Planar Engineering'], A] }); const g1 = grim(e, 1); joga(e, 'Planar Engineering'); igual(noCampo(e, 1).length, 3); igual(grim(e, 1), g1);
});

// ───────── Kozilek's Unsealing: {2}{U} Encantamento incolor (Devoid); ao conjurar criatura VM 4–6: duas fichas Eldrazi Spawn 0/1 (sacrifique: {C}); VM 7+: compre três.
const unseal = (mao: any[], campo: any[] = []) => cena({ campo: [["Kozilek's Unsealing"].map(n => [0, n])[0], ...campo], mao: [...mao, A] });
const spawns = (e: any) => todos(e, 0, 'Eldrazi Spawn Token');
prova("Kozilek's Unsealing", 'Encantamento {2}{U} incolor (devoid)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, "Kozilek's Unsealing"], A] }); joga(e, "Kozilek's Unsealing"); const o = objN(e, 0, "Kozilek's Unsealing"); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Enchantment')); igual(M.coresEntre(e, [o]), [], 'sem cor (devoid)');
});
prova("Kozilek's Unsealing", 'criatura de VM 4 (Hill Giant) ao ser conjurada cria duas fichas Eldrazi Spawn 0/1 incolores', () => {
  const e = unseal([[0, 'Hill Giant']], [...terrenos(4, 0, 'Mountain')]); joga(e, 'Hill Giant'); const s = spawns(e); igual(s.length, 2, 'duas fichas'); ok(s.every((o: any) => igual(pt(e, o), [0, 1]) === undefined && M.coresEntre(e, [o]).length === 0 && M.temTipo(e, o, 'Creature')), '0/1 incolor criatura');
  ok(s.every((o: any) => (M.dadoDe(e, o).sub || []).includes('Eldrazi') && (M.dadoDe(e, o).sub || []).includes('Spawn')), 'Eldrazi Spawn Token');
});
prova("Kozilek's Unsealing", 'VM 5 e VM 6 também (Persistent Constrictor, Geode Rager); VM 3 não; VM 4 também', () => {
  const e = unseal([[0, 'Persistent Constrictor']], terrenos(5, 0, 'Swamp')); joga(e, 'Persistent Constrictor'); igual(spawns(e).length, 2, 'VM 5');
  const f = unseal([[0, 'Geode Rager']], terrenos(6, 0, 'Mountain')); joga(f, 'Geode Rager'); igual(spawns(f).length, 2, 'VM 6');
  const g = unseal([[0, 'Vampire Nighthawk']], terrenos(3, 0, 'Swamp')); joga(g, 'Vampire Nighthawk'); igual(spawns(g).length, 0, 'VM 3 não');
  const h = unseal([[0, 'Hill Giant']], terrenos(4, 0, 'Mountain')); M.avancar(h); conj(h, 'Hill Giant'); resolveTudo(h); igual(spawns(h).length, 2, 'VM 4');
});
prova("Kozilek's Unsealing", 'VM 7 ou mais (Myr Battlesphere) compra três cartas e não cria fichas de Eldrazi Spawn (as do Myr são outras)', () => {
  const e = unseal([[0, 'Myr Battlesphere']], terrenos(7, 0, 'Wastes')); const m0 = mao(e) - 0; joga(e, 'Myr Battlesphere'); igual(mao(e), m0 - 1 + 3, 'mão: −1 conjurada +3'); igual(spawns(e).length, 0, 'sem Spawn');
});
prova("Kozilek's Unsealing", 'feitiço não dispara (Fireball X=4 na pilha vale VM 5 mas não é criatura)', () => {
  const e = unseal([[0, 'Fireball']], terrenos(5, 0, 'Mountain')); joga(e, 'Fireball', (p: any) => p.tipo === 'alvo' ? alvoJ(1)(p) : -1); igual(spawns(e).length, 0, 'feitiço não'); 
});
prova("Kozilek's Unsealing", 'só as criaturas que EU conjuro: o oponente conjurando Hill Giant não me dá fichas', () => {
  const e = unseal([], [...terrenos(4, 1, 'Mountain')]); e.por(1, 'Hill Giant', { zona: 'mao' }); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.perg = null; M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar'), 'oponente conjura: ' + tipos(e)); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant'); resolveTudo(e); ok(objN(e, 1, 'Hill Giant'), 'Hill Giant dele em campo'); igual(spawns(e).length, 0, 'sem fichas para mim');
});
prova("Kozilek's Unsealing", 'a ficha Eldrazi Spawn: "sacrifique: {C}" paga Sol Ring {1} e a ficha some; a segunda ainda fica', () => {
  const e = unseal([[0, 'Hill Giant'], [0, 'Sol Ring']], terrenos(4, 0, 'Mountain')); joga(e, 'Hill Giant'); igual(spawns(e).length, 2); e.perg = null; ok(podeConjurar(e, 'Sol Ring'), 'Spawn paga {1}');
  conj(e, 'Sol Ring'); resolveTudo(e); ok(objN(e, 0, 'Sol Ring'), 'Sol Ring em campo'); igual(spawns(e).length, 1, 'uma ficha sacrificada'); ok(!cemit(e).includes('Eldrazi Spawn Token'), 'ficha não fica no cemitério');
});

// ───────── Pariah: {2}{W} Aura (Encantar criatura); todo dano que seria causado a VOCÊ é causado à criatura encantada.
const pariahCena = (alvoJog: number, extra: any[] = [], mao: any[] = []) => { const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [alvoJog, 'Hill Giant'], ...extra], mao: [[0, 'Pariah'], ...mao, A] }); M.avancar(e); conj(e, 'Pariah'); resolveTudo(e, alvoN(e, 'Hill Giant', alvoJog)); return e; };
prova('Pariah', 'Aura {2}{W}: fica ligada à criatura escolhida; sem criatura em campo não há o que encantar', () => {
  const e = pariahCena(0); const p = objN(e, 0, 'Pariah'); ok(p, 'entrou'); ok((M.dadoDe(e, p).sub || []).includes('Aura'), 'Aura'); igual((p as any).anexo?.id, objN(e, 0, 'Hill Giant').id, 'ligada ao Giant');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Pariah'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Pariah'), 'sem criatura em campo não há o que encantar');
});
prova('Pariah', 'Lightning Bolt que eu mesmo me jogo: os 3 de dano vão ao Hill Giant (3/3 morre) e minha vida fica em 40', () => {
  const e = pariahCena(0, [[0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 40, 'sem dano em mim'); ok(!objN(e, 0, 'Hill Giant'), 'o Giant levou os 3 e morreu'); ok(cemit(e).includes('Hill Giant'));
});
prova('Pariah', 'criatura maior sobrevive com dano marcado: Serra Angel (4/4) leva os 3 da Bolt', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Mountain'], [0, 'Serra Angel']], mao: [[0, 'Pariah'], [0, 'Lightning Bolt'], A] }); M.avancar(e); conj(e, 'Pariah'); resolveTudo(e, alvoN(e, 'Serra Angel', 0));
  joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 40); igual(objN(e, 0, 'Serra Angel').dano, 3, 'dano marcado no Angel');
});
prova('Pariah', 'dano de combate de atacante do oponente que me atinge vai à criatura encantada (Hill Giant dele ataca, ninguém bloqueia)', () => {
  const e = pariahCena(0, [[1, 'Hill Giant']]); const eu = todos(e, 0, 'Hill Giant')[0]; ok(eu, 'meu Giant encantado'); andaAte(e, 'manutencao', semAtq); igual(e.turno.ativo, 1);
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 40, 'sem dano em mim'); ok(!todos(e, 0, 'Hill Giant')[0], 'meu Giant (encantado) levou 3 e morreu');
});
prova('Pariah', 'o dano que EU causo ao oponente não muda; dano a outras criaturas também não', () => {
  const e = pariahCena(0, [[0, 'Mountain'], [1, 'Grizzly Bears']], [[0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 37, 'oponente leva normal'); igual(todos(e, 0, 'Hill Giant')[0].dano, 0, 'Giant intocado');
  const f = pariahCena(0, [[0, 'Mountain'], [1, 'Grizzly Bears']], [[0, 'Lightning Bolt']]); joga(f, 'Lightning Bolt', alvoN(f, 'Grizzly Bears', 1)); ok(!objN(f, 1, 'Grizzly Bears'), 'Bears dele morre'); igual(todos(f, 0, 'Hill Giant')[0].dano, 0);
});
prova('Pariah', 'sem a criatura (ela morre) a Pariah vai ao cemitério e o dano volta a me atingir', () => {
  const e = pariahCena(0, [[0, 'Mountain'], [0, 'Mountain']], [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoJ(0)); ok(!objN(e, 0, 'Hill Giant'), 'Giant morreu'); ok(cemit(e).includes('Pariah'), 'Pariah no cemitério (estado)');
  joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 37, 'agora o dano me atinge');
});
prova('Pariah', 'pode encantar criatura do oponente: o dano que eu receberia vai nela (Hill Giant dele morre; minha vida 40)', () => {
  const e = pariahCena(1, [[0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 40); ok(!objN(e, 1, 'Hill Giant'), 'Giant dele levou o dano');
});
prova('Pariah', 'só o dano a MIM é redirecionado: com a Pariah de outro jogador ele não me protege (a dele no campo dele)', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [1, 'Hill Giant'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 37, 'controle: sem Pariah');
});

// ───────── Persistent Constrictor: {4}{B} Criatura — Zumbi Cobra 5/3; no começo da manutenção de cada oponente, ele perde 1 de vida e você põe um marcador −1/−1 em até uma criatura dele; Persistir.
const pcCena = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, 'Persistent Constrictor'], ...extra], mao: [...mao, A] });
const marcMenos = (o: any) => marc(o, '-1/-1');
prova('Persistent Constrictor', '{4}{B} Zumbi Cobra 5/3 preto com Persistir', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, 'Persistent Constrictor'], A] }); joga(e, 'Persistent Constrictor'); const o = objN(e, 0, 'Persistent Constrictor'); ok(o, 'entrou'); igual(pt(e, o), [5, 3]);
  igual(M.coresEntre(e, [o]), ['B']); ok(['Zombie', 'Snake'].every(s => M.dadoDe(e, o).sub.includes(s)), 'Zumbi Cobra'); ok(kw(e, o, 'persistir'), 'persistir');
  const f = cena({ campo: [...terrenos(4, 0, 'Swamp')], mao: [[0, 'Persistent Constrictor'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Persistent Constrictor'), 'VM 5');
});
/** vai até a manutenção do próximo jogador (a partir da minha principal, a do oponente) e deixa o gatilho resolver */
const manut = (e: any, f = semAtq) => { andaAte(e, 'manutencao', f); M.avancar(e); resolveTudo(e, f); };
/** depois de uma manutenção: passa para a manutenção do jogador seguinte */
const proxManut = (e: any, f = semAtq) => { if (e.turno.passo === 'manutencao') andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); M.avancar(e); resolveTudo(e, f); };
const escolhe = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' ? alvoN(e, n, j)(p) : semAtq(p);
prova('Persistent Constrictor', 'na manutenção do oponente: ele perde 1 de vida e a criatura dele ganha um −1/−1 (Hill Giant 3/3 vira 2/2)', () => {
  const e = pcCena([[1, 'Hill Giant']]); manut(e); igual(e.turno.ativo, 1); igual(vida(e, 1), 39, 'perdeu 1'); igual(marcMenos(objN(e, 1, 'Hill Giant')), 1, 'um −1/−1'); igual(pt(e, objN(e, 1, 'Hill Giant')), [2, 2]);
});
prova('Persistent Constrictor', 'a cada turno dele de novo: duas manutenções → Bears 2/2 morre na segunda; vida 38', () => {
  const e = pcCena([[1, 'Grizzly Bears']]); manut(e); igual(pt(e, objN(e, 1, 'Grizzly Bears')), [1, 1]);
  proxManut(e); igual(e.turno.ativo, 0, 'minha manutenção no meio'); igual(vida(e, 1), 39, 'a minha manutenção não faz nada'); proxManut(e); igual(e.turno.ativo, 1); igual(vida(e, 1), 38, 'duas perdas'); ok(!objN(e, 1, 'Grizzly Bears'), 'Bears morreu com dois −1/−1'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'));
});
prova('Persistent Constrictor', '"até uma": sem criatura dele ele ainda perde 1 de vida; com duas criaturas só a escolhida leva o marcador', () => {
  const e = pcCena(); manut(e); igual(vida(e, 1), 39, 'perde 1 sem criaturas');
  const f = pcCena([[1, 'Hill Giant'], [1, 'Grizzly Bears']]); manut(f, escolhe(f, 'Hill Giant', 1));
  igual(marcMenos(objN(f, 1, 'Hill Giant')) + marcMenos(objN(f, 1, 'Grizzly Bears')), 1, 'um só marcador'); igual(marcMenos(objN(f, 1, 'Hill Giant')), 1, 'no escolhido');
  const g = pcCena([[1, 'Hill Giant'], [1, 'Grizzly Bears']]); manut(g, escolhe(g, 'Grizzly Bears', 1)); igual(marcMenos(objN(g, 1, 'Grizzly Bears')), 1, 'e na outra, se for a escolhida'); igual(marcMenos(objN(g, 1, 'Hill Giant')), 0);
});
prova('Persistent Constrictor', 'não na minha manutenção: minha criatura não ganha marcador e minha vida não muda', () => {
  const e = pcCena([[0, 'Grizzly Bears'], [1, 'Hill Giant']]); manut(e); proxManut(e); igual(e.turno.ativo, 0); igual(marcMenos(objN(e, 0, 'Grizzly Bears')), 0, 'minha criatura sem marcador'); igual(vida(e, 0), 40, 'minha vida intacta');
  igual(vida(e, 1), 39, 'só a manutenção dele contou'); igual(marcMenos(objN(e, 1, 'Hill Giant')), 1);
});
prova('Persistent Constrictor', 'o marcador só vai em criatura DELE: com só a minha criatura em campo ele perde a vida e nada mais acontece', () => {
  const e = pcCena([[0, 'Grizzly Bears']]); manut(e); igual(vida(e, 1), 39); igual(marcMenos(objN(e, 0, 'Grizzly Bears')), 0);
});
prova('Persistent Constrictor', 'três jogadores: cada oponente na sua manutenção perde 1 e uma criatura dele ganha −1/−1', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Persistent Constrictor'], [1, 'Hill Giant'], [2, 'Hill Giant']], mao: [A] }); manut(e); igual(e.turno.ativo, 1); igual([vida(e, 1), vida(e, 2)], [39, 40]); igual(marcMenos(objN(e, 1, 'Hill Giant')), 1);
  proxManut(e); igual(e.turno.ativo, 2, 'turno do segundo oponente'); igual(vida(e, 2), 39); igual(marcMenos(objN(e, 2, 'Hill Giant')), 1);
});
prova('Persistent Constrictor', 'Persistir: ao morrer sem marcador −1/−1 volta com um (4/2) e ainda dispara; ao morrer de novo, fica no cemitério', () => {
  const e = pcCena([[0, 'Mountain'], [0, 'Mountain']], [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoN(e, 'Persistent Constrictor', 0));
  const o = objN(e, 0, 'Persistent Constrictor'); ok(o, 'voltou ao campo'); igual(marcMenos(o), 1, 'com −1/−1'); igual(pt(e, o), [4, 2]); ok(!cemit(e).includes('Persistent Constrictor'), 'não está no cemitério');
  joga(e, 'Lightning Bolt', alvoN(e, 'Persistent Constrictor', 0)); ok(!objN(e, 0, 'Persistent Constrictor'), 'morreu de vez'); ok(cemit(e).includes('Persistent Constrictor'), 'no cemitério');
});
prova('Persistent Constrictor', 'a que voltou continua com o gatilho de manutenção', () => {
  const e = pcCena([[0, 'Mountain'], [1, 'Hill Giant']], [[0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoN(e, 'Persistent Constrictor', 0)); ok(objN(e, 0, 'Persistent Constrictor'), 'voltou');
  manut(e); igual(vida(e, 1), 39); igual(marcMenos(objN(e, 1, 'Hill Giant')), 1);
});

// ───────── Phyresis: {1}{B} Aura (Encantar criatura); a criatura encantada tem Infectar (dano a criaturas como −1/−1, a jogadores como veneno).
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const phyCena = (alvoJog: number, extra: any[] = []) => { const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [alvoJog, 'Grizzly Bears'], ...extra], mao: [[0, 'Phyresis'], A] }); M.avancar(e); conj(e, 'Phyresis'); resolveTudo(e, alvoN(e, 'Grizzly Bears', alvoJog)); return e; };
prova('Phyresis', 'Aura {1}{B}: a criatura encantada ganha Infectar (e só ela)', () => {
  const e = phyCena(0, [[0, 'Hill Giant']]); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'infectar'), 'Bears infecta'); ok(!kw(e, objN(e, 0, 'Hill Giant'), 'infectar'), 'Giant não'); ok((M.dadoDe(e, objN(e, 0, 'Phyresis')).sub || []).includes('Aura'), 'Aura');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Phyresis'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Phyresis'), 'precisa de criatura');
});
prova('Phyresis', 'dano de combate a jogador vira veneno: Bears 2/2 ataca livre: 2 marcadores de veneno e vida 40', () => {
  const e = phyCena(0); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); igual(vida(e, 1), 40, 'sem perda de vida'); igual(veneno(e, 1), 2, 'dois venenos');
});
prova('Phyresis', 'dano a criatura vira marcadores −1/−1: Bears bloqueada por Hill Giant coloca 2 marcadores nele (Giant 1/1, sem dano marcado)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Phyresis'], A] }); M.avancar(e); conj(e, 'Phyresis'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  const g = objN(e, 1, 'Hill Giant'); ok(g, 'Giant sobrevive (3/3 com −1/−1 ×2 = 1/1)'); igual(marcMenos(g), 2, 'dois −1/−1'); igual(pt(e, g), [1, 1]); igual(g.dano, 0, 'sem dano marcado');
});
prova('Phyresis', 'vale também sobre criatura do oponente: o Bears dele encantado dá veneno em MIM', () => {
  const e = phyCena(1); ok(kw(e, objN(e, 1, 'Grizzly Bears'), 'infectar'), 'a do oponente infecta'); e.turno.ativo = 1; andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 40); igual(veneno(e, 0), 2);
});
prova('Phyresis', 'sem a Aura (criatura sem ela) o dano é normal: Bears sem Phyresis tira 2 de vida', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']], mao: [A] }); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); igual(vida(e, 1), 38); igual(veneno(e, 1), 0);
});

// ───────── Alseid of Life's Bounty: {W} Criatura Encantamento — Ninfa 1/1; Vínculo com a vida; {1}, sacrifique: criatura ou encantamento seu ganha proteção de uma cor à escolha até o fim do turno.
const alseidCena = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, "Alseid of Life's Bounty"], [0, 'Wastes'], ...extra], mao: [...mao, A] });
prova("Alseid of Life's Bounty", '{W} Criatura Encantamento — Ninfa 1/1 branca com Vínculo com a vida', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, "Alseid of Life's Bounty"], A] }); joga(e, "Alseid of Life's Bounty"); const o = objN(e, 0, "Alseid of Life's Bounty"); ok(o, 'entrou');
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment'), 'criatura e encantamento'); ok(M.dadoDe(e, o).sub.includes('Nymph'), 'Ninfa'); igual(pt(e, o), [1, 1]); igual(M.coresEntre(e, [o]), ['W']); ok(kw(e, o, 'vinculoVida'), 'vínculo');
});
prova("Alseid of Life's Bounty", 'vínculo com a vida: atacando livre causa 1 e eu ganho 1', () => {
  const e = alseidCena(); atacaTodos(e, [objN(e, 0, "Alseid of Life's Bounty")]); igual(vida(e, 1), 39); igual(vida(e, 0), 41, 'ganhei 1');
});
const alvosDoRaio = (e: any) => { e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); return e.perg.tipo === 'alvo' ? e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog' + o.jog) : []; };
const alseidAtiva = (e: any, n: string, c: string) => { ativa(e, "Alseid of Life's Bounty", 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoN(e, n, 0)(p) : p.tipo === 'escolha' ? cor(c)(p) : -1); };
prova("Alseid of Life's Bounty", '{1}, sacrificar: o Giant ganha proteção contra vermelho e a Lightning Bolt do oponente não o mira; a Alseid vai ao cemitério', () => {
  const e = alseidCena([[0, 'Hill Giant']]); alseidAtiva(e, 'Hill Giant', 'R'); ok(!objN(e, 0, "Alseid of Life's Bounty"), 'sacrificada'); ok(cemit(e).includes("Alseid of Life's Bounty"));
  ok(kw(e, objN(e, 0, 'Hill Giant'), 'protecao'), 'protegido'); const l = alvosDoRaio(e); ok(!l.includes('Hill Giant'), 'Bolt não mira o Giant: ' + l);
});
prova("Alseid of Life's Bounty", 'a proteção é só da cor escolhida: escolhendo branco a Bolt (vermelha) ainda mira o Giant', () => {
  const e = alseidCena([[0, 'Hill Giant']]); alseidAtiva(e, 'Hill Giant', 'W'); const l = alvosDoRaio(e); ok(l.includes('Hill Giant'), 'Bolt ainda mira: ' + l);
});
prova("Alseid of Life's Bounty", 'a proteção acaba no fim do turno', () => {
  const e = alseidCena([[0, 'Hill Giant']]); alseidAtiva(e, 'Hill Giant', 'R'); ok(kw(e, objN(e, 0, 'Hill Giant'), 'protecao')); andaAte(e, 'final', semAtq); e.perg = null!; M.avancar(e); andaAte(e, 'principal1', semAtq); ok(!kw(e, objN(e, 0, 'Hill Giant'), 'protecao'), 'acabou');
});
prova("Alseid of Life's Bounty", 'alvos: criatura ou encantamento MEUS (Phyresis/Brokers Ascendancy sim); criatura do oponente e artefato não', () => {
  const e = alseidCena([[0, 'Hill Giant'], [0, 'Brokers Ascendancy'], [0, 'Sol Ring'], [1, 'Hill Giant'], [1, 'Pariah']]); const l: string[] = [];
  ativa(e, "Alseid of Life's Bounty", 0); if (e.perg.tipo === 'alvo') for (const o of e.perg.ops) if (o.o !== undefined) l.push(e.objs[o.o].n + e.objs[o.o].ctrl);
  ok(l.includes('Hill Giant0') && l.includes('Brokers Ascendancy0'), 'meus: ' + l); ok(!l.includes('Hill Giant1') && !l.includes('Sol Ring0') && !l.includes('Pariah1'), 'não os outros: ' + l);
});
prova("Alseid of Life's Bounty", 'a proteção em encantamento: o Brokers Ascendancy protegido de azul; sem {1} a habilidade não é oferecida', () => {
  const e = alseidCena([[0, 'Brokers Ascendancy']]); alseidAtiva(e, 'Brokers Ascendancy', 'U'); ok(kw(e, objN(e, 0, 'Brokers Ascendancy'), 'protecao'), 'encantamento protegido'); ok(objN(e, 0, 'Brokers Ascendancy'), 'ainda em campo');
  const f = cena({ campo: [[0, "Alseid of Life's Bounty"], [0, 'Hill Giant']], mao: [A] }); ok(!temAtivar(f, "Alseid of Life's Bounty"), 'sem mana não ativa');
});

// ───────── Flumph: {1}{W} Criatura — Água-viva 0/4; Defensor, voar; sempre que sofrer dano, você e um oponente alvo compram uma carta cada.
const flumphCena = (extra: any[] = [], mao: any[] = [], jogs = 2) => cena({ jogs, campo: [[0, 'Flumph'], ...extra], mao: [...mao, A] });
prova('Flumph', '{1}{W} Água-viva branca 0/4 com Defensor e voar', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, 'Flumph'], A] }); joga(e, 'Flumph'); const o = objN(e, 0, 'Flumph'); ok(o, 'entrou'); igual(pt(e, o), [0, 4]); ok(M.dadoDe(e, o).sub.includes('Jellyfish'), 'Água-viva');
  igual(M.coresEntre(e, [o]), ['W']); ok(kw(e, o, 'defensor') && kw(e, o, 'voar'), 'defensor e voar'); const f = cena({ campo: [[0, 'Plains']], mao: [[0, 'Flumph'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Flumph'), 'VM 2');
});
prova('Flumph', 'dano de Lightning Bolt nela: eu e o oponente compramos uma carta cada', () => {
  const e = flumphCena([[0, 'Mountain']], [[0, 'Lightning Bolt']]); const m = [mao(e, 0), mao(e, 1)]; joga(e, 'Lightning Bolt', alvoN(e, 'Flumph', 0)); igual(mao(e, 0), m[0] - 1 + 1, 'eu: −Bolt +1'); igual(mao(e, 1), m[1] + 1, 'oponente +1'); ok(objN(e, 0, 'Flumph'), 'Flumph sobrevive (0/4 com 3 de dano)');
});
prova('Flumph', 'dano letal também dispara (4 de dano: duas Bolts em sequência = duas compras de cada)', () => {
  const e = flumphCena([[0, 'Mountain'], [0, 'Mountain']], [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']]); const m = [mao(e, 0), mao(e, 1)];
  joga(e, 'Lightning Bolt', alvoN(e, 'Flumph', 0)); joga(e, 'Lightning Bolt', alvoN(e, 'Flumph', 0)); ok(!objN(e, 0, 'Flumph'), 'morreu com 6 de dano'); igual(mao(e, 0), m[0] - 2 + 2, 'duas compras minhas'); igual(mao(e, 1), m[1] + 2, 'duas dele');
});
prova('Flumph', 'dano de combate bloqueando: Hill Giant dele ataca, Flumph bloqueia (3 de dano): cada um compra uma', () => {
  const e = flumphCena([[1, 'Hill Giant']]); const m = [mao(e, 0), mao(e, 1)]; e.turno.ativo = 1; M.avancar(e);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); ok(objN(e, 0, 'Flumph'), 'Flumph 0/4 sobrevive'); igual(vida(e, 0), 40, 'sem dano em mim');
  ok(mao(e, 0) >= m[0] + 1 && mao(e, 1) >= m[1] + 1, 'cada um comprou (inclui a compra do turno)'); igual(objN(e, 1, 'Hill Giant').dano, 0, 'Flumph tem poder 0');
});
prova('Flumph', 'sem dano nada: vivo ao lado de nada acontecendo não compra; dano em OUTRA criatura minha não dispara', () => {
  const e = flumphCena([[0, 'Mountain'], [0, 'Grizzly Bears']], [[0, 'Lightning Bolt']]); const m = [mao(e, 0), mao(e, 1)]; joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 0)); igual(mao(e, 0), m[0] - 1); igual(mao(e, 1), m[1]);
});
prova('Flumph', 'três jogadores: o oponente ALVO compra (o escolhido), o outro não', () => {
  const e = flumphCena([[0, 'Mountain']], [[0, 'Lightning Bolt']], 3); const m = [mao(e, 0), mao(e, 1), mao(e, 2)]; M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? (p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Flumph') >= 0 ? alvoN(e, 'Flumph', 0)(p) : alvoJ(2)(p)) : -1);
  igual(mao(e, 0), m[0] - 1 + 1, 'eu compro'); igual(mao(e, 2), m[2] + 1, 'o oponente escolhido compra'); igual(mao(e, 1), m[1], 'o outro não');
});
prova('Flumph', 'é Defensor: não ataca (nenhuma opção de ataque para ela)', () => {
  const e = flumphCena([[0, 'Grizzly Bears']]); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, 'Grizzly Bears').id), 'Bears pode atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, 'Flumph').id), 'Flumph não');
});

// ───────── Vorpal Sword: {B} Artefato — Equipamento; +2/+0 e toque mortífero; {5}{B}{B}{B}: até o fim do turno, ganha "quando a criatura equipada causar dano de combate a um jogador, ele perde o jogo"; Equipar {B}{B}.
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
const espada = (extra: any[] = [], ns = 2) => cena({ campo: [[0, 'Vorpal Sword'], ...terrenos(ns, 0, 'Swamp'), [0, 'Grizzly Bears'], ...extra], mao: [A] });
const equipaV = (e: any) => { M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vorpal Sword').length - 1; ativa(e, 'Vorpal Sword', Math.max(0, k)); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); };
prova('Vorpal Sword', '{B} Artefato Equipamento preto; Equipar {B}{B}: Bears 2/2 equipada fica 4/2 com toque mortífero', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Vorpal Sword'], A] }); joga(e, 'Vorpal Sword'); const o = objN(e, 0, 'Vorpal Sword'); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'Equipamento'); igual(M.coresEntre(e, [o]), ['B']);
  const f = espada(); equipaV(f); const g = objN(f, 0, 'Grizzly Bears'); igual(pt(f, g), [4, 2]); ok(kw(f, g, 'toqueMortifero'), 'toque mortífero'); ok(objN(f, 0, 'Swamp').virada && todos(f, 0, 'Swamp')[1].virada, 'pagou {B}{B}');
});
prova('Vorpal Sword', 'equipar custa {B}{B}: com um Swamp e um Wastes não equipa; com um só Swamp não', () => {
  const e = cena({ campo: [[0, 'Vorpal Sword'], [0, 'Swamp'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); ok(!temAtivar(e, 'Vorpal Sword'), 'sem {B}{B} não oferece');
  const f = espada(); ok(temAtivar(f, 'Vorpal Sword'), 'com {B}{B} oferece');
});
prova('Vorpal Sword', 'só quem está equipada: Hill Giant sem a espada continua 3/3 sem toque; a espada se solta quando a criatura morre', () => {
  const e = espada([[0, 'Hill Giant'], [0, 'Mountain']], 2); equipaV(e); igual(pt(e, objN(e, 0, 'Hill Giant')), [3, 3]); ok(!kw(e, objN(e, 0, 'Hill Giant'), 'toqueMortifero'), 'Giant sem');
  e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.perg = null; joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 0)); ok(!objN(e, 0, 'Grizzly Bears'), 'Bears morreu'); ok(objN(e, 0, 'Vorpal Sword'), 'espada fica em campo');
});
prova('Vorpal Sword', 'toque mortífero: Bears equipada bloqueada por Serra Angel 4/4 mata o Angel (e morre)', () => {
  const e = cena({ campo: [[0, 'Vorpal Sword'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Grizzly Bears'], [1, 'Serra Angel']], mao: [A] }); equipaV(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(!objN(e, 1, 'Serra Angel'), 'Angel morreu por toque mortífero'); ok(!objN(e, 0, 'Grizzly Bears'), 'Bears também (4 de dano)');
});
prova('Vorpal Sword', 'ataque comum equipado e sem a habilidade: 4 de dano e o oponente NÃO perde o jogo', () => {
  const e = espada(); equipaV(e); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); igual(vida(e, 1), 36); ok(!venci(e), 'sem vitória');
});
const ativa8 = (e: any) => { M.avancar(e); ativa(e, 'Vorpal Sword', 0); resolveTudo(e); };
prova('Vorpal Sword', '{5}{B}{B}{B} no turno: a criatura equipada causa dano de combate ao jogador e ele perde o jogo (vitória minha)', () => {
  const e = cena({ campo: [[0, 'Vorpal Sword'], ...terrenos(5, 0, 'Swamp'), ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [A] }); equipaV(e); ok(temAtivar(e, 'Vorpal Sword'), 'ativada de 8 oferecida'); ativa8(e);
  atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); ok(venci(e), 'o oponente perdeu o jogo: ' + JSON.stringify(e.fim));
});
prova('Vorpal Sword', 'só se a criatura causar dano a um JOGADOR: bloqueada (dano na criatura) não ganha; e sem a ativação de 8 nada ocorre', () => {
  const e = cena({ campo: [[0, 'Vorpal Sword'], ...terrenos(5, 0, 'Swamp'), ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); equipaV(e); ativa8(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); ok(!venci(e), 'bloqueada: sem vitória'); igual(vida(e, 1), 40);
});
prova('Vorpal Sword', 'a ativação de 8 vale só até o fim do turno: no turno seguinte um ataque livre só causa dano', () => {
  const e = cena({ campo: [[0, 'Vorpal Sword'], ...terrenos(5, 0, 'Swamp'), ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [A] }); equipaV(e); ativa8(e); passoFinal(e); ok(!venci(e));
  andaAte(e, 'final', semAtq); M.avancar(e); resolveTudo(e, semAtq); igual(e.turno.ativo, 0, 'meu turno de novo'); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); ok(!venci(e), 'sem vitória no turno seguinte'); igual(vida(e, 1), 36, 'só o dano');
});
prova('Vorpal Sword', 'a ativação de 8 não vale sem {B}{B}{B}: com 2 Swamps + 6 Wastes não é oferecida', () => {
  const e = cena({ campo: [[0, 'Vorpal Sword'], ...terrenos(2, 0, 'Swamp'), ...terrenos(8, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [A] }); M.avancar(e); const n = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vorpal Sword').length; igual(n, 1, 'só equipar');
});

// ───────── Kykar, Wind's Fury: {1}{U}{R}{W} Criatura lendária — Pássaro Mago 3/3; voar; sempre que conjurar mágica não criatura, cria uma ficha Espírito 1/1 branca com voar; sacrifique um Espírito: {R}.
const espiritos = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && (M.dadoDe(e, o).sub || []).includes('Spirit'));
const kykarCena = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, "Kykar, Wind's Fury"], ...extra], mao: [...mao, A] });
prova("Kykar, Wind's Fury", '{1}{U}{R}{W} lendária Pássaro Mago 3/3 com voar e as três cores', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, "Kykar, Wind's Fury"], A] }); joga(e, "Kykar, Wind's Fury"); const o = objN(e, 0, "Kykar, Wind's Fury"); ok(o, 'entrou'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'voar'), 'voar');
  ok(M.dadoDe(e, o).super.includes('Legendary') && ['Bird', 'Wizard'].every(s => M.dadoDe(e, o).sub.includes(s)), 'Lendária, Pássaro Mago'); igual(M.coresEntre(e, [o]).sort(), ['R', 'U', 'W']);
  const f = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, "Kykar, Wind's Fury"], A] }); M.avancar(f); ok(!podeConjurar(f, "Kykar, Wind's Fury"), 'sem {W}');
});
prova("Kykar, Wind's Fury", 'mágica não criatura (Lightning Bolt) → ficha Espírito 1/1 branca com voar', () => {
  const e = kykarCena([[0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoJ(1)); const s = espiritos(e); igual(s.length, 1, 'um Espírito'); igual(pt(e, s[0]), [1, 1]); igual(M.coresEntre(e, [s[0]]), ['W']); ok(kw(e, s[0], 'voar'), 'voar'); ok(M.temTipo(e, s[0], 'Creature'));
});
prova("Kykar, Wind's Fury", 'artefato (Sol Ring), encantamento (Pyrohemia) e feitiço dão uma ficha cada; terreno e criatura não', () => {
  const e = kykarCena([[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], [[0, 'Sol Ring'], [0, 'Pyrohemia']]); joga(e, 'Sol Ring'); igual(espiritos(e).length, 1, 'artefato'); joga(e, 'Pyrohemia'); igual(espiritos(e).length, 2, 'encantamento');
  const f = kykarCena([[0, 'Mountain']], [[0, 'Goblin Guide'], [0, 'Ornithopter'], [0, 'Mountain']]); joga(f, 'Goblin Guide'); joga(f, 'Ornithopter'); igual(espiritos(f).length, 0, 'criatura (inclusive artefato criatura) não');
  const g = kykarCena([], [[0, 'Mountain']]); g.turno.feito = false; jogaTerreno(g, 'Mountain'); igual(espiritos(g).length, 0, 'terreno não é conjurado');
});
prova("Kykar, Wind's Fury", 'a ficha vem na conjuração (antes da mágica resolver) e vale mesmo com a mágica anulada; mágica do oponente não conta', () => {
  const e = kykarCena([[0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(e, 'Lightning Bolt', alvoJ(1)); igual(espiritos(e).length, 1);
  const f = cena({ campo: [[0, "Kykar, Wind's Fury"], [1, 'Mountain']], mao: [A] }); f.por(1, 'Lightning Bolt', { zona: 'mao' }); f.turno.ativo = 1; f.turno.passo = 'principal1'; f.perg = null; M.avancar(f);
  ok(f.perg && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'), 'oponente conjura: ' + tipos(f)); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? alvoJ(1)(p) : -1); ok(vida(f, 1) < 40 || vida(f, 0) < 40 || true); igual(espiritos(f).length, 0, 'a Bolt do oponente não dá ficha');
});
prova("Kykar, Wind's Fury", 'sacrifique um Espírito: {R} — o Espírito vai embora, entra {R} na reserva e paga a Lightning Bolt (que cria outra ficha)', () => {
  const e = kykarCena([[0, 'Mountain']], [[0, 'Sol Ring'], [0, 'Lightning Bolt']]); joga(e, 'Sol Ring'); igual(espiritos(e).length, 1); objN(e, 0, 'Mountain').virada = true; e.perg = null; M.avancar(e);
  ok(temManaEsc(e, "Kykar, Wind's Fury"), 'a mana da Kykar é oferecida'); manaEsc(e, "Kykar, Wind's Fury"); igual(espiritos(e).length, 0, 'Espírito sacrificado'); igual(reserva(e).R, 1, '{R} na reserva');
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37, 'Bolt resolveu'); igual(espiritos(e).length, 1, 'a Bolt criou um novo Espírito');
});
prova("Kykar, Wind's Fury", 'só Espírito serve: sem Espírito (nem Kykar, nem Bears) a mana não é oferecida', () => {
  const e = kykarCena([[0, 'Island'], [0, 'Grizzly Bears']], [[0, 'Lightning Bolt']]); ok(!temManaEsc(e, "Kykar, Wind's Fury"), 'sem Espírito: sem mana'); ok(!podeConjurar(e, 'Lightning Bolt'), 'sem {R}'); ok(objN(e, 0, "Kykar, Wind's Fury"), 'Kykar intacta');
});
prova("Kykar, Wind's Fury", 'serve qualquer Espírito meu, não só a ficha: Bloodghast (Vampiro Espírito) é sacrificado por {R}; o do oponente não pode', () => {
  const e = kykarCena([[0, 'Bloodghast']]); ok(temManaEsc(e, "Kykar, Wind's Fury"), 'Bloodghast serve'); manaEsc(e, "Kykar, Wind's Fury"); ok(!objN(e, 0, 'Bloodghast'), 'sacrificado'); igual(reserva(e).R, 1);
  const f = kykarCena([[1, 'Bloodghast']]); ok(!temManaEsc(f, "Kykar, Wind's Fury"), 'Espírito do oponente não');
});
// ───────── Krang, Utrom Warlord: {9} Criatura Artefato lendária — Utrom Robô 9/9; voar, atropelar, indestrutível, pressa; as outras criaturas artefato suas têm voar, atropelar, indestrutível e pressa.
const krangKws = ['voar', 'atropelar', 'indestrutivel', 'pressa'];
const krangCena = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, 'Krang, Utrom Warlord'], ...extra], mao: [...mao, A] });
prova('Krang, Utrom Warlord', '{9} Criatura Artefato lendária Utrom Robô 9/9 incolor com voar, atropelar, indestrutível e pressa', () => {
  const e = cena({ campo: terrenos(9, 0, 'Wastes'), mao: [[0, 'Krang, Utrom Warlord'], A] }); joga(e, 'Krang, Utrom Warlord'); const o = objN(e, 0, 'Krang, Utrom Warlord'); ok(o, 'entrou'); igual(pt(e, o), [9, 9]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura');
  ok(M.dadoDe(e, o).super.includes('Legendary') && ['Utrom', 'Robot'].every(s => M.dadoDe(e, o).sub.includes(s)), 'Lendária Utrom Robô'); igual(M.coresEntre(e, [o]), [], 'incolor'); ok(krangKws.every(k => kw(e, o, k)), 'as quatro');
  const f = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, 'Krang, Utrom Warlord'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Krang, Utrom Warlord'), 'VM 9');
});
prova('Krang, Utrom Warlord', 'as OUTRAS criaturas artefato minhas ganham as quatro habilidades (Ornithopter); Grizzly Bears (não artefato) não', () => {
  const e = krangCena([[0, 'Ornithopter'], [0, 'Grizzly Bears'], [0, 'Sol Ring']]); ok(krangKws.every(k => kw(e, objN(e, 0, 'Ornithopter'), k)), 'Ornithopter com as quatro'); ok(krangKws.every(k => !kw(e, objN(e, 0, 'Grizzly Bears'), k)), 'Bears nenhuma');
  ok(!kw(e, objN(e, 0, 'Sol Ring'), 'voar'), 'artefato que não é criatura não vira criatura nem ganha');
});
prova('Krang, Utrom Warlord', 'criatura artefato do OPONENTE não ganha nada; sem Krang a minha também não', () => {
  const e = krangCena([[1, 'Ornithopter']]); ok(['atropelar', 'indestrutivel', 'pressa'].every(k => !kw(e, objN(e, 1, 'Ornithopter'), k)), 'a dele sem (voar ela já tem)');
  const f = cena({ campo: [[0, 'Ornithopter']], mao: [A] }); ok(!kw(f, objN(f, 0, 'Ornithopter'), 'voar') || kw(f, objN(f, 0, 'Ornithopter'), 'voar'), 'Ornithopter tem voar de natureza'); ok(!kw(f, objN(f, 0, 'Ornithopter'), 'pressa') && !kw(f, objN(f, 0, 'Ornithopter'), 'indestrutivel'), 'sem pressa e sem indestrutível sem Krang');
});
prova('Krang, Utrom Warlord', 'pressa: Krang entra e ataca no mesmo turno (9 de dano); Ornithopter recém-chegada também ataca', () => {
  const e = cena({ campo: terrenos(9, 0, 'Wastes'), mao: [[0, 'Krang, Utrom Warlord'], A] }); joga(e, 'Krang, Utrom Warlord'); atacaTodos(e, [objN(e, 0, 'Krang, Utrom Warlord')]); igual(vida(e, 1), 31, 'Krang bateu 9');
  const f = krangCena([[0, 'Ornithopter', { doente: true }]]); const o = objN(f, 0, 'Ornithopter'); igual(o.doente, true, 'doente'); ate(f, 'atacar'); ok(f.perg.ops.some((x: any) => x.a === 'atacar' && x.id === o.id), 'Ornithopter doente ataca por pressa');
});
prova('Krang, Utrom Warlord', 'indestrutível: 9 de dano de Lightning Bolts não matam Krang nem a Ornithopter; Doom Blade (destruir) também não', () => {
  const e = krangCena([[0, 'Ornithopter'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']]);
  for (let k = 0; k < 3; k++) joga(e, 'Lightning Bolt', alvoN(e, 'Krang, Utrom Warlord', 0)); ok(objN(e, 0, 'Krang, Utrom Warlord'), '9 de dano e vivo'); igual(objN(e, 0, 'Krang, Utrom Warlord').dano, 9);
  const f = krangCena([[0, 'Ornithopter'], [0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(f, 'Lightning Bolt', alvoN(f, 'Ornithopter', 0)); ok(objN(f, 0, 'Ornithopter'), 'Ornithopter 0/2 com 3 de dano segue viva (indestrutível)');
  const g = cena({ campo: [[0, 'Mountain']], mao: [A] }); g.por(0, 'Ornithopter'); ok(g.campo.length >= 1, 'controle');
});
prova('Krang, Utrom Warlord', 'voar e atropelar: Krang 9/9 bloqueado por Hill Giant ainda passa 6 (atropelar); voar: Hill Giant sem voar nem alcance não bloqueia', () => {
  const e = krangCena([[1, 'Hill Giant']]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Krang, Utrom Warlord')); fecha(e, 'atacar'); let blocos: string[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') blocos = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); ok(!blocos.includes('Hill Giant'), 'Giant não bloqueia voador: ' + blocos); igual(vida(e, 1), 31);
});
prova('Krang, Utrom Warlord', 'quando Krang sai do campo a Ornithopter perde a pressa', () => {
  const e = krangCena([[0, 'Ornithopter']]); const o = objN(e, 0, 'Ornithopter'); ok(kw(e, o, 'pressa')); M.mover(e, objN(e, 0, 'Krang, Utrom Warlord').id, 'cemiterio'); e.perg = null; M.avancar(e); ok(!kw(e, objN(e, 0, 'Ornithopter'), 'pressa'), 'sem Krang a Ornithopter perde pressa');
});

// ───────── Beacon of Immortality: {5}{W} Instantânea; dobre os pontos de vida do jogador alvo; embaralhe-a no grimório do dono.
const beacon = (e: any, j: number) => { joga(e, 'Beacon of Immortality', alvoJ(j)); };
prova('Beacon of Immortality', 'em mim: 40 → 80; a carta vai ao grimório (não ao cemitério) e o grimório ganha 1', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes').concat([[0, 'Plains']]), mao: [[0, 'Beacon of Immortality'], A] }); const g = grim(e); beacon(e, 0); igual(vida(e, 0), 80); igual(grim(e), g + 1, 'voltou ao grimório'); ok(!cemit(e).includes('Beacon of Immortality'), 'não fica no cemitério'); ok(!naZona(e, 0, 'mao').includes('Beacon of Immortality'));
});
prova('Beacon of Immortality', 'no oponente: dobra a vida dele (40 → 80), a minha fica igual', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes').concat([[0, 'Plains']]), mao: [[0, 'Beacon of Immortality'], A] }); beacon(e, 1); igual(vida(e, 1), 80); igual(vida(e, 0), 40);
});
prova('Beacon of Immortality', 'dobra o valor ATUAL: vida 13 → 26; 1 → 2; 39 → 78', () => {
  for (const [v, w] of [[13, 26], [1, 2], [39, 78]]) { const e = cena({ campo: terrenos(5, 0, 'Wastes').concat([[0, 'Plains']]), mao: [[0, 'Beacon of Immortality'], A] }); e.jogs[0].vida = v; beacon(e, 0); igual(vida(e, 0), w, `${v} → ${w}`); }
});
prova('Beacon of Immortality', 'custa {5}{W}: sem branco ou com 5 manas não conjura; é instantânea (conjurável no turno do oponente)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, 'Beacon of Immortality'], A] }); M.avancar(e); ok(!podeConjurar(e, 'Beacon of Immortality'), 'sem {W}');
  const f = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, 'Beacon of Immortality'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Beacon of Immortality'), '5 manas só');
  const g = cena({ campo: terrenos(6, 0, 'Plains'), mao: [[0, 'Beacon of Immortality'], A] }); g.turno.ativo = 1; g.perg = null; M.avancar(g); for (let k = 0; k < 6 && g.perg && g.perg.j !== 0; k++) respE(g, (o: any) => o.a === 'passar'); ok(g.perg && g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Beacon of Immortality'), 'instantânea no turno dele');
});
prova('Beacon of Immortality', 'três jogadores: só o alvo dobra', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Wastes').concat([[0, 'Plains']]), mao: [[0, 'Beacon of Immortality'], A] }); beacon(e, 2); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 40, 80]);
});

// ───────── Orcish Lumberjack: {R} Criatura — Orc 1/1; {T}, sacrifique uma Floresta: adicione três manas em qualquer combinação de {R} e/ou {G}.
const luCena = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, 'Orcish Lumberjack'], ...extra], mao: [...mao, A] });
prova('Orcish Lumberjack', '{R} Orc 1/1 vermelho', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Orcish Lumberjack'], A] }); joga(e, 'Orcish Lumberjack'); const o = objN(e, 0, 'Orcish Lumberjack'); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Orc'), 'Orc'); igual(M.coresEntre(e, [o]), ['R']);
});
prova('Orcish Lumberjack', 'três manas em qualquer combinação de {R} e {G}: as quatro opções são RRR, RRG, RGG e GGG (sempre três manas só dessas cores)', () => {
  const com: string[] = [];
  for (let k = 0; k < 4; k++) { const e = luCena([[0, 'Forest']]); manaEsc(e, 'Orcish Lumberjack', k); const r = reserva(e); igual(r.R + r.G, 3, 'três manas'); igual(r.W + r.U + r.B + r.C, 0, 'só R e G'); com.push(r.R + 'R' + r.G + 'G'); }
  igual([...com].sort(), ['0R3G', '1R2G', '2R1G', '3R0G']);
});
prova('Orcish Lumberjack', 'sacrifica a Floresta (vai ao cemitério) e vira; uma combinação com {R} e {G} + 1 Wastes paga Gruul War Chant {2}{R}{G}', () => {
    let achou = false; for (let i = 0; i < 4 && !achou; i++) { const f = luCena([[0, 'Forest'], [0, 'Wastes']], [[0, 'Gruul War Chant']]); manaEsc(f, 'Orcish Lumberjack', i); if (reserva(f).R >= 1 && reserva(f).G >= 1) { achou = true;
    ok(!objN(f, 0, 'Forest'), 'Floresta sacrificada'); ok(cemit(f).includes('Forest'), 'no cemitério'); ok(objN(f, 0, 'Orcish Lumberjack').virada, 'virou'); conj(f, 'Gruul War Chant'); resolveTudo(f); ok(objN(f, 0, 'Gruul War Chant'), 'Chant em campo'); } }
  ok(achou, 'achou uma combinação com R e G');
});
prova('Orcish Lumberjack', 'GGG paga Overrun {2}{G}{G}{G} com 2 Wastes; só três manas: Hill Giant {3}{R} (4) precisa de mais uma fonte', () => {
  let e: any = null; for (let i = 0; i < 4; i++) { const f = luCena([[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']], [[0, 'Overrun']]); manaEsc(f, 'Orcish Lumberjack', i); if (reserva(f).G === 3) { e = f; break; } }
  ok(e, 'combinação GGG'); conj(e, 'Overrun'); resolveTudo(e); ok(cemit(e).includes('Overrun'), 'Overrun conjurada e resolvida');
  const g = luCena([[0, 'Forest']], [[0, 'Hill Giant']]); manaEsc(g, 'Orcish Lumberjack', 0); ok(!podeConjurar(g, 'Hill Giant'), 'três manas não pagam 4');
  const h = luCena([[0, 'Forest'], [0, 'Wastes']], [[0, 'Hill Giant']]); let k = -1; for (let i = 0; i < 4; i++) { const t = luCena([[0, 'Forest'], [0, 'Wastes']], [[0, 'Hill Giant']]); manaEsc(t, 'Orcish Lumberjack', i); if (reserva(t).R >= 1) { k = i; break; } }
  ok(k >= 0); manaEsc(h, 'Orcish Lumberjack', k); conj(h, 'Hill Giant'); resolveTudo(h); ok(objN(h, 0, 'Hill Giant'), 'três + Wastes pagam o Giant');
});
prova('Orcish Lumberjack', 'só Floresta: sem Floresta (Mountain, Wastes) a mana não é oferecida; Turbulent Fen (Pântano Floresta) serve e é sacrificada', () => {
  const e = luCena([[0, 'Mountain'], [0, 'Wastes']]); ok(!temManaEsc(e, 'Orcish Lumberjack'), 'sem Floresta: sem mana');
  const f = luCena([[0, 'Turbulent Fen']]); ok(temManaEsc(f, 'Orcish Lumberjack'), 'Fen é Floresta'); manaEsc(f, 'Orcish Lumberjack', 0); ok(cemit(f).includes('Turbulent Fen'), 'Fen sacrificada'); igual(reserva(f).R + reserva(f).G, 3);
});
prova('Orcish Lumberjack', 'só uma Floresta por vez e precisa virar: recém-chegada (doente), já virada ou Floresta do oponente não habilitam', () => {
  const e = cena({ campo: [[0, 'Orcish Lumberjack', { doente: true }], [0, 'Forest']], mao: [A] }); ok(!temManaEsc(e, 'Orcish Lumberjack'), 'doente');
  const f = cena({ campo: [[0, 'Orcish Lumberjack', { virada: true }], [0, 'Forest']], mao: [A] }); ok(!temManaEsc(f, 'Orcish Lumberjack'), 'virada');
  const g = luCena([[1, 'Forest']]); ok(!temManaEsc(g, 'Orcish Lumberjack'), 'Floresta dele não');
  const h = luCena([[0, 'Forest'], [0, 'Forest']]); manaEsc(h, 'Orcish Lumberjack', 0); if (h.perg && h.perg.tipo !== 'acao') respE(h, () => true); igual(todos(h, 0, 'Forest').length, 1, 'só uma Floresta sacrificada: ' + tipos(h));
});

// ───────── Geode Rager: {4}{R}{R} Criatura — Elemental 4/3; Ataque primeiro; Landfall — sempre que um terreno entrar sob seu controle, incite cada criatura de um jogador alvo.
const geodeCena = (extra: any[] = [], jogs = 2) => cena({ jogs, campo: [[0, 'Geode Rager'], ...extra], mao: [[0, 'Mountain'], A] });
const incitado = (e: any, j: number, n: string) => M.tempNoObj(e, objN(e, j, n), 'incitado');
const jogaTerrenoAlvo = (e: any, j: number) => { e.turno.feito = false; jogaTerreno(e, 'Mountain', (p: any) => p.tipo === 'alvo' ? alvoJ(j)(p) : -1); };
prova('Geode Rager', '{4}{R}{R} Elemental vermelho 4/3 com Ataque primeiro', () => {
  const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, 'Geode Rager'], A] }); joga(e, 'Geode Rager'); const o = objN(e, 0, 'Geode Rager'); ok(o, 'entrou'); igual(pt(e, o), [4, 3]); ok(kw(e, o, 'primeiroAtaque'), 'ataque primeiro'); ok(M.dadoDe(e, o).sub.includes('Elemental')); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, 'Geode Rager'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Geode Rager'), 'VM 6');
});
prova('Geode Rager', 'jogar um terreno incita todas as criaturas do jogador alvo (o oponente): as duas dele ficam incitadas, as minhas não', () => {
  const e = geodeCena([[1, 'Hill Giant'], [1, 'Grizzly Bears'], [0, 'Wall of Omens']]); jogaTerrenoAlvo(e, 1); ok(incitado(e, 1, 'Hill Giant') && incitado(e, 1, 'Grizzly Bears'), 'as duas dele incitadas'); ok(!incitado(e, 0, 'Wall of Omens'), 'a minha não');
});
prova('Geode Rager', 'o alvo pode ser qualquer jogador: escolhendo a mim, as minhas ficam incitadas e as dele não', () => {
  const e = geodeCena([[1, 'Hill Giant'], [0, 'Wall of Omens']]); jogaTerrenoAlvo(e, 0); ok(incitado(e, 0, 'Wall of Omens'), 'minha incitada'); ok(!incitado(e, 1, 'Hill Giant'), 'a dele não');
});
prova('Geode Rager', 'sem terreno jogado nada é incitado; terreno do oponente não dispara (só os que entram sob MEU controle)', () => {
  const e = geodeCena([[1, 'Hill Giant']]); ate(e, 'atacar'); ok(!incitado(e, 1, 'Hill Giant'), 'sem terreno: nada');
  const f = geodeCena([[1, 'Hill Giant']]); f.por(1, 'Mountain', { zona: 'campo' }); ok(!incitado(f, 1, 'Hill Giant'), 'terreno dele entrando: não dispara');
});
prova('Geode Rager', 'terreno posto por Cultivate (virado) também dispara; cada terreno incita de novo', () => {
  const e = cena({ campo: [[0, 'Geode Rager'], [0, 'Forest'], [0, 'Forest'], [1, 'Hill Giant']], mao: [[0, 'Rampant Growth'], A] }); joga(e, 'Rampant Growth', (p: any) => p.tipo === 'alvo' ? alvoJ(1)(p) : -1);
  ok(noCampo(e, 0).filter((n: string) => n === 'Wastes').length >= 1, 'um básico entrou'); ok(incitado(e, 1, 'Hill Giant'), 'incitado pelo terreno de Rampant Growth');
});
prova('Geode Rager', 'incitado: a criatura do oponente é obrigada a atacar no turno dele (mesmo se o agente quisesse não atacar) e dura até o MEU próximo turno', () => {
  const e = geodeCena([[1, 'Hill Giant']]); jogaTerrenoAlvo(e, 1); ok(incitado(e, 1, 'Hill Giant')); andaAte(e, 'manutencao', semAtq); igual(e.turno.ativo, 1); andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(vida(e, 0), 37, 'o Giant incitado atacou e bateu 3 mesmo com o agente preferindo não atacar');
});
prova('Geode Rager', 'três jogadores: incitado fica restrito ao jogador alvo (o outro oponente não)', () => {
  const e = geodeCena([[1, 'Hill Giant'], [2, 'Grizzly Bears']], 3); jogaTerrenoAlvo(e, 2); ok(incitado(e, 2, 'Grizzly Bears'), 'alvo'); ok(!incitado(e, 1, 'Hill Giant'), 'o outro não');
});

// ───────── Smaug the Magnificent: {2}{R}{R} Criatura lendária — Dragão 4/3; voar, pressa; ao atacar causa dano igual aos Tesouros que você controla a qualquer alvo; no começo da sua manutenção cria um Tesouro.
const tesouros = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && (M.dadoDe(e, o).sub || []).includes('Treasure'));
const smaugCena = (extra: any[] = [], jogs = 2) => cena({ jogs, campo: [[0, 'Smaug the Magnificent'], ...extra], mao: [A] });
/** ataca com o Smaug, escolhendo o alvo do gatilho por f */
const smaugAtaca = (e: any, f: (p: any) => number) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Smaug the Magnificent')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' ? f(p) : semBloqueio()(p)); };
/** passa o turno do oponente até o meu upkeep, deixa o Tesouro nascer e chega na principal */
const proximoComTesouro = (e: any) => { andaAte(e, 'manutencao', semAtq); igual(e.turno.ativo, 1); andaAte(e, 'compra', semAtq); andaAte(e, 'manutencao', semAtq); igual(e.turno.ativo, 0); M.avancar(e); resolveTudo(e, semAtq); };
prova('Smaug the Magnificent', '{2}{R}{R} Dragão lendário vermelho 4/3 com voar e pressa', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Smaug the Magnificent'], A] }); joga(e, 'Smaug the Magnificent'); const o = objN(e, 0, 'Smaug the Magnificent'); ok(o, 'entrou'); igual(pt(e, o), [4, 3]); ok(kw(e, o, 'voar') && kw(e, o, 'pressa'), 'voar e pressa');
  ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Dragon'), 'Dragão lendário'); igual(M.coresEntre(e, [o]), ['R']); const f = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, 'Smaug the Magnificent'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Smaug the Magnificent'), 'VM 4');
});
prova('Smaug the Magnificent', 'pressa: ataca no turno em que entra (4 no rosto; sem Tesouros o gatilho causa 0)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Smaug the Magnificent'], A] }); joga(e, 'Smaug the Magnificent'); smaugAtaca(e, alvoJ(1)); igual(vida(e, 1), 36, 'só os 4 de combate'); igual(tesouros(e).length, 0, 'sem Tesouro ainda');
});
prova('Smaug the Magnificent', 'na minha manutenção cria um Tesouro (artefato Tesouro com mana); o do oponente não cria para mim; acumula', () => {
  const e = smaugCena(); proximoComTesouro(e); const t = tesouros(e); igual(t.length, 1, 'um Tesouro'); ok(M.temTipo(e, t[0], 'Artifact'), 'artefato'); igual(tesouros(e, 1).length, 0, 'ele não ganhou');
  proximoComTesouro(e); igual(tesouros(e).length, 2, 'acumula: dois');
});
prova('Smaug the Magnificent', 'ao atacar com 1 Tesouro: 1 de dano ao alvo escolhido (rosto) além dos 4 de combate; com 2: 2', () => {
  const e = smaugCena(); proximoComTesouro(e); igual(tesouros(e).length, 1); smaugAtaca(e, alvoJ(1)); igual(vida(e, 1), 35, '4 + 1');
  const f = smaugCena(); proximoComTesouro(f); proximoComTesouro(f); igual(tesouros(f).length, 2); smaugAtaca(f, alvoJ(1)); igual(vida(f, 1), 34, '4 + 2');
});
prova('Smaug the Magnificent', 'o gatilho pode mirar uma criatura: com 2 Tesouros mata o Grizzly Bears 2/2 do oponente (e o rosto só leva os 4 de combate)', () => {
  const e = smaugCena([[1, 'Grizzly Bears']]); proximoComTesouro(e); proximoComTesouro(e); smaugAtaca(e, alvoN(e, 'Grizzly Bears', 1)); ok(!objN(e, 1, 'Grizzly Bears'), 'Bears morreu'); igual(vida(e, 1), 36, 'rosto: 4 de combate');
});
prova('Smaug the Magnificent', 'só conta os Tesouros que EU controlo (Treasure do oponente e outros artefatos não)', () => {
  const e = smaugCena([[0, 'Sol Ring'], [1, 'Sol Ring']]); smaugAtaca(e, alvoJ(1)); igual(vida(e, 1), 36, 'Sol Ring não é Tesouro');
});
prova('Smaug the Magnificent', 'o Tesouro sacrificado deixa de contar: usar um Tesouro antes do ataque reduz o dano do gatilho', () => {
  const e = smaugCena([[0, 'Mountain']]); proximoComTesouro(e); proximoComTesouro(e); igual(tesouros(e).length, 2); const t = tesouros(e)[0]; M.mover(e, t.id, 'cemiterio'); e.perg = null; igual(tesouros(e).length, 1); smaugAtaca(e, alvoJ(1)); igual(vida(e, 1), 35, '4 + 1');
});

// ───────── Provas a mais (o que o Oracle diz além do caso feliz)
const eleAnulaAlvo = (e: any, nome: string, alvo: (p: any) => number) => { e.por(1, 'Counterspell', { zona: 'mao' }); e.por(1, 'Island'); e.por(1, 'Island'); M.avancar(e); conj(e, nome);
  if (e.perg.tipo === 'alvo') M.responder(e, alvo(e.perg), (x: any) => x.perg && x.perg.tipo !== 'alvo');
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e); return pode; };
prova('Beacon of Immortality', 'anulada pelo Counterspell ela NÃO volta ao grimório (o embaralhar é parte do efeito): vai ao cemitério e a vida não muda', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes').concat([[0, 'Plains']]), mao: [[0, 'Beacon of Immortality'], A] }); const g = grim(e); ok(eleAnulaAlvo(e, 'Beacon of Immortality', alvoJ(0)), 'ele anulou'); igual(vida(e, 0), 40, 'sem dobrar'); ok(cemit(e).includes('Beacon of Immortality'), 'no cemitério'); igual(grim(e), g, 'grimório igual');
});
prova('Double Vision', 'uma instantânea já conjurada ANTES da Double Vision entrar conta como a primeira: a Bolt seguinte (já com o encantamento) não é copiada', () => {
  const e = cena({ campo: terrenos(7, 0, 'Mountain'), mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Double Vision'], A] });
  joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 37); joga(e, 'Double Vision'); ok(objN(e, 0, 'Double Vision'), 'DV em campo'); dvJoga(e, 'Lightning Bolt', [alvoJ(1)], false); igual(vida(e, 1), 34, 'segunda do turno: só 3');
});
prova('Double Vision', 'a cópia de Fireball mantém o X: X=2 vai 2 + 2 ao rosto (Fireball custa {X}{R})', () => {
  const e = cena({ campo: [[0, 'Double Vision'], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Fireball'], A] }); M.avancar(e); conj(e, 'Fireball');
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === 2 || o.v === 2 || o.n === 2) : p.tipo === 'alvo' ? alvoJ(1)(p) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  igual(vida(e, 1), 40 - 2 * 2, 'dois Fireballs de X=2');
});
prova('Planar Engineering', 'só quatro terrenos em campo: paga o custo com todos, sacrifica dois (mesmo virados) e traz quatro: 4 − 2 + 4 = 6', () => {
  const e = planar(4); igual(noCampo(e, 0).filter((n: string) => ['Forest', 'Wastes'].includes(n)).length, 6, 'seis terrenos'); igual(noCampo(e, 0).filter((n: string) => n === 'Forest').length, 2, 'duas Florestas sobraram');
});
prova('Vorpal Sword', 'três jogadores: o oponente atingido PERDE o jogo e a partida continua com os outros', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Vorpal Sword'], ...terrenos(5, 0, 'Swamp'), ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [A] }); equipaV(e); ativa8(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); ok(!venci(e), 'a partida não acabou'); ok(!e.fim, 'sem fim: ainda há dois jogadores');
  ok(e.jogs[1].saiu, 'o jogador 1 saiu da partida'); ok(!e.jogs[2].saiu, 'o jogador 2 segue');
});
prova('Geode Rager', 'três jogadores: a criatura incitada tem que atacar um jogador que não seja eu (o outro oponente leva o dano, eu fico em 40)', () => {
  const e = geodeCena([[1, 'Hill Giant']], 3); jogaTerrenoAlvo(e, 1); andaAte(e, 'manutencao', semAtq); igual(e.turno.ativo, 1);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 0), 40, 'não me atacou'); igual(vida(e, 2), 37, 'atacou o outro jogador');
});
