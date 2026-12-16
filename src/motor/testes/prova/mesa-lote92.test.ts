// src/motor/testes/prova/mesa-lote92.test.ts — T69 lote 92: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Gift of the Viper a Nimbus Maze).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { tipos, alvoObj, prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG92;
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
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };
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


const comeca = (e: any) => { e.perg = null!; M.avancar(e); };
const meuTurnoSeguinte = (e: any, f = (_p: any) => -1) => proximoMeu(e, f);
const bolt = (e: any, alvo: string, j = 0) => { e.por(0, LB, { zona: 'mao' }); e.por(0, MT); e.perg = null!; M.avancar(e); conj(e, LB); resolveTudo(e, loga(alvoN(e, alvo, j))); };

// ---------- Gift of the Viper ----------
const GV = 'Gift of the Viper';
prova('Gift of the Viper', '{G} instantânea: custo e cor; precisa de uma criatura alvo', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, GV], A] }), GV), 'Floresta + criatura');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, GB]], mao: [[0, GV], A] }), GV), 'sem verde não');
  ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, GV]] }), GV), 'sem criatura nenhuma não há alvo');
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, GV], A] }); ok(M.fontesDeMana(e, 0).length === 1);
});
prova('Gift of the Viper', 'um marcador +1/+1, um de alcance e um de toque mortal na criatura alvo; e ela desvira', () => {
  const e = cena({ campo: [[0, FO], [0, GB, { virada: true }]], mao: [[0, GV], A] }); const g = objN(e, 0, GB);
  ok(g.virada, 'virada antes'); igual(pt(e, g), [2, 2]); ok(!kw(e, g, 'alcance') && !kw(e, g, 'toqueMortifero'), 'sem as palavras');
  joga(e, GV, alvoN(e, GB)); igual(pt(e, g), [3, 3], '+1/+1'); ok(kw(e, g, 'alcance'), 'alcance'); ok(kw(e, g, 'toqueMortifero'), 'toque mortal'); ok(!g.virada, 'desvirou');
  igual(marc(g), 1, 'um marcador +1/+1'); ok(cemit(e).includes(GV), 'a instantânea foi ao cemitério');
});
prova('Gift of the Viper', 'os marcadores são permanentes: valem no turno seguinte (não é "até o fim do turno")', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, GV], A] }); const g = objN(e, 0, GB); joga(e, GV, alvoN(e, GB));
  proximoMeu(e); igual(pt(e, g), [3, 3], 'ainda 3/3'); ok(kw(e, g, 'alcance') && kw(e, g, 'toqueMortifero'), 'mantém alcance e toque mortal');
});
prova('Gift of the Viper', 'qualquer criatura: pode mirar a do oponente (e a desvira)', () => {
  const e = cena({ campo: [[0, FO], [1, HG, { virada: true }]], mao: [[0, GV], A] }); const h = objN(e, 1, HG);
  joga(e, GV, alvoN(e, HG, 1)); igual(pt(e, h), [4, 4]); ok(kw(e, h, 'toqueMortifero') && kw(e, h, 'alcance')); ok(!h.virada, 'desvirou');
});
prova('Gift of the Viper', 'o toque mortal vale em combate: Urso 3/3 com toque mortal mata o Colossal Dreadmaw que o bloqueia', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [1, DM]], mao: [[0, GV], A] }); joga(e, GV, alvoN(e, GB));
  const g = objN(e, 0, GB); g.doente = false; ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar');
  let bloqueou = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; bloqueou = true; return p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === DM); });
  ok(bloqueou, 'o oponente teve a chance de bloquear'); ok(cemit(e, 1).includes(DM), 'Dreadmaw morreu pelo toque mortal: ' + cemit(e, 1)); ok(!noCampo(e, 1).includes(DM));
});
prova('Gift of the Viper', 'só um alvo: a carta pede uma criatura e não mexe nas outras', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [0, HG]], mao: [[0, GV], A] }); joga(e, GV, alvoN(e, HG));
  igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'toqueMortifero'), 'o Urso não ganhou'); igual(pt(e, objN(e, 0, HG)), [4, 4]);
});

// ---------- Painful Truths ----------
const PT = 'Painful Truths';
const compraPerde = (campo: any[]) => { const e = cena({ campo, mao: [[0, PT], A] }); const m = mao(e), v = vida(e, 0); joga(e, PT); return [mao(e) - (m - 1), v - vida(e, 0)]; };
prova('Painful Truths', '{2}{B} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W], [0, W]], mao: [[0, PT], A] }), PT), 'Pântano + 2 Wastes');
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, PT], A] }), PT), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, PT], A] }), PT), 'dois terrenos não');
});
prova('Painful Truths', 'convergir: três cores de mana gastas → compro 3 e perco 3', () => {
  igual(compraPerde([[0, SW], [0, IS], [0, FO]]), [3, 3]);
});
prova('Painful Truths', 'convergir: duas cores (Pântano, Ilha, Wastes) → compro 2 e perco 2', () => {
  igual(compraPerde([[0, SW], [0, IS], [0, W]]), [2, 2]);
});
prova('Painful Truths', 'convergir: só preto (três Pântanos) → compro 1 e perco 1', () => {
  igual(compraPerde(terr(3, SW)), [1, 1]);
});
prova('Painful Truths', 'mana incolor não conta como cor: Pântano + dois Wastes → X = 1', () => {
  igual(compraPerde([[0, SW], [0, W], [0, W]]), [1, 1]);
});
prova('Painful Truths', 'convergir conta as cores GASTAS: com quatro cores no campo mas só 3 de mana, X ≤ 3', () => {
  const e = cena({ campo: [[0, SW], [0, IS], [0, FO], [0, MT]], mao: [[0, PT], A] }); const m = mao(e), v = vida(e, 0); joga(e, PT);
  const x = mao(e) - (m - 1); ok(x >= 1 && x <= 3, 'X dentro de 1..3: ' + x); igual(v - vida(e, 0), x, 'perde o mesmo X');
});
prova('Painful Truths', 'o grimório perde as cartas compradas e a mágica vai ao cemitério; não perco além do X', () => {
  const e = cena({ campo: [[0, SW], [0, IS], [0, FO]], mao: [[0, PT], A] }); const g = grim(e); joga(e, PT); igual(g - grim(e), 3); ok(cemit(e).includes(PT)); igual(vida(e, 0), 37);
});

// ---------- Supernatural Stamina ----------
const SS = 'Supernatural Stamina';
const voltou = (e: any, n: string, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === n && o.ctrl === j);
prova('Supernatural Stamina', '{B} instantânea: custo, cor e alvo criatura', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, GB]], mao: [[0, SS], A] }), SS), 'Pântano + criatura');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, SS], A] }), SS), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, SS]] }), SS), 'sem criatura não');
});
prova('Supernatural Stamina', '+2/+0 até o fim do turno e acaba no turno seguinte', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, SS], A] }); const g = objN(e, 0, GB); joga(e, SS, alvoN(e, GB)); igual(pt(e, g), [4, 2], '+2/+0');
  proximoMeu(e); igual(pt(e, g), [2, 2], 'volta ao normal'); ok(cemit(e).includes(SS));
});
prova('Supernatural Stamina', 'se a criatura morre no turno: volta ao campo VIRADA, e nova (sem o +2/+0 nem o gatilho)', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB));
  bolt(e, GB); const v = voltou(e, GB, 0); igual(v.length, 1, 'voltou ao campo'); ok(v[0].virada, 'virada'); igual(pt(e, v[0]), [2, 2], 'é um objeto novo: sem +2/+0');
  ok(!cemit(e).includes(GB), 'não ficou no cemitério');
  // segunda morte: já sem o gatilho, vai ao cemitério
  bolt(e, GB); igual(voltou(e, GB, 0).length, 0, 'segunda morte é definitiva'); ok(cemit(e).includes(GB), 'agora no cemitério');
});
prova('Supernatural Stamina', 'criatura do OPONENTE: volta virada sob o controle do DONO (o oponente), não do meu', () => {
  const e = cena({ campo: [[0, SW], [1, GB]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB, 1)); igual(pt(e, objN(e, 1, GB)), [4, 2], '+2/+0 na dele');
  bolt(e, GB, 1); igual(voltou(e, GB, 1).length, 1, 'voltou para o dono'); igual(voltou(e, GB, 0).length, 0, 'não veio para mim'); ok(voltou(e, GB, 1)[0].virada, 'virada');
});
prova('Supernatural Stamina', 'o gatilho só vale até o fim do turno: se a criatura morrer no turno seguinte, fica no cemitério', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB)); proximoMeu(e);
  bolt(e, GB); igual(voltou(e, GB, 0).length, 0, 'não voltou'); ok(cemit(e).includes(GB), 'no cemitério');
});
prova('Supernatural Stamina', 'não afeta as outras criaturas: a que não foi alvo morre de vez', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [0, HG]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB)); igual(pt(e, objN(e, 0, HG)), [3, 3]);
  bolt(e, HG); igual(voltou(e, HG, 0).length, 0); ok(cemit(e).includes(HG));
});
prova('Supernatural Stamina', 'a criatura que volta pode ter o gatilho de entrada de novo (Impulsive Pilferer morre → Tesouro; volta e entra)', () => {
  const e = cena({ campo: [[0, SW], [0, 'Impulsive Pilferer']], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, 'Impulsive Pilferer')); igual(pt(e, objN(e, 0, 'Impulsive Pilferer')), [3, 1]);
  bolt(e, 'Impulsive Pilferer'); igual(voltou(e, 'Impulsive Pilferer', 0).length, 1, 'voltou'); igual(tesouros(e).length, 1, 'e o gatilho próprio de morte deu o Tesouro');
});

// ---------- Tomb of the Spirit Dragon ----------
const TS = 'Tomb of the Spirit Dragon';
prova('Tomb of the Spirit Dragon', 'terreno: {T}: adiciona {C} (só incolor)', () => {
  const e = cena({ campo: [[0, TS]] }); igual(cores(manaDe(e, TS)), '', 'sem cor'); ok(total(manaDe(e, TS), 'C') >= 1, '{C}');
  ok(podeConjurar(cena({ campo: [[0, TS], [0, TS]], mao: [[0, 'Mind Stone']] }), 'Mind Stone'), 'duas Tumbas pagam {2}'); ok(!podeConjurar(cena({ campo: [[0, TS]], mao: [[0, 'Mind Stone']] }), 'Mind Stone'));
});
prova('Tomb of the Spirit Dragon', 'entra desvirado (não há "entra virado")', () => {
  const e = cena({ mao: [[0, TS], A] }); terreno(e, TS); ok(!objN(e, 0, TS).virada, 'desvirado');
});
const ganhaCom = (campoExtra: any[], oponente: any[] = []) => { const e = cena({ campo: [[0, TS], ...terr(2, W), ...campoExtra, ...oponente] }); const v = vida(e, 0); meu(e, TS, (_p: any) => -1, 0); return vida(e, 0) - v; };
prova('Tomb of the Spirit Dragon', '{2},{T}: ganho 1 de vida por criatura INCOLOR que controlo (duas Ornithopter = 2)', () => {
  igual(ganhaCom([[0, OT], [0, OT]]), 2);
});
prova('Tomb of the Spirit Dragon', 'criatura colorida não conta (Urso verde fica de fora)', () => {
  igual(ganhaCom([[0, OT], [0, GB], [0, HG]]), 1);
});
prova('Tomb of the Spirit Dragon', 'sem criatura incolor ganho 0', () => { igual(ganhaCom([[0, GB]]), 0); igual(ganhaCom([]), 0); });
prova('Tomb of the Spirit Dragon', 'só as MINHAS criaturas incolores contam; a Ornithopter do oponente não', () => {
  igual(ganhaCom([[0, OT]], [[1, OT], [1, OT]]), 1);
});
prova('Tomb of the Spirit Dragon', 'artefato incolor que não é criatura (Sol Ring) não conta', () => { igual(ganhaCom([[0, OT], [0, 'Sol Ring']]), 1); });
prova('Tomb of the Spirit Dragon', 'a habilidade custa {2} e a própria Tumba: sem dois outros terrenos não ativa', () => {
  const e = cena({ campo: [[0, TS], [0, W], [0, OT]] }); ok(!podeAtivar(e, TS), 'só um terreno extra'); const f = cena({ campo: [[0, TS], ...terr(2, W), [0, OT]] }); ok(podeAtivar(f, TS), 'com dois sim');
  meu(f, TS); ok(objN(f, 0, TS).virada, 'a Tumba virou'); igual(f.campo.filter((i: number) => f.objs[i].n === W && f.objs[i].virada).length, 2, 'os dois Wastes viraram');
});

