// src/motor/testes/prova/mesa-wraith23-2.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, ate, atacaCom, fecha, andaAte, resolveTudo, ativa, terrenos } from './ajuda';
let cenaAtual: any = null;
const cena = (cfg?: any): any => (cenaAtual = cenaBase(cfg));
const resp = (a: string) => (_j: number, tipo: string, ops: any[]) => (tipo === 'aMenosQuePagar' ? ops.find(o => o.a === a) || ops[0] : ops[0]);
const ctxDe = (este: any, alvo?: any) => ({ voce: 0, este: este.id, ilegal: {}, lki: { alvos: alvo ? [[{ ...M.lkiDe(cenaAtual, alvo), id: alvo.id }]] : [] }, alvos: alvo ? [[{ o: alvo.id, ts: alvo.ts }]] : [], defAlvos: [{}] }) as any;
const energia = (e: any, j = 0) => (e.jogs[j].marc || {}).energy || 0;

// ── família "a menos que pague {E}" (aMenosQue custo energia: N ou qtd; CR 107.14 e 118.12) ──
const VS = 'Volatile Stormdrake';
const drake = (e: any) => { const d = e.por(0, VS); const v = e.por(1, 'Colossal Dreadmaw'); return { d, v }; };   // vm 6
const entra = (e: any, d: any, v: any, a: string) => { const c = ctxDe(d, v); for (const f of M.carta(VS).gat[0].fx) M.executar(e, f as any, c, resp(a) as any); };
prova(VS, 'troca o controle, ganha {E}x4, e sacrifica a criatura tomada a menos que pague {E} = vm dela (pagou: fica com ela)', () => {
  const e = cena(); e.perg = null; const { d, v } = drake(e); e.jogs[0].marc = { energy: 3 };
  entra(e, d, v, 'pagar'); igual([v.ctrl, d.ctrl, v.zona, energia(e)], [0, 1, 'campo', 1], 'tinha 3 + 4 = 7, pagou 6');
});
prova(VS, 'sem {E} suficiente (ou não pagando) a criatura tomada é sacrificada', () => {
  for (const [ini, a] of [[0, 'pagar'], [3, 'naoPagar']] as const) {
    const e = cena(); e.perg = null; const { d, v } = drake(e); e.jogs[0].marc = { energy: ini };
    entra(e, d, v, a); igual([v.zona, d.ctrl, energia(e)], ['cemiterio', 1, ini + 4], a);
  }
});
prova('Rush of Inspiration', 'compra 2 e descarta uma ao acaso a menos que pague {E}{E}', () => {
  for (const [en, mao] of [[2, 3], [1, 2]]) {
    const e = cena({ mao: [[0, 'Forest']] }); e.perg = null; e.jogs[0].marc = { energy: en }; const r = e.por(0, 'Rush of Inspiration', { zona: 'mao' });
    for (const f of M.carta('Rush of Inspiration').fx) M.executar(e, f as any, ctxDe(r), resp('pagar') as any);
    igual([naZona(e, 0, 'mao').filter((n: string) => n !== 'Rush of Inspiration').length, energia(e)], [mao, en === 2 ? 0 : 1]);
  }
});
prova('regra: a menos que pague {E} (118.12, 107.14)', 'qtd é contada na hora; pagar tira os marcadores; sem marcadores não há opção de pagar', () => {
  const e = cena(); e.perg = null; const { d, v } = drake(e); e.jogs[0].marc = { energy: 6 }; v.ctrl = 0;
  const f = { op: 'sacrificar', em: { alvo: 0 }, aMenosQue: { quem: 'voce', custo: { energia: { conta: { de: { alvo: 0 }, o: 'vm' } } } } };
  ok(M.fxSuportado([f as any]), 'aceito'); let vistas: any[] = [];
  M.executar(e, f as any, ctxDe(d, v), ((_j: number, t: string, ops: any[]) => { if (t === 'aMenosQuePagar') vistas = ops.map(o => o.a); return ops.find(o => o.a === 'pagar') || ops[0]; }) as any);
  igual([vistas, v.zona, energia(e)], [['naoPagar', 'pagar'], 'campo', 0]);
  M.executar(e, f as any, ctxDe(d, v), ((_j: number, t: string, ops: any[]) => { if (t === 'aMenosQuePagar') vistas = ops.map(o => o.a); return ops.find(o => o.a === 'pagar') || ops[0]; }) as any);
  igual([vistas, v.zona], [['naoPagar'], 'cemiterio']);
  ok(noCampo(e, 1).includes(VS) || d.zona === 'campo');
});

