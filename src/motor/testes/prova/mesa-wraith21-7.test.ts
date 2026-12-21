// src/motor/testes/prova/mesa-wraith21-7.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, conj, naZona, objN, noCampo, ate, atacaCom, fecha, andaAte } from './ajuda';

const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const todosAtacam = (e: any, ns: string[], j = 1) => { ate(e, 'atacar'); for (const n of ns) for (const i of e.campo.filter((k: number) => e.objs[k].n === n && e.objs[k].ctrl === 0)) atacaCom(e, e.objs[i], { jog: j }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); };
const energia = (e: any) => (e.jogs[0].marc || {}).energy || 0;

// ---------- família: ganharControle já cobre "o jogador alvo ganha o controle deste" e "todas até o fim do turno" ----------
prova('Pumpkin Bombs', '{T}, descarta 2: compra 3, marcador de pavio, dano ao oponente alvo e ele ganha o controle deste', () => {
  const e = cena({ campo: [[0, 'Pumpkin Bombs']], mao: [[0, 'Island'], [0, 'Forest']] });
  const vida = e.jogs[1].vida;
  ativa(e, 'Pumpkin Bombs'); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, 3, 'compra 3');
  igual(e.jogs[1].vida, vida - 1, '1 marcador de pavio = 1 de dano');
  ok(noCampo(e, 1).includes('Pumpkin Bombs'), 'o oponente controla');
  ok(!noCampo(e, 0).includes('Pumpkin Bombs'), 'você não controla mais');
});
prova('Rowan, Fearless Sparkmage', '−9: ganha o controle de todas as criaturas até o fim do turno, desvira e dá ímpeto', () => {
  const e = cena({ campo: [[0, 'Rowan, Fearless Sparkmage'], [1, 'Hill Giant', { virada: true, doente: true }]] });
  objN(e, 0, 'Rowan, Fearless Sparkmage').marc.loyalty = 9;
  ativa(e, 'Rowan, Fearless Sparkmage', 2); resolveTudo(e);
  const g = objN(e, 0, 'Hill Giant'); ok(!!g, 'você controla o Hill Giant');
  ok(!g.virada, 'desvirada'); ok(M.temKw(e, g, 'pressa'), 'ímpeto');
});

