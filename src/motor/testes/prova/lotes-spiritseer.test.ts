// src/motor/testes/prova/lotes-spiritseer.test.ts — T69: prova das cartas que o SPIRITSEER escreveu/consertou (lote a lote).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, respE, terrenos, ate, atacaCom, fecha, andaAte, podeConjurar, passarAte, mais1 } from './ajuda';

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const joga = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, sim); };

// ---------- lote 91: entram só sacrificando o terreno pedido (substituição, 614.1c) ----------
for (const [carta, pede, desvirada] of [['Kjeldoran Outpost', 'Plains', false], ['Heart of Yavimaya', 'Forest', false],
  ['Balduvian Trading Post', 'Mountain', true], ['Soldevi Excavations', 'Island', true]] as const) {
  prova(carta, `sem ${pede}${desvirada ? ' desvirada' : ''}: vai ao cemitério; com: sacrifica e entra`, () => {
    const e = cena({ campo: [[0, 'Wastes']], mao: [[0, carta]] });
    joga(e, carta);
    igual(naZona(e, 0, 'cemiterio'), [carta], 'sem o terreno pedido'); ok(!noCampo(e).includes(carta), 'não entrou');
    if (desvirada) {
      const v = cena({ campo: [[0, pede, { virada: true }]], mao: [[0, carta]] });
      joga(v, carta);
      igual(naZona(v, 0, 'cemiterio'), [carta], `${pede} virada não serve`); ok(noCampo(v).includes(pede), `${pede} fica`);
    }
    const f = cena({ campo: [[0, pede]], mao: [[0, carta]] });
    joga(f, carta);
    igual(noCampo(f, 0), [carta], `sacrificou a ${pede}`); igual(naZona(f, 0, 'cemiterio'), [pede]);
  });
}
prova('Balduvian Trading Post', '{T}: {C}{R}', () => {
  const e = cena({ campo: [[0, 'Balduvian Trading Post']], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, o => o.a === 'mana' && e.objs[o.id].n === 'Balduvian Trading Post'); resolveTudo(e);
  igual([e.jogs[0].reserva.C, e.jogs[0].reserva.R], [1, 1]);
});
prova('Soldevi Excavations', '{T}: {C}{U}', () => {
  const e = cena({ campo: [[0, 'Soldevi Excavations']], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, o => o.a === 'mana' && e.objs[o.id].n === 'Soldevi Excavations'); resolveTudo(e);
  igual([e.jogs[0].reserva.C, e.jogs[0].reserva.U], [1, 1]);
});
prova('Kjeldoran Outpost', '{1}{W}, {T}: ficha 1/1 Soldado', () => {
  const e = cena({ campo: [[0, 'Kjeldoran Outpost'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Kjeldoran Outpost', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Kjeldoran Outpost').length - 1); resolveTudo(e);
  igual(noCampo(e, 0).filter(n => /^Soldier/.test(n)).length, 1, noCampo(e, 0).join());
  const s = objN(e, 0, noCampo(e, 0).find(n => /^Soldier/.test(n))!); igual([M.poder(e, s), M.resistencia(e, s)], [1, 1]);
});

// ---------- lote 92: "Add {R}{R}{R}" e afins dão TODAS as manas ----------
prova('Rapturous Moment', 'compra 3, descarta 2, adiciona {U}{U}{R}{R}{R}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(3)], mao: [[0, 'Rapturous Moment']] });
  M.avancar(e); conj(e, 'Rapturous Moment'); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length, 1); igual(e.jogs[0].zonas.cemiterio.length, 3);
  igual([e.jogs[0].reserva.U, e.jogs[0].reserva.R], [2, 3]);
});
prova('Chandra, Flameshaper', '+2: adiciona {R}{R}{R} e exila o topo 3, escolhe uma para jogar neste turno', () => {
  const e = cena({ campo: [[0, 'Chandra, Flameshaper']], mao: [[0, 'Forest']] });
  const c = objN(e, 0, 'Chandra, Flameshaper'); const l0 = c.marc.loyalty;
  M.avancar(e); ativa(e, 'Chandra, Flameshaper', 0); resolveTudo(e);
  igual(c.marc.loyalty - l0, 2); igual(e.jogs[0].reserva.R, 3); igual(e.jogs[0].zonas.exilio.length, 3);
});
prova('Chandra, Heart of Fire', '−9: adiciona seis {R}', () => {
  const e = cena({ campo: [[0, 'Chandra, Heart of Fire', { obj: { marc: { loyalty: 9 } } }]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Chandra, Heart of Fire', 2); resolveTudo(e);
  igual(e.jogs[0].reserva.R, 6);
});
prova('Chandra, Heart of Fire', '−9: exila as instantâneas/feitiços vermelhos do cemitério e grimório e pode conjurá-las neste turno', () => {
  const e = cena({ campo: [[0, 'Chandra, Heart of Fire', { obj: { marc: { loyalty: 9 } } }]], mao: [[0, 'Forest']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Chandra, Heart of Fire').length;
  ativa(e, 'Chandra, Heart of Fire', ks - 1); resolveTudo(e, p => p.tipo === 'escolherVarios' || p.tipo === 'varios' ? 0 : -1);
  igual(e.jogs[0].reserva.R, 6);
  ok(naZona(e, 0, 'exilio').includes('Lightning Bolt'), 'Bolt exilado: ' + naZona(e, 0, 'exilio'));
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'pode conjurar o Bolt');
});
prova('Jaya Ballard', '+1: {R}{R}{R} só para instantânea/feitiço', () => {
  const e = cena({ campo: [[0, 'Jaya Ballard']], mao: [[0, 'Lightning Bolt'], [0, 'Goblin Guide']] });
  M.avancar(e); ativa(e, 'Jaya Ballard', 0); resolveTudo(e);
  const nomes = e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n);
  ok(nomes.includes('Lightning Bolt'), 'Bolt com a mana da Jaya'); ok(!nomes.includes('Goblin Guide'), 'criatura não');
  conj(e, 'Lightning Bolt'); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 37); if (!e.perg) M.avancar(e);
  const n2 = e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n);
  ok(!n2.includes('Goblin Guide'), 'sobrou {R}{R} mas só serve a instantânea/feitiço');
});
prova('Colossal Plow', 'ao atacar: {W}{W}{W} que não some ao trocar de passo, e ganha 3', () => {
  const e = cena({ campo: [[0, 'Colossal Plow'], [0, 'Colossal Dreadmaw']] });
  M.avancar(e); ativa(e, 'Colossal Plow'); resolveTudo(e);
  ok(M.temTipo(e, objN(e, 0, 'Colossal Plow'), 'Creature'), 'tripulado');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Colossal Plow')); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(e.jogs[0].vida, 43); igual(e.jogs[1].vida, 34); igual(e.jogs[0].reserva.W, 3, 'WWW ainda no 2º principal');
});

// ---------- lote 93: troca e doação de controle; Orbs no desvirar ----------
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

prova('Gilded Drake', 'ao entrar troca o controle dele com a criatura alvo de oponente', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Gilded Drake']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Gilded Drake'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  ok(noCampo(e, 0).includes('Colossal Dreadmaw'), 'peguei o Dreadmaw'); ok(noCampo(e, 1).includes('Gilded Drake'), 'o oponente ficou com o Drake');
});
prova('Gilded Drake', 'sem alvo (ou sem troca): sacrifica o Drake', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Gilded Drake']] });
  M.avancar(e); conj(e, 'Gilded Drake'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio'), ['Gilded Drake']);
});
prova('Gilded Drake', 'alvo que fica ilegal: a habilidade ainda resolve e o Drake é sacrificado', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(1)], mao: [[0, 'Gilded Drake'], [0, 'Lightning Bolt']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Gilded Drake');
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) M.responder(e, Math.max(0, alvoN(e, 'Grizzly Bears')(e.perg)));
  ok(e.pilha.length > 0, 'gatilho na pilha');
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(naZona(e, 0, 'cemiterio').sort(), ['Gilded Drake', 'Lightning Bolt']);
});
prova('Vedalken Plotter', 'ao entrar troca um terreno seu por um do oponente', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [1, 'Forest']], mao: [[0, 'Vedalken Plotter']] });
  M.avancar(e); conj(e, 'Vedalken Plotter'); resolveTudo(e, ou(alvoN(e, 'Island', 0), alvoN(e, 'Forest', 1)));
  ok(noCampo(e, 0).includes('Forest'), 'peguei a Forest'); igual(noCampo(e, 1), ['Island']);
});
prova('Bazaar Trader', '{T}: jogador alvo ganha o controle de artefato/criatura/terreno alvo seu', () => {
  const e = cena({ campo: [[0, 'Bazaar Trader'], [0, 'Sol Ring']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Bazaar Trader'); resolveTudo(e, ou(alvoJ(1), alvoN(e, 'Sol Ring', 0)));
  igual(noCampo(e, 1), ['Sol Ring']); ok(objN(e, 0, 'Bazaar Trader').virada, 'virou');
});
prova('Humble Defector', '{T}: compra 2 e o oponente alvo ganha o controle dele; só no seu turno', () => {
  const e = cena({ campo: [[0, 'Humble Defector']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Humble Defector'); resolveTudo(e, alvoJ(1));
  igual(e.jogs[0].zonas.mao.length, 3); igual(noCampo(e, 1), ['Humble Defector']);
  const f = cena({ campo: [[0, 'Humble Defector']], mao: [[0, 'Forest']] }); f.turno.ativo = 1;
  ok(!M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'ativar'), 'no turno do oponente não');
});
prova('Zedruu the Greathearted', '{U}{R}{W}: oponente alvo ganha o controle de permanente alvo seu', () => {
  const e = cena({ campo: [[0, 'Zedruu the Greathearted'], [0, 'Island'], [0, 'Mountain'], [0, 'Plains'], [0, 'Sol Ring']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Zedruu the Greathearted'); resolveTudo(e, ou(alvoJ(1), alvoN(e, 'Sol Ring', 0)));
  igual(noCampo(e, 1), ['Sol Ring']);
});
prova('Zedruu the Greathearted', 'na sua manutenção: ganha X e compra X (X = permanentes seus que oponentes controlam)', () => {
  const e = cena({ campo: [[0, 'Zedruu the Greathearted'], [0, 'Island'], [0, 'Mountain'], [0, 'Plains'], [0, 'Sol Ring']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Zedruu the Greathearted'); resolveTudo(e, ou(alvoJ(1), alvoN(e, 'Sol Ring', 0)));
  igual(noCampo(e, 1), ['Sol Ring']);
  // vai até a manutenção do próximo turno meu (o 4)
  andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1);
  const v0 = e.jogs[0].vida, m0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'manutencao'); andaAte(e, 'compra');
  igual(e.turno.ativo, 0); igual(e.jogs[0].vida - v0, 1, "X = 1 (o Sol Ring com o oponente)"); ok(e.jogs[0].zonas.mao.length - m0 >= 1, "comprou");
});
prova('Scrambleverse', 'cada permanente não-terreno vai a um jogador sorteado e desvira', () => {
  const e = cena({ campo: [...terrenos(8), [0, 'Sol Ring', { virada: true }], [1, 'Mind Stone'], [1, 'Grizzly Bears']], mao: [[0, 'Scrambleverse']] });
  M.avancar(e); conj(e, 'Scrambleverse'); resolveTudo(e);
  igual(noCampo(e, 0).filter(n => n === 'Mountain').length, 8, 'terrenos não mudam');
  const nt = e.campo.map(id => e.objs[id]).filter(o => o.n !== 'Mountain');
  igual(nt.length, 3); ok(nt.every(o => !o.virada), 'desvirados');
});
prova('Winter Orb', 'desvirada: cada jogador desvira no máximo 1 terreno no desvirar', () => {
  const e = cena({ campo: [[0, 'Winter Orb'], ...[0, 1, 2].map(() => [0, 'Mountain', { virada: true }]), [0, 'Grizzly Bears', { virada: true }]], passo: 'desvirar' }); e.turno.feito = false;
  andaAte(e, 'manutencao');
  igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && !e.objs[id].virada).length, 1, 'só 1 terreno');
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'criatura desvira normal');
  const f = cena({ campo: [[0, 'Winter Orb', { virada: true }], ...[0, 1, 2].map(() => [0, 'Mountain', { virada: true }])], passo: 'desvirar' }); f.turno.feito = false;
  andaAte(f, 'manutencao');
  igual(f.campo.filter(id => f.objs[id].n === 'Mountain' && !f.objs[id].virada).length, 3, 'Orb virado não limita');
});
prova('Static Orb', 'desvirada: cada jogador desvira no máximo 2 permanentes no desvirar', () => {
  const e = cena({ campo: [[0, 'Static Orb'], ...[0, 1, 2].map(() => [0, 'Mountain', { virada: true }]), [0, 'Grizzly Bears', { virada: true }], [0, 'Sol Ring', { virada: true }]], passo: 'desvirar' }); e.turno.feito = false;
  andaAte(e, 'manutencao');
  igual(e.campo.filter(id => e.objs[id].n !== 'Static Orb' && !e.objs[id].virada).length, 2);
});

// ---------- lote 94: paradigma (702.192a) ----------
const jogarSim = (p: any) => p.tipo === 'jogar' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'jogar')) : p.tipo === 'talvez' ? 0 : -1;
// passa o turno do oponente e para na 1ª principal do próximo turno meu, aceitando a cópia do paradigma
const proximaPrincipal = (e: any, f = jogarSim) => {
  andaAte(e, 'final', f); andaAte(e, 'principal1', f); igual(e.turno.ativo, 1, 'turno do oponente');
  andaAte(e, 'final', f); andaAte(e, 'principal1', f); igual(e.turno.ativo, 0, 'meu turno');
  andaAte(e, 'inicioCombate', f);   // o gatilho do começo da principal já resolveu
};
const exilio = (e: any, n: string) => e.jogs[0].zonas.exilio.filter((id: number) => e.objs[id].n === n).length;
prova('Germination Practicum', 'dois +1/+1 em cada criatura sua; paradigma: vai ao exílio e repete grátis em cada 1ª principal sua', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, 'Germination Practicum']] });
  const b = objN(e, 0, 'Grizzly Bears'); const m = () => b.marc['+1/+1'] || 0;
  M.avancar(e); conj(e, 'Germination Practicum'); resolveTudo(e);
  igual([m(), exilio(e, 'Germination Practicum'), e.jogs[0].zonas.cemiterio.length], [2, 1, 0], 'resolveu e foi ao exílio');
  let noOponente = 0;
  andaAte(e, 'final'); andaAte(e, 'principal1', (p: any) => { if (p.tipo === 'jogar') noOponente++; return jogarSim(p); }); resolveTudo(e);
  igual([noOponente, m()], [0, 2], 'no turno do oponente nada');
  andaAte(e, 'final'); andaAte(e, 'principal1', jogarSim); andaAte(e, 'inicioCombate', jogarSim); igual(e.turno.ativo, 0);
  igual(m(), 4, 'cópia grátis no meu turno'); igual(exilio(e, 'Germination Practicum'), 1, 'a carta fica, a cópia não');
  proximaPrincipal(e); igual(m(), 6, 'e de novo no turno seguinte');
});
prova('Germination Practicum', 'duas com o mesmo nome no exílio: uma cópia só por turno', () => {
  const e = cena({ campo: [...terrenos(10, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, 'Germination Practicum'], [0, 'Germination Practicum']] });
  const b = objN(e, 0, 'Grizzly Bears'); const m = () => b.marc['+1/+1'] || 0;
  M.avancar(e); conj(e, 'Germination Practicum'); resolveTudo(e); conj(e, 'Germination Practicum'); resolveTudo(e);
  igual([m(), exilio(e, 'Germination Practicum')], [4, 2]);
  proximaPrincipal(e); igual(m(), 6, 'só uma cópia');
});
prova('Germination Practicum', 'anulada: vai ao cemitério e não repete', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, 'Grizzly Bears'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Germination Practicum'], [1, 'Negate']] });
  const b = objN(e, 0, 'Grizzly Bears');
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Germination Practicum');
  M.responder(e, k, (x: any) => x.pilha.length > 0 && x.perg && x.perg.j === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Negate'); resolveTudo(e);
  igual([b.marc['+1/+1'] || 0, exilio(e, 'Germination Practicum')], [0, 0]); ok(naZona(e, 0, 'cemiterio').includes('Germination Practicum'), 'no cemitério');
  proximaPrincipal(e); igual(b.marc['+1/+1'] || 0, 0, 'não repete');
});
prova('Decorum Dissertation', 'jogador alvo compra 2 e perde 2; paradigma: exílio e repete', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, 'Decorum Dissertation']] });
  const alvo0 = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : jogarSim(p);
  M.avancar(e); conj(e, 'Decorum Dissertation'); resolveTudo(e, alvo0);
  igual([e.jogs[0].zonas.mao.length, e.jogs[0].vida, exilio(e, 'Decorum Dissertation')], [2, 38, 1]);
  const m0 = e.jogs[0].zonas.mao.length, v0 = e.jogs[0].vida; proximaPrincipal(e, alvo0);
  ok(e.jogs[0].vida <= v0 - 2, 'perdeu 2 de novo'); ok(e.jogs[0].zonas.mao.length >= m0 + 2, 'comprou 2 de novo');
});
prova('Restoration Seminar', 'devolve permanente não-terreno do seu cemitério ao campo; paradigma: exílio', () => {
  const e = cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, 'Restoration Seminar']] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Restoration Seminar'); resolveTudo(e, alvoN(e, 'Sol Ring'));
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou'); igual(exilio(e, 'Restoration Seminar'), 1);
});
prova('Echocasting Symposium', 'jogador alvo cria ficha cópia de criatura sua; paradigma: exílio', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, 'Colossal Dreadmaw']], mao: [[0, 'Echocasting Symposium']] });
  M.avancar(e); conj(e, 'Echocasting Symposium'); resolveTudo(e, ou(alvoJ(0), alvoN(e, 'Colossal Dreadmaw', 0)));
  igual(noCampo(e, 0).filter(n => n === 'Colossal Dreadmaw').length, 2); igual(exilio(e, 'Echocasting Symposium'), 1);
});

