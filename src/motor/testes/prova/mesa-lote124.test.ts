// src/motor/testes/prova/mesa-lote124.test.ts — T69 lote 124: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Dance of the Manse a Liliana of the Veil).
// O esperado vem do texto Oracle (cards-db.js; Glasswing Grace e Spikefield Hazard, ausentes de lá, pelo texto da carta), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativaPerg = (e: any, nome: string, k: number, f = (_p: any) => -1) => { M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome && (o.k ?? 0) === k); ok(i >= 0, 'ativar não oferecido: ' + tipos(e)); M.responder(e, i); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const xDe = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x) : -1;
/** escolhe os alvos por nome (cada um uma vez) e depois diz "pronto" */
const alvosPor = (e: any, nomes: string[], resto = (_p: any) => -1) => { const usados = new Set<string>(); return (p: any) => {
  if (p.tipo !== 'alvo') return resto(p);
  const i = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n) && !usados.has(e.objs[o.o].n + o.o));
  if (i >= 0) { usados.add(e.objs[p.ops[i].o].n + p.ops[i].o); return i; }
  return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
const nomesAlvo = (e: any) => e.perg && e.perg.tipo === 'alvo' ? e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n) : [];
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const naBiblioteca = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };
const buscaN = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });

// ───────── Dance of the Manse: {X}{W}{U} feitiço. Devolve até X cartas-alvo de artefato e/ou encantamento (não Aura) do SEU cemitério, cada uma com VM X ou menos, ao campo. Se X ≥ 6, elas são criaturas 4/4 além dos outros tipos.
const danca = (x: number, extra: any[] = []) => { const e = cena({ campo: [...terrenos(x + 1, 0, 'Plains'), [0, 'Island'], ...extra], mao: [[0, 'Dance of the Manse'], A] });
  noCemit(e, 'Sol Ring'); noCemit(e, 'Mind Stone'); noCemit(e, 'Phyrexian Arena'); noCemit(e, 'Ornithopter'); noCemit(e, 'Rancor'); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Sol Ring', 1); return e; };
prova('Dance of the Manse', 'X=2: só são alvos artefato/encantamento não-Aura do MEU cemitério com VM ≤ 2 (Sol Ring, Mind Stone, Ornithopter); não Phyrexian Arena (VM 3), Rancor (Aura), Bears (criatura) nem o do oponente', () => {
  const e = danca(2); M.avancar(e); conj(e, 'Dance of the Manse'); resolveTudo(e, p => { if (p.tipo === 'alvo') { igual(nomesAlvo(e).sort(), ['Mind Stone', 'Ornithopter', 'Sol Ring']); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return xDe(2)(p); });
});
prova('Dance of the Manse', 'X=2 devolve os dois escolhidos ao campo (não como criaturas), o resto fica; a Dance vai ao cemitério', () => {
  const e = danca(2); joga(e, 'Dance of the Manse', alvosPor(e, ['Sol Ring', 'Mind Stone'], xDe(2)));
  ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 0).includes('Mind Stone'), 'os dois voltaram'); ok(!M.temTipo(e, objN(e, 0, 'Mind Stone'), 'Creature'), 'X<6: não é criatura');
  ok(cemit(e).includes('Phyrexian Arena') && cemit(e).includes('Rancor') && cemit(e).includes('Dance of the Manse'), 'o resto no cemitério'); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring'], 'o do oponente intocado'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Sol Ring').length, 1);
});
prova('Dance of the Manse', '"até X": pode devolver menos (só um, ou nenhum) — X=2 com um alvo escolhido devolve só ele', () => {
  const e = danca(2); joga(e, 'Dance of the Manse', alvosPor(e, ['Mind Stone'], xDe(2))); ok(noCampo(e, 0).includes('Mind Stone') && !noCampo(e, 0).includes('Sol Ring'), 'só a Mind Stone'); ok(cemit(e).includes('Sol Ring'));
  const f = danca(2); joga(f, 'Dance of the Manse', alvosPor(f, [], xDe(2))); ok(!noCampo(f, 0).includes('Sol Ring') && !noCampo(f, 0).includes('Mind Stone'), 'nenhum alvo: nada volta'); ok(cemit(f).includes('Dance of the Manse'), 'resolveu mesmo assim');
});
prova('Dance of the Manse', 'X=1: no máximo UMA carta (de VM ≤ 1: Sol Ring ou Ornithopter), mesmo escolhendo as duas', () => {
  const e = danca(1); joga(e, 'Dance of the Manse', alvosPor(e, ['Sol Ring', 'Ornithopter', 'Mind Stone'], p => p.tipo === 'x' ? xDe(1)(p) : -1));
  const volt = ['Sol Ring', 'Ornithopter', 'Mind Stone'].filter(n => noCampo(e, 0).includes(n)); ok(volt.length === 1 && volt[0] !== 'Mind Stone', 'volta uma só e com VM ≤ 1: ' + volt);
});
prova('Dance of the Manse', 'X=3 também alcança Phyrexian Arena (VM 3, encantamento) — ele volta como encantamento, ainda sem ser criatura', () => {
  const e = danca(3); joga(e, 'Dance of the Manse', alvosPor(e, ['Phyrexian Arena'], xDe(3))); const o = objN(e, 0, 'Phyrexian Arena'); ok(o, 'voltou'); ok(!M.temTipo(e, o, 'Creature'), 'X=3 não anima');
});
prova('Dance of the Manse', 'X=6: as devolvidas viram criaturas 4/4 além dos outros tipos (artefato continua); X=5 não anima', () => {
  const e = danca(6); joga(e, 'Dance of the Manse', alvosPor(e, ['Sol Ring', 'Mind Stone', 'Phyrexian Arena'], xDe(6)));
  for (const n of ['Sol Ring', 'Mind Stone']) { const o = objN(e, 0, n); ok(o, n + ' voltou'); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), n + ' artefato e criatura'); igual(pt(e, o), [4, 4], n); }
  const a = objN(e, 0, 'Phyrexian Arena'); ok(M.temTipo(e, a, 'Enchantment') && M.temTipo(e, a, 'Creature'), 'Arena encantamento e criatura'); igual(pt(e, a), [4, 4]);
  const f = danca(5); joga(f, 'Dance of the Manse', alvosPor(f, ['Sol Ring', 'Mind Stone'], xDe(5))); ok(!M.temTipo(f, objN(f, 0, 'Sol Ring'), 'Creature'), 'X=5: sem animar');
});
prova('Dance of the Manse', 'custo {X}{W}{U}: sem o azul não conjura; com X=2 gasta 4 manas (com 3 não dá X=2)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, 'Dance of the Manse'], A] }); ok(!podeConjurar(e, 'Dance of the Manse'), 'sem {U}');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Island']], mao: [[0, 'Dance of the Manse'], A] }); noCemit(f, 'Mind Stone'); joga(f, 'Dance of the Manse', alvosPor(f, ['Mind Stone'], p => p.tipo === 'x' ? Math.max(0, p.ops.findIndex((o: any) => o.v === 2)) : -1)); ok(!noCampo(f, 0).includes('Mind Stone'), 'duas manas só dão X=0');
});

