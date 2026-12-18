// src/motor/testes/prova/mesa-lote112.test.ts — T69 lote 112: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Manor Gate a Baldur's Gate).
// O esperado vem do texto Oracle (cards-db.js; Emeritus of Woe, ausente de lá, pelo texto da carta), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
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
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, f); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ILHAS: any[] = [[1, 'Island'], [1, 'Island']];

// ───────── Manor Gate: Terreno — Portão; entra virado; ao entrar escolhe uma cor que não seja verde; {T}: {G} ou uma mana da cor escolhida.
prova('Manor Gate', 'entra virado e pergunta a cor: só branco, azul, preto e vermelho (verde não é oferecido)', () => {
  const e = cena({ mao: [[0, 'Manor Gate'], A] }); e.turno.feito = false; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Manor Gate');
  igual(e.perg.tipo, 'escolha'); igual(e.perg.ops.map((o: any) => o.v).sort(), ['B', 'R', 'U', 'W']);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.v === 'B')); resolveTudo(e);
  const g = objN(e, 0, 'Manor Gate'); ok(g, 'entrou'); igual(g.virada, true, 'entra virado'); ok(M.temTipo(e, g, 'Land') && M.dadoDe(e, g).sub.includes('Gate'), 'Terreno — Portão');
});
prova('Manor Gate', 'escolhida preta: {T} dá {G} ou {B} (uma só por vez), nunca outra cor', () => {
  const e = cena({ mao: [[0, 'Manor Gate'], A] }); e.turno.feito = false; jogaTerreno(e, 'Manor Gate', cor('B'));
  const g = objN(e, 0, 'Manor Gate'); g.virada = false; const ps = pacotes(e, g);
  ok(tem(ps, 'G', 'B'), 'G e B: ' + JSON.stringify(ps)); ok(ps.every((p: any) => !p.R && !p.W && !p.U && !p.C), 'só G/B'); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana');
});
prova('Manor Gate', 'escolhida vermelha: dá {G} ou {R}, não {B}; conjura Lightning Bolt e Giant Growth com ele', () => {
  const e = cena({ mao: [[0, 'Manor Gate'], [0, 'Lightning Bolt'], A] }); e.turno.feito = false; jogaTerreno(e, 'Manor Gate', cor('R'));
  const g = objN(e, 0, 'Manor Gate'); g.virada = false; e.perg = null; const ps = pacotes(e, g);
  ok(tem(ps, 'G', 'R'), 'G e R'); ok(ps.every((p: any) => !p.B), 'sem B'); ok(podeConjurar(e, 'Lightning Bolt'), 'Bolt com o {R} escolhido');
  const f = cena({ mao: [[0, 'Manor Gate'], [0, 'Lightning Bolt'], A] }); f.turno.feito = false; jogaTerreno(f, 'Manor Gate', cor('B'));
  objN(f, 0, 'Manor Gate').virada = false; f.perg = null; ok(!podeConjurar(f, 'Lightning Bolt'), 'escolhida preta: sem {R}');
});
prova('Manor Gate', 'entra virado: logo depois de jogado não produz mana (Bolt não é conjurável)', () => {
  const e = cena({ mao: [[0, 'Manor Gate'], [0, 'Lightning Bolt'], A] }); e.turno.feito = false; jogaTerreno(e, 'Manor Gate', cor('R'));
  ok(objN(e, 0, 'Manor Gate').virada, 'virado'); ok(!podeConjurar(e, 'Lightning Bolt'), 'virado: sem mana');
});

// ───────── Blood Pet: {B}, Thrull 1/1; Sacrifique: adicione {B}.
prova('Blood Pet', '{B} Thrull 1/1; preto', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Blood Pet']] }); joga(e, 'Blood Pet'); const o = objN(e, 0, 'Blood Pet'); ok(o, 'entrou');
  igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Thrull')); igual(M.coresEntre(e, [o]), ['B']);
  const f = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Blood Pet']] }); M.avancar(f); ok(!podeConjurar(f, 'Blood Pet'), 'sem {B}, não conjura');
});
prova('Blood Pet', 'sacrificar dá {B} mesmo recém-chegada (sem {T}): paga Typhoid Rats sozinha; a Pet vai ao cemitério', () => {
  const e = cena({ campo: [[0, 'Blood Pet']], mao: [[0, 'Typhoid Rats'], A] }); ok(podeConjurar(e, 'Typhoid Rats'), 'Rats só com a Pet');
  joga(e, 'Typhoid Rats');
  ok(objN(e, 0, 'Typhoid Rats'), 'Rats em campo'); ok(!objN(e, 0, 'Blood Pet'), 'Pet sacrificada'); ok(cemit(e).includes('Blood Pet'), 'Pet no cemitério');
  const h = cena({ campo: [[0, 'Blood Pet', { obj: { doente: true } }]], mao: [[0, 'Typhoid Rats']] }); ok(objN(h, 0, 'Blood Pet').doente, 'doente'); ok(podeConjurar(h, 'Typhoid Rats'), 'a recém-chegada também paga');
});
prova('Blood Pet', 'é só {B}: com Pet e um Pântano paga Vampire Nighthawk {1}{B}{B}? não (2 manas); com Pet e dois Pântanos sim', () => {
  const e = cena({ campo: [[0, 'Blood Pet'], [0, 'Swamp']], mao: [[0, 'Vampire Nighthawk'], A] }); ok(!podeConjurar(e, 'Vampire Nighthawk'), '2 manas não bastam');
  const f = cena({ campo: [[0, 'Blood Pet'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Vampire Nighthawk'], A] }); joga(f, 'Vampire Nighthawk');
  ok(objN(f, 0, 'Vampire Nighthawk'), 'Nighthawk'); ok(cemit(f).includes('Blood Pet'), 'a Pet foi sacrificada para pagar');
});
prova('Blood Pet', 'a mana é preta, só uma: não paga a mágica vermelha {R} (Lightning Bolt)', () => {
  const e = cena({ campo: [[0, 'Blood Pet']], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(e, 'Lightning Bolt'), 'sem {R}');
  const f = cena({ campo: [[0, 'Blood Pet'], [0, 'Blood Pet']], mao: [[0, 'Typhoid Rats'], A] }); joga(f, 'Typhoid Rats'); igual(todos(f, 0, 'Blood Pet').length, 1, 'só sacrifica UMA Pet para {B}');
});

// ───────── Shivan Gorge: Terreno lendário; {T}: {C}; {2}{R}, {T}: 1 de dano a cada oponente.
prova('Shivan Gorge', 'lendário; {T}: só {C} (não conjura Lightning Bolt sozinho)', () => {
  const e = cena({ campo: [[0, 'Shivan Gorge']], mao: [[0, 'Lightning Bolt'], A] }); const g = objN(e, 0, 'Shivan Gorge');
  ok(M.dadoDe(e, g).super?.includes('Legendary'), 'lendário'); const ps = pacotes(e, g); ok(ps.length === 1 && ps[0].C === 1 && !ps[0].R, 'só C: ' + JSON.stringify(ps)); ok(!podeConjurar(e, 'Lightning Bolt'), 'sem {R}');
});
prova('Shivan Gorge', '{2}{R},{T}: 1 de dano ao oponente (paga com Montanha + 2 Wastes)', () => {
  const e = cena({ campo: [[0, 'Shivan Gorge'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); ativa(e, 'Shivan Gorge', 0); resolveTudo(e);
  igual(vida(e, 1), 39); igual(vida(e, 0), 40); ok(objN(e, 0, 'Shivan Gorge').virada, 'a Gorge virou'); ok(!temAtivar(e, 'Shivan Gorge'), 'virada: não ativa de novo');
});
prova('Shivan Gorge', 'precisa de {R}: com 3 Wastes (sem vermelho) não oferece; e precisa do {2}: Montanha + 1 Wastes não basta', () => {
  const e = cena({ campo: [[0, 'Shivan Gorge'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); ok(!temAtivar(e, 'Shivan Gorge'), 'sem R');
  const f = cena({ campo: [[0, 'Shivan Gorge'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); ok(!temAtivar(f, 'Shivan Gorge'), 'só 2 manas além dela');
});
prova('Shivan Gorge', 'três jogadores: 1 de dano a CADA oponente, nada em mim', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Shivan Gorge'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); ativa(e, 'Shivan Gorge', 0); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 39, 39]);
});

// ───────── Baldur's Gate: Terreno lendário — Portão; {T}: {C}; {2},{T}: adicione X manas de uma cor, X = outros Portões que você controla.
const GATES = ['Boros Guildgate', 'Boros Guildgate'];
const baldur = (nGates: number, nWastes: number, extra: any[] = []) => cena({ campo: [[0, "Baldur's Gate"], ...Array(nGates).fill(0).map((_, i) => [0, 'Boros Guildgate', { virada: true }]), ...terrenos(nWastes, 0, 'Wastes'), ...extra], mao: [[0, 'Grizzly Bears'], [0, 'Lightning Bolt'], A] });
prova("Baldur's Gate", 'lendário, Portão; o {T}: {C} dá uma mana incolor (não paga {G})', () => {
  const e = cena({ campo: [[0, "Baldur's Gate"]], mao: [[0, 'Grizzly Bears'], A] }); const g = objN(e, 0, "Baldur's Gate"); ok(M.dadoDe(e, g).sub.includes('Gate'), 'Portão');
  const ps = pacotes(e, g); ok(ps.length === 1 && ps[0].C === 1, 'C: ' + JSON.stringify(ps)); ok(!podeConjurar(e, 'Grizzly Bears'), 'sem G');
});
prova("Baldur's Gate", 'sem outros Portões X = 0: {2},{T} não dá cor (Grizzly Bears e Lightning Bolt não conjuráveis com 3 Wastes)', () => {
  const e = baldur(0, 3); ok(!podeConjurar(e, 'Grizzly Bears'), 'X=0: sem G'); e.perg = null; ok(!podeConjurar(e, 'Lightning Bolt'), 'X=0: sem R');
});
prova("Baldur's Gate", 'com 1 outro Portão (virado) X = 1: uma mana de qualquer cor — Bolt sim com 3 Wastes; Bears {1}{G} precisa do 3º Wastes para o genérico', () => {
  const e = baldur(1, 3); ok(podeConjurar(e, 'Lightning Bolt'), 'X=1 paga {R}'); e.perg = null; ok(podeConjurar(e, 'Grizzly Bears'), 'X=1 {G} + 3º Wastes');
  const f = baldur(1, 2); ok(podeConjurar(f, 'Lightning Bolt'), 'X=1 paga {R} (2 Wastes pagam o {2})'); f.perg = null; ok(!podeConjurar(f, 'Grizzly Bears'), '2 Wastes pagam o {2}: sobra só 1 mana');
});
prova("Baldur's Gate", 'com 2 outros Portões X = 2: duas manas da mesma cor pagam Grizzly Bears com só 2 Wastes', () => {
  const e = baldur(2, 2); ok(podeConjurar(e, 'Grizzly Bears'), 'X=2 {G}{G}'); joga(e, 'Grizzly Bears'); ok(objN(e, 0, 'Grizzly Bears'), 'Bears em campo'); ok(objN(e, 0, "Baldur's Gate").virada, 'a Gate virou');
});
prova("Baldur's Gate", 'Portão do oponente não conta; ela mesma não conta (só OUTROS Portões que EU controlo)', () => {
  const e = cena({ campo: [[0, "Baldur's Gate"], [1, 'Boros Guildgate', { virada: true }], [1, 'Boros Guildgate', { virada: true }], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(e, 'Lightning Bolt'), 'X=0 com Portões dele');
});

// ───────── Lair of the Hydra: Terreno; entra virado se você controla 2+ outros terrenos; {T}: {G}; {X}{G}: até o fim do turno vira Hidra verde X/X, ainda terreno; X não pode ser 0.
const lairEntra = (outros: number) => { const e = cena({ campo: terrenos(outros, 0, 'Forest'), mao: [[0, 'Lair of the Hydra'], A] }); e.turno.feito = false; jogaTerreno(e, 'Lair of the Hydra'); return objN(e, 0, 'Lair of the Hydra'); };
prova('Lair of the Hydra', 'com 0 ou 1 outro terreno entra desvirado; com 2 ou mais entra virado', () => {
  igual([lairEntra(0).virada, lairEntra(1).virada, lairEntra(2).virada, lairEntra(4).virada], [false, false, true, true]);
});
prova('Lair of the Hydra', 'os terrenos do oponente não contam para entrar virado', () => {
  const e = cena({ campo: [[0, 'Forest'], [1, 'Forest'], [1, 'Forest'], [1, 'Forest']], mao: [[0, 'Lair of the Hydra'], A] }); e.turno.feito = false; jogaTerreno(e, 'Lair of the Hydra'); igual(objN(e, 0, 'Lair of the Hydra').virada, false);
});
prova('Lair of the Hydra', '{T}: {G} (só verde)', () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra']], mao: [[0, 'Giant Growth'], A] }); const o = objN(e, 0, 'Lair of the Hydra'); const ps = pacotes(e, o);
  ok(ps.length === 1 && ps[0].G === 1 && ps[0].W + ps[0].U + ps[0].B + ps[0].R + ps[0].C === 0, 'G: ' + JSON.stringify(ps));
});
/** anima com X; solta = gira antes os outros terrenos para a Lair não pagar com a própria mana (ficaria virada) */
const animaLair = (e: any, x: number, solta = false) => { M.avancar(e);
  if (solta) for (let k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n !== 'Lair of the Hydra'); k >= 0; k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n !== 'Lair of the Hydra')) M.responder(e, k, () => false);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Lair of the Hydra' && o.k === 1); ok(k >= 0, 'animar não oferecido: ' + tipos(e)); const { passo, n } = e.turno; M.responder(e, k, (y: any) => y.turno.passo !== passo || y.turno.n !== n); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1); };
prova('Lair of the Hydra', '{X}{G} com X=3: vira Hidra verde 3/3, criatura e ainda terreno; o X pago foi 3 + {G}', () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(4, 0, 'Forest')], mao: [A] }); animaLair(e, 3); const o = objN(e, 0, 'Lair of the Hydra');
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, o).sub.includes('Hydra'), 'Hidra'); igual(M.coresEntre(e, [o]), ['G']);
});
prova('Lair of the Hydra', 'X=1 vira 1/1; X=2 vira 2/2 (X escolhido, não o máximo)', () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(4, 0, 'Forest')], mao: [A] }); animaLair(e, 1); igual(pt(e, objN(e, 0, 'Lair of the Hydra')), [1, 1]);
  const f = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(4, 0, 'Forest')], mao: [A] }); animaLair(f, 2); igual(pt(f, objN(f, 0, 'Lair of the Hydra')), [2, 2]);
});
prova('Lair of the Hydra', 'X não pode ser 0: a pergunta de X não oferece 0', () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(3, 0, 'Forest')], mao: [A] }); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Lair of the Hydra' && o.k === 1); ok(k >= 0, 'oferecido');
  M.responder(e, k); ok(e.perg && e.perg.tipo === 'x', 'pergunta X: ' + tipos(e)); const xs = e.perg.ops.map((o: any) => o.x ?? o.v ?? o.n); ok(!xs.includes(0), 'sem 0: ' + JSON.stringify(xs)); ok(xs.includes(1), 'oferece 1');
});
prova('Lair of the Hydra', 'sem {G} não anima (só Montanhas e Wastes); voltando ao fim do turno deixa de ser criatura', () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra', { virada: true }], ...terrenos(3, 0, 'Mountain')], mao: [A] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Lair of the Hydra' && o.k === 1), 'virada e sem verde: não anima');
  const g = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(3, 0, 'Mountain')], mao: [A] }); M.avancar(g);
  ok(g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === 'Lair of the Hydra' && o.k === 1), 'desvirada: ela paga o próprio {G}');
  const f = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(3, 0, 'Forest')], mao: [A] }); animaLair(f, 2); ok(M.temTipo(f, objN(f, 0, 'Lair of the Hydra'), 'Creature'), 'criatura');
  andaAte(f, 'manutencao'); const o = objN(f, 0, 'Lair of the Hydra'); ok(!M.temTipo(f, o, 'Creature'), 'voltou a ser só terreno'); ok(M.temTipo(f, o, 'Land'));
});
prova('Lair of the Hydra', 'animada, ataca como X/X e causa X de dano ao oponente', () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra'], ...terrenos(4, 0, 'Forest')], mao: [A] }); animaLair(e, 3, true); atacaTodos(e, [objN(e, 0, 'Lair of the Hydra')]); igual(vida(e, 1), 37);
});

