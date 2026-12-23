// src/motor/testes/prova/mesa-spirit23-31.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (O'aka … Damnable Pact). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const ativs = (e: any, n: string) => { if (!e.perg) M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const miraJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-resto.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
};

// ── O'aka, Traveling Merchant ──
const OK = "O'aka, Traveling Merchant";
prova(OK, '{T}, Remove a counter from a nonland permanent you control: Draw a card (tira o +1/+1 do Urso e compra)', () => {
  const e = cena({ campo: [[0, OK], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]] }); const m0 = mao(e);
  ativar(e, OK); igual(mao(e), m0 + 1, 'comprou'); igual(mais1(objN(e, 0, GB)), 0, 'o marcador saiu'); ok(objN(e, 0, OK).virada, 'virou');
});
prova(OK, 'controle: marcador só em terreno meu ou em permanente do oponente não paga (não ativa)', () => {
  const e = cena({ campo: [[0, OK], [0, 'Forest', { obj: { marc: { charge: 1 } } }], [1, GB, { obj: { marc: { '+1/+1': 1 } } }]] });
  igual(ativs(e, OK).length, 0, 'sem permanente não-terreno minha com marcador');
});

// ── Oppression ──
const OP = 'Oppression';
prova(OP, 'Whenever a player casts a spell, that player discards a card (eu conjuro o Urso: descarto o Gigante)', () => {
  const e = cena({ campo: [[0, OP], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, HG]] });
  conjura(e, GB); ok(noCampo(e, 0).includes(GB), 'o Urso entrou'); ok(naZona(e, 0, 'cemiterio').includes(HG), 'descartei o Gigante'); igual(mao(e), 0);
});
prova(OP, 'o oponente conjura: é ELE quem descarta (eu não)', () => {
  const e = cena({ campo: [[0, OP]], mao: [[0, HG]] }); e.por(1, GB, { zona: 'mao' }); oponenteConjura(e, 'Brainstorm'); M.avancar(e); resolveTudo(e);
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o oponente descartou o Urso'); ok(naZona(e, 0, 'mao').includes(HG), 'a minha mão ficou');
});

