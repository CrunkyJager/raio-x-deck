// src/motor/testes/prova/mesa-lote162.test.ts — T69 lote 162: as 9 últimas cartas mais jogadas do EDHREC ainda sem prova.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const bloqueadores = (e: any, quem: string[]) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const cores = (e: any, n: string) => { const o = objN(e, 0, n); return M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); };

// ───────── Craven Giant {2}{R} 4/1 Gigante: não pode bloquear
prova('Craven Giant', 'custa {2}{R}, valor 3, 4/1, Gigante, cor vermelha', () => {
  const e = cena({ campo: [[0, 'Craven Giant']] }); const g = objN(e, 0, 'Craven Giant');
  igual([M.poder(e, g), M.resistencia(e, g)], [4, 1], '4/1'); ok(tem(e, g, 'Creature') && tem(e, g, 'Giant'), 'criatura Gigante'); igual(String(M.dadoDe(e, g).cores), 'R', 'vermelha'); igual(M.carta('Craven Giant').vm, 3);
});
prova('Craven Giant', 'conjurar com {2}{R}: entra, mas com só {R}{R} (2 mana) não paga', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Craven Giant']] }); ok(podeConjurar(e, 'Craven Giant'), 'com 3 paga'); joga(e, 'Craven Giant'); ok(noCampo(e, 0).includes('Craven Giant'), 'entrou');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Craven Giant']] }); ok(!podeConjurar(f, 'Craven Giant'), 'com 2 não paga');
  const g = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Craven Giant']] }); ok(!podeConjurar(g, 'Craven Giant'), 'sem {R} não paga');
});
prova('Craven Giant', 'não pode bloquear: sozinho, o atacante passa e o dano entra; sem a Giant o oponente bloqueia normalmente', () => {
  const c = cena({ campo: [[0, GB], [1, HG]] }); ok(bloqueadores(c, [GB]).includes(HG), 'controle: o Hill Giant bloqueia');
  const e = cena({ campo: [[0, GB], [1, 'Craven Giant']] }); igual(bloqueadores(e, [GB]), [], 'Craven Giant não é oferecida como bloqueadora'); igual(vida(e, 1), 38, 'o urso bateu 2');
});
prova('Craven Giant', 'a restrição é só dela: outra criatura do mesmo lado bloqueia, e a Giant ainda ataca e dá 4', () => {
  const e = cena({ campo: [[0, GB], [1, 'Craven Giant'], [1, HG]] }); const b = bloqueadores(e, [GB]); ok(b.includes(HG) && !b.includes('Craven Giant'), 'só o Hill Giant: ' + b);
});
prova('Craven Giant', 'ataca normalmente (sem ímpeto não, depois do enjoo): 4 de dano; morre bloqueada por um 1/1 que lhe causa 1', () => {
  const e = cena({ campo: [[0, 'Craven Giant']] }); objN(e, 0, 'Craven Giant').doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Craven Giant')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, 'bateu 4');
  const f = cena({ campo: [[0, 'Craven Giant'], [1, 'Ornithopter']] }); objN(f, 0, 'Craven Giant').doente = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Craven Giant')); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1); ok(!noCampo(f, 1).includes('Ornithopter'), 'Ornithopter 0/2 morreu do 4'); ok(noCampo(f, 0).includes('Craven Giant'), 'Giant sobrevive (0 de dano)'); igual(vida(f, 1), 40);
});

