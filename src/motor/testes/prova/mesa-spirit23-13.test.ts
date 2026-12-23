// src/motor/testes/prova/mesa-spirit23-13.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Duplicant … Transcendent Envoy). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const fichas = (e: any, j: number) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && o.ficha);
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';

// ── Duplicant ──
const DU = 'Duplicant';
prova(DU, 'Imprint — ao entrar, pode exilar a criatura alvo que não é ficha (o Hill Giant dele vai para o exílio)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, HG]], mao: [[0, DU]] }); conjura(e, DU, alvoN(e, HG));
  ok(noCampo(e, 0).includes(DU), 'Duplicant no campo'); ok(naZona(e, 1, 'exilio').includes(HG), 'Hill Giant exilado'); ok(!noCampo(e, 1).includes(HG));
});
prova(DU, 'controle: "you may" — recusando, o Hill Giant fica', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, HG]], mao: [[0, DU]] });
  conjura(e, DU, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  ok(noCampo(e, 0).includes(DU)); ok(noCampo(e, 1).includes(HG), 'Hill Giant ficou');
});

// ── Appa, Steadfast Guardian ──
const AP = 'Appa, Steadfast Guardian';
prova(AP, 'Flash, Flying', () => {
  const e = cena({ campo: [[0, AP]] }); const a = objN(e, 0, AP);
  ok(M.temKw(e, a, 'voar'), 'voar'); ok(M.temKw(e, a, 'lampejo'), 'lampejo');
});
prova(AP, 'airbend ao entrar: exila o Urso meu; ele pode ser conjurado do exílio por {2} e isso cria um Aliado 1/1 branco', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, GB]], mao: [[0, AP]] }); conjura(e, AP, alvoN(e, GB));
  ok(naZona(e, 0, 'exilio').includes(GB), 'Urso exilado'); igual(fichas(e, 0).length, 0, 'ainda sem ficha');
  conjura(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso voltou pagando {2} com Planícies');
  const f = fichas(e, 0); igual(f.length, 1, 'um Aliado'); const d = M.dadoDe(e, f[0]); igual([d.pt, d.cores, d.sub], [[1, 1], 'W', ['Ally']]);
});
prova(AP, 'controle: conjurar da mão não cria Aliado; terreno meu não é alvo do airbend', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, 'Forest']], mao: [[0, AP], [0, GB]] }); let viuTerreno = false;
  conjura(e, AP, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && M.temTipo(e, e.objs[o.o], 'Land'))) viuTerreno = true; return -1; });
  ok(!viuTerreno, 'terreno não é alvo'); conjura(e, GB); ok(noCampo(e, 0).includes(GB)); igual(fichas(e, 0).length, 0, 'da mão: nada');
});

// ── Rain-Slicked Copse ──
const RC = 'Rain-Slicked Copse';
prova(RC, 'Forest Island; entra virado; {T}: {G} ou {U}', () => {
  const e = cena({ mao: [[0, RC]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === RC);
  const c = objN(e, 0, RC); ok(c.virada, 'entrou virado'); const d = M.dadoDe(e, c); igual(d.sub, ['Forest', 'Island']);
  igual(d.atv[0].fx[0].prod, ['G', 'U']);
});
prova(RC, 'Cycling {2}: descarta e compra uma', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, RC]] }); const m0 = e.jogs[0].zonas.mao.length; M.avancar(e);
  respE(e, (q: any) => (q.a === 'ciclar' || q.a === 'ativar') && e.objs[q.id].n === RC); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(RC), 'descartada'); igual(e.jogs[0].zonas.mao.length, m0, 'comprou uma');
});

// ── Paradox Haze ──
const PH = 'Paradox Haze';
prova(PH, 'Enchant player: conjurada encantando o oponente fica no campo', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, PH]] }); let ofereceuJog = false;
  conjura(e, PH, (p: any) => { if ((p.tipo === 'jogador' || p.tipo === 'encantar' || p.tipo === 'alvo') && p.ops.some((o: any) => o.jog === 1)) { ofereceuJog = true; return p.ops.findIndex((o: any) => o.jog === 1); } return -1; });
  ok(ofereceuJog, 'jogador é escolha'); ok(noCampo(e, 0).includes(PH), 'aura no campo');
});

// ── Sidisi, Undead Vizier ──
const SI = 'Sidisi, Undead Vizier';
const noGrim = (e: any, n: string) => { const t = e.por(0, n, { zona: 'mao' }); M.mover(e, t.id, 'grimorio'); return t.id; };
prova(SI, 'Deathtouch', () => { const e = cena({ campo: [[0, SI]] }); ok(M.temKw(e, objN(e, 0, SI), 'toqueMortifero')); });
prova(SI, 'Exploit: sacrifico o Urso e busco o Lightning Bolt no grimório para a mão', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, GB]], mao: [[0, SI]] }); const raio = noGrim(e, LB);
  conjura(e, SI, (p: any) => {
    if (p.tipo === 'sim' || p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.v === true || o.a === 'sim');
    if (p.tipo === 'escolher' || p.tipo === 'sacrificar' || p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === GB) || (o.id !== undefined && e.objs[o.id].n === GB)); if (k >= 0) return k; }
    if (p.tipo === 'buscar') return p.ops.findIndex((o: any) => o.id === raio);
    return -1;
  });
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso sacrificado'); igual(e.objs[raio].zona, 'mao', 'Bolt na mão');
});
prova(SI, 'controle: sem sacrificar não busca', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, GB]], mao: [[0, SI]] }); const raio = noGrim(e, LB);
  conjura(e, SI, (p: any) => p.ops.findIndex((o: any) => o.v === false || o.a === 'nao' || o.a === 'pular'));
  ok(noCampo(e, 0).includes(GB), 'Urso fica'); igual(e.objs[raio].zona, 'grimorio', 'não buscou');
});

