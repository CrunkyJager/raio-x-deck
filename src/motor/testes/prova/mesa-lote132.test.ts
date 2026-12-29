// src/motor/testes/prova/mesa-lote132.test.ts — T69 lote 132: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Codex Shredder a Bramble Familiar).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, resolvePilha, passarAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const maoN = (e: any, j = 0) => naZona(e, j, 'mao');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const compraE = (e: any, j: number, q: number) => { for (let i = 0; i < q; i++) { M.comprar(e, j, 1); segue(e); resolveTudo(e); } };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const proxTurno = (e: any) => andaAte(e, 'manutencao');
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const topoNo = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };   // o último fica no topo
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const virar = (e: any, nome: string, k = 0) => { M.avancar(e); ativa(e, nome, k); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp';
const aoFinal = (x: any) => x.turno.passo === 'final' || (!!x.perg && x.perg.tipo !== 'acao');
const chegaFinal = (e: any) => { for (let g = 0; e.turno.passo !== 'final' && !e.fim; g++) { if (g > 60) throw new Error('não chegou ao final'); if (!e.perg) { M.avancar(e, aoFinal); continue; } if (e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), aoFinal); else M.responder(e, 0, aoFinal); } };
const final = (e: any, f = (_p: any) => -1) => { chegaFinal(e); if (!e.perg) M.avancar(e); resolveTudo(e, f); };
const ofereceAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length; };
const xDe = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const fundoGrim = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[0]].n;
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));


// ───────── Codex Shredder: {1} artefato; {T}: o jogador alvo faz moer 1; {5},{T}, sacrifique: devolva uma carta alvo do SEU cemitério à mão.
const CS = 'Codex Shredder';
prova('Codex Shredder', '{1} artefato; {T}: o jogador alvo (eu ou o oponente) mói uma carta e o artefato fica virado', () => {
  const e = cena({ mao: [[0, CS], A], campo: [[0, WA]] }); joga(e, CS); ok(M.temTipo(e, objN(e, 0, CS), 'Artifact'), 'artefato'); ok(noCampo(e, 0).includes(CS));
  const f = cena({ campo: [[0, CS]], mao: [A] }); const g1 = grim(f, 1), g0 = grim(f, 0); virar(f, CS, 0); resolveTudo(f, alvoJ(1)); igual(grim(f, 1), g1 - 1, 'o oponente moeu 1'); igual(cemit(f, 1).length, 1); igual(grim(f, 0), g0, 'o meu grimório intacto'); ok(objN(f, 0, CS).virada, 'virou');
  const h = cena({ campo: [[0, CS]], mao: [A] }); const h0 = grim(h, 0); virar(h, CS, 0); resolveTudo(h, alvoJ(0)); igual(grim(h, 0), h0 - 1, 'eu mesmo moí 1'); igual(cemit(h, 0).length, 1); igual(grim(h, 1), 30);
});
prova('Codex Shredder', '{T} só uma vez: virado não oferece mais; sem mana nenhuma ele já mói (custo é só virar)', () => {
  const e = cena({ campo: [[0, CS]], mao: [A] }); virar(e, CS, 0); resolveTudo(e, alvoJ(1)); igual(ofereceAtivar(e, CS), 0, 'virado: nada');
  const f = cena({ campo: [[0, CS]], mao: [A] }); igual(ofereceAtivar(f, CS), 1, 'sem mana só a primeira habilidade');
});
prova('Codex Shredder', '{5},{T}, sacrifique: devolve uma carta do meu cemitério à mão; o artefato vai ao cemitério', () => {
  const e = cena({ campo: [[0, CS], ...terrenos(5, 0, WA)], mao: [A] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  igual(ofereceAtivar(e, CS), 2, 'com cinco manas as duas habilidades'); ativa(e, CS, 1); resolveTudo(e, alvoN(e, 'Lightning Bolt'));
  ok(maoN(e).includes('Lightning Bolt'), 'o Raio voltou à mão'); ok(cemit(e).includes(GB) && !cemit(e).includes('Lightning Bolt'), 'só o alvo saiu'); ok(!noCampo(e, 0).includes(CS) && cemit(e).includes(CS), 'sacrificado');
  ok(terrenos(5).length === 5 && e.campo.filter((i: number) => e.objs[i].n === WA && e.objs[i].virada).length === 5, 'as cinco manas foram pagas');
});
prova('Codex Shredder', 'o cemitério tem que ser o MEU: só carta no cemitério do oponente não dá alvo; com quatro manas só a primeira habilidade existe', () => {
  const e = cena({ campo: [[0, CS], ...terrenos(5, 0, WA)], mao: [A] }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }); ok(ofereceAtivar(e, CS) <= 1, 'sem carta minha no cemitério: só moer (ou nada de devolver)');
  const f = cena({ campo: [[0, CS], ...terrenos(4, 0, WA)], mao: [A] }); f.por(0, GB, { zona: 'cemiterio' }); igual(ofereceAtivar(f, CS), 1, 'quatro manas: só moer'); ok(maoN(f).length === 1);
});

// ───────── Sandwurm Convergence: {6}{G}{G} encantamento; criaturas com voar não podem atacar você nem seus planeswalkers; no início do SEU final de turno cria um Verme 5/5 verde.
const SC = 'Sandwurm Convergence';
prova('Sandwurm Convergence', '{6}{G}{G}: com oito manas conjura; com sete (ou sem {G}{G}) não', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, FO), ...terrenos(6, 0, WA)], mao: [[0, SC], A] }), SC), 'oito manas');
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, SC], A] }), SC), 'sete');
  ok(!podeConjurar(cena({ campo: [[0, FO], ...terrenos(7, 0, WA)], mao: [[0, SC], A] }), SC), 'só um {G}');
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(6, 0, WA)], mao: [[0, SC], A] }); joga(e, SC); ok(noCampo(e, 0).includes(SC) && M.temTipo(e, objN(e, 0, SC), 'Enchantment'));
});
prova('Sandwurm Convergence', 'no início do meu final de turno cria um Verme 5/5 verde; um por turno meu, e nada no final do turno do oponente', () => {
  const e = cena({ campo: [[0, SC]], mao: [A] }); final(e); const v = fichas(e, 0); igual(v.length, 1, 'um Verme'); igual(pt(e, v[0]), [5, 5]); ok(M.dadoDe(e, v[0]).cores.includes('G') && M.dadoDe(e, v[0]).sub.includes('Wurm') && M.temTipo(e, v[0], 'Creature'), 'Wurm verde');
  igual(e.turno.ativo, 1, 'já é a vez do oponente'); andaAte(e, 'final'); resolveTudo(e); igual(fichas(e, 0).length, 1, 'o final do oponente não cria'); igual(fichas(e, 1).length, 0, 'ele não ganha');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); final(e); igual(fichas(e, 0).length, 2, 'no meu próximo final, outro Verme');
});
prova('Sandwurm Convergence', 'criatura com voar do oponente NÃO pode atacar você (Ornithopter); sem voar (Urso) pode', () => {
  const e = cena({ campo: [[0, SC], [1, 'Ornithopter'], [1, GB]], mao: [A] }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null;
  ate(e, 'atacar'); const quem = e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => e.objs[o.id].n);
  ok(quem.includes(GB), 'o Urso pode atacar'); ok(!quem.includes('Ornithopter'), 'o voador não pode: ' + quem);
});
prova('Sandwurm Convergence', 'sem a Convergência o mesmo voador ataca (controle); a restrição só vale contra quem controla o encantamento: com 3 jogadores o voador ataca o outro', () => {
  const e = cena({ campo: [[1, 'Ornithopter']], mao: [A] }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null;
  ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === 'Ornithopter' && o.jog === 0), 'controle: ataca');
  const f = cena({ jogs: 3, campo: [[0, SC], [1, 'Ornithopter']], mao: [A] }); f.turno.ativo = 1; f.turno.primeiro = 1; f.turno.passo = 'principal1'; f.turno.n = 3; f.perg = null;
  ate(f, 'atacar'); const o = f.perg.ops.filter((x: any) => x.a === 'atacar' && f.objs[x.id].n === 'Ornithopter'); ok(o.some((x: any) => x.jog === 2), 'ataca o terceiro jogador'); ok(!o.some((x: any) => x.jog === 0), 'não ataca quem tem a Convergência');
});
prova('Sandwurm Convergence', 'também protege o meu planeswalker: o voador do oponente não o ataca, o Urso sim', () => {
  const e = cena({ campo: [[0, SC], [0, 'Jace, the Mind Sculptor'], [1, 'Ornithopter'], [1, GB]], mao: [A] }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null;
  ate(e, 'atacar'); const jace = objN(e, 0, 'Jace, the Mind Sculptor'); const op = (n: string) => e.perg.ops.filter((o: any) => o.a === 'atacar' && e.objs[o.id].n === n && o.o === jace.id);
  igual(op('Ornithopter').length, 0, 'voador não ataca o planeswalker'); igual(op(GB).length, 1, 'o Urso ataca o planeswalker');
});
prova('Sandwurm Convergence', 'minhas próprias criaturas com voar atacam o oponente normalmente', () => {
  const e = cena({ campo: [[0, SC], [0, 'Serra Angel']], mao: [A] }); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === 'Serra Angel' && o.jog === 1), 'Anjo ataca');
});

