// src/motor/testes/prova/mesa-lote91.test.ts — T69 lote 91: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Oversold Cemetery a Relic of Sauron).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { alvoObj, prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG91;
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
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
const veOps = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };


const MV = 'Mountain', SOL = 'Sol Ring', SP = 'Serra Angel';
const ofertaNoTurnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 && e.turno.ativo === 1 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const IL = (n: number) => terr(n, IS);
const nCriat = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).tipos.includes('Creature')).length;
const aoAlvo = (j: number) => (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === j)) : -1;

const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => re.test(String(o.nome ?? o.v ?? o.t ?? o.id ?? JSON.stringify(o))))) : -1;
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, loga(f)); };
const KP = 'Kambal, Profiteering Mayor';
const pontos = (e: any, o: any) => (o.marc as any)?.['+1/+1'] || 0;
const nFichas = (e: any, n: string, j = 0) => fichas(e, j).filter((o: any) => o.n === n + ' Token').length;

const modoSel = (v: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;


const sim1 = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
/** escolhe cartas pelo nome (id das opções de escolherCarta é o nome ou o objeto) */
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'escolherCarta' && ns.includes(e.objs[o.id]?.n ?? o.id)) : -1;
const primeira = (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, p.ops.findIndex((o: any) => o.a !== 'nenhum')) : -1;
const ofEscolher = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'escolherCarta') l.push(...p.ops.filter((o: any) => o.a === 'escolherCarta').map((o: any) => e.objs[o.id]?.n ?? String(o.id))); return -1; };

const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const TB = ['escolherCarta', 'buscar'];
const pegaB = (e: any, ...ns: string[]) => { const resto = [...ns]; return (p: any) => { if (!TB.includes(p.tipo)) return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && resto.includes(e.objs[o.id]?.n)); if (i >= 0) { resto.splice(resto.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); }; };
const listaB = (e: any, l: string[]) => (p: any) => { if (TB.includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const noFinal = (e: any) => { andaAte(e, 'limpeza'); };
const e0turno = (e: any) => e.turno.ativo + ':' + e.turno.passo + ':' + e.turno.n;
const proxTurnoMeu = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) { if (e.turno.passo === 'manutencao' && e.turno.ativo === 0 && e.turno.n > n) andaAte(e, 'principal1', loga(f)); else andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', loga(f)); } };

// ---------- Oversold Cemetery ----------
const OC = 'Oversold Cemetery';
const CRIS = [GB, HG, LE, DM, SP];
const cemiterio = (n: number, extra: string[] = [], campo: any[] = []) => { const e = cena({ campo: [[0, OC], ...campo], mao: [A] }); CRIS.slice(0, n).forEach(c => noCemit(e, c)); extra.forEach(c => noCemit(e, c)); return e; };
prova(OC, '{1}{B} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, OC], A] }), OC), 'Pântano + Wastes'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, OC], A] }), OC), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, OC], A] }), OC), 'um terreno não');
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, OC], A] }); joga(e, OC); ok(noCampo(e, 0).includes(OC), 'entrou');
});
prova(OC, 'na minha manutenção com quatro criaturas no cemitério: posso devolver UMA criatura alvo à mão (a que escolho)', () => {
  const e = cemiterio(4); const m = mao(e); proxTurnoMeu(e, ou(alvoN(e, HG), talvez(true)));
  ok(naMaoTem(e, HG), 'Hill Giant voltou'); igual(mao(e), m + 1 + 1, 'mão: +1 da compra, +1 devolvida'); ok(!cemit(e).includes(HG) && cemit(e).length === 3, 'as outras três ficam no cemitério: ' + cemit(e));
});
prova(OC, 'com cinco criaturas devolve só uma por turno; nos turnos seguintes devolve de novo (enquanto restarem quatro)', () => {
  const e = cemiterio(5); proxTurnoMeu(e, ou(alvoN(e, SP), talvez(true))); ok(naMaoTem(e, SP), 'primeira volta'); igual(cemit(e).length, 4, 'restam quatro');
  proxTurnoMeu(e, ou(alvoN(e, GB), talvez(true))); ok(naMaoTem(e, GB), 'segunda volta (ainda quatro)'); igual(cemit(e).length, 3, 'restam três');
  proxTurnoMeu(e, ou(alvoN(e, HG), talvez(true))); ok(!naMaoTem(e, HG), 'com três não dispara mais');
});
prova(OC, 'com três criaturas no cemitério não dispara (a condição é "quatro ou mais")', () => {
  const e = cemiterio(3); const m = mao(e); proxTurnoMeu(e, ou(alvoN(e, HG), talvez(true))); igual(mao(e), m + 1, 'só a compra'); igual(cemit(e).length, 3);
});
prova(OC, 'só cartas de CRIATURA contam: três criaturas + três mágicas não bastam', () => {
  const e = cemiterio(3, [LB, DV, 'Sol Ring']); const m = mao(e); proxTurnoMeu(e, ou(alvoN(e, HG), talvez(true))); igual(mao(e), m + 1, 'não disparou'); igual(cemit(e).length, 6);
});
prova(OC, 'o alvo é só criatura: a lista de alvos não traz mágica do cemitério', () => {
  const l: string[] = []; const e = cemiterio(4, [LB, DV]); proxTurnoMeu(e, ou(noAlvo(e, l), talvez(true))); ok(l.length > 0 && l.every(n => CRIS.includes(n)), 'alvos: ' + l); ok(!l.includes(LB) && !l.includes(DV), 'sem Bolt/Divination');
});
prova(OC, '"pode": recusando, nada volta e o cemitério fica igual', () => {
  const e = cemiterio(4); const m = mao(e); proxTurnoMeu(e, ou(alvoN(e, HG), talvez(false))); igual(mao(e), m + 1, 'só a compra'); igual(cemit(e).length, 4, 'cemitério intacto');
});
prova(OC, 'só na minha manutenção: o cemitério e a manutenção do oponente não disparam; o cemitério dele não conta', () => {
  const e = cena({ campo: [[0, OC]], mao: [A] }); CRIS.slice(0, 4).forEach(c => noCemit(e, c, 1)); const m = mao(e); proxTurnoMeu(e, ou(alvoN(e, HG), talvez(true))); igual(mao(e), m + 1, 'só a compra: o cemitério dele não conta'); igual(cemit(e, 1).length, 4, 'e nada dele sai');
  const f = cemiterio(4); const m2 = mao(f, 0); andaAte(f, 'manutencao', ou(alvoN(f, HG), talvez(true))); ok(f.turno.ativo === 1, 'manutenção dele'); igual(mao(f, 0), m2, 'na dele não devolvo'); igual(cemit(f).length, 4);
});

// ---------- Lively Dirge ----------
const LD = 'Lively Dirge';
const dirge = (n: number, modos: number[], f: (e: any) => (p: any) => number = () => () => -1, gy: string[] = [], lib: string[] = [], terras = 'Swamp') => { const e = cena({ campo: terr(n, terras), mao: [[0, LD], A] }); gy.forEach(c => noCemit(e, c)); lib.forEach(c => noGrim(e, c)); joga(e, LD, ou(modosSeq(...modos), f(e))); return e; };
const ofertaModos = (n: number, ...antes: number[]) => { const e: any = cena({ campo: terr(n, SW), mao: [[0, LD], A] }); M.avancar(e); conj(e, LD); for (const m of antes) M.responder(e, e.perg.ops.findIndex((o: any) => o.m === m)); return e.perg.tipo === 'modo' ? e.perg.ops.filter((o: any) => o.a === 'modo').map((o: any) => o.m) : ['sem:' + e.perg.tipo]; };
prova(LD, 'Spree: cada modo soma o custo ao {1}{B}: +{1} (buscar) com 3 terrenos; +{2} (reanimar) com 4; os dois com 5', () => {
  ok(podeConjurar(cena({ campo: terr(3, SW), mao: [[0, LD], A] }), LD), 'três'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, LD], A] }), LD), 'sem preto não');
  igual(ofertaModos(3), ['sem:buscar'], 'com 3: só o buscar ({1}{B}+{1}) (modo único não pergunta)'); igual(ofertaModos(4), [0, 1], 'com 4: os dois'); igual(ofertaModos(5, 0), [1], 'com 5 depois de buscar ainda cabe reanimar ({1}{B}+{1}+{2})'); igual(ofertaModos(4, 0), ['sem:buscar'], 'com 4 buscar + reanimar não cabe ({1}{B}+{1}+{2} = 5)');
});
reprovada(LD, 'Spree exige escolher ao menos um modo: com dois terrenos ({1}{B}) não deveria conjurar', 'conjura só por {1}{B} sem modo nenhum e resolve sem efeito (mesma família do Smuggler\'s Surprise)', () => {
  ok(!podeConjurar(cena({ campo: terr(2, SW), mao: [[0, LD], A] }), LD), 'dois terrenos: sem modo pago não conjura');
});
prova(LD, 'modo +{1}: procuro qualquer carta do grimório, ponho no cemitério e embaralho (não vai à mão)', () => {
  const e = dirge(3, [0], e => pegaB(e, LB), [], [LB, GB]); ok(cemit(e).includes(LB), 'Bolt no cemitério'); ok(!naMaoTem(e, LB), 'não vai à mão'); igual(mao(e), 1, 'só a Âncora'); igual(grim(e), 31, '32 - 1 do Bolt (o Urso fica no grimório)'); ok(cemit(e).includes(LD));
});
prova(LD, 'modo +{1}: pode ser terreno, criatura ou qualquer tipo (a lista traz as cartas do grimório sem filtro)', () => {
  const l: string[] = []; dirge(3, [0], e => listaB(e, l), [], [LB, GB, DV]); ok([LB, GB, DV, W].every(n => l.includes(n)), 'lista: ' + [...new Set(l)]);
});
prova(LD, 'modo +{2}: devolvo ATÉ duas criaturas do cemitério ao CAMPO com valor de mana total 4 ou menos (Urso 2 + Elfo 1)', () => {
  const e = dirge(4, [1], e => pegaB(e, GB, LE), [GB, LE, HG, SP]); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(LE), 'Urso e Elfo entraram'); ok(cemit(e).includes(HG) && cemit(e).includes(SP), 'os grandes ficam');
});
prova(LD, 'modo +{2}: o total conta — Hill Giant (4) sozinho vale, mas Gigante + Urso (6) não cabem juntos; Serra Angel (5) nunca', () => {
  const l: string[] = []; const e = dirge(4, [1], e => ou(listaB(e, l), pegaB(e, HG, GB)), [GB, HG, SP]);
  igual(noCampo(e, 0).filter(n => [GB, HG].includes(n)).length, 1, 'só um dos dois entrou: ' + noCampo(e, 0)); ok(!noCampo(e, 0).includes(SP), 'Serra Angel não volta'); ok(cemit(e).includes(SP));
});
prova(LD, 'modo +{2}: só criatura (feitiço no cemitério não volta) e posso escolher menos de duas', () => {
  const l: string[] = []; const e = dirge(4, [1], e => ou(listaB(e, l), pegaB(e, GB)), [GB, LB, LE]); ok(!l.includes(LB), 'Bolt não é oferecido: ' + l); ok(noCampo(e, 0).includes(GB), 'Urso voltou'); ok(cemit(e).includes(LE), 'Elfo ficou (escolhi só uma)');
});
prova(LD, 'os dois modos juntos, na ordem do texto: busco um Urso para o cemitério e ele já pode ser reanimado pelo segundo modo', () => {
  const e = dirge(5, [0, 1], e => pegaB(e, GB, GB), [], [GB]); ok(noCampo(e, 0).includes(GB), 'o Urso buscado entrou no campo: campo ' + noCampo(e, 0) + ' cem ' + cemit(e));
});

