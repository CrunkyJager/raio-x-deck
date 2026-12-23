// src/motor/testes/prova/mesa-spirit23-29.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Zombify … Gríma, Saruman's Footman). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, fecha, atacaCom, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const ativs = (e: any, n: string) => { if (!e.perg) M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvosDe = (e: any, n: string, k: number, j = 0) => { const o = objN(e, j, n); return M.alvosPossiveis(e, M.dadoDe(e, o).atv[k].alvos[0], { voce: j, este: o.id }).map((x: any) => x.o); };
const GB = 'Grizzly Bears', SA = 'Serra Angel', LB = 'Lightning Bolt', HG = 'Hill Giant';
const rato = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Rat', pt: [1, 1], cores: 'B', tipos: ['Creature'], sub: ['Rat'] } as any);

// ── Zombify ──
const ZO = 'Zombify';
prova(ZO, 'Return target creature card from your graveyard to the battlefield (o Gigante do meu cemitério volta ao campo)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, ZO]] }); e.por(0, HG, { zona: 'cemiterio' });
  conjura(e, ZO, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1);
  ok(noCampo(e, 0).includes(HG), 'voltou ao campo'); ok(!naZona(e, 0, 'cemiterio').includes(HG), 'saiu do cemitério'); ok(naZona(e, 0, 'cemiterio').includes(ZO), 'o feitiço foi ao cemitério');
});
prova(ZO, 'controle: só criatura do SEU cemitério (a do oponente e o Bolt do meu não são alvo)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, ZO]] }); const g = e.por(1, GB, { zona: 'cemiterio' }); const b = e.por(0, LB, { zona: 'cemiterio' }); const h = e.por(0, HG, { zona: 'cemiterio' });
  const ids = M.alvosPossiveis(e, M.carta(ZO).alvos[0], { voce: 0, este: -1 }).map((x: any) => x.o);
  ok(ids.includes(h.id), 'o meu Gigante'); ok(!ids.includes(g.id), 'o Urso do oponente não'); ok(!ids.includes(b.id), 'o Bolt não');
});

// ── Marrow-Gnawer ──
const MG = 'Marrow-Gnawer';
prova(MG, 'All Rats have fear (ele mesmo, Rato meu e Rato do oponente; o Urso não)', () => {
  const e = cena({ campo: [[0, MG], [0, GB]] }); const r0 = rato(e, 0), r1 = rato(e, 1);
  ok(M.temKw(e, objN(e, 0, MG), 'medo'), 'ele é Rato'); ok(M.temKw(e, r0, 'medo') && M.temKw(e, r1, 'medo'), 'os Ratos dos dois'); ok(!M.temKw(e, objN(e, 0, GB), 'medo'), 'o Urso não');
});
prova(MG, '{T}, Sacrifice a Rat: X fichas Rato 1/1 pretas, X = Ratos que você controla (com ele + 2 fichas, sacrifica uma: sobram 2 Ratos, cria 2)', () => {
  const e = cena({ campo: [[0, MG]] }); rato(e); rato(e);
  ativar(e, MG, 0, (p: any) => { const k = (p.ops || []).findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.ficha); return k; });
  ok(objN(e, 0, MG).virada, 'virou'); const rs = fichas(e, 0, 'Rat'); igual(rs.length, 3, '1 ficha sobrou + 2 novas');
  ok(rs.every((o: any) => pt(e, o)[0] === 1 && pt(e, o)[1] === 1), '1/1'); ok(M.coresEntre(e, [rs[2]]).includes('B'), 'preta');
});

