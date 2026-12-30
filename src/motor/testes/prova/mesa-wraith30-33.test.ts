// src/motor/testes/prova/mesa-wraith30-33.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, resolveTudo, objN, naZona } from './ajuda';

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

