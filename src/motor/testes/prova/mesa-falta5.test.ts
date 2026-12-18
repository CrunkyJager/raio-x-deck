// src/motor/testes/prova/mesa-falta5.test.ts — 18/12: cartas que leem de onde veio a mana (Tesouro, criatura).
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, objN, terrenos, conj, mana, noCampo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'], URSO = 'Grizzly Bears', GIG = 'Hill Giant', LB = 'Lightning Bolt';
const tesouro = (e: any, n: number, j = 0) => { for (let i = 0; i < n; i++) M.criarFicha(e, j, { nome: 'Treasure' } as any); };
const nTes = (e: any) => noCampo(e, 0).filter((n: string) => n === 'Treasure').length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const noOp = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
const sim = (p: any) => p.tipo === 'alvo' ? noOp(p) : p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'conjurar');

// ───────── Rain of Riches
const RR = 'Rain of Riches';
const chuva = (campo: any[], tes: number, mao: any[]) => { const e = cena({ campo: [[0, RR], ...campo], mao: [...mao, A] }); tesouro(e, tes); e.por(0, 'Memnite', { zona: 'grimorio' }); return e; };
prova(RR, 'ao entrar cria dois Tesouros', () => {
  const e = cena({ campo: terrenos(5), mao: [[0, RR], A] }); conj(e, RR); resolveTudo(e); igual(nTes(e), 2);
});
prova(RR, 'mágica paga com um Tesouro tem cascata: acha o Memnite e conjura de graça', () => {
  const e = chuva(terrenos(3), 1, [[0, GIG]]); conj(e, GIG); resolveTudo(e, sim); igual(nTes(e), 0); ok(noCampo(e, 0).includes(GIG)); ok(noCampo(e, 0).includes('Memnite'));
});
prova(RR, 'paga só com terrenos não tem cascata', () => {
  const e = chuva(terrenos(4), 0, [[0, GIG]]); conj(e, GIG); resolveTudo(e, sim); ok(noCampo(e, 0).includes(GIG)); ok(!noCampo(e, 0).includes('Memnite'));
});
prova(RR, 'a primeira com Tesouro do turno, mesmo depois de outra paga com terreno', () => {
  const e = chuva(terrenos(1), 1, [[0, LB], [0, LB]]); conj(e, LB); resolveTudo(e, sim); ok(!noCampo(e, 0).includes('Memnite')); igual(nTes(e), 1);
  conj(e, LB); resolveTudo(e, sim); igual(nTes(e), 0); ok(noCampo(e, 0).includes('Memnite'));
});
prova(RR, 'a segunda paga com Tesouro no mesmo turno não tem cascata; no turno seguinte volta a ter', () => {
  const e = chuva([], 3, [[0, LB], [0, LB], [0, LB]]); conj(e, LB); resolveTudo(e, sim); ok(noCampo(e, 0).includes('Memnite'));
  e.por(0, 'Ornithopter', { zona: 'grimorio' }); conj(e, LB); resolveTudo(e, sim); igual(nTes(e), 1); ok(!noCampo(e, 0).includes('Ornithopter'));
  e.turno.n += 1; conj(e, LB); resolveTudo(e, sim); igual(nTes(e), 0); ok(noCampo(e, 0).includes('Ornithopter'));
});
prova(RR, 'Tesouro sacrificado antes, com a mana já na reserva, também conta', () => {
  const e = chuva(terrenos(3), 1, [[0, GIG]]); M.avancar(e); mana(e, 'Treasure'); for (let g = 0; e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, 0);
  igual(nTes(e), 0); conj(e, GIG); resolveTudo(e, sim); ok(noCampo(e, 0).includes('Memnite'));
});
prova(RR, 'Tesouro gasto numa mágica do oponente não dá nada', () => {
  const e = cena({ campo: [[1, RR], ...terrenos(3)], mao: [[0, GIG], A] }); tesouro(e, 1); e.por(0, 'Memnite', { zona: 'grimorio' }); conj(e, GIG); resolveTudo(e, sim); ok(noCampo(e, 0).includes(GIG)); ok(!noCampo(e, 0).includes('Memnite'));
});

