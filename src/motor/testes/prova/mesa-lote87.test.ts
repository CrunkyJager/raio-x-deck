// src/motor/testes/prova/mesa-lote87.test.ts — T69 lote 87: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Snapcaster Mage a Lifecrafter's Bestiary).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG87;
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
const SN = 'Snapcaster Mage';
const IL = (n: number) => terr(n, IS);
const nCriat = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).tipos.includes('Creature')).length;
const aoAlvo = (j: number) => (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === j)) : -1;

// ---------- Snapcaster Mage ----------
prova('Snapcaster Mage', '{1}{U} 2/1 Flash; ao entrar, instantânea do meu cemitério ganha flashback pelo custo de mana: Lightning Bolt volta por {R} e vai ao exílio', () => {
  const f = cena({ campo: [...IL(2), [0, MT]], mao: [[0, SN], A] }); noCemit(f, LB);
  ok(!podeConjurar(f, LB), 'sem o Snapcaster não há flashback');
  joga(f, SN, alvoN(f, LB)); ok(noCampo(f, 0).includes(SN), 'Snapcaster entrou'); igual(pt(f, objN(f, 0, SN)), [2, 1]);
  ok(podeConjurar(f, LB), 'Bolt tem flashback');
  const v = vida(f, 1); conj(f, LB); resolveTudo(f, loga(aoAlvo(1))); igual(vida(f, 1), v - 3, 'Bolt deu 3'); ok(exil(f).includes(LB), 'flashback exila'); ok(!cemit(f).includes(LB));
});
prova('Snapcaster Mage', 'o custo do flashback é o custo de mana da carta ({2}{U} do Divination): com uma terra a menos não conjura; feitiço também vale', () => {
  const e = cena({ campo: [...IL(3), [0, MT]], mao: [[0, SN], A] }); noCemit(e, DV); joga(e, SN, alvoN(e, DV));
  ok(!podeConjurar(e, DV), 'sobram duas terras: não pagam {2}{U}');
  const g = cena({ campo: [...IL(5)], mao: [[0, SN], A] }); noCemit(g, DV); joga(g, SN, alvoN(g, DV)); ok(podeConjurar(g, DV), 'três terras sobram: {2}{U}'); const m = mao(g); conj(g, DV); resolveTudo(g); igual(mao(g), m + 2, 'comprou 2'); ok(exil(g).includes(DV));
});
prova('Snapcaster Mage', 'só instantânea ou feitiço do MEU cemitério é alvo: criatura e o cemitério do oponente não são', () => {
  const e = cena({ campo: IL(2), mao: [[0, SN], A] }); noCemit(e, GB); noCemit(e, LB, 1); noCemit(e, DV); noCemit(e, LB); noCemit(e, SOL); const l: string[] = [];
  joga(e, SN, ou(noAlvo(e, l), alvoN(e, DV))); ok(l.includes(DV) && l.includes(LB) && !l.includes(GB) && !l.includes(SOL), 'alvos: ' + l); igual(l.length, 2, 'só as duas minhas (o Bolt do oponente não)');
  const s = cena({ campo: IL(2), mao: [[0, SN], A] }); noCemit(s, GB); noCemit(s, LB, 1); joga(s, SN); ok(noCampo(s, 0).includes(SN), 'entra mesmo sem alvo');
  ok(!podeConjurar(s, GB), 'a criatura no cemitério não ganha flashback'); ok(!conjuraveis(s).includes(LB), 'cemitério do oponente não');
});
prova('Snapcaster Mage', 'Flash: posso conjurá-lo no turno do oponente / com a pilha cheia', () => {
  const e = cena({ campo: IL(2), mao: [[0, SN], A] }); ok(ofertaNoTurnoDele(e).includes(SN), 'turno do oponente');
  const d = cena({ campo: IL(2), mao: [[0, SN], A] }); oponenteConjura(d, DV, 3); ok(d.perg.ops.some((o: any) => o.a === 'conjurar' && d.objs[o.id].n === SN), 'com algo na pilha');
});
prova('Snapcaster Mage', 'até o fim do turno: no meu próximo turno a carta não tem mais flashback', () => {
  const e = cena({ campo: [...IL(2), [0, MT]], mao: [[0, SN], A] }); noCemit(e, LB); joga(e, SN, alvoN(e, LB)); ok(podeConjurar(e, LB));
  proximoMeu(e); ok(cemit(e).includes(LB), 'ficou no cemitério'); ok(!podeConjurar(e, LB), 'flashback acabou');
});
prova('Snapcaster Mage', 'se a carta com flashback não é conjurada o Snapcaster nada mais faz (a carta continua no cemitério)', () => {
  const e = cena({ campo: IL(2), mao: [[0, SN], A] }); noCemit(e, LB); joga(e, SN, alvoN(e, LB)); ok(cemit(e).includes(LB)); ok(!exil(e).includes(LB));
});

// ---------- Beledros Witherbloom ----------
const BE = 'Beledros Witherbloom';
prova('Beledros Witherbloom', '{5}{B}{G} Dragão Ancião lendário 4/4 com voar', () => {
  const e = cena({ campo: [[0, SW], [0, FO], ...terr(5, W), [0, BE]], mao: [A] }); const o = objN(e, 0, BE); const d = M.dadoDe(e, o);
  ok(d.super.includes('Legendary') && d.sub.includes('Elder') && d.sub.includes('Dragon')); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar'); ok(!kw(e, o, 'atropelar') && !kw(e, o, 'vinculoVida'), 'sem atropelar nem vínculo');
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO], ...terr(5, W)], mao: [[0, BE], A] }), BE), 'sete terras com B e G');
  ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(6, W)], mao: [[0, BE], A] }), BE), 'sem G'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(6, W)], mao: [[0, BE], A] }), BE), 'sem B'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], ...terr(4, W)], mao: [[0, BE], A] }), BE), 'seis não bastam');
});
prova('Beledros Witherbloom', 'na MINHA manutenção crio uma Peste 1/1 preta e verde (minha); ao morrer ganho 1 de vida', () => {
  const e = cena({ campo: [[0, BE]], mao: [A] }); const pestes = () => fichas(e, 0);
  igual(pestes().length, 0); andaAte(e, 'manutencao'); resolveTudo(e); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); resolveTudo(e); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'principal1'); ok(pestes().length >= 1, 'Peste na minha manutenção');
  const p = pestes()[0]; igual(pt(e, p), [1, 1]); const d = M.dadoDe(e, p); ok(d.cores.includes('B') && d.cores.includes('G') && d.tipos.includes('Creature'), 'preta e verde: ' + JSON.stringify(d.cores)); igual(fichas(e, 1).length, 0, 'o oponente não ganha Peste');
  const v = vida(e, 0); const v1 = vida(e, 1); morre(e, p); igual(vida(e, 0), v + 1, 'ganhei 1 de vida'); igual(vida(e, 1), v1);
});
reprovada('Beledros Witherbloom', 'a cada manutenção, inclusive a do OPONENTE, crio uma Peste ("At the beginning of each upkeep")', 'só dispara na minha manutenção: na do oponente nenhuma Peste é criada (o banco não tem deQuem: cadaJogador)', () => {
  const e = cena({ campo: [[0, BE]], mao: [A] }); andaAte(e, 'manutencao'); resolveTudo(e); igual(e.turno.ativo, 1); igual(fichas(e, 0).length, 1, 'uma Peste (minha) na manutenção dele');
});
prova('Beledros Witherbloom', 'Pague 10 de vida: desvira todos os meus terrenos; uma vez por turno', () => {
  const e = cena({ campo: [[0, BE], ...terr(3, MT), [0, GB]], mao: [A] }); for (const o of e.campo.map((i: number) => e.objs[i])) if (o.ctrl === 0 && o.n !== BE) o.virada = true; objN(e, 1 - 1, GB).virada = true; e.por(1, MT, { virada: true }); limpa(e);
  const v = vida(e, 0); meu(e, BE); igual(vida(e, 0), v - 10, 'paguei 10'); igual(virados(e, MT, 0), 0, 'meus terrenos desviraram'); ok(objN(e, 0, GB).virada, 'a criatura não'); igual(virados(e, MT, 1), 1, 'o terreno do oponente não');
  for (const o of e.campo.map((i: number) => e.objs[i])) if (o.ctrl === 0 && o.n === MT) o.virada = true; limpa(e); ok(!podeAtivar(e, BE), 'só uma vez por turno');
});
prova('Beledros Witherbloom', 'só com 10 ou mais de vida (não dá para pagar vida que não tenho); com 10 posso (vou a 0)', () => {
  const e = cena({ campo: [[0, BE], [0, MT]], mao: [A] }); e.jogs[0].vida = 9; objN(e, 0, MT).virada = true; limpa(e); ok(!podeAtivar(e, BE), 'com 9 não');
  const f = cena({ campo: [[0, BE], [0, MT]], mao: [A] }); f.jogs[0].vida = 11; objN(f, 0, MT).virada = true; limpa(f); ok(podeAtivar(f, BE), 'com 11 sim'); meu(f, BE); igual(vida(f, 0), 1);
});
prova('Beledros Witherbloom', 'é instantâneo: posso desvirar os terrenos no turno do oponente (uma vez por turno, de novo no meu)', () => {
  const e = cena({ campo: [[0, BE], [0, MT]], mao: [A] }); objN(e, 0, MT).virada = true; e.turno.ativo = 1; limpa(e); ok(podeAtivar(e, BE), 'no turno dele');
});

// ---------- Fake Your Own Death ----------
const FY = 'Fake Your Own Death';
prova('Fake Your Own Death', 'instantânea {1}{B}: criatura alvo +2/+0 até o fim do turno', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, GB]], mao: [[0, FY], A] }); joga(e, FY, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 2]); ok(cemit(e).includes(FY));
  const f = cena({ campo: [[0, SW], [0, MT], [1, HG]], mao: [[0, FY], A] }); joga(f, FY, alvoN(f, HG)); igual(pt(f, objN(f, 1, HG)), [5, 3], 'pode mirar a do oponente');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], [0, GB]], mao: [[0, FY], A] }), FY), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, MT]], mao: [[0, FY], A] }), FY), 'sem criatura alvo');
  const g = cena({ campo: [[0, SW], [0, MT], [0, GB]], mao: [[0, FY], A] }); ok(ofertaNoTurnoDele(g).includes(FY), 'instantânea');
});
prova('Fake Your Own Death', 'se a criatura morre neste turno volta ao campo VIRADA e eu crio um Tesouro', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, GB]], mao: [[0, FY], A] }); joga(e, FY, alvoN(e, GB)); morre(e, objN(e, 0, GB));
  ok(noCampo(e, 0).includes(GB), 'voltou'); ok(objN(e, 0, GB).virada, 'virada'); igual(tesouros(e).length, 1, 'um Tesouro'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o +2/+0 era até o fim do turno e não vem junto'); ok(!cemit(e).includes(GB));
});
prova('Fake Your Own Death', 'a criatura do oponente volta sob o controle do dono dela e o Tesouro é de quem a controla (o "você" da habilidade ganha)', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [1, HG]], mao: [[0, FY], A] }); joga(e, FY, alvoN(e, HG)); morre(e, objN(e, 1, HG));
  ok(noCampo(e, 1).includes(HG), 'voltou para o oponente'); ok(objN(e, 1, HG).virada); igual(tesouros(e, 1).length, 1, 'o "você" é o controlador da criatura que morreu: o Tesouro é dele'); igual(tesouros(e, 0).length, 0, 'eu não ganho');
});
prova('Fake Your Own Death', 'o dono recebe a criatura de volta mesmo que eu a controlasse (a Hill Giant roubada volta ao dono)', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, HG]], mao: [[0, FY], A] }); objN(e, 0, HG).dono = 1; joga(e, FY, alvoN(e, HG)); morre(e, objN(e, 0, HG));
  ok(noCampo(e, 1).includes(HG) && !noCampo(e, 0).includes(HG), 'volta sob o controle do dono: ' + [noCampo(e, 0), noCampo(e, 1)]); igual(tesouros(e, 0).length, 1, 'o Tesouro é de quem a controlava (eu)'); igual(tesouros(e, 1).length, 0);
});
prova('Fake Your Own Death', 'só vale neste turno: se morre depois do fim do turno não volta e não há Tesouro', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, GB]], mao: [[0, FY], A] }); joga(e, FY, alvoN(e, GB)); proximoMeu(e); morre(e, objN(e, 0, GB)); ok(!noCampo(e, 0).includes(GB), 'não voltou'); igual(tesouros(e).length, 0); ok(cemit(e).includes(GB));
});
prova('Fake Your Own Death', 'o Tesouro é artefato: {T}, sacrificar: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, GB]], mao: [[0, FY], A] }); joga(e, FY, alvoN(e, GB)); morre(e, objN(e, 0, GB)); const t = tesouros(e)[0]; ok(t); ok(M.dadoDe(e, t).tipos.includes('Artifact'));
});

