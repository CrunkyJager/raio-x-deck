// src/motor/testes/prova/mesa-spirit23-12.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Celestine … Black Waltz No. 3). Esperado: Oracle.
import { ate, fecha } from './ajuda';
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const noCemit = (e: any, j: number, n: string) => e.por(j, n, { zona: 'cemiterio' });
const vida = (e: any, j: number) => e.jogs[j].vida;
const GB = 'Grizzly Bears', LB = 'Lightning Bolt';
const miraJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;

// ── Celestine, the Living Saint ──
const CE = 'Celestine, the Living Saint';
prova(CE, 'Flying, lifelink', () => {
  const e = cena({ campo: [[0, CE]] }); const c = objN(e, 0, CE);
  ok(M.temKw(e, c, 'voar'), 'voar'); ok(M.temKw(e, c, 'vinculoVida'), 'vínculo com a vida');
});
prova(CE, 'no seu final: volta do cemitério ao campo criatura com VM até a vida ganha no turno (3 de vida: o Urso volta, o Serra Angel não serve)', () => {
  const e = cena({ campo: [[0, CE, { virada: true }]] }); noCemit(e, 0, GB); noCemit(e, 0, 'Serra Angel');   // virada: não ataca (o vínculo somaria vida)
  M.ganharVida(e, 0, 3); let ops: string[] = [];
  andaAte(e, 'limpeza', (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); } return -1; });
  ok(!ops.includes('Serra Angel'), 'alvos: ' + JSON.stringify(ops));   // só o Urso serve: o motor mira sem perguntar
  ok(noCampo(e, 0).includes(GB), 'o Urso voltou'); ok(naZona(e, 0, 'cemiterio').includes('Serra Angel'));
});
prova(CE, 'controle: sem vida ganha no turno, nada no cemitério serve (X = 0)', () => {
  const e = cena({ campo: [[0, CE, { virada: true }]] }); noCemit(e, 0, GB); let viu = false;
  andaAte(e, 'limpeza', (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) viu = true; return -1; });
  ok(!viu, 'o Urso não é alvo'); ok(naZona(e, 0, 'cemiterio').includes(GB));
});

// ── Charred Foyer // Warped Space ──
const CF = 'Charred Foyer';
const conjSala = (e: any) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CF && o.face === 'esq'); resolveTudo(e); return e.objs[e.campo.find((i: number) => e.objs[i].n === CF)]; };
const noTopo = (e: any, n: string) => { const t = e.por(0, n, { zona: 'mao' }); M.mover(e, t.id, 'grimorio'); return t.id; };   // fim do array = topo
const minhaManut = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1'); };
prova('Charred Foyer // Warped Space', 'Charred Foyer: na sua manutenção exila o topo do grimório e pode jogá-lo neste turno', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, CF]] }); const x = conjSala(e); igual([x.portas.e, x.portas.d], [true, false], 'só a esquerda');
  const topoId = noTopo(e, LB); minhaManut(e);
  igual(e.objs[topoId].zona, 'exilio', 'o topo foi exilado'); M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === topoId), 'pode conjurar a carta exilada');
});
prova('Charred Foyer // Warped Space', 'Warped Space: a mágica conjurada do exílio sai por {0} (o Hill Giant do topo entra sem virar terreno)', () => {
  const e = cena({ campo: terrenos(10, 0, 'Mountain'), mao: [[0, CF]] }); const x = conjSala(e);
  M.avancar(e); respE(e, (o: any) => o.a === 'destrancar'); resolveTudo(e); igual([x.portas.e, x.portas.d], [true, true], 'as duas destrancadas');
  const topoId = noTopo(e, 'Hill Giant'); minhaManut(e); igual(e.objs[topoId].zona, 'exilio');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === topoId); resolveTudo(e);
  ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant no campo');
  igual(e.campo.filter((i: number) => e.objs[i].n === 'Mountain' && e.objs[i].virada).length, 0, 'nenhuma Montanha virada: custou {0}');
});

