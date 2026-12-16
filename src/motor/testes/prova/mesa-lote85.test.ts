// src/motor/testes/prova/mesa-lote85.test.ts — T69 lote 85: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Ulamog, the Ceaseless Hunger a Halimar Depths).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG85;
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

/** oferta do jogador 0 enquanto o turno é do OPONENTE (se o motor pula direto ao meu turno, a lista vem vazia) */
const ofertaNoTurnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 && e.turno.ativo === 1 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const MV = 'Mountain', SOL = 'Sol Ring', RRi = 'Revel in Riches', LV = 'Liliana of the Veil', SP = 'Serra Angel';

const WG = 'Wrath of God', RS = 'Restoration Angel';
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, loga(f)); };
const temConjDe = (e: any, n: string, zona: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };
const ira = (e: any) => { for (let i = 0; i < 4; i++) e.por(0, PL); e.por(0, WG, { zona: 'mao' }); e.perg = null!; joga(e, WG); };
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); ok(e.perg, 'sem pergunta'); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const naoAtaca = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// ---------- Ulamog, the Ceaseless Hunger ----------
const UL = 'Ulamog, the Ceaseless Hunger';
prova('Ulamog, the Ceaseless Hunger', 'lendária 10/10 Eldrazi indestrutível, custo {10}: 9 Wastes não pagam, 10 pagam', () => {
  ok(!podeConjurar(cena({ campo: terr(9, W), mao: [[0, UL], A] }), UL), '9 não pagam');
  const e = cena({ campo: terr(10, W), mao: [[0, UL], A] }); ok(podeConjurar(e, UL), '10 pagam'); joga(e, UL, umDeDois(e));
  const u = objN(e, 0, UL); ok(u, 'no campo'); igual(pt(e, u), [10, 10]); ok(kw(e, u, 'indestrutivel')); ok(M.dadoDe(e, u).super.includes('Legendary')); ok(subs(e, u).includes('Eldrazi'));
});
function umDeDois(e: any, a = SOL, b = HG) { return (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && !e.objs[o.o].alvoUsado && [a, b].includes(e.objs[o.o].n) && ((e.objs[o.o].alvoUsado = 1), true)) : -1; }
prova('Ulamog, the Ceaseless Hunger', 'ao CONJURAR: exila duas permanentes alvo (Sol Ring e Gigante do oponente) — de qualquer tipo, terreno também', () => {
  const e = cena({ campo: [...terr(10, W), [1, SOL], [1, HG], [1, MV]], mao: [[0, UL], A] }); const l: string[] = [];
  M.avancar(e); conj(e, UL);
  // o gatilho de conjurar vai à pilha por cima do Ulamog: exila antes de ele resolver
  resolveTudo(e, loga(ou(noAlvo(e, l), umDeDois(e))));
  ok(exil(e, 1).includes(SOL) && exil(e, 1).includes(HG), 'exilou os dois: ' + exil(e, 1)); ok(noCampo(e, 1).includes(MV), 'a Montanha ficou');
  ok(l.includes(MV), 'terreno também é alvo: ' + l); ok(noCampo(e, 0).includes(UL));
});
prova('Ulamog, the Ceaseless Hunger', 'o gatilho é de conjurar: se o Ulamog for anulado (Counterspell do oponente), as duas permanentes já foram exiladas', () => {
  const e = cena({ campo: [...terr(10, W), [1, SOL], [1, HG], [1, IS], [1, IS]], mao: [[0, UL], A] }); e.por(1, 'Counterspell', { zona: 'mao' });
  M.avancar(e); conj(e, UL); const mira = umDeDois(e); let anulou = false;
  for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 60; g++) {
    const p = e.perg; let k = -1;
    if (p.tipo === 'alvo' && p.j === 0) k = mira(p);
    else if (p.tipo === 'alvo' && p.j === 1) k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === UL);
    else if (p.tipo === 'acao' && p.j === 1 && !anulou) { k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); if (k >= 0) anulou = true; }
    if (k < 0) k = p.tipo === 'acao' ? passa(e) : M.agenteBasico()(e, p);
    M.responder(e, k, (x: any) => x.turno.passo !== 'principal1');
  }
  ok(anulou, 'o oponente conjurou o Counterspell'); ok(cemit(e).includes(UL) && !noCampo(e, 0).includes(UL), 'Ulamog anulado foi ao cemitério');
  ok(exil(e, 1).includes(SOL) && exil(e, 1).includes(HG), 'exilou mesmo assim: ' + exil(e, 1));
});
prova('Ulamog, the Ceaseless Hunger', 'posto no campo sem ser conjurado (e.por) não exila nada', () => {
  const e = cena({ campo: [[1, SOL], [1, HG]], mao: [A] }); entra(e, UL); igual(exil(e, 1), []); ok(noCampo(e, 1).includes(SOL) && noCampo(e, 1).includes(HG));
});
prova('Ulamog, the Ceaseless Hunger', 'indestrutível: sobrevive à Wrath of God (o Urso morre)', () => {
  const e = cena({ campo: [[0, UL], [0, GB]], mao: [A] }); ira(e); ok(noCampo(e, 0).includes(UL), 'Ulamog ficou'); ok(cemit(e).includes(GB), 'Urso morreu');
});
prova('Ulamog, the Ceaseless Hunger', 'quando ataca: o jogador defensor exila as 20 cartas do topo do grimório', () => {
  const e = cena({ campo: [[0, UL]], mao: [A] }); const g0 = grim(e, 1), m0 = grim(e, 0); const v0 = vida(e, 1);
  ataca(e, UL, semBloqueio()); igual(grim(e, 1), g0 - 20, 'oponente perdeu 20 do grimório'); igual(exil(e, 1).length, 20, 'no exílio dele'); igual(grim(e, 0), m0, 'o meu grimório não muda');
  igual(vida(e, 1), v0 - 10, 'e leva 10');
});
prova('Ulamog, the Ceaseless Hunger', 'ataque com 3 jogadores: só o defensor atacado exila', () => {
  const e = cena({ jogs: 3, campo: [[0, UL]], mao: [A] }); const g1 = grim(e, 1), g2 = grim(e, 2);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, UL), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(grim(e, 2), g2 - 20, 'jogador 2 exila 20'); igual(grim(e, 1), g1, 'jogador 1 não');
});

