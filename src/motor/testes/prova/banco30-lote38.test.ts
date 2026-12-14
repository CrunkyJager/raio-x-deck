// src/motor/testes/prova/banco30-lote38.test.ts — T69 lote 38: banco de 30 por frequência (ataque: Alesha, Arabella, Aurelia,
// Commissar Severina Raine, Ingris Stingerquill, Kellogg, Mishra Claimed by Gix, Otharri, Zurgo Stormrender, Chivalric Alliance,
// Fervent Charge, Mardu Ascendancy, Rising of the Day, Windcrag Siege; compra de todos: Nekusar, Font of Mythos, Faerie Mastermind,
// Jace's Archivist, Master of the Feast, Scrawling Crawler, Seizan, Stormfist Crusader, Fevered Visions, Phyrexian Tyranny; Solphim).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG38;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const marcJ = (e: any, j: number, k: string) => (e.jogs[j].marc || {})[k] || 0;
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
/** o oponente compra n (efeito direto do motor), e as habilidades disparadas resolvem */
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
/** o próximo turno do oponente, parado no passo pedido */
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const criatura = (e: any, o: any) => M.temTipo(e, o, 'Creature');

// ---------- ataque ----------
prova('Alesha, Who Laughs at Fate', 'iniciativa; ataca: +1/+1 nela; ataque no turno: no fim, volta criatura do cemitério com VM ≤ poder dela', () => {
  const e = cena({ campo: [[0, 'Alesha, Who Laughs at Fate']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); const a = objN(e, 0, 'Alesha, Who Laughs at Fate');
  ok(M.temKw(e, a, 'primeiroAtaque'), 'primeiroAtaque'); ataca(e, ['Alesha, Who Laughs at Fate']); igual(mais1(a), 1, '+1/+1 ao atacar');
  passoFinal(e, ou(pega(e, 'Grizzly Bears'), sim)); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Bears voltou');
  const s = cena({ campo: [[0, 'Alesha, Who Laughs at Fate']] }); s.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); ate(s, 'atacar'); fecha(s, 'atacar'); passoFinal(s, ou(pega(s, 'Grizzly Bears'), sim));
  ok(!noCampo(s, 0).includes('Grizzly Bears'), 'sem ataque: nada');
});
prova('Arabella, Abandoned Doll', 'ataca: X de dano em cada oponente e ganha X (X = suas criaturas de poder 2 ou menos)', () => {
  const e = cena({ campo: [[0, 'Arabella, Abandoned Doll'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  ataca(e, ['Arabella, Abandoned Doll']); igual(vida(e, 0) - v0, 2, 'ganhou 2 (Arabella e Bears)'); igual(v1 - vida(e, 1), 2 + 1, '2 do gatilho + 1 do combate');
});
prova('Aurelia, the Law Above', 'voar, vigilância, pressa; ataque com 3+: compra 1; com 5+: 3 de dano em cada oponente e ganha 3', () => {
  const e = cena({ campo: [[0, 'Aurelia, the Law Above'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); const au = objN(e, 0, 'Aurelia, the Law Above');
  ok(['voar', 'vigilancia', 'pressa'].every(k => M.temKw(e, au, k)), 'voar, vigilância, pressa');
  const m0 = mao(e); ate(e, 'atacar'); for (const id of e.campo.filter((i: number) => e.objs[i].n === 'Grizzly Bears')) atacaCom(e, e.objs[id]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(mao(e) - m0, 1, '3 atacantes: compra 1');
  const f = cena({ campo: [[0, 'Aurelia, the Law Above'], ...Array(4).fill([0, 'Grizzly Bears'])] }); const v0 = vida(f, 0), n0 = mao(f);
  ate(f, 'atacar'); for (const id of f.campo.filter((i: number) => criatura(f, f.objs[i]) && f.objs[i].ctrl === 0)) atacaCom(f, f.objs[id]); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio());
  igual(mao(f) - n0, 1, '5 atacantes: compra 1'); igual(vida(f, 0) - v0, 3, 'ganhou 3'); igual(vida(f, 1), 40 - 3 - 4 - 8, '3 + combate (Aurelia 4 + 4 Bears)');
});
prova('Commissar Severina Raine', 'ataca: cada oponente perde X (outros atacantes); {2}, sacrifica outra criatura: ganha 2 e compra 1', () => {
  const e = cena({ campo: [[0, 'Commissar Severina Raine'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const v1 = vida(e, 1);
  ataca(e, ['Commissar Severina Raine', 'Grizzly Bears', 'Hill Giant']); igual(v1 - vida(e, 1), 2 + 2 + 2 + 3, '2 do gatilho + combate');
  const f = cena({ campo: [[0, 'Commissar Severina Raine'], [0, 'Grizzly Bears'], [0, 'Wastes'], [0, 'Wastes']] }); const v0 = vida(f, 0), m0 = mao(f);
  M.avancar(f); ativa(f, 'Commissar Severina Raine'); resolveTudo(f, pega(f, 'Grizzly Bears'));
  ok(naZona(f, 0, 'cemiterio').includes('Grizzly Bears'), 'sacrificou Bears'); igual([vida(f, 0) - v0, mao(f) - m0], [2, 1], '+2 vida, +1 carta');
});
prova('Ingris Stingerquill', 'voar; cada criatura sua que ataca causa 1 em cada oponente; {4}: ficha Cadet 2/2 e suas criaturas ganham pressa', () => {
  const e = cena({ campo: [[0, 'Ingris Stingerquill'], [0, 'Grizzly Bears']] }); const v1 = vida(e, 1); ok(M.temKw(e, objN(e, 0, 'Ingris Stingerquill'), 'voar'));
  ataca(e, ['Ingris Stingerquill', 'Grizzly Bears']); igual(v1 - vida(e, 1), 2 + 1 + 2, '1 por atacante + combate');
  const f = cena({ campo: [[0, 'Ingris Stingerquill'], ...terrenos(4, 0, 'Wastes')] }); M.avancar(f); ativa(f, 'Ingris Stingerquill'); resolveTudo(f);
  const c = fichas(f); igual(c.length, 1, '1 ficha'); igual(c[0].n, 'Cadet', 'chama Cadet'); igual(pt(f, c[0]), [2, 2]); ok(M.temKw(f, c[0], 'pressa'), 'pressa');
});
prova('Kellogg, Dangerous Mind', 'iniciativa, pressa; ataca: Tesouro; sacrifica 5 Tesouros: controle da criatura alvo enquanto tiver o Kellogg', () => {
  const e = cena({ campo: [[0, 'Kellogg, Dangerous Mind']] }); const k = objN(e, 0, 'Kellogg, Dangerous Mind'); ok(M.temKw(e, k, 'primeiroAtaque') && M.temKw(e, k, 'pressa'));
  ataca(e, ['Kellogg, Dangerous Mind']); igual(tesouros(e).length, 1, 'Tesouro');
  const f = cena({ campo: [[0, 'Kellogg, Dangerous Mind'], [1, 'Hill Giant']] }); for (let i = 0; i < 5; i++) M.criarFicha(f, 0, { nome: 'Treasure' } as any);
  M.avancar(f); ativa(f, 'Kellogg, Dangerous Mind'); resolveTudo(f, alvoN(f, 'Hill Giant', 1)); igual(tesouros(f).length, 0, 'sacrificou 5'); ok(objN(f, 0, 'Hill Giant'), 'Hill Giant é meu');
  M.mover(f, objN(f, 0, 'Kellogg, Dangerous Mind').id, 'cemiterio'); M.abe(f); ok(objN(f, 1, 'Hill Giant'), 'sem o Kellogg, volta');
});
prova('Mishra, Claimed by Gix', 'quando você ataca: cada oponente perde X e você ganha X (X = atacantes)', () => {
  const e = cena({ campo: [[0, 'Mishra, Claimed by Gix'], [0, 'Grizzly Bears']] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  ataca(e, ['Grizzly Bears']); igual(vida(e, 0) - v0, 1, 'ganhou 1'); igual(v1 - vida(e, 1), 1 + 2, '1 + combate');
});
prova("Otharri, Suns' Glory", 'voar, vínculo, pressa; ataca: marcador de experiência e 1 Rebelde 2/2 virado atacando por marcador', () => {
  const e = cena({ campo: [[0, "Otharri, Suns' Glory"]] }); const o = objN(e, 0, "Otharri, Suns' Glory"); ok(['voar', 'vinculoVida', 'pressa'].every(k => M.temKw(e, o, k)));
  const v1 = vida(e, 1); ataca(e, ["Otharri, Suns' Glory"]); igual(marcJ(e, 0, 'experience'), 1, '1 de experiência');
  const r = fichas(e); igual(r.length, 1, '1 Rebelde'); igual(pt(e, r[0]), [2, 2]); igual(v1 - vida(e, 1), 3 + 2, 'Otharri e o Rebelde batem');
});
prova('Zurgo Stormrender', 'mobilizar 1; ficha sua sai do campo: atacando compra 1, senão cada oponente perde 1', () => {
  const e = cena({ campo: [[0, 'Zurgo Stormrender']] }); ataca(e, ['Zurgo Stormrender']); igual(fichas(e).length, 1, 'Guerreiro da mobilização');
  const v1 = vida(e, 1); passoFinal(e); igual(fichas(e).length, 0, 'sacrificado no fim'); igual(v1 - vida(e, 1), 1, 'fora do combate: oponente perde 1');
});
prova('Chivalric Alliance', 'ataque com 2+: compra 1; {2}, descarta: Cavaleiro 2/2 com vigilância', () => {
  const e = cena({ campo: [[0, 'Chivalric Alliance'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const m0 = mao(e);
  ataca(e, ['Grizzly Bears', 'Hill Giant']); igual(mao(e) - m0, 1, '2 atacantes: compra');
  const s = cena({ campo: [[0, 'Chivalric Alliance'], [0, 'Grizzly Bears']] }); const s0 = mao(s); ataca(s, ['Grizzly Bears']); igual(mao(s) - s0, 0, '1 atacante: nada');
  const f = cena({ campo: [[0, 'Chivalric Alliance'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] });
  M.avancar(f); ativa(f, 'Chivalric Alliance'); resolveTudo(f, pega(f, 'Grizzly Bears')); ok(naZona(f, 0, 'cemiterio').includes('Grizzly Bears'), 'descartou');
  const c = fichas(f); igual(c.length, 1); igual(pt(f, c[0]), [2, 2]); ok(M.temKw(f, c[0], 'vigilancia'), 'vigilância');
});
prova('Fervent Charge', 'criatura sua ataca: +2/+2 até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Fervent Charge'], [0, 'Grizzly Bears']] }); const v1 = vida(e, 1); ataca(e, ['Grizzly Bears']);
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4], '+2/+2'); igual(v1 - vida(e, 1), 4, 'bateu 4');
});
prova('Mardu Ascendancy', 'criatura não-ficha sua ataca: Goblin 1/1 virado atacando; sacrifica: suas criaturas +0/+3', () => {
  const e = cena({ campo: [[0, 'Mardu Ascendancy'], [0, 'Grizzly Bears']] }); const v1 = vida(e, 1); ataca(e, ['Grizzly Bears']);
  const g = fichas(e); igual(g.length, 1, '1 Goblin'); igual(pt(e, g[0]), [1, 1]); igual(v1 - vida(e, 1), 3, 'Bears + Goblin');
  M.avancar(e); ativa(e, 'Mardu Ascendancy'); resolveTudo(e); ok(!noCampo(e, 0).includes('Mardu Ascendancy'), 'sacrificado');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 5], '+0/+3');
});
prova('Rising of the Day', 'suas criaturas têm pressa; lendárias suas +1/+0', () => {
  const e = cena({ campo: [[0, 'Rising of the Day'], [0, 'Grizzly Bears'], [0, 'Alesha, Who Laughs at Fate'], [1, 'Hill Giant']] });
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'pressa'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'pressa'), 'do oponente não');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'não-lendária igual'); igual(pt(e, objN(e, 0, 'Alesha, Who Laughs at Fate'))[0], 3, 'lendária +1/+0');
});
prova('Windcrag Siege', 'Mardu: gatilho de ataque dispara mais uma vez; Jeskai: na sua manutenção, Goblin 1/1 com vínculo e pressa', () => {
  const e = cena({ campo: [[0, 'Arabella, Abandoned Doll'], [0, 'Mountain'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Windcrag Siege']] }); M.avancar(e); conj(e, 'Windcrag Siege'); resolveTudo(e, nomeOp(/Mardu/i));
  const v0 = vida(e, 0); ataca(e, ['Arabella, Abandoned Doll']); igual(vida(e, 0) - v0, 2, 'Arabella dispara duas vezes (X = 1)');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Windcrag Siege']] }); M.avancar(f); conj(f, 'Windcrag Siege'); resolveTudo(f, nomeOp(/Jeskai/i));
  meuProximo(f, 'compra'); const g = fichas(f); igual(g.length, 1, 'Goblin'); igual(pt(f, g[0]), [1, 1]); ok(M.temKw(f, g[0], 'vinculoVida') && M.temKw(f, g[0], 'pressa'), 'vínculo e pressa');
});

// ---------- compra de todos ----------
prova('Nekusar, the Mindrazer', 'no passo de compra de cada jogador, ele compra 1 a mais; oponente compra: 1 de dano nele', () => {
  const e = cena({ campo: [[0, 'Nekusar, the Mindrazer']] }); const v1 = vida(e, 1); opCompra(e, 1); igual(v1 - vida(e, 1), 1, '1 de dano');
  const m0 = mao(e); meuProximo(e, 'principal1'); igual(mao(e) - m0, 2, 'compro 2 no meu passo de compra');
});
prova('Font of Mythos', 'no passo de compra de cada jogador, ele compra 2 a mais', () => {
  const e = cena({ campo: [[0, 'Font of Mythos']] }); const o0 = mao(e, 1); doOponente(e, 'principal1'); igual(mao(e, 1) - o0, 3, 'oponente compra 3');
  const m0 = mao(e); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(mao(e) - m0, 3, 'eu compro 3');
});
prova('Faerie Mastermind', 'lampejo, voar; oponente compra a 2ª carta no turno: você compra 1; {3}{U}: cada jogador compra 1', () => {
  const e = cena({ campo: [[0, 'Faerie Mastermind']] }); const f0 = objN(e, 0, 'Faerie Mastermind'); ok(M.temKw(e, f0, 'lampejo') && M.temKw(e, f0, 'voar'));
  const m0 = mao(e); opCompra(e, 1); igual(mao(e), m0, '1ª: nada'); opCompra(e, 1); igual(mao(e) - m0, 1, '2ª: compro 1'); opCompra(e, 1); igual(mao(e) - m0, 1, '3ª: nada');
  const f = cena({ campo: [[0, 'Faerie Mastermind'], [0, 'Island'], ...terrenos(3, 0, 'Wastes')] }); const a0 = mao(f), b0 = mao(f, 1);
  M.avancar(f); ativa(f, 'Faerie Mastermind'); resolveTudo(f); igual([mao(f) - a0, mao(f, 1) - b0], [1, 1], 'cada um compra 1');
});
prova("Jace's Archivist", '{U},{T}: cada jogador descarta a mão e compra o maior número descartado', () => {
  const e = cena({ campo: [[0, "Jace's Archivist"], [0, 'Island']], mao: [[0, 'Grizzly Bears']] }); for (let i = 0; i < 4; i++) e.por(1, 'Hill Giant', { zona: 'mao' });
  M.avancar(e); ativa(e, "Jace's Archivist"); resolveTudo(e); igual([mao(e), mao(e, 1)], [4, 4], 'os dois com 4');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'descartei'); igual(naZona(e, 1, 'cemiterio').filter(n => n === 'Hill Giant').length, 4, 'ele descartou');
});
prova('Master of the Feast', 'voar; na sua manutenção cada oponente compra 1', () => {
  const e = cena({ campo: [[0, 'Master of the Feast']] }); ok(M.temKw(e, objN(e, 0, 'Master of the Feast'), 'voar'));
  meuProximo(e, 'manutencao'); const o0 = mao(e, 1); andaAte(e, 'compra'); igual(mao(e, 1) - o0, 1, 'oponente comprou 1');
});
prova('Scrawling Crawler', 'na sua manutenção cada jogador compra 1; oponente compra: perde 1', () => {
  const e = cena({ campo: [[0, 'Scrawling Crawler']] }); const v1 = vida(e, 1); opCompra(e, 2); igual(v1 - vida(e, 1), 2, 'perde 1 por carta');
  meuProximo(e, 'manutencao'); const m0 = mao(e), o0 = mao(e, 1), w1 = vida(e, 1); andaAte(e, 'compra');
  igual([mao(e) - m0, mao(e, 1) - o0, w1 - vida(e, 1)], [1, 1, 1], 'cada um compra 1; o oponente perde 1');
});
prova('Seizan, Perverter of Truth', 'na manutenção de cada jogador, ele perde 2 e compra 2', () => {
  const e = cena({ campo: [[0, 'Seizan, Perverter of Truth']] }); doOponente(e, 'manutencao'); const o0 = mao(e, 1), w1 = vida(e, 1); andaAte(e, 'principal1');
  igual([mao(e, 1) - o0, w1 - vida(e, 1)], [3, 2], 'oponente: 2 + a compra do turno, -2 vida');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); const m0 = mao(e), v0 = vida(e, 0); andaAte(e, 'principal1');
  igual([mao(e) - m0, v0 - vida(e, 0)], [3, 2], 'eu: 2 + a compra do turno, -2 vida');
});
prova('Stormfist Crusader', 'ameaça; na sua manutenção cada jogador compra 1 e perde 1', () => {
  const e = cena({ campo: [[0, 'Stormfist Crusader']] }); ok(M.temKw(e, objN(e, 0, 'Stormfist Crusader'), 'ameaca'), 'ameaça');
  meuProximo(e, 'manutencao'); const m0 = mao(e), o0 = mao(e, 1), v0 = vida(e, 0), v1 = vida(e, 1); andaAte(e, 'compra');
  igual([mao(e) - m0, mao(e, 1) - o0, v0 - vida(e, 0), v1 - vida(e, 1)], [1, 1, 1, 1]);
});
prova('Fevered Visions', 'no passo final de cada jogador ele compra 1; oponente com 4+ na mão: 2 de dano', () => {
  const e = cena({ campo: [[0, 'Fevered Visions']] }); const m0 = mao(e); passoFinal(e); igual(mao(e) - m0, 1, 'compro 1 no meu final');
  const f = cena({ campo: [[0, 'Fevered Visions']] }); for (let i = 0; i < 4; i++) f.por(1, 'Hill Giant', { zona: 'mao' }); doOponente(f, 'final'); igual(f.turno.ativo, 1);
  const o0 = mao(f, 1), v1 = vida(f, 1); M.avancar(f); resolveTudo(f); igual(mao(f, 1) - o0, 1, 'oponente comprou'); igual(v1 - vida(f, 1), 2, '4+ na mão: 2 de dano');
});
prova('Phyrexian Tyranny', 'jogador compra: perde 2 a menos que pague {2}', () => {
  const e = cena({ campo: [[0, 'Phyrexian Tyranny']] }); const v0 = vida(e, 0); M.comprar(e, 0, 1); segue(e); resolveTudo(e); igual(v0 - vida(e, 0), 2, 'sem mana: perde 2');
  const f = cena({ campo: [[0, 'Phyrexian Tyranny'], [0, 'Wastes'], [0, 'Wastes']] }); const w0 = vida(f, 0); M.comprar(f, 0, 1); segue(f);
  resolveTudo(f, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1); igual(vida(f, 0), w0, 'pagou {2}');
});
prova('Solphim, Mayhem Dominus', 'dano fora de combate de fonte sua no oponente ou permanente dele: dobra', () => {
  const e = cena({ campo: [[0, 'Solphim, Mayhem Dominus'], [0, 'Mountain'], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt'], [0, 'Shock']] }); const v1 = vida(e, 1);
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(v1 - vida(e, 1), 6, 'Bolt dobrado');
  M.avancar(e); conj(e, 'Shock'); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Shock dobrado mata o Gigante 3/3');
  const f = cena({ campo: [[0, 'Solphim, Mayhem Dominus'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const v0 = vida(f, 0);
  M.avancar(f); conj(f, 'Lightning Bolt'); resolveTudo(f, alvoJ(0)); igual(v0 - vida(f, 0), 3, 'em mim não dobra');
});