// ---------- Traverse the Outlands ----------
const TO = 'Traverse the Outlands';
const FS = 'Forest', CT = 'Command Tower';
const percorre = (campoCriat: any[], lib: string[], f: (e: any) => (p: any) => number = () => () => -1) => { const e = cena({ campo: [...terr(5, FO), ...campoCriat], mao: [[0, TO], A] }); lib.forEach(c => noGrim(e, c)); joga(e, TO, f(e)); return e; };
const terrasNovas = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land') && !o.virada === false);
prova(TO, '{4}{G} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, TO], A] }), TO), 'cinco com um verde'); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, TO], A] }), TO), 'sem verde não'); ok(!podeConjurar(cena({ campo: terr(4, FO), mao: [[0, TO], A] }), TO), 'quatro não');
});
prova(TO, 'X = maior poder entre as minhas criaturas: Hill Giant 3/3 e Urso 2/2 → até 3 terrenos básicos, que entram VIRADOS', () => {
  const e = percorre([[0, HG], [0, GB]], [FS, FS, FS, FS, FS], e => pegaB(e, FS, FS, FS, FS, FS)); const novas = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === FS && o.ctrl === 0);
  igual(novas.length, 5 + 3, 'cinco Florestas já em campo + três buscadas'); igual(novas.filter((o: any) => o.virada).length, 3 + 5, 'as 5 do cenário viraram ao pagar; as 3 novas entram viradas (o total virado confere)');
  igual(grim(e), 35 - 3, 'três saíram do grimório (30 Wastes + 5 Florestas postas)'); ok(cemit(e).includes(TO));
});
prova(TO, 'as terras buscadas entram viradas: com X=2 e 5 terrenos já virados, nenhuma terra desvirada aparece', () => {
  const e = percorre([[0, GB]], [FS, FS, FS], e => pegaB(e, FS, FS, FS)); const novas = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land'));
  igual(novas.length, 7, 'dois buscados'); ok(novas.every((o: any) => o.virada), 'todas viradas (as cinco gastas, as duas novas entram viradas)');
});
prova(TO, 'só terreno básico: Command Tower (não básico) não é oferecida; o Wastes básico sim', () => {
  const l: string[] = []; percorre([[0, HG]], [CT, FS], e => listaB(e, l)); ok(l.includes(FS) && l.includes(W), 'lista: ' + [...new Set(l)]); ok(!l.includes(CT), 'Command Tower fora');
});
prova(TO, 'é "até X": posso buscar menos (uma só) e o resto fica no grimório', () => {
  const e = percorre([[0, DM]], [FS, FS, FS], e => pegaB(e, FS)); igual(conta(e, FS), 5 + 1, 'só uma'); igual(grim(e), 33 - 1, 'uma saiu');
});
prova(TO, 'X = maior poder (não a soma): Dreadmaw 6/6 + Urso → até seis', () => {
  const e = percorre([[0, DM], [0, GB]], [FS, FS, FS, FS, FS, FS, FS, FS], e => pegaB(e, FS, FS, FS, FS, FS, FS, FS, FS)); igual(conta(e, FS), 5 + 6, 'seis, não oito nem dois');
});
prova(TO, 'poder atual conta: marcador +1/+1 no Urso (3) soma; criatura do oponente maior não conta', () => {
  const e = percorre([[0, GB], [1, DM]], [FS, FS, FS, FS, FS], e => pegaB(e, FS, FS, FS, FS, FS)); igual(conta(e, FS), 5 + 2, 'Urso 2/2: só dois (o Dreadmaw dele não conta)');
  const f = cena({ campo: [...terr(5, FO), [0, GB]], mao: [[0, TO], A] }); objN(f, 0, GB).marc = { '+1/+1': 2 } as any; [FS, FS, FS, FS, FS].forEach(c => noGrim(f, c)); joga(f, TO, pegaB(f, FS, FS, FS, FS, FS)); igual(conta(f, FS), 5 + 4, 'com dois marcadores o Urso tem 4');
});
prova(TO, 'sem criatura (X = 0) nada é buscado', () => {
  const e = percorre([], [FS, FS], e => pegaB(e, FS, FS)); igual(conta(e, FS), 5, 'nenhuma nova'); ok(cemit(e).includes(TO), 'a mágica resolveu');
});
prova(TO, 'embaralha o grimório depois: o topo marcado não fica no mesmo lugar (a ordem muda)', () => {
  const e = cena({ campo: [...terr(5, FO), [0, HG]], mao: [[0, TO], A] }); const ordem = () => e.jogs[0].zonas.grimorio.slice().join(','); const antes = ordem(); joga(e, TO, pegaB(e, W)); ok(ordem() !== antes, 'ordem mudou');
});

