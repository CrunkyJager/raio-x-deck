// src/motor/testes/prova/mesa-spirit23-14.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Mirrex … Glistening Sphere). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, conj, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const GB = 'Grizzly Bears', A: any = [0, 'Ornithopter'];
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const naVez = (e: any, n: string) => e.turno.ativo === 1 && !!e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);

// ── Mirrex ──
const MX = 'Mirrex';
prova(MX, '{T}: Add {C} (fora do turno em que entrou, só incolor)', () => {
  const e = cena({ campo: [[0, MX]], mao: [A] }); const o = objN(e, 0, MX); o.tEntrou = e.turno.n - 1; const ps = pacotes(e, o);   // a cena põe tudo como entrado neste turno
  ok(ps.length >= 1 && ps.every((p: any) => p.C === 1), 'só {C}: ' + JSON.stringify(ps)); igual(cores(ps), '');
});
prova(MX, '{T}: Add one mana of any color — só se entrou neste turno', () => {
  const e = cena({ mao: [[0, MX], A] }); terreno(e, MX); const o = objN(e, 0, MX); ok(o, 'Mirrex no campo');
  igual(cores(pacotes(e, o)), 'WUBRG', 'entrou neste turno: qualquer cor');
});
prova(MX, '{3},{T}: ficha 1/1 incolor Phyrexian Mite artefato criatura, tóxico 1, não pode bloquear', () => {
  const e = cena({ campo: [[0, MX], ...terrenos(3, 0, 'Wastes'), [1, GB]], mao: [A] }); ativa(e, MX); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1, 'uma ficha'); const d = M.dadoDe(e, f[0]);
  igual([d.pt, d.cores, d.tipos, d.sub], [[1, 1], '', ['Artifact', 'Creature'], ['Phyrexian', 'Mite']]);
  ok(M.temKw(e, f[0], 'toxico'), 'tóxico'); ok(!M.podeBloquear(e, f[0], objN(e, 1, GB)), 'não bloqueia');
  ok(objN(e, 0, MX).virada, 'Mirrex virou');
});

// ── Voice of the Blessed ──
const VB = 'Voice of the Blessed';
prova(VB, 'Whenever you gain life, put a +1/+1 counter (duas vezes = dois; o oponente ganhar não conta)', () => {
  const e = cena({ campo: [[0, VB]], mao: [A] }); const v = objN(e, 0, VB);
  M.ganharVida(e, 0, 3); e.perg = null; M.avancar(e); resolveTudo(e); M.ganharVida(e, 0, 1); e.perg = null; M.avancar(e); resolveTudo(e);
  igual(mais1(e.objs[v.id]), 2, 'dois marcadores'); M.ganharVida(e, 1, 2); e.perg = null; M.avancar(e); resolveTudo(e); igual(mais1(e.objs[v.id]), 2, 'vida do oponente não conta');
});
prova(VB, 'com 4+ marcadores +1/+1: voar e vigilância; com 10+: indestrutível (3 e 9 não)', () => {
  const com = (n: number) => { const e = cena({ campo: [[0, VB, { obj: { marc: { '+1/+1': n } } }]], mao: [A] }); const v = objN(e, 0, VB); return ['voar', 'vigilancia', 'indestrutivel'].map(k => M.temKw(e, v, k)); };
  igual(com(3), [false, false, false]); igual(com(4), [true, true, false]); igual(com(9), [true, true, false]); igual(com(10), [true, true, true]);
});

// ── Virulent Emissary ──
const VE = 'Virulent Emissary';
prova(VE, 'Deathtouch', () => { const e = cena({ campo: [[0, VE]], mao: [A] }); ok(M.temKw(e, objN(e, 0, VE), 'toqueMortifero')); });
prova(VE, 'outra criatura minha entra: ganho 1 de vida (a do oponente não)', () => {
  const e = cena({ campo: [[0, VE], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); const v0 = vida(e, 0);
  conjura(e, GB); igual(vida(e, 0), v0 + 1, 'o Urso entrou: +1');
  const o = e.por(1, GB, { zona: 'mao' }); M.mover(e, o.id, 'campo'); e.perg = null; M.avancar(e); resolveTudo(e); igual(vida(e, 0), v0 + 1, 'criatura do oponente não conta');
});

// ── Miscast ──
const MC = 'Miscast';
const pagaOuNao = (paga: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1;
prova(MC, 'anula instantânea a menos que o controlador pague {3} (sem mana para pagar: anulada)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, MC], A] }); oponenteConjura(e, 'Opt', 1);
  const m1 = e.jogs[1].zonas.mao.length; ok(naVez(e, MC), 'posso responder'); conj(e, MC); resolveTudo(e, pagaOuNao(true));
  ok(naZona(e, 1, 'cemiterio').includes('Opt'), 'Opt no cemitério'); igual(e.jogs[1].zonas.mao.length, m1, 'não comprou: foi anulada');
});
prova(MC, 'controle: com {3} livres o oponente paga e a mágica resolve', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, MC], A] }); oponenteConjura(e, 'Opt', 4);
  const m1 = e.jogs[1].zonas.mao.length; conj(e, MC); resolveTudo(e, pagaOuNao(true));
  igual(e.jogs[1].zonas.mao.length, m1 + 1, 'pagou: Opt comprou');
});
prova(MC, 'não mira mágica de criatura', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, MC], [0, 'Opt']] }); oponenteConjura(e, GB, 2, 'Forest');
  ok(e.pilha.length, 'Urso na pilha'); ok(!naVez(e, MC), 'criatura não é alvo');
});