// ---------- família: "one or more ... deal combat damage to a player" é o ev danoUmaVez (um disparo por jogador ferido na etapa), não dano com limite ----------
prova('Automated Assembly Line', 'duas criaturas-artefato causam dano de combate juntas: 1 {E} (um disparo pela etapa)', () => {
  const e = cena({ campo: [[0, 'Automated Assembly Line'], [0, 'Memnite'], [0, 'Memnite']] }); todosAtacam(e, ['Memnite']);
  igual(energia(e), 1); igual(e.jogs[1].vida, 38, '2 de dano');
});
prova('Automated Assembly Line', 'regra: dois oponentes feridos na mesma etapa = dois disparos (2 {E})', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Automated Assembly Line'], [0, 'Memnite'], [0, 'Academy Manufactor']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Memnite'), { jog: 1 }); atacaCom(e, objN(e, 0, 'Academy Manufactor'), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(energia(e), 2);
});
prova('Automated Assembly Line', 'controle: criatura que não é artefato não dá energia', () => {
  const e = cena({ campo: [[0, 'Automated Assembly Line'], [0, 'Grizzly Bears']] }); todosAtacam(e, ['Grizzly Bears']); igual(energia(e), 0);
});
prova('Jace, Cunning Castaway', '+1: duas criaturas causam dano de combate juntas: compra 1 e descarta 1 (uma vez)', () => {
  const e = cena({ campo: [[0, 'Jace, Cunning Castaway'], [0, 'Grizzly Bears'], [0, 'Memnite']] });
  M.avancar(e); ativa(e, 'Jace, Cunning Castaway', 0); resolveTudo(e);
  const mao = e.jogs[0].zonas.mao.length, cem = e.jogs[0].zonas.cemiterio.length;
  todosAtacam(e, ['Grizzly Bears', 'Memnite']);
  igual(e.jogs[0].zonas.mao.length, mao, 'compra 1, descarta 1'); igual(e.jogs[0].zonas.cemiterio.length, cem + 1, 'só um descarte');
});
prova('Jace, Cunning Castaway', '−5: as duas cópias não são lendárias (ficam as três)', () => {
  const e = cena({ campo: [[0, 'Jace, Cunning Castaway']] }); objN(e, 0, 'Jace, Cunning Castaway').marc.loyalty = 6;
  M.avancar(e); ativa(e, 'Jace, Cunning Castaway', 2); resolveTudo(e);
  igual(noCampo(e, 0).filter(n => n === 'Jace, Cunning Castaway').length, 3);
});
prova('Jace, Cunning Castaway', '−2: a Ilusão 2/2 é sacrificada ao virar alvo de uma mágica (Lightning Bolt nela: sai antes do dano)', () => {
  const e = cena({ campo: [[0, 'Jace, Cunning Castaway'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); ativa(e, 'Jace, Cunning Castaway', 1); resolveTudo(e);
  const il = e.campo.map((i: number) => e.objs[i]).find((o: any) => M.dadoDe(e, o).sub.includes('Illusion')); ok(il, 'Ilusão criada');
  const vida = e.jogs[1].vida; M.avancar(e); conj(e, 'Lightning Bolt');
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.o === il!.id));
  ok(!e.campo.includes(il!.id), 'Ilusão saiu'); igual(e.jogs[1].vida, vida, 'o Bolt não foi no oponente');
  igual(objN(e, 0, 'Jace, Cunning Castaway').marc.loyalty, 1, 'lealdade 3 − 2');
});
prova('Jace, Cunning Castaway', 'controle: a Ilusão fica se nada a mira', () => {
  const e = cena({ campo: [[0, 'Jace, Cunning Castaway']] }); M.avancar(e); ativa(e, 'Jace, Cunning Castaway', 1); resolveTudo(e);
  ok(e.campo.some((i: number) => M.dadoDe(e, e.objs[i]).sub.includes('Illusion')));
});

// ---------- família: mover com virada/atacando por filtro (só as cartas que batem entram viradas e atacando) ----------
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nomeN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const grimorio = (carta: string) => {
  const e = cena({ campo: [[0, "Summoner's Grimoire"], [0, 'Grizzly Bears']], mao: [[0, carta]] });
  const G = objN(e, 0, "Summoner's Grimoire"), u = objN(e, 0, 'Grizzly Bears'); G.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  const vida = e.jogs[1].vida; ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  andaAte(e, 'principal2', ou(semBloqueio, sim, nomeN(e, carta))); return { e, dano: vida - e.jogs[1].vida };
};
prova("Summoner's Grimoire", 'ataca: põe da mão uma criatura-encantamento; ela entra virada e atacando (Eidolon of Blossoms causa dano)', () => {
  const { e, dano } = grimorio('Eidolon of Blossoms'); const o = objN(e, 0, 'Eidolon of Blossoms'); ok(o, 'no campo');
  ok(o.virada, 'virada'); igual(dano, 4, 'Urso 2 + Eidolon 2');
});
prova("Summoner's Grimoire", 'controle: criatura que não é encantamento entra desvirada e fora do combate', () => {
  const { e, dano } = grimorio('Hill Giant'); const o = objN(e, 0, 'Hill Giant'); ok(o, 'no campo');
  ok(!o.virada, 'desvirada'); igual(dano, 2, 'só o Urso');
});

// ---------- família: mana que não esvazia vira incolor (est manaFica incolor) e P/R pela reserva: já existiam (Kruphix, Horizon Stone, Omnath, Locus of Mana) ----------
prova('Omnath, Locus of the Void', 'terreno entra: {C}{C}; Omnath ganha +1/+1 por mana sem gastar, e ela fica (vira incolor) ao trocar de etapa', () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of the Void']], mao: [[0, 'Forest']] }); const O = objN(e, 0, 'Omnath, Locus of the Void');
  igual([M.poder(e, O), M.resistencia(e, O)], [6, 6], 'sem mana');
  e.jogs[0].reserva.G = 1; e.vCamada = (e.vCamada || 0) + 1; igual(M.poder(e, O), 7, '+1 por {G}');
  M.esvaziarReservas(e); igual(e.jogs[0].reserva.C || 0, 1, 'o {G} virou {C}'); igual(e.jogs[0].reserva.G || 0, 0);
});
prova('Omnath, Locus of the Void', 'controle: sem Omnath a mana esvazia', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); e.jogs[0].reserva.G = 1; M.esvaziarReservas(e);
  igual((e.jogs[0].reserva.C || 0) + (e.jogs[0].reserva.G || 0), 0);
});

// ---------- família: "ao causar dano (de combate) a um jogador, ele perde o jogo" dado a ficha/criatura: gat com perderJogo quem doEvento (já havia: op modificar/token com gat) ----------
prova('Vraska the Unseen', '−7: três Assassinos 1/1; um deles causa dano de combate ao oponente e ele perde o jogo', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Vraska the Unseen']] }); objN(e, 0, 'Vraska the Unseen').marc.loyalty = 8;
  M.avancar(e); ativa(e, 'Vraska the Unseen', 1); resolveTudo(e);   // o +1 (ainda sem efeito: falta) não é oferecido; o 2º é o −7
  const as = e.campo.map((i: number) => e.objs[i]).filter((o: any) => M.dadoDe(e, o).sub.includes('Assassin')); igual(as.length, 3);
  for (const o of as) o.doente = false;
  ate(e, 'atacar'); atacaCom(e, as[0], { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  ok(e.jogs[1].saiu, 'o jogador 1 perdeu'); ok(!e.jogs[2].saiu, 'o 2 não foi atacado');
});
prova('Vraska, Scheming Gorgon', '−10: até o fim do turno suas criaturas têm toque mortífero e "ao causar dano a um oponente, ele perde o jogo"', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Vraska, Scheming Gorgon'], [0, 'Grizzly Bears']] }); objN(e, 0, 'Vraska, Scheming Gorgon').marc.loyalty = 11;
  M.avancar(e); ativa(e, 'Vraska, Scheming Gorgon', 2); resolveTudo(e); const u = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, u, 'toqueMortifero'));
  ate(e, 'atacar'); atacaCom(e, u, { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  ok(e.jogs[2].saiu, 'o jogador 2 perdeu'); ok(!e.jogs[1].saiu);
});