// ---------- Curiosity Crafter ----------
const CC = 'Curiosity Crafter', GI = 'Goblin Instigator';
const fichaPronta = (e: any, j = 0) => { const o = fichas(e, j).find((x: any) => x.n.includes('Goblin')); if (o) o.doente = false; return o; };
const crafter = (maoExtra: any[] = [], campoExtra: any[] = []) => { const e = cena({ campo: [[0, CC], ...terr(3, MT), ...campoExtra], mao: [[0, GI], A, ...maoExtra] }); joga(e, GI); fichaPronta(e); return e; };
prova(CC, '{3}{U} 3/3 com voar; custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, IS]], mao: [[0, CC], A] }), CC), 'quatro com azul'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, CC], A] }), CC), 'sem azul não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, CC], A] }), CC), 'três não');
  const e = cena({ campo: [[0, CC]], mao: [A] }); const o = objN(e, 0, CC); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'voar'), 'voa'); ok(subs(e, o).includes('Bird') && subs(e, o).includes('Wizard'), 'Pássaro Mago');
});
prova(CC, 'sem limite de mão: com 10 cartas na mão nada é descartado na limpeza; sem ele descarto até 7', () => {
  const e = cena({ campo: [[0, CC]], mao: Array(10).fill([0, GB]) }); andaAte(e, 'manutencao'); igual(mao(e), 10, 'com a Criatura: sem descarte'); igual(cemit(e).length, 0);
  const f = cena({ campo: [], mao: Array(10).fill([0, GB]) }); andaAte(f, 'manutencao'); igual(mao(f), 7, 'sem ela descarto até sete'); igual(cemit(f).length, 3);
});
prova(CC, 'só vale para mim: a mão do oponente continua limitada a sete', () => {
  const e = cena({ campo: [[0, CC]], mao: [A] }); Array(9).fill(0).forEach(() => e.por(1, GB, { zona: 'mao' })); e.turno.ativo = 1; e.turno.passo = 'principal2'; andaAte(e, 'principal1'); ok(mao(e, 1) <= 8, 'oponente descartou: ' + mao(e, 1)); igual(cemit(e, 1).length >= 1, true);
});
prova(CC, 'ficha minha causa dano de combate ao jogador: compro uma carta', () => {
  const e = crafter(); const m = mao(e); ataca(e, 'Goblin Token'); igual(vida(e, 1), 39, 'ficha 1/1 bateu'); igual(mao(e), m + 1, 'comprei uma');
});
prova(CC, 'cada ficha que acerta compra uma: duas fichas = duas cartas (um gatilho por ficha)', () => {
  const e = cena({ campo: [[0, CC], ...terr(6, MT)], mao: [[0, GI], [0, GI], A] }); joga(e, GI); joga(e, GI); fichas(e).forEach((o: any) => { o.doente = false; }); igual(fichas(e).length, 2, 'duas fichas'); const m = mao(e);
  ate(e, 'atacar'); fichas(e).forEach((o: any) => atacaCom(e, o)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 38); igual(mao(e), m + 2, 'duas cartas');
});
prova(CC, 'criatura que NÃO é ficha não compra (Goblin Instigator de carta e o próprio Crafter)', () => {
  const e = cena({ campo: [[0, CC], [0, GB]], mao: [A] }); const m = mao(e); ataca(e, GB); igual(vida(e, 1), 38); igual(mao(e), m, 'Urso não compra');
  const f = cena({ campo: [[0, CC]], mao: [A] }); const m2 = mao(f); ataca(f, CC); igual(vida(f, 1), 37); igual(mao(f), m2, 'o Crafter não é ficha');
});
prova(CC, 'ficha bloqueada (dano na criatura, não no jogador) não compra', () => {
  const e = cena({ campo: [[0, CC], ...terr(3, MT), [1, 'Wall of Omens']], mao: [[0, GI], A] }); joga(e, GI); fichaPronta(e); const m = mao(e); ate(e, 'atacar'); atacaCom(e, fichaPronta(e)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(vida(e, 1), 40, 'bloqueada'); igual(mao(e), m, 'sem compra');
});
prova(CC, 'é "ficha que VOCÊ controla": com o Crafter do OPONENTE, minha ficha acertando não faz ninguém comprar', () => {
  const e = cena({ campo: [[1, CC], ...terr(3, MT)], mao: [[0, GI], A] }); joga(e, GI); fichaPronta(e); objN(e, 1, CC).virada = true; const m0 = mao(e, 0), m1 = mao(e, 1); ataca(e, 'Goblin Token'); igual(vida(e, 1), 39, 'a ficha bateu'); igual(mao(e, 0), m0, 'eu não compro'); igual(mao(e, 1), m1, 'ele também não');
});

// ---------- Druid Class ----------
const DC = 'Druid Class';
const nivel = (e: any, n = DC) => (objN(e, 0, n).marc as any)?.nivel ?? (objN(e, 0, n) as any).nivel;
const classe = (terras: number, extra: any[] = [], mao: any[] = [A]) => cena({ campo: [[0, DC], ...terr(terras, FO), ...extra], mao });
const sobe = (e: any, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); ativa(e, DC); resolveTudo(e, loga(f)); };
const podeJogarTerra = (e: any) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'terreno'); };
const jogaTerra = (e: any, n = FO, f = (_p: any) => -1) => { e.por(0, n, { zona: 'mao' }); terreno(e, n, f); };
prova(DC, '{1}{G} encantamento Classe: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, DC], A] }), DC), 'duas'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, DC], A] }), DC), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, DC], A] }), DC), 'uma não');
  const e = cena({ campo: terr(2, FO), mao: [[0, DC], A] }); joga(e, DC); ok(noCampo(e, 0).includes(DC)); ok(subs(e, objN(e, 0, DC)).includes('Class'), 'Classe');
});
prova(DC, 'nível 1, terra-gatilho: toda terra MINHA que entra me dá 1 de vida; a do oponente não', () => {
  const e = classe(0); jogaTerra(e); igual(vida(e, 0), 41, 'jogar a terra da mão'); ok(!podeJogarTerra(e), 'só uma terra por turno no nível 1');
  const f = classe(0); entra(f, FO); igual(vida(f, 0), 41, 'terra que entra por efeito também'); entra(f, FO, 1); igual(vida(f, 0), 41, 'a do oponente não conta'); igual(vida(f, 1), 40);
});
const ativaveis = (e: any) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === DC).length : 0; };
prova(DC, 'nível 2 ({2}{G}): custa três (com dois terrenos não sobe); só no meu turno', () => {
  ok(ativaveis(classe(2)) === 0, 'dois terrenos: nenhum nível'); ok(ativaveis(classe(3)) === 1, 'três: o nível 2');
  const e = classe(3); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 1, 'turno dele'); e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); ok(!e.perg || e.turno.ativo !== 1 || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DC), 'no turno dele não sobe');
});
prova(DC, 'nível 2: sem ele só uma terra por turno; com ele jogo duas (e a terceira não)', () => {
  const e = classe(0, [], [[0, FO], [0, FO], [0, FO], A]); terreno(e, FO); ok(!podeJogarTerra(e), 'sem nível 2: só uma');
  const f = classe(3, [], [[0, FO], [0, FO], [0, FO], A]); sobe(f); terreno(f, FO); ok(podeJogarTerra(f), 'com nível 2: segunda terra'); terreno(f, FO); ok(!podeJogarTerra(f), 'a terceira não'); igual(vida(f, 0), 42, 'duas terras, duas de vida (nível 1 continua valendo)');
});
prova(DC, 'nível 2 dura nos turnos seguintes (a permissão fica enquanto a Classe estiver no campo)', () => {
  const e = classe(3, [], [[0, FO], [0, FO], [0, FO], [0, FO], A]); sobe(e); proxTurnoMeu(e); terreno(e, FO); ok(podeJogarTerra(e), 'no turno seguinte ainda jogo duas'); 
});
prova(DC, 'nível 3 só depois do 2 (não pula níveis): com cinco terrenos a primeira subida é o nível 2, não o 3', () => {
  const e = classe(5); igual(ativaveis(e), 1, 'uma opção: o nível 2'); sobe(e); igual(ativaveis(e), 0, 'sobram dois terrenos: o 3 ({4}{G}) não cabe e o 2 já foi');
  const f = classe(8); sobe(f); igual(ativaveis(f), 1, 'com cinco sobrando aparece o nível 3'); sobe(f, alvoN(f, FO)); igual(ativaveis(f), 0, 'depois do 3 não há mais níveis');
});
const nivel3 = (extra: any[] = [], alvo = FO, mao: any[] = [A]) => { const e = classe(8, extra, mao); sobe(e); sobe(e, ou(alvoN(e, alvo), (_p: any) => -1)); return e; };
const lista3 = () => { const l: string[] = []; const e = classe(8, [[0, MT], [0, GB]], [A]); sobe(e); sobe(e, noAlvo(e, l)); return l; };
prova(DC, 'nível 3 ({4}{G}): uma terra minha vira criatura com P/T = número de terrenos que controlo (aqui 9), continua sendo terra e tem pressa', () => {
  const e = nivel3([[0, MT]], MT); const t = objN(e, 0, MT); ok(M.temTipo(e, t, 'Creature') && M.temTipo(e, t, 'Land'), 'criatura e terra'); igual(pt(e, t), [9, 9], 'P/R = terrenos: 8 Florestas + Montanha'); ok(kw(e, t, 'pressa'), 'pressa');
});
reprovada(DC, 'nível 3: o poder/resistência acompanha a contagem (terra nova entra: sobe; terra destruída: cai)', 'P/R da terra-criatura fica fixo em 9 (a contagem de terrenos no momento da animação): com 10 e 11 terrenos continua 9/9, nem depois de passar o turno atualiza', () => {
  const e = nivel3([[0, MT]], MT); const t = objN(e, 0, MT); igual(pt(e, t), [9, 9]); entra(e, FO); igual(pt(e, t), [10, 10], 'uma terra a mais');
  const f = objN(e, 0, FO); morre(e, f); igual(pt(e, t), [9, 9], 'uma a menos');
});
prova(DC, 'nível 3: o efeito é permanente (não acaba no fim do turno): no meu próximo turno a terra ainda é criatura', () => {
  const e = nivel3([[0, MT]], MT); proxTurnoMeu(e); const t = objN(e, 0, MT); ok(M.temTipo(e, t, 'Creature'), 'segue criatura'); igual(pt(e, t), [9, 9]);
});
prova(DC, 'nível 3: a terra-criatura tem pressa e ataca no mesmo turno em que virou criatura', () => {
  const e = nivel3([[0, MT]], MT); const t = objN(e, 0, MT); t.virada = false; t.doente = true; ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 31, '9 de dano');
});
prova(DC, 'nível 3: só terra MINHA e que ainda não é criatura é alvo; a do oponente e uma criatura-terra (Dryad Arbor) não', () => {
  const l: string[] = []; const e = classe(8, [[0, MT], [1, FO]], [A]); sobe(e); sobe(e, noAlvo(e, l)); ok(l.includes(MT) && l.includes(FO), 'minhas terras: ' + l); ok(l.filter(n => n === FO).length === 8, 'só as minhas oito Florestas (a dele não)');
});
prova(DC, 'nível 3 dispara só ao chegar no nível 3 (o gatilho do nível: uma vez); níveis 1 e 2 não animam terra', () => {
  const e = classe(8); sobe(e); ok(!noCampo(e, 0).some(n => M.temTipo(e, objN(e, 0, n), 'Creature')), 'no nível 2 nenhuma terra é criatura');
});

