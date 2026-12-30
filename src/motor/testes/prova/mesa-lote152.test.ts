// src/motor/testes/prova/mesa-lote152.test.ts — T69 lote 152: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Boros Cluestone a Foot Chopper).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const passarAteFim = (e: any) => { andaAte(e, 'final'); andaAte(e, 'manutencao'); for (let g = 0; g < 6 && e.perg && e.perg.j === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1, 'turno dele'); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', BO = 'Lightning Bolt', DV = 'Divination';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
// um feitiço de uma mana sem alvo-obrigatório de cada cor (alvo: Grizzly Bears nos dois lados) e o básico da cor
const FEIT: any = { W: 'Swords to Plowshares', U: 'Brainstorm', B: 'Dark Ritual', R: BO, G: 'Giant Growth' };
const BAS: any = { W: PL, U: IS, B: SW, R: MT, G: FO };
const URSOS: any = [[0, GB], [1, GB]];

// ───────── Pedras de cor ({3}: T: mana de cores; {cores}, T, sacrifique: compre uma carta) — Cluestones, Mardu Banner, Raugrin Crystal
/** só a pedra `n` em campo: paga um feitiço de cada cor de `cores` e de nenhuma das outras */
const pagaCores = (n: string, cores: string) => {
  for (const c of 'WUBRG') {
    const e = cena({ campo: [[0, n], ...URSOS], mao: [[0, FEIT[c]], A] });
    igual(podeConjurar(e, FEIT[c]), cores.includes(c), `${n}: ${FEIT[c]} (${c}) ${cores.includes(c) ? 'deve' : 'não deve'} pagar`);
  }
};
/** conjura por {3}: com 3 Wastes sim, com 2 não; incolor, artefato */
const custa3 = (n: string) => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, n], A] }), n), '2 manas não bastam');
  const e = cena({ campo: T(3, WA), mao: [[0, n], A] }); ok(podeConjurar(e, n)); joga(e, n); const o = objN(e, 0, n);
  ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor'); igual(M.dadoDe(e, o).vm, 3);
};
/** {cores}, T, sacrifique: compre uma carta (com a pedra + os básicos das cores) */
const compra = (n: string, cores: string) => {
  const e = cena({ campo: [[0, n], ...[...cores].map(c => [0, BAS[c]])], mao: [A] }); const m0 = mao(e), g0 = grim(e);
  e.perg = null; M.avancar(e); ativa(e, n); resolveTudo(e);
  ok(cemit(e).includes(n), 'sacrificada'); ok(!noCampo(e, 0).includes(n)); igual(mao(e), m0 + 1, 'comprou uma'); igual(grim(e), g0 - 1);
  for (const c of cores) ok(objN(e, 0, BAS[c]).virada, 'o básico ' + BAS[c] + ' foi virado para pagar');
};
/** faltando uma das cores (ou só a própria mana da pedra, que se vira no custo) a compra não é oferecida; pedra virada também não */
const semCompra = (n: string, cores: string) => {
  for (const c of cores) ok(!ofertaAtiv(cena({ campo: [[0, n], ...[...cores].filter(x => x !== c).map(x => [0, BAS[x]]), [0, WA]], mao: [A] }), n), `sem ${c}: não paga`);
  ok(!ofertaAtiv(cena({ campo: [[0, n]], mao: [A] }), n), 'só a pedra: a própria mana não paga (ela vira no custo)');
  ok(!ofertaAtiv(cena({ campo: [[0, n, { virada: true }], ...[...cores].map(c => [0, BAS[c]])], mao: [A] }), n), 'virada: não ativa');
};
const compraNaoRepete = (n: string, cores: string) => { // a pedra some: uma só compra
  const e = cena({ campo: [[0, n], ...[...cores].map(c => [0, BAS[c]])], mao: [A] }); const m0 = mao(e); e.perg = null; M.avancar(e); ativa(e, n); resolveTudo(e);
  ok(!ofertaAtiv(e, n), 'não há segunda'); igual(mao(e), m0 + 1);
};

prova('Boros Cluestone', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Boros Cluestone'));
prova('Boros Cluestone', '{T}: adiciona {R} ou {W} (paga Lightning Bolt e Swords to Plowshares; não paga {U}, {B} nem {G})', () => pagaCores('Boros Cluestone', 'RW'));
prova('Boros Cluestone', '{R}{W}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os dois terrenos viram)', () => compra('Boros Cluestone', 'RW'));
prova('Boros Cluestone', 'a compra exige {R} E {W} além da pedra; só a pedra, só uma cor ou pedra virada não ativam', () => { semCompra('Boros Cluestone', 'RW'); compraNaoRepete('Boros Cluestone', 'RW'); });

prova('Mardu Banner', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Mardu Banner'));
prova('Mardu Banner', '{T}: adiciona {R}, {W} ou {B} (paga Bolt, Swords e Dark Ritual; não paga {U} nem {G})', () => pagaCores('Mardu Banner', 'RWB'));
prova('Mardu Banner', '{R}{W}{B}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os três terrenos viram)', () => compra('Mardu Banner', 'RWB'));
prova('Mardu Banner', 'a compra exige as TRÊS cores além da pedra; faltando uma, só a pedra ou virada não ativam', () => { semCompra('Mardu Banner', 'RWB'); compraNaoRepete('Mardu Banner', 'RWB'); });

prova('Rakdos Cluestone', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Rakdos Cluestone'));
prova('Rakdos Cluestone', '{T}: adiciona {B} ou {R} (paga Dark Ritual e Lightning Bolt; não paga {W}, {U} nem {G})', () => pagaCores('Rakdos Cluestone', 'BR'));
prova('Rakdos Cluestone', '{B}{R}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os dois terrenos viram)', () => compra('Rakdos Cluestone', 'BR'));
prova('Rakdos Cluestone', 'a compra exige {B} E {R} além da pedra; só a pedra, só uma cor ou pedra virada não ativam', () => { semCompra('Rakdos Cluestone', 'BR'); compraNaoRepete('Rakdos Cluestone', 'BR'); });

prova('Izzet Cluestone', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Izzet Cluestone'));
prova('Izzet Cluestone', '{T}: adiciona {U} ou {R} (paga Brainstorm e Lightning Bolt; não paga {W}, {B} nem {G})', () => pagaCores('Izzet Cluestone', 'UR'));
prova('Izzet Cluestone', '{U}{R}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os dois terrenos viram)', () => compra('Izzet Cluestone', 'UR'));
prova('Izzet Cluestone', 'a compra exige {U} E {R} além da pedra; só a pedra, só uma cor ou pedra virada não ativam', () => { semCompra('Izzet Cluestone', 'UR'); compraNaoRepete('Izzet Cluestone', 'UR'); });

prova('Dimir Cluestone', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Dimir Cluestone'));
prova('Dimir Cluestone', '{T}: adiciona {U} ou {B} (paga Brainstorm e Dark Ritual; não paga {W}, {R} nem {G})', () => pagaCores('Dimir Cluestone', 'UB'));
prova('Dimir Cluestone', '{U}{B}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os dois terrenos viram)', () => compra('Dimir Cluestone', 'UB'));
prova('Dimir Cluestone', 'a compra exige {U} E {B} além da pedra; só a pedra, só uma cor ou pedra virada não ativam', () => { semCompra('Dimir Cluestone', 'UB'); compraNaoRepete('Dimir Cluestone', 'UB'); });

prova('Azorius Cluestone', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Azorius Cluestone'));
prova('Azorius Cluestone', '{T}: adiciona {W} ou {U} (paga Swords e Brainstorm; não paga {B}, {R} nem {G})', () => pagaCores('Azorius Cluestone', 'WU'));
prova('Azorius Cluestone', '{W}{U}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os dois terrenos viram)', () => compra('Azorius Cluestone', 'WU'));
prova('Azorius Cluestone', 'a compra exige {W} E {U} além da pedra; só a pedra, só uma cor ou pedra virada não ativam', () => { semCompra('Azorius Cluestone', 'WU'); compraNaoRepete('Azorius Cluestone', 'WU'); });

prova('Orzhov Cluestone', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Orzhov Cluestone'));
prova('Orzhov Cluestone', '{T}: adiciona {W} ou {B} (paga Swords e Dark Ritual; não paga {U}, {R} nem {G})', () => pagaCores('Orzhov Cluestone', 'WB'));
prova('Orzhov Cluestone', '{W}{B}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os dois terrenos viram)', () => compra('Orzhov Cluestone', 'WB'));
prova('Orzhov Cluestone', 'a compra exige {W} E {B} além da pedra; só a pedra, só uma cor ou pedra virada não ativam', () => { semCompra('Orzhov Cluestone', 'WB'); compraNaoRepete('Orzhov Cluestone', 'WB'); });

prova('Raugrin Crystal', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3('Raugrin Crystal'));
prova('Raugrin Crystal', '{T}: adiciona {U}, {R} ou {W} (paga Brainstorm, Bolt e Swords; não paga {B} nem {G})', () => pagaCores('Raugrin Crystal', 'URW'));
prova('Raugrin Crystal', 'ciclagem {2}: da mão, pago 2 e descarto: compro uma carta; sem 2 manas não é oferecida', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, 'Raugrin Crystal'], A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e); ativa(e, 'Raugrin Crystal'); resolveTudo(e);
  ok(cemit(e).includes('Raugrin Crystal'), 'descartada'); igual(mao(e), m0, '−1 descartada, +1 comprada'); igual(grim(e), g0 - 1);
  const f = cena({ campo: T(1, WA), mao: [[0, 'Raugrin Crystal'], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Raugrin Crystal'), '1 mana só: sem ciclagem');
});
prova('Raugrin Crystal', 'em campo não cicla (a ciclagem é só da mão) e não tem outra habilidade além da mana', () => {
  const e = cena({ campo: [[0, 'Raugrin Crystal'], ...T(3, WA)], mao: [A] }); ok(!ofertaAtiv(e, 'Raugrin Crystal'), 'nenhuma ativação não-mana em campo');
});

// ───────── Equipamentos: Warrior's Sword, Bonesplitter, Tangleweave Armor, Glowcap Lantern, Foot Chopper
const equipa = (e: any, eq: string, alvo: string, j = 0) => { e.perg = null; M.avancar(e); ativa(e, eq, 0); resolveTudo(e, alvoN(e, alvo, j)); };
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub || [];
/** os nomes oferecidos como alvo ao ativar `eq` (equipar) */
const alvosDe = (e: any, eq: string) => { const l: string[] = []; e.perg = null; M.avancar(e); ativa(e, eq, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + '/' + e.objs[q.o].ctrl : 'j' + q.jog)); } return -1; }); return l; };
/** vez do oponente: eu tenho a prioridade no turno dele (para o "só como feitiço") */
const vezDele = (e: any) => { e.por(1, 'Ornithopter', { zona: 'mao' }); e.por(0, BO, { zona: 'mao' }); e.por(0, MT); e.turno.ativo = 1; e.perg = null; M.avancar(e); for (let g = 0; g < 4 && e.perg && e.perg.j === 1 && e.turno.ativo === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1 && e.perg && e.perg.j === 0, 'tenho a prioridade na vez dele'); };
const temAtiv = (e: any, n: string) => e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
const pronta = (e: any, n: string) => { objN(e, 0, n).doente = false; };
/** a criatura `n` ataca o oponente (sem bloqueio) e anda até a principal2 */
const atacaE = (e: any, n: string, f?: (p: any) => number) => { pronta(e, n); ataca(e, [n], f); };

const SW_ = "Warrior's Sword";
prova("Warrior's Sword", '{3}{R} artefato Equipamento: precisa de {R} (4 Wastes não conjuram; Mountain + 3 Wastes sim)', () => {
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, SW_], A] }), SW_), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, SW_], A] }), SW_), 'só 3 manas');
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, SW_], A] }); ok(podeConjurar(e, SW_)); joga(e, SW_); const o = objN(e, 0, SW_); ok(tem(e, o, 'Artifact') && subs(e, o).includes('Equipment') && !tem(e, o, 'Creature')); igual(M.dadoDe(e, o).vm, 4);
});
prova("Warrior's Sword", 'Job select: ao entrar cria uma ficha Herói 1/1 incolor e a anexa (equipada: 4/3, Herói e Guerreiro)', () => {
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, SW_], A] }); joga(e, SW_); const f = fichas(e); igual(f.length, 1, 'uma ficha'); const h = f[0];
  ok(subs(e, h).includes('Hero'), 'Herói'); ok(tem(e, h, 'Creature')); igual(cor(e, h), '', 'incolor'); igual(pt(e, h), [4, 3], '1/1 +3/+2'); ok(subs(e, h).includes('Warrior'), 'também Guerreiro');
  igual(e.campo.filter((id: number) => e.objs[id].n === SW_).length, 1, 'uma só Espada');
});
prova("Warrior's Sword", 'equipada: +3/+2 e Guerreiro "além dos outros tipos" (o Urso continua Urso); equipar {5} só com 5 manas', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, SW_], [0, GB], ...T(4, WA)], mao: [A] }), SW_), '4 manas não equipam');
  const e = cena({ campo: [[0, SW_], [0, GB], ...T(5, WA)], mao: [A] }); equipa(e, SW_, GB); const o = objN(e, 0, GB); igual(pt(e, o), [5, 4]); ok(subs(e, o).includes('Warrior') && subs(e, o).includes('Bear'), 'Guerreiro e Urso: ' + subs(e, o));
  igual(e.campo.filter((id: number) => e.objs[id].ctrl === 0 && e.objs[id].virada).length, 5, 'as cinco manas pagas');
});
prova("Warrior's Sword", 'mudar o equipamento: o Herói volta a 1/1 e deixa de ser Guerreiro; o Urso ganha o bônus', () => {
  const e = cena({ campo: [[0, MT], ...T(3, WA), [0, GB], ...T(5, 'Forest')], mao: [[0, SW_], A] }); joga(e, SW_); const h = fichas(e)[0]; equipa(e, SW_, GB);
  igual(pt(e, h), [1, 1], 'Herói sem a Espada'); ok(!subs(e, h).includes('Warrior'), 'não é mais Guerreiro'); igual(pt(e, objN(e, 0, GB)), [5, 4]);
});
prova("Warrior's Sword", 'equipar só como feitiço e só em criatura MINHA: no turno do oponente não é oferecido; a criatura dele não é alvo', () => {
  const e = cena({ campo: [[0, SW_], [0, GB], ...T(5, WA)], mao: [A] }); vezDele(e); ok(!temAtiv(e, SW_), 'não no turno dele');
  const f = cena({ campo: [[0, SW_], [0, GB], [0, SA], [1, HG], ...T(5, WA)], mao: [A] }); const l = alvosDe(f, SW_); ok(l.includes(GB + '/0'), 'meu Urso'); ok(!l.includes(HG + '/1'), 'o Gigante dele não: ' + l);
});
prova("Warrior's Sword", 'o Herói equipado morre (Bolt): a Espada fica em campo sem anexo; ataque com +3 de dano e sem ela volta ao normal', () => {
  const e = cena({ campo: [[0, SW_], [0, GB], ...T(5, WA)], mao: [A] }); equipa(e, SW_, GB); atacaE(e, GB); igual(vida(e, 1), 35, '5 de dano');
  const f = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, SW_], A] }); joga(f, SW_); const h = fichas(f)[0]; M.mover(f, h.id, 'cemiterio'); f.perg = null; M.avancar(f); ok(noCampo(f, 0).includes(SW_), 'a Espada permanece'); igual(fichas(f).length, 0);
});

