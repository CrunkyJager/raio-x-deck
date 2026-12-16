// src/motor/testes/prova/mesa-lote78.test.ts — T69 lote 78: 24 cartas da lista fixa do FARSEER (de Narset a Training Grounds).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const LOG = process.env.LOG78;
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
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return f(p); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const podeConj2 = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pagaVida = (sim: boolean) => (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => sim ? o.a === 'pagar' : o.a === 'naoPagar') : -1;
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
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
/** com a pilha vazia no turno do oponente, passa a prioridade dele até chegar em mim */
const minhaVez = (e: any) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
/** segue até a manutenção do próximo turno (do jogador 1) e de novo até a minha principal */
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };

const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', CT = 'Counterspell', SR = 'Sol Ring', LE = 'Llanowar Elves';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';

const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim' || o.v === true) === v) : -1;
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
/** nomes dos que podem bloquear `n` */
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
/** põe no campo pelo movimento (dispara "ao entrar") e resolve */
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };

/** avança até a minha próxima principal */
const meuTurno = (e: any) => { for (let g = 0; g < 4; g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); if (e.turno.ativo === 0) return; } ok(false, 'não voltou a minha vez'); };

const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
/** posso conjurar agora, ainda no turno do oponente */
const naVez = (e: any, n: string) => e.turno.ativo === 1 && !!e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };

/** o jogador `j` recebe a prioridade; devolve o que ele pode conjurar */
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };

const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const ativas = (e: any, n: string) => ofertas(e, 'ativar').filter((x: string) => x === n).length;
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const nomesAlvo = (e: any, guarda: string[]) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const prod = (campo: string[], n: string, c = 'C') => total(manaDe(cena({ campo: campo.map(x => [0, x]), mao: [A] }), n), c);
/** jogador 0 ataca com `n` e devolve quem pode bloqueá-lo */
const voadorSoPorVoador = (e: any, n: string) => bloqueadores(e, n).sort();

const MG = 'The Mycosynth Gardens', SU = 'Sunken Ruins';
const AY = 'Ayara, First of Locthwain';
const joga2 = (e: any, n: string) => { conj(e, n); resolveTudo(e); };
const cor = (c: string) => (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.cor === c || o.c === c || o.v === c) : -1;
const tes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure')).length;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const paga = (sim_: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') || p.tipo === 'custo' || p.tipo === 'pagar' ? p.ops.findIndex((o: any) => o.a === (sim_ ? 'pagar' : 'naoPagar')) : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const atacaTodos = (e: any, ns: string[], f = (_p: any) => -1, jog = 1) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n), { jog }); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const desvira = (e: any) => { for (const i of e.campo) e.objs[i].virada = false; limpa(e); };

const loy = (o: any) => o.marc.loyalty;
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };

const NA = 'Narset, Parter of Veils';
prova('Narset, Parter of Veils', 'lealdade 5; cada oponente compra no máximo uma carta por turno; eu compro normal', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, IS]], mao: [[0, NA], A] }); joga(e, NA); igual(loy(objN(e, 0, NA)), 5);
  const o = cena({ campo: [[0, NA]], mao: [A] }); const g = grim(o, 1); oponenteConjura(o, DV, 3); resolveTudo(o); igual(grim(o, 1), g - 1, 'oponente só uma');
  const m = cena({ campo: [[0, NA]], mao: [[0, DV], [0, IS], A] }); for (let i = 0; i < 3; i++) m.por(0, IS); const gm = grim(m); joga(m, DV); igual(grim(m), gm - 2, 'eu duas');
});
prova('Narset, Parter of Veils', '−2: olha quatro; posso revelar uma não criatura não terreno para a mão; resto no fundo', () => {
  const mk = () => { const e = cena({ campo: [[0, NA, { obj: { marc: { loyalty: 5 } } }]], mao: [A] }); noGrim(e, LB); noGrim(e, IS); noGrim(e, GB); noGrim(e, DV); noGrim(e, SR); return e; };
  const e = mk(); const g = grim(e); const l: string[] = []; meu(e, NA, ou(vis(e, l), escolhe(e, SR))); igual(loy(objN(e, 0, NA)), 3, '−2');
  ok(l.includes(SR) && l.includes(DV) && !l.includes(GB) && !l.includes(IS) && !l.includes(LB), 'opções: ' + l); ok(naMaoTem(e, SR)); igual(grim(e), g - 1); igual(topo(e), LB, 'a quinta vira o topo');
  const fundo = e.jogs[0].zonas.grimorio.slice(0, 3).map((i: number) => e.objs[i].n).sort(); igual(fundo, [DV, GB, IS].sort(), 'resto no fundo');
  const r = mk(); const gr = grim(r); meu(r, NA, nada); ok(!naMaoTem(r, SR) && !naMaoTem(r, DV), 'posso recusar'); igual(grim(r), gr);
});