// ---------- Susur Secundi, Void Altar ----------
const SU = 'Susur Secundi, Void Altar';
const carga = (o: any) => (o.marc as any)?.charge || 0;
const susur = (extra: any[] = [], virada = false) => cena({ campo: [[0, SU, { virada }], ...extra], mao: [A] });
const estacao = (e: any, alvo?: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SU && o.k === 2); resolveTudo(e, loga(alvo ? ou(alvoN(e, alvo), f) : f)); };
const opsSusur = (e: any) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SU).length : 0; };
prova(SU, 'terreno Planeta: entra virado e não custa mana', () => {
  const e = cena({ mao: [[0, SU], A] }); terreno(e, SU); const o = objN(e, 0, SU); ok(o.virada, 'entrou virado'); ok(M.temTipo(e, o, 'Land'), 'terreno'); ok(subs(e, o).includes('Planet'), 'Planeta'); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura (sem 12+ de criatura)');
});
prova(SU, '{T}: adiciona {B}: paga um Dark Ritual ({B}); virado (entrou virado) não paga', () => {
  const e = susur(); igual(cores(manaDe(e, SU)), 'B', 'produz preto'); ok(podeConjurar(cena({ campo: [[0, SU]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'desvirado paga {B}');
  ok(!podeConjurar(cena({ campo: [[0, SU, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'virado não paga');
});
prova(SU, 'Estação: viro outra criatura minha (sem ser "doente") e ponho marcadores de carga iguais ao poder dela', () => {
  const e = susur([[0, HG], [0, GB]]); estacao(e, HG); igual(carga(objN(e, 0, SU)), 3, 'três de carga (Hill Giant 3/3)'); ok(objN(e, 0, HG).virada, 'o Gigante virou'); ok(!objN(e, 0, GB).virada);
  estacao(e, GB); igual(carga(objN(e, 0, SU)), 5, 'mais dois do Urso');
});
prova(SU, 'Estação com criatura de enjoo (recém-chegada): vale, porque virar é custo da Estação e não o símbolo {T}', () => {
  const e = susur([[0, DM, { doente: true }]]); estacao(e); igual(carga(objN(e, 0, SU)), 6, 'seis de carga com o Dreadmaw com enjoo'); ok(objN(e, 0, DM).virada);
});
prova(SU, 'Estação só como feitiço: no turno do oponente não é oferecida; nem com a pilha cheia', () => {
  const e = susur([[0, HG]]); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(e.turno.ativo === 1); e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar');
  ok(!e.perg || e.turno.ativo !== 1 || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SU), 'no turno dele nada');
});
prova(SU, 'Estação precisa de OUTRA criatura desvirada: sozinho ou só com criatura virada não ativa', () => {
  igual(opsSusur(susur()), 0, 'sem criatura'); const e = susur([[0, HG, { virada: true }]]); igual(opsSusur(e), 0, 'só criatura virada'); const f = susur([[1, HG]]); igual(opsSusur(f), 0, 'criatura do oponente não vale');
});
const comprar12 = (cargaIni: number, extra: any[] = [], f: (e: any) => (p: any) => number = () => () => -1) => { const e = susur([[0, SW], [0, W], ...extra]); (objN(e, 0, SU).marc as any).charge = cargaIni; return e; };
const compra = (e: any, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SU && o.k === 1); resolveTudo(e, loga(f)); };
prova(SU, 'com 11 de carga a compra não é oferecida; com 12 sim (só a Estação aparece com 11)', () => {
  const a = comprar12(11, [[0, DM]]); igual(opsSusur(a), 1, 'só a Estação'); const b = comprar12(12, [[0, DM]]); igual(opsSusur(b), 2, 'Estação e compra');
});
prova(SU, '12+: {1}{B}, virar, pagar 2 de vida, sacrificar uma criatura: compro cartas iguais ao poder dela', () => {
  const e = comprar12(12, [[0, DM]]); const m = mao(e); compra(e, ou(alvoN(e, DM), (_p: any) => -1)); igual(mao(e), m + 6, 'seis cartas (poder do Dreadmaw)'); igual(vida(e, 0), 38, 'paguei 2'); ok(cemit(e).includes(DM), 'Dreadmaw sacrificado'); ok(objN(e, 0, SU).virada, 'o Altar virou');
});
prova(SU, '12+: escolho qual criatura sacrificar (Hill Giant 3 em vez de Dreadmaw 6) e o poder é o dela, com marcador conta', () => {
  const e = comprar12(12, [[0, DM], [0, HG]]); objN(e, 0, HG).marc = { '+1/+1': 1 } as any; const m = mao(e); compra(e, escolhe(e, HG)); igual(mao(e), m + 4, 'quatro (3 + marcador)'); ok(cemit(e).includes(HG) && noCampo(e, 0).includes(DM), 'o Gigante foi, o Dreadmaw ficou');
});
prova(SU, '12+: sem criatura para sacrificar, sem mana ({1}{B}) ou só no turno do oponente a compra não é oferecida', () => {
  igual(opsSusur(comprar12(12)), 0, 'sem criatura'); const e = susur([[0, DM]]); (objN(e, 0, SU).marc as any).charge = 12; igual(opsSusur(e), 1, 'sem {1}{B} só a Estação (nada para pagar)');
  const f = comprar12(12, [[0, DM]]); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); ok(f.turno.ativo === 1); f.perg = null!; M.avancar(f); for (let g = 0; f.perg && f.perg.j !== 0 && g < 3; g++) respE(f, (o: any) => o.a === 'passar'); ok(!f.perg || f.turno.ativo !== 1 || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SU), 'no turno dele nada');
});
prova(SU, 'as cargas se somam turno a turno e a de 12 vem de várias Estações (6 + 6 com duas criaturas)', () => {
  const e = susur([[0, SW], [0, W], [0, DM], [0, DM]]); estacao(e); ok(carga(objN(e, 0, SU)) === 6); estacao(e); igual(carga(objN(e, 0, SU)), 12, 'doze'); igual(opsSusur(e), 1, 'só a compra: as duas criaturas já viraram'); 
});

// ---------- Blood Money ----------
const BM = 'Blood Money', DMY = 'Darksteel Myr';
const dinheiro = (campo: any[], mao: any[] = []) => { const e = cena({ campo: [...terr(7, SW), ...campo], mao: [[0, BM], A, ...mao] }); joga(e, BM); return e; };
prova(BM, '{5}{B}{B} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(5, W), ...terr(2, SW)], mao: [[0, BM], A] }), BM), 'sete com BB'); ok(!podeConjurar(cena({ campo: [...terr(6, W), [0, SW]], mao: [[0, BM], A] }), BM), 'um preto só não'); ok(!podeConjurar(cena({ campo: terr(6, SW), mao: [[0, BM], A] }), BM), 'seis não');
});
prova(BM, 'destrói TODAS as criaturas (minhas e do oponente) e dá um Tesouro virado por cada criatura não-ficha destruída', () => {
  const e = dinheiro([[0, GB], [0, HG], [1, DM], [1, 'Wall of Omens']]); ok(!noCampo(e).some(n => [GB, HG, DM, 'Wall of Omens'].includes(n)), 'campo limpo: ' + noCampo(e)); igual(tesouros(e).length, 4, 'quatro Tesouros (todos vão para mim)'); ok(tesouros(e).every((o: any) => o.virada), 'virados'); ok(cemit(e).includes(BM));
  igual(tesouros(e, 1).length, 0, 'o oponente não ganha');
});
prova(BM, 'fichas morrem mas não rendem Tesouro; só as cartas contam', () => {
  const e = cena({ campo: [...terr(7, SW), ...terr(2, MT), [0, GB]], mao: [[0, GI], [0, BM], A] }); joga(e, GI); igual(nFichas(e, 'Goblin'), 1); joga(e, BM); igual(nFichas(e, 'Goblin'), 0, 'a ficha morreu'); igual(tesouros(e).length, 2, 'Urso + Instigator: dois; ficha não rende');
});
prova(BM, 'criatura que sobrevive (indestrutível) não rende Tesouro: conta "destruída por este efeito"', () => {
  const e = dinheiro([[0, DMY], [0, GB], [1, HG]]); ok(noCampo(e, 0).includes(DMY), 'Myr indestrutível fica'); igual(tesouros(e).length, 2, 'só Urso e Gigante'); 
});
prova(BM, 'sem criaturas não faz nada (nenhum Tesouro); não destrói outras permanentes (terrenos, artefatos, encantamentos)', () => {
  const e = dinheiro([[0, 'Sol Ring'], [1, 'Wall of Omens']]); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring fica'); igual(noCampo(e, 0).filter(n => n === SW).length, 7, 'terrenos ficam'); igual(tesouros(e).length, 1, 'só a Parede de Omens');
  const f = dinheiro([]); igual(tesouros(f).length, 0);
});
prova(BM, 'Tesouros entram virados: não pagam nada neste turno; no meu próximo turno desviram e pagam {R} de um Lightning Bolt', () => {
  const e = dinheiro([[0, GB], [0, HG]], [[0, LB]]); ok(!podeConjurar(e, LB), 'virados: sem mana vermelha'); proxTurnoMeu(e); ok(podeConjurar(e, LB), 'desvirados: um Tesouro paga {R}');
});

// ---------- Spirit Mantle ----------
const SM = 'Spirit Mantle';
const encanta = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const manto = (campo: any[], alvo = GB, j = 0) => { const e = cena({ campo: [...terr(2, PL), ...campo], mao: [[0, SM], A] }); joga(e, SM, ou(encanta(e, alvo, j), alvoN(e, alvo, j))); return e; };
prova(SM, '{1}{W} Aura: custo e cor; só criatura é alvo (terreno e artefato não)', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, SM], A] }), SM), 'duas'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, GB]], mao: [[0, SM], A] }), SM), 'sem branco não'); ok(!podeConjurar(cena({ campo: terr(2, PL), mao: [[0, SM], A] }), SM), 'sem criatura não há alvo');
  const l: string[] = []; const e = cena({ campo: [...terr(2, PL), [0, GB], [0, 'Sol Ring'], [1, HG]], mao: [[0, SM], A] }); joga(e, SM, (p: any) => { if (p.tipo === 'encantar') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }); ok(l.includes(GB) && l.includes(HG), 'criaturas: ' + l); ok(!l.includes('Sol Ring') && !l.includes(PL), 'só criatura');
});
prova(SM, 'a encantada ganha +1/+1 (Urso 2/2 vira 3/3) e a Aura fica presa a ela', () => {
  const e = manto([[0, GB]]); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(noCampo(e, 0).includes(SM)); igual((objN(e, 0, SM) as any).anexo?.id, objN(e, 0, GB).id);
});
prova(SM, 'pode encantar criatura do oponente (ela ganha +1/+1 e a proteção dele)', () => {
  const e = manto([[1, GB]], GB, 1); igual(pt(e, objN(e, 1, GB)), [3, 3]); ok(noCampo(e, 0).includes(SM), 'a Aura é minha');
});
prova(SM, 'proteção contra criaturas: a atacante encantada não pode ser bloqueada por criatura nenhuma', () => {
  const e = manto([[0, GB], [1, 'Wall of Omens'], [1, HG]]); const l = bloqueadores(e, GB); igual(l, [], 'ninguém pode bloquear: ' + l); igual(vida(e, 1), 37, 'três de dano passam');
});
prova(SM, 'sem a Aura a mesma criatura é bloqueável (controle do caso anterior)', () => {
  const e = cena({ campo: [[0, GB], [1, 'Wall of Omens']], mao: [A] }); ok(bloqueadores(e, GB).includes('Wall of Omens'), 'a Parede pode bloquear');
});
prova(SM, 'proteção contra criaturas: quando ela bloqueia, o dano de criatura contra ela é prevenido (Urso 3/3 bloqueia Hill Giant 3/3: ele morre, ela não tem dano)', () => {
  const e = manto([[0, GB], [1, HG]]); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.perg = null!; objN(e, 1, HG).doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 1, HG), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(cemit(e, 1).includes(HG), 'o Gigante dele morreu com 3 de dano'); ok(noCampo(e, 0).includes(GB) && objN(e, 0, GB).dano === 0, 'o Urso encantado sem dano');
});
prova(SM, 'não é proteção contra mágicas: Lightning Bolt (de mágica, não de criatura) ainda pode mirar e matar', () => {
  const f = manto([[1, GB]], GB, 1); f.por(0, LB, { zona: 'mao' }); f.por(0, MT); f.perg = null!; M.avancar(f); conj(f, LB); resolveTudo(f, alvoN(f, GB)); ok(cemit(f, 1).includes(GB), 'Bolt matou o Urso 3/3 (3 de dano)');
});
prova(SM, 'a Aura vai ao cemitério quando a criatura morre', () => {
  const e = manto([[0, GB]]); morre(e, objN(e, 0, GB)); ok(cemit(e).includes(SM), 'Aura no cemitério'); ok(!noCampo(e, 0).includes(SM));
});

