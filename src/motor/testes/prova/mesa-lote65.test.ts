// src/motor/testes/prova/mesa-lote65.test.ts — T69 lote 65: as 24 cartas mais jogadas do EDHREC ainda sem prova (lista fixa do FARSEER, de Force of Negation a Eiganjo).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const LOG = process.env.LOG65;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const cemitDe = (e: any, j: number) => naZona(e, j, 'cemiterio');
const exilado = (e: any, n: string) => Object.values<any>(e.objs).some((o: any) => o.n === n && o.zona === 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const pagaVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n)); return f(p); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const atvMana = (e: any, o: any, cor: string) => { const fo = M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); ok(fo, o.n + ' é fonte'); const k = fo.pacotes.findIndex((p: any) => p[cor] >= 1); ok(k >= 0, cor + ' em ' + JSON.stringify(fo.pacotes)); M.ativarMana(e, 0, o.id, fo.k, k); };
const reserva = (e: any) => JSON.stringify(e.jogs[0].reserva);
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const morre = (e: any, o: any, f = (_p: any) => -1) => { M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e, loga(f)); };
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); };
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); return e.objs[e.campo[e.campo.length - 1]]; };
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const entraVirado = (campo: any[], n: string, mais: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo, mao: [[0, n], ...mais, A] }); e.turno.feito = false; jogaTerreno(e, n, f); const o = objN(e, 0, n); ok(o, n + ' entrou'); return [!!o.virada, e] as [boolean, any]; };
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
/** pergunta de novo a prioridade antes de olhar se dá para conjurar */
const podeConj2 = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const K = 'Krenko, Mob Boss';

const HG = 'Hill Giant', GB = 'Grizzly Bears', VN = 'Vampire Nighthawk', LB = 'Lightning Bolt', GG = 'Giant Growth', DV = 'Divination', CT = 'Counterspell', PP = 'Prodigal Pyromancer';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', OR = 'Ornithopter', SR = 'Sol Ring', LE = 'Llanowar Elves', JB = 'Jace Beleren', SH = 'Shock';
/** nomes das cartas oferecidas numa pergunta que não é de prioridade */
const vistas = (e: any, l: string[], f: (p: any) => number) => (p: any) => { if (p.tipo !== 'acao') l.push(...p.ops.map((o: any) => o.id ?? o.o).filter((i: any) => i !== undefined && e.objs[i]).map((i: any) => e.objs[i].n)); return f(p); };
/** anda até o meu próximo passo final (a devolução do investida) */
const ateFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const podeAtivar = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

// ---------- templos (primeiro: o testada.mjs só lê o laço certo se não houver outro laço antes) ----------
for (const [X, a, b] of [['Temple of Epiphany', 'U', 'R'], ['Temple of Enlightenment', 'W', 'U'], ['Temple of Triumph', 'R', 'W']])
  prova(X, `entra virado; ao entrar, vidência 1; {T}: {${a}} ou {${b}}`, () => {
    const vai = (fundo: boolean) => { const e = cena({ mao: [[0, X], A] }); noGrim(e, HG); e.turno.feito = false; let perguntou = false; jogaTerreno(e, X, loga((p: any) => { if (p.tipo === 'acao') return -1; perguntou = true; if (fundo) { const k = p.ops.findIndex((o: any) => /fundo/i.test(JSON.stringify(o))); if (k >= 0) return k; return pega(e, HG)(p); } const k = p.ops.findIndex((o: any) => o.a === 'pronto' || /topo/i.test(JSON.stringify(o))); return k; })); return { e, perguntou }; };
    const f = vai(true); ok(f.perguntou, 'vidência pergunta'); ok(topo(f.e) !== HG, 'o Gigante foi ao fundo'); igual(f.e.objs[f.e.jogs[0].zonas.grimorio[0]].n, HG, 'está no fundo');
    const t = vai(false); igual(topo(t.e), HG, 'deixei no topo');
    const o = objN(t.e, 0, X); ok(o.virada, 'entra virado'); o.virada = false; const ps = pacotes(t.e, o); ok(tem(ps, a) && tem(ps, b) && ps.every((p: any) => Object.values(p).reduce((s: number, v: any) => s + (Number(v) || 0), 0) === 1), 'uma mana, ' + a + ' ou ' + b + ': ' + JSON.stringify(ps));
  });