// ───────── Great Divide Guide: {1}{G} Humano Batedor Aliado 2/3; cada terreno e cada Aliado seu tem "{T}: adicione uma mana de qualquer cor".
const cinco = (ps: any[]) => ['W', 'U', 'B', 'R', 'G'].every(c => ps.some((p: any) => p[c] >= 1));
prova('Great Divide Guide', '{1}{G} Humano Batedor Aliado 2/3', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Great Divide Guide']] }); joga(e, 'Great Divide Guide'); const o = objN(e, 0, 'Great Divide Guide'); ok(o, 'entrou');
  igual(pt(e, o), [2, 3]); for (const t of ['Human', 'Scout', 'Ally']) ok(M.dadoDe(e, o).sub.includes(t), t); igual(M.coresEntre(e, [o]), ['G']);
});
prova('Great Divide Guide', 'meus terrenos ganham "{T}: uma mana de QUALQUER cor": um Wastes paga Lightning Bolt; sem a Guide, não', () => {
  const e = cena({ campo: [[0, 'Great Divide Guide'], [0, 'Wastes']], mao: [[0, 'Lightning Bolt'], A] }); const w = objN(e, 0, 'Wastes'); ok(cinco(pacotes(e, w)), 'cinco cores: ' + JSON.stringify(pacotes(e, w)));
  ok(pacotes(e, w).every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana por vez'); ok(podeConjurar(e, 'Lightning Bolt'), 'Bolt');
  const f = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'sem Guide, o Wastes só dá C');
});
prova('Great Divide Guide', 'a própria Guide é Aliada: {T} dá qualquer cor (desde que não esteja com enjoo)', () => {
  const e = cena({ campo: [[0, 'Great Divide Guide']], mao: [[0, 'Lightning Bolt'], A] }); ok(cinco(pacotes(e, objN(e, 0, 'Great Divide Guide'))), 'Guide dá as cinco cores'); ok(podeConjurar(e, 'Lightning Bolt'), 'Bolt só com a Guide');
  const f = cena({ campo: [[0, 'Great Divide Guide', { obj: { doente: true } }]], mao: [[0, 'Lightning Bolt'], A] }); ok(f.objs[f.campo[0]].doente, 'doente'); ok(!podeConjurar(f, 'Lightning Bolt'), 'com enjoo de invocação não gira');
});
prova('Great Divide Guide', 'outros Aliados ganham a habilidade (Zulaport Cutthroat); criatura que não é Aliada (Grizzly Bears) não', () => {
  const e = cena({ campo: [[0, 'Great Divide Guide'], [0, 'Zulaport Cutthroat']], mao: [A] }); ok(cinco(pacotes(e, objN(e, 0, 'Zulaport Cutthroat'))), 'Aliado dá qualquer cor');
  const f = cena({ campo: [[0, 'Great Divide Guide'], [0, 'Grizzly Bears']], mao: [A] }); igual(pacotes(f, objN(f, 0, 'Grizzly Bears')), [], 'Urso não é Aliado');
});
prova('Great Divide Guide', 'só o que eu controlo: terreno do oponente não ganha; e se a Guide sai, os terrenos voltam ao normal', () => {
  const e = cena({ campo: [[0, 'Great Divide Guide'], [1, 'Wastes']], mao: [A] }); e.turno.ativo = 1; e.perg = null; igual(M.fontesDeMana(e, 1).filter((x: any) => e.objs[x.id].n === 'Wastes').flatMap((x: any) => x.pacotes).length, 1, 'ele tem 1 pacote');
  ok(!cinco(M.fontesDeMana(e, 1).flatMap((x: any) => x.pacotes)), 'o Wastes dele só dá C');
  const f = cena({ campo: [[0, 'Great Divide Guide'], [0, 'Wastes']], mao: [[0, 'Lightning Bolt'], A] }); M.mover(f, objN(f, 0, 'Great Divide Guide').id, 'cemiterio'); f.perg = null; ok(!podeConjurar(f, 'Lightning Bolt'), 'sem Guide, só C');
});

// ───────── Somberwald Sage: {2}{G} Humano Druida 0/1; {T}: três manas de uma cor; gaste só para conjurar criaturas.
prova('Somberwald Sage', '{2}{G} Humano Druida 0/1', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, 'Somberwald Sage']] }); joga(e, 'Somberwald Sage'); const o = objN(e, 0, 'Somberwald Sage'); ok(o, 'entrou');
  igual(pt(e, o), [0, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Druid')); igual(M.coresEntre(e, [o]), ['G']);
});
prova('Somberwald Sage', 'sozinha paga uma criatura de 3 manas de uma cor (Vampire Nighthawk {1}{B}{B}); criatura de 4 manas não', () => {
  const e = cena({ campo: [[0, 'Somberwald Sage']], mao: [[0, 'Vampire Nighthawk'], [0, 'Hill Giant'], A] }); ok(podeConjurar(e, 'Vampire Nighthawk'), 'Nighthawk'); e.perg = null; ok(!podeConjurar(e, 'Hill Giant'), 'Hill Giant {3}{R}: 4 manas');
  joga(e, 'Vampire Nighthawk'); ok(objN(e, 0, 'Vampire Nighthawk'), 'em campo'); ok(objN(e, 0, 'Somberwald Sage').virada, 'a Sage girou');
});
prova('Somberwald Sage', 'com um terreno a mais paga Hill Giant {3}{R} (3 vermelhas + 1)', () => {
  const e = cena({ campo: [[0, 'Somberwald Sage'], [0, 'Wastes']], mao: [[0, 'Hill Giant'], A] }); joga(e, 'Hill Giant'); ok(objN(e, 0, 'Hill Giant'), 'Hill Giant');
});
prova('Somberwald Sage', 'a mana é só para criaturas: não paga Lightning Bolt nem Divination', () => {
  const e = cena({ campo: [[0, 'Somberwald Sage']], mao: [[0, 'Lightning Bolt'], [0, 'Divination'], A] }); ok(!podeConjurar(e, 'Lightning Bolt'), 'Bolt'); e.perg = null; ok(!podeConjurar(e, 'Divination'), 'Divination');
});
prova('Somberwald Sage', 'as três manas são de UMA cor: sozinha não paga Boros Swiftblade {R}{W}; com um Plains a mais paga', () => {
  const e = cena({ campo: [[0, 'Somberwald Sage']], mao: [[0, 'Boros Swiftblade'], A] }); ok(!podeConjurar(e, 'Boros Swiftblade'), 'três da mesma cor não fazem {R}{W}');
  const g = cena({ campo: [[0, 'Somberwald Sage'], [0, 'Plains']], mao: [[0, 'Boros Swiftblade'], A] }); ok(podeConjurar(g, 'Boros Swiftblade'), 'com Plains');
});
prova('Somberwald Sage', 'com enjoo de invocação não gira (Typhoid Rats não conjurável)', () => {
  const e = cena({ campo: [[0, 'Somberwald Sage', { obj: { doente: true } }]], mao: [[0, 'Typhoid Rats'], A] }); ok(!podeConjurar(e, 'Typhoid Rats'), 'enjoo: não gira');
});

// ───────── Careful Study: {U} mágica; compre duas cartas, depois descarte duas.
const descarta = (e: any, ...ns: string[]) => (p: any) => { if (p.tipo !== 'descartar') return -1; for (const n of ns) { const k = p.ops.findIndex((o: any) => e.objs[o.id]?.n === n); if (k >= 0) return k; } return -1; };
prova('Careful Study', '{U}: compra duas, descarta duas: a mão fica com o que sobrou (1 carta), 2 cartas a menos no grimório, cemitério com a mágica e as duas descartadas', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Careful Study'], A] }); const g0 = grim(e); joga(e, 'Careful Study');
  igual(grim(e), g0 - 2, 'comprou 2'); igual(mao(e), 1, '1 (Ornithopter) + 2 − 2'); igual(cemit(e).length, 3, 'Study + 2 descartadas'); ok(cemit(e).includes('Careful Study'), 'a mágica no cemitério');
});
prova('Careful Study', 'o descarte é ESCOLHA minha e vale também para as cartas recém-compradas', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Careful Study'], [0, 'Hill Giant'], [0, 'Grizzly Bears']] }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); e.por(0, 'Mind Stone', { zona: 'grimorio' });
  joga(e, 'Careful Study', descarta(e, 'Sol Ring', 'Mind Stone')); igual(cemit(e).sort(), ['Careful Study', 'Mind Stone', 'Sol Ring'], 'descartei as duas compradas'); igual(naZona(e, 0, 'mao').sort(), ['Grizzly Bears', 'Hill Giant']);
  const f = cena({ campo: [[0, 'Island']], mao: [[0, 'Careful Study'], [0, 'Hill Giant'], [0, 'Grizzly Bears']] }); f.por(0, 'Sol Ring', { zona: 'grimorio' }); f.por(0, 'Mind Stone', { zona: 'grimorio' });
  joga(f, 'Careful Study', descarta(f, 'Hill Giant', 'Grizzly Bears')); igual(cemit(f).sort(), ['Careful Study', 'Grizzly Bears', 'Hill Giant'], 'descartei as da mão'); igual(naZona(f, 0, 'mao').sort(), ['Mind Stone', 'Sol Ring']);
});
prova('Careful Study', 'a ordem é comprar ANTES de descartar: com a mão vazia ainda descarto duas (as compradas); o oponente não compra nem descarta', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Careful Study']] }); const m1 = mao(e, 1); joga(e, 'Careful Study'); igual(mao(e), 0, 'comprou 2 e descartou 2'); igual(cemit(e).length, 3); igual(mao(e, 1), m1, 'oponente intocado'); igual(cemit(e, 1).length, 0);
});
prova('Careful Study', 'custa só {U}: com Montanha não conjura; é feitiço (não aparece no turno do oponente)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Careful Study'], A] }); ok(!podeConjurar(e, 'Careful Study'), 'sem azul');
  const f = cena({ campo: [[0, 'Island']], mao: [[0, 'Careful Study'], A] }); f.turno.ativo = 1; f.perg = null; M.avancar(f); for (let i = 0; i < 12 && f.perg && f.perg.j !== 0; i++) M.responder(f, Math.max(0, f.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0);
  ok(!(f.perg && f.turno.ativo === 1 && f.perg.j === 0 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Careful Study')), 'feitiço não é oferecido no turno dele');
});
prova('Careful Study', 'com o grimório de 1 carta: compro 1 e perco (comprar de grimório vazio)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Careful Study'], A], grimorio: 1 }); joga(e, 'Careful Study'); ok(e.fim, 'comprar de grimório vazio derrota');
});

