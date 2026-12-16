// src/motor/testes/prova/mesa-lote84.test.ts — T69 lote 84: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Fracture a Enter the Enigma).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG84;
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

// ---------- Fracture ----------
const FR = 'Fracture';
prova('Fracture', 'instantânea {W}{B}: destrói artefato alvo (Sol Ring do oponente)', () => {
  const e = cena({ campo: [[0, PL], [0, SW], [1, SOL]], mao: [[0, FR], A] }); joga(e, FR, alvoN(e, SOL));
  ok(!noCampo(e, 1).includes(SOL), 'Sol Ring destruído'); ok(cemit(e, 1).includes(SOL)); ok(cemit(e).includes(FR));
});
prova('Fracture', 'destrói encantamento alvo e planeswalker alvo', () => {
  const e = cena({ campo: [[0, PL], [0, SW], [1, RRi]], mao: [[0, FR], A] }); joga(e, FR, alvoN(e, RRi)); ok(!noCampo(e, 1).includes(RRi), 'encantamento destruído');
  const p = cena({ campo: [[0, PL], [0, SW], [1, LV]], mao: [[0, FR], A] }); joga(p, FR, alvoN(p, LV)); ok(!noCampo(p, 1).includes(LV), 'planeswalker destruído'); ok(cemit(p, 1).includes(LV));
});
prova('Fracture', 'não mira criatura nem terreno (alvos: artefatos, encantamentos e planeswalkers de qualquer lado)', () => {
  const e = cena({ campo: [[0, PL], [0, SW], [1, HG], [1, MV], [1, SOL], [1, RRi], [0, 'Mind Stone']], mao: [[0, FR], A] }); const l: string[] = [];
  joga(e, FR, noAlvo(e, l)); ok(l.includes(SOL) && l.includes(RRi) && l.includes('Mind Stone'), 'artefatos e encantamento (inclusive o meu) são alvos: ' + l); ok(!l.includes(HG) && !l.includes(MV), 'criatura e terreno não são alvos: ' + l);
});
prova('Fracture', 'custo {W}{B}: só branco ou só preto não paga, W+B paga; é instantânea (posso conjurar no turno do oponente)', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], [1, SOL]], mao: [[0, FR], A] }), FR), 'só branco não paga');
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [1, SOL]], mao: [[0, FR], A] }), FR), 'só preto não paga');
  ok(podeConjurar(cena({ campo: [[0, PL], [0, SW], [1, SOL]], mao: [[0, FR], A] }), FR), 'W+B paga');
  const t = cena({ campo: [[0, PL], [0, SW], [1, SOL]], mao: [[0, FR], A] }); t.turno.ativo = 1;
  ok(ofertaNoTurnoDele(t).includes(FR), 'no turno do oponente ainda posso conjurar');
});

// ---------- Archfiend of Ifnir ----------
const AI = 'Archfiend of Ifnir';
prova('Archfiend of Ifnir', '5/4 voador {3}{B}{B}', () => {
  const e = cena({ campo: terr(5, SW), mao: [[0, AI], A] }); joga(e, AI); const c = objN(e, 0, AI); igual(pt(e, c), [5, 4]); ok(kw(e, c, 'voar'));
});
prova('Archfiend of Ifnir', 'quando descarto OUTRA carta: -1/-1 em cada criatura do oponente (a minha não)', () => {
  const e = cena({ campo: [[0, AI], [0, GB], [1, HG], [1, GB]], mao: [[0, LB], A] }); const h = objN(e, 1, HG);
  e.perg = null!; M.descartar(e, 0, [e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === LB)!], { efeito: true }); M.avancar(e); resolveTudo(e);
  ok(cemit(e).includes(LB), 'descartou'); igual(pt(e, h), [2, 2], 'Gigante 3/3 -> 2/2'); igual(marc(h, '-1/-1'), 1); igual(pt(e, objN(e, 0, GB)), [2, 2], 'minha criatura não muda');
  igual(pt(e, objN(e, 1, GB)), [1, 1], 'Urso do oponente 1/1');
});
prova('Archfiend of Ifnir', 'ciclar OUTRA carta (Lonely Sandbar, ciclar {U}) dispara o -1/-1', () => {
  const e = cena({ campo: [[0, AI], [1, HG], [0, IS]], mao: [[0, 'Lonely Sandbar'], A] }); const m = mao(e);
  ciclar(e, 'Lonely Sandbar'); igual(pt(e, objN(e, 1, HG)), [2, 2], 'ciclar outra carta dispara'); igual(mao(e), m, 'ciclou: saiu uma, entrou uma');
});
prova('Archfiend of Ifnir', 'ciclar o próprio Archfiend: paga {2}, descarta, compra e NÃO dispara o próprio gatilho (está fora do campo)', () => {
  const e = cena({ campo: [[1, HG], ...terr(2, SW)], mao: [[0, AI], A] }); const m = mao(e); ciclar(e, AI);
  ok(cemit(e).includes(AI), 'no cemitério'); igual(mao(e), m, 'saiu uma, entrou uma'); igual(pt(e, objN(e, 1, HG)), [3, 3]);
});
prova('Archfiend of Ifnir', 'dois descartes = dois marcadores; contra criaturas de resistência 1 é morte', () => {
  const e = cena({ campo: [[0, AI], [1, GB]], mao: [[0, LB], [0, DV], A] });
  const ids = e.jogs[0].zonas.mao.filter((i: number) => [LB, DV].includes(e.objs[i].n)); e.perg = null!; M.descartar(e, 0, ids, { efeito: true }); M.avancar(e); resolveTudo(e);
  ok(cemit(e, 1).includes(GB), 'Urso 2/2 com dois -1/-1 morre: ' + noCampo(e, 1));
});
prova('Archfiend of Ifnir', 'sem o Archfiend em campo o descarte não afeta ninguém', () => {
  const e = cena({ campo: [[1, HG]], mao: [[0, LB], A] }); e.perg = null!; M.descartar(e, 0, [e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === LB)!], { efeito: true }); M.avancar(e); resolveTudo(e);
  igual(pt(e, objN(e, 1, HG)), [3, 3]);
});

// ---------- Full Throttle ----------
const FT = 'Full Throttle';
prova('Full Throttle', 'três combates no turno: a criatura desvira no início de cada combate e causa dano 3 vezes (Urso 2/2: 6)', () => {
  const e = cena({ campo: [...terr(6, MV), [0, GB]], mao: [[0, FT], A] }); objN(e, 0, GB).doente = false; const v0 = vida(e, 1);
  joga(e, FT); ok(cemit(e).includes(FT));
  for (let k = 0; k < 3; k++) { ate(e, 'atacar'); ok(!objN(e, 0, GB).virada, 'desvirada para atacar no combate ' + (k + 1)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); igual(vida(e, 1), v0 - 2 * (k + 1), 'combate ' + (k + 1)); }
  igual(e.turno.passo === 'atacantes', false, 'depois do terceiro não há quarto ataque: ' + e.turno.passo);
});
prova('Full Throttle', 'sem a mágica há um só combate (controle)', () => {
  const e = cena({ campo: [...terr(6, MV), [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; const v0 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), v0 - 2);
  ok(virados(e, GB) === 1, 'sem a mágica o Urso fica virado');
});

// ---------- Duelist's Heritage ----------
const DH = "Duelist's Heritage";
prova("Duelist's Heritage", 'quando uma ou mais criaturas atacam, posso dar dupla pancada a uma atacante alvo até o fim do turno', () => {
  const e = cena({ campo: [...terr(3, PL), [0, DH], [0, GB]], mao: [A] }); const u = objN(e, 0, GB); u.doente = false; const v0 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(talvez(true), alvoN(e, GB)));
  igual(vida(e, 1), v0 - 4, 'dupla pancada: 2+2');
});
prova("Duelist's Heritage", 'é opcional ("pode"): recusando, só um golpe', () => {
  const e = cena({ campo: [...terr(3, PL), [0, DH], [0, GB]], mao: [A] }); const u = objN(e, 0, GB); u.doente = false; const v0 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(talvez(false), nada));
  igual(vida(e, 1), v0 - 2, 'sem dupla pancada');
});
prova("Duelist's Heritage", 'o gatilho é um só por combate de atacantes: com duas atacantes só uma ganha dupla pancada (alvo)', () => {
  const e = cena({ campo: [...terr(3, PL), [0, DH], [0, GB], [0, HG]], mao: [A] }); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false; const v0 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(talvez(true), alvoN(e, HG)));
  igual(vida(e, 1), v0 - (2 + 6), 'Gigante 3 duas vezes + Urso 2 uma vez = 8');
});

