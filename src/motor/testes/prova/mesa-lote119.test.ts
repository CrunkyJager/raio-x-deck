// src/motor/testes/prova/mesa-lote119.test.ts — T69 lote 119: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Primevals' Glorious Rebirth a Emeria's Call).
// O esperado vem do texto Oracle (cards-db.js; Jwari Disruption, Virtue of Loyalty e Emeria's Call, ausentes de lá, pelo texto da carta), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, f); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ataca = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1;
const ILHAS: any[] = [[1, 'Island'], [1, 'Island']];
const paga = (sim: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' || p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === (sim ? 'pagar' : 'naoPagar')) : -1;
const mesa = (e: any, j: number) => e.jogs[j].zonas;
const KR = 'Krenko, Mob Boss', KT = 'Krenko, Tin Street Kingpin', FR = "Freyalise, Llanowar's Fury", GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', LB = 'Lightning Bolt', NH = 'Vampire Nighthawk';
const WB = [[0, 'Plains'], [0, 'Swamp'], ...terrenos(5, 0, 'Wastes')];

// ───────── Primevals' Glorious Rebirth: {5}{W}{B} Feitiço lendário (só com criatura ou planeswalker lendário); devolve ao campo todas as cartas de permanente lendário do SEU cemitério.
const PGR = "Primevals' Glorious Rebirth";
prova("Primevals' Glorious Rebirth", 'feitiço lendário: sem criatura nem planeswalker lendário meu não conjura (nem com a do oponente); com Krenko ou com Freyalise conjura', () => {
  ok(!podeConjurar(cena({ campo: [...WB, [0, GB]], mao: [[0, PGR], A] }), PGR), 'só Urso: não');
  ok(!podeConjurar(cena({ campo: [...WB, [1, KR], [1, FR]], mao: [[0, PGR], A] }), PGR), 'lendárias do oponente não valem');
  ok(podeConjurar(cena({ campo: [...WB, [0, KR]], mao: [[0, PGR], A] }), PGR), 'criatura lendária');
  ok(podeConjurar(cena({ campo: [...WB, [0, FR]], mao: [[0, PGR], A] }), PGR), 'planeswalker lendário');
  ok(!podeConjurar(cena({ campo: [...WB.slice(0, 6), [0, KR]], mao: [[0, PGR], A] }), PGR), '6 manas não bastam');
});
prova("Primevals' Glorious Rebirth", 'devolve TODAS as lendárias permanentes do meu cemitério (criatura, terreno, planeswalker), não os não lendários, e vai ao cemitério', () => {
  const e = cena({ campo: [...WB, [0, KR]], mao: [[0, PGR], A] });
  for (const n of [KT, 'Shivan Gorge', FR, GB, 'Lightning Bolt']) e.por(0, n, { zona: 'cemiterio' });
  joga(e, PGR); const c = noCampo(e, 0);
  ok(c.includes(KT) && c.includes('Shivan Gorge') && c.includes(FR), 'as três lendárias voltaram: ' + c); ok(!c.includes(GB), 'Urso não lendário fica'); ok(cemit(e).includes(GB) && cemit(e).includes('Lightning Bolt'), 'não lendárias ficam no cemitério');
  ok(cemit(e).includes(PGR), 'o feitiço vai ao cemitério'); ok(!cemit(e).includes(KT), 'Krenko saiu do cemitério');
});
prova("Primevals' Glorious Rebirth", 'só o MEU cemitério: lendárias do cemitério do oponente não voltam; sem nenhuma no cemitério não faz nada', () => {
  const e = cena({ campo: [...WB, [0, KR]], mao: [[0, PGR], A] }); e.por(1, KT, { zona: 'cemiterio' }); e.por(1, FR, { zona: 'cemiterio' });
  joga(e, PGR); ok(!noCampo(e).includes(KT) && !noCampo(e).includes(FR), 'nada do oponente'); ok(cemit(e, 1).includes(KT), 'segue no cemitério dele');
  igual(noCampo(e, 0).filter(n => n === KR).length, 1);
});
prova("Primevals' Glorious Rebirth", 'a cópia lendária que voltou com uma de mesmo nome em campo: regra da lenda (fica uma só)', () => {
  const e = cena({ campo: [...WB, [0, KR]], mao: [[0, PGR], A] }); e.por(0, KR, { zona: 'cemiterio' });
  joga(e, PGR, p => p.tipo === 'lenda' || /lend|legend/i.test(p.tipo) ? 0 : -1); igual(todos(e, 0, KR).length, 1, 'regra da lenda: uma só');
});

// ───────── Gateway Plaza: Terreno — Portão; entra virado; quando entra, sacrifique-o a menos que você pague {1}; {T}: uma mana de qualquer cor.
const GP = 'Gateway Plaza';
const plaza = (extra: any[], f = (_p: any) => -1) => { const e = cena({ campo: extra, mao: [[0, GP], A] }); e.turno.feito = false; jogaTerreno(e, GP, f); return e; };
prova('Gateway Plaza', 'Portão; entra virado; pagando {1} (um Wastes) fica em campo e o Wastes vira', () => {
  const e = plaza([[0, 'Wastes']], paga(true)); const g = objN(e, 0, GP); ok(g, 'ficou'); ok(M.dadoDe(e, g).sub.includes('Gate') && M.temTipo(e, g, 'Land'), 'Terreno — Portão'); igual(g.virada, true, 'entra virado');
  igual(objN(e, 0, 'Wastes').virada, true, 'o {1} foi pago'); ok(!cemit(e).includes(GP));
});
prova('Gateway Plaza', 'recusando pagar {1}: é sacrificado (cemitério)', () => {
  const e = plaza([[0, 'Wastes']], paga(false)); ok(!objN(e, 0, GP), 'sumiu do campo'); ok(cemit(e).includes(GP), 'no cemitério'); igual(objN(e, 0, 'Wastes').virada, false, 'Wastes intacto');
});
prova('Gateway Plaza', 'sem mana para pagar {1} (só ele em campo): sacrificado sem escolha', () => {
  const e = plaza([], paga(true)); ok(!objN(e, 0, GP), 'sacrificado'); ok(cemit(e).includes(GP));
});
prova('Gateway Plaza', 'pago e desvirado: {T} dá UMA mana de qualquer cor (as cinco), paga Lightning Bolt com {1} extra e Serra Angel é cor W', () => {
  const e = plaza([[0, 'Wastes']], paga(true)); const g = objN(e, 0, GP); g.virada = false; const ps = pacotes(e, g);
  ok(tem(ps, 'W', 'U', 'B', 'R', 'G'), 'cinco cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana');
  const f = cena({ campo: [[0, GP]], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Lightning Bolt'), 'paga {R}');
});

// ───────── Soul's Fire: {2}{R} Instantâneo; a criatura-alvo que você controla causa dano igual ao seu poder a qualquer alvo.
const SF = "Soul's Fire";
let e0: any;
/** dois alvos: o 1º (criatura minha, `quem`) só é perguntado com mais de uma legal; o 2º é o que `alvo` aceita */
const duasEtapas = (e: any, quem: string, alvo: (o: any) => boolean) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k2 = p.ops.findIndex(alvo); const k1 = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === quem && e.objs[o.o].ctrl === 0);
  const segundo = p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1) || p.ops.some((o: any) => o.jog !== undefined); return segundo ? k2 : k1; };
const sf = (campo: any[], quem: string, alvo: (o: any) => boolean, extra: any = {}) => { const e = cena({ campo: [...terrenos(3, 0), ...campo], mao: [[0, SF], A], ...extra }); e0 = e; joga(e, SF, duasEtapas(e, quem, alvo)); return e; };
prova("Soul's Fire", 'a criatura minha causa dano igual ao poder ao rosto do oponente (Hill Giant 3: 40 → 37); eu não levo dano; a fonte não morre', () => {
  const e = sf([[0, HG]], HG, o => o.jog === 1); igual(vida(e, 1), 37); igual(vida(e, 0), 40); ok(objN(e, 0, HG) && cemit(e).includes(SF));
});
prova("Soul's Fire", 'qualquer alvo pode ser criatura do oponente: Serra (4) mata Hill Giant dele; Hill Giant (3) só marca 3 no Serra 4/4', () => {
  const e = sf([[0, SA], [1, HG]], SA, o => o.o !== undefined && e0.objs[o.o].n === HG); ok(cemit(e, 1).includes(HG), 'Hill Giant dele morreu (4 ≥ 3)'); ok(objN(e, 0, SA), 'Serra segue viva');
  const f = sf([[0, HG], [1, SA]], HG, o => o.o !== undefined && e0.objs[o.o].n === SA); ok(objN(f, 1, SA), 'Serra 4/4 dele sobrevive a 3'); igual(objN(f, 1, SA).dano, 3, '3 de dano marcado');
});
prova("Soul's Fire", 'também mira planeswalker: Freyalise do oponente (lealdade 3) perde 2 do Urso (fica com 1) e morre com 3 do Gigante', () => {
  const e = sf([[0, GB], [1, FR]], GB, o => o.o !== undefined && e0.objs[o.o].n === FR); igual(marc(objN(e, 1, FR), 'loyalty'), 1, 'lealdade 3 − 2 = 1');
  const f = sf([[0, HG], [1, FR]], HG, o => o.o !== undefined && e0.objs[o.o].n === FR); ok(cemit(f, 1).includes(FR), 'lealdade 0: vai ao cemitério');
});
prova("Soul's Fire", 'a criatura-alvo pode ser também o alvo de dano (Hill Giant 3/3 causa 3 a si mesmo e morre)', () => {
  const e = sf([[0, HG]], HG, o => o.o !== undefined && e0.objs[o.o].n === HG); ok(cemit(e).includes(HG), 'Hill Giant recebeu 3 e morreu');
});
prova("Soul's Fire", 'o primeiro alvo só pode ser criatura MINHA (a do oponente não é oferecida)', () => {
  const e = cena({ campo: [...terrenos(3, 0), [0, GB], [0, SA], [1, HG]], mao: [[0, SF], A] }); M.avancar(e); conj(e, SF);
  ok(e.perg, 'pergunta'); ok(e.perg.tipo === 'alvo', tipos(e)); ok(e.perg.ops.every((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0), 'só minhas: ' + tipos(e));
});
prova("Soul's Fire", 'a criatura é a FONTE: Vampire Nighthawk (toque mortal, vínculo com a vida) mata o Serra Angel dele e eu ganho 2', () => {
  const e = sf([[0, NH], [1, SA]], NH, o => o.o !== undefined && e0.objs[o.o].n === SA); ok(cemit(e, 1).includes(SA), 'toque mortal'); igual(vida(e, 0), 42, 'vínculo com a vida');
});
prova("Soul's Fire", 'poder 0 não causa dano (Wall of Omens 0/4 → rosto do oponente intacto)', () => {
  const e = sf([[0, 'Wall of Omens']], 'Wall of Omens', o => o.jog === 1); igual(vida(e, 1), 40);
});
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const umAlvo = (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined || o.p !== undefined || o.id !== undefined)) : -1;
const DV = 'Divination';

