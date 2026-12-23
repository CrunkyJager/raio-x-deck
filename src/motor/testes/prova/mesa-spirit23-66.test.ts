// src/motor/testes/prova/mesa-spirit23-66.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const sim = (p: any) => ['sim', 'talvez', 'opcao'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;
const GB = 'Grizzly Bears', DM = 'Colossal Dreadmaw', SW = 'Swamp';
const sai = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const fichas = (e: any, j: number, sub: string) => e.campo.filter((id: number) => e.objs[id].ctrl === j && e.objs[id].ficha && (M.dadoDe(e, e.objs[id]).sub || []).includes(sub)).map((id: number) => e.objs[id]);
/** ataca com as criaturas nomeadas (o oponente sem criaturas: ninguém bloqueia) e anda até a 2ª fase principal */
const ataca = (e: any, nomes: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of nomes) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };

// ── Moseo, Vein's New Dean ({2}{B} 2/1 voar) ──
// "When Moseo enters, create a 1/1 black and green Pest creature token with "Whenever this token attacks, you gain 1 life."
//  Infusion — At the beginning of your end step, if you gained life this turn, return up to one target creature card with mana value X or less
//  from your graveyard to the battlefield, where X is the amount of life you gained this turn."
const MO = "Moseo, Vein's New Dean";
prova(MO, 'entra voando e cria uma Peste 1/1 preta e verde; quando a Peste ataca eu ganho 1', () => {
  const e = cena({ campo: terrenos(3, 0, SW), mao: [[0, MO]] }); conjura(e, MO);
  ok(kw(e, objN(e, 0, MO), 'voar'), 'voar'); const ps = fichas(e, 0, 'Pest'); igual(ps.length, 1, 'uma Peste');
  igual(pt(e, ps[0]), [1, 1]); e.turno.n += 2;   // a Peste já não está doente (outro turno meu)
  for (const id of e.campo) e.objs[id].doente = false;
  const v0 = vida(e, 0); ate(e, 'atacar'); atacaCom(e, ps[0]); fecha(e, 'atacar'); resolveTudo(e);
  igual(vida(e, 0), v0 + 1, 'ganhei 1 ao atacar com a Peste');
});
const moseoFinal = (ganho: number, morto: string) => {
  const e = cena({ campo: [[0, MO]] }); e.por(0, morto, { zona: 'cemiterio' });
  M.avancar(e); if (ganho) M.ganharVida(e, 0, ganho);
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e, alvoN(e, morto)); return e;
};
prova(MO, 'Infusão: ganhei 2 no turno, no meu final volta o Grizzly Bears (VM 2) do cemitério', () => {
  const e = moseoFinal(2, GB); ok(noCampo(e, 0).includes(GB), 'voltou'); ok(!naZona(e, 0, 'cemiterio').includes(GB));
});
prova(MO, 'controle: ganhei 2 e o cemitério só tem o Colossal Dreadmaw (VM 6): não volta', () => {
  const e = moseoFinal(2, DM); ok(!noCampo(e, 0).includes(DM)); ok(naZona(e, 0, 'cemiterio').includes(DM));
});
prova(MO, 'controle: sem ganhar vida no turno não há gatilho', () => {
  const e = moseoFinal(0, GB); ok(!noCampo(e, 0).includes(GB)); ok(naZona(e, 0, 'cemiterio').includes(GB));
});

// ── Echoing Assault ({4}{R} encantamento) ──
// "Creature tokens you control have menace. Whenever you attack a player, choose target nontoken creature that's attacking that player.
//  Create a token that's a copy of that creature, except it's 1/1. The token enters tapped and attacking that player. Sacrifice it at the beginning of the next end step."
const EA = 'Echoing Assault';
prova(EA, 'ataco com o Colossal Dreadmaw: uma cópia 1/1 entra virada e atacando; o oponente toma 6+1; ela é sacrificada no final', () => {
  const e = cena({ campo: [[0, EA], [0, DM]] }); const v1 = vida(e, 1);
  ataca(e, [DM], alvoN(e, DM, 0));
  const cs = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === DM && o.ficha);
  igual(cs.length, 1, 'uma cópia'); igual(pt(e, cs[0]), [1, 1], 'cópia 1/1'); ok(cs[0].virada, 'virada');
  ok(kw(e, cs[0], 'ameaca'), 'ficha de criatura tem ameaça'); ok(kw(e, cs[0], 'atropelar'), 'copia as habilidades (atropelar)');
  igual(vida(e, 1), v1 - 7, 'a cópia atacou também');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  igual(e.campo.filter((id: number) => e.objs[id].ficha).length, 0, 'sacrificada no final');
});
prova(EA, 'controle: a criatura não ficha não ganha ameaça', () => {
  const e = cena({ campo: [[0, EA], [0, GB]] }); ok(!kw(e, objN(e, 0, GB), 'ameaca'));
});

