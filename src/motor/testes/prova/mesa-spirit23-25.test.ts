// src/motor/testes/prova/mesa-spirit23-25.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Inevitable Betrayal … Phyrexian Vindicator).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const GB = 'Grizzly Bears', SA = 'Serra Angel', LB = 'Lightning Bolt', IS = 'Island', A: any = [0, 'Ornithopter'];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const escolheN = (e: any, n: string) => (p: any) => p.tipo !== 'alvo' && p.ops?.some((o: any) => o.o !== undefined && e.objs[o.o]?.n === n) ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const tempo = (o: any) => (o?.marc as any)?.time || 0;
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const naoBloq = (e: any, o: any) => !M.bloqueiaEste(e, objN(e, 1, SA), o);   // o Anjo do oponente não consegue bloquear

// ── Inevitable Betrayal ──
const IB = 'Inevitable Betrayal';
prova(IB, 'sem custo de mana: não se conjura da mão; suspender 3 {1}{U}{U} exila com três marcadores de tempo', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, IB], A] }); ok(!podeConjurar(e, IB), 'não se conjura');
  respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === IB); resolveTudo(e);
  const x = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === IB); ok(x, 'exilada'); igual(tempo(x), 3, 'três marcadores');
  igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length, 3, 'paguei {1}{U}{U}');
});
prova(IB, 'ao sair o último marcador: procura no grimório do oponente alvo uma criatura e põe no campo sob meu controle', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, IB], A] }); noGrim(e, SA, 1); for (let i = 0; i < 6; i++) noGrim(e, 'Wastes', 1); noGrim(e, GB, 0);   // a Serra fica embaixo: o oponente compra nos turnos de espera
  M.avancar(e); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === IB); resolveTudo(e);
  const f = ou(sim, alvoJ(1), escolheN(e, SA));
  meuProximo(e, 'principal1', f); meuProximo(e, 'principal1', f); meuProximo(e, 'principal1', f); resolveTudo(e, f);
  const o = objN(e, 0, SA); ok(o, 'a Serra do oponente entrou do meu lado: ' + noCampo(e)); igual(o.dono, 1, 'dono segue o oponente');
  ok(!noCampo(e).includes(GB), 'o meu grimório não'); ok(naZona(e, 0, 'cemiterio').includes(IB));
});

// ── Surge of Salvation ──
const SS = 'Surge of Salvation';
prova(SS, 'eu e meus permanentes ganham antimagia até o fim do turno (o do oponente não)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, GB], [0, 'Sol Ring'], [1, GB]], mao: [[0, SS], A] }); conjura(e, SS);
  ok(M.temKw(e, objN(e, 0, GB), 'antimagia'), 'meu Urso'); ok(M.temKw(e, objN(e, 0, 'Sol Ring'), 'antimagia'), 'meu artefato');
  ok(!M.temKw(e, objN(e, 1, GB), 'antimagia'), 'o Urso do oponente não');
  ok(!M.alvosPossiveis(e, M.carta(LB).alvos[0], { voce: 1 }).some((x: any) => x.jog === 0), 'eu não sou alvo do oponente');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temKw(e, objN(e, 0, 'Sol Ring'), 'antimagia'), 'acabou no fim do turno');
});
prova(SS, 'previne dano de fonte preta e/ou vermelha às minhas criaturas neste turno (de fonte verde não)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, SA], [1, 'Gray Ogre'], [1, 'Llanowar Elves']], mao: [[0, SS], A] }); conjura(e, SS);
  const s = objN(e, 0, SA), dano = (fonte: string) => M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 2 } as any, { voce: 1, este: objN(e, 1, fonte).id, alvos: [[{ o: s.id, ts: s.ts }]], defAlvos: [{}], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  dano('Gray Ogre'); igual(s.dano || 0, 0, 'vermelha: prevenido');
  dano('Llanowar Elves'); igual(s.dano || 0, 2, 'verde: passa'); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].dano).length, 1, 'só no Anjo');
});

