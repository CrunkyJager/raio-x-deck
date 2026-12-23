// src/motor/testes/prova/mesa-wraith23-11.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-spirit23-24.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// ---------- família: efeito temporário do controlador do objeto alvo (efeitoTemporario quem 'controladorDoAlvo', fx/temporario.ts) ----------
// Render Silent: "Counter target spell. Its controller can't cast spells this turn."
const RS = 'Render Silent';
prova(RS, 'anula o Brainstorm e o oponente não pode conjurar mais neste turno (eu posso)', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, RS]] }); oponenteConjura(e, 'Brainstorm');
  ok(!M.naoConjura(e, 1), 'antes: pode'); conjura(e, RS);
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulado'); ok(M.naoConjura(e, 1), 'o controlador não conjura'); ok(!M.naoConjura(e, 0), 'eu conjuro');
});
prova(RS, 'controle: no turno seguinte o oponente volta a poder conjurar', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, RS]] }); oponenteConjura(e, 'Brainstorm'); conjura(e, RS);
  const t = e.turno.n; M.avancar(e, (x: any) => x.turno.n > t); ok(!M.naoConjura(e, 1), 'passou o turno');
});
prova('regra 611.2a', "efeitoTemporario quem 'controladorDoAlvo': vale para o controlador do alvo 0; sem objeto alvo, ninguém", () => {
  const ef = { op: 'efeitoTemporario', quem: 'controladorDoAlvo', dura: 'fimDoTurno', est: [{ modo: 'naoPodeConjurar', afeta: 'voce' }] } as any;
  ok(M.fxSuportado([ef]), 'aceito'); ok(!M.fxSuportado([{ ...ef, quem: 'controladorDoAlvo', em: { alvo: 0 } }]), 'com em: não');
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); M.avancar(e); const B = objN(e, 1, 'Grizzly Bears');
  const lki = { alvos: [[{ ...B }]] }, ctx = { voce: 0, este: -1, alvos: [[{ o: B.id }]], ilegal: {}, lki } as any;
  M.executar(e, ef, ctx, () => ({ a: 'nao' })); ok(M.naoConjura(e, 1), 'o dono do Urso'); ok(!M.naoConjura(e, 0), 'eu não');
  const e2 = cena(); M.avancar(e2); M.executar(e2, ef, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, () => ({ a: 'nao' })); ok(!M.naoConjura(e2, 0) && !M.naoConjura(e2, 1), 'ninguém');
  igual(noCampo(e, 1), ['Grizzly Bears']);
});