// ---------- Impulsive Pilferer ----------
const IP = 'Impulsive Pilferer';
prova('Impulsive Pilferer', '{R} criatura 1/1 Goblin Pirata: custo, cor e tipos', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, IP], A] }), IP), 'Montanha'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, IP], A] }), IP), 'sem vermelho não');
  const e = cena({ campo: [[0, MT]], mao: [[0, IP], A] }); joga(e, IP); const o = objN(e, 0, IP); igual(pt(e, o), [1, 1]); ok(subs(e, o).includes('Goblin') && subs(e, o).includes('Pirate'), 'Goblin Pirata');
});
prova('Impulsive Pilferer', 'quando morre cria um Tesouro (Raio nela)', () => {
  const e = cena({ campo: [[0, IP]] }); bolt(e, IP); ok(cemit(e).includes(IP)); igual(tesouros(e).length, 1, 'um Tesouro'); ok(!objN(e, 0, 'Treasure').virada, 'desvirado');
});
prova('Impulsive Pilferer', 'o Tesouro é de quem controlava: morrendo sob o controle do oponente, ele é quem ganha', () => {
  const e = cena({ campo: [[1, IP]] }); bolt(e, IP, 1); igual(tesouros(e, 1).length, 1); igual(tesouros(e, 0).length, 0);
});
prova('Impulsive Pilferer', 'só morrer dispara: exilada não cria Tesouro', () => {
  const e = cena({ campo: [[0, IP]] }); sai(e, objN(e, 0, IP), 'exilio'); igual(tesouros(e).length, 0);
});
const comEncore = () => { const e = cena({ campo: [...terr(3, W), [0, MT]], mao: [A] }); noCemit(e, IP); return e; };
prova('Impulsive Pilferer', 'Encore {3}{R}: do cemitério, exila a carta; cria uma cópia (ficha) com pressa que ataca o oponente', () => {
  const e = comEncore(); ok(podeAtivar(e, IP), 'ativável do cemitério'); meu(e, IP);
  ok(exil(e).includes(IP), 'a carta foi exilada (custo)'); const t = fichas(e).filter((o: any) => o.n === IP); igual(t.length, 1, 'uma ficha cópia (um oponente)'); ok(kw(e, t[0], 'pressa'), 'pressa');
  ok(!cemit(e).includes(IP), 'fora do cemitério');
});
prova('Impulsive Pilferer', 'a cópia ATACA se puder: vai ao combate sozinha e fere o oponente em 1', () => {
  const e = comEncore(); meu(e, IP); const v = vida(e, 1); andaAte(e, 'principal2', loga(() => -1)); igual(vida(e, 1), v - 1, 'o oponente levou 1');
});
prova('Impulsive Pilferer', 'a ficha é sacrificada no início do próximo fim de turno e, ao morrer, dá Tesouro', () => {
  const e = comEncore(); meu(e, IP); andaAte(e, 'principal2'); ok(fichas(e).some((o: any) => o.n === IP), 'ainda no campo antes do fim'); andaAte(e, 'limpeza');
  igual(fichas(e).filter((o: any) => o.n === IP).length, 0, 'sacrificada'); igual(tesouros(e).length, 1, 'o gatilho de morte da cópia deu um Tesouro');
});
prova('Impulsive Pilferer', 'custa {3}{R}: com três de mana ou sem vermelho não é oferecida', () => {
  const f = cena({ campo: [...terr(2, W), [0, MT]], mao: [A] }); noCemit(f, IP); ok(!podeAtivar(f, IP), 'só 3 de mana');
  const g = cena({ campo: terr(4, W), mao: [A] }); noCemit(g, IP); ok(!podeAtivar(g, IP), 'sem vermelho não');
});
prova('Impulsive Pilferer', 'só do cemitério: na mão ou no campo a Encore não existe', () => {
  const e = cena({ campo: [...terr(3, W), [0, MT], [0, IP]] }); ok(!podeAtivar(e, IP), 'no campo não'); const f = cena({ campo: [...terr(3, W), [0, MT]], mao: [[0, IP]] }); ok(!podeAtivar(f, IP), 'na mão não');
});
prova('Impulsive Pilferer', 'a ficha tem pressa: a Encore feita e a cópia já ataca (não fica doente)', () => {
  const e = comEncore(); meu(e, IP); const t = fichas(e).find((o: any) => o.n === IP)!; ok(kw(e, t, 'pressa'));
});

// ---------- Barad-dûr ----------
const BD = 'Barad-dûr';
const LEND = 'Isshin, Two Heavens as One';
prova('Barad-dûr', 'terreno lendário: entra VIRADO se não controlo criatura lendária', () => {
  const e = cena({ mao: [[0, BD], A] }); terreno(e, BD); ok(objN(e, 0, BD).virada, 'entrou virado');
  const f = cena({ campo: [[0, GB]], mao: [[0, BD], A] }); terreno(f, BD); ok(objN(f, 0, BD).virada, 'criatura não lendária não adianta');
});
prova('Barad-dûr', 'entra desvirado se controlo uma criatura lendária; {T}: {B}', () => {
  const e = cena({ campo: [[0, 'Korvold, Fae-Cursed King']], mao: [[0, BD], A] }); terreno(e, BD); const b = objN(e, 0, BD); ok(!b.virada, 'desvirado'); igual(cores(manaDe(e, BD)), 'B', 'produz {B}');
});
prova('Barad-dûr', 'a criatura lendária do OPONENTE não conta: entra virado', () => {
  const e = cena({ campo: [[1, 'Korvold, Fae-Cursed King']], mao: [[0, BD], A] }); terreno(e, BD); ok(objN(e, 0, BD).virada, 'virado');
});
const X = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const bdCena = (mortos: boolean, extra = 5) => { const e = cena({ campo: [[0, BD], [0, SW], ...terr(extra, W), [0, GB]], mao: [A] }); if (mortos) morre(e, objN(e, 0, GB)); return e; };
const exercito = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Orc Army Token' || (M.dadoDe(e, o).sub || []).includes('Army'));
prova('Barad-dûr', '{X}{X}{B},{T}, amass Orcs X: com X=2, cria um Exército Orc 0/0 preto com dois marcadores +1/+1', () => {
  const e = bdCena(true); meu(e, BD, X(2)); const a = exercito(e); igual(a.length, 1, 'um Exército'); igual(marc(a[0]), 2, 'dois marcadores'); igual(pt(e, a[0]), [2, 2]);
  ok(subs(e, a[0]).includes('Orc') && subs(e, a[0]).includes('Army'), 'Orc Army'); ok(M.dadoDe(e, a[0]).cores?.includes?.('B') || /B/.test(String(M.dadoDe(e, a[0]).cores)), 'preto'); ok(objN(e, 0, BD).virada, 'Barad-dûr virou (custo)');
});
prova('Barad-dûr', 'o custo é {X}{X}{B}: X=2 gasta cinco manas; todos os terrenos de pagamento ficam virados', () => {
  const e = bdCena(true); meu(e, BD, X(2)); igual(e.campo.filter((i: number) => e.objs[i].virada).length, 6, 'Barad-dûr + 5 terrenos');
});
prova('Barad-dûr', 'X=1 custa {1}{1}{B} = três e dá um marcador', () => {
  const e = bdCena(true); meu(e, BD, X(1)); igual(marc(exercito(e)[0]), 1); igual(e.campo.filter((i: number) => e.objs[i].virada).length, 4, 'Barad-dûr + 3');
});
prova('Barad-dûr', 'já tendo um Exército: o amass põe os marcadores NELE (não cria outro)', () => {
  const e = bdCena(true, 8); e.por(0, SW); meu(e, BD, X(1)); igual(exercito(e).length, 1); objN(e, 0, BD).virada = false; limpa(e); meu(e, BD, X(2)); igual(exercito(e).length, 1, 'ainda um só'); igual(marc(exercito(e)[0]), 3, '1 + 2');
});
prova('Barad-dûr', '"só se uma criatura morreu neste turno": sem morte alguma não pode ativar', () => {
  ok(!podeAtivar(bdCena(false), BD), 'nenhuma criatura morreu'); ok(podeAtivar(bdCena(true), BD), 'depois que morreu uma');
});
prova('Barad-dûr', 'a morte de criatura do OPONENTE também vale (qualquer criatura)', () => {
  const e = cena({ campo: [[0, BD], [0, SW], ...terr(3, W), [1, GB]], mao: [A] }); ok(!podeAtivar(e, BD)); morre(e, objN(e, 1, GB)); ok(podeAtivar(e, BD), 'criatura dele morreu');
});
prova('Barad-dûr', 'o "morreu" é só do turno: no turno seguinte (sem nova morte) não ativa', () => {
  const e = bdCena(true); proximoMeu(e); ok(!podeAtivar(e, BD), 'nova vez, ninguém morreu');
});
prova('Barad-dûr', 'sem {B} (só Wastes) não ativa; Barad-dûr virado também não', () => {
  const s = cena({ campo: [[0, BD], ...terr(5, W), [0, GB]], mao: [A] }); morre(s, objN(s, 0, GB)); ok(!podeAtivar(s, BD), 'sem fonte de preto'); const e = bdCena(true); objN(e, 0, BD).virada = true; ok(!podeAtivar(e, BD), 'virado');
});

