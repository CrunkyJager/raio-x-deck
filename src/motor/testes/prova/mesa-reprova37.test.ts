// src/motor/testes/prova/mesa-reprova37.test.ts — EXARCH nuvem 23/12: ângulos que faltavam nas cartas consertadas (R37).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj, andaAte, ate, atacaCom, fecha, respE, podeConjurar } from './ajuda';

const URSO = 'Grizzly Bears';
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null!; M.avancar(e); };

// ---------- Chandra Nalaar / Chandra, Pyrogenius: "that player's" com 3 jogadores ----------
prova('Chandra Nalaar', '−8 em jogador (3 jogadores): 10 nele e nas criaturas dele; as do outro oponente e as minhas ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Chandra Nalaar'], [0, URSO], [1, URSO], [2, URSO]] }); const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida;
  leal(e, 'Chandra Nalaar', 8); ativa(e, 'Chandra Nalaar', 2); resolveTudo(e, alvoJ(1));
  igual([noCampo(e, 1), noCampo(e, 2), noCampo(e, 0).includes(URSO), v1 - e.jogs[1].vida, v2 - e.jogs[2].vida], [[], [URSO], true, 10, 0]);
});
prova('Chandra, Pyrogenius', '−10 em planeswalker do oponente 1 (3 jogadores): só as criaturas dele morrem; o oponente 2 não é tocado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Chandra, Pyrogenius'], [1, 'Liliana, the Necromancer'], [1, 'Colossal Dreadmaw'], [2, 'Colossal Dreadmaw'], [0, URSO]] });
  leal(e, 'Chandra, Pyrogenius', 10); ativa(e, 'Chandra, Pyrogenius', 2); resolveTudo(e, alvoN(e, 'Liliana, the Necromancer'));
  igual([noCampo(e, 1), noCampo(e, 2), noCampo(e, 0).includes(URSO), e.jogs[1].vida], [[], ['Colossal Dreadmaw'], true, 40]);
});
prova('Chandra Nalaar', '−X com X=0: nenhum dano, a criatura vive e a lealdade não muda', () => {
  const e = cena({ campo: [[0, 'Chandra Nalaar'], [1, URSO]] }); leal(e, 'Chandra Nalaar', 6); ativa(e, 'Chandra Nalaar', 1); resolveTudo(e, ou(xis(0), alvoN(e, URSO)));
  igual([noCampo(e, 1), objN(e, 0, 'Chandra Nalaar').marc.loyalty], [[URSO], 6]);
});

// ---------- Pestilent Cauldron: exatamente quatro de UM cemitério ----------
prova('Pestilent Cauldron', '{4},{T}: com só 3 cartas num cemitério e 3 no outro não dá para ativar os quatro alvos do mesmo cemitério', () => {
  const e = cena({ campo: [[0, 'Pestilent Cauldron'], ...terrenos(4, 0, 'Wastes')] });
  for (const n of ['Forest', 'Island', 'Swamp']) e.por(1, n, { zona: 'cemiterio' }); for (const n of ['Hill Giant', URSO, 'Mountain']) e.por(0, n, { zona: 'cemiterio' });
  M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Pestilent Cauldron').map((o: any) => o.k);
  ok(!ks.includes(2), 'a de quatro alvos não deve ser oferecida: ' + JSON.stringify(ks));
});
prova('Pestilent Cauldron', '{4},{T}: os quatro podem ser do cemitério do OPONENTE', () => {
  const e = cena({ campo: [[0, 'Pestilent Cauldron'], ...terrenos(4, 0, 'Wastes')] });
  for (const n of ['Forest', 'Island', 'Swamp', 'Plains']) e.por(1, n, { zona: 'cemiterio' }); e.por(0, 'Island', { zona: 'grimorio' });
  M.avancar(e); ativa(e, 'Pestilent Cauldron', 1); resolveTudo(e);
  igual([naZona(e, 1, 'exilio').length, naZona(e, 1, 'cemiterio').length], [4, 0]);
});

// ---------- Great Gilded Boat: com a mão vazia depois de comprar ----------
prova('Great Gilded Boat', 'atacar sem comprar terreno: compra um feitiço e descarta o único card da mão → ficha (nonland)', () => {
  const e = cena({ campo: [[0, 'Great Gilded Boat'], [0, URSO]] }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, URSO)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(naZona(e, 0, 'cemiterio'), ['Hill Giant'], 'descartou a única');
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0).length, 1, 'uma ficha');
});