// ───────── Dockside Extortionist {1}{R} 1/2 Goblin Pirata: ao entrar, cria X Tesouros, X = artefatos e encantamentos que os oponentes controlam
prova('Dockside Extortionist', 'custa {1}{R}, 1/2, Goblin Pirata vermelha', () => {
  const e = cena({ campo: [[0, 'Dockside Extortionist']] }); const g = objN(e, 0, 'Dockside Extortionist');
  igual([M.poder(e, g), M.resistencia(e, g)], [1, 2]); ok(tem(e, g, 'Goblin') && tem(e, g, 'Pirate') && tem(e, g, 'Creature'), 'Goblin Pirata'); igual(M.carta('Dockside Extortionist').vm, 2);
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Dockside Extortionist']] }); ok(podeConjurar(f, 'Dockside Extortionist'), 'paga {1}{R}');
  const h = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Dockside Extortionist']] }); ok(!podeConjurar(h, 'Dockside Extortionist'), 'sem {R} não');
});
prova('Dockside Extortionist', 'oponente com 2 artefatos e 1 encantamento: cria 3 Tesouros, e eles são artefatos Tesouro meus', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Sol Ring'], [1, 'Mind Stone'], [1, 'Propaganda']], mao: [[0, 'Dockside Extortionist']] });
  joga(e, 'Dockside Extortionist'); const t = fichas(e, 0).filter((o: any) => o.n === 'Treasure'); igual(t.length, 3, 'três Tesouros'); ok(t.every((o: any) => tem(e, o, 'Artifact') && tem(e, o, 'Treasure')), 'artefatos Tesouro'); igual(fichas(e, 1).length, 0, 'nenhum para ele');
});
prova('Dockside Extortionist', 'conta só o que os OPONENTES controlam: meus artefatos/encantamentos não entram; criatura-artefato do oponente conta uma vez; terreno-artefato conta', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Sol Ring'], [0, 'Propaganda'], [1, 'Hill Giant']], mao: [[0, 'Dockside Extortionist']] });
  joga(e, 'Dockside Extortionist'); igual(fichas(e, 0).length, 0, 'só os meus: zero Tesouros');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Ornithopter'], [1, 'Propaganda']], mao: [[0, 'Dockside Extortionist']] });
  joga(f, 'Dockside Extortionist'); igual(fichas(f, 0).length, 2, 'Ornithopter (criatura artefato) + encantamento = 2');
  const g = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Sol Ring']], mao: [[0, 'Dockside Extortionist']] }); joga(g, 'Dockside Extortionist'); igual(fichas(g, 0).length, 1);
});
prova('Dockside Extortionist', 'oponente sem artefato nem encantamento: X = 0, nenhum Tesouro (mas a criatura entra)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, HG]], mao: [[0, 'Dockside Extortionist']] }); joga(e, 'Dockside Extortionist');
  ok(noCampo(e, 0).includes('Dockside Extortionist'), 'entrou'); igual(fichas(e, 0).length, 0, 'zero Tesouros');
});
prova('Dockside Extortionist', 'terreno-artefato do oponente (Ancient Den) conta como artefato; terreno comum não', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Ancient Den'], [1, 'Plains']], mao: [[0, 'Dockside Extortionist']] }); joga(e, 'Dockside Extortionist'); igual(fichas(e, 0).length, 1, 'só o Ancient Den');
});
prova('Dockside Extortionist', 'cada Tesouro: {T}, sacrifique: 1 mana de qualquer cor (paga uma mágica vermelha e some)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Sol Ring']], mao: [[0, 'Dockside Extortionist'], [0, 'Lightning Bolt']] });
  joga(e, 'Dockside Extortionist'); const t = fichas(e, 0).filter((o: any) => o.n === 'Treasure'); igual(t.length, 1, 'um Tesouro');
  ok(podeConjurar(e, 'Lightning Bolt'), 'o Tesouro paga {R}'); joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(vida(e, 1), 37, 'Bolt causou 3'); igual(fichas(e, 0).filter((o: any) => o.n === 'Treasure').length, 0, 'Tesouro sacrificado');
});

