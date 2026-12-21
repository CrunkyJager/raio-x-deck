// src/motor/testes/prova/mesa-wraith21-3.test.ts — WRAITHSEER nuvem 21/12 (ramo wraith-faltas21-3): 8 cartas com "falta", consertadas pela CAUSA (família).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, objN, andaAte, ate, atacaCom, fecha, opsDe, mais1, respE, podeConjurar, conj } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const terr = (n: number, t: string, j = 0) => Array(n).fill([j, t]);
const temAtivar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === n); };

// ---------- família 1: dobra de terra / dobra de fogo (earthbend e firebending se escrevem com peças que já existem) ----------
prova('Bitter Work', 'Exhaust — {4}: Earthbend 4 só no seu turno: Floresta vira criatura 0/0 com pressa + quatro +1/+1 (4/4, ainda terreno); exaurir: não ativa de novo', () => {
  const e = cena({ campo: [[0, 'Bitter Work'], ...terr(5, 'Forest')] });
  ativa(e, 'Bitter Work'); resolveTudo(e);
  const f = e.campo.map((id: number) => e.objs[id]).find((o: any) => mais1(o) === 4) as any;
  ok(f, 'um terreno com 4 marcadores'); igual([...pt(e, f), M.temTipo(e, f, 'Creature'), M.temTipo(e, f, 'Land'), M.temKw(e, f, 'pressa')], [4, 4, true, true, true]);
  ok(!temAtivar(e, 'Bitter Work'), 'exaurir: uma vez só');
});
prova('Bitter Work', 'controle: no turno do oponente não ativa (Activate only during your turn)', () => {
  const e = cena({ campo: [[0, 'Bitter Work'], ...terr(5, 'Forest')] }); const b = objN(e, 0, 'Bitter Work'), a = M.carta('Bitter Work').atv[0];
  ok(M.atvSeOk(e, a, b), 'no meu turno pode'); e.turno.ativo = 1; ok(!M.atvSeOk(e, a, b), 'no turno do oponente não');
});
prova('The Legend of Kyoshi', 'II — Earthbend X (X = cartas na mão: 3) e o terreno vira Island também', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']] });
  const k = M.carta('The Legend of Kyoshi').gat.find((g: any) => g.n === 2); ok(k && M.gatOk(k), 'capítulo II aceito');
  const t = objN(e, 0, 'Forest');
  const cx = { voce: 0, este: t.id, ilegal: {}, alvos: [[{ o: t.id, ts: t.ts }]], defAlvos: [{}], lki: { alvos: [[M.lkiDe(e, t)]] } } as any;
  for (const f of k.fx) M.executar(e, f, cx, null);
  igual([...pt(e, t), M.temTipo(e, t, 'Creature'), M.temTipo(e, t, 'Land'), (M.dadoDe(e, t).sub || []).includes('Island'), (M.dadoDe(e, t).sub || []).includes('Forest')], [3, 3, true, true, true, true]);
});
prova('Fire Nation Turret', 'início do combate: o alvo ganha +2/+0 e dobra de fogo 2 — ao atacar, {R}{R} que ficam até o fim do combate', () => {
  const e = cena({ campo: [[0, 'Fire Nation Turret'], [0, 'Grizzly Bears']] }); const u = objN(e, 0, 'Grizzly Bears');
  andaAte(e, 'inicioCombate', alvoN(e, 'Grizzly Bears', 0)); M.avancar(e); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  igual(pt(e, u), [4, 2], '+2/+0');
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); resolveTudo(e);
  const fc = e.jogs[0].ficaC; ok(fc && fc.m.R === 2, 'firebending 2: {R}{R} ' + JSON.stringify(fc));
});