// ── Daily Bugle Building ──
const DB = 'Daily Bugle Building';
prova(DB, '{T}: Add {C}; {1},{T}: Add one mana of any color (com um Wastes paga o {G} do Llanowar Elves; sozinho só dá {C})', () => {
  const e = cena({ campo: [[0, DB]] }); const fo = M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, DB).id); ok(fo && fo.pacotes.some((p: any) => p.C === 1), '{T}: {C}');
  ok(podeConjurar(cena({ campo: [[0, DB], [0, 'Wastes']], mao: [[0, 'Llanowar Elves']] }), 'Llanowar Elves'), '{1},{T}: verde');
  ok(!podeConjurar(cena({ campo: [[0, DB]], mao: [[0, 'Llanowar Elves']] }), 'Llanowar Elves'), 'controle: sem o {1} não dá cor');
});
prova(DB, 'Smear Campaign — {1},{T}: criatura lendária alvo ganha ameaça até o fim do turno, só como feitiço', () => {
  const e = cena({ campo: [[0, DB], [0, 'Wastes'], [0, MG], [0, GB]] });
  const ids = alvosDe(e, DB, 2); ok(ids.includes(objN(e, 0, MG).id), 'lendária serve'); ok(!ids.includes(objN(e, 0, GB).id), 'o Urso não é lendário');
  ativar(e, DB, 2, miraObj(e, MG)); ok(M.temKw(e, objN(e, 0, MG), 'ameaca'), 'ganhou ameaça');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temKw(e, objN(e, 0, MG), 'ameaca'), 'acabou no fim do turno');
});
prova(DB, 'controle: "Activate only as a sorcery" (no combate não é oferecida)', () => {
  const e = cena({ campo: [[0, DB], [0, 'Wastes'], [0, MG]], passo: 'inicioCombate' }); M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DB && (o.k ?? o.i) === 2), 'fora da principal não');
});

// ── Diamond City ──
const DC = 'Diamond City';
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
prova(DC, 'This land enters with a shield counter on it; {T}: Add {C}', () => {
  const e = cena({ mao: [[0, DC]] }); jogaTerreno(e, DC); igual((objN(e, 0, DC).marc as any).shield, 1, 'escudo');
  ok(M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, DC).id)?.pacotes.some((p: any) => p.C === 1), 'dá {C}');
});
prova(DC, '{T}: move o escudo para criatura alvo, só se duas ou mais criaturas entraram sob seu controle neste turno (Urso + Rato)', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, DC]] }); jogaTerreno(e, DC); e.perg = null; igual(ativs(e, DC).length, 0, 'uma criatura (o Urso): não');
  e.perg = null; rato(e); e.perg = null; ok(ativs(e, DC).length > 0, 'duas: pode');
  ativar(e, DC, 1, miraObj(e, GB)); igual((objN(e, 0, GB).marc as any).shield, 1, 'o Urso tem o escudo'); ok(!(objN(e, 0, DC).marc as any).shield, 'saiu da Cidade');
});
prova(DC, 'controle: criaturas do oponente entrando não contam', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, DC]] }); jogaTerreno(e, DC); rato(e, 1); rato(e, 1); e.perg = null; igual(ativs(e, DC).length, 0, 'do oponente não conta');
});

// ── Overgrowth ──
const OG = 'Overgrowth';
const atvMana = (e: any, o: any, cor: string, j = 0) => { const fo = M.fontesDeMana(e, j).find((x: any) => x.id === o.id); ok(fo, o.n + ' é fonte'); const k = fo.pacotes.findIndex((p: any) => p[cor] >= 1); ok(k >= 0, cor + ' em ' + JSON.stringify(fo.pacotes)); M.ativarMana(e, j, o.id, fo.k, k); };
const montaOG = (j = 0) => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [1, 'Forest']], mao: [[0, OG]] });
  const alvo = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Forest' && o.ctrl === j)[j === 0 ? 2 : 0];
  conjura(e, OG, (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => (o.o ?? o.id) === alvo.id) : -1);
  return { e, alvo };
};
prova(OG, 'Enchant land; virar o terreno encantado para mana: o controlador dele ganha {G}{G} a mais (Floresta encantada dá GGG)', () => {
  const { e, alvo } = montaOG(); igual(objN(e, 0, OG)?.anexo?.id, alvo.id, 'presa na Floresta');
  alvo.virada = false; const r0 = e.jogs[0].reserva.G; atvMana(e, alvo, 'G'); resolveTudo(e); igual(e.jogs[0].reserva.G - r0, 3, 'GGG');
});
prova(OG, 'controle: na Floresta do oponente, quem ganha o {G}{G} é ele (o controlador do terreno), não eu', () => {
  const { e, alvo } = montaOG(1); igual(objN(e, 0, OG)?.anexo?.id, alvo.id, 'na Floresta dele');
  alvo.virada = false; const r1 = e.jogs[1].reserva.G, r0 = e.jogs[0].reserva.G; atvMana(e, alvo, 'G', 1); resolveTudo(e);
  igual([e.jogs[1].reserva.G - r1, e.jogs[0].reserva.G - r0], [3, 0], 'ele recebe');
});

