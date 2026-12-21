// src/motor/testes/prova/mesa-wraith21-12.test.ts — WRAITHSEER nuvem 21/12 (rodada 12): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, objN, respE, ate, atacaCom, fecha, conj, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const ctx0 = { voce: 0, alvos: [], ilegal: {}, lki: {} };

// ── família "substituição presa ao alvo do efeito" (efeitoTemporario em alvo + subst dano por lembrada: a fonte é a presa, 611.2c) ──
const GT = 'Gideon of the Trials';
prova(GT, '+1: até seu próximo turno, previne todo dano que o permanente alvo causaria (a ele e a jogadores); outra fonte não', () => {
  const e = cena({ campo: [[0, GT], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] }); e.perg = null;
  const u = objN(e, 1, 'Grizzly Bears'), l = objN(e, 1, 'Llanowar Elves'), g = objN(e, 0, GT);
  ativa(e, GT, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(g.marc.loyalty, 4, '+1');
  igual([M.substDano(e, 2, { fonte: u, jog: 0 }), M.substDano(e, 2, { fonte: u, o: g }), M.substDano(e, 1, { fonte: l, jog: 0 })], [0, 0, 1], 'só o Urso');
  ok(e.efTemp.some((t: any) => t.fim === 0), 'dura até o próximo turno de quem ativou');
});
prova('regra: substituição presa ao alvo (por lembrada)', 'o mesmo objeto (id+ts): se sair e voltar ao campo é outro (400.7) e a prevenção não vale', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); e.perg = null; const u = objN(e, 1, 'Grizzly Bears');
  const f = { op: 'efeitoTemporario', quem: 'voce', em: { alvo: 0 }, dura: 'fimDoTurno', subst: [{ ev: 'dano', por: { lembrada: true }, muda: { prevenir: true } }] };
  ok(M.fxSuportado([f]), 'aceito');
  M.executar(e, f, { ...ctx0, alvos: [[{ o: u.id, ts: u.ts }]] }, () => ({ a: 'nao' }));
  igual(M.substDano(e, 3, { fonte: u, jog: 0 }), 0, 'prevenido');
  M.mover(e, u.id, 'mao'); const u2 = e.por(1, 'Grizzly Bears');
  igual(M.substDano(e, 3, { fonte: u2, jog: 0 }), 3, 'objeto novo');
});