const LM = 'Last March of the Ents';
prova('Last March of the Ents', 'compro a maior resistência entre minhas criaturas; ponho quantas criaturas da mão eu quiser no campo', () => {
  const e = cena({ campo: [[0, DM], [0, HG], [1, 'Darksteel Myr'], ...terr(8, FO)], mao: [[0, LM], [0, GB], [0, HG], [0, SR]] }); const g = grim(e);
  joga(e, LM, escolhe(e, GB, HG)); igual(grim(e), g - 6, 'maior, não a soma'); igual(conta(e, GB), 1); igual(conta(e, HG), 2); ok(naMaoTem(e, SR), 'artefato fica');
  const t = cena({ campo: [[0, 'Ornithopter'], [1, DM], ...terr(8, FO)], mao: [[0, LM], [0, GB]] }); const gt = grim(t); joga(t, LM, nada); igual(grim(t), gt - 2, 'resistência 2 (poder 0); a do oponente não conta'); ok(naMaoTem(t, GB), 'posso não pôr');
  const z = cena({ campo: terr(8, FO), mao: [[0, LM], [0, GB]] }); const gz = grim(z); joga(z, LM, escolhe(z, GB)); igual(grim(z), gz, 'sem criatura não compra'); igual(conta(z, GB), 1);
});
prova('Last March of the Ents', 'não pode ser anulada', () => {
  const e = cena({ campo: [[0, DM], ...terr(8, FO), [1, IS], [1, IS]], mao: [[0, LM], A] }); e.por(1, CT, { zona: 'mao' }); const g = grim(e); M.avancar(e); conj(e, LM);
  ok(minhaVezDe(e, 1).includes(CT), 'oponente responde'); conj(e, CT); resolveTudo(e, ou(alvos(e, LM), nada));
  ok(cemit(e, 1).includes(CT), 'Counterspell usado'); igual(grim(e), g - 6, 'resolveu');
});

const DU = 'Dusk';
prova('Dusk', 'destrói todas as criaturas com poder 3 ou mais, dos dois lados', () => {
  const e = cena({ campo: [[0, HG], [0, GB], [1, DM], [1, LE], [1, GB, { obj: { marc: { '+1/+1': 1 } } }], [1, 'Darksteel Myr'], [1, SR], ...terr(4, PL)], mao: [[0, DU], A] });
  joga(e, DU); ok(!noCampo(e).includes(HG) && !noCampo(e).includes(DM), 'grandes morrem'); igual(conta(e, GB), 1, 'o 2/2 meu fica'); igual(conta(e, GB, 1), 0, '2/2 com marcador = 3 morre'); ok(noCampo(e, 1).includes(LE) && noCampo(e, 1).includes(SR));
});
prova('Dusk', 'Dawn (do cemitério): devolve minhas criaturas de poder 2 ou menos à mão e depois se exila', () => {
  const e = cena({ campo: terr(5, PL), mao: [A] }); noCemit(e, DU); noCemit(e, GB); noCemit(e, LE); noCemit(e, HG); noCemit(e, SR); noCemit(e, GB, 1);
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU); resolveTudo(e);
  ok(naMaoTem(e, GB) && naMaoTem(e, LE), 'pequenas voltam'); ok(cemit(e).includes(HG) && cemit(e).includes(SR), 'grande e artefato ficam'); ok(cemit(e, 1).includes(GB), 'só o meu cemitério');
  ok(exil(e).includes(DU) && !cemit(e).includes(DU), 'exilada');
  const m = cena({ campo: terr(4, PL), mao: [A] }); noCemit(m, DU); noCemit(m, GB); ok(!podeConjurar(m, DU), 'Dawn custa 5 e Dusk não sai do cemitério');
});

const EI = 'Eerie Interlude';
prova('Eerie Interlude', 'exila qualquer número das minhas criaturas; voltam no início do próximo passo final', () => {
  const e = cena({ campo: [[0, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, HG], [0, LE], [1, DM], ...terr(3, PL)], mao: [[0, EI], A] }); const l: string[] = [];
  joga(e, EI, ou(noAlvo(e, l), alvos(e, GB, HG))); ok(!l.includes(DM), 'só as minhas'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(HG), 'saíram'); ok(noCampo(e, 0).includes(LE), 'a não escolhida fica'); ok(exil(e).includes(GB) && exil(e).includes(HG));
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'voltaram: ' + noCampo(e, 0)); igual(marc(objN(e, 0, GB)), 0, 'volta nova');
});
prova('Eerie Interlude', 'criatura roubada volta sob o controle do dono', () => {
  const e = cena({ campo: [[0, GB], ...terr(3, PL)], mao: [[0, EI], A] }); objN(e, 0, GB).dono = 1; joga(e, EI, alvos(e, GB));
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(noCampo(e, 1).includes(GB) && !noCampo(e, 0).includes(GB));
});

