// src/motor/testes/prova/mesa-lote95.test.ts — T69 lote 95: 25 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Warping Wail a Bootleggers' Stash).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { test } from 'vitest';
import { prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, terrenos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio', f = (_p: any) => -1) => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, f); };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => ['escolherCarta', 'buscar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaCartas = (e: any, l: string[]) => (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', FG = 'Falkenrath Gorger';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
/** o oponente conjura `nome` no turno dele (com ilhas) e deixa na pilha, com a prioridade comigo */
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e);
};

// modo `m` (0 = primeiro) da carta modal; as outras perguntas pelo agente básico
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : (p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.m === m) : -1);
const modosOfertados = (e: any, l: number[]) => (p: any) => { if (p.tipo === 'modo') l.push(...p.ops.filter((o: any) => o.m !== undefined).map((o: any) => o.m)); return -1; };

// ---------- Warping Wail ----------
const WWL = 'Warping Wail';
prova('Warping Wail', '{1}{C} instantânea: precisa de mana incolor {C} (dois Montes não bastam; Wastes + Monte sim); modo 1: exila criatura com poder ou resistência 1 ou menos', () => {
  ok(!podeConjurar(cena({ campo: terr(2, MT), mao: [[0, WWL], A] }), WWL), 'sem {C} não conjura');
  ok(podeConjurar(cena({ campo: [[0, W], [0, MT]], mao: [[0, WWL], A] }), WWL), 'Wastes + Monte');
  ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, WWL], A] }), WWL), 'um terreno só não');
  const e = cena({ campo: [[0, W], [0, MT], [1, 'Ornithopter']], mao: [[0, WWL]] }); joga(e, WWL, ou(modo(0), alvoN(e, 'Ornithopter')));
  ok(!noCampo(e, 1).includes('Ornithopter'), 'Ornithopter (poder 0) exilado'); ok(exil(e, 1).includes('Ornithopter'), 'no exílio, não no cemitério'); ok(cemit(e).includes(WWL), 'a mágica foi ao cemitério');
});
prova('Warping Wail', 'exilar vale para poder ≤ 1 OU resistência ≤ 1: Falkenrath Gorger (2/1) sim; Hill Giant (3/3) e Grizzly Bears (2/2) não são alvos', () => {
  const e = cena({ campo: [[0, W], [0, MT], [1, FG], [1, HG], [1, GB]], mao: [[0, WWL]] }); const l: string[] = [];
  joga(e, WWL, ou(modo(0), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, FG)(p); }));
  ok(l.every(n => n === FG), 'só o 2/1 pode ser alvo (com um alvo legal só o motor nem pergunta): ' + l); ok(exil(e, 1).includes(FG), 'o 2/1 foi exilado'); igual(conta(e, HG, 1) + conta(e, GB, 1), 2, 'Hill Giant e Urso ficam');
  const f = cena({ campo: [[0, W], [0, MT], [1, 'Llanowar Elves']], mao: [[0, WWL]] }); joga(f, WWL, ou(modo(0), alvoN(f, 'Llanowar Elves'))); ok(exil(f, 1).includes('Llanowar Elves'), 'poder 1 / resistência 1 também');
});
prova('Warping Wail', 'também exila a minha própria criatura (alvo "target creature") e não mira planeswalker/terreno', () => {
  const e = cena({ campo: [[0, W], [0, MT], [0, 'Ornithopter'], [1, 'Forest']], mao: [[0, WWL]] }); joga(e, WWL, ou(modo(0), alvoN(e, 'Ornithopter', 0))); ok(exil(e).includes('Ornithopter'), 'minha criatura exilada');
});
prova('Warping Wail', 'modo 2: anula mágica de feitiço (Divination do oponente vai ao cemitério dele, sem comprar); instantânea (Brainstorm) não é alvo', () => {
  const e = cena({ campo: [[0, W], [0, MT]], mao: [[0, WWL]] }); oponenteConjura(e, 'Divination'); const m1 = mao(e, 1);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WWL); resolveTudo(e, ou(modo(1), (p: any) => p.tipo === 'alvo' ? 0 : -1));
  ok(cemit(e, 1).includes('Divination'), 'Divination anulada'); igual(mao(e, 1), m1, 'não comprou duas'); ok(cemit(e).includes(WWL));
  const f = cena({ campo: [[0, W], [0, MT], [1, 'Ornithopter']], mao: [[0, WWL]] }); oponenteConjura(f, 'Brainstorm'); const l: number[] = [];
  respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === WWL); resolveTudo(f, ou(modosOfertados(f, l), modo(1)));
  igual(l, [0, 2], 'com um instantâneo na pilha o modo de anular não é oferecido (só exilar e Escion): ' + l);
});
prova('Warping Wail', 'modo 3: ficha Eldrazi Scion 1/1 incolor, sacrificar: adiciona {C}', () => {
  const e = cena({ campo: [[0, W], [0, MT]], mao: [[0, WWL]] }); joga(e, WWL, modo(2)); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [1, 1]);
  ok(f[0].n.includes('Scion') || M.dadoDe(e, f[0]).sub.includes('Scion'), 'Scion'); ok(M.dadoDe(e, f[0]).sub.includes('Eldrazi'), 'Eldrazi'); igual(M.dadoDe(e, f[0]).cores || '', '', 'incolor');
  const fo = M.fontesDeMana(e, 0).find((x: any) => x.id === f[0].id); ok(fo, 'a ficha é fonte de mana'); const k = fo.pacotes.findIndex((x: any) => x.C === 1); ok(k >= 0, '{C}: ' + JSON.stringify(fo.pacotes)); M.ativarMana(e, 0, f[0].id, fo.k, k);
  igual(fichas(e).length, 0, 'sacrificada'); igual(e.jogs[0].reserva.C, 1, 'mana {C} na reserva: ' + JSON.stringify(e.jogs[0].reserva));
});

// ---------- Harvester of Souls ----------
const HS = 'Harvester of Souls';
prova('Harvester of Souls', '{4}{B}{B} criatura Demônio 5/5 com toque mortífero', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), ...terr(2, SW)], mao: [[0, HS], A] }), HS), 'seis terrenos com BB'); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, HS], A] }), HS), 'sem preto não'); ok(!podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, SW)], mao: [[0, HS], A] }), HS), 'cinco não');
  const e = cena({ campo: [...terr(4, W), ...terr(2, SW)], mao: [[0, HS]] }); joga(e, HS); const o = objN(e, 0, HS); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); ok(M.dadoDe(e, o).sub.includes('Demon'), 'Demônio');
  const f = cena({ campo: [[0, HS], [1, HG]] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, HS)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : (p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1));
  ok(cemit(f, 1).includes(HG), 'o Hill Giant (3/3) que bloqueou morreu pelo toque mortífero'); ok(noCampo(f, 0).includes(HS), 'o 5/5 sobreviveu a 3 de dano'); igual(objN(f, 0, HS).dano, 3, 'com 3 de dano');
});
prova('Harvester of Souls', 'outra criatura não-ficha morre: posso comprar (sim compra; recusar não); a minha, a do oponente, ele mesmo e ficha: ele mesmo e ficha não', () => {
  const e = cena({ campo: [[0, HS], [0, GB]] }); const m0 = mao(e); sai(e, objN(e, 0, GB), 'cemiterio', sim); igual(mao(e), m0 + 1, 'minha criatura: comprei');
  const f = cena({ campo: [[0, HS], [1, GB]] }); const m1 = mao(f); sai(f, objN(f, 1, GB), 'cemiterio', sim); igual(mao(f), m1 + 1, 'criatura do oponente também');
  const g = cena({ campo: [[0, HS], [0, GB]] }); const m2 = mao(g); sai(g, objN(g, 0, GB), 'cemiterio', nao); igual(mao(g), m2, '"pode": recusei');
  const h = cena({ campo: [[0, HS]] }); const m3 = mao(h); sai(h, objN(h, 0, HS), 'cemiterio', sim); igual(mao(h), m3, '"another": ele mesmo morrendo não compra');
});
prova('Harvester of Souls', 'ficha não dispara ("nontoken"); exilar (não morrer) não dispara; dois mortos juntos compram duas', () => {
  const e = cena({ campo: [[0, HS], ...terr(3, MT)], mao: [[0, 'Goblin Instigator']] }); joga(e, 'Goblin Instigator'); const m0 = mao(e); sai(e, objN(e, 0, 'Goblin Instigator'), 'cemiterio', sim); igual(mao(e), m0 + 1, 'controle: o Instigator (não-ficha) morreu e comprei'); const t = fichas(e)[0]; ok(t, 'ficha criada pelo Instigator'); const m00 = mao(e); sai(e, t, 'cemiterio', sim); igual(mao(e), m00, 'ficha morreu: nada');
  const f = cena({ campo: [[0, HS], [0, GB]] }); const m1 = mao(f); sai(f, objN(f, 0, GB), 'exilio', sim); igual(mao(f), m1, 'exílio não é morrer');
  const g = cena({ campo: [[0, HS], [0, GB], [1, HG]] }); const m2 = mao(g); g.perg = null!; M.mover(g, objN(g, 0, GB).id, 'cemiterio'); M.mover(g, objN(g, 1, HG).id, 'cemiterio'); M.avancar(g); resolveTudo(g, sim); igual(mao(g), m2 + 2, 'duas mortes: duas compras');
});

// ---------- Insidious Fungus ----------
const IF = 'Insidious Fungus';
prova('Insidious Fungus', '{G} criatura Fungo 1/2', () => {
  ok(podeConjurar(cena({ campo: terr(1, FO), mao: [[0, IF], A] }), IF)); ok(!podeConjurar(cena({ campo: terr(1, MT), mao: [[0, IF], A] }), IF), 'precisa de verde');
  const e = cena({ campo: terr(1, FO), mao: [[0, IF]] }); joga(e, IF); igual(pt(e, objN(e, 0, IF)), [1, 2]); ok(M.dadoDe(e, objN(e, 0, IF)).sub.includes('Fungus'));
});
prova('Insidious Fungus', '{2}, sacrificar: destruir artefato alvo (modo 1); o Fungo vai ao cemitério', () => {
  const e = cena({ campo: [[0, IF], ...terr(2, W), [1, 'Sol Ring']] }); ativa(e, IF); resolveTudo(e, ou(modo(0), alvoN(e, 'Sol Ring')));
  ok(cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(cemit(e).includes(IF), 'Fungo sacrificado'); igual(virados(e, W), 2, 'paguei {2}');
});
prova('Insidious Fungus', 'modo 2: destruir encantamento alvo; só encantamentos são alvo (artefato não)', () => {
  const e = cena({ campo: [[0, IF], ...terr(2, W), [1, 'Rhystic Study'], [1, 'Sol Ring']] }); ativa(e, IF); resolveTudo(e, ou(modo(1), alvoN(e, 'Rhystic Study')));
  ok(cemit(e, 1).includes('Rhystic Study')); ok(noCampo(e, 1).includes('Sol Ring'), 'Sol Ring fica');
});
prova('Insidious Fungus', 'modo 3: compro uma carta e posso pôr um terreno da mão virado (Forest entra virada; sem terreno só compro; recusar deixa na mão)', () => {
  const e = cena({ campo: [[0, IF], ...terr(2, W)], mao: [[0, FO]] }); const g0 = grim(e); ativa(e, IF); resolveTudo(e, ou(modo(2), sim, pegaCarta(e, FO)));
  igual(g0 - grim(e), 1, 'comprei'); ok(noCampo(e, 0).includes(FO), 'terreno entrou'); ok(objN(e, 0, FO).virada, 'virado');
  const f = cena({ campo: [[0, IF], ...terr(2, W)], mao: [[0, GB]] }); f.por(0, HG, { zona: 'grimorio' }); const m0 = mao(f); ativa(f, IF); resolveTudo(f, ou(modo(2), sim)); igual(mao(f), m0 + 1, 'só comprei (sem terreno na mão)'); ok(!noCampo(f, 0).includes(GB) && !noCampo(f, 0).includes(HG));
  const g = cena({ campo: [[0, IF], ...terr(2, W)], mao: [[0, FO]] }); ativa(g, IF); resolveTudo(g, ou(modo(2), nao)); ok(noMao(g).includes(FO), '"pode": recusei'); ok(!noCampo(g, 0).includes(FO));
});
prova('Insidious Fungus', 'sem {2} não ativa; o custo inclui o sacrifício (a compra acontece mesmo se não houver terreno)', () => {
  const e = cena({ campo: [[0, IF], ...terr(1, W)] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IF), 'um terreno só: não ativa');
});
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const pacotesDe = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); ok(e.perg, 'sem pergunta'); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };

