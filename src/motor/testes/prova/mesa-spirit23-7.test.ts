// src/motor/testes/prova/mesa-spirit23-7.test.ts — SPIRITSEER nuvem 23/12: cartas novas entre as mais jogadas do EDHREC.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O que ficou em `falta` não se testa aqui.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, ativa, conj, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears', OR = 'Ornithopter', LL = 'Llanowar Elves', A: [number, string] = [0, 'Island'];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };

// ── Ultima, Origin of Oblivion ──
const UL = 'Ultima, Origin of Oblivion';
prova(UL, 'voar; virar terreno meu por {C} dá {C} a mais (Wastes paga a Mind Stone de {2}); terreno colorido não', () => {
  const u = cena({ campo: [[0, UL]] }); ok(M.temKw(u, objN(u, 0, UL), 'voar'), 'voar');
  const c = (campo: string[]) => podeConjurar(cena({ campo: campo.map(t => [0, t]), mao: [[0, 'Mind Stone'], A] }), 'Mind Stone');
  ok(c([UL, 'Wastes']), 'Wastes dá {C}{C}'); ok(!c(['Wastes']), 'sem Ultima não'); ok(!c([UL, 'Forest']), '{G} não ganha bônus');
  const o = cena({ campo: [[1, UL], [0, 'Wastes']], mao: [[0, 'Mind Stone'], A] }); ok(!podeConjurar(o, 'Mind Stone'), 'a Ultima do oponente não ajuda');
});
prova(UL, 'ao atacar, põe um marcador de blight no terreno alvo', () => {
  const e = cena({ campo: [[0, UL, { obj: { doente: false } }], [1, 'Forest']] });
  ataca(e, [UL], alvoN(e, 'Forest', 1));
  igual((objN(e, 1, 'Forest').marc as any)?.blight, 1, 'blight'); igual(vida(e, 1), 36, '4 de dano');
});

// ── Tectonic Hazard ──
const TH = 'Tectonic Hazard';
prova(TH, '1 de dano em cada oponente e em cada criatura dele (as minhas não)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, LL], [1, LL], [1, GB]], mao: [[0, TH], A] }); joga(e, TH);
  igual(vida(e, 1), 39); igual(vida(e, 0), 40, 'eu não');
  ok(!noCampo(e, 1).includes(LL), 'Elfo do oponente morre'); ok(noCampo(e, 1).includes(GB), 'Bears aguenta 1'); ok(noCampo(e, 0).includes(LL), 'o meu Elfo fica');
});

// ── Boseiju, Who Shelters All ──
const BO = 'Boseiju, Who Shelters All';
prova(BO, 'entra virado', () => {
  const e = cena({ campo: [], mao: [[0, BO], A] }); jogaTerreno(e, BO); ok(objN(e, 0, BO).virada, 'virado');
});
prova(BO, '{T}, pague 2 de vida: {C} (com a Wastes paga a Mind Stone e custa 2 de vida)', () => {
  const b = cena({ campo: [[0, BO]], mao: [A] }); const p = pacotes(b, objN(b, 0, BO));
  ok(p.some((x: any) => x.C >= 1), 'dá {C}: ' + JSON.stringify(p));
  const e = cena({ campo: [[0, BO], [0, 'Wastes']], mao: [[0, 'Mind Stone'], A] }); joga(e, 'Mind Stone');
  ok(noCampo(e, 0).includes('Mind Stone'), 'pagou'); igual(vida(e, 0), 38, 'pagou 2 de vida');
});

// ── Semester's End ──
const SE = "Semester's End";
prova(SE, 'exila criaturas minhas alvo e no começo do próximo final elas voltam ao campo', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, GB], [1, LL]], mao: [[0, SE], A] });
  const vistos: string[] = [];
  joga(e, SE, (p: any) => { if (p.tipo === 'alvo') { if (!vistos.length) vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); const k = alvoN(e, GB, 0)(p); return k >= 0 && !e.pilha.length ? k : p.ops.findIndex((o: any) => o.a === 'pronto' || o.o === undefined && o.jog === undefined); } return -1; });
  ok(naZona(e, 0, 'exilio').includes(GB), 'exilada'); ok(!vistos.includes(LL), 'a do oponente não é alvo: ' + vistos);
  andaAte(e, 'final'); resolveTudo(e); andaAte(e, 'limpeza');
  ok(noCampo(e, 0).includes(GB), 'voltou no final');
});

// ── Shimmer Dragon ──
const SD = 'Shimmer Dragon';
prova(SD, 'voar; com quatro ou mais artefatos tem resistência a magia (com três não)', () => {
  const e = cena({ campo: [[0, SD], [0, OR], [0, OR], [0, OR], [0, OR]] }); const d = objN(e, 0, SD);
  ok(M.temKw(e, d, 'voar'), 'voar'); ok(M.temKw(e, d, 'antimagia'), 'quatro: resistência');
  const s = cena({ campo: [[0, SD], [0, OR], [0, OR], [0, OR]] }); ok(!M.temKw(s, objN(s, 0, SD), 'antimagia'), 'três: não');
});
prova(SD, 'virar dois artefatos desvirados meus: compra uma', () => {
  const e = cena({ campo: [[0, SD], [0, OR], [0, OR]], mao: [A] }); const m0 = mao(e);
  M.avancar(e); ativa(e, SD); resolveTudo(e, (p: any) => p.tipo !== 'acao' ? 0 : -1);
  igual(mao(e), m0 + 1, 'comprou'); igual(e.campo.filter((id: number) => e.objs[id].n === OR && e.objs[id].virada).length, 2, 'virou os dois');
  ok(!objN(e, 0, SD).virada, 'o Dragão não vira');
});

