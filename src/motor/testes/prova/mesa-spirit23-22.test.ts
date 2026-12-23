// src/motor/testes/prova/mesa-spirit23-22.test.ts — SPIRITSEER nuvem 23/12: cartas novas (populares do EDHREC sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const kwDe = (e: any, o: any) => JSON.stringify(M.dadoDe(e, o).kw || []);
const meus = (e: any, sub: string, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && (M.dadoDe(e, o).sub || []).includes(sub));
/** passa do final (gatilho resolve) até a limpeza; f responde as perguntas */
const fimDoTurno = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); andaAte(e, 'limpeza', f); };

// ── Abdel Adrian, Gorion's Ward ──
const AB = "Abdel Adrian, Gorion's Ward";
prova(AB, 'Choose a Background; 4/4 lendária (o exílio ao entrar está em falta)', () => {
  const e = cena({ campo: [] }); const d = M.carta(AB);
  ok(JSON.stringify(d.kw).includes('escolhaAntecedente'), 'escolha um antecedente'); igual(d.pt, [4, 4]); ok(d.super.includes('Legendary'));
});

// ── The Mightstone and Weakstone ──
const MW = 'The Mightstone and Weakstone';
prova(MW, 'ao entrar, modo 1: compro duas cartas', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, MW]] }); const m0 = mao(e);
  conjura(e, MW, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 0) : -1);
  igual(mao(e), m0 - 1 + 2, 'saiu a pedra, entraram duas');
});
prova(MW, 'ao entrar, modo 2: criatura alvo -5/-5 até o fim do turno (Hill Giant morre)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), [1, 'Hill Giant']], mao: [[0, MW]] }); const m0 = mao(e);
  conjura(e, MW, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 1) : p.tipo === 'alvo' ? pega(e, 'Hill Giant', 1)(p) : -1);
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), '3/3 com -5/-5 morre'); igual(mao(e), m0 - 1, 'não comprou');
});
prova(MW, '{T}: {C}{C} que paga mágica de artefato, mas não de não-artefato', () => {
  const e = cena({ campo: [[0, MW]], mao: [[0, 'Mind Stone']] }); ok(podeConjurar(e, 'Mind Stone'), 'Mind Stone ({2}) com as duas da pedra');
  const s = cena({ campo: [[0, MW]], mao: [[0, 'Hill Giant']] }); ok(!podeConjurar(s, 'Hill Giant'), 'Hill Giant ({3}{R}) não');
  const g = cena({ campo: [[0, MW], [0, 'Forest']], mao: [[0, GB]] }); ok(!podeConjurar(g, GB), 'Grizzly ({1}{G}): o {1} não sai da pedra');
});

// ── Hermes, Overseer of Elpis ──
const HE = 'Hermes, Overseer of Elpis';
prova(HE, 'conjuro mágica não-criatura: ficha 1/1 azul Pássaro com voar e vigilância; criatura não dá', () => {
  const e = cena({ campo: [[0, HE], ...terrenos(2, 0, 'Island')], mao: [[0, 'Sol Ring'], [0, 'Ornithopter']] });
  conjura(e, 'Sol Ring'); const bs = meus(e, 'Bird'); igual(bs.length, 1, 'um Pássaro');
  const b = bs[0]; ok(b.ficha, 'é ficha'); ok(kwDe(e, b).includes('voar') && kwDe(e, b).includes('vigilancia'), 'voar e vigilância');
  igual([M.dadoDe(e, b).pt, M.dadoDe(e, b).cores], [[1, 1], 'U']);
  conjura(e, 'Ornithopter'); igual(meus(e, 'Bird').length, 1, 'criatura não gera Pássaro');
});
prova(HE, 'ataco com um ou mais Pássaros: vidência 2; sem Pássaro não', () => {
  for (const [quem, vezes] of [['Birds of Paradise', 2], [GB, 0]] as const) {
    const e = cena({ campo: [[0, HE], [0, quem]] }); let v = 0;
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, quem)); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'videncia') v++; return -1; });
    igual(v, vezes, quem + ': olha ' + vezes);
  }
});