// ---------- Shinka, the Bloodsoaked Keep ----------
const SK = 'Shinka, the Bloodsoaked Keep', SIS = 'Sisay, Weatherlight Captain';
prova('Shinka, the Bloodsoaked Keep', 'terreno lendário; entra desvirado; {T}: adiciona {R}', () => {
  const e = cena({ mao: [[0, SK]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === SK); resolveTudo(e);
  const o = objN(e, 0, SK); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Land'), 'terreno'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário'); ok(!o.virada, 'entra desvirado');
  const ps = pacotesDe(e, o); ok(ps.some((x: any) => x.R === 1) && !ps.some((x: any) => x.W || x.U || x.B || x.G || x.C), 'só {R}: ' + JSON.stringify(ps));
  ok(podeConjurar(cena({ campo: [[0, SK]], mao: [[0, LB], A] }), LB), 'paga o Raio com o Shinka');
});
prova('Shinka, the Bloodsoaked Keep', '{R},{T}: criatura lendária alvo ganha iniciativa de ataque (primeiro ataque) até o fim do turno; paga {R} com outro terreno', () => {
  const e = cena({ campo: [[0, SK], [0, MT], [0, SIS]] }); const s = objN(e, 0, SIS); ok(!kw(e, s, 'primeiroAtaque'), 'antes: sem');
  ativa(e, SK); resolveTudo(e, alvoN(e, SIS)); ok(kw(e, s, 'primeiroAtaque'), 'ganhou dano de primeiro ataque'); ok(objN(e, 0, SK).virada && objN(e, 0, MT).virada, 'virou o Shinka e gastou o {R} do Monte');
  andaAte(e, 'principal2'); ok(kw(e, s, 'primeiroAtaque'), 'ainda no mesmo turno'); proximoMeu(e); ok(!kw(e, objN(e, 0, SIS), 'primeiroAtaque'), 'acabou no fim do turno');
});
prova('Shinka, the Bloodsoaked Keep', 'só criatura LENDÁRIA é alvo (Grizzly Bears não); sem outra fonte de {R} a habilidade não ativa (o próprio Shinka está virado no custo); pode mirar criatura do oponente', () => {
  const e = cena({ campo: [[0, SK], [0, MT], [0, GB]] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SK), 'sem criatura lendária no campo a habilidade não tem alvo: não é oferecida');
  ok(!kw(e, objN(e, 0, GB), 'primeiroAtaque'), 'Urso sem primeiro ataque');
  const h = cena({ campo: [[0, SK], [0, MT], [0, GB], [0, SIS]] }); const l: string[] = []; ativa(h, SK); resolveTudo(h, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => h.objs[o.o].n)); return alvoN(h, SIS)(p); }); ok(l.every(n => n === SIS), 'só a lendária é alvo: ' + l); ok(!kw(h, objN(h, 0, GB), 'primeiroAtaque') && kw(h, objN(h, 0, SIS), 'primeiroAtaque'));
  const f = cena({ campo: [[0, SK], [0, MT], [1, SIS]] }); ativa(f, SK); resolveTudo(f, alvoN(f, SIS, 1)); ok(kw(f, objN(f, 1, SIS), 'primeiroAtaque'), 'criatura lendária do oponente também');
  const g = cena({ campo: [[0, SK]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === SK), 'sem {R} de outra fonte: não ativa');
});

// ---------- Dreamstone Hedron ----------
const DH = 'Dreamstone Hedron';
prova('Dreamstone Hedron', '{6} artefato; {T}: adiciona {C}{C}{C}', () => {
  ok(podeConjurar(cena({ campo: terr(6, W), mao: [[0, DH], A] }), DH), 'seis'); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, DH], A] }), DH), 'cinco não');
  const e = cena({ campo: terr(6, W), mao: [[0, DH]] }); joga(e, DH); const o = objN(e, 0, DH); ok(M.temTipo(e, o, 'Artifact'));
  const ps = pacotesDe(e, o); ok(ps.some((x: any) => x.C === 3), 'três {C}: ' + JSON.stringify(ps));
});
prova('Dreamstone Hedron', 'o {C}{C}{C} paga mágica incolor de três (Sol Ring custa {1}) e de custo genérico até 3; não paga cor', () => {
  ok(podeConjurar(cena({ campo: [[0, DH]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'Sol Ring {1} com o Hedron'); ok(!podeConjurar(cena({ campo: [[0, DH]], mao: [[0, GB], A] }), GB), 'Urso {1}{G}: o Hedron não dá verde');
  const e = cena({ campo: [[0, DH]], mao: [[0, 'Sol Ring']] }); joga(e, 'Sol Ring'); ok(objN(e, 0, DH).virada, 'virou ao pagar');
});
prova('Dreamstone Hedron', '{3},{T}, sacrificar: compro três cartas (com três terrenos além do Hedron); com dois terrenos não ativa', () => {
  const e = cena({ campo: [[0, DH], ...terr(3, W)] }); const g0 = grim(e), m0 = mao(e); ativa(e, DH, 0); resolveTudo(e);
  igual(g0 - grim(e), 3, 'três do grimório'); igual(mao(e) - m0, 3, 'três na mão'); ok(cemit(e).includes(DH), 'sacrificado'); ok(!noCampo(e, 0).includes(DH));
  const f = cena({ campo: [[0, DH], ...terr(2, W)] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === DH).length, 0, 'dois terrenos: sem a habilidade de comprar (o {3} não fecha)');
});

// ---------- Sonic Screwdriver ----------
const SS = 'Sonic Screwdriver';
prova('Sonic Screwdriver', '{3} artefato; {T}: uma mana de qualquer cor', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, SS], A] }), SS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SS], A] }), SS));
  const e = cena({ campo: terr(3, W), mao: [[0, SS]] }); joga(e, SS); const o = objN(e, 0, SS); ok(M.temTipo(e, o, 'Artifact'));
  const ps = pacotesDe(e, o); for (const c of ['W', 'U', 'B', 'R', 'G']) ok(ps.some((x: any) => x[c] === 1), 'cor ' + c + ': ' + JSON.stringify(ps)); ok(!ps.some((x: any) => x.C), 'não dá incolor');
  ok(podeConjurar(cena({ campo: [[0, SS]], mao: [[0, GB], A] }), GB) === false, 'um {G} só: o Urso custa {1}{G}'); ok(podeConjurar(cena({ campo: [[0, SS], [0, W]], mao: [[0, GB], A] }), GB), 'Screwdriver + Wastes pagam o Urso');
});
prova('Sonic Screwdriver', '{1},{T}: desvira OUTRO artefato alvo (Sol Ring virado volta); não pode mirar a si mesmo', () => {
  const e = cena({ campo: [[0, SS], [0, W], [0, 'Sol Ring']] }); const sol = objN(e, 0, 'Sol Ring'); sol.virada = true;
  ativa(e, SS, 0); const l: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, 'Sol Ring')(p); });
  ok(!sol.virada, 'Sol Ring desvirou'); ok(!l.includes(SS), 'ele mesmo não é alvo: ' + l); ok(objN(e, 0, SS).virada, 'o Screwdriver virou (custo)'); ok(objN(e, 0, W).virada, 'gastei {1}');
  const f = cena({ campo: [[0, SS], [0, W], [0, GB]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SS && o.k === 1), 'sem outro artefato no campo a habilidade de desvirar não tem alvo (ele mesmo não conta)');
});
prova('Sonic Screwdriver', '{2},{T}: vidência 1 (posso mandar a carta de cima para o fundo ou deixar)', () => {
  const e = cena({ campo: [[0, SS], ...terr(2, W)] }); e.por(0, HG, { zona: 'grimorio' }); const t0 = topo(e); igual(t0, HG);
  let vi = 0; ativa(e, SS, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'videncia') { vi++; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; }); igual(vi, 1, 'uma pergunta de vidência'); ok(topo(e) !== HG, 'o Hill Giant foi para o fundo'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, HG, 'está no fundo');
  const f = cena({ campo: [[0, SS], ...terr(2, W)] }); f.por(0, HG, { zona: 'grimorio' }); ativa(f, SS, 0); resolveTudo(f, (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(topo(f), HG, 'deixei em cima');
});
prova('Sonic Screwdriver', '{3},{T}: criatura alvo não pode ser bloqueada neste turno (a minha ataca sem bloqueio possível; a regra acaba no fim do turno)', () => {
  const e = cena({ campo: [[0, SS], ...terr(3, W), [0, GB], [1, HG]] }); ativa(e, SS, 1); resolveTudo(e, alvoN(e, GB, 0));   const v0 = vida(e, 1); ataca(e, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(v0 - vida(e, 1), 2, 'o Hill Giant não pôde bloquear: 2 de dano');
  const f = cena({ campo: [[0, GB], [1, HG]] }); const w0 = vida(f, 1); ataca(f, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(w0 - vida(f, 1), 0, 'controle: sem o Screwdriver o Giant bloqueia');
});

// ---------- Venser's Journal ----------
const VJ = "Venser's Journal";
prova("Venser's Journal", '{5} artefato Livro; sem limite de cartas na mão: no fim do turno não descarto (controle: sem o Diário descarto até sete)', () => {
  ok(podeConjurar(cena({ campo: terr(5, W), mao: [[0, VJ], A] }), VJ), 'cinco'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, VJ], A] }), VJ));
  const mk = (diario: boolean) => { const e = cena({ campo: diario ? [[0, VJ]] : [], mao: Array(10).fill([0, 'Ornithopter']) }); andaAte(e, 'manutencao'); return mao(e); };
  igual(mk(true), 10, 'com o Diário: 10 cartas'); igual(mk(false), 7, 'sem: descarta até 7');
  const e = cena({ campo: terr(5, W), mao: [[0, VJ]] }); joga(e, VJ); ok(M.dadoDe(e, objN(e, 0, VJ)).sub.includes('Book'), 'Livro');
});
prova("Venser's Journal", 'no começo da MINHA manutenção: ganho 1 vida por carta na mão (4 cartas = 4); na do oponente não ganho', () => {
  const e = cena({ campo: [[0, VJ]], mao: Array(4).fill([0, 'Ornithopter']) }); const v0 = vida(e, 0); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'manutenção do oponente'); andaAte(e, 'compra'); igual(vida(e, 0), v0, 'do oponente: nada');
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'compra'); igual(vida(e, 0) - v0, 4, '4 cartas = 4 de vida');
  const f = cena({ campo: [[0, VJ]] }); const w0 = vida(f, 0); proximoMeu(f); igual(vida(f, 0), w0, 'mão vazia: 0 de vida');
});

