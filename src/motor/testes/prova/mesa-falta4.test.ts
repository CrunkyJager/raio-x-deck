// src/motor/testes/prova/mesa-falta4.test.ts — 18/12: cartas que tinham um pedaço do texto em "falta" no banco (dobrar água, incubar, escalate).
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, objN, terrenos, conj, ativa, podeConjurar, noCampo, opsDe } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const viradas = (e: any, j = 0, n?: string) => e.campo.filter((i: number) => e.objs[i].ctrl === j && e.objs[i].virada && (!n || e.objs[i].n === n)).length;
const vira = (e: any, j: number, n: string) => e.campo.forEach((i: number) => { if (e.objs[i].ctrl === j && e.objs[i].n === n) e.objs[i].virada = true; });
const podeAtivar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === n); };
const URSO = 'Grizzly Bears';

// ───────── Waterbender Ascension
const WA = 'Waterbender Ascension';
const ursos = (n: number, j = 0): any[] => Array.from({ length: n }, () => [j, URSO]);
prova(WA, 'dobrar água {4} sem terreno nenhum: vira 4 criaturas, mesmo as que acabaram de entrar', () => {
  const e = cena({ campo: [[0, WA], ...ursos(4)], mao: [A] }); e.campo.forEach((i: number) => { e.objs[i].doente = true; });
  ativa(e, WA); resolveTudo(e); igual(viradas(e, 0, URSO), 4);
});
prova(WA, 'com 3 criaturas e nenhum terreno não dá; as viradas e as do oponente não contam', () => {
  ok(!podeAtivar(cena({ campo: [[0, WA], ...ursos(3), ...ursos(4, 1)], mao: [A] }), WA));
  const e = cena({ campo: [[0, WA], ...ursos(4)], mao: [A] }); e.objs[objN(e, 0, URSO).id].virada = true; ok(!podeAtivar(e, WA));
});
prova(WA, 'paga parte com terreno e parte com permanente: 2 Ilhas, 1 criatura e 1 artefato', () => {
  const e = cena({ campo: [[0, WA], ...terrenos(2, 0, 'Island'), [0, URSO], [0, 'Bonesplitter']], mao: [A] });
  ativa(e, WA); resolveTudo(e); igual(viradas(e), 4); igual(viradas(e, 0, 'Bonesplitter'), 1);
});
prova(WA, 'com 4 Ilhas desviradas não precisa virar criatura; o encantamento não paga', () => {
  const e = cena({ campo: [[0, WA], ...terrenos(4, 0, 'Island'), ...ursos(2)], mao: [A] }); ativa(e, WA); resolveTudo(e); igual(viradas(e, 0, 'Island'), 4); igual(viradas(e, 0, URSO), 0);
});
prova(WA, 'a criatura alvo não pode ser bloqueada neste turno', () => {
  const e = cena({ campo: [[0, WA], ...terrenos(4, 0, 'Island'), [0, 'Serra Angel'], [1, 'Serra Angel']], mao: [A] }); ativa(e, WA);
  resolveTudo(e, (p: any) => p.tipo !== 'alvo' ? -1 : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0));
  ok(!M.podeBloquear(e, objN(e, 1, 'Serra Angel'), objN(e, 0, 'Serra Angel')));
});