// ---------- lote 95: exilar do topo até somar valor de mana / até achar não-terreno; moer e pegar permanente ----------
// topo do grimório = fim do array (cena empurra): põe a lista de baixo para cima
const topo = (e: any, j: number, ns: string[]) => { for (const n of [...ns].reverse()) e.por(j, n, { zona: 'grimorio' }); };
const exiladas = (e: any, j: number) => e.jogs[j].zonas.exilio.map((id: number) => e.objs[id].n);
const jogaTodas = (e: any) => (p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? 0 : -1;
const nenhuma = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Improvisation Capstone', 'exila do topo até somar VM 4+ e conjura de graça quantas quiser', () => {
  const e = cena({ campo: terrenos(7, 0, 'Mountain'), mao: [[0, 'Improvisation Capstone']] });
  topo(e, 0, ['Forest', 'Lightning Bolt', 'Shock', 'Opt', 'Llanowar Elves', 'Sol Ring']);
  M.avancar(e); conj(e, 'Improvisation Capstone'); resolveTudo(e, jogaTodas(e));
  igual(e.jogs[1].vida, 35, 'Bolt 3 + Shock 2 de graça'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elves no campo');
  ok(!noCampo(e, 0).includes('Sol Ring') && !exiladas(e, 0).includes('Sol Ring'), 'Sol Ring não foi exilado (a soma parou no Elves)');
  ok(exiladas(e, 0).includes('Forest') && exiladas(e, 0).includes('Improvisation Capstone'), 'Forest fica no exílio; a Capstone vai ao exílio (paradigma)');
  ok(e.campo.filter((id: number) => e.objs[id].n === 'Mountain' && e.objs[id].virada).length === 7, 'só os 7 da Capstone foram pagos');
});
prova('Improvisation Capstone', 'é agora: o que não conjurou fica no exílio e não pode ser conjurado depois', () => {
  const e = cena({ campo: terrenos(8, 0, 'Mountain'), mao: [[0, 'Improvisation Capstone']] }); topo(e, 0, ['Lightning Bolt', 'Shock', 'Opt', 'Llanowar Elves']);
  M.avancar(e); conj(e, 'Improvisation Capstone'); resolveTudo(e, nenhuma);
  ok(exiladas(e, 0).includes('Lightning Bolt'), 'Bolt no exílio'); ok(!podeConjurar(e, 'Lightning Bolt'), 'não conjura depois');
});
prova('Improvisation Capstone', 'uma mágica de VM 5 no topo: exila só ela e conjura de graça', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Mountain'), [1, 'Grizzly Bears']], mao: [[0, 'Improvisation Capstone']] }); topo(e, 0, ['Damning Verdict', 'Sol Ring']);
  M.avancar(e); conj(e, 'Improvisation Capstone'); resolveTudo(e, jogaTodas(e));
  igual(noCampo(e, 1), [], 'Damning Verdict destruiu o urso'); ok(!exiladas(e, 0).includes('Sol Ring'), 'só a primeira');
});
prova('Improvisation Capstone', 'paradigma: na 1ª principal seguinte conjura uma cópia de graça', () => {
  const e = cena({ campo: terrenos(7, 0, 'Mountain'), mao: [[0, 'Improvisation Capstone']] }); topo(e, 0, ['Damning Verdict']);
  M.avancar(e); conj(e, 'Improvisation Capstone'); resolveTudo(e, nenhuma);
  const ex0 = e.jogs[0].zonas.exilio.length; proximaPrincipal(e, (p: any) => p.tipo === 'jogar' ? (p.ops.some((o: any) => e.objs[o.id]?.n === 'Improvisation Capstone') ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Improvisation Capstone') : p.ops.findIndex((o: any) => o.a === 'nenhum')) : p.tipo === 'talvez' ? 0 : -1);
  ok(e.jogs[0].zonas.exilio.length > ex0, 'a cópia exilou mais cartas do topo'); igual(exilio(e, 'Improvisation Capstone'), 1, 'a carta fica, a cópia não');
});
const bolas = (e: any, k: number) => { M.avancar(e); ativa(e, 'Nicol Bolas, God-Pharaoh', k); };
prova('Nicol Bolas, God-Pharaoh', '+2: o oponente exila do topo até achar não-terreno; você conjura de graça até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Nicol Bolas, God-Pharaoh']] }); topo(e, 1, ['Island', 'Swamp', 'Opt']);
  bolas(e, 0); resolveTudo(e, alvoJ(1));
  igual(exiladas(e, 1).sort(), ['Island', 'Opt', 'Swamp']); igual(objN(e, 0, 'Nicol Bolas, God-Pharaoh').marc.loyalty, 9, 'lealdade 7 + 2');
  ok(podeConjurar(e, 'Opt'), 'Opt de graça (sem terreno nenhum)');
  ok(!e.perg.ops.some((o: any) => (o.a === 'terreno' || o.a === 'jogar') && ['Island', 'Swamp'].includes(e.objs[o.id]?.n)), 'os terrenos não');
});
const wrenn = 'Wrenn and Realmbreaker';
prova('Wrenn and Realmbreaker', '−2: mói 3 e pode pôr na mão uma permanente das moídas (não mágica, não carta antiga)', () => {
  const e = cena({ campo: [[0, wrenn]] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); topo(e, 0, ['Forest', 'Lightning Bolt', 'Grizzly Bears']);
  let viu: string[] = [];
  M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === wrenn); ativa(e, wrenn, Math.min(1, ks.length - 1));
  resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') return 0; if (p.tipo === 'acao') return -1; const ns = p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => e.objs[o.id ?? o.o].n); if (!ns.length) return -1; viu = ns; return p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === 'Grizzly Bears'); });
  igual(viu.sort(), ['Forest', 'Grizzly Bears'], 'opções: só as permanentes moídas'); igual(naZona(e, 0, 'mao'), ['Grizzly Bears']);
  igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Lightning Bolt', 'Sol Ring']);
});
prova('Wrenn and Realmbreaker', 'seus terrenos têm "{T}: uma mana de qualquer cor"', () => {
  const e = cena({ campo: [[0, wrenn], [0, 'Wastes']] }); const w = objN(e, 0, 'Wastes');
  ok(M.fontesDeMana(e, 0).some((x: any) => x.id === w.id && x.pacotes.length >= 5), 'Wastes dá qualquer cor');
});

