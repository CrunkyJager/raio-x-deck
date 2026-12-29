// src/motor/testes/prova/mesa-wraith29-11.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA (ramo wraith29-11).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { H } from '../../efeitos';
import { prova, cena as cenaBase, M, ok, igual, conj, resolveTudo, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];

// ── família "dia e noite" (CR 726, daybound/nightbound 702.145): estado do jogo, troca no começo do turno ──
// Weaver of Blossoms {2}{G} 2/3 Human Werewolf: "{T}: Add one mana of any color. Daybound" //
// Blossom-Clad Werewolf 3/4: "{T}: Add two mana of any one color. Nightbound"
const WB = 'Weaver of Blossoms';
const daWeaver = (e: any) => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === WB);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const proximoTurno = (e: any) => { const n = e.turno.n, foi = (x: any) => x.turno.n !== n;
  for (let g = 0; !foi(e) && g < 200; g++) { if (!e.perg) M.avancar(e, foi); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), foi); } };

prova('Weaver of Blossoms', 'regra (702.145d): nem dia nem noite + diurna no campo → vira dia, e a Weaver fica de frente (2/3)', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); ok(e.diaNoite === undefined || e.diaNoite === 'dia'); e.perg = null; M.avancar(e);
  igual(e.diaNoite, 'dia', 'vira dia'); const o = daWeaver(e); igual(o.face ?? null, null, 'frente'); igual(pt(e, o), [2, 3]);
});
prova('Weaver of Blossoms', 'regra (726.3a): de dia, o turno em que o ativo não conjurou nada faz virar noite e a Weaver transforma em Blossom-Clad Werewolf 3/4', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.perg = null; M.avancar(e); igual(e.diaNoite, 'dia');
  proximoTurno(e); igual(e.diaNoite, 'noite', 'ninguém conjurou no meu turno'); const o = daWeaver(e); igual(o.face, 0, 'transformou');
  igual(pt(e, o), [3, 4]); igual(M.dadoDe(e, o).n, 'Blossom-Clad Werewolf'); ok(M.temKw(e, o, 'noturno'), 'Nightbound');
});
prova('Weaver of Blossoms', 'regra (726.3a): de noite, o ativo que conjura duas mágicas no turno faz virar dia e a Werewolf volta à frente; uma só não basta', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.perg = null; M.avancar(e); proximoTurno(e); igual(e.diaNoite, 'noite');
  const J = e.jogs[e.turno.ativo]; J.conjT = { t: e.turno.n, n: 1 }; M.diaNoiteTurno(e); igual(e.diaNoite, 'noite', 'uma mágica: segue noite'); igual(daWeaver(e).face, 0);
  J.conjT = { t: e.turno.n, n: 2 }; M.diaNoiteTurno(e); igual(e.diaNoite, 'dia', 'duas mágicas: dia'); igual(daWeaver(e).face ?? null, null, 'voltou a Weaver');
});
prova('Weaver of Blossoms', 'regra (726.3a): de dia, uma mágica conjurada pelo ativo segura o dia', () => {
  const e = cena({ campo: [[0, WB], [0, 'Wastes']], mao: [A, A] }); e.perg = null; M.avancar(e); conj(e, 'Ornithopter'); resolveTudo(e);
  proximoTurno(e); igual(e.diaNoite, 'dia', 'conjurei o Ornithopter'); igual(daWeaver(e).face ?? null, null);
});
prova('Weaver of Blossoms', 'regra (702.145c): diurna que entra de noite entra transformada (sem o evento de transformar)', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.diaNoite = 'noite'; e.perg = null; M.avancar(e);
  const o = daWeaver(e); igual(o.face, 0, 'entra como Blossom-Clad Werewolf'); igual(o.transf || 0, 0, 'não transformou'); igual(e.diaNoite, 'noite');
});
prova('Weaver of Blossoms', 'regra (702.145b): transformar de outro efeito não vira a diurna', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.perg = null; M.avancar(e); const o = daWeaver(e);
  H.transformar.fx(e, { op: 'transformar', em: 'este' } as any, { voce: 0, este: o.id, lki: {} } as any); igual(o.face ?? null, null, 'segue Weaver');
});
prova('Weaver of Blossoms', '"it becomes night/day" (tornarNoite/tornarDia) transformam as diurnas/noturnas', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.perg = null; M.avancar(e);
  H.tornarNoite.fx(e, { op: 'tornarNoite' } as any, { voce: 0 } as any); igual(daWeaver(e).face, 0); H.tornarDia.fx(e, { op: 'tornarDia' } as any, { voce: 0 } as any); igual(daWeaver(e).face ?? null, null);
});
prova('Weaver of Blossoms', 'controle: {T} da Weaver dá 1 mana; à noite a Werewolf dá 2 de uma cor', () => {
  const e = cena({ campo: [[0, WB]], mao: [A] }); e.perg = null; M.avancar(e); const o = daWeaver(e);
  const d1 = M.dadoDe(e, o); igual(d1.atv[0].fx[0].qtd, 1); M.mudarDiaNoite(e, 'noite'); igual(M.dadoDe(e, o).atv[0].fx[0].qtd, 2);
});

