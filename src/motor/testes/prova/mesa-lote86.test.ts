// src/motor/testes/prova/mesa-lote86.test.ts — T69 lote 86: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Adventurer's Inn a Ouroboroid).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG86;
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


// ---------- Adventurer's Inn ----------
const AIn = "Adventurer's Inn";
prova("Adventurer's Inn", 'terreno Cidade: ao entrar ganho 2 de vida; entra desvirado; {T}: {C}', () => {
  const e = cena({ mao: [[0, AIn], A] }); const v = vida(e, 0); terreno(e, AIn); ok(noCampo(e, 0).includes(AIn), 'entrou'); igual(vida(e, 0), v + 2, 'ganhou 2');
  ok(!objN(e, 0, AIn).virada, 'entra desvirado'); igual(cores(manaDe(e, AIn)), ''); igual(total(manaDe(e, AIn), 'C'), 1, '{C}');
  ok(M.dadoDe(e, objN(e, 0, AIn)).sub.includes('Town'), 'Cidade');
});
prova("Adventurer's Inn", 'a vida só vem ao entrar (não repete) e não afeta o oponente; não se conjura (é terreno)', () => {
  const e = cena({ mao: [[0, AIn], A] }); const o = vida(e, 1); terreno(e, AIn); igual(vida(e, 1), o, 'oponente intocado');
  const v = vida(e, 0); M.avancar(e); e.perg = null!; M.avancar(e); igual(vida(e, 0), v, 'sem segundo ganho');
  ok(!podeConjurar(cena({ mao: [[0, AIn], A] }), AIn), 'terreno não é conjurado');
});

// ---------- Boltwave ----------
const BW = 'Boltwave';
prova('Boltwave', 'feitiço {R}: 3 de dano a cada oponente (e só a eles)', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, BW], A] }); const v = vida(e, 0); joga(e, BW); igual(vida(e, 1), 37, '3 de dano'); igual(vida(e, 0), v, 'eu não'); ok(cemit(e).includes(BW));
});
prova('Boltwave', 'não fere criaturas e custa exatamente {R} (sem mana vermelha não conjura); é feitiço', () => {
  const e = cena({ campo: [[0, MT], [1, HG], [0, GB]], mao: [[0, BW], A] }); joga(e, BW); igual(pt(e, objN(e, 1, HG)), [3, 3]); ok(!objN(e, 1, HG).dano, 'criatura intacta'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, BW], A] }), BW), 'sem vermelho não conjura');
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, BW], A] }), BW));
  const t = cena({ campo: [[0, MT]], mao: [[0, BW], A] }); t.turno.ativo = 1; ok(!ofertaNoTurnoDele(t).includes(BW), 'feitiço não é conjurado no turno do oponente');
});
prova('Boltwave', 'com dois oponentes: 3 de dano a CADA um', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, BW], A], jogs: 3 } as any); joga(e, BW); igual(vida(e, 1), 37); igual(vida(e, 2), 37);
});

// ---------- Ishgard, the Holy See ----------
const IG = 'Ishgard, the Holy See';
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); };
prova('Ishgard, the Holy See', 'como terreno Cidade: entra virado e {T}: {W}', () => {
  const e = cena({ mao: [[0, IG], A] }); terreno(e, IG); ok(objN(e, 0, IG).virada, 'entra virado');
  objN(e, 0, IG).virada = false; limpa(e); igual(cores(manaDe(e, IG)), 'W'); igual(total(manaDe(e, IG), 'W'), 1);
  ok(M.dadoDe(e, objN(e, 0, IG)).sub.includes('Town'), 'Cidade');
});
prova('Ishgard, the Holy See', 'aventura Faith & Grief {3}{W}{W}: devolve até dois artefatos e/ou encantamentos do cemitério; depois a carta fica exilada', () => {
  const e = cena({ campo: terr(5, PL), mao: [[0, IG], A] }); noCemit(e, SOL); noCemit(e, 'Rhystic Study'); noCemit(e, GB);
  jogaFace(e, IG, 0, alvos(e, SOL, 'Rhystic Study')); ok(naMaoTem(e, SOL) && naMaoTem(e, 'Rhystic Study'), 'artefato e encantamento voltaram'); ok(!naMaoTem(e, GB), 'criatura não');
  ok(cemit(e).includes(GB)); ok(exil(e).includes(IG), 'em aventura: no exílio'); ok(!cemit(e).includes(IG));
});
prova('Ishgard, the Holy See', 'a aventura aceita 1 alvo ou nenhum; só artefato/encantamento é alvo; o cemitério do oponente não conta', () => {
  const e = cena({ campo: terr(5, PL), mao: [[0, IG], A] }); noCemit(e, SOL); noCemit(e, GB); noCemit(e, 'Rhystic Study', 1); const l: string[] = [];
  jogaFace(e, IG, 0, ou(noAlvo(e, l), alvos(e, SOL))); ok(l.includes(SOL), 'Sol Ring é alvo: ' + l); ok(!l.includes(GB) && !l.includes('Rhystic Study'), 'criatura e cemitério alheio não: ' + l);
  ok(naMaoTem(e, SOL), 'um só alvo'); ok(!naMaoTem(e, GB));
  const z = cena({ campo: terr(5, PL), mao: [[0, IG], A] }); noCemit(z, SOL); jogaFace(z, IG, 0, alvos(z)); ok(exil(z).includes(IG), 'resolveu sem alvo'); ok(!naMaoTem(z, SOL), 'sem alvo nada volta'); ok(cemit(z).includes(SOL));
});
prova('Ishgard, the Holy See', 'custo da aventura {3}{W}{W}: com 4 terras ou sem dois {W} não conjura; é feitiço', () => {
  const ofer = (campo: any[]) => { const p = cena({ campo, mao: [[0, IG], A] }); M.avancar(p); return p.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0 && p.objs[o.id].n === IG); };
  ok(ofer(terr(5, PL)), '5 Planícies pagam'); ok(!ofer(terr(4, PL)), '4 terras não'); ok(ofer([...terr(3, PL), ...terr(2, SW)]), '3 W + 2 B pagam'); ok(!ofer([[0, PL], ...terr(4, SW)]), 'com só um {W} não paga {W}{W}');
});
reprovada('Ishgard, the Holy See', 'depois da aventura, jogo o terreno a partir do exílio (jogada de terreno normal)', 'em aventura (exílio) o terreno Ishgard não é oferecido para jogar do exílio (prioridade.ts: o laço de terreno ignora doExilio da aventura; só doCem/doTopo/doExPerm)', () => {
  const e = cena({ campo: terr(5, PL), mao: [[0, IG], A] }); jogaFace(e, IG, 0); ok(exil(e).includes(IG));
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === IG); resolveTudo(e); ok(noCampo(e, 0).includes(IG), 'jogou o terreno do exílio');
});

// ---------- Electrodominance ----------
const ED = 'Electrodominance';
prova('Electrodominance', 'instantânea {X}{R}{R}: X de dano a qualquer alvo (criatura ou jogador)', () => {
  const e = cena({ campo: terr(5, MT), mao: [[0, ED], A] }); e.por(1, HG); joga(e, ED, ou(xis(3), alvoN(e, HG))); ok(cemit(e, 1).includes(HG), '3 de dano mata o Gigante 3/3');
  const f = cena({ campo: terr(5, MT), mao: [[0, ED], A] }); joga(f, ED, ou(xis(3), alvoJ(1))); igual(vida(f, 1), 37, '3 no jogador');
  ok(podeConjurar(cena({ campo: terr(2, MT), mao: [[0, ED], A] }), ED), 'X=0 com {R}{R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, PL]], mao: [[0, ED], A] }), ED), 'precisa de {R}{R}');
  const t = cena({ campo: terr(3, MT), mao: [[0, ED], A] }); t.turno.ativo = 1; ok(ofertaNoTurnoDele(t).includes(ED), 'instantânea: no turno do oponente');
});
prova('Electrodominance', 'pode conjurar de graça uma mágica da mão com valor de mana X ou menos (a mágica grátis não gasta mana)', () => {
  const e = cena({ campo: terr(6, MT), mao: [[0, ED], [0, HG], A] }); joga(e, ED, ou(xis(4), alvoJ(1), escolhe(e, HG)));
  ok(noCampo(e, 0).includes(HG), 'Gigante (vm 4) conjurado de graça'); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length, 6, 'só paguei X=4 + RR');
  const b = cena({ campo: terr(3, MT), mao: [[0, ED], [0, BW], A] }); joga(b, ED, ou(xis(1), alvoJ(1), escolhe(b, BW))); igual(vida(b, 1), 40 - 1 - 3, '1 de Electrodominance + 3 de Boltwave de graça');
});
prova('Electrodominance', 'mágica de valor maior que X não é oferecida; "pode": recuso e nada entra', () => {
  const e = cena({ campo: terr(5, MT), mao: [[0, ED], [0, HG], A] }); const l: string[] = []; joga(e, ED, ou(xis(3), alvoJ(1), veOps(e, l), nada)); ok(!noCampo(e, 0).includes(HG), 'vm 4 > X=3'); ok(!l.includes(HG), 'nem foi oferecido: ' + l);
  const f = cena({ campo: terr(6, MT), mao: [[0, ED], [0, HG], A] }); joga(f, ED, ou(xis(4), alvoJ(1), nada)); ok(!noCampo(f, 0).includes(HG), 'recusei'); ok(naMaoTem(f, HG), 'Gigante segue na mão');
});
prova('Electrodominance', 'só da mão e só a minha: cemitério e mão do oponente não entram; terreno na mão não é mágica', () => {
  const e = cena({ campo: terr(5, MT), mao: [[0, ED], [0, MT], A] }); noCemit(e, GB); e.por(1, GB, { zona: 'mao' }); const l: string[] = []; joga(e, ED, ou(xis(3), alvoJ(1), veOps(e, l)));
  ok(!noCampo(e, 0).includes(GB), 'cemitério não'); ok(!noCampo(e, 1).includes(GB), 'mão do oponente não'); ok(!l.includes(GB) && !l.includes(MT), 'oferta: ' + l);
});

