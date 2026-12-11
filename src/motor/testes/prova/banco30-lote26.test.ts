// src/motor/testes/prova/banco30-lote26.test.ts — T69 lote 26: banco de 30 por frequência (aristocratas: morte de criatura dá
// dreno, fichas, compra; sacrifício como custo; Teysa Karlov/Drivnod dobram gatilho de morte; Grave Pact/Dictate of Erebos;
// tutores: Diabolic Intent, Mystical Tutor, Gamble; remoção: Toxic Deluge, The Meathook Massacre, Despark).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, andaAte, mais1 } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); return objN(e, 0, n); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-1)].n;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vidas = (e: any) => e.jogs.map((J: any) => J.vida);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
/** cena com Lightning Bolt na mão e uma Mountain; `mata` usa o Bolt na criatura (minha, por padrão) */
const comBolt = (campo: any[], extra: any = {}) => cena({ ...extra, campo: [[0, 'Mountain'], ...campo], mao: [[0, 'Lightning Bolt'], ...(extra.mao || [])] });
const mata = (e: any, n: string, j = 0, f = (_p: any) => -1) => joga(e, 'Lightning Bolt', ou(pega(e, n, j), f));
/** habilidade de mana com escolha (sacrificar criatura): responde sem deixar a etapa andar, escolhe quem sai e a cor (se houver) */
const manaEsc = (e: any, n: string, quem: string, cor?: string) => {
  M.avancar(e); const ks = e.perg.ops.map((o: any, i: number) => [o, i]).filter(([o]: any) => o.a === 'manaEsc' && e.objs[o.id].n === n);
  ok(ks.length, 'manaEsc de ' + n + ' não oferecido: ' + JSON.stringify(e.perg.ops).slice(0, 300));
  const k = (cor && ks.find(([o]: any) => JSON.stringify(o.escolha ?? '').includes(cor))) || ks.at(-1);
  M.responder(e, k[1], () => true);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) {
    const c = cor ? e.perg.ops.findIndex((o: any) => JSON.stringify(o).includes('"' + cor + '"')) : -1;
    M.responder(e, Math.max(0, pega(e, quem)(e.perg), c), () => true);
  }
};

// ---------- dreno por morte ----------
prova('Zulaport Cutthroat', 'criatura sua morre: cada oponente perde 1, você ganha 1', () => {
  const e = comBolt([[0, 'Zulaport Cutthroat'], [0, 'Grizzly Bears']], { jogs: 3 }); mata(e, 'Grizzly Bears'); igual(vidas(e), [41, 39, 39]);
  const s = comBolt([[0, 'Zulaport Cutthroat']]); mata(s, 'Zulaport Cutthroat'); igual(vidas(s), [41, 39], 'ele mesmo também');
  const o = comBolt([[0, 'Zulaport Cutthroat'], [1, 'Grizzly Bears']]); mata(o, 'Grizzly Bears', 1); igual(vidas(o), [40, 40], 'do oponente não');
});
prova('Bastion of Remembrance', 'ao entrar: Humano Soldado 1/1; criatura sua morre: dreno 1', () => {
  const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, 'Bastion of Remembrance']] }); joga(e, 'Bastion of Remembrance');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]);
  const s = comBolt([[0, 'Bastion of Remembrance'], [0, 'Grizzly Bears']]); mata(s, 'Grizzly Bears'); igual(vidas(s), [41, 39]);
});
prova('Elas il-Kor, Sadistic Pilgrim', 'outra criatura sua entra: +1 de vida; outra morre: oponentes perdem 1; toque mortífero', () => {
  const e = cena({ campo: [[0, 'Elas il-Kor, Sadistic Pilgrim'], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] });
  ok(M.temKw(e, objN(e, 0, 'Elas il-Kor, Sadistic Pilgrim'), 'toqueMortifero'), 'toque mortífero');
  joga(e, 'Grizzly Bears'); igual(e.jogs[0].vida, 41, 'entrou: +1');
  const s = comBolt([[0, 'Elas il-Kor, Sadistic Pilgrim'], [0, 'Grizzly Bears']]); mata(s, 'Grizzly Bears'); igual(vidas(s), [40, 39]);
});
prova('The Meathook Massacre', 'X=2: toda criatura −2/−2; a sua morre: oponente perde 1; a do oponente morre: você ganha 1', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'The Meathook Massacre']] });
  joga(e, 'The Meathook Massacre', (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  ok(!noCampo(e).includes('Grizzly Bears'), 'os dois ursos morreram'); ok(noCampo(e, 1).includes('Hill Giant'), 'Hill Giant (3/3) fica');
  igual(vidas(e), [41, 39]);
});