const BS = 'Bonesplitter';
prova('Bonesplitter', '{1} artefato Equipamento (incolor); equipar {1}: o Urso fica 4/2 (+2/+0)', () => {
  const e = cena({ campo: [[0, WA]], mao: [[0, BS], A] }); ok(podeConjurar(e, BS)); ok(!podeConjurar(cena({ mao: [[0, BS], A] }), BS), 'sem mana'); joga(e, BS); const o = objN(e, 0, BS); ok(tem(e, o, 'Artifact') && subs(e, o).includes('Equipment')); igual(cor(e, o), ''); igual(M.dadoDe(e, o).vm, 1);
  const f = cena({ campo: [[0, BS], [0, GB], [0, WA]], mao: [A] }); equipa(f, BS, GB); igual(pt(f, objN(f, 0, GB)), [4, 2], '+2/+0'); ok(objN(f, 0, BS).virada === false);
});
prova('Bonesplitter', 'equipar custa {1}: sem mana não é oferecido; a criatura sem a Bonesplitter fica 2/2', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, BS], [0, GB]], mao: [A] }), BS), 'sem mana'); const e = cena({ campo: [[0, BS], [0, GB], [0, HG], [0, WA]], mao: [A] }); equipa(e, BS, GB); igual(pt(e, objN(e, 0, HG)), [3, 3], 'o outro intacto');
  const f = cena({ campo: [[0, BS], [0, GB], [0, WA], [0, WA]], mao: [A] }); equipa(f, BS, GB); igual(pt(f, objN(f, 0, GB)), [4, 2]);
});
prova('Bonesplitter', 'mover para outra criatura: a primeira perde o +2/+0 e a segunda ganha; só criatura minha e só como feitiço', () => {
  const e = cena({ campo: [[0, BS], [0, GB], [0, HG], [0, WA], [0, WA]], mao: [A] }); equipa(e, BS, GB); equipa(e, BS, HG); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 0, HG)), [5, 3]);
  const f = cena({ campo: [[0, BS], [0, GB], [0, SA], [1, HG], [0, WA]], mao: [A] }); const l = alvosDe(f, BS); ok(l.includes(GB + '/0') && !l.includes(HG + '/1'), 'só a minha: ' + l);
  const g = cena({ campo: [[0, BS], [0, GB], [0, WA]], mao: [A] }); vezDele(g); ok(!temAtiv(g, BS), 'não no turno dele');
});
prova('Bonesplitter', 'em combate: Urso 4/2 equipado causa 4 de dano ao jogador; a criatura morta deixa a Bonesplitter em campo', () => {
  const e = cena({ campo: [[0, BS], [0, GB], [0, WA]], mao: [A] }); equipa(e, BS, GB); atacaE(e, GB); igual(vida(e, 1), 36);
  const f = cena({ campo: [[0, BS], [0, GB], [0, WA]], mao: [A] }); equipa(f, BS, GB); M.mover(f, objN(f, 0, GB).id, 'cemiterio'); f.perg = null; M.avancar(f); ok(noCampo(f, 0).includes(BS), 'o equipamento fica');
});

const TW = 'Tangleweave Armor';
prova('Tangleweave Armor', '{2}{G}{G} artefato Equipamento: precisa de {G}{G} (Forest + 3 Wastes não bastam)', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, TW], A] }), TW), 'só um {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, WA]], mao: [[0, TW], A] }), TW), '3 manas');
  const e = cena({ campo: [[0, FO], [0, FO], ...T(2, WA)], mao: [[0, TW], A] }); ok(podeConjurar(e, TW)); joga(e, TW); const o = objN(e, 0, TW); ok(tem(e, o, 'Artifact') && subs(e, o).includes('Equipment')); igual(M.dadoDe(e, o).vm, 4);
});
prova('Tangleweave Armor', 'arma viva: entra com um Germe Phyrexiano 0/0 preto anexado; sem comandante X = 0 e o Germe morre', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(2, WA)], mao: [[0, TW], A] }); joga(e, TW); igual(fichas(e).length, 0, 'sem comandante o Germe 0/0 morre'); ok(noCampo(e, 0).includes(TW), 'o equipamento fica');
});
prova('Tangleweave Armor', 'com comandante de valor de mana 4 (na zona de comando): X = 4, o Germe é um 4/4 preto Phyrexian Germ', () => {
  const e = cena({ cmd: [HG], campo: [[0, FO], [0, FO], ...T(2, WA)], mao: [[0, TW], A] }); joga(e, TW); const f = fichas(e); igual(f.length, 1, 'um Germe vivo'); const g = f[0];
  ok(subs(e, g).includes('Phyrexian') && subs(e, g).includes('Germ'), 'Phyrexian Germ'); ok(cor(e, g).includes('B'), 'preto'); igual(pt(e, g), [4, 4], '0/0 + X (4)');
});
prova('Tangleweave Armor', 'o MAIOR valor de mana entre meus comandantes: comandante Grizzly Bears (2) na zona de comando e Hill Giant (4) comandante em campo → X = 4', () => {
  const e = cena({ cmd: [GB], campo: [[0, TW], [0, HG, { obj: { cmd: true } }], [0, SA], ...T(4, WA)], mao: [A] }); equipa(e, TW, SA); igual(pt(e, objN(e, 0, SA)), [8, 8], '4/4 + 4 (o maior, não a soma 6 nem o menor 2)');
  const f = cena({ cmd: [HG], campo: [[0, TW], [0, GB, { obj: { cmd: true } }], [0, SA], ...T(4, WA)], mao: [A] }); equipa(f, TW, SA); igual(pt(f, objN(f, 0, SA)), [8, 8], 'a ordem não importa');
});
prova('Tangleweave Armor', 'equipar {4}: o Urso equipado ganha +X/+X (X = valor de mana do comandante); sem 4 manas não equipa; comandante do OPONENTE não conta; sem comandante +0/+0', () => {
  ok(!ofertaAtiv(cena({ cmd: [HG], campo: [[0, TW], [0, GB], ...T(3, WA)], mao: [A] }), TW), '3 manas não equipam');
  const e = cena({ cmd: [HG], campo: [[0, TW], [0, GB], ...T(4, WA)], mao: [A] }); equipa(e, TW, GB); igual(pt(e, objN(e, 0, GB)), [6, 6], '2/2 + 4');
  const f = cena({ cmd: [null, HG], campo: [[0, TW], [0, GB], ...T(4, WA)], mao: [A] }); equipa(f, TW, GB); igual(pt(f, objN(f, 0, GB)), [2, 2], 'o comandante dele não conta');
  const g = cena({ campo: [[0, TW], [0, GB], ...T(4, WA)], mao: [A] }); equipa(g, TW, GB); igual(pt(g, objN(g, 0, GB)), [2, 2], 'sem comandante: +0/+0');
  const h = cena({ cmd: [HG], campo: [[0, TW], [0, GB], ...T(4, WA)], mao: [A] }); vezDele(h); ok(!temAtiv(h, TW), 'equipar só como feitiço');
});