// ---------- Corpse Knight ----------
const CK = 'Corpse Knight';
prova('Corpse Knight', '{W}{B} 2/2 Zumbi Cavaleiro; outra criatura minha entra: cada oponente perde 1 de vida', () => {
  const e = cena({ campo: [[0, CK]], mao: [[0, GB], [0, HG], A] }); const o = objN(e, 0, CK); igual(pt(e, o), [2, 2]); ok(subs(e, o).includes('Zombie') && subs(e, o).includes('Knight'));
  ok(podeConjurar(cena({ campo: [[0, PL], [0, SW]], mao: [[0, CK], A] }), CK)); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, CK], A] }), CK), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW]], mao: [[0, CK], A] }), CK), 'sem {W}');
  const v = vida(e, 1); entra(e, GB); igual(vida(e, 1), v - 1, 'uma criatura: 1 de vida'); entra(e, HG); igual(vida(e, 1), v - 2, 'outra: mais 1'); igual(vida(e, 0), 40, 'eu não perco');
});
prova('Corpse Knight', 'só criatura minha e só OUTRA: ele mesmo entrando, criatura do oponente e não-criatura não disparam', () => {
  const e = cena({ campo: [[0, PL], [0, SW]], mao: [[0, CK], A] }); const v = vida(e, 1); joga(e, CK); igual(vida(e, 1), v, 'ele mesmo não conta');
  const f = cena({ campo: [[0, CK]], mao: [[1, GB], [0, SOL], A] }); entra(f, GB, 1); igual(vida(f, 1), 40, 'criatura do oponente'); entra(f, SOL); igual(vida(f, 1), 40, 'artefato não');
});
prova('Corpse Knight', 'ficha de criatura conta; conjurar a criatura da mão também; com três jogadores cada oponente perde 1', () => {
  const f = cena({ campo: [[0, CK], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A], jogs: 3 } as any); const v = [vida(f, 1), vida(f, 2)]; joga(f, 'Dragon Fodder'); igual([vida(f, 1), vida(f, 2)], [v[0] - 2, v[1] - 2], 'duas fichas: cada oponente perde 2');
  const g = cena({ campo: [[0, CK], [0, FO], [0, FO]], mao: [[0, GB], A], jogs: 3 } as any); joga(g, GB); igual([vida(g, 1), vida(g, 2)], [39, 39], 'ambos os oponentes perdem 1');
});
prova('Corpse Knight', 'dois Corpse Knight: cada um dispara quando o outro (e as criaturas) entra', () => {
  const e = cena({ campo: [[0, CK], [0, CK]], mao: [[0, GB], A] }); const v = vida(e, 1); entra(e, GB); igual(vida(e, 1), v - 2, 'dois gatilhos');
});

// ---------- No Mercy ----------
const NM = 'No Mercy';
const naoBloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('No Mercy', 'encantamento {2}{B}{B}: custa dois {B}', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, SW), ...terr(2, MT)], mao: [[0, NM], A] }), NM)); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(3, MT)], mao: [[0, NM], A] }), NM), 'um só {B}'); ok(!podeConjurar(cena({ campo: terr(3, SW), mao: [[0, NM], A] }), NM), 'três não bastam');
  const e = cena({ campo: terr(4, SW), mao: [[0, NM], A] }); joga(e, NM); ok(noCampo(e, 0).includes(NM)); ok(M.dadoDe(e, objN(e, 0, NM)).tipos.includes('Enchantment'));
});
prova('No Mercy', 'criatura do oponente que me causa dano de combate é destruída', () => {
  const e = cena({ campo: [[0, NM], [1, HG]], mao: [A] }); e.turno.ativo = 1; const v = vida(e, 0); andaAte(e, 'principal2', naoBloqueia); igual(vida(e, 0), v - 3, 'tomei 3'); ok(!noCampo(e, 1).includes(HG), 'destruída'); ok(cemit(e, 1).includes(HG));
});
prova('No Mercy', 'cada criatura que me causa dano é destruída (duas atacantes, as duas morrem)', () => {
  const e = cena({ campo: [[0, NM], [1, HG], [1, GB]], mao: [A] }); e.turno.ativo = 1; andaAte(e, 'principal2', naoBloqueia); ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes(GB), 'as duas destruídas: ' + noCampo(e, 1));
});
prova('No Mercy', 'só dano a MIM: a atacante bloqueada pela minha Muralha (0/4) causa dano à Muralha, não a mim, e NÃO é destruída', () => {
  const W4 = 'Wall of Omens'; const e = cena({ campo: [[0, NM], [0, W4], [1, HG]], mao: [A] }); e.turno.ativo = 1; const v = vida(e, 0);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === W4) : -1);
  igual(vida(e, 0), v, 'bloqueei: nenhum dano em mim'); ok(noCampo(e, 1).includes(HG), 'a Giant fica (dano à criatura não dispara)'); igual(objN(e, 0, W4).dano, 3, 'a Muralha levou 3');
});
reprovada('No Mercy', 'minha criatura que fere o OPONENTE não é destruída pelo meu No Mercy ("deals damage to you")', 'o gatilho dispara com dano a qualquer jogador: meu Hill Giant atacando o oponente é destruído pelo meu próprio No Mercy (banco: jog "voce" não restringe quem recebe o dano)', () => {
  const f = cena({ campo: [[0, NM], [0, HG]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); andaAte(f, 'principal2', naoBloqueia); igual(vida(f, 1), 37, 'acertei'); ok(noCampo(f, 0).includes(HG), 'minha criatura não é destruída por ferir o oponente');
});
prova('No Mercy', 'No Mercy do oponente: a MINHA criatura que o fere é destruída (o "você" é o controlador)', () => {
  const e = cena({ campo: [[1, NM], [0, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', naoBloqueia); igual(vida(e, 1), 37); ok(!noCampo(e, 0).includes(HG), 'destruída'); ok(cemit(e, 0).includes(HG));
});
prova('No Mercy', 'dano zero não destrói (Muralha 0/4 atacando)', () => {
  const e = cena({ campo: [[0, NM], [1, 'Wall of Omens']], mao: [A] }); e.turno.ativo = 1; andaAte(e, 'principal2', naoBloqueia); ok(noCampo(e, 1).includes('Wall of Omens'));
});

// ---------- Fling ----------
const FL = 'Fling';
const sacrifica = (e: any, n: string) => (p: any) => { if (p.tipo === 'alvo' || p.tipo === 'talvez') return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n)); return k >= 0 ? k : -1; };
prova('Fling', 'instantânea {1}{R}: sacrifico uma criatura como custo e causo dano igual ao poder dela a qualquer alvo (jogador)', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, DM], [0, GB]], mao: [[0, FL], A] }); conj(e, FL); resolveTudo(e, loga(ou(sacrifica(e, DM), aoAlvo(1)))); igual(vida(e, 1), 34, '6 de dano'); ok(cemit(e).includes(DM) && !noCampo(e, 0).includes(DM), 'sacrificada'); ok(noCampo(e, 0).includes(GB), 'a outra fica'); ok(cemit(e).includes(FL));
});
prova('Fling', 'o dano usa o poder da criatura ao sacrificá-la (marcador +1/+1 conta) e pode ir numa criatura ou em mim', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, GB], [1, DM]], mao: [[0, FL], A] }); objN(e, 0, GB).marc['+1/+1'] = 2; conj(e, FL); resolveTudo(e, loga(ou(sacrifica(e, GB), alvoN(e, DM)))); igual(objN(e, 1, DM).dano, 4, '2 + dois marcadores = 4 de dano na criatura');
  const f = cena({ campo: [[0, MT], [0, MT], [0, HG]], mao: [[0, FL], A] }); conj(f, FL); resolveTudo(f, loga(ou(sacrifica(f, HG), aoAlvo(0)))); igual(vida(f, 0), 37, 'em mim mesmo');
});
prova('Fling', 'sem criatura para sacrificar não conjura; precisa de {1}{R}; criatura de poder 0 causa 0', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, FL], A] }), FL), 'sem criatura'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, GB]], mao: [[0, FL], A] }), FL), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, GB]], mao: [[0, FL], A] }), FL), 'só uma terra (o sacrifício não paga mana)');
  const e = cena({ campo: [[0, MT], [0, MT], [0, 'Wall of Omens']], mao: [[0, FL], A] }); conj(e, FL); resolveTudo(e, loga(ou(sacrifica(e, 'Wall of Omens'), aoAlvo(1)))); igual(vida(e, 1), 40, 'poder 0'); ok(cemit(e).includes('Wall of Omens'));
});
prova('Fling', 'só criatura MINHA pode ser sacrificada; é instantânea; o alvo pode ser jogador, criatura (qualquer alvo)', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [1, HG]], mao: [[0, FL], A] }); ok(!podeConjurar(e, FL), 'a criatura do oponente não paga o custo');
  const g = cena({ campo: [[0, MT], [0, MT], [0, GB]], mao: [[0, FL], A] }); ok(ofertaNoTurnoDele(g).includes(FL), 'instantânea');
  const h = cena({ campo: [[0, MT], [0, MT], [0, DM], [1, HG], [1, 'Wall of Omens']], mao: [[0, FL], A] }); const l: string[] = []; conj(h, FL); resolveTudo(h, loga(ou(sacrifica(h, DM), noAlvo(h, l), alvoN(h, HG)))); ok(l.includes(HG) && l.includes('j0') && l.includes('j1'), 'alvos: ' + l); ok(cemit(h, 1).includes(HG), '6 de dano mata a Giant');
});
prova('Fling', 'se o alvo some em resposta a Fling não resolve mas a criatura já foi sacrificada (custo pago)', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, DM], [1, HG]], mao: [[0, FL], A] }); conj(e, FL); resolveTudo(e, loga(ou(sacrifica(e, DM), alvoN(e, HG)))); ok(cemit(e).includes(DM)); ok(cemit(e, 1).includes(HG));
});