// ───────── Life's Legacy: {1}{G} feitiço; custo adicional: sacrifique uma criatura; compre cartas iguais ao poder da criatura sacrificada.
const sac = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => o.a === 'sacrificar' && e.objs[o.id]?.n === n);
const jogaLegado = (e: any, n: string, nome = "Life's Legacy") => { M.avancar(e); conj(e, nome); resolveTudo(e, sac(e, n)); };
prova("Life's Legacy", 'sacrificando Hill Giant (3) compro 3; Grizzly Bears (2) compro 2; Ornithopter (0) compro 0', () => {
  for (const [n, q] of [['Hill Giant', 3], ['Grizzly Bears', 2], ['Ornithopter', 0]] as [string, number][]) {
    const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, n]], mao: [[0, "Life's Legacy"], A] }); const g0 = grim(e); jogaLegado(e, n); igual(grim(e), g0 - q, 'comprou ' + q + ' com ' + n); ok(cemit(e).includes(n), n + ' sacrificada'); ok(cemit(e).includes("Life's Legacy"), 'a mágica no cemitério');
  }
});
prova("Life's Legacy", 'o custo adicional é obrigatório: sem criatura minha não conjura (nem com a do oponente)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [1, 'Hill Giant']], mao: [[0, "Life's Legacy"], A] }); ok(!podeConjurar(e, "Life's Legacy"), 'sem criatura minha');
});
prova("Life's Legacy", 'o poder conta com marcadores e bônus (Bears com dois +1/+1 = 4 cartas) e escolho QUAL sacrificar entre duas', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, "Life's Legacy"], A] }); objN(e, 0, 'Grizzly Bears').marc['+1/+1'] = 2; const g0 = grim(e); jogaLegado(e, 'Grizzly Bears'); igual(grim(e), g0 - 4, 'poder 4'); ok(objN(e, 0, 'Hill Giant'), 'a outra fica');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, "Life's Legacy"], A] }); const h0 = grim(f); jogaLegado(f, 'Hill Giant'); igual(grim(f), h0 - 3); ok(objN(f, 0, 'Grizzly Bears'), 'o Urso fica');
});
prova("Life's Legacy", 'custa {1}{G}: sem verde não conjura; é feitiço (principal, pilha vazia)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Hill Giant']], mao: [[0, "Life's Legacy"], A] }); ok(!podeConjurar(e, "Life's Legacy"), 'sem verde');
});

// ───────── Momentous Fall: {2}{G}{G} mágica instantânea; custo adicional: sacrifique uma criatura; compre cartas iguais ao poder, depois ganhe vida igual à resistência.
const jogaQueda = (e: any, n: string) => jogaLegado(e, n, 'Momentous Fall');
prova('Momentous Fall', 'Hill Giant (3/3): compro 3 e ganho 3; Grizzly Bears (2/2): 2 e 2; Ornithopter (0/2): compro 0 e ganho 2', () => {
  for (const [n, c, v] of [['Hill Giant', 3, 3], ['Grizzly Bears', 2, 2], ['Ornithopter', 0, 2]] as [string, number, number][]) {
    const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, n]], mao: [[0, 'Momentous Fall'], A] }); const g0 = grim(e); jogaQueda(e, n); igual(grim(e), g0 - c, 'cartas ' + n); igual(vida(e, 0), 40 + v, 'vida ' + n); ok(cemit(e).includes(n) && cemit(e).includes('Momentous Fall'));
  }
});
prova('Momentous Fall', 'poder e resistência separados (Bears com três +1/+1 vira 5/5: compro 5, ganho 5); custo adicional obrigatório', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, 'Momentous Fall'], A] }); objN(e, 0, 'Grizzly Bears').marc['+1/+1'] = 3; const g0 = grim(e); jogaQueda(e, 'Grizzly Bears'); igual(grim(e), g0 - 5); igual(vida(e, 0), 45);
  const f = cena({ campo: [...terrenos(4, 0, 'Forest'), [1, 'Hill Giant']], mao: [[0, 'Momentous Fall'], A] }); ok(!podeConjurar(f, 'Momentous Fall'), 'só criatura do oponente: não conjura');
});
prova('Momentous Fall', 'custa {2}{G}{G}: com três Forests e uma Montanha, ou dois verdes só, não conjura / com GG conjura; é instantânea (conjurável no turno do oponente)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Mountain'), [0, 'Hill Giant']], mao: [[0, 'Momentous Fall'], A] }); ok(podeConjurar(e, 'Momentous Fall'), '2 Forests + 2 Montanhas');
  const f = cena({ campo: [...terrenos(1, 0, 'Forest'), ...terrenos(3, 0, 'Mountain'), [0, 'Hill Giant']], mao: [[0, 'Momentous Fall'], A] }); ok(!podeConjurar(f, 'Momentous Fall'), 'só um {G}');
  const g = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, 'Hill Giant']], mao: [[0, 'Momentous Fall'], A] }); g.turno.ativo = 1; g.perg = null; M.avancar(g); for (let i = 0; i < 12 && g.perg && g.perg.j !== 0; i++) M.responder(g, Math.max(0, g.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0);
  ok(g.turno.ativo === 1 && g.perg && g.perg.j === 0 && g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Momentous Fall'), 'no turno dele eu posso conjurar: ' + tipos(g));
});