// ---------- Cleric Class ----------
const CC = 'Cleric Class';
const ganha = (e: any, j: number, q: number, f = (_p: any) => -1) => { e.perg = null!; M.ganharVida(e, j, q); M.avancar(e); resolveTudo(e, loga(f)); };
const subir = (e: any, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); ativa(e, CC, 0); resolveTudo(e, loga(f)); };
prova('Cleric Class', 'encantamento Classe {W}: se eu fosse ganhar vida, ganho essa vida mais 1 (só eu: o oponente não)', () => {
  const e = cena({ campo: [[0, PL], [0, CC]], mao: [A] }); const v = vida(e, 0), o = vida(e, 1); ganha(e, 0, 2); igual(vida(e, 0), v + 3, '2 + 1'); ganha(e, 1, 2); igual(vida(e, 1), o + 2, 'oponente sem bônus');
  const s = cena({ campo: [[0, PL]], mao: [[0, CC], A] }); joga(s, CC); ok(noCampo(s, 0).includes(CC)); ok(M.dadoDe(s, objN(s, 0, CC)).sub.includes('Class'));
  const c = cena({ campo: [[0, CC]], mao: [A] }); const w = vida(c, 0); ganha(c, 0, 5); igual(vida(c, 0), w + 6);
});
prova('Cleric Class', 'ganho de 1 vira 2; ganhar 0 não é ganhar vida (sem bônus)', () => {
  const e = cena({ campo: [[0, CC]], mao: [A] }); const v = vida(e, 0); ganha(e, 0, 1); igual(vida(e, 0), v + 2, '1 + 1'); ganha(e, 0, 0); igual(vida(e, 0), v + 2, 'ganhar 0 não é ganhar vida: sem bônus');
});
prova('Cleric Class', 'nível 2 {3}{W} (feitiço): quando ganho vida, ponho um marcador +1/+1 na criatura alvo minha', () => {
  const e = cena({ campo: [[0, CC], [0, GB], ...terr(4, PL)], mao: [A] }); subir(e); const u = objN(e, 0, GB); igual(marc(u), 0);
  ganha(e, 0, 2); igual(marc(u), 1, 'um marcador por ganho'); igual(pt(e, u), [3, 3]); ganha(e, 0, 1); igual(marc(u), 2, 'cada evento de ganho vale um marcador (não por ponto)');
  const s = cena({ campo: [[0, CC], [0, GB]], mao: [A] }); ganha(s, 0, 2); igual(marc(objN(s, 0, GB)), 0, 'no nível 1 não há marcador');
});
prova('Cleric Class', 'nível 2: o marcador só vai em criatura MINHA (alvo) e o ganho do oponente não dispara', () => {
  const e = cena({ campo: [[0, CC], [0, GB], [1, HG], ...terr(4, PL)], mao: [A] }); subir(e); const l: string[] = []; ganha(e, 0, 1, noAlvo(e, l));
  ok(!l.includes(HG), 'criatura do oponente não é alvo: ' + l); ganha(e, 1, 3); igual(marc(objN(e, 0, GB)), 1, 'só meu ganho conta (o do oponente não)'); igual(marc(objN(e, 1, HG)), 0);
});
prova('Cleric Class', 'nível 2 custa {3}{W}: sem mana não sobe; só em velocidade de feitiço (nada no turno do oponente)', () => {
  const e = cena({ campo: [[0, CC], ...terr(3, PL)], mao: [A] }); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CC), 'com 3 terras não sobe');
  const s = cena({ campo: [[0, CC], ...terr(4, PL)], mao: [A] }); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === CC), 'não sobe com algo na pilha');
});
prova('Cleric Class', 'nível 3 {4}{W}: só depois do nível 2; ao virar nível 3 devolve criatura do MEU cemitério ao campo e ganho vida igual à resistência dela (+1 do próprio efeito)', () => {
  const e = cena({ campo: [[0, CC], ...terr(5, PL)], mao: [A] }); noCemit(e, HG); e.perg = null!; M.avancar(e); ativa(e, CC, 0); resolveTudo(e); ok(!noCampo(e, 0).includes(HG), 'nível 2 não devolve');
  e.perg = null!; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === CC); ok(ops.length === 0, 'terras gastas');
  const f = cena({ campo: [[0, CC], [0, GB], ...terr(9, PL)], mao: [A] }); noCemit(f, HG); subir(f); const v = vida(f, 0); const g = objN(f, 0, GB); subir(f, escolhe(f, HG));
  ok(noCampo(f, 0).includes(HG), 'Gigante voltou ao campo'); ok(!cemit(f).includes(HG)); igual(vida(f, 0), v + 4, 'resistência 3 + 1 do bônus'); ok(marc(g) + marc(objN(f, 0, HG)) >= 1, 'o ganho disparou o marcador do nível 2');
});
prova('Cleric Class', 'nível 3 não devolve criatura do cemitério do oponente nem não-criatura', () => {
  const e = cena({ campo: [[0, CC], ...terr(9, PL)], mao: [A] }); noCemit(e, HG, 1); noCemit(e, SOL); subir(e); const l: string[] = []; subir(e, noAlvo(e, l)); ok(!l.includes(HG) && !l.includes(SOL), 'alvos: ' + l); ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 0).includes(HG));
  const v = vida(e, 0); ok(v >= 40, 'sem criatura legal nada acontece (sem vida extra)'); igual(v, 40);
});

// ---------- Vampiric Rites ----------
const VR = 'Vampiric Rites';
prova('Vampiric Rites', '{1}{B}, sacrifique uma criatura: ganho 1 de vida e compro uma carta', () => {
  const e = cena({ campo: [[0, VR], [0, GB], [0, SW], [0, SW]], mao: [A] }); const v = vida(e, 0), m = mao(e), g = grim(e); meu(e, VR, escolhe(e, GB)); ok(cemit(e).includes(GB), 'sacrificou'); igual(vida(e, 0), v + 1); igual(mao(e), m + 1); igual(grim(e), g - 1);
  igual(virados(e, SW), 2, 'paguei {1}{B}');
});
prova('Vampiric Rites', 'sem criatura para sacrificar ou sem {B} não ativa; sacrifício é custo (a habilidade não precisa de alvo)', () => {
  ok(!podeAtivar(cena({ campo: [[0, VR], [0, SW], [0, SW]], mao: [A] }), VR), 'sem criatura não ativa');
  ok(!podeAtivar(cena({ campo: [[0, VR], [0, GB], [0, MT], [0, MT]], mao: [A] }), VR), 'sem {B} não ativa');
  ok(podeAtivar(cena({ campo: [[0, VR], [0, GB], [0, SW], [0, SW]], mao: [A] }), VR));
  ok(!podeAtivar(cena({ campo: [[0, VR], [0, GB], [0, SW]], mao: [A] }), VR), 'só uma terra não paga {1}{B}');
});
prova('Vampiric Rites', 'só criatura MINHA; posso sacrificar a ficha e ativar várias vezes no turno (instantânea)', () => {
  const e = cena({ campo: [[0, VR], [0, GB], [0, HG], [1, GB], ...terr(4, SW)], mao: [A] }); const l: string[] = []; const v = vida(e, 0); meu(e, VR, ou(noAlvo(e, l), escolhe(e, GB)));
  const m = mao(e); meu(e, VR, escolhe(e, HG)); igual(vida(e, 0), v + 2, 'duas ativações'); ok(cemit(e).includes(HG)); igual(conta(e, GB, 1), 1, 'o Urso do oponente continua'); igual(mao(e), m + 1);
  const s = cena({ campo: [[0, VR], [0, GB], ...terr(2, SW)], mao: [A] }); oponenteConjura(s, DV, 4); ok(s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === VR), 'sem restrição de velocidade: respondo com a pilha cheia');
});

// ---------- Thousand-Year Storm ----------
const TS = 'Thousand-Year Storm';
const TSc = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, TS], ...terr(8, MT), ...extra], mao: [...mao, A] });
prova('Thousand-Year Storm', 'a primeira instantânea/feitiço do turno não é copiada; a segunda ganha 1 cópia; a terceira, 2', () => {
  const e = TSc([], [[0, BW], [0, BW], [0, BW]]); joga(e, BW); igual(vida(e, 1), 37, 'a 1ª sem cópia'); joga(e, BW); igual(vida(e, 1), 37 - 6, 'a 2ª com 1 cópia = 6'); joga(e, BW); igual(vida(e, 1), 37 - 6 - 9, 'a 3ª com 2 cópias = 9');
});
prova('Thousand-Year Storm', 'só instantânea e feitiço contam e são copiadas: criatura não conta como "antes" nem é copiada', () => {
  const e = TSc([], [[0, HG], [0, BW]]); joga(e, HG); igual(conta(e, HG), 1, 'criatura não é copiada'); joga(e, BW); igual(vida(e, 1), 37, 'Boltwave é a 1ª instantânea/feitiço: sem cópia, mesmo depois de uma criatura');
  const f = TSc([], [[0, BW], [0, HG], [0, BW]]); joga(f, BW); joga(f, HG); joga(f, BW); igual(vida(f, 1), 40 - 3 - 6, 'a criatura no meio não muda a contagem: a 2ª ganha 1 cópia'); igual(conta(f, HG), 1);
});
prova('Thousand-Year Storm', 'a cópia pode ter novo alvo (Lightning Bolt: o original mata o Gigante, a cópia vai no jogador)', () => {
  const e = TSc([[1, HG]], [[0, BW], [0, LB]]); joga(e, BW); let k = 0;
  joga(e, LB, (p: any) => { if (p.tipo === 'alvo') { k++; return k === 1 ? alvoN(e, HG)(p) : alvoJ(1)(p); } return -1; }); ok(cemit(e, 1).includes(HG), 'original no Gigante'); igual(vida(e, 1), 40 - 3 - 3, 'Boltwave 3 + a cópia do Bolt no jogador (3)');
  const g = TSc([[1, HG]], [[0, BW], [0, LB]]); joga(g, BW); joga(g, LB, (p: any) => p.tipo === 'alvo' ? alvoN(g, HG)(p) : -1); ok(cemit(g, 1).includes(HG)); igual(vida(g, 1), 37, 'mantendo o alvo, a cópia no Gigante morto não fere o jogador');
});
prova('Thousand-Year Storm', 'só as MINHAS mágicas: instantânea do oponente não é copiada; e o contador é por turno (zera no turno seguinte)', () => {
  const e = TSc(); oponenteConjura(e, BW, 2, MT);
  for (let g = 0; e.pilha.length && e.perg && g < 10; g++) M.responder(e, passa(e)); igual(vida(e, 0), 37, 'a magia do oponente só 1 vez (3 de dano em mim, sem cópia)');
  const f = TSc([], [[0, BW], [0, BW], [0, BW]]); joga(f, BW); joga(f, BW); igual(vida(f, 1), 31); proximoMeu(f); f.perg = null!; joga(f, BW); igual(vida(f, 1), 28, 'turno novo: a primeira volta a ser a 1ª (sem cópia)');
});

