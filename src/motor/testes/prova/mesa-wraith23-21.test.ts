// src/motor/testes/prova/mesa-wraith23-21.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, objN, podeConjurar, conj, resolveTudo, noCampo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "conta de estado fora do efeito": tipoMaisComum só olha o campo, mas não era aceita em estática/condição/mana ──
test('regra: a conta tipoMaisComum vale em estática e condição (não só em efeito)', () => {
  ok(M.contaOk({ de: 'tipoMaisComum' }, 'est'), 'estática'); ok(M.contaOk({ de: 'tipoMaisComum' }, 'cond'), 'condição');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Ornithopter'], [1, 'Grizzly Bears']] });
  igual(M.qtd(e, { conta: { de: 'tipoMaisComum' } }, { voce: 0, este: -1 }), 2, 'dois Ursos seus (o do oponente não conta)');
});
const WT = 'White Lotus Tile', VC = 'Victory Chimes';
prova(WT, '{T}: Add X mana of any one color, where X is the greatest number of creatures you control that have a creature type in common (3 Ursos: paga {3})', () => {
  const e = cena({ campo: [[0, WT], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Ornithopter']], mao: [[0, VC]] });
  ok(podeConjurar(e, VC), 'a Tile sozinha paga {3}'); conj(e, VC); resolveTudo(e);
  ok(noCampo(e, 0).includes(VC), 'Victory Chimes no campo'); ok(objN(e, 0, WT).virada, 'a Tile virou');
});
prova(WT, 'controle: com dois Ursos (X = 2) a Tile não paga {3}; e entra virada', () => {
  const e = cena({ campo: [[0, WT], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Ornithopter']], mao: [[0, VC]] });
  ok(!podeConjurar(e, VC), 'X = 2 não paga {3}');
  igual(M.carta(WT).subst[0].muda, { virada: true }, 'This artifact enters tapped');
});

// ── família "if this spell was foretold": o motor prevê e conjura pelo custo de prever, mas não lembrava; agora opc.prever e se.conjuradaCom 'prever' ──
const HV = 'Haunting Voyage';
const viagem = (prevista: boolean) => {
  const e = cena({ campo: [...Array(7).fill(0).map(() => [0, 'Swamp'])], mao: [[0, HV], [0, GB], [0, GB], [0, GB]] });
  for (const id of [...e.jogs[0].zonas.mao]) if (e.objs[id].n === GB) M.mover(e, id, 'cemiterio');
  if (prevista) { const v = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === HV)]; M.mover(e, v.id, 'exilio'); Object.assign(v, { previsto: 1, faceBaixo: true, olham: [0] }); }
  e.perg = null; ok(podeConjurar(e, HV), 'pode conjurar'); conj(e, HV); resolveTudo(e);
  return noCampo(e, 0).filter((n: string) => n === GB).length;
};
const GB = 'Grizzly Bears';
test('regra: se.conjuradaCom prever é aceita e só vale com a opção prever da mágica', () => {
  ok(M.condValorOk({ conjuradaCom: 'prever' }), 'aceita');
  ok(M.pagouOpcional({ prever: true } as any, null, 'prever') && !M.pagouOpcional({} as any, null, 'prever'), 'lê opc.prever');
});
prova(HV, 'If this spell was foretold, return all creature cards of that type from your graveyard to the battlefield instead (3 Ursos voltam)', () => {
  igual(viagem(true), 3, 'prevista: todos os Ursos');
});
prova(HV, 'controle: conjurada da mão devolve até duas cartas do tipo escolhido', () => {
  igual(viagem(false), 2, 'da mão: dois Ursos');
});

// ── família "alternativo de mana que custa mais" (118.9): o motor só usava o alternativo mais barato; agora vira opção {alt: i} ──
const RL = 'Reveillark';
const lark = (evoca: boolean) => {
  const e = cena({ campo: [...Array(6).fill(0).map(() => [0, 'Plains'])], mao: [[0, RL], [0, GB], [0, GB]] });
  for (const id of [...e.jogs[0].zonas.mao]) if (e.objs[id].n === GB) M.mover(e, id, 'cemiterio');
  e.perg = null; ok(podeConjurar(e, RL), 'pode conjurar'); conj(e, RL);
  ok(e.perg && e.perg.tipo === 'opcao' && e.perg.ops.some((o: any) => o.v && o.v.alt !== undefined), 'oferece o evoke');
  M.responder(e, e.perg.ops.findIndex((o: any) => evoca ? o.v && o.v.alt !== undefined : o.v && o.v.alt === undefined));
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && o.o !== undefined) : -1);
  return e;
};
test('regra: alternativo só de mana que não é mais barato vira opção {alt: i} (o normal continua primeiro)', () => {
  const e = cena({ campo: [...Array(6).fill(0).map(() => [0, 'Plains'])], mao: [[0, RL]] }); e.perg = null; podeConjurar(e, RL); conj(e, RL);
  igual(e.perg.ops.map((o: any) => o.v), [{}, { alt: 0 }]);
});
prova(RL, 'Evoke {5}{W}: evocada entra, é sacrificada e a habilidade de sair devolve até duas criaturas de poder 2 ou menos', () => {
  const e = lark(true);
  ok(!noCampo(e, 0).includes(RL), 'sacrificada'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 2, 'dois Ursos voltaram');
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Plains' && e.objs[id].virada).length, 6, 'pagou {5}{W}');
});
prova(RL, 'controle: pelo custo normal fica no campo e nada volta', () => {
  const e = lark(false);
  ok(noCampo(e, 0).includes(RL), 'no campo'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 0, 'sem Ursos');
});

// ── Screaming Nemesis: as peças já existiam (alvo exceto 'este'; efeitoTemporario quem alvoJogador, dura sempre, naoGanhaVida) ──
const SN = 'Screaming Nemesis';
const grito = (alvo: (p: any, e: any) => number) => {
  const e = cena({ campo: [[0, SN], [1, 'Hill Giant']] }); e.perg = null;
  const n = objN(e, 0, SN), g = objN(e, 1, 'Hill Giant'); let ops: any[] = [];
  M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 2 }, { voce: 1, este: g.id, alvos: [[{ o: n.id, ts: n.ts }]], ilegal: {}, lki: {} }, (_j: number, _t: string, os: any[]) => os[0]);
  M.avancar(e, (x: any) => !!x.perg);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; ops = p.ops; return alvo(p, e); });
  return { e, ops };
};
prova(SN, 'Whenever it is dealt damage, it deals that much damage to any other target; a player dealt damage this way can\'t gain life for the rest of the game', () => {
  const { e, ops } = grito((p: any) => p.ops.findIndex((o: any) => o.a === 'alvo' && o.jog === 1));
  ok(!ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === SN), 'não mira a si mesma');
  igual(e.jogs[1].vida, 38, '2 de dano no oponente');
  M.ganharVida(e, 1, 5); igual(e.jogs[1].vida, 38, 'não ganha vida');
  M.ganharVida(e, 0, 5); igual(e.jogs[0].vida, 45, 'o controlador ganha');
});
prova(SN, 'controle: mirando uma criatura, ninguém fica sem ganhar vida', () => {
  const { e } = grito((p: any, x: any) => p.ops.findIndex((o: any) => o.a === 'alvo' && o.o !== undefined && x.objs[o.o].n === 'Hill Giant'));
  igual(objN(e, 1, 'Hill Giant').dano, 2, '2 no Gigante'); M.ganharVida(e, 1, 5); igual(e.jogs[1].vida, 45, 'oponente ganha');
});

// ── Ral: a peça já existia (subst entra com marcadores, conta turno/magias) — faltava na face de trás ──
const RM = 'Ral, Monsoon Mage', LB = 'Lightning Bolt';
const ralDepois = (raios: number) => {
  const e = cena({ campo: [[0, RM], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); e.perg = null;
  for (let i = 0; i < raios; i++) { if (!e.perg) M.avancar(e); conj(e, LB);
    resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1); }
  return e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === RM);
};
prova(RM, 'Ral, Leyline Prodigy: Ral enters with an additional loyalty counter on him for each instant and sorcery spell you\'ve cast this turn', () => {
  const r = ralDepois(1); ok(r && r.face === 0, 'transformou (ganhou a moeda)'); igual(r.marc.loyalty, 3, '2 + 1 mágica');
});
prova(RM, 'controle: os dados da face de trás leem as mágicas do turno, não um número fixo', () => {
  igual(M.carta(RM).faces[0].subst[0].muda.marcadores.loyalty, { conta: { de: 'turno', o: 'magias', f: { tipo: ['Instant', 'Sorcery'] } } });
  igual(M.carta(RM).faces[0].leal, 2, 'lealdade inicial 2');
});