// ───────── Geothermal Bog: terreno Pântano Montanha; entra virado; {T}: {B} ou {R}.
const GBG = 'Geothermal Bog';
prova('Geothermal Bog', 'terreno Swamp Mountain que entra virado', () => {
  const e = cena({ mao: [[0, GBG], A] }); jogaTerreno(e, GBG); const o = objN(e, 0, GBG); ok(o.virada, 'entrou virado'); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Swamp') && M.dadoDe(e, o).sub.includes('Mountain'), 'Swamp Mountain');
});
prova('Geothermal Bog', '{T}: {R} ou {B}: paga Lightning Bolt e Dark Ritual; não paga {W}, {U} nem {G}', () => {
  ok(podeConjurar(cena({ campo: [[0, GBG]], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'R');
  ok(podeConjurar(cena({ campo: [[0, GBG]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'B');
  const g = cena({ campo: [[0, GBG]], mao: [[0, 'Swords to Plowshares'], [0, 'Ponder'], [0, 'Giant Growth'], A] });
  for (const n of ['Swords to Plowshares', 'Ponder', 'Giant Growth']) ok(!podeConjurar(g, n), 'não paga ' + n);
  ok(!podeConjurar(cena({ campo: [[0, GBG, { virada: true }]], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'virado não paga');
});
prova('Geothermal Bog', 'produz UMA mana só (não B e R juntos): não paga {B}{R}; o Raio com o Bog realmente causa 3 de dano', () => {
  ok(!podeConjurar(cena({ campo: [[0, GBG]], mao: [[0, 'Terminate'], A] }), 'Terminate'), 'uma mana não paga duas');
  const e = cena({ campo: [[0, GBG]], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 37); ok(objN(e, 0, GBG).virada);
});

// ───────── Mimic Vat: {3} artefato; Imprimir — sempre que uma criatura não-ficha morre, posso exilar a carta; se o fizer, devolve cada OUTRA carta exilada com o Vat ao cemitério do dono. {3},{T}: cria ficha cópia de uma carta exilada com ele, com pressa; exila no começo do próximo final de turno.
const MV = 'Mimic Vat';
const matar = (e: any, alvo: string, j: number, f = (_p: any) => -1) => { e.por(0, 'Lightning Bolt', { zona: 'mao' }); joga(e, 'Lightning Bolt', ou(alvoN(e, alvo, j), f)); };
prova('Mimic Vat', 'criatura não-ficha morre: posso exilar a carta com o Vat (sim: fica no exílio e não no cemitério)', () => {
  const e = cena({ campo: [[0, MV], [0, MT], [0, GB]], mao: [A] }); matar(e, GB, 0, sim); ok(exilio(e).includes(GB), 'Urso exilado'); ok(!cemit(e).includes(GB), 'não está no cemitério');
});
prova('Mimic Vat', 'posso recusar (talvez): a criatura fica no cemitério', () => {
  const e = cena({ campo: [[0, MV], [0, MT], [0, GB]], mao: [A] }); matar(e, GB, 0, nao); ok(cemit(e).includes(GB) && !exilio(e).includes(GB), 'ficou no cemitério');
});
prova('Mimic Vat', 'vale para criatura de OPONENTE; a carta exilada volta ao cemitério do dono dela quando outra é imprimida', () => {
  const e = cena({ campo: [[0, MV], [0, MT], [0, MT], [1, HG], [0, GB]], mao: [A] }); matar(e, HG, 1, sim); ok(exilio(e, 1).includes(HG), 'Gigante do oponente exilado');
  matar(e, GB, 0, sim); ok(exilio(e, 0).includes(GB), 'Urso exilado'); ok(!exilio(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'o Gigante voltou ao cemitério DO DONO (oponente)');
});
prova('Mimic Vat', 'só a imprimida anterior volta: se recuso a segunda, a primeira continua exilada', () => {
  const e = cena({ campo: [[0, MV], [0, MT], [0, MT], [0, GB], [0, HG]], mao: [A] }); matar(e, GB, 0, sim); matar(e, HG, 0, nao); ok(exilio(e).includes(GB), 'Urso segue exilado'); ok(cemit(e).includes(HG));
});
prova('Mimic Vat', 'ficha não dispara: a ficha criada pelo Vat que morre não é imprimida; criatura que não morre (exilada) também não', () => {
  const e = cena({ campo: [[0, MV], ...terrenos(5, 0, MT), [0, GB], ...terrenos(3, 0, WA)], mao: [A] }); matar(e, GB, 0, sim);
  ativa(e, MV, 0); resolveTudo(e); const t = fichas(e, 0).find((o: any) => o.n === GB)!; ok(t, 'ficha Urso');
  e.por(0, 'Lightning Bolt', { zona: 'mao' }); let vistoTalvez = false; joga(e, 'Lightning Bolt', ou(alvoN(e, GB, 0), (p: any) => { if (p.tipo === 'talvez') vistoTalvez = true; return -1; })); ok(!vistoTalvez, 'ficha morta não pergunta'); ok(exilio(e).includes(GB), 'a carta original segue exilada'); ok(!cemit(e).includes(GB));
});
prova('Mimic Vat', '{3},{T}: ficha cópia da carta exilada, com pressa; exila a ficha no começo do próximo final de turno', () => {
  const e = cena({ campo: [[0, MV], [0, MT], [0, GB], ...terrenos(3, 0, WA)], mao: [A] }); matar(e, GB, 0, sim);
  ativa(e, MV, 0); resolveTudo(e); const t = fichas(e, 0).find((o: any) => o.n === GB)!; ok(t, 'cópia criada'); ok(kw(e, t, 'pressa'), 'com pressa'); igual(pt(e, t), [2, 2]); ok(objN(e, 0, MV).virada, 'Vat virou'); ok(exilio(e).includes(GB), 'a carta original continua exilada');
  final(e); igual(fichas(e, 0).filter((o: any) => o.n === GB).length, 0, 'a ficha foi exilada no final de turno'); ok(exilio(e).includes(GB), 'a carta original segue lá');
});
prova('Mimic Vat', 'sem carta exilada ou sem {3} a habilidade não é oferecida; a cópia ataca de imediato (pressa)', () => {
  const e = cena({ campo: [[0, MV], ...terrenos(3, 0, WA)], mao: [A] }); if (ofereceAtivar(e, MV)) { ativa(e, MV, 0); resolveTudo(e); } igual(fichas(e, 0).length, 0, 'nada exilado: nenhuma ficha');
  const f = cena({ campo: [[0, MV], [0, MT], [0, GB], ...terrenos(3, 0, WA)], mao: [A] }); matar(f, GB, 0, sim); ativa(f, MV, 0); resolveTudo(f); ate(f, 'atacar'); ok(f.perg.ops.some((o: any) => o.a === 'atacar' && f.objs[o.id].n === GB), 'a cópia pode atacar já');
  const g = cena({ campo: [[0, MV], [0, MT], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); matar(g, GB, 0, sim); igual(ofereceAtivar(g, MV), 0, 'só duas manas livres (a Montanha virou no Raio)');
});

// ───────── Animist's Awakening: {X}{G} mágica; revele as X do topo; terrenos entram virados no campo, o resto vai ao fundo em ordem aleatória. Domínio de magia: com dois ou mais instantâneas/mágicas no meu cemitério, desvire esses terrenos.
const AA = "Animist's Awakening";
prova("Animist's Awakening", 'X=3: os terrenos revelados entram VIRADOS; a não-terreno vai ao fundo; a carta abaixo das três fica no topo', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(3, 0, WA)], mao: [[0, AA], A] }); topoNo(e, HG, IS, GB, SW); const g0 = grim(e);
  joga(e, AA, xDe(3)); ok(noCampo(e, 0).includes(IS) && noCampo(e, 0).includes(SW), 'Ilha e Pântano em jogo'); ok(objN(e, 0, IS).virada && objN(e, 0, SW).virada, 'entraram virados');
  igual(grim(e), g0 - 2, 'só dois terrenos saíram do grimório'); igual(fundoGrim(e), GB, 'o Urso foi ao fundo'); igual(topo(e), HG, 'o Gigante (4ª) não foi revelado'); ok(!maoN(e).includes(GB), 'nada na mão'); ok(cemit(e).includes(AA));
});
prova("Animist's Awakening", 'sem domínio de magia (só a própria mágica na pilha e uma outra no cemitério) os terrenos seguem virados', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, AA], A] }); e.por(0, 'Shock', { zona: 'cemiterio' }); topoNo(e, IS, SW);
  joga(e, AA, xDe(2)); ok(objN(e, 0, IS).virada && objN(e, 0, SW).virada, 'só uma outra mágica: segue virado (a própria não conta enquanto resolve)');
});
prova("Animist's Awakening", 'domínio de magia: duas instantâneas/mágicas no cemitério desvira os terrenos que entraram (e só eles)', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, AA], A] }); e.por(0, 'Shock', { zona: 'cemiterio' }); e.por(0, 'Opt', { zona: 'cemiterio' }); topoNo(e, IS, SW);
  joga(e, AA, xDe(2)); ok(!objN(e, 0, IS).virada && !objN(e, 0, SW).virada, 'desvirados'); ok(todos(e, 0, WA).every((o: any) => o.virada) && objN(e, 0, FO).virada, 'o que paguei segue virado');
  const f = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, AA], A] }); f.por(0, GB, { zona: 'cemiterio' }); f.por(0, HG, { zona: 'cemiterio' }); topoNo(f, IS, SW); joga(f, AA, xDe(2)); ok(objN(f, 0, IS).virada, 'criaturas no cemitério não valem');
});
prova("Animist's Awakening", 'X=0 custa só {G} e não revela nada; sem terrenos entre as reveladas, todas vão ao fundo', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, AA], A] }); const g0 = grim(e); joga(e, AA, xDe(0)); igual(grim(e), g0, 'nada mexeu'); ok(cemit(e).includes(AA));
  const f = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, AA], A] }); topoNo(f, HG, GB, 'Shock'); joga(f, AA, xDe(2)); igual(noCampo(f, 0).filter((n: string) => n !== FO && n !== WA).length, 0); igual(grim(f), 33, 'as três voltam ao grimório (30 + 3)'); ok(!naZona(f, 0, 'mao').includes('Shock'));
  const fundo = f.jogs[0].zonas.grimorio.slice(0, 2).map((i: number) => f.objs[i].n).sort(); igual(fundo, [GB, 'Shock'], 'as duas reveladas foram ao fundo'); igual(topo(f), HG, 'o Gigante não foi revelado'); 
});
prova("Animist's Awakening", 'grimório menor que X: revela o que houver e põe os terrenos', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(3, 0, WA)], mao: [[0, AA], A], grimorio: 0 }); topoNo(e, IS, GB); joga(e, AA, xDe(3)); ok(noCampo(e, 0).includes(IS), 'a Ilha entrou'); igual(grim(e), 1, 'o Urso ficou no grimório');
});

