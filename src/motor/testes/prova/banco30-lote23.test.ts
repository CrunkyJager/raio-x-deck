// src/motor/testes/prova/banco30-lote23.test.ts — T69 lote 23: banco de 30 por frequência (artefatos: Sai, Gadgeteer, Mechanaut,
// Fireweaver, Marionette Master, Scrap Trawler, Battlesphere, Sculpting Steel, Metamorph, Unwinding Clock, Padeem, Time Sieve,
// Sword of the Meek, Nim Deathmantle; cemitério: Meren, River Kelpie, Wonder, Scarab God, Welcome the Dead, Icetill Explorer;
// oponente conjura: Arasta, Esper Sentinel). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, andaAte } from './ajuda';
const sub = (e: any, o: any, t: string) => (M.dadoDe(e, o).sub || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const bolt = (e: any, alvo: string, f = (_p: any) => -1) => joga(e, 'Lightning Bolt', ou(f, pega(e, alvo)));
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e);
};

// ---------- oponente conjura ----------
prova('Arasta of the Endless Web', 'alcance; oponente conjura instantânea/feitiço: ficha Aranha 1/2 verde com alcance', () => {
  const e = cena({ campo: [[0, 'Arasta of the Endless Web']] }); ok(M.temKw(e, objN(e, 0, 'Arasta of the Endless Web'), 'alcance'), 'alcance');
  oponenteConjura(e, 'Opt'); resolveTudo(e); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 2]); ok(M.temKw(e, f[0], 'alcance'), 'ficha com alcance');
});
prova('Esper Sentinel', 'oponente conjura a 1ª mágica não-criatura do turno sem poder pagar {1}: você compra 1', () => {
  const e = cena({ campo: [[0, 'Esper Sentinel']] }); const m0 = mao(e); oponenteConjura(e, 'Opt', 1); resolveTudo(e); igual(mao(e), m0 + 1, 'comprou');
});

// ---------- terreno do cemitério ----------
prova('Icetill Explorer', 'um terreno a mais por turno; joga terreno do cemitério; terreno entra: moe 1', () => {
  const e = cena({ campo: [[0, 'Icetill Explorer']], mao: [[0, 'Forest']] }); noCemit(e, 'Island'); const g0 = grim(e);
  jogaTerreno(e, 'Forest'); igual(grim(e), g0 - 1, 'moeu 1'); jogaTerreno(e, 'Island'); ok(noCampo(e, 0).includes('Island'), '2º terreno, do cemitério'); igual(grim(e), g0 - 2, 'moeu outro');
});

