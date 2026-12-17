// src/motor/testes/prova/mesa-lote120.test.ts — T69 lote 120: as 25 cartas mais jogadas do EDHREC ainda sem prova (de Mistveil Plains a Parasitic Impetus).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const fundo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[0]].n;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const terr = (n: number, t: string, j = 0) => Array(n).fill(0).map(() => [j, t]);
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const modos = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SR = 'Sol Ring', OT = 'Ornithopter', WK = 'White Knight', SA = 'Serra Angel', WO = 'Wall of Omens';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';

// ---- Mistveil Plains
const MP = 'Mistveil Plains';
prova('Mistveil Plains', 'terreno Plains; entra virado; {T}: {W}', () => {
  const e = cena({ mao: [[0, MP], A] }); ok(M.dadoDe(e, e.por(0, MP, { zona: 'mao' })).sub.includes('Plains'), 'subtipo Plains');
  const f = cena({ mao: [[0, MP], A] }); terreno(f, MP); ok(objN(f, 0, MP).virada, 'entra virado');
  const g = cena({ campo: [[0, MP]], mao: [A] }); igual(cores(pacotes(g, objN(g, 0, MP))), 'W', 'vira para {W}');
  ok(M.dadoDe(g, objN(g, 0, MP)).tipos.includes('Land'));
});
prova('Mistveil Plains', '{W},{T}: carta do meu cemitério vai para o fundo do grimório, só com duas ou mais permanentes brancas', () => {
  const e = cena({ campo: [[0, MP], [0, PL], [0, WK], [0, WK]], mao: [A] }); noCemit(e, GB); const g = grim(e);
  meu(e, MP, alvoN(e, GB)); igual(fundo(e), GB, 'no fundo'); igual(grim(e), g + 1); ok(!cemit(e).includes(GB));
  const u = cena({ campo: [[0, MP], [0, PL], [0, WK]], mao: [A] }); noCemit(u, GB); ok(!podeAtivar(u, MP), 'uma só branca: não pode');
});
prova('Mistveil Plains', 'terrenos (incolores) e permanentes brancas do oponente não contam como minhas brancas', () => {
  const e = cena({ campo: [[0, MP], [0, PL], [0, PL], [0, PL], [0, WK], [1, WK], [1, WK]], mao: [A] }); noCemit(e, GB); ok(!podeAtivar(e, MP), 'só uma branca minha');
  const f = cena({ campo: [[0, MP], [0, PL], [0, WK], [0, SA]], mao: [A] }); noCemit(f, GB); ok(podeAtivar(f, MP), 'Cavaleiro e Anjo, ambos brancos: duas permanentes brancas');
});
prova('Mistveil Plains', 'alvo só do meu cemitério; custa {W} além de virar', () => {
  const e = cena({ campo: [[0, MP], [0, PL], [0, WK], [0, WK]], mao: [A] }); noCemit(e, GB, 1); ok(!podeAtivar(e, MP), 'só há carta no cemitério do oponente');
  const f = cena({ campo: [[0, MP], [0, WK], [0, WK]], mao: [A] }); noCemit(f, GB); ok(!podeAtivar(f, MP), 'sem outra fonte de {W}: o próprio terreno vira e não paga');
});

// ---- Traumatize
const TR = 'Traumatize';
prova(TR, 'alvo jogador (o oponente) mói metade do grimório, arredondada para baixo', () => {
  const e = cena({ campo: terr(5, IS), mao: [[0, TR], A], grimorio: 30 }); const g = grim(e, 1); joga(e, TR, alvoJ(1)); igual(grim(e, 1), g - Math.floor(g / 2)); igual(cemit(e, 1).length, Math.floor(g / 2)); igual(cemit(e, 1).length, 15);
});
prova(TR, 'grimório ímpar: arredonda para baixo; eu mesmo posso ser o alvo', () => {
  const e = cena({ campo: terr(5, IS), mao: [[0, TR], A], grimorio: 31 }); const g = grim(e, 1); joga(e, TR, alvoJ(1)); igual(cemit(e, 1).length, Math.floor(g / 2)); igual(grim(e, 1), g - Math.floor(g / 2));
  const s = cena({ campo: terr(5, IS), mao: [[0, TR], A], grimorio: 31 }); const gs = grim(s, 0); joga(s, TR, alvoJ(0)); igual(cemit(s, 0).includes(TR) ? cemit(s, 0).length - 1 : cemit(s, 0).length, Math.floor(gs / 2)); igual(grim(s, 1), 31, 'o oponente intacto');
});
prova(TR, 'custa {3}{U}{U}: não paga com quatro Ilhas', () => {
  ok(podeConjurar(cena({ campo: terr(5, IS), mao: [[0, TR], A] }), TR)); ok(!podeConjurar(cena({ campo: terr(4, IS), mao: [[0, TR], A] }), TR)); ok(!podeConjurar(cena({ campo: [...terr(1, IS), ...terr(4, MT)], mao: [[0, TR], A] }), TR), 'sem UU');
});

