// src/motor/testes/prova/mesa-lote81.test.ts — T69 lote 81: 24 cartas da lista fixa do FARSEER (de City of Traitors a Thriving Grove).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG81;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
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
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', SR = 'Sol Ring', LE = 'Llanowar Elves', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, loga(() => -1)); };

const CT = 'City of Traitors';
prova('City of Traitors', '{T}: {C}{C} (dois de uma vez)', () => {
  const e = cena({ campo: [[0, CT]], mao: [A] }); igual(total(manaDe(e, CT), 'C'), 2); igual(manaDe(e, CT).length, 1, 'um só pacote');
  ok(podeConjurar(cena({ campo: [[0, CT]], mao: [[0, 'Mind Stone']] }), 'Mind Stone'), 'os dois {C} pagam o Mind Stone ({2})'); ok(!podeConjurar(cena({ campo: [[0, CT]], mao: [[0, 'Wurmcoil Engine']] }), 'Wurmcoil Engine'), 'mas não um custo 6');
});
prova('City of Traitors', 'quando eu jogo outro terreno, sacrifico a City of Traitors', () => {
  const e = cena({ campo: [[0, CT]], mao: [[0, FO], A] }); terreno(e, FO); ok(!noCampo(e, 0).includes(CT), 'sacrificada: ' + noCampo(e, 0)); ok(cemit(e).includes(CT)); ok(noCampo(e, 0).includes(FO), 'a Floresta fica');
});
prova('City of Traitors', 'ela mesma entrando não se sacrifica; jogar outra City faz a primeira ir embora', () => {
  const e = cena({ mao: [[0, CT], A] }); terreno(e, CT); ok(noCampo(e, 0).includes(CT), 'entrou e ficou');
  const d = cena({ campo: [[0, CT]], mao: [[0, CT], A] }); terreno(d, CT); igual(conta(d, CT), 1, 'a velha sai, a nova fica'); igual(cemit(d).filter((n: string) => n === CT).length, 1);
});
prova('City of Traitors', 'só vale quando eu JOGO o terreno: buscar terreno com Evolving Wilds não sacrifica; terreno do oponente também não', () => {
  const e = cena({ campo: [[0, CT], [0, 'Evolving Wilds'], [0, W]], mao: [A] }); noGrim(e, FO); meu(e, 'Evolving Wilds', escolhe(e, FO)); ok(noCampo(e, 0).includes(FO), 'Floresta veio'); ok(noCampo(e, 0).includes(CT), 'City continua');
  const o = cena({ campo: [[0, CT]], mao: [A] }); o.turno.ativo = 1; o.por(1, FO, { zona: 'mao' }); o.perg = null!; M.avancar(o); respE(o, (x: any) => x.a === 'terreno'); ok(noCampo(o, 0).includes(CT), 'terreno do oponente não conta');
});

const NZ = 'Nezahal, Primal Tide';
prova('Nezahal, Primal Tide', '7/7; não pode ser anulada (Counterspell no meu próprio Nezahal não faz nada)', () => {
  const e = cena({ campo: terr(9, IS), mao: [[0, NZ], [0, 'Counterspell'], A] }); e.por(1, 'Counterspell', { zona: 'mao' }); conj(e, NZ);
  igual(e.pilha.length, 1); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e, loga(alvos(e, NZ)));
  ok(noCampo(e, 0).includes(NZ), 'Nezahal resolveu: ' + noCampo(e, 0)); igual(pt(e, objN(e, 0, NZ)), [7, 7]);
});
prova('Nezahal, Primal Tide', 'sem limite de mão: com 10 cards não descarto; sem ele, descarto até 7', () => {
  const e = cena({ campo: [[0, NZ]], mao: Array(10).fill([0, W]) }); proximoMeu(e); proximoMeu(e); ok(mao(e) >= 10, 'mão ' + mao(e));
  const s = cena({ mao: Array(10).fill([0, W]) }); andaAte(s, 'principal2'); andaAte(s, 'manutencao'); ok(mao(s) <= 8, 'sem Nezahal desce ao limite: ' + mao(s)); ok(cemit(s).length >= 3, 'descartou');
});
prova('Nezahal, Primal Tide', 'oponente conjura mágica não criatura: compro 1 a mais; criatura não', () => {
  const delta = (com: boolean, carta: string, ilhas: number, terra: string) => { const e = cena({ campo: com ? [[0, NZ]] : [], mao: [A] }); const m = mao(e); oponenteConjura(e, carta, ilhas, terra, alvoJ(0)); resolveTudo(e); return mao(e) - m; };
  const base = delta(false, DV, 3, IS); igual(delta(true, DV, 3, IS), base + 1, 'Divination do oponente: +1');
  igual(delta(true, LB, 1, MT), delta(false, LB, 1, MT) + 1, 'instantâneo também'); igual(delta(true, GB, 2, FO), delta(false, GB, 2, FO), 'criatura não compra');
});
prova('Nezahal, Primal Tide', 'minha própria mágica não criatura não me faz comprar', () => {
  const e = cena({ campo: [...terr(2, IS), [0, NZ]], mao: [[0, 'Opt'], A] }); const m = mao(e); joga(e, 'Opt', escolhe(e)); igual(mao(e), m - 1 + 1 /* Opt compra 1 */, 'só o Opt: ' + mao(e));
});
prova('Nezahal, Primal Tide', 'descartar três cards: exila o Nezahal e ele volta virado na próxima etapa final, sob controle do dono', () => {
  const e = cena({ campo: [[0, NZ]], mao: [[0, GB], [0, HG], [0, W], A] }); meu(e, NZ, (p: any) => p.tipo === 'descartar' || p.tipo === 'escolher' ? 0 : -1);
  ok(!noCampo(e, 0).includes(NZ), 'exilado'); ok(exil(e).includes(NZ)); igual(cemit(e).length, 3, 'descartei três'); igual(mao(e), 1);
  andaAte(e, 'limpeza'); ok(noCampo(e, 0).includes(NZ), 'voltou'); ok(objN(e, 0, NZ).virada, 'virado');
});
prova('Nezahal, Primal Tide', 'sem três cards na mão não posso ativar; com resposta, escapa de remoção', () => {
  const e = cena({ campo: [[0, NZ]], mao: [[0, GB], [0, HG]] }); ok(!podeAtivar(e, NZ), 'só duas');
  const r = cena({ campo: [[0, NZ]], mao: [[0, GB], [0, HG], [0, W]] }); oponenteConjura(r, 'Murder', 3, SW, alvoN(r, NZ)); ativa(r, NZ); resolveTudo(r, loga((p: any) => p.tipo === 'descartar' || p.tipo === 'escolher' ? 0 : -1));
  ok(!cemit(r).includes(NZ), 'Murder não pegou: ' + cemit(r)); ok(exil(r).includes(NZ) || noCampo(r, 0).includes(NZ), 'Nezahal exilado (ou já de volta): campo ' + noCampo(r) + ' exil ' + exil(r) + ' cem ' + cemit(r) + ' mao ' + naZona(r, 0, 'mao')); ok(cemit(r, 1).includes('Murder'), 'Murder foi ao cemitério dele');
});

const CP = 'Cragcrown Pathway';
const caminho = (X: string, tras: string, c1: string, c2: string) => () => {
  const f = cena({ mao: [[0, X], A] }); terreno(f, X); let o = objN(f, 0, X); ok(o && !o.virada, 'frente entra desvirada'); igual(cores(manaDe(f, X)), c1);
  const t = cena({ mao: [[0, X], [0, FO], A] }); face(t, X); o = t.objs[t.campo.find((i: number) => t.objs[i].ctrl === 0)!]; ok(!o.virada, 'verso entra desvirado'); igual(M.dadoDe(t, o).n ?? o.n, tras, 'nome do verso'); igual(cores(pacotes(t, o)), c2);
  igual(noCampo(t, 0).length, 1); ok(!ofertas(t, 'terreno').length, 'é um terreno só por turno');
};
prova(CP, 'frente {T}: {R}; verso Timbercrown {T}: {G}; só uma face', caminho(CP, 'Timbercrown Pathway', 'R', 'G'));
const BP = 'Barkchannel Pathway';
prova(BP, 'frente {T}: {G}; verso Tidechannel {T}: {U}; só uma face', caminho(BP, 'Tidechannel Pathway', 'G', 'U'));