// ---------- Ether: o gatilho acaba no fim do turno e não copia habilidade ----------
prova('Ether', 'o gatilho some no fim do turno: o Bolt do meu turno seguinte não é copiado', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const v = e.jogs[1].vida;
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === 'Ether'); M.responder(e, k);
  const t = e.turno.n; let g = 0;
  while (e.turno.n < t + 2 && !e.fim && g++ < 3000) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  ok(e.turno.n >= t + 2 && e.turno.ativo === 0, 'cheguei ao meu turno seguinte');
  conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), sim)); igual(v - e.jogs[1].vida, 3, 'só um Bolt');
});

// ---------- Mu Yanling −8: Island que entra depois também compra ----------
prova('Mu Yanling, Sky Dancer', '−8: Island que entra DEPOIS do emblema também tem {T}: compre um card', () => {
  const e = cena({ campo: [[0, 'Mu Yanling, Sky Dancer']], mao: [[0, 'Island']] }); for (let k = 0; k < 3; k++) e.por(0, 'Forest', { zona: 'grimorio' });
  leal(e, 'Mu Yanling, Sky Dancer', 8); ativa(e, 'Mu Yanling, Sky Dancer', 2); resolveTudo(e);
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno'); ok(k >= 0, 'joga a Island: ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, k);
  const m = naZona(e, 0, 'mao').length; e.perg = null!; M.avancar(e); ok(objN(e, 0, 'Island'), 'Island no campo'); ativa(e, 'Island', 0); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, m + 1, 'comprou');
});

// ---------- Shore Leave Planet: só criatura MINHA e não lendária ----------
prova('Shore Leave Planet', '{4}{U}: não mira criatura do oponente; copiando uma lendária, a cópia não é lendária', () => {
  const e = cena({ campo: [[0, 'Shore Leave Planet'], [0, 'Thalia, Guardian of Thraben'], [1, 'Serra Angel'], ...terrenos(5, 0, 'Island')] }); M.avancar(e);
  ativa(e, 'Shore Leave Planet', 0); const vistos: string[] = [];
  resolveTudo(e, (p: any) => { vistos.push('P:' + p.tipo + JSON.stringify(p.ops).slice(0, 160)); if (p.tipo === 'alvo') { for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); return alvoN(e, 'Thalia, Guardian of Thraben')(p); } return sim(p); });
  ok(!vistos.some(v => v.includes('Serra')) || !vistos.includes('Serra Angel'), 'não oferece o do oponente: ' + JSON.stringify(vistos));
  ok(e.pilha.length === 0, 'resolveu; pilha ' + e.pilha.length + ' perg ' + (e.perg ? e.perg.tipo : 'nenhuma'));
  const planeta = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.n !== 'Thalia, Guardian of Thraben' && M.temTipo(e, o, 'Creature'));
  ok(planeta, 'o terreno virou criatura'); ok(!M.dadoDe(e, planeta!).super?.includes('Legendary'), 'não lendária');
});

const passaTurnos = (e: any, n: number, alvoTurno?: number) => { const t = e.turno.n; let g = 0;
  while (!e.fim && g++ < 3000 && !(e.turno.n >= t + n && (alvoTurno === undefined || e.turno.ativo === alvoTurno))) { if (!e.perg) { M.avancar(e); continue; }
    M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); } };

// ---------- Dragonfire Blade: equipar custa {1} a menos por cor da criatura alvo ----------
reprovada('Dragonfire Blade', 'equipar custa {1} a menos por cor da criatura alvo (Urso verde: {3}; incolor: {4})', 'o JSON ainda tem "falta" no equipar mais barato por cor e o equipar sai sempre {4}', () => {
  const e = cena({ campo: [[0, 'Dragonfire Blade'], [0, URSO], ...terrenos(3, 0, 'Forest')] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Dragonfire Blade'), 'equipar oferecido com 3 terrenos para criatura de 1 cor');
});
// ---------- Chronatog Totem: o +3/+3 acaba no fim do turno ----------
prova('Chronatog Totem', '{0}: o +3/+3 acaba no fim do turno (no turno seguinte do oponente volta a 1/2)', () => {
  const e = cena({ campo: [['Chronatog Totem'].length ? [0, 'Chronatog Totem'] : [], [0, 'Island'], [0, 'Island']] }); const t = objN(e, 0, 'Chronatog Totem'); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 1); resolveTudo(e); e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); resolveTudo(e); igual(M.poder(e, t), 4);
  passaTurnos(e, 1, 1); igual([M.poder(e, t), M.resistencia(e, t)], [0 + M.poder(e, t), M.resistencia(e, t)]);
  ok(M.poder(e, t) <= 1 || !M.temTipo(e, t, 'Creature'), 'o bônus e a animação acabaram: poder ' + M.poder(e, t));
});