// ---------- Valakut, the Molten Pinnacle ----------
const VK = 'Valakut, the Molten Pinnacle';
prova('Valakut, the Molten Pinnacle', 'entra virado; vira por {R}', () => {
  const e = cena({ campo: [], mao: [[0, VK], A] }); terreno(e, VK); const v = objN(e, 0, VK); ok(v.virada, 'entrou virado');
  const f = cena({ campo: [[0, VK]], mao: [A] }); igual(cores(manaDe(f, VK)), 'R'); ok(total(manaDe(f, VK), 'R') === 1);
});
prova('Valakut, the Molten Pinnacle', 'Montanha entrando com cinco OUTRAS Montanhas: posso causar 3 de dano a qualquer alvo (criatura)', () => {
  const e = cena({ campo: [[0, VK], ...terr(5, MV), [1, HG]], mao: [[0, MV], A] }); terreno(e, MV, alvoN(e, HG));
  ok(cemit(e, 1).includes(HG), 'Gigante 3/3 morreu: ' + noCampo(e, 1));
});
prova('Valakut, the Molten Pinnacle', 'o dano de 3 pode mirar um jogador', () => {
  const e = cena({ campo: [[0, VK], ...terr(5, MV)], mao: [[0, MV], A] }); const v0 = vida(e, 1); terreno(e, MV, alvoJ(1)); igual(vida(e, 1), v0 - 3);
});
prova('Valakut, the Molten Pinnacle', 'só com quatro outras Montanhas (cinco no total) nada acontece; o Valakut não conta como Montanha', () => {
  const e = cena({ campo: [[0, VK], ...terr(4, MV), [1, HG]], mao: [[0, MV], A] }); const v0 = vida(e, 1); terreno(e, MV, alvoN(e, HG));
  ok(!cemit(e, 1).includes(HG), 'sem gatilho'); igual(vida(e, 1), v0);
  const f = cena({ campo: [[0, VK], ...terr(5, MV), [1, HG]], mao: [[0, VK], A] }); terreno(f, VK, alvoN(f, HG)); ok(!cemit(f, 1).includes(HG), 'o 2º Valakut não é Montanha: não dispara');
});
prova('Valakut, the Molten Pinnacle', 'é opcional (pode): recusando, sem dano', () => {
  const e = cena({ campo: [[0, VK], ...terr(5, MV), [1, HG]], mao: [[0, MV], A] }); const v0 = vida(e, 1); terreno(e, MV, ou(talvez(false), nada)); ok(!cemit(e, 1).includes(HG)); igual(vida(e, 1), v0);
});
prova('Valakut, the Molten Pinnacle', 'terreno não-básico com tipo Montanha (Stomping Ground) também dispara; Montanha do oponente não', () => {
  const e = cena({ campo: [[0, VK], ...terr(5, MV), [1, HG]], mao: [[0, 'Stomping Ground'], A] }); terreno(e, 'Stomping Ground', ou(alvoN(e, HG), talvez(true), nada)); ok(cemit(e, 1).includes(HG), 'Stomping Ground é Montanha');
  const f = cena({ campo: [[0, VK], ...terr(5, MV), [1, HG]], mao: [A] }); entra(f, MV, 1, alvoN(f, HG)); ok(!cemit(f, 1).includes(HG) && vida(f, 0) === 40, 'a Montanha do oponente não dispara');
});
prova('Valakut, the Molten Pinnacle', 'sem o Valakut em campo nada dispara (controle)', () => {
  const e = cena({ campo: [...terr(5, MV), [1, HG]], mao: [[0, MV], A] }); terreno(e, MV, alvoN(e, HG)); ok(!cemit(e, 1).includes(HG));
});

// ---------- Kambal, Consul of Allocation ----------
const KC = 'Kambal, Consul of Allocation';
prova('Kambal, Consul of Allocation', '2/3 lendária {1}{W}{B}', () => {
  const e = cena({ campo: [[0, PL], [0, SW], [0, W]], mao: [[0, KC], A] }); joga(e, KC); igual(pt(e, objN(e, 0, KC)), [2, 3]);
});
prova('Kambal, Consul of Allocation', 'oponente conjura mágica não-criatura: ele perde 2 e eu ganho 2', () => {
  const e = cena({ campo: [[0, KC], [0, W]], mao: [A] }); const v0 = vida(e, 1), m0 = vida(e, 0); oponenteConjura(e, DV, 3);
  igual(vida(e, 1), v0 - 2, 'oponente perde 2'); igual(vida(e, 0), m0 + 2, 'eu ganho 2');
});
prova('Kambal, Consul of Allocation', 'conjura de criatura do oponente não dispara', () => {
  const e = cena({ campo: [[0, KC], [0, W]], mao: [A] }); const v0 = vida(e, 1), m0 = vida(e, 0); oponenteConjura(e, HG, 4, MV);
  igual(vida(e, 1), v0); igual(vida(e, 0), m0);
});
prova('Kambal, Consul of Allocation', 'minha própria mágica não-criatura não dispara; terreno (não é mágica) do oponente também não', () => {
  const e = cena({ campo: [[0, KC], ...terr(3, IS)], mao: [[0, DV], A] }); const v0 = vida(e, 1), m0 = vida(e, 0); joga(e, DV);
  igual(vida(e, 1), v0); igual(vida(e, 0), m0);
  const f = cena({ campo: [[0, KC]], mao: [A] }); f.por(1, MV, { zona: 'mao' }); f.turno.ativo = 1; f.turno.feito = false; M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); resolveTudo(f);
  igual(vida(f, 1), 40); igual(vida(f, 0), 40);
});
prova('Kambal, Consul of Allocation', 'cada mágica conta: duas mágicas não-criatura = 4 de dreno', () => {
  const e = cena({ campo: [[0, KC], [0, W]], mao: [A] }); const v0 = vida(e, 1); oponenteConjura(e, DV, 3); oponenteConjura(e, DV, 3); igual(vida(e, 1), v0 - 4);
});
prova('Kambal, Consul of Allocation', 'sem Kambal em campo o dreno não acontece (controle)', () => {
  const e = cena({ campo: [[0, W]], mao: [A] }); const v0 = vida(e, 1); oponenteConjura(e, DV, 3); igual(vida(e, 1), v0);
});

// ---------- Explosive Vegetation ----------
const EV = 'Explosive Vegetation';
prova('Explosive Vegetation', 'feitiço {3}{G}: busco até dois terrenos básicos e ponho VIRADOS no campo (Forest e Mountain; Command Tower não é básico)', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, EV], A] }); noGrim(e, 'Command Tower'); noGrim(e, MV); noGrim(e, FO); const l: string[] = []; const g0 = grim(e), c0 = e.campo.length;
  joga(e, EV, ou(veOps(e, l), escolhe(e, FO, MV)));
  ok(!l.includes('Command Tower'), 'terreno não básico não é opção: ' + [...new Set(l)]); ok(l.includes(FO) && l.includes(MV));
  igual(e.campo.length, c0 + 2, 'dois terrenos entraram (a mágica saiu do campo)'); igual(grim(e), g0 - 2);
  ok(l.length > 0, 'a busca ofereceu opções');
});
prova('Explosive Vegetation', 'os dois entram virados; os que eu já tinha ficam como estavam', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, EV], A] }); noGrim(e, MV); noGrim(e, MV);
  joga(e, EV, escolhe(e, MV)); igual(conta(e, MV), 2, 'duas Montanhas'); igual(virados(e, MV), 2, 'entraram viradas');
  ok(cemit(e).includes(EV));
});
prova('Explosive Vegetation', '"até dois": posso buscar só um, ou nenhum', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, EV], A] }); noGrim(e, MV); noGrim(e, MV);
  let k = 0; joga(e, EV, (p: any) => { if (['acao', 'alvo', 'talvez', 'modo'].includes(p.tipo)) return -1; if (k++ === 0) { const i = p.ops.findIndex((o: any) => e.objs[o.id]?.n === MV); if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(conta(e, MV), 1, 'só uma Montanha');
  const f = cena({ campo: terr(4, FO), mao: [[0, EV], A] }); noGrim(f, MV); joga(f, EV, nada); igual(conta(f, MV), 0, 'nenhum');
});
prova('Explosive Vegetation', 'Wastes (terreno básico) também pode ser buscado; só dois, nunca três', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, EV], A] }); noGrim(e, MV); noGrim(e, MV); noGrim(e, MV);
  joga(e, EV, escolhe(e, MV)); igual(conta(e, MV), 2, 'no máximo dois');
});

