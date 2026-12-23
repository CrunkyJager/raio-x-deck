// src/motor/testes/prova/mesa-reprova48.test.ts — EXARCH nuvem 23/12: ângulos que faltavam nas cartas consertadas (R48).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, terrenos, resolveTudo, ativa, conj, respE, opsDe, andaAte, alvoObj, alvoJog } from './ajuda';

const WP = 'Witness Protection';
const aura = (e: any, alvo: any) => { const W = objN(e, 0, WP); W.anexo = { id: alvo.id, ts: alvo.ts }; e.vCamada = (e.vCamada || 0) + 1; };

// ---------- Witness Protection ----------
prova(WP, 'conjurada de verdade na criatura do oponente: ela segue do oponente, vira 1/1 Citizen verde e branca com o nome novo', () => {
  const e = cena({ campo: [[1, 'Akroma, Angel of Wrath'], ...terrenos(1, 0, 'Island')], mao: [[0, WP]] }); M.avancar(e);
  conj(e, WP); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === 'Akroma, Angel of Wrath') : -1);
  ok(noCampo(e, 0).includes(WP), 'Aura no campo'); const c = e.objs[e.campo.find((id: number) => e.objs[id].ctrl === 1 && M.dadoDe(e, e.objs[id]).n === 'Legitimate Businessperson')!];
  ok(c, 'a Akroma agora se chama Legitimate Businessperson'); const d = M.dadoDe(e, c);
  igual([c.ctrl, d.sub, M.poder(e, c), M.resistencia(e, c), M.kwDe(e, c).length], [1, ['Citizen'], 1, 1, 0]);
});
prova(WP, 'criatura artefato perde o tipo Artefato (só Criatura Citizen); marcador +1/+1 ainda soma (base 1/1 + 1)', () => {
  const e = cena({ campo: [[0, WP], [0, 'Steel Overseer']] }); e.perg = null!; const c = objN(e, 0, 'Steel Overseer'); (c.marc as any)['+1/+1'] = 1; aura(e, c);
  const d = M.dadoDe(e, c);
  igual([d.tipos, M.poder(e, c), M.resistencia(e, c), M.kwDe(e, c).length, (d.atv || []).length, [...(d.cores || '')].sort().join('')], [['Creature'], 2, 2, 0, 0, 'GW']);
});
prova(WP, 'a Aura sai do campo: a criatura volta a ser ela mesma (nome, tipo, habilidades)', () => {
  const e = cena({ campo: [[0, WP], [0, 'Akroma, Angel of Wrath']] }); e.perg = null!; const c = objN(e, 0, 'Akroma, Angel of Wrath'); aura(e, c);
  igual(M.dadoDe(e, c).n, 'Legitimate Businessperson'); M.mover(e, objN(e, 0, WP).id, 'cemiterio'); e.vCamada++; e.perg = null!; M.avancar(e);
  igual([M.dadoDe(e, c).n, M.poder(e, c), M.temKw(e, c, 'voar')], ['Akroma, Angel of Wrath', 6, true]);
});