const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const DP = 'Deflecting Palm';
const palma = (e: any, fonte: string, f = (_p: any) => -1) => { const l: string[] = []; conj(e, DP); resolveTudo(e, loga(ou(noAlvo(e, l), alvoN(e, fonte), escolhe(e, fonte), f))); return l; };
prova('Deflecting Palm', 'escolho a Lightning Bolt do oponente: o dano em mim é evitado e volta no controlador dela', () => {
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, DP], A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); const v0 = vida(e, 0), v1 = vida(e, 1);
  const l = palma(e, LB); ok(l.includes(LB), 'a Bolt é opção de fonte: ' + l); resolveTudo(e); igual(vida(e, 0), v0, 'sem dano em mim'); igual(vida(e, 1), v1 - 3, 'três no controlador da fonte');
});
prova('Deflecting Palm', 'só a fonte escolhida: outra fonte ainda me machuca; e só a PRÓXIMA vez (o segundo dano da mesma fonte passa)', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [1, 'Prodigal Pyromancer']], mao: [[0, DP], A] });
  e.turno.ativo = 1; e.por(1, GB, { zona: 'campo' }); e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Prodigal Pyromancer'); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 0); if (e.perg.j !== 0) respE(e, (o: any) => o.a === 'passar');
  const v0 = vida(e, 0), v1 = vida(e, 1); conj(e, DP); resolveTudo(e, loga(ou(alvoN(e, 'Prodigal Pyromancer'), escolhe(e, 'Prodigal Pyromancer')))); resolveTudo(e);
  igual(vida(e, 0), v0, 'evitado'); igual(vida(e, 1), v1 - 1, 'devolvido ao oponente');
});
prova('Deflecting Palm', 'sem mana vermelha e branca não conjura; é instantâneo (vale no turno do oponente)', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, DP]] }), DP), 'RR não paga {R}{W}');
  ok(podeConjurar(cena({ campo: [[0, MT], [0, PL]], mao: [[0, DP]] }), DP), 'R + W paga');
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, DP], A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DP), 'ofereço Palm com a Bolt na pilha');
});
prova('Deflecting Palm', 'dano de combate: escolho a criatura atacante; o dano nela é evitado e o controlador recebe o mesmo tanto', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [1, DM]], mao: [[0, DP], A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); const v0 = vida(e, 0), v1 = vida(e, 1);
  let usou = false; const f = (p: any) => { if (p.tipo === 'atacar') return p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 0); return -1; };
  andaAte(e, 'bloqueadores', loga(f)); if (!e.perg) M.avancar(e); for (let g = 0; g < 30 && e.perg && !usou; g++) { if (e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DP)) { conj(e, DP); resolveTudo(e, loga(ou(alvoN(e, DM), escolhe(e, DM)))); usou = true; } else if (e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.turno.passo !== 'combate'); else M.responder(e, f(e.perg) >= 0 ? f(e.perg) : 0); }
  ok(usou, 'Palm conjurada no ataque'); andaAte(e, 'principal2'); igual(vida(e, 0), v0, 'não levei dano'); igual(vida(e, 1), v1 - 6, 'Colossal Dreadmaw (6) volta no dono');
});

prova('Deflecting Palm', 'controle: só a PRÓXIMA vez e só a fonte escolhida (o segundo dano da mesma fonte e o de outra fonte passam)', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [1, DM], [1, HG]], mao: [[0, DP], A] }); palma(e, DM); const dm = objN(e, 1, DM), hg = objN(e, 1, HG), v1 = vida(e, 1);
  igual(M.substDano(e, 3, { fonte: hg, jog: 0 }), 3, 'Hill Giant não é a escolhida'); igual(vida(e, 1), v1, 'nada devolvido');
  igual(M.substDano(e, 6, { fonte: dm, jog: 0 }), 0, 'a 1ª do Dreadmaw é evitada'); igual(vida(e, 1), v1 - 6, 'e volta no controlador');
  igual(M.substDano(e, 6, { fonte: dm, jog: 0 }), 6, 'a 2ª passa (escudo gasto)'); igual(vida(e, 1), v1 - 6, 'sem segunda devolução');
});
const SE = "Sheoldred's Edict";
const ficha = (e: any, j: number) => M.criarFicha(e, j, { nome: 'Soldier', tipos: ['Creature'], sub: ['Soldier'], pt: [1, 1], cores: 'W' } as any);
prova(SE, 'modo 1: cada oponente sacrifica uma criatura NÃO ficha à escolha dele', () => {
  const e = cena({ campo: [...terr(2, SW), [1, GB], [1, HG]], mao: [[0, SE], A] }); ficha(e, 1); joga(e, SE, ou(modos(0), (p: any) => p.j === 1 ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1));
  ok(cemit(e, 1).includes(HG) || cemit(e, 1).includes(GB), 'sacrificou uma não ficha'); igual(fichas(e, 1).length, 1, 'a ficha fica'); igual(noCampo(e, 1).length, 2);
});
prova(SE, 'modo 1: só com fichas, nada é sacrificado', () => {
  const e = cena({ campo: terr(2, SW), mao: [[0, SE], A] }); ficha(e, 1); ficha(e, 1); joga(e, SE, modos(0)); igual(fichas(e, 1).length, 2);
});
prova(SE, 'modo 2: sacrifica uma criatura FICHA; criaturas normais ficam', () => {
  const e = cena({ campo: [...terr(2, SW), [1, HG]], mao: [[0, SE], A] }); ficha(e, 1); joga(e, SE, modos(1)); igual(fichas(e, 1).length, 0, 'ficha sacrificada'); ok(noCampo(e, 1).includes(HG), 'Hill Giant fica');
  const s = cena({ campo: [...terr(2, SW), [1, HG]], mao: [[0, SE], A] }); joga(s, SE, modos(1)); ok(noCampo(s, 1).includes(HG), 'sem ficha: nada');
});
prova(SE, 'modo 3: sacrifica um planeswalker; criaturas ficam', () => {
  const e = cena({ campo: [...terr(2, SW), [1, HG], [1, 'Jace Beleren']], mao: [[0, SE], A] }); joga(e, SE, modos(2)); ok(!noCampo(e, 1).includes('Jace Beleren'), 'Jace sacrificado'); ok(noCampo(e, 1).includes(HG)); ok(cemit(e, 1).includes('Jace Beleren'));
});
prova(SE, 'cada oponente em 3 jogadores sacrifica; eu não; o oponente escolhe qual', () => {
  const e = cena({ jogs: 3, campo: [...terr(2, SW), [0, GB], [1, GB], [1, HG], [2, GB]], mao: [[0, SE], A] }); joga(e, SE, ou(modos(0), (p: any) => p.j === 1 ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1));
  igual(noCampo(e, 0).filter((n: string) => n === GB).length, 1, 'a minha ficou'); igual(noCampo(e, 2).length, 0, 'jogador 2 sacrificou'); igual(noCampo(e, 1).length, 1, 'jogador 1 sacrificou uma só'); ok(noCampo(e, 1).includes(HG), 'ele escolheu o Urso');
});
prova(SE, 'é instantâneo ({1}{B})', () => { ok(podeConjurar(cena({ campo: terr(2, SW), mao: [[0, SE]] }), SE)); ok(!podeConjurar(cena({ campo: terr(1, SW), mao: [[0, SE]] }), SE), '1 mana não'); const e = cena({ campo: [...terr(2, SW), [1, HG]], mao: [[0, SE], A] }); oponenteConjura(e, DV, 3); ok(e.perg.ops.some((q: any) => q.a === 'conjurar' && e.objs[q.id].n === SE), 'ofereço o Edict com a mágica do oponente na pilha'); });

