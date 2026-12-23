// src/motor/testes/prova/mesa-spirit23-62.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Rise and Shine … Retether).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, andaAte, conj, ate, fecha } from './ajuda';
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
/** na ordem: o 1º pedido de alvo usa f1, os seguintes f2 */
const emOrdem = (f1: (p: any) => number, f2: (p: any) => number) => { let n = 0; return (p: any) => p.tipo !== 'alvo' ? -1 : n++ === 0 ? f1(p) : f2(p); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', IS = 'Island', FO = 'Forest', PL = 'Plains', SW = 'Swamp', MO = 'Mountain';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ehCriatura = (e: any, o: any) => (M.dadoDe(e, o).tipos || []).includes('Creature');
const energia = (e: any, j = 0) => (e.jogs[j].marc || {}).energy || 0;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, f); };
const ativs = (e: any, n: string) => { if (!e.perg) M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ativar = (e: any, n: string, qual = (_o: any) => true, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && qual(o)); resolveTudo(e, f); };

// ── Rise and Shine ──
const RS = 'Rise and Shine';
prova(RS, 'Target noncreature artifact you control becomes a 0/0 artifact creature com quatro +1/+1 (4/4)', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), [0, 'Sol Ring'], [0, 'Mind Stone']], mao: [[0, RS]] });
  joga(e, RS, alvoN(e, 'Sol Ring', 0)); const s = objN(e, 0, 'Sol Ring');
  ok(ehCriatura(e, s), 'virou criatura'); igual(pt(e, s), [4, 4]); igual((s.marc as any)['+1/+1'], 4);
  ok(!ehCriatura(e, objN(e, 0, 'Mind Stone')), 'o outro artefato não');
});
prova(RS, 'controle: artefato do oponente não é alvo (só o meu)', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), [1, 'Sol Ring']], mao: [[0, RS]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RS), 'sem alvo legal não conjura');
});
prova(RS, 'Overload {4}{U}{U}: cada artefato não-criatura meu vira 4/4 (o do oponente não)', () => {
  const e = cena({ campo: [...terrenos(6, 0, IS), [0, 'Sol Ring'], [0, 'Mind Stone'], [1, 'Sol Ring']], mao: [[0, RS]] });
  jogaCusto(e, RS, false);
  igual(pt(e, objN(e, 0, 'Sol Ring')), [4, 4]); igual(pt(e, objN(e, 0, 'Mind Stone')), [4, 4]);
  ok(!ehCriatura(e, objN(e, 1, 'Sol Ring')), 'o do oponente continua não-criatura');
});

// ── Abzan Battle Priest ──
const AB = 'Abzan Battle Priest';
prova(AB, 'Each creature you control with a +1/+1 counter on it has lifelink (a sem marcador e a dele não)', () => {
  const e = cena({ campo: [[0, AB], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, HG], [1, GB, { obj: { marc: { '+1/+1': 1 } } }]] });
  ok(M.temKw(e, objN(e, 0, GB), 'vinculoVida'), 'Urso com marcador'); ok(!M.temKw(e, objN(e, 0, HG), 'vinculoVida'), 'Gigante sem marcador');
  ok(!M.temKw(e, objN(e, 1, GB), 'vinculoVida'), 'o do oponente não'); ok(!M.temKw(e, objN(e, 0, AB), 'vinculoVida'), 'ele mesmo sem marcador não');
});
prova(AB, 'Outlast {W}: {W}, {T}: +1/+1 nele, e então ele mesmo ganha vínculo com a vida', () => {
  const e = cena({ campo: [[0, AB], ...terrenos(1, 0, PL)] }); ativar(e, AB);
  const a = objN(e, 0, AB); igual((a.marc as any)['+1/+1'], 1); ok(a.virada, 'virou'); igual(pt(e, a), [4, 3]); ok(M.temKw(e, a, 'vinculoVida'));
});

// ── Reveillark ──
const RV = 'Reveillark';
const doisDoCemiterio = (e: any, nomes: string[]) => (p: any) => {
  if (p.tipo !== 'alvo') return -1;
  const k = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n) && e.objs[o.o].zona === 'cemiterio');
  return k >= 0 ? k : p.ops.findIndex((o: any) => o.o === undefined);
};
prova(RV, 'Flying; ao sair do campo devolve até duas criaturas de poder ≤ 2 do meu cemitério (o Gigante de poder 3 fica)', () => {
  const e = cena({ campo: [[0, RV], ...terrenos(1, 0, MO)], mao: [[0, 'Lightning Bolt']] });
  for (const n of [GB, 'Llanowar Elves', HG]) e.por(0, n, { zona: 'cemiterio' });
  ok(M.temKw(e, objN(e, 0, RV), 'voar'), 'voa');
  joga(e, 'Lightning Bolt', ou(alvoN(e, RV, 0), doisDoCemiterio(e, [GB, 'Llanowar Elves'])));
  ok(naZona(e, 0, 'cemiterio').includes(RV), 'morreu'); ok(noCampo(e, 0).includes(GB), 'Urso voltou'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elfo voltou');
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'o Gigante (poder 3) fica');
});

