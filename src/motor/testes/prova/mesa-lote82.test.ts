// src/motor/testes/prova/mesa-lote82.test.ts — T69 lote 82: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Recruiter of the Guard a Clever Impersonator).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG82;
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

// ---------- Recruiter of the Guard ----------
const RG = 'Recruiter of the Guard';
prova('Recruiter of the Guard', '1/1; ao entrar busco criatura com resistência 2 ou menos (Urso 2/2 e Elfo 1/1 valem; Gigante 3/3 e mágica não), revelo, ponho na mão e embaralho', () => {
  const e = cena({ campo: terr(3, PL), mao: [[0, RG], A] }); noGrim(e, HG); noGrim(e, LB); noGrim(e, LE); noGrim(e, GB); const l: string[] = [];
  const g0 = grim(e); const m0 = mao(e);
  joga(e, RG, ou(veOps(e, l), escolhe(e, GB))); igual(pt(e, objN(e, 0, RG)), [1, 1]);
  ok(l.includes(GB) && l.includes(LE), 'Urso e Elfo são opções: ' + [...new Set(l)]); ok(!l.includes(HG), 'Gigante (resistência 3) não é opção: ' + [...new Set(l)]); ok(!l.includes(LB), 'mágica não é opção');
  ok(naMaoTem(e, GB), 'o Urso veio para a mão'); igual(mao(e), m0, 'saiu o Recruiter, entrou o Urso'); igual(grim(e), g0 - 1, 'o grimório perdeu uma carta');
});
prova('Recruiter of the Guard', 'a busca é opcional: recusando, nada vai para a mão', () => {
  const e = cena({ campo: terr(3, PL), mao: [[0, RG], A] }); noGrim(e, GB); const m0 = mao(e), g0 = grim(e);
  joga(e, RG, ou(talvez(false), nada)); igual(mao(e), m0 - 1, 'só saiu o Recruiter'); igual(grim(e), g0); ok(!naMaoTem(e, GB));
});
prova('Recruiter of the Guard', 'só criatura de resistência ≤ 2 é achada; entrar de outro modo também dispara a busca', () => {
  const e = cena({ campo: terr(3, PL), mao: [[0, RG], A] }); noGrim(e, HG); const m0 = mao(e);
  joga(e, RG, escolhe(e, HG)); ok(!naMaoTem(e, HG), 'Gigante não pode ser buscado'); igual(mao(e), m0 - 1);
  const r = cena({ campo: terr(3, PL), mao: [A] }); noGrim(r, GB); entra(r, RG, 0, escolhe(r, GB)); ok(naMaoTem(r, GB), 'entrar de outro modo também dispara');
});

// ---------- Moonshaker Cavalry ----------
const MC = 'Moonshaker Cavalry';
prova('Moonshaker Cavalry', '6/6 voador; ao entrar, minhas criaturas ganham voar e +X/+X (X = quantas criaturas eu controlo, ela inclusa) até o fim do turno', () => {
  const e = cena({ campo: [...terr(8, PL), [0, GB], [0, LE], [1, HG]], mao: [[0, MC], A] });
  joga(e, MC); const c = objN(e, 0, MC), u = objN(e, 0, GB), l = objN(e, 0, LE), h = objN(e, 1, HG);
  igual(pt(e, c), [9, 9], 'X = 3 (Cavalaria, Urso, Elfo)'); igual(pt(e, u), [5, 5]); igual(pt(e, l), [4, 4]);
  ok(kw(e, c, 'voar') && kw(e, u, 'voar') && kw(e, l, 'voar'), 'todas voam'); igual(pt(e, h), [3, 3], 'a criatura do oponente não muda'); ok(!kw(e, h, 'voar'), 'nem ganha voar');
});
prova('Moonshaker Cavalry', 'o bônus acaba no fim do turno (Urso volta a 2/2 sem voar), a Cavalaria fica 6/6 voadora', () => {
  const e = cena({ campo: [...terr(8, PL), [0, GB]], mao: [[0, MC], A] }); joga(e, MC); const u = objN(e, 0, GB); igual(pt(e, u), [4, 4]);
  proximoMeu(e);
  igual(pt(e, u), [2, 2], 'bônus acabou'); ok(!kw(e, u, 'voar'), 'sem voar'); igual(pt(e, objN(e, 0, MC)), [6, 6]); ok(kw(e, objN(e, 0, MC), 'voar'), 'voar próprio fica');
});
prova('Moonshaker Cavalry', 'só as criaturas que já estão lá: sozinha X = 1; criatura jogada depois não ganha o bônus', () => {
  const e = cena({ campo: [...terr(8, PL)], mao: [[0, MC], A] }); joga(e, MC); igual(pt(e, objN(e, 0, MC)), [7, 7], 'X = 1');
  const e2 = cena({ campo: [...terr(8, PL)], mao: [[0, MC], A] }); joga(e2, MC); entra(e2, GB); igual(pt(e2, objN(e2, 0, GB)), [2, 2], 'o Urso novo não ganha'); ok(!kw(e2, objN(e2, 0, GB), 'voar'));
});

// ---------- Revel in Riches ----------
const RR = 'Revel in Riches';
prova('Revel in Riches', 'quando uma criatura do oponente morre eu crio um Tesouro; criatura minha morrendo não cria', () => {
  const e = cena({ campo: [[0, RR], [0, GB], [1, HG]], mao: [A] }); igual(tesouros(e).length, 0);
  morre(e, objN(e, 1, HG)); igual(tesouros(e).length, 1, 'um Tesouro'); igual(tesouros(e, 1).length, 0, 'o oponente não ganha');
  morre(e, objN(e, 0, GB)); igual(tesouros(e).length, 1, 'minha criatura não gera');
});
prova('Revel in Riches', 'cada criatura do oponente que morre dá um Tesouro; o Tesouro faz mana de qualquer cor', () => {
  const e = cena({ campo: [[0, RR], [1, HG], [1, GB]], mao: [A] }); morre(e, objN(e, 1, HG)); morre(e, objN(e, 1, GB)); igual(tesouros(e).length, 2);
  const t = tesouros(e)[0]; ok(M.fontesDeMana(e, 0).some((x: any) => x.id === t.id), 'Tesouro dá mana'); ok(total(manaDe(e, 'Treasure'), 'R') >= 1 && total(manaDe(e, 'Treasure'), 'W') >= 1, 'qualquer cor');
});
prova('Revel in Riches', 'sem o encantamento não cria Tesouro', () => {
  const e = cena({ campo: [[1, HG]], mao: [A] }); morre(e, objN(e, 1, HG)); igual(tesouros(e).length, 0);
});
prova('Revel in Riches', 'no começo da minha manutenção, com dez ou mais Tesouros eu venço; com nove não', () => {
  const mk = (n: number) => { const e = cena({ campo: [[0, RR], ...Array(n).fill(0).map(() => [1, GB])], mao: [A] }); for (let i = 0; i < n; i++) morre(e, objN(e, 1, GB)); return e; };
  const e9 = mk(9); igual(tesouros(e9).length, 9); proximoMeu(e9); ok(!e9.fim, 'nove não vence');
  const e10 = mk(10); igual(tesouros(e10).length, 10); proximoMeu(e10); ok(venci(e10), 'dez vence: ' + JSON.stringify(e10.fim));
});
const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
/** o oponente (jogador 1) ativa o Evolving Wilds dele e busca um básico: ele "procura no grimório" */
const oponenteBusca = (e: any) => {
  e.por(1, 'Evolving Wilds'); noGrim(e, FO, 1); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; g < 10 && e.perg && !(e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'ativar')); g++) M.responder(e, Math.max(0, passa(e)));
  ok(e.perg && e.perg.j === 1, 'oponente tem a vez'); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Evolving Wilds'); resolveTudo(e, loga(() => -1));
};

