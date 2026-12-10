// src/motor/testes/prova/masmorras.test.ts — T69: deck de masmorras (planejamento/decks/masmorras.txt: Safana + Dungeon Delver),
// reportado na Mesa. O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, re: RegExp, j = 0) => noCampo(e, j).filter(x => re.test(x)).length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const pantano = (n: number) => terrenos(n, 0, 'Swamp'), ilha = (n: number) => terrenos(n, 0, 'Island');
// turno do oponente (1): ele conjura `nome` (com 2 Forest) e o jogador 0 fica com a prioridade com a mágica na pilha
const oponenteConjura = (e: any, nome: string) => {
  e.por(1, nome, { zona: 'mao' }); e.por(1, 'Forest'); e.por(1, 'Forest'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    respE(e, (o: any, i?: number) => k >= 0 ? o === e.perg.ops[k] : o.a === 'passar');
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const fimDoTurno = (e: any, f = (_p: any) => -1) => andaAte(e, 'limpeza', f);

// ---------- iniciativa (727) ----------
for (const [carta, custo] of [['Aarakocra Sneak', ilha(4)], ['Underdark Explorer', pantano(5)], ['Passageway Seer', pantano(4)], ['Feywild Caretaker', ilha(5)], ['Ravenloft Adventurer', pantano(4)]] as const)
  prova(carta, 'ao entrar você toma a iniciativa (e entra na Undercity)', () => {
    const e = cena({ campo: [...custo], mao: [[0, carta]] });
    M.avancar(e); conj(e, carta); resolveTudo(e);
    igual(e.iniciativa, 0); igual(e.jogs[0].masm && e.jogs[0].masm.nome, 'Undercity');
  });
prova('Sarevok\'s Tome', 'ao entrar toma a iniciativa; {T}: {C}, ou {C}{C} com a iniciativa', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, "Sarevok's Tome"], [0, 'Forest']] });
  M.avancar(e); conj(e, "Sarevok's Tome"); resolveTudo(e); igual(e.iniciativa, 0);
  respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === "Sarevok's Tome"); igual(e.jogs[0].reserva.C, 2);
});
prova('Safana, Calimport Cutthroat', 'ameaça; no seu final, com a iniciativa: 1 Tesouro', () => {
  const e = cena({ campo: [[0, 'Safana, Calimport Cutthroat']] });
  ok(M.temKw(e, objN(e, 0, 'Safana, Calimport Cutthroat'), 'ameaca'), 'ameaça');
  fimDoTurno(e); igual(fichas(e, /^Treasure/), 0, 'sem iniciativa nada');
  const f = cena({ campo: [[0, 'Safana, Calimport Cutthroat']] }); M.tomarIniciativa(f, 0); resolveTudo(f);
  fimDoTurno(f); igual(fichas(f, /^Treasure/), 1);
});
prova('Passageway Seer', 'vínculo; no seu final com a iniciativa: +1/+1', () => {
  const e = cena({ campo: [[0, 'Passageway Seer']] }); M.tomarIniciativa(e, 0); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, 'Passageway Seer'), 'vinculoVida'), 'vínculo');
  fimDoTurno(e); igual(objN(e, 0, 'Passageway Seer').marc['+1/+1'], 1);
});
prova('Feywild Caretaker', 'no seu final com a iniciativa: ficha 1/1 Dragão Feérico voador', () => {
  const e = cena({ campo: [[0, 'Feywild Caretaker']] }); M.tomarIniciativa(e, 0); resolveTudo(e);
  fimDoTurno(e); const f = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha);
  igual(f.length, 1); ok(M.temKw(e, f[0], 'voar'), 'voa'); igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [1, 1]);
});
prova('Imoen, Mystic Trickster', 'no seu final com a iniciativa: compra 1', () => {
  // a 1ª sala da Undercity também põe carta na mão: compara com a mesma cena sem a Imoen
  const compra = (n: string) => { const e = cena({ campo: [[0, n]] }); M.tomarIniciativa(e, 0); fimDoTurno(e); return mao(e); };
  igual(compra('Imoen, Mystic Trickster') - compra('Grizzly Bears'), 1);
});
prova('Rilsa Rael, Kingpin', 'toque mortífero; ao entrar toma a iniciativa; quando você ataca: atacante alvo ganha toque mortífero', () => {
  const e = cena({ campo: [...ilha(3), ...pantano(2), [0, 'Grizzly Bears']], mao: [[0, 'Rilsa Rael, Kingpin']] });
  M.avancar(e); conj(e, 'Rilsa Rael, Kingpin'); resolveTudo(e); igual(e.iniciativa, 0);
  ok(M.temKw(e, objN(e, 0, 'Rilsa Rael, Kingpin'), 'toqueMortifero'), 'ela tem');
  const b = objN(e, 0, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar');
  let viu = false;
  andaAte(e, 'principal2', semBloqueio(p => { if (p.tipo === 'alvo') { viu = true; return p.ops.findIndex((o: any) => o.o === b.id); } return -1; }));
  ok(viu || M.temKw(e, b, 'toqueMortifero'), 'atacante ganhou toque mortífero');
});

// ---------- aventurar (701.49) ----------
prova('Bar the Gate', 'anula mágica de criatura ou planeswalker e aventura', () => {
  const e = cena({ campo: ilha(3), mao: [[0, 'Bar the Gate']] }); oponenteConjura(e, 'Grizzly Bears');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Bar the Gate'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); ok(e.jogs[0].masm, 'entrou numa masmorra');
});
prova('Fates\' Reversal', 'volta até uma criatura do cemitério à mão e aventura', () => {
  const e = cena({ campo: pantano(2) , mao: [[0, "Fates' Reversal"]] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, "Fates' Reversal"); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'voltou'); ok(e.jogs[0].masm, 'aventurou');
});
prova('Clattering Skeletons', 'ao morrer aventura', () => {
  const e = cena({ campo: [[0, 'Clattering Skeletons'], ...terrenos(1)], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Clattering Skeletons'));
  ok(!noCampo(e, 0).includes('Clattering Skeletons'), 'morreu'); ok(e.jogs[0].masm, 'aventurou');
});
prova('Shortcut Seeker', 'dano de combate em jogador: aventura', () => {
  const e = cena({ campo: [[0, 'Shortcut Seeker']] }); ataca(e, ['Shortcut Seeker']);
  igual(e.jogs[1].vida, 38); ok(e.jogs[0].masm, 'aventurou');
});
prova('Yuan-Ti Fang-Blade', 'toque mortífero; dano de combate em jogador: aventura', () => {
  const e = cena({ campo: [[0, 'Yuan-Ti Fang-Blade']] }); ok(M.temKw(e, objN(e, 0, 'Yuan-Ti Fang-Blade'), 'toqueMortifero'), 'toque');
  ataca(e, ['Yuan-Ti Fang-Blade']); ok(e.jogs[0].masm, 'aventurou');
});
prova('Secret Door', 'defensor; {4}{U}: aventura (feitiço)', () => {
  const e = cena({ campo: [[0, 'Secret Door'], ...ilha(5)], mao: [[0, 'Forest']] });
  ok(M.temKw(e, objN(e, 0, 'Secret Door'), 'defensor'), 'defensor');
  M.avancar(e); ativa(e, 'Secret Door'); resolveTudo(e); ok(e.jogs[0].masm, 'aventurou');
});
prova('Precipitous Drop', 'ao entrar aventura; encantada −2/−2', () => {
  const e = cena({ campo: pantano(3), mao: [[0, 'Precipitous Drop']] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Precipitous Drop'); resolveTudo(e, alvoN(e, 'Hill Giant'));
  const h = objN(e, 1, 'Hill Giant'); igual([M.poder(e, h), M.resistencia(e, h)], [1, 1]); ok(e.jogs[0].masm, 'aventurou');
});
prova('Acererak the Archlich', 'ao entrar (sem ter completado a Tumba): volta à mão e aventura', () => {
  const e = cena({ campo: pantano(3), mao: [[0, 'Acererak the Archlich']] });
  M.avancar(e); conj(e, 'Acererak the Archlich'); resolveTudo(e);
  ok(naZona(e, 0, 'mao').includes('Acererak the Archlich'), 'voltou à mão'); ok(e.jogs[0].masm, 'aventurou');
});
prova('Zombie Ogre', 'no seu final, se uma criatura morreu neste turno: aventura', () => {
  const e = cena({ campo: [[0, 'Zombie Ogre']] }); fimDoTurno(e); ok(!e.jogs[0].masm, 'sem morte não');
  const f = cena({ campo: [[0, 'Zombie Ogre'], ...terrenos(1), [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(f); conj(f, 'Lightning Bolt'); resolveTudo(f, alvoN(f, 'Grizzly Bears')); fimDoTurno(f); ok(f.jogs[0].masm, 'aventurou');
});

// ---------- veneno, infectar e proliferar ----------
prova('Blighted Agent', 'infectar: dano em jogador vira veneno; não pode ser bloqueada', () => {
  const e = cena({ campo: [[0, 'Blighted Agent'], [1, 'Grizzly Bears']] }); const a = objN(e, 0, 'Blighted Agent');
  ate(e, 'atacar'); atacaCom(e, a); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.atk === a.id), 'ofereceu bloquear'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual([e.jogs[1].vida, e.jogs[1].veneno], [40, 1]);
});
prova('Contagious Nim', 'infectar: dano em criatura vira marcador −1/−1', () => {
  const e = cena({ campo: [[0, 'Contagious Nim'], [1, 'Hill Giant']] }); const n = objN(e, 0, 'Contagious Nim'), h = objN(e, 1, 'Hill Giant');
  ate(e, 'atacar'); atacaCom(e, n); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === h.id) : -1);
  igual([h.marc['-1/-1'], h.dano], [2, 0]);
});
prova('Blightbelly Rat', 'tóxico 1; ao morrer prolifera', () => {
  const e = cena({ campo: [[0, 'Blightbelly Rat']] }); ataca(e, ['Blightbelly Rat']);
  igual([e.jogs[1].vida, e.jogs[1].veneno], [38, 1]);
  const f = cena({ campo: [[0, 'Blightbelly Rat'], ...terrenos(1)], mao: [[0, 'Lightning Bolt']] }); f.jogs[1].veneno = 3;
  M.avancar(f); conj(f, 'Lightning Bolt'); resolveTudo(f, alvoN(f, 'Blightbelly Rat'));
  igual(f.jogs[1].veneno, 4, 'proliferou o veneno');
});
prova('Prologue to Phyresis', 'cada oponente ganha 1 veneno; compra 1', () => {
  const e = cena({ jogs: 3, campo: ilha(2), mao: [[0, 'Prologue to Phyresis']] });
  M.avancar(e); conj(e, 'Prologue to Phyresis'); resolveTudo(e);
  igual([e.jogs[1].veneno, e.jogs[2].veneno, e.jogs[0].veneno || 0], [1, 1, 0]); igual(mao(e), 1);
});
prova('Contentious Plan', 'prolifera e compra 1', () => {
  const e = cena({ campo: [...ilha(2), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Contentious Plan']] }); e.jogs[1].veneno = 2;
  M.avancar(e); conj(e, 'Contentious Plan'); resolveTudo(e);
  igual([objN(e, 0, 'Grizzly Bears').marc['+1/+1'], e.jogs[1].veneno, mao(e)], [2, 3, 1]);
});
prova('Steady Progress', 'prolifera e compra 1', () => {
  const e = cena({ campo: ilha(3), mao: [[0, 'Steady Progress']] }); e.jogs[1].veneno = 5;
  M.avancar(e); conj(e, 'Steady Progress'); resolveTudo(e); igual([e.jogs[1].veneno, mao(e)], [6, 1]);
});
prova('Flux Channeler', 'conjurar mágica não-criatura: prolifera', () => {
  const e = cena({ campo: [[0, 'Flux Channeler'], ...ilha(2)], mao: [[0, 'Contentious Plan']] }); e.jogs[1].veneno = 1;
  M.avancar(e); conj(e, 'Contentious Plan'); resolveTudo(e); igual(e.jogs[1].veneno, 3, 'Channeler + Plan');
});
prova('Thrummingbird', 'dano de combate em jogador: prolifera', () => {
  const e = cena({ campo: [[0, 'Thrummingbird']] }); e.jogs[1].veneno = 4; ataca(e, ['Thrummingbird']); igual(e.jogs[1].veneno, 5);
});
prova('Karn\'s Bastion', '{T}: {C}; {4}, {T}: prolifera', () => {
  const e = cena({ campo: [[0, "Karn's Bastion"], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Forest']] }); e.jogs[1].veneno = 1;
  M.avancar(e); ativa(e, "Karn's Bastion", e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === "Karn's Bastion").length - 1); resolveTudo(e);
  igual(e.jogs[1].veneno, 2);
});
prova('Snake Cult Initiation', 'encantada tem venenoso 3', () => {
  const e = cena({ campo: [...pantano(4), [0, 'Grizzly Bears']], mao: [[0, 'Snake Cult Initiation']] });
  M.avancar(e); conj(e, 'Snake Cult Initiation'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ataca(e, ['Grizzly Bears']); igual([e.jogs[1].vida, e.jogs[1].veneno], [38, 3]);
});
prova('Voidwing Hybrid', 'voar, tóxico 1; quando você prolifera, volta do cemitério para a mão', () => {
  const e = cena({ campo: ilha(2), mao: [[0, 'Contentious Plan']] }); e.por(0, 'Voidwing Hybrid', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Contentious Plan'); resolveTudo(e, sim);
  ok(naZona(e, 0, 'mao').includes('Voidwing Hybrid'), 'voltou');
});

// ---------- o resto ----------
prova('Dark Ritual', 'adiciona {B}{B}{B}', () => {
  const e = cena({ campo: pantano(1), mao: [[0, 'Dark Ritual'], [0, 'Forest']] });
  M.avancar(e); conj(e, 'Dark Ritual'); resolveTudo(e); igual(e.jogs[0].reserva.B, 3);
});
prova('Cremate', 'exila carta alvo de um cemitério; compra 1', () => {
  const e = cena({ campo: pantano(1), mao: [[0, 'Cremate']] }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Cremate'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']); igual(mao(e), 1);
});
prova('Feed the Serpent', 'exila criatura ou planeswalker alvo', () => {
  const e = cena({ campo: pantano(4), mao: [[0, 'Feed the Serpent']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Feed the Serpent'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']);
});
prova('Essence Scatter', 'anula mágica de criatura', () => {
  const e = cena({ campo: ilha(2), mao: [[0, 'Essence Scatter']] }); oponenteConjura(e, 'Grizzly Bears');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Essence Scatter'); resolveTudo(e);
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']);
});
prova('Dire Fleet Ravager', 'ameaça, toque mortífero; ao entrar cada jogador perde um terço da vida (arredonda para cima)', () => {
  const e = cena({ campo: pantano(5), mao: [[0, 'Dire Fleet Ravager']] }); e.jogs[1].vida = 10;
  M.avancar(e); conj(e, 'Dire Fleet Ravager'); resolveTudo(e);
  igual([e.jogs[0].vida, e.jogs[1].vida], [26, 6]);
});
prova('Dogged Pursuit', 'no seu final: cada oponente perde 1 e você ganha 1', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Dogged Pursuit']] }); fimDoTurno(e);
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [41, 39, 39]);
});
prova('Demonic Gifts', 'criatura alvo +2/+0 e, se morrer, volta ao campo', () => {
  const e = cena({ campo: [...pantano(2), ...terrenos(1), [0, 'Grizzly Bears']], mao: [[0, 'Demonic Gifts'], [0, 'Lightning Bolt']] });
  const b = objN(e, 0, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Demonic Gifts'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(M.poder(e, b), 4);
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'voltou ao campo'); igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 2, 'objeto novo sem o +2');
});
prova('Professor\'s Warning', 'modo: +1/+1 na criatura alvo, ou indestrutível até o fim do turno', () => {
  const e = cena({ campo: [...pantano(1), [0, 'Grizzly Bears']], mao: [[0, "Professor's Warning"]] });
  M.avancar(e); conj(e, "Professor's Warning"); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), (p: any) => p.tipo === 'modo' ? 0 : -1));
  const b = objN(e, 0, 'Grizzly Bears'); ok(b.marc['+1/+1'] === 1 || M.temKw(e, b, 'indestrutivel'), 'um dos dois');
});
prova('Omen of the Dead', 'lampejo; ao entrar volta criatura alvo do cemitério à mão', () => {
  const e = cena({ campo: pantano(1), mao: [[0, 'Omen of the Dead']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Omen of the Dead'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'voltou');
});
prova('March of the Drowned', 'volta criatura alvo do seu cemitério à mão', () => {
  const e = cena({ campo: pantano(1), mao: [[0, 'March of the Drowned']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'March of the Drowned'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), (p: any) => p.tipo === 'modo' ? 0 : -1));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'voltou');
});
prova('Nimraiser Paladin', 'tóxico 2; ao entrar volta criatura de VM ≤ 3 do cemitério à mão', () => {
  const e = cena({ campo: pantano(5), mao: [[0, 'Nimraiser Paladin']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Nimraiser Paladin'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'voltou');
});
prova('Vat Emergence', 'põe criatura alvo de um cemitério no campo sob seu controle; prolifera', () => {
  const e = cena({ campo: pantano(5), mao: [[0, 'Vat Emergence']] }); e.por(1, 'Hill Giant', { zona: 'cemiterio' }); e.jogs[1].veneno = 1;
  M.avancar(e); conj(e, 'Vat Emergence'); resolveTudo(e, alvoN(e, 'Hill Giant'));
  ok(noCampo(e, 0).includes('Hill Giant'), 'roubou do cemitério'); igual(e.jogs[1].veneno, 2);
});
prova('Vivisurgeon\'s Insight', 'compra 3 e prolifera', () => {
  const e = cena({ campo: ilha(5), mao: [[0, "Vivisurgeon's Insight"]] }); e.jogs[1].veneno = 1;
  M.avancar(e); conj(e, "Vivisurgeon's Insight"); resolveTudo(e); igual([mao(e), e.jogs[1].veneno], [3, 2]);
});
prova('Soulknife Spy', 'dano de combate em jogador: compra 1', () => {
  const e = cena({ campo: [[0, 'Soulknife Spy']] }); ataca(e, ['Soulknife Spy']); igual(mao(e), 1);
});
prova('Zhentarim Bandit', 'ao atacar pode pagar 1 de vida: Tesouro', () => {
  const e = cena({ campo: [[0, 'Zhentarim Bandit']] }); ataca(e, ['Zhentarim Bandit'], sim);
  igual(e.jogs[0].vida, 39); igual(fichas(e, /^Treasure/), 1);
});
prova('Slip Through Space', 'criatura alvo não pode ser bloqueada; compra 1', () => {
  const e = cena({ campo: [...ilha(1), [0, 'Grizzly Bears']], mao: [[0, 'Slip Through Space']] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Slip Through Space'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mao(e), 1);
  const b = objN(e, 0, 'Grizzly Bears'); ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.atk === b.id), 'ofereceu bloquear'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(e.jogs[1].vida, 38);
});
prova('Rogue\'s Passage', '{4}, {T}: criatura alvo não pode ser bloqueada', () => {
  const e = cena({ campo: [[0, "Rogue's Passage"], ...terrenos(4, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] }); e.por(1, 'Hill Giant');
  M.avancar(e); ativa(e, "Rogue's Passage", e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === "Rogue's Passage").length - 1); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.atk === b.id), 'ofereceu bloquear'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(e.jogs[1].vida, 38);
});
prova('Terramorphic Expanse', '{T}, sacrifica: busca terreno básico e põe virado', () => {
  const e = cena({ campo: [[0, 'Terramorphic Expanse']], mao: [[0, 'Forest']] }); e.jogs[0].zonas.grimorio.push(e.por(0, 'Swamp', { zona: 'grimorio' }).id); e.jogs[0].zonas.grimorio.pop();
  M.avancar(e); ativa(e, 'Terramorphic Expanse'); resolveTudo(e);
  const t = e.campo.map((id: number) => e.objs[id]); igual(t.length, 1); ok(t[0].n !== 'Terramorphic Expanse' && t[0].virada, 'básico virado: ' + t[0].n);
});
prova('Plague Myr', 'infectar; {T}: {C}', () => {
  const e = cena({ campo: [[0, 'Plague Myr']], mao: [[0, 'Forest']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === 'Plague Myr'); igual(e.jogs[0].reserva.C, 1);
});
prova('Prosperous Thief', 'Ninja ou Ladino seu causa dano de combate a jogador: Tesouro', () => {
  const e = cena({ campo: [[0, 'Prosperous Thief'], [0, 'Soulknife Spy']] }); ataca(e, ['Soulknife Spy']);
  igual(fichas(e, /^Treasure/), 1);
});
prova('Corpse Cur', 'ao entrar pode voltar criatura com infectar do cemitério à mão', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, 'Corpse Cur']] }); e.por(0, 'Contagious Nim', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Corpse Cur'); resolveTudo(e, ou(sim, alvoN(e, 'Contagious Nim')));
  ok(naZona(e, 0, 'mao').includes('Contagious Nim'), 'voltou o Nim');
});
prova('Necropede', 'infectar; ao morrer pode pôr −1/−1 em criatura alvo', () => {
  const e = cena({ campo: [[0, 'Necropede'], ...terrenos(1)], mao: [[0, 'Lightning Bolt']] }); e.por(1, 'Grizzly Bears');
  M.avancar(e); let n = 0;
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  resolveTudo(e, ou(sim, (p: any) => p.tipo === 'alvo' ? (n++ === 0 ? alvoN(e, 'Necropede')(p) : alvoN(e, 'Grizzly Bears', 1)(p)) : -1));
  igual(objN(e, 1, 'Grizzly Bears').marc['-1/-1'], 1);
});
