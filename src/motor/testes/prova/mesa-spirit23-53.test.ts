// src/motor/testes/prova/mesa-spirit23-53.test.ts — SPIRITSEER nuvem 23/12: cartas novas das mais jogadas (EDHREC), lote 53.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, mais1, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', IS = 'Island', FO = 'Forest';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const veneno = (e: any, j: number) => { const m = /"(poison|veneno)":(\d+)/.exec(JSON.stringify(e.jogs[j])); return m ? +m[2] : 0; };
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const ataca = (e: any, ns: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const noCemi = (e: any, n: string, k: number, j = 0) => { for (let i = 0; i < k; i++) e.por(j, n, { zona: 'cemiterio' }); };
/** o oponente conjura `nome` no turno dele e eu fico com a prioridade com a mágica na pilha */
const eleConjura = (e: any, nome: string, terreno: string, n: number) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, 0);
  ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'prioridade minha com a mágica dele na pilha');
};
const alvoPilha = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ── Good-Fortune Unicorn ──
const GU = 'Good-Fortune Unicorn';
prova(GU, 'Whenever another creature you control enters, put a +1/+1 counter on that creature (Urso conjurado: 3/3)', () => {
  const e = cena({ campo: [[0, GU], ...terrenos(2, 0, FO)], mao: [[0, GB]] }); joga(e, GB);
  const u = objN(e, 0, GB); igual(mais1(u), 1, 'um marcador'); igual(pt(e, u), [3, 3]); igual(mais1(objN(e, 0, GU)), 0, 'o Unicórnio não ganha');
});
prova(GU, 'controle: ele mesmo entrando não ganha; criatura do oponente entrando não ganha', () => {
  const s = cena({ campo: [[0, GU]] }); s.por(1, GB); igual(mais1(objN(s, 1, GB)), 0, 'do oponente não');
  const t = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(1, 0, 'Plains')], mao: [[0, GU]] }); joga(t, GU); igual(mais1(objN(t, 0, GU)), 0, '"another": ele não');
});

// ── Kiora, the Rising Tide ──
const KI = 'Kiora, the Rising Tide';
prova(KI, 'When Kiora enters, draw two cards, then discard two cards (mão igual, dois no cemitério)', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, KI]] }); joga(e, KI);
  ok(noCampo(e, 0).includes(KI)); igual(mao(e), 0, 'compra 2 e descarta 2'); igual(naZona(e, 0, 'cemiterio').length, 2, 'dois descartados');
});
prova(KI, 'Threshold: ataca com 7+ cartas no cemitério → pode criar Scion of the Deep, 8/8 lendária azul Octopus', () => {
  const e = cena({ campo: [[0, KI]] }); noCemi(e, GB, 7); ataca(e, [KI], sim);
  const f = fichas(e, 0, 'Scion of the Deep'); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [8, 8]);
  const d = M.dadoDe(e, f[0]) as any; ok((d.super || []).includes('Legendary'), 'lendária'); ok((d.sub || []).includes('Octopus'), 'Octopus'); igual(d.cores, 'U');
});
prova(KI, 'controle: com 6 cartas no cemitério não cria nada', () => {
  const e = cena({ campo: [[0, KI]] }); noCemi(e, GB, 6); ataca(e, [KI], sim); igual(fichas(e, 0).length, 0);
});

// ── Fiendish Duo ──
const FD = 'Fiendish Duo';
prova(FD, 'First strike; fonte que causaria dano a um oponente causa o dobro (Bolt no oponente: 6)', () => {
  const e = cena({ campo: [[0, FD], ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] }); ok(M.temKw(e, objN(e, 0, FD), 'primeiroAtaque'), 'primeiro ataque');
  joga(e, LB, alvoJ(1)); igual(vida(e, 1), 34, 'dobro: 6');
});
prova(FD, 'controle: dano em mim e em criatura não dobra', () => {
  const e = cena({ campo: [[0, FD], ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] }); joga(e, LB, alvoJ(0)); igual(vida(e, 0), 37, 'em mim: 3');
  const s = cena({ campo: [[0, FD], [1, HG], ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] }); joga(s, LB, alvoN(s, HG, 1)); ok(naZona(s, 1, 'cemiterio').includes(HG), '3 no Gigante: morre');
});

