// src/motor/testes/prova/banco30-lote34.test.ts — T69 lote 34: banco de 30 por frequência (Anjos: Inspiring Overseer, Linvala,
// Lyra Dawnbringer, Avacyn, Youthful Valkyrie, Angel of the Ruins, Metropolis Reformer, Herald of War, Emeria Shepherd; Farewell,
// Kindred Judgment; vermelho: Accelerate, Searslicer Goblin, Goblin Chirurgeon, Dwarven Mine, Kher Keep, Taurean Mauler; verde:
// Druid of the Anima, Cemetery Prowler, Masked Vandal, Wren's Run Packmaster; Mirror Entity). O esperado vem do texto Oracle
// (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, reprovada } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG34;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, loga(f)); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** os modos vêm um por pergunta (a segunda traz 'pronto'): pega o primeiro de `ms` ainda oferecido, senão 'pronto' */
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Food');
const comida = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const reserva = (e: any, j = 0) => e.jogs[j].reserva || {};
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (n: string, campo: any[] = []) => { const e = cena({ campo, mao: [[0, n]] }); jogaTerreno(e, n); ok(objN(e, 0, n).virada, 'entra virado'); return e; };
const entraDesvirado = (n: string, campo: any[] = [], f = (_p: any) => -1, mao2: any[] = []) => { const e = cena({ campo, mao: [[0, n], ...mao2] }); jogaTerreno(e, n, f); ok(!objN(e, 0, n).virada, 'entra desvirado'); return e; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const desvira = (o: any) => Object.assign(o, { virada: false });
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
/** o oponente compra n (efeito direto do motor), e as habilidades disparadas resolvem */
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
/** o oponente descarta a carta `n` da mão dele (posta antes com e.por) */
const opDescarta = (e: any, n: string, f = (_p: any) => -1) => { const id = e.por(1, n, { zona: 'mao' }).id; M.descartar(e, 1, [id], { efeito: true }); segue(e); resolveTudo(e, loga(f)); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
/** ganha q de vida (efeito direto do motor) e as disparadas resolvem */
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
/** o meu próximo turno: passa pelo do oponente e para no passo pedido */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); andaAte(e, passo, loga(f)); igual(e.turno.ativo, 0); };
const ataca1 = (e: any, n: string) => ataca(e, [n]);