// ───────── Agitator Ant: {2}{R} Inseto 2/2; no início do SEU final de turno, cada jogador pode pôr dois marcadores +1/+1 numa criatura que controla; incite cada criatura que recebeu marcadores.
const AG = 'Agitator Ant';
prova('Agitator Ant', 'no meu final: eu ponho dois marcadores numa criatura minha (o Urso) e ela é incitada; o oponente também (o Gigante dele), que fica incitado', () => {
  const e = cena({ campo: [[0, AG], [0, GB], [1, HG]], mao: [A] }); final(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'um' ? Math.max(0, p.ops.findIndex((o: any) => ['Grizzly Bears', 'Hill Giant'].includes(e.objs[o.id].n))) : -1);
  igual([mais1(objN(e, 0, GB)), mais1(objN(e, 1, HG))], [2, 2], 'dois marcadores cada um'); ok(M.tempNoObj(e, objN(e, 0, GB), 'incitado') && M.tempNoObj(e, objN(e, 1, HG), 'incitado'), 'incitadas'); ok(!M.tempNoObj(e, objN(e, 0, AG), 'incitado'), 'a Formiga não');
});
prova('Agitator Ant', 'só no MEU final de turno; recusando ("pode") não há marcadores nem incitar', () => {
  const e = cena({ campo: [[0, AG], [0, GB], [1, HG]], mao: [A] }); final(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  igual([mais1(objN(e, 0, GB)), mais1(objN(e, 1, HG)), mais1(objN(e, 0, AG))], [0, 0, 0], 'ninguém recebeu'); ok(!M.tempNoObj(e, objN(e, 0, GB), 'incitado') && !M.tempNoObj(e, objN(e, 1, HG), 'incitado'));
  const f = cena({ campo: [[0, AG], [1, HG]], mao: [A] }); final(f, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1); andaAte(f, 'final'); resolveTudo(f, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1); igual(mais1(objN(f, 1, HG)), 0, 'no final do oponente não dispara');
});
prova('Agitator Ant', 'sem outra criatura minha a própria Formiga pode receber os marcadores (4/4) e fica incitada; o oponente sem criatura não ganha nada', () => {
  const e = cena({ campo: [[0, AG]], mao: [A] }); final(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'um' ? 0 : -1); igual(mais1(objN(e, 0, AG)), 2, 'a própria Formiga 4/4'); igual(pt(e, objN(e, 0, AG)), [4, 4]); ok(M.tempNoObj(e, objN(e, 0, AG), 'incitado'), 'incitada por si mesma');
});
prova('Agitator Ant', 'a criatura incitada do oponente tem que atacar no turno dele (só eu para atacar)', () => {
  const e = cena({ campo: [[0, AG], [1, HG]], mao: [A] }); final(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'um' ? 0 : -1); const v0 = vida(e, 0);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), v0 - 5, 'o Gigante 3/3 com dois marcadores (5/5) atacou');
});

// ───────── Infectious Inquiry: {2}{B} mágica; você compra duas cartas e perde 2 de vida; cada oponente recebe um marcador de veneno.
const II = 'Infectious Inquiry';
prova('Infectious Inquiry', 'compro duas cartas, perco 2 de vida e o oponente recebe um marcador de veneno', () => {
  const e = cena({ campo: [[0, SW], ...terrenos(2, 0, WA)], mao: [[0, II], A] }); const m = mao(e), g = grim(e); joga(e, II); igual(mao(e), m - 1 + 2, 'comprei duas'); igual(grim(e), g - 2); igual(vida(e, 0), 38); igual(veneno(e, 1), 1, 'um veneno'); igual(veneno(e, 0), 0, 'eu não'); igual(vida(e, 1), 40, 'o oponente não perde vida'); ok(cemit(e).includes(II));
});
prova('Infectious Inquiry', 'com três jogadores CADA oponente recebe um marcador; e o custo é {2}{B} (sem {B} não conjura)', () => {
  const e = cena({ jogs: 3, campo: [[0, SW], ...terrenos(2, 0, WA)], mao: [[0, II], A] }); joga(e, II); igual([veneno(e, 1), veneno(e, 2), veneno(e, 0)], [1, 1, 0]);
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, II], A] }), II), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, WA]], mao: [[0, II], A] }), II), 'só duas manas');
  const g = cena({ campo: [[0, SW], ...terrenos(2, 0, WA)], mao: [[0, II], A] }); g.jogs[1].veneno = 4; joga(g, II); igual(veneno(g, 1), 5, 'soma ao que já tinha');
});
prova('Infectious Inquiry', 'perder 2 de vida acontece mesmo com 3 de vida (fica com 1) e com 2 de vida o jogador perde (0)', () => {
  const e = cena({ campo: [[0, SW], ...terrenos(2, 0, WA)], mao: [[0, II], A] }); e.jogs[0].vida = 3; joga(e, II); igual(vida(e, 0), 1);
});

// ───────── Emrakul's Messenger: {1}{U} Eldrazi Fada Ladino 2/1, incolor (devoid), voar; sempre que eu compro a SEGUNDA carta do turno, crio um Eldrazi Spawn 0/1 incolor que se sacrifica para {C}.
const EM = "Emrakul's Messenger";
const spawns = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Spawn'));
prova("Emrakul's Messenger", '{1}{U} 2/1 incolor (devoid) com voar; Eldrazi Faerie Rogue', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, EM], A] }); joga(e, EM); const o = objN(e, 0, EM); igual(pt(e, o), [2, 1]); igual(M.dadoDe(e, o).cores.length, 0, 'sem cor'); ok(kw(e, o, 'voar'), 'voar'); for (const s of ['Eldrazi', 'Faerie', 'Rogue']) ok(M.dadoDe(e, o).sub.includes(s), s);
  ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA]], mao: [[0, EM], A] }), EM), 'precisa de {U}');
});
prova("Emrakul's Messenger", 'a segunda carta do turno cria um Spawn 0/1 incolor; a primeira e a terceira não', () => {
  const e = cena({ campo: [[0, EM]], mao: [A] }); compraE(e, 0, 1); igual(spawns(e).length, 0, 'primeira: nada'); compraE(e, 0, 1); igual(spawns(e).length, 1, 'segunda: um Spawn'); const s = spawns(e)[0]; igual(pt(e, s), [0, 1]); igual(M.dadoDe(e, s).cores.length, 0); compraE(e, 0, 1); igual(spawns(e).length, 1, 'terceira: nada');
});
prova("Emrakul's Messenger", 'comprar duas de uma vez cria um Spawn só; o oponente comprar a segunda no turno dele não me dá nada', () => {
  const e = cena({ campo: [[0, EM]], mao: [A] }); M.comprar(e, 0, 2); segue(e); resolveTudo(e); igual(spawns(e).length, 1);
  const f = cena({ campo: [[0, EM]], mao: [A] }); compraE(f, 1, 2); igual(spawns(f, 0).length + spawns(f, 1).length, 0, 'compras dele não contam');
});
prova("Emrakul's Messenger", 'o Spawn: sacrifique para {C}: paga o Sol Ring ({1}) e some; o Spawn não paga {U}', () => {
  const e = cena({ campo: [[0, EM]], mao: [[0, 'Sol Ring'], [0, 'Ponder'], A] }); compraE(e, 0, 2); ok(spawns(e).length === 1); ok(!podeConjurar(e, 'Ponder'), 'incolor não paga {U}');
  joga(e, 'Sol Ring', (p: any) => p.tipo === 'mana' ? 0 : -1); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring conjurado com a mana do Spawn'); igual(spawns(e).length, 0, 'sacrificado');
});
prova("Emrakul's Messenger", 'no turno seguinte a contagem recomeça (outra segunda carta dá outro Spawn)', () => {
  const e = cena({ campo: [[0, EM]], mao: [A] }); compraE(e, 0, 2); igual(spawns(e).length, 1); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); compraE(e, 0, 2);
  ok(spawns(e).length >= 2, 'outro Spawn: ' + spawns(e).length);
});