// ───────── Spirit Water Revival
const SW = 'Spirit Water Revival';
const chutaSW = (campo: any[]) => { const e = cena({ campo, mao: [[0, SW], A] }); e.por(0, URSO, { zona: 'cemiterio' }); return e; };
const simChute = (p: any) => p.tipo !== 'opcao' ? -1 : p.ops.findIndex((o: any) => o.v && o.v.chute);
prova(SW, 'só {1}{U}{U}: compra duas e vai para o exílio', () => {
  const e = chutaSW(terrenos(3, 0, 'Island')); const m = naZona(e, 0, 'mao').length; conj(e, SW); resolveTudo(e, simChute);
  igual(naZona(e, 0, 'mao').length, m + 1); ok(naZona(e, 0, 'exilio').includes(SW)); ok(naZona(e, 0, 'cemiterio').includes(URSO));
});
prova(SW, 'com a água {6} paga por 6 criaturas: cemitério volta ao grimório, compra sete, sem limite de mão', () => {
  const e = chutaSW([...terrenos(3, 0, 'Island'), ...ursos(6)]); const m = naZona(e, 0, 'mao').length; conj(e, SW); resolveTudo(e, simChute);
  igual(viradas(e, 0, URSO), 6); igual(viradas(e, 0, 'Island'), 3); igual(naZona(e, 0, 'mao').length, m + 6); igual(naZona(e, 0, 'cemiterio'), []); ok(M.maoMax(e, 0) > 1000);
});
prova(SW, 'a água não paga o {1}{U}{U}: com 2 Ilhas e 10 criaturas não conjura; com 5 criaturas não há o custo a mais', () => {
  ok(!podeConjurar(chutaSW([...terrenos(2, 0, 'Island'), ...ursos(10)]), SW));
  const e = chutaSW([...terrenos(3, 0, 'Island'), ...ursos(5)]); const m = naZona(e, 0, 'mao').length; conj(e, SW); resolveTudo(e, simChute); igual(viradas(e, 0, URSO), 0); igual(naZona(e, 0, 'mao').length, m + 1);
});

// ───────── The Unagi of Kyoshi Island
const UN = 'The Unagi of Kyoshi Island';
const raio = (campo: any[], paga: boolean) => {
  const e = cena({ campo: [[1, UN], ...terrenos(1, 0, 'Plains'), ...campo], mao: [[0, 'Swords to Plowshares'], A] }); M.avancar(e); conj(e, 'Swords to Plowshares');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === UN) : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => (o.a === 'pagar') === paga) : -1); return e;
};
prova(UN, 'resguardo: quem mirou paga {4} virando 4 criaturas e artefatos, e a mágica resolve', () => {
  const e = raio([...ursos(3), [0, 'Bonesplitter']], true); ok(!noCampo(e, 1).includes(UN)); igual(viradas(e, 0, URSO), 3); igual(viradas(e, 0, 'Bonesplitter'), 1);
});
prova(UN, 'resguardo: sem 4 permanentes desviradas, ou sem querer pagar, a mágica é anulada', () => {
  const e = raio(ursos(3), true); ok(noCampo(e, 1).includes(UN)); igual(viradas(e, 0, URSO), 0); ok(naZona(e, 0, 'cemiterio').includes('Swords to Plowshares'));
  const f = raio(ursos(4), false); ok(noCampo(f, 1).includes(UN)); igual(viradas(f, 0, URSO), 0);
});
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const compraOp = (e: any) => { M.comprar(e, 1, 1); segue(e); resolveTudo(e); };
prova(UN, 'na segunda compra do oponente no turno, você compra duas', () => {
  const e = cena({ campo: [[0, UN]], mao: [A] }); M.avancar(e); const m = naZona(e, 0, 'mao').length;
  compraOp(e); igual(naZona(e, 0, 'mao').length, m); compraOp(e); igual(naZona(e, 0, 'mao').length, m + 2);
});