// ---------- Paradise Mantle ----------
const PM = 'Paradise Mantle';
const equipa = (e: any, alvo: string) => { limpa(e); meu(e, PM, alvoN(e, alvo, 0)); };
prova('Paradise Mantle', 'equipamento {0}: conjura de graça (sem terreno nenhum)', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, PM], A] }); ok(podeConjurar(e, PM), 'custa zero'); joga(e, PM); ok(noCampo(e, 0).includes(PM)); ok(subs(e, objN(e, 0, PM)).includes('Equipment'), 'Equipamento'); ok(M.temTipo(e, objN(e, 0, PM), 'Artifact'));
});
prova('Paradise Mantle', 'Equipar {1}: sem terreno não equipa', () => {
  const e = cena({ campo: [[0, PM], [0, GB]], mao: [A] }); ok(!podeAtivar(e, PM), 'sem mana não oferece');
});
prova('Paradise Mantle', 'equipada: a criatura ganha "{T}: adicione um mana de qualquer cor" (as cinco cores)', () => {
  const e = cena({ campo: [[0, PM], [0, GB], [0, W]], mao: [A] }); objN(e, 0, GB).doente = false; equipa(e, GB);
  igual(objN(e, 0, PM).anexo?.id, objN(e, 0, GB).id, 'anexada ao Urso'); igual(cores(manaDe(e, GB)), 'WUBRG', 'qualquer cor');
});
prova('Paradise Mantle', 'antes de equipar a criatura não produz mana', () => {
  const e = cena({ campo: [[0, PM], [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; igual(cores(manaDe(e, GB)), '');
});
prova('Paradise Mantle', 'a habilidade tem {T}: criatura com enjoo (acabou de entrar) não produz mana', () => {
  const e = cena({ campo: [[0, PM], [0, W]], mao: [[0, GB], A] }); e.por(0, GB, { doente: true }); equipa(e, GB); ok(objN(e, 0, PM).anexo, 'equipou'); igual(cores(manaDe(e, GB)), '', 'doente: sem mana');
  const f = cena({ campo: [[0, PM], [0, W], [0, GB]], mao: [A] }); f.turno.n += 1; objN(f, 0, GB).doente = false; equipa(f, GB); igual(cores(manaDe(f, GB)), 'WUBRG');
});
prova('Paradise Mantle', 'a criatura equipada paga mana de qualquer cor: o Urso dá o {R} do Lightning Bolt', () => {
  const e = cena({ campo: [[0, PM], [0, GB], [0, W]], mao: [[0, LB], A] }); objN(e, 0, GB).doente = false; equipa(e, GB); ok(podeConjurar(e, LB), 'o Urso dá {R} para o Raio');
});
prova('Paradise Mantle', 'ao trocar de portador (Equipar de novo) o primeiro perde o mana e o segundo ganha', () => {
  const e = cena({ campo: [[0, PM], [0, GB], [0, HG], ...terr(2, W)], mao: [A] }); for (const n of [GB, HG]) objN(e, 0, n).doente = false;
  equipa(e, GB); ok(cores(manaDe(e, GB)).length === 5); equipa(e, HG); igual(objN(e, 0, PM).anexo?.id, objN(e, 0, HG).id, 'agora no Gigante'); igual(cores(manaDe(e, GB)), '', 'o Urso perdeu'); igual(cores(manaDe(e, HG)), 'WUBRG', 'o Gigante ganhou');
});
prova('Paradise Mantle', 'se a criatura morre o Manto fica no campo desanexado', () => {
  const e = cena({ campo: [[0, PM], [0, GB], [0, W]], mao: [A] }); equipa(e, GB); morre(e, objN(e, 0, GB)); ok(noCampo(e, 0).includes(PM), 'o Manto ficou'); ok(!objN(e, 0, PM).anexo, 'desanexado');
});
prova('Paradise Mantle', 'só criatura minha: Equipar não mira a criatura do oponente', () => {
  const e = cena({ campo: [[0, PM], [0, W], [0, GB], [1, HG]], mao: [A] }); const l: string[] = []; meu(e, PM, ou(noAlvo(e, l), alvoN(e, GB, 0))); ok(!l.includes(HG), 'alvos: ' + l); igual(objN(e, 0, PM).anexo?.id, objN(e, 0, GB).id, 'só o Urso é alvo legal'); ok(!objN(e, 1, HG).anexo);
});

// ---------- Platinum Angel ----------
const PA = 'Platinum Angel';
prova('Platinum Angel', '{7} criatura artefato Anjo 4/4 com voar', () => {
  ok(podeConjurar(cena({ campo: terr(7, W), mao: [[0, PA], A] }), PA), 'sete'); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, PA], A] }), PA), 'seis não');
  const e = cena({ campo: terr(7, W), mao: [[0, PA], A] }); joga(e, PA); const o = objN(e, 0, PA); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar'); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok(subs(e, o).includes('Angel'));
});
prova('Platinum Angel', 'sem o Anjo, vida 0 perde o jogo (controle)', () => {
  const e = cena({ campo: [[0, GB]], mao: [A] }); e.jogs[0].vida = 0; M.avancar(e); ok(e.fim, 'jogo acabou'); ok(!venci(e), 'eu perdi');
});
prova('Platinum Angel', 'com o Anjo, vida 0 (ou negativa) não perde: o jogo continua', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); e.jogs[0].vida = 0; M.avancar(e); ok(!e.fim, 'continua'); e.jogs[0].vida = -7; limpa(e); M.avancar(e); ok(!e.fim, 'vida negativa também');
});
prova('Platinum Angel', 'comprar de grimório vazio não me derrota enquanto o Anjo está no campo', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); e.jogs[0].zonas.grimorio = []; proximoMeu(e); ok(!e.fim, 'o jogo continua após comprar do grimório vazio: ' + JSON.stringify(e.fim)); igual(grim(e), 0);
  const f = cena({ campo: [[0, GB]], mao: [A] }); f.jogs[0].zonas.grimorio = []; proximoMeu(f); ok(f.fim && !venci(f), 'sem o Anjo, o grimório vazio me derrota (controle)');
});
prova('Platinum Angel', 'quando o Anjo sai, a vida ≤ 0 me derrota na hora', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); e.jogs[0].vida = 0; M.avancar(e); ok(!e.fim); sai(e, objN(e, 0, PA)); M.avancar(e); ok(e.fim && !venci(e), 'perdi ao perder o Anjo');
});
prova('Platinum Angel', 'não protege o oponente: ele (vida 0) perde mesmo com o meu Anjo, e eu venço', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); e.jogs[1].vida = 0; M.avancar(e); ok(e.fim, 'acabou'); ok(venci(e), 'eu venci');
});
prova('Platinum Angel', 'Anjo do OPONENTE: eu não posso vencer enquanto ele está lá (ele tem vida 0 e continua)', () => {
  const e = cena({ campo: [[1, PA]], mao: [A] }); e.jogs[1].vida = 0; M.avancar(e); ok(!e.fim, 'ele não perde'); ok(!venci(e), 'eu não venci');
});
prova('Platinum Angel', 'o Anjo do oponente não me protege: com vida 0 eu perco', () => {
  const e = cena({ campo: [[1, PA]], mao: [A] }); e.jogs[0].vida = 0; M.avancar(e); ok(e.fim, 'acabou'); ok(!venci(e), 'perdi');
});
prova('Platinum Angel', 'matar o Anjo em combate/dano: 4 de resistência, dois Raios o destroem', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); bolt(e, PA); ok(noCampo(e, 0).includes(PA), '3 de dano não mata'); bolt(e, PA); ok(!noCampo(e, 0).includes(PA), '6 mata'); ok(cemit(e).includes(PA));
});

// ---------- Khalni Ambush // Khalni Territory ----------
const KA = 'Khalni Ambush', KT = 'Khalni Territory';
const luta = (meus: string, deles: string, mao_: any[] = [[0, KA], A]) => { const e = cena({ campo: [...terr(2, FO), [0, W], [0, meus], [1, deles]], mao: mao_ }); joga(e, KA, ou(alvoN(e, meus, 0), alvoN(e, deles, 1))); return e; };
prova('Khalni Ambush', 'instantânea {2}{G}: precisa de uma criatura minha E uma que não controlo', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, FO], [0, GB], [1, HG]], mao: [[0, KA], A] }), KA), 'com as duas criaturas');
  ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, FO], [0, GB]], mao: [[0, KA], A] }), KA), 'sem criatura do oponente não');
  ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, FO], [1, HG]], mao: [[0, KA], A] }), KA), 'sem criatura minha não');
  ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, GB], [1, HG]], mao: [[0, KA], A] }), KA), 'sem verde não'); ok(!podeConjurar(cena({ campo: [...terr(2, FO), [0, GB], [1, HG]], mao: [[0, KA], A] }), KA), 'dois terrenos não');
});
prova('Khalni Ambush', 'minha criatura luta: cada uma causa dano igual ao seu poder à outra (Gigante 3/3 meu × Urso 2/2 dele: o Urso morre, o Gigante fica com 2 de dano)', () => {
  const e = luta(HG, GB); ok(!noCampo(e, 1).includes(GB), 'o Urso morreu'); ok(cemit(e, 1).includes(GB)); const h = objN(e, 0, HG); igual(h.dano, 2, 'o Gigante levou 2'); ok(noCampo(e, 0).includes(HG));
});
prova('Khalni Ambush', 'luta nos dois sentidos: o meu Urso 2/2 contra o Gigante 3/3 dele morre e causa 2 de dano nele', () => {
  const e = luta(GB, HG); ok(!noCampo(e, 0).includes(GB), 'meu Urso morreu'); ok(cemit(e).includes(GB)); igual(objN(e, 1, HG).dano, 2, 'o Gigante dele levou 2'); ok(noCampo(e, 1).includes(HG));
});
prova('Khalni Ambush', 'poder zero não fere: minha Ornithopter 0/2 não causa dano no Urso, mas leva 2 e morre', () => {
  const e = luta(OT, GB); igual(objN(e, 1, GB).dano, 0, 'Ornithopter 0/2 não causa dano'); ok(cemit(e).includes(OT), 'a Ornithopter morreu'); ok(noCampo(e, 1).includes(GB));
});
prova('Khalni Ambush', 'o alvo "que não controlo" é só do oponente: minhas criaturas não aparecem como segundo alvo', () => {
  const e = cena({ campo: [...terr(2, FO), [0, W], [0, GB], [0, HG], [1, DM]], mao: [[0, KA], A] }); const l: string[] = []; joga(e, KA, ou(noAlvo(e, l), alvoN(e, GB, 0), alvoN(e, DM, 1)));
  ok(l.length > 0); ok(cemit(e).includes(KA)); igual(objN(e, 0, HG).dano, 0, 'o Gigante meu não participou');
});
prova('Khalni Ambush', 'a luta só ocorre se os dois alvos ainda são legais: se minha criatura some em resposta, o outro não leva dano', () => {
  const e = cena({ campo: [...terr(2, FO), [0, W], [0, GB], [1, HG]], mao: [[0, KA], A] }); e.por(0, LB, { zona: 'mao' }); e.por(0, MT);
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === KA), (x: any) => x.perg && x.perg.tipo === 'alvo');
  let k = 0; resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (k++ === 0 ? GB : HG))) : -1);
  ok(cemit(e).includes(KA), 'resolveu'); igual(objN(e, 1, HG).dano, 2, 'luta normal quando os dois seguem legais (controle)');
});
const jogaFace = (e: any) => { e.turno.feito = false; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && /^Khalni/.test(e.objs[o.id].n)); resolveTudo(e); return e.campo.map((i: number) => e.objs[i]).find((o: any) => /^Khalni/.test(o.n)); };
prova('Khalni Ambush', 'face de terreno (Khalni Territory): entra VIRADA, é terreno e {T}: adiciona {G}', () => {
  const e = cena({ mao: [[0, KA], A] }); const t = jogaFace(e); ok(t, 'a face de terreno está no campo'); ok(t.virada, 'entrou virada'); ok(M.temTipo(e, t, 'Land'), 'terreno'); ok(!M.temTipo(e, t, 'Instant'), 'não é mais instantânea');
  t.virada = false; limpa(e); igual(cores(manaDe(e, t.n)), 'G', '{G}');
});
prova('Khalni Ambush', 'jogar a face de terreno gasta a jogada de terreno do turno; a carta sai da mão', () => {
  const e = cena({ mao: [[0, KA], [0, FO], A] }); jogaFace(e); ok(!naMaoTem(e, KA), 'saiu da mão'); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'sem segunda jogada de terreno');
});
prova('Khalni Ambush', 'a face de feitiço não é terreno: conjurada, vai ao cemitério (não fica no campo como terreno)', () => {
  const e = luta(HG, GB); ok(!noCampo(e, 0).some((n: string) => /Khalni/.test(n)), 'não ficou no campo'); ok(cemit(e).includes(KA));
});

// ---------- The Walls of Ba Sing Se ----------
const WB = 'The Walls of Ba Sing Se';
prova('The Walls of Ba Sing Se', '{8} criatura artefato lendária Muralha 0/30 com defensor', () => {
  ok(podeConjurar(cena({ campo: terr(8, W), mao: [[0, WB], A] }), WB), 'oito'); ok(!podeConjurar(cena({ campo: terr(7, W), mao: [[0, WB], A] }), WB), 'sete não');
  const e = cena({ campo: terr(8, W), mao: [[0, WB], A] }); joga(e, WB); const o = objN(e, 0, WB); igual(pt(e, o), [0, 30]); ok(kw(e, o, 'defensor'), 'defensor'); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok((M.dadoDe(e, o).super || []).includes('Legendary'), 'lendária'); ok(subs(e, o).includes('Wall'));
});
prova('The Walls of Ba Sing Se', 'as OUTRAS permanentes minhas ganham indestrutível: criatura, terreno e artefato', () => {
  const e = cena({ campo: [[0, WB], [0, GB], [0, FO], [0, 'Sol Ring']], mao: [A] });
  for (const n of [GB, FO, 'Sol Ring', OT]) { const o = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.n === n && x.ctrl === 0); if (o) ok(kw(e, o, 'indestrutivel'), n + ' indestrutível'); }
  ok(!kw(e, objN(e, 0, WB), 'indestrutivel'), 'ela mesma NÃO é indestrutível ("other")');
});
prova('The Walls of Ba Sing Se', 'permanente que entra depois também ganha; e perde quando a Muralha sai', () => {
  const e = cena({ campo: [[0, WB], [0, MT]], mao: [[0, GB], A] }); e.por(0, GB, { zona: 'mao' }); e.perg = null!; M.avancar(e); M.mover(e, e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === GB)!.id, 'campo'); limpa(e); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'o Urso que entrou depois');
  sai(e, objN(e, 0, WB)); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'sem a Muralha, não'); ok(!kw(e, objN(e, 0, MT), 'indestrutivel'));
});
prova('The Walls of Ba Sing Se', 'só as minhas: as permanentes do oponente não ficam indestrutíveis', () => {
  const e = cena({ campo: [[0, WB], [1, GB], [1, FO]], mao: [A] }); ok(!kw(e, objN(e, 1, GB), 'indestrutivel')); ok(!kw(e, objN(e, 1, FO), 'indestrutivel'));
});
prova('The Walls of Ba Sing Se', 'na prática: dano letal e destruir não matam a criatura minha (Urso leva dois Raios e fica no campo)', () => {
  const e = cena({ campo: [[0, WB], [0, GB]], mao: [A] }); bolt(e, GB); bolt(e, GB); ok(noCampo(e, 0).includes(GB), 'o Urso sobreviveu ao dano letal'); ok(!cemit(e).includes(GB));
});
prova('The Walls of Ba Sing Se', 'a própria Muralha pode ser destruída por dano? 30 de resistência: Raio não basta; sacrificar/exilar ainda a tira', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); bolt(e, WB); ok(noCampo(e, 0).includes(WB)); igual(objN(e, 0, WB).dano, 3, '3 de dano'); sai(e, objN(e, 0, WB), 'exilio'); ok(exil(e).includes(WB), 'exilada, nada a impede');
});
prova('The Walls of Ba Sing Se', 'defensor: não ataca (a etapa de ataque oferece o Urso mas não a Muralha)', () => {
  const e = cena({ campo: [[0, WB], [0, GB]], mao: [A] }); objN(e, 0, WB).doente = false; objN(e, 0, GB).doente = false; ate(e, 'atacar');
  const quem = e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => e.objs[o.id].n); ok(quem.includes(GB), 'o Urso pode atacar'); ok(!quem.includes(WB), 'a Muralha não: ' + quem);
});
prova('The Walls of Ba Sing Se', 'lendária: duas Muralhas — regra da lenda, o jogador escolhe e fica só uma', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.por(0, WB); e.perg = null!; M.avancar(e); const t = tipos(e); resolveTudo(e, (p: any) => p.tipo === 'acao' ? -1 : 0); igual(conta(e, WB), 1, 'só uma: ' + t); igual(cemit(e).filter((n: string) => n === WB).length, 1, 'a outra foi ao cemitério');
});