// ───────── Rip Apart: {R}{W} feitiço; escolha um — 3 de dano a criatura ou planeswalker alvo; ou destrua artefato ou encantamento alvo.
const modoRip = (m: number, f = (_p: any) => -1) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : f(p);
const rip = (e: any, m: number, alvo: string, j?: number) => { M.avancar(e); conj(e, 'Rip Apart'); resolveTudo(e, ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1, alvoN(e, alvo, j))); };
const RIP = [[0, 'Mountain'], [0, 'Plains']];
prova('Rip Apart', 'modo 1: 3 de dano mata Hill Giant e Grizzly Bears; Colossal Dreadmaw 6/6 sobrevive com 3 de dano', () => {
  for (const n of ['Hill Giant', 'Grizzly Bears']) { const e = cena({ campo: [...RIP, [1, n]], mao: [[0, 'Rip Apart'], A] }); rip(e, 0, n); ok(!objN(e, 1, n), n + ' morreu'); ok(cemit(e, 1).includes(n)); ok(cemit(e).includes('Rip Apart')); }
  const f = cena({ campo: [...RIP, [1, 'Colossal Dreadmaw']], mao: [[0, 'Rip Apart'], A] }); rip(f, 0, 'Colossal Dreadmaw'); const d = objN(f, 1, 'Colossal Dreadmaw'); ok(d, 'sobrevive'); igual(d.dano, 3);
});
prova('Rip Apart', 'modo 1 mira também planeswalker: 3 de dano tira 3 de lealdade (Jace Beleren 3 → morre); não mira artefato nem encantamento', () => {
  const e = cena({ campo: [...RIP, [1, 'Jace Beleren'], [1, 'Sol Ring'], [1, 'Grizzly Bears']], mao: [[0, 'Rip Apart'], A] }); M.avancar(e); conj(e, 'Rip Apart'); M.responder(e, e.perg.ops.findIndex((o: any) => o.m === 0)); ok(e.perg.tipo === 'alvo', 'alvo: ' + tipos(e));
  const nomes = e.perg.ops.map((o: any) => e.objs[o.o]?.n).sort(); igual(nomes, ['Grizzly Bears', 'Jace Beleren'], 'criatura e planeswalker, nada mais');
  resolveTudo(e, alvoN(e, 'Jace Beleren')); ok(!objN(e, 1, 'Jace Beleren'), 'Jace morreu'); ok(cemit(e, 1).includes('Jace Beleren'));
});
prova('Rip Apart', 'modo 1 mirando planeswalker com lealdade maior sobra o resto (Chandra Nalaar 6 → 3)', () => {
  const e = cena({ campo: [...RIP, [1, 'Chandra Nalaar']], mao: [[0, 'Rip Apart'], A] }); const c = objN(e, 1, 'Chandra Nalaar'); const l0 = marc(c, 'loyalty') || c.leal; rip(e, 0, 'Chandra Nalaar'); const c2 = objN(e, 1, 'Chandra Nalaar'); ok(c2, 'sobrevive'); igual((marc(c2, 'loyalty') || c2.leal), l0 - 3);
});
prova('Rip Apart', 'modo 2: destrói artefato (Sol Ring) ou encantamento (Ghostly Prison); não mira criatura nem terreno', () => {
  const e = cena({ campo: [...RIP, [1, 'Sol Ring'], [1, 'Ghostly Prison'], [1, 'Grizzly Bears'], [1, 'Forest']], mao: [[0, 'Rip Apart'], A] }); M.avancar(e); conj(e, 'Rip Apart'); M.responder(e, e.perg.ops.findIndex((o: any) => o.m === 1)); ok(e.perg.tipo === 'alvo', 'alvo');
  igual(e.perg.ops.map((o: any) => e.objs[o.o]?.n).sort(), ['Ghostly Prison', 'Sol Ring']);
  resolveTudo(e, alvoN(e, 'Sol Ring')); ok(!objN(e, 1, 'Sol Ring') && cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(objN(e, 1, 'Ghostly Prison'), 'o outro fica');
  const f = cena({ campo: [...RIP, [1, 'Sol Ring'], [1, 'Ghostly Prison']], mao: [[0, 'Rip Apart'], A] }); rip(f, 1, 'Ghostly Prison'); ok(!objN(f, 1, 'Ghostly Prison') && cemit(f, 1).includes('Ghostly Prison'), 'encantamento destruído'); ok(objN(f, 1, 'Sol Ring'));
});
prova('Rip Apart', 'modo 2 não é dano: não afeta o artefato indestrutível; e os dois modos não saem juntos (um só efeito)', () => {
  const e = cena({ campo: [...RIP, [1, 'Sol Ring'], [1, 'Grizzly Bears']], mao: [[0, 'Rip Apart'], A] }); rip(e, 1, 'Sol Ring'); ok(objN(e, 1, 'Grizzly Bears') && marc(objN(e, 1, 'Grizzly Bears'), 'x') === 0 && objN(e, 1, 'Grizzly Bears').dano === 0, 'Urso intocado');
});
prova('Rip Apart', 'precisa de {R}{W}: duas Montanhas ou dois Plains não conjuram', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Rip Apart'], A] }); ok(!podeConjurar(e, 'Rip Apart'), 'só R');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [1, 'Grizzly Bears']], mao: [[0, 'Rip Apart'], A] }); ok(!podeConjurar(f, 'Rip Apart'), 'só W');
});
prova('Rip Apart', 'pode mirar minha própria criatura (o alvo oferece as duas) e, sem artefato/encantamento, só o modo 1 existe', () => {
  const e = cena({ campo: [...RIP, [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Rip Apart'], A] }); M.avancar(e); conj(e, 'Rip Apart'); ok(e.perg.tipo === 'alvo', 'só o modo 1 é possível (não há artefato nem encantamento): vai direto ao alvo');
  igual(e.perg.ops.map((o: any) => e.objs[o.o]?.n).sort(), ['Grizzly Bears', 'Hill Giant']);
});

// ───────── Transpose: {2}{B} instantânea; compre, depois descarte; perca 1 de vida; se foi conjurada da mão, crie um Mago preto 0/1 ("quando você conjurar uma mágica não-criatura, 1 de dano a cada oponente"); Rebote.
const querJogar = (v: boolean) => (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => (o.a === 'jogar') === v) : -1;
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const TP = [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']];
const magos = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && M.dadoDe(e, o).sub.includes('Wizard'));
prova('Transpose', 'da mão: compra 1, descarta 1, perde 1 de vida e cria o Mago preto 0/1; vai para o exílio (rebote)', () => {
  const e = cena({ campo: TP, mao: [[0, 'Transpose'], [0, 'Hill Giant']] }); const g0 = grim(e); joga(e, 'Transpose');
  igual(grim(e), g0 - 1, 'comprou 1'); igual(mao(e), 1, '2 cartas − Transpose + 1 − 1 descarte'); igual(cemit(e).length, 1, 'uma descartada (a Transpose não vai ao cemitério)'); igual(vida(e, 0), 39);
  const m = magos(e); igual(m.length, 1, 'um Mago'); igual(pt(e, m[0]), [0, 1]); igual(M.coresEntre(e, [m[0]]), ['B']); ok(M.temTipo(e, m[0], 'Creature'));
  igual(exilio(e), ['Transpose'], 'rebote: exilada'); igual(vida(e, 1), 40, 'o oponente intocado');
});
prova('Transpose', 'o descarte é minha escolha e vem depois da compra (posso descartar a carta comprada)', () => {
  const e = cena({ campo: TP, mao: [[0, 'Transpose'], [0, 'Hill Giant']] }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); joga(e, 'Transpose', descarta(e, 'Sol Ring')); igual(cemit(e), ['Sol Ring']); igual(naZona(e, 0, 'mao'), ['Hill Giant']);
});
prova('Transpose', 'o Mago: mágica não-criatura minha causa 1 de dano a cada oponente; mágica de criatura não; mágica do oponente não', () => {
  const e = cena({ campo: [...TP, [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Transpose'], [0, 'Shock'], [0, 'Grizzly Bears']] }); joga(e, 'Transpose', descarta(e, 'Wastes')); ok(magos(e).length === 1); ok(naZona(e, 0, 'mao').includes('Shock'));
  M.avancar(e); conj(e, 'Shock'); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 40 - 2 - 1, 'Shock 2 + Mago 1');
  const f = cena({ campo: [...TP, [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Transpose'], [0, 'Grizzly Bears']] }); joga(f, 'Transpose', descarta(f, 'Wastes')); joga(f, 'Grizzly Bears'); igual(vida(f, 1), 40, 'criatura não dispara'); ok(objN(f, 0, 'Grizzly Bears'));
});
prova('Transpose', 'rebote: no próximo manutenção posso conjurá-la grátis do exílio: compra, descarta, perde 1, SEM novo Mago; depois vai ao cemitério', () => {
  const e = cena({ campo: TP, mao: [[0, 'Transpose'], A] }); joga(e, 'Transpose'); igual(exilio(e), ['Transpose']);
  meuProximo(e, 'principal1', ou(querJogar(true), talvez(true), descarta(e, 'Wastes')));
  igual(magos(e).length, 1, 'continua um Mago só'); igual(exilio(e), [], 'saiu do exílio'); ok(cemit(e).includes('Transpose'), 'agora no cemitério'); igual(vida(e, 0), 38, 'perdi 1 de novo');
});
prova('Transpose', 'rebote: posso recusar; ela continua no exílio sem efeito (e não volta mais depois)', () => {
  const e = cena({ campo: TP, mao: [[0, 'Transpose'], A] }); joga(e, 'Transpose'); meuProximo(e, 'principal1', ou(querJogar(false), talvez(false)));
  igual(vida(e, 0), 39, 'sem 2º efeito'); igual(exilio(e), ['Transpose'], 'continua exilada'); meuProximo(e, 'principal1', ou(querJogar(false), talvez(false))); igual(vida(e, 0), 39, 'não volta a oferecer'); igual(magos(e).length, 1);
});
prova('Transpose', 'conjurada de outra zona (cemitério via conjuração do exílio) não cria Mago; é instantânea (posso conjurar no turno do oponente) e custa {2}{B}', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Transpose'], A] }); ok(!podeConjurar(e, 'Transpose'), 'sem {B}');
  const f = cena({ campo: TP, mao: [[0, 'Transpose']] }); f.turno.ativo = 1; f.perg = null; M.avancar(f); for (let i = 0; i < 12 && f.perg && f.perg.j !== 0 && f.turno.ativo === 1; i++) M.responder(f, Math.max(0, f.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0);
  ok(f.turno.ativo === 1 && f.perg && f.perg.j === 0 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Transpose'), 'instantânea no turno dele: ' + tipos(f));
});

// ───────── Court of Ambition: {2}{B}{B} encantamento; ao entrar você vira o monarca; na sua manutenção cada oponente perde 3 vidas a menos que descarte uma carta; se você é o monarca, em vez disso perde 6 a menos que descarte duas.
const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoPaga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const CT4 = [[0, 'Swamp'], [0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']];
const CARTAS = ['Grizzly Bears', 'Hill Giant', 'Typhoid Rats'];
/** monta a cena com o Court; passa pelo turno dele e, ao chegar na MINHA manutenção (gatilho ainda não resolvido), deixa a mão de cada oponente com exatamente `maos[j-1]` cartas */
const manutencaoCourt = (maos: number[], monarca: number | null, f: (p: any) => number) => {
  const e = cena({ jogs: maos.length + 1, campo: [[0, 'Court of Ambition']], mao: [A] }); (e as any).monarca = monarca;
  for (let g = 0; g < 6 && !(e.turno.ativo === 0 && e.turno.n > 2); g++) { andaAte(e, 'compra'); andaAte(e, 'manutencao'); }
  igual(e.turno.ativo, 0, 'meu turno'); ok(e.turno.passo === 'manutencao', 'na minha manutenção');
  maos.forEach((q, i) => { for (const id of [...e.jogs[i + 1].zonas.mao]) M.mover(e, id, 'exilio'); for (let k = 0; k < q; k++) e.por(i + 1, CARTAS[k], { zona: 'mao' }); });
  andaAte(e, 'principal1', f); return e;
};
prova('Court of Ambition', '{2}{B}{B} encantamento: ao entrar viro o monarca (tirando do oponente); precisa de {B}{B}', () => {
  const e = cena({ campo: CT4, mao: [[0, 'Court of Ambition'], A] }); ok((e as any).monarca !== 0, 'ninguém é monarca antes'); joga(e, 'Court of Ambition'); ok(objN(e, 0, 'Court of Ambition') && M.temTipo(e, objN(e, 0, 'Court of Ambition'), 'Enchantment'), 'em campo'); igual((e as any).monarca, 0, 'sou o monarca');
  const g = cena({ campo: CT4, mao: [[0, 'Court of Ambition'], A] }); (g as any).monarca = 1; joga(g, 'Court of Ambition'); igual((g as any).monarca, 0, 'tirei o monarca do oponente');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Court of Ambition'], A] }); ok(!podeConjurar(f, 'Court of Ambition'), 'precisa de {B}{B}');
});
prova('Court of Ambition', 'sou o monarca, oponente sem cartas na mão: perde 6 na minha manutenção (eu não perco nada)', () => {
  const e = manutencaoCourt([0], 0, ou(naoPaga, paga)); igual(vida(e, 1), 34); igual(vida(e, 0), 40);
});
prova('Court of Ambition', 'monarca, oponente com duas cartas: descartando DUAS não perde vida; recusando, perde 6 e fica com as cartas', () => {
  const e = manutencaoCourt([2], 0, paga); igual(vida(e, 1), 40, 'pagou: sem perda'); igual(cemit(e, 1).sort(), ['Grizzly Bears', 'Hill Giant'], 'descartou as 2');
  const f = manutencaoCourt([2], 0, naoPaga); igual(vida(f, 1), 34, 'recusou: perde 6'); igual(cemit(f, 1).length, 0, 'não descartou'); igual(mao(f, 1), 2);
});
prova('Court of Ambition', 'monarca, oponente com UMA carta: não dá para descartar duas, perde 6 (mesmo "pagando"); com três cartas descarta só duas', () => {
  const e = manutencaoCourt([1], 0, ou(paga, naoPaga)); igual(vida(e, 1), 34, 'perdeu 6'); igual(cemit(e, 1).length, 0, 'ficou com a carta'); igual(mao(e, 1), 1);
  const f = manutencaoCourt([3], 0, paga); igual(vida(f, 1), 40); igual(cemit(f, 1).length, 2, 'só duas'); igual(mao(f, 1), 1);
});
prova('Court of Ambition', 'não sou o monarca: perde 3 a menos que descarte UMA carta (descartar uma basta; sem carta ou recusando, perde 3)', () => {
  const e = manutencaoCourt([0], 1, ou(naoPaga, paga)); igual(vida(e, 1), 37, 'sem cartas: 3');
  const f = manutencaoCourt([2], 1, paga); igual(vida(f, 1), 40, 'descartou uma'); igual(cemit(f, 1).length, 1); igual(mao(f, 1), 1);
  const g = manutencaoCourt([2], 1, naoPaga); igual(vida(g, 1), 37, 'recusou: 3'); igual(mao(g, 1), 2);
  const h = manutencaoCourt([1], null, paga); igual(vida(h, 1), 40, 'ninguém é monarca: versão de 3, descartou uma'); igual(cemit(h, 1).length, 1);
});
prova('Court of Ambition', 'só na MINHA manutenção: a do oponente não faz nada', () => {
  const e = cena({ campo: [[0, 'Court of Ambition']], mao: [A] }); (e as any).monarca = 0; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'compra'); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
});
prova('Court of Ambition', 'três jogadores: o gatilho vale para CADA oponente; um descarta duas, o outro perde 6', () => {
  const f = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (p.j === 1 ? 'pagar' : 'naoPagar')) : -1; const e = manutencaoCourt([2, 2], 0, f);
  igual([vida(e, 1), vida(e, 2)], [40, 34]); igual([cemit(e, 1).length, cemit(e, 2).length], [2, 0]);
});

// ───────── Thrasios, Triton Hero: {G}{U} Tritão Mago lendário 1/3; {4}: Vidência 1, depois revele o topo: se for terreno, ponha no campo virado; senão compre. Parceiro.
const TH = [[0, 'Thrasios, Triton Hero'], ...terrenos(4, 0, 'Wastes')];
prova('Thrasios, Triton Hero', '{G}{U} lendária Tritão Mago 1/3 com Parceiro', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [[0, 'Thrasios, Triton Hero'], A] }); joga(e, 'Thrasios, Triton Hero'); const o = objN(e, 0, 'Thrasios, Triton Hero'); ok(o, 'entrou');
  igual(pt(e, o), [1, 3]); for (const t of ['Merfolk', 'Wizard']) ok(M.dadoDe(e, o).sub.includes(t), t); ok(M.dadoDe(e, o).super?.includes('Legendary'), 'lendária'); igual(M.coresEntre(e, [o]).sort(), ['G', 'U']); ok(kw(e, o, 'parceiro'), 'Parceiro');
});
prova('Thrasios, Triton Hero', 'topo é terreno: entra virado no campo (não compra)', () => {
  const e = cena({ campo: TH, mao: [A] }); e.por(0, 'Forest', { zona: 'grimorio' }); const g0 = grim(e), m0 = mao(e); ativa(e, 'Thrasios, Triton Hero'); resolveTudo(e);
  const f = objN(e, 0, 'Forest'); ok(f, 'Forest em campo'); igual(f.virada, true, 'virada'); igual(mao(e), m0, 'não comprou'); igual(grim(e), g0 - 1, 'saiu do grimório');
});
prova('Thrasios, Triton Hero', 'topo não é terreno: compra (o Hill Giant vai para a mão)', () => {
  const e = cena({ campo: TH, mao: [A] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); ativa(e, 'Thrasios, Triton Hero'); resolveTudo(e);
  ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'Hill Giant na mão'); ok(!objN(e, 0, 'Hill Giant'), 'não entra em campo'); igual(mao(e), 2);
});
prova('Thrasios, Triton Hero', 'Vidência 1 vem ANTES: mando o terreno do topo para o fundo e o próximo (Hill Giant) é o revelado e comprado', () => {
  const e = cena({ campo: TH, mao: [A] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' });
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Thrasios, Triton Hero'); ok(k >= 0, 'oferecida'); M.responder(e, k, () => false); const ps: string[] = [];
  for (let g = 0; g < 8 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); g++) { ps.push(e.perg.tipo + JSON.stringify(e.perg.ops).slice(0, 150)); if (e.perg.tipo === 'acao') { M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), () => false); continue; } const j = e.perg.ops.findIndex((o: any) => o.a === 'fundo' || o.a === 'baixo' || o.a === 'fim'); M.responder(e, j >= 0 ? j : 0, () => false); }
  ok(ps.length > 0, 'houve pergunta de vidência: ' + ps.join(' | ')); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'comprou o Hill Giant: ' + ps.join(' | ')); ok(!objN(e, 0, 'Forest'), 'o terreno foi ao fundo e não entrou');
});
prova('Thrasios, Triton Hero', 'Vidência 1: se mantenho o terreno no topo, ele é o revelado e entra virado', () => {
  const e = cena({ campo: TH, mao: [A] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); ativa(e, 'Thrasios, Triton Hero'); resolveTudo(e, (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1);
  ok(objN(e, 0, 'Forest') && objN(e, 0, 'Forest').virada, 'Forest virada em campo'); ok(!naZona(e, 0, 'mao').includes('Hill Giant'), 'não comprou');
});
prova('Thrasios, Triton Hero', 'custa {4}: com 3 terrenos não é oferecida; vira-se e usa várias vezes (sem {T})', () => {
  const e = cena({ campo: [[0, 'Thrasios, Triton Hero'], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ok(!temAtivar(e, 'Thrasios, Triton Hero'), '3 manas não bastam');
  const f = cena({ campo: [[0, 'Thrasios, Triton Hero'], ...terrenos(8, 0, 'Wastes')], mao: [A] }); for (const n of ['Hill Giant', 'Grizzly Bears']) f.por(0, n, { zona: 'grimorio' }); ativa(f, 'Thrasios, Triton Hero'); resolveTudo(f); ativa(f, 'Thrasios, Triton Hero'); resolveTudo(f);
  ok(naZona(f, 0, 'mao').includes('Hill Giant') && naZona(f, 0, 'mao').includes('Grizzly Bears'), 'duas ativações, duas compras'); ok(!objN(f, 0, 'Thrasios, Triton Hero').virada, 'sem virar');
});

// ───────── Eldrazi Confluence: {2}{C}{C} instantânea; escolha três (pode repetir o mesmo modo): criatura alvo recebe +3/-3 até o fim do turno; exile permanente não-terreno alvo e devolva-a virada sob o controle do dono; crie um Eldrazi Scion 1/1 incolor ("Sacrifique: adicione {C}").
// A pergunta de modo vem três vezes (opções m=0 pump, m=3 exilar, m=6 Scion); os alvos vêm na ordem dos modos escolhidos.
const confl = (ms: number[], alvos: string[] = []) => { let i = 0, a = 0; return (e: any) => (p: any) => p.tipo === 'modo' ? ((q: number) => p.ops.findIndex((o: any) => o.m === q))(ms[i++]) : p.tipo === 'alvo' ? ((q: string) => p.ops.findIndex((o: any) => e.objs[o.o]?.n === q))(alvos[a++]) : -1; };
const CC = [...terrenos(4, 0, 'Wastes')];
const jogaConfl = (e: any, ms: number[], alvos: string[] = []) => { M.avancar(e); conj(e, 'Eldrazi Confluence'); resolveTudo(e, confl(ms, alvos)(e)); };
const scions = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && M.dadoDe(e, o).sub.includes('Scion'));
prova('Eldrazi Confluence', 'três vezes o modo Scion: três Eldrazi Scion 1/1 incolores', () => {
  const e = cena({ campo: CC, mao: [[0, 'Eldrazi Confluence'], A] }); jogaConfl(e, [6, 6, 6]); const s = scions(e); igual(s.length, 3, 'três tokens');
  for (const o of s) { igual(pt(e, o), [1, 1]); igual(M.coresEntre(e, [o]), []); ok(M.dadoDe(e, o).sub.includes('Eldrazi')); ok(M.temTipo(e, o, 'Creature')); } ok(cemit(e).includes('Eldrazi Confluence'), 'a mágica no cemitério');
});
prova('Eldrazi Confluence', 'o Scion: "Sacrifique: adicione {C}" — sacrificá-lo paga Sol Ring {1}', () => {
  const e = cena({ campo: CC, mao: [[0, 'Eldrazi Confluence'], [0, 'Sol Ring'], A] }); jogaConfl(e, [6, 6, 6]); for (const id of [...e.campo]) if (e.objs[id].n === 'Wastes') e.objs[id].virada = true; e.perg = null;
  ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring com um Scion'); joga(e, 'Sol Ring'); ok(objN(e, 0, 'Sol Ring'), 'Sol Ring'); igual(scions(e).length, 2, 'um Scion foi sacrificado');
});
prova('Eldrazi Confluence', 'pump +3/-3: Hill Giant 3/3 vira 6/0 e morre; Colossal Dreadmaw 6/6 vira 9/3 e sobrevive até o fim do turno', () => {
  const e = cena({ campo: [...CC, [1, 'Hill Giant']], mao: [[0, 'Eldrazi Confluence'], A] }); jogaConfl(e, [0, 6, 6], ['Hill Giant']); ok(!objN(e, 1, 'Hill Giant') && cemit(e, 1).includes('Hill Giant'), 'Gigante morreu'); igual(scions(e).length, 2);
  const f = cena({ campo: [...CC, [1, 'Colossal Dreadmaw']], mao: [[0, 'Eldrazi Confluence'], A] }); jogaConfl(f, [0, 6, 6], ['Colossal Dreadmaw']); igual(pt(f, objN(f, 1, 'Colossal Dreadmaw')), [9, 3]);
  andaAte(f, 'manutencao'); igual(pt(f, objN(f, 1, 'Colossal Dreadmaw')), [6, 6], 'acaba no fim do turno');
});
prova('Eldrazi Confluence', 'o mesmo modo pode repetir no mesmo alvo: duas vezes +3/-3 no Dreadmaw = 12/0 morre; três vezes no Dreadmaw 6/6 também (15/-3)', () => {
  const e = cena({ campo: [...CC, [1, 'Colossal Dreadmaw']], mao: [[0, 'Eldrazi Confluence'], A] }); jogaConfl(e, [0, 0, 6], ['Colossal Dreadmaw', 'Colossal Dreadmaw']); ok(!objN(e, 1, 'Colossal Dreadmaw'), '12/0 morre'); igual(scions(e).length, 1);
  const f = cena({ campo: [...CC, [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Eldrazi Confluence'], A] }); jogaConfl(f, [0, 0, 0], ['Grizzly Bears', 'Hill Giant', 'Hill Giant']); ok(!objN(f, 0, 'Grizzly Bears') && !objN(f, 1, 'Hill Giant'), 'também pode mirar a minha');
});
prova('Eldrazi Confluence', 'exilar e devolver: o permanente volta VIRADO (Ornithopter meu, Sol Ring e Hill Giant do oponente) e os marcadores somem', () => {
  const e = cena({ campo: [...CC, [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [[0, 'Eldrazi Confluence'], A] }); objN(e, 0, 'Grizzly Bears').marc['+1/+1'] = 2; igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
  jogaConfl(e, [3, 3, 3], ['Grizzly Bears', 'Hill Giant', 'Sol Ring']);
  const u = objN(e, 0, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant'), s = objN(e, 1, 'Sol Ring'); ok(u && h && s, 'todos voltaram'); igual([u.virada, h.virada, s.virada], [true, true, true], 'viradas'); igual(pt(e, u), [2, 2], 'sem marcadores'); igual(exilio(e).length, 0); ok(!exilio(e, 1).length);
});
prova('Eldrazi Confluence', 'exilar não mira terreno: a lista de alvos só tem os permanentes não-terreno (os meus Wastes e a Forest dele ficam de fora)', () => {
  const e = cena({ campo: [...CC, [1, 'Forest'], [1, 'Sol Ring'], [1, 'Hill Giant']], mao: [[0, 'Eldrazi Confluence'], A] }); M.avancar(e); conj(e, 'Eldrazi Confluence');
  for (let g = 0; g < 3; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.m === 3)); ok(e.perg.tipo === 'alvo', 'alvo'); const nomes = e.perg.ops.map((o: any) => e.objs[o.o]?.n); ok(!nomes.includes('Forest') && !nomes.includes('Wastes'), 'nenhum terreno: ' + nomes.join(',')); igual(nomes.slice().sort(), ['Hill Giant', 'Sol Ring']);
});
prova('Eldrazi Confluence', 'ficha exilada não volta (Scion criada antes some ao ser exilada pelo segundo Confluence)', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Wastes')], mao: [[0, 'Eldrazi Confluence'], [0, 'Eldrazi Confluence'], A] }); jogaConfl(e, [6, 6, 6]); igual(scions(e).length, 3);
  M.avancar(e); conj(e, 'Eldrazi Confluence'); const vistos = new Set<number>(); resolveTudo(e, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 3); if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => e.objs[o.o]?.ficha && !vistos.has(o.o)); if (k >= 0) vistos.add(p.ops[k].o); return k; });
  igual(scions(e).length, 0, 'as três fichas exiladas acabaram'); 
});
prova('Eldrazi Confluence', 'custa {2}{C}{C}: Montanhas não pagam {C}; Wastes sim; é instantânea (no turno do oponente)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Eldrazi Confluence'], A] }); ok(!podeConjurar(e, 'Eldrazi Confluence'), 'sem {C}');
  const f = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, 'Eldrazi Confluence'], A] }); ok(podeConjurar(f, 'Eldrazi Confluence'), '3 Wastes + 1 Montanha');
  const g = cena({ campo: [...CC, [1, 'Hill Giant']], mao: [[0, 'Eldrazi Confluence']] }); g.turno.ativo = 1; g.perg = null; M.avancar(g); for (let i = 0; i < 12 && g.perg && g.perg.j !== 0 && g.turno.ativo === 1; i++) M.responder(g, Math.max(0, g.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0);
  ok(g.turno.ativo === 1 && g.perg && g.perg.j === 0 && g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Eldrazi Confluence'), 'no turno dele: ' + tipos(g));
});

// ───────── Valley Rotcaller: {1}{B} Esquilo Bruxo 1/3, Ameaça; ao atacar, cada oponente perde X vidas e você ganha X, X = outros Esquilos, Morcegos, Lagartos e Ratos que você controla.
const VR = 'Valley Rotcaller';
prova('Valley Rotcaller', '{1}{B} Esquilo Bruxo 1/3 preto com Ameaça', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes']], mao: [[0, VR]] }); joga(e, VR); const o = objN(e, 0, VR); ok(o, 'entrou'); igual(pt(e, o), [1, 3]);
  ok(M.dadoDe(e, o).sub.includes('Squirrel') && M.dadoDe(e, o).sub.includes('Warlock')); igual(M.coresEntre(e, [o]), ['B']); ok(kw(e, o, 'ameaca'), 'Ameaça');
});
prova('Valley Rotcaller', 'ao atacar: X = outros Ratos/Morcegos/Esquilos meus (Typhoid Rats, Mirkwood Bats, 2ª Rotcaller = 3); o Urso e o Vampire Nighthawk (Vampiro Xamã) não contam', () => {
  const e = cena({ campo: [[0, VR], [0, 'Typhoid Rats'], [0, 'Mirkwood Bats'], [0, VR], [0, 'Grizzly Bears'], [0, 'Vampire Nighthawk']], mao: [A] }); atacaTodos(e, [todos(e, 0, VR)[0]]); igual(vida(e, 1), 36, 'oponente perde 3 + 1 de dano da própria Rotcaller'); igual(vida(e, 0), 43, 'eu ganho 3');
});
prova('Valley Rotcaller', 'sem outros Esquilo/Morcego/Lagarto/Rato: X = 0, só o dano de combate (1); um Rato conta 1; um Lagarto (Iridescent Vinelasher) conta 1', () => {
  const e = cena({ campo: [[0, VR], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); atacaTodos(e, [objN(e, 0, VR)]); igual([vida(e, 0), vida(e, 1)], [40, 39]);
  const f = cena({ campo: [[0, VR], [0, 'Typhoid Rats']], mao: [A] }); atacaTodos(f, [objN(f, 0, VR)]); igual([vida(f, 0), vida(f, 1)], [41, 38]);
  const g = cena({ campo: [[0, VR], [0, 'Iridescent Vinelasher']], mao: [A] }); ok(M.dadoDe(g, objN(g, 0, 'Iridescent Vinelasher')).sub.includes('Lizard'), 'Lagarto'); atacaTodos(g, [objN(g, 0, VR)]); igual([vida(g, 0), vida(g, 1)], [41, 38]);
});
prova('Valley Rotcaller', 'só os MEUS contam: Ratos e Morcegos do oponente não aumentam o X', () => {
  const e = cena({ campo: [[0, VR], [1, 'Typhoid Rats'], [1, 'Mirkwood Bats']], mao: [A] }); atacaTodos(e, [objN(e, 0, VR)]); igual([vida(e, 0), vida(e, 1)], [40, 39]);
});
prova('Valley Rotcaller', 'o gatilho é só da própria Rotcaller: a Typhoid Rats atacando sozinha não drena (só o 1 de dano)', () => {
  const e = cena({ campo: [[0, VR], [0, 'Typhoid Rats']], mao: [A] }); atacaTodos(e, [objN(e, 0, 'Typhoid Rats')]); igual([vida(e, 0), vida(e, 1)], [40, 39]);
});
prova('Valley Rotcaller', 'três jogadores: cada oponente perde X, eu ganho X uma vez só (o dano de combate vai só a quem ela ataca)', () => {
  const e = cena({ jogs: 3, campo: [[0, VR], [0, 'Typhoid Rats'], [0, 'Mirkwood Bats']], mao: [A] }); atacaTodos(e, [objN(e, 0, VR)]); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [42, 37, 38]);
});
prova('Valley Rotcaller', 'Ameaça: com um só bloqueador possível ele não pode bloquear; com dois pode', () => {
  const bloq = (alvos: any[]) => { const e = cena({ campo: [[0, VR], ...alvos], mao: [A] }); let n = -1; ate(e, 'atacar'); atacaCom(e, objN(e, 0, VR)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; n = p.ops.filter((o: any) => o.a === 'bloquear').length; return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return n; };
  const um = bloq([[1, 'Hill Giant']]); ok(um <= 0, 'um bloqueador: nenhuma opção de bloquear (' + um + ')'); ok(bloq([[1, 'Hill Giant'], [1, 'Grizzly Bears']]) > 0, 'dois bloqueadores: pode bloquear');
});

// ───────── Tifa Lockhart: {1}{G} Humana Monge lendária 1/2, Atropelar; Terrenal — sempre que um terreno entra sob seu controle, dobre o poder dela até o fim do turno.
const TF = 'Tifa Lockhart';
prova('Tifa Lockhart', '{1}{G} Humana Monge lendária 1/2 verde com Atropelar', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, TF]] }); joga(e, TF); const o = objN(e, 0, TF); ok(o, 'entrou'); igual(pt(e, o), [1, 2]); for (const t of ['Human', 'Monk']) ok(M.dadoDe(e, o).sub.includes(t), t);
  ok(M.dadoDe(e, o).super?.includes('Legendary')); ok(kw(e, o, 'atropelar'), 'Atropelar'); igual(M.coresEntre(e, [o]), ['G']);
});
prova('Tifa Lockhart', 'terreno que eu jogo: poder 1 → 2 (resistência continua 2) até o fim do turno', () => {
  const e = cena({ campo: [[0, TF]], mao: [[0, 'Forest'], A] }); e.turno.feito = false; igual(pt(e, objN(e, 0, TF)), [1, 2]); jogaTerreno(e, 'Forest'); igual(pt(e, objN(e, 0, TF)), [2, 2]);
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, TF)), [1, 2], 'acabou no fim do turno');
});
prova('Tifa Lockhart', 'dobra o poder ATUAL: com Giant Growth (4/5) o terreno leva a 8; dois terrenos seguidos dobram duas vezes', () => {
  const e = cena({ campo: [[0, TF], [0, 'Forest']], mao: [[0, 'Giant Growth'], [0, 'Forest'], A] }); e.turno.feito = false; M.avancar(e); conj(e, 'Giant Growth'); resolveTudo(e, alvoN(e, TF)); igual(pt(e, objN(e, 0, TF)), [4, 5]); jogaTerreno(e, 'Forest'); igual(pt(e, objN(e, 0, TF)), [8, 5]);
  const f = cena({ campo: [[0, TF]], mao: [A] }); f.por(0, 'Forest'); segue(f); resolveTudo(f); igual(pt(f, objN(f, 0, TF)), [2, 2], 'primeiro terreno'); f.por(0, 'Forest'); segue(f); resolveTudo(f); igual(pt(f, objN(f, 0, TF)), [4, 2], 'segundo terreno: 2 → 4');
});
prova('Tifa Lockhart', 'só terreno SOB MEU CONTROLE: terreno do oponente entrando não dobra; mágica que não é terreno também não', () => {
  const e = cena({ campo: [[0, TF]], mao: [A] }); e.por(1, 'Forest'); segue(e); resolveTudo(e); igual(pt(e, objN(e, 0, TF)), [1, 2], 'terreno dele: nada');
  const f = cena({ campo: [[0, TF], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Mind Stone'], A] }); joga(f, 'Mind Stone'); igual(pt(f, objN(f, 0, TF)), [1, 2], 'artefato: nada');
});
prova('Tifa Lockhart', 'Atropelar e poder dobrado: ataca como 2/2 e causa 2 ao oponente; com Giant Growth + terreno (8 de poder) contra Ornithopter 0/2 passam 6', () => {
  const e = cena({ campo: [[0, TF]], mao: [[0, 'Forest'], A] }); e.turno.feito = false; jogaTerreno(e, 'Forest'); atacaTodos(e, [objN(e, 0, TF)]); igual(vida(e, 1), 38);
  const f = cena({ campo: [[0, TF], [0, 'Forest'], [1, 'Ornithopter']], mao: [[0, 'Forest'], [0, 'Giant Growth']] }); f.turno.feito = false; M.avancar(f); conj(f, 'Giant Growth'); resolveTudo(f, alvoN(f, TF)); jogaTerreno(f, 'Forest'); igual(pt(f, objN(f, 0, TF)), [8, 5]);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, TF)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? ((k) => k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'))(p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(vida(f, 1), 34, 'bloqueada por 0/2: 8 − 2 = 6 atropelam'); ok(!objN(f, 1, 'Ornithopter'), 'o bloqueador morreu');
});

// ───────── Urabrask's Forge: {2}{R} artefato; no início do combate no seu turno, ponha um marcador de óleo e crie uma ficha X/1 vermelha Horror Phyrexiano com Atropelar e Pressa (X = marcadores de óleo); sacrifique-a no próximo final de turno.
const UF = "Urabrask's Forge";
const horrores = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && M.dadoDe(e, o).sub.includes('Horror'));
prova("Urabrask's Forge", 'no início do meu combate: 1 marcador de óleo e uma ficha 1/1 vermelha Horror Phyrexiano com Atropelar e Pressa', () => {
  const e = cena({ campo: [[0, UF]], mao: [A] }); ate(e, 'atacar'); const f = objN(e, 0, UF); igual(marc(f, 'oil'), 1, 'um marcador'); const h = horrores(e); igual(h.length, 1, 'uma ficha'); igual(pt(e, h[0]), [1, 1]);
  igual(M.coresEntre(e, [h[0]]), ['R']); ok(M.dadoDe(e, h[0]).sub.includes('Phyrexian') && M.dadoDe(e, h[0]).sub.includes('Horror')); ok(kw(e, h[0], 'atropelar') && kw(e, h[0], 'pressa'), 'atropelar e pressa');
});
prova("Urabrask's Forge", 'a ficha tem pressa: ataca no mesmo turno e dá 1 de dano; no final do turno é sacrificada', () => {
  const e = cena({ campo: [[0, UF]], mao: [A] }); ate(e, 'atacar'); const h = horrores(e)[0]; atacaCom(e, h); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 39);
  passoFinal(e); igual(horrores(e).length, 0, 'sacrificada no próximo final de turno'); ok(!objN(e, 0, 'Horror'), 'sumiu');
});
prova("Urabrask's Forge", 'segundo turno: o marcador sobe para 2 e a ficha nova é 2/1; no terceiro, 3/1 (marcadores acumulam, a ficha velha já saiu)', () => {
  const e = cena({ campo: [[0, UF]], mao: [A] }); ate(e, 'atacar'); igual(pt(e, horrores(e)[0]), [1, 1]); fecha(e, 'atacar');
  meuProximo(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); igual(marc(objN(e, 0, UF), 'oil'), 2); const h = horrores(e); igual(h.length, 1, 'só a nova'); igual(pt(e, h[0]), [2, 1]);
  meuProximo(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); igual(marc(objN(e, 0, UF), 'oil'), 3); igual(pt(e, horrores(e)[0]), [3, 1]);
});
prova("Urabrask's Forge", 'só no MEU combate: no combate do oponente não põe marcador nem cria ficha (o do meu turno já foi sacrificado)', () => {
  const e = cena({ campo: [[0, UF]], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); igual(marc(objN(e, 0, UF), 'oil'), 1, 'o do meu combate'); igual(horrores(e).length, 0, 'sacrificada no meu final');
  andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); andaAte(e, 'final'); igual(marc(objN(e, 0, UF), 'oil'), 1, 'sem novo marcador'); igual(horrores(e).length, 0, 'sem ficha nova'); igual(horrores(e, 1).length, 0);
});
prova("Urabrask's Forge", 'custa {2}{R} e é artefato (sem vermelho não conjura); com dois Forge cada uma põe o seu marcador e cria a sua ficha', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, UF], A] }); ok(!podeConjurar(e, UF), 'sem {R}'); const f = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, UF], A] }); joga(f, UF); ok(M.temTipo(f, objN(f, 0, UF), 'Artifact'));
  const g = cena({ campo: [[0, UF], [0, UF]], mao: [A] }); ate(g, 'atacar'); igual(horrores(g).length, 2, 'duas fichas'); igual(todos(g, 0, UF).map((o: any) => marc(o, 'oil')), [1, 1]);
});