// ---------- Astral Cornucopia ----------
const AC = 'Astral Cornucopia';
prova('Astral Cornucopia', 'custa {X}{X}{X}: com X = 2 pago seis e entra com dois marcadores de carga', () => {
  const e = cena({ campo: terr(6, W), mao: [[0, AC], A] }); joga(e, AC, xis(2)); const c = objN(e, 0, AC); igual(marc(c, 'charge'), 2, JSON.stringify(c.marc)); igual(virados(e, W), 6, 'seis terrenos gastos');
});
prova('Astral Cornucopia', 'X = 2 não é pagável com cinco terrenos (precisa de 3X)', () => {
  const e = cena({ campo: terr(5, W), mao: [[0, AC], A] }); const l: number[] = [];
  joga(e, AC, (p: any) => { if (p.tipo === 'x') { l.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 1); } return -1; });
  ok(!l.includes(2) && l.includes(1), 'X máximo 1 com cinco: ' + l); igual(marc(objN(e, 0, AC), 'charge'), 1);
});
prova('Astral Cornucopia', 'vira: escolho uma cor e recebo um mana dela por marcador (X = 2 → dois de cada cor possível)', () => {
  const e = cena({ campo: terr(6, W), mao: [[0, AC], A] }); joga(e, AC, xis(2)); const ps = manaDe(e, AC);
  for (const c of 'WUBRG') ok(total(ps, c) === 2, 'cor ' + c + ': ' + JSON.stringify(ps)); ok(ps.every((p: any) => !p.C), 'incolor não é cor: ' + JSON.stringify(ps));
});
prova('Astral Cornucopia', 'X = 1 dá só um mana; X = 3 dá três', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, AC], A] }); joga(e, AC, xis(1)); ok(total(manaDe(e, AC), 'G') === 1);
  const f = cena({ campo: terr(9, W), mao: [[0, AC], A] }); joga(f, AC, xis(3)); ok(total(manaDe(f, AC), 'R') === 3, JSON.stringify(manaDe(f, AC)));
});
prova('Astral Cornucopia', 'o mana colorido paga mágicas: GG paga Grizzly Bears {1}{G}; dois mana não pagam Serra Angel {3}{W}{W}', () => {
  const f = cena({ campo: terr(6, W), mao: [[0, AC], A] }); joga(f, AC, xis(2)); f.por(0, GB, { zona: 'mao' }); ok(conjuraveis(f).includes(GB), 'GG paga Urso {1}{G}');
  const g = cena({ campo: terr(6, W), mao: [[0, AC], A] }); joga(g, AC, xis(2)); g.por(0, 'Mind Stone', { zona: 'mao' }); ok(conjuraveis(g).includes('Mind Stone'), 'dois mana pagam Mind Stone {2}');
  const h = cena({ campo: terr(6, W), mao: [[0, AC], A] }); joga(h, AC, xis(2)); h.por(0, 'Serra Angel', { zona: 'mao' }); ok(!conjuraveis(h).includes('Serra Angel'), 'dois mana de uma cor só não pagam {3}{W}{W}');
});

// ---------- Dakmor Salvage ----------
const DS = 'Dakmor Salvage';
const dragaSe = (v: boolean) => (p: any) => p.tipo === 'dragar' ? p.ops.findIndex((o: any) => o.a === (v ? 'dragar' : 'comprar')) : -1;
const ateMeuCompra = (e: any, f: (p: any) => number) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };
prova('Dakmor Salvage', 'entra virado e vira por {B}', () => {
  const e = cena({ campo: [], mao: [[0, DS], A] }); terreno(e, DS); ok(objN(e, 0, DS).virada, 'entrou virado');
  const f = cena({ campo: [[0, DS]], mao: [A] }); igual(cores(manaDe(f, DS)), 'B'); igual(total(manaDe(f, DS), 'B'), 1);
});
prova('Dakmor Salvage', 'dragar 2: no lugar da compra do turno, tritura duas cartas e a Salvage volta à mão do cemitério', () => {
  const e = cena({ campo: [], mao: [A] }); noCemit(e, DS); e.perg = null!; M.avancar(e); const g0 = grim(e), m0 = mao(e);
  ateMeuCompra(e, dragaSe(true)); ok(naMaoTem(e, DS), 'Salvage na mão'); ok(!cemit(e).includes(DS)); igual(cemit(e).filter((n: string) => n === W).length, 2, 'triturei duas');
  igual(grim(e), g0 - 2); igual(mao(e), m0 + 1, 'só a Salvage entrou: a compra foi substituída');
});
prova('Dakmor Salvage', 'dragar é opcional: comprando de verdade a Salvage fica no cemitério', () => {
  const e = cena({ campo: [], mao: [A] }); noCemit(e, DS); e.perg = null!; M.avancar(e); const g0 = grim(e), m0 = mao(e);
  ateMeuCompra(e, dragaSe(false)); ok(cemit(e).includes(DS), 'ficou no cemitério'); ok(!naMaoTem(e, DS)); igual(grim(e), g0 - 1); igual(mao(e), m0 + 1);
});
prova('Dakmor Salvage', 'só dá para dragar com pelo menos duas cartas no grimório', () => {
  const e = cena({ campo: [], mao: [A] }); noCemit(e, DS); e.jogs[0].zonas.grimorio.splice(1); e.perg = null!; M.avancar(e); let viu = false;
  ateMeuCompra(e, (p: any) => { if (p.tipo === 'dragar') viu = true; return -1; }); ok(!viu, 'sem oferta de dragar com 1 carta');
  const f = cena({ campo: [], mao: [A] }); noCemit(f, DS); f.jogs[0].zonas.grimorio.splice(2); f.perg = null!; M.avancar(f); let v2 = false;
  ateMeuCompra(f, (p: any) => { if (p.tipo === 'dragar') v2 = true; return -1; }); ok(v2, 'com 2 cartas oferece');
});
prova('Dakmor Salvage', 'também vale para compra por mágica (Divination): troco só uma das duas compras', () => {
  const e = cena({ campo: terr(3, IS), mao: [[0, DV], A] }); noCemit(e, DS); const g0 = grim(e), m0 = mao(e);
  let usou = false; joga(e, DV, (p: any) => { if (p.tipo === 'dragar' && !usou) { usou = true; return p.ops.findIndex((o: any) => o.a === 'dragar'); } return p.tipo === 'dragar' ? p.ops.findIndex((o: any) => o.a === 'comprar') : -1; });
  ok(usou, 'ofereceu dragar'); ok(naMaoTem(e, DS)); igual(mao(e), m0 - 1 + 2, 'Divination saiu; entraram a Salvage e uma compra'); igual(grim(e), g0 - 3, 'dois triturados + uma comprada');
});
prova('Dakmor Salvage', 'na mão ou no campo ela não oferece dragar (só do cemitério)', () => {
  const e = cena({ campo: [[0, DS]], mao: [[0, DS], A] }); e.perg = null!; M.avancar(e); let viu = false; ateMeuCompra(e, (p: any) => { if (p.tipo === 'dragar') viu = true; return -1; }); ok(!viu);
});

// ---------- Defense of the Heart ----------
const DF = 'Defense of the Heart', LEs = 'Llanowar Elves';
prova('Defense of the Heart', 'na minha manutenção, com 3+ criaturas do oponente: sacrifica, busca até duas criaturas e põe no campo', () => {
  const e = cena({ campo: [[0, DF], [1, LEs], [1, LEs], [1, LEs]], mao: [A] }); noGrim(e, HG); noGrim(e, SP); noGrim(e, LB); const l: string[] = []; const g0 = grim(e);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'manutenção dele'); ok(noCampo(e, 0).includes(DF), 'na manutenção do OPONENTE nada acontece');
  andaAte(e, 'principal1'); andaAte(e, 'manutencao', ou(veOps(e, l), escolhe(e, HG, SP))); andaAte(e, 'principal1', escolhe(e, HG, SP));
  ok(!noCampo(e, 0).includes(DF), 'sacrificado: ' + noCampo(e, 0)); ok(cemit(e).includes(DF)); ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(SP), 'as duas criaturas entraram: ' + noCampo(e, 0));
  ok(!l.includes(LB), 'só criaturas são opções: ' + [...new Set(l)]); igual(grim(e), g0 - 3, 'duas buscadas + a minha compra do turno');
  ok(!objN(e, 0, HG).virada, 'entram desviradas (não diz "virada")');
});
prova('Defense of the Heart', 'com só duas criaturas do oponente o gatilho não acontece (condição "se")', () => {
  const e = cena({ campo: [[0, DF], [1, LEs], [1, LEs]], mao: [A] }); noGrim(e, HG); proximoMeu(e, escolhe(e, HG));
  ok(noCampo(e, 0).includes(DF), 'continua em campo'); ok(!noCampo(e, 0).includes(HG)); 
});
prova('Defense of the Heart', 'criaturas minhas não contam: três criaturas só minhas não dispara', () => {
  const e = cena({ campo: [[0, DF], [0, LEs], [0, LEs], [0, LEs], [1, LEs]], mao: [A] }); noGrim(e, HG); proximoMeu(e, escolhe(e, HG)); ok(noCampo(e, 0).includes(DF)); ok(!noCampo(e, 0).includes(HG));
});
prova('Defense of the Heart', '"até duas": posso buscar só uma', () => {
  const e = cena({ campo: [[0, DF], [1, LEs], [1, LEs], [1, LEs]], mao: [A] }); noGrim(e, HG); noGrim(e, SP); let k = 0;
  proximoMeu(e, (p: any) => { if (p.tipo !== 'buscar') return -1; if (k++ === 0) { const i = p.ops.findIndex((o: any) => e.objs[o.id]?.n === HG); if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'nenhum'); });
  ok(noCampo(e, 0).includes(HG) && !noCampo(e, 0).includes(SP), 'só o Gigante: ' + noCampo(e, 0));
});