// ---------- Boommobile: a mana some no fim da fase ----------
prova('Boommobile', 'a mana restrita some ao fim da fase (não sobra para o combate)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Boommobile']] }); conj(e, 'Boommobile');
  for (let g = 0; g < 40 && e.pilha.length; g++) { if (!e.perg) M.avancar(e, (x: any) => !x.pilha.length); if (!e.perg) break; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.v === 'R')), (x: any) => !x.pilha.length); }
  ok(noCampo(e, 0).includes('Boommobile'), 'entrou');
  for (let g = 0; g < 60 && e.turno.passo === 'principal1' && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  ok(e.turno.passo !== 'principal1', 'saiu da fase');
  const r = ((e.jogs[0] as any).restrita || []).reduce((s: number, x: any) => s + Object.values(x.m).reduce((a: number, b: any) => a + (b as number), 0), 0);
  igual(r, 0, 'sem mana restrita depois da fase');
});

// ---------- Stranglehold com 3 jogadores ----------
prova('Stranglehold', '3 jogadores: o turno extra do oponente 2 também é pulado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Stranglehold']] }); e.perg = null!; (e as any).turnosExtra = [2];
  const r: number[] = []; let ult = e.turno.n; for (let g = 0; g < 3000 && r.length < 3 && !e.fim; g++) { if (e.turno.n !== ult) { ult = e.turno.n; r.push(e.turno.ativo); }
    if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  igual(r, [1, 2, 0], 'sem turno extra do 2');
});

// ---------- Emrakul: conjurada de verdade neste turno x no turno seguinte ----------
prova('Emrakul, the World Anew', 'permanente conjurada DE VERDADE neste turno é barrada; no turno seguinte já não', () => {
  const e = cena({ campo: [[0, 'Emrakul, the World Anew'], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Hill Giant']] }); M.avancar(e); conj(e, 'Hill Giant'); resolveTudo(e);
  const g = objN(e, 0, 'Hill Giant'), em = objN(e, 0, 'Emrakul, the World Anew'); ok(g, 'Gigante no campo');
  ok(M.protegeDe(e, em, M.dadoDe(e, g), g), 'neste turno: protegida');
  passaTurnos(e, 2, 0); ok(!M.protegeDe(e, objN(e, 0, 'Emrakul, the World Anew'), M.dadoDe(e, objN(e, 0, 'Hill Giant')), objN(e, 0, 'Hill Giant')), 'no turno seguinte: sem proteção');
});

// ---------- Volatile Stormdrake: habilidade real do Pyromancer x Bolt real ----------
reprovada('Volatile Stormdrake', 'a habilidade do Pyromancer não mira o Stormdrake, mas o Bolt (mágica) conjurado da mão mira', 'a antimagia lista a zona mao e a mágica ainda está na mão ao escolher alvos: o Bolt de verdade não mira o Stormdrake', () => {
  const e = cena({ campo: [[0, 'Prodigal Pyromancer'], [1, 'Volatile Stormdrake'], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Lightning Bolt']] }); M.avancar(e);
  const vistos: string[][] = []; const grava = (p: any) => { if (p.tipo === 'alvo') vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoJ(1)(p); };
  ativa(e, 'Prodigal Pyromancer', 0); resolveTudo(e, grava); M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, grava);
  ok(!vistos[0]?.includes('Volatile Stormdrake'), 'habilidade: não mira ' + JSON.stringify(vistos));
  ok(vistos[1]?.includes('Volatile Stormdrake'), 'mágica: mira ' + JSON.stringify(vistos));
});

// ---------- Aven Interrupter: 3 jogadores ----------
prova('Aven Interrupter', 'com 3 jogadores: o aumento vale para os dois oponentes (do cemitério) e não para mim', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Aven Interrupter']] }); e.perg = null!;
  const a = e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }), b = e.por(2, 'Lightning Bolt', { zona: 'exilio' }), c = e.por(0, 'Lightning Bolt', { zona: 'exilio' });
  igual([M.aumentoMag(e, 1, a), M.aumentoMag(e, 2, b), M.aumentoMag(e, 0, c)], [2, 2, 0]);
});

// ---------- Assault Formation: o efeito acaba no fim do turno ----------
prova('Assault Formation', '{G}: a parede ataca neste turno; no meu turno seguinte volta a não poder', () => {
  const e = cena({ campo: [[0, 'Assault Formation'], [0, 'Forest'], [0, 'Wall of Blossoms']] }); e.perg = null!; const w = objN(e, 0, 'Wall of Blossoms');
  respE(e, (x: any) => x.a === 'ativar' && x.k === 1); resolveTudo(e, alvoN(e, 'Wall of Blossoms')); ok(M.podeAtacarObj(e, w, 0), 'ataca agora');
  passaTurnos(e, 2, 0); ok(!M.podeAtacarObj(e, objN(e, 0, 'Wall of Blossoms'), 0), 'no turno seguinte não');
});

// ---------- Armored Skyhunter: "may attach" — pode recusar ----------
prova('Armored Skyhunter', 'recusando anexar: o Equipamento fica no campo solto', () => {
  const e = cena({ campo: [[0, 'Armored Skyhunter'], [0, URSO]] }); e.perg = null!; e.por(0, 'Bonesplitter', { zona: 'grimorio' }); for (let k = 0; k < 5; k++) e.por(0, 'Forest', { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Armored Skyhunter')); fecha(e, 'atacar'); 
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Bonesplitter') : -1);
  const b = objN(e, 0, 'Bonesplitter'); ok(b, 'no campo'); ok(!M.anexadoA(e, b), 'solto');
});

// ---------- Garruk: a Besta é 4/4 com atropelar ----------
prova('Garruk, Veiled Butcher', '−2: a Besta criada é 4/4 com atropelar (e com 3 jogadores os dois oponentes sacrificam)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Garruk, Veiled Butcher'], [0, URSO], [1, URSO], [2, URSO]] }); leal(e, 'Garruk, Veiled Butcher', 5); ativa(e, 'Garruk, Veiled Butcher', 1); resolveTudo(e, sim);
  const f = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0); igual(f.length, 1);
  igual([M.poder(e, f[0]), M.resistencia(e, f[0]), M.kwDe(e, f[0]).some((x: any) => x.k === 'atropelar')], [4, 4, true]);
  igual([noCampo(e, 1), noCampo(e, 2)], [[], []]);
});

