// src/motor/testes/prova/banco30.test.ts — T69: cartas mais frequentes do banco de 30 decks (ferramentas/calibra/banco.json).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, podeConjurar } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const T = (n: number, t: string) => terrenos(n, 0, t);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const fonte = (e: any, o: any) => { o.virada = false; return M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pagar = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoPagar = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const oponenteConjura = (e: any, nome: string) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// terrenos de choque: pagar 2 → desvirado; não pagar → virado
for (const t of ['Temple Garden', 'Breeding Pool', 'Watery Grave', 'Steam Vents', 'Hallowed Fountain'])
  prova(t, 'pode pagar 2 de vida para entrar desvirado; senão entra virado', () => {
    const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t, pagar); ok(!o.virada && e.jogs[0].vida === 38, 'pagou');
    const f = cena({ mao: [[0, t]] }); const u = jogaTerreno(f, t, naoPagar); ok(u.virada && f.jogs[0].vida === 40, 'não pagou');
  });
// fetches: {T}, 1 de vida, sacrifica: busca terreno com o tipo e põe desvirado
for (const [t, pede] of [['Windswept Heath', 'Forest'], ['Arid Mesa', 'Mountain'], ['Wooded Foothills', 'Forest'], ['Polluted Delta', 'Island'], ['Misty Rainforest', 'Island'], ['Verdant Catacombs', 'Swamp']] as const)
  prova(t, '{T}, 1 de vida, sacrifica: busca terreno do tipo e põe no campo', () => {
    const e = cena({ campo: [[0, t]], mao: [[0, 'Plains']] }); e.por(0, pede, { zona: 'grimorio' });
    M.avancar(e); ativa(e, t); resolveTudo(e); igual(noCampo(e, 0), [pede]); igual(e.jogs[0].vida, 39); ok(!objN(e, 0, pede).virada, 'desvirado');
  });
// "entra virado a menos que você controle X ou Y"
for (const [t, tem] of [['Sunpetal Grove', 'Plains'], ['Hinterland Harbor', 'Island'], ['Sulfur Falls', 'Mountain'], ['Drowned Catacomb', 'Swamp']] as const)
  prova(t, 'entra virado a menos que você controle um dos dois tipos básicos', () => {
    const e = cena({ mao: [[0, t]] }); ok(jogaTerreno(e, t).virada, 'virado'); const f = cena({ campo: T(1, tem), mao: [[0, t]] }); ok(!jogaTerreno(f, t).virada, 'desvirado');
  });
for (const t of ['Jungle Shrine', 'Jetmir\'s Garden'])
  prova(t, 'entra virado; três cores', () => { const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(o.virada, 'virado'); igual(fonte(e, o).pacotes.length, 3); });
