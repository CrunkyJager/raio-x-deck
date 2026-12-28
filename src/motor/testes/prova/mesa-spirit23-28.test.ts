// src/motor/testes/prova/mesa-spirit23-28.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Sauron, the Dark Lord … Double Major). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const GB = 'Grizzly Bears', SA = 'Serra Angel', LB = 'Lightning Bolt';
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const oponenteConjura = (e: any, nome: string, terreno = 'Island', mira = (_p: any) => -1) => {   // o de mesa-spirit23-24.test.ts, com terreno e alvo
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, terreno); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    if (e.perg.tipo !== 'acao') { const k = mira(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.pilha.length > 0); continue; }
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e);
};

// ── Sauron, the Dark Lord ──
const SR = 'Sauron, the Dark Lord';
prova(SR, 'Whenever an opponent casts a spell, amass Orcs 1 (ficha Orc Army 0/0 com um +1/+1)', () => {
  const e = cena({ campo: [[0, SR]] }); oponenteConjura(e, 'Brainstorm'); resolveTudo(e);
  const a = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && (M.dadoDe(e, o).sub || []).includes('Army'));
  ok(a, 'tem Exército'); ok((M.dadoDe(e, a).sub || []).includes('Orc'), 'Orc'); igual(mais1(a), 1);
});
prova(SR, 'controle: mágica minha não amassa', () => {
  const e = cena({ campo: [[0, SR], [0, 'Island']], mao: [[0, 'Opt']] }); conjura(e, 'Opt');
  ok(!e.campo.some((i: number) => (M.dadoDe(e, e.objs[i]).sub || []).includes('Army')), 'sem Exército');
});
prova(SR, 'Whenever the Ring tempts you: may discard your hand; if you do, draw four (mão de 2 → 4 novas)', () => {
  const e = cena({ campo: [[0, SR]], mao: [[0, GB], [0, LB]] }); e.perg = null;
  M.executar(e, { op: 'tentarAnel', quem: 'voce' }, { voce: 0, este: objN(e, 0, SR).id, alvos: [], ilegal: {}, lki: {} }, ((_j: number, _t: string, ops: any[]) => ops[0]) as any);
  M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(mao(e), 4, 'comprou 4'); ok(naZona(e, 0, 'cemiterio').includes(GB) && naZona(e, 0, 'cemiterio').includes(LB), 'descartou a mão');
});
prova(SR, 'controle: recusando o descarte, a mão fica e não compra', () => {
  const e = cena({ campo: [[0, SR]], mao: [[0, GB], [0, LB]] }); e.perg = null;
  M.executar(e, { op: 'tentarAnel', quem: 'voce' }, { voce: 0, este: objN(e, 0, SR).id, alvos: [], ilegal: {}, lki: {} }, ((_j: number, _t: string, ops: any[]) => ops[0]) as any);
  M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  igual(naZona(e, 0, 'mao').sort(), [GB, LB].sort());
});
const SB0 = (paga: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : p.tipo === 'custo' ? 0 : -1;
prova(SR, 'Ward—Sacrifice a legendary artifact or legendary creature: o Murder do oponente sem lendário para sacrificar é anulado', () => {
  const e = cena({ campo: [[0, SR], [1, GB]] }); oponenteConjura(e, 'Murder', 'Swamp', miraObj(e, SR)); resolveTudo(e, SB0(true));
  ok(noCampo(e, 0).includes(SR), 'Sauron fica'); ok(naZona(e, 1, 'cemiterio').includes('Murder'), 'Murder anulado'); ok(noCampo(e, 1).includes(GB), 'o Urso (não lendário) não serve');
});
prova(SR, 'controle: com criatura lendária e sacrificando, o Murder resolve', () => {
  const e = cena({ campo: [[0, SR], [1, 'Krenko, Mob Boss']] }); oponenteConjura(e, 'Murder', 'Swamp', miraObj(e, SR)); resolveTudo(e, SB0(true));
  ok(naZona(e, 1, 'cemiterio').includes('Krenko, Mob Boss'), 'sacrificou o lendário'); ok(naZona(e, 0, 'cemiterio').includes(SR), 'Sauron morreu');
});

// ── Light-Paws: falta ──

// ── Slagwoods Bridge ──
const SB = 'Slagwoods Bridge';
prova(SB, 'enters tapped; Indestructible; {T}: Add {R} or {G}; é artefato terreno', () => {
  const e = cena({ campo: [], mao: [[0, SB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === SB); resolveTudo(e);
  const b = objN(e, 0, SB); ok(b.virada, 'entra virado'); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível');
  ok(M.temTipo(e, b, 'Artifact') && M.temTipo(e, b, 'Land'), 'artefato terreno');
  igual(M.carta(SB).atv[0].fx[0].prod, ['R', 'G']);
});

// ── Saw It Coming ──
const SC = 'Saw It Coming';
prova(SC, 'Counter target spell (anula o Bolt do oponente)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island')], mao: [[0, SC]] }); oponenteConjura(e, LB, 'Mountain', (p: any) => p.ops.findIndex((o: any) => o.jog === 0));
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SC); resolveTudo(e, miraObj(e, LB));
  ok(naZona(e, 1, 'cemiterio').includes(LB), 'Bolt anulado'); igual(vida(e, 0), 40, 'sem dano');
});