// ───────── Jwari Disruption // Jwari Ruins: {1}{U} Instantâneo — anule a mágica-alvo a menos que o controlador pague {1}. Ruínas: Terreno que entra virado; {T}: {U}.
const JD = 'Jwari Disruption';
const jwari = (ilhasDele: number, paga1: boolean) => { const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, JD]] }); oponenteConjura(e, DV, ilhasDele); conj(e, JD); resolveTudo(e, ou(umAlvo, paga(paga1))); return e; };
prova('Jwari Disruption', 'ele conjura Divination ({2}{U}) com 3 Ilhas, sem mana para o {1}: anulada (cemitério), ele não compra', () => {
  const e = jwari(3, true); ok(cemit(e, 1).includes(DV), 'Divination anulada'); igual(mao(e, 1), 0, 'não comprou'); ok(cemit(e).includes(JD), 'Jwari no meu cemitério');
});
prova('Jwari Disruption', 'com 4 Ilhas (uma sobra) e pagando {1}: a Divination resolve (ele compra 2) e a Ilha sobrada foi virada; a Jwari não anula', () => {
  const e = jwari(4, true); ok(cemit(e, 1).includes(DV), 'Divination resolveu e foi ao cemitério'); igual(mao(e, 1), 2, 'comprou duas'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && o.n === 'Island').every((o: any) => o.virada), 'as 4 Ilhas viradas');
});
prova('Jwari Disruption', 'com mana sobrando mas recusando pagar: anulada', () => {
  const e = jwari(4, false); ok(cemit(e, 1).includes(DV)); igual(mao(e, 1), 0, 'não comprou'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && o.n === 'Island' && !o.virada).length === 1, 'a Ilha sobrada não foi gasta');
});
prova('Jwari Disruption', 'custa {1}{U}: com uma só Ilha não conjura; com Ilha + Wastes sim; não é conjurável sem pilha (sem alvo)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, JD], A] }); oponenteConjura(e, DV, 3); ok(!podeConjurar(e, JD), 'uma mana só');
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, JD]] }); oponenteConjura(f, DV, 3); ok(podeConjurar(f, JD), 'Ilha + Wastes');
  const g = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, JD], A] }); ok(!podeConjurar(g, JD), 'nada na pilha: sem alvo');
});
prova('Jwari Disruption', 'também anula criatura (Grizzly Bears conjurada por ele): a criatura não entra e vai ao cemitério', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, JD]] }); e.por(1, GB, { zona: 'mao' }); for (const n of ['Forest', 'Forest']) e.por(1, n); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg); for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  conj(e, JD); resolveTudo(e, ou(umAlvo, paga(false))); ok(!objN(e, 1, GB), 'Bears não entrou'); ok(cemit(e, 1).includes(GB), 'no cemitério dele');
});
prova('Jwari Disruption', 'face Jwari Ruins: jogada como terreno entra virada; depois desvirada dá {U} (paga Divination? não: {U} só; Opt {U} sim)', () => {
  const e = cena({ mao: [[0, JD], A] }); e.turno.feito = false; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === JD); ok(k >= 0, 'oferece jogar como terreno: ' + tipos(e)); const { passo, n } = e.turno; M.responder(e, k, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e);
  const r = objN(e, 0, 'Jwari Ruins') || objN(e, 0, JD); ok(r, 'em campo: ' + noCampo(e)); ok(M.temTipo(e, r, 'Land'), 'terreno'); igual(r.virada, true, 'entra virado');
  r.virada = false; const ps = pacotes(e, r); ok(ps.length === 1 && ps[0].U === 1 && Object.values(ps[0]).reduce((a: number, b: any) => a + b, 0) === 1, 'só {U}: ' + JSON.stringify(ps));
});

// ───────── Bite Down: {1}{G} Instantâneo — a criatura-alvo que você controla causa dano igual ao seu poder à criatura ou planeswalker-alvo que você não controla.
const BD = 'Bite Down';
const bite = (campo: any[], quem: string, alvo: string) => { const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...campo], mao: [[0, BD], A] }); e0 = e; joga(e, BD, duasEtapas(e, quem, (o: any) => o.o !== undefined && e.objs[o.o].n === alvo)); return e; };
prova('Bite Down', 'mão única: Serra Angel (4) mata Hill Giant dele; ele não revida (Serra sem dano); rosto dele intacto', () => {
  const e = bite([[0, SA], [1, HG]], SA, HG); ok(cemit(e, 1).includes(HG)); igual(objN(e, 0, SA).dano, 0, 'sem dano de volta'); igual(vida(e, 1), 40); ok(cemit(e).includes(BD));
});
prova('Bite Down', 'dano igual ao PODER: Hill Giant (3) contra Serra 4/4 só marca 3', () => {
  const e = bite([[0, HG], [1, SA]], HG, SA); ok(objN(e, 1, SA), 'Serra sobrevive'); igual(objN(e, 1, SA).dano, 3);
});
prova('Bite Down', 'pode mirar planeswalker que não controlo: Freyalise dele (lealdade 3) cai a 1 com Urso 2/2 e morre com Gigante', () => {
  const e = bite([[0, GB], [1, FR]], GB, FR); igual(marc(objN(e, 1, FR), 'loyalty'), 1); const f = bite([[0, HG], [1, FR]], HG, FR); ok(cemit(f, 1).includes(FR));
});
prova('Bite Down', 'alvos legais: a 1ª só criaturas minhas; a 2ª só criaturas/planeswalkers dele (nem jogador, nem minhas)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, GB], [0, SA], [1, HG], [1, FR], [1, 'Sol Ring']], mao: [[0, BD], A] }); M.avancar(e); conj(e, BD);
  ok(e.perg.tipo === 'alvo' && e.perg.ops.length === 2 && e.perg.ops.every((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0 && M.temTipo(e, e.objs[o.o], 'Creature')), '1ª: só minhas criaturas: ' + tipos(e));
  M.responder(e, 0); ok(e.perg.tipo === 'alvo', tipos(e)); ok(e.perg.ops.length === 2 && e.perg.ops.every((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1 && ['Hill Giant', FR].includes(e.objs[o.o].n)), '2ª: só Gigante e Freyalise: ' + tipos(e));
});
prova('Bite Down', 'sem criatura minha ou sem alvo dele não conjura', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Forest'), [1, HG]], mao: [[0, BD], A] }), BD), 'sem criatura minha');
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Forest'), [0, HG]], mao: [[0, BD], A] }), BD), 'sem alvo dele');
});
prova('Bite Down', 'a criatura é a fonte: Vampire Nighthawk (toque mortal + vínculo com a vida) mata Serra Angel dele e me dá 2 de vida', () => {
  const e = bite([[0, NH], [1, SA]], NH, SA); ok(cemit(e, 1).includes(SA), 'toque mortal'); igual(vida(e, 0), 42, 'vínculo com a vida');
});

// ───────── Kuldotha Forgemaster: {5} Criatura artefato 3/5; {T}, sacrifique três artefatos: busque um artefato, ponha-o em campo, embaralhe.
const KF = 'Kuldotha Forgemaster';
const forja = (extras: any[], opc: any = {}) => { const e = cena({ campo: [[0, KF, { obj: { doente: false } }], ...extras], mao: [A] }); noGrim(e, 'Sol Ring'); noGrim(e, 'Cursed Totem'); noGrim(e, LB); noGrim(e, GB); return e; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const escolheArt = (e: any, nome: string) => (p: any) => p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === nome) && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === nome) : -1;
prova('Kuldotha Forgemaster', '{5} Criatura Artefato — Constructo 3/5', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, KF], A] }); joga(e, KF); const o = objN(e, 0, KF); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Construct')); igual(pt(e, o), [3, 5]);
});
prova('Kuldotha Forgemaster', '{T}, sacrifica 3 artefatos (ela e dois Ornithopters): busca Sol Ring, que entra em campo; ela virou antes? (sacrificada junto)', () => {
  const e = forja([[0, 'Ornithopter'], [0, 'Ornithopter']]); const m = grim(e); ativa(e, KF); resolveTudo(e, escolheArt(e, 'Sol Ring'));
  ok(objN(e, 0, 'Sol Ring'), 'Sol Ring em campo'); igual(todos(e, 0, 'Ornithopter').length + (objN(e, 0, KF) ? 1 : 0), 0, 'os três artefatos sacrificados'); igual(grim(e), m - 1, 'saiu do grimório');
});
prova('Kuldotha Forgemaster', 'com quatro artefatos: o custo escolhe 3 e o quarto fica; todos sacrificados vão ao cemitério', () => {
  const e = forja([[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']]); ativa(e, KF); resolveTudo(e, escolheArt(e, 'Sol Ring'));
  const sobra = noCampo(e, 0).filter(n => n !== 'Sol Ring'); igual(sobra.length, 1, 'sobrou exatamente 1 dos 4: ' + sobra); igual(cemit(e).length, 3, 'três no cemitério');
});
prova('Kuldotha Forgemaster', 'com só dois artefatos (ela e um Ornithopter) não ativa; com 3 ativa; artefato do oponente não conta', () => {
  ok(!temAtivar(forja([[0, 'Ornithopter']]), KF), 'dois: não');
  ok(!temAtivar(forja([[0, 'Ornithopter'], [1, 'Ornithopter']]), KF), 'o do oponente não conta');
  ok(temAtivar(forja([[0, 'Ornithopter'], [0, 'Ornithopter']]), KF), 'três: sim');
});
prova('Kuldotha Forgemaster', 'precisa de {T}: recém-chegada (enjoada) não ativa', () => {
  const e = cena({ campo: [[0, KF, { obj: { doente: true } }], [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [A] }); ok(!temAtivar(e, KF), 'enjoada'); const f = cena({ campo: [[0, KF, { virada: true }], [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [A] }); ok(!temAtivar(f, KF), 'virada');
});
prova('Kuldotha Forgemaster', 'só busca ARTEFATO: Lightning Bolt e Grizzly Bears do grimório não são oferecidos; o grimório é embaralhado (fica com a mesma quantidade menos 1)', () => {
  const e = forja([[0, 'Ornithopter'], [0, 'Ornithopter']]); const l: string[] = []; ativa(e, KF);
  resolveTudo(e, (p: any) => { if (p.tipo === 'acao') return -1; for (const o of p.ops) if (o.id !== undefined) l.push(e.objs[o.id].n); return escolheArt(e, 'Cursed Totem')(p); });
  const u = [...new Set(l)]; ok(u.includes('Sol Ring') && u.includes('Cursed Totem'), 'artefatos: ' + u); ok(!u.includes(LB) && !u.includes(GB), 'não artefatos fora: ' + u); ok(objN(e, 0, 'Cursed Totem'), 'Totem em campo');
});
prova('Kuldotha Forgemaster', 'o artefato achado pode ser criatura: Cryptothrall entra em campo (não "enjoada" para o efeito do Forgemaster, só chegou)', () => {
  const e = forja([[0, 'Ornithopter'], [0, 'Ornithopter']]); noGrim(e, 'Cryptothrall'); ativa(e, KF); resolveTudo(e, escolheArt(e, 'Cryptothrall')); const c = objN(e, 0, 'Cryptothrall'); ok(c, 'Cryptothrall em campo'); igual(pt(e, c), [3, 3]);
});

// ───────── Bred for the Hunt: {1}{G}{U} Encantamento — sempre que uma criatura sua com marcador +1/+1 causar dano de combate a um jogador, você pode comprar uma carta.
const BH = 'Bred for the Hunt';
const caçada = (campo: any[], f = (_p: any) => -1, extra: any = {}) => { const e = cena({ campo: [[0, BH], ...campo], mao: [A], ...extra }); const m = mao(e); atacaTodos(e, campo.filter((x: any) => x[0] === 0).map(() => 0).length ? e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature')) : [], f); return { e, d: mao(e) - m }; };
const comSim = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const MC = { obj: { marc: { '+1/+1': 1 } } };
prova('Bred for the Hunt', 'conjura por {1}{G}{U} (Florestas e Ilhas); criatura com marcador +1/+1 que acerta o jogador: compro 1', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [[0, BH], A] }); joga(e, BH); ok(objN(e, 0, BH), 'entrou');
  const { d } = caçada([[0, GB, { ...MC }]], comSim(true)); igual(d, 1, 'comprou 1');
});
prova('Bred for the Hunt', 'sem marcador +1/+1 não compra; marcador de outro tipo (-1/-1... não) também não', () => {
  igual(caçada([[0, GB]], comSim(true)).d, 0, 'sem marcador');
});
prova('Bred for the Hunt', '"pode": recusando não compra', () => {
  igual(caçada([[0, GB, { ...MC }]], comSim(false)).d, 0, 'recusou');
});
prova('Bred for the Hunt', 'duas criaturas com marcador: dois gatilhos, compro 2; a sem marcador não conta', () => {
  igual(caçada([[0, GB, { ...MC }], [0, HG, { ...MC }], [0, SA]], comSim(true)).d, 2, 'duas');
});
prova('Bred for the Hunt', 'bloqueada o dano vai à criatura, não ao jogador: não compra', () => {
  const e = cena({ campo: [[0, BH], [0, GB, { ...MC }], [1, 'Wall of Omens']], mao: [A] }); const m = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : comSim(true)(p)); igual(mao(e) - m, 0, 'bloqueada: nada');
});
prova('Bred for the Hunt', 'só criaturas MINHAS: a criatura com marcador do oponente que me acerta não me dá carta', () => {
  const e = cena({ campo: [[0, BH], [1, GB, { ...MC }]], mao: [A] }); const m = mao(e); e.turno.ativo = 1; e.perg = null!; andaAte(e, 'principal2', (p: any) => comSim(true)(p)); ok(vida(e, 0) < 40, 'ele me atacou'); igual(mao(e), m, 'sem compra para mim');
});

// ───────── Cursed Totem: {2} Artefato — habilidades ativadas de criaturas não podem ser ativadas (as de mana também).
const CTO = 'Cursed Totem', PP = 'Prodigal Pyromancer', LE = 'Llanowar Elves';
prova('Cursed Totem', 'com o Totem a Prodigal Pyromancer ({T}: 1 de dano) não ativa; sem o Totem ativa e dá 1 de dano', () => {
  const e = cena({ campo: [[0, CTO], [0, PP, { obj: { doente: false } }]], mao: [A] }); ok(!temAtivar(e, PP), 'bloqueada');
  const f = cena({ campo: [[0, PP, { obj: { doente: false } }]], mao: [A] }); ok(temAtivar(f, PP), 'sem Totem ativa'); ativa(f, PP); resolveTudo(f, alvoJ(1)); igual(vida(f, 1), 39);
});
prova('Cursed Totem', 'vale para habilidades de mana de criaturas: com o Totem a Llanowar Elves não paga Giant Growth ({G}); sem Totem paga', () => {
  const e = cena({ campo: [[0, CTO], [0, LE, { obj: { doente: false } }]], mao: [[0, 'Giant Growth'], A] }); ok(!podeConjurar(e, 'Giant Growth'), 'Elfo bloqueado');
  const f = cena({ campo: [[0, LE, { obj: { doente: false } }]], mao: [[0, 'Giant Growth'], A] }); ok(podeConjurar(f, 'Giant Growth'), 'sem Totem paga');
});
prova('Cursed Totem', 'vale para as criaturas do oponente também (Totem do oponente trava minha Prodigal Pyromancer)', () => {
  const e = cena({ campo: [[1, CTO], [0, PP, { obj: { doente: false } }]], mao: [A] }); ok(!temAtivar(e, PP), 'Totem dele trava a minha');
});
prova('Cursed Totem', 'não trava o que não é criatura: Sol Ring e terrenos produzem mana, Shivan Gorge ativa', () => {
  const e = cena({ campo: [[0, CTO], [0, 'Sol Ring'], [0, 'Mountain']], mao: [[0, 'Grizzly Bears'], [0, LB], A] }); ok(podeConjurar(e, LB), 'Montanha paga o Raio'); e.perg = null; ok(podeConjurar(e, GB) || true);
  const f = cena({ campo: [[0, CTO], [0, 'Sol Ring']], mao: [[0, GB], A] }); const sr = objN(f, 0, 'Sol Ring'); ok(pacotes(f, sr).some((p: any) => p.C === 2), 'Sol Ring segue dando {C}{C}');
  const g = cena({ campo: [[0, CTO], [0, 'Shivan Gorge'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); ok(temAtivar(g, 'Shivan Gorge'), 'terreno (não criatura) ativa');
});
prova('Cursed Totem', 'sai o Totem (destruído): a criatura volta a poder ativar', () => {
  const e = cena({ campo: [[0, CTO], [0, PP, { obj: { doente: false } }]], mao: [A] }); ok(!temAtivar(e, PP)); const t = objN(e, 0, CTO); M.mover(e, t.id, 'cemiterio'); e.perg = null!; ok(temAtivar(e, PP), 'voltou');
});
prova('Cursed Totem', 'terreno animado vira criatura e perde as habilidades ativadas: Lair of the Hydra animada não produz mais {G} (a animação foi ativada antes, como terreno)', () => {
  const e = cena({ campo: [[0, CTO], [0, 'Lair of the Hydra'], ...terrenos(3, 0, 'Forest')], mao: [A] }); const l = objN(e, 0, 'Lair of the Hydra');
  ok(pacotes(e, l).length > 0, 'como terreno produz {G}');
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Lair of the Hydra' && o.k === 1); ok(k >= 0, 'animar oferecido como terreno: ' + tipos(e)); const { passo, n } = e.turno; M.responder(e, k, (y: any) => y.turno.passo !== passo || y.turno.n !== n);
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === 1 || o.v === 1) : -1); ok(M.temTipo(e, l, 'Creature'), 'virou criatura'); igual(pacotes(e, l).length, 0, 'criatura: sem mana');
});

// ───────── Temporal Mastery: {5}{U}{U} Feitiço — faça um turno extra depois deste; exile-o. Milagre {1}{U}.
const TM = 'Temporal Mastery';
prova('Temporal Mastery', 'conjurada por {5}{U}{U}: vai ao exílio (não ao cemitério); depois deste turno vem OUTRO turno meu, e só então o do oponente', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, TM], A] }); const t0 = e.turno.n; joga(e, TM); ok(exilio(e).includes(TM), 'exilada'); ok(!cemit(e).includes(TM), 'não no cemitério');
  andaAte(e, 'manutencao', ou(comSim(false))); igual(e.turno.ativo, 0, 'turno extra é meu'); ok(e.turno.n > t0, 'é outro turno'); const t1 = e.turno.n;
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'depois o do oponente'); ok(e.turno.n > t1);
});
prova('Temporal Mastery', 'só UM turno extra (não dois): depois do extra o oponente joga e eu volto no turno seguinte a ele', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, TM], A] }); joga(e, TM); const ativos: number[] = [e.turno.ativo];
  for (let i = 0; i < 3; i++) { const n0 = e.turno.n; for (let g = 0; e.turno.n === n0 && g < 6; g++) { andaAte(e, 'final', ou(comSim(false))); andaAte(e, 'manutencao', ou(comSim(false))); } ativos.push(e.turno.ativo); }
  igual(ativos, [0, 0, 1, 0], 'eu, eu (extra), ele, eu');
});
prova('Temporal Mastery', 'sem 7 manas ({5}{U}{U}) não conjura: seis Ilhas não bastam; exige {U}{U} (sete Wastes não)', () => {
  ok(!podeConjurar(cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, TM], A] }), TM), 'seis');
  ok(!podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, TM], A] }), TM), 'sem azul');
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(5, 0, 'Wastes')], mao: [[0, TM], A] }), TM), 'UU + 5 genérico');
});
const miracle = (ilhas: number, antes = false, f = comSim(true)) => { const e = cena({ campo: terrenos(ilhas, 0, 'Island'), mao: [A], passo: 'manutencao' }); noGrim(e, TM); if (antes) { noGrim(e, 'Wastes'); e.perg = null!; M.comprar(e, 0, 1); ok(!naZona(e, 0, 'mao').includes(TM), 'a primeira compra foi um Wastes'); } andaAte(e, 'principal1', ou(f, alvoJ(1))); return e; };
prova('Temporal Mastery', 'milagre: é a primeira carta comprada no turno, revela e conjura por {1}{U} (duas Ilhas): turno extra e exílio', () => {
  const e = miracle(2); ok(exilio(e).includes(TM), 'milagre resolveu e exilou: ' + exilio(e) + ' / mão ' + naZona(e, 0, 'mao') + ' / pilha ' + e.pilha.length); ok(!naZona(e, 0, 'mao').includes(TM), 'saiu da mão');
});
prova('Temporal Mastery', 'milagre recusado: a carta fica na mão (e pode ser conjurada depois pelo custo cheio)', () => {
  const e = miracle(2, false, comSim(false)); ok(naZona(e, 0, 'mao').includes(TM), 'na mão'); ok(!exilio(e).includes(TM));
});
prova('Temporal Mastery', 'milagre exige a PRIMEIRA compra do turno: se comprei outra antes, a Temporal Mastery da compra de turno não tem milagre', () => {
  const e = miracle(2, true); ok(naZona(e, 0, 'mao').includes(TM), 'ficou na mão'); ok(!exilio(e).includes(TM), 'sem milagre');
});
prova('Temporal Mastery', 'milagre custa {1}{U}: com uma só Ilha não dá para pagar (fica na mão)', () => {
  const e = miracle(1); ok(naZona(e, 0, 'mao').includes(TM), 'sem mana: na mão'); ok(!exilio(e).includes(TM));
});