// ---------- dobram gatilho de morte ----------
for (const t of ['Teysa Karlov', 'Drivnod, Carnage Dominus']) {
  prova(t, 'gatilho por morte de criatura dispara mais uma vez (Zulaport: dreno 2)', () => {
    const e = comBolt([[0, t], [0, 'Zulaport Cutthroat'], [0, 'Grizzly Bears']]); mata(e, 'Grizzly Bears'); igual(vidas(e), [42, 38]);
  });
}
prova('Teysa Karlov', 'suas fichas de criatura têm vigilância e vínculo com a vida', () => {
  const e = cena({ campo: [[0, 'Teysa Karlov'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Bastion of Remembrance']] }); joga(e, 'Bastion of Remembrance');
  const f = fichas(e)[0]; ok(M.temKw(e, f, 'vigilancia') && M.temKw(e, f, 'vinculoVida'), 'ficha com as duas');
  ok(!M.temKw(e, objN(e, 0, 'Teysa Karlov'), 'vinculoVida'), 'a própria Teysa não');
});

// ---------- oponente sacrifica ----------
for (const t of ['Grave Pact', 'Dictate of Erebos']) {
  prova(t, 'criatura sua morre: cada oponente sacrifica uma criatura', () => {
    const e = comBolt([[0, t], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [2, 'Llanowar Elves']], { jogs: 3 }); mata(e, 'Grizzly Bears');
    igual([noCampo(e, 1).length, noCampo(e, 2).length], [0, 0], 'os dois oponentes sacrificaram');
  });
}
prova('Dictate of Erebos', 'lampejo: conjura no turno do oponente', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, 'Dictate of Erebos']], passo: 'principal1' }); e.turno.ativo = 1;
  ok(podeConjurar(e, 'Dictate of Erebos'), 'no turno do oponente');
});

