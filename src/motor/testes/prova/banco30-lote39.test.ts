// src/motor/testes/prova/banco30-lote39.test.ts — T69 lote 39: banco de 30 por frequência (Izzet/compra: Ghyrson Starn, The Locust God,
// Baleful Mastery, Dream Fracture, Ob Nixilis the Hate-Twisted; anjos: Giada, Angel of Destiny, Angel of Jubilation, Angelic Field Marshal,
// Archangel of Tithes, Battle Angels of Tyr, Firemane Commando, Lyra, Sephara, Serra's Emissary, Valkyrie Harbinger, Angelic Accord,
// Authority of the Consuls, Court of Grace; artefatos: Archaeomancer's Map, The Book of Exalted Deeds, The Wind Crystal, Urza's Incubator;
// terrenos: Bonders' Enclave, Cavern of Souls, Emeria, Minas Tirith, Nykthos, War Room).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG39;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
/** conjura pelo custo normal (normal = true) ou pelo alternativo, quando a carta oferece os dois */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, loga(f)); };
/** não ataca: fecha a declaração de atacantes vazia */
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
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

// ---------- Izzet / compra ----------
reprovada('Ghyrson Starn, Kelermorph', 'resguardo {2}; outra fonte sua causa exatamente 1 de dano: Ghyrson causa 2 no mesmo alvo', '1 de dano de outra fonte minha (Llanowar Elves em combate, Prodigal Pyromancer) não dispara os 2 do Ghyrson', () => {
  const e = cena({ campo: [[0, 'Ghyrson Starn, Kelermorph'], [0, 'Llanowar Elves']] }); ok(M.temKw(e, objN(e, 0, 'Ghyrson Starn, Kelermorph'), 'resguardo'), 'resguardo');
  const v1 = vida(e, 1); ataca(e, ['Llanowar Elves']); igual(v1 - vida(e, 1), 3, '1 do Elfo + 2 do Ghyrson');
  const s = cena({ campo: [[0, 'Ghyrson Starn, Kelermorph'], [0, 'Grizzly Bears']] }); ataca(s, ['Grizzly Bears']); igual(40 - vida(s, 1), 2, '2 de dano não dispara');
  const g = cena({ campo: [[0, 'Ghyrson Starn, Kelermorph']] }); ataca(g, ['Ghyrson Starn, Kelermorph']); igual(40 - vida(g, 1), 3, 'o próprio Ghyrson não conta ("outra fonte")');
});
prova('The Locust God', 'voar; você compra: Inseto 1/1 azul e vermelho com voar e pressa; {2}{U}{R}: compra e descarta; morre: volta à mão no próximo passo final', () => {
  const e = cena({ campo: [[0, 'The Locust God'], [0, 'Island'], [0, 'Mountain'], ...terrenos(2, 0, 'Wastes')] }); ok(M.temKw(e, objN(e, 0, 'The Locust God'), 'voar'), 'voar');
  M.comprar(e, 0, 1); segue(e); resolveTudo(e); let f = fichas(e); igual(f.length, 1, '1 Inseto'); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'voar') && M.temKw(e, f[0], 'pressa'), 'voar e pressa');
  const m0 = mao(e), c0 = naZona(e, 0, 'cemiterio').length; M.avancar(e); ativa(e, 'The Locust God'); resolveTudo(e);
  igual([mao(e) - m0, naZona(e, 0, 'cemiterio').length - c0], [0, 1], 'comprou 1 e descartou 1'); igual(fichas(e).length, 2, 'a compra fez outro Inseto');
  const d = cena({ campo: [[0, 'The Locust God'], ...terrenos(4, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Typhoid Rats']] }); joga(d, 'Murder', alvoN(d, 'The Locust God'));
  ok(naZona(d, 0, 'cemiterio').includes('The Locust God'), 'morreu'); igual(d.turno.passo, 'principal1'); passoFinal(d); ok(naZona(d, 0, 'mao').includes('The Locust God'), 'voltou à mão no passo final');
});
prova('Baleful Mastery', 'exila criatura ou planeswalker alvo; pagando {1}{B} no lugar do custo, um oponente compra 1', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, 'Baleful Mastery'], [0, 'Typhoid Rats']] }); const o0 = mao(e, 1);
  jogaCusto(e, 'Baleful Mastery', true, alvoN(e, 'Hill Giant', 1));
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado'); igual(mao(e, 1) - o0, 0, 'custo cheio: ninguém compra'); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length, 4, 'pagou {3}{B}');
  const f = cena({ campo: [...terrenos(5, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, 'Baleful Mastery'], [0, 'Typhoid Rats']] }); const p0 = mao(f, 1);
  jogaCusto(f, 'Baleful Mastery', false, alvoN(f, 'Hill Giant', 1)); ok(naZona(f, 1, 'exilio').includes('Hill Giant'), 'exilado por {1}{B}'); igual(f.campo.filter((i: number) => f.objs[i].ctrl === 0 && f.objs[i].virada).length, 2, 'pagou só {1}{B}'); igual(mao(f, 1) - p0, 1, 'oponente compra 1');
});
prova('Dream Fracture', 'anula a mágica alvo; o controlador dela compra 1; você compra 1', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Dream Fracture']] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Dream Fracture'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), ['Brainstorm'], 'anulada'); igual([mao(e), mao(e, 1)], [1, 1], 'cada um comprou 1 (Brainstorm não resolveu)');
});
prova('Ob Nixilis, the Hate-Twisted', 'oponente compra: 1 de dano nele; −2: destrói a criatura alvo e o controlador compra 2', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, 'Ob Nixilis, the Hate-Twisted']] }); joga(e, 'Ob Nixilis, the Hate-Twisted');
  const ob = objN(e, 0, 'Ob Nixilis, the Hate-Twisted'); igual((ob.marc as any).loyalty, 5, 'lealdade 5');
  const v1 = vida(e, 1); opCompra(e, 1); igual(v1 - vida(e, 1), 1, '1 de dano por carta');
  const o0 = mao(e, 1), w1 = vida(e, 1); M.avancar(e); ativa(e, 'Ob Nixilis, the Hate-Twisted'); resolveTudo(e, alvoN(e, 'Hill Giant', 1));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruído'); igual((ob.marc as any).loyalty, 3, '−2'); igual([mao(e, 1) - o0, w1 - vida(e, 1)], [2, 2], 'compra 2 e leva 2');
});

