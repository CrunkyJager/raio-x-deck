// src/motor/testes/prova/mesa-spirit23-2.test.ts — SPIRITSEER nuvem 23/12: cartas novas pedidas pelos jogadores
// (split, aftermath, modal e uma de artesanato). Cada caso joga a carta no motor e confere pelo Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, podeConjurar } from './ajuda';

/** conjura a face da carta (split: 'esq' = esquerda, 0 = direita; modal: undefined = frente) e resolve */
const jogaFace = (e: any, n: string, face: any, f = (_p: any) => -1) => {
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f);
};
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const facesDe = (e: any, n: string, zona: string) => (e.perg?.ops || []).filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona).map((o: any) => o.face ?? null);
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const FO = 'Forest', PL = 'Plains', SW = 'Swamp', IS = 'Island', MO = 'Mountain';

// ── Sunbird Standard // Sunbird Effigy (artesanato fica em falta) ──
const SS = 'Sunbird Standard';
prova(SS, '{T}: Add one mana of any color (paga o {G} do Urso só com Wastes + o Standard)', () => {
  const e = cena({ campo: [[0, SS], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] });
  ok(podeConjurar(e, 'Grizzly Bears'), 'o Standard dá o verde');
  const s = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] });
  ok(!podeConjurar(s, 'Grizzly Bears'), 'controle: sem ele não há verde');
});

// ── Supply // Demand ──
const SU = 'Supply';
prova(SU, 'Supply {X}{G}{W}: Create X 1/1 green Saproling creature tokens (X = 3)', () => {
  const e = cena({ campo: [...terrenos(1, 0, FO), ...terrenos(1, 0, PL), ...terrenos(3, 0, 'Wastes')], mao: [[0, SU]] });
  jogaFace(e, SU, 'esq', (p: any) => p.tipo === 'x' ? 0 : -1);
  const f = fichas(e); igual(f.length, 3, 'três fichas');
  ok(f.every((o: any) => o.n.includes('Saproling') || (M.dadoDe(e, o).sub || []).includes('Saproling')), 'Saprolings');
  ok(f.every((o: any) => M.poder(e, o) === 1 && M.resistencia(e, o) === 1), '1/1');
  ok(naZona(e, 0, 'cemiterio').includes(SU), 'vai para o cemitério');
});
prova(SU, 'Demand {1}{W}{U}: Search your library for a multicolored card, put it into your hand (a monocolorida não serve)', () => {
  const e = cena({ campo: [...terrenos(1, 0, PL), ...terrenos(1, 0, IS), ...terrenos(1, 0, 'Wastes'), [0, 'Abrupt Decay', { zona: 'grimorio' }], [0, 'Murder', { zona: 'grimorio' }]], mao: [[0, SU]] });
  let viu: string[] = [];
  jogaFace(e, SU, 0, (p: any) => { if (p.ops?.some((o: any) => o.o !== undefined || o.id !== undefined)) viu = p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n).filter(Boolean); const k = p.ops?.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Abrupt Decay'); return k ?? -1; });
  ok(naZona(e, 0, 'mao').includes('Abrupt Decay'), 'Abrupt Decay na mão');
  ok(!viu.includes('Murder'), 'Murder (só preta) não era opção');
  ok(naZona(e, 0, 'grimorio').includes('Murder'), 'Murder fica no grimório');
});

// ── Rush of Inspiration // Crackling Falls (a energia do descarte fica em falta) ──
const RI = 'Rush of Inspiration';
prova(RI, 'Crackling Falls: This land enters tapped. {T}: Add {U} or {R}', () => {
  const e = cena({ mao: [[0, RI]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === RI && o.face === 0); resolveTudo(e);
  const t = objN(e, 0, RI); ok(t, 'no campo como terreno'); ok(t.virada, 'entra virada');
  const s = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Lightning Bolt']] }); ok(!podeConjurar(s, 'Lightning Bolt'), 'controle: Wastes não paga {R}');
  const r = cena({ mao: [[0, 'Lightning Bolt'], [0, RI]] }); M.avancar(r);
  respE(r, (o: any) => o.a === 'terreno' && r.objs[o.id].n === RI && o.face === 0); resolveTudo(r);
  objN(r, 0, RI).virada = false; ok(podeConjurar(r, 'Lightning Bolt'), 'desvirada: paga {R}');
  const u = cena({ mao: [[0, 'Opt'], [0, RI]] }); M.avancar(u);
  respE(u, (o: any) => o.a === 'terreno' && u.objs[o.id].n === RI && o.face === 0); resolveTudo(u);
  objN(u, 0, RI).virada = false; ok(podeConjurar(u, 'Opt'), 'desvirada: paga {U}');
});

// ── Spite // Malice ──
const SP = 'Spite';
prova(SP, 'Spite {3}{U}: Counter target noncreature spell (anula o Lightning Bolt na pilha)', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS), ...terrenos(1, 0, MO)], mao: [[0, SP], [0, 'Lightning Bolt']] }); const v = e.jogs[1].vida;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, e.perg.tipo === 'alvo' ? e.perg.ops.findIndex((o: any) => o.jog === 1) : M.agenteBasico()(e, e.perg));
  ok(e.pilha.length === 1, 'Bolt na pilha');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SP && o.face === 'esq');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt') : -1);
  igual(e.jogs[1].vida, v, 'não levou os 3'); ok(naZona(e, 0, 'cemiterio').includes('Lightning Bolt'), 'Bolt anulado');
});
prova(SP, 'Spite: noncreature — mágica de criatura na pilha não é alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(4, 0, IS)], mao: [[0, 'Grizzly Bears'], [0, SP]] });
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'), (x: any) => x.pilha.length > 0);
  for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, M.agenteBasico()(e, e.perg), (x: any) => x.pilha.length > 0);
  ok(e.pilha.length === 1 && e.objs[e.pilha[0]].n === 'Grizzly Bears', 'Urso na pilha');
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SP && o.face === 'esq'), 'Spite não aparece com só criatura na pilha');
});
prova(SP, 'Malice {3}{B}: Destroy target nonblack creature (a preta não é alvo)', () => {
  const e = cena({ campo: [...terrenos(4, 0, SW), [1, 'Grizzly Bears'], [1, 'Vampire Nighthawk']], mao: [[0, SP]] });
  M.avancar(e); let ops: string[] = [];
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SP && o.face === 0);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears'); } return -1; });
  ok(!ops.includes('Vampire Nighthawk'), 'Nighthawk (preta) não é opção'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'Urso destruído');
  ok(noCampo(e, 1).includes('Vampire Nighthawk'));
});

