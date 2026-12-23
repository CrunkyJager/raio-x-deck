// src/motor/testes/prova/mesa-spirit23-34.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const veneno = (e: any, j: number) => { const m = /"(poison|veneno)":(\d+)/.exec(JSON.stringify(e.jogs[j])); return m ? +m[2] : 0; };
/** ataca com as criaturas nomeadas (o oponente sem criaturas: ninguém bloqueia) e anda até a 2ª fase principal */
const ataca = (e: any, nomes: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of nomes) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const SW = 'Swamp', IS = 'Island', FO = 'Forest', MT = 'Mountain', PL = 'Plains', GB = 'Grizzly Bears', HG = 'Hill Giant';
const sim = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;

// ── Ingenious Infiltrator ({2}{U}{B} Vedalken Ninja 2/3; ninjutsu {U}{B}) ──
const II = 'Ingenious Infiltrator';
prova(II, 'Whenever a Ninja you control deals combat damage to a player, draw a card: ele (Ninja) bate e compro 1; o Urso (não Ninja) que bate junto não compra', () => {
  const e = cena({ campo: [[0, II], [0, GB]] }); const m0 = mao(e); const v1 = vida(e, 1);
  ataca(e, [II, GB]); igual(vida(e, 1), v1 - 4, '2 + 2 de dano'); igual(mao(e), m0 + 1, 'só uma carta');
});
prova(II, 'outro Ninja meu (Ninja of the Deep Hours) que bate também me faz comprar pelo Infiltrator', () => {
  const e = cena({ campo: [[0, II], [0, 'Ninja of the Deep Hours']] }); const m0 = mao(e);
  ataca(e, [II, 'Ninja of the Deep Hours']); ok(mao(e) >= m0 + 2, 'uma por Ninja do Infiltrator (o Deep Hours ainda pode dar a sua): ' + (mao(e) - m0));
});
prova(II, 'Ninjutsu {U}{B}: com o Urso não bloqueado, devolvo-o à mão e o Infiltrator entra virado e atacando; bate 2 e compro 1', () => {
  const e = cena({ campo: [[0, GB], [0, IS], [0, SW]], mao: [[0, II]] }); const v1 = vida(e, 1), m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let usou = false;
  for (let g = 0; g < 40 && e.perg && !usou && e.turno.passo !== 'principal2'; g++) {
    const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === II) : -1;
    if (k >= 0) { usou = true; M.responder(e, k, (x: any) => !!x.perg); }
    else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg);
  }
  ok(usou, 'ninjutsu oferecido'); resolveTudo(e, alvoN(e, GB, 0)); const o = objN(e, 0, II); ok(o && o.virada, 'entrou virado');
  ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou'); andaAte(e, 'principal2');
  igual(vida(e, 1), v1 - 2, 'o Infiltrator bateu 2'); igual(mao(e), m0 + 1, 'saiu o Infiltrator, voltou o Urso e comprei 1');
});

// ── Titanoth Rex ({7}{G}{G} 11/11 atropelar; ciclar {1}{G}) ──
const TR = 'Titanoth Rex';
prova(TR, '11/11 com atropelar', () => {
  const e = cena({ campo: [[0, TR]] }); const o = objN(e, 0, TR); igual(pt(e, o), [11, 11]); ok(kw(e, o, 'atropelar'));
});
prova(TR, 'Cycling {1}{G} + When you cycle this card, put a trample counter on target creature you control: compro 1 e o Urso ganha marcador de atropelar', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), [0, GB], [1, HG]], mao: [[0, TR]] }); const m0 = mao(e);
  M.avancar(e); respE(e, (q: any) => (q.a === 'ciclar' || q.a === 'ativar') && e.objs[q.id].n === TR);
  resolveTudo(e, alvoN(e, GB, 0)); ok(naZona(e, 0, 'cemiterio').includes(TR), 'ciclada'); igual(mao(e), m0, 'saiu ela, entrou uma');
  const u = objN(e, 0, GB); igual((u.marc as any).trample, 1, 'marcador'); ok(kw(e, u, 'atropelar'), 'o Urso tem atropelar'); ok(!kw(e, objN(e, 1, HG), 'atropelar'), 'o Gigante dele não');
});