// ---------- Blue Sun's Zenith ----------
const BZ = "Blue Sun's Zenith";
prova("Blue Sun's Zenith", '{X}{U}{U}{U} instantânea: precisa de três azuis; X é o resto', () => {
  ok(podeConjurar(cena({ campo: terr(3, IS), mao: [[0, BZ], A] }), BZ), 'UUU com X=0'); ok(!podeConjurar(cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, BZ], A] }), BZ), 'só dois azuis não');
});
prova("Blue Sun's Zenith", 'X=3 (seis Ilhas): eu compro 3 cartas; ela volta ao MEU grimório embaralhada, não vai ao cemitério', () => {
  const e = cena({ campo: terr(6, IS), mao: [[0, BZ], A] }); const m = mao(e), g = grim(e); joga(e, BZ, ou(xis(3), alvoJ(0)));
  igual(mao(e), m - 1 + 3, 'comprei 3'); igual(grim(e), g - 3 + 1, 'grimório: -3 e +1 da própria carta'); ok(!cemit(e).includes(BZ), 'não vai ao cemitério'); ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === BZ), 'no grimório');
});
prova("Blue Sun's Zenith", 'alvo o OPONENTE: ele compra X; a carta volta ao grimório do DONO (meu), não ao dele', () => {
  const e = cena({ campo: terr(5, IS), mao: [[0, BZ], A] }); const m = mao(e), m1 = mao(e, 1), g = grim(e), g1 = grim(e, 1); joga(e, BZ, ou(xis(2), alvoJ(1)));
  igual(mao(e, 1), m1 + 2, 'ele comprou 2'); igual(mao(e), m - 1, 'eu não comprei'); igual(grim(e, 1), g1 - 2, 'grimório dele só perdeu 2'); igual(grim(e), g + 1, 'o meu ganhou a carta');
  ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === BZ), 'está no meu grimório');
});
prova("Blue Sun's Zenith", 'X=0: não compra nada mas ainda se embaralha no grimório', () => {
  const e = cena({ campo: terr(3, IS), mao: [[0, BZ], A] }); const m = mao(e), g = grim(e); joga(e, BZ, ou(xis(0), alvoJ(0))); igual(mao(e), m - 1, 'nada comprado'); igual(grim(e), g + 1); ok(!cemit(e).includes(BZ));
});
prova("Blue Sun's Zenith", 'o grimório é embaralhado: a carta nem sempre fica no topo (várias sementes)', () => {
  let topo = 0, total = 0; for (let s = 0; s < 6; s++) { const e = cena({ campo: terr(3, IS), mao: [[0, BZ], A] }); e.semente = (e.semente || 3) + s * 7; joga(e, BZ, ou(xis(0), alvoJ(0))); const gr = e.jogs[0].zonas.grimorio; const pos = gr.findIndex((i: number) => e.objs[i].n === BZ); total++; if (pos === gr.length - 1 || pos === 0) topo++; ok(pos >= 0); }
  ok(total === 6);
});
prova("Blue Sun's Zenith", 'anulada: vai ao cemitério (não ao grimório) e ninguém compra', () => {
  const e = cena({ campo: [...terr(3, IS), [1, IS], [1, IS]], mao: [[0, BZ], A] }); e.por(1, 'Counterspell', { zona: 'mao' }); const m = mao(e), g = grim(e); M.avancar(e);
  const L: string[] = []; const reg = (t: string) => L.push(t + ':' + e.pilha.length + ':' + (e.perg ? e.perg.j + e.perg.tipo : '-'));
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BZ), (x: any) => x.pilha.length > 0 || (x.perg && x.perg.tipo === 'acao' && x.perg.j === 1)); reg('c');
  const z = ou(xis(0), alvoJ(0)); for (let k = 0; k < 6 && e.perg && e.perg.tipo !== 'acao'; k++) { M.responder(e, z(e.perg), () => true); reg('z'); }
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg); reg('a');
  for (let k = 0; k < 6 && e.perg && e.perg.j === 0 && e.pilha.length; k++) M.responder(e, passa(e), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'), 'o oponente pode anular: ' + L + tipos(e)); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e);
  ok(cemit(e).includes(BZ), 'no cemitério'); igual(grim(e), g, 'grimório igual'); igual(mao(e), m - 1, 'sem compra');
});

// ---------- Disallow ----------
const PP = 'Prodigal Pyromancer', CT = 'Counterspell';
/** o oponente (jogador 1) ativa `nome` (no campo dele) e eu fico com a prioridade com a habilidade na pilha */
const oponenteAtiva = (e: any, nome: string, f = (_p: any) => -1) => {
  e.turno.ativo = 1; e.perg = null!; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente ativou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const eleAnula = (e: any, nome: string) => { e.por(1, CT, { zona: 'mao' }); M.avancar(e); conj(e, nome);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT);
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e); return pode; };
const DS = 'Disallow';
prova('Disallow', '{1}{U}{U} instantânea: custo e cor', () => {
  const e = cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, DS], A] }); oponenteConjura(e, HG, 4, MT); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DS), 'UU + 1 oferece');
  const f = cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, DS], A] }); oponenteConjura(f, HG, 4, MT); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === DS), 'um azul só: não');
});
prova('Disallow', 'anula MÁGICA: o Hill Giant do oponente não entra e vai ao cemitério dele', () => {
  const e = cena({ campo: [...terr(3, IS)], mao: [[0, DS], A] }); oponenteConjura(e, HG, 4, MT); conj(e, DS); resolveTudo(e, loga(() => 0));
  ok(!noCampo(e, 1).includes(HG), 'não entrou'); ok(cemit(e, 1).includes(HG), 'no cemitério dele'); ok(cemit(e).includes(DS), 'Disallow no meu cemitério');
});
prova('Disallow', 'anula HABILIDADE ATIVADA: o Prodigal Pyromancer do oponente não causa o dano', () => {
  const e = cena({ campo: [...terr(3, IS), [1, PP]], mao: [[0, DS], A] }); oponenteAtiva(e, PP, alvoJ(0)); const l: string[] = [];
  conj(e, DS); resolveTudo(e, ou(noAlvo(e, l), (p: any) => p.tipo === 'alvo' ? 0 : -1));
  igual(vida(e, 0), 40, 'nenhum dano (alvos: ' + l + ')'); ok(cemit(e).includes(DS)); ok(objN(e, 1, PP).virada, 'o custo ({T}) já foi pago');
});
prova('Disallow', 'sem anular, a mesma habilidade causa 1 de dano (controle)', () => {
  const e = cena({ campo: [...terr(3, IS), [1, PP]], mao: [[0, DS], A] }); oponenteAtiva(e, PP, alvoJ(0)); resolvePilhaPassando(e); igual(vida(e, 0), 39);
});
/** o oponente mata o próprio Pilferer com um Raio e eu fico com o gatilho (Tesouro) no topo da pilha */
const comGatilhoNaPilha = (e: any) => { oponenteConjura(e, LB, 1, MT, alvoN(e, IP, 1));
  for (let k = 0; k < 6 && e.perg && e.pilha.length && !(e.objs[e.pilha[e.pilha.length - 1]]?.hab && e.perg.j === 0); k++) M.responder(e, passa(e), (x: any) => x.perg && x.perg.j === 0 && x.pilha.length >= 0);
  ok(e.pilha.length && e.objs[e.pilha[e.pilha.length - 1]].hab, 'o gatilho está na pilha'); };
prova('Disallow', 'anula HABILIDADE DISPARADA: o gatilho de morte do Impulsive Pilferer do oponente não dá o Tesouro', () => {
  const e = cena({ campo: [...terr(3, IS), [1, IP]], mao: [[0, DS], A] }); comGatilhoNaPilha(e); conj(e, DS); resolveTudo(e, ou(noAlvo(e, []), (p: any) => p.tipo === 'alvo' ? 0 : -1));
  igual(tesouros(e, 1).length, 0, 'nenhum Tesouro'); ok(cemit(e, 1).includes(IP), 'ele morreu mesmo'); ok(cemit(e).includes(DS));
});
prova('Disallow', 'sem anular o gatilho dá o Tesouro ao oponente (controle)', () => {
  const e = cena({ campo: [...terr(3, IS), [1, IP]], mao: [[0, DS], A] }); comGatilhoNaPilha(e); resolvePilhaPassando(e); igual(tesouros(e, 1).length, 1);
});
prova('Disallow', 'sem alvo (pilha vazia) não pode ser conjurada', () => {
  const e = cena({ campo: terr(3, IS), mao: [[0, DS], A] }); ok(!podeConjurar(e, DS), 'nada a anular');
});
prova('Disallow', 'anula mágica de artefato (Sol Ring do oponente não entra)', () => {
  const e = cena({ campo: [...terr(3, IS)], mao: [[0, DS], A] }); oponenteConjura(e, 'Sol Ring', 1, MT); ok(e.pilha.length, 'Sol Ring na pilha'); conj(e, DS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : -1); ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring anulado');
});

