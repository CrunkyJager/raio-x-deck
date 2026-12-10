// src/motor/testes/prova/ivora.test.ts — T69: cartas do deck da Ivora (planejamento/decks/ivora.txt), jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, cena, M, ok, igual, conj, ativa, alvoObj, alvoJog, resolveTudo, naZona, noCampo, objN, mais1, mana, terrenos, tipos, respE, passarAte, ate, atacaCom, fecha, andaAte } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => e.jogs[j].zonas.cemiterio.length;

prova('Sol Ring', '{T}: adiciona {C}{C}', () => {
  const e = cena({ campo: [[0, 'Sol Ring']], mao: [[0, 'Forest']] });
  M.avancar(e); mana(e, 'Sol Ring');
  igual(e.jogs[0].reserva.C, 2); ok(objN(e, 0, 'Sol Ring').virada, 'virou');
});
prova('Mind Stone', '{T}: {C}; {1}, {T}, sacrifica: compra 1', () => {
  const e = cena({ campo: [[0, 'Mind Stone'], [0, 'Wastes']], mao: [[0, 'Forest']] });
  M.avancar(e); mana(e, 'Mind Stone'); igual(e.jogs[0].reserva.C, 1);
  const f = cena({ campo: [[0, 'Mind Stone'], [0, 'Wastes']], mao: [[0, 'Forest']] });
  M.avancar(f); ativa(f, 'Mind Stone'); resolveTudo(f);
  igual(mao(f), 2, 'comprou 1'); igual(naZona(f, 0, 'cemiterio'), ['Mind Stone']);
});
prova('Thought Vessel', '{T}: {C}; sem limite de mão', () => {
  const e = cena({ campo: [[0, 'Thought Vessel']], mao: [[0, 'Forest']] });
  M.avancar(e); mana(e, 'Thought Vessel'); igual(e.jogs[0].reserva.C, 1);
  const f = cena({ campo: [[0, 'Thought Vessel']], mao: Array(9).fill([0, 'Forest']), passo: 'final' });
  passarAte(f, 'limpeza'); M.avancar(f); ok(!f.perg || f.perg.tipo !== 'descartar', 'pediu descarte'); igual(mao(f), 9);
});
prova('Faithless Looting', 'compra 2 e descarta 2; flashback {2}{R} do cemitério e vai ao exílio', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, 'Faithless Looting'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Faithless Looting'); resolveTudo(e);
  igual(mao(e), 2, 'mão 2 - 1 + 2 - 2 = 2... '); igual(cemit(e), 3, 'Looting + 2 descartadas');
  M.avancar(e); ok(opsDe2(e).includes('Faithless Looting'), 'flashback oferecido: ' + tipos(e));
  conj(e, 'Faithless Looting'); resolveTudo(e);
  igual(naZona(e, 0, 'exilio'), ['Faithless Looting']); igual(mao(e), 2);
});
const opsDe2 = (e: any) => e.perg ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : [];
prova('Demand Answers', 'custo adicional: sacrificar artefato OU descartar; compra 2', () => {
  const e = cena({ campo: terrenos(2), mao: [[0, 'Demand Answers'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Demand Answers'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio').sort(), ['Demand Answers', 'Forest'], 'descartou a Forest'); igual(mao(e), 2);
  const f = cena({ campo: [...terrenos(2), [0, 'Sol Ring']], mao: [[0, 'Demand Answers']] });
  M.avancar(f); ok(opsDe2(f).includes('Demand Answers'), 'sem carta para descartar, sacrifica o artefato');
  conj(f, 'Demand Answers'); resolveTudo(f);
  ok(!noCampo(f).includes('Sol Ring'), 'sacrificou o Sol Ring'); igual(mao(f), 2);
});
prova('Thrill of Possibility', 'custo adicional: descartar 1; compra 2', () => {
  const e = cena({ campo: terrenos(2), mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Thrill of Possibility']); igual(mao(e), 2);
  const f = cena({ campo: terrenos(2), mao: [[0, 'Thrill of Possibility']] });
  M.avancar(f); ok(!opsDe2(f).includes('Thrill of Possibility'), 'sem carta para descartar não conjura');
});
prova('Cathartic Reunion', 'custo adicional: descartar 2; compra 3', () => {
  const e = cena({ campo: terrenos(2), mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Cathartic Reunion'); resolveTudo(e);
  igual(cemit(e), 3); igual(mao(e), 3);
  const f = cena({ campo: terrenos(2), mao: [[0, 'Cathartic Reunion'], [0, 'Forest']] });
  M.avancar(f); ok(!opsDe2(f).includes('Cathartic Reunion'), 'com 1 carta só não conjura');
});
prova('Change of Fortune', 'descarta a mão e compra 1 por carta descartada neste turno', () => {
  const e = cena({ campo: terrenos(6), mao: [[0, 'Thrill of Possibility'], [0, 'Change of Fortune'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e);   // descarta 1 (Forest), compra 2: mão = CoF + 2 Forest + 2
  igual(mao(e), 5);
  conj(e, 'Change of Fortune'); resolveTudo(e);   // descarta 4, total no turno 5 → compra 5
  igual(mao(e), 5, 'compra 5 (1 do Thrill + 4 agora)');
});
prova('Big Score', 'custo adicional: descartar 1; compra 2 e cria 2 Tesouros', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, 'Big Score'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Big Score'); resolveTudo(e);
  igual(mao(e), 2); igual(noCampo(e, 0).filter(n => n === 'Treasure').length, 2, 'tesouros: ' + noCampo(e, 0));
});
prova('Grab the Prize', 'descarta 1, compra 2; se a descartada não for terreno, 2 de dano em cada oponente', () => {
  for (const [carta, dano] of [['Forest', 0], ['Lightning Bolt', 2]] as const) {
    const e = cena({ jogs: 3, campo: terrenos(2), mao: [[0, 'Grab the Prize'], [0, carta]] });
    M.avancar(e); conj(e, 'Grab the Prize'); resolveTudo(e);
    igual(mao(e), 2, carta); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [40 - dano, 40 - dano, 40], carta);
  }
});
prova('Reforge the Soul', 'cada jogador descarta a mão e compra 7', () => {
  const e = cena({ campo: terrenos(5), mao: [[0, 'Reforge the Soul'], [0, 'Forest'], [1, 'Forest'], [1, 'Forest']] });
  M.avancar(e); conj(e, 'Reforge the Soul'); resolveTudo(e);
  igual([mao(e, 0), mao(e, 1)], [7, 7]); igual([cemit(e, 0), cemit(e, 1)], [2, 2]);
});
prova('Magus of the Wheel', '{1}{R}, {T}, sacrifica: cada jogador descarta a mão e compra 7', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Magus of the Wheel']], mao: [[0, 'Forest'], [1, 'Forest']] });
  M.avancar(e); ativa(e, 'Magus of the Wheel'); resolveTudo(e);
  igual([mao(e, 0), mao(e, 1)], [7, 7]); igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Magus of the Wheel']);
});
prova('Ox of Agonas', 'ao entrar: descarta a mão e compra 3', () => {
  const e = cena({ campo: terrenos(5), mao: [[0, 'Ox of Agonas'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Ox of Agonas'); resolveTudo(e);
  igual(mao(e), 3); igual(cemit(e), 4, 'as 4 Forest');
});
prova('Ivora, Insatiable Heir', 'ao entrar cria Sangue; descartar põe +1/+1; dano de combate em jogador cria Sangue', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, 'Ivora, Insatiable Heir'], [0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Ivora, Insatiable Heir'); resolveTudo(e);
  igual(noCampo(e, 0).filter(n => n === 'Blood').length, 1, 'Sangue ao entrar: ' + noCampo(e, 0));
  conj(e, 'Thrill of Possibility'); resolveTudo(e);
  igual(mais1(objN(e, 0, 'Ivora, Insatiable Heir')), 1, '+1/+1 ao descartar');
});

// ataca com `quem` (do jogador 0) no jogador 1 sem bloqueio e anda até a principal 2; f responde as perguntas do caminho
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p));
};
const fichas = (e: any, n: string, j = 0) => noCampo(e, j).filter(x => x === n).length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;

prova('Ivora, Insatiable Heir', 'atropelar; dano de combate em jogador cria Sangue', () => {
  const e = cena({ campo: [[0, 'Ivora, Insatiable Heir']] });
  const iv = objN(e, 0, 'Ivora, Insatiable Heir'); ok(M.temKw(e, iv, 'atropelar'), 'atropelar');
  ataca(e, ['Ivora, Insatiable Heir']);
  igual(e.jogs[1].vida, 39, 'Ivora 1/1'); igual(fichas(e, 'Blood'), 1, 'Sangue do dano: ' + noCampo(e, 0));
});
prova('Rakish Heir', 'Vampiro seu causa dano de combate a jogador: +1/+1 nele', () => {
  const e = cena({ campo: [[0, 'Rakish Heir'], [0, 'Falkenrath Gorger'], [0, 'Grizzly Bears']] });
  ataca(e, ['Falkenrath Gorger', 'Grizzly Bears']);
  igual([mais1(objN(e, 0, 'Falkenrath Gorger')), mais1(objN(e, 0, 'Grizzly Bears')), mais1(objN(e, 0, 'Rakish Heir'))], [1, 0, 0]);
});
prova('Stensia Masquerade', 'atacantes seus têm iniciativa; Vampiro que causa dano de combate a jogador ganha +1/+1', () => {
  const e = cena({ campo: [[0, 'Stensia Masquerade'], [0, 'Falkenrath Gorger'], [0, 'Grizzly Bears']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Falkenrath Gorger'));
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo !== 'atacantes');
  ok(M.temKw(e, objN(e, 0, 'Falkenrath Gorger'), 'primeiroAtaque'), 'atacante com iniciativa (' + e.turno.passo + ')');
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'primeiroAtaque'), 'quem não ataca não tem');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(mais1(objN(e, 0, 'Falkenrath Gorger')), 1);
});
prova('Glint-Horn Buccaneer', 'pressa; cada carta descartada: 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2), [0, 'Glint-Horn Buccaneer', { doente: true }]], mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  ok(M.temKw(e, objN(e, 0, 'Glint-Horn Buccaneer'), 'pressa'), 'pressa');
  M.avancar(e); conj(e, 'Cathartic Reunion'); resolveTudo(e);
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [40, 38, 38]);
});
prova('Magmakin Artillerist', 'descartou uma ou mais: tanto de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2), [0, 'Magmakin Artillerist']], mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Cathartic Reunion'); resolveTudo(e);
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [40, 38, 38]);
});
prova('Magmakin Artillerist', 'reciclagem {1}{R}: compra 1 e 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: terrenos(2), mao: [[0, 'Magmakin Artillerist']] });
  M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Magmakin Artillerist'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio'), ['Magmakin Artillerist']); igual(mao(e), 1);
  igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39]);
});
prova('Marauding Mako', 'descartou uma ou mais: tantos +1/+1', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Marauding Mako']], mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Cathartic Reunion'); resolveTudo(e);
  igual(mais1(objN(e, 0, 'Marauding Mako')), 2);
});
prova('Spider-Man, New Champion', 'descartou uma ou mais: tanto de dano em qualquer alvo', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Spider-Man, New Champion']], mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Cathartic Reunion');
  resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 38);
});
prova('Brallin, Skyshark Rider', 'cada carta descartada: +1/+1 no Brallin e 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2), [0, 'Brallin, Skyshark Rider']], mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Cathartic Reunion'); resolveTudo(e);
  igual(mais1(objN(e, 0, 'Brallin, Skyshark Rider')), 2); igual([e.jogs[1].vida, e.jogs[2].vida], [38, 38]);
});
prova('Monument to Endurance', 'cada descarte: escolhe um modo ainda não escolhido no turno (compra / Tesouro / oponentes perdem 3)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2), [0, 'Monument to Endurance']], mao: [[0, 'Cathartic Reunion'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Cathartic Reunion'); resolveTudo(e);
  const compra = mao(e) - 3, tes = fichas(e, 'Treasure'), perdeu = e.jogs[1].vida === 37 ? 1 : 0;
  igual(compra + tes + perdeu, 2, `modos: compra ${compra}, tesouro ${tes}, perde ${perdeu}`);
  ok(compra <= 1 && tes <= 1, 'repetiu modo'); igual(e.jogs[1].vida, e.jogs[2].vida, 'cada oponente');
});
prova('Ruby Medallion', 'mágicas vermelhas custam {1} a menos', () => {
  const sem = cena({ campo: terrenos(1), mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(sem); ok(!opsDe2(sem).includes('Thrill of Possibility'), 'sem o Medallion não dá');
  const e = cena({ campo: [...terrenos(1), [0, 'Ruby Medallion']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest'], [0, 'Sol Ring']] });
  M.avancar(e); ok(opsDe2(e).includes('Thrill of Possibility'), 'Thrill por {R}');
  conj(e, 'Thrill of Possibility'); resolveTudo(e, p => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Forest') : -1);
  igual(mao(e), 3, 'resolveu');
});
prova("Vampires' Vengeance", '2 de dano em cada criatura não-Vampiro; cria Sangue', () => {
  const e = cena({ campo: [...terrenos(3), [0, 'Falkenrath Gorger'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, "Vampires' Vengeance"]] });
  M.avancar(e); conj(e, "Vampires' Vengeance"); resolveTudo(e);
  ok(noCampo(e, 0).includes('Falkenrath Gorger'), 'o Vampiro 2/1 fica');
  ok(!noCampo(e).includes('Grizzly Bears'), 'os ursos morrem'); igual(fichas(e, 'Blood'), 1);
});
prova('Wedding Invitation', 'ao entrar compra 1; {T}, sacrifica: criatura alvo imbloqueável; Vampiro ganha vínculo', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Falkenrath Gorger']], mao: [[0, 'Wedding Invitation']] });
  M.avancar(e); conj(e, 'Wedding Invitation'); resolveTudo(e); igual(mao(e), 1, 'comprou');
  ativa(e, 'Wedding Invitation'); alvoObj(e, 'Falkenrath Gorger'); resolveTudo(e);
  const g = objN(e, 0, 'Falkenrath Gorger');
  ok(M.temKw(e, g, 'vinculoVida'), 'vínculo'); ok(!noCampo(e).includes('Wedding Invitation'), 'sacrificou');
  e.por(1, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.atk === g.id), 'ofereceu bloquear o imbloqueável'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42]);
});
prova('Elixir of Immortality', '{2}, {T}: ganha 5 e embaralha ele e o cemitério no grimório', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Elixir of Immortality']], mao: [[0, 'Forest']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); const g0 = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); ativa(e, 'Elixir of Immortality'); resolveTudo(e);
  igual(e.jogs[0].vida, 45); igual(cemit(e), 0); igual(e.jogs[0].zonas.grimorio.length, g0 + 2);
});
prova('Lightning Greaves', 'equipar {0}: a criatura ganha pressa e manto', () => {
  const e = cena({ campo: [[0, 'Lightning Greaves'], [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Lightning Greaves'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'pressa') && M.temKw(e, b, 'manto'), 'pressa e manto');
  ate(e, 'atacar'); ok(opsDe3(e).includes(b.id), 'ataca no turno em que entrou');
});
const opsDe3 = (e: any) => e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => o.id);
prova('Basilisk Collar', 'equipar {2}: toque mortífero e vínculo', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Basilisk Collar'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Basilisk Collar'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'toqueMortifero') && M.temKw(e, b, 'vinculoVida'), 'as duas');
  ataca(e, ['Grizzly Bears']); igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42]);
});
prova('Bitter Reunion', 'ao entrar pode descartar 1; se fizer, compra 2', () => {
  const e = cena({ campo: terrenos(2), mao: [[0, 'Bitter Reunion'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Bitter Reunion'); resolveTudo(e, sim);
  igual(naZona(e, 0, 'cemiterio'), ['Forest']); igual(mao(e), 2);
});
prova('Bitter Reunion', '{1}, sacrifica: suas criaturas ganham pressa', () => {
  const e = cena({ campo: [...terrenos(1), [0, 'Bitter Reunion'], [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Bitter Reunion'); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'pressa'); igual(naZona(e, 0, 'cemiterio'), ['Bitter Reunion']);
});
prova('Geier Reach Sanitarium', '{2}, {T}: cada jogador compra 1 e descarta 1', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Geier Reach Sanitarium']], mao: [[0, 'Forest'], [1, 'Forest']] });
  M.avancar(e); ativa(e, 'Geier Reach Sanitarium', opsAtv(e, 'Geier Reach Sanitarium') - 1); resolveTudo(e);
  igual([mao(e, 0), mao(e, 1)], [1, 1]); igual([cemit(e, 0), cemit(e, 1)], [1, 1]);
});
const opsAtv = (e: any, n: string) => e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length;
prova('Misty Knight, Hero for Hire', '{2}, {T}, descarta 1: compra 1 por carta descartada neste turno', () => {
  const e = cena({ campo: [...terrenos(4), [0, 'Misty Knight, Hero for Hire']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e);   // descartou 1; mão 1 + 2 = 3
  ativa(e, 'Misty Knight, Hero for Hire'); resolveTudo(e);         // descarta 1 (2 no turno) → compra 2
  igual(mao(e), 4); igual(cemit(e), 3);
});
prova('Squee, Goblin Nabob', 'na sua manutenção pode voltar do cemitério para a mão', () => {
  const e = cena({ passo: 'desvirar' }); e.turno.feito = false; e.por(0, 'Squee, Goblin Nabob', { zona: 'cemiterio' });
  andaAte(e, 'compra', sim);
  igual(naZona(e, 0, 'mao'), ['Squee, Goblin Nabob']);
});
prova('Anger', 'no cemitério e com Montanha: suas criaturas têm pressa', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { doente: true }]] }); e.por(0, 'Anger', { zona: 'cemiterio' });
  ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'sem Montanha não');
  e.por(0, 'Mountain'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'com Montanha sim');
  ok(!M.temKw(e, (e.por(1, 'Grizzly Bears')), 'pressa'), 'a do oponente não');
});
prova('Crucible of Worlds', 'pode jogar terrenos do cemitério', () => {
  const e = cena({ campo: [[0, 'Crucible of Worlds']] }); const f = e.por(0, 'Forest', { zona: 'cemiterio' });
  M.avancar(e); respE(e, o => o.a === 'terreno' && o.id === f.id);
  ok(noCampo(e, 0).includes('Forest'), 'jogou do cemitério');
});
prova('Bag of Holding', 'carta descartada vai do cemitério ao exílio; {2},{T}: compra e descarta', () => {
  const e = cena({ campo: [...terrenos(4), [0, 'Bag of Holding']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e);
  igual(naZona(e, 0, 'exilio'), ['Forest']); igual(naZona(e, 0, 'cemiterio'), ['Thrill of Possibility']);
  ativa(e, 'Bag of Holding'); resolveTudo(e); igual(mao(e), 2); igual(naZona(e, 0, 'exilio').length, 2);
});
prova('Surly Badgersaur', 'descarta terreno: Tesouro; descarta criatura: +1/+1', () => {
  const e = cena({ campo: [...terrenos(4), [0, 'Surly Badgersaur']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e); igual(fichas(e, 'Treasure'), 1);
  const f = cena({ campo: [...terrenos(4), [0, 'Surly Badgersaur']], mao: [[0, 'Thrill of Possibility'], [0, 'Grizzly Bears']] });
  M.avancar(f); conj(f, 'Thrill of Possibility'); resolveTudo(f); igual(mais1(objN(f, 0, 'Surly Badgersaur')), 1);
});
prova('Inti, Seneschal of the Sun', 'descartou: exila o topo e pode jogá-la', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Inti, Seneschal of the Sun']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e);
  const ex = e.jogs[0].zonas.exilio; igual(ex.length, 1, 'exilou o topo');
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === ex[0]), 'pode jogar o Wastes exilado');
});
prova('Containment Construct', 'descartou: pode exilar a carta e jogá-la neste turno', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Containment Construct']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e, sim);
  igual(naZona(e, 0, 'exilio'), ['Forest']);
  const f = e.jogs[0].zonas.exilio[0]; ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === f), 'pode jogar a Forest exilada');
});

// ---------- lote 1, parte 2 ----------
const escolhe = (nome: string) => (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.id !== undefined && p && o.a === 'descartar' && nomeDe(o.id) === nome) : -1;
let nomeDe = (_id: number) => '';
prova('Falkenrath Gorger', 'carta de Vampiro descartada tem loucura pelo custo de mana: conjura do exílio', () => {
  const e = cena({ campo: [...terrenos(5), [0, 'Falkenrath Gorger']], mao: [[0, 'Thrill of Possibility'], [0, 'Rakish Heir']] });
  nomeDe = id => e.objs[id].n;
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e, p => p.tipo === 'talvez' ? 0 : escolhe('Rakish Heir')(p));
  ok(noCampo(e, 0).includes('Rakish Heir'), 'Rakish Heir conjurado por loucura: ' + noCampo(e, 0) + ' | cem ' + naZona(e, 0, 'cemiterio'));
});
prova('Key to the City', '{T}, descarta 1: até uma criatura alvo não pode ser bloqueada', () => {
  const e = cena({ campo: [[0, 'Key to the City'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Key to the City'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio'), ['Forest']);
  const g = objN(e, 0, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.atk === g.id), 'ofereceu bloquear'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(e.jogs[1].vida, 38);
});
prova('Key to the City', 'ao desvirar pode pagar {2}: compra 1', () => {
  const e = cena({ campo: [[0, 'Key to the City', { virada: true }], ...terrenos(2)], passo: 'desvirar' }); e.turno.feito = false;
  andaAte(e, 'compra', sim);
  igual(mao(e), 1, 'pagou {2} e comprou'); igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && e.objs[id].virada).length, 2, 'virou 2 terrenos para pagar');
});
prova('Library of Leng', 'descarte causado por EFEITO pode ir ao topo do grimório; descarte como custo não', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Library of Leng']], mao: [[0, 'Thrill of Possibility'], [0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e, sim);
  igual(naZona(e, 0, 'cemiterio').sort(), ['Lightning Bolt', 'Thrill of Possibility'], 'custo: vai ao cemitério');
  const f = cena({ campo: [...terrenos(1), [0, 'Library of Leng']], mao: [[0, 'Faithless Looting']] });
  const g0 = f.jogs[0].zonas.grimorio.length;
  M.avancar(f); conj(f, 'Faithless Looting'); resolveTudo(f, p => p.tipo === 'talvez' ? 0 : -1);
  igual(naZona(f, 0, 'cemiterio'), ['Faithless Looting'], 'as duas descartadas foram ao topo'); igual(f.jogs[0].zonas.grimorio.length, g0);
});
prova('Shadow of the Goblin', 'no 1º principal: descarta 1, se fizer compra 1', () => {
  const e = cena({ campo: [[0, 'Shadow of the Goblin']], mao: [[0, 'Lightning Bolt']], passo: 'compra' });
  andaAte(e, 'inicioCombate');
  igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']); igual(mao(e), 1);
});
prova('Shadow of the Goblin', 'jogar terreno ou conjurar de fora da mão: 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(4), [0, 'Shadow of the Goblin']], mao: [[0, 'Forest']] });
  e.por(0, 'Faithless Looting', { zona: 'cemiterio' });
  M.avancar(e); respE(e, o => o.a === 'terreno'); igual(e.jogs[1].vida, 40, 'terreno jogado da mão não conta');
  conj(e, 'Faithless Looting'); resolveTudo(e);
  igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39], 'flashback = de fora da mão');
  const f = cena({ jogs: 3, campo: [[0, 'Crucible of Worlds'], [0, 'Shadow of the Goblin']] }); const t = f.por(0, 'Forest', { zona: 'cemiterio' });
  M.avancar(f); respE(f, o => o.a === 'terreno' && o.id === t.id); resolveTudo(f);
  igual([f.jogs[1].vida, f.jogs[2].vida], [39, 39], 'terreno jogado do cemitério conta');
});
prova('Drownyard Temple', '{T}: {C}; {3}: volta do cemitério ao campo virado', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, 'Forest']] }); e.por(0, 'Drownyard Temple', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Drownyard Temple'); resolveTudo(e);
  const d = objN(e, 0, 'Drownyard Temple'); ok(d && d.virada, 'voltou virado');
});
prova('Furyblade Vampire', 'no início do combate pode descartar 1: +3/+0 até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Furyblade Vampire']], mao: [[0, 'Forest']] });
  const f = objN(e, 0, 'Furyblade Vampire'), p0 = M.poder(e, f);
  andaAte(e, 'atacantes', sim);
  igual(M.poder(e, f) - p0, 3); igual(naZona(e, 0, 'cemiterio'), ['Forest']); ok(M.temKw(e, f, 'atropelar'), 'atropelar');
});
prova('Neheb, Dreadhorde Champion', 'dano de combate em jogador: descarta quantas quiser, compra tantas e ganha tanto {R}', () => {
  const e = cena({ campo: [[0, 'Neheb, Dreadhorde Champion']], mao: [[0, 'Forest'], [0, 'Forest']] });
  ataca(e, ['Neheb, Dreadhorde Champion'], p => p.tipo === 'talvez' ? 0 : p.tipo === 'descartar' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'descartar')) : -1);
  igual(e.jogs[1].vida, 35);
  const n = cemit(e); igual(n, 2, 'descartou as duas'); igual(mao(e), 2); igual(e.jogs[0].reserva.R, n, 'R = descartadas e não some no 2º principal');
});
prova('Markov Retribution', 'modo 1: suas criaturas +1/+0; modo 2: Vampiro seu causa dano = poder em outra criatura', () => {
  const e = cena({ campo: [...terrenos(3), [0, 'Falkenrath Gorger'], [1, 'Grizzly Bears']], mao: [[0, 'Markov Retribution']] });
  const g = objN(e, 0, 'Falkenrath Gorger');
  M.avancar(e); conj(e, 'Markov Retribution');
  resolveTudo(e, p => p.tipo === 'modo' || p.tipo === 'modos' ? p.ops.length - 1 : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (p.ctx && p.ctx.k === 1 ? 'Grizzly Bears' : 'Falkenrath Gorger')) : -1);
  igual(M.poder(e, g), 3, '+1/+0'); ok(!noCampo(e, 1).includes('Grizzly Bears'), 'urso levou 3');
});
prova('Mask of Memory', 'equipada causa dano de combate a jogador: pode comprar 2; se comprar, descarta 1', () => {
  const e = cena({ campo: [[0, 'Mask of Memory'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Mask of Memory'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  ataca(e, ['Grizzly Bears'], sim);
  igual(mao(e), 2, '1 + 2 - 1'); igual(cemit(e), 1);
});
prova('Ceremonial Knife', 'equipada +1/+0; dano de combate cria Sangue', () => {
  const e = cena({ campo: [[0, 'Ceremonial Knife'], ...terrenos(2), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Ceremonial Knife'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 3);
  ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 37); igual(fichas(e, 'Blood'), 1);
});
prova('The Reaver Cleaver', 'equipada +1/+1 e atropelar; dano de combate a jogador cria tantos Tesouros', () => {
  const e = cena({ campo: [[0, 'The Reaver Cleaver'], ...terrenos(3), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'The Reaver Cleaver'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  const g = objN(e, 0, 'Grizzly Bears'); igual([M.poder(e, g), M.temKw(e, g, 'atropelar')], [3, true]);
  ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 37); igual(fichas(e, 'Treasure'), 3);
});
prova('Brotherhood Regalia', 'equipar criatura lendária {1}: imbloqueável e Assassino', () => {
  const e = cena({ campo: [[0, 'Brotherhood Regalia'], [0, 'Wastes'], [0, 'Ivora, Insatiable Heir'], [1, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ok(opsAtv(e, 'Brotherhood Regalia') >= 1, 'equipar lendária por {1}');
  ativa(e, 'Brotherhood Regalia'); alvoObj(e, 'Ivora, Insatiable Heir'); resolveTudo(e);
  const iv = objN(e, 0, 'Ivora, Insatiable Heir'); ok(M.dadoDe(e, iv).sub.includes('Assassin'), 'Assassino');
  ate(e, 'atacar'); atacaCom(e, iv); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.atk === iv.id), 'ofereceu bloquear'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(e.jogs[1].vida, 39);
});
prova('Mithril Coat', 'lampejo; ao entrar anexa à lendária; equipada indestrutível', () => {
  const e = cena({ campo: [...terrenos(3), [0, 'Ivora, Insatiable Heir']], mao: [[0, 'Mithril Coat']] });
  M.avancar(e); conj(e, 'Mithril Coat'); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, 'Ivora, Insatiable Heir'), 'indestrutivel'), 'Ivora indestrutível');
  ok(M.temKw(e, objN(e, 0, 'Mithril Coat'), 'indestrutivel'), 'o Coat também');
});
prova('Kozilek, Butcher of Truth', 'ao conjurar compra 4; aniquilador 4', () => {
  const e = cena({ campo: terrenos(10), mao: [[0, 'Kozilek, Butcher of Truth']] });
  M.avancar(e); conj(e, 'Kozilek, Butcher of Truth'); resolveTudo(e);
  igual(mao(e), 4); ok(noCampo(e, 0).includes('Kozilek, Butcher of Truth'), 'no campo');
  const f = cena({ campo: [[0, 'Kozilek, Butcher of Truth'], ...terrenos(5, 1, 'Forest')] });
  ataca(f, ['Kozilek, Butcher of Truth']); igual(noCampo(f, 1).length, 1, 'oponente sacrificou 4');
});
prova('Ulamog, the Infinite Gyre', 'ao conjurar destrói permanente alvo; indestrutível', () => {
  const e = cena({ campo: [...terrenos(11), [1, 'Sol Ring']], mao: [[0, 'Ulamog, the Infinite Gyre']] });
  M.avancar(e); conj(e, 'Ulamog, the Infinite Gyre');
  resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1);
  ok(!noCampo(e, 1).includes('Sol Ring'), 'destruiu'); ok(M.temKw(e, objN(e, 0, 'Ulamog, the Infinite Gyre'), 'indestrutivel'), 'indestrutível');
});
prova('Burning Anger', 'encantada tem "{T}: dano = poder em qualquer alvo"', () => {
  const e = cena({ campo: [...terrenos(5), [0, 'Grizzly Bears']], mao: [[0, 'Burning Anger']] });
  M.avancar(e); conj(e, 'Burning Anger'); resolveTudo(e);
  ativa(e, 'Grizzly Bears'); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 38);
});
prova('The Fire Crystal', 'mágicas vermelhas custam {1} a menos; suas criaturas têm pressa', () => {
  const e = cena({ campo: [[0, 'The Fire Crystal'], ...terrenos(1), [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'pressa');
  M.avancar(e); ok(opsDe2(e).includes('Thrill of Possibility'), 'Thrill por {R}');
});
prova('Lizard Blades', 'golpe duplo; reconfigurar {2}: a equipada tem golpe duplo e a Blades deixa de ser criatura', () => {
  const e = cena({ campo: [[0, 'Lizard Blades'], ...terrenos(2), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  ok(M.temKw(e, objN(e, 0, 'Lizard Blades'), 'golpeDuplo'), 'ela tem');
  M.avancar(e); ativa(e, 'Lizard Blades'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'), 'equipada tem');
  ok(!M.temTipo(e, objN(e, 0, 'Lizard Blades'), 'Creature'), 'Blades não é criatura');
  ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 36);
});
prova('Tectonic Reformation', 'terreno na mão tem reciclagem {R}', () => {
  const e = cena({ campo: [[0, 'Tectonic Reformation'], ...terrenos(1)], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Forest'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio'), ['Forest']); igual(mao(e), 1);
});
prova('Underworld Breach', 'carta não-terreno do cemitério tem escapar (custo + exilar 3); sacrifica no fim do turno', () => {
  const e = cena({ campo: [[0, 'Underworld Breach'], ...terrenos(1)], mao: [[0, 'Forest']] });
  const b = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); for (let i = 0; i < 3; i++) e.por(0, 'Forest', { zona: 'cemiterio' });
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === b.id);
  resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 37); igual(naZona(e, 0, 'exilio').length, 3);
  andaAte(e, 'limpeza'); ok(!noCampo(e, 0).includes('Underworld Breach'), 'sacrificada no fim');
});
prova('Path of the Pyromancer', 'descarta a mão, {R} por carta, compra tantas + 1', () => {
  const e = cena({ campo: terrenos(5), mao: [[0, 'Path of the Pyromancer'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Path of the Pyromancer'); resolveTudo(e);
  igual(cemit(e), 4); igual(mao(e), 4); igual(e.jogs[0].reserva.R, 3);
});
prova('Markov Enforcer', 'ele ou outro Vampiro seu entra: luta com até uma criatura de oponente', () => {
  const e = cena({ campo: [...terrenos(1), [0, 'Markov Enforcer'], [1, 'Grizzly Bears']], mao: [[0, 'Falkenrath Gorger']] });
  M.avancar(e); conj(e, 'Falkenrath Gorger'); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1);
  ok(!noCampo(e, 1).includes('Grizzly Bears'), 'urso morreu na luta'); igual(objN(e, 0, 'Markov Enforcer').dano, 2);
  igual(fichas(e, 'Blood'), 1, 'criatura que levou dano dele morreu: Sangue');
});
prova('Pip-Boy 3000', 'equipada ataca: escolhe um modo (ex.: +1/+1 nela)', () => {
  const e = cena({ campo: [[0, 'Pip-Boy 3000'], ...terrenos(2), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Pip-Boy 3000'); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  ataca(e, ['Grizzly Bears'], p => p.tipo === 'modo' ? 1 : -1);
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1); igual(e.jogs[1].vida, 37);
});
prova('Kediss, Emberclaw Familiar', 'comandante seu causa dano de combate a um oponente: tanto em cada outro oponente', () => {
  const e = cena({ jogs: 3, cmd: ['Ivora, Insatiable Heir'], campo: [[0, 'Kediss, Emberclaw Familiar']] });
  const iv = e.por(0, 'Ivora, Insatiable Heir'); iv.cmd = true;
  ataca(e, ['Ivora, Insatiable Heir']);
  igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39]);
});
prova('Cool but Rude', 'nível 1: ao atacar pode descartar 1 e comprar 1', () => {
  const e = cena({ campo: [[0, 'Cool but Rude'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  ataca(e, ['Grizzly Bears'], sim);
  igual(naZona(e, 0, 'cemiterio'), ['Forest']); igual(mao(e), 1);
});

// ---------- lote 1, parte 3: as que tinham nome com apóstrofo / duas faces ----------
const descarteTudo = (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'descartar' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'descartar')) : -1;
prova("Anje's Ravager", 'ao atacar: descarta a mão e compra 3', () => {
  const e = cena({ campo: [[0, "Anje's Ravager"]], mao: [[0, 'Forest'], [0, 'Forest']] });
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' || p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(cemit(e), 2); igual(mao(e), 3); igual(e.jogs[1].vida, 37);
});
prova("Anje's Ravager", 'ataca todo combate se puder', () => {
  const e = cena({ campo: [[0, "Anje's Ravager"]] });
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(e.jogs[1].vida, 37, 'atacou mesmo pedindo para não atacar');
});
prova("Anje's Ravager", 'loucura {1}{R}: descartada, pode ser conjurada do exílio', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, 'Thrill of Possibility'], [0, "Anje's Ravager"]] });
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e, sim);
  ok(noCampo(e, 0).includes("Anje's Ravager"), 'conjurou por loucura: ' + naZona(e, 0, 'cemiterio'));
});
prova("Witch's Mark", 'pode descartar 1 e comprar 2; Papel Perverso (+1/+1) na criatura alvo; Papel ao cemitério: oponentes perdem 1', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(3), [0, 'Grizzly Bears']], mao: [[0, "Witch's Mark"], [0, 'Forest'], [0, 'Lightning Bolt']] });
  const b = objN(e, 0, 'Grizzly Bears');
  M.avancar(e); conj(e, "Witch's Mark"); resolveTudo(e, p => p.tipo === 'talvez' ? 0 : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === b.id)
    : p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Forest') : -1);
  igual(mao(e), 3, 'Bolt + 2 compradas'); igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', "Witch's Mark"]);
  igual(M.poder(e, b), 3, '+1/+1 do Papel');
  conj(e, 'Lightning Bolt'); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === b.id) : -1);
  ok(!noCampo(e, 0).includes('Grizzly Bears'), 'urso 3/3 morreu do Bolt');
  igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39], 'Papel foi ao cemitério');
});
prova("Hazoret's Monument", 'criatura vermelha custa {1} a menos; conjurar criatura: pode descartar 1 e comprar 1', () => {
  const e = cena({ campo: [[0, "Hazoret's Monument"], ...terrenos(2)], mao: [[0, 'Magus of the Wheel'], [0, 'Forest']] });
  M.avancar(e); ok(opsDe2(e).includes('Magus of the Wheel'), 'Magus {2}{R} com 2 terrenos');
  conj(e, 'Magus of the Wheel'); resolveTudo(e, sim);
  igual(naZona(e, 0, 'cemiterio'), ['Forest']); igual(mao(e), 1); ok(noCampo(e, 0).includes('Magus of the Wheel'), 'Magus no campo');
});
prova("Collector's Vault", '{2}, {T}: compra 1, descarta 1, cria Tesouro', () => {
  const e = cena({ campo: [[0, "Collector's Vault"], ...terrenos(2)], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, "Collector's Vault"); resolveTudo(e);
  igual(mao(e), 1); igual(cemit(e), 1); igual(fichas(e, 'Treasure'), 1);
});
prova("Feldon's Cane", '{T}, exila: embaralha o cemitério no grimório', () => {
  const e = cena({ campo: [[0, "Feldon's Cane"]], mao: [[0, 'Forest']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, 'Forest', { zona: 'cemiterio' }); const g0 = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); ativa(e, "Feldon's Cane"); resolveTudo(e);
  igual(cemit(e), 0); igual(e.jogs[0].zonas.grimorio.length, g0 + 2); igual(naZona(e, 0, 'exilio'), ["Feldon's Cane"]);
});
prova("Tarrian's Soulcleaver", 'equipada tem vigilância; outro artefato/criatura vai do campo ao cemitério: +1/+1 na equipada', () => {
  const e = cena({ campo: [[0, "Tarrian's Soulcleaver"], ...terrenos(3), [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); ativa(e, "Tarrian's Soulcleaver"); alvoObj(e, 'Grizzly Bears'); resolveTudo(e);
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'vigilancia'), 'vigilância');
  conj(e, 'Lightning Bolt'); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Llanowar Elves') : -1);
  igual(mais1(b), 1, 'criatura do oponente morreu');
});
prova("Witch's Clinic", '{T}: {C}; {2}, {T}: comandante alvo ganha vínculo', () => {
  const e = cena({ campo: [[0, "Witch's Clinic"], ...terrenos(2)], mao: [[0, 'Forest']] });
  const iv = e.por(0, 'Ivora, Insatiable Heir'); iv.cmd = true;
  M.avancar(e); ativa(e, "Witch's Clinic", opsAtv(e, "Witch's Clinic") - 1); resolveTudo(e);
  ok(M.temKw(e, iv, 'vinculoVida'), 'vínculo no comandante');
});
prova("Brass's Tunnel-Grinder", 'ao entrar: descarta quantas quiser e compra tantas + 1', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, "Brass's Tunnel-Grinder"], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, "Brass's Tunnel-Grinder"); resolveTudo(e, descarteTudo);
  igual(cemit(e), 2); igual(mao(e), 3);
});
prova("Kazuul's Fury", 'custo adicional: sacrificar criatura; dano = poder dela em qualquer alvo', () => {
  const e = cena({ campo: [...terrenos(3), [0, 'Colossal Dreadmaw']], mao: [[0, "Kazuul's Fury"]] });
  M.avancar(e); conj(e, "Kazuul's Fury"); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 34); igual(naZona(e, 0, 'cemiterio').sort(), ['Colossal Dreadmaw', "Kazuul's Fury"]);
});
prova("Kazuul's Fury", 'face de trás: terreno que entra virado e dá {R}', () => {
  const e = cena({ mao: [[0, "Kazuul's Fury"]] });
  M.avancar(e); respE(e, o => o.a === 'terreno');
  const t = e.objs[e.campo[0]]; ok(t && t.virada, 'entrou virado');
});
prova("Clive, Ifrit's Dominant", 'ao entrar: pode descartar a mão e comprar = devoção a vermelho', () => {
  const e = cena({ campo: [...terrenos(6), [0, 'Glint-Horn Buccaneer']], mao: [[0, "Clive, Ifrit's Dominant"], [0, 'Forest']] });
  M.avancar(e); conj(e, "Clive, Ifrit's Dominant"); resolveTudo(e, sim);
  // devoção: Clive {4}{R}{R} = 2 + Buccaneer {1}{R}{R} = 2 → 4; e o Buccaneer dá 1 de dano pela Forest descartada
  igual(mao(e), 4); igual(naZona(e, 0, 'cemiterio'), ['Forest']); igual(e.jogs[1].vida, 39);
});
prova('Pompous Battlemage', 'destreza: mágica não-criatura dá +1/+1 até o fim do turno', () => {
  const e = cena({ campo: [...terrenos(2), [0, 'Pompous Battlemage']], mao: [[0, 'Thrill of Possibility'], [0, 'Forest']] });
  const p = objN(e, 0, 'Pompous Battlemage'), p0 = M.poder(e, p);
  M.avancar(e); conj(e, 'Thrill of Possibility'); resolveTudo(e);
  igual(M.poder(e, p) - p0, 1);
});
prova('Valakut Awakening', 'põe quantas quiser da mão no fundo e compra tantas + 1', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, 'Valakut Awakening'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Valakut Awakening'); resolveTudo(e, p => p.tipo === 'talvez' ? 0 : -1);
  igual(mao(e), 3, 'pôs n no fundo e comprou n + 1'); igual(naZona(e, 0, 'cemiterio'), ['Valakut Awakening']); igual(e.jogs[0].zonas.grimorio.length, 29);
});
