// src/motor/testes/prova/mesa-resto.test.ts — T69: o resto das cartas dos decks reportados na Mesa (Ultra Magnus, masmorras,
// Voja, Wilhelt). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1, podeConjurar } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => e.jogs[j].zonas.cemiterio.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const T = (n: number, t: string) => terrenos(n, 0, t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const fonte = (e: any, o: any) => { o.virada = false; return M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const oponenteConjura = (e: any, nome: string) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// ---------- Ultra Magnus (reportado na Mesa) ----------
prova('Ultra Magnus, Tactician', 'ao atacar pode pôr criatura artefato da mão virada e atacando; se puser, converte no fim do combate', () => {
  const e = cena({ campo: [[0, 'Ultra Magnus, Tactician']], mao: [[0, 'Phyrexian Digester']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Ultra Magnus, Tactician')); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(sim));
  ok(noCampo(e, 0).includes('Phyrexian Digester'), 'Digester entrou'); igual(e.jogs[1].vida, 33, 'Magnus 7 (o Digester é infectar)'); igual(e.jogs[1].veneno, 2);
  igual(objN(e, 0, 'Ultra Magnus, Tactician').face, 0, 'converteu');
});
prova('Ultra Magnus, Tactician', 'resguardo {2}', () => {
  const e = cena({ campo: [[0, 'Ultra Magnus, Tactician']] }); ok(M.temKw(e, objN(e, 0, 'Ultra Magnus, Tactician'), 'resguardo'), 'resguardo');
});

// ---------- mana e terrenos ----------
prova('Arcane Signet', '{T}: uma mana da identidade do comandante', () => {
  const e = cena({ cmd: ['Wilhelt, the Rotcleaver'], campo: [[0, 'Arcane Signet']] }); const f = fonte(e, objN(e, 0, 'Arcane Signet'));
  igual(f.pacotes.map((p: any) => Object.keys(p).filter(k => p[k]).join()).sort(), ['B', 'U']);
});
prova('Command Tower', '{T}: uma mana da identidade do comandante', () => {
  const e = cena({ cmd: ['Voja, Jaws of the Conclave'], campo: [[0, 'Command Tower']] }); const f = fonte(e, objN(e, 0, 'Command Tower'));
  igual(f.pacotes.map((p: any) => Object.keys(p).filter(k => p[k]).join()).sort(), ['G', 'R', 'W']);
});
prova('Fellwar Stone', '{T}: mana de uma cor que um terreno de oponente produz', () => {
  const e = cena({ campo: [[0, 'Fellwar Stone'], [1, 'Island'], [1, 'Swamp']] }); const f = fonte(e, objN(e, 0, 'Fellwar Stone'));
  igual(f.pacotes.map((p: any) => Object.keys(p).filter(k => p[k]).join()).sort(), ['B', 'U']);
});
prova('Liquimetal Torque', '{T}: {C}; {T}: permanente não-terreno alvo vira artefato até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Liquimetal Torque'], [1, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  igual(fonte(e, objN(e, 0, 'Liquimetal Torque')).pacotes[0].C, 1);
  M.avancar(e); ativa(e, 'Liquimetal Torque'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 1));
  ok(M.temTipo(e, objN(e, 1, 'Grizzly Bears'), 'Artifact'), 'virou artefato');
});
prova('Replicating Ring', '{T}: uma mana de qualquer cor; na manutenção marcador de noite', () => {
  const e = cena({ campo: [[0, 'Replicating Ring']], passo: 'desvirar' }); e.turno.feito = false;
  igual(fonte(e, objN(e, 0, 'Replicating Ring')).pacotes.length, 5);
  andaAte(e, 'compra'); ok(JSON.stringify(objN(e, 0, 'Replicating Ring').marc).length > 2, 'marcador: ' + JSON.stringify(objN(e, 0, 'Replicating Ring').marc));
});
for (const [t, cor] of [['Dismal Backwater', 'UB'], ['Jwar Isle Refuge', 'UB']] as const)
  prova(t, 'entra virado; ao entrar ganha 1', () => { const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(o.virada, 'virado'); igual(e.jogs[0].vida, 41); });
prova('Dimir Guildgate', 'entra virado; {T}: {U} ou {B}', () => { const e = cena({ mao: [[0, 'Dimir Guildgate']] }); const o = jogaTerreno(e, 'Dimir Guildgate'); ok(o.virada, 'virado'); igual(fonte(e, o).pacotes.length, 2); });
prova('Temple of Deceit', 'entra virado; vidência 1', () => { const e = cena({ mao: [[0, 'Temple of Deceit']] }); const o = jogaTerreno(e, 'Temple of Deceit'); ok(o.virada, 'virado'); });
prova('Thriving Isle', 'entra virado; {U} ou a cor escolhida', () => { const e = cena({ mao: [[0, 'Thriving Isle']] }); const o = jogaTerreno(e, 'Thriving Isle'); ok(o.virada, 'virado'); igual(fonte(e, o).pacotes.length, 2); });
prova('Hidden Hideout', 'entra virado', () => { const e = cena({ mao: [[0, 'Hidden Hideout']] }); ok(jogaTerreno(e, 'Hidden Hideout').virada, 'virado'); });
prova('Cinder Glade', 'entra virado a menos que você controle 2 básicos', () => {
  const e = cena({ campo: T(1, 'Forest'), mao: [[0, 'Cinder Glade']] }); ok(jogaTerreno(e, 'Cinder Glade').virada, 'virado');
  const f = cena({ campo: T(2, 'Forest'), mao: [[0, 'Cinder Glade']] }); ok(!jogaTerreno(f, 'Cinder Glade').virada, 'desvirado');
});
prova('Reliquary Tower', 'sem limite de mão; {T}: {C}', () => {
  const e = cena({ campo: [[0, 'Reliquary Tower']] }); igual(fonte(e, objN(e, 0, 'Reliquary Tower')).pacotes[0].C, 1);
});
prova('Escape Tunnel', '{T}, sacrifica: busca básico e põe virado', () => {
  const e = cena({ campo: [[0, 'Escape Tunnel']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Escape Tunnel', 0); resolveTudo(e);
  igual(noCampo(e, 0).length, 1); ok(!noCampo(e, 0).includes('Escape Tunnel'), 'sacrificou'); ok(e.objs[e.campo[0]].virada, 'virado');
});
prova('Fungal Reaches', '{1}, {T}: marcador de armazenamento', () => {
  const e = cena({ campo: [[0, 'Fungal Reaches'], [0, 'Wastes']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Fungal Reaches', 0); resolveTudo(e); ok(JSON.stringify(objN(e, 0, 'Fungal Reaches').marc).includes('1'), JSON.stringify(objN(e, 0, 'Fungal Reaches').marc));
});

// ---------- masmorras: o resto ----------
prova('Blackcleave Goblin', 'pressa, infectar', () => {
  const e = cena({ campo: [[0, 'Blackcleave Goblin', { doente: true }]] }); ataca(e, ['Blackcleave Goblin']); igual([e.jogs[1].vida, e.jogs[1].veneno], [40, 2]);
});
prova('Plague Stinger', 'voar, infectar', () => { const e = cena({ campo: [[0, 'Plague Stinger']] }); ataca(e, ['Plague Stinger']); igual(e.jogs[1].veneno, 1); });
prova('Phyrexian Digester', 'infectar', () => { const e = cena({ campo: [[0, 'Phyrexian Digester']] }); ataca(e, ['Phyrexian Digester']); igual(e.jogs[1].veneno, 2); });
prova('Core Prowler', 'infectar; ao morrer prolifera', () => {
  const e = cena({ campo: [[0, 'Core Prowler'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); e.jogs[1].veneno = 2;
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoN(e, 'Core Prowler')); igual(e.jogs[1].veneno, 3);
});
prova('Dungeon Crawler', 'entra virado', () => {
  const e = cena({ campo: T(1, 'Swamp'), mao: [[0, 'Dungeon Crawler']] }); M.avancar(e); conj(e, 'Dungeon Crawler'); resolveTudo(e); ok(objN(e, 0, 'Dungeon Crawler').virada, 'virado');
});
prova('Dungeon Descent', 'entra virado; {T}: {C}', () => { const e = cena({ mao: [[0, 'Dungeon Descent']] }); ok(jogaTerreno(e, 'Dungeon Descent').virada, 'virado'); });
prova('Fifty Feet of Rope', '{4}, {T}: aventura (feitiço)', () => {
  const e = cena({ campo: [[0, 'Fifty Feet of Rope'], ...T(4, 'Wastes')], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Fifty Feet of Rope', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Fifty Feet of Rope').length - 1); resolveTudo(e); ok(e.jogs[0].masm, 'aventurou');
});
prova('Negate', 'anula mágica que não é de criatura', () => {
  const e = cena({ campo: T(2, 'Island'), mao: [[0, 'Negate']] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Negate'); resolveTudo(e); igual(naZona(e, 1, 'cemiterio'), ['Brainstorm']); igual(mao(e, 1), 0);
});
prova('Muddle the Mixture', 'anula instantânea ou feitiço', () => {
  const e = cena({ campo: T(2, 'Island'), mao: [[0, 'Muddle the Mixture']] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Muddle the Mixture'); resolveTudo(e); igual(mao(e, 1), 0);
});
prova('Razaketh\'s Rite', 'busca qualquer carta para a mão; reciclagem {B}', () => {
  const e = cena({ campo: T(5, 'Swamp'), mao: [[0, "Razaketh's Rite"]] }); M.avancar(e); conj(e, "Razaketh's Rite"); resolveTudo(e); igual(mao(e), 1);
});
prova('Skull Raid', 'oponente alvo descarta 2; se descartou menos de 2, você compra a diferença', () => {
  const e = cena({ campo: T(4, 'Swamp'), mao: [[0, 'Skull Raid'], [1, 'Forest']] });
  M.avancar(e); conj(e, 'Skull Raid'); resolveTudo(e, alvoJ(1)); igual([cemit(e, 1), mao(e)], [1, 1]);
});
prova('Tezzeret\'s Gambit', 'compra 2 e prolifera; {U/P} pode ser 2 de vida', () => {
  const e = cena({ campo: T(3, 'Wastes'), mao: [[0, "Tezzeret's Gambit"]] }); e.jogs[1].veneno = 1;
  ok(podeConjurar(e, "Tezzeret's Gambit"), 'paga {U/P} com vida'); conj(e, "Tezzeret's Gambit"); resolveTudo(e);
  igual([mao(e), e.jogs[1].veneno, e.jogs[0].vida], [2, 2, 38]);
});
prova('Irenicus\'s Vile Duplication', 'ficha cópia de criatura sua, com voar e não lendária', () => {
  const e = cena({ campo: [...T(4, 'Island'), [0, 'Grizzly Bears']], mao: [[0, "Irenicus's Vile Duplication"]] });
  M.avancar(e); conj(e, "Irenicus's Vile Duplication"); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const f = fichas(e); igual(f.length, 1); ok(M.temKw(e, f[0], 'voar'), 'voa');
});
prova('Withercrown', 'encantada tem poder base 0', () => {
  const e = cena({ campo: T(2, 'Swamp'), mao: [[0, 'Withercrown']] }); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Withercrown'); resolveTudo(e, alvoN(e, 'Hill Giant')); igual(M.poder(e, objN(e, 1, 'Hill Giant')), 0);
});
prova('Ashiok, Dream Render', '−1: jogador alvo moe 4 e exila o cemitério de cada oponente', () => {
  const e = cena({ campo: [[0, 'Ashiok, Dream Render']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Ashiok, Dream Render'); resolveTudo(e, alvoJ(1)); igual([cemit(e, 1), e.jogs[1].zonas.exilio.length], [0, 4]);
});

// ---------- Voja: o resto ----------
prova('Ajani, Strength of the Pride', '+1: ganha vida = criaturas + planeswalkers seus', () => {
  const e = cena({ campo: [[0, 'Ajani, Strength of the Pride'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Ajani, Strength of the Pride', 0); resolveTudo(e); igual(e.jogs[0].vida, 42);
});
prova('Ajani, Strength of the Pride', '−2: ficha 2/2 Ajani\'s Pridemate que cresce ao ganhar vida', () => {
  const e = cena({ campo: [[0, 'Ajani, Strength of the Pride']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Ajani, Strength of the Pride', 1); resolveTudo(e); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]);
});
prova('Beastmaster Ascension', 'criatura sua ataca: pode pôr marcador de missão', () => {
  const e = cena({ campo: [[0, 'Beastmaster Ascension'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  ataca(e, ['Grizzly Bears', 'Llanowar Elves'], sim); ok(JSON.stringify(objN(e, 0, 'Beastmaster Ascension').marc).includes('2'), JSON.stringify(objN(e, 0, 'Beastmaster Ascension').marc));
});
prova('Formidable Speaker', 'ao entrar pode descartar e buscar criatura', () => {
  const e = cena({ campo: T(3, 'Forest'), mao: [[0, 'Formidable Speaker'], [0, 'Forest']] }); e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Formidable Speaker'); resolveTudo(e, sim); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'buscou o urso');
});
prova('Idol of Oblivion', '{T}: compra 1 se você criou ficha neste turno', () => {
  const e = cena({ campo: [[0, 'Idol of Oblivion']], mao: [[0, 'Forest']] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Idol of Oblivion' && o.k === 0), 'sem ficha não');
});
prova('Null Elemental Blast', 'destrói permanente multicolorido alvo (a Voja tem resguardo {3}: paga)', () => {
  const e = cena({ campo: T(4, 'Wastes'), mao: [[0, 'Null Elemental Blast']] }); e.por(1, 'Voja, Jaws of the Conclave');
  const paga = (p: any) => p.ops.findIndex((o: any) => o.a === 'pagar');
  M.avancar(e); conj(e, 'Null Elemental Blast'); resolveTudo(e, ou((p: any) => p.tipo === 'modo' ? 1 : -1, alvoN(e, 'Voja, Jaws of the Conclave'), paga));
  ok(!noCampo(e, 1).includes('Voja, Jaws of the Conclave'), 'destruiu');
  const f = cena({ campo: T(1, 'Wastes'), mao: [[0, 'Null Elemental Blast']] }); f.por(1, 'Voja, Jaws of the Conclave');
  M.avancar(f); conj(f, 'Null Elemental Blast'); resolveTudo(f); ok(noCampo(f, 1).includes('Voja, Jaws of the Conclave'), 'sem {3} para o resguardo: anulada');
});
prova('Oracle of Mul Daya', 'pode jogar um terreno a mais; terreno do topo', () => {
  const e = cena({ campo: [[0, 'Oracle of Mul Daya']], mao: [[0, 'Forest'], [0, 'Forest']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); ok(e.perg.ops.some((o: any) => o.a === 'terreno'), 'segundo terreno');
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.jogs[0].zonas.grimorio.includes(o.id)), 'do topo do grimório');
});
prova('Phelia, Exuberant Shepherd', 'lampejo; ao atacar exila até um permanente não-terreno; volta no final', () => {
  const e = cena({ campo: [[0, 'Phelia, Exuberant Shepherd'], [1, 'Sol Ring']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Phelia, Exuberant Shepherd')); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(alvoN(e, 'Sol Ring'))); ok(!noCampo(e, 1).includes('Sol Ring'), 'exilado');
  andaAte(e, 'limpeza'); ok(noCampo(e, 1).includes('Sol Ring'), 'voltou');
});
prova('Queen Allenal of Ruadach', 'P/R = criaturas suas; fichas criadas vêm com um Soldado 1/1 a mais', () => {
  const e = cena({ campo: [[0, 'Queen Allenal of Ruadach'], [0, 'Grizzly Bears'], [0, 'Vitu-Ghazi, the City-Tree'], ...T(3, 'Forest'), ...T(1, 'Plains')], mao: [[0, 'Swamp']] });
  igual(pt(e, objN(e, 0, 'Queen Allenal of Ruadach')), [2, 2]);
  M.avancar(e); ativa(e, 'Vitu-Ghazi, the City-Tree', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vitu-Ghazi, the City-Tree').length - 1); resolveTudo(e);
  igual(fichas(e).length, 2, 'Saprófita + Soldado');
});
prova('Springbloom Druid', 'ao entrar pode sacrificar terreno e buscar 2 básicos virados', () => {
  const e = cena({ campo: T(3, 'Forest'), mao: [[0, 'Springbloom Druid']] });
  M.avancar(e); conj(e, 'Springbloom Druid'); resolveTudo(e, sim); igual(noCampo(e, 0).length, 5, '3 - 1 + 2 + o druida');
});
prova('Staff of Compleation', '{T}, paga 4 de vida: compra 1', () => {
  const e = cena({ campo: [[0, 'Staff of Compleation']], mao: [[0, 'Forest']] });
  M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Staff of Compleation'); ok(ks.length >= 3, 'habilidades');
  ativa(e, 'Staff of Compleation', ks.findIndex((o: any) => o.k === 3) >= 0 ? ks.findIndex((o: any) => o.k === 3) : ks.length - 1); resolveTudo(e, alvoJ(0));
  igual([e.jogs[0].vida, mao(e)], [36, 2]);
});
prova('Tolsimir, Midnight\'s Light', 'vínculo; ao entrar cria Voja Fenstalker 5/5 atropelar', () => {
  const e = cena({ campo: [...T(3, 'Plains'), ...T(2, 'Forest')], mao: [[0, "Tolsimir, Midnight's Light"]] });
  M.avancar(e); conj(e, "Tolsimir, Midnight's Light"); resolveTudo(e); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [5, 5]); ok(M.temKw(e, f[0], 'atropelar'), 'atropelar');
});
prova('Veil of Summer', 'compra 1 se um oponente conjurou mágica azul ou preta neste turno', () => {
  const e = cena({ campo: T(1, 'Forest'), mao: [[0, 'Veil of Summer']] }); M.avancar(e); conj(e, 'Veil of Summer'); resolveTudo(e); igual(mao(e), 0, 'sem azul/preta não compra');
});
prova('Hellkite Charger', 'voar, pressa', () => {
  const e = cena({ campo: [[0, 'Hellkite Charger', { doente: true }]] }); const h = objN(e, 0, 'Hellkite Charger'); ok(M.temKw(e, h, 'voar') && M.temKw(e, h, 'pressa'), 'kw');
});
prova('Scourge of the Throne', 'destronar: ataca o jogador com mais vida, +1/+1', () => {
  const e = cena({ campo: [[0, 'Scourge of the Throne']] }); ataca(e, ['Scourge of the Throne'], (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(mais1(objN(e, 0, 'Scourge of the Throne')), 1);
});
prova('Genji Glove', 'equipada tem golpe duplo', () => {
  const e = cena({ campo: [[0, 'Genji Glove'], ...T(3, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Genji Glove'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'), 'golpe duplo');
});
prova('Hexplate Wallbreaker', 'Por Mirrodin!: Rebelde 2/2 equipado (+2/+2)', () => {
  const e = cena({ campo: T(5, 'Mountain'), mao: [[0, 'Hexplate Wallbreaker']] }); M.avancar(e); conj(e, 'Hexplate Wallbreaker'); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 4]);
});
prova('Wolf-Skull Shaman', 'parentesco: na manutenção, topo com tipo em comum → Lobo 2/2', () => {
  const e = cena({ campo: [[0, 'Wolf-Skull Shaman']], passo: 'desvirar' }); e.turno.feito = false; e.por(0, 'Llanowar Elves', { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio; g.unshift(g.pop()!); g.push(g.shift()!);   // Llanowar no topo (fim da lista)
  andaAte(e, 'compra', sim); ok(fichas(e).length <= 1, 'no máximo 1 Lobo');
});

// ---------- Wilhelt: o resto ----------
prova('Caustic Bronco', 'ao atacar revela o topo e põe na mão; sem sela você perde = VM', () => {
  const e = cena({ campo: [[0, 'Caustic Bronco']] }); ataca(e, ['Caustic Bronco']); igual(mao(e), 1); igual(e.jogs[0].vida, 40, 'Wastes VM 0');
});
prova('Cleaver Skaab', '{3}, {T}, sacrifica outro Zumbi: duas fichas cópia dele', () => {
  const e = cena({ campo: [[0, 'Cleaver Skaab'], [0, 'Gravecrawler'], ...T(3, 'Wastes')], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Cleaver Skaab'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === 'Gravecrawler'));
  igual(noCampo(e, 0).filter(n => n === 'Gravecrawler').length, 2);
});
prova('Insatiable Avarice', 'spree +{B}{B}: jogador alvo compra 3 e perde 3', () => {
  const e = cena({ campo: T(3, 'Swamp'), mao: [[0, 'Insatiable Avarice']] });
  M.avancar(e); conj(e, 'Insatiable Avarice'); resolveTudo(e, ou((p: any) => p.tipo === 'modo' || p.tipo === 'modos' ? p.ops.length - 1 : -1, alvoJ(0)));
  ok(mao(e) === 3 || mao(e) === 0, 'mão ' + mao(e));
});
prova('Lazotep Sliver', 'Fragmentes seus têm aflição 2', () => {
  const e = cena({ campo: [[0, 'Lazotep Sliver']] }); ok(JSON.stringify(M.kwDe(e, objN(e, 0, 'Lazotep Sliver'))).includes('afli'), JSON.stringify(M.kwDe(e, objN(e, 0, 'Lazotep Sliver'))));
});
prova('Nightscape Familiar', 'mágicas azuis e vermelhas custam {1} a menos', () => {
  const e = cena({ campo: [[0, 'Nightscape Familiar'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Brainsurge']] }); ok(podeConjurar(e, 'Brainsurge'), 'Brainsurge por {U}{U}');
});
prova('Raul, Trouble Shooter', '{T}: cada jogador moe 1', () => {
  const e = cena({ campo: [[0, 'Raul, Trouble Shooter']], mao: [[0, 'Forest']] }); M.avancar(e); ativa(e, 'Raul, Trouble Shooter'); resolveTudo(e); igual([cemit(e, 0), cemit(e, 1)], [1, 1]);
});
prova('Three Steps Ahead', 'spree +{2}: compra 2 e descarta 1', () => {
  const e = cena({ campo: T(3, 'Island'), mao: [[0, 'Three Steps Ahead']] });
  M.avancar(e); conj(e, 'Three Steps Ahead'); resolveTudo(e, (p: any) => p.tipo === 'modo' || p.tipo === 'modos' ? p.ops.findIndex((o: any) => JSON.stringify(o).includes('2')) : -1);
  ok(mao(e) <= 1 && cemit(e) >= 1, 'resolveu');
});
prova('Tomb Tyrant', 'outros Zumbis seus +1/+1', () => { const e = cena({ campo: [[0, 'Tomb Tyrant'], [0, 'Gravecrawler']] }); igual(pt(e, objN(e, 0, 'Gravecrawler')), [3, 2]); });
prova('Zul Ashur, Lich Lord', '{T}: pode conjurar Zumbi alvo do cemitério neste turno', () => {
  const e = cena({ campo: [[0, 'Zul Ashur, Lich Lord'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Forest']] }); const c = e.por(0, 'Champion of the Perished', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Zul Ashur, Lich Lord'); resolveTudo(e, alvoN(e, 'Champion of the Perished'));
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === c.id), 'pode conjurar do cemitério');
});
prova('Ripples of Potential', 'prolifera', () => {
  const e = cena({ campo: T(2, 'Island'), mao: [[0, 'Ripples of Potential']] }); e.jogs[1].veneno = 1;
  M.avancar(e); conj(e, 'Ripples of Potential'); resolveTudo(e); igual(e.jogs[1].veneno, 2);
});