// ---------- mágicas ----------
prova('Force of Negation', 'fora do seu turno pode exilar um card azul da mão em vez do custo; anula mágica que não é criatura e exila em vez do cemitério', () => {
  const X = 'Force of Negation';
  const e = cena({ mao: [[0, X], [0, 'Opt'], A] }); oponenteConjura(e, DV, 3); ok(podeConj2(e, X), 'no turno dele, sem mana: grátis com o Opt azul'); conj(e, X); resolveTudo(e, loga(escolhe(e, 'Opt')));
  ok(exilado(e, DV), 'a Divination foi exilada'); ok(!cemitDe(e, 1).includes(DV), 'não foi ao cemitério'); igual(mao(e, 1), 0, 'ele não comprou'); ok(exilado(e, 'Opt'), 'o Opt pagou'); ok(naMaoTem(e, OR), 'o Ornithopter ficou'); ok(cemit(e).includes(X), 'a Force vai ao meu cemitério');
  const s = cena({ mao: [[0, X], [0, GB], A] }); oponenteConjura(s, DV, 3); ok(!podeConj2(s, X), 'sem outro card azul na mão (o Urso é verde): não');
  const c = cena({ mao: [[0, X], [0, 'Opt'], A] }); oponenteConjura(c, 'Cloudkin Seer', 4); ok(!podeConj2(c, X), 'mágica de criatura não é alvo');
  const m = cena({ campo: terrenos(6, 0, IS), mao: [[0, X], [0, DV], [0, 'Opt']] }); M.avancar(m); conj(m, DV); ok(podeConj2(m, X), 'no meu turno pagando {1}{U}{U}'); conj(m, X); resolveTudo(m, loga((p: any) => p.tipo === 'alvo' ? 0 : -1)); ok(exilado(m, DV), 'anulada e exilada'); ok(naMaoTem(m, 'Opt'), 'o Opt ficou na mão');
  const t = cena({ campo: terrenos(3, 0, IS), mao: [[0, X], [0, DV], [0, 'Opt']] }); M.avancar(t); conj(t, DV); ok(!podeConj2(t, X), 'no meu turno não vale o custo alternativo (sem mana)');
});
prova('Harmonize', 'compra três cartas; feitiço', () => {
  const X = 'Harmonize'; const e = cena({ campo: terrenos(4, 0, FO), mao: [[0, X], A] }); joga(e, X); igual(mao(e), 4, 'Ornithopter + três'); ok(cemit(e).includes(X));
  const o = cena({ campo: terrenos(4, 0, FO), mao: [[0, X]] }); oponenteConjura(o, DV, 3); ok(!podeConj2(o, X), 'feitiço: não no turno dele com mágica na pilha');
});
prova('Skyshroud Claim', 'busca até dois cards de Floresta, põe no campo e embaralha', () => {
  const X = 'Skyshroud Claim'; const cen = () => { const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Llanowar Wastes']], mao: [[0, X], A] }); noGrim(e, MT); noGrim(e, 'Indatha Triome'); noGrim(e, FO); noGrim(e, LE); return e; };
  const e = cen(); const l: string[] = []; joga(e, X, vistas(e, l, escolhe(e, FO, 'Indatha Triome'))); const f = objN(e, 0, FO); ok(f, 'a Floresta entrou'); ok(!f.virada, 'desvirada'); const t = objN(e, 0, 'Indatha Triome'); ok(t, 'a não-básica com tipo Floresta entrou'); ok(t.virada, 'o Triome entra virado pelo texto dele'); ok(!l.includes(MT) && !l.includes(LE), 'só Florestas são opção: ' + [...new Set(l)]); igual(naZona(e, 0, 'grimorio').filter((n: string) => n === FO || n === 'Indatha Triome').length, 0);
  const u = cen(); let n = 0; joga(u, X, (p: any) => { if (p.tipo === 'acao') return -1; const k = n++ === 0 ? pega(u, FO)(p) : -1; return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); }); igual(noCampo(u, 0).filter((x: string) => !/Wastes/.test(x)), [FO], '"até duas": pego só uma');
  const z = cen(); joga(z, X, (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'nenhum')); igual(noCampo(z, 0).filter((x: string) => !/Wastes/.test(x)), [], 'nenhuma');
  const tr = cen(); noGrim(tr, FO); noGrim(tr, FO); joga(tr, X, escolhe(tr, FO)); igual(noCampo(tr, 0).filter((x: string) => x === FO).length, 2, 'no máximo duas');
});
prova('Bala Ged Recovery', 'devolve um card do seu cemitério à mão // Bala Ged Sanctuary entra virado; {T}: {G}', () => {
  const X = 'Bala Ged Recovery';
  for (const alvo of [HG, LB, FO, SR]) { const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, X], A] }); noCemit(e, alvo); noCemit(e, DV, 1); const l: string[] = []; jogaFace(e, X, undefined, listaAlvos(e, l, alvoN(e, alvo))); ok(naMaoTem(e, alvo), alvo + ' voltou'); ok(!cemit(e).includes(alvo)); ok(!l.includes(DV), 'o cemitério do oponente não vale: ' + l); ok(cemit(e).includes(X)); }
  const l = cena({ mao: [[0, X], A] }); const o = terrenoFace(l, X, 0); ok(o && o.virada, 'entra virado'); o.virada = false; ok(tem(pacotes(l, o), 'G') && !tem(pacotes(l, o), 'B'), '{G}');
});
reprovada('Rakdos Charm', 'escolha um: exila o cemitério do jogador alvo; destrói artefato alvo; cada criatura causa 1 de dano ao controlador dela', 'o 3º modo (cada criatura causa 1 de dano ao controlador) nunca é oferecido: a pergunta modo só traz 0 e 1, com ou sem artefato no campo. Os dois primeiros modos saem certos', () => {
  const X = 'Rakdos Charm'; const base = [[0, SW], [0, MT]];
  const e = cena({ campo: base, mao: [[0, X], A] }); noCemit(e, HG, 1); noCemit(e, LB, 1); noCemit(e, GB, 0); joga(e, X, ou(modos(0), alvoJ(1))); igual(cemitDe(e, 1), [], 'o cemitério dele foi exilado'); ok(exilado(e, HG) && exilado(e, LB)); ok(cemit(e).includes(GB), 'o meu ficou');
  const m = cena({ campo: base, mao: [[0, X], A] }); noCemit(m, HG, 1); noCemit(m, GB, 0); joga(m, X, ou(modos(0), alvoJ(0))); ok(!cemit(m).includes(GB), 'posso mirar o meu'); ok(cemitDe(m, 1).includes(HG), 'o dele fica');
  const a = cena({ campo: [...base, [1, SR], [1, HG]], mao: [[0, X], A] }); const l: string[] = []; joga(a, X, ou(modos(1), listaAlvos(a, l, alvoN(a, SR, 1)))); ok(cemitDe(a, 1).includes(SR), 'Sol Ring destruído'); ok(!l.includes(HG), 'criatura não é alvo: ' + l); igual([vida(a, 0), vida(a, 1)], [40, 40], 'só um modo');
  const d = cena({ campo: [...base, [0, GB], [1, HG], [1, VN], [1, LE]], mao: [[0, X], A] }); joga(d, X, modos(2)); igual(vida(d, 0), 39, 'uma criatura minha: 1'); igual(vida(d, 1), 38, 'três dele: 3 de dano, e o vínculo com a vida do Nighthawk devolve 1'); ok(objN(d, 0, GB) && objN(d, 1, LE), 'o dano é nos jogadores, não nas criaturas');
});
prova("Sevinne's Reclamation", 'devolve permanente de VM 3 ou menos do seu cemitério; do cemitério (flashback {4}{W}) pode copiar com novo alvo; exila', () => {
  const X = "Sevinne's Reclamation";
  for (const alvo of [GB, SR, PL, JB]) { const e = cena({ campo: terrenos(3, 0, PL), mao: [[0, X], A] }); noCemit(e, alvo); noCemit(e, HG); noCemit(e, LB); noCemit(e, LE, 1); const l: string[] = []; joga(e, X, listaAlvos(e, l, alvoN(e, alvo, 0))); ok(noCampo(e, 0).includes(alvo), alvo + ' voltou'); ok(!l.includes(HG) && !l.includes(LB) && !l.includes(LE), 'nem VM 4, nem instantânea, nem do oponente: ' + l); ok(cemit(e).includes(X), 'da mão vai ao cemitério'); }
  const h = cena({ campo: terrenos(3, 0, PL), mao: [[0, X], A] }); noCemit(h, GB); noCemit(h, LE); joga(h, X, ou(sim, alvoN(h, GB))); ok(objN(h, 0, GB)); ok(cemit(h).includes(LE), 'da mão: sem cópia');
  const f = cena({ campo: terrenos(5, 0, PL), mao: [A] }); noCemit(f, X); noCemit(f, GB); noCemit(f, LE); let k = 0; conjF(f, X, ou(sim, (p: any) => p.tipo === 'alvo' ? Math.max(0, alvoN(f, k++ === 0 ? GB : LE)(p)) : -1)); ok(objN(f, 0, GB) && objN(f, 0, LE), 'flashback com cópia: os dois voltaram: ' + noCampo(f, 0)); ok(exilado(f, X), 'exilada depois do flashback');
  const n = cena({ campo: terrenos(5, 0, PL), mao: [A] }); noCemit(n, X); noCemit(n, GB); noCemit(n, LE); conjF(n, X, ou(nao, alvoN(n, GB))); ok(objN(n, 0, GB) && !objN(n, 0, LE), '"pode": recusei a cópia'); ok(exilado(n, X));
  const q = cena({ campo: terrenos(4, 0, PL), mao: [A] }); noCemit(q, X); noCemit(q, GB); ok(!podeConj2(q, X), 'flashback custa {4}{W}: quatro terrenos não');
});
const conjF = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e, loga(f)); };
prova('Buried Alive', 'busca até três cards de criatura, põe no cemitério e embaralha', () => {
  const X = 'Buried Alive'; const cen = () => { const e = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); for (const n of [LB, FO, SR, HG, GB, LE, OR]) noGrim(e, n); return e; };
  const e = cen(); const l: string[] = []; joga(e, X, vistas(e, l, escolhe(e, HG, GB, OR, LE))); const c = cemit(e).filter((n: string) => n !== X); igual(c.length, 3, 'no máximo três: ' + c); ok(c.every((n: string) => [HG, GB, LE, OR].includes(n))); ok(![LB, FO, SR].some(n => l.includes(n)), 'só criaturas: ' + [...new Set(l)]); ok(l.includes(OR), 'criatura artefato vale');
  const u = cen(); let k = 0; joga(u, X, (p: any) => { if (p.tipo === 'acao') return -1; const i = k++ === 0 ? pega(u, HG)(p) : -1; return i >= 0 ? i : p.ops.findIndex((o: any) => o.a === 'nenhum'); }); igual(cemit(u).filter((n: string) => n !== X), [HG], '"até três": uma só');
  const z = cen(); joga(z, X, (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'nenhum')); igual(cemit(z), [X], 'nenhuma');
});

