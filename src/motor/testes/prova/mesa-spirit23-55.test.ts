// src/motor/testes/prova/mesa-spirit23-55.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Wall of Roots … The Ten Rings).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, andaAte, conj } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', IS = 'Island', FO = 'Forest';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemi = (e: any, j = 0) => e.jogs[j].zonas.cemiterio.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const ativs = (e: any, n: string) => { if (!e.perg) M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ativar = (e: any, n: string, qual = (_o: any) => true, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && qual(o)); resolveTudo(e, f); };
/** o oponente conjura `nome` no turno dele e eu fico com a prioridade com a mágica na pilha */
const eleConjura = (e: any, nome: string, terreno: string, n: number, alvo: (p: any) => number = () => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, alvo(e.perg)));
  ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'prioridade minha com a mágica dele na pilha');
};
const alvoPilha = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ── Wall of Roots ──
const WR = 'Wall of Roots';
prova(WR, 'Defender; marcador −0/−1: {G}, uma vez por turno (mesmo virada)', () => {
  const e = cena({ campo: [[0, WR, { virada: true }]] }); const w = objN(e, 0, WR);
  ok(M.temKw(e, w, 'defensor'), 'defensor'); igual(pt(e, w), [0, 5]);
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'mana' || o.a === 'manaEsc') && e.objs[o.id].n === WR); ok(k >= 0, 'mana oferecida');
  M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 4; g++) M.responder(e, 0, () => true);
  igual(e.jogs[0].reserva.G, 1, 'um {G}'); igual((w.marc as any)?.['-0/-1'], 1, 'o marcador foi posto (a resistência fica em falta)');
  igual((w.usos as any)?.[0], e.turno.n, 'usada neste turno');
  igual(M.podeManaEsc(e, 0, w, 0), false, 'no mesmo turno não pode de novo');
  w.usos = { 0: e.turno.n - 1 }; igual(M.podeManaEsc(e, 0, w, 0), true, 'controle: usada em outro turno, pode');
});

// ── Leyline of Transformation ──
const LT = 'Leyline of Transformation';
const tipoGigante = (p: any) => p.tipo === 'escolha' || p.tipo === 'tipoCriatura' ? Math.max(0, p.ops.findIndex((o: any) => o.v === 'Giant')) : -1;
const subDe = (e: any, o: any) => M.dadoDe(e, o).sub || [];
prova(LT, 'ao entrar escolho Giant: minha criatura no campo e minha carta de criatura na mão viram Giant além dos outros tipos (a dele não)', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS), [0, GB], [1, GB]], mao: [[0, LT], [0, HG], [0, 'Llanowar Elves']] });
  joga(e, LT, tipoGigante); ok(noCampo(e, 0).includes(LT), 'no campo');
  ok(subDe(e, objN(e, 0, GB)).includes('Giant'), 'o Urso é Giant'); ok(subDe(e, objN(e, 0, GB)).includes('Bear'), 'e continua Bear');
  const elfo = e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Llanowar Elves');
  ok(subDe(e, elfo).includes('Giant') && subDe(e, elfo).includes('Elf'), 'o Elfo na mão é Giant também');
  ok(!subDe(e, objN(e, 1, GB)).includes('Giant'), 'o do oponente não');
});
prova(LT, 'com ela na mão inicial posso começar o jogo com ela no campo', () => {
  const e: any = M.novoJogo([{ comandante: [], cartas: Array(30).fill(LT) }, { comandante: [], cartas: Array(30).fill('Wastes') }] as any, { semente: 3 });
  for (let g = 0; g < 60 && !e.fim; g++) { M.avancar(e); if (e.campo.length || (e.turno.n > 0 && e.perg?.tipo === 'acao')) break; const p = e.perg; if (!p) break; const k = p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p)); }
  ok(e.campo.some((i: number) => e.objs[i].n === LT), 'começou no campo');
});

// ── Spellstutter Sprite ──
const SS = 'Spellstutter Sprite';
prova(SS, 'Flash; ao entrar anula mágica de VM ≤ número de Fadas (com outra Fada: 2, anula o Urso dele)', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), [0, SS]] }); e.por(0, SS, { zona: 'mao' }); eleConjura(e, GB, FO, 2);
  conj(e, SS); resolveTudo(e, alvoPilha(e, GB));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'anulado'); ok(!noCampo(e, 1).includes(GB)); igual(noCampo(e, 0).filter(n => n === SS).length, 2, 'entrou no turno dele (flash)');
  ok(M.temKw(e, objN(e, 0, SS), 'voar'), 'voa');
});
prova(SS, 'controle: sozinha conta 1 Fada, o Urso (VM 2) não é alvo e resolve', () => {
  const e = cena({ campo: terrenos(2, 0, IS) }); e.por(0, SS, { zona: 'mao' }); eleConjura(e, GB, FO, 2);
  conj(e, SS); resolveTudo(e, alvoPilha(e, GB));
  ok(noCampo(e, 1).includes(GB), 'o Urso entrou'); ok(noCampo(e, 0).includes(SS));
});

// ── Soul of New Phyrexia ──
const SN = 'Soul of New Phyrexia';
prova(SN, 'Trample; {5}: minhas permanentes ganham indestrutível até o fim do turno (a dele não)', () => {
  const e = cena({ campo: [[0, SN], [0, GB], [1, HG], ...terrenos(5, 0, FO)] });
  ok(M.temKw(e, objN(e, 0, SN), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, SN)), [6, 6]);
  ativar(e, SN); ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel'), 'Urso'); ok(M.temKw(e, objN(e, 0, FO), 'indestrutivel'), 'terreno também');
  ok(!M.temKw(e, objN(e, 1, HG), 'indestrutivel'), 'o dele não');
});
prova(SN, '{5}, exilar do cemitério: o mesmo efeito (e ela vai para o exílio)', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(5, 0, FO)] }); e.por(0, SN, { zona: 'cemiterio' });
  ativar(e, SN); ok(naZona(e, 0, 'exilio').includes(SN), 'exilada'); ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel'), 'Urso indestrutível');
});