// ---------- Embercleave ----------
const EC = 'Embercleave';
const anexo = (e: any, n: string, j = 0) => { const o = objN(e, j, n); return o && o.anexo !== undefined ? e.objs[o.anexo]?.n : o && o.anexadoA !== undefined ? e.objs[o.anexadoA]?.n : undefined; };
prova('Embercleave', 'artefato Equipamento lendário {4}{R}{R} com flash; ao entrar anexa a uma criatura minha', () => {
  const e = cena({ campo: [[0, GB], ...terr(6, MT)], mao: [[0, EC], A] }); const d = M.dadoDe(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === EC)!]); ok(d.sub.includes('Equipment') && d.super.includes('Legendary'), 'Equipamento lendário');
  joga(e, EC, alvoN(e, GB)); ok(noCampo(e, 0).includes(EC)); const g = objN(e, 0, GB); igual(pt(e, g), [3, 3], '+1/+1'); ok(kw(e, g, 'golpeDuplo'), 'golpe duplo'); ok(kw(e, g, 'atropelar'), 'atropelar');
  ok(!podeConjurar(cena({ campo: [[0, GB], ...terr(5, MT)], mao: [[0, EC], A] }), EC), 'sem atacantes custa 6: com 5 não');
  const t = cena({ campo: [[0, GB], ...terr(6, MT)], mao: [[0, EC], A] }); t.turno.ativo = 1; ok(ofertaNoTurnoDele(t).includes(EC), 'flash: no turno do oponente');
});
prova('Embercleave', 'custa {1} a menos por criatura minha atacando (duas atacantes: {2}{R}{R}; só as atacantes contam)', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, 'Serra Angel'], ...terr(4, MT)], mao: [[0, EC], A] }); e.turno.passo = 'principal1';
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); ok(podeConjurar(e, EC), 'com 2 atacantes: 4 terras pagam'); 
  const f = cena({ campo: [[0, GB], [0, HG], [0, 'Serra Angel'], ...terr(5, MT)], mao: [[0, EC], A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); ok(podeConjurar(f, EC), '1 atacante: 5 terras pagam');
  const g = cena({ campo: [[0, GB], [0, HG], ...terr(4, MT)], mao: [[0, EC], A] }); ate(g, 'atacar'); atacaCom(g, objN(g, 0, GB)); fecha(g, 'atacar'); ok(!podeConjurar(g, EC), '1 atacante: 4 terras não pagam (só reduz {1})');
});
prova('Embercleave', 'conjurada atacando: o atacante ganha +1/+1, golpe duplo e atropelar e causa dano dobrado ao jogador', () => {
  const e = cena({ campo: [[0, GB], ...terr(5, MT)], mao: [[0, EC], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); conj(e, EC); resolveTudo(e, alvoN(e, GB)); ok(anexo(e, EC) === GB || kw(e, objN(e, 0, GB), 'golpeDuplo'), 'anexada ao Urso');
  andaAte(e, 'principal2'); igual(vida(e, 1), 40 - 6, '3 de dano duas vezes');
});
prova('Embercleave', 'só mira criatura minha ao entrar (criatura do oponente não é alvo); sem criatura minha entra sem anexar', () => {
  const e = cena({ campo: [[0, GB], [0, 'Serra Angel'], [1, HG], ...terr(6, MT)], mao: [[0, EC], A] }); const l: string[] = []; joga(e, EC, noAlvo(e, l)); ok(l.includes(GB) && l.includes('Serra Angel') && !l.includes(HG), 'alvos: ' + l);
  const s = cena({ campo: [[1, HG], ...terr(6, MT)], mao: [[0, EC], A] }); joga(s, EC); ok(noCampo(s, 0).includes(EC), 'entra mesmo assim'); igual(pt(s, objN(s, 1, HG)), [3, 3], 'Gigante do oponente não ganha nada'); ok(!kw(s, objN(s, 1, HG), 'golpeDuplo'));
});
prova('Embercleave', 'equipar {3} (feitiço): passa para outra criatura minha; a antiga volta ao normal', () => {
  const e = cena({ campo: [[0, GB], [0, HG], ...terr(9, MT)], mao: [[0, EC], A] }); joga(e, EC, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'golpeDuplo'));
  meu(e, EC, alvoN(e, HG)); ok(kw(e, objN(e, 0, HG), 'golpeDuplo') && kw(e, objN(e, 0, HG), 'atropelar'), 'Gigante equipado'); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'), 'Urso perdeu'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const s = cena({ campo: [[0, GB], [0, EC], ...terr(2, MT)], mao: [A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === EC), 'equipar custa {3}: 2 terras não pagam');
});
prova('Embercleave', 'o bônus some se a criatura morre ou o Equipamento sai: a criatura volta a 2/2', () => {
  const e = cena({ campo: [[0, GB], ...terr(6, MT)], mao: [[0, EC], A] }); joga(e, EC, alvoN(e, GB)); const o = objN(e, 0, GB); morre(e, o); ok(noCampo(e, 0).includes(EC), 'o Equipamento fica no campo desanexado');
  const f = cena({ campo: [[0, GB], ...terr(6, MT)], mao: [[0, EC], A] }); joga(f, EC, alvoN(f, GB)); sai(f, objN(f, 0, EC)); igual(pt(f, objN(f, 0, GB)), [2, 2]); ok(!kw(f, objN(f, 0, GB), 'golpeDuplo'));
});

// ---------- Duskshell Crawler ----------
const DC = 'Duskshell Crawler';
prova('Duskshell Crawler', 'Inseto 0/3 {1}{G}; ao entrar põe um marcador +1/+1 em criatura alvo (ele próprio inclusive)', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, DC], A] }); joga(e, DC); const c = objN(e, 0, DC); ok(M.dadoDe(e, c).sub.includes('Insect')); igual(marc(c), 1, 'único alvo legal: ele mesmo'); igual(pt(e, c), [1, 4], '0/3 + 1');
  ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, DC], A] }), DC), '{1}{G}: uma terra não paga'); ok(!podeConjurar(cena({ campo: terr(2, MT), mao: [[0, DC], A] }), DC), 'precisa de {G}');
});
prova('Duskshell Crawler', 'o marcador pode ir em qualquer criatura (inclusive do oponente, que não ganha atropelar)', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...terr(2, FO)], mao: [[0, DC], A] }); const l: string[] = []; joga(e, DC, ou(noAlvo(e, l), alvoN(e, HG))); ok(l.includes(GB) && l.includes(HG) && l.includes(DC), 'alvos: ' + l);
  igual(marc(objN(e, 1, HG)), 1); igual(pt(e, objN(e, 1, HG)), [4, 4]); ok(!kw(e, objN(e, 1, HG), 'atropelar'), 'criatura do oponente com marcador não ganha atropelar'); ok(!kw(e, objN(e, 0, DC), 'atropelar'), 'o Crawler sem marcador não tem');
});
prova('Duskshell Crawler', 'minhas criaturas com marcador +1/+1 têm atropelar (as sem marcador não); some se o Crawler sai', () => {
  const e = cena({ campo: [[0, GB], [0, HG], ...terr(2, FO)], mao: [[0, DC], A] }); joga(e, DC, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'Urso com marcador'); ok(!kw(e, objN(e, 0, HG), 'atropelar'), 'Gigante sem marcador');
  objN(e, 0, HG).marc = { '+1/+1': 1 } as any; limpa(e); ok(kw(e, objN(e, 0, HG), 'atropelar'), 'marcador de outra fonte também vale');
  sai(e, objN(e, 0, DC)); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'sem o Crawler, nada de atropelar'); igual(marc(objN(e, 0, GB)), 1, 'o marcador fica');
});
prova('Duskshell Crawler', 'o atropelar vale em combate: Urso 5/5 com marcadores bloqueado pela Muralha 0/4 passa 1 de dano excedente', () => {
  const e = cena({ campo: [[0, GB], [0, DC], [1, 'Wall of Omens']], mao: [A] }); objN(e, 0, GB).marc = { '+1/+1': 3 } as any; limpa(e); ok(kw(e, objN(e, 0, GB), 'atropelar'));
  igual(pt(e, objN(e, 0, GB)), [5, 5]); const v = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === 'Wall of Omens') : -1); igual(vida(e, 1), v - 1, 'Muralha 0/4 bloqueia: 5 de dano, 4 para ela e 1 excedente no jogador'); ok(cemit(e, 1).includes('Wall of Omens'));
});

// ---------- Regrowth ----------
const RG = 'Regrowth';
prova('Regrowth', 'feitiço {1}{G}: devolve à mão uma carta alvo do meu cemitério (qualquer tipo)', () => {
  for (const n of [LB, HG, MT, SOL]) { const e = cena({ campo: terr(2, FO), mao: [[0, RG], A] }); noCemit(e, n); joga(e, RG, alvos(e, n)); ok(naMaoTem(e, n), n + ' voltou à mão'); ok(!cemit(e).includes(n)); ok(cemit(e).includes(RG), 'o Regrowth vai ao cemitério'); }
});
prova('Regrowth', 'só uma carta e só do MEU cemitério; o do oponente não é alvo', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, RG], A] }); noCemit(e, LB); noCemit(e, HG); noCemit(e, GB, 1); const l: string[] = []; joga(e, RG, ou(noAlvo(e, l), alvos(e, HG))); ok(l.includes(LB) && l.includes(HG), 'alvos: ' + l); ok(!l.includes(GB), 'carta do oponente não: ' + l);
  ok(naMaoTem(e, HG)); ok(!naMaoTem(e, LB), 'só uma'); ok(cemit(e).includes(LB)); ok(cemit(e, 1).includes(GB));
});
prova('Regrowth', 'sem carta no meu cemitério não conjuro (não há alvo); {1}{G} exige verde; só em velocidade de feitiço', () => {
  ok(!podeConjurar(cena({ campo: terr(2, FO), mao: [[0, RG], A] }), RG), 'sem alvo legal'); const g = cena({ campo: terr(2, FO), mao: [[0, RG], A] }); noCemit(g, 1 === 1 ? LB : GB, 1); ok(!podeConjurar(g, RG), 'só o cemitério do oponente: sem alvo');
  const c = cena({ campo: terr(2, MT), mao: [[0, RG], A] }); noCemit(c, LB); ok(!podeConjurar(c, RG), 'sem verde'); const d = cena({ campo: terr(2, FO), mao: [[0, RG], A] }); noCemit(d, LB); ok(podeConjurar(d, RG));
  const t = cena({ campo: terr(2, FO), mao: [[0, RG], A] }); noCemit(t, LB); t.turno.ativo = 1; ok(!ofertaNoTurnoDele(t).includes(RG), 'feitiço não no turno do oponente');
});