const GL = 'Glowcap Lantern';
prova('Glowcap Lantern', '{G} artefato Equipamento; equipar {2}', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, GL], A] }), GL)); ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, GL], A] }), GL), 'precisa de {G}');
  const e = cena({ campo: [[0, FO]], mao: [[0, GL], A] }); joga(e, GL); const o = objN(e, 0, GL); ok(tem(e, o, 'Artifact') && subs(e, o).includes('Equipment')); igual(M.dadoDe(e, o).vm, 1);
  ok(!ofertaAtiv(cena({ campo: [[0, GL], [0, GB], [0, WA]], mao: [A] }), GL), 'equipar custa {2}'); ok(ofertaAtiv(cena({ campo: [[0, GL], [0, GB], ...T(2, WA)], mao: [A] }), GL));
});
prova('Glowcap Lantern', 'a criatura equipada me deixa olhar o topo do grimório a qualquer momento (sem equipada, não)', () => {
  const e = cena({ campo: [[0, GL], [0, GB], ...T(2, WA)], mao: [A] }); ok(!M.olhaTopo(e, 0), 'sem equipar não olho'); equipa(e, GL, GB); ok(M.olhaTopo(e, 0), 'equipada: olho'); ok(!M.olhaTopo(e, 1), 'o oponente não');
});
prova('Glowcap Lantern', 'a equipada explora ao atacar: topo é TERRENO → vai à mão, sem marcador', () => {
  const e = cena({ campo: [[0, GL], [0, GB], ...T(2, WA)], mao: [A] }); equipa(e, GL, GB); e.por(0, FO, { zona: 'grimorio' }); const m0 = mao(e), g0 = grim(e); atacaE(e, GB);
  ok(naMaoN(e).includes(FO), 'o terreno veio à mão'); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1); igual(mais1(objN(e, 0, GB)), 0, 'sem marcador'); igual(vida(e, 1), 38);
});
prova('Glowcap Lantern', 'topo NÃO é terreno: +1/+1 na criatura; escolho o cemitério (a carta vai pra lá) ou deixo no topo', () => {
  const e = cena({ campo: [[0, GL], [0, GB], ...T(2, WA)], mao: [A] }); equipa(e, GL, GB); e.por(0, HG, { zona: 'grimorio' }); const g0 = grim(e); atacaE(e, GB, ou(sim));
  igual(mais1(objN(e, 0, GB)), 1, 'um marcador'); ok(cemit(e).includes(HG), 'cemitério'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, GL], [0, GB], ...T(2, WA)], mao: [A] }); equipa(f, GL, GB); f.por(0, HG, { zona: 'grimorio' }); const h0 = grim(f); atacaE(f, GB, ou(nao));
  igual(mais1(objN(f, 0, GB)), 1, 'um marcador'); ok(!cemit(f).includes(HG), 'não foi ao cemitério'); igual(grim(f), h0, 'continua no topo'); igual(f.objs[f.jogs[0].zonas.grimorio[f.jogs[0].zonas.grimorio.length - 1]].n, HG, 'é o topo');
});
prova('Glowcap Lantern', 'só a criatura equipada explora: outra criatura minha atacando não dispara; sem equipar nada acontece', () => {
  const e = cena({ campo: [[0, GL], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); equipa(e, GL, GB); e.por(0, HG, { zona: 'grimorio' }); const g0 = grim(e); atacaE(e, HG, ou(sim)); igual(grim(e), g0, 'nada explorou'); igual(mais1(objN(e, 0, HG)), 0);
  const f = cena({ campo: [[0, GL], [0, GB]], mao: [A] }); f.por(0, HG, { zona: 'grimorio' }); const h0 = grim(f); atacaE(f, GB, ou(sim)); igual(grim(f), h0, 'Lanterna sem equipar não explora');
});

const FC = 'Foot Chopper';
prova('Foot Chopper', '{1}{B} artefato Equipamento: ao entrar cria uma ficha Ninja 1/1 preta e a anexa (com voar)', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, FC], A] }), FC), 'sem {B}'); const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, FC], A] }); ok(podeConjurar(e, FC)); joga(e, FC);
  const o = objN(e, 0, FC); ok(tem(e, o, 'Artifact') && subs(e, o).includes('Equipment')); igual(M.dadoDe(e, o).vm, 2); const f = fichas(e); igual(f.length, 1); const n = f[0]; ok(subs(e, n).includes('Ninja')); ok(cor(e, n).includes('B')); igual(pt(e, n), [1, 1]); ok(kw(e, n, 'voar'), 'voa');
});
prova('Foot Chopper', 'equipar {2}: a criatura equipada ganha voar (o Gigante), e perde ao trocar de portador', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, FC], [0, HG], [0, WA]], mao: [A] }), FC), '1 mana não equipa'); const e = cena({ campo: [[0, FC], [0, HG], [0, GB], ...T(4, WA)], mao: [A] }); ok(!kw(e, objN(e, 0, HG), 'voar')); equipa(e, FC, HG); ok(kw(e, objN(e, 0, HG), 'voar'));
  equipa(e, FC, GB); ok(!kw(e, objN(e, 0, HG), 'voar'), 'o Gigante perdeu'); ok(kw(e, objN(e, 0, GB), 'voar'), 'o Urso ganhou'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem bônus de P/R');
  const f = cena({ campo: [[0, FC], [0, GB], [0, SA], [1, HG], ...T(2, WA)], mao: [A] }); const l = alvosDe(f, FC); ok(l.includes(GB + '/0') && !l.includes(HG + '/1'), 'só criatura minha: ' + l);
  const g = cena({ campo: [[0, FC], [0, GB], ...T(2, WA)], mao: [A] }); vezDele(g); ok(!temAtiv(g, FC), 'só como feitiço');
});
reprovada('Foot Chopper', 'dano de combate ao jogador: posso sacrificar a equipada e compro cartas iguais ao PODER (Gigante 3 → 3 cartas)',
  "sacrifica a equipada mas não compra nada: o sacrificar com em não guarda ctx.sac e 'sacrificadas' conta 0 (fx/zonas.ts)", () => {
  const e = cena({ campo: [[0, FC], [0, HG], ...T(2, WA)], mao: [A] }); equipa(e, FC, HG); const m0 = mao(e); atacaE(e, HG, ou(sim)); igual(vida(e, 1), 37, 'o dano é causado'); ok(cemit(e).includes(HG), 'sacrificado'); igual(mao(e), m0 + 3, 'três cartas'); ok(noCampo(e, 0).includes(FC), 'o Equipamento fica');
});
prova('Foot Chopper', '"pode": recuso o sacrifício e não compro nada; criatura que não bateu no jogador (bloqueada) não dispara', () => {
  const e = cena({ campo: [[0, FC], [0, HG], ...T(2, WA)], mao: [A] }); equipa(e, FC, HG); const m0 = mao(e); atacaE(e, HG, ou(nao)); ok(noCampo(e, 0).includes(HG), 'segue viva'); igual(mao(e), m0, 'nenhuma carta'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, FC], [0, GB], [1, SA], ...T(2, WA)], mao: [A] }); equipa(f, FC, GB); const n0 = mao(f); let visto = false; atacaE(f, GB, (p: any) => { if (p.tipo === 'talvez') visto = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1; });
  ok(!visto, 'sem pergunta de sacrifício'); igual(mao(f), n0); igual(vida(f, 1), 40, 'bloqueado: nada no jogador');
});
reprovada('Foot Chopper', 'a ficha Ninja 1/1 equipada: ao dar dano e sacrificar compro 1 carta (poder 1)',
  "sacrifica a equipada mas não compra nada: o sacrificar com em não guarda ctx.sac e 'sacrificadas' conta 0 (fx/zonas.ts)", () => {
  const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, FC], A] }); e.por(1, GB); joga(e, FC); const n = fichas(e)[0]; n.doente = false; const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, n); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : sim(p)); igual(vida(e, 1), 39); igual(fichas(e).length, 0, 'a ficha foi sacrificada'); igual(mao(e), m0 + 1, 'uma carta');
});
prova('Foot Chopper', 'voar de verdade: o Urso do oponente não pode bloquear a equipada, mas bloqueia a mesma criatura sem o Equipamento', () => {
  const ops = (e: any) => { let viu = false; atacaE(e, HG, (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) viu = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : nao(p); }); return viu; };
  const e = cena({ campo: [[0, FC], [0, HG], [1, GB], ...T(2, WA)], mao: [A] }); equipa(e, FC, HG); ok(!ops(e), 'sem bloqueio possível'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, HG], [1, GB]], mao: [A] }); ok(ops(f), 'sem voar o Urso bloqueia');
  const g = cena({ campo: [[0, FC], [0, HG], [1, SA], ...T(2, WA)], mao: [A] }); equipa(g, FC, HG); let anjo = false; atacaE(g, HG, (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) anjo = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : nao(p); }); ok(anjo, 'Serra Angel (voar) pode bloquear');
});