// ── Ravenous Squirrel ──
const RQ = 'Ravenous Squirrel';
prova(RQ, '{1}{B}{G}, Sacrifice an artifact or creature: gain 1 life and draw; e o gatilho de sacrificar dá +1/+1', () => {
  const e = cena({ campo: [[0, RQ], [0, GB], [0, 'Swamp'], [0, 'Forest'], [0, 'Forest']] }); const m0 = mao(e);
  ativar(e, RQ, 0, (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrificou o Urso'); igual([vida(e, 0), mao(e) - m0, mais1(objN(e, 0, RQ))], [41, 1, 1]);
});
prova(RQ, 'controle: sacrifício do oponente não conta', () => {
  const e = cena({ campo: [[0, RQ], [1, 'Viscera Seer'], [1, GB]] }); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Viscera Seer'); resolveTudo(e, (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1); ok(naZona(e, 1, 'cemiterio').includes(GB)); igual(mais1(objN(e, 0, RQ)), 0);
});

// ── River's Rebuke ──
const RR = "River's Rebuke";
prova(RR, 'Return all nonland permanents target player controls to their owner\'s hand (os do oponente; terrenos e os meus ficam)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, GB], [1, SA], [1, 'Sol Ring'], [1, 'Forest']], mao: [[0, RR]] });
  conjura(e, RR, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(noCampo(e, 1), ['Forest']); ok(naZona(e, 1, 'mao').includes(SA) && naZona(e, 1, 'mao').includes('Sol Ring'), 'voltaram à mão do dono');
  ok(noCampo(e, 0).includes(GB), 'o meu Urso fica');
});

// ── Light-Paws, Emperor's Voice: o gatilho todo em falta; só o corpo ──
prova("Light-Paws, Emperor's Voice", 'Legendary Creature — Fox Advisor 2/2 por {1}{W}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains')], mao: [[0, "Light-Paws, Emperor's Voice"]] }); conjura(e, "Light-Paws, Emperor's Voice");
  igual(pt(e, objN(e, 0, "Light-Paws, Emperor's Voice")), [2, 2]);
});

