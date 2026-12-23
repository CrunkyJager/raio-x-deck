// src/motor/testes/prova/mesa-spirit23-20.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Uncivil Unrest … Biophagus). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const podeConj = (e: any, n: string) => { if (!e.perg) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const noCemit = (e: any, j: number, n: string) => e.por(j, n, { zona: 'cemiterio' });
const vida = (e: any, j: number) => e.jogs[j].vida;
const GB = 'Grizzly Bears';
// resolve só a pilha (sem passar de etapa: a reserva de mana esvazia na troca, 500.4)
const soPilha = (e: any) => { for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 20; g++) { if (e.perg.tipo === 'acao') respE(e, (o: any) => o.a === 'passar'); else M.responder(e, M.agenteBasico()(e, e.perg)); } };
const marcador = (p: any) => p.ops.findIndex((o: any) => /\+1\/\+1|marc/i.test(JSON.stringify(o)));
const ataca = (e: any, n: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); };

// ── Uncivil Unrest ──
const UU = 'Uncivil Unrest';
prova(UU, 'Nontoken creatures you control have riot: o Urso conjurado entra com +1/+1 (escolha)', () => {
  const e = cena({ campo: [[0, UU], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(e, GB, marcador);
  igual(mais1(objN(e, 0, GB)), 1, 'escolheu o marcador');
  const f = cena({ campo: [[0, UU], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(f, GB, (p: any) => p.ops.findIndex((o: any) => /pressa|haste/i.test(JSON.stringify(o))));
  ok(M.temKw(f, objN(f, 0, GB), 'pressa'), 'ou escolheu ímpeto');
});
prova(UU, 'criatura sua com marcador +1/+1 causa o dobro do dano (3/3 com marcador tira 6); sem marcador, dano normal', () => {
  const e = cena({ campo: [[0, UU], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]] }); ataca(e, GB); andaAte(e, 'principal2');
  igual(vida(e, 1), 40 - 6, 'dobrou');
  const c = cena({ campo: [[0, UU], [0, GB]] }); ataca(c, GB); andaAte(c, 'principal2'); igual(vida(c, 1), 40 - 2, 'controle: sem marcador');
});

// ── Hall of the Bandit Lord ──
const HB = 'Hall of the Bandit Lord';
prova(HB, 'Hall of the Bandit Lord enters tapped', () => {
  const e = cena({ mao: [[0, HB]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(objN(e, 0, HB).virada, 'virado');
});
prova(HB, '{T}, pague 3 de vida: {C}; gasta em mágica de criatura, ela ganha ímpeto', () => {
  const e = cena({ campo: [[0, HB], [0, 'Forest']], mao: [[0, GB]] }); conjura(e, GB);
  ok(noCampo(e, 0).includes(GB), 'o Urso entrou'); igual(vida(e, 0), 40 - 3, 'pagou 3 de vida');
  ok(M.temKw(e, objN(e, 0, GB), 'pressa'), 'ímpeto');
  const c = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, GB]] }); conjura(c, GB); ok(!M.temKw(c, objN(c, 0, GB), 'pressa'), 'controle: Florestas não dão ímpeto');
});

// ── Infernal Plunge ──
const IP = 'Infernal Plunge';
prova(IP, 'custo adicional sacrificar criatura; adiciona {R}{R}{R}', () => {
  // o Bolt na mão: o motor para e pergunta (sem jogada, passaria e a reserva esvaziaria)
  const e = cena({ campo: [[0, 'Mountain'], [0, GB]], mao: [[0, IP], [0, 'Lightning Bolt']] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === IP); soPilha(e);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrificou o Urso'); igual(e.jogs[0].reserva.R || 0, 3, 'três {R}');
  const c = cena({ campo: [[0, 'Mountain']], mao: [[0, IP]] }); ok(!podeConj(c, IP), 'controle: sem criatura não conjura');
});

// ── Mirror Room // Fractured Realm ──
const MR = 'Mirror Room';
const sala = (e: any) => e.objs[e.campo.find((i: number) => e.objs[i].n === MR)];
prova('Mirror Room // Fractured Realm', 'Mirror Room: ao destrancar, ficha cópia de criatura minha alvo, também Reflection', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Serra Angel']], mao: [[0, MR]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && o.face === 'esq'); resolveTudo(e);
  igual([sala(e).portas.e, sala(e).portas.d], [true, false], 'só a esquerda');
  const fichas = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha);
  igual(fichas.length, 1, 'uma ficha'); const d = M.dadoDe(e, fichas[0]);
  igual(fichas[0].n, 'Serra Angel', 'cópia do Anjo'); ok(d.sub.includes('Reflection') && d.sub.includes('Angel'), 'Angel e Reflection: ' + d.sub);
  ok(M.temKw(e, fichas[0], 'voar'), 'voa como o original');
});
prova('Mirror Room // Fractured Realm', 'Fractured Realm: habilidade desencadeada de permanente minha dispara mais uma vez (Elvish Visionary compra 2)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Island'), [0, 'Forest'], [0, 'Forest']], mao: [[0, MR], [0, 'Elvish Visionary']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && o.face === 0); resolveTudo(e);
  igual([sala(e).portas.e, sala(e).portas.d], [false, true], 'só a direita');
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, 'Elvish Visionary');
  igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2, 'saiu o Visionary e comprou duas');
  const c = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Elvish Visionary']] }); const c0 = c.jogs[0].zonas.mao.length; conjura(c, 'Elvish Visionary');
  igual(c.jogs[0].zonas.mao.length, c0, 'controle: compra uma');
});