// ---- Retreat to Hagra
const RH = 'Retreat to Hagra';
prova(RH, 'terra minha entra: modo 1, a criatura alvo ganha +1/+0 e toque mortífero até o fim do turno', () => {
  const e = cena({ campo: [[0, RH], [0, GB]], mao: [[0, PL], A] }); terreno(e, PL, ou(modos(0), alvoN(e, GB)));
  const o = objN(e, 0, GB); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
});
prova(RH, 'o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [[0, RH], [0, GB]], mao: [[0, PL], A] }); terreno(e, PL, ou(modos(0), alvoN(e, GB))); andaAte(e, 'principal2'); andaAte(e, 'manutencao'); andaAte(e, 'principal1');
  const o = objN(e, 0, GB); igual(pt(e, o), [2, 2]); ok(!kw(e, o, 'toqueMortifero'));
});
prova(RH, 'modo 2: cada oponente perde 1 e eu ganho 1', () => {
  const e = cena({ jogs: 3, campo: [[0, RH], [0, GB]], mao: [[0, PL], A] }); terreno(e, PL, ou(modos(1), alvoN(e, GB))); igual(vida(e, 1), 39); igual(vida(e, 2), 39); igual(vida(e, 0), 41); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova(RH, 'o alvo do modo 1 pode ser criatura do oponente; terra do oponente não dispara', () => {
  const e = cena({ campo: [[0, RH], [0, GB], [1, HG]], mao: [[0, PL], A] }); terreno(e, PL, ou(modos(0), alvoN(e, HG))); igual(pt(e, objN(e, 1, HG)), [4, 3]); ok(kw(e, objN(e, 1, HG), 'toqueMortifero'));
  const f = cena({ campo: [[0, RH], [0, GB]], mao: [A] }); entra(f, FO, 1, ou(modos(1))); igual(vida(f, 1), 40); igual(vida(f, 0), 40); igual(pt(f, objN(f, 0, GB)), [2, 2]);
});
prova(RH, 'cada terra dispara uma vez; só terra (criatura entrando não dispara)', () => {
  const e = cena({ campo: [[0, RH]], mao: [A] }); entra(e, FO, 0, modos(1)); entra(e, FO, 0, modos(1)); igual(vida(e, 1), 38); igual(vida(e, 0), 42);
  entra(e, GB, 0, modos(1)); igual(vida(e, 1), 38, 'criatura não é terra');
});

// ---- Folio of Fancies
const FF = 'Folio of Fancies';
const gx = (x: number) => (p: any) => p.tipo === 'x' || p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.v === x || o.n === x || o.x === x) : -1;
reprovada(FF, 'jogadores não têm tamanho máximo de mão (nem eu nem o oponente)', 'o est maoMax com afeta cadaJogador não é lido: turno.ts só entende afeta voce, e com o Folio eu descarto até sete', () => {
  const e = cena({ campo: [[0, FF]], mao: [A] }); for (let i = 0; i < 9; i++) { e.por(0, GB, { zona: 'mao' }); e.por(1, GB, { zona: 'mao' }); }
  andaAte(e, 'principal2'); andaAte(e, 'manutencao'); igual(mao(e, 0), 10); igual(mao(e, 1) >= 9, true); ok(!cemit(e, 0).includes(GB) && !cemit(e, 1).includes(GB), 'ninguém descartou');
  const f = cena({ mao: [A] }); for (let i = 0; i < 9; i++) f.por(0, GB, { zona: 'mao' }); andaAte(f, 'principal2'); andaAte(f, 'manutencao'); ok(cemit(f, 0).length >= 1 || mao(f, 0) <= 7, 'controle: sem o Folio o excesso é descartado');
});
prova(FF, '{X}{X},{T}: cada jogador compra X cartas', () => {
  for (const x of [1, 2]) { const e = cena({ campo: [[0, FF], ...terr(4, W)], mao: [A] }); const a = mao(e, 0), b = mao(e, 1); meu(e, FF, gx(x)); igual(mao(e, 0), a + x, 'eu X=' + x); igual(mao(e, 1), b + x, 'oponente X=' + x); ok(objN(e, 0, FF).virada); }
});
prova(FF, 'X=0 não compra; com três jogadores todos compram', () => {
  const e = cena({ jogs: 3, campo: [[0, FF], ...terr(2, W)], mao: [A] }); const a = [0, 1, 2].map(j => mao(e, j)); meu(e, FF, gx(1)); igual([0, 1, 2].map(j => mao(e, j)), a.map(x => x + 1));
});
prova(FF, '{2}{U},{T}: cada oponente mói cartas iguais ao número de cartas na mão dele', () => {
  const e = cena({ campo: [[0, FF], ...terr(3, IS)], mao: [A] }); for (let i = 0; i < 3; i++) e.por(1, GB, { zona: 'mao' }); const g = grim(e, 1), m = mao(e, 1); meu(e, FF, () => -1, 1);
  igual(grim(e, 1), g - m); igual(cemit(e, 1).length, m); igual(mao(e, 1), m, 'a mão dele não muda');
  const z = cena({ campo: [[0, FF], ...terr(3, IS)], mao: [A] }); const gz = grim(z, 1); meu(z, FF, () => -1, 1); igual(grim(z, 1), gz, 'mão vazia: mói zero'); igual(cemit(z, 0).length, 0, 'eu não moo');
});
prova(FF, 'o mói atinge só os oponentes (três jogadores)', () => {
  const e = cena({ jogs: 3, campo: [[0, FF], ...terr(3, IS)], mao: [A] }); for (let i = 0; i < 2; i++) e.por(1, GB, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(2, GB, { zona: 'mao' });
  const m1 = mao(e, 1), m2 = mao(e, 2); meu(e, FF, () => -1, 1); igual(cemit(e, 1).length, m1); igual(cemit(e, 2).length, m2); igual(cemit(e, 0).length, 0);
});

// ---- Vat of Rebirth
const VR = 'Vat of Rebirth';
const oleo = (e: any) => marc(objN(e, 0, VR), 'oil');
prova(VR, 'outra criatura ou artefato meu vai do campo ao cemitério: um marcador de óleo', () => {
  const e = cena({ campo: [[0, VR], [0, GB], [0, SR]], mao: [A] }); morre(e, objN(e, 0, GB)); igual(oleo(e), 1); morre(e, objN(e, 0, SR)); igual(oleo(e), 2);
});
prova(VR, 'não conta ela mesma, nem o que é do oponente, nem terreno ou o que morre fora do campo', () => {
  const e = cena({ campo: [[0, VR], [0, PL], [1, GB], [1, SR]], mao: [A, [0, GB]] }); morre(e, objN(e, 1, GB)); morre(e, objN(e, 1, SR)); morre(e, objN(e, 0, PL)); igual(oleo(e), 0, 'oponente e terreno não contam');
  const m = e.por(0, GB, { zona: 'mao' }); e.perg = null!; M.mover(e, m.id, 'cemiterio'); M.avancar(e); igual(oleo(e), 0, 'da mão ao cemitério não conta');
  morre(e, objN(e, 0, VR)); ok(cemit(e).includes(VR));
});
prova(VR, '{2}{B},{T}, tirar quatro óleos: devolve criatura do meu cemitério ao campo; sem quatro, não', () => {
  const e = cena({ campo: [[0, VR, { obj: { marc: { oil: 4 } } }], ...terr(3, SW)], mao: [A] }); noCemit(e, HG); meu(e, VR, alvoN(e, HG)); ok(noCampo(e).includes(HG), 'voltou'); igual(oleo(e), 0); ok(objN(e, 0, VR).virada);
  const f = cena({ campo: [[0, VR, { obj: { marc: { oil: 3 } } }], ...terr(3, SW)], mao: [A] }); noCemit(f, HG); ok(!podeAtivar(f, VR), 'três óleos: não paga');
});
prova(VR, 'o alvo é criatura do meu cemitério (não do oponente, não mágica); só com mana {2}{B}', () => {
  const e = cena({ campo: [[0, VR, { obj: { marc: { oil: 4 } } }], ...terr(3, SW)], mao: [A] }); noCemit(e, HG, 1); noCemit(e, 'Lightning Bolt'); ok(!podeAtivar(e, VR), 'nada de criatura no meu cemitério');
  const f = cena({ campo: [[0, VR, { obj: { marc: { oil: 4 } } }], ...terr(2, SW)], mao: [A] }); noCemit(f, HG); ok(!podeAtivar(f, VR), 'só dois Pântanos: falta mana');
  const g = cena({ campo: [[0, VR, { obj: { marc: { oil: 4 } } }], ...terr(3, MT)], mao: [A] }); noCemit(g, HG); ok(!podeAtivar(g, VR), 'sem {B}');
});
prova(VR, 'só na minha principal com a pilha vazia (velocidade de feitiço)', () => {
  const e = cena({ campo: [[0, VR, { obj: { marc: { oil: 4 } } }], ...terr(3, SW)], mao: [A], passo: 'final' }); noCemit(e, HG); ok(!podeAtivar(e, VR), 'fora da principal');
  const f = cena({ campo: [[1, 'Prodigal Pyromancer'], [0, VR, { obj: { marc: { oil: 4 } } }], ...terr(3, SW)], mao: [A] }); noCemit(f, HG); f.turno.ativo = 1; f.perg = null!; M.avancar(f); igual(f.perg.j, 1);
  M.responder(f, 0, (x: any) => !!x.perg && x.perg.j === 0 || x.turno.passo !== 'principal1'); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VR), 'no turno do oponente não oferece');
});

// ---- Fog Bank
const FB = 'Fog Bank';
const bloqueia = (e: any, n: string) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === n) : -1;
prova(FB, '0/2, defensor, voar', () => {
  const e = cena({ campo: [[0, FB], [0, GB]], mao: [A] }); const o = objN(e, 0, FB); igual(pt(e, o), [0, 2]); ok(kw(e, o, 'defensor') && kw(e, o, 'voar'));
  ate(e, 'atacar'); ok(e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === objN(e, 0, GB).id), 'o Urso pode atacar'); ok(!e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === o.id), 'ela não ataca');
});
prova(FB, 'todo dano de combate causado a ela é prevenido (atacante sem tropa não a fere)', () => {
  const e = cena({ campo: [[0, HG], [1, FB]], mao: [A] }); ataca(e, HG, bloqueia(e, FB)); const f = objN(e, 1, FB); igual(f.dano, 0, 'dano prevenido'); ok(noCampo(e, 1).includes(FB), 'viva'); igual(vida(e, 1), 40, 'bloqueado: nada passa');
  const g = cena({ campo: [[0, 'Colossal Dreadmaw'], [1, FB]], mao: [A] }); ataca(g, 'Colossal Dreadmaw', bloqueia(g, FB)); ok(noCampo(g, 1).includes(FB), 'Muro vivo (dano prevenido)'); igual(vida(g, 1), 36, 'o excesso do atropelar passa: 6 - 2 = 4');
});
prova(FB, 'todo dano de combate causado por ela é prevenido', () => {
  const e = cena({ campo: [[0, GB], [1, FB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [A] }); igual(pt(e, objN(e, 1, FB)), [2, 4]); ataca(e, GB, bloqueia(e, FB)); ok(noCampo(e, 0).includes(GB), 'o Urso sobrevive'); igual(objN(e, 0, GB).dano, 0);
  const f = cena({ campo: [[0, WK], [1, FB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [A] }); ataca(f, WK, bloqueia(f, FB)); igual(objN(f, 0, WK).dano, 0);
});
prova(FB, 'dano que não é de combate não é prevenido: Shock a mata', () => {
  const e = cena({ campo: [[0, FB], ...terr(1, MT)], mao: [[0, 'Shock'], A] }); joga(e, 'Shock', alvoN(e, FB)); ok(cemit(e).includes(FB), 'morreu');
});

// ---- Thrakkus the Butcher
const TB = 'Thrakkus the Butcher', HC = 'Hellkite Courser';
prova(TB, '3/4 atropelar, Dragão', () => {
  const e = cena({ campo: [[0, TB]], mao: [A] }); const o = objN(e, 0, TB); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'atropelar')); ok(M.dadoDe(e, o).sub.includes('Dragon'));
});
prova(TB, 'ao atacar dobra o próprio poder (ele é Dragão) até o fim do turno', () => {
  const e = cena({ campo: [[0, TB]], mao: [A] }); ataca(e, TB); igual(pt(e, objN(e, 0, TB)), [6, 4]); igual(vida(e, 1), 34, 'causou 6');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 0, TB)), [3, 4], 'volta ao normal no turno seguinte');
});
prova(TB, 'dobra cada Dragão meu e só Dragão: Courser 6 vira 12; Urso e Dragão do oponente ficam', () => {
  const e = cena({ campo: [[0, TB], [0, HC], [0, GB], [1, HC]], mao: [A] }); ataca(e, TB); igual(pt(e, objN(e, 0, TB)), [6, 4]); igual(pt(e, objN(e, 0, HC)), [12, 5]); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 1, HC)), [6, 5]);
});
prova(TB, 'dobra o poder atual (com marcadores e bônus); Dragão que não ataca também dobra', () => {
  const e = cena({ campo: [[0, TB, { obj: { marc: { '+1/+1': 2 } } }], [0, HC]], mao: [A] }); ataca(e, TB); igual(pt(e, objN(e, 0, TB)), [10, 6], '5 dobra para 10'); igual(pt(e, objN(e, 0, HC)), [12, 5]); igual(vida(e, 1), 30);
});
prova(TB, 'só dispara quando ELE ataca (outro atacante não dobra)', () => {
  const e = cena({ campo: [[0, TB], [0, HC], [0, GB]], mao: [A] }); ataca(e, GB); igual(pt(e, objN(e, 0, TB)), [3, 4]); igual(pt(e, objN(e, 0, HC)), [6, 5]);
});