// ---------- Sword of Fire and Ice ----------
const SF = 'Sword of Fire and Ice';
prova('Sword of Fire and Ice', 'artefato {3}; equipar {2}: equipada +2/+2 e proteção contra vermelho e contra azul (não contra preto)', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, SF], A] }), SF), '{3} paga'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SF], A] }), SF), '{2} não');
  const e = cena({ campo: [[0, SF], ...terr(2, W), [0, GB]] }); equipa(e, SF, GB); const b = objN(e, 0, GB);
  igual(pt(e, b), [4, 4]); ok(M.protegeDe(e, b, { cores: 'R' }) && M.protegeDe(e, b, { cores: 'U' }), 'R e U'); ok(!M.protegeDe(e, b, { cores: 'B' }) && !M.protegeDe(e, b, { cores: 'G' }), 'não B/G');
  ok(virados(e, W) === 2, 'pagou {2} do equipar');
});
prova('Sword of Fire and Ice', 'equipar {2}: com 1 terreno não dá para equipar', () => {
  const e = cena({ campo: [[0, SF], [0, W], [0, GB]], mao: [A] }); ok(!podeAtivar(e, SF), 'sem {2} não ativa');
});
prova('Sword of Fire and Ice', 'dano de combate a jogador: 2 de dano em qualquer alvo (Urso do oponente) e eu compro uma', () => {
  const e = cena({ campo: [[0, SF], ...terr(2, W), [0, GB], [1, GB, { virada: true }]], mao: [A] }); equipa(e, SF, GB); const m0 = mao(e), v0 = vida(e, 1);
  ataca(e, GB, semBloqueio(alvoN(e, GB, 1))); igual(vida(e, 1), v0 - 4, '4 de combate'); ok(cemit(e, 1).includes(GB), 'Urso do oponente levou 2'); igual(mao(e), m0 + 1, 'comprei 1');
});
prova('Sword of Fire and Ice', 'os 2 de dano podem ir no jogador: 4 + 2 = 6', () => {
  const e = cena({ campo: [[0, SF], ...terr(2, W), [0, GB]], mao: [A] }); equipa(e, SF, GB); const v0 = vida(e, 1);
  ataca(e, GB, semBloqueio(alvoJ(1))); igual(vida(e, 1), v0 - 6);
});
prova('Sword of Fire and Ice', 'bloqueada (dano só na criatura verde que bloqueia) não dispara: não compro, ninguém leva os 2', () => {
  const e = cena({ campo: [[0, SF], ...terr(2, W), [0, GB], [0, OT], [1, DM]], mao: [A] }); equipa(e, SF, GB); const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', loga((p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1));
  igual(mao(e), m0, 'não comprou'); igual(vida(e, 1), 40); ok(cemit(e).includes(GB), 'o Urso 4/4 morreu para o Dreadmaw');
});
prova('Sword of Fire and Ice', 'proteção contra vermelho: criatura vermelha (Hill Giant) não pode bloquear a equipada', () => {
  const e = cena({ campo: [[0, SF], ...terr(2, W), [0, GB], [0, OT], [1, HG]], mao: [A] }); equipa(e, SF, GB); const l: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', loga((p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return alvoJ(1)(p); }));
  ok(!l.includes(HG), 'Gigante não bloqueia: ' + l); igual(vida(e, 1), 34, '4 + 2');
});
prova('Sword of Fire and Ice', 'proteção contra vermelho: Lightning Bolt do oponente não pode mirar a equipada', () => {
  const e = cena({ campo: [[0, SF], ...terr(2, W), [0, GB], [0, OT]], mao: [A] }); equipa(e, SF, GB); const b = objN(e, 0, GB);
  ok(M.protegeDe(e, b, { cores: 'R' })); const l: string[] = [];
  // o Bolt do oponente lista os alvos: a equipada não aparece, o Ornithopter aparece
  oponenteConjura(e, LB, 1, MV, ou(noAlvo(e, l), alvoN(e, OT))); ok(!l.includes(GB), 'equipada não é alvo: ' + l); ok(l.includes(OT), 'Ornithopter é: ' + l);
});

// ---------- Awaken the Woods ----------
const AW = 'Awaken the Woods';
const dryads = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Dryad'));
prova('Awaken the Woods', 'feitiço {X}{G}{G}: X=3 cria três fichas 1/1 verdes Forest Dryad, terreno e criatura', () => {
  const e = cena({ campo: terr(5, FO), mao: [[0, AW], A] }); joga(e, AW, xis(3)); const d = dryads(e); igual(d.length, 3);
  for (const o of d) { igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Land') && M.temTipo(e, o, 'Creature'), 'terreno criatura'); ok(subs(e, o).includes('Forest'), 'é Floresta'); igual(M.dadoDe(e, o).cores, 'G'); }
  ok(cemit(e).includes(AW));
});
prova('Awaken the Woods', 'X=0 não cria nada; {G}{G} é obrigatório (duas Wastes não pagam)', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, AW], A] }); joga(e, AW, xis(0)); igual(dryads(e).length, 0);
  ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, AW], A] }), AW), 'só um {G}');
});
prova('Awaken the Woods', 'as fichas têm enjoo (não viram para mana no turno); no turno seguinte dão {G}', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, AW], A] }); joga(e, AW, xis(1)); const d = dryads(e)[0];
  ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === d.id), 'enjoada: sem mana');
  proximoMeu(e, naoAtaca); const f = M.fontesDeMana(e, 0).find((x: any) => x.id === d.id); ok(f, 'no meu turno seguinte dá mana'); ok(f.pacotes.some((p: any) => p.G >= 1), 'verde');
});
prova('Awaken the Woods', 'não é jogar terreno: depois dela ainda jogo meu terreno do turno', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, AW], [0, FO], A] }); e.turno.feito = false; joga(e, AW, xis(1));
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno'), 'terreno ainda oferecido');
});

// ---------- Pristine Talisman ----------
const PT = 'Pristine Talisman';
prova('Pristine Talisman', '{T}: {C} e eu ganho 1 de vida (paga o Sol Ring)', () => {
  const e = cena({ campo: [[0, PT]], mao: [[0, SOL], A] }); const v0 = vida(e, 0);
  ok(podeConjurar(e, SOL), 'o Talismã paga {1}'); joga(e, SOL); ok(noCampo(e, 0).includes(SOL)); igual(vida(e, 0), v0 + 1, '+1 de vida'); ok(objN(e, 0, PT).virada, 'virou');
});
prova('Pristine Talisman', 'mana incolor só: não paga {G}', () => {
  const e = cena({ campo: [[0, PT]], mao: [[0, LE], A] }); ok(!podeConjurar(e, LE), 'Llanowar Elves {G} não');
});
prova('Pristine Talisman', 'artefato {3}; uma vez por virada (virado não dá mais)', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, PT], A] }), PT)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, PT], A] }), PT));
  const e = cena({ campo: [[0, PT, { virada: true }]], mao: [[0, SOL], A] }); ok(!podeConjurar(e, SOL), 'virado não paga');
});

// ---------- Finale of Revelation ----------
const FV = 'Finale of Revelation';
prova('Finale of Revelation', 'feitiço {X}{U}{U}: X=2 compra 2 e a Finale vai ao EXÍLIO (não ao cemitério)', () => {
  const e = cena({ campo: terr(4, IS), mao: [[0, FV], A] }); const m0 = mao(e); joga(e, FV, xis(2));
  igual(mao(e), m0 - 1 + 2, 'comprou 2'); ok(exil(e).includes(FV), 'exilada'); ok(!cemit(e).includes(FV));
});
prova('Finale of Revelation', 'X=9 só compra 9 (não embaralha o cemitério, não desvira terrenos)', () => {
  const e = cena({ campo: terr(11, IS), mao: [[0, FV], A] }); noCemit(e, HG); const m0 = mao(e); joga(e, FV, xis(9));
  igual(mao(e), m0 - 1 + 9); ok(cemit(e).includes(HG), 'cemitério fica'); igual(virados(e, IS), 11, 'nada desvirou');
});
prova('Finale of Revelation', 'X=10: EM VEZ disso embaralha o cemitério no grimório, compra 10 (não 20) e desvira até cinco terrenos', () => {
  const e = cena({ campo: terr(12, IS), mao: [[0, FV], A] }); noCemit(e, HG); noCemit(e, GB); const m0 = mao(e), g0 = grim(e);
  joga(e, FV, xis(10)); igual(mao(e), m0 - 1 + 10, 'comprou 10');
  ok(!cemit(e).includes(HG) && !cemit(e).includes(GB), 'cemitério voltou ao grimório: ' + cemit(e)); igual(grim(e), g0 + 2 - 10, 'grimório: +2 do cemitério, -10');
  igual(virados(e, IS), 12 - 5, 'desvirou cinco'); ok(exil(e).includes(FV), 'exilada (não volta com o cemitério)');
});
prova('Finale of Revelation', 'X=10: sem tamanho máximo de mão pelo resto do jogo (fim do turno com 11+ cartas não descarta)', () => {
  const e = cena({ campo: terr(12, IS), mao: [[0, FV], A] }); joga(e, FV, xis(10)); const m = mao(e); ok(m >= 11, 'mão ' + m);
  andaAte(e, 'manutencao', naoAtaca); igual(e.turno.ativo, 1, 'já no turno do oponente'); igual(mao(e), m, 'não descartou'); igual(cemit(e).length, 0);
});
prova('Finale of Revelation', 'controle: sem a Finale, 11 cartas na mão no fim do turno descartam até 7', () => {
  const e = cena({ campo: [], mao: [A] }); M.comprar(e, 0, 10); ok(mao(e) >= 11); andaAte(e, 'manutencao', naoAtaca); igual(mao(e), 7);
});