// ---------- lote 96: gatilho atrasado no próximo passo final leva ao cemitério o que ainda está no exílio ----------
const spawns = (e: any) => e.campo.filter((id: number) => e.objs[id].ctrl === 0 && (M.dadoDe(e, e.objs[id]).sub || []).includes('Spawn')).map((id: number) => e.objs[id]);
const aoFinal = (e: any) => {   // até o passo final respondendo pronto/passar (ficha com pressa abre a pergunta de atacar); o avancar põe o gatilho na pilha
  const fim = (x: any) => x.turno.passo === 'final';
  for (let g = 0; !fim(e) && g < 100; g++) { M.avancar(e, fim); if (!fim(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar')), fim); }
  M.avancar(e); resolveTudo(e);
};   // passarAte para antes da prioridade: o avancar põe o gatilho do passo final na pilha
const glimpse = (terreno: boolean) => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Glimpse the Impossible']] });
  e.por(0, 'Opt', { zona: 'exilio' });   // já estava no exílio antes: fica
  topo(e, 0, ['Forest', 'Lightning Bolt', 'Grizzly Bears']);
  M.avancar(e); conj(e, 'Glimpse the Impossible'); resolveTudo(e);
  igual(exiladas(e, 0).sort(), ['Forest', 'Grizzly Bears', 'Lightning Bolt', 'Opt'], 'exilou as 3 do topo');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(e.jogs[1].vida, 37, 'jogou o Bolt do exílio');
  if (terreno) { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'); resolveTudo(e); ok(noCampo(e, 0).includes('Forest'), 'Forest jogada do exílio'); }
  aoFinal(e); return e;
};
prova('Glimpse the Impossible', 'exila o topo 3 e joga neste turno; no passo final as que ficaram vão ao cemitério e viram Eldrazi Spawn', () => {
  const e = glimpse(false);
  igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Glimpse the Impossible', 'Grizzly Bears', 'Lightning Bolt'], 'Forest e Bears foram ao cemitério');
  igual(exiladas(e, 0), ['Opt'], 'a que já estava no exílio fica');
  const f = spawns(e); igual(f.length, 2, 'duas fichas'); igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [0, 1], '0/1');
  ok(!(M.dadoDe(e, f[0]).cores || ''), 'incolor');
  // "Sacrifice this token: Add {C}": fonte de mana com {C} (o resolveTudo já passou o turno: a prioridade é do oponente)
  const fs = M.fontesDeMana(e, 0).filter((x: any) => x.id === f[0].id); ok(fs.flatMap((x: any) => x.pacotes).some((p: any) => p.C === 1), 'sacrifique: {C}');
});
prova('Glimpse the Impossible', 'jogou o Forest como terreno: sobra 1 no exílio e sai 1 ficha', () => {
  const e = glimpse(true);
  ok(noCampo(e, 0).includes('Forest'), 'Forest fica no campo'); igual(spawns(e).length, 1, 'uma ficha (só o Bears)');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Bears no cemitério');
});
prova('Mnemonic Betrayal', 'exila os cemitérios dos oponentes; conjura de lá com mana de qualquer tipo; no passo final o resto volta ao dono', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Mnemonic Betrayal']] });
  for (const n of ['Counterspell', 'Grizzly Bears', 'Forest']) e.por(1, n, { zona: 'cemiterio' });
  e.por(0, 'Opt', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Mnemonic Betrayal'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), [], 'cemitério do oponente exilado'); igual(exiladas(e, 1).sort(), ['Counterspell', 'Forest', 'Grizzly Bears']);
  igual(naZona(e, 0, 'cemiterio'), ['Opt'], 'o seu fica'); igual(exiladas(e, 0), ['Mnemonic Betrayal'], 'a Betrayal vai ao exílio');
  ok(podeConjurar(e, 'Grizzly Bears'), 'Bears ({1}{G}) pago com Wastes');
  ok(!e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id]?.n === 'Forest'), 'Forest não se joga (só mágicas)');
  conj(e, 'Grizzly Bears'); resolveTudo(e); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Bears seu no campo');
  aoFinal(e);
  igual(naZona(e, 1, 'cemiterio').sort(), ['Counterspell', 'Forest'], 'voltam ao cemitério do dono'); igual(exiladas(e, 1), []);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Bears conjurado fica');
});