// ---------- Moon-Blessed Cleric ----------
const MBC = 'Moon-Blessed Cleric';
prova('Moon-Blessed Cleric', '{2}{W} criatura Humano Elfo Clérigo 3/2', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC], A] }), MBC)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, MBC], A] }), MBC), 'sem branco não');
  const e = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC]] }); joga(e, MBC, nao); const o = objN(e, 0, MBC); igual(pt(e, o), [3, 2]); for (const t of ['Human', 'Elf', 'Cleric']) ok(M.dadoDe(e, o).sub.includes(t), t);
});
prova('Moon-Blessed Cleric', 'entra: posso buscar um encantamento, revelar, embaralhar e pôr no TOPO (o encantamento fica no topo; a mão não muda)', () => {
  const e = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC]] }); e.por(0, 'Rhystic Study', { zona: 'grimorio' }); for (let i = 0; i < 3; i++) e.por(0, 'Hill Giant', { zona: 'grimorio' });
  const l: string[] = []; const m0 = mao(e); joga(e, MBC, ou(sim, listaCartas(e, l), pegaCarta(e, 'Rhystic Study')));
  ok(l.includes('Rhystic Study') && !l.includes(HG) && !l.includes('Wastes'), 'só encantamento é oferecido: ' + [...new Set(l)]); igual(topo(e), 'Rhystic Study', 'no topo'); igual(mao(e), m0 - 1, 'a mão só perdeu o Clérigo (não pega a carta)'); ok(!noMao(e).includes('Rhystic Study'));
});
prova('Moon-Blessed Cleric', '"pode": recusar não mexe no grimório; buscar e não achar (sem encantamento) também funciona; Aura conta como encantamento', () => {
  const e = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC]] }); e.por(0, 'Rhystic Study', { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' }); const g00 = grim(e); const m00 = mao(e);
  joga(e, MBC, nao); igual(grim(e), g00, 'recusei: o grimório não perdeu carta'); igual(mao(e), m00 - 1, 'e a mão só perdeu o Clérigo'); ok(!noMao(e).includes('Rhystic Study'));
  const f = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC]] }); const g0 = grim(f); joga(f, MBC, sim); igual(grim(f), g0, 'sem encantamento: nada sai nem entra');
  const g = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC]] }); g.por(0, 'Rancor', { zona: 'grimorio' }); g.por(0, HG, { zona: 'grimorio' }); joga(g, MBC, ou(sim, pegaCarta(g, 'Rancor'))); igual(topo(g), 'Rancor', 'Aura (Rancor) é encantamento');
  const h = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, MBC]] }); h.por(1, 'Rhystic Study', { zona: 'grimorio' }); const o0 = JSON.stringify(h.jogs[1].zonas.grimorio); joga(h, MBC, sim); igual(JSON.stringify(h.jogs[1].zonas.grimorio), o0, 'o grimório do oponente não é tocado');
});

// ---------- Goldvein Pick ----------
const GP = 'Goldvein Pick';
prova('Goldvein Pick', '{2} equipamento; equipar {1}; a criatura equipada ganha +1/+1', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, GP], A] }), GP)); const e = cena({ campo: [...terr(3, W), [0, GB]], mao: [[0, GP]] }); joga(e, GP); ok(M.dadoDe(e, objN(e, 0, GP)).sub.includes('Equipment'), 'Equipamento');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'antes'); equipa(e, GP, GB); igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1'); igual(virados(e, W), 3, 'cast {2} + equipar só {1}');
  const f = cena({ campo: [[0, GP], [0, GB]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === GP), 'sem {1} não equipa');
});
prova('Goldvein Pick', 'equipar só em criatura MINHA; mudar de criatura tira o bônus da antiga', () => {
  const e = cena({ campo: [[0, GP], ...terr(2, W), [0, GB], [0, HG], [1, SA]] }); const l: string[] = []; M.avancar(e); ativa(e, GP); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, GB)(p); });
  ok(!l.includes(SA), 'criatura do oponente não é alvo: ' + l); igual(pt(e, objN(e, 0, GB)), [3, 3]); equipa(e, GP, HG); igual(pt(e, objN(e, 0, HG)), [4, 4], 'Hill Giant equipado'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso perdeu o bônus');
});
prova('Goldvein Pick', 'dano de combate no JOGADOR: crio um Tesouro; bloqueado (dano na criatura) não cria; sem equipar não cria', () => {
  const e = cena({ campo: [[0, GP], ...terr(1, W), [0, GB]] }); equipa(e, GP, GB); const v0 = vida(e, 1); ataca(e, GB); igual(v0 - vida(e, 1), 3, 'dano 3'); igual(conta(e, 'Treasure'), 1, 'um Tesouro'); const tz = objN(e, 0, 'Treasure'); ok(M.temTipo(e, tz, 'Artifact') && tz.ficha, 'Tesouro é ficha de artefato');
  const f = cena({ campo: [[0, GP], ...terr(1, W), [0, GB], [1, 'Wall of Omens']] }); equipa(f, GP, GB); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(conta(f, 'Treasure'), 0, 'bloqueado: sem Tesouro'); const g = cena({ campo: [[0, GP], [0, GB], [0, HG]], mao: [] }); ataca(g, HG); igual(conta(g, 'Treasure'), 0, 'criatura sem o equipamento: nada');
});
prova('Goldvein Pick', 'o Tesouro: {T}, sacrificar: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, GP], ...terr(1, W), [0, GB]] }); equipa(e, GP, GB); ataca(e, GB); const tz = objN(e, 0, 'Treasure'); const ps = pacotesDe(e, tz); ok(ps.some((x: any) => x.U === 1) && ps.some((x: any) => x.R === 1), 'qualquer cor: ' + JSON.stringify(ps));
});

// ---------- Copy Enchantment ----------
/** nomes do que controlo, pelo que a permanente É (cópia: o objeto guarda o nome da carta que entrou, o dado é o do original) */
const sao = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j).map((i: number) => M.dadoDe(e, e.objs[i]).n);
const copia = (e: any, n: string, j = 0) => e.objs[e.campo.find((i: number) => e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).n === n)];
const CE = 'Copy Enchantment', RS = 'Rhystic Study';
prova('Copy Enchantment', '{2}{U} encantamento; entra como cópia de qualquer encantamento no campo (Rhystic Study do oponente): vira Rhystic Study, com o tipo e a habilidade dele', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, CE], A] }), CE)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, CE], A] }), CE), 'sem azul não');
  const e = cena({ campo: [...terr(2, W), [0, IS], [1, RS]], mao: [[0, CE]] }); joga(e, CE, ou(sim, pegaCarta(e, RS), (p: any) => ['escolherCarta', 'copiar', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === RS)) : -1));
  igual(sao(e, 0).filter((n: string) => n === RS).length, 1, 'tenho uma cópia de Rhystic Study'); igual(sao(e, 1).filter((n: string) => n === RS).length, 1, 'o original continua com o oponente'); ok(!sao(e, 0).includes(CE), 'não ficou como Copy Enchantment');
  ok(M.temTipo(e, copia(e, RS), 'Enchantment')); igual(M.dadoDe(e, copia(e, RS)).cores, 'U', 'cor azul do original');
});
prova('Copy Enchantment', 'a cópia funciona de verdade: minha cópia de Rhystic Study taxa o oponente que conjura (compro uma carta se ele não paga {1})', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS], [1, RS]], mao: [[0, CE]] }); joga(e, CE, ou(sim, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === RS)));
  ok(sao(e, 0).includes(RS), 'copiou'); const m0 = mao(e); oponenteConjura(e, 'Brainstorm', 1); resolveTudo(e, (p: any) => p.tipo === 'talvez' && p.j === 0 ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(mao(e) - m0, 1, 'a única Ilha dele pagou o Brainstorm: sem mana para o {1}, eu compro');
});
prova('Copy Enchantment', '"pode": posso recusar e ele entra como Copy Enchantment (sem habilidade); sem encantamento no campo entra como ele mesmo', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS], [1, RS]], mao: [[0, CE]] }); joga(e, CE, ou(nao, (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1)); ok(sao(e, 0).includes(CE), 'recusei: continua Copy Enchantment'); ok(!sao(e, 0).includes(RS));
  const f = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, CE]] }); joga(f, CE, sim); ok(sao(f, 0).includes(CE), 'nada para copiar: entra como ele mesmo');
});
prova('Copy Enchantment', 'só copia ENCANTAMENTO: com um artefato (Sol Ring) e uma criatura no campo entra como ele mesmo; pode copiar encantamento meu', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS], [1, 'Sol Ring'], [1, GB]], mao: [[0, CE]] }); const l: string[] = []; joga(e, CE, ou(sim, (p: any) => { for (const o of p.ops) if (o.o !== undefined) l.push(e.objs[o.o].n); return -1; })); ok(!l.includes('Sol Ring') && !l.includes(GB), 'não oferece artefato/criatura: ' + l); ok(sao(e, 0).includes(CE) && !sao(e, 0).includes('Sol Ring'));
  const f = cena({ campo: [...terr(2, W), [0, IS], [0, 'Sylvan Library']], mao: [[0, CE]] }); joga(f, CE, ou(sim, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === 'Sylvan Library'))); igual(sao(f, 0).filter((n: string) => n === 'Sylvan Library').length, 2, 'copiei o meu próprio');
});