// ───────── Knockout Maneuver: {2}{G} feitiço; +1/+1 numa criatura minha, depois ela causa dano igual ao seu PODER a uma criatura do oponente
const KM = 'Knockout Maneuver';
const escolheDois = (e: any, minha: string, deles: string) => { let k = 0; return (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (k++ === 0 ? minha : deles)) : -1; };
prova('Knockout Maneuver', '{2}{G} feitiço: precisa de {G}, de uma criatura minha E de uma do oponente (sem as duas não conjura)', () => {
  const base = [[0, FO], ...T(2, WA)];
  ok(podeConjurar(cena({ campo: [...base, [0, GB], [1, HG]], mao: [[0, KM], A] }), KM)); ok(!podeConjurar(cena({ campo: [...T(3, WA), [0, GB], [1, HG]], mao: [[0, KM], A] }), KM), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA], [0, GB], [1, HG]], mao: [[0, KM], A] }), KM), 'duas manas');
  ok(!podeConjurar(cena({ campo: [...base, [1, HG]], mao: [[0, KM], A] }), KM), 'sem criatura minha'); ok(!podeConjurar(cena({ campo: [...base, [0, GB]], mao: [[0, KM], A] }), KM), 'sem criatura do oponente'); ok(!podeConjurar(cena({ campo: [...base, [0, GB], [0, HG]], mao: [[0, KM], A] }), KM), 'só criaturas minhas');
  const e = cena({ campo: [...base, [0, GB], [1, HG]], mao: [[0, KM], A] }); igual(M.dadoDe(e, e.por(0, KM, { zona: 'mao' })).tipos, ['Sorcery']);
});
prova('Knockout Maneuver', 'primeiro o marcador, depois o dano: o Urso 2/2 vira 3/3 e causa 3 (mata o Gigante 3/3, que com 2 sobreviveria)', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [1, HG]], mao: [[0, KM], A] }); M.avancar(e); conj(e, KM); resolveTudo(e, escolheDois(e, GB, HG));
  igual(mais1(objN(e, 0, GB)), 1, 'um marcador'); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(cemit(e, 1).includes(HG), 'o Gigante morreu'); ok(cemit(e).includes(KM), 'feitiço no cemitério'); igual(objN(e, 0, GB).dano, 0, 'o Urso não toma dano de volta');
});
prova('Knockout Maneuver', 'dano igual ao poder (3), não a morte garantida: Serra Angel 4/4 do oponente fica com 3 de dano marcado e vive', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [1, SA]], mao: [[0, KM], A] }); M.avancar(e); conj(e, KM); resolveTudo(e, escolheDois(e, GB, SA));
  ok(noCampo(e, 1).includes(SA), 'viva'); igual(objN(e, 1, SA).dano, 3, '3 de dano marcado'); igual(vida(e, 1), 40, 'o jogador não toma nada');
});
prova('Knockout Maneuver', 'o dano usa o poder da criatura que EU escolhi: o Gigante (3 +1 = 4) causa 4 e mata a Serra Angel 4/4; a outra criatura minha não ganha marcador', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [0, HG], [1, SA]], mao: [[0, KM], A] }); M.avancar(e); conj(e, KM); resolveTudo(e, escolheDois(e, HG, SA));
  igual(mais1(objN(e, 0, HG)), 1); igual(mais1(objN(e, 0, GB)), 0); ok(cemit(e, 1).includes(SA), 'a Serra Angel morreu (4 de dano)');
});
prova('Knockout Maneuver', 'alvos: só criatura minha no 1º e só do oponente no 2º (a minha não aparece como alvo do dano; a dele não recebe o marcador)', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [0, HG], [1, SA], [1, 'Serra Angel']], mao: [[0, KM], A] }); const L: string[][] = []; M.avancar(e); conj(e, KM);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { L.push(p.ops.map((o: any) => e.objs[o.o].n + '/' + e.objs[o.o].ctrl)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ctrl === (L.length === 1 ? 0 : 1)); } return -1; });
  igual(L.length >= 2, true, 'duas escolhas'); ok(L[0].every(x => x.endsWith('/0')), '1º: só minhas ' + L[0]); ok(L[1].every(x => x.endsWith('/1')), '2º: só dele ' + L[1]);
});
prova('Knockout Maneuver', 'só como feitiço: no turno do oponente não é conjurável', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [1, HG]], mao: [[0, KM], A] }); e.por(1, 'Ornithopter', { zona: 'mao' }); e.por(0, BO, { zona: 'mao' }); e.por(0, MT); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; g < 4 && e.perg && e.perg.j === 1 && e.turno.ativo === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1 && e.perg && e.perg.j === 0, 'tenho a prioridade na vez dele'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === KM), 'feitiço: só na minha principal');
});

// ───────── Slippery Bogle: {G/U} Beast 1/1 verde e azul, hexproof
const SBO = 'Slippery Bogle';
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade com a mágica na pilha */
const oponenteConjura = (e: any, nome: string, terra = 4, tipo = 'Mountain', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < terra; i++) e.por(1, tipo); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
prova('Slippery Bogle', '{G/U} híbrido: paga com Forest ou com Island, não com Wastes nem Mountain; Beast 1/1 verde e azul', () => {
  for (const t of [FO, IS]) ok(podeConjurar(cena({ campo: [[0, t]], mao: [[0, SBO], A] }), SBO), 'paga com ' + t);
  for (const t of [WA, MT, SW, PL]) ok(!podeConjurar(cena({ campo: [[0, t]], mao: [[0, SBO], A] }), SBO), 'não paga com ' + t);
  const e = cena({ campo: [[0, FO]], mao: [[0, SBO], A] }); joga(e, SBO); const o = objN(e, 0, SBO); ok(tem(e, o, 'Creature') && tem(e, o, 'Beast')); igual(pt(e, o), [1, 1]); ok(cor(e, o).includes('G') && cor(e, o).includes('U'), 'verde e azul: ' + cor(e, o)); igual(M.dadoDe(e, o).vm, 1);
});
prova('Slippery Bogle', 'hexproof: a criatura tem o selo e o oponente NÃO a pode escolher (Lightning Bolt dele só enxerga a mim)', () => {
  const e = cena({ campo: [[0, SBO], [0, GB]], mao: [A] }); ok(kw(e, objN(e, 0, SBO), 'antimagia'), 'hexproof'); ok(!kw(e, objN(e, 0, GB), 'antimagia'));
  const L: string[] = []; oponenteConjura(e, BO, 1, MT, (p: any) => { if (p.tipo === 'alvo') L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return 0; });
  ok(L.includes(GB) && !L.includes(SBO), 'Bolt dele escolhe o Urso mas não o Bogle: ' + L);
});
prova('Slippery Bogle', 'hexproof só vale contra OPONENTES: eu mesmo posso escolher o meu Bogle (Giant Growth +3/+3)', () => {
  const e = cena({ campo: [[0, SBO], [0, FO]], mao: [[0, 'Giant Growth'], A] }); joga(e, 'Giant Growth', alvoN(e, SBO)); igual(pt(e, objN(e, 0, SBO)), [4, 4]);
});
prova('Slippery Bogle', 'hexproof não protege de efeito sem alvo: Day of Judgment do oponente destrói o Bogle', () => {
  const e = cena({ campo: [[0, SBO]], mao: [A] }); oponenteConjura(e, 'Day of Judgment', 4, PL); resolveTudo(e); ok(cemit(e).includes(SBO), 'morreu (sem alvo)');
});

