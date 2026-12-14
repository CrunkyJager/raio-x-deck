// src/motor/testes/prova/voja.test.ts — T69: deck da Voja (oponente da Mesa, tribe:elves), jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, podeConjurar, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1, tipos } from './ajuda';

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
const fl = (n: number) => terrenos(n, 0, 'Forest'), pl = (n: number) => terrenos(n, 0, 'Plains');
const viraMana = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === n); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];

prova('Voja, Jaws of the Conclave', 'vigilância, atropelar; ao atacar: X +1/+1 em cada criatura sua (X = Elfos) e compra 1 por Lobo', () => {
  const e = cena({ campo: [[0, 'Voja, Jaws of the Conclave'], [0, 'Llanowar Elves'], [0, 'Fyndhorn Elves']] });
  const v = objN(e, 0, 'Voja, Jaws of the Conclave'); ok(M.temKw(e, v, 'vigilancia') && M.temKw(e, v, 'atropelar'), 'vigilância e atropelar');
  ataca(e, ['Voja, Jaws of the Conclave']);
  igual([mais1(v), mais1(objN(e, 0, 'Llanowar Elves'))], [2, 2]); igual(mao(e), 1, '1 Lobo'); ok(!v.virada, 'vigilância');
});
prova('Llanowar Elves', '{T}: {G}', () => { const e = cena({ campo: [[0, 'Llanowar Elves']], mao: [[0, 'Forest']] }); viraMana(e, 'Llanowar Elves'); igual(e.jogs[0].reserva.G, 1); });
prova('Fyndhorn Elves', '{T}: {G}', () => { const e = cena({ campo: [[0, 'Fyndhorn Elves']], mao: [[0, 'Forest']] }); viraMana(e, 'Fyndhorn Elves'); igual(e.jogs[0].reserva.G, 1); });
prova('Elvish Mystic', '{T}: {G}', () => { const e = cena({ campo: [[0, 'Elvish Mystic']], mao: [[0, 'Forest']] }); viraMana(e, 'Elvish Mystic'); igual(e.jogs[0].reserva.G, 1); });
prova('Elvish Archdruid', 'outros Elfos +1/+1; {T}: {G} por Elfo seu', () => {
  const e = cena({ campo: [[0, 'Elvish Archdruid'], [0, 'Llanowar Elves'], [0, 'Fyndhorn Elves'], [1, 'Elvish Mystic']], mao: [[0, 'Forest']] });
  igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2]); igual(pt(e, objN(e, 1, 'Elvish Mystic')), [1, 1], 'o do oponente não');
  viraMana(e, 'Elvish Archdruid'); igual(e.jogs[0].reserva.G, 3);
});
prova('Priest of Titania', '{T}: {G} por Elfo no campo (de todos)', () => {
  const e = cena({ campo: [[0, 'Priest of Titania'], [0, 'Llanowar Elves'], [1, 'Elvish Mystic']], mao: [[0, 'Forest']] });
  viraMana(e, 'Priest of Titania'); igual(e.jogs[0].reserva.G, 3);
});
prova('Wirewood Channeler', '{T}: X de uma cor, X = Elfos no campo', () => {
  const e = cena({ campo: [[0, 'Wirewood Channeler'], [0, 'Llanowar Elves'], [1, 'Elvish Mystic']], mao: [[0, 'Forest']] });
  viraMana(e, 'Wirewood Channeler'); resolveTudo(e); const r = e.jogs[0].reserva; igual(Object.values(r).reduce((a: number, b: any) => a + b, 0), 3);
});
prova('Canopy Tactician', 'outros Elfos +1/+1; {T}: {G}{G}{G}', () => {
  const e = cena({ campo: [[0, 'Canopy Tactician'], [0, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2]); viraMana(e, 'Canopy Tactician'); igual(e.jogs[0].reserva.G, 3);
});
prova('Dwynen, Gilt-Leaf Daen', 'alcance; outros Elfos +1/+1; ao atacar ganha 1 por Elfo atacante', () => {
  const e = cena({ campo: [[0, 'Dwynen, Gilt-Leaf Daen'], [0, 'Llanowar Elves']] });
  ok(M.temKw(e, objN(e, 0, 'Dwynen, Gilt-Leaf Daen'), 'alcance'), 'alcance'); igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2]);
  ataca(e, ['Dwynen, Gilt-Leaf Daen', 'Llanowar Elves']); igual(e.jogs[0].vida, 42); igual(e.jogs[1].vida, 35);
});
prova('Leaf-Crowned Visionary', 'outros Elfos +1/+1; conjurar Elfo: pode pagar {G} e comprar 1', () => {
  const e = cena({ campo: [[0, 'Leaf-Crowned Visionary'], ...fl(2)], mao: [[0, 'Llanowar Elves']] });
  M.avancar(e); conj(e, 'Llanowar Elves'); resolveTudo(e, sim);
  igual(mao(e), 1); igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2]);
});
prova('Elvish Warmaster', 'outro(s) Elfo(s) entra(m): ficha 1/1 Elfo Guerreiro (uma vez por turno)', () => {
  const e = cena({ campo: [[0, 'Elvish Warmaster'], ...fl(2)], mao: [[0, 'Llanowar Elves'], [0, 'Fyndhorn Elves']] });
  M.avancar(e); conj(e, 'Llanowar Elves'); resolveTudo(e); conj(e, 'Fyndhorn Elves'); resolveTudo(e);
  igual(e.campo.filter((id: number) => e.objs[id].ficha).length, 1, 'só uma vez no turno');
});
prova('Marwyn, the Nurturer', 'outro Elfo entra: +1/+1 nela; {T}: {G} = poder', () => {
  const e = cena({ campo: [[0, 'Marwyn, the Nurturer'], ...fl(1)], mao: [[0, 'Llanowar Elves'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Llanowar Elves'); resolveTudo(e); igual(mais1(objN(e, 0, 'Marwyn, the Nurturer')), 1);
  const m = objN(e, 0, 'Marwyn, the Nurturer'); m.virada = false;   // o pagamento pode ter virado a Marwyn
  igual(M.fontesDeMana(e, 0).find((x: any) => x.id === m.id).pacotes[0].G, 2);
});
prova('Gyre Sage', 'evoluir; {T}: {G} por marcador +1/+1', () => {
  const e = cena({ campo: [[0, 'Gyre Sage'], ...fl(2)], mao: [[0, 'Grizzly Bears'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); igual(mais1(objN(e, 0, 'Gyre Sage')), 1, 'evoluiu');
  respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === 'Gyre Sage'); igual(e.jogs[0].reserva.G, 1);
});
prova('Immaculate Magistrate', '{T}: +1/+1 na criatura alvo por Elfo seu', () => {
  const e = cena({ campo: [[0, 'Immaculate Magistrate'], [0, 'Llanowar Elves'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Immaculate Magistrate'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2);
});
prova('Bramblewood Paragon', 'outro Guerreiro entra com +1/+1 a mais; criatura com +1/+1 tem atropelar', () => {
  const e = cena({ campo: [[0, 'Bramblewood Paragon'], ...fl(2)], mao: [[0, 'Elvish Warmaster']] });
  M.avancar(e); conj(e, 'Elvish Warmaster'); resolveTudo(e);
  const w = objN(e, 0, 'Elvish Warmaster'); igual(mais1(w), 1); ok(M.temKw(e, w, 'atropelar'), 'atropelar');
  ok(!M.temKw(e, objN(e, 0, 'Bramblewood Paragon'), 'atropelar'), 'sem marcador não');
});
prova('Kami of Whispered Hopes', 'marcadores +1/+1 em permanente seu: +1 a mais; {T}: X de uma cor (X = poder)', () => {
  const e = cena({ campo: [[0, 'Kami of Whispered Hopes'], [0, 'Immaculate Magistrate'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Immaculate Magistrate'); resolveTudo(e, alvoN(e, 'Kami of Whispered Hopes'));
  igual(mais1(objN(e, 0, 'Kami of Whispered Hopes')), 2, '1 Elfo + 1');
  respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === 'Kami of Whispered Hopes'); resolveTudo(e);
  igual(Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + b, 0), 3);
});
prova('Rishkar, Peema Renegade', 'ao entrar: +1/+1 em até duas criaturas', () => {
  const e = cena({ campo: [...fl(3), [0, 'Grizzly Bears']], mao: [[0, 'Rishkar, Peema Renegade']] });
  M.avancar(e); conj(e, 'Rishkar, Peema Renegade'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1);
});
prova('Rishkar, Peema Renegade', 'criatura sua com marcador tem "{T}: {G}"', () => {
  const e = cena({ campo: [...fl(3), [0, 'Grizzly Bears']], mao: [[0, 'Rishkar, Peema Renegade']] });
  M.avancar(e); conj(e, 'Rishkar, Peema Renegade'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 1);
  b.virada = false;  igual(M.fontesDeMana(e, 0).find((x: any) => x.id === b.id)?.pacotes[0].G, 1, 'urso com marcador dá {G}');
});
prova('Evolution Sage', 'terreno seu entra: prolifera', () => {
  const e = cena({ campo: [[0, 'Evolution Sage'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2);
});
prova('Felidar Retreat', 'terreno seu entra: ficha 2/2 Gato Fera, ou +1/+1 em cada criatura sua', () => {
  const e = cena({ campo: [[0, 'Felidar Retreat']], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e, (p: any) => p.tipo === 'modo' ? 0 : -1);
  const f = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]);
});
prova('Evolution Witness', 'adaptar 2 ({1}{G}); ganhou +1/+1: volta permanente alvo do cemitério à mão', () => {
  const e = cena({ campo: [[0, 'Evolution Witness'], ...fl(2)], mao: [[0, 'Mountain']] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Evolution Witness'); resolveTudo(e, alvoN(e, 'Sol Ring'));
  igual(mais1(objN(e, 0, 'Evolution Witness')), 2); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring voltou');
});
prova('Incubation Druid', '{T}: mana que um terreno seu produz; com +1/+1 dá três', () => {
  const e = cena({ campo: [[0, 'Incubation Druid'], [0, 'Forest']], mao: [[0, 'Mountain']] });
  viraMana(e, 'Incubation Druid'); resolveTudo(e); igual(e.jogs[0].reserva.G, 1);
  const f = cena({ campo: [[0, 'Incubation Druid', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Forest']], mao: [[0, 'Mountain']] });
  viraMana(f, 'Incubation Druid'); resolveTudo(f); igual(f.jogs[0].reserva.G, 3);
});
prova('Jaspera Sentinel', 'alcance; {T} + virar outra criatura sua: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Jaspera Sentinel'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  ok(M.temKw(e, objN(e, 0, 'Jaspera Sentinel'), 'alcance'), 'alcance');
  viraMana(e, 'Jaspera Sentinel'); resolveTudo(e);
  igual(Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + b, 0), 1); ok(objN(e, 0, 'Grizzly Bears').virada, 'virou o urso');
});
prova('Jaspera Sentinel', 'vira o comandante só por último e o registro diz quem virou (reporte de 12/12)', () => {
  const e = cena({ campo: [[0, 'Jaspera Sentinel'], [0, 'Stangg, Echo Warrior'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  objN(e, 0, 'Stangg, Echo Warrior').cmd = true; objN(e, 0, 'Stangg, Echo Warrior').doente = true; e.cfg.log = true;
  viraMana(e, 'Jaspera Sentinel'); resolveTudo(e);
  ok(objN(e, 0, 'Grizzly Bears').virada, 'virou o urso'); ok(!objN(e, 0, 'Stangg, Echo Warrior').virada, 'o comandante fica de pé');
  ok(e.log.some((l: any) => /vira Grizzly Bears para a mana de Jaspera Sentinel/.test(typeof l === 'string' ? l : JSON.stringify(l))), 'registro avisa');
});
prova('Jaheira, Friend of the Forest', 'fichas suas têm "{T}: {G}"', () => {
  const e = cena({ campo: [[0, 'Jaheira, Friend of the Forest'], ...fl(3), [0, 'Mountain']], mao: [[0, 'Big Score'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Big Score'); resolveTudo(e);
  const t = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha); ok(t, 'Tesouro');
  ok(M.fontesDeMana(e, 0).some((x: any) => x.id === t!.id && !x.sac && x.pacotes.length === 1 && x.pacotes[0].G === 1), 'Tesouro tem {T}: {G} sem sacrificar');
});
prova('Selvala, Heart of the Wilds', '{G}, {T}: X em qualquer combinação, X = maior poder entre suas criaturas (paga um Dreadmaw de 6)', () => {
  const e = cena({ campo: [[0, 'Selvala, Heart of the Wilds'], [0, 'Forest'], [0, 'Colossal Dreadmaw']], mao: [[0, 'Colossal Dreadmaw']] });
  ok(podeConjurar(e, 'Colossal Dreadmaw'), 'Forest → {G} da Selvala → 6 de qualquer cor');
  conj(e, 'Colossal Dreadmaw'); resolveTudo(e); igual(noCampo(e, 0).filter(n => n === 'Colossal Dreadmaw').length, 2);
});
prova('Shalai and Hallar', 'voar, vigilância; +1/+1 em criatura sua: tanto de dano no oponente alvo', () => {
  const e = cena({ campo: [[0, 'Shalai and Hallar'], [0, 'Immaculate Magistrate'], [0, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Immaculate Magistrate'); resolveTudo(e, ou(alvoN(e, 'Llanowar Elves'), alvoJ(1)));
  igual(e.jogs[1].vida, 37, '3 Elfos (Magistrate, Llanowar e Shalai and Hallar, que é Anjo Elfo) → 3 marcadores → 3 de dano');
});
prova('Grand Warlord Radha', 'pressa; criaturas atacam: tanto de mana {R}/{G} que dura o turno', () => {
  const e = cena({ campo: [[0, 'Grand Warlord Radha', { doente: true }], [0, 'Grizzly Bears']] });
  ataca(e, ['Grand Warlord Radha', 'Grizzly Bears']);
  const r = e.jogs[0].reserva; igual(r.R + r.G, 2, 'ainda no 2º principal');
});
prova('Skullclamp', 'equipada +1/−1; ao morrer compra 2', () => {
  const e = cena({ campo: [[0, 'Skullclamp'], [0, 'Wastes'], [0, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Skullclamp'); resolveTudo(e, alvoN(e, 'Llanowar Elves'));
  ok(!noCampo(e, 0).includes('Llanowar Elves'), 'Elfo 2/0 morreu'); igual(mao(e), 3);
});
prova('Swiftfoot Boots', 'equipar {1}: antimagia e pressa', () => {
  const e = cena({ campo: [[0, 'Swiftfoot Boots'], [0, 'Wastes'], [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Swiftfoot Boots'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'antimagia') && M.temKw(e, b, 'pressa'), 'as duas');
});
prova('Sticky Fingers', 'encantada tem ameaça e dano de combate em jogador cria Tesouro; morreu: compra 1', () => {
  const e = cena({ campo: [...terrenos(1), [0, 'Grizzly Bears']], mao: [[0, 'Sticky Fingers']] });
  M.avancar(e); conj(e, 'Sticky Fingers'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'ameaca'), 'ameaça');
  ataca(e, ['Grizzly Bears']); ok(noCampo(e, 0).some(n => /Treasure/.test(n)), 'Tesouro');
});
prova('Swords to Plowshares', 'exila criatura alvo; o controlador ganha vida = poder', () => {
  const e = cena({ campo: pl(1), mao: [[0, 'Swords to Plowshares']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Swords to Plowshares'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  igual(naZona(e, 1, 'exilio'), ['Colossal Dreadmaw']); igual(e.jogs[1].vida, 46);
});
prova('Path to Exile', 'exila criatura alvo; o controlador pode buscar básico virado', () => {
  const e = cena({ campo: pl(1), mao: [[0, 'Path to Exile']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Path to Exile'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), sim));
  igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']); igual(noCampo(e, 1).length, 1, 'buscou um básico (Wastes)'); ok(e.objs[e.campo.find((id: number) => e.objs[id].ctrl === 1)!].virada, 'virado');
});
prova('Path to Exile', 'quem decide se busca é o controlador da criatura exilada', () => {
  const e = cena({ campo: pl(1), mao: [[0, 'Path to Exile']] }); e.por(1, 'Grizzly Bears'); let quem = -1;
  M.avancar(e); conj(e, 'Path to Exile'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), (p: any) => { if (p.tipo === 'talvez') { quem = p.j; return 0; } return -1; }));
  igual(quem, 1);
});
prova('Erode', 'destrói criatura alvo; o controlador pode buscar básico virado', () => {
  const e = cena({ campo: pl(1), mao: [[0, 'Erode']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Erode'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), sim));
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); igual(noCampo(e, 1).length, 1, 'buscou um básico (Wastes)');
});
prova('Dispatch', 'vira criatura alvo; com 3 artefatos (metalurgia) exila', () => {
  const e = cena({ campo: pl(1), mao: [[0, 'Dispatch']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Dispatch'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); ok(objN(e, 1, 'Grizzly Bears').virada, 'virou');
  const f = cena({ campo: [...pl(1), [0, 'Sol Ring'], [0, 'Mind Stone'], [0, 'Skullclamp']], mao: [[0, 'Dispatch']] }); f.por(1, 'Grizzly Bears');
  M.avancar(f); conj(f, 'Dispatch'); resolveTudo(f, alvoN(f, 'Grizzly Bears')); igual(naZona(f, 1, 'exilio'), ['Grizzly Bears']);
});
prova('Vandalblast', 'destrói artefato alvo que você não controla; sobrecarga {4}{R} destrói todos', () => {
  const e = cena({ campo: terrenos(1), mao: [[0, 'Vandalblast']] }); e.por(1, 'Sol Ring');
  M.avancar(e); conj(e, 'Vandalblast'); resolveTudo(e, alvoN(e, 'Sol Ring')); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring']);
});
prova('Tail Swipe', 'na principal: a sua +1/+1 e as duas lutam', () => {
  const e = cena({ campo: [...fl(1), [0, 'Grizzly Bears']], mao: [[0, 'Tail Swipe']] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Tail Swipe'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears', 0), alvoN(e, 'Hill Giant', 1)));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'gigante 3/3 levou 3'); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'urso 3/3 (com +1/+1) levou 3 e morre');
});
prova('Aurelia, the Warleader', 'voar, vigilância, pressa; 1º ataque no turno: desvira suas criaturas', () => {
  const e = cena({ campo: [[0, 'Aurelia, the Warleader', { doente: true }], [0, 'Grizzly Bears']] }); const a = objN(e, 0, 'Aurelia, the Warleader');
  ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'vigilancia') && M.temKw(e, a, 'pressa'), 'kw');
  ataca(e, ['Aurelia, the Warleader', 'Grizzly Bears'], (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou o urso');
});
prova('Aurelia, the Warleader', '1º ataque no turno: depois desta fase há um combate extra', () => {
  const e = cena({ campo: [[0, 'Aurelia, the Warleader', { doente: true }], [0, 'Grizzly Bears']] });
  // declarados os dois, a declaração fecha sozinha (só sobra "pronto") e a pergunta seguinte já é a do combate extra
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Aurelia, the Warleader')); atacaCom(e, objN(e, 0, 'Grizzly Bears'));
  igual(e.jogs[1].vida, 35, '1º combate: 3 + 2'); ok(e.perg && e.perg.tipo === 'atacar', 'pergunta de ataque do combate extra: ' + tipos(e));
  igual(e.turno.combates, 2, 'houve combate extra'); ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou');
  atacaCom(e, objN(e, 0, 'Aurelia, the Warleader')); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio()); igual(e.jogs[1].vida, 30, '2º combate: mais 5 (o gatilho é só no 1º ataque)');
});
prova('Path of Ancestry', 'entra virado; {T}: mana da identidade do comandante', () => {
  const e = cena({ mao: [[0, 'Path of Ancestry']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(e.objs[e.campo[0]].virada, 'virado');
});
prova('Canopy Vista', 'entra virado a menos que você controle 2 terrenos básicos', () => {
  const e = cena({ campo: fl(1), mao: [[0, 'Canopy Vista']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(objN(e, 0, 'Canopy Vista').virada, 'com 1 básico: virado');
  const f = cena({ campo: fl(2), mao: [[0, 'Canopy Vista']] }); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); ok(!objN(f, 0, 'Canopy Vista').virada, 'com 2: desvirado');
});
prova('Clifftop Retreat', 'entra virado a menos que você controle Montanha ou Planície', () => {
  const e = cena({ campo: fl(1), mao: [[0, 'Clifftop Retreat']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(objN(e, 0, 'Clifftop Retreat').virada, 'virado');
  const f = cena({ campo: pl(1), mao: [[0, 'Clifftop Retreat']] }); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); ok(!objN(f, 0, 'Clifftop Retreat').virada, 'desvirado');
});
prova('Vitu-Ghazi, the City-Tree', '{2}{G}{W}, {T}: ficha 1/1 Saprófita', () => {
  const e = cena({ campo: [[0, 'Vitu-Ghazi, the City-Tree'], ...fl(3), ...pl(1)], mao: [[0, 'Mountain']] });
  M.avancar(e); ativa(e, 'Vitu-Ghazi, the City-Tree', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vitu-Ghazi, the City-Tree').length - 1); resolveTudo(e);
  igual(e.campo.filter((id: number) => e.objs[id].ficha).length, 1);
});