// ── Lord of the Nazgûl ──
const LN = 'Lord of the Nazgûl';
prova(LN, 'Flying; mágica instantânea minha: ficha Wraith 3/3 preta com ameaça', () => {
  const e = cena({ campo: [[0, LN], ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] }); ok(M.temKw(e, objN(e, 0, LN), 'voar'));
  joga(e, LB, alvoJ(1)); const f = fichas(e, 0, 'Wraith'); igual(f.length, 1); igual(pt(e, f[0]), [3, 3]); ok(M.temKw(e, f[0], 'ameaca'), 'ameaça');
  igual(pt(e, objN(e, 0, LN)), [4, 3], 'com 2 Wraiths não vira 9/9');
});
prova(LN, 'Then if you control nine or more Wraiths: Wraiths base 9/9 até o fim do turno (Lord + 7 Nazgûl + a ficha nova)', () => {
  const e = cena({ campo: [[0, LN], ...Array(7).fill(0).map(() => [0, 'Nazgûl']), ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] });
  joga(e, LB, ou(alvoJ(1), (p: any) => p.tipo === 'alvo' ? -1 : 0));
  igual(pt(e, objN(e, 0, LN)), [9, 9], 'o Lord 9/9'); igual(pt(e, fichas(e, 0, 'Wraith')[0]), [9, 9], 'a ficha 9/9');
  const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  andaAte(e, 'final', semAtaque); andaAte(e, 'limpeza', semAtaque); M.avancar(e); igual(pt(e, objN(e, 0, LN)), [4, 3], 'acabou no fim do turno');
});
prova(LN, 'controle: mágica de criatura não dispara', () => {
  const e = cena({ campo: [[0, LN], ...terrenos(2, 0, FO)], mao: [[0, GB]] }); joga(e, GB); igual(fichas(e, 0).length, 0);
});

// ── Karumonix, the Rat King ──
const KR = 'Karumonix, the Rat King';
prova(KR, 'Toxic 1; Other Rats you control have toxic 1 (Burglar Rat sim; Urso não)', () => {
  const e = cena({ campo: [[0, KR], [0, 'Burglar Rat'], [0, GB]] });
  const tox = (n: string) => M.kwDe(e, objN(e, 0, n)).filter((x: any) => x.k === 'toxico').map((x: any) => x.n);
  igual(tox(KR), [1]); igual(tox('Burglar Rat'), [1], 'o rato ganha'); igual(tox(GB), [], 'urso não');
  const s = cena({ campo: [[0, 'Burglar Rat']] }); igual(M.kwDe(s, objN(s, 0, 'Burglar Rat')).filter((x: any) => x.k === 'toxico').length, 0, 'controle: sem o Rei não');
});
prova(KR, 'toxic: Burglar Rat bate no jogador e dá um veneno', () => {
  const e = cena({ campo: [[0, KR], [0, 'Burglar Rat']] }); ataca(e, ['Burglar Rat']); igual(veneno(e, 1), 1); igual(vida(e, 1), 39);
});
prova(KR, 'ETB: olha as 5 do topo, revela os Ratos e põe na mão; o resto vai para o fundo', () => {
  const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, KR]] });
  e.por(0, 'Burglar Rat', { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, 'Marrow-Gnawer', { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' }); e.por(0, LB, { zona: 'grimorio' });
  joga(e, KR, (p: any) => p.ops && p.ops.some((o: any) => o.a === 'pronto') && !p.ops.some((o: any) => (o.id !== undefined || o.o !== undefined) && /Rat|Marrow/.test(e.objs[o.id ?? o.o]?.n || '') && !o.marcada) ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  const m = naZona(e, 0, 'mao'); ok(m.includes('Burglar Rat') && m.includes('Marrow-Gnawer'), 'os dois Ratos na mão: ' + m); ok(!m.includes(GB) && !m.includes(HG) && !m.includes(LB), 'os outros não');
  const g = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(g.slice(0, 3).every((n: string) => [GB, HG, LB].includes(n)), 'o resto no fundo: ' + g.slice(0, 3));
});

// ── Pit of Offerings ──
const PO = 'Pit of Offerings';
const baixaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova(PO, 'entra virada; ETB exila até três cartas alvo de cemitérios', () => {
  const e = cena({ campo: [], mao: [[0, PO]] }); e.por(1, LB, { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' });
  baixaTerreno(e, PO, alvoN(e, LB, 1)); const p = objN(e, 0, PO); ok(p.virada, 'entrou virada');
  ok(naZona(e, 1, 'exilio').includes(LB), 'Bolt exilado'); ok(!naZona(e, 1, 'cemiterio').includes(LB));
});
prova(PO, '{T}: um mana de uma cor das exiladas (Bolt exilado: paga Lightning Bolt); {T}: {C}', () => {
  const e = cena({ campo: [], mao: [[0, PO]] }); e.por(1, LB, { zona: 'cemiterio' }); baixaTerreno(e, PO, alvoN(e, LB, 1));
  const p = objN(e, 0, PO); p.virada = false; e.por(0, LB, { zona: 'mao' }); ok(podeConjurar(e, LB), 'vermelho da exilada');
  const s = cena({ campo: [], mao: [[0, PO]] }); s.por(1, GB, { zona: 'cemiterio' }); baixaTerreno(s, PO, alvoN(s, GB, 1));
  objN(s, 0, PO).virada = false; s.por(0, LB, { zona: 'mao' }); ok(!podeConjurar(s, LB), 'controle: só verde exilado, Bolt não');
});

// ── Deceptive Frostkite ──
const DF = 'Deceptive Frostkite';
const copia = (e: any, n: string) => (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : p.ops ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === n) : -1;
prova(DF, 'entra como cópia de criatura minha com poder 4+, Dragon a mais e com voar (Serra Angel 4/4)', () => {
  const e = cena({ campo: [[0, 'Serra Angel'], ...terrenos(2, 0, IS)], mao: [[0, DF]] }); joga(e, DF, copia(e, 'Serra Angel'));
  const c: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.id !== objN(e, 0, 'Serra Angel').id && M.temTipo(e, o, 'Creature'));
  ok(c, 'cópia do Anjo'); igual(pt(e, c), [4, 4]); ok((M.dadoDe(e, c).sub || []).includes('Dragon'), 'Dragon a mais'); ok((M.dadoDe(e, c).sub || []).includes('Angel'), 'continua Angel'); ok(M.temKw(e, c, 'voar'), 'com voar');
});
prova(DF, 'controle: criatura de poder 3 não pode ser copiada (entra 1/1 Dragão voador)', () => {
  const e = cena({ campo: [[0, HG], ...terrenos(2, 0, IS)], mao: [[0, DF]] }); joga(e, DF, copia(e, HG));
  const d = objN(e, 0, DF); ok(d, 'entrou como ela mesma'); igual(pt(e, d), [1, 1]); ok(M.temKw(e, d, 'voar'));
});

// ── Deep Forest Hermit ──
const DH = 'Deep Forest Hermit';
prova(DH, 'Vanishing 3; ETB quatro fichas Squirrel 1/1 verdes; Squirrels you control get +1/+1 (2/2)', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, DH]] }); joga(e, DH);
  const h = objN(e, 0, DH); igual((h.marc as any).time, 3, 'três marcadores de tempo'); const f = fichas(e, 0, 'Squirrel'); igual(f.length, 4);
  ok(f.every((o: any) => pt(e, o)[0] === 2 && pt(e, o)[1] === 2), '2/2'); igual(pt(e, h), [1, 1], 'o Elfo não ganha');
});
prova(DH, 'controle: Esquilo do oponente não ganha', () => {
  const e = cena({ campo: [[0, DH], [1, 'Chatterfang, Squirrel General']] }); igual(pt(e, objN(e, 1, 'Chatterfang, Squirrel General')), [3, 3]);
});