// ---------- anjos ----------
reprovada('Giada, Font of Hope', 'voar, vigilância; outro Anjo seu entra com +1/+1 por Anjo que você já controla; {T}: {W} só para mágica de Anjo', 'o Anjo que entra conta a si mesmo: com 1 Anjo antes entra com 2 marcadores, com 2 antes entra com 3', () => {
  const e = cena({ campo: [[0, 'Giada, Font of Hope'], ...terrenos(3, 0, 'Plains')], mao: [[0, 'Angel of Jubilation'], [0, 'Serra Angel']] });
  const g = objN(e, 0, 'Giada, Font of Hope'); ok(M.temKw(e, g, 'voar') && M.temKw(e, g, 'vigilancia'), 'voar e vigilância');
  joga(e, 'Angel of Jubilation'); igual(mais1(objN(e, 0, 'Angel of Jubilation')), 1, '1 Anjo antes: +1'); ok(g.virada, 'Giada pagou o {W} do Anjo');
  const s = cena({ campo: [[0, 'Giada, Font of Hope'], [0, 'Serra Angel'], ...terrenos(4, 0, 'Plains')], mao: [[0, 'Angel of Jubilation'], [0, 'Hill Giant']] });
  joga(s, 'Angel of Jubilation'); igual(mais1(objN(s, 0, 'Angel of Jubilation')), 2, '2 Anjos antes: +2');
  const n = cena({ campo: [[0, 'Giada, Font of Hope'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'The Wind Crystal'], [0, 'Lyra, Archangel of Dawn']] });
  ok(podeConjurar(n, 'Lyra, Archangel of Dawn'), 'o {W} da Giada paga Anjo'); ok(!podeConjurar(n, 'Mind Stone') && !n.perg.ops.some((o: any) => o.a === 'conjurar' && n.objs[o.id].n === 'The Wind Crystal'), 'não paga o que não é Anjo');
});
prova('Angel of Destiny', 'voar, golpe duplo; criatura sua causa dano de combate a jogador: você e ele ganham esse tanto; no seu passo final com 15+ acima da vida inicial, quem ela atacou perde', () => {
  const e = cena({ campo: [[0, 'Angel of Destiny']] }); const a = objN(e, 0, 'Angel of Destiny'); ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'golpeDuplo'), 'voar e golpe duplo');
  ataca(e, ['Angel of Destiny']); igual([vida(e, 0), vida(e, 1)], [44, 40], '2+2 de dano: eu +4; ele −4 +4');
  passoFinal(e); ok(!e.jogs[1].saiu && !e.fim, 'com 44 de vida ninguém perde');
  const f = cena({ campo: [[0, 'Angel of Destiny']] }); f.jogs[0].vida = 55; ataca(f, ['Angel of Destiny']); passoFinal(f);
  ok(f.fim && f.fim.vencedor === 0, 'atacado perde o jogo');
  const s = cena({ campo: [[0, 'Angel of Destiny']] }); s.jogs[0].vida = 60; semAtacar(s); passoFinal(s); ok(!s.fim, 'sem atacar, ninguém perde');
  const p = cena({ campo: [[0, 'Angel of Destiny']] }); p.jogs[0].vida = 50; ataca(p, ['Angel of Destiny']); igual(vida(p, 0), 54); passoFinal(p); ok(!p.fim, '54 de vida (14 acima): ninguém perde');
});
prova('Angel of Jubilation', 'voar; outras criaturas não pretas suas +1/+1; ninguém paga vida nem sacrifica criatura para conjurar ou ativar', () => {
  const e = cena({ campo: [[0, 'Angel of Jubilation'], [0, 'Grizzly Bears'], [0, 'Typhoid Rats'], [1, 'Hill Giant']] }); const a = objN(e, 0, 'Angel of Jubilation');
  ok(M.temKw(e, a, 'voar'), 'voar'); igual(pt(e, a), [3, 3], 'ela não'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], '+1/+1');
  igual(pt(e, objN(e, 0, 'Typhoid Rats')), [1, 1], 'preta não'); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3], 'do oponente não');
  const c = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'War Room'], [0, 'Commissar Severina Raine'], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')] });
  ok(temAtivar(c, 'War Room') && temAtivar(c, 'Commissar Severina Raine'), 'controle: sem o Anjo as duas ativam');
  const f = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Angel of Jubilation'], [0, 'War Room'], [0, 'Commissar Severina Raine'], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')] });
  ok(!temAtivar(f, 'War Room'), 'não paga vida'); ok(!temAtivar(f, 'Commissar Severina Raine'), 'não sacrifica criatura');
});
prova('Angelic Field Marshal', 'voar; tenente: com o seu comandante no campo, ela +2/+2 e suas criaturas têm vigilância', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Angelic Field Marshal'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const a = objN(e, 0, 'Angelic Field Marshal');
  ok(M.temKw(e, a, 'voar'), 'voar'); igual(pt(e, a), [3, 3], 'sem comandante 3/3'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'vigilancia'), 'sem vigilância');
  const s = e.por(0, 'Sram, Senior Edificer'); s.cmd = true; igual(pt(e, a), [5, 5], 'com comandante 5/5');
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'vigilancia') && M.temKw(e, a, 'vigilancia'), 'vigilância'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'vigilancia'), 'do oponente não');
});
prova('Archangel of Tithes', 'voar; desvirada: atacar o dono custa {1} por criatura; atacando: bloquear custa {1} por criatura', () => {
  const e = cena({ campo: [[1, 'Archangel of Tithes'], [0, 'Grizzly Bears'], [0, 'Wastes']] }); ok(M.temKw(e, objN(e, 1, 'Archangel of Tithes'), 'voar'), 'voar');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); igual(e.perg && e.perg.tipo, 'custoCombate', 'pergunta o custo'); igual(e.perg.ctx.custo, { g: 1, p: [] });
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pagar')); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38, 'pagou e bateu');
  const s = cena({ campo: [[1, 'Archangel of Tithes'], [0, 'Grizzly Bears']] }); ataca(s, ['Grizzly Bears']); igual(vida(s, 1), 40, 'sem {1}, não ataca');
  const v = cena({ campo: [[1, 'Archangel of Tithes', { virada: true }], [0, 'Grizzly Bears']] }); ataca(v, ['Grizzly Bears']); igual(vida(v, 1), 38, 'Arcanjo virado: ataque livre');
  const b = cena({ campo: [[0, 'Archangel of Tithes'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); ate(b, 'atacar'); atacaCom(b, objN(b, 0, 'Archangel of Tithes')); atacaCom(b, objN(b, 0, 'Grizzly Bears')); fecha(b, 'atacar');
  andaAte(b, 'principal2'); igual(vida(b, 1), 40 - 3 - 2, 'oponente sem mana não bloqueia'); ok(noCampo(b, 0).includes('Grizzly Bears'), 'Bears vivo');
});
prova('Battle Angels of Tyr', 'voar, miríade; dano de combate em jogador: compra se ele tem mais cartas, Tesouro se tem mais terrenos, +3 de vida se tem mais vida', () => {
  const e = cena({ campo: [[0, 'Battle Angels of Tyr'], [1, 'Island'], [1, 'Island']] }); const a = objN(e, 0, 'Battle Angels of Tyr'); ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'miriade'), 'voar e miríade');
  for (let i = 0; i < 3; i++) e.por(1, 'Hill Giant', { zona: 'mao' }); e.jogs[0].vida = 30; const m0 = mao(e);
  ataca(e, ['Battle Angels of Tyr']); igual(vida(e, 1), 36, '4 de dano'); igual(mao(e) - m0, 1, 'ele tem mais cartas: compro');
  igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1, 'ele tem mais terrenos: Tesouro'); igual(vida(e, 0), 33, 'ele tem mais vida: +3');
  const s = cena({ campo: [[0, 'Battle Angels of Tyr'], [0, 'Wastes']] }); s.por(0, 'Hill Giant', { zona: 'mao' }); const s0 = mao(s);
  ataca(s, ['Battle Angels of Tyr']); igual([mao(s) - s0, fichas(s).length, vida(s, 0)], [0, 0, 40], 'ele não tem mais nada: nada');
});
prova('Firemane Commando', 'voar; você ataca com 2+: compra 1; outro jogador ataca com 2+ e nenhuma em você: ele compra 1', () => {
  const e = cena({ campo: [[0, 'Firemane Commando'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Firemane Commando'), 'voar'), 'voar');
  const m0 = mao(e); ataca(e, ['Firemane Commando', 'Grizzly Bears']); igual(mao(e) - m0, 1, '2 atacantes: compro 1');
  const s = cena({ campo: [[0, 'Firemane Commando'], [0, 'Grizzly Bears']] }); const s0 = mao(s); ataca(s, ['Grizzly Bears']); igual(mao(s) - s0, 0, '1 atacante: nada');
  const t = cena({ jogs: 3, campo: [[1, 'Firemane Commando'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const t0 = mao(t);
  ate(t, 'atacar'); atacaCom(t, objN(t, 0, 'Grizzly Bears'), { jog: 2 }); atacaCom(t, objN(t, 0, 'Hill Giant'), { jog: 2 }); fecha(t, 'atacar'); andaAte(t, 'principal2', semBloqueio());
  igual(mao(t) - t0, 1, 'ataquei só o terceiro: eu compro 1'); igual(vida(t, 2), 35, 'bateu no terceiro');
  const u = cena({ jogs: 3, campo: [[1, 'Firemane Commando'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const u0 = mao(u);
  ate(u, 'atacar'); atacaCom(u, objN(u, 0, 'Grizzly Bears'), { jog: 2 }); atacaCom(u, objN(u, 0, 'Hill Giant'), { jog: 1 }); fecha(u, 'atacar'); andaAte(u, 'principal2', semBloqueio());
  igual(mao(u) - u0, 0, 'uma atacou o dono do Commando: nada');
});
prova('Lyra, Archangel of Dawn', 'voar; você ganha vida: +1/+1 em cada Anjo seu', () => {
  const e = cena({ campo: [[0, 'Lyra, Archangel of Dawn'], [0, 'Serra Angel'], [0, 'Grizzly Bears'], [1, 'Serra Angel']] }); ok(M.temKw(e, objN(e, 0, 'Lyra, Archangel of Dawn'), 'voar'), 'voar');
  ganha(e, 2); igual([mais1(objN(e, 0, 'Lyra, Archangel of Dawn')), mais1(objN(e, 0, 'Serra Angel')), mais1(objN(e, 0, 'Grizzly Bears')), mais1(objN(e, 1, 'Serra Angel'))], [1, 1, 0, 0], 'só os meus Anjos');
  M.ganharVida(e, 1, 2); segue(e); resolveTudo(e); igual(mais1(objN(e, 0, 'Serra Angel')), 1, 'oponente ganha vida: nada');
});
prova("Sephara, Sky's Blade", 'pode pagar {W} e virar 4 criaturas com voar no lugar do custo; voar, vínculo; outras suas com voar são indestrutíveis', () => {
  const e = cena({ campo: [[0, 'Plains'], ...Array(4).fill([0, 'Ornithopter']), [0, 'Grizzly Bears']], mao: [[0, "Sephara, Sky's Blade"]] });
  joga(e, "Sephara, Sky's Blade"); const s = objN(e, 0, "Sephara, Sky's Blade"); ok(s, 'entrou pelo custo alternativo');
  igual(e.campo.filter((i: number) => e.objs[i].n === 'Ornithopter' && e.objs[i].virada).length, 4, 'virou os 4 voadores'); ok(objN(e, 0, 'Plains').virada, 'pagou {W}');
  ok(M.temKw(e, s, 'voar') && M.temKw(e, s, 'vinculoVida'), 'voar e vínculo'); ok(M.temKw(e, objN(e, 0, 'Ornithopter'), 'indestrutivel'), 'voador indestrutível');
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'indestrutivel'), 'sem voar não'); ok(!M.temKw(e, s, 'indestrutivel'), 'ela mesma não');
  const f = cena({ campo: [[0, 'Plains'], ...Array(3).fill([0, 'Ornithopter']), [0, 'Grizzly Bears']], mao: [[0, "Sephara, Sky's Blade"]] }); ok(!podeConjurar(f, "Sephara, Sky's Blade"), 'com 3 voadores não dá');
});
prova("Serra's Emissary", 'voar; ao entrar escolha um tipo de carta: você e suas criaturas têm proteção contra ele', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Plains'), [0, 'Mountain'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, "Serra's Emissary"], [0, 'Lightning Bolt']] });
  joga(e, "Serra's Emissary", tipoEsc(/Instant|M[aá]gica instant/i)); const s = objN(e, 0, "Serra's Emissary"); ok(s && M.temKw(e, s, 'voar'), 'voar');
  M.avancar(e); conj(e, 'Lightning Bolt'); igual(e.perg.tipo, 'alvo', 'pede alvo');
  const al = e.perg.ops.map((o: any) => o.jog !== undefined ? 'j' + o.jog : e.objs[o.o]?.n); ok(al.includes('j1') && al.includes('Hill Giant'), 'oponente e criatura dele são alvo: ' + al);
  ok(!al.includes('j0') && !al.includes('Grizzly Bears') && !al.includes("Serra's Emissary"), 'eu e minhas criaturas protegidos de instantânea: ' + al);
});
prova('Valkyrie Harbinger', 'voar, vínculo; em cada passo final, se você ganhou 4+ de vida no turno: Anjo 4/4 com voar e vigilância', () => {
  const e = cena({ campo: [[0, 'Valkyrie Harbinger']] }); const h = objN(e, 0, 'Valkyrie Harbinger'); ok(M.temKw(e, h, 'voar') && M.temKw(e, h, 'vinculoVida'), 'voar e vínculo');
  ataca(e, ['Valkyrie Harbinger']); igual(vida(e, 0), 44, 'vínculo: +4'); passoFinal(e); const f = fichas(e); igual(f.length, 1, '1 Anjo'); igual(pt(e, f[0]), [4, 4]);
  ok(M.temKw(e, f[0], 'voar') && M.temKw(e, f[0], 'vigilancia'), 'voar e vigilância');
  const s = cena({ campo: [[0, 'Valkyrie Harbinger']] }); ganha(s, 3); semAtacar(s); passoFinal(s); igual(fichas(s).length, 0, '3 de vida: nada');
  const o = cena({ campo: [[0, 'Valkyrie Harbinger']] }); semAtacar(o); doOponente(o, 'principal1'); ganha(o, 4); andaAte(o, 'final'); igual(o.turno.ativo, 1); M.avancar(o); resolveTudo(o); igual(fichas(o).length, 1, 'no passo final do oponente também');
});
prova('Angelic Accord', 'em cada passo final, se você ganhou 4+ de vida no turno: Anjo 4/4 com voar', () => {
  const e = cena({ campo: [[0, 'Angelic Accord']] }); ganha(e, 4); passoFinal(e); const f = fichas(e); igual(f.length, 1, '1 Anjo'); igual(pt(e, f[0]), [4, 4]); ok(M.temKw(e, f[0], 'voar'), 'voar');
  const s = cena({ campo: [[0, 'Angelic Accord']] }); ganha(s, 3); passoFinal(s); igual(fichas(s).length, 0, '3 de vida: nada');
  const o = cena({ campo: [[0, 'Angelic Accord']] }); doOponente(o, 'principal1'); ganha(o, 2); ganha(o, 2); andaAte(o, 'final'); igual(o.turno.ativo, 1); M.avancar(o); resolveTudo(o); igual(fichas(o).length, 1, 'no passo final do oponente (2+2)');
});
prova('Authority of the Consuls', 'criaturas dos oponentes entram viradas; criatura de oponente entra: você ganha 1', () => {
  const e = cena({ campo: [[0, 'Authority of the Consuls']] }); oponenteConjura(e, 'Ornithopter'); resolveTudo(e);
  const o = objN(e, 1, 'Ornithopter'); ok(o, 'entrou'); ok(o.virada, 'virada'); igual(vida(e, 0), 41, 'ganhei 1');
  const s = cena({ campo: [[0, 'Authority of the Consuls'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); joga(s, 'Grizzly Bears');
  ok(!objN(s, 0, 'Grizzly Bears').virada, 'a minha entra desvirada'); igual(vida(s, 0), 40, 'a minha não dá vida');
});
prova('Court of Grace', 'entra: você vira monarca; na sua manutenção: Espírito 1/1 com voar, ou Anjo 4/4 com voar se você é monarca', () => {
  const e = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, 'Court of Grace']] }); joga(e, 'Court of Grace'); igual(e.monarca, 0, 'monarca');
  meuProximo(e, 'compra'); const f = fichas(e); igual(f.length, 1, '1 ficha'); igual(pt(e, f[0]), [4, 4], 'monarca: Anjo 4/4'); ok(M.temKw(e, f[0], 'voar'), 'voar');
  const s = cena({ campo: [[0, 'Court of Grace']] }); ok(s.monarca == null, 'sem monarca'); meuProximo(s, 'compra'); const g = fichas(s); igual(g.length, 1, '1 ficha'); igual(pt(s, g[0]), [1, 1], 'sem coroa: Espírito 1/1'); ok(M.temKw(s, g[0], 'voar'), 'voar');
});

// ---------- artefatos ----------
prova("Archaeomancer's Map", 'entra: busca até 2 Planícies básicas para a mão; terreno de oponente entra e ele tem mais terrenos: pode pôr um terreno da mão no campo', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, "Archaeomancer's Map"]] }); for (let i = 0; i < 3; i++) e.por(0, 'Plains', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  joga(e, "Archaeomancer's Map", ou(pega(e, 'Plains'), sim)); igual(naZona(e, 0, 'mao'), ['Plains', 'Plains'], '2 Planícies na mão');
  e.por(1, 'Island'); segue(e); resolveTudo(e, ou(sim, pega(e, 'Plains'))); igual(naZona(e, 0, 'mao').length, 2, 'ele tem menos terrenos: nada');
  for (let i = 0; i < 3; i++) e.por(1, 'Island'); segue(e); resolveTudo(e, ou(sim, pega(e, 'Plains')));
  ok(naZona(e, 0, 'mao').length < 2, 'ele passou de mim: desci terreno da mão'); ok(noCampo(e, 0).filter(n => n === 'Plains').length > 3, 'Planície no campo');
});
prova('The Book of Exalted Deeds', 'no seu passo final, se ganhou 3+ de vida: Anjo 3/3 com voar; {W}{W}{W},{T}, exila: marcador no Anjo alvo e você não perde o jogo', () => {
  const e = cena({ campo: [[0, 'The Book of Exalted Deeds']] }); ganha(e, 3); passoFinal(e); const f = fichas(e); igual(f.length, 1, '1 Anjo'); igual(pt(e, f[0]), [3, 3]); ok(M.temKw(e, f[0], 'voar'), 'voar');
  const s = cena({ campo: [[0, 'The Book of Exalted Deeds']] }); ganha(s, 2); passoFinal(s); igual(fichas(s).length, 0, '2 de vida: nada');
  const a = cena({ campo: [[0, 'The Book of Exalted Deeds'], [0, 'Serra Angel'], ...terrenos(3, 0, 'Plains')] }); M.avancar(a); ativa(a, 'The Book of Exalted Deeds'); resolveTudo(a, alvoN(a, 'Serra Angel'));
  ok(naZona(a, 0, 'exilio').includes('The Book of Exalted Deeds'), 'Livro exilado'); igual((objN(a, 0, 'Serra Angel').marc as any).enlightened, 1, 'marcador');
  a.jogs[0].vida = 0; M.abe(a); ok(!a.jogs[0].saiu && !a.fim, 'com 0 de vida não perco');
  const c = cena({ campo: [[0, 'Serra Angel']] }); c.jogs[0].vida = 0; M.abe(c); ok(c.jogs[0].saiu || c.fim, 'controle: sem o Livro, 0 de vida perde');
});
prova('The Wind Crystal', 'mágicas brancas suas custam {1} a menos; vida que você ganha dobra; {4}{W}{W},{T}: suas criaturas ganham voar e vínculo', () => {
  const e = cena({ campo: [[0, 'The Wind Crystal'], ...terrenos(3, 0, 'Plains')], mao: [[0, 'Angel of Jubilation'], [0, 'Hill Giant']] }); ok(podeConjurar(e, 'Angel of Jubilation'), '{1}{W}{W}{W} sai com 3 terrenos');
  const c = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, 'Angel of Jubilation']] }); ok(!podeConjurar(c, 'Angel of Jubilation'), 'controle: sem o Cristal não');
  const n = cena({ campo: [[0, 'The Wind Crystal'], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Hill Giant']] }); ok(!podeConjurar(n, 'Hill Giant'), 'vermelha não tem desconto');
  ganha(e, 3); igual(vida(e, 0), 46, 'ganha o dobro');
  const a = cena({ campo: [[0, 'The Wind Crystal'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(2, 0, 'Plains'), ...terrenos(4, 0, 'Wastes')] }); M.avancar(a); ativa(a, 'The Wind Crystal'); resolveTudo(a);
  const b = objN(a, 0, 'Grizzly Bears'); ok(M.temKw(a, b, 'voar') && M.temKw(a, b, 'vinculoVida'), 'voar e vínculo'); ok(!M.temKw(a, objN(a, 1, 'Hill Giant'), 'voar'), 'do oponente não');
});
prova("Urza's Incubator", 'ao entrar escolha um tipo de criatura; mágicas de criatura desse tipo custam {2} a menos', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, "Urza's Incubator"], [0, 'Hill Giant'], [0, 'Grizzly Bears'], [0, 'Ornithopter']] }); joga(e, "Urza's Incubator", tipoEsc(/Giant/));
  igual(objN(e, 0, "Urza's Incubator").escolha, { tipo: 'Giant' }, 'escolheu Gigante'); igual(e.turno.passo, 'principal1'); e.por(0, 'Mountain'); e.por(0, 'Mountain'); segue(e); ok(podeConjurar(e, 'Hill Giant'), 'Gigante ({3}{R}) sai com 2 Montanhas');
  const c = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, "Urza's Incubator"], [0, 'Hill Giant'], [0, 'Grizzly Bears'], [0, 'Ornithopter']] }); joga(c, "Urza's Incubator", tipoEsc(/Bear/));
  c.por(0, 'Mountain'); c.por(0, 'Mountain'); segue(c); igual(c.turno.passo, 'principal1'); ok(podeConjurar(c, 'Ornithopter'), 'tem ação'); ok(!podeConjurar(c, 'Hill Giant'), 'outro tipo: sem desconto');
});