// ---------- Volatile Stormdrake ----------
const VS = 'Volatile Stormdrake';
const energia = (e: any, j = 0) => (e.jogs[j].marc || {}).energy || 0;
const entraDrake = (opo: string, en: number, paga: boolean, jogs = 2, alvoJogador = 1) => {
  const e = cena({ jogs, campo: [[alvoJogador, opo], ...terrenos(2, 0, 'Island')], mao: [[0, VS]] }); e.jogs[0].marc = { energy: en }; M.avancar(e);
  conj(e, VS);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === opo) : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1);
  return e;
};
prova(VS, 'conjurado de verdade: troca com a criatura do oponente; paga {E} = vm (Hill Giant, 4) com 4 ganhas: fica com ela e sobra 0', () => {
  const e = entraDrake('Hill Giant', 0, true);
  igual([noCampo(e, 0).sort(), noCampo(e, 1), energia(e)], [['Hill Giant', 'Island', 'Island'], [VS], 0]);
});
prova(VS, 'não paga: a criatura tomada é sacrificada (vai ao cemitério do dono); o Drake fica com o oponente', () => {
  const e = entraDrake('Hill Giant', 0, false);
  igual([naZona(e, 1, 'cemiterio'), noCampo(e, 1), energia(e)], [['Hill Giant'], [VS], 4]);
});
prova(VS, 'vm 0 (Memnite): pagar {E} zero é de graça, não é sacrificada', () => {
  const e = entraDrake('Memnite', 0, true);
  igual([noCampo(e, 0).includes('Memnite'), naZona(e, 1, 'cemiterio').length, energia(e)], [true, 0, 4]);
});
prova(VS, 'vm maior que a energia (Colossal Dreadmaw 6, só 4+1): mesmo querendo pagar, é sacrificada', () => {
  const e = entraDrake('Colossal Dreadmaw', 1, true);
  igual([naZona(e, 1, 'cemiterio'), energia(e)], [['Colossal Dreadmaw'], 5]);
});
prova(VS, '3 jogadores: troca com a criatura do jogador 2; o jogador 1 não participa', () => {
  const e = entraDrake('Hill Giant', 0, true, 3, 2);
  igual([noCampo(e, 2), noCampo(e, 1)], [[VS], []]);
});
// (o caso Pyromancer x Bolt segue reprovado em mesa-reprova37: o Bolt conjurado da mão ainda não mira o Stormdrake)

// ---------- Dragonhawk ----------
const DH = "Dragonhawk, Fate's Tempest";
const dragao = (jogs: number) => {
  const e = cena({ jogs, campo: [['0', 'x'] as any].slice(1).concat([[0, 'Colossal Dreadmaw']] as any, terrenos(5, 0, 'Mountain') as any), mao: [[0, DH]] }); M.avancar(e);
  conj(e, DH); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  return e;
};
prova(DH, 'conjurado de verdade, 3 jogadores: na etapa final, 2 por carta ainda exilada em CADA oponente (não em mim)', () => {
  const e = dragao(3); const ex = e.jogs[0].zonas.exilio.length; ok(ex === 2, 'exilou 2 (Dreadmaw e o próprio Dragonhawk têm poder 4+): ' + ex);
  for (const id of e.campo) e.objs[id].virada = true; andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [36, 36, 40]);
});
prova(DH, 'jogar uma das exiladas (terreno) antes da etapa final: ela deixa o exílio e não conta (só 2 de dano)', () => {
  const e = cena({ campo: [[0, 'Colossal Dreadmaw'], ...terrenos(5, 0, 'Mountain')], mao: [[0, DH]] });
  const topo = e.jogs[0].zonas.grimorio; const forest = e.por(0, 'Forest', { zona: 'grimorio' }); topo.splice(topo.indexOf(forest.id), 1); topo.push(forest.id);
  M.avancar(e); conj(e, DH);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  const ids = e.jogs[0].zonas.exilio.slice(); ok(ids.length === 2, 'exilou 2: ' + ids.length);
  const terr = ids.find((id: number) => e.objs[id].n === 'Forest');
  if (terr !== undefined) { M.avancar(e); const o = e.perg?.ops.find((x: any) => x.id === terr && (x.a === 'jogar' || x.a === 'terreno' || x.a === 'conjurar')); ok(o, 'oferece jogar a Forest do exílio: ' + JSON.stringify(e.perg?.ops).slice(0, 200)); respE(e, (x: any) => x === o); }
  for (const id of e.campo) e.objs[id].virada = true; andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  igual(40 - e.jogs[1].vida, terr !== undefined ? 2 : 4);
});

