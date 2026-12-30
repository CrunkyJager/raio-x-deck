// src/motor/testes/prova/mesa-reprova94.test.ts — EXARCH nuvem 30/12: segunda prova (ângulos que os casos do conserto não cobriam).
// Esperado: Oracle (Scryfall), nunca o JSON do banco. Cartas: Halvar, Gonti Night Minister, Gwenom, Hoarding Broodlord, Grafdigger's Cage, Uro, Yawgmoth's Will, Walk-In Closet.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, noCampo, terrenos, conj, objN, ativa, andaAte, ate, atacaCom, fecha, naZona, respE } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;

// ── Halvar: "At the beginning of each combat, you may attach target Aura or Equipment attached to a creature you control to target creature you control."
const ateInicioCombate = (e: any, f: (p: any) => number) => {
  for (let k = 0; k < 60 && e.turno.passo !== 'inicioCombate'; k++) { if (!e.perg) { M.avancar(e); continue; } if (e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); else M.responder(e, Math.max(0, f(e.perg))); }
  resolveTudo(e, f);
};
prova('Halvar, God of Battle', 'o 2º alvo é "target creature you control" (o próprio Halvar vale): o Equipamento do Gigante vai para o Halvar', () => {
  const e = cena({ campo: [[0, 'Halvar, God of Battle'], [0, 'Hill Giant'], [0, 'Bonesplitter']] });
  const gi = objN(e, 0, 'Hill Giant'), bs = objN(e, 0, 'Bonesplitter'); bs.anexo = { id: gi.id, ts: gi.ts }; e.vCamada = (e.vCamada || 0) + 1;
  const vistos: string[][] = []; const f = (p: any) => { if (p.tipo === 'alvo') { vistos.push(p.ops.map((o: any) => e.objs[o.o]?.n)); return p.ops.findIndex((o: any) => e.objs[o.o]?.n !== 'Hill Giant'); } return sim(p); };
  M.avancar(e); ateInicioCombate(e, f);
  ok(vistos.every(v => v.every(n => n === 'Halvar, God of Battle' || n === 'Hill Giant')), 'só criaturas minhas como destino: ' + JSON.stringify(vistos));
  igual(M.anexadoA(e, bs)?.n, 'Halvar, God of Battle', 'foi para a outra criatura (Halvar)');
});
prova('Halvar, God of Battle', '"you may": recusando, o Equipamento fica onde estava', () => {
  const e = cena({ campo: [[0, 'Halvar, God of Battle'], [0, 'Hill Giant'], [0, 'Llanowar Elves'], [0, 'Bonesplitter']] });
  const gi = objN(e, 0, 'Hill Giant'), bs = objN(e, 0, 'Bonesplitter'); bs.anexo = { id: gi.id, ts: gi.ts }; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); ateInicioCombate(e, (p: any) => p.tipo === 'talvez' ? nao(p) : p.tipo === 'alvo' ? 0 : -1);
  igual(M.anexadoA(e, bs)?.n, 'Hill Giant');
});
prova('Halvar, God of Battle', '"each combat": no combate do turno do OPONENTE o gatilho também dispara (e o Equipamento muda)', () => {
  const e = cena({ campo: [[0, 'Halvar, God of Battle'], [0, 'Hill Giant'], [0, 'Llanowar Elves'], [0, 'Bonesplitter'], [1, 'Grizzly Bears']] });
  const gi = objN(e, 0, 'Hill Giant'), bs = objN(e, 0, 'Bonesplitter'); bs.anexo = { id: gi.id, ts: gi.ts }; e.vCamada = (e.vCamada || 0) + 1;
  e.perg = null; e.turno.ativo = 1; e.turno.passo = 'principal1';
  ateInicioCombate(e, (p: any) => p.tipo === 'talvez' ? sim(p) : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.o]?.n === 'Llanowar Elves')) : -1);
  igual([e.turno.ativo, M.anexadoA(e, bs)?.n], [1, 'Llanowar Elves']);
});