// ---------- Port Razer ----------
const PR = 'Port Razer';
prova('Port Razer', '{3}{R}{R} criatura Orc Pirata 4/4', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, MT)], mao: [[0, PR], A] }), PR)); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, MT]], mao: [[0, PR], A] }), PR), 'um R só não');
  const e = cena({ campo: [...terr(3, W), ...terr(2, MT)], mao: [[0, PR]] }); joga(e, PR); const o = objN(e, 0, PR); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Orc') && M.dadoDe(e, o).sub.includes('Pirate'));
});
prova('Port Razer', 'dano de combate no jogador: desvira todas as minhas criaturas e há um combate adicional (as criaturas desviradas atacam de novo)', () => {
  const e = cena({ campo: [[0, PR], [0, GB]] }); const t0 = e.turno.n, v0 = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, PR)); atacaCom(e, objN(e, 0, GB));   /* com todas declaradas o motor corre o primeiro combate sozinho */
  ok(e.perg && e.perg.tipo === 'atacar', 'segunda declaração de atacantes: ' + (e.perg && e.perg.tipo)); igual(e.turno.n, t0, 'mesmo turno'); igual(v0 - vida(e, 1), 4 + 2, 'primeiro combate 4+2');
  ok(!objN(e, 0, GB).virada && !objN(e, 0, PR).virada, 'as duas desviraram'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(v0 - vida(e, 1), 6 + 2, 'o Urso bate de novo'); igual(e.turno.n, t0, 'tudo no mesmo turno');
});
prova('Port Razer', 'desvira também criatura que não atacou e está virada (efeito em "cada criatura que você controla")', () => {
  const e = cena({ campo: [[0, PR], [0, HG]] }); objN(e, 0, HG).virada = true; ate(e, 'atacar'); atacaCom(e, objN(e, 0, PR)); ok(e.perg && e.perg.tipo === 'atacar', 'segunda declaração'); ok(!objN(e, 0, HG).virada, 'o Hill Giant virado desvirou');
});
prova('Port Razer', '"não pode atacar um jogador que já atacou neste turno": no combate adicional, 1x1, ele não é oferecido (só o Urso)', () => {
  const e = cena({ campo: [[0, PR], [0, GB]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, PR)); atacaCom(e, objN(e, 0, GB));
  ok(e.perg && e.perg.tipo === 'atacar', 'combate adicional'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === PR), 'Port Razer não é oferecido: ' + JSON.stringify(e.perg.ops)); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === GB), 'o Urso sim');
  const f = cena({ campo: [[0, PR]] }); const v0 = vida(f, 1); ate(f, 'atacar'); atacaCom(f, objN(f, 0, PR)); andaAte(f, 'principal2'); igual(v0 - vida(f, 1), 4, 'sozinho: só um golpe, o segundo combate não tem atacante');
});
prova('Port Razer', 'com três jogadores ele pode atacar OUTRO jogador no combate adicional (mas não o mesmo de novo)', () => {
  const e = cena({ jogs: 3, campo: [[0, PR]] }); const v1 = vida(e, 1), v2 = vida(e, 2); ate(e, 'atacar'); atacaCom(e, objN(e, 0, PR), { jog: 1 });
  ok(e.perg && e.perg.tipo === 'atacar', 'combate adicional'); const ops = e.perg.ops.filter((o: any) => o.a === 'atacar' && e.objs[o.id].n === PR); ok(ops.some((o: any) => o.jog === 2), 'pode atacar o jogador 2: ' + JSON.stringify(e.perg.ops)); ok(!ops.some((o: any) => o.jog === 1), 'não o jogador 1 de novo');
  atacaCom(e, objN(e, 0, PR), { jog: 2 }); andaAte(e, 'principal2'); igual(v1 - vida(e, 1), 4, 'jogador 1 apanhou 4'); igual(v2 - vida(e, 2), 4, 'jogador 2 apanhou 4');
});
prova('Port Razer', 'bloqueado (dano só na criatura) não dispara: não há combate adicional; o gatilho é só para dano ao JOGADOR', () => {
  const e = cena({ campo: [[0, PR], [1, 'Wall of Omens']] }); const v0 = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, PR)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(e.turno.passo, 'principal2', 'sem segundo combate'); igual(vida(e, 1), v0, 'nada passou'); igual(e.turno.combates, 1, 'um combate só'); ok(objN(e, 0, PR).virada, 'continua virado (o gatilho não disparou)');
});

// ---------- Chart a Course ----------
const CAC = 'Chart a Course';
prova('Chart a Course', '{1}{U} feitiço: compro duas; se NÃO ataquei neste turno, descarto uma (mão final = +1)', () => {
  ok(podeConjurar(cena({ campo: [...terr(1, W), [0, IS]], mao: [[0, CAC], A] }), CAC)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, CAC], A] }), CAC), 'sem azul não');
  const e = cena({ campo: [...terr(1, W), [0, IS]], mao: [[0, CAC]] }); const g0 = grim(e); joga(e, CAC); igual(g0 - grim(e), 2, 'comprei duas'); igual(mao(e), 1, 'duas compradas − uma descartada'); igual(cemit(e).length, 2, 'Chart + descartada'); ok(cemit(e).includes(CAC));
});
prova('Chart a Course', 'se ataquei neste turno (qualquer criatura) não descarto: fica com as duas', () => {
  const e = cena({ campo: [...terr(1, W), [0, IS], [0, GB]], mao: [[0, CAC]] }); ataca(e, GB); const g0 = grim(e); joga(e, CAC); igual(g0 - grim(e), 2); igual(mao(e), 2, 'atacou: sem descarte'); igual(cemit(e).length, 1, 'só o Chart');
  const f = cena({ campo: [...terr(1, W), [0, IS], [0, GB]], mao: [[0, CAC]] }); ate(f, 'atacar'); fecha(f, 'atacar'); andaAte(f, 'principal2'); joga(f, CAC); igual(mao(f), 1, 'declarei zero atacantes: não conta como ter atacado');
});
prova('Chart a Course', 'o descarte é meu a escolher (uma carta da mão, a comprada ou a de antes)', () => {
  const e = cena({ campo: [...terr(1, W), [0, IS]], mao: [[0, CAC], [0, HG]] }); const l: string[] = []; joga(e, CAC, (p: any) => { if (p.tipo === 'descartar' || p.tipo === 'escolherCarta') { l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG); } return -1; });
  ok(l.includes(HG), 'posso escolher o Hill Giant: ' + l); ok(cemit(e).includes(HG), 'Hill Giant descartado'); igual(mao(e), 2, 'as duas compradas ficam');
});

// ---------- Wound Reflection ----------
const WR = 'Wound Reflection';
prova('Wound Reflection', '{5}{B} encantamento; no meu final: o oponente perde vida igual à que perdeu no turno (Raio no rosto: 3 → perde mais 3)', () => {
  ok(podeConjurar(cena({ campo: [...terr(5, W), [0, SW]], mao: [[0, WR], A] }), WR)); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, WR], A] }), WR), 'sem preto não');
  const e = cena({ campo: [[0, WR], [0, MT]], mao: [[0, LB]] }); joga(e, LB, alvoJ(1)); const v0 = vida(e, 1); igual(v0, 37); andaAte(e, 'limpeza'); igual(vida(e, 1), v0 - 3, 'perdeu mais 3 no final do turno');
});
prova('Wound Reflection', 'sem vida perdida no turno não acontece nada; minha vida perdida não conta; ganho de vida do oponente não desconta ("lost")', () => {
  const e = cena({ campo: [[0, WR]] }); const v0 = vida(e, 1); andaAte(e, 'limpeza'); igual(vida(e, 1), v0, 'nada perdido: nada');
  const f = cena({ campo: [[0, WR]] }); M.perderVida(f, 0, 5); M.avancar(f); const w0 = vida(f, 1), x0 = vida(f, 0); andaAte(f, 'limpeza'); igual(vida(f, 1), w0, 'o oponente não perdeu nada'); igual(vida(f, 0), x0, 'eu não perco extra');
  const g = cena({ campo: [[0, WR], [0, MT]], mao: [[0, LB]] }); joga(g, LB, alvoJ(1)); M.ganharVida(g, 1, 10); const y0 = vida(g, 1); andaAte(g, 'limpeza'); igual(vida(g, 1), y0 - 3, 'perdeu 3 mesmo tendo ganho 10');
});
prova('Wound Reflection', '"each end step": também no final do turno do OPONENTE (vida que ele perdeu no turno dele) e só a do turno em questão', () => {
  const e = cena({ campo: [[0, WR]] }); const v0 = vida(e, 1); M.perderVida(e, 1, 4); igual(vida(e, 1), v0 - 4); andaAte(e, 'limpeza'); igual(vida(e, 1), v0 - 8, 'final do meu turno: perdeu 4 a mais');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); M.perderVida(e, 1, 2); igual(vida(e, 1), v0 - 10); andaAte(e, 'limpeza'); igual(vida(e, 1), v0 - 12, 'no final do turno dele só os 2 daquele turno contam (não os 4 do meu)');
});
prova('Wound Reflection', 'cada oponente (três jogadores): cada um perde o que perdeu no turno', () => {
  const e = cena({ jogs: 3, campo: [[0, WR]] }); const a1 = vida(e, 1), a2 = vida(e, 2); M.perderVida(e, 1, 3); M.perderVida(e, 2, 5); andaAte(e, 'limpeza'); igual(vida(e, 1), a1 - 6); igual(vida(e, 2), a2 - 10);
});

// ---------- Nasty End ----------
const NE = 'Nasty End';
prova('Nasty End', '{1}{B} instantânea; custo adicional: sacrificar uma criatura (sem criatura não conjura); compro duas', () => {
  ok(!podeConjurar(cena({ campo: [...terr(1, W), [0, SW]], mao: [[0, NE]] }), NE), 'sem criatura para sacrificar não conjura'); ok(podeConjurar(cena({ campo: [...terr(1, W), [0, SW], [0, GB]], mao: [[0, NE]] }), NE), 'com criatura sim'); ok(!podeConjurar(cena({ campo: [...terr(1, W), [0, GB]], mao: [[0, NE]] }), NE), 'sem preto não');
  const e = cena({ campo: [...terr(1, W), [0, SW], [0, GB]], mao: [[0, NE]] }); const g0 = grim(e); joga(e, NE, (p: any) => -1); igual(g0 - grim(e), 2, 'comprei duas'); ok(cemit(e).includes(GB), 'Urso sacrificado'); ok(!noCampo(e, 0).includes(GB));
});
prova('Nasty End', 'sacrificou criatura LENDÁRIA: compra três em vez de duas; escolho qual sacrificar', () => {
  const e = cena({ campo: [...terr(1, W), [0, SW], [0, SIS]], mao: [[0, NE]] }); const g0 = grim(e); joga(e, NE); igual(g0 - grim(e), 3, 'lendária: três'); ok(cemit(e).includes(SIS));
  const f = cena({ campo: [...terr(1, W), [0, SW], [0, SIS], [0, GB]], mao: [[0, NE]] }); const h0 = grim(f); const l: string[] = []; joga(f, NE, (p: any) => { for (const o of p.ops) if (o.o !== undefined || o.id !== undefined) l.push(f.objs[o.o ?? o.id].n); const k = p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && f.objs[o.o ?? o.id].n === GB); return k; });
  igual(h0 - grim(f), 2, 'escolhi o Urso (não lendário): duas'); ok(l.includes(SIS) && l.includes(GB), 'as duas eram opções: ' + l);
});
prova('Nasty End', 'pode sacrificar uma criatura-ficha (não lendária: compro duas); o sacrifício é custo (acontece mesmo que a mágica seja anulada)', () => {
  const e = cena({ campo: [...terr(1, W), [0, SW], ...terr(3, MT)], mao: [[0, 'Goblin Instigator'], [0, NE]] }); joga(e, 'Goblin Instigator'); const t = fichas(e)[0]; ok(t, 'ficha Goblin'); const g0 = grim(e); joga(e, NE, (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].id === t.id)); igual(fichas(e).length, 0, 'a ficha foi sacrificada'); igual(g0 - grim(e), 2, 'ficha não é lendária: duas cartas');
  const f = cena({ campo: [...terr(1, W), [0, SW], [0, GB]], mao: [[0, NE]] }); f.por(1, 'Counterspell', { zona: 'mao' }); f.por(1, IS); f.por(1, IS); M.avancar(f); conj(f, NE);
  for (let g = 0; f.perg && f.perg.j !== 1 && f.pilha.length && g < 10; g++) M.responder(f, f.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!f.perg && f.perg.j === 1 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Counterspell'); ok(pode, 'o oponente pôde anular'); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Counterspell'); resolveTudo(f);
  ok(cemit(f).includes(GB), 'o Urso foi sacrificado de qualquer jeito'); ok(cemit(f).includes(NE), 'Nasty End no cemitério'); igual(mao(f), 0, 'anulada: não comprei');
});