// ---------- lote 97: Lion's Eye Diamond — descartar a mão é custo; só com prioridade ("activate only as an instant") ----------
const led = "Lion's Eye Diamond";
// ativa direto pela fonte: com a mão descartada não sobra jogada e o laço de prioridade passa sozinho (a reserva esvaziaria)
const fonteLed = (e: any, o = { soVirar: false }) => M.fontesDeMana(e, 0, o).find((f: any) => f.id === objN(e, 0, led).id);
const usaLed = (e: any, cor = 'R') => { const fo = fonteLed(e)!; ok(fo, 'LED ativável com prioridade'); M.ativarMana(e, 0, fo.id, fo.k, fo.pacotes.findIndex((p: any) => p[cor] === 3)); };
prova("Lion's Eye Diamond", 'descarta a mão e sacrifica: três manas de UMA cor', () => {
  const e = cena({ campo: [[0, led]], mao: [[0, 'Grizzly Bears'], [0, 'Forest']] });
  const pk = fonteLed(e)!.pacotes; ok([...'WUBRG'].every(c => pk.some((p: any) => p[c] === 3)), 'qualquer uma das 5 cores');
  ok(pk.every((p: any) => Object.values(p).filter(v => v).length === 1), 'nunca mistura cores');
  usaLed(e, 'R'); igual(e.jogs[0].reserva.R, 3, 'RRR');
  igual(naZona(e, 0, 'mao'), [], 'mão vazia'); igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Grizzly Bears', led], 'mão e LED no cemitério');
});
prova("Lion's Eye Diamond", 'não paga mágica sendo conjurada: a mana tem que estar na reserva antes', () => {
  const e = cena({ campo: [[0, led]], mao: [[0, 'Grizzly Bears']] });
  ok(!fonteLed(e, { soVirar: true }), 'fora das fontes para pagar'); ok(!podeConjurar(e, 'Grizzly Bears'), 'Bears não aparece só com o LED');
});
prova("Lion's Eye Diamond", 'com a mão vazia também ativa (descartar mão vazia é pagável)', () => {
  const e = cena({ campo: [[0, led]] });
  usaLed(e, 'G'); igual(e.jogs[0].reserva.G, 3); ok(naZona(e, 0, 'cemiterio').includes(led), 'sacrificado');
});

