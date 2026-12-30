// src/motor/testes/prova/mesa-wraith23-18.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const BANCO = 'banco/cartas/';
const cartas = () => fs.readdirSync(BANCO).map(f => JSON.parse(fs.readFileSync(BANCO + f, 'utf8')));
void naZona; void noCampo; void reprovada;

// ── família "Tap X untapped … you control" como custo: virarOutros qtd 'X', anunciado como o X da habilidade (601.2b via 602.2b) ──
const SS = 'Secluded Starforge';
const ativarX = (e: any, n: string, k: number, x: number, alvo: string) => {
  if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k);
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x)
    : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo) : -1);
};
const forja = () => cena({ campo: [[0, SS], [0, 'Grizzly Bears'], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter'], ...terrenos(2, 0, 'Wastes')] });
prova(SS, '{2}, {T}, Tap X untapped artifacts you control: Target creature gets +X/+0 until end of turn (X = 2)', () => {
  const e = forja(); ativarX(e, SS, 1, 2, 'Grizzly Bears');
  const u = objN(e, 0, 'Grizzly Bears'); igual([M.poder(e, u), M.resistencia(e, u)], [4, 2], '+2/+0');
  const viradas = e.campo.filter((id: number) => e.objs[id].n === 'Ornithopter' && e.objs[id].virada).length;
  igual(viradas, 2, 'viraram dois artefatos'); ok(objN(e, 0, SS).virada, 'a Forja virou ({T})');
});
prova(SS, 'controle: X = 0 não vira artefato nenhum e dá +0/+0; {T}: Add {C} continua', () => {
  const e = forja(); ativarX(e, SS, 1, 0, 'Grizzly Bears');
  const u = objN(e, 0, 'Grizzly Bears'); igual(M.poder(e, u), 2);
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Ornithopter' && e.objs[id].virada).length, 0);
});
test('regra: virarOutros qtd X — o X vai de 0 ao número de desviradas que batem no filtro, e também na habilidade de mana (WRAITHSEER 30/12)', () => {
  const e = forja(), o = objN(e, 0, SS), a = M.dadoDe(e, o).atv[1];
  const ops = M.opsXAtivar(e, 0, o, a, a.custo.mana, [o.id], false, false).map((p: any) => p.v);
  igual(ops, [3, 2, 1, 0], 'três Ornithopters desvirados');
  igual(M.custoComX(a.custo, 2).virarOutros.qtd, 2); ok(!('virarOutros' in M.custoComX(a.custo, 0)), 'X = 0: sem virar');
  ok(M.custoManaOk({ virar: true, virarOutros: { qtd: 'X' } } as any), 'mana com X de viradas: um pacote por X (Hazel, mesa-wraith30-21.test.ts)');
  const comX = cartas().filter(d => (d.atv || []).some((t: any) => t.custo && t.custo.virarOutros && t.custo.virarOutros.qtd === 'X')).map(d => d.n);
  ok(comX.includes(SS), 'a Forja usa o campo');
});

// ── família "This spell can't be copied": a peça já existia (subst copiada com quem.este, Display of Power); faltava escrever no dado ──
const SD = 'See Double';
const naPilha = (e: any, o: any, alvos: any[]) => { M.mover(e, o.id, 'pilha'); if (!e.pilha.includes(o.id)) e.pilha.push(o.id); o.pil = { x: 0, alvos, ctrl: 0, opc: {} }; };
prova(SD, "This spell can't be copied: a cópia do See Double é recusada e a pilha não cresce", () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); const sd = e.por(0, SD, { zona: 'mao' }), lb = e.por(0, 'Lightning Bolt', { zona: 'mao' });
  naPilha(e, lb, [[{ jog: 1 }]]); naPilha(e, sd, [[{ o: lb.id, ts: lb.ts }]]);
  const n = e.pilha.length;
  igual(M.criarCopia(e, sd, 1, { alvos: sd.pil.alvos, novos: false }), null, 'não copia'); igual(e.pilha.length, n);
});
prova(SD, 'controle: o modo 1 copia a mágica alvo (a outra mágica pode ser copiada)', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); const lb = e.por(0, 'Lightning Bolt', { zona: 'mao' }); naPilha(e, lb, [[{ jog: 1 }]]);
  const n = e.pilha.length; ok(!!M.criarCopia(e, lb, 0, { alvos: [[{ jog: 1 }]], novos: false })); igual(e.pilha.length, n + 1);
});
test("regra: nenhuma carta deixa \"This spell can't be copied\" no falta (subst copiada cobre) e toda subst copiada é suportada", () => {
  igual(cartas().filter(d => [d, ...(d.faces || [])].some((f: any) => (f.falta || []).some((t: string) => /can't be copied/.test(t)))).map(d => d.n), []);
  for (const d of cartas().filter(d => (d.subst || []).some((s: any) => s.ev === 'copiada'))) ok(d.subst.every((s: any) => M.substOk(s)), d.n);
});

// ── família "Enchanted player …" de Aura de jogador: naoGanhaVida afeta 'encantado' (M.semGanhoVida) e a vida de quem levou o dano
//    lida com {de:'atacado', o:'vida'} (no dano a jogador: o jogador que levou), sem precisar de repetirCada ──
const GW = 'Grievous Wound';
const ferida = (e: any, em: number) => e.por(0, GW, { obj: { encJog: em } });
const bolt = (e: any, j: number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1); };
prova(GW, "Enchanted player can't gain life", () => {
  const e = cena({}); ferida(e, 1); const v = e.jogs[1].vida;
  M.ganharVida(e, 1, 5); igual(e.jogs[1].vida, v, 'o encantado não ganha');
  M.ganharVida(e, 0, 5); igual(e.jogs[0].vida, v + 5, 'controle: o dono da Aura ganha');
});
prova(GW, 'Whenever enchanted player is dealt damage, they lose half their life, rounded up (40 − 3 = 37 → perde 19 → 18)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); ferida(e, 1); e.jogs[1].vida = 40; bolt(e, 1);
  igual(e.jogs[1].vida, 18);
});
prova(GW, 'controle: dano a outro jogador não dispara (só o encantado)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); ferida(e, 1); e.jogs[0].vida = 40; e.jogs[1].vida = 40; bolt(e, 0);
  igual([e.jogs[0].vida, e.jogs[1].vida], [37, 40]);
});
test("regra: naoGanhaVida afeta 'encantado' só barra o jogador que a Aura encanta; sem Aura no campo, ninguém", () => {
  const e = cena({}); igual([M.semGanhoVida(e, 0), M.semGanhoVida(e, 1)], [false, false]);
  ferida(e, 0); igual([M.semGanhoVida(e, 0), M.semGanhoVida(e, 1)], [true, false]);
  ok(M.contaOk({ de: 'atacado', o: 'vida' }), 'a vida do jogador que levou o dano é contável no efeito');
});

// ── família Foretell: a palavra já existia como 'prever' (702.143, pilha/conjurar.ts M.prever/porPrevisao); a anotação dizia
//    "pressagiar" (o nome do Omen) e as cartas ficaram sem kw ──
const SC = "Sozin's Comet";
const proximoMeu = (e: any) => { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); };
const viradas = (e: any, n: string) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === 0 && e.objs[i].virada).length;
const ofereceDe = (e: any, n: string, zona: string) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };
prova(SC, 'Foretell {2}{R}: no seu turno paga {2} e exila virada; no mesmo turno não conjura; no turno seguinte conjura do exílio por {2}{R}', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, SC], [0, 'Ornithopter']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'prever' && e.objs[o.id].n === SC);
  ok(naZona(e, 0, 'exilio').includes(SC), 'exilada'); igual(viradas(e, 'Mountain'), 2, 'pagou {2}');
  const X = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((x: any) => x.n === SC); ok(X.faceBaixo, 'virada para baixo');
  ok(!ofereceDe(e, SC, 'exilio'), 'no mesmo turno não');
  proximoMeu(e); ok(ofereceDe(e, SC, 'exilio'), 'no turno seguinte pode');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SC && e.objs[o.id].zona === 'exilio'); resolveTudo(e);
  igual(viradas(e, 'Mountain'), 3, 'custo de prever {2}{R}'); ok(naZona(e, 0, 'cemiterio').includes(SC), 'resolveu');
});
prova(SC, 'controle: da mão continua {3}{R}{R}, e sem {2} não prevê', () => {
  const e = cena({ campo: terrenos(1, 0, 'Mountain'), mao: [[0, SC], [0, 'Ornithopter']] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'prever'), 'sem {2} não prevê');
  const f = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, SC], [0, 'Ornithopter']] }); f.perg = null; M.avancar(f);
  respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === SC); resolveTudo(f); igual(viradas(f, 'Mountain'), 5);
});
test('regra: nenhuma carta deixa Foretell no falta, e toda kw prever tem custo', () => {
  const todas = cartas();
  igual(todas.filter(d => [d, ...(d.faces || [])].some((f: any) => (f.falta || []).some((t: string) => /^Foretell/.test(t)))).map(d => d.n), []);
  igual(todas.filter(d => (d.kw || []).some((k: any) => k.k === 'prever' && !k.custo)).map(d => d.n), []);
  ok(todas.find(d => d.n === 'Saw It Coming').kw.some((k: any) => k.k === 'prever'), 'Saw It Coming também');
});

