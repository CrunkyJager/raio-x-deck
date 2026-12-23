// src/motor/testes/prova/mesa-spirit23-32.test.ts — SPIRITSEER nuvem 23/12: cartas novas (populares do EDHREC sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte, conj, resolvePilha } from './ajuda';
const GB = 'Grizzly Bears';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const kwDe = (e: any, o: any) => JSON.stringify(M.dadoDe(e, o).kw || []);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);

// ── Yargle and Multani ──
const YM = 'Yargle and Multani';
prova(YM, '{3}{B}{B}{G} Sapo Espírito Elemental lendário 18/6, sem habilidades', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Forest'], ...terrenos(3, 0, 'Wastes')], mao: [[0, YM]] }); conjura(e, YM);
  const o = objN(e, 0, YM); ok(o, 'entrou'); igual(pt(e, o), [18, 6]); igual(M.dadoDe(e, o).kw || [], []);
  ok(M.dadoDe(e, o).super.includes('Legendary')); ok(['Frog', 'Spirit', 'Elemental'].every(s => M.dadoDe(e, o).sub.includes(s)));
});

// ── Scheming Silvertongue // Sign in Blood ──
const SS = 'Scheming Silvertongue';
const copiaPrep = (e: any, j = 0) => e.jogs[j].zonas.exilio.find((id: number) => e.objs[id].copiaPrep);
prova(SS, 'voar e vínculo com a vida; não entra preparada', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes']], mao: [[0, SS]] }); conjura(e, SS); const o = objN(e, 0, SS);
  igual(pt(e, o), [1, 3]); ok(kwDe(e, o).includes('voar') && kwDe(e, o).includes('vinculoVida')); ok(!o.preparada, 'não preparada');
});
prova(SS, 'na minha 2ª fase principal, se ganhei 2 ou mais de vida no turno, fica preparada (1 só não basta)', () => {
  const r = (q: number) => { const e = cena({ campo: [[0, SS]] }); M.ganharVida(e, 0, q); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); M.avancar(e); resolveTudo(e); return !!objN(e, 0, SS).preparada; };
  igual([r(1), r(2)], [false, true]);
});
prova(SS, 'preparada: a cópia de Sign in Blood ({B}{B}) faz o jogador alvo comprar 2 e perder 2', () => {
  const e = cena({ campo: [[0, SS], [0, 'Swamp'], [0, 'Swamp']] }); for (let i = 0; i < 3; i++) e.por(0, 'Wastes', { zona: 'grimorio' });
  M.ganharVida(e, 0, 2); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); M.avancar(e); resolveTudo(e);
  const cp = copiaPrep(e); ok(cp !== undefined, 'cópia no exílio'); const m = e.jogs[0].zonas.mao.length, v = e.jogs[0].vida;
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === cp);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  igual(e.jogs[0].zonas.mao.length - m, 2, 'comprou 2'); igual(v - e.jogs[0].vida, 2, 'perdeu 2'); ok(!objN(e, 0, SS).preparada, 'despreparada');
});