// ── Kenrith, the Returned King ──
const KR = 'Kenrith, the Returned King';
prova(KR, '{R}: todas as criaturas (as do oponente também) ganham atropelar e ímpeto até o fim do turno', () => {
  const e = cena({ campo: [[0, KR], [0, 'Mountain'], [0, GB], [1, GB]] }); ativar(e, KR, 0);
  for (const j of [0, 1]) { const o = objN(e, j, GB); ok(M.temKw(e, o, 'atropelar') && M.temKw(e, o, 'pressa'), 'Urso ' + j); }
});
prova(KR, '{1}{G}: +1/+1 na criatura alvo; {2}{W}: jogador alvo ganha 5; {3}{U}: jogador alvo compra', () => {
  const e = cena({ campo: [[0, KR], ...terrenos(2, 0, 'Forest'), [1, GB]] }); ativar(e, KR, 1, alvoN(e, GB, 1)); igual(mais1(objN(e, 1, GB)), 1, 'marcador no Urso do oponente');
  const v = cena({ campo: [[0, KR], ...terrenos(3, 0, 'Plains')] }); const v1 = vida(v, 1); ativar(v, KR, 2, alvoJ(1)); igual(vida(v, 1), v1 + 5, 'o oponente ganhou 5');
  const c = cena({ campo: [[0, KR], ...terrenos(4, 0, IS)] }); const m = mao(c, 0); noGrim(c, GB); ativar(c, KR, 3, alvoJ(0)); igual(mao(c, 0), m + 1, 'comprei');
});
prova(KR, '{4}{B}: card de criatura de um cemitério (até do oponente) volta ao campo sob o controle do dono', () => {
  const e = cena({ campo: [[0, KR], ...terrenos(5, 0, 'Swamp')] }); noCemit(e, SA, 1); ativar(e, KR, 4, alvoN(e, SA));
  ok(noCampo(e, 1).includes(SA), 'voltou do lado do oponente (dono): ' + noCampo(e)); ok(!noCampo(e, 0).includes(SA));
});

// ── Temporal Trespass ──
const TT = 'Temporal Trespass';
prova(TT, 'delve paga o genérico; turno extra depois deste; a mágica se exila', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, TT], A] }); for (let i = 0; i < 8; i++) noCemit(e, GB);
  ok(podeConjurar(e, TT), 'delve paga {8}'); conjura(e, TT);
  igual(e.turnosExtra, [0], 'um turno extra meu'); ok(naZona(e, 0, 'exilio').includes(TT), 'exilada'); ok(!naZona(e, 0, 'cemiterio').includes(TT));
  const p = cena({ campo: terrenos(3, 0, IS), mao: [[0, TT], A] }); for (let i = 0; i < 7; i++) noCemit(p, GB); ok(!podeConjurar(p, TT), '7 no cemitério não bastam');
});

// ── Bria, Riptide Rogue ──
const BR = 'Bria, Riptide Rogue';
prova(BR, 'proeza; minhas outras criaturas têm proeza (a do oponente não)', () => {
  const e = cena({ campo: [[0, BR], [0, GB], [1, GB]] });
  ok(M.temKw(e, objN(e, 0, BR), 'proeza') && M.temKw(e, objN(e, 0, GB), 'proeza'), 'Bria e o Urso'); ok(!M.temKw(e, objN(e, 1, GB), 'proeza'), 'oponente não');
});
prova(BR, 'mágica que não é de criatura: +1/+1 (proeza) e a criatura minha alvo não pode ser bloqueada neste turno', () => {
  const e = cena({ campo: [[0, BR], [0, GB], [0, 'Mountain'], [1, SA]], mao: [[0, LB], A] });
  conjura(e, LB, ou(alvoJ(1), alvoN(e, GB, 0)));   // o Raio no oponente; o gatilho (só criatura minha) no Urso
  igual(pt(e, objN(e, 0, BR)), [4, 4], 'Bria 4/4'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso 3/3'); ok(naoBloq(e, objN(e, 0, GB)), 'o Urso não pode ser bloqueado');
  ok(!naoBloq(e, objN(e, 0, BR)), 'a Bria pode');
});
prova(BR, 'controle: mágica de criatura não dispara', () => {
  const e = cena({ campo: [[0, BR], ...terrenos(2, 0, 'Forest'), [1, SA]], mao: [[0, GB], A] }); conjura(e, GB);
  igual(pt(e, objN(e, 0, BR)), [3, 3]); ok(!naoBloq(e, objN(e, 0, BR)));
});

// ── Zimone, Paradox Sculptor ──
const ZP = 'Zimone, Paradox Sculptor';
prova(ZP, 'início do combate no meu turno: +1/+1 em até duas criaturas minhas alvo', () => {
  const e = cena({ campo: [[0, ZP], [0, GB], [1, GB]] }); let vistos: number[] = [];
  let n = 0; andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'alvo') return -1; if (n++) return p.ops.findIndex((o: any) => o.a === 'pronto'); vistos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => o.o); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); });
  ok(mais1(objN(e, 0, GB)) >= 1, 'meu Urso ganhou marcador'); igual(mais1(objN(e, 1, GB)), 0, 'o do oponente não');
  ok(!vistos.includes(objN(e, 1, GB).id), 'o do oponente nem é alvo');
});
prova(ZP, '{G}{U},{T}: dobra cada tipo de marcador em até duas criaturas e/ou artefatos meus', () => {
  const e = cena({ campo: [[0, ZP], [0, 'Forest'], [0, IS], [0, GB]] }); const u = objN(e, 0, GB); (u.marc as any)['+1/+1'] = 2; (u.marc as any).escudo = 1;
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ZP);
  let feito = false; resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; if (!feito) { feito = true; return p.ops.findIndex((o: any) => o.o === u.id); } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(mais1(objN(e, 0, GB)), 4, '+1/+1 dobrou'); igual((objN(e, 0, GB).marc as any).escudo, 2, 'outro tipo também'); ok(objN(e, 0, ZP).virada, 'virou');
});