// ── Spring // Mind (aftermath) ──
const SR = 'Spring';
prova(SR, 'Spring {2}{G}: busca terreno básico e põe no campo virado; da mão só Spring', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, SR]] }); M.avancar(e);
  igual(facesDe(e, SR, 'mao'), ['esq'], 'da mão: só Spring');
  const n0 = e.campo.length; jogaFace(e, SR, 'esq');
  igual(e.campo.length, n0 + 1, 'um terreno a mais'); const t = e.objs[e.campo[e.campo.length - 1]];
  ok(M.dadoDe(e, t).tipos.includes('Land'), 'é terreno'); ok(t.virada, 'virado'); ok(naZona(e, 0, 'cemiterio').includes(SR));
});
prova(SR, 'Mind {4}{U}{U} (aftermath): só do cemitério, compra 2 e vai para o exílio', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, 'Wastes'), [0, SR, { zona: 'cemiterio' }]] }); M.avancar(e);
  ok(facesDe(e, SR, 'cemiterio').includes(0), 'Mind do cemitério');
  const m0 = mao(e); jogaFace(e, SR, 0); igual(mao(e) - m0, 2, 'comprou 2'); ok(naZona(e, 0, 'exilio').includes(SR), 'exilada');
});

// ── Start // Finish ──
const ST = 'Start';
prova(ST, 'Start {2}{W}: Create two 1/1 white Warrior creature tokens with vigilance', () => {
  const e = cena({ campo: terrenos(3, 0, PL), mao: [[0, ST]] }); jogaFace(e, ST, 'esq');
  const f = fichas(e); igual(f.length, 2); ok(f.every((o: any) => M.poder(e, o) === 1 && M.resistencia(e, o) === 1), '1/1');
  ok(f.every((o: any) => M.temKw(e, o, 'vigilancia')), 'vigilância');
});
prova(ST, 'Finish {2}{B} (aftermath): sacrifique uma criatura como custo adicional; destrói a criatura alvo; exílio', () => {
  const e = cena({ campo: [...terrenos(3, 0, SW), [0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, ST, { zona: 'cemiterio' }]] });
  jogaFace(e, ST, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1);
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Urso sacrificado'); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Gigante destruído');
  ok(naZona(e, 0, 'exilio').includes(ST), 'exilada');
  const s = cena({ campo: [...terrenos(3, 0, SW), [1, 'Hill Giant'], [0, ST, { zona: 'cemiterio' }]] }); M.avancar(s);
  ok(!facesDe(s, ST, 'cemiterio').includes(0), 'controle: sem criatura para sacrificar não conjura');
});