const RM = 'Restoration Magic';
const escudo = (e: any, o: any) => [kw(e, o, 'antimagia'), kw(e, o, 'indestrutivel')];
const faixa = (k: number) => (p: any) => !['acao', 'alvo'].includes(p.tipo) ? Math.min(k, p.ops.length - 1) : -1;
prova('Restoration Magic', 'Cure {0}: a permanente alvo ganha antimagia e indestrutível até o fim do turno; sem vida', () => {
  const e = cena({ campo: [[0, PL], [0, GB], [0, SR]], mao: [[0, RM], A] }); joga(e, RM, ou(alvos(e, SR), faixa(0))); igual(escudo(e, objN(e, 0, SR)), [true, true], 'permanente, não só criatura'); igual(escudo(e, objN(e, 0, GB)), [false, false]); igual(vida(e, 0), 40);
  proximoMeu(e); igual(escudo(e, objN(e, 0, SR)), [false, false], 'acaba no fim do turno');
});
prova('Restoration Magic', 'Cura {1}: também ganho 3 de vida; Curaga {3}{W}: todas as minhas permanentes e 6 de vida', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, GB]], mao: [[0, RM], A] }); const v = vida(e, 0); joga(e, RM, ou(alvos(e, GB), (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1)); igual(vida(e, 0), v + 3); igual(escudo(e, objN(e, 0, GB)), [true, true]);
  const t = cena({ campo: [...terr(5, PL), [0, GB], [0, SR], [1, HG]], mao: [[0, RM], A] }); const vt = vida(t, 0); joga(t, RM, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 2) : -1); igual(vida(t, 0), vt + 6);
  for (const n of [GB, SR, PL]) igual(escudo(t, objN(t, 0, n)), [true, true], n); igual(escudo(t, objN(t, 1, HG)), [false, false], 'do oponente não');
});

const FU = 'Fumigate';
prova('Fumigate', 'destrói todas as criaturas; ganho 1 de vida por criatura destruída', () => {
  const e = cena({ campo: [[0, GB], [1, HG], [1, DM], [1, 'Darksteel Myr'], [1, SR], ...terr(5, PL)], mao: [[0, FU], A] }); const v = vida(e, 0), v1 = vida(e, 1);
  joga(e, FU); ok(!noCampo(e).includes(GB) && !noCampo(e).includes(HG) && !noCampo(e).includes(DM)); ok(noCampo(e, 1).includes('Darksteel Myr') && noCampo(e, 1).includes(SR)); igual(vida(e, 0), v + 3, 'o indestrutível não conta'); igual(vida(e, 1), v1);
});

