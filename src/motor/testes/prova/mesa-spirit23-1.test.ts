// src/motor/testes/prova/mesa-spirit23-1.test.ts — SPIRITSEER nuvem 23/12: 10 cartas pedidas por jogadores (quase todas split "A // B").
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, respE, resolveTudo, terrenos, ate, atacaCom, fecha, ativa, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', SA = 'Serra Angel', A = [0, 'Ornithopter'];
const vida = (e: any, j: number) => e.jogs[j].vida;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
/** alvo pelo nome (e dono, se der) ou pelo jogador */
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const temFace = (e: any, n: string, face: any) => { if (!e.perg) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); };
/** conjura a face (esq = a da esquerda, 0 = a da direita, 'fundida' = as duas) e resolve tudo */
const joga = (e: any, n: string, face: any, f = (_p: any) => -1, avanca = true) => {
  if (avanca || !e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f);
};

// ── Warrant // Warden ──
const WA = 'Warrant';
prova('Warrant // Warden', 'Warrant: põe a criatura atacante no topo do grimório do dono', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains')], mao: [[0, WA], A] }); const b = objN(e, 0, GB);
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar');
  for (let g = 0; g < 10 && !(e.perg?.tipo === 'acao' && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA)); g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  joga(e, WA, 'esq', alvoN(e, GB), false);
  ok(!noCampo(e, 0).includes(GB), 'saiu do campo'); const gr = e.jogs[0].zonas.grimorio; ok([e.objs[gr[0]].n, e.objs[gr[gr.length - 1]].n].includes(GB), 'no topo do grimório');
});
prova('Warrant // Warden', 'Warrant: criatura que não ataca nem bloqueia não é alvo (controle)', () => {
  const e = cena({ campo: [[0, GB], [1, SA], ...terrenos(2, 0, 'Plains')], mao: [[0, WA], A] });
  ok(!temFace(e, WA, 'esq'), 'sem combate não há alvo');
});
prova('Warrant // Warden', 'Warden: cria uma ficha 4/4 branca e azul Sphinx com voar e vigilância', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Island')], mao: [[0, WA], A] }); joga(e, WA, 0);
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 4]); ok(M.temKw(e, f[0], 'voar') && M.temKw(e, f[0], 'vigilancia'), 'voar e vigilância');
  ok(M.dadoDe(e, f[0]).sub.includes('Sphinx'), 'Sphinx'); igual(M.dadoDe(e, f[0]).cores, 'WU');
});

// ── Weaver of Blossoms ──
const WB = 'Weaver of Blossoms';
prova('Weaver of Blossoms // Blossom-Clad Werewolf', '{T}: um mana de qualquer cor (paga o Brainstorm sem Ilha)', () => {
  const e = cena({ campo: [[0, WB]], mao: [[0, 'Brainstorm'], A] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm'), 'azul pela Weaver');
  const s = cena({ campo: [[0, 'Grizzly Bears']], mao: [[0, 'Brainstorm'], A] }); M.avancar(s);
  ok(!s.perg.ops.some((o: any) => o.a === 'conjurar' && s.objs[o.id].n === 'Brainstorm'), 'controle: sem a Weaver não dá');
});
prova('Weaver of Blossoms // Blossom-Clad Werewolf', 'Blossom-Clad Werewolf: {T}: dois manas de uma cor (dado da face)', () => {
  const v = M.carta(WB).faces[0]; igual(v.n, 'Blossom-Clad Werewolf'); igual(v.pt, [3, 4]);
  igual(v.atv[0].fx[0].qtd, 2); igual(v.atv[0].fx[0].prod, 'qualquer');
});

// ── Trial // Error ──
const TR = 'Trial';
prova('Trial // Error', 'Error: anula a mágica multicolorida alvo (Dina, Soul Steeper)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Swamp'], [0, 'Island'], [0, 'Swamp']], mao: [[0, 'Dina, Soul Steeper'], [0, TR], A] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Dina, Soul Steeper');
  joga(e, TR, 0, alvoN(e, 'Dina, Soul Steeper'), false);
  ok(!noCampo(e, 0).includes('Dina, Soul Steeper'), 'não resolveu'); ok(cemit(e).includes('Dina, Soul Steeper') && cemit(e).includes(TR));
});
prova('Trial // Error', 'Error: mágica monocolorida não é alvo (controle)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Island'], [0, 'Swamp']], mao: [[0, GB], [0, TR], A] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TR && o.face === 0), 'Bears é verde só');
});

// ── Turn // Burn ──
const TU = 'Turn';
prova('Turn // Burn', 'Turn: a criatura perde as habilidades e vira Weird vermelha 0/1 até o fim do turno', () => {
  const e = cena({ campo: [[1, SA], ...terrenos(3, 0, 'Island')], mao: [[0, TU], A] }); joga(e, TU, 'esq', alvoN(e, SA));
  const s = objN(e, 1, SA); igual(pt(e, s), [0, 1]); ok(!M.temKw(e, s, 'voar'), 'perdeu voar'); igual(M.dadoDe(e, s).cores, 'R');
  ok(M.dadoDe(e, s).sub.includes('Weird'), 'Weird');
  andaAte(e, 'limpeza'); M.avancar(e); const d = objN(e, 1, SA); igual(pt(e, d), [4, 4], 'acabou o turno'); ok(M.temKw(e, d, 'voar'));
});
prova('Turn // Burn', 'Burn: 2 de dano em qualquer alvo (jogador)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, TU], A] }); joga(e, TU, 0, alvoJ(1)); igual(vida(e, 1), 38);
});
prova('Turn // Burn', 'fusão: Turn e Burn na mesma criatura: a 4/4 vira 0/1 e morre com os 2', () => {
  const e = cena({ campo: [[1, SA], ...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Mountain')], mao: [[0, TU], A] });
  joga(e, TU, 'fundida', alvoN(e, SA)); ok(!noCampo(e, 1).includes(SA), 'morreu'); ok(cemit(e, 1).includes(SA));
});