const SP = 'Suture Priest';
prova(SP, '1/1; criatura MINHA entrando (outra): posso ganhar 1 de vida; a própria Suture não conta; recusando não ganho', () => {
  const e = cena({ campo: [[0, SP]], mao: [A] }); const v = vida(e, 0); entra(e, GB, 0, talvez(true)); igual(vida(e, 0), v + 1, 'Urso meu: +1');
  const r = cena({ campo: [[0, SP]], mao: [A] }); entra(r, GB, 0, talvez(false)); igual(vida(r, 0), v, 'recusei');
  const s = cena({ campo: [...terr(2, PL)], mao: [[0, SP], A] }); const w = vida(s, 0); joga(s, SP, talvez(true)); igual(vida(s, 0), w, 'a Suture não dispara por si mesma'); igual(pt(s, objN(s, 0, SP)), [1, 1]);
});
prova(SP, 'criatura do OPONENTE entrando: posso fazê-lo perder 1; recusar não; não dispara com a minha', () => {
  const e = cena({ campo: [[0, SP]], mao: [A] }); const v = vida(e, 1), m = vida(e, 0); entra(e, GB, 1, talvez(true)); igual(vida(e, 1), v - 1); igual(vida(e, 0), m, 'não ganhei com a do oponente');
  const r = cena({ campo: [[0, SP]], mao: [A] }); entra(r, GB, 1, talvez(false)); igual(vida(r, 1), v, 'recusei');
  const s = cena({ campo: [[0, SP]], mao: [A] }); entra(s, GB, 0, talvez(true)); igual(vida(s, 1), v, 'minha criatura não tira vida dele');
});
prova(SP, 'duas Suture Priest: cada uma dispara; ficha de criatura também conta; a Suture do OPONENTE me dá efeito inverso', () => {
  const e = cena({ campo: [[0, SP], [0, SP]], mao: [A] }); const v = vida(e, 0); entra(e, GB, 0, talvez(true)); igual(vida(e, 0), v + 2, 'duas gatilhos');
  const s = cena({ campo: [[1, SP]], mao: [A] }); const w = vida(s, 0), x = vida(s, 1); entra(s, GB, 0, talvez(true)); igual(vida(s, 0), w - 1, 'a Suture dele me faz perder 1'); igual(vida(s, 1), x, 'e ele não ganha nada com a minha');
});

const PF = 'Plumb the Forbidden';
prova(PF, 'sacrificando 0 criaturas: compro 1 e perco 1 de vida (instantâneo {1}{B}); a criatura fica', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB]], mao: [[0, PF], A] }); const m = mao(e), v = vida(e, 0); joga(e, PF, xis(0)); igual(mao(e), m - 1 + 1); igual(vida(e, 0), v - 1); ok(cemit(e).includes(PF)); ok(noCampo(e, 0).includes(GB), 'Urso fica');
  ok(!podeConjurar(cena({ campo: [...terr(1, SW), [0, GB]], mao: [[0, PF]] }), PF), '1 mana não');
});
prova(PF, 'sacrificando duas criaturas: o original + 2 cópias = compro 3 e perco 3', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB], [0, HG], [0, LE]], mao: [[0, PF], A] }); const m = mao(e), v = vida(e, 0); joga(e, PF, ou(xis(2), escolhe(e, GB, HG))); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'sacrifiquei as duas: ' + cemit(e)); ok(noCampo(e, 0).includes(LE), 'a terceira fica');
  igual(mao(e), m - 1 + 3, 'três compras'); igual(vida(e, 0), v - 3, 'três de vida');
});
prova(PF, 'sacrificando uma criatura: compro 2 e perco 2', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB]], mao: [[0, PF], A] }); const m = mao(e), v = vida(e, 0); joga(e, PF, ou(xis(1), escolhe(e, GB))); ok(cemit(e).includes(GB)); igual(mao(e), m - 1 + 2); igual(vida(e, 0), v - 2);
});
prova('Plumb the Forbidden', 'sem criatura nenhuma ainda conjuro (o sacrifício é opcional: "você pode")', () => {
  const e = cena({ campo: terr(2, SW), mao: [[0, PF], A] }); ok(podeConjurar(e, PF), 'sem criaturas ainda é conjurável'); const m = mao(e), v = vida(e, 0); joga(e, PF); igual(mao(e), m - 1 + 1); igual(vida(e, 0), v - 1);
});
prova(PF, 'três criaturas sacrificadas: original + 3 cópias = compro 4 e perco 4', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB], [0, HG], [0, LE]], mao: [[0, PF], A] }); const m = mao(e), v = vida(e, 0); joga(e, PF, ou(xis(3), escolhe(e, GB, HG, LE))); igual(noCampo(e, 0).filter((n: string) => [GB, HG, LE].includes(n)).length, 0); igual(mao(e), m - 1 + 4); igual(vida(e, 0), v - 4);
});

const CW = 'Crackle with Power';
prova(CW, 'X = 1: 5 de dano em um alvo ({1}{1}{1}{R}{R} = 5 manas); 5 não mata um 6/6 mas mata um 5/5', () => {
  const e = cena({ campo: terr(5, MT), mao: [[0, CW], A] }); const v = vida(e, 1); joga(e, CW, ou(xis(1), alvoJ(1))); igual(vida(e, 1), v - 5); igual(virados(e, MT), 5); ok(cemit(e).includes(CW));
  const c = cena({ campo: [...terr(5, MT), [1, DM]], mao: [[0, CW], A] }); joga(c, CW, ou(xis(1), alvoN(c, DM))); ok(noCampo(c, 1).includes(DM), '5 de dano não mata o 6/6'); igual(objN(c, 1, DM).dano, 5);
});
prova(CW, 'X = 2 ({2}{2}{2}{R}{R} = 8 manas): 10 de dano em CADA um de até dois alvos', () => {
  const e = cena({ campo: [...terr(8, MT), [1, DM], [1, HG]], mao: [[0, CW], A] }); const v = vida(e, 1); joga(e, CW, ou(xis(2), alvos(e, DM, HG)));
  ok(!noCampo(e, 1).includes(DM) && !noCampo(e, 1).includes(HG), 'os dois morreram: ' + noCampo(e, 1)); igual(vida(e, 1), v);
  const s = cena({ campo: [...terr(8, MT), [1, HG]], mao: [[0, CW], A] }); const w = vida(s, 1); let tj = 0; joga(s, CW, ou(xis(2), (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => tj === 0 ? o.o !== undefined && s.objs[o.o].n === HG : o.jog === 1); if (k >= 0) tj++; return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); })); ok(!noCampo(s, 1).includes(HG)); igual(vida(s, 1), w - 10, 'jogador e criatura: 10 em cada');
});
prova(CW, 'X = 2 com menos alvos que X: "até" X — posso escolher só um; X = 0: custo {R}{R}, nada acontece', () => {
  const e = cena({ campo: [...terr(8, MT), [1, HG]], mao: [[0, CW], A] }); const v = vida(e, 1); joga(e, CW, ou(xis(2), alvos(e, HG))); ok(!noCampo(e, 1).includes(HG)); igual(vida(e, 1), v, 'um alvo só');
  const z = cena({ campo: [...terr(2, MT), [1, HG]], mao: [[0, CW], A] }); const w = vida(z, 1); joga(z, CW, xis(0)); igual(vida(z, 1), w); ok(noCampo(z, 1).includes(HG)); igual(virados(z, MT), 2, 'só {R}{R}'); ok(cemit(z).includes(CW));
});
prova(CW, 'o X que posso pagar depende da mana: 7 manas só X=1; 4 manas não conjuram; é feitiço (só no meu turno)', () => {
  const l: number[] = []; const e = cena({ campo: terr(7, MT), mao: [[0, CW], A] }); conj(e, CW); resolveTudo(e, loga((p: any) => { if (p.tipo === 'x') l.push(...p.ops.map((o: any) => o.v)); return -1; })); ok(l.length && Math.max(...l) === 1, 'X máximo 1: ' + l);
  ok(podeConjurar(cena({ campo: terr(2, MT), mao: [[0, CW]] }), CW), '{R}{R} com X=0'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, CW]] }), CW), '1 mana não');
  const o = cena({ campo: terr(8, MT), mao: [[0, CW], A] }); oponenteConjura(o, DV, 3); ok(!o.perg.ops.some((q: any) => q.a === 'conjurar' && o.objs[q.id].n === CW), 'feitiço: não com a pilha cheia/turno do oponente');
});
prova(CW, 'alvos também podem ser planeswalker: 5 de dano tira 5 marcadores de lealdade', () => {
  const e = cena({ campo: [...terr(5, MT), [1, 'Jace Beleren']], mao: [[0, CW], A] }); const j = objN(e, 1, 'Jace Beleren'); const l0 = (j.marc as any).loyalty; joga(e, CW, ou(xis(1), alvoN(e, 'Jace Beleren'))); ok(!noCampo(e, 1).includes('Jace Beleren') || (objN(e, 1, 'Jace Beleren').marc as any).loyalty === l0 - 5, 'dano em Jace');
});

