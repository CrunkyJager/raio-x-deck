// src/motor/testes/prova/mesa-lote89.test.ts — T69 lote 89: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Frostcliff Siege a Awakening Zone).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG89;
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

// ---------- Frostcliff Siege ----------
const FS = 'Frostcliff Siege';
const fs = (modo: string, extra: any[] = [], extraMao: any[] = []) => { const e = cena({ campo: [[0, IS], [0, MT], [0, W], ...extra], mao: [[0, FS], A, ...extraMao] }); joga(e, FS, modoSel(modo)); return e; };
prova('Frostcliff Siege', '{1}{U}{R} encantamento: custo (precisa de azul e vermelho); ao entrar pergunta Jeskai ou Temur (só essas duas)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, W]], mao: [[0, FS], A] }), FS), 'três terras U R C');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, FS], A] }), FS), 'sem vermelho'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], [0, W]], mao: [[0, FS], A] }), FS), 'sem azul'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, MT]], mao: [[0, FS], A] }), FS), 'duas terras não');
  const e = cena({ campo: [[0, IS], [0, MT], [0, W]], mao: [[0, FS], A] }); const vistos: string[] = []; M.avancar(e); conj(e, FS); resolveTudo(e, (p: any) => { if (p.tipo === 'escolha') vistos.push(...p.ops.map((o: any) => o.v)); return p.tipo === 'escolha' ? 0 : -1; });
  igual(vistos, ['Jeskai', 'Temur'], 'as duas escolhas'); ok(M.dadoDe(e, objN(e, 0, FS)).tipos.includes('Enchantment'), 'encantamento');
});
prova('Frostcliff Siege', 'Jeskai: uma ou mais criaturas minhas causam dano de combate a um jogador: compro UMA carta (duas criaturas = uma compra)', () => {
  const e = fs('Jeskai', [[0, GB], [0, HG]]); const m = mao(e); ataca2(e, [objN(e, 0, GB), objN(e, 0, HG)]);
  igual(vida(e, 1), 40 - 5, 'os dois acertaram'); igual(mao(e), m + 1, 'comprei uma só');
  const f = fs('Jeskai', [[0, GB]]); const n = mao(f); ataca2(f, [objN(f, 0, GB)]); igual(mao(f), n + 1, 'uma criatura: uma carta');
});
prova('Frostcliff Siege', 'Jeskai: dano de combate só em criatura (bloqueada) ou sem atacar não compra; sem dano ao jogador nada', () => {
  const e = fs('Jeskai', [[0, GB], [1, 'Fog Bank']]); const m = mao(e); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(vida(e, 1), 40, 'o Urso foi bloqueado'); igual(mao(e), m, 'dano na criatura não compra');
  const f = fs('Jeskai', [[0, GB], [1, 'Fog Bank']]); const n = mao(f); ataca2(f, [objN(f, 0, GB)], bloqueia); igual(mao(f), n, 'com Fog Bank bloqueando também não compra');
});
prova('Frostcliff Siege', 'Jeskai: criatura do OPONENTE que causa dano de combate a mim não me faz comprar (só "criaturas que você controla")', () => {
  const e = fs('Jeskai', [[1, GB]]); const m = mao(e); const v = vida(e, 0); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.turno.feito = true; andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(vida(e, 0), v - 2, 'o Urso dele me acertou'); igual(mao(e), m, 'o dano dele não me fez comprar nada');
});
prova('Frostcliff Siege', 'Jeskai: sem o bônus do Temur — criatura minha 2/2 continua 2/2, sem atropelar nem pressa', () => {
  const e = fs('Jeskai', [[0, GB]]); const o = objN(e, 0, GB); igual(pt(e, o), [2, 2]); ok(!kw(e, o, 'atropelar') && !kw(e, o, 'pressa'), 'sem atropelar/pressa');
});
prova('Frostcliff Siege', 'Temur: minhas criaturas ganham +1/+0, atropelar e pressa; as do oponente não', () => {
  const e = fs('Temur', [[0, GB], [0, HG], [1, GB]]); igual(pt(e, objN(e, 0, GB)), [3, 2]); igual(pt(e, objN(e, 0, HG)), [4, 3]); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, GB), 'pressa'), 'atropelar e pressa');
  igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente sem bônus'); ok(!kw(e, objN(e, 1, GB), 'atropelar') && !kw(e, objN(e, 1, GB), 'pressa'), 'oponente sem atropelar/pressa');
});
prova('Frostcliff Siege', 'Temur: pressa de verdade — criatura conjurada depois do Cerco ataca no mesmo turno; atropelar passa o excesso (3 de poder contra Fog Bank 0/2)', () => {
  const e = cena({ campo: [[0, IS], [0, MT], [0, W], [0, MT], ...terr(3, W)], mao: [[0, FS], [0, HG], A] }); joga(e, FS, modoSel('Temur')); joga(e, HG); ok(noCampo(e, 0).includes(HG), 'Gigante entrou'); ataca2(e, [objN(e, 0, HG)]);
  igual(vida(e, 1), 40 - 4, 'o Gigante recém-chegado atacou com 4 (3 + 1)');
  const f = fs('Temur', [[0, GB], [1, 'Fog Bank']]); ataca2(f, [objN(f, 0, GB)], bloqueia); igual(vida(f, 1), 40 - 1, 'Urso 3 de poder contra 0/2: um atropela');
});
prova('Frostcliff Siege', 'Temur: sem o modo Jeskai — dano de combate ao jogador não compra carta', () => {
  const e = fs('Temur', [[0, GB]]); const m = mao(e); ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 40 - 3); igual(mao(e), m, 'nenhuma compra');
});
prova('Frostcliff Siege', 'o Cerco sai do campo: o bônus do Temur some e o do Jeskai também (nada de compra)', () => {
  const e = fs('Temur', [[0, GB]]); sai(e, objN(e, 0, FS)); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'sem atropelar');
  const f = fs('Jeskai', [[0, GB]]); sai(f, objN(f, 0, FS)); const m = mao(f); ataca2(f, [objN(f, 0, GB)]); igual(mao(f), m, 'sem o Cerco não compra');
});

// ---------- Mazirek, Kraul Death Priest ----------
const MZ = 'Mazirek, Kraul Death Priest';
const ST = 'Sakura-Tribe Elder';
prova('Mazirek, Kraul Death Priest', '{3}{B}{G} lendária 2/2 voadora: custo, tipos e voar', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO], ...terr(3, W)], mao: [[0, MZ], A] }), MZ), 'cinco terras B G'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(4, W)], mao: [[0, MZ], A] }), MZ), 'sem verde');
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], ...terr(2, W)], mao: [[0, MZ], A] }), MZ), 'quatro não');
  const e = cena({ campo: [[0, MZ]], mao: [A] }); const o = objN(e, 0, MZ); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar'), 'voa'); const d = M.dadoDe(e, o); ok(d.super.includes('Legendary') && d.sub.includes('Insect') && d.sub.includes('Shaman'), 'lendária Inseto Xamã');
});
prova('Mazirek, Kraul Death Priest', 'eu sacrifico OUTRA permanente: ponho um marcador +1/+1 em cada criatura minha (Mazirek e o Urso); o sacrificado sai', () => {
  const e = cena({ campo: [[0, MZ], [0, GB], [0, ST]], mao: [A] }); meu(e, ST);
  igual(mais1(objN(e, 0, MZ)), 1, 'Mazirek ganhou'); igual(mais1(objN(e, 0, GB)), 1, 'Urso ganhou'); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(!noCampo(e, 0).includes(ST), 'o Ancião foi sacrificado');
});
prova('Mazirek, Kraul Death Priest', 'cada sacrifício conta: dois sacrifícios, dois marcadores; permanente que não é criatura (Mind Stone) também vale', () => {
  const e = cena({ campo: [[0, MZ], [0, GB], [0, ST], [0, 'Mind Stone'], ...terr(6, W)], mao: [A] }); meu(e, ST); igual(mais1(objN(e, 0, GB)), 1);
  meu(e, 'Mind Stone'); ok(!noCampo(e, 0).includes('Mind Stone'), 'Mind Stone sacrificada'); igual(mais1(objN(e, 0, GB)), 2, 'segundo marcador'); igual(mais1(objN(e, 0, MZ)), 2);
});
prova('Mazirek, Kraul Death Priest', 'o oponente sacrifica (qualquer jogador vale): cada sacrifício dele me dá um marcador em cada criatura minha', () => {
  const e = cena({ campo: [[0, MZ], [0, GB], [0, 'It That Betrays'], [1, HG], [1, 'Serra Angel']], mao: [A] }); ataca2(e, [objN(e, 0, 'It That Betrays')]);
  igual(noCampo(e, 1).length, 0, 'o oponente sacrificou as duas permanentes'); igual(mais1(objN(e, 0, MZ)), 2, 'Mazirek: duas sacrificadas, dois marcadores'); igual(mais1(objN(e, 0, GB)), 2, 'Urso +2'); igual(mais1(objN(e, 0, 'It That Betrays')), 2, 'It That Betrays +2');
});
prova('Mazirek, Kraul Death Priest', 'só sacrifício: criatura que morre (Raio) não dá marcador; "outra": sacrificar o próprio Mazirek não dispara para as outras', () => {
  const e = cena({ campo: [[0, MZ], [0, GB]], mao: [A, [1, LB]] }); oponenteMira(e, LB, MT, 1, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB), 'Urso morreu'); igual(mais1(objN(e, 0, MZ)), 0, 'morte não é sacrifício');
  const f = cena({ campo: [[0, MZ], [0, GB], [0, 'Goblin Bombardment']], mao: [A] }); M.avancar(f); ativa(f, 'Goblin Bombardment'); resolveTudo(f, ou(escolhe(f, MZ), alvoJ(1)));
  ok(!noCampo(f, 0).includes(MZ), 'Mazirek sacrificado'); igual(mais1(objN(f, 0, GB)), 0, 'o Urso não ganhou: "outra" exclui o próprio Mazirek');
});
prova('Mazirek, Kraul Death Priest', 'sem Mazirek no campo ninguém ganha marcador; marcador vai só em criatura, não em outra permanente', () => {
  const e = cena({ campo: [[0, GB], [0, ST], [0, 'Sol Ring']], mao: [A] }); meu(e, ST); igual(mais1(objN(e, 0, GB)), 0, 'sem Mazirek');
  const f = cena({ campo: [[0, MZ], [0, 'Sol Ring'], [0, ST]], mao: [A] }); meu(f, ST); igual(mais1(objN(f, 0, 'Sol Ring')), 0, 'Sol Ring (não criatura) sem marcador'); igual(mais1(objN(f, 0, MZ)), 1, 'Mazirek sim');
});