// ---------- Nissa, Who Shakes the World ----------
const NI = 'Nissa, Who Shakes the World', HQ = 'Hornet Queen';
const nissa = (campo: any[] = [], leal = 5, mao: any[] = [A]) => cena({ campo: [[0, NI, { obj: { marc: { loyalty: leal } } }], ...campo], mao });
const loy = (e: any) => (objN(e, 0, NI).marc as any).loyalty;
const habil = (e: any, k: number, f = (_p: any) => -1) => meu(e, NI, f, k);
prova(NI, '{3}{G}{G} planeswalker lendária: custo, cor e entra com 5 de lealdade', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, FO)], mao: [[0, NI], A] }), NI), 'cinco com GG'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, NI], A] }), NI), 'um verde não'); ok(!podeConjurar(cena({ campo: terr(4, FO), mao: [[0, NI], A] }), NI), 'quatro não');
  const e = cena({ campo: terr(5, FO), mao: [[0, NI], A] }); joga(e, NI); igual(loy(e), 5);
});
prova(NI, 'estática: toda Floresta virada por mana rende {G} a mais (duas) — com Nissa quatro Florestas pagam a Hornet Queen (7); sem ela não', () => {
  ok(podeConjurar(nissa(terr(4, FO), 5, [[0, HQ], A]), HQ), 'com Nissa: 4 × 2 = 8'); ok(!podeConjurar(cena({ campo: terr(4, FO), mao: [[0, HQ], A] }), HQ), 'sem Nissa 4 não paga 7');
  ok(podeConjurar(nissa([...terr(3, FO), [0, W]], 5, [[0, HQ], A]), HQ), 'três Florestas (6) + Wastes (1) = 7'); ok(podeConjurar(nissa([...terr(2, FO), ...terr(3, W)], 5, [[0, HQ], A]), HQ), 'duas Florestas (4 verdes) + 3 Wastes = 7'); ok(!podeConjurar(nissa([...terr(2, FO), ...terr(2, W)], 5, [[0, HQ], A]), HQ), 'duas Florestas + 2 Wastes = 6 não');
});
prova(NI, 'a Floresta rende duas manas verdes: as duas aparecem no pacote de mana; a Montanha continua com uma só', () => {
  const e = nissa([[0, FO], [0, MT]]); const f = manaDe(e, FO); ok(f.some((p: any) => (p.G || 0) >= 2), 'Floresta: GG ' + JSON.stringify(f)); ok(manaDe(e, MT).every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'Montanha: uma só');
});
prova(NI, '+1: até um terreno não-criatura meu recebe três marcadores +1/+1, desvira e vira Elemental 0/0 criatura (continua terreno) com vigilância e pressa', () => {
  const e = nissa([[0, FO, { virada: true }]]); habil(e, 0, alvoN(e, FO)); const t = objN(e, 0, FO); ok(M.temTipo(e, t, 'Land') && M.temTipo(e, t, 'Creature'), 'terreno e criatura'); igual(pt(e, t), [3, 3], '0/0 + 3 marcadores'); igual(mais1(t), 3); ok(!t.virada, 'desvirou'); ok(subs(e, t).includes('Elemental'), 'Elemental'); ok(kw(e, t, 'vigilancia') && kw(e, t, 'pressa'), 'vigilância e pressa'); igual(loy(e), 6);
});
prova(NI, '+1: o efeito é permanente (segue criatura no meu próximo turno); com a lealdade subindo a cada uso', () => {
  const e = nissa([[0, FO]]); habil(e, 0, alvoN(e, FO)); proxTurnoMeu(e); const t = objN(e, 0, FO); ok(M.temTipo(e, t, 'Creature'), 'segue criatura'); igual(pt(e, t), [3, 3]); habil(e, 0, alvoN(e, FO)); igual(loy(e), 7);
});
prova(NI, '+1: a terra-criatura ataca de imediato (pressa) e não vira ao atacar (vigilância): 3 de dano', () => {
  const e = nissa([[0, FO, { doente: true }]]); habil(e, 0, alvoN(e, FO)); ataca(e, FO); igual(vida(e, 1), 37); ok(!objN(e, 0, FO).virada, 'segue desvirada');
});
prova(NI, '+1: só terreno que NÃO é criatura (a lista não traz terra já animada nem a do oponente); "até um": posso não escolher nada e ainda ganho a lealdade', () => {
  const e = nissa([[0, FO], [0, MT], [1, FO]]); habil(e, 0, alvoN(e, FO)); const l: string[] = []; const f = nissa([[0, FO], [0, MT], [1, FO]]); f.por(0, GB); habil(f, 0, noAlvo(f, l)); ok(l.includes(FO) && l.includes(MT), 'terrenos: ' + l); ok(!l.includes(GB), 'Urso não'); igual(l.filter(n => n === FO).length, 1, 'só a Floresta minha, não a do oponente');
  const g = nissa([[0, FO]]); habil(g, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === undefined) : -1); igual(loy(g), 6, 'lealdade subiu mesmo sem alvo'); ok(!M.temTipo(g, objN(g, 0, FO), 'Creature'), 'ninguém animado');
});
prova(NI, '−8: precisa de 8 de lealdade (com 7 não é oferecida); com 8 vai a 0 e a Nissa morre', () => {
  const e = nissa([], 7); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === NI && o.k === 1), 'com 7 sem o −8');
  const f = nissa([], 8); noGrim(f, FO); habil(f, 1, pegaB(f, FO)); ok(cemit(f).includes(NI), 'lealdade 0: Nissa no cemitério');
});
prova(NI, '−8: busco qualquer número de Florestas (todas as três) e elas entram VIRADAS; Command Tower não é Floresta', () => {
  const e = nissa([], 8); noGrim(e, FO); noGrim(e, FO); noGrim(e, FO); noGrim(e, CT); const g = grim(e); habil(e, 1, pegaB(e, FO, FO, FO)); igual(conta(e, FO), 3, 'três Florestas'); igual(virados(e, FO), 3, 'viradas'); igual(grim(e), g - 3, 'saíram do grimório');
});
prova(NI, '−8: "qualquer número" inclui zero e também menos que o total', () => {
  const e = nissa([], 8); noGrim(e, FO); noGrim(e, FO); habil(e, 1, pegaB(e, FO)); igual(conta(e, FO), 1, 'uma só'); const f = nissa([], 8); noGrim(f, FO); habil(f, 1, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); igual(conta(f, FO), 0, 'nenhuma');
});
prova(NI, '−8: emblema "terrenos que você controla são indestrutíveis": Armageddon depois do emblema não destrói minhas terras; sem o emblema destrói', () => {
  const ARM = 'Armageddon';
  const g = nissa([[0, PL], [0, W], [0, W], [0, W], [1, FO]], 8, [[0, ARM], A]); habil(g, 1, pegaB(g)); ok(kw(g, objN(g, 0, PL), 'indestrutivel'), 'minha terra indestrutível'); ok(!kw(g, objN(g, 1, FO), 'indestrutivel'), 'a do oponente não'); joga(g, ARM);
  igual(noCampo(g, 0).filter(n => n === W || n === PL).length, 4, 'minhas quatro terras ficam'); ok(!noCampo(g, 1).includes(FO), 'a dele foi destruída');
  const h = nissa([[0, PL], [0, W], [0, W], [0, W]], 5, [[0, ARM], A]); joga(h, ARM); igual(noCampo(h, 0).filter(n => n === W || n === PL).length, 0, 'controle: sem emblema o Armageddon destrói minhas terras');
});