// ── Gonti's Aether Heart ──
const GH = "Gonti's Aether Heart";
prova(GH, 'ele ou outro artefato meu entra: {E}{E} (o artefato do oponente não dá)', () => {
  const e = cena({ campo: terrenos(7, 0, IS), mao: [[0, GH], [0, 'Sol Ring']] });
  joga(e, GH); igual(energia(e), 2, 'ele entrou'); joga(e, 'Sol Ring'); igual(energia(e), 4, 'Sol Ring entrou');
  e.por(1, 'Mind Stone'); igual(energia(e), 4, 'o do oponente não conta');
});
prova(GH, 'Pay eight {E}, Exile: turno extra depois deste (com 7 não ativa)', () => {
  const s = cena({ campo: [[0, GH]] }); (s.jogs[0].marc ||= {}).energy = 7; igual(ativs(s, GH).length, 0, 'com 7 não');
  const e = cena({ campo: [[0, GH]] }); (e.jogs[0].marc ||= {}).energy = 8; ativar(e, GH);
  ok(naZona(e, 0, 'exilio').includes(GH), 'exilado'); igual(energia(e), 0, 'pagou 8'); ok((e.turnosExtra || []).includes(0), 'turno extra meu');
});

// ── Florian, Voldaren Scion ──
const FV = 'Florian, Voldaren Scion';
prova(FV, 'First strike; na minha segunda principal olha X = vida que os oponentes perderam (3 do Bolt), exila 1, o resto ao fundo; posso jogá-la', () => {
  const e = cena({ campo: [[0, FV], ...terrenos(1, 0, MO)], mao: [[0, 'Lightning Bolt']] });
  for (let i = 0; i < 6; i++) e.por(0, 'Wastes', { zona: 'grimorio' });
  ok(M.temKw(e, objN(e, 0, FV), 'primeiroAtaque'), 'primeiro ataque');
  const g0 = e.jogs[0].zonas.grimorio.length;
  joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 37);
  semAtacar(e); andaAte(e, 'principal2'); if (!e.perg) M.avancar(e); let vistas = -1;
  resolveTudo(e, (p: any) => { if (p.tipo === 'cavar') vistas = p.ops.length; return -1; });
  igual(vistas, 3, 'olhou 3'); igual(naZona(e, 0, 'exilio').length, 1, 'uma exilada'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'as outras duas foram ao fundo');
  const exi = e.objs[e.jogs[0].zonas.exilio[0]]; e.perg = null!; M.avancar(e);
  ok(e.perg.ops.some((o: any) => (o.a === 'terreno' || o.a === 'conjurar') && o.id === exi.id), 'posso jogar a exilada neste turno');
});
prova(FV, 'controle: sem vida perdida pelos oponentes, X = 0 e nada é exilado', () => {
  const e = cena({ campo: [[0, FV]] }); for (let i = 0; i < 3; i++) e.por(0, 'Wastes', { zona: 'grimorio' });
  const g0 = e.jogs[0].zonas.grimorio.length;
  semAtacar(e); andaAte(e, 'principal2'); if (!e.perg) M.avancar(e); resolveTudo(e); igual(naZona(e, 0, 'exilio').length, 0); igual(e.jogs[0].zonas.grimorio.length, g0);
});