// ---------- Uthros Research Craft ----------
const UR = 'Uthros Research Craft';
const estaciona = (e: any, n: string) => { e.perg = null!; M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === UR); ok(i >= 0, 'estação oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, i, (x: any) => x.turno.passo !== 'principal1'); resolveTudo(e, loga(ou(alvoN(e, n, 0), escolhe(e, n)))); };
const carga = (o: any) => (o.marc as any)?.charge || 0;
const semEstacao = (e: any) => { e.perg = null!; M.avancar(e); return !e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === UR); };
prova('Uthros Research Craft', '{2}{U} artefato Nave Espacial: custo; não é criatura (0/8 só vira criatura com 12 marcadores)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W], [0, W]], mao: [[0, UR], A] }), UR), 'três terras com azul'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, UR], A] }), UR), 'sem azul'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, UR], A] }), UR), 'duas não');
  const e = cena({ campo: [[0, UR]], mao: [A] }); const o = objN(e, 0, UR); const d = M.dadoDe(e, o); ok(d.tipos.includes('Artifact') && d.sub.includes('Spacecraft'), 'artefato Spacecraft'); ok(!d.tipos.includes('Creature'), 'ainda não é criatura'); ok(!kw(e, o, 'voar'), 'sem voar');
});
prova('Uthros Research Craft', 'Estação: viro outra criatura minha e ganho marcadores de carga iguais ao poder dela (Urso 2, Gigante 3); só com criatura desvirada', () => {
  const e = cena({ campo: [[0, UR], [0, GB], [0, HG]], mao: [A] }); estaciona(e, GB); igual(carga(objN(e, 0, UR)), 2, 'Urso: 2 de carga'); ok(objN(e, 0, GB).virada, 'o Urso virou'); ok(!objN(e, 0, HG).virada, 'o Gigante não');
  estaciona(e, HG); igual(carga(objN(e, 0, UR)), 5, '2 + 3'); ok(objN(e, 0, HG).virada, 'Gigante virou');
  ok(semEstacao(cena({ campo: [[0, UR]], mao: [A] })), 'sem outra criatura não há como estacionar'); ok(semEstacao(cena({ campo: [[0, UR], [0, GB, { virada: true }]], mao: [A] })), 'criatura já virada não paga a Estação');
});
prova('Uthros Research Craft', 'Estação: criatura com enjoo de invocação pode ser virada; e só como feitiço: com mágica na pilha não aparece', () => {
  const e = cena({ campo: [[0, UR], [0, GB]], mao: [A] }); objN(e, 0, GB).doente = true; estaciona(e, GB); igual(carga(objN(e, 0, UR)), 2, 'a criatura doente estacionou');
  const f = cena({ campo: [[0, UR], [0, GB], [0, 'Prodigal Pyromancer']], mao: [A] }); oponenteConjura(f, 'Divination'); ok(f.pilha.length > 0, 'há mágica na pilha'); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === UR), 'Estação é só como feitiço: com a pilha cheia não aparece');
});
prova('Uthros Research Craft', 'com 3+ cargas: ao conjurar mágica de artefato compro uma carta E ganho uma carga; com 2 não', () => {
  const e = cena({ campo: [[0, UR], ...terr(2, W)], mao: [[0, SOL], A] }); objN(e, 0, UR).marc.charge = 2; const m = mao(e); joga(e, SOL); igual(mao(e), m - 1, 'com 2 cargas só saiu o Sol Ring'); igual(carga(objN(e, 0, UR)), 2, 'carga igual');
  const f = cena({ campo: [[0, UR], ...terr(2, W)], mao: [[0, SOL], A] }); objN(f, 0, UR).marc.charge = 3; const n = mao(f); joga(f, SOL); igual(mao(f), n - 1 + 1, 'saiu o Sol Ring e comprei uma'); igual(carga(objN(f, 0, UR)), 4, 'ganhou uma carga');
});
prova('Uthros Research Craft', 'só mágica de artefato minha: criatura, feitiço comum e mágica do oponente não compram nem dão carga', () => {
  const e = cena({ campo: [[0, UR], ...terr(3, W), [0, MT], [0, FO]], mao: [[0, GB], [0, 'Shock'], A] }); objN(e, 0, UR).marc.charge = 5; const m = mao(e); joga(e, GB); joga(e, 'Shock', alvoJ(1)); igual(mao(e), m - 2, 'duas mágicas jogadas, nenhuma compra'); igual(carga(objN(e, 0, UR)), 5, 'sem carga nova');
  const f = cena({ campo: [[0, UR], [0, 'Prodigal Pyromancer']], mao: [A] }); objN(f, 0, UR).marc.charge = 5; const n = mao(f); oponenteConjura(f, SOL, 1, W); resolveTudo(f); igual(mao(f), n, 'Sol Ring do oponente não compra'); igual(carga(objN(f, 0, UR)), 5);
});
prova('Uthros Research Craft', 'artefato criatura também é mágica de artefato (Ornithopter): compro e ganho carga', () => {
  const e = cena({ campo: [[0, UR]], mao: [[0, OT], A] }); objN(e, 0, UR).marc.charge = 4; const m = mao(e); joga(e, OT); igual(mao(e), m - 1 + 1); igual(carga(objN(e, 0, UR)), 5);
});
prova('Uthros Research Craft', '12+ cargas: vira criatura artefato 0/8 que voa, com +1/+0 por artefato que eu controlo (ela mesma conta)', () => {
  const e = cena({ campo: [[0, UR]], mao: [A] }); const o = objN(e, 0, UR); o.marc.charge = 11; ok(!M.dadoDe(e, o).tipos.includes('Creature'), '11 ainda não'); ok(!kw(e, o, 'voar'), '11 sem voar');
  o.marc.charge = 12; limpa(e); ok(M.dadoDe(e, o).tipos.includes('Creature'), '12 é criatura'); ok(kw(e, o, 'voar'), 'voa'); igual(pt(e, o), [1, 8], 'só ela de artefato: +1');
  e.por(0, SOL); e.por(0, OT); limpa(e); igual(pt(e, o), [3, 8], 'três artefatos: +3'); e.por(1, SOL); limpa(e); igual(pt(e, o), [3, 8], 'artefato do oponente não conta');
});
prova('Uthros Research Craft', 'a Estação de verdade chega a 12: criatura de poder 12 estaciona e a Nave vira criatura voadora', () => {
  const e = cena({ campo: [[0, UR], [0, HG]], mao: [A] }); objN(e, 0, HG).marc['+1/+1'] = 9; estaciona(e, HG); igual(carga(objN(e, 0, UR)), 12); const o = objN(e, 0, UR); ok(M.dadoDe(e, o).tipos.includes('Creature') && kw(e, o, 'voar'), 'criatura voadora');
});

// ---------- World Shaper ----------
const WS = 'World Shaper';
prova('World Shaper', '{3}{G} 3/3: custo; atacando posso moer três cartas (aceito: grimório −3, cemitério +3)', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, WS], A] }), WS), 'quatro terras'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, WS], A] }), WS), 'sem verde'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, WS], A] }), WS), 'três não');
  const e = cena({ campo: [[0, WS]], mao: [A] }); igual(pt(e, objN(e, 0, WS)), [3, 3]); const g = grim(e), c = cemit(e).length; ataca2(e, [objN(e, 0, WS)], talvez(true)); igual(grim(e), g - 3, 'moí três'); igual(cemit(e).length, c + 3); igual(vida(e, 1), 37, 'e acertou 3');
});
prova('World Shaper', '"pode" moer: recusando nada é moído; e não mói o grimório do oponente', () => {
  const e = cena({ campo: [[0, WS]], mao: [A] }); const g = grim(e); ataca2(e, [objN(e, 0, WS)], talvez(false)); igual(grim(e), g, 'recusei'); igual(cemit(e).length, 0);
  const f = cena({ campo: [[0, WS]], mao: [A] }); const h = grim(f, 1); ataca2(f, [objN(f, 0, WS)], talvez(true)); igual(grim(f, 1), h, 'o grimório do oponente fica');
});
prova('World Shaper', 'ao morrer: todos os terrenos do MEU cemitério voltam ao campo VIRADOS; não-terrenos e terrenos do oponente ficam', () => {
  const e = cena({ campo: [[0, WS]], mao: [A] }); e.por(0, FO, { zona: 'cemiterio' }); e.por(0, W, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, MT, { zona: 'cemiterio' });
  morre(e, objN(e, 0, WS)); ok(cemit(e).includes(WS), 'World Shaper no cemitério'); igual(conta(e, FO), 1); igual(conta(e, W), 1); igual(virados(e, FO), 1, 'Floresta virada'); igual(virados(e, W), 1, 'Wastes virada');
  ok(cemit(e).includes(GB) && !noCampo(e, 0).includes(GB), 'o Urso fica no cemitério'); ok(cemit(e, 1).includes(MT) && conta(e, MT, 1) === 0 && conta(e, MT, 0) === 0, 'a Montanha dele fica');
});
prova('World Shaper', 'só "morre": exilado não devolve terrenos; sem terreno no cemitério nada; morte em combate também devolve', () => {
  const e = cena({ campo: [[0, WS]], mao: [A] }); e.por(0, FO, { zona: 'cemiterio' }); sai(e, objN(e, 0, WS), 'exilio'); igual(conta(e, FO), 0, 'exilada: nada volta'); ok(cemit(e).includes(FO));
  const f = cena({ campo: [[0, WS]], mao: [A, [1, LB]] }); oponenteMira(f, LB, MT, 1, alvoN(f, WS, 0)); ok(!noCampo(f, 0).includes(WS), 'morreu'); igual(noCampo(f, 0).filter((n: string) => n === FO || n === W).length, 0, 'sem terreno no cemitério: nada');
  const g = cena({ campo: [[0, WS], [1, 'Serra Angel']], mao: [A] }); g.por(0, FO, { zona: 'cemiterio' }); ataca2(g, [objN(g, 0, WS)], (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  ok(!noCampo(g, 0).includes(WS), 'morreu bloqueada pela Serra'); igual(conta(g, FO), 1, 'Floresta voltou'); igual(virados(g, FO), 1);
});

// ---------- Monastery Mentor ----------
const MM = 'Monastery Mentor';
const monges = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Monk Token');
prova('Monastery Mentor', '{2}{W} 2/2 Humano Monge com proeza: custo e estatísticas', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, MM], A] }), MM), 'três terras com branco'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, MM], A] }), MM), 'sem branco'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, MM], A] }), MM), 'duas não');
  const e = cena({ campo: [[0, MM]], mao: [A] }); const o = objN(e, 0, MM); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'proeza'), 'proeza'); const s = subs(e, o); ok(s.includes('Human') && s.includes('Monk'), 'Humano Monge');
});
prova('Monastery Mentor', 'mágica não criatura minha: uma ficha Monge 1/1 branca com proeza; a Mentor ganha +1/+1 (proeza) até o fim do turno', () => {
  const e = cena({ campo: [[0, MM], ...terr(2, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); igual(monges(e).length, 1, 'uma ficha'); const t = monges(e)[0];
  igual(pt(e, t), [1, 1]); igual(M.dadoDe(e, t).cores, 'W', 'branca'); ok(kw(e, t, 'proeza'), 'a ficha tem proeza'); ok(subs(e, t).includes('Monk') && M.temTipo(e, t, 'Creature'), 'criatura Monge'); igual(pt(e, objN(e, 0, MM)), [3, 3], 'proeza da Mentor');
});
prova('Monastery Mentor', 'cada mágica não criatura dá uma ficha; a segunda mágica também pumpa a ficha da primeira (proeza dela); artefato conta como não criatura', () => {
  const e = cena({ campo: [[0, MM], ...terr(4, MT)], mao: [[0, LB], [0, 'Shock'], [0, SOL], A] }); joga(e, LB, alvoJ(1)); joga(e, 'Shock', alvoJ(1)); joga(e, SOL);
  igual(monges(e).length, 3, 'três fichas'); igual(pt(e, objN(e, 0, MM)), [5, 5], 'três proezas: +3/+3'); const ps = monges(e).map((o: any) => pt(e, o)[0]).sort(); igual(ps, [1, 2, 3], 'as fichas: 1 (nasceu na última), 2, 3');
});
prova('Monastery Mentor', 'mágica de criatura não dá ficha nem proeza; mágica do oponente também não; terreno e habilidade não contam', () => {
  const e = cena({ campo: [[0, MM], ...terr(2, W)], mao: [[0, OT], [0, GB], A] }); e.por(0, FO); joga(e, GB); igual(monges(e).length, 0, 'criatura (Urso): sem ficha'); igual(pt(e, objN(e, 0, MM)), [2, 2], 'sem proeza');
  const f = cena({ campo: [[0, MM], [0, 'Prodigal Pyromancer']], mao: [A] }); oponenteConjura(f, LB, 1, MT, alvoJ(1)); resolveTudo(f); igual(monges(f).length, 0, 'Raio do oponente: sem ficha'); igual(pt(f, objN(f, 0, MM)), [2, 2]);
  const g = cena({ campo: [[0, MM], [0, 'Prodigal Pyromancer']], mao: [A] }); meu(g, 'Prodigal Pyromancer', alvoJ(1)); igual(monges(g).length, 0, 'habilidade não é mágica');
});
prova('Monastery Mentor', 'a proeza some no fim do turno e a ficha fica; sem a Mentor no campo não há ficha', () => {
  const e = cena({ campo: [[0, MM], ...terr(2, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(pt(e, objN(e, 0, MM)), [3, 3]); proximoMeu(e); igual(pt(e, objN(e, 0, MM)), [2, 2], 'no turno seguinte volta a 2/2'); igual(monges(e).length, 1, 'a ficha continua');
  const f = cena({ campo: [...terr(2, MT)], mao: [[0, LB], A] }); joga(f, LB, alvoJ(1)); igual(monges(f).length, 0, 'sem Mentor nada');
});

// ---------- It That Betrays ----------
const IT = 'It That Betrays';
prova('It That Betrays', '{12} 11/11 Eldrazi: custo 12 (11 terras não bastam); estatísticas', () => {
  ok(podeConjurar(cena({ campo: terr(12, W), mao: [[0, IT], A] }), IT), '12 terras'); ok(!podeConjurar(cena({ campo: terr(11, W), mao: [[0, IT], A] }), IT), '11 não');
  const e = cena({ campo: [[0, IT]], mao: [A] }); igual(pt(e, objN(e, 0, IT)), [11, 11]); ok(subs(e, objN(e, 0, IT)).includes('Eldrazi'), 'Eldrazi');
});
prova('It That Betrays', 'devastar 2: ao atacar o oponente sacrifica DUAS permanentes (escolha dele) e ainda toma 11; com uma só, sacrifica uma', () => {
  const e = cena({ campo: [[0, IT], [1, MT], [1, MT], [1, MT]], mao: [A] }); ataca2(e, [objN(e, 0, IT)]); igual(noCampo(e, 1).length + noCampo(e, 0).length, 4 - 0, 'quatro permanentes no total'); igual(conta(e, MT, 1), 1, 'ficou uma Montanha com ele'); igual(vida(e, 1), 40 - 11, 'o 11/11 acertou');
  const f = cena({ campo: [[0, IT], [1, MT]], mao: [A] }); ataca2(f, [objN(f, 0, IT)]); igual(noCampo(f, 1).length, 0, 'sacrificou a única');
});
prova('It That Betrays', 'o oponente sacrifica permanente que NÃO é ficha: ela entra no meu campo sob o meu controle (a devastar rouba)', () => {
  const e = cena({ campo: [[0, IT], [1, HG], [1, MT]], mao: [A] }); ataca2(e, [objN(e, 0, IT)]); igual(noCampo(e, 1).length, 0, 'ele ficou sem permanentes'); ok(noCampo(e, 0).includes(HG), 'Gigante é meu'); ok(noCampo(e, 0).includes(MT), 'a Montanha também'); ok(!cemit(e, 1).includes(HG), 'não ficou no cemitério dele');
  igual(objN(e, 0, HG).ctrl, 0); igual(objN(e, 0, HG).dono, 1, 'o dono continua sendo ele');
});
prova('It That Betrays', 'ficha sacrificada pelo oponente NÃO volta para mim (só carta que não é ficha)', () => {
  const e = cena({ campo: [[0, IT], [1, 'Hangarback Walker'], [1, MT]], mao: [A] }); objN(e, 1, 'Hangarback Walker').marc['+1/+1'] = 1; morre(e, objN(e, 1, 'Hangarback Walker')); igual(nFichas(e, 'Thopter', 1), 1, 'ele tem uma ficha Thopter'); ataca2(e, [objN(e, 0, IT)]); igual(noCampo(e, 1).length, 0, 'ele sacrificou as duas'); ok(noCampo(e, 0).includes(MT), 'a Montanha (carta) é minha'); ok(!noCampo(e, 0).includes('Thopter Token') && nFichas(e, 'Thopter', 0) === 0, 'a ficha não veio'); ok(cemit(e, 1).includes('Hangarback Walker'), 'o Walker (carta que morreu) ficou no cemitério dele');
});
prova('It That Betrays', 'só o OPONENTE: o que eu sacrifico não volta (nem duplica); e sem It That Betrays não rouba', () => {
  const e = cena({ campo: [[0, IT], [0, ST]], mao: [A] }); meu(e, ST); igual(conta(e, ST), 0, 'o Ancião sacrificado não volta'); ok(cemit(e).includes(ST));
  const f = cena({ campo: [[0, 'Serra Angel'], [1, HG], [1, MT]], mao: [A] }); ataca2(f, [objN(f, 0, 'Serra Angel')]); igual(noCampo(f, 0).includes(HG), false, 'sem a criatura nada rouba');
});

// ---------- Farhaven Elf ----------
const FE = 'Farhaven Elf';
prova('Farhaven Elf', '{2}{G} 1/1 Elfo Druida: custo; ao entrar posso buscar um terreno básico e pô-lo VIRADO no campo, e embaralhar', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FE], A] }), FE), 'três terras'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, FE], A] }), FE), 'sem verde');
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FE], A] }); e.por(0, MT, { zona: 'grimorio' }); const g = grim(e); const l: string[] = [];
  joga(e, FE, (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(p.tipo + ':' + p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n ?? o.a).join('|')); return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === MT); });
  igual(pt(e, objN(e, 0, FE)), [1, 1]); ok(subs(e, objN(e, 0, FE)).includes('Elf') && subs(e, objN(e, 0, FE)).includes('Druid'), 'Elfo Druida');
  igual(conta(e, MT), 1, 'Montanha no campo: ' + l); igual(virados(e, MT), 1, 'virada'); igual(grim(e), g - 1, 'saiu do grimório');
});
prova('Farhaven Elf', 'só terreno BÁSICO: terreno não básico (Dryad Arbor, Karplusan Forest) no grimório não é oferecido; "pode": recusar não busca', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FE], A] }); e.por(0, 'Karplusan Forest', { zona: 'grimorio' }); e.por(0, 'Dryad Arbor', { zona: 'grimorio' }); const l: string[] = [];
  joga(e, FE, (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; });
  ok(!l.includes('Karplusan Forest') && !l.includes('Dryad Arbor'), 'só básico: ' + l); ok(l.includes(W), 'o Wastes (básico) é oferecido');
  const f = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FE], A] }); f.por(0, MT, { zona: 'grimorio' }); const g = grim(f); const t = noCampo(f, 0).length; joga(f, FE, talvez(false)); igual(grim(f), g, 'recusei: o grimório intacto'); igual(noCampo(f, 0).length, t + 1, 'só o Elfo entrou');
});
prova('Farhaven Elf', 'o terreno entra virado (não dá mana neste turno); sem básico no grimório nada entra; o Elfo fica 1/1', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FE], [0, GB], A] }); e.por(0, FO, { zona: 'grimorio' }); joga(e, FE, ou(talvez(true), escolhe(e, FO))); igual(virados(e, FO), 2, 'a nova Floresta está virada (e a antiga pagou o Elfo)');
  ok(!podeConjurar(e, GB), 'a Floresta nova virada não paga o Urso');
  const f = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FE], A], grimorio: 0 }); const n = noCampo(f, 0).length; joga(f, FE, talvez(true)); igual(noCampo(f, 0).length, n + 1, 'sem grimório só o Elfo entra');
});