// ---------- Undying Malice ----------
const UM = 'Undying Malice';
prova('Undying Malice', 'instantânea {B}: até o fim do turno a criatura alvo, quando morrer, volta VIRADA com um marcador +1/+1', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, UM], A] }); joga(e, UM, alvoN(e, GB)); morre(e, objN(e, 0, GB));
  const u = objN(e, 0, GB); ok(u, 'voltou ao campo'); ok(u.virada, 'voltou virada'); igual(marc(u), 1, 'um +1/+1'); igual(pt(e, u), [3, 3]); ok(!cemit(e).includes(GB), 'saiu do cemitério');
});
prova('Undying Malice', 'serve em criatura do oponente (volta sob o controle do dono); a escolha do alvo inclui qualquer criatura', () => {
  const e = cena({ campo: [[0, SW], [1, HG], [0, GB]], mao: [[0, UM], A] }); const l: string[] = []; joga(e, UM, noAlvo(e, l)); ok(l.includes(HG) && l.includes(GB), 'ambas são alvos: ' + l);
  const f = cena({ campo: [[0, SW], [1, HG]], mao: [[0, UM], A] }); joga(f, UM, alvoN(f, HG)); morre(f, objN(f, 1, HG)); const h = objN(f, 1, HG); ok(h && h.virada, 'voltou do lado do dono, virado'); igual(pt(f, h), [4, 4]);
});
prova('Undying Malice', 'a concessão vale só uma morte: depois que volta, morrer de novo é definitivo', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, UM], A] }); joga(e, UM, alvoN(e, GB)); morre(e, objN(e, 0, GB)); morre(e, objN(e, 0, GB));
  ok(!noCampo(e, 0).includes(GB), 'não volta a segunda vez'); ok(cemit(e).includes(GB));
});
prova('Undying Malice', 'só até o fim do turno: no turno seguinte a criatura morre de vez', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, UM], A] }); joga(e, UM, alvoN(e, GB)); proximoMeu(e); morre(e, objN(e, 0, GB));
  ok(!noCampo(e, 0).includes(GB), 'não volta'); ok(cemit(e).includes(GB));
});
prova('Undying Malice', 'sem a mágica a criatura que morre fica no cemitério (controle); o marcador soma ao que já havia', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [A] }); morre(e, objN(e, 0, GB)); ok(!noCampo(e, 0).includes(GB));
  const f = cena({ campo: [[0, SW], [0, GB]], mao: [[0, UM], A] }); objN(f, 0, GB).marc = { '+1/+1': 2 } as any; joga(f, UM, alvoN(f, GB)); morre(f, objN(f, 0, GB)); igual(marc(objN(f, 0, GB)), 1, 'volta como objeto novo: um marcador');
});

// ---------- Haliya, Guided by Light ----------
const HL = 'Haliya, Guided by Light';
prova('Haliya, Guided by Light', '3/3 lendária; entrando ganho 1 de vida', () => {
  const e = cena({ campo: terr(3, PL), mao: [[0, HL], A] }); const v0 = vida(e, 0); joga(e, HL); igual(pt(e, objN(e, 0, HL)), [3, 3]); igual(vida(e, 0), v0 + 1, 'ganhei 1');
});
prova('Haliya, Guided by Light', 'outra criatura minha entrando: +1 de vida; artefato meu entrando: +1', () => {
  const e = cena({ campo: [[0, HL]], mao: [A] }); const v0 = vida(e, 0); entra(e, GB); igual(vida(e, 0), v0 + 1, 'criatura'); entra(e, SOL); igual(vida(e, 0), v0 + 2, 'artefato');
});
prova('Haliya, Guided by Light', 'criatura/artefato do OPONENTE entrando não dá vida; encantamento meu também não', () => {
  const e = cena({ campo: [[0, HL]], mao: [A] }); const v0 = vida(e, 0); entra(e, HG, 1); entra(e, SOL, 1); entra(e, RRi); igual(vida(e, 0), v0);
});
prova('Haliya, Guided by Light', 'artefato-criatura entrando conta uma vez só (Ornithopter: +1, não +2)', () => {
  const e = cena({ campo: [[0, HL]], mao: [A] }); const v0 = vida(e, 0); entra(e, 'Ornithopter'); igual(vida(e, 0), v0 + 1);
});
prova('Haliya, Guided by Light', 'no meu final: compro se ganhei 3 ou mais de vida no turno (3 entradas = 3 de vida → compro)', () => {
  const e = cena({ campo: [[0, HL]], mao: [A] }); entra(e, GB); entra(e, SOL); entra(e, LE); const m0 = mao(e); andaAte(e, 'principal2'); andaAte(e, 'final'); andaAte(e, 'limpeza'); igual(mao(e), m0 + 1, 'comprei');
});
prova('Haliya, Guided by Light', 'com só 2 de vida ganha no turno, não compro; vida de outra fonte também conta (1 de Haliya + 2 de ganho)', () => {
  const e = cena({ campo: [[0, HL]], mao: [A] }); entra(e, GB); entra(e, SOL); const m0 = mao(e); andaAte(e, 'principal2'); andaAte(e, 'final'); andaAte(e, 'limpeza'); igual(mao(e), m0, 'só 2: não comprei');
  const f = cena({ campo: [[0, HL]], mao: [A] }); entra(f, GB); f.perg = null!; M.ganharVida(f, 0, 2); M.avancar(f); resolveTudo(f); const n0 = mao(f); andaAte(f, 'principal2'); andaAte(f, 'final'); andaAte(f, 'limpeza'); igual(mao(f), n0 + 1, '1 + 2 = 3: comprei');
});
prova('Haliya, Guided by Light', 'a compra é só no MEU final: ganhar 3 de vida e chegar ao final do OPONENTE não compra', () => {
  const e = cena({ campo: [[0, HL]], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null!; M.ganharVida(e, 0, 3); M.avancar(e); resolveTudo(e); const m0 = mao(e);
  andaAte(e, 'final'); igual(e.turno.ativo, 1); andaAte(e, 'limpeza'); igual(mao(e), m0, 'no final do oponente não compro');
});
prova('Haliya, Guided by Light', 'dobra {W}: conjurada por W entra, ganho 1; no próximo final ela é exilada e posso conjurá-la do exílio depois', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, HL], A] }); const v0 = vida(e, 0); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HL); resolveTudo(e);
  ok(noCampo(e, 0).includes(HL), 'entrou por {W}'); igual(vida(e, 0), v0 + 1);
  andaAte(e, 'final'); andaAte(e, 'limpeza'); ok(naZona(e, 0, 'exilio').includes(HL), 'exilada no final: ' + e.turno.passo + ' ' + noCampo(e, 0)); ok(!noCampo(e, 0).includes(HL));
});
prova('Haliya, Guided by Light', 'depois de exilada pela dobra, posso conjurá-la do exílio em um turno posterior', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, HL], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HL); resolveTudo(e);
  proximoMeu(e); ok(naZona(e, 0, 'exilio').includes(HL), 'no exílio'); e.por(0, PL); e.por(0, PL); e.perg = null!; M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HL), 'conjurável do exílio: ' + JSON.stringify(e.perg.ops.slice(0, 5)));
});

const modoDobra = (dobra: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.dobra === dobra) : -1;
prova('Haliya, Guided by Light', 'com mana de sobra, conjurar pergunta a forma: custo cheio {2}{W} (ela fica) ou dobra {W} (exilada no final)', () => {
  const cheio = cena({ campo: terr(3, PL), mao: [[0, HL], A] }); const ps: string[] = []; M.avancar(cheio); conj(cheio, HL); resolveTudo(cheio, (p: any) => { if (p.tipo === 'opcao') ps.push(JSON.stringify(p.ops)); return modoDobra(false)(p); });
  ok(ps.length === 1 && ps[0].includes('dobra'), 'pergunta da forma: ' + ps); igual(virados(cheio, PL), 3, 'custo cheio gasta os três terrenos'); andaAte(cheio, 'limpeza'); ok(noCampo(cheio, 0).includes(HL), 'pelo custo cheio fica em campo');
  const dobra = cena({ campo: terr(3, PL), mao: [[0, HL], A] }); M.avancar(dobra); conj(dobra, HL); resolveTudo(dobra, modoDobra(true)); igual(virados(dobra, PL), 1, 'dobra gasta só {W}'); ok(noCampo(dobra, 0).includes(HL));
  andaAte(dobra, 'limpeza'); ok(!noCampo(dobra, 0).includes(HL) && naZona(dobra, 0, 'exilio').includes(HL), 'exilada no final: ' + noCampo(dobra, 0));
});

