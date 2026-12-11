// src/motor/testes/prova/lathril.test.ts — T69: deck de exemplo da Lathril, jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1, podeConjurar } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const fo = (n: number) => terrenos(n, 0, 'Forest'), sw = (n: number) => terrenos(n, 0, 'Swamp');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const elfo = (n = 'Llanowar Elves') => [0, n];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
// todas as habilidades de mana do objeto juntas (a própria vem antes da dada: Wastes {C}, depois a da Lantern)
const fonte = (e: any, o: any) => { o.virada = false; const fs = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id); return { id: o.id, pacotes: fs.flatMap((x: any) => x.pacotes) as any[] }; };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };

prova('Lathril, Blade of the Elves', 'ameaça; dano de combate em jogador: tantos Elfos 1/1', () => {
  const e = cena({ campo: [[0, 'Lathril, Blade of the Elves']] }); ok(M.temKw(e, objN(e, 0, 'Lathril, Blade of the Elves'), 'ameaca'), 'ameaça');
  ataca(e, ['Lathril, Blade of the Elves']); igual(fichas(e).length, 2);
});
prova('Lathril, Blade of the Elves', '{T} + virar dez Elfos: oponentes perdem 10 e você ganha 10', () => {
  const e = cena({ campo: [[0, 'Lathril, Blade of the Elves'], ...Array(10).fill(elfo())], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Lathril, Blade of the Elves'); resolveTudo(e); igual([e.jogs[1].vida, e.jogs[0].vida], [30, 50]);
});
prova('Banner of Kinship', 'escolhe tipo; entra com 1 marcador por criatura sua do tipo; elas +1/+1 por marcador', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), elfo(), elfo()], mao: [[0, 'Banner of Kinship']] });
  joga(e, 'Banner of Kinship', (p: any) => p.tipo === 'tipoCriatura' || p.tipo === 'tipo' ? Math.max(0, p.ops.findIndex((o: any) => JSON.stringify(o).includes('Elf'))) : -1);
  igual(pt(e, objN(e, 0, 'Llanowar Elves')), [3, 3]);
});
prova('Deathcap Glade', 'entra virado a menos que 2 ou mais outros terrenos', () => {
  const e = cena({ campo: fo(1), mao: [[0, 'Deathcap Glade']] }); ok(jogaTerreno(e, 'Deathcap Glade').virada, 'virado');
  const f = cena({ campo: fo(2), mao: [[0, 'Deathcap Glade']] }); ok(!jogaTerreno(f, 'Deathcap Glade').virada, 'desvirado');
});
prova('Gilt-Leaf Palace', 'revela Elfo da mão para entrar desvirado', () => {
  const e = cena({ mao: [[0, 'Gilt-Leaf Palace']] }); ok(jogaTerreno(e, 'Gilt-Leaf Palace', sim).virada, 'sem Elfo: virado');
  const f = cena({ mao: [[0, 'Gilt-Leaf Palace'], [0, 'Llanowar Elves']] }); ok(!jogaTerreno(f, 'Gilt-Leaf Palace', sim).virada, 'com Elfo: desvirado');
});
prova('Golgari Rot Farm', 'entra virado e devolve um terreno à mão', () => {
  const e = cena({ campo: fo(1), mao: [[0, 'Golgari Rot Farm']] }); const t = jogaTerreno(e, 'Golgari Rot Farm'); ok(t.virada, 'virado'); igual(naZona(e, 0, 'mao'), ['Forest']);
});
prova('Jungle Hollow', 'entra virado; ganha 1', () => { const e = cena({ mao: [[0, 'Jungle Hollow']] }); ok(jogaTerreno(e, 'Jungle Hollow').virada, 'virado'); igual(e.jogs[0].vida, 41); });
prova('Necroblossom Snarl', 'revela Pântano ou Floresta da mão para entrar desvirado', () => {
  const e = cena({ mao: [[0, 'Necroblossom Snarl']] }); ok(jogaTerreno(e, 'Necroblossom Snarl', sim).virada, 'virado');
  const f = cena({ mao: [[0, 'Necroblossom Snarl'], [0, 'Forest']] }); ok(!jogaTerreno(f, 'Necroblossom Snarl', sim).virada, 'desvirado');
});
prova('Overgrown Tomb', 'pode pagar 2 de vida para entrar desvirado', () => {
  const e = cena({ mao: [[0, 'Overgrown Tomb']] }); const t = jogaTerreno(e, 'Overgrown Tomb', (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1);
  ok(!t.virada && e.jogs[0].vida === 38, 'pagou');
});
prova('Undergrowth Stadium', 'entra virado a menos que 2+ oponentes', () => {
  const e = cena({ mao: [[0, 'Undergrowth Stadium']] }); ok(jogaTerreno(e, 'Undergrowth Stadium').virada, 'virado');
  const f = cena({ jogs: 3, mao: [[0, 'Undergrowth Stadium']] }); ok(!jogaTerreno(f, 'Undergrowth Stadium').virada, 'desvirado');
});
prova('Woodland Cemetery', 'entra virado a menos que Pântano ou Floresta', () => {
  const e = cena({ mao: [[0, 'Woodland Cemetery']] }); ok(jogaTerreno(e, 'Woodland Cemetery').virada, 'virado');
  const f = cena({ campo: sw(1), mao: [[0, 'Woodland Cemetery']] }); ok(!jogaTerreno(f, 'Woodland Cemetery').virada, 'desvirado');
});
prova('Yavimaya, Cradle of Growth', 'cada terreno também é Floresta', () => {
  const e = cena({ campo: [[0, 'Yavimaya, Cradle of Growth'], [1, 'Island']] }); ok(M.dadoDe(e, objN(e, 1, 'Island')).sub.includes('Forest'), 'Ilha é Floresta');
});
prova('Abomination of Llanowar', 'P/R = Elfos seus + cartas de Elfo no seu cemitério; vigilância, ameaça', () => {
  const e = cena({ campo: [[0, 'Abomination of Llanowar'], elfo()] }); e.por(0, 'Elvish Mystic', { zona: 'cemiterio' });
  igual(pt(e, objN(e, 0, 'Abomination of Llanowar')), [3, 3]);
});
prova('Beast Whisperer', 'conjurar criatura: compra 1', () => { const e = cena({ campo: [[0, 'Beast Whisperer'], ...fo(1)], mao: [[0, 'Llanowar Elves']] }); joga(e, 'Llanowar Elves'); igual(mao(e), 1); });
prova('Circle of Dreams Druid', '{T}: {G} por criatura sua', () => {
  const e = cena({ campo: [[0, 'Circle of Dreams Druid'], elfo(), elfo()] }); igual(fonte(e, objN(e, 0, 'Circle of Dreams Druid')).pacotes[0].G, 3);
});
prova('Craterhoof Behemoth', 'pressa; ao entrar suas criaturas +X/+X e atropelar (X = criaturas suas)', () => {
  const e = cena({ campo: [...fo(8), elfo()], mao: [[0, 'Craterhoof Behemoth']] }); joga(e, 'Craterhoof Behemoth');
  const l = objN(e, 0, 'Llanowar Elves'); igual(pt(e, l), [3, 3]); ok(M.temKw(e, l, 'atropelar'), 'atropelar');
});
prova('Elves of Deep Shadow', '{T}: {B} com 1 de dano em você', () => {
  const e = cena({ campo: [[0, 'Elves of Deep Shadow']], mao: [[0, 'Cremate']] }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });   // Cremate precisa de alvo
  ok(podeConjurar(e, 'Cremate'), '{B}');
});
prova('Elvish Champion', 'outros Elfos +1/+1', () => { const e = cena({ campo: [[0, 'Elvish Champion'], elfo()] }); igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2]); });
prova('Elvish Harbinger', '{T}: uma mana de qualquer cor; ao entrar pode pôr um Elfo no topo', () => {
  const e = cena({ campo: [[0, 'Elvish Harbinger']] }); igual(fonte(e, objN(e, 0, 'Elvish Harbinger')).pacotes.length, 5);
});
prova('Ezuri, Renegade Leader', '{2}{G}{G}{G}: Elfos seus +3/+3 e atropelar', () => {
  const e = cena({ campo: [[0, 'Ezuri, Renegade Leader'], elfo(), ...fo(5)], mao: [[0, 'Swamp']] });
  M.avancar(e); ativa(e, 'Ezuri, Renegade Leader', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Ezuri, Renegade Leader').length - 1); resolveTudo(e);
  igual(pt(e, objN(e, 0, 'Llanowar Elves')), [4, 4]);
});
prova('Imperious Perfect', 'outros Elfos +1/+1; {G}, {T}: Elfo Guerreiro 1/1', () => {
  const e = cena({ campo: [[0, 'Imperious Perfect'], ...fo(1)], mao: [[0, 'Swamp']] }); M.avancar(e); ativa(e, 'Imperious Perfect'); resolveTudo(e);
  igual(pt(e, fichas(e)[0]), [2, 2]);
});
prova('Lys Alana Huntmaster', 'conjurar Elfo: pode criar Elfo 1/1', () => { const e = cena({ campo: [[0, 'Lys Alana Huntmaster'], ...fo(1)], mao: [[0, 'Llanowar Elves']] }); joga(e, 'Llanowar Elves', sim); igual(fichas(e).length, 1); });
prova("Morcant's Loyalist", 'outros Elfos +1/+1; ao morrer volta outro Elfo do cemitério à mão', () => {
  const e = cena({ campo: [[0, "Morcant's Loyalist"], elfo(), [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); e.por(0, 'Elvish Mystic', { zona: 'cemiterio' });
  igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2]);
  joga(e, 'Lightning Bolt', ou(alvoN(e, "Morcant's Loyalist"), alvoN(e, 'Elvish Mystic'))); ok(naZona(e, 0, 'mao').includes('Elvish Mystic'), 'voltou');
});
prova('Poison-Tip Archer', 'alcance, toque mortífero; outra criatura morre: oponentes perdem 1', () => {
  const e = cena({ campo: [[0, 'Poison-Tip Archer'], [0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears')); igual(e.jogs[1].vida, 39);
});
prova('Reclamation Sage', 'ao entrar pode destruir artefato ou encantamento alvo', () => {
  const e = cena({ campo: fo(3), mao: [[0, 'Reclamation Sage']] }); e.por(1, 'Sol Ring'); joga(e, 'Reclamation Sage', ou(sim, alvoN(e, 'Sol Ring'))); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring']);
});
prova('Shaman of the Pack', 'ao entrar o oponente alvo perde = Elfos seus', () => {
  const e = cena({ campo: [...fo(2), ...sw(1), elfo()], mao: [[0, 'Shaman of the Pack']] }); joga(e, 'Shaman of the Pack', alvoJ(1)); igual(e.jogs[1].vida, 38);
});
prova('Skemfar Shadowsage', 'ao entrar: oponentes perdem X (X = maior grupo com tipo em comum)', () => {
  const e = cena({ campo: [...sw(4), elfo(), elfo()], mao: [[0, 'Skemfar Shadowsage']] }); joga(e, 'Skemfar Shadowsage', (p: any) => p.tipo === 'modo' ? 0 : -1); igual(e.jogs[1].vida, 37);
});
prova('Timberwatch Elf', '{T}: criatura alvo +X/+X (X = Elfos no campo)', () => {
  const e = cena({ campo: [[0, 'Timberwatch Elf'], elfo(), [0, 'Grizzly Bears']], mao: [[0, 'Swamp']] });
  M.avancar(e); ativa(e, 'Timberwatch Elf'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
});
prova('Wolverine Riders', 'outro Elfo seu entra: ganha vida = resistência', () => {
  const e = cena({ campo: [[0, 'Wolverine Riders'], ...fo(1)], mao: [[0, 'Llanowar Elves']] }); joga(e, 'Llanowar Elves'); igual(e.jogs[0].vida, 41);
});
prova('Crown of Skemfar', 'encantada +1/+1 por Elfo seu e alcance', () => {
  const e = cena({ campo: [...fo(4), [0, 'Grizzly Bears'], elfo(), elfo()], mao: [[0, 'Crown of Skemfar']] }); joga(e, 'Crown of Skemfar', alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'alcance'), 'alcance');
});
prova('Doubling Season', 'fichas e marcadores em dobro', () => {
  const e = cena({ campo: [[0, 'Doubling Season'], ...fo(2)], mao: [[0, "Krenko's Command"]] }); e.por(0, 'Mountain'); joga(e, "Krenko's Command"); igual(fichas(e).length, 4);
});
prova('Elderfang Venom', 'Elfo seu morre: oponentes perdem 1, você ganha 1', () => {
  const e = cena({ campo: [[0, 'Elderfang Venom'], elfo(), [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); joga(e, 'Lightning Bolt', alvoN(e, 'Llanowar Elves')); igual([e.jogs[1].vida, e.jogs[0].vida], [39, 41]);
});
prova('Elven Chorus', 'criaturas suas têm "{T}: uma mana de qualquer cor"', () => {
  const e = cena({ campo: [[0, 'Elven Chorus'], [0, 'Grizzly Bears']] }); igual(fonte(e, objN(e, 0, 'Grizzly Bears')).pacotes.length, 5);
});
prova('Moldervine Reclamation', 'criatura sua morre: ganha 1 e compra 1', () => {
  const e = cena({ campo: [[0, 'Moldervine Reclamation'], elfo(), [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); joga(e, 'Lightning Bolt', alvoN(e, 'Llanowar Elves')); igual([e.jogs[0].vida, mao(e)], [41, 1]);
});
prova('Prowess of the Fair', 'outro Elfo não ficha vai ao seu cemitério: pode criar Elfo 1/1', () => {
  const e = cena({ campo: [[0, 'Prowess of the Fair'], elfo(), [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); joga(e, 'Lightning Bolt', ou(alvoN(e, 'Llanowar Elves'), sim)); igual(fichas(e).length, 1);
});
prova("Assassin's Trophy", 'destrói permanente de oponente; ele pode buscar básico', () => {
  const e = cena({ campo: [...sw(1), ...fo(1)], mao: [[0, "Assassin's Trophy"]] }); e.por(1, 'Sol Ring');
  joga(e, "Assassin's Trophy", ou(alvoN(e, 'Sol Ring'), sim)); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring']);
});
prova('Elven Ambush', 'Elfo 1/1 por Elfo seu', () => { const e = cena({ campo: [...fo(4), elfo(), elfo()], mao: [[0, 'Elven Ambush']] }); joga(e, 'Elven Ambush'); igual(fichas(e).length, 2); });
prova('Elvish Promenade', 'Elfo 1/1 por Elfo seu', () => { const e = cena({ campo: [...fo(4), elfo(), elfo()], mao: [[0, 'Elvish Promenade']] }); joga(e, 'Elvish Promenade'); igual(fichas(e).length, 2); });
prova('Golgari Charm', 'modo: todas as criaturas −1/−1', () => {
  const e = cena({ campo: [...sw(1), ...fo(1)], mao: [[0, 'Golgari Charm']] }); e.por(1, 'Llanowar Elves'); joga(e, 'Golgari Charm', (p: any) => p.tipo === 'modo' ? 0 : -1); igual(noCampo(e, 1), []);
});
prova('Putrefy', 'destrói artefato ou criatura alvo', () => { const e = cena({ campo: [...sw(1), ...fo(2)], mao: [[0, 'Putrefy']] }); e.por(1, 'Grizzly Bears'); joga(e, 'Putrefy', alvoN(e, 'Grizzly Bears')); igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); });
prova('Vitalize', 'desvira suas criaturas', () => {
  const e = cena({ campo: [...fo(1), [0, 'Grizzly Bears', { virada: true }]], mao: [[0, 'Vitalize']] }); joga(e, 'Vitalize'); ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou');
});
prova('Tyvar Kell', '0: Elfo Guerreiro 1/1', () => {
  const e = cena({ campo: [[0, 'Tyvar Kell']], mao: [[0, 'Swamp']] }); M.avancar(e); ativa(e, 'Tyvar Kell', 1); resolveTudo(e); igual(fichas(e).length, 1);
});
prova('Tyvar Kell', 'Elfos seus têm "{T}: {B}"', () => {
  const e = cena({ campo: [[0, 'Tyvar Kell'], elfo()], mao: [[0, 'Swamp']] });
  ok(fonte(e, objN(e, 0, 'Llanowar Elves')).pacotes.some((p: any) => p.B === 1), 'Elfo dá {B}');
  M.avancar(e); ativa(e, 'Tyvar Kell', 1); resolveTudo(e); igual(fichas(e).length, 1);
});
prova('Shamanic Revelation', 'compra 1 por criatura sua; feroz: 4 de vida por criatura com poder 4+', () => {
  const e = cena({ campo: [...fo(5), elfo(), [0, 'Colossal Dreadmaw']], mao: [[0, 'Shamanic Revelation']] }); joga(e, 'Shamanic Revelation'); igual([mao(e), e.jogs[0].vida], [2, 44]);
});
prova('Harvest Season', 'busca básicos = criaturas viradas suas', () => {
  const e = cena({ campo: [...fo(3), [0, 'Grizzly Bears', { virada: true }]], mao: [[0, 'Harvest Season']] }); joga(e, 'Harvest Season'); igual(noCampo(e, 0).length, 5);
});
prova('Kindred Dominance', 'destrói as criaturas que não são do tipo escolhido', () => {
  const e = cena({ campo: [...sw(7), elfo()], mao: [[0, 'Kindred Dominance']] }); e.por(1, 'Grizzly Bears');
  joga(e, 'Kindred Dominance', (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => JSON.stringify(o).includes('Elf')) ? p.ops.findIndex((o: any) => JSON.stringify(o).includes('"Elf"')) : -1);
  ok(!noCampo(e, 1).includes('Grizzly Bears'), 'urso morreu'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elfo fica');
});