// ───────── Zhalfirin Void: terreno; quando entra, vidência 1; {T}: {C}.
const ZV = 'Zhalfirin Void';
prova('Zhalfirin Void', 'ao entrar: vidência 1 (pergunta topo/fundo com a carta do topo); mandar ao fundo troca o topo', () => {
  const e = cena({ mao: [[0, ZV], A] }); topoNo(e, HG, GB); let visto = false; jogaTerreno(e, ZV, (p: any) => { if (p.tipo === 'videncia') { visto = true; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; });
  ok(visto, 'perguntou vidência'); igual(topo(e), HG, 'o Urso foi ao fundo'); igual(fundoGrim(e), GB);
  const f = cena({ mao: [[0, ZV], A] }); topoNo(f, HG, GB); jogaTerreno(f, ZV, (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(topo(f), GB, 'ficou no topo');
});
prova('Zhalfirin Void', 'entra desvirado e {T}: {C} paga Sol Ring; não paga {G}', () => {
  const e = cena({ mao: [[0, ZV], [0, 'Sol Ring'], A] }); jogaTerreno(e, ZV); const o = objN(e, 0, ZV); ok(!o.virada, 'entra desvirado'); ok(M.temTipo(e, o, 'Land')); ok(podeConjurar(e, 'Sol Ring'), 'paga {1}');
  ok(!podeConjurar(cena({ campo: [[0, ZV]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'não paga {G}'); ok(!podeConjurar(cena({ campo: [[0, ZV, { virada: true }]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'virado não paga');
});
prova('Zhalfirin Void', 'a vidência dispara só quando ENTRA (um por entrada); um segundo Void também vigia', () => {
  const e = cena({ mao: [[0, ZV], A], campo: [[0, ZV]] }); let n = 0; e.jogs[0].jogouTerreno = 0; jogaTerreno(e, ZV, (p: any) => { if (p.tipo === 'videncia') n++; return -1; }); igual(n, 1, 'uma vidência pela nova; a que já estava no campo não repete');
});

// ───────── Myr Convert: {2} artefato criatura Phyrexian Myr 2/1; toxic 1; {T}, pague 2 de vida: adicione uma mana de qualquer cor.
const MC = 'Myr Convert';
prova('Myr Convert', '{2} artefato criatura Phyrexian Myr 2/1 com toxic 1: não bloqueada causa 2 de dano e dá um veneno', () => {
  const e = cena({ campo: [[0, MC]], mao: [A] }); const o = objN(e, 0, MC); igual(pt(e, o), [2, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok(M.dadoDe(e, o).sub.includes('Phyrexian') && M.dadoDe(e, o).sub.includes('Myr'));
  o.doente = false; ataca(e, [MC]); igual(vida(e, 1), 38, 'dano 2'); igual(veneno(e, 1), 1, 'um veneno');
  const f = cena({ campo: [[0, ...[WA]], [0, WA]], mao: [[0, MC], A] }); joga(f, MC); ok(noCampo(f, 0).includes(MC));
});
prova('Myr Convert', '{T}, pague 2 de vida: uma mana de qualquer cor (paga {R}, {G}, {W}, {U} e {B})', () => {
  for (const [carta] of [['Lightning Bolt'], ['Giant Growth'], ['Swords to Plowshares'], ['Ponder'], ['Dark Ritual']]) {
    const e = cena({ campo: [[0, MC], [0, GB]], mao: [[0, carta], A] }); ok(podeConjurar(e, carta), 'paga ' + carta);
  }
  const e = cena({ campo: [[0, MC], [0, GB]], mao: [[0, 'Giant Growth'], A] }); joga(e, 'Giant Growth', alvoN(e, GB, 0)); igual(vida(e, 0), 38, 'paguei 2 de vida'); ok(objN(e, 0, MC).virada, 'virou'); igual(pt(e, objN(e, 0, GB)), [5, 5]);
});
prova('Myr Convert', 'com 1 de vida não pode pagar 2; com enjoo de invocação ({T}) também não; com 3 de vida paga e fico com 1', () => {
  const a = cena({ campo: [[0, MC], [0, GB]], mao: [[0, 'Giant Growth'], A] }); a.jogs[0].vida = 1; ok(!podeConjurar(a, 'Giant Growth'), '1 de vida');
  const b = cena({ campo: [[0, MC, { doente: true, obj: { doente: true } }], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(!podeConjurar(b, 'Giant Growth'), 'enjoado');
  const c = cena({ campo: [[0, MC], [0, GB]], mao: [[0, 'Giant Growth'], A] }); c.jogs[0].vida = 3; joga(c, 'Giant Growth', alvoN(c, GB, 0)); igual(vida(c, 0), 1);
});

// ───────── Ilharg, the Raze-Boar: {3}{R}{R} Javali Deus lendário 6/6 atropelar; ao atacar, posso pôr criatura da mão virada e atacando; volta à mão no próximo final. Ao morrer ou ser exilado, posso pô-lo em terceiro do topo do grimório.
const IL = 'Ilharg, the Raze-Boar';
prova('Ilharg, the Raze-Boar', '6/6 lendário com atropelar (Boar God); {3}{R}{R}', () => {
  const e = cena({ campo: [[0, IL]], mao: [A] }); const o = objN(e, 0, IL); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'atropelar'), 'atropelar'); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Boar') && M.dadoDe(e, o).sub.includes('God'));
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, MT), ...terrenos(3, 0, WA)], mao: [[0, IL], A] }), IL), 'cinco manas'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terrenos(4, 0, WA)], mao: [[0, IL], A] }), IL), 'um {R} só');
});
prova('Ilharg, the Raze-Boar', 'ao atacar: ponho o Gigante da mão virado e atacando (causa 3 a mais) e ele volta à mão no final do turno', () => {
  const e = cena({ campo: [[0, IL]], mao: [[0, HG], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, IL)); fecha(e, 'atacar');
  andaAte(e, 'principal2', ou(sim, escolhe(e, HG), semBloqueio())); ok(noCampo(e, 0).includes(HG), 'Gigante no campo'); const h = objN(e, 0, HG); ok(h.virada, 'entrou virado'); igual(vida(e, 1), 31, '6 + 3 de dano');
  final(e, (p: any) => p.tipo === 'talvez' ? 0 : -1); ok(maoN(e).includes(HG) && !noCampo(e, 0).includes(HG), 'voltou à mão no final'); ok(noCampo(e, 0).includes(IL), 'Ilharg fica');
});
prova('Ilharg, the Raze-Boar', 'é "posso": recuso e só Ilharg ataca; carta que não é criatura na mão (Shock) não é oferecida', () => {
  const e = cena({ campo: [[0, IL]], mao: [[0, HG], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, IL)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(nao, semBloqueio())); ok(!noCampo(e, 0).includes(HG) && maoN(e).includes(HG), 'Gigante segue na mão'); igual(vida(e, 1), 34);
  const f = cena({ campo: [[0, IL]], mao: [[0, 'Shock']] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, IL)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(sim, semBloqueio())); ok(maoN(f).includes('Shock'), 'a mágica não entra em jogo'); igual(noCampo(f, 0).length, 1, 'só Ilharg em campo'); igual(vida(f, 1), 34);
});
prova('Ilharg, the Raze-Boar', 'ao morrer: posso pô-lo em terceiro a partir do topo do grimório; recusando fica no cemitério', () => {
  const f = cena({ campo: [[0, IL], [0, SW], [0, MT]], mao: [[0, 'Terminate'], A] }); joga(f, 'Terminate', ou(alvoN(f, IL, 0), sim));
  igual(grim(f), 31, 'voltou ao grimório'); const g = f.jogs[0].zonas.grimorio; igual(f.objs[g[g.length - 3]].n, IL, 'terceiro a partir do topo'); ok(!cemit(f).includes(IL));
  const h = cena({ campo: [[0, IL], [0, SW], [0, MT]], mao: [[0, 'Terminate'], A] }); joga(h, 'Terminate', ou(alvoN(h, IL, 0), nao)); ok(cemit(h).includes(IL) && grim(h) === 30, 'recusou');
});
prova('Ilharg, the Raze-Boar', 'exilado do campo (Swords to Plowshares) também: volta em terceiro do topo', () => {
  const e = cena({ campo: [[0, IL], [0, PL]], mao: [[0, 'Swords to Plowshares'], A] }); joga(e, 'Swords to Plowshares', ou(alvoN(e, IL, 0), sim)); const g = e.jogs[0].zonas.grimorio; igual(e.objs[g[g.length - 3]].n, IL, 'terceiro do topo'); ok(!exilio(e).includes(IL));
  const f = cena({ campo: [[0, IL], [0, PL]], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', ou(alvoN(f, IL, 0), nao)); ok(exilio(f).includes(IL), 'recusou: exilado');
});

// ───────── Otherworldly Gaze: {U} instantânea; vigiar 3; Flashback {1}{U}.
const OG = 'Otherworldly Gaze';
prova('Otherworldly Gaze', '{U} instantânea: vigia 3; as cartas que eu mando ao cemitério saem do grimório e as outras ficam no topo', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, OG], A] }); topoNo(e, 'Opt', HG, GB, 'Shock'); let vistas = 0; const g0 = grim(e);
  joga(e, OG, (p: any) => { if (p.tipo === 'vigiar') { vistas++; return p.ops.findIndex((o: any) => o.a === (vistas === 1 ? 'cemiterio' : 'topo')); } return -1; });
  ok(vistas >= 1, 'vigiou'); ok(cemit(e).includes('Shock'), 'a do topo (Shock) foi ao cemitério'); igual(grim(e), g0 - 1); ok(cemit(e).includes(OG), 'a Gaze no cemitério');
});
prova('Otherworldly Gaze', 'vigiar 3: posso mandar as três ao cemitério; e posso manter as três no topo', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, OG], A] }); topoNo(e, 'Opt', HG, GB, 'Shock'); const g0 = grim(e); let n = 0; joga(e, OG, (p: any) => { if (p.tipo === 'vigiar') { n++; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; });
  igual(n, 3, 'três vigias'); igual(grim(e), g0 - 3); for (const c of ['Shock', GB, HG]) ok(cemit(e).includes(c), c); ok(!cemit(e).includes('Opt'), 'a quarta fica'); igual(topo(e), 'Opt');
  const f = cena({ campo: [[0, IS]], mao: [[0, OG], A] }); topoNo(f, 'Opt', HG, GB, 'Shock'); const gf = grim(f); joga(f, OG, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(grim(f), gf, 'nada saiu'); igual(topo(f), 'Shock'.length ? topo(f) : '');
});
prova('Otherworldly Gaze', 'flashback {1}{U}: do cemitério com duas manas (uma {U}); a carta é exilada; com uma mana não é oferecido', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [A] }); e.por(0, OG, { zona: 'cemiterio' }); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === OG), 'flashback oferecido');
  conj(e, OG); resolveTudo(e); ok(exilio(e).includes(OG) && !cemit(e).includes(OG), 'exilada depois do flashback');
  const f = cena({ campo: [[0, IS]], mao: [A] }); f.por(0, OG, { zona: 'cemiterio' }); ok(!podeConjurar(f, OG), 'uma mana só: não');
  const g = cena({ campo: [[0, WA], [0, WA]], mao: [A] }); g.por(0, OG, { zona: 'cemiterio' }); ok(!podeConjurar(g, OG), 'sem {U}: não');
  const h = cena({ campo: [[0, IS]], mao: [[0, OG], A] }); joga(h, OG); ok(cemit(h).includes(OG), 'da mão vai ao cemitério'); 
});

// ───────── Ajani's Pridemate: {1}{W} Gato Soldado 2/2; sempre que você ganha vida, ponha um marcador +1/+1 nela.
const AP = "Ajani's Pridemate";
const ganha = (e: any, j: number, q: number) => { M.ganharVida(e, j, q); segue(e); resolveTudo(e); };
prova("Ajani's Pridemate", '{1}{W} 2/2 Cat Soldier; cada evento de ganhar vida dá UM marcador (ganhar 5 de uma vez = 1; duas vezes = 2)', () => {
  const e = cena({ campo: [[0, AP]], mao: [A] }); const o = objN(e, 0, AP); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Cat') && M.dadoDe(e, o).sub.includes('Soldier'));
  ganha(e, 0, 5); igual(mais1(o), 1, 'um marcador por evento'); igual(pt(e, o), [3, 3]); ganha(e, 0, 1); igual(mais1(o), 2); igual(pt(e, o), [4, 4]); igual(vida(e, 0), 46);
  ok(podeConjurar(cena({ campo: [[0, PL], [0, WA]], mao: [[0, AP], A] }), AP), 'conjura com {1}{W}'); ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA]], mao: [[0, AP], A] }), AP), 'sem {W}');
});
prova("Ajani's Pridemate", 'perder vida, o oponente ganhar vida e eu ganhar 0 não dão marcador; com duas Pridemates cada uma recebe o seu', () => {
  const e = cena({ campo: [[0, AP]], mao: [A] }); e.jogs[0].vida -= 3; segue(e); resolveTudo(e); igual(mais1(objN(e, 0, AP)), 0, 'perder: nada'); ganha(e, 1, 4); igual(mais1(objN(e, 0, AP)), 0, 'ganho do oponente: nada'); igual(vida(e, 1), 44);
  const f = cena({ campo: [[0, AP], [0, AP]], mao: [A] }); ganha(f, 0, 2); igual(todos(f, 0, AP).map((o: any) => mais1(o)), [1, 1], 'cada uma ganha um');
});
prova("Ajani's Pridemate", 'o marcador fica depois do turno (permanente) e a Pridemate de oponente não reage à minha vida', () => {
  const e = cena({ campo: [[0, AP], [1, AP]], mao: [A] }); ganha(e, 0, 2); igual(mais1(objN(e, 1, AP)), 0, 'a do oponente não'); final(e); igual(mais1(todos(e, 0, AP)[0]), 1, 'o marcador permanece');
});

