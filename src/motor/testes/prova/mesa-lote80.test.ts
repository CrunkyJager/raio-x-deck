// src/motor/testes/prova/mesa-lote80.test.ts — T69 lote 80: 24 cartas da lista fixa do FARSEER (de Tranquil Thicket a Ethereal Armor).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG80;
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
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const tes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure')).length;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' | 'mao' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, loga(() => -1)); };
const lo = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
/** modos / opções de `p.tipo === 'modo'`, na ordem pedida */
const modos = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };

// terrenos
for (const [n, c] of [['Swiftwater Cliffs', 'UR'], ['Thornwood Falls', 'UG']] as const) prova(n, 'entra virado; ao entrar ganho 1; {T}: uma das duas cores', () => {
  const e = cena({ mao: [[0, n], A] }); terreno(e, n); ok(objN(e, 0, n).virada); igual(vida(e, 0), 41); igual(vida(e, 1), 40); igual(cores(manaDe(cena({ campo: [[0, n]], mao: [A] }), n)), c);
});
prova('Tranquil Thicket', 'entra virado; {T}: {G}; reciclar {G}', () => {
  const n = 'Tranquil Thicket'; const e = cena({ mao: [[0, n], A] }); terreno(e, n); ok(objN(e, 0, n).virada); igual(cores(manaDe(cena({ campo: [[0, n]], mao: [A] }), n)), 'G');
  const c = cena({ campo: [[0, FO]], mao: [[0, n], A] }); const g = grim(c); ciclar(c, n); ok(cemit(c).includes(n)); igual(grim(c), g - 1); igual(virados(c, FO), 1);
  ok(!podeAtivar(cena({ campo: [[0, MT]], mao: [[0, n], A] }), n), 'precisa de {G}');
});
prova('Thriving Heath', 'entra virado; escolho uma cor que não é branco; {T}: {W} ou a escolhida', () => {
  const n = 'Thriving Heath'; const l: any[] = []; const e = cena({ mao: [[0, n], A] });
  terreno(e, n, (p: any) => { if (p.ops.some((o: any) => o.a === 'cor')) { l.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 'B'); } return -1; });
  ok(objN(e, 0, n).virada, 'virado'); ok(l.length === 4 && !l.includes('W'), 'quatro cores, sem branco: ' + l); objN(e, 0, n).virada = false; limpa(e); igual(cores(manaDe(e, n)), 'WB');
});
prova('Marble Diamond', 'entra virado; {T}: {W}', () => {
  const n = 'Marble Diamond'; const e = cena({ campo: terr(2, W), mao: [[0, n], A] }); joga(e, n); ok(objN(e, 0, n).virada); igual(cores(manaDe(cena({ campo: [[0, n]], mao: [A] }), n)), 'W');
});
prova('Selesnya Signet', '{1}, {T}: {G}{W}', () => {
  const n = 'Selesnya Signet'; ok(!podeConjurar(cena({ campo: [[0, n]], mao: [[0, LE], A] }), LE), 'sem o {1} não');
  const e = cena({ campo: [[0, n], [0, W]], mao: [[0, LE], [0, 'Serra Ascendant']] }); joga(e, LE); joga(e, 'Serra Ascendant'); igual([conta(e, LE), conta(e, 'Serra Ascendant')], [1, 1], 'um {1} vira {G}{W}'); ok(objN(e, 0, n).virada && objN(e, 0, W).virada);
});

prova('Ram Through', 'minha criatura causa dano igual ao poder à que não é minha; sem atropelar não sobra para o jogador', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, HG], [1, GB]], mao: [[0, 'Ram Through'], A] }); const l: string[] = []; joga(e, 'Ram Through', ou(noAlvo(e, l), alvos(e, HG, GB)));
  ok(!noCampo(e, 1).includes(GB), 'morreu'); igual(vida(e, 1), 40); igual(objN(e, 0, HG).dano, 0, 'não é luta');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, HG], [0, GB]], mao: [[0, 'Ram Through'], A] }), 'Ram Through'), 'precisa de criatura que não controlo');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [1, HG], [1, GB]], mao: [[0, 'Ram Through'], A] }), 'Ram Through'), 'precisa de criatura minha');
});
prova('Ram Through', 'com atropelar o excesso vai ao controlador (contando dano que ela já tinha)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, DM], [1, GB]], mao: [[0, 'Ram Through'], A] }); joga(e, 'Ram Through', alvos(e, DM, GB)); ok(!noCampo(e, 1).includes(GB)); igual(vida(e, 1), 36);
  const d = cena({ campo: [[0, FO], [0, FO], [0, DM], [1, GB, { obj: { dano: 1 } }]], mao: [[0, 'Ram Through'], A] }); joga(d, 'Ram Through', alvos(d, DM, GB)); igual(vida(d, 1), 35);
});