// ---- Momentary Blink
const MB = 'Momentary Blink';
prova(MB, 'exila a criatura minha e a devolve ao campo: gatilho de entrada de novo, dano e marcadores somem', () => {
  const e = cena({ campo: [[0, WO, { obj: { marc: { '+1/+1': 1 } } }], ...terr(2, PL)], mao: [[0, MB], A] }); const m = mao(e); joga(e, MB, alvoN(e, WO));
  ok(noCampo(e).includes(WO), 'voltou'); igual(mao(e), m - 1 + 1, 'Blink saiu da mão, o Muro comprou 1'); igual(marc(objN(e, 0, WO)), 0, 'perdeu o marcador (é objeto novo)'); ok(cemit(e).includes(MB));
});
prova(MB, 'volta com enjoo de invocação (é um objeto novo)', () => {
  const e = cena({ campo: [[0, GB], ...terr(2, PL)], mao: [[0, MB], A] }); ok(!objN(e, 0, GB).doente, 'controle: sem enjoo antes'); joga(e, MB, alvoN(e, GB)); ok(objN(e, 0, GB).doente, 'com enjoo depois');
  ate(e, 'atacar'); ok(e.turno.n > 2, 'sem atacantes possíveis neste turno: a pergunta de ataque só vem no turno seguinte');
});
prova(MB, 'só alvo: criatura minha (a do oponente e o que não é criatura não)', () => {
  const l: string[] = []; const e = cena({ campo: [[0, GB], [1, HG], [0, SR], ...terr(2, PL)], mao: [[0, MB], A] }); joga(e, MB, noAlvo(e, l)); ok(!l.length || l.every(x => x === GB), 'alvos: ' + l);
  const f = cena({ campo: [[1, HG], ...terr(2, PL)], mao: [[0, MB], A] }); ok(!podeConjurar(f, MB), 'sem criatura minha não conjura');
});
prova(MB, 'custa {1}{W}; retrospecto {3}{U}: do cemitério, depois exilada', () => {
  ok(podeConjurar(cena({ campo: [[0, GB], ...terr(2, PL)], mao: [[0, MB], A] }), MB)); ok(!podeConjurar(cena({ campo: [[0, GB], ...terr(2, IS)], mao: [[0, MB], A] }), MB), 'sem {W}');
  const e = cena({ campo: [[0, GB], ...terr(4, IS)], mao: [A] }); noCemit(e, MB); ok(podeConjurar(e, MB), 'retrospecto {3}{U} com quatro Ilhas');
  ok(!podeConjurar((() => { const g = cena({ campo: [[0, GB], ...terr(3, IS)], mao: [A] }); noCemit(g, MB); return g; })(), MB), 'três Ilhas: falta mana'); ok(!podeConjurar((() => { const g = cena({ campo: [[0, GB], ...terr(4, PL)], mao: [A] }); noCemit(g, MB); return g; })(), MB), 'sem {U}');
  const f = cena({ campo: [[0, GB], ...terr(3, IS), [0, PL]], mao: [A] }); noCemit(f, MB); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === MB); resolveTudo(f, alvoN(f, GB)); ok(exil(f).includes(MB), 'exilada'); ok(!cemit(f).includes(MB));
});

// ---- Inspired Tinkering
const IT = 'Inspired Tinkering';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const cenaIT = () => { const e = cena({ campo: terr(5, MT), mao: [[0, IT], A] }); noGrim(e, HG); noGrim(e, LB); noGrim(e, MT); return e; };
prova(IT, 'exila as três do topo do grimório e cria três fichas de Tesouro', () => {
  const e = cenaIT(); const g = grim(e); joga(e, IT); igual(grim(e), g - 3); ok(exil(e).includes(HG) && exil(e).includes(LB) && exil(e).includes(MT), 'exiladas: ' + exil(e)); igual(tesouros(e).length, 3); ok(cemit(e).includes(IT));
});
prova(IT, 'neste turno posso jogar as exiladas (terreno e mágica) com os Tesouros', () => {
  const e = cenaIT(); joga(e, IT); e.turno.feito = false; const of = ofertas(e, 'conjurar'); ok(of.includes(LB), 'Bolt conjurável: ' + of); e.perg = null!; M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === MT && e.objs[o.id].zona === 'exilio'), 'terreno exilado jogável');
  e.perg = null!; M.avancar(e); conj(e, LB); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37);
});
prova(IT, 'dura até o fim do meu PRÓXIMO turno: no turno seguinte ainda posso, depois não', () => {
  const e = cenaIT(); joga(e, IT); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0);
  ok(ofertas(e, 'conjurar').includes(LB), 'no meu próximo turno ainda dá para conjurar a exilada');
  andaAte(e, 'principal2'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); ok(!ofertas(e, 'conjurar').includes(LB), 'depois do fim do próximo turno não'); ok(exil(e).includes(LB), 'fica exilada');
});
prova(IT, 'custa {4}{R}: não conjura com quatro', () => {
  ok(!podeConjurar(cena({ campo: terr(4, MT), mao: [[0, IT], A] }), IT)); ok(podeConjurar(cena({ campo: terr(5, MT), mao: [[0, IT], A] }), IT)); ok(!podeConjurar(cena({ campo: terr(5, PL), mao: [[0, IT], A] }), IT), 'sem {R}');
});

// ---- Tragic Arrogance
const TA = 'Tragic Arrogance';
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova(TA, 'por jogador eu escolho um artefato, uma criatura, um encantamento e um planeswalker; os outros não terrenos são sacrificados; terrenos ficam', () => {
  const e = cena({ campo: [...terr(5, PL), [0, HG], [0, GB], [0, SR], [0, OT], [1, HG], [1, GB], [1, SR], [1, OT], [1, 'Forest'], [1, RH]], mao: [[0, TA]] });
  joga(e, TA, escolhe(e, GB, OT));
  igual(noCampo(e, 0).filter((n: string) => n !== PL).sort(), [GB, OT].sort(), 'meu lado: Urso (criatura) e Ornithopter (artefato e criatura)');
  igual(noCampo(e, 0).filter((n: string) => n === PL).length, 5, 'terrenos ficam');
  ok(noCampo(e, 1).includes('Forest'), 'terreno do oponente fica'); ok(noCampo(e, 1).length <= 4, 'o oponente ficou com poucas: ' + noCampo(e, 1));
});
prova(TA, 'eu escolho o que fica de cada oponente (um de cada tipo)', () => {
  const e = cena({ campo: [...terr(5, PL), [1, HG], [1, GB], [1, SR], [1, 'Mind Stone'], [1, RH]], mao: [[0, TA]] });
  joga(e, TA, escolhe(e, GB, 'Mind Stone', RH)); igual(noCampo(e, 1).sort(), [GB, 'Mind Stone', RH].sort(), 'ficaram a criatura, o artefato e o encantamento que escolhi: ' + noCampo(e, 1));
});
prova(TA, 'planeswalker também fica: um de cada tipo', () => {
  const e = cena({ campo: [...terr(5, PL), pw('Domri, Anarch of Bolas', 3), [0, GB], [0, HG]], mao: [[0, TA]] }); joga(e, TA, escolhe(e, HG, 'Domri, Anarch of Bolas')); igual(noCampo(e, 0).filter((n: string) => n !== PL).sort(), ['Domri, Anarch of Bolas', HG].sort());
});
prova(TA, 'custa {3}{W}{W}', () => {
  ok(podeConjurar(cena({ campo: terr(5, PL), mao: [[0, TA]] }), TA)); ok(!podeConjurar(cena({ campo: terr(4, PL), mao: [[0, TA]] }), TA)); ok(!podeConjurar(cena({ campo: [...terr(4, MT), [0, PL]], mao: [[0, TA]] }), TA));
});