// ---------- lote 98: Molten Duplication (pressa e sacrifício são efeito, não da ficha) e Starfall Invocation (presente) ----------
const fichaDe = (e: any, n: string) => e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === n && o.ficha);
prova('Molten Duplication', 'ficha cópia de criatura sua, também artefato, com pressa; sacrificada no próximo passo final', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, 'Grizzly Bears']], mao: [[0, 'Molten Duplication']] });
  M.avancar(e); conj(e, 'Molten Duplication'); resolveTudo(e);
  const f = fichaDe(e, 'Grizzly Bears'); ok(f, 'ficha cópia'); ok(M.temTipo(e, f, 'Artifact') && M.temTipo(e, f, 'Creature'), 'artefato e criatura');
  ok(M.temKw(e, f, 'pressa'), 'pressa'); aoFinal(e);
  ok(!fichaDe(e, 'Grizzly Bears'), 'sacrificada no passo final'); igual(noCampo(e, 0).filter((n: string) => n === 'Grizzly Bears').length, 1, 'o original fica');
});
prova('Molten Duplication', 'cópia da ficha (Spark Double) é artefato, mas não herda pressa nem o sacrifício', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), ...terrenos(4, 0, 'Island'), [0, 'Grizzly Bears']], mao: [[0, 'Molten Duplication'], [0, 'Spark Double']] });
  M.avancar(e); conj(e, 'Molten Duplication'); resolveTudo(e); const f = fichaDe(e, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Spark Double'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.ops.findIndex((o: any) => (o.o ?? o.id) === f.id));
  const s: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Grizzly Bears' && !o.ficha && o.id !== objN(e, 0, 'Grizzly Bears').id) || e.campo.map((id: number) => e.objs[id]).find((o: any) => !o.ficha && mais1(o) === 1);
  ok(s, 'Spark Double entrou como cópia da ficha'); ok(M.temTipo(e, s, 'Artifact'), 'artefato (é copiável)'); ok(!M.temKw(e, s, 'pressa'), 'sem pressa');
  aoFinal(e); ok(!fichaDe(e, 'Grizzly Bears'), 'a ficha foi sacrificada'); ok(e.campo.includes(s.id), 'o Spark Double fica');
});
const starfall = (presente: boolean) => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, 'Starfall Invocation']] });
  e.por(0, 'Serra Angel', { zona: 'cemiterio' }); const m1 = e.jogs[1].zonas.mao.length;
  M.avancar(e); conj(e, 'Starfall Invocation'); resolveTudo(e, (p: any) => { return p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!(o.v && o.v.presente) === presente) : p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Grizzly Bears'); });
  return { e, m1 };
};
prova('Starfall Invocation', 'com o presente: oponente compra 1, destrói todas; volta uma criatura sua destruída assim', () => {
  const { e, m1 } = starfall(true);
  igual(e.jogs[1].zonas.mao.length - m1, 1, 'o oponente comprou'); igual(noCampo(e, 1), [], 'Elves destruído'); ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'Elves no cemitério dele');
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Bears voltou'); ok(naZona(e, 0, 'cemiterio').includes('Serra Angel'), 'a Serra (que já estava lá) não volta');
});
prova('Starfall Invocation', 'sem o presente: destrói todas e nada volta', () => {
  const { e, m1 } = starfall(false);
  igual(e.jogs[1].zonas.mao.length - m1, 0, 'não comprou'); ok(!noCampo(e).some((n: string) => ['Grizzly Bears', 'Llanowar Elves'].includes(n)), 'nenhuma criatura');
});