// ---------- Waterlogged Teachings ----------
const WT = 'Waterlogged Teachings';
prova('Waterlogged Teachings', 'instantânea {3}{U/B}: busca uma instantânea ou carta com flash, revela, põe na mão e embaralha', () => {
  const e = cena({ campo: [...terr(3, PL), [0, SW]], mao: [[0, WT], A] }); noGrim(e, 'Counterspell'); noGrim(e, HG); const g = grim(e); joga(e, WT, escolhe(e, 'Counterspell')); ok(naMaoTem(e, 'Counterspell'), 'instantânea na mão'); igual(grim(e), g - 1); ok(!naMaoTem(e, HG)); ok(cemit(e).includes(WT));
  const f = cena({ campo: [...terr(3, PL), [0, IS]], mao: [[0, WT], A] }); noGrim(f, EC); noGrim(f, 'Counterspell'); joga(f, WT, escolhe(f, EC)); ok(naMaoTem(f, EC), 'carta com flash (Embercleave) também'); ok(!naMaoTem(f, 'Counterspell'), 'só uma');
});
prova('Waterlogged Teachings', 'feitiço, criatura sem flash e terreno não são buscados; sem opção válida a mão não muda e a carta ainda é conjurada', () => {
  const e = cena({ campo: [...terr(3, PL), [0, SW]], mao: [[0, WT], A] }); noGrim(e, HG); noGrim(e, BW); noGrim(e, MT); const l: string[] = []; const m = mao(e); joga(e, WT, veOps(e, l)); ok(!l.includes(HG) && !l.includes(BW) && !l.includes(MT), 'oferta: ' + l); igual(mao(e), m - 1, 'conjurou e nada entrou na mão');
  const f = cena({ campo: [...terr(3, PL), [0, SW]], mao: [[0, WT], A] }); noGrim(f, LB); const l2: string[] = []; joga(f, WT, veOps(f, l2)); ok(l2.includes(LB), 'Bolt (instantânea) é oferecida: ' + l2);
});
prova('Waterlogged Teachings', 'é instantânea e custa {3} + {U} ou {B} (híbrido): 4 terras brancas não pagam; Ilha ou Pântano pagam', () => {
  ok(!podeConjurar(cena({ campo: terr(4, PL), mao: [[0, WT], A] }), WT), 'sem azul nem preto'); ok(podeConjurar(cena({ campo: [...terr(3, PL), [0, IS]], mao: [[0, WT], A] }), WT), 'com {U}'); ok(podeConjurar(cena({ campo: [...terr(3, PL), [0, SW]], mao: [[0, WT], A] }), WT), 'com {B}'); ok(!podeConjurar(cena({ campo: [...terr(2, PL), [0, SW]], mao: [[0, WT], A] }), WT), 'só três terras');
  const t = cena({ campo: [...terr(3, PL), [0, SW]], mao: [[0, WT], A] }); t.turno.ativo = 1; ok(ofertaNoTurnoDele(t).includes(WT), 'no turno do oponente');
});
prova('Waterlogged Teachings', 'a face de terreno (Inundated Archive): joga como terreno, entra virada, {T}: {U} ou {B}', () => {
  const e = cena({ mao: [[0, WT], A] }); face(e, WT); ok(noCampo(e, 0).includes(WT), 'entrou como terreno'); const o = objN(e, 0, WT); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Instant'), 'é terreno, não instantânea'); ok(o.virada, 'entra virada');
  o.virada = false; limpa(e); const ps = manaDe(e, WT); igual(cores(ps), 'UB'); ok(ps.every((p: any) => ['U', 'B'].reduce((s, c) => s + (p[c] || 0), 0) === 1), 'uma mana de uma cor');
});

// ---------- Chandra, Torch of Defiance ----------
const CH = 'Chandra, Torch of Defiance';
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n = CH, j = 0) => objN(e, j, n).marc.loyalty;
const habs = (e: any, n: string) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).map((o: any) => o.k); };
prova('Chandra, Torch of Defiance', 'planeswalker lendária {2}{R}{R}: entra com 4 de lealdade', () => {
  const e = cena({ campo: terr(4, MT), mao: [[0, CH], A] }); joga(e, CH); igual(lo(e), 4); ok(M.dadoDe(e, objN(e, 0, CH)).sub.includes('Chandra'));
  ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, CH], A] }), CH), '3 terras não pagam'); ok(!podeConjurar(cena({ campo: [...terr(1, MT), ...terr(3, PL)], mao: [[0, CH], A] }), CH), 'precisa de {R}{R}');
});
prova('Chandra, Torch of Defiance', '+1: exilo o topo do grimório e posso conjurá-lo; conjurando, não há dano ao oponente', () => {
  const e = cena({ campo: [pw(CH, 4), ...terr(2, MT)], mao: [A] }); noGrim(e, LB); const g = grim(e); meu(e, CH, ou(alvoJ(1), (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1));
  igual(lo(e), 5, '+1'); ok(cemit(e).includes(LB), 'o Bolt exilado foi conjurado e resolveu'); igual(vida(e, 1), 37, '3 do Bolt e nenhum dano extra de 2'); igual(grim(e), g - 1); ok(!exil(e).includes(LB));
});
prova('Chandra, Torch of Defiance', '+1: se eu não conjuro a carta exilada, ela causa 2 de dano a cada oponente (e a carta fica no exílio)', () => {
  const e = cena({ campo: [pw(CH, 4), ...terr(2, MT)], mao: [A] }); noGrim(e, LB); meu(e, CH, nada); igual(lo(e), 5); igual(vida(e, 1), 38, '2 de dano'); ok(exil(e).includes(LB), 'segue no exílio'); ok(!cemit(e).includes(LB));
  const f = cena({ campo: [pw(CH, 4)], mao: [A] }); noGrim(f, MT); meu(f, CH, ou(opJogar)); igual(vida(f, 1), 38, 'terreno não se conjura: sempre 2 de dano'); ok(exil(f).includes(MT));
  const s = cena({ campo: [pw(CH, 4)], mao: [A] }); noGrim(s, HG); meu(s, CH, opJogar); igual(vida(s, 1), 38, 'sem mana não conjura: 2 de dano'); ok(exil(s).includes(HG));
});
reprovada('Chandra, Torch of Defiance', '+1: adiciono {R}{R} e a lealdade sobe 1 (só uma habilidade de lealdade por turno)', 'a mana da Chandra (+1: Add {R}{R}) sai sem pagar o +1: a lealdade fica em 4, não conta como habilidade do turno e a opção "mana" volta a ser oferecida (três cliques dão {R}×6)', () => {
  const e = cena({ campo: [pw(CH, 4)], mao: [A] }); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === CH); ok(k >= 0, 'a mana da Chandra é uma opção'); M.responder(e, k); igual(e.jogs[0].reserva.R, 2, 'RR na reserva');
  igual(lo(e), 5, '+1 ao produzir'); ok(!e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === CH), 'só uma vez por turno');
});
prova('Chandra, Torch of Defiance', '+1: a mana RR existe como fonte de {R}{R}', () => {
  const e = cena({ campo: [pw(CH, 4)], mao: [A] }); e.perg = null!; M.avancar(e); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, CH).id).flatMap((x: any) => x.pacotes);
  ok(ps.some((p: any) => p.R === 2), 'oferece {R}{R}: ' + JSON.stringify(ps)); ok(ps.every((p: any) => p.R === 2 && !p.G && !p.C), 'só {R}{R}');
});
prova('Chandra, Torch of Defiance', '−3: 4 de dano a criatura alvo; lealdade 4 → 1', () => {
  const e = cena({ campo: [pw(CH, 4), [1, HG], [1, 'Serra Angel']], mao: [A] }); const ks = habs(e, CH); ok(ks.length >= 2, 'habilidades oferecidas: ' + ks); meu(e, CH, alvoN(e, 'Serra Angel'), 1); ok(cemit(e, 1).includes('Serra Angel'), '4 de dano mata o Anjo 4/4'); igual(lo(e), 1); ok(noCampo(e, 1).includes(HG));
  const f = cena({ campo: [pw(CH, 4), [1, 'Wall of Omens']], mao: [A] }); const l: string[] = []; meu(f, CH, noAlvo(f, l), 1); ok(!l.includes('j1'), 'só criatura é alvo (nada de jogador): ' + l);
});
prova('Chandra, Torch of Defiance', 'com lealdade 2 o −3 não é oferecido (não dá para pagar); uma habilidade de lealdade por turno; só em velocidade de feitiço', () => {
  const e = cena({ campo: [pw(CH, 2), [1, HG]], mao: [A] }); ok(habs(e, CH).length === 1, 'só o +1 de exilar (o −3 e o −7 não)'); const f = cena({ campo: [pw(CH, 4), [1, HG]], mao: [A] }); meu(f, CH, alvoN(f, HG), 1); ok(habs(f, CH).length === 0, 'só uma por turno');
  const s = cena({ campo: [pw(CH, 4)], mao: [A] }); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === CH), 'não com algo na pilha / turno dele');
});
prova('Chandra, Torch of Defiance', '−3 com lealdade 3 mata a Chandra (vai ao cemitério, lealdade 0) e o dano sai', () => {
  const e = cena({ campo: [pw(CH, 3), [1, HG]], mao: [A] }); meu(e, CH, alvoN(e, HG), 1); ok(cemit(e, 1).includes(HG)); ok(!noCampo(e, 0).includes(CH), 'Chandra sem lealdade vai embora'); ok(cemit(e).includes(CH));
});
prova('Chandra, Torch of Defiance', '−7: emblema "quando eu conjurar uma mágica, 5 de dano a qualquer alvo"; Chandra com 7 vai ao cemitério e o emblema fica', () => {
  const e = cena({ campo: [pw(CH, 7), [1, GB], ...terr(2, MT)], mao: [[0, BW], [0, BW], A] }); ok(habs(e, CH).length === 3, 'com 7 há três habilidades: ' + habs(e, CH)); meu(e, CH, nada, 2); ok(!noCampo(e, 0).includes(CH), 'lealdade 0: some');
  const v = vida(e, 1); joga(e, BW, alvoJ(1)); igual(vida(e, 1), v - 5 - 3, '5 do emblema (qualquer alvo) + 3 do Boltwave'); joga(e, BW, alvoJ(1)); igual(vida(e, 1), v - 16, 'vale a cada mágica');
});
prova('Chandra, Torch of Defiance', 'emblema: o dano pode ir em criatura; mágica do oponente não dispara; sem o −7 não há emblema', () => {
  const e = cena({ campo: [pw(CH, 7), ...terr(2, MT), [1, HG]], mao: [[0, GB], [0, BW], A] }); meu(e, CH, nada, 2); joga(e, BW, alvoN(e, HG)); ok(cemit(e, 1).includes(HG), '5 de dano mata o Gigante');
  const f = cena({ campo: [pw(CH, 6), [1, GB], ...terr(2, MT)], mao: [[0, BW], A] }); ok(habs(f, CH).length === 2, 'lealdade 6: +1 e −3, sem o −7: ' + habs(f, CH)); const v = vida(f, 1); joga(f, BW); igual(vida(f, 1), v - 3, 'sem emblema só os 3 do Boltwave');
});