// ---------- Shimmer Myr ----------
const SM = 'Shimmer Myr';
prova('Shimmer Myr', 'artefato criatura Myr 2/2 {3} com lampejo (posso conjurar no turno do oponente)', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, SM], A] }); ok(ofertaNoTurnoDele(e).includes(SM), 'lampejo');
  const f = cena({ campo: terr(3, W), mao: [[0, SM], A] }); joga(f, SM); const o = objN(f, 0, SM); igual(pt(f, o), [2, 2]); ok(M.temTipo(f, o, 'Artifact') && M.temTipo(f, o, 'Creature')); ok(subs(f, o).includes('Myr'));
});
prova('Shimmer Myr', 'com ele em campo, mágica de artefato como se tivesse lampejo (Sol Ring e Mind Stone no turno do oponente)', () => {
  const e = cena({ campo: [[0, SM], ...terr(2, W)], mao: [[0, SOL], [0, 'Mind Stone'], A] }); const l = ofertaNoTurnoDele(e);
  ok(l.includes(SOL) && l.includes('Mind Stone'), 'artefatos oferecidos: ' + l);
});
prova('Shimmer Myr', 'só artefato: Grizzly Bears (criatura não artefato) continua só no meu turno; sem o Myr o Sol Ring também', () => {
  const e = cena({ campo: [[0, SM], ...terr(2, FO)], mao: [[0, GB], A] }); ok(!ofertaNoTurnoDele(e).includes(GB), 'Urso não');
  const f = cena({ campo: terr(2, W), mao: [[0, SOL], A] }); ok(!ofertaNoTurnoDele(f).includes(SOL), 'sem o Myr, Sol Ring não');
});
prova('Shimmer Myr', 'só as MINHAS mágicas: o oponente não ganha lampejo para artefato (no meu turno ele pode o Bolt, não o Sol Ring)', () => {
  const e = cena({ campo: [[0, SM]], mao: [A] }); e.por(1, SOL, { zona: 'mao' }); e.por(1, LB, { zona: 'mao' }); e.por(1, MV);
  const l = minhaVezDe(e, 1); ok(e.turno.ativo === 0, 'ainda no meu turno'); ok(l.includes(LB), 'ele tem prioridade (Bolt oferecido): ' + l); ok(!l.includes(SOL), 'Sol Ring não: ' + l);
});

// ---------- Brokers Hideout ----------
const BH = 'Brokers Hideout';
prova('Brokers Hideout', 'ao entrar: sacrifica, busca Floresta/Planície/Ilha básica e põe VIRADA, ganho 1 de vida', () => {
  const e = cena({ campo: [], mao: [[0, BH], A] }); noGrim(e, IS); noGrim(e, W); const v0 = vida(e, 0);
  terreno(e, BH, escolhe(e, IS)); ok(cemit(e).includes(BH), 'sacrificada'); ok(noCampo(e, 0).includes(IS), 'Ilha no campo'); ok(objN(e, 0, IS).virada, 'virada'); igual(vida(e, 0), v0 + 1);
});
prova('Brokers Hideout', 'Floresta e Planície também valem; Montanha, Pântano e Wastes (básicos) não', () => {
  for (const t of [FO, PL]) { const e = cena({ campo: [], mao: [[0, BH], A] }); noGrim(e, t); terreno(e, BH, escolhe(e, t)); ok(noCampo(e, 0).includes(t), t); }
  const e = cena({ campo: [], mao: [[0, BH], A] }); noGrim(e, MV); noGrim(e, SW); const l: string[] = []; terreno(e, BH, vis(e, l));
  ok(!noCampo(e, 0).includes(MV) && !noCampo(e, 0).includes(SW) && !noCampo(e, 0).includes(W), 'nada achado: ' + noCampo(e, 0)); ok(!l.includes(MV) && !l.includes(SW) && !l.includes(W), 'não oferecidos: ' + l);
  ok(cemit(e).includes(BH), 'sacrificou mesmo assim');
});
prova('Brokers Hideout', 'é o terreno do turno (não dá para jogar outro depois)', () => {
  const e = cena({ campo: [], mao: [[0, BH], [0, FO], A] }); noGrim(e, IS); terreno(e, BH, escolhe(e, IS));
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'sem segundo terreno');
});

// ---------- Persist ----------
const PE = 'Persist';
prova('Persist', 'feitiço {1}{B}: devolve criatura não lendária do MEU cemitério ao campo com um marcador -1/-1 (Gigante 3/3 vira 2/2)', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, PE], A] }); noCemit(e, HG); joga(e, PE, alvoN(e, HG));
  const h = objN(e, 0, HG); ok(h, 'voltou'); igual(marc(h, '-1/-1'), 1); igual(pt(e, h), [2, 2]); ok(cemit(e).includes(PE));
});
prova('Persist', 'não mira lendária nem a criatura do cemitério do oponente nem não-criatura', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, PE], A] }); noCemit(e, HG); noCemit(e, 'Sram, Senior Edificer'); noCemit(e, GB, 1); noCemit(e, SOL); noCemit(e, LE); const l: string[] = [];
  joga(e, PE, ou(noAlvo(e, l), alvoN(e, HG))); ok(l.includes(HG) && l.includes(LE), 'Gigante e Elfo sim: ' + l); ok(!l.includes('Sram, Senior Edificer'), 'lendária não'); ok(!l.includes(GB), 'do oponente não'); ok(!l.includes(SOL), 'artefato não');
});
prova('Persist', 'Urso 2/2 volta 1/1; Llanowar Elves 1/1 volta e morre (0/0)', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, PE], A] }); noCemit(e, GB); joga(e, PE, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [1, 1]);
  const f = cena({ campo: [[0, SW], [0, W]], mao: [[0, PE], A] }); noCemit(f, LE); joga(f, PE, alvoN(f, LE)); ok(!noCampo(f, 0).includes(LE)); ok(cemit(f).includes(LE));
});
prova('Persist', 'precisa de {B}: duas Wastes não pagam', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, PE], A] }); noCemit(e, HG); ok(!podeConjurar(e, PE));
});