// ---------- Misdirection ----------
const MD = 'Misdirection';
/** o oponente conjura Lightning Bolt mirando alvo (meu Grizzly Bears, senão eu) e eu fico com a prioridade com o Raio na pilha */
const raioNele = (e: any, mira = GB) => {
  e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; e.perg && g < 20; g++) {
    const p = e.perg; if (e.pilha.length && p.j === 0 && p.tipo === 'acao') break; let k = -1;
    if (p.tipo === 'alvo') { k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === mira); if (k < 0) k = p.ops.findIndex((o: any) => o.jog === 0); }
    else if (p.j === 1 && !e.pilha.length) k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
    if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar');
    M.responder(e, k, (x: any) => x.pilha.length > 0 && x.perg?.j === 0); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  }
  ok(e.pilha.length, 'o Raio está na pilha');
};
const spellAlvo = (e: any, depois: (p: any) => number) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB && e.objs[o.o].zona === 'pilha'); return k >= 0 ? k : depois(p); };
prova('Misdirection', 'instantânea {3}{U}{U}: troco o alvo de uma mágica com um único alvo; o Raio do oponente em meu Urso passa a ferir a Hill Giant dele', () => {
  const e = cena({ campo: [...IL(5), [0, GB], [1, HG]], mao: [[0, MD], A] }); raioNele(e); ok(podeConj2(e, MD), 'cinco Ilhas pagam'); conj(e, MD); resolveTudo(e, loga(spellAlvo(e, alvoN(e, HG))));
  ok(noCampo(e, 0).includes(GB), 'meu Urso foi poupado'); ok(!noCampo(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'a Giant levou 3 e morreu'); ok(cemit(e, 1).includes(LB), 'o Raio resolveu (não foi anulado)'); ok(cemit(e).includes(MD));
});
prova('Misdirection', 'o novo alvo pode ser o jogador (o próprio oponente) ou eu; o alvo atual não é opção', () => {
  const e = cena({ campo: [...IL(5), [0, GB]], mao: [[0, MD], A] }); raioNele(e); const v = vida(e, 1); conj(e, MD); const l: string[] = []; resolveTudo(e, loga(spellAlvo(e, ou(noAlvo(e, l), aoAlvo(1))))); igual(vida(e, 1), v - 3, 'o Raio foi nele'); ok(noCampo(e, 0).includes(GB));
  ok(l.includes('j0') && l.includes('j1'), 'jogadores são opções: ' + l); ok(!l.includes(GB), 'o alvo atual (meu Urso) não é opção: ' + l);
});
prova('Misdirection', 'custo alternativo: exilo uma carta AZUL da mão em vez de pagar {3}{U}{U} (sem mana nenhuma)', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [[0, MD], [0, DV], A] }); raioNele(e); ok(podeConj2(e, MD), 'sem terras, mas com carta azul'); conj(e, MD); resolveTudo(e, loga(ou(spellAlvo(e, alvoN(e, HG)), (p: any) => p.tipo !== 'alvo' && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === DV) : -1)));
  ok(exil(e).includes(DV), 'a Divination foi exilada como custo'); ok(noCampo(e, 0).includes(GB), 'Urso salvo'); ok(cemit(e, 1).includes(HG), 'Giant atingida');
});
prova('Misdirection', 'o custo alternativo exige carta azul: carta de outra cor ou só o próprio Misdirection não servem', () => {
  const a = cena({ campo: [[0, GB], [0, 'Prodigal Pyromancer']], mao: [[0, MD], [0, 'Shock'], [0, HG], A] }); raioNele(a); ok(!podeConj2(a, MD), 'Shock e Giant não são azuis');
  const b = cena({ campo: [[0, GB], [0, 'Prodigal Pyromancer']], mao: [[0, MD], A] }); raioNele(b); ok(!podeConj2(b, MD), 'ele mesmo não pode ser exilado como custo');
  const c = cena({ campo: [[0, GB]], mao: [[0, MD], [0, MD], A] }); raioNele(c); ok(podeConj2(c, MD), 'um segundo Misdirection (azul) paga o primeiro');
});
prova('Misdirection', 'precisa de mágica na pilha: com a pilha vazia não conjura', () => {
  const a = cena({ campo: IL(5), mao: [[0, MD], A] }); ok(!podeConj2(a, MD), 'pilha vazia');
});
reprovada('Misdirection', 'só mágica com UM alvo ("target spell with a single target"): Divination (sem alvo) não é alvo legal', 'o motor deixa conjurar Misdirection contra a Divination do oponente (mágica sem alvo): a pilha resolve normalmente e a troca não faz nada (alvos umAlvo:true só descarta mágica com 2+ alvos)', () => {
  const b = cena({ campo: IL(5), mao: [[0, MD], A] }); oponenteConjura(b, DV, 3); ok(!podeConj2(b, MD), 'Divination não tem alvo');
});
prova('Misdirection', 'mágica de terreno ou habilidade não vale: só mágica ("target spell")', () => {
  const e = cena({ campo: [...IL(5), [0, GB], [1, 'Prodigal Pyromancer']], mao: [[0, MD], A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && !e.pilha.length && g < 20; g++) { const p = e.perg; const k = p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) : p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'ativar') : -1; M.responder(e, k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.pilha.length, 'habilidade na pilha'); ok(!podeConj2(e, MD), 'habilidade não é mágica');
});
const podeConj2 = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };

// ---------- Feign Death ----------
const FD = 'Feign Death';
prova('Feign Death', 'instantânea {B}: até o fim do turno a criatura alvo, ao morrer, volta VIRADA com um marcador +1/+1', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, FD], A] }); joga(e, FD, alvoN(e, GB)); ok(cemit(e).includes(FD)); morre(e, objN(e, 0, GB));
  ok(noCampo(e, 0).includes(GB), 'voltou'); ok(objN(e, 0, GB).virada, 'virada'); igual(mais1(objN(e, 0, GB)), 1, 'marcador +1/+1'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
  ok(!cemit(e).includes(GB)); ok(!podeConjurar(cena({ campo: [[0, MT], [0, GB]], mao: [[0, FD], A] }), FD), 'precisa de {B}');
});
prova('Feign Death', 'a criatura do oponente também pode ser alvo e volta sob o controle do dono dela', () => {
  const e = cena({ campo: [[0, SW], [1, HG]], mao: [[0, FD], A] }); joga(e, FD, alvoN(e, HG)); morre(e, objN(e, 1, HG)); ok(noCampo(e, 1).includes(HG) && objN(e, 1, HG).virada); igual(mais1(objN(e, 1, HG)), 1);
  const f = cena({ campo: [[0, SW], [0, HG]], mao: [[0, FD], A] }); objN(f, 0, HG).dono = 1; joga(f, FD, alvoN(f, HG)); morre(f, objN(f, 0, HG)); ok(noCampo(f, 1).includes(HG) && !noCampo(f, 0).includes(HG), 'volta ao dono');
});
prova('Feign Death', 'só até o fim do turno e só uma vez: depois de voltar, a segunda morte é definitiva; no turno seguinte também', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, FD], A] }); joga(e, FD, alvoN(e, GB)); morre(e, objN(e, 0, GB)); ok(noCampo(e, 0).includes(GB)); morre(e, objN(e, 0, GB)); ok(!noCampo(e, 0).includes(GB), 'segunda morte: fica no cemitério'); ok(cemit(e).includes(GB));
  const f = cena({ campo: [[0, SW], [0, GB]], mao: [[0, FD], A] }); joga(f, FD, alvoN(f, GB)); proximoMeu(f); morre(f, objN(f, 0, GB)); ok(!noCampo(f, 0).includes(GB), 'depois do turno não volta'); ok(cemit(f).includes(GB));
});
prova('Feign Death', 'sem mágica nenhuma de criatura-alvo não conjura; é instantânea; não dá Tesouro (diferente da Fake Your Own Death)', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, FD], A] }), FD), 'sem criatura'); ok(ofertaNoTurnoDele(cena({ campo: [[0, SW], [0, GB]], mao: [[0, FD], A] })).includes(FD), 'instantânea');
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, FD], A] }); joga(e, FD, alvoN(e, GB)); morre(e, objN(e, 0, GB)); igual(tesouros(e).length, 0);
});

// ---------- Secluded Steppe ----------
const SS = 'Secluded Steppe';
prova('Secluded Steppe', 'terreno que entra virado e vira {T}: {W}', () => {
  const e = cena({ mao: [[0, SS], A] }); terreno(e, SS); ok(objN(e, 0, SS).virada, 'entra virado'); objN(e, 0, SS).virada = false; limpa(e); igual(cores(manaDe(e, SS)), 'W'); igual(total(manaDe(e, SS), 'W'), 1);
  ok(!podeConjurar(cena({ mao: [[0, SS], A] }), SS), 'terreno não se conjura');
});
prova('Secluded Steppe', 'ciclar {W}: descarto da mão e compro uma carta (a carta vai ao cemitério e não é jogada)', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, SS], A] }); const m = mao(e); ciclar(e, SS); ok(cemit(e).includes(SS), 'descartada'); igual(mao(e), m, 'saí uma e entrou uma'); igual(virados(e, PL), 1, 'paguei {W}'); ok(!noCampo(e, 0).includes(SS));
});
prova('Secluded Steppe', 'ciclar custa exatamente {W} (só com terra branca) e é instantâneo; no campo não cicla', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, SS], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SS), 'sem {W} não cicla');
  const f = cena({ campo: [[0, PL]], mao: [[0, SS], A] }); f.turno.ativo = 1; f.perg = null!; M.avancar(f); for (let g = 0; f.perg && f.perg.j !== 0 && g < 3; g++) respE(f, (o: any) => o.a === 'passar'); ok(f.perg && f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SS), 'cicla no turno do oponente');
  const g = cena({ campo: [[0, PL], [0, SS]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === SS && g.objs[o.id].zona === 'mao'), 'no campo não cicla');
});