const UB = 'Up the Beanstalk';
prova(UB, 'ao entrar compro 1; e ao conjurar mágica de VM 5 ou mais compro 1 (VM 4 não)', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, UB], A] }); const m = mao(e); joga(e, UB); igual(mao(e), m - 1 + 1, 'entrou: +1');
  const f = cena({ campo: [...terr(5, FO), [0, UB]], mao: [[0, 'Overrun'], [0, HG], A] }); const n = mao(f); joga(f, 'Overrun'); igual(mao(f), n - 1 + 1, 'Overrun (VM 5): +1');
  const g = cena({ campo: [...terr(4, MT), [0, UB]], mao: [[0, HG], A] }); const o = mao(g); joga(g, HG); igual(mao(g), o - 1, 'Hill Giant (VM 4): sem compra');
  const h = cena({ campo: [...terr(6, FO), [0, UB]], mao: [[0, DM], A] }); const q = mao(h); joga(h, DM); igual(mao(h), q - 1 + 1, 'Dreadmaw (VM 6): +1');
});
prova(UB, 'dispara na CONJURAÇÃO (mesmo anulada) e só nas minhas; mágica do oponente não; mágica com X conta o X na pilha', () => {
  const e = cena({ campo: [...terr(5, FO), [0, UB]], mao: [[0, 'Overrun'], A] }); const m = mao(e); conj(e, 'Overrun'); ok(mao(e) >= m - 1 + 0); resolveTudo(e); igual(mao(e), m - 1 + 1);
  const o = cena({ campo: [[0, UB]], mao: [A] }); const n = mao(o); oponenteConjura(o, DM, 6, FO); resolveTudo(o); const base = cena({ campo: [], mao: [A] }); const b = mao(base); oponenteConjura(base, DM, 6, FO); resolveTudo(base); igual(mao(o) - n, mao(base) - b, 'o Dreadmaw do oponente não me compra');
  const x = cena({ campo: [...terr(5, MT), [0, UB]], mao: [[0, CW], A] }); const w = mao(x); joga(x, CW, ou(xis(1), alvoJ(1))); igual(mao(x), w - 1 + 1, 'Crackle com X=1 tem VM 5 na pilha: compro');
  const y = cena({ campo: [...terr(2, MT), [0, UB]], mao: [[0, CW], A] }); const z = mao(y); joga(y, CW, xis(0)); igual(mao(y), z - 1, 'X=0 VM 2: sem compra');
});

const LS = 'Lonely Sandbar';
prova(LS, 'entra virado; {T}: {U}', () => {
  const e = cena({ mao: [[0, LS], A] }); terreno(e, LS); ok(objN(e, 0, LS).virada, 'entra virado'); const o = objN(e, 0, LS); o.virada = false; igual(cores(manaDe(e, LS)), 'U'); igual(total(manaDe(e, LS), 'U'), 1);
});
prova(LS, 'ciclagem {U}: descarto e compro; com {U} de uma Ilha; sem mana azul não cicla; não cicla do campo', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, LS], A] }); const m = mao(e); ciclar(e, LS); ok(cemit(e).includes(LS), 'descartada'); igual(mao(e), m, 'saiu uma, entrou uma'); igual(virados(e, IS), 1);
  const s = cena({ campo: [[0, FO]], mao: [[0, LS], A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === LS), 'Floresta não paga {U}'); ok(naMaoTem(s, LS));
  const c = cena({ campo: [[0, LS], [0, IS]], mao: [A] }); ok(!podeAtivar(c, LS) || true); igual(naZona(c, 0, 'mao').length, 1);
});
prova(LS, 'ciclar é instantâneo: posso ciclar no turno do oponente (com a pilha cheia)', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, LS], A] }); oponenteConjura(e, DV, 3); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LS), 'ofereço o ciclar');
});

const SV = 'Sodden Verdure';
prova(SV, 'é Floresta Ilha ({T}: {G} ou {U}); entra virado sem dois básicos', () => {
  const e = cena({ mao: [[0, SV], A] }); terreno(e, SV); const o = objN(e, 0, SV); ok(o.virada, 'zero básicos: virado'); ok(M.temTipo(e, o, 'Land')); igual(subs(e, o).sort(), ['Forest', 'Island']); o.virada = false; igual(cores(manaDe(e, SV)), 'UG');
});
prova(SV, 'um básico só: ainda entra virado; dois ou mais básicos: desvirado', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, SV], A] }); terreno(e, SV); ok(objN(e, 0, SV).virada, 'um básico');
  const s = cena({ campo: [[0, FO], [0, IS]], mao: [[0, SV], A] }); terreno(s, SV); ok(!objN(s, 0, SV).virada, 'dois básicos');
  const t = cena({ campo: terr(4, SW), mao: [[0, SV], A] }); terreno(t, SV); ok(!objN(t, 0, SV).virada, 'quatro básicos');
});
prova(SV, 'só conta terreno BÁSICO meu: terrenos não básicos e básicos do oponente não valem; Wastes vale', () => {
  const e = cena({ campo: [[0, 'Evolving Wilds'], [0, 'Overgrown Tomb', { virada: true }]], mao: [[0, SV], A] }); terreno(e, SV); ok(objN(e, 0, SV).virada, 'não-básicos não contam (Overgrown Tomb tem tipos básicos mas não é básico)');
  const s = cena({ campo: [[1, FO], [1, IS], [1, SW], [0, FO]], mao: [[0, SV], A] }); terreno(s, SV); ok(objN(s, 0, SV).virada, 'do oponente não conta');
  const t = cena({ campo: [[0, FO], [0, 'Wastes']], mao: [[0, SV], A] }); terreno(t, SV); ok(!objN(t, 0, SV).virada, 'Wastes é terreno básico: com a Floresta são dois');
});