// ── família "Doctor's companion" (702.124m): regra de montar deck, como parceiro/antecedente — palavra só de deck (M.KW_SO_DECK) ──
const K9 = 'K-9, Mark I';
prova(K9, "Doctor's companion: a palavra está no dado e é só de montagem (na partida não muda nada: segue 1/1)", () => {
  const e = cena({ campo: [[0, K9]] }); const k = objN(e, 0, K9);
  ok((M.dadoDe(e, k).kw || []).some((x: any) => x.k === 'companheiroDoutor'), 'kw companheiroDoutor');
  ok(M.KW_SO_DECK.has('companheiroDoutor'), 'só de deck');
  igual([M.poder(e, k), M.resistencia(e, k)], [1, 1]);
});
test("regra: toda palavra de montar comandante duplo (parceiro, parceiroCom, escolhaAntecedente, companheiroDoutor) está no esquema e em KW_SO_DECK", () => {
  const esq = fs.readFileSync('banco/esquema.json', 'utf8');
  for (const k of ['parceiro', 'parceiroCom', 'escolhaAntecedente', 'companheiroDoutor']) { ok(M.KW_SO_DECK.has(k), k); ok(esq.includes(`"${k}"`), 'esquema ' + k); }
  igual(cartas().filter(d => (d.falta || []).some((t: string) => /^Doctor's companion/.test(t))).map(d => d.n), []);
});

// ── família "if two … cards that share a color were milled this way, repeat": conta lembradas o 'cores' junta 'repetidas'
//    (M.coresRepetidasLembradas, fx/extra.ts) como condição do repetirTalvez (enquanto) ──
const ST = "Sphinx's Tutelage";
const comprar1 = (e: any) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ST);   // {5}{U}: Draw a card, then discard
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); };
prova(ST, 'Whenever you draw a card, target opponent mills two cards. If two nonland cards that share a color were milled this way, repeat', () => {
  const e = cena({ campo: [[0, ST], ...terrenos(6, 0, 'Island')] }); e.por(0, 'Island', { zona: 'grimorio' });
  for (const n of ['Island', 'Island', 'Grizzly Bears', 'Forest', 'Lightning Bolt', 'Shock']) e.por(1, n, { zona: 'grimorio' });   // topo: Shock, Bolt (vermelhas) → repete
  comprar1(e);
  igual(naZona(e, 1, 'cemiterio').length, 4, 'Shock+Bolt repetem; Forest+Urso não'); igual(naZona(e, 1, 'cemiterio').sort(), ['Forest', 'Grizzly Bears', 'Lightning Bolt', 'Shock'], 'parou depois de Forest+Urso');
});
prova(ST, 'controle: duas não terreno de cores diferentes não repetem', () => {
  const e = cena({ campo: [[0, ST], ...terrenos(6, 0, 'Island')] }); e.por(0, 'Island', { zona: 'grimorio' });
  for (const n of ['Island', 'Island', 'Grizzly Bears', 'Lightning Bolt']) e.por(1, n, { zona: 'grimorio' });
  comprar1(e); igual(naZona(e, 1, 'cemiterio').length, 2);
});
test('regra: cores repetidas entre as lembradas — incolor e terreno filtrado não contam; uma cor em comum basta', () => {
  const e = cena({}); const ids = ['Lightning Bolt', 'Shock', 'Ornithopter', 'Grizzly Bears'].map(n => e.por(0, n, { zona: 'cemiterio' }).id);
  igual(M.coresRepetidasLembradas(e, { lembrados: ids } as any), 2, 'as duas vermelhas');
  igual(M.coresRepetidasLembradas(e, { lembrados: [ids[2], ids[3]] } as any), 0);
  ok(M.contaOk({ de: 'lembradas', o: 'cores', junta: 'repetidas', f: { nao: ['Land'] } }, 'cond'), 'vale como condição');
});

// ── reprovadas nesta rodada (sem conserto genérico seguro no tempo; o motivo vai no caso) ──
reprovada('Jeweled Amulet', "Note the type of mana spent…; {T}, remove a charge counter: add one mana of the last noted type",
  'família "mana do tipo anotado": o motor não guarda o tipo da mana gasta num custo de ativação, e a fonte de mana com tirarMarcador + tipo variável não cabe no plano de pagamento', () => {});
reprovada('The Masamune', 'Equipped creature has "If a creature dying causes a triggered ability of … an emblem you own to trigger, that ability triggers an additional time"',
  'família "emblema como fonte de gatilho": dobraGatilho só olha permanentes; o motor não tem emblemas com habilidade desencadeada', () => {});
reprovada('Rona, Herald of Invasion // Rona, Tolarian Obliterator', "Whenever a source deals damage to Rona, that source's controller exiles a card from their hand at random…",
  'família "dano ao este, efeito do controlador da fonte": exilar da mão ao acaso por outro jogador e conjurar/pôr sob seu controle depois pede gatilho com quem = controlador da fonte e permissão de jogar a carta exilada; sem peça genérica segura', () => {});