// ---------- morte vira ficha / volta ----------
prova('Hunted Witness', 'ao morrer: Soldado 1/1 com vínculo com a vida', () => {
  const e = comBolt([[0, 'Hunted Witness']]); mata(e, 'Hunted Witness');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'vinculoVida'), 'vínculo');
});
prova('Indebted Spirit', 'pós-vida 1: ao morrer, Espírito 1/1 que voa', () => {
  const e = comBolt([[0, 'Indebted Spirit']]); mata(e, 'Indebted Spirit');
  const f = fichas(e); igual(f.length, 1); ok(M.temKw(e, f[0], 'voar'), 'voa');
});
prova('Sifter of Skulls', 'outra criatura sua não-ficha morre: Cria Eldrazi 1/1', () => {
  const e = comBolt([[0, 'Sifter of Skulls'], [0, 'Grizzly Bears']]); mata(e, 'Grizzly Bears'); igual(fichas(e).length, 1);
});
prova('Teysa, Orzhov Scion', 'outra criatura preta sua morre: Espírito 1/1 branco que voa', () => {
  const e = comBolt([[0, 'Teysa, Orzhov Scion'], [0, 'Carrion Feeder']]); mata(e, 'Carrion Feeder');
  const f = fichas(e); igual(f.length, 1); ok(M.temKw(e, f[0], 'voar'), 'voa');
  const s = comBolt([[0, 'Teysa, Orzhov Scion'], [0, 'Grizzly Bears']]); mata(s, 'Grizzly Bears'); igual(fichas(s).length, 0, 'verde não');
});
prova('Teysa, Orzhov Scion', 'sacrifica três criaturas brancas: exila criatura alvo', () => {
  const e = cena({ campo: [[0, 'Teysa, Orzhov Scion'], [0, 'Hunted Witness'], [0, 'Hunted Witness'], [0, 'Hunted Witness'], [1, 'Hill Giant']] });
  M.avancar(e); ativa(e, 'Teysa, Orzhov Scion'); resolveTudo(e, pega(e, 'Hill Giant'));
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'Hill Giant exilado');
});
prova('Luminous Broodmoth', 'criatura sua sem voar morre: volta ao campo com marcador de voar', () => {
  const e = comBolt([[0, 'Luminous Broodmoth'], [0, 'Grizzly Bears']]); mata(e, 'Grizzly Bears');
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'voltou'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'agora voa');
});
prova('Athreos, God of Passage', 'indestrutível; não é criatura com devoção < 7; outra criatura sua morre: volta à mão a menos que o oponente pague 3', () => {
  const e = comBolt([[0, 'Athreos, God of Passage'], [0, 'Grizzly Bears']]); const a = objN(e, 0, 'Athreos, God of Passage');
  ok(!M.temTipo(e, a, 'Creature'), 'devoção 2: não é criatura'); ok(M.temKw(e, a, 'indestrutivel'), 'indestrutível');
  mata(e, 'Grizzly Bears', 0, alvoJ(1));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears') || e.jogs[1].vida === 37, 'voltou à mão ou o oponente pagou 3');
});
prova('Liliana, Dreadhorde General', 'criatura sua morre: compra 1; +1: Zumbi 2/2', () => {
  const e = comBolt([[0, 'Liliana, Dreadhorde General'], [0, 'Grizzly Bears']]); mata(e, 'Grizzly Bears'); igual(mao(e), 1);
  const s = cena({ campo: [[0, 'Liliana, Dreadhorde General']] }); M.avancar(s); ativa(s, 'Liliana, Dreadhorde General', 0); resolveTudo(s);
  const f = fichas(s); igual(f.length, 1); igual(pt(s, f[0]), [2, 2]);
});
prova('Liliana, Dreadhorde General', '−4: cada jogador sacrifica duas criaturas', () => {
  const e = cena({ campo: [[0, 'Liliana, Dreadhorde General'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Llanowar Elves']] });
  objN(e, 0, 'Liliana, Dreadhorde General').marc.loyalty = 6;
  M.avancar(e); ativa(e, 'Liliana, Dreadhorde General', 1); resolveTudo(e); igual(noCampo(e, 1).length, 1, 'sobrou 1 das 3');
});

// ---------- sacrifício como custo ----------
prova('Phyrexian Altar', 'sacrifica uma criatura: uma mana de qualquer cor (escolha da IA, fora do plano automático: mana-sac.ts)', () => {
  const e = cena({ campo: [[0, 'Phyrexian Altar'], [0, 'Grizzly Bears']], mao: [[0, 'Llanowar Elves']] });
  manaEsc(e, 'Phyrexian Altar', 'Grizzly Bears', 'G'); igual(e.jogs[0].reserva.G || 0, 1, '{G} na reserva');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'urso sacrificado'); ok(podeConjurar(e, 'Llanowar Elves'), 'Elves com a mana do Altar');
  const s = cena({ campo: [[0, 'Phyrexian Altar']] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => /^mana/.test(o.a) && s.objs[o.id].n === 'Phyrexian Altar'), 'sem criatura, nada');
});
prova('Phyrexian Tower', '{T}: {C}; {T}, sacrifica criatura: {B}{B}', () => {
  const e = cena({ campo: [[0, 'Phyrexian Tower'], [0, 'Grizzly Bears']] }); manaEsc(e, 'Phyrexian Tower', 'Grizzly Bears');
  igual(e.jogs[0].reserva.B || 0, 2, '{B}{B}'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'sacrificado');
  const s = cena({ campo: [[0, 'Phyrexian Tower'], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); ok(podeConjurar(s, 'Sol Ring'), '{C} da Tower + Wastes pagam {1}');
});
prova('High Market', '{T}, sacrifica criatura: ganha 1', () => {
  const e = cena({ campo: [[0, 'High Market'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'High Market'); resolveTudo(e, pega(e, 'Grizzly Bears'));
  igual(e.jogs[0].vida, 41); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'sacrificado');
});
prova('Bartolomé del Presidio', 'sacrifica outra criatura ou artefato: +1/+1 nele', () => {
  const e = cena({ campo: [[0, 'Bartolomé del Presidio'], [0, 'Ornithopter']] }); M.avancar(e); ativa(e, 'Bartolomé del Presidio'); resolveTudo(e, pega(e, 'Ornithopter'));
  igual(mais1(objN(e, 0, 'Bartolomé del Presidio')), 1); ok(!noCampo(e, 0).includes('Ornithopter'), 'sacrificado');
});
prova('Warren Soultrader', 'paga 1 de vida, sacrifica outra criatura: Tesouro', () => {
  const e = cena({ campo: [[0, 'Warren Soultrader'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'Warren Soultrader'); resolveTudo(e, pega(e, 'Grizzly Bears'));
  igual(e.jogs[0].vida, 39); igual(fichas(e).map((o: any) => o.n), ['Treasure']);
});
prova('Priest of Forgotten Gods', '{T}, sacrifica duas: oponente alvo perde 2 e sacrifica uma; você ganha {B}{B} e compra 1', () => {
  const e = cena({ campo: [[0, 'Priest of Forgotten Gods'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']] });
  M.avancar(e); ativa(e, 'Priest of Forgotten Gods'); resolveTudo(e, ou(alvoJ(1), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(e.jogs[1].vida, 38); igual(noCampo(e, 1).length, 0, 'Hill Giant sacrificado'); igual(mao(e), 1);
  igual(e.jogs[0].reserva.B || 0, 2, '{B}{B} na reserva');
});
prova('Deadly Dispute', 'custo: sacrifica artefato ou criatura; compra 2 e Tesouro', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Ornithopter']], mao: [[0, 'Deadly Dispute']] }); joga(e, 'Deadly Dispute');
  igual(mao(e), 2); igual(fichas(e).map((o: any) => o.n), ['Treasure']); ok(!noCampo(e, 0).includes('Ornithopter'), 'sacrificado');
  const s = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, 'Deadly Dispute']] }); ok(!podeConjurar(s, 'Deadly Dispute'), 'sem o que sacrificar, não');
});
prova('Corrupted Conviction', 'custo: sacrifica criatura; compra 2', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Grizzly Bears']], mao: [[0, 'Corrupted Conviction']] }); joga(e, 'Corrupted Conviction');
  igual(mao(e), 2); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'sacrificado');
});
prova('Diabolic Intent', 'custo: sacrifica criatura; busca qualquer carta para a mão', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, 'Diabolic Intent']] }); noGrim(e, 'Sol Ring'); noGrim(e, 'Forest');
  joga(e, 'Diabolic Intent', pega(e, 'Sol Ring')); igual(naZona(e, 0, 'mao'), ['Sol Ring']);
});
prova('Braids, Arisen Nightmare', 'passo final: sacrifica um permanente; oponente sacrifica um do mesmo tipo ou perde 2 e você compra', () => {
  const e = cena({ campo: [[0, 'Braids, Arisen Nightmare'], [0, 'Wastes'], [1, 'Forest']], passo: 'principal2' }); const m0 = mao(e);
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e, ou(sim, pega(e, 'Wastes', 0)));
  ok(!noCampo(e, 0).includes('Wastes'), 'sacrificou o Wastes');
  ok(!noCampo(e, 1).includes('Forest') || (e.jogs[1].vida === 38 && mao(e) === m0 + 1), 'oponente sacrificou terreno ou perdeu 2 e eu comprei');
});
prova('Bolas\'s Citadel', 'conjura do topo pagando vida igual ao VM', () => {
  const e = cena({ campo: [[0, 'Bolas\'s Citadel']] }); noGrim(e, 'Hill Giant');
  ok(podeConjurar(e, 'Hill Giant'), 'Hill Giant do topo sem terrenos'); joga(e, 'Hill Giant');
  ok(noCampo(e, 0).includes('Hill Giant'), 'no campo'); igual(e.jogs[0].vida, 36);
});

// ---------- remoção e tutores ----------
prova('Toxic Deluge', 'custo: paga X de vida; toda criatura −X/−X', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Colossal Dreadmaw']], mao: [[0, 'Toxic Deluge']] });
  joga(e, 'Toxic Deluge', (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 3) : -1);
  igual(e.jogs[0].vida, 37); igual(noCampo(e, 1), ['Colossal Dreadmaw'], 'só o 6/6 fica'); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'meu urso também');
});
prova('Despark', 'exila permanente de VM 4 ou mais', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Despark']] });
  M.avancar(e); conj(e, 'Despark');
  if (e.perg && e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears'), 'urso (VM 2) não é alvo');
  resolveTudo(e, pega(e, 'Hill Giant')); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'Hill Giant exilado');
});
prova('Mystical Tutor', 'busca instantânea ou feitiço e põe no topo', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Mystical Tutor']] }); noGrim(e, 'Lightning Bolt'); noGrim(e, 'Grizzly Bears');
  joga(e, 'Mystical Tutor', pega(e, 'Lightning Bolt')); igual(topo(e), 'Lightning Bolt'); igual(mao(e), 0);
});
prova('Gamble', 'busca qualquer carta para a mão e descarta uma ao acaso', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Gamble'], [0, 'Forest']] }); noGrim(e, 'Sol Ring');
  joga(e, 'Gamble', pega(e, 'Sol Ring')); igual(mao(e), 1, 'ficou uma');
  const cem = naZona(e, 0, 'cemiterio'); ok(cem.includes('Gamble') && (cem.includes('Sol Ring') || cem.includes('Forest')), 'descartou uma das duas');
});
prova('Shattered Sanctum', 'entra virado a menos que você tenha 2+ outros terrenos; {W} ou {B}', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, 'Shattered Sanctum']] }); ok(jogaTerreno(e, 'Shattered Sanctum').virada, '1 outro terreno: virado');
  const s = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, 'Shattered Sanctum']] }); const o = jogaTerreno(s, 'Shattered Sanctum'); ok(!o.virada, '2 outros: desvirado');
  const ps = M.fontesDeMana(s, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
  ok(ps.some((p: any) => p.W >= 1) && ps.some((p: any) => p.B >= 1), '{W} ou {B}');
});