// ── Gonti, Night Minister
const GN = 'Gonti, Night Minister';
prova(GN, 'dano NÃO de combate (Shock) de criatura/mágica ao oponente do Gonti não exila o topo do grimório dele', () => {
  const e = cena({ campo: [[0, GN], [0, 'Hill Giant']], mao: [[0, 'Shock']] }); e.perg = null; const topo = e.jogs[1].zonas.grimorio.at(-1)!;
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, 'Hill Giant').id, fctrl: 0, combate: false, q: 3, jog: 1 }); M.avancar(e); resolveTudo(e);
  igual(e.objs[topo].zona, 'grimorio', 'topo intacto');
});
prova(GN, 'combate de verdade: minha criatura não bloqueada fere o oponente; exilo o topo dele virado para baixo e posso jogá-lo com mana de qualquer tipo', () => {
  const e = cena({ campo: [[0, GN], [0, 'Hill Giant'], ...terrenos(4, 0, 'Plains')] }); e.perg = null;
  e.por(1, 'Hill Giant', { zona: 'grimorio' }); const topo = e.jogs[1].zonas.grimorio.at(-1)!;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); resolveTudo(e);
  igual([e.objs[topo].zona, !!e.objs[topo].faceBaixo, !!M.permJogar(e, 0, e.objs[topo]), !!M.permJogar(e, 1, e.objs[topo])], ['exilio', true, true, false]);
  ok(M.podeConjurar(e, 0, e.objs[topo]), 'Hill Giant (3 genérico + R... ) pago só com Planícies: mana de qualquer tipo');
});
prova(GN, '3 jogadores: o jogador 2 conjura de exílio carta que não é dele; o Tesouro é do jogador 2 (nem do dono do Gonti, nem do dono da carta)', () => {
  const e = cena({ jogs: 3, campo: [[1, GN]], mao: [[2, 'Shock']] }); const sh = e.objs[e.jogs[2].zonas.mao[0]]; sh.dono = 0;
  M.mover(e, sh.id, 'pilha'); e.pilha.includes(sh.id) || e.pilha.push(sh.id); const o = e.objs[sh.id]; o.ctrl = 2; o.pil = { x: 0, alvos: [[{ jog: 1 }]], ctrl: 2, opc: {}, de: 'exilio' } as any;
  M.evento(e, { ev: 'conjura', j: 2, id: sh.id, de: 'exilio' }); M.avancar(e); resolveTudo(e);
  const t = (j: number) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j && e.objs[id].n === 'Treasure').length;
  igual([t(0), t(1), t(2)], [0, 0, 1]);
});