// ───────── Consign // Oblivion: Consign {1}{U} instantâneo (devolve permanente não-terreno à mão do dono); Oblivion {4}{B} feitiço, Aftermath (só do cemitério, depois exilada): oponente alvo descarta duas
const CO = 'Consign';
const consigna = (e: any, f: (p: any) => number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO && o.face !== 0); resolveTudo(e, f); };
const oblivion = (e: any) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO && o.face === 0); resolveTudo(e, alvoJ(1)); };
const temOblivion = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO && o.face === 0); };
const temConsign = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO && o.face !== 0); };
prova('Consign', 'Consign {1}{U} instantâneo: precisa de {U}; devolve o Gigante do oponente à MÃO DELE (dono)', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, CO], A] }), CO), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, CO], A] }), CO), 'uma mana'); ok(podeConjurar(cena({ campo: [[0, IS], [0, WA], [1, HG]], mao: [[0, CO], A] }), CO));
  const e = cena({ campo: [[0, IS], [0, WA], [1, HG]], mao: [[0, CO], A] }); consigna(e, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); ok(naMaoN(e, 1).includes(HG), 'na mão do oponente'); ok(cemit(e).includes(CO), 'Consign no cemitério');
});
prova('Consign', 'alvo: qualquer permanente NÃO-TERRENO (artefato meu serve; terrenos não são oferecidos)', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, 'Sol Ring'], [1, FO], [1, GB], [0, PL]], mao: [[0, CO], A] }); const L: string[] = []; consigna(e, (p: any) => { if (p.tipo === 'alvo') L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j')); return alvoN(e, 'Sol Ring', 0)(p); });
  ok(L.includes('Sol Ring') && L.includes(GB), 'não-terrenos: ' + L); ok(!L.includes(FO) && !L.includes(PL) && !L.includes(IS) && !L.includes(WA), 'terrenos fora: ' + L); ok(naMaoN(e, 0).includes('Sol Ring'), 'o Sol Ring voltou à minha mão');
});
prova('Consign', 'instantâneo: posso conjurar no turno do oponente; a ficha devolvida deixa de existir (não vai à mão)', () => {
  const e = cena({ campo: [[0, SW], [0, IS], [0, WA], [0, IS]], mao: [[0, 'Foot Chopper'], [0, CO], A] }); joga(e, 'Foot Chopper'); const f = fichas(e)[0]; ok(!!f); const m0 = mao(e); consigna(e, alvoN(e, f.n)); igual(fichas(e).length, 0, 'sem ficha'); igual(mao(e), m0 - 1, 'só saiu o Consign: a ficha não foi à mão');
  const g = cena({ campo: [[0, IS], [0, WA], [1, HG]], mao: [[0, CO], A] }); g.por(1, 'Ornithopter', { zona: 'mao' }); g.por(0, BO, { zona: 'mao' }); g.por(0, MT); g.turno.ativo = 1; g.perg = null; M.avancar(g); for (let k = 0; k < 4 && g.perg && g.perg.j === 1 && g.turno.ativo === 1; k++) respE(g, (o: any) => o.a === 'passar');
  ok(g.turno.ativo === 1 && g.perg.j === 0, 'prioridade na vez dele'); ok(g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === CO), 'Consign é instantâneo');
});
prova('Consign', 'Oblivion NÃO pode ser conjurada da mão (mesmo com {4}{B}); do cemitério a Consign (1ª metade) não é oferecida', () => {
  const e = cena({ campo: [...T(5, SW)], mao: [[0, CO], A] }); ok(!temOblivion(e), 'Oblivion da mão: não');
  const f = cena({ campo: [[0, IS], [0, IS], [1, HG]], mao: [A] }); f.por(0, CO, { zona: 'cemiterio' }); ok(!temConsign(f), 'Consign do cemitério: não');
});
prova('Consign', 'Oblivion ({4}{B}) do cemitério: o oponente descarta duas cartas; depois a carta é EXILADA (não volta ao cemitério)', () => {
  const e = cena({ campo: [...T(5, SW)], mao: [A] }); e.por(0, CO, { zona: 'cemiterio' }); e.por(1, 'Sol Ring', { zona: 'mao' }); e.por(1, SA, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); const m1 = mao(e, 1); oblivion(e);
  igual(mao(e, 1), m1 - 2, 'duas descartadas'); igual(cemit(e, 1).length, 2); ok(exilio(e).includes(CO), 'exilada'); ok(!cemit(e).includes(CO), 'fora do cemitério'); igual(mao(e, 0), 1, 'a minha mão não mexeu');
});
prova('Consign', 'Oblivion: sem {B} ou com menos de 5 manas não é oferecida; oponente com 1 carta descarta só 1; eu não descarto', () => {
  const a = cena({ campo: [...T(5, WA)], mao: [A] }); a.por(0, CO, { zona: 'cemiterio' }); ok(!temOblivion(a), 'sem {B}'); const b = cena({ campo: [...T(4, SW)], mao: [A] }); b.por(0, CO, { zona: 'cemiterio' }); ok(!temOblivion(b), '4 manas');
  const e = cena({ campo: [...T(5, SW)], mao: [A] }); e.por(0, CO, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'mao' }); const m1 = mao(e, 1); oblivion(e); igual(mao(e, 1), m1 - 1, 'só havia uma'); ok(cemit(e, 1).includes(HG));
});
prova('Consign', 'o ciclo inteiro: conjuro a Consign da mão, ela vai ao cemitério e depois a Oblivion sai de lá (valor de mana 7 na mão: {1}{U} + {4}{B})', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...T(5, SW), [1, HG]], mao: [[0, CO], A] }); igual(M.dadoDe(e, e.por(0, 'Consign', { zona: 'mao' })).vm, 7, 'soma das metades'); consigna(e, alvoN(e, HG)); ok(cemit(e).includes(CO));
  for (const id of e.campo) if (e.objs[id].ctrl === 0) e.objs[id].virada = false; e.por(1, SA, { zona: 'mao' }); e.por(1, GB, { zona: 'mao' }); const m1 = mao(e, 1); oblivion(e); igual(mao(e, 1), m1 - 2); ok(exilio(e).includes(CO));
});

// ───────── Way of the Necromancer: {1}{B} lendário; ao entrar fortalece Jace 2 (ficha Jace azul com −1 vigiar 1 e −3 comprar); sempre que criatura minha morre, +1 de lealdade em cada Planeswalker meu
const WN = 'Way of the Necromancer', JA = 'Jace, Arcane Strategist';
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const leal = (o: any) => (o.marc as any)?.loyalty || 0;
prova('Way of the Necromancer', '{1}{B} encantamento lendário; ao entrar cria a ficha planeswalker Jace com 2 de lealdade (nada de Jace antes)', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, WN], A] }), WN), 'sem {B}'); const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, WN], A] }); ok(podeConjurar(e, WN)); joga(e, WN);
  const o = objN(e, 0, WN); ok(tem(e, o, 'Enchantment') && tem(e, o, 'Legendary')); const j = e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.ficha && tem(e, x, 'Planeswalker')); igual(j.length, 1, 'uma ficha Planeswalker'); ok(subs(e, j[0]).includes('Jace')); igual(leal(j[0]), 2, 'lealdade 2');
});
reprovada('Way of the Necromancer', 'a ficha Jace é AZUL e tem as habilidades [−1]: vigiar 1 e [−3]: comprar uma carta',
  'a ficha Jace sai incolor e sem habilidades (fortalecer cria só lealdade, fx/amassar.ts); o Oracle pede planeswalker azul com −1 vigiar 1 e −3 comprar', () => {
  const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, WN], A] }); joga(e, WN); const j = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.ficha && tem(e, x, 'Planeswalker')); ok(cor(e, j).includes('U'), 'azul'); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].ficha), '−1 vigiar oferecido');
});
prova('Way of the Necromancer', 'com um Jace que NÃO é ficha em campo (Jace, Arcane Strategist) cria mesmo assim a ficha: o Jace de verdade não ganha marcadores', () => {
  const e = cena({ campo: [[0, SW], [0, WA], pw(JA, 4)], mao: [[0, WN], A] }); joga(e, WN); igual(leal(objN(e, 0, JA)), 4, 'o Jace de carta fica em 4'); const j = e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.ficha && tem(e, x, 'Planeswalker')); igual(j.length, 1); igual(leal(j[0]), 2);
});
prova('Way of the Necromancer', 'sempre que criatura MINHA morre: +1 de lealdade em cada Planeswalker meu (duas mortes = +2); criatura do oponente morrendo não conta', () => {
  const e = cena({ campo: [[0, WN], pw(JA, 4), pw('Chandra, Heart of Fire', 3), [0, GB], [0, HG], [1, SA], [0, MT]], mao: [[0, BO], [0, BO], A] }); e.por(0, 'Mountain');
  joga(e, BO, alvoN(e, GB)); igual(leal(objN(e, 0, JA)), 5, 'Jace +1'); igual(leal(objN(e, 0, 'Chandra, Heart of Fire')), 4, 'Chandra +1');
  const f = cena({ campo: [[0, WN], pw(JA, 4), [0, MT], [0, MT], [0, SA], [1, GB]], mao: [[0, BO], A] }); joga(f, BO, alvoN(f, GB, 1)); igual(leal(objN(f, 0, JA)), 4, 'a morte do Urso dele não conta');
});
prova('Way of the Necromancer', 'só planeswalkers MEUS ganham o marcador (o do oponente não); sem a Way em campo nada acontece', () => {
  const e = cena({ campo: [[0, WN], pw(JA, 4), pw('Chandra, Heart of Fire', 3, 1), [0, GB], [0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, GB)); igual(leal(objN(e, 0, JA)), 5); igual(leal(objN(e, 1, 'Chandra, Heart of Fire')), 3, 'o dele não');
  const f = cena({ campo: [pw(JA, 4), [0, GB], [0, MT]], mao: [[0, BO], A] }); joga(f, BO, alvoN(f, GB)); igual(leal(objN(f, 0, JA)), 4, 'sem a Way');
});

// ───────── Jace, Arcane Strategist: {4}{U}{U} lealdade 4; ao comprar a SEGUNDA carta no turno: +1/+1 numa criatura minha; +1: compre; −7: minhas criaturas não podem ser bloqueadas neste turno
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const semBloq = (e: any, quem: string[]) => { let viu = false; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) viu = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); return !viu; };
prova('Jace, Arcane Strategist', '{4}{U}{U} Planeswalker lendário Jace com lealdade 4: precisa de UU e 6 manas', () => {
  ok(!podeConjurar(cena({ campo: T(6, WA), mao: [[0, JA], A] }), JA), 'sem UU'); ok(!podeConjurar(cena({ campo: [[0, IS], ...T(4, WA)], mao: [[0, JA], A] }), JA), 'um U só'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], ...T(3, WA)], mao: [[0, JA], A] }), JA), '5 manas');
  const e = cena({ campo: [[0, IS], [0, IS], ...T(4, WA)], mao: [[0, JA], A] }); ok(podeConjurar(e, JA)); joga(e, JA); const o = objN(e, 0, JA); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && subs(e, o).includes('Jace')); igual(leal(o), 4); igual(M.dadoDe(e, o).vm, 6);
});
prova('Jace, Arcane Strategist', '+1: compro uma carta e a lealdade vai a 5; uma ativação por turno', () => {
  const e = cena({ campo: [pw(JA, 4)], mao: [A] }); const m0 = mao(e), g0 = grim(e); usaPW(e, JA, 0); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1); igual(leal(objN(e, 0, JA)), 5); ok(!ofertaAtiv(e, JA), 'só uma habilidade de lealdade por turno');
});
prova('Jace, Arcane Strategist', '−7 não é oferecida com lealdade 4 (nem 6); a lealdade não fica negativa', () => {
  const e = cena({ campo: [pw(JA, 4), [0, GB]], mao: [A] }); e.perg = null; M.avancar(e); const n = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === JA).length; igual(n, 1, 'só o +1'); const f = cena({ campo: [pw(JA, 6)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === JA).length, 1, 'com 6 só o +1');
});
prova('Jace, Arcane Strategist', 'ao comprar a SEGUNDA carta no turno: +1/+1 numa criatura minha (o +1 depois da compra do turno; a primeira não conta)', () => {
  const e = cena({ campo: [[0, JA], [0, GB]], mao: [A], passo: 'final' }); objN(e, 0, JA).marc = { loyalty: 4 } as any; andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno'); igual(mais1(objN(e, 0, GB)), 0, 'a compra do turno é a primeira: nada');
  e.perg = null; M.avancar(e); ativa(e, JA, 0); resolveTudo(e, alvoN(e, GB)); igual(mais1(objN(e, 0, GB)), 1, 'a segunda carta: um marcador'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova('Jace, Arcane Strategist', 'só a SEGUNDA: uma magia que compra 3 (Divination compra 2) dá um marcador só; a terceira carta não dá outro', () => {
  const e = cena({ campo: [pw(JA, 4), [0, GB], ...T(3, IS)], mao: [[0, DV], A] }); joga(e, DV, alvoN(e, GB)); igual(mais1(objN(e, 0, GB)), 1, 'compra 2: a segunda dispara'); const t = cena({ campo: [pw(JA, 4), [0, GB], ...T(2, IS)], mao: [[0, 'Brainstorm'], A] }); joga(t, 'Brainstorm', alvoN(t, GB)); igual(mais1(objN(t, 0, GB)), 1, 'compra 3: só uma vez');
});
prova('Jace, Arcane Strategist', 'só as MINHAS compras: o oponente comprar duas cartas não dá marcador; sem criatura minha o gatilho não tem alvo', () => {
  const e = cena({ campo: [pw(JA, 4), [0, GB]], mao: [A] }); e.por(1, DV, { zona: 'mao' }); for (let i = 0; i < 3; i++) e.por(1, IS); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; g < 12 && e.perg && !e.pilha.length; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DV) : -1; M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0); }
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg); resolveTudo(e); igual(mais1(objN(e, 0, GB)), 0, 'o oponente comprou duas e nada');
  const f = cena({ campo: [pw(JA, 4)], mao: [A] }); const m0 = mao(f); usaPW(f, JA, 0); igual(mao(f), m0 + 1, 'sem criatura: só compra');
});
prova('Jace, Arcane Strategist', '−7 (lealdade 7): minhas criaturas não podem ser bloqueadas neste turno; o Jace vai a 0 e morre', () => {
  const e = cena({ campo: [pw(JA, 7), [0, GB], [0, HG], [1, SA], [1, 'Hill Giant']], mao: [A] }); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false; usaPW(e, JA, 1); ok(!noCampo(e, 0).includes(JA), 'Jace morreu (7 − 7 = 0)'); ok(cemit(e).includes(JA));
  ok(semBloq(e, [GB, HG]), 'sem bloqueio possível'); igual(vida(e, 1), 35, '2 + 3 de dano mesmo com Serra Angel e Hill Giant prontos');
  const f = cena({ campo: [[0, GB], [1, SA]], mao: [A] }); objN(f, 0, GB).doente = false; ok(!semBloq(f, [GB]), 'sem o −7 o Urso é bloqueado');
});