const BP = 'Marauding Blight-Priest';
prova('Marauding Blight-Priest', '3/2; cada vez que ganho vida, cada oponente perde 1 (uma vez por ganho)', () => {
  const e = cena({ jogs: 3, campo: [[0, BP]], mao: [A] }); igual(pt(e, objN(e, 0, BP)), [3, 2]); const g = (j: number, n: number) => { e.perg = null!; M.ganharVida(e, j, n); M.avancar(e); resolveTudo(e); };
  g(0, 5); igual([vida(e, 1), vida(e, 2)], [39, 39]); g(0, 1); igual([vida(e, 1), vida(e, 2)], [38, 38]); g(1, 3); igual([vida(e, 0), vida(e, 2)], [46, 38], 'ganho do oponente não');
});

prova('Secret Rendezvous', 'eu e o oponente alvo compramos três cada', () => {
  const e = cena({ jogs: 3, campo: terr(3, PL), mao: [[0, 'Secret Rendezvous'], A] }); const g = [0, 1, 2].map(j => grim(e, j)); joga(e, 'Secret Rendezvous', alvoJ(2)); igual([0, 1, 2].map(j => grim(e, j)), [g[0] - 3, g[1], g[2] - 3]);
  const l: any[] = []; const a = cena({ jogs: 3, campo: terr(3, PL), mao: [[0, 'Secret Rendezvous'], A] }); joga(a, 'Secret Rendezvous', noAlvo(a, l)); ok(!l.includes('j0'), 'só oponente: ' + l);
});