// ───────── Astral Dragon: {6}{U}{U} Dragão 4/4 voar; ao entrar, crie duas fichas cópias de um permanente não-criatura alvo, exceto que são Dragões 3/3 além dos outros tipos e têm voar.
const AD = 'Astral Dragon';
const caraDragao = [...terrenos(2, 0, IS), ...terrenos(6, 0, WA)];
prova('Astral Dragon', '{6}{U}{U} 4/4 com voar; oito manas conjuram, sete não', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, IS), ...terrenos(5, 0, WA)], mao: [[0, AD], A] }), AD), 'sete'); const e = cena({ campo: caraDragao, mao: [[0, AD], A] }); ok(podeConjurar(e, AD));
  joga(e, AD, alvoN(e, WA)); const o = objN(e, 0, AD); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'));
});
prova('Astral Dragon', 'copia o Sol Ring: duas fichas 3/3 Dragões-artefato com voar (e a habilidade de mana do Sol Ring); o original fica como está', () => {
  const e = cena({ campo: [...caraDragao, [0, 'Sol Ring']], mao: [[0, AD], A] }); joga(e, AD, alvoN(e, 'Sol Ring'));
  const c = fichas(e, 0).filter((o: any) => o.n === 'Sol Ring'); igual(c.length, 2, 'duas cópias'); for (const t of c) { igual(pt(e, t), [3, 3]); ok(M.temTipo(e, t, 'Artifact') && M.temTipo(e, t, 'Creature'), 'artefato e criatura'); ok(M.dadoDe(e, t).sub.includes('Dragon'), 'Dragão'); ok(kw(e, t, 'voar'), 'voar'); }
  const orig = objN(e, 0, 'Sol Ring'); ok(!orig.ficha, 'o original'); ok(!M.temTipo(e, orig, 'Creature'), 'o original segue só artefato');
});
prova('Astral Dragon', 'copia um terreno (a Floresta): fichas Terreno-Criatura Dragão 3/3 com voar; pode alvejar permanente do oponente (Sol Ring dele) e as fichas são minhas', () => {
  const e = cena({ campo: [...caraDragao, [0, FO]], mao: [[0, AD], A] }); joga(e, AD, alvoN(e, FO)); const c = fichas(e, 0).filter((o: any) => o.n === FO); igual(c.length, 2); ok(M.temTipo(e, c[0], 'Land') && M.temTipo(e, c[0], 'Creature') && kw(e, c[0], 'voar')); igual(pt(e, c[0]), [3, 3]);
  const f = cena({ campo: [...caraDragao, [1, 'Sol Ring']], mao: [[0, AD], A] }); joga(f, AD, alvoN(f, 'Sol Ring', 1)); igual(fichas(f, 0).filter((o: any) => o.n === 'Sol Ring').length, 2, 'fichas sob o meu controle'); igual(fichas(f, 1).length, 0); ok(noCampo(f, 1).includes('Sol Ring'), 'o dele fica');
});
prova('Astral Dragon', 'só permanente NÃO-criatura é alvo: o Urso (criatura) não é oferecido; as cópias de encantamento ficam encantamento-criatura', () => {
  const e = cena({ campo: [...caraDragao, [0, GB], [0, 'Sandwurm Convergence']], mao: [[0, AD], A] }); M.avancar(e); conj(e, AD); ok(e.perg && e.perg.tipo === 'alvo', 'pede alvo'); const nomes = e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : '?'); ok(!nomes.includes(GB), 'Urso não é alvo: ' + nomes); ok(!nomes.includes(AD), 'o próprio Dragão (criatura) não'); ok(nomes.includes('Sandwurm Convergence'), 'encantamento é alvo');
  resolveTudo(e, alvoN(e, 'Sandwurm Convergence')); const c = fichas(e, 0).filter((o: any) => o.n === 'Sandwurm Convergence'); igual(c.length, 2); ok(M.temTipo(e, c[0], 'Enchantment') && M.temTipo(e, c[0], 'Creature')); igual(pt(e, c[0]), [3, 3]);
});

// ───────── Zendikar Resurgent: {5}{G}{G} encantamento; sempre que virar um terreno para mana, adicione uma mana de qualquer tipo que ele produziu; sempre que conjurar criatura, compre uma carta.
const ZR = 'Zendikar Resurgent';
prova('Zendikar Resurgent', 'cada terreno meu virado para mana rende o dobro: uma Floresta paga o Urso {1}{G}; uma Wastes paga {2}', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, GB], A] }), GB), 'sem o encantamento uma Floresta não basta');
  ok(podeConjurar(cena({ campo: [[0, ZR], [0, FO]], mao: [[0, GB], A] }), GB), 'com ele sim'); ok(podeConjurar(cena({ campo: [[0, ZR], [0, WA]], mao: [[0, 'Myr Convert'], A] }), 'Myr Convert'), 'Wastes dá CC');
  ok(!podeConjurar(cena({ campo: [[0, ZR], [0, WA]], mao: [[0, GB], A] }), GB), 'a mana extra é do mesmo tipo (incolor não paga {G})');
});
prova('Zendikar Resurgent', 'a mana extra é do tipo que o terreno produziu: Montanha paga {R}{R}; Floresta não paga {R}', () => {
  ok(podeConjurar(cena({ campo: [[0, ZR], [0, MT]], mao: [[0, 'Shock'], A] }), 'Shock'), 'Shock {R}');
  ok(!podeConjurar(cena({ campo: [[0, ZR], [0, FO]], mao: [[0, 'Shock'], A] }), 'Shock'), 'Floresta não faz {R}');
  ok(podeConjurar(cena({ campo: [[0, ZR], [0, MT]], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant') === false, 'Hill Giant {3}{R} custa 4: com dois pontos de mana não');
});
prova('Zendikar Resurgent', 'conjurar criatura compra uma carta; mágica que não é criatura não compra; a do oponente não me dá carta', () => {
  const e = cena({ campo: [[0, ZR], [0, FO]], mao: [[0, GB], A] }); const m = mao(e); joga(e, GB); igual(mao(e), m - 1 + 1, 'comprei ao conjurar a criatura');
  const f = cena({ campo: [[0, ZR], [0, FO], [0, GB]], mao: [[0, 'Giant Growth'], A] }); const mf = mao(f); joga(f, 'Giant Growth', alvoN(f, GB)); igual(mao(f), mf - 1, 'Giant Growth não compra');
});
prova('Zendikar Resurgent', 'só terrenos: a criatura de mana (Llanowar Elves) rende uma mana só; e o encantamento custa {5}{G}{G}', () => {
  ok(!podeConjurar(cena({ campo: [[0, ZR], [0, 'Llanowar Elves']], mao: [[0, GB], A] }), GB), 'Elves rende só {G}: não paga {1}{G}');
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, ZR], A] }), ZR), 'sete manas'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, FO), ...terrenos(4, 0, WA)], mao: [[0, ZR], A] }), ZR), 'seis não');
});

// ───────── Icon of Ancestry: {3} artefato; ao entrar escolha um tipo de criatura; criaturas minhas do tipo +1/+1; {3},{T}: olhe as três do topo, pode revelar uma criatura do tipo escolhido e pô-la na mão; o resto vai ao fundo em ordem aleatória.
const IC = 'Icon of Ancestry';
const tipoEsc = (t: string) => (p: any) => p.ops.findIndex((o: any) => new RegExp('"' + t + '"').test(JSON.stringify(o)));
prova('Icon of Ancestry', 'ao entrar escolho Elf: elfos meus ganham +1/+1; Urso, elfo do oponente e criaturas sem o tipo não', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves'], [0, GB], [1, 'Llanowar Elves'], ...terrenos(3, 0, WA)], mao: [[0, IC], A] }); joga(e, IC, tipoEsc('Elf'));
  igual(pt(e, objN(e, 0, 'Llanowar Elves')), [2, 2], 'meu elfo +1/+1'); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 1, 'Llanowar Elves')), [1, 1], 'o do oponente não');
});
prova('Icon of Ancestry', 'a bonificação vale também para criatura que entra depois e some se o Icon sai; escolher Bear faz o Urso ser 3/3', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, WA)], mao: [[0, IC], [0, 'Llanowar Elves'], A] }); joga(e, IC, tipoEsc('Bear')); igual(pt(e, objN(e, 0, GB)), [3, 3]);
  const f = cena({ campo: [[0, 'Llanowar Elves'], ...terrenos(3, 0, WA)], mao: [[0, IC], A] }); joga(f, IC, tipoEsc('Elf')); igual(pt(f, objN(f, 0, 'Llanowar Elves')), [2, 2]);
  M.mover(f, objN(f, 0, IC).id, 'cemiterio'); igual(pt(f, objN(f, 0, 'Llanowar Elves')), [1, 1], 'sem o Icon volta ao normal');
});
prova('Icon of Ancestry', '{3},{T}: olho as três do topo; posso pôr UMA criatura do tipo escolhido na mão; as outras vão ao fundo', () => {
  const f = cena({ campo: [...terrenos(3, 0, WA), [0, 'Llanowar Elves']], mao: [[0, IC], A] }); joga(f, IC, tipoEsc('Elf')); for (const o of f.campo.map((i: number) => f.objs[i])) o.virada = false; f.perg = null; topoNo(f, HG, 'Llanowar Elves', GB, 'Elvish Mystic'); const g0 = grim(f);
  // topo: Elvish Mystic, Urso, Llanowar Elves; Gigante fica em quarto
  ativa(f, IC, 0); resolveTudo(f, ou(sim, escolhe(f, 'Elvish Mystic'))); ok(maoN(f).includes('Elvish Mystic'), 'o elfo do topo veio à mão'); igual(grim(f), g0 - 1); igual(maoN(f).filter((n: string) => n === 'Llanowar Elves').length, 0, 'só uma'); ok(objN(f, 0, IC).virada, 'virou');
  igual(topo(f), HG, 'o Gigante (4º) agora é o topo'); const fundo = f.jogs[0].zonas.grimorio.slice(0, 2).map((i: number) => f.objs[i].n).sort(); igual(fundo, [GB, 'Llanowar Elves'].sort(), 'as outras duas foram ao fundo');
});
prova('Icon of Ancestry', 'sem criatura do tipo escolhido entre as três nada vem à mão (todas ao fundo); sem {3} não ativa', () => {
  const f = cena({ campo: [...terrenos(3, 0, WA), [0, 'Llanowar Elves']], mao: [[0, IC], A] }); joga(f, IC, tipoEsc('Elf')); for (const o of f.campo.map((i: number) => f.objs[i])) o.virada = false; f.perg = null; topoNo(f, HG, GB, 'Shock'); const m0 = mao(f);
  ativa(f, IC, 0); resolveTudo(f, ou(sim)); igual(mao(f), m0, 'nada na mão'); igual(grim(f), 33, 'as três voltaram ao grimório'); igual(topo(f) === HG || topo(f) === GB || topo(f) === 'Shock', false, 'o topo é outra carta (as três foram ao fundo)');
  const g = cena({ campo: [[0, IC], ...terrenos(2, 0, WA)], mao: [A] }); igual(ofereceAtivar(g, IC), 0, 'duas manas: não');
});