// ---------- terrenos ----------
prova('Mystic Monastery', 'entra virado; {T}: {U}, {R} ou {W}', () => {
  const X = 'Mystic Monastery'; const [v, e] = entraVirado([], X); igual(v, true); const o = objN(e, 0, X); o.virada = false; const ps = pacotes(e, o); ok(tem(ps, 'U', 'R', 'W') && ps.length === 3 && !tem(ps, 'B') && !tem(ps, 'G'), 'U/R/W: ' + JSON.stringify(ps)); atvMana(e, o, 'W'); igual(e.jogs[0].reserva.W, 1);
});
prova('Foreboding Ruins', 'pode revelar card de Pântano ou Montanha da mão; senão entra virado; {T}: {B} ou {R}', () => {
  const X = 'Foreboding Ruins'; const rev = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
  for (const t of [SW, MT, 'Blood Crypt']) { const [v, e] = entraVirado([], X, [[0, t]], ou(rev, sim)); igual(v, false, 'revelando ' + t + ': desvirado'); ok(naMaoTem(e, t), 'a carta revelada fica na mão'); const o = objN(e, 0, X); const ps = pacotes(e, o); ok(tem(ps, 'B', 'R'), '{B}/{R}: ' + JSON.stringify(ps)); }
  const [v2] = entraVirado([], X, [[0, FO]], ou(rev, sim)); igual(v2, true, 'Floresta não serve'); const [v3] = entraVirado([[0, SW]], X, [], ou(rev, sim)); igual(v3, true, 'Pântano no campo não serve, só na mão');
  const [v4] = entraVirado([], X, [[0, SW]], ou(naoVida, nao)); igual(v4, true, '"pode": não revelei');
});
prova('Shifting Woodland', 'entra virado sem Floresta; {T}: {G}', () => {
  const X = 'Shifting Woodland'; const [v1] = entraVirado([[0, MT]], X); igual(v1, true, 'sem Floresta'); const [v2, e] = entraVirado([[0, FO]], X); igual(v2, false, 'com Floresta'); ok(tem(pacotes(e, objN(e, 0, X)), 'G')); const [v3] = entraVirado([[1, FO]], X); igual(v3, true, 'a Floresta do oponente não conta'); const [v4] = entraVirado([[0, 'Indatha Triome']], X); igual(v4, false, 'não-básica com o tipo Floresta vale');
});
prova('Shifting Woodland', 'delírio {2}{G}{G}: vira cópia de card de permanente do seu cemitério até o fim do turno; só com 4+ tipos no cemitério', () => {
  const X = 'Shifting Woodland'; const campo = [[0, X], ...terrenos(4, 0, FO)];
  const cen = (cs: string[]) => { const e = cena({ campo, mao: [A] }); for (const n of cs) noCemit(e, n); noCemit(e, SR, 1); return e; };
  const tres = cen([HG, LB, DV]); ok(!podeAtivar(tres, X), 'três tipos (criatura, instantânea, feitiço): não');
  const e = cen([HG, LB, DV, FO]); ok(podeAtivar(e, X), 'quatro tipos: pode'); const w = objN(e, 0, X); const l: string[] = []; ativa(e, X); resolveTudo(e, loga(listaAlvos(e, l, alvoN(e, HG)))); ok(!l.includes(LB) && !l.includes(DV) && !l.includes(SR), 'só permanente do meu cemitério: ' + l);
  igual([M.dadoDe(e, w).n, pt(e, w)], [HG, [3, 3]], 'virou Hill Giant'); ok(M.temTipo(e, w, 'Creature') && !M.temTipo(e, w, 'Land'), 'deixou de ser terreno'); ok(cemit(e).includes(HG), 'o card segue no cemitério'); doOponente(e, 'principal1'); ok(M.temTipo(e, w, 'Land') && !M.temTipo(e, w, 'Creature'), 'no turno seguinte volta a ser a Woodland: ' + M.dadoDe(e, w).n);
  const art = cen(['Solemn Simulacrum', LB, DV]); ok(podeAtivar(art, X), 'criatura artefato conta dois tipos (artefato, criatura, instantânea, feitiço)');
});
prova('Twilight Mire', '{T}: {C}; {B/G}, {T}: {B}{B}, {B}{G} ou {G}{G}', () => {
  const X = 'Twilight Mire'; const s = cena({ campo: [[0, X], [0, 'Wastes']], mao: [A] }); const ps0 = pacotes(s, objN(s, 0, X)); ok(tem(ps0, 'C') && !tem(ps0, 'B') && !tem(ps0, 'G'), '{C} sozinho (Wastes não paga {B/G}): ' + JSON.stringify(ps0));
  const g = cena({ campo: [[0, X], [0, SW]], mao: [[0, 'Leaf-Crowned Visionary'], A] }); ok(podeConj2(g, 'Leaf-Crowned Visionary'), '{G}{G} só com Pântano + Mire'); joga(g, 'Leaf-Crowned Visionary'); ok(objN(g, 0, 'Leaf-Crowned Visionary'), 'pagou e entrou'); ok(objN(g, 0, X).virada && objN(g, 0, SW).virada);
  const b = cena({ campo: [[0, X], [0, FO]], mao: [[0, 'Sign in Blood'], A] }); joga(b, 'Sign in Blood', alvoJ(1)); igual(vida(b, 1), 38, '{B}{B} com a Floresta + Mire');
  const bg = cena({ campo: [[0, X], [0, SW], [1, HG]], mao: [[0, "Assassin's Trophy"], A] }); joga(bg, "Assassin's Trophy", ou(alvoN(bg, HG, 1), nao, (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'pronto'))); ok(cemitDe(bg, 1).includes(HG), '{B}{G}');
  const q = cena({ campo: [[0, X], [0, SW]], mao: [[0, 'Morbid Opportunist'], A] }); ok(!podeConj2(q, 'Morbid Opportunist'), 'Pântano + Mire são duas manas, não três');
  const n = cena({ campo: [[0, X]], mao: [[0, 'Leaf-Crowned Visionary'], A] }); ok(!podeConj2(n, 'Leaf-Crowned Visionary'), 'sozinho não filtra');
});
prova('Scavenger Grounds', '{T}: {C}; {2}, {T}, sacrifique um Deserto: exila todos os cemitérios', () => {
  const X = 'Scavenger Grounds'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Wastes')], mao: [A] }); ok(tem(pacotes(e, objN(e, 0, X)), 'C')); noCemit(e, HG); noCemit(e, LB, 1); ativa(e, X); resolveTudo(e, loga(escolhe(e, X))); ok(!objN(e, 0, X), 'sacrificada'); igual([cemit(e), cemitDe(e, 1)], [[], []], 'todos os cemitérios, o dela incluso'); ok(exilado(e, X) && exilado(e, HG) && exilado(e, LB));
  const u = cena({ campo: [[0, X], [0, 'Wastes']], mao: [A] }); ok(!podeAtivar(u, X), 'um terreno além dela: não paga {2}');
  const o = cena({ campo: [[0, X], [0, 'Desert of the True'], ...terrenos(2, 0, 'Wastes')], mao: [A] }); noCemit(o, HG); ativa(o, X); resolveTudo(o, loga(escolhe(o, 'Desert of the True'))); ok(objN(o, 0, X) && !objN(o, 0, 'Desert of the True'), 'posso sacrificar outro Deserto: ' + noCampo(o, 0));
});
prova('Eiganjo, Seat of the Empire', '{T}: {W}; canalizar {2}{W}, descarte: 4 de dano em criatura atacando ou bloqueando; {1} a menos por lendária criatura sua', () => {
  const X = 'Eiganjo, Seat of the Empire'; const e = cena({ campo: [[0, X]], mao: [A] }); const ps = pacotes(e, objN(e, 0, X)); ok(tem(ps, 'W') && ps.length === 1, '{W}: ' + JSON.stringify(ps));
  const canal = (n: any, k = 0) => n.perg?.ops.findIndex((o: any) => o.a === 'ativar' && n.objs[o.id].n === X && n.objs[o.id].zona === 'mao');
  // no meu ataque: o bloqueador dele é alvo
  const vai = (campo: any[], l: string[] = []) => { const c = cena({ campo: [[0, HG], [1, 'Serra Angel'], [1, GB], ...campo], mao: [[0, X], A] }); ate(c, 'atacar'); atacaCom(c, objN(c, 0, HG)); fecha(c, 'atacar'); let usou = false, bloqueou = false;
    for (let g = 0; g < 60 && c.turno.passo !== 'principal2' && c.perg; g++) { const p = c.perg; let k = -1;
      if (p.j === 1 && p.tipo === 'bloquear') { k = !bloqueou ? p.ops.findIndex((o: any) => o.a === 'bloquear' && JSON.stringify(o).includes(String(objN(c, 1, 'Serra Angel').id))) : -1; if (k >= 0) bloqueou = true; else k = p.ops.findIndex((o: any) => o.a === 'pronto'); }
      else if (p.j === 0 && p.tipo === 'acao' && bloqueou && !usou && canal(c) >= 0) { k = canal(c); usou = true; }
      else if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => c.objs[o.o].n)); k = alvoN(c, 'Serra Angel')(p); }
      else k = p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto');
      M.responder(c, Math.max(0, k), (x: any) => !!x.perg || x.turno.passo === 'principal2'); if (!c.perg) M.avancar(c, (x: any) => !!x.perg || x.turno.passo === 'principal2'); }
    ok(bloqueou, 'ele bloqueou'); return { c, usou }; };
  const l: string[] = []; const a = vai(terrenos(3, 0, PL), l); ok(a.usou, 'canalizei'); ok(cemitDe(a.c, 1).includes('Serra Angel'), 'o Anjo (4/4) levou 4'); ok(cemit(a.c).includes(X), 'descartada'); ok(!l.includes(GB), 'criatura que não bloqueia não é alvo: ' + l); ok(l.includes(HG), 'a minha atacante também é alvo: ' + l);
  ok(!vai(terrenos(2, 0, PL)).usou, 'dois terrenos sem lendária: não paga {2}{W}');
  ok(vai([...terrenos(2, 0, PL), [0, K]]).usou, 'uma lendária minha: {1}{W}');
  ok(!vai([...terrenos(2, 0, PL), [1, K]]).usou, 'lendária do oponente não reduz');
  const fora = cena({ campo: [...terrenos(3, 0, PL), [1, 'Serra Angel']], mao: [[0, X], A] }); ok(!podeAtivar(fora, X), 'sem atacante nem bloqueadora não há alvo');
});
prova('Eiganjo, Seat of the Empire', 'duas lendárias: o canalizar custa só {W}; vale contra atacante no turno do oponente', () => {
  const X = 'Eiganjo, Seat of the Empire';
  const vai = (campo: any[]) => { const c = cena({ campo: [[1, HG], ...campo], mao: [[0, X], A] }); c.turno.ativo = 1; (c as any).perg = null; M.avancar(c, (x: any) => !!x.perg); let usou = false;
    for (let g = 0; g < 80 && c.turno.passo !== 'principal2' && c.perg && !usou; g++) { const p = c.perg; let k = -1;
      if (p.tipo === 'atacar') k = p.ops.findIndex((o: any) => o.a === 'atacar' && c.objs[o.id].n === HG && o.jog === 0);
      else if (p.tipo === 'bloquear') k = p.ops.findIndex((o: any) => o.a === 'pronto');
      else if (p.j === 0 && p.tipo === 'acao' && c.turno.passo !== 'principal1' && c.turno.passo !== 'manutencao') { k = p.ops.findIndex((o: any) => o.a === 'ativar' && c.objs[o.id].n === X && c.objs[o.id].zona === 'mao'); if (k >= 0) usou = true; }
      if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto');
      M.responder(c, Math.max(0, k), (x: any) => !!x.perg); if (!c.perg) M.avancar(c, (x: any) => !!x.perg); }
    if (usou) resolveTudo(c, loga(alvoN(c, HG, 1))); return { c, usou }; };
  const d = vai([[0, PL], [0, K], [0, 'Thalia, Guardian of Thraben']]); ok(d.usou, 'duas lendárias: {W}'); ok(cemitDe(d.c, 1).includes(HG), 'o Gigante atacante morreu');
  ok(!vai([[0, K]]).usou, 'sem fonte de {W}: não');
});