// ---------- Lindblum, Industrial Regency ----------
const LI = 'Lindblum, Industrial Regency';
prova('Lindblum, Industrial Regency', 'terreno Town: entra virado; {T}: {R}', () => {
  const e = cena({ campo: [], mao: [[0, LI], A] }); terreno(e, LI); const o = objN(e, 0, LI); ok(o.virada, 'entra virado'); ok(subs(e, o).includes('Town'));
  o.virada = false; ok(cores(pacotes(e, o)) === 'R', 'dá R: ' + JSON.stringify(pacotes(e, o)));
});
const siege = (e: any) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LI); resolveTudo(e, loga(() => -1)); };
const magos = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Wizard'));
prova('Lindblum, Industrial Regency', 'aventura Mage Siege {2}{R}: ficha 0/1 preta Wizard; a carta vai ao exílio (não ao cemitério)', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, W]], mao: [[0, LI], A] }); siege(e);
  const m = magos(e); igual(m.length, 1); igual(pt(e, m[0]), [0, 1]); igual(M.dadoDe(e, m[0]).cores, 'B'); ok(M.temTipo(e, m[0], 'Creature'));
  ok(exil(e).includes(LI), 'no exílio (aventura)'); ok(!cemit(e).includes(LI));
});
reprovada('Lindblum, Industrial Regency', 'depois da aventura, posso JOGAR o terreno do exílio (715.4: "You may play the land later from exile")',
  'depois da Mage Siege o Lindblum fica no exílio e a opção terreno não aparece (0 de 1 terreno jogado no turno; só passar e conjurar Ornithopter)', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, W]], mao: [[0, LI], A] }); siege(e); e.perg = null!; M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === LI && e.objs[o.id].zona === 'exilio'), 'jogar o terreno do exílio');
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === LI); resolveTudo(e); ok(noCampo(e, 0).includes(LI), 'terreno jogado'); ok(objN(e, 0, LI).virada, 'entra virado');
});
prova('Lindblum, Industrial Regency', 'Mage Siege é instantânea: no turno do oponente', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, W]], mao: [[0, LI], A] }); ok(ofertaNoTurnoDele(e).includes(LI), 'oferecida no turno dele');
});
prova('Lindblum, Industrial Regency', 'a ficha: quando conjuro mágica NÃO criatura, 1 de dano em cada oponente (3 jogadores); criatura não', () => {
  const e = cena({ jogs: 3, campo: [[0, MV], [0, W], [0, W], [0, W], [0, W]], mao: [[0, LI], [0, SOL], [0, OT], A] }); siege(e);
  joga(e, SOL); igual([vida(e, 1), vida(e, 2), vida(e, 0)], [39, 39, 40], 'Sol Ring: 1 em cada oponente');
  joga(e, OT); igual([vida(e, 1), vida(e, 2)], [39, 39], 'Ornithopter (criatura) não');
});
prova('Lindblum, Industrial Regency', 'a mágica do oponente não dispara a ficha', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, W]], mao: [[0, LI], A] }); siege(e); oponenteConjura(e, DV, 3); resolveTudo(e); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
});

// ---------- Grave Titan ----------
const GT = 'Grave Titan';
const zumbis = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Zombie'));
prova('Grave Titan', 'Gigante 6/6 toque mortífero {4}{B}{B}; ao entrar: duas fichas 2/2 pretas Zombie', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(5, W)], mao: [[0, GT], A] }), GT), 'um {B} só não paga');
  const e = cena({ campo: [...terr(2, SW), ...terr(4, W)], mao: [[0, GT], A] }); joga(e, GT); const t = objN(e, 0, GT);
  igual(pt(e, t), [6, 6]); ok(kw(e, t, 'toqueMortifero')); ok(subs(e, t).includes('Giant'));
  const z = zumbis(e); igual(z.length, 2); for (const o of z) { igual(pt(e, o), [2, 2]); igual(M.dadoDe(e, o).cores, 'B'); }
});
prova('Grave Titan', 'quando ataca: mais duas fichas Zombie (4 no total); o ataque leva 6', () => {
  const e = cena({ campo: [[0, GT]], mao: [A] }); ataca(e, GT, semBloqueio()); igual(zumbis(e).length, 2, 'duas do ataque (o e.por não dispara o entrar)'); igual(vida(e, 1), 34);
});
prova('Grave Titan', 'toque mortífero: bloqueado pelo Dreadmaw 6/6, mata', () => {
  const e = cena({ campo: [[0, GT], [0, OT], [1, DM]], mao: [A] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GT)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(cemit(e, 1).includes(DM), 'Dreadmaw morreu');
});

// ---------- Ad Nauseam ----------
const AN = 'Ad Nauseam';
/** responde 'repetir?' sim n vezes e depois não */
const repete = (n: number) => { let k = 0; return (p: any) => { if (p.tipo !== 'talvez') return -1; const s = k++ < n; return p.ops.findIndex((o: any) => (o.a === 'sim') === s); }; };
prova('Ad Nauseam', 'instantânea {3}{B}{B}: revela o topo, põe na mão e perco vida = valor de mana; repito quantas quiser (Gigante 4 + Urso 2 = 6)', () => {
  const e = cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, AN], A] }); noGrim(e, W); noGrim(e, GB); noGrim(e, HG); const m0 = mao(e), v0 = vida(e, 0);
  joga(e, AN, repete(1)); ok(naMaoTem(e, HG) && naMaoTem(e, GB), 'os dois na mão'); ok(!naMaoTem(e, W), 'parei antes da Wastes'); igual(vida(e, 0), v0 - 6); igual(mao(e), m0 - 1 + 2);
});
prova('Ad Nauseam', 'parar logo: só a primeira carta (a primeira é obrigatória)', () => {
  const e = cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, AN], A] }); noGrim(e, GB); noGrim(e, HG); const v0 = vida(e, 0);
  joga(e, AN, repete(0)); ok(naMaoTem(e, HG) && !naMaoTem(e, GB)); igual(vida(e, 0), v0 - 4);
});
prova('Ad Nauseam', 'terreno (valor 0) não custa vida; Sol Ring custa 1', () => {
  const e = cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, AN], A] }); noGrim(e, SOL); noGrim(e, MV); const v0 = vida(e, 0);
  joga(e, AN, repete(1)); ok(naMaoTem(e, MV) && naMaoTem(e, SOL)); igual(vida(e, 0), v0 - 1);
});
prova('Ad Nauseam', 'é instantânea: no turno do oponente', () => {
  const e = cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, AN], A] }); ok(ofertaNoTurnoDele(e).includes(AN));
});