// ───────── Tibalt, Rakish Instigator: {2}{R} lealdade 5; oponentes não ganham vida; −2: ficha Devil 1/1 vermelha ("morre: 1 de dano a qualquer alvo")
const TI = 'Tibalt, Rakish Instigator';
prova('Tibalt, Rakish Instigator', '{2}{R} Planeswalker lendário Tibalt com lealdade 5', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, TI], A] }), TI), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, TI], A] }), TI), '2 manas'); const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, TI], A] }); ok(podeConjurar(e, TI)); joga(e, TI);
  const o = objN(e, 0, TI); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && subs(e, o).includes('Tibalt')); igual(leal(o), 5); igual(M.dadoDe(e, o).vm, 3);
});
prova('Tibalt, Rakish Instigator', '−2: cria uma ficha Devil 1/1 vermelha (lealdade 5 → 3); só uma por turno', () => {
  const e = cena({ campo: [pw(TI, 5)], mao: [A] }); usaPW(e, TI, 0); const f = fichas(e); igual(f.length, 1); ok(subs(e, f[0]).includes('Devil') && tem(e, f[0], 'Creature')); igual(pt(e, f[0]), [1, 1]); ok(cor(e, f[0]).includes('R')); igual(leal(objN(e, 0, TI)), 3); ok(!ofertaAtiv(e, TI), 'só uma por turno');
});
prova('Tibalt, Rakish Instigator', '−2 só com lealdade ≥ 2: com 1 não é oferecida; com 2 sim e o Tibalt morre (0)', () => {
  ok(!ofertaAtiv(cena({ campo: [pw(TI, 1)], mao: [A] }), TI), 'lealdade 1'); const e = cena({ campo: [pw(TI, 2)], mao: [A] }); usaPW(e, TI, 0); igual(fichas(e).length, 1, 'a ficha entra'); ok(cemit(e).includes(TI), 'Tibalt vai ao cemitério');
});
prova('Tibalt, Rakish Instigator', 'a ficha Devil: quando morre, 1 de dano a qualquer alvo (ao jogador 40 → 39; ou numa criatura)', () => {
  const e = cena({ campo: [pw(TI, 5), [0, MT]], mao: [[0, BO], A] }); usaPW(e, TI, 0); const d = fichas(e)[0]; joga(e, BO, ou(alvoN(e, d.n), alvoJ(1))); igual(fichas(e).length, 0, 'o Devil morreu'); igual(vida(e, 1), 39, 'o gatilho: 1 de dano no jogador');
  const f = cena({ campo: [pw(TI, 5), [0, MT], [1, GB]], mao: [[0, BO], A] }); usaPW(f, TI, 0); const g = fichas(f)[0]; joga(f, BO, ou(alvoN(f, g.n, 0), alvoN(f, GB, 1))); igual(objN(f, 1, GB).dano, 1, '1 de dano no Urso'); igual(vida(f, 1), 40);
});
prova('Tibalt, Rakish Instigator', 'oponentes não ganham vida (Swords to Plowshares no Gigante dele: ele não ganha 3); eu ainda ganho (Swords no meu Urso: +2)', () => {
  const e = cena({ campo: [[0, TI], [0, PL], [1, HG]], mao: [[0, 'Swords to Plowshares'], A] }); joga(e, 'Swords to Plowshares', alvoN(e, HG)); ok(exilio(e, 1).includes(HG), 'exilado'); igual(vida(e, 1), 40, 'o oponente não ganha vida');
  const f = cena({ campo: [[0, TI], [0, PL], [0, GB]], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', alvoN(f, GB)); igual(vida(f, 0), 42, 'eu ganho 2');
  const g = cena({ campo: [[0, PL], [1, HG]], mao: [[0, 'Swords to Plowshares'], A] }); joga(g, 'Swords to Plowshares', alvoN(g, HG)); igual(vida(g, 1), 43, 'sem Tibalt ele ganha 3');
});

// ───────── Terrenos: Forbidding Watchtower, Sejiri Steppe, Calciform Pools
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const FW = 'Forbidding Watchtower';
prova('Forbidding Watchtower', 'terreno que entra VIRADO e vira {W} ao desvirar (sem custo de mana: Swords of Plowshares paga com ele)', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, FW], A] }); jogaTerreno(e, FW); ok(tem(e, objN(e, 0, FW), 'Land') && !tem(e, objN(e, 0, FW), 'Creature')); ok(virado(e, FW), 'entrou virado'); igual(cor(e, objN(e, 0, FW)), '', 'terreno incolor');
  const f = cena({ campo: [[0, FW, { virada: false }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'Watchtower paga {W}'); const g = cena({ campo: [[0, FW, { virada: true }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(g, 'Swords to Plowshares'), 'virado não paga');
  const h = cena({ campo: [[0, FW], [1, GB]], mao: [[0, 'Brainstorm'], A] }); ok(!podeConjurar(h, 'Brainstorm'), 'só {W}, nunca {U}');
});
prova('Forbidding Watchtower', '{1}{W}: vira uma criatura Soldier branca 1/5 até o fim do turno, e continua sendo terreno', () => {
  const e = cena({ campo: [[0, FW], [0, PL], [0, WA]], mao: [A] }); ok(!tem(e, objN(e, 0, FW), 'Creature')); virar(e, FW, 0); const o = objN(e, 0, FW); ok(tem(e, o, 'Creature'), 'criatura'); ok(tem(e, o, 'Land'), 'ainda é terreno'); ok(subs(e, o).includes('Soldier')); igual(pt(e, o), [1, 5]); ok(cor(e, o).includes('W') && !cor(e, o).includes('U'), 'branca: ' + cor(e, o));
});
prova('Forbidding Watchtower', 'animar custa {1}{W}: sozinha não basta (1 mana); sem nenhum {W} disponível também não; ela pode pagar o próprio {W} virando-se', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, FW]], mao: [A] }), FW), 'sozinha: 1 mana'); ok(!ofertaAtiv(cena({ campo: [[0, FW, { virada: true }], [0, WA], [0, WA]], mao: [A] }), FW), 'virada e sem {W}'); ok(!ofertaAtiv(cena({ campo: [[0, FW, { virada: true }], [0, PL]], mao: [A] }), FW), 'virada: só uma mana');
  ok(ofertaAtiv(cena({ campo: [[0, FW], [0, WA]], mao: [A] }), FW), 'ela paga {W} e o Wastes paga {1}'); ok(ofertaAtiv(cena({ campo: [[0, FW], [0, PL], [0, WA]], mao: [A] }), FW), 'Plains + Wastes');
});
prova('Forbidding Watchtower', 'o terreno animado ataca (1 de dano), tem resistência 5 (sobrevive a 4 de dano) e ao fim do turno volta a ser só terreno', () => {
  const e = cena({ campo: [[0, FW], [0, PL], [0, WA]], mao: [A] }); virar(e, FW, 0); ate(e, 'atacar'); atacaCom(e, objN(e, 0, FW)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 39, '1 de dano'); ok(virado(e, FW), 'atacar virou');
  const g = cena({ campo: [[0, FW], [0, PL], [0, WA], [0, MT]], mao: [[0, BO], A] }); virar(g, FW, 0); joga(g, BO, alvoN(g, FW)); ok(noCampo(g, 0).includes(FW), 'sobrevive a 3 de dano (res 5)'); igual(objN(g, 0, FW).dano, 3);
  const h = cena({ campo: [[0, FW], [0, PL], [0, WA]], mao: [A] }); virar(h, FW, 0); andaAte(h, 'manutencao'); andaAte(h, 'principal1'); andaAte(h, 'manutencao'); ok(!tem(h, objN(h, 0, FW), 'Creature'), 'depois do turno volta a ser só terreno'); ok(noCampo(h, 0).includes(FW));
});