// ── família "ganha habilidade sem prazo" (modificar em este, dura sempre, habil gat: já existia — a falta estava desatualizada) ──
const PO = 'Summon: Primal Odin';
const odinAtaca = (cap2: boolean) => {
  const e = cena({ campo: [[0, PO]], jogs: 3 }); e.pend = []; e.perg = null; const o = objN(e, 0, PO); o.doente = false;
  if (cap2) M.executar(e, M.carta(PO).gat.find((g: any) => g.n === 2).fx[0] as any, { voce: 0, este: o.id, ilegal: {}, lki: {}, alvos: [] } as any, resp('pagar') as any);
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1); resolveTudo(e);
  return e;
};
prova(PO, 'II — Zantetsuken: ganha "sempre que causar dano de combate a um jogador, esse jogador perde o jogo" (sem prazo, vale nos turnos seguintes)', () => {
  const e = odinAtaca(true); igual([!!e.jogs[1].saiu, !!e.jogs[2].saiu], [true, false], 'só o jogador atingido perde');
});
prova('regra: habilidade ganha por modificar dura sempre (611.2, 613.1f)', 'controle: sem o capítulo II o dano de combate só tira vida (o perde-o-jogo vem da habilidade dada)', () => {
  const e = odinAtaca(false); igual([!!e.jogs[1].saiu, e.jogs[1].vida], [false, 35]);
});

// ── família "gatilho atrasado conta as cartas que o efeito exilou e ainda estão lá" (gatilhoAtrasado com f lembrada: mem.movidos, 603.7 + 400.7) ──
const DH = "Dragonhawk, Fate's Tempest";
const dragonhawk = (tira: number) => {
  const e = cena({ campo: [[0, DH], [0, 'Colossal Dreadmaw']] }); e.perg = null; const d = objN(e, 0, DH);
  const ctx = { voce: 0, este: d.id, ilegal: {}, lki: {}, alvos: [] } as any;   // um ctx só: a resolução inteira (608.2)
  for (const f of M.carta(DH).gat[0].fx) M.executar(e, f as any, ctx, resp('naoPagar') as any);
  const ex = e.jogs[0].zonas.exilio.slice(); igual(ex.length, 2, 'exilou uma por criatura de poder 4+');
  for (const id of ex.slice(0, tira)) M.mover(e, id, 'cemiterio');
  for (const id of e.campo) e.objs[id].virada = true;   // sem ataque (o gatilho de ataque exilaria mais)
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); return e;
};
prova(DH, 'ao entrar exila X (criaturas suas de poder 4+); na sua próxima etapa final, 2 de dano a cada oponente por carta que ainda estiver exilada', () => {
  igual(40 - dragonhawk(0).jogs[1].vida, 4, '2 exiladas → 4');
});
prova('regra: o atrasado só conta as que continuam no exílio (400.7: saiu, é outro objeto)', 'uma das exiladas saiu do exílio antes: só 2 de dano', () => {
  igual(40 - dragonhawk(1).jogs[1].vida, 2);
});

