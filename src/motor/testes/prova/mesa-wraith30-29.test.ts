// src/motor/testes/prova/mesa-wraith30-29.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas viradas ou consertadas.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, noCampo, objN, terrenos, conj, ate, atacaCom, fecha, andaAte } from './ajuda';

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

// ---------- família: Aura posta no campo pelo cavar escolhe a hospedeira (303.4f/g; fx/aura-posta.ts, antes só no mover) ----------
const URSO = 'Grizzly Bears';
const skyhunter = (topo: string[], escolhe: string) => {
  const e = cena({ campo: [[0, 'Armored Skyhunter'], [0, URSO], [1, 'Hill Giant']] }); e.perg = null!;
  for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Armored Skyhunter')); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && ['Rancor', 'Bonesplitter'].includes(e.objs[o.id].n))
    : p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === escolhe)); return e;
};
prova('Armored Skyhunter', 'regra 303.4f: Aura achada (Rancor) entra presa à criatura que eu escolher, não solta', () => {
  const e = skyhunter(['Rancor', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], URSO);
  const r = objN(e, 0, 'Rancor'); ok(r, 'Rancor no campo'); igual(M.anexadoA(e, r)?.n, URSO); igual(M.poder(e, objN(e, 0, URSO)), 4, 'Urso +2/+0');
});
prova('Armored Skyhunter', 'Equipamento achado (Bonesplitter) pode ser anexado a uma criatura minha', () => {
  const e = skyhunter(['Bonesplitter', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], URSO);
  const b = objN(e, 0, 'Bonesplitter'); ok(b, 'no campo'); igual(M.anexadoA(e, b)?.n, URSO);
});
prova("Songbirds' Blessing", 'a Aura revelada entra presa à criatura encantada ("attached to that creature"), não a outra', () => {
  const e = cena({ campo: [[0, URSO], [0, 'Hill Giant']] }); const u = objN(e, 0, URSO);
  e.por(0, "Songbirds' Blessing", { obj: { anexo: { id: u.id, ts: u.ts } } }); e.por(0, 'Rancor', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); e.perg = null!;
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Rancor')
    : p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === 'Hill Giant'));   // tenta o Gigante: não deve ser oferecido
  const r = objN(e, 0, 'Rancor'); ok(r, 'Rancor no campo'); igual(M.anexadoA(e, r)?.n, URSO);
});

// ---------- Silent Hallcreeper: o caso antigo contava a cópia pelo nome da carta (o.n), não pelo nome copiado (706.2) ----------
prova('Silent Hallcreeper', 'modo 3 com duas criaturas minhas: pede o alvo, só entre as minhas, e vira cópia da escolhida (Hill Giant 3/3)', () => {
  const e = cena({ campo: [[0, 'Silent Hallcreeper'], [0, 'Hill Giant'], [0, URSO], [1, 'Craterhoof Behemoth']] }); const h = objN(e, 0, 'Silent Hallcreeper');
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); const vistos: string[] = [];
  andaAte(e, 'principal2', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 2)
    : p.tipo === 'alvo' ? (vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)), p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant')) : -1);
  igual(vistos.slice().sort(), ['Grizzly Bears', 'Hill Giant'], 'alvos: só as outras minhas');
  const d = M.dadoDe(e, h); igual([d.n, M.poder(e, h), M.resistencia(e, h)], ['Hill Giant', 3, 3]);
});