const WM = 'Windborn Muse';
/** turno do oponente: ele tenta atacar com tudo o que o motor aceitar */
const atacaEle = (e: any) => { e.turno.ativo = 1; e.perg = null!; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto'); if (p.tipo !== 'atacar') return -1; const k = p.ops.findIndex((o: any) => o.a === 'atacar'); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
prova('Windborn Muse', '2/3 voar; criaturas não me atacam sem pagar {2} por atacante', () => {
  const e = cena({ campo: [[0, WM], [1, HG], [1, GB]], mao: [A] }); igual(pt(e, objN(e, 0, WM)), [2, 3]); ok(kw(e, objN(e, 0, WM), 'voar'));
  atacaEle(e); igual(vida(e, 0), 40, 'sem mana não atacam');
  const d = cena({ campo: [[0, WM], [1, HG], [1, GB], [1, MT], [1, MT]], mao: [A] }); atacaEle(d); ok([37, 38].includes(vida(d, 0)), 'duas manas: um atacante só (' + vida(d, 0) + ')'); igual(virados(d, MT, 1), 2, 'pagou');
  const q = cena({ campo: [[0, WM], [1, HG], [1, GB], ...Array(4).fill([1, MT])], mao: [A] }); atacaEle(q); igual(vida(q, 0), 35); igual(virados(q, MT, 1), 4);
});
prova('Windborn Muse', 'minhas criaturas atacam o oponente sem pagar', () => {
  const e = cena({ campo: [[0, WM], [0, HG]], mao: [A] }); ataca(e, HG); igual(vida(e, 1), 37);
});

const HE = 'Heliod, Sun-Crowned';
prova('Heliod, Sun-Crowned', 'indestrutível; devoção ao branco menor que 5: não é criatura', () => {
  const e = cena({ campo: [[0, HE], [0, WM], [0, 'Serra Ascendant']], mao: [A] }); ok(!M.temTipo(e, objN(e, 0, HE), 'Creature'), 'devoção 3'); ok(kw(e, objN(e, 0, HE), 'indestrutivel'));
  const c = cena({ campo: [[0, HE], [0, WM], [0, 'Serra Ascendant'], [0, 'Serra Ascendant'], [0, 'Serra Ascendant']], mao: [A] }); ok(M.temTipo(c, objN(c, 0, HE), 'Creature'), 'devoção 5'); igual(pt(c, objN(c, 0, HE)), [5, 5]);
});
prova('Heliod, Sun-Crowned', 'quando ganho vida: marcador +1/+1 em criatura ou encantamento meu', () => {
  const e = cena({ campo: [[0, HE], [0, GB], [1, HG], [0, SR]], mao: [A] }); const l: string[] = []; e.perg = null!; M.ganharVida(e, 0, 3); M.avancar(e); if (e.perg.tipo !== 'alvo') respE(e, (o: any) => o.a === 'passar');
  e.perg = null!; M.avancar(e); resolveTudo(e, ou(noAlvo(e, l), alvos(e, GB))); igual(marc(objN(e, 0, GB)), 1, 'um só, não um por ponto: ' + l); ok(!l.includes(HG) && !l.includes(SR), 'só meus, criatura/encantamento: ' + l);
  const o = cena({ campo: [[0, HE], [0, GB]], mao: [A] }); o.perg = null!; M.ganharVida(o, 1, 3); M.avancar(o); resolveTudo(o); igual(marc(objN(o, 0, GB)) + marc(objN(o, 0, HE)), 0, 'vida do oponente não');
});
prova('Heliod, Sun-Crowned', '{1}{W}: outra criatura alvo ganha vínculo com a vida até o fim do turno', () => {
  const e = cena({ campo: [[0, HE], [0, HG], [0, PL], [0, PL]], mao: [A] }); meu(e, HE, alvos(e, HG)); ok(kw(e, objN(e, 0, HG), 'vinculoVida')); const v = vida(e, 0); ataca(e, HG, alvos(e, HE)); igual(vida(e, 0), v + 3); igual(marc(objN(e, 0, HE)), 1, 'e o gatilho no próprio Heliod (encantamento)');
  proximoMeu(e); ok(!kw(e, objN(e, 0, HG), 'vinculoVida'), 'só neste turno');
});

const MK = 'Manifold Key';
prova('Manifold Key', '{1},{T}: desvira outro artefato alvo', () => {
  const e = cena({ campo: [[0, MK], [0, SR, { virada: true }], [0, GB, { virada: true }], [0, W]], mao: [A] }); const l: string[] = []; meu(e, MK, ou(noAlvo(e, l), alvos(e, SR)));
  ok(!objN(e, 0, SR).virada, 'desvirou'); ok(objN(e, 0, MK).virada && objN(e, 0, W).virada, 'custo'); ok(!l.includes(MK) && !l.includes(GB), 'outro artefato: ' + l);
});
prova('Manifold Key', '{3},{T}: a criatura alvo não pode ser bloqueada neste turno', () => {
  const e = cena({ campo: [[0, MK], [0, HG], [1, GB], ...terr(3, W)], mao: [A] }); e.perg = null!; M.avancar(e);
  const n = ativas(e, MK); meu(e, MK, alvos(e, HG), n - 1); igual(virados(e, W), 3); igual(bloqueadores(e, HG), []);
});

const KD = 'Kardur, Doomscourge';
const KDm = () => terr(2, SW).concat(terr(2, MT));
prova('Kardur, Doomscourge', '4/3; ao entrar: até meu próximo turno as criaturas dos oponentes atacam se puderem, e atacam outro que não eu se puderem', () => {
  const e = cena({ jogs: 3, campo: [...KDm(), [1, HG]], mao: [[0, KD], A] }); joga(e, KD); igual(pt(e, objN(e, 0, KD)), [4, 3]);
  const ops: any[] = []; e.turno.ativo = 1; e.perg = null!; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar') ops.push(p.ops.map((o: any) => [o.a, o.jog])); return -1; });
  ok(vida(e, 2) === 37, 'atacou o outro oponente: ' + JSON.stringify([ops, vida(e, 0), vida(e, 2)])); igual(vida(e, 0), 40);
  const d = cena({ campo: [...KDm(), [1, HG]], mao: [[0, KD], A] }); joga(d, KD); d.turno.ativo = 1; d.perg = null!; andaAte(d, 'principal2', naoBloq); ok(objN(d, 0, KD) && (vida(d, 0) === 37), 'só eu de oponente: tem que me atacar (' + vida(d, 0) + ')');
  andaAte(d, 'manutencao', naoBloq); andaAte(d, 'principal1', naoBloq); igual(d.turno.ativo, 0, 'meu turno'); andaAte(d, 'manutencao', naoBloq);
  andaAte(d, 'principal2', (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(d.turno.ativo, 1); igual(vida(d, 0), 37, 'depois do meu turno ele pode não atacar');
});
prova('Kardur, Doomscourge', 'criatura atacante morre: cada oponente perde 1 e eu ganho 1; fora do ataque não', () => {
  const e = cena({ campo: [[0, KD], [0, LE], [1, DM]], mao: [A] }); const v = vida(e, 0), v1 = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, LE)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!noCampo(e, 0).includes(LE), 'morreu atacando'); igual(vida(e, 1), v1 - 1); igual(vida(e, 0), v + 1);
  const f = cena({ campo: [[0, KD], [0, LE], [1, GB]], mao: [A] }); morre(f, objN(f, 0, LE)); morre(f, objN(f, 1, GB)); igual(vida(f, 1), 40); igual(vida(f, 0), 40);
});

const MM = 'Mines of Moria';
prova('Mines of Moria', 'entra virado sem criatura lendária; {T}: {R}', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, MM], A] }); terreno(e, MM); ok(objN(e, 0, MM).virada);
  const l = cena({ campo: [[0, KD]], mao: [[0, MM], A] }); terreno(l, MM); ok(!objN(l, 0, MM).virada); igual(cores(manaDe(l, MM)), 'R');
});
prova('Mines of Moria', '{3}{R},{T}, exilar três do meu cemitério: duas fichas de Tesouro', () => {
  const e = cena({ campo: [[0, MM], [0, MT], ...terr(3, W)], mao: [A] }); noCemit(e, GB); noCemit(e, SR); ok(!podeAtivar(e, MM), 'duas cartas não bastam'); noCemit(e, LB);
  meu(e, MM); igual(tes(e), 2); igual(exil(e).length, 3); igual(cemit(e).length, 0); ok(objN(e, 0, MM).virada); igual(virados(e, W) + virados(e, MT), 4);
});