// ---------- cemitério ----------
prova('Meren of Clan Nel Toth', 'outra criatura sua morre: experiência; na sua etapa final devolve criatura do cemitério (VM ≤ experiência → campo)', () => {
  const e = cena({ campo: [[0, 'Meren of Clan Nel Toth'], [0, 'Llanowar Elves'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  bolt(e, 'Llanowar Elves'); andaAte(e, 'limpeza', pega(e, 'Llanowar Elves')); ok(noCampo(e, 0).includes('Llanowar Elves'), 'VM 1 ≤ 1 experiência: voltou ao campo');
});
prova('Meren of Clan Nel Toth', 'VM maior que a experiência: a criatura vai para a mão', () => {
  const e = cena({ campo: [[0, 'Meren of Clan Nel Toth']] }); noCemit(e, 'Hill Giant');
  andaAte(e, 'limpeza', pega(e, 'Hill Giant')); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'na mão');
});
prova('River Kelpie', 'permanente entra vindo do cemitério (Reassembling Skeleton): compra 1', () => {
  const e = cena({ campo: [[0, 'River Kelpie'], [0, 'Swamp'], [0, 'Wastes']] }); noCemit(e, 'Reassembling Skeleton'); const m0 = mao(e);
  M.avancar(e); ativa(e, 'Reassembling Skeleton'); resolveTudo(e); ok(noCampo(e, 0).includes('Reassembling Skeleton'), 'voltou'); igual(mao(e), m0 + 1, 'comprou');
});
prova('River Kelpie', 'persistir: morre sem marcador −1/−1 e volta com um', () => {
  const e = cena({ campo: [[0, 'River Kelpie'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  bolt(e, 'River Kelpie'); const k = objN(e, 0, 'River Kelpie'); ok(k, 'voltou'); igual(pt(e, k), [2, 2], '3/3 com −1/−1');
});
prova('Wonder', 'no cemitério, com Island: suas criaturas voam; sem Island, não', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Island']] }); noCemit(e, 'Wonder'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'voa');
  const s = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Swamp']] }); noCemit(s, 'Wonder'); ok(!M.temKw(s, objN(s, 0, 'Grizzly Bears'), 'voar'), 'sem Island não voa');
});
prova('The Scarab God', '{2}{U}{B}: exila criatura de um cemitério e cria cópia 4/4 Zumbi preta', () => {
  const e = cena({ campo: [[0, 'The Scarab God'], [0, 'Island'], [0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']] }); noCemit(e, 'Hill Giant', 1);
  M.avancar(e); ativa(e, 'The Scarab God'); resolveTudo(e, pega(e, 'Hill Giant')); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilada');
  const f = fichas(e); igual(f.length, 1); igual(f[0].n, 'Hill Giant'); igual(pt(e, f[0]), [4, 4]); ok(sub(e, f[0], 'Zombie'), 'Zumbi');
});
prova('Welcome the Dead', 'compra 2, descarta 1, perde 2; X fichas Zumbi 2/2 viradas (X = cartas da mão/grimório ao cemitério no turno)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, 'Welcome the Dead']] }); const m0 = mao(e);
  joga(e, 'Welcome the Dead'); igual(mao(e), m0 - 1 + 2 - 1, 'mão'); igual(e.jogs[0].vida, 38, 'perdeu 2');
  const f = fichas(e); igual(f.length, 1, '1 descartada'); ok(f[0].virada, 'virada'); igual(pt(e, f[0]), [2, 2]);
});

// ---------- artefatos ----------
prova('Sai, Master Thopterist', 'conjurar artefato: Tóptero 1/1 voador; {1}{U}, sacrifica dois artefatos: compra 1', () => {
  const e = cena({ campo: [[0, 'Sai, Master Thopterist'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Ornithopter']] });
  joga(e, 'Ornithopter'); const f = fichas(e); igual(f.length, 1); ok(M.temKw(e, f[0], 'voar'), 'voa'); const m0 = mao(e);
  ativa(e, 'Sai, Master Thopterist'); resolveTudo(e); igual(mao(e), m0 + 1, 'comprou'); igual(fichas(e).length + (noCampo(e, 0).includes('Ornithopter') ? 1 : 0), 0, 'sacrificou os dois');
});
prova('Forensic Gadgeteer', 'conjurar artefato: investiga; Pista custa {1} a menos ({1} já compra)', () => {
  const e = cena({ campo: [[0, 'Forensic Gadgeteer'], [0, 'Wastes']], mao: [[0, 'Ornithopter']] });
  joga(e, 'Ornithopter'); const f = fichas(e); igual(f.length, 1, 'Pista'); const m0 = mao(e);
  ativa(e, f[0].n); resolveTudo(e); igual(mao(e), m0 + 1, 'Pista com 1 terreno');
});
prova('Enthusiastic Mechanaut', 'voar; mágica de artefato custa {1} a menos (Sol Ring sem terreno)', () => {
  const e = cena({ campo: [[0, 'Enthusiastic Mechanaut']], mao: [[0, 'Sol Ring']] }); ok(M.temKw(e, objN(e, 0, 'Enthusiastic Mechanaut'), 'voar'), 'voa');
  ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring de graça');
  const s = cena({ mao: [[0, 'Sol Ring']] }); ok(!podeConjurar(s, 'Sol Ring'), 'sem ele não');
});
prova('Reckless Fireweaver', 'artefato seu entra: 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Reckless Fireweaver']], mao: [[0, 'Ornithopter']] }); joga(e, 'Ornithopter'); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [39, 39, 40]);
});
prova('Marionette Master', 'artefato seu vai ao cemitério: oponente alvo perde vida igual ao poder dele (1)', () => {
  const e = cena({ campo: [[0, 'Marionette Master'], [0, 'Ornithopter'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', ou(pega(e, 'Ornithopter'), alvoJ(1))); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'morreu'); igual(e.jogs[1].vida, 39);
});
prova('Marionette Master', 'fabricar 3: três Servos 1/1 artefato (ou três +1/+1)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Swamp'), mao: [[0, 'Marionette Master']] }); joga(e, 'Marionette Master');
  const m = objN(e, 0, 'Marionette Master'); const f = fichas(e); ok(f.length === 3 || pt(e, m).join() === '4,6', 'fabricou 3: ' + f.length + ' / ' + pt(e, m));
  if (f.length) ok(f.every((o: any) => M.temTipo(e, o, 'Artifact') && pt(e, o).join() === '1,1'), 'Servos 1/1 artefato');
});
prova('Scrap Trawler', 'morre: devolve à mão artefato do cemitério de VM menor (Sol Ring)', () => {
  const e = cena({ campo: [[0, 'Scrap Trawler'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); noCemit(e, 'Sol Ring');
  bolt(e, 'Scrap Trawler', pega(e, 'Sol Ring')); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring na mão');
});
prova('Myr Battlesphere', 'entra: quatro fichas Myr 1/1 artefato', () => {
  const e = cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, 'Myr Battlesphere']] }); joga(e, 'Myr Battlesphere');
  const f = fichas(e); igual(f.length, 4); ok(f.every((o: any) => M.temTipo(e, o, 'Artifact') && sub(e, o, 'Myr') && pt(e, o).join() === '1,1'), 'Myr 1/1');
});
prova('Sculpting Steel', 'entra como cópia de Sol Ring: dá {C}{C}', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Sculpting Steel']] }); joga(e, 'Sculpting Steel', ou(sim, pega(e, 'Sol Ring')));
  for (const id of e.campo) e.objs[id].virada = false;
  const s = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && M.fontesDeMana(e, 0).some((x: any) => x.id === o.id && x.pacotes.some((p: any) => p.C >= 2)));
  igual(s.length, 2, 'dois Sol Ring');
});
prova('Phyrexian Metamorph', 'paga {U/P} com 2 de vida; entra como cópia de Hill Giant e também é artefato', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Phyrexian Metamorph']] }); joga(e, 'Phyrexian Metamorph', ou(sim, pega(e, 'Hill Giant', 1)));
  igual(e.jogs[0].vida, 38, '2 de vida'); const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'criatura no campo'); igual(pt(e, c), [3, 3]); ok(M.temTipo(e, c!, 'Artifact'), 'artefato');
});
prova('Unwinding Clock', 'desvira seus artefatos na etapa de desvirar dos outros', () => {
  for (const [rel, espera] of [[true, false], [false, true]] as const) {
    const e = cena({ campo: [...(rel ? [[0, 'Unwinding Clock']] : []), [0, 'Sol Ring', { virada: true }]], passo: 'final' }); andaAte(e, 'manutencao');
    igual(e.turno.ativo, 1, 'turno do oponente'); igual(objN(e, 0, 'Sol Ring').virada, espera, rel ? 'com Clock desvira' : 'sem Clock segue virado');
  }
});
prova('Padeem, Consul of Innovation', 'manutenção: com o artefato de maior VM, compra 1 a mais', () => {
  const e = cena({ campo: [[0, 'Padeem, Consul of Innovation'], [0, 'Sol Ring']] }); e.turno.ativo = 1; e.turno.passo = 'final'; const m0 = mao(e);
  andaAte(e, 'principal1'); igual(mao(e), m0 + 2, 'compra + Padeem');
  const s = cena({ campo: [[0, 'Padeem, Consul of Innovation'], [0, 'Sol Ring'], [1, 'Myr Battlesphere']] }); s.turno.ativo = 1; s.turno.passo = 'final'; const s0 = mao(s);
  andaAte(s, 'principal1'); igual(mao(s), s0 + 1, 'oponente tem o maior: só a compra');
});
prova('Time Sieve', '{T}, sacrifica cinco artefatos: turno extra depois deste', () => {
  const e = cena({ campo: [[0, 'Time Sieve'], ...Array(4).fill(0).map(() => [0, 'Ornithopter'])] }); M.avancar(e); ativa(e, 'Time Sieve'); resolveTudo(e);
  igual(noCampo(e, 0).length, 0, 'sacrificou os cinco'); andaAte(e, 'final'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'turno extra é meu');
});
reprovada('Sword of the Meek', 'criatura 1/1 sua entra: volta do cemitério equipando-a (+1/+2)', 'volta ao campo mas não fica anexada (Elves segue 1/1)', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Llanowar Elves']] }); noCemit(e, 'Sword of the Meek');
  joga(e, 'Llanowar Elves', sim); ok(noCampo(e, 0).includes('Sword of the Meek'), 'voltou'); igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 3]);
});
prova('Nim Deathmantle', 'criatura não-ficha sua morre: paga {4}, volta e é equipada (+2/+2, Zumbi preta, intimidar)', () => {
  const e = cena({ campo: [[0, 'Nim Deathmantle'], [0, 'Grizzly Bears'], [0, 'Mountain'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Lightning Bolt']] });
  bolt(e, 'Grizzly Bears', sim); const b = objN(e, 0, 'Grizzly Bears'); ok(b, 'voltou'); igual(pt(e, b), [4, 4]); ok(sub(e, b, 'Zombie'), 'Zumbi');
});