// ---------- Contagion Clasp ----------
const CK = 'Contagion Clasp';
prova('Contagion Clasp', 'artefato {2}: ao entrar põe um marcador −1/−1 em criatura alvo (de qualquer jogador)', () => {
  const e = cena({ campo: [[1, HG], [0, GB], ...terr(2, W)], mao: [[0, CK], A] }); const l: string[] = []; joga(e, CK, ou(noAlvo(e, l), alvoN(e, HG))); ok(l.includes(HG) && l.includes(GB), 'alvos: ' + l);
  igual(marc(objN(e, 1, HG), '-1/-1'), 1); igual(pt(e, objN(e, 1, HG)), [2, 2], '3/3 vira 2/2'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(noCampo(e, 0).includes(CK));
  const f = cena({ campo: [[1, LE], ...terr(2, W)], mao: [[0, CK], A] }); joga(f, CK); ok(cemit(f, 1).includes(LE), 'elfo 1/1 morre com o marcador'); ok(M.dadoDe(f, objN(f, 0, CK)).tipos.includes('Artifact'));
  const s = cena({ campo: [...terr(2, W)], mao: [[0, CK], A] }); joga(s, CK); ok(noCampo(s, 0).includes(CK), 'sem criatura entra igual');
});
const prolif = (e: any, ...ns: string[]) => { const f = ns.slice(); return (p: any) => { if (p.tipo !== 'proliferar') return -1; const k = p.ops.findIndex((o: any) => o.a === 'proliferar' && f.includes(e.objs[o.id]?.n)); if (k >= 0) { f.splice(f.indexOf(e.objs[p.ops[k].id].n), 1); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
prova('Contagion Clasp', '{4},{T}: prolifera: cada permanente escolhido com marcador ganha mais um do mesmo tipo (só os escolhidos)', () => {
  const e = cena({ campo: [[0, CK], [0, GB], [1, HG], ...terr(4, W)], mao: [A] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; objN(e, 1, HG).marc = { '-1/-1': 1 } as any; limpa(e);
  meu(e, CK, prolif(e, GB)); ok(objN(e, 0, CK).virada, 'virou'); igual(virados(e, W), 4, 'paguei {4}'); igual(marc(objN(e, 0, GB)), 2, 'Urso escolhido'); igual(marc(objN(e, 1, HG), '-1/-1'), 1, 'Gigante não escolhido');
  const f = cena({ campo: [[0, CK], [0, GB], [1, HG], ...terr(4, W)], mao: [A] }); objN(f, 0, GB).marc = { '+1/+1': 1 } as any; objN(f, 1, HG).marc = { '-1/-1': 2 } as any; limpa(f);
  meu(f, CK, prolif(f, GB, HG)); igual(marc(objN(f, 0, GB)), 2); igual(pt(f, objN(f, 0, GB)), [4, 4], 'Urso 2/2 com dois +1/+1');
  ok(cemit(f, 1).includes(HG), 'o do oponente também, se eu quiser: Gigante 3/3 com três −1/−1 morre');
});
prova('Contagion Clasp', 'prolifera lealdade de planeswalker; só oferece quem já tem marcador; custa {4} e virar (sem {4} não ativa; só vira uma vez)', () => {
  const e = cena({ campo: [[0, CK], pw('Jace Beleren', 3), [0, HG], ...terr(4, W)], mao: [A] }); const l: string[] = []; meu(e, CK, ou((p: any) => { if (p.tipo === 'proliferar') l.push(...p.ops.map((o: any) => e.objs[o.id]?.n).filter(Boolean)); return -1; }, prolif(e, 'Jace Beleren')));
  ok(l.includes('Jace Beleren') && !l.includes(HG), 'só quem tem marcador: ' + l); igual(lo(e, 'Jace Beleren'), 4, 'lealdade +1');
  ok(!podeAtivar(cena({ campo: [[0, CK], ...terr(3, W)], mao: [A] }), CK), 'três terras não pagam {4}'); ok(podeAtivar(cena({ campo: [[0, CK], ...terr(4, W)], mao: [A] }), CK));
  const t = cena({ campo: [[0, CK], ...terr(4, W)], mao: [A] }); objN(t, 0, CK).virada = true; limpa(t); ok(!podeAtivar(t, CK), 'virado não ativa');
});

// ---------- Ominous Seas ----------
const OS = 'Ominous Seas';
const compra = (e: any, j: number, n: number) => { e.perg = null!; M.comprar(e, j, n); M.avancar(e); resolveTudo(e); };
prova('Ominous Seas', 'encantamento {1}{U}: cada carta que EU compro põe um marcador de premonição (comprar 3 = 3 marcadores; do oponente não)', () => {
  const s = cena({ campo: terr(2, IS), mao: [[0, OS], A] }); joga(s, OS); ok(noCampo(s, 0).includes(OS)); igual(marc(objN(s, 0, OS), 'foreshadow'), 0);
  const e = cena({ campo: [[0, OS]], mao: [A] }); compra(e, 0, 1); igual(marc(objN(e, 0, OS), 'foreshadow'), 1); compra(e, 0, 3); igual(marc(objN(e, 0, OS), 'foreshadow'), 4, 'uma por carta'); compra(e, 1, 2); igual(marc(objN(e, 0, OS), 'foreshadow'), 4, 'compra do oponente não conta');
});
prova('Ominous Seas', 'tirar oito marcadores: cria um Kraken azul 8/8 (com 7 não ativa; os oito saem e posso repetir com 16)', () => {
  const e = cena({ campo: [[0, OS]], mao: [A] }); objN(e, 0, OS).marc = { foreshadow: 7 } as any; limpa(e); ok(!podeAtivar(e, OS), 'com 7 não ativa');
  const f = cena({ campo: [[0, OS]], mao: [A] }); objN(f, 0, OS).marc = { foreshadow: 8 } as any; limpa(f); ok(podeAtivar(f, OS)); meu(f, OS); const k = fichas(f); igual(k.length, 1); igual(pt(f, k[0]), [8, 8]); ok(subs(f, k[0]).includes('Kraken')); igual(M.coresEntre(f, [k[0]]).join(''), 'U', 'azul'); igual(marc(objN(f, 0, OS), 'foreshadow'), 0, 'os oito saíram'); ok(!podeAtivar(f, OS), 'sem marcadores');
  const g = cena({ campo: [[0, OS]], mao: [A] }); objN(g, 0, OS).marc = { foreshadow: 17 } as any; limpa(g); meu(g, OS); meu(g, OS); igual(fichas(g).length, 2, 'duas vezes'); igual(marc(objN(g, 0, OS), 'foreshadow'), 1); ok(!podeAtivar(g, OS));
});
prova('Ominous Seas', 'a habilidade de tirar marcadores é instantânea (posso criar o Kraken no turno do oponente)', () => {
  const e = cena({ campo: [[0, OS]], mao: [A] }); objN(e, 0, OS).marc = { foreshadow: 8 } as any; oponenteConjura(e, DV, 4); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === OS), 'ativável em resposta, sem restrição de velocidade');
});
prova('Ominous Seas', 'ciclar {2} da mão: paga {2}, descarta, compra uma carta; com outro Ominous Seas no campo, a compra do ciclar conta', () => {
  const e = cena({ campo: [[0, OS], [0, W], [0, W]], mao: [[0, OS], A] }); const m = mao(e); ciclar(e, OS); igual(mao(e), m, 'saiu uma, entrou uma'); ok(cemit(e).includes(OS), 'descartada'); igual(marc(objN(e, 0, OS), 'foreshadow'), 1, 'a compra do ciclar conta');
  const f = cena({ campo: [[0, W]], mao: [[0, OS], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === OS), 'com uma terra não cicla {2}');
});

// ---------- Coiling Oracle ----------
const CO = 'Coiling Oracle';
prova('Coiling Oracle', 'Cobra Elfo Druida 1/1 {G}{U}; ao entrar revelo o topo: terreno vai ao campo', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, CO], A] }); noGrim(e, MT); const g = grim(e), n = noCampo(e, 0).length; joga(e, CO); const c = objN(e, 0, CO); igual(pt(e, c), [1, 1]); ok(['Snake', 'Elf', 'Druid'].every(t => subs(e, c).includes(t)), 'Cobra Elfo Druida');
  ok(noCampo(e, 0).includes(MT), 'Montanha no campo'); igual(noCampo(e, 0).length, n + 2, 'Oráculo + terreno'); igual(grim(e), g - 1); ok(!objN(e, 0, MT).virada, 'entra desvirada'); ok(!naMaoTem(e, MT));
});
prova('Coiling Oracle', 'se não é terreno, vai para a mão (criatura, mágica, qualquer coisa que não seja terreno)', () => {
  for (const n of [LB, HG, SOL]) { const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, CO], A] }); noGrim(e, n); const m = mao(e), g = grim(e); joga(e, CO); ok(naMaoTem(e, n), n + ' na mão'); igual(mao(e), m, 'saiu o Oráculo, entrou a carta'); igual(grim(e), g - 1); ok(!noCampo(e, 0).includes(n)); }
});
prova('Coiling Oracle', 'terreno que entra virado (por seu próprio texto) entra virado; só olha UMA carta e o oponente não é afetado', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, CO], A] }); noGrim(e, 'Hinterland Harbor'); noGrim(e, 'Temple of Epiphany'); const g = grim(e); const o = grim(e, 1); joga(e, CO); ok(noCampo(e, 0).includes('Temple of Epiphany'), 'terreno do topo'); ok(objN(e, 0, 'Temple of Epiphany').virada, 'Templo entra virado'); igual(grim(e), g - 1, 'só uma carta'); igual(grim(e, 1), o);
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, CO], A] }), CO), 'precisa de {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS]], mao: [[0, CO], A] }), CO), 'precisa de {G}');
});
prova('Coiling Oracle', 'sem cartas no grimório não quebra (nada a revelar)', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, CO], A], grimorio: 0 }); joga(e, CO); ok(noCampo(e, 0).includes(CO), 'entrou'); igual(grim(e), 0);
});