// ── Sulfuric Vortex ──
const SV = 'Sulfuric Vortex';
prova(SV, 'At the beginning of each player\'s upkeep, deals 2 damage to that player (oponente e depois eu)', () => {
  const e = cena({ campo: [[0, SV]] }); const v1 = vida(e, 1), v0 = vida(e, 0);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); igual(vida(e, 1), v1 - 2, 'oponente levou 2'); igual(vida(e, 0), v0, 'eu não');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'compra'); igual(vida(e, 0), v0 - 2, 'eu levei 2');
});
prova(SV, 'If a player would gain life, that player gains no life instead (eu e o oponente)', () => {
  const e = cena({ campo: [[0, SV]] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  M.ganharVida(e, 0, 3); M.ganharVida(e, 1, 3); igual([vida(e, 0), vida(e, 1)], [v0, v1]);
  const c = cena({ campo: [] }); const w = vida(c, 0); M.ganharVida(c, 0, 3); igual(vida(c, 0), w + 3, 'controle: sem o Vortex ganha');
});

// ── Benevolent Hydra ──
const BH = 'Benevolent Hydra';
const escX = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === v) : -1;
prova(BH, 'entra com X marcadores +1/+1 (X=2 com 4 Florestas: 3/3)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, BH]] }); conjura(e, BH, escX(2));
  const h = objN(e, 0, BH); igual(mais1(h), 2); igual(pt(e, h), [3, 3]);
});
prova(BH, '{T}, tira um marcador dela: põe um +1/+1 em outra criatura minha, que recebe um a mais (o Urso fica com 2)', () => {
  const e = cena({ campo: [[0, BH, { obj: { marc: { '+1/+1': 3 } } }], [0, GB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === BH); resolveTudo(e, alvoN(e, GB));
  igual(mais1(objN(e, 0, BH)), 2, 'a Hidra perdeu um'); igual(mais1(objN(e, 0, GB)), 2, '1 + 1 do aumento'); ok(objN(e, 0, BH).virada, 'virou');
});
prova(BH, 'controle: o aumento é só para OUTRA criatura — ela mesma entra só com X; e a ativação não mira criatura do oponente', () => {
  const s = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, BH]] }); conjura(s, BH, escX(2)); igual(mais1(objN(s, 0, BH)), 2, 'ela mesma: X, sem +1');
  const e = cena({ campo: [[0, BH, { obj: { marc: { '+1/+1': 3 } } }], [1, GB], [0, HG]] }); M.avancar(e); let dele = false;
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === BH);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1)) dele = true; return alvoN(e, HG)(p); });
  ok(!dele, 'o Urso dele não é alvo'); igual(mais1(objN(e, 0, HG)), 2, 'o Hill Giant meu recebe 2'); igual(mais1(objN(e, 1, GB)), 0);
});

// ── Nowhere to Run ──
const NR = 'Nowhere to Run';
prova(NR, 'Flash; ao entrar, a criatura alvo do oponente ganha -3/-3 (o Urso morre)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, GB], [0, 'Elvish Visionary']], mao: [[0, NR]] }); let meus = false;
  conjura(e, NR, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0)) meus = true; return alvoN(e, GB)(p); });
  ok(!meus, 'criatura minha não é alvo'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'Urso morreu');
  ok(M.temKw(e, objN(e, 0, NR), 'lampejo'), 'lampejo');
});

// ── Toph, Earthbending Master ──
const TO = 'Toph, Earthbending Master';
const jogaTerr = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
prova(TO, 'Landfall: terreno meu entra → 1 marcador de experiência (terreno do oponente não)', () => {
  const e = cena({ campo: [[0, TO]], mao: [[0, 'Forest']] }); jogaTerr(e, 'Forest'); igual(e.jogs[0].marc?.experience, 1);
  e.por(1, 'Forest'); resolveTudo(e); igual(e.jogs[0].marc?.experience, 1, 'do oponente não conta');
});
prova(TO, 'Whenever you attack: earthbend X (X = experiência): o terreno alvo vira 0/0 com X marcadores e ímpeto, continua terreno', () => {
  const e = cena({ campo: [[0, TO], [0, 'Forest']] }); e.jogs[0].marc = { ...(e.jogs[0].marc || {}), experience: 2 };
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, TO)); fecha(e, 'atacar');
  andaAte(e, 'principal2', alvoN(e, 'Forest')); igual(e.turno.ativo, 0, 'mesmo turno');
  const t = objN(e, 0, 'Forest'); ok(M.temTipo(e, t, 'Creature') && M.temTipo(e, t, 'Land'), 'terreno criatura'); igual(mais1(t), 2); igual(pt(e, t), [2, 2]); ok(M.temKw(e, t, 'pressa'), 'ímpeto');
});

// ── Transcendent Envoy ──
const TE = 'Transcendent Envoy', PA = 'All That Glitters';
prova(TE, 'Flying', () => { const e = cena({ campo: [[0, TE]] }); ok(M.temKw(e, objN(e, 0, TE), 'voar')); });
prova(TE, 'Aura spells you cast cost {1} less: All That Glitters ({1}{W}) sai com uma Planície; sem o Envoy não', () => {
  ok(podeConjurar(cena({ campo: [[0, TE], [0, 'Plains'], [1, GB]], mao: [[0, PA]] }), PA), 'com o Envoy');
  ok(!podeConjurar(cena({ campo: [[0, 'Plains'], [1, GB]], mao: [[0, PA]] }), PA), 'sem o Envoy');
  ok(!podeConjurar(cena({ campo: [[0, TE], [0, 'Plains']], mao: [[0, 'Ainok Strike Leader']] }), 'Ainok Strike Leader'), 'não-Aura não barateia');
});
