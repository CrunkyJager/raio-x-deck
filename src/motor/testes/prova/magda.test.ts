// src/motor/testes/prova/magda.test.ts — T69: cartas do deck planejamento/decks/magda.txt (prioridade do Felipe, 11/12).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, ate, atacaCom, fecha, andaAte, alvoJog } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sub = (e: any, o: any, t: string) => (M.dadoDe(e, o).sub || []).includes(t);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };

// ---------- Magda ----------
prova('Magda, Brazen Outlaw', 'outros Anões seus +1/+0; Anão seu fica virado: ficha de Tesouro', () => {
  const e = cena({ campo: [[0, 'Magda, Brazen Outlaw'], [0, 'Axgard Cavalry'], [0, 'Grizzly Bears']] }); const a = objN(e, 0, 'Axgard Cavalry');
  igual(pt(e, a), [3, 2], 'Anão +1/+0'); igual(pt(e, objN(e, 0, 'Magda, Brazen Outlaw')), [2, 1], 'ela mesma não'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'urso não');
  M.avancar(e); ativa(e, 'Axgard Cavalry'); resolveTudo(e, pega(e, 'Grizzly Bears')); ok(a.virada, 'virou'); igual(fichas(e).length, 1, 'Tesouro');
});
prova('Magda, Brazen Outlaw', 'atacar com ela (Anão vira): Tesouro', () => {
  const e = cena({ campo: [[0, 'Magda, Brazen Outlaw']] }); ataca(e, 'Magda, Brazen Outlaw'); igual(fichas(e).length, 1); igual(e.jogs[1].vida, 38);
});
prova('Magda, Brazen Outlaw', 'sacrifica cinco Tesouros: busca artefato no grimório e põe no campo', () => {
  const e = cena({ campo: [[0, 'Magda, Brazen Outlaw']] }); M.criarFichas(e, 0, { nome: 'Treasure' }, 5); e.por(0, 'Meteor Golem', { zona: 'grimorio' });
  ok(fichas(e).length === 5, '5 Tesouros: ' + fichas(e).length);
  M.avancar(e); ativa(e, 'Magda, Brazen Outlaw'); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, pega(e, 'Meteor Golem')(p)) : -1);
  igual(fichas(e).length, 0, 'sacrificou'); ok(noCampo(e, 0).includes('Meteor Golem'), 'Golem no campo');
});

// ---------- terrenos ----------
prova('Barbarian Ring', '{T}: {R} com 1 de dano em você; limiar: {R}, {T}, sacrifica: 2 de dano a qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Barbarian Ring']] }); ok(tem(pacotes(e, objN(e, 0, 'Barbarian Ring')), 'R'), 'R');
  const s = cena({ campo: [[0, 'Barbarian Ring'], [0, 'Mountain']] }); for (let i = 0; i < 7; i++) noCemit(s, 'Shock');
  M.avancar(s); ativa(s, 'Barbarian Ring'); resolveTudo(s, alvoJ(1)); igual(s.jogs[1].vida, 38, '2 de dano'); ok(!noCampo(s, 0).includes('Barbarian Ring'), 'sacrificado');
});
prova('Buried Ruin', '{T}: {C}; {2}, {T}, sacrifica: artefato do cemitério à mão', () => {
  const e = cena({ campo: [[0, 'Buried Ruin'], ...terrenos(2, 0, 'Wastes')] }); ok(tem(pacotes(e, objN(e, 0, 'Buried Ruin')), 'C'), 'C'); noCemit(e, 'Meteor Golem');
  M.avancar(e); ativa(e, 'Buried Ruin'); resolveTudo(e, pega(e, 'Meteor Golem')); ok(naZona(e, 0, 'mao').includes('Meteor Golem'), 'na mão');
});
prova('Kavaron, Memorial World', 'entra virado; {T}: {R}', () => {
  const e = cena({ mao: [[0, 'Kavaron, Memorial World']] }); const o = jogaTerreno(e, 'Kavaron, Memorial World'); ok(o.virada, 'virado'); o.virada = false; ok(tem(pacotes(e, o), 'R'), 'R');
});

