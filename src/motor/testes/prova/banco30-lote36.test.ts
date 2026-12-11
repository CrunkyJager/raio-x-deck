// src/motor/testes/prova/banco30-lote36.test.ts — T69 lote 36: banco de 30 por frequência (truques verdes: Giant Growth, Snakeskin
// Veil, Blossoming Defense, Simic Charm; encantamentos: Verduran Enchantress, Font of Fertility, Starfield Mystic, Archon of Sun's
// Grace, Hallowed Haunting, Rites of Flourishing, Cryptolith Rite, Mirari's Wake, Privileged Position, Growing Ranks; Mindwrack
// Harpy, Vision Skeins, Spore Frog, Riot Control, Wear Down, Junk Winder, Twenty-Toed Toad, Witty Roastmaster, Molten Gatekeeper;
// terrenos: Frontier Bivouac, Lush Portico). O esperado vem do texto Oracle, não do banco/cartas.
// O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, reprovada } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG36;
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
const marcJ = (e: any, j: number, k: string) => (e.jogs[j].marc || {})[k] || 0;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const santuario = (e: any, n: string, f = (_p: any) => -1) => joga(e, n, f);

// ---------- truques verdes ----------
prova('Giant Growth', 'criatura alvo +3/+3 até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Giant Growth']] });
  M.avancar(e); conj(e, 'Giant Growth'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [5, 5]);
});
prova('Snakeskin Veil', 'marcador +1/+1 na sua criatura alvo e resguardo até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Snakeskin Veil']] });
  M.avancar(e); conj(e, 'Snakeskin Veil'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); const b = objN(e, 0, 'Grizzly Bears');
  igual(mais1(b), 1, '+1/+1'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'antimagia'), 'hexproof');
});
prova('Blossoming Defense', 'sua criatura alvo +2/+2 e resguardo até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Blossoming Defense']] });
  M.avancar(e); conj(e, 'Blossoming Defense'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); const b = objN(e, 0, 'Grizzly Bears');
  igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'antimagia'), 'hexproof'); igual(mais1(b), 0, 'sem marcador');
});
prova('Simic Charm', 'escolha um: +3/+3; suas permanentes resguardo; devolver criatura à mão do dono', () => {
  const cs = () => cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [1, 'Hill Giant']], mao: [[0, 'Simic Charm']] });
  const e = cs(); M.avancar(e); conj(e, 'Simic Charm'); resolveTudo(e, ou(modos(0), alvoN(e, 'Grizzly Bears'))); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [5, 5]);
  const f = cs(); M.avancar(f); conj(f, 'Simic Charm'); resolveTudo(f, modos(1));
  ok(M.temKw(f, objN(f, 0, 'Grizzly Bears'), 'antimagia') && M.temKw(f, objN(f, 0, 'Sol Ring'), 'antimagia'), 'as minhas com resguardo'); ok(!M.temKw(f, objN(f, 1, 'Hill Giant'), 'antimagia'), 'a do oponente não');
  const g = cs(); M.avancar(g); conj(g, 'Simic Charm'); resolveTudo(g, ou(modos(2), alvoN(g, 'Hill Giant', 1)));
  ok(!noCampo(g, 1).includes('Hill Giant'), 'saiu do campo'); ok(naZona(g, 1, 'mao').includes('Hill Giant'), 'na mão do dono');
});