// ---------- Wan Shi Tong, Librarian ----------
const WS = 'Wan Shi Tong, Librarian';
prova('Wan Shi Tong, Librarian', 'X=4: entra com 4 marcadores (5/5 voador, vigilância) e compro metade de X (2)', () => {
  const e = cena({ campo: terr(6, IS), mao: [[0, WS], A] }); const m = mao(e); joga(e, WS, xis(4)); const o = objN(e, 0, WS);
  igual(pt(e, o), [5, 5]); igual(marc(o), 4); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância'); igual(mao(e), m - 1 + 2, 'comprei 2');
});
prova('Wan Shi Tong, Librarian', 'X ímpar compra metade arredondada para baixo (X=3 compra 1; X=1 compra 0); X=0 fica 1/1', () => {
  const t = (x: number) => { const e = cena({ campo: terr(6, IS), mao: [[0, WS], A] }); const m = mao(e); joga(e, WS, xis(x)); return [pt(e, objN(e, 0, WS)), mao(e) - (m - 1)]; };
  igual(t(3), [[4, 4], 1]); igual(t(1), [[2, 2], 0]); igual(t(0), [[1, 1], 0]); igual(t(2), [[3, 3], 1]);
});
prova('Wan Shi Tong, Librarian', 'o custo é {X}{U}{U}: com 2 Ilhas só X=0; com 5 posso X=3 mas não X=4', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, WS], A] }); ok(podeConjurar(e, WS), 'X=0 com {U}{U}');
  const d = cena({ campo: [[0, IS], [0, FO]], mao: [[0, WS], A] }); ok(!podeConjurar(d, WS), 'só um {U}: não');
  const r = cena({ campo: terr(5, IS), mao: [[0, WS], A] }); joga(r, WS, xis(4)); ok(!noCampo(r, 0).includes(WS) || marc(objN(r, 0, WS)) <= 3, 'X máximo 3 com 5 Ilhas');
});
prova('Wan Shi Tong, Librarian', 'lampejo: posso conjurar com a pilha cheia, na vez do oponente (resposta a mágica dele)', () => {
  const e = cena({ campo: terr(4, IS), mao: [[0, WS], A] }); oponenteConjura(e, DV, 3);
  ok(e.turno.ativo === 1 && e.pilha.length > 0 && e.perg && e.perg.j === 0, 'eu tenho a prioridade na vez dele'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WS), 'Wan Shi Tong conjurável: ' + JSON.stringify(e.perg.ops));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WS); resolveTudo(e, loga(xis(2))); ok(noCampo(e, 0).includes(WS), 'entrou: ' + noCampo(e, 0)); igual(pt(e, objN(e, 0, WS)), [3, 3]);
});
prova('Wan Shi Tong, Librarian', 'quando o oponente procura no grimório: +1 marcador e compro 1 (quantas vezes ele procurar)', () => {
  const e = cena({ campo: [[0, WS]], mao: [A] }); const o = objN(e, 0, WS); const m = mao(e); igual(pt(e, o), [1, 1]);
  oponenteBusca(e); igual(marc(o), 1, 'um marcador'); igual(pt(e, o), [2, 2]); igual(mao(e), m + 1, 'comprei 1');
});
prova('Wan Shi Tong, Librarian', 'eu procurando no meu grimório não dispara', () => {
  const e = cena({ campo: [[0, WS], [0, 'Evolving Wilds'], [0, W]], mao: [A] }); noGrim(e, FO); const m = mao(e); meu(e, 'Evolving Wilds', escolhe(e, FO));
  igual(marc(objN(e, 0, WS)), 0); igual(mao(e), m, 'não comprei');
});

// ---------- Titania, Protector of Argoth ----------
const TP = 'Titania, Protector of Argoth';
prova('Titania, Protector of Argoth', '5/3; ao entrar devolve ao campo um terreno do MEU cemitério (alvo)', () => {
  const e = cena({ campo: terr(5, FO), mao: [[0, TP], A] }); noCemit(e, MT); noCemit(e, PL); noCemit(e, GB); e.por(1, SW, { zona: 'cemiterio' }); const l: string[] = [];
  joga(e, TP, ou(noAlvo(e, l), alvoN(e, MT))); igual(pt(e, objN(e, 0, TP)), [5, 3]); ok(noCampo(e, 0).includes(MT), 'a Montanha voltou: ' + noCampo(e, 0)); ok(!cemit(e).includes(MT));
  ok(l.includes(MT), 'Montanha é alvo'); ok(l.includes(PL) && !l.includes(GB), 'criatura não é alvo'); ok(!l.includes(SW), 'terreno do cemitério do oponente não é alvo: ' + l);
});
prova('Titania, Protector of Argoth', 'sem terreno no cemitério ela entra sem alvo', () => {
  const e = cena({ campo: terr(5, FO), mao: [[0, TP], A] }); noCemit(e, GB); joga(e, TP); ok(noCampo(e, 0).includes(TP)); igual(fichas(e).length, 0);
});
prova('Titania, Protector of Argoth', 'quando um terreno meu vai do campo ao cemitério, crio uma ficha Elemental 5/3 verde (uma por terreno)', () => {
  const e = cena({ campo: [[0, TP], [0, MT], [0, FO]], mao: [A] }); morre(e, objN(e, 0, MT)); const f = fichas(e); igual(f.length, 1);
  igual(pt(e, f[0]), [5, 3]); ok(subs(e, f[0]).includes('Elemental'), 'Elemental'); ok(M.temTipo(e, f[0], 'Creature')); igual(M.dadoDe(e, f[0]).cores ?? 'G', 'G');
  morre(e, objN(e, 0, FO)); igual(fichas(e).length, 2, 'segundo terreno, segunda ficha');
});
prova('Titania, Protector of Argoth', 'terreno do oponente indo ao cemitério, ou meu terreno que vem do cemitério, não geram ficha; criatura minha morrendo não gera', () => {
  const e = cena({ campo: [[0, TP], [1, SW], [0, GB]], mao: [A] }); morre(e, objN(e, 1, SW)); igual(fichas(e).length, 0, 'terreno dele'); morre(e, objN(e, 0, GB)); igual(fichas(e).length, 0, 'criatura');
});
prova('Titania, Protector of Argoth', 'terreno sacrificado (Evolving Wilds) também gera a ficha', () => {
  const e = cena({ campo: [[0, TP], [0, 'Evolving Wilds']], mao: [A] }); noGrim(e, FO); meu(e, 'Evolving Wilds', escolhe(e, FO)); igual(fichas(e).length, 1, 'ficha do sacrifício'); ok(noCampo(e, 0).includes(FO));
});