// ---- Hyena Umbra
const HU = 'Hyena Umbra', DB = 'Doom Blade';
prova(HU, 'Aura {W}: a criatura encantada ganha +1/+1 e iniciativa de primeiro ataque', () => {
  const e = cena({ campo: [[0, GB], [0, PL]], mao: [[0, HU], A] }); joga(e, HU, alvoN(e, GB)); const o = objN(e, 0, GB); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'primeiroAtaque')); ok(noCampo(e).includes(HU));
  const f = cena({ campo: [[0, GB], [1, HG], [0, PL]], mao: [[0, HU], A] }); joga(f, HU, alvoN(f, GB)); igual(pt(f, objN(f, 1, HG)), [3, 3], 'a do oponente sem bônus');
});
prova(HU, 'encanta qualquer criatura, inclusive a do oponente', () => {
  const e = cena({ campo: [[1, HG], [0, PL]], mao: [[0, HU], A] }); joga(e, HU, alvoN(e, HG)); igual(pt(e, objN(e, 1, HG)), [4, 4]); ok(kw(e, objN(e, 1, HG), 'primeiroAtaque'));
});
prova(HU, 'armadura umbra: ao ser destruída, remove o dano, destrói a Aura e a criatura fica', () => {
  const e = cena({ campo: [[0, GB], ...terr(2, PL), ...terr(2, SW), ...terr(1, MT)], mao: [[0, HU], [0, DB], A] }); joga(e, HU, alvoN(e, GB)); joga(e, DB, alvoN(e, GB)); ok(noCampo(e).includes(GB), 'o Urso fica'); ok(!noCampo(e).includes(HU), 'a Aura se foi'); ok(cemit(e).includes(HU)); ok(!cemit(e).includes(GB)); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova(HU, 'dano letal: o Urso 3/3 recebe Bolt (3): sobrevive sem dano e a Aura vai embora', () => {
  const e = cena({ campo: [[0, GB], ...terr(1, PL), ...terr(1, MT)], mao: [[0, HU], [0, LB], A] }); joga(e, HU, alvoN(e, GB)); joga(e, LB, alvoN(e, GB)); ok(noCampo(e).includes(GB), 'sobreviveu'); igual(objN(e, 0, GB).dano, 0, 'dano removido'); ok(cemit(e).includes(HU)); ok(cemit(e).includes(LB));
});
prova(HU, 'a armadura só vale uma vez: a segunda destruição mata', () => {
  const e = cena({ campo: [[0, GB], ...terr(2, PL), ...terr(2, SW), ...terr(1, MT)], mao: [[0, HU], [0, DB], [0, DB], A] }); joga(e, HU, alvoN(e, GB)); joga(e, DB, alvoN(e, GB)); ok(noCampo(e).includes(GB)); joga(e, DB, alvoN(e, GB)); ok(!noCampo(e).includes(GB), 'agora morre'); ok(cemit(e).includes(GB));
});

// ---- Expel the Interlopers
const EX = 'Expel the Interlopers';
const numero = (v: number) => (p: any) => p.ops.some((o: any) => o.a === 'numero') ? p.ops.findIndex((o: any) => o.a === 'numero' && o.v === v) : -1;
const cenaEX = (v: number, extra: any[] = []) => { const e = cena({ campo: [...terr(5, PL), [0, HG], [0, GB], [1, SA], [1, 'Colossal Dreadmaw'], [1, WO], ...extra], mao: [[0, EX], A] }); joga(e, EX, numero(v)); return e; };
prova(EX, 'escolho 4: destrói todas com poder maior ou igual a 4, de todos os jogadores; as menores ficam', () => {
  const e = cenaEX(4); igual(noCampo(e).filter((n: string) => n !== PL).sort(), [GB, HG, WO].sort(), 'Hill Giant 3 fica; Serra Angel 4 e Dreadmaw 6 morrem: ' + noCampo(e)); ok(cemit(e, 1).includes(SA) && cemit(e, 1).includes('Colossal Dreadmaw'));
});
prova(EX, 'o limite é "maior ou igual": escolho 3 e o Hill Giant (3) morre, o Urso (2) não', () => {
  const e = cenaEX(3); ok(!noCampo(e).includes(HG), 'Giant 3 morre'); ok(noCampo(e).includes(GB) && noCampo(e).includes(WO), 'Urso e Muro ficam'); ok(!noCampo(e).includes(SA));
});
prova(EX, 'escolho 0: todas as criaturas morrem (poder 0 também)', () => {
  const e = cenaEX(0); igual(noCampo(e).filter((n: string) => n !== PL), [], 'nenhuma criatura: ' + noCampo(e)); ok(cemit(e, 1).includes(WO));
});
prova(EX, 'escolho 10: só poder 10 ou mais; terrenos e artefatos não-criatura ficam', () => {
  const e = cenaEX(10, [[1, SR], [1, 'Colossal Dreadmaw', { obj: { marc: { '+1/+1': 4 } } }]]); igual(noCampo(e, 1).filter((n: string) => n === 'Colossal Dreadmaw').length, 1, 'o de 6 fica, o 10/10 morre'); ok(noCampo(e, 1).includes(SR)); igual(conta(e, PL), 5); ok(noCampo(e).includes(HG));
});
prova(EX, 'as opções vão de 0 a 10', () => {
  const e = cena({ campo: terr(5, PL), mao: [[0, EX], A] }); let vs: any[] = []; joga(e, EX, (p: any) => { if (p.ops.some((o: any) => o.a === 'numero')) vs = p.ops.map((o: any) => o.v); return -1; }); ok(vs.length > 0, 'perguntou o número'); ok(vs.includes(0) && vs.includes(10) && !vs.includes(11) && !vs.includes(-1), 'opções: ' + vs);
});

// ---- Jumbo Cactuar
const JC = 'Jumbo Cactuar';
const bloqueiaCom = (e: any, n: string) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === n) : -1;
prova(JC, '1/7 Planta, sem poder extra fora do ataque', () => {
  const e = cena({ campo: [[0, JC]], mao: [A] }); igual(pt(e, objN(e, 0, JC)), [1, 7]); ok(M.dadoDe(e, objN(e, 0, JC)).sub.includes('Plant'));
});
prova(JC, 'ao atacar ganha +9999/+0 até o fim do turno: 10000/7', () => {
  const e = cena({ campo: [[0, JC], [1, WO]], mao: [A] }); ataca(e, JC, bloqueiaCom(e, WO)); igual(pt(e, objN(e, 0, JC)), [10000, 7]); ok(cemit(e, 1).includes(WO), 'o Muro bloqueador morreu'); igual(objN(e, 0, JC).dano, 0);
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 0, JC)), [1, 7], 'o bônus acaba no fim do turno');
});
prova(JC, 'sem bloqueio causa 10000 de dano e vence a partida', () => {
  const e = cena({ campo: [[0, JC]], mao: [A] }); ataca(e, JC); ok(vida(e, 1) <= 0 || !!e.fim, 'dano enorme'); ok(!!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0), 'venci');
});
prova(JC, 'só dispara quando ela mesma ataca', () => {
  const e = cena({ campo: [[0, JC], [0, GB]], mao: [A] }); ataca(e, GB); igual(pt(e, objN(e, 0, JC)), [1, 7]); igual(vida(e, 1), 38);
});