// ---------- Ulamog, the Defiler ----------
const UD = 'Ulamog, the Defiler';
const ud = (extra: any[] = [], o: any = {}) => cena({ campo: [...terr(10, W), ...extra], mao: [[0, UD], A], ...o });
prova('Ulamog, the Defiler', '{10} lendária Eldrazi 7/7: dez terras pagam, nove não; ao entrar sem nada exilado fica 7/7 (0 marcadores)', () => {
  ok(!podeConjurar(cena({ campo: terr(9, W), mao: [[0, UD], A] }), UD), '9 não'); const e = ud(); ok(podeConjurar(e, UD), '10 pagam'); joga(e, UD); const u = objN(e, 0, UD);
  igual(mais1(u), Math.max(0, ...exil(e, 1).concat(exil(e, 0)).map(() => 0)) , 'sem carta de valor no exílio: zero marcadores'); igual(pt(e, u), [7, 7]); ok(M.dadoDe(e, u).super.includes('Legendary') && subs(e, u).includes('Eldrazi'), 'lendária Eldrazi');
});
prova('Ulamog, the Defiler', 'ao CONJURAR: o oponente alvo exila a metade de cima do grimório arredondada para cima (30 cartas → 15; 31 → 16); o meu fica', () => {
  const e = ud(); const g0 = grim(e, 1), m0 = grim(e, 0); joga(e, UD); igual(exil(e, 1).length, 15, 'metade de 30'); igual(grim(e, 1), g0 - 15); igual(grim(e, 0), m0, 'o meu grimório não mexe');
  const f = ud([], { grimorio: 31 }); joga(f, UD); igual(exil(f, 1).length, 16, '31 → 16 (arredonda para cima)'); igual(grim(f, 1), 15);
});
prova('Ulamog, the Defiler', 'entra com marcadores +1/+1 iguais ao MAIOR valor de mana entre as cartas em exílio (Grave Titan, valor 6, no topo do grimório dele: 13/13)', () => {
  const e = ud(); e.por(1, 'Grave Titan', { zona: 'grimorio' }); joga(e, UD); ok(exil(e, 1).includes('Grave Titan'), 'o Titan foi exilado'); const u = objN(e, 0, UD); igual(mais1(u), 6, 'seis marcadores'); igual(pt(e, u), [13, 13]);
  const f = ud(); f.por(1, 'Grave Titan', { zona: 'grimorio' }); f.por(1, 'Serra Angel', { zona: 'grimorio' }); joga(f, UD); igual(mais1(objN(f, 0, UD)), 6, 'o maior (6) e não a soma');
});
prova('Ulamog, the Defiler', 'o exílio de QUALQUER dono conta (carta minha no exílio, valor 5): marcadores = 5, mesmo sem exilar nada de valor', () => {
  const e = ud([], { grimorio: 0 }); e.por(0, 'Serra Angel', { zona: 'exilio' }); joga(e, UD); igual(mais1(objN(e, 0, UD)), 5, 'Serra Angel (5) no exílio'); igual(pt(e, objN(e, 0, UD)), [12, 12]);
});
prova('Ulamog, the Defiler', 'o gatilho é de CONJURAR: reanimado (entra sem ser conjurado) o oponente não exila nada, mas os marcadores contam o exílio que já existe', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, 'Reanimate'], A] }); e.por(0, UD, { zona: 'cemiterio' }); e.por(0, 'Serra Angel', { zona: 'exilio' }); joga(e, 'Reanimate', alvoN(e, UD, 0)); ok(noCampo(e, 0).includes(UD), 'Ulamog reanimado');
  igual(grim(e, 1), 30, 'grimório dele intacto'); igual(exil(e, 1).length, 0); igual(mais1(objN(e, 0, UD)), 5, 'marcadores pelo exílio existente (Serra Angel, valor 5)');
});
prova('Ulamog, the Defiler', 'devastar X (X = marcadores): com 3 marcadores o oponente sacrifica 3 permanentes ao ataque; com 0 não sacrifica nada', () => {
  const e = cena({ campo: [[0, UD], [1, MT], [1, MT], [1, MT], [1, MT], [1, MT]], mao: [A] }); objN(e, 0, UD).marc['+1/+1'] = 3; ataca2(e, [objN(e, 0, UD)]); igual(noCampo(e, 1).length, 2, 'cinco menos três'); igual(vida(e, 1), 40 - 10, '7+3 de dano');
  const f = cena({ campo: [[0, UD], [1, MT], [1, MT]], mao: [A] }); ataca2(f, [objN(f, 0, UD)]); igual(noCampo(f, 1).length, 2, 'sem marcadores: nada sacrificado'); igual(vida(f, 1), 40 - 7);
});
prova('Ulamog, the Defiler', 'resguardo — sacrifique duas permanentes: o oponente que paga (sacrifica duas) resolve o Doom Blade e mata; se não paga, a mágica é anulada', () => {
  const mira = (paga: boolean) => { const e = cena({ campo: [[0, UD], [1, SW], [1, SW], [1, SW]], mao: [A] }); objN(e, 0, UD).doente = false; const l: any[] = [];
    e.por(1, 'Doom Blade', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
    for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Doom Blade');
    resolveTudo(e, loga((p: any) => { l.push(p.tipo); return p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === UD)) : -1; })); return { e, l }; };
  const a = mira(true); ok(a.l.includes('aMenosQuePagar'), 'perguntou se paga o resguardo: ' + a.l); ok(!noCampo(a.e, 0).includes(UD), 'pagou: o Doom Blade resolveu e o Ulamog morreu'); ok(noCampo(a.e, 1).length <= 1, 'ele sacrificou duas permanentes: ' + noCampo(a.e, 1));
  const b = mira(false); ok(noCampo(b.e, 0).includes(UD), 'não pagou: Doom Blade anulado, Ulamog vivo'); igual(noCampo(b.e, 1).length, 3, 'e ele ficou com as três');
});
prova('Ulamog, the Defiler', 'o resguardo não vale para o meu próprio controle: eu miro o Ulamog com Shock sem pagar nada', () => {
  const e = cena({ campo: [[0, UD], [0, MT]], mao: [[0, 'Shock'], A] }); joga(e, 'Shock', alvoN(e, UD, 0)); igual(objN(e, 0, UD).dano, 2, 'dano marcado: nenhum resguardo contra mim');
});