// ───────── Summoner's Pact: {0} mágica instantânea. Busca uma criatura verde, revela, mão, embaralha. No próximo upkeep, pague {2}{G}{G}; se não, perde o jogo.
const pactoCena = (terr: any[] = []) => { const e = cena({ campo: terr, mao: [[0, "Summoner's Pact"], A] }); naBiblioteca(e, 'Llanowar Elves', 'Grizzly Bears', 'Hill Giant', 'Forest'); return e; };
prova("Summoner's Pact", 'custa {0}: conjura sem mana; a busca só oferece criatura VERDE (Elves, Bears; não Hill Giant nem Forest) e a escolhida vai à mão', () => {
  const e = pactoCena(); M.avancar(e); ok(podeConjurar(e, "Summoner's Pact"), 'de graça'); conj(e, "Summoner's Pact");
  let visto: string[] = []; resolveTudo(e, (p: any) => { if (p.ops.some((o: any) => o.id !== undefined && e.objs[o.id] && ['Llanowar Elves', 'Hill Giant', 'Forest'].includes(e.objs[o.id].n))) { visto = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Llanowar Elves'); } return -1; });
  ok(visto.includes('Llanowar Elves') && visto.includes('Grizzly Bears') && !visto.includes('Hill Giant') && !visto.includes('Forest'), 'só verdes: ' + visto);
  ok(naZona(e, 0, 'mao').includes('Llanowar Elves'), 'o Elves na mão'); ok(cemit(e).includes("Summoner's Pact"), 'o Pact no cemitério');
});
const pagaPact = (sim: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (sim ? 'pagar' : 'naoPagar')) : -1;
const jogaPact = (e: any) => { joga(e, "Summoner's Pact", (p: any) => p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Llanowar Elves') ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Llanowar Elves') : -1); };
prova("Summoner's Pact", 'no meu próximo upkeep pago {2}{G}{G}: o jogo continua e as quatro manas são gastas; no upkeep do OPONENTE nada é cobrado', () => {
  const e = pactoCena([[0, 'Forest'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']]); jogaPact(e);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'upkeep dele'); ok(!e.perg || e.perg.tipo !== 'aMenosQuePagar', 'não cobra no upkeep do oponente'); andaAte(e, 'compra');
  let pagou = false; andaAte(e, 'manutencao', (p: any) => { if (p.tipo === 'aMenosQuePagar') { pagou = true; return pagaPact(true)(p); } return -1; });
  igual(e.turno.ativo, 0); M.avancar(e); resolveTudo(e, p => { if (p.tipo === 'aMenosQuePagar') { pagou = true; return pagaPact(true)(p); } return -1; });
  ok(pagou, 'perguntou se paga'); ok(!e.fim, 'não perdi'); ok(e.campo.filter((i: number) => e.objs[i].virada && e.objs[i].ctrl === 0).length === 4, 'as quatro terras viradas pelo pagamento');
});
prova("Summoner's Pact", 'se eu não pagar no upkeep, perco o jogo (o oponente vence)', () => {
  const e = pactoCena([[0, 'Forest'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']]); jogaPact(e);
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e, pagaPact(false));
  ok(e.fim, 'o jogo acabou'); igual(e.fim.vencedor, 1);
});
prova("Summoner's Pact", 'sem as manas (só 3 terrenos, ou 4 sem {G}{G}) não há como pagar: perco o jogo no upkeep', () => {
  const e = pactoCena([[0, 'Forest'], [0, 'Forest'], [0, 'Wastes']]); jogaPact(e);
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e, p => { ok(p.tipo !== 'aMenosQuePagar' || !p.ops.some((o: any) => o.a === 'pagar'), 'pagar não devia existir'); return -1; });
  ok(e.fim && e.fim.vencedor === 1, 'perdi');
  const f = pactoCena([[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']]); jogaPact(f);
  andaAte(f, 'manutencao'); andaAte(f, 'compra'); andaAte(f, 'manutencao'); M.avancar(f); resolveTudo(f, p => { ok(p.tipo !== 'aMenosQuePagar' || !p.ops.some((o: any) => o.a === 'pagar'), 'um só G não paga {G}{G}'); return -1; });
  ok(f.fim && f.fim.vencedor === 1, 'perdi sem GG');
});
prova("Summoner's Pact", 'só o PRÓXIMO upkeep cobra: pago uma vez e o jogo segue; no upkeep seguinte não há nova cobrança', () => {
  const e = pactoCena([[0, 'Forest'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']]); jogaPact(e);
  let n = 0; const f = (p: any) => { if (p.tipo === 'aMenosQuePagar') { n++; return pagaPact(true)(p); } return -1; };
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); M.avancar(e); resolveTudo(e, f); igual(n, 1, 'uma cobrança');
  andaAte(e, 'manutencao', f); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); M.avancar(e); resolveTudo(e, f); igual(n, 1, 'sem segunda cobrança'); ok(!e.fim);
});
prova("Summoner's Pact", 'a busca embaralha o grimório e a carta deixa o grimório (não há outra criatura verde: Hill Giant e Forest ficam)', () => {
  const e = pactoCena(); const antes = e.jogs[0].zonas.grimorio.length; jogaPact(e); igual(e.jogs[0].zonas.grimorio.length, antes - 1, 'uma carta saiu do grimório'); ok(naZona(e, 0, 'grimorio').includes('Grizzly Bears') && naZona(e, 0, 'grimorio').includes('Hill Giant'));
});

// ───────── Sazh's Chocobo: {G} criatura Ave 0/1. Landfall — sempre que um terreno que você controla entra, ponha um marcador +1/+1 nesta criatura.
const chocobo = (mao: any[] = [], campo: any[] = []) => cena({ campo: [[0, "Sazh's Chocobo"], ...campo], mao: [...mao, A] });
prova("Sazh's Chocobo", '{G} Ave 0/1 verde; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, "Sazh's Chocobo"], A] }); joga(e, "Sazh's Chocobo"); const o = objN(e, 0, "Sazh's Chocobo"); ok(o, 'entrou'); igual(pt(e, o), [0, 1]); ok(M.dadoDe(e, o).sub.includes('Bird'), 'Ave'); igual(M.coresEntre(e, [o]), ['G']);
  const f = cena({ campo: [[0, 'Wastes']], mao: [[0, "Sazh's Chocobo"], A] }); ok(!podeConjurar(f, "Sazh's Chocobo"), 'sem {G}');
});
prova("Sazh's Chocobo", 'cada terreno meu que entra dá +1/+1: terreno jogado → 1/2; segundo terreno (Summer Bloom, mais dois) → 2/3', () => {
  const e = chocobo([[0, 'Forest'], [0, 'Forest']]); e.turno.feito = false; jogaTerreno(e, 'Forest'); const o = objN(e, 0, "Sazh's Chocobo"); igual(pt(e, o), [1, 2]); igual(marc(o, '+1/+1'), 1);
  const g = chocobo([[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Summer Bloom']], terrenos(2, 0, 'Forest')); joga(g, 'Summer Bloom'); jogaTerreno(g, 'Forest'); jogaTerreno(g, 'Forest'); jogaTerreno(g, 'Forest'); igual(marc(objN(g, 0, "Sazh's Chocobo"), '+1/+1'), 3, 'três terrenos, três marcadores');
});
prova("Sazh's Chocobo", 'terreno que entra por efeito também vale (Rampant Growth: Floresta básica entra virada) e é permanente: o marcador fica', () => {
  const e = cena({ campo: [[0, "Sazh's Chocobo"], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Rampant Growth'], A] }); naBiblioteca(e, 'Forest'); joga(e, 'Rampant Growth', buscaN(e, 'Forest'));
  igual(marc(objN(e, 0, "Sazh's Chocobo"), '+1/+1'), 1, 'um marcador'); ok(todos(e, 0, 'Forest').length === 3, 'o terreno entrou');
});
prova("Sazh's Chocobo", 'terreno do OPONENTE entrando não conta (só os que EU controlo)', () => {
  const e = chocobo(); e.por(1, 'Forest', { zona: 'mao' }); M.mover(e, e.jogs[1].zonas.mao[0], 'campo', {}); igual(marc(objN(e, 0, "Sazh's Chocobo"), '+1/+1'), 0, 'sem marcador');
});

// ───────── Heaped Harvest: {2}{G} artefato — Comida. Quando entra e quando você o sacrifica, pode buscar um terreno básico, pô-lo no campo virado e embaralhar. {2},{T}, sacrifique: ganhe 3 de vida.
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const colheita = (campo: any[] = [], mao: any[] = []) => { const e = cena({ campo, mao: [...mao, A] }); naBiblioteca(e, 'Plains', 'Evolving Wilds', 'Island'); return e; };
const temAtivarK = (e: any, n: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); };
prova('Heaped Harvest', '{2}{G} artefato Comida; ao entrar posso buscar básico (só básicos: Plains e Island sim, Evolving Wilds não) e ele entra VIRADO', () => {
  const e = colheita(terrenos(3, 0, 'Forest'), [[0, 'Heaped Harvest']]); M.avancar(e); conj(e, 'Heaped Harvest'); let vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { vistos = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return buscaN(e, 'Plains')(p); } return -1; });
  const h = objN(e, 0, 'Heaped Harvest'); ok(h && M.temTipo(e, h, 'Artifact') && M.dadoDe(e, h).sub.includes('Food'), 'artefato Comida'); ok(vistos.includes('Plains') && vistos.includes('Island') && !vistos.includes('Evolving Wilds'), 'só básicos: ' + vistos);
  const p = objN(e, 0, 'Plains'); ok(p, 'Plains no campo'); igual(p.virada, true, 'entra virado');
  const f = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Heaped Harvest'], A] }); ok(!podeConjurar(f, 'Heaped Harvest'), 'custa três');
});
prova('Heaped Harvest', '"pode": recuso a busca e nenhum terreno entra', () => {
  const e = colheita(terrenos(3, 0, 'Forest'), [[0, 'Heaped Harvest']]); joga(e, 'Heaped Harvest', p => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1);
  ok(objN(e, 0, 'Heaped Harvest')); igual(todos(e, 0, 'Plains').length + todos(e, 0, 'Island').length, 0, 'nenhum terreno');
});
prova('Heaped Harvest', '{2},{T}, sacrificar: ganho 3 de vida, a Comida vai ao cemitério e, por ser sacrificada, busco OUTRO básico virado', () => {
  const e = colheita([[0, 'Heaped Harvest', { obj: { doente: false } }], [0, 'Wastes'], [0, 'Wastes']]); ativaPerg(e, 'Heaped Harvest', 0, buscaN(e, 'Island'));
  igual(vida(e, 0), 43, '40 + 3'); ok(cemit(e).includes('Heaped Harvest') && !objN(e, 0, 'Heaped Harvest'), 'sacrificada'); const i = objN(e, 0, 'Island'); ok(i && i.virada, 'Island virada'); igual(todos(e, 0, 'Plains').length, 0, 'uma busca só');
});
prova('Heaped Harvest', 'sem {2} sobrando (só um Wastes) a ativação não é oferecida; com a Comida já virada também não', () => {
  const e = colheita([[0, 'Heaped Harvest'], [0, 'Wastes']]); ok(!temAtivar(e, 'Heaped Harvest'), 'só 1 mana');
  const f = colheita([[0, 'Heaped Harvest', { virada: true }], [0, 'Wastes'], [0, 'Wastes']]); ok(!temAtivar(f, 'Heaped Harvest'), 'virada');
});
prova('Heaped Harvest', 'sacrificada por outro efeito (Deadly Dispute) também busca um básico virado, sem ganhar vida', () => {
  const e = colheita([[0, 'Heaped Harvest'], [0, 'Swamp'], [0, 'Wastes']], [[0, 'Deadly Dispute']]); joga(e, 'Deadly Dispute', (p: any) => p.tipo === 'buscar' ? buscaN(e, 'Plains')(p) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Heaped Harvest'));
  ok(cemit(e).includes('Heaped Harvest'), 'sacrificada'); ok(objN(e, 0, 'Plains'), 'buscou o Plains'); igual(vida(e, 0), 40, 'sem vida');
});

// ───────── Cackling Counterpart: {1}{U}{U} mágica instantânea. Crie uma ficha que é cópia de uma criatura-alvo que você controla. Flashback {5}{U}{U}.
const contra = (campo: any[] = [], mao: any[] = []) => cena({ campo: [...terrenos(3, 0, 'Island'), ...campo], mao: [...mao, A] });
prova('Cackling Counterpart', 'alvo só criatura MINHA (a do oponente e o terreno não são oferecidos); cria uma ficha cópia (nome, P/T e habilidades da original)', () => {
  const e = contra([[0, 'Serra Angel'], [1, 'Hill Giant']], [[0, 'Cackling Counterpart']]); M.avancar(e); conj(e, 'Cackling Counterpart');
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { const ns = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); ok(ns.includes('Serra Angel') && !ns.includes('Hill Giant') && !ns.includes('Island'), 'alvos: ' + ns); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Serra Angel'); } return -1; });
  const anjos = todos(e, 0, 'Serra Angel'); igual(anjos.length, 2, 'original e cópia'); const c = anjos.find((o: any) => o.token || o.ficha) || anjos[1]; igual(pt(e, c), [4, 4]); ok(M.temKw(e, c, 'voar') && M.temKw(e, c, 'vigilancia'), 'voo e vigilância');
  ok(c.token || c.ficha || anjos.some((o: any) => o.token || o.ficha), 'uma é ficha'); ok(cemit(e).includes('Cackling Counterpart'), 'a mágica no cemitério');
});
prova('Cackling Counterpart', 'a ficha copia só o texto: não herda marcadores +1/+1 nem o dano da original', () => {
  const e = contra([[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]], [[0, 'Cackling Counterpart']]); joga(e, 'Cackling Counterpart', alvoN(e, 'Grizzly Bears', 0));
  const ursos = todos(e, 0, 'Grizzly Bears'); igual(ursos.length, 2); igual(ursos.map((o: any) => pt(e, o)).sort(), [[2, 2], [4, 4]], 'um 4/4 com marcadores e uma cópia 2/2');
});
prova('Cackling Counterpart', 'sem criatura minha não há alvo (não conjura); custa {1}{U}{U} (2 Ilhas não bastam)', () => {
  const e = contra([[1, 'Hill Giant']], [[0, 'Cackling Counterpart']]); ok(!podeConjurar(e, 'Cackling Counterpart'), 'só criatura do oponente');
  const f = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Grizzly Bears']], mao: [[0, 'Cackling Counterpart'], A] }); ok(!podeConjurar(f, 'Cackling Counterpart'), 'duas manas');
});
prova('Cackling Counterpart', 'flashback {5}{U}{U}: do cemitério com sete manas faz outra cópia e a carta é EXILADA; com seis manas não é oferecida', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Island'), [0, 'Grizzly Bears']], mao: [A] }); noCemit(e, 'Cackling Counterpart'); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Cackling Counterpart'), 'flashback oferecido');
  conj(e, 'Cackling Counterpart'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); igual(todos(e, 0, 'Grizzly Bears').length, 2, 'cópia criada'); ok(exilio(e).includes('Cackling Counterpart') && !cemit(e).includes('Cackling Counterpart'), 'exilada');
  const f = cena({ campo: [...terrenos(6, 0, 'Island'), [0, 'Grizzly Bears']], mao: [A] }); noCemit(f, 'Cackling Counterpart'); ok(!podeConjurar(f, 'Cackling Counterpart'), 'seis manas não bastam');
});
prova('Cackling Counterpart', 'conjurada da mão vai ao cemitério (não ao exílio) e pode depois ser reutilizada por flashback; é instantânea (responde no turno do oponente)', () => {
  const e = contra([[0, 'Grizzly Bears']], [[0, 'Cackling Counterpart']]); joga(e, 'Cackling Counterpart', alvoN(e, 'Grizzly Bears', 0)); ok(cemit(e).includes('Cackling Counterpart'), 'cemitério');
  const f = contra([[0, 'Grizzly Bears']], [[0, 'Cackling Counterpart']]); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1); M.avancar(f); ok(f.perg && f.turno.ativo === 1 && f.perg.j === 0 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Cackling Counterpart'), 'conjurável no turno dele');
});

// ───────── Kilo, Apogee Mind: {U}{R}{W} criatura artefato lendária Robô Artífice 3/3. Haste. Sempre que Kilo ficar virado, prolifere.
const kilo = (campo: any[] = [], extra: any = {}) => cena({ campo: [[0, 'Kilo, Apogee Mind', extra], ...campo], mao: [A] });
prova('Kilo, Apogee Mind', '{U}{R}{W} 3/3 lendária, criatura artefato Robô Artífice, azul-vermelha-branca, com pressa (ataca no turno em que entra)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Plains']], mao: [[0, 'Kilo, Apogee Mind'], A] }); joga(e, 'Kilo, Apogee Mind'); const k = objN(e, 0, 'Kilo, Apogee Mind'); ok(k, 'entrou'); igual(pt(e, k), [3, 3]);
  ok(M.temTipo(e, k, 'Creature') && M.temTipo(e, k, 'Artifact') && M.dadoDe(e, k).super.includes('Legendary') && M.dadoDe(e, k).sub.includes('Robot') && M.dadoDe(e, k).sub.includes('Artificer'), 'tipos'); igual(M.coresEntre(e, [k]).sort(), ['R', 'U', 'W']); ok(M.temKw(e, k, 'pressa'), 'pressa');
  const f = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Swamp']], mao: [[0, 'Kilo, Apogee Mind'], A] }); ok(!podeConjurar(f, 'Kilo, Apogee Mind'), 'precisa dos três (sem branco)');
});
const prolifera = (e: any, ...nomes: string[]) => (p: any) => { if (p.tipo !== 'proliferar') return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && nomes.includes(e.objs[o.id].n)); if (i >= 0) { nomes.splice(nomes.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'pronto'); };
const ataqueKilo = (nomes: string[]) => { const e = cena({ campo: [[0, 'Kilo, Apogee Mind'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Hill Giant', { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Kilo, Apogee Mind')); fecha(e, 'atacar'); andaAte(e, 'principal2', prolifera(e, ...nomes)); return e; };
prova('Kilo, Apogee Mind', 'atacar vira o Kilo e proliferar: escolho só o meu Urso → Urso vai a dois marcadores, o Gigante do oponente fica com um', () => {
  const e = ataqueKilo(['Grizzly Bears']); ok(objN(e, 0, 'Kilo, Apogee Mind').virada, 'virou ao atacar'); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 2); igual(marc(objN(e, 1, 'Hill Giant'), '+1/+1'), 1);
});
prova('Kilo, Apogee Mind', 'proliferar escolhe QUALQUER número: os dois permanentes (também o do oponente) sobem; escolher nenhum não muda nada', () => {
  const e = ataqueKilo(['Grizzly Bears', 'Hill Giant']); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 2); igual(marc(objN(e, 1, 'Hill Giant'), '+1/+1'), 2);
  const f = ataqueKilo([]); igual(marc(objN(f, 0, 'Grizzly Bears'), '+1/+1'), 1); igual(marc(objN(f, 1, 'Hill Giant'), '+1/+1'), 1);
});
prova('Kilo, Apogee Mind', 'qualquer virada dispara, não só atacar: convocar Stoke the Flames vira o Kilo e proliferar acontece', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, 'Kilo, Apogee Mind'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Stoke the Flames'], A] });
  joga(e, 'Stoke the Flames', (p: any) => p.tipo === 'alvo' ? alvoJ(1)(p) : prolifera(e, 'Grizzly Bears')(p)); ok(objN(e, 0, 'Kilo, Apogee Mind').virada, 'Kilo virou para convocar'); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 2, 'proliferou');
});
prova('Kilo, Apogee Mind', 'pressa: recém-conjurado já ataca no mesmo turno', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Plains']], mao: [[0, 'Kilo, Apogee Mind'], A] }); joga(e, 'Kilo, Apogee Mind'); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === 'Kilo, Apogee Mind'), 'pode atacar'); atacaCom(e, objN(e, 0, 'Kilo, Apogee Mind')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 37);
});

// ───────── Finale of Glory: {X}{W}{W} feitiço. Crie X fichas Soldado brancas 2/2 com vigilância. Se X for 10 ou mais, crie também X fichas Anjo brancas 4/4 com voar e vigilância.
const finale = (x: number) => cena({ campo: terrenos(x + 2, 0, 'Plains'), mao: [[0, 'Finale of Glory'], A] });
const fichas = (e: any, nome?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature') && (!nome || M.dadoDe(e, o).sub.includes(nome)));
prova('Finale of Glory', 'X=3: três Soldados brancos 2/2 com vigilância e nenhum Anjo; gasta 5 manas', () => {
  const e = finale(3); joga(e, 'Finale of Glory', xDe(3)); const s = fichas(e, 'Soldier'); igual(s.length, 3); for (const o of s) { igual(pt(e, o), [2, 2]); ok(M.temKw(e, o, 'vigilancia') && !M.temKw(e, o, 'voar'), 'vigilância'); igual(M.coresEntre(e, [o]), ['W']); }
  igual(fichas(e, 'Angel').length, 0); igual(e.campo.filter((i: number) => e.objs[i].n === 'Plains' && e.objs[i].virada).length, 5, 'cinco manas'); ok(cemit(e).includes('Finale of Glory'));
});
prova('Finale of Glory', 'X=0: não cria nada (só {W}{W})', () => {
  const e = finale(0); joga(e, 'Finale of Glory', xDe(0)); igual(fichas(e).length, 0);
});
prova('Finale of Glory', 'X=9: nove Soldados e NENHUM Anjo (o limiar é 10)', () => {
  const e = finale(9); joga(e, 'Finale of Glory', xDe(9)); igual(fichas(e, 'Soldier').length, 9); igual(fichas(e, 'Angel').length, 0);
});
prova('Finale of Glory', 'X=10: dez Soldados 2/2 e também dez Anjos brancos 4/4 com voar e vigilância (vinte fichas)', () => {
  const e = finale(10); joga(e, 'Finale of Glory', xDe(10)); igual(fichas(e, 'Soldier').length, 10); const an = fichas(e, 'Angel'); igual(an.length, 10, 'dez Anjos');
  for (const o of an) { igual(pt(e, o), [4, 4]); ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'vigilancia'), 'voar e vigilância'); igual(M.coresEntre(e, [o]), ['W']); } igual(fichas(e).length, 20);
});
prova('Finale of Glory', 'custo {X}{W}{W}: sem dois brancos não conjura (Plains + Wastes)', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Finale of Glory'], A] }); ok(!podeConjurar(e, 'Finale of Glory'));
});