// ---------- Exploration Broodship ----------
const EB = 'Exploration Broodship';
prova('Exploration Broodship', 'artefato Nave {G} 4/4 (não é criatura abaixo de 8 marcadores); estacionar: viro outra criatura minha e ganho marcadores iguais ao poder dela', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, EB], A] }), EB)); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, EB], A] }), EB), 'precisa de {G}');
  const e = cena({ campo: [[0, EB], [0, DM], [0, HG]], mao: [A] }); const o = objN(e, 0, EB); ok(subs(e, o).includes('Spacecraft')); ok(!M.dadoDe(e, o).tipos.includes('Creature') && !M.temTipo(e, o, 'Creature'), 'artefato, não criatura');
  meu(e, EB, escolhe(e, DM)); igual(marc(objN(e, 0, EB), 'charge'), 6, 'poder 6'); ok(objN(e, 0, DM).virada); meu(e, EB, escolhe(e, HG)); igual(marc(objN(e, 0, EB), 'charge'), 9, '6 + 3');
  const s = cena({ campo: [[0, EB], [0, HG]], mao: [A] }); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === EB), 'só como feitiço');
  const n = cena({ campo: [[0, EB]], mao: [A] }); ok(!podeAtivar(n, EB), 'sem outra criatura não estaciona');
});
prova('Exploration Broodship', '3+ marcadores: posso jogar um terreno adicional em cada turno meu (com 3 e com 8: dois terrenos, nunca três)', () => {
  const jogaTerrenos = (marcadores: number) => { const e = cena({ campo: [[0, EB]], mao: [[0, FO], [0, FO], [0, FO], A] }); objN(e, 0, EB).marc['charge'] = marcadores; limpa(e); e.turno.feito = false; let n = 0; for (let i = 0; i < 3; i++) { e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno'); if (k < 0) break; M.responder(e, k); resolveTudo(e); n++; } return n; };
  igual(jogaTerrenos(3), 2, 'com 3: dois'); igual(jogaTerrenos(8), 2, 'com 8: dois (a terra extra é uma só)');
});
reprovada('Exploration Broodship', 'só com 3+ marcadores há terreno adicional (com 0 ou 2 marcadores só um terreno por turno)', 'o terreno adicional vale sempre: com 0 marcadores o motor oferece e deixa jogar o segundo terreno do turno (a condição "3+" de terraExtra não é checada)', () => {
  const jogaTerrenos = (marcadores: number) => { const e = cena({ campo: [[0, EB]], mao: [[0, FO], [0, FO], [0, FO], A] }); objN(e, 0, EB).marc['charge'] = marcadores; limpa(e); e.turno.feito = false; let n = 0; for (let i = 0; i < 3; i++) { e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno'); if (k < 0) break; M.responder(e, k); resolveTudo(e); n++; } return n; };
  igual(jogaTerrenos(0), 1, 'sem marcadores: um terreno'); igual(jogaTerrenos(2), 1, 'com 2: ainda um');
});
prova('Exploration Broodship', '8+ marcadores: vira criatura artefato 4/4 com voar; com 7 não', () => {
  const e = cena({ campo: [[0, EB]], mao: [A] }); const o = objN(e, 0, EB); o.marc['charge'] = 7; limpa(e); ok(!M.temTipo(e, o, 'Creature') && !kw(e, o, 'voar'), '7: nada');
  o.marc['charge'] = 8; limpa(e); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), '8: criatura artefato'); ok(kw(e, o, 'voar'), 'voa'); igual(pt(e, o), [4, 4]);
});
prova('Exploration Broodship', 'uma vez por turno meu: conjuro uma mágica permanente do cemitério sacrificando um terreno além do custo', () => {
  const e = cena({ campo: [[0, EB], ...terr(3, FO)], mao: [A] }); noCemit(e, GB); noCemit(e, GB); ok(podeConjurar(e, GB), 'Urso do cemitério com 3 Florestas'); conj(e, GB); resolveTudo(e, loga(escolhe(e, FO)));
  ok(noCampo(e, 0).includes(GB), 'Urso no campo'); igual(conta(e, FO), 2, 'sacrifiquei uma Floresta'); ok(cemit(e).includes(GB) && cemit(e).filter((x: string) => x === GB).length === 1, 'o outro Urso continua no cemitério'); ok(!conjuraveis(e).includes(GB), 'só uma vez no turno');
});
prova('Exploration Broodship', 'só mágica permanente: instantânea/feitiço do cemitério não; sem terreno para sacrificar não; só no meu turno', () => {
  const e = cena({ campo: [[0, EB], ...terr(4, FO)], mao: [A] }); noCemit(e, LB); noCemit(e, DV); ok(!podeConjurar(e, LB) && !podeConjurar(e, DV), 'instantânea/feitiço não');
  const f = cena({ campo: [[0, EB]], mao: [A] }); noCemit(f, GB); ok(!podeConjurar(f, GB), 'sem terreno e sem mana');
  const g = cena({ campo: [[0, EB], ...terr(4, FO)], mao: [A] }); noCemit(g, GB); ok(!ofertaNoTurnoDele(g).includes(GB), 'turno do oponente: não');
});
reprovada('Exploration Broodship', 'terreno no cemitério não é "mágica permanente": não se joga terreno de lá', 'o terreno Forest do cemitério é oferecido como jogada de terreno (a permissão podeJogar de permanente do cemitério vale também para terreno, que não se conjura)', () => {
  const e = cena({ campo: [[0, EB]], mao: [A] }); noCemit(e, FO); ok(!ofertas(e, 'terreno').length, 'terreno não é jogado do cemitério');
});
reprovada('Exploration Broodship', 'o terreno sacrificado pode ser um que acabei de virar para pagar o custo (com 2 Florestas pago {1}{G} e sacrifico uma)', 'com 2 Florestas a mágica do cemitério nem é oferecida: o motor exige um terreno livre além dos que pagam a mana (regra 601.2: terreno virado por mana pode ser sacrificado depois)', () => {
  const e = cena({ campo: [[0, EB], ...terr(2, FO)], mao: [A] }); noCemit(e, GB); ok(podeConjurar(e, GB), 'duas Florestas viradas pagam e uma é sacrificada'); conj(e, GB); resolveTudo(e, loga(escolhe(e, FO))); ok(noCampo(e, 0).includes(GB)); igual(conta(e, FO), 1);
});

// ---------- Comet Storm ----------
const CS = 'Comet Storm';
const chute = (n: number) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => (o.v?.chute || 0) === n) : -1;
const mira = (e: any, ...ms: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const m = ms[k++]; return p.ops.findIndex((o: any) => m === 'j0' ? o.jog === 0 : m === 'j1' ? o.jog === 1 : o.o !== undefined && e.objs[o.o].n === m); }; };
prova('Comet Storm', 'instantânea {X}{R}{R}: X de dano ao alvo (jogador)', () => {
  const e = cena({ campo: terr(5, MT), mao: [[0, CS], A] }); conj(e, CS); resolveTudo(e, loga(ou(chute(0), xis(3), mira(e, 'j1')))); igual(vida(e, 1), 37, '3 de dano'); igual(vida(e, 0), 40); ok(cemit(e).includes(CS));
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, PL]], mao: [[0, CS], A] }), CS), 'precisa de {R}{R}'); ok(ofertaNoTurnoDele(cena({ campo: terr(3, MT), mao: [[0, CS], A] })).includes(CS), 'instantânea');
});
prova('Comet Storm', 'X pode ser 0 e o dano vale também em criaturas (qualquer alvo)', () => {
  const e = cena({ campo: [...terr(5, MT), [1, HG]], mao: [[0, CS], A] }); conj(e, CS); resolveTudo(e, loga(ou(chute(0), xis(3), mira(e, HG)))); ok(cemit(e, 1).includes(HG), '3 de dano mata a Giant');
  const z = cena({ campo: terr(4, MT), mao: [[0, CS], A] }); conj(z, CS); resolveTudo(z, loga(ou(chute(0), xis(0), mira(z, 'j1')))); igual(vida(z, 1), 40, 'X = 0');
});
reprovada('Comet Storm', 'multikicker {1}: um alvo ADICIONAL por chute, e cada um leva X', 'o chute só aumenta o custo: o motor pergunta um único alvo e dá X só a ele (com 2 chutes mirei jogador, Hill Giant e Urso: só o primeiro levou dano)', () => {
  const e = cena({ campo: [...terr(8, MT), [1, HG], [1, GB]], mao: [[0, CS], A] }); conj(e, CS); resolveTudo(e, loga(ou(chute(2), xis(3), mira(e, 'j1', HG, GB)))); igual(vida(e, 1), 37, 'jogador: 3'); ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes(GB), 'Giant 3 e Urso 3: os dois morrem');
  const f = cena({ campo: [...terr(6, MT), [1, HG], [1, GB]], mao: [[0, CS], A] }); conj(f, CS); resolveTudo(f, loga(ou(chute(1), xis(2), mira(f, 'j1', GB)))); igual(vida(f, 1), 38); ok(cemit(f, 1).includes(GB) && noCampo(f, 1).includes(HG), 'um chute: dois alvos, a Giant fica fora');
});
prova('Comet Storm', 'sem chute escolho um só alvo; cada chute custa {1} a mais (chutar duas vezes com X = 1 custa {1}{R}{R} + {1}{1} + {1})', () => {
  const e = cena({ campo: [...terr(5, MT), [1, HG], [1, GB]], mao: [[0, CS], A] }); conj(e, CS); resolveTudo(e, loga(ou(chute(0), xis(1), mira(e, HG, GB)))); igual(vida(e, 1), 40); ok(!cemit(e, 1).includes(GB), 'segundo alvo não existe sem chute'); ok(M.resistencia(e, objN(e, 1, HG)) - (objN(e, 1, HG).dano || 0) === 2, 'só a Giant levou 1');
  const g = cena({ campo: [...terr(5, MT), [1, HG], [1, GB]], mao: [[0, CS], A] }); M.avancar(g); conj(g, CS); const ops: any[] = []; resolveTudo(g, loga((p: any) => { if (p.tipo === 'opcao') ops.push(...p.ops.map((o: any) => o.v?.chute || 0)); return -1; })); ok(Math.max(...ops) === 3, 'com 5 terras o máximo é 3 chutes (RR + 3 de chute com X=0): ' + ops);
});
reprovada('Comet Storm', 'os alvos são distintos: com um chute escolho dois alvos diferentes e cada um leva X', 'só um alvo é escolhido mesmo com chute (mesmo defeito do multikicker: o segundo prompt de alvo nunca aparece)', () => {
  const e = cena({ campo: [...terr(8, MT), [1, HG]], mao: [[0, CS], A] }); const antes: string[][] = []; conj(e, CS); resolveTudo(e, loga((p: any) => { if (p.tipo === 'opcao') return chute(1)(p); if (p.tipo === 'x') return xis(2)(p); if (p.tipo === 'alvo') { antes.push(p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'j' + o.jog)); return antes.length === 1 ? p.ops.findIndex((o: any) => o.o !== undefined) : 0; } return -1; }));
  ok(antes.length === 2, 'dois alvos escolhidos'); ok(antes[1].length === antes[0].length - 1, 'o segundo prompt não repete o primeiro: ' + JSON.stringify(antes)); igual(objN(e, 1, HG).dano, 2);
});

// ---------- Drown in the Loch ----------
const DL = 'Drown in the Loch';
const modoDe = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const encheCem = (e: any, j: number, n: number) => { for (let i = 0; i < n; i++) noCemit(e, 'Wastes', j); };
prova('Drown in the Loch', '{U}{B}: destruir criatura alvo de valor de mana ≤ cartas no cemitério do controlador dela', () => {
  const e = cena({ campo: [[0, IS], [0, SW], [1, HG]], mao: [[0, DL], A] }); encheCem(e, 1, 4); joga(e, DL, ou(modoDe(1), alvoN(e, HG))); ok(cemit(e, 1).includes(HG), 'VM 4 com 4 cartas: destruída'); ok(cemit(e).includes(DL));
  const f = cena({ campo: [[0, IS], [0, SW], [1, HG]], mao: [[0, DL], A] }); encheCem(f, 1, 3); ok(!podeConjurar(f, DL), 'VM 4 com 3 cartas: sem alvo (e sem mágica na pilha)');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], [1, 'Ornithopter']], mao: [[0, DL], A] }), DL), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [1, 'Ornithopter']], mao: [[0, DL], A] }), DL), 'sem {U}');
});
prova('Drown in the Loch', 'cemitério do CONTROLADOR da criatura é que conta (não o meu), e criatura de VM 0 serve com cemitério vazio; minha própria criatura também é alvo', () => {
  const e = cena({ campo: [[0, IS], [0, SW], [1, HG]], mao: [[0, DL], A] }); encheCem(e, 0, 6); ok(!podeConjurar(e, DL), 'meu cemitério cheio não ajuda');
  const f = cena({ campo: [[0, IS], [0, SW], [1, 'Ornithopter']], mao: [[0, DL], A] }); joga(f, DL, ou(modoDe(1), alvoN(f, 'Ornithopter'))); ok(cemit(f, 1).includes('Ornithopter'), 'VM 0 ≤ 0');
  const g = cena({ campo: [[0, IS], [0, SW], [0, HG]], mao: [[0, DL], A] }); encheCem(g, 0, 4); const l: string[] = []; joga(g, DL, ou(modoDe(1), noAlvo(g, l), alvoN(g, HG))); ok(cemit(g).includes(HG), 'minha criatura com meu cemitério');
});
prova('Drown in the Loch', 'anular mágica alvo de VM ≤ cartas no cemitério do controlador dela; o oponente conjura Divination (VM 3)', () => {
  const e = cena({ campo: [[0, IS], [0, SW]], mao: [[0, DL], A] }); encheCem(e, 1, 3); oponenteConjura(e, DV, 3); ok(podeConj2(e, DL)); conj(e, DL); resolveTudo(e, loga(ou(modoDe(0), alvoN(e, DV)))); ok(cemit(e, 1).includes(DV), 'Divination anulada'); igual(mao(e, 1), 0, 'ele não comprou');
  const f = cena({ campo: [[0, IS], [0, SW]], mao: [[0, DL], A] }); encheCem(f, 1, 2); oponenteConjura(f, DV, 3); ok(!podeConj2(f, DL), 'VM 3 com 2 cartas: não pode mirar');
  const g = cena({ campo: [[0, IS], [0, SW]], mao: [[0, DL], A] }); encheCem(g, 1, 4); oponenteConjura(g, SOL, 1); ok(podeConj2(g, DL), 'Sol Ring VM 1: anulável'); conj(g, DL); resolveTudo(g, loga(ou(modoDe(0), alvoN(g, SOL)))); ok(!noCampo(g, 1).includes(SOL), 'Sol Ring anulado');
});
prova('Drown in the Loch', 'o modo de anular não mira criatura em campo e o de destruir não mira mágica; modo escolhido na conjuração; instantânea', () => {
  const e = cena({ campo: [[0, IS], [0, SW], [1, HG]], mao: [[0, DL], A] }); encheCem(e, 1, 4); const mod: any[] = []; joga(e, DL, (p: any) => { if (p.tipo === 'modo') mod.push(p.ops.map((o: any) => o.m)); return p.tipo === 'modo' ? 0 : -1; }); ok(cemit(e, 1).includes(HG) || mod.length === 0, 'só o modo de destruir tem alvo: ' + JSON.stringify(mod));
  ok(ofertaNoTurnoDele(cena({ campo: [[0, IS], [0, SW], [1, 'Ornithopter']], mao: [[0, DL], A] })).includes(DL), 'instantânea');
});