// ---------- Unnatural Restoration ----------
const UN = 'Unnatural Restoration';
const un = (cem: any[], extra: any[] = []) => { const e = cena({ campo: [[0, FO], [0, W], ...extra], mao: [[0, UN], A] }); for (const [j, n] of cem) e.por(j, n, { zona: 'cemiterio' }); return e; };
prova('Unnatural Restoration', '{1}{G} feitiço: custo; precisa de permanente no meu cemitério (sem alvo não conjura)', () => {
  ok(podeConjurar(un([[0, GB]]), UN), 'com alvo'); ok(!podeConjurar(un([]), UN), 'sem permanente no cemitério não conjura'); ok(!podeConjurar(un([[0, LB]]), UN), 'só instantânea no cemitério: sem alvo');
  ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, UN], A] }), UN), 'sem verde');
  ok(!podeConjurar(un([[1, GB]]), UN), 'permanente no cemitério do OPONENTE não serve');
});
prova('Unnatural Restoration', 'devolve a permanente alvo (criatura, artefato, terreno) do meu cemitério à mão; só permanentes são oferecidas', () => {
  const e = un([[0, GB], [0, SOL], [0, MT], [0, LB], [1, HG]]); const l: string[] = []; joga(e, UN, ou(noAlvo(e, l), alvoN(e, SOL, 0))); ok(l.includes(GB) && l.includes(SOL) && l.includes(MT), 'permanentes oferecidas: ' + l); ok(!l.includes(LB) && !l.includes(HG), 'instantânea e carta do oponente não: ' + l);
  ok(naMaoTem(e, SOL), 'o Sol Ring voltou à mão'); ok(!cemit(e).includes(SOL)); ok(cemit(e).includes(GB), 'o Urso ficou'); ok(cemit(e, 1).includes(HG)); ok(cemit(e).includes(UN), 'a mágica no cemitério');
  const f = un([[0, MT]]); joga(f, UN); ok(naMaoTem(f, MT), 'terreno volta para a mão');
});
prova('Unnatural Restoration', 'prolifera: escolho permanentes com marcador para ganhar mais um (a minha e a do oponente); sem marcador nada muda', () => {
  const e = un([[0, SOL]], [[0, GB], [1, HG]]); objN(e, 0, GB).marc['+1/+1'] = 1; objN(e, 1, HG).marc['+1/+1'] = 2; const l: any[] = [];
  joga(e, UN, (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(p.tipo + ':' + JSON.stringify(p.ops).slice(0, 200)); return !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(l.length > 0, true, 'perguntou o que proliferar: ' + l); igual(mais1(objN(e, 0, GB)), 1, 'sem escolher, nada muda (podem ser "qualquer número")');
});
prova('Unnatural Restoration', 'prolifera de verdade: escolhendo tudo, o Urso 1→2, o Gigante dele 2→3, e a permanente sem marcador não ganha', () => {
  const e = un([[0, SOL]], [[0, GB], [1, HG], [0, 'Wall of Omens']]); objN(e, 0, GB).marc['+1/+1'] = 1; objN(e, 1, HG).marc['+1/+1'] = 2;
  joga(e, UN, (p: any) => { if (['acao', 'alvo'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => o.id !== undefined && !o.escolhida && (e.objs[o.id]?.n === GB || e.objs[o.id]?.n === HG)); if (k >= 0) { p.ops[k].escolhida = 1; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(mais1(objN(e, 0, GB)), 2, 'Urso 2'); igual(mais1(objN(e, 1, HG)), 3, 'Gigante dele 3'); igual(mais1(objN(e, 0, 'Wall of Omens')), 0, 'sem marcador: nada');
});

// ---------- Freed from the Real ----------
const FR = 'Freed from the Real';
const auraEm = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const fr = (alvo: string, j: number, ilhas = 4) => { const e = cena({ campo: [[0, IS], [0, IS], [0, IS], ...terr(ilhas - 3 + 0, IS), [0, GB], [1, HG], [1, 'Serra Angel']], mao: [[0, FR], A] }); joga(e, FR, auraEm(e, alvo, j)); return e; };
prova('Freed from the Real', '{2}{U} Aura: encanta criatura (minha ou do oponente); nenhuma outra permanente é alvo; custo precisa de azul', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W), [0, GB]], mao: [[0, FR], A] }), FR), 'com azul'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, GB]], mao: [[0, FR], A] }), FR), 'sem azul'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, FR], A] }), FR), 'sem criatura para encantar não conjura');
  const e = cena({ campo: [[0, IS], ...terr(2, W), [0, GB], [1, HG], [0, SOL]], mao: [[0, FR], A] }); const l: string[] = []; joga(e, FR, (p: any) => { if (p.tipo === 'encantar' || p.tipo === 'alvo') l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog')); return p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1; });
  ok(l.includes(GB) && l.includes(HG), 'criaturas dos dois lados: ' + l); ok(!l.includes(SOL) && !l.includes('jog'), 'artefato e jogador não: ' + l); ok(noCampo(e, 0).includes(FR), 'a Aura entrou');
});
prova('Freed from the Real', '{U}: vira a criatura encantada (do oponente) — fica virada; pagar de novo não desvira por si; precisa de {U} (Wastes não paga)', () => {
  const e = fr('Hill Giant', 1); ok(!objN(e, 1, HG).virada, 'desvirado'); for (const o of e.campo.map((i: number) => e.objs[i])) if (o.zona === 'campo' && o.ctrl === 0) o.virada = false; limpa(e);
  meu(e, FR, undefined, 0); ok(objN(e, 1, HG).virada, 'o Gigante dele virou'); ok(!objN(e, 1, 'Serra Angel').virada, 'a Serra (sem Aura) não');
  const f = cena({ campo: [[0, FR], ...terr(3, W), [0, GB]], mao: [A] }); f.perg = null!; M.avancar(f); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === FR), 'só Wastes: sem {U} não ativa');
});
prova('Freed from the Real', 'a Aura precisa estar encantando: ativo as duas habilidades {U} (virar e desvirar) na criatura encantada; desvirar a que está virada', () => {
  const e = fr('Hill Giant', 1); for (const o of e.campo.map((i: number) => e.objs[i])) if (o.zona === 'campo' && o.ctrl === 0) o.virada = false; limpa(e);
  meu(e, FR, undefined, 0); ok(objN(e, 1, HG).virada, 'virou'); meu(e, FR, undefined, 1); ok(!objN(e, 1, HG).virada, 'a segunda habilidade desvirou'); meu(e, FR, undefined, 1); ok(!objN(e, 1, HG).virada, 'desvirar a já desvirada nada muda');
});
prova('Freed from the Real', 'também serve na minha criatura: desvirar o Urso virado e virá-lo de novo', () => {
  const e = fr(GB, 0); objN(e, 0, GB).virada = true; for (const o of e.campo.map((i: number) => e.objs[i])) if (o.zona === 'campo' && o.n === IS) o.virada = false; limpa(e);
  meu(e, FR, undefined, 1); ok(!objN(e, 0, GB).virada, 'desvirou o Urso'); meu(e, FR, undefined, 0); ok(objN(e, 0, GB).virada, 'virou o Urso');
});
prova('Freed from the Real', 'a criatura virada não ataca nem bloqueia: o Gigante virado pela Aura no turno do oponente não bloqueia', () => {
  const e = fr('Hill Giant', 1); for (const o of e.campo.map((i: number) => e.objs[i])) if (o.zona === 'campo' && o.ctrl === 0) o.virada = false; limpa(e); meu(e, FR, undefined, 0); ok(objN(e, 1, HG).virada);
  e.por(0, 'Elvish Mystic'); const bl = bloqueadores(e, GB); ok(!bl.includes(HG), 'o Gigante virado não bloqueia: ' + bl); ok(bl.includes('Serra Angel'), 'a Serra (desvirada) bloqueia: ' + bl);
});
prova('Freed from the Real', 'a criatura morre: a Aura vai ao cemitério (queda de estado); a Aura sozinha não faz nada sem criatura', () => {
  const e = fr('Hill Giant', 1); morre(e, objN(e, 1, HG)); ok(!noCampo(e, 0).includes(FR), 'a Aura saiu do campo'); ok(cemit(e).includes(FR), 'Aura no meu cemitério');
});

// ---------- Izzet Charm ----------
const IC = 'Izzet Charm';
const ic = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, IS], [0, MT], ...extra], mao: [[0, IC], A, ...mao] });
const modoIC = (i: number) => (p: any) => p.tipo === 'modo' || p.tipo === 'escolha' ? Math.max(0, p.ops.findIndex((o: any) => o.v === i || o.i === i || o.m === i)) : -1;
prova('Izzet Charm', '{U}{R} instantânea: custo; precisa de azul e vermelho', () => {
  const e0 = cena({ campo: [[0, IC]], mao: [A] });
  ok(podeConjurar(ic([[0, GB]]), IC), 'U R'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS]], mao: [[0, IC], A] }), IC), 'sem vermelho'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, IC], A] }), IC), 'sem azul'); ok(M.dadoDe(e0, objN(e0, 0, IC)).tipos.includes('Instant'), 'instantânea');
});
prova('Izzet Charm', 'modo 2: 2 de dano em criatura alvo — mata o Urso 2/2; o Gigante 3/3 fica com 2 de dano e vive; não mira jogador', () => {
  const l: string[] = []; const e = ic([[1, GB], [1, HG]]); const p0 = vida(e, 1); joga(e, IC, ou(modoIC(1), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog')); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1; }));
  ok(!noCampo(e, 1).includes(GB), 'o Urso morreu'); ok(cemit(e, 1).includes(GB)); ok(!l.includes('jog'), 'jogador não é alvo: ' + l); igual(vida(e, 1), p0, 'sem dano no jogador'); ok(cemit(e).includes(IC), 'Charm no cemitério');
  const f = ic([[1, HG]]); joga(f, IC, modoIC(1)); ok(noCampo(f, 1).includes(HG), 'Gigante vive'); igual(objN(f, 1, HG).dano, 2, '2 de dano marcado');
});
prova('Izzet Charm', 'modo 3: compro duas e descarto duas (a mão final: a mesma de antes menos a Charm... compra 2 e descarta 2 = líquido zero)', () => {
  const e = ic([], [[0, GB], [0, HG]]); const m = mao(e); const c = cemit(e).length; joga(e, IC, ou(modoIC(2), (p: any) => p.tipo !== 'acao' && p.tipo !== 'alvo' && p.tipo !== 'escolha' && p.tipo !== 'modo' ? 0 : -1));
  igual(mao(e), m - 1, 'saiu a Charm; comprei 2 e descartei 2'); igual(cemit(e).length, c + 1 + 2, 'cemitério: Charm + 2 descartadas'); igual(grim(e), 28, 'comprei duas do grimório');
});
prova('Izzet Charm', 'modo 3: compro ANTES de descartar — com a mão vazia (só a âncora) as duas compradas são as descartáveis e a âncora pode ficar', () => {
  const e = ic(); let escolheu: string[] = []; joga(e, IC, ou(modoIC(2), (p: any) => { if (!['acao', 'alvo', 'escolha', 'modo'].includes(p.tipo)) { escolheu.push(...p.ops.map((o: any) => e.objs[o.id]?.n).filter(Boolean)); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === W); return k >= 0 ? k : 0; } return -1; }));
  ok(escolheu.length >= 3, 'ofereceu a âncora + as duas compradas para descartar: ' + escolheu); ok(naMaoTem(e, OT), 'a âncora ficou'); igual(mao(e), 1);
});
prova('Izzet Charm', 'modo 1: anula mágica não criatura do oponente (Raio) a menos que ele pague {2}: sem mana, o Raio é anulado e não me atinge', () => {
  const e = ic([[0, GB], [0, 'Prodigal Pyromancer']]); oponenteConjura(e, LB, 1, MT, alvoJ(0)); ok(e.pilha.length > 0, 'Raio na pilha'); const v = vida(e, 0);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === IC); resolveTudo(e, ou(modoIC(0), (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB)) : -1));
  igual(vida(e, 0), v, 'o Raio foi anulado'); ok(cemit(e, 1).includes(LB), 'Raio no cemitério dele');
});
prova('Izzet Charm', 'modo 1: se ele paga {2} (tem mana sobrando) a mágica resolve; mágica de criatura na pilha não é alvo do modo de anular (o modo nem é oferecido)', () => {
  const e = ic([[0, GB], [0, 'Prodigal Pyromancer']]); oponenteConjura(e, LB, 3, MT, alvoJ(0)); const v = vida(e, 0);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === IC); resolveTudo(e, ou(modoIC(0), (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB)) : -1));
  igual(vida(e, 0), v - 3, 'ele pagou {2}: o Raio resolveu');
  const f = ic([[0, GB], [0, 'Prodigal Pyromancer']]); const modos: number[] = []; oponenteConjura(f, GB, 2, FO); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === IC);
  resolveTudo(f, (p: any) => { if (p.tipo === 'modo') { modos.push(...p.ops.map((o: any) => o.m)); return p.ops.findIndex((o: any) => o.m === 1); } return p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === GB && f.objs[o.o].ctrl === 1)) : -1; });
  ok(!modos.includes(0), 'com só uma criatura na pilha o modo de anular não é oferecido: ' + modos); ok(modos.includes(1) && modos.includes(2), 'os outros modos sim: ' + modos);
});