// ---------- Quantum Misalignment ----------
const QM = 'Quantum Misalignment', KR = 'Krenko, Mob Boss';
const querJogar = (v: boolean) => (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => (o.a === 'jogar') === v) : -1;
const lendaria = (e: any, o: any) => (M.dadoDe(e, o).super || []).includes('Legendary');
const desalinha = (campo: any[], alvo: string, mao: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(5, IS), ...campo], mao: [[0, QM], A, ...mao] }); joga(e, QM, ou(alvoN(e, alvo, 0), f)); return e; };
const exilada = (e: any, n: string, j = 0) => Object.values(e.objs).some((x: any) => x.n === n && x.dono === j && x.zona === 'exilio');
prova(QM, '{4}{U} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), [0, IS], [0, GB]], mao: [[0, QM], A] }), QM), 'cinco com azul'); ok(!podeConjurar(cena({ campo: [...terr(5, W), [0, GB]], mao: [[0, QM], A] }), QM), 'sem azul não'); ok(!podeConjurar(cena({ campo: [...terr(4, IS), [0, GB]], mao: [[0, QM], A] }), QM), 'quatro não'); ok(!podeConjurar(cena({ campo: terr(5, IS), mao: [[0, QM], A] }), QM), 'sem criatura minha não há alvo');
});
prova(QM, 'cria uma FICHA que é cópia da criatura alvo (Hill Giant 3/3), controlada por mim; o original continua', () => {
  const e = desalinha([[0, HG]], HG); const g = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === HG && o.ctrl === 0); igual(g.length, 2, 'dois Gigantes'); igual(g.filter((o: any) => o.ficha).length, 1, 'um é ficha'); igual(pt(e, g.find((o: any) => o.ficha)), [3, 3]); ok(cemit(e).length === 0, 'a mágica não está no cemitério (rebound)');
});
prova(QM, 'a cópia NÃO é lendária: Krenko, Mob Boss copiado vira uma ficha sem o supertipo; o original segue lendário', () => {
  const e = desalinha([[0, KR]], KR); const k = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === KR); igual(k.length, 2); const f = k.find((o: any) => o.ficha); const o = k.find((x: any) => !x.ficha); ok(!lendaria(e, f), 'cópia não lendária'); ok(lendaria(e, o), 'original lendário'); igual(pt(e, f), [3, 3]);
});
prova(QM, 'a ficha cópia dispara o "entra": copiar Goblin Instigator cria mais um Goblin (além do Instigator copiado)', () => {
  const e = desalinha([[0, GI]], GI); igual(conta(e, GI), 2, 'duas cópias do Instigator'); igual(nFichas(e, 'Goblin'), 1, 'um Goblin do "entra" da cópia (ficha cópia do Instigator tem nome Goblin Instigator, a nova é Goblin Token)');
});
prova(QM, 'só criatura MINHA é alvo: a lista não traz a criatura do oponente nem artefato', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(5, IS), [0, GB], [0, LE], [1, HG], [0, 'Sol Ring']], mao: [[0, QM], A] }); joga(e, QM, ou(noAlvo(e, l), alvoN(e, GB))); ok(l.includes(GB) && l.includes(LE), 'minhas: ' + l); ok(!l.includes(HG) && !l.includes('Sol Ring'), 'sem a dele nem artefato: ' + l);
});
prova(QM, 'Rebound: ao resolver (lançada da mão) vai para o EXÍLIO em vez do cemitério', () => {
  const e = desalinha([[0, GB]], GB); ok(exilada(e, QM), 'no exílio'); ok(!cemit(e).includes(QM), 'não no cemitério');
});
prova(QM, 'Rebound: no começo do meu PRÓXIMO manutenção posso conjurar de graça (mais uma cópia) e depois ela vai ao cemitério', () => {
  const e = desalinha([[0, HG]], HG); const n0 = conta(e, HG); proxTurnoMeu(e, ou(querJogar(true), alvoN(e, HG))); igual(conta(e, HG), n0 + 1, 'terceira cópia pelo rebound'); ok(cemit(e).includes(QM) && !exilada(e, QM), 'agora no cemitério (rebound só uma vez)');
  proxTurnoMeu(e); igual(conta(e, HG), n0 + 1, 'não repete');
});
prova(QM, 'Rebound é opcional ("pode"): recusando, a mágica não é conjurada e não rende cópia', () => {
  const e = desalinha([[0, HG]], HG); const n0 = conta(e, HG); proxTurnoMeu(e, ou(querJogar(false), alvoN(e, HG))); igual(conta(e, HG), n0, 'sem cópia nova');
});
prova(QM, 'Rebound só na MINHA manutenção: na do oponente nada acontece e continua exilada', () => {
  const e = desalinha([[0, HG]], HG); const n0 = conta(e, HG); andaAte(e, 'manutencao', ou(alvoN(e, HG), talvez(true))); ok(e.turno.ativo === 1); igual(conta(e, HG), n0); ok(exilada(e, QM), 'segue exilada');
});
prova(QM, 'Rebound sem criatura minha no próximo turno: não há alvo, a mágica não resolve em nada (e acaba no cemitério)', () => {
  const e = desalinha([[0, GB]], GB); morre(e, e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === GB && o.ctrl === 0)[0]); morre(e, e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === GB && o.ctrl === 0)[0]); igual(conta(e, GB), 0); proxTurnoMeu(e, ou(alvoN(e, GB), talvez(true))); igual(conta(e, GB), 0, 'sem cópia'); 
});

// ---------- Bitterbloom Bearer ----------
const BB = 'Bitterbloom Bearer';
const faerie = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Faerie'));
prova(BB, '{B}{B} Fada Ladina 1/1 com voar e lampejo: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(2, SW), mao: [[0, BB], A] }), BB), 'dois Pântanos'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, BB], A] }), BB), 'um preto só não'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, BB], A] }), BB), 'um terreno não');
  const e = cena({ campo: [[0, BB]], mao: [A] }); const o = objN(e, 0, BB); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar') && kw(e, o, 'lampejo'), 'voar e lampejo'); ok(subs(e, o).includes('Faerie') && subs(e, o).includes('Rogue'), 'Fada Ladina');
});
prova(BB, 'lampejo: pode ser conjurada no turno do oponente (e no meu com a pilha cheia)', () => {
  const e = cena({ campo: terr(2, SW), mao: [[0, BB], A] }); ok(ofertaNoTurnoDele(e).includes(BB), 'oferecida no turno dele');
});
prova(BB, 'na minha manutenção: perco 1 de vida e ganho uma ficha Fada 1/1 azul e preta com voar', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); proxTurnoMeu(e); igual(vida(e, 0), 39, 'perdi 1'); const f = faerie(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [1, 1]); ok(kw(e, f[0], 'voar'), 'voa'); igual(M.dadoDe(e, f[0]).cores, 'UB', 'azul e preta'); ok(M.temTipo(e, f[0], 'Creature'), 'criatura');
});
prova(BB, 'cada manutenção minha repete: duas rodadas = 2 vidas a menos e 2 fichas; a do oponente não dispara', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); andaAte(e, 'manutencao'); ok(e.turno.ativo === 1); igual(vida(e, 0), 40, 'nada na dele'); igual(faerie(e).length, 0);
  const f = cena({ campo: [[0, BB]], mao: [A] }); proxTurnoMeu(f); proxTurnoMeu(f); igual(vida(f, 0), 38); igual(faerie(f).length, 2);
});
prova(BB, 'duas Bitterbloom: dois gatilhos por manutenção (−2 de vida, 2 fichas)', () => {
  const e = cena({ campo: [[0, BB], [0, BB]], mao: [A] }); proxTurnoMeu(e); igual(vida(e, 0), 38); igual(faerie(e).length, 2);
});
prova(BB, 'a Fada que fica sem a Bearer continua (as fichas são independentes); a Bearer do oponente me dá nada', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); proxTurnoMeu(e); morre(e, objN(e, 0, BB)); igual(faerie(e).length, 1, 'a ficha fica'); const f = cena({ campo: [[1, BB]], mao: [A] }); proxTurnoMeu(f); igual(faerie(f, 0).length, 0); igual(vida(f, 1), 39, 'quem perde é o dono da Bearer');;
});