// ---------- lote 99: Tarrian's Journal — "{2}, {T}, descarte a mão: transforme" (custo descartarMao) ----------
const jornal = "Tarrian's Journal";
const viraJornal = (e: any) => { M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === jornal).length; ok(k > 0, 'pode ativar'); ativa(e, jornal, k - 1); resolveTudo(e); };
const tumba = (e: any) => { const o = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n === jornal); return o && M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Artifact'); };
prova("Tarrian's Journal", '{2}, {T}, descarte a mão: transforma em The Tomb of Aclazotz (terreno)', () => {
  const e = cena({ campo: [[0, jornal], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Grizzly Bears'], [0, 'Forest']] });
  viraJornal(e); igual(naZona(e, 0, 'mao'), [], 'mão descartada'); igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Grizzly Bears']);
  ok(tumba(e), 'virou terreno (Tomb of Aclazotz)');
});
prova("Tarrian's Journal", 'com a mão vazia também transforma', () => {
  const e = cena({ campo: [[0, jornal], ...terrenos(2, 0, 'Swamp')] }); viraJornal(e); ok(tumba(e), 'virou terreno');
});
prova("Tarrian's Journal", '{T}, sacrifique outro artefato ou criatura: compra 1 (velocidade de feitiço)', () => {
  const e = cena({ campo: [[0, jornal], [0, 'Grizzly Bears']] }); const m0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); ativa(e, jornal, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Grizzly Bears'));
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'sacrificou o urso'); igual(e.jogs[0].zonas.mao.length - m0, 1, 'comprou');
});

// ---------- lote 100: Rise of the Witch-king (cada jogador sacrifica; se você sacrificou, pode devolver OUTRO permanente) ----------
const witch = (campo: any[], cemit: string[], escolhe = (_e: any, _p: any) => -1) => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...terrenos(2, 0, 'Wastes'), ...campo], mao: [[0, 'Rise of the Witch-king']] });
  for (const n of cemit) e.por(0, n, { zona: 'cemiterio' });
  const vistos: string[] = [];
  M.avancar(e); conj(e, 'Rise of the Witch-king');
  resolveTudo(e, (p: any) => { for (const o of p.ops) { const n = e.objs[o.o ?? o.id]?.n; if (n && e.objs[o.o ?? o.id].zona === 'cemiterio') vistos.push(n); } const k = escolhe(e, p); return k >= 0 ? k : sim(p); });
  return { e, vistos };
};
const pegaN = (n: string) => (e: any, p: any) => p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === n && e.objs[o.o ?? o.id].zona === 'cemiterio');
prova('Rise of the Witch-king', 'cada jogador sacrifica uma criatura; você sacrificou: pode devolver outro permanente do cemitério', () => {
  const { e, vistos } = witch([[0, 'Grizzly Bears'], [1, 'Llanowar Elves']], ['Sol Ring'], pegaN('Sol Ring'));
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears') && naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'os dois sacrificaram');
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou'); ok(!vistos.includes('Grizzly Bears'), 'o sacrificado não aparece para escolher');
});
prova('Rise of the Witch-king', 'criatura que já estava no cemitério pode voltar (só a sacrificada fica de fora)', () => {
  const { e } = witch([[0, 'Grizzly Bears'], [1, 'Llanowar Elves']], ['Hill Giant'], pegaN('Hill Giant'));
  ok(noCampo(e, 0).includes('Hill Giant') && !noCampo(e, 0).includes('Grizzly Bears'), 'Hill Giant voltou; Bears no cemitério');
});
prova('Rise of the Witch-king', 'você não sacrificou criatura: nada volta', () => {
  const { e } = witch([[1, 'Llanowar Elves']], ['Sol Ring'], pegaN('Sol Ring'));
  ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'o oponente sacrificou'); ok(naZona(e, 0, 'cemiterio').includes('Sol Ring') && !noCampo(e, 0).includes('Sol Ring'), 'Sol Ring fica');
});