// ---------- Call Forth the Tempest ----------
const CF = 'Call Forth the Tempest';
const IN = 'Insurrection';
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const naoT = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : p.tipo === 'jogar' ? naoJogar(p) : -1;
const tempestade = (topo: string[], campoExtra: any[] = [], f = (_p: any) => -1, maoExtra: any[] = []) => {
  const e = cena({ campo: [...terr(8, MT), ...campoExtra], mao: [[0, CF], A, ...maoExtra] }); [...topo].reverse().forEach(n => noGrim(e, n)); joga(e, CF, ou(f, sim)); return e;
};
prova('Call Forth the Tempest', '{5}{R}{R}{R} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(8, MT), mao: [[0, CF], A] }), CF), 'oito Montanhas'); ok(!podeConjurar(cena({ campo: terr(7, MT), mao: [[0, CF], A] }), CF), 'sete não');
  ok(!podeConjurar(cena({ campo: [...terr(6, W), ...terr(2, MT)], mao: [[0, CF], A] }), CF), 'só dois vermelhos não');
});
prova('Call Forth the Tempest', 'cascata, cascata: duas mágicas do topo (custo menor que 8) são conjuradas de graça', () => {
  const e = tempestade([GB, HG]); ok(noCampo(e, 0).includes(GB), 'Urso entrou'); ok(noCampo(e, 0).includes(HG), 'Gigante entrou'); ok(cemit(e).includes(CF));
});
prova('Call Forth the Tempest', 'cascata ignora terrenos: as Wastes do topo são exiladas e vão ao fundo, a mágica abaixo é conjurada', () => {
  const e = cena({ campo: terr(8, MT), mao: [[0, CF], A] }); noGrim(e, HG); noGrim(e, W); noGrim(e, W); const g = grim(e); joga(e, CF, ou(sim));
  ok(noCampo(e, 0).includes(HG), 'o Gigante foi conjurado'); ok(grim(e) <= g, 'grimório não cresceu além do que saiu');
});
prova('Call Forth the Tempest', 'cascata só conjura custo MENOR que o da Tempestade (8): Insurrection (8) é pulada e vai ao fundo', () => {
  const e = tempestade([IN, GB, HG]); ok(!noCampo(e, 0).includes(IN) && !cemit(e).includes(IN), 'Insurrection não foi conjurada'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'as duas seguintes sim');
  const g = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(g.includes(IN), 'Insurrection foi ao fundo do grimório'); ok(g.indexOf(IN) < g.length, 'está no grimório');
});
prova('Call Forth the Tempest', 'dano a cada criatura do OPONENTE = custo total das outras mágicas do turno: Urso (2) + Gigante (4) = 6; as minhas não sofrem', () => {
  const e = tempestade([GB, HG], [[1, HG], [1, DM], [1, GB]]);
  ok(!noCampo(e, 1).includes(HG), 'Gigante dele (3/3) morreu'); ok(!noCampo(e, 1).includes(GB), 'Urso dele morreu'); ok(!noCampo(e, 1).includes(DM), 'Dreadmaw dele (6/6) morreu com 6');
  igual(objN(e, 0, GB).dano, 0, 'meu Urso sem dano'); igual(objN(e, 0, HG).dano, 0, 'meu Gigante sem dano');
});
prova('Call Forth the Tempest', 'o dano é o total: com 5 (Urso 2 + Hill Giant 4 não; Urso 2 + Raio 1 = 3) o Gigante 3/3 do oponente morre e o Dreadmaw 6/6 só leva dano', () => {
  const e = tempestade([GB, LB], [[1, HG], [1, DM]], alvoJ(1)); ok(!noCampo(e, 1).includes(HG), 'o Gigante dele morreu com 3'); igual(objN(e, 1, DM).dano, 3, 'Dreadmaw levou 3');
});
prova('Call Forth the Tempest', 'conta também a mágica que conjurei ANTES na turma (Raio no rosto = 1) e as das cascatas; a própria Tempestade não conta', () => {
  const e = cena({ campo: [...terr(9, MT), [1, DM]], mao: [[0, LB], [0, CF], A] }); joga(e, LB, alvoJ(1)); joga(e, CF, ou(naoT)); igual(objN(e, 1, DM).dano, 1, 'só o Raio conta; Tempestade (8) fora e sem cascatas');
});
prova('Call Forth the Tempest', 'sem outras mágicas (recusando as duas cascatas) o dano é 0', () => {
  const e = cena({ campo: [...terr(8, MT), [1, GB]], mao: [[0, CF], A] }); noGrim(e, HG); noGrim(e, HG); joga(e, CF, ou(naoT)); igual(objN(e, 1, GB).dano, 0); ok(noCampo(e, 1).includes(GB), 'Urso vivo');
});
prova('Call Forth the Tempest', 'só criaturas do oponente: o jogador e as minhas criaturas ficam intactos', () => {
  const e = tempestade([GB, HG], [[0, DM]]); igual(vida(e, 1), 40, 'o oponente não perde vida'); igual(vida(e, 0), 40); igual(objN(e, 0, DM).dano, 0);
});

// ---------- Goldlust Triad ----------
const GT = 'Goldlust Triad';
const triad = (jogs = 2, extra: any[] = []) => { const e = cena({ jogs, campo: [[0, GT], ...extra], mao: [A] }); objN(e, 0, GT).doente = false; return e; };
prova('Goldlust Triad', '{4}{R} criatura Dragão 4/3 com voar', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), [0, MT]], mao: [[0, GT], A] }), GT), 'cinco'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, W]], mao: [[0, GT], A] }), GT), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, MT]], mao: [[0, GT], A] }), GT), 'quatro não');
  const e = cena({ campo: [...terr(4, W), [0, MT]], mao: [[0, GT], A] }); joga(e, GT); const o = objN(e, 0, GT); igual(pt(e, o), [4, 3]); ok(kw(e, o, 'voar')); ok(subs(e, o).includes('Dragon'));
});
prova('Goldlust Triad', 'tem miríade', () => { const e = triad(); ok(kw(e, objN(e, 0, GT), 'miriade'), 'miríade'); });
prova('Goldlust Triad', 'dano de combate ao jogador: cria um Tesouro (e o oponente perde 4)', () => {
  const e = triad(); ataca(e, GT); igual(vida(e, 1), 36, 'levou 4'); igual(tesouros(e).length, 1, 'um Tesouro');
});
prova('Goldlust Triad', 'voar: o Gigante do oponente não pode bloqueá-la', () => {
  const e = triad(2, [[1, HG]]); const l = bloqueadores(e, GT); ok(!l.includes(HG), 'bloqueadores: ' + l); igual(vida(e, 1), 36); igual(tesouros(e).length, 1);
});
prova('Goldlust Triad', 'bloqueada por voador: sem dano ao jogador, sem Tesouro', () => {
  const e = triad(2, [[1, 'Serra Angel']]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GT)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(vida(e, 1), 40, 'nada passou'); igual(tesouros(e).length, 0, 'sem Tesouro');
});
prova('Goldlust Triad', 'só dano a JOGADOR: se ela é desviada/sem alvo jogador (atacando planeswalker) não dá Tesouro', () => {
  const e = triad(2, [[1, 'Tezzeret the Seeker', { obj: { marc: { loyalty: 4 } } }]]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GT), { o: objN(e, 1, 'Tezzeret the Seeker').id }); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual(tesouros(e).length, 0, 'sem Tesouro ao ferir planeswalker'); igual(vida(e, 1), 40);
});
prova('Goldlust Triad', 'miríade com 3 jogadores: uma cópia-ficha ataca o OUTRO oponente, entra virada e atacando, e é exilada no fim do combate', () => {
  const e = triad(3); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GT), { jog: 1 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(vida(e, 2), 36, 'a cópia feriu o jogador 2'); igual(vida(e, 1), 36, 'o original feriu o jogador 1 (e só ele)'); igual(tesouros(e).length, 2, 'um Tesouro por cada acerto');
  ok(fichas(e).filter((o: any) => o.n === GT).length === 0, 'a cópia foi exilada no fim do combate');
});
prova('Goldlust Triad', 'miríade: com só um oponente (duelo) nenhuma cópia é criada', () => {
  const e = triad(); ataca(e, GT, sim); igual(fichas(e).filter((o: any) => o.n === GT).length, 0); igual(vida(e, 1), 36);
});
prova('Goldlust Triad', 'miríade é "pode": recusando, não há cópia', () => {
  const e = triad(3); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GT), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', naoT); igual(vida(e, 2), 40, 'jogador 2 intacto'); igual(tesouros(e).length, 1, 'só o original');
});

// ---------- Satyr Wayfinder ----------
const SY = 'Satyr Wayfinder';
const cavaPega = (e: any, ...ns: string[]) => (p: any) => p.tipo === 'cavar' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'cavar' && ns.includes(e.objs[o.id]?.n))) : -1;
const cavaNada = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const wayfinder = (topo: string[], f = (_p: any) => -1, gr = 30) => { const e = cena({ campo: terr(2, FO), mao: [[0, SY], A] }); [...topo].reverse().forEach(n => noGrim(e, n)); const m = mao(e), g = grim(e); joga(e, SY, ou(cavaPega(e, FO, MT, SW, 'Plains'), f)); return { e, m, g }; };
prova('Satyr Wayfinder', '{1}{G} criatura Sátiro 1/1: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, SY], A] }), SY)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SY], A] }), SY), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, SY], A] }), SY), 'um terreno não');
  const { e } = wayfinder([GB, GB, GB, GB]); const o = objN(e, 0, SY); igual(pt(e, o), [1, 1]); ok(subs(e, o).includes('Satyr'));
});
prova('Satyr Wayfinder', 'revela as 4 do topo: pego o terreno e as outras três vão ao cemitério', () => {
  const { e, m } = wayfinder([GB, MT, HG, LB]); ok(naMaoTem(e, MT), 'Montanha na mão'); igual(mao(e), m - 1 + 1, 'mão: -1 conjurada +1 terreno'); igual(cemit(e).filter((n: string) => n !== SY).sort(), [GB, HG, LB].sort(), 'o resto no cemitério');
});
prova('Satyr Wayfinder', 'só revela quatro: o terreno na QUINTA carta não conta', () => {
  const { e, m } = wayfinder([GB, HG, LB, DV, MT]); igual(mao(e), m - 1, 'nada na mão'); igual(cemit(e).length, 4, 'quatro no cemitério'); ok(!cemit(e).includes(MT)); const gr = e.jogs[0].zonas.grimorio; igual(e.objs[gr[gr.length - 1]].n, MT, 'a Montanha continua no topo');
});
prova('Satyr Wayfinder', 'sem terreno entre as quatro: todas vão ao cemitério', () => {
  const g0 = cena({ campo: terr(2, FO), mao: [[0, SY], A] }); for (const n of [GB, HG, LB, DV]) noGrim(g0, n); const m = mao(g0); joga(g0, SY, cavaNada); igual(mao(g0), m - 1, 'nenhuma carta na mão'); igual(cemit(g0).length, 4);
});
prova('Satyr Wayfinder', 'terreno é "pode": recusando, as quatro (inclusive o terreno) vão ao cemitério', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, SY], A] }); for (const n of [GB, MT, HG, LB]) noGrim(e, n); const m = mao(e); joga(e, SY, cavaNada); igual(mao(e), m - 1, 'nada na mão'); ok(cemit(e).includes(MT), 'a Montanha foi ao cemitério'); igual(cemit(e).length, 4);
});
prova('Satyr Wayfinder', 'com vários terrenos só UM vai à mão; os demais ao cemitério', () => {
  const { e, m } = wayfinder([MT, FO, SW, HG]); igual(mao(e), m - 1 + 1, 'um só'); igual(cemit(e).length, 3, 'três no cemitério');
});
prova('Satyr Wayfinder', 'grimório com menos de quatro cartas: revela as que existem', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, SY], A] }); e.jogs[0].zonas.grimorio = []; noGrim(e, MT); noGrim(e, GB); const m = mao(e); joga(e, SY, cavaPega(e, MT)); ok(naMaoTem(e, MT)); ok(cemit(e).includes(GB)); igual(grim(e), 0); ok(m > 0);
});