const UG = 'Ugin, the Ineffable';
prova('Ugin, the Ineffable', 'lealdade 4; mágicas incolores custam {2} a menos; coloridas e as do oponente não', () => {
  const c = cena({ campo: terr(6, W), mao: [[0, UG], A] }); joga(c, UG); igual(lo(c, UG), 4);
  ok(podeConjurar(cena({ campo: [[0, UG], [0, W]], mao: [[0, 'Hedron Archive'], A] }), 'Hedron Archive') === false, '4-2=2, uma não basta');
  ok(podeConjurar(cena({ campo: [[0, UG], [0, W], [0, W]], mao: [[0, 'Hedron Archive'], A] }), 'Hedron Archive'), '4-2=2');
  ok(!podeConjurar(cena({ campo: [[0, UG], ...terr(2, MT)], mao: [[0, HG], A] }), HG), 'colorida paga cheio');
  ok(!podeConjurar(cena({ campo: [[1, UG], [0, W], [0, W]], mao: [[0, 'Hedron Archive'], A] }), 'Hedron Archive'), 'do oponente não');
});
prova('Ugin, the Ineffable', '+1: exila o topo e cria Espírito 2/2 incolor; quando a ficha sai, a carta vem para a mão', () => {
  for (const z of ['cemiterio', 'exilio', 'mao'] as const) {
    const e = cena({ campo: [pw(UG, 4)], mao: [A] }); noGrim(e, LB); meu(e, UG); igual(lo(e, UG), 5); ok(exil(e).includes(LB) && !naMaoTem(e, LB), 'exilado'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok(subs(e, f[0]).includes('Spirit'), 'Espírito'); igual(M.dadoDe(e, f[0]).cores || '', '');
    sai(e, f[0], z); ok(naMaoTem(e, LB), 'ficha saiu para ' + z + ': ' + naZona(e, 0, 'mao'));
  }
});
prova('Ugin, the Ineffable', '−3: destrói permanente alvo que tenha cor', () => {
  const e = cena({ campo: [pw(UG, 4), [1, HG], [1, 'Ghostly Prison'], [1, SR], [1, FO]], mao: [A] }); const l: string[] = []; meu(e, UG, ou(noAlvo(e, l), alvos(e, 'Ghostly Prison')), 1);
  ok(!noCampo(e, 1).includes('Ghostly Prison')); igual(lo(e, UG), 1); ok(l.includes(HG) && !l.includes(SR) && !l.includes(FO), 'alvos: ' + l);
});

const DC = 'The Darkness Crystal';
prova('The Darkness Crystal', 'mágicas pretas custam {1} a menos', () => {
  ok(podeConjurar(cena({ campo: [[0, DC], ...terr(2, SW)], mao: [[0, 'Phyrexian Arena'], A] }), 'Phyrexian Arena'), '{1}{B}{B} por {B}{B}');
  ok(!podeConjurar(cena({ campo: [[0, DC], ...terr(3, MT)], mao: [[0, HG], A] }), HG), 'vermelha não');
  ok(!podeConjurar(cena({ campo: [[1, DC], ...terr(2, SW)], mao: [[0, 'Phyrexian Arena'], A] }), 'Phyrexian Arena'), 'do oponente não');
});
prova('The Darkness Crystal', 'criatura não-ficha do oponente que morreria é exilada e ganho 2; a minha morre normalmente', () => {
  const e = cena({ campo: [[0, DC], [0, GB], [1, HG]], mao: [A] }); sai(e, objN(e, 1, HG)); ok(exil(e, 1).includes(HG) && !cemit(e, 1).includes(HG), 'exilada'); igual(vida(e, 0), 42);
  sai(e, objN(e, 0, GB)); ok(cemit(e).includes(GB), 'a minha vai ao cemitério'); igual(vida(e, 0), 42);
});
prova('The Darkness Crystal', '{4}{B}{B}, {T}: volta a criatura exilada com o Cristal, virada, sob meu controle, com dois marcadores a mais', () => {
  const e = cena({ campo: [[0, DC], [1, HG], ...terr(6, SW)], mao: [A] }); e.por(1, DM, { zona: 'exilio' }); sai(e, objN(e, 1, HG)); const l: string[] = []; meu(e, DC, ou(noAlvo(e, l), alvos(e, HG)));
  const o = objN(e, 0, HG); ok(o, 'sob meu controle: ' + noCampo(e)); ok(o.virada); igual(marc(o), 2); igual(virados(e, SW), 6); ok(objN(e, 0, DC).virada); ok(!l.includes(DM), 'só as exiladas com ele: ' + l);
});

const MB = "Mishra's Bauble";
prova("Mishra's Bauble", '{T}, sacrificar: compro um card no início da próxima manutenção', () => {
  const e = cena({ campo: [[0, MB]], mao: [A] }); const g = grim(e); meu(e, MB, alvoJ(1)); ok(cemit(e).includes(MB), 'sacrificado'); igual(grim(e), g, 'não compra na hora');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); e.perg = null!; M.avancar(e); resolveTudo(e); igual(grim(e), g - 1, 'na manutenção do próximo turno');
});
prova("Mishra's Bauble", 'olho o card do topo do grimório do jogador alvo', () => {
  const e = cena({ campo: [[0, MB]], mao: [A] }); const l: any[] = []; meu(e, MB, noAlvo(e, l)); ok(l.includes('j1') && l.includes('j0'), 'jogador alvo: ' + l);
  const v = cena({ campo: [[0, MB]], mao: [A] }); v.cfg.log = true; noGrim(v, HG, 1); const g1 = grim(v, 1); meu(v, MB, alvoJ(1));
  ok(v.log.some((x: any) => String(x).includes(HG)), 'vejo o topo dele'); igual(grim(v, 1), g1, 'só olha'); igual(topo(v, 1), HG, 'fica no topo');
});