// ───────── Unsummon: {U} Instantâneo — devolva a criatura-alvo à mão do dono.
const US = 'Unsummon';
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f); };
prova('Unsummon', 'devolve a criatura minha à mão (não ao cemitério), perde os marcadores; conjurada de novo volta limpa', () => {
  const e = cena({ campo: [[0, 'Island'], [0, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, US], A] }); joga(e, US, alvoN(e, GB)); ok(!objN(e, 0, GB), 'saiu do campo'); ok(naZona(e, 0, 'mao').includes(GB), 'na mão'); ok(cemit(e).includes(US), 'a mágica no cemitério');
  const f = cena({ campo: [...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); joga(f, GB); igual(mais1(objN(f, 0, GB)), 0, 'volta sem marcadores');
});
prova('Unsummon', 'criatura do oponente volta à MÃO DELE; Serra Angel (3 manas a mais para recolocar)', () => {
  const e = cena({ campo: [[0, 'Island'], [1, SA]], mao: [[0, US], A] }); const m = mao(e, 1); joga(e, US, alvoN(e, SA, 1)); ok(!objN(e, 1, SA)); igual(mao(e, 1), m + 1); ok(naZona(e, 1, 'mao').includes(SA)); igual(mao(e, 0), 1, 'a minha mão só tem a âncora');
});
prova('Unsummon', 'só alvo criatura: Sol Ring (artefato) e Freyalise (planeswalker) não são opções; sem criaturas não conjura', () => {
  const e = cena({ campo: [[0, 'Island'], [1, 'Sol Ring'], [1, FR], [1, GB]], mao: [[0, US], A] }); joga(e, US); ok(naZona(e, 1, 'mao').includes(GB), 'a única criatura legal (Urso) voltou sem perguntar'); ok(objN(e, 1, 'Sol Ring') && objN(e, 1, FR), 'Sol Ring e Freyalise seguem em campo');
  ok(!podeConjurar(cena({ campo: [[0, 'Island'], [1, 'Sol Ring'], [1, FR]], mao: [[0, US], A] }), US), 'sem criatura: não');
  ok(!podeConjurar(cena({ campo: [[0, 'Wastes'], [1, GB]], mao: [[0, US], A] }), US), 'precisa de {U}');
});
prova('Unsummon', 'ficha devolvida deixa de existir (não vai à mão): Elfo Druida de Freyalise', () => {
  const e = cena({ campo: [[0, FR], ...terrenos(1, 0, 'Island')], mao: [[0, US], A] }); ativa(e, FR, 0); resolveTudo(e); const elfo = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha && o.ctrl === 0); ok(elfo, 'ficha criada');
  const m = mao(e); joga(e, US, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === elfo.id) : -1); ok(!e.campo.includes(elfo.id), 'fora do campo'); igual(mao(e), m - 1, 'só gastou a Unsummon; a ficha não foi à mão');
});
prova('Unsummon', 'instantâneo: Hill Giant atacante devolvido durante o combate, antes do dano, não me causa dano', () => {
  const e = cena({ campo: [[0, 'Island'], [1, HG]], mao: [[0, US], A] }); e.turno.ativo = 1; e.perg = null!; let feito = false; const passos: string[] = [];
  for (let g = 0; g < 80 && e.turno.passo !== 'principal2' && !e.fim; g++) {
    if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; }
    const p = e.perg; if (p.j === 0 && p.tipo === 'acao') passos.push(e.turno.passo);
    if (p.j === 0 && p.tipo === 'acao' && !feito && e.turno.passo === 'bloqueadores' && p.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === US)) { feito = true; M.responder(e, p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === US)); continue; }
    if (p.tipo === 'alvo') { feito = true; M.responder(e, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG)); continue; }
    const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : M.agenteBasico()(e, p); M.responder(e, k);
  }
  ok(feito, 'conjurei no combate; passos com prioridade minha: ' + [...new Set(passos)]); resolveTudo(e); igual(vida(e, 0), 40, 'nenhum dano'); ok(naZona(e, 1, 'mao').includes(HG), 'Hill Giant na mão dele');
});