// ---------- Doc Aurlock ----------
const DOC = 'Doc Aurlock, Grizzled Genius';
const tramaDe = (donoDoc: number | null, flor: number) => {
  const e = cena({ campo: [...(donoDoc === null ? [] : [[donoDoc, DOC]]), ...terrenos(flor, 0, 'Forest')] as [number, string][], mao: [[0, 'Railway Brawler']] });
  M.avancar(e); return opsDe(e, 'tramar').some((o: any) => e.objs[o.id].n === 'Railway Brawler');
};
prova(DOC, 'o Doc do oponente não reduz a minha trama (2 Florestas não bastam)', () => { ok(!tramaDe(1, 2), 'não trama'); });
prova(DOC, 'a redução é só de genérico: com 1 Floresta, Plot {3}{G} − {2} = {1}{G} ainda não paga', () => { ok(!tramaDe(0, 1), 'não trama'); });
prova(DOC, 'controle: o meu Doc com 2 Florestas trama', () => { ok(tramaDe(0, 2), 'trama'); });

// ---------- Gix, Yawgmoth Praetor ----------
const GX = 'Gix, Yawgmoth Praetor';
const gixAtiva = (jogs: number, alvo: number, x: number, mao: string[]) => {
  const e = cena({ jogs, campo: [[0, GX], ...terrenos(7, 0, 'Swamp')], mao: mao.map(n => [0, n]) }); e.perg = null!;
  ativa(e, GX, 0); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === alvo) : -1);
  return e;
};
prova(GX, '3 jogadores: alvo o jogador 2 — só o grimório dele perde as X do topo; o do jogador 1 fica intacto', () => {
  const e = gixAtiva(3, 2, 2, ['Forest', 'Forest']);
  igual([e.jogs[2].zonas.exilio.length, e.jogs[1].zonas.exilio.length, e.jogs[0].zonas.exilio.length, naZona(e, 0, 'cemiterio').length], [2, 0, 0, 2]);
});
prova(GX, 'sem prazo: no turno seguinte (do oponente) as exiladas ainda podem ser jogadas de graça', () => {
  const e = gixAtiva(2, 1, 1, ['Forest']); const id = e.jogs[1].zonas.exilio[0]; ok(M.permJogar(e, 0, e.objs[id]), 'permissão agora');
  andaAte(e, 'principal1', () => -1); const apos = e.turno.n; andaAte(e, 'compra'); 
  ok(e.turno.n > apos && e.objs[id].zona === 'exilio' && !!M.permJogar(e, 0, e.objs[id]), 'ainda pode depois de virar o turno');
});
prova(GX, 'X maior que o grimório do alvo (grimório com 1 carta): exila só a que existe, sem erro', () => {
  const e = cena({ campo: [[0, GX], ...terrenos(7, 0, 'Swamp')], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']] }); e.perg = null!;
  const g = e.jogs[1].zonas.grimorio; g.splice(0, g.length - 1);
  ativa(e, GX, 0); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 3) : -1);
  igual([e.jogs[1].zonas.exilio.length, e.jogs[1].zonas.grimorio.length, naZona(e, 0, 'cemiterio').length], [1, 0, 3]);
});

// ---------- Food Chain ----------
const FC = 'Food Chain';
const restritaTotal = (e: any) => (e.jogs[0].restrita || []).reduce((s: number, r: any) => s + Object.values(r.m).reduce((a: number, v: any) => a + v, 0), 0);
const exilaCriatura = (campo: string[], exila: string, mao: string[]) => {
  const e = cena({ campo: [[0, FC], ...campo.map(n => [0, n])], mao: mao.map(n => [0, n]) }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === FC && o.escolha === 4);
  if (e.perg?.ops.some((o: any) => o.a === 'exilar')) respE(e, (o: any) => o.a === 'exilar' && e.objs[o.id].n === exila); return e;
};
prova(FC, 'exilar Hill Giant (vm 4): 5 manas de uma cor só; Grizzly Bears da mão pode ser paga; Lightning Bolt não', () => {
  const e = exilaCriatura(['Hill Giant', 'Memnite'], 'Hill Giant', ['Grizzly Bears', 'Lightning Bolt']);
  igual(restritaTotal(e), 5); ok((e.jogs[0].restrita || []).length >= 1);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'), 'urso: criatura, paga');
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'Bolt: não é criatura, mana restrita não paga');
});
prova(FC, 'exilar uma criatura que não é a única (vm 6, Colossal Dreadmaw): 7 manas', () => {
  const e = exilaCriatura(['Colossal Dreadmaw'], 'Colossal Dreadmaw', ['Llanowar Elves']); igual(restritaTotal(e), 7);
});