// ── família "mana que não se perde ao esvaziar" (106.4/500.4, est manaFica): a sobra vira incolor/da cor sem descontar a que já fica ──
// Horizon Stone {5} Artifact: "If you would lose unspent mana, that mana becomes colorless instead."
const reserva = (e: any, j: number, m: any) => { e.jogs[j].reserva = { ...M.zeroMana(), ...m }; };
prova('Horizon Stone', 'regra: a incolor que já está na reserva e a colorida que sairia somam ({C}{C}{C}{U}{U} → {C}x5)', () => {
  const e = cena({ campo: [[0, 'Horizon Stone']] }); reserva(e, 0, { C: 3, U: 2 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 5); igual(e.jogs[0].reserva.U, 0);
  const f = cena({ campo: [[0, 'Horizon Stone']] }); reserva(f, 0, { C: 1, W: 1, B: 1, R: 1, G: 1 }); M.esvaziarReservas(f); igual(f.jogs[0].reserva.C, 5, 'WUBRG+C');
});
prova('Kruphix, God of Horizons', 'mesma regra: {C}{C} + {G}{R} → {C}x4', () => {
  const e = cena({ campo: [[0, 'Kruphix, God of Horizons']] }); reserva(e, 0, { C: 2, G: 1, R: 1 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 4); igual(e.jogs[0].reserva.G, 0);
});
prova('Omnath, Locus of the Void', 'mesma regra: {C} + {B}{B} → {C}x3', () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of the Void']] }); reserva(e, 0, { C: 1, B: 2 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 3);
});
prova('Ozai, the Phoenix King', 'viraCor: {R}{R} já na reserva + {U}{G} que sairiam → {R}x4', () => {
  const e = cena({ campo: [[0, 'Ozai, the Phoenix King']] }); reserva(e, 0, { R: 2, U: 1, G: 1 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 4); igual(e.jogs[0].reserva.U, 0);
});
prova('Horizon Stone', 'controle: com Omnath, Locus of Mana a verde fica verde e só a outra vira incolor ({G}{G}{U}{C} → {G}{G} + {C}{C})', () => {
  const e = cena({ campo: [[0, 'Horizon Stone'], [0, 'Omnath, Locus of Mana']] }); reserva(e, 0, { G: 2, U: 1, C: 1 }); M.esvaziarReservas(e);
  igual(e.jogs[0].reserva.G, 2); igual(e.jogs[0].reserva.C, 2); igual(e.jogs[0].reserva.U, 0);
});

// ── família "tem as habilidades ativadas das exiladas por esta" (ganhaAtivadas com f exiladaPorEste, 607.2a) ──
// The Enigma Jewel // Locus of Enlightenment: "Locus of Enlightenment has each activated ability of the nonland cards exiled with it.
// You may activate each of those abilities only once each turn. Whenever you activate an ability that isn't a mana ability, copy it.
// You may choose new targets for the copy."
const EJ = 'The Enigma Jewel', PP = 'Prodigal Pyromancer';
const alvoJog1 = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
const cenaLocus = (exiladas: string[]) => {
  const e = cena({ campo: [[0, EJ], [0, 'Wastes']], mao: [A] }); const J = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === EJ); J.face = 0; J.virada = false; e.vCamada = (e.vCamada || 0) + 1;   // virou a face à mão: as leituras do campo recalculam
  for (const n of exiladas) { const x = e.por(0, n, { zona: 'exilio' }); x.exPor = { id: J.id, ts: J.ts, t: e.turno.n }; }
  return { e, J };
};
const ofertas = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length; };
prova('The Enigma Jewel', 'Locus: tem o "{T}: 1 de dano" da Prodigal Pyromancer exilada e copia a habilidade (o oponente leva 2)', () => {
  const { e } = cenaLocus([PP]); igual(ofertas(e, EJ), 1, 'a habilidade ganha');
  ativa(e, EJ, 0); resolveTudo(e, alvoJog1); igual(e.jogs[1].vida, 38, '1 + a cópia: ' + JSON.stringify((e.log || []).slice(-8)));
});
prova('The Enigma Jewel', 'Locus: cada habilidade ganha só uma vez por turno (desvirada à mão, não volta a ser oferecida)', () => {
  const { e, J } = cenaLocus([PP]); ativa(e, EJ, 0); resolveTudo(e, alvoJog1); J.virada = false; igual(ofertas(e, EJ), 0, 'já usada neste turno');
});
prova('The Enigma Jewel', 'Locus: a de mana da exilada (Llanowar Elves) também vem, e mana não é copiada', () => {
  const { e, J } = cenaLocus([PP, 'Llanowar Elves']); igual(M.atvDe(e, J).length, 2, 'as duas ganhas'); ok(M.atvDe(e, J).some((a: any) => a.deMana), 'a de mana');
});
prova('The Enigma Jewel', 'controle: a carta exilada por outra fonte não dá habilidade; a frente (Jewel) não tem as ganhas', () => {
  const { e, J } = cenaLocus([]); const x = e.por(0, PP, { zona: 'exilio' }); x.exPor = { id: 9999, ts: 1, t: 1 }; igual(M.atvDe(e, J).length, 0);
  J.face = null; const y = e.por(0, PP, { zona: 'exilio' }); y.exPor = { id: J.id, ts: J.ts, t: 1 }; igual(M.atvDe(e, J).length, 2, 'a frente: só as duas dela');
});
// Hazel's Brewmaster: "Foods you control have all activated abilities of all creature cards exiled with Hazel's Brewmaster."
prova("Hazel's Brewmaster", 'a Food minha ganha o "{T}: 1 de dano" da criatura exilada pela Hazel; a do oponente não', () => {
  const e = cena({ campo: [[0, "Hazel's Brewmaster"]], mao: [A] }); const H0 = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === "Hazel's Brewmaster");
  const x = e.por(0, PP, { zona: 'exilio' }); x.exPor = { id: H0.id, ts: H0.ts, t: e.turno.n };
  const [minha] = M.criarFichas(e, 0, { nome: 'Food' }, 1), [dele] = M.criarFichas(e, 1, { nome: 'Food' }, 1); e.vCamada = (e.vCamada || 0) + 1;
  igual(M.atvDe(e, minha).length, 2, 'a da Food + a do Pyromancer'); igual(M.atvDe(e, dele).length, 1, 'só a da Food');
});