const SS = 'Sejiri Steppe';
const cor_ = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'cor' && o.v === c) : -1;
/** os alvos que o MEU Bolt enxerga agora (sem lançá-lo de fato) */
const alvosBolt = (e: any) => { const L: string[] = []; e.perg = null; M.avancar(e); conj(e, BO); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return -1; }); return L; };
prova('Sejiri Steppe', 'terreno que entra VIRADO; {T}: adiciona {W} (só {W})', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, SS], A] }); jogaTerreno(e, SS, cor_('W')); ok(tem(e, objN(e, 0, SS), 'Land')); ok(virado(e, SS), 'entrou virado');
  ok(podeConjurar(cena({ campo: [[0, SS, { virada: false }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'paga {W}'); ok(!podeConjurar(cena({ campo: [[0, SS, { virada: false }]], mao: [[0, BO], A] }), BO), 'não paga {R}');
});
prova('Sejiri Steppe', 'ao entrar: a criatura minha alvo ganha proteção da cor ESCOLHIDA (vermelho: meu Bolt não a enxerga mais, mas os outros alvos sim)', () => {
  const e = cena({ campo: [[0, GB], [0, MT]], mao: [[0, SS], [0, BO], A] }); jogaTerreno(e, SS, cor_('R')); const L = alvosBolt(e); ok(!L.includes(GB), 'Urso protegido de vermelho: ' + L); ok(L.includes('j1') && L.includes('j0'), 'jogadores seguem alvos');
  const f = cena({ campo: [[0, GB], [0, MT]], mao: [[0, SS], [0, BO], A] }); jogaTerreno(f, SS, cor_('W')); ok(alvosBolt(f).includes(GB), 'proteção de BRANCO não impede o Bolt vermelho');
});
prova('Sejiri Steppe', 'a proteção é só da criatura alvo (outras criaturas minhas continuam alvos) e vai até o fim do turno', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, MT]], mao: [[0, SS], [0, BO], A] }); jogaTerreno(e, SS, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : cor_('R')(p)); const L = alvosBolt(e); ok(!L.includes(GB) && L.includes(HG), 'só o Urso: ' + L);
  const f = cena({ campo: [[0, GB], [0, MT]], mao: [[0, SS], [0, BO], A] }); jogaTerreno(f, SS, cor_('R')); passarAteFim(f); const Lf = alvosBolt(f); ok(Lf.includes(GB), 'no fim do turno acabou: ' + Lf + ' ' + JSON.stringify([f.turno, f.efTemp]).slice(0, 400));
});
prova('Sejiri Steppe', 'proteção de verdade: o Urso protegido de vermelho não leva dano do Bolt do oponente na vez dele e o de verde sim se escolhi outra cor', () => {
  const e = cena({ campo: [[0, GB], [0, MT]], mao: [[0, SS], A] }); jogaTerreno(e, SS, cor_('R')); const L: string[] = []; oponenteConjura(e, BO, 1, MT, (p: any) => { if (p.tipo === 'alvo') L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return 0; }); ok(!L.includes(GB), 'Bolt dele não enxerga o Urso: ' + L);
});
prova('Sejiri Steppe', 'sem criatura minha o terreno entra normalmente (virado) e sem pergunta de cor', () => {
  const e = cena({ campo: [[1, GB]], mao: [[0, SS], A] }); let perguntou = false; jogaTerreno(e, SS, (p: any) => { if (p.tipo === 'escolha') perguntou = true; return -1; }); ok(virado(e, SS)); ok(!perguntou, 'sem alvo, sem escolha de cor'); ok(noCampo(e, 0).includes(SS));
});

