// src/motor/testes/prova/mesa-spirit23-50.test.ts — SPIRITSEER nuvem 23/12: cartas novas (EDHREC, mais jogadas sem arquivo). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, conj, mais1 } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const alvo = (id: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === id) : -1;
const fichas = (e: any, j: number) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const GB = 'Grizzly Bears';

// ── Nyxborn Hydra ──
const NH = 'Nyxborn Hydra';
prova(NH, 'conjurada normal ({X}{G}{G}, X=3): entra com 3 marcadores +1/+1, 3/4 com alcance e atropelar', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, NH]] });
  joga(e, NH, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 3 || o.x === 3) : -1);
  const h = objN(e, 0, NH); ok(h, 'entrou'); igual(mais1(h), 3); igual(pt(e, h), [3, 4]);
  ok(kw(e, h, 'alcance') && kw(e, h, 'atropelar'), 'alcance e atropelar');
});
prova(NH, 'concessão: vira Aura; a encantada ganha +1/+1 por marcador nesta Aura, alcance e atropelar', () => {
  const e = cena({ campo: [[0, GB]] }); const h = e.por(0, NH); const u = objN(e, 0, GB);
  h.marc = { '+1/+1': 2 }; h.anexo = { id: u.id, ts: u.ts }; h.concedida = true; e.vCamada = (e.vCamada || 0) + 1;
  igual(pt(e, u), [4, 4], '+2/+2 com 2 marcadores'); ok(kw(e, u, 'alcance') && kw(e, u, 'atropelar'), 'alcance e atropelar');
});

// ── Earthquake Dragon ──
const ED = 'Earthquake Dragon';
prova(ED, 'custa {X} a menos, X = valor de mana total dos meus Dragões (com um Dragão de 14, só {G})', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, ED]], mao: [[0, ED]] });
  joga(e, ED); igual(noCampo(e, 0).filter(n => n === ED).length, 2, 'conjurou o segundo com uma Floresta');
});
prova(ED, 'controle: sem Dragão, uma Floresta não basta; voar e atropelar 10/10', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, ED]] }); M.avancar(e);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ED), 'não dá para conjurar');
  const f = cena({ campo: [[0, ED]] }); const d = objN(f, 0, ED); igual(pt(f, d), [10, 10]); ok(kw(f, d, 'voar') && kw(f, d, 'atropelar'));
});
prova(ED, '{2}{G}, sacrifique um terreno: do cemitério volta para a mão', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, ED, { zona: 'cemiterio' }]], mao: [[0, 'Opt']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ED); resolveTudo(e);
  ok(naZona(e, 0, 'mao').includes(ED), 'na mão'); igual(noCampo(e, 0).filter(n => n === 'Forest').length, 3, 'três pagaram, uma foi sacrificada');
  igual(naZona(e, 0, 'cemiterio').filter(n => n === 'Forest').length, 1, 'uma Floresta sacrificada');
});

// ── Ulamog's Dreadsire ──
const UD = "Ulamog's Dreadsire";
prova(UD, '{T}: cria uma ficha 10/10 incolor Eldrazi; vigilância', () => {
  const e = cena({ campo: [[0, UD]], mao: [[0, 'Opt']] }); const d = objN(e, 0, UD); d.doente = false; d.entrouT = -1;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === UD); resolveTudo(e);
  const f = fichas(e, 0); igual(f.length, 1); igual(pt(e, f[0]), [10, 10]); ok(M.dadoDe(e, f[0]).sub.includes('Eldrazi'));
  ok(kw(e, d, 'vigilancia'), 'vigilância'); ok(kw(e, d, 'resguardo'), 'resguardo');
});

// ── Magus of the Moon ──
const MM = 'Magus of the Moon';
prova(MM, 'terrenos não básicos são Montanhas (perdem o resto); básicos não mudam', () => {
  const e = cena({ campo: [[0, MM], [1, 'Command Tower'], [1, 'Island']] });
  const t = objN(e, 1, 'Command Tower'), i = objN(e, 1, 'Island');
  ok(M.dadoDe(e, t).sub.includes('Mountain'), 'Torre é Montanha'); igual(M.dadoDe(e, i).sub, ['Island'], 'a Ilha básica fica');
  igual((M.dadoDe(e, t).atv || []).length, 1, 'só a habilidade de mana da Montanha');
});

