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

// ── Saruman, the White Hand ──
const SAR = 'Saruman, the White Hand';
const exercito = (e: any) => fichas(e, 0).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Army'));
const noOponente = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
prova(SAR, 'conjuro mágica não-criatura (Lightning Bolt, vm 1): amass Orcs 1 (cria Exército Orc 0/0 preto com 1 marcador); Murder (vm 3) põe mais 3', () => {
  const e = cena({ campo: [[0, SAR], [1, GB], ...terrenos(1, 0, 'Mountain'), ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Lightning Bolt'], [0, 'Murder']] });
  joga(e, 'Lightning Bolt', noOponente); const a = exercito(e); igual(a.length, 1, 'um Exército'); igual(mais1(a[0]), 1);
  ok((M.dadoDe(e, a[0]).sub || []).includes('Orc'), 'é Orc'); ok(M.coresEntre(e, [a[0]]).includes('B'), 'preto');
  joga(e, 'Murder', alvoN(e, GB, 1)); igual(exercito(e).length, 1, 'o mesmo Exército'); igual(mais1(exercito(e)[0]), 4, '1 + 3');
});
prova(SAR, 'controle: mágica de criatura (Grizzly Bears) não faz amass', () => {
  const e = cena({ campo: [[0, SAR], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); joga(e, GB); igual(exercito(e).length, 0);
});
prova(SAR, 'Goblins e Orcs que eu controlo têm resguardo {2} (Goblin Guide sim, Grizzly Bears não, Goblin do oponente não)', () => {
  const e = cena({ campo: [[0, SAR], [0, 'Goblin Guide'], [0, GB], [1, 'Goblin Guide']] });
  ok(M.temKw(e, objN(e, 0, 'Goblin Guide'), 'resguardo'), 'meu Goblin'); ok(!M.temKw(e, objN(e, 0, GB), 'resguardo'), 'Urso não'); ok(!M.temKw(e, objN(e, 1, 'Goblin Guide'), 'resguardo'), 'o do oponente não');
});

// ── Bloodgift Demon ──
const BGD = 'Bloodgift Demon';
prova(BGD, 'voa; na MINHA manutenção o jogador alvo (o oponente) compra 1 e perde 1; na manutenção dele nada', () => {
  const e = cena({ campo: [[0, BGD]] }); ok(M.temKw(e, objN(e, 0, BGD), 'voar'));
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); const v1 = vida(e, 1), h1 = mao(e, 1); andaAte(e, 'compra'); igual([vida(e, 1), mao(e, 1)], [v1, h1], 'na manutenção dele nada');
  andaAte(e, 'principal1'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); const m1 = mao(e, 1), v2 = vida(e, 1);
  andaAte(e, 'compra', noOponente); igual(mao(e, 1), m1 + 1, 'ele comprou'); igual(vida(e, 1), v2 - 1, 'e perdeu 1');
});
prova(BGD, 'posso mirar a mim mesmo: compro 1 e perco 1', () => {
  const e = cena({ campo: [[0, BGD]] }); andaAte(e, 'compra'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0);
  const m0 = mao(e); andaAte(e, 'compra', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(mao(e), m0 + 1); igual(vida(e, 0), 39);
});

// ── War of the Last Alliance ──
const WLA = 'War of the Last Alliance', YU = "Yuriko, the Tiger's Shadow";
const lendaria = (e: any, n: string) => (p: any) => p.ops ? p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o]?.n === n) || (o.id !== undefined && e.objs[o.id]?.n === n)) : -1;
prova(WLA, 'I: busca criatura lendária (Yuriko) e põe na mão; Grizzly Bears não é opção', () => {
  const e = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, WLA]] }); e.por(0, YU, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' });
  let viuUrso = false;
  joga(e, WLA, (p: any) => { if (p.ops?.some((o: any) => e.objs[o.o ?? o.id]?.n === GB)) viuUrso = true; return lendaria(e, YU)(p); });
  ok(naZona(e, 0, 'mao').includes(YU), 'Yuriko na mão'); ok(!viuUrso, 'não-lendária não é opção');
});
prova(WLA, 'III: minhas criaturas ganham golpe duplo até o fim do turno e o Anel me tenta', () => {
  const e = cena({ campo: [[0, WLA], [0, GB], [1, GB]] }); const o = objN(e, 0, WLA); ok(!e.jogs[0].anel, 'controle: sem Anel antes'); (o.marc as any).lore = 2; M.porHistoria(e, o, 1); M.avancar(e); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, GB), 'golpeDuplo'), 'meu Urso'); ok(!M.temKw(e, objN(e, 1, GB), 'golpeDuplo'), 'o dele não');
  ok(e.jogs[0].anel, 'o Anel me tentou'); andaAte(e, 'manutencao'); ok(!M.temKw(e, objN(e, 0, GB), 'golpeDuplo'), 'acaba no fim do turno');
});