const SA = 'Serra Ascendant';
prova('Serra Ascendant', '1/1 vínculo com a vida; com 30 ou mais de vida +5/+5 e voar', () => {
  const e = cena({ campo: [[0, SA]], mao: [A] }); const o = () => objN(e, 0, SA);
  e.jogs[0].vida = 29; limpa(e); igual(pt(e, o()), [1, 1]); ok(!kw(e, o(), 'voar')); ok(kw(e, o(), 'vinculoVida'));
  ataca(e, SA); igual(vida(e, 0), 30, 'vínculo'); igual(vida(e, 1), 39); limpa(e); igual(pt(e, o()), [6, 6]); ok(kw(e, o(), 'voar'));
});

const LW = 'Loxodon Warhammer';
prova('Loxodon Warhammer', 'equipar {3}: +3/+0, atropelar e vínculo com a vida', () => {
  const e = cena({ campo: [[0, LW], [0, GB], ...terr(3, W)], mao: [A] }); meu(e, LW, alvos(e, GB)); igual(virados(e, W), 3); const g = objN(e, 0, GB); igual(pt(e, g), [5, 2]); ok(kw(e, g, 'atropelar') && kw(e, g, 'vinculoVida'));
  ataca(e, GB); igual(vida(e, 1), 35); igual(vida(e, 0), 45);
  const d = cena({ campo: [[0, LW], [0, GB], ...terr(2, W)], mao: [A] }); ok(!podeAtivar(d, LW), 'com 2 manas não equipa');
});

const MX = 'Monologue Tax';
prova('Monologue Tax', 'segunda mágica de um oponente no turno: ficha de Tesouro (só a segunda, uma vez por turno)', () => {
  const e = cena({ campo: [[0, MX]], mao: [A] }); for (let i = 0; i < 3; i++) e.por(1, 'Ornithopter', { zona: 'mao' }); e.turno.ativo = 1;
  const um = () => { ok(minhaVezDe(e, 1).includes('Ornithopter'), 'ele conjura'); conj(e, 'Ornithopter'); resolveTudo(e); };
  um(); const n = e.turno.n; igual(tes(e), 0, 'primeira'); um(); igual(tes(e), 1, 'segunda'); um(); igual(tes(e), 1, 'terceira não'); igual(e.turno.n, n, 'mesmo turno');
  const m = cena({ campo: [[0, MX]], mao: [[0, 'Ornithopter'], [0, 'Ornithopter']] }); joga(m, 'Ornithopter'); joga(m, 'Ornithopter'); igual(tes(m), 0, 'as minhas não');
});