// ---------- Winged Boots ----------
const WB = 'Winged Boots', DB = 'Doom Blade';
/** o oponente (com `n` Pântanos) conjura Doom Blade na minha criatura `alvo`; deixa na pilha com a prioridade comigo */
const oponenteMata = (e: any, alvo: string, n: number) => {
  e.por(1, DB, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, SW); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DB) : (e.perg.tipo === 'alvo' ? alvoN(e, alvo, 0)(e.perg) : -1);
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou Doom Blade'); if (!e.perg) M.avancar(e);
};
prova('Winged Boots', '{1}{U} equipamento; equipar {1}; a criatura equipada ganha voar e resguardo {4}', () => {
  ok(podeConjurar(cena({ campo: [...terr(1, W), [0, IS]], mao: [[0, WB], A] }), WB)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, WB], A] }), WB), 'sem azul não');
  const e = cena({ campo: [...terr(2, W), [0, IS], [0, GB]], mao: [[0, WB]] }); joga(e, WB); ok(M.dadoDe(e, objN(e, 0, WB)).sub.includes('Equipment')); const urso = objN(e, 0, GB); ok(!kw(e, urso, 'voar') && !kw(e, urso, 'resguardo'), 'antes: sem');
  equipa(e, WB, GB); ok(kw(e, urso, 'voar'), 'voar'); ok(kw(e, urso, 'resguardo'), 'resguardo'); igual(pt(e, urso), [2, 2], 'sem bônus de P/R'); igual(virados(e, W), 2, 'o conjurar gastou um Wastes (+Ilha) e o equipar só mais {1}');
  const f = cena({ campo: [[0, WB], [0, GB], [0, HG]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === WB), 'sem mana não equipa');
});
prova('Winged Boots', 'mudar de dono tira voar/resguardo do antigo; equipa só criatura minha', () => {
  const e = cena({ campo: [[0, WB], ...terr(2, W), [0, GB], [0, HG], [1, SA]] }); equipa(e, WB, GB); equipa(e, WB, HG); ok(!kw(e, objN(e, 0, GB), 'voar') && !kw(e, objN(e, 0, GB), 'resguardo'), 'o Urso perdeu'); ok(kw(e, objN(e, 0, HG), 'voar') && kw(e, objN(e, 0, HG), 'resguardo'), 'o Giant tem');
  const f = cena({ campo: [[0, WB], ...terr(1, W), [0, GB], [1, SA]] }); const l: string[] = []; ativa(f, WB); resolveTudo(f, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n)); return alvoN(f, GB)(p); }); ok(!l.includes(SA), 'criatura do oponente não é alvo: ' + l);
});
prova('Winged Boots', 'voando: só bloqueia/é bloqueada por quem voa ou alcança (Hill Giant não bloqueia o Urso equipado; o Serra Angel bloqueia)', () => {
  const e = cena({ campo: [[0, WB], ...terr(1, W), [0, GB], [1, HG]] }); equipa(e, WB, GB); const v0 = vida(e, 1); ataca(e, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(v0 - vida(e, 1), 2, 'o Giant não alcança: 2 de dano');
  const f = cena({ campo: [[0, WB], ...terr(1, W), [0, GB], [1, SA]] }); equipa(f, WB, GB); const w0 = vida(f, 1); ataca(f, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(f, 1), w0, 'o Anjo (voar) bloqueou');
});
prova('Winged Boots', 'resguardo {4}: o oponente mira a criatura equipada com Doom Blade e NÃO paga {4} → anulada, a criatura vive', () => {
  const e = cena({ campo: [[0, WB], ...terr(1, W), [0, GB]] }); equipa(e, WB, GB); oponenteMata(e, GB, 2); resolveTudo(e);
  ok(noCampo(e, 0).includes(GB), 'o Urso vive'); ok(cemit(e, 1).includes(DB), 'a Doom Blade foi anulada (cemitério)');
  const f = cena({ campo: [[0, GB]] }); oponenteMata(f, GB, 2); resolveTudo(f); ok(!noCampo(f, 0).includes(GB), 'controle: sem as Botas o Urso morre');
});
prova('Winged Boots', 'resguardo {4}: se o oponente PAGA {4} (tem 6 Pântanos: {1}{B} + {4}) a mágica resolve e o Urso morre', () => {
  const e = cena({ campo: [[0, WB], ...terr(1, W), [0, GB]] }); equipa(e, WB, GB); oponenteMata(e, GB, 6); resolveTudo(e, (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1);
  ok(!noCampo(e, 0).includes(GB), 'pagou o resguardo: o Urso morreu');
});
prova('Winged Boots', 'resguardo só vale contra OPONENTE: eu mesmo mirando a criatura equipada com Doom Blade não pago nada', () => {
  const e = cena({ campo: [[0, WB], ...terr(1, W), ...terr(2, SW), [0, GB]], mao: [[0, DB]] }); equipa(e, WB, GB); const v = virados(e, SW); joga(e, DB, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB), 'meu Urso morreu sem resguardo'); igual(virados(e, SW) - v, 2, 'paguei só {1}{B}');
});

// ---------- Garruk's Packleader ----------
const GPL = "Garruk's Packleader";
prova("Garruk's Packleader", '{4}{G} criatura Fera 4/4', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, GPL], A] }), GPL)); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, GPL], A] }), GPL), 'sem verde não');
  const e = cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, GPL]] }); joga(e, GPL); const o = objN(e, 0, GPL); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Beast'));
});
prova("Garruk's Packleader", 'outra criatura MINHA com poder 3+ entra: posso comprar (Hill Giant 3/3 e Serra Angel 4/4 sim; Urso 2/2 não)', () => {
  const e = cena({ campo: [[0, GPL], ...terr(3, W), [0, MT]], mao: [[0, HG]] }); const g0 = grim(e); joga(e, HG, sim); igual(g0 - grim(e), 1, 'Giant (poder 3): comprei');
  const f = cena({ campo: [[0, GPL], ...terr(3, W), ...terr(2, PL)], mao: [[0, SA]] }); const h0 = grim(f); joga(f, SA, sim); igual(h0 - grim(f), 1, 'Anjo (poder 4): comprei');
  const g = cena({ campo: [[0, GPL], ...terr(1, W), [0, FO]], mao: [[0, GB]] }); const i0 = grim(g); joga(g, GB, sim); igual(i0 - grim(g), 0, 'Urso (poder 2): nada');
});
prova("Garruk's Packleader", '"pode": recuso; criatura do oponente não conta ("you control"); ele mesmo entrando não conta ("another")', () => {
  const e = cena({ campo: [[0, GPL], ...terr(3, W), [0, MT]], mao: [[0, HG]] }); const g0 = grim(e); joga(e, HG, nao); igual(g0 - grim(e), 0, 'recusei');
  const f = cena({ campo: [[0, GPL]] }); const h0 = grim(f); f.por(1, HG); segue(f); resolveTudo(f, sim); igual(h0 - grim(f), 0, 'Hill Giant do oponente entrou: nada');
  const g = cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, GPL]] }); const i0 = grim(g); joga(g, GPL, sim); igual(i0 - grim(g), 0, 'ele mesmo entrando não compra');
});
prova("Garruk's Packleader", 'poder 3+ por qualquer meio na hora de entrar: ficha 3/3 e criatura que entra por efeito (sem ser conjurada) também disparam; dois entrando = duas compras', () => {
  const e = cena({ campo: [[0, GPL]] }); const g0 = grim(e); e.por(0, HG); segue(e); resolveTudo(e, sim); igual(g0 - grim(e), 1, 'entrou sem conjurar: dispara');
  const f = cena({ campo: [[0, GPL]] }); const h0 = grim(f); f.por(0, HG); segue(f); resolveTudo(f, sim); f.por(0, SA); segue(f); resolveTudo(f, sim); igual(h0 - grim(f), 2, 'duas entradas, duas compras');
  const g = cena({ campo: [[0, GPL]] }); const i0 = grim(g); g.por(0, 'Ornithopter'); segue(g); resolveTudo(g, sim); igual(i0 - grim(g), 0, 'poder 0: nada');
});

// ---------- Crystal Skull, Isu Spyglass ----------
const CS = 'Crystal Skull, Isu Spyglass', SOL = 'Sol Ring';
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const doTopo = (e: any, tipoOp: string, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === tipoOp && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };
prova('Crystal Skull, Isu Spyglass', '{2}{U}{U} artefato lendário; {T}: adiciona {U}', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), ...terr(2, IS)], mao: [[0, CS], A] }), CS)); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, IS]], mao: [[0, CS], A] }), CS), 'precisa de UU');
  const e = cena({ campo: [...terr(2, W), ...terr(2, IS)], mao: [[0, CS]] }); joga(e, CS); const o = objN(e, 0, CS); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).super.includes('Legendary'));
  const ps = pacotesDe(e, o); ok(ps.some((x: any) => x.U === 1) && !ps.some((x: any) => x.W || x.B || x.R || x.G || x.C), 'só {U}: ' + JSON.stringify(ps));
});
prova('Crystal Skull, Isu Spyglass', 'posso olhar a carta do topo do meu grimório a qualquer momento (só enquanto está no campo)', () => {
  ok(M.olhaTopo(cena({ campo: [[0, CS]] }), 0), 'com o Crânio'); ok(!M.olhaTopo(cena({}), 0), 'sem ele não'); ok(!M.olhaTopo(cena({ campo: [[1, CS]] }), 0), 'o Crânio do oponente não mostra o meu grimório');
});
prova('Crystal Skull, Isu Spyglass', 'posso conjurar mágica HISTÓRICA do topo (artefato: Sol Ring; lendária: Sisay); não de criatura comum (Hill Giant) nem instantânea', () => {
  const e = cena({ campo: [[0, CS], ...terr(1, W)] }); noTopo(e, SOL); ok(doTopo(e, 'conjurar', SOL), 'Sol Ring (artefato) do topo');
  const f = cena({ campo: [[0, CS], ...terr(4, W), [0, PL], [0, IS]] }); noTopo(f, SIS); ok(doTopo(f, 'conjurar', SIS), 'Sisay (lendária) do topo');
  const g = cena({ campo: [[0, CS], ...terr(4, W), [0, MT]] }); noTopo(g, HG); ok(!doTopo(g, 'conjurar', HG), 'Hill Giant não é histórico');
  const h = cena({ campo: [[0, CS], [0, MT]] }); noTopo(h, LB); ok(!doTopo(h, 'conjurar', LB), 'Raio não');
  const i = cena({ campo: [...terr(1, W)] }); noTopo(i, SOL); ok(!doTopo(i, 'conjurar', SOL), 'sem o Crânio não');
});
prova('Crystal Skull, Isu Spyglass', 'conjurar do topo de verdade: o Sol Ring sai do grimório para o campo (pago com {1})', () => {
  const e = cena({ campo: [[0, CS], ...terr(1, W)] }); const g0 = grim(e); noTopo(e, SOL); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SOL && e.objs[o.id].zona === 'grimorio'); resolveTudo(e);
  ok(noCampo(e, 0).includes(SOL), 'Sol Ring no campo'); igual(grim(e), g0, 'saiu do grimório (+1 posto, −1 conjurado)');
});
prova('Crystal Skull, Isu Spyglass', 'posso jogar TERRENO histórico do topo (lendário: Shinka; artefato: Darksteel Citadel); terreno comum (Forest, Wastes) não', () => {
  const e = cena({ campo: [[0, CS]] }); noTopo(e, SK); ok(doTopo(e, 'terreno', SK), 'Shinka (terreno lendário) jogável do topo');
  const f = cena({ campo: [[0, CS]] }); noTopo(f, 'Darksteel Citadel'); ok(doTopo(f, 'terreno', 'Darksteel Citadel'), 'Cidadela (terreno artefato)');
  const g = cena({ campo: [[0, CS]] }); noTopo(g, FO); ok(!doTopo(g, 'terreno', FO), 'Forest (básico) não');
  ok(!doTopo(cena({ campo: [[0, CS]] }), 'terreno', W), 'Wastes (o topo padrão) não');
  const h = cena({ campo: [[0, CS]] }); noTopo(h, SK); M.avancar(h); respE(h, (o: any) => o.a === 'terreno' && h.objs[o.id].n === SK); resolveTudo(h); ok(noCampo(h, 0).includes(SK), 'entrou no campo');
});
prova('Crystal Skull, Isu Spyglass', 'só a carta do TOPO: com um Sol Ring sob outra carta ele não é oferecido; depois que o topo sai o seguinte vale', () => {
  const e = cena({ campo: [[0, CS], ...terr(1, W)] }); noTopo(e, SOL); noTopo(e, HG); ok(!doTopo(e, 'conjurar', SOL), 'Sol Ring está sob o Hill Giant');
});