// ── Eluge, the Shoreless Sea ──
const EL = 'Eluge, the Shoreless Sea';
prova(EL, 'P/T = Ilhas que controlo; ao entrar põe marcador de enchente num terreno, que vira Ilha também (3 Ilhas + Floresta → 4/4)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Forest'], [0, 'Island']], mao: [[0, EL]] });
  conjura(e, EL, miraObj(e, 'Forest'));
  const fo = objN(e, 0, 'Forest'); igual((fo.marc as any)?.flood, 1, 'marcador na Floresta');
  ok((M.dadoDe(e, fo).sub || []).includes('Island') && (M.dadoDe(e, fo).sub || []).includes('Forest'), 'Ilha além de Floresta');
  igual(pt(e, objN(e, 0, EL)), [5, 5], '4 Ilhas + a Floresta inundada');
});
prova(EL, 'controle: Ilha do oponente não conta; ao atacar põe outro marcador', () => {
  const e = cena({ campo: [[0, EL], [0, 'Island'], [0, 'Swamp'], [1, 'Island']] }); igual(pt(e, objN(e, 0, EL)), [1, 1]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, EL)); fecha(e, 'atacar'); resolveTudo(e, miraObj(e, 'Swamp'));
  igual((objN(e, 0, 'Swamp').marc as any)?.flood, 1); igual(pt(e, objN(e, 0, EL)), [2, 2]);
});
prova(EL, 'Ilha enquanto tiver o marcador: a Eluge sai e a Floresta inundada continua Ilha; sem o marcador deixa de ser', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Forest']], mao: [[0, EL]] });
  conjura(e, EL, miraObj(e, 'Forest')); const fo = objN(e, 0, 'Forest');
  M.mover(e, objN(e, 0, EL).id, 'cemiterio'); ok((M.dadoDe(e, fo).sub || []).includes('Island'), 'continua Ilha sem a Eluge');
  (fo.marc as any).flood = 0; e.vCamada = (e.vCamada || 0) + 1; ok(!(M.dadoDe(e, fo).sub || []).includes('Island'), 'sem marcador não é Ilha');
  ok((M.dadoDe(e, fo).sub || []).includes('Forest'), 'Floresta');
});
const custoDe = (e: any, n: string) => { const c = M.custoComImposto(e, e.objs[e.por(0, n, { zona: 'mao' }).id]); return [c.g || 0, (c.p || []).join('')]; };
prova(EL, 'a 1ª instantânea/feitiço do turno custa {U} a menos por terreno inundado; sem {U} sobrando tira {1}', () => {
  const e = cena({ campo: [[0, EL], ...terrenos(2, 0, 'Island'), [0, 'Forest']] }); M.avancar(e);
  for (const n of ['Island', 'Forest']) (objN(e, 0, n).marc = { flood: 1 }); e.vCamada = (e.vCamada || 0) + 1;
  igual(custoDe(e, 'Counterspell'), [0, ''], 'UU − 2: grátis');
  igual(custoDe(e, 'Lightning Bolt'), [0, 'R'], 'R: os 2 descontos não acham U e não há genérico');
  igual(custoDe(e, 'Divination'), [1, ''], '2U → {1}: um tira o U, o outro um genérico');
});
prova(EL, 'controle: só a primeira do turno; criatura não; terreno sem marcador não conta', () => {
  const e = cena({ campo: [[0, EL], ...terrenos(3, 0, 'Island')], mao: [[0, 'Opt']] }); M.avancar(e);
  objN(e, 0, 'Island').marc = { flood: 1 }; e.vCamada = (e.vCamada || 0) + 1;
  igual(custoDe(e, 'Divination'), [2, ''], '1 inundado: 2U → {2} (tira o U)');
  igual(custoDe(e, 'Grizzly Bears'), [1, 'G'], 'criatura cheia');
  conjura(e, 'Opt'); igual(custoDe(e, 'Divination'), [2, 'U'], 'segunda do turno: cheia');
});

// ── Goblin Welder ──
const GW = 'Goblin Welder';
const cenaGW = (cfg: any) => {   // a cena não tem cemitério: entra no campo e vai ao cemitério do dono
  const e: any = cena({ campo: [...cfg.campo, ...cfg.cemiterio] });
  for (const [j, n] of cfg.cemiterio) M.mover(e, e.campo.find((i: number) => e.objs[i].n === n && e.objs[i].dono === j), 'cemiterio');
  return e;
};
const mira2 = (e: any, a0: [string, number], a1: [string, number]) => (p: any) => p.tipo !== 'alvo' ? -1   // no campo: a0 (pelo controlador); no cemitério: a1 (pelo dono)
  : p.ops.findIndex((o: any) => { if (o.o === undefined) return false; const x = e.objs[o.o], [n, j] = x.zona === 'campo' ? a0 : a1; return x.n === n && (x.zona === 'campo' ? x.ctrl : x.dono) === j; });