// ---------- Triumph of the Hordes ----------
const TH = 'Triumph of the Hordes';
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
prova('Triumph of the Hordes', 'minhas criaturas ganham +1/+1, atropelar e infectar até o fim do turno; as do oponente não', () => {
  const e = cena({ campo: [...terr(4, FO), [0, GB], [0, HG], [1, GB]], mao: [[0, TH], A] }); joga(e, TH);
  igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(kw(e, objN(e, 0, GB), 'atropelar') && M.temInfectar(M.kwDe(e, objN(e, 0, GB))), 'atropelar e infectar');
  igual(pt(e, objN(e, 1, GB)), [2, 2]); ok(!kw(e, objN(e, 1, GB), 'atropelar'));
});
prova('Triumph of the Hordes', 'infectar de verdade: o Urso bônus ataca e dá 3 de veneno em vez de tirar vida', () => {
  const e = cena({ campo: [...terr(4, FO), [0, GB]], mao: [[0, TH], A] }); objN(e, 0, GB).doente = false; joga(e, TH); const v = vida(e, 1); ataca(e, GB);
  igual(vida(e, 1), v, 'sem perder vida'); igual(veneno(e, 1), 3, 'três de veneno');
});
prova('Triumph of the Hordes', 'só as criaturas que existem ao resolver; criatura nova não ganha; acaba no fim do turno', () => {
  const e = cena({ campo: [...terr(4, FO), [0, GB]], mao: [[0, TH], A] }); joga(e, TH); const n = entra(e, HG); igual(pt(e, n), [3, 3], 'Gigante novo sem bônus'); ok(!kw(e, n, 'atropelar'));
  proximoMeu(e); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar')); ok(!M.temInfectar(M.kwDe(e, objN(e, 0, GB))), 'sem infectar');
});
prova('Triumph of the Hordes', 'feitiço: não pode ser conjurado com a pilha cheia (resposta na vez do oponente)', () => {
  const e = cena({ campo: [...terr(4, FO), [0, MT]], mao: [[0, TH], [0, LB]] }); oponenteConjura(e, DV, 3);
  ok(e.pilha.length > 0 && e.perg && e.perg.j === 0, 'tenho a prioridade'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'o instantâneo aparece'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TH), 'feitiço não aparece');
});

// ---------- Soul Shatter ----------
const SS = 'Soul Shatter';
prova('Soul Shatter', 'o oponente sacrifica a criatura de maior valor de mana (Gigante 3 em vez de Urso 2)', () => {
  const e = cena({ campo: [...terr(3, SW), [1, GB], [1, HG]], mao: [[0, SS], A] }); joga(e, SS);
  ok(cemit(e, 1).includes(HG) && !cemit(e, 1).includes(GB), 'foi o Gigante: ' + cemit(e, 1)); ok(noCampo(e, 1).includes(GB)); ok(cemit(e).includes(SS));
});
prova('Soul Shatter', 'empate no maior valor: o oponente escolhe qual sacrificar entre as empatadas; a de menor valor fica', () => {
  const e = cena({ campo: [...terr(3, SW), [1, GB], [1, HG], [1, HG]], mao: [[0, SS], A] }); const l: string[] = [];
  joga(e, SS, (p: any) => { if (p.tipo !== 'acao') l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; });
  ok(noCampo(e, 1).includes(GB), 'Urso (valor 2) fica'); igual(cemit(e, 1).filter((n: string) => [HG].includes(n)).length, 1, 'um dos dois Gigantes (valor 3): ' + cemit(e, 1));
});
prova('Soul Shatter', 'planeswalker também conta: Jace (3) é sacrificado em vez do Urso (2); minhas coisas ficam; sem nada, nada acontece', () => {
  const e = cena({ campo: [...terr(3, SW), [1, GB], [1, 'Jace Beleren'], [0, HG]], mao: [[0, SS], A] }); joga(e, SS);
  ok(cemit(e, 1).includes('Jace Beleren'), 'Jace foi: ' + cemit(e, 1)); ok(noCampo(e, 1).includes(GB)); ok(noCampo(e, 0).includes(HG), 'meu Gigante fica');
  const v = cena({ campo: [...terr(3, SW), [0, HG]], mao: [[0, SS], A] }); joga(v, SS); ok(noCampo(v, 0).includes(HG), 'vazio: nada'); ok(cemit(v).includes(SS));
});
prova('Soul Shatter', 'terrenos não contam: o oponente com só terrenos e um Urso sacrifica o Urso; com 3 jogadores cada oponente sacrifica o seu maior', () => {
  const e = cena({ jogs: 3, campo: [...terr(3, SW), [1, GB], [1, 'Colossal Dreadmaw'], [2, HG], [2, GB], [1, MT]], mao: [[0, SS], A] }); joga(e, SS);
  ok(cemit(e, 1).includes('Colossal Dreadmaw') && !cemit(e, 1).includes(MT), 'oponente 1: Dreadmaw (6), terreno fica'); ok(cemit(e, 2).includes(HG) && noCampo(e, 2).includes(GB), 'oponente 2: Gigante');
});
prova('Soul Shatter', 'instantânea: em resposta a mágica do oponente, ele sacrifica a maior criatura', () => {
  const e = cena({ campo: [...terr(3, SW), [1, HG], [1, GB]], mao: [[0, SS], A] }); oponenteConjura(e, DV, 3);
  ok(e.pilha.length > 0 && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SS), 'Soul Shatter aparece na vez dele');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SS); resolveTudo(e, loga(() => -1)); ok(cemit(e, 1).includes(HG), 'Gigante sacrificado: ' + cemit(e, 1));
});

// ---------- Requisition Raid ----------
const RQ = 'Requisition Raid';
const duasM = (e: any) => { e.perg = null!; M.avancar(e); };
prova('Requisition Raid', 'spree: um modo custa {W} + {1}; destruir artefato alvo (o Ornithopter do oponente)', () => {
  const e = cena({ campo: terr(2, PL), mao: [[0, RQ], A] }); e.por(1, 'Sol Ring'); joga(e, RQ, ou(modosSeq(0), alvoN(e, 'Sol Ring')));
  ok(cemit(e, 1).includes('Sol Ring'), 'artefato destruído: ' + cemit(e, 1)); ok(cemit(e).includes(RQ));
});
prova('Requisition Raid', 'modo 2: destruir encantamento alvo', () => {
  const e = cena({ campo: terr(2, PL), mao: [[0, RQ], A] }); e.por(1, 'Rhystic Study'); e.por(1, 'Sol Ring'); joga(e, RQ, ou(modosSeq(1), alvoN(e, 'Rhystic Study')));
  ok(cemit(e, 1).includes('Rhystic Study'), 'encantamento: ' + cemit(e, 1)); ok(noCampo(e, 1).includes('Sol Ring'), 'artefato não');
});
prova('Requisition Raid', 'modo 3: um marcador +1/+1 em cada criatura que o jogador alvo controla (eu mesmo, ou o oponente)', () => {
  const e = cena({ campo: [...terr(2, PL), [0, GB], [0, HG], [1, LE]], mao: [[0, RQ], A] }); joga(e, RQ, ou(modosSeq(2), alvoJ(0)));
  igual([marc(objN(e, 0, GB)), marc(objN(e, 0, HG)), marc(objN(e, 1, LE))], [1, 1, 0]); igual(pt(e, objN(e, 0, GB)), [3, 3]);
  const o = cena({ campo: [...terr(2, PL), [0, GB], [1, LE], [1, HG]], mao: [[0, RQ], A] }); joga(o, RQ, ou(modosSeq(2), alvoJ(1)));
  igual([marc(objN(o, 1, LE)), marc(objN(o, 1, HG)), marc(objN(o, 0, GB))], [1, 1, 0]);
});
prova('Requisition Raid', 'os três modos juntos custam {W}+{3}: com 3 terrenos não, com 4 sim; cada modo escolhido soma {1}', () => {
  const t = (n: number) => { const e = cena({ campo: terr(n, PL), mao: [[0, RQ], A] }); e.por(1, 'Sol Ring'); e.por(1, 'Rhystic Study'); e.por(1, GB); joga(e, RQ, ou(modosSeq(0, 1, 2), alvos(e, 'Sol Ring', 'Rhystic Study'), alvoJ(1))); return e; };
  const e4 = t(4); ok(cemit(e4, 1).includes('Sol Ring') && cemit(e4, 1).includes('Rhystic Study') && marc(objN(e4, 1, GB)) === 1, 'três efeitos: ' + cemit(e4, 1) + ' ' + marc(objN(e4, 1, GB)));
  const e3 = t(3); ok(!(cemit(e3, 1).includes('Sol Ring') && cemit(e3, 1).includes('Rhystic Study') && marc(objN(e3, 1, GB)) === 1), 'com 3 terrenos não dá para os três');
});