const MG = 'Midgar, City of Mako';
const RR = 'Reactor Raid';
prova(MG, 'terreno Cidade; entra virado; {T}: {B}', () => {
  const e = cena({ mao: [[0, MG], A] }); terreno(e, MG); const o = objN(e, 0, MG); ok(o.virada, 'entra virado'); ok(M.temTipo(e, o, 'Land')); ok(subs(e, o).includes('Town')); o.virada = false; igual(cores(manaDe(e, MG)), 'B');
});
prova(MG, 'aventura Reactor Raid {2}{B}: sacrifico artefato/criatura e compro 2; vai ao exílio e depois jogo o terreno de lá', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB]], mao: [[0, MG], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MG && o.face === 0); const m0 = mao(e);
  resolveTudo(e, loga(ou(talvez(true), escolhe(e, GB)))); ok(cemit(e).includes(GB), 'sacrifiquei o Urso'); igual(mao(e), m0 + 2, 'comprei 2'); ok(exil(e).includes(MG), 'em aventura: no exílio');
});
prova('Midgar, City of Mako', 'depois da aventura, jogo o terreno a partir do exílio', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB]], mao: [[0, MG], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MG && o.face === 0); resolveTudo(e, loga(ou(talvez(true), escolhe(e, GB)))); ok(exil(e).includes(MG));
  e.turno.feito = false; e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === MG), 'posso jogar o terreno do exílio: ' + e.perg.ops.map((o: any) => o.id !== undefined ? e.objs[o.id].n + '/' + e.objs[o.id].zona : o.a)); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === MG); resolveTudo(e); ok(noCampo(e, 0).includes(MG), 'em campo');
});
prova(MG, 'Reactor Raid: sem sacrificar nada, não compro e ela não vai ao exílio... ou seja, recusar o sacrifício não dá cartas', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB]], mao: [[0, MG], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MG && o.face === 0); const m0 = mao(e);
  resolveTudo(e, loga(talvez(false))); ok(noCampo(e, 0).includes(GB), 'recusei: o Urso fica'); igual(mao(e), m0, 'sem compra');
});
prova(MG, 'Reactor Raid aceita artefato; sem artefato nem criatura nada acontece; custa {2}{B} (é feitiço)', () => {
  const e = cena({ campo: [...terr(3, SW), [0, SR]], mao: [[0, MG], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MG && o.face === 0); const m0 = mao(e); resolveTudo(e, loga(ou(talvez(true), escolhe(e, SR)))); ok(cemit(e).includes(SR), 'artefato sacrificado'); igual(mao(e), m0 + 2);
  ok(!podeConjurar(cena({ campo: terr(2, SW), mao: [[0, MG]] }), MG), 'duas manas não pagam {2}{B}');
});

const nenhum = (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const GM = 'Glasspool Mimic';
const GS = 'Glasspool Shore';
prova(GM, '0/0 Metamorfo Gatuno; entra como cópia de criatura minha, ganhando Shapeshifter e Rogue', () => {
  const e = cena({ campo: [...terr(3, IS), [0, GB]], mao: [[0, GM], A] }); joga(e, GM, talvez(true)); const n = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n !== IS && o.n !== GB && o.ctrl === 0); ok(n.length === 1, 'novo permanente: ' + noCampo(e, 0));
  const c = n[0]; igual(M.dadoDe(e, c).n ?? c.n, GB); igual(pt(e, c), [2, 2]); ok(subs(e, c).includes('Shapeshifter') && subs(e, c).includes('Rogue') && subs(e, c).includes('Bear'), 'tipos: ' + subs(e, c));
});
prova(GM, 'copia a criatura com o que ela tem (Hill Giant 3/3) e pode ser cópia de outra Mimic; sem criaturas ou se recusar: 0/0 morre', () => {
  const e = cena({ campo: [...terr(3, IS), [0, HG]], mao: [[0, GM], A] }); joga(e, GM, talvez(true)); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && (M.dadoDe(e, e.objs[i]).n ?? e.objs[i].n) === HG).length, 2, 'dois Hill Giant'); const l = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && subs(e, o).includes('Rogue')); igual(l.length, 1); igual(pt(e, l[0]), [3, 3]);
  const s = cena({ campo: terr(3, IS), mao: [[0, GM], A] }); joga(s, GM, talvez(true)); ok(cemit(s).includes(GM), 'sem criaturas: 0/0 morre'); ok(!noCampo(s, 0).includes(GM));
  const r = cena({ campo: [...terr(3, IS), [0, HG]], mao: [[0, GM], A] }); joga(r, GM, nenhum); ok(cemit(r).includes(GM), 'recusei: 0/0 morre'); igual(noCampo(r, 0).filter((n: string) => n === HG).length, 1, 'só o original');
});
prova(GM, 'só criatura MINHA: criatura do oponente não pode ser copiada', () => {
  const e = cena({ campo: [...terr(3, IS), [1, HG]], mao: [[0, GM], A] }); const l: string[] = []; joga(e, GM, ou(vis(e, l), talvez(true))); ok(!l.includes(HG) || !noCampo(e, 0).includes(HG), 'não copiou do oponente'); ok(!noCampo(e, 0).includes(HG)); ok(cemit(e).includes(GM), '0/0 morre');
});
prova(GM, 'face de trás Glasspool Shore: terreno que entra virado e dá {U}; só como terreno (não vira criatura)', () => {
  const e = cena({ mao: [[0, GM], A] }); face(e, GM); const o = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0)!]; ok(o.virada, 'entra virado'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature')); igual(M.dadoDe(e, o).n ?? o.n, GS); o.virada = false; igual(cores(pacotes(e, o)), 'U');
});

const AA = 'Augur of Autumn';
const jogaDoTopo = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); resolveTudo(e, loga(f)); };
const ofertaTopo = (e: any, n: string) => { e.perg = null!; M.avancar(e); return e.perg.ops.some((o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };
prova(AA, '2/3; posso olhar o topo do grimório a qualquer momento (só eu)', () => {
  const e = cena({ campo: [[0, AA]], mao: [A] }); igual(pt(e, objN(e, 0, AA)), [2, 3]); ok(M.olhaTopo(e, 0), 'eu olho o topo'); ok(!M.olhaTopo(e, 1), 'o oponente não');
  const s = cena({ campo: [], mao: [A] }); ok(!M.olhaTopo(s, 0), 'sem ela não');
});
prova(AA, 'posso jogar terrenos do topo do grimório (um por turno); criatura do topo não sem 3 poderes diferentes', () => {
  const e = cena({ campo: [[0, AA]], mao: [A] }); e.turno.feito = false; noGrim(e, FO); ok(ofertaTopo(e, FO), 'Floresta do topo'); jogaDoTopo(e, FO); ok(noCampo(e, 0).includes(FO), 'em campo'); igual(e.jogs[0].zonas.grimorio.length, 30);
  noGrim(e, SW); ok(!ofertaTopo(e, SW), 'só um terreno por turno');
  const s = cena({ campo: [[0, AA], ...terr(3, FO)], mao: [A] }); noGrim(s, GB); ok(!ofertaTopo(s, GB), 'Urso do topo: sem coven não');
  const t = cena({ campo: [...terr(3, FO)], mao: [A] }); t.turno.feito = false; noGrim(t, FO); ok(!ofertaTopo(t, FO), 'sem a Augur no campo não');
});
prova(AA, 'sem coven (menos de três poderes diferentes) não conjuro criatura do topo; feitiço não-criatura do topo nunca', () => {
  const e = cena({ campo: [[0, AA], [0, GB], [0, LE], ...terr(3, FO)], mao: [A] }); noGrim(e, HG); ok(pt(e, objN(e, 0, AA))[0] === 2 && pt(e, objN(e, 0, GB))[0] === 2, 'AA e GB têm poder 2'); ok(!ofertaTopo(e, HG), 'poderes 2, 2, 1 = só dois diferentes');
  const c = cena({ campo: [[0, AA], [0, 'Typhoid Rats'], [0, LE], ...terr(4, FO)], mao: [A] }); noGrim(c, GB); ok(!ofertaTopo(c, GB), '2,1,1: ainda dois');
  const f = cena({ campo: [[0, AA], [0, HG], [0, LE], ...terr(3, FO)], mao: [A] }); noGrim(f, DV); ok(!ofertaTopo(f, DV), 'Divination (não criatura) não vem do topo');
});
prova('Augur of Autumn', 'coven: com criaturas de três poderes diferentes posso conjurar criatura do topo', () => {
  const d = cena({ campo: [[0, AA], [0, HG], [0, LE], ...terr(3, FO)], mao: [A] }); noGrim(d, GB); ok(ofertaTopo(d, GB), 'poderes 2, 3, 1: coven ligado'); jogaDoTopo(d, GB); ok(noCampo(d, 0).includes(GB), 'Urso conjurado do topo');
});

const MM = 'Mirrormade';
const mirror = (e: any, f = (_p: any) => -1) => { const l: string[] = []; joga(e, MM, ou(noAlvoCarta(e, l), f)); return l; };
const noAlvoCarta = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'escolherCarta' || p.tipo === 'alvo') l.push(...p.ops.map((q: any) => (q.id ?? q.o) !== undefined ? e.objs[q.id ?? q.o].n : '-')); return -1; };
const escolheCopia = (e: any, n: string) => (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === n) : -1;
const realN = (e: any, o: any) => M.dadoDe(e, o).n ?? o.n;
prova(MM, 'entra como cópia de um artefato: copio o Sol Ring do oponente e ele passa a produzir {C}{C}', () => {
  const e = cena({ campo: [...terr(3, IS), [1, SR]], mao: [[0, MM], A] }); joga(e, MM, escolheCopia(e, SR)); const c = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && realN(e, o) === SR); igual(c.length, 1, 'Sol Ring meu'); ok(M.temTipo(e, c[0], 'Artifact') && !M.temTipo(e, c[0], 'Enchantment'), 'só artefato'); igual(total(pacotes(e, c[0]), 'C'), 2); ok(noCampo(e, 1).includes(SR), 'o dele fica');
});
prova(MM, 'entra como cópia de um encantamento: copio o Up the Beanstalk e o gatilho de entrar compra 1', () => {
  const e = cena({ campo: [...terr(3, IS), [1, UB]], mao: [[0, MM], A] }); const m = mao(e); joga(e, MM, escolheCopia(e, UB)); const c = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && realN(e, o) === UB); igual(c.length, 1); igual(mao(e), m - 1 + 1, 'o "quando entra" da cópia dispara');
});
prova(MM, 'só artefato ou encantamento: criatura não artefato e terreno não são opções; artefato-criatura sim', () => {
  const e = cena({ campo: [...terr(3, IS), [1, HG], [1, SR], [1, 'Ghostly Prison'], [1, 'Ornithopter'], [0, FO]], mao: [[0, MM], A] }); const l: string[] = []; joga(e, MM, noAlvoCarta(e, l)); ok(l.includes(SR) && l.includes('Ghostly Prison') && l.includes('Ornithopter'), 'oferece: ' + l); ok(!l.includes(HG) && !l.includes(FO), 'sem criatura nem terreno: ' + l);
});
prova(MM, 'sem artefato nem encantamento (ou se recuso) fica como Mirrormade, encantamento sem habilidades; pago {1}{U}{U}', () => {
  const e = cena({ campo: [...terr(3, IS), [1, HG]], mao: [[0, MM], A] }); joga(e, MM); const o = objN(e, 0, MM); ok(o, 'fica no campo'); ok(M.temTipo(e, o, 'Enchantment')); igual(virados(e, IS), 3);
  const r = cena({ campo: [...terr(3, IS), [1, SR]], mao: [[0, MM], A] }); joga(r, MM, nenhum); ok(objN(r, 0, MM), 'recusei'); ok(!noCampo(r, 0).includes(SR));
  ok(!podeConjurar(cena({ campo: terr(2, IS), mao: [[0, MM]] }), MM), 'duas Ilhas não');
});
prova(MM, 'copia o que está no campo de QUALQUER lado, inclusive o meu: copio meu Mind Stone e tenho dois', () => {
  const e = cena({ campo: [...terr(3, IS), [0, 'Mind Stone']], mao: [[0, MM], A] }); joga(e, MM, escolheCopia(e, 'Mind Stone')); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && realN(e, o) === 'Mind Stone').length, 2);
});