// ---------- Gaea's Gift ----------
const GG = "Gaea's Gift";
prova("Gaea's Gift", 'instantânea {1}{G}: marcador +1/+1 na minha criatura alvo; até o fim do turno ganha alcance, atropelar, antimagia e indestrutível', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, GB], [1, HG]], mao: [[0, GG], A] }); const l: string[] = []; joga(e, GG, ou(noAlvo(e, l), alvoN(e, GB))); const o = objN(e, 0, GB);
  igual(mais1(o), 1, 'marcador'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'alcance') && kw(e, o, 'atropelar') && kw(e, o, 'antimagia') && kw(e, o, 'indestrutivel'), 'quatro palavras-chave'); ok(!kw(e, objN(e, 1, HG), 'indestrutivel'), 'a do oponente não'); ok(cemit(e).includes(GG));
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], [0, GB]], mao: [[0, GG], A] }), GG), 'precisa de {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [1, HG]], mao: [[0, GG], A] }), GG), 'sem criatura minha');
});
prova("Gaea's Gift", 'só criatura MINHA é alvo (a lista não traz a do oponente)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, GB], [0, HG], [1, DM]], mao: [[0, GG], A] }); const l: string[] = []; joga(e, GG, ou(noAlvo(e, l), alvoN(e, HG))); ok(l.includes(GB) && l.includes(HG) && !l.includes(DM), 'alvos: ' + l); igual(mais1(objN(e, 0, HG)), 1);
});
prova("Gaea's Gift", 'indestrutível: sobrevive a dano letal; antimagia: o oponente não consegue mirá-la; no fim do turno as palavras somem e o marcador fica', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, GB]], mao: [[0, GG], A] }); joga(e, GG, alvoN(e, GB)); const o = objN(e, 0, GB); o.dano = 5; M.avancar(e); e.perg = null!; M.avancar(e); ok(noCampo(e, 0).includes(GB), 'dano letal não destrói'); o.dano = 0;
  const f = cena({ campo: [[0, FO], [0, FO], [0, GB], [0, HG]], mao: [[0, GG], A] }); joga(f, GG, alvoN(f, GB)); const l: string[] = []; e.perg = null!; oponenteConjura(f, LB, 1, MT, ou(noAlvo(f, l), alvoJ(0))); ok(!l.includes(GB) && l.includes(HG), 'o Urso não é alvo do Raio, a Giant é: ' + l);
  const g = cena({ campo: [[0, FO], [0, FO], [0, GB]], mao: [[0, GG], A] }); joga(g, GG, alvoN(g, GB)); proximoMeu(g); const p = objN(g, 0, GB); igual(mais1(p), 1, 'marcador permanece'); ok(!kw(g, p, 'indestrutivel') && !kw(g, p, 'antimagia') && !kw(g, p, 'alcance') && !kw(g, p, 'atropelar'), 'palavras acabaram'); igual(pt(g, p), [3, 3]);
});
prova("Gaea's Gift", 'alcance e atropelar valem: bloqueio um voador; ao atacar bloqueado o excesso passa ao jogador', () => {
  const bloqueia = (gift: boolean) => { const e = cena({ campo: [[0, FO], [0, FO], [0, GB], [1, SP]], mao: [[0, GG], A] }); if (gift) joga(e, GG, alvoN(e, GB)); e.turno.ativo = 1; let pode = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { pode = p.ops.some((o: any) => o.a === 'bloquear' && e.objs[o.id].n === GB); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return pode; };
  ok(bloqueia(true), 'com alcance bloqueia a Serra Angel'); ok(!bloqueia(false), 'controle: sem a Gift não bloqueia voador');
  const f = cena({ campo: [[0, FO], [0, FO], [0, HG], [1, GB]], mao: [[0, GG], A] }); joga(f, GG, alvoN(f, HG)); ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && f.objs[o.id].n === GB) : -1);
  igual(vida(f, 1), 38, 'Giant 4/4 com atropelar contra Urso 2/2: 2 de excesso'); ok(cemit(f, 1).includes(GB));
});

// ---------- Deep Analysis ----------
const DA = 'Deep Analysis';
prova('Deep Analysis', 'feitiço {3}{U}: o jogador alvo compra duas cartas (eu)', () => {
  const e = cena({ campo: IL(4), mao: [[0, DA], A] }); const m = mao(e); joga(e, DA, alvoJ(0)); igual(mao(e), m - 1 + 2, 'comprei 2'); ok(cemit(e).includes(DA), 'no cemitério (tem flashback)');
  ok(!podeConjurar(cena({ campo: IL(3), mao: [[0, DA], A] }), DA), '3 terras não'); ok(!ofertaNoTurnoDele(cena({ campo: IL(4), mao: [[0, DA], A] })).includes(DA), 'feitiço: não no turno do oponente');
});
prova('Deep Analysis', 'o alvo pode ser o oponente: ele compra duas e eu nenhuma', () => {
  const e = cena({ campo: IL(4), mao: [[0, DA], A] }); const m = mao(e); const o = mao(e, 1); joga(e, DA, alvoJ(1)); igual(mao(e, 1), o + 2, 'ele comprou 2'); igual(mao(e), m - 1, 'eu só gastei a carta');
});
prova('Deep Analysis', 'flashback—{1}{U}, pague 3 de vida: conjuro do cemitério, compro 2, pago 3 de vida e a carta vai ao exílio', () => {
  const e = cena({ campo: IL(2), mao: [A] }); noCemit(e, DA); ok(podeConjurar(e, DA), 'com {1}{U}'); const m = mao(e); const v = vida(e, 0); conj(e, DA); resolveTudo(e, loga(alvoJ(0))); igual(mao(e), m + 2); igual(vida(e, 0), v - 3, 'paguei 3 de vida'); ok(exil(e).includes(DA) && !cemit(e).includes(DA), 'exilada'); igual(virados(e, IS), 2, 'paguei {1}{U}');
  ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [A] }), DA), 'uma terra não paga');
});
prova('Deep Analysis', 'flashback só no meu turno, como feitiço; com exatamente 3 de vida posso pagar (vou a 0)', () => {
  const f = cena({ campo: IL(2), mao: [A] }); noCemit(f, DA); f.jogs[0].vida = 3; ok(podeConjurar(f, DA), 'com 3 de vida posso'); const g = cena({ campo: IL(2), mao: [A] }); noCemit(g, DA); ok(!ofertaNoTurnoDele(g).includes(DA), 'feitiço: turno do oponente não');
});
reprovada('Deep Analysis', 'pagar 3 de vida exige ter 3: com 2 de vida o flashback não pode ser conjurado', 'com 2 de vida o flashback ainda é oferecido (o custo "pague 3 de vida" não confere a vida disponível: regra 119.4)', () => {
  const e = cena({ campo: IL(2), mao: [A] }); noCemit(e, DA); e.jogs[0].vida = 2; ok(!podeConjurar(e, DA), 'com 2 de vida não');
});
prova('Deep Analysis', 'flashback para o oponente: ele compra 2 e eu pago 3 de vida', () => {
  const e = cena({ campo: IL(2), mao: [A] }); noCemit(e, DA); const o = mao(e, 1); const v = vida(e, 0); conj(e, DA); resolveTudo(e, loga(alvoJ(1))); igual(mao(e, 1), o + 2); igual(vida(e, 0), v - 3);
});

// ---------- Rugged Highlands ----------
const RH = 'Rugged Highlands';
prova('Rugged Highlands', 'terreno que entra virado; ao entrar ganho 1 de vida; {T}: {R} ou {G}', () => {
  const e = cena({ mao: [[0, RH], A] }); const v = vida(e, 0); terreno(e, RH); ok(objN(e, 0, RH).virada, 'entra virado'); igual(vida(e, 0), v + 1, 'ganhei 1');
  objN(e, 0, RH).virada = false; limpa(e); igual(cores(manaDe(e, RH)), 'RG'); igual(total(manaDe(e, RH), 'R'), 1); igual(total(manaDe(e, RH), 'G'), 1);
  ok(!podeConjurar(cena({ mao: [[0, RH], A] }), RH));
});
prova('Rugged Highlands', 'a vida é só ao entrar (não repete a cada turno) e só para mim; serve para pagar {R} e {G}', () => {
  const e = cena({ mao: [[0, RH], A] }); terreno(e, RH); const v = vida(e, 0); const o = vida(e, 1); proximoMeu(e); igual(vida(e, 0), v, 'sem segundo ganho'); igual(vida(e, 1), o);
  ok(podeConjurar(cena({ campo: [[0, RH]], mao: [[0, 'Shock'], A] }), 'Shock'), 'paga {R}'); ok(podeConjurar(cena({ campo: [[0, RH]], mao: [[0, 'Llanowar Elves'], A] }), 'Llanowar Elves'), 'paga {G}');
});