// ---------- família: gatilho depois da prevenção, com alvo ("when damage is prevented this way, … deals that much damage to any other target") ----------
// subst.depois aceita 'reflexo' (vai à pilha, alvo próprio; {conta:{de:'resultado'}} = o dano prevenido) e alvo exceto 'este'
// Phyrexian Vindicator: "If damage would be dealt to this creature, prevent that damage. When damage is prevented this way,
// this creature deals that much damage to any other target."
const PV = 'Phyrexian Vindicator';
const fereVindicator = (q: number, f: (e: any) => (p: any) => number) => {
  const e = cena({ campo: [[0, PV], [1, 'Gray Ogre']] }); M.avancar(e); const v = objN(e, 0, PV), G = objN(e, 1, 'Gray Ogre');
  M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: q } as any, { voce: 1, este: G.id, alvos: [[{ o: v.id, ts: v.ts }]], defAlvos: [{}], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  igual(v.dano || 0, 0, 'prevenido'); const ops: any[] = [], vida0 = e.jogs[1].vida; e.perg = null; M.avancar(e);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { ops.push(...p.ops); return f(e)(p); } return -1; }); return { e, ops, v, vida0 };
};
prova(PV, '7 de dano prevenido → ela causa 7 ao oponente alvo', () => {
  const { e, vida0 } = fereVindicator(7, () => (p: any) => p.ops.findIndex((o: any) => o.jog === 1));
  igual(e.jogs[1].vida, vida0 - 7, 'vida do oponente');
  ok(noCampo(e, 0).includes(PV), 'vive');
});
prova(PV, '3 prevenido → 3 no Gray Ogre (2/2) que morre; ela não é alvo possível', () => {
  const { e, ops, v } = fereVindicator(3, (x: any) => (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && x.objs[o.o].n === 'Gray Ogre'));
  ok(!noCampo(e, 1).includes('Gray Ogre'), 'Ogre morreu'); ok(!ops.some((o: any) => o.o === v.id), '"any other target": ela não');
});
prova(PV, 'controle: sem dano, nenhum gatilho', () => {
  const e = cena({ campo: [[0, PV], [1, 'Gray Ogre']] }); M.avancar(e); ok(!(e.pend || []).length && !e.pilha.length);
});
prova('regra 615.5', "subst.depois aceita reflexo (dano novo vai à pilha); alvo exceto 'este' não mira a fonte", () => {
  const r = { op: 'reflexo', quando: { ev: 'reflexo', alvos: [{ f: 'qualquerAlvo', exceto: 'este' }], fx: [{ op: 'dano', em: { alvo: 0 }, qtd: { conta: { de: 'resultado' } } }] } };
  ok(M.depoisOk([r]), 'reflexo aceito'); ok(!M.depoisOk([{ op: 'dano', em: { alvo: 0 }, qtd: 1 }]), 'dano direto (sem pilha) não');
  igual(M.memReflexo({ resultado: 4 } as any), { resultado: 4 });
});