// ── Revival // Revenge ──
const RV = 'Revival';
prova(RV, 'Revival {W/B}{W/B}: devolve criatura de VM 3 ou menos do seu cemitério ao campo (a de VM 4 não)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, 'Grizzly Bears', { zona: 'cemiterio' }], [0, 'Serra Angel', { zona: 'cemiterio' }]], mao: [[0, RV]] });
  let ops: string[] = [];
  jogaFace(e, RV, 'esq', (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears'); } return -1; });
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso no campo'); ok(!ops.includes('Serra Angel'), 'Serra (VM 5) não é alvo');
});
prova(RV, 'Revenge {4}{W}{B}: Double your life total. Target opponent loses half their life, rounded up (40→80; 21→10)', () => {
  const e = cena({ campo: [...terrenos(1, 0, PL), ...terrenos(1, 0, SW), ...terrenos(4, 0, 'Wastes')], mao: [[0, RV]] });
  e.jogs[1].vida = 21; jogaFace(e, RV, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[0].vida, 80, 'dobrou'); igual(e.jogs[1].vida, 10, 'perdeu 11 (metade de 21 arredondada para cima)');
});

// ── Road // Ruin ──
const RD = 'Road';
prova(RD, 'Road {2}{G}: busca terreno básico virado (instantânea)', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, RD]] }); const n0 = e.campo.length; jogaFace(e, RD, 'esq');
  igual(e.campo.length, n0 + 1); const t = e.objs[e.campo[e.campo.length - 1]]; ok(M.dadoDe(e, t).tipos.includes('Land')); ok(t.virada, 'virado');
});
prova(RD, 'Ruin {1}{R}{R} (aftermath): dano à criatura alvo igual ao nº de terrenos que você controla (5 terrenos matam o 3/3; 3 terrenos não matam a 4/4)', () => {
  const e = cena({ campo: [...terrenos(2, 0, MO), ...terrenos(3, 0, 'Wastes'), [1, 'Hill Giant'], [0, RD, { zona: 'cemiterio' }]] });
  jogaFace(e, RD, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1);
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), '5 de dano mata o 3/3'); ok(naZona(e, 0, 'exilio').includes(RD), 'exilada');
  const s = cena({ campo: [...terrenos(3, 0, MO), [1, 'Serra Angel'], [0, RD, { zona: 'cemiterio' }]] });
  jogaFace(s, RD, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && s.objs[o.o].n === 'Serra Angel') : -1);
  ok(noCampo(s, 1).includes('Serra Angel'), '3 terrenos = 3 de dano: a 4/4 fica'); igual(objN(s, 1, 'Serra Angel').dano, 3, 'marcou 3');
});

// ── Rough // Tumble ──
const RO = 'Rough';
prova(RO, 'Rough {1}{R}: 2 de dano a cada criatura sem voar (o Urso morre, a Serra não)', () => {
  const e = cena({ campo: [...terrenos(2, 0, MO), [1, 'Grizzly Bears'], [1, 'Serra Angel'], [0, 'Llanowar Elves']], mao: [[0, RO]] }); jogaFace(e, RO, 'esq');
  ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears')); ok(naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'a minha também');
  ok(noCampo(e, 1).includes('Serra Angel')); igual(objN(e, 1, 'Serra Angel').dano || 0, 0, 'voadora sem dano');
});
prova(RO, 'Tumble {5}{R}: 6 de dano a cada criatura com voar (a Serra morre, o Urso não)', () => {
  const e = cena({ campo: [...terrenos(6, 0, MO), [1, 'Grizzly Bears'], [1, 'Serra Angel']], mao: [[0, RO]] }); jogaFace(e, RO, 0);
  ok(naZona(e, 1, 'cemiterio').includes('Serra Angel')); ok(noCampo(e, 1).includes('Grizzly Bears')); igual(objN(e, 1, 'Grizzly Bears').dano || 0, 0);
});

// ── Push // Pull ──
const PU = 'Push';
prova(PU, 'Push {1}{W/B}: Destroy target tapped creature (a desvirada não é alvo)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, PU]] });
  objN(e, 1, 'Hill Giant').virada = true; let ops: string[] = [];
  jogaFace(e, PU, 'esq', (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant'); } return -1; });
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant')); ok(!ops.includes('Grizzly Bears'), 'desvirado não é alvo');
});
prova(PU, 'Pull {4}{B/R}{B/R}: até duas criaturas de UM cemitério ao campo sob seu controle, com pressa; sacrificadas no próximo final', () => {
  const e = cena({ campo: [...terrenos(6, 0, SW), [1, 'Grizzly Bears', { zona: 'cemiterio' }], [1, 'Hill Giant', { zona: 'cemiterio' }], [0, 'Llanowar Elves', { zona: 'cemiterio' }]], mao: [[0, PU]] });
  const vistos: string[][] = [];
  jogaFace(e, PU, 0, (p: any) => {
    if (p.tipo !== 'alvo') return -1;
    vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n));
    const k = p.ops.findIndex((o: any) => o.o !== undefined && (e.objs[o.o].n === 'Grizzly Bears' || e.objs[o.o].n === 'Hill Giant'));
    return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto');
  });
  ok(vistos.length >= 2 && !vistos[1].includes('Llanowar Elves'), 'o segundo alvo é do mesmo cemitério: ' + JSON.stringify(vistos));
  const c = noCampo(e, 0); ok(c.includes('Grizzly Bears') && c.includes('Hill Giant'), 'os dois sob meu controle');
  ok(M.temKw(e, objN(e, 0, 'Hill Giant'), 'pressa'), 'pressa');
  andaAte(e, 'limpeza');
  ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears') && naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'sacrificadas: voltam ao cemitério do dono');
});