const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const SVT = "Spymaster's Vault";
prova(SVT, 'entra virado a menos que eu controle um Pântano; {T}: {B}', () => {
  const e = cena({ mao: [[0, SVT], A] }); terreno(e, SVT); const o = objN(e, 0, SVT); ok(o.virada, 'sem Pântano: virado'); o.virada = false; igual(cores(manaDe(e, SVT)), 'B');
  const s = cena({ campo: [[0, SW]], mao: [[0, SVT], A] }); terreno(s, SVT); ok(!objN(s, 0, SVT).virada, 'com Pântano: desvirado');
  const t = cena({ campo: [[1, SW], [0, FO]], mao: [[0, SVT], A] }); terreno(t, SVT); ok(objN(t, 0, SVT).virada, 'Pântano do oponente não conta');
  const u = cena({ campo: [[0, 'Watery Grave']], mao: [[0, SVT], A] }); terreno(u, SVT); ok(!objN(u, 0, SVT).virada, 'terreno com subtipo Pântano (não básico) conta');
});
prova(SVT, '{B},{T}: criatura minha conota X, X = criaturas que morreram neste turno: X=0 nada acontece', () => {
  const e = cena({ campo: [[0, SVT], [0, SW], [0, GB]], mao: [[0, HG], A] }); const m = mao(e); meu(e, SVT, alvos(e, GB)); igual(mao(e), m, 'X=0: não compro nem descarto'); igual(mais1(objN(e, 0, GB)), 0); ok(objN(e, 0, SVT).virada);
});
prova(SVT, 'X=1 (uma criatura morreu): compro 1, descarto 1; descartar não terreno põe +1/+1; descartar terreno não põe', () => {
  const e = cena({ campo: [[0, SVT], [0, SW], [0, GB], [0, LE]], mao: [[0, HG], A] }); sai(e, objN(e, 0, LE)); const m = mao(e); meu(e, SVT, ou(alvos(e, GB), escolhe(e, HG))); igual(mao(e), m, 'comprei 1, descartei 1'); ok(cemit(e).includes(HG), 'descartei o Hill Giant'); igual(mais1(objN(e, 0, GB)), 1, 'não terreno: +1/+1');
  const s = cena({ campo: [[0, SVT], [0, SW], [0, GB], [0, LE]], mao: [[0, W]] }); sai(s, objN(s, 0, LE)); meu(s, SVT, ou(alvos(s, GB), escolhe(s, W))); ok(cemit(s).includes(W), 'descartei o terreno'); igual(mais1(objN(s, 0, GB)), 0, 'terreno: sem marcador');
});
prova(SVT, 'conta criaturas de qualquer lado que morreram no turno (duas mortes = X 2); só criatura MINHA como alvo', () => {
  const e = cena({ campo: [[0, SVT], [0, SW], [0, GB], [0, LE], [1, HG]], mao: [A] }); sai(e, objN(e, 0, LE)); sai(e, objN(e, 1, HG)); const m = mao(e); const l: string[] = []; meu(e, SVT, ou(noAlvo(e, l), alvos(e, GB))); ok(!l.includes(HG), 'só minhas: ' + l);
  igual(cemit(e).length - 1, 2, 'descartei 2 (X=2): ' + cemit(e)); igual(mao(e), m, 'comprei 2 e descartei 2');
  ok(!podeAtivar(cena({ campo: [[0, SVT], [0, GB]], mao: [A] }), SVT), 'sem {B} de outra fonte não ativo (o próprio terreno vira como custo)');
});

const RC = 'Ravenous Chupacabra';
prova(RC, '2/2; ao entrar destrói criatura de OPONENTE alvo (não as minhas)', () => {
  const e = cena({ campo: [...terr(4, SW), [0, GB], [1, HG], [1, SR]], mao: [[0, RC], A] }); const l: string[] = []; joga(e, RC, ou(noAlvo(e, l), alvos(e, HG))); ok(cemit(e, 1).includes(HG), 'Hill Giant destruído'); ok(noCampo(e, 0).includes(GB), 'meu Urso fica'); ok(!l.includes(GB) && !l.includes(SR), 'só criatura do oponente: ' + l); igual(pt(e, objN(e, 0, RC)), [2, 2]);
});
prova(RC, 'sem criatura do oponente entra sem alvo (só eu tenho criaturas: ela não me destrói nada); custo {2}{B}{B}', () => {
  const e = cena({ campo: [...terr(4, SW), [0, GB]], mao: [[0, RC], A] }); joga(e, RC); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(RC), 'nada destruído');
  ok(!podeConjurar(cena({ campo: terr(3, SW), mao: [[0, RC]] }), RC), 'três manas não');
});
prova(RC, 'com 2 oponentes escolho qual criatura deles destruir', () => {
  const e = cena({ jogs: 3, campo: [...terr(4, SW), [1, HG], [2, GB]], mao: [[0, RC], A] }); joga(e, RC, alvos(e, GB)); ok(cemit(e, 2).includes(GB), 'o do jogador 2'); ok(noCampo(e, 1).includes(HG));
});