const TZ = 'Tezzeret, Cruel Captain';
prova('Tezzeret, Cruel Captain', 'lealdade 4; artefato meu entrando dá um marcador de lealdade; do oponente não', () => {
  const c = cena({ campo: terr(3, W), mao: [[0, TZ], A] }); joga(c, TZ); igual(lo(c, TZ), 4);
  const e = cena({ campo: [pw(TZ, 4)], mao: [A] }); entra(e, SR); igual(lo(e, TZ), 5); entra(e, OT); igual(lo(e, TZ), 6); entra(e, SR, 1); entra(e, GB); igual(lo(e, TZ), 6);
});
prova('Tezzeret, Cruel Captain', '0: desvira artefato ou criatura; criatura artefato ganha marcador +1/+1', () => {
  for (const [n, m] of [[OT, 1], [SR, 0], [GB, 0]] as const) { const e = cena({ campo: [pw(TZ, 4), [0, n, { virada: true }]], mao: [A] }); meu(e, TZ, alvos(e, n)); ok(!objN(e, 0, n).virada, 'desvirou ' + n); igual(marc(objN(e, 0, n)), m, n); igual(lo(e, TZ), 4); }
  const f = cena({ campo: [pw(TZ, 4), [0, W], [0, GB]], mao: [A] }); const l: string[] = []; meu(f, TZ, noAlvo(f, l)); ok(!l.includes(W), 'terreno não: ' + l);
});
prova('Tezzeret, Cruel Captain', '−3: busca artefato de valor de mana até 1, revela e põe na mão', () => {
  const e = cena({ campo: [pw(TZ, 4)], mao: [A] }); noGrim(e, 'Mind Stone'); noGrim(e, LE); noGrim(e, SR); const l: string[] = []; meu(e, TZ, ou(vis(e, l), escolhe(e, SR)));
  ok(naMaoTem(e, SR)); igual(lo(e, TZ), 1); ok(!l.includes('Mind Stone') && !l.includes(LE), 'opções: ' + l);
});
prova('Tezzeret, Cruel Captain', '−7: emblema — no início do meu combate, três marcadores +1/+1 no artefato alvo meu', () => {
  const e = cena({ campo: [pw(TZ, 8), [0, OT]], mao: [A] }); meu(e, TZ, nada, 2); igual(lo(e, TZ), 1); ataca(e, OT, alvos(e, OT)); igual(marc(objN(e, 0, OT)), 3); igual(vida(e, 1), 37); igual(pt(e, objN(e, 0, OT)), [3, 5], 'já era criatura: não vira Robô 0/0');
});
prova('Tezzeret, Cruel Captain', 'emblema: artefato que não é criatura vira Robô 0/0', () => {
  const e = cena({ campo: [pw(TZ, 8), [0, SR]], mao: [A] }); meu(e, TZ, nada, 2); ate(e, 'atacar'); const o = objN(e, 0, SR); ok(M.temTipo(e, o, 'Creature') && subs(e, o).includes('Robot'), 'Robô'); igual(pt(e, o), [3, 3]);
});

const PC = 'Prismari Command';
const cmd = (extra: any[] = []) => cena({ campo: [[0, IS], [0, MT], [0, W], [1, SR], [1, GB], ...extra], mao: [[0, PC], A] });
prova('Prismari Command', 'escolho dois: 2 de dano em qualquer alvo; jogador alvo cria um Tesouro', () => {
  const e = cmd(); joga(e, PC, ou(modos(0, 2), alvos(e, GB), alvoJ(0))); ok(!noCampo(e, 1).includes(GB), '2 de dano'); igual(tes(e), 1); ok(noCampo(e, 1).includes(SR), 'só os dois escolhidos'); igual(vida(e, 1), 40);
});
prova('Prismari Command', 'escolho dois: jogador alvo compra dois e descarta dois; destrói artefato alvo', () => {
  const e = cmd(); const g = grim(e); joga(e, PC, ou(modos(1, 3), alvoJ(0), alvos(e, SR))); igual(grim(e), g - 2); igual(mao(e), 1); igual(cemit(e).length, 3, 'dois descartados + o Comando'); ok(!noCampo(e, 1).includes(SR)); ok(noCampo(e, 1).includes(GB)); igual(tes(e), 0);
});