// ── Endrek Sahr, Master Breeder ──
const ES = 'Endrek Sahr, Master Breeder';
prova(ES, 'Whenever you cast a creature spell, create X 1/1 black Thrull tokens, X = valor de mana (Gigante de 4: quatro Thrulls)', () => {
  const e = cena({ campo: [[0, ES], ...terrenos(4, 0, 'Mountain')], mao: [[0, HG]] }); conjura(e, HG);
  const t = fichas(e, 0, 'Thrull'); igual(t.length, 4, 'quatro'); ok(t.every((o: any) => pt(e, o)[0] === 1 && pt(e, o)[1] === 1), '1/1'); ok(M.coresEntre(e, [t[0]]).includes('B'), 'pretas');
});
prova(ES, 'controle: mágica que não é criatura não dispara (Bolt: nenhum Thrull)', () => {
  const e = cena({ campo: [[0, ES], [0, 'Mountain']], mao: [[0, LB]] }); conjura(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(fichas(e, 0, 'Thrull').length, 0);
});
prova(ES, 'When you control seven or more Thrulls, sacrifice Endrek Sahr (3 + Gigante = 7: vai ao cemitério; com 6 fica)', () => {
  const thr = (e: any, n: number) => { for (let i = 0; i < n; i++) M.criarFicha(e, 0, { nome: 'Thrull', pt: [1, 1], cores: 'B', tipos: ['Creature'], sub: ['Thrull'] } as any); };
  const f = cena({ campo: [[0, ES], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); thr(f, 4); conjura(f, GB); igual(fichas(f, 0, 'Thrull').length, 6); ok(noCampo(f, 0).includes(ES), 'com seis fica');
  const e = cena({ campo: [[0, ES], ...terrenos(4, 0, 'Mountain')], mao: [[0, HG]] }); thr(e, 3); conjura(e, HG); resolveTudo(e);
  igual(fichas(e, 0, 'Thrull').length, 7); ok(!noCampo(e, 0).includes(ES), 'sacrificado'); ok(naZona(e, 0, 'cemiterio').includes(ES), 'no cemitério');
});

// ── Nesting Dovehawk ──
const ND = 'Nesting Dovehawk';
prova(ND, 'Flying; no início do combate do seu turno, popular (cópia do Soldado) e a ficha que entra põe +1/+1 nele', () => {
  const e = cena({ campo: [[0, ND]] }); const d = objN(e, 0, ND); ok(M.temKw(e, d, 'voar'), 'voa'); igual(pt(e, d), [2, 2]);
  M.criarFicha(e, 0, { nome: 'Soldier', pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Soldier'] } as any);
  ate(e, 'atacar'); igual(fichas(e, 0, 'Soldier').length, 2, 'populou'); igual(mais1(d), 2, 'duas fichas entraram (a criada e a cópia): +2');
});
prova(ND, 'controle: ficha do oponente entrando não dá marcador; criatura não-ficha minha também não', () => {
  const e = cena({ campo: [[0, ND]], mao: [[0, GB]] }); const d = objN(e, 0, ND);
  M.criarFicha(e, 1, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'] } as any); e.por(0, GB); M.avancar(e); resolveTudo(e); igual(mais1(d), 0);
});

// ── Norn's Choirmaster ──
const NC = "Norn's Choirmaster";
const prolif = (e: any, o: any) => (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((x: any) => x.id === o.id && !x.marcado) : -1;
prova(NC, 'Flying, first strike; 5/4', () => {
  const e = cena({ campo: [[0, NC]] }); const n = objN(e, 0, NC); ok(M.temKw(e, n, 'voar') && M.temKw(e, n, 'primeiroAtaque')); igual(pt(e, n), [5, 4]);
});
prova(NC, 'Whenever a commander you control enters, proliferate (o Urso com +1/+1 vai a 2)', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, NC], [0, GB]] }); const u = objN(e, 0, GB); u.marc = { '+1/+1': 1 } as any;
  const c = e.por(0, 'Sram, Senior Edificer', { zona: 'mao' }); c.cmd = true; M.mover(e, c.id, 'campo'); M.avancar(e); resolveTudo(e, prolif(e, u));
  igual(mais1(u), 2, 'proliferou');
});
prova(NC, 'Whenever a commander you control attacks, proliferate', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, NC], [0, GB]] }); const u = objN(e, 0, GB); u.marc = { '+1/+1': 1 } as any;
  const c = e.por(0, 'Sram, Senior Edificer'); c.cmd = true; c.doente = false; e.perg = null;
  ate(e, 'atacar'); atacaCom(e, c); fecha(e, 'atacar'); resolveTudo(e, prolif(e, u)); igual(mais1(u), 2, 'proliferou no ataque');
});
prova(NC, 'controle: criatura que não é comandante entrando ou atacando não prolifera', () => {
  const e = cena({ campo: [[0, NC], [0, GB]] }); const u = objN(e, 0, GB); u.marc = { '+1/+1': 1 } as any;
  e.por(0, HG); M.avancar(e); resolveTudo(e, prolif(e, u)); ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); resolveTudo(e, prolif(e, u)); igual(mais1(u), 1);
});