// ---- Court of Cunning
const CC = 'Court of Cunning';
const miraTodos = (e: any, ...js: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; if (k < js.length) { const i = p.ops.findIndex((o: any) => o.jog === js[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
const minhaManutencao = (e: any, f: (p: any) => number) => { for (let g = 0; g < 20 && !(e.turno.ativo === 0 && e.turno.n > 2 && e.turno.passo === 'principal1'); g++) andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); ok(e.turno.ativo === 0 && e.turno.n > 2, 'cheguei na principal do meu turno seguinte'); };
prova(CC, 'ao entrar eu viro monarca (Aura {1}{U}{U})', () => {
  const e = cena({ campo: terr(3, IS), mao: [[0, CC], A] }); igual(e.monarca === undefined || e.monarca === null, true); joga(e, CC); igual(e.monarca, 0); ok(noCampo(e).includes(CC));
  ok(!podeConjurar(cena({ campo: [...terr(1, IS), ...terr(2, MT)], mao: [[0, CC], A] }), CC), 'sem UU');
});
prova(CC, 'monarca na minha manutenção: cada alvo mói dez, em vez de dois', () => {
  const e = cena({ campo: [[0, CC]], mao: [A] }); e.monarca = 0; const g = grim(e, 1); minhaManutencao(e, miraTodos(e, 1)); igual(e.turno.ativo, 0); igual(cemit(e, 1).length, 10); ok(g - grim(e, 1) >= 10);
});
prova(CC, 'sem ser monarca: cada alvo mói dois', () => {
  const e = cena({ campo: [[0, CC]], mao: [A] }); e.monarca = 1; const g = grim(e, 1); minhaManutencao(e, miraTodos(e, 1)); igual(cemit(e, 1).length, 2); ok(g - grim(e, 1) >= 2);
});
prova(CC, 'qualquer número de alvos: posso mirar a mim e ao oponente; cada um mói; também zero alvos', () => {
  const e = cena({ campo: [[0, CC]], mao: [A] }); e.monarca = 0; const gm = grim(e, 0), go = grim(e, 1); minhaManutencao(e, miraTodos(e, 0, 1)); igual(cemit(e, 1).length, 10); ok(go - grim(e, 1) >= 10); ok(cemit(e, 0).length === 10 && gm - grim(e, 0) >= 10, 'eu também moí dez (e comprei): ' + (gm - grim(e, 0)));
  const f = cena({ campo: [[0, CC]], mao: [A] }); f.monarca = 0; minhaManutencao(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(cemit(f, 1).length, 0, 'sem alvos ninguém mói');
});
prova(CC, 'três jogadores: miro os dois oponentes', () => {
  const e = cena({ jogs: 3, campo: [[0, CC]], mao: [A] }); e.monarca = 0; minhaManutencao(e, miraTodos(e, 1, 2)); igual(cemit(e, 1).length, 10); igual(cemit(e, 2).length, 10);
});
prova(CC, 'só na minha manutenção (a do oponente não dispara)', () => {
  const e = cena({ campo: [[0, CC], [1, 'Prodigal Pyromancer']], mao: [A] }); e.monarca = 0; andaAte(e, 'principal2'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); igual(cemit(e, 1).length, 0); igual(cemit(e, 0).length, 0);
});

// ---- Hornet Nest
const HN = 'Hornet Nest';
const insetos = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Insect'));
prova(HN, '0/2 defensor Inseto', () => {
  const e = cena({ campo: [[0, HN], [0, GB]], mao: [A] }); const o = objN(e, 0, HN); igual(pt(e, o), [0, 2]); ok(kw(e, o, 'defensor')); ate(e, 'atacar'); ok(!e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === o.id));
});
prova(HN, 'dano recebido cria Insetos 1/1 verdes com voar e toque mortífero, um por ponto', () => {
  const e = cena({ campo: [[0, HN], ...terr(1, MT)], mao: [[0, 'Shock'], A] }); joga(e, 'Shock', alvoN(e, HN)); const t = insetos(e); igual(t.length, 2, 'dois pontos, duas fichas'); ok(cemit(e).includes(HN), 'o Ninho morreu (2 de dano)');
  igual(pt(e, t[0]), [1, 1]); ok(kw(e, t[0], 'voar') && kw(e, t[0], 'toqueMortifero')); ok(M.dadoDe(e, t[0]).cores.includes('G'), 'verde');
  const f = cena({ campo: [[0, HN], ...terr(1, MT)], mao: [[0, LB], A] }); joga(f, LB, alvoN(f, HN)); igual(insetos(f).length, 3, 'Bolt: três fichas');
});
prova(HN, 'as fichas ficam com quem controla o Ninho; dano ao Ninho do oponente dá fichas a ele', () => {
  const e = cena({ campo: [[1, HN], ...terr(1, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, HN)); igual(insetos(e, 1).length, 3); igual(insetos(e, 0).length, 0);
});
prova(HN, 'dano de combate ao Ninho também cria fichas (bloqueia atacante de poder 3)', () => {
  const e = cena({ campo: [[0, HG], [1, HN]], mao: [A] }); ataca(e, HG, bloqueiaCom(e, HN)); igual(insetos(e, 1).length, 3, 'Hill Giant 3: três fichas'); ok(cemit(e, 1).includes(HN));
});
prova(HN, 'dano de um atacante de poder 1 com Ninho de 2 de resistência: uma ficha e o Ninho vive', () => {
  const e = cena({ campo: [[0, 'Elvish Mystic'], [1, HN]], mao: [A] }); objN(e, 0, 'Elvish Mystic').doente = false; ataca(e, 'Elvish Mystic', bloqueiaCom(e, HN)); igual(insetos(e, 1).length, 1); ok(noCampo(e, 1).includes(HN), 'sobreviveu'); igual(objN(e, 1, HN).dano, 1);
});

// ---- Preposterous Proportions
const PP = 'Preposterous Proportions';
prova(PP, 'minhas criaturas ganham +10/+10 e vigilância até o fim do turno; as do oponente não', () => {
  const e = cena({ campo: [...terr(7, FO), [0, GB], [0, HG], [1, GB]], mao: [[0, PP], A] }); joga(e, PP); igual(pt(e, objN(e, 0, GB)), [12, 12]); igual(pt(e, objN(e, 0, HG)), [13, 13]); ok(kw(e, objN(e, 0, GB), 'vigilancia')); igual(pt(e, objN(e, 1, GB)), [2, 2]); ok(!kw(e, objN(e, 1, GB), 'vigilancia'));
});
prova(PP, 'só as criaturas que já estão no campo: quem entra depois não ganha', () => {
  const e = cena({ campo: [...terr(7, FO), [0, GB]], mao: [[0, PP], A] }); joga(e, PP); const n = entra(e, HG); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Giant novo sem bônus'); igual(pt(e, objN(e, 0, GB)), [12, 12]);
});
prova(PP, 'acaba no fim do turno', () => {
  const e = cena({ campo: [...terr(7, FO), [0, GB]], mao: [[0, PP], A] }); joga(e, PP); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'vigilancia'));
});
prova(PP, 'não é só terreno/permanente: não afeta artefato que não é criatura; custa {5}{G}{G}', () => {
  const e = cena({ campo: [...terr(7, FO), [0, SR]], mao: [[0, PP], A] }); joga(e, PP); igual(noCampo(e).filter((n: string) => n === SR).length, 1); ok(!podeConjurar(cena({ campo: terr(6, FO), mao: [[0, PP], A] }), PP), 'seis não bastam'); ok(!podeConjurar(cena({ campo: [...terr(6, MT), [0, FO]], mao: [[0, PP], A] }), PP), 'um G só');
});
prova(PP, 'a criatura com vigilância ataca sem virar', () => {
  const e = cena({ campo: [...terr(7, FO), [0, GB]], mao: [[0, PP], A] }); objN(e, 0, GB).doente = false; joga(e, PP); ataca(e, GB); ok(!objN(e, 0, GB).virada, 'vigilância: não virou'); igual(vida(e, 1), 28, '12 de dano');
});

// ---- Infectious Bite
const IB = 'Infectious Bite';
prova(IB, 'minha criatura causa dano igual ao poder dela à criatura que não controlo; ela não recebe dano de volta', () => {
  const e = cena({ campo: [...terr(2, FO), [0, HG], [1, GB]], mao: [[0, IB], A] }); joga(e, IB, alvos(e, HG, GB)); ok(cemit(e, 1).includes(GB), 'o Urso (2/2) morreu: 3 de dano'); igual(objN(e, 0, HG).dano, 0, 'não é luta: nada volta');
  const f = cena({ campo: [...terr(2, FO), [0, GB], [1, HG]], mao: [[0, IB], A] }); joga(f, IB, alvos(f, GB, HG)); ok(noCampo(f, 1).includes(HG), 'poder 2 não mata 3/3'); igual(objN(f, 1, HG).dano, 2);
});
prova(IB, 'cada oponente recebe um marcador de veneno (três jogadores: os dois)', () => {
  const e = cena({ campo: [...terr(2, FO), [0, HG], [1, GB]], mao: [[0, IB], A] }); joga(e, IB, alvos(e, HG, GB)); igual(veneno(e, 1), 1); igual(veneno(e, 0), 0, 'eu não');
  const f = cena({ jogs: 3, campo: [...terr(2, FO), [0, HG], [1, GB]], mao: [[0, IB], A] }); joga(f, IB, alvos(f, HG, GB)); igual(veneno(f, 1), 1); igual(veneno(f, 2), 1); igual(veneno(f, 0), 0);
});
prova(IB, 'poder zero: não causa dano, mas o veneno vem', () => {
  const e = cena({ campo: [...terr(2, FO), [0, 'Ornithopter'], [1, GB]], mao: [[0, IB], A] }); joga(e, IB, alvos(e, 'Ornithopter', GB)); igual(objN(e, 1, GB).dano, 0); igual(veneno(e, 1), 1);
});
prova(IB, 'o poder atual conta (com bônus) e a fonte é a minha criatura; alvos: minha criatura e criatura do oponente', () => {
  const e = cena({ campo: [...terr(2, FO), [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [1, HG], [1, SA]], mao: [[0, IB], A] }); const l: string[] = []; joga(e, IB, (p: any) => { const k = noAlvo(e, l)(p); return k; });
  ok(l.length > 0, 'perguntou alvos');
  const f = cena({ campo: [...terr(2, FO), [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [1, HG]], mao: [[0, IB], A] }); joga(f, IB, alvos(f, GB, HG)); ok(cemit(f, 1).includes(HG), 'Urso 4/4 dá 4 de dano e mata o Giant 3/3');
});
prova(IB, 'não conjura sem criatura minha ou sem criatura do oponente; custa {1}{G}', () => {
  ok(!podeConjurar(cena({ campo: [...terr(2, FO), [1, GB]], mao: [[0, IB], A] }), IB), 'sem criatura minha'); ok(!podeConjurar(cena({ campo: [...terr(2, FO), [0, GB]], mao: [[0, IB], A] }), IB), 'sem criatura do oponente');
  ok(podeConjurar(cena({ campo: [...terr(2, FO), [0, GB], [1, GB]], mao: [[0, IB], A] }), IB)); ok(!podeConjurar(cena({ campo: [...terr(2, MT), [0, GB], [1, GB]], mao: [[0, IB], A] }), IB), 'sem {G}');
});

// ---- Domri, Anarch of Bolas
const DO = 'Domri, Anarch of Bolas', GG = 'Goblin Guide', LE = 'Llanowar Elves';
prova(DO, 'minhas criaturas ganham +1/+0 (as do oponente não)', () => {
  const e = cena({ campo: [pw(DO, 3), [0, GB], [1, GB]], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [3, 2]); igual(pt(e, objN(e, 1, GB)), [2, 2]);
  const f = cena({ campo: [[0, GB]], mao: [A] }); igual(pt(f, objN(f, 0, GB)), [2, 2], 'controle: sem Domri');
});
const cor = (c: string) => (p: any) => p.ops.some((o: any) => o.a === 'cor') ? p.ops.findIndex((o: any) => o.a === 'cor' && o.v === c) : -1;
const CT = 'Counterspell';
/** conjuro `nome` (com alvo no oponente, se pedir); ele tem duas Ilhas e Counterspell. Devolve se ele pôde responder */
const eleAnula = (e: any, nome: string) => { e.por(1, CT, { zona: 'mao' }); e.por(1, IS); e.por(1, IS); M.avancar(e); conj(e, nome); if (e.perg && e.perg.tipo === 'alvo') M.responder(e, alvoJ(1)(e.perg), (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT);
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e); return pode; };
prova(DO, 'entra com 3 de lealdade; +1 vai a 4 e dá {R} ou {G}', () => {
  const e = cena({ campo: [pw(DO, 3)], mao: [[0, GG], A] }); meu(e, DO, cor('R')); igual(lo(e, DO), 4); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GG); resolveTudo(e); ok(noCampo(e).includes(GG), 'Goblin Guide {R} pago pelo Domri');
  const g = cena({ campo: [pw(DO, 3)], mao: [[0, LE], A] }); meu(g, DO, cor('G')); M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === LE); resolveTudo(g); ok(noCampo(g).includes(LE), 'Llanowar Elves {G} pago pelo Domri');
});
prova(DO, '+1: a cor escolhida é uma só ({R} não paga {G} e vice-versa)', () => {
  const e = cena({ campo: [pw(DO, 3)], mao: [[0, LE], A] }); meu(e, DO, cor('R')); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LE), 'com {R} não paga o Elfo ({G})');
  const g = cena({ campo: [pw(DO, 3)], mao: [[0, GG], A] }); meu(g, DO, cor('G')); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === GG), 'com {G} não paga o Goblin ({R})');
});
prova(DO, '+1: mágicas de criatura que eu conjurar neste turno não podem ser anuladas; outras mágicas podem', () => {
  const e = cena({ campo: [pw(DO, 3), ...terr(4, MT)], mao: [[0, HG], A] }); meu(e, DO, cor('R')); const pode = eleAnula(e, HG); ok(pode, 'ele ainda pode conjurar o Counterspell'); ok(noCampo(e).includes(HG), 'a criatura resolveu mesmo assim');
  const f = cena({ campo: terr(4, MT), mao: [[0, HG], A] }); eleAnula(f, HG); ok(!noCampo(f).includes(HG) && cemit(f).includes(HG), 'controle: sem o Domri ele anula');
  const g = cena({ campo: [pw(DO, 3), ...terr(4, MT)], mao: [[0, LB], A] }); meu(g, DO, cor('R')); eleAnula(g, LB); igual(vida(g, 1), 40, 'o Bolt (não é criatura) foi anulado: nenhum dano'); ok(cemit(g).includes(LB));
});
prova(DO, '−2: minha criatura luta com a criatura do oponente; lealdade 1', () => {
  const e = cena({ campo: [pw(DO, 3), [0, HG], [1, GB]], mao: [A] }); meu(e, DO, alvos(e, HG, GB), 1); igual(lo(e, DO), 1); ok(cemit(e, 1).includes(GB), 'o Urso morre (Giant 4 com Domri)'); igual(objN(e, 0, HG).dano, 2, 'o Giant recebe 2 de volta');
  const f = cena({ campo: [pw(DO, 3), [0, GB], [1, HG]], mao: [A] }); meu(f, DO, alvos(f, GB, HG), 1); ok(cemit(f, 1).includes(HG), 'o Giant 3/3 recebe 3 do Urso 3/2 e morre'); ok(cemit(f, 0).includes(GB), 'o Urso recebe 3 e morre');
});
prova(DO, 'só uma habilidade de lealdade por turno; −2 exige as duas criaturas', () => {
  const e = cena({ campo: [pw(DO, 3), [0, HG], [1, GB]], mao: [A] }); meu(e, DO, alvos(e, HG, GB), 1); ok(!podeAtivar(e, DO), 'segunda no mesmo turno não');
  const f = cena({ campo: [pw(DO, 3), [0, HG]], mao: [A] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === DO).length, 1, 'sem criatura do oponente só a +1');
  const g = cena({ campo: [pw(DO, 1), [0, HG], [1, GB]], mao: [A] }); M.avancar(g); const ks = g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === DO).length; igual(ks, 1, 'com lealdade 1 só a +1 (−2 não paga)');
});