// ---------- Genesis Wave ----------
const GW = 'Genesis Wave';
prova('Genesis Wave', 'feitiço {X}{G}{G}{G}, X=3: revela 3; permanentes de valor ≤3 vão ao campo; o resto (Gigante 4, Divination) ao cemitério', () => {
  const e = cena({ campo: terr(6, FO), mao: [[0, GW], A] }); noGrim(e, DV); noGrim(e, HG); noGrim(e, GB); const g0 = grim(e);
  joga(e, GW, xis(3)); ok(noCampo(e, 0).includes(GB), 'Urso no campo'); ok(cemit(e).includes(HG) && cemit(e).includes(DV), 'Gigante e Divination no cemitério: ' + cemit(e));
  igual(grim(e), g0 - 3); ok(cemit(e).includes(GW));
});
prova('Genesis Wave', 'terreno (valor 0) e artefato também são permanentes; X=4 já põe o Gigante', () => {
  const e = cena({ campo: terr(7, FO), mao: [[0, GW], A] }); noGrim(e, HG); noGrim(e, MV); noGrim(e, SOL); noGrim(e, LB);
  joga(e, GW, xis(4)); ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(MV) && noCampo(e, 0).includes(SOL), 'os três: ' + noCampo(e, 0)); ok(cemit(e).includes(LB), 'Bolt (instantânea) ao cemitério');
});
reprovada('Genesis Wave', '"you may put any number": posso deixar uma permanente elegível (Sol Ring) ir ao cemitério',
  'nenhuma pergunta de escolha: com X=3 e Sol Ring, Urso e Gigante no topo, o Sol Ring e o Urso vão ao campo sem eu poder recusar (só a pergunta do X aparece)', () => {
  const e = cena({ campo: terr(6, FO), mao: [[0, GW], A] }); noGrim(e, HG); noGrim(e, GB); noGrim(e, SOL); let perguntou = false;
  joga(e, GW, ou(xis(3), (p: any) => { if (p.tipo === 'x') return -1; perguntou = true; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === GB)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }));
  ok(perguntou, 'perguntou quais pôr'); ok(noCampo(e, 0).includes(GB), 'Urso escolhido'); ok(cemit(e).includes(SOL) && !noCampo(e, 0).includes(SOL), 'Sol Ring recusado foi ao cemitério');
});

// ---------- Third Path Iconoclast ----------
const TP = 'Third Path Iconoclast';
const soldados = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Soldier'));
prova('Third Path Iconoclast', 'Human Monk 2/1 {U}{R}; ao conjurar mágica não criatura: ficha 1/1 incolor Soldier artefato criatura', () => {
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS]], mao: [[0, TP], A] }), TP), 'precisa de {R}');
  const e = cena({ campo: [[0, IS], [0, MV], [0, W]], mao: [[0, TP], [0, SOL], A] }); joga(e, TP); const c = objN(e, 0, TP); igual(pt(e, c), [2, 1]); ok(subs(e, c).includes('Human') && subs(e, c).includes('Monk'));
  joga(e, SOL); const s = soldados(e); igual(s.length, 1); igual(pt(e, s[0]), [1, 1]); igual(M.dadoDe(e, s[0]).cores, ''); ok(M.temTipo(e, s[0], 'Artifact') && M.temTipo(e, s[0], 'Creature'));
});
prova('Third Path Iconoclast', 'criatura (Ornithopter) não dispara; instantânea (Divination é feitiço) dispara', () => {
  const e = cena({ campo: [[0, TP], ...terr(3, IS)], mao: [[0, OT], [0, DV], A] }); joga(e, OT); igual(soldados(e).length, 0, 'criatura não');
  joga(e, DV); igual(soldados(e).length, 1, 'feitiço sim');
});
prova('Third Path Iconoclast', 'artefato conjurado dá a ficha; mágica do OPONENTE não dispara', () => {
  const e = cena({ campo: [[0, TP], [0, W]], mao: [[0, SOL], A] }); M.avancar(e); conj(e, SOL); resolveTudo(e); igual(soldados(e).length, 1);
  const f = cena({ campo: [[0, TP]], mao: [A] }); oponenteConjura(f, DV, 3); resolveTudo(f); igual(soldados(f).length, 0, 'mágica do oponente');
});

// ---------- Brass's Bounty ----------
const BB = "Brass's Bounty";
prova("Brass's Bounty", 'feitiço {6}{R}: um Tesouro por terreno que eu controlo (7 terrenos → 7); os do oponente não contam', () => {
  const e = cena({ campo: [...terr(6, W), [0, MV], [1, IS], [1, IS]], mao: [[0, BB], A] }); joga(e, BB);
  igual(tesouros(e).length, 7); igual(tesouros(e, 1).length, 0); ok(cemit(e).includes(BB));
});
prova("Brass's Bounty", 'conta os terrenos na resolução (virados também); Tesouro: {T}, sacrifica: mana de qualquer cor', () => {
  const e = cena({ campo: [...terr(8, W), [0, MV]], mao: [[0, BB], A] }); joga(e, BB); igual(tesouros(e).length, 9, '9 terrenos, 7 virados para pagar');
  const t = tesouros(e)[0]; ok(total(pacotes(e, t), 'G') >= 1 && total(pacotes(e, t), 'B') >= 1, 'qualquer cor');
});
prova("Brass's Bounty", 'precisa de {R}: sete Wastes não pagam', () => { ok(!podeConjurar(cena({ campo: terr(7, W), mao: [[0, BB], A] }), BB)); });

// ---------- Colossal Majesty ----------
const CM = 'Colossal Majesty';
prova('Colossal Majesty', 'na minha manutenção, com criatura de poder 4+ (Dreadmaw 6), compro uma', () => {
  const e = cena({ campo: [[0, CM], [0, DM, { virada: true }]], mao: [A] }); proximoMeu(e, naoAtaca);
  // andou até a minha principal1: a compra normal + a da Majesty
  const l = (e.log || []).length; ok(l >= 0); igual(mao(e), 1 + 1 + 1, 'âncora + compra do turno + Majesty');
});
prova('Colossal Majesty', 'sem criatura de poder 4+ (Gigante 3/3) não compro; poder exatamente 4 (Serra Angel 4/4) compro', () => {
  const e = cena({ campo: [[0, CM], [0, HG, { virada: true }]], mao: [A] }); proximoMeu(e, naoAtaca); igual(mao(e), 2, 'só a compra do turno');
  const f = cena({ campo: [[0, CM], [0, SP, { virada: true }]], mao: [A] }); proximoMeu(f, naoAtaca); igual(mao(f), 3, 'Serra Angel 4/4 conta');
});
prova('Colossal Majesty', 'criatura grande do OPONENTE não conta; na manutenção dele não compro', () => {
  const e = cena({ campo: [[0, CM], [1, DM, { virada: true }]], mao: [A] }); andaAte(e, 'principal1', naoAtaca); andaAte(e, 'compra', naoAtaca); igual(e.turno.ativo, 1); igual(mao(e), 1, 'manutenção dele: nada');
  proximoMeu(e, naoAtaca); igual(mao(e), 2, 'na minha só a compra do turno');
});