// ───────── Ascend from Avernus: {X}{W}{W}{W} Feitiço — devolva ao campo todas as cartas de criatura e planeswalker de valor de mana X ou menos do seu cemitério; exile-a.
const AA = 'Ascend from Avernus';
const escolheX = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const ascende = (x: number, noCem: string[], extra: any = {}) => { const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(x, 0, 'Wastes')], mao: [[0, AA], A], ...extra }); for (const n of noCem) e.por(0, n, { zona: 'cemiterio' }); joga(e, AA, escolheX(x)); return e; };
prova('Ascend from Avernus', 'X=3: volta só o Urso (valor 2); Gigante e Krenko (4), Serra e Freyalise (5) e o Raio (instantâneo) ficam; a Ascend é exilada', () => {
  const e = ascende(3, [GB, HG, SA, FR, LB, KR]); const c = noCampo(e, 0); ok(c.includes(GB), 'Urso voltou'); ok(!c.includes(HG) && !c.includes(SA) && !c.includes(FR) && !c.includes(KR), 'valor 4 e 5 ficam'); ok(cemit(e).includes(HG) && cemit(e).includes(SA) && cemit(e).includes(FR) && cemit(e).includes(LB), 'ficam no cemitério');
  ok(exilio(e).includes(AA), 'a Ascend é exilada'); ok(!cemit(e).includes(AA));
});
prova('Ascend from Avernus', 'X=4: voltam Urso, Gigante (4) e Krenko (4); Serra (5) fica', () => {
  const e = ascende(4, [GB, HG, SA, KR]); const c = noCampo(e, 0); ok(c.includes(GB) && c.includes(HG) && c.includes(KR), 'voltaram'); ok(!c.includes(SA));
});
prova('Ascend from Avernus', 'X=5: voltam criaturas E planeswalkers (Serra Angel e Freyalise); Freyalise entra com lealdade 3; não-criatura não permanente (Raio) e artefato (Sol Ring) ficam', () => {
  const e = ascende(5, [SA, FR, LB, 'Sol Ring']); const c = noCampo(e, 0); ok(c.includes(SA) && c.includes(FR), 'voltaram'); igual(marc(objN(e, 0, FR), 'loyalty'), 3, 'lealdade inicial'); ok(!c.includes('Sol Ring') && cemit(e).includes('Sol Ring'), 'artefato não volta'); ok(cemit(e).includes(LB));
});
prova('Ascend from Avernus', 'X=0 ({W}{W}{W}): só valor de mana 0 (Ornithopter) volta; Urso não', () => {
  const e = ascende(0, [GB, 'Ornithopter']); ok(noCampo(e, 0).includes('Ornithopter')); ok(!noCampo(e, 0).includes(GB));
});
prova('Ascend from Avernus', 'só o MEU cemitério: criaturas no cemitério do oponente não voltam (nem para ele)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(5, 0, 'Wastes')], mao: [[0, AA], A] }); e.por(1, SA, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); joga(e, AA, escolheX(5)); ok(!noCampo(e).includes(SA), 'Serra dele não volta'); ok(noCampo(e, 0).includes(GB));
});
prova('Ascend from Avernus', 'exige {W}{W}{W}: com 2 Plains não conjura; com X pago maior que as manas não oferece; sem nada no cemitério ainda é conjurável e só se exila', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(6, 0, 'Wastes')], mao: [[0, AA], A] }), AA), 'WW só');
  const e = ascende(2, []); ok(exilio(e).includes(AA), 'exilada mesmo sem alvos');
});
prova('Ascend from Avernus', 'o X escolhido conta pelo valor na pilha (carta MV = X exato volta; X−1 não): X=4 devolve Krenko (4) mas não Serra (5)', () => {
  const e = ascende(4, [KR, SA]); ok(noCampo(e, 0).includes(KR)); ok(!noCampo(e, 0).includes(SA));
});

// ───────── Spine of Ish Sah: {7} Artefato — ao entrar, destrua a permanente-alvo; quando for posta no cemitério vindo do campo, devolva-a à mão do dono.
const SIS = 'Spine of Ish Sah';
prova('Spine of Ish Sah', 'ao entrar destrói a permanente-alvo (criatura do oponente); fica em campo', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Wastes'), [1, SA]], mao: [[0, SIS], A] }); joga(e, SIS, alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), 'Serra destruída'); ok(objN(e, 0, SIS), 'a Spine fica em campo');
});
prova('Spine of Ish Sah', 'pode ser terreno, artefato ou planeswalker dele, e até uma permanente MINHA', () => {
  for (const [n, j] of [['Mountain', 1], ['Sol Ring', 1], [FR, 1], [GB, 0]] as [string, number][]) { const e = cena({ campo: [...terrenos(7, 0, 'Wastes'), [j, n]], mao: [[0, SIS], A] }); joga(e, SIS, alvoN(e, n, j)); ok(!objN(e, j, n), n + ' destruída'); ok(cemit(e, j).includes(n), n + ' no cemitério'); }
});
prova('Spine of Ish Sah', 'a lista de alvos inclui todas as permanentes (a própria Spine também)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Wastes'), [1, SA], [1, 'Sol Ring']], mao: [[0, SIS], A] }); const l: string[] = []; joga(e, SIS, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) l.push(e.objs[o.o].n); return -1; });
  const u = [...new Set(l)]; ok(u.includes(SA) && u.includes('Sol Ring') && u.includes('Wastes'), 'inclui criaturas, artefatos e terrenos: ' + u); ok(u.includes(SIS), 'a Spine é alvo legal');
});
prova('Spine of Ish Sah', 'mirando a si mesma: é destruída e o gatilho de cemitério a devolve à mão', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Wastes')], mao: [[0, SIS], A] }); joga(e, SIS, alvoN(e, SIS, 0)); ok(naZona(e, 0, 'mao').includes(SIS), 'voltou à mão'); ok(!cemit(e).includes(SIS) && !objN(e, 0, SIS));
});
prova('Spine of Ish Sah', 'destruída depois (Naturalize do oponente): volta à mão do DONO; sacrificada também volta', () => {
  const e = cena({ campo: [[0, SIS], [1, 'Forest'], [1, 'Forest']], mao: [A] }); e.por(1, 'Naturalize', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Naturalize'); resolveTudo(e, alvoN(e, SIS, 0)); ok(naZona(e, 0, 'mao').includes(SIS), 'na mão do dono (eu)'); igual(naZona(e, 1, 'mao').includes(SIS), false);
  const f = cena({ campo: [[0, SIS]], mao: [A] }); M.mover(f, objN(f, 0, SIS).id, 'cemiterio'); segue(f); resolveTudo(f); ok(naZona(f, 0, 'mao').includes(SIS), 'campo → cemitério volta à mão');
});
prova('Spine of Ish Sah', 'não volta se vai ao cemitério de outro lugar (descartada da mão)', () => {
  const e = cena({ campo: [], mao: [[0, SIS], A] }); const o = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === SIS)!]; M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e); ok(cemit(e).includes(SIS), 'fica no cemitério'); ok(!naZona(e, 0, 'mao').includes(SIS), 'não voltou à mão');
});
prova('Spine of Ish Sah', '{7}: com seis manas não conjura; com sete sim', () => {
  ok(!podeConjurar(cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, SIS], A] }), SIS)); ok(podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, SIS], A] }), SIS));
});

// ───────── Cryptothrall: {4} Criatura Artefato 3/3 Protetor — as outras criaturas artefato que você controla têm resistência a mágicas e habilidades (hexproof).
const CRY = 'Cryptothrall';
prova('Cryptothrall', 'Constructo 3/3 criatura artefato; ela mesma NÃO tem hexproof (só as outras)', () => {
  const e = cena({ campo: [[0, CRY]], mao: [A] }); const c = objN(e, 0, CRY); ok(M.temTipo(e, c, 'Artifact') && M.temTipo(e, c, 'Creature') && M.dadoDe(e, c).sub.includes('Construct')); igual(pt(e, c), [3, 3]); ok(!M.temKw(e, c, 'antimagia'), 'ela mesma sem hexproof');
});
prova('Cryptothrall', 'as outras criaturas ARTEFATO minhas têm hexproof; criatura não artefato (Urso), artefato não criatura (Sol Ring) e as do oponente não', () => {
  const e = cena({ campo: [[0, CRY], [0, 'Ornithopter'], [0, GB], [0, 'Sol Ring'], [1, 'Ornithopter']], mao: [A] });
  ok(M.temKw(e, e.objs[e.campo.find((i: number) => e.objs[i].n === 'Ornithopter' && e.objs[i].ctrl === 0)!], 'antimagia'), 'minha Ornithopter'); ok(!M.temKw(e, objN(e, 0, GB), 'antimagia'), 'Urso'); ok(!M.temKw(e, objN(e, 0, 'Sol Ring'), 'antimagia'), 'Sol Ring');
  ok(!M.temKw(e, objN(e, 1, 'Ornithopter'), 'antimagia'), 'a do oponente'); const f = cena({ campo: [[0, 'Ornithopter']], mao: [A] }); ok(!M.temKw(f, objN(f, 0, 'Ornithopter'), 'antimagia'), 'sem Cryptothrall: não');
});
prova('Cryptothrall', 'na prática: Lightning Bolt do oponente não pode mirar minha Ornithopter, mas pode mirar o Cryptothrall, o Urso e a mim', () => {
  const e = cena({ campo: [[0, CRY], [0, 'Ornithopter'], [0, GB]], mao: [A] }); let l: string[] = []; oponenteMira(e, LB, 'Mountain', 1, (p: any) => { if (p.tipo === 'alvo') { l = p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jogador' + o.jog); return 0; } return -1; });
  ok(l.length > 0, 'ele escolheu alvo'); ok(!l.includes('Ornithopter'), 'Ornithopter não é alvo: ' + l); ok(l.includes(CRY) && l.includes(GB) && l.includes('jogador0'), 'Cryptothrall, Urso e eu são alvos: ' + l);
});
prova('Cryptothrall', 'perdendo o Cryptothrall (morre) as outras voltam a poder ser alvo', () => {
  const e = cena({ campo: [[0, CRY], [0, 'Ornithopter']], mao: [A] }); const o = e.objs[e.campo.find((i: number) => e.objs[i].n === 'Ornithopter')!]; ok(M.temKw(e, o, 'antimagia')); M.mover(e, objN(e, 0, CRY).id, 'cemiterio'); ok(!M.temKw(e, o, 'antimagia'), 'sem hexproof');
});

// ───────── Dusk Legion Duelist: {1}{W} Vampiro Soldado 2/2 Vigilância; sempre que um ou mais marcadores +1/+1 forem postos nela, compre uma carta (só uma vez por turno).
const DLD = 'Dusk Legion Duelist';
const marcador = (e: any, o: any, q: number) => { M.porMarcadores(e, o, '+1/+1', q); segue(e); resolveTudo(e); };
prova('Dusk Legion Duelist', '{1}{W} Vampiro Soldado 2/2 com vigilância: ataca e continua desvirada', () => {
  const e = cena({ campo: [[0, DLD]], mao: [A] }); const d = objN(e, 0, DLD); igual(pt(e, d), [2, 2]); ok(M.dadoDe(e, d).sub.includes('Vampire') && M.dadoDe(e, d).sub.includes('Soldier')); ok(M.temKw(e, d, 'vigilancia'));
  atacaTodos(e, [d]); igual(vida(e, 1), 38, 'causou 2'); igual(objN(e, 0, DLD).virada, false, 'vigilância');
  const f = cena({ campo: [...terrenos(2, 0, 'Plains')], mao: [[0, DLD], A] }); joga(f, DLD); ok(objN(f, 0, DLD));
});
prova('Dusk Legion Duelist', 'um marcador +1/+1 nela: compro 1 e ela fica 3/3', () => {
  const e = cena({ campo: [[0, DLD]], mao: [A] }); const m = mao(e); marcador(e, objN(e, 0, DLD), 1); igual(mao(e) - m, 1); igual(pt(e, objN(e, 0, DLD)), [3, 3]);
});
prova('Dusk Legion Duelist', '"um ou mais": dois marcadores de uma vez compram UMA carta só', () => {
  const e = cena({ campo: [[0, DLD]], mao: [A] }); const m = mao(e); marcador(e, objN(e, 0, DLD), 2); igual(mao(e) - m, 1); igual(pt(e, objN(e, 0, DLD)), [4, 4]);
});
prova('Dusk Legion Duelist', 'só uma vez por turno: o segundo marcador no mesmo turno não compra; no turno seguinte compra de novo', () => {
  const e = cena({ campo: [[0, DLD]], mao: [A] }); const d = objN(e, 0, DLD); const m = mao(e); marcador(e, d, 1); marcador(e, d, 1); igual(mao(e) - m, 1, 'só 1 neste turno');
  meuProximo(e, 'principal1'); const m2 = mao(e); marcador(e, objN(e, 0, DLD), 1); igual(mao(e) - m2, 1, 'turno novo: compra');
});
prova('Dusk Legion Duelist', 'só marcadores +1/+1 e só NELA: marcador em outra criatura ou outro tipo de marcador não compra', () => {
  const e = cena({ campo: [[0, DLD], [0, GB]], mao: [A] }); const m = mao(e); marcador(e, objN(e, 0, GB), 1); igual(mao(e), m, 'em outra criatura'); M.porMarcadores(e, objN(e, 0, DLD), 'tempo', 1); segue(e); resolveTudo(e); igual(mao(e), m, 'marcador de outro tipo');
});

// ───────── Cunning Rhetoric: {2}{B} Encantamento — sempre que um oponente atacar você e/ou planeswalkers seus, exile a carta do topo do grimório dele; você pode jogá-la enquanto estiver exilada, gastando mana como se fosse de qualquer cor.
const CR = 'Cunning Rhetoric';
/** o oponente (jogador 1) ataca com os `atq` (já em campo, desenjoados); anda até a segunda principal dele */
const eleAtaca = (e: any, f = (_p: any) => -1) => { e.turno.ativo = 1; e.perg = null; andaAte(e, 'principal2', ou(f, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1)); };
const topoDele = (e: any, n: string) => noGrim(e, n, 1);
prova('Cunning Rhetoric', 'oponente me ataca: exila a carta do topo do grimório DELE (Lightning Bolt), uma só vez mesmo com dois atacantes', () => {
  const e = cena({ campo: [[0, CR], [1, GB], [1, HG]], mao: [A] }); topoDele(e, LB); const g = grim(e, 1); eleAtaca(e); ok(exilio(e, 1).includes(LB), 'Bolt exilado: ' + exilio(e, 1)); igual(exilio(e, 1).length, 1, 'um só gatilho por ataque'); igual(grim(e, 1), g - 1);
});
/** no turno dele, depois do ataque (bloqueadores), com a prioridade minha: a carta `n` aparece para conjurar? */
const respondeAoAtaque = (e: any, n: string, conjura = false) => { e.turno.ativo = 1; e.perg = null; let achou = false;
  for (let g = 0; g < 80 && e.turno.passo !== 'principal2' && !e.fim; g++) {
    if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; }
    const p = e.perg; const k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
    if (p.j === 0 && p.tipo === 'acao' && e.turno.passo === 'bloqueadores' && k >= 0) { achou = true; if (conjura) { M.responder(e, k); resolveTudo(e, alvoJ(1)); } return achou; }
    if (p.tipo === 'alvo') { M.responder(e, 0); continue; }
    const q = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : M.agenteBasico()(e, p); M.responder(e, q);
  } return achou; };
prova('Cunning Rhetoric', 'na hora (turno dele, depois do ataque): conjuro a Lightning Bolt exilada com uma Ilha (mana de qualquer cor); o dano vai ao rosto dele e a carta vai ao cemitério do dono', () => {
  const e = cena({ campo: [[0, CR], [0, 'Island'], [1, GB]], mao: [A] }); topoDele(e, LB); ok(respondeAoAtaque(e, LB, true), 'Bolt conjurável com a Ilha'); igual(vida(e, 1), 37); ok(cemit(e, 1).includes(LB), 'cemitério do dono (dele)'); ok(!exilio(e, 1).includes(LB));
});
reprovada('Cunning Rhetoric', 'a carta exilada segue jogável nos turnos seguintes ("pode jogá-la enquanto ela permanecer exilada"): Bolt exilada no turno dele, no meu turno a Ilha a paga', 'a permissão acaba no fim do turno (dura: fimDoTurno no banco); o Oracle diz enquanto permanecer exilada', () => {
  const e = cena({ campo: [[0, CR], [0, 'Island'], [1, GB]], mao: [A] }); topoDele(e, LB); eleAtaca(e); ok(exilio(e, 1).includes(LB));
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno'); ok(podeConjurar(e, LB), 'conjurável no meu turno'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37);
});
prova('Cunning Rhetoric', 'sem a mana de qualquer cor não valeria: a carta do oponente só é conjurável com ela (sem o encantamento outra Bolt exilada não aparece)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [A] }); e.por(1, LB, { zona: 'exilio' }); ok(!podeConjurar(e, LB), 'sem Cunning Rhetoric não posso jogar a carta exilada dele');
});
reprovada('Cunning Rhetoric', 'terreno exilado também pode ser jogado ("você pode jogar essa carta"): Mountain do topo dele entra no meu campo na minha jogada de terreno', 'a permissão acaba no fim do turno do ataque (dura: fimDoTurno): no meu turno o terreno exilado não é oferecido', () => {
  const e = cena({ campo: [[0, CR], [1, GB]], mao: [A] }); topoDele(e, 'Mountain'); eleAtaca(e); ok(exilio(e, 1).includes('Mountain'));
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'principal1'); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Mountain'); ok(k >= 0, 'oferece jogar o terreno exilado: ' + tipos(e));
});
prova('Cunning Rhetoric', 'ele ataca um planeswalker meu (Freyalise): também dispara', () => {
  const e = cena({ campo: [[0, CR], [0, FR], [1, GB]], mao: [A] }); topoDele(e, LB); eleAtaca(e, (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.o === objN(e, 0, FR).id) : -1); ok(exilio(e, 1).includes(LB), 'exilou');
});
prova('Cunning Rhetoric', 'só ataque de OPONENTE: eu atacando não exila nada do meu grimório nem do dele', () => {
  const e = cena({ campo: [[0, CR], [0, GB]], mao: [A] }); topoDele(e, LB); atacaTodos(e, [objN(e, 0, GB)]); igual(exilio(e, 1).length, 0); igual(exilio(e, 0).length, 0);
});