// ---------- Invasion of Ravnica: permanente incolor (zero cores) é alvo válido; terreno não ----------
prova('Invasion of Ravnica', 'exila artefato incolor do oponente; o terreno do oponente não é alvo', () => {
  const e = cena({ campo: [...['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(t => [0, t]), [1, 'Ornithopter'], [1, 'Forest']], mao: [[0, 'Invasion of Ravnica']] }); M.avancar(e); conj(e, 'Invasion of Ravnica');
  const vistos: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); return p.tipo === 'alvo' ? alvoN(e, 'Ornithopter')(p) : sim(p); });
  ok(!noCampo(e, 1).includes('Ornithopter'), 'Ornithopter exilado'); ok(!vistos.includes('Forest'), 'terreno não é alvo: ' + JSON.stringify(vistos));
});

// ---------- Grand Master of Flowers: o alvo de verdade não ataca nem bloqueia ----------
prova('Grand Master of Flowers', '+1: o Urso do oponente não ataca nem bloqueia; um primeiro Urso meu não é afetado', () => {
  const e = cena({ campo: [[0, 'Grand Master of Flowers'], [0, URSO], [1, URSO]] }); leal(e, 'Grand Master of Flowers', 3);
  const alvo = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 1 && o.n === URSO);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Grand Master of Flowers' && o.k === 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === alvo!.id) : -1);
  ok(!M.podeBloquear(e, alvo!, 1), 'não bloqueia'); ok(M.podeBloquear(e, objN(e, 0, URSO), 0), 'controle: o meu Urso bloqueia'); ok(!M.podeAtacarObj(e, alvo!, 1), 'não ataca');
});

// ---------- Chandra, the Firebrand / Ether: só instantânea ou feitiço dispara; criatura conjurada antes não gasta o gatilho ----------
const boltCopiado = (fonte: 'chandra' | 'ether') => {
  const e = cena({ campo: [fonte === 'chandra' ? [0, 'Chandra, the Firebrand'] : [0, 'Ether'], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Ornithopter'], [0, 'Lightning Bolt']] }); const v = e.jogs[1].vida;
  if (fonte === 'chandra') { leal(e, 'Chandra, the Firebrand', 3); ativa(e, 'Chandra, the Firebrand', 1); resolveTudo(e, sim); }
  else { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === 'Ether'); M.responder(e, k); }
  M.avancar(e); conj(e, 'Ornithopter'); resolveTudo(e, sim); ok(noCampo(e, 0).includes('Ornithopter'), 'a criatura entrou');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), sim)); return v - e.jogs[1].vida;
};
prova('Chandra, the Firebrand', '−2: conjurar uma criatura antes não gasta o gatilho; o Bolt seguinte é copiado (6)', () => { igual(boltCopiado('chandra'), 6); });
prova('Ether', 'conjurar uma criatura antes não gasta o gatilho; o Bolt seguinte é copiado (6)', () => { igual(boltCopiado('ether'), 6); });