// ── Axebane Guardian ({2}{G} 0/3 defensor) ──
const AG = 'Axebane Guardian';
prova(AG, '{T}: Add X mana in any combination of colors (X = minhas criaturas com defensor): com o Overgrown Battlement, 2 manas {R}{W} pagam o Boros Charm', () => {
  const e = cena({ campo: [[0, AG], [0, 'Overgrown Battlement']], mao: [[0, 'Boros Charm']] }); ok(kw(e, objN(e, 0, AG), 'defensor'), 'defensor');
  ok(podeConjurar(e, 'Boros Charm'), 'dois defensores: {R}{W}');
  const s = cena({ campo: [[0, AG], [1, 'Overgrown Battlement']], mao: [[0, 'Boros Charm']] }); ok(!podeConjurar(s, 'Boros Charm'), 'controle: o defensor dele não conta (só 1 mana)');
});

// ── Duress ({B} feitiço) ──
const DU = 'Duress';
prova(DU, 'Target opponent reveals their hand. You choose a noncreature, nonland card: só o Lightning Bolt pode sair; Gigante e Floresta ficam', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, DU]] }); for (const n of [HG, 'Lightning Bolt', FO]) e.por(1, n, { zona: 'mao' });
  conjura(e, DU, alvoJ(1)); igual(naZona(e, 1, 'cemiterio'), ['Lightning Bolt'], 'descartou o Bolt'); igual(naZona(e, 1, 'mao').sort(), [FO, HG].sort());
  ok(naZona(e, 0, 'cemiterio').includes(DU));
});
prova(DU, 'controle: mão só com criatura e terreno, ele não descarta nada', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, DU]] }); for (const n of [HG, FO]) e.por(1, n, { zona: 'mao' });
  conjura(e, DU, alvoJ(1)); igual(naZona(e, 1, 'cemiterio'), [], 'nada'); igual(mao(e, 1), 2);
});

// ── One Ring to Rule Them All ({2}{B}{B} Saga). Capítulo I (moer pelo poder do Portador) em falta ──
const OR = 'One Ring to Rule Them All';
const capitulo = (e: any, n: number) => { const o = objN(e, 0, OR); (o.marc as any).lore = n - 1; M.porHistoria(e, o, 1); M.avancar(e); resolveTudo(e); };
prova(OR, 'II — Destroy all nonlegendary creatures: os Ursos e o Gigante morrem; a Yuriko (lendária) fica', () => {
  const e = cena({ campo: [[0, OR], [0, GB], [1, HG], [1, "Yuriko, the Tiger's Shadow"]] }); capitulo(e, 2);
  ok(!noCampo(e).includes(GB) && !noCampo(e).includes(HG), 'não lendárias destruídas'); ok(noCampo(e, 1).includes("Yuriko, the Tiger's Shadow"), 'lendária fica');
});
prova(OR, 'III — Each opponent loses 1 life for each creature card in that player\'s graveyard: 2 criaturas no cemitério dele = 2 de vida (a Floresta e o meu cemitério não contam)', () => {
  const e = cena({ campo: [[0, OR]] }); for (const n of [GB, HG, FO]) e.por(1, n, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  const v0 = vida(e, 0), v1 = vida(e, 1); capitulo(e, 3); igual(vida(e, 1), v1 - 2); igual(vida(e, 0), v0, 'eu não perco');
});

// ── Ezuri, Stalker of Spheres ({2}{G}{U} 3/3) ──
const EZ = 'Ezuri, Stalker of Spheres';
prova(EZ, 'When Ezuri enters, you may pay {3}. If you do, proliferate twice + Whenever you proliferate, draw a card: Urso com +1/+1 vai a 3 e compro 2', () => {
  const e = cena({ campo: [...terrenos(4, 0, FO), ...terrenos(3, 0, IS), [0, GB]], mao: [[0, EZ]] }); (objN(e, 0, GB).marc as any)['+1/+1'] = 1;
  const m0 = mao(e); conjura(e, EZ, sim); ok(noCampo(e, 0).includes(EZ));
  igual((objN(e, 0, GB).marc as any)['+1/+1'], 3, 'proliferou duas vezes'); igual(mao(e), m0 - 1 + 2, 'uma carta por proliferar');
});
prova(EZ, 'controle: sem mana para o {3} não prolifera nem compra', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(2, 0, IS), [0, GB]], mao: [[0, EZ]] }); (objN(e, 0, GB).marc as any)['+1/+1'] = 1;
  const m0 = mao(e); conjura(e, EZ, sim); igual((objN(e, 0, GB).marc as any)['+1/+1'], 1); igual(mao(e), m0 - 1);
});