// ── Lurking Predators ──
const LP = 'Lurking Predators';
prova(LP, 'Whenever an opponent casts a spell, reveal the top card: creature card → battlefield (o Gigante do topo entra no meu campo)', () => {
  const e = cena({ campo: [[0, LP]] }); e.por(0, HG, { zona: 'grimorio' }); oponenteConjura(e, 'Brainstorm'); M.avancar(e); resolveTudo(e);
  ok(noCampo(e, 0).includes(HG), 'o Gigante entrou'); ok(!naZona(e, 0, 'grimorio').includes(HG), 'saiu do grimório');
});
prova(LP, 'controle: topo que não é criatura não entra (o Bolt fica no grimório); a minha mágica não dispara', () => {
  const e = cena({ campo: [[0, LP]] }); e.por(0, LB, { zona: 'grimorio' }); oponenteConjura(e, 'Brainstorm'); M.avancar(e); resolveTudo(e);
  ok(!noCampo(e, 0).includes(LB), 'não entra'); ok(naZona(e, 0, 'grimorio').includes(LB), 'continua no grimório');
  const f = cena({ campo: [[0, LP], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); f.por(0, HG, { zona: 'grimorio' }); conjura(f, GB);
  ok(!noCampo(f, 0).includes(HG), 'a minha mágica não revela'); igual(topo(f), HG);
});

// ── Basim Ibn Ishaq ──
const BI = 'Basim Ibn Ishaq';
prova(BI, 'Whenever you cast a historic spell, draw a card; Basim can\'t be blocked this turn; uma vez por turno', () => {
  const e = cena({ campo: [[0, BI], [1, GB], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Sol Ring'], [0, 'Sol Ring']] }); const m0 = mao(e);
  ok(M.bloqueiaEste(e, objN(e, 1, GB), objN(e, 0, BI)), 'antes: o Urso bloqueia');
  conjura(e, 'Sol Ring'); igual(mao(e), m0 - 1 + 1, 'comprou uma'); ok(!M.bloqueiaEste(e, objN(e, 1, GB), objN(e, 0, BI)), 'agora não pode ser bloqueado');
  conjura(e, 'Sol Ring'); igual(mao(e), m0 - 2 + 1, 'o segundo histórico no turno não compra');
});
prova(BI, 'controle: mágica não histórica (Urso) não compra', () => {
  const e = cena({ campo: [[0, BI], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); const m0 = mao(e); conjura(e, GB); igual(mao(e), m0 - 1);
});
prova(BI, 'Whenever Basim deals combat damage to a player, put a +1/+1 counter on it', () => {
  const e = cena({ campo: [[0, BI]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BI)); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual(vida(e, 1), 38, 'causou 2'); igual(mais1(objN(e, 0, BI)), 1, 'ganhou +1/+1');
});

// ── Hazel of the Rootbloom ──
const HZ = 'Hazel of the Rootbloom';
const ficha = (e: any, sub: string, j = 0) => M.criarFicha(e, j, { nome: sub, pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: [sub] } as any);
prova(HZ, 'At the beginning of your end step, create a token copy of target token you control (Rato: uma cópia)', () => {
  const e = cena({ campo: [[0, HZ]] }); ficha(e, 'Rat'); andaAte(e, 'limpeza'); igual(fichas(e, 0, 'Rat').length, 2, '1 + 1 cópia');
});
prova(HZ, 'If that token is a Squirrel, instead create two copies (Esquilo: duas)', () => {
  const e = cena({ campo: [[0, HZ]] }); ficha(e, 'Squirrel'); andaAte(e, 'limpeza'); igual(fichas(e, 0, 'Squirrel').length, 3, '1 + 2 cópias');
});
prova(HZ, 'controle: ficha do oponente não é alvo (sem ficha minha não cria nada)', () => {
  const e = cena({ campo: [[0, HZ]] }); ficha(e, 'Squirrel', 1); andaAte(e, 'limpeza'); igual(fichas(e, 0).length, 0); igual(fichas(e, 1).length, 1);
});

// ── Karametra, God of Harvests ──
const KA = 'Karametra, God of Harvests';
prova(KA, 'Indestructible; com devoção a verde e branco < 7 não é criatura', () => {
  const e = cena({ campo: [[0, KA]] }); const k = objN(e, 0, KA);
  ok(M.temKw(e, k, 'indestrutivel'), 'indestrutível'); ok(!M.temTipo(e, k, 'Creature'), 'devoção 2: não é criatura'); ok(M.temTipo(e, k, 'Enchantment'));
});
prova(KA, 'controle: com devoção 7 vira criatura (Karametra 2 + cinco Llanowar Elves = 7); com quatro (6) não', () => {
  const e = cena({ campo: [[0, KA], ...terrenos(5, 0, 'Llanowar Elves')] }); ok(M.temTipo(e, objN(e, 0, KA), 'Creature'), '7: é criatura');
  const f = cena({ campo: [[0, KA], ...terrenos(4, 0, 'Llanowar Elves')] }); ok(!M.temTipo(f, objN(f, 0, KA), 'Creature'), '6: não é');
});
prova(KA, 'Whenever you cast a creature spell, you may search for a Forest or Plains card, put it onto the battlefield tapped', () => {
  const e = cena({ campo: [[0, KA], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); e.por(0, 'Plains', { zona: 'grimorio' });
  conjura(e, GB, (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? 0 : -1);
  const pl = objN(e, 0, 'Plains'); ok(pl, 'a Planície entrou'); ok(pl.virada, 'virada'); ok(noCampo(e, 0).includes(GB));
});
prova(KA, 'controle: mágica que não é criatura (Sol Ring) não busca', () => {
  const e = cena({ campo: [[0, KA], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  conjura(e, 'Sol Ring'); ok(!objN(e, 0, 'Forest'), 'não buscou');
});

// ── Inferno Titan ──
const IT = 'Inferno Titan';
const alvos = (e: any, ...ns: (string | number)[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const n = ns[k++]; if (n === undefined) return p.ops.findIndex((o: any) => o.a === 'pronto'); return typeof n === 'number' ? p.ops.findIndex((o: any) => o.jog === n) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); }; };
const div = (...vs: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'dividir') return -1; const v = vs[k++]; return p.ops.findIndex((o: any) => o.v === v); }; };
prova(IT, 'Whenever this enters, 3 damage divided among one, two, or three targets (2 no Urso, 1 no oponente)', () => {
  const e = cena({ campo: [...terrenos(6, 0), [1, GB]], mao: [[0, IT]] }); conjura(e, IT, ou(alvos(e, GB, 1), div(2)));
  ok(!objN(e, 1, GB), 'o Urso morreu'); igual(vida(e, 1), 39, 'o oponente levou 1'); ok(objN(e, 0, IT));
});
prova(IT, 'um alvo só: os 3 no oponente', () => {
  const e = cena({ campo: terrenos(6, 0), mao: [[0, IT]] }); conjura(e, IT, alvos(e, 1)); igual(vida(e, 1), 37);
});
prova(IT, 'Whenever this attacks, também 3 divididos (ataca e mata o Gigante 3/3 do oponente)', () => {
  const e = cena({ campo: [[0, IT], [1, HG]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, IT)); fecha(e, 'atacar');
  resolveTudo(e, alvos(e, HG)); ok(!objN(e, 1, HG), 'o Gigante morreu no gatilho de ataque');
});
prova(IT, '{R}: +1/+0 until end of turn', () => {
  const e = cena({ campo: [[0, IT], [0, 'Mountain']] }); ativar(e, IT); igual(M.poder(e, objN(e, 0, IT)), 7); igual(M.resistencia(e, objN(e, 0, IT)), 6);
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(M.poder(e, objN(e, 0, IT)), 6, 'acabou no fim do turno');
});

// ── Lunarch Veteran // Luminous Phantom ──
const LV = 'Lunarch Veteran';
prova('Lunarch Veteran // Luminous Phantom', 'Whenever another creature you control enters, you gain 1 life', () => {
  const e = cena({ campo: [[0, LV], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(e, GB); igual(vida(e, 0), 41);
});
prova('Lunarch Veteran // Luminous Phantom', 'controle: criatura do oponente entrando não dá vida', () => {
  const e = cena({ campo: [[0, LV]] }); e.por(1, GB); igual(vida(e, 0), 40);
});

const LUM = { obj: { face: 1 } };
prova('Lunarch Veteran // Luminous Phantom', 'Luminous Phantom: Flying; another creature you control leaves the battlefield → gain 1 life', () => {
  const e = cena({ campo: [[0, LV, LUM], [0, GB], [1, HG]] }); const l = objN(e, 0, LV);
  ok(M.temKw(e, l, 'voar'), 'voa'); M.mover(e, objN(e, 0, GB).id, 'cemiterio'); resolveTudo(e); M.avancar(e); resolveTudo(e); igual(vida(e, 0), 41, 'o Urso saiu: +1');
  M.mover(e, objN(e, 1, HG).id, 'cemiterio'); M.avancar(e); resolveTudo(e); igual(vida(e, 0), 41, 'controle: a do oponente não');
});
prova('Lunarch Veteran // Luminous Phantom', 'If Luminous Phantom would be put into a graveyard from anywhere, exile it instead', () => {
  const e = cena({ campo: [[0, LV, LUM]] }); e.vCamada = (e.vCamada || 0) + 1;   // a cena pôs a face 1 depois de entrar: refaz o índice do campo
  objN(e, 0, LV).dano = 1; M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'exilio').includes(LV), 'exilada'); ok(!naZona(e, 0, 'cemiterio').includes(LV), 'não foi ao cemitério');
  const g = cena({ campo: [[0, LV]] }); objN(g, 0, LV).dano = 1; M.avancar(g); resolveTudo(g); ok(naZona(g, 0, 'cemiterio').includes(LV), 'controle: a face da frente vai ao cemitério');
});

// ── Fertilid ──
const FE = 'Fertilid';
prova(FE, 'This creature enters with two +1/+1 counters on it (0/0 vira 2/2)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, FE]] }); conjura(e, FE); const f = objN(e, 0, FE);
  ok(f, 'ficou no campo'); igual(mais1(f), 2); igual([M.poder(e, f), M.resistencia(e, f)], [2, 2]);
});
prova(FE, '{1}{G}, Remove a +1/+1 counter: target player searches for a basic land, puts it onto the battlefield tapped', () => {
  const e = cena({ campo: [[0, FE, { obj: { marc: { '+1/+1': 2 } } }], ...terrenos(2, 0, 'Forest')] }); const t0 = noCampo(e, 0).filter(n => n === 'Wastes').length;
  ativar(e, FE, 0, miraJog(0)); igual(mais1(objN(e, 0, FE)), 1, 'tirou um');
  const ws = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Wastes' && o.ctrl === 0); igual(ws.length, t0 + 1, 'um Wastes (básico) entrou'); ok(ws[0].virada, 'virado');
});
prova(FE, 'o alvo pode ser o oponente: o terreno entra no campo DELE', () => {
  const e = cena({ campo: [[0, FE, { obj: { marc: { '+1/+1': 1 } } }], ...terrenos(2, 0, 'Forest')] });
  ativar(e, FE, 0, miraJog(1)); ok(noCampo(e, 1).includes('Wastes'), 'no campo do oponente'); ok(!noCampo(e, 0).includes('Wastes'));
  ok(naZona(e, 0, 'cemiterio').includes(FE), 'sem marcador, 0/0 morreu');
});

// ── Damnable Pact ──
const DP = 'Damnable Pact';
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;
prova(DP, 'Target player draws X cards and loses X life (X = 3: compro 3 e perco 3)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, DP]] }); const m0 = mao(e);
  conjura(e, DP, ou(xMax, miraJog(0))); igual(mao(e), m0 - 1 + 3, 'comprou 3'); igual(vida(e, 0), 37);
});
prova(DP, 'no oponente: ele compra e perde (eu fico igual)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, DP]] }); const m1 = mao(e, 1);
  conjura(e, DP, ou(xMax, miraJog(1))); igual(mao(e, 1), m1 + 2); igual(vida(e, 1), 38); igual(vida(e, 0), 40);
});