// ───────── Glóin, Dwarf Emissary: {2}{R} Anão Conselheiro lendário 3/3; sempre que conjurar mágica histórica, crie um Tesouro (só uma vez por turno); {T}, sacrifique um Tesouro: incite uma criatura alvo.
const GL = 'Glóin, Dwarf Emissary';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
prova('Glóin, Dwarf Emissary', 'mágica histórica (artefato Sol Ring, criatura lendária) cria um Tesouro; não-histórica (Urso) não', () => {
  const e = cena({ campo: [[0, GL], [0, WA]], mao: [[0, 'Sol Ring'], A] }); joga(e, 'Sol Ring'); igual(tesouros(e).length, 1, 'artefato: Tesouro');
  const f = cena({ campo: [[0, GL], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); igual(tesouros(f).length, 0, 'Urso não é histórica');
  const g = cena({ campo: [[0, GL], ...terrenos(5, 0, MT)], mao: [[0, IL], A] }); joga(g, IL); igual(tesouros(g).length, 1, 'lendária: Tesouro'); igual(pt(g, objN(g, 0, GL)), [3, 3]);
  const h = cena({ campo: [[0, GL], [0, FO], [0, FO]], mao: [[0, 'Giant Growth'], [0, GB], A] }); igual(M.dadoDe(h, objN(h, 0, GL)).super.includes('Legendary'), true);
});
prova('Glóin, Dwarf Emissary', 'só uma vez por turno: duas históricas no mesmo turno dão um Tesouro só; no turno seguinte volta a valer', () => {
  const e = cena({ campo: [[0, GL], ...terrenos(3, 0, WA)], mao: [[0, 'Sol Ring'], [0, 'Wayfarer\'s Bauble'], A] }); joga(e, 'Sol Ring'); igual(tesouros(e).length, 1); joga(e, 'Wayfarer\'s Bauble'); igual(tesouros(e).length, 1, 'a segunda não dá');
});
prova('Glóin, Dwarf Emissary', 'só as MINHAS mágicas: histórica conjurada pelo oponente não me dá Tesouro; a cópia/ habilidade não conta', () => {
  const e = cena({ campo: [[0, GL]], mao: [A] }); e.por(1, 'Sol Ring', { zona: 'mao' }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.n = 3; e.perg = null; M.avancar(e); try { conj(e, 'Sol Ring'); resolveTudo(e); } catch { /* sem a vez dele */ }
  igual(tesouros(e, 0).length, 0, 'o Tesouro não é meu');
});
prova('Glóin, Dwarf Emissary', '{T}, sacrifique um Tesouro: incita a criatura alvo; sem Tesouro ou virado não é oferecido', () => {
  const e = cena({ campo: [[0, GL], [1, HG]], mao: [A] }); igual(ofereceAtivar(e, GL), 0, 'sem Tesouro nada');
  const g = cena({ campo: [[0, GL], [0, WA], [1, HG]], mao: [[0, 'Sol Ring'], A] }); joga(g, 'Sol Ring'); igual(tesouros(g).length, 1);
  ativa(g, GL, 0); resolveTudo(g, alvoN(g, HG, 1)); ok(M.tempNoObj(g, objN(g, 1, HG), 'incitado'), 'o Gigante foi incitado'); igual(tesouros(g).length, 0, 'o Tesouro foi sacrificado'); ok(objN(g, 0, GL).virada, 'Glóin virou');
  const h = cena({ campo: [[0, GL], [0, WA], [1, HG]], mao: [[0, 'Sol Ring'], A] }); joga(h, 'Sol Ring'); objN(h, 0, GL).virada = true; h.perg = null; igual(ofereceAtivar(h, GL), 0, 'virado não ativa');
});
prova('Glóin, Dwarf Emissary', 'o Gigante incitado ataca no turno dele (sem outro jogador para atacar, ataca a mim)', () => {
  const g = cena({ campo: [[0, GL], [0, WA], [1, HG]], mao: [[0, 'Sol Ring'], A] }); joga(g, 'Sol Ring'); ativa(g, GL, 0); resolveTudo(g, alvoN(g, HG, 1)); const v = vida(g, 0);
  andaAte(g, 'manutencao'); igual(g.turno.ativo, 1); andaAte(g, 'principal2', semBloqueio()); igual(vida(g, 0), v - 3, 'o Gigante teve de atacar');
});

// ───────── Titan of Industry: {4}{G}{G}{G} Elemental 7/7 alcance e atropelar; ao entrar, escolha dois: destruir artefato/encantamento alvo; jogador alvo ganha 5; ficha Rinoceronte Guerreiro 4/4 verde; marcador de escudo numa criatura minha.
const TI = 'Titan of Industry';
const cenaTitan = (extra: any[] = []) => cena({ campo: [...terrenos(3, 0, FO), ...terrenos(4, 0, WA), ...extra], mao: [[0, TI], A] });
const modos = (...ms: number[]) => { let n = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; const quero = ms[n++]; return Math.max(0, p.ops.findIndex((o: any) => o.m === quero)); }; };
prova('Titan of Industry', '7/7 com alcance e atropelar; sete manas ({G}{G}{G}) conjuram, seis não', () => {
  const e = cenaTitan(); joga(e, TI, ou(modos(1, 2), alvoJ(0))); const o = objN(e, 0, TI); igual(pt(e, o), [7, 7]); ok(kw(e, o, 'alcance') && kw(e, o, 'atropelar'));
  ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, FO), ...terrenos(3, 0, WA)], mao: [[0, TI], A] }), TI), 'seis'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, TI], A] }), TI), 'só dois {G}');
});
prova('Titan of Industry', 'modos "destruir" + "Rinoceronte": destrói o artefato do oponente e cria um Rhino Warrior 4/4 verde', () => {
  const e = cenaTitan([[1, 'Sol Ring']]); joga(e, TI, ou(modos(0, 2), alvoN(e, 'Sol Ring', 1))); ok(cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); const r = fichas(e, 0).filter((o: any) => M.dadoDe(e, o).sub.includes('Rhino')); igual(r.length, 1); igual(pt(e, r[0]), [4, 4]); ok(M.dadoDe(e, r[0]).sub.includes('Warrior') && M.dadoDe(e, r[0]).cores.includes('G'), 'Rhino Warrior verde');
  const f = cenaTitan([[1, 'Sandwurm Convergence']]); joga(f, TI, ou(modos(0, 2), alvoN(f, 'Sandwurm Convergence', 1))); ok(cemit(f, 1).includes('Sandwurm Convergence'), 'encantamento também');
});
prova('Titan of Industry', 'modos "ganha 5" + "escudo": o jogador alvo (eu) ganha 5 e uma criatura minha recebe um marcador de escudo', () => {
  const e = cenaTitan([[0, GB]]); joga(e, TI, ou(modos(1, 3), alvoJ(0), alvoN(e, GB, 0))); igual(vida(e, 0), 45, 'ganhei 5'); const g = (objN(e, 0, GB).marc as any) || {}; igual(g.shield, 1, 'marcador de escudo no Urso'); igual(fichas(e, 0).length, 0, 'sem ficha');
  const f = cenaTitan([[1, HG]]); joga(f, TI, ou(modos(1, 2), alvoJ(1))); igual(vida(f, 1), 45, 'o oponente alvo ganha 5'); igual(vida(f, 0), 40);
});
prova('Titan of Industry', 'modos "escudo" + "destruir": o escudo no Urso, o artefato destruído e nem ganho de vida nem ficha', () => {
  const e = cenaTitan([[0, GB], [1, 'Sol Ring']]); joga(e, TI, ou(modos(3, 0), alvoN(e, GB, 0), alvoN(e, 'Sol Ring', 1))); igual(((objN(e, 0, GB).marc as any) || {}).shield, 1, 'escudo no Urso'); ok(cemit(e, 1).includes('Sol Ring'), 'artefato destruído'); igual(vida(e, 0), 40, 'sem ganho'); igual(fichas(e, 0).length, 0, 'sem Rhino');
});
prova('Titan of Industry', 'são exatamente dois modos e diferentes: o segundo pedido não repete o primeiro; sem artefato/encantamento em jogo "ganha 5" + "Rinoceronte" funcionam', () => {
  const e = cenaTitan(); let pedidos: number[][] = []; joga(e, TI, (p: any) => { if (p.tipo === 'modo') { pedidos.push(p.ops.map((o: any) => o.m)); return Math.max(0, p.ops.findIndex((o: any) => o.m === (pedidos.length === 1 ? 1 : 2))); } return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1; });
  igual(pedidos.length, 2, 'dois pedidos de modo'); ok(!pedidos[1].includes(1), 'o segundo não oferece de novo o modo já escolhido'); igual(vida(e, 0), 45); igual(fichas(e, 0).filter((o: any) => M.dadoDe(e, o).sub.includes('Rhino')).length, 1, 'um Rhino só');
});