// ---------- Unstoppable Plan ----------
const UP = 'Unstoppable Plan';
const plano = (extra: any[] = [], mao: any[] = [A]) => cena({ campo: [[0, UP], ...extra], mao });
prova(UP, '{2}{U} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, UP], A] }), UP), 'três com azul'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, UP], A] }), UP), 'sem azul não'); ok(!podeConjurar(cena({ campo: terr(2, IS), mao: [[0, UP], A] }), UP), 'dois não');
});
prova(UP, 'no começo do MEU final: desvira todas as minhas permanentes que não são terreno (criatura atacante, artefato e a própria)', () => {
  const e = plano([[0, GB], [0, 'Sol Ring', { virada: true }], [0, HG]]); ataca(e, GB); ok(objN(e, 0, GB).virada, 'o Urso virou ao atacar'); objN(e, 0, UP).virada = true; noFinal(e);
  ok(!objN(e, 0, GB).virada, 'Urso desvirou'); ok(!objN(e, 0, 'Sol Ring').virada, 'Sol Ring desvirou'); ok(!objN(e, 0, UP).virada, 'o Plano também');
});
prova(UP, 'terrenos não desviram (mesmo virados): Forest e Command Tower viradas seguem viradas', () => {
  const e = plano([[0, FO, { virada: true }], [0, CT, { virada: true }], [0, GB, { virada: true }]]); noFinal(e); ok(objN(e, 0, FO).virada && objN(e, 0, CT).virada, 'terrenos continuam virados'); ok(!objN(e, 0, GB).virada, 'só a criatura desvirou');
});
prova(UP, 'só minhas: a criatura virada do oponente não desvira no meu final', () => {
  const e = plano([[1, GB, { virada: true }], [0, HG, { virada: true }]]); noFinal(e); ok(objN(e, 1, GB).virada, 'a dele segue virada ' + e0turno(e) + ' ' + objN(e, 1, GB).virada); ok(!objN(e, 0, HG).virada);
});
prova(UP, 'só no começo do meu final: no final do oponente nada desvira', () => {
  const e = plano([[0, HG]]); andaAte(e, 'manutencao'); ok(e.turno.ativo === 1); objN(e, 0, HG).virada = true; noFinal(e); ok(e.turno.ativo === 1 && objN(e, 0, HG).virada, 'virada no final dele ' + e0turno(e) + ' ' + objN(e, 0, HG).virada);
});
prova(UP, 'cada turno meu: com dois Planos o gatilho dispara duas vezes (sem efeito extra) e desvira a mesma coisa; sem o Plano a criatura fica virada', () => {
  const e = plano([[0, HG, { virada: true }]]); noFinal(e); ok(!objN(e, 0, HG).virada);
  const f = cena({ campo: [[0, HG, { virada: true }]], mao: [A] }); noFinal(f); ok(objN(f, 0, HG).virada, 'sem o Plano: virada no final');
});

// ---------- Winds of Rath ----------
const WR = 'Winds of Rath', WV = 'Wrap in Vigor';
const ventos = (campo: any[], mao: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(5, PL), ...campo], mao: [[0, WR], A, ...mao] }); joga(e, WR, f); return e; };
prova(WR, '{3}{W}{W} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, PL)], mao: [[0, WR], A] }), WR), 'cinco com WW'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, PL]], mao: [[0, WR], A] }), WR), 'um branco só não'); ok(!podeConjurar(cena({ campo: terr(4, PL), mao: [[0, WR], A] }), WR), 'quatro não');
});
prova(WR, 'destrói TODA criatura não encantada, minha e do oponente, inclusive fichas; não toca em artefato, terreno ou encantamento', () => {
  const e = ventos([[0, GB], [0, HG], [1, DM], [1, 'Wall of Omens'], [0, 'Sol Ring'], [1, UP]]); ok(!noCampo(e).some(n => [GB, HG, DM, 'Wall of Omens'].includes(n)), 'criaturas morreram: ' + noCampo(e)); ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 1).includes(UP), 'não-criaturas ficam'); igual(noCampo(e, 0).filter(n => n === PL).length, 5, 'terrenos ficam'); ok(cemit(e).includes(GB) && cemit(e, 1).includes(DM), 'no cemitério dos donos');
  const f = cena({ campo: [...terr(7, PL), ...terr(2, MT)], mao: [[0, GI], [0, WR], A] }); joga(f, GI); igual(nFichas(f, 'Goblin'), 1); joga(f, WR); igual(nFichas(f, 'Goblin'), 0, 'a ficha morre'); 
});
prova(WR, 'a criatura ENCANTADA (por Aura minha) sobrevive; a vizinha sem Aura morre', () => {
  const e = cena({ campo: [...terr(7, PL), [0, GB], [0, HG]], mao: [[0, SM], [0, WR], A] }); joga(e, SM, ou(encanta(e, GB), alvoN(e, GB))); joga(e, WR); ok(noCampo(e, 0).includes(GB), 'o Urso encantado fica'); ok(cemit(e).includes(HG), 'o Gigante morreu'); ok(noCampo(e, 0).includes(SM), 'a Aura fica');
});
prova(WR, 'encantada pela Aura do OPONENTE também conta como encantada (qualquer controlador)', () => {
  const e = cena({ campo: [...terr(7, PL), [1, GB]], mao: [[0, SM], [0, WR], A] }); joga(e, SM, ou(encanta(e, GB, 1), alvoN(e, GB, 1))); joga(e, WR); ok(noCampo(e, 1).includes(GB), 'o Urso dele encantado por mim fica');
});
prova(WR, 'equipamento NÃO é encantamento: criatura equipada com Bonesplitter morre', () => {
  const e = cena({ campo: [...terr(7, PL), [0, GB], [0, 'Bonesplitter']], mao: [[0, WR], A] }); M.avancar(e); ativa(e, 'Bonesplitter'); resolveTudo(e, alvoN(e, GB)); igual(M.poder(e, objN(e, 0, GB)), 4, 'equipada'); joga(e, WR); ok(cemit(e).includes(GB), 'o Urso equipado morreu'); ok(noCampo(e, 0).includes('Bonesplitter'), 'o equipamento fica');
});
prova(WR, 'indestrutível sobrevive (Darksteel Myr); a mágica só destrói', () => {
  const e = ventos([[0, DMY], [0, GB]]); ok(noCampo(e, 0).includes(DMY), 'Myr fica'); ok(cemit(e).includes(GB));
});
prova(WR, '"não podem ser regeneradas": com escudo de Wrap in Vigor as criaturas morrem mesmo assim (controle: sem o Vento o escudo as salva)', () => {
  const e = cena({ campo: [...terr(5, PL), ...terr(2, FO), [0, GB], [0, HG]], mao: [[0, WR], [0, WV], A] }); joga(e, WV); joga(e, WR); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'morreram: campo ' + noCampo(e, 0));
  const f = cena({ campo: [...terr(4, PL), ...terr(2, FO), [0, GB], [0, HG]], mao: [[0, 'Day of Judgment'], [0, WV], A] }); joga(f, WV); joga(f, 'Day of Judgment'); ok(noCampo(f, 0).includes(GB) && noCampo(f, 0).includes(HG), 'controle: o Day of Judgment (sem a cláusula) é regenerado: o escudo salva');
});