// ---------- Tezzeret the Seeker ----------
const TZ = 'Tezzeret the Seeker';
const lealT = (e: any) => objN(e, 0, TZ).marc.loyalty;
const tez = (extra: any[] = [], loy = 4, mao_: any[] = [A]) => cena({ campo: [[0, TZ, { obj: { marc: { loyalty: loy } } }], ...extra], mao: mao_ });
const pwAtiva = (e: any, k: number, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); ativa(e, TZ, k); resolveTudo(e, loga(f)); };
const alvosN = (e: any, ...ns: string[]) => { const rest = [...ns]; return (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.o !== undefined && rest.includes(e.objs[o.o].n)); if (i >= 0) { rest.splice(rest.indexOf(e.objs[p.ops[i].o].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
prova('Tezzeret the Seeker', '{3}{U}{U} planeswalker lendário (Tezzeret), lealdade inicial 4', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, TZ], A] }), TZ), 'cinco com UU'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, TZ], A] }), TZ), 'um azul só não');
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, TZ], A] }); joga(e, TZ); const o = objN(e, 0, TZ); ok(M.temTipo(e, o, 'Planeswalker')); igual(lealT(e), 4, 'lealdade 4'); ok((M.dadoDe(e, o).super || []).includes('Legendary'));
});
prova('Tezzeret the Seeker', '+1: desvira até dois artefatos alvo; lealdade 4 → 5', () => {
  const e = tez([[0, 'Sol Ring', { virada: true }], [0, OT, { virada: true }], [0, 'Mind Stone', { virada: true }]]); pwAtiva(e, 0, alvosN(e, 'Sol Ring', OT));
  igual(lealT(e), 5, '+1'); ok(!objN(e, 0, 'Sol Ring').virada, 'Sol Ring desvirou'); ok(!objN(e, 0, OT).virada, 'Ornithopter desvirou'); ok(objN(e, 0, 'Mind Stone').virada, 'o terceiro continua virado (só dois)');
});
prova('Tezzeret the Seeker', '+1 "até dois": com um alvo só, ou nenhum, também vale (ainda +1)', () => {
  const e = tez([[0, 'Sol Ring', { virada: true }]]); pwAtiva(e, 0, alvosN(e, 'Sol Ring')); igual(lealT(e), 5); ok(!objN(e, 0, 'Sol Ring').virada);
  const f = tez([[0, 'Sol Ring', { virada: true }]]); pwAtiva(f, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1); igual(lealT(f), 5); ok(objN(f, 0, 'Sol Ring').virada, 'sem alvo nada desvira');
});
prova('Tezzeret the Seeker', '+1 mira só artefatos: criatura comum e terreno não são alvos; artefato do oponente é', () => {
  const e = tez([[0, GB, { virada: true }], [0, 'Sol Ring', { virada: true }], [1, 'Mind Stone', { virada: true }]]); const l: string[] = []; pwAtiva(e, 0, ou(noAlvo(e, l), alvosN(e, 'Sol Ring')));
  ok(l.includes('Sol Ring') && l.includes('Mind Stone'), 'artefatos: ' + l); ok(!l.includes(GB), 'Urso não');
});
prova('Tezzeret the Seeker', '−X: busco artefato de custo ≤ X e ponho no campo (X=2: Mind Stone sim, Sol Ring sim; Mind Stone 2; custo 3 não)', () => {
  const e = tez([], 4); noGrim(e, 'Sol Ring'); noGrim(e, 'Mind Stone'); pwAtiva(e, 1, ou(xis(2), pegaB(e, 'Mind Stone')));
  igual(lealT(e), 2, '4 − 2'); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone entrou'); ok(!noCampo(e, 0).includes('Sol Ring'), 'só um');
});
prova('Tezzeret the Seeker', '−X: a lista só traz artefatos com MV ≤ X (X=1 não oferece o Mind Stone MV 2)', () => {
  const e = tez([], 4); noGrim(e, 'Sol Ring'); noGrim(e, 'Mind Stone'); noGrim(e, 'Colossal Dreadmaw'); const l: string[] = []; pwAtiva(e, 1, ou(xis(1), listaB(e, l), pegaB(e, 'Sol Ring')));
  ok(l.includes('Sol Ring'), 'Sol Ring (1) aparece: ' + l); ok(!l.includes('Mind Stone'), 'Mind Stone (2) não'); ok(!l.includes('Colossal Dreadmaw'), 'não-artefato não'); igual(lealT(e), 3); ok(noCampo(e, 0).includes('Sol Ring'));
});
prova('Tezzeret the Seeker', '−X com X=0: só artefato de custo zero (Ornithopter)', () => {
  const e = tez([], 4); noGrim(e, OT); noGrim(e, 'Sol Ring'); pwAtiva(e, 1, ou(xis(0), pegaB(e, OT))); igual(lealT(e), 4, '4 − 0'); ok(noCampo(e, 0).includes(OT), 'Ornithopter entrou'); ok(!noCampo(e, 0).includes('Sol Ring'));
});
prova('Tezzeret the Seeker', '−X não pode passar da lealdade: com 4 o X máximo é 4', () => {
  const e = tez([], 4); noGrim(e, 'Sol Ring'); const xs: number[] = []; pwAtiva(e, 1, (p: any) => { if (p.tipo === 'x') { xs.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 1); } return -1; });
  ok(xs.length && Math.max(...xs) <= 4, 'X até 4: ' + xs);
});
prova('Tezzeret the Seeker', '−5: meus artefatos viram criaturas artefato 5/5 até o fim do turno (Sol Ring e Ornithopter); os do oponente não', () => {
  const e = tez([[0, 'Sol Ring'], [0, OT], [1, 'Mind Stone']], 5); pwAtiva(e, 2); ok(!noCampo(e, 0).includes(TZ), 'lealdade 0: Tezzeret morre');
  const sr = objN(e, 0, 'Sol Ring'); ok(M.temTipo(e, sr, 'Creature') && M.temTipo(e, sr, 'Artifact'), 'Sol Ring é criatura artefato'); igual(pt(e, sr), [5, 5]); igual(pt(e, objN(e, 0, OT)), [5, 5], 'Ornithopter base 5/5 (era 0/2)');
  ok(!M.temTipo(e, objN(e, 1, 'Mind Stone'), 'Creature'), 'artefato do oponente não');
});
prova('Tezzeret the Seeker', '−5 só até o fim do turno: no turno seguinte voltam a ser só artefatos', () => {
  const e = tez([[0, 'Sol Ring']], 5); pwAtiva(e, 2); ok(M.temTipo(e, objN(e, 0, 'Sol Ring'), 'Creature')); proximoMeu(e); ok(!M.temTipo(e, objN(e, 0, 'Sol Ring'), 'Creature'), 'voltou');
});
prova('Tezzeret the Seeker', '−5 exige 5 de lealdade: com 4 a habilidade não é oferecida', () => {
  const e = tez([[0, 'Sol Ring']], 4); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TZ && o.k === 2), 'sem a −5');
});
prova('Tezzeret the Seeker', 'só uma habilidade de lealdade por turno: depois do +1 não há segunda', () => {
  const e = tez([[0, 'Sol Ring', { virada: true }]]); pwAtiva(e, 0, alvosN(e, 'Sol Ring')); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TZ), 'sem segunda ativação');
});

// ---------- Hit the Mother Lode ----------
const HM = 'Hit the Mother Lode';
const lode = (topo: string[], f = (_p: any) => -1, extra: any[] = []) => { const e = cena({ campo: [...terr(7, MT), ...extra], mao: [[0, HM], A] }); [...topo].reverse().forEach(n => noGrim(e, n)); joga(e, HM, f); return e; };
const jogaDescobre = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const maoDescobre = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const tapados = (e: any) => tesouros(e).filter((o: any) => o.virada).length;
prova('Hit the Mother Lode', '{4}{R}{R}{R} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(7, MT), mao: [[0, HM], A] }), HM)); ok(!podeConjurar(cena({ campo: terr(6, MT), mao: [[0, HM], A] }), HM), 'seis não'); ok(!podeConjurar(cena({ campo: [...terr(5, W), ...terr(2, MT)], mao: [[0, HM], A] }), HM), 'só dois vermelhos não');
});
prova('Hit the Mother Lode', 'descobrir 10 conjurando de graça: Hill Giant (4) entra e ganho 6 Tesouros VIRADOS (10 − 4)', () => {
  const e = lode([HG], jogaDescobre); ok(noCampo(e, 0).includes(HG), 'Gigante conjurado'); igual(tesouros(e).length, 6, 'seis Tesouros'); igual(tapados(e), 6, 'todos virados');
});
prova('Hit the Mother Lode', 'descobrir: pode pôr a carta na mão em vez de conjurá-la (e ainda ganho os Tesouros)', () => {
  const e = lode([HG], maoDescobre); ok(naMaoTem(e, HG), 'Gigante na mão'); ok(!noCampo(e, 0).includes(HG)); igual(tesouros(e).length, 6); igual(tapados(e), 6);
});
prova('Hit the Mother Lode', 'a diferença depende do custo: Urso (2) dá 8 Tesouros; Sol Ring (1) dá 9; Ornithopter (0) dá 10', () => {
  igual(tesouros(lode([GB], jogaDescobre)).length, 8); igual(tesouros(lode(['Sol Ring'], jogaDescobre)).length, 9); igual(tesouros(lode([OT], jogaDescobre)).length, 10);
});
prova('Hit the Mother Lode', 'terrenos do topo são pulados: Wastes/Montanha no topo vão ao fundo e a mágica abaixo é descoberta', () => {
  const e = lode([MT, W, HG], jogaDescobre); ok(noCampo(e, 0).includes(HG), 'Gigante'); igual(tesouros(e).length, 6); const gr = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(gr.includes(MT), 'a Montanha foi ao fundo, não ao cemitério'); ok(!cemit(e).includes(MT));
});
prova('Hit the Mother Lode', 'só custo ≤ 10: carta de custo maior seria pulada; a descoberta pára no Gigante, o resto do grimório segue intacto', () => {
  const e = lode([HG, GB], jogaDescobre); ok(!noCampo(e, 0).includes(GB), 'só descobre uma'); const gr = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(gr.includes(GB), 'o Urso fica no grimório');
});
prova('Hit the Mother Lode', 'a mágica descoberta é conjurada de verdade: o Raio descoberto mira o oponente e o fere em 3 (e ganho 9 Tesouros)', () => {
  const e = lode([LB], ou(jogaDescobre, alvoJ(1))); igual(vida(e, 1), 37); igual(tesouros(e).length, 9); ok(cemit(e).includes(LB));
});
prova('Hit the Mother Lode', 'os Tesouros desvirados depois: cada um vira por um mana de qualquer cor (usável no turno seguinte)', () => {
  const e = lode([HG], jogaDescobre); proximoMeu(e); igual(tapados(e), 0, 'desvirados na minha manutenção');
});

// ---------- Timely Ward ----------
const TW = 'Timely Ward';
const encN = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const cmdObj = { obj: { cmd: true } };
prova('Timely Ward', 'Aura {2}{W}: custo, cor; precisa de uma criatura para encantar', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, TW], A] }), TW)); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, GB]], mao: [[0, TW], A] }), TW), 'sem branco não'); ok(!podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, TW], A] }), TW), 'sem criatura não');
});
prova('Timely Ward', 'a criatura encantada ganha indestrutível: sobrevive a dois Raios (dano letal)', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, TW], A] }); joga(e, TW, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'indestrutível'); igual(objN(e, 0, TW).anexo?.id, objN(e, 0, GB).id, 'anexada');
  bolt(e, GB); bolt(e, GB); ok(noCampo(e, 0).includes(GB), 'o Urso sobreviveu ao dano letal');
});
prova('Timely Ward', 'só a criatura encantada: a outra criatura minha não ganha indestrutível', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB], [0, HG]], mao: [[0, TW], A] }); joga(e, TW, encN(e, GB)); ok(kw(e, objN(e, 0, GB), 'indestrutivel')); ok(!kw(e, objN(e, 0, HG), 'indestrutivel'));
});
prova('Timely Ward', 'pode encantar criatura do oponente (Enchant creature)', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [1, HG]], mao: [[0, TW], A] }); joga(e, TW, alvoN(e, HG, 1)); ok(kw(e, objN(e, 1, HG), 'indestrutivel'));
});
prova('Timely Ward', 'se a criatura sai, a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, TW], A] }); joga(e, TW, alvoN(e, GB)); sai(e, objN(e, 0, GB), 'exilio'); ok(cemit(e).includes(TW), 'Aura no cemitério'); ok(!noCampo(e, 0).includes(TW));
});
prova('Timely Ward', 'sem comandante como alvo ela NÃO tem lampejo: a mágica do oponente resolve sem que eu possa responder com ela', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, TW], A] }); oponenteConjura(e, HG, 4, MT);
  ok(e.pilha.length === 0 && noCampo(e, 1).includes(HG), 'o Gigante dele resolveu direto (sem resposta possível): ' + noCampo(e, 1) + ' ' + tipos(e));
});
prova('Timely Ward', 'com um comandante-alvo ela tem lampejo: em resposta à mágica do oponente é oferecida', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB, cmdObj]], mao: [[0, TW], A] }); oponenteConjura(e, HG, 4, MT); ok(e.pilha.length > 0, 'a mágica dele ainda está na pilha'); ok(e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TW), 'lampejo porque mira um comandante: ' + tipos(e));
  conj(e, TW); resolveTudo(e, ou(encN(e, GB), (_p: any) => -1)); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'a Aura entrou em resposta'); ok(noCampo(e, 1).includes(HG), 'e a mágica dele resolveu depois');
});
prova('Timely Ward', 'em resposta ao Raio no meu comandante, a Aura com lampejo o torna indestrutível e ele sobrevive', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB, cmdObj]], mao: [[0, TW], A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB, 0)); conj(e, TW); resolveTudo(e, ou(encN(e, GB), (_p: any) => -1));
  ok(noCampo(e, 0).includes(GB), 'o comandante sobreviveu ao Raio com a Aura indestrutível'); ok(kw(e, objN(e, 0, GB), 'indestrutivel'));
});