const ativaSo = (e: any, mira: (p: any) => number) => {   // ativa e escolhe os alvos, sem resolver
  if (!e.perg) M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === GW), (x: any) => x.pilha.length > 0 || x.perg?.tipo === 'alvo');
  for (let g = 0; !e.pilha.length && e.perg && g < 10; g++) { const k = mira(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'habilidade na pilha');
};
const resolveGW = (e: any) => M.avancar(e, (x: any) => !x.pilha.length);   // ativaSo para sem pergunta aberta: o resolveTudo não andaria

prova(GW, '{T}: troca o artefato do oponente pelo artefato do cemitério dele (o dele sacrifica, o do cemitério volta para ele)', () => {
  const e = cenaGW({ campo: [[0, GW], [1, 'Sol Ring']], cemiterio: [[1, 'Mind Stone'], [0, 'Arcane Signet']] }); M.avancar(e);
  ativaSo(e, mira2(e, ['Sol Ring', 1], ['Mind Stone', 1])); resolveGW(e);
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'Sol Ring sacrificado'); ok(noCampo(e, 1).includes('Mind Stone'), 'Mind Stone volta para o oponente');
  ok(naZona(e, 0, 'cemiterio').includes('Arcane Signet'), 'o meu fica');
});
prova(GW, 'controle: o 2º alvo tem que estar no cemitério de quem controla o 1º (meu Signet não é opção para o Sol Ring dele)', () => {
  const e = cenaGW({ campo: [[0, GW], [1, 'Sol Ring']], cemiterio: [[0, 'Arcane Signet'], [1, 'Mind Stone'], [1, 'Fellwar Stone']] }); M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === GW), (x: any) => x.pilha.length > 0 || x.perg?.tipo === 'alvo'); let vistos: string[] = [];
  for (let g = 0; !e.pilha.length && e.perg && g < 10; g++) {
    if (e.perg.tipo === 'alvo' && e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].zona === 'cemiterio')) vistos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n);
    const k = mira2(e, ['Sol Ring', 1], ['Mind Stone', 1])(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.pilha.length > 0);
  }
  ok(vistos.includes('Mind Stone') && !vistos.includes('Arcane Signet'), 'opções do 2º alvo: ' + vistos.join(','));
});
prova(GW, 'controle: só se os dois alvos ainda são válidos — a carta do cemitério some antes e o artefato não é sacrificado', () => {
  const e = cenaGW({ campo: [[0, GW], [1, 'Sol Ring']], cemiterio: [[1, 'Mind Stone']] }); M.avancar(e);
  ativaSo(e, mira2(e, ['Sol Ring', 1], ['Mind Stone', 1]));
  M.mover(e, e.jogs[1].zonas.cemiterio.find((i: number) => e.objs[i].n === 'Mind Stone'), 'exilio'); resolveGW(e);
  ok(noCampo(e, 1).includes('Sol Ring'), 'Sol Ring fica');
});
prova(GW, 'controle: o artefato muda de controlador antes de resolver — a carta do cemitério do antigo dono fica ilegal, nada acontece', () => {
  const e = cenaGW({ campo: [[0, GW], [1, 'Sol Ring']], cemiterio: [[1, 'Mind Stone']] }); M.avancar(e);
  ativaSo(e, mira2(e, ['Sol Ring', 1], ['Mind Stone', 1]));
  objN(e, 1, 'Sol Ring').ctrl = 0; resolveGW(e);
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring fica comigo'); ok(naZona(e, 1, 'cemiterio').includes('Mind Stone'), 'Mind Stone fica no cemitério');
});

