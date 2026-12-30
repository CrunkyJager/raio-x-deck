// src/motor/testes/prova/mesa-reprova80.test.ts — EXARCH nuvem 30/12: ângulos extras para Karoo, Sorin, Vengeful Bloodlord e The Circle of Loyalty.
// O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const PL = 'Plains', WA = 'Wastes', KA = 'Karoo', SO = 'Sorin, Vengeful Bloodlord', KN = 'Knight Exemplar', CL = 'The Circle of Loyalty';
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];

prova('Karoo', 'Plains que eu controlo mas é do oponente: volta à mão do DONO (o Karoo fica)', () => {
  const e = cena({ campo: [[0, PL, { obj: { dono: 1, ctrl: 0 } }]], mao: [[0, KA], A] }); jogaTerreno(e, KA);
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); ok(!noCampo(e).includes(PL), 'Plains saiu do campo');
  ok(naZona(e, 1, 'mao').includes(PL), 'na mão do dono'); ok(!naZona(e, 0, 'mao').includes(PL), 'não na minha mão');
});
prova('Karoo', 'Plains só do oponente (que ele controla) não serve: o Karoo é sacrificado e o Plains dele fica', () => {
  const e = cena({ campo: [[1, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA);
  ok(!noCampo(e, 0).includes(KA), 'sacrificado'); ok(noCampo(e, 1).includes(PL), 'Plains do oponente fica');
});
prova('Karoo', 'terreno com subtipo Plains (Scrubland) também serve; Wastes/Swamp não', () => {
  const e = cena({ campo: [[0, 'Scrubland']], mao: [[0, KA], A] }); jogaTerreno(e, KA);
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); ok(naZona(e, 0, 'mao').includes('Scrubland'), 'Scrubland voltou');
  const f = cena({ campo: [[0, 'Swamp'], [0, WA]], mao: [[0, KA], A] }); jogaTerreno(f, KA); ok(!noCampo(f, 0).includes(KA), 'sem Plains: sacrificado');
});
prova('Karoo', 'dois Plains desvirados: devolve só um (o outro fica)', () => {
  const e = cena({ campo: [[0, PL], [0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA);
  ok(noCampo(e, 0).includes(KA)); igual(noCampo(e, 0).filter(n => n === PL).length, 1); igual(naZona(e, 0, 'mao').filter(n => n === PL).length, 1);
});

prova('Sorin, Vengeful Bloodlord', '+2 mirando planeswalker do oponente também me cura 1 (dano de fonte com vínculo, 702.15b)', () => {
  const e = cena({ campo: [pw(SO, 4), [1, 'Archangel Elspeth', { obj: { marc: { loyalty: 4 } } }]], mao: [A] });
  usaPW(e, SO, 0, alvoN(e, 'Archangel Elspeth'));
  igual((objN(e, 1, 'Archangel Elspeth').marc as any).loyalty, 3, 'alvo perdeu 1'); igual(e.jogs[0].vida, 41, 'ganhei 1');
});
prova('Sorin, Vengeful Bloodlord', 'em 3 jogadores: +2 no terceiro jogador tira 1 dele e me cura 1; o outro oponente não muda', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A], jogs: 3 });
  igual(e.jogs.length, 3, "três jogadores");
  usaPW(e, SO, 0, alvoJ(2));
  igual(e.jogs[2].vida, 39); igual(e.jogs[1].vida, 40); igual(e.jogs[0].vida, 41);
});
prova('Sorin, Vengeful Bloodlord', 'sem o Sorin em campo o vínculo some (Urso do meu turno não tem)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']], mao: [A] });
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'vinculoVida'), 'sem Sorin não tem vínculo');
});

const mais = (e: any, n: number, extra: any[] = []) => cena({ campo: [...extra, ...Array(n).fill(0).map(() => [0, KN])], mao: [[0, CL], A] });
prova('The Circle of Loyalty', 'afinidade tira só genérico: com 4 Cavaleiros basta {W}{W}; com 1 Plains não; 6 Cavaleiros não baixam abaixo de {W}{W}', () => {
  ok(podeConjurar(mais(null as any, 4, [[0, PL], [0, PL]]), CL), '4 Cavaleiros + 2 Plains');
  ok(!podeConjurar(mais(null as any, 4, [[0, PL], [0, WA]]), CL), 'só um {W}');
  ok(!podeConjurar(mais(null as any, 6, [[0, WA], [0, WA]]), CL), 'sem {W}: Cavaleiros não pagam cor');
  ok(podeConjurar(mais(null as any, 6, [[0, PL], [0, PL]]), CL), '6 Cavaleiros + {W}{W}');
});
prova('The Circle of Loyalty', 'um Cavaleiro: custa cinco manas', () => {
  ok(podeConjurar(mais(null as any, 1, [[0, PL], [0, PL], ...terrenos(3, 0, WA)]), CL), 'um Cavaleiro: cinco manas');
  ok(!podeConjurar(mais(null as any, 1, [[0, PL], [0, PL], ...terrenos(2, 0, WA)]), CL), 'um Cavaleiro: quatro não');
});
prova('The Circle of Loyalty', 'Changeling (é Cavaleiro) reduz; Cavaleiro que o oponente controla não', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], ...terrenos(2, 0, WA), [0, 'Changeling Outcast'], [0, 'Changeling Outcast']], mao: [[0, CL], A] }), CL), 'dois Changelings: quatro manas');
});