// ── Bonny Pall, Clearcutter ──
const BON = 'Bonny Pall, Clearcutter';
prova(BON, 'alcance; ao entrar cria Beau, lendário azul Boi, P/R = meus terrenos (6 → 6/6; 7 → 7/7)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), ...terrenos(3, 0, IS)], mao: [[0, BON]] }); joga(e, BON);
  ok(M.temKw(e, objN(e, 0, BON), 'alcance')); const b = fichas(e, 0, 'Beau'); igual(b.length, 1, 'Beau');
  igual(pt(e, b[0]), [6, 6]); ok(M.coresEntre(e, [b[0]]).includes('U'), 'azul'); ok((M.dadoDe(e, b[0]).sub || []).includes('Ox'), 'Boi'); ok((M.dadoDe(e, b[0]).super || []).includes('Legendary'), 'lendário');
  e.por(0, 'Forest'); igual(pt(e, b[0]), [7, 7]);
});
prova(BON, 'quando eu ataco: compro 1 e posso pôr um terreno do cemitério no campo', () => {
  const e = cena({ campo: [[0, BON]] }); e.por(0, 'Forest', { zona: 'cemiterio' }); const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BON)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.ops ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Forest') : -1);
  ok(mao(e) >= m0 + 1, 'comprou'); ok(noCampo(e, 0).includes('Forest'), 'Floresta do cemitério no campo');
});

// ── Come Back Wrong ──
const CBW = 'Come Back Wrong';
prova(CBW, 'destrói a criatura alvo do oponente, ela volta sob meu controle e é sacrificada no meu final (vai ao cemitério do dono)', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], ...terrenos(3, 0, 'Swamp')], mao: [[0, CBW]] }); joga(e, CBW, alvoN(e, 'Hill Giant', 1));
  ok(noCampo(e, 0).includes('Hill Giant'), 'voltou para mim'); ok(!noCampo(e, 1).includes('Hill Giant'));
  andaAte(e, 'limpeza'); ok(!noCampo(e, 0).includes('Hill Giant'), 'sacrificado'); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'no cemitério do dono');
});

// ── Amphin Mutineer ──
const AMU = 'Amphin Mutineer';
prova(AMU, 'ao entrar exila até uma criatura não-Salamandra; o controlador dela cria Salamandra Guerreira 4/3 azul', () => {
  const e = cena({ campo: [[1, GB], ...terrenos(4, 0, IS)], mao: [[0, AMU]] }); joga(e, AMU, alvoN(e, GB, 1));
  ok(naZona(e, 1, 'exilio').includes(GB), 'Urso exilado'); const s = fichas(e, 1, 'Salamander'); igual(s.length, 1, 'ficha do oponente');
  igual(pt(e, s[0]), [4, 3]); ok(M.coresEntre(e, [s[0]]).includes('U')); ok((M.dadoDe(e, s[0]).sub || []).includes('Warrior')); igual(fichas(e, 0).length, 0, 'eu não ganho');
});
prova(AMU, 'controle: Salamandra não pode ser alvo; sem alvo não cria ficha', () => {
  const e = cena({ campo: [[1, AMU], ...terrenos(4, 0, IS)], mao: [[0, AMU]] }); let viu = false;
  joga(e, AMU, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined)) viu = true; return -1; });
  ok(!viu, 'a Salamandra dele não é alvo'); ok(noCampo(e, 1).includes(AMU)); igual(fichas(e, 1).length + fichas(e, 0).length, 0, 'nenhuma ficha');
});
prova(AMU, 'Encore {4}{U}{U} (3 jogadores): exila do cemitério e cria uma cópia com ímpeto para cada oponente', () => {
  const e = cena({ jogs: 3, campo: terrenos(6, 0, IS) }); e.por(0, AMU, { zona: 'cemiterio' }); e.perg = null!;
  ativa(e, AMU); resolveTudo(e); ok(naZona(e, 0, 'exilio').includes(AMU), 'a carta foi exilada');
  const t = fichas(e, 0, AMU); igual(t.length, 2, 'uma por oponente'); ok(t.every((o: any) => M.temKw(e, o, 'pressa')), 'ímpeto');
});