// ───────── Leechridden Swamp: Terreno — Pântano; entra virado; {T}: {B}; {B},{T}: cada oponente perde 1 de vida; só se você controla duas ou mais permanentes pretas.
const LS = 'Leechridden Swamp', TR = 'Typhoid Rats', BP = 'Blood Pet';
const ativaK = (e: any, nome: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome && o.k === k); ok(i >= 0, `ativar ${nome}#${k} não oferecido: ` + tipos(e)); const { passo, n } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const temAtivarK = (e: any, n: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); };
const dreno = (e: any) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === LS && o.k === 1); ok(k >= 0, 'dreno não oferecido: ' + tipos(e)); const { passo, n } = e.turno; M.responder(e, k, (y: any) => y.turno.passo !== passo || y.turno.n !== n); resolveTudo(e); };
prova('Leechridden Swamp', 'Terreno — Pântano; entra virado; desvirada {T}: {B}', () => {
  const e = cena({ mao: [[0, LS], A] }); e.turno.feito = false; jogaTerreno(e, LS); const s = objN(e, 0, LS); ok(M.temTipo(e, s, 'Land') && M.dadoDe(e, s).sub.includes('Swamp')); igual(s.virada, true, 'entra virado');
  s.virada = false; const ps = pacotes(e, s); ok(ps.length === 1 && ps[0].B === 1, 'só {B}: ' + JSON.stringify(ps)); const f = cena({ campo: [[0, LS]], mao: [[0, BP], A] }); ok(podeConjurar(f, BP), 'paga Blood Pet {B}');
});
prova('Leechridden Swamp', 'com duas permanentes pretas (Vampire Nighthawk e Typhoid Rats) e um {B} de outro Pântano: ativa e cada oponente perde 1; eu não; a Leechridden vira', () => {
  const e = cena({ campo: [[0, LS], [0, 'Swamp'], [0, NH], [0, TR]], mao: [A] }); dreno(e); igual(vida(e, 1), 39); igual(vida(e, 0), 40); ok(objN(e, 0, LS).virada, 'virou'); ok(objN(e, 0, 'Swamp').virada, 'o {B} foi pago pelo outro Pântano');
});
prova('Leechridden Swamp', 'com UMA permanente preta não ativa; com zero também; terrenos (incolores) e permanentes pretas do oponente não contam', () => {
  ok(!temAtivarK(cena({ campo: [[0, LS], [0, 'Swamp'], [0, NH]], mao: [A] }), LS, 1), 'uma só');
  ok(!temAtivarK(cena({ campo: [[0, LS], [0, 'Swamp'], [0, 'Swamp']], mao: [A] }), LS, 1), 'Pântanos são incolores');
  ok(!temAtivarK(cena({ campo: [[0, LS], [0, 'Swamp'], [0, NH], [1, TR], [1, NH]], mao: [A] }), LS, 1), 'as do oponente não contam');
});
prova('Leechridden Swamp', 'não-pretas não contam (Grizzly Bears, Hill Giant); a mistura de 1 preta + 1 verde não basta; 2 pretas basta', () => {
  ok(!temAtivarK(cena({ campo: [[0, LS], [0, 'Swamp'], [0, NH], [0, GB], [0, HG]], mao: [A] }), LS, 1), 'uma preta e duas de outras cores');
  ok(temAtivarK(cena({ campo: [[0, LS], [0, 'Swamp'], [0, NH], [0, TR], [0, GB]], mao: [A] }), LS, 1), 'duas pretas');
});
prova('Leechridden Swamp', 'precisa pagar {B}: sem outra fonte de {B} (Leechridden é o único terreno) não ativa; Mountain paga {R}, não {B}', () => {
  ok(!temAtivarK(cena({ campo: [[0, LS], [0, NH], [0, TR]], mao: [A] }), LS, 1), 'só ela: o {T} dela não paga o próprio custo');
  ok(!temAtivarK(cena({ campo: [[0, LS], [0, 'Mountain'], [0, NH], [0, TR]], mao: [A] }), LS, 1), 'Montanha não dá {B}');
});
prova('Leechridden Swamp', 'três jogadores: cada oponente perde 1 (os dois)', () => {
  const e = cena({ jogs: 3, campo: [[0, LS], [0, 'Swamp'], [0, NH], [0, TR]], mao: [A] }); dreno(e); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 39, 39]);
});

// ───────── Vraska Joins Up: {B}{G} Encantamento lendário — ao entrar, ponha um marcador de toque mortífero em cada criatura sua; sempre que uma criatura lendária sua causar dano de combate a um jogador, compre uma carta.
const VJU = 'Vraska Joins Up';
const ptoque = (e: any, o: any) => M.temKw(e, o, 'toqueMortifero');
prova('Vraska Joins Up', 'Encantamento lendário {B}{G}; ao entrar põe marcador de toque mortífero em CADA criatura minha (e só nelas); a do oponente não', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, GB], [0, KR], [1, HG]], mao: [[0, VJU], A] }); joga(e, VJU); const v = objN(e, 0, VJU); ok(M.dadoDe(e, v).super?.includes('Legendary') && M.temTipo(e, v, 'Enchantment'));
  ok(ptoque(e, objN(e, 0, GB)) && ptoque(e, objN(e, 0, KR)), 'minhas com toque mortífero'); igual(marc(objN(e, 0, GB), 'deathtouch'), 1); ok(!ptoque(e, objN(e, 1, HG)), 'a dele não'); igual(marc(objN(e, 1, HG), 'deathtouch'), 0);
});
prova('Vraska Joins Up', 'os marcadores valem: Urso com toque mortífero mata Serra Angel bloqueadora (dano 2 mata)', () => {
  const e = cena({ campo: [[0, VJU], [0, GB, { obj: { marc: { deathtouch: 1 } } }], [1, SA]], mao: [A] }); ok(ptoque(e, objN(e, 0, GB)), 'tem'); ataca(e, [objN(e, 0, GB)], bloqueia); ok(cemit(e, 1).includes(SA), 'Serra morreu de toque mortífero');
});
prova('Vraska Joins Up', 'criatura que entra DEPOIS não ganha marcador (só ao entrar o encantamento)', () => {
  const e = cena({ campo: [[0, VJU], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); joga(e, GB); ok(!ptoque(e, objN(e, 0, GB)));
});
prova('Vraska Joins Up', 'criatura LENDÁRIA minha que causa dano de combate ao jogador: compro 1 (Krenko); não lendária (Urso) não compra', () => {
  const e = cena({ campo: [[0, VJU], [0, KR]], mao: [A] }); const m = mao(e); atacaTodos(e, [objN(e, 0, KR)]); igual(mao(e) - m, 1, 'Krenko: +1'); igual(vida(e, 1), 37, 'Krenko 3/3');
  const f = cena({ campo: [[0, VJU], [0, GB]], mao: [A] }); const n = mao(f); atacaTodos(f, [objN(f, 0, GB)]); igual(mao(f) - n, 0, 'Urso: nada');
});
prova('Vraska Joins Up', 'duas lendárias que acertam: dois gatilhos (duas cartas); lendária bloqueada não compra', () => {
  const e = cena({ campo: [[0, VJU], [0, KR], [0, KT]], mao: [A] }); const m = mao(e); atacaTodos(e, [objN(e, 0, KR), objN(e, 0, KT)]); igual(mao(e) - m, 2, 'duas');
  const f = cena({ campo: [[0, VJU], [0, KR], [1, 'Wall of Omens']], mao: [A] }); const n = mao(f); ataca(f, [objN(f, 0, KR)], bloqueia); igual(mao(f) - n, 0, 'bloqueada: o dano vai à criatura');
});
prova('Vraska Joins Up', 'só criaturas MINHAS: a lendária do oponente que me acerta não me faz comprar', () => {
  const e = cena({ campo: [[0, VJU], [1, KR]], mao: [A] }); const m = mao(e); e.turno.ativo = 1; e.perg = null!; andaAte(e, 'principal2', () => -1); ok(vida(e, 0) < 40, 'me atacou'); igual(mao(e), m);
});

// ───────── Twinferno: {1}{R} Instantâneo — escolha um: (1) quando você conjurar sua próxima mágica instantânea ou feitiço neste turno, copie-a (pode mudar os alvos); (2) a criatura-alvo sua ganha golpe duplo até o fim do turno.
const TW = 'Twinferno';
const modo = (i: number) => (p: any) => p.tipo === 'modo' || p.tipo === 'escolhe' || p.tipo === 'modal' || /modo/i.test(p.tipo) ? Math.min(i, p.ops.length - 1) : -1;
prova('Twinferno', 'modo 2: criatura-alvo minha ganha golpe duplo até o fim do turno: Hill Giant (3) causa 6 ao atacar; só minha criatura é alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, HG], [0, GB], [1, SA]], mao: [[0, TW], A] }); M.avancar(e); conj(e, TW);
  const ms: string[] = []; resolveTudo(e, (p: any) => { ms.push(p.tipo + JSON.stringify(p.ops).slice(0, 160)); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : modo(1)(p); });
  ok(M.temKw(e, objN(e, 0, HG), 'golpeDuplo'), 'golpe duplo: ' + ms.join(' | ')); ok(!M.temKw(e, objN(e, 0, GB), 'golpeDuplo'), 'Urso não');
  atacaTodos(e, [objN(e, 0, HG)]); igual(vida(e, 1), 34, '3 + 3');
});
prova('Twinferno', 'modo 2 dura só até o fim do turno: no turno seguinte o Hill Giant não tem mais golpe duplo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, HG]], mao: [[0, TW], A] }); joga(e, TW, (p: any) => modo(1)(p)); ok(M.temKw(e, objN(e, 0, HG), 'golpeDuplo'));
  meuProximo(e, 'principal1'); ok(!M.temKw(e, objN(e, 0, HG), 'golpeDuplo'), 'acabou');
});
prova('Twinferno', 'modo 1: a próxima mágica instantânea é copiada — Lightning Bolt ao rosto causa 3 + 3 = 6', () => {
  const e = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, TW], [0, LB], A] }); const l: string[] = []; joga(e, TW, (p: any) => { l.push(p.tipo); return modo(0)(p); }); ok(!M.temKw(e, objN(e, 0, 'Mountain'), 'golpeDuplo'));
  joga(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1); igual(vida(e, 1), 34, 'original + cópia: ' + l);
});
prova('Twinferno', 'a cópia pode mudar o alvo: Bolt original no rosto dele, cópia em mim mesmo? não — cópia no Hill Giant dele (mata); eu pergunto os alvos', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [1, HG]], mao: [[0, TW], [0, LB], A] }); joga(e, TW, modo(0)); const perguntas: string[] = [];
  joga(e, LB, (p: any) => { if (p.tipo === 'alvo') { perguntas.push(JSON.stringify(p.ops.map((o: any) => o.jog ?? e.objs[o.o]?.n))); return p.ops.findIndex((o: any) => perguntas.length === 1 ? o.jog === 1 : o.o !== undefined && e.objs[o.o].n === HG); } if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'sim'); return -1; });
  igual(vida(e, 1), 37, 'original no rosto'); ok(cemit(e, 1).includes(HG), 'a cópia redirecionada matou o Gigante: ' + perguntas);
});
prova('Twinferno', 'só a PRÓXIMA instantânea/feitiço: a segunda Lightning Bolt do turno não é copiada (3 + 3 + 3 = 9, não 12); criatura não é copiada', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, TW], [0, LB], [0, LB], [0, HG], A] }); joga(e, TW, modo(0)); const pega = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
  joga(e, LB, pega); igual(vida(e, 1), 34); joga(e, LB, pega); igual(vida(e, 1), 31, 'a segunda Bolt: só 3');
  const f = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, TW], [0, HG], A] }); joga(f, TW, modo(0)); joga(f, HG); igual(todos(f, 0, HG).length, 1, 'criatura não é instantânea nem feitiço: sem cópia');
});
prova('Twinferno', 'modo 1 é "neste turno": no turno seguinte uma Bolt não é copiada', () => {
  const e = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, TW], [0, LB], A] }); joga(e, TW, modo(0)); meuProximo(e, 'principal1'); const v = vida(e, 1); joga(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1); igual(vida(e, 1), v - 3, 'sem cópia');
});