// ---------- Butcher of Malakir ----------
const BM = 'Butcher of Malakir';
const nCriat = (e: any, j: number) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.temTipo(e, e.objs[i], 'Creature')).length;
prova('Butcher of Malakir', 'Vampiro Guerreiro 5/4 com voar, {5}{B}{B}', () => {
  const e = cena({ campo: terr(7, SW), mao: [[0, BM], A] }); joga(e, BM); const c = objN(e, 0, BM); igual(pt(e, c), [5, 4]); ok(kw(e, c, 'voar')); ok(['Vampire', 'Warrior'].every(t => subs(e, c).includes(t)));
  ok(!podeConjurar(cena({ campo: terr(6, SW), mao: [[0, BM], A] }), BM), '6 terras não pagam');
});
prova('Butcher of Malakir', 'quando OUTRA criatura minha morre: cada oponente sacrifica uma criatura à escolha dele', () => {
  const e = cena({ campo: [[0, BM], [0, GB], [1, HG], [1, GB]], mao: [A] }); morre(e, objN(e, 0, GB)); igual(nCriat(e, 1), 1, 'o oponente sacrificou uma'); ok(cemit(e, 1).length === 1); igual(nCriat(e, 0), 1, 'minha criatura restante: o Carniceiro');
  morre(e, objN(e, 1, noCampo(e, 1)[0] === HG ? HG : GB)); igual(nCriat(e, 1), 0, 'o oponente que perdeu a sua por conta própria: nada a sacrificar'); igual(nCriat(e, 0), 1, 'o gatilho é só das MINHAS criaturas: eu não sacrifico');
});
prova('Butcher of Malakir', 'quando o próprio Carniceiro morre também dispara; criatura do oponente morrendo não dispara', () => {
  const e = cena({ campo: [[0, BM], [1, HG], [1, GB]], mao: [A] }); morre(e, objN(e, 0, BM)); igual(nCriat(e, 1), 1, 'sacrificou uma'); igual(nCriat(e, 0), 0);
  const f = cena({ campo: [[0, BM], [1, HG], [1, GB]], mao: [A] }); morre(f, objN(f, 1, HG)); igual(nCriat(f, 1), 1, 'morreu uma só, sem sacrifício extra'); ok(noCampo(f, 0).includes(BM));
  const g = cena({ campo: [[0, BM], [1, HG], [1, GB]], mao: [A] }); sai(g, objN(g, 0, BM), 'exilio'); igual(nCriat(g, 1), 2, 'exilar não é morrer: sem gatilho');
});
prova('Butcher of Malakir', 'duas criaturas minhas morrendo juntas: dois gatilhos, dois sacrifícios', () => {
  const e = cena({ campo: [[0, BM], [0, GB], [0, HG], [1, HG], [1, GB], [1, LE]], mao: [A] }); e.perg = null!; M.mover(e, objN(e, 0, GB).id, 'cemiterio'); M.mover(e, objN(e, 0, HG).id, 'cemiterio'); M.avancar(e); resolveTudo(e); igual(nCriat(e, 1), 1, 'três menos dois');
});
prova('Butcher of Malakir', 'com dois oponentes, cada um sacrifica uma criatura', () => {
  const e = cena({ jogs: 3, campo: [[0, BM], [0, GB], [1, HG], [1, GB], [2, HG], [2, GB]], mao: [A] }); morre(e, objN(e, 0, GB)); igual(nCriat(e, 1), 1); igual(nCriat(e, 2), 1);
});

// ---------- Darksteel Forge ----------
const DF = 'Darksteel Forge';
prova('Darksteel Forge', 'artefato {9}; meus artefatos são indestrutíveis (destruir não funciona)', () => {
  const e = cena({ campo: [[0, DF], [0, SOL], [0, 'Mind Stone'], [0, 'Ornithopter'], [0, HG]], mao: [A] }); for (const n of [SOL, 'Mind Stone', 'Ornithopter']) ok(kw(e, objN(e, 0, n), 'indestrutivel'), n + ' indestrutível'); ok(!kw(e, objN(e, 0, HG), 'indestrutivel'), 'criatura não artefato não');
  ok(kw(e, objN(e, 0, DF), 'indestrutivel'), 'a própria Forja é artefato meu');
  const s = cena({ campo: terr(9, W), mao: [[0, DF], A] }); joga(s, DF); ok(noCampo(s, 0).includes(DF)); ok(!podeConjurar(cena({ campo: terr(8, W), mao: [[0, DF], A] }), DF), '8 terras não pagam');
});
prova('Darksteel Forge', 'Naturalize do oponente contra meu Sol Ring (ou a própria Forja) não destrói; sem a Forja destrói (controle)', () => {
  for (const alvo of [SOL, DF]) { const e = cena({ campo: [[0, DF], [0, SOL]], mao: [A] }); oponenteConjura(e, 'Naturalize', 2, FO, alvoN(e, alvo)); resolveTudo(e); ok(noCampo(e, 0).includes(alvo), alvo + ' sobreviveu'); ok(!cemit(e).includes(alvo)); }
  const c = cena({ campo: [[0, SOL]], mao: [A] }); oponenteConjura(c, 'Naturalize', 2, FO, alvoN(c, SOL)); resolveTudo(c); ok(!noCampo(c, 0).includes(SOL), 'sem a Forja o Sol Ring morre'); ok(cemit(c).includes(SOL));
});
prova('Darksteel Forge', 'criatura-artefato é indestrutível: Wrath of God mata o Gigante e deixa o Ornitóptero; dano letal também não mata; exílio e sacrifício ainda levam', () => {
  const e = cena({ campo: [[0, DF], [0, OT], [0, HG], ...terr(4, PL)], mao: [[0, 'Wrath of God'], A] }); joga(e, 'Wrath of God'); ok(!noCampo(e, 0).includes(HG), 'Gigante destruído'); ok(noCampo(e, 0).includes(OT), 'Ornitóptero sobrevive');
  const d = cena({ campo: [[0, DF], [0, OT]], mao: [A] }); objN(d, 0, OT).dano = 5; M.avancar(d); ok(noCampo(d, 0).includes(OT), 'dano 5 em 0/2 indestrutível: fica');
  const x = cena({ campo: [[0, DF], [0, SOL]], mao: [A] }); sai(x, objN(x, 0, SOL), 'exilio'); ok(exil(x).includes(SOL), 'exílio funciona');
  const f = cena({ campo: [[0, SOL], [0, OT]], mao: [[0, 'Wrath of God'], A], }); for (let i = 0; i < 4; i++) f.por(0, PL); joga(f, 'Wrath of God'); ok(!noCampo(f, 0).includes(OT), 'sem a Forja o Ornitóptero morre');
});
prova('Darksteel Forge', 'só os MEUS artefatos: os do oponente seguem destrutíveis; se a Forja sai, voltam a ser destrutíveis', () => {
  const e = cena({ campo: [[0, DF], [1, SOL], [1, OT]], mao: [A] }); ok(!kw(e, objN(e, 1, SOL), 'indestrutivel') && !kw(e, objN(e, 1, OT), 'indestrutivel'), 'do oponente não');
  const f = cena({ campo: [[0, DF], [0, SOL]], mao: [A] }); sai(f, objN(f, 0, DF)); ok(!kw(f, objN(f, 0, SOL), 'indestrutivel'), 'sem a Forja: destrutível');
  const g = cena({ campo: [[0, SOL], [1, DF], [1, SOL]], mao: [A] }); ok(kw(g, objN(g, 1, SOL), 'indestrutivel'), 'a Forja do oponente protege os dele'); ok(!kw(g, objN(g, 0, SOL), 'indestrutivel'), 'e não os meus');
});

// ---------- Goldvein Hydra ----------
const GH = 'Goldvein Hydra';
prova('Goldvein Hydra', 'Hidra {X}{G} 0/0: entra com X marcadores +1/+1; vigilância, atropelar e ímpeto', () => {
  const e = cena({ campo: terr(5, FO), mao: [[0, GH], A] }); joga(e, GH, xis(3)); const h = objN(e, 0, GH); igual(marc(h), 3); igual(pt(e, h), [3, 3]); ok(kw(e, h, 'vigilancia') && kw(e, h, 'atropelar') && kw(e, h, 'pressa'), 'vigilância, atropelar, ímpeto'); ok(subs(e, h).includes('Hydra'));
  igual(virados(e, FO), 4, 'paguei X=3 + {G}');
  const z = cena({ campo: terr(1, FO), mao: [[0, GH], A] }); joga(z, GH, xis(0)); ok(!noCampo(z, 0).includes(GH), 'X=0: 0/0 morre'); ok(cemit(z).includes(GH));
  ok(!podeConjurar(cena({ campo: terr(2, MT), mao: [[0, GH], A] }), GH), 'precisa de {G}');
});
prova('Goldvein Hydra', 'ímpeto de verdade: ataca no turno em que entra e causa dano com atropelar', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, GH], A] }); joga(e, GH, xis(3)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GH)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 37, '3 de dano'); ok(!objN(e, 0, GH).virada, 'vigilância: não virou ao atacar');
});
prova('Goldvein Hydra', 'ao morrer cria Tesouros virados igual ao poder dela', () => {
  const e = cena({ campo: terr(6, FO), mao: [[0, GH], A] }); joga(e, GH, xis(4)); const h = objN(e, 0, GH); morre(e, h); igual(tesouros(e).length, 4, 'poder 4 = 4 Tesouros'); ok(tesouros(e).every((o: any) => o.virada), 'entram virados'); ok(cemit(e).includes(GH));
  const f = cena({ campo: [[0, GH]], mao: [A] }); objN(f, 0, GH).marc = { '+1/+1': 2 } as any; limpa(f); morre(f, objN(f, 0, GH)); igual(tesouros(f).length, 2, 'poder atual na hora: 2');
});
prova('Goldvein Hydra', 'o poder na hora da morte conta (+1/+1 e −1/−1 somam); com poder 0 não cria nada', () => {
  const e = cena({ campo: [[0, GH], [0, GB]], mao: [A] }); objN(e, 0, GH).marc = { '+1/+1': 3, '-1/-1': 1 } as any; limpa(e); igual(M.poder(e, objN(e, 0, GH)), 2); morre(e, objN(e, 0, GH)); igual(tesouros(e).length, 2, 'o poder de 3 − 1 = 2');
  const f = cena({ campo: [[0, GH]], mao: [A] }); ok(M.poder(f, objN(f, 0, GH)) === 0); morre(f, objN(f, 0, GH)); igual(tesouros(f).length, 0);
});