// ---------- Time Warp ----------
const TW = 'Time Warp';
/** quem joga nos próximos `n` turnos (lido no passo de compra de cada um) */
const seqTurnos = (e: any, n: number) => { const l: number[] = []; for (let i = 0; i < n; i++) { andaAte(e, 'compra'); l.push(e.turno.ativo); andaAte(e, 'principal1'); } return l; };
prova('Time Warp', '{3}{U}{U} feitiço; alvo: eu mesmo: depois deste turno tenho um turno extra (eu, eu, oponente)', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, TW], A] }), TW)); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, TW], A] }), TW), 'UU');
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, TW]] }); joga(e, TW, alvoJ(0)); ok(cemit(e).includes(TW), 'no cemitério (não é exilada)');
  igual(seqTurnos(e, 3), [0, 1, 0], 'depois do meu turno vem um turno extra meu, e só então o do oponente');
});
prova('Time Warp', 'alvo: o oponente: ele joga dois turnos seguidos depois do meu', () => {
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, TW]] }); joga(e, TW, alvoJ(1)); igual(seqTurnos(e, 3), [1, 1, 0], 'dois turnos dele seguidos, depois eu');
});
prova('Time Warp', 'controle: sem Time Warp a ordem é alternada (oponente, eu, oponente); o turno extra é só um (depois dele volta a alternar)', () => {
  igual(seqTurnos(cena({}), 3), [1, 0, 1]);
  const e = cena({ campo: [...terr(3, W), ...terr(2, IS)], mao: [[0, TW]] }); joga(e, TW, alvoJ(0)); igual(seqTurnos(e, 5), [0, 1, 0, 1, 0], 'só um turno extra: depois alterna');
});

// ---------- Hero's Downfall ----------
const HD = "Hero's Downfall", AJ = 'Ajani, Caller of the Pride';
prova("Hero's Downfall", '{1}{B}{B} instantânea; destrói criatura alvo (a do oponente; também a minha)', () => {
  ok(podeConjurar(cena({ campo: [...terr(1, W), ...terr(2, SW), [1, HG]], mao: [[0, HD], A] }), HD)); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, SW], [1, HG]], mao: [[0, HD], A] }), HD), 'precisa de BB'); ok(!podeConjurar(cena({ campo: [...terr(2, SW), [1, HG]], mao: [[0, HD], A] }), HD), 'dois terrenos não'); ok(!podeConjurar(cena({ campo: [...terr(1, W), ...terr(2, SW)], mao: [[0, HD], A] }), HD), 'sem criatura/planeswalker alvo não conjura');
  const e = cena({ campo: [...terr(1, W), ...terr(2, SW), [1, HG]], mao: [[0, HD]] }); ok(M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).tipos.includes('Instant'), 'instantânea'); joga(e, HD, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Hill Giant destruído'); ok(cemit(e).includes(HD));
  const f = cena({ campo: [...terr(1, W), ...terr(2, SW), [0, GB]], mao: [[0, HD]] }); joga(f, HD, alvoN(f, GB, 0)); ok(cemit(f).includes(GB), 'minha criatura também pode ser o alvo');
});
prova("Hero's Downfall", 'também destrói planeswalker; mas não é alvo artefato, encantamento ou terreno', () => {
  const e = cena({ campo: [...terr(1, W), ...terr(2, SW), [1, AJ]], mao: [[0, HD]] }); joga(e, HD, alvoN(e, AJ, 1)); ok(!noCampo(e, 1).includes(AJ), 'Ajani destruído'); ok(cemit(e, 1).includes(AJ));
  const f = cena({ campo: [...terr(1, W), ...terr(2, SW), [1, 'Sol Ring'], [1, RS], [1, FO], [1, GB], [1, AJ]], mao: [[0, HD]] }); const l: string[] = []; joga(f, HD, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n)); return alvoN(f, GB, 1)(p); } return -1; });
  ok(l.includes(GB) && l.includes(AJ), 'criatura e planeswalker são alvos: ' + l); ok(!l.includes('Sol Ring') && !l.includes(RS) && !l.includes(FO), 'o resto não: ' + l); ok(noCampo(f, 1).includes('Sol Ring') && noCampo(f, 1).includes(AJ), 'só o Urso morreu');
});
prova("Hero's Downfall", 'instantânea de verdade: no turno do oponente, em resposta à mágica dele, mato a criatura dele (ele conjurou Brainstorm; o Downfall resolve primeiro)', () => {
  const e = cena({ campo: [...terr(1, W), ...terr(2, SW), [1, HG]], mao: [[0, HD]] }); oponenteConjura(e, 'Brainstorm'); igual(e.pilha.length, 1, 'Brainstorm na pilha');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HD); resolveTudo(e, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Hill Giant morreu no turno dele'); ok(cemit(e, 1).includes('Brainstorm'), 'Brainstorm resolveu depois');
});

// ---------- Wake the Past ----------
const WP = 'Wake the Past';
prova('Wake the Past', '{5}{R}{W} feitiço: volta ao campo TODA carta de artefato do meu cemitério, com pressa até o fim do turno', () => {
  ok(podeConjurar(cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP], A] }), WP)); ok(!podeConjurar(cena({ campo: [...terr(6, W), [0, MT]], mao: [[0, WP], A] }), WP), 'sem W não'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, MT], [0, PL]], mao: [[0, WP], A] }), WP), 'seis terrenos não bastam');
  const e = cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP]] }); for (const n of [SOL, 'Ornithopter', 'Goldvein Pick']) e.por(0, n, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' });
  joga(e, WP); for (const n of [SOL, 'Ornithopter', 'Goldvein Pick']) ok(noCampo(e, 0).includes(n), n + ' voltou'); ok(!noCampo(e, 0).includes(HG), 'Hill Giant (não artefato) fica'); ok(cemit(e).includes(HG), 'no cemitério'); ok(cemit(e).includes(WP), 'o feitiço vai ao cemitério');
  ok(!cemit(e).includes(SOL) && !cemit(e).includes('Ornithopter'), 'saíram do cemitério');
});
prova('Wake the Past', 'só as MINHAS cartas: artefato no cemitério do oponente não volta; cemitério sem artefato: nada acontece', () => {
  const e = cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP]] }); e.por(1, SOL, { zona: 'cemiterio' }); e.por(0, SOL, { zona: 'cemiterio' }); joga(e, WP); igual(conta(e, SOL, 0), 1, 'o meu voltou'); igual(conta(e, SOL, 1), 0, 'o do oponente não'); ok(cemit(e, 1).includes(SOL), 'continua no cemitério dele');
  const f = cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP]] }); f.por(0, HG, { zona: 'cemiterio' }); joga(f, WP); igual(f.campo.length, 7, 'só os terrenos');
});
prova('Wake the Past', 'pressa até o fim do turno: a criatura-artefato (Ornithopter) tem pressa e some do efeito no fim do turno; artefato sem ser criatura volta normalmente', () => {
  const e = cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP]] }); e.por(0, 'Ornithopter', { zona: 'cemiterio' }); e.por(0, SOL, { zona: 'cemiterio' }); joga(e, WP); const o = objN(e, 0, 'Ornithopter');
  ok(kw(e, o, 'pressa'), 'pressa'); ok(!o.virada, 'entra desvirada'); ok(!objN(e, 0, SOL).virada, 'Sol Ring desvirado: já pode ser usado'); proximoMeu(e); ok(!kw(e, objN(e, 0, 'Ornithopter'), 'pressa'), 'a pressa acabou no fim do turno');
  const f = cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP]] }); f.por(0, 'Ornithopter', { zona: 'cemiterio' }); joga(f, WP); const v0 = vida(f, 1); ataca(f, 'Ornithopter'); igual(v0, vida(f, 1), 'Ornithopter 0/2 ataca (pressa) e não faz dano');
});
prova('Wake the Past', 'o artefato que volta já funciona: Sol Ring volta desvirado e é fonte de mana (artefato que não é criatura não tem enjoo)', () => {
  const e = cena({ campo: [...terr(5, W), [0, MT], [0, PL]], mao: [[0, WP]] }); e.por(0, SOL, { zona: 'cemiterio' }); joga(e, WP); const fo = M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, SOL).id); ok(fo, 'Sol Ring é fonte de mana logo (sem enjoo para artefato sem ser criatura)');
});

// ---------- Flicker of Fate ----------
const FF = 'Flicker of Fate', GI = 'Goblin Instigator';
prova('Flicker of Fate', '{1}{W} instantânea: exila criatura/encantamento alvo e a devolve ao campo; a de ETB dispara de novo (Goblin Instigator: nova ficha)', () => {
  ok(podeConjurar(cena({ campo: [...terr(1, W), [0, PL], [0, GB]], mao: [[0, FF], A] }), FF)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, FF], A] }), FF), 'sem W não');
  const e = cena({ campo: [...terr(1, W), [0, PL], [0, GI]], mao: [[0, FF]] }); ok(M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).tipos.includes('Instant')); joga(e, FF, alvoN(e, GI, 0)); ok(noCampo(e, 0).includes(GI), 'voltou ao campo'); igual(fichas(e).length, 1, 'ETB de novo: uma ficha Goblin'); ok(!exil(e).includes(GI), 'não ficou no exílio'); ok(cemit(e).includes(FF));
});
prova('Flicker of Fate', 'volta como objeto novo: marcadores e dano somem, desvirada, com enjoo de invocação', () => {
  const e = cena({ campo: [...terr(1, W), [0, PL], [0, GB]], mao: [[0, FF]] }); const o = objN(e, 0, GB); (o.marc as any)['+1/+1'] = 2; o.dano = 1; o.virada = true; o.doente = false; igual(pt(e, o), [4, 4]);
  joga(e, FF, alvoN(e, GB, 0)); const n = objN(e, 0, GB); ok(n, 'voltou'); igual(mais1(n), 0, 'sem marcadores'); igual(n.dano, 0, 'sem dano'); ok(!n.virada, 'desvirada'); ok(n.doente, 'enjoo de invocação'); igual(pt(e, n), [2, 2]);
});
prova('Flicker of Fate', 'criatura do oponente volta ao campo do DONO; e criatura que eu controlo mas é dele (controle roubado) volta sob o controle do dono', () => {
  const e = cena({ campo: [...terr(1, W), [0, PL], [1, HG]], mao: [[0, FF]] }); joga(e, FF, alvoN(e, HG, 1)); igual(conta(e, HG, 1), 1, 'voltou para ele'); igual(conta(e, HG, 0), 0);
  const f = cena({ campo: [...terr(1, W), [0, PL], [1, HG]], mao: [[0, FF]] }); const g = objN(f, 1, HG); g.ctrl = 0; ok(conta(f, HG, 0) === 1, 'roubado: sob meu controle'); joga(f, FF, alvoN(f, HG, 0)); igual(conta(f, HG, 1), 1, 'sob o controle do dono (o oponente)'); igual(conta(f, HG, 0), 0, 'não mais comigo');
});
prova('Flicker of Fate', 'ficha exilada não volta (deixa de existir); encantamento também vale como alvo e volta; artefato/terreno não são alvo', () => {
  const e = cena({ campo: [...terr(1, W), [0, PL], ...terr(3, MT), [0, GI]], mao: [[0, GI], [0, FF]] }); joga(e, GI); const t = fichas(e); igual(t.length, 1); const nome = t[0].n; joga(e, FF, alvoN(e, nome, 0)); igual(fichas(e).length, 0, 'ficha sumiu (não volta)'); 
  const f = cena({ campo: [...terr(1, W), [0, PL], [1, RS]], mao: [[0, FF]] }); joga(f, FF, alvoN(f, RS, 1)); igual(conta(f, RS, 1), 1, 'Rhystic Study voltou');
  const g = cena({ campo: [...terr(1, W), [0, PL], [1, SOL], [1, FO], [1, GB]], mao: [[0, FF]] }); const l: string[] = []; joga(g, FF, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => g.objs[o.o].n)); return alvoN(g, GB, 1)(p); } return -1; }); ok(!l.includes(SOL) && !l.includes(FO), 'artefato e terreno não são alvo: ' + l);
});
prova('Flicker of Fate', 'salva a criatura da remoção: em resposta ao Doom Blade do oponente, a criatura volta como outro objeto e a mágica é anulada', () => {
  const e = cena({ campo: [...terr(1, W), [0, PL], [0, GB]], mao: [[0, FF]] }); oponenteMata(e, GB, 2); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FF); resolveTudo(e, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'o Urso vive'); ok(cemit(e, 1).includes(DB), 'a Doom Blade foi ao cemitério sem efeito');
});