// ---------- Maestros Theater ----------
const MTh = 'Maestros Theater';
prova('Maestros Theater', 'entra e é sacrificado; busco Island/Swamp/Mountain básico, virado, e ganho 1 de vida', () => {
  const e = cena({ campo: [], mao: [[0, MTh], A] }); noGrim(e, FO); noGrim(e, PL); noGrim(e, SW); noGrim(e, 'Command Tower'); const l: string[] = []; const v0 = vida(e, 0), g0 = grim(e);
  terreno(e, MTh, ou(veOps(e, l), escolhe(e, SW)));
  ok(cemit(e).includes(MTh), 'sacrificado'); ok(!noCampo(e, 0).includes(MTh)); ok(noCampo(e, 0).includes(SW), 'Swamp no campo'); igual(virados(e, SW), 1, 'virado'); igual(vida(e, 0), v0 + 1); igual(grim(e), g0 - 1);
  ok(!l.includes(FO) && !l.includes(PL) && !l.includes('Command Tower') && !l.includes(W), 'só Island/Swamp/Mountain básicos: ' + [...new Set(l)]);
});
prova('Maestros Theater', 'posso buscar Island ou Mountain também', () => {
  const e = cena({ campo: [], mao: [[0, MTh], A] }); noGrim(e, IS); noGrim(e, MV); const l: string[] = [];
  terreno(e, MTh, ou(veOps(e, l), escolhe(e, MV))); ok(l.includes(IS) && l.includes(MV), 'opções: ' + [...new Set(l)]); ok(noCampo(e, 0).includes(MV));
});
prova('Maestros Theater', 'sem básico válido no grimório: sacrifica e ainda ganho 1 de vida; o Theater conta como a jogada de terreno', () => {
  const e = cena({ campo: [], mao: [[0, MTh], [0, FO], A] }); const v0 = vida(e, 0); terreno(e, MTh); ok(cemit(e).includes(MTh)); igual(vida(e, 0), v0 + 1, 'ganhei 1 mesmo sem achar');
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno do turno foi usada');
});

// ---------- Vibrant Cityscape ----------
const VC = 'Vibrant Cityscape';
prova('Vibrant Cityscape', '{T}, sacrificar: busca um terreno básico (qualquer, até Wastes) e põe virado; não-básico não é opção', () => {
  const e = cena({ campo: [[0, VC]], mao: [A] }); noGrim(e, FO); noGrim(e, 'Command Tower'); const l: string[] = []; const g0 = grim(e);
  meu(e, VC, ou(veOps(e, l), escolhe(e, FO)));
  ok(cemit(e).includes(VC), 'sacrificado'); ok(noCampo(e, 0).includes(FO), 'Floresta no campo'); igual(virados(e, FO), 1, 'virada'); igual(grim(e), g0 - 1);
  ok(!l.includes('Command Tower'), 'não básico fora: ' + [...new Set(l)]); ok(l.includes(W), 'Wastes básico é opção: ' + [...new Set(l)]);
});
prova('Vibrant Cityscape', 'não entra virado e o custo exige virar: virada ela não ativa', () => {
  const e = cena({ campo: [[0, VC]], mao: [A] }); ok(podeAtivar(e, VC), 'ativável de imediato');
  const f = cena({ campo: [[0, VC]], mao: [A] }); objN(f, 0, VC).virada = true; ok(!podeAtivar(f, VC), 'virada não ativa');
});
prova('Vibrant Cityscape', 'sem mana própria: não produz mana', () => {
  const e = cena({ campo: [[0, VC]], mao: [A] }); ok(M.fontesDeMana(e, 0).every((x: any) => e.objs[x.id].n !== VC), 'não é fonte de mana');
});

// ---------- Pollywog Prodigy ----------
const PP = 'Pollywog Prodigy';
prova('Pollywog Prodigy', '1/3 {1}{U}', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, PP], A] }); joga(e, PP); igual(pt(e, objN(e, 0, PP)), [1, 3]);
});
prova('Pollywog Prodigy', 'evoluir: criatura minha com maior poder ou resistência entra → +1/+1; menor/igual não', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); entra(e, LE); igual(marc(objN(e, 0, PP)), 0, 'Elfo 1/1: nem poder nem resistência maiores'); entra(e, GB); igual(marc(objN(e, 0, PP)), 1, 'Urso 2/2: poder maior'); igual(pt(e, objN(e, 0, PP)), [2, 4]);
  entra(e, GB); igual(marc(objN(e, 0, PP)), 1, 'Urso 2/2 contra 2/4: não é maior');
  entra(e, HG); igual(marc(objN(e, 0, PP)), 2, 'Gigante 3/3 > poder 2'); igual(pt(e, objN(e, 0, PP)), [3, 5]);
});
prova('Pollywog Prodigy', 'evoluir só com criatura MINHA: a do oponente entrando não evolui', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); entra(e, HG, 1); igual(marc(objN(e, 0, PP)), 0);
});
prova('Pollywog Prodigy', 'evoluir pela resistência: um 1/4 entrando evolui o 1/3', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); entra(e, 'Wall of Omens'); igual(marc(objN(e, 0, PP)), 1, 'Muro 0/4: resistência maior');
});
prova('Pollywog Prodigy', 'oponente conjura mágica não-criatura com VM menor que o meu poder (1): só VM 0 compra', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); const m0 = mao(e); oponenteConjura(e, 'Brainstorm', 3); igual(mao(e), m0, 'Brainstorm VM 1: não é menor que 1');
  // mágica de custo 0: o oponente a conjura e o turno anda; a compra natural entra nos dois lados, então comparo com o controle sem o Prodigy
  const ctl = cena({ campo: [[0, IS]], mao: [A] }); oponenteConjura(ctl, 'Lotus Petal', 1);
  const f = cena({ campo: [[0, PP]], mao: [A] }); oponenteConjura(f, 'Lotus Petal', 1); igual(mao(f), mao(ctl) + 1, 'VM 0 < 1: comprei uma a mais que o controle');
});
prova('Pollywog Prodigy', 'com poder 2 (evoluída), mágica de VM 1 do oponente me faz comprar; VM 2 não', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); entra(e, GB); igual(pt(e, objN(e, 0, PP))[0], 2); const m0 = mao(e); oponenteConjura(e, 'Brainstorm', 3); igual(mao(e), m0 + 1, 'VM 1 < 2');
  const f = cena({ campo: [[0, PP]], mao: [A] }); entra(f, GB); const n0 = mao(f); oponenteConjura(f, DV, 3); igual(mao(f), n0, 'VM 2 não é menor que 2');
});
prova('Pollywog Prodigy', 'criatura do oponente (mesmo VM baixo) não dispara; mágica minha também não', () => {
  const ctl = cena({ campo: [[0, IS]], mao: [A] }); oponenteConjura(ctl, 'Ornithopter', 1, MV);
  const e = cena({ campo: [[0, PP]], mao: [A] }); oponenteConjura(e, 'Ornithopter', 1, MV); igual(mao(e), mao(ctl), 'criatura VM 0 não compra (igual ao controle)');
  const f = cena({ campo: [[0, PP], [0, IS]], mao: [[0, 'Lotus Petal'], A] }); const n0 = mao(f); joga(f, 'Lotus Petal'); igual(mao(f), n0 - 1, 'minha mágica não compra');
});

