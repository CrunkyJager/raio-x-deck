// src/motor/testes/prova/mesa-spirit23-19.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas das mais jogadas (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, respE, resolveTudo, terrenos, ativa, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', SA = 'Serra Angel', A = [0, 'Ornithopter'];
const vida = (e: any, j: number) => e.jogs[j].vida;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const conj = (e: any, n: string, face?: any) => respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (face === undefined || o.face === face));
const joga = (e: any, n: string, f = (_p: any) => -1, face?: any) => { M.avancar(e); conj(e, n, face); resolveTudo(e, f); };
const sai = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const podeAtivarK = (e: any, n: string, k: number) => { e.perg = null!; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); };
const desvirados = (e: any, n: string) => e.campo.filter((id: number) => e.objs[id].n === n && !e.objs[id].virada).length;

// ── Biomancer's Familiar ──
const BF = "Biomancer's Familiar", WB = 'Walking Ballista';
prova(BF, 'habilidades ativadas das minhas criaturas custam {2} a menos (o {4} do Ballista sai por {2}), sem descer de uma mana', () => {
  const bal = (n: number, dono = 0) => cena({ campo: [[0, WB, { obj: { marc: { '+1/+1': 1 } } }], [dono, BF], ...terrenos(n, 0, 'Plains')], mao: [A] });
  ok(podeAtivarK(bal(2), WB, 0), 'com o Familiar custa {2}'); ok(!podeAtivarK(bal(1), WB, 0), 'uma terra não basta');
  ok(!podeAtivarK(bal(3, 1), WB, 0), 'controle: Familiar do oponente não baixa o {4}');
});

// ── Winter Moon ──
const WM = 'Winter Moon', CT = 'Command Tower';
prova(WM, 'no desvirar desvira no máximo uma terra não básica; básicas desviram normal (mesmo com a Lua virada)', () => {
  for (const virada of [false, true]) {
    const e = cena({ campo: [[0, WM, { virada }], ...[0, 1, 2].map(() => [0, CT, { virada: true }]), ...[0, 1].map(() => [0, 'Mountain', { virada: true }])], passo: 'desvirar' });
    e.turno.feito = false; andaAte(e, 'manutencao');
    igual(desvirados(e, CT), 1, 'uma não básica'); igual(desvirados(e, 'Mountain'), 2, 'as básicas todas');
  }
  const s = cena({ campo: [...[0, 1, 2].map(() => [0, CT, { virada: true }])], passo: 'desvirar' }); s.turno.feito = false; andaAte(s, 'manutencao');
  igual(desvirados(s, CT), 3, 'controle: sem a Lua desviram todas');
});

// ── Galvanic Iteration ──
const GI = 'Galvanic Iteration', LB = 'Lightning Bolt';
prova(GI, 'a próxima instantânea do turno é copiada (Bolt dá 6); a criatura conjurada antes não gasta', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, GI], [0, LB], [0, 'Memnite'], A] });
  joga(e, GI); joga(e, 'Memnite'); ok(noCampo(e, 0).includes('Memnite'));
  const v = vida(e, 1); joga(e, LB, alvoJ(1)); igual(v - vida(e, 1), 6, 'Bolt e a cópia');
  const s = cena({ campo: [[0, 'Mountain']], mao: [[0, LB], A] }); joga(s, LB, alvoJ(1)); igual(vida(s, 1), 37, 'controle: sem a Iteration só 3');
});
prova(GI, 'flashback {1}{U}{R}: conjura do cemitério e vai ao exílio', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Mountain']], mao: [A] }); e.por(0, GI, { zona: 'cemiterio' });
  joga(e, GI); ok(naZona(e, 0, 'exilio').includes(GI), 'exilada'); ok(!cemit(e).includes(GI));
});

// ── Blowfly Infestation ──
const BI = 'Blowfly Infestation';
prova(BI, 'criatura com marcador -1/-1 morre: ponho um -1/-1 na criatura alvo; sem marcador não dispara', () => {
  const e = cena({ campo: [[0, BI], [1, GB, { obj: { marc: { '-1/-1': 1 } } }], [1, SA]] });
  sai(e, objN(e, 1, GB)); resolveTudo(e, alvoN(e, SA)); igual((objN(e, 1, SA).marc as any)['-1/-1'], 1, 'Serra com -1/-1');
  const s = cena({ campo: [[0, BI], [1, GB], [1, SA]] }); sai(s, objN(s, 1, GB)); resolveTudo(s, alvoN(s, SA));
  ok(!(objN(s, 1, SA).marc as any)['-1/-1'], 'controle: sem marcador nada');
});

// ── Fell ──
prova('Fell', 'feitiço: destrói a criatura alvo', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [1, SA]], mao: [[0, 'Fell'], A] }); joga(e, 'Fell', alvoN(e, SA));
  ok(!noCampo(e, 1).includes(SA) && cemit(e, 1).includes(SA), 'destruída'); ok(cemit(e).includes('Fell'));
});