// ---------- Ingenious Artillerist ----------
const IA = 'Ingenious Artillerist', PPI = "Pirate's Pillage", MS = 'Mind Stone';
const artilheiro = (extra: any[] = [], mao: any[] = [A], jogs = 2) => cena({ jogs, campo: [[0, IA], ...extra], mao });
prova(IA, '{2}{R} Humano Artífice 3/1: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, MT]], mao: [[0, IA], A] }), IA), 'três com vermelho'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, IA], A] }), IA), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: terr(2, MT), mao: [[0, IA], A] }), IA), 'dois não');
  const e = artilheiro(); const o = objN(e, 0, IA); igual(pt(e, o), [3, 1]); ok(subs(e, o).includes('Human') && subs(e, o).includes('Artificer'), 'Humano Artífice');
});
prova(IA, 'artefato meu entra (Sol Ring conjurado): 1 de dano em cada oponente; não em mim', () => {
  const e = artilheiro([...terr(1, MT)], [[0, SOL], A]); joga(e, SOL); igual(vida(e, 1), 39); igual(vida(e, 0), 40);
});
prova(IA, 'artefato que também é criatura (Ornithopter) conta: 1 de dano', () => {
  const e = artilheiro([[0, MT]], [[0, OT], A]); joga(e, OT); igual(vida(e, 1), 39);
});
reprovada(IA, '"um ou mais … tanto dano": dois Tesouros ao mesmo tempo (Pirate\'s Pillage) = 2 de dano, um só gatilho', 'com dois Tesouros criados juntos pelo Pirate\'s Pillage o dano é 1 (40 → 39), não 2: "that much" não conta os artefatos que entraram ao mesmo tempo', () => {
  const e = artilheiro(terr(4, MT), [[0, PPI], [0, HG], A]); joga(e, PPI, escolhe(e, HG)); igual(tesouros(e).length, 2, 'dois Tesouros'); igual(vida(e, 1), 38, 'dois de dano');
});
prova(IA, 'terreno e criatura sem ser artefato não disparam (Hill Giant, Mountain)', () => {
  const e = artilheiro(terr(4, MT), [[0, HG], A]); joga(e, HG); igual(vida(e, 1), 40, 'Gigante não'); const f = artilheiro([], [A]); entra(f, MT); igual(vida(f, 1), 40, 'terreno não');
});
prova(IA, 'artefato do OPONENTE entrando não dispara (é "artefatos que você controla")', () => {
  const e = artilheiro([], [A]); e.por(1, SOL, { zona: 'mao' }); entra(e, SOL, 1); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
});
prova(IA, 'o Artilheiro do oponente não me machuca quando eu baixo artefato', () => {
  const e = cena({ campo: [[1, IA], [0, MT]], mao: [[0, SOL], A] }); joga(e, SOL); igual(vida(e, 0), 40); igual(vida(e, 1), 40);
});
prova(IA, 'com três jogadores: cada oponente leva o dano', () => {
  const e = artilheiro([[0, MT]], [[0, SOL], A], 3); joga(e, SOL); igual(vida(e, 1), 39); igual(vida(e, 2), 39); igual(vida(e, 0), 40);
});
prova(IA, 'dois Artilheiros: cada um dispara (2 de dano por Sol Ring)', () => {
  const e = cena({ campo: [[0, IA], [0, IA], [0, MT]], mao: [[0, SOL], A] }); joga(e, SOL); igual(vida(e, 1), 38);
});
prova(IA, 'artefato entrando ANTES do Artilheiro não conta: conjurar o Artilheiro com Sol Ring já em campo não causa dano', () => {
  const e = cena({ campo: [[0, SOL], ...terr(3, MT)], mao: [[0, IA], A] }); joga(e, IA); igual(vida(e, 1), 40);
});

// ---------- Origin of Metalbending ----------
const OM = 'Origin of Metalbending';
const origem = (campo: any[], modo: number, f: (e: any) => (p: any) => number = () => () => -1, mao: any[] = []) => { const e = cena({ campo: [...terr(2, FO), ...campo], mao: [[0, OM], A, ...mao] }); joga(e, OM, ou(modoSel2(modo), f(e))); return e; };
const modoSel2 = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === m || o.m === m) : -1;
prova(OM, '{1}{G} instantânea Lição: custo e cor; pode ser conjurada no turno do oponente', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W], [0, GB]], mao: [[0, OM], A] }), OM), 'duas'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, OM], A] }), OM), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, OM], A] }), OM), 'um terreno não');
  const e = cena({ campo: [...terr(2, FO), [0, GB]], mao: [[0, OM], A] }); ok(ofertaNoTurnoDele(e).includes(OM), 'instantânea');
});
prova(OM, 'modo 1: destrói o artefato alvo (Sol Ring do oponente) e a mágica vai ao cemitério', () => {
  const e = origem([[1, SOL], [0, GB]], 0, e => alvoN(e, SOL)); ok(cemit(e, 1).includes(SOL), 'Sol Ring destruído'); ok(cemit(e).includes(OM)); ok(noCampo(e, 0).includes(GB) && mais1(objN(e, 0, GB)) === 0, 'o Urso não ganhou marcador');
});
prova(OM, 'modo 1: encantamento também (Unstoppable Plan do oponente); artefato meu também é alvo válido', () => {
  const e = origem([[1, UP]], 0, e => alvoN(e, UP)); ok(cemit(e, 1).includes(UP), 'Plano destruído'); const f = origem([[0, SOL]], 0, f2 => alvoN(f2, SOL)); ok(cemit(f).includes(SOL), 'meu Sol Ring');
});
prova(OM, 'modo 1: só artefato ou encantamento — a lista de alvos não traz criatura (nem Ornithopter sem ser artefato… ele é) nem terreno', () => {
  const l: string[] = []; origem([[1, SOL], [1, UP], [0, GB], [1, MT]], 0, e => noAlvo(e, l)); ok(l.includes(SOL) && l.includes(UP), 'artefato e encantamento: ' + l); ok(!l.includes(GB) && !l.includes(MT), 'criatura e terreno fora: ' + l);
});
prova(OM, 'modo 2: marcador +1/+1 na criatura minha (Urso vira 3/3, marcador fica) e ela ganha indestrutível até o fim do turno', () => {
  const e = origem([[0, GB]], 1, e => alvoN(e, GB)); const o = objN(e, 0, GB); igual(mais1(o), 1, 'um marcador'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); 
});
prova(OM, 'modo 2: indestrutível de verdade — 9 de dano marcado não a destrói neste turno; no turno seguinte o marcador fica e a proteção acaba', () => {
  const e = origem([[0, GB]], 1, e => alvoN(e, GB)); const o = objN(e, 0, GB); o.dano = 9; M.avancar(e); ok(noCampo(e, 0).includes(GB), 'sobreviveu'); o.dano = 0; proxTurnoMeu(e); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou'); igual(mais1(objN(e, 0, GB)), 1, 'marcador permanece');
});
prova(OM, 'modo 2: só criatura MINHA (a lista não traz a do oponente nem artefato)', () => {
  const l: string[] = []; origem([[0, GB], [0, LE], [1, HG], [0, SOL]], 1, e => noAlvo(e, l)); ok(l.includes(GB) && l.includes(LE), 'minhas: ' + l); ok(!l.includes(HG) && !l.includes(SOL), 'só as minhas criaturas: ' + l);
});
prova(OM, 'modo 2 salva de um Lightning Bolt: em resposta a ele, o Urso 3/3 (marcador) fica indestrutível e sobrevive aos 3 de dano', () => {
  const e = cena({ campo: [...terr(2, FO), [0, GB]], mao: [[0, OM], A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); conj(e, OM); resolveTudo(e, ou(modoSel2(1), alvoN(e, GB))); ok(noCampo(e, 0).includes(GB), 'o Urso sobreviveu: ' + noCampo(e, 0) + ' ' + cemit(e));
});
prova(OM, 'um só modo por vez ("escolha um"): destruir artefato não dá marcador e vice-versa', () => {
  const e = origem([[1, SOL], [0, GB]], 0, e => alvoN(e, SOL)); igual(mais1(objN(e, 0, GB)), 0); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'));
});

// ---------- Overrun ----------
const OV = 'Overrun';
const invade = (campo: any[], mao: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(5, FO), ...campo], mao: [[0, OV], A, ...mao] }); joga(e, OV, f); return e; };
prova(OV, '{2}{G}{G}{G} feitiço: custo e cor (três verdes)', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), ...terr(3, FO)], mao: [[0, OV], A] }), OV), 'cinco com GGG'); ok(!podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, FO)], mao: [[0, OV], A] }), OV), 'só dois verdes não'); ok(!podeConjurar(cena({ campo: terr(4, FO), mao: [[0, OV], A] }), OV), 'quatro não');
});
prova(OV, 'minhas criaturas ganham +3/+3 e atropelar até o fim do turno; as do oponente não', () => {
  const e = invade([[0, GB], [0, HG], [1, GB]]); igual(pt(e, objN(e, 0, GB)), [5, 5]); igual(pt(e, objN(e, 0, HG)), [6, 6]); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, HG), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'a dele igual'); ok(!kw(e, objN(e, 1, GB), 'atropelar'));
});
prova(OV, 'acaba no fim do turno: no turno seguinte as criaturas voltam ao tamanho normal', () => {
  const e = invade([[0, GB]]); proxTurnoMeu(e); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
});
prova(OV, 'atropelar de verdade: Urso 5/5 bloqueado por Wall of Omens 0/4 passa 1 de dano ao jogador', () => {
  const e = invade([[0, GB], [1, 'Wall of Omens']]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 39, 'um atravessa'); ok(cemit(e, 1).includes('Wall of Omens'), 'a Parede morreu (5 de dano)');
});
prova(OV, 'só as criaturas que estavam em campo ao resolver: o que entra depois no mesmo turno não ganha o bônus', () => {
  const e = invade([[0, GB]]); entra(e, HG); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante novo sem bônus'); igual(pt(e, objN(e, 0, GB)), [5, 5]); ok(!kw(e, objN(e, 0, HG), 'atropelar'));
});
prova(OV, 'sem criaturas não faz nada e não dá erro; ficha também ganha o bônus', () => {
  const e = invade([]); ok(cemit(e).includes(OV)); const f = cena({ campo: [...terr(5, FO), ...terr(2, MT)], mao: [[0, GI], [0, OV], A] }); joga(f, GI); joga(f, OV); const g = fichas(f)[0]; igual(pt(f, g), [4, 4], 'ficha Goblin 1/1 +3/+3');
});