// ---------- lote 101: Turntimber Symbiosis (olha 7; criatura no campo; VM ≤ 3 já ENTRA com três +1/+1) ----------
const simbiose = (topo: string[], campo: any[] = [], f = (_e: any, _p: any) => -1) => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), ...terrenos(4, 0, 'Wastes'), ...campo], mao: [[0, 'Turntimber Symbiosis']] });
  for (const n of [...topo].reverse()) e.por(0, n, { zona: 'grimorio' });   // topo = fim do array: o 1º da lista fica no topo
  M.avancar(e); conj(e, 'Turntimber Symbiosis'); resolveTudo(e, (p: any) => { const k = f(e, p); return k >= 0 ? k : sim(p); });
  return e;
};
const pegaCria = (n: string) => (e: any, p: any) => p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === n);
prova('Turntimber Symbiosis', 'olha 7: criatura de VM ≤ 3 entra com três +1/+1; o resto vai ao fundo', () => {
  const e = simbiose(['Forest', 'Grizzly Bears', 'Forest'], [], pegaCria('Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); ok(b, 'Bears no campo'); igual(mais1(b), 3); igual([M.poder(e, b), M.resistencia(e, b)], [5, 5]);
  const g = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n); igual(g.slice(0, 6).filter((n: string) => n === 'Forest').length, 2, 'as 6 olhadas que sobraram vão ao fundo (fundo = começo do array)'); igual(g.length, 33 - 1, 'só o Bears saiu do grimório');
});
prova('Turntimber Symbiosis', 'criatura de VM maior que 3 entra sem marcadores', () => {
  const e = simbiose(['Forest', 'Serra Angel', 'Forest'], [], pegaCria('Serra Angel')); const a = objN(e, 0, 'Serra Angel'); ok(a, 'Serra no campo'); igual(mais1(a), 0);
});
prova('Turntimber Symbiosis', 'entra COM os marcadores (Hardened Scales soma um: 4)', () => {
  const e = simbiose(['Grizzly Bears'], [[0, 'Hardened Scales']], pegaCria('Grizzly Bears')); igual(mais1(objN(e, 0, 'Grizzly Bears')), 4);
});

// ---------- lote 102: Manabarbs (quem vira o terreno para mana toma 1; é sempre o controlador do terreno) ----------
prova('Manabarbs', 'Manabarbs seu: pagar Llanowar Elves com Forest, você toma 1', () => {
  const e = cena({ campo: [[0, 'Manabarbs'], [0, 'Forest']], mao: [[0, 'Llanowar Elves']] });
  M.avancar(e); conj(e, 'Llanowar Elves'); resolveTudo(e); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elves entrou'); igual(e.jogs[0].vida, 39); igual(e.jogs[1].vida, 40);
});
prova('Manabarbs', 'Manabarbs do oponente: pagar Grizzly Bears com dois terrenos dá 2 em quem pagou (não no dono)', () => {
  const e = cena({ campo: [[1, 'Manabarbs'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] });
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Bears entrou'); igual(e.jogs[0].vida, 38); igual(e.jogs[1].vida, 40);
});
prova('Manabarbs', 'pagar com artefato (Sol Ring paga Mind Stone) não dispara', () => {
  const e = cena({ campo: [[1, 'Manabarbs'], [0, 'Sol Ring']], mao: [[0, 'Mind Stone']] });
  M.avancar(e); conj(e, 'Mind Stone'); resolveTudo(e); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone entrou'); igual(e.jogs[0].vida, 40);
});