// ── família "estática de emblema com condição" (naoPerdeJogo com se: lida para o dono do emblema a cada checagem) ──
prova(GT, '0: emblema — com um Gideon planeswalker, você não perde (vida 0) e nada acontece; sem Gideon, perde', () => {
  const e = cena({ campo: [[0, GT]] }); e.perg = null;
  respE(e, (o: any) => o.a === 'ativar' && o.k === 2); resolveTudo(e);
  ok(e.efTemp.some((t: any) => t.emb), 'emblema');
  e.jogs[0].vida = 0; ok(M.naoPerde(e, 0, true), 'com Gideon no campo não perde');
  M.mover(e, objN(e, 0, GT).id, 'cemiterio'); ok(!M.naoPerde(e, 0, true), 'sem Gideon perde');
});
prova('regra: estática de emblema com se', 'naoPerdeJogo com se só é aceito em emblema; a condição é do dono do emblema', () => {
  const se = { controla: { f: { tipo: ['Planeswalker'], ctrl: 'voce', zona: 'campo' } } };
  ok(M.fxSuportado([{ op: 'efeitoTemporario', emblema: true, quem: 'voce', dura: 'sempre', est: [{ modo: 'naoPerdeJogo', afeta: 'voce', se }] }]), 'emblema');
  ok(!M.fxSuportado([{ op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', est: [{ modo: 'naoPerdeJogo', afeta: 'voce', se }] }]), 'sem emblema não');
  const e = cena({ campo: [[1, GT]] }); e.perg = null;
  M.executar(e, { op: 'efeitoTemporario', emblema: true, quem: 'voce', dura: 'sempre', est: [{ modo: 'naoPerdeJogo', afeta: 'voce', se }] }, ctx0, () => ({ a: 'nao' }));
  ok(!M.naoPerde(e, 0, true), 'o planeswalker do oponente não conta');
});

// ── Gideon Jura 0 (substituição temporária na própria fonte, peça que já existia) ──
const GJ = 'Gideon Jura';
prova(GJ, '0: vira 6/6 e previne todo dano que seria causado a ele neste turno', () => {
  const e = cena({ campo: [[0, GJ], [1, 'Grizzly Bears']] }); e.perg = null; const u = objN(e, 1, 'Grizzly Bears');
  respE(e, (o: any) => o.a === 'ativar' && o.k === 2); resolveTudo(e); const g = objN(e, 0, GJ);
  igual([M.poder(e, g), M.substDano(e, 4, { fonte: u, o: g }), M.substDano(e, 4, { fonte: u, jog: 0 })], [6, 0, 4], 'só nele');
});

// ── Garruk −4: "attack one of your opponents" = filtro atacando 'oponente' (jogador, não planeswalker), já lido no motor ──
const GK = 'Garruk, Curse Breaker';
prova(GK, '−4: até seu próximo turno, criatura que ataca um oponente ganha +2/+2 e atropelar; a que ataca planeswalker não', () => {
  const e = cena({ campo: [[0, GK], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Jace, Reality Sculptor']] }); e.perg = null;
  respE(e, (o: any) => o.a === 'ativar' && o.k === 2); resolveTudo(e);
  const u = objN(e, 0, 'Grizzly Bears'), l = objN(e, 0, 'Llanowar Elves'), jc = objN(e, 1, 'Jace, Reality Sculptor');
  ate(e, 'atacar'); atacaCom(e, u); atacaCom(e, l, { o: jc.id }); fecha(e, 'atacar'); resolveTudo(e);
  igual([M.poder(e, u), M.temKw(e, u, 'atropelar'), M.poder(e, l)], [4, true, 1], 'só o Urso, que ataca o jogador');
});

// ── família "destino da busca depende da carta achada" (buscar paraSe: bate no filtro → aquela zona; senão o para) ──
const GP = 'Guidelight Pathmaker';
const acha = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n);
const entraGP = (achar: string) => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island')], mao: [[0, GP]] }); e.perg = null;
  e.por(0, achar, { zona: 'grimorio' }); conj(e, GP); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'buscar' ? acha(e, achar)(p) : -1);
  return e;
};
prova(GP, 'ao entrar: artefato de VM ≤ 2 achado vai para o campo', () => {
  const e = entraGP('Sol Ring'); ok(objN(e, 0, 'Sol Ring'), 'Sol Ring no campo');
});
prova(GP, 'ao entrar: artefato de VM ≥ 3 achado vai para a mão (antes só achava VM ≤ 2)', () => {
  const e = entraGP('Gilded Lotus'); ok(!objN(e, 0, 'Gilded Lotus'), 'não no campo');
  ok(e.jogs[0].zonas.mao.some((id: number) => e.objs[id].n === 'Gilded Lotus'), 'na mão');
});
prova('regra: buscar paraSe', 'só aceita filtro + zona (+ virada); a outra vai para o para', () => {
  ok(M.fxSuportado([{ op: 'buscar', f: { tipo: ['Land'] }, qtd: 1, para: 'mao', paraSe: { f: { tipo: ['Land'] }, para: 'campo', virada: true } }]), 'aceito');
  ok(!M.fxSuportado([{ op: 'buscar', f: {}, qtd: 1, paraSe: { f: {}, para: 'campo', x: 1 } }]), 'campo estranho');
  const e = cena({}); e.perg = null; e.por(0, 'Forest', { zona: 'grimorio' });
  M.executar(e, { op: 'buscar', f: { tipo: ['Land'] }, qtd: 1, para: 'mao', paraSe: { f: { tipo: ['Land'] }, para: 'campo', virada: true } }, ctx0, (_j: any, _t: any, ops: any[]) => ops[acha(e, 'Forest')({ ops })]);
  const f = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Forest'); ok(f && f.virada, 'terreno no campo virado');
});

// ── Teferi +1 (Invasion of New Phyrexia): "discard two cards unless you discard a creature card" — o mesmo par do Thirst for
// Knowledge (descartar f até 1 + descartar 2 se não pagou), peça que já existia ──
const INP = 'Invasion of New Phyrexia';
const teferiMais1 = (mao: string[], escolhe: string) => {
  const e = cena({}); e.perg = null; for (const n of mao) e.por(0, n, { zona: 'mao' });
  const fx = M.carta(INP).faces![0].atv![0].fx; ok(M.fxSuportado(fx), 'aceito');
  const escolha = (_j: any, _t: any, ops: any[]) => { const k = ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === escolhe); return ops[k >= 0 ? k : 0]; };
  const ctx = { ...ctx0 }; for (const f of fx) M.executar(e, f, ctx, escolha as any);   // um ctx: o pagou do 1º descarte vale no 2º
  return e;
};
prova(INP, 'Teferi +1: compra 2; descartando uma criatura, não descarta mais nada', () => {
  const e = teferiMais1(['Grizzly Bears', 'Sol Ring', 'Plains'], 'Grizzly Bears');
  igual(e.jogs[0].zonas.mao.length, 4, '3 + 2 − 1'); igual(e.jogs[0].zonas.cemiterio.map((id: number) => e.objs[id].n), ['Grizzly Bears']);
});
prova(INP, 'Teferi +1: sem descartar criatura, descarta duas (controle)', () => {
  const e = teferiMais1(['Sol Ring', 'Plains'], 'Sol Ring');
  igual(e.jogs[0].zonas.mao.length, 2, '2 + 2 − 2'); igual(e.jogs[0].zonas.cemiterio.length, 2);
});

// ── Hostile Hostel: "remove those counters, transform it, then untap it" — mesma condição (lida antes de tirar) em desvirar,
// transformar e tirar os marcadores; resultado igual ao Oracle (sem marcadores, transformada, desvirada) ──
const HH = 'Hostile Hostel';
const hostel = (almas: number, virada = false) => {
  const e = cena({ campo: [[0, HH], [0, 'Swamp'], [0, 'Grizzly Bears']] }); e.perg = null; const h = objN(e, 0, HH); h.marc.soul = almas; h.virada = virada;
  const ctx = { ...ctx0, este: h.id, lki: {} }; for (const f of M.carta(HH).atv![1].fx) M.executar(e, f, ctx, ((_j: any, _t: any, ops: any[]) => ops[0]) as any);
  return { e, h: e.objs[h.id] };
};
prova(HH, 'com a 3ª alma: tira os marcadores, transforma e desvira', () => {
  const { h } = hostel(2, true);
  igual([h.marc.soul || 0, h.face === 0, h.virada], [0, true, false]);
});
prova(HH, 'com a 2ª alma (controle): fica com 2, não transforma', () => {
  const { h } = hostel(1);
  igual([h.marc.soul, h.face === 0], [2, false]);
});