// ---------- artefatos ----------
prova('Clock of Omens', 'vira dois artefatos seus desvirados: desvira artefato alvo', () => {
  const e = cena({ campo: [[0, 'Clock of Omens'], [0, 'Sol Ring', { virada: true }], [0, 'Mind Stone'], [0, 'Firdoch Core']] }); const s = objN(e, 0, 'Sol Ring');
  M.avancar(e); ativa(e, 'Clock of Omens'); resolveTudo(e, ou(pega(e, 'Sol Ring'), (p: any) => p.tipo === 'alvo' ? -1 : 0)); ok(!s.virada, 'Sol Ring desvirado');
  igual(e.campo.filter((id: number) => e.objs[id].virada).length, 2, 'dois artefatos virados para pagar');
});
prova('Cursed Mirror', '{T}: {R}; ao entrar pode virar cópia de criatura até o fim do turno, com ímpeto', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Cursed Mirror']] }); joga(e, 'Cursed Mirror', ou(sim, pega(e, 'Hill Giant', 1)));
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'virou criatura'); igual(pt(e, c), [3, 3]); ok(M.temKw(e, c!, 'pressa') || M.temKw(e, c!, 'impeto'), 'ímpeto');
  const s = cena({ campo: [[0, 'Cursed Mirror']] }); ok(tem(pacotes(s, objN(s, 0, 'Cursed Mirror')), 'R'), 'R');
});
prova('Firdoch Core', 'metamorfo; {T}: mana de qualquer cor; {4}: vira 4/4 artefato criatura', () => {
  const e = cena({ campo: [[0, 'Firdoch Core'], ...terrenos(4, 0, 'Wastes')] }); const f = objN(e, 0, 'Firdoch Core');
  ok(tem(pacotes(e, f), 'W', 'U', 'B', 'R', 'G'), 'qualquer cor'); ok(!M.temTipo(e, f, 'Creature'), 'não é criatura');
  M.avancar(e); ativa(e, 'Firdoch Core'); resolveTudo(e); ok(M.temTipo(e, f, 'Creature'), 'virou criatura'); igual(pt(e, f), [4, 4]);
});
prova("God-Pharaoh's Statue", 'sua etapa final: cada oponente perde 1', () => {
  const e = cena({ jogs: 3, campo: [[0, "God-Pharaoh's Statue"]] }); andaAte(e, 'limpeza'); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [39, 39, 40]);
});
reprovada("God-Pharaoh's Statue", 'mágicas dos oponentes custam {2} a mais (Shock com 2 Mountains não dá; com 3 dá)', 'com a Estátua o oponente ainda conjura Shock com 2 Mountains', () => {
  const pode = (est: boolean, n: number) => {
    const s = cena({ campo: [...(est ? [[0, "God-Pharaoh's Statue"]] : []), ...terrenos(n, 1, 'Mountain')], mao: [[1, 'Shock']] }); s.turno.ativo = 1; M.avancar(s);
    for (let g = 0; s.perg && g < 30; g++) { if (s.perg.j === 1 && s.perg.ops.some((o: any) => o.a === 'conjurar' && s.objs[o.id].n === 'Shock')) return true; M.responder(s, Math.max(0, s.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), (x: any) => x.turno.ativo !== 1); }
    return false;
  };
  ok(pode(false, 1), 'controle: sem Estátua, Shock com 1 Mountain'); ok(!pode(true, 2), 'com Estátua, 2 Mountains não bastam'); ok(pode(true, 3), 'com 3 sim');
});
reprovada('Maskwood Nexus', 'suas criaturas têm todo tipo; {3}, {T}: ficha Metamorfo 2/2 azul com metamorfo', 'Grizzly Bears com Nexus + Goblin King segue 2/2 (não vira Goblin)', () => {
  const e = cena({ campo: [[0, 'Maskwood Nexus'], [0, 'Grizzly Bears'], [0, 'Goblin King'], ...terrenos(3, 0, 'Wastes')] });
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'urso é Goblin: +1/+1 do Goblin King');
  M.avancar(e); ativa(e, 'Maskwood Nexus'); resolveTudo(e); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [3, 3], '2/2 Goblin +1/+1');
  const s = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Goblin King']] }); igual(pt(s, objN(s, 0, 'Grizzly Bears')), [2, 2], 'sem Nexus não');
});
prova('Metallic Mimic', 'escolhe tipo (Urso); outra criatura sua desse tipo entra com +1/+1; outra não', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, 'Metallic Mimic'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  joga(e, 'Metallic Mimic', (p: any) => p.tipo === 'tipoCriatura' || p.tipo === 'tipo' || p.tipo === 'escolher' ? Math.max(0, p.ops.findIndex((o: any) => JSON.stringify(o).includes('Bear'))) : -1);
  joga(e, 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'Urso entrou com +1/+1');
  joga(e, 'Llanowar Elves'); igual(pt(e, objN(e, 0, 'Llanowar Elves')), [1, 1], 'Elfo não');
});
prova('Meteor Golem', 'entra: destrói permanente não-terreno alvo de oponente', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Wastes'), [1, 'Sol Ring']], mao: [[0, 'Meteor Golem']] }); joga(e, 'Meteor Golem', pega(e, 'Sol Ring', 1));
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruído');
});
prova("Smuggler's Copter", 'voar; tripular 1 vira criatura; ataca: pode comprar e descartar', () => {
  const e = cena({ campo: [[0, "Smuggler's Copter"], [0, 'Llanowar Elves']] }); const c = objN(e, 0, "Smuggler's Copter"); ok(!M.temTipo(e, c, 'Creature'), 'não é criatura');
  M.avancar(e); ativa(e, "Smuggler's Copter"); resolveTudo(e, pega(e, 'Llanowar Elves')); ok(M.temTipo(e, c, 'Creature'), 'tripulado'); ok(M.temKw(e, c, 'voar'), 'voa');
  const g0 = e.jogs[0].zonas.grimorio.length; const c0 = e.jogs[0].zonas.cemiterio.length;
  ataca(e, "Smuggler's Copter", ou(sim, (p: any) => p.tipo === 'descartar' ? 0 : -1)); igual(e.jogs[1].vida, 37, '3 de dano');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'comprou'); igual(e.jogs[0].zonas.cemiterio.length, c0 + 1, 'descartou');
});