// ── Didn't Say Please ──
const DS = "Didn't Say Please";
prova(DS, 'Counter target spell. Its controller mills three cards (o Gigante dele: anulado e ele moi 3)', () => {
  const e = cena({ campo: terrenos(3, 0, IS) }); e.por(0, DS, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, 'Wastes', { zona: 'grimorio' });
  eleConjura(e, HG, 'Mountain', 4); const g0 = e.jogs[1].zonas.grimorio.length;
  conj(e, DS); resolveTudo(e, alvoPilha(e, HG));
  ok(naZona(e, 1, 'cemiterio').includes(HG), 'anulado'); igual(e.jogs[1].zonas.grimorio.length, g0 - 3, 'ele moeu 3'); igual(cemi(e, 1), 4); igual(cemi(e, 0), 1, 'eu não moí');
});

// ── Blood Pact ──
const BP = 'Blood Pact';
prova(BP, 'Target player draws two cards and loses 2 life (em mim e no oponente)', () => {
  for (const j of [0, 1]) {
    const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, BP]] }); const m0 = mao(e, j);
    joga(e, BP, alvoJ(j)); igual(mao(e, j), m0 + 2 - (j === 0 ? 1 : 0), 'comprou 2'); igual(vida(e, j), 38, 'perdeu 2'); igual(vida(e, 1 - j), 40, 'o outro não');
  }
});

// ── Caustic Caterpillar ──
const CC = 'Caustic Caterpillar';
prova(CC, '{1}{G}, sacrificar: destrói artefato ou encantamento (artefato criatura também; criatura comum não é alvo)', () => {
  const e = cena({ campo: [[0, CC], ...terrenos(2, 0, FO), [1, 'Sol Ring'], [1, GB]] });
  ativar(e, CC, () => true, alvoN(e, 'Sol Ring')); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruiu'); ok(naZona(e, 0, 'cemiterio').includes(CC), 'sacrificada');
  const c = cena({ campo: [[0, CC], ...terrenos(2, 0, FO), [1, 'Ornithopter']] });
  ativar(c, CC, () => true, alvoN(c, 'Ornithopter')); ok(naZona(c, 1, 'cemiterio').includes('Ornithopter'), 'artefato criatura');
  const s = cena({ campo: [[0, CC], ...terrenos(2, 0, FO), [1, GB]] }); igual(ativs(s, CC).length, 0, 'sem alvo legal não ativa');
});

// ── Sphinx's Tutelage ──
const ST = "Sphinx's Tutelage";
prova(ST, 'Whenever you draw a card, target opponent mills two; {5}{U}: compra e descarta', () => {
  const e = cena({ campo: [[0, ST], ...terrenos(6, 0, IS)] }); for (let i = 0; i < 5; i++) e.por(1, 'Wastes', { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' });
  const g0 = e.jogs[1].zonas.grimorio.length;
  ativar(e, ST, () => true, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1);
  igual(e.jogs[1].zonas.grimorio.length, g0 - 2, 'ele moeu 2'); igual(cemi(e, 0), 1, 'descartei 1'); igual(mao(e, 0), 0, 'comprei e descartei');
});

// ── Aetherworks Marvel ──
const AM = 'Aetherworks Marvel';
const energia = (e: any, j = 0) => e.jogs[j].marc?.energy || 0;
prova(AM, 'permanente minha vai ao cemitério: ganho {E} (a do oponente não)', () => {
  const e = cena({ campo: [[0, AM], [0, CC], ...terrenos(2, 0, FO), [1, 'Sol Ring']] });
  ativar(e, CC, () => true, alvoN(e, 'Sol Ring')); igual(energia(e), 1, 'só a Lagarta (minha) conta');
});
prova(AM, '{T}, pagar seis {E}: olho as 6 do topo e conjuro uma de graça; sem 6 {E} não ativa', () => {
  const e = cena({ campo: [[0, AM]] }); e.jogs[0].marc = { energy: 6 };
  for (let i = 0; i < 5; i++) e.por(0, 'Wastes', { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' });
  ativar(e, AM, () => true, (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : (p.tipo !== 'acao' ? Math.max(0, p.ops.findIndex((o: any) => JSON.stringify(o).includes(String(e.jogs[0].zonas.grimorio.concat(e.jogs[0].zonas.exilio).find((i: number) => e.objs[i].n === HG))))) : -1));
  ok(noCampo(e, 0).includes(HG), 'conjurou o Gigante de graça'); igual(energia(e), 0); ok(objN(e, 0, AM).virada, 'virou');
  const s = cena({ campo: [[0, AM]] }); s.jogs[0].marc = { energy: 5 }; igual(ativs(s, AM).length, 0, 'com 5 não');
});

// ── The Ten Rings ──
const TR = 'The Ten Rings';
prova(TR, 'mão máxima dez; no meu final, com menos de dez, compro a diferença', () => {
  const e = cena({ campo: [[0, TR]], mao: [[0, GB], [0, GB], [0, GB]] }); igual(M.maoMax(e, 0), 10);
  andaAte(e, 'final'); andaAte(e, 'limpeza'); igual(mao(e), 10, 'comprou 7');
  const c = cena({ campo: [[1, TR]], mao: [[0, GB]] }); igual(M.maoMax(c, 0), 7, 'controle: só o controlador');
});