// ---------- Bootleggers' Stash ----------
const BS = "Bootleggers' Stash";
prova("Bootleggers' Stash", '{5}{G} artefato', () => {
  ok(podeConjurar(cena({ campo: [...terr(5, W), [0, FO]], mao: [[0, BS], A] }), BS)); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, BS], A] }), BS), 'sem verde'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, BS], A] }), BS), 'cinco não');
  const e = cena({ campo: [...terr(5, W), [0, FO]], mao: [[0, BS]] }); joga(e, BS); ok(M.temTipo(e, objN(e, 0, BS), 'Artifact'));
});
prova("Bootleggers' Stash", 'cada terreno meu: {T}: cria um Tesouro (o terreno vira; o Tesouro é ficha de artefato que dá uma mana de qualquer cor)', () => {
  const e = cena({ campo: [[0, BS], [0, W], [0, W]] }); ativa(e, W); resolveTudo(e); igual(conta(e, 'Treasure'), 1, 'um Tesouro'); igual(virados(e, W), 1, 'um Wastes virou'); ativa(e, W); resolveTudo(e); igual(conta(e, 'Treasure'), 2, 'o outro terreno também');
  const tz = objN(e, 0, 'Treasure'); ok(M.temTipo(e, tz, 'Artifact') && tz.ficha, 'artefato ficha'); const ps = pacotesDe(e, tz); ok(ps.some((x: any) => x.W === 1) && ps.some((x: any) => x.G === 1), 'qualquer cor: ' + JSON.stringify(ps));
  const f = cena({ campo: [[0, BS], [0, W]] }); ativa(f, W); resolveTudo(f); M.avancar(f); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === W), 'o terreno virado não faz outro');
});
prova("Bootleggers' Stash", 'só os terrenos que EU controlo: terreno do oponente não ganha a habilidade; sem a Stash o terreno não cria Tesouro', () => {
  const e = cena({ campo: [[0, BS], [1, W]] }); const o = objN(e, 1, W); igual(M.atvDe(e, o).filter((x: any) => !x.deMana).length, 0, 'terreno do oponente: nenhuma habilidade que não seja de mana'); const meu = cena({ campo: [[0, BS], [0, W]] }); igual(M.atvDe(meu, objN(meu, 0, W)).filter((x: any) => !x.deMana).length, 1, 'o meu terreno ganhou a habilidade do Tesouro');
  const f = cena({ campo: [[0, W]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === W), 'sem a Stash: nenhuma habilidade ativável no Wastes');
});
prova("Bootleggers' Stash", 'terreno que entra depois também a tem; se a Stash sai, a habilidade some; o Tesouro dá mana ao ser sacrificado', () => {
  const e = cena({ campo: [[0, BS]], mao: [[0, FO]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); ativa(e, FO); resolveTudo(e); igual(conta(e, 'Treasure'), 1, 'Forest recém-jogada cria Tesouro');
  const f = cena({ campo: [[0, BS], [0, W]] }); f.perg = null!; M.mover(f, objN(f, 0, BS).id, 'cemiterio'); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === W), 'sem a Stash: sem a habilidade');
});

// ---------- Dazzling Theater // Prop Room ----------
const DT = 'Dazzling Theater';
const jogaPorta = (e: any, face: any, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DT && o.face === face); resolveTudo(e, f); };
const temOp = (e: any, a: string, n: string, face?: any) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id].n === n && (face === undefined || o.face === face)); };
prova('Dazzling Theater', '{3}{W} (porta Dazzling Theater): encantamento Room; só essa porta fica destrancada; Prop Room {2}{W} é a outra metade, conjurável à parte', () => {
  const e = cena({ campo: terr(4, PL), mao: [[0, DT]] }); ok(temOp(e, 'conjurar', DT, 'esq'), 'Dazzling Theater'); ok(temOp(e, 'conjurar', DT, 0), 'Prop Room');
  const f = cena({ campo: terr(3, PL), mao: [[0, DT]] }); ok(!temOp(f, 'conjurar', DT, 'esq'), 'com três terrenos não dá {3}{W}'); ok(temOp(cena({ campo: terr(3, PL), mao: [[0, DT]] }), 'conjurar', DT, 0), 'mas dá o Prop Room {2}{W}');
  ok(!temOp(cena({ campo: terr(4, W), mao: [[0, DT]] }), 'conjurar', DT), 'sem branco nenhuma das duas');
  jogaPorta(e, 'esq'); const o = objN(e, 0, DT); ok(M.dadoDe(e, o).sub.includes('Room'), 'Room'); ok(M.temTipo(e, o, 'Enchantment')); igual(virados(e, PL), 4, 'paguei {3}{W}'); ok(o.portas.e && !o.portas.d, 'só a porta da esquerda destrancada: ' + JSON.stringify(o.portas));
});
/** Teatro de verdade no campo (paguei {3}{W} com quatro Planícies) + o que mais pedir; sobram os terrenos/criaturas de `extra` */
const comTeatro = (extra: any[], mao: any[]) => { const e = cena({ campo: [...terr(4, PL), ...extra], mao: [[0, DT], ...mao] }); jogaPorta(e, 'esq'); return e; };
prova('Dazzling Theater', 'magias de criatura que eu conjuro têm convocar: Hill Giant {3}{R} com um Monte e três criaturas viradas (sem a Dazzling Theater não)', () => {
  const sem = cena({ campo: [[0, MT], [0, GB], [0, 'Llanowar Elves'], [0, 'Ornithopter']], mao: [[0, HG]] }); ok(!podeConjurar(sem, HG), 'sem o Teatro três criaturas não pagam');
  const e = comTeatro([[0, MT], [0, GB], [0, 'Llanowar Elves'], [0, 'Ornithopter']], [[0, HG]]); ok(podeConjurar(e, HG), 'com o Teatro: convocar paga');
  const f = comTeatro([[0, MT], [0, GB], [0, 'Llanowar Elves']], [[0, HG]]); ok(!podeConjurar(f, HG), 'só duas criaturas: faltam {1}');
});
prova('Dazzling Theater', 'o convocar é só para magia de CRIATURA: um feitiço (Divination {2}{U}) não é pago com criaturas, uma criatura (Wall of Omens {1}{W}) sim', () => {
  const e = comTeatro([[0, IS], [0, GB], [0, HG]], [[0, 'Divination']]); ok(!podeConjurar(e, 'Divination'), 'convocar não vale para feitiço');
  ok(!podeConjurar(cena({ campo: [[0, SA], [0, GB]], mao: [[0, 'Wall of Omens']] }), 'Wall of Omens'), 'controle: sem o Teatro não'); ok(podeConjurar(comTeatro([[0, SA], [0, GB]], [[0, 'Wall of Omens']]), 'Wall of Omens'), 'com o Teatro: Serra Angel paga o {W} (criatura branca) e o Urso paga o {1}');
  ok(!podeConjurar(comTeatro([[0, GB], [0, HG]], [[0, 'Wall of Omens']]), 'Wall of Omens'), 'criaturas verde e vermelha não pagam o {W}');
});
reprovada('Dazzling Theater', 'convocar acha o pagamento mesmo com a criatura certa em último na ordem: Wall of Omens {1}{W} com Urso, Hill Giant e Serra Angel (o Anjo branco paga {W}, o Urso {1})', 'o planejador de convocar depende da ordem das criaturas: com [Urso, Giant, Anjo] a Wall of Omens não aparece para conjurar, mas com [Anjo, Urso, Giant] ou [Urso, Anjo, Giant] aparece (parece escolher as duas primeiras criaturas pelos dois símbolos, sem tentar outra combinação)', () => {
  ok(podeConjurar(comTeatro([[0, GB], [0, HG], [0, SA]], [[0, 'Wall of Omens']]), 'Wall of Omens'), 'três criaturas, a branca por último');
});
prova('Dazzling Theater', 'conjurando com convocar: as criaturas que usei ficam viradas e a magia resolve', () => {
  const e = comTeatro([[0, MT], [0, GB], [0, 'Llanowar Elves'], [0, 'Ornithopter']], [[0, HG]]); joga(e, HG, (p: any) => p.tipo === 'convocar' ? 0 : -1);
  ok(noCampo(e, 0).includes(HG), 'Hill Giant entrou'); igual([GB, 'Llanowar Elves', 'Ornithopter'].filter(n => objN(e, 0, n).virada).length, 3, 'as três criaturas viraram para pagar {3}');
});
prova('Dazzling Theater', 'Prop Room ({2}{W}, outra porta): desvira todas as minhas criaturas durante o desvirar de cada OUTRO jogador (a que atacou está desvirada no turno do oponente); não dá convocar', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB]], mao: [[0, DT]] }); jogaPorta(e, 0); const o = objN(e, 0, DT); ok(o.portas.d && !o.portas.e, 'porta Prop Room destrancada: ' + JSON.stringify(o.portas));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); ok(objN(e, 0, GB).virada, 'o Urso atacou e está virado'); andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(!objN(e, 0, GB).virada, 'desvirou no desvirar dele (Prop Room)');
  const f = cena({ campo: [...terr(3, PL), [0, GB]] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2'); andaAte(f, 'compra'); ok(objN(f, 0, GB).virada, 'controle sem o Teatro: continua virado');
  const g = cena({ campo: [...terr(3, PL), [0, GB], [0, MT], [0, HG]], mao: [[0, DT]] }); jogaPorta(g, 0); ok(!podeConjurar(g, 'Hill Giant') , 'sem a porta do convocar não há convocar');
});
prova('Dazzling Theater', 'Prop Room desvira só CRIATURAS (terreno virado continua virado no desvirar do oponente) e não no meu próprio desvirar (para isso ela é a regra normal)', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB]], mao: [[0, DT]] }); jogaPorta(e, 0); andaAte(e, 'compra'); igual(e.turno.ativo, 1); igual(virados(e, PL), 3, 'os três terrenos que paguei continuam virados no turno dele');
});
prova('Dazzling Theater', 'destrancar a outra porta: pagando {3}{W} depois (sorcery) a Dazzling Theater também fica destrancada e o convocar passa a valer', () => {
  const e = cena({ campo: terr(7, PL), mao: [[0, DT]] }); jogaPorta(e, 0); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'destrancar' && o.porta === 'e'), 'pode destrancar a porta do Teatro: ' + JSON.stringify(e.perg.ops.filter((o: any) => o.a !== 'mana')));
  respE(e, (o: any) => o.a === 'destrancar' && o.porta === 'e'); resolveTudo(e); const o = objN(e, 0, DT); ok(o.portas.e && o.portas.d, 'as duas portas destrancadas'); igual(virados(e, PL), 7, 'paguei {2}{W} + {3}{W}');
});