const ND = 'Not Dead After All';
prova('Not Dead After All', 'a criatura que morrer volta virada com o papel Malvado (+1/+1); o papel indo ao cemitério tira 1 de cada oponente', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [1, HG]], mao: [[0, ND], A] }); const l: string[] = []; joga(e, ND, ou(noAlvo(e, l), alvos(e, GB))); ok(!l.includes(HG), 'só minha: ' + l);
  sai(e, objN(e, 0, GB)); const b = objN(e, 0, GB); ok(b, 'voltou: ' + noCampo(e)); ok(b.virada, 'virada'); igual(pt(e, b), [3, 3], 'papel'); igual(vida(e, 1), 40);
  sai(e, b); ok(!noCampo(e, 0).includes(GB), 'não volta de novo'); igual(vida(e, 1), 39); igual(vida(e, 0), 40);
});
prova('Not Dead After All', 'só até o fim do turno; criatura roubada volta para o dono', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, ND], A] }); joga(e, ND, alvos(e, GB)); proximoMeu(e); sai(e, objN(e, 0, GB)); ok(!noCampo(e).includes(GB), 'acabou o efeito');
  const r = cena({ campo: [[0, SW], [0, GB]], mao: [[0, ND], A] }); objN(r, 0, GB).dono = 1; joga(r, ND, alvos(r, GB)); sai(r, objN(r, 0, GB)); ok(noCampo(r, 1).includes(GB), 'volta sob o controle do dono: ' + noCampo(r));
});

prova('Wall of Omens', '0/4 defensor; ao entrar compro um', () => {
  const n = 'Wall of Omens'; const e = cena({ campo: terr(2, PL), mao: [[0, n], A] }); const g = grim(e); joga(e, n); igual(grim(e), g - 1); const o = objN(e, 0, n); igual(pt(e, o), [0, 4]); ok(kw(e, o, 'defensor'));
});

const DR = 'Drakuseth, Maw of Flames';
prova('Drakuseth, Maw of Flames', '7/7 voar; atacando: 4 num alvo e 3 em cada um de até dois outros', () => {
  const e = cena({ campo: [[0, DR], [1, DM], [1, GB]], mao: [A] }); const o = objN(e, 0, DR); igual(pt(e, o), [7, 7]); ok(kw(e, o, 'voar'));
  ataca(e, DR, alvos(e, DM, GB)); igual(objN(e, 1, DM).dano, 4); ok(!noCampo(e, 1).includes(GB), '3 no urso'); igual(vida(e, 1), 33, 'só o combate');
  const j = cena({ campo: [[0, DR], [1, DM], [1, HG]], mao: [A] }); let k = 0; ataca(j, DR, (p: any) => p.tipo !== 'alvo' ? -1 : k++ === 0 ? p.ops.findIndex((q: any) => q.jog === 1) : p.ops.findIndex((q: any) => q.o !== undefined ? j.objs[q.o].n === (k === 2 ? DM : HG) : false)); igual(vida(j, 1), 29, '4 no jogador + 7'); ok(!noCampo(j, 1).includes(HG)); igual(objN(j, 1, DM).dano, 3);
});

prova('Drakuseth, Maw of Flames', 'os dois alvos de 3 são outros: não posso repetir o alvo dos 4', () => {
  const e = cena({ campo: [[0, DR]], mao: [A] }); const l: any[] = []; let k = 0; ataca(e, DR, (p: any) => { if (p.tipo !== 'alvo') return -1; if (k++ === 0) return p.ops.findIndex((q: any) => q.jog === 1); l.push(...p.ops.map((q: any) => q.jog)); return p.ops.findIndex((q: any) => q.a === 'pronto'); });
  ok(!l.includes(1), 'o jogador dos 4 não pode repetir: ' + l);
});

const LU = 'Lumra, Bellow of the Woods';
prova('Lumra, Bellow of the Woods', 'alcance e vigilância; P/R = meus terrenos; ao entrar: mói quatro e todos os terrenos do meu cemitério voltam virados', () => {
  const e = cena({ campo: [...terr(6, FO), [1, MT]], mao: [[0, LU], A] }); noCemit(e, IS); noCemit(e, GB); noCemit(e, SW, 1); noGrim(e, HG); noGrim(e, LB); noGrim(e, PL); noGrim(e, MT); const g = grim(e);
  joga(e, LU); igual(grim(e), g - 4); igual([conta(e, IS), conta(e, PL), conta(e, MT)], [1, 1, 1], 'voltaram, inclusive os moídos'); ok(objN(e, 0, IS).virada && objN(e, 0, PL).virada && objN(e, 0, MT).virada, 'virados'); ok(cemit(e).includes(HG) && cemit(e).includes(LB) && cemit(e).includes(GB)); ok(cemit(e, 1).includes(SW), 'o do oponente fica');
  const o = objN(e, 0, LU); igual(pt(e, o), [9, 9]); ok(kw(e, o, 'alcance') && kw(e, o, 'vigilancia'));
});