// ---------- Restoration Angel ----------
prova('Restoration Angel', 'Angel 3/4 voar e lampejo {3}{W} (no turno do oponente)', () => {
  const e = cena({ campo: [[0, PL], ...terr(3, W)], mao: [[0, RS], A] }); ok(ofertaNoTurnoDele(e).includes(RS), 'lampejo');
  const f = cena({ campo: [[0, PL], ...terr(3, W)], mao: [[0, RS], A] }); joga(f, RS, talvez(false)); const a = objN(f, 0, RS); igual(pt(f, a), [3, 4]); ok(kw(f, a, 'voar')); ok(subs(f, a).includes('Angel'));
});
prova('Restoration Angel', 'ao entrar: pode exilar criatura NÃO Anjo minha e devolver (Grave Titan pisca: mais dois Zumbis; marcador some)', () => {
  const e = cena({ campo: [[0, PL], ...terr(3, W), [0, GT]], mao: [[0, RS], A] }); const t0 = objN(e, 0, GT); t0.marc['+1/+1'] = 1; t0.virada = true;
  joga(e, RS, ou(talvez(true), alvoN(e, GT))); const t = objN(e, 0, GT); ok(t, 'Titã voltou'); igual(zumbis(e).length, 2, 'entrou de novo: dois Zumbis'); igual(marc(t), 0, 'objeto novo, sem marcador'); ok(!t.virada, 'volta desvirado');
});
prova('Restoration Angel', 'não mira Anjo (Serra Angel) nem criatura do oponente', () => {
  const e = cena({ campo: [[0, PL], ...terr(3, W), [0, SP], [0, GB], [0, HG], [1, GB], [1, HG]], mao: [[0, RS], A] }); const l: string[] = [];
  joga(e, RS, ou(talvez(true), noAlvo(e, l), alvoN(e, GB, 0))); ok(!l.includes(SP), 'Anjo não: ' + l); ok(l.includes(GB) && l.includes(HG), 'os meus sim: ' + l);
  igual(l.filter(x => x === GB).length, 1, 'só o meu Urso (o do oponente não)');
});
prova('Restoration Angel', '"pode": recusar deixa a criatura onde está (o Titã não pisca)', () => {
  const e = cena({ campo: [[0, PL], ...terr(3, W), [0, GT]], mao: [[0, RS], A] }); joga(e, RS, talvez(false)); igual(zumbis(e).length, 0);
});
prova('Restoration Angel', 'pisca em resposta à remoção: o Bolt do oponente perde o alvo (o Urso volta como objeto novo)', () => {
  const e = cena({ campo: [[0, PL], ...terr(3, W), [0, GB]], mao: [[0, RS], A] });
  oponenteConjura(e, LB, 1, MV, alvoN(e, GB, 0)); ok(e.pilha.length, 'Bolt na pilha');
  M.avancar(e); conj(e, RS); resolveTudo(e, ou(talvez(true), alvoN(e, GB, 0)));
  ok(noCampo(e, 0).includes(GB), 'Urso vivo (o Bolt ficou sem alvo)'); igual(objN(e, 0, GB).dano, 0); ok(cemit(e, 1).includes(LB));
});

// ---------- Muraganda Raceway ----------
const MR = 'Muraganda Raceway';
prova('Muraganda Raceway', 'terreno; {T}: {C}; Start your engines!: com ele eu passo a ter velocidade 1 (o oponente não)', () => {
  const e = cena({ campo: [], mao: [[0, MR], A] }); terreno(e, MR); const o = objN(e, 0, MR); ok(!o.virada, 'entra desvirado');
  igual(e.jogs[0].vel, 1, 'velocidade 1'); igual(e.jogs[1].vel || 0, 0); igual(soC(pacotes(e, o)), [1], 'velocidade 1: só {C}');
});
const soC = (ps: any[]) => ps.map((p: any) => p.C || 0).sort();
prova('Muraganda Raceway', 'velocidade sobe quando o oponente perde vida no meu turno (uma vez por turno, até 4); Max speed: {T}: {C}{C}', () => {
  const e = cena({ campo: [[0, MR], [0, GB]], mao: [A] }); M.ligarMotores(e); igual(e.jogs[0].vel, 1);
  objN(e, 0, GB).doente = false; ataca(e, GB, semBloqueio()); igual(vida(e, 1), 38); igual(e.jogs[0].vel, 2, 'subiu para 2 com o dano do Urso');
  e.jogs[0].vel = 3; e.jogs[0].velT = null; const o = objN(e, 0, MR); o.virada = false; ok(!pacotes(e, o).some((p: any) => (p.C || 0) >= 2), 'velocidade 3: sem {C}{C}');
  e.jogs[0].vel = 4; ok(pacotes(e, o).some((p: any) => (p.C || 0) === 2), 'velocidade máxima (4): {C}{C}');
});
prova('Muraganda Raceway', 'na velocidade máxima paga um Hill Giant ({3}{R}) com Montanha + Raceway + Wastes', () => {
  const e = cena({ campo: [[0, MR], [0, MV], [0, W]], mao: [[0, HG], A] }); M.ligarMotores(e); ok(!podeConjurar(e, HG), 'velocidade 1: 3 mana não pagam');
  const f = cena({ campo: [[0, MR], [0, MV], [0, W]], mao: [[0, HG], A] }); M.ligarMotores(f); f.jogs[0].vel = 4; ok(podeConjurar(f, HG), 'velocidade 4: a Raceway dá 2');
});

// ---------- Bulk Up ----------
const BU = 'Bulk Up';
prova('Bulk Up', 'instantânea {1}{R}: dobra o poder da criatura alvo até o fim do turno (Gigante 3/3 → 6/3); qualquer criatura (a do oponente também)', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, HG], [1, GB]], mao: [[0, BU], A] }); const l: string[] = []; joga(e, BU, ou(noAlvo(e, l), alvoN(e, HG)));
  igual(pt(e, objN(e, 0, HG)), [6, 3]); ok(l.includes(GB), 'Urso do oponente é alvo: ' + l); ok(cemit(e).includes(BU));
  andaAte(e, 'manutencao', naoAtaca); igual(pt(e, objN(e, 0, HG)), [3, 3], 'voltou no fim do turno');
});
prova('Bulk Up', 'dobra o poder ATUAL (Gigante com +1/+1: 4 → 8)', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, HG], [0, OT]], mao: [[0, BU], A] }); objN(e, 0, HG).marc['+1/+1'] = 1; joga(e, BU, alvoN(e, HG)); igual(pt(e, objN(e, 0, HG)), [8, 4]);
});
prova('Bulk Up', 'flashback {4}{R}{R}: do cemitério, depois exilada; com 5 mana não dá', () => {
  const e = cena({ campo: [...terr(2, MV), ...terr(4, W), [0, HG], [0, OT]], mao: [A] }); noCemit(e, BU);
  ok(temConjDe(e, BU, 'cemiterio'), 'flashback oferecido'); conjDe(e, BU, 'cemiterio', alvoN(e, HG)); igual(pt(e, objN(e, 0, HG)), [6, 3]); ok(exil(e).includes(BU) && !cemit(e).includes(BU), 'exilada');
  const f = cena({ campo: [...terr(2, MV), ...terr(3, W), [0, HG]], mao: [A] }); noCemit(f, BU); ok(!temConjDe(f, BU, 'cemiterio'), '5 mana não pagam');
  const g = cena({ campo: [[0, MV], ...terr(5, W), [0, HG]], mao: [A] }); noCemit(g, BU); ok(!temConjDe(g, BU, 'cemiterio'), 'um {R} só não paga');
});
prova('Bulk Up', 'é instantânea: no turno do oponente', () => {
  const e = cena({ campo: [[0, MV], [0, W], [0, HG]], mao: [[0, BU], A] }); ok(ofertaNoTurnoDele(e).includes(BU));
});