// ───────── Alchemist's Talent
const AT = "Alchemist's Talent";
const talento = (nivel: number, campo: any[], tes: number, mao: any[], jogs = 2) => { const e = cena({ jogs, campo: [[0, AT], ...campo], mao: [...mao, A] }); objN(e, 0, AT).nivel = nivel; e.vCamada = (e.vCamada || 0) + 1; tesouro(e, tes); return e; };
prova(AT, 'ao entrar cria dois Tesouros virados', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, AT], A] }); conj(e, AT); resolveTudo(e); igual(nTes(e), 2); ok(e.campo.filter((i: number) => e.objs[i].n === 'Treasure').every((i: number) => e.objs[i].virada));
});
prova(AT, 'nível 3: Hill Giant (4) pago com Tesouro causa 4 a cada oponente', () => {
  const e = talento(3, terrenos(3), 1, [[0, GIG]], 3); const v = [0, 1, 2].map(j => vida(e, j)); conj(e, GIG); resolveTudo(e); igual([0, 1, 2].map(j => v[j] - vida(e, j)), [0, 4, 4]);
});
prova(AT, 'nível 3: só com terrenos não causa dano; no nível 2, com Tesouro, também não', () => {
  const e = talento(3, terrenos(4), 0, [[0, GIG]]); const v = vida(e, 1); conj(e, GIG); resolveTudo(e); igual(vida(e, 1), v);
  const f = talento(2, terrenos(3), 1, [[0, GIG]]); const w = vida(f, 1); conj(f, GIG); resolveTudo(f); igual(vida(f, 1), w); igual(nTes(f), 0);
});
prova(AT, 'nível 2: cada Tesouro dá duas manas, dois Tesouros pagam um Hill Giant', () => {
  const e = talento(2, [], 2, [[0, GIG]]); conj(e, GIG); resolveTudo(e); igual(nTes(e), 0); ok(noCampo(e, 0).includes(GIG));
});
prova(AT, 'nível 3: a mana que sobrou do Tesouro conta na mágica seguinte', () => {
  const e = talento(3, [], 1, [[0, LB], [0, LB]]); const v = vida(e, 1); conj(e, LB); resolveTudo(e, noOp); igual(v - vida(e, 1), 4); igual(nTes(e), 0);
  conj(e, LB); resolveTudo(e, noOp); igual(v - vida(e, 1), 8);
});

// ───────── Inga and Esika
const IE = 'Inga and Esika';
const inga = (campo: any[], mao: any[]) => cena({ campo: [[0, IE], ...campo], mao: [...mao, A] });
const ursos = (n: number): any[] => Array.from({ length: n }, () => [0, URSO]);
const comprou = (e: any, n: string) => { const m = naZona(e, 0, 'mao').length; conj(e, n); resolveTudo(e); return naZona(e, 0, 'mao').length - (m - 1); };
prova(IE, 'criatura paga com quatro manas de criaturas: compra uma carta', () => {
  const e = inga(ursos(3), [[0, GIG]]); igual(comprou(e, GIG), 1); ok(noCampo(e, 0).includes(GIG));
});
prova(IE, 'três de criatura e uma de terreno ainda compra; duas e duas não', () => {
  igual(comprou(inga([...ursos(2), ...terrenos(1)], [[0, GIG]]), GIG), 1);
  igual(comprou(inga([...ursos(1), ...terrenos(2)], [[0, GIG]]), GIG), 0);
});
prova(IE, 'a mana das criaturas não paga mágica que não é de criatura', () => {
  const e = inga(ursos(3), [[0, LB]]); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB));
});
prova(IE, 'mágica de criatura paga só com terrenos não compra', () => {
  const e = inga(terrenos(4), [[0, GIG]]); e.campo.forEach((i: number) => { if (e.objs[i].n === IE) e.objs[i].virada = true; }); igual(comprou(e, GIG), 0);
});
prova(IE, 'as suas criaturas têm vigilância', () => {
  const e = inga(ursos(1), []); ok(M.temKw(e, objN(e, 0, URSO), 'vigilancia')); ok(M.temKw(e, objN(e, 0, IE), 'vigilancia'));
});
