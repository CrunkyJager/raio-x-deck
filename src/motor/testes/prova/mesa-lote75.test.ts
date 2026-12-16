// src/motor/testes/prova/mesa-lote75.test.ts — T69 lote 75: as duas cartas da lista do FARSEER ainda sem prova
// (as outras 22 já estão em mesa-lote73/74.test.ts). O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const LOG = process.env.LOG75;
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


/** o oponente conjura `nome` (com `livres` terrenos sobrando para pagar) e eu respondo com Spell Pierce */
const fura = (nome: string, custo: number, livres: number, paga = true) => {
  const e = cena({ campo: [[0, IS], [0, GB]], mao: [[0, 'Spell Pierce'], A] });
  oponenteConjura(e, nome, custo + livres, FO, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  ok(naVez(e, 'Spell Pierce'), 'posso responder'); conj(e, 'Spell Pierce');
  resolveTudo(e, loga((p: any) => p.tipo.startsWith('aMenosQue') ? (igual(p.j, 1, 'quem decide pagar é o dono'), p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar'))) : -1));
  return e;
};
prova('Spell Pierce', 'anula mágica não-criatura a menos que o controlador pague {2}', () => {
  const anulada = (e: any) => noCampo(e, 0).includes(GB);
  ok(anulada(fura('Beast Within', 3, 0)), 'sem mana sobrando: anulada'); ok(anulada(fura('Beast Within', 3, 1)), 'com {1} só: anulada');
  const p = fura('Beast Within', 3, 2); ok(!anulada(p), 'pagou {2}: resolve'); igual(p.campo.filter((i: number) => p.objs[i].ctrl === 1 && p.objs[i].n === FO && p.objs[i].virada).length, 5, '3 da mágica + 2 do preço');
  const n = fura('Beast Within', 3, 2, false); ok(anulada(n), 'pode recusar'); ok(cemit(n, 1).includes('Beast Within') && cemit(n).includes('Spell Pierce'));
});
prova('Spell Pierce', 'não mira mágica de criatura', () => {
  const e = cena({ campo: [[0, IS], [0, IS]], mao: [[0, 'Spell Pierce'], [0, 'Opt'], A] }); oponenteConjura(e, GB, 2, FO); ok(e.pilha.length, 'Urso na pilha'); ok(naVez(e, 'Opt'), 'tenho a prioridade'); ok(!naVez(e, 'Spell Pierce'), 'criatura não é alvo');
  const s = cena({ campo: [[0, IS]], mao: [[0, 'Spell Pierce'], A] }); ok(!podeConjurar(s, 'Spell Pierce'), 'pilha vazia');
});

const WV = 'Wastewood Verge';
prova('Wastewood Verge', '{T}: {G}; {T}: {B} só se eu controlar Pântano ou Floresta; entra desvirado', () => {
  const c = (outros: string[], j = 0) => cores(manaDe(cena({ campo: [[0, WV], ...outros.map(t => [j, t])], mao: [A] }), WV));
  igual(c([]), 'G', 'sozinho só {G}'); igual(c([SW]), 'BG'); igual(c([FO]), 'BG'); igual(c([IS, MT, PL, W]), 'G', 'outros terrenos não'); igual(c([WV]), 'G', 'outro Verge não é Pântano nem Floresta'); igual(c([SW], 1), 'G', 'Pântano do oponente não'); igual(c(['Radiant Summit']), 'G'); igual(c(['Witch\'s Cottage']), 'BG', 'não-básico com tipo Pântano vale');
  const e = cena({ mao: [[0, WV], A] }); terreno(e, WV); ok(!objN(e, 0, WV).virada, 'entra desvirado'); igual(total(manaDe(e, WV), 'G'), 1);
});