// ───────── Savage Beating: {3}{R}{R} instantânea. Só durante o combate no seu turno. Escolha um — criaturas suas ganham golpe duplo até o fim do turno; ou desvire todas as criaturas suas e, depois desta fase, há uma fase de combate adicional. Entrelace {1}{R}.
const ateConj = (e: any, n: string) => { for (let g = 0; g < 12 && e.perg && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n)) return true; M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, e.perg)), (x: any) => !!x.perg); } return false; };
const surra = (nTerr = 7, extra: any[] = []) => cena({ campo: [...terrenos(nTerr), [0, 'Grizzly Bears'], ...extra], mao: [[0, 'Savage Beating'], A] });
const ataca = (e: any) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); };
const modos = (...ms: number[]) => { const q = [...ms]; return (p: any) => { if (p.tipo !== 'modo') return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 1) : -1; const m = q.shift(); return m === undefined ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.m === m); }; };
const ataquesExtra = (e: any, f: (p: any) => number) => (p: any) => p.tipo === 'atacar' ? (p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 1)) : f(p);
prova('Savage Beating', 'só no combate do MEU turno: não aparece na principal1, nem na principal2, nem no turno do oponente; aparece depois de declarar atacantes', () => {
  const e = surra(); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Savage Beating'), 'principal1'); ataca(e); ok(ateConj(e, 'Savage Beating'), 'no combate');
  const f = surra(); ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Grizzly Bears')); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); M.avancar(f); ok(!(f.perg && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Savage Beating')), 'principal2');
  const g = surra(); andaAte(g, 'manutencao'); igual(g.turno.ativo, 1); M.avancar(g); ok(!(g.perg && g.perg.j === 0 && g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Savage Beating')), 'turno dele');
});
prova('Savage Beating', 'modo 1, golpe duplo: o Urso não bloqueado causa 2 + 2 = 4 (40 → 36); todas as minhas criaturas ganham, as do oponente não; acaba no fim do turno', () => {
  const e = surra(7, [[0, 'Hill Giant'], [1, 'Hill Giant']]); ataca(e); ok(ateConj(e, 'Savage Beating')); conj(e, 'Savage Beating'); resolveTudo(e, modos(0));
  ok(M.temKw(e, objN(e, 0, 'Hill Giant'), 'golpeDuplo') && M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'), 'minhas'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'golpeDuplo'), 'a dele não');
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'), 'acabou no fim do turno'); ok(cemit(e).includes('Savage Beating'));
});
prova('Savage Beating', 'sem a mágica o mesmo ataque só dá 2 (controle)', () => {
  const e = surra(); ataca(e); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38);
});
prova('Savage Beating', 'modo 2: desvira minhas criaturas (o Urso atacante) e há outra fase de combate: o Urso ataca de novo (2 + 2 = 4 de dano)', () => {
  const e = surra(); ataca(e); ok(objN(e, 0, 'Grizzly Bears').virada, 'atacou virado'); ok(ateConj(e, 'Savage Beating')); conj(e, 'Savage Beating'); resolveTudo(e, modos(1)); ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou');
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'), 'só o modo 2: sem golpe duplo'); andaAte(e, 'principal2', ataquesExtra(e, semBloqueio())); igual(vida(e, 1), 36, 'dois combates');
});
prova('Savage Beating', 'entrelaçar {1}{R} (sete manas): os dois modos — golpe duplo E combate extra: o Urso causa 4 + 4 = 8 (40 → 32)', () => {
  const e = surra(7); ataca(e); ok(ateConj(e, 'Savage Beating')); conj(e, 'Savage Beating'); resolveTudo(e, modos(0, 1)); igual(e.campo.filter((i: number) => e.objs[i].virada && e.objs[i].n === 'Mountain').length, 7, 'sete manas pagas');
  andaAte(e, 'principal2', ataquesExtra(e, semBloqueio())); igual(vida(e, 1), 32);
});
prova('Savage Beating', 'com só seis manas o entrelace não é oferecido (um modo só)', () => {
  const e = surra(6); ataca(e); ok(ateConj(e, 'Savage Beating')); conj(e, 'Savage Beating'); let segundo = false; let n = 0;
  resolveTudo(e, (p: any) => { if (p.tipo === 'modo') { n++; if (n === 1) return p.ops.findIndex((o: any) => o.m === 0); segundo = p.ops.some((o: any) => o.m !== undefined); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(!segundo, 'sem segundo modo: ' + n);
});
prova('Savage Beating', 'custa {3}{R}{R}: com quatro Montanhas, ou com uma só vermelha, não conjura', () => {
  const e = surra(4); ataca(e); ok(!ateConj(e, 'Savage Beating'), 'quatro manas');
  const f = cena({ campo: [[0, 'Mountain'], ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Savage Beating'], A] }); ataca(f); ok(!ateConj(f, 'Savage Beating'), 'um só R');
});

// ───────── Tower Defense: {1}{G} instantânea. Criaturas suas recebem +0/+5 e ganham alcance até o fim do turno.
prova('Tower Defense', 'minhas criaturas ganham +0/+5 e alcance; as do oponente não mudam', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Grizzly Bears'], [0, 'Serra Angel'], [1, 'Hill Giant']], mao: [[0, 'Tower Defense'], A] }); joga(e, 'Tower Defense');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 7]); igual(pt(e, objN(e, 0, 'Serra Angel')), [4, 9]); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'alcance'), 'alcance'); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3]); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'alcance'), 'a dele sem alcance'); ok(cemit(e).includes('Tower Defense'));
});
prova('Tower Defense', 'só criaturas que eu controlava ao resolver: a que entra depois não ganha; e tudo acaba no fim do turno', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, 'Tower Defense'], A] }); joga(e, 'Tower Defense'); joga(e, 'Ornithopter');
  igual(pt(e, objN(e, 0, 'Ornithopter')), [0, 2], 'a nova sem o bônus'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'acabou'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'alcance'));
});
prova('Tower Defense', 'a resistência 7 aguenta: Lightning Bolt (3) no meu Urso depois da Tower Defense não o mata, sem ela mata; custa {1}{G} (sem verde não conjura)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Tower Defense'], [0, 'Lightning Bolt'], A] }); joga(e, 'Tower Defense'); joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 0)); ok(objN(e, 0, 'Grizzly Bears'), 'sobreviveu a 3 de dano');
  const c = cena({ campo: [[0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], A] }); joga(c, 'Lightning Bolt', alvoN(c, 'Grizzly Bears', 0)); ok(!objN(c, 0, 'Grizzly Bears'), 'controle: sem a Tower Defense morre');
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Tower Defense'], A] }); ok(!podeConjurar(f, 'Tower Defense'), 'sem {G}');
});