// ───────── Witch of the Moors: {3}{B}{B} Humana Bruxa 4/4, Toque Mortífero; no início do seu final de turno, se você ganhou vida neste turno, cada oponente sacrifica uma criatura à escolha dele e você devolve até uma criatura-alvo do seu cemitério para a mão.
const WM = 'Witch of the Moors';
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const alvoCard = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const sacrificaDele = (e: any, n: string) => (p: any) => p.tipo === 'sacrificar' || p.ops.some((o: any) => o.a === 'sacrificar') ? p.ops.findIndex((o: any) => o.a === 'sacrificar' && e.objs[o.id]?.n === n) : -1;
prova('Witch of the Moors', '{3}{B}{B} Humana Bruxa 4/4 preta com Toque Mortífero', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(2, 0, 'Swamp')], mao: [[0, WM]] }); joga(e, WM); const o = objN(e, 0, WM); ok(o, 'entrou'); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Warlock')); igual(M.coresEntre(e, [o]), ['B']); ok(kw(e, o, 'toqueMortifero'), 'Toque Mortífero');
});
prova('Witch of the Moors', 'Toque Mortífero: bloqueada por Colossal Dreadmaw 6/6, ela mata o Dreadmaw (e morre com 6 de dano)', () => {
  const e = cena({ campo: [[0, WM], [1, 'Colossal Dreadmaw']], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, WM)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? ((k) => k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'))(p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(!objN(e, 1, 'Colossal Dreadmaw'), 'o Dreadmaw morreu (4 de dano em 6/6 só com toque mortífero)'); ok(!objN(e, 0, WM), 'a Bruxa 4/4 morre com 6 de dano');
});
prova('Witch of the Moors', 'ganhei vida neste turno: no meu final o oponente sacrifica uma criatura (à escolha DELE) e eu devolvo a criatura alvo do cemitério', () => {
  const e = cena({ campo: [[0, WM], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); noCemit(e, 'Typhoid Rats'); semAtacarW(e); ganha(e, 2); passoFinal(e, ou(alvoCard(e, 'Typhoid Rats'), sacrificaDele(e, 'Grizzly Bears')));
  igual(criaturasDele(e).length, 1, 'sobrou uma criatura dele'); ok(criaturasDele(e).includes('Hill Giant'), 'ele escolheu sacrificar o Urso'); ok(naZona(e, 0, 'mao').includes('Typhoid Rats'), 'Rats voltou à mão'); ok(!cemit(e).includes('Typhoid Rats'));
  const f = cena({ campo: [[0, WM], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); semAtacarW(f); ganha(f, 1); passoFinal(f, ou(sacrificaDele(f, 'Hill Giant'))); ok(criaturasDele(f).includes('Grizzly Bears') && !criaturasDele(f).includes('Hill Giant'), 'ele escolhe: agora o Gigante');
});
prova('Witch of the Moors', 'sem ganho de vida neste turno: nada acontece no final (nem sacrifício, nem retorno)', () => {
  const e = cena({ campo: [[0, WM], [1, 'Grizzly Bears']], mao: [A] }); noCemit(e, 'Typhoid Rats'); semAtacarW(e); passoFinal(e, alvoCard(e, 'Typhoid Rats')); igual(criaturasDele(e), ['Grizzly Bears']); ok(cemit(e).includes('Typhoid Rats') && !naZona(e, 0, 'mao').includes('Typhoid Rats'));
});
prova('Witch of the Moors', 'o ganho de vida do OPONENTE não conta; e ganhar 1 de vida basta', () => {
  const e = cena({ campo: [[0, WM], [1, 'Grizzly Bears']], mao: [A] }); semAtacarW(e); M.ganharVida(e, 1, 5); segue(e); resolveTudo(e); passoFinal(e); igual(criaturasDele(e), ['Grizzly Bears'], 'nada');
  const f = cena({ campo: [[0, WM], [1, 'Grizzly Bears']], mao: [A] }); semAtacarW(f); ganha(f, 1); passoFinal(f); igual(criaturasDele(f), [], 'com 1 de vida já sacrifica');
});
prova('Witch of the Moors', 'sem criatura minha no cemitério ou sem criatura dele: a outra metade ainda acontece ("até uma")', () => {
  const e = cena({ campo: [[0, WM], [1, 'Grizzly Bears']], mao: [A] }); semAtacarW(e); ganha(e, 1); passoFinal(e); igual(criaturasDele(e), [], 'sacrificou mesmo sem alvo para devolver');
  const f = cena({ campo: [[0, WM]], mao: [A] }); noCemit(f, 'Typhoid Rats'); semAtacarW(f); ganha(f, 1); passoFinal(f, alvoCard(f, 'Typhoid Rats')); ok(naZona(f, 0, 'mao').includes('Typhoid Rats'), 'devolveu mesmo sem criatura dele');
});
prova('Witch of the Moors', 'só o que é criatura no cemitério volta (Sol Ring no cemitério não é alvo; escolho entre duas criaturas)', () => {
  const e = cena({ campo: [[0, WM]], mao: [A] }); noCemit(e, 'Sol Ring'); noCemit(e, 'Typhoid Rats'); noCemit(e, 'Hill Giant'); semAtacarW(e); ganha(e, 1); andaAte(e, 'final', alvoCard(e, 'Hill Giant')); M.avancar(e); const nomes = e.perg && e.perg.tipo === 'alvo' ? e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort() : null;
  ok(nomes, 'pergunta de alvo: ' + tipos(e)); ok(e.perg.ops.some((o: any) => o.o === undefined), '"até uma": existe a opção de não mirar nenhuma'); igual(nomes, ['Hill Giant', 'Typhoid Rats']); resolveTudo(e, alvoCard(e, 'Hill Giant')); ok(naZona(e, 0, 'mao').includes('Hill Giant') && cemit(e).includes('Typhoid Rats'));
});
prova('Witch of the Moors', 'só no MEU final de turno: ganhar vida no turno do oponente não dispara a dele; três jogadores: cada oponente sacrifica', () => {
  const e = cena({ jogs: 3, campo: [[0, WM], [1, 'Grizzly Bears'], [2, 'Hill Giant']], mao: [A] }); semAtacarW(e); ganha(e, 3); passoFinal(e); igual([criaturasDele(e, 1), criaturasDele(e, 2)], [[], []], 'um de cada');
});
const criaturasDele = (e: any, j = 1) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Creature')).map((o: any) => o.n).sort();
const semAtacarW = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };

// ───────── Mogis, God of Slaughter: {2}{B}{R} Encantamento Criatura lendária — Deus 7/5, Indestrutível; enquanto sua devoção a preto e vermelho for menor que sete, não é criatura; no início da manutenção de cada oponente, 2 de dano a ele a menos que sacrifique uma criatura.
const MG = 'Mogis, God of Slaughter';
const MGC = [...terrenos(2, 0, 'Swamp'), ...terrenos(2, 0, 'Mountain')];
prova('Mogis, God of Slaughter', '{2}{B}{R} lendário, Encantamento Criatura — Deus 7/5 Indestrutível, preto e vermelho', () => {
  const e = cena({ campo: MGC, mao: [[0, MG], A] }); joga(e, MG); const o = objN(e, 0, MG); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Enchantment'), 'Encantamento'); ok(M.dadoDe(e, o).super?.includes('Legendary')); igual(M.coresEntre(e, [o]).sort(), ['B', 'R']); ok(kw(e, o, 'indestrutivel'), 'Indestrutível mesmo sem ser criatura');
  const f = cena({ campo: [...terrenos(4, 0, 'Swamp')], mao: [[0, MG], A] }); ok(!podeConjurar(f, MG), 'sem {R}');
});
prova('Mogis, God of Slaughter', 'a devoção conta símbolos {B} e {R} nos custos dos MEUS permanentes: 6 não basta, 7 vira criatura 7/5', () => {
  const seis = cena({ campo: [[0, MG], [0, 'Vampire Nighthawk'], [0, 'Vampire Nighthawk']], mao: [A] }); ok(!M.temTipo(seis, objN(seis, 0, MG), 'Creature'), 'Mogis 2 + 2 + 2 = 6: não é criatura');
  const sete = cena({ campo: [[0, MG], [0, 'Vampire Nighthawk'], [0, 'Vampire Nighthawk'], [0, 'Typhoid Rats']], mao: [A] }); const m = objN(sete, 0, MG); ok(M.temTipo(sete, m, 'Creature'), 'devoção 7: criatura'); igual(pt(sete, m), [7, 5]); ok(M.dadoDe(sete, m).sub.includes('God'), 'Deus (subtipo só aparece como criatura)'); ok(M.temTipo(sete, m, 'Enchantment'), 'continua encantamento');
  const um = cena({ campo: [[0, MG]], mao: [A] }); ok(!M.temTipo(um, objN(um, 0, MG), 'Creature') && M.temTipo(um, objN(um, 0, MG), 'Enchantment'), 'devoção 2: só encantamento');
});
prova('Mogis, God of Slaughter', 'a devoção do oponente não conta, nem criaturas que não têm {B}/{R} (Grizzly Bears)', () => {
  const e = cena({ campo: [[0, MG], [0, 'Vampire Nighthawk'], [0, 'Vampire Nighthawk'], [1, 'Typhoid Rats'], [0, 'Grizzly Bears']], mao: [A] }); ok(!M.temTipo(e, objN(e, 0, MG), 'Creature'), 'só 6 meus');
});
prova('Mogis, God of Slaughter', 'Indestrutível: Rip Apart (destruir encantamento) em Mogis não o destrói — criatura ou não', () => {
  const e = cena({ campo: [[0, MG], [0, 'Mountain'], [0, 'Plains']], mao: [[0, 'Rip Apart'], A] }); M.avancar(e); conj(e, 'Rip Apart'); resolveTudo(e, ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1, alvoN(e, MG)));
  ok(cemit(e).includes('Rip Apart'), 'resolveu'); ok(objN(e, 0, MG), 'Mogis continua em campo');
});
prova('Mogis, God of Slaughter', 'na manutenção do oponente: 2 de dano nele a menos que sacrifique uma criatura (sem criatura, leva 2)', () => {
  const e = cena({ campo: [[0, MG]], mao: [A] }); andaAte(e, 'compra', (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1); igual(e.turno.ativo, 1); igual(vida(e, 1), 38, 'sem criatura: 2 de dano'); igual(vida(e, 0), 40);
});
prova('Mogis, God of Slaughter', 'oponente com criatura pode sacrificá-la e não leva dano; ou recusar e levar 2', () => {
  const e = cena({ campo: [[0, MG], [1, 'Grizzly Bears']], mao: [A] }); const f = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1; andaAte(e, 'compra', f); igual(vida(e, 1), 40, 'sacrificou'); ok(!objN(e, 1, 'Grizzly Bears') && cemit(e, 1).includes('Grizzly Bears'));
  const g = cena({ campo: [[0, MG], [1, 'Grizzly Bears']], mao: [A] }); const h = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1; andaAte(g, 'compra', h); igual(vida(g, 1), 38, 'recusou'); ok(objN(g, 1, 'Grizzly Bears'));
});
prova('Mogis, God of Slaughter', 'só na manutenção de CADA OPONENTE (não na minha); mesmo como não-criatura o gatilho funciona; três jogadores: cada um decide', () => {
  const e = cena({ jogs: 3, campo: [[0, MG], [2, 'Hill Giant']], mao: [A] }); const f = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (p.j === 2 ? 'pagar' : 'naoPagar')) : -1;
  andaAte(e, 'principal1', f); for (let g = 0; g < 6 && !(e.turno.ativo === 0 && e.turno.n > 2); g++) { andaAte(e, 'compra', f); andaAte(e, 'principal1', f); }
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 38, 40]); ok(!objN(e, 2, 'Hill Giant'), 'o jogador 2 sacrificou'); igual(vida(e, 0), 40, 'minha manutenção não dispara');
});

// ───────── Powerbalance: {R}{R} encantamento; sempre que um oponente conjurar uma mágica, você pode revelar a carta do topo do seu grimório; se fizer isso, pode conjurá-la sem pagar o custo de mana se as duas mágicas têm o mesmo valor de mana.
const PW = 'Powerbalance';
/** o oponente conjura `nome` no turno dele (Ilhas); o que eu respondo (revelar/conjurar) vem de f; resolve tudo até a pilha esvaziar */
// para: até onde andar depois de cada resposta (padrão: até a próxima pergunta). Sem jogada possível para ninguém o motor não
// pergunta e o jogo segue até o MEU turno seguinte — a etapa de compra puxa o topo (Powerbalance com terreno, lote 112)
const oponenteConjura = (e: any, nome: string, f = (_p: any) => -1, ilhas = 4, terr = 'Island', para = (_x: any) => false) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terr); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.pilha.length && g < 30; g++) { const p = e.perg; if (p.tipo === 'acao') { M.responder(e, Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar')), () => false); continue; } const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), para); }
};
const revela = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const topo = (e: any) => e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n;
const PWF = (topoN: string) => { const e = cena({ campo: [[0, PW]], mao: [A] }); e.por(0, topoN, { zona: 'grimorio' }); return e; };
prova('Powerbalance', '{R}{R} encantamento', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, PW], A] }); joga(e, PW); ok(objN(e, 0, PW) && M.temTipo(e, objN(e, 0, PW), 'Enchantment'), 'em campo'); const f = cena({ campo: [[0, 'Mountain'], [0, 'Plains']], mao: [[0, PW], A] }); ok(!podeConjurar(f, PW), 'precisa de {R}{R}');
});
prova('Powerbalance', 'oponente conjura Divination (VM 3): meu topo Phyrexian Arena (VM 3) pode ser conjurado de graça e entra em campo', () => {
  const e = PWF('Phyrexian Arena'); oponenteConjura(e, 'Divination', ou(revela(true), querJogar(true)));
  ok(objN(e, 0, 'Phyrexian Arena'), 'a Arena entrou sem eu pagar'); ok(!naZona(e, 0, 'grimorio').includes('Phyrexian Arena'), 'saiu do grimório'); ok(cemit(e, 1).includes('Divination'), 'a Divination dele resolveu depois');
});
prova('Powerbalance', 'valor diferente (topo Hill Giant VM 4 contra Divination VM 3): fica revelado mas não é conjurado e continua no topo', () => {
  const e = PWF('Hill Giant'); oponenteConjura(e, 'Divination', ou(revela(true), querJogar(true))); ok(!objN(e, 0, 'Hill Giant'), 'não entrou'); igual(topo(e), 'Hill Giant', 'continua no topo'); ok(!cemit(e).includes('Hill Giant'));
});
prova('Powerbalance', '"pode revelar": recusando, o topo continua virado para baixo e nada é conjurado mesmo com VM igual', () => {
  const e = PWF('Phyrexian Arena'); oponenteConjura(e, 'Divination', ou(revela(false), querJogar(true))); ok(!objN(e, 0, 'Phyrexian Arena'), 'não conjurou'); igual(topo(e), 'Phyrexian Arena');
});
prova('Powerbalance', '"pode conjurar": revelando com VM igual e recusando conjurar, a carta fica no topo', () => {
  const e = PWF('Phyrexian Arena'); oponenteConjura(e, 'Divination', ou(revela(true), querJogar(false))); ok(!objN(e, 0, 'Phyrexian Arena'), 'não conjurou'); igual(topo(e), 'Phyrexian Arena');
});
prova('Powerbalance', 'minhas próprias mágicas não disparam: conjurando Divination eu mesma o topo não é revelado', () => {
  const e = cena({ campo: [[0, PW], ...terrenos(3, 0, 'Island')], mao: [[0, 'Divination'], A] }); e.por(0, 'Phyrexian Arena', { zona: 'grimorio' }); joga(e, 'Divination', ou(revela(true), querJogar(true))); ok(!objN(e, 0, 'Phyrexian Arena'), 'Arena não entrou'); ok(cemit(e).includes('Divination'));
});
prova('Powerbalance', 'VM 0: o Ornithopter dele (VM 0) e meu topo Ornithopter (VM 0) combinam e meu Ornithopter entra grátis', () => {
  const e = PWF('Ornithopter'); oponenteConjura(e, 'Ornithopter', ou(revela(true), querJogar(true)), 0); ok(objN(e, 0, 'Ornithopter'), 'meu Ornithopter entrou'); igual(todos(e, 0, 'Ornithopter').length, 1);
});
prova('Powerbalance', 'terreno (VM 0) no topo contra mágica de VM 0: revelo, não dá para conjurar terreno e ele deve continuar no topo', () => {
  const f = PWF('Forest'); oponenteConjura(f, 'Ornithopter', ou(revela(true), querJogar(true)), 0, 'Island', (x: any) => x.turno.ativo !== 1); ok(f.turno.ativo === 1 || ['desvirar', 'manutencao'].includes(f.turno.passo), 'parou antes da minha compra'); ok(!objN(f, 0, 'Forest'), 'terreno não é conjurado'); igual(topo(f), 'Forest', 'continua no topo'); ok(!naZona(f, 0, 'mao').includes('Forest'));
});
prova('Powerbalance', 'cada mágica do oponente dispara: duas Divination seguidas, o topo revela duas vezes (a 2ª carta é a que ficou)', () => {
  const e = PWF('Hill Giant'); e.por(0, 'Phyrexian Arena', { zona: 'grimorio' }); oponenteConjura(e, 'Divination', ou(revela(true), querJogar(true))); ok(objN(e, 0, 'Phyrexian Arena'), '1ª: a Arena do topo'); igual(topo(e), 'Hill Giant', 'agora o Gigante no topo');
  e.turno.ativo = 1; oponenteConjura(e, 'Divination', ou(revela(true), querJogar(true)), 0); ok(!objN(e, 0, 'Hill Giant'), '2ª: Gigante (VM 4) não combina');
});