const TB = 'Torbran, Thane of Red Fell';
prova('Torbran, Thane of Red Fell', 'fonte vermelha minha causa +2 ao oponente e às permanentes dele', () => {
  const raio = (f: (e: any) => number | ((p: any) => number), extra: any[] = []) => { const e = cena({ campo: [[0, TB], [0, MT], ...extra], mao: [[0, LB], A] }); joga(e, LB, f(e) as any); return e; };
  igual(pt(raio(() => alvoJ(1)), objN(raio(() => alvoJ(1)), 0, TB)), [2, 4]);
  igual(vida(raio(() => alvoJ(1)), 1), 35, 'no jogador 3+2');
  const c = raio(e => alvos(e, DM), [[1, DM]]); igual(objN(c, 1, DM).dano, 5, 'permanente dele');
  igual(vida(raio(() => alvoJ(0)), 0), 37, 'em mim não soma');
  const m = raio(e => alvos(e, DM), [[0, DM]]); igual(objN(m, 0, DM).dano, 3, 'na minha criatura não');
});
prova('Torbran, Thane of Red Fell', 'combate: vermelha soma 2, verde não; fonte do oponente não', () => {
  const e = cena({ campo: [[0, TB]], mao: [A] }); ataca(e, TB); igual(vida(e, 1), 36);
  const g = cena({ campo: [[0, TB], [0, GB]], mao: [A] }); ataca(g, GB); igual(vida(g, 1), 38, 'verde');
  const o = cena({ campo: [[0, TB]], mao: [A] }); oponenteConjura(o, LB, 1, MT, alvoJ(0)); resolveTudo(o, alvoJ(0)); igual(vida(o, 0), 37);
});

const FV = 'Force of Vigor';
prova('Force of Vigor', 'destrói até dois artefatos e/ou encantamentos', () => {
  const e = cena({ campo: [...terr(4, FO), [1, SR], [1, 'Ghostly Prison'], [1, 'Mind Stone'], [1, GB]], mao: [[0, FV], A] }); const l: string[] = [];
  joga(e, FV, ou(noAlvo(e, l), alvos(e, SR, 'Ghostly Prison'))); ok(!noCampo(e, 1).includes(SR) && !noCampo(e, 1).includes('Ghostly Prison'), noCampo(e, 1).join()); ok(noCampo(e, 1).includes('Mind Stone'), 'só dois'); ok(!l.includes(GB) && !l.includes(FO), 'alvos: ' + l);
  const u = cena({ campo: [...terr(4, FO), [1, SR], [1, 'Mind Stone']], mao: [[0, FV], A] }); joga(u, FV, alvos(u, SR)); igual(noCampo(u, 1), ['Mind Stone'], 'posso escolher um só');
});
prova('Force of Vigor', 'fora do meu turno: exilar carta verde da mão em vez de pagar', () => {
  const e = cena({ campo: [[1, SR]], mao: [[0, FV], [0, GB]] }); e.turno.ativo = 1; ok(minhaVezDe(e, 0).includes(FV), 'sem mana, no turno dele'); conj(e, FV); resolveTudo(e, ou(alvos(e, SR), escolhe(e, GB)));
  ok(exil(e).includes(GB), 'exilou a verde'); ok(!noCampo(e, 1).includes(SR));
  const m = cena({ campo: [[1, SR]], mao: [[0, FV], [0, GB], A] }); ok(!podeConjurar(m, FV), 'no meu turno não'); igual(m.turno.ativo, 0);
  const a = cena({ campo: [[1, SR], [0, MT]], mao: [[0, FV], [0, LB]] }); a.turno.ativo = 1; const l = minhaVezDe(a, 0); ok(l.includes(LB) && !l.includes(FV), 'carta não verde não serve: ' + l); igual(a.turno.ativo, 1);
});