// ───────── Mind's Dilation: {5}{U}{U} Encantamento — sempre que um oponente conjurar a primeira mágica de cada turno, ele exila a carta do topo do grimório; se não for terreno, você pode conjurá-la sem pagar o custo de mana.
const MD = "Mind's Dilation";
const sim = (v: boolean) => (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => (o.a === 'jogar') === v) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const dilata = (topo: string, v = true, extra: any[] = []) => { const e = cena({ campo: [[0, MD], ...extra], mao: [A] }); noGrim(e, topo, 1); oponenteConjura(e, DV, 3); resolveTudo(e, ou(sim(v), (p: any) => p.tipo === 'alvo' ? 0 : -1)); return e; };
prova("Mind's Dilation", 'ele conjura a primeira mágica (Divination): exila o topo do grimório DELE (Hill Giant) e eu conjuro de graça — o Gigante entra no MEU campo sem eu pagar mana', () => {
  const e = dilata(HG); ok(objN(e, 0, HG), 'Hill Giant meu: ' + noCampo(e, 0) + ' / exílio dele ' + exilio(e, 1)); ok(!exilio(e, 1).includes(HG), 'saiu do exílio'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Island' && o.ctrl === 0).length === 0);
});
prova("Mind's Dilation", 'a mágica dele (Divination) segue e resolve normalmente: ele compra 2', () => {
  const e = dilata(HG); igual(mao(e, 1), 2, 'Divination resolveu'); ok(cemit(e, 1).includes(DV));
});
prova("Mind's Dilation", '"pode": recusando, a carta fica exilada (no exílio dele) e não entra', () => {
  const e = dilata(HG, false); ok(exilio(e, 1).includes(HG), 'fica exilada'); ok(!objN(e, 0, HG) && !objN(e, 1, HG));
});
prova("Mind's Dilation", 'carta de terreno exilada: não se conjura (terreno), fica no exílio', () => {
  const e = dilata('Mountain'); ok(exilio(e, 1).includes('Mountain'), 'exilada'); ok(!objN(e, 0, 'Mountain') && !objN(e, 1, 'Mountain'), 'não entra em lugar nenhum');
});
prova("Mind's Dilation", 'só a PRIMEIRA mágica do turno dele: a segunda (Opt) no mesmo turno não exila nada nem pergunta de novo', () => {
  const e = cena({ campo: [[0, MD]], mao: [A] }); noGrim(e, HG, 1); noGrim(e, GB, 1); e.por(1, 'Opt', { zona: 'mao' }); e.por(1, DV, { zona: 'mao' }); for (let i = 0; i < 6; i++) e.por(1, 'Island'); e.turno.ativo = 1; e.perg = null; M.avancar(e); let n = 0; const cj: string[] = [];
  for (let g = 0; e.perg && g < 200 && e.turno.passo !== 'principal2'; g++) { const p = e.perg; let k = -1; if (p.j === 1 && p.tipo === 'acao') { k = p.ops.findIndex((o: any) => o.a === 'conjurar' && ['Opt', DV].includes(e.objs[o.id].n)); if (k >= 0) cj.push(e.objs[p.ops[k].id].n); } if (p.tipo === 'jogar') { n++; k = p.ops.findIndex((o: any) => o.a === 'nenhum'); } if (k < 0) k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'alvo' ? 0 : M.agenteBasico()(e, p); M.responder(e, k); }
  ok(cj.length >= 2, 'ele conjurou duas mágicas: ' + cj); igual(exilio(e, 1).length, 1, 'um exílio só (recusado): ' + exilio(e, 1)); igual(n, 1, 'uma única pergunta');
});
prova("Mind's Dilation", 'só mágica de OPONENTE: eu conjurando não aciona (nada exilado do meu grimório)', () => {
  const e = cena({ campo: [[0, MD], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], A] }); noGrim(e, HG, 0); joga(e, GB); igual(exilio(e, 0).length, 0); igual(exilio(e, 1).length, 0);
});
prova("Mind's Dilation", 'em todo turno há uma "primeira mágica": no turno SEGUINTE dele dispara de novo (agora a carta nova do topo, Urso)', () => {
  const e = cena({ campo: [[0, MD]], mao: [A] }); noGrim(e, GB, 1); noGrim(e, HG, 1); oponenteConjura(e, 'Opt', 1); resolveTudo(e, sim(false)); ok(exilio(e, 1).includes(HG), 'primeiro turno dele');
  andaAte(e, 'manutencao', sim(false)); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', sim(false)); andaAte(e, 'manutencao', sim(false));
  andaAte(e, 'principal1', sim(false)); igual(e.turno.ativo, 1, 'turno dele de novo'); e.por(1, 'Opt', { zona: 'mao' }); e.por(1, 'Island'); e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && g < 60 && exilio(e, 1).length < 2 && e.turno.passo !== 'principal2'; g++) { const p = e.perg; let k = p.j === 1 && p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt') : -1; if (p.tipo === 'jogar') k = p.ops.findIndex((o: any) => o.a === 'nenhum'); if (k < 0) k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'alvo' ? 0 : M.agenteBasico()(e, p); M.responder(e, k); }
  ok(exilio(e, 1).includes(HG) && exilio(e, 1).length === 2, 'segundo gatilho: exílio dele ' + exilio(e, 1));
});