// ---------- The Eternity Elevator ----------
const EE = 'The Eternity Elevator';
prova('The Eternity Elevator', 'artefato Nave lendário {5}: {T}: {C}{C}{C}', () => {
  const e = cena({ campo: [[0, EE]], mao: [A] }); const o = objN(e, 0, EE); ok(M.dadoDe(e, o).super.includes('Legendary') && subs(e, o).includes('Spacecraft')); igual(cores(manaDe(e, EE)), ''); igual(total(manaDe(e, EE), 'C'), 3, 'três incolores');
  ok(podeConjurar(cena({ campo: terr(5, W), mao: [[0, EE], A] }), EE)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, EE], A] }), EE), '4 não pagam');
  const g = cena({ campo: [[0, EE], ...terr(6, W)], mao: [[0, 'Darksteel Forge'], A] }); ok(podeConjurar(g, 'Darksteel Forge'), 'CCC + 6 = 9 paga a Forja'); ok(!podeConjurar(cena({ campo: [[0, EE], ...terr(5, W)], mao: [[0, 'Darksteel Forge'], A] }), 'Darksteel Forge'), 'CCC + 5 = 8 não');
});
prova('The Eternity Elevator', 'estacionar: viro outra criatura minha e ponho marcadores de carga iguais ao poder dela (só como feitiço)', () => {
  const e = cena({ campo: [[0, EE], [0, DM], [0, HG]], mao: [A] }); meu(e, EE, escolhe(e, DM)); igual(marc(objN(e, 0, EE), 'charge'), 6, 'poder do Dreadmaw'); ok(objN(e, 0, DM).virada, 'a criatura virou'); ok(!objN(e, 0, EE).virada, 'o Elevator não vira'); ok(!objN(e, 0, HG).virada);
  meu(e, EE, escolhe(e, HG)); igual(marc(objN(e, 0, EE), 'charge'), 9, 'acumula: 6 + 3');
  const s = cena({ campo: [[0, EE], [0, HG]], mao: [A] }); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === EE), 'estacionar não é instantâneo');
});
prova('The Eternity Elevator', 'estacionar: não vira "outra" a si mesmo; criatura virada ou sem criatura não estaciona', () => {
  const e = cena({ campo: [[0, EE]], mao: [A] }); ok(!podeAtivar(e, EE), 'sem criatura');
  const f = cena({ campo: [[0, EE], [0, HG]], mao: [A] }); objN(f, 0, HG).virada = true; limpa(f); ok(!podeAtivar(f, EE), 'criatura virada não paga');
  const g = cena({ campo: [[0, EE], [0, HG], [0, 'Wall of Omens']], mao: [A] }); const l: string[] = []; meu(g, EE, ou(noAlvo(g, l), veOps(g, l), escolhe(g, 'Wall of Omens'))); igual(marc(objN(g, 0, EE), 'charge'), 0, 'Muralha 0/4 põe zero marcadores'); ok(objN(g, 0, 'Wall of Omens').virada);
});
prova('The Eternity Elevator', 'com 20 ou mais marcadores de carga: {T}: X mana de UMA cor à escolha, X = marcadores; abaixo de 20 só {C}{C}{C}', () => {
  const vinte = (n: number) => { const e = cena({ campo: [[0, EE]], mao: [A] }); objN(e, 0, EE).marc = { charge: n } as any; limpa(e); return e; };
  const e = vinte(20); const ps = manaDe(e, EE); ok(ps.some((p: any) => p.C === 3), 'continua oferecendo CCC'); for (const c of 'WUBRG') ok(ps.some((p: any) => p[c] === 20), 'vinte de ' + c + ': ' + JSON.stringify(ps));
  ok(ps.every((p: any) => Object.entries(p).filter(([k, v]) => k !== 'C' && (v as number) > 0).length <= 1), 'uma cor só');
  const f = vinte(25); ok(manaDe(f, EE).some((p: any) => p.G === 25), 'X = 25'); const g = vinte(19); ok(!manaDe(g, EE).some((p: any) => p.G >= 1), '19: sem mana colorida'); igual(total(manaDe(g, EE), 'C'), 3);
});

// ---------- Delayed Blast Fireball ----------
const DB = 'Delayed Blast Fireball';
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, loga(f)); };
prova('Delayed Blast Fireball', 'instantânea {1}{R}{R}: 2 de dano a cada oponente e a cada criatura dele; as minhas não', () => {
  const e = cena({ campo: [...terr(3, MT), [0, HG], [1, HG], [1, GB], [1, 'Wall of Omens']], mao: [[0, DB], A] }); joga(e, DB); igual(vida(e, 1), 38); igual(vida(e, 0), 40); ok(cemit(e, 1).includes(GB), 'Urso 2/2 morre'); igual(objN(e, 1, HG).dano, 2, '2 de dano no Gigante 3/3'); igual(objN(e, 1, 'Wall of Omens').dano, 2); igual(objN(e, 0, HG).dano, 0, 'a minha não');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(2, PL)], mao: [[0, DB], A] }), DB), 'precisa de {R}{R}'); const t = cena({ campo: terr(3, MT), mao: [[0, DB], A] }); t.turno.ativo = 1; ok(ofertaNoTurnoDele(t).includes(DB), 'instantânea');
});
prova('Delayed Blast Fireball', 'com dois oponentes: 2 a cada um e às criaturas de cada um', () => {
  const e = cena({ jogs: 3, campo: [...terr(3, MT), [1, GB], [2, GB]], mao: [[0, DB], A] }); joga(e, DB); igual(vida(e, 1), 38); igual(vida(e, 2), 38); ok(cemit(e, 1).includes(GB) && cemit(e, 2).includes(GB));
});
prova('Delayed Blast Fireball', 'prever {2} (só no meu turno): exila virada para baixo; no mesmo turno não conjura; depois sai do exílio por {4}{R}{R}', () => {
  const e = cena({ campo: terr(6, MT), mao: [[0, DB], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'prever' && e.objs[o.id].n === DB); ok(exil(e).includes(DB), 'exilada'); igual(virados(e, MT), 2, 'paguei {2}'); ok(!podeConjurar(e, DB), 'no mesmo turno não');
  const s = cena({ campo: terr(1, MT), mao: [[0, DB], A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'prever'), 'sem {2} não prevê');
  const t = cena({ campo: terr(6, MT), mao: [[0, DB], A] }); t.turno.ativo = 1; ofertaNoTurnoDele(t); ok(!t.perg || !t.perg.ops.some((o: any) => o.a === 'prever'), 'só no meu turno');
});
prova('Delayed Blast Fireball', 'conjurada do exílio (prevista): 5 de dano a cada oponente e a cada criatura dele; custo {4}{R}{R}', () => {
  const e = cena({ campo: [...terr(6, MT), [1, HG], [1, 'Serra Angel']], mao: [[0, DB], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'prever' && e.objs[o.id].n === DB);
  proximoMeu(e); e.perg = null!; M.avancar(e); const o: any = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((x: any) => x.n === DB); ok(o, 'segue no exílio'); ok(podeConjurar(e, DB), 'no turno seguinte pode');
  const v = vida(e, 1); conjDe(e, DB, 'exilio'); igual(vida(e, 1), v - 5, '5 de dano'); ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes('Serra Angel'), 'Gigante e Anjo 4/4 morrem'); ok(cemit(e).includes(DB));
  const f = cena({ campo: terr(5, MT), mao: [[0, DB], A] }); M.avancar(f); respE(f, (x: any) => x.a === 'prever' && f.objs[x.id].n === DB); proximoMeu(f); f.perg = null!; M.avancar(f); ok(exil(f).includes(DB)); ok(!podeConjurar(f, DB), 'com 5 terras o custo de prever {4}{R}{R} não fecha');
});

// ---------- Shatterskull Smashing ----------
const SS = 'Shatterskull Smashing';
const SA = 'Serra Angel';
const divide = (e: any, x: number, dois: string[], primeiro = 3) => (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === x); if (p.tipo === 'alvo') return alvos(e, ...dois)(p); if (p.tipo === 'dividir') return p.ops.findIndex((o: any) => o.v === primeiro); return -1; };
prova('Shatterskull Smashing', 'feitiço {X}{R}{R}: X de dano a um só alvo (criatura); planeswalker também é alvo', () => {
  const e = cena({ campo: [...terr(5, MT), [1, HG]], mao: [[0, SS], A] }); joga(e, SS, divide(e, 3, [HG])); ok(cemit(e, 1).includes(HG), '3 de dano no Gigante'); ok(cemit(e).includes(SS), 'o feitiço vai ao cemitério');
  const f = cena({ campo: [...terr(5, MT), pw('Jace Beleren', 3).map((x: any, i: number) => i === 0 ? 1 : x)], mao: [[0, SS], A] }); joga(f, SS, divide(f, 2, ['Jace Beleren'])); igual(lo(f, 'Jace Beleren', 1), 1, '2 de dano tiram 2 de lealdade');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(2, PL)], mao: [[0, SS], A] }), SS), 'precisa de {R}{R}'); const t = cena({ campo: terr(3, MT), mao: [[0, SS], A] }); t.turno.ativo = 1; ok(!ofertaNoTurnoDele(t).includes(SS), 'feitiço, não instantânea');
});
prova('Shatterskull Smashing', 'até dois alvos e o dano é dividido como eu escolho (X=4: 3 no Gigante mata, 1 no Anjo)', () => {
  const e = cena({ campo: [...terr(6, MT), [1, HG], [1, SA]], mao: [[0, SS], A] }); joga(e, SS, divide(e, 4, [HG, SA], 3)); ok(cemit(e, 1).includes(HG), '3 matam o Gigante'); igual(objN(e, 1, SA).dano, 1, '1 no Anjo');
  const f = cena({ campo: [...terr(6, MT), [1, HG], [1, SA]], mao: [[0, SS], A] }); joga(f, SS, divide(f, 4, [HG, SA], 2)); igual(objN(f, 1, HG).dano, 2); igual(objN(f, 1, SA).dano, 2); ok(!cemit(f, 1).includes(HG), '2 de 3: sobrevive');
  const g = cena({ campo: [...terr(6, MT), [1, HG], [1, SA]], mao: [[0, SS], A] }); const l: string[] = []; joga(g, SS, ou(noAlvo(g, l), divide(g, 4, [HG, SA]))); ok(!l.includes('j1') && !l.includes('j0'), 'jogador não é alvo: ' + l);
});
const muralha = (e: any) => { objN(e, 1, 'Wall of Omens').marc = { '+1/+1': 6 } as any; limpa(e); };
prova('Shatterskull Smashing', 'com X menor que 6 o dano é só X (X=5 num alvo de resistência 10: 5 de dano, sobrevive)', () => {
  const e = cena({ campo: [...terr(7, MT), [1, 'Wall of Omens']], mao: [[0, SS], A] }); muralha(e); igual(pt(e, objN(e, 1, 'Wall of Omens')), [6, 10]); joga(e, SS, divide(e, 5, ['Wall of Omens'])); igual(objN(e, 1, 'Wall of Omens').dano, 5, 'só 5');
});
reprovada('Shatterskull Smashing', 'X de 6 ou mais: causa o DOBRO de X de dano, dividido como escolho (X=6: 12 num alvo de resistência 10 mata)', 'o dano fica em X: com X=6 a pergunta de divisão oferece 1 a 5 (total 6, ctx.dano 6) e uma Muralha 6/10 só leva 6 de dano e sobrevive (o ramo "twice X" não vale)', () => {
  const e = cena({ campo: [...terr(8, MT), [1, 'Wall of Omens']], mao: [[0, SS], A] }); muralha(e); joga(e, SS, divide(e, 6, ['Wall of Omens'])); ok(cemit(e, 1).includes('Wall of Omens'), '12 de dano num 6/10 mata');
  const f = cena({ campo: [...terr(8, MT), [1, HG], [1, SA]], mao: [[0, SS], A] }); joga(f, SS, divide(f, 6, [HG, SA], 8)); ok(cemit(f, 1).includes(HG) && cemit(f, 1).includes(SA), 'divido 8 + 4 (12): os dois morrem');
});
const pagaVida = (v: boolean) => (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === (v ? 'pagar' : 'naoPagar')) : -1;
const faceT = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
prova('Shatterskull Smashing', 'face de terreno Shatterskull, the Hammer Pass: pago 3 de vida e entra desvirado; não pago e entra virado; {T}: {R}', () => {
  const e = cena({ mao: [[0, SS], A] }); const v = vida(e, 0); faceT(e, SS, pagaVida(true)); const o = objN(e, 0, SS); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Sorcery'), 'terreno'); ok(!o.virada, 'desvirada'); igual(vida(e, 0), v - 3, '3 de vida'); igual(cores(manaDe(e, SS)), 'R'); igual(total(manaDe(e, SS), 'R'), 1);
  const f = cena({ mao: [[0, SS], A] }); const w = vida(f, 0); faceT(f, SS, pagaVida(false)); ok(objN(f, 0, SS).virada, 'entra virada'); igual(vida(f, 0), w, 'sem perder vida');
});