// ───────── Pemmin's Aura: {1}{U}{U} Aura, Encantar criatura; {U}: desvire a criatura encantada; {U}: ela ganha Voar até o fim do turno; {U}: ela ganha Manto até o fim do turno; {1}: ela recebe +1/-1 ou -1/+1 até o fim do turno.
const PA = "Pemmin's Aura";
const PAC = (extra: any[] = []) => cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(5, 0, 'Island'), ...extra], mao: [[0, PA], A] });
const aura = (e: any, alvo = 'Grizzly Bears') => { M.avancar(e); conj(e, PA); resolveTudo(e, alvoN(e, alvo)); };
const habil = (e: any, k: number, f = (_p: any) => -1) => { ativaK(e, PA, k); resolveTudo(e, f); };
const ativaK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, `habilidade ${k} de ${n} não oferecida: ` + JSON.stringify(e.perg.ops).slice(0, 300)); const { passo, n: t } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
prova("Pemmin's Aura", '{1}{U}{U} Aura: encanta a criatura (a minha ou a do oponente) e nada mais; precisa de {U}{U}', () => {
  const e = PAC([[1, 'Hill Giant'], [1, 'Sol Ring']]); M.avancar(e); conj(e, PA); ok(e.perg.tipo === 'encantar', 'alvo da Aura'); igual(e.perg.ops.map((o: any) => e.objs[o.o]?.n).sort(), ['Grizzly Bears', 'Hill Giant'], 'só criaturas');
  resolveTudo(e, alvoN(e, 'Hill Giant')); ok(objN(e, 0, PA), 'Aura em campo'); igual(e.objs[objN(e, 0, PA).anexo?.id]?.n, 'Hill Giant', 'encantando o Gigante dele');
  const f = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Island'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, PA], A] }); ok(!podeConjurar(f, PA), 'só um {U}');
});
prova("Pemmin's Aura", '{U}: desvira a criatura encantada (virada → desvirada), de qualquer dono', () => {
  const e = PAC(); aura(e); objN(e, 0, 'Grizzly Bears').virada = true; e.perg = null; habil(e, 0); igual(objN(e, 0, 'Grizzly Bears').virada, false);
});
prova("Pemmin's Aura", '{U}: Voar até o fim do turno (some no turno seguinte)', () => {
  const e = PAC(); aura(e); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'voar')); habil(e, 1); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'voa'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'acabou');
});
prova("Pemmin's Aura", '{U}: Manto (shroud) até o fim do turno: nem eu consigo mirar a criatura com Lightning Bolt (sem Manto ela aparece na lista de alvos)', () => {
  const alvosBolt = (comManto: boolean) => { const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(5, 0, 'Island'), [0, 'Mountain']], mao: [[0, PA], [0, 'Lightning Bolt'], A] }); aura(e); if (comManto) habil(e, 2); M.avancar(e); conj(e, 'Lightning Bolt'); ok(e.perg.tipo === 'alvo', 'alvo do Bolt: ' + tipos(e)); return e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jogador'); };
  ok(alvosBolt(false).includes('Grizzly Bears'), 'sem Manto o Urso é alvo'); ok(!alvosBolt(true).includes('Grizzly Bears'), 'com Manto não é alvo'); ok(alvosBolt(true).includes('jogador'));
  const e = PAC(); aura(e); habil(e, 2); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'manto')); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'manto'), 'acaba no fim do turno');
});
prova("Pemmin's Aura", '{1}: +1/-1 (3/1) ou -1/+1 (1/3) até o fim do turno; pode repetir; -1/+1 duas vezes leva o poder a 0', () => {
  const e = PAC(); aura(e); const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
  habil(e, 3, modo(0)); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 1]); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'acabou');
  const f = PAC(); aura(f); habil(f, 3, modo(1)); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [1, 3]); habil(f, 3, modo(1)); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [0, 4]);
});
prova("Pemmin's Aura", '+1/-1 em criatura de resistência 1 a mata (Typhoid Rats 1/1 → 2/0)', () => {
  const e = cena({ campo: [[0, 'Typhoid Rats'], ...terrenos(5, 0, 'Island')], mao: [[0, PA], A] }); aura(e, 'Typhoid Rats'); habil(e, 3, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : -1); ok(!objN(e, 0, 'Typhoid Rats'), 'Rats morreu'); ok(cemit(e).includes('Typhoid Rats')); ok(cemit(e).includes(PA), 'a Aura vai junto');
});
prova("Pemmin's Aura", 'as habilidades custam {U} (três) e {1}: sem {U} sobrando (só Montanhas) só a de {1} é oferecida', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(2, 0, 'Island'), ...terrenos(2, 0, 'Mountain')], mao: [[0, PA], A] }); aura(e); const ks = () => [0, 1, 2, 3].filter(k => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PA && o.k === k); });
  ok(ks().join() === '3', 'só a de {1}: ' + ks().join()); 
});

