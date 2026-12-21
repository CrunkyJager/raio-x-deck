// src/motor/testes/prova/mesa-lider2112b.test.ts — consertos do líder em 21/12 (2ª leva). Esperado: Oracle.
// Família: "perde <palavra-chave> até o fim do turno" por habilidade ativada; caminhada com tipo tira só a daquele terreno.
import { prova, cena, M, ok, igual, objN, ativa, resolveTudo } from './ajuda';
const UR = 'Urborg', HH = 'Hammerheim', SHE = 'Sheoldred, Whispering One', SEL = 'Cold-Eyed Selkie', WK = 'White Knight';
const tem = (e: any, n: string, k: string, tipo?: string) => M.kwDe(e, objN(e, 1, n)).some((x: any) => x.k === k && (!tipo || x.tipo === tipo));
const usa = (e: any, terra: string, alvo: string, modo?: number) => {
  ativa(e, terra, 0);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === modo)
    : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo) : -1);
};

// Urborg: "{T}: Target creature loses first strike or swampwalk until end of turn."
prova(UR, 'modo caminhada no pântano: a Sheoldred perde swampwalk', () => {
  const e = cena({ campo: [[0, UR], [1, SHE]] }); ok(tem(e, SHE, 'caminhadaTerreno', 'Swamp'), 'tinha');
  usa(e, UR, SHE, 1); ok(!tem(e, SHE, 'caminhadaTerreno', 'Swamp'), 'perdeu'); ok(objN(e, 0, UR).virada, 'Urborg virou');
});
prova(UR, 'tira só a do pântano: a Selkie (islandwalk) continua com a dela', () => {
  const e = cena({ campo: [[0, UR], [1, SEL]] }); usa(e, UR, SEL, 1); ok(tem(e, SEL, 'caminhadaTerreno', 'Island'), 'islandwalk fica');
});
prova(UR, 'modo primeiro ataque: o White Knight perde primeiro ataque e mantém o resto', () => {
  const e = cena({ campo: [[0, UR], [1, WK]] }); ok(tem(e, WK, 'primeiroAtaque'), 'tinha');
  usa(e, UR, WK, 0); ok(!tem(e, WK, 'primeiroAtaque'), 'perdeu'); ok(tem(e, WK, 'protecao'), 'proteção fica');
});
// Hammerheim: "{T}: Target creature loses all landwalk abilities until end of turn."
prova(HH, 'tira todas as caminhadas: Selkie sem islandwalk, Sheoldred sem swampwalk', () => {
  const e = cena({ campo: [[0, HH], [1, SEL]] }); usa(e, HH, SEL); ok(!tem(e, SEL, 'caminhadaTerreno'), 'Selkie');
  const f = cena({ campo: [[0, HH], [1, SHE]] }); usa(f, HH, SHE); ok(!tem(f, SHE, 'caminhadaTerreno'), 'Sheoldred');
});

// Mu Yanling, Sky Dancer +2: "Until your next turn, up to one target creature gets -2/-0 and loses flying."
const MU = 'Mu Yanling, Sky Dancer', SD = 'Serra Angel';
prova(MU, '+2: a Serra Angel fica 2/4 sem voar até o seu próximo turno', () => {
  const e = cena({ campo: [[0, MU], [1, SD]] }); ativa(e, MU, 0);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SD) : -1);
  igual(M.poder(e, objN(e, 1, SD)), 2, '−2/−0'); ok(!tem(e, SD, 'voar'), 'perdeu voar');
  igual((objN(e, 0, MU) as any).marc.loyalty, 4, 'lealdade 2 + 2');
});