// ── Betor, Kin to All ──
const BE = 'Betor, Kin to All';
const ursos = (n: number) => Array(n).fill(0).map(() => [0, GB]);
prova(BE, 'voar; no meu final com resistência total < 10 não compro', () => {
  const e = cena({ campo: [[0, BE], [0, GB]], passo: 'principal2' }); ok(kwDe(e, objN(e, 0, BE)).includes('voar'));
  const m0 = mao(e); fimDoTurno(e); igual(mao(e), m0, '7 + 2 = 9: nada');
});
prova(BE, 'resistência ≥ 10: compro; ainda < 20: não desviro', () => {
  const e = cena({ campo: [[0, BE], ...ursos(2)], passo: 'principal2' }); const u = objN(e, 0, GB); u.virada = true;
  const m0 = mao(e); fimDoTurno(e); igual(mao(e), m0 + 1, '7 + 4 = 11: compra'); ok(u.virada, 'continua virado');
});
prova(BE, 'resistência ≥ 20: compro e desviro minhas criaturas; < 40 o oponente não perde', () => {
  const e = cena({ campo: [[0, BE], ...ursos(7)], passo: 'principal2' }); const u = objN(e, 0, GB); u.virada = true; const v1 = e.jogs[1].vida;
  const m0 = mao(e); fimDoTurno(e); igual(mao(e), m0 + 1); ok(!u.virada, '7 + 14 = 21: desvirou'); igual(e.jogs[1].vida, v1);
});
prova(BE, 'resistência ≥ 40: cada oponente perde metade da vida, arredondando para cima (39 → perde 20)', () => {
  const e = cena({ campo: [[0, BE], ...ursos(17)], passo: 'principal2' }); e.jogs[1].vida = 39; const v0 = e.jogs[0].vida;
  fimDoTurno(e); igual(e.jogs[1].vida, 19, '7 + 34 = 41'); igual(e.jogs[0].vida, v0, 'eu não perco');
});

// ── Spawnbed Protector ──
const SP = 'Spawnbed Protector';
prova(SP, 'no meu final: volta até uma criatura Eldrazi do meu cemitério à mão e crio dois Eldrazi Scion', () => {
  const e = cena({ campo: [[0, SP]] }); e.por(0, 'Sifter of Skulls', { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  const l: string[] = [];
  fimDoTurno(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n)); return pega(e, 'Sifter of Skulls')(p); } return -1; });
  ok(!l.includes(GB), 'Grizzly (não Eldrazi) não é alvo: ' + l);
  ok(naZona(e, 0, 'mao').includes('Sifter of Skulls'), 'Sifter voltou'); ok(naZona(e, 0, 'cemiterio').includes(GB));
  const sc = meus(e, 'Scion'); igual(sc.length, 2, 'dois Scion'); ok(sc.every((o: any) => o.ficha));
  ok(M.dadoDe(e, sc[0]).atv.some((a: any) => a.custo.sacrificar === 'este' && a.fx[0].prod[0] === 'C'), 'sacrifique: {C}');
});
prova(SP, 'sem Eldrazi no cemitério: ainda cria os dois Scion', () => {
  const e = cena({ campo: [[0, SP]] }); fimDoTurno(e); igual(meus(e, 'Scion').length, 2);
});

// ── Elvish Piper ──
const EP = 'Elvish Piper';
prova(EP, '{G},{T}: posso pôr uma criatura da mão no campo (Hill Giant sem pagar {3}{R})', () => {
  const e = cena({ campo: [[0, EP], [0, 'Forest']], mao: [[0, 'Hill Giant'], [0, 'Sol Ring']] });
  ativa(e, EP); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : pega(e, 'Hill Giant', 0)(p));
  ok(noCampo(e, 0).includes('Hill Giant'), 'entrou'); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'não-criatura fica na mão');
  ok(objN(e, 0, EP).virada, 'virou');
});