prova('Disenchant', 'destrói artefato ou encantamento alvo', () => {
  for (const n of [SR, 'Ghostly Prison']) { const e = cena({ campo: [...terr(2, PL), [1, n], [1, GB], [1, FO]], mao: [[0, 'Disenchant'], A] }); const l: string[] = []; joga(e, 'Disenchant', ou(noAlvo(e, l), alvos(e, n))); ok(!noCampo(e, 1).includes(n)); ok(!l.includes(GB) && !l.includes(FO), 'alvos: ' + l); }
});

prova('Stock Up', 'olho os cinco do topo, dois para a mão, o resto no fundo', () => {
  const e = cena({ campo: terr(3, IS), mao: [[0, 'Stock Up'], A] }); for (const n of [OT, LB, DV, HG, GB, SR]) noGrim(e, n); const g = grim(e); const l: string[] = [];
  joga(e, 'Stock Up', ou(vis(e, l), escolhe(e, SR, HG))); ok(naMaoTem(e, SR) && naMaoTem(e, HG), 'mão: ' + naZona(e, 0, 'mao')); igual(mao(e), 3); igual(grim(e), g - 2); ok(!l.includes(OT), 'só cinco: ' + l); igual(topo(e), OT, 'a sexta vira o topo');
  igual(e.jogs[0].zonas.grimorio.slice(0, 3).map((i: number) => e.objs[i].n).sort(), [DV, GB, LB].sort(), 'resto no fundo');
});

const TF = 'Teferi, Time Raveler';
prova('Teferi, Time Raveler', 'lealdade 4; oponentes só conjuram quando poderiam um feitiço', () => {
  const c = cena({ campo: [[0, PL], [0, IS], [0, W]], mao: [[0, TF], A] }); joga(c, TF); igual(lo(c, TF), 4);
  const e = cena({ campo: [[0, TF], [0, MT], [1, MT]], mao: [[0, LB], A] }); e.por(1, LB, { zona: 'mao' }); M.avancar(e); conj(e, LB); ok(!minhaVezDe(e, 1).includes(LB), 'não responde');
  const o = cena({ campo: [[0, TF], [1, MT]], mao: [A] }); o.por(1, LB, { zona: 'mao' }); o.turno.ativo = 1; ok(minhaVezDe(o, 1).includes(LB), 'no turno dele, pilha vazia, pode');
});
prova('Teferi, Time Raveler', '+1: até meu próximo turno, meus feitiços têm lampejo', () => {
  const mk = () => cena({ campo: [pw(TF, 4), ...terr(3, IS), [1, MT]], mao: [[0, DV], [1, LB], A] });
  const noTurnoDele = (e: any) => { e.turno.ativo = 1; const l = minhaVezDe(e, 0); igual(e.turno.ativo, 1, 'turno do oponente'); return l; };
  const e = mk(); meu(e, TF); igual(lo(e, TF), 5); ok(noTurnoDele(e).includes(DV), 'no turno do oponente');
  ok(!noTurnoDele(mk()).includes(DV), 'controle: sem +1 não');
  const d = mk(); meu(d, TF); proximoMeu(d); ok(!noTurnoDele(d).includes(DV), 'acabou no meu turno');
});
prova('Teferi, Time Raveler', '−3: devolve até um artefato, criatura ou encantamento e compro um', () => {
  for (const n of [SR, GB, 'Ghostly Prison']) { const e = cena({ campo: [pw(TF, 4), [1, n], [1, FO]], mao: [A] }); const g = grim(e); const l: string[] = []; meu(e, TF, ou(noAlvo(e, l), alvos(e, n)), 1); ok(naMaoTem(e, n, 1), n); igual(grim(e), g - 1); igual(lo(e, TF), 1); ok(!l.includes(FO) && !l.includes(TF), 'alvos: ' + l); }
  const z = cena({ campo: [pw(TF, 4), [1, GB]], mao: [A] }); const g = grim(z); meu(z, TF, alvos(z), 1); ok(noCampo(z, 1).includes(GB), 'zero alvos'); igual(grim(z), g - 1);
});