// ── Phyrexian Walker ──
prova('Phyrexian Walker', 'custa {0}: entra sem terra nenhuma; criatura artefato 0/3', () => {
  const e = cena({ mao: [[0, 'Phyrexian Walker'], A] }); joga(e, 'Phyrexian Walker'); const o = objN(e, 0, 'Phyrexian Walker');
  ok(o, 'entrou'); igual([M.poder(e, o), M.resistencia(e, o)], [0, 3]); ok(M.dadoDe(e, o).tipos.includes('Artifact') && M.dadoDe(e, o).tipos.includes('Creature'));
});

// ── Underrealm Lich ──
const UL = 'Underrealm Lich';
// a troca da compra ("If you would draw a card, instead look at the top three…") está em falta: o motor não pergunta dentro de uma substituição de compra
prova(UL, 'Pay 4 life: ganha indestrutível até o fim do turno e vira', () => {
  const e = cena({ campo: [[0, UL]], mao: [A] }); ativa(e, UL); resolveTudo(e); const o = objN(e, 0, UL);
  igual(vida(e, 0), 36); ok(M.temKw(e, o, 'indestrutivel'), 'indestrutível'); ok(o.virada, 'virou');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temKw(e, objN(e, 0, UL), 'indestrutivel'), 'acabou no fim do turno');
});

// ── Unholy Annex // Ritual Chamber ──
const UA = 'Unholy Annex', RC = 'Ritual Chamber';
const noFinal = (e: any) => { andaAte(e, 'final'); andaAte(e, 'limpeza'); };
prova('Unholy Annex // Ritual Chamber', 'Unholy Annex: no meu final compro uma; sem Demônio perco 2', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp')], mao: [[0, UA], A] }); joga(e, UA); ok(noCampo(e, 0).includes(UA));
  const m = e.jogs[0].zonas.mao.length; noFinal(e); igual(e.jogs[0].zonas.mao.length, m + 1, 'comprei'); igual([vida(e, 0), vida(e, 1)], [38, 40], 'perdi 2');
});
prova('Unholy Annex // Ritual Chamber', 'Unholy Annex: com Demônio cada oponente perde 2 e eu ganho 2', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Archfiend of Ifnir', { doente: true }]], mao: [[0, UA], A] }); joga(e, UA);
  noFinal(e); igual([vida(e, 0), vida(e, 1)], [42, 38]);
});
prova('Unholy Annex // Ritual Chamber', 'Ritual Chamber: ao destrancar cria um Demônio 6/6 preto com voar (que liga o dreno do Annex)', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, UA], A] }); joga(e, UA);
  M.avancar(e); respE(e, (o: any) => o.a === 'destrancar' && e.objs[o.id].n === UA); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1); igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [6, 6]);
  ok(M.temKw(e, f[0], 'voar'), 'voar'); ok(M.dadoDe(e, f[0]).sub.includes('Demon')); igual(M.dadoDe(e, f[0]).cores, 'B');
  noFinal(e); igual([vida(e, 0), vida(e, 1)], [42, 38], 'o Demônio liga o dreno');
});

// ── Cosmogrand Zenith ──
const CZ = 'Cosmogrand Zenith';
const duas = (modo: number) => {
  const e = cena({ campo: [[0, CZ]], mao: [[0, 'Memnite'], A, [0, 'Ornithopter']] }); const esc = (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === modo) : -1;
  joga(e, 'Memnite', esc); igual(fichas(e).length, 0, 'a primeira mágica não dispara'); ok(!(objN(e, 0, CZ).marc as any)['+1/+1']);
  joga(e, 'Ornithopter', esc); return e;
};
prova(CZ, 'segunda mágica do turno, modo 1: duas fichas 1/1 brancas Human Soldier', () => {
  const e = duas(0); const f = fichas(e); igual(f.length, 2);
  ok(f.every((o: any) => M.poder(e, o) === 1 && M.resistencia(e, o) === 1 && M.dadoDe(e, o).sub.includes('Soldier') && M.dadoDe(e, o).cores === 'W'));
});
prova(CZ, 'segunda mágica do turno, modo 2: um +1/+1 em cada criatura minha (a que disparou ainda está na pilha)', () => {
  const e = duas(1); igual(fichas(e).length, 0);
  for (const n of [CZ, 'Memnite']) igual((objN(e, 0, n).marc as any)['+1/+1'], 1, n);
  ok(!(objN(e, 0, 'Ornithopter').marc as any)['+1/+1'], 'a segunda mágica ainda estava na pilha quando o gatilho resolveu (603.3, 405.5)');
});

// ── Bribery ──
prova('Bribery', 'procura no grimório do oponente alvo uma criatura e põe no campo sob meu controle', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Island')], mao: [[0, 'Bribery'], A] }); e.por(1, SA, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' });
  joga(e, 'Bribery', ou(alvoJ(1), (p: any) => p.tipo !== 'alvo' && p.ops?.some((o: any) => o.o !== undefined && e.objs[o.o]?.n === SA) ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SA) : -1));
  const o = objN(e, 0, SA); ok(o, 'a Serra do oponente entrou do meu lado: ' + noCampo(e)); igual(o.dono, 1, 'dono segue o oponente');
  ok(!noCampo(e).includes(GB), 'o meu grimório não'); ok(cemit(e).includes('Bribery'));
});