const TU = 'Talisman of Unity';
prova('Talisman of Unity', '{T}: {C} sem dano; {G} ou {W} com 1 de dano', () => {
  const mk = () => cena({ campo: [[0, TU]], mao: [A] }); const ps = pacotes(mk(), objN(mk(), 0, TU)); igual(cores(ps), 'WG'); ok(total(ps, 'C') === 1);
  const c = cena({ campo: [[0, TU]], mao: [[0, SR]] }); joga(c, SR); igual(vida(c, 0), 40, 'incolor não machuca');
  const g = cena({ campo: [[0, TU]], mao: [[0, LE]] }); joga(g, LE); igual(vida(g, 0), 39, 'G machuca'); ok(noCampo(g, 0).includes(LE));
});

const AL = 'Arcane Lighthouse', BO = 'Slippery Bogle';
prova('Arcane Lighthouse', '{T}: {C}; {1},{T}: criaturas dos oponentes perdem antimagia e manto até o fim do turno', () => {
  igual(prod([AL], AL), 1);
  const e = cena({ campo: [[0, AL], [0, W], [0, MT], [1, BO]], mao: [[0, LB], A] }); const l: string[] = [];
  meu(e, AL); ok(!kw(e, objN(e, 1, BO), 'antimagia'), 'perdeu'); joga(e, LB, ou(noAlvo(e, l), alvos(e, BO))); ok(l.includes(BO) && !noCampo(e, 1).includes(BO), 'alvo: ' + l);
  const f = cena({ campo: [[0, AL], [0, W], [1, BO]], mao: [A] }); meu(f, AL); proximoMeu(f); ok(kw(f, objN(f, 1, BO), 'antimagia'), 'volta depois');
});
reprovada('Arcane Lighthouse', 'não podem ganhar antimagia depois da habilidade', 'a criatura ainda ganha antimagia depois (só tira a que já tinha)', () => {
  const e = cena({ campo: [[0, AL], [0, W], [1, GB]], mao: [A] }); meu(e, AL); e.por(1, RM, { zona: 'mao' }); e.por(1, PL); limpa(e); ok(minhaVezDe(e, 1).includes(RM), 'oponente responde'); conj(e, RM); resolveTudo(e, ou(alvos(e, GB), faixa(0))); igual(e.turno.ativo, 0, 'mesmo turno');
  ok(cemit(e, 1).includes(RM), 'resolveu'); ok(kw(e, objN(e, 1, GB), 'indestrutivel'), 'indestrutível ganha'); ok(!kw(e, objN(e, 1, GB), 'antimagia'), 'antimagia não');
});

const RW = 'Rewind';
prova('Rewind', 'anula a mágica alvo e desvira até quatro terrenos', () => {
  const e = cena({ campo: [...terr(5, IS).map(x => [x[0], x[1], { virada: true }]), ...terr(4, IS)], mao: [[0, RW], A] }); const g = grim(e, 1);
  oponenteConjura(e, DV, 3); conj(e, RW); resolveTudo(e, ou(alvos(e, DV), (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'nenhum') : -1));
  ok(cemit(e, 1).includes(DV), 'foi ao cemitério'); igual(grim(e, 1), g, 'anulada'); igual(virados(e, IS), 5, 'nove viradas − quatro');
});

const RV = 'Rivendell';
prova('Rivendell', 'entra virado sem lendária; {T}: {U}; {1}{U},{T}: vidência 2 só com criatura lendária', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, RV], A] }); terreno(e, RV); ok(objN(e, 0, RV).virada);
  const l = cena({ campo: [[0, KD]], mao: [[0, RV], A] }); terreno(l, RV); ok(!objN(l, 0, RV).virada); igual(cores(manaDe(l, RV)), 'U');
  const s = cena({ campo: [[0, RV], [0, IS], [0, IS], [0, GB]], mao: [A] }); ok(!podeAtivar(s, RV), 'sem lendária não');
  const v = cena({ campo: [[0, RV], [0, IS], [0, IS], [0, KD]], mao: [A] }); noGrim(v, HG); noGrim(v, GB); const g = grim(v); const vistas: string[] = [];
  meu(v, RV, vis(v, vistas)); ok(vistas.includes(GB) && vistas.includes(HG), 'viu as duas do topo: ' + vistas); igual(grim(v), g); ok(objN(v, 0, RV).virada); igual(virados(v, IS), 2);
});

const OM = 'Omniscience';
prova('Omniscience', 'posso conjurar mágicas da mão sem pagar o custo de mana', () => {
  const e = cena({ campo: [[0, OM]], mao: [[0, DM], [0, DV], A] }); joga(e, DM); ok(noCampo(e, 0).includes(DM)); const g = grim(e); joga(e, DV); igual(grim(e), g - 2);
  const c = cena({ campo: [[0, OM]], mao: [A] }); noCemit(c, DU); noCemit(c, GB); ok(!podeConjurar(c, DU), 'do cemitério paga');
  const o = cena({ campo: [[1, OM]], mao: [[0, DM], A] }); ok(!podeConjurar(o, DM), 'a do oponente não me serve');
  const t = cena({ campo: [[0, OM]], mao: [[0, DM], [0, LB]] }); t.turno.ativo = 1; const l = minhaVezDe(t, 0); ok(l.includes(LB) && !l.includes(DM), 'instantânea de graça, criatura não muda o momento: ' + l); igual(t.turno.ativo, 1);
});