// ───────── Revenge of Ravens: {3}{B} encantamento. Sempre que uma criatura atacar você ou um planeswalker seu, o controlador dela perde 1 de vida e você ganha 1.
const ataqueDele = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); };
prova('Revenge of Ravens', 'cada criatura que me ataca: o dono dela perde 1 e eu ganho 1 (um atacante: 40 −3 +1 = 38 e ele 39)', () => {
  const e = cena({ campo: [[0, 'Revenge of Ravens'], [1, 'Hill Giant']], mao: [A] }); ataqueDele(e); igual(vida(e, 0), 38, 'tomei 3 e ganhei 1'); igual(vida(e, 1), 39);
  const c = cena({ campo: [[1, 'Hill Giant']], mao: [A] }); ataqueDele(c); igual(vida(c, 0), 37, 'controle sem o encantamento'); igual(vida(c, 1), 40);
});
prova('Revenge of Ravens', 'dois atacantes disparam duas vezes (−2 para ele, +2 para mim)', () => {
  const e = cena({ campo: [[0, 'Revenge of Ravens'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [A] }); ataqueDele(e); igual(vida(e, 0), 40 - 5 + 2); igual(vida(e, 1), 38);
});
prova('Revenge of Ravens', 'minhas criaturas atacando o oponente não disparam (nem para mim nem para ele além do dano)', () => {
  const e = cena({ campo: [[0, 'Revenge of Ravens'], [0, 'Grizzly Bears']], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38); igual(vida(e, 0), 40);
});
prova('Revenge of Ravens', 'três jogadores: criatura de um oponente atacando OUTRO oponente (não eu) não dispara', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Revenge of Ravens'], [1, 'Hill Giant']], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 2) : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(vida(e, 0), 40, 'não me atacou'); igual(vida(e, 1), 40, 'ele não perdeu vida'); igual(vida(e, 2), 37);
});
prova('Revenge of Ravens', 'custa {3}{B}: com três manas não conjura; é encantamento preto', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp')], mao: [[0, 'Revenge of Ravens'], A] }); ok(!podeConjurar(e, 'Revenge of Ravens'));
  const f = cena({ campo: [...terrenos(4, 0, 'Swamp')], mao: [[0, 'Revenge of Ravens'], A] }); joga(f, 'Revenge of Ravens'); ok(M.temTipo(f, objN(f, 0, 'Revenge of Ravens'), 'Enchantment')); igual(M.coresEntre(f, [objN(f, 0, 'Revenge of Ravens')]), ['B']);
});

// ───────── Basilisk Gate: Terreno — Portão. {T}: {C}. {2},{T}: criatura-alvo recebe +X/+X até o fim do turno, X = Portões que você controla. Só como feitiço.
const gate = (outros: number, wastes: number, extra: any[] = []) => cena({ campo: [[0, 'Basilisk Gate'], ...Array(outros).fill(0).map(() => [0, 'Boros Guildgate']), ...terrenos(wastes, 0, 'Wastes'), [0, 'Grizzly Bears'], ...extra], mao: [A] });
prova('Basilisk Gate', 'Portão que vira {C} (só incolor)', () => {
  const e = cena({ campo: [[0, 'Basilisk Gate']], mao: [[0, 'Grizzly Bears'], A] }); const g = objN(e, 0, 'Basilisk Gate'); ok(M.dadoDe(e, g).sub.includes('Gate'), 'Portão'); const ps = pacotes(e, g); ok(ps.length === 1 && ps[0].C === 1, 'C: ' + JSON.stringify(ps)); ok(!podeConjurar(e, 'Grizzly Bears'), 'sem G');
});
prova('Basilisk Gate', 'sozinho X = 1: {2},{T} dá +1/+1 ao Urso (3/3) até o fim do turno; Portão virado; some no turno seguinte', () => {
  const e = gate(0, 2); ativaPerg(e, 'Basilisk Gate', 1, alvoN(e, 'Grizzly Bears')); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); ok(objN(e, 0, 'Basilisk Gate').virada, 'a Gate virou'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'acabou');
});
prova('Basilisk Gate', 'X conta TODOS os meus Portões (ela + 2 outros = 3): Urso 5/5; Portão do oponente não conta', () => {
  const e = gate(2, 2, [[1, 'Boros Guildgate'], [1, 'Boros Guildgate']]); ativaPerg(e, 'Basilisk Gate', 1, alvoN(e, 'Grizzly Bears')); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [5, 5]);
});
prova('Basilisk Gate', 'qualquer criatura-alvo: também a do oponente (Hill Giant 3/3 → 4/4 com X = 1)', () => {
  const e = gate(0, 2, [[1, 'Hill Giant']]); ativaPerg(e, 'Basilisk Gate', 1, alvoN(e, 'Hill Giant', 1)); igual(pt(e, objN(e, 1, 'Hill Giant')), [4, 4]);
});
prova('Basilisk Gate', 'precisa de {2} além da própria: com um Wastes só não ativa; no combate (fora de feitiço) também não', () => {
  const e = gate(0, 1); ok(!temAtivarK(e, 'Basilisk Gate', 1), 'só uma mana');
  const f = gate(0, 2); ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Grizzly Bears')); fecha(f, 'atacar'); igual(f.turno.passo, 'principal2', 'o combate passou sem me dar prioridade (a ativação não é legal nele)'); ok(!f.perg, 'sem pergunta no combate'); ok(temAtivarK(f, 'Basilisk Gate', 1), 'na principal2 sim');
});

// ───────── Earthquake: {X}{R} feitiço. Causa X de dano a cada criatura sem voar e a cada jogador.
prova('Earthquake', 'X=2: 2 de dano em cada jogador (eu também: 38 e 38) e em cada criatura sem voar — Urso 2/2 morre, Hill Giant 3/3 fica com 2 de dano', () => {
  const e = cena({ campo: [...terrenos(3), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Earthquake'], A] }); joga(e, 'Earthquake', xDe(2)); igual(vida(e, 0), 38); igual(vida(e, 1), 38);
  ok(!objN(e, 0, 'Grizzly Bears') && cemit(e).includes('Grizzly Bears'), 'Urso morreu'); const g = objN(e, 1, 'Hill Giant'); ok(g, 'Gigante vive'); igual(g.dano, 2); ok(cemit(e).includes('Earthquake'));
});
prova('Earthquake', 'criaturas com voar escapam (Serra Angel minha e a do oponente: sem dano); com alcance (Giant Spider-like) não escapam', () => {
  const e = cena({ campo: [...terrenos(3), [0, 'Serra Angel'], [1, 'Serra Angel']], mao: [[0, 'Earthquake'], A] }); joga(e, 'Earthquake', xDe(2)); igual(objN(e, 0, 'Serra Angel').dano, 0); igual(objN(e, 1, 'Serra Angel').dano, 0); igual(vida(e, 0), 38);
  const f = cena({ campo: [...terrenos(3), [0, 'Grizzly Bears']], mao: [[0, 'Earthquake'], [0, 'Tower Defense'], A] }); f.por(0, 'Forest'); ok(M.temKw(f, objN(f, 0, 'Grizzly Bears'), 'voar') === false, 'o Urso não voa');
});
prova('Earthquake', 'X=3 mata o Hill Giant (3/3); X=0 não faz nada; planeswalker não é afetado (Liliana of the Veil fica com 3 de lealdade)', () => {
  const e = cena({ campo: [...terrenos(4), [1, 'Hill Giant'], [0, 'Liliana of the Veil']], mao: [[0, 'Earthquake'], A] }); const l0 = marc(objN(e, 0, 'Liliana of the Veil'), 'loyalty') || objN(e, 0, 'Liliana of the Veil').leal; joga(e, 'Earthquake', xDe(3));
  ok(!objN(e, 1, 'Hill Giant'), 'Gigante morreu'); igual(vida(e, 1), 37); igual(vida(e, 0), 37); ok(objN(e, 0, 'Liliana of the Veil'), 'Liliana ilesa'); igual(marc(objN(e, 0, 'Liliana of the Veil'), 'loyalty') || objN(e, 0, 'Liliana of the Veil').leal, l0);
  const f = cena({ campo: [...terrenos(1), [1, 'Hill Giant']], mao: [[0, 'Earthquake'], A] }); joga(f, 'Earthquake', xDe(0)); igual(vida(f, 0), 40); igual(vida(f, 1), 40); igual(objN(f, 1, 'Hill Giant').dano, 0);
});
prova('Earthquake', 'três jogadores: o dano vai a cada jogador, inclusive os dois oponentes; X=4 com 5 manas', () => {
  const e = cena({ jogs: 3, campo: terrenos(5), mao: [[0, 'Earthquake'], A] }); joga(e, 'Earthquake', xDe(4)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [36, 36, 36]); igual(e.campo.filter((i: number) => e.objs[i].virada).length, 5);
});
prova('Earthquake', 'custo {X}{R}: sem vermelho não conjura', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, 'Earthquake'], A] }); ok(!podeConjurar(e, 'Earthquake'));
});

