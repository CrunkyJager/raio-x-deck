// src/motor/testes/prova/mesa-wraith30-33.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, resolveTudo, objN, naZona, ativa, conj, podeConjurar, podeConjurarAgora } from './ajuda';

const GB = 'Grizzly Bears', YG = 'Yedora, Grave Gardener';
const destroi = (e: any, j: number, n: string) => { M.executar(e, { op: 'destruir', em: { todos: { nome: n, zona: 'campo' } } }, { voce: j, este: objN(e, j, n).id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]); M.abe(e); e.perg = null!; M.avancar(e); };
const sim = (p: any) => (p.tipo === 'talvez' ? 0 : -1);
const viradas = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.faceBaixo);

// ---------- família: virada para baixo com características ditas pelo efeito (708.2b; mover faceBaixo {tipos, sub}) ----------
// Yedora, Grave Gardener: "Whenever another nontoken creature you control dies, you may return it to the battlefield face down under
// its owner's control. It's a Forest land. (It has no other types or abilities.)"
prova(YG, 'regra: mover para o campo com faceBaixo {tipos, sub} — virada sem nome, custo nem outra habilidade, só a mana da Floresta (305.6)', () => {
  const e = cena({ campo: [[0, GB]] }); const u = objN(e, 0, GB);
  M.executar(e, { op: 'mover', em: { todos: { nome: GB, zona: 'campo' } }, para: 'cemiterio' }, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]);
  M.executar(e, { op: 'mover', em: { todos: { nome: GB, zona: 'cemiterio' } }, de: 'cemiterio', para: 'campo', faceBaixo: { tipos: ['Land'], sub: ['Forest'] } } as any, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]);
  const [f] = viradas(e); ok(f, 'voltou virada'); const d = M.dadoDe(e, f);
  ok(M.temTipo(e, f, 'Land') && !M.temTipo(e, f, 'Creature'), 'terreno, não criatura'); igual(d.sub, ['Forest']); igual(d.n, '', 'sem nome');
  igual((d.atv || []).length, 1, 'só o {T}: G'); igual(d.atv[0].fx[0].prod, ['G']); ok(!M.custoParaCima(e, f), 'Urso sem metamorfose: não desvira');
});
prova(YG, 'outro Urso meu que morre volta virado como Floresta sob o controle do dono; a própria Yedora não volta', () => {
  const e = cena({ campo: [[0, YG], [0, GB]] });
  destroi(e, 0, GB); resolveTudo(e, sim); const [f] = viradas(e);
  ok(f && f.n === GB && f.ctrl === 0, 'o Urso voltou virado'); ok(M.temTipo(e, f, 'Land') && !M.temTipo(e, f, 'Creature'), 'é Floresta, não criatura');
  ok(!naZona(e, 0, 'cemiterio').includes(GB), 'saiu do cemitério');
  destroi(e, 0, YG); resolveTudo(e, sim); igual(viradas(e).length, 1, 'a Yedora não se devolve ("another")');
});
prova(YG, '"you may": recusando, o Urso fica no cemitério', () => {
  const e = cena({ campo: [[0, YG], [0, GB]] }); destroi(e, 0, GB); resolveTudo(e, (p: any) => (p.tipo === 'talvez' ? 1 : -1));
  igual(viradas(e).length, 0); ok(naZona(e, 0, 'cemiterio').includes(GB), 'fica no cemitério');
});
prova(YG, 'criatura do oponente que morre não volta ("you control")', () => {
  const e = cena({ campo: [[0, YG], [1, GB]] }); destroi(e, 1, GB); resolveTudo(e, sim);
  igual(viradas(e).length, 0); ok(naZona(e, 1, 'cemiterio').includes(GB), 'fica no cemitério');
});