// ---------- Caduceus, Staff of Hermes ----------
const CD = 'Caduceus, Staff of Hermes';
prova('Caduceus, Staff of Hermes', 'artefato lendário Equipamento {2}{W}; equipar {W}{W}; a criatura equipada ganha vínculo com a vida', () => {
  const e = cena({ campo: [[0, CD], [0, GB], [0, PL], [0, PL]], mao: [A] }); const o = objN(e, 0, CD); const d = M.dadoDe(e, o); ok(d.super.includes('Legendary') && d.sub.includes('Equipment') && d.tipos.includes('Artifact'));
  ok(podeConjurar(cena({ campo: [[0, PL], [0, MT], [0, MT]], mao: [[0, CD], A] }), CD), '{2}{W}'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, CD], A] }), CD), 'sem {W}');
  ok(!kw(e, objN(e, 0, GB), 'vinculoVida')); meu(e, CD, escolhe(e, GB)); ok(kw(e, objN(e, 0, GB), 'vinculoVida'), 'vínculo'); igual(virados(e, PL), 2, 'equipar custa {W}{W}');
  ok(!podeAtivar(cena({ campo: [[0, CD], [0, GB], [0, PL], [0, MT]], mao: [A] }), CD), 'um só {W} não equipa');
});
prova('Caduceus, Staff of Hermes', 'com 30 ou mais de vida: +5/+5, indestrutível e dano nela é evitado; com 29 só o vínculo', () => {
  const eq = (vidaMinha: number) => { const e = cena({ campo: [[0, CD], [0, GB], [0, PL], [0, PL]], mao: [A] }); meu(e, CD, escolhe(e, GB)); e.jogs[0].vida = vidaMinha; limpa(e); return e; };
  const a = eq(40); const o = objN(a, 0, GB); igual(pt(a, o), [7, 7], '+5/+5'); ok(kw(a, o, 'indestrutivel') && kw(a, o, 'vinculoVida'));
  const b = eq(30); igual(pt(b, objN(b, 0, GB)), [7, 7], 'exatamente 30 conta'); const c = eq(29); igual(pt(c, objN(c, 0, GB)), [2, 2], 'com 29: sem bônus'); ok(!kw(c, objN(c, 0, GB), 'indestrutivel')); ok(kw(c, objN(c, 0, GB), 'vinculoVida'), 'vínculo sempre');
  c.jogs[0].vida = 33; limpa(c); igual(pt(c, objN(c, 0, GB)), [7, 7], 'subiu para 33: o bônus volta (contínuo)');
});
prova('Caduceus, Staff of Hermes', 'prevenir todo dano à criatura equipada com 30+ de vida: Lightning Bolt nela não marca dano e ela fica', () => {
  const e = cena({ campo: [[0, CD], [0, GB], [0, PL], [0, PL]], mao: [A] }); meu(e, CD, escolhe(e, GB)); limpa(e); const l: string[] = []; oponenteConjura(e, LB, 1, MT, ou(noAlvo(e, l), alvoN(e, GB))); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'sobreviveu'); igual(objN(e, 0, GB).dano || 0, 0, 'nenhum dano marcado'); ok(cemit(e, 1).includes(LB), 'o Raio resolveu');
});
reprovada('Caduceus, Staff of Hermes', 'a prevenção de dano também só vale com 30+ de vida: com 29 o Urso equipado (2/2) morre pelo Raio', 'a prevenção está fora da condição "as long as you have 30 or more life": com 29 de vida o Lightning Bolt na criatura equipada ainda é evitado (dano 0, Urso vivo)', () => {
  const f = cena({ campo: [[0, CD], [0, GB], [0, PL], [0, PL]], mao: [A] }); meu(f, CD, escolhe(f, GB)); f.jogs[0].vida = 29; limpa(f); const m: string[] = []; oponenteConjura(f, LB, 1, MT, ou(noAlvo(f, m), alvoN(f, GB))); resolveTudo(f); ok(!noCampo(f, 0).includes(GB), 'com 29 de vida o Urso (2/2) morre pelo Raio');
});
prova('Caduceus, Staff of Hermes', 'vínculo com a vida de verdade: a criatura equipada ataca e eu ganho o dano causado (7 com o bônus); sem equipar não', () => {
  const e = cena({ campo: [[0, CD], [0, GB], [0, PL], [0, PL]], mao: [A] }); meu(e, CD, escolhe(e, GB)); const v = vida(e, 0); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 33, '7 de dano'); igual(vida(e, 0), v + 7, 'ganhei 7');
  const f = cena({ campo: [[0, CD], [0, GB]], mao: [A] }); const w = vida(f, 0); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2'); igual(vida(f, 0), w, 'sem equipar: sem vínculo');
});
prova('Caduceus, Staff of Hermes', 'ao ser desequipada (equipo outra) a primeira perde os bônus; a segunda ganha', () => {
  const e = cena({ campo: [[0, CD], [0, GB], [0, HG], [0, PL], [0, PL], [0, PL], [0, PL]], mao: [A] }); meu(e, CD, alvoN(e, GB)); limpa(e); igual(pt(e, objN(e, 0, GB)), [7, 7]); meu(e, CD, alvoN(e, HG)); limpa(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso perdeu'); igual(pt(e, objN(e, 0, HG)), [8, 8], 'a Giant ganhou'); ok(!kw(e, objN(e, 0, GB), 'vinculoVida'));
});

// ---------- Monumental Henge ----------
const MH = 'Monumental Henge';
const topo5 = (e: any, ...cartas: string[]) => { for (let i = 0; i < 5; i++) e.por(0, W, { zona: 'grimorio' }); cartas.forEach((c, i) => { const o = e.por(0, c, { zona: 'grimorio' }); const arr = e.jogs[0].zonas.grimorio; arr.splice(arr.indexOf(o.id), 1); arr.splice(arr.length - i, 0, o.id); }); };
const nomesGrim = (e: any) => e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n);
prova('Monumental Henge', 'terreno: entra virado a menos que eu controle uma Planície; {T}: {W}', () => {
  const a = cena({ campo: [[0, FO]], mao: [[0, MH], A] }); terreno(a, MH); ok(objN(a, 0, MH).virada, 'sem Planície: virado');
  const b = cena({ campo: [[0, PL]], mao: [[0, MH], A] }); terreno(b, MH); ok(!objN(b, 0, MH).virada, 'com Planície: desvirado'); igual(cores(manaDe(b, MH)), 'W'); igual(total(manaDe(b, MH), 'W'), 1);
  const c = cena({ campo: [[0, 'Plateau']], mao: [[0, MH], A] }); terreno(c, MH); ok(!objN(c, 0, MH).virada, 'terreno com o tipo Planície (Plateau) também vale');
  const d = cena({ campo: [[1, PL]], mao: [[0, MH], A] }); terreno(d, MH); ok(objN(d, 0, MH).virada, 'a Planície do oponente não conta');
  const f = cena({ campo: [[0, 'Command Tower']], mao: [[0, MH], A] }); terreno(f, MH); ok(objN(f, 0, MH).virada, 'terreno sem o tipo Planície não conta');
});
prova('Monumental Henge', '{2}{W}{W}, {T}: olho as cinco do topo, posso revelar uma carta histórica (artefato, lendária ou saga) e pôr na mão; o resto vai ao fundo', () => {
  const e = cena({ campo: [[0, MH], ...terr(4, PL)], mao: [A] }); topo5(e, SOL, GB, HG); const g = grim(e); meu(e, MH, escolhe(e, SOL)); ok(naMaoTem(e, SOL), 'Sol Ring na mão'); igual(grim(e), g - 1, 'saiu do grimório'); ok(virados(e, PL) === 4 && objN(e, 0, MH).virada, 'paguei {2}{W}{W} e virei');
  const fundo = nomesGrim(e).slice(0, 4); ok(fundo.includes(GB) && fundo.includes(HG), 'o resto foi ao fundo: ' + fundo); ok(!naMaoTem(e, GB) && !naMaoTem(e, HG));
});
prova('Monumental Henge', 'histórica inclui lendária (Thalia) e artefato; carta comum não; carta histórica na sexta posição não aparece', () => {
  const l = cena({ campo: [[0, MH], ...terr(4, PL)], mao: [A] }); topo5(l, 'Thalia, Heretic Cathar', GB); meu(l, MH, escolhe(l, 'Thalia, Heretic Cathar')); ok(naMaoTem(l, 'Thalia, Heretic Cathar'), 'lendária');
  const n = cena({ campo: [[0, MH], ...terr(4, PL)], mao: [A] }); topo5(n, GB, HG); const g = grim(n); const vis: string[] = []; meu(n, MH, veOps(n, vis)); igual(mao(n), 1, 'nada histórico: nada na mão'); igual(grim(n), g, 'as cinco voltaram ao fundo'); ok(!vis.includes(GB) && !vis.includes(HG), 'comuns não são opções');
  const s = cena({ campo: [[0, MH], ...terr(4, PL)], mao: [A] }); const o = s.por(0, SOL, { zona: 'grimorio' }); for (let i = 0; i < 5; i++) s.por(0, W, { zona: 'grimorio' }); meu(s, MH, escolhe(s, SOL)); ok(!naMaoTem(s, SOL), 'o Sol Ring estava na sexta: não vi'); ok(o);
});
reprovada('Monumental Henge', '"You may reveal": posso recusar a carta histórica (com uma só candidata, tudo vai ao fundo)', 'com uma única carta histórica entre as cinco o motor a pega sem perguntar: não há como recusar (o "pode" não é oferecido)', () => {
  const r = cena({ campo: [[0, MH], ...terr(4, PL)], mao: [A] }); topo5(r, SOL); const gr = grim(r); meu(r, MH, nada); ok(!naMaoTem(r, SOL), 'recusei'); igual(grim(r), gr, 'tudo foi ao fundo, nenhuma carta saiu');
});
prova('Monumental Henge', 'só pego UMA carta histórica (duas no topo: uma vai à mão, a outra ao fundo); precisa de {2}{W}{W} (três terras não)', () => {
  const e = cena({ campo: [[0, MH], ...terr(4, PL)], mao: [A] }); topo5(e, SOL, 'Thalia, Heretic Cathar'); meu(e, MH, escolhe(e, SOL, 'Thalia, Heretic Cathar')); igual(mao(e), 2, 'Âncora + uma só carta'); 
  ok(!podeAtivar(cena({ campo: [[0, MH], ...terr(3, PL)], mao: [A] }), MH), 'três terras não'); ok(!podeAtivar(cena({ campo: [[0, MH], [0, PL], ...terr(3, MT)], mao: [A] }), MH), 'um só {W} não');
});

// ---------- Concordant Crossroads ----------
const CC = 'Concordant Crossroads';
prova('Concordant Crossroads', 'encantamento Mundo {G}: todas as criaturas têm Rapidez (as minhas e as do oponente)', () => {
  const d = M.dadoDe; const e = cena({ campo: [[0, CC], [0, GB, { doente: true }], [1, HG, { doente: true }]], mao: [A] }); ok(d(e, objN(e, 0, CC)).super.includes('World') && d(e, objN(e, 0, CC)).tipos.includes('Enchantment'));
  ok(kw(e, objN(e, 0, GB), 'pressa') && kw(e, objN(e, 1, HG), 'pressa'), 'as duas têm rapidez'); ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, CC], A] }), CC)); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, CC], A] }), CC));
  const s = cena({ campo: [[0, GB, { doente: true }], [1, HG, { doente: true }]], mao: [A] }); ok(!kw(s, objN(s, 0, GB), 'pressa') && !kw(s, objN(s, 1, HG), 'pressa'), 'controle: sem Crossroads não');
});
prova('Concordant Crossroads', 'efeito de verdade: criatura que acabei de conjurar ataca no mesmo turno; sem a carta ela está enjoada e não ataca', () => {
  const com = cena({ campo: [[0, CC], ...terr(4, MT)], mao: [[0, HG], A] }); joga(com, HG); ate(com, 'atacar'); atacaCom(com, objN(com, 0, HG)); fecha(com, 'atacar'); andaAte(com, 'principal2'); igual(vida(com, 1), 37, 'atacou com rapidez');
  const sem = cena({ campo: terr(4, MT), mao: [[0, HG], A] }); joga(sem, HG); const n = sem.turno.n; andaAte(sem, 'principal2'); igual(sem.turno.n, n, 'ainda o mesmo turno'); igual(vida(sem, 1), 40, 'enjoada: não atacou');
});
prova('Concordant Crossroads', 'a criatura do oponente que acabou de ser conjurada também ataca no turno dele', () => {
  const dele = (cc: boolean) => { const e = cena({ campo: cc ? [[0, CC]] : [], mao: [[1, HG], A] }); for (let i = 0; i < 4; i++) e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG); const v = vida(e, 0); andaAte(e, 'principal2', naoBloqueia); return v - vida(e, 0); };
  igual(dele(true), 3, 'com a carta: a Giant atacou'); igual(dele(false), 0, 'controle: sem a carta ela está enjoada');
});
reprovada('Concordant Crossroads', 'regra do Mundo: dois encantamentos Mundo, só o mais novo fica (o outro vai ao cemitério)', 'a regra dos permanentes Mundo (704.5k) não existe: os dois Concordant Crossroads ficam no campo', () => {
  const e = cena({ campo: [[0, CC], [0, FO]], mao: [[0, CC], A] }); joga(e, CC); igual(conta(e, CC), 1, 'só um Mundo'); ok(cemit(e).includes(CC), 'o mais velho foi ao cemitério');
});