// ---------- família: aumento de custo por efeito temporário (efeitoTemporario est aumentaCusto, pilha/aumento.ts) ----------
// Elspeth Conquers Death: "II — Noncreature spells your opponents cast cost {2} more to cast until your next turn."
const EC = 'Elspeth Conquers Death', GB = 'Grizzly Bears';
const custoOp = (e: any, n: string) => { const o = e.por(1, n, { zona: 'mao' }); const c: any = {}; M.custoMais(e, o, c); return c.g || 0; };
const segundo = () => {   // saga com um marcador: no meu próximo turno sobe para II
  const e = cena({ campo: [[0, EC, { marc: { lore: 1 } }], ...terrenos(3, 0, 'Plains')] });
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno');
  andaAte(e, 'principal1'); e.perg = null; M.avancar(e); resolveTudo(e); igual((objN(e, 0, EC).marc as any).lore, 2, 'capítulo II'); return e;
};
prova(EC, 'II: Brainstorm do oponente custa {2} a mais; criatura (Urso) não; a minha mágica não', () => {
  const e = segundo(); igual(custoOp(e, 'Brainstorm'), 2, 'não-criatura +2'); igual(custoOp(e, GB), 0, 'criatura: igual');
  const m = e.por(0, 'Brainstorm', { zona: 'mao' }); const c: any = {}; M.custoMais(e, m, c); igual(c.g || 0, 0, 'a minha: igual');
});
prova(EC, 'II: vale no turno do oponente e acaba no começo do meu próximo turno', () => {
  const e = segundo(); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(custoOp(e, 'Brainstorm'), 2, 'no turno dele');
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); igual(custoOp(e, 'Brainstorm'), 0, 'acabou');
});
prova(EC, 'controle: sem a saga, o Brainstorm custa o normal', () => { const e = cena(); M.avancar(e); igual(custoOp(e, 'Brainstorm'), 0); });
prova('regra 601.2f', 'aumentaCusto em efeito temporário: aceito com filtro de mágica; foraDoTurno/deZonas/encantado não', () => {
  const s = { modo: 'aumentaCusto', afeta: { zona: 'pilha', ctrl: 'oponente' }, qtd: 1 } as any, ef = (x: any) => ({ op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', est: [x] });
  ok(M.fxSuportado([ef(s)]), 'aceito'); ok(!M.fxSuportado([ef({ ...s, foraDoTurno: true })]), 'foraDoTurno não'); ok(!M.fxSuportado([ef({ ...s, afeta: { zona: 'pilha', ctrl: 'encantado' } })]), 'encantado não');
  const e = cena(); M.avancar(e); M.executar(e, ef(s) as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  igual(custoOp(e, GB), 1, 'o do oponente +1');
});

// ---------- família: gatilho "sempre que você vidência/vigia" (gat ev videncia / vigia / videnciaOuVigia; fx/zonas.ts dispara com N ≥ 1) ----------
// Planetarium of Wan Shi Tong: "{1}, {T}: Scry 2. Whenever you scry or surveil, look at the top card of your library. You may cast
// that card without paying its mana cost. Do this only once each turn."
const PW = 'Planetarium of Wan Shi Tong', SA = 'Serra Angel', HG = 'Hill Giant';
const planeta = (topo: string, f = (_p: any) => -1) => {
  const e = cena({ campo: [[0, PW], [0, 'Wastes']] }); M.avancar(e); e.por(0, topo, { zona: 'grimorio' });
  M.executar(e, { op: 'videncia', quem: 'voce', qtd: 1 } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'topo' }));
  e.perg = null; M.avancar(e); resolveTudo(e, f); return e;
};
const sim = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
prova(PW, 'vidência 1 com Serra Angel no topo: conjuro de graça (Ermos só, nenhuma mana gasta)', () => {
  const e = planeta(SA, sim); ok(noCampo(e, 0).includes(SA), 'Serra no campo'); ok(!objN(e, 0, 'Wastes').virada, 'não paguei');
});
prova(PW, 'uma vez por turno: a segunda vidência no mesmo turno não conjura', () => {
  const e = planeta(SA, sim); e.por(0, HG, { zona: 'grimorio' });
  M.executar(e, { op: 'vigiar', quem: 'voce', qtd: 1 } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'topo' }));
  e.perg = null; M.avancar(e); resolveTudo(e, sim); ok(noCampo(e, 0).includes(SA), 'a primeira foi'); ok(!noCampo(e, 0).includes(HG) && naZona(e, 0, 'grimorio').includes(HG), 'não conjurou a segunda');
});
prova(PW, 'vigiar também dispara; controle: sem o Planetarium, a Serra fica no grimório', () => {
  const e = cena({ campo: [[0, PW]] }); M.avancar(e); e.por(0, SA, { zona: 'grimorio' });
  M.executar(e, { op: 'vigiar', quem: 'voce', qtd: 1 } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'topo' }));
  e.perg = null; M.avancar(e); resolveTudo(e, sim); ok(noCampo(e, 0).includes(SA), 'vigiar: conjurou');
  const e2 = cena(); M.avancar(e2); e2.por(0, SA, { zona: 'grimorio' });
  M.executar(e2, { op: 'videncia', quem: 'voce', qtd: 1 } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'topo' }));
  e2.perg = null; M.avancar(e2); resolveTudo(e2, sim); ok(!noCampo(e2, 0).includes(SA), 'sem ele: não');
});
prova('regra 701.22b', "vidência/vigiar N ≥ 1 gera o evento (videncia ou vigia); 0 não; gat vigia aceito", () => {
  const e = cena(); M.avancar(e); const evs: any[] = []; const ev0 = M.evento; M.evento = (x: any, v: any) => { if (v.ev === 'videncia' || v.ev === 'vigia') evs.push(v); return ev0(x, v); };
  try { const ctx = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any;
    M.executar(e, { op: 'videncia', quem: 'voce', qtd: 0 } as any, ctx, () => ({ a: 'topo' })); igual(evs.length, 0, 'vidência 0');
    M.executar(e, { op: 'vigiar', quem: 'voce', qtd: 1 } as any, ctx, () => ({ a: 'topo' })); igual(evs.map(v => v.ev), ['vigia']);
  } finally { M.evento = ev0; }
  ok(M.gatOk({ ev: 'vigia', fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }), 'gat vigia aceito');
});