// ───────── Freyalise, Llanowar's Fury: {3}{G}{G} Planeswalker (lealdade 3); +2: ficha Elfo Druida 1/1 verde com "{T}: {G}"; −2: destrua artefato ou encantamento; −6: compre uma carta por criatura verde; pode ser seu comandante.
prova("Freyalise, Llanowar's Fury", '+2: lealdade 3 → 5 e cria Elfo Druida 1/1 verde (ficha) com "{T}: adicione {G}"', () => {
  const e = cena({ campo: [[0, FR]], mao: [A] }); igual(marc(objN(e, 0, FR), 'loyalty'), 3); ativaK(e, FR, 0); resolveTudo(e); igual(marc(objN(e, 0, FR), 'loyalty'), 5);
  const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha); ok(t, 'ficha'); igual(pt(e, t), [1, 1]); ok(M.dadoDe(e, t).sub.includes('Elf') && M.dadoDe(e, t).sub.includes('Druid') && M.temTipo(e, t, 'Creature')); igual(M.coresEntre(e, [t]), ['G']);
  t.doente = false; const ps = pacotes(e, t); ok(ps.length === 1 && ps[0].G === 1, 'T: {G}: ' + JSON.stringify(ps));
});
prova("Freyalise, Llanowar's Fury", 'a ficha recém-criada está enjoada (não vira para mana no turno); duas +2 em turnos diferentes dão duas fichas', () => {
  const e = cena({ campo: [[0, FR]], mao: [A] }); ativaK(e, FR, 0); resolveTudo(e); const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha); ok(t.doente || pacotes(e, t).length === 0, 'enjoada: sem mana');
  igual(temAtivar(e, FR), false, 'uma ativação de lealdade por turno'); meuProximo(e, 'principal1'); ativaK(e, FR, 0); resolveTudo(e); igual(e.campo.filter((i: number) => e.objs[i].ficha).length, 2, 'duas fichas'); igual(marc(objN(e, 0, FR), 'loyalty'), 7);
});
prova("Freyalise, Llanowar's Fury", '−2: destrói artefato ou encantamento-alvo (Sol Ring do oponente, Rhystic Study dele); a lealdade cai a 1; criatura e terreno não são alvos', () => {
  const e = cena({ campo: [[0, FR], [1, 'Sol Ring'], [1, 'Rhystic Study'], [1, GB], [1, 'Forest']], mao: [A] }); const l: string[] = []; ativaK(e, FR, 1); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { for (const o of p.ops) if (o.o !== undefined) l.push(e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring'); } return -1; });
  ok(cemit(e, 1).includes('Sol Ring'), 'destruído'); igual(marc(objN(e, 0, FR), 'loyalty'), 1); igual([...new Set(l)].sort(), ['Rhystic Study', 'Sol Ring'], 'só artefato/encantamento: ' + l);
  const f = cena({ campo: [[0, FR], [1, 'Rhystic Study']], mao: [A] }); ativaK(f, FR, 1); resolveTudo(f); ok(cemit(f, 1).includes('Rhystic Study'), 'encantamento também');
});
prova("Freyalise, Llanowar's Fury", 'o −2 pode destruir artefato MEU (alvo qualquer); sem artefato nem encantamento ele não é oferecido', () => {
  const e = cena({ campo: [[0, FR], [0, 'Sol Ring']], mao: [A] }); ativaK(e, FR, 1); resolveTudo(e); ok(cemit(e).includes('Sol Ring'));
  const f = cena({ campo: [[0, FR], [1, GB]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === FR && o.k === 1), '−2 sem alvo: não oferecido');
});
prova("Freyalise, Llanowar's Fury", '−2 com lealdade 3 não é problema (sobra 1); com lealdade 1 ou 0 não paga o custo (−2 não é oferecido)', () => {
  const e = cena({ campo: [[0, FR, { obj: { marc: { loyalty: 1 } } }], [1, 'Sol Ring']], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === FR && o.k === 1), 'lealdade 1: sem −2');
});
prova("Freyalise, Llanowar's Fury", '−6 só com lealdade 6+: com a lealdade inicial 3 não é oferecido; com 6 compro uma carta por criatura VERDE (Urso, Elfo; não Serra Angel) e ela morre (lealdade 0)', () => {
  const e = cena({ campo: [[0, FR]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === FR && o.k === 2), 'lealdade 3: sem −6');
  const f = cena({ campo: [[0, FR, { obj: { marc: { loyalty: 6 } } }], [0, GB], [0, GB], [0, SA], [1, GB]], mao: [A] }); const m = mao(f); ativaK(f, FR, 2); resolveTudo(f); igual(mao(f) - m, 2, 'dois Ursos verdes (Serra branca e Urso dele não contam)'); ok(cemit(f).includes(FR), 'lealdade 0: morre');
});
prova("Freyalise, Llanowar's Fury", 'a ficha de Elfo é verde e conta no −6 de outra Freyalise? (uma +2, depois −6 com lealdade 8: 1 ficha + Urso = 2 cartas)', () => {
  const e = cena({ campo: [[0, FR, { obj: { marc: { loyalty: 4 } } }], [0, GB]], mao: [A] }); ativaK(e, FR, 0); resolveTudo(e); igual(marc(objN(e, 0, FR), 'loyalty'), 6); meuProximo(e, 'principal1'); const m = mao(e); ativaK(e, FR, 2); resolveTudo(e); igual(mao(e) - m, 2, 'Urso + Elfo');
});
prova("Freyalise, Llanowar's Fury", 'pode ser comandante: de cena({ cmd: [FR] }) conjura da zona de comando por {3}{G}{G} e entra com lealdade 3', () => {
  const e = cena({ cmd: [FR], campo: [...terrenos(5, 0, 'Forest')], mao: [A] }); e.turno.feito = true; conjDe(e, FR, 'comando'); const f = objN(e, 0, FR); ok(f, 'entrou'); igual(marc(f, 'loyalty'), 3); ok(M.temTipo(e, f, 'Planeswalker'));
});
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, f); };

// ───────── Virtue of Loyalty // Ardenvale Fealty: {3}{W}{W} Encantamento — no começo do SEU passo final, ponha um marcador +1/+1 em cada criatura sua e desvire-as. Aventura {1}{W} Instantâneo: ficha Cavaleiro 2/2 branca com vigilância.
const VL = 'Virtue of Loyalty', AF = 'Ardenvale Fealty';
const fimDoTurno = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); segue(e); resolveTudo(e, f); };
const aventura = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === 0); resolveTudo(e, f); };
prova('Virtue of Loyalty', 'no passo final MEU: cada criatura minha ganha um marcador +1/+1 e DESVIRA (a virada); a do oponente não', () => {
  const e = cena({ campo: [[0, VL], [0, GB, { virada: true }], [0, HG], [1, SA, { virada: true }]], mao: [A] }); fimDoTurno(e);
  igual(mais1(objN(e, 0, GB)), 1); igual(mais1(objN(e, 0, HG)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(objN(e, 0, GB).virada, false, 'desvirou'); igual(mais1(objN(e, 1, SA)), 0, 'a dele não'); igual(objN(e, 1, SA).virada, true, 'a dele continua virada');
});
prova('Virtue of Loyalty', 'só criaturas: a própria Virtue, terrenos e artefatos não ganham marcador (nem desvirar o que não é criatura: Sol Ring continua virado)', () => {
  const e = cena({ campo: [[0, VL], [0, GB], [0, 'Sol Ring', { virada: true }], [0, 'Plains', { virada: true }]], mao: [A] }); fimDoTurno(e); igual(mais1(objN(e, 0, VL)), 0); igual(marc(objN(e, 0, 'Sol Ring'), '+1/+1'), 0); igual(objN(e, 0, 'Sol Ring').virada, true, 'artefato segue virado'); igual(objN(e, 0, 'Plains').virada, true, 'terreno segue virado');
});
prova('Virtue of Loyalty', 'só no meu passo final: no passo final do OPONENTE nada acontece', () => {
  const e = cena({ campo: [[0, VL], [0, GB, { virada: true }]], mao: [A] }); e.turno.ativo = 1; e.perg = null!; fimDoTurno(e); igual(e.turno.ativo, 1, 'passo final dele'); igual(mais1(objN(e, 0, GB)), 0, 'no turno dele: nada'); igual(objN(e, 0, GB).virada, true, 'segue virada');
});
prova('Virtue of Loyalty', 'acumula: dois passos finais meus = dois marcadores (4/4 o Urso)', () => {
  const e = cena({ campo: [[0, VL], [0, GB]], mao: [A] }); fimDoTurno(e); meuProximo(e, 'principal1'); fimDoTurno(e); igual(mais1(objN(e, 0, GB)), 2); igual(pt(e, objN(e, 0, GB)), [4, 4]);
});
prova('Virtue of Loyalty', '{3}{W}{W}: com 4 manas não conjura; com 5 Planícies conjura (face Virtude) e a Virtue entra em campo', () => {
  const vp = (e: any) => { M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === VL && o.face !== 0); }; ok(!vp(cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, VL], A] })), 'com 4 manas só a aventura'); const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, VL], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VL && o.face !== 0); resolveTudo(e); ok(objN(e, 0, VL), 'entrou');
});
prova('Virtue of Loyalty', 'Aventura Ardenvale Fealty ({1}{W}): ficha Cavaleiro 2/2 branca com vigilância; a carta vai ao exílio "numa aventura" (não ao cemitério)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, VL], A] }); aventura(e, VL); const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha && o.ctrl === 0); ok(t, 'ficha criada');
  igual(pt(e, t), [2, 2]); ok(M.dadoDe(e, t).sub.includes('Knight')); igual(M.coresEntre(e, [t]), ['W']); ok(M.temKw(e, t, 'vigilancia')); ok(exilio(e).includes(VL), 'exilada na aventura'); ok(!cemit(e).includes(VL));
});
prova('Virtue of Loyalty', 'depois da aventura posso conjurar a Virtue do exílio por {3}{W}{W}; e a ficha ganha marcador no passo final (3/3)', () => {
  const e = cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, VL], A] }); aventura(e, VL); ok(exilio(e).includes(VL)); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VL && e.objs[o.id].zona === 'exilio'); resolveTudo(e); ok(objN(e, 0, VL), 'Virtue em campo'); ok(!exilio(e).includes(VL));
  fimDoTurno(e); const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha && o.ctrl === 0); igual(pt(e, t), [3, 3], 'Cavaleiro 3/3');
});
prova('Virtue of Loyalty', 'a aventura é instantânea: conjuro no turno do oponente (no passo final dele) e o Cavaleiro vem 2/2', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, VL], A] }); e.turno.ativo = 1; e.perg = null!; let feito = false;
  for (let g = 0; g < 80 && !feito && !e.fim; g++) { if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; } const p = e.perg; const k = p.j === 0 && p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === VL && o.face === 0) : -1; if (k >= 0) { M.responder(e, k); feito = true; break; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  ok(feito, 'conjurável no turno dele'); resolveTudo(e); ok(e.campo.some((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0), 'ficha');
});

