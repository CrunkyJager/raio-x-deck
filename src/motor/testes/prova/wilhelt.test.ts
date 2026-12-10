// src/motor/testes/prova/wilhelt.test.ts — T69: deck do Wilhelt (oponente da Mesa, tribe:zombies), jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, podeConjurar, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1 } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => e.jogs[j].zonas.cemiterio.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const sw = (n: number) => terrenos(n, 0, 'Swamp'), is = (n: number) => terrenos(n, 0, 'Island');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const viraMana = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === n); };
// mata `alvo` do jogador j com um Bolt do jogador 0 (precisa de 1 Mountain e do Bolt na mão)
const bolt = (e: any, alvo: string, j = 0, f = (_p: any) => -1) => { M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoN(e, alvo, j), f)); };
const comBolt = (campo: any[], mais: any[] = []) => cena({ campo: [...terrenos(1), ...campo], mao: [[0, 'Lightning Bolt'], ...mais] });

prova('Wilhelt, the Rotcleaver', 'outro Zumbi seu sem decair morre: ficha 2/2 Zumbi com decair', () => {
  const e = comBolt([[0, 'Wilhelt, the Rotcleaver'], [0, 'Gravecrawler']]); bolt(e, 'Gravecrawler');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok(M.temKw(e, f[0], 'decair') || JSON.stringify(M.kwDe(e, f[0])).includes('decai'), 'decair: ' + JSON.stringify(M.kwDe(e, f[0])));
});
prova('Wilhelt, the Rotcleaver', 'no seu final pode sacrificar um Zumbi e comprar 1', () => {
  const e = cena({ campo: [[0, 'Wilhelt, the Rotcleaver'], [0, 'Gravecrawler']] });
  andaAte(e, 'limpeza', sim); igual(mao(e), 1); igual(noCampo(e, 0).length, 1 + fichas(e).length);
});
prova('Accursed Marauder', 'ao entrar cada jogador sacrifica uma criatura que não é ficha', () => {
  const e = cena({ campo: sw(2), mao: [[0, 'Accursed Marauder']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Accursed Marauder'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); igual(naZona(e, 0, 'cemiterio'), ['Accursed Marauder'], 'o único dele é ele mesmo');
});
prova('Fleshbag Marauder', 'ao entrar cada jogador sacrifica uma criatura', () => {
  const e = cena({ campo: [...sw(3), [0, 'Gravecrawler']], mao: [[0, 'Fleshbag Marauder']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Fleshbag Marauder'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); igual(cemit(e), 1);
});
prova('Apprentice Necromancer', '{B}, {T}, sacrifica: criatura alvo do seu cemitério volta ao campo', () => {
  const e = cena({ campo: [...sw(1), [0, 'Apprentice Necromancer']], mao: [[0, 'Forest']] }); e.por(0, 'Colossal Dreadmaw', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Apprentice Necromancer'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  ok(noCampo(e, 0).includes('Colossal Dreadmaw'), 'voltou'); igual(naZona(e, 0, 'cemiterio'), ['Apprentice Necromancer']);
});
reprovada('Apprentice Necromancer', 'a criatura que volta tem pressa e é sacrificada no próximo final', 'volta sem pressa (o modificar/gatilho atrasado miram o alvo do cemitério, que virou objeto novo no campo)', () => {
  const e = cena({ campo: [...sw(1), [0, 'Apprentice Necromancer']], mao: [[0, 'Forest']] }); e.por(0, 'Colossal Dreadmaw', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Apprentice Necromancer'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  const d = objN(e, 0, 'Colossal Dreadmaw'); ok(d && M.temKw(e, d, 'pressa'), 'voltou com pressa');
  andaAte(e, 'limpeza'); ok(!noCampo(e, 0).includes('Colossal Dreadmaw'), 'sacrificado no fim');
});
prova('Arcane Denial', 'anula a mágica; o dono dela compra até 2 e você 1 na próxima manutenção', () => {
  const e = cena({ campo: is(2), mao: [[0, 'Arcane Denial']] }); e.por(1, 'Grizzly Bears', { zona: 'mao' }); e.por(1, 'Forest'); e.por(1, 'Forest');
  e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Arcane Denial'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']);
  const m0 = mao(e, 0), m1 = mao(e, 1); andaAte(e, 'compra', sim);
  ok(mao(e, 0) - m0 >= 1, 'você comprou 1'); ok(mao(e, 1) - m1 >= 2, 'o dono comprou 2');
});
prova('Basalt Monolith', '{T}: {C}{C}{C}; não desvira no seu desvirar; {3}: desvira', () => {
  const e = cena({ campo: [[0, 'Basalt Monolith']], mao: [[0, 'Forest']] }); viraMana(e, 'Basalt Monolith'); igual(e.jogs[0].reserva.C, 3);
  const f = cena({ campo: [[0, 'Basalt Monolith', { virada: true }]], passo: 'desvirar' }); f.turno.feito = false; andaAte(f, 'manutencao');
  ok(objN(f, 0, 'Basalt Monolith').virada, 'continua virado');
});
prova('Bitter Triumph', 'custo adicional: descartar ou pagar 3 de vida; destrói criatura ou planeswalker', () => {
  const e = cena({ campo: sw(2), mao: [[0, 'Bitter Triumph']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Bitter Triumph'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  igual(naZona(e, 1, 'cemiterio'), ['Colossal Dreadmaw']); igual(e.jogs[0].vida, 37, 'sem carta para descartar paga 3');
});
prova('Brainstorm', 'compra 3 e põe 2 da mão no topo', () => {
  const e = cena({ campo: is(1), mao: [[0, 'Brainstorm']] }); const g0 = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); conj(e, 'Brainstorm'); resolveTudo(e); igual(mao(e), 1); igual(e.jogs[0].zonas.grimorio.length, g0 - 1);
});
prova('Brainsurge', 'compra 4 e põe 2 da mão no topo', () => {
  const e = cena({ campo: is(3), mao: [[0, 'Brainsurge']] }); const g0 = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); conj(e, 'Brainsurge'); resolveTudo(e); igual(mao(e), 2); igual(e.jogs[0].zonas.grimorio.length, g0 - 2);
});
prova('Carrion Feeder', 'não bloqueia; sacrifica uma criatura: +1/+1 nele', () => {
  const e = cena({ campo: [[0, 'Carrion Feeder'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Carrion Feeder'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined || o.o !== undefined) && e.objs[o.id ?? o.o].n === 'Grizzly Bears'));
  ok(!noCampo(e, 0).includes('Grizzly Bears'), 'sacrificou o urso');
  igual(mais1(objN(e, 0, 'Carrion Feeder')), 1);
});
prova('Cemetery Reaper', 'outros Zumbis +1/+1; {2}{B}, {T}: exila criatura de um cemitério e cria Zumbi 2/2', () => {
  const e = cena({ campo: [...sw(3), [0, 'Cemetery Reaper'], [0, 'Gravecrawler']], mao: [[0, 'Forest']] }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
  igual(pt(e, objN(e, 0, 'Gravecrawler')), [3, 2]);
  M.avancar(e); ativa(e, 'Cemetery Reaper'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [3, 3], '2/2 + lorde');
});
prova('Champion of the Perished', 'outro Zumbi seu entra: +1/+1 nele', () => {
  const e = cena({ campo: [...sw(1), [0, 'Champion of the Perished']], mao: [[0, 'Gravecrawler']] });
  M.avancar(e); conj(e, 'Gravecrawler'); resolveTudo(e); igual(mais1(objN(e, 0, 'Champion of the Perished')), 1);
});
prova('Cryptbreaker', '{1}{B}, {T}, descarta: Zumbi 2/2', () => {
  const e = cena({ campo: [...sw(2), [0, 'Cryptbreaker']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Cryptbreaker', 0); resolveTudo(e); igual(fichas(e).length, 1); igual(naZona(e, 0, 'cemiterio'), ['Forest']);
});
reprovada('Cryptbreaker', 'virar três Zumbis seus (pode ser ele mesmo): compra 1 e perde 1', 'o banco escreve virarOutros (exclui o Cryptbreaker): com ele + 2 Zumbis a habilidade nem é oferecida', () => {
  const f = cena({ campo: [[0, 'Cryptbreaker'], [0, 'Gravecrawler'], [0, 'Champion of the Perished']], mao: [[0, 'Forest']] });
  M.avancar(f); ativa(f, 'Cryptbreaker', f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Cryptbreaker').length - 1); resolveTudo(f);
  igual([mao(f), f.jogs[0].vida], [2, 39]);
});
prova('Death Baron', 'outros Zumbis e Esqueletos seus +1/+1 e toque mortífero', () => {
  const e = cena({ campo: [[0, 'Death Baron'], [0, 'Gravecrawler'], [0, 'Grizzly Bears']] });
  const g = objN(e, 0, 'Gravecrawler'); igual(pt(e, g), [3, 2]); ok(M.temKw(e, g, 'toqueMortifero'), 'toque');
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'toqueMortifero'), 'urso não'); ok(!M.temKw(e, objN(e, 0, 'Death Baron'), 'toqueMortifero'), 'ele mesmo não');
});
prova('Defile', 'criatura alvo −1/−1 por Pântano seu', () => {
  const e = cena({ campo: sw(3), mao: [[0, 'Defile']] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Defile'); resolveTudo(e, alvoN(e, 'Hill Giant')); igual(naZona(e, 1, 'cemiterio'), ['Hill Giant']);
});
prova('Diregraf Captain', 'toque mortífero; outros Zumbis +1/+1; outro Zumbi seu morre: oponente alvo perde 1', () => {
  const e = comBolt([[0, 'Diregraf Captain'], [0, 'Gravecrawler']]);
  igual(pt(e, objN(e, 0, 'Gravecrawler')), [3, 2]); bolt(e, 'Gravecrawler', 0, alvoJ(1)); igual(e.jogs[1].vida, 39);
});
prova('Diregraf Colossus', 'entra com +1/+1 por Zumbi no seu cemitério; conjurar Zumbi: ficha 2/2 virada', () => {
  const e = cena({ campo: sw(4), mao: [[0, 'Diregraf Colossus'], [0, 'Gravecrawler']] }); e.por(0, 'Champion of the Perished', { zona: 'cemiterio' }); e.por(0, 'Cryptbreaker', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Diregraf Colossus'); resolveTudo(e); igual(mais1(objN(e, 0, 'Diregraf Colossus')), 2);
  conj(e, 'Gravecrawler'); resolveTudo(e); const f = fichas(e); igual(f.length, 1); ok(f[0].virada, 'virada');
});
prova('Doomwake Giant', 'constelação: criaturas dos oponentes −1/−1 até o fim do turno', () => {
  const e = cena({ campo: sw(5), mao: [[0, 'Doomwake Giant']] }); e.por(1, 'Llanowar Elves'); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Doomwake Giant'); resolveTudo(e);
  igual(noCampo(e, 1), ['Grizzly Bears']); igual(pt(e, objN(e, 1, 'Grizzly Bears')), [1, 1]);
});
prova('Everflowing Chalice', 'multikicker {2}: entra com um marcador por chute; {T}: {C} por marcador', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, 'Everflowing Chalice']] });
  M.avancar(e); conj(e, 'Everflowing Chalice'); resolveTudo(e, (p: any) => p.tipo === 'x' || p.tipo === 'chute' || p.tipo === 'multichute' ? p.ops.length - 1 : -1);
  const c = objN(e, 0, 'Everflowing Chalice'); igual(c.marc.carga, 2, '4 de mana = 2 chutes');
  igual(M.fontesDeMana(e, 0).find((x: any) => x.id === c.id).pacotes[0].C, 2);
});
prova('Feral Ghoul', 'ameaça; outra criatura sua morre: +1/+1 nele', () => {
  const e = comBolt([[0, 'Feral Ghoul'], [0, 'Grizzly Bears']]); bolt(e, 'Grizzly Bears');
  igual(mais1(objN(e, 0, 'Feral Ghoul')), 1); ok(M.temKw(e, objN(e, 0, 'Feral Ghoul'), 'ameaca'), 'ameaça');
});
prova('Gleaming Overseer', 'ao entrar acumula Zumbis 1; fichas de Zumbi têm antimagia e ameaça', () => {
  const e = cena({ campo: [...sw(2), ...is(1)], mao: [[0, 'Gleaming Overseer']] });
  M.avancar(e); conj(e, 'Gleaming Overseer'); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1); igual(mais1(f[0]), 1); ok(M.temKw(e, f[0], 'antimagia') && M.temKw(e, f[0], 'ameaca'), 'antimagia e ameaça');
});
prova('Gravecrawler', 'não bloqueia; conjurável do cemitério se você controla um Zumbi', () => {
  const e = cena({ campo: [...sw(1), [0, 'Champion of the Perished']], mao: [[0, 'Forest']] }); const g = e.por(0, 'Gravecrawler', { zona: 'cemiterio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === g.id); resolveTudo(e); ok(noCampo(e, 0).includes('Gravecrawler'), 'do cemitério');
  const f = cena({ campo: sw(1), mao: [[0, 'Forest']] }); const h = f.por(0, 'Gravecrawler', { zona: 'cemiterio' });
  M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === h.id), 'sem Zumbi não');
});
prova('Gray Merchant of Asphodel', 'ao entrar cada oponente perde X (devoção a preto) e você ganha o total', () => {
  const e = cena({ jogs: 3, campo: [...sw(5), [0, 'Death Baron']], mao: [[0, 'Gray Merchant of Asphodel']] });
  M.avancar(e); conj(e, 'Gray Merchant of Asphodel'); resolveTudo(e);
  igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [36, 36, 48], 'devoção 2 + 2 = 4');
});
prova('Grim Guardian', 'constelação: cada oponente perde 1', () => {
  const e = cena({ jogs: 3, campo: sw(3), mao: [[0, 'Grim Guardian']] });
  M.avancar(e); conj(e, 'Grim Guardian'); resolveTudo(e); igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39]);
});
prova('Headless Rider', 'ele ou outro Zumbi seu (não ficha) morre: Zumbi 2/2', () => {
  const e = comBolt([[0, 'Headless Rider'], [0, 'Gravecrawler']]); bolt(e, 'Gravecrawler'); igual(fichas(e).length, 1);
});
prova('Hordewing Skaab', 'voar; outros Zumbis seus voam', () => {
  const e = cena({ campo: [[0, 'Hordewing Skaab'], [0, 'Gravecrawler'], [0, 'Grizzly Bears']] });
  ok(M.temKw(e, objN(e, 0, 'Gravecrawler'), 'voar'), 'Zumbi voa'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'urso não');
});
prova('Infernal Grasp', 'destrói criatura alvo; você perde 2', () => {
  const e = cena({ campo: sw(2), mao: [[0, 'Infernal Grasp']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Infernal Grasp'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  igual(naZona(e, 1, 'cemiterio'), ['Colossal Dreadmaw']); igual(e.jogs[0].vida, 38);
});
prova('Withering Torment', 'destrói criatura ou encantamento alvo; você perde 2', () => {
  const e = cena({ campo: sw(3), mao: [[0, 'Withering Torment']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Withering Torment'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  igual(naZona(e, 1, 'cemiterio'), ['Colossal Dreadmaw']); igual(e.jogs[0].vida, 38);
});
prova('Into the Flood Maw', 'volta criatura alvo de oponente à mão', () => {
  const e = cena({ campo: is(1), mao: [[0, 'Into the Flood Maw']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Into the Flood Maw'); resolveTudo(e, ou(alvoN(e, 'Colossal Dreadmaw'), (p: any) => p.tipo === 'talvez' ? 1 : -1));
  igual(naZona(e, 1, 'mao'), ['Colossal Dreadmaw']);
});
prova("Liliana's Mastery", 'Zumbis seus +1/+1; ao entrar dois Zumbis 2/2', () => {
  const e = cena({ campo: sw(5), mao: [[0, "Liliana's Mastery"]] });
  M.avancar(e); conj(e, "Liliana's Mastery"); resolveTudo(e); const f = fichas(e); igual(f.length, 2); igual(pt(e, f[0]), [3, 3]);
});
prova("Liliana, Death's Majesty", '+1: Zumbi 2/2 e moe 2', () => {
  const e = cena({ campo: [[0, "Liliana, Death's Majesty"]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, "Liliana, Death's Majesty", 0); resolveTudo(e); igual(fichas(e).length, 1); igual(cemit(e), 2);
});
prova("Liliana, Death's Majesty", '−3: volta criatura alvo do seu cemitério, agora também Zumbi preta', () => {
  const e = cena({ campo: [[0, "Liliana, Death's Majesty"]], mao: [[0, 'Forest']] }); e.por(0, 'Colossal Dreadmaw', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, "Liliana, Death's Majesty", 1); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  const d = objN(e, 0, 'Colossal Dreadmaw'); ok(d, 'voltou'); ok(M.dadoDe(e, d).sub.includes('Zombie'), 'Zumbi');
});
prova('Lord of the Accursed', 'outros Zumbis seus +1/+1', () => {
  const e = cena({ campo: [[0, 'Lord of the Accursed'], [0, 'Gravecrawler']] }); igual(pt(e, objN(e, 0, 'Gravecrawler')), [3, 2]);
});
prova('Midnight Reaper', 'criatura sua (não ficha) morre: 1 de dano em você e compra 1', () => {
  const e = comBolt([[0, 'Midnight Reaper'], [0, 'Grizzly Bears']]); bolt(e, 'Grizzly Bears'); igual([e.jogs[0].vida, mao(e)], [39, 1]);
});
prova('Undead Augur', 'ele ou outro Zumbi seu morre: compra 1 e perde 1', () => {
  const e = comBolt([[0, 'Undead Augur'], [0, 'Gravecrawler']]); bolt(e, 'Gravecrawler'); igual([e.jogs[0].vida, mao(e)], [39, 1]);
});
prova('Vengeful Dead', 'ele ou outro Zumbi morre: cada oponente perde 1', () => {
  const e = comBolt([[0, 'Vengeful Dead'], [0, 'Gravecrawler']]); bolt(e, 'Gravecrawler'); igual(e.jogs[1].vida, 39);
});
prova('Plague Belcher', 'ameaça; ao entrar dois −1/−1 em criatura sua; outro Zumbi seu morre: oponentes perdem 1', () => {
  const e = cena({ campo: sw(3), mao: [[0, 'Plague Belcher']] });
  M.avancar(e); conj(e, 'Plague Belcher'); resolveTudo(e); igual(objN(e, 0, 'Plague Belcher').marc['-1/-1'], 2);
});
prova('Necroduality', 'Zumbi seu (não ficha) entra: ficha cópia dele', () => {
  const e = cena({ campo: [...sw(1), [0, 'Necroduality']], mao: [[0, 'Gravecrawler']] });
  M.avancar(e); conj(e, 'Gravecrawler'); resolveTudo(e); igual(noCampo(e, 0).filter(n => n === 'Gravecrawler').length, 2);
});
prova('Noxious Ghoul', 'ele ou outro Zumbi entra: criaturas não-Zumbi −1/−1 até o fim do turno', () => {
  const e = cena({ campo: sw(5), mao: [[0, 'Noxious Ghoul']] }); e.por(1, 'Llanowar Elves');
  M.avancar(e); conj(e, 'Noxious Ghoul'); resolveTudo(e); igual(naZona(e, 1, 'cemiterio'), ['Llanowar Elves']);
});
prova('Stitcher\'s Supplier', 'ao entrar e ao morrer moe 3', () => {
  const e = cena({ campo: sw(1), mao: [[0, "Stitcher's Supplier"]] });
  M.avancar(e); conj(e, "Stitcher's Supplier"); resolveTudo(e); igual(cemit(e), 3);
});
reprovada('Talisman of Dominance', '{T}: {C}; ou {U}/{B} com 1 de dano em você (paga um Brainstorm)', 'fonte de mana com custo ou efeito extra ({1},{T}: / dano em você / {G},{T}:) não entra no pagamento: com só ela no campo a mágica nem aparece para conjurar', () => {
  const e = cena({ campo: [[0, 'Talisman of Dominance']], mao: [[0, 'Brainstorm']] });
  ok(podeConjurar(e, 'Brainstorm'), 'paga {U}'); conj(e, 'Brainstorm'); resolveTudo(e); igual(e.jogs[0].vida, 39);
});
prova('Springleaf Drum', '{T} + virar criatura sua: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Springleaf Drum'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] }); viraMana(e, 'Springleaf Drum'); resolveTudo(e);
  ok(objN(e, 0, 'Grizzly Bears').virada, 'virou o urso'); igual(Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + b, 0), 1);
});
prova('Tragic Slip', '−1/−1; mórbido (morreu criatura no turno): −13/−13', () => {
  const e = cena({ campo: sw(1), mao: [[0, 'Tragic Slip']] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Tragic Slip'); resolveTudo(e, alvoN(e, 'Hill Giant')); igual(pt(e, objN(e, 1, 'Hill Giant')), [2, 2]);
  const f = cena({ campo: [...sw(1), ...terrenos(1)], mao: [[0, 'Tragic Slip'], [0, 'Lightning Bolt']] }); f.por(1, 'Colossal Dreadmaw'); f.por(1, 'Grizzly Bears');
  bolt(f, 'Grizzly Bears', 1); conj(f, 'Tragic Slip'); resolveTudo(f, alvoN(f, 'Colossal Dreadmaw')); ok(!noCampo(f, 1).includes('Colossal Dreadmaw'), 'mórbido');
});
prova('Reality Shift', 'exila criatura alvo; o controlador manifesta o topo (2/2 virada para baixo)', () => {
  const e = cena({ campo: is(2), mao: [[0, 'Reality Shift']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Reality Shift'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  igual(naZona(e, 1, 'exilio'), ['Colossal Dreadmaw']); const m = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 1);
  igual(m.length, 1); igual(pt(e, m[0]), [2, 2]);
});
prova('Slip Out the Back', '+1/+1 na criatura alvo e ela sai de fase', () => {
  const e = cena({ campo: [...is(1), [0, 'Grizzly Bears']], mao: [[0, 'Slip Out the Back']] });
  M.avancar(e); conj(e, 'Slip Out the Back'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = e.objs[Object.keys(e.objs).map(Number).find(id => e.objs[id].n === 'Grizzly Bears')!]; igual(mais1(b), 1); igual(b.zona, 'faseado'); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'fora do campo');
});
prova('Duskmantle, House of Shadow', '{U}{B}, {T}: jogador alvo moe 1', () => {
  const e = cena({ campo: [[0, 'Duskmantle, House of Shadow'], ...is(1), ...sw(1)], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Duskmantle, House of Shadow', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Duskmantle, House of Shadow').length - 1); resolveTudo(e, alvoJ(1));
  igual(cemit(e, 1), 1);
});
prova('Nephalia Drownyard', '{1}{U}{B}, {T}: jogador alvo moe 3', () => {
  const e = cena({ campo: [[0, 'Nephalia Drownyard'], ...is(1), ...sw(2)], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Nephalia Drownyard', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Nephalia Drownyard').length - 1); resolveTudo(e, alvoJ(1));
  igual(cemit(e, 1), 3);
});
prova('Sunken Hollow', 'entra virado a menos que você controle 2 terrenos básicos', () => {
  const e = cena({ campo: sw(1), mao: [[0, 'Sunken Hollow']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(objN(e, 0, 'Sunken Hollow').virada, 'virado');
  const f = cena({ campo: sw(2), mao: [[0, 'Sunken Hollow']] }); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); ok(!objN(f, 0, 'Sunken Hollow').virada, 'desvirado');
});
