// src/motor/testes/prova/mesa-spirit23-66.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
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

// ── Satoru Umezawa ({1}{U}{B} 2/4) ──
// "Each creature card in your hand has ninjutsu {2}{U}{B}." (o gatilho "Whenever you activate a ninjutsu ability…" está em falta)
const SU = 'Satoru Umezawa', HG = 'Hill Giant', IS = 'Island';
const pegaN = (e: any, n: string) => (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => { const id = o.id ?? o.o; return id !== undefined && e.objs[id]?.n === n; });
const comNinjutsu = (e: any, ninja: string, quem: string, volta: string) => {
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, quem)); fecha(e, 'atacar'); let onde = '';
  for (let g = 0; g < 30 && e.perg && !onde && e.turno.passo !== 'principal2'; g++) {
    const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === ninja && e.objs[q.id].zona === 'mao') : -1;
    if (k >= 0) { onde = e.turno.passo; M.responder(e, k, (x: any) => !!x.perg); }
    else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg);
  }
  if (onde) resolveTudo(e, pegaN(e, volta)); return onde;
};
const satoru = (n: number) => cena({ campo: [[0, SU], [0, GB], [0, IS], [0, SW], ...terrenos(n, 0, IS)], mao: [[0, HG]] });
reprovada(SU, 'o Hill Giant na mão ganha ninjutsu {2}{U}{B}: o Urso não bloqueado volta à mão e o Gigante entra virado atacando (bate 3)', 'o motor só monta o ninjutsu pela kw da própria carta (habilidades.ts atvCarta lê d.kw): a estática que dá ninjutsu às criaturas na mão não vira habilidade ativável', () => {
  const e = satoru(2); const v1 = vida(e, 1);
  ok(comNinjutsu(e, HG, GB, GB), 'ninjutsu oferecido para o Gigante na mão'); andaAte(e, 'principal2');
  ok(noCampo(e, 0).includes(HG), 'Gigante no campo'); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou'); igual(vida(e, 1), v1 - 3, 'o Gigante bateu 3');
});
reprovada(SU, 'controle: com só {U}{B}{U} (3 terrenos) o ninjutsu {2}{U}{B} não é oferecido', 'passaria só porque o motor não oferece ninjutsu nenhum (ver o caso acima)', () => {
  const e = satoru(1); ok(!comNinjutsu(e, HG, GB, GB)); ok(naZona(e, 0, 'mao').includes(HG));
});

// ── Thirst for Discovery ({2}{U} instantânea) ──
// "Draw three cards. Then discard two cards unless you discard a basic land card."
const TD = 'Thirst for Discovery';
prova(TD, 'compro três (Wastes do grimório): descarto um só terreno básico e fico com 2', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, TD]] }); conjura(e, TD, (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Wastes') : -1);
  igual(naZona(e, 0, 'mao').length, 2, 'ficou com 2'); igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Wastes').length, 1, 'um básico descartado');
});
prova(TD, 'controle: compro três Grizzly Bears (nenhum básico): descarto dois e fico com 1', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, TD]], grimorio: 0 }); for (let i = 0; i < 3; i++) e.por(0, GB, { zona: 'grimorio' });
  conjura(e, TD); igual(naZona(e, 0, 'mao'), [GB]); igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === GB).length, 2);
});

// ── Pack Rat ({1}{B} */* Rato) ──
// "Pack Rat's power and toughness are each equal to the number of Rats you control. {2}{B}, Discard a card: Create a token that's a copy of this creature."
const PR = 'Pack Rat';
prova(PR, 'sozinho é 1/1; {2}{B} e descarto uma carta: ficha cópia; os dois viram 2/2', () => {
  const e = cena({ campo: [[0, PR], ...terrenos(3, 0, SW)], mao: [[0, GB]] }); igual(pt(e, objN(e, 0, PR)), [1, 1]);
  ativa(e, PR, 0); resolveTudo(e, pegaN(e, GB));
  const ratos = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === PR || (o.ficha && o.n.startsWith(PR)));
  igual(ratos.length, 2, 'dois Ratos'); ok(ratos.some((o: any) => o.ficha), 'um é ficha'); for (const r of ratos) igual(pt(e, r), [2, 2]);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'descartou o Urso');
});

// ── Baldin, Century Herdmaster ({4}{W}{W} 0/7) ──
// "During your turn, each creature assigns combat damage equal to its toughness rather than its power.
//  Whenever Baldin attacks, up to one hundred target creatures each get +0/+X until end of turn, where X is the number of cards in your hand."
const BA = 'Baldin, Century Herdmaster', CROW = 'Storm Crow';
prova(BA, 'Baldin ataca com 2 cartas na mão: ele e o Storm Crow ganham +0/+2; no meu turno batem pela resistência (9 + 4)', () => {
  const e = cena({ campo: [[0, BA], [0, CROW]], mao: [[0, GB], [0, HG]] }); const v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BA)); atacaCom(e, objN(e, 0, CROW)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && !p._x && [BA, CROW].includes(e.objs[o.o].n)) : -1);
  igual(pt(e, objN(e, 0, BA)), [0, 9], 'Baldin 0/9');
  igual(pt(e, objN(e, 0, CROW)), [1, 4], 'Storm Crow 1/4'); igual(vida(e, 1), v1 - 13, 'bateram pela resistência: 9 + 4');
});
reprovada(BA, 'no turno do oponente o Storm Crow (1/2) dele bate pelo poder: perco 1', 'o motor ignora o se {turno: seu} da estática danoPelaResist (estado/dano-combate.ts segueResist): no turno do oponente também bate pela resistência (perdi 2)', () => {
  const e = cena({ campo: [[0, BA], [1, CROW]] }); const v0 = vida(e, 0);
  e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, CROW), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual(vida(e, 0), v0 - 1);
});
prova(BA, 'controle: no meu turno, sem atacar com o Baldin, o Storm Crow (1/2) bate 2', () => {
  const e = cena({ campo: [[0, BA], [0, CROW]] }); const v1 = vida(e, 1);
  ataca(e, [CROW]); igual(vida(e, 1), v1 - 2);
});

// ── Faithful Mending ({W}{U} instantânea) ──
// "You gain 2 life, draw two cards, then discard two cards. Flashback {1}{W}{U}"
const FM = 'Faithful Mending', PL = 'Plains';
prova(FM, 'ganho 2, compro 2 e descarto 2; depois pelo flashback {1}{W}{U} do cemitério de novo, e ela vai para o exílio', () => {
  const e = cena({ campo: [[0, PL], [0, IS], [0, PL], [0, IS], [0, IS]], mao: [[0, FM], [0, GB], [0, HG]] }); const v0 = vida(e, 0);
  conjura(e, FM); igual(vida(e, 0), v0 + 2, '+2'); igual(mao(e), 2, '2 − 1 + 2 − 2'); ok(naZona(e, 0, 'cemiterio').includes(FM));
  conjura(e, FM); igual(vida(e, 0), v0 + 4, 'flashback: +2'); igual(mao(e), 2); ok(naZona(e, 0, 'exilio').includes(FM), 'exilada');
});