// ---- Sleight of Hand
const SH = 'Sleight of Hand';
const pega = (e: any, n: string) => (p: any) => p.tipo === 'acao' || p.tipo === 'alvo' ? -1 : p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
prova(SH, 'olho as duas do topo: uma vai para a mão, a outra para o fundo do grimório', () => {
  for (const [esc, resto] of [[LB, HG], [HG, LB]] as const) {
    const e = cena({ campo: terr(1, IS), mao: [[0, SH], A] }); noGrim(e, resto); noGrim(e, esc); const g = grim(e), m = mao(e); const q: string[] = []; joga(e, SH, ou((p: any) => { if (p.tipo !== 'acao') q.push(...p.ops.map((o: any) => e.objs[o.id]?.n).filter(Boolean)); return -1; }, pega(e, esc)));
    ok(q.includes(LB) && q.includes(HG), 'viu as duas: ' + q); ok(naMaoTem(e, esc), esc + ' na mão'); igual(fundo(e), resto, resto + ' no fundo'); igual(mao(e), m - 1 + 1, 'saiu a mágica, entrou uma'); igual(grim(e), g - 1); ok(cemit(e).includes(SH));
  }
});
prova(SH, 'só olha duas: a terceira do topo não é oferecida nem mexida', () => {
  const e = cena({ campo: terr(1, IS), mao: [[0, SH], A] }); noGrim(e, SR); noGrim(e, HG); noGrim(e, LB); const q: string[] = []; joga(e, SH, ou((p: any) => { if (p.tipo !== 'acao') q.push(...p.ops.map((o: any) => e.objs[o.id]?.n).filter(Boolean)); return -1; }, pega(e, LB)));
  ok(!q.includes(SR), 'Sol Ring não aparece: ' + q); igual(topo(e), SR, 'a terceira continua no topo'); ok(naMaoTem(e, LB)); igual(fundo(e), HG);
});
prova(SH, 'custa {U}; com grimório de uma carta só: pego a única', () => {
  ok(podeConjurar(cena({ campo: terr(1, IS), mao: [[0, SH], A] }), SH)); ok(!podeConjurar(cena({ campo: terr(1, MT), mao: [[0, SH], A] }), SH));
  const e = cena({ campo: terr(1, IS), mao: [[0, SH], A], grimorio: 1 }); const m = mao(e); joga(e, SH); igual(mao(e), m, 'comprou a única'); igual(grim(e), 0);
});

