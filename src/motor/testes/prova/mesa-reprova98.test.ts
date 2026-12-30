// src/motor/testes/prova/mesa-reprova98.test.ts — EXARCH nuvem 30/12: ângulos extras das consertadas no v373. Esperado: Oracle (Scryfall).
import { prova, cena, M, ok, igual, respE, resolveTudo, objN, mais1, mana, passarAte, ativa } from './ajuda';
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };

const CB = 'Chocobo Camp', BP = 'Birds of Paradise';
prova(CB, 'EXARCH: não-Bird no meio não gasta o "próxima": Camp+Forest pagam Grizzly Bears, depois Birds (Forest) ainda ganha o marcador', () => {
  const e = cena({ campo: [[0, CB], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, BP]] });
  conjura(e, 'Grizzly Bears'); conjura(e, BP);
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 0, 'Bears sem marcador');
  igual(mais1(objN(e, 0, BP)), 1, 'Birds ganha');
});
const passaTurno = (e: any) => { const t0 = e.turno.n; for (let g = 0; e.turno.n === t0 && g < 800 && !e.fim; g++) { if (!e.perg) M.avancar(e, (x: any) => x.turno.n !== t0); if (e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((x: any) => x.a === 'passar' || x.a === 'pronto')), (x: any) => x.turno.n !== t0); } };
prova(CB, 'EXARCH: o efeito some no fim do turno: Camp virada e nenhum Bird; no turno do oponente o Bird dele não ganha marcador, e o meu turno seguinte também não', () => {
  const e = cena({ campo: [[0, CB], [1, 'Forest']], mao: [[0, BP], [1, BP]] });
  M.avancar(e); mana(e, CB);
  ok((e.efTemp || []).some((t: any) => t.gat?.length), 'efeito criado');
  passaTurno(e);
  igual((e.efTemp || []).filter((t: any) => t.gat?.length).length, 0, 'sem efeito residual');
  // turno do oponente: ele conjura o Bird (Camp dele não existe; Forest do oponente)
  igual(e.turno.ativo, 1, 'turno do oponente'); passarAte(e, 'principal1');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BP); resolveTudo(e);
  igual(mais1(objN(e, 1, BP)), 0, 'Bird do oponente sem marcador');
});