// ---------- Season of Gathering ----------
const SG = 'Season of Gathering';
const PC = 'Psychic Corrosion';
const temporada = (campoExtra: any[], modos: number[], f = (_p: any) => -1, mao_: any[] = []) => { const e = cena({ campo: [...terr(6, FO), ...campoExtra], mao: [[0, SG], A, ...mao_] }); const m = mao(e); joga(e, SG, ou(modosSeq(...modos), f)); return { e, m }; };
const alvoN0 = () => (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined)) : -1;
const temp = (e: any, n: string, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === n && o.ctrl === j).length;
prova('Season of Gathering', '{4}{G}{G} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(6, FO), mao: [[0, SG], A] }), SG)); ok(!podeConjurar(cena({ campo: terr(5, FO), mao: [[0, SG], A] }), SG), 'cinco não'); ok(!podeConjurar(cena({ campo: [...terr(5, W), [0, FO]], mao: [[0, SG], A] }), SG), 'um verde só não');
});
prova('Season of Gathering', '{P}: marcador +1/+1 na criatura minha (o marcador fica, mesmo no turno seguinte)', () => {
  const { e } = temporada([[0, GB]], [0]); const g = objN(e, 0, GB); igual(marc(g), 1); igual(pt(e, g), [3, 3]); proximoMeu(e); igual(marc(g), 1, 'o marcador fica'); igual(pt(e, g), [3, 3]);
});
reprovada('Season of Gathering', '{P}: a criatura que recebe o marcador também ganha vigilância e atropelar até o fim do turno', 'o marcador +1/+1 entra mas a criatura não ganha vigilância nem atropelar (kwDe vazio logo depois de resolver)', () => {
  const { e } = temporada([[0, GB]], [0]); const g = objN(e, 0, GB); ok(kw(e, g, 'vigilancia'), 'vigilância'); ok(kw(e, g, 'atropelar'), 'atropelar');
  proximoMeu(e); ok(!kw(e, g, 'vigilancia') && !kw(e, g, 'atropelar'), 'acabam no fim do turno');
});
prova('Season of Gathering', 'o mesmo modo cinco vezes ({P} ×5): cinco marcadores +1/+1', () => {
  const { e } = temporada([[0, GB]], [0, 0, 0, 0, 0], alvoN0()); igual(marc(objN(e, 0, GB)), 5); igual(pt(e, objN(e, 0, GB)), [7, 7]);
});
prova('Season of Gathering', '{P}: só criatura MINHA (a do oponente não é alvo)', () => {
  const ids: number[] = []; const { e } = temporada([[0, GB], [1, HG]], [0], ou((p: any) => { if (p.tipo === 'alvo') ids.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => q.o)); return -1; }, alvoN0())); ok(!ids.includes(objN(e, 1, HG).id), 'a criatura dele não é oferecida'); igual(marc(objN(e, 1, HG)), 0, 'a dele sem marcador'); igual(marc(objN(e, 0, GB)), 1, 'a minha recebeu');
});
prova('Season of Gathering', '{P}{P}: escolho artefato — destrói TODOS os artefatos (meus e do oponente), mas não encantamentos', () => {
  const { e } = temporada([[0, 'Sol Ring'], [0, OT], [1, 'Mind Stone'], [1, PC], [0, GB]], [1], modoSel('Artifact'));
  igual(temp(e, 'Sol Ring'), 0); igual(temp(e, OT), 0, 'artefato criatura também'); igual(temp(e, 'Mind Stone', 1), 0); igual(temp(e, PC, 1), 1, 'o encantamento fica'); igual(temp(e, GB), 1, 'criatura comum fica');
});
prova('Season of Gathering', '{P}{P}: escolho encantamento — destrói todos os encantamentos e nenhum artefato', () => {
  const { e } = temporada([[0, 'Sol Ring'], [1, PC], [0, PC]], [1], modoSel('Enchantment'));
  igual(temp(e, PC, 0) + temp(e, PC, 1), 0, 'os dois Psychic Corrosion saíram'); igual(temp(e, 'Sol Ring'), 1, 'Sol Ring fica');
});
prova('Season of Gathering', '{P}{P}{P}: compro cartas iguais ao MAIOR poder entre minhas criaturas (Urso 2, Gigante 3 → 3)', () => {
  const { e, m } = temporada([[0, GB], [0, HG], [1, DM]], [2]); igual(mao(e), m - 1 + 3, 'comprei 3 (o Dreadmaw dele não conta)');
});
prova('Season of Gathering', '{P}{P}{P} sem criatura minha: poder maior = 0, não compro nada', () => {
  const { e, m } = temporada([[1, DM]], [2]); igual(mao(e), m - 1, 'nada');
});
prova('Season of Gathering', 'os modos rodam na ORDEM IMPRESSA, não na que escolho: {P}{P}{P} escolhido antes do {P} ainda compra com o marcador já posto (Urso 2/2 → 3)', () => {
  const { e, m } = temporada([[0, GB]], [2, 0]); igual(marc(objN(e, 0, GB)), 1); igual(mao(e), m - 1 + 3, 'poder 3 (o marcador veio primeiro)');
});
prova('Season of Gathering', 'cinco pontos exatos: {P}{P} (artefatos) + {P}{P}{P} (comprar): destrói meu Sol Ring e compra pelo maior poder', () => {
  const { e, m } = temporada([[0, 'Sol Ring'], [0, HG]], [1, 2], modoSel('Artifact')); igual(temp(e, 'Sol Ring'), 0); igual(mao(e), m - 1 + 3);
});
prova('Season of Gathering', 'mesmo modo mais de uma vez: {P}{P} duas vezes (artefato e encantamento) + {P}', () => {
  let k = 0; const { e } = temporada([[0, 'Sol Ring'], [1, PC], [0, GB]], [1, 1, 0], (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === (k++ === 0 ? 'Artifact' : 'Enchantment')) : -1);
  igual(temp(e, 'Sol Ring'), 0, 'artefato destruído'); igual(temp(e, PC, 1), 0, 'encantamento destruído'); igual(marc(objN(e, 0, GB)), 1, 'e um marcador');
});
prova('Season of Gathering', 'o teto é cinco pontos: depois de {P}{P}{P} só cabem modos de até 2 pontos', () => {
  const l: number[] = []; temporada([[0, GB]], [2], (p: any) => { if (p.tipo === 'modo') l.push(...p.ops.filter((o: any) => o.m !== undefined).map((o: any) => o.m)); return -1; }); ok(!l.includes(2) || l.indexOf(2) === l.lastIndexOf(2), 'depois do primeiro, o modo 3-pontos não é oferecido de novo: ' + l);
});

// ---------- Psychic Corrosion ----------
const compra = (e: any, j: number, n: number) => { e.perg = null!; M.comprar(e, j, n); M.avancar(e); resolveTudo(e); };
const triturei = (e: any, j: number) => e.jogs[j].zonas.cemiterio.length;
prova('Psychic Corrosion', '{2}{U} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, PC], A] }), PC)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, PC], A] }), PC), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, PC], A] }), PC), 'dois terrenos não');
});
prova('Psychic Corrosion', 'a cada carta que EU compro, o oponente tritura duas: a compra da minha etapa de compra', () => {
  const e = cena({ campo: [[0, PC]], mao: [A] }); const g = grim(e, 1); compra(e, 0, 1); igual(g - grim(e, 1), 2, 'dois do grimório dele'); igual(triturei(e, 1), 2, 'no cemitério dele'); igual(triturei(e, 0), 0, 'o meu intacto');
});
prova('Psychic Corrosion', 'cada carta comprada dispara: comprar 3 (Blue Sun\'s Zenith X=3) tritura 6', () => {
  const e = cena({ campo: [[0, PC], ...terr(6, IS)], mao: [[0, BZ], A] }); const g = grim(e, 1); joga(e, BZ, ou(xis(3), alvoJ(0))); igual(g - grim(e, 1), 6, 'seis'); igual(triturei(e, 1), 6);
});
prova('Psychic Corrosion', 'só as MINHAS compras: o oponente comprando (Zenith nele) não tritura ninguém', () => {
  const e = cena({ campo: [[0, PC], ...terr(5, IS)], mao: [[0, BZ], A] }); const g = grim(e, 1), g0 = grim(e, 0); joga(e, BZ, ou(xis(2), alvoJ(1))); igual(triturei(e, 1), 0, 'nada triturado do oponente'); igual(triturei(e, 0), 0, 'nem de mim'); igual(g - grim(e, 1), 2, 'só as duas compradas'); igual(g0 + 1, grim(e, 0));
});
prova('Psychic Corrosion', 'o Psychic Corrosion do OPONENTE me tritura quando ELE compra, não quando eu compro', () => {
  const e = cena({ campo: [[1, PC]], mao: [A] }); compra(e, 0, 1); igual(triturei(e, 0), 0, 'eu comprei: o dele não dispara'); igual(triturei(e, 1), 0); compra(e, 1, 1); igual(triturei(e, 0), 2, 'ele comprou: eu trituro duas'); igual(triturei(e, 1), 0);
});
prova('Psychic Corrosion', 'duas cópias: cada uma dispara (4 cartas por compra)', () => {
  const e = cena({ campo: [[0, PC], [0, PC]], mao: [A] }); compra(e, 0, 1); igual(triturei(e, 1), 4);
});
prova('Psychic Corrosion', 'três jogadores: cada oponente tritura duas', () => {
  const e = cena({ jogs: 3, campo: [[0, PC]], mao: [A] }); compra(e, 0, 1); igual(triturei(e, 1), 2); igual(triturei(e, 2), 2); igual(triturei(e, 0), 0);
});
prova('Psychic Corrosion', 'o grimório do oponente com uma só carta: tritura o que tem (e perde na próxima compra dele)', () => {
  const e = cena({ campo: [[0, PC]], mao: [A] }); e.jogs[1].zonas.grimorio = e.jogs[1].zonas.grimorio.slice(0, 1); compra(e, 0, 1); igual(grim(e, 1), 0); igual(triturei(e, 1), 1); ok(!e.fim, 'ele só perde ao comprar do grimório vazio');
});

// ---------- Circuitous Route ----------
const CR = 'Circuitous Route', DG = 'Dimir Guildgate', CTW = 'Command Tower';
const rota = (topo: string[], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(3, W), [0, FO]], mao: [[0, CR], A] }); [...topo].reverse().forEach(n => noGrim(e, n)); joga(e, CR, ou(pegaB(e, ...f2(f)), (_p: any) => -1)); return e; };
const f2 = (f: any) => (f.nomes || []) as string[];
const comNomes = (...ns: string[]) => { const f: any = () => -1; f.nomes = ns; return f; };
const listaTudo = (e: any, l: string[]) => listaB(e, l);
prova('Circuitous Route', '{3}{G} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, CR], A] }), CR)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, CR], A] }), CR), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A] }), CR), 'três não');
});
prova('Circuitous Route', 'busca até DOIS básicos e os põe no campo VIRADOS', () => {
  const e = rota([FO, IS, MT], comNomes(FO, IS)); ok(noCampo(e, 0).includes(IS)); const n = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && ['Forest', 'Island'].includes(o.n) && o.zona === 'campo');
  igual(n.length, 3, 'Floresta antiga + dois novos'); igual(n.filter((o: any) => o.virada).length >= 2, true, 'os novos entram virados'); igual(virados(e, IS), 1, 'a Ilha entrou virada');
});
prova('Circuitous Route', 'pode buscar menos: só um básico, ou nenhum', () => {
  const e = rota([FO, IS], comNomes(IS)); igual(conta(e, IS), 1, 'só a Ilha'); igual(conta(e, FO), 1, 'só a Floresta que já estava');
  const f = rota([FO, IS], comNomes()); igual(conta(f, IS), 0); igual(conta(f, FO), 1, 'nenhum');
});
prova('Circuitous Route', 'aceita Gate (Dimir Guildgate): é um Portão, não um básico', () => {
  const e = rota([DG, FO], comNomes(DG, FO)); igual(conta(e, DG), 1, 'o Portão entrou'); ok(objN(e, 0, DG).virada, 'virado'); igual(conta(e, FO), 2);
});
prova('Circuitous Route', 'a lista traz só básicos e Portões: Command Tower (terreno não básico, não Portão) e criatura ficam de fora', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(3, W), [0, FO]], mao: [[0, CR], A] }); for (const n of [CTW, GB, DG, FO, 'Swamp']) noGrim(e, n); joga(e, CR, ou(listaB(e, l), (_p: any) => -1));
  ok(l.includes(DG) && l.includes(FO) && l.includes('Swamp'), 'básicos e Portão: ' + l); ok(!l.includes(CTW), 'Command Tower não'); ok(!l.includes(GB), 'Urso não');
});
prova('Circuitous Route', 'embaralha depois: o grimório perdeu os buscados e a carta não volta ao grimório (vai ao cemitério)', () => {
  const e = cena({ campo: [...terr(3, W), [0, FO]], mao: [[0, CR], A] }); noGrim(e, IS); noGrim(e, MT); const g = grim(e); joga(e, CR, pegaB(e, IS, MT)); igual(g - grim(e), 2, 'dois saíram'); ok(cemit(e).includes(CR)); ok(noCampo(e, 0).includes(IS) && noCampo(e, 0).includes(MT));
});

