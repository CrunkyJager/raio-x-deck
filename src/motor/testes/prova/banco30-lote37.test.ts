// src/motor/testes/prova/banco30-lote37.test.ts — T69 lote 37: banco de 30 por frequência (Senhor dos Anéis: Gwaihir, Lotho, Merry,
// Pippin, Assemble the Entmoot, Call of the Ring, Of Herbs and Stewed Rabbit; Agent of the Iron Throne, Night of the Sweets' Revenge;
// terrenos e landfall: Omnath Locus of Creation, Ashaya, Kodama of the East Tree, Loot, Mina and Denn, Moraug, Tannuk; ataque: Adeline,
// Ainok Strike Leader, Audacious Thief, Captain Lannery Storm, Goldspan Dragon, Voice of Victory, Iroas, Myrel, Skyhunter Strike Force).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, reprovada } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG37;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, loga(f)); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** os modos vêm um por pergunta (a segunda traz 'pronto'): pega o primeiro de `ms` ainda oferecido, senão 'pronto' */
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Food');
const comida = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const reserva = (e: any, j = 0) => e.jogs[j].reserva || {};
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (n: string, campo: any[] = []) => { const e = cena({ campo, mao: [[0, n]] }); jogaTerreno(e, n); ok(objN(e, 0, n).virada, 'entra virado'); return e; };
const entraDesvirado = (n: string, campo: any[] = [], f = (_p: any) => -1, mao2: any[] = []) => { const e = cena({ campo, mao: [[0, n], ...mao2] }); jogaTerreno(e, n, f); ok(!objN(e, 0, n).virada, 'entra desvirado'); return e; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const desvira = (o: any) => Object.assign(o, { virada: false });
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
/** o oponente compra n (efeito direto do motor), e as habilidades disparadas resolvem */
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
/** o oponente descarta a carta `n` da mão dele (posta antes com e.por) */
const opDescarta = (e: any, n: string, f = (_p: any) => -1) => { const id = e.por(1, n, { zona: 'mao' }).id; M.descartar(e, 1, [id], { efeito: true }); segue(e); resolveTudo(e, loga(f)); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
/** ganha q de vida (efeito direto do motor) e as disparadas resolvem */
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
/** o meu próximo turno: passa pelo do oponente e para no passo pedido */
const marcJ = (e: any, j: number, k: string) => (e.jogs[j].marc || {})[k] || 0;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const comCmd = (campo: any[], extra: any = {}) => { const e = cena({ cmd: ['Sram, Senior Edificer'], campo, ...extra }); const c = e.por(0, 'Sram, Senior Edificer'); c.cmd = true; return { e, c }; };

// ---------- Senhor dos Anéis ----------
prova('Gwaihir, Greatest of the Eagles', 'voar; ataca: atacante alvo ganha voar; fim de turno com 3+ de vida ganha: Pássaro 3/3 voador', () => {
  const e = cena({ campo: [[0, 'Gwaihir, Greatest of the Eagles'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Gwaihir, Greatest of the Eagles'), 'voar'));
  ataca(e, ['Gwaihir, Greatest of the Eagles', 'Grizzly Bears'], alvoN(e, 'Grizzly Bears')); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'Bears voa');
  const f = cena({ campo: [[0, 'Gwaihir, Greatest of the Eagles']] }); M.avancar(f); ganha(f, 3); passoFinal(f);
  const p = fichas(f); igual(p.length, 1, '1 Pássaro'); igual(pt(f, p[0]), [3, 3]); ok(M.temKw(f, p[0], 'voar'), 'voa');
  const s = cena({ campo: [[0, 'Gwaihir, Greatest of the Eagles']] }); M.avancar(s); ganha(s, 2); passoFinal(s); igual(fichas(s).length, 0, '2 de vida: nada');
});
prova('Lotho, Corrupt Shirriff', 'segunda mágica de um jogador no turno: você perde 1 e cria Tesouro', () => {
  const e = cena({ campo: [[0, 'Lotho, Corrupt Shirriff'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']] }); const v0 = vida(e, 0);
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(tesouros(e).length, 0, 'primeira: nada');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(tesouros(e).length, 1, 'segunda: Tesouro'); igual(vida(e, 0), v0 - 1, 'perdi 1');
});
prova('Merry, Warden of Isengard', 'artefatos seus entram: ficha Soldado 1/1 com vínculo, uma vez por turno', () => {
  const e = cena({ campo: [[0, 'Merry, Warden of Isengard'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Sol Ring'], [0, 'Sol Ring']] });
  M.avancar(e); conj(e, 'Sol Ring'); resolveTudo(e); const s = fichas(e).filter((o: any) => M.temTipo(e, o, 'Creature'));
  igual(s.length, 1, '1 Soldado'); igual(pt(e, s[0]), [1, 1]); ok(M.temKw(e, s[0], 'vinculoVida'), 'vínculo');
  M.avancar(e); conj(e, 'Sol Ring'); resolveTudo(e); igual(fichas(e).filter((o: any) => M.temTipo(e, o, 'Creature')).length, 1, 'segundo artefato no turno: nada');
});
prova('Pippin, Warden of Isengard', '{1},{T}: Comida; {T}, sacrifica 4 Comidas: outras criaturas suas +3/+3 e pressa', () => {
  const e = cena({ campo: [[0, 'Pippin, Warden of Isengard'], [0, 'Wastes']] }); M.avancar(e); ativa(e, 'Pippin, Warden of Isengard'); resolveTudo(e); igual(comidas(e).length, 1, '1 Comida');
  const f = cena({ campo: [[0, 'Pippin, Warden of Isengard'], [0, 'Grizzly Bears']] }); for (let i = 0; i < 4; i++) comida(f);
  M.avancar(f); ativa(f, 'Pippin, Warden of Isengard'); resolveTudo(f); igual(comidas(f).length, 0, 'sacrificou as 4');
  const b = objN(f, 0, 'Grizzly Bears'); igual(pt(f, b), [5, 5]); ok(M.temKw(f, b, 'pressa'), 'pressa'); igual(pt(f, objN(f, 0, 'Pippin, Warden of Isengard')), [2, 2], 'ele mesmo não');
});
prova('Assemble the Entmoot', 'suas criaturas têm alcance; sacrifica: 3 Árvores X/X viradas (X = vida ganha no turno) com marcador de alcance', () => {
  const e = cena({ campo: [[0, 'Assemble the Entmoot'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'alcance'), 'Bears com alcance'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'alcance'), 'do oponente não');
  M.avancar(e); ganha(e, 3); ativa(e, 'Assemble the Entmoot'); resolveTudo(e); const t = fichas(e);
  igual(t.length, 3, '3 Árvores'); ok(t.every((o: any) => o.virada), 'viradas'); igual(pt(e, t[0]), [3, 3], 'X = 3'); ok(M.temKw(e, t[0], 'alcance'), 'alcance');
});
prova('Call of the Ring', 'na sua manutenção o Anel tenta você; escolher portador: pode pagar 2 de vida e comprar 1', () => {
  const r = (paga: boolean) => {
    const e = cena({ campo: [[0, 'Call of the Ring'], [0, 'Grizzly Bears']] });
    andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0);
    const m0 = mao(e), v0 = vida(e, 0); andaAte(e, 'compra', ou(pega(e, 'Grizzly Bears'), (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1)); return { d: mao(e) - m0, v: v0 - vida(e, 0), e };
  };
  const a = r(true), b = r(false); igual([a.d - b.d, a.v - b.v], [1, 2], 'pagando: +1 carta, -2 vida');
});
prova('Of Herbs and Stewed Rabbit', 'saga: I +1/+1 em até uma criatura e Comida; II compra e Comida; III Halfling 1/1 por Comida', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, 'Of Herbs and Stewed Rabbit']] });
  M.avancar(e); conj(e, 'Of Herbs and Stewed Rabbit'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'I: +1/+1'); igual(comidas(e).length, 1, 'I: Comida');
  andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); igual(e.turno.ativo, 0); const m0 = mao(e);
  andaAte(e, 'principal1'); segue(e); resolveTudo(e); igual(comidas(e).length, 2, 'II: Comida'); igual(mao(e) - m0, 2, 'compra do turno + II');
  andaAte(e, 'compra'); andaAte(e, 'principal1'); andaAte(e, 'compra'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); segue(e); resolveTudo(e);
  igual(fichas(e).filter((o: any) => o.n !== 'Food').length, 2, 'III: 2 Halflings'); ok(!noCampo(e, 0).includes('Of Herbs and Stewed Rabbit'), 'saga sacrificada');
});
prova('Agent of the Iron Throne', 'seus comandantes têm "artefato ou criatura sua vai ao cemitério do campo: cada oponente perde 1"', () => {
  const { e } = comCmd([[0, 'Agent of the Iron Throne'], [0, 'Grizzly Bears'], [0, 'Mountain']], { mao: [[0, 'Lightning Bolt']] }); const v1 = vida(e, 1);
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(vida(e, 1), v1 - 1, 'Bears morreu: -1');
  const s = cena({ campo: [[0, 'Agent of the Iron Throne'], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(s); conj(s, 'Lightning Bolt'); resolveTudo(s, alvoN(s, 'Grizzly Bears')); igual(vida(s, 1), v1, 'sem comandante: nada');
});
prova("Night of the Sweets' Revenge", 'entra: Comida; Comidas têm {T}: {G}; {5}{G}{G}, sacrifica: suas criaturas +X/+X (X = Comidas)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, "Night of the Sweets' Revenge"]] }); M.avancar(e); conj(e, "Night of the Sweets' Revenge"); resolveTudo(e);
  igual(comidas(e).length, 1, 'Comida'); ok(tem(pacotes(e, comidas(e)[0]), 'G'), 'Comida dá {G}');
  const f = cena({ campo: [[0, "Night of the Sweets' Revenge"], [0, 'Grizzly Bears'], ...terrenos(7, 0, 'Forest')] }); comida(f); comida(f);
  M.avancar(f); ativa(f, "Night of the Sweets' Revenge"); resolveTudo(f); ok(!noCampo(f, 0).includes("Night of the Sweets' Revenge"), 'sacrificado');
  igual(pt(f, objN(f, 0, 'Grizzly Bears')), [4, 4], '+2/+2');
});

// ---------- terrenos e landfall ----------
prova('Omnath, Locus of Creation', 'entra: compra 1; landfall: 1ª vez ganha 4, 2ª {R}{G}{W}{U}, 3ª 4 de dano em cada oponente', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Plains'], [0, 'Island']], mao: [[0, 'Omnath, Locus of Creation']] }); const m0 = mao(e);
  M.avancar(e); conj(e, 'Omnath, Locus of Creation'); resolveTudo(e); igual(mao(e), m0, 'saiu 1, comprou 1');
  const f = cena({ campo: [[0, 'Omnath, Locus of Creation'], [0, 'Loot, Exuberant Explorer']], mao: [[0, 'Forest'], [0, 'Island']] }); const v0 = vida(f, 0);
  M.avancar(f); jogaTerreno(f, 'Forest'); igual(vida(f, 0), v0 + 4, '1ª: +4');
  const g = cena({ campo: [[0, 'Omnath, Locus of Creation']], mao: [[0, 'Forest']] }); const w1 = vida(g, 1);
  M.avancar(g); for (let i = 0; i < 2; i++) { g.por(0, 'Wastes'); segue(g); resolveTudo(g); } igual(vida(g, 1), w1, '2ª: sem dano');
  g.por(0, 'Wastes'); segue(g); resolveTudo(g); igual(vida(g, 1), w1 - 4, '3ª: 4 de dano');
});
prova('Ashaya, Soul of the Wild', 'P/R = seus terrenos; suas criaturas não-ficha são Floresta além dos outros tipos', () => {
  const e = cena({ campo: [[0, 'Ashaya, Soul of the Wild'], [0, 'Grizzly Bears'], [0, 'Wastes'], [0, 'Wastes']] }); const b = objN(e, 0, 'Grizzly Bears');
  ok(M.temTipo(e, b, 'Land') && (M.dadoDe(e, b).sub || []).includes('Forest'), 'Bears é Floresta'); igual(pt(e, objN(e, 0, 'Ashaya, Soul of the Wild')), [4, 4], '2 Wastes + Bears + Ashaya');
  ok(tem(pacotes(e, b), 'G'), 'Bears dá {G}');
});
prova('Kodama of the East Tree', 'alcance; outra permanente sua entra: pode pôr da mão permanente de VM igual ou menor', () => {
  const e = cena({ campo: [[0, 'Kodama of the East Tree'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, 'Sol Ring']] }); ok(M.temKw(e, objN(e, 0, 'Kodama of the East Tree'), 'alcance'));
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e, ou(pega(e, 'Sol Ring'), sim)); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring entrou');
  igual(naZona(e, 0, 'mao').filter(n => n !== 'Wastes').length, 0);
});
prova('Loot, Exuberant Explorer', 'terreno extra; {4}{G}{G},{T}: olha 6, põe criatura de VM ≤ terrenos', () => {
  const e = cena({ campo: [[0, 'Loot, Exuberant Explorer']] }); igual(M.terrenosPorTurno(e, 0), 2, '2 terrenos por turno');
  const f = cena({ campo: [[0, 'Loot, Exuberant Explorer'], ...terrenos(6, 0, 'Forest')] }); noGrim(f, 'Grizzly Bears');
  M.avancar(f); ativa(f, 'Loot, Exuberant Explorer'); resolveTudo(f, ou(pega(f, 'Grizzly Bears'), sim)); ok(noCampo(f, 0).includes('Grizzly Bears'), 'Bears entrou');
});
prova('Mina and Denn, Wildborn', 'terreno extra; {R}{G}, devolve terreno à mão: criatura alvo ganha atropelar', () => {
  const e = cena({ campo: [[0, 'Mina and Denn, Wildborn'], [0, 'Mountain'], [0, 'Forest'], [0, 'Wastes'], [0, 'Grizzly Bears']] }); igual(M.terrenosPorTurno(e, 0), 2);
  M.avancar(e); ativa(e, 'Mina and Denn, Wildborn'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), pega(e, 'Wastes'))); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'atropelar'), 'atropelar');
  ok(naZona(e, 0, 'mao').includes('Wastes'), 'Wastes voltou à mão');
});
prova('Moraug, Fury of Akoum', 'suas criaturas +1/+0 por ataque no turno', () => {
  const e = cena({ campo: [[0, 'Moraug, Fury of Akoum'], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]);
  ataca(e, ['Grizzly Bears']); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 2], 'atacou uma vez: +1/+0');
});
prova('Tannuk, Memorial Ensign', 'landfall: 1 de dano em cada oponente; na 2ª vez no turno, compra 1', () => {
  const e = cena({ campo: [[0, 'Tannuk, Memorial Ensign']] }); const v1 = vida(e, 1); M.avancar(e);
  e.por(0, 'Wastes'); segue(e); resolveTudo(e); igual(vida(e, 1), v1 - 1); const m0 = mao(e);
  e.por(0, 'Wastes'); segue(e); resolveTudo(e); igual(vida(e, 1), v1 - 2); igual(mao(e) - m0, 1, '2ª: compra');
});

// ---------- ataque ----------
prova('Adeline, Resplendent Cathar', 'vigilância; poder = suas criaturas; você ataca: Humano 1/1 virado e atacando', () => {
  const e = cena({ campo: [[0, 'Adeline, Resplendent Cathar'], [0, 'Grizzly Bears']] }); const a = objN(e, 0, 'Adeline, Resplendent Cathar');
  ok(M.temKw(e, a, 'vigilancia')); igual(pt(e, a)[0], 2, '2 criaturas'); const v1 = vida(e, 1);
  ataca(e, ['Grizzly Bears']); igual(fichas(e).length, 1, 'Humano'); igual(vida(e, 1), v1 - 3, 'Bears 2 + Humano 1'); igual(pt(e, a)[0], 3, '3 criaturas');
});
prova('Ainok Strike Leader', 'ataca (ele ou o comandante): Goblin 1/1 virado e atacando; sacrifica: suas fichas de criatura indestrutíveis', () => {
  const e = cena({ campo: [[0, 'Ainok Strike Leader']] }); const v1 = vida(e, 1); ataca(e, ['Ainok Strike Leader']); igual(vida(e, 1), v1 - 3, 'Ainok 2 + Goblin 1');
  const f = cena({ campo: [[0, 'Ainok Strike Leader']] }); const t = M.criarFicha(f, 0, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'] } as any);
  M.avancar(f); ativa(f, 'Ainok Strike Leader'); resolveTudo(f); ok(M.temKw(f, fichas(f)[0], 'indestrutivel'), 'ficha indestrutível'); ok(t !== undefined);
});
prova('Audacious Thief', 'ataca: compra 1 e perde 1 de vida', () => {
  const e = cena({ campo: [[0, 'Audacious Thief']] }); const m0 = mao(e), v0 = vida(e, 0); ataca(e, ['Audacious Thief']); igual([mao(e) - m0, v0 - vida(e, 0)], [1, 1]);
});
prova('Captain Lannery Storm', 'pressa; ataca: Tesouro; sacrifica Tesouro: +1/+0', () => {
  const e = cena({ campo: [[0, 'Captain Lannery Storm']], mao: [[0, 'Lightning Bolt']] }); const c = objN(e, 0, 'Captain Lannery Storm'); ok(M.temKw(e, c, 'pressa'));
  ataca(e, ['Captain Lannery Storm']); igual(tesouros(e).length, 1, 'Tesouro'); M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nomeOp(/R/)));
  igual(tesouros(e).length, 0, 'Tesouro gasto'); igual(pt(e, c), [3, 2], '+1/+0');
});
prova('Goldspan Dragon', 'voar, pressa; ataca ou é alvo de mágica: Tesouro; Tesouros dão 2 manas de uma cor', () => {
  const e = cena({ campo: [[0, 'Goldspan Dragon']] }); const d = objN(e, 0, 'Goldspan Dragon'); ok(M.temKw(e, d, 'voar') && M.temKw(e, d, 'pressa'));
  ataca(e, ['Goldspan Dragon']); igual(tesouros(e).length, 1, 'atacou: Tesouro'); const p = pacotes(e, tesouros(e)[0]); ok(p.some((x: any) => Object.values(x).some((v: any) => v === 2)), 'duas de uma cor');
  const f = cena({ campo: [[0, 'Goldspan Dragon'], [0, 'Forest']], mao: [[0, 'Giant Growth']] }); M.avancar(f); conj(f, 'Giant Growth'); resolveTudo(f, alvoN(f, 'Goldspan Dragon'));
  igual(tesouros(f).length, 1, 'alvo de mágica: Tesouro');
});
prova('Voice of Victory', 'mobilizar 2; oponentes não conjuram no seu turno', () => {
  const e = cena({ campo: [[0, 'Voice of Victory']] }); const v1 = vida(e, 1); const b = e.por(1, 'Lightning Bolt', { zona: 'mao' });
  ok(M.naoConjura(e, 1, b), 'oponente não conjura no meu turno'); ataca(e, ['Voice of Victory']); igual(vida(e, 1), v1 - 3, 'Voice 1 + 2 Guerreiros');
  passoFinal(e); igual(fichas(e).length, 0, 'Guerreiros sacrificados');
});
prova('Iroas, God of Victory', 'indestrutível; não é criatura com devoção < 7; suas criaturas têm ameaça; previne dano em atacantes seus', () => {
  const e = cena({ campo: [[0, 'Iroas, God of Victory'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const i = objN(e, 0, 'Iroas, God of Victory');
  ok(!M.temTipo(e, i, 'Creature'), 'não é criatura'); ok(M.temKw(e, i, 'indestrutivel'));
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'ameaca'), 'Bears com ameaça'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'ameaca'), 'do oponente não');
});
prova('Myrel, Shield of Argive', 'oponentes não conjuram no seu turno; ataca: X Soldados 1/1 artefato (X = seus Soldados)', () => {
  const e = cena({ campo: [[0, 'Myrel, Shield of Argive']] }); const b = e.por(1, 'Lightning Bolt', { zona: 'mao' }); ok(M.naoConjura(e, 1, b), 'oponente não conjura');
  ataca(e, ['Myrel, Shield of Argive']); const s = fichas(e); igual(s.length, 1, 'Myrel é o único Soldado: 1'); ok(M.temTipo(e, s[0], 'Artifact'), 'artefato');
});
prova('Skyhunter Strike Force', 'voar; corpo a corpo; com seu comandante, suas outras criaturas têm corpo a corpo', () => {
  const e = cena({ campo: [[0, 'Skyhunter Strike Force']] }); const s = objN(e, 0, 'Skyhunter Strike Force'); ok(M.temKw(e, s, 'voar'));
  ataca(e, ['Skyhunter Strike Force']); igual(pt(e, s), [3, 3], 'corpo a corpo: +1/+1');
  const { e: f } = comCmd([[0, 'Skyhunter Strike Force'], [0, 'Grizzly Bears']]); ataca(f, ['Grizzly Bears']); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [3, 3], 'Bears com corpo a corpo');
});

// ---------- lotes 114 a 117 do SPIRITSEER ----------
prova('Dwarven Scorcher', 'sacrifica: 1 de dano na criatura alvo, a menos que o controlador dela tome 2 do Scorcher', () => {
  for (const paga of [true, false]) {
    const e = cena({ campo: [[0, 'Dwarven Scorcher'], [1, 'Hill Giant']] }); const v1 = vida(e, 1);
    M.avancar(e); ativa(e, 'Dwarven Scorcher'); resolveTudo(e, ou(alvoN(e, 'Hill Giant', 1), (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1));
    ok(naZona(e, 0, 'cemiterio').includes('Dwarven Scorcher'), 'sacrificado');
    igual([vida(e, 1), objN(e, 1, 'Hill Giant').dano || 0], paga ? [v1 - 2, 0] : [v1, 1], paga ? 'tomou 2' : 'Giant leva 1');
  }
});
prova('HULK SMASH!', 'equipe 4: com equipe, os dois modos (destrói artefato não-criatura; sua criatura causa dano = poder na do oponente)', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Llanowar Elves']], mao: [[0, 'HULK SMASH!']] });
  M.avancar(e); conj(e, 'HULK SMASH!');
  resolveTudo(e, ou(sim, (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.a === 'virar') : -1, alvoN(e, 'Sol Ring', 1), alvoN(e, 'Hill Giant', 0), alvoN(e, 'Llanowar Elves', 1)));
  ok(objN(e, 0, 'Grizzly Bears').virada && objN(e, 0, 'Hill Giant').virada, 'virou as duas (poder 5)');
  igual(naZona(e, 1, 'cemiterio').sort(), ['Llanowar Elves', 'Sol Ring'], 'os dois modos');
});
prova('Display of Power', 'não pode ser copiada; copia mágicas instantâneas/feitiços alvo', () => {
  const e = cena({ campo: [...terrenos(4)], mao: [[0, 'Lightning Bolt'], [0, 'Display of Power']] }); const v1 = vida(e, 1);
  M.avancar(e); conj(e, 'Lightning Bolt'); if (e.perg?.tipo === 'alvo') respE(e, (o: any) => o.jog === 1);
  conj(e, 'Display of Power'); resolveTudo(e, ou(alvoN(e, 'Lightning Bolt'), alvoJ(1), nao)); igual(vida(e, 1), v1 - 6, 'Bolt e a cópia');
});
prova('Vault 21: House Gambit', 'saga: I e II descarta e compra; III Tesouro por carta revelada com VM igual a outra', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Vault 21: House Gambit'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Forest']] });
  const terra = (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && M.temTipo(e, e.objs[o.id], 'Land'));
  M.avancar(e); conj(e, 'Vault 21: House Gambit'); const m0 = mao(e); resolveTudo(e, terra); igual(mao(e), m0, 'I: descarta 1 e compra 1');
  ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'descartou o Forest');
  for (let k = 0; k < 2; k++) { andaAte(e, 'compra'); andaAte(e, 'principal1'); andaAte(e, 'compra'); andaAte(e, 'principal1', terra); igual(e.turno.ativo, 0); segue(e); resolveTudo(e, terra); }
  igual(tesouros(e).length, 2, 'III: os dois Ursos: 2 Tesouros');
});
prova("Chef's Kiss", 'ganha controle de mágica com um alvo, copia e sorteia os alvos (nem você nem permanente seu)', () => {
  const e = cena({ campo: [...terrenos(4), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt'], [0, "Chef's Kiss"]] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  M.avancar(e); conj(e, 'Lightning Bolt'); if (e.perg?.tipo === 'alvo') respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears');
  conj(e, "Chef's Kiss"); resolveTudo(e, alvoN(e, 'Lightning Bolt'));
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'Bears vivo: o alvo foi sorteado fora dos meus'); igual(vida(e, 0), v0, 'eu não levei dano');
  ok(vida(e, 1) < v1 || naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'o oponente ou o Gigante dele levou');
});
prova('Óin the Brave', 'história (storied): com 3+ artefatos/lendárias/Sagas suas, ganha a história duradoura: +1/+0 e pressa, para o resto do jogo', () => {
  const e = cena({ campo: [[0, 'Óin the Brave'], [0, 'Sol Ring'], [1, 'Mind Stone'], [1, 'Arcane Signet']], mao: [[0, 'Mind Stone']] }); const o = objN(e, 0, 'Óin the Brave');
  igual(pt(e, o), [1, 3], 'Óin + Sol Ring = 2: ainda não (as do oponente não contam)'); ok(!M.temKw(e, o, 'pressa'));
  M.avancar(e); conj(e, 'Mind Stone'); resolveTudo(e); igual(pt(e, o), [2, 3], 'com a Mind Stone: +1/+0'); ok(M.temKw(e, o, 'pressa'), 'pressa');
  M.mover(e, objN(e, 0, 'Mind Stone').id, 'cemiterio'); M.abe(e); igual(pt(e, o), [2, 3], 'a história fica');
});
reprovada('Opal Palace', '{1},{T}: mana da identidade do comandante; gasta no comandante, ele entra com +1/+1 por vez já conjurado da zona de comando', 'conjurando o Krenko da zona de comando pelo conj/plano de mana (Mountain + 3 Wastes + Palace: o 2º {R} só sai do Palace, e o Palace fica virado), o Krenko entra sem marcador: o aoGastar da mana do Palace não dispara no pagamento automático (o caso do lote 120 chama M.executar direto)', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'], campo: [[0, 'Opal Palace'], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')] }); ok(podeConjurar(e, 'Krenko, Mob Boss'), 'o segundo {R} só sai do Palace');
  conj(e, 'Krenko, Mob Boss'); resolveTudo(e, nomeOp(/"R"/)); const k = objN(e, 0, 'Krenko, Mob Boss'); ok(k, 'Krenko no campo'); ok(objN(e, 0, 'Opal Palace').virada, 'pagou com o Palace'); igual(mais1(k), 1, '1ª vez: 1 marcador');
  const f = cena({ cmd: ['Krenko, Mob Boss'], campo: terrenos(5) }); M.avancar(f); igual(e.jogs[0].imposto[k.id], 1, 'conjurado 1 vez'); conj(f, 'Krenko, Mob Boss'); resolveTudo(f); igual(mais1(objN(f, 0, 'Krenko, Mob Boss')), 0, 'sem o Palace: nada');
});
