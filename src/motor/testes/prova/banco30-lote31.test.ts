// src/motor/testes/prova/banco30-lote31.test.ts — T69 lote 31: banco de 30 por frequência (Dimir Signet, terrenos de três
// cores; punir compra e descarte do oponente: Underworld Dreams, Fate Unraveler, Razorkin, Kederekt, Megrim, Liliana's
// Caress, Waste Not, Spiteful Visions, Psychosis Crawler; compra extra: Kami, Dictate; Wheel of Fortune; anjos e Wrath).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG31;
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

// ---------- mana ----------
prova('Dimir Signet', '{1}, {T}: {U}{B} (paga Baleful Strix com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Dimir Signet'], [0, 'Wastes']], mao: [[0, 'Baleful Strix']] }); ok(podeConjurar(e, 'Baleful Strix'), 'Signet + Wastes pagam {U}{B}');
  const s = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Baleful Strix']] }); ok(!podeConjurar(s, 'Baleful Strix'), 'sem o Signet não');
});
prova('Crumbling Necropolis', 'entra virado; {U}, {B} ou {R}', () => { const e = entraVirado('Crumbling Necropolis'); ok(tem(pacotes(e, desvira(objN(e, 0, 'Crumbling Necropolis'))), 'U', 'B', 'R'), 'U, B e R'); });
prova("Xander's Lounge", 'entra virado; {U}, {B} ou {R}; ciclagem {3}', () => {
  const e = entraVirado("Xander's Lounge"); ok(tem(pacotes(e, desvira(objN(e, 0, "Xander's Lounge"))), 'U', 'B', 'R'), 'U, B e R');
  const c = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, "Xander's Lounge"]] }); const m0 = mao(c); ciclar(c, "Xander's Lounge"); igual(mao(c), m0, 'descartou e comprou'); ok(naZona(c, 0, 'cemiterio').includes("Xander's Lounge"), 'no cemitério');
});
prova('Terminate', 'destrói criatura alvo', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Terminate']] }); joga(e, 'Terminate', alvoN(e, 'Hill Giant')); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruída');
});
// ---------- compra do oponente ----------
prova('Underworld Dreams', 'oponente compra: 1 de dano nele', () => { const e = cena({ campo: [[0, 'Underworld Dreams']] }); opCompra(e, 2); igual(vida(e, 1), 38); igual(vida(e, 0), 40); });
prova('Fate Unraveler', 'oponente compra: 1 de dano nele', () => { const e = cena({ campo: [[0, 'Fate Unraveler']] }); opCompra(e, 2); igual(vida(e, 1), 38); });
prova('Razorkin Needlehead', 'oponente compra: 1 de dano; iniciativa no seu turno', () => {
  const e = cena({ campo: [[0, 'Razorkin Needlehead']] }); ok(M.temKw(e, objN(e, 0, 'Razorkin Needlehead'), 'primeiroAtaque'), 'iniciativa no meu turno'); opCompra(e, 1); igual(vida(e, 1), 39);
});
prova('Kederekt Parasite', 'oponente compra: pode 1 de dano, se você tem permanente vermelho', () => {
  const e = cena({ campo: [[0, 'Kederekt Parasite']] }); opCompra(e, 1, sim); igual(vida(e, 1), 40, 'sem vermelho, nada');
  const c = cena({ campo: [[0, 'Kederekt Parasite'], [0, 'Razorkin Needlehead']] }); opCompra(c, 1, sim); igual(vida(c, 1), 40 - 1 - 1, 'Parasita 1 + Razorkin 1');
});
prova('Psychosis Crawler', 'P/R = cartas na mão; você compra: cada oponente perde 1', () => {
  const e = cena({ campo: [[0, 'Psychosis Crawler']], mao: [[0, 'Wastes'], [0, 'Wastes']] }); const c = objN(e, 0, 'Psychosis Crawler'); igual(pt(e, c), [2, 2]);
  M.comprar(e, 0, 1); segue(e); resolveTudo(e); igual(vida(e, 1), 39); igual(pt(e, c), [3, 3]);
});
// ---------- descarte do oponente ----------
prova('Megrim', 'oponente descarta: 2 de dano nele', () => { const e = cena({ campo: [[0, 'Megrim']] }); opDescarta(e, 'Hill Giant'); igual(vida(e, 1), 38); });
prova("Liliana's Caress", 'oponente descarta: perde 2', () => { const e = cena({ campo: [[0, "Liliana's Caress"]] }); opDescarta(e, 'Hill Giant'); igual(vida(e, 1), 38); });
prova('Waste Not', 'oponente descarta: criatura = Zumbi 2/2; terreno = {B}{B}; outra = compra', () => {
  const e = cena({ campo: [[0, 'Waste Not']] }); opDescarta(e, 'Hill Giant'); const z = fichas(e); igual(z.length, 1, 'Zumbi'); igual(pt(e, z[0]), [2, 2]);
  const m0 = mao(e); opDescarta(e, 'Sol Ring'); igual(mao(e) - m0, 1, 'comprou');
  const t = cena({ campo: [[0, 'Waste Not']] }); t.cfg.log = true; opDescarta(t, 'Swamp'); ok(t.log.some((l: string) => /principal1: J1 recebe BB/.test(l)), '{B}{B} na principal (a reserva esvazia ao passar de etapa)');
});
// ---------- compra extra ----------
const compraExtra = (n: string) => () => {
  const e = cena({ campo: [[0, n]] }); andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); const m1 = mao(e, 1);
  andaAte(e, 'final'); igual(m1, mao(e, 1)); const m0 = mao(e); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(mao(e) - m0, 2, 'eu compro 2');
};
prova('Kami of the Crescent Moon', 'etapa de compra de cada jogador: compra 1 a mais', () => {
  const e = cena({ campo: [[0, 'Kami of the Crescent Moon']], passo: 'final' }); e.turno.ativo = 1; const m1 = mao(e, 1), m0 = mao(e); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(mao(e) - m0, 2, 'eu compro 2');
  const c = cena({ campo: [[0, 'Kami of the Crescent Moon']] }); const o0 = mao(c, 1); andaAte(c, 'final'); andaAte(c, 'principal1'); igual(c.turno.ativo, 1); igual(mao(c, 1) - o0, 2, 'o oponente compra 2'); void m1;
});
prova('Dictate of Kruphix', 'lampejo; etapa de compra de cada jogador: compra 1 a mais', () => {
  const e = cena({ campo: [[0, 'Dictate of Kruphix']], passo: 'final' }); e.turno.ativo = 1; const m0 = mao(e); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(mao(e) - m0, 2, 'eu compro 2');
});
prova('Spiteful Visions', 'compra extra na etapa de compra; jogador compra: 1 de dano nele', () => {
  const e = cena({ campo: [[0, 'Spiteful Visions']], passo: 'final' }); e.turno.ativo = 1; const m0 = mao(e); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(mao(e) - m0, 2, 'eu compro 2'); igual(vida(e, 0), 38, '1 por carta');
  const c = cena({ campo: [[0, 'Spiteful Visions']] }); opCompra(c, 1); igual(vida(c, 1), 39, 'oponente também');
});
prova('Wheel of Fortune', 'cada jogador descarta a mão e compra sete', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Wheel of Fortune'], [0, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Ornithopter']] });
  joga(e, 'Wheel of Fortune'); igual(mao(e), 7); igual(mao(e, 1), 7); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant') && naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'descartaram');
});
// ---------- anjos ----------
prova('Dazzling Angel', 'voar; outra criatura sua entra: ganha 1', () => {
  const e = cena({ campo: [[0, 'Dazzling Angel']], mao: [[0, 'Ornithopter']] }); ok(M.temKw(e, objN(e, 0, 'Dazzling Angel'), 'voar'), 'voar'); joga(e, 'Ornithopter'); igual(vida(e, 0), 41);
});
prova('Angel of Vitality', 'voar; ganharia vida: +1; +2/+2 com 25 ou mais de vida', () => {
  const e = cena({ campo: [[0, 'Angel of Vitality'], ...terrenos(2, 0, 'Wastes')] }); const a = objN(e, 0, 'Angel of Vitality'); igual(pt(e, a), [4, 4], '40 de vida');
  comida(e); M.avancar(e); ativa(e, 'Food'); resolveTudo(e); igual(vida(e, 0), 44); e.jogs[0].vida = 24; igual(pt(e, a), [2, 2], '24 de vida');
});
prova('Bishop of Wings', 'Anjo seu entra: ganha 4; Anjo seu morre: Espírito 1/1 voador', () => {
  const e = cena({ campo: [[0, 'Bishop of Wings'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes'), [0, 'Swamp'], [0, 'Mountain']], mao: [[0, 'Dazzling Angel'], [0, 'Terminate']] });
  joga(e, 'Dazzling Angel'); igual(vida(e, 0), 44); joga(e, 'Terminate', alvoN(e, 'Dazzling Angel'));
  const s = fichas(e); igual(s.length, 1, 'Espírito'); ok(M.temKw(e, s[0], 'voar'), 'voador');
});
prova('Righteous Valkyrie', 'voar; outro Anjo/Clérigo seu entra: ganha a resistência; com 7+ acima da vida inicial, suas criaturas +2/+2', () => {
  const e = cena({ campo: [[0, 'Righteous Valkyrie'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Dazzling Angel']] }); const v = objN(e, 0, 'Righteous Valkyrie'); igual(pt(e, v), [2, 4], '2/4 (Scryfall)');
  joga(e, 'Dazzling Angel'); igual(vida(e, 0), 43, 'resistência 3 (o Dazzling só conta outra criatura)'); e.jogs[0].vida = 47; igual(pt(e, v), [4, 6], '47 = 40 + 7');
});
prova('Wrath of God', 'destrói todas as criaturas', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Wrath of God']] });
  joga(e, 'Wrath of God'); ok(!noCampo(e).some(n => n === 'Grizzly Bears' || n === 'Hill Giant'), 'sem criaturas');
});
