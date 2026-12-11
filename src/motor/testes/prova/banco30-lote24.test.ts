// src/motor/testes/prova/banco30-lote24.test.ts — T69 lote 24: banco de 30 por frequência (artefatos: tutores, Thopters, Urza,
// Daretti, Master Transmuter, Mystic Forge, improvisar/afinidade; cemitério: Emry, Ripples of Undeath, Shigeki, Afterlife from the
// Loam, Awaken the Honored Dead; triomes; Season of the Burrow, Mutational Advantage).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, andaAte, mais1 } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;   // X vem em ordem decrescente: 0 = o maior que cabe
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-1)].n;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const artefatos = (n: number) => terrenos(n, 0, 'Darksteel Citadel');

// ---------- triomes ----------
for (const [t, cs] of [['Indatha Triome', 'WBG'], ['Ketria Triome', 'GUR'], ['Raugrin Triome', 'URW']] as const) {
  prova(t, `entra virado; {${cs[0]}}, {${cs[1]}} ou {${cs[2]}}`, () => {
    const e = cena({ mao: [[0, t]] }); jogaTerreno(e, t); const o = objN(e, 0, t); ok(o.virada, 'entra virado');
    o.virada = false; ok(tem(pacotes(e, o), ...cs.split('')), cs);
  });
  prova(t, 'ciclagem {3}', () => {
    const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, t]] }); ciclar(e, t); igual(naZona(e, 0, 'cemiterio'), [t]); igual(mao(e), 1);
  });
}

// ---------- tutores de artefato ----------
prova('Enlightened Tutor', 'busca artefato ou encantamento e põe no topo do grimório', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, 'Enlightened Tutor']] }); noGrim(e, 'Sol Ring'); noGrim(e, 'Forest');
  joga(e, 'Enlightened Tutor', pega(e, 'Sol Ring')); igual(topo(e), 'Sol Ring'); igual(mao(e), 0, 'não vai para a mão');
});
prova('Fabricate', 'busca um artefato e põe na mão', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Fabricate']] }); noGrim(e, 'Sol Ring');
  joga(e, 'Fabricate', pega(e, 'Sol Ring')); igual(naZona(e, 0, 'mao'), ['Sol Ring']);
});
prova('Whir of Invention', 'X=2 com 5 ilhas: artefato de VM ≤ 2 vai ao campo', () => {
  const e = cena({ campo: terrenos(5, 0, 'Island'), mao: [[0, 'Whir of Invention']] }); noGrim(e, 'Mind Stone');
  joga(e, 'Whir of Invention', ou(xMax, pega(e, 'Mind Stone'))); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone no campo');
});
reprovada('Whir of Invention', 'improvisar: X=2 pago virando 2 artefatos; artefato de VM ≤ 2 vai ao campo', 'com 3 ilhas + 2 Ornithopter o X não é perguntado (sai 0): improvisar não entra no cálculo do X (pedido ao WRAITHSEER)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [[0, 'Whir of Invention']] }); noGrim(e, 'Mind Stone');
  ok(podeConjurar(e, 'Whir of Invention'), 'cabe com 3 ilhas + 2 artefatos');
  joga(e, 'Whir of Invention', ou(xMax, pega(e, 'Mind Stone'))); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone no campo');
});
prova('Whir of Invention', 'X menor que o VM: o artefato não pode vir', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Whir of Invention']] }); noGrim(e, 'Mind Stone');
  joga(e, 'Whir of Invention', ou(xMax, pega(e, 'Mind Stone'))); ok(!noCampo(e, 0).includes('Mind Stone'), 'X=0: Mind Stone (VM 2) fica');
});

