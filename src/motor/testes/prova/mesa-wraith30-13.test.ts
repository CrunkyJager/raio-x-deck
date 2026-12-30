// src/motor/testes/prova/mesa-wraith30-13.test.ts — WRAITHSEER nuvem 30/12: consertos das reprovadas do EXARCH 30/12
// (Junk Jet, Junktown, Gruesome Slaughter, Hawkeye's Bow; Experimental Synthesizer conferida). O esperado vem do texto Oracle.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj, respE, andaAte, ate, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string) => terrenos(n, 0, t);
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const junks = (e: any) => fichas(e).filter((o: any) => o.n === 'Junk');
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pode = (e: any, n: string) => M.opcoesPrioridade(e, 0).some((o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const GB = 'Grizzly Bears', MT = 'Mountain', FO = 'Forest', WA = 'Wastes', PL = 'Plains';

// ───────── família "ficha predefinida com habilidade" (CR 111.10): toda op das fichas de M.FICHAS existe na tabela de efeitos
prova('Junk', 'regra: toda habilidade das fichas predefinidas (Treasure, Clue, Food, Junk, Map…) usa op que o motor implementa', () => {
  const faltam: string[] = [];
  for (const [nome, d] of Object.entries<any>(M.FICHAS)) for (const a of d.atv || []) for (const f of a.fx || []) if (!M.EFEITOS[f.op]) faltam.push(`${nome}:${f.op}`);
  igual(faltam, [], 'ops sem manipulador');
});
prova('Junk Jet', 'a ficha Junk do Junk Jet: {T}, sacrifique: exila o topo (Urso) e posso conjurá-lo neste turno pagando {1}{G}', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO], [0, FO]], mao: [[0, 'Junk Jet'], A] }); noGrim(e, GB); joga(e, 'Junk Jet'); igual(junks(e).length, 1, 'uma Junk');
  ok(ofertaAtiv(e, 'Junk'), 'Junk oferece a habilidade'); virar(e, 'Junk', 0); igual(junks(e).length, 0, 'sacrificada'); ok(exilio(e).includes(GB), 'Urso exilado');
  ok(pode(e, GB), 'Urso exilado conjurável'); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso no campo');
});
prova('Junktown', 'as Junk do Junktown: terreno exilado do topo vira minha jogada de terreno; e a Junk só se ativa como feitiço (fora da principal não)', () => {
  const e = cena({ campo: [[0, 'Junktown'], ...T(5, MT)], mao: [A] }); noGrim(e, PL); virar(e, 'Junktown', 0); igual(junks(e).length, 3, 'três Junk'); junks(e).forEach((o: any) => { o.doente = false; });
  e.turno.feito = false; virar(e, 'Junk', 0); igual(junks(e).length, 2); ok(exilio(e).includes(PL), 'Plains exilada');
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === PL); ok(noCampo(e, 0).includes(PL), 'joguei a Plains do exílio');
  const f = cena({ campo: [[0, 'Junktown'], ...T(5, MT)], mao: [A] }); virar(f, 'Junktown', 0); f.turno.passo = 'final'; ok(!ofertaAtiv(f, 'Junk'), 'só como feitiço');
});
prova('Junk', 'controle: sem ativar, a carta do topo fica no grimório (a Junk não exila sozinha)', () => {
  const e = cena({ campo: [[0, 'Junktown'], ...T(5, MT)], mao: [A] }); noGrim(e, PL); virar(e, 'Junktown', 0); ok(!exilio(e).includes(PL)); igual(junks(e).length, 3);
});
prova('Mister Gutsy', 'morre com dois +1/+1: duas fichas Junk, e cada uma ativa (o topo vai ao exílio)', () => {
  const e = cena({ campo: [[0, 'Mister Gutsy', { obj: { marc: { '+1/+1': 2 } } }], ...T(4, 'Swamp')], mao: [[0, 'Murder'], A] }); noGrim(e, PL);
  joga(e, 'Murder', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Mister Gutsy') : -1);
  igual(junks(e).length, 2, 'duas Junk'); ok(ofertaAtiv(e, 'Junk'), 'Junk ativa'); virar(e, 'Junk', 0); ok(exilio(e).includes(PL));
});

// ───────── família "pagamento vira primeiro o que não perde nada" (601.2g/h: quem paga escolhe as fontes): entre fontes de mana
// iguais, o plano automático vira o terreno antes da criatura e antes da fonte que tem outra habilidade de {T}
const temAtivN = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
prova('Llanowar Elves', 'regra: com terrenos que bastam, conjurar o Urso ({1}{G}) vira os Forests e deixa o Llanowar Elves desvirado para atacar', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves'], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB)); ok(!objN(e, 0, 'Llanowar Elves').virada, 'o Elfo ficou desvirado');
});
prova('Gruesome Slaughter', 'Gold Myr (incolor, com {T}: {W}) também ganha "{T}: dano igual ao poder" e o pagamento com 6 Wastes não o vira: o Myr (1/1) causa 1 ao Urso do oponente', () => {
  const e = cena({ campo: [[0, 'Gold Myr'], [1, GB], ...T(6, WA)], mao: [[0, 'Gruesome Slaughter'], A] }); joga(e, 'Gruesome Slaughter'); ok(!objN(e, 0, 'Gold Myr').virada, 'Myr desvirado');
  ok(temAtivN(e, 'Gold Myr'), 'Gold Myr oferece a habilidade dada');
  e.perg = null; M.avancar(e); ativa(e, 'Gold Myr', 0);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1); igual(objN(e, 1, GB).dano, 1, 'dano = poder do Myr (1)'); ok(objN(e, 0, 'Gold Myr').virada, 'virou para a habilidade');
});
prova('Gruesome Slaughter', 'controle: com só 6 manas no total (5 Wastes + Gold Myr) o Myr paga e fica virado, sem usar a habilidade', () => {
  const e = cena({ campo: [[0, 'Gold Myr'], [1, GB], ...T(5, WA)], mao: [[0, 'Gruesome Slaughter'], A] }); joga(e, 'Gruesome Slaughter'); ok(objN(e, 0, 'Gold Myr').virada); ok(!temAtivN(e, 'Gold Myr'));
});