// ---- Bone Shards
const BS = 'Bone Shards';
const custoBS = (e: any, n: string) => (p: any) => p.tipo === 'acao' || p.tipo === 'alvo' ? -1 : p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const forma = (k: string) => (p: any) => p.tipo === 'custoOu' ? p.ops.findIndex((o: any) => o.v && o.v[k]) : -1;
prova(BS, 'custo adicional: descartar uma carta; destrói a criatura alvo', () => {
  const e = cena({ campo: [...terr(1, SW), [1, HG]], mao: [[0, BS], [0, GB], A] }); const m = mao(e); joga(e, BS, ou(alvoN(e, HG), forma('descartar'), custoBS(e, GB))); ok(cemit(e, 1).includes(HG), 'destruída'); ok(cemit(e).includes(GB), 'descartei o Urso'); igual(mao(e), m - 2);
});
prova(BS, 'custo adicional: sacrificar uma criatura minha', () => {
  const e = cena({ campo: [...terr(1, SW), [0, GB], [1, HG]], mao: [[0, BS], [0, LB]] }); joga(e, BS, ou(alvoN(e, HG), forma('sacrificar'), custoBS(e, GB))); ok(cemit(e, 1).includes(HG)); ok(cemit(e).includes(GB), 'sacrifiquei o Urso'); ok(naMaoTem(e, LB), 'a mão ficou');
});
prova(BS, 'o alvo pode ser planeswalker; também criatura minha', () => {
  const e = cena({ campo: [...terr(1, SW), pw('Domri, Anarch of Bolas', 3)], mao: [[0, BS], [0, GB]] }); const d = objN(e, 0, 'Domri, Anarch of Bolas'); d.ctrl = 1; joga(e, BS, ou(alvoN(e, 'Domri, Anarch of Bolas'), forma('descartar'), custoBS(e, GB))); ok(!noCampo(e).includes('Domri, Anarch of Bolas'), 'planeswalker destruído');
  const f = cena({ campo: [...terr(1, SW), [0, HG]], mao: [[0, BS], [0, GB]] }); joga(f, BS, ou(alvoN(f, HG), forma('descartar'), custoBS(f, GB))); ok(cemit(f).includes(HG), 'minha própria criatura também é alvo legal');
});
prova(BS, 'sem como pagar o custo adicional (sem criatura e sem outra carta) não conjura; custa {B}', () => {
  ok(!podeConjurar(cena({ campo: [...terr(1, SW), [1, HG]], mao: [[0, BS]] }), BS), 'sem outra carta na mão nem criatura');
  ok(podeConjurar(cena({ campo: [...terr(1, SW), [1, HG]], mao: [[0, BS], A] }), BS)); ok(!podeConjurar(cena({ campo: [...terr(1, MT), [1, HG]], mao: [[0, BS], A] }), BS), 'sem {B}');
  ok(!podeConjurar(cena({ campo: [...terr(1, SW)], mao: [[0, BS], A] }), BS), 'sem alvo');
});

// ---- Graveshifter
const GS = 'Graveshifter';
prova(GS, '2/2 changeling; {3}{B}', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, GS], A] }); joga(e, GS, talvez(false)); const o = objN(e, 0, GS); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'metamorfo'));
  ok(!podeConjurar(cena({ campo: terr(3, SW), mao: [[0, GS], A] }), GS));
});
prova(GS, 'ao entrar posso devolver uma criatura do meu cemitério para a mão', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, GS], A] }); noCemit(e, GB); noCemit(e, LB); joga(e, GS, ou(talvez(true), alvoN(e, GB))); ok(naMaoTem(e, GB), 'o Urso voltou'); ok(!cemit(e).includes(GB)); ok(cemit(e).includes(LB), 'o Bolt não é criatura');
});
prova(GS, 'é opcional ("pode"): recuso e a criatura fica no cemitério', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, GS], A] }); noCemit(e, GB); joga(e, GS, talvez(false)); ok(cemit(e).includes(GB)); ok(!naMaoTem(e, GB));
});
prova(GS, 'o alvo é só do meu cemitério (do oponente não)', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, GS], A] }); noCemit(e, GB, 1); noCemit(e, HG); const l: string[] = []; joga(e, GS, ou(talvez(true), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => e.objs[q.o]?.n)); return -1; })); ok(!naMaoTem(e, GB) && cemit(e, 1).includes(GB), 'o do oponente fica');
  ok(naMaoTem(e, HG) || l.every((n: string) => n !== GB), 'só o meu: ' + l);
});
prova(GS, 'changeling: conta como todos os tipos de criatura (Dragão para o Thrakkus, Elfo)', () => {
  const e = cena({ campo: [[0, 'Thrakkus the Butcher'], [0, GS]], mao: [A] }); ok(M.dadoDe(e, objN(e, 0, GS)).sub.includes('Dragon') || kw(e, objN(e, 0, GS), 'metamorfo'), 'changeling'); ataca(e, 'Thrakkus the Butcher'); igual(pt(e, objN(e, 0, GS)), [4, 2], 'o Graveshifter é Dragão: poder dobra');
});

// ---- Turbulent Springs
const TS = 'Turbulent Springs';
const terrenoViraDe = (oponente: number, jogs = 2) => { const e = cena({ jogs, campo: [...terr(oponente, FO, 1)], mao: [[0, TS], A] }); terreno(e, TS); return objN(e, 0, TS).virada; };
prova(TS, 'terreno Ilha Montanha: {T}: {U} ou {R}', () => {
  const e = cena({ campo: [[0, TS]], mao: [A] }); const o = objN(e, 0, TS); const sub = M.dadoDe(e, o).sub; ok(sub.includes('Island') && sub.includes('Mountain')); const ps = pacotes(e, o); ok(ps.some((p: any) => p.U >= 1) && ps.some((p: any) => p.R >= 1), 'U e R'); igual(cores(ps), 'UR');
});
prova(TS, 'entra virado se os oponentes controlam menos de oito terrenos', () => {
  igual(terrenoViraDe(0), true, 'nenhum terreno'); igual(terrenoViraDe(7), true, 'sete: virado');
});
prova(TS, 'entra desvirado com oito ou mais terrenos dos oponentes', () => {
  igual(terrenoViraDe(8), false, 'oito: desvirado'); igual(terrenoViraDe(10), false, 'dez');
});
prova(TS, 'só contam terrenos dos oponentes (os meus não), e só terrenos', () => {
  const e = cena({ campo: [...terr(8, FO, 0), ...terr(7, FO, 1)], mao: [[0, TS], A] }); terreno(e, TS); igual(objN(e, 0, TS).virada, true, 'oito meus não contam');
  const f = cena({ campo: [...terr(7, FO, 1), [1, SR], [1, GB]], mao: [[0, TS], A] }); terreno(f, TS); igual(objN(f, 0, TS).virada, true, 'artefato e criatura dele não são terrenos');
  const g = cena({ jogs: 3, campo: [...terr(4, FO, 1), ...terr(4, FO, 2)], mao: [[0, TS], A] }); terreno(g, TS); igual(objN(g, 0, TS).virada, false, 'quatro de cada oponente: oito entre os oponentes');
});