// ── Broodcaller Scourge ({5}{G}{G} 5/7 Dragão voar) ──
// "Whenever one or more Dragons you control deal combat damage to a player, you may put a permanent card with mana value less than or equal to that damage from your hand onto the battlefield."
const BS = 'Broodcaller Scourge';
prova(BS, 'o Dragão bate 5: ponho o Colossal Dreadmaw (VM 6)? não; o Grizzly Bears (VM 2) sim, da mão para o campo', () => {
  const e = cena({ campo: [[0, BS]], mao: [[0, DM], [0, GB]] }); ok(kw(e, objN(e, 0, BS), 'voar'));
  ataca(e, [BS], (p: any) => { const s = sim(p); if (s >= 0) return s; if (p.ops?.some((o: any) => o.id !== undefined || o.o !== undefined)) { const k = p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === GB); if (k >= 0) return k; } return -1; });
  ok(noCampo(e, 0).includes(GB), 'Urso entrou'); ok(!noCampo(e, 0).includes(DM), 'Dreadmaw (VM 6 > 5) não'); ok(naZona(e, 0, 'mao').includes(DM));
});
prova(BS, 'controle: um não Dragão bate e nada entra', () => {
  const e = cena({ campo: [[0, BS], [0, 'Hill Giant']], mao: [[0, GB]] }); for (const id of e.campo) e.objs[id].doente = false;
  ataca(e, ['Hill Giant'], sim); ok(naZona(e, 0, 'mao').includes(GB), 'ficou na mão');
});

// ── MacCready, Lamplight Mayor ({W}{B} 1/3) ──
// "Whenever a creature you control with power 2 or less attacks, it gains skulk until end of turn.
//  Whenever a creature with power 4 or greater attacks you, its controller loses 2 life and you gain 2 life."
const MC = 'MacCready, Lamplight Mayor';
prova(MC, 'o Grizzly Bears (2) ataca e ganha furtividade até o fim do turno; o Colossal Dreadmaw (6) não', () => {
  const e = cena({ campo: [[0, MC], [0, GB], [0, DM]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, DM)); fecha(e, 'atacar'); resolveTudo(e);
  ok(kw(e, objN(e, 0, GB), 'furtividade'), 'Urso com furtividade'); ok(!kw(e, objN(e, 0, DM), 'furtividade'), 'Dreadmaw sem');
});
prova(MC, 'o Colossal Dreadmaw (6) do oponente me ataca: ele perde 2 e eu ganho 2; o Grizzly Bears (2) não dispara', () => {
  const e = cena({ campo: [[0, MC], [1, DM], [1, GB]] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, DM), { jog: 0 }); atacaCom(e, objN(e, 1, GB), { jog: 0 }); fecha(e, 'atacar'); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1)], [v0 + 2, v1 - 2]);
});

// ── Blight Mound ({2}{B} encantamento) ──
// "Attacking Pests you control get +1/+0 and have menace.
//  Whenever a nontoken creature you control dies, create a 1/1 black and green Pest creature token with "When this token dies, you gain 1 life.""
const BM = 'Blight Mound';
prova(BM, 'meu Grizzly Bears morre: Peste 1/1; atacando ela fica 2/1 com ameaça; quando morre eu ganho 1', () => {
  const e = cena({ campo: [[0, BM], [0, GB]] }); sai(e, objN(e, 0, GB));
  const ps = fichas(e, 0, 'Pest'); igual(ps.length, 1, 'uma Peste'); igual(pt(e, ps[0]), [1, 1], 'parada 1/1'); ok(!kw(e, ps[0], 'ameaca'));
  ps[0].doente = false; const v1 = vida(e, 1); let visto: any = null;
  ate(e, 'atacar'); atacaCom(e, ps[0]); fecha(e, 'atacar');
  andaAte(e, 'principal2', () => { if (!visto && e.turno.ataques?.length) visto = [pt(e, ps[0]), kw(e, ps[0], 'ameaca')]; return -1; });
  igual(vida(e, 1), v1 - 2, 'atacando bate 2 (+1/+0)'); if (visto) igual(visto, [[2, 1], true], 'atacando: 2/1 com ameaça');
  const v0 = vida(e, 0); sai(e, ps[0]); igual(vida(e, 0), v0 + 1, 'morreu: ganho 1');
});
prova(BM, 'controle: ficha que morre não cria Peste', () => {
  const e = cena({ campo: [[0, BM]] }); e.por(0, GB, { obj: { ficha: { n: GB, pt: [2, 2], tipos: ['Creature'], sub: ['Bear'], cores: 'G' } } }); const u = objN(e, 0, GB);
  sai(e, u); igual(fichas(e, 0, 'Pest').length, 0, JSON.stringify(e.campo.map((i: number) => e.objs[i].n)));
});