// ---------- terrenos ----------
prova("Bonders' Enclave", '{T}: {C}; {3},{T}: compra 1, só se você controla criatura de poder 4+', () => {
  const e = cena({ campo: [[0, "Bonders' Enclave"], [0, 'Serra Angel'], ...terrenos(3, 0, 'Wastes')] }); const m0 = mao(e); M.avancar(e); ativa(e, "Bonders' Enclave"); resolveTudo(e); igual(mao(e) - m0, 1, 'comprou');
  ok(objN(e, 0, "Bonders' Enclave").virada, 'virou');
  const s = cena({ campo: [[0, "Bonders' Enclave"], [0, 'Hill Giant'], [1, 'Serra Angel'], ...terrenos(3, 0, 'Wastes')] }); ok(!temAtivar(s, "Bonders' Enclave"), 'poder 3 (e 4 só do oponente): não ativa');
  const m = cena({ campo: [[0, "Bonders' Enclave"]], mao: [[0, 'Ornithopter'], [0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C} paga o Sol Ring');
});
reprovada('Cavern of Souls', 'ao entrar escolha um tipo de criatura; {T}: {C}; {T}: qualquer cor só para criatura do tipo, que não pode ser anulada', 'a criatura do tipo paga com a mana colorida da Caverna é anulada pelo Counterspell (o não-pode-ser-anulada da mana não é lido)', () => {
  const e = cena({ campo: [[0, 'Wastes'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Cavern of Souls'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.por(1, 'Counterspell', { zona: 'mao' });
  jogaTerreno(e, 'Cavern of Souls', tipoEsc(/Bear/)); ok(noCampo(e, 0).includes('Cavern of Souls'), 'no campo'); ok(!podeConjurar(e, 'Llanowar Elves'), 'Elfo ({G}) não sai: a cor é só para Urso');
  conj(e, 'Grizzly Bears'); for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  if (e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell')) { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e); }
  else resolveTudo(e);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso não foi anulado');
  const c = cena({ campo: [[0, 'Wastes'], [0, 'Forest'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Grizzly Bears']] }); c.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(c);
  conj(c, 'Grizzly Bears'); for (let g = 0; c.perg && c.perg.j !== 1 && c.pilha.length && g < 10; g++) M.responder(c, c.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(c.perg && c.perg.j === 1, 'controle: oponente com prioridade'); respE(c, (o: any) => o.a === 'conjurar' && c.objs[o.id].n === 'Counterspell'); resolveTudo(c);
  ok(naZona(c, 0, 'cemiterio').includes('Grizzly Bears'), 'controle: sem a Caverna o Urso é anulado');
  const m = cena({ campo: [[0, 'Cavern of Souls']], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C} paga qualquer coisa');
});
prova('Emeria, the Sky Ruin', 'entra virada; {T}: {W}; na sua manutenção, com 7+ Planícies: pode voltar criatura do seu cemitério ao campo', () => {
  const t = cena({ mao: [[0, 'Emeria, the Sky Ruin']] }); jogaTerreno(t, 'Emeria, the Sky Ruin'); ok(objN(t, 0, 'Emeria, the Sky Ruin').virada, 'entra virada');
  const e = cena({ campo: [[0, 'Emeria, the Sky Ruin'], ...terrenos(7, 0, 'Plains')] }); e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  meuProximo(e, 'compra', ou(sim, pega(e, 'Hill Giant'))); ok(noCampo(e, 0).includes('Hill Giant'), 'Gigante voltou');
  const s = cena({ campo: [[0, 'Emeria, the Sky Ruin'], ...terrenos(6, 0, 'Plains')] }); s.por(0, 'Hill Giant', { zona: 'cemiterio' });
  meuProximo(s, 'compra', ou(sim, pega(s, 'Hill Giant'))); ok(!noCampo(s, 0).includes('Hill Giant'), '6 Planícies: nada');
  const m = cena({ campo: [[0, 'Emeria, the Sky Ruin'], [0, 'Wastes']], mao: [[0, 'Authority of the Consuls']] }); joga(m, 'Authority of the Consuls'); ok(noCampo(m, 0).includes('Authority of the Consuls'), '{W} paga');
});
prova('Minas Tirith', 'entra virada a menos que você controle criatura lendária; {T}: {W}; {1}{W},{T}: compra 1, só se atacou com 2+ no turno', () => {
  const t = cena({ mao: [[0, 'Minas Tirith']] }); jogaTerreno(t, 'Minas Tirith'); ok(objN(t, 0, 'Minas Tirith').virada, 'sem lendária: virada');
  const l = cena({ campo: [[0, 'Lyra, Archangel of Dawn']], mao: [[0, 'Minas Tirith']] }); jogaTerreno(l, 'Minas Tirith'); ok(!objN(l, 0, 'Minas Tirith').virada, 'com lendária: desvirada');
  const e = cena({ campo: [[0, 'Minas Tirith'], [0, 'Plains'], [0, 'Wastes'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); ok(!temAtivar(e, 'Minas Tirith'), 'antes de atacar não ativa');
  const m0 = mao(e); ataca(e, ['Grizzly Bears', 'Hill Giant']); M.avancar(e); ativa(e, 'Minas Tirith'); resolveTudo(e); igual(mao(e) - m0, 1, 'atacou com 2: compra');
  const s = cena({ campo: [[0, 'Minas Tirith'], [0, 'Plains'], [0, 'Wastes'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); ataca(s, ['Grizzly Bears']); ok(!temAtivar(s, 'Minas Tirith'), 'atacou com 1: não ativa');
  const m = cena({ campo: [[0, 'Minas Tirith']], mao: [[0, 'Authority of the Consuls']] }); joga(m, 'Authority of the Consuls'); ok(noCampo(m, 0).includes('Authority of the Consuls'), '{W} paga');
});
reprovada('Nykthos, Shrine to Nyx', '{T}: {C}; {2},{T}: escolha uma cor, mana dessa cor igual à sua devoção', 'a habilidade {2},{T} (mana pela devoção) não é oferecida nem entra no pagamento automático', () => {
  const e = cena({ campo: [[0, 'Nykthos, Shrine to Nyx'], [0, 'Angel of Jubilation'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'The Book of Exalted Deeds']] });
  joga(e, 'The Book of Exalted Deeds', (p: any) => /cor|escolh/i.test(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => /"W"|white|branc/i.test(JSON.stringify(o)))) : -1);
  ok(noCampo(e, 0).includes('The Book of Exalted Deeds'), 'devoção 3 ao branco paga {W}{W}{W}');
  const c = cena({ campo: [[0, 'Nykthos, Shrine to Nyx'], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'The Book of Exalted Deeds']] }); ok(!podeConjurar(c, 'The Book of Exalted Deeds'), 'sem devoção ao branco não');
  const m = cena({ campo: [[0, 'Nykthos, Shrine to Nyx']], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C} paga');
});
prova('War Room', '{T}: {C}; {3},{T}, paga vida igual às cores da identidade do comandante: compra 1', () => {
  const e = cena({ cmd: ['Alesha, Who Laughs at Fate'], campo: [[0, 'War Room'], ...terrenos(3, 0, 'Wastes')] }); const m0 = mao(e);
  M.avancar(e); ativa(e, 'War Room'); resolveTudo(e); igual([mao(e) - m0, vida(e, 0)], [1, 38], '2 cores: 2 de vida, 1 carta');
  const s = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'War Room'], ...terrenos(3, 0, 'Wastes')] }); M.avancar(s); ativa(s, 'War Room'); resolveTudo(s); igual(vida(s, 0), 39, '1 cor: 1 de vida');
  const m = cena({ campo: [[0, 'War Room']], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C} paga');
});