// ── Eldrazi Displacer ──
const ED = 'Eldrazi Displacer';
prova(ED, 'sem cor (devoid); {2}{C}: exila outra criatura alvo e ela volta virada sob o controle do dono (objeto novo)', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(3, 0, 'Wastes'), [1, GB]] }); const u = objN(e, 1, GB); (u.marc as any)['+1/+1'] = 1;
  igual(M.dadoDe(e, objN(e, 0, ED)).cores, '', 'incolor');
  const l: string[] = [];
  ativa(e, ED); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n)); return pega(e, GB, 1)(p); } return -1; });
  ok(!l.includes(ED), 'ela mesma não é alvo'); const n = objN(e, 1, GB);
  ok(n && n.virada, 'voltou virado para o dono'); igual((n.marc as any)['+1/+1'] || 0, 0, 'objeto novo, sem marcador');
});
prova(ED, 'o {C} tem que ser incolor: com três Ilhas não ativa', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(3, 0, 'Island'), [1, GB]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ED), 'sem mana incolor não oferece');
});

// ── Songs of the Damned ──
const SD = 'Songs of the Damned';
prova(SD, 'adiciona {B} para cada carta de criatura no meu cemitério (não conta não-criatura nem o do oponente)', () => {
  // a Captivating Vampire ({1}{B}{B}) na mão segura a prioridade com a mana na reserva (senão o passo acaba e ela esvazia)
  for (const [cem, b] of [[[GB, 'Hill Giant', 'Ornithopter', 'Sol Ring'], 3]] as const) {
    const e = cena({ campo: [[0, 'Swamp']], mao: [[0, SD], [0, 'Captivating Vampire']] });
    for (const n of cem) e.por(0, n, { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' });
    conjura(e, SD); igual(e.jogs[0].reserva.B || 0, b, cem.join('+'));
  }
});

// ── Ranging Raptors ──
const RR = 'Ranging Raptors';
prova(RR, 'Enrage: recebe dano → posso buscar terreno básico, entra virado', () => {
  const e = cena({ campo: [[0, RR], [0, 'Mountain']], mao: [[0, 'Shock']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  const f0 = noCampo(e, 0).filter(n => n === 'Forest').length;
  conjura(e, 'Shock', (p: any) => p.tipo === 'alvo' ? pega(e, RR, 0)(p) : p.tipo === 'talvez' ? 0 : pega(e, 'Forest')(p));
  ok(noCampo(e, 0).includes(RR), '2/3 sobrevive ao Shock');
  const fs = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === 'Forest');
  igual(fs.length - f0, 1, 'um Forest'); ok(fs.every((o: any) => o.virada), 'virado');
});
prova(RR, '"you may": recusando, não busca', () => {
  const e = cena({ campo: [[0, RR], [0, 'Mountain']], mao: [[0, 'Shock']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  conjura(e, 'Shock', (p: any) => p.tipo === 'alvo' ? pega(e, RR, 0)(p) : p.tipo === 'talvez' ? 1 : -1);
  ok(!noCampo(e, 0).includes('Forest'), 'nada buscado');
});

// ── Fandaniel, Telophoroi Ascian ──
const FA = 'Fandaniel, Telophoroi Ascian';
prova(FA, 'conjuro instantânea ou feitiço: vigiar 1 (a carta pode ir ao cemitério); criatura não', () => {
  const e = cena({ campo: [[0, FA], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Shock'], [0, GB]] }); e.por(0, 'Sol Ring', { zona: 'grimorio' });
  let v = 0; conjura(e, 'Shock', (p: any) => { if (p.tipo === 'vigiar') { v++; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1; });
  igual(v, 1, 'olha uma'); ok(naZona(e, 0, 'cemiterio').includes('Sol Ring'), 'a do topo foi ao cemitério');
  let c = 0; const k = cena({ campo: [[0, FA], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] });
  conjura(k, GB, (p: any) => { if (p.tipo === 'vigiar') c++; return -1; }); igual(c, 0, 'criatura não vigia');
});