const CG = 'Combustible Gearhulk';
prova('Combustible Gearhulk', '6/6 iniciativa', () => {
  const e = cena({ campo: [[0, CG]], mao: [A] }); const o = objN(e, 0, CG); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'primeiroAtaque'));
});
prova('Combustible Gearhulk', 'ao entrar, o oponente escolhe: eu compro três, ou moo três e ele toma o total de valor de mana', () => {
  const mk = () => { const e = cena({ campo: terr(6, MT), mao: [[0, CG], A] }); noGrim(e, HG); noGrim(e, GB); noGrim(e, DV); return e; };
  const e = mk(); const g = grim(e), v = vida(e, 1); let perg = false; joga(e, CG, (p: any) => { if (p.j === 1 && p.tipo === 'talvez') { perg = true; return p.ops.findIndex((o: any) => o.a !== 'sim'); } return -1; });
  ok(perg, 'o oponente tem que escolher'); igual(grim(e), g - 3); igual(cemit(e).length, 3, 'moeu'); igual(vida(e, 1), v - 9);
  const s = mk(), m = mao(s); joga(s, CG, (p: any) => p.j === 1 && p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(mao(s), m + 2, 'comprou três (menos o Gearhulk)'); igual(cemit(s).length, 0, 'não moeu'); igual(vida(s, 1), 40);
});

const NB = 'Nyxbloom Ancient';
prova('Nyxbloom Ancient', '5/5 atropelar', () => {
  const e = cena({ campo: [[0, NB]], mao: [A] }); const o = objN(e, 0, NB); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'atropelar'));
});
prova('Nyxbloom Ancient', 'permanente minha virada para mana produz o triplo; a do oponente não', () => {
  const e = cena({ campo: [[0, NB], [0, FO], [0, SR], [1, FO]], mao: [A] }); igual(total(manaDe(e, FO), 'G'), 3); igual(total(manaDe(e, SR), 'C'), 6); igual(total(manaDe(e, FO, 1), 'G') <= 1, true);
  const r = cena({ campo: [[0, NB], [0, FO]], mao: [A] }); M.ativarMana(r, 0, objN(r, 0, FO).id, 0); igual(r.jogs[0].reserva.G, 3, 'na reserva');
});

const TG = 'Training Grounds', WB = 'Walking Ballista';
prova('Training Grounds', 'habilidades ativadas das minhas criaturas custam {2} a menos, sem descer de uma mana', () => {
  const bal = (n: number, com = true) => cena({ campo: [[0, WB, { obj: { marc: { '+1/+1': 1 } } }], ...(com ? [[0, TG]] : []), ...terr(n, W)], mao: [A] });
  const temPor = (e: any) => { const antes = marc(objN(e, 0, WB)); e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === WB && o.k === 0); return k >= 0 && antes === 1; };
  ok(!temPor(bal(3, false)) && temPor(bal(4, false)), 'sem Grounds custa 4'); ok(temPor(bal(2)), 'com Grounds custa 2'); ok(!temPor(bal(1)), 'uma não basta');
  const h = (n: number, extra: any[] = []) => cena({ campo: [[0, HE], [0, WM], [0, SA], [0, SA], [0, SA], [0, TG], ...terr(n, PL), ...extra], mao: [A] });
  ok(podeAtivar(h(1), HE), '{1}{W} vira {W}'); ok(!podeAtivar(h(0), HE), 'não fica de graça');
});
prova('Training Grounds', 'não vale para não criatura; o do oponente não ajuda as minhas', () => {
  const e = cena({ campo: [[0, TG], [0, MK], [0, SR, { virada: true }]], mao: [A] }); ok(!podeAtivar(e, MK), 'artefato paga cheio');
  const o = cena({ campo: [[0, WB, { obj: { marc: { '+1/+1': 1 } } }], [1, TG], [0, W], [0, W]], mao: [A] }); e.perg = null!; M.avancar(o); ok(!o.perg.ops.some((x: any) => x.a === 'ativar' && o.objs[x.id].n === WB && x.k === 0), 'Grounds do oponente não baixa o {4}');
});