const CP = 'Calciform Pools';
const armazem = (o: any) => (o.marc as any)?.storage || 0;
const OT = 'Unbender Tine';
prova('Calciform Pools', '{T}: adiciona {C}: paga {1} (Bonesplitter) mas não paga {W} nem {U}', () => {
  ok(podeConjurar(cena({ campo: [[0, CP]], mao: [[0, 'Bonesplitter'], A] }), 'Bonesplitter'), 'paga {1}'); ok(!podeConjurar(cena({ campo: [[0, CP]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'não paga {W}'); ok(!podeConjurar(cena({ campo: [[0, CP]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'não paga {U}');
  const e = cena({ campo: [[0, CP]], mao: [A] }); ok(tem(e, objN(e, 0, CP), 'Land')); igual(armazem(objN(e, 0, CP)), 0); ok(!virado(e, CP), 'entra desvirado (sem restrição)');
});
prova('Calciform Pools', '{1}, {T}: ponho um marcador de armazenamento (paga {1} com outro terreno e vira o Pools)', () => {
  const e = cena({ campo: [[0, CP], [0, WA]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, CP, 0); resolveTudo(e); igual(armazem(objN(e, 0, CP)), 1); ok(virado(e, CP), 'Pools virou'); ok(virado(e, WA), 'Wastes pagou {1}');
  ok(!ofertaAtiv(cena({ campo: [[0, CP]], mao: [A] }), CP), 'sem outra mana: {1} + virar ele mesmo não dá'); ok(!ofertaAtiv(cena({ campo: [[0, CP, { virada: true }], [0, WA]], mao: [A] }), CP), 'virado: não');
});
prova('Calciform Pools', 'os marcadores se acumulam turno a turno (2 marcadores com duas ativações em turnos diferentes)', () => {
  const e = cena({ campo: [[0, CP], [0, WA]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, CP, 0); resolveTudo(e); igual(armazem(objN(e, 0, CP)), 1);
  for (const id of e.campo) e.objs[id].virada = false; e.perg = null; M.avancar(e); ativa(e, CP, 0); resolveTudo(e); igual(armazem(objN(e, 0, CP)), 2, 'segunda ativação');
});
prova('Calciform Pools', '{1}, remova X marcadores: adiciona X de {W} e/ou {U}: com 2 marcadores paga {W}{U} (Unbender Tine {2}{W}{U} com 3 Wastes extra)', () => {
  const com = (n: number, mais: number) => cena({ campo: [[0, CP, { obj: { marc: { storage: n } } }], ...T(mais, WA)], mao: [[0, OT], A] });
  ok(podeConjurar(com(2, 3), OT), '2 marcadores + 3 Wastes (1 paga a habilidade, 2 genéricos)'); ok(!podeConjurar(com(1, 4), OT), '1 marcador: só uma cor'); ok(!podeConjurar(com(0, 4), OT), 'sem marcador: só {C}'); ok(podeConjurar(com(2, 2), OT), 'o {T}: {C} das Pools entra no lugar do 3º Wastes (wraith30-15)'); ok(!podeConjurar(com(2, 1), OT), 'faltou mana para pagar o {1}');
});
prova('Calciform Pools', 'com 2 marcadores: pago {W}{W} ou {U}{U} também ("qualquer combinação"): Swords + Swords ou Brainstorm + Brainstorm; nunca {R}', () => {
  const com = (n: number, m: any[]) => cena({ campo: [[0, CP, { obj: { marc: { storage: n } } }], [0, WA], [1, GB]], mao: [...m, A] });
  ok(podeConjurar(com(1, [[0, 'Swords to Plowshares']]), 'Swords to Plowshares'), '1 marcador paga {W}'); ok(podeConjurar(com(1, [[0, 'Brainstorm']]), 'Brainstorm'), '1 marcador paga {U}'); ok(!podeConjurar(com(1, [[0, BO]]), BO), 'nunca {R}'); ok(!podeConjurar(com(1, [[0, 'Dark Ritual']]), 'Dark Ritual'), 'nunca {B}');
  ok(!podeConjurar(com(0, [[0, 'Swords to Plowshares']]), 'Swords to Plowshares'), 'sem marcador não');
});
prova('Calciform Pools', 'ao gastar os marcadores eles saem do terreno (2 → 0 depois de pagar a Unbender Tine) e o Pools não vira uma segunda vez', () => {
  const e = cena({ campo: [[0, CP, { obj: { marc: { storage: 2 } } }], ...T(3, WA)], mao: [[0, OT], A] }); joga(e, OT); ok(noCampo(e, 0).includes(OT), 'Tine entrou'); ok(noCampo(e, 0).includes(CP), 'Pools segue'); igual(armazem(objN(e, 0, CP)), 0, 'marcadores gastos');
});

// ───────── Invasion of Innistrad // Deluge of the Dead: Batalha — Siege {2}{B}{B}, defesa 5, lampejo; ao entrar: criatura do oponente −13/−13 até o fim do turno.
// Derrotada: exilada e conjurada transformada (Deluge: ao entrar duas fichas Zumbi 2/2; {2}{B}: exila carta de um cemitério e, se era criatura, ficha Zumbi 2/2)
const IV = 'Invasion of Innistrad';
const defesa = (o: any) => (o.marc as any)?.defense || 0;
const zumbis = (e: any) => fichas(e).filter((f: any) => subs(e, f).includes('Zombie'));
const jogaIV = (e: any, f = (_p: any) => -1) => { joga(e, IV, f); };
const atacaBatalha = (e: any, quem: string[]) => { const b = objN(e, 0, IV); ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, semBloqueio())); };
prova('Invasion of Innistrad', '{2}{B}{B}: precisa de {B}{B} (um Swamp só não); entra como Batalha — Siege com 5 marcadores de defesa, não criatura', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, IV], A] }), IV), 'só um {B}'); ok(!podeConjurar(cena({ campo: T(3, SW), mao: [[0, IV], A] }), IV), '3 manas'); const e = cena({ campo: T(4, SW), mao: [[0, IV], A] }); ok(podeConjurar(e, IV)); jogaIV(e);
  const o = objN(e, 0, IV); ok(tem(e, o, 'Battle') && subs(e, o).includes('Siege') && !tem(e, o, 'Creature')); igual(defesa(o), 5); igual(M.dadoDe(e, o).vm, 4); igual(cor(e, o), 'B');
});
prova('Invasion of Innistrad', 'lampejo: posso conjurar no turno do oponente (instantâneo na prática)', () => {
  const e = cena({ campo: T(4, SW), mao: [[0, IV], A] }); e.por(1, 'Ornithopter', { zona: 'mao' }); e.por(0, BO, { zona: 'mao' }); e.por(0, MT); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; g < 4 && e.perg && e.perg.j === 1 && e.turno.ativo === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1 && e.perg.j === 0, 'prioridade na vez dele'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === IV), 'Invasion com lampejo na vez dele');
});
prova('Invasion of Innistrad', 'ao entrar: a criatura do oponente alvo recebe −13/−13 e morre (Serra Angel 4/4); o alvo é só criatura DELE', () => {
  const e = cena({ campo: [...T(4, SW), [0, GB], [1, SA], [1, HG]], mao: [[0, IV], A] }); const L: string[] = []; jogaIV(e, (p: any) => { if (p.tipo === 'alvo') { L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + '/' + e.objs[q.o].ctrl : 'j')); return p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].n === SA); } return -1; });
  ok(cemit(e, 1).includes(SA), 'Serra Angel morreu'); ok(noCampo(e, 1).includes(HG), 'o Gigante vive (só um alvo)'); ok(L.every(x => x.endsWith('/1')), 'só criaturas do oponente: ' + L); ok(noCampo(e, 0).includes(GB), 'meu Urso intacto');
});
prova('Invasion of Innistrad', '−13/−13 é só até o fim do turno e não é dano: um Gigante escolhido morre por toughness ≤ 0 (cemitério, não "dano")', () => {
  const e = cena({ campo: [...T(4, SW), [1, HG]], mao: [[0, IV], A] }); jogaIV(e); ok(cemit(e, 1).includes(HG)); igual(e.campo.filter((i: number) => e.objs[i].n === HG).length, 0);
});
prova('Invasion of Innistrad', 'sem criatura do oponente a Batalha entra do mesmo jeito (sem alvo); minhas criaturas nunca são alvo', () => {
  const e = cena({ campo: [...T(4, SW), [0, GB]], mao: [[0, IV], A] }); jogaIV(e); ok(noCampo(e, 0).includes(IV), 'Batalha em campo'); ok(noCampo(e, 0).includes(GB), 'meu Urso vivo'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova('Invasion of Innistrad', 'derrotada (5 de dano de combate: Gigante 3 + Urso 2): é exilada e conjurada transformada — Deluge of the Dead entra com duas fichas Zumbi 2/2 pretas', () => {
  const e = cena({ campo: [...T(4, SW), [0, GB], [0, HG]], mao: [[0, IV], A] }); jogaIV(e); atacaBatalha(e, [GB, HG]);
  ok(!tem(e, objN(e, 0, IV), 'Battle'), 'agora é o lado transformado (encantamento)'); ok(tem(e, objN(e, 0, IV), 'Enchantment')); const z = zumbis(e); igual(z.length, 2, 'duas fichas Zumbi'); for (const x of z) { igual(pt(e, x), [2, 2]); ok(cor(e, x).includes('B')); }
});
prova('Invasion of Innistrad', 'defesa parcial: um Urso (2 de dano) tira 2 dos 5 marcadores e a Batalha FICA como Batalha (sem Zumbis)', () => {
  const e = cena({ campo: [...T(4, SW), [0, GB]], mao: [[0, IV], A] }); jogaIV(e); atacaBatalha(e, [GB]); igual(defesa(objN(e, 0, IV)), 3, '5 − 2'); ok(tem(e, objN(e, 0, IV), 'Battle')); igual(zumbis(e).length, 0, 'nada de Zumbis ainda'); igual(vida(e, 1), 40, 'o dano foi na Batalha, não no jogador');
});
prova('Invasion of Innistrad', 'Deluge of the Dead — {2}{B}: exila uma carta de um cemitério; se era criatura, cria Zumbi 2/2; carta que não é criatura não dá ficha', () => {
  const e = cena({ campo: [...T(4, SW), [0, GB], [0, HG], ...T(6, SW)], mao: [[0, IV], A] }); jogaIV(e); atacaBatalha(e, [GB, HG]); igual(zumbis(e).length, 2); for (const id of e.campo) if (e.objs[id].ctrl === 0) e.objs[id].virada = false;
  e.por(1, SA, { zona: 'cemiterio' }); e.por(1, BO, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); ativa(e, IV, 0); resolveTudo(e, alvoN(e, SA)); ok(exilio(e, 1).includes(SA), 'Serra Angel exilada'); igual(zumbis(e).length, 3, 'um Zumbi novo');
  for (const id of e.campo) if (e.objs[id].ctrl === 0) e.objs[id].virada = false; e.perg = null; M.avancar(e); ativa(e, IV, 0); resolveTudo(e, alvoN(e, BO)); ok(exilio(e, 1).includes(BO), 'Bolt exilado'); igual(zumbis(e).length, 3, 'sem criatura, sem Zumbi');
});

// ───────── Synthesizer Labship: {U} artefato Nave (Spacecraft); Estação; 2+: no início do combate, OUTRO artefato meu alvo vira criatura artefato 2/2 com voar até o fim do turno; 9+: voar e vigilância (e é criatura 4/4)
const SL = 'Synthesizer Labship';
const carga = (o: any) => (o.marc as any)?.charge || 0;
const nave = (campo: any[] = [], c = 0) => cena({ campo: [[0, SL, c ? { obj: { marc: { charge: c } } } : {}], ...campo], mao: [A] });
const estaciona = (e: any, alvo: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SL); resolveTudo(e, alvoN(e, alvo)); };
/** anda pelo início do combate até a principal2 deixando o gatilho escolher `n` (ou ninguém); guarda os alvos oferecidos */
const combate = (e: any, n: string | null, L: string[] = []) => { andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') { L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + '/' + e.objs[q.o].ctrl : 'j')); return n ? p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].n === n) : -1; } return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); };
prova('Synthesizer Labship', '{U} artefato Nave (Spacecraft, não criatura): precisa de {U}; sem cargas não é criatura nem voa', () => {
  ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, SL], A] }), SL), 'sem {U}'); const e = cena({ campo: [[0, IS]], mao: [[0, SL], A] }); ok(podeConjurar(e, SL)); joga(e, SL); const o = objN(e, 0, SL); ok(tem(e, o, 'Artifact') && subs(e, o).includes('Spacecraft')); ok(!tem(e, o, 'Creature'), 'não é criatura'); ok(!kw(e, o, 'voar')); igual(M.dadoDe(e, o).vm, 1); igual(carga(o), 0);
});
prova('Synthesizer Labship', 'estação: viro outra criatura minha (feitiço) e ponho marcadores de carga iguais ao PODER (Gigante 3; depois Urso 2 → 5)', () => {
  const e = nave([[0, HG], [0, GB]]); estaciona(e, HG); igual(carga(objN(e, 0, SL)), 3); ok(virado(e, HG)); estaciona(e, GB); igual(carga(objN(e, 0, SL)), 5);
  const f = nave([[0, HG, { virada: true }]]); ok(!ofertaAtiv(f, SL), 'criatura virada não serve'); const g = nave([[0, HG]]); vezDele(g); ok(!temAtiv(g, SL), 'só como feitiço');
});
prova('Synthesizer Labship', 'com menos de 2 cargas o gatilho do combate não faz nada (Sol Ring continua artefato não-criatura)', () => {
  const e = nave([[0, 'Sol Ring']], 1); combate(e, 'Sol Ring'); ok(!tem(e, objN(e, 0, 'Sol Ring'), 'Creature'), 'sem criatura'); const f = nave([[0, 'Sol Ring']], 0); combate(f, 'Sol Ring'); ok(!tem(f, objN(f, 0, 'Sol Ring'), 'Creature'));
});
prova('Synthesizer Labship', '2+ cargas: no início do combate OUTRO artefato meu vira criatura artefato 2/2 com voar até o fim do turno (Sol Ring)', () => {
  const e = nave([[0, 'Sol Ring']], 2); combate(e, 'Sol Ring'); const o = objN(e, 0, 'Sol Ring'); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar'), 'voar');
  ok(!tem(e, objN(e, 0, SL), 'Creature'), 'a Nave com 2 cargas não é criatura');
});
prova('Synthesizer Labship', 'alvos: só OUTRO artefato MEU (a própria Nave, criatura não-artefato e artefato do oponente não são oferecidos)', () => {
  const e = nave([[0, 'Sol Ring'], [0, GB], [1, 'Mind Stone']], 2); const L: string[] = []; combate(e, 'Sol Ring', L); ok(L.includes('Sol Ring/0'), 'Sol Ring: ' + L); ok(!L.includes(SL + '/0'), 'a Nave não'); ok(!L.includes(GB + '/0'), 'Urso não é artefato'); ok(!L.includes('Mind Stone/1'), 'o artefato dele não');
});
prova('Synthesizer Labship', '"base 2/2": um artefato sem poder/resistência (Mind Stone) vira 2/2 voador', () => {
  const f = nave([[0, 'Mind Stone']], 2); combate(f, 'Mind Stone'); igual(pt(f, objN(f, 0, 'Mind Stone')), [2, 2]); ok(kw(f, objN(f, 0, 'Mind Stone'), 'voar'));
});
prova('Synthesizer Labship', 'o efeito acaba no fim do turno: no turno seguinte o Sol Ring volta a ser só artefato', () => {
  const e = nave([[0, 'Sol Ring']], 2); combate(e, 'Sol Ring'); ok(tem(e, objN(e, 0, 'Sol Ring'), 'Creature')); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, 'Sol Ring'), 'Creature'), 'fim do turno'); ok(!kw(e, objN(e, 0, 'Sol Ring'), 'voar'));
});
prova('Synthesizer Labship', 'o gatilho é só no MEU início de combate: no combate do oponente nada vira criatura', () => {
  const e = nave([[0, 'Sol Ring']], 2); e.turno.ativo = 1; e.turno.passo = 'principal1'; andaAte(e, 'principal2'); ok(!tem(e, objN(e, 0, 'Sol Ring'), 'Creature'));
});
prova('Synthesizer Labship', '9+ cargas: vira criatura artefato 4/4 com voar e vigilância; com 8 ainda não', () => {
  const e = nave([], 9); const o = objN(e, 0, SL); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar')); ok(kw(e, o, 'vigilancia'), 'vigilância');
  const f = nave([], 8); const p = objN(f, 0, SL); ok(!tem(f, p, 'Creature'), '8: não'); ok(!kw(f, p, 'voar') && !kw(f, p, 'vigilancia'));
});
prova('Synthesizer Labship', 'a estação leva a Nave a 9+ (Gigante 3 + Serra Angel 4 + Urso 2 = 9): ela ataca como criatura com voar e vigilância (não vira ao atacar)', () => {
  const e = nave([[0, HG], [0, SA], [0, GB]]); estaciona(e, HG); estaciona(e, SA); ok(!tem(e, objN(e, 0, SL), 'Creature'), '7 cargas'); estaciona(e, GB); igual(carga(objN(e, 0, SL)), 9); const o = objN(e, 0, SL); ok(tem(e, o, 'Creature'));
  o.doente = false; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, '4 de dano'); ok(!virado(e, SL), 'vigilância: não virou');
});