// ── General's Enforcer ──
const GE = "General's Enforcer";
prova(GE, 'Humanos lendários meus são indestrutíveis (o Humano comum não; o do oponente não)', () => {
  const e = cena({ campo: [[0, GE], [0, 'Thalia, Guardian of Thraben'], [1, 'Thalia, Guardian of Thraben']] });
  const minha = objN(e, 0, 'Thalia, Guardian of Thraben'), dele = objN(e, 1, 'Thalia, Guardian of Thraben');
  ok(kw(e, minha, 'indestrutivel'), 'a minha'); ok(!kw(e, dele, 'indestrutivel'), 'a do oponente não'); ok(!kw(e, objN(e, 0, GE), 'indestrutivel'), 'ele mesmo não é lendário');
});
prova(GE, '{2}{W}{B}: exila carta alvo de um cemitério; se era criatura, ficha 1/1 branca Human Soldier', () => {
  const e = cena({ campo: [[0, GE], ...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Swamp'), [1, GB, { zona: 'cemiterio' }]], mao: [[0, 'Opt']] });
  const u = e.objs[e.jogs[1].zonas.cemiterio.find((id: number) => e.objs[id].n === GB)!];
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === GE); resolveTudo(e, alvo(u.id));
  ok(naZona(e, 1, 'exilio').includes(GB), 'exilada'); const f = fichas(e, 0); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]);
  ok(M.dadoDe(e, f[0]).sub.includes('Human') && M.dadoDe(e, f[0]).sub.includes('Soldier'));
});
prova(GE, 'controle: carta que não é criatura é exilada sem ficha', () => {
  const e = cena({ campo: [[0, GE], ...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Swamp'), [1, 'Lightning Bolt', { zona: 'cemiterio' }]], mao: [[0, 'Opt']] });
  const b = e.objs[e.jogs[1].zonas.cemiterio.find((id: number) => e.objs[id].n === "Lightning Bolt")!];
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === GE); resolveTudo(e, alvo(b.id));
  ok(naZona(e, 1, 'exilio').includes('Lightning Bolt')); igual(fichas(e, 0).length, 0);
});

// ── Scion of Oona ──
const SO = 'Scion of Oona';
prova(SO, 'outras Fadas minhas +1/+1 e com manto; ele mesmo não; Fada do oponente não; lampejo e voar', () => {
  const e = cena({ campo: [[0, SO], [0, 'Faerie Seer'], [1, 'Faerie Seer'], [0, GB]] });
  const s = objN(e, 0, SO), mf = objN(e, 0, 'Faerie Seer'), of = objN(e, 1, 'Faerie Seer');
  igual(pt(e, mf), [2, 2]); ok(kw(e, mf, 'manto'), 'manto'); igual(pt(e, of), [1, 1]); ok(!kw(e, of, 'manto'));
  igual(pt(e, s), [1, 1]); ok(!kw(e, s, 'manto'), 'ele mesmo não'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não é Fada');
  ok(kw(e, s, 'lampejo') && kw(e, s, 'voar'));
});

// ── Darksteel Reactor ──
const DR = 'Darksteel Reactor';
prova(DR, 'na minha manutenção posso pôr um marcador de carga; indestrutível', () => {
  const e = cena({ campo: [[0, DR]] }); const r = objN(e, 0, DR);
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'compra', (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(e.turno.ativo, 0); igual((r.marc as any)?.charge, 1, 'um marcador'); ok(kw(e, r, 'indestrutivel'));
});
prova(DR, 'com vinte marcadores de carga eu venço o jogo (com 19 não)', () => {
  const v = cena({ campo: [[0, DR, { obj: { marc: { charge: 19 } } }]] });
  M.avancar(v); resolveTudo(v); ok(!v.fim, '19 não vence');
  const e = cena({ campo: [[0, DR, { obj: { marc: { charge: 20 } } }]] });
  M.avancar(e); resolveTudo(e); ok(e.fim && (e.fim.vencedor === 0 || e.jogs[1].perdeu), 'venci: ' + JSON.stringify(e.fim));
});

// ── See Double ──
const SD = 'See Double';
prova(SD, 'modo 2: ficha que é cópia da criatura alvo', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, 'Hill Giant']], mao: [[0, SD]] }); const g = objN(e, 1, 'Hill Giant');
  joga(e, SD, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : alvo(g.id)(p));
  const f = fichas(e, 0); igual(f.length, 1); igual(M.dadoDe(e, f[0]).n, 'Hill Giant'); igual(pt(e, f[0]), [3, 3]);
});

