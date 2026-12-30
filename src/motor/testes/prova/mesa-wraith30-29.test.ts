// src/motor/testes/prova/mesa-wraith30-29.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas viradas ou consertadas.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj, ate, atacaCom, fecha, respE } from './ajuda';

const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ---------- família: antimagia que filtra a fonte pela zona (601.2a: a mágica já está na pilha ao escolher alvos) ----------
prova('Volatile Stormdrake', 'regra: antimagia "de habilidades" não vale contra a mágica sendo conjurada (vai à pilha antes dos alvos, 601.2a)', () => {
  const e = cena({ campo: [[1, 'Volatile Stormdrake'], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Lightning Bolt']] }); M.avancar(e);
  const d = objN(e, 1, 'Volatile Stormdrake'), b = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Lightning Bolt')!];
  const k = M.kwDe(e, d).find((x: any) => x.k === 'antimagia');
  ok(M.antimagiaVale(e, k, b), 'fora de conjuração, a carta na mão é fonte de habilidade (canalizar): a antimagia vale');
  e.proc = { tp: 'conjurar', j: 0, id: b.id } as any; ok(!M.antimagiaVale(e, k, b), 'conjurando: conta como na pilha'); e.proc = null as any;
});
prova('Volatile Stormdrake', 'Lightning Bolt conjurado da mão mira o Stormdrake (hexproof só de habilidades) e o destrói', () => {
  const e = cena({ campo: [[1, 'Volatile Stormdrake'], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Lightning Bolt']] }); M.avancar(e);
  conj(e, 'Lightning Bolt'); const vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, 'Volatile Stormdrake')(p); });
  ok(vistos.includes('Volatile Stormdrake'), 'oferecido: ' + vistos); ok(!noCampo(e, 1).includes('Volatile Stormdrake'), 'morreu');
});
prova('Volatile Stormdrake', 'a habilidade do Prodigal Pyromancer não mira o Stormdrake', () => {
  const e = cena({ campo: [[0, 'Prodigal Pyromancer'], [1, 'Volatile Stormdrake']] }); M.avancar(e); const vistos: string[] = [];
  ativa(e, 'Prodigal Pyromancer', 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1; });
  ok(!vistos.includes('Volatile Stormdrake'), 'não oferecido: ' + vistos);
});