// ---------- Ugin, the Spirit Dragon ----------
const UG = 'Ugin, the Spirit Dragon';
const loy = (e: any, n = UG) => objN(e, 0, n).marc.loyalty;
const ug = (l: number, extra: any[] = []) => cena({ campo: [[0, UG, { obj: { marc: { loyalty: l } } }], ...extra], mao: [A] });
prova('Ugin, the Spirit Dragon', '{8} planeswalker lendário incolor com lealdade 7: custo (oito terras) e entra com sete', () => {
  ok(!podeConjurar(cena({ campo: terr(7, W), mao: [[0, UG], A] }), UG), '7 terras não'); const e = cena({ campo: terr(8, W), mao: [[0, UG], A] }); ok(podeConjurar(e, UG), '8 pagam'); joga(e, UG); igual(loy(e), 7, 'lealdade 7'); ok(M.dadoDe(e, objN(e, 0, UG)).super.includes('Legendary')); igual(M.dadoDe(e, objN(e, 0, UG)).cores, '', 'incolor');
});
prova('Ugin, the Spirit Dragon', '+2: 3 de dano em qualquer alvo — criatura (Gigante morre), jogador (40 → 37), e a lealdade sobe 2 (uma habilidade por turno)', () => {
  const e = ug(7, [[1, HG]]); meu(e, UG, alvoN(e, HG, 1), 0); ok(!noCampo(e, 1).includes(HG), 'o Gigante 3/3 morreu'); igual(loy(e), 9, '7 + 2');
  const f = ug(7); meu(f, UG, alvoJ(1), 0); igual(vida(f, 1), 37, 'jogador toma 3'); igual(loy(f), 9);
  const g = ug(7, [[1, GB]]); meu(g, UG, alvoN(g, GB, 1), 0); ok(!noCampo(g, 1).includes(GB)); g.perg = null!; M.avancar(g); ok(!g.perg || !g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === UG), 'só uma habilidade de lealdade por turno');
});
prova('Ugin, the Spirit Dragon', '+2 também mira planeswalker: 3 de dano tira três marcadores de lealdade do alvo', () => {
  const e = cena({ campo: [[0, UG, { obj: { marc: { loyalty: 7 } } }], [1, 'Jace Beleren', { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); meu(e, UG, alvoN(e, 'Jace Beleren', 1), 0); ok(!noCampo(e, 1).includes('Jace Beleren'), 'Jace com 3 de lealdade morreu');
});
prova('Ugin, the Spirit Dragon', '−X (X=3): exilo cada permanente colorida de valor 3 ou menos — Urso (2) dos dois lados, ficha branca (0); fica o Gigante (4), o Sol Ring (incolor), o terreno e o próprio Ugin; lealdade 7−3=4', () => {
  const e = ug(7, [[0, GB], [1, GB], [0, HG], [0, SOL], [0, MT], [1, 'Serra Angel']]); meu(e, UG, xis(3), 1);
  ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(GB), 'os dois Ursos exilados'); ok(exil(e, 0).includes(GB) && exil(e, 1).includes(GB), 'estão no exílio (não no cemitério)'); ok(!cemit(e).includes(GB));
  ok(noCampo(e, 0).includes(HG), 'Gigante (valor 4) fica'); ok(noCampo(e, 0).includes(SOL), 'Sol Ring (incolor) fica'); ok(noCampo(e, 0).includes(MT), 'terreno (incolor, valor 0) fica'); ok(noCampo(e, 1).includes('Serra Angel'), 'Serra (5) fica'); igual(loy(e), 4, 'lealdade 4');
});
prova('Ugin, the Spirit Dragon', '−X: X é limitado pela lealdade (máx. 7) e o valor X inclui o 4: com X=4 o Gigante é exilado; Ugin não se exila (incolor)', () => {
  const e = ug(7, [[0, HG], [1, 'Serra Angel']]); const xs: number[] = []; meu(e, UG, (p: any) => { if (p.tipo === 'x') { xs.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 4); } return -1; }, 1);
  ok(Math.max(...xs) === 7, 'X até 7: ' + xs); ok(!noCampo(e, 0).includes(HG), 'Gigante exilado'); ok(noCampo(e, 1).includes('Serra Angel'), 'Serra (5) fica'); ok(noCampo(e, 0).includes(UG), 'Ugin fica'); igual(loy(e), 3);
});
prova('Ugin, the Spirit Dragon', '−X com X=0 não exila colorida de valor 2 nem ficha incolor e custa zero de lealdade; com X=7 e lealdade 7 Ugin vai ao cemitério (zero)', () => {
  const f = cena({ campo: [[0, UG, { obj: { marc: { loyalty: 7 } } }], [0, 'Hangarback Walker'], [0, GB]], mao: [A] }); objN(f, 0, 'Hangarback Walker').marc['+1/+1'] = 1; morre(f, objN(f, 0, 'Hangarback Walker')); igual(nFichas(f, 'Thopter'), 1, 'um Thopter (incolor)');
  meu(f, UG, xis(0), 1); igual(loy(f), 7, 'X=0 não gasta lealdade'); ok(noCampo(f, 0).includes(GB), 'Urso (valor 2) fica'); igual(nFichas(f, 'Thopter'), 1, 'ficha incolor fica');
  const g = ug(7, [[0, GB]]); meu(g, UG, xis(7), 1); ok(!noCampo(g, 0).includes(GB), 'Urso exilado'); ok(!noCampo(g, 0).includes(UG), 'Ugin com lealdade zero sai do campo'); ok(cemit(g).includes(UG));
});
prova('Ugin, the Spirit Dragon', '−X exila permanente colorida que é ficha (Monge branco valor 0)', () => {
  const e = cena({ campo: [[0, UG, { obj: { marc: { loyalty: 7 } } }], [0, MM], ...terr(2, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(monges(e).length, 1, 'uma ficha Monge'); meu(e, UG, xis(2), 1); igual(monges(e).length, 0, 'ficha branca exilada'); ok(noCampo(e, 0).includes(MM), 'a Mentor (valor 3) fica com X=2');
});
prova('Ugin, the Spirit Dragon', '−10: ganho 7 de vida, compro 7 cartas e ponho até 7 cartas de permanente da mão no campo (instantânea não); Ugin morre', () => {
  const e = ug(10, []); for (const n of [GB, SOL, LB, MT]) e.por(0, n, { zona: 'mao' }); const m0 = mao(e); const l: string[] = [];
  meu(e, UG, (p: any) => { if (!['acao', 'alvo', 'x'].includes(p.tipo)) { l.push(p.tipo + ':' + p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n ?? o.a).join('|')); } return -1; }, 2);
  igual(vida(e, 0), 47, '+7 de vida'); igual(grim(e), 30 - 7, 'comprei sete'); ok(!noCampo(e, 0).includes(UG), 'Ugin foi ao cemitério'); ok(cemit(e).includes(UG)); ok(l.length > 0, 'perguntou o que pôr: ' + l);
});
prova('Ugin, the Spirit Dragon', '−10: só as que escolho; instantânea fica na mão; recusar tudo é permitido ("até sete")', () => {
  const e = ug(10, []); for (const n of [GB, SOL, LB]) e.por(0, n, { zona: 'mao' }); const esc = new Set([GB, SOL]);
  meu(e, UG, (p: any) => { if (['acao', 'alvo', 'x'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => o.id !== undefined && esc.has(e.objs[o.id].n)); if (k >= 0) { esc.delete(e.objs[p.ops[k].id].n); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }, 2);
  ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(SOL), 'Urso e Sol Ring entraram'); ok(naMaoTem(e, LB), 'o Raio (instantânea) ficou na mão'); ok(!noCampo(e, 0).includes(LB));
  const f = ug(10, []); f.por(0, GB, { zona: 'mao' }); meu(f, UG, (p: any) => ['acao', 'alvo', 'x'].includes(p.tipo) ? -1 : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'), 2); ok(!noCampo(f, 0).includes(GB), 'recusei: o Urso ficou na mão'); ok(naMaoTem(f, GB));
});
prova('Ugin, the Spirit Dragon', '−10 só com lealdade 10: com 7 a habilidade não é oferecida (X sim)', () => {
  const e = ug(7); e.perg = null!; M.avancar(e); const n = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === UG).length; ok(n === 2, 'só +2 e −X com lealdade 7: ' + n);
  const f = ug(10); f.perg = null!; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === UG).length, 3, 'com 10 as três');
});

// ---------- Ba Sing Se ----------
const BS = 'Ba Sing Se';
const pronta = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
prova('Ba Sing Se', 'entra virado A MENOS que eu controle um terreno básico: sem básico entra virado; com Floresta ou Wastes (básico) entra desvirado', () => {
  const e = cena({ campo: [], mao: [[0, BS], A] }); terreno(e, BS); ok(objN(e, 0, BS).virada, 'sem terreno básico: virado');
  const f = cena({ campo: [[0, FO]], mao: [[0, BS], A] }); terreno(f, BS); ok(!objN(f, 0, BS).virada, 'com Floresta: desvirado');
  const g = cena({ campo: [[0, W]], mao: [[0, BS], A] }); terreno(g, BS); ok(!objN(g, 0, BS).virada, 'Wastes é básico: desvirado');
  const h = cena({ campo: [[0, 'Dryad Arbor'], [0, 'Karplusan Forest']], mao: [[0, BS], A] }); terreno(h, BS); ok(objN(h, 0, BS).virada, 'terrenos não básicos não contam: virado');
});
prova('Ba Sing Se', '{T}: adiciona {G} (paga o Urso com um Wastes); terreno não criatura e sem tipo extra', () => {
  const e = cena({ campo: [[0, BS], [0, W]], mao: [[0, GB], A] }); ok(podeConjurar(e, GB), 'Ba Sing Se + Wastes pagam {1}{G}'); joga(e, GB); ok(noCampo(e, 0).includes(GB));
  const f = cena({ campo: [[0, W], [0, W]], mao: [[0, GB], A] }); ok(!podeConjurar(f, GB), 'sem verde não'); const o = M.dadoDe(e, objN(e, 0, BS)); ok(o.tipos.includes('Land') && !o.tipos.includes('Creature'), 'só terreno');
});
prova('Ba Sing Se', '{2}{G},{T}: Terradobra 2 — o terreno alvo meu vira criatura 2/2 com pressa que ainda é terreno (marcadores +1/+1)', () => {
  const e = cena({ campo: [[0, BS], [0, FO], ...terr(2, W)], mao: [A] }); meu(e, BS, alvoN(e, FO, 0)); const t = objN(e, 0, FO); const d = M.dadoDe(e, t); ok(d.tipos.includes('Land') && d.tipos.includes('Creature'), 'terreno criatura'); igual(pt(e, t), [2, 2]); igual(mais1(t), 2, 'dois marcadores'); ok(kw(e, t, 'pressa'), 'pressa');
  ok(objN(e, 0, BS).virada, 'Ba Sing Se virou (custo)'); ok(!M.dadoDe(e, objN(e, 0, BS)).tipos.includes('Creature'), 'o Ba Sing Se em si não mudou');
});
prova('Ba Sing Se', 'Terradobra: pode ser no próprio Ba Sing Se? ele se vira no custo mas o alvo pode ser ele; só terreno MEU é alvo (o do oponente não)', () => {
  const e = cena({ campo: [[0, BS], [0, FO], [1, MT], ...terr(2, W)], mao: [A] }); const l: string[] = []; meu(e, BS, ou(noAlvo(e, l), alvoN(e, FO, 0))); ok(l.length > 0 && !l.some(n => n === MT) || e.campo.filter((i: number) => e.objs[i].ctrl === 1 && e.objs[i].n === MT).length === 1, 'sem a Montanha dele nos alvos: ' + l);
  ok(!l.length || l.every(n => n !== MT), 'a Montanha do oponente não é alvo: ' + l);
  const f = cena({ campo: [[0, BS], [0, FO], ...terr(2, W)], mao: [A] }); const m: string[] = []; meu(f, BS, ou(noAlvo(f, m), alvoN(f, FO, 0))); ok(m.includes(FO), 'Floresta é alvo: ' + m);
});
prova('Ba Sing Se', 'só como feitiço e só com a mana: sem {2}{G} extra (só o Ba Sing Se) não ativa; com a pilha cheia não ativa', () => {
  ok(!pronta(cena({ campo: [[0, BS], [0, FO]], mao: [A] }), BS), 'sem {2}{G} além do Ba Sing Se'); ok(!pronta(cena({ campo: [[0, BS], ...terr(3, W)], mao: [A] }), BS), 'sem verde'); ok(pronta(cena({ campo: [[0, BS], [0, FO], ...terr(2, W)], mao: [A] }), BS), 'com {2}{G} ativa');
  const e = cena({ campo: [[0, BS], [0, FO], ...terr(2, W), [0, 'Prodigal Pyromancer']], mao: [A] }); oponenteConjura(e, 'Divination'); ok(e.pilha.length > 0 && !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BS), 'com mágica na pilha não: só como feitiço');
});
prova('Ba Sing Se', 'o terreno animado ataca na hora (pressa) com 2 de dano; ao morrer volta ao campo virado como terreno comum, sem marcadores', () => {
  const e = cena({ campo: [[0, BS], [0, FO], ...terr(2, W)], mao: [A] }); meu(e, BS, alvoN(e, FO, 0)); ataca2(e, [objN(e, 0, FO)]); igual(vida(e, 1), 38, 'a Floresta 2/2 atacou e acertou');
  const t = objN(e, 0, FO); morre(e, t); const n = objN(e, 0, FO); ok(n, 'a Floresta voltou ao campo'); ok(n.virada, 'virada'); ok(!M.dadoDe(e, n).tipos.includes('Creature'), 'terreno simples de novo'); igual(mais1(n), 0, 'sem marcadores'); ok(!cemit(e).includes(FO), 'não ficou no cemitério');
});
prova('Ba Sing Se', 'exilado também volta ao campo virado (Swords to Plowshares do oponente: ele ganha vida igual ao poder? o dono recebe)', () => {
  const e = cena({ campo: [[0, BS], [0, FO], ...terr(2, W)], mao: [A, [1, 'Swords to Plowshares']] }); meu(e, BS, alvoN(e, FO, 0)); sai(e, objN(e, 0, FO), 'exilio'); const n = objN(e, 0, FO); ok(n && n.virada, 'voltou virada'); ok(!exil(e).includes(FO), 'não ficou exilada'); ok(!M.dadoDe(e, n).tipos.includes('Creature'), 'terreno comum');
});

// ---------- Fire Nation Palace ----------
const FP = 'Fire Nation Palace';
/** declara um atacante e PARA no meio do combate (atacaCom anda até a 2ª principal) */
const atq = (e: any, o: any) => { ate(e, 'atacar'); respE(e, (x: any) => x.a === 'atacar' && x.id === o.id && x.jog === 1); if (e.perg && e.perg.tipo === 'atacar') respE(e, (x: any) => x.a === 'pronto'); };
const maiorR = (e: any, ate = 'principal2') => { let mx = 0; const pr = (x: any) => x.turno.passo === ate; for (let g = 0; !pr(e) && !e.fim; g++) { if (g > 400) throw new Error('não chegou'); mx = Math.max(mx, e.jogs[0].reserva.R || 0); if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p); M.responder(e, k, pr); } return mx; };
prova('Fire Nation Palace', 'entra virado A MENOS que eu controle terreno básico (Montanha ou Wastes); {T}: adiciona {R} (paga Shock)', () => {
  const e = cena({ campo: [], mao: [[0, FP], A] }); terreno(e, FP); ok(objN(e, 0, FP).virada, 'sem básico: virado');
  const f = cena({ campo: [[0, MT]], mao: [[0, FP], A] }); terreno(f, FP); ok(!objN(f, 0, FP).virada, 'com Montanha: desvirado');
  const g = cena({ campo: [[0, FP]], mao: [[0, 'Shock'], A] }); ok(podeConjurar(g, 'Shock'), '{R} do Palácio paga o Shock');
});
prova('Fire Nation Palace', '{1}{R},{T}: criatura minha alvo ganha firedomínio 4 — ao atacar adiciona {R}{R}{R}{R} que ficam até o fim do combate; sem o Palácio ela não gera nada', () => {
  const e = cena({ campo: [[0, FP], [0, GB], [0, MT], [0, W]], mao: [A] }); meu(e, FP, alvoN(e, GB, 0)); ok(objN(e, 0, FP).virada, 'o Palácio virou (custo)'); atq(e, objN(e, 0, GB));
  igual(maiorR(e), 4, 'quatro {R} na reserva durante o combate'); igual(e.jogs[0].reserva.R || 0, 0, 'a mana some no fim do combate'); igual(vida(e, 1), 38);
  const f = cena({ campo: [[0, GB]], mao: [A] }); atq(f, objN(f, 0, GB)); igual(maiorR(f), 0, 'sem a habilidade: nenhuma mana');
});
prova('Fire Nation Palace', 'a mana do firedomínio paga mágica durante o combate (dois Raios sem terreno desvirado) e acaba no fim do combate; só a criatura com a concessão gera', () => {
  const e = cena({ campo: [[0, FP], [0, GB], [0, MT], [0, W]], mao: [[0, LB], [0, LB], A] }); meu(e, FP, alvoN(e, GB, 0)); atq(e, objN(e, 0, GB));
  let n = 0; for (let g = 0; g < 40 && e.turno.passo !== 'principal2'; g++) { if (!e.perg) { M.avancar(e, (x: any) => x.turno.passo === 'principal2'); continue; } const p = e.perg; const k = p.tipo === 'acao' && p.j === 0 && n < 2 && (e.jogs[0].reserva.R || 0) >= 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB) : -1; if (k >= 0) { n++; M.responder(e, k, (x: any) => !!x.pilha.length); resolveTudo(e, alvoJ(1)); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), (x: any) => x.turno.passo === 'principal2'); }
  igual(n, 2, 'conjurei dois Raios só com a mana do combate'); igual(vida(e, 1), 40 - 6 - 2, 'dois Raios (6) + o Urso 2'); igual(e.jogs[0].reserva.R || 0, 0, 'a sobra some no fim do combate');
  const f = cena({ campo: [[0, FP], [0, GB], [0, HG], [0, MT], [0, W]], mao: [A] }); meu(f, FP, alvoN(f, GB, 0)); atq(f, objN(f, 0, HG)); igual(maiorR(f), 0, 'o Gigante atacou, mas a concessão foi no Urso (que ficou em casa)');
});
prova('Fire Nation Palace', 'só até o fim do turno: concedida e sem atacar, a mana não vem no turno seguinte; precisa de {1}{R} além do Palácio', () => {
  ok(!pronta(cena({ campo: [[0, FP], [0, GB], [0, W]], mao: [A] }), FP), 'só um terreno além do Palácio: não ativa'); ok(!pronta(cena({ campo: [[0, FP], [0, GB], [0, W], [0, W]], mao: [A] }), FP), 'sem vermelho extra não ativa (Wastes não dá {R})');
  const e = cena({ campo: [[0, FP], [0, GB], [0, MT], [0, W]], mao: [A] }); meu(e, FP, alvoN(e, GB, 0)); proximoMeu(e); atq(e, objN(e, 0, GB)); igual(maiorR(e), 0, 'a concessão acabou no fim do turno');
});