// ── Vnwxt, Verbose Host ──
const VV = 'Vnwxt, Verbose Host';
prova(VV, 'não tenho tamanho máximo de mão; ligar motores dá velocidade 1', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS)], mao: [[0, VV], A] }); conjura(e, VV);
  ok(noCampo(e, 0).includes(VV)); igual(e.jogs[0].vel, 1, 'velocidade 1');
  ok(JSON.stringify(M.dadoDe(e, objN(e, 0, VV)).est).includes('maoMax'), 'sem máximo');
});
prova(VV, 'velocidade máxima: comprar um card compra dois (controle: sem velocidade 4 compra um)', () => {
  for (const [vel, mais] of [[4, 2], [3, 1]]) {
    const e = cena({ campo: [[0, VV]] }); e.jogs[0].vel = vel; for (let i = 0; i < 4; i++) noGrim(e, GB); const m = mao(e);
    e.perg = null; M.executar(e, { op: 'comprar', quem: 'voce', qtd: 1 } as any, { voce: 0, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
    igual(mao(e), m + mais, 'velocidade ' + vel);
  }
});

// ── Temporal Manipulation ──
const TM = 'Temporal Manipulation';
prova(TM, 'turno extra depois deste (vai ao cemitério)', () => {
  const e = cena({ campo: terrenos(5, 0, IS), mao: [[0, TM], A] }); conjura(e, TM);
  igual(e.turnosExtra, [0]); ok(naZona(e, 0, 'cemiterio').includes(TM));
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'o próximo turno é meu de novo');
});

// ── Reshape ──
const RS = 'Reshape';
prova(RS, 'custo adicional sacrificar artefato; procura artefato de VM X ou menos e põe no campo', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS), [0, 'Ornithopter']], mao: [[0, RS], A] }); noGrim(e, 'Sol Ring'); noGrim(e, 'Mind Stone'); noGrim(e, 'Wayfarer\'s Bauble');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RS);
  resolveTudo(e, ou((p: any) => p.tipo === 'x' || p.tipo === 'numero' ? p.ops.findIndex((o: any) => (o.v ?? o.n ?? o.x) === 2) : -1, escolheN(e, 'Mind Stone')));
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificou o Ornithopter'); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone (VM 2) no campo: ' + noCampo(e, 0));
});
prova(RS, 'controle: sem artefato para sacrificar não se conjura', () => {
  const e = cena({ campo: terrenos(4, 0, IS), mao: [[0, RS], A] }); ok(!podeConjurar(e, RS));
});

// ── Phyrexian Vindicator ──
const PV = 'Phyrexian Vindicator';
prova(PV, 'voar; dano que seria causado a ela é prevenido (o reflexo vai em falta)', () => {
  const e = cena({ campo: [[0, PV], [1, 'Gray Ogre']] }); const v = objN(e, 0, PV); ok(M.temKw(e, v, 'voar'));
  M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 7 } as any, { voce: 1, este: objN(e, 1, 'Gray Ogre').id, alvos: [[{ o: v.id, ts: v.ts }]], defAlvos: [{}], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  igual(v.dano || 0, 0, 'prevenido'); ok(noCampo(e, 0).includes(PV), 'vive');
});
void ate; void atacaCom; void fecha;