// ── Rona ──
const RO = 'Rona, Herald of Invasion';
prova(RO, '{T}: compra uma, depois descarta uma', () => {
  const e = cena({ campo: [[0, RO]], mao: [[0, 'Opt']] }); const r = objN(e, 0, RO); r.doente = false; r.entrouT = -1;
  const m0 = e.jogs[0].zonas.mao.length, c0 = e.jogs[0].zonas.cemiterio.length;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === RO); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length, m0, 'comprou e descartou'); igual(e.jogs[0].zonas.cemiterio.length, c0 + 1);
});
prova(RO, 'quando conjuro uma mágica lendária, Rona desvira (a não lendária não)', () => {
  const e = cena({ campo: [[0, RO], [0, 'Forest'], [0, 'Wastes'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Thalia, Guardian of Thraben'], [0, GB]] }); const r = objN(e, 0, RO);
  r.virada = true; joga(e, GB); ok(r.virada, 'Urso não desvira'); joga(e, 'Thalia, Guardian of Thraben'); ok(!r.virada, 'desvirou');
});
prova(RO, '{5}{B/P}, só como feitiço: transforma em Rona, Tolarian Obliterator 5/5 com atropelar', () => {
  const e = cena({ campo: [[0, RO], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Opt']] }); const r = objN(e, 0, RO);
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === RO && e.perg.ops.filter((x: any) => x.a === 'ativar' && x.id === o.id).indexOf(o) === e.perg.ops.filter((x: any) => x.a === 'ativar' && x.id === o.id).length - 1);
  resolveTudo(e); igual(M.dadoDe(e, r).n, 'Rona, Tolarian Obliterator'); igual(pt(e, r), [5, 5]); ok(kw(e, r, 'atropelar'));
});

// ── Invigorate ──
const IV = 'Invigorate';
prova(IV, 'criatura alvo +4/+4 até o fim do turno (custo normal {2}{G})', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Forest'], [0, GB]], mao: [[0, IV]] }); const u = objN(e, 0, GB); const v1 = e.jogs[1].vida;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === IV && !!o.normal); resolveTudo(e, alvo(u.id));
  igual(pt(e, u), [6, 6]); igual(e.jogs[1].vida, v1, 'oponente não ganha vida');
});
prova(IV, 'com uma Floresta, de graça: um oponente ganha 3 de vida', () => {
  const e = cena({ campo: [[0, 'Forest', { obj: { virada: true } }], [0, GB]], mao: [[0, IV]] }); const u = objN(e, 0, GB); const v1 = e.jogs[1].vida;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === IV); resolveTudo(e, alvo(u.id));
  igual(pt(e, u), [6, 6]); igual(e.jogs[1].vida, v1 + 3, 'oponente +3');
});

// ── provas jogadas de ponta a ponta (concessão, cópia de mágica, resguardo) ──
const oponenteConjura = (e: any, nome: string, ilhas = 4, alvoDele = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    if (e.perg.j === 1 && e.perg.tipo !== 'acao') { const k = alvoDele(e.perg); M.responder(e, k >= 0 ? k : 0, (x: any) => x.pilha.length > 0); continue; }
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
prova(NH, 'conjurada com concessão {X}{G}{G} (X=2) numa criatura minha: Aura, a encantada +2/+2 com alcance e atropelar', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, GB]], mao: [[0, NH]] }); const u = objN(e, 0, GB);
  M.avancar(e); conj(e, NH); respE(e, (o: any) => o.a === 'opcao' && o.v?.concessao);
  resolveTudo(e, (p: any) => p.tipo === 'concessao' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === u.id) : p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2 || o.x === 2) : -1);
  const h = objN(e, 0, NH); ok(h && M.anexadoA(e, h) === u, 'anexada ao Urso'); ok(!M.temTipo(e, h, 'Creature'), 'Aura, não criatura');
  igual(mais1(h), 2, 'entrou com 2 marcadores'); igual(pt(e, u), [4, 4]); ok(kw(e, u, 'alcance') && kw(e, u, 'atropelar'));
});
prova(SD, 'modo 1: copia a mágica alvo (Divination do oponente: a cópia é minha, compro 2)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, SD]] }); oponenteConjura(e, 'Divination');
  const m0 = e.jogs[0].zonas.mao.length, sp = e.pilha[e.pilha.length - 1];
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === sp) : -1);
  igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2, 'comprei 2 pela cópia');
});
prova(SD, 'com um oponente de 8+ cartas no cemitério posso escolher os dois modos (com 7 não)', () => {
  const monta = (n: number) => { const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, 'Hill Giant']], mao: [[0, SD]] });
    for (let i = 0; i < n; i++) e.por(1, 'Island', { zona: 'cemiterio' }); oponenteConjura(e, 'Divination'); return e; };
  for (const [n, dois] of [[8, true], [7, false]] as const) {
    const e = monta(n), m0 = e.jogs[0].zonas.mao.length, sp = e.pilha[e.pilha.length - 1], g = objN(e, 1, 'Hill Giant'); let viuDois = false;
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD);
    resolveTudo(e, (p: any) => { if (p.tipo === 'modo') { const segundo = p.ops.some((o: any) => o.a === 'pronto'); if (segundo) viuDois = true; return p.ops.findIndex((o: any) => o.m === (segundo ? 1 : 0)); }
      if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o === sp || o.o === g.id); return -1; });
    if (dois) { ok(viuDois, 'ofereceu o segundo modo'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2); igual(fichas(e, 0).length, 1, 'e a ficha do Gigante'); }
    else { ok(!viuDois, 'com 7 não oferece o segundo'); igual(fichas(e, 0).length, 0, 'com 7: um modo só'); }
  }
});
prova(UD, 'resguardo — sacrificar permanente de valor de mana 1+: o oponente só com terrenos (vm 0) não paga e a mágica é anulada', () => {
  const e = cena({ campo: [[0, UD]] }); const d = objN(e, 0, UD);
  oponenteConjura(e, 'Unsummon', 1, (p: any) => p.ops.findIndex((o: any) => o.o === d.id)); resolveTudo(e);
  ok(noCampo(e, 0).includes(UD), 'ficou no campo'); ok(naZona(e, 1, 'cemiterio').includes('Unsummon'), 'Unsummon anulado');
});