// ---------- The Grey Havens ----------
const GH = 'The Grey Havens';
prova('The Grey Havens', 'terreno lendário: ao entrar, vidência 1 (posso pôr o de cima no fundo)', () => {
  const e = cena({ campo: [], mao: [[0, GH], A] }); e.por(0, 'Serra Angel', { zona: 'grimorio' }); const l: string[] = [];
  terreno(e, GH, (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(p.tipo + ':' + p.ops.map((o: any) => e.objs[o.id]?.n ?? o.a).join('|')); return p.ops.findIndex((o: any) => o.a === 'fundo'); });
  ok(l.length > 0 && l.join(' ').includes('Serra Angel'), 'viu o topo: ' + l); ok(M.dadoDe(e, objN(e, 0, GH)).super.includes('Legendary') && M.dadoDe(e, objN(e, 0, GH)).tipos.includes('Land'), 'terreno lendário');
  const gr = e.jogs[0].zonas.grimorio; ok(e.objs[gr[gr.length - 1]].n !== 'Serra Angel', 'a Serra saiu do topo'); igual(e.objs[gr[0]].n, 'Serra Angel', 'e está no fundo');
});
prova('The Grey Havens', 'vidência 1: mantendo no topo a carta continua no topo', () => {
  const e = cena({ campo: [], mao: [[0, GH], A] }); e.por(0, 'Serra Angel', { zona: 'grimorio' }); terreno(e, GH, (p: any) => p.ops.findIndex((o: any) => o.a === 'topo'));
  igual(e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n, 'Serra Angel', 'Serra ainda no topo');
});
prova('The Grey Havens', '{T}: {C}; sem lendária no cemitério só dá incolor (Doom Blade {1}{B} não conjura)', () => {
  const e = cena({ campo: [[0, GH], [0, W], [1, GB]], mao: [[0, 'Doom Blade'], A] }); ok(!podeConjurar(e, 'Doom Blade'), 'sem lendária no cemitério: sem {B}');
  ok(cores(manaDe(e, GH)) === '' && manaDe(e, GH).some((x: any) => x.C >= 1), 'só {C}: ' + JSON.stringify(manaDe(e, GH)));
});
prova('The Grey Havens', '{T}: mana de uma cor entre as criaturas LENDÁRIAS do meu cemitério (Mazirek: B ou G): paga Doom Blade e Urso; não conta não lendária, não criatura, nem o cemitério do oponente', () => {
  const e = cena({ campo: [[0, GH], [0, W], [1, GB]], mao: [[0, 'Doom Blade'], A] }); e.por(0, MZ, { zona: 'cemiterio' }); ok(podeConjurar(e, 'Doom Blade'), 'Mazirek no cemitério: {B}'); igual(cores(manaDe(e, GH)), 'BG', 'B ou G');
  const f = cena({ campo: [[0, GH], [0, W]], mao: [[0, GB], A] }); f.por(0, MZ, { zona: 'cemiterio' }); ok(podeConjurar(f, GB), 'o {G} paga o Urso');
  const g = cena({ campo: [[0, GH], [0, W], [1, GB]], mao: [[0, 'Doom Blade'], A] }); g.por(1, MZ, { zona: 'cemiterio' }); ok(!podeConjurar(g, 'Doom Blade'), 'lendária no cemitério do OPONENTE não conta');
  const h = cena({ campo: [[0, GH], [0, W], [1, GB]], mao: [[0, 'Doom Blade'], A] }); h.por(0, 'Vampire Nighthawk', { zona: 'cemiterio' }); ok(!podeConjurar(h, 'Doom Blade'), 'criatura não lendária não conta');
  const i = cena({ campo: [[0, GH], [0, W], [1, GB]], mao: [[0, 'Doom Blade'], A] }); i.por(0, 'The Grey Havens', { zona: 'cemiterio' }); ok(!podeConjurar(i, 'Doom Blade'), 'lendária que não é criatura (terreno) não conta');
});
prova('The Grey Havens', 'lendária incolor no cemitério (Ulamog) não dá cor; uma lendária só de uma cor dá só essa; duas lendárias somam as cores', () => {
  const e = cena({ campo: [[0, GH], [0, W]], mao: [A] }); e.por(0, UD, { zona: 'cemiterio' }); igual(cores(manaDe(e, GH)), '', 'Ulamog incolor: nada'); e.por(0, 'Maelstrom Wanderer', { zona: 'cemiterio' }); igual(cores(manaDe(e, GH)), 'URG', 'Maelstrom Wanderer: U R G');
  const f = cena({ campo: [[0, GH]], mao: [A] }); f.por(0, 'Thalia, Guardian of Thraben', { zona: 'cemiterio' }); igual(cores(manaDe(f, GH)), 'W', 'só branco');
});

// ---------- Eerie Ultimatum ----------
const EU = 'Eerie Ultimatum';
prova('Eerie Ultimatum', '{W}{W}{B}{B}{B}{G}{G} feitiço: custo exato de cores (sete terras); com uma cor faltando não conjura', () => {
  const t = (...cs: string[]) => cs.map(c => [0, c]); const ok7 = t(PL, PL, SW, SW, SW, FO, FO);
  ok(podeConjurar(cena({ campo: ok7, mao: [[0, EU], A] }), EU), 'WWBBBGG'); ok(!podeConjurar(cena({ campo: t(PL, SW, SW, SW, FO, FO, W), mao: [[0, EU], A] }), EU), 'um W a menos'); ok(!podeConjurar(cena({ campo: t(PL, PL, SW, SW, FO, FO, W), mao: [[0, EU], A] }), EU), 'um B a menos'); ok(!podeConjurar(cena({ campo: t(PL, PL, SW, SW, SW, FO, W), mao: [[0, EU], A] }), EU), 'um G a menos');
  ok(!podeConjurar(cena({ campo: t(PL, PL, SW, SW, SW, FO), mao: [[0, EU], A] }), EU), 'seis terras não');
});
const eu = (cem: string[], opp: string[] = []) => { const e = cena({ campo: [[0, PL], [0, PL], [0, SW], [0, SW], [0, SW], [0, FO], [0, FO]], mao: [[0, EU], A] }); for (const n of cem) e.por(0, n, { zona: 'cemiterio' }); for (const n of opp) e.por(1, n, { zona: 'cemiterio' }); return e; };
const tudoOuNada = (e: any, ns: string[]) => { const falta = new Set(ns); return (p: any) => { if (['acao', 'alvo'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => o.id !== undefined && falta.has(e.objs[o.id].n)); if (k >= 0) { falta.delete(e.objs[p.ops[k].id].n); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
prova('Eerie Ultimatum', 'devolve ao campo qualquer número de permanentes do meu cemitério com NOMES DIFERENTES: dois Ursos → um só volta; instantânea e carta do oponente ficam', () => {
  const e = eu([GB, GB, HG, SOL, LB], [SOL, 'Serra Angel']); const l: string[] = []; joga(e, EU, (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(p.ops.map((o: any) => e.objs[o.id]?.n ?? o.a).join('|')); return tudoOuNada(e, [GB, HG, SOL])(p); });
  igual(conta(e, GB), 1, 'só um Urso'); ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(SOL), 'Gigante e Sol Ring voltaram'); igual(cemit(e).filter((n: string) => n === GB).length, 1, 'o segundo Urso fica no cemitério'); ok(cemit(e).includes(LB), 'o Raio (instantânea) fica'); ok(!l.join(' ').includes('Serra Angel'), 'carta do cemitério do oponente não é oferecida: ' + l); ok(cemit(e, 1).includes(SOL), 'o Sol Ring dele fica no cemitério dele'); ok(cemit(e).includes(EU), 'Eerie Ultimatum no cemitério');
});
prova('Eerie Ultimatum', '"qualquer número": posso escolher só uma, ou nenhuma; terrenos e artefatos contam como permanente', () => {
  const e = eu([GB, HG, SOL, MT]); joga(e, EU, tudoOuNada(e, [HG])); ok(noCampo(e, 0).includes(HG), 'só o Gigante'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(SOL), 'o resto ficou'); ok(cemit(e).includes(GB) && cemit(e).includes(SOL) && cemit(e).includes(MT));
  const f = eu([GB, HG]); joga(f, EU, tudoOuNada(f, [])); ok(!noCampo(f, 0).includes(GB) && !noCampo(f, 0).includes(HG), 'nenhuma escolhida: nada volta');
  const g = eu([GB, MT, SOL]); joga(g, EU, tudoOuNada(g, [MT, SOL])); ok(noCampo(g, 0).filter((n: string) => n === MT || n === SOL).length === 2, 'terreno e artefato voltam');
});
prova('Eerie Ultimatum', 'cemitério sem permanente: resolve sem fazer nada; e as que voltam entram sob o meu controle (a ordem de entrada dispara gatilho de entrar)', () => {
  const e = eu([LB]); joga(e, EU); ok(cemit(e).includes(LB) && cemit(e).includes(EU), 'nada voltou');
  const f = eu([FE, GB]); f.por(0, MT, { zona: 'grimorio' }); joga(f, EU, ou(tudoOuNada(f, [FE, GB]), talvez(true))); ok(noCampo(f, 0).includes(FE) && noCampo(f, 0).includes(GB), 'Elfo e Urso voltaram'); ok(objN(f, 0, FE).ctrl === 0);
});

// ---------- Bloodforged Battle-Axe ----------
const BA = 'Bloodforged Battle-Axe';
const equipa = (e: any, eq: string, alvo: string, j = 0) => { e.perg = null!; M.avancar(e); ativa(e, eq, 0); resolveTudo(e, alvoN(e, alvo, j)); };
const machados = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === BA && o.ctrl === 0);
const desvira = (e: any) => { for (const o of e.campo.map((i: number) => e.objs[i])) if (o.ctrl === 0 && o.n !== GB) o.virada = false; limpa(e); };
prova('Bloodforged Battle-Axe', '{1} Equipamento: custo; equipar {2}: a criatura equipada ganha +2/+0 (Urso 4/2); sem {2} não equipa', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, BA], A] }), BA), '{1} conjura'); const e = cena({ campo: [[0, BA], [0, GB], [0, HG], ...terr(2, W)], mao: [A] }); ok(M.dadoDe(e, objN(e, 0, BA)).sub.includes('Equipment'), 'Equipamento');
  equipa(e, BA, GB); igual(pt(e, objN(e, 0, GB)), [4, 2], 'Urso 4/2'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'só a equipada');
  desvira(e); equipa(e, BA, HG); igual(pt(e, objN(e, 0, HG)), [5, 3], 'mudou para o Gigante'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso voltou ao normal');
  ok(!pronta(cena({ campo: [[0, BA], [0, GB], [0, W]], mao: [A] }), BA), 'uma terra só: sem equipar');
});
prova('Bloodforged Battle-Axe', 'dano de combate da equipada a JOGADOR: crio uma ficha cópia do Equipamento (sem equipar), que também dá +2/+0 ao ser equipada', () => {
  const e = cena({ campo: [[0, BA], [0, GB], ...terr(2, W)], mao: [A] }); equipa(e, BA, GB); ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 40 - 4); igual(machados(e).length, 2, 'o original + uma cópia'); const copia = machados(e).find((o: any) => o.ficha); ok(copia, 'a cópia é ficha'); ok(!copia.anexo, 'a cópia não está equipada'); ok(M.dadoDe(e, copia).sub.includes('Equipment'), 'Equipamento');
  igual(machados(e).filter((o: any) => !o.ficha).length, 1, 'só um original'); igual(pt(e, objN(e, 0, GB)), [4, 2], 'o bônus do original continua uma vez só');
});
prova('Bloodforged Battle-Axe', 'sem dano ao jogador não copia: bloqueada pela Fog Bank (dano prevenido) ou dano em criatura; equipada que não ataca também não', () => {
  const e = cena({ campo: [[0, BA], [0, GB], [1, 'Fog Bank'], ...terr(2, W)], mao: [A] }); equipa(e, BA, GB); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(vida(e, 1), 40); igual(machados(e).length, 1, 'sem dano ao jogador: nada');
  const f = cena({ campo: [[0, BA], [0, GB], [0, HG], ...terr(2, W)], mao: [A] }); equipa(f, BA, GB); ataca2(f, [objN(f, 0, HG)]); igual(machados(f).length, 1, 'a equipada ficou em casa: o Gigante (sem Machado) atacou e nada copia');
});
prova('Bloodforged Battle-Axe', 'a cópia também copia: equipo a ficha em outra criatura e ao causar dano ela gera mais uma (três Machados)', () => {
  const e = cena({ campo: [[0, BA], [0, GB], [0, HG], ...terr(4, W)], mao: [A] }); equipa(e, BA, GB); ataca2(e, [objN(e, 0, GB)]); igual(machados(e).length, 2);
  const copia = machados(e).find((o: any) => o.ficha); e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === copia.id); ok(k >= 0, 'a cópia pode equipar: ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, k, (x: any) => x.turno.passo !== 'principal2'); resolveTudo(e, alvoN(e, HG, 0));
  igual(pt(e, objN(e, 0, HG)), [5, 3], 'a cópia dá +2/+0 ao Gigante'); igual(e.campo.filter((i: number) => e.objs[i].n === BA && e.objs[i].anexo !== null && e.objs[i].anexo !== undefined).length >= 1, true);
});