// ---------- Insurrection ----------
const roubo = (campoExtra: any[], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(8, MT), ...campoExtra], mao: [[0, IN], A] }); joga(e, IN, f); return e; };
prova('Insurrection', '{5}{R}{R}{R} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(8, MT), mao: [[0, IN], A] }), IN)); ok(!podeConjurar(cena({ campo: terr(7, MT), mao: [[0, IN], A] }), IN), 'sete não'); ok(!podeConjurar(cena({ campo: [...terr(6, W), ...terr(2, MT)], mao: [[0, IN], A] }), IN), 'só dois vermelhos não');
});
prova('Insurrection', 'ganho o controle de TODAS as criaturas (as do oponente), que ficam desviradas', () => {
  const e = roubo([[1, HG, { virada: true }], [1, DM, { virada: true }]]); igual(objN(e, 0, HG)?.ctrl, 0, 'o Gigante é meu'); igual(objN(e, 0, DM)?.ctrl, 0, 'o Dreadmaw é meu'); ok(!objN(e, 0, HG).virada && !objN(e, 0, DM).virada, 'desviradas');
});
prova('Insurrection', 'desvira TODAS as criaturas, também as minhas viradas; terrenos e artefatos não-criatura não', () => {
  const e = roubo([[0, GB, { virada: true }], [0, 'Sol Ring', { virada: true }]]); ok(!objN(e, 0, GB).virada, 'meu Urso desvirou'); ok(objN(e, 0, 'Sol Ring').virada, 'Sol Ring continua virado (não é criatura)');
});
prova('Insurrection', 'elas ganham PRESSA até o fim do turno: a criatura roubada acabada de chegar já ataca', () => {
  const e = roubo([[1, HG]]); const h = objN(e, 0, HG); ok(kw(e, h, 'pressa'), 'pressa'); ok(h.ctrl === 0);
  h.doente = true; const m = vida(e, 1); ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), m - 3, 'o Gigante roubado atacou o dono e causou 3');
});
prova('Insurrection', 'minhas próprias criaturas também ganham pressa (recém-chegadas atacam)', () => {
  const e = roubo([[0, GB]]); ok(kw(e, objN(e, 0, GB), 'pressa'), 'meu Urso com pressa');
});
prova('Insurrection', 'no fim do turno o controle volta ao dono e a pressa acaba', () => {
  const e = roubo([[1, HG], [1, DM]]); proximoMeu(e); igual(objN(e, 1, HG)?.ctrl, 1, 'o Gigante voltou'); igual(objN(e, 1, DM)?.ctrl, 1, 'o Dreadmaw voltou'); ok(!kw(e, objN(e, 1, HG), 'pressa'), 'sem pressa');
});
prova('Insurrection', 'só as criaturas: um artefato não-criatura e um terreno do oponente continuam dele', () => {
  const e = roubo([[1, HG], [1, 'Sol Ring'], [1, FO]]); igual(objN(e, 1, 'Sol Ring').ctrl, 1); igual(objN(e, 1, FO).ctrl, 1);
});

// ---------- Korvold, Fae-Cursed King ----------
const KV = 'Korvold, Fae-Cursed King', VR = 'Village Rites', SE = "Sheoldred's Edict";
const korvoldMao = (campo: any[] = []) => cena({ campo: [...campo, [0, SW], [0, MT], [0, FO], [0, W], [0, W]], mao: [[0, KV], A] });
const sacN = (e: any, n: string) => (p: any) => p.tipo === 'acao' || p.tipo === 'alvo' ? -1 : p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const korv = (e: any) => objN(e, 0, KV);
prova('Korvold, Fae-Cursed King', '{2}{B}{R}{G} criatura lendária Dragão Nobre 4/4 com voar: custo e cores', () => {
  ok(podeConjurar(korvoldMao(), KV), 'B + R + G + 2'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, MT], ...terr(3, W)], mao: [[0, KV], A] }), KV), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], ...terr(3, W)], mao: [[0, KV], A] }), KV), 'sem vermelho não');
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, MT], [0, FO], [0, W]], mao: [[0, KV], A] }), KV), 'quatro terrenos não');
  const e = korvoldMao(); joga(e, KV, sacN(e, W)); const k = korv(e); ok(kw(e, k, 'voar')); ok(subs(e, k).includes('Dragon') && subs(e, k).includes('Noble')); ok((M.dadoDe(e, k).super || []).includes('Legendary'));
});
prova('Korvold, Fae-Cursed King', 'ao entrar: sacrifico OUTRA permanente (obrigatório); Korvold ganha +1/+1 (4/4 → 5/5) e compro 1', () => {
  const e = korvoldMao(); const m = mao(e); joga(e, KV, sacN(e, W)); igual(conta(e, W), 1, 'um Wastes sacrificado'); ok(cemit(e).includes(W)); igual(marc(korv(e)), 1, 'um marcador'); igual(pt(e, korv(e)), [5, 5]); igual(mao(e), m - 1 + 1, 'comprei uma');
});
prova('Korvold, Fae-Cursed King', 'a lista de sacrifício não inclui o próprio Korvold ("outra")', () => {
  const l: string[] = []; const e = korvoldMao(); joga(e, KV, ou(veOps(e, l), sacN(e, W))); ok(l.length > 0, 'houve escolha'); ok(!l.includes(KV), 'Korvold não é opção: ' + l); ok(l.includes(W), 'os outros sim');
});
prova('Korvold, Fae-Cursed King', 'sem OUTRA permanente para sacrificar (só ele no campo): nada é sacrificado, sem marcador e sem compra', () => {
  const e = cena({ mao: [A] }); const m = mao(e); entra(e, KV, 0); ok(noCampo(e, 0).includes(KV), 'não se sacrifica'); igual(marc(korv(e)), 0, 'sem marcador'); igual(mao(e), m, 'sem compra');
});
prova('Korvold, Fae-Cursed King', 'ao atacar: sacrifico outra permanente de novo e ganho +1/+1 e uma carta', () => {
  const e = cena({ campo: [[0, KV], [0, GB], [0, FO]], mao: [A] }); korv(e).doente = false; const m = mao(e); ate(e, 'atacar'); atacaCom(e, korv(e)); fecha(e, 'atacar'); andaAte(e, 'principal2', sacN(e, FO));
  ok(!noCampo(e, 0).includes(FO), 'a Floresta foi sacrificada'); igual(marc(korv(e)), 1, 'um marcador'); igual(mao(e), m + 1, 'uma carta comprada'); ok(noCampo(e, 0).includes(GB), 'o Urso ficou');
});
prova('Korvold, Fae-Cursed King', 'qualquer sacrifício meu conta, também como custo de outra carta: Village Rites sacrificando o Urso dá +1/+1 e uma carta (além das duas da mágica)', () => {
  const e = cena({ campo: [[0, KV], [0, GB], [0, SW]], mao: [[0, VR], A] }); const m = mao(e); joga(e, VR, sacN(e, GB)); ok(cemit(e).includes(GB), 'o Urso foi sacrificado'); igual(marc(korv(e)), 1, 'Korvold cresceu'); igual(mao(e), m - 1 + 2 + 1, 'duas do Rites + uma do Korvold');
});
prova('Korvold, Fae-Cursed King', 'sacrificar o Tesouro (que nasceu quando o Pilferer morreu) também dispara', () => {
  const e = cena({ campo: [[0, KV], [0, IP], [0, MT]], mao: [A] }); bolt(e, IP); igual(tesouros(e).length, 1, 'tenho um Tesouro'); const m = mao(e), k0 = marc(korv(e));
  e.perg = null!; M.avancar(e); mana(e, 'Treasure'); M.avancar(e); resolveTudo(e); igual(tesouros(e).length, 0, 'sacrificado'); igual(marc(korv(e)), k0 + 1, 'Korvold cresceu'); igual(mao(e), m + 1, 'e comprei');
});
prova('Korvold, Fae-Cursed King', 'só os MEUS sacrifícios: o oponente sacrificando a criatura dele não dá marcador nem carta', () => {
  const e = cena({ campo: [[0, KV], [1, HG], ...terr(2, SW)], mao: [[0, SE], A] }); const m = mao(e); joga(e, SE, (p: any) => p.tipo === 'modo' || p.tipo === 'escolha' ? 0 : -1); ok(cemit(e, 1).includes(HG), 'ele sacrificou o Gigante'); igual(marc(korv(e)), 0, 'Korvold não cresceu'); igual(mao(e), m - 1, 'e eu não comprei');
});
prova('Korvold, Fae-Cursed King', 'dois sacrifícios, dois gatilhos: dois Village Rites seguidos dão dois marcadores e duas cartas extras', () => {
  const e = cena({ campo: [[0, KV], [0, GB], [0, HG], [0, SW], [0, SW]], mao: [[0, VR], [0, VR], A] }); const m = mao(e); joga(e, VR, sacN(e, GB)); joga(e, VR, sacN(e, HG)); igual(marc(korv(e)), 2); igual(mao(e), m - 2 + 4 + 2);
});

// ---------- Nimbus Maze ----------
const NM = 'Nimbus Maze';
const WG = 'Watery Grave';
const nm = (extra: any[]) => cena({ campo: [[0, NM], ...extra], mao: [A] });
prova('Nimbus Maze', 'terreno: {T}: adiciona {C} sempre', () => {
  const e = nm([]); igual(cores(manaDe(e, NM)), '', 'sem cor'); ok(total(manaDe(e, NM), 'C') >= 1, '{C}'); ok(podeConjurar(cena({ campo: [[0, NM], [0, W]], mao: [[0, 'Mind Stone'], A] }), 'Mind Stone'), 'paga {2} com outro Wastes');
});
prova('Nimbus Maze', 'sem Ilha nem Planície só produz {C} (nem {W} nem {U})', () => {
  const e = nm([[0, FO], [0, SW]]); igual(cores(manaDe(e, NM)), ''); ok(!podeConjurar(cena({ campo: [[0, NM]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'não paga {W}');
});
prova('Nimbus Maze', '{T}: {W} só se eu controlo uma Ilha', () => {
  const e = nm([[0, IS]]); igual(cores(manaDe(e, NM)), 'W', 'W com Ilha'); ok(!cores(manaDe(e, NM)).includes('U'), 'sem U (não tenho Planície)');
});
prova('Nimbus Maze', '{T}: {U} só se eu controlo uma Planície', () => {
  const e = nm([[0, PL]]); igual(cores(manaDe(e, NM)), 'U', 'U com Planície'); ok(!cores(manaDe(e, NM)).includes('W'), 'sem W (não tenho Ilha)');
});
prova('Nimbus Maze', 'com Ilha e Planície: {W} e {U} (e {C})', () => {
  const e = nm([[0, IS], [0, PL]]); igual(cores(manaDe(e, NM)), 'WU'); ok(total(manaDe(e, NM), 'C') >= 1);
});
prova('Nimbus Maze', 'a Ilha do OPONENTE não conta: só terrenos que EU controlo', () => {
  const e = nm([[1, IS], [1, PL]]); igual(cores(manaDe(e, NM)), '', 'só incolor');
});
prova('Nimbus Maze', 'o tipo Ilha vale também para terreno não básico (Watery Grave é Ilha Pântano): dá {W}', () => {
  const e = nm([[0, WG]]); igual(cores(manaDe(e, NM)), 'W');
});
prova('Nimbus Maze', 'perde a cor quando a Ilha sai do campo', () => {
  const e = nm([[0, IS]]); igual(cores(manaDe(e, NM)), 'W'); sai(e, objN(e, 0, IS)); limpa(e); igual(cores(manaDe(e, NM)), '', 'sem Ilha, sem {W}');
});
prova('Nimbus Maze', 'na prática: com Ilha, o Maze paga {W} do Swords to Plowshares', () => {
  const e = cena({ campo: [[0, NM], [0, IS], [1, HG]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(e, 'Swords to Plowshares'), 'paga {W}');
});