// ---------- afinidade / improvisar ----------
prova('Thoughtcast', 'afinidade: com 4 artefatos custa {U}; compra 2', () => {
  const e = cena({ campo: [...artefatos(4), [0, 'Island']], mao: [[0, 'Thoughtcast']] }); joga(e, 'Thoughtcast'); igual(mao(e), 2);
  const s = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, 'Thoughtcast']] }); ok(!podeConjurar(s, 'Thoughtcast'), 'sem artefatos, 4 ilhas não pagam {4}{U}');
});
prova('Organic Extinction', 'improvisar; destrói toda criatura que não é artefato', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(8, 0, 'Ornithopter'), [1, 'Grizzly Bears'], [1, 'Ornithopter']], mao: [[0, 'Organic Extinction']] });   // 8 Ornithopter: só improvisar paga
  joga(e, 'Organic Extinction'); ok(!noCampo(e, 1).includes('Grizzly Bears'), 'urso morreu'); ok(noCampo(e, 1).includes('Ornithopter'), 'Ornithopter fica');
});
prova('Emry, Lurker of the Loch', 'afinidade: com 2 artefatos custa {U}; ao entrar moe 4', () => {
  const e = cena({ campo: [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Island']], mao: [[0, 'Emry, Lurker of the Loch']] }); const g0 = grim(e);
  joga(e, 'Emry, Lurker of the Loch'); ok(noCampo(e, 0).includes('Emry, Lurker of the Loch'), 'no campo'); igual(grim(e), g0 - 4, 'moeu 4');
});
prova('Emry, Lurker of the Loch', '{T}: escolhe artefato do cemitério; pode conjurá-lo neste turno', () => {
  const e = cena({ campo: [[0, 'Emry, Lurker of the Loch'], [0, 'Wastes']] }); noCemit(e, 'Sol Ring');
  M.avancar(e); ativa(e, 'Emry, Lurker of the Loch'); resolveTudo(e, pega(e, 'Sol Ring')); ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring do cemitério');
  joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'), 'no campo');
});

// ---------- reanimar artefato ----------
prova('Trash for Treasure', 'custo extra: sacrifica um artefato; devolve artefato do cemitério ao campo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [0, 'Ornithopter']], mao: [[0, 'Trash for Treasure']] }); noCemit(e, 'Sol Ring');
  joga(e, 'Trash for Treasure', ou(pega(e, 'Ornithopter'), pega(e, 'Sol Ring'))); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou');
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificou o Ornithopter');
});
prova('Daretti, Scrap Savant', '−2: sacrifica um artefato e devolve artefato do cemitério ao campo', () => {
  const e = cena({ campo: [[0, 'Daretti, Scrap Savant'], [0, 'Ornithopter']] }); noCemit(e, 'Sol Ring');
  M.avancar(e); ativa(e, 'Daretti, Scrap Savant', 1); resolveTudo(e, ou(pega(e, 'Ornithopter'), pega(e, 'Sol Ring')));
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou'); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificou');
});
reprovada('Daretti, Scrap Savant', '+2: descarta até duas e compra o mesmo tanto', 'descarta as duas mas não compra nenhuma (mão fica vazia) (pedido ao WRAITHSEER)', () => {
  const e = cena({ campo: [[0, 'Daretti, Scrap Savant']], mao: [[0, 'Forest'], [0, 'Island']] }); const g0 = grim(e);
  M.avancar(e); ativa(e, 'Daretti, Scrap Savant', 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.zona === 'mao' || o.a === 'pronto'));
  const n = g0 - grim(e); igual(mao(e), 2, 'mão do mesmo tamanho'); igual(naZona(e, 0, 'cemiterio').length, n, 'comprou o que descartou');
});