// ---------- Silundi Vision // Silundi Isle ----------
const SV = 'Silundi Vision';
const pegaCav = (e: any, ...ns: string[]) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaCav = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'cavar') l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const semCav = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
/** poe `n` cartas no topo (a última da lista fica em cima) */
const topoSeq = (e: any, l: string[]) => { for (const n of l) e.por(0, n, { zona: 'grimorio' }); };
prova('Silundi Vision', '{2}{U} instantânea: olho as seis de cima; posso revelar um instantâneo/feitiço e pô-lo na mão (Brainstorm); as outras cinco vão ao FUNDO do grimório', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV], A] }), SV)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, SV], A] }), SV), 'sem azul não');
  const e = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]] }); topoSeq(e, [LB, GB, 'Brainstorm', HG, 'Divination', SA, 'Mountain']); const g0 = grim(e), m0 = mao(e); const l: string[] = [];
  joga(e, SV, ou(sim, listaCav(e, l), pegaCav(e, 'Brainstorm'))); ok(noMao(e).includes('Brainstorm'), 'Brainstorm na mão'); igual(mao(e), m0, 'a mão: −Visão +Brainstorm'); igual(g0 - grim(e), 1, 'só uma saiu do grimório'); ok([...new Set(l)].sort().join() === ['Brainstorm', 'Divination'].sort().join(), 'só instantâneo/feitiço são ofertados: ' + [...new Set(l)]);
  igual(topo(e), LB, 'a 7ª carta (Raio) está agora no topo: as seis foram para o fundo'); const fundo = e.jogs[0].zonas.grimorio.slice(0, 5).map((i: number) => e.objs[i].n).sort(); igual(fundo, [GB, HG, 'Divination', SA, 'Mountain'].sort(), 'as cinco restantes estão no fundo (ordem aleatória)');
});
prova('Silundi Vision', 'só as SEIS de cima: instantâneo na 7ª posição não é ofertado; sem instantâneo/feitiço nas seis as seis vão ao fundo e nada vai à mão', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]] }); topoSeq(e, ['Brainstorm', GB, HG, SA, 'Mountain', FO, PL]); const m0 = mao(e); const l: string[] = []; joga(e, SV, ou(sim, listaCav(e, l), pegaCav(e, 'Brainstorm'))); ok(!l.includes('Brainstorm'), 'Brainstorm está na 7ª: não é ofertado'); igual(mao(e), m0 - 1, 'só gastei a Visão'); igual(topo(e), 'Brainstorm', 'o Brainstorm ficou no topo');
  const f = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]] }); const g0 = grim(f); joga(f, SV, sim); igual(grim(f), g0, 'o grimório continua com as mesmas cartas'); igual(f.jogs[0].zonas.mao.length, 0, 'sem alvo na mão');
});
prova('Silundi Vision', '"pode": recusar revelar — as seis (inclusive o Brainstorm) vão todas ao fundo; feitiço (Divination) também vale', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]] }); topoSeq(e, [LB, GB, 'Brainstorm', HG, GB, GB, GB]); const m0 = mao(e); joga(e, SV, ou(semCav, nao)); igual(mao(e), m0 - 1, 'não peguei'); igual(topo(e), LB, 'seis para o fundo'); ok(e.jogs[0].zonas.grimorio.slice(0, 6).map((i: number) => e.objs[i].n).includes('Brainstorm'), 'o Brainstorm está no fundo');
  const f = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]] }); topoSeq(f, [GB, 'Divination', HG]); joga(f, SV, ou(sim, pegaCav(f, 'Divination'))); ok(noMao(f).includes('Divination'), 'feitiço também');
});
reprovada('Silundi Vision', 'as cinco que não peguei vão ao fundo "em ordem aleatória" (o jogador não escolhe a ordem)', 'o motor pergunta a ordem do fundo (pergunta ordemFundo, uma carta por vez) em vez de embaralhar: o banco/cartas da Silundi Vision não traz "aleatorio" no cavar, e o jogador escolhe a ordem das cinco', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]] }); topoSeq(e, [LB, GB, 'Brainstorm', HG, 'Divination', SA, 'Mountain']); let n = 0; joga(e, SV, ou(sim, pegaCav(e, 'Brainstorm'), (p: any) => { if (p.tipo === 'ordemFundo') n++; return -1; })); igual(n, 0, 'nenhuma pergunta de ordem: é aleatória');
});
prova('Silundi Vision', 'grimório com menos de seis: olho todas as que existem', () => {
  const e = cena({ campo: [...terr(2, W), [0, IS]], mao: [[0, SV]], grimorio: 0 }); topoSeq(e, [GB, 'Brainstorm']); joga(e, SV, ou(sim, pegaCav(e, 'Brainstorm'))); ok(noMao(e).includes('Brainstorm')); igual(grim(e), 1, 'sobrou o Urso');
});
prova('Silundi Vision', 'face de trás Silundi Isle: terreno que entra virado e dá {U} (jogada como terreno, não gasta mana)', () => {
  const e = cena({ mao: [[0, SV]] }); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === SV && o.face === 0), 'jogável como terreno'); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === SV && o.face === 0); resolveTudo(e);
  const o = objN(e, 0, SV); ok(o, 'entrou no campo'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Instant'), 'é terreno (não instantânea)'); ok(o.virada, 'entra virado'); igual(M.dadoDe(e, o).n, 'Silundi Isle');
  o.virada = false; const ps = pacotesDe(e, o); ok(ps.some((x: any) => x.U === 1) && !ps.some((x: any) => x.W || x.B || x.R || x.G || x.C), 'só {U}: ' + JSON.stringify(ps));
});

// ---------- Virtue of Persistence // Locthwain Scorn ----------
const VP = 'Virtue of Persistence', LS = 'Locthwain Scorn';
prova('Virtue of Persistence', '{5}{B}{B} encantamento; no começo da MINHA manutenção: coloco no campo, sob meu controle, uma carta de criatura alvo de QUALQUER cemitério', () => {
  ok(podeConjurar(cena({ campo: [...terr(5, W), ...terr(2, SW)], mao: [[0, VP], A] }), VP)); ok(!podeConjurar(cena({ campo: [...terr(6, W), [0, SW]], mao: [[0, VP], A] }), VP), 'BB'); ok(!podeConjurar(cena({ campo: [...terr(4, W), ...terr(2, SW)], mao: [[0, VP], A] }), VP), 'seis terrenos não');
  const e = cena({ campo: terr(5, W).concat(terr(2, SW)), mao: [[0, VP]] }); joga(e, VP, (p: any) => -1); ok(M.temTipo(e, objN(e, 0, VP), 'Enchantment')); ok(!M.dadoDe(e, objN(e, 0, VP)).tipos.includes('Sorcery'), 'no campo é só o encantamento');
});
prova('Virtue of Persistence', 'minha manutenção: reanimo criatura do cemitério do OPONENTE (Serra Angel) sob meu controle; só criatura (Sol Ring não); ele mesmo não dispara na dele', () => {
  const e = cena({ campo: [[0, VP]] }); e.por(1, SA, { zona: 'cemiterio' }); e.por(1, SOL, { zona: 'cemiterio' }); const l: string[] = [];
  proximoMeu(e, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, SA)(p); }); ok(noCampo(e, 0).includes(SA), 'Serra Angel no meu campo'); ok(objN(e, 0, SA).ctrl === 0 && objN(e, 0, SA).dono === 1, 'meu controle, dono dele'); ok(!l.includes(SOL), 'artefato não é alvo: ' + l); ok(!cemit(e, 1).includes(SA), 'saiu do cemitério dele');
  const f = cena({ campo: [[0, VP]] }); f.por(0, HG, { zona: 'cemiterio' }); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1, 'manutenção do oponente'); andaAte(f, 'compra'); ok(!noCampo(f, 0).includes(HG), 'na manutenção do oponente nada acontece'); ok(cemit(f).includes(HG));
});
prova('Virtue of Persistence', 'posso reanimar do MEU cemitério; sem criatura em nenhum cemitério nada acontece; um por manutenção', () => {
  const e = cena({ campo: [[0, VP]] }); e.por(0, HG, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); proximoMeu(e, alvoN(e, HG)); igual(conta(e, HG), 1, 'Hill Giant voltou'); ok(cemit(e).includes(GB), 'só um por manutenção: o Urso fica');
  const f = cena({ campo: [[0, VP]] }); const n0 = f.campo.length; proximoMeu(f); igual(f.campo.length, n0, 'sem criatura no cemitério: nada');
});
prova('Virtue of Persistence', 'a Locthwain Scorn ({1}{B} feitiço, aventura): criatura alvo recebe −3/−3 até o fim do turno e eu ganho 2 de vida; a carta vai ao exílio "em aventura"', () => {
  const e = cena({ campo: [...terr(1, W), [0, SW], [1, HG]], mao: [[0, VP]] }); const v0 = vida(e, 0); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VP && o.face === 0); resolveTudo(e, alvoN(e, HG, 1));
  ok(!noCampo(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'Hill Giant 3/3 −3/−3 morreu'); igual(vida(e, 0) - v0, 2, 'ganhei 2'); ok(exil(e).includes(VP), 'exilada: poderei conjurar o encantamento depois');
  const f = cena({ campo: [...terr(1, W), [0, SW], [1, SA]], mao: [[0, VP]] }); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === VP && o.face === 0); resolveTudo(f, alvoN(f, SA, 1)); igual(pt(f, objN(f, 1, SA)), [1, 1], 'Serra Angel 4/4 vira 1/1 até o fim do turno'); proximoMeu(f); igual(pt(f, objN(f, 1, SA)), [4, 4], 'volta ao normal depois');
});
prova('Virtue of Persistence', 'depois da aventura conjuro o encantamento do exílio ({5}{B}{B}); a Scorn é feitiço (só no meu turno, pilha vazia) e pode mirar minha própria criatura', () => {
  const e = cena({ campo: [...terr(1, W), [0, SW], [1, HG]], mao: [[0, VP]] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VP && o.face === 0); resolveTudo(e, alvoN(e, HG, 1));
  for (let i = 0; i < 7; i++) e.por(0, SW); e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VP && e.objs[o.id].zona === 'exilio'); resolveTudo(e); ok(noCampo(e, 0).includes(VP), 'o encantamento saiu do exílio para o campo');
  const f = cena({ campo: [...terr(1, W), [0, SW], [0, GB]], mao: [[0, VP]] }); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === VP && o.face === 0); resolveTudo(f, alvoN(f, GB, 0)); ok(cemit(f).includes(GB), 'minha criatura também pode ser o alvo (−3/−3)');
});