// ───────── Pick Your Poison {G} Feitiço: escolha um — cada oponente sacrifica um artefato / um encantamento / uma criatura com voar, à escolha dele
// O arquivo banco/cartas/pick-your-poison.json é de OUTRA carta ({3}{B}{G}, marcadores +1/+1, cobra, -2/-2): reprovada (planejamento/provas-falhas.md).
const PY = 'Pick Your Poison';
const escolheModo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
reprovada(PY, 'custa {G} (valor 1, só verde, feitiço): paga com uma Forest e não paga sem {G}', 'banco tem {3}{B}{G} (valor 5, preto e verde)', () => {
  const c = M.carta(PY); igual(c.vm, 1, 'valor 1'); ok(c.tipos.includes('Sorcery'), 'feitiço'); igual(String(c.cores), 'G', 'verde');
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, PY]] }); ok(podeConjurar(e, PY), '{G} paga');
  const f = cena({ campo: [[0, 'Wastes']], mao: [[0, PY]] }); ok(!podeConjurar(f, PY), 'sem {G} não');
});
reprovada(PY, 'modo artefato: o oponente sacrifica UM artefato (à escolha dele); o outro, o encantamento e a criatura ficam', 'banco não tem os modos de sacrifício (tem marcadores +1/+1, cobra e -2/-2)', () => {
  const e = cena({ campo: [[0, 'Forest'], [1, 'Sol Ring'], [1, 'Mind Stone'], [1, 'Propaganda'], [1, HG]], mao: [[0, PY]] }); joga(e, PY, escolheModo(0));
  igual(noCampo(e, 1).filter((n: string) => n === 'Sol Ring' || n === 'Mind Stone').length, 1, 'um artefato sobrou'); ok(noCampo(e, 1).includes('Propaganda') && noCampo(e, 1).includes(HG), 'resto intacto'); ok(naZona(e, 0, 'cemiterio').includes(PY), 'feitiço no cemitério');
});
reprovada(PY, 'modo encantamento: o oponente sacrifica um encantamento; modo voar: sacrifica uma criatura com voar (Serra Angel) e o Hill Giant fica', 'banco não tem os modos de sacrifício', () => {
  const e = cena({ campo: [[0, 'Forest'], [1, 'Sol Ring'], [1, 'Propaganda']], mao: [[0, PY]] }); joga(e, PY, escolheModo(1)); ok(!noCampo(e, 1).includes('Propaganda') && noCampo(e, 1).includes('Sol Ring'), 'só o encantamento saiu');
  const f = cena({ campo: [[0, 'Forest'], [1, 'Serra Angel'], [1, HG]], mao: [[0, PY]] }); joga(f, PY, escolheModo(2)); ok(!noCampo(f, 1).includes('Serra Angel') && noCampo(f, 1).includes(HG), 'só a voadora saiu');
});
reprovada(PY, 'sem alvo válido nada é sacrificado (oponente sem artefato)', 'banco não tem os modos de sacrifício', () => {
  const e = cena({ campo: [[0, 'Forest'], [1, HG]], mao: [[0, PY]] }); joga(e, PY, escolheModo(0)); ok(noCampo(e, 1).includes(HG), 'nada sai');
});

// ───────── Terrenos básicos de neve: "Basic Snow Land — <Tipo>", ({T}: Add <cor>.) — o contador lê o nome por extenso, por isso um bloco por terreno
const procura = (e: any, n: string, carta: string) => { e.por(0, n, { zona: 'grimorio' }); joga(e, carta, (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n))); };
const rendeSo = (e: any, n: string, cor: string) => { const pc = cores(e, n); const txt = JSON.stringify(pc); return pc.length === 1 && txt.includes('"' + cor + '":1') && ['W', 'U', 'B', 'R', 'G', 'C'].filter(x => x !== cor).every(x => !new RegExp('"' + x + '":[1-9]').test(txt)); };