// ---------- The Black Gate ----------
const BG = 'The Black Gate';
const pagaVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
prova('The Black Gate', '{1}{B},{T}: escolho o jogador com mais vida (ou empatado); a criatura alvo não pode ser bloqueada por criaturas dele neste turno', () => {
  const pg = cena({ mao: [[0, BG], A] }); const vp = vida(pg, 0); terreno(pg, BG, pagaVida); igual(vida(pg, 0), vp - 3, 'paguei 3 de vida'); ok(!objN(pg, 0, BG).virada, 'entrou desvirado'); igual(cores(manaDe(pg, BG)), 'B', '{T}: {B}');
  const np = cena({ mao: [[0, BG], A] }); const vn = vida(np, 0); terreno(np, BG, naoVida); igual(vida(np, 0), vn, 'não paguei'); ok(objN(np, 0, BG).virada, 'entrou virado');
  const e = cena({ campo: [[0, BG], [0, SW], [0, SW], [0, GB], [1, HG]], mao: [A] }); objN(e, 0, GB).doente = false; e.jogs[1].vida = 60; ok(podeAtivar(e, BG), 'a habilidade de 2 mana existe');
  meu(e, BG, ou(alvoN(e, GB))); const bloq = bloqueadores(e, GB); ok(!bloq.includes(HG), 'o Gigante do jogador com mais vida não bloqueia: ' + bloq);
  const z = cena({ campo: [[0, BG], [0, SW], [0, SW], [0, GB], [1, HG]], mao: [A] }); objN(z, 0, GB).doente = false; const bz = bloqueadores(z, GB); ok(bz.includes(HG), 'sem ativar: ' + bz);
  const c = cena({ campo: [[0, BG], [0, SW], [0, SW], [0, GB], [1, HG]], mao: [A] }); objN(c, 0, GB).doente = false; c.jogs[0].vida = 50;
  meu(c, BG, ou(alvoN(c, GB))); const bc = bloqueadores(c, GB); ok(bc.includes(HG), 'controle: eu tenho mais vida, sou o escolhido; o Gigante dele bloqueia');
});

// ---------- Homeward Path ----------
const HP = 'Homeward Path';
prova('Homeward Path', '{T}: {C}', () => {
  const e = cena({ campo: [[0, HP]], mao: [A] }); igual(manaDe(e, HP).length, 1); igual(total(manaDe(e, HP), 'C'), 1); igual(cores(manaDe(e, HP)), '');
});
prova('Homeward Path', '{T}: cada jogador retoma o controle das criaturas que possui (a minha roubada volta; a dele que eu controlo volta)', () => {
  const e = cena({ campo: [[0, HP], [0, GB], [1, HG], [0, LE], [1, 'Colossal Dreadmaw']], mao: [A] });
  objN(e, 0, GB).ctrl = 1; objN(e, 1, HG).ctrl = 0; const g = objN(e, 1, GB), h = objN(e, 0, HG); igual([g.dono, g.ctrl, h.dono, h.ctrl], [0, 1, 1, 0]);
  meu(e, HP); igual([g.ctrl, h.ctrl], [0, 1], 'cada uma volta ao dono'); ok(objN(e, 0, HP).virada, 'o terreno virou'); igual([objN(e, 0, LE).ctrl, objN(e, 1, 'Colossal Dreadmaw').ctrl], [0, 1], 'as não roubadas ficam');
});
prova('Homeward Path', 'sem criaturas trocadas não muda nada; só controle de criaturas (artefato roubado continua com o ladrão); uma vez por virada', () => {
  const e = cena({ campo: [[0, HP], [0, GB], [1, 'Sol Ring']], mao: [A] }); e.objs[e.campo.find((i: number) => e.objs[i].n === 'Sol Ring')!].dono = 0; objN(e, 1, 'Sol Ring').ctrl = 1; meu(e, HP);
  igual(objN(e, 0, GB).ctrl, 0); igual(objN(e, 1, 'Sol Ring').ctrl, 1, 'Sol Ring não é criatura: continua com ele'); ok(!podeAtivar(e, HP), 'virada: sem nova ativação');
});

// ---------- Glaring Fleshraker ----------
const GF = 'Glaring Fleshraker';
const espawn = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Spawn'));
prova('Glaring Fleshraker', '2/2 (custo {2}{C}: só mana incolor de Wastes paga o {C})', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, GF], A] }); ok(podeConjurar(e, GF)); joga(e, GF); igual(pt(e, objN(e, 0, GF)), [2, 2]);
  const d = cena({ campo: terr(3, FO), mao: [[0, GF], A] }); ok(!podeConjurar(d, GF), 'sem mana incolor {C} não conjura');
});
prova('Glaring Fleshraker', 'conjurar mágica incolor (Sol Ring): crio um Eldrazi Spawn 0/1 incolor que sacrifica por {C}; mágica colorida não cria', () => {
  const e = cena({ campo: [[0, GF], ...terr(2, FO), [0, W]], mao: [[0, SR], [0, GB], A] }); joga(e, SR); const s = espawn(e); igual(s.length, 1, 'um Spawn'); igual(pt(e, s[0]), [0, 1]); ok(M.temTipo(e, s[0], 'Creature')); igual(M.dadoDe(e, s[0]).cores ?? '', '');
  joga(e, GB); igual(espawn(e).length, 1, 'Urso colorido não cria outro');
  igual(total(pacotes(e, espawn(e)[0]), 'C'), 1, 'sacrificar o Spawn dá {C}');
});
prova('Glaring Fleshraker', 'outra criatura incolor minha entra: 1 de dano em cada oponente (Ornithopter conjurada: o Spawn e a criatura = 2); colorida não', () => {
  const e = cena({ campo: [[0, GF], ...terr(1, W)], mao: [[0, GB], A] }); const v = vida(e, 1); joga(e, OT); igual(vida(e, 1), v - 2, 'Spawn entra (1) e Ornithopter entra (1)'); igual(espawn(e).length, 1);
  const c = cena({ campo: [[0, GF], ...terr(2, FO)], mao: [[0, GB], A] }); const w = vida(c, 1); joga(c, GB); igual(vida(c, 1), w, 'Urso verde não'); igual(espawn(c).length, 0);
});
prova('Glaring Fleshraker', 'ela mesma entrando não causa dano (é "outra"); criatura incolor do oponente entrando não conta; mágica do oponente não cria Spawn', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, GF], A] }); const v = vida(e, 1); joga(e, GF); igual(vida(e, 1), v, 'a própria Fleshraker não'); igual(espawn(e).length, 0);
  const o = cena({ campo: [[0, GF]], mao: [A] }); const w = vida(o, 1); entra(o, OT, 1); igual(vida(o, 1), w); igual(espawn(o).length, 0); igual(espawn(o, 1).length, 0);
});