// ---------- Stump Stomp ----------
const SS = 'Stump Stomp';
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); };
const conjFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); };
prova('Stump Stomp', 'feitiço {1}{R/G}: minha criatura causa dano igual ao seu poder a criatura que não controlo (Gigante 3 mata o Elfo; Urso 2 não mata o Gigante)', () => {
  const e = cena({ campo: [[0, MV], [0, FO], [0, HG], [1, LEs]], mao: [[0, SS], A] }); joga(e, SS, ou(alvoN(e, HG), alvoN(e, LEs))); ok(cemit(e, 1).includes(LEs), 'Elfo morreu'); ok(cemit(e).includes(SS));
  const f = cena({ campo: [[0, MV], [0, FO], [0, GB], [1, HG]], mao: [[0, SS], A] }); joga(f, SS, ou(alvoN(f, GB), alvoN(f, HG))); ok(noCampo(f, 1).includes(HG), 'Gigante sobrevive a 2 de dano'); igual(objN(f, 1, HG).dano || 0, 2, 'dano marcado');
});
prova('Stump Stomp', 'o dano é igual ao poder ATUAL: criatura com +1/+1 causa mais', () => {
  const e = cena({ campo: [[0, MV], [0, FO], [0, GB], [1, HG]], mao: [[0, SS], A] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; joga(e, SS, ou(alvoN(e, GB), alvoN(e, HG))); ok(cemit(e, 1).includes(HG), 'Urso 3/3 mata o Gigante 3/3');
});
prova('Stump Stomp', 'alvos: um é criatura MINHA, o outro é criatura/planeswalker que NÃO controlo (cada lista sem os do outro lado)', () => {
  const e = cena({ campo: [[0, MV], [0, FO], [0, GB], [0, LE], [1, HG], [1, LV]], mao: [[0, SS], A] }); const ls: string[][] = [];
  joga(e, SS, (p: any) => { if (p.tipo !== 'alvo') return -1; ls.push(p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : '-')); return p.ops.findIndex((q: any) => q.o !== undefined && [GB, HG].includes(e.objs[q.o].n)); });
  const minha = ls.find((l: string[]) => l.includes(GB))!, dele = ls.find((l: string[]) => l.includes(HG))!; ok(minha && dele, 'duas listas: ' + JSON.stringify(ls));
  ok(minha.includes(LE) && !minha.includes(HG) && !minha.includes(LV), 'minha: ' + minha); ok(dele.includes(LV) && !dele.includes(GB) && !dele.includes(LE), 'dele: ' + dele);
});
prova('Stump Stomp', 'pode ter um planeswalker do oponente como alvo (dano tira lealdade)', () => {
  const e = cena({ campo: [[0, MV], [0, FO], [0, HG], [1, LV]], mao: [[0, SS], A] }); joga(e, SS, ou(alvoN(e, HG), alvoN(e, LV))); ok(cemit(e, 1).includes(LV), 'Liliana (3 de lealdade) morreu para 3 de dano');
});
prova('Stump Stomp', 'sem criatura minha o feitiço não pode ser conjurado', () => {
  const f = cena({ campo: [[0, MV], [0, FO], [1, HG]], mao: [[0, SS], A] }); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SS && o.face !== 1), 'nada para alvejar: não conjura a face de feitiço');
});
prova('Stump Stomp', 'face de terreno Burnwillow Clearing: é terreno, entra virado e vira por {R} ou {G}', () => {
  const e = cena({ campo: [], mao: [[0, SS], A] }); terrenoFace(e, SS, 0); const t = objN(e, 0, SS); ok(t, 'entrou: ' + noCampo(e, 0)); ok(M.temTipo(e, t, 'Land'), 'é terreno'); ok(!M.temTipo(e, t, 'Sorcery'), 'não é feitiço'); ok(t.virada, 'virado');
  const f = cena({ campo: [], mao: [[0, SS], A] }); terrenoFace(f, SS, 0); objN(f, 0, SS).virada = false; const ps = manaDe(f, SS); igual(cores(ps), 'RG'); ok(total(ps, 'R') === 1 && total(ps, 'G') === 1, JSON.stringify(ps));
});

// ---------- Wandering Archaic ----------
const WA = 'Wandering Archaic';
const pagaOuNao = (a: string) => (p: any) => p.tipo.startsWith('aMenosQue') ? p.ops.findIndex((o: any) => o.a === a) : -1;
prova('Wandering Archaic', '4/4 {5}', () => {
  const e = cena({ campo: terr(5, W), mao: [[0, WA], A] }); joga(e, WA); igual(pt(e, objN(e, 0, WA)), [4, 4]);
});
prova('Wandering Archaic', 'oponente conjura instantânea/feitiço e não paga {2}: eu copio (copiar Divination = eu compro 2)', () => {
  const e = cena({ campo: [[0, WA]], mao: [A] }); const l: string[] = []; const m0 = mao(e), v = vida(e, 1);
  oponenteConjura(e, DV, 3, IS, veOps(e, l)); resolveTudo(e, ou(talvez(true), pagaOuNao('naoPagar')));
  igual(mao(e), m0 + 2, 'minha cópia de Divination comprou 2');
});
prova('Wandering Archaic', 'se o oponente paga {2}, não copio', () => {
  const e = cena({ campo: [[0, WA]], mao: [A] }); const m0 = mao(e);
  oponenteConjura(e, DV, 5); resolveTudo(e, ou(talvez(true), pagaOuNao('pagar')));
  igual(mao(e), m0, 'sem cópia');
});
prova('Wandering Archaic', 'a cópia é opcional ("pode"): recusando, nada', () => {
  const e = cena({ campo: [[0, WA]], mao: [A] }); const m0 = mao(e);
  oponenteConjura(e, DV, 3); resolveTudo(e, ou(talvez(false), pagaOuNao('naoPagar'))); igual(mao(e), m0);
});
prova('Wandering Archaic', 'só instantânea/feitiço: artefato ou criatura do oponente não dispara pergunta de pagar/copiar', () => {
  for (const [n, t] of [[SOL, IS], [HG, MV]] as const) {
    const e = cena({ campo: [[0, WA]], mao: [A] }); const ps: string[] = []; oponenteConjura(e, n, 4, t, (p: any) => { ps.push(p.tipo); return -1; }); resolveTudo(e, (p: any) => { ps.push(p.tipo); return -1; });
    ok(!ps.some((x: string) => x.startsWith('aMenosQue') || x === 'talvez'), n + ' sem pergunta de pagar/copiar: ' + ps);
  }
});
prova('Wandering Archaic', 'minha própria instantânea/feitiço não dispara (só mágica de oponente)', () => {
  const e = cena({ campo: [[0, WA], ...terr(3, IS)], mao: [[0, DV], A] }); const ps: string[] = []; const m0 = mao(e); joga(e, DV, (p: any) => { ps.push(p.tipo); return -1; }); ok(!ps.includes('aMenosQue'), 'sem pergunta: ' + ps); igual(mao(e), m0 - 1 + 2, 'só uma Divination');
});
reprovada('Wandering Archaic', 'Explore the Vastlands ({3} feitiço): cada jogador olha as cinco do topo, pega um terreno e/ou uma instantânea/feitiço, o resto vai ao fundo em ordem aleatória; cada jogador ganha 3 de vida', 'o banco anota em falta: a face Explore the Vastlands não tem efeito (os dois jogadores não olham o topo nem ganham 3 de vida)', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, WA], A] }); const v0 = vida(e, 0), w0 = vida(e, 1); conjFace(e, WA, 1); igual(vida(e, 0), v0 + 3); igual(vida(e, 1), w0 + 3);
});