// ---------- Anjos ----------
prova('Inspiring Overseer', 'voar; entra: ganha 1 e compra 1', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Inspiring Overseer']] }); joga(e, 'Inspiring Overseer');
  igual(vida(e, 0), 41); igual(mao(e), 1); ok(M.temKw(e, objN(e, 0, 'Inspiring Overseer'), 'voar'), 'voar');
});
prova('Linvala, Keeper of Silence', 'criaturas do oponente não ativam habilidades', () => {
  // com a Linvala o oponente nem para na prioridade (só sobra mana): lê a trava direto
  const bloq = (com: boolean) => { const e = cena({ campo: [...(com ? [[0, 'Linvala, Keeper of Silence']] : []), [1, 'Mother of Runes'], [1, 'Sol Ring']] }); e.turno.ativo = 1;
    return [M.ativBloqueada(e, objN(e, 1, 'Mother of Runes')), M.ativBloqueada(e, objN(e, 1, 'Sol Ring')), M.ativBloqueada(e, objN(e, 1, 'Sol Ring'), true)]; };
  igual(bloq(false), [false, false, false], 'sem Linvala nada travado'); igual(bloq(true), [true, false, false], 'com Linvala só a Mother (criatura) trava; Sol Ring (artefato) livre');
});
prova('Lyra Dawnbringer', 'voar, iniciativa, vínculo; outros Anjos +1/+1 e vínculo', () => {
  const e = cena({ campo: [[0, 'Lyra Dawnbringer'], [0, 'Segovian Angel'], [0, 'Grizzly Bears']] }); const l = objN(e, 0, 'Lyra Dawnbringer'), s = objN(e, 0, 'Segovian Angel');
  ok(M.temKw(e, l, 'voar') && M.temKw(e, l, 'primeiroAtaque') && M.temKw(e, l, 'vinculoVida'), 'voar, iniciativa, vínculo'); igual(pt(e, l), [5, 5], 'ela não');
  igual(pt(e, s), [2, 2]); ok(M.temKw(e, s, 'vinculoVida'), 'Anjo com vínculo'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'urso não'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'vinculoVida'));
});
prova('Avacyn, Angel of Hope', 'voar, vigilância, indestrutível; suas outras permanentes indestrutíveis', () => {
  const e = cena({ campo: [[0, 'Avacyn, Angel of Hope'], [0, 'Grizzly Bears'], [0, 'Plains'], [1, 'Hill Giant'], ...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Cleansing Nova']] });
  const a = objN(e, 0, 'Avacyn, Angel of Hope'); ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'vigilancia') && M.temKw(e, a, 'indestrutivel'), 'ela');
  ok(M.temKw(e, objN(e, 0, 'Plains'), 'indestrutivel'), 'terreno também'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'indestrutivel'), 'do oponente não');
  joga(e, 'Cleansing Nova', modos(0)); ok(noCampo(e, 0).includes('Grizzly Bears') && noCampo(e, 0).includes('Avacyn, Angel of Hope'), 'os meus ficam'); ok(!noCampo(e, 1).includes('Hill Giant'), 'Giant morreu');
});
prova('Youthful Valkyrie', 'voar; outro Anjo seu entra: +1/+1', () => {
  const e = cena({ campo: [[0, 'Youthful Valkyrie'], [0, 'Plains'], [0, 'Mountain']], mao: [[0, 'Segovian Angel'], [0, 'Goblin Chirurgeon']] }); const v = objN(e, 0, 'Youthful Valkyrie');
  joga(e, 'Segovian Angel'); igual(mais1(v), 1); joga(e, 'Goblin Chirurgeon'); igual(mais1(v), 1, 'Goblin não');
});
prova('Angel of the Ruins', 'entra: exila até dois artefatos/encantamentos alvo; reciclar Planície {2}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(5, 0, 'Wastes'), [1, 'Sol Ring'], [1, 'Land Tax'], [1, 'Hill Giant']], mao: [[0, 'Angel of the Ruins']] });
  joga(e, 'Angel of the Ruins', ou(alvoN(e, 'Sol Ring'), alvoN(e, 'Land Tax'))); ok(naZona(e, 1, 'exilio').includes('Sol Ring') && naZona(e, 1, 'exilio').includes('Land Tax'), 'os dois exilados: ' + naZona(e, 1, 'exilio'));
  const c = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Angel of the Ruins']] }); noGrim(c, 'Plains'); ciclar(c, 'Angel of the Ruins');
  ok(naZona(c, 0, 'mao').includes('Plains'), 'Plains na mão: ' + naZona(c, 0, 'mao')); ok(naZona(c, 0, 'cemiterio').includes('Angel of the Ruins'), 'descartado');
});
prova('Metropolis Reformer', 'voar, vigilância; ao levar dano, você ganha esse tanto', () => {
  const e = cena({ campo: [[0, 'Metropolis Reformer'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const r = objN(e, 0, 'Metropolis Reformer');
  ok(M.temKw(e, r, 'voar') && M.temKw(e, r, 'vigilancia'), 'voar e vigilância'); joga(e, 'Lightning Bolt', alvoN(e, 'Metropolis Reformer')); igual(vida(e, 0), 43, 'ganhou 3');
});
prova('Herald of War', 'atacou: +1/+1; Anjos e Humanos custam {1} a menos por marcador', () => {
  const e = cena({ campo: [[0, 'Herald of War'], [0, 'Plains'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Thraben Watcher'], [0, 'Hill Giant']] }); const h = objN(e, 0, 'Herald of War');
  ok(!podeConjurar(e, 'Thraben Watcher'), 'antes: Watcher {2}{W}{W} não cabe em 3'); ataca1(e, 'Herald of War'); igual(mais1(h), 1, 'marcador');
  ok(podeConjurar(e, 'Thraben Watcher'), 'depois: cabe'); ok(!podeConjurar(e, 'Hill Giant'), 'Giant não é Anjo nem Humano');
});
prova('Emeria Shepherd', 'terreno entra: permanente do cemitério para a mão; se Plains, para o campo', () => {
  const e = cena({ campo: [[0, 'Emeria Shepherd']], mao: [[0, 'Wastes'], [0, 'Plains']] }); noCemit(e, 'Hill Giant'); noCemit(e, 'Lightning Bolt');
  jogaTerreno(e, 'Wastes', ou(sim, alvoN(e, 'Hill Giant'))); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'Wastes: Giant para a mão');
  const f = cena({ campo: [[0, 'Emeria Shepherd']], mao: [[0, 'Plains']] }); noCemit(f, 'Hill Giant');
  jogaTerreno(f, 'Plains', ou(sim, alvoN(f, 'Hill Giant'))); ok(noCampo(f, 0).includes('Hill Giant'), 'Plains: Giant para o campo: ' + noCampo(f, 0));
});
// ---------- remoção em massa ----------
prova('Farewell', 'um ou mais: exila artefatos / criaturas / encantamentos / cemitérios', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(4, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Land Tax']], mao: [[0, 'Farewell']] }); noCemit(e, 'Forest', 1);
  joga(e, 'Farewell', modos(1, 3)); ok(naZona(e, 1, 'exilio').includes('Hill Giant') && naZona(e, 0, 'exilio').includes('Grizzly Bears'), 'criaturas exiladas');
  ok(naZona(e, 1, 'exilio').includes('Forest'), 'cemitério exilado'); ok(noCampo(e, 1).includes('Sol Ring') && noCampo(e, 1).includes('Land Tax'), 'artefato e encantamento ficam');
});
prova('Kindred Judgment', 'escolhe um tipo de criatura: destrói as que não são dele', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(5, 0, 'Wastes'), [0, 'Llanowar Elves'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Taurean Mauler']], mao: [[0, 'Kindred Judgment']] });
  joga(e, 'Kindred Judgment', (p: any) => p.ops.findIndex((o: any) => /"Elf"/.test(JSON.stringify(o))));
  ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elf fica'); ok(noCampo(e, 1).includes('Taurean Mauler'), 'metamorfo fica'); ok(!noCampo(e, 0).includes('Grizzly Bears') && !noCampo(e, 1).includes('Hill Giant'), 'os outros morrem');
});
// ---------- vermelho ----------
prova('Accelerate', 'criatura alvo ganha ímpeto; compra 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Accelerate']] }); joga(e, 'Accelerate', alvoN(e, 'Grizzly Bears'));
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'ímpeto'); igual(mao(e), 1);
});
prova('Searslicer Goblin', 'ataide: no seu passo final, se atacou, Goblin 1/1', () => {
  const e = cena({ campo: [[0, 'Searslicer Goblin'], [0, 'Grizzly Bears']] }); ataca1(e, 'Grizzly Bears'); andaAte(e, 'final'); segue(e); resolveTudo(e);
  const t = fichas(e); igual(t.length, 1, 'atacou: 1 ficha'); igual(pt(e, t[0]), [1, 1]);
  // sem ataque: declara nenhum atacante (sem isso o agente ataca com o Goblin e a ficha vem certa)
  const f = cena({ campo: [[0, 'Searslicer Goblin']] }); ate(f, 'atacar'); fecha(f, 'atacar'); igual((f.turno.ataques || []).length, 0, 'não atacou'); andaAte(f, 'final'); segue(f); resolveTudo(f); igual(fichas(f).length, 0, 'sem ataque: nada');
});
prova('Goblin Chirurgeon', 'sacrifica um Goblin: regenera criatura alvo', () => {
  const e = cena({ campo: [[0, 'Goblin Chirurgeon'], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); M.avancar(e); ativa(e, 'Goblin Chirurgeon');
  resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), pega(e, 'Goblin Chirurgeon'))); ok(naZona(e, 0, 'cemiterio').includes('Goblin Chirurgeon'), 'sacrificou o Goblin');
  joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears')); const b = objN(e, 0, 'Grizzly Bears'); ok(b, 'regenerou'); ok(b.virada, 'regenerado fica virado');
});
prova('Dwarven Mine', 'com 3+ outras Montanhas: entra desvirado e cria Anão 1/1; senão virado', () => {
  const e = entraDesvirado('Dwarven Mine', terrenos(3)); igual(fichas(e).length, 1, 'Anão'); igual(pt(e, fichas(e)[0]), [1, 1]); ok(tem(pacotes(e, objN(e, 0, 'Dwarven Mine')), 'R'), '{R}');
  const f = entraVirado('Dwarven Mine', terrenos(2)); igual(fichas(f).length, 0, 'virado: sem Anão');
});
prova('Kher Keep', '{T}: {C}; {1}{R},{T}: ficha 0/1 Kobolds of Kher Keep', () => {
  const e = cena({ campo: [[0, 'Kher Keep'], [0, 'Mountain'], [0, 'Wastes']] }); ok(tem(pacotes(e, objN(e, 0, 'Kher Keep')), 'C'), '{C}');
  M.avancar(e); ativa(e, 'Kher Keep'); resolveTudo(e); const t = fichas(e)[0]; ok(t && t.n === 'Kobolds of Kher Keep', 'ficha: ' + (t && t.n)); igual(pt(e, t), [0, 1]);
});
prova('Taurean Mauler', 'metamorfo; oponente conjura: pode ganhar +1/+1', () => {
  const e = cena({ campo: [[0, 'Taurean Mauler'], [0, 'Lord of Atlantis'], [1, 'Mountain']] }); const m = objN(e, 0, 'Taurean Mauler'); igual(pt(e, m), [3, 3], 'é Tritão (senhor dá +1/+1)');
  naMaoDe(e, 1, 'Lightning Bolt'); e.turno.ativo = 1; M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(0), sim)); igual(mais1(m), 1, 'marcador');
});
// ---------- verde ----------
prova('Druid of the Anima', '{T}: {R}, {G} ou {W}', () => { const e = cena({ campo: [[0, 'Druid of the Anima']] }); ok(tem(pacotes(e, objN(e, 0, 'Druid of the Anima')), 'R', 'G', 'W'), 'R, G e W'); });
reprovada('Cemetery Prowler', 'vigilância; entra/ataca: exila carta de um cemitério; mágicas custam {1} a menos por tipo em comum', 'com Hill Giant no cemitério do oponente e o meu vazio, entra e nada é exilado: o mover do banco não tem dono e o motor (fx/zonas.ts) lê sem dono como "voce"; "a graveyard" pede dono "qualquer"', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Wastes']], mao: [[0, 'Cemetery Prowler'], [0, 'Grizzly Bears'], [0, 'Lightning Bolt']] }); noCemit(e, 'Hill Giant', 1);
  joga(e, 'Cemetery Prowler', pega(e, 'Hill Giant')); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'Giant exilado'); ok(M.temKw(e, objN(e, 0, 'Cemetery Prowler'), 'vigilancia'), 'vigilância');
  ok(podeConjurar(e, 'Grizzly Bears'), 'Bears {1}{G} com só um Forest (criatura em comum)');
});
prova('Masked Vandal', 'entra: pode exilar criatura do seu cemitério; se fizer, exila artefato/encantamento do oponente', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [1, 'Sol Ring']], mao: [[0, 'Masked Vandal']] }); noCemit(e, 'Hill Giant');
  joga(e, 'Masked Vandal', ou(sim, pega(e, 'Hill Giant'), alvoN(e, 'Sol Ring'))); ok(naZona(e, 0, 'exilio').includes('Hill Giant'), 'Giant exilado'); ok(naZona(e, 1, 'exilio').includes('Sol Ring'), 'Sol Ring exilado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [1, 'Sol Ring']], mao: [[0, 'Masked Vandal']] }); joga(f, 'Masked Vandal', ou(sim, alvoN(f, 'Sol Ring'))); ok(noCampo(f, 1).includes('Sol Ring'), 'sem criatura no cemitério: nada');
});
prova("Wren's Run Packmaster", '{2}{G}: Lobo 2/2; seus Lobos têm toque mortífero', () => {
  const e = cena({ campo: [[0, "Wren's Run Packmaster"], [0, 'Forest'], ...terrenos(2, 0, 'Wastes'), [0, 'Cemetery Prowler']] }); M.avancar(e); ativa(e, "Wren's Run Packmaster"); resolveTudo(e);
  const t = fichas(e)[0]; ok(t, 'Lobo'); igual(pt(e, t), [2, 2]); ok(M.temKw(e, t, 'toqueMortifero'), 'Lobo com toque mortífero'); ok(M.temKw(e, objN(e, 0, 'Cemetery Prowler'), 'toqueMortifero'), 'Prowler é Lobo');
  ok(!M.temKw(e, objN(e, 0, "Wren's Run Packmaster"), 'toqueMortifero'), 'ele não');
});
prova('Mirror Entity', '{X}: suas criaturas viram X/X base e todos os tipos', () => {
  const e = cena({ campo: [[0, 'Mirror Entity'], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')] }); M.avancar(e); ativa(e, 'Mirror Entity'); resolveTudo(e, xIgual(3));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); igual(pt(e, objN(e, 0, 'Mirror Entity')), [3, 3]);
});

// ---------- lote 113 do SPIRITSEER (motor-faltas-113) ----------
const paga = (n: number) => (p: any) => p.ops.findIndex((o: any) => o.a === 'escolha' && o.v === n);
prova('Galvanic Discharge', 'ganha {E}{E}{E}, paga quanta energia quiser; o dano no alvo é o que pagou', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Galvanic Discharge']] });
  joga(e, 'Galvanic Discharge', ou(alvoN(e, 'Hill Giant', 1), paga(3))); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'pagou 3: o Giant (3/3) morre'); igual((e.jogs[0].marc || {}).energy || 0, 0, 'gastou as 3');
  const f = cena({ campo: [[0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Galvanic Discharge']] });
  M.avancar(f); conj(f, 'Galvanic Discharge'); resolveTudo(f, ou(alvoN(f, 'Hill Giant', 1), paga(2)));   // sem andar mais: o dano some na limpeza const g = objN(f, 1, 'Hill Giant'); ok(g, 'pagou 2: o Giant fica'); igual(g.dano, 2, '2 de dano'); igual(f.jogs[0].marc.energy, 1, 'sobra 1 de energia');
  // já com 2 de energia: pode pagar as 5 (2 + 3)
  const h = cena({ campo: [[0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Galvanic Discharge']] }); h.jogs[0].marc = { energy: 2 }; let vs: any[] = [];
  M.avancar(h); conj(h, 'Galvanic Discharge'); resolveTudo(h, ou(alvoN(h, 'Hill Giant', 1), (p: any) => { if (p.ops.some((o: any) => o.a === 'escolha')) vs = p.ops.map((o: any) => o.v); return paga(5)(p); }));
  igual(vs, [5, 4, 3, 2, 1, 0], 'oferece de 0 até 5'); ok(naZona(h, 1, 'cemiterio').includes('Hill Giant'), 'Giant morre'); igual(h.jogs[0].marc.energy, 0, 'sem energia');
});
prova('Pithing Needle', 'ao entrar nomeia uma carta; ativadas daquele nome não ativam, menos as de mana', () => {
  const e = cena({ campo: [[0, 'Wastes'], [1, 'Grim Monolith'], [1, 'Mother of Runes']], mao: [[0, 'Pithing Needle']] });
  joga(e, 'Pithing Needle', (p: any) => p.ops.findIndex((o: any) => o.a === 'nome' && o.v === 'Grim Monolith'));
  igual(objN(e, 0, 'Pithing Needle').escolha?.nome, 'Grim Monolith', 'nomeou o Monolith');
  const G = objN(e, 1, 'Grim Monolith'); ok(M.ativBloqueada(e, G), 'o desvirar ({4}) travado'); ok(!M.ativBloqueada(e, G, true), 'a de mana livre'); ok(!M.ativBloqueada(e, objN(e, 1, 'Mother of Runes')), 'outro nome livre');
});