// ---------- Rootborn Defenses ----------
const RD = 'Rootborn Defenses';
const goblins = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Goblin'));
prova('Rootborn Defenses', 'instantânea {2}{W}: popular (cópia de uma ficha de criatura minha) e minhas criaturas ficam indestrutíveis; a Wrath não mata', () => {
  const e = cena({ campo: [...terr(2, MV), [0, PL], ...terr(2, W), [0, GB], [1, HG]], mao: [[0, 'Dragon Fodder'], [0, RD], A] }); joga(e, 'Dragon Fodder'); igual(goblins(e).length, 2);
  joga(e, RD, (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Goblin Token'))); igual(goblins(e).length, 3, 'popular: mais um Goblin');
  ok(kw(e, objN(e, 0, GB), 'indestrutivel')); ok(!kw(e, objN(e, 1, HG), 'indestrutivel'), 'a do oponente não');
  ira(e); igual(goblins(e).length, 3, 'os Goblins ficaram (a cópia também)'); ok(noCampo(e, 0).includes(GB)); ok(cemit(e, 1).includes(HG), 'Gigante do oponente morreu');
});
prova('Rootborn Defenses', 'sem ficha minha não popula (a ficha do oponente não serve); a indestrutibilidade acaba no fim do turno', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, PL], [0, MV], [0, MV], [0, GB]], mao: [[0, 'Dragon Fodder'], [0, RD], A] }); joga(e, 'Dragon Fodder');
  for (const o of goblins(e)) o.ctrl = 1; limpa(e); igual(goblins(e, 1).length, 2, 'as fichas agora são do oponente'); const n0 = fichas(e, 0).length, n1 = fichas(e, 1).length;
  joga(e, RD); igual(fichas(e, 0).length, n0, 'não copiou a ficha do oponente'); igual(fichas(e, 1).length, n1);
  ok(kw(e, objN(e, 0, GB), 'indestrutivel')); andaAte(e, 'manutencao', naoAtaca); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou');
});
prova('Rootborn Defenses', 'só a criatura que está no campo na resolução: o Urso que entra depois não é indestrutível', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, FO], [0, FO]], mao: [[0, RD], [0, GB], A] }); joga(e, RD); joga(e, GB); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'));
});

// ---------- Crime Novelist ----------
const CN = 'Crime Novelist', KCI = 'Krark-Clan Ironworks';
const manaEsc = (e: any, n: string, quem: string) => {
  e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === n); ok(k >= 0, 'manaEsc de ' + n + ' não oferecido: ' + JSON.stringify(e.perg.ops).slice(0, 200));
  M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, Math.max(0, escolhe(e, quem)(e.perg)), () => true);
};
prova('Crime Novelist', 'Goblin Bard 1/3 {2}{R}; quando sacrifico um artefato: +1/+1 nele e {R}', () => {
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, CN], A] }), CN), 'precisa de {R}');
  const e = cena({ campo: [[0, CN], [0, KCI], [0, OT]], mao: [A] }); const c = objN(e, 0, CN); igual(pt(e, c), [1, 3]); ok(subs(e, c).includes('Goblin') && subs(e, c).includes('Bard'));
  manaEsc(e, KCI, OT); if (!e.perg) M.avancar(e); resolveTudo(e);
  ok(cemit(e).includes(OT), 'sacrificado'); igual(marc(c), 1); igual(pt(e, c), [2, 4]); igual(e.jogs[0].reserva.R || 0, 1, '{R} na reserva'); igual(e.jogs[0].reserva.C || 0, 2, 'e o {C}{C} da KCI');
});
prova('Crime Novelist', 'Tesouro sacrificado para mana também dispara (Strike It Rich)', () => {
  const e = cena({ campo: [[0, CN], [0, MV]], mao: [[0, 'Strike It Rich'], A] }); joga(e, 'Strike It Rich'); igual(tesouros(e).length, 1);
  const t = tesouros(e)[0]; e.perg = null!; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && o.id === t.id); ok(k >= 0, 'Tesouro oferece mana'); M.responder(e, k, () => true);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, 0, () => true); if (!e.perg) M.avancar(e); resolveTudo(e);
  ok(!tesouros(e).length, 'Tesouro saiu'); igual(marc(objN(e, 0, CN)), 1, '+1/+1');
});
prova('Crime Novelist', 'sacrificar criatura não artefato (Urso no Ashnod) não dispara; dois artefatos: dois marcadores', () => {
  const e = cena({ campo: [[0, CN], [0, "Ashnod's Altar"], [0, GB]], mao: [A] }); manaEsc(e, "Ashnod's Altar", GB); if (!e.perg) M.avancar(e); resolveTudo(e);
  ok(cemit(e).includes(GB)); igual(marc(objN(e, 0, CN)), 0, 'Urso não é artefato');
  const f = cena({ campo: [[0, CN], [0, KCI], [0, OT], [0, SOL]], mao: [A] }); manaEsc(f, KCI, OT); if (!f.perg) M.avancar(f); resolveTudo(f); manaEsc(f, KCI, SOL); if (!f.perg) M.avancar(f); resolveTudo(f);
  igual(marc(objN(f, 0, CN)), 2);
});
prova('Crime Novelist', 'artefato que vai ao cemitério sem ser sacrificado não dispara', () => {
  const e = cena({ campo: [[0, CN], [0, SOL]], mao: [A] });
  sai(e, objN(e, 0, SOL)); ok(cemit(e).includes(SOL)); igual(marc(objN(e, 0, CN)), 0);
});

// ---------- Chronicle of Victory ----------
const CV = 'Chronicle of Victory', GP = 'Goblin Piledriver';
const tipoG = (p: any) => p.ops.findIndex((o: any) => o.v === 'Goblin' || o.tipo === 'Goblin' || o.n === 'Goblin');
prova('Chronicle of Victory', 'artefato lendário {6}; escolho um tipo ao entrar (Goblin): meus Goblins +2/+2, iniciativa e atropelar; os outros não', () => {
  const e = cena({ campo: [...terr(6, W), [0, 'Goblin Guide'], [0, GB], [1, 'Goblin Guide']], mao: [[0, CV], A] }); joga(e, CV, loga(tipoG));
  const c = objN(e, 0, CV); ok(M.dadoDe(e, c).super.includes('Legendary')); const g = objN(e, 0, 'Goblin Guide');
  igual(pt(e, g), [4, 4]); ok(kw(e, g, 'primeiroAtaque') && kw(e, g, 'atropelar'), 'iniciativa e atropelar');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não'); igual(pt(e, objN(e, 1, 'Goblin Guide')), [2, 2], 'Goblin do oponente não');
});
prova('Chronicle of Victory', 'quando conjuro mágica do tipo escolhido (Goblin Piledriver) compro uma; Urso não', () => {
  const e = cena({ campo: [...terr(6, W), [0, MV], [0, MV], [0, FO], [0, FO]], mao: [[0, CV], [0, GP], [0, GB], A] }); joga(e, CV, loga(tipoG));
  const m0 = mao(e); joga(e, GP); igual(mao(e), m0 - 1 + 1, 'Piledriver: comprei'); joga(e, GB); igual(mao(e), m0 - 1, 'Urso: não');
});
prova('Chronicle of Victory', 'mágica Goblin do oponente não me faz comprar (comparado com a mesma cena sem a Chronicle)', () => {
  const ref = cena({ campo: [...terr(6, W), [0, 'Goblin Guide']], mao: [[0, CV], [0, GP], A] }); joga(ref, CV, loga(tipoG)); const esc = JSON.parse(JSON.stringify(objN(ref, 0, CV).escolha)); ok(JSON.stringify(esc).includes('Goblin'), 'escolheu Goblin');
  const mede = (com: boolean) => { const e = cena({ campo: [[0, com ? CV : 'Mind Stone', { obj: { escolha: esc } }]], mao: [A] });
    const m0 = mao(e); oponenteConjura(e, GP, 2, MV); resolveTudo(e); return [mao(e) - m0, e.turno.ativo, e.turno.passo, noCampo(e, 1).includes(GP)]; };
  igual(mede(true), mede(false), 'mesma mão com e sem a Chronicle (' + JSON.stringify(esc) + ')');
});