// ---------- encantamentos ----------
prova('Verduran Enchantress', 'conjurar encantamento: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Verduran Enchantress'], [0, 'Forest']], mao: [[0, 'Font of Fertility']] }); const m0 = mao(e);
  M.avancar(e); conj(e, 'Font of Fertility'); resolveTudo(e, sim); igual(mao(e), m0, 'saiu 1, comprou 1');
  const f = cena({ campo: [[0, 'Verduran Enchantress'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); const n0 = mao(f);
  M.avancar(f); conj(f, 'Grizzly Bears'); resolveTudo(f, sim); igual(mao(f), n0 - 1, 'criatura: não compra');
});
prova('Font of Fertility', '{1}{G}, sacrifica: busca terreno básico e põe virado', () => {
  const e = cena({ campo: [[0, 'Font of Fertility'], [0, 'Forest'], [0, 'Forest']] }); const g0 = grim(e);
  M.avancar(e); ativa(e, 'Font of Fertility'); resolveTudo(e, pega(e, 'Wastes'));
  ok(!noCampo(e, 0).includes('Font of Fertility'), 'sacrificada'); const w = objN(e, 0, 'Wastes'); ok(w && w.virada, 'Wastes virado no campo'); igual(grim(e), g0 - 1);
});
prova('Starfield Mystic', 'encantamentos custam {1} a menos; encantamento seu vai ao cemitério: +1/+1 nela', () => {
  const e = cena({ campo: [[0, 'Starfield Mystic'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Rites of Flourishing']] }); ok(podeConjurar(e, 'Rites of Flourishing'), '{1}{G} com 2 terrenos');
  const s = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Rites of Flourishing']] }); ok(!podeConjurar(s, 'Rites of Flourishing'), 'sem a Mystic não');
  const f = cena({ campo: [[0, 'Starfield Mystic'], [0, 'Font of Fertility'], [0, 'Forest'], [0, 'Forest']] });
  M.avancar(f); ativa(f, 'Font of Fertility'); resolveTudo(f, pega(f, 'Wastes')); igual(mais1(objN(f, 0, 'Starfield Mystic')), 1, '+1/+1 pela Font');
});
prova("Archon of Sun's Grace", 'voar e vínculo; encantamento seu entra: ficha Pegasus 2/2 voadora com vínculo', () => {
  const e = cena({ campo: [[0, "Archon of Sun's Grace"], [0, 'Forest']], mao: [[0, 'Font of Fertility']] }); const a = objN(e, 0, "Archon of Sun's Grace");
  ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'vinculoVida'), 'voar e vínculo');
  M.avancar(e); conj(e, 'Font of Fertility'); resolveTudo(e); const p = fichas(e); igual(p.length, 1, '1 Pegasus');
  igual(pt(e, p[0]), [2, 2]); ok(M.temKw(e, p[0], 'voar') && M.temKw(e, p[0], 'vinculoVida'), 'Pegasus voa com vínculo');
});
prova('Hallowed Haunting', 'conjurar encantamento: ficha Espírito Clérigo com P/R = nº de Espíritos', () => {
  const e = cena({ campo: [[0, 'Hallowed Haunting'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Font of Fertility'], [0, 'Snakeskin Veil']] });
  M.avancar(e); conj(e, 'Font of Fertility'); resolveTudo(e); igual(fichas(e).length, 1, '1 ficha'); igual(pt(e, fichas(e)[0]), [1, 1], '1 Espírito: 1/1');
  ok(!M.temKw(e, fichas(e)[0], 'voar'), 'com 2 encantamentos não voa');
  M.avancar(e); conj(e, 'Snakeskin Veil'); resolveTudo(e, alvoN(e, 'Spirit Cleric')); igual(fichas(e).length, 1, 'instantânea não cria');
});
reprovada('Rites of Flourishing', 'cada jogador compra 1 a mais na compra e pode jogar 1 terreno a mais', 'M.terrenosPorTurno dá 1 para os dois jogadores: o banco tem terraExtra com afeta "cadaJogador" e o motor (turno.ts terrenosPorTurno, fx/temporario.ts) só lê afeta "voce"', () => {
  const e = cena({ campo: [[0, 'Rites of Flourishing']], mao: [[0, 'Forest'], [0, 'Island']] });
  igual([M.terrenosPorTurno(e, 0), M.terrenosPorTurno(e, 1)], [2, 2], 'cada jogador: 2 terrenos por turno'); const s = cena({ mao: [[0, 'Forest']] }); igual(M.terrenosPorTurno(s, 0), 1, 'sem a Rites: 1');
  const m1 = mao(e, 1); andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); igual(mao(e, 1) - m1, 2, 'oponente comprou 2');
});
prova('Cryptolith Rite', 'suas criaturas têm "{T}: uma mana de qualquer cor"', () => {
  const e = cena({ campo: [[0, 'Cryptolith Rite'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  ok(tem(pacotes(e, objN(e, 0, 'Grizzly Bears')), 'W', 'U', 'B', 'R', 'G'), 'Bears dá qualquer cor');
  const s = cena({ campo: [[0, 'Grizzly Bears']] }); igual(pacotes(s, objN(s, 0, 'Grizzly Bears')).length, 0, 'sem a Rite não');
});
prova("Mirari's Wake", 'suas criaturas +1/+1; virar terreno para mana: mais uma do mesmo tipo', () => {
  const e = cena({ campo: [[0, "Mirari's Wake"], [0, 'Grizzly Bears'], [0, 'Forest'], [1, 'Hill Giant']] });
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3], 'do oponente não');
  const f = cena({ campo: [[0, "Mirari's Wake"], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); ok(podeConjurar(f, 'Grizzly Bears'), 'Bears {1}{G} só com um Forest (GG)');
  M.avancar(f); conj(f, 'Grizzly Bears'); resolveTudo(f); ok(noCampo(f, 0).includes('Grizzly Bears'), 'Bears no campo');
  const s = cena({ campo: [[0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); ok(!podeConjurar(s, 'Grizzly Bears'), 'sem a Wake não');
});
prova('Privileged Position', 'suas outras permanentes têm resguardo', () => {
  const e = cena({ campo: [[0, 'Privileged Position'], [0, 'Grizzly Bears'], [0, 'Forest'], [1, 'Hill Giant']] });
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'antimagia') && M.temKw(e, objN(e, 0, 'Forest'), 'antimagia'), 'Bears e Forest');
  ok(!M.temKw(e, objN(e, 0, 'Privileged Position'), 'antimagia'), 'ela mesma não'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'antimagia'), 'do oponente não');
});
prova('Growing Ranks', 'na sua manutenção, popular (cópia de ficha de criatura sua)', () => {
  const e = cena({ campo: [[0, 'Growing Ranks']] }); M.criarFicha(e, 0, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'] } as any);
  andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1');
  igual(fichas(e).filter((o: any) => o.n === 'Soldier').length, 2, 'populou o Soldier');
});

// ---------- diversos ----------
prova('Mindwrack Harpy', 'voar; no início do combate do seu turno, cada jogador moe 3', () => {
  const e = cena({ campo: [[0, 'Mindwrack Harpy']] }); ok(M.temKw(e, objN(e, 0, 'Mindwrack Harpy'), 'voar'));
  const g0 = grim(e, 0), g1 = grim(e, 1); ate(e, 'atacar'); fecha(e, 'atacar'); igual([g0 - grim(e, 0), g1 - grim(e, 1)], [3, 3], 'cada um moeu 3');
});
prova('Vision Skeins', 'cada jogador compra 2', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, 'Vision Skeins']] }); const m0 = mao(e), m1 = mao(e, 1);
  M.avancar(e); conj(e, 'Vision Skeins'); resolveTudo(e); igual([mao(e) - m0, mao(e, 1) - m1], [1, 2], 'eu: -1 +2; oponente +2');
});
prova('Spore Frog', 'sacrifica: previne todo o dano de combate do turno', () => {
  const e = cena({ campo: [[0, 'Spore Frog'], [0, 'Grizzly Bears']] }); const v0 = vida(e, 1);
  M.avancar(e); ativa(e, 'Spore Frog'); resolveTudo(e); ok(!noCampo(e, 0).includes('Spore Frog'), 'sacrificado');
  ataca(e, ['Grizzly Bears']); igual(vida(e, 1), v0, 'sem dano de combate');
  const s = cena({ campo: [[0, 'Spore Frog'], [0, 'Grizzly Bears']] }); ataca(s, ['Grizzly Bears']); igual(vida(s, 1), v0 - 2, 'sem sacrificar: 2 de dano');
});
prova('Riot Control', 'ganha 1 por criatura dos oponentes; previne o dano em você neste turno', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Mountain'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Riot Control'], [0, 'Lightning Bolt']] });
  const v0 = vida(e, 0); M.avancar(e); conj(e, 'Riot Control'); resolveTudo(e); igual(vida(e, 0), v0 + 2, '+2 (duas criaturas)');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(0)); igual(vida(e, 0), v0 + 2, 'Bolt em mim prevenido');
});
prova('Wear Down', 'presente (carta): destrói artefato/encantamento alvo; com presente, dois', () => {
  const w = (presente: boolean) => {
    const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [1, 'Sol Ring'], [1, 'Rites of Flourishing']], mao: [[0, 'Wear Down']] }); const m1 = mao(e, 1);
    M.avancar(e); conj(e, 'Wear Down'); resolveTudo(e, ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!(o.v && o.v.presente) === presente) : -1, alvoN(e, 'Sol Ring', 1), alvoN(e, 'Rites of Flourishing', 1)));
    return { e, m1 };
  };
  const a = w(false); ok(!noCampo(a.e, 1).includes('Sol Ring') && noCampo(a.e, 1).includes('Rites of Flourishing'), 'sem presente: só um'); igual(mao(a.e, 1) - a.m1, 0);
  const b = w(true); ok(!noCampo(b.e, 1).includes('Sol Ring') && !noCampo(b.e, 1).includes('Rites of Flourishing'), 'com presente: os dois'); igual(mao(b.e, 1) - b.m1, 1, 'oponente comprou');
});
prova('Junk Winder', 'afinidade por fichas; ficha sua entra: vira permanente não-terreno do oponente, que não desvira', () => {
  const e = cena({ campo: [[0, 'Junk Winder'], [1, 'Hill Giant'], [1, 'Forest']] }); M.avancar(e);
  M.criarFicha(e, 0, { nome: 'Food' } as any); segue(e); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(objN(e, 1, 'Hill Giant').virada, 'Giant virado');
  const c = cena({ campo: terrenos(2, 0, "Island"), mao: [[0, 'Junk Winder']] });
  for (let i = 0; i < 5; i++) comida(c); ok(podeConjurar(c, 'Junk Winder'), '5 fichas: custa {U}{U}');
  const s = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Junk Winder']] }); ok(!podeConjurar(s, 'Junk Winder'), 'sem fichas não');
});
prova('Twenty-Toed Toad', 'atacar com 2 ou mais: +1/+1 nele e compra 1', () => {
  const e = cena({ campo: [[0, 'Twenty-Toed Toad'], [0, 'Grizzly Bears']] }); const m0 = mao(e);
  ataca(e, ['Twenty-Toed Toad', 'Grizzly Bears']); igual(mais1(objN(e, 0, 'Twenty-Toed Toad')), 1, '+1/+1'); igual(mao(e) - m0, 1, 'comprou 1');
  const s = cena({ campo: [[0, 'Twenty-Toed Toad'], [0, 'Grizzly Bears']] }); const n0 = mao(s); ataca(s, ['Grizzly Bears']); igual(mao(s) - n0, 0, 'só um atacante: nada');
});
prova('Witty Roastmaster', 'outra criatura sua entra: 1 de dano em cada oponente', () => {
  const e = cena({ campo: [[0, 'Witty Roastmaster'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); const v1 = vida(e, 1);
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); igual(vida(e, 1), v1 - 1);
});
prova('Molten Gatekeeper', 'outra criatura sua entra: 1 em cada oponente; desenterrar {R}', () => {
  const e = cena({ campo: [[0, 'Molten Gatekeeper'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); const v1 = vida(e, 1);
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); igual(vida(e, 1), v1 - 1);
  const f = cena({ campo: [[0, 'Mountain']] }); noCemit(f, 'Molten Gatekeeper'); M.avancar(f); ativa(f, 'Molten Gatekeeper'); resolveTudo(f);
  const g = objN(f, 0, 'Molten Gatekeeper'); ok(g, 'voltou ao campo'); ok(M.temKw(f, g, 'pressa'), 'com pressa');
});

// ---------- terrenos ----------
prova('Frontier Bivouac', 'entra virado; {T}: {G}, {U} ou {R}', () => {
  const e = entraVirado('Frontier Bivouac'); desvira(objN(e, 0, 'Frontier Bivouac')); ok(tem(pacotes(e, objN(e, 0, 'Frontier Bivouac')), 'G', 'U', 'R'), 'G U R');
});
prova('Lush Portico', 'Floresta Planície; entra virado; ao entrar, vidência 1', () => {
  const e = cena({ mao: [[0, 'Lush Portico']] }); const g0 = grim(e); jogaTerreno(e, 'Lush Portico', ou(sim, nomeOp(/cemit/)));
  const l = objN(e, 0, 'Lush Portico'); ok(l.virada, 'virado'); const sub = M.dadoDe(e, l).sub || []; ok(sub.includes('Forest') && sub.includes('Plains'), 'Forest Plains');
  igual(g0 - grim(e), 1, 'vidência: o de cima foi para o cemitério'); igual(naZona(e, 0, 'cemiterio'), ['Wastes']);
});