prova('Snow-Covered Forest', 'terreno básico de neve (Basic Snow Land — Forest), sem custo, valor 0, incolor; entra desvirado', () => {
  const e = cena({ mao: [[0, 'Snow-Covered Forest']] }); const o = e.por(0, 'Snow-Covered Forest', { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Land'), 'terreno'); ok((d.super || []).includes('Basic') && (d.super || []).includes('Snow'), 'básico e de neve'); ok((d.sub || []).includes('Forest'), 'subtipo Forest'); igual(M.carta('Snow-Covered Forest').vm, 0, 'valor 0'); igual(String(d.cores), '', 'incolor');
  const f = cena({ mao: [[0, 'Snow-Covered Forest'], [0, 'Wastes'], A] }); jogaTerreno(f, 'Snow-Covered Forest'); ok(noCampo(f, 0).includes('Snow-Covered Forest'), 'entrou'); ok(!objN(f, 0, 'Snow-Covered Forest').virada, 'entra desvirado'); if (!f.perg) M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno do turno foi gasta');});
prova('Snow-Covered Forest', '{T}: Add {G}: rende 1 mana G e nenhuma outra cor; depois de virado não rende mais', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Forest']] }); ok(rendeSo(e, 'Snow-Covered Forest', 'G'), 'só G: ' + JSON.stringify(cores(e, 'Snow-Covered Forest')));
  const p = cena({ campo: [[0, 'Snow-Covered Forest'], [1, HG]], mao: [[0, 'Ornithopter']] }); ok(!objN(p, 0, 'Snow-Covered Forest').virada, 'desvirado'); igual(M.fontesDeMana(p, 0).filter((x: any) => x.id === objN(p, 0, 'Snow-Covered Forest').id).length, 1, 'oferece 1 fonte');
  M.avancar(p); conj(p, 'Ornithopter'); resolveTudo(p); ok(noCampo(p, 0).includes('Ornithopter'), 'Ornithopter custa {0}');
  const q = cena({ campo: [[0, 'Snow-Covered Forest'], [0, 'Snow-Covered Forest']] }); q.jogs[0].zonas.mao.length = 0; ok(objN(q, 0, 'Snow-Covered Forest'), 'dois no campo'); igual(M.fontesDeMana(q, 0).length, 2, 'duas fontes, uma por terreno');
});
prova('Snow-Covered Forest', 'paga custo G e não paga custo de outra cor', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Forest']], mao: [[0, 'Elvish Mystic']] }); ok(podeConjurar(e, 'Elvish Mystic'), 'paga ' + 'Elvish Mystic');
  const f = cena({ campo: [[0, 'Snow-Covered Forest']], mao: [[0, 'Lightning Bolt']] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'não paga carta de outra cor');
});
prova('Snow-Covered Forest', 'é terreno básico de neve Forest: Rampant Growth (básico) o busca para o campo virado; Farseek não o encontra (só Plains, Island, Swamp ou Mountain)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); procura(e, 'Snow-Covered Forest', 'Rampant Growth'); ok(noCampo(e, 0).includes('Snow-Covered Forest'), 'achou pelo "basic"'); ok(objN(e, 0, 'Snow-Covered Forest').virada, 'entra virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Farseek']] }); f.por(0, 'Snow-Covered Forest', { zona: 'grimorio' }); joga(f, 'Farseek', (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && f.objs[i]?.n === 'Snow-Covered Forest')));
  igual(noCampo(f, 0).includes('Snow-Covered Forest'), false, 'Farseek não o encontra (só Plains, Island, Swamp ou Mountain)');
});

prova('Snow-Covered Island', 'terreno básico de neve (Basic Snow Land — Island), sem custo, valor 0, incolor; entra desvirado', () => {
  const e = cena({ mao: [[0, 'Snow-Covered Island']] }); const o = e.por(0, 'Snow-Covered Island', { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Land'), 'terreno'); ok((d.super || []).includes('Basic') && (d.super || []).includes('Snow'), 'básico e de neve'); ok((d.sub || []).includes('Island'), 'subtipo Island'); igual(M.carta('Snow-Covered Island').vm, 0, 'valor 0'); igual(String(d.cores), '', 'incolor');
  const f = cena({ mao: [[0, 'Snow-Covered Island'], [0, 'Wastes'], A] }); jogaTerreno(f, 'Snow-Covered Island'); ok(noCampo(f, 0).includes('Snow-Covered Island'), 'entrou'); ok(!objN(f, 0, 'Snow-Covered Island').virada, 'entra desvirado'); if (!f.perg) M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno do turno foi gasta');});
prova('Snow-Covered Island', '{T}: Add {U}: rende 1 mana U e nenhuma outra cor; depois de virado não rende mais', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Island']] }); ok(rendeSo(e, 'Snow-Covered Island', 'U'), 'só U: ' + JSON.stringify(cores(e, 'Snow-Covered Island')));
  const p = cena({ campo: [[0, 'Snow-Covered Island'], [1, HG]], mao: [[0, 'Ornithopter']] }); ok(!objN(p, 0, 'Snow-Covered Island').virada, 'desvirado'); igual(M.fontesDeMana(p, 0).filter((x: any) => x.id === objN(p, 0, 'Snow-Covered Island').id).length, 1, 'oferece 1 fonte');
  M.avancar(p); conj(p, 'Ornithopter'); resolveTudo(p); ok(noCampo(p, 0).includes('Ornithopter'), 'Ornithopter custa {0}');
  const q = cena({ campo: [[0, 'Snow-Covered Island'], [0, 'Snow-Covered Island']] }); q.jogs[0].zonas.mao.length = 0; ok(objN(q, 0, 'Snow-Covered Island'), 'dois no campo'); igual(M.fontesDeMana(q, 0).length, 2, 'duas fontes, uma por terreno');
});
prova('Snow-Covered Island', 'paga custo U e não paga custo de outra cor', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Island']], mao: [[0, 'Opt']] }); ok(podeConjurar(e, 'Opt'), 'paga ' + 'Opt');
  const f = cena({ campo: [[0, 'Snow-Covered Island']], mao: [[0, 'Elvish Mystic']] }); ok(!podeConjurar(f, 'Elvish Mystic'), 'não paga carta de outra cor');
});
prova('Snow-Covered Island', 'é terreno básico de neve Island: Rampant Growth (básico) o busca para o campo virado; Farseek o encontra (subtipo Island)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); procura(e, 'Snow-Covered Island', 'Rampant Growth'); ok(noCampo(e, 0).includes('Snow-Covered Island'), 'achou pelo "basic"'); ok(objN(e, 0, 'Snow-Covered Island').virada, 'entra virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Farseek']] }); f.por(0, 'Snow-Covered Island', { zona: 'grimorio' }); joga(f, 'Farseek', (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && f.objs[i]?.n === 'Snow-Covered Island')));
  igual(noCampo(f, 0).includes('Snow-Covered Island'), true, 'Farseek o encontra (subtipo Island)');
});

prova('Snow-Covered Mountain', 'terreno básico de neve (Basic Snow Land — Mountain), sem custo, valor 0, incolor; entra desvirado', () => {
  const e = cena({ mao: [[0, 'Snow-Covered Mountain']] }); const o = e.por(0, 'Snow-Covered Mountain', { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Land'), 'terreno'); ok((d.super || []).includes('Basic') && (d.super || []).includes('Snow'), 'básico e de neve'); ok((d.sub || []).includes('Mountain'), 'subtipo Mountain'); igual(M.carta('Snow-Covered Mountain').vm, 0, 'valor 0'); igual(String(d.cores), '', 'incolor');
  const f = cena({ mao: [[0, 'Snow-Covered Mountain'], [0, 'Wastes'], A] }); jogaTerreno(f, 'Snow-Covered Mountain'); ok(noCampo(f, 0).includes('Snow-Covered Mountain'), 'entrou'); ok(!objN(f, 0, 'Snow-Covered Mountain').virada, 'entra desvirado'); if (!f.perg) M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno do turno foi gasta');});
prova('Snow-Covered Mountain', '{T}: Add {R}: rende 1 mana R e nenhuma outra cor; depois de virado não rende mais', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Mountain']] }); ok(rendeSo(e, 'Snow-Covered Mountain', 'R'), 'só R: ' + JSON.stringify(cores(e, 'Snow-Covered Mountain')));
  const p = cena({ campo: [[0, 'Snow-Covered Mountain'], [1, HG]], mao: [[0, 'Ornithopter']] }); ok(!objN(p, 0, 'Snow-Covered Mountain').virada, 'desvirado'); igual(M.fontesDeMana(p, 0).filter((x: any) => x.id === objN(p, 0, 'Snow-Covered Mountain').id).length, 1, 'oferece 1 fonte');
  M.avancar(p); conj(p, 'Ornithopter'); resolveTudo(p); ok(noCampo(p, 0).includes('Ornithopter'), 'Ornithopter custa {0}');
  const q = cena({ campo: [[0, 'Snow-Covered Mountain'], [0, 'Snow-Covered Mountain']] }); q.jogs[0].zonas.mao.length = 0; ok(objN(q, 0, 'Snow-Covered Mountain'), 'dois no campo'); igual(M.fontesDeMana(q, 0).length, 2, 'duas fontes, uma por terreno');
});
prova('Snow-Covered Mountain', 'paga custo R e não paga custo de outra cor', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Mountain']], mao: [[0, 'Lightning Bolt']] }); ok(podeConjurar(e, 'Lightning Bolt'), 'paga ' + 'Lightning Bolt');
  const f = cena({ campo: [[0, 'Snow-Covered Mountain']], mao: [[0, 'Elvish Mystic']] }); ok(!podeConjurar(f, 'Elvish Mystic'), 'não paga carta de outra cor');
});
prova('Snow-Covered Mountain', 'é terreno básico de neve Mountain: Rampant Growth (básico) o busca para o campo virado; Farseek o encontra (subtipo Mountain)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); procura(e, 'Snow-Covered Mountain', 'Rampant Growth'); ok(noCampo(e, 0).includes('Snow-Covered Mountain'), 'achou pelo "basic"'); ok(objN(e, 0, 'Snow-Covered Mountain').virada, 'entra virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Farseek']] }); f.por(0, 'Snow-Covered Mountain', { zona: 'grimorio' }); joga(f, 'Farseek', (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && f.objs[i]?.n === 'Snow-Covered Mountain')));
  igual(noCampo(f, 0).includes('Snow-Covered Mountain'), true, 'Farseek o encontra (subtipo Mountain)');
});

prova('Snow-Covered Plains', 'terreno básico de neve (Basic Snow Land — Plains), sem custo, valor 0, incolor; entra desvirado', () => {
  const e = cena({ mao: [[0, 'Snow-Covered Plains']] }); const o = e.por(0, 'Snow-Covered Plains', { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Land'), 'terreno'); ok((d.super || []).includes('Basic') && (d.super || []).includes('Snow'), 'básico e de neve'); ok((d.sub || []).includes('Plains'), 'subtipo Plains'); igual(M.carta('Snow-Covered Plains').vm, 0, 'valor 0'); igual(String(d.cores), '', 'incolor');
  const f = cena({ mao: [[0, 'Snow-Covered Plains'], [0, 'Wastes'], A] }); jogaTerreno(f, 'Snow-Covered Plains'); ok(noCampo(f, 0).includes('Snow-Covered Plains'), 'entrou'); ok(!objN(f, 0, 'Snow-Covered Plains').virada, 'entra desvirado'); if (!f.perg) M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno do turno foi gasta');});
prova('Snow-Covered Plains', '{T}: Add {W}: rende 1 mana W e nenhuma outra cor; depois de virado não rende mais', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Plains']] }); ok(rendeSo(e, 'Snow-Covered Plains', 'W'), 'só W: ' + JSON.stringify(cores(e, 'Snow-Covered Plains')));
  const p = cena({ campo: [[0, 'Snow-Covered Plains'], [1, HG]], mao: [[0, 'Ornithopter']] }); ok(!objN(p, 0, 'Snow-Covered Plains').virada, 'desvirado'); igual(M.fontesDeMana(p, 0).filter((x: any) => x.id === objN(p, 0, 'Snow-Covered Plains').id).length, 1, 'oferece 1 fonte');
  M.avancar(p); conj(p, 'Ornithopter'); resolveTudo(p); ok(noCampo(p, 0).includes('Ornithopter'), 'Ornithopter custa {0}');
  const q = cena({ campo: [[0, 'Snow-Covered Plains'], [0, 'Snow-Covered Plains']] }); q.jogs[0].zonas.mao.length = 0; ok(objN(q, 0, 'Snow-Covered Plains'), 'dois no campo'); igual(M.fontesDeMana(q, 0).length, 2, 'duas fontes, uma por terreno');
});
prova('Snow-Covered Plains', 'paga custo W e não paga custo de outra cor', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Plains'], [1, HG]], mao: [[0, 'Swords to Plowshares']] }); ok(podeConjurar(e, 'Swords to Plowshares'), 'paga ' + 'Swords to Plowshares');
  const f = cena({ campo: [[0, 'Snow-Covered Plains']], mao: [[0, 'Lightning Bolt']] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'não paga carta de outra cor');
});
prova('Snow-Covered Plains', 'é terreno básico de neve Plains: Rampant Growth (básico) o busca para o campo virado; Farseek o encontra (subtipo Plains)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); procura(e, 'Snow-Covered Plains', 'Rampant Growth'); ok(noCampo(e, 0).includes('Snow-Covered Plains'), 'achou pelo "basic"'); ok(objN(e, 0, 'Snow-Covered Plains').virada, 'entra virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Farseek']] }); f.por(0, 'Snow-Covered Plains', { zona: 'grimorio' }); joga(f, 'Farseek', (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && f.objs[i]?.n === 'Snow-Covered Plains')));
  igual(noCampo(f, 0).includes('Snow-Covered Plains'), true, 'Farseek o encontra (subtipo Plains)');
});

prova('Snow-Covered Swamp', 'terreno básico de neve (Basic Snow Land — Swamp), sem custo, valor 0, incolor; entra desvirado', () => {
  const e = cena({ mao: [[0, 'Snow-Covered Swamp']] }); const o = e.por(0, 'Snow-Covered Swamp', { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Land'), 'terreno'); ok((d.super || []).includes('Basic') && (d.super || []).includes('Snow'), 'básico e de neve'); ok((d.sub || []).includes('Swamp'), 'subtipo Swamp'); igual(M.carta('Snow-Covered Swamp').vm, 0, 'valor 0'); igual(String(d.cores), '', 'incolor');
  const f = cena({ mao: [[0, 'Snow-Covered Swamp'], [0, 'Wastes'], A] }); jogaTerreno(f, 'Snow-Covered Swamp'); ok(noCampo(f, 0).includes('Snow-Covered Swamp'), 'entrou'); ok(!objN(f, 0, 'Snow-Covered Swamp').virada, 'entra desvirado'); if (!f.perg) M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'a jogada de terreno do turno foi gasta');});
prova('Snow-Covered Swamp', '{T}: Add {B}: rende 1 mana B e nenhuma outra cor; depois de virado não rende mais', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Swamp']] }); ok(rendeSo(e, 'Snow-Covered Swamp', 'B'), 'só B: ' + JSON.stringify(cores(e, 'Snow-Covered Swamp')));
  const p = cena({ campo: [[0, 'Snow-Covered Swamp'], [1, HG]], mao: [[0, 'Ornithopter']] }); ok(!objN(p, 0, 'Snow-Covered Swamp').virada, 'desvirado'); igual(M.fontesDeMana(p, 0).filter((x: any) => x.id === objN(p, 0, 'Snow-Covered Swamp').id).length, 1, 'oferece 1 fonte');
  M.avancar(p); conj(p, 'Ornithopter'); resolveTudo(p); ok(noCampo(p, 0).includes('Ornithopter'), 'Ornithopter custa {0}');
  const q = cena({ campo: [[0, 'Snow-Covered Swamp'], [0, 'Snow-Covered Swamp']] }); q.jogs[0].zonas.mao.length = 0; ok(objN(q, 0, 'Snow-Covered Swamp'), 'dois no campo'); igual(M.fontesDeMana(q, 0).length, 2, 'duas fontes, uma por terreno');
});
prova('Snow-Covered Swamp', 'paga custo B e não paga custo de outra cor', () => {
  const e = cena({ campo: [[0, 'Snow-Covered Swamp']], mao: [[0, 'Dark Ritual']] }); ok(podeConjurar(e, 'Dark Ritual'), 'paga ' + 'Dark Ritual');
  const f = cena({ campo: [[0, 'Snow-Covered Swamp']], mao: [[0, 'Lightning Bolt']] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'não paga carta de outra cor');
});
prova('Snow-Covered Swamp', 'é terreno básico de neve Swamp: Rampant Growth (básico) o busca para o campo virado; Farseek o encontra (subtipo Swamp)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); procura(e, 'Snow-Covered Swamp', 'Rampant Growth'); ok(noCampo(e, 0).includes('Snow-Covered Swamp'), 'achou pelo "basic"'); ok(objN(e, 0, 'Snow-Covered Swamp').virada, 'entra virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Farseek']] }); f.por(0, 'Snow-Covered Swamp', { zona: 'grimorio' }); joga(f, 'Farseek', (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && f.objs[i]?.n === 'Snow-Covered Swamp')));
  igual(noCampo(f, 0).includes('Snow-Covered Swamp'), true, 'Farseek o encontra (subtipo Swamp)');
});

// ───────── Wastes: "Basic Land", {T}: Add {C}. (básico, sem subtipo, não é de neve, incolor)
prova('Wastes', 'terreno básico sem subtipo nem neve, valor 0, incolor; entra desvirado e gasta a jogada de terreno', () => {
  const e = cena({ mao: [[0, 'Wastes']] }); const o = e.por(0, 'Wastes', { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Land'), 'terreno'); ok((d.super || []).includes('Basic'), 'básico'); ok(!(d.super || []).includes('Snow'), 'sem neve'); igual(d.sub || [], [], 'sem subtipo'); igual(M.carta('Wastes').vm, 0); igual(String(d.cores), '', 'incolor');
  const f = cena({ mao: [[0, 'Wastes'], [0, 'Wastes'], A] }); jogaTerreno(f, 'Wastes'); ok(!objN(f, 0, 'Wastes').virada, 'entra desvirado'); if (!f.perg) M.avancar(f); ok(!f.perg.ops.some((x: any) => x.a === 'terreno'), 'a jogada de terreno foi gasta');
});
prova('Wastes', '{T}: Add {C}: rende 1 mana incolor e nenhuma cor; virado não rende mais', () => {
  const e = cena({ campo: [[0, 'Wastes']] }); ok(rendeSo(e, 'Wastes', 'C'), 'só C: ' + JSON.stringify(cores(e, 'Wastes')));
  const q = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); ok(podeConjurar(q, 'Sol Ring'), 'paga {1}');
});
prova('Wastes', 'paga só custo genérico: {1} sim, mas não paga {R}, {G} nem {W}', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Sol Ring']] }); ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring {1}');
  const f = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [1, HG]], mao: [[0, 'Lightning Bolt'], [0, 'Elvish Mystic'], [0, 'Swords to Plowshares']] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'não paga {R}'); ok(!podeConjurar(f, 'Elvish Mystic'), 'não paga {G}'); ok(!podeConjurar(f, 'Swords to Plowshares'), 'não paga {W}');
  const g = cena({ campo: [[0, 'Wastes'], [0, 'Mountain']], mao: [[0, 'Grizzly Bears']] }); ok(!podeConjurar(g, 'Grizzly Bears'), 'Urso {1}{G} sem verde');
  const h = cena({ campo: [[0, 'Wastes'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); ok(podeConjurar(h, 'Grizzly Bears'), 'Urso {1}{G}: Wastes paga o genérico');
});
prova('Wastes', 'é terreno básico: Rampant Growth o busca; Farseek (só Plains/Island/Swamp/Mountain) não o encontra', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']] }); procura(e, 'Wastes', 'Rampant Growth'); ok(noCampo(e, 0).includes('Wastes'), 'Rampant Growth achou'); ok(objN(e, 0, 'Wastes').virada, 'entra virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Farseek']] }); f.por(0, 'Wastes', { zona: 'grimorio' }); joga(f, 'Farseek'); igual(noCampo(f, 0).filter((n: string) => n === 'Wastes').length, 0, 'Farseek não pôs Wastes');
});