// ── Leyline of Abundance ──
const LA = 'Leyline of Abundance';
prova(LA, 'If this card is in your opening hand… (começa no campo)', () => {
  ok((M.dadoDe(cena({ campo: [[0, LA]] }), objN(cena({ campo: [[0, LA]] }), 0, LA)).kw || []).some((k: any) => k.k === 'comecaNoCampo'));
});
prova(LA, 'virar criatura para mana dá {G} a mais: só o Llanowar Elves paga o Urso; terreno não', () => {
  ok(podeConj(cena({ campo: [[0, LA], [0, 'Llanowar Elves']], mao: [[0, GB]] }), GB), 'Elves dá {G}{G}');
  ok(!podeConj(cena({ campo: [[0, 'Llanowar Elves']], mao: [[0, GB]] }), GB), 'controle: sem a Leyline');
  ok(!podeConj(cena({ campo: [[0, LA], [0, 'Forest']], mao: [[0, GB]] }), GB), 'controle: Floresta não é criatura');
});
prova(LA, '{6}{G}{G}: um +1/+1 em cada criatura minha', () => {
  const e = cena({ campo: [[0, LA], ...terrenos(8, 0, 'Forest'), [0, GB], [1, GB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === LA); resolveTudo(e);
  igual(mais1(objN(e, 0, GB)), 1, 'o meu'); igual(mais1(objN(e, 1, GB)), 0, 'o do oponente não');
});

// ── Cauldron Familiar ──
const CF = 'Cauldron Familiar';
prova(CF, 'ao entrar: cada oponente perde 1 e eu ganho 1', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, CF]] }); conjura(e, CF); igual([vida(e, 0), vida(e, 1)], [41, 39]);
});
prova(CF, 'Sacrifique uma Comida: volta do cemitério ao campo (e drena de novo)', () => {
  const e = cena({ campo: [] }); noCemit(e, 0, CF); M.criarFicha(e, 0, { nome: 'Food' } as any); M.avancar(e);
  const gato = e.jogs[0].zonas.cemiterio.find((i: number) => e.objs[i].n === CF);
  respE(e, (o: any) => o.a === 'ativar' && o.id === gato); resolveTudo(e);
  ok(noCampo(e, 0).includes(CF), 'voltou'); ok(!noCampo(e, 0).includes('Food'), 'Comida sacrificada'); igual([vida(e, 0), vida(e, 1)], [41, 39]);
  const c = cena({ campo: [] }); noCemit(c, 0, CF); M.avancar(c);
  ok(!(c.perg?.ops || []).some((o: any) => o.a === 'ativar'), 'controle: sem Comida não ativa');
});