// ── Rite of the Dragoncaller ──
const RD = 'Rite of the Dragoncaller';
prova(RD, 'Whenever you cast an instant or sorcery spell, create a 5/5 red Dragon with flying', () => {
  const e = cena({ campo: [[0, RD], [0, 'Mountain']], mao: [[0, LB]] }); conjura(e, LB, miraJog(1));
  const d = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.ficha);
  igual(d.length, 1, 'um Dragão'); const dd = M.dadoDe(e, d[0]);
  igual([dd.pt, dd.cores, dd.sub], [[5, 5], 'R', ['Dragon']]); ok(M.temKw(e, d[0], 'voar'), 'voa');
});
prova(RD, 'controle: criatura conjurada não cria Dragão', () => {
  const e = cena({ campo: [[0, RD], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(e, GB);
  igual(e.campo.filter((id: number) => e.objs[id].ficha).length, 0);
});

// ── Golgari Grave-Troll ──
const GT = 'Golgari Grave-Troll';
prova(GT, 'entra com um +1/+1 por card de criatura no seu cemitério (terreno não conta)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, GT]] }); noCemit(e, 0, GB); noCemit(e, 0, 'Serra Angel'); noCemit(e, 0, 'Forest'); noCemit(e, 1, GB);
  conjura(e, GT); igual(mais1(objN(e, 0, GT)), 2, 'duas criaturas minhas');
});
prova(GT, '{1}, tira um +1/+1: regenera (escudo; sem marcador não ativa)', () => {
  const e = cena({ campo: [[0, GT, { obj: { marc: { '+1/+1': 2 } } }], [0, 'Forest'], [0, 'Forest']] }); const t = objN(e, 0, GT);
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === t.id), 'ativa');
  respE(e, (o: any) => o.a === 'ativar' && o.id === t.id); resolveTudo(e);
  igual(mais1(e.objs[t.id]), 1, 'tirou um marcador'); igual(e.objs[t.id].regen?.n, 1, 'ganhou escudo de regeneração');
  respE(e, (o: any) => o.a === 'ativar' && o.id === t.id); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes(GT), 'tirou o último: 0/0 morre (regenerar não salva de resistência 0, 704.5f)');
});
prova(GT, 'Dragar 6: no lugar da compra tritura seis e o Troll volta à mão', () => {
  const e = cena({ campo: [] }); noCemit(e, 0, GT); e.perg = null!; M.avancar(e);
  const g0 = e.jogs[0].zonas.grimorio.length; const f = (p: any) => p.tipo === 'dragar' ? p.ops.findIndex((o: any) => o.a === 'dragar') : -1;
  andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f);
  ok(naZona(e, 0, 'mao').includes(GT), 'Troll na mão'); igual(g0 - e.jogs[0].zonas.grimorio.length, 6, 'seis triturados');
});

// ── Emet-Selch of the Third Seat ──
const ES = 'Emet-Selch of the Third Seat';
prova(ES, 'mágica conjurada do cemitério custa {2} a menos (Deep Analysis: flashback {1}{U} + 3 de vida sai com só uma Ilha)', () => {
  const e = cena({ campo: [[0, ES], [0, 'Island']] }); noCemit(e, 0, 'Deep Analysis'); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Deep Analysis'), 'flashback {1}{U} − {2} = {U}');
  const c = cena({ campo: [[0, 'Island']] }); noCemit(c, 0, 'Deep Analysis'); M.avancar(c);
  ok(!c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === 'Deep Analysis'), 'controle: sem a Emet-Selch não dá');
});
prova(ES, 'oponente perde vida: posso conjurar instantânea do meu cemitério, que vai para o exílio; só uma vez por turno', () => {
  const e = cena({ campo: [[0, ES], [0, 'Mountain'], [0, 'Mountain']] }); noCemit(e, 0, LB);
  const pega = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === LB)) : p.tipo === 'opcao' || p.tipo === 'talvez' ? 0 : -1;
  M.perderVida(e, 1, 1); M.avancar(e); resolveTudo(e, pega);
  igual(vida(e, 1), 40 - 1 - 3, 'o Bolt do cemitério acertou o oponente'); ok(naZona(e, 0, 'exilio').includes(LB), 'exilado em vez do cemitério');
  noCemit(e, 0, 'Shock'); M.perderVida(e, 1, 1); M.avancar(e); resolveTudo(e, pega);
  ok(naZona(e, 0, 'cemiterio').includes('Shock'), 'segunda perda no turno: não dispara de novo');
});

// ── Skirge Familiar ──
const SF = 'Skirge Familiar';
prova(SF, 'Flying', () => { ok(M.temKw(cena({ campo: [[0, SF]] }), objN(cena({ campo: [[0, SF]] }), 0, SF), 'voar')); });
// "Discard a card: Add {B}" fica em falta (motor: mana com custo descartar não entra, CUSTO_OK em src/motor/mana.ts)