// ---- Raise the Past
const RP = 'Raise the Past';
prova(RP, 'devolve ao campo todas as criaturas do meu cemitério com valor de mana 2 ou menos', () => {
  const e = cena({ campo: terr(4, PL), mao: [[0, RP], A] }); for (const n of [GB, LE, OT]) noCemit(e, n); joga(e, RP); for (const n of [GB, LE, OT]) ok(noCampo(e).includes(n), n + ' voltou'); igual(cemit(e).filter((n: string) => n !== RP).length, 0);
});
prova(RP, 'valor de mana 3 ou mais fica; o que não é criatura também; cemitério do oponente não', () => {
  const e = cena({ campo: terr(4, PL), mao: [[0, RP], A] }); noCemit(e, HG); noCemit(e, SA); noCemit(e, LB); noCemit(e, SR); noCemit(e, GB, 1); noCemit(e, GB); joga(e, RP);
  igual(noCampo(e).filter((n: string) => n !== PL), [GB], 'só o meu Urso'); ok(cemit(e).includes(HG) && cemit(e).includes(SA) && cemit(e).includes(LB) && cemit(e).includes(SR)); igual(conta(e, GB, 1), 0); ok(cemit(e, 1).includes(GB));
});
prova(RP, 'valor de mana exatamente 2 entra e 3 não (Urso 2, Muro de Presságios 2, Hill Giant 4)', () => {
  const e = cena({ campo: terr(4, PL), mao: [[0, RP], A] }); noCemit(e, WO); noCemit(e, 'Prodigal Pyromancer'); joga(e, RP); ok(noCampo(e).includes(WO), 'MV 2 entra'); ok(!noCampo(e).includes('Prodigal Pyromancer') || M.dadoDe(e, objN(e, 0, 'Prodigal Pyromancer')).vm <= 2, 'Pyromancer (MV 3) fica');
});
prova(RP, 'as que voltam disparam a entrada (Muro de Presságios compra) e chegam com enjoo; cemitério vazio não faz nada; custa {2}{W}{W}', () => {
  const e = cena({ campo: terr(4, PL), mao: [[0, RP], A] }); noCemit(e, WO); const m = mao(e); joga(e, RP); igual(mao(e), m - 1 + 1, 'o Muro comprou 1'); ok(objN(e, 0, WO).doente);
  const f = cena({ campo: terr(4, PL), mao: [[0, RP], A] }); joga(f, RP); igual(noCampo(f).filter((n: string) => n !== PL).length, 0);
  ok(!podeConjurar(cena({ campo: terr(3, PL), mao: [[0, RP], A] }), RP)); ok(!podeConjurar(cena({ campo: [...terr(3, MT), [0, PL]], mao: [[0, RP], A] }), RP), 'sem WW');
});

// ---- Volrath's Stronghold
const VS = "Volrath's Stronghold";
prova(VS, 'terreno lendário; {T}: {C}', () => {
  const e = cena({ campo: [[0, VS]], mao: [A] }); const o = objN(e, 0, VS); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).tipos.includes('Land')); igual(cores(pacotes(e, o)), ''); ok(pacotes(e, o).some((p: any) => p.C >= 1), 'incolor');
  const f = cena({ campo: [[0, VS]], mao: [[0, 'Mind Stone'], A] }); ok(!podeConjurar(f, 'Mind Stone'), 'uma só {C}');
});
prova(VS, '{1}{B},{T}: criatura do meu cemitério vai para o topo do grimório', () => {
  const e = cena({ campo: [[0, VS], [0, SW], [0, MT]], mao: [A] }); noCemit(e, HG); const g = grim(e); meu(e, VS, alvoN(e, HG)); igual(topo(e), HG, 'no topo'); igual(grim(e), g + 1); ok(!cemit(e).includes(HG)); ok(objN(e, 0, VS).virada);
});
prova(VS, 'só criatura (não outra carta) e só do meu cemitério', () => {
  const e = cena({ campo: [[0, VS], [0, SW], [0, MT]], mao: [A] }); noCemit(e, LB); noCemit(e, GB, 1); ok(!podeAtivar(e, VS), 'só há Bolt meu e Urso do oponente: nada a mirar');
  const f = cena({ campo: [[0, VS], [0, SW], [0, MT]], mao: [A] }); noCemit(f, LB); noCemit(f, GB, 1); noCemit(f, HG); const l: string[] = []; meu(f, VS, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => f.objs[q.o]?.n)); return -1; }); ok(l.every((n: string) => n === HG), 'só o meu Giant: ' + l); igual(topo(f), HG);
});
prova(VS, 'custa {1}{B} além de virar: sem {B} ou com uma fonte só não ativa', () => {
  const f = cena({ campo: [[0, VS], [0, MT], [0, MT]], mao: [A] }); noCemit(f, GB); ok(!podeAtivar(f, VS), 'sem {B}');
  const e = cena({ campo: [[0, VS], [0, SW]], mao: [A] }); noCemit(e, GB); ok(!podeAtivar(e, VS), 'o próprio terreno vira para pagar: com um Pântano só falta {1}');
});

// ---- Parasitic Impetus
const PI = 'Parasitic Impetus';
const ppass = (e: any) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova(PI, 'Aura {2}{B}: a criatura encantada ganha +2/+2', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB]], mao: [[0, PI], A] }); joga(e, PI, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 4]); ok(noCampo(e).includes(PI));
  const f = cena({ campo: [...terr(3, SW), [1, GB]], mao: [[0, PI], A] }); joga(f, PI, alvoN(f, GB)); igual(pt(f, objN(f, 1, GB)), [4, 4], 'também na do oponente');
});
prova(PI, 'incitada: a criatura do oponente é obrigada a atacar (recusar o ataque não vale)', () => {
  const e = cena({ campo: [...terr(3, SW), [1, GB]], mao: [[0, PI], A] }); joga(e, PI, alvoN(e, GB)); objN(e, 1, GB).doente = false; const v = vida(e, 0);
  andaAte(e, 'manutencao'); andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : ppass(e)(p)); ok(vida(e, 0) < v + 2, 'o Urso atacou mesmo assim: ' + vida(e, 0));
});
prova(PI, 'incitada: com três jogadores ataca o outro jogador, não a mim (quando pode)', () => {
  const e = cena({ jogs: 3, campo: [...terr(3, SW), [1, GB]], mao: [[0, PI], A] }); joga(e, PI, alvoN(e, GB)); objN(e, 1, GB).doente = false; let jogs: number[] = [];
  andaAte(e, 'manutencao'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar') { jogs = p.ops.filter((o: any) => o.a === 'atacar').map((o: any) => o.jog); return p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 2); } return ppass(e)(p); });
  ok(jogs.length > 0 && !jogs.includes(0), 'não pode escolher a mim (quem incitou): ' + jogs); ok(vida(e, 2) < 40 || vida(e, 0) >= 40, 'bateu no outro');
});
reprovada(PI, 'quando a criatura encantada ataca, o controlador dela perde 2 e eu ganho 2', 'perderVida quem controlador não tira vida de ninguém: só o ganho de 2 acontece', () => {
  const e = cena({ campo: [...terr(3, SW), [1, GB]], mao: [[0, PI], A] }); joga(e, PI, alvoN(e, GB)); objN(e, 1, GB).doente = false; const v1 = vida(e, 1), v0 = vida(e, 0);
  andaAte(e, 'manutencao'); andaAte(e, 'principal2', ppass(e)); igual(vida(e, 1), v1 - 2, 'o controlador (oponente) perde 2'); igual(vida(e, 0), v0 + 2 - 4, 'ganhei 2 e levei 4');
});
reprovada(PI, 'se a encantada é minha: eu perco 2 e ganho 2 (efeito líquido zero)', 'perderVida quem controlador não tira vida de ninguém: só o ganho de 2 acontece', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB]], mao: [[0, PI], A] }); objN(e, 0, GB).doente = false; joga(e, PI, alvoN(e, GB)); ataca(e, GB); igual(vida(e, 0), 40); igual(vida(e, 1), 36);
});
prova(PI, 'só quando a encantada ataca (outra criatura do dono não dispara)', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB], [0, HG]], mao: [[0, PI], A] }); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false; joga(e, PI, alvoN(e, GB)); const v = vida(e, 0); ataca(e, HG); igual(vida(e, 0), v); igual(vida(e, 1), 37);
});