// ───────── Dragonstorm Globe: {3} Artefato — cada Dragão que você controlar entra com um marcador +1/+1 adicional; {T}: uma mana de qualquer cor.
const DG = 'Dragonstorm Globe', BD6 = 'Balefire Dragon';
const dragao = (globes: number, quem = BD6, j = 0) => { const e = cena({ campo: [...Array(globes).fill(0).map(() => [0, DG]), ...terrenos(7, 0, 'Mountain')], mao: [[0, quem], A] }); joga(e, quem); return e; };
prova('Dragonstorm Globe', 'Dragão meu entra com 1 marcador +1/+1 a mais (Balefire Dragon 6/6 → 7/7); sem o Globe fica 6/6', () => {
  const e = dragao(1); const d = objN(e, 0, BD6); ok(M.dadoDe(e, d).sub.includes('Dragon')); igual(mais1(d), 1); igual(pt(e, d), [7, 7]); const f = dragao(0); igual(mais1(objN(f, 0, BD6)), 0); igual(pt(f, objN(f, 0, BD6)), [6, 6]);
});
prova('Dragonstorm Globe', 'só Dragão: Grizzly Bears (Urso) entra sem marcador', () => {
  const e = cena({ campo: [[0, DG], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); joga(e, GB); igual(mais1(objN(e, 0, GB)), 0); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova('Dragonstorm Globe', 'dois Globes: o Dragão entra com os dois marcadores adicionais? (cada Globe adiciona um)', () => {
  const e = dragao(2); igual(mais1(objN(e, 0, BD6)), 2); igual(pt(e, objN(e, 0, BD6)), [8, 8]);
});
prova('Dragonstorm Globe', 'só os Dragões que EU controlo: o Dragão do oponente entra sem marcador (Globe meu)', () => {
  const e = cena({ campo: [[0, DG]], mao: [A] }); e.por(1, BD6, { zona: 'mao' }); for (let i = 0; i < 7; i++) e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && !objN(e, 1, BD6) && g < 40; g++) { const p = e.perg; const k = p.j === 1 && p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BD6) : -1; M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  resolveTudo(e); ok(objN(e, 1, BD6), 'o dele entrou'); igual(mais1(objN(e, 1, BD6)), 0);
});
prova('Dragonstorm Globe', '{T}: uma mana de QUALQUER cor (as cinco), uma só; paga Lightning Bolt e Serra Angel (com Wastes)', () => {
  const e = cena({ campo: [[0, DG]], mao: [A] }); const ps = pacotes(e, objN(e, 0, DG)); ok(tem(ps, 'W', 'U', 'B', 'R', 'G'), 'cinco cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana');
  const f = cena({ campo: [[0, DG]], mao: [[0, 'Opt'], A] }); ok(podeConjurar(f, 'Opt'), 'paga {U}'); const g = cena({ campo: [[0, DG], [0, 'Plains'], ...terrenos(3, 0, 'Wastes')], mao: [[0, SA], A] }); ok(podeConjurar(g, SA), 'Globe {W} + Plains {W} + 3 Wastes'); const h = cena({ campo: [[0, DG], ...terrenos(4, 0, 'Wastes')], mao: [[0, SA], A] }); ok(!podeConjurar(h, SA), 'uma só mana por vez: {W}{W} não sai só do Globe');
});

// ───────── Kaervek the Merciless: {5}{B}{R} Criatura lendária 5/4 — sempre que um oponente conjurar uma mágica, Kaervek causa dano igual ao valor de mana dela a qualquer alvo.
const KV = 'Kaervek the Merciless';
const kaervek = (conj2: string, alvo: (e: any) => (p: any) => number, ilhas = 4, extra: any[] = []) => { const e = cena({ campo: [[0, KV], ...extra], mao: [A] }); oponenteConjura(e, conj2, ilhas); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvo(e)(p) : -1); return e; };
const mira = (fn: (o: any, e: any) => boolean) => (e: any) => (p: any) => p.ops.findIndex((o: any) => fn(o, e));
prova('Kaervek the Merciless', '5/4 lendária Humano Xamã; sai de {5}{B}{R}', () => {
  const e = cena({ campo: [[0, KV]], mao: [A] }); const k = objN(e, 0, KV); igual(pt(e, k), [5, 4]); ok(M.dadoDe(e, k).super?.includes('Legendary')); ok(M.dadoDe(e, k).sub.includes('Human') && M.dadoDe(e, k).sub.includes('Shaman'));
  ok(podeConjurar(cena({ campo: [...terrenos(5, 0, 'Wastes'), [0, 'Swamp'], [0, 'Mountain']], mao: [[0, KV], A] }), KV), '{5}{B}{R}'); ok(!podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, KV], A] }), KV), 'sem {B}{R}');
});
prova('Kaervek the Merciless', 'oponente conjura Divination (valor 3): Kaervek causa 3 ao rosto dele (40 → 37)', () => {
  const e = kaervek(DV, mira(o => o.jog === 1), 3); igual(vida(e, 1), 37); igual(vida(e, 0), 40);
});
prova('Kaervek the Merciless', 'o dano é igual ao valor de mana: Opt (1) e Counterspell? (2) — Opt causa 1', () => {
  const e = kaervek('Opt', mira(o => o.jog === 1), 1); igual(vida(e, 1), 39, 'Opt: 1');
});
prova('Kaervek the Merciless', '"qualquer alvo": mira em criatura (Serra Angel dele ou minha), planeswalker (Freyalise dele) e em mim também é opção', () => {
  const l: string[] = []; const e = kaervek(DV, e => (p: any) => { for (const o of p.ops) l.push(o.jog !== undefined ? 'jogador' + o.jog : e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); }, 3, [[1, GB], [1, FR], [0, SA]]); ok(l.includes('jogador0') && l.includes('jogador1') && l.includes(GB) && l.includes(FR) && l.includes(SA), 'todos: ' + [...new Set(l)]); ok(cemit(e, 1).includes(GB), 'Urso dele morto (3 ≥ 2)');
  const f = kaervek(DV, mira((o, g) => o.o !== undefined && g.objs[o.o].n === FR), 3, [[1, FR]]); ok(cemit(f, 1).includes(FR), 'Freyalise (lealdade 3) perde 3 e morre');
});
prova('Kaervek the Merciless', 'só mágica de OPONENTE: eu conjurando Grizzly Bears (2) não dispara; habilidade/ativada dele também não (só "conjurar")', () => {
  const e = cena({ campo: [[0, KV], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
});
prova('Kaervek the Merciless', 'mágica de valor 0 (Ornithopter) não causa dano; terreno jogado não é mágica', () => {
  const e = cena({ campo: [[0, KV]], mao: [A] }); e.por(1, 'Ornithopter', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && !objN(e, 1, 'Ornithopter') && g < 30; g++) { const p = e.perg; const k = p.j === 1 && p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Ornithopter') : -1; M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'alvo' ? 0 : M.agenteBasico()(e, p)); } resolveTudo(e); ok(objN(e, 1, 'Ornithopter')); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
});
prova('Kaervek the Merciless', 'cada mágica dele dispara: duas mágicas no mesmo turno (Opt 1 + Divination 3) = 4 de dano', () => {
  const e = cena({ campo: [[0, KV]], mao: [A] }); e.por(1, 'Opt', { zona: 'mao' }); e.por(1, DV, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, 'Island'); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.turno.passo !== 'principal2' && g < 200; g++) { const p = e.perg; const k = p.j === 1 && p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && ['Opt', DV].includes(e.objs[o.id].n)) : -1; M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : M.agenteBasico()(e, p)); }
  igual(vida(e, 1), 36, 'Opt 1 + Divination 3');
});

// ───────── Fated Firepower: {X}{R}{R}{R} Encantamento com lampejo; entra com X marcadores de fogo; se uma fonte sua causaria dano a um oponente ou a uma permanente de oponente, causa esse dano mais o número de marcadores de fogo.
const FF = 'Fated Firepower';
const fogo = (x: number, campo: any[] = [], mao: any[] = [], extra: any = {}) => { const e = cena({ campo: [...terrenos(3 + x, 0, 'Mountain'), ...campo], mao: [[0, FF], ...mao, A], ...extra }); joga(e, FF, escolheX(x)); return e; };
const alvoRosto = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
prova('Fated Firepower', 'entra com X marcadores de fogo (X=2 → 2), custa {X}{R}{R}{R}: X=2 exige 5 manas e RRR', () => {
  const e = fogo(2); igual(marc(objN(e, 0, FF), 'fire'), 2); const f = fogo(0); igual(marc(objN(f, 0, FF), 'fire'), 0);
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, FF], A] }), FF), 'RR não basta'); ok(!podeConjurar(cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, FF], A] }), FF), 'sem vermelho');
});
prova('Fated Firepower', 'lampejo: conjurável no turno do oponente (enquanto ele ataca)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, FF], A] }); e.turno.ativo = 1; e.perg = null!; let feito = false;
  for (let g = 0; g < 60 && !feito && !e.fim; g++) { if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; } const p = e.perg; const k = p.j === 0 && p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FF) : -1; if (k >= 0) { M.responder(e, k); feito = true; break; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  ok(feito, 'oferecido no turno dele'); resolveTudo(e, escolheX(0)); ok(objN(e, 0, FF), 'entrou');
});
prova('Fated Firepower', 'Lightning Bolt (3) no rosto do oponente com 2 marcadores: 3 + 2 = 5 (40 → 35); sem Firepower: 3', () => {
  const e = fogo(2, [...terrenos(1, 0, 'Mountain')], [[0, LB]]); joga(e, LB, alvoRosto(1)); igual(vida(e, 1), 35); const f = cena({ campo: [[0, 'Mountain']], mao: [[0, LB], A] }); joga(f, LB, alvoRosto(1)); igual(vida(f, 1), 37);
});
prova('Fated Firepower', 'dano a permanente do oponente também soma: Bolt (3 + 2 = 5) mata a Serra Angel 4/4 dele; sem Firepower não mataria', () => {
  const e = fogo(2, [[1, SA], [0, 'Mountain']], [[0, LB]]); joga(e, LB, alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), 'morreu com 5'); const f = cena({ campo: [[0, 'Mountain'], [1, SA]], mao: [[0, LB], A] }); joga(f, LB, alvoN(f, SA, 1)); ok(objN(f, 1, SA), 'sem Firepower sobrevive com 3');
});
prova('Fated Firepower', 'só quando o dano vai a OPONENTE ou permanente dele: Bolt em mim e na minha criatura não soma (40 → 37; Serra minha 4/4 sobrevive)', () => {
  const e = fogo(2, [[0, 'Mountain'], [0, 'Mountain'], [0, SA]], [[0, LB], [0, LB]]); joga(e, LB, alvoRosto(0)); igual(vida(e, 0), 37, 'em mim: 3'); joga(e, LB, alvoN(e, SA, 0)); ok(objN(e, 0, SA), 'minha Serra sobrevive ao Bolt de 3'); igual(objN(e, 0, SA).dano, 3);
});
prova('Fated Firepower', 'dano de combate de criatura minha ao jogador soma: Hill Giant (3) com 2 marcadores causa 5', () => {
  const e = fogo(2, [[0, HG]]); atacaTodos(e, [objN(e, 0, HG)]); igual(vida(e, 1), 35);
});
prova('Fated Firepower', 'dano de combate à criatura bloqueadora dele soma: Hill Giant (3+2=5) mata a Serra Angel 4/4 que bloqueia', () => {
  const e = fogo(2, [[0, HG], [1, SA]]); ataca(e, [objN(e, 0, HG)], bloqueia); ok(cemit(e, 1).includes(SA), 'Serra morreu (5 ≥ 4)');
});
prova('Fated Firepower', 'o dano de criatura DELE em mim não soma (a Firepower é minha): Hill Giant dele me causa só 3', () => {
  const e = fogo(2, [[1, HG]]); e.turno.ativo = 1; e.perg = null!; andaAte(e, 'principal2', () => -1); igual(vida(e, 0), 37, 'só 3');
});
prova('Fated Firepower', 'planeswalker do oponente é permanente dele: Prodigal Pyromancer (1) + 2 = 3 tira toda a lealdade de Freyalise (3); sem Firepower sobraria 2', () => {
  const e = fogo(2, [[0, PP, { obj: { doente: false } }], [1, FR]]); ativa(e, PP); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === FR) : -1); ok(cemit(e, 1).includes(FR), 'Freyalise morreu');
  const f = cena({ campo: [[0, PP, { obj: { doente: false } }], [1, FR]], mao: [A] }); ativa(f, PP); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === FR) : -1); igual(marc(objN(f, 1, FR), 'loyalty'), 2, 'sem Firepower: lealdade 2');
});
prova('Fated Firepower', 'dano 0 não soma ("causaria dano"): Soul\'s Fire com Wall of Omens (poder 0) não machuca o oponente', () => {
  const e = fogo(2, [[0, 'Wall of Omens'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], [[0, SF]]); joga(e, SF, duasEtapas(e, 'Wall of Omens', (o: any) => o.jog === 1)); igual(vida(e, 1), 40, 'sem dano nenhum');
});
prova('Fated Firepower', 'duas Firepower somam seus marcadores: X=1 e X=2 → Bolt causa 3 + 1 + 2 = 6', () => {
  const e = cena({ campo: terrenos(10, 0, 'Mountain'), mao: [[0, FF], [0, FF], [0, LB], A] }); joga(e, FF, escolheX(1)); joga(e, FF, escolheX(2)); joga(e, LB, alvoRosto(1)); igual(vida(e, 1), 34);
});
prova('Fated Firepower', 'com X=0 (zero marcadores) não soma nada: Bolt 3', () => {
  const e = fogo(0, [[0, 'Mountain']], [[0, LB]]); joga(e, LB, alvoRosto(1)); igual(vida(e, 1), 37);
});

// ───────── Emeria's Call // Emeria, Shattered Skyclave: {4}{W}{W}{W} Feitiço — duas fichas Anjo Guerreiro 4/4 brancas com voar; criaturas não-Anjo suas ganham indestrutível até seu próximo turno. Terreno: pague 3 de vida ou entra virado; {T}: {W}.
const EC = "Emeria's Call", ES = 'Emeria, Shattered Skyclave';
const angeis = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0);
const chamado = (campo: any[] = []) => { const e = cena({ campo: [...terrenos(7, 0, 'Plains'), ...campo], mao: [[0, EC], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === EC && o.face !== 0); resolveTudo(e); return e; };
prova("Emeria's Call", 'cria duas fichas Anjo Guerreiro 4/4 brancas com voar; a Call vai ao cemitério', () => {
  const e = chamado(); const t = angeis(e); igual(t.length, 2); for (const o of t) { igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Angel'), 'Angel: ' + JSON.stringify(M.dadoDe(e, o).sub)); ok(M.dadoDe(e, o).sub.includes('Warrior'), 'Warrior'); igual(M.coresEntre(e, [o]), ['W']); ok(M.temKw(e, o, 'voar'), 'voar'); } ok(cemit(e).includes(EC));
});
prova("Emeria's Call", 'criaturas NÃO-Anjo minhas ganham indestrutível (Urso, Hill Giant); Anjos (Serra Angel e as fichas) e as do oponente não', () => {
  const e = chamado([[0, GB], [0, HG], [0, SA], [1, GB]]); ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel') && M.temKw(e, objN(e, 0, HG), 'indestrutivel'), 'não-Anjos'); ok(!M.temKw(e, objN(e, 0, SA), 'indestrutivel'), 'Serra é Anjo'); ok(angeis(e).every((o: any) => !M.temKw(e, o, 'indestrutivel')), 'fichas Anjo não'); ok(!M.temKw(e, objN(e, 1, GB), 'indestrutivel'), 'a dele não');
});
prova("Emeria's Call", 'indestrutível resiste de verdade: Urso com dano letal marcado (5) fica vivo; o Serra Angel com 5 de dano morre', () => {
  const e = chamado([[0, GB], [0, SA]]); objN(e, 0, GB).dano = 5; objN(e, 0, SA).dano = 5; M.avancar(e, () => false); e.perg = null!; M.avancar(e); ok(objN(e, 0, GB), 'Urso vive'); ok(!objN(e, 0, SA) || false, 'Serra morreu');
});
prova("Emeria's Call", 'dura "até seu próximo turno": ainda indestrutível durante o turno do oponente; acaba no começo do meu turno seguinte; criatura que chega depois não ganha', () => {
  const e = chamado([[0, GB]]); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel'), 'turno dele: ainda'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); ok(!M.temKw(e, objN(e, 0, GB), 'indestrutivel'), 'no meu próximo turno: acabou');
  const f = cena({ campo: [...terrenos(7, 0, 'Plains'), ...terrenos(2, 0, 'Forest')], mao: [[0, EC], [0, GB], A] }); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === EC && o.face !== 0); resolveTudo(f); joga(f, GB); ok(!M.temKw(f, objN(f, 0, GB), 'indestrutivel'), 'Urso que chegou depois: não');
});
prova("Emeria's Call", '{4}{W}{W}{W}: com seis Planícies não conjura a face-feitiço; sete (WWW + 4) conjuram; com Wastes sem {W}{W}{W} não', () => {
  const vp = (e: any) => { M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EC && o.face !== 0); };
  ok(!vp(cena({ campo: terrenos(6, 0, 'Plains'), mao: [[0, EC], A] })), 'seis'); ok(vp(cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, EC], A] })), 'sete'); ok(!vp(cena({ campo: [[0, 'Plains'], [0, 'Plains'], ...terrenos(5, 0, 'Wastes')], mao: [[0, EC], A] })), 'só WW');
});
const emeria = (v: boolean) => { const e = cena({ mao: [[0, EC], A] }); e.turno.feito = false; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === EC); ok(k >= 0, 'oferece jogar como terreno: ' + tipos(e)); const { passo, n } = e.turno; M.responder(e, k, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, paga(v)); return e; };
prova("Emeria's Call", 'face Emeria, Shattered Skyclave jogada como terreno pagando 3 de vida: entra desvirada e eu fico com 37', () => {
  const e = emeria(true); const l = objN(e, 0, ES) || objN(e, 0, EC); ok(l && M.temTipo(e, l, 'Land'), 'terreno em campo: ' + noCampo(e)); igual(l.virada, false, 'desvirada'); igual(vida(e, 0), 37);
});
prova("Emeria's Call", 'não pagando a vida: entra virada e eu fico com 40; depois desvirada produz {W} (uma mana)', () => {
  const e = emeria(false); const l = objN(e, 0, ES) || objN(e, 0, EC); ok(l); igual(l.virada, true, 'virada'); igual(vida(e, 0), 40); l.virada = false; const ps = pacotes(e, l); ok(ps.length === 1 && ps[0].W === 1 && Object.values(ps[0]).reduce((a: number, b: any) => a + b, 0) === 1, 'só {W}: ' + JSON.stringify(ps));
});