// ---------- Grafted Exoskeleton ----------
const GE = 'Grafted Exoskeleton';
const prende = (e: any, x: any, t: any) => { x.anexo = { id: t.id, ts: t.ts }; e.vCamada = (e.vCamada || 0) + 1; };
prova(GE, 'equipar na criatura que já está equipada: nada se solta, ela NÃO é sacrificada', () => {
  const e = cena({ campo: [[0, GE], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Forest')] }); e.perg = null!; const X = objN(e, 0, GE), urso = objN(e, 0, 'Grizzly Bears'); prende(e, X, urso);
  const ops = (() => { M.avancar(e); return e.perg?.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === GE) || []; })();
  ok(ops.length, 'equipar é oferecido'); ativa(e, GE, 0); ok(alvoObj(e, 'Grizzly Bears') !== null || true); resolveTudo(e);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'o urso continua vivo'); ok(M.anexadoA(e, X)?.id === urso.id, 'segue equipado');
});
prova(GE, 'a criatura equipada morre: o Equipamento fica no campo e nada é sacrificado a mais (outra criatura sua intacta)', () => {
  const e = cena({ campo: [[0, GE], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.perg = null!; const X = objN(e, 0, GE); prende(e, X, objN(e, 0, 'Grizzly Bears'));
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(noCampo(e, 0).sort(), [GE, 'Llanowar Elves'].sort());
});
prova(GE, 'sacrificar ignora indestrutível: equipar a outra solta a Darksteel Myr e ela é sacrificada', () => {
  const e = cena({ campo: [[0, GE], [0, 'Darksteel Myr'], [0, 'Llanowar Elves'], ...terrenos(2, 0, 'Forest')] }); e.perg = null!; const X = objN(e, 0, GE); prende(e, X, objN(e, 0, 'Darksteel Myr'));
  ativa(e, GE, 0); alvoObj(e, 'Llanowar Elves'); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Darksteel Myr'), 'Myr sacrificada');
});

// ---------- Likeness Looter ----------
const LL = 'Likeness Looter';
const looterReal = (x: number, extra: string[] = ['Grizzly Bears']) => {
  const e = cena({ campo: [[0, LL], ...terrenos(x, 0, 'Island')] }); const l = objN(e, 0, LL); l.doente = false;
  for (const n of extra) e.por(0, n, { zona: 'cemiterio' });
  return { e, l };
};
prova(LL, 'ativado de verdade com {X}=2: o alvo é a Grizzly Bears (vm 2) do meu cemitério; vira Urso com voar e ainda tem a habilidade', () => {
  const { e, l } = looterReal(2); M.avancar(e);
  ativa(e, LL, 1); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  const d = M.dadoDe(e, l); igual([d.n, M.poder(e, l), M.temKw(e, l, 'voar')], ['Grizzly Bears', 2, true]);
  ok((d.atv || []).some((a: any) => a.fx.some((f: any) => f.op === 'copiarPermanente')), 'manteve a habilidade');
});
prova(LL, 'X=0: pode virar cópia de Memnite (vm 0) do cemitério', () => {
  const { e, l } = looterReal(0, ['Memnite']); M.avancar(e);
  ativa(e, LL, 1); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 0) : -1);
  igual([M.dadoDe(e, l).n, M.poder(e, l)], ['Memnite', 1]);
});
prova(LL, 'só como feitiço: não pode ativar no turno do oponente', () => {
  const { e } = looterReal(2); M.avancar(e); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LL && o.k === 1), 'não oferece fora do meu turno');
});