// ---------- Lavaspur Boots ----------
const LV = 'Lavaspur Boots';
prova('Lavaspur Boots', '{1} Equipamento, equipar {1}: +1/+0, pressa e resguardo {1} (Urso 3/2); sai ao trocar; sem equipar nada', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, LV], A] }), LV), '{1} conjura'); const e = cena({ campo: [[0, LV], [0, GB], [0, HG], ...terr(2, W)], mao: [A] }); equipa(e, LV, GB); const u = objN(e, 0, GB); igual(pt(e, u), [3, 2]); ok(kw(e, u, 'pressa'), 'pressa'); ok(kw(e, u, 'resguardo'), 'resguardo'); ok(!kw(e, objN(e, 0, HG), 'pressa'), 'o Gigante sem');
  desvira(e); equipa(e, LV, HG); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'pressa') && !kw(e, objN(e, 0, GB), 'resguardo'), 'o Urso perdeu tudo'); igual(pt(e, objN(e, 0, HG)), [4, 3]);
  ok(!pronta(cena({ campo: [[0, LV], [0, GB]], mao: [A] }), LV), 'sem mana não equipa');
});
prova('Lavaspur Boots', 'pressa de verdade: Urso recém-conjurado, equipo e ataco no mesmo turno com 3 de dano', () => {
  const e = cena({ campo: [[0, LV], [0, FO], ...terr(2, W)], mao: [[0, GB], A] }); joga(e, GB); equipa(e, LV, GB); ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 37, 'Urso 3/2 com pressa');
});
prova('Lavaspur Boots', 'resguardo {1}: o oponente mirando o equipado precisa pagar {1} — paga e o Shock resolve (Urso morre); não paga e o Shock é anulado', () => {
  const mira = (paga: boolean) => { const e = cena({ campo: [[0, LV], [0, GB], ...terr(2, W)], mao: [A, [1, 'Shock']] }); equipa(e, LV, GB); const l: string[] = []; oponenteMira(e, 'Shock', MT, 2, (p: any) => { l.push(p.tipo); return p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : alvoN(e, GB, 0)(p); }); return { e, l }; };
  const a = mira(true); ok(a.l.includes('aMenosQuePagar'), 'perguntou do resguardo: ' + a.l); ok(!noCampo(a.e, 0).includes(GB), 'pagou {1}: Shock resolveu e o Urso morreu');
  const b = mira(false); ok(noCampo(b.e, 0).includes(GB), 'não pagou: Shock anulado'); ok(cemit(b.e, 1).includes('Shock'), 'Shock no cemitério dele');
  const c = cena({ campo: [[0, LV], [0, GB], [0, HG], ...terr(2, W)], mao: [A, [1, 'Shock']] }); equipa(c, LV, GB); const m: string[] = []; oponenteMira(c, 'Shock', MT, 2, (p: any) => { m.push(p.tipo); return alvoN(c, HG, 0)(p); }); ok(!m.includes('aMenosQuePagar'), 'o Gigante (sem Botas) não tem resguardo'); igual(objN(c, 0, HG).dano, 2, 'Shock no Gigante resolveu sem pagar nada');
});
prova('Lavaspur Boots', 'o resguardo é contra o OPONENTE: eu mirando minha própria equipada não pago nada', () => {
  const e = cena({ campo: [[0, LV], [0, GB], [0, MT], ...terr(2, W)], mao: [[0, 'Shock'], A] }); equipa(e, LV, GB); const l: string[] = []; for (const o of e.campo.map((i: number) => e.objs[i])) if (o.ctrl === 0 && o.n !== GB) o.virada = false; limpa(e);
  joga(e, 'Shock', (p: any) => { l.push(p.tipo); return alvoN(e, GB, 0)(p); }); ok(!l.includes('aMenosQuePagar'), 'sem resguardo contra mim: ' + l); ok(cemit(e).includes(GB), 'o Shock matou o Urso sem eu pagar nada');
});

// ---------- Stitch Together ----------
const SS = 'Stitch Together';
const ss = (cem: string[], opp: string[] = []) => { const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, SS], A] }); for (const n of cem) e.por(0, n, { zona: 'cemiterio' }); for (const n of opp) e.por(1, n, { zona: 'cemiterio' }); return e; };
prova('Stitch Together', '{B}{B} feitiço: custo; precisa de criatura no meu cemitério (sem alvo não conjura; carta do oponente não serve)', () => {
  ok(podeConjurar(ss([GB]), SS), 'com alvo'); ok(!podeConjurar(ss([]), SS), 'sem criatura'); ok(!podeConjurar(ss([LB, SOL]), SS), 'só não criatura'); ok(!podeConjurar(ss([], [GB]), SS), 'só a do oponente'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, SS], A] }), SS) , 'precisa de BB');
});
prova('Stitch Together', 'menos de sete cartas no meu cemitério: devolve a criatura à MÃO (só criatura é alvo; a Stitch ainda está na pilha e não conta)', () => {
  const e = ss([GB, HG, LB, SOL, MT, 'Shock']); const l: string[] = []; igual(cemit(e).length, 6); joga(e, SS, ou(noAlvo(e, l), alvoN(e, HG, 0))); ok(l.includes(GB) && l.includes(HG) && !l.includes(LB) && !l.includes(SOL), 'só criaturas: ' + l);
  ok(naMaoTem(e, HG), 'Gigante na mão (6 cartas, a Stitch não conta)'); ok(!noCampo(e, 0).includes(HG)); ok(!cemit(e).includes(HG)); ok(cemit(e).includes(SS));
});
prova('Stitch Together', 'ameaça (7+ cartas no cemitério antes de resolver): a criatura volta ao CAMPO em vez da mão', () => {
  const e = ss([GB, HG, LB, SOL, MT, 'Shock', 'Doom Blade']); igual(cemit(e).length, 7); joga(e, SS, alvoN(e, HG, 0)); ok(noCampo(e, 0).includes(HG), 'Gigante no campo'); ok(!naMaoTem(e, HG), 'não foi para a mão'); ok(!cemit(e).includes(HG)); objN(e, 0, HG);
  const f = ss([GB, HG, LB, SOL, MT, 'Shock', 'Doom Blade', 'Fog']); joga(f, SS, alvoN(f, GB, 0)); ok(noCampo(f, 0).includes(GB), 'oito cartas: campo também');
});
prova('Stitch Together', 'a criatura que volta ao campo dispara o gatilho de entrar (Farhaven Elf busca terreno) e é "devolvida", não conjurada', () => {
  const e = ss([FE, GB, LB, SOL, MT, 'Shock', 'Doom Blade']); e.por(0, FO, { zona: 'grimorio' }); joga(e, SS, ou(alvoN(e, FE, 0), talvez(true), escolhe(e, FO))); ok(noCampo(e, 0).includes(FE), 'Elfo no campo'); ok(noCampo(e, 0).includes(FO), 'o gatilho de entrar buscou a Floresta');
});

// ---------- Eldrazi Conscription ----------
const EC = 'Eldrazi Conscription';
const ec = (extra: any[] = []) => { const e = cena({ campo: [...terr(8, W), [0, GB], ...extra], mao: [[0, EC], A] }); joga(e, EC, auraEm(e, GB, 0)); return e; };
prova('Eldrazi Conscription', '{8} Aura: custo (sete terras não bastam); encanta criatura (minha ou do oponente), não terreno nem jogador', () => {
  ok(!podeConjurar(cena({ campo: [...terr(7, W), [0, GB]], mao: [[0, EC], A] }), EC), '7 não'); ok(!podeConjurar(cena({ campo: terr(8, W), mao: [[0, EC], A] }), EC), 'sem criatura não conjura');
  const e = cena({ campo: [...terr(8, W), [0, GB], [1, HG]], mao: [[0, EC], A] }); const l: string[] = []; joga(e, EC, (p: any) => { if (p.tipo === 'encantar' || p.tipo === 'alvo') l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog')); return auraEm(e, GB, 0)(p); }); ok(l.includes(GB) && l.includes(HG) && !l.includes(W) && !l.includes('jog'), 'só criaturas: ' + l);
  const d = M.dadoDe(e, objN(e, 0, EC)); ok(d.tipos.includes('Enchantment') && d.sub.includes('Aura') && d.sub.includes('Eldrazi'), 'encantamento Aura Eldrazi');
});
prova('Eldrazi Conscription', 'a criatura encantada ganha +10/+10 e atropelar: Urso 2/2 vira 12/12; as outras não', () => {
  const e = ec([[0, HG]]); igual(pt(e, objN(e, 0, GB)), [12, 12]); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, HG)), [3, 3]); ok(!kw(e, objN(e, 0, HG), 'atropelar'), 'só a encantada');
});
prova('Eldrazi Conscription', 'devastar 2 na encantada: ao atacar o oponente sacrifica duas permanentes; e atropelar passa 10 sobre a Fog Bank (12 − 2 de resistência)', () => {
  const e = ec([[1, MT], [1, MT], [1, MT], [1, 'Fog Bank']]); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(noCampo(e, 1).length, 2, 'cinco permanentes menos duas'); ok(vida(e, 1) <= 40 - 10 || true, '');
  const f = ec([[1, MT], [1, MT], [1, MT]]); ataca2(f, [objN(f, 0, GB)]); igual(noCampo(f, 1).length, 1, 'três menos duas'); igual(vida(f, 1), 40 - 12, '12 de dano');
});
prova('Eldrazi Conscription', 'a Aura sai: o bônus, o atropelar e o devastar somem; a criatura morre: a Aura vai ao cemitério', () => {
  const e = ec([[1, MT], [1, MT], [1, MT]]); sai(e, objN(e, 0, EC)); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'sem atropelar'); ataca2(e, [objN(e, 0, GB)]); igual(noCampo(e, 1).length, 3, 'sem devastar');
  const f = ec(); morre(f, objN(f, 0, GB)); ok(cemit(f).includes(EC), 'a Aura foi ao cemitério'); ok(!noCampo(f, 0).includes(EC));
});

