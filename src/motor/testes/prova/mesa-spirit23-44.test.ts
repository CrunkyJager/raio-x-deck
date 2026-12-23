// src/motor/testes/prova/mesa-spirit23-44.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Rite of the Raging Storm … Speaker of the Heavens).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, mais1 } from './ajuda';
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

// ── Rite of the Raging Storm ──
const RT = 'Rite of the Raging Storm', LR = 'Lightning Rager';
prova(RT, 'manutenção de cada jogador: AQUELE jogador cria Lightning Rager 5/1 vermelho Elemental com atropelar e ímpeto', () => {
  const e = cena({ campo: [[0, RT]] }); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e);
  igual(e.turno.ativo, 1, 'turno do oponente'); const r = fichas(e, 1, LR); igual(r.length, 1, 'o oponente cria'); igual(fichas(e, 0).length, 0, 'eu não');
  igual(pt(e, r[0]), [5, 1]); ok(M.coresEntre(e, [r[0]]).includes('R'), 'vermelha'); ok((M.dadoDe(e, r[0]).sub || []).includes('Elemental'));
  ok(M.temKw(e, r[0], 'atropelar') && M.temKw(e, r[0], 'pressa'), 'atropelar e ímpeto');
});
prova(RT, 'no começo da etapa final a ficha é sacrificada', () => {
  const e = cena({ campo: [[0, RT]] }); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e); igual(fichas(e, 1, LR).length, 1);
  andaAte(e, 'limpeza'); igual(fichas(e, 1, LR).length, 0, 'sacrificada no final');
});
prova(RT, 'Lightning Rager não pode atacar você (3 jogadores: o do oponente só pode atacar o outro)', () => {
  const e = cena({ jogs: 3, campo: [[0, RT], [1, GB]] }); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e); igual(e.turno.ativo, 1);
  const r = fichas(e, 1, LR)[0]; ok(r, 'ficha do jogador 1'); ate(e, 'atacar');
  const deR = e.perg.ops.filter((o: any) => o.a === 'atacar' && o.id === r.id).map((o: any) => o.jog);
  ok(!deR.includes(0), 'não pode me atacar'); ok(deR.includes(2), 'pode atacar o outro');
  const deU = e.perg.ops.filter((o: any) => o.a === 'atacar' && o.id === objN(e, 1, GB).id).map((o: any) => o.jog);
  ok(deU.includes(0), 'controle: o Urso dele me ataca');
});

// ── Stinging Study ──
const ST = 'Stinging Study';
prova(ST, 'compra X e perde X, X = valor de mana do meu comandante na zona de comando (Hill Giant, vm 4)', () => {
  const e = cena({ cmd: ['Hill Giant'], campo: terrenos(5, 0, 'Swamp'), mao: [[0, ST]] }); const m0 = mao(e);
  joga(e, ST); igual(mao(e), m0 - 1 + 4, 'quatro cartas'); igual(vida(e, 0), 36, 'perde 4');
});
prova(ST, 'comandante no campo também conta (Grizzly Bears, vm 2)', () => {
  const e = cena({ cmd: [GB], campo: terrenos(5, 0, 'Swamp'), mao: [[0, ST]] });
  const id = e.jogs[0].zonas.comando.find((i: number) => e.objs[i].n === GB)!; M.mover(e, id, 'campo'); ok(noCampo(e, 0).includes(GB));
  const m0 = mao(e); joga(e, ST); igual(mao(e), m0 - 1 + 2); igual(vida(e, 0), 38);
});

// ── Soul's Majesty ──
const SM = "Soul's Majesty";
prova(SM, 'compra cartas igual ao poder da minha criatura alvo (Hill Giant 3)', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [0, GB], ...terrenos(5, 0, 'Forest')], mao: [[0, SM]] }); const m0 = mao(e);
  joga(e, SM, alvoN(e, 'Hill Giant')); igual(mao(e), m0 - 1 + 3);
});
prova(SM, 'controle: só criatura que eu controlo é alvo', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], [0, GB], ...terrenos(5, 0, 'Forest')], mao: [[0, SM]] }); M.avancar(e); conj(e, SM);
  if (e.perg && e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'a dele não é alvo');
});