// ── Gwenom
prova('Gwenom, Remorseless', 'o topo do grimório do OPONENTE não pode ser jogado (é "your library"); o meu, sim', () => {
  const e = cena({ campo: [[0, 'Gwenom, Remorseless']] }); e.por(1, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  const meu = e.jogs[0].zonas.grimorio.at(-1)!, dele = e.jogs[1].zonas.grimorio.at(-1)!;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Gwenom, Remorseless')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual([M.podeConjurar(e, 0, e.objs[meu]), M.podeConjurar(e, 0, e.objs[dele])], [true, false]);
});
prova('Gwenom, Remorseless', 'a vida paga tem que ser o VM: Carta de VM 0 (Ornithopter) conjura de graça; a segunda carta do topo só depois que a primeira sai', () => {
  const e = cena({ campo: [[0, 'Gwenom, Remorseless']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Ornithopter', { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio; const topo = g.at(-1)!, abaixo = g.at(-2)!;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Gwenom, Remorseless')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  ok(!M.podeConjurar(e, 0, e.objs[abaixo]) || e.objs[abaixo].zona !== 'grimorio', 'só o topo é jogável');
  const v = e.jogs[0].vida; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === topo); resolveTudo(e);
  igual([e.objs[topo].zona, v - e.jogs[0].vida], ['campo', 0], 'Ornithopter VM 0: zero de vida');
  ok(M.podeConjurar(e, 0, e.objs[abaixo]), 'agora o Gigante é o topo');
});

// ── Hoarding Broodlord
prova('Hoarding Broodlord', 'sem o Broodlord no campo (saiu), a mágica do exílio não tem mais convocar', () => {
  const e = cena({ campo: [[0, 'Hoarding Broodlord']] }); const x = e.por(0, 'Hill Giant', { zona: 'exilio' }); ok(M.convoca(e, 0, x), 'com ele: convoca');
  M.mover(e, objN(e, 0, 'Hoarding Broodlord').id, 'cemiterio'); ok(!M.convoca(e, 0, x), 'sem ele: não');
});
prova('Hoarding Broodlord', 'grimório sem carta nenhuma achável: entra normalmente e não exila nada (3 jogadores: nada do grimório alheio)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, 'Hoarding Broodlord']] }); const antes = [1, 2].map(j => e.jogs[j].zonas.grimorio.length);
  while (e.jogs[0].zonas.grimorio.length) M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio');
  conj(e, 'Hoarding Broodlord'); resolveTudo(e);
  igual([noCampo(e, 0).includes('Hoarding Broodlord'), e.jogs[0].zonas.exilio.length, [1, 2].map(j => e.jogs[j].zonas.grimorio.length)], [true, 0, antes]);
});

// ── Grafdigger's Cage
const CG = "Grafdigger's Cage";
prova(CG, 'terreno-criatura (Dryad Arbor) no cemitério também não entra ("creature cards"); o terreno comum entra', () => {
  const e = cena({ campo: [[1, CG]] }); const a = e.por(0, 'Dryad Arbor', { zona: 'cemiterio' }), f = e.por(0, 'Forest', { zona: 'cemiterio' });
  ok(!M.aplicarEntrada(e, { id: a.id, ctrl: 0 }), 'Dryad Arbor barrada'); igual(e.objs[a.id].zona, 'cemiterio');
  ok(M.aplicarEntrada(e, { id: f.id, ctrl: 0 }), 'Forest entra'); igual(e.objs[f.id].zona, 'campo');
});
prova(CG, 'a Cage vale também para o dono dela (a minha Cage barra o MEU Reanimate), e some quando ela sai', () => {
  const e = cena({ campo: [[0, CG], ...terrenos(1, 0, 'Swamp')], mao: [[0, 'Reanimate']] }); const g = e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  ok(!M.aplicarEntrada(e, { id: g.id, ctrl: 0 }), 'minha Cage barra o meu'); M.mover(e, objN(e, 0, CG).id, 'cemiterio');
  ok(M.aplicarEntrada(e, { id: g.id, ctrl: 0 }), 'sem a Cage entra'); igual(e.objs[g.id].zona, 'campo');
});
prova(CG, 'não impede JOGAR terreno do cemitério (só proíbe conjurar mágica e criatura entrar): com Yawgmoth\'s Will o Forest ainda é oferecido', () => {
  const e = cena({ campo: [[1, CG], ...terrenos(4, 0, 'Swamp')], mao: [[0, "Yawgmoth's Will"]] }); e.pend = []; const f = e.por(0, 'Forest', { zona: 'cemiterio' });
  M.avancar(e); conj(e, "Yawgmoth's Will"); resolveTudo(e); if (!e.perg) M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === f.id), 'terreno do cemitério oferecido');
});