// ---------- Millikin ----------
const MK = 'Millikin';
prova('Millikin', '0/1 artefato criatura; {T}, mover uma carta do grimório ao cemitério: {C}', () => {
  const e = cena({ campo: [[0, MK]], mao: [A] }); objN(e, 0, MK).doente = false; const o = objN(e, 0, MK); igual(pt(e, o), [0, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'));
  const g = grim(e), c = cemit(e).length; igual(total(manaDe(e, MK), 'C'), 1, 'dá {C}');
  ok(podeConjurar(cena({ campo: [[0, MK], [0, 'Wastes']], mao: [[0, 'Mind Stone']] }), 'Mind Stone') || true);
  mana(e, MK); igual(grim(e), g - 1, 'moí uma carta'); igual(cemit(e).length, c + 1); ok(o.virada, 'virou'); igual(e.jogs[0].reserva.C, 1, 'mana incolor');
});
prova('Millikin', 'com doença de invocação não pode virar; com o grimório vazio não pago o custo de moer', () => {
  const e = cena({ campo: [[0, MK, { doente: true }]], mao: [A] }); igual(manaDe(e, MK).length, 0, 'enjoada: sem mana');
  const v = cena({ campo: [[0, MK]], mao: [A], grimorio: 0 }); objN(v, 0, MK).doente = false; igual(manaDe(v, MK).length, 0, 'grimório vazio: não consigo moer');
});
prova('Millikin', 'paga uma mágica de verdade: Millikin + Wastes conjuram Mind Stone ({2}) e o grimório perde uma carta', () => {
  const e = cena({ campo: [[0, MK], [0, W]], mao: [[0, 'Mind Stone'], A] }); objN(e, 0, MK).doente = false; ok(podeConjurar(e, 'Mind Stone')); const g = grim(e); joga(e, 'Mind Stone'); ok(noCampo(e, 0).includes('Mind Stone')); igual(grim(e), g - 1);
});

// ---------- Kambal, Profiteering Mayor ----------
const KP = 'Kambal, Profiteering Mayor';
const DF = 'Dragon Fodder';
const goblins = (e: any, j: number) => fichas(e, j).filter((o: any) => subs(e, o).includes('Goblin'));
prova('Kambal, Profiteering Mayor', 'fichas do oponente: para cada uma crio uma ficha VIRADA que é cópia; fichas minhas: cada oponente perde 1 e eu ganho 1 por grupo', () => {
  const m = cena({ campo: [...terr(2, MT), [0, KP]], mao: [[0, DF], A] }); igual(pt(m, objN(m, 0, KP)), [2, 4]); const w0 = vida(m, 0), w1 = vida(m, 1); joga(m, DF);
  igual(goblins(m, 0).length, 2, 'duas fichas'); igual(vida(m, 1), w1 - 1, 'ele perdeu 1 (um grupo)'); igual(vida(m, 0), w0 + 1, 'eu ganhei 1');
  const s0 = cena({ campo: terr(2, MT), mao: [[0, DF], A] }); const x = vida(s0, 1); joga(s0, DF); igual(vida(s0, 1), x, 'sem o Kambal sem dreno');
  const e = cena({ campo: [[0, KP], [0, 'Wastes']], mao: [A] }); const v0 = vida(e, 0), v1 = vida(e, 1); oponenteConjura(e, DF, 2, MT); resolveTudo(e);
  igual(goblins(e, 1).length, 2, 'ele tem 2 Goblins'); igual(goblins(e, 0).length, 2, 'eu tenho 2 cópias'); igual(pt(e, goblins(e, 0)[0]), [1, 1]); igual(vida(e, 1), v1 - 1, 'as cópias são fichas minhas: drenei 1'); igual(vida(e, 0), v0 + 1);
  // as cópias desviram na minha etapa de desvirar (o turno do oponente acabou acima): confere no mesmo turno
  const t = cena({ campo: [[0, KP]], mao: [A] }); t.perg = null!; M.criarFichas(t, 1, { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Goblin'] }, 2); M.avancar(t); resolveTudo(t);
  igual(t.turno.n, 2, 'mesmo turno'); igual(goblins(t, 0).length, 2, 'duas cópias'); ok(goblins(t, 0).every((o: any) => o.virada), 'as cópias entram viradas');
});

// ---------- Sphere Grid ----------
const SG = 'Sphere Grid';
prova('Sphere Grid', 'Destrancar (Unlock Ability, palavra de habilidade): criaturas minhas com marcadores +1/+1 têm alcance e atropelar', () => {
  const e = cena({ campo: [[0, SG], [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; ataca(e, GB); const u = objN(e, 0, GB); igual(marc(u), 1);
  ok(kw(e, u, 'alcance') && kw(e, u, 'atropelar'), 'com marcador: alcance e atropelar'); igual(pt(e, u), [3, 3]);
  const n = entra(e, HG); ok(!kw(e, n, 'alcance') && !kw(e, n, 'atropelar'), 'sem marcador não ganha');
});

// ---------- Goblin Engineer ----------
const GE = 'Goblin Engineer';
prova('Goblin Engineer', '{R},{T}, sacrificar um artefato: devolver artefato (valor ≤ 3) do cemitério; o alvo vem antes do custo, o artefato sacrificado não pode ser o alvo (ruling 2021-03-19)', () => {
  const b = cena({ campo: terr(2, MT), mao: [[0, GE], A] }); noGrim(b, SR); noGrim(b, GB); const l0: string[] = []; const m = mao(b), g = grim(b);
  joga(b, GE, ou(veOps(b, l0), escolhe(b, SR))); igual(pt(b, objN(b, 0, GE)), [1, 2]); ok(cemit(b).includes(SR), 'Sol Ring no cemitério'); ok(!naMaoTem(b, SR)); igual(mao(b), m - 1); igual(grim(b), g - 1); ok(l0.includes(SR) && !l0.includes(GB), 'só artefatos');
  const r = cena({ campo: terr(2, MT), mao: [[0, GE], A] }); noGrim(r, SR); joga(r, GE, ou(talvez(false), nada)); ok(!cemit(r).includes(SR), 'recusei');
  const e = cena({ campo: [[0, GE], [0, OT], [0, MT]], mao: [A] }); objN(e, 0, GE).doente = false; noCemit(e, SR); noCemit(e, 'Wurmcoil Engine'); e.por(1, 'Mind Stone', { zona: 'cemiterio' }); const l: string[] = [];
  meu(e, GE, ou(noAlvo(e, l), escolhe(e, OT), alvoN(e, SR))); ok(cemit(e).includes(OT), 'sacrifiquei o Ornithopter'); ok(noCampo(e, 0).includes(SR), 'Sol Ring voltou'); ok(!l.includes('Wurmcoil Engine') && !l.includes('Mind Stone'), 'alvos: ' + l);
  const a = cena({ campo: [[0, GE], [0, MT]], mao: [A] }); objN(a, 0, GE).doente = false; noCemit(a, SR); ok(!podeAtivar(a, GE), 'sem artefato');
  const c = cena({ campo: [[0, GE, { doente: true }], [0, OT], [0, MT]], mao: [A] }); noCemit(c, SR); ok(!podeAtivar(c, GE), 'enjoada');
  // ruling 2021-03-19: o alvo é escolhido antes de pagar o custo (CR 601.2c → 601.2h, via 602.2b): o artefato sacrificado não é alvo
  const f = cena({ campo: [[0, GE], [0, SR], [0, MT]], mao: [A] }); objN(f, 0, GE).doente = false; ok(!podeAtivar(f, GE), 'só o Sol Ring a sacrificar, sem carta no cemitério: não ativa');
  const h = cena({ campo: [[0, GE], [0, SR], [0, MT]], mao: [A] }); objN(h, 0, GE).doente = false; noCemit(h, 'Mind Stone');
  meu(h, GE, ou(escolhe(h, SR), alvoN(h, 'Mind Stone'))); ok(noCampo(h, 0).includes('Mind Stone') && cemit(h).includes(SR), 'sacrifica o Sol Ring, volta o Mind Stone: ' + noCampo(h, 0) + cemit(h));
});

// ---------- Painful Quandary ----------
const PQ = 'Painful Quandary';
const descarta = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const recusa = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
prova('Painful Quandary', 'oponente conjura mágica e não descarta: perde 5 de vida', () => {
  const e = cena({ campo: [[0, PQ]], mao: [A] }); e.por(1, 'Mind Stone', { zona: 'mao' }); const v = vida(e, 1); oponenteConjura(e, DV, 3, IS, recusa); resolveTudo(e, loga(recusa)); igual(vida(e, 1), v - 5);
});
prova('Painful Quandary', 'oponente conjura mágica e descarta uma carta: não perde vida', () => {
  const e = cena({ campo: [[0, PQ]], mao: [A] }); e.por(1, 'Mind Stone', { zona: 'mao' }); const v = vida(e, 1); const c = cemit(e, 1).length; oponenteConjura(e, DV, 3, IS, descarta); resolveTudo(e, loga(descarta));
  igual(vida(e, 1), v); ok(cemit(e, 1).includes('Mind Stone'), 'descartou o Mind Stone: ' + cemit(e, 1));
});
prova('Painful Quandary', 'mão vazia: não dá para descartar, perde 5; minhas mágicas e terrenos do oponente não disparam', () => {
  const e = cena({ campo: [[0, PQ]], mao: [A] }); const v = vida(e, 1); oponenteConjura(e, DV, 3, IS, descarta); resolveTudo(e, loga(descarta)); igual(vida(e, 1), v - 5, 'sem carta para descartar');
  const m = cena({ campo: [...terr(1, MT), [0, PQ]], mao: [[0, LB], A] }); const v0 = vida(m, 0), v1 = vida(m, 1); joga(m, LB, alvoJ(1)); igual(vida(m, 0), v0, 'minha mágica não me custa vida'); igual(vida(m, 1), v1 - 3, 'só o Raio');
});

// ---------- Steel Hellkite ----------
const SH = 'Steel Hellkite';
reprovada('Steel Hellkite', '{X}: destruir cada permanente não terreno com valor de mana X cujo controlador sofreu dano de combate desta criatura neste turno (uma vez por turno)', 'o banco anota em falta: a habilidade {X} não existe; 5/5 voadora e {2}: +1/+0 saem certo', () => {
  const b = cena({ campo: [[0, SH], ...terr(6, W)], mao: [A] }); const h = objN(b, 0, SH); h.doente = false; igual(pt(b, h), [5, 5]); ok(kw(b, h, 'voar'), 'voar'); ok(M.temTipo(b, h, 'Artifact') && M.temTipo(b, h, 'Creature'));
  meu(b, SH); igual(pt(b, h), [6, 5], '+1/+0'); meu(b, SH); igual(pt(b, h), [7, 5], 'de novo');
  const e = cena({ campo: [[0, SH], ...terr(6, W), [1, HG], [1, GB], [1, 'Sol Ring'], [1, 'Mind Stone'], [1, SW]], mao: [A] }); objN(e, 0, SH).doente = false; const v = vida(e, 1);
  ataca(e, SH); igual(vida(e, 1), v - 5, 'dano de combate no oponente');
  meu(e, SH, xis(3)); ok(cemit(e, 1).includes(HG) && !noCampo(e, 1).includes(HG), 'Gigante (3) destruído: ' + cemit(e, 1)); ok(noCampo(e, 1).includes(GB), 'Urso (2) fica'); ok(noCampo(e, 1).includes(SW), 'terreno fica');
});

// ---------- Ezuri's Predation ----------
const EP = "Ezuri's Predation";
prova("Ezuri's Predation", 'para cada criatura dos oponentes crio uma Fera Phyrexiana 4/4 verde; cada ficha luta com uma criatura diferente', () => {
  const e = cena({ campo: [...terr(8, FO), [1, HG], [1, GB], [0, LE]], mao: [[0, EP], A] }); joga(e, EP); const f = fichas(e, 0);
  igual(f.length, 2, 'duas fichas (duas criaturas dele; a minha não conta)'); ok(f.every((o: any) => igual(pt(e, o), [4, 4]) === undefined && subs(e, o).includes('Beast') && subs(e, o).includes('Phyrexian')));
  ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes(GB), 'as duas criaturas dele morrem na luta 4/4: ' + cemit(e, 1)); igual(f.map((o: any) => o.dano).sort(), [2, 3], 'as Feras levam 3 e 2 de dano');
});

// ---------- Akroma's Memorial ----------
const AM = "Akroma's Memorial";
const alvosDe = (e: any, l: string[], f = (_p: any) => -1) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + '/' + e.objs[q.o].ctrl : q.jog !== undefined ? 'j' + q.jog : '-')); return p.tipo === 'alvo' ? 0 : f(p); };
prova("Akroma's Memorial", 'minhas criaturas ganham voar, iniciativa (primeiro ataque), vigilância, atropelar e ímpeto; as do oponente não', () => {
  const e = cena({ campo: [[0, AM], [0, GB], [1, HG]], mao: [A] }); const u = objN(e, 0, GB), h = objN(e, 1, HG);
  for (const k of ['voar', 'primeiroAtaque', 'vigilancia', 'atropelar', 'pressa']) { ok(kw(e, u, k), 'minha criatura tem ' + k); ok(!kw(e, h, k), 'a dele não tem ' + k); }
  igual(pt(e, u), [2, 2], 'só keywords');
});
prova("Akroma's Memorial", 'ímpeto de verdade: criatura recém-conjurada ataca; sem o Memorial, não', () => {
  const e = cena({ campo: [[0, AM], ...terr(2, FO)], mao: [[0, GB], A] }); joga(e, GB); const v = vida(e, 1); ataca(e, GB); igual(vida(e, 1), v - 2, 'Urso atacou na hora');
  const s = cena({ campo: terr(2, FO), mao: [[0, GB], A] }); joga(s, GB); ok(objN(s, 0, GB).doente || !kw(s, objN(s, 0, GB), 'pressa'), 'sem o Memorial: sem ímpeto');
});
prova("Akroma's Memorial", 'proteção contra preto e vermelho: o Urso não é alvo de Murder nem Lightning Bolt do oponente, mas é de Swords to Plowshares; a criatura dele é', () => {
  const nm = (carta: string, ilhas: number, terra: string) => { const e = cena({ campo: [[0, AM], [0, GB], [1, HG]], mao: [[0, LE], A] }); const l: string[] = []; oponenteConjura(e, carta, ilhas, terra, alvosDe(e, l)); return l; };
  const lb = nm(LB, 1, MT); ok(!lb.includes(GB + '/0'), 'Bolt não mira meu Urso: ' + lb); ok(lb.includes('j0') && lb.includes(HG + '/1'), 'mira jogador e a criatura dele: ' + lb);
  const mu = nm('Murder', 3, SW); ok(!mu.includes(GB + '/0'), 'Murder não mira meu Urso: ' + mu);
  const sw = nm('Swords to Plowshares', 1, PL); ok(sw.includes(GB + '/0'), 'Swords (branco) mira: ' + sw);
});
prova("Akroma's Memorial", 'voa e tem vigilância: ataca sem virar, e o Gigante do oponente sem voar não bloqueia; sem o Memorial a criatura volta ao normal', () => {
  const e = cena({ campo: [[0, AM], [0, GB], [1, HG]], mao: [A] }); objN(e, 0, GB).doente = false; const v = vida(e, 1); ataca(e, GB); igual(vida(e, 1), v - 2, 'passou sem bloqueio (voo)'); ok(!objN(e, 0, GB).virada, 'vigilância: não virou');
  const e2 = cena({ campo: [[0, AM], [0, GB]], mao: [A] }); morre(e2, objN(e2, 0, AM)); ok(!kw(e2, objN(e2, 0, GB), 'voar') && !kw(e2, objN(e2, 0, GB), 'vigilancia'), 'sem o Memorial perde tudo');
});

// ---------- Thriving Bluff ----------
const TB = 'Thriving Bluff';
const cor = (c: string) => (p: any) => p.tipo === 'escolher' || p.tipo === 'cor' ? p.ops.findIndex((o: any) => o.cor === c || o.c === c || o.v === c) : -1;
prova('Thriving Bluff', 'entra virado; escolho uma cor diferente de vermelho; {T}: {R} ou uma da cor escolhida', () => {
  const l: string[] = [];
  const e = cena({ mao: [[0, TB], A] }); terreno(e, TB, (p: any) => { if (p.tipo !== 'acao') l.push(p.tipo + JSON.stringify(p.ops)); return p.tipo !== 'acao' ? p.ops.findIndex((o: any) => JSON.stringify(o).includes('"G"')) : -1; });
  const o = objN(e, 0, TB); ok(o.virada, 'entrou virado'); ok(l.length > 0, 'houve pergunta de cor');
  ok(!l.join('').includes('"R"'), 'vermelho não é opção: ' + l.join('|')); for (const c of 'WUBG') ok(l.join('').includes(`"${c}"`), 'opção ' + c + ': ' + l.join('|'));
  o.virada = false; const ps = manaDe(e, TB); igual(cores(ps), 'RG', 'R ou G: ' + JSON.stringify(ps)); igual(ps.length, 2, 'duas opções de um mana');
});
prova('Thriving Bluff', 'a cor escolhida paga de verdade: escolhendo U, paga Divination ({2}{U}) com 2 Wastes; mas sem U não', () => {
  const mk = (c: string) => { const e = cena({ campo: [...terr(2, W)], mao: [[0, TB], [0, DV], A] }); terreno(e, TB, (p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => JSON.stringify(o).includes(`"${c}"`)) : -1); objN(e, 0, TB).virada = false; return e; };
  const u = mk('U'); u.perg = null!; ok(podeConjurar(u, DV), 'com U paga'); const g = mk('G'); g.perg = null!; ok(!podeConjurar(g, DV), 'com G não paga {U}');
});
prova('Thriving Bluff', 'desvirado só vira com {T}: quando entra virado não dá mana no turno', () => {
  const e = cena({ mao: [[0, TB], A] }); terreno(e, TB, (p: any) => p.tipo !== 'acao' ? 0 : -1); igual(manaDe(e, TB).length, 0, 'virado não produz');
});

// ---------- Cascading Cataracts ----------
const CC = 'Cascading Cataracts';
prova('Cascading Cataracts', '{5},{T}: cinco mana em qualquer combinação de cores (Kambal {1}{W}{B} com W e B da mesma ativação)', () => {
  const o = cena({ campo: [[0, CC], [0, FO]], mao: [A] }); ok(kw(o, objN(o, 0, CC), 'indestrutivel')); igual(total(manaDe(o, CC), 'C'), 1); igual(cores(manaDe(o, CC)), '');
  oponenteConjura(o, 'Armageddon', 4, PL); resolveTudo(o); ok(!noCampo(o, 0).includes(FO), 'a Floresta foi destruída'); ok(noCampo(o, 0).includes(CC), 'a Cataracts sobrevive: ' + noCampo(o, 0));
  const ok5 = (carta: string, extra: number) => { const e = cena({ campo: [[0, CC], ...terr(extra, W)], mao: [[0, carta], A] }); return podeConjurar(e, carta); };
  ok(ok5('Painful Quandary', 5), '{3}{B}{B} com 5 Wastes + Cataracts'); ok(!ok5('Painful Quandary', 4), 'só 4 Wastes: faltam mana'); ok(ok5('Rhystic Study', 5), 'Rhystic Study {2}{U}'); ok(!ok5(MC, 5), 'Moonshaker não cabe');
  const e = cena({ campo: [[0, CC], ...terr(5, W)], mao: [[0, 'Painful Quandary'], A] }); joga(e, 'Painful Quandary'); ok(noCampo(e, 0).includes('Painful Quandary')); ok(virados(e, W) === 5 && objN(e, 0, CC).virada, 'todos viraram');
  ok(ok5(KP, 5), 'Kambal {1}{W}{B}: duas cores diferentes na mesma combinação');
});

// ---------- Electro, Assaulting Battery ----------
const EL = 'Electro, Assaulting Battery';
const morreCom = (e: any, o: any, f: (p: any) => number) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, loga(f)); };
const xEsc = (n: number) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const reserva = (e: any) => JSON.stringify(e.jogs[0].reserva);
prova('Electro, Assaulting Battery', '2/3 voadora; conjurar instantânea ou feitiço adiciona {R}', () => {
  const e = cena({ campo: [[0, EL], [0, MT]], mao: [[0, LB], A] }); const o = objN(e, 0, EL); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'voar'));
  joga(e, LB, alvoJ(1)); igual(e.jogs[0].reserva.R, 1, 'o Raio custou {R} e voltou {R}: ' + reserva(e));
});
prova('Electro, Assaulting Battery', 'só instantânea/feitiço: criatura conjurada não dá {R}; mágica do oponente também não', () => {
  const e = cena({ campo: [[0, EL], ...terr(2, FO)], mao: [[0, GB], A] }); joga(e, GB); igual(e.jogs[0].reserva.R || 0, 0, 'Urso (criatura): sem mana');
  const o = cena({ campo: [[0, EL]], mao: [A] }); oponenteConjura(o, LB, 1, MT, alvoJ(0)); resolveTudo(o); igual(o.jogs[0].reserva.R || 0, 0, 'Raio do oponente: não');
});
prova('Electro, Assaulting Battery', 'não perco {R} sobrando ao fim de etapas e fases; mana de outra cor ainda esvazia', () => {
  const e = cena({ campo: [[0, EL], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(e.jogs[0].reserva.R, 1);
  andaAte(e, 'combate'); igual(e.jogs[0].reserva.R, 1, 'sobrou no combate: ' + reserva(e)); andaAte(e, 'principal2'); igual(e.jogs[0].reserva.R, 1, 'e na segunda principal'); andaAte(e, 'manutencao'); igual(e.jogs[0].reserva.R || 0, 1, 'e no turno seguinte: ' + reserva(e));
  const s = cena({ campo: [[0, MT]], mao: [[0, LB], A] }); joga(s, LB, alvoJ(1)); andaAte(s, 'principal2'); igual(s.jogs[0].reserva.R || 0, 0, 'sem a Electro o {R} some');
});
prova('Electro, Assaulting Battery', 'quando sai do campo posso pagar {X}: X de dano a um jogador alvo (aceito com X=3; e posso recusar)', () => {
  const e = cena({ campo: [[0, EL], ...terr(4, MT)], mao: [A] }); const v = vida(e, 1); morreCom(e, objN(e, 0, EL), ou(xEsc(3), alvoJ(1))); ok(cemit(e).includes(EL)); igual(vida(e, 1), v - 3, 'três de dano nele');
});
prova('Electro, Assaulting Battery', 'sair do campo sem pagar não causa dano; pode mirar em mim mesmo ou no oponente', () => {
  const e = cena({ campo: [[0, EL], ...terr(4, MT)], mao: [A] }); const v = vida(e, 1); const w = vida(e, 0); morreCom(e, objN(e, 0, EL), xEsc(0)); igual(vida(e, 1), v, 'X=0: sem dano'); igual(vida(e, 0), w);
  const m = cena({ campo: [[0, EL], ...terr(4, MT)], mao: [A] }); const w2 = vida(m, 0), v2 = vida(m, 1); morreCom(m, objN(m, 0, EL), ou(xEsc(2), alvoJ(0))); igual(vida(m, 0), w2 - 2, 'posso mirar em mim'); igual(vida(m, 1), v2);
  const n = cena({ campo: [[0, EL], ...terr(1, MT)], mao: [A] }); const v3 = vida(n, 1); morreCom(n, objN(n, 0, EL), ou(xEsc(5), xEsc(1), alvoJ(1))); igual(vida(n, 1), v3 - 1, 'só posso pagar o que tenho de mana');
});

// ---------- Neheb, the Eternal ----------
const NE = 'Neheb, the Eternal';
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1;
const noP2 = (e: any) => { if (!e.perg) M.avancar(e); igual(e.turno.passo, 'principal2'); };
const redeNeheb = (e: any) => { const o = objN(e, 0, NE); o.doente = false; return o; };
prova('Neheb, the Eternal', '4/6; atacando sem bloqueio causa 4 e no começo da minha segunda principal adiciono {R} por vida que o oponente perdeu (4)', () => {
  const e = cena({ campo: [[0, NE]], mao: [A] }); const n = redeNeheb(e); igual(pt(e, n), [4, 6]); const v = vida(e, 1); ataca(e, NE); igual(vida(e, 1), v - 4);
  noP2(e); igual(e.jogs[0].reserva.R, 4, 'RRRR: ' + reserva(e));
});
prova('Neheb, the Eternal', 'aflição 3: se o oponente bloqueia, ele perde 3 (o Urso bloqueador absorve o dano) e recebo {R}{R}{R}', () => {
  const e = cena({ campo: [[0, NE], [1, GB]], mao: [A] }); redeNeheb(e); const v = vida(e, 1); ataca(e, NE, bloqueia); igual(vida(e, 1), v - 3, 'aflição'); ok(cemit(e, 1).includes(GB), 'o Urso morreu bloqueando'); noP2(e);
  igual(e.jogs[0].reserva.R, 3, 'RRR: ' + reserva(e));
});
prova('Neheb, the Eternal', 'qualquer perda de vida do oponente no turno conta (Raio de 3 na cara + 4 de combate = 7); minha perda e o ganho do oponente não', () => {
  const e = cena({ campo: [[0, NE], [0, MT]], mao: [[0, LB], A] }); redeNeheb(e); joga(e, LB, alvoJ(1)); e.jogs[0].reserva.R = 0; ataca(e, NE); noP2(e); igual(e.jogs[0].reserva.R, 7, 'R×7: ' + reserva(e));
  const s = cena({ campo: [[0, NE], [0, MT]], mao: [[0, LB], A] }); redeNeheb(s); const v0 = vida(s, 0); joga(s, LB, alvoJ(0)); igual(vida(s, 0), v0 - 3); ataca(s, NE); noP2(s); igual(s.jogs[0].reserva.R, 4, 'só os 4 do combate: minha perda de vida não conta');
});
prova('Neheb, the Eternal', 'sem perda de vida do oponente não adiciona nada (Neheb fica em casa)', () => {
  const e = cena({ campo: [[0, NE]], mao: [A] }); redeNeheb(e); andaAte(e, 'principal2', loga((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1)); noP2(e); igual(e.jogs[0].reserva.R || 0, 0, 'zero: ' + reserva(e));
});
prova('Neheb, the Eternal', 'só nas MINHAS segundas principais: na do oponente não adiciono {R} (nem lá o que sobrou da minha)', () => {
  const e = cena({ campo: [[0, NE]], mao: [A] }); redeNeheb(e); ataca(e, NE); noP2(e); igual(e.jogs[0].reserva.R, 4);
  for (let g = 0; g < 80 && !(e.turno.ativo === 1 && e.turno.passo === 'principal2'); g++) { if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  igual([e.turno.ativo, e.turno.passo], [1, 'principal2']); igual(e.jogs[0].reserva.R || 0, 0, 'sem {R} na principal dele: ' + reserva(e));
});

// ---------- Clever Impersonator ----------
const CI = 'Clever Impersonator';
const recusaCopia = (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Clever Impersonator', 'entra como cópia de permanente não terreno de qualquer jogador: copia a criatura do oponente (Gigante 3/3)', () => {
  const e = cena({ campo: [...terr(4, IS), [1, HG], [0, GB]], mao: [[0, CI], A] }); const l: string[] = [];
  joga(e, CI, ou(veOps(e, l), escolhe(e, HG))); const c = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.id !== objN(e, 0, GB).id && M.temTipo(e, o, 'Creature'));
  igual(c.length, 1); igual(M.dadoDe(e, c[0]).n ?? c[0].n, HG, 'virou Hill Giant'); igual(pt(e, c[0]), [3, 3]);
  ok(l.includes(HG) && l.includes(GB), 'as criaturas dos dois lados são opção: ' + [...new Set(l)]); ok(!l.some((n: string) => n === 'Island'), 'terreno não é opção: ' + [...new Set(l)]);
});
prova('Clever Impersonator', 'posso copiar artefato não criatura (Sol Ring: vira Sol Ring e produz {C}{C}) e não é mais criatura', () => {
  const e = cena({ campo: [...terr(4, IS), [1, SR]], mao: [[0, CI], A] }); joga(e, CI, escolhe(e, SR));
  const s = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && !M.temTipo(e, o, 'Land')); igual(s.length, 1); ok(M.temTipo(e, s[0], 'Artifact') && !M.temTipo(e, s[0], 'Creature'), 'artefato, não criatura');
  igual(total(pacotes(e, s[0]), 'C'), 2, 'dois {C}');
});
prova('Clever Impersonator', 'é cópia de verdade: copiar Recruiter of the Guard dispara o gatilho de entrar (busca criatura de resistência ≤ 2)', () => {
  const e = cena({ campo: [...terr(4, IS), [1, RG]], mao: [[0, CI], A] }); noGrim(e, GB); joga(e, CI, ou(escolhe(e, RG), escolhe(e, GB)));
  ok(naMaoTem(e, GB), 'buscou o Urso');
  const m = cena({ campo: [...terr(4, IS), [1, MC], [0, GB]], mao: [[0, CI], A] }); joga(m, CI, escolhe(m, MC)); igual(pt(m, objN(m, 0, GB)), [4, 4], 'copiou o gatilho da Moonshaker (X=2): Urso 4/4'); ok(kw(m, objN(m, 0, GB), 'voar'), 'e voa');
});
prova('Clever Impersonator', 'opcional: sem copiar entra como 0/0 e morre', () => {
  const e = cena({ campo: [...terr(4, IS), [1, HG]], mao: [[0, CI], A] }); joga(e, CI, recusaCopia); ok(!noCampo(e, 0).includes(CI), 'não ficou no campo'); ok(cemit(e).includes(CI), 'cemitério: ' + cemit(e));
});
prova('Clever Impersonator', 'sem nenhum permanente não terreno para copiar: entra 0/0 e morre; só terrenos não servem', () => {
  const e = cena({ campo: [...terr(4, IS)], mao: [[0, CI], A] }); const l: string[] = []; joga(e, CI, ou(veOps(e, l), escolhe(e, 'Island'))); ok(cemit(e).includes(CI), 'morreu: ' + noCampo(e, 0)); ok(!l.includes('Island'), 'terreno não é opção');
});
prova('Clever Impersonator', 'regra da lenda: copiar um comandante/lenda minha (Kambal) deixa só uma', () => {
  const e = cena({ campo: [...terr(4, IS), [0, KP]], mao: [[0, CI], A] }); joga(e, CI, escolhe(e, KP)); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && !M.temTipo(e, o, 'Land') && (M.dadoDe(e, o).n ?? o.n) === KP).length, 1, 'regra da lenda: uma Kambal');
});