// ── It'll Quench Ya! ──
const IQ = "It'll Quench Ya!";
prova(IQ, 'Counter target spell unless its controller pays {2} (o Gigante dele sem mana sobrando: anulado)', () => {
  const e = cena({ campo: terrenos(2, 0, IS) }); e.por(0, IQ, { zona: 'mao' }); eleConjura(e, HG, 'Mountain', 4);
  conj(e, IQ); resolveTudo(e, alvoPilha(e, HG)); ok(naZona(e, 1, 'cemiterio').includes(HG), 'anulado'); ok(!noCampo(e, 1).includes(HG));
});
prova(IQ, 'controle: com {2} sobrando ele paga e o Gigante resolve', () => {
  const e = cena({ campo: terrenos(2, 0, IS) }); e.por(0, IQ, { zona: 'mao' }); eleConjura(e, HG, 'Mountain', 6);
  conj(e, IQ); resolveTudo(e, ou(alvoPilha(e, HG), (p: any) => p.j === 1 && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true || o.a === 'pagar') : -1));
  ok(noCampo(e, 1).includes(HG), 'pagou: resolve');
});

// ── Neyali, Suns' Vanguard ──
const NY = "Neyali, Suns' Vanguard";
prova(NY, 'Attacking tokens you control have double strike (ficha atacando: 2+2 = 4; criatura comum não)', () => {
  const e = cena({ campo: [[0, NY], [0, GB, { obj: { ficha: { n: GB, pt: [2, 2], tipos: ['Creature'], sub: ['Bear'], cores: 'G' } } }]] }); ataca(e, [GB]); igual(vida(e, 1), 36, 'golpe duplo');
  const s = cena({ campo: [[0, NY], [0, GB]] }); ataca(s, [GB]); igual(vida(s, 1), 38, 'controle: não-ficha 2');
});
prova(NY, 'tokens atacam um jogador: exila o topo e posso jogar neste turno', () => {
  const e = cena({ campo: [[0, NY], [0, GB, { obj: { ficha: { n: GB, pt: [2, 2], tipos: ['Creature'], sub: ['Bear'], cores: 'G' } } }], ...terrenos(1, 0, 'Mountain')] }); e.por(0, LB, { zona: 'grimorio' });
  ataca(e, [GB]); ok(naZona(e, 0, 'exilio').includes(LB), 'topo exilado'); ok(podeConjurar(e, LB), 'pode jogar no turno');
  const s = cena({ campo: [[0, NY], [0, GB]] }); s.por(0, LB, { zona: 'grimorio' }); ataca(s, [GB]); ok(!naZona(s, 0, 'exilio').includes(LB), 'controle: sem ficha atacando não');
});