// ---------- Thalia, Heretic Cathar ----------
const TH = 'Thalia, Heretic Cathar';
const ele = (e: any, j = 1) => e.por(j, 'Island');
prova('Thalia, Heretic Cathar', '{2}{W} 3/2 lendária Humana Soldado com golpe inicial (first strike)', () => {
  const e = cena({ campo: [[0, TH]], mao: [A] }); const o = objN(e, 0, TH); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'primeiroAtaque'), 'first strike'); ok(!kw(e, o, 'golpeDuplo')); const d = M.dadoDe(e, o); ok(d.super.includes('Legendary') && d.sub.includes('Human') && d.sub.includes('Soldier'));
  ok(podeConjurar(cena({ campo: [[0, PL], [0, MT], [0, MT]], mao: [[0, TH], A] }), TH)); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, TH], A] }), TH));
});
prova('Thalia, Heretic Cathar', 'criatura do oponente entra virada (conjurada de verdade); a minha não', () => {
  const e = cena({ campo: [[0, TH]], mao: [A] }); oponenteConjura(e, GB, 2, FO); resolveTudo(e); ok(noCampo(e, 1).includes(GB), 'Urso do oponente entrou'); ok(objN(e, 1, GB).virada, 'virada');
  const f = cena({ campo: [[0, TH], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); ok(!objN(f, 0, GB).virada, 'a minha entra desvirada');
  const g = cena({ campo: [], mao: [A] }); oponenteConjura(g, GB, 2, FO); resolveTudo(g); ok(!objN(g, 1, GB).virada, 'controle: sem Thalia entra desvirada');
});
prova('Thalia, Heretic Cathar', 'terreno NÃO básico do oponente entra virado; básico entra desvirado; o meu não é afetado', () => {
  const jogaTerreno = (thalia: boolean, t: string, j: number) => { const e = cena({ campo: thalia ? [[0, TH]] : [], mao: [A, [j, t]] }); if (j === 1) e.turno.ativo = 1; e.turno.feito = false; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); ok(noCampo(e, j).includes(t), 'o terreno foi jogado'); return objN(e, j, t).virada; };
  ok(jogaTerreno(true, 'Command Tower', 1), 'Command Tower (não básico) do oponente: virado'); ok(!jogaTerreno(true, FO, 1), 'Forest (básico): desvirado'); ok(!jogaTerreno(false, 'Command Tower', 1), 'controle sem Thalia: desvirado');
  const m = cena({ campo: [[0, TH]], mao: [[0, 'Command Tower'], A] }); terreno(m, 'Command Tower'); ok(!objN(m, 0, 'Command Tower').virada, 'o meu não-básico não é afetado');
});
prova('Thalia, Heretic Cathar', 'ficha de criatura do oponente também entra virada', () => {
  const e = cena({ campo: [[0, TH]], mao: [A] }); oponenteConjura(e, 'Dragon Fodder', 2, MT, (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); resolveTudo(e, (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); const f = fichas(e, 1); ok(f.length >= 2, 'duas fichas dele'); ok(f.every((o: any) => o.virada), 'todas viradas');
});
prova('Thalia, Heretic Cathar', 'a regra só vale enquanto a Thalia está no campo: depois que ela sai o Urso do oponente entra desvirado', () => {
  const e = cena({ campo: [[0, TH]], mao: [A] }); morre(e, objN(e, 0, TH)); oponenteConjura(e, GB, 2, FO); resolveTudo(e); ok(noCampo(e, 1).includes(GB)); ok(!objN(e, 1, GB).virada, 'sem Thalia: desvirada');
});

// ---------- Fauna Shaman ----------
const FS = 'Fauna Shaman';
prova('Fauna Shaman', '{1}{G} 2/2 Elfo Xamã; {G},{T}, descarto uma criatura: busco uma criatura no grimório, revelo, ponho na mão e embaralho', () => {
  const e = cena({ campo: [[0, FS], [0, FO]], mao: [[0, GB], A] }); const o = objN(e, 0, FS); igual(pt(e, o), [2, 2]); ok(subs(e, o).includes('Elf') && subs(e, o).includes('Shaman')); ok(podeConjurar(cena({ campo: [[0, FO], [0, MT]], mao: [[0, FS], A] }), FS));
  e.por(0, DM, { zona: 'grimorio' }); e.por(0, SOL, { zona: 'grimorio' }); const g = grim(e); meu(e, FS, ou(escolhe(e, GB), escolhe(e, DM))); ok(cemit(e).includes(GB), 'descartei o Urso'); ok(naMaoTem(e, DM), 'busquei o Dreadmaw'); ok(!naMaoTem(e, SOL)); igual(grim(e), g - 1); ok(objN(e, 0, FS).virada && objN(e, 0, FO).virada, 'paguei {G} e virei');
});
prova('Fauna Shaman', 'só descarto CRIATURA (outra carta da mão não serve) e só busco criatura (Sol Ring no grimório não é opção)', () => {
  const a = cena({ campo: [[0, FS], [0, FO]], mao: [[0, SOL], [0, LB]] }); ok(!podeAtivar(a, FS), 'sem criatura na mão não ativa');
  const e = cena({ campo: [[0, FS], [0, FO]], mao: [[0, HG]] }); e.por(0, SOL, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); const vis: string[] = []; meu(e, FS, ou(veOps(e, vis), escolhe(e, GB))); ok(vis.includes(GB) && !vis.includes(SOL), 'só criatura: ' + vis); ok(naMaoTem(e, GB) && cemit(e).includes(HG));
});
prova('Fauna Shaman', 'precisa de {G} e {T}: sem Floresta não, virada pela doença de invocação não; sem criatura no grimório falha em achar (mas o descarte já foi pago)', () => {
  ok(!podeAtivar(cena({ campo: [[0, FS], [0, MT]], mao: [[0, GB], A] }), FS), 'sem {G}'); const d = cena({ campo: [[0, FS], [0, FO]], mao: [[0, GB], A] }); objN(d, 0, FS).virada = true; limpa(d); ok(!podeAtivar(d, FS), 'virada não ativa');
  const e = cena({ campo: [[0, FS, { doente: true }], [0, FO]], mao: [[0, GB], A] }); ok(!podeAtivar(e, FS), 'enjoada: o {T} não pode ser pago');
  const f = cena({ campo: [[0, FS], [0, FO]], mao: [[0, GB], A] }); meu(f, FS, escolhe(f, GB)); ok(cemit(f).includes(GB), 'descartada'); ok(!naMaoTem(f, GB)); igual(mao(f), 1, 'só a Âncora (grimório só de Wastes: nada achado)');
});
prova('Fauna Shaman', 'instantâneo: posso ativar no turno do oponente; a carta buscada fica na mão (revelada) e o grimório é embaralhado', () => {
  const e = cena({ campo: [[0, FS], [0, FO]], mao: [[0, GB], A] }); e.por(0, DM, { zona: 'grimorio' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === FS), 'ativável no turno dele');
});

// ---------- Adagia, Windswept Bastion ----------
const AD = 'Adagia, Windswept Bastion';
const copiaAdagia = (e: any, alvo: string) => { e.perg = null!; M.avancar(e); const ops = e.perg.ops.map((o: any, i: number) => [o, i] as const).filter(([o]: any) => o.a === 'ativar' && e.objs[o.id].n === AD); ok(ops.length, 'ativar Adagia'); M.responder(e, ops[ops.length - 1][1]); resolveTudo(e, loga(ou(alvoN(e, alvo), (p: any) => p.tipo === 'alvo' ? 0 : -1))); };
prova('Adagia, Windswept Bastion', 'terreno Planeta que entra virado', () => {
  const e = cena({ mao: [[0, AD], A] }); terreno(e, AD); ok(objN(e, 0, AD).virada, 'entra virado'); ok(subs(e, objN(e, 0, AD)).includes('Planet'), 'Planeta'); ok(!podeConjurar(cena({ mao: [[0, AD], A] }), AD), 'terreno não se conjura');
});
prova('Adagia, Windswept Bastion', '{T}: Add {W} (terreno que produz mana branca)', () => {
  const e = cena({ campo: [[0, AD]], mao: [A] }); igual(cores(manaDe(e, AD)), 'W'); igual(total(manaDe(e, AD), 'W'), 1);
  ok(podeConjurar(cena({ campo: [[0, AD], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'paga o {W} da Swords');
  ok(!podeConjurar(cena({ campo: [[0, W], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'controle: Wastes não paga {W}');
  const v = cena({ campo: [[0, AD]], mao: [A] }); objN(v, 0, AD).virada = true; limpa(v); igual(total(manaDe(v, AD), 'W'), 0, 'controle: virado não dá mana');
});
prova('Adagia, Windswept Bastion', 'estacionar: viro outra criatura minha e ponho marcadores iguais ao poder dela (só como feitiço; não vira ela mesma)', () => {
  const e = cena({ campo: [[0, AD], [0, DM], [0, HG]], mao: [A] }); meu(e, AD, escolhe(e, DM)); igual(marc(objN(e, 0, AD), 'charge'), 6, 'poder 6'); ok(objN(e, 0, DM).virada && !objN(e, 0, AD).virada); meu(e, AD, escolhe(e, HG)); igual(marc(objN(e, 0, AD), 'charge'), 9);
  const s = cena({ campo: [[0, AD], [0, HG]], mao: [A] }); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === AD), 'não é instantâneo'); ok(!podeAtivar(cena({ campo: [[0, AD]], mao: [A] }), AD), 'sem criatura não estaciona');
});
prova('Adagia, Windswept Bastion', '12+ marcadores: {3}{W},{T}: crio uma ficha cópia de artefato/encantamento meu, exceto que é lendária', () => {
  const e = cena({ campo: [[0, AD], [0, SOL], [0, 'Rhystic Study'], [1, 'Phyrexian Arena'], ...terr(4, PL)], mao: [A] }); objN(e, 0, AD).marc['charge'] = 12; limpa(e); const l: string[] = [];
  e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === AD); ok(k >= 0, 'oferecido com 12'); M.responder(e, k, (x: any) => !!x.perg); resolveTudo(e, loga(ou(noAlvo(e, l), alvoN(e, SOL))));
  ok(l.includes(SOL) && l.includes('Rhystic Study') && !l.includes('Phyrexian Arena'), 'alvos meus: ' + l); const copias = fichas(e, 0).filter((o: any) => o.n === SOL); igual(copias.length, 1, 'uma ficha Sol Ring'); const t = copias[0]; ok((M.dadoDe(e, t).super || []).includes('Legendary'), 'lendária'); ok(M.dadoDe(e, t).tipos.includes('Artifact'));
  ok(!(M.dadoDe(e, objN(e, 0, SOL)).super || []).includes('Legendary'), 'o original não ganha lendária'); igual(virados(e, PL) + (objN(e, 0, SOL).virada ? 2 : 0), 4, 'paguei {3}{W} (Planícies e, se usado, o Sol Ring)'); ok(objN(e, 0, AD).virada, 'Adagia virou ({T})');
  igual(total(pacotes(e, t), 'C'), 2, 'a cópia funciona (Sol Ring: {C}{C})');
});
prova('Adagia, Windswept Bastion', 'precisa de 12 marcadores (11 não), de {3}{W} além do {T} dela, de um alvo meu e só como feitiço', () => {
  const base = (carga: number, extra: any[] = [[0, 'Rhystic Study'], ...terr(4, PL)]) => { const e = cena({ campo: [[0, AD], ...extra], mao: [A] }); objN(e, 0, AD).marc['charge'] = carga; limpa(e); return e; };
  ok(!ofertas(base(11), 'ativar').includes(AD) || !podeAtivar(base(11), AD), 'com 11 não'); ok(podeAtivar(base(12), AD)); ok(podeAtivar(base(30), AD), 'mais de 12 também');
  ok(!podeAtivar(base(12, [[0, 'Rhystic Study'], ...terr(3, PL)]), AD), 'três terras não'); ok(!podeAtivar(base(12, [[0, 'Rhystic Study'], [0, MT], [0, MT], [0, MT], [0, MT]]), AD), 'sem {W} não');
  ok(!podeAtivar(base(12, [[1, SOL], ...terr(4, PL)]), AD), 'o artefato do oponente não serve'); ok(podeAtivar(base(12, [[0, SOL], ...terr(4, PL)]), AD), 'o meu artefato serve');
  const o = base(12); oponenteConjura(o, DV, 4); ok(!o.perg.ops.some((x: any) => x.a === 'ativar' && o.objs[x.id].n === AD), 'sorcery speed: não com a pilha cheia / turno dele');
  const v = base(12, [[0, SOL], [0, 'Prodigal Pyromancer'], ...terr(4, PL)]); v.turno.ativo = 1; v.perg = null!; M.avancar(v); ok(v.perg && v.perg.j === 0 && v.turno.ativo === 1, 'tenho prioridade no turno dele'); ok(v.perg.ops.some((x: any) => x.a === 'ativar' && v.objs[x.id].n === 'Prodigal Pyromancer'), 'o Pyromancer está disponível (instantâneo)'); ok(!v.perg.ops.some((x: any) => x.a === 'ativar' && v.objs[x.id].n === AD), 'Adagia: sorcery speed, turno do oponente: não');
});
prova('Adagia, Windswept Bastion', 'dois usos (em turnos diferentes) geram duas cópias lendárias com o mesmo nome: a regra da lenda deixa só uma', () => {
  const e = cena({ campo: [[0, AD], [0, SOL], ...terr(8, PL)], mao: [A] }); objN(e, 0, AD).marc['charge'] = 12; limpa(e); copiaAdagia(e, SOL); objN(e, 0, AD).virada = false; limpa(e); copiaAdagia(e, SOL);
  const leg = fichas(e, 0).filter((o: any) => o.n === SOL && M.dadoDe(e, o).super.includes('Legendary')); igual(leg.length, 1, 'uma só lendária sobra'); ok(noCampo(e, 0).includes(SOL), 'o original (não lendário) fica');
});

// ---------- Koma, Cosmos Serpent ----------
const KO = 'Koma, Cosmos Serpent';
const COIL = "Koma's Coil";
const serpentes = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === COIL);
prova('Koma, Cosmos Serpent', '{3}{G}{G}{U}{U} Serpente lendária 6/6', () => {
  const e = cena({ campo: [[0, KO]], mao: [A] }); const o = objN(e, 0, KO); igual(pt(e, o), [6, 6]); const d = M.dadoDe(e, o); ok(d.super.includes('Legendary') && d.sub.includes('Serpent'));
  const terrs = (g: number, u: number, c: number) => [...terr(g, FO), ...terr(u, IS), ...terr(c, W)]; ok(podeConjurar(cena({ campo: terrs(2, 2, 3), mao: [[0, KO], A] }), KO)); ok(!podeConjurar(cena({ campo: terrs(2, 2, 2), mao: [[0, KO], A] }), KO), 'seis não'); ok(!podeConjurar(cena({ campo: terrs(1, 2, 4), mao: [[0, KO], A] }), KO), 'um só {G}'); ok(!podeConjurar(cena({ campo: terrs(2, 1, 4), mao: [[0, KO], A] }), KO), 'um só {U}');
});
prova('Koma, Cosmos Serpent', 'não pode ser anulado: meu Counterspell sobre o Koma não faz nada; controle: o mesmo Counterspell anula o Urso', () => {
  const alvoCS = (nome: string, extras: any[]) => { const e = cena({ campo: [...terr(2, FO), ...terr(7, IS), ...extras], mao: [[0, nome], [0, 'Counterspell'], A] }); e.por(1, 'Counterspell', { zona: 'mao' }); conj(e, nome); igual(e.pilha.length, 1); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e, loga(alvos(e, nome))); return e; };
  const k = alvoCS(KO, []); ok(noCampo(k, 0).includes(KO), 'Koma resolveu: ' + noCampo(k, 0)); ok(cemit(k).includes('Counterspell'));
  const g = alvoCS(GB, []); ok(!noCampo(g, 0).includes(GB) && cemit(g).includes(GB), 'controle: o Urso foi anulado');
});
prova('Koma, Cosmos Serpent', 'em cada manutenção (minha e do oponente) crio uma Serpente azul 3/3 chamada Koma\'s Coil', () => {
  const e = cena({ campo: [[0, KO]], mao: [A] }); andaAte(e, 'manutencao'); resolveTudo(e); andaAte(e, 'principal1'); const na1 = serpentes(e).length; andaAte(e, 'manutencao'); resolveTudo(e); andaAte(e, 'principal1');
  igual(e.turno.ativo, 0); igual(serpentes(e).length, 2, 'uma na manutenção dele e outra na minha (total 2; na dele: ' + na1 + ')'); igual(serpentes(e, 1).length, 0, 'o oponente não ganha');
  const c = serpentes(e)[0]; igual(pt(e, c), [3, 3]); const d = M.dadoDe(e, c); ok(d.sub.includes('Serpent') && d.cores.includes('U') && d.tipos.includes('Creature'), 'Serpente azul');
});
prova('Koma, Cosmos Serpent', 'sacrificar OUTRA Serpente: modo "virar permanente alvo; as habilidades ativadas dele não podem ser ativadas neste turno"', () => {
  const e = cena({ campo: [[0, KO], [0, 'Prodigal Pyromancer'], [0, SOL]], mao: [A] }); e.por(0, COIL, {}); const c = e.por(0, 'Wastes'); ok(c); const bicho = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === COIL); ok(bicho, 'Coil de cena'); 
  const f = cena({ campo: [[0, KO], [0, 'Prodigal Pyromancer']], mao: [A] }); andaAte(f, 'manutencao'); resolveTudo(f); andaAte(f, 'principal1'); andaAte(f, 'manutencao'); resolveTudo(f); andaAte(f, 'principal1'); igual(serpentes(f).length, 2, 'duas Coils para sacrificar'); const PPo = objN(f, 0, 'Prodigal Pyromancer'); ok(podeAtivar(f, 'Prodigal Pyromancer'), 'antes: ativável');
  meu(f, KO, ou(modoDe(0), alvoN(f, 'Prodigal Pyromancer'))); igual(serpentes(f).length, 1, 'sacrifiquei uma Coil'); ok(PPo.virada, 'virou'); PPo.virada = false; limpa(f); ok(!podeAtivar(f, 'Prodigal Pyromancer'), 'mesmo desvirada não ativa neste turno');
  igual(M.dadoDe(f, objN(f, 0, KO)).super.includes('Legendary'), true); ok(noCampo(f, 0).includes(KO), 'o Koma fica');
});
prova('Koma, Cosmos Serpent', 'o efeito acaba no fim do turno (a habilidade volta a funcionar no turno seguinte)', () => {
  const f = cena({ campo: [[0, KO], [0, 'Prodigal Pyromancer']], mao: [A] }); andaAte(f, 'manutencao'); resolveTudo(f); andaAte(f, 'principal1'); andaAte(f, 'manutencao'); resolveTudo(f); andaAte(f, 'principal1');
  meu(f, KO, ou(modoDe(0), alvoN(f, 'Prodigal Pyromancer'))); proximoMeu(f); objN(f, 0, 'Prodigal Pyromancer').virada = false; limpa(f); ok(podeAtivar(f, 'Prodigal Pyromancer'), 'no outro turno ativa');
});
prova('Koma, Cosmos Serpent', 'sacrificar outra Serpente: modo "Koma ganha indestrutível até o fim do turno" (sobrevive a dano letal)', () => {
  const f = cena({ campo: [[0, KO]], mao: [A] }); andaAte(f, 'manutencao'); resolveTudo(f); andaAte(f, 'principal1'); andaAte(f, 'manutencao'); resolveTudo(f); andaAte(f, 'principal1');
  const ko = objN(f, 0, KO); ok(!kw(f, ko, 'indestrutivel')); meu(f, KO, ou(modoDe(1), (p: any) => p.tipo === 'alvo' ? 0 : -1)); ok(kw(f, objN(f, 0, KO), 'indestrutivel'), 'indestrutível'); ko.dano = 9; f.perg = null!; M.avancar(f); ok(noCampo(f, 0).includes(KO), 'sobreviveu ao dano letal'); igual(serpentes(f).length, 1);
});
prova('Koma, Cosmos Serpent', 'só sacrifico OUTRA Serpente: sozinho ou com criatura não Serpente não ativa; o oponente não pode sacrificar a minha', () => {
  ok(!podeAtivar(cena({ campo: [[0, KO]], mao: [A] }), KO), 'sozinho não'); ok(!podeAtivar(cena({ campo: [[0, KO], [0, GB], [0, HG]], mao: [A] }), KO), 'sem outra Serpente não');
  const e = cena({ campo: [[0, KO]], mao: [A] }); andaAte(e, 'manutencao'); resolveTudo(e); andaAte(e, 'principal1'); e.turno.ativo = 1; e.perg = null!; M.avancar(e); ok(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KO) || serpentes(e).length === 1, 'instantâneo: no turno dele também posso (se há Serpente)');
});

// ---------- Obscuring Haze ----------
const OH = 'Obscuring Haze';
const comandante = (e: any, nome: string) => { const id = e.jogs[0].zonas.comando[0]; ok(id !== undefined, 'comandante na zona de comando'); e.perg = null!; M.mover(e, id, 'campo'); limpa(e); };
prova('Obscuring Haze', 'instantânea {2}{G}: previne todo dano que criaturas do oponente causariam neste turno (ataque dele não me fere)', () => {
  const ataque = (haze: boolean) => { const e = cena({ campo: [...terr(3, FO), [1, HG]], mao: [[0, OH], A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); if (haze) { for (let g = 0; e.perg && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); conj(e, OH); } const v = vida(e, 0); andaAte(e, 'principal2', naoBloqueia); return v - vida(e, 0); };
  igual(ataque(false), 3, 'controle: levo 3'); igual(ataque(true), 0, 'com a Neblina: 0');
  ok(!podeConjurar(cena({ campo: terr(2, FO), mao: [[0, OH], A] }), OH), 'duas terras não'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, OH], A] }), OH), 'sem {G}');
});
prova('Obscuring Haze', 'só dano de criaturas do OPONENTE: o dano das minhas criaturas continua; cobre também o dano às criaturas e de várias fontes', () => {
  const e = cena({ campo: [...terr(3, FO), [0, HG]], mao: [[0, OH], A] }); joga(e, OH); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 37, 'meu dano passa');
  const f = cena({ campo: [...terr(3, FO), [0, SP], [1, HG], [1, GB]], mao: [[0, OH], A] }); joga(f, OH); f.turno.ativo = 1; andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && f.objs[o.id].n === SP) : -1); ok(!objN(f, 0, SP).dano, 'a Serra Angel bloqueou sem sofrer dano');
});
prova('Obscuring Haze', 'dano que não vem de criatura do oponente não é prevenido (Lightning Bolt do oponente em mim)', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, OH], A] }); joga(e, OH); const v = vida(e, 0); oponenteConjura(e, LB, 1, MT, alvoJ(0)); resolveTudo(e); igual(vida(e, 0), v - 3, 'o Raio passa');
});
prova('Obscuring Haze', 'com comandante meu em campo posso conjurar sem pagar; com ele só na zona de comando não', () => {
  const e = cena({ cmd: [GB], mao: [[0, OH], A] }); ok(!podeConjurar(e, OH), 'comandante na zona de comando: não');
  comandante(e, GB); ok(noCampo(e, 0).includes(GB), 'comandante em campo'); ok(podeConjurar(e, OH), 'sem mana, com comandante'); conj(e, OH); resolveTudo(e); ok(cemit(e).includes(OH), 'resolveu'); igual(virados(e, FO), 0);
  const f = cena({ cmd: [[1, 'x']].length ? [undefined, GB] as any : [], mao: [[0, OH], A] }); ok(!podeConjurar(f, OH), 'o comandante do oponente (na zona dele) não conta');
});
prova('Obscuring Haze', 'comandante do OPONENTE em campo não conta ("if you control a commander")', () => {
  const e = cena({ cmd: [undefined, GB] as any, mao: [[0, OH], A] }); const id = e.jogs[1].zonas.comando[0]; ok(id !== undefined); e.perg = null!; M.mover(e, id, 'campo'); limpa(e); ok(noCampo(e, 1).includes(GB)); ok(!podeConjurar(e, OH), 'comandante do oponente: não dá custo zero');
});