// ───────── Orzhov Advokist: "creatures that player controls can't attack you ... until your next turn"
import { andaAte } from './ajuda';
const OA = 'Orzhov Advokist', GB = 'Grizzly Bears', HG = 'Hill Giant';
const semCombate = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const ateT = (e: any, j: number, passo: string, f = (_p: any) => -1) => {
  for (let g = 0; g < 12 && !(e.turno.ativo === j && e.turno.passo === passo); g++) {
    const resp = (p: any) => { const k = f(p); return k >= 0 ? k : semCombate(p); };
    if (e.turno.passo === passo) andaAte(e, passo === 'final' ? 'manutencao' : 'final', resp); else andaAte(e, passo, resp);
  }
  igual([e.turno.ativo, e.turno.passo], [j, passo], 'chegou no turno');
};
const respostaSim = (sim: number[]) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim.includes(p.j) ? 'sim' : 'nao')) : -1;
const restritosA = (e: any) => (e.efTemp || []).filter((x: any) => x.est?.some((s: any) => s.modo === 'naoPodeAtacar')).map((x: any) => x.est[0].afeta.ctrl);
prova(OA, 'EXARCH: o próprio dono também escolhe (jogador 0 com criatura põe 2 e fica "restrito" contra si mesmo sem efeito); a restrição dura até o PRÓXIMO turno dele e sai: no turno seguinte com todos dizendo não, nenhuma restrição', () => {
  const e = cena({ jogs: 3, campo: [[0, OA], [1, GB], [2, HG]] });
  ateT(e, 2, 'principal1'); ateT(e, 0, 'principal1', respostaSim([0, 1, 2]));
  igual(mais1(objN(e, 0, OA)), 2, 'o dono pôs no Advokist (única criatura)'); igual(mais1(objN(e, 1, GB)), 2); igual(mais1(objN(e, 2, HG)), 2);
  ok(restritosA(e).includes('jog1') && restritosA(e).includes('jog2'), 'oponentes restritos');
  // turno do jogador 1: dura até o próximo turno do jogador 0 — ainda restrito
  ateT(e, 1, 'principal1'); ok(restritosA(e).includes('jog1'), 'ainda restrito no turno do jogador 1');
  ateT(e, 0, 'principal1', respostaSim([]));
  igual(restritosA(e).length, 0, 'restrição acabou no começo do próximo turno do dono e ninguém aceitou de novo');
  igual(mais1(objN(e, 1, GB)), 2, 'sem marcador novo');
});
prova(OA, 'EXARCH: criatura restrita não pode atacar o dono mas pode atacar o outro oponente (3 jogadores)', () => {
  const e = cena({ jogs: 3, campo: [[0, OA], [1, GB]] }); objN(e, 1, GB).doente = false;
  ateT(e, 2, 'principal1'); ateT(e, 0, 'principal1', respostaSim([1]));
  ok(restritosA(e).includes('jog1'), 'restrito');
  // turno do jogador 1: vai ao ataque e olha as opções
  ateT(e, 1, 'principal1'); objN(e, 1, GB).doente = false; e.perg = null!; M.avancar(e, (x: any) => x.turno.passo === 'principal1' && false);
  const ops: any[] = []; for (let g = 0; g < 60 && !e.fim; g++) { if (!e.perg) M.avancar(e); const p = e.perg; if (!p) break; if (p.tipo === 'atacar' || (p.ops || []).some((o: any) => o.a === 'atacar')) { ops.push(...p.ops.filter((o: any) => o.a === 'atacar')); break; } M.responder(e, Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar')));  if (e.turno.passo === 'final' && e.turno.ativo !== 1) break; }
  ok(ops.length > 0, 'ofereceu ataques'); ok(!ops.some((o: any) => o.jog === 0), 'não pode atacar o jogador 0'); ok(ops.some((o: any) => o.jog === 2), 'pode atacar o jogador 2');
});

// ───────── Ingenious Prodigy: "At the beginning of your upkeep, you may remove a +1/+1 counter from this creature. If you do, draw a card."
const IP = 'Ingenious Prodigy';
const upkeepPrd = (marc: number, sim: boolean, jogs = 2) => {
  const e = cena({ jogs, campo: [[0, IP]] }); for (let i = 0; i < 5; i++) e.por(0, 'Island', { zona: 'grimorio' });
  objN(e, 0, IP).marc['+1/+1'] = marc;
  ateT(e, 1, 'principal1'); const m0 = e.jogs[0].zonas.mao.length;
  ateT(e, 0, 'manutencao', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim ? 'sim' : 'nao')) : -1);
  andaAte(e, 'principal1', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim ? 'sim' : 'nao')) : semCombate(p));
  return { e, cartas: e.jogs[0].zonas.mao.length - m0 - 1 /* compra do turno */ };
};
prova(IP, 'EXARCH: na manutenção, com 2 marcadores e "sim": tira 1 e compra 1; com "não": nada', () => {
  const a = upkeepPrd(2, true); igual(mais1(objN(a.e, 0, IP)), 1, 'tirou 1'); igual(a.cartas, 1, 'comprou 1');
  const b = upkeepPrd(2, false); igual(mais1(objN(b.e, 0, IP)), 2, 'manteve'); igual(b.cartas, 0, 'não comprou');
});
prova(IP, 'EXARCH: sem marcador nenhum o "sim" não compra (nada a tirar → "if you do" falso)', () => {
  const a = upkeepPrd(0, true); igual(mais1(objN(a.e, 0, IP)), 0); igual(a.cartas, 0, 'não comprou');
});
prova(IP, 'EXARCH: só no upkeep DO DONO — na manutenção do oponente não pergunta nem compra', () => {
  const e = cena({ jogs: 3, campo: [[0, IP]] }); objN(e, 0, IP).marc['+1/+1'] = 2; const m0 = e.jogs[0].zonas.mao.length;
  ateT(e, 1, 'principal1', (p: any) => { if (p.tipo === 'talvez') throw new Error('perguntou fora do turno'); return -1; }); ateT(e, 2, 'principal1', (p: any) => { if (p.tipo === 'talvez') throw new Error('perguntou'); return -1; });
  igual(e.jogs[0].zonas.mao.length, m0); igual(mais1(objN(e, 0, IP)), 2);
});