// ── Spider-Punk ──
const SPK = 'Spider-Punk';
const tumulto = (a: string) => (p: any) => p.tipo === 'tumulto' ? p.ops.findIndex((o: any) => o.a === a) : -1;
prova(SPK, 'tumulto: entra com um marcador +1/+1 (3/2, sem ímpeto) ou com ímpeto (2/1)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, SPK]] }); joga(e, SPK, tumulto('marcador'));
  const s = objN(e, 0, SPK); igual(pt(e, s), [3, 2]); ok(!M.temKw(e, s, 'pressa'));
  const f = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, SPK]] }); joga(f, SPK, tumulto('pressa'));
  const t = objN(f, 0, SPK); igual(pt(f, t), [2, 1]); ok(M.temKw(f, t, 'pressa'), 'ímpeto');
});
prova(SPK, 'outras Aranhas minhas que entram têm tumulto (Giant Spider pergunta; Urso não)', () => {
  const e = cena({ campo: [[0, SPK], ...terrenos(6, 0, 'Forest')], mao: [[0, 'Giant Spider'], [0, GB]] });
  let pergs = 0; const conta = (p: any) => { if (p.tipo === 'tumulto') { pergs++; return p.ops.findIndex((o: any) => o.a === 'marcador'); } return -1; };
  joga(e, 'Giant Spider', conta); igual(pergs, 1, 'Aranha: tumulto'); igual(mais1(objN(e, 0, 'Giant Spider')), 1);
  joga(e, GB, conta); igual(pergs, 1, 'Urso: sem tumulto');
});
prova(SPK, 'mágicas não podem ser anuladas: meu Counterspell no Hill Giant dele não anula', () => {
  const e = cena({ campo: [[0, SPK], ...terrenos(2, 0, IS)] }); e.por(0, 'Counterspell', { zona: 'mao' }); eleConjura(e, 'Hill Giant', 'Mountain', 4);
  conj(e, 'Counterspell'); resolveTudo(e, alvoPilha(e, 'Hill Giant'));
  ok(naZona(e, 0, 'cemiterio').includes('Counterspell'), 'Counterspell resolveu'); ok(noCampo(e, 1).includes('Hill Giant'), 'o Gigante entra');
});
prova(SPK, 'controle: sem a Spider-Punk o Counterspell anula', () => {
  const e = cena({ campo: terrenos(2, 0, IS) }); e.por(0, 'Counterspell', { zona: 'mao' }); eleConjura(e, 'Hill Giant', 'Mountain', 4);
  conj(e, 'Counterspell'); resolveTudo(e, alvoPilha(e, 'Hill Giant')); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'anulado');
});
prova(SPK, 'dano não pode ser prevenido: com Fog resolvido o Urso atacante ainda tira 2 (sem a Spider-Punk: 0)', () => {
  for (const [com, perde] of [[true, 2], [false, 0]] as const) {
    const e = cena({ campo: [...(com ? [[0, SPK]] : []), [0, GB], [0, 'Forest']], mao: [[0, 'Fog']] }); joga(e, 'Fog');
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2');
    igual(vida(e, 1), 40 - perde, com ? 'com a Spider-Punk' : 'controle');
  }
});

// ── Take Up the Shield ──
const TS = 'Take Up the Shield';
prova(TS, '+1/+1 na criatura alvo; vínculo com a vida e indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains')], mao: [[0, TS]] }); joga(e, TS, alvoN(e, GB));
  const g = objN(e, 0, GB); igual(mais1(g), 1); igual(pt(e, g), [3, 3]); ok(M.temKw(e, g, 'vinculoVida') && M.temKw(e, g, 'indestrutivel'));
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); const h = objN(e, 0, GB); ok(!M.temKw(e, h, 'indestrutivel') && !M.temKw(e, h, 'vinculoVida'), 'acaba no fim do turno'); igual(mais1(h), 1, 'o marcador fica');
});
prova(TS, 'indestrutível: Murder não destrói', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Swamp')], mao: [[0, TS], [0, 'Murder']] }); joga(e, TS, alvoN(e, GB));
  joga(e, 'Murder', alvoN(e, GB)); ok(noCampo(e, 0).includes(GB), 'fica');
});