// ── Autumn's Veil ──
const AV = "Autumn's Veil";
const mira = (e: any, nome: string) => { const m = e.por(1, nome, { zona: 'mao' }); return M.alcancavel(e, objN(e, 0, GB), 1, e.objs[m.id]); };   // mágica do oponente pode mirar o Urso? (702.11)
prova(AV, 'creatures you control can\'t be the targets of blue or black spells this turn (Murder e Unsummon do oponente não miram o Urso)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, GB]], mao: [[0, AV]] }); M.avancar(e); conjura(e, AV);
  ok(!mira(e, 'Murder'), 'Murder (preta)'); ok(!mira(e, 'Unsummon'), 'Unsummon (azul)');
  const ids = M.alvosPossiveis(e, M.carta('Murder').alvos[0], { voce: 1, este: e.por(1, 'Murder', { zona: 'mao' }).id }).map((x: any) => x.o);
  ok(!ids.includes(objN(e, 0, GB).id), 'fora da lista de alvos do Murder');
});
prova(AV, 'controle: Beast Within (verde) ainda mira; sem o Veil e no turno seguinte o Murder mira', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, GB]], mao: [[0, AV]] }); M.avancar(e); conjura(e, AV); ok(mira(e, 'Beast Within'), 'Beast Within');
  ok(mira(cena({ campo: [[0, GB]] }), 'Murder'), 'sem Veil');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(mira(e, 'Murder'), 'this turn: acabou');
});
prova(AV, 'só mágicas do oponente: Royal Assassin (habilidade preta) mira o Urso virado; o meu Murder mira o meu Urso', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, GB], [1, 'Royal Assassin']], mao: [[0, AV]] }); M.avancar(e); conjura(e, AV);
  const u = objN(e, 0, GB), ra = objN(e, 1, 'Royal Assassin'); u.virada = true;
  ok(M.alcancavel(e, u, 1, ra), 'habilidade de fonte preta mira (only spells)');
  const m = e.por(0, 'Murder', { zona: 'mao' }); ok(M.alcancavel(e, u, 0, e.objs[m.id]), 'minha mágica preta mira (your opponents control)');
});

// ── Crawling Sensation ──
const CS = 'Crawling Sensation';
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };   // o de banco30-lote35
const insetos = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && (M.dadoDe(e, e.objs[i]).sub || []).includes('Insect')).length;
prova(CS, 'terreno ao meu cemitério: ficha Inseto 1/1 verde; o segundo no mesmo turno não dá outra', () => {
  const e = cena({ campo: [[0, CS], [0, 'Forest'], [0, 'Swamp']] }); M.avancar(e);
  M.mover(e, objN(e, 0, 'Forest').id, 'cemiterio'); segue(e); resolveTudo(e); igual(insetos(e), 1, 'um Inseto');
  const i = e.campo.map((x: number) => e.objs[x]).find((o: any) => (M.dadoDe(e, o).sub || []).includes('Insect')); igual(pt(e, i), [1, 1]);
  M.mover(e, objN(e, 0, 'Swamp').id, 'cemiterio'); segue(e); resolveTudo(e); igual(insetos(e), 1, 'só a primeira vez no turno');
});
prova(CS, 'controle: carta que não é terreno ao cemitério não dá Inseto', () => {
  const e = cena({ campo: [[0, CS], [0, GB]] }); M.avancar(e); M.mover(e, objN(e, 0, GB).id, 'cemiterio'); segue(e); resolveTudo(e); igual(insetos(e), 0);
});
prova(CS, 'At the beginning of your upkeep, you may mill two cards', () => {
  const e = cena({ campo: [[0, CS]] }); andaAte(e, 'compra'); andaAte(e, 'principal1'); andaAte(e, 'compra', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(e.jogs[0].zonas.cemiterio.length >= 2, 'moeu 2');
});

// ── Double Major ──
const DM = 'Double Major';
prova(DM, 'Copy target creature spell you control (a cópia do Urso vira ficha: dois Ursos)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Island'], [0, 'Forest']], mao: [[0, GB], [0, DM]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DM); resolveTudo(e, miraObj(e, GB));
  igual(noCampo(e, 0).filter((n: string) => n === GB).length, 2, 'dois Ursos');
  ok(e.campo.some((i: number) => e.objs[i].n === GB && e.objs[i].ficha), 'um é ficha');
});
prova(DM, 'controle: mágica de criatura do oponente não é alvo', () => {
  const e = cena({ campo: [] }); const f = M.carta(DM).alvos[0].f; ok(f.ctrl === 'voce' && f.tipo.includes('Creature'));
});