// ── família "recomeçar o jogo" (CR 727, op recomecarJogo) ──
// Karn Liberated {7} PW 6: "+4: Target player exiles a card from their hand. −3: Exile target permanent.
// −14: Restart the game, then put all non-Aura permanent cards exiled with Karn Liberated onto the battlefield under your control."
const KL = 'Karn Liberated', GB = 'Grizzly Bears';
const cenaKarn = () => {
  const e = cena({ campo: [[0, KL], [1, 'Hill Giant'], [0, 'Wastes']], mao: [A, [1, 'Ornithopter']] }); const K = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === KL);
  if (K.marc && K.marc.loyalty !== undefined) K.marc.loyalty = 14; else K.leal = 14;
  for (const [j, n] of [[1, GB], [1, 'Lightning Bolt'], [0, 'All That Glitters']] as [number, string][]) { const x = e.por(j, n, { zona: 'exilio' }); x.exPor = { id: K.id, ts: K.ts, t: e.turno.n }; }
  e.por(1, 'Serra Angel', { zona: 'exilio' });   // exilada por outro: volta ao grimório
  e.jogs[0].vida = 7; e.jogs[1].vida = 22; e.jogs[1].veneno = 3; return { e, K };
};
const todosObjs = (e: any) => Object.values<any>(e.objs);
prova('Karn Liberated', '−14: o jogo recomeça (vida 40, sem veneno, mão de 7, mulligan) e quem ativou começa', () => {
  const { e } = cenaKarn(); ativa(e, KL, 2); resolveTudo(e); const n0 = e.jogs.length;
  igual(e.jogs.length, n0); igual(e.jogs[0].vida, 40); igual(e.jogs[1].vida, 40); igual(e.jogs[1].veneno, 0); igual(e.turno.primeiro, 0, 'o controlador do Karn começa');
  ok(e.jogs.every((J: any) => J.zonas.mao.length === 7 || e.turno.passo === 'mulligan'), 'mão nova');
  ok(!e.campo.some((i: number) => ['Hill Giant', 'Wastes', KL].includes(e.objs[i].n)), 'o campo velho voltou aos grimórios');
  ok(todosObjs(e).some((o: any) => o.n === KL && o.dono === 0 && o.zona !== 'campo'), 'o Karn também volta');
});
prova('Karn Liberated', '−14: as não-Aura exiladas com o Karn entram no MEU campo (dono segue o oponente); Aura e mágica seguem exiladas', () => {
  const { e } = cenaKarn(); ativa(e, KL, 2); resolveTudo(e);
  const urso = todosObjs(e).find((o: any) => o.n === GB); ok(urso && urso.zona === 'campo', 'Grizzly Bears no campo'); igual(urso.ctrl, 0, 'sob o meu controle'); igual(urso.dono, 1, 'dono é ele');
  igual(todosObjs(e).find((o: any) => o.n === 'Lightning Bolt').zona, 'exilio', 'instantânea fica no exílio');
  igual(todosObjs(e).find((o: any) => o.n === 'All That Glitters').zona, 'exilio', 'Aura fica no exílio');
  ok(todosObjs(e).find((o: any) => o.n === 'Serra Angel').zona !== 'exilio', 'a exilada por outro volta ao jogo novo (grimório/mão)');
});
prova('Karn Liberated', '+4 e −3 exilam "com o Karn" (ficam ligadas a ele)', () => {
  const e = cena({ campo: [[0, KL], [1, 'Hill Giant']], mao: [A] }); const K = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === KL);
  ativa(e, KL, 1); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1);
  const g = todosObjs(e).find((o: any) => o.n === 'Hill Giant' && o.zona === 'exilio'); ok(g && g.exPor && g.exPor.id === K.id, 'ligada ao Karn');
});
prova('Karn Liberated', 'controle: o −14 não é oferecido com 6 de lealdade', () => {
  const e = cena({ campo: [[0, KL]], mao: [A] }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KL && o.k === 2), 'sem −14');
});