// ── Thornvault Forager ({1}{G} 2/2). "{T}, Forage: two mana" em falta ──
const TF = 'Thornvault Forager';
prova(TF, '{T}: Add {G}: com um Wastes paga o Grizzly Bears ({1}{G})', () => {
  const e = cena({ campo: [[0, TF], [0, 'Wastes']], mao: [[0, GB]] }); ok(podeConjurar(e, GB));
  const s = cena({ campo: [[0, 'Wastes']], mao: [[0, GB]] }); ok(!podeConjurar(s, GB), 'controle: sem ele não');
});
prova(TF, '{3}{G}, {T}: Search your library for a Squirrel card, put it into your hand: pega a Chatterfang', () => {
  const e = cena({ campo: [[0, TF], ...terrenos(4, 0, FO)] }); e.por(0, 'Chatterfang, Squirrel General', { zona: 'grimorio' });
  M.avancar(e); respE(e, (q: any) => q.a === 'ativar' && e.objs[q.id].n === TF && !(M.dadoDe(e, e.objs[q.id]).atv[q.k ?? 0] || {}).deMana);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Chatterfang, Squirrel General'));
  ok(naZona(e, 0, 'mao').includes('Chatterfang, Squirrel General'), 'na mão'); ok(objN(e, 0, TF).virada, 'virou');
});

// ── Skittering Cicada ({3} 2/2 lampejo) ──
const SC = 'Skittering Cicada';
prova(SC, 'You may cast colorless spells as though they had flash: com o Bolt na pilha posso conjurar o Sol Ring; o Gigante (colorido) não', () => {
  const e = cena({ campo: [[0, SC], ...terrenos(5, 0, MT)], mao: [[0, 'Lightning Bolt'], [0, 'Sol Ring'], [0, HG]] }); ok(kw(e, objN(e, 0, SC), 'lampejo'));
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 1);
  ok(e.pilha.length > 0, 'Bolt na pilha'); ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring com lampejo'); ok(!podeConjurar(e, HG), 'Gigante não');
  const s = cena({ campo: [...terrenos(5, 0, MT)], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Sol Ring']] });   // o 2º Bolt me devolve a prioridade com a pilha cheia
  M.avancar(s);
  respE(s, (o: any) => o.a === 'conjurar' && s.objs[o.id].n === 'Lightning Bolt'); if (s.perg.tipo === 'alvo') respE(s, (o: any) => o.jog === 1); ok(s.pilha.length > 0, 'controle: Bolt na pilha (' + s.perg?.tipo + ')'); ok(!podeConjurar(s, 'Sol Ring'), 'controle: sem a Cigarra não');
});
prova(SC, 'Whenever you cast a colorless spell, gains trample and gets +X/+X (X = valor de mana): Sol Ring (1) → 3/3 com atropelar até o fim do turno', () => {
  const e = cena({ campo: [[0, SC], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); const c = objN(e, 0, SC);
  conjura(e, 'Sol Ring'); igual(pt(e, c), [3, 3]); ok(kw(e, c, 'atropelar'));
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, SC)), [2, 2], 'voltou'); ok(!kw(e, objN(e, 0, SC), 'atropelar'));
});

// ── Ichor Rats ({1}{B}{B} 2/1 infectar) ──
const IR = 'Ichor Rats';
prova(IR, 'When this creature enters, each player gets a poison counter (eu e o oponente); tem infectar', () => {
  const e = cena({ campo: terrenos(3, 0, SW), mao: [[0, IR]] }); conjura(e, IR);
  igual(veneno(e, 0), 1, 'eu'); igual(veneno(e, 1), 1, 'ele'); ok(kw(e, objN(e, 0, IR), 'infectar'));
});

// ── Keeper of Secrets ({5}{R} 6/4 iniciativa, ímpeto) ──
const KS = 'Keeper of Secrets';
prova(KS, 'Whenever you cast a spell from anywhere other than your hand: comandante (Yuriko, vm 3) da zona de comando = 3 no oponente', () => {
  const e = cena({ cmd: ["Yuriko, the Tiger's Shadow"], campo: [[0, KS], [0, 'Wastes'], [0, IS], [0, SW]] }); const k = objN(e, 0, KS);
  ok(kw(e, k, 'primeiroAtaque') && kw(e, k, 'pressa')); const v1 = vida(e, 1);
  conjura(e, "Yuriko, the Tiger's Shadow", alvoJ(1)); ok(noCampo(e, 0).includes("Yuriko, the Tiger's Shadow"), 'Yuriko em campo'); igual(vida(e, 1), v1 - 3);
});
prova(KS, 'controle: a mesma mágica conjurada da mão não dispara', () => {
  const e = cena({ campo: [[0, KS], [0, 'Wastes'], [0, IS], [0, SW]], mao: [[0, "Yuriko, the Tiger's Shadow"]] }); const v1 = vida(e, 1);
  conjura(e, "Yuriko, the Tiger's Shadow", alvoJ(1)); igual(vida(e, 1), v1);
});