// ── Eye of Ugin ──
const EU = 'Eye of Ugin';
prova(EU, 'mágica Eldrazi incolor custa {2} a menos (Endbringer {5}{C} com quatro Wastes)', () => {
  const e = cena({ campo: [[0, EU], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Endbringer']] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Endbringer'), 'Endbringer por {3}{C}');
  const s = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, 'Endbringer']] }); M.avancar(s);
  ok(!s.perg.ops.some((o: any) => o.a === 'conjurar' && s.objs[o.id].n === 'Endbringer'), 'controle: sem o Eye, cinco Wastes não pagam');
  const c = cena({ campo: [[0, EU]], mao: [[0, 'Mind Stone']] }); M.avancar(c);
  ok(!c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === 'Mind Stone'), 'controle: incolor não-Eldrazi ({2}) não desconta');
});
prova(EU, '{7},{T}: busca criatura incolor, revela e põe na mão', () => {
  const e = cena({ campo: [[0, EU], ...terrenos(7, 0, 'Wastes')] }); const o = e.por(0, 'Ornithopter', { zona: 'mao' }); M.mover(e, o.id, 'grimorio');
  e.por(0, GB, { zona: 'mao' }); M.mover(e, e.jogs[0].zonas.mao[0], 'grimorio');
  M.avancar(e); respE(e, (x: any) => x.a === 'ativar' && e.objs[x.id].n === EU);
  resolveTudo(e, (p: any) => { const i = (p.ops || []).findIndex((x: any) => x.o === o.id || x.id === o.id); return i; });
  ok(naZona(e, 0, 'mao').includes('Ornithopter'), 'Ornithopter na mão'); ok(!naZona(e, 0, 'mao').includes(GB), 'o Urso (verde) não serve');
});

// ── Chatterstorm ──
const CH = 'Chatterstorm';
prova(CH, 'cria um Esquilo 1/1 verde; tempestade copia por mágica anterior no turno', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Mountain']], mao: [[0, LB], [0, CH]] }); conjura(e, LB, miraJog(1)); conjura(e, CH);
  const sq = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha);
  igual(sq.length, 2, 'original + uma cópia'); igual([M.dadoDe(e, sq[0]).pt, M.dadoDe(e, sq[0]).cores, M.dadoDe(e, sq[0]).sub], [[1, 1], 'G', ['Squirrel']]);
});
prova(CH, 'controle: primeira mágica do turno, só um Esquilo', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, CH]] }); conjura(e, CH);
  igual(e.campo.filter((id: number) => e.objs[id].ficha).length, 1);
});

// ── Necroskitter ──
const NS = 'Necroskitter';
prova(NS, 'Wither: o dano em criatura vira marcador -1/-1', () => {
  const e = cena({ campo: [[0, NS], [1, 'Serra Angel']] }); const s = objN(e, 1, 'Serra Angel');
  const n = objN(e, 0, NS); M.danoEm(e, s, 1, { kw: M.kwDe(e, n), ctrl: 0, o: n });
  igual((s.marc as any)['-1/-1'], 1, 'um -1/-1'); igual(s.dano || 0, 0, 'sem dano marcado');
});
prova(NS, 'morre criatura do oponente com -1/-1: posso trazê-la para o meu campo; sem marcador não', () => {
  const e = cena({ campo: [[0, NS], [1, GB, { obj: { marc: { '-1/-1': 1 } } }], [1, 'Serra Angel']] });
  const ctx = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } } as any;
  M.destruirGuardando(e, [objN(e, 1, GB), objN(e, 1, 'Serra Angel')], false, ctx); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'opcao' || p.tipo === 'talvez' ? 0 : -1);
  ok(noCampo(e, 0).includes(GB), 'o Urso veio para mim'); ok(naZona(e, 1, 'cemiterio').includes('Serra Angel'), 'o Anjo sem marcador fica');
});

// ── Black Waltz No. 3 ──
const BW = 'Black Waltz No. 3';
prova(BW, 'Flying, deathtouch; mágica não-criatura: 2 de dano a cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, BW], [0, 'Mountain'], ...terrenos(2, 0, 'Forest')], mao: [[0, LB], [0, GB]] }); const b = objN(e, 0, BW);
  ok(M.temKw(e, b, 'voar') && M.temKw(e, b, 'toqueMortifero'));
  conjura(e, LB, miraJog(1)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 40 - 3 - 2, 40 - 2]);
  conjura(e, GB); igual([vida(e, 1), vida(e, 2)], [35, 38], 'controle: criatura não dispara');
});