const TH = 'Great Train Heist';
const heist = (n: number, extra: any[] = []) => cena({ campo: [...terr(n, MT), [0, HG], [0, GB, { virada: true }], [1, DM], ...extra], mao: [[0, TH], A] });
prova('Great Train Heist', '+{2}: minhas criaturas ganham +1/+0 e iniciativa', () => {
  const e = heist(3); joga(e, TH, modos(1)); const o = objN(e, 0, HG); igual(pt(e, o), [4, 3]); ok(kw(e, o, 'primeiroAtaque')); igual(pt(e, objN(e, 1, DM)), [6, 6]); igual(virados(e, MT), 3); ok(objN(e, 0, GB).virada, 'sem o desvirar');
});
prova('Great Train Heist', '+{2}{R}: desvira minhas criaturas; na fase de combate há um combate a mais', () => {
  const e = heist(4); joga(e, TH, modos(0)); ok(!objN(e, 0, GB).virada, 'desvirou'); igual(virados(e, MT), 4);
  const c = heist(4); ate(c, 'atacar'); atacaCom(c, objN(c, 0, HG)); fecha(c, 'atacar'); conj(c, TH); let vezes = 0; resolveTudo(c, loga(modos(0)));
  andaAte(c, 'principal2', (p: any) => { if (p.tipo === 'atacar' && p.j === 0) { vezes++; const i = p.ops.findIndex((o: any) => o.a === 'atacar' && c.objs[o.id].n === HG); return i >= 0 && vezes === 1 ? i : p.ops.findIndex((o: any) => o.a === 'pronto'); } return naoBloq(p); });
  igual(vezes >= 1, true, 'segundo combate'); igual(vida(c, 1), 34, 'o Gigante bate duas vezes');
});
prova('Great Train Heist', '+{R}: criatura minha causando dano de combate ao oponente escolhido cria um Tesouro virado', () => {
  const e = heist(2); joga(e, TH, ou(modos(2), alvoJ(1))); ataca(e, HG, naoBloq); igual(tes(e), 1); ok(fichas(e)[0].virada, 'virado');
  const t = heist(2); joga(t, TH, ou(modos(2), alvoJ(1))); proximoMeu(t); ataca(t, HG, naoBloq); igual(tes(t), 0, 'só neste turno');
});

const SV = 'Shalai, Voice of Plenty';
prova('Shalai, Voice of Plenty', '3/4 voar; eu, meus planeswalkers e minhas outras criaturas temos antimagia; ela não', () => {
  const e = cena({ campo: [[0, SV], [0, GB], pw(TF, 4), [0, SR], [1, HG]], mao: [A] }); const s = objN(e, 0, SV); igual(pt(e, s), [3, 4]); ok(kw(e, s, 'voar')); ok(!kw(e, s, 'antimagia'), 'ela não'); ok(kw(e, objN(e, 0, GB), 'antimagia')); ok(!kw(e, objN(e, 1, HG), 'antimagia'));
  const o = cena({ campo: [[0, SV], [0, GB], pw(TF, 4), [1, MT]], mao: [A] }); const l: any[] = []; o.turno.ativo = 1; oponenteConjura(o, LB, 0, MT, ou(noAlvo(o, l), () => 0)); ok(l.includes(SV), 'posso mirar a Shalai: ' + l); ok(!l.includes(GB) && !l.includes(TF) && !l.includes('j0'), 'o resto não: ' + l);
});
prova('Shalai, Voice of Plenty', '{4}{G}{G}: marcador +1/+1 em cada criatura minha', () => {
  const e = cena({ campo: [[0, SV], [0, GB], [1, HG], ...terr(6, FO)], mao: [A] }); meu(e, SV); igual([marc(objN(e, 0, SV)), marc(objN(e, 0, GB)), marc(objN(e, 1, HG))], [1, 1, 0]); igual(virados(e, FO), 6);
});

const EA = 'Ethereal Armor';
prova('Ethereal Armor', 'encantar criatura: +1/+1 por encantamento meu e iniciativa', () => {
  const e = cena({ campo: [[0, PL], [0, GB], [0, 'Ghostly Prison'], [1, 'Phyrexian Arena']], mao: [[0, EA], A] }); joga(e, EA, ou((p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === GB) : -1, alvos(e, GB)));
  const g = objN(e, 0, GB); igual(pt(e, g), [4, 4], 'Armadura + Prisão; o do oponente não conta'); ok(kw(e, g, 'primeiroAtaque')); entra(e, 'Phyrexian Arena'); igual(pt(e, g), [5, 5]);
});