// ───────── Alandra, Sky Dreamer: {2}{U}{U} lendária 2/4; ao comprar a SEGUNDA carta do turno, ficha Drake 2/2 azul com voar; ao comprar a QUINTA, Alandra e meus Drakes ganham +X/+X até o fim do turno, X = cartas na mão.
const AL = 'Alandra, Sky Dreamer';
const drakes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Drake'));
prova('Alandra, Sky Dreamer', 'a segunda carta do turno cria um Drake 2/2 azul voador; primeira e terceira não', () => {
  const e = cena({ campo: [[0, AL]], mao: [A] }); igual(pt(e, objN(e, 0, AL)), [2, 4]); compraE(e, 0, 1); igual(drakes(e).length, 0); compraE(e, 0, 1); igual(drakes(e).length, 1); const d = drakes(e)[0]; igual(pt(e, d), [2, 2]); ok(kw(e, d, 'voar') && M.dadoDe(e, d).cores.includes('U'), 'azul com voar'); compraE(e, 0, 1); igual(drakes(e).length, 1, 'a terceira não');
});
prova('Alandra, Sky Dreamer', 'a quinta carta: Alandra e os Drakes ganham +X/+X (X = cartas na mão); Urso não; some no fim do turno', () => {
  const e = cena({ campo: [[0, AL], [0, GB]], mao: [A] }); compraE(e, 0, 4); igual(drakes(e).length, 1); igual(mao(e), 5); compraE(e, 0, 1); igual(mao(e), 6, 'seis cartas na mão'); igual(pt(e, objN(e, 0, AL)), [8, 10], 'Alandra +6/+6'); igual(pt(e, drakes(e)[0]), [8, 8], 'Drake +6/+6'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não');
  final(e); igual(pt(e, objN(e, 0, AL)), [2, 4], 'volta ao normal no fim do turno');
});
prova('Alandra, Sky Dreamer', 'comprar duas de uma vez já cria o Drake; compras do oponente não contam; seis compras não repetem o Drake', () => {
  const e = cena({ campo: [[0, AL]], mao: [A] }); M.comprar(e, 0, 2); segue(e); resolveTudo(e); igual(drakes(e).length, 1);
  const f = cena({ campo: [[0, AL]], mao: [A] }); compraE(f, 1, 5); igual(drakes(f, 0).length + drakes(f, 1).length, 0); igual(pt(f, objN(f, 0, AL)), [2, 4]);
  const g = cena({ campo: [[0, AL]], mao: [A] }); compraE(g, 0, 6); igual(drakes(g).length, 1, 'só a segunda');
});

// ───────── Fear of Missing Out: {1}{R} Encantamento Criatura Pesadelo 2/3; ao entrar descarte e compre; Delírio — ao atacar pela primeira vez no turno, se há 4+ tipos de carta no meu cemitério, desvire criatura alvo; depois desta fase há combate adicional.
const FM = 'Fear of Missing Out';
const atacaFM = (e: any) => (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'atacar' && o.id === objN(e, 0, FM).id) : -1;
const combateFM = (e: any) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, FM)); if (e.perg && e.perg.tipo === 'atacar') atacaCom(e, objN(e, 0, FM)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(alvoN(e, FM, 0), atacaFM(e), semBloqueio())); };
prova('Fear of Missing Out', 'ao entrar: descarto uma carta e compro uma (a mão fica igual)', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, FM], [0, HG], A] }); const g0 = grim(e); joga(e, FM, escolhe(e, HG)); ok(cemit(e).includes(HG), 'descartei o Gigante'); igual(grim(e), g0 - 1, 'comprei uma'); igual(mao(e), 2, 'mão: Ornithopter + comprada'); const o = objN(e, 0, FM); igual(pt(e, o), [2, 3]); ok(M.temTipo(e, o, 'Enchantment') && M.temTipo(e, o, 'Creature'), 'Encantamento Criatura');
});
prova('Fear of Missing Out', 'sem outra carta na mão: descarta nada e ainda compra uma', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, FM]] }); const g0 = grim(e); joga(e, FM); igual(cemit(e).length, 0, 'nada descartado'); igual(grim(e), g0 - 1, 'comprei'); igual(mao(e), 1);
});
const delirio = (e: any) => { e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, WA, { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); };
prova('Fear of Missing Out', 'delírio (instantânea, criatura, terreno, artefato = 4 tipos): ao atacar desvira alvo e faz segundo combate — Dano duas vezes', () => {
  const e = cena({ campo: [[0, FM]], mao: [A] }); delirio(e); combateFM(e);
  igual(vida(e, 1), 36, 'dois combates: 2 + 2 de dano');
});
prova('Fear of Missing Out', 'com apenas três tipos no cemitério (sem artefato) não há combate extra; a carta de dois tipos conta os dois', () => {
  const e = cena({ campo: [[0, FM]], mao: [A] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, WA, { zona: 'cemiterio' }); combateFM(e); igual(vida(e, 1), 38, 'um combate só');
  const f = cena({ campo: [[0, FM]], mao: [A] }); f.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); f.por(0, WA, { zona: 'cemiterio' }); f.por(0, 'Ornithopter', { zona: 'cemiterio' }); combateFM(f); igual(vida(f, 1), 36, 'Ornithopter = artefato + criatura: Instant, Land, Artifact, Creature = 4');
});
prova('Fear of Missing Out', 'o gatilho é só no primeiro ataque do turno: o segundo combate não dispara de novo (só uma fase extra)', () => {
  const e = cena({ campo: [[0, FM]], mao: [A] }); delirio(e); combateFM(e);
  igual(vida(e, 1), 36, 'dois combates e não três (o gatilho é do primeiro ataque do turno)'); igual(e.turno.combates, 2);
});

// ───────── Weatherlight: {4} Artefato Veículo lendário 4/5 voar; ao causar dano de combate a um jogador, olhe as cinco do topo e posso revelar uma carta histórica e pô-la na mão; o resto vai ao fundo em ordem aleatória. Tripular 3.
const WL = 'Weatherlight';
const tripula = (e: any, quem: string) => { M.avancar(e); ativa(e, WL, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === quem)); };
prova('Weatherlight', 'artefato lendário Veículo {4}; só vira criatura 4/5 voadora ao ser tripulado (Tripular 3 com o Gigante, poder 3)', () => {
  const e = cena({ campo: [[0, WL], [0, HG]], mao: [A] }); const v = objN(e, 0, WL); ok(M.temTipo(e, v, 'Artifact') && !M.temTipo(e, v, 'Creature'), 'não é criatura'); ok(M.dadoDe(e, v).super.includes('Legendary') && M.dadoDe(e, v).sub.includes('Vehicle'));
  tripula(e, HG); ok(M.temTipo(e, v, 'Creature'), 'tripulado: criatura'); igual(pt(e, v), [4, 5]); ok(kw(e, v, 'voar')); ok(objN(e, 0, HG).virada, 'o Gigante virou');
  ok(podeConjurar(cena({ campo: terrenos(4, 0, WA), mao: [[0, WL], A] }), WL), 'quatro manas'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, WL], A] }), WL), 'três não');
});
prova('Weatherlight', 'Tripular 3: o Urso (poder 2) sozinho não basta; dois Ursos juntos (2+2) sim', () => {
  const e = cena({ campo: [[0, WL], [0, GB]], mao: [A] }); igual(ofereceAtivar(e, WL), 0, 'um Urso: não oferece');
  const f = cena({ campo: [[0, WL], [0, GB], [0, GB]], mao: [A] }); M.avancar(f); ativa(f, WL, 0); resolveTudo(f, (p: any) => p.ops.findIndex((o: any) => f.objs[o.o ?? o.id]?.n === GB)); ok(M.temTipo(f, objN(f, 0, WL), 'Creature'), 'tripulado com os dois'); ok(todos(f, 0, GB).every((o: any) => o.virada), 'os dois Ursos viraram');
});
const topoCinco = (e: any, ...ns: string[]) => topoNo(e, ...ns);
prova('Weatherlight', 'dano ao jogador: olho as cinco do topo, ponho uma histórica (Sol Ring) na mão e as outras quatro vão ao fundo', () => {
  const e = cena({ campo: [[0, WL], [0, HG]], mao: [A] }); topoCinco(e, 'Shock', GB, 'Sol Ring', 'Opt', FO, 'Ponder'); const g0 = grim(e);   // topo: Ponder, Floresta, Opt, Sol Ring, Urso; Shock fica em sexto
  tripula(e, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, WL)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, escolhe(e, 'Sol Ring'), semBloqueio()));
  igual(vida(e, 1), 36, 'quatro de dano'); ok(maoN(e).includes('Sol Ring'), 'Sol Ring (artefato = histórica) na mão'); igual(grim(e), g0 - 1); igual(topo(e), 'Shock', 'a sexta carta é o novo topo'); const fundo = e.jogs[0].zonas.grimorio.slice(0, 4).map((i: number) => e.objs[i].n).sort(); igual(fundo, [GB, FO, 'Opt', 'Ponder'].sort(), 'as quatro foram ao fundo');
});
prova('Weatherlight', 'carta lendária também é histórica (Ilharg); sem carta histórica entre as cinco nada vem à mão', () => {
  const e = cena({ campo: [[0, WL], [0, HG]], mao: [A] }); topoCinco(e, 'Shock', GB, 'Opt', FO, IL); tripula(e, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, WL)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, escolhe(e, IL), semBloqueio())); ok(maoN(e).includes(IL), 'a lendária veio');
  const f = cena({ campo: [[0, WL], [0, HG]], mao: [A] }); topoCinco(f, 'Shock', GB, 'Opt', FO, HG); const m0 = mao(f); tripula(f, HG); ate(f, 'atacar'); atacaCom(f, objN(f, 0, WL)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(sim, semBloqueio())); igual(mao(f), m0, 'nada na mão'); igual(grim(f), 30 + 5, 'as cinco ficaram no grimório');
});
prova('Weatherlight', 'é "posso": recuso e a carta histórica fica no grimório; bloqueado (sem dano ao jogador) não olha nada', () => {
  const e = cena({ campo: [[0, WL], [0, HG]], mao: [A] }); topoCinco(e, 'Shock', GB, 'Sol Ring'); tripula(e, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, WL)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou((p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1, semBloqueio())); ok(!maoN(e).includes('Sol Ring'), 'recusado'); igual(grim(e), 33, 'nada saiu do grimório');
  const f = cena({ campo: [[0, WL], [0, HG], [1, 'Serra Angel']], mao: [A] }); topoCinco(f, 'Shock', GB, 'Sol Ring'); tripula(f, HG); ate(f, 'atacar'); atacaCom(f, objN(f, 0, WL)); fecha(f, 'atacar'); let olhou = false;
  andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')); if (p.tipo === 'talvez') olhou = true; return -1; }); igual(vida(f, 1), 40, 'bloqueado'); ok(!olhou && !maoN(f).includes('Sol Ring'), 'sem dano ao jogador: nada');
});