// ---------- Crystal Vein ----------
const CV = 'Crystal Vein';
prova('Crystal Vein', 'terreno sem tipo básico que entra desvirado; {T}: {C}; {T}, sacrifique: {C}{C}', () => {
  const e = cena({ mao: [[0, CV], A] }); terreno(e, CV); ok(noCampo(e, 0).includes(CV)); ok(!objN(e, 0, CV).virada, 'entra desvirado'); ok(M.temTipo(e, objN(e, 0, CV), 'Land'));
  const ps = manaDe(e, CV); igual(cores(ps), ''); ok(ps.some((p: any) => p.C === 1), '{C} virando'); ok(ps.some((p: any) => p.C === 2), '{C}{C} sacrificando'); ok(ps.every((p: any) => p.C >= 1 && !p.R && !p.G), 'só incolor');
});
prova('Crystal Vein', 'só virar: {C} na reserva e o terreno fica no campo (virado); depois paga uma mágica de {1}', () => {
  const e = cena({ campo: [[0, CV]], mao: [[0, SOL], A] }); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'mana' && e.objs[o.id].n === CV); ok(ops.length >= 1, 'oferece a mana');
  const fonte = M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, CV).id); const k = ops.findIndex((o: any) => fonte.pacotes[o.escolha ?? 0].C === 1); ok(k >= 0, 'pacote de um {C}'); M.responder(e, e.perg.ops.indexOf(ops[k]));
  igual(e.jogs[0].reserva.C, 1, '{C} na reserva'); ok(noCampo(e, 0).includes(CV) && objN(e, 0, CV).virada, 'continua no campo, virado'); conj(e, SOL); resolveTudo(e); ok(noCampo(e, 0).includes(SOL), 'Sol Ring conjurado com a reserva'); ok(noCampo(e, 0).includes(CV), 'o terreno não foi sacrificado');
});
prova('Crystal Vein', 'sacrificar dá {C}{C}: sozinho paga um Mind Stone {2}; o terreno vai ao cemitério', () => {
  const e = cena({ campo: [[0, CV]], mao: [[0, 'Mind Stone'], A] }); ok(podeConjurar(e, 'Mind Stone'), 'um Crystal Vein sozinho paga {2} (sacrificando)');
  M.avancar(e); conj(e, 'Mind Stone'); resolveTudo(e); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone entrou'); ok(cemit(e).includes(CV), 'Crystal Vein sacrificado'); ok(!noCampo(e, 0).includes(CV));
});
prova('Crystal Vein', 'virado já não sacrifica por mana ({T} faz parte do custo); dois terrenos pagam {3} (uma sacrificada)', () => {
  const e = cena({ campo: [[0, CV]], mao: [[0, 'Mind Stone'], A] }); objN(e, 0, CV).virada = true; limpa(e); ok(!podeConjurar(e, 'Mind Stone'), 'virado: sem mana'); igual(manaDe(e, CV).length, 0);
  const f = cena({ campo: [[0, CV], [0, CV]], mao: [[0, 'Cultivator\'s Caravan'], A] }); ok(podeConjurar(f, "Cultivator's Caravan"), 'duas: {C}{C} (sacrifica) + {C} = 3'); const g = cena({ campo: [[0, CV], [0, CV]], mao: [[0, DF], A] }); ok(!podeConjurar(g, DF), 'não paga {9}');
});

// ---------- Reverberate ----------
const RV = 'Reverberate';
const lanca = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); conj(e, n); const { passo, n: t } = e.turno; for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) { const k = loga(f)(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo !== passo || x.turno.n !== t); } ok(e.pilha.length, n + ' na pilha'); };
const respondeCom = (e: any, n: string, f = (_p: any) => -1) => { conj(e, n); resolveTudo(e, loga(f)); };
prova('Reverberate', 'instantânea {R}{R}: copia minha Lightning Bolt na pilha e escolho novo alvo para a cópia (as duas causam 3)', () => {
  const e = cena({ campo: [...terr(3, MT), [1, HG]], mao: [[0, LB], [0, RV], A] }); lanca(e, LB, alvoN(e, HG)); ok(podeConjurar(e, RV), 'com o Bolt na pilha posso copiar');
  respondeCom(e, RV, ou(talvez(true), alvoJ(1))); resolveTudo(e); ok(cemit(e, 1).includes(HG), 'o original mata o Gigante'); igual(vida(e, 1), 37, 'a cópia vai no jogador'); ok(cemit(e).includes(RV) && cemit(e).includes(LB));
});
prova('Reverberate', 'copia feitiço também; "pode": mantendo o alvo, a cópia atinge o mesmo alvo', () => {
  const e = cena({ campo: [...terr(3, MT), [1, SA]], mao: [[0, BW], [0, RV], A] }); lanca(e, BW); respondeCom(e, RV, alvoN(e, BW)); resolveTudo(e); igual(vida(e, 1), 34, 'Boltwave 3 + cópia 3');
  const f = cena({ campo: [...terr(3, MT), [1, HG]], mao: [[0, LB], [0, RV], A] }); lanca(f, LB, alvoN(f, HG)); respondeCom(f, RV, talvez(false)); resolveTudo(f); ok(cemit(f, 1).includes(HG)); igual(vida(f, 1), 40, 'ficou no Gigante');
});
prova('Reverberate', 'só mira instantânea ou feitiço na pilha: criatura na pilha não é alvo; sem mágica na pilha não conjura; custa {R}{R}', () => {
  ok(!podeConjurar(cena({ campo: terr(2, MT), mao: [[0, RV], A] }), RV), 'sem alvo na pilha');
  const e = cena({ campo: terr(3, MT), mao: [[0, RV], [0, LB], A] }); oponenteConjura(e, HG, 4, MT); ok(e.pilha.length, 'criatura do oponente na pilha'); const ofr = e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n); ok(ofr.includes(LB), 'o Bolt é oferecido: ' + ofr); ok(!ofr.includes(RV), 'Reverberate não é oferecido contra criatura');
  const f = cena({ campo: [[0, MT], ...terr(2, PL)], mao: [[0, LB], [0, RV], A] }); oponenteConjura(f, BW, 2, MT); const of2 = f.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => f.objs[o.id].n); ok(of2.includes(LB) && !of2.includes(RV), 'com um só {R} só o Bolt: ' + of2);
  const g = cena({ campo: terr(2, MT), mao: [[0, LB], [0, RV], A] }); oponenteConjura(g, BW, 2, MT); ok(g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === RV), 'com {R}{R} e feitiço na pilha, sim');
});
prova('Reverberate', 'copia a mágica DO OPONENTE (Boltwave dele: 3 em mim; a cópia é minha e fere o dono do original)', () => {
  const e = cena({ campo: terr(2, MT), mao: [[0, RV], A] }); oponenteConjura(e, BW, 2, MT); ok(e.pilha.length, 'a do oponente na pilha'); const v = vida(e, 1);
  respondeCom(e, RV, alvoN(e, BW)); resolveTudo(e); igual(vida(e, 0), 37, 'o original (dele): 3 em mim'); igual(vida(e, 1), v - 3, 'a cópia é minha: "cada oponente" agora é ele');
});

// ---------- Ouroboroid ----------
const OU = 'Ouroboroid';
prova('Ouroboroid', 'Planta Verme 1/3 {2}{G}{G}', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, OU], A] }); joga(e, OU); const o = objN(e, 0, OU); igual(pt(e, o), [1, 3]); ok(['Plant', 'Wurm'].every(t => subs(e, o).includes(t))); ok(!podeConjurar(cena({ campo: [...terr(1, FO), ...terr(3, MT)], mao: [[0, OU], A] }), OU), 'precisa de {G}{G}');
});
const combate = (e: any) => { andaAte(e, 'inicioCombate'); e.perg = null!; M.avancar(e); resolveTudo(e); };
prova('Ouroboroid', 'início do combate no MEU turno: X marcadores +1/+1 em cada criatura minha, X = poder dele (1 no primeiro turno)', () => {
  const e = cena({ campo: [[0, OU], [0, GB], [1, HG]], mao: [A] }); combate(e); igual(marc(objN(e, 0, OU)), 1, 'ele mesmo: poder 1 vira 1 marcador'); igual(marc(objN(e, 0, GB)), 1, 'o Urso também'); igual(marc(objN(e, 1, HG)), 0, 'a do oponente não'); igual(pt(e, objN(e, 0, OU)), [2, 4]); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova('Ouroboroid', 'cresce em progressão: o X é o poder no início do combate (1, depois 2, depois 4: 1, 3, 7 marcadores)', () => {
  const e = cena({ campo: [[0, OU]], mao: [A] }); combate(e); igual(marc(objN(e, 0, OU)), 1); proximoMeu(e); combate(e); igual(marc(objN(e, 0, OU)), 3, 'poder 2: +2 = 3'); proximoMeu(e); combate(e); igual(marc(objN(e, 0, OU)), 7, 'poder 4: +4 = 7');
});
prova('Ouroboroid', 'o X é sempre o poder do Ouroboroid (não o da criatura que recebe) e só dispara no meu turno', () => {
  const e = cena({ campo: [[0, OU], [0, DM]], mao: [A] }); combate(e); igual(marc(objN(e, 0, DM)), 1, 'o Dreadmaw ganha 1 (poder do Ouroboroid, não o dele)'); igual(marc(objN(e, 0, OU)), 1);
  const f = cena({ campo: [[0, OU], [0, GB]], mao: [A] }); f.turno.ativo = 1; f.perg = null!; andaAte(f, 'inicioCombate'); resolveTudo(f); igual(e.turno.ativo, 0); igual(f.turno.ativo, 1, 'é o turno do oponente'); igual(marc(objN(f, 0, OU)), 0, 'turno do oponente: nada'); igual(marc(objN(f, 0, GB)), 0);
});