// ── Thraben Charm ──
const TC = 'Thraben Charm';
const modo = (m: number, alvo: (p: any) => number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : p.tipo === 'alvo' ? alvo(p) : -1;
prova(TC, 'modo 1: dano igual ao dobro das minhas criaturas na criatura alvo (3 criaturas: 6 mata o Anjo 4/4)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, GB], [0, GB], [0, GB], [1, 'Serra Angel']], mao: [[0, TC]] });
  conjura(e, TC, modo(0, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Serra Angel')));
  ok(naZona(e, 1, 'cemiterio').includes('Serra Angel'), 'Anjo 4/4 morreu com 6');
});
prova(TC, 'modo 2: destrói encantamento alvo', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [1, UU]], mao: [[0, TC]] });
  conjura(e, TC, modo(1, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === UU)));
  ok(naZona(e, 1, 'cemiterio').includes(UU));
});
prova(TC, 'modo 3: exila o cemitério dos jogadores alvo (só o do oponente escolhido)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, TC]] }); noCemit(e, 1, GB); noCemit(e, 0, 'Serra Angel');
  conjura(e, TC, modo(2, (p: any) => { const i = p.ops.findIndex((o: any) => o.jog === 1); return i >= 0 ? i : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'fim'); }));
  ok(naZona(e, 1, 'exilio').includes(GB), 'cemitério do oponente exilado'); ok(naZona(e, 0, 'cemiterio').includes('Serra Angel'), 'o meu fica');
});

// ── Firebending Student ──
const FS = 'Firebending Student';
prova(FS, 'Prowess: mágica não-criatura dá +1/+1', () => {
  const e = cena({ campo: [[0, FS], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  conjura(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([M.poder(e, objN(e, 0, FS)), M.resistencia(e, objN(e, 0, FS))], [2, 3]);
});
prova(FS, 'Firebending X (X = poder): ao atacar adiciona X {R} que dura até o fim do combate', () => {
  const e = cena({ campo: [[0, FS, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Lightning Bolt']] }); ataca(e, FS); soPilha(e);
  igual(e.jogs[0].reserva.R || 0, 2, 'poder 2: {R}{R}');
});

// ── Tyvar, the Pummeler ──
const TY = 'Tyvar, the Pummeler';
prova(TY, 'virar outra criatura desvirada minha: Tyvar ganha indestrutível até o fim do turno e é virado', () => {
  const e = cena({ campo: [[0, TY], [0, GB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TY); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, TY), 'indestrutivel'), 'indestrutível'); ok(objN(e, 0, GB).virada, 'o Urso pagou'); ok(objN(e, 0, TY).virada, 'Tap it: Tyvar virado');
  const c = cena({ campo: [[0, TY]] }); M.avancar(c); ok(!c.perg.ops.some((o: any) => o.a === 'ativar' && c.objs[o.id].n === TY), 'controle: sozinho não ativa (outra criatura)');
});
prova(TY, '{3}{G}{G}: minhas criaturas +X/+X, X = maior poder entre elas (3: Urso 5/5, Tyvar 6/6)', () => {
  const e = cena({ campo: [[0, TY], [0, GB], [1, 'Serra Angel'], ...terrenos(5, 0, 'Forest')] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TY && o.k === 1);
  resolveTudo(e, (p: any) => p.tipo === 'escolherCusto' ? 0 : -1);
  igual([M.poder(e, objN(e, 0, GB)), M.poder(e, objN(e, 0, TY))], [5, 6]); igual(M.poder(e, objN(e, 1, 'Serra Angel')), 4, 'o do oponente não');
});

// ── Biophagus ──
const BP = 'Biophagus';
prova(BP, '{T}: mana de qualquer cor; gasta em mágica de criatura, ela entra com um +1/+1 a mais', () => {
  const e = cena({ campo: [[0, BP], [0, 'Island']], mao: [[0, GB]] }); conjura(e, GB);
  ok(noCampo(e, 0).includes(GB), 'Ilha + Biophagus ({G}) pagaram'); igual(mais1(objN(e, 0, GB)), 1, 'entrou com marcador');
  const c = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, GB]] }); conjura(c, GB); igual(mais1(objN(c, 0, GB)), 0, 'controle');
});