// ── Sword of War and Peace ──
const SW = 'Sword of War and Peace';
prova(SW, '+2/+2 e proteção contra vermelho e branco; equipar {2}', () => {
  const e = cena({ campo: [[0, SW], ...terrenos(2, 0, 'Wastes'), [0, GB]] }); equipa(e, SW, GB); const b = objN(e, 0, GB);
  igual(pt(e, b), [4, 4]); ok(M.protegeDe(e, b, { cores: 'R' }) && M.protegeDe(e, b, { cores: 'W' }), 'R e W'); ok(!M.protegeDe(e, b, { cores: 'B' }), 'não B');
});
prova(SW, 'dano de combate ao jogador: dano igual às cartas na mão dele e ganho 1 de vida por carta na minha', () => {
  const e = cena({ campo: [[0, SW], ...terrenos(2, 0, 'Wastes'), [0, GB]], mao: [[0, OR], [0, OR], [1, 'Island'], [1, 'Island'], [1, 'Island']] });
  equipa(e, SW, GB); ataca(e, [GB]);
  igual(vida(e, 1), 40 - 4 - 3, '4 de combate + 3 cartas'); igual(vida(e, 0), 42, 'duas cartas na minha mão');
});

// ── Witch-king of Angmar ──
const WK = 'Witch-king of Angmar';
prova(WK, 'voar; descartar uma carta: indestrutível até o fim do turno e vira', () => {
  const e = cena({ campo: [[0, WK]], mao: [[0, OR]] }); const w = objN(e, 0, WK); ok(M.temKw(e, w, 'voar'));
  M.avancar(e); ativa(e, WK); resolveTudo(e, (p: any) => p.tipo !== 'acao' ? 0 : -1);
  igual(mao(e), 0, 'descartou'); ok(M.temKw(e, w, 'indestrutivel'), 'indestrutível'); ok(w.virada, 'virou');
});

// ── Clifftop Lookout ──
const CL = 'Clifftop Lookout';
prova(CL, 'alcance; ao entrar revela até um terreno, põe no campo virado e o resto no fundo', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, CL], A] });
  e.por(0, GB, { zona: 'grimorio' }); e.por(0, OR, { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio; igual([e.objs[g[g.length - 1]].n, e.objs[g[g.length - 2]].n], [OR, GB], 'topo montado');
  joga(e, CL); ok(M.temKw(e, objN(e, 0, CL), 'alcance'), 'alcance');
  const w = e.campo.filter((id: number) => e.objs[id].n === 'Wastes' && e.objs[id].ctrl === 0);
  igual(w.length, 1, 'um terreno'); ok(e.objs[w[0]].virada, 'virado');
  const g2 = e.jogs[0].zonas.grimorio; igual([e.objs[g2[0]].n, e.objs[g2[1]].n].sort(), [GB, OR].sort(), 'as reveladas no fundo');
});

// ── Molten Tributary ──
const MT = 'Molten Tributary';
prova(MT, 'Ilha Montanha: entra virada; {T}: {U} ou {R}', () => {
  const e = cena({ campo: [], mao: [[0, MT], A] }); jogaTerreno(e, MT); const t = objN(e, 0, MT);
  ok(t.virada, 'virada'); igual(M.dadoDe(e, t).sub, ['Island', 'Mountain']);
  const s = cena({ campo: [[0, MT]], mao: [A] }); const p = pacotes(s, objN(s, 0, MT));
  ok(p.some((x: any) => x.U >= 1) && p.some((x: any) => x.R >= 1), JSON.stringify(p));
});

// ── Mirrorpool ──
const MP = 'Mirrorpool';
const ativaMP = (e: any, alvoTipo: string) => {   // a habilidade de Mirrorpool que mira o que está na pilha (copiar) ou no campo (ficha)
  e.perg = null!; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === MP);
  ok(ops.length, 'Mirrorpool sem habilidade: ' + JSON.stringify(e.perg.ops).slice(0, 300)); return ops;
};
prova(MP, 'entra virada; {T}: {C}', () => {
  const e = cena({ campo: [], mao: [[0, MP], A] }); jogaTerreno(e, MP); ok(objN(e, 0, MP).virada);
  const s = cena({ campo: [[0, MP]], mao: [A] }); ok(pacotes(s, objN(s, 0, MP)).some((x: any) => x.C >= 1));
});
prova(MP, '{2}{C}, {T}, sacrificar: copia meu instantâneo (Lightning Bolt vira 6 de dano)', () => {
  const e = cena({ campo: [[0, MP], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Lightning Bolt'], A] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, Math.max(0, alvoJ(1)(e.perg)));
  ok(e.pilha.length === 1, 'Bolt na pilha'); ativaMP(e, 'pilha'); ativa(e, MP, 0);
  resolveTudo(e, ou(alvoN(e, 'Lightning Bolt'), alvoJ(1), (p: any) => p.tipo === 'talvez' ? 0 : -1));
  igual(vida(e, 1), 34, 'dois Bolts'); ok(naZona(e, 0, 'cemiterio').includes(MP), 'sacrificada');
});
prova(MP, '{4}{C}, {T}, sacrificar: ficha cópia de uma criatura minha', () => {
  const e = cena({ campo: [[0, MP], ...terrenos(5, 0, 'Wastes'), [0, GB], [1, LL]], mao: [A] });
  const ops = ativaMP(e, 'campo'); ativa(e, MP, ops.length - 1); resolveTudo(e, alvoN(e, GB, 0));
  const bs = e.campo.filter((id: number) => e.objs[id].n === GB && e.objs[id].ctrl === 0);
  igual(bs.length, 2, 'dois Bears'); ok(bs.some((id: number) => e.objs[id].ficha), 'um é ficha'); ok(naZona(e, 0, 'cemiterio').includes(MP), 'sacrificada');
});