// ── Memory Lapse (o topo do grimório fica em falta) ──
const ML = 'Memory Lapse';
prova(ML, 'Counter target spell: anula o Lightning Bolt do oponente', () => {
  const e = cena({ campo: [...terrenos(2), [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt']] });
  e.por(1, ML, { zona: 'mao' }); const v = e.jogs[1].vida; M.avancar(e); conj(e, 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === ML); resolveTudo(e);
  igual(v - e.jogs[1].vida, 0, 'Bolt anulado'); ok(naZona(e, 1, 'cemiterio').includes(ML));
});

// ── Lyse Hext ──
const LH = 'Lyse Hext', OP = 'Opt';
prova(LH, 'mágica não-criatura custa {1} a menos (Divination com {1}{U}; sem ela não)', () => {
  const e = cena({ campo: [[0, LH], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Divination']] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Divination'), 'Divination com 2');
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, 'Divination']] }); M.avancar(f);
  ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Divination'), 'controle: sem a Lyse, 2 manas não pagam {2}{U}');
});
prova(LH, 'proeza +1/+1; com duas mágicas não-criatura no turno ganha golpe duplo (uma só não)', () => {
  const e = cena({ campo: [[0, LH], ...terrenos(2, 0, 'Island')], mao: [[0, OP], [0, OP]] }); for (let i = 0; i < 4; i++) e.por(0, 'Wastes', { zona: 'grimorio' });
  const o = objN(e, 0, LH); ok(!M.temKw(e, o, 'golpeDuplo'));
  conjura(e, OP); igual(pt(e, o), [3, 3], 'proeza'); ok(!M.temKw(e, o, 'golpeDuplo'), 'uma mágica: sem golpe duplo');
  conjura(e, OP); igual(pt(e, o), [4, 4]); ok(M.temKw(e, o, 'golpeDuplo'), 'duas: golpe duplo');
});

// ── Solar Transformer ──
const ST = 'Solar Transformer';
prova(ST, 'entra virado e me dá 3 de energia', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, ST]] }); conjura(e, ST); const o = objN(e, 0, ST);
  ok(o.virada, 'virado'); igual(e.jogs[0].marc.energy, 3);
});
prova(ST, '{T}: {C}; {T} + 1 energia: mana de qualquer cor (sem energia só incolor)', () => {
  const e = cena({ campo: [[0, ST]], mao: [[0, 'Llanowar Elves']] }); e.jogs[0].marc = { energy: 1 }; M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && o.k === 1 && o.escolha === 4); conjura(e, 'Llanowar Elves');
  ok(noCampo(e, 0).includes('Llanowar Elves'), 'pagou {G} com a energia'); igual(e.jogs[0].marc.energy || 0, 0, 'gastou 1');
  const f = cena({ campo: [[0, ST]], mao: [[0, 'Llanowar Elves'], [0, 'Ornithopter']] }); M.avancar(f);
  ok(!f.perg.ops.some((o: any) => o.a === 'manaEsc'), 'sem energia só {C}');
  conjura(f, 'Ornithopter'); ok(noCampo(f, 0).includes('Ornithopter'), 'incolor serve para genérico');
});

// ── Gogo, Master of Mimicry ("can't be copied" fica em falta) ──
const GG = 'Gogo, Master of Mimicry', PP = 'Prodigal Pyromancer';
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoPilha = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].zona === 'pilha') : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const gogo = (manas: number, xEsc: (p: any) => number) => {
  const e = cena({ campo: [[0, GG, { obj: { doente: false } }], [0, PP, { obj: { doente: false } }], ...terrenos(manas, 0, 'Wastes'), [1, 'Plains']] }); const v0 = e.jogs[1].vida;
  M.avancar(e); ativa(e, PP); for (let k = 0; e.perg && e.perg.tipo === 'alvo' && k < 4; k++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1), (x: any) => !!x.perg && x.perg.tipo === 'acao');
  ok(e.pilha.length >= 1, 'habilidade na pilha'); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === GG); resolveTudo(e, ou(xEsc, alvoPilha(e), alvoJ(1)));
  return [v0 - e.jogs[1].vida, !!objN(e, 0, GG).virada];
};
prova(GG, '{X}{X},{T}: copia minha habilidade ativada X vezes (X=1 com {2}: 1 de dano vira 2; X=2 com {4}: vira 3)', () => {
  igual(gogo(2, (p: any) => p.tipo === 'x' ? 0 : -1), [2, true], 'X=1');
  igual(gogo(4, (p: any) => p.tipo === 'x' ? 0 : -1), [3, true], 'X=2');
});
prova(GG, 'X não pode ser 0: sem mana a ativação não acontece', () => {
  const e = cena({ campo: [[0, GG, { obj: { doente: false } }], [0, PP, { obj: { doente: false } }], [1, 'Plains']] }); M.avancar(e); ativa(e, PP);
  for (let k = 0; e.perg && e.perg.tipo === 'alvo' && k < 4; k++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1), (x: any) => !!x.perg && x.perg.tipo === 'acao');
  if (!e.perg) M.avancar(e); const v = e.jogs[1].vida; const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === GG);
  if (k >= 0) respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === GG); resolveTudo(e); igual([v - e.jogs[1].vida, !!objN(e, 0, GG).virada], [1, false], 'X=0: não ativa (só o dano original, Gogo desvirado)');
});