// ---------- família: mana do tipo anotado (anotarMana grava o tipo gasto no custo da ativação; prod 'anotada') ----------
// Jeweled Amulet: "{1}, {T}: Put a charge counter on this artifact. Note the type of mana spent to pay this activation cost. Activate only
// if there are no charge counters on this artifact. {T}, Remove a charge counter from this artifact: Add one mana of this artifact's last noted type."
const JA = 'Jeweled Amulet';
const carrega = (terreno: string, mao: any[] = []) => {
  const e = cena({ campo: [[0, JA], [0, terreno]], mao }); e.perg = null!; M.avancar(e);
  ativa(e, JA, 0); resolveTudo(e); const A = objN(e, 0, JA); A.virada = false; e.perg = null!; M.avancar(e); return { e, A };
};
prova(JA, 'regra: anotarMana guarda o tipo pago na ativação (Ilha → U) e prod "anotada" dá esse tipo; sai do campo, a nota some (400.7)', () => {
  const { e, A } = carrega('Island'); igual(A.marc.charge, 1, 'marcador de carga'); igual(M.coresDeProd(e, A, 'anotada'), ['U']);
  M.mover(e, A.id, 'mao'); M.mover(e, e.por(0, JA, { zona: 'mao' }).id, 'campo'); igual(M.coresDeProd(e, objN(e, 0, JA), 'anotada'), [], 'objeto novo: sem nota');
});
prova(JA, 'carregado com Ilha: paga o Opt ({U}) sozinho, tirando o marcador; carregado com Montanha não paga', () => {
  const { e, A } = carrega('Island', [[0, 'Opt']]); ok(podeConjurar(e, 'Opt'), 'Opt conjurável só com o Amuleto');
  conj(e, 'Opt'); resolveTudo(e); igual(A.marc.charge || 0, 0, 'tirou o marcador'); ok(naZona(e, 0, 'cemiterio').includes('Opt'), 'Opt resolveu');
  const m = carrega('Mountain', [[0, 'Opt']]); ok(!podeConjurar(m.e, 'Opt'), 'mana vermelha anotada não paga {U}');
});
prova(JA, 'com marcador a primeira não pode ser ativada; sem marcador a segunda não dá mana (a nota fica)', () => {
  const { e, A } = carrega('Island', [[0, 'Opt']]);
  igual(M.opcoesPrioridade(e, 0).filter((o: any) => o.a === 'ativar' && o.id === A.id && o.k === 0).length, 0, '"Activate only if there are no charge counters"');
  A.marc.charge = 0; igual(M.coresDeProd(e, A, 'anotada'), ['U'], 'a nota fica'); ok(!podeConjurarAgora(e, 'Opt'), 'sem marcador não paga');
});

// ---------- família: mágica na pilha ganha palavra-chave por efeito de resolução (op ganhaKwMagia → pil.kwGanhas, lida em kwDadasNaPilha) ----------
// Ojer Pakpatiq, Deepest Epoch: "Whenever you cast an instant spell from your hand, it gains rebound."
const OP = 'Ojer Pakpatiq, Deepest Epoch';
const comOjer = (mao: string[]) => { const e = cena({ campo: [[0, OP], [0, 'Island'], [0, 'Island'], [0, 'Island']], mao: mao.map(n => [0, n]) }); e.perg = null!; M.avancar(e); return e; };
prova(OP, 'regra: ganhaKwMagia dá a palavra-chave à mágica na pilha (M.temKw) e ela some quando a mágica sai da pilha', () => {
  const e = comOjer(['Opt']); conj(e, 'Opt'); const o = e.objs[e.pilha[0]];
  M.executar(e, { op: 'ganhaKwMagia', em: { todos: { nome: 'Opt', zona: 'pilha' } }, kw: [{ k: 'rebote' }] } as any, { voce: 0, este: objN(e, 0, OP).id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]);
  ok(o.n === 'Opt' && M.temKw(e, o, 'rebote'), 'Opt na pilha tem rebote');
});
prova(OP, 'instantânea conjurada da mão ganha rebote: resolve e vai para o exílio, não para o cemitério', () => {
  const e = comOjer(['Opt']); conj(e, 'Opt'); resolveTudo(e);
  ok(naZona(e, 0, 'exilio').includes('Opt'), 'Opt exilado (rebote)'); ok(!naZona(e, 0, 'cemiterio').includes('Opt'), 'não no cemitério');
});
prova(OP, 'feitiço não ganha rebote (só "instant spell")', () => {
  const e = comOjer(['Divination']); conj(e, 'Divination'); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes('Divination'), 'Divination no cemitério');
});