// ---------- Mahadi, Emporium Master ----------
const MH = 'Mahadi, Emporium Master';
const fimDoMeuTurno = (e: any) => { andaAte(e, 'final'); andaAte(e, 'limpeza'); };
prova('Mahadi, Emporium Master', '3/3 lendária {1}{B}{R}', () => {
  const e = cena({ campo: [[0, SW], [0, MV], [0, W]], mao: [[0, MH], A] }); joga(e, MH); igual(pt(e, objN(e, 0, MH)), [3, 3]);
});
prova('Mahadi, Emporium Master', 'no meu final: um Tesouro por criatura que morreu no turno (minha e do oponente contam)', () => {
  const e = cena({ campo: [[0, MH], [0, GB], [1, HG], [1, LEs]], mao: [A] }); morre(e, objN(e, 0, GB)); morre(e, objN(e, 1, HG)); morre(e, objN(e, 1, LEs));
  igual(tesouros(e).length, 0, 'ainda não'); fimDoMeuTurno(e); igual(tesouros(e).length, 3, 'três mortes = três Tesouros'); igual(tesouros(e, 1).length, 0, 'o oponente não ganha');
});
prova('Mahadi, Emporium Master', 'sem mortes no turno: nenhum Tesouro', () => {
  const e = cena({ campo: [[0, MH], [0, GB]], mao: [A] }); fimDoMeuTurno(e); igual(tesouros(e).length, 0);
});
prova('Mahadi, Emporium Master', 'só conta criaturas: um artefato que vai ao cemitério não gera Tesouro', () => {
  const e = cena({ campo: [[0, MH], [0, SOL]], mao: [A] }); morre(e, objN(e, 0, SOL)); fimDoMeuTurno(e); igual(tesouros(e).length, 0, 'artefato não conta');
});
prova('Mahadi, Emporium Master', 'cada turno conta as suas mortes: a morte de um turno gera o Tesouro no final daquele turno e não se repete no seguinte', () => {
  const e = cena({ campo: [[0, MH], [0, GB]], mao: [A] }); morre(e, objN(e, 0, GB)); fimDoMeuTurno(e); igual(tesouros(e).length, 1, 'final do turno com 1 morte'); proximoMeu(e); fimDoMeuTurno(e); igual(tesouros(e).length, 1, 'turno seguinte sem mortes: continua 1');
});
prova('Mahadi, Emporium Master', 'só no MEU final: morte no turno do oponente não gera Tesouro no final dele nem no meu', () => {
  const e = cena({ campo: [[0, MH], [1, HG]], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); morre(e, objN(e, 1, HG)); andaAte(e, 'limpeza'); igual(tesouros(e).length, 0, 'final do oponente: nada');
  proximoMeu(e); fimDoMeuTurno(e); igual(tesouros(e).length, 0, 'no meu final: a morte foi de outro turno');
});
prova('Mahadi, Emporium Master', 'o Tesouro criado faz mana de qualquer cor', () => {
  const e = cena({ campo: [[0, MH], [0, GB]], mao: [A] }); morre(e, objN(e, 0, GB)); fimDoMeuTurno(e); const t = tesouros(e)[0]; ok(t, 'Tesouro'); ok(total(manaDe(e, 'Treasure'), 'U') >= 1 && total(manaDe(e, 'Treasure'), 'B') >= 1);
});
prova('Mahadi, Emporium Master', 'se o Mahadi morre antes do final, não há gatilho', () => {
  const e = cena({ campo: [[0, MH], [1, HG]], mao: [A] }); morre(e, objN(e, 1, HG)); morre(e, objN(e, 0, MH)); fimDoMeuTurno(e); igual(tesouros(e).length, 0);
});

// ---------- Flare of Malice ----------
const FM = 'Flare of Malice', BG = 'Bloodghast';
prova('Flare of Malice', 'instantânea {2}{B}{B}: cada oponente sacrifica a criatura/planeswalker de MAIOR valor de mana (Gigante VM 4 contra Elfo VM 1)', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, FM], A] }); e.por(1, HG); e.por(1, LE); joga(e, FM); ok(cemit(e, 1).includes(HG), 'Gigante sacrificado'); ok(noCampo(e, 1).includes(LE), 'Elfo fica'); ok(cemit(e).includes(FM));
});
prova('Flare of Malice', 'planeswalker de VM maior vence a criatura: Gideon Jura (VM 5) é sacrificado, o Gigante (VM 4) fica', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, FM], A] }); e.por(1, HG); e.por(1, 'Gideon Jura'); joga(e, FM); ok(cemit(e, 1).includes('Gideon Jura'), 'Gideon sacrificado: ' + noCampo(e, 1)); ok(noCampo(e, 1).includes(HG));
});
prova('Flare of Malice', 'criatura de VM maior vence o planeswalker: Gigante (VM 4) é sacrificado, Liliana (VM 3) fica', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, FM], A] }); e.por(1, HG); e.por(1, LV); joga(e, FM); ok(cemit(e, 1).includes(HG), 'Gigante sacrificado'); ok(noCampo(e, 1).includes(LV));
});
prova('Flare of Malice', 'empate de valor de mana (Gigante VM 4 e Jace VM 4): sacrifica exatamente um dos dois, nunca os dois nem o Elfo', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, FM], A] }); e.por(1, HG); e.por(1, 'Jace, the Mind Sculptor'); e.por(1, LE); joga(e, FM);
  const sobrou = [HG, 'Jace, the Mind Sculptor'].filter((n: string) => noCampo(e, 1).includes(n)); igual(sobrou.length, 1, 'um dos dois ficou: ' + noCampo(e, 1)); ok(noCampo(e, 1).includes(LE), 'Elfo fica');
});
prova('Flare of Malice', 'só criaturas/planeswalkers contam; permanente não-criatura (Sol Ring) e terreno não são sacrificados', () => {
  const e = cena({ campo: terr(4, SW), mao: [[0, FM], A] }); e.por(1, SOL); e.por(1, GB); joga(e, FM); ok(cemit(e, 1).includes(GB), 'Urso sacrificado'); ok(noCampo(e, 1).includes(SOL));
});
prova('Flare of Malice', 'o meu lado não é afetado: só o oponente sacrifica', () => {
  const e = cena({ campo: [...terr(4, SW), [0, HG]], mao: [[0, FM], A] }); e.por(1, GB); joga(e, FM); ok(noCampo(e, 0).includes(HG), 'minha criatura fica'); ok(cemit(e, 1).includes(GB));
});
prova('Flare of Malice', 'custo alternativo: sacrificar uma criatura PRETA não-ficha em vez de pagar {2}{B}{B}', () => {
  const e = cena({ campo: [[0, BG]], mao: [[0, FM], A] }); e.por(1, HG); e.perg = null!; M.avancar(e);
  const alt = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FM); ok(alt.length >= 1, 'Flare é conjurável sem mana: ' + JSON.stringify(e.perg.ops));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FM); resolveTudo(e, escolhe(e, BG)); ok(cemit(e).includes(BG), 'Bloodghast sacrificada'); ok(cemit(e, 1).includes(HG), 'efeito resolveu');
});
prova('Flare of Malice', 'custo alternativo: criatura NÃO preta (Urso) não serve, e sem criatura preta só dá para pagar o custo normal', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, FM], A] }); ok(!conjuraveis(e).includes(FM), 'sem preta e sem mana: não conjura');
  const f = cena({ campo: [[0, BG]], mao: [[0, FM], A] }); ok(conjuraveis(f).includes(FM), 'com Bloodghast conjura');
});

// ---------- Martial Coup ----------
const MCp = 'Martial Coup';
const soldados = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Soldier Token' || M.dadoDe(e, o).sub.includes('Soldier'));
prova('Martial Coup', 'X = 2: duas fichas Soldado 1/1 brancas e ninguém morre', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB], [1, HG]], mao: [[0, MCp], A] }); joga(e, MCp, xis(2)); const s = soldados(e); igual(s.length, 2, 'dois soldados'); igual(pt(e, s[0]), [1, 1]);
  igual(M.coresEntre(e, [s[0]]).slice().sort(), ['W'], 'brancas'); ok(subs(e, s[0]).includes('Soldier'), 'Soldado'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(HG), 'as outras criaturas ficam');
});
prova('Martial Coup', 'X = 4 ainda não destrói nada; X = 5: destrói todas as OUTRAS criaturas (minhas e do oponente), as 5 fichas ficam', () => {
  const e = cena({ campo: [...terr(6, PL), [0, GB], [1, HG]], mao: [[0, MCp], A] }); joga(e, MCp, xis(4)); igual(soldados(e).length, 4); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(HG), 'X=4 poupa todos');
  const f = cena({ campo: [...terr(7, PL), [0, GB], [1, HG], [1, LE]], mao: [[0, MCp], A] }); joga(f, MCp, xis(5)); igual(soldados(f).length, 5, 'cinco Soldados vivos'); ok(!noCampo(f, 0).includes(GB) && !noCampo(f, 1).includes(HG) && !noCampo(f, 1).includes(LE), 'as outras morreram: ' + noCampo(f));
  ok(cemit(f).includes(GB) && cemit(f, 1).includes(HG));
});
prova('Martial Coup', 'X = 0 não cria nada; só criaturas morrem (terrenos e artefatos ficam)', () => {
  const e = cena({ campo: [...terr(2, PL), [0, GB]], mao: [[0, MCp], A] }); joga(e, MCp, xis(0)); igual(soldados(e).length, 0); ok(noCampo(e, 0).includes(GB));
  const f = cena({ campo: [...terr(7, PL), [1, SOL]], mao: [[0, MCp], A] }); joga(f, MCp, xis(5)); ok(noCampo(f, 1).includes(SOL), 'artefato fica'); igual(conta(f, PL), 7, 'terrenos ficam');
});
prova('Martial Coup', 'é feitiço (não conjuro no turno do oponente) e custa {X}{W}{W}: X máximo = terrenos − 2', () => {
  const e = cena({ campo: terr(4, PL), mao: [[0, MCp], A] }); const l: number[] = []; joga(e, MCp, (p: any) => { if (p.tipo === 'x') { l.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 2); } return -1; });
  ok(l.includes(2) && !l.includes(3), 'X máx 2 com 4 terrenos: ' + l);
  const f = cena({ campo: terr(7, PL), mao: [[0, MCp], A] }); ok(!ofertaNoTurnoDele(f).includes(MCp), 'feitiço: não no turno do oponente'); ok(podeConjurar(cena({ campo: terr(7, PL), mao: [[0, MCp], A] }), MCp), 'no meu turno pode');
});

// ---------- Sylvan Scrying ----------
const SSc = 'Sylvan Scrying';
prova('Sylvan Scrying', 'feitiço {1}{G}: busco QUALQUER carta de terreno (até não-básico), revelo, ponho na MÃO, embaralho', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, SSc], A] }); noGrim(e, 'Command Tower'); noGrim(e, GB); noGrim(e, SP); const l: string[] = []; const g0 = grim(e), m0 = mao(e), c0 = e.campo.length;
  joga(e, SSc, ou(veOps(e, l), escolhe(e, 'Command Tower')));
  ok(naMaoTem(e, 'Command Tower'), 'Command Tower na mão'); igual(mao(e), m0, 'saiu a mágica, entrou o terreno'); igual(grim(e), g0 - 1); igual(e.campo.length, c0, 'não entra em campo');
  ok(l.includes('Command Tower') && l.includes(W), 'terrenos são opções: ' + [...new Set(l)]); ok(!l.includes(GB) && !l.includes(SP), 'criaturas não: ' + [...new Set(l)]); ok(cemit(e).includes(SSc));
});
prova('Sylvan Scrying', 'posso falhar a busca (nenhuma): nada vai para a mão', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, SSc], A] }); noGrim(e, 'Command Tower'); const m0 = mao(e); joga(e, SSc, nada); igual(mao(e), m0 - 1);
});
prova('Sylvan Scrying', 'busca só um terreno (nunca dois)', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, SSc], A] }); noGrim(e, 'Command Tower'); noGrim(e, 'Stomping Ground'); const m0 = mao(e); joga(e, SSc, escolhe(e, 'Command Tower', 'Stomping Ground')); igual(mao(e), m0, 'só um');
});