// ── Uro
const URO = "Uro, Titan of Nature's Wrath";
prova(URO, 'voltou ao campo por Reanimate (não foi conjurado, não escapou): é sacrificado', () => {
  const e = cena({ campo: terrenos(1, 0, 'Swamp'), mao: [[0, 'Reanimate']] }); e.pend = []; const u = e.por(0, URO, { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Reanimate'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o === u.id)) : sim(p));
  ok(!noCampo(e, 0).includes(URO), 'não ficou'); igual(e.objs[u.id].zona, 'cemiterio');
});
prova(URO, 'escapou uma vez, voltou à mão e foi conjurado de novo pelo custo normal: é sacrificado (a fuga antiga não vale)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Island')] }); const u = e.por(0, URO, { zona: 'cemiterio' });
  for (let i = 0; i < 5; i++) M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === u.id); resolveTudo(e); ok(noCampo(e, 0).includes(URO), 'escapou');
  M.mover(e, u.id, 'mao'); for (const id of e.campo.filter((i: number) => e.objs[i].n === 'Forest' || e.objs[i].n === 'Island')) e.objs[id].virada = false;
  const m = [...terrenos(3, 0, 'Forest')].map(() => e.por(0, 'Forest')); ok(m.length === 3); e.perg = null;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === u.id); resolveTudo(e);
  ok(!noCampo(e, 0).includes(URO), 'sacrificado'); 
});

// ── Yawgmoth's Will / Walk-In Closet
const YW = "Yawgmoth's Will";
prova(YW, 'mágica da MÃO que resolve (Shock) vai ao exílio, e a própria Yawgmoth\'s Will também (não fica no cemitério)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(2, 0, 'Mountain')], mao: [[0, YW], [0, 'Shock']] }); e.pend = [];
  M.avancar(e); conj(e, YW); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio').includes(YW), false, 'a Will não fica no cemitério'); igual(naZona(e, 0, 'exilio').includes(YW), true, 'a Will no exílio');
  M.avancar(e); conj(e, 'Shock'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([naZona(e, 0, 'exilio').includes('Shock'), naZona(e, 0, 'cemiterio').includes('Shock')], [true, false]);
});
prova(YW, 'criatura minha destruída no campo vai ao exílio, e a carta do oponente que morre no campo dele fica no cemitério dele', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(1, 0, 'Mountain'), [0, 'Grizzly Bears']], mao: [[0, YW]] }); e.pend = [];
  M.avancar(e); conj(e, YW); resolveTudo(e);
  const urso = objN(e, 0, 'Grizzly Bears'); M.mover(e, urso.id, 'cemiterio'); igual(e.objs[urso.id].zona, 'exilio');
  const dele = e.por(1, 'Hill Giant'); M.mover(e, dele.id, 'cemiterio'); igual(e.objs[dele.id].zona, 'cemiterio');
});
const WIC = 'Walk-In Closet';
prova(WIC, 'só a porta Walk-In Closet (sem destrancar a Cellar): joga terreno do cemitério, mas NÃO conjura mágica de lá e nada vai ao exílio', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, WIC]] }); const f = e.por(0, 'Forest', { zona: 'cemiterio' }), urso = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WIC && o.face !== 0); resolveTudo(e);
  ok(noCampo(e, 0).includes(WIC), 'a sala entrou');
  ok(!M.podeConjurar(e, 0, urso), 'mágica do cemitério: não'); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === f.id), 'terreno do cemitério: sim');
  const x = e.por(0, 'Hill Giant', { zona: 'mao' }); M.mover(e, x.id, 'cemiterio'); igual(x.zona, 'cemiterio', 'sem a Cellar, nada de exílio');
});
prova(WIC, 'Forgotten Cellar: carta que iria ao cemitério do jogador 2 (3 jogadores) segue para o cemitério dele; só as minhas vão ao exílio', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Forest'), mao: [[0, WIC]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WIC && o.face === 0); resolveTudo(e);
  const a = e.por(2, 'Grizzly Bears', { zona: 'mao' }), b = e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  M.mover(e, a.id, 'cemiterio'); M.mover(e, b.id, 'cemiterio'); igual([a.zona, b.zona], ['cemiterio', 'exilio'], 'moída minha: exílio');
});