// ── World at War ──
const WW = 'World at War';
const combates = (e: any) => { const n0 = e.turno.n; let c = 0, ant = ''; for (let g = 0; g < 120 && e.turno.n === n0; g++) { if (e.turno.passo === 'inicioCombate' && ant !== 'inicioCombate') c++; ant = e.turno.passo; if (!e.perg) { M.avancar(e, (x: any) => x.turno.passo !== ant || x.turno.n !== n0 || !!x.perg); continue; } const p = e.perg; if (p.tipo === 'atacar' && p.j === 0) { M.responder(e, p.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo !== ant || !!x.perg); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), (x: any) => x.turno.passo !== ant || !!x.perg); } return c; };
prova(WW, 'conjurada na 2ª fase principal: há um combate adicional (e uma principal adicional) neste turno; rebote: vai ao exílio', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, WW]], passo: 'principal2' }); conjura(e, WW);
  ok(naZona(e, 0, 'exilio').includes(WW), 'rebote: exilada'); igual(combates(e), 1, 'um combate a mais depois da 2ª principal');
});
prova(WW, 'controle: sem a mágica, depois da 2ª principal não há combate', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), passo: 'principal2' }); igual(combates(e), 0);
});

// ── Gríma, Saruman's Footman ──
const GR = "Gríma, Saruman's Footman";
prova(GR, "Gríma can't be blocked", () => {
  const e = cena({ campo: [[0, GR, { obj: { doente: false } }], [1, SA]] }); const g = objN(e, 0, GR);
  ok(!M.podeBloquear(e, objN(e, 1, SA), g), 'o Anjo não bloqueia');
});
prova(GR, 'dano de combate ao jogador: ele exila do topo até um instantâneo/feitiço; posso conjurá-lo de graça; o resto vai ao fundo', () => {
  const e = cena({ campo: [[0, GR, { obj: { doente: false } }]] }); e.por(1, LB, { zona: 'grimorio' }); e.por(1, GB, { zona: 'grimorio' }); e.por(1, HG, { zona: 'grimorio' });
  const g1 = e.jogs[1].zonas.grimorio.length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GR)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : (p.tipo === 'sim' || p.tipo === 'talvez') ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : -1);
  igual(vida(e, 1), 40 - 1 - 3, '1 do Gríma + 3 do Bolt conjurado de graça');
  ok(naZona(e, 1, 'cemiterio').includes(LB), 'o Bolt foi conjurado e foi ao cemitério do dono');
  igual(naZona(e, 1, 'exilio'), [], 'nada fica no exílio'); igual(e.jogs[1].zonas.grimorio.length, g1 - 1, 'as outras duas voltaram (ao fundo)');
  const z = e.jogs[1].zonas.grimorio; ok([HG, GB].every(n => z.slice(0, 2).map((i: number) => e.objs[i].n).includes(n)) || [HG, GB].every(n => z.slice(-2).map((i: number) => e.objs[i].n).includes(n)), 'no fundo');
});