// ---------- família 2: equipar com custo que não é mana (kw equipar com pagar e limite) ----------
const ehEquipar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === n && M.atvDe(e, e.objs[o.id])[o.k]._equipar); };
prova('Pact Weapon', 'Equip—Discard a card: é a palavra-chave equipar (só como feitiço); descarta 1 e anexa ao Urso', () => {
  const e = cena({ campo: [[0, 'Pact Weapon'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] });
  ok(ehEquipar(e, 'Pact Weapon').length === 1, 'equipar oferecido');
  ativa(e, 'Pact Weapon'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  const w = objN(e, 0, 'Pact Weapon'); igual([M.anexadoA(e, w)?.id === objN(e, 0, 'Grizzly Bears').id, e.jogs[0].zonas.mao.length, e.jogs[0].zonas.cemiterio.length], [true, 0, 1], 'anexou e descartou');
});
prova('Pact Weapon', 'controle: sem carta na mão não equipa; fora da fase principal (combate) também não', () => {
  ok(!ehEquipar(cena({ campo: [[0, 'Pact Weapon'], [0, 'Grizzly Bears']] }), 'Pact Weapon').length, 'mão vazia');
  ok(!ehEquipar(cena({ campo: [[0, 'Pact Weapon'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']], passo: 'inicioCombate' }), 'Pact Weapon').length, 'só como feitiço');
});
prova("Dark Knight's Greatsword", 'Equip—Pay 3 life. Activate only once each turn: equipa uma vez (−3 de vida), a 2ª no mesmo turno não', () => {
  const e = cena({ campo: [[0, "Dark Knight's Greatsword"], [0, 'Grizzly Bears'], [0, 'Hill Giant']] });
  const v0 = e.jogs[0].vida; ativa(e, "Dark Knight's Greatsword"); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  igual([M.anexadoA(e, objN(e, 0, "Dark Knight's Greatsword"))?.id === objN(e, 0, 'Grizzly Bears').id, v0 - e.jogs[0].vida], [true, 3]);
  ok(!ehEquipar(e, "Dark Knight's Greatsword").length, 'uma vez por turno');
});

// ---------- família 3: custo "tirar X marcadores" (umOuMais, de 0) com o X lido no efeito ----------
const noCem = (e: any, j: number, n: string) => { const o = e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === n)]; M.mover(e, o.id, 'cemiterio'); };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
prova('Hourglass of the Lost', '{T}, tirar X=2 marcadores de tempo e exilar: voltam do meu cemitério os permanentes não-terreno de VM 2 (Urso), não os de VM 0/4 nem terreno nem mágica de VM 2', () => {
  const e = cena({ campo: [[0, 'Hourglass of the Lost', { marc: { time: 3 } }]], mao: [[0, 'Grizzly Bears'], [0, 'Ornithopter'], [0, 'Hill Giant'], [0, 'Forest'], [0, 'Divination']] });
  for (const n of ['Grizzly Bears', 'Ornithopter', 'Hill Giant', 'Forest', 'Divination']) noCem(e, 0, n);
  const h = objN(e, 0, 'Hourglass of the Lost'); if (!h.marc.time) h.marc.time = 3;
  ativa(e, 'Hourglass of the Lost'); resolveTudo(e, xis(2));
  igual([objN(e, 0, 'Grizzly Bears')?.zona, !!objN(e, 0, 'Ornithopter'), !!objN(e, 0, 'Hill Giant'), !!objN(e, 0, 'Hourglass of the Lost')], ['campo', false, false, false]);
  ok(e.jogs[0].zonas.exilio.some((id: number) => e.objs[id].n === 'Hourglass of the Lost'), 'exilou a ampulheta');
  ok(e.jogs[0].zonas.cemiterio.map((id: number) => e.objs[id].n).sort().join() === 'Divination,Forest,Hill Giant,Ornithopter', 'o resto fica');
});
prova('Hourglass of the Lost', 'X=0: volta o Ornithopter (VM 0); controle: {T}: {W} paga mágica', () => {
  const e = cena({ campo: [[0, 'Hourglass of the Lost']], mao: [[0, 'Ornithopter'], [0, 'Grizzly Bears']] });
  noCem(e, 0, 'Ornithopter'); noCem(e, 0, 'Grizzly Bears');
  ativa(e, 'Hourglass of the Lost'); resolveTudo(e, xis(0));
  igual([!!objN(e, 0, 'Ornithopter'), !!objN(e, 0, 'Grizzly Bears')], [true, false]);
  const f = cena({ campo: [[0, 'Hourglass of the Lost'], [1, 'Grizzly Bears']], mao: [[0, 'Swords to Plowshares'], [0, 'Grizzly Bears']] });
  ok(podeConjurar(f, 'Swords to Plowshares'), 'a ampulheta paga {W}'); ok(!podeConjurar(f, 'Grizzly Bears'), 'não paga {1}{G}');
  conj(f, 'Swords to Plowshares'); resolveTudo(f); ok(!!objN(f, 0, 'Hourglass of the Lost').virada, 'virou para mana');
});

// ---------- família 4: planeswalker que é criatura no seu turno (est continuo afeta este + se turno seu, como Gideon Blackblade) ----------
const KB = 'Kaito, Bane of Nightmares';
prova(KB, 'no meu turno, com lealdade: criatura Ninja 3/4 com hexproof (kw antimagia; ainda planeswalker)', () => {
  const e = cena({ campo: [[0, KB, { marc: { loyalty: 4 } }]] }); const k = objN(e, 0, KB); if (!k.marc.loyalty) k.marc.loyalty = 4;
  igual([M.temTipo(e, k, 'Creature'), M.temTipo(e, k, 'Planeswalker'), (M.dadoDe(e, k).sub || []).includes('Ninja'), ...pt(e, k), M.temKw(e, k, 'antimagia')], [true, true, true, 3, 4, true]);
});
prova(KB, 'controle: no turno do oponente não é criatura; no meu turno sem marcador de lealdade também não', () => {
  const e = cena({ campo: [[0, KB, { marc: { loyalty: 4 } }]] }); const k = objN(e, 0, KB); if (!k.marc.loyalty) k.marc.loyalty = 4;
  e.turno.ativo = 1; ok(!M.temTipo(e, k, 'Creature'), 'turno do oponente'); ok(!M.temKw(e, k, 'antimagia'), 'sem hexproof (antimagia)');
  e.turno.ativo = 0; k.marc.loyalty = 0; ok(!M.temTipo(e, k, 'Creature'), 'sem lealdade');
});

// ---------- família 5: "a próxima mágica que você conjurar neste turno tem <palavra-chave>" (efeito temporário proximaMagica) ----------
const WW = 'Wand of the Worldsoul';
const desvira = (e: any) => { objN(e, 0, WW).virada = false; return e; };
const cenaWand = () => desvira(cena({ campo: [[0, WW], [0, 'Mountain'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'Hill Giant'], [0, 'Hill Giant']] }));
prova(WW, '{T}: a próxima mágica tem convocar — Hill Giant {3}{R} sai com uma Montanha e três Ursos virados', () => {
  const e = cenaWand(); ok(!podeConjurar(e, 'Hill Giant'), 'antes: uma Montanha não paga {3}{R}');
  ativa(e, WW); resolveTudo(e); ok(podeConjurar(e, 'Hill Giant'), 'com convocar');
  conj(e, 'Hill Giant'); resolveTudo(e);
  igual([e.campo.filter((id: number) => e.objs[id].n === 'Hill Giant').length, e.campo.filter((id: number) => e.objs[id].n === 'Grizzly Bears' && e.objs[id].virada).length], [1, 3]);
});
prova(WW, 'controle: só a PRÓXIMA mágica — o 2º Hill Giant não tem convocar; {T}: {W} continua', () => {
  const e = desvira(cena({ campo: [[0, WW], [0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'Hill Giant'], [0, 'Hill Giant']] }));
  ativa(e, WW); resolveTudo(e); conj(e, 'Hill Giant'); resolveTudo(e);
  ok(!podeConjurar(e, 'Hill Giant'), 'a 2ª sem convocar: uma Montanha não paga {3}{R}');
  const f = desvira(cena({ campo: [[0, WW], [1, 'Grizzly Bears']], mao: [[0, 'Swords to Plowshares']] })); ok(podeConjurar(f, 'Swords to Plowshares'), '{T}: {W}');
});

// ---------- família 6: Saga "III — Exile this Saga, then return it to the battlefield transformed" (objeto novo, como Fable of the Mirror-Breaker) ----------
const capIII = (n: string) => {
  const e: any = cena({ campo: [[0, n]] }); const s = objN(e, 0, n), id0 = s.id, ts0 = s.ts; (s.marc as any).lore = 2;
  ok(M.gatOk(M.carta(n).gat.find((x: any) => x.n === 3)), 'capítulo III aceito');
  for (const p of ['final', 'principal1', 'final', 'principal1']) andaAte(e, p); igual(e.turno.ativo, 0); M.avancar(e); resolveTudo(e);
  const v = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && o.n === n) as any;
  if (v) { e.perg = null; M.avancar(e); }
  return { e, v, novo: !!v && (v.id !== id0 || v.ts !== ts0) };
};
prova('The Kami War', 'III — exila a Saga e ela volta transformada (O-Kagachi Made Manifest 6/6, voar e atropelar) como objeto novo: enjoada, sem marcador de saga', () => {
  const { e, v, novo } = capIII('The Kami War'); ok(v && novo, 'voltou como objeto novo');
  igual([M.dadoDe(e, v).n, ...pt(e, v), M.temKw(e, v, 'voar'), M.temKw(e, v, 'atropelar'), (v.marc.lore || 0)], ['O-Kagachi Made Manifest', 6, 6, true, true, 0]);
});
prova('The Legend of Kyoshi', 'III — exila e volta transformada (Avatar Kyoshi 5/4) como objeto novo', () => {
  const { e, v, novo } = capIII('The Legend of Kyoshi'); ok(v && novo, 'objeto novo'); igual([M.dadoDe(e, v).n, ...pt(e, v)], ['Avatar Kyoshi', 5, 4]);
});
prova('The Legend of Roku', 'III — exila e volta transformada (Avatar Roku) como objeto novo', () => {
  const { e, v, novo } = capIII('The Legend of Roku'); ok(v && novo, 'objeto novo'); igual(M.dadoDe(e, v).n, 'Avatar Roku');
});
prova('Welcome to . . .', 'III — destrói as Walls, exila e volta transformada (Jurassic Park, terreno) como objeto novo', () => {
  const { e, v, novo } = capIII('Welcome to . . .'); ok(v && novo, 'objeto novo'); igual([M.dadoDe(e, v).n, M.temTipo(e, v, 'Land')], ['Jurassic Park', true]);
});
reprovada('The Kami War', 'O-Kagachi Made Manifest ataca: o JOGADOR DEFENSOR escolhe a carta não-terreno do meu cemitério que volta à mão',
  'o op mover não tem "quem escolhe = jogador defensor" (escrito: você escolhe); peça nova de escolha por outro jogador fica para outra rodada', () => {});

// ---------- família 7: "<Planeswalker> can be your commander" (planeswalker comandante já vale desde a v0.340, como Tasha) ----------
const JK = 'Jeska, Thrice Reborn';
prova(JK, 'pode ser seu comandante: conjurada da zona de comando com {2}{R}; controle: sem mana suficiente não', () => {
  const e = cena({ cmd: [JK], campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Ornithopter']] });
  ok(podeConjurar(e, JK), 'da zona de comando');
  ok(!podeConjurar(cena({ cmd: [JK], campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Ornithopter']] }), JK), 'duas Montanhas não pagam {2}{R}');
});
reprovada(JK, 'entra com um marcador de lealdade por vez que conjurei um comandante da zona de comando; 0: dano de combate triplicado ao oponente; −X: X de dano em até três alvos',
  'sem tempo nesta rodada: falta a conta "vezes que você conjurou comandantes" (só existe vezesDoComando do evento), o triplicar até o seu próximo turno e o −X em até três alvos', () => {});