// ── Thundermane Dragon (o ímpeto da criatura conjurada do topo fica em falta) ──
const TD = 'Thundermane Dragon';
prova(TD, 'voar; conjura criatura de poder 4+ do topo do grimório (Hill Giant 3/3 não; Colossal Dreadmaw 6/6 sim)', () => {
  const r = (n: string) => { const e = cena({ campo: [[0, TD], ...terrenos(6, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest'], [0, 'Mountain']] }); e.por(0, n, { zona: 'grimorio' });
    ok(M.temKw(e, objN(e, 0, TD), 'voar')); M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };
  igual([r('Hill Giant'), r('Colossal Dreadmaw')], [false, true]);
});
prova(TD, 'conjurar o Colossal Dreadmaw do topo põe ele no campo', () => {
  const e = cena({ campo: [[0, TD], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']] }); e.por(0, 'Colossal Dreadmaw', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Colossal Dreadmaw'); resolveTudo(e); ok(noCampo(e, 0).includes('Colossal Dreadmaw'));
});

// ── Phyrexian Triniform ──
const PT = 'Phyrexian Triniform';
prova(PT, 'quando morre, cria três fichas 3/3 incolores Golem Phyrexiano artefato criatura', () => {
  const e = cena({ campo: [[0, PT]], mao: [[0, 'Murder']] }); M.mover(e, objN(e, 0, PT).id, 'cemiterio'); M.avancar(e); resolveTudo(e);
  const fs = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.ficha);
  igual(fs.length, 3); ok(fs.every((o: any) => M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.poder(e, o) === 3 && M.resistencia(e, o) === 3 && M.dadoDe(e, o).sub.includes('Golem')));
  igual(M.coresEntre(e, fs), []);
});
prova(PT, 'bis {12}: do cemitério (o card é exilado), cópia com ímpeto por oponente, sacrificada no final (e morre: 3 Golems); 11 manas não', () => {
  const r = (n: number) => { const e = cena({ campo: terrenos(n, 0, 'Wastes') }); e.por(0, PT, { zona: 'cemiterio' }); M.avancar(e);
    const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === PT); if (k < 0) return [0, 0];
    const copia = (x: any) => x.campo.map((i: number) => x.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === PT);
    M.responder(e, k, (x: any) => copia(x).length > 0); const c = copia(e); ok(c.every((o: any) => M.temKw(e, o, 'pressa')), 'ímpeto');
    ok(naZona(e, 0, 'exilio').includes(PT), 'card exilado'); const nC = c.length; resolveTudo(e); andaAte(e, 'limpeza', semBloqueio()); ok(!copia(e).length, 'sacrificada');
    return [nC, noCampo(e, 0).filter(x => x === 'Phyrexian Golem Token').length]; };
  igual([r(11), r(12)], [[0, 0], [1, 3]]);
});

// ── Malcolm, Keen-Eyed Navigator ──
const MK = 'Malcolm, Keen-Eyed Navigator';
const tesouros = (e: any) => noCampo(e, 0).filter(n => n === 'Treasure').length;
prova(MK, 'voar, parceiro; quando Piratas meus causam dano a oponente: um Tesouro por oponente ferido', () => {
  const e = cena({ campo: [[0, MK, { obj: { doente: false } }]] }); const o = objN(e, 0, MK); ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'parceiro'));
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(tesouros(e), 1);
});
prova(MK, 'controle: criatura que não é Pirata não dá Tesouro', () => {
  const e = cena({ campo: [[0, MK], [0, GB, { obj: { doente: false } }]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(tesouros(e), 0);
});

// ── Tenuous Truce (atacar planeswalker do encantado fica em falta) ──
const TT = 'Tenuous Truce';
const trucePosta = (cfg: any = {}) => { const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], ...(cfg.campo || [])], mao: [[0, TT]] }); for (let i = 0; i < 4; i++) { e.por(0, 'Wastes', { zona: 'grimorio' }); e.por(1, 'Wastes', { zona: 'grimorio' }); }
  conjura(e, TT, alvoJ(1)); ok(noCampo(e, 0).includes(TT), 'Aura no campo'); return e; };
prova(TT, 'no final do turno do encantado, eu e ele compramos uma (no meu final não)', () => {
  const e = trucePosta(); const m0 = [e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length];
  andaAte(e, 'limpeza'); igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], m0, 'meu turno: nada');
  const pr = (x: any) => x.turno.ativo === 1 && x.turno.passo === 'limpeza';
  for (let g = 0; g < 400 && !pr(e); g++) { if (!e.perg) M.avancar(e, pr); else M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, e.perg), pr); }
  igual([e.turno.ativo, e.turno.passo], [1, 'limpeza']);
  igual(e.jogs[0].zonas.mao.length - m0[0], 1, 'eu comprei 1'); ok(e.jogs[1].zonas.mao.length - m0[1] >= 1, 'ele comprou (mais a compra do turno)');
});
prova(TT, 'quando eu ataco o encantado, a Aura é sacrificada', () => {
  const e = trucePosta({ campo: [[0, GB, { obj: { doente: false } }]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); ok(naZona(e, 0, 'cemiterio').includes(TT));
});