// ───────── Sunfall
const SF = 'Sunfall';
const por = (e: any, j: number, sub: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && (M.dadoDe(e, o).sub || []).includes(sub));
const solCai = (campo: any[], terras = 7) => { const e = cena({ campo: [...terrenos(terras, 0, 'Plains'), ...campo], mao: [[0, SF], A] }); M.avancar(e); conj(e, SF); resolveTudo(e); return e; };
prova(SF, 'exila as criaturas dos dois lados e incuba pelo total; a ficha ainda não é criatura', () => {
  const e = solCai([[0, URSO], [1, 'Serra Angel'], [1, 'Colossal Dreadmaw'], [1, 'Bonesplitter']]); const i = por(e, 0, 'Incubator');
  igual(noCampo(e, 1), ['Bonesplitter']); ok(naZona(e, 1, 'exilio').includes('Serra Angel')); igual(i.length, 1); igual(i[0].marc['+1/+1'], 3); ok(!M.temTipo(e, i[0], 'Creature')); ok(M.temTipo(e, i[0], 'Artifact'));
});
prova(SF, '{2}: a ficha vira um Phyrexian 0/0 artefato criatura com os marcadores (3/3), o mesmo objeto, e não desvira de novo', () => {
  const e = solCai([[0, URSO], [1, 'Serra Angel'], [1, 'Colossal Dreadmaw']]); const i = por(e, 0, 'Incubator')[0], ts = i.ts;
  ativa(e, i.n); resolveTudo(e); const p = por(e, 0, 'Phyrexian')[0]; ok(p, 'virou'); igual([p.id, p.ts], [i.id, ts]); igual([M.poder(e, p), M.resistencia(e, p)], [3, 3]);
  ok(M.temTipo(e, p, 'Creature') && M.temTipo(e, p, 'Artifact')); igual(por(e, 0, 'Incubator').length, 0); igual(viradas(e), 7); ok(!podeAtivar(e, p.n), 'a face de trás não tem a habilidade');
});
prova(SF, 'ficha de criatura exilada também conta', () => {
  const e = cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, SF], A] }); M.criarFichas(e, 1, { tipos: ['Creature'], sub: ['Goblin'], cores: 'R', pt: [1, 1] }, 4); M.avancar(e); conj(e, SF); resolveTudo(e);
  igual(por(e, 1, 'Goblin').length, 0); igual(por(e, 0, 'Incubator')[0].marc['+1/+1'], 4);
});
prova(SF, 'sem criatura nenhuma: ficha sem marcador, e transformada ela morre (0/0)', () => {
  const e = solCai([]); const i = por(e, 0, 'Incubator')[0]; ok(!i.marc['+1/+1']); ativa(e, i.n); resolveTudo(e); igual(por(e, 0, 'Phyrexian').length, 0); igual(por(e, 0, 'Incubator').length, 0);
});

// ───────── Collective Effort
const CE = 'Collective Effort';
const esforco = (campo: any[], quer: number[], terras = terrenos(3, 0, 'Plains')) => {
  const e = cena({ campo: [...terras, ...campo, [1, 'Colossal Dreadmaw'], [1, 'Propaganda']], mao: [[0, CE], A] }); M.avancar(e); conj(e, CE); const viu: number[][] = []; (e as any).viu = viu;
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'modo') { viu.push(p.ops.filter((o: any) => o.a === 'modo').map((o: any) => o.m)); const k = p.ops.findIndex((o: any) => o.a === 'modo' && quer.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }
    if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.jog === 0); return k >= 0 ? k : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1); }
    return -1;
  }); return e;
};
prova(CE, 'um modo só: não vira criatura nenhuma', () => { const e = esforco(ursos(2), [0]); ok(!noCampo(e, 1).includes('Colossal Dreadmaw')); ok(noCampo(e, 1).includes('Propaganda')); igual(viradas(e, 0, URSO), 0); });
prova(CE, 'os três modos: vira duas criaturas (podem ter acabado de entrar)', () => {
  const e = esforco(ursos(3), [0, 1, 2]); igual(noCampo(e, 1), []); igual(viradas(e, 0, URSO), 2); igual(e.campo.filter((i: number) => e.objs[i].n === URSO).map((i: number) => e.objs[i].marc['+1/+1']), [1, 1, 1]);
});
prova(CE, 'com uma criatura dá para dois modos; sem criatura só um', () => {
  const e = esforco(ursos(1), [0, 1, 2]); igual(viradas(e, 0, URSO), 1); igual(noCampo(e, 1), []); ok(!objN(e, 0, URSO).marc['+1/+1']);
  const f = esforco([], [0, 1, 2]); igual(noCampo(f, 1), ['Propaganda']);
});
prova(CE, 'a criatura que paga a mana não paga também o modo a mais', () => {
  const e = esforco([[0, 'Avacyn\'s Pilgrim']], [0, 1, 2], terrenos(2, 0, 'Plains')); igual(noCampo(e, 1), ['Propaganda']); igual(viradas(e), 3);
  const f = esforco([[0, 'Avacyn\'s Pilgrim'], [0, URSO]], [0, 1, 2], terrenos(2, 0, 'Plains')); igual(noCampo(f, 1), []); igual(viradas(f), 4);
});