// ── família "vira cópia de carta no cemitério" (copiarPermanente com fonte {alvo} no cemitério + kw + mantemHabil 'esta': já existia; a falta estava desatualizada) ──
const LL = 'Likeness Looter';
const looter = () => {
  const e = cena({ campo: [[0, LL]] }); e.perg = null; const l = objN(e, 0, LL);
  const u = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), w = e.por(0, 'Colossal Dreadmaw', { zona: 'cemiterio' }), o = e.por(1, 'Hill Giant', { zona: 'cemiterio' });
  return { e, l, u, w, o };
};
prova(LL, '{X}: vira cópia da carta de criatura alvo do SEU cemitério com vm X, com voar e esta habilidade (só como feitiço)', () => {
  const { e, l, u } = looter(); const atv = M.carta(LL).atv[1];
  igual(atv.vel, 'feitico');
  M.executar(e, atv.fx[0] as any, { voce: 0, este: l.id, x: 2, ilegal: {}, lki: {}, alvos: [[{ o: u.id, ts: u.ts }]] } as any, resp('pagar') as any);
  const d = M.dadoDe(e, l);
  igual([d.n, M.poder(e, l), M.resistencia(e, l), M.temKw(e, l, 'voar')], ['Grizzly Bears', 2, 2, true], 'é um Urso com voar');
  ok((d.atv || []).some((a: any) => a.fx.some((f: any) => f.op === 'copiarPermanente')), 'manteve a habilidade de cópia');
  ok(!(d.atv || []).some((a: any) => a.fx.some((f: any) => f.op === 'comprar')), 'perdeu o saqueio (não é "esta habilidade")');
});
prova('regra: alvo da cópia no cemitério com vm X (115.1, 707.2)', 'com X = 2 só o Urso do seu cemitério é alvo; nem o de vm 6 nem a carta do oponente', () => {
  const { e, u } = looter(); const f = M.carta(LL).atv[1].alvos[0].f;
  igual(M.objetosQue(e, f, { voce: 0, x: 2 } as any).map((o: any) => o.id), [u.id]);
});

// ── família "custo descartar X" (custo descartar 'X' na ativada: X anunciado de 0 à mão, 602.2b → 601.2b; pilha/xAlvo.ts custoComX) ──
const GX = 'Gix, Yawgmoth Praetor';
const gix = (xQuer: number) => {
  const e = cena({ campo: [[0, GX], ...terrenos(7, 0, 'Swamp')], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']] }); e.perg = null;
  const topo = e.jogs[1].zonas.grimorio.slice(-3);
  ativa(e, GX, 0); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === xQuer) : -1);
  return { e, topo };
};
prova(GX, '{4}{B}{B}{B}, descartar X: exila as X do topo do oponente alvo; você pode jogar/conjurar delas sem pagar, sem prazo', () => {
  const { e } = gix(2);
  igual([naZona(e, 0, 'mao').length, naZona(e, 0, 'cemiterio').length, e.jogs[1].zonas.exilio.length], [1, 2, 2], 'descartou 2, exilou 2');
  const ex = e.jogs[1].zonas.exilio.slice();
  ok(ex.every((id: number) => !!M.permJogar(e, 0, e.objs[id])), 'pode jogar as exiladas');
  ok(ex.every((id: number) => (M.permJogar(e, 0, e.objs[id]) || {}).gratis), 'sem pagar o custo de mana');
});
prova('regra: descartar X como custo (602.2b, 601.2b)', 'o X vai de 0 ao tamanho da mão; X = 0 não descarta nem exila', () => {
  const { e } = gix(0); igual([naZona(e, 0, 'mao').length, e.jogs[1].zonas.exilio.length], [3, 0]);
  const e2 = cena({ campo: [[0, GX], ...terrenos(7, 0, 'Swamp')], mao: [[0, 'Forest'], [0, 'Forest']] }); e2.perg = null; let xs: number[] = [];
  ativa(e2, GX, 0); resolveTudo(e2, (p: any) => { if (p.tipo === 'x') xs = p.ops.map((o: any) => o.v); return -1; });
  igual(xs, [2, 1, 0]);
});

// ── reprovada nesta rodada (motivo em planejamento/provas-falhas.md) ──
reprovada('Abundance', 'se fosse comprar, pode escolher terreno ou não-terreno e revelar até achar; o resto vai para o fundo', 'a substituição de compra (estado/compras.ts) roda o emVez sem ask: não há como decidir o "pode" nem escolher o tipo no meio da compra', () => {});