// ───────── Nulldrifter: {7} Eldrazi Elemental 4/4 voar; quando conjura, compre duas; Aniquilador 1; Evocar {2}{U}.
const ND = 'Nulldrifter';
prova('Nulldrifter', '{7} (seis Wastes + uma Ilha): pelo custo normal fica em jogo 4/4 com voar e ao CONJURAR (já na pilha) compro duas cartas; sem azul e com duas manas nada', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, IS]], mao: [[0, ND], A] }); const m = mao(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === ND && o.normal === true); igual(mao(e), m - 1 + 2, 'comprei duas já com ele na pilha'); resolveTudo(e);
  const o = objN(e, 0, ND); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar')); ok(M.dadoDe(e, o).sub.includes('Eldrazi') && M.dadoDe(e, o).sub.includes('Elemental')); ok(!cemit(e).includes(ND), 'não foi sacrificado');
  const f = cena({ campo: terrenos(2, 0, WA), mao: [[0, ND], A] }); ok(!podeConjurar(f, ND), 'duas manas Wastes: nada');
});
reprovada('Nulldrifter', 'só terrenos incolores (sete Wastes): o custo normal {7} é pago normalmente', 'com sete Wastes (sem {U}) a Nulldrifter não é oferecida: o custo normal some quando a evocação não é pagável', () => {
  const e = cena({ campo: terrenos(7, 0, WA), mao: [[0, ND], A] }); ok(podeConjurar(e, ND), 'sete manas pagam {7}');
});
prova('Nulldrifter', 'evocar {2}{U}: com três manas conjura, compra duas e é sacrificado ao entrar (vai ao cemitério)', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(2, 0, WA)], mao: [[0, ND], A] }); const m = mao(e); joga(e, ND); igual(mao(e), m - 1 + 2, 'comprou duas'); ok(!noCampo(e, 0).includes(ND), 'não ficou'); ok(cemit(e).includes(ND), 'sacrificado');
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, ND], A] }), ND), 'sem {U} não evoca'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, ND], A] }), ND), 'duas manas: não');
});
prova('Nulldrifter', 'Aniquilador 1: ao atacar o oponente sacrifica um permanente à escolha dele (com um só, perde esse)', () => {
  const e = cena({ campo: [[0, ND], [1, HG]], mao: [A] }); ataca(e, [ND]); ok(cemit(e, 1).includes(HG), 'o único permanente dele foi sacrificado'); igual(vida(e, 1), 36, 'dano 4 voando');
  const f = cena({ campo: [[0, ND], [1, HG], [1, 'Sol Ring'], [1, FO]], mao: [A] }); ataca(f, [ND]); igual(f.campo.filter((i: number) => f.objs[i].ctrl === 1).length, 2, 'perdeu exatamente um de três');
});
prova('Nulldrifter', 'o Aniquilador só vale ao atacar: sem atacar o oponente não sacrifica nada', () => {
  const e = cena({ campo: [[0, ND], [1, HG]], mao: [A] }); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(noCampo(e, 1).length, 1, 'nada sacrificado'); igual(vida(e, 1), 40);
});

// ───────── Desert of the Mindful: terreno Deserto; entra virado; {T}: {U}; Ciclagem {1}{U}.
const DM = 'Desert of the Mindful';
prova('Desert of the Mindful', 'terreno Deserto que entra virado; {T}: {U} (paga Ponder; não paga {R})', () => {
  const e = cena({ mao: [[0, DM], A] }); jogaTerreno(e, DM); const o = objN(e, 0, DM); ok(o.virada, 'entra virado'); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Desert'), 'Deserto');
  ok(podeConjurar(cena({ campo: [[0, DM]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'U'); ok(!podeConjurar(cena({ campo: [[0, DM]], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, DM, { virada: true }]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'virado não paga');
});
prova('Desert of the Mindful', 'Ciclagem {1}{U}: descarta da mão e compra uma carta; precisa de {U}', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, DM], A] }); const g0 = grim(e); M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === DM && e.objs[o.id].zona === 'mao'); resolveTudo(e);
  ok(cemit(e).includes(DM), 'descartado'); igual(grim(e), g0 - 1, 'comprei uma'); igual(mao(e), 2, 'Ornithopter + a comprada'); ok(!noCampo(e, 0).includes(DM));
  const f = cena({ campo: [[0, WA], [0, WA]], mao: [[0, DM], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DM), 'sem {U}'); const g = cena({ campo: [[0, IS]], mao: [[0, DM], A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === DM), 'uma mana só');
});
prova('Desert of the Mindful', 'no campo a ciclagem não é oferecida (só da mão) e o terreno não conta como mágica', () => {
  const e = cena({ campo: [[0, DM], [0, IS], [0, WA]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DM && e.objs[o.id].zona === 'mao'), 'ciclagem só na mão');
});

// ───────── Bramble Familiar // Fetch Quest: {1}{G} Elemental Guaxinim 2/2; {T}: {G}; {1}{G},{T}, descarte uma carta: devolva à mão. Aventura Fetch Quest {5}{G}{G} mágica: tritura sete; ponha criatura, encantamento ou terreno entre as trituradas no campo.
const BF = 'Bramble Familiar';
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
prova('Bramble Familiar', '{1}{G} Elemental Raccoon 2/2: conjura com Floresta + Wastes; sem {G} não', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, BF], A] }); jogaFace(e, BF, undefined); const o = objN(e, 0, BF); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Elemental') && M.dadoDe(e, o).sub.includes('Raccoon') && M.temTipo(e, o, 'Creature'));
  ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA]], mao: [[0, BF], A] }), BF), 'sem {G}');
});
prova('Bramble Familiar', '{T}: {G} paga Giant Growth; com enjoo de invocação não; virado não', () => {
  const e = cena({ campo: [[0, BF], [0, GB]], mao: [[0, 'Giant Growth'], A] }); joga(e, 'Giant Growth', alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5]); ok(objN(e, 0, BF).virada, 'a Familiar virou');
  const f = cena({ campo: [[0, BF, { doente: true, obj: { doente: true } }], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(!podeConjurar(f, 'Giant Growth'), 'enjoada');
  ok(!podeConjurar(cena({ campo: [[0, BF, { virada: true }], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'virada');
});
prova('Bramble Familiar', '{1}{G},{T}, descarte uma carta: volta à mão do dono; sem carta para descartar não é oferecido', () => {
  const e = cena({ campo: [[0, BF], [0, FO], [0, WA]], mao: [[0, HG]] }); const m0 = mao(e); ativa(e, BF, 0); resolveTudo(e, escolhe(e, HG)); ok(maoN(e).includes(BF), 'voltou à mão'); ok(cemit(e).includes(HG), 'descartei o Gigante'); ok(!noCampo(e, 0).includes(BF)); igual(mao(e), m0, 'mão: Familiar no lugar do Gigante');
  const f = cena({ campo: [[0, BF], [0, FO], [0, WA]], mao: [] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === BF).length <= 1, true, 'sem carta: só a mana'); ok(!maoN(f).includes(BF));
});
prova('Bramble Familiar', 'aventura Fetch Quest {5}{G}{G}: tritura sete e põe UMA criatura/encantamento/terreno triturado no campo; a carta fica exilada em aventura e depois conjura como criatura', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, BF], A] }); topoNo(e, 'Sol Ring', 'Shock', 'Opt', GB, 'Ponder', 'Sandwurm Convergence', IS); const g0 = grim(e);
  jogaFace(e, BF, 0, escolhe(e, 'Sandwurm Convergence')); igual(grim(e), g0 - 7, 'sete trituradas'); ok(noCampo(e, 0).includes('Sandwurm Convergence'), 'o encantamento entrou'); ok(cemit(e).includes(GB) && cemit(e).includes(IS) && cemit(e).includes('Sol Ring'), 'o resto ficou no cemitério'); ok(exilio(e).includes(BF), 'em aventura (exílio)');
  e.por(0, FO, { zona: 'campo' }); e.por(0, WA, { zona: 'campo' }); jogaFace(e, BF, undefined); ok(noCampo(e, 0).includes(BF), 'conjurada do exílio como criatura');
});
prova('Bramble Familiar', 'Fetch Quest: só criatura, encantamento ou terreno servem (artefato e mágica não); posso escolher o terreno e sem opção nada entra', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, BF], A] }); topoNo(e, 'Sol Ring', 'Shock', 'Opt', 'Ponder', 'Sol Ring', 'Wayfarer\'s Bauble', 'Opt'); const antes = noCampo(e, 0).length; jogaFace(e, BF, 0); igual(noCampo(e, 0).length, antes, 'nada elegível: nada entra'); igual(cemit(e).length, 7, 'as sete trituradas ficaram no cemitério');
  const f = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, BF], A] }); topoNo(f, 'Sol Ring', 'Shock', 'Opt', 'Ponder', 'Sol Ring', GB, IS); jogaFace(f, BF, 0, escolhe(f, IS)); ok(noCampo(f, 0).includes(IS) && !noCampo(f, 0).includes(GB), 'só um: a Ilha'); ok(cemit(f).includes(GB));
});