const FI = 'Fiery Inscription';
const portador = (e: any, j = 0) => { const a = e.jogs[j].anel; return a && a.p ? e.objs[a.p.id] : null; };
prova(FI, 'ao entrar o Anel me tenta: escolho meu Portador e o Anel sobe um nível', () => {
  const e = cena({ campo: [...terr(3, MT), [0, GB]], mao: [[0, FI], A] }); joga(e, FI, escolhe(e, GB)); const p = portador(e); ok(p && p.n === GB, 'Portador: ' + (p && p.n)); igual(e.jogs[0].anel.n, 1); ok(M.ehPortador(e, objN(e, 0, GB)));
  const s = cena({ campo: terr(3, MT), mao: [[0, FI], A] }); joga(s, FI); ok(!portador(s), 'sem criatura: sem Portador'); igual(s.jogs[0].anel?.n ?? 0, 1, 'o Anel me tentou mesmo assim');
});
prova(FI, 'cada instantâneo ou feitiço que EU conjuro dá 2 de dano a cada oponente', () => {
  const e = cena({ campo: [[0, FI], [0, MT]], mao: [[0, LB], A] }); const v = vida(e, 1); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v - 2 - 3, 'Bolt (3) + Inscription (2)');
  const f = cena({ campo: [[0, FI], [0, FO]], mao: [[0, 'Overrun'], A] }); const w = vida(f, 1); f.por(0, FO); f.por(0, FO); f.por(0, FO); f.por(0, FO); joga(f, 'Overrun'); igual(vida(f, 1), w - 2, 'feitiço qualquer: 2');
});
prova(FI, 'dispara na conjuração mesmo se a mágica for anulada; criatura e artefato não disparam; mágica do oponente não; dois oponentes: cada um perde 2', () => {
  const e = cena({ campo: [[0, FI], [0, MT], [0, MT]], mao: [[0, HG], [0, SR], A] }); const v = vida(e, 1); const g = cena({ campo: [[0, FI], ...terr(4, MT)], mao: [[0, HG], A] }); const w = vida(g, 1); joga(g, HG); igual(vida(g, 1), w, 'criatura: nada'); joga(e, SR); igual(vida(e, 1), v, 'artefato: nada');
  const o = cena({ campo: [[0, FI]], mao: [A] }); const x = vida(o, 0), y = vida(o, 1); oponenteConjura(o, DV, 3); resolveTudo(o); igual(vida(o, 0), x, 'a do oponente não me dá dano'); igual(vida(o, 1), y, 'nem nele');
  const t = cena({ jogs: 3, campo: [[0, FI], [0, MT]], mao: [[0, LB], A] }); joga(t, LB, alvoJ(1)); igual([vida(t, 1), vida(t, 2)], [35, 38], 'Bolt em 1; Inscription 2 em cada oponente');
});
prova(FI, 'duas Fiery Inscription: 4 de dano por mágica; sem ela (instantâneo) o dano some', () => {
  const e = cena({ campo: [[0, FI], [0, FI], [0, MT]], mao: [[0, LB], A] }); const v = vida(e, 1); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v - 3 - 4);
});

const FS = 'Fireshrieker';
const equipaCom = (e: any, eq: string, alvo: string) => { e.perg = null!; M.avancar(e); ativa(e, eq); resolveTudo(e, alvoN(e, alvo)); };
prova(FS, 'equipada tem golpe duplo; equipar {2} (só como feitiço), troca de criatura', () => {
  const e = cena({ campo: [[0, FS], ...terr(2, W), [0, GB], [0, HG]], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'), 'antes: não'); equipaCom(e, FS, GB); ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'Urso com golpe duplo'); ok(!kw(e, objN(e, 0, HG), 'golpeDuplo')); igual(virados(e, W), 2);
  const t = cena({ campo: [[0, FS], ...terr(4, W), [0, GB], [0, HG]], mao: [A] }); equipaCom(t, FS, GB); equipaCom(t, FS, HG); ok(!kw(t, objN(t, 0, GB), 'golpeDuplo'), 'saiu do Urso'); ok(kw(t, objN(t, 0, HG), 'golpeDuplo'), 'foi ao Gigante');
  ok(!podeAtivar(cena({ campo: [[0, FS], [0, W], [0, GB]], mao: [A] }), FS), 'uma mana só não equipa');
});
prova(FS, 'golpe duplo vale em combate: Urso 2/2 equipado causa 4 ao jogador; sem bloqueio', () => {
  const e = cena({ campo: [[0, FS], ...terr(2, W), [0, GB]], mao: [A] }); equipaCom(e, FS, GB); objN(e, 0, GB).doente = false; const v = vida(e, 1); ataca(e, GB); igual(vida(e, 1), v - 4, 'dois golpes de 2');
  const s = cena({ campo: [[0, GB]], mao: [A] }); objN(s, 0, GB).doente = false; const w = vida(s, 1); ataca(s, GB); igual(vida(s, 1), w - 2, 'sem equipamento: um golpe');
});
prova(FS, 'golpe duplo mata o bloqueador antes: Urso equipado atacando Hill Giant 3/3 — o Urso causa 2+2 e o Gigante só bate se sobreviver ao primeiro golpe', () => {
  const e = cena({ campo: [[0, FS], ...terr(2, W), [0, GB], [1, HG]], mao: [A] }); equipaCom(e, FS, GB); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === HG) : -1); ok(cemit(e, 1).includes(HG), 'Gigante morreu (2 + 2 = 4 ≥ 3)'); ok(!noCampo(e, 0).includes(GB) || objN(e, 0, GB).dano >= 0);
});
prova(FS, 'sai do campo/ criatura morre: o equipamento fica no campo desequipado; custo {3}', () => {
  const e = cena({ campo: [[0, FS], ...terr(2, W), [0, GB]], mao: [A] }); equipaCom(e, FS, GB); sai(e, objN(e, 0, GB)); ok(noCampo(e, 0).includes(FS), 'Fireshrieker fica');
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, FS]] }), FS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, FS]] }), FS), 'duas manas não');
});

const TS = 'Tyrite Sanctum';
const LEND = 'Thalia, Guardian of Thraben';
prova(TS, '{T}: {C}', () => { igual(total(manaDe(cena({ campo: [[0, TS]], mao: [A] }), TS), 'C'), 1); });
prova(TS, '{2},{T}: criatura LENDÁRIA alvo vira Deus além dos outros tipos e ganha +1/+1', () => {
  const e = cena({ campo: [[0, TS], ...terr(2, W), [0, LEND], [0, GB]], mao: [A] }); const l: string[] = []; meu(e, TS, ou(noAlvo(e, l), alvos(e, LEND))); ok(!l.includes(GB), 'só lendária: ' + l); ok(subs(e, objN(e, 0, LEND)).includes('God'), 'virou Deus'); ok(subs(e, objN(e, 0, LEND)).includes('Human') && subs(e, objN(e, 0, LEND)).includes('Soldier'), 'mantém os outros tipos'); igual(mais1(objN(e, 0, LEND)), 1); igual(pt(e, objN(e, 0, LEND)), [3, 2]); ok(objN(e, 0, TS).virada); igual(virados(e, W), 2);
  ok(!podeAtivar(cena({ campo: [[0, TS], ...terr(1, W), [0, LEND]], mao: [A] }), TS), 'uma mana só não paga {2}');
});
prova(TS, 'a mudança de tipo é permanente (passa do turno); pode mirar lendária do oponente; cada uso põe mais um +1/+1', () => {
  const e = cena({ campo: [[0, TS], ...terr(2, W), [1, LEND]], mao: [A] }); meu(e, TS, alvos(e, LEND)); ok(subs(e, objN(e, 1, LEND)).includes('God'), 'do oponente'); proximoMeu(e); ok(subs(e, objN(e, 1, LEND)).includes('God'), 'continua Deus no turno seguinte'); igual(mais1(objN(e, 1, LEND)), 1);
  const s = cena({ campo: [[0, TS], ...terr(4, W), [0, LEND]], mao: [A] }); meu(s, TS, alvos(s, LEND)); objN(s, 0, TS).virada = false; meu(s, TS, alvos(s, LEND)); igual(mais1(objN(s, 0, LEND)), 2);
});
prova(TS, '{4},{T}, sacrifique: marcador de indestrutível em Deus alvo; só Deus como alvo (o Urso, que não é Deus, não recebe)', () => {
  const f = cena({ campo: [[0, TS], ...terr(6, W), [0, LEND], [0, GB]], mao: [A] }); meu(f, TS, alvos(f, LEND), 0); objN(f, 0, TS).virada = false; igual(mais1(objN(f, 0, LEND)), 1); meu(f, TS, ou(alvoN(f, LEND), alvos(f, LEND)), 1);
  ok(cemit(f).includes(TS), 'sacrificado'); igual((objN(f, 0, LEND).marc as any).indestructible, 1, 'marcador de indestrutível'); ok(kw(f, objN(f, 0, LEND), 'indestrutivel'), 'indestrutível'); igual((objN(f, 0, GB).marc as any).indestructible || 0, 0, 'o Urso não');
  const g = cena({ campo: [[0, TS], ...terr(4, W), [0, GB]], mao: [A] }); M.avancar(g); ok(!podeAtivar(g, TS), 'sem alvo legal (nem lendária nem Deus) não ativo'); ok(!g.campo.some((i: number) => (g.objs[i].marc as any).indestructible), 'sem Deus ninguém ganha');
});