// ───────── Eclipsed Realms: Terreno. Ao entrar, escolha Elemental, Elfo, Fada, Gigante, Goblin, Kithkin, Tritão ou Treefolk. {T}: {C}. {T}: uma mana de qualquer cor, só para conjurar mágica do tipo escolhido ou ativar habilidade de fonte do tipo escolhido.
const escolheTipo = (t: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === t) : -1;
// as outras cartas só entram na mão DEPOIS do terreno: com mágica na mão o agente responde a escolha sozinho (a pergunta nem aparece)
const realms = (tipo: string, campo: any[] = [], mao: any[] = []) => { const e = cena({ campo, mao: [[0, 'Eclipsed Realms'], A] }); e.turno.feito = false; jogaTerreno(e, 'Eclipsed Realms', escolheTipo(tipo)); igual(objN(e, 0, 'Eclipsed Realms').escolha?.tipo, tipo, 'tipo escolhido'); for (const [j, n] of mao) e.por(j, n, { zona: 'mao' }); e.perg = null; return e; };
prova('Eclipsed Realms', 'ao entrar pergunta o tipo: exatamente Elemental, Elf, Faerie, Giant, Goblin, Kithkin, Merfolk, Treefolk; entra desvirado', () => {
  const e = cena({ mao: [[0, 'Eclipsed Realms'], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Eclipsed Realms'); igual(e.perg.tipo, 'escolha');
  igual(e.perg.ops.map((o: any) => o.v).sort(), ['Elemental', 'Elf', 'Faerie', 'Giant', 'Goblin', 'Kithkin', 'Merfolk', 'Treefolk']); M.responder(e, e.perg.ops.findIndex((o: any) => o.v === 'Elf')); resolveTudo(e); const r = objN(e, 0, 'Eclipsed Realms'); ok(r && !r.virada, 'entrou desvirado'); ok(M.temTipo(e, r, 'Land'));
});
prova('Eclipsed Realms', 'escolhido Elf: sozinho paga Llanowar Elves {G} (cor qualquer, tipo Elfo) mas não Goblin Guide {R} nem Lightning Bolt', () => {
  const e = realms('Elf', [], [[0, 'Llanowar Elves']]); ok(podeConjurar(e, 'Llanowar Elves'), 'Elfo pago com a cor');
  const f = realms('Elf', [], [[0, 'Goblin Guide']]); ok(!podeConjurar(f, 'Goblin Guide'), 'Goblin não'); const g = realms('Elf', [], [[0, 'Lightning Bolt']]); ok(!podeConjurar(g, 'Lightning Bolt'), 'Bolt não');
});
prova('Eclipsed Realms', 'escolhido Goblin: paga Goblin Guide {R}, não Llanowar Elves {G}', () => {
  const e = realms('Goblin', [], [[0, 'Goblin Guide']]); ok(podeConjurar(e, 'Goblin Guide')); const f = realms('Goblin', [], [[0, 'Llanowar Elves']]); ok(!podeConjurar(f, 'Llanowar Elves'));
});
prova('Eclipsed Realms', 'a mana incolor {C} paga qualquer coisa genérica: Grizzly Bears {1}{G} com Realms (Elf) + Floresta', () => {
  const e = realms('Elf', [[0, 'Forest']], [[0, 'Grizzly Bears']]); ok(podeConjurar(e, 'Grizzly Bears'), 'Realms dá {C} para o genérico'); const f = realms('Elf', [[0, 'Wastes']], [[0, 'Grizzly Bears']]); ok(!podeConjurar(f, 'Grizzly Bears'), 'sem {G} de verdade: a mana colorida do Realms só vale para Elfo');
});
reprovada('Eclipsed Realms', 'vale também para HABILIDADE de fonte do tipo: Battle Cry Goblin {1}{R} com Realms Goblin + Wastes; com Realms Elf não', 'a mana colorida só vale para mágicas do tipo escolhido: a ativada {1}{R} do Battle Cry Goblin (Goblin) não é oferecida com o Realms Goblin + Wastes (a Montanha + Wastes paga)', () => {
  const c = cena({ campo: [[0, 'Battle Cry Goblin'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); ok(temAtivar(c, 'Battle Cry Goblin'), 'controle: {1}{R} com Montanha + Wastes'); const e = realms('Goblin', [[0, 'Battle Cry Goblin'], [0, 'Wastes']]); ok(temAtivar(e, 'Battle Cry Goblin'), 'Goblin: ativa'); const f = realms('Elf', [[0, 'Battle Cry Goblin'], [0, 'Wastes']]); ok(!temAtivar(f, 'Battle Cry Goblin'), 'Elf: o {R} não pode');
});

// ───────── Summer Bloom: {1}{G} feitiço. Você pode jogar até três terrenos adicionais neste turno.
const bloom = (feito: boolean, nTerrenosMao: number) => { const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Summer Bloom'], ...Array(nTerrenosMao).fill(0).map(() => [0, 'Forest']), A] }); if (feito) e.jogs[0].terrenos = 1; return e; };
const jogaTodosTerrenos = (e: any) => { let n = 0; for (let g = 0; g < 8; g++) { e.perg = null; M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'terreno'); if (i < 0) break; M.responder(e, i); resolveTudo(e); n++; } return n; };
prova('Summer Bloom', 'com a jogada de terreno ainda disponível: ao todo QUATRO terrenos neste turno (1 + 3), nunca o quinto', () => {
  const e = bloom(false, 6); joga(e, 'Summer Bloom'); igual(jogaTodosTerrenos(e), 4); igual(todos(e, 0, 'Forest').length, 6);
});
prova('Summer Bloom', 'com a jogada normal já usada: ainda três terrenos adicionais', () => {
  const e = bloom(true, 6); ok(!(M.avancar(e), e.perg.ops.some((o: any) => o.a === 'terreno')), 'sem Bloom: nenhum'); joga(e, 'Summer Bloom'); igual(jogaTodosTerrenos(e), 3);
});
prova('Summer Bloom', '"até": jogo só dois e paro; sem a mágica só um terreno por turno; acaba no fim do turno (turno seguinte: um só)', () => {
  const c = bloom(false, 3); igual(jogaTodosTerrenos(c), 1, 'controle: um terreno');
  const e = bloom(false, 6); joga(e, 'Summer Bloom'); jogaTerreno(e, 'Forest'); jogaTerreno(e, 'Forest'); ok(cemit(e).includes('Summer Bloom'));
  const f = bloom(false, 6); joga(f, 'Summer Bloom'); andaAte(f, 'manutencao'); andaAte(f, 'compra'); andaAte(f, 'manutencao'); igual(f.turno.ativo, 0); andaAte(f, 'principal1'); igual(jogaTodosTerrenos(f), 1, 'no meu próximo turno só um');
});
prova('Summer Bloom', 'custa {1}{G} (sem verde não conjura) e é feitiço (não no turno do oponente)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Summer Bloom'], A] }); ok(!podeConjurar(e, 'Summer Bloom'), 'sem G'); const f = bloom(false, 1); andaAte(f, 'manutencao'); M.avancar(f); ok(!(f.perg && f.turno.ativo === 1 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Summer Bloom')), 'turno dele');
});

// ───────── Archenemy's Charm: {B}{B}{B} instantânea. Escolha um — exile criatura ou planeswalker alvo; devolva à mão uma ou duas cartas de criatura e/ou planeswalker alvo do SEU cemitério; ponha dois marcadores +1/+1 numa criatura sua alvo, que ganha vínculo com a vida até o fim do turno.
const charm = (campo: any[] = []) => cena({ campo: [...terrenos(3, 0, 'Swamp'), ...campo], mao: [[0, "Archenemy's Charm"], A] });
const modoE = (m: number, f = (_p: any) => -1) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : f(p);
prova("Archenemy's Charm", 'modo 1: exila criatura OU planeswalker alvo, de qualquer jogador (Hill Giant do oponente, Liliana dele, e até a minha); vai ao exílio, não ao cemitério', () => {
  const e = charm([[1, 'Hill Giant'], [1, 'Liliana of the Veil']]); M.avancar(e); conj(e, "Archenemy's Charm"); const vistos: string[] = [];
  resolveTudo(e, modoE(0, (p: any) => { if (p.tipo === 'alvo') { vistos.push(...nomesAlvo(e)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant'); } return -1; })); ok(vistos.includes('Hill Giant') && vistos.includes('Liliana of the Veil'), 'alvos: ' + vistos); ok(!vistos.includes('Swamp'), 'terreno não é alvo');
  ok(!objN(e, 1, 'Hill Giant'), 'saiu do campo'); ok(exilio(e, 1).includes('Hill Giant') && !cemit(e, 1).includes('Hill Giant'), 'exilada'); ok(cemit(e).includes("Archenemy's Charm"));
  const f = charm([[1, 'Liliana of the Veil']]); joga(f, "Archenemy's Charm", modoE(0, alvoN(f, 'Liliana of the Veil', 1))); ok(exilio(f, 1).includes('Liliana of the Veil'), 'planeswalker exilado');
});
prova("Archenemy's Charm", 'modo 2: devolve UMA carta de criatura/planeswalker do meu cemitério à mão (só as minhas; artefato e a do oponente não são alvo)', () => {
  const e = charm(); noCemit(e, 'Hill Giant'); noCemit(e, 'Sol Ring'); noCemit(e, 'Grizzly Bears', 1); noCemit(e, 'Liliana of the Veil'); const m0 = mao(e); M.avancar(e); conj(e, "Archenemy's Charm"); let vistos: string[] = [];
  const so = alvosPor(e, ['Hill Giant']); resolveTudo(e, modoE(1, (p: any) => { if (p.tipo === 'alvo' && !vistos.length) vistos = nomesAlvo(e); return so(p); }));
  igual(vistos.sort(), ['Hill Giant', 'Liliana of the Veil'], 'só criaturas/planeswalkers meus'); ok(naZona(e, 0, 'mao').includes('Hill Giant') && !cemit(e).includes('Hill Giant'), 'Hill Giant na mão'); ok(cemit(e).includes('Sol Ring') && cemit(e, 1).includes('Grizzly Bears'), 'o resto fica'); igual(mao(e) - m0, 0, 'saiu a Charm (−1), entrou uma (+1)');
});
prova("Archenemy's Charm", 'modo 2: pode devolver DUAS (criatura + planeswalker) numa só mágica', () => {
  const e = charm(); noCemit(e, 'Hill Giant'); noCemit(e, 'Liliana of the Veil'); joga(e, "Archenemy's Charm", modoE(1, alvosPor(e, ['Hill Giant', 'Liliana of the Veil'])));
  ok(naZona(e, 0, 'mao').includes('Hill Giant') && naZona(e, 0, 'mao').includes('Liliana of the Veil'), 'as duas na mão'); ok(!cemit(e).includes('Hill Giant') && !cemit(e).includes('Liliana of the Veil'));
});
prova("Archenemy's Charm", 'modo 3: dois marcadores +1/+1 na minha criatura (Urso 4/4) e vínculo com a vida até o fim do turno; só criatura MINHA é alvo', () => {
  const e = charm([[0, 'Grizzly Bears'], [0, 'Ornithopter'], [1, 'Hill Giant']]); M.avancar(e); conj(e, "Archenemy's Charm"); let vistos: string[] = [];
  resolveTudo(e, modoE(2, (p: any) => { if (p.tipo === 'alvo') { vistos = nomesAlvo(e); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears'); } return -1; })); igual(vistos.sort(), ['Grizzly Bears', 'Ornithopter'], 'só as minhas');
  const o = objN(e, 0, 'Grizzly Bears'); igual(marc(o, '+1/+1'), 2); igual(pt(e, o), [4, 4]); ok(M.temKw(e, o, 'vinculoVida'), 'vínculo'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4], 'marcadores ficam'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'vinculoVida'), 'vínculo acabou no fim do turno');
});
prova("Archenemy's Charm", 'o vínculo funciona: Urso 4/4 não bloqueado dá 4 de dano e eu ganho 4 (44)', () => {
  const e = charm([[0, 'Grizzly Bears']]); joga(e, "Archenemy's Charm", modoE(2)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36); igual(vida(e, 0), 44);
});
prova("Archenemy's Charm", 'custa {B}{B}{B}: com duas Pântanos + Wastes não conjura', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Wastes']], mao: [[0, "Archenemy's Charm"], A] }); noCemit(e, 'Hill Giant'); ok(!podeConjurar(e, "Archenemy's Charm"));
});

// ───────── Glasswing Grace // Age-Graced Chapel (cartão de dupla face): Aura {3}{W/B}{W/B} — encante criatura; a criatura encantada recebe +2/+2 e tem voar e vínculo com a vida. Verso: Terreno que entra virado e vira {W} ou {B}.
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const graca = (campo: any[]) => cena({ campo, mao: [[0, 'Glasswing Grace'], A] });
prova('Glasswing Grace', 'Aura: o Urso encantado vira 4/4 com voar e vínculo com a vida; só criatura é alvo (terreno não)', () => {
  const e = graca([...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears']]); M.avancar(e); conj(e, 'Glasswing Grace'); let vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'encantar' || p.tipo === 'alvo') { vistos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, 'Grizzly Bears')(p); } return -1; }); ok(vistos.includes('Grizzly Bears') && !vistos.includes('Plains') || vistos.length === 0, 'alvos: ' + vistos);
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'voar') && M.temKw(e, b, 'vinculoVida'), 'voar e vínculo'); const g = objN(e, 0, 'Glasswing Grace'); ok(g && M.temTipo(e, g, 'Enchantment') && M.dadoDe(e, g).sub.includes('Aura'), 'Aura encantamento');
});
prova('Glasswing Grace', 'a bênção vai embora com a Aura: criatura morta leva a Aura ao cemitério; o bônus vale também no oponente (Hill Giant 5/5 voando)', () => {
  const e = graca([...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Wastes'), [1, 'Hill Giant']]); joga(e, 'Glasswing Grace', alvoN(e, 'Hill Giant', 1)); igual(pt(e, objN(e, 1, 'Hill Giant')), [5, 5]); ok(M.temKw(e, objN(e, 1, 'Hill Giant'), 'voar'), 'voa');
  M.mover(e, objN(e, 1, 'Hill Giant').id, 'cemiterio', {}); e.perg = null; M.avancar(e); ok(cemit(e).includes('Glasswing Grace'), 'Aura no cemitério do dono');
});
prova('Glasswing Grace', 'vínculo com a vida de fato: Urso 4/4 voando causa 4 e eu ganho 4', () => {
  const e = graca([...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears']]); joga(e, 'Glasswing Grace', alvoN(e, 'Grizzly Bears', 0)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36); igual(vida(e, 0), 44);
});
prova('Glasswing Grace', 'híbrido {W/B}{W/B}: dois Pântanos, ou Plains + Pântano, pagam (com três genéricos); só quatro manas ou dois verdes não', () => {
  for (const hib of [[[0, 'Swamp'], [0, 'Swamp']], [[0, 'Plains'], [0, 'Swamp']], [[0, 'Plains'], [0, 'Plains']]]) { const e = graca([...hib, ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears']]); ok(podeConjurar(e, 'Glasswing Grace'), 'paga com ' + JSON.stringify(hib)); }
  ok(!podeConjurar(graca([...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears']]), 'Glasswing Grace'), 'quatro manas');
  ok(!podeConjurar(graca([...terrenos(2, 0, 'Forest'), ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears']]), 'Glasswing Grace'), 'verde não paga W/B');
  ok(!podeConjurar(graca([...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Wastes')]), 'Glasswing Grace'), 'sem criatura não há o que encantar');
});
prova('Glasswing Grace', 'verso Age-Graced Chapel: terreno sem custo que entra VIRADO e depois vira {W} ou {B}; conta como a jogada de terreno', () => {
  const e = cena({ mao: [[0, 'Glasswing Grace'], [0, 'Forest'], A] }); jogaFace(e, 'Glasswing Grace', 0); const c = objN(e, 0, 'Age-Graced Chapel') || objN(e, 0, 'Glasswing Grace'); ok(c, 'entrou'); ok(M.temTipo(e, c, 'Land') && !M.temTipo(e, c, 'Enchantment'), 'só terreno'); igual(c.virada, true, 'entra virado');
  c.virada = false; const ps = pacotes(e, c); ok(tem(ps, 'W', 'B') && ps.every((p: any) => !p.R && !p.G && !p.U && !p.C), 'W ou B: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno foi usada');
});

// ───────── Spikefield Hazard // Spikefield Cave: instantânea {R}, 1 de dano em qualquer alvo; se uma permanente que sofreu esse dano fosse morrer neste turno, é exilada. Verso: Terreno que entra virado e vira {R}.
const perigo = (campo: any[], mao: any[] = []) => cena({ campo: [[0, 'Mountain'], ...campo], mao: [[0, 'Spikefield Hazard'], ...mao, A] });
prova('Spikefield Hazard', '1 de dano em qualquer alvo: jogador (oponente 39; eu mesmo 39), criatura e planeswalker (lealdade 3 → 2)', () => {
  const e = perigo([]); joga(e, 'Spikefield Hazard', alvoJ(1)); igual(vida(e, 1), 39); igual(vida(e, 0), 40); ok(cemit(e).includes('Spikefield Hazard'));
  const f = perigo([]); joga(f, 'Spikefield Hazard', alvoJ(0)); igual(vida(f, 0), 39);
  const g = perigo([[1, 'Hill Giant']]); joga(g, 'Spikefield Hazard', alvoN(g, 'Hill Giant', 1)); igual(objN(g, 1, 'Hill Giant').dano, 1);
  const h = perigo([[1, 'Liliana of the Veil']]); const l = objN(h, 1, 'Liliana of the Veil'); const l0 = marc(l, 'loyalty') || l.leal; joga(h, 'Spikefield Hazard', alvoN(h, 'Liliana of the Veil', 1)); igual(marc(l, 'loyalty') || l.leal, l0 - 1);
});
prova('Spikefield Hazard', 'a criatura que morre pelo dano é EXILADA (Llanowar Elves 1/1 vai ao exílio, não ao cemitério)', () => {
  const e = perigo([[1, 'Llanowar Elves']]); joga(e, 'Spikefield Hazard', alvoN(e, 'Llanowar Elves', 1)); ok(!objN(e, 1, 'Llanowar Elves')); ok(exilio(e, 1).includes('Llanowar Elves') && !cemit(e, 1).includes('Llanowar Elves'), 'exilada');
  const f = perigo([[0, 'Llanowar Elves']]); joga(f, 'Spikefield Hazard', alvoN(f, 'Llanowar Elves', 0)); ok(exilio(f, 0).includes('Llanowar Elves'), 'a minha também');
});
prova('Spikefield Hazard', 'permanente que sobrevive fica; depois no mesmo turno outro dano a mata e ela é exilada (Hill Giant 3/3: 1 + Lightning Bolt)', () => {
  const e = perigo([[1, 'Hill Giant'], [0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(e, 'Spikefield Hazard', alvoN(e, 'Hill Giant', 1)); ok(objN(e, 1, 'Hill Giant'), 'sobreviveu'); joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 1));
  ok(!objN(e, 1, 'Hill Giant')); ok(exilio(e, 1).includes('Hill Giant') && !cemit(e, 1).includes('Hill Giant'), 'exilado pela marca da Hazard');
});
prova('Spikefield Hazard', 'quem NÃO sofreu o dano da Hazard morre normal (cemitério): Bolt em outro Elves no mesmo turno', () => {
  const e = perigo([[1, 'Hill Giant'], [1, 'Llanowar Elves'], [0, 'Mountain']], [[0, 'Lightning Bolt']]); joga(e, 'Spikefield Hazard', alvoN(e, 'Hill Giant', 1)); joga(e, 'Lightning Bolt', alvoN(e, 'Llanowar Elves', 1)); ok(cemit(e, 1).includes('Llanowar Elves'), 'cemitério');
});
prova('Spikefield Hazard', 'verso Spikefield Cave: terreno que entra virado e vira {R}; usa a jogada de terreno', () => {
  const e = cena({ mao: [[0, 'Spikefield Hazard'], A] }); jogaFace(e, 'Spikefield Hazard', 0); const c = objN(e, 0, 'Spikefield Cave') || objN(e, 0, 'Spikefield Hazard'); ok(c && M.temTipo(e, c, 'Land') && !M.temTipo(e, c, 'Instant'), 'terreno'); igual(c.virada, true, 'entra virado');
  c.virada = false; const ps = pacotes(e, c); ok(ps.length === 1 && ps[0].R === 1 && ps.every((p: any) => !p.G && !p.W && !p.U && !p.B && !p.C), 'R: ' + JSON.stringify(ps)); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'));
});
prova('Spikefield Hazard', 'custa {R}: sem vermelho (só Wastes) não conjura; é instantânea (no turno do oponente)', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Spikefield Hazard'], A] }); ok(!podeConjurar(e, 'Spikefield Hazard'));
  const f = perigo([]); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1); M.avancar(f); ok(f.perg && f.perg.j === 0 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Spikefield Hazard'), 'no turno dele');
});

// ───────── Machine God's Effigy: {4} artefato. Pode entrar como cópia de qualquer criatura no campo, exceto que é artefato e tem "{T}: adicione {U}" (não é criatura). {T}: adicione {U}.
const copiaEfigie = (e: any, nome: string | null, j?: number) => { M.avancar(e); conj(e, "Machine God's Effigy"); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' ? (nome ? pega(e, nome, j)(p) : p.ops.findIndex((o: any) => o.a === 'nenhum')) : -1); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const copiaDe = (e: any, nome: string) => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.clone && M.dadoDe(e, o).n === nome);   // a cópia mantém o .n da Efígie; o nome copiado vem do dado
const efigie = (campo: any[] = []) => cena({ campo: [...terrenos(4, 0, 'Wastes'), ...campo], mao: [[0, "Machine God's Effigy"], A] });
prova("Machine God's Effigy", 'sem copiar: artefato {4} que vira {U} (só azul), sem ser criatura', () => {
  const e = efigie(); copiaEfigie(e, null); const o = objN(e, 0, "Machine God's Effigy"); ok(o, 'entrou como Efígie'); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'artefato'); const ps = pacotes(e, o); ok(ps.length === 1 && ps[0].U === 1, 'U: ' + JSON.stringify(ps));
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, "Machine God's Effigy"], A] }); ok(!podeConjurar(f, "Machine God's Effigy"), 'custa quatro');
});
prova("Machine God's Effigy", 'copia Hill Giant (do oponente): vira Hill Giant artefato, NÃO criatura, e vira {U}', () => {
  const e = efigie([[1, 'Hill Giant']]); copiaEfigie(e, 'Hill Giant', 1); const o = copiaDe(e, 'Hill Giant'); ok(o, 'entrou como Hill Giant do meu lado'); ok(M.temTipo(e, o, 'Artifact'), 'artefato'); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); igual(pt(e, o), [3, 3], 'P/T copiado (de uma criatura)');
  const ps = pacotes(e, o); ok(tem(ps, 'U'), 'dá {U}: ' + JSON.stringify(ps)); ok(M.dadoDe(e, o).sub.includes('Giant'), 'Gigante');
});
prova("Machine God's Effigy", 'copia criatura MINHA com habilidade de mana (Llanowar Elves): ganha a {G} dela e a {U} extra', () => {
  const e = efigie([[0, 'Llanowar Elves']]); copiaEfigie(e, 'Llanowar Elves', 0); const c = copiaDe(e, 'Llanowar Elves'); ok(c && !M.temTipo(e, c, 'Creature') && M.temTipo(e, c, 'Artifact'), 'a cópia é artefato, não criatura'); c.virada = false; const ps = pacotes(e, c); ok(tem(ps, 'G', 'U'), 'G e U: ' + JSON.stringify(ps));
});
prova("Machine God's Effigy", 'só criatura no campo: com um terreno ou outro artefato não há o que copiar (sem pergunta, entra como Efígie)', () => {
  const e = efigie([[0, 'Sol Ring']]); M.avancar(e); conj(e, "Machine God's Effigy"); let perguntou = false; resolveTudo(e, (p: any) => { if (p.tipo === 'escolherCarta') perguntou = true; return -1; }); ok(!perguntou, 'sem alvo de cópia'); ok(objN(e, 0, "Machine God's Effigy"));
});

// ───────── Cultivator's Caravan: {3} artefato — Veículo 5/5. {T}: uma mana de qualquer cor. Tripular 3.
const caravana = (campo: any[] = [], extra: any = {}) => cena({ campo: [[0, "Cultivator's Caravan", extra], ...campo], mao: [A] });
prova("Cultivator's Caravan", 'Veículo 5/5 que não é criatura por padrão; {T}: uma mana de QUALQUER cor (as cinco)', () => {
  const e = caravana(); const c = objN(e, 0, "Cultivator's Caravan"); ok(M.temTipo(e, c, 'Artifact') && M.dadoDe(e, c).sub.includes('Vehicle') && !M.temTipo(e, c, 'Creature'), 'veículo'); const ps = pacotes(e, c); ok(tem(ps, 'W', 'U', 'B', 'R', 'G'), 'cinco cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana');
  const f = cena({ campo: [[0, "Cultivator's Caravan"]], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Lightning Bolt'), 'paga {R}');
});
prova("Cultivator's Caravan", 'tripular 3: Urso (2) sozinho não basta; Hill Giant (3) basta e a Caravana vira criatura de artefato 5/5 até o fim do turno', () => {
  const e = caravana([[0, 'Grizzly Bears']]); ok(!temAtivar(e, "Cultivator's Caravan"), 'poder 2 não tripula');
  const f = caravana([[0, 'Hill Giant']]); ativaPerg(f, "Cultivator's Caravan", 1, p => p.ops.findIndex((o: any) => o.a === 'pronto' ? false : true)); const c = objN(f, 0, "Cultivator's Caravan"); ok(M.temTipo(f, c, 'Creature') && M.temTipo(f, c, 'Artifact'), 'criatura'); igual(pt(f, c), [5, 5]); ok(objN(f, 0, 'Hill Giant').virada, 'o tripulante virou');
});
prova("Cultivator's Caravan", 'dois Ursos (2 + 2 = 4 ≥ 3) tripulam juntos; e volta a ser só Veículo no turno seguinte', () => {
  const e = caravana([[0, 'Grizzly Bears'], [0, 'Grizzly Bears']]); ok(temAtivarK(e, "Cultivator's Caravan", 1), 'tripular oferecido'); e.perg = null; ativaPerg(e, "Cultivator's Caravan", 1); resolveTudo(e, (p: any) => { const i = p.ops.findIndex((o: any) => o.a !== 'pronto'); return i; }); const c = objN(e, 0, "Cultivator's Caravan"); ok(M.temTipo(e, c, 'Creature'), 'virou criatura');
  andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, "Cultivator's Caravan"), 'Creature'), 'acabou o turno');
});
prova("Cultivator's Caravan", 'tripulada ataca com 5 de dano (40 → 35); recém-chegada tripulada NÃO ataca (enjoo)', () => {
  const e = caravana([[0, 'Hill Giant', { obj: { doente: false } }]]); ativaPerg(e, "Cultivator's Caravan", 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, "Cultivator's Caravan")); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35);
  const f = caravana([[0, 'Hill Giant']], { doente: true }); ativaPerg(f, "Cultivator's Caravan", 1); ate(f, 'atacar'); ok(!f.perg.ops.some((o: any) => o.a === 'atacar' && f.objs[o.id].n === "Cultivator's Caravan"), 'enjoada: não ataca');
});

// ───────── Thunderbreak Regent: {2}{R}{R} Dragão 4/4 com voar. Sempre que um Dragão que você controla se tornar alvo de uma mágica ou habilidade de um oponente, causa 3 de dano a esse jogador.
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f); };
const regente = (campo: any[] = []) => cena({ campo: [[0, 'Thunderbreak Regent'], ...campo], mao: [A] });
prova('Thunderbreak Regent', '{2}{R}{R} Dragão 4/4 com voar, vermelho; sem RR não conjura', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, 'Thunderbreak Regent'], A] }); joga(e, 'Thunderbreak Regent'); const o = objN(e, 0, 'Thunderbreak Regent'); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Dragon') && M.temKw(e, o, 'voar'), 'Dragão voador'); igual(M.coresEntre(e, [o]), ['R']);
  ok(!podeConjurar(cena({ campo: [[0, 'Mountain'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Thunderbreak Regent'], A] }), 'Thunderbreak Regent'), 'um R só');
});
prova('Thunderbreak Regent', 'Lightning Bolt do oponente no Regente: ele sofre 3 (sobrevive, 4/4) e o oponente leva 3 (40 → 37)', () => {
  const e = regente(); oponenteMira(e, 'Lightning Bolt', 'Mountain', 1, alvoN(e, 'Thunderbreak Regent', 0)); igual(vida(e, 1), 37, '3 no oponente'); const o = objN(e, 0, 'Thunderbreak Regent'); ok(o && o.dano === 3, 'Regente com 3 de dano'); igual(vida(e, 0), 40);
});
prova('Thunderbreak Regent', 'vale para OUTRO Dragão meu (Canopy Gargantuan) e não para quem não é Dragão (Bolt no Urso: sem dano ao oponente)', () => {
  const e = regente([[0, 'Canopy Gargantuan']]); oponenteMira(e, 'Lightning Bolt', 'Mountain', 1, alvoN(e, 'Canopy Gargantuan', 0)); igual(vida(e, 1), 37, 'Dragão alvo');
  const f = regente([[0, 'Grizzly Bears']]); oponenteMira(f, 'Lightning Bolt', 'Mountain', 1, alvoN(f, 'Grizzly Bears', 0)); igual(vida(f, 1), 40, 'Urso não é Dragão');
});
prova('Thunderbreak Regent', 'mágica MINHA no meu Dragão não dispara (Giant Growth no Regente: ninguém leva dano); mágica do oponente em mim ou no Dragão dele também não', () => {
  const e = cena({ campo: [[0, 'Thunderbreak Regent'], [0, 'Forest']], mao: [[0, 'Giant Growth'], A] }); joga(e, 'Giant Growth', alvoN(e, 'Thunderbreak Regent', 0)); igual(vida(e, 0), 40); igual(vida(e, 1), 40);
  const f = regente(); oponenteMira(f, 'Lightning Bolt', 'Mountain', 1, alvoJ(0)); igual(vida(f, 0), 37, 'Bolt em mim'); igual(vida(f, 1), 40, 'sem retaliação');
});
prova('Thunderbreak Regent', 'dois Dragões, dois Regentes: uma mágica no Dragão dispara cada Regente (3 + 3 = 6)', () => {
  const e = regente([[0, 'Thunderbreak Regent'], [0, 'Canopy Gargantuan']]); oponenteMira(e, 'Lightning Bolt', 'Mountain', 1, alvoN(e, 'Canopy Gargantuan', 0)); igual(vida(e, 1), 34, 'duas cópias do gatilho');
});

// ───────── Beseech the Queen: {2/B}{2/B}{2/B} feitiço (VM 6). Busque uma carta com VM ≤ número de terrenos que você controla, revele-a, mão, embaralhe.
const bese = (campo: any[]) => { const e = cena({ campo, mao: [[0, 'Beseech the Queen'], A] }); naBiblioteca(e, 'Sol Ring', 'Lightning Bolt', 'Hill Giant', 'Serra Angel', 'Forest'); return e; };
const buscaVM = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
prova('Beseech the Queen', 'VM 6; com três Pântanos paga {B}{B}{B}; com seis terrenos quaisquer paga {2}{2}{2}; com cinco não', () => {
  const e = bese(terrenos(3, 0, 'Swamp')); ok(podeConjurar(e, 'Beseech the Queen'), 'BBB'); ok(M.dadoDe(e, e.por(0, 'Beseech the Queen', { zona: 'mao' })).vm === 6, 'VM 6');
  ok(podeConjurar(bese(terrenos(6, 0, 'Wastes')), 'Beseech the Queen'), 'seis genéricas'); ok(!podeConjurar(bese(terrenos(5, 0, 'Wastes')), 'Beseech the Queen'), 'cinco não'); ok(podeConjurar(bese([...terrenos(1, 0, 'Swamp'), ...terrenos(4, 0, 'Wastes')]), 'Beseech the Queen'), 'B + 2 + 2');
});
prova('Beseech the Queen', 'com 3 terrenos (três Pântanos): oferece só cartas de VM ≤ 3 (Sol Ring 1, Bolt 1, Hill Giant não: VM 4; Serra Angel 5 não) — qualquer tipo, também o terreno (VM 0)', () => {
  const e = bese(terrenos(3, 0, 'Swamp')); M.avancar(e); conj(e, 'Beseech the Queen'); let vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { vistos = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return buscaVM(e, 'Sol Ring')(p); } return -1; });
  ok(vistos.includes('Sol Ring') && vistos.includes('Lightning Bolt') && vistos.includes('Forest'), 'VM baixa: ' + vistos); ok(!vistos.includes('Hill Giant') && !vistos.includes('Serra Angel'), 'VM alta fora'); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'na mão'); ok(cemit(e).includes('Beseech the Queen'));
});
prova('Beseech the Queen', 'o limite acompanha os terrenos: com 6 (3 Pântanos pagam... mas 6 Wastes) alcança Serra Angel; terrenos do OPONENTE não contam', () => {
  const e = bese(terrenos(6, 0, 'Wastes')); joga(e, 'Beseech the Queen', buscaVM(e, 'Serra Angel')); ok(naZona(e, 0, 'mao').includes('Serra Angel'), 'VM 5 ≤ 6 (os terrenos contam mesmo virados)');
  const f = bese([...terrenos(3, 0, 'Swamp'), ...terrenos(5, 1, 'Forest')]); M.avancar(f); conj(f, 'Beseech the Queen'); let vistos: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'buscar') { vistos = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => f.objs[o.id].n); } return -1; }); ok(!vistos.includes('Serra Angel') && !vistos.includes('Hill Giant'), 'só os meus três contam: ' + vistos);
});

// ───────── Hammer of Purphoros: {1}{R}{R} artefato e encantamento lendário. Criaturas suas têm pressa. {2}{R},{T}, sacrifique um terreno: crie um Golem encantamento artefato 3/3 incolor.
const martelo = (campo: any[] = []) => cena({ campo: [[0, 'Hammer of Purphoros'], ...campo], mao: [A] });
prova('Hammer of Purphoros', 'lendário, artefato e encantamento; minhas criaturas têm pressa (a do oponente não)', () => {
  const e = martelo([[0, 'Grizzly Bears', { doente: true }], [1, 'Hill Giant']]); const h = objN(e, 0, 'Hammer of Purphoros'); ok(M.temTipo(e, h, 'Artifact') && M.temTipo(e, h, 'Enchantment') && M.dadoDe(e, h).super.includes('Legendary'), 'tipos'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'pressa minha'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'pressa'), 'dele não');
  const c = cena({ campo: terrenos(3), mao: [[0, 'Hammer of Purphoros'], A] }); joga(c, 'Hammer of Purphoros'); ok(objN(c, 0, 'Hammer of Purphoros'), '{1}{R}{R}');
});
prova('Hammer of Purphoros', 'pressa de fato: criatura que entra agora ataca no mesmo turno', () => {
  const e = martelo(); e.por(0, 'Grizzly Bears', { obj: { doente: true } }); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === 'Grizzly Bears'), 'ataca');
});
prova('Hammer of Purphoros', '{2}{R},{T}, sacrificar terreno: ficha Golem 3/3 incolor, encantamento artefato criatura (e ganha pressa); o terreno vai ao cemitério; o Martelo vira', () => {
  const e = martelo([...terrenos(3), [0, 'Forest']]); M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Hammer of Purphoros'); ok(i >= 0, 'ativar'); M.responder(e, i); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Forest'));
  const g = e.campo.map((x: number) => e.objs[x]).find((o: any) => M.dadoDe(e, o).sub?.includes('Golem')); ok(g, 'Golem'); igual(pt(e, g), [3, 3]); ok(M.temTipo(e, g, 'Creature') && M.temTipo(e, g, 'Artifact') && M.temTipo(e, g, 'Enchantment'), 'tipos'); igual(M.coresEntre(e, [g]), [], 'incolor'); ok(M.temKw(e, g, 'pressa'), 'pressa');
  igual(cemit(e).filter(n => n === 'Forest' || n === 'Mountain').length, 1, 'um terreno no cemitério'); igual(e.campo.filter((x: number) => M.temTipo(e, e.objs[x], 'Land')).length, 3, 'sobram três terrenos'); ok(objN(e, 0, 'Hammer of Purphoros').virada, 'Martelo virado');
});
prova('Hammer of Purphoros', 'sem terreno para sacrificar, sem {R} ou com o Martelo virado não ativa', () => {
  const e = martelo(terrenos(3, 0, 'Wastes')); ok(!temAtivar(e, 'Hammer of Purphoros'), 'sem R'); const f = cena({ campo: [[0, 'Hammer of Purphoros', { virada: true }], ...terrenos(3)], mao: [A] }); ok(!temAtivar(f, 'Hammer of Purphoros'), 'virado');
});

// ───────── Canopy Gargantuan: {5}{G}{G} Dragão 7/7 com voar e resguardo {2}. No começo do seu upkeep, ponha em cada OUTRA criatura sua tantos marcadores +1/+1 quanto a resistência dela.
const gigante = (campo: any[] = []) => cena({ campo: [[0, 'Canopy Gargantuan'], ...campo], mao: [A] });
const meuUpkeep = (e: any, f = semBloqueio((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1)) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e); resolveTudo(e, f); };
prova('Canopy Gargantuan', '{5}{G}{G} Dragão verde 7/7 com voar e resguardo; sem GG ou com seis manas não conjura', () => {
  const e = cena({ campo: terrenos(7, 0, 'Forest'), mao: [['0', 'x'] as any].slice(1).concat([[0, 'Canopy Gargantuan'], A]) }); joga(e, 'Canopy Gargantuan'); const o = objN(e, 0, 'Canopy Gargantuan'); igual(pt(e, o), [7, 7]); ok(M.dadoDe(e, o).sub.includes('Dragon') && M.temKw(e, o, 'voar') && M.temKw(e, o, 'resguardo'), 'Dragão voar resguardo'); igual(M.coresEntre(e, [o]), ['G']);
  ok(!podeConjurar(cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, 'Canopy Gargantuan'], A] }), 'Canopy Gargantuan'), 'seis'); ok(!podeConjurar(cena({ campo: [[0, 'Forest'], ...terrenos(6, 0, 'Wastes')], mao: [[0, 'Canopy Gargantuan'], A] }), 'Canopy Gargantuan'), 'um G só');
});
prova('Canopy Gargantuan', 'no meu upkeep: cada OUTRA criatura minha ganha marcadores = resistência (Urso 2/2 → 4/4; Hill Giant 3/3 → 6/6); ele mesmo e as do oponente não', () => {
  const e = gigante([[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Hill Giant']]); meuUpkeep(e); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 2); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]); igual(marc(objN(e, 0, 'Hill Giant'), '+1/+1'), 3); igual(pt(e, objN(e, 0, 'Hill Giant')), [6, 6]);
  igual(marc(objN(e, 0, 'Canopy Gargantuan'), '+1/+1'), 0, 'ele mesmo não'); igual(marc(objN(e, 1, 'Hill Giant'), '+1/+1'), 0, 'a do oponente não');
});
prova('Canopy Gargantuan', 'só no MEU upkeep: no do oponente nada acontece; e a cada upkeep dobra de novo (Urso 2 → 4 → 8)', () => {
  const e = gigante([[0, 'Grizzly Bears']]); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); M.avancar(e); resolveTudo(e); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 0, 'upkeep dele');
  const f = gigante([[0, 'Grizzly Bears']]); meuUpkeep(f); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [4, 4]); meuUpkeep(f); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [8, 8], 'segundo upkeep: toughness 4 → +4');
});
prova('Canopy Gargantuan', 'resguardo {2}: Bolt do oponente é anulado se ele não paga {2} (Gargantuan sem dano) e resolve se ele paga (3 de dano)', () => {
  const e = gigante(); oponenteMira(e, 'Lightning Bolt', 'Mountain', 1, (p: any) => p.tipo === 'alvo' ? alvoN(e, 'Canopy Gargantuan', 0)(p) : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1); igual(objN(e, 0, 'Canopy Gargantuan').dano, 0, 'anulada');
  const f = gigante(); oponenteMira(f, 'Lightning Bolt', 'Mountain', 3, (p: any) => p.tipo === 'alvo' ? alvoN(f, 'Canopy Gargantuan', 0)(p) : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1); igual(objN(f, 0, 'Canopy Gargantuan').dano, 3, 'pagou o resguardo');
});

// ───────── Hollowmurk Siege: {B}{G} encantamento. Ao entrar, escolha Sultai ou Abzan. Sultai — sempre que um marcador for posto numa criatura sua, compre uma carta (só uma vez por turno). Abzan — sempre que você atacar, ponha um marcador +1/+1 numa criatura atacante alvo; ela ganha ameaça até o fim do turno.
const cerco = (modo: string, campo: any[] = [], mao: any[] = []) => { const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...campo], mao: [[0, 'Hollowmurk Siege'], A] }); joga(e, 'Hollowmurk Siege', (p: any) => p.tipo === 'escolha' || p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.v === modo || o.m === modo || JSON.stringify(o).includes(modo)) : -1); for (const [j, n] of mao) e.por(j, n, { zona: 'mao' }); e.perg = null; return e; };
prova('Hollowmurk Siege', '{B}{G} encantamento preto-verde: pergunta Sultai ou Abzan ao entrar (as duas opções)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest']], mao: [[0, 'Hollowmurk Siege'], A] }); M.avancar(e); conj(e, 'Hollowmurk Siege'); let ops: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'escolha' || p.tipo === 'modo') ops = p.ops.map((o: any) => JSON.stringify(o)); return -1; });
  ok(ops.length === 2 && ops.some(o => o.includes('Sultai')) && ops.some(o => o.includes('Abzan')), 'duas opções: ' + ops); const s = objN(e, 0, 'Hollowmurk Siege'); ok(s && M.temTipo(e, s, 'Enchantment'), 'entrou'); igual(M.coresEntre(e, [s]).sort(), ['B', 'G']);
  ok(!podeConjurar(cena({ campo: [[0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Hollowmurk Siege'], A] }), 'Hollowmurk Siege'), 'sem {G}');
});
prova('Hollowmurk Siege', 'Sultai: marcador na minha criatura compra uma carta (Sazh\'s Chocobo com landfall); só uma vez por turno mesmo com dois marcadores', () => {
  const e = cerco('Sultai', [[0, "Sazh's Chocobo"], [0, 'Forest'], [0, 'Forest']], [[0, 'Forest'], [0, 'Rampant Growth']]); naBiblioteca(e, 'Forest'); const m0 = mao(e); jogaTerreno(e, 'Forest'); igual(marc(objN(e, 0, "Sazh's Chocobo"), '+1/+1'), 1, 'landfall'); igual(mao(e), m0 - 1 + 1, 'terreno jogado (−1) e carta comprada (+1)');
  const g0 = mao(e); joga(e, 'Rampant Growth', buscaN(e, 'Forest')); igual(marc(objN(e, 0, "Sazh's Chocobo"), '+1/+1'), 2, 'segundo marcador'); igual(mao(e), g0 - 1, 'só a Rampant saiu da mão: sem segunda compra neste turno');
});
prova('Hollowmurk Siege', 'Sultai não vale para marcador em criatura do OPONENTE nem em outra coisa; e no modo Abzan o marcador não compra', () => {
  const kil = (nome: string) => { const e = cerco('Sultai', [[0, 'Kilo, Apogee Mind'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Hill Giant', { obj: { marc: { '+1/+1': 1 } } }]]); const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Kilo, Apogee Mind')); fecha(e, 'atacar'); andaAte(e, 'principal2', prolifera(e, nome)); return [e, mao(e) - m0] as const; };
  const [a, da] = kil('Hill Giant'); igual(marc(objN(a, 1, 'Hill Giant'), '+1/+1'), 2); igual(da, 0, 'marcador na criatura DELE: nada');
  const [b, db] = kil('Grizzly Bears'); igual(marc(objN(b, 0, 'Grizzly Bears'), '+1/+1'), 2); igual(db, 1, 'proliferar também conta: compro uma');
  const f = cerco('Abzan', [[0, "Sazh's Chocobo"], [0, 'Forest']], [[0, 'Forest']]); naBiblioteca(f, 'Forest'); const n0 = mao(f); jogaTerreno(f, 'Forest'); igual(marc(objN(f, 0, "Sazh's Chocobo"), '+1/+1'), 1); igual(mao(f), n0 - 1, 'Abzan não compra');
});
prova('Hollowmurk Siege', 'Abzan: ao atacar, um marcador +1/+1 numa atacante alvo (só uma, mesmo com duas atacando) e ameaça até o fim do turno', () => {
  const e = cerco('Abzan', [[0, 'Grizzly Bears'], [0, 'Hill Giant']]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); let vistos: string[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') { vistos = nomesAlvo(e); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears'); } return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(vistos.sort(), ['Grizzly Bears', 'Hill Giant'], 'alvos: só atacantes'); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 1); igual(marc(objN(e, 0, 'Hill Giant'), '+1/+1'), 0); igual(vida(e, 1), 40 - 3 - 3, 'Urso 3 + Gigante 3'); andaAte(e, 'manutencao'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'ameaca'), 'ameaça só até o fim do turno');
});
prova('Hollowmurk Siege', 'Abzan: a ameaça vale no combate (atacante alvo ganha ameaça); sem atacar não há gatilho; Sultai não dispara ao atacar', () => {
  const e = cerco('Abzan', [[0, 'Grizzly Bears'], [1, 'Hill Giant']]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); let podeBloquear = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { podeBloquear = p.ops.some((o: any) => o.a === 'bloquear'); return p.ops.findIndex((o: any) => o.a === 'bloquear'); } return -1; }); ok(!podeBloquear, 'ameaça: um bloqueador só não pode bloquear'); igual(vida(e, 1), 40 - 3, 'Urso 3/3 passou'); igual(marc(objN(e, 0, 'Grizzly Bears'), '+1/+1'), 1);
  const f = cerco('Abzan', [[0, 'Grizzly Bears']]); andaAte(f, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(marc(objN(f, 0, 'Grizzly Bears'), '+1/+1'), 0, 'sem ataque');
  const g = cerco('Sultai', [[0, 'Grizzly Bears']]); ate(g, 'atacar'); atacaCom(g, objN(g, 0, 'Grizzly Bears')); fecha(g, 'atacar'); andaAte(g, 'principal2', semBloqueio()); igual(marc(objN(g, 0, 'Grizzly Bears'), '+1/+1'), 0, 'Sultai não dá marcador ao atacar');
});

// ───────── Liliana of the Veil: {1}{B}{B} planeswalker lendária, lealdade 3. +1: cada jogador descarta uma carta. −2: jogador-alvo sacrifica uma criatura. −6: separe todas as permanentes de um jogador-alvo em duas pilhas; ele sacrifica todas as da pilha que escolher.
const leal = (o: any) => marc(o, 'loyalty') || o.leal || 0;
const poeLeal = (o: any, v: number) => { if (o.marc && o.marc.loyalty !== undefined) o.marc.loyalty = v; else o.leal = v; };
const lili = (campo: any[] = [], mao: any[] = []) => cena({ campo: [[0, 'Liliana of the Veil'], ...campo], mao: [...mao, A] });
prova('Liliana of the Veil', '{1}{B}{B}, lendária, entra com 3 de lealdade; sem BB não conjura', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp')], mao: [[0, 'Liliana of the Veil'], A] }); joga(e, 'Liliana of the Veil'); const l = objN(e, 0, 'Liliana of the Veil'); ok(l && M.temTipo(e, l, 'Planeswalker') && M.dadoDe(e, l).super.includes('Legendary'), 'planeswalker lendária'); igual(leal(l), 3);
  ok(!podeConjurar(cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Liliana of the Veil'], A] }), 'Liliana of the Veil'), 'um B só');
});
prova('Liliana of the Veil', '+1: cada jogador descarta uma carta (eu e o oponente); lealdade vai a 4; uma ativação por turno', () => {
  const e = lili([], [[0, 'Grizzly Bears']]); e.por(1, 'Hill Giant', { zona: 'mao' }); e.por(1, 'Forest', { zona: 'mao' }); const m0 = mao(e), o0 = mao(e, 1);
  ativa(e, 'Liliana of the Veil', 0); resolveTudo(e, (p: any) => p.tipo === 'descartar' || p.tipo === 'escolherCarta' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined)) : -1); igual(leal(objN(e, 0, 'Liliana of the Veil')), 4); igual(mao(e), m0 - 1, 'descartei'); igual(mao(e, 1), o0 - 1, 'ele descartou'); igual(cemit(e, 1).length, 1);
  ok(!temAtivar(e, 'Liliana of the Veil'), 'uma só vez por turno');
});
prova('Liliana of the Veil', '+1 com a mão do oponente vazia: só eu descarto, sem erro', () => {
  const e = lili([], [[0, 'Grizzly Bears']]); const m0 = mao(e); ativa(e, 'Liliana of the Veil', 0); resolveTudo(e); igual(mao(e), m0 - 1); igual(leal(objN(e, 0, 'Liliana of the Veil')), 4);
});
prova('Liliana of the Veil', '−2: o jogador-alvo sacrifica uma criatura (com duas, ELE escolhe); lealdade 1; eu também posso ser o alvo', () => {
  const e = lili([[1, 'Hill Giant'], [1, 'Llanowar Elves']]); ativa(e, 'Liliana of the Veil', 1); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoJ(1)(p) : p.j === 1 ? p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === 'Llanowar Elves') : -1);
  igual(leal(objN(e, 0, 'Liliana of the Veil')), 1); ok(cemit(e, 1).length === 1 && cemit(e, 1).includes('Llanowar Elves') && objN(e, 1, 'Hill Giant'), 'ele escolheu o Elves');
  const f = lili([[0, 'Grizzly Bears']]); ativa(f, 'Liliana of the Veil', 1); resolveTudo(f, alvoJ(0)); ok(cemit(f).includes('Grizzly Bears'), 'eu mesmo sacrifico');
});
prova('Liliana of the Veil', '−2 só sacrifica CRIATURA: o oponente sem criatura não perde nada (terreno fica); com lealdade 1 o −2 não é oferecido', () => {
  const e = lili([[1, 'Forest']]); ativa(e, 'Liliana of the Veil', 1); resolveTudo(e, alvoJ(1)); ok(objN(e, 1, 'Forest'), 'terreno fica'); igual(leal(objN(e, 0, 'Liliana of the Veil')), 1);
  const f = lili([[1, 'Hill Giant']]); poeLeal(objN(f, 0, 'Liliana of the Veil'), 1); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && o.k === 1), '−2 sem lealdade'); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && o.k === 0), '+1 sim');
});
prova('Liliana of the Veil', '−6 (lealdade 6): separo as permanentes dele em duas pilhas e ele sacrifica a pilha que escolher; Liliana morre (0)', () => {
  const e = lili([[1, 'Hill Giant'], [1, 'Forest'], [1, 'Forest'], [1, 'Llanowar Elves']]); poeLeal(objN(e, 0, 'Liliana of the Veil'), 6); ativa(e, 'Liliana of the Veil', 2);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return alvoJ(1)(p); if (p.tipo === 'pilha' && p.j === 0) return p.ops.findIndex((o: any) => o.v === (e.objs[o.id].n === 'Hill Giant' ? 0 : 1)); if (p.tipo === 'pilha' && p.j === 1) return p.ops.findIndex((o: any) => o.v === 0); return -1; });
  ok(!objN(e, 1, 'Hill Giant') && cemit(e, 1).includes('Hill Giant'), 'sacrificou a pilha do Gigante'); igual(todos(e, 1, 'Forest').length, 2, 'a outra pilha fica'); ok(objN(e, 1, 'Llanowar Elves')); ok(cemit(e).includes('Liliana of the Veil') && !objN(e, 0, 'Liliana of the Veil'), 'Liliana a 0 morre');
  const f = lili([[1, 'Hill Giant'], [1, 'Forest'], [1, 'Forest'], [1, 'Llanowar Elves']]); poeLeal(objN(f, 0, 'Liliana of the Veil'), 6); ativa(f, 'Liliana of the Veil', 2);
  resolveTudo(f, (p: any) => { if (p.tipo === 'alvo') return alvoJ(1)(p); if (p.tipo === 'pilha' && p.j === 0) return p.ops.findIndex((o: any) => o.v === (f.objs[o.id].n === 'Hill Giant' ? 0 : 1)); if (p.tipo === 'pilha' && p.j === 1) return p.ops.findIndex((o: any) => o.v === 1); return -1; });
  ok(objN(f, 1, 'Hill Giant'), 'Gigante fica'); igual(todos(f, 1, 'Forest').length, 0, 'sacrificou a pilha maior'); ok(!objN(f, 1, 'Llanowar Elves'));
  const g = lili([[1, 'Hill Giant']]); poeLeal(objN(g, 0, 'Liliana of the Veil'), 5); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && o.k === 2), '−6 com 5 não');
});