// ---------- Thopters e fichas de artefato ----------
prova('Efficient Construction', 'você conjura artefato: ficha Thopter 1/1 artefato que voa', () => {
  const e = cena({ campo: [[0, 'Efficient Construction']], mao: [[0, 'Ornithopter']] }); joga(e, 'Ornithopter');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'voar') && M.temTipo(e, f[0], 'Artifact'), 'artefato que voa');
});
prova('Stridehangar Automaton', 'ficha de artefato criada: mais uma Thopter 1/1; Thopters +1/+1', () => {
  const e = cena({ campo: [[0, 'Efficient Construction'], [0, 'Stridehangar Automaton']], mao: [[0, 'Ornithopter']] }); joga(e, 'Ornithopter');
  const f = fichas(e); igual(f.length, 2, 'duas Thopters'); ok(f.every((o: any) => pt(e, o).join() === '2,2'), 'Thopters 2/2');
  igual(pt(e, objN(e, 0, 'Ornithopter')), [1, 3], 'Ornithopter é Thopter: 1/3');
});
prova('Thopter Spy Network', 'na sua manutenção, com artefato: ficha Thopter 1/1 que voa', () => {
  const e = cena({ campo: [[0, 'Thopter Spy Network'], [0, 'Sol Ring']], passo: 'final' }); e.turno.ativo = 1; andaAte(e, 'compra');
  const f = fichas(e); ok(f.length >= 1, 'criou ficha'); ok(M.temKw(e, f[0], 'voar'), 'voa');
  const s = cena({ campo: [[0, 'Thopter Spy Network']], passo: 'final' }); s.turno.ativo = 1; andaAte(s, 'compra'); igual(fichas(s).length, 0, 'sem artefato, nada');
});
prova('Weapons Manufacturing', 'artefato não-ficha seu entra: ficha Munitions', () => {
  const e = cena({ campo: [[0, 'Weapons Manufacturing'], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); joga(e, 'Sol Ring');
  const f = fichas(e); igual(f.map((o: any) => o.n), ['Munitions']); ok(M.temTipo(e, f[0], 'Artifact'), 'artefato');
});
prova('Marionette Apprentice', 'outra criatura ou artefato seu vai ao cemitério: cada oponente perde 1', () => {
  const e = cena({ campo: [[0, 'Marionette Apprentice'], [0, 'Ornithopter'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', pega(e, 'Ornithopter')); igual(e.jogs[1].vida, 39);
});
prova('Marionette Apprentice', 'fabricar 1: Servo 1/1 artefato ou um +1/+1', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, 'Marionette Apprentice']] }); joga(e, 'Marionette Apprentice');
  const m = objN(e, 0, 'Marionette Apprentice'); const f = fichas(e); ok(f.length === 1 || mais1(m) === 1, 'fabricou 1');
});
prova('Urza, Lord High Artificer', 'ao entrar: Construto 0/0 com +1/+1 por artefato seu', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Sol Ring']], mao: [[0, 'Urza, Lord High Artificer']] }); joga(e, 'Urza, Lord High Artificer');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2], 'Sol Ring + o próprio Construto');
});

// ---------- artefato do topo / da mão ----------
prova('Mystic Forge', 'conjura artefato e mágica incolor do topo do grimório', () => {
  const e = cena({ campo: [[0, 'Mystic Forge']] }); noGrim(e, 'Ornithopter'); ok(podeConjurar(e, 'Ornithopter'), 'Ornithopter do topo');
  joga(e, 'Ornithopter'); ok(noCampo(e, 0).includes('Ornithopter'), 'no campo');
  const s = cena({ campo: [[0, 'Mystic Forge'], [0, 'Forest']] }); noGrim(s, 'Llanowar Elves'); ok(!podeConjurar(s, 'Llanowar Elves'), 'criatura verde não');
});
prova('Mystic Forge', '{T}, 1 de vida: exila o topo', () => {
  const e = cena({ campo: [[0, 'Mystic Forge']] }); noGrim(e, 'Forest'); M.avancar(e); ativa(e, 'Mystic Forge'); resolveTudo(e);
  igual(e.jogs[0].vida, 39); ok(naZona(e, 0, 'exilio').includes('Forest'), 'exilou');
});
prova('Master Transmuter', '{U}, {T}, devolve um artefato seu à mão: põe artefato da mão no campo', () => {
  const e = cena({ campo: [[0, 'Master Transmuter'], [0, 'Island'], [0, 'Ornithopter']], mao: [[0, 'Myr Battlesphere']] });
  M.avancar(e); ativa(e, 'Master Transmuter'); resolveTudo(e, ou(sim, (p: any) => p.tipo === 'custo' ? pega(e, 'Ornithopter')(p) : pega(e, 'Myr Battlesphere')(p)));
  ok(noCampo(e, 0).includes('Myr Battlesphere'), 'Battlesphere no campo'); ok(naZona(e, 0, 'mao').includes('Ornithopter'), 'Ornithopter na mão');
});