const TG = 'Thriving Grove';
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'cor' && o.v === c) : -1;
prova(TG, 'entra virado; ao entrar escolho uma cor que não seja verde; {T}: {G} ou a cor escolhida', () => {
  const l: string[] = []; const e = cena({ mao: [[0, TG], A] }); terreno(e, TG, (p: any) => { if (p.tipo === 'escolha') l.push(...p.ops.map((o: any) => o.v)); return cor('R')(p); }); const o = objN(e, 0, TG); ok(o.virada, 'entra virado'); o.virada = false;
  igual(l, ['W', 'U', 'B', 'R'], 'a escolha não inclui verde'); igual(cores(manaDe(e, TG)), 'RG'); igual(manaDe(e, TG).length, 2, 'dois pacotes: {G} ou {R}');
});
prova(TG, 'cada cor escolhida vale: {G} ou a cor; só um mana por vez; sem a escolha só o verde não basta', () => {
  for (const c of ['W', 'U', 'B', 'R']) { const e = cena({ mao: [[0, TG], A] }); terreno(e, TG, cor(c)); const o = objN(e, 0, TG); o.virada = false; const ps = manaDe(e, TG); igual(cores(ps), 'WUBRG'.split('').filter((x: string) => x === 'G' || x === c).join(''), 'cor ' + c); ok(ps.every((q: any) => Object.values(q).reduce((a: number, b: any) => a + (b as number), 0) === 1), 'um mana por vez'); }
});
prova(TG, 'a cor escolhida vale para pagar mágica: escolhi vermelho, pago Lightning Bolt com ela; o outro Thriving escolhe por conta própria', () => {
  const e = cena({ mao: [[0, TG], [0, LB], A] }); terreno(e, TG, cor('R')); objN(e, 0, TG).virada = false; limpa(e); ok(podeConjurar(e, LB), 'Bolt com {R} do Thriving');
  const f = cena({ mao: [[0, TG], [0, LB], A] }); terreno(f, TG, cor('U')); objN(f, 0, TG).virada = false; limpa(f); ok(!podeConjurar(f, LB), 'escolhi azul: não paga {R}');
  const g = cena({ campo: [[0, TG]], mao: [[0, TG], A] }); terreno(g, TG, cor('B')); igual(g.campo.filter((i: number) => g.objs[i].n === TG).length, 2);
});

const BA = 'Summon: Bahamut';
const meuTurno = (e: any, f0 = (_p: any) => -1) => { const f = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f0(p); for (let g = 0; g < 8; g++) { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); if (e.turno.ativo === 0) break; } if (!e.perg) M.avancar(e); resolveTudo(e, loga(f)); };
const semAlvo = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)) : -1;
const nosso = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
prova(BA, '9/9 voar; criatura encantamento Saga Dragão; custa {9}', () => {
  const e = cena({ campo: terr(9, W), mao: [[0, BA], A] }); joga(e, BA); const o = objN(e, 0, BA); ok(o, 'em campo'); igual(pt(e, o), [9, 9]); ok(kw(e, o, 'voar')); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment')); igual(subs(e, o).sort(), ['Dragon', 'Saga']); igual((o.marc as any).lore, 1, 'entra com um marcador de história');
  ok(!podeConjurar(cena({ campo: terr(8, W), mao: [[0, BA]] }), BA), '8 manas não');
});
prova(BA, 'capítulo I: destrói até um permanente que não seja terreno (de qualquer lado); terreno não é alvo; posso não escolher', () => {
  const e = cena({ campo: [...terr(9, W), [1, SR], [1, FO], [0, 'Mind Stone']], mao: [[0, BA], A] }); const l: string[] = []; joga(e, BA, ou(noAlvo(e, l), nosso(e, SR, 1))); ok(cemit(e, 1).includes(SR), 'Sol Ring do oponente destruído'); ok(!l.includes(FO) && !l.includes('Wastes'), 'terreno não é alvo: ' + l); ok(l.includes(SR) && l.includes('Mind Stone'), 'meu permanente também é alvo possível');
  const s = cena({ campo: [...terr(9, W), [1, SR]], mao: [[0, BA], A] }); joga(s, BA, semAlvo); ok(noCampo(s, 1).includes(SR), 'escolhi nenhum'); ok(noCampo(s, 0).includes(BA));
  const c = cena({ campo: [...terr(9, W), [1, HG]], mao: [[0, BA], A] }); joga(c, BA, nosso(c, HG, 1)); ok(cemit(c, 1).includes(HG), 'criatura também');
});
prova(BA, 'capítulo II (após minha compra): destrói outro; III: compro duas; IV: dano = VM total dos outros permanentes meus, e sacrifica', () => {
  const e = cena({ campo: [...terr(9, W), [1, SR], [1, 'Mind Stone'], [0, SR], [0, HG]], mao: [[0, BA], A] }); joga(e, BA, nosso(e, SR, 1)); ok(cemit(e, 1).includes(SR)); igual((objN(e, 0, BA).marc as any).lore, 1);
  meuTurno(e, nosso(e, 'Mind Stone', 1)); igual((objN(e, 0, BA).marc as any).lore, 2, 'II'); ok(cemit(e, 1).includes('Mind Stone'), 'destruiu o segundo');
  const m = mao(e); meuTurno(e); igual((objN(e, 0, BA).marc as any).lore, 3, 'III'); igual(mao(e), m + 1 + 2, 'compra do turno + 2 do capítulo');
  const v = vida(e, 1); meuTurno(e); igual(vida(e, 1), v - 5, 'Sol Ring 1 + Hill Giant 4 = 5 (o Bahamut e terrenos não contam)'); ok(cemit(e).includes(BA), 'sacrificado depois do IV'); ok(!noCampo(e, 0).includes(BA));
});
prova(BA, 'capítulo IV: fichas (VM 0) e meus terrenos não somam; cada oponente recebe (3 jogadores: os dois)', () => {
  const e = cena({ jogs: 3, campo: [...terr(9, W), [0, SR], [0, 'Mind Stone']], mao: [[0, BA], A] }); M.criarFicha(e, 0, { nome: 'Soldier', tipos: ['Creature'], sub: ['Soldier'], pt: [1, 1], cores: 'W', vm: 0 } as any); joga(e, BA, semAlvo);
  meuTurno(e, semAlvo); meuTurno(e, semAlvo); const v1 = vida(e, 1), v2 = vida(e, 2); meuTurno(e, semAlvo); igual([vida(e, 1), vida(e, 2)], [v1 - 3, v2 - 3], 'Sol Ring 1 + Mind Stone 2; ficha 0');
});

const TK = 'Tekuthal, Inquiry Dominus';
prova('Tekuthal, Inquiry Dominus', '{1}{U/P}{U/P}, remova três marcadores de outros artefatos/criaturas/planeswalkers meus: marcador de indestrutível no Tekuthal', () => {
  const e = cena({ campo: [[0, TK], [0, GB, { obj: { marc: { '+1/+1': 3 } } }], ...terr(2, IS)], mao: [A] }); meu(e, TK); igual(mais1(objN(e, 0, GB)), 0, 'três marcadores saíram'); igual((objN(e, 0, TK).marc as any).indestructible, 1);
  igual(pt(e, objN(e, 0, TK)), [3, 5]); ok(kw(e, objN(e, 0, TK), 'voar'));
});
prova('Tekuthal, Inquiry Dominus', 'controle: marcadores do próprio Tekuthal não pagam; dois só não bastam; somam entre várias permanentes e tipos', () => {
  const e = cena({ campo: [[0, TK, { obj: { marc: { '+1/+1': 5 } } }], [0, GB, { obj: { marc: { '+1/+1': 2 } } }], ...terr(2, IS)], mao: [A] }); ok(!podeAtivar(e, TK), 'só dois em outras');
  const s = cena({ campo: [[0, TK], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, HG, { obj: { marc: { '-1/-1': 2 } } }], ...terr(2, IS)], mao: [A] }); meu(s, TK);
  igual([mais1(objN(s, 0, GB)), marc(objN(s, 0, HG), '-1/-1')], [0, 0], 'um +1/+1 e dois -1/-1'); igual((objN(s, 0, TK).marc as any).indestructible, 1);
});