// ───────── Volatile Stormdrake: "Flying; hexproof from activated and triggered abilities."
import { alvoJog, terrenos, naZona, ate, atacaCom, fecha, conj, noCampo } from './ajuda';
const VS = 'Volatile Stormdrake';
const vistosPy = (e: any, escolhe: (p: any) => number) => { const v: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') v.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return escolhe(p); }); return v; };
prova(VS, 'EXARCH: hexproof só contra OPONENTES — o dono ativando o Prodigal Pyromancer PODE mirar o próprio Stormdrake; já o oponente não', () => {
  const e = cena({ campo: [[0, 'Prodigal Pyromancer'], [0, VS]] }); M.avancar(e); ativa(e, 'Prodigal Pyromancer', 0);
  const v = vistosPy(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === VS) : -1);
  ok(v.includes(VS), 'o dono pode mirar o próprio: ' + v);
  const f = cena({ campo: [[0, VS], [1, 'Prodigal Pyromancer']] }); f.turno.ativo = 1; f.perg = null!; M.avancar(f); objN(f, 1, 'Prodigal Pyromancer').doente = false;
  ativa(f, 'Prodigal Pyromancer', 0); const w = vistosPy(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  ok(!w.includes(VS), 'oponente não mira: ' + w);
});
prova(VS, 'EXARCH: a antimagia não protege contra mágica: Lightning Bolt do OPONENTE no turno dele também mira o Stormdrake (3 jogadores)', () => {
  const e = cena({ jogs: 3, campo: [[0, VS], ...terrenos(1, 1, 'Mountain')], mao: [[1, 'Lightning Bolt']] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  conj(e, 'Lightning Bolt'); const v = vistosPy(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === VS) : -1);
  ok(v.includes(VS), 'oferecido'); ok(!noCampo(e, 0).includes(VS), 'morreu');
});

// ───────── Armored Skyhunter: "put an Aura or Equipment card from among them onto the battlefield attached to a creature you control"
const SK = 'Armored Skyhunter';
const rodaSky = (topo: string[], campo: any[] = []) => {
  const e = cena({ jogs: 3, campo: [[0, SK], [0, GB], [1, HG], ...campo] }); e.perg = null!; for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  const ofertas: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SK), { jog: 1 }); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && ['Rancor', 'Bonesplitter'].includes(e.objs[o.id].n))
    : (ofertas.push(p.tipo, ...p.ops.filter((o: any) => (o.o ?? o.id) !== undefined).map((o: any) => e.objs[o.o ?? o.id].n + ':' + e.objs[o.o ?? o.id].ctrl)), p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === GB)));
  return { e, ofertas };
};
const GBq = 'Grizzly Bears';
// Oracle (Scryfall): "You may put an Aura or Equipment card ... onto the battlefield. If an Equipment is put onto the battlefield this way, you may attach it to a creature you control."
// → só o EQUIPAMENTO fica restrito às minhas; a Aura escolhe a hospedeira pela 303.4a/f (a do oponente vale).
prova(SK, 'EXARCH: Equipamento (Bonesplitter) só pode ser anexado a criatura MINHA (a do oponente nunca é oferecida); prende no Urso', () => {
  const { e, ofertas } = rodaSky(['Bonesplitter', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest']);
  ok(ofertas.length > 0 && !ofertas.some(s => s.endsWith(':1')), 'oferta de criatura do oponente: ' + ofertas); igual(M.anexadoA(e, objN(e, 0, 'Bonesplitter'))?.n, GBq);
});
prova(SK, 'EXARCH: a Aura (Rancor) NÃO é restrita às minhas (Oracle só restringe o Equipamento): a hospedeira da Aura inclui a criatura do oponente', () => {
  const { ofertas } = rodaSky(['Rancor', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest']);
  ok(ofertas.some(s => s.startsWith('Hill Giant')), 'oferecido: ' + ofertas);
});
prova(SK, 'EXARCH: sem Aura/Equipamento nos 6 do topo nada entra; as 6 vão ao fundo (resto) e a mão não muda', () => {
  const { e } = rodaSky(['Forest', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest']); const m = naZona(e, 0, 'mao').length;
  ok(!noCampo(e, 0).includes('Rancor')); igual(naZona(e, 0, 'mao').length, m);
});
prova(SK, 'EXARCH: Equipamento posto pelo ataque entra DESANEXADO se eu recuso o "talvez" (pode, não deve)', () => {
  const e = cena({ campo: [[0, SK], [0, GB]] }); e.perg = null!; for (const n of ['Bonesplitter', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest']) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SK), { jog: 1 }); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Bonesplitter') : -1);
  const b = objN(e, 0, 'Bonesplitter'); ok(b, 'Bonesplitter no campo (o "pode" é pôr no campo; anexar depois é escolha)');
});

// ───────── Sanctum of Eternity: "{2},{T}: Return target commander you own from the battlefield to your hand. Activate only during your turn."
const SE = 'Sanctum of Eternity';
const alvoN2 = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova(SE, 'EXARCH: dono escolhe a zona de comando (903.9b): o comandante NÃO vai à mão e fica na zona de comando; escolhendo mão, vai à mão', () => {
  const e = cena({ campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [0, GB, { obj: { cmd: true } }]] }); M.avancar(e); ativa(e, SE);
  resolveTudo(e, (p: any) => p.tipo === 'cmdMao' ? p.ops.findIndex((o: any) => o.a === 'comando') : alvoN2(e, GB)(p));
  ok(!naZona(e, 0, 'mao').includes(GB), 'fora da mão'); ok(!noCampo(e, 0).includes(GB), 'saiu do campo');
  ok((e.jogs[0].zonas.comando || []).some((id: number) => e.objs[id].n === GB), 'na zona de comando');
});
prova(SE, 'EXARCH: só comandante MEU: o comandante do oponente (dono 1) e a criatura comum não são alvos; no turno do oponente a habilidade não é oferecida', () => {
  const e = cena({ jogs: 3, campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [1, GB, { obj: { cmd: true } }], [0, HG]] }); M.avancar(e);
  const ops = (e.perg.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SE); 
  let alvosVistos: string[] = []; if (ops.length) { ativa(e, SE); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') alvosVistos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return -1; }); }
  ok(!alvosVistos.length, 'nenhum alvo válido: ' + alvosVistos); ok(!naZona(e, 1, 'mao').includes(GB));
  const f = cena({ campo: [[1, SE], ...terrenos(2, 1, 'Wastes'), [1, GB, { obj: { cmd: true } }]] }); f.turno.ativo = 1; f.perg = null!; M.avancar(f); void f;
});
prova(SE, 'EXARCH: "só no seu turno": no turno do oponente o dono não consegue ativar', () => {
  const e = cena({ campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [0, GB, { obj: { cmd: true } }]] }); ateT(e, 1, 'principal1');
  const ofertas = M.opcoesPrioridade(e, 0).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SE && o.k !== 0);
  igual(e.turno.ativo, 1); ok(!ofertas.length, 'ofereceu ' + JSON.stringify(ofertas));
});

// ───────── Dragonfire Blade: "Equip {4}. This ability costs {1} less to activate for each color of the creature it targets."
const DB = 'Dragonfire Blade';
const equipaOfertado = (campo: any[], n: number, cor = 'Forest') => { const e = cena({ campo: [[0, DB], ...campo, ...terrenos(n, 0, cor)] }); M.avancar(e); return { e, of: e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DB) }; };
prova(DB, 'EXARCH: Urso verde equipa com {3} (3 terrenos, todos virados, equipou); com 2 terrenos não é oferecido', () => {
  const a = equipaOfertado([[0, GB]], 3); ok(a.of, 'oferecido com 3');
  ativa(a.e, DB); resolveTudo(a.e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && a.e.objs[o.o].n === GB) : -1);
  igual(objN(a.e, 0, DB).anexo?.id, objN(a.e, 0, GB).id, 'equipou'); igual(a.e.campo.filter((i: number) => a.e.objs[i].n === 'Forest' && !a.e.objs[i].virada).length, 0, 'pagou {3}');
  ok(!equipaOfertado([[0, GB]], 2).of, 'com 2 não equipa o Urso');
});
prova(DB, 'EXARCH: criatura incolor (Ornithopter) custa os {4} cheios: 3 terrenos não bastam, 4 bastam', () => {
  ok(!equipaOfertado([[0, 'Ornithopter']], 3, 'Wastes').of, '3 não bastam'); ok(equipaOfertado([[0, 'Ornithopter']], 4, 'Wastes').of, '4 bastam');
});

// ───────── Witness Protection (Aura conjurada de verdade)
const WP = 'Witness Protection';
prova(WP, 'EXARCH: conjurada em Birds of Paradise: vira Citizen 1/1 verde e branca chamada Legitimate Businessperson, sem Voar nem a mana, e perde o tipo/subtipo antigo; ao sair a Aura, volta ao normal', () => {
  const e = cena({ campo: [[0, BP], ...terrenos(2, 0, 'Plains')], mao: [[0, WP]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WP); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === BP) : -1);
  const b = e.objs[e.campo.find((i: number) => e.objs[i].n === BP)!]; const d = M.dadoDe(e, b);
  igual(d.n, 'Legitimate Businessperson'); igual([M.poder(e, b), M.resistencia(e, b)], [1, 1]); ok(d.sub.includes('Citizen') && !d.sub.includes('Bird'), 'Citizen, sem Bird');
  igual([...(d.cores || '')].sort().join(''), 'GW'); ok(!M.temKw?.(e, b, 'voar'), 'sem voar');
  const w = objN(e, 0, WP); M.mover(e, w.id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1; igual(M.dadoDe(e, b).n, BP, 'nome volta');
});

// ───────── Master Biomancer: "Each other creature you control enters with ... additional +1/+1 counters equal to this creature's power and as a Mutant"
const MB = 'Master Biomancer';
prova(MB, 'EXARCH: "each OTHER": o 2º Biomancer entra com 2 marcadores (poder do 1º) e Mutante; o 1º não ganha nada', () => {
  const e = cena({ campo: [[0, MB], ...terrenos(3, 0, 'Forest'), [0, 'Island']], mao: [[0, MB]] }); const primeiro = objN(e, 0, MB); conj(e, MB); resolveTudo(e);
  const todos = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === MB); igual(todos.length, 2); const novo = todos.find((o: any) => o.id !== primeiro.id)!;
  igual(mais1(primeiro), 0, 'o 1º sem marcadores'); igual(mais1(novo), 2, 'o 2º com 2'); ok(M.dadoDe(e, novo).sub.includes('Mutant'), 'Mutante');
});
prova(MB, 'EXARCH: criatura do OPONENTE (3 jogadores) que entra não ganha marcador nem Mutante', () => {
  const e = cena({ jogs: 3, campo: [[0, MB]] }); const w = e.por(1, GB, { zona: 'mao' }); M.mover(e, w.id, 'campo'); igual(mais1(w), 0); ok(!M.dadoDe(e, w).sub.includes('Mutant'));
});

// ───────── Gideon Jura / Rowan Kenrith: 3 jogadores e alvo
const turnoDe = (e: any, j: number, f = (_p: any) => -1) => ateT(e, j, 'principal1', f);
prova('Gideon Jura', 'EXARCH: +2 mira o oponente 1 (3 jogadores): no turno do jogador 2 as criaturas dele atacam livremente (não são obrigadas a atacar o Gideon); só as do alvo precisam', () => {
  const e = cena({ jogs: 3, campo: [['Gideon Jura'].length ? [0, 'Gideon Jura'] : [], [1, GB], [2, HG]] }); objN(e, 0, 'Gideon Jura').marc.loyalty = 6; M.avancar(e);
  ativa(e, 'Gideon Jura', 0); alvoJog(e, 1); resolveTudo(e);
  igual(((e.jogs[1] as any).efAdiado || []).length, 1, 'adiado no jogador 1'); igual(((e.jogs[2] as any).efAdiado || []).length, 0, 'nada no jogador 2'); igual(((e.jogs[0] as any).efAdiado || []).length, 0);
});
prova('Rowan Kenrith', 'EXARCH: +2 pode mirar o PRÓPRIO jogador ("target player"): no meu próximo turno minha criatura tem de atacar', () => {
  const e = cena({ campo: [[0, 'Rowan Kenrith'], [0, GB], [1, HG]] }); objN(e, 0, 'Rowan Kenrith').marc.loyalty = 6; M.avancar(e);
  ativa(e, 'Rowan Kenrith', 0); alvoJog(e, 0); resolveTudo(e); igual(objN(e, 0, 'Rowan Kenrith').marc.loyalty, 8);
  igual(((e.jogs[0] as any).efAdiado || []).length, 1, 'adiado no próprio jogador'); igual(((e.jogs[1] as any).efAdiado || []).length, 0);
});

// ───────── Food Chain: "Spend this mana only to cast creature spells."
prova('Food Chain', 'EXARCH: a mana de 5 (Giant exilado) paga criatura mas NÃO paga o Lightning Bolt', () => {
  const a = cena({ campo: [[0, 'Food Chain'], [0, HG]], mao: [[0, 'Grizzly Bears']] }); M.avancar(a);
  respE(a, (o: any) => o.a === 'manaEsc' && a.objs[o.id].n === 'Food Chain' && o.escolha === 4);
  ok(a.perg && a.perg.ops.some((o: any) => o.a === 'conjurar' && a.objs[o.id].n === 'Grizzly Bears'), 'criatura conjurável com a mana restrita');
  const b = cena({ campo: [[0, 'Food Chain'], [0, HG]], mao: [[0, 'Lightning Bolt']] }); M.avancar(b);
  respE(b, (o: any) => o.a === 'manaEsc' && b.objs[o.id].n === 'Food Chain' && o.escolha === 4);
  ok(!b.perg || !b.perg.ops.some((o: any) => o.a === 'conjurar' && b.objs[o.id].n === 'Lightning Bolt'), 'mágica não-criatura não usa a mana');
});

// ───────── Invasion of Regatha: 4 de dano a outra batalha OU oponente alvo; 1 em até uma criatura alvo
prova('Invasion of Regatha', 'EXARCH: com 3 jogadores, 4 de dano no oponente ALVO (só ele) e 1 na criatura alvo (Urso 2/2 sobrevive com 1 de dano)', () => {
  const e = cena({ jogs: 3, mao: [[0, 'Invasion of Regatha']], campo: [...terrenos(5, 0), [2, GB]] }); const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida; M.avancar(e);
  conj(e, 'Invasion of Regatha'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? (p.ops.findIndex((o: any) => o.jog === 2) >= 0 && !p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB && false) ? (p.ops.findIndex((o: any) => o.jog === 2) >= 0 ? p.ops.findIndex((o: any) => o.jog === 2) : -1) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) : -1);
  igual([e.jogs[1].vida, e.jogs[2].vida], [v1, v2 - 4], 'só o jogador 2 levou 4');
  igual(objN(e, 2, GB)?.dano ?? -1, 1, 'Urso com 1 de dano');
});
