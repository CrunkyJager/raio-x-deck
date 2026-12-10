// src/motor/testes/prova/stangg.test.ts — T69: deck do Stangg (exemplo e deck do Felipe na Mesa), jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, podeConjurar, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1 } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const fo = (n: number) => terrenos(n, 0, 'Forest'), mo = (n: number) => terrenos(n, 0, 'Mountain');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const total = (e: any) => Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + b, 0);
// conjura uma Aura/feitiço na criatura `alvo` (sua)
const encanta = (e: any, aura: string, alvo: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, aura); resolveTudo(e, ou(alvoN(e, alvo, 0), f)); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };

prova('Stangg, Echo Warrior', 'ao atacar cria Stangg Twin 3/4 virado e atacando, com cópia das Auras/Equipamentos', () => {
  const e = cena({ campo: [[0, 'Stangg, Echo Warrior'], [0, 'Forest']], mao: [[0, 'Audacity']] });
  encanta(e, 'Audacity', 'Stangg, Echo Warrior');
  ataca(e, ['Stangg, Echo Warrior']);
  const t = fichas(e).find((o: any) => /Stangg Twin/.test(o.n)); ok(t, 'Stangg Twin: ' + noCampo(e, 0));
  igual(e.jogs[1].vida, 40 - 5 - 5, 'Stangg 5/4 + Twin 5/4 com a cópia da Audacity');
});
reprovada('Gruul Signet', '{1}, {T}: {R}{G} (paga um Goblin Anarchomancer)', 'fonte de mana com custo ou efeito extra ({1},{T}: / dano em você / {G},{T}:) não entra no pagamento: com só ela no campo a mágica nem aparece para conjurar', () => {
  const e = cena({ campo: [[0, 'Gruul Signet'], [0, 'Wastes']], mao: [[0, 'Goblin Anarchomancer']] });
  ok(podeConjurar(e, 'Goblin Anarchomancer'), '{R}{G}');
});
prova('Helm of the Gods', 'equipada +1/+1 por encantamento seu', () => {
  const e = cena({ campo: [[0, 'Helm of the Gods'], [0, 'Wastes'], [0, 'Grizzly Bears'], [0, 'Wild Growth'], [0, 'Eidolon of Blossoms']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Helm of the Gods'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
});
prova("Hunter's Bow", 'ao entrar anexa a criatura sua e ela causa dano = poder em até uma criatura que você não controla; alcance', () => {
  const e = cena({ campo: [...fo(2), [0, 'Colossal Dreadmaw']], mao: [[0, "Hunter's Bow"]] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, "Hunter's Bow"); resolveTudo(e, ou(alvoN(e, 'Colossal Dreadmaw', 0), alvoN(e, 'Hill Giant', 1)));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'gigante morreu'); ok(M.temKw(e, objN(e, 0, 'Colossal Dreadmaw'), 'alcance'), 'alcance');
});
prova('Mage Slayer', 'equipada ataca: causa dano = poder ao jogador atacado', () => {
  const e = cena({ campo: [[0, 'Mage Slayer'], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Mage Slayer'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 36);
});
prova('Nettlecyst', 'arma viva: Germe 0/0 equipado; +1/+1 por artefato/encantamento seu', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Sol Ring']], mao: [[0, 'Nettlecyst']] });
  M.avancar(e); conj(e, 'Nettlecyst'); resolveTudo(e);
  const g = fichas(e)[0]; ok(g, 'Germe'); igual(pt(e, g), [2, 2], 'Sol Ring + Nettlecyst');
});
prova('Thran Power Suit', 'equipada +1/+1 por Aura/Equipamento nela; resguardo {2}', () => {
  const e = cena({ campo: [[0, 'Thran Power Suit'], ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Thran Power Suit'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'resguardo'), 'resguardo');
});
prova('Game Trail', 'entra virado a menos que você revele Montanha ou Floresta da mão', () => {
  const e = cena({ mao: [[0, 'Game Trail']] }); ok(jogaTerreno(e, 'Game Trail', sim).virada, 'sem revelar: virado');
  const f = cena({ mao: [[0, 'Game Trail'], [0, 'Forest']] }); ok(!jogaTerreno(f, 'Game Trail', sim).virada, 'revelou: desvirado');
});
prova('Gruul Turf', 'entra virado e devolve um terreno seu à mão; {T}: {R}{G}', () => {
  const e = cena({ campo: fo(1), mao: [[0, 'Gruul Turf']] }); const t = jogaTerreno(e, 'Gruul Turf');
  ok(t.virada, 'virado'); igual(naZona(e, 0, 'mao'), ['Forest']);
});
reprovada('Karplusan Forest', '{T}: {C}; ou {R}/{G} com 1 de dano em você (paga um Lightning Bolt)', 'fonte de mana com custo ou efeito extra ({1},{T}: / dano em você / {G},{T}:) não entra no pagamento: com só ela no campo a mágica nem aparece para conjurar', () => {
  const e = cena({ campo: [[0, 'Karplusan Forest']], mao: [[0, 'Lightning Bolt']] });
  ok(podeConjurar(e, 'Lightning Bolt'), 'paga {R}'); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([e.jogs[0].vida, e.jogs[1].vida], [39, 37]);
});
prova('Kessig Wolf Run', '{X}{R}{G}, {T}: criatura alvo +X/+0 e atropelar', () => {
  const e = cena({ campo: [[0, 'Kessig Wolf Run'], ...mo(1), ...fo(3), [0, 'Grizzly Bears']], mao: [[0, 'Swamp']] });
  M.avancar(e); ativa(e, 'Kessig Wolf Run', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Kessig Wolf Run').length - 1);
  resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), (p: any) => p.tipo === 'x' ? 0 : -1));
  const b = objN(e, 0, 'Grizzly Bears'); igual(M.poder(e, b), 4, 'X = 2'); ok(M.temKw(e, b, 'atropelar'), 'atropelar');
});
reprovada('Mossfire Valley', '{1}, {T}: {R}{G} (paga um Goblin Anarchomancer)', 'fonte de mana com custo ou efeito extra ({1},{T}: / dano em você / {G},{T}:) não entra no pagamento: com só ela no campo a mágica nem aparece para conjurar', () => {
  const e = cena({ campo: [[0, 'Mossfire Valley'], [0, 'Wastes']], mao: [[0, 'Goblin Anarchomancer']] });
  ok(podeConjurar(e, 'Goblin Anarchomancer'), '{R}{G}');
});
prova('Rockfall Vale', 'entra virado a menos que você controle 2 ou mais outros terrenos', () => {
  const e = cena({ campo: fo(1), mao: [[0, 'Rockfall Vale']] }); ok(jogaTerreno(e, 'Rockfall Vale').virada, 'virado');
  const f = cena({ campo: fo(2), mao: [[0, 'Rockfall Vale']] }); ok(!jogaTerreno(f, 'Rockfall Vale').virada, 'desvirado');
});
prova('Rootbound Crag', 'entra virado a menos que você controle Montanha ou Floresta', () => {
  const e = cena({ campo: terrenos(1, 0, 'Island'), mao: [[0, 'Rootbound Crag']] }); ok(jogaTerreno(e, 'Rootbound Crag').virada, 'virado');
  const f = cena({ campo: fo(1), mao: [[0, 'Rootbound Crag']] }); ok(!jogaTerreno(f, 'Rootbound Crag').virada, 'desvirado');
});
prova('Spire Garden', 'entra virado a menos que você tenha 2 ou mais oponentes', () => {
  const e = cena({ mao: [[0, 'Spire Garden']] }); ok(jogaTerreno(e, 'Spire Garden').virada, '1 oponente: virado');
  const f = cena({ jogs: 3, mao: [[0, 'Spire Garden']] }); ok(!jogaTerreno(f, 'Spire Garden').virada, '2 oponentes: desvirado');
});
prova('Stomping Ground', 'pode pagar 2 de vida para entrar desvirado', () => {
  const e = cena({ mao: [[0, 'Stomping Ground']] }); const t = jogaTerreno(e, 'Stomping Ground', (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1);
  ok(!t.virada && e.jogs[0].vida === 38, `pagou: virada ${t.virada}, vida ${e.jogs[0].vida}`);
  const f = cena({ mao: [[0, 'Stomping Ground']] }); const u = jogaTerreno(f, 'Stomping Ground', (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1);
  ok(u.virada && f.jogs[0].vida === 40, 'não pagou: virado');
});
prova('Chishiro, the Shattered Blade', 'Aura/Equipamento seu entra: Espírito 2/2 com ameaça; no seu final +1/+1 em cada criatura modificada', () => {
  const e = cena({ campo: [[0, 'Chishiro, the Shattered Blade'], ...fo(1), [0, 'Grizzly Bears']], mao: [[0, 'Rancor']] });
  encanta(e, 'Rancor', 'Grizzly Bears'); const f = fichas(e); igual(f.length, 1); ok(M.temKw(e, f[0], 'ameaca'), 'ameaça');
  andaAte(e, 'limpeza'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'urso com Aura'); igual(mais1(objN(e, 0, 'Chishiro, the Shattered Blade')), 0);
});
prova('Eidolon of Blossoms', 'constelação: compra 1', () => {
  const e = cena({ campo: fo(4), mao: [[0, 'Eidolon of Blossoms']] }); M.avancar(e); conj(e, 'Eidolon of Blossoms'); resolveTudo(e); igual(mao(e), 1);
});
prova('Goblin Anarchomancer', 'mágica vermelha ou verde custa {1} a menos', () => {
  const e = cena({ campo: [[0, 'Goblin Anarchomancer'], ...fo(1)], mao: [[0, 'Grizzly Bears']] });
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'), 'urso por {G}');
});
prova('Herald of the Pantheon', 'encantamento custa {1} a menos; conjurar encantamento: ganha 1', () => {
  const e = cena({ campo: [[0, 'Herald of the Pantheon'], ...fo(1), [0, 'Grizzly Bears']], mao: [[0, 'Setessan Training']] });
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Setessan Training'), 'por {G}');
  conj(e, 'Setessan Training'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(e.jogs[0].vida, 41);
});
prova('Kodama of the West Tree', 'criatura modificada sua tem atropelar; dano de combate em jogador: busca básico virado', () => {
  const e = cena({ campo: [[0, 'Kodama of the West Tree'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]] }); e.por(0, 'Forest', { zona: 'grimorio' });
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'atropelar'), 'atropelar');
  ataca(e, ['Grizzly Bears'], sim); igual(noCampo(e, 0).length, 3, 'buscou um básico');
});
prova("Nylea's Colossus", 'constelação: dobra poder e resistência da criatura alvo', () => {
  const e = cena({ campo: [...fo(1), [0, "Nylea's Colossus"], [0, 'Grizzly Bears']], mao: [[0, 'Wild Growth']] });
  M.avancar(e); conj(e, 'Wild Growth'); resolveTudo(e, ou(alvoN(e, 'Forest'), alvoN(e, 'Grizzly Bears')));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
});
prova('Red XIII, Proud Warrior', 'vigilância, atropelar; outras modificadas também; ao entrar volta Aura/Equipamento do cemitério à mão', () => {
  const e = cena({ campo: [...mo(1), ...fo(2), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Red XIII, Proud Warrior']] }); e.por(0, 'Rancor', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Red XIII, Proud Warrior'); resolveTudo(e, alvoN(e, 'Rancor'));
  ok(naZona(e, 0, 'mao').includes('Rancor'), 'Rancor voltou'); const b = objN(e, 0, 'Grizzly Bears');
  ok(M.temKw(e, b, 'vigilancia') && M.temKw(e, b, 'atropelar'), 'urso modificado');
});
prova('Sanctum Weaver', '{T}: X de uma cor, X = encantamentos seus', () => {
  const e = cena({ campo: [[0, 'Sanctum Weaver'], [0, 'Eidolon of Blossoms']], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === 'Sanctum Weaver'); resolveTudo(e); igual(total(e), 2);
});
prova('Setessan Champion', 'encantamento seu entra: +1/+1 nele e compra 1', () => {
  const e = cena({ campo: [[0, 'Setessan Champion'], ...fo(1)], mao: [[0, 'Wild Growth']] });
  M.avancar(e); conj(e, 'Wild Growth'); resolveTudo(e, alvoN(e, 'Forest')); igual([mais1(objN(e, 0, 'Setessan Champion')), mao(e)], [1, 1]);
});
prova('Tanglespan Lookout', 'Aura sua entra: compra 1', () => {
  const e = cena({ campo: [[0, 'Tanglespan Lookout'], ...fo(1)], mao: [[0, 'Wild Growth']] });
  M.avancar(e); conj(e, 'Wild Growth'); resolveTudo(e, alvoN(e, 'Forest')); igual(mao(e), 1);
});
prova('Storm Herald', 'pressa', () => {
  const e = cena({ campo: [[0, 'Storm Herald', { doente: true }]] }); ok(M.temKw(e, objN(e, 0, 'Storm Herald'), 'pressa'), 'pressa');
});
reprovada('Storm Herald', 'ao entrar devolve Auras do cemitério ao campo anexadas a criaturas suas', 'o Rancor fica no cemitério', () => {
  const e = cena({ campo: [...mo(3), [0, 'Grizzly Bears']], mao: [[0, 'Storm Herald']] }); e.por(0, 'Rancor', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Storm Herald'); resolveTudo(e, ou(sim, alvoN(e, 'Grizzly Bears'), (p: any) => p.tipo === 'escolher' || p.tipo === 'varios' ? 0 : -1));
  ok(noCampo(e, 0).includes('Rancor'), 'Rancor voltou ao campo'); ok(M.temKw(e, objN(e, 0, 'Storm Herald'), 'pressa'), 'pressa');
});
prova('Audacity', 'encantada +2/+0 e atropelar; ao ir ao cemitério do campo: compra 1', () => {
  const e = cena({ campo: [...fo(1), ...mo(1), [0, 'Grizzly Bears']], mao: [[0, 'Audacity'], [0, 'Lightning Bolt']] });
  encanta(e, 'Audacity', 'Grizzly Bears'); const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 2]); ok(M.temKw(e, b, 'atropelar'), 'atropelar');
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mao(e), 1);
});
prova('Alpha Authority', 'encantada tem antimagia', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears']], mao: [[0, 'Alpha Authority']] }); encanta(e, 'Alpha Authority', 'Grizzly Bears');
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'antimagia'), 'antimagia');
});
prova('Ancestral Mask', 'encantada +2/+2 por outro encantamento no campo', () => {
  const e = cena({ campo: [...fo(3), [0, 'Grizzly Bears'], [0, 'Eidolon of Blossoms'], [1, 'Wild Growth']], mao: [[0, 'Ancestral Mask']] });
  encanta(e, 'Ancestral Mask', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [6, 6]);
});
prova('Bear Umbra', 'encantada +2/+2; ao atacar desvira seus terrenos; armadura de umbra', () => {
  const e = cena({ campo: [...fo(4), [0, 'Grizzly Bears']], mao: [[0, 'Bear Umbra']] }); encanta(e, 'Bear Umbra', 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
  ataca(e, ['Grizzly Bears']); ok(e.campo.filter((id: number) => e.objs[id].n === 'Forest').every((id: number) => !e.objs[id].virada), 'desvirou');
});
prova('Bequeathal', 'encantada morre: compra 2', () => {
  const e = cena({ campo: [...fo(1), ...mo(1), [0, 'Grizzly Bears']], mao: [[0, 'Bequeathal'], [0, 'Lightning Bolt']] });
  encanta(e, 'Bequeathal', 'Grizzly Bears'); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mao(e), 2);
});
prova('Canopy Cover', 'encantada não pode ser alvo de oponentes', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears']], mao: [[0, 'Canopy Cover']] }); encanta(e, 'Canopy Cover', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); ok(!M.alvosPossiveis(e, { f: 'qualquerAlvo' }, { voce: 1 }).some((x: any) => x.o === b.id), 'oponente não mira');
});
prova('Cartouche of Strength', 'ao entrar pode lutar com criatura de oponente; +1/+1 e atropelar', () => {
  const e = cena({ campo: [...fo(3), [0, 'Colossal Dreadmaw']], mao: [[0, 'Cartouche of Strength']] }); e.por(1, 'Hill Giant');
  encanta(e, 'Cartouche of Strength', 'Colossal Dreadmaw', ou(sim, alvoN(e, 'Hill Giant', 1)));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'lutou'); igual(pt(e, objN(e, 0, 'Colossal Dreadmaw')), [7, 7]);
});
prova('Demonic Ruckus', 'encantada +1/+1, ameaça, atropelar', () => {
  const e = cena({ campo: [...mo(2), [0, 'Grizzly Bears']], mao: [[0, 'Demonic Ruckus']] }); encanta(e, 'Demonic Ruckus', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'ameaca') && M.temKw(e, b, 'atropelar'), 'ameaça e atropelar');
});
prova('Dragon Mantle', 'ao entrar compra 1; encantada "{R}: +1/+0"', () => {
  const e = cena({ campo: [...mo(2), [0, 'Grizzly Bears']], mao: [[0, 'Dragon Mantle']] }); encanta(e, 'Dragon Mantle', 'Grizzly Bears'); igual(mao(e), 1);
  ativa(e, 'Grizzly Bears'); resolveTudo(e); igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 3);
});
prova('Fruit of the First Tree', 'encanta uma criatura', () => {
  const e = cena({ campo: [...fo(4), [0, 'Grizzly Bears']], mao: [[0, 'Fruit of the First Tree']] }); encanta(e, 'Fruit of the First Tree', 'Grizzly Bears');
  const f = objN(e, 0, 'Fruit of the First Tree'); igual(f.anexo && e.objs[f.anexo.id].n, 'Grizzly Bears');
});
reprovada('Fruit of the First Tree', 'encantada morre: ganha X e compra X (X = resistência)', 'o gatilho (quem: equipada) não dispara quando a criatura ENCANTADA morre: vida 40, mão 0', () => {
  const e = cena({ campo: [...fo(4), ...mo(1), [0, 'Grizzly Bears']], mao: [[0, 'Fruit of the First Tree'], [0, 'Lightning Bolt']] });
  encanta(e, 'Fruit of the First Tree', 'Grizzly Bears'); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual([e.jogs[0].vida, mao(e)], [42, 2]);
});
prova('Lion Umbra', 'só em criatura modificada; +3/+3, alcance, vigilância', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Lion Umbra']] }); encanta(e, 'Lion Umbra', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [6, 6]); ok(M.temKw(e, b, 'alcance') && M.temKw(e, b, 'vigilancia'), 'kw');
});
prova('Most Wanted', 'lampejo; +2/+1; encantada morre: 2 Tesouros', () => {
  const e = cena({ campo: [...fo(3), ...mo(1), [0, 'Grizzly Bears']], mao: [[0, 'Most Wanted'], [0, 'Lightning Bolt']] });
  encanta(e, 'Most Wanted', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 3]);
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(fichas(e).length, 2);
});
prova('Ordeal of Nylea', 'encantada ataca: +1/+1', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears']], mao: [[0, 'Ordeal of Nylea']] }); encanta(e, 'Ordeal of Nylea', 'Grizzly Bears');
  ataca(e, ['Grizzly Bears']); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1);
});
prova('Pain for All', 'ao entrar a encantada causa dano = poder em outro alvo', () => {
  const e = cena({ campo: [...mo(3), [0, 'Colossal Dreadmaw']], mao: [[0, 'Pain for All']] });
  encanta(e, 'Pain for All', 'Colossal Dreadmaw', alvoJ(1)); igual(e.jogs[1].vida, 34);
});
prova('Rancor', '+2/+0 e atropelar', () => {
  const e = cena({ campo: [...fo(1), [0, 'Grizzly Bears']], mao: [[0, 'Rancor']] }); encanta(e, 'Rancor', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 2]); ok(M.temKw(e, b, 'atropelar'), 'atropelar');
});
reprovada('Rancor', 'ao ir do campo ao cemitério volta à mão', 'a criatura morre e o Rancor não volta à mão', () => {
  const e = cena({ campo: [...fo(1), ...mo(1), [0, 'Grizzly Bears']], mao: [[0, 'Rancor'], [0, 'Lightning Bolt']] });
  encanta(e, 'Rancor', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 2]);
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(naZona(e, 0, 'mao'), ['Rancor']);
});
prova('Rune of Might', 'ao entrar compra 1; criatura encantada +1/+1 e atropelar', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears']], mao: [[0, 'Rune of Might']] }); encanta(e, 'Rune of Might', 'Grizzly Bears');
  igual(mao(e), 1); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'atropelar'), 'atropelar');
});
prova('Rune of Speed', 'ao entrar compra 1; criatura encantada +1/+0 e pressa', () => {
  const e = cena({ campo: [...mo(2), [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Rune of Speed']] }); encanta(e, 'Rune of Speed', 'Grizzly Bears');
  igual(mao(e), 1); igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 3); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'pressa');
});
prova('Setessan Training', 'ao entrar compra 1; +1/+0 e atropelar', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears']], mao: [[0, 'Setessan Training']] }); encanta(e, 'Setessan Training', 'Grizzly Bears');
  igual(mao(e), 1); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 2]);
});
prova('Snake Umbra', '+1/+1; dano a oponente: pode comprar 1', () => {
  const e = cena({ campo: [...fo(3), [0, 'Grizzly Bears']], mao: [[0, 'Snake Umbra']] }); encanta(e, 'Snake Umbra', 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); ataca(e, ['Grizzly Bears'], sim); igual(mao(e), 1);
});
prova('Strong Back', 'encantada +2/+2 por Aura e Equipamento nela', () => {
  const e = cena({ campo: [...fo(3), [0, 'Grizzly Bears']], mao: [[0, 'Strong Back']] }); encanta(e, 'Strong Back', 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
});
prova('Wild Growth', 'terreno encantado virado para mana dá {G} a mais', () => {
  const e = cena({ campo: fo(2), mao: [[0, 'Wild Growth'], [0, 'Mountain']] }); M.avancar(e); conj(e, 'Wild Growth'); resolveTudo(e, alvoN(e, 'Forest'));
  const f = e.campo.find((id: number) => e.campo.some((a: number) => e.objs[a].anexo && e.objs[a].anexo.id === id));
  ok(f !== undefined && e.objs[f].n === 'Forest', 'encantou uma Forest'); e.objs[f!].virada = false;
  igual(M.fontesDeMana(e, 0).find((x: any) => x.id === f).pacotes[0].G, 2);
});
prova('Beast Within', 'destrói permanente alvo; o controlador ganha Fera 3/3', () => {
  const e = cena({ campo: fo(3), mao: [[0, 'Beast Within']] }); e.por(1, 'Sol Ring');
  M.avancar(e); conj(e, 'Beast Within'); resolveTudo(e, alvoN(e, 'Sol Ring')); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring']); igual(fichas(e, 1).length, 1);
});
prova('Chaos Warp', 'o dono embaralha o permanente alvo no grimório e revela o topo (permanente entra)', () => {
  const e = cena({ campo: mo(3), mao: [[0, 'Chaos Warp']] }); e.por(1, 'Colossal Dreadmaw');
  M.avancar(e); conj(e, 'Chaos Warp'); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw'));
  ok(!noCampo(e, 1).includes('Colossal Dreadmaw') || e.jogs[1].zonas.grimorio.length >= 30, 'foi ao grimório');
});
prova('Heroic Intervention', 'seus permanentes ganham antimagia e indestrutível até o fim do turno', () => {
  const e = cena({ campo: [...fo(2), [0, 'Grizzly Bears']], mao: [[0, 'Heroic Intervention']] });
  M.avancar(e); conj(e, 'Heroic Intervention'); resolveTudo(e); const b = objN(e, 0, 'Grizzly Bears');
  ok(M.temKw(e, b, 'antimagia') && M.temKw(e, b, 'indestrutivel'), 'as duas');
});
prova('Royal Treatment', 'antimagia até o fim do turno e Papel Real (+1/+1, resguardo {1})', () => {
  const e = cena({ campo: [...fo(1), [0, 'Grizzly Bears']], mao: [[0, 'Royal Treatment']] }); encanta(e, 'Royal Treatment', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'antimagia'), 'antimagia');
});
prova("Tamiyo's Safekeeping", 'permanente alvo seu: antimagia e indestrutível; ganha 2', () => {
  const e = cena({ campo: [...fo(1), [0, 'Grizzly Bears']], mao: [[0, "Tamiyo's Safekeeping"]] }); encanta(e, "Tamiyo's Safekeeping", 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível'); igual(e.jogs[0].vida, 42);
});
prova("Tyvar's Stand", 'criatura alvo sua +X/+X, antimagia e indestrutível', () => {
  const e = cena({ campo: [...fo(3), [0, 'Grizzly Bears']], mao: [[0, "Tyvar's Stand"]] });
  encanta(e, "Tyvar's Stand", 'Grizzly Bears', (p: any) => p.tipo === 'x' ? 0 : -1);
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível');
});
prova('Blasphemous Act', 'custa {1} a menos por criatura no campo; 13 de dano em cada criatura', () => {
  const e = cena({ campo: [...mo(4), [0, 'Grizzly Bears'], [1, 'Colossal Dreadmaw'], [1, 'Hill Giant'], [1, 'Llanowar Elves'], [1, 'Elvish Mystic']], mao: [[0, 'Blasphemous Act']] });
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Blasphemous Act'), 'custa {3}{R} com 5 criaturas');
  conj(e, 'Blasphemous Act'); resolveTudo(e); igual(e.campo.filter((id: number) => M.temTipo(e, e.objs[id], 'Creature')).length, 0);
});
prova('Cultivate', 'busca 2 básicos: um no campo virado e outro na mão', () => {
  const e = cena({ campo: fo(3), mao: [[0, 'Cultivate']] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Mountain', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Cultivate'); resolveTudo(e);
  igual(noCampo(e, 0).length, 4); ok(e.campo.some((id: number) => e.objs[id].virada && /Forest|Mountain/.test(e.objs[id].n) && e.objs[id].ts > 10), 'virado'); igual(mao(e), 1);
});
prova('Decimate', 'destrói artefato, criatura, encantamento e terreno alvos', () => {
  const e = cena({ campo: [...mo(2), ...fo(2)], mao: [[0, 'Decimate']] }); for (const n of ['Sol Ring', 'Grizzly Bears', 'Wild Growth', 'Island']) e.por(1, n);
  M.avancar(e); conj(e, 'Decimate'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1) : -1);
  igual(noCampo(e, 1), []);
});
prova('Farseek', 'busca Planície/Ilha/Pântano/Montanha e põe virado', () => {
  const e = cena({ campo: fo(2), mao: [[0, 'Farseek']] }); e.por(0, 'Mountain', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Farseek'); resolveTudo(e); const m = objN(e, 0, 'Mountain'); ok(m && m.virada, 'Montanha virada');
});
prova("Nature's Lore", 'busca uma Floresta e põe no campo (desvirada)', () => {
  const e = cena({ campo: fo(2), mao: [[0, "Nature's Lore"]] }); e.por(0, 'Forest', { zona: 'grimorio' });
  M.avancar(e); conj(e, "Nature's Lore"); resolveTudo(e); igual(noCampo(e, 0).length, 3); igual(e.campo.filter((id: number) => !e.objs[id].virada).length, 1);
});
prova('Rampant Growth', 'busca básico e põe virado', () => {
  const e = cena({ campo: fo(2), mao: [[0, 'Rampant Growth']] }); e.por(0, 'Mountain', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Rampant Growth'); resolveTudo(e); igual(noCampo(e, 0).length, 3); igual(e.campo.filter((id: number) => !e.objs[id].virada).length, 0);
});