prova('Bountiful Promenade', 'entra virado a menos que 2+ oponentes', () => {
  const e = cena({ mao: [[0, 'Bountiful Promenade']] }); ok(jogaTerreno(e, 'Bountiful Promenade').virada, 'virado');
  const f = cena({ jogs: 3, mao: [[0, 'Bountiful Promenade']] }); ok(!jogaTerreno(f, 'Bountiful Promenade').virada, 'desvirado');
});
prova('Fortified Village', 'revela Floresta ou Planície da mão para entrar desvirado', () => {
  const e = cena({ mao: [[0, 'Fortified Village']] }); ok(jogaTerreno(e, 'Fortified Village', sim).virada, 'virado');
  const f = cena({ mao: [[0, 'Fortified Village'], [0, 'Forest']] }); ok(!jogaTerreno(f, 'Fortified Village', sim).virada, 'desvirado');
});
prova('Evolving Wilds', '{T}, sacrifica: busca básico e põe virado', () => {
  const e = cena({ campo: [[0, 'Evolving Wilds']], mao: [[0, 'Forest']] }); M.avancar(e); ativa(e, 'Evolving Wilds'); resolveTudo(e);
  igual(noCampo(e, 0).length, 1); ok(e.objs[e.campo[0]].virada && e.objs[e.campo[0]].n !== 'Evolving Wilds', 'básico virado');
});
reprovada('Battlefield Forge', '{T}: {R}/{W} com 1 de dano (paga um Lightning Bolt)', 'fonte de mana com efeito extra (dano) não entra no pagamento (família Talisman/Karplusan)', () => {
  const e = cena({ campo: [[0, 'Battlefield Forge']], mao: [[0, 'Lightning Bolt']] }); ok(podeConjurar(e, 'Lightning Bolt'), 'R');
});
prova('Birds of Paradise', 'voar; {T}: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Birds of Paradise']] }); const b = objN(e, 0, 'Birds of Paradise'); ok(M.temKw(e, b, 'voar'), 'voa'); igual(fonte(e, b).pacotes.length, 5);
});
prova('Chromatic Lantern', '{T}: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Chromatic Lantern']] }); igual(fonte(e, objN(e, 0, 'Chromatic Lantern')).pacotes.length, 5);
});
reprovada('Chromatic Lantern', 'seus terrenos têm "{T}: uma mana de qualquer cor"', 'a habilidade de mana dada aos terrenos não aparece em fontesDeMana (o Wastes só dá {C}; família Rishkar/Tyvar)', () => {
  const e = cena({ campo: [[0, 'Chromatic Lantern'], [0, 'Wastes']] }); igual(fonte(e, objN(e, 0, 'Wastes')).pacotes.length >= 5, true);
});
prova('Counterspell', 'anula mágica alvo', () => {
  const e = cena({ campo: T(2, 'Island'), mao: [[0, 'Counterspell']] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e); igual([mao(e, 1), naZona(e, 1, 'cemiterio')], [0, ['Brainstorm']]);
});
prova("An Offer You Can't Refuse", 'anula mágica não-criatura; o dono dela ganha 2 Tesouros', () => {
  const e = cena({ campo: T(1, 'Island'), mao: [[0, "An Offer You Can't Refuse"]] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "An Offer You Can't Refuse"); resolveTudo(e); igual([mao(e, 1), fichas(e, 1).length], [0, 2]);
});
prova('Cyclonic Rift', 'devolve permanente não-terreno alvo que você não controla à mão', () => {
  const e = cena({ campo: T(2, 'Island'), mao: [[0, 'Cyclonic Rift']] }); e.por(1, 'Sol Ring'); joga(e, 'Cyclonic Rift', alvoN(e, 'Sol Ring')); igual(naZona(e, 1, 'mao'), ['Sol Ring']);
});
prova('Smothering Tithe', 'oponente compra: se não pagar {2}, você cria Tesouro', () => {
  const e = cena({ campo: [[0, 'Smothering Tithe']], mao: [[0, 'Forest']] }); e.turno.ativo = 1; e.turno.passo = 'manutencao';
  andaAte(e, 'principal1'); ok(fichas(e).length >= 1, 'Tesouro quando o oponente comprou sem mana para pagar');
});
prova('Three Visits', 'busca uma Floresta e põe no campo', () => {
  const e = cena({ campo: T(2, 'Forest'), mao: [[0, 'Three Visits']] }); e.por(0, 'Forest', { zona: 'grimorio' }); joga(e, 'Three Visits'); igual(noCampo(e, 0).length, 3);
});
prova("Kodama's Reach", 'busca 2 básicos: um virado no campo e outro na mão', () => {
  const e = cena({ campo: T(3, 'Forest'), mao: [[0, "Kodama's Reach"]] }); joga(e, "Kodama's Reach"); igual([noCampo(e, 0).length, mao(e)], [4, 1]);
});
prova('Reanimate', 'põe criatura de um cemitério no campo sob seu controle; perde vida = VM', () => {
  const e = cena({ campo: T(1, 'Swamp'), mao: [[0, 'Reanimate']] }); e.por(1, 'Colossal Dreadmaw', { zona: 'cemiterio' });
  joga(e, 'Reanimate', alvoN(e, 'Colossal Dreadmaw')); ok(noCampo(e, 0).includes('Colossal Dreadmaw'), 'roubou'); igual(e.jogs[0].vida, 34);
});
prova("Akroma's Will", 'modo: suas criaturas ganham voar, vigilância e golpe duplo', () => {
  const e = cena({ campo: [...T(4, 'Plains'), [0, 'Grizzly Bears']], mao: [[0, "Akroma's Will"]] }); joga(e, "Akroma's Will", (p: any) => p.tipo === 'modo' ? 0 : -1);
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'voar') && M.temKw(e, b, 'golpeDuplo'), 'kw');
});
prova('Flawless Maneuver', 'suas criaturas ganham indestrutível; grátis com comandante', () => {
  const e = cena({ cmd: ['Edgar Markov'], campo: [[0, 'Grizzly Bears']], mao: [[0, 'Flawless Maneuver']] }); const g = e.por(0, 'Edgar Markov'); g.cmd = true;
  ok(podeConjurar(e, 'Flawless Maneuver'), 'grátis com comandante'); joga(e, 'Flawless Maneuver'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'indestrutivel'), 'indestrutível');
});
prova('Generous Gift', 'destrói permanente alvo; o controlador ganha Elefante 3/3', () => {
  const e = cena({ campo: T(3, 'Plains'), mao: [[0, 'Generous Gift']] }); e.por(1, 'Sol Ring'); joga(e, 'Generous Gift', alvoN(e, 'Sol Ring'));
  igual(naZona(e, 1, 'cemiterio'), ['Sol Ring']); igual(fichas(e, 1).length, 1);
});