// ── Haunting Voyage ──
const HV = 'Haunting Voyage';
const escolheTipo = (t: string) => (p: any) => /tipo|escolh/i.test(p.tipo) ? p.ops.findIndex((o: any) => o.v === t) : -1;
prova(HV, 'escolho Bear: até duas criaturas Bear do meu cemitério voltam (a terceira e o Gigante ficam)', () => {
  const e = cena({ campo: terrenos(6, 0, SW), mao: [[0, HV]] });
  for (const n of [GB, GB, GB, HG]) e.por(0, n, { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' });
  joga(e, HV, escolheTipo('Bear'));
  igual(noCampo(e, 0).filter(n => n === GB).length, 2, 'dois Ursos'); ok(naZona(e, 0, 'cemiterio').includes(HG), 'o Gigante fica');
  igual(naZona(e, 0, 'cemiterio').filter(n => n === GB).length, 1, 'o terceiro Urso fica'); ok(!noCampo(e, 1).includes(GB) && !noCampo(e, 0).includes(GB + '!'), 'o do oponente não');
  igual(naZona(e, 1, 'cemiterio').filter(n => n === GB).length, 1, 'o Urso do cemitério dele fica');
});

// ── Avishkar Raceway ──
const AR = 'Avishkar Raceway';
prova(AR, '{T}: {C} (paga o Sol Ring sozinha); Start your engines!', () => {
  const e = cena({ campo: [[0, AR]], mao: [[0, 'Sol Ring']] }); joga(e, 'Sol Ring');
  ok(noCampo(e, 0).includes('Sol Ring'), 'pagou {1}'); ok(objN(e, 0, AR).virada, 'virou');
  ok((M.dadoDe(e, objN(e, 0, AR)).kw || []).some((k: any) => k.k === 'ligarMotores'), 'ligar motores');
});
prova(AR, 'Max speed — {3}, {T}, descarte: compre (com velocidade 3 não ativa)', () => {
  const s = cena({ campo: [[0, AR], ...terrenos(3, 0, IS)], mao: [[0, GB]] }); s.jogs[0].vel = 3; igual(ativs(s, AR).length, 0, 'velocidade 3: não');
  const e = cena({ campo: [[0, AR], ...terrenos(3, 0, IS)], mao: [[0, GB]] }); e.jogs[0].vel = 4; e.por(0, HG, { zona: 'grimorio' });
  ativar(e, AR, (o: any) => !o.mana);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'descartou o Urso'); ok(naZona(e, 0, 'mao').includes(HG), 'comprou o Gigante'); ok(objN(e, 0, AR).virada);
});

// ── Screaming Nemesis ──
const SN = 'Screaming Nemesis';
prova(SN, 'Haste; quando leva dano causa esse tanto a outro alvo (Shock de 2 nela: 2 no oponente)', () => {
  const e = cena({ campo: [[0, SN], ...terrenos(1, 0, MO)], mao: [[0, 'Shock']] });
  ok(M.temKw(e, objN(e, 0, SN), 'pressa'), 'ímpeto');
  joga(e, 'Shock', emOrdem(alvoN(e, SN, 0), alvoJ(1)));
  igual(vida(e, 1), 38, 'o oponente levou 2'); ok(noCampo(e, 0).includes(SN), '3/3 com 2 de dano fica');
});
prova(SN, 'o dano vai a uma criatura também (Hill Giant dele com Bolt na Nemesis: 3 no Gigante)', () => {
  const e = cena({ campo: [[0, SN], [1, HG], ...terrenos(1, 0, MO)], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', emOrdem(alvoN(e, SN, 0), alvoN(e, HG, 1)));
  ok(naZona(e, 1, 'cemiterio').includes(HG), 'o Gigante morreu'); ok(naZona(e, 0, 'cemiterio').includes(SN), 'ela também (3 de dano)');
});

// ── Armorcraft Judge ──
const AJ = 'Armorcraft Judge';
prova(AJ, 'ao entrar compra uma por criatura minha com +1/+1 (duas minhas; a sem marcador e a dele não contam)', () => {
  const e = cena({ campo: [...terrenos(4, 0, FO), [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, HG, { obj: { marc: { '+1/+1': 2 } } }], [0, GB], [1, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, AJ]] });
  for (let i = 0; i < 4; i++) e.por(0, 'Wastes', { zona: 'grimorio' });
  joga(e, AJ); igual(mao(e), 2, 'comprou 2');
  const s = cena({ campo: terrenos(4, 0, FO), mao: [[0, AJ]] }); for (let i = 0; i < 4; i++) s.por(0, 'Wastes', { zona: 'grimorio' });
  joga(s, AJ); igual(mao(s), 0, 'controle: sem marcador, não compra');
});

// ── Retether ──
const RT = 'Retether';
prova(RT, 'cada Aura do meu cemitério volta ao campo presa a uma criatura', () => {
  const e = cena({ campo: [...terrenos(4, 0, PL), [0, GB]], mao: [[0, RT]] });
  e.por(0, 'Ethereal Armor', { zona: 'cemiterio' }); e.por(0, 'Rancor', { zona: 'cemiterio' });
  joga(e, RT);
  for (const n of ['Ethereal Armor', 'Rancor']) { ok(noCampo(e, 0).includes(n), n + ' voltou'); igual(M.anexadoA(e, objN(e, 0, n))?.n, GB, n + ' no Urso'); }
});
prova(RT, 'Only creatures can be enchanted this way: Aura de terreno (Wild Growth) fica no cemitério', () => {
  const e = cena({ campo: [...terrenos(4, 0, PL), [0, GB]], mao: [[0, RT]] }); e.por(0, 'Wild Growth', { zona: 'cemiterio' });
  joga(e, RT); ok(naZona(e, 0, 'cemiterio').includes('Wild Growth'), 'ficou no cemitério');
});
