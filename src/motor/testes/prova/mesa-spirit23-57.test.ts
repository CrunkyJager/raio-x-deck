// src/motor/testes/prova/mesa-spirit23-57.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Spider Manifestation … Amphin Mutineer).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, alvoObj, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, mais1, ativa, opsDe } from './ajuda';
const GB = 'Grizzly Bears', IS = 'Island';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
/** o oponente conjura `nome` no turno dele e eu fico com a prioridade com a mágica na pilha */
const eleConjura = (e: any, nome: string, terreno: string, n: number, alvo: (p: any) => number = () => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, alvo(e.perg)));
  ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'prioridade minha com a mágica dele na pilha');
};
const alvoPilha = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;

// ── Spider Manifestation ──
const SPM = 'Spider Manifestation';
prova(SPM, 'Reach; {T}: Add {R} or {G}', () => {
  const e = cena({ campo: [[0, SPM]] }); const o = objN(e, 0, SPM); ok(M.temKw(e, o, 'alcance'), 'alcance');
  const prod = JSON.stringify(M.dadoDe(e, o).atv[0].fx[0].prod); igual(prod, JSON.stringify(['R', 'G']));
});
prova(SPM, 'conjurei mágica de valor de mana 4 (Hill Giant): desvira; controle: Grizzly Bears (2) não desvira', () => {
  for (const [n, desv] of [['Hill Giant', true], [GB, false]] as const) {
    const e = cena({ campo: [[0, SPM], ...terrenos(3, 0, 'Mountain'), [0, 'Forest']], mao: [[0, n]] }); objN(e, 0, SPM).virada = true;
    joga(e, n); igual(!objN(e, 0, SPM).virada, desv, n);
  }
});

// ── Overseer of the Damned ──
const OVD = 'Overseer of the Damned';
prova(OVD, 'voa; ao entrar posso destruir criatura alvo (o Urso do oponente morre)', () => {
  const e = cena({ campo: [[1, GB], ...terrenos(7, 0, 'Swamp')], mao: [[0, OVD]] });
  joga(e, OVD, alvoN(e, GB, 1)); ok(M.temKw(e, objN(e, 0, OVD), 'voar'), 'voar'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'Urso destruído');
});
prova(OVD, 'criatura não-ficha do oponente morre: crio Zumbi 2/2 preto virado; a minha não conta', () => {
  const e = cena({ campo: [[0, OVD], [1, GB], [0, 'Hill Giant'], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder']] });
  joga(e, 'Murder', alvoN(e, GB, 1)); const z = fichas(e, 0, 'Zombie'); igual(z.length, 1, 'um Zumbi');
  igual(pt(e, z[0]), [2, 2]); ok(z[0].virada, 'virado'); ok(M.coresEntre(e, [z[0]]).includes('B'), 'preto');
  joga(e, 'Murder', alvoN(e, 'Hill Giant', 0)); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant')); igual(fichas(e, 0, 'Zombie').length, 1, 'a minha não dá Zumbi');
});

// ── Magus of the Candelabra ──
const MAG = 'Magus of the Candelabra';
prova(MAG, '{X}, {T}: desvira X terrenos alvo (X=2: pago com 2 Florestas e desviro 2 outras viradas)', () => {
  const e = cena({ campo: [[0, MAG], ...terrenos(4, 0, 'Forest')] }); const fl = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Forest');
  fl[2].virada = true; fl[3].virada = true; e.perg = null!;
  ativa(e, MAG); resolveTudo(e, ou(xis(2), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].virada && e.objs[o.o].n === 'Forest' && (o.o === fl[2].id || o.o === fl[3].id) && !(p.escolhidos || []).includes(o.o)) : -1));
  ok(!fl[2].virada && !fl[3].virada, 'as duas desviradas'); ok(fl[0].virada && fl[1].virada, 'as duas que pagaram ficam viradas'); ok(objN(e, 0, MAG).virada, 'o Magus virou');
});

// ── Absorb ──
const ABS = 'Absorb';
prova(ABS, 'anula a mágica alvo e eu ganho 3 de vida', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(1, 0, 'Plains')] }); e.por(0, ABS, { zona: 'mao' }); eleConjura(e, 'Hill Giant', 'Mountain', 4);
  conj(e, ABS); resolveTudo(e, alvoPilha(e, 'Hill Giant'));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'anulada'); ok(!noCampo(e, 1).includes('Hill Giant')); igual(vida(e, 0), 43, '+3');
});