// ---------- permanentes ----------
prova('Witch Enchanter', 'ao entrar destrói artefato ou encantamento de um oponente // Witch-Blessed Meadow: pague 3 de vida ou entra virado; {T}: {W}', () => {
  const X = 'Witch Enchanter';
  for (const alvo of [SR, 'Hardened Scales']) { const e = cena({ campo: [...terrenos(4, 0, PL), [0, 'Mind Stone'], [1, alvo], [1, HG]], mao: [[0, X], A] }); const l: string[] = []; jogaFace(e, X, undefined, listaAlvos(e, l, alvoN(e, alvo, 1))); ok(cemitDe(e, 1).includes(alvo), alvo + ' destruído'); ok(objN(e, 0, X) && pt(e, objN(e, 0, X)).join() === '2,2'); ok(!l.includes('Mind Stone') && !l.includes(HG), 'nem o meu, nem criatura: ' + l); }
  const v = cena({ campo: [...terrenos(4, 0, PL), [1, OR]], mao: [[0, X], A] }); jogaFace(v, X, undefined, alvoN(v, OR, 1)); ok(cemitDe(v, 1).includes(OR), 'criatura artefato é artefato');
  const n = cena({ campo: [...terrenos(4, 0, PL), [0, 'Mind Stone']], mao: [[0, X], A] }); jogaFace(n, X, undefined); ok(objN(n, 0, X) && objN(n, 0, 'Mind Stone'), 'sem alvo: entra e o meu fica');
  const t = cena({ mao: [[0, X], A] }); const o = terrenoFace(t, X, 0, pagaVida); igual(vida(t, 0), 37); ok(!o.virada); ok(tem(pacotes(t, o), 'W'));
  const u = cena({ mao: [[0, X], A] }); const p = terrenoFace(u, X, 0, naoVida); igual(vida(u, 0), 40); ok(p.virada);
});
prova('Sapphire Medallion', 'mágicas azuis que você conjura custam {1} a menos', () => {
  const X = 'Sapphire Medallion'; const pode = (campo: any[], n: string) => { const e = cena({ campo, mao: [[0, n], A] }); return podeConjurar(e, n); };
  ok(pode([[0, X], ...terrenos(2, 0, IS)], DV), 'Divination com duas Ilhas'); ok(!pode(terrenos(2, 0, IS), DV), 'controle');
  ok(!pode([[0, X], [0, IS]], 'Jace Beleren'), 'não reduz mana azul ({1}{U}{U} vira {U}{U})'); ok(pode([[0, X], ...terrenos(2, 0, IS)], 'Jace Beleren'), '{U}{U}');
  ok(pode([[0, X], [0, FO], [0, IS]], 'Risen Reef'), 'multicolorida azul também'); ok(!pode([[0, X], [0, FO]], GB), 'o Urso (verde) não'); ok(!pode([[1, X], ...terrenos(2, 0, IS)], DV), 'o Medallion dele não me ajuda');
  ok(pode([[0, X], [0, X], [0, IS]], DV), 'dois Medallions: {U}');
  const e = cena({ campo: [[0, X], ...terrenos(2, 0, IS)], mao: [[0, DV], A] }); joga(e, DV); igual(mao(e), 3, 'resolveu pagando duas');
});
reprovada('Aetherflux Reservoir', 'sempre que você conjura, ganha 1 de vida por mágica conjurada no turno; pague 50 de vida: 50 de dano em qualquer alvo', 'o ganho de vida sai um a menos: a 1ª mágica do turno dá 0, a 2ª dá 1, a 3ª dá 2 (o banco desconta 1 da contagem); deviam ser 1, 2 e 3. O pagar 50 de vida sai certo', () => {
  {
  const X = 'Aetherflux Reservoir';
  const e = cena({ campo: [[0, X]], mao: [[0, OR], [0, OR], [0, OR], A] }); joga(e, OR); igual(vida(e, 0), 41, '1ª mágica: +1'); joga(e, OR); igual(vida(e, 0), 43, '2ª: +2'); joga(e, OR); igual(vida(e, 0), 46, '3ª: +3');
  const o = cena({ campo: [[0, X]], mao: [A] }); oponenteConjura(o, DV, 3); resolveTudo(o); igual(vida(o, 0), 40, 'mágica do oponente não dispara');
  const r = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, X], [0, OR], A] }); joga(r, X); igual(vida(r, 0), 40, 'conjurar o próprio Reservoir não dispara'); joga(r, OR); igual(vida(r, 0), 42, 'é a 2ª mágica do turno: +2');
  const t = cena({ campo: [[0, X]], mao: [[0, OR], [0, OR], A] }); joga(t, OR); meuProximo(t, 'principal1'); joga(t, OR); igual(vida(t, 0), 42, 'turno novo zera a contagem');
  }
  {
  const X = 'Aetherflux Reservoir'; const c = (v: number) => { const e = cena({ campo: [[0, X], [1, HG], [1, JB]], mao: [A] }); e.jogs[0].vida = v; return e; };
  ok(!podeAtivar(c(49), X), '49 de vida: não paga 50');
  const e = c(60); ativa(e, X); resolveTudo(e, loga(alvoJ(1))); igual(vida(e, 0), 10); ok(vida(e, 1) <= -10, 'ele levou 50: ' + vida(e, 1)); ok(objN(e, 0, X) && !objN(e, 0, X).virada, 'sem {T}');
  const g = c(60); ativa(g, X); resolveTudo(g, loga(alvoN(g, HG))); ok(cemitDe(g, 1).includes(HG), 'em criatura');
  const j = c(60); ativa(j, X); resolveTudo(j, loga(alvoN(j, JB))); ok(cemitDe(j, 1).includes(JB), 'em planeswalker');
  }
});
reprovada('The Ozolith', 'criatura sua sai com marcadores: vão para o Ozolith; no seu combate pode mover todos para a criatura alvo', 'no combate, respondendo que sim com o alvo escolhido, nada se move: os 3 marcadores ficam no Ozolith (moverMarcador com qtd tudo entre duas permanentes no campo move 0). Juntar os marcadores de quem sai funciona', () => {
  {
  const X = 'The Ozolith'; const cen = () => { const e = cena({ campo: [[0, X], [0, GB], [0, HG], [1, VN]], mao: [A] }); return e; };
  for (const zona of ['cemiterio', 'exilio', 'mao']) { const e = cen(); bearsM(e).marc = { '+1/+1': 2, flying: 1 }; M.mover(e, bearsM(e).id, zona as any); segue(e); resolveTudo(e); const o = objN(e, 0, X); igual([marc(o, '+1/+1'), marc(o, 'flying')], [2, 1], 'saiu para ' + zona + ': todos os marcadores'); }
  const d = cen(); objN(d, 1, VN).marc = { '+1/+1': 2 }; morre(d, objN(d, 1, VN)); igual(marc(objN(d, 0, X), '+1/+1'), 0, 'criatura do oponente não conta');
  const c = cen(); bearsM(c).marc = { '+1/+1': 3 }; morre(c, bearsM(c)); andaAte(c, 'inicioCombate', loga(ou(sim, alvoN(c, HG)))); M.avancar(c); resolveTudo(c, loga(ou(sim, alvoN(c, HG)))); igual([marc(objN(c, 0, HG), '+1/+1'), marc(objN(c, 0, X), '+1/+1')], [3, 0], 'movidos para o Gigante'); igual(pt(c, objN(c, 0, HG)), [6, 6]);
  const n = cen(); bearsM(n).marc = { '+1/+1': 3 }; morre(n, bearsM(n)); const nn = ou(nao, alvoN(n, HG)); andaAte(n, 'inicioCombate', nn); M.avancar(n); resolveTudo(n, loga(nn)); igual(marc(objN(n, 0, X), '+1/+1'), 3, '"pode": recusei'); igual(marc(objN(n, 0, HG), '+1/+1'), 0);
  const q = cen(); bearsM(q).marc = { '+1/+1': 1 }; morre(q, bearsM(q)); const f = ou(sim, alvoN(q, VN)); andaAte(q, 'inicioCombate', f); M.avancar(q); resolveTudo(q, loga(f)); igual(marc(objN(q, 1, VN), '+1/+1'), 1, 'pode mirar criatura do oponente');
  const t = cen(); objN(t, 0, X).marc = { '+1/+1': 2 }; const g = ou(sim, alvoN(t, HG)); doOponente(t, 'principal2', g); igual(marc(objN(t, 0, X), '+1/+1'), 2, 'no combate do oponente não dispara');
  }
});
const bearsM = (e: any) => objN(e, 0, GB);
prova('Utopia Sprawl', 'encanta Floresta; escolhe uma cor ao entrar; a Floresta virada para mana dá uma a mais dessa cor, ao controlador dela', () => {
  const X = 'Utopia Sprawl'; const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
  const monta = (c: string, extra: any[] = [], alvoDono = 0) => { const e = cena({ campo: [[0, FO], [1, FO], [0, MT], [0, 'Indatha Triome']], mao: [[0, X], ...extra, A] }); const l: string[] = []; const alvo = objN(e, alvoDono, FO); if (alvoDono === 0) objN(e, 0, FO).virada = false; joga(e, X, loga(ou(cor(c), (p: any) => { if (p.tipo !== 'encantar' && p.tipo !== 'alvo') return -1; l.push(...p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n)); return p.ops.findIndex((o: any) => (o.o ?? o.id) === alvo.id); }))); return { e, l, alvo }; };
  const a = monta('R'); ok(!a.l.includes(MT), 'Montanha não é alvo: ' + a.l); ok(a.l.includes('Indatha Triome'), 'não-básica com o tipo Floresta vale: ' + a.l); ok(objN(a.e, 0, X)?.anexo?.id === a.alvo.id, 'presa na Floresta');
  for (const c of ['W', 'U', 'B', 'R', 'G']) { const m = monta(c); m.alvo.virada = false; atvMana(m.e, m.alvo, 'G'); segue(m.e); resolveTudo(m.e); const r = m.e.jogs[0].reserva; igual(c === 'G' ? r.G : [r.G, r[c]], c === 'G' ? 2 : [1, 1], 'cor ' + c + ': ' + reserva(m.e)); }
  const p = monta('R', [[0, GB]]); for (const t of noObjs(p.e)) if (t.id !== p.alvo.id && M.temTipo(p.e, t, 'Land')) t.virada = true; p.alvo.virada = false; ok(podeConj2(p.e, GB), 'o Urso ({1}{G}): a Floresta dá G + R, paga');
  const d = monta('B', [], 1); d.alvo.virada = false; M.ativarMana(d.e, 1, d.alvo.id, M.fontesDeMana(d.e, 1).find((x: any) => x.id === d.alvo.id).k, 0); segue(d.e); resolveTudo(d.e); igual([d.e.jogs[1].reserva.B, d.e.jogs[0].reserva.B || 0], [1, 0], 'quem controla a Floresta recebe');
  const s = monta('G'); M.mover(s.e, s.alvo.id, 'cemiterio'); segue(s.e); resolveTudo(s.e); ok(cemit(s.e).includes(X), 'a Floresta saiu: a Aura vai ao cemitério');
});
const noObjs = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0);
prova('Whispersilk Cloak', 'equipada não pode ser bloqueada e tem manto; equipar {2}', () => {
  const X = 'Whispersilk Cloak'; const eq = (e: any, n: string, l: string[] = []) => { ativa(e, X); resolveTudo(e, loga(listaAlvos(e, l, alvoN(e, n, 0)))); };
  const cen = (mais: any[] = []) => cena({ campo: [[0, X], [0, GB], [0, LE], [1, HG], ...terrenos(4, 0, FO)], mao: [...mais, A] });
  const e = cen([[0, GG]]); const l: string[] = []; eq(e, GB, l); ok(!l.includes(HG), 'só criatura minha: ' + l); ok(objN(e, 0, X).anexo?.id === objN(e, 0, GB).id); igual(noObjs(e).filter((o: any) => o.virada).length, 2, 'pagou {2}'); ok(kw(e, objN(e, 0, GB), 'manto'), 'tem manto');
  const gg: string[] = []; M.avancar(e); if (e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GG)) { conj(e, GG); resolveTudo(e, loga(listaAlvos(e, gg, alvoN(e, LE)))); } ok(gg.length && !gg.includes(GB), 'nem eu posso mirar a equipada: ' + gg);
  const b = cen(); eq(b, GB); let bloq = false; ate(b, 'atacar'); atacaCom(b, objN(b, 0, GB)); fecha(b, 'atacar'); andaAte(b, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; if (p.ops.some((o: any) => o.a === 'bloquear')) bloq = true; return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(!bloq, 'não dá para bloquear'); igual(vida(b, 1), 38);
  const t = cen(); eq(t, GB); const l2: string[] = []; eq(t, LE, l2); ok(!l2.includes(GB), 'a que já tem manto não é alvo do equipar'); ok(objN(t, 0, X).anexo?.id === objN(t, 0, LE).id); ok(!kw(t, objN(t, 0, GB), 'manto'), 'a primeira perde o manto');
  const o = cen(); eq(o, GB); o.por(1, SH, { zona: 'mao' }); o.por(1, MT); o.turno.ativo = 1; (o as any).perg = null; const al: string[] = []; M.avancar(o, (x: any) => !!x.perg); for (let g = 0; o.perg && o.perg.j !== 1 && g < 6; g++) respE(o, (q: any) => q.a === 'passar'); respE(o, (q: any) => q.a === 'conjurar' && o.objs[q.id].n === SH); resolveTudo(o, loga(listaAlvos(o, al, alvoN(o, LE)))); ok(al.length && !al.includes(GB), 'o oponente não mira: ' + al);
  const s = cen([[0, SH]]); s.por(0, MT); s.turno.ativo = 1; (s as any).perg = null; M.avancar(s, (x: any) => !!x.perg); for (let g = 0; s.perg && s.perg.j !== 0 && g < 12; g++) { M.responder(s, Math.max(0, s.perg.ops.findIndex((q: any) => q.a === 'passar' || q.a === 'pronto')), (x: any) => !!x.perg); if (!s.perg) M.avancar(s, (x: any) => !!x.perg); } ok(s.perg && s.perg.j === 0 && s.turno.ativo === 1, 'prioridade minha no turno dele: ' + s.perg?.j + ' ' + s.turno.ativo); ok(!s.perg.ops.some((q: any) => q.a === 'ativar' && s.objs[q.id].n === X), 'equipar só como feitiço');
});
prova('Spark Double', 'pode entrar como cópia de criatura ou planeswalker seu, com um marcador a mais, sem ser lendária', () => {
  const X = 'Spark Double'; const base = terrenos(4, 0, IS);
  const vai = (campo: any[], n: string, l: string[] = [], mais: any[] = []) => { const e = cena({ campo: [...base, ...campo], mao: [[0, X], ...mais, A] }); joga(e, X, loga(vistas(e, l, ou(sim, pega(e, n, 0))))); return e; };
  const copias = (e: any, n: string) => noObjs(e).filter((o: any) => M.dadoDe(e, o).n === n);
  const l: string[] = []; const e = vai([[0, HG], [1, VN]], HG, l); const c = copias(e, HG); igual(c.length, 2, 'cópia do Gigante: ' + noCampo(e, 0)); const nova = c.find((o: any) => marc(o, '+1/+1'))!; ok(nova, 'com marcador +1/+1'); igual(pt(e, nova), [4, 4]); ok(!l.includes(VN), 'do oponente não: ' + l);
  const g = vai([[0, K]], K); igual(copias(g, K).length, 2, 'não é lendária: as duas ficam');
  const j = cena({ campo: [...base, [0, JB]], mao: [[0, X], A] }); const lo = leal(objN(j, 0, JB)); joga(j, X, ou(sim, pega(j, JB, 0))); const js = copias(j, JB); igual(js.length, 2, 'cópia do Jace: ' + noCampo(j, 0)); igual(js.map(leal).sort(), [lo, 4].sort(), 'lealdade impressa 3 + 1');
  const m0 = 1; const v = vai([[0, 'Elvish Visionary']], 'Elvish Visionary'); igual(mao(v), m0 + 1, 'o "ao entrar" copiado dispara: comprei');
  const h = cena({ campo: [...base, [0, HG]], mao: [[0, X], A] }); objN(h, 0, HG).marc = { '+1/+1': 3 }; joga(h, X, ou(sim, pega(h, HG, 0))); const n2 = copias(h, HG).map((o: any) => marc(o, '+1/+1')).sort(); igual(n2, [1, 3], 'marcadores do original não são copiados');
  const r = cena({ campo: [...base, [0, HG]], mao: [[0, X], A] }); joga(r, X, (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); ok(!objN(r, 0, X) && cemit(r).includes(X), '"pode": sem copiar é 0/0 e morre'); igual(copias(r, HG).length, 1);
  const z = cena({ campo: base, mao: [[0, X], A] }); joga(z, X, sim); ok(cemit(z).includes(X), 'sem o que copiar morre');
});
const leal = (o: any) => marc(o, 'loyalty') || o.leal;

reprovada('Ragavan, Nimble Pilferer', 'dano de combate a jogador: Tesouro e exila o topo dele, pode conjurar até o fim do turno; investida {1}{R}', 'deixa conjurar o card exilado com mana de qualquer cor (Vampire Nighthawk {1}{B}{B} sai com 3 Wastes + 1 Tesouro); o texto não dá isso. Tesouro, exílio, prazo e investida saem certos', () => {
  {
  const X = 'Ragavan, Nimble Pilferer';
  const vai = (topoDele: string, campo: any[] = []) => { const e = cena({ campo: [[0, X], ...campo], mao: [A] }); noGrim(e, topoDele, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, X)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); e.turno.feito = false; return e; };
  const e = vai(GB, [[0, FO], [0, MT]]); igual(vida(e, 1), 38); igual(tesouros(e).length, 1, 'um Tesouro'); ok(exilado(e, GB), 'o topo dele foi exilado'); ok(podeConj2(e, GB), 'posso conjurar o Urso dele'); conj(e, GB); resolveTudo(e); const u = objN(e, 0, GB); ok(u && u.dono === 1, 'entrou sob o meu controle');
  const c = vai(VN, [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']]); ok(!podeConj2(c, VN), 'sem {B}{B} não (o Tesouro só dá um {B}): o texto não deixa pagar com qualquer cor');
  const l = vai(FO); ok(exilado(l, FO)); (l as any).perg = null; M.avancar(l); ok(!l.perg.ops.some((o: any) => ['terreno', 'conjurar'].includes(o.a) && l.objs[o.id].n === FO), 'terreno não se conjura');
  const t = vai(GB, [[0, FO], [0, MT]]); doOponente(t, 'principal1'); ok(!podeConj2(t, GB), 'no turno seguinte acabou'); andaAte(t, 'compra'); andaAte(t, 'principal1'); ok(!podeConj2(t, GB), 'nem no meu próximo turno');
  const b = cena({ campo: [[0, X], [1, HG]], mao: [A] }); const g0 = naZona(b, 1, 'grimorio').length; ate(b, 'atacar'); atacaCom(b, objN(b, 0, X)); fecha(b, 'atacar'); andaAte(b, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); igual(tesouros(b).length, 0, 'bloqueado: nada'); igual(naZona(b, 1, 'grimorio').length, g0);
  }
  {
  const X = 'Ragavan, Nimble Pilferer';
  const vai = (dash: boolean, n = 2) => { const e = cena({ campo: terrenos(n), mao: [[0, X], A] }); M.avancar(e); conj(e, X); resolveTudo(e, loga((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => /invest|dash/i.test(JSON.stringify(o)) === dash) : -1)); return e; };
  const d = vai(true); const o = objN(d, 0, X); ok(o, 'entrou'); igual(d.jogs[0].zonas.mao.length, 1); ok(kw(d, o, 'pressa'), 'tem ímpeto'); igual(noCampo(d, 0).filter((x: string) => x === MT).length, 2); ok(terrasViradas(d) === 2, 'pagou {1}{R}'); ateFinal(d); ok(naMaoTem(d, X) && !objN(d, 0, X), 'voltou à mão na etapa final');
  const c = vai(false, 1); ok(objN(c, 0, X), 'custo normal {R}'); ok(!kw(c, objN(c, 0, X), 'pressa'), 'sem ímpeto'); ateFinal(c); ok(objN(c, 0, X), 'fica no campo');
  const p = cena({ campo: terrenos(1), mao: [[0, X], A] }); M.avancar(p); conj(p, X); resolveTudo(p); ok(objN(p, 0, X) && !kw(p, objN(p, 0, X), 'pressa'), 'com uma Montanha só o custo normal');
  }
});
const terrasViradas = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length;