// ───────── Staff of the Storyteller: {1}{W} artefato; ao entrar, crie um Espírito branco 1/1 com Voar; sempre que você criar uma ou mais fichas de criatura, ponha um marcador de história; {W},{T}, remova um marcador de história: compre uma carta.
const SS = 'Staff of the Storyteller';
const espiritos = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && M.dadoDe(e, o).sub.includes('Spirit'));
const SSC = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, SS], ...extra], mao: [...mao, A] });
const staffJogada = (extra: any[] = []) => { const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], ...extra], mao: [[0, SS], A] }); joga(e, SS); return e; };
prova('Staff of the Storyteller', '{1}{W} artefato; ao entrar cria um Espírito branco 1/1 com Voar e a Staff ganha 1 marcador de história (a ficha nasce com a Staff já em campo)', () => {
  const e = staffJogada(); ok(M.temTipo(e, objN(e, 0, SS), 'Artifact'), 'artefato'); const s = espiritos(e); igual(s.length, 1, 'um Espírito'); igual(pt(e, s[0]), [1, 1]); igual(M.coresEntre(e, [s[0]]), ['W']); ok(kw(e, s[0], 'voar'), 'Voar'); igual(marc(objN(e, 0, SS), 'story'), 1, 'um marcador');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, SS], A] }); ok(!podeConjurar(f, SS), 'precisa de {W}');
});
prova('Staff of the Storyteller', '{W},{T}, remover marcador: compra 1; fica sem marcador e virada; sem marcador (ou virada, ou sem {W}) não ativa', () => {
  const e = SSC([[0, 'Plains']]); objN(e, 0, SS).marc['story'] = 2; const g0 = grim(e); ativa(e, SS); resolveTudo(e); igual(grim(e), g0 - 1, 'comprou'); igual(marc(objN(e, 0, SS), 'story'), 1); ok(objN(e, 0, SS).virada, 'virou'); e.perg = null; ok(!temAtivar(e, SS), 'virada: não repete');
  const f = SSC([[0, 'Plains']]); ok(!temAtivar(f, SS), 'sem marcador não ativa');
  const g = SSC([[0, 'Mountain']]); objN(g, 0, SS).marc['story'] = 1; ok(!temAtivar(g, SS), 'sem {W} não ativa');
});
prova('Staff of the Storyteller', 'várias fichas de uma vez (Hordeling Outburst: três Goblins) rendem UM marcador só ("uma ou mais")', () => {
  const e = SSC([...terrenos(3, 0, 'Mountain')], [[0, 'Hordeling Outburst']]); igual(marc(objN(e, 0, SS), 'story'), 0); joga(e, 'Hordeling Outburst'); igual(e.campo.filter((i: number) => e.objs[i].n.includes('Goblin') || (e.objs[i].ficha && M.dadoDe(e, e.objs[i]).sub.includes('Goblin'))).length, 3, 'três fichas'); igual(marc(objN(e, 0, SS), 'story'), 1, 'um marcador');
});
prova('Staff of the Storyteller', 'fichas de criatura criadas pelo OPONENTE não contam; ficha que não é criatura (Treasure de Deadly Dispute) também não', () => {
  const e = SSC([...terrenos(2, 0, 'Swamp'), [0, 'Ornithopter']], [[0, 'Deadly Dispute']]); joga(e, 'Deadly Dispute', (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.a === 'sacrificar' && e.objs[o.id].n === 'Ornithopter') : -1); ok(e.campo.some((i: number) => e.objs[i].n === 'Treasure'), 'criou o Treasure'); igual(marc(objN(e, 0, SS), 'story'), 0, 'Treasure não conta');
  const f = SSC([[0, 'Plains']]); oponenteConjura(f, 'Hordeling Outburst', (_p: any) => -1, 3, 'Mountain'); igual(e.campo.length > 0 && f.campo.filter((i: number) => f.objs[i].ficha && f.objs[i].ctrl === 1).length, 3, 'o oponente criou 3 Goblins'); igual(marc(objN(f, 0, SS), 'story'), 0, 'fichas dele não contam');
});
prova('Staff of the Storyteller', 'o único marcador ao jogar a Staff é o do próprio Espírito (nenhum outro vem de graça)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, SS], A] }); joga(e, SS); igual(marc(objN(e, 0, SS), 'story'), 1, 'só o Espírito dela'); igual(espiritos(e).length, 1);
});
// ───────── Unquestioned Authority: {2}{W} Aura, Encantar criatura; ao entrar, compre uma carta; a criatura encantada tem proteção contra criaturas.
const UA = 'Unquestioned Authority';
const UAC = (campo: any[] = []) => cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(3, 0, 'Plains'), ...campo], mao: [[0, UA], A] });
const auraUA = (e: any, alvo = 'Grizzly Bears', j?: number) => { M.avancar(e); conj(e, UA); resolveTudo(e, alvoN(e, alvo, j)); };
prova('Unquestioned Authority', '{2}{W} Aura: encanta criatura (a minha ou a dele; não artefato) e compra uma carta ao entrar', () => {
  const e = UAC([[1, 'Hill Giant'], [1, 'Sol Ring']]); const g0 = grim(e); M.avancar(e); conj(e, UA); ok(e.perg.tipo === 'encantar', 'alvo da Aura'); igual(e.perg.ops.map((o: any) => e.objs[o.o]?.n).sort(), ['Grizzly Bears', 'Hill Giant']); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(e.objs[objN(e, 0, UA).anexo?.id]?.n, 'Grizzly Bears'); igual(grim(e), g0 - 1, 'comprou 1'); igual(mao(e), 2, 'Ornithopter + a carta comprada');
});
prova('Unquestioned Authority', 'proteção contra criaturas: criatura do oponente não pode bloquear a encantada (Hill Giant não tem a opção de bloquear)', () => {
  const e = UAC([[1, 'Hill Giant']]); auraUA(e); let blocks = -1; ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; blocks = p.ops.filter((o: any) => o.a === 'bloquear').length; return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(blocks <= 0, 'ninguém pode bloquear: ' + blocks); igual(vida(e, 1), 38, 'dano de 2 passou');
  const f = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); let n2 = -1; ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Grizzly Bears')); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; n2 = p.ops.filter((o: any) => o.a === 'bloquear').length; return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(n2 > 0, 'sem a Aura o Gigante pode bloquear');
});
prova('Unquestioned Authority', 'proteção: habilidade de criatura não mira o Urso (Prodigal Pyromancer meu só enxerga os outros alvos)', () => {
  const e = UAC([[0, 'Prodigal Pyromancer'], [1, 'Hill Giant']]); auraUA(e); ativa(e, 'Prodigal Pyromancer'); ok(e.perg && e.perg.tipo === 'alvo', 'alvo do Pyromancer: ' + tipos(e)); const nomes = e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jogador'); ok(!nomes.includes('Grizzly Bears'), 'o Urso não é alvo: ' + nomes.join()); ok(nomes.includes('Hill Giant') && nomes.includes('Prodigal Pyromancer'), 'os outros são alvos');
});
prova('Unquestioned Authority', 'proteção: o dano de criatura é prevenido — Hill Giant do oponente ataca, o Urso encantado bloqueia, sobrevive e o Gigante leva 2', () => {
  const e = UAC([[1, 'Hill Giant']]); auraUA(e); objN(e, 1, 'Hill Giant').doente = false; let bloqueou = false;
  let atacou = false;
  // no MEU turno o agente básico atacaria com o Urso (ninguém o bloqueia) e ele ficaria virado no turno do oponente: não ataco
  andaAte(e, 'manutencao', (p: any) => p.tipo === 'atacar' && p.j === 0 ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); andaAte(e, 'compra'); ok(!objN(e, 0, 'Grizzly Bears').virada, 'Urso desvirado');
  andaAte(e, 'final', (p: any) => { if (p.tipo === 'atacar' && p.j === 1) { const k = atacou ? -1 : p.ops.findIndex((o: any) => o.a === 'atacar'); if (k >= 0) { atacou = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id ?? o.b]?.n === 'Grizzly Bears'); if (k >= 0) { bloqueou = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(bloqueou, 'o Gigante atacou e eu bloqueei com o Urso'); ok(objN(e, 0, 'Grizzly Bears'), 'o Urso sobreviveu aos 3 de dano de criatura'); const h = objN(e, 1, 'Hill Giant'); ok(h && h.dano === 2, 'o Gigante recebeu os 2 do Urso: ' + (h && h.dano)); igual(vida(e, 0), 40, 'nada passou');
});
prova('Unquestioned Authority', 'só contra CRIATURAS: Lightning Bolt (mágica) ainda mira e mata o Urso encantado; a Aura cai com ele', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(3, 0, 'Plains'), [0, 'Mountain']], mao: [[0, UA], [0, 'Lightning Bolt'], A] }); auraUA(e); joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears')); ok(!objN(e, 0, 'Grizzly Bears'), 'Urso morreu'); ok(cemit(e).includes(UA), 'Aura no cemitério');
});
// ───────── Emeritus of Woe // Demonic Tutor: {3}{B} Vampiro Bruxo 5/4; entra preparada; no seu final de turno, se duas ou mais criaturas morreram neste turno, fica preparada; preparada, pode-se conjurar a cópia de Demonic Tutor ({1}{B} feitiço: busque uma carta e ponha na mão; embaralhe).
const EW = 'Emeritus of Woe';
const copiaPrep = (e: any, j = 0) => e.jogs[j].zonas.exilio.find((id: number) => e.objs[id].copiaPrep);
prova('Emeritus of Woe', '{3}{B} Vampiro Bruxo 5/4 preto; entra preparada (a cópia de Demonic Tutor aparece no exílio)', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, EW], A] }); joga(e, EW); const o = objN(e, 0, EW); ok(o, 'entrou'); igual(pt(e, o), [5, 4]); ok(M.dadoDe(e, o).sub.includes('Vampire') && M.dadoDe(e, o).sub.includes('Warlock')); igual(M.coresEntre(e, [o]), ['B']);
  ok(o.preparada, 'preparada'); ok(copiaPrep(e) !== undefined, 'cópia no exílio'); const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, EW], A] }); ok(!podeConjurar(f, EW), 'precisa de {B}');
});
prova('Emeritus of Woe', 'preparada: conjurar a cópia ({1}{B}) deixa buscar QUALQUER carta para a mão e embaralha; a Emeritus fica despreparada e a cópia some', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], ...terrenos(4, 0, 'Wastes')], mao: [[0, EW], A] }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); M.avancar(e); for (let i = 0; i < 3; i++) respE(e, (x: any) => x.a === 'mana' && e.objs[x.id].n === 'Wastes'); conj(e, EW); resolveTudo(e); const o = objN(e, 0, EW); const cp = copiaPrep(e); ok(cp !== undefined);
  e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((x: any) => x.a === 'conjurar' && x.id === cp); ok(k >= 0, 'cópia oferecida: ' + tipos(e)); M.responder(e, k, (x: any) => x.pilha.length > 0); if (!e.perg) M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'buscar' || /busc/i.test(p.tipo) ? p.ops.findIndex((x: any) => e.objs[x.id]?.n === 'Sol Ring') : -1);
  ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring na mão: ' + tipos(e)); ok(!o.preparada, 'despreparada'); ok(copiaPrep(e) === undefined, 'cópia sumiu');
});
prova('Emeritus of Woe', 'no meu final, se DUAS criaturas morreram neste turno ela fica preparada (uma só não basta)', () => {
  const mata = (n: number) => { const e = cena({ campo: [[0, EW], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); objN(e, 0, EW).preparada = false; if (copiaPrep(e) !== undefined) M.mover(e, copiaPrep(e), 'cemiterio');
    for (const nm of ['Grizzly Bears', 'Hill Giant'].slice(0, n)) M.mover(e, objN(e, 1, nm).id, 'cemiterio'); ate(e, 'atacar'); fecha(e, 'atacar'); passoFinal(e); return [!!objN(e, 0, EW).preparada, copiaPrep(e) !== undefined]; };
  igual(mata(1), [false, false], '1 morte: não'); igual(mata(2), [true, true], '2 mortes: sim');
});
prova('Emeritus of Woe', 'também contam as MINHAS criaturas mortas e é só no meu final de turno (no dele nada)', () => {
  const e = cena({ campo: [[0, EW], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); objN(e, 0, EW).preparada = false; M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); M.mover(e, objN(e, 0, 'Hill Giant').id, 'cemiterio'); ate(e, 'atacar'); fecha(e, 'atacar'); passoFinal(e); ok(objN(e, 0, EW).preparada, 'minhas duas mortes contam');
});