// ---------- mágicas ----------
prova('Shock', '2 de dano a qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Shock']] }); joga(e, 'Shock', pega(e, 'Grizzly Bears')); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'morreu');
  const s = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Shock']] }); joga(s, 'Shock', alvoJ(1)); igual(s.jogs[1].vida, 38);
});
prova('Seize the Spoils', 'descarta 1 como custo; compra 2 e cria Tesouro', () => {
  const e = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, 'Seize the Spoils'], [0, 'Shock']] }); const m0 = mao(e);
  joga(e, 'Seize the Spoils'); igual(mao(e), m0 - 2 + 2, 'mão'); ok(naZona(e, 0, 'cemiterio').includes('Shock'), 'Shock descartado'); igual(fichas(e).length, 1, 'Tesouro');
});
prova('Siege Smash', 'modo 1: destrói artefato alvo; modo 2: criatura alvo +3/+2 e atropelar', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Sol Ring']], mao: [[0, 'Siege Smash']] });
  joga(e, 'Siege Smash', ou((p: any) => p.tipo === 'modo' || p.tipo === 'escolher' ? 0 : -1, pega(e, 'Sol Ring', 1))); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruído');
  const s = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Siege Smash']] });
  joga(s, 'Siege Smash', ou((p: any) => p.tipo === 'modo' || p.tipo === 'escolher' ? 1 : -1, pega(s, 'Grizzly Bears'))); const b = objN(s, 0, 'Grizzly Bears');
  igual(pt(s, b), [5, 4]); ok(M.temKw(s, b, 'atropelar'), 'atropelar');
});

// ---------- cartas que entraram no banco depois (lote 2 da Magda) ----------
const shockComResposta = (e: any, resposta: string, f = (_p: any) => -1) => {
  M.avancar(e); conj(e, 'Shock'); alvoJog(e, 1); ok(e.pilha.length === 1 && e.perg && e.perg.j === 0, 'Shock na pilha e prioridade comigo');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === resposta); resolveTudo(e, ou(f, pega(e, 'Shock'), sim));
};
prova('Flare of Duplication', 'sacrifica criatura vermelha (não ficha) no lugar do custo: copia instantânea (Shock 2 + 2)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Hill Giant']], mao: [[0, 'Shock'], [0, 'Flare of Duplication']] });
  shockComResposta(e, 'Flare of Duplication', pega(e, 'Hill Giant')); igual(e.jogs[1].vida, 36); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'sacrificou');
});
prova('Return the Favor', 'spree +{1}: copia mágica instantânea (Shock 2 + 2)', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, 'Shock'], [0, 'Return the Favor']] });
  shockComResposta(e, 'Return the Favor', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : -1); igual(e.jogs[1].vida, 36);
});
prova('Blazing Firesinger', 'Anão; entra preparada: conjurar a cópia de Seething Song ({2}{R}) dá {R}{R}{R}{R}{R}', () => {
  const e = cena({ campo: terrenos(6), mao: [[0, 'Blazing Firesinger']] }); joga(e, 'Blazing Firesinger'); const b = objN(e, 0, 'Blazing Firesinger');
  ok(sub(e, b, 'Dwarf'), 'Anão'); ok(b.preparada, 'preparada'); const cop = e.jogs[0].zonas.exilio.find((id: number) => e.objs[id].copiaPrep); ok(cop !== undefined, 'cópia no exílio');
  if (!e.perg) M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.id === cop); ok(k >= 0, 'cópia oferecida');
  M.responder(e, k, (x: any) => (x.jogs[0].reserva.R || 0) > 0 || x.turno.passo !== 'principal1'); igual(e.jogs[0].reserva.R || 0, 5, 'reserva antes de esvaziar'); ok(!b.preparada, 'despreparou');
});
