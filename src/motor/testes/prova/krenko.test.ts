// src/motor/testes/prova/krenko.test.ts — T69: deck de exemplo do Krenko, jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1, podeConjurar } from './ajuda';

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
const mt = (n: number) => terrenos(n, 0, 'Mountain');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const gob = (n = 'Goblin Instigator') => [0, n];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const ativaUlt = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); ativa(e, n, e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length - 1); resolveTudo(e, f); };

prova('Krenko, Mob Boss', '{T}: X Goblins 1/1, X = Goblins seus', () => {
  const e = cena({ campo: [[0, 'Krenko, Mob Boss'], gob(), gob()], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Krenko, Mob Boss'); resolveTudo(e); igual(fichas(e).length, 3);
});
prova('Coat of Arms', '+1/+1 por outra criatura com tipo em comum', () => {
  const e = cena({ campo: [[0, 'Coat of Arms'], gob(), gob(), [0, 'Grizzly Bears']] });
  igual(pt(e, objN(e, 0, 'Goblin Instigator')), [2, 2]); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]);
});
prova('Staff of Domination', '{2}, {T}: ganha 1; {1}: desvira', () => {
  const e = cena({ campo: [[0, 'Staff of Domination'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Forest']] });
  M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Staff of Domination');
  ativa(e, 'Staff of Domination', ks.findIndex((o: any) => o.k === 1)); resolveTudo(e); igual(e.jogs[0].vida, 41);
});
prova('Sting, the Glinting Dagger', 'equipada +1/+1 e pressa', () => {
  const e = cena({ campo: [[0, 'Sting, the Glinting Dagger'], ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Sting, the Glinting Dagger'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'pressa'), 'pressa');
});
prova('Thousand-Year Elixir', '{1}, {T}: desvira criatura alvo; criaturas ativam habilidades como se tivessem pressa', () => {
  const e = cena({ campo: [[0, 'Thousand-Year Elixir'], [0, 'Wastes'], [0, 'Krenko, Mob Boss', { doente: true }]], mao: [[0, 'Forest']] });
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Krenko, Mob Boss'), 'Krenko recém-chegado ativa {T}');
  ativa(e, 'Krenko, Mob Boss'); resolveTudo(e);
  ativa(e, 'Thousand-Year Elixir'); resolveTudo(e, alvoN(e, 'Krenko, Mob Boss')); ok(!objN(e, 0, 'Krenko, Mob Boss').virada, 'desvirou');
});
prova('Arena of Glory', 'entra virado a menos que você controle Montanha', () => {
  const e = cena({ mao: [[0, 'Arena of Glory']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(objN(e, 0, 'Arena of Glory').virada, 'virado');
  const f = cena({ campo: mt(1), mao: [[0, 'Arena of Glory']] }); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); ok(!objN(f, 0, 'Arena of Glory').virada, 'desvirado');
});
prova('Castle Embereth', 'entra virado a menos que Montanha; {1}{R}{R}, {T}: suas criaturas +1/+0', () => {
  const e = cena({ campo: [[0, 'Castle Embereth'], ...mt(3), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  ativaUlt(e, 'Castle Embereth'); igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 3);
});
prova('Den of the Bugbear', 'entra virado com 2+ outros terrenos', () => {
  const e = cena({ campo: mt(2), mao: [[0, 'Den of the Bugbear']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(objN(e, 0, 'Den of the Bugbear').virada, 'virado');
  const f = cena({ campo: mt(1), mao: [[0, 'Den of the Bugbear']] }); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); ok(!objN(f, 0, 'Den of the Bugbear').virada, 'desvirado');
});
prova('Battle Cry Goblin', '{1}{R}: Goblins seus +1/+0 e pressa', () => {
  const e = cena({ campo: [[0, 'Battle Cry Goblin'], gob(), ...mt(2)], mao: [[0, 'Forest']] });
  ativaUlt(e, 'Battle Cry Goblin'); const g = objN(e, 0, 'Goblin Instigator'); igual(M.poder(e, g), 2); ok(M.temKw(e, g, 'pressa'), 'pressa');
});
prova('Beetleback Chief', 'ao entrar dois Goblins 1/1', () => { const e = cena({ campo: mt(4), mao: [[0, 'Beetleback Chief']] }); joga(e, 'Beetleback Chief'); igual(fichas(e).length, 2); });
prova('Goblin Instigator', 'ao entrar um Goblin 1/1', () => { const e = cena({ campo: mt(2), mao: [[0, 'Goblin Instigator']] }); joga(e, 'Goblin Instigator'); igual(fichas(e).length, 1); });
prova('Mogg War Marshal', 'ao entrar e ao morrer um Goblin 1/1', () => {
  const e = cena({ campo: mt(3), mao: [[0, 'Mogg War Marshal'], [0, 'Lightning Bolt']] }); joga(e, 'Mogg War Marshal'); igual(fichas(e).length, 1);
  joga(e, 'Lightning Bolt', alvoN(e, 'Mogg War Marshal')); igual(fichas(e).length, 2);
});
prova('Siege-Gang Commander', 'ao entrar três Goblins; {1}{R}, sacrifica Goblin: 2 de dano', () => {
  const e = cena({ campo: mt(7), mao: [[0, 'Siege-Gang Commander']] }); joga(e, 'Siege-Gang Commander'); igual(fichas(e).length, 3);
  ativa(e, 'Siege-Gang Commander'); resolveTudo(e, ou(alvoJ(1), (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].ficha)));
  igual([e.jogs[1].vida, fichas(e).length], [38, 2]);
});
prova('General Kreat, the Boltbringer', 'outra criatura sua entra: 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'General Kreat, the Boltbringer'], ...mt(2)], mao: [[0, 'Goblin Instigator']] });
  joga(e, 'Goblin Instigator'); igual([e.jogs[1].vida, e.jogs[2].vida], [38, 38], 'Instigator + ficha');
});
prova('Goblin Chieftain', 'outros Goblins +1/+1 e pressa', () => {
  const e = cena({ campo: [[0, 'Goblin Chieftain'], [0, 'Goblin Instigator', { doente: true }]] }); const g = objN(e, 0, 'Goblin Instigator');
  igual(pt(e, g), [2, 2]); ok(M.temKw(e, g, 'pressa'), 'pressa');
});
prova('Goblin King', 'outros Goblins +1/+1 (de todos)', () => {
  const e = cena({ campo: [[0, 'Goblin King'], gob(), [1, 'Goblin Instigator']] }); igual([M.poder(e, objN(e, 0, 'Goblin Instigator')), M.poder(e, objN(e, 1, 'Goblin Instigator'))], [2, 2]);
});
prova('Goblin Trashmaster', 'outros Goblins seus +1/+1; sacrifica Goblin: destrói artefato alvo', () => {
  const e = cena({ campo: [[0, 'Goblin Trashmaster'], gob(), [1, 'Sol Ring']], mao: [[0, 'Forest']] });
  igual(M.poder(e, objN(e, 0, 'Goblin Instigator')), 2);
  M.avancar(e); ativa(e, 'Goblin Trashmaster'); resolveTudo(e, ou(alvoN(e, 'Sol Ring'), (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === 'Goblin Instigator')));
  igual(naZona(e, 1, 'cemiterio'), ['Sol Ring']);
});
prova('Goblin Warchief', 'mágicas de Goblin custam {1} a menos; Goblins seus têm pressa', () => {
  const e = cena({ campo: [[0, 'Goblin Warchief'], ...mt(1)], mao: [[0, 'Goblin Instigator']] }); ok(podeConjurar(e, 'Goblin Instigator'), 'por {R}');
  ok(M.temKw(e, objN(e, 0, 'Goblin Warchief'), 'pressa'), 'pressa');
});
prova('Hobgoblin Bandit Lord', 'outros Goblins seus +1/+1', () => { const e = cena({ campo: [[0, 'Hobgoblin Bandit Lord'], gob()] }); igual(pt(e, objN(e, 0, 'Goblin Instigator')), [2, 2]); });
prova('Rundvelt Hordemaster', 'outros Goblins seus +1/+1', () => { const e = cena({ campo: [[0, 'Rundvelt Hordemaster'], gob()] }); igual(pt(e, objN(e, 0, 'Goblin Instigator')), [2, 2]); });
prova('Goblin Matron', 'ao entrar pode buscar um Goblin', () => {
  const e = cena({ campo: mt(3), mao: [[0, 'Goblin Matron']] }); e.por(0, 'Goblin King', { zona: 'grimorio' });
  joga(e, 'Goblin Matron', sim); ok(naZona(e, 0, 'mao').includes('Goblin King'), 'buscou');
});
prova('Goblin Piledriver', 'ao atacar +2/+0 por outro Goblin atacando', () => {
  const e = cena({ campo: [[0, 'Goblin Piledriver'], gob(), gob()] }); ataca(e, ['Goblin Piledriver', 'Goblin Instigator']);
  igual(e.jogs[1].vida, 40 - 3 - 1, 'Piledriver 3 + Instigator 1');
});
prova('Goblin Ringleader', 'pressa; ao entrar revela 4 e põe os Goblins na mão', () => {
  const e = cena({ campo: mt(4), mao: [[0, 'Goblin Ringleader']] }); e.por(0, 'Goblin King', { zona: 'grimorio' });
  joga(e, 'Goblin Ringleader'); ok(naZona(e, 0, 'mao').includes('Goblin King'), 'Goblin do topo');
});
prova('Kiki-Jiki, Mirror Breaker', 'pressa; {T}: ficha cópia com pressa de criatura não lendária sua', () => {
  const e = cena({ campo: [[0, 'Kiki-Jiki, Mirror Breaker', { doente: true }], [0, 'Goblin Instigator']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Kiki-Jiki, Mirror Breaker'); resolveTudo(e, alvoN(e, 'Goblin Instigator'));
  igual(noCampo(e, 0).filter(n => n === 'Goblin Instigator').length, 2, 'cópia'); igual(fichas(e).length, 2, 'cópia + o Goblin do Instigator copiado');
});
prova('Krenko, Tin Street Kingpin', 'ao atacar +1/+1 e Goblins = poder', () => {
  const e = cena({ campo: [[0, 'Krenko, Tin Street Kingpin']] }); ataca(e, ['Krenko, Tin Street Kingpin']);
  igual(mais1(objN(e, 0, 'Krenko, Tin Street Kingpin')), 1); igual(fichas(e).length, 2);
});
prova('Legion Warboss', 'no começo do combate: Goblin 1/1 com pressa', () => {
  const e = cena({ campo: [[0, 'Legion Warboss']] }); andaAte(e, 'principal2', semBloqueio()); igual(fichas(e).length, 1); ok(e.jogs[1].vida < 40, 'a ficha atacou');
});
prova('Howlsquad Heavy', 'no começo do combate: Goblin 1/1 que ataca', () => {
  const e = cena({ campo: [[0, 'Howlsquad Heavy']] }); andaAte(e, 'principal2', semBloqueio()); igual(fichas(e).length, 1);
});
prova('Muxus, Goblin Grandee', 'ao entrar revela 6 e põe Goblins de VM ≤ 5 no campo', () => {
  const e = cena({ campo: mt(6), mao: [[0, 'Muxus, Goblin Grandee']] }); e.por(0, 'Goblin King', { zona: 'grimorio' });
  joga(e, 'Muxus, Goblin Grandee'); ok(noCampo(e, 0).includes('Goblin King'), 'Goblin King entrou');
});
prova('Pashalik Mons', 'ele ou outro Goblin seu morre: 1 de dano em qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Pashalik Mons'], gob(), ...mt(1)], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', ou(alvoN(e, 'Goblin Instigator'), alvoJ(1))); igual(e.jogs[1].vida, 39);
});
prova('Purphoros, God of the Forge', 'indestrutível; outra criatura sua entra: 2 em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Purphoros, God of the Forge'], ...mt(2)], mao: [[0, 'Goblin Instigator']] });
  joga(e, 'Goblin Instigator'); igual([e.jogs[1].vida, e.jogs[2].vida], [36, 36]);
  ok(!M.temTipo(e, objN(e, 0, 'Purphoros, God of the Forge'), 'Creature'), 'devoção < 5: não é criatura');
});
prova('Skirk Prospector', 'sacrifica Goblin: {R} (ação de mana que pergunta o Goblin; fica fora do plano automático)', () => {
  const e = cena({ campo: [[0, 'Skirk Prospector'], gob()], mao: [[0, 'Lightning Bolt']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === 'Skirk Prospector');
  if (e.perg && e.perg.tipo !== 'acao') M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Goblin Instigator')));
  igual(e.jogs[0].reserva.R, 1, '{R} do sacrifício'); ok(podeConjurar(e, 'Lightning Bolt'), 'Bolt com o {R} na reserva');
});
prova('Warren Instigator', 'golpe duplo', () => { const e = cena({ campo: [[0, 'Warren Instigator']] }); ataca(e, ['Warren Instigator']); igual(e.jogs[1].vida, 38); });
prova('Goblin Bombardment', 'sacrifica criatura: 1 de dano em qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Goblin Bombardment'], gob()], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Goblin Bombardment'); resolveTudo(e, ou(alvoJ(1), (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === 'Goblin Instigator')));
  igual(e.jogs[1].vida, 39);
});
prova('Impact Tremors', 'criatura sua entra: 1 em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Impact Tremors'], ...mt(2)], mao: [[0, 'Goblin Instigator']] }); joga(e, 'Goblin Instigator'); igual([e.jogs[1].vida, e.jogs[2].vida], [38, 38]);
});
prova('Boggart Shenanigans', 'outro Goblin seu vai ao cemitério: pode 1 de dano em jogador alvo', () => {
  const e = cena({ campo: [[0, 'Boggart Shenanigans'], [0, 'Goblin King'], ...mt(1)], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', ou(alvoN(e, 'Goblin King'), alvoJ(1), sim)); igual(e.jogs[1].vida, 39);
});
prova('Raid Bombardment', 'criatura sua de poder ≤ 2 ataca: 1 de dano no atacado', () => {
  const e = cena({ campo: [[0, 'Raid Bombardment'], [0, 'Grizzly Bears']] }); ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 37);
});
prova('Shared Animosity', 'atacante +1/+0 por outro atacante com tipo em comum', () => {
  const e = cena({ campo: [[0, 'Shared Animosity'], gob(), gob('Goblin King')] }); ataca(e, ['Goblin Instigator', 'Goblin King']);
  igual(e.jogs[1].vida, 40 - 3 - 3, 'Instigator 1+1(King)+1, King 2+1');
});
prova('Blood Moon', 'terrenos não básicos são Montanhas', () => {
  const e = cena({ campo: [[0, 'Blood Moon'], [1, 'Command Tower']] }); ok(M.temTipo(e, objN(e, 1, 'Command Tower'), 'Land'), 'terreno');
  ok(M.dadoDe(e, objN(e, 1, 'Command Tower')).sub.includes('Mountain'), 'Montanha');
});
prova('Abrade', 'modo: 3 de dano em criatura alvo, ou destrói artefato alvo', () => {
  const e = cena({ campo: mt(2), mao: [[0, 'Abrade']] }); e.por(1, 'Hill Giant');
  joga(e, 'Abrade', ou((p: any) => p.tipo === 'modo' ? 0 : -1, alvoN(e, 'Hill Giant'))); ok(!noCampo(e, 1).includes('Hill Giant'), 'morreu');
});
prova('Battle Hymn', 'adiciona {R} por criatura sua', () => {
  const e = cena({ campo: [...mt(2), gob(), gob(), gob()], mao: [[0, 'Battle Hymn'], [0, 'Lightning Bolt']] }); joga(e, 'Battle Hymn');   // o Bolt na mão segura a prioridade (106.4: a reserva esvazia ao trocar de etapa)
  igual(e.jogs[0].reserva.R, 3);
});
prova('Brightstone Ritual', 'adiciona {R} por Goblin no campo', () => {
  const e = cena({ campo: [...mt(1), gob(), gob(), [1, 'Goblin King']], mao: [[0, 'Brightstone Ritual'], [0, 'Lightning Bolt']] }); joga(e, 'Brightstone Ritual');   // Bolt: segura a prioridade
  igual(e.jogs[0].reserva.R, 3);
});
prova('Lightning Bolt', '3 de dano em qualquer alvo', () => { const e = cena({ campo: mt(1), mao: [[0, 'Lightning Bolt']] }); joga(e, 'Lightning Bolt', alvoJ(1)); igual(e.jogs[1].vida, 37); });
prova('Massive Raid', 'dano = criaturas suas em qualquer alvo', () => {
  const e = cena({ campo: [...mt(3), gob(), gob()], mao: [[0, 'Massive Raid']] }); joga(e, 'Massive Raid', alvoJ(1)); igual(e.jogs[1].vida, 38);
});
prova('Dragon Fodder', 'dois Goblins 1/1', () => { const e = cena({ campo: mt(2), mao: [[0, 'Dragon Fodder']] }); joga(e, 'Dragon Fodder'); igual(fichas(e).length, 2); });
prova("Krenko's Command", 'dois Goblins 1/1', () => { const e = cena({ campo: mt(2), mao: [[0, "Krenko's Command"]] }); joga(e, "Krenko's Command"); igual(fichas(e).length, 2); });
prova('Hordeling Outburst', 'três Goblins 1/1', () => { const e = cena({ campo: mt(3), mao: [[0, 'Hordeling Outburst']] }); joga(e, 'Hordeling Outburst'); igual(fichas(e).length, 3); });
prova('Goblin Grenade', 'custo: sacrificar Goblin; 5 de dano em qualquer alvo', () => {
  const e = cena({ campo: [...mt(1), gob()], mao: [[0, 'Goblin Grenade']] }); joga(e, 'Goblin Grenade', alvoJ(1)); igual(e.jogs[1].vida, 35);
});
prova('Goblin War Strike', 'dano = Goblins seus no jogador alvo', () => {
  const e = cena({ campo: [...mt(1), gob(), gob()], mao: [[0, 'Goblin War Strike']] }); joga(e, 'Goblin War Strike', alvoJ(1)); igual(e.jogs[1].vida, 38);
});
prova('Gempalm Incinerator', 'reciclagem {1}{R}: pode causar X (Goblins no campo) em criatura alvo', () => {
  const e = cena({ campo: [...mt(2), gob(), gob(), gob()], mao: [[0, 'Gempalm Incinerator']] }); e.por(1, 'Hill Giant');
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Gempalm Incinerator'); resolveTudo(e, ou(sim, alvoN(e, 'Hill Giant')));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'gigante levou 3'); igual(mao(e), 1);
});
prova('Hexing Squelcher', 'outras criaturas suas têm resguardo (pagar 2 de vida)', () => {
  const e = cena({ campo: [[0, 'Hexing Squelcher'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'resguardo'), 'resguardo');
});