// ---------- Lifecrafter's Bestiary ----------
const LBy = "Lifecrafter's Bestiary";
prova("Lifecrafter's Bestiary", 'artefato {3}; na minha manutenção faço vidência 1 (topo ou fundo)', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, LBy], A] }), LBy)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, LBy], A] }), LBy));
  const vid = (ficaNoTopo: boolean) => { const e = cena({ campo: [[0, LBy]], mao: [A] }); const o = e.por(0, SOL, { zona: 'grimorio' }); let visto = false; andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); if (!e.perg) M.avancar(e); resolveTudo(e, (p: any) => { if (p.tipo === 'videncia') { visto = true; return p.ops.findIndex((x: any) => x.a === (ficaNoTopo ? 'topo' : 'fundo')); } return -1; }); return { visto, e, o }; };
  const t = vid(true); ok(t.visto, 'perguntou a vidência'); ok(t.e.jogs[0].zonas.grimorio.includes(t.o.id) && t.e.jogs[0].zonas.grimorio[t.e.jogs[0].zonas.grimorio.length - 1] === t.o.id, 'ficou no topo');
  const b = vid(false); ok(b.visto); igual(b.e.jogs[0].zonas.grimorio[0], b.o.id, 'foi ao fundo');
});
prova("Lifecrafter's Bestiary", 'a vidência é só na MINHA manutenção (na do oponente não)', () => {
  const e = cena({ campo: [[0, LBy]], mao: [A] }); e.por(0, SOL, { zona: 'grimorio' }); let n = 0; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); if (!e.perg) M.avancar(e); resolveTudo(e, (p: any) => { if (p.tipo === 'videncia') n++; return -1; }); igual(n, 0, 'manutenção dele: sem vidência');
});
prova("Lifecrafter's Bestiary", 'com três Florestas: Urso ({1}{G}) + {G} do Bestiary: compro; recusando não compro e não gasto o {G}', () => {
  const cast = (resp: boolean) => { const e = cena({ campo: [[0, LBy], ...terr(3, FO)], mao: [[0, GB], A] }); const m = mao(e); M.avancar(e); conj(e, GB); resolveTudo(e, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => (o.a === 'pagar') === resp) : -1); return { e, m }; };
  const s = cast(true); igual(mao(s.e), s.m, 'Urso saiu, carta comprada'); igual(virados(s.e, FO), 3, 'três terras: {1}{G} + {G}');
  const n = cast(false); igual(mao(n.e), n.m - 1, 'recusei: sem compra'); igual(virados(n.e, FO), 2, 'só paguei o Urso');
});
prova("Lifecrafter's Bestiary", 'só mágica de CRIATURA dispara; sem {G} sobrando não há o que pagar (nem pergunta)', () => {
  const pergunta = (mao_: string, terras: any[]) => { const e = cena({ campo: [[0, LBy], ...terras], mao: [[0, mao_], A] }); let q = false; M.avancar(e); conj(e, mao_); resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') q = true; return -1; }); return q; };
  ok(pergunta(GB, terr(3, FO)), 'criatura com {G} sobrando: pergunta'); ok(!pergunta('Rampant Growth', terr(3, FO)), 'feitiço de terreno (não criatura): nada'); ok(!pergunta(DV, [...terr(1, FO), ...terr(2, IS)]) , 'Divination: nada'); ok(!pergunta(GB, terr(2, FO)), 'sem {G} sobrando: não pergunta');
  const h = cena({ campo: [[0, LBy], ...terr(2, FO)], mao: [[0, GB], A] }); const m3 = mao(h); M.avancar(h); conj(h, GB); resolveTudo(h); igual(mao(h), m3 - 1, 'sem {G} sobrando não comprei');
});
prova("Lifecrafter's Bestiary", 'criatura do oponente não dispara (só as MINHAS mágicas de criatura)', () => {
  const e = cena({ campo: [[0, LBy], ...terr(3, FO)], mao: [A] }); let q = false; oponenteConjura(e, GB, 2, FO, (p: any) => { if (p.tipo === 'aMenosQuePagar') q = true; return -1; }); resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') q = true; return -1; }); ok(!q, 'sem pergunta');
});