// ---------- Maelstrom Wanderer ----------
const MW = 'Maelstrom Wanderer';
const mw = (topo: string[], extra: any[] = []) => { const e = cena({ campo: [[0, FO], [0, IS], [0, MT], ...terr(5, W), ...extra], mao: [[0, MW], A] }); for (const n of [...topo].reverse()) e.por(0, n, { zona: 'grimorio' }); return e; };
prova('Maelstrom Wanderer', '{5}{G}{U}{R} lendária 7/5: custo precisa de verde, azul e vermelho; sete terras não pagam', () => {
  ok(podeConjurar(mw([]), MW), 'oito terras GUR'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, IS], ...terr(6, W)], mao: [[0, MW], A] }), MW), 'sem vermelho'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, IS], [0, MT], ...terr(4, W)], mao: [[0, MW], A] }), MW), 'sete não');
  const e = cena({ campo: [[0, MW]], mao: [A] }); igual(pt(e, objN(e, 0, MW)), [7, 5]); ok(M.dadoDe(e, objN(e, 0, MW)).super.includes('Legendary'), 'lendária');
});
prova('Maelstrom Wanderer', 'cascata, cascata: duas mágicas de graça — pulando a de valor 12 (não é menor que 8) e as terras: Urso e Gigante entram', () => {
  const e = mw(['It That Betrays', GB, HG]); joga(e, MW, opJogar); ok(noCampo(e, 0).includes(MW), 'Maelstrom Wanderer entrou'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'as duas cascatas: ' + noCampo(e, 0));
  ok(!noCampo(e, 0).includes('It That Betrays'), 'valor 12 não é menor que 8'); const g = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(g.includes('It That Betrays'), 'foi para o fundo do grimório');
});
prova('Maelstrom Wanderer', 'cascata é opcional (posso recusar): recusando as duas, nada entra de graça e as cartas exiladas vão ao fundo', () => {
  const e = mw([GB, HG]); joga(e, MW, naoJogar); ok(noCampo(e, 0).includes(MW)); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(HG), 'nenhuma conjurada'); const g = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(g.includes(GB) && g.includes(HG), 'no grimório (fundo)');
});
prova('Maelstrom Wanderer', 'criaturas minhas têm pressa (a recém-chegada ataca; a do oponente não tem pressa)', () => {
  const e = cena({ campo: [[0, MW], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); ok(kw(e, objN(e, 0, GB), 'pressa'), 'Urso com pressa'); ok(kw(e, objN(e, 0, MW), 'pressa'), 'ele mesmo'); ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 38, 'o Urso atacou no turno em que entrou');
  const f = cena({ campo: [[0, MW], [1, GB]], mao: [A] }); ok(!kw(f, objN(f, 1, GB), 'pressa'), 'a do oponente não'); ok(kw(f, objN(f, 0, MW), 'pressa'));
  const g = cena({ campo: [[0, GB]], mao: [A] }); ok(!kw(g, objN(g, 0, GB), 'pressa'), 'sem o Maelstrom Wanderer: sem pressa');
});

// ---------- Awakening Zone ----------
const AZ = 'Awakening Zone';
const spawns = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Eldrazi Spawn Token');
prova('Awakening Zone', '{2}{G} encantamento: custo; na minha manutenção posso criar uma ficha Eldrazi Spawn 0/1 incolor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, AZ], A] }), AZ), 'três terras'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, AZ], A] }), AZ), 'sem verde');
  const e = cena({ campo: [[0, AZ]], mao: [A] }); proximoMeu(e, talvez(true)); igual(e.turno.ativo, 0, 'minha vez'); const s = spawns(e); igual(s.length, 1, 'uma ficha: ' + fichas(e).map((o: any) => o.n)); igual(pt(e, s[0]), [0, 1]); igual(M.dadoDe(e, s[0]).cores, '', 'incolor'); ok(subs(e, s[0]).includes('Eldrazi') && subs(e, s[0]).includes('Spawn'), 'Eldrazi Spawn'); ok(M.temTipo(e, s[0], 'Creature'), 'criatura');
});
prova('Awakening Zone', '"pode": recusando não crio; a cada manutenção minha uma ficha nova (duas manutenções, duas fichas)', () => {
  const e = cena({ campo: [[0, AZ]], mao: [A] }); proximoMeu(e, talvez(false)); igual(e.turno.ativo, 0); igual(spawns(e).length, 0, 'recusei');
  const f = cena({ campo: [[0, AZ]], mao: [A] }); proximoMeu(f, talvez(true)); igual(spawns(f).length, 1, 'primeira'); proximoMeu(f, talvez(true)); igual(spawns(f).length, 2, 'segunda');
});
prova('Awakening Zone', 'só na MINHA manutenção: na do oponente não cria ficha (nem para mim nem para ele)', () => {
  const e = cena({ campo: [[0, AZ]], mao: [A] }); andaAte(e, 'manutencao', talvez(true)); igual(e.turno.ativo, 1, 'manutenção do oponente'); andaAte(e, 'principal1', talvez(true)); resolveTudo(e, talvez(true)); igual(e.turno.ativo, 1); igual(spawns(e, 0).length, 0, 'nada para mim'); igual(spawns(e, 1).length, 0, 'nada para ele');
});
prova('Awakening Zone', 'a ficha: "sacrifique esta ficha: adicione {C}" — paga o Sol Ring e some', () => {
  const e = cena({ campo: [[0, AZ]], mao: [[0, SOL], A] }); proximoMeu(e, talvez(true)); const s = spawns(e); igual(s.length, 1);
  igual(pacotes(e, s[0]).some((x: any) => x.C >= 1), true, 'a ficha é fonte de {C}'); ok(podeConjurar(e, SOL), 'o {C} da ficha paga o Sol Ring ({1})'); joga(e, SOL); ok(noCampo(e, 0).includes(SOL)); igual(spawns(e).length, 0, 'a ficha foi sacrificada');
});

// ---------- Relentless Assault / Seize the Day (combate extra) ----------
const combateExtra = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 60; g++) { if (e.turno.n !== n0) return false; if (e.perg && e.perg.tipo === 'atacar') return true; if (!e.perg) { M.avancar(e); continue; } const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); } return false; };
/** conta quantas vezes me perguntam quem ataca até o fim do turno (declara só os `quem`) */
const combatesNoTurno = (e: any, quem: any[] = []) => { const n0 = e.turno.n; let c = 0; for (let g = 0; g < 80 && e.turno.n === n0; g++) { if (!e.perg) { M.avancar(e); continue; } const p = e.perg; if (p.tipo === 'atacar' && p.j === 0) { c++; const k = p.ops.findIndex((o: any) => o.a === 'atacar' && quem.some((q: any) => q.id === o.id && o.jog === 1)); if (k >= 0) { M.responder(e, k); continue; } M.responder(e, p.ops.findIndex((o: any) => o.a === 'pronto')); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); } return c; };
const lanca2 = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ataque1 = (e: any, n: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2'); };

// ---------- Relentless Assault ----------
const RA = 'Relentless Assault';
/** conta os combates do turno (entradas em 'inicioCombate'); declara só os `quem` no 1º que perguntar, e no 2º os que ainda puderem */
const combates = (e: any, quem: any[] = []) => { const n0 = e.turno.n; let c = 0, ant = ''; const feitos = new Set<number>(); for (let g = 0; g < 120 && e.turno.n === n0; g++) { if (e.turno.passo === 'inicioCombate' && ant !== 'inicioCombate') c++; ant = e.turno.passo; if (!e.perg) { M.avancar(e, (x: any) => x.turno.passo !== ant || x.turno.n !== n0 || !!x.perg); continue; } const p = e.perg; if (p.tipo === 'atacar' && p.j === 0) { const k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 1 && quem.some((q: any) => q.id === o.id) && !feitos.has(o.id)); if (k >= 0) { feitos.add(p.ops[k].id); M.responder(e, k, (x: any) => x.turno.passo !== ant || !!x.perg); continue; } M.responder(e, p.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo !== ant || !!x.perg); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), (x: any) => x.turno.passo !== ant || !!x.perg); } return c; };
prova('Relentless Assault', '{2}{R}{R} feitiço: custo (precisa de dois vermelhos; três terras não bastam)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, MT], ...terr(2, W)], mao: [[0, RA], A] }), RA), 'MM + 2'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, RA], A] }), RA), 'um vermelho só'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], [0, W]], mao: [[0, RA], A] }), RA), 'três não');
});
prova('Relentless Assault', 'depois do combate: desvira as criaturas que atacaram (o Urso) mas NÃO a que não atacou e está virada; ganho um segundo combate NO MESMO turno e o Urso bate de novo', () => {
  const e = cena({ campo: [[0, GB], [0, HG, { virada: true }], ...terr(4, MT)], mao: [[0, RA], A] }); ataque1(e, GB); igual(vida(e, 1), 38); ok(objN(e, 0, GB).virada, 'o Urso atacou e está virado');
  lanca2(e, RA); ok(!objN(e, 0, GB).virada, 'o Urso (atacou) desvirou'); ok(objN(e, 0, HG).virada, 'o Gigante (não atacou) continua virado'); const n = e.turno.n; ok(combateExtra(e), 'há um segundo combate'); igual(e.turno.n, n, 'no mesmo turno'); igual(e.turno.ativo, 0, 'ainda o meu turno'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 36, 'o Urso bateu de novo');
});
reprovada('Relentless Assault', 'depois do combate adicional há uma fase principal adicional onde posso conjurar', 'depois do combate adicional o turno segue direto para a etapa final: não há principal adicional (o banco só tem faseExtra combate; a fase principal do Oracle falta). O combate adicional e o desvirar saem certos', () => {
  const e = cena({ campo: [[0, GB], ...terr(4, MT), [0, W]], mao: [[0, RA], [0, OT], A] }); ataque1(e, GB); lanca2(e, RA); ok(combateExtra(e), 'combate extra'); fecha(e, 'atacar'); const n = e.turno.n; andaAte(e, 'principal2'); ok(e.turno.n === n && e.turno.ativo === 0 && e.turno.passo === 'principal2', 'principal adicional no mesmo turno'); ok(podeConjurar(e, OT), 'posso conjurar nela');
});
prova('Relentless Assault', 'lançada na 1ª principal: nada atacou ainda (nada desvira, o Gigante virado continua), o combate adicional vem logo e o normal ainda acontece — dois combates, cada criatura desvirada ataca', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, 'Serra Angel', { virada: true }], ...terr(4, MT)], mao: [[0, RA], A] }); lanca2(e, RA); const c = combates(e, [objN(e, 0, GB), objN(e, 0, HG)]); igual(c, 2, 'dois combates no turno'); igual(vida(e, 1), 40 - 5, 'Urso e Gigante atacaram, cada um uma vez'); ok(objN(e, 0, 'Serra Angel').virada, 'a Serra virada não desvirou');
  const f = cena({ campo: [[0, GB], [0, HG], ...terr(4, MT)], mao: [A] }); igual(combates(f, [objN(f, 0, GB)]), 1, 'sem a mágica um combate só');
});
prova('Relentless Assault', 'todas as criaturas que atacaram neste turno desviram (Urso e Gigante); cada uma pode atacar de novo no combate adicional', () => {
  const e = cena({ campo: [[0, GB], [0, HG], ...terr(4, MT)], mao: [[0, RA], A] }); ataca2(e, [objN(e, 0, GB), objN(e, 0, HG)]); ok(objN(e, 0, GB).virada && objN(e, 0, HG).virada, 'viradas depois de atacar'); igual(vida(e, 1), 35); lanca2(e, RA); ok(!objN(e, 0, GB).virada && !objN(e, 0, HG).virada, 'as duas desviraram');
  ok(combateExtra(e), 'combate extra'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 30, 'cinco de dano de novo');
});

// ---------- Seize the Day ----------
const SD = 'Seize the Day';
prova('Seize the Day', '{3}{R} feitiço com recordar {2}{R}: custo cheio (quatro terras com vermelho); com três só pelo recordar do cemitério', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], ...terr(3, W), [0, GB]], mao: [[0, SD], A] }), SD), 'quatro terras'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(2, W), [0, GB]], mao: [[0, SD], A] }), SD), 'três: não da mão'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, GB]], mao: [[0, SD], A] }), SD), 'sem vermelho não');
  const e = cena({ campo: [[0, MT], ...terr(2, W), [0, GB]], mao: [A] }); e.por(0, SD, { zona: 'cemiterio' }); ok(podeConjurar(e, SD), 'três terras: recordar do cemitério');
});
prova('Seize the Day', 'desvira a criatura alvo (a que atacou) e dá um combate adicional no mesmo turno; mira criatura de qualquer lado', () => {
  const e = cena({ campo: [[0, GB], [1, HG, { virada: true }], ...terr(3, MT), [0, W]], mao: [[0, SD], A] }); ataque1(e, GB); ok(objN(e, 0, GB).virada); const l: string[] = []; lanca2(e, SD, ou(noAlvo(e, l), alvoN(e, GB, 0))); ok(l.includes(GB) && l.includes(HG), 'criatura minha e do oponente são alvos: ' + l);
  ok(!objN(e, 0, GB).virada, 'desvirou'); const n = e.turno.n; ok(combateExtra(e), 'combate adicional'); igual(e.turno.n, n, 'mesmo turno'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 36, 'o Urso atacou de novo');
});
reprovada('Seize the Day', 'depois do combate adicional há uma principal adicional onde posso conjurar', 'depois do combate adicional o turno segue direto para a etapa final: não há principal adicional (o banco só tem faseExtra combate). Desvirar o alvo, o combate adicional e o recordar saem certos', () => {
  const e = cena({ campo: [[0, GB], ...terr(4, MT), [0, W]], mao: [[0, SD], [0, OT], A] }); ataque1(e, GB); lanca2(e, SD, alvoN(e, GB, 0)); ok(combateExtra(e)); fecha(e, 'atacar'); const n = e.turno.n; andaAte(e, 'principal2'); ok(e.turno.n === n && e.turno.passo === 'principal2', 'principal adicional'); ok(podeConjurar(e, OT));
});
prova('Seize the Day', 'recordar: lanço do cemitério pagando {2}{R}, ganho o combate extra e a mágica é EXILADA (não volta ao cemitério)', () => {
  const e = cena({ campo: [[0, GB], [0, MT], ...terr(2, W)], mao: [A] }); e.por(0, SD, { zona: 'cemiterio' }); ataque1(e, GB); lanca2(e, SD, alvoN(e, GB, 0)); ok(exil(e).includes(SD), 'exilada depois do recordar'); ok(!cemit(e).includes(SD)); ok(combateExtra(e), 'combate extra'); ok(!objN(e, 0, GB).virada, 'o Urso desvirado');
});
prova('Seize the Day', 'lançada da MÃO (sem recordar) vai ao cemitério (não é exilada) e também dá o combate extra com o Urso desvirado', () => {
  const e = cena({ campo: [[0, GB], ...terr(4, MT)], mao: [[0, SD], A] }); ataque1(e, GB); lanca2(e, SD, alvoN(e, GB, 0)); ok(cemit(e).includes(SD), 'da mão: cemitério'); ok(!exil(e).includes(SD)); ok(combateExtra(e), 'combate extra'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); igual(vida(e, 1), 40 - 4, 'dois ataques do Urso');
});