// ---------- Giver of Runes ----------
const GR = 'Giver of Runes';
const cor = (c: string) => (p: any) => p.tipo === 'alvo' ? -1 : p.ops.findIndex((o: any) => o.v === c || o.cor === c || o.c === c);
prova('Giver of Runes', 'Kor Cleric 1/2 {W}; {T}: OUTRA criatura minha ganha proteção da cor escolhida até o fim do turno', () => {
  const e = cena({ campo: [[0, GR], [0, GB], [1, HG]], mao: [A] }); const g = objN(e, 0, GR); igual(pt(e, g), [1, 2]); ok(subs(e, g).includes('Kor') && subs(e, g).includes('Cleric'));
  const l: string[] = []; meu(e, GR, ou(noAlvo(e, l), alvoN(e, GB), cor('R'))); const b = objN(e, 0, GB);
  ok(M.protegeDe(e, b, { cores: 'R' }), 'proteção contra vermelho'); ok(!M.protegeDe(e, b, { cores: 'B' }), 'só a cor escolhida'); ok(objN(e, 0, GR).virada);
  andaAte(e, 'manutencao', naoAtaca); ok(!M.protegeDe(e, objN(e, 0, GB), { cores: 'R' }), 'acabou no fim do turno');
});
prova('Giver of Runes', 'não mira a si mesma nem criatura do oponente', () => {
  const e = cena({ campo: [[0, GR], [0, GB], [0, OT], [1, HG]], mao: [A] }); const l: string[] = []; meu(e, GR, ou(noAlvo(e, l), alvoN(e, GB), cor('R')));
  ok(!l.includes(GR), 'ela mesma não: ' + l); ok(!l.includes(HG), 'do oponente não'); ok(l.includes(GB) && l.includes(OT));
});
reprovada('Giver of Runes', 'proteção contra INCOLOR também é opção ("from colorless or from the color of your choice")',
  'a pergunta só oferece as cinco cores (W U B R G): incolor não aparece, então a criatura não pode ganhar proteção contra incolor (Ornithopter, Eldrazi, artefatos)', () => {
  const e = cena({ campo: [[0, GR], [0, GB], [1, OT]], mao: [A] }); const ops: any[] = [];
  meu(e, GR, ou(alvoN(e, GB), (p: any) => { if (p.tipo === 'alvo') return -1; ops.push(...p.ops); const k = p.ops.findIndex((o: any) => o.v === 'C' || o.v === 'incolor' || o.cor === 'C'); return k; }));
  ok(ops.some((o: any) => o.v === 'C' || o.v === 'incolor' || o.cor === 'C'), 'incolor oferecido: ' + JSON.stringify(ops));
  ok(M.protegeDe(e, objN(e, 0, GB), { cores: '' }), 'proteção contra incolor');
});
prova('Giver of Runes', 'em resposta a um Bolt do oponente: o Urso com proteção contra vermelho sobrevive', () => {
  const e = cena({ campo: [[0, GR], [0, GB]], mao: [A] }); oponenteConjura(e, LB, 1, MV, alvoN(e, GB, 0));
  meu(e, GR, ou(alvoN(e, GB), cor('R'))); ok(noCampo(e, 0).includes(GB), 'Urso vivo'); igual(objN(e, 0, GB).dano, 0);
});

// ---------- Whirlwind of Thought ----------
const WT = 'Whirlwind of Thought';
prova('Whirlwind of Thought', 'encantamento {1}{U}{R}{W}; quando conjuro mágica não criatura compro uma', () => {
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, MV], ...terr(2, W)], mao: [[0, WT], A] }), WT), 'sem {W} não');
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MV], [0, PL], [0, W]], mao: [[0, WT], A] }), WT), 'U R W + 1');
  const e = cena({ campo: [[0, WT], [0, W]], mao: [[0, SOL], A] }); const m0 = mao(e); joga(e, SOL); igual(mao(e), m0 - 1 + 1, 'Sol Ring: comprei');
});
prova('Whirlwind of Thought', 'criatura não; mágica do oponente não; duas mágicas: duas compras', () => {
  const e = cena({ campo: [[0, WT], ...terr(3, IS)], mao: [[0, OT], [0, DV], A] }); const m0 = mao(e); joga(e, OT); igual(mao(e), m0 - 1, 'Ornithopter: não');
  joga(e, DV); igual(mao(e), m0 - 2 + 2 + 1, 'Divination: 2 + 1');
  const f = cena({ campo: [[0, WT]], mao: [A] }); const n0 = mao(f); oponenteConjura(f, DV, 3); resolveTudo(f); igual(mao(f), n0, 'do oponente: não');
});

// ---------- Halimar Depths ----------
const HD = 'Halimar Depths';
prova('Halimar Depths', 'entra virado; {T}: {U}', () => {
  const e = cena({ campo: [], mao: [[0, HD], A] }); terreno(e, HD); const o = objN(e, 0, HD); ok(o.virada, 'virado'); o.virada = false; igual(cores(pacotes(e, o)), 'U');
});
prova('Halimar Depths', 'ao entrar: olho as três do topo e devolvo na ordem que quiser (o grimório não muda de tamanho)', () => {
  const e = cena({ campo: [], mao: [[0, HD], A] }); noGrim(e, HG); noGrim(e, GB); noGrim(e, SOL); const g0 = grim(e); let viu: string[] = [];
  terreno(e, HD, (p: any) => { const ns = p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean); if (ns.length) viu.push(...ns); return p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === HG)); });
  ok(viu.includes(HG) && viu.includes(GB) && viu.includes(SOL), 'viu as três: ' + viu); ok(!viu.includes(W), 'só as três'); igual(grim(e), g0);
  const G = e.jogs[0].zonas.grimorio, topo3 = G.slice(-3).map((i: number) => e.objs[i].n); ok(topo3.includes(HG) && topo3.includes(GB) && topo3.includes(SOL), 'as três continuam no topo: ' + topo3);
});
prova('Halimar Depths', 'a ordem escolhida vale: deixo o Gigante por cima (a 1ª escolhida vai mais fundo) e compro ele no meu próximo turno', () => {
  const e = cena({ campo: [], mao: [[0, HD], A] }); noGrim(e, HG); noGrim(e, GB); noGrim(e, SOL); let k = 0; const ordem = [SOL, GB];
  terreno(e, HD, (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => e.objs[o.id].n === ordem[k]) + 0 * k++ : -1);
  const G = e.jogs[0].zonas.grimorio; igual(G.slice(-3).map((i: number) => e.objs[i].n), [SOL, GB, HG], 'Gigante no topo');
  proximoMeu(e, naoAtaca); ok(naMaoTem(e, HG), 'comprei o Gigante'); ok(!naMaoTem(e, GB));
  const f = cena({ campo: [], mao: [[0, HD], A] }); noGrim(f, HG); noGrim(f, GB); noGrim(f, SOL); k = 0; const o2 = [HG, GB];
  terreno(f, HD, (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => f.objs[o.id].n === o2[k]) + 0 * k++ : -1);
  const H = f.jogs[0].zonas.grimorio; igual(f.objs[H[H.length - 1]].n, SOL, 'outra ordem: Sol Ring no topo');
});