// ── Shadow Rift ──
const SR = 'Shadow Rift';
prova(SR, 'criatura alvo ganha sombra até o fim do turno; compro um card', () => {
  const e = cena({ campo: [[0, 'Island'], [0, GB], [1, 'Serra Angel']], mao: [[0, SR]] }); const m0 = e.jogs[0].zonas.mao.length;
  conjura(e, SR, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  const u = objN(e, 0, GB); ok(M.temKw(e, u, 'sombra'), 'sombra'); igual(e.jogs[0].zonas.mao.length, m0, 'saiu o Rift, entrou um card');
  ok(!M.podeBloquear(e, objN(e, 1, 'Serra Angel'), u), 'sem sombra não bloqueia o Urso');
});

// ── Tooth and Nail ──
import { andaAte } from './ajuda';
const TN = 'Tooth and Nail';
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const noGrim = (e: any, n: string) => e.por(0, n, { zona: 'grimorio' });
prova(TN, 'modo 1: busca até duas criaturas e põe na mão (o terreno fica)', () => {
  const e = cena({ campo: terrenos(7, 0, 'Forest'), mao: [[0, TN]] }); noGrim(e, 'Serra Angel'); noGrim(e, 'Hill Giant'); noGrim(e, 'Wastes');
  conjura(e, TN, modos(0)); const m = naZona(e, 0, 'mao');
  ok(m.includes('Serra Angel') && m.includes('Hill Giant'), 'as duas na mão: ' + m); ok(!m.includes('Wastes'));
});
prova(TN, 'modo 2: põe até duas criaturas da mão no campo', () => {
  const e = cena({ campo: terrenos(7, 0, 'Forest'), mao: [[0, TN], [0, 'Serra Angel'], [0, 'Hill Giant']] });
  conjura(e, TN, ou(modos(1), (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? 0 : -1));
  ok(noCampo(e, 0).includes('Serra Angel') && noCampo(e, 0).includes('Hill Giant'), 'as duas no campo: ' + noCampo(e, 0));
});
prova(TN, 'Entwine {2}: com nove manas escolhe os dois (busca e põe no campo); com sete só um', () => {
  const e = cena({ campo: terrenos(9, 0, 'Forest'), mao: [[0, TN]] }); noGrim(e, 'Serra Angel'); noGrim(e, 'Hill Giant');
  conjura(e, TN, ou(modos(0, 1), (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? 0 : -1));
  ok(noCampo(e, 0).includes('Serra Angel') && noCampo(e, 0).includes('Hill Giant'), 'buscou e pôs no campo: ' + noCampo(e, 0));
  const s = cena({ campo: terrenos(7, 0, 'Forest'), mao: [[0, TN]] }); noGrim(s, 'Serra Angel'); noGrim(s, 'Hill Giant');
  conjura(s, TN, ou(modos(0, 1), (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? 0 : -1));
  ok(!noCampo(s, 0).includes('Serra Angel') && !noCampo(s, 0).includes('Hill Giant'), 'sem o {2} do entwine: só a busca');
});

// ── Rimewood Falls ──
const RF = 'Rimewood Falls';
prova(RF, 'Snow Land — Forest Island: entra virado; {T}: {G} ou {U}', () => {
  const e = cena({ mao: [[0, RF], A] }); terreno(e, RF); const o = objN(e, 0, RF); ok(o.virada, 'entra virado');
  o.virada = false; igual(cores(pacotes(e, o)), 'UG'); const d = M.dadoDe(e, o);
  ok(d.super.includes('Snow') && d.sub.includes('Forest') && d.sub.includes('Island'), 'neve, Floresta e Ilha');
});

// ── Gisa, Glorious Resurrector ──
const GI = 'Gisa, Glorious Resurrector';
const destroi = (e: any, os: any[]) => { M.destruirGuardando(e, os, false, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } } as any); e.perg = null; M.avancar(e); resolveTudo(e); };
const minhaManut = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1'); };
prova(GI, 'criatura do oponente que morreria é exilada (a minha vai ao cemitério)', () => {
  const e = cena({ campo: [[0, GI], [1, GB], [0, 'Hill Giant']], mao: [A] }); destroi(e, [objN(e, 1, GB), objN(e, 0, 'Hill Giant')]);
  ok(naZona(e, 1, 'exilio').includes(GB), 'o Urso do oponente no exílio'); ok(!naZona(e, 1, 'cemiterio').includes(GB));
  ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'a minha morre normal');
});
prova(GI, 'na minha manutenção as exiladas com a Gisa entram sob meu controle com decaída (não bloqueiam)', () => {
  const e = cena({ campo: [[0, GI], [1, GB], [1, 'Serra Angel']], mao: [A] }); destroi(e, [objN(e, 1, GB)]);
  minhaManut(e); const u = objN(e, 0, GB); ok(u, 'o Urso agora é meu: ' + noCampo(e, 0));
  ok(M.temKw(e, u, 'decaida'), 'decaída'); ok(!M.podeBloquear(e, u, objN(e, 1, 'Serra Angel')), 'não bloqueia');
});

// ── Stormtide Leviathan ──
const SL = 'Stormtide Leviathan';
prova(SL, 'All lands are Islands in addition to their other types', () => {
  const e = cena({ campo: [[0, SL], [0, 'Forest'], [1, 'Mountain']], mao: [A] });
  for (const [j, n] of [[0, 'Forest'], [1, 'Mountain']] as const) { const d = M.dadoDe(e, objN(e, j, n)); ok(d.sub.includes('Island') && d.sub.includes(n), n + ': ' + d.sub); }
});
prova(SL, 'Islandwalk: o oponente tem Ilha (a Montanha virou Ilha) e não pode bloquear', () => {
  const e = cena({ campo: [[0, SL], [1, 'Mountain'], [1, 'Serra Angel']], mao: [A] });
  ok(M.temKw(e, objN(e, 0, SL), 'caminhadaTerreno'), 'islandwalk'); ok(!M.podeBloquear(e, objN(e, 1, 'Serra Angel'), objN(e, 0, SL)), 'não bloqueável');
});
prova(SL, 'criaturas sem voar nem islandwalk não podem atacar (o Urso não; o Anjo e o Leviatã sim)', () => {
  const e = cena({ campo: [[0, SL], [0, GB], [0, 'Serra Angel']], mao: [A] });
  ok(!M.podeAtacarObj(e, objN(e, 0, GB), 0), 'Urso não ataca'); ok(M.podeAtacarObj(e, objN(e, 0, 'Serra Angel'), 0), 'Anjo ataca'); ok(M.podeAtacarObj(e, objN(e, 0, SL), 0), 'Leviatã ataca');
  const s = cena({ campo: [[0, GB]], mao: [A] }); ok(M.podeAtacarObj(s, objN(s, 0, GB), 0), 'controle: sem o Leviatã o Urso ataca');
});

// ── Glistening Sphere ──
const GS = 'Glistening Sphere';
prova(GS, 'entra virado; ao entrar prolifera (o +1/+1 do Urso vira 2)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, GS]] }); conjura(e, GS, (p: any) => p.tipo === 'proliferar' ? -1 : -1);
  const o = objN(e, 0, GS); ok(o, 'no campo'); ok(o.virada, 'entra virado'); igual(mais1(objN(e, 0, GB)), 2, 'proliferou');
});
prova(GS, '{T}: uma mana de qualquer cor; corrompido (oponente com 3+ venenos): três de uma cor', () => {
  const e = cena({ campo: [[0, GS]], mao: [A] }); const o = objN(e, 0, GS);
  const ps = pacotes(e, o); igual(cores(ps), 'WUBRG'); ok(ps.every((p: any) => Object.values(p).reduce((a: any, b: any) => a + b, 0) === 1), 'sem veneno: só uma: ' + JSON.stringify(ps));
  e.jogs[1].veneno = 3; const ps3 = pacotes(e, o); ok(ps3.some((p: any) => 'WUBRG'.split('').some(c => p[c] === 3)), 'três de uma cor: ' + JSON.stringify(ps3));
  e.jogs[1].veneno = 2; ok(!pacotes(e, o).some((p: any) => 'WUBRG'.split('').some(c => p[c] === 3)), 'controle: com 2 venenos não');
});