// ---------- Experimental Augury ----------
const EA = 'Experimental Augury';
prova('Experimental Augury', 'instantânea {1}{U}: olho as três do topo, uma vai para a mão e as outras duas para o FUNDO do grimório', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, EA], A] }); noGrim(e, HG); noGrim(e, GB); noGrim(e, LB); const l: string[] = []; const g0 = grim(e), m0 = mao(e);
  joga(e, EA, ou(veOps(e, l), escolhe(e, GB)));
  igual([...new Set(l)].sort(), [GB, HG, LB].sort(), 'as três do topo são as opções: ' + [...new Set(l)]); ok(naMaoTem(e, GB), 'Urso na mão'); igual(mao(e), m0, 'mágica saiu, carta entrou'); igual(grim(e), g0 - 1);
  const gr = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(gr.slice(0, 2).sort().join() === [HG, LB].sort().join(), 'as outras duas no fundo: ' + gr.slice(0, 3)); ok(!gr.slice(-3).includes(HG) && !gr.slice(-3).includes(LB), 'não ficaram no topo');
});
prova('Experimental Augury', 'olho exatamente três: a quarta carta do topo não é opção', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, EA], A] }); noGrim(e, SP); noGrim(e, HG); noGrim(e, GB); noGrim(e, LB); const l: string[] = []; joga(e, EA, ou(veOps(e, l), escolhe(e, LB)));
  ok(!l.includes(SP), 'a 4ª carta (Serra) não aparece: ' + [...new Set(l)]); ok(naMaoTem(e, LB));
});
prova('Experimental Augury', 'prolifera: um marcador a mais em cada permanente/jogador que eu escolher (Urso com +1/+1 passa a 2)', () => {
  const e = cena({ campo: [...terr(2, IS), [0, GB]], mao: [[0, EA], A] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; const ls: string[] = [];
  joga(e, EA, (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) ls.push(p.tipo + ':' + p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n ?? o.a).join('|')); return -1; });
  igual(marc(objN(e, 0, GB)), 2, 'proliferou: ' + ls.join(' ; '));
});
prova('Experimental Augury', 'prolifera também o marcador do oponente (escolhendo-o) e não toca no que não tem marcador', () => {
  const e = cena({ campo: [...terr(2, IS), [0, GB], [1, HG], [1, LEs]], mao: [[0, EA], A] }); objN(e, 1, HG).marc = { '+1/+1': 2 } as any;
  joga(e, EA, (p: any) => { if (['acao', 'alvo'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === HG); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); });
  igual(marc(objN(e, 1, HG)), 3, 'Gigante 2 → 3'); igual(marc(objN(e, 1, LEs)), 0); igual(marc(objN(e, 0, GB)), 0, 'sem marcador não ganha');
});
prova('Experimental Augury', 'é instantânea (posso conjurar no turno do oponente)', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, EA], A] }); ok(ofertaNoTurnoDele(e).includes(EA), 'no turno dele eu posso conjurar');
});

// ---------- Guildless Commons ----------
const GCm = 'Guildless Commons';
prova('Guildless Commons', 'entra virado; ao entrar devolvo UM terreno que controlo à mão do dono (o outro terreno, se eu escolher)', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, GCm], A] }); const l: string[] = []; terreno(e, GCm, ou(veOps(e, l), escolhe(e, FO)));
  ok(objN(e, 0, GCm).virada, 'entrou virado'); ok(!noCampo(e, 0).includes(FO), 'Floresta devolvida'); ok(naMaoTem(e, FO), 'Floresta na mão'); ok(noCampo(e, 0).includes(GCm));
  ok(l.includes(FO) && l.includes(GCm), 'posso devolver ela mesma também: ' + [...new Set(l)]);
});
prova('Guildless Commons', 'sozinha em campo, devolve a si mesma à mão', () => {
  const e = cena({ campo: [], mao: [[0, GCm], A] }); terreno(e, GCm); ok(!noCampo(e, 0).includes(GCm), 'voltou'); ok(naMaoTem(e, GCm));
});
prova('Guildless Commons', 'posso escolher devolver a própria Guildless Commons mesmo com outro terreno em campo', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, GCm], A] }); terreno(e, GCm, escolhe(e, GCm)); ok(noCampo(e, 0).includes(FO) && !noCampo(e, 0).includes(GCm), 'ficou a Floresta'); ok(naMaoTem(e, GCm));
});
prova('Guildless Commons', 'vira por {C}{C} (dois incolores)', () => {
  const e = cena({ campo: [[0, GCm]], mao: [A] }); const ps = manaDe(e, GCm); ok(total(ps, 'C') === 2, JSON.stringify(ps)); igual(cores(ps), '');
});
prova('Guildless Commons', 'a devolução é obrigatória (não é "pode") e conta só terrenos MEUS: terreno do oponente não é opção', () => {
  const e = cena({ campo: [[0, FO], [1, PL]], mao: [[0, GCm], A] }); const l: string[] = []; terreno(e, GCm, ou(veOps(e, l), escolhe(e, FO)));
  ok(!l.includes(PL) || e.campo.filter((i: number) => e.objs[i].n === PL && e.objs[i].ctrl === 1).length === 1, 'Planície do oponente: ' + l); ok(noCampo(e, 1).includes(PL), 'terreno do oponente fica'); ok(naMaoTem(e, FO));
});

// ---------- Enter the Enigma ----------
const EE = 'Enter the Enigma';
prova('Enter the Enigma', 'feitiço {U}: a criatura alvo não pode ser bloqueada neste turno; compro uma carta', () => {
  const e = cena({ campo: [[0, IS], [0, GB], [1, HG]], mao: [[0, EE], A] }); objN(e, 0, GB).doente = false; const m0 = mao(e); joga(e, EE, alvoN(e, GB)); igual(mao(e), m0, 'saiu a mágica, comprei uma');
  const bl = bloqueadores(e, GB); igual(bl, [], 'ninguém pode bloquear: ' + bl);
});
prova('Enter the Enigma', 'controle: sem a mágica o Gigante pode bloquear o Urso', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); objN(e, 0, GB).doente = false; ok(bloqueadores(e, GB).includes(HG));
});
prova('Enter the Enigma', 'vale só para a criatura alvo: outra criatura minha continua bloqueável', () => {
  const e = cena({ campo: [[0, IS], [0, GB], [0, LE], [1, HG]], mao: [[0, EE], A] }); objN(e, 0, GB).doente = false; objN(e, 0, LE).doente = false; joga(e, EE, alvoN(e, GB));
  ok(bloqueadores(e, LE).includes(HG), 'o Elfo ainda pode ser bloqueado');
});
prova('Enter the Enigma', 'só neste turno: no turno seguinte o Urso é bloqueável de novo', () => {
  const e = cena({ campo: [[0, IS], [0, GB], [1, HG]], mao: [[0, EE], A] }); objN(e, 0, GB).doente = false; joga(e, EE, alvoN(e, GB)); proximoMeu(e); objN(e, 1, HG).virada = false; ok(bloqueadores(e, GB).includes(HG), 'bloqueável de novo (o Gigante só estava virado do ataque dele)');
});
prova('Enter the Enigma', 'pode mirar criatura do oponente (qualquer criatura)', () => {
  const e = cena({ campo: [[0, IS], [0, GB], [1, HG]], mao: [[0, EE], A] }); const l: string[] = []; joga(e, EE, noAlvo(e, l)); ok(l.includes(HG) && l.includes(GB), 'alvos: ' + l);
});
prova("Duelist's Heritage", 'ataque do OPONENTE também dispara: a atacante alvo pode ser a dele (aceitando, ela me causa dano dobrado; recusando, simples)', () => {
  const mk = () => { const e = cena({ campo: [...terr(3, PL), [0, DH], [1, GB]], mao: [A] }); objN(e, 1, GB).doente = false; return e; };
  const a = mk(); const v0 = vida(a, 0); const ls: string[] = [];  // só há uma atacante: o alvo é automático
  andaAte(a, 'manutencao'); igual(a.turno.ativo, 1); andaAte(a, 'fimCombate', ou(noAlvo(a, ls), talvez(true), alvoN(a, GB))); igual(vida(a, 0), v0 - 4, 'dupla pancada dele: 2+2');
  const b = mk(); andaAte(b, 'manutencao'); andaAte(b, 'fimCombate', talvez(false)); igual(vida(b, 0), v0 - 2, 'recusei: 2');
});