// ---------- cemitério ----------
prova('Ripples of Undeath', 'na 1ª fase principal: moe 3; pode pagar {1} e 3 de vida e pegar uma delas', () => {
  const e = cena({ campo: [[0, 'Ripples of Undeath'], [0, 'Swamp']], passo: 'final' }); e.turno.ativo = 1;
  for (const n of ['Grizzly Bears', 'Forest', 'Island', 'Plains']) noGrim(e, n);   // Plains é a compra da etapa
  const f = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : pega(e, 'Grizzly Bears')(p);
  andaAte(e, 'compra'); M.avancar(e); resolveTudo(e, f);
  igual(naZona(e, 0, 'mao').sort(), ['Grizzly Bears', 'Plains'], 'pegou o urso'); igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Island'], 'moeu 3'); igual(e.jogs[0].vida, 37);
});
prova('Shigeki, Jukai Visionary', '{1}{G}, {T}, volta à mão: revela 4, terreno entra virado, o resto ao cemitério', () => {
  const e = cena({ campo: [[0, 'Shigeki, Jukai Visionary'], [0, 'Forest'], [0, 'Forest']] });
  for (const n of ['Forest', 'Grizzly Bears', 'Ornithopter', 'Lightning Bolt']) noGrim(e, n); const g0 = grim(e);
  M.avancar(e); ativa(e, 'Shigeki, Jukai Visionary'); resolveTudo(e, ou(sim, (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Forest' && e.objs[i].zona !== 'campo'))));
  ok(naZona(e, 0, 'mao').includes('Shigeki, Jukai Visionary'), 'Shigeki voltou à mão'); igual(grim(e), g0 - 4);
  igual(noCampo(e, 0).filter(n => n === 'Forest').length, 3, 'Forest entrou'); igual(naZona(e, 0, 'cemiterio').length, 3, '3 no cemitério');
});
prova('Afterlife from the Loam', 'escavar; criatura do cemitério de cada jogador vem para o seu campo, como Zumbi', () => {
  const e = cena({ campo: terrenos(8, 0, 'Swamp'), mao: [[0, 'Afterlife from the Loam']] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Hill Giant', 1);
  joga(e, 'Afterlife from the Loam', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && ['Grizzly Bears', 'Hill Giant'].includes(e.objs[o.o].n)) : -1);
  const c = noCampo(e, 0); ok(c.includes('Grizzly Bears') && c.includes('Hill Giant'), 'os dois no seu campo: ' + c);
  ok((M.dadoDe(e, objN(e, 0, 'Hill Giant')).sub || []).includes('Zombie'), 'Zumbi');
});
prova('Awaken the Honored Dead', 'capítulo I: destrói permanente alvo que não é terreno', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Island'], [1, 'Sol Ring']], mao: [[0, 'Awaken the Honored Dead']] });
  joga(e, 'Awaken the Honored Dead', pega(e, 'Sol Ring', 1)); ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído');
});

// ---------- mágicas ----------
prova('Mutational Advantage', 'permanentes com marcador: resistência a magia e indestrutível; proliferar', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Mutational Advantage']] });
  const u = objN(e, 0, 'Grizzly Bears'); u.marc = { '+1/+1': 1 } as any;
  joga(e, 'Mutational Advantage', (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.id === u.id) : -1);
  igual(mais1(u), 2, 'proliferou'); ok(M.temKw(e, u, 'indestrutivel'), 'indestrutível');
});
prova('Season of the Burrow', 'até 5 patas: cinco fichas Coelho 1/1', () => {
  const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, 'Season of the Burrow']] });
  joga(e, 'Season of the Burrow', (p: any) => p.tipo === 'modo' || p.tipo === 'modos' ? Math.max(0, p.ops.findIndex((o: any) => o.m === 0)) : -1);
  const f = fichas(e); igual(f.length, 5); ok(f.every((o: any) => pt(e, o).join() === '1,1'), '1/1');
});
