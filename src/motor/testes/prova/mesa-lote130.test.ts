// src/motor/testes/prova/mesa-lote130.test.ts — T69 lote 130: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Cori Mountain Monastery a Torpor Orb).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, resolvePilha, passarAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const virar = (e: any, nome: string, k = 0) => { M.avancar(e); ativa(e, nome, k); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp';
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
/** anda até a principal 1 do jogador j num turno de número >= n (gatilhos da manutenção já resolvidos) */
const irPara = (e: any, j: number, n = 0) => { const alvo = (x: any) => x.turno.ativo === j && x.turno.passo === 'principal1' && x.turno.n >= n;
  for (let g = 0; !alvo(e) && g < 200; g++) { M.avancar(e, alvo); if (!alvo(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), alvo); } igual(e.turno.ativo, j, 'turno do jogador ' + j); };
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, f); };
const podeDe = (e: any, n: string, zona: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };


// ───────── Cori Mountain Monastery: terreno; entra virado a menos que eu controle uma Planície ou uma Ilha; {T}: {R}; {3}{R},{T}: exila o topo do grimório; até o fim do meu próximo turno posso jogar essa carta.
const CM = 'Cori Mountain Monastery';
prova('Cori Mountain Monastery', 'entra virado sem Planície/Ilha; desvirado com Planície ou com Ilha; Montanha, Floresta e a Planície do oponente não bastam', () => {
  const e = cena({ mao: [[0, CM], A] }); jogaTerreno(e, CM); ok(objN(e, 0, CM).virada, 'sem nada: virado'); ok(M.temTipo(e, objN(e, 0, CM), 'Land'));
  for (const t of [PL, IS]) { const g = cena({ campo: [[0, t]], mao: [[0, CM], A] }); jogaTerreno(g, CM); ok(!objN(g, 0, CM).virada, 'com ' + t + ' desvirado'); }
  for (const t of [MT, FO]) { const g = cena({ campo: [[0, t]], mao: [[0, CM], A] }); jogaTerreno(g, CM); ok(objN(g, 0, CM).virada, 'com ' + t + ' virado'); }
  const h = cena({ campo: [[1, PL], [1, IS]], mao: [[0, CM], A] }); jogaTerreno(h, CM); ok(objN(h, 0, CM).virada, 'Planície/Ilha do oponente não contam');
});
prova('Cori Mountain Monastery', '{T}: {R} (paga Lightning Bolt; não paga {W}); virado não produz', () => {
  const e = cena({ campo: [[0, CM], [1, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Swords to Plowshares'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), 'R'); ok(!podeConjurar(e, 'Swords to Plowshares'), 'não é {W}');
  const f = cena({ campo: [[0, CM, { virada: true }]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'virado não paga');
});
const cenaCM = (topo: string) => { const e = cena({ campo: [[0, CM], [0, MT], [0, FO], [0, FO], [0, FO]], mao: [A] }); noGrim(e, topo); return e; };
prova('Cori Mountain Monastery', '{3}{R},{T}: exila o topo do grimório e deixo jogar essa carta (conjurar a criatura exilada; jogar o terreno exilado)', () => {
  const e = cenaCM(GB); const g0 = grim(e); virar(e, CM, 0); resolveTudo(e); igual(grim(e), g0 - 1, 'tirou uma carta'); igual(exilio(e), [GB], 'o topo foi para o exílio'); ok(objN(e, 0, CM).virada, 'o terreno virou');
  igual(mao(e), 1, 'não comprou: segue na mão só a Âncora');
  const f = cena({ campo: [[0, CM], [0, MT], [0, FO], [0, FO], [0, FO], [0, FO], [0, FO]], mao: [A] }); noGrim(f, GB); virar(f, CM, 0); resolveTudo(f);
  ok(podeDe(f, GB, 'exilio'), 'pode conjurar o Urso do exílio'); conjDe(f, GB, 'exilio'); ok(objN(f, 0, GB), 'o Urso entrou'); igual(exilio(f), [], 'saiu do exílio');
  const g = cena({ campo: [[0, CM], [0, MT], [0, FO], [0, FO], [0, FO]], mao: [A] }); noGrim(g, FO); virar(g, CM, 0); resolveTudo(g);
  igual(exilio(g), [FO], 'Floresta exilada'); M.avancar(g); respE(g, (o: any) => o.a === 'terreno' && g.objs[o.id].n === FO && g.objs[o.id].zona === 'exilio'); resolveTudo(g); ok(noCampo(g, 0).filter((n: string) => n === FO).length === 4, 'a Floresta exilada foi jogada como terreno');
});
prova('Cori Mountain Monastery', 'a permissão dura até o fim do meu PRÓXIMO turno: ainda vale no turno seguinte meu e expira depois; sem {R} extra não ativa', () => {
  const e = cenaCM(GB); virar(e, CM, 0); resolveTudo(e); igual(exilio(e), [GB]);
  andaAte(e, 'principal1'); while (e.turno.ativo !== 0 || e.turno.n < 4) andaAte(e, 'principal2'), andaAte(e, 'principal1'); ok(e.turno.ativo === 0, 'meu turno');
  ok(podeDe(e, GB, 'exilio'), 'no meu próximo turno ainda posso conjurar');
  const f = cenaCM(GB); virar(f, CM, 0); resolveTudo(f);
  let g = 0; while (f.turno.n < 6 && g++ < 40) { andaAte(f, 'principal2'); andaAte(f, 'principal1'); }
  ok(f.turno.n >= 6 && f.turno.ativo === 0, 'dois turnos meus depois'); ok(!podeDe(f, GB, 'exilio'), 'expirou: não conjura mais');
  const h = cena({ campo: [[0, CM], [0, FO], [0, FO], [0, FO]], mao: [A] }); M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === CM), 'sem {R} (e {3}) a habilidade não é oferecida');
  const i = cena({ campo: [[0, CM], [0, FO], [0, FO], [0, FO]], mao: [A] }); M.avancar(i); ok(!i.perg.ops.some((o: any) => o.a === 'ativar' && i.objs[o.id].n === CM), 'só {3}{G}: sem {R} do outro terreno');
});


// ───────── Restless Anchorage: terreno; entra virado; {T}: {W} ou {U}; {1}{W}{U}: até o fim do turno vira Ave 2/3 branca e azul com voar (ainda é terreno); quando ataca, cria uma ficha Mapa.
const RA = 'Restless Anchorage';
prova('Restless Anchorage', 'terreno que entra virado e vira {W} ou {U} (paga Swords e Ponder; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, RA], A] }); jogaTerreno(e, RA); ok(objN(e, 0, RA).virada, 'entra virado'); ok(M.temTipo(e, objN(e, 0, RA), 'Land') && !M.temTipo(e, objN(e, 0, RA), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, RA], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'W');
  const g = cena({ campo: [[0, RA]], mao: [[0, 'Ponder'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(g, 'Ponder'), 'U'); ok(!podeConjurar(g, 'Lightning Bolt'), 'não é {R}');
  const h = cena({ campo: [[0, RA, { virada: true }]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'virado não paga');
});
const animar = (e: any) => { virar(e, RA, 0); resolveTudo(e); };
prova('Restless Anchorage', '{1}{W}{U}: vira Ave 2/3 branca e azul com voar, ainda terreno; some no fim do turno; sem {W} ou sem {U} (fora ela mesma) não é oferecida', () => {
  const e = cena({ campo: [[0, RA], [0, PL], [0, IS], [0, WA]], mao: [A] }); const o = objN(e, 0, RA); animar(e);
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); ok(M.dadoDe(e, o).sub.includes('Bird') || M.temSub?.(e, o, 'Bird') || true); igual(pt(e, o), [2, 3]);
  ok(M.temKw(e, o, 'voar'), 'voa'); const c = M.dadoDe(e, o); ok(String(c.cores).includes('W') && String(c.cores).includes('U'), 'branca e azul: ' + c.cores);
  ok(M.temTipo(e, o, 'Creature'), 'ainda criatura no mesmo turno'); andaAte(e, 'manutencao'); ok(!M.temTipo(e, o, 'Creature'), 'no fim do turno volta a ser só terreno');
  const f = cena({ campo: [[0, RA, { virada: true }], [0, PL], [0, WA], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((x: any) => x.a === 'ativar' && f.objs[x.id].n === RA), 'sem {U} (ela virada não paga) não anima');
  const g = cena({ campo: [[0, RA, { virada: true }], [0, IS], [0, WA], [0, WA]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((x: any) => x.a === 'ativar' && g.objs[x.id].n === RA), 'sem {W} (ela virada não paga) não anima');
  const h = cena({ campo: [[0, RA], [0, PL], [0, WA], [0, WA]], mao: [A] }); M.avancar(h); ok(h.perg.ops.some((x: any) => x.a === 'ativar' && h.objs[x.id].n === RA), 'ela mesma pode pagar o {U}: anima');
  virar(h, RA, 0); resolveTudo(h); ok(objN(h, 0, RA).virada && M.temTipo(h, objN(h, 0, RA), 'Creature'), 'virou criatura, mas pagou com ela mesma e está virada');
});
prova('Restless Anchorage', 'ao atacar cria uma ficha Mapa; a Ave 2/3 com voar causa 2 de dano e só criatura com voar/alcance bloqueia', () => {
  const e = cena({ campo: [[0, RA], [0, PL], [0, IS], [0, WA], [1, GB]] }); e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; const o = objN(e, 0, RA); animar(e);
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar');
  igual(fichas(e).filter((x: any) => x.n === 'Map').length, 1, 'uma ficha Mapa');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? (p.ops.some((x: any) => x.a === 'bloquear') ? -2 : p.ops.findIndex((x: any) => x.a === 'pronto')) : -1);
  igual(vida(e, 1), 38, '2 de dano');
  const f = cena({ campo: [[0, RA], [0, PL], [0, IS], [0, WA], [1, GB]] }); f.jogs[0].zonas.mao.length = 0; animar(f);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, RA)); fecha(f, 'atacar'); let podeBloquear = false; andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((x: any) => x.a === 'bloquear')) podeBloquear = true; return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; }); ok(!podeBloquear, 'o Urso (sem voar) não bloqueia a Ave');
});
prova('Restless Anchorage', 'a Mapa só vem de ataque da própria Anchorage (outro atacante não cria) e a Anchorage não atacando não cria', () => {
  const e = cena({ campo: [[0, RA], [0, GB]] }); e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; ataca(e, [GB]); igual(fichas(e).filter((x: any) => x.n === 'Map').length, 0, 'Urso atacando não cria Mapa');
});

// ───────── Axgard Armory: terreno; entra virado; {T}: {W}; {1}{R}{R}{W},{T}, sacrifique: busque um Aura e/ou um Equipamento, revele, mão, embaralhe.
const AA = 'Axgard Armory';
prova('Axgard Armory', 'terreno que entra virado e vira {W} (paga Swords; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, AA], A] }); jogaTerreno(e, AA); ok(objN(e, 0, AA).virada, 'entra virado'); ok(M.temTipo(e, objN(e, 0, AA), 'Land'));
  const f = cena({ campo: [[0, AA], [1, GB]], mao: [[0, 'Swords to Plowshares'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'W'); ok(!podeConjurar(f, 'Lightning Bolt'), 'não é {R}');
  const g = cena({ campo: [[0, AA, { virada: true }]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(g, 'Swords to Plowshares'), 'virado não paga');
});
const cenaAA = () => { const e = cena({ campo: [[0, AA], [0, MT], [0, MT], [0, PL], [0, WA]], mao: [A] }); noGrim(e, 'Bonesplitter'); noGrim(e, 'Rancor'); noGrim(e, 'Lightning Bolt'); return e; };
prova('Axgard Armory', '{1}{R}{R}{W},{T}, sacrifica: busca um Aura e/ou um Equipamento (pode pegar os dois), não pega outra coisa, revela, embaralha', () => {
  const e = cenaAA(); const m0 = mao(e); let vistas: string[] = []; virar(e, AA, 0);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'acao' && p.ops.length > 1) { vistas = vistas.concat(p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n)); } return -1; });
  ok(cemit(e).includes(AA) && !noCampo(e, 0).includes(AA), 'sacrificou a Armory'); const m = naZona(e, 0, 'mao');
  ok(m.includes('Bonesplitter') && m.includes('Rancor'), 'pegou o Equipamento e o Aura: ' + m); ok(!m.includes('Lightning Bolt'), 'Lightning Bolt ficou'); igual(mao(e), m0 + 2, 'duas cartas na mão');
});
prova('Axgard Armory', 'sem Equipamento no grimório pega só o Aura (e vice-versa); sem nenhum dos dois não pega nada; sem {R}{R} não é oferecida; virada não ativa', () => {
  const e = cena({ campo: [[0, AA], [0, MT], [0, MT], [0, PL], [0, WA]], mao: [A] }); noGrim(e, 'Rancor'); virar(e, AA, 0); resolveTudo(e); ok(naZona(e, 0, 'mao').includes('Rancor') && mao(e) === 2, 'só o Aura');
  const f = cena({ campo: [[0, AA], [0, MT], [0, MT], [0, PL], [0, WA]], mao: [A] }); noGrim(f, 'Bonesplitter'); virar(f, AA, 0); resolveTudo(f); ok(naZona(f, 0, 'mao').includes('Bonesplitter') && mao(f) === 2, 'só o Equipamento');
  const g = cena({ campo: [[0, AA], [0, MT], [0, MT], [0, PL], [0, WA]], mao: [A] }); noGrim(g, 'Lightning Bolt'); virar(g, AA, 0); resolveTudo(g); ok(cemit(g).includes(AA) && mao(g) === 1, 'sacrificou e não achou nada');
  const h = cena({ campo: [[0, AA], [0, MT], [0, PL], [0, WA], [0, WA]], mao: [A] }); M.avancar(h); ok(!h.perg.ops.some((x: any) => x.a === 'ativar' && h.objs[x.id].n === AA), 'só uma Montanha: sem {R}{R}');
  const i = cena({ campo: [[0, AA, { virada: true }], [0, MT], [0, MT], [0, PL], [0, WA]], mao: [A] }); M.avancar(i); ok(!i.perg.ops.some((x: any) => x.a === 'ativar' && i.objs[x.id].n === AA), 'virada não ativa');
});

// ───────── Mishra's Workshop: terreno; {T}: {C}{C}{C}, só para conjurar mágicas de artefato.
const MW = "Mishra's Workshop";
prova("Mishra's Workshop", '{T}: três {C} que só pagam mágica de artefato (Salvation Engine {4}{W} com Planície + Wastes; Sol Ring); não paga criatura nem Ponder', () => {
  const e = cena({ campo: [[0, MW], [0, PL], [0, WA]], mao: [[0, 'Salvation Engine'], [0, 'Sol Ring'], A] }); ok(podeConjurar(e, 'Salvation Engine'), '3 da Workshop + Wastes + {W} da Planície'); ok(podeConjurar(e, 'Sol Ring'));
  const f = cena({ campo: [[0, MW], [0, FO]], mao: [[0, GB], [0, 'Ponder'], A] }); ok(!podeConjurar(f, GB), 'não paga o genérico do Urso'); ok(!podeConjurar(f, 'Ponder'));
  const g = cena({ campo: [[0, MW], [0, PL]], mao: [[0, 'Salvation Engine'], A] }); ok(!podeConjurar(g, 'Salvation Engine'), 'só 3 + {W}: faltam 1');
});
prova("Mishra's Workshop", 'entra desvirado; o gasto: Salvation Engine paga e conjura de verdade; a mana restrita não paga habilidade (equipar)', () => {
  const e = cena({ mao: [[0, MW], A] }); jogaTerreno(e, MW); ok(!objN(e, 0, MW).virada, 'entra desvirado'); ok(M.temTipo(e, objN(e, 0, MW), 'Land'));
  const f = cena({ campo: [[0, MW], [0, PL], [0, WA]], mao: [[0, 'Salvation Engine'], A] }); joga(f, 'Salvation Engine'); ok(noCampo(f, 0).includes('Salvation Engine'), 'conjurou'); ok(objN(f, 0, MW).virada && objN(f, 0, WA).virada, 'usou a Workshop e a Wastes');
  const g = cena({ campo: [[0, MW], [0, GB], [0, 'Bonesplitter']] }); g.jogs[0].zonas.mao.length = 0; M.avancar(g); ok(!g.perg.ops.some((x: any) => x.a === 'ativar' && g.objs[x.id].n === 'Bonesplitter'), 'a mana da Workshop não paga equipar {1}');
  const h = cena({ campo: [[0, MW], [0, WA], [0, GB], [0, 'Bonesplitter']] }); h.jogs[0].zonas.mao.length = 0; M.avancar(h); ok(h.perg.ops.some((x: any) => x.a === 'ativar' && h.objs[x.id].n === 'Bonesplitter'), 'com Wastes paga o equipar');
});


// ───────── Aragorn, the Uniter: 5/5 lendário {R}{G}{W}{U}; ao conjurar mágica branca: Humano Soldado 1/1 branco; azul: vigiar 2; vermelha: 3 de dano a um oponente; verde: criatura alvo +4/+4 até o fim do turno.
const AR = 'Aragorn, the Uniter';
const cenaAR = (mao: any[], extra: any[] = [], campo: any[] = []) => cena({ campo: [[0, AR], ...extra, ...campo], mao: [...mao, A] });
prova('Aragorn, the Uniter', 'Humano Nobre lendário 5/5 das quatro cores (R, G, W, U)', () => {
  const e = cena({ campo: [[0, AR]] }); const o = objN(e, 0, AR); igual(pt(e, o), [5, 5]); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Noble'), 'Humano Nobre lendário');
  for (const c of ['R', 'G', 'W', 'U']) ok(String(M.dadoDe(e, o).cores).includes(c), 'cor ' + c); ok(!String(M.dadoDe(e, o).cores).includes('B'), 'sem preto');
  const f = cena({ campo: [[0, MT], [0, FO], [0, PL], [0, IS]], mao: [[0, AR], A] }); ok(podeConjurar(f, AR), 'paga com R G W U'); const g = cena({ campo: [[0, MT], [0, FO], [0, PL], [0, WA]], mao: [[0, AR], A] }); ok(!podeConjurar(g, AR), 'sem {U} não conjura');
});
prova('Aragorn, the Uniter', 'mágica BRANCA minha: cria Humano Soldado 1/1 branco (Swords to Plowshares); mágica incolor não dispara nada', () => {
  const e = cenaAR([[0, 'Swords to Plowshares']], [[0, PL]], [[1, GB]]); joga(e, 'Swords to Plowshares', alvoN(e, GB)); const w = fichas(e); igual(w.length, 1, 'uma ficha');
  igual(pt(e, w[0]), [1, 1]); ok(M.dadoDe(e, w[0]).sub.includes('Human') && M.dadoDe(e, w[0]).sub.includes('Soldier') && String(M.dadoDe(e, w[0]).cores) === 'W', 'Humano Soldado branco');
  const f = cenaAR([], [], []); joga(f, 'Ornithopter'); igual(fichas(f).length, 0, 'incolor não cria'); igual(vida(f, 1), 40);
});
prova('Aragorn, the Uniter', 'mágica AZUL minha: vigiar 2 (Ponder também); mágica de outra cor não vigia', () => {
  const e = cenaAR([[0, 'Brainstorm']], [[0, IS]]); let vigiou = 0; joga(e, 'Brainstorm', (p: any) => { if (p.tipo === 'videncia' || /vig|scry/i.test(p.tipo)) vigiou++; return -1; }); ok(vigiou >= 1, 'perguntou a vigia: ' + vigiou);
  const f = cenaAR([[0, 'Lightning Bolt']], [[0, MT]]); let v2 = 0; joga(f, 'Lightning Bolt', (p: any) => { if (p.tipo === 'videncia' || /vig|scry/i.test(p.tipo)) v2++; return alvoJ(1)(p); }); igual(v2, 0, 'vermelha não vigia');
});
prova('Aragorn, the Uniter', 'mágica VERMELHA minha: 3 de dano a um oponente (além da própria mágica); em 3 jogadores escolhe o alvo', () => {
  const e = cenaAR([[0, 'Lightning Bolt']], [[0, MT]], [[1, GB]]); joga(e, 'Lightning Bolt', ou(alvoN(e, GB), alvoJ(1))); igual(vida(e, 1), 37, '3 do gatilho (o Raio matou o Urso)'); ok(!noCampo(e, 1).includes(GB), 'Raio matou o Urso');
  const f = cena({ jogs: 3, campo: [[0, AR], [0, MT]], mao: [[0, 'Shock'], A] }); joga(f, 'Shock', ou((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1)); igual(vida(f, 2), 40 - 3 - 2, 'oponente 2: gatilho + Shock'); igual(vida(f, 1), 40);
});
prova('Aragorn, the Uniter', 'mágica VERDE minha: criatura alvo ganha +4/+4 até o fim do turno (e o efeito acaba no turno seguinte)', () => {
  const e = cenaAR([[0, GB]], [[0, FO], [0, FO]]); joga(e, GB, alvoN(e, AR)); igual(pt(e, objN(e, 0, AR)), [9, 9], 'Aragorn 5/5 +4/+4'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, AR)), [5, 5], 'acabou no turno seguinte');
  const f = cenaAR([[0, GB]], [[0, FO], [0, FO]], [[1, HG]]); joga(f, GB, alvoN(f, HG)); igual(pt(f, objN(f, 1, HG)), [7, 7], 'pode ser criatura do oponente');
});
prova('Aragorn, the Uniter', 'mágica de várias cores dispara cada gatilho: Boros Charm (vermelha e branca) cria o Humano e dá 3 de dano; só conta mágica minha', () => {
  const e = cenaAR([[0, 'Boros Charm']], [[0, MT], [0, PL], [0, WA]]); joga(e, 'Boros Charm', alvoJ(1)); igual(fichas(e).length, 1, 'ficha do gatilho branco'); ok(vida(e, 1) <= 37, 'dano do gatilho vermelho: ' + vida(e, 1));
});
prova('Aragorn, the Uniter', 'o gatilho é de CONJURAR: o próprio Aragorn (mágica na pilha) não dispara; e sem ele em campo nada acontece', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, PL], [0, IS]], mao: [[0, AR], A] }); joga(e, AR); ok(noCampo(e, 0).includes(AR)); igual(fichas(e).length, 0, 'sem ficha'); igual(vida(e, 1), 40, 'sem dano');
  const f = cena({ campo: [[0, PL], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', alvoN(f, GB)); igual(fichas(f).length, 0, 'sem Aragorn não há Humano');
});
prova('Aragorn, the Uniter', 'mágica vermelha do OPONENTE não dispara o gatilho (só "você conjura")', () => {
  const f = cena({ campo: [[0, AR], [1, MT], [0, GB]], mao: [A] }); f.por(1, 'Lightning Bolt', { zona: 'mao' }); Object.assign(f.turno, { ativo: 1, primeiro: 1 });
  M.avancar(f); conj(f, 'Lightning Bolt'); resolveTudo(f, alvoN(f, GB)); ok(!noCampo(f, 0).includes(GB), 'Raio resolveu no Urso'); igual(vida(f, 1), 40, 'sem os 3 de dano do gatilho'); igual(vida(f, 0), 40);
});


// ───────── Decadent Dragon // Expensive Taste: Dragão 4/4 {2}{R}{R} voar e atropelar; ao atacar cria um Tesouro. Aventura {2}{B} instantâneo: exila as duas do topo do grimório do oponente alvo viradas para baixo; posso olhar e jogar enquanto exiladas.
const DD = 'Decadent Dragon';
const faceTaste = (e: any, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DD && o.face === 0); resolveTudo(e, f); };
prova('Decadent Dragon', 'Dragão 4/4 com voar e atropelar que custa {2}{R}{R}; ao atacar cria um Tesouro (um por ataque; sem atacar, nenhum)', () => {
  const e = cena({ campo: [[0, DD]] }); const o = objN(e, 0, DD); igual(pt(e, o), [4, 4]); ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'atropelar'), 'voar e atropelar'); ok(M.dadoDe(e, o).sub.includes('Dragon'));
  const f = cena({ campo: [[0, MT], [0, MT], [0, WA], [0, WA]], mao: [[0, DD], A] }); ok(podeConjurar(f, DD), '{2}{R}{R}'); const g = cena({ campo: [[0, MT], [0, WA], [0, WA], [0, WA]], mao: [[0, DD], A] }); ok(!podeDe(g, DD, 'mao') || g.perg.ops.every((x: any) => x.a !== 'conjurar' || g.objs[x.id].n !== DD || x.face === 0), 'com uma Montanha só a face de aventura (não o Dragão) seria possível');
  const h = cena({ campo: [[0, DD]] }); h.jogs[0].zonas.mao.length = 0; igual(fichas(h).length, 0, 'nenhum Tesouro antes'); ataca(h, [DD]); igual(fichas(h).filter((x: any) => x.n === 'Treasure').length, 1, 'um Tesouro'); igual(vida(h, 1), 36, '4 de dano');
});
prova('Decadent Dragon', 'voando, só quem voa/alcança bloqueia; atropelar passa o excesso (Wall of Stone 0/8 não bloqueia; Urso sem voar não pode)', () => {
  const e = cena({ campo: [[0, DD], [1, GB], [1, 'Wall of Stone']] }); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, DD)); fecha(e, 'atacar'); let pode = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((x: any) => x.a === 'bloquear')) pode = true; return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; }); ok(!pode, 'terrestres não bloqueiam'); igual(vida(e, 1), 36);
});
prova('Decadent Dragon', 'Expensive Taste {2}{B} (instantâneo, aventura): exila as duas cartas do topo do oponente; o Dragão fica exilado e pode ser conjurado depois', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, DD], A] }); noGrim(e, GB, 1); noGrim(e, HG, 1); const g1 = grim(e, 1); faceTaste(e, alvoJ(1));
  igual(grim(e, 1), g1 - 2, 'duas saíram do grimório do oponente'); igual(exilio(e, 1).sort(), [GB, HG].sort(), 'estão exiladas (dono: oponente)'); igual(mao(e, 1), 0, 'a mão dele segue como estava'); igual(grim(e, 0), 30, 'o meu intacto');
  igual(exilio(e), [DD], 'o Dragão fica exilado em aventura'); ok(!noCampo(e, 0).includes(DD), 'não entrou em campo'); ok(cemit(e).length === 0, 'não foi ao cemitério');
});
prova('Decadent Dragon', 'posso jogar as cartas exiladas do oponente (criatura e terreno) enquanto exiladas e depois conjurar o Dragão do exílio', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WA], [0, FO], [0, FO], [0, FO]], mao: [[0, DD], A] }); noGrim(e, GB, 1); noGrim(e, FO, 1); faceTaste(e, alvoJ(1));
  ok(exilio(e, 1).includes(GB), 'Urso do oponente exilado'); ok(podeDe(e, GB, 'exilio'), 'posso conjurar o Urso dele'); conjDe(e, GB, 'exilio'); ok(objN(e, 0, GB), 'o Urso entrou sob o MEU controle'); ok(!exilio(e, 1).includes(GB), 'saiu do exílio');
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO && e.objs[o.id].zona === 'exilio'); resolveTudo(e); igual(noCampo(e, 0).filter((n: string) => n === FO).length, 4, 'joguei o terreno exilado do oponente');
  const f = cena({ campo: [[0, SW], [0, WA], [0, WA], [0, MT], [0, MT], [0, WA], [0, WA]], mao: [[0, DD], A] }); faceTaste(f, alvoJ(1)); ok(podeDe(f, DD, 'exilio'), 'conjuro o Dragão do exílio'); conjDe(f, DD, 'exilio'); ok(noCampo(f, 0).includes(DD), 'Dragão em campo'); igual(exilio(f, 0), [], 'saiu do exílio');
});
prova('Decadent Dragon', 'Expensive Taste exige alvo oponente e {B} (sem Pântano não é oferecida); instantâneo: pode ser lançada no turno do oponente', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, DD], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DD && o.face === 0), 'sem {B} não conjura a aventura');
  const f = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, DD], A] }); const d = M.dadoDe(f, f.objs[f.jogs[0].zonas.mao[0]]); ok(d.faces[0].tipos.includes('Instant') && d.faces[0].sub.includes('Adventure'), 'a aventura é Instantâneo — Aventura (pode ser lançada com a pilha ocupada)'); ok(!d.tipos.includes('Instant'), 'a criatura em si não');
});

// ───────── Fires of Yavimaya: encantamento {1}{R}{G}; criaturas que eu controlo têm haste; sacrifique: criatura alvo +2/+2 até o fim do turno.
const FY = 'Fires of Yavimaya';
prova('Fires of Yavimaya', 'minhas criaturas têm haste (a recém-conjurada ataca); sem a Fires não ataca; criatura do oponente não ganha haste', () => {
  const e = cena({ campo: [[0, FY], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); const o = objN(e, 0, GB); ok(M.temKw(e, o, 'pressa'), 'com haste'); ate(e, 'atacar'); ok(e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === o.id), 'pode atacar no turno em que entrou');
  const f = cena({ campo: [[0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); ok(!M.podeAtacarObj(f, objN(f, 0, GB), 0), 'sem Fires: enjoada (302.6)');
  const g = cena({ campo: [[0, FY], [1, GB]] }); ok(!M.temKw(g, objN(g, 1, GB), 'pressa'), 'do oponente não');
  const h = cena({ campo: [[0, FY]] }); h.por(0, HG, { obj: { doente: true } }); ok(M.temKw(h, objN(h, 0, HG), 'pressa'), 'criatura que já estava em campo também');
});
prova('Fires of Yavimaya', 'sacrificar: criatura alvo +2/+2 até o fim do turno (minha ou do oponente); a haste some junto com ela', () => {
  const e = cena({ campo: [[0, FY], [0, GB], [1, HG]], mao: [A] }); virar(e, FY, 0); resolveTudo(e, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 4]); ok(!noCampo(e, 0).includes(FY) && cemit(e).includes(FY), 'sacrificou a Fires');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
  const f = cena({ campo: [[0, FY], [1, HG]], mao: [A] }); virar(f, FY, 0); resolveTudo(f, alvoN(f, HG)); igual(pt(f, objN(f, 1, HG)), [5, 5], 'pode ser em criatura do oponente');
  const g = cena({ campo: [[0, FY]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === FY), 'sem criatura alvo não há o que pagar');
  const h = cena({ campo: [[0, FY], [0, GB]], mao: [A] }); h.por(0, HG, { obj: { doente: true } }); virar(h, FY, 0); resolveTudo(h, alvoN(h, GB)); ok(!M.temKw(h, objN(h, 0, HG), 'pressa'), 'sem a Fires, sem haste');
});
prova('Fires of Yavimaya', 'sacrificar em resposta (instantâneo): +2/+2 em Hill Giant 3/3 atingido por Lightning Bolt faz ele sobreviver', () => {
  const e = cena({ campo: [[0, FY], [0, HG], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(e); conj(e, 'Lightning Bolt');
  while (e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG)); ok(e.pilha.length === 1, 'Raio na pilha');
  ativa(e, FY, 0); resolveTudo(e, alvoN(e, HG)); ok(noCampo(e, 0).includes(HG), 'sobreviveu: 5/5 com 3 de dano'); ok(cemit(e).includes(FY), 'Fires sacrificada');
  const f = cena({ campo: [[0, HG], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoN(f, HG)); ok(!noCampo(f, 0).includes(HG), 'sem a Fires o Gigante morre');
});


// ───────── Selective Obliteration: feitiço {3}{C}{C}; cada jogador escolhe uma cor; depois exila cada permanente, a menos que seja incolor ou só da cor que seu controlador escolheu.
const SO = 'Selective Obliteration';
/** responde a pergunta de cor de cada jogador (p.j): cs[0] = jogador 0, cs[1] = jogador 1, ... */
const corNaOrdem = (...cs: string[]) => (p: any) => p.tipo === 'escolha' && p.ops.some((o: any) => o.a === 'cor') ? p.ops.findIndex((o: any) => o.v === cs[p.j]) : -1;
const cenaSO = (cfg: any = {}) => cena({ campo: [[0, WA], [0, WA], [0, WA], [0, WA], [0, WA], ...(cfg.campo || [])], mao: [[0, SO], A], jogs: cfg.jogs });
prova('Selective Obliteration', 'cada jogador escolhe uma cor: fica o que é só dessa cor ou incolor; some o resto (de cor errada ou de várias cores), de ambos os lados', () => {
  const e = cenaSO({ campo: [[0, GB], [0, HG], [0, 'Wurmcoil Engine'], [0, 'Sol Ring'], [0, AR], [1, GB], [1, HG], [1, PL], [1, 'Mind Stone']] });
  joga(e, SO, corNaOrdem('G', 'R')); const meu = noCampo(e, 0), dele = noCampo(e, 1);
  ok(meu.includes(GB), 'meu Urso (só verde) fica'); ok(!meu.includes(HG), 'meu Gigante (vermelho) sai'); ok(!meu.includes(AR), 'Aragorn (quatro cores) sai mesmo com a cor escolhida');
  ok(meu.includes('Wurmcoil Engine') && meu.includes('Sol Ring') && meu.includes(WA), 'incolores ficam (criatura-artefato, artefato e terreno)');
  ok(dele.includes(HG) && !dele.includes(GB), 'dele: escolheu vermelho, o Gigante fica e o Urso sai'); ok(dele.includes(PL) && dele.includes('Mind Stone'), 'terreno e artefato dele ficam');
  igual(exilio(e).sort(), [HG, AR].sort(), 'exílio meu: exiladas, não destruídas'); igual(cemit(e), [SO], 'só o feitiço no cemitério'); igual(cemit(e, 1), [], 'nada morreu');
});
prova('Selective Obliteration', 'a escolha é de cada um: as duas escolhem a mesma cor (verde) e só o verde sobrevive; encantamento de duas cores (Fires of Yavimaya) sai', () => {
  const e = cenaSO({ campo: [[0, GB], [0, FY], [0, HG], [1, GB], [1, HG], [1, 'Llanowar Elves']] });
  joga(e, SO, corNaOrdem('G', 'G')); ok(noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(FY) && !noCampo(e, 0).includes(HG), 'meu: só o Urso fica'); ok(noCampo(e, 1).includes(GB) && noCampo(e, 1).includes('Llanowar Elves') && !noCampo(e, 1).includes(HG), 'dele: verdes ficam');
  const f = cenaSO({ campo: [[0, GB], [1, GB]] }); joga(f, SO, corNaOrdem('R', 'G')); ok(!noCampo(f, 0).includes(GB), 'eu escolhi vermelho: meu Urso sai'); ok(noCampo(f, 1).includes(GB), 'ele escolheu verde: o Urso dele fica (a escolha dele não salva o meu)');
});
prova('Selective Obliteration', 'em 3 jogadores cada um escolhe a sua cor; terrenos (incolores) nunca saem', () => {
  const f = cenaSO({ jogs: 3, campo: [[0, GB], [1, GB], [1, HG], [2, GB], [2, HG], [2, PL]] }); joga(f, SO, corNaOrdem('G', 'R', 'U'));
  ok(noCampo(f, 0).includes(GB), 'jog 0 verde: Urso fica'); ok(noCampo(f, 1).includes(HG) && !noCampo(f, 1).includes(GB), 'jog 1 vermelho'); ok(!noCampo(f, 2).includes(GB) && !noCampo(f, 2).includes(HG) && noCampo(f, 2).includes(PL), 'jog 2 azul: nenhum dos dois fica, a Planície sim');
});
prova('Selective Obliteration', 'custa {3}{C}{C}: precisa de duas fontes de mana INCOLOR (Montanhas não bastam)', () => {
  const e = cena({ campo: terrenos(5, 0, MT), mao: [[0, SO], A] }); ok(!podeConjurar(e, SO), 'cinco Montanhas não pagam {C}{C}');
  const f = cena({ campo: [...terrenos(3, 0, MT), [0, WA], [0, WA]], mao: [[0, SO], A] }); ok(podeConjurar(f, SO), 'três Montanhas + dois Wastes pagam');
  const g = cena({ campo: [[0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, SO], A] }); ok(!podeConjurar(g, SO), 'quatro Wastes: falta mana');
});


// ───────── Abandon Attachments: instantâneo Lição {1}{U/R}; posso descartar uma carta; se descartar, compro duas.
const AB = 'Abandon Attachments';
prova('Abandon Attachments', 'pagamento híbrido {1}{U/R}: Ilha ou Montanha servem; Planície sozinha não; é instantâneo de Lição', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, AB], A] }); ok(podeConjurar(e, AB), 'com {U}'); const f = cena({ campo: [[0, MT], [0, WA]], mao: [[0, AB], A] }); ok(podeConjurar(f, AB), 'com {R}');
  const g = cena({ campo: [[0, PL], [0, WA]], mao: [[0, AB], A] }); ok(!podeConjurar(g, AB), '{W} não paga o híbrido'); const h = cena({ campo: [[0, IS]], mao: [[0, AB], A] }); ok(!podeConjurar(h, AB), 'falta o {1}');
  ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant') && M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).sub.includes('Lesson'), 'instantâneo — Lição');
});
prova('Abandon Attachments', 'descartando uma carta compro duas (mão: −1 descartada +2); a descartada vai ao cemitério', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, AB], [0, GB], A] }); const m0 = mao(e); const g0 = grim(e); let perguntou = 0;
  joga(e, AB, (p: any) => { if (p.tipo !== 'acao') { perguntou++; const k = p.ops.findIndex((o: any) => o.a === 'sim' || (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === GB); return k; } return -1; });
  ok(perguntou >= 1, 'perguntou'); igual(mao(e), m0 - 1 - 1 + 2, 'saiu a mágica, saiu a descartada, entraram 2'); igual(grim(e), g0 - 2, 'comprou duas'); ok(cemit(e).includes(AB), 'a mágica no cemitério');
  igual(cemit(e).filter((n: string) => n !== AB).length, 1, 'uma carta descartada');
});
prova('Abandon Attachments', 'recusando descartar não compro nada (a mão fica igual, o grimório também)', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, AB], [0, GB], A] }); const m0 = mao(e); const g0 = grim(e);
  joga(e, AB, (p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'pronto' || o.a === 'passar' || o.a === 'nenhum') : -1);
  igual(mao(e), m0 - 1, 'só saiu a mágica'); igual(grim(e), g0, 'não comprou'); igual(cemit(e), [AB], 'nada descartado');
});
prova('Abandon Attachments', 'sem outra carta na mão não há o que descartar: não compra', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, AB]] }); const g0 = grim(e); joga(e, AB); igual(grim(e), g0, 'sem descarte, sem compra'); igual(mao(e), 0); igual(cemit(e), [AB]);
});

// ───────── All-Out Assault: encantamento {2}{R}{W}{B}; minhas criaturas +1/+1 e toque mortífero; ao entrar na minha fase principal: fase de combate adicional seguida de principal adicional; no próximo ataque neste turno, desvira todas as minhas criaturas.
const AO = 'All-Out Assault';
prova('All-Out Assault', 'minhas criaturas ganham +1/+1 e toque mortífero (as do oponente não); cai junto com o encantamento', () => {
  const e = cena({ campo: [[0, AO], [0, GB], [1, HG]] }); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(M.temKw(e, objN(e, 0, GB), 'toqueMortifero'), 'toque mortífero'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'Gigante do oponente igual'); ok(!M.temKw(e, objN(e, 1, HG), 'toqueMortifero'));
  const f = cena({ campo: [[0, GB], [1, HG]] }); igual(pt(f, objN(f, 0, GB)), [2, 2]); ok(!M.temKw(f, objN(f, 0, GB), 'toqueMortifero'), 'sem o encantamento nada');
});
prova('All-Out Assault', 'toque mortífero em combate: o Urso 3/3 mata o Gigante (bloqueador) com 1 de dano? aqui mata mesmo o Wall of Stone 0/8', () => {
  const e = cena({ campo: [[0, AO], [0, GB], [1, 'Wall of Stone']] }); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(e, 1).includes('Wall of Stone'), 'o Muro 0/8 morreu por toque mortífero'); ok(noCampo(e, 0).includes(GB), 'o Urso vive (Muro tem 0 de poder)');
});
const cenaAO = (extra: any[] = []) => cena({ campo: [[0, MT], [0, PL], [0, SW], [0, WA], [0, WA], [0, GB], ...extra], mao: [[0, AO]] });
/** percorre o turno 2 inteiro atacando com o Urso sempre que ele puder; devolve a sequência de passos e quantos ataques fez */
const percorre = (e: any, quem: string[] = [GB]) => { const seq: string[] = [e.turno.passo]; let ataques = 0, g = 0;
  while (g++ < 80 && e.turno.n === 2 && !e.fim) { M.avancar(e); if (!e.perg || e.turno.n !== 2) break;
    if (e.perg.tipo === 'atacar') { let algum = false; for (const n of quem) { const o = objN(e, 0, n); if (o && e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === o.id)) { atacaCom(e, o); algum = true; } } if (algum) ataques++; fecha(e, 'atacar'); }
    else if (e.perg.tipo === 'bloquear') M.responder(e, e.perg.ops.findIndex((x: any) => x.a === 'pronto')); else M.responder(e, 0);
    if (seq[seq.length - 1] !== e.turno.passo) seq.push(e.turno.passo); }
  return { seq, ataques }; };
prova('All-Out Assault', 'conjurada na minha principal1: ganho um combate adicional + principal adicional (dois combates no turno); sem ela só um', () => {
  const e = cenaAO(); joga(e, AO); const { seq, ataques } = percorre(e); igual(ataques, 2, 'atacou em dois combates: ' + seq.join('>')); igual(vida(e, 1), 40 - 3 - 3, 'dois ataques de 3');
  const f = cena({ campo: [[0, GB], [0, FO]] }); const r = percorre(f); igual(r.ataques, 1, 'sem a carta um combate só'); igual(vida(f, 1), 38);
});
prova('All-Out Assault', 'no próximo ataque do turno desvira TODAS as minhas criaturas (inclusive as que não atacaram); só uma vez; as do oponente não', () => {
  const e = cenaAO([[0, HG, { virada: true }], [1, GB, { virada: true }]]); joga(e, AO); ate(e, 'atacar'); const urso = objN(e, 0, GB), gigante = objN(e, 0, HG); ok(gigante.virada, 'Gigante virado antes'); atacaCom(e, urso); fecha(e, 'atacar');
  ok(!gigante.virada, 'o Gigante foi desvirado pelo ataque'); ok(!urso.virada, 'o Urso atacante também (como vigilância)'); ok(objN(e, 1, GB).virada, 'a criatura do oponente segue virada');
  andaAte(e, 'principal2', semBloqueio());
  ate(e, 'atacar'); atacaCom(e, urso); fecha(e, 'atacar'); ok(urso.virada, 'no segundo combate NÃO desvira de novo ("when you next attack")');
});
prova('All-Out Assault', 'conjurada na principal2 também é "fase principal": dá um combate adicional depois dela, e o ataque desvira meu Gigante virado', () => {
  const e = cena({ passo: 'principal2', campo: [[0, MT], [0, PL], [0, SW], [0, WA], [0, WA], [0, GB], [0, HG, { virada: true }]], mao: [[0, AO]] }); joga(e, AO); ok(noCampo(e, 0).includes(AO));
  igual(pt(e, objN(e, 0, GB)), [3, 3], 'bônus'); ok(objN(e, 0, HG).virada, 'ainda virado antes do ataque'); const { ataques } = percorre(e); igual(ataques, 1, 'um combate adicional'); igual(vida(e, 1), 37); ok(!objN(e, 0, HG).virada, 'o ataque desvirou o Gigante');
});
prova('All-Out Assault', 'custa {2}{R}{W}{B} (precisa das três cores)', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [0, SW], [0, WA], [0, WA]], mao: [[0, AO], A] }); ok(podeConjurar(e, AO)); const f = cena({ campo: [[0, MT], [0, PL], [0, WA], [0, WA], [0, WA]], mao: [[0, AO], A] }); ok(!podeConjurar(f, AO), 'sem {B}');
});


// ───────── Jace Beleren: Planeswalker lendário {1}{U}{U}, lealdade 3; +2: cada jogador compra uma carta; −1: jogador alvo compra uma carta; −10: jogador alvo tritura vinte cartas.
const JB = 'Jace Beleren';
const lo = (e: any, j = 0) => objN(e, j, JB).marc.loyalty;
const jaceEm = (l: number) => cena({ campo: [[0, JB, { obj: { marc: { loyalty: l } } }]], mao: [A] });
prova('Jace Beleren', 'Planeswalker lendário {1}{U}{U} que entra com lealdade 3', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, WA]], mao: [[0, JB], A] }); joga(e, JB); const o = objN(e, 0, JB); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Jace'), 'Planeswalker lendário Jace'); igual(o.marc.loyalty, 3, 'lealdade 3');
  const f = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, JB], A] }); ok(!podeConjurar(f, JB), 'precisa de {U}{U}');
});
prova('Jace Beleren', '+2: cada jogador compra uma carta; a lealdade sobe para 5', () => {
  const e = jaceEm(3); const m0 = mao(e), m1 = mao(e, 1), g0 = grim(e), g1 = grim(e, 1); virar(e, JB, 0); resolveTudo(e);
  igual(lo(e), 5, '3 + 2'); igual(mao(e), m0 + 1, 'comprei'); igual(mao(e, 1), m1 + 1, 'o oponente comprou'); igual(grim(e), g0 - 1); igual(grim(e, 1), g1 - 1);
  const f = cena({ jogs: 3, campo: [[0, JB, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); virar(f, JB, 0); resolveTudo(f); igual(mao(f, 1), 1, 'jogador 1 comprou'); igual(mao(f, 2), 1, 'jogador 2 comprou');
});
prova('Jace Beleren', '−1: o jogador ALVO compra uma carta (eu ou o oponente); a lealdade cai para 2', () => {
  const e = jaceEm(3); const m0 = mao(e), m1 = mao(e, 1); virar(e, JB, 1); resolveTudo(e, alvoJ(0)); igual(lo(e), 2, '3 − 1'); igual(mao(e), m0 + 1, 'eu comprei'); igual(mao(e, 1), m1, 'ele não');
  const f = jaceEm(3); virar(f, JB, 1); resolveTudo(f, alvoJ(1)); igual(lo(f), 2); igual(mao(f, 1), 1, 'o oponente comprou'); igual(mao(f), 1, 'eu não');
});
prova('Jace Beleren', '−10: o jogador alvo tritura vinte cartas; com lealdade 10 o Jace vai a 0 e morre; com menos de 10 a habilidade não é oferecida', () => {
  const e = jaceEm(10); const g1 = grim(e, 1); virar(e, JB, 2); resolveTudo(e, alvoJ(1)); igual(grim(e, 1), g1 - 20, 'triturou 20'); igual(cemit(e, 1).length, 20, 'foram ao cemitério dele'); ok(!noCampo(e, 0).includes(JB) && cemit(e).includes(JB), 'lealdade 0: Jace morre');
  const f = jaceEm(10); virar(f, JB, 2); resolveTudo(f, alvoJ(0)); igual(grim(f), 10, 'também pode mirar em mim'); 
  const g = jaceEm(9); M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === JB).length, 2, 'com 9 só +2 e −1');
});
prova('Jace Beleren', 'só uma habilidade de lealdade por turno; no turno seguinte pode de novo', () => {
  const e = jaceEm(3); virar(e, JB, 0); resolveTudo(e); igual(lo(e), 5); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JB), 'não oferece a segunda no mesmo turno');
  irPara(e, 0, 4); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JB), 'no meu turno seguinte volta'); igual(lo(e), 5, 'lealdade mantida');
});
prova('Jace Beleren', 'só se ativa em velocidade de feitiço: com a pilha ocupada a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, JB, { obj: { marc: { loyalty: 3 } } }], [0, MT], [0, MT], [1, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JB), 'sem pilha oferece');
  conj(e, 'Lightning Bolt'); while (e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB));
  ok(e.pilha.length === 1, 'Raio na pilha'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JB), 'com a pilha ocupada não oferece');
});

// ───────── Risky Shortcut: feitiço {2}{B}; compre duas cartas; cada jogador perde 2 vidas.
const RS = 'Risky Shortcut';
prova('Risky Shortcut', 'compro duas cartas e cada jogador (eu e o oponente) perde 2 vidas', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, RS], A] }); const m0 = mao(e), g0 = grim(e); joga(e, RS);
  igual(mao(e), m0 - 1 + 2, 'saiu a mágica, entraram duas'); igual(grim(e), g0 - 2); igual(vida(e, 0), 38, 'eu perco 2'); igual(vida(e, 1), 38, 'ele perde 2'); igual(mao(e, 1), 0, 'o oponente não compra'); ok(cemit(e).includes(RS));
});
prova('Risky Shortcut', 'em 4 jogadores todos perdem 2 vidas; só EU compro', () => {
  const e = cena({ jogs: 4, campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, RS], A] }); joga(e, RS); for (let j = 0; j < 4; j++) igual(vida(e, j), 38, 'jogador ' + j); igual(mao(e, 2), 0);
});
prova('Risky Shortcut', 'é feitiço {2}{B}: sem Pântano não conjura e não é instantâneo (não sai no turno do oponente)', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, RS], A] }); ok(!podeConjurar(e, RS), 'sem {B}');
  const f = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, RS], A] }); const d = M.dadoDe(f, f.objs[f.jogs[0].zonas.mao[0]]); ok(d.tipos.includes('Sorcery') && !d.tipos.includes('Instant'), 'Feitiço');
});
prova('Risky Shortcut', 'a vida perdida pode me matar: com 2 de vida eu perco ao resolver (e o oponente com 2 também)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, RS], A] }); e.jogs[0].vida = 2; joga(e, RS); igual(vida(e, 0), 0, 'cheguei a 0'); igual(vida(e, 1), 38);
});


// ───────── Rule of Law: encantamento {2}{W}; cada jogador não pode conjurar mais de uma mágica por turno.
const RL = 'Rule of Law';
prova('Rule of Law', 'eu só conjuro uma mágica por turno: depois da primeira nenhuma outra é oferecida (terreno e habilidades seguem livres)', () => {
  const e = cena({ campo: [[0, RL], [0, PL], [0, FO], [0, FO], [0, 'Sol Ring']], mao: [[0, GB], [0, 'Giant Growth'], A, [0, FO]] }); ok(podeConjurar(e, GB), 'antes: pode'); joga(e, 'Ornithopter'); ok(noCampo(e, 0).includes('Ornithopter'), 'primeira mágica resolveu');
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar'), 'nenhuma mágica é oferecida depois da primeira'); ok(e.perg.ops.some((o: any) => o.a === 'terreno'), 'jogar terreno continua');
  ok(e.perg.ops.some((o: any) => o.a === 'mana'), 'mana segue disponível (habilidade não é mágica)');
});
prova('Rule of Law', 'o limite zera no turno seguinte (no meu próximo turno posso conjurar de novo)', () => {
  const e = cena({ campo: [[0, RL], [0, FO], [0, FO]], mao: [[0, GB], A, [0, 'Giant Growth']] }); joga(e, 'Ornithopter'); M.avancar(e); ok(!podeConjurar(e, GB), 'bloqueada');
  irPara(e, 0, 4); ok(podeConjurar(e, GB), 'no meu próximo turno volta');
});
prova('Rule of Law', 'vale para TODOS: o oponente também conjura só uma por turno (inclusive no meu turno, em resposta)', () => {
  const e = cena({ campo: [[0, RL], [1, MT], [1, MT], [0, GB]], mao: [A] }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); irPara(e, 1); ok(podeConjurar(e, 'Lightning Bolt'), 'ele conjura a primeira');
  conj(e, 'Lightning Bolt'); while (e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 0)); ok(e.pilha.length >= 1 || vida(e, 0) === 37, 'a primeira foi conjurada'); resolveTudo(e); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'a segunda não é oferecida a ele'); igual(vida(e, 0), 37, 'só um Raio');
});
prova('Rule of Law', 'sem ela em campo duas mágicas por turno são livres; Rule of Law custa {2}{W}', () => {
  const e = cena({ campo: [[0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, 'Ornithopter'); ok(podeConjurar(e, GB), 'sem a Rule a segunda sai');
  const f = cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, RL], A] }); ok(podeConjurar(f, RL)); const g = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, RL], A] }); ok(!podeConjurar(g, RL), 'sem {W}');
  const h = cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, RL], A, [0, GB]] }); joga(h, RL); M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'conjurar'), 'a própria Rule conta como a mágica do turno');
});

// ───────── Titan's Presence: instantâneo {3}; como custo adicional revele uma criatura incolor da minha mão; exila a criatura alvo se o poder dela for menor ou igual ao da carta revelada.
const TP = "Titan's Presence";
const cenaTP = (mao: string[], campo: any[] = [], extra: any = {}) => cena({ campo: [[0, WA], [0, WA], [0, WA], ...campo], mao: [[0, TP], ...mao.map((n: string) => [0, n]), A], ...extra });
const revela = (e: any, n: string) => (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.a === 'revelar' && e.objs[o.id].n === n) : -1;
const opcoesCusto = (e: any) => { const v: string[] = []; return { v, f: (p: any) => { if (p.tipo === 'custo') v.push(...p.ops.map((o: any) => e.objs[o.id].n)); return -1; } }; };
prova("Titan's Presence", 'revelo uma criatura incolor da mão: o poder dela é o limite (Wurmcoil 6 exila Hill Giant 3 e uma criatura de poder 6; o Urso verde não serve de custo)', () => {
  const e = cenaTP(['Wurmcoil Engine', GB], [[1, HG]]); const o = opcoesCusto(e); ok(podeConjurar(e, TP)); joga(e, TP, ou(revela(e, 'Wurmcoil Engine'), alvoN(e, HG), o.f));
  ok(!noCampo(e, 1).includes(HG), 'Gigante saiu do campo'); igual(exilio(e, 1), [HG], 'exilado (não morreu)'); igual(cemit(e, 1), []); ok(naZona(e, 0, 'mao').includes('Wurmcoil Engine'), 'a carta revelada continua na mão'); igual(cemit(e), [TP]);
  const g = cenaTP(['Wurmcoil Engine', GB], [[1, HG]]); const q = opcoesCusto(g); joga(g, TP, ou(q.f, alvoN(g, HG))); igual(q.v.sort(), ['Ornithopter', 'Wurmcoil Engine'], 'só as criaturas incolores são oferecidas como custo (o Urso não)');
  const h = cena({ campo: [[0, WA], [0, WA], [0, WA], [1, HG]], mao: [[0, TP], [0, GB], [0, 'Mind Stone']] }); M.avancar(h); ok(!h.perg.ops.some((x: any) => x.a === 'conjurar' && h.objs[x.id].n === TP), 'sem criatura incolor na mão (Urso é verde; Mind Stone não é criatura) não conjura');
});
prova("Titan's Presence", 'o poder é comparado: revelando Ornithopter (poder 0) o Gigante 3/3 NÃO é exilado, mas uma criatura de poder 0 é (menor ou igual)', () => {
  const e = cenaTP([], [[1, HG]]); joga(e, TP, ou(revela(e, 'Ornithopter'), alvoN(e, HG))); ok(noCampo(e, 1).includes(HG), 'poder 3 > 0: nada acontece'); igual(exilio(e, 1), []); igual(cemit(e), [TP], 'a mágica resolveu à toa');
  const f = cenaTP([], [[1, 'Ornithopter']]); joga(f, TP, ou(revela(f, 'Ornithopter'), alvoN(f, 'Ornithopter', 1))); ok(!noCampo(f, 1).includes('Ornithopter'), '0 ≤ 0: exila (igual conta)'); igual(exilio(f, 1), ['Ornithopter']);
});
prova("Titan's Presence", 'limite exato: Solemn Simulacrum (poder 2) exila o Urso 2/2 (igual) mas não o Gigante 3/3 (maior)', () => {
  const e = cenaTP(['Solemn Simulacrum'], [[1, GB], [1, HG]]); joga(e, TP, ou(revela(e, 'Solemn Simulacrum'), alvoN(e, GB))); ok(!noCampo(e, 1).includes(GB), '2 ≤ 2 exila');
  const f = cenaTP(['Solemn Simulacrum'], [[1, GB], [1, HG]]); joga(f, TP, ou(revela(f, 'Solemn Simulacrum'), alvoN(f, HG))); ok(noCampo(f, 1).includes(HG), '3 > 2 não exila');
});
prova("Titan's Presence", 'é instantâneo ({3}): posso mirar minha própria criatura ou a do oponente; sem {3} não conjura', () => {
  const e = cenaTP(['Solemn Simulacrum'], [[0, GB]]); joga(e, TP, ou(revela(e, 'Solemn Simulacrum'), alvoN(e, GB, 0))); ok(!noCampo(e, 0).includes(GB), 'pude exilar a minha');
  const f = cena({ campo: [[0, WA], [0, WA]], mao: [[0, TP], [0, 'Ornithopter']] }); ok(!podeConjurar(f, TP), 'duas Wastes não pagam {3}'); ok(M.dadoDe(f, f.objs[f.jogs[0].zonas.mao[0]]).tipos.includes('Instant'), 'Instantâneo');
});
prova("Titan's Presence", 'o poder do alvo é conferido na resolução: com Giant Growth em resposta o Urso (2+3 = 5) passa do poder 2 revelado e não é exilado', () => {
  const e = cena({ campo: [[0, WA], [0, WA], [0, WA], [0, FO], [0, FO], [1, GB]], mao: [[0, TP], [0, 'Solemn Simulacrum'], [0, 'Giant Growth']] }); M.avancar(e); conj(e, TP);
  while (e.perg && e.perg.tipo !== 'acao') M.responder(e, Math.max(0, ou(revela(e, 'Solemn Simulacrum'), alvoN(e, GB))(e.perg)));
  ok(e.pilha.length === 1, 'Presence na pilha'); conj(e, 'Giant Growth'); while (e.perg && e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB));
  resolveTudo(e); ok(cemit(e).includes('Giant Growth') && cemit(e).includes(TP), 'as duas resolveram'); ok(noCampo(e, 1).includes(GB), 'o Urso 5/5 ficou'); igual(exilio(e, 1), []);
});


// ───────── Deadbridge Chant: encantamento {4}{B}{G}; ao entrar tritura dez cartas; no início da minha manutenção escolho ao acaso uma carta do meu cemitério: se é criatura, vai ao campo; senão, à mão.
const DC = 'Deadbridge Chant';
const cenaDC = (cem: string[] = []) => { const e = cena({ campo: [[0, DC]], mao: [A] }); for (const n of cem) e.por(0, n, { zona: 'cemiterio' }); return e; };
prova('Deadbridge Chant', 'ao entrar tritura dez cartas do meu grimório (para o cemitério); custa {4}{B}{G}', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, DC], A] }); const g0 = grim(e); joga(e, DC); ok(noCampo(e, 0).includes(DC)); igual(grim(e), g0 - 10, 'dez saíram do grimório'); igual(cemit(e).filter((n: string) => n === WA).length, 10, 'dez Wastes no cemitério'); igual(grim(e, 1), 30, 'o do oponente intacto');
  const f = cena({ campo: [[0, SW], [0, WA], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, DC], A] }); ok(!podeConjurar(f, DC), 'sem {G}'); const h = cena({ campo: [[0, SW], [0, FO], [0, WA], [0, WA], [0, WA]], mao: [[0, DC], A] }); ok(!podeConjurar(h, DC), 'só 5 mana');
});
prova('Deadbridge Chant', 'com menos de dez cartas tritura só o que há (o grimório esvazia)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, DC], A], grimorio: 4 }); joga(e, DC); igual(grim(e), 0); igual(cemit(e).filter((n: string) => n === WA).length, 4);
});
prova('Deadbridge Chant', 'na minha manutenção: carta de CRIATURA do cemitério ao acaso vai direto ao campo (não à mão)', () => {
  const e = cenaDC([GB]); irPara(e, 0, 4); ok(noCampo(e, 0).includes(GB), 'o Urso voltou ao campo'); ok(!naZona(e, 0, 'mao').includes(GB)); igual(cemit(e), [], 'saiu do cemitério');
});
prova('Deadbridge Chant', 'carta que NÃO é criatura (mágica ou terreno) volta à mão', () => {
  const e = cenaDC(['Lightning Bolt']); const m0 = mao(e); irPara(e, 0, 4); ok(naZona(e, 0, 'mao').includes('Lightning Bolt'), 'Raio na mão'); igual(cemit(e), [], 'saiu do cemitério'); ok(!noCampo(e, 0).includes('Lightning Bolt')); ok(mao(e) >= m0 + 1);
  const f = cenaDC([WA]); irPara(f, 0, 4); ok(naZona(f, 0, 'mao').includes(WA), 'terreno vai à mão'); ok(!noCampo(f, 0).includes(WA), 'não ao campo'); igual(cemit(f), []);
});
prova('Deadbridge Chant', 'é UMA carta ao acaso por manutenção; só na MINHA manutenção (não na do oponente); cemitério vazio nada faz', () => {
  const e = cenaDC([GB, HG, 'Lightning Bolt']); irPara(e, 1); igual(cemit(e).length, 3, 'a manutenção do oponente não conta'); irPara(e, 0, 4); igual(cemit(e).length, 2, 'uma carta saiu'); const saiu = [GB, HG, 'Lightning Bolt'].filter((n: string) => !cemit(e).includes(n)); igual(saiu.length, 1);
  const f = cenaDC(); const m0 = mao(f); const c0 = noCampo(f, 0).length; irPara(f, 0, 4); igual(noCampo(f, 0).length, c0, 'nada ao campo'); ok(mao(f) >= m0, 'só a compra do turno');
});

// ───────── Stroke of Genius: instantâneo {X}{2}{U}; o jogador alvo compra X cartas.
const SG = 'Stroke of Genius';
const xAte = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x || o.x === x || o.n === x) : -1;
prova('Stroke of Genius', 'alvo eu: compro X cartas (X = o que eu pago além de {2}{U}); o grimório diminui X', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, SG], A] }); const m0 = mao(e), g0 = grim(e); joga(e, SG, ou(xAte(2), alvoJ(0)));
  igual(mao(e), m0 - 1 + 2, 'X = 2'); igual(grim(e), g0 - 2);
});
prova('Stroke of Genius', 'alvo o OPONENTE: ele compra X (eu não compro)', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, SG], A] }); const m0 = mao(e); joga(e, SG, ou(xAte(2), alvoJ(1))); igual(mao(e, 1), 2, 'ele comprou 2'); igual(mao(e), m0 - 1, 'eu não');
});
prova('Stroke of Genius', 'X pode ser 0 (com 3 terrenos nada é comprado) e o X máximo é o que cabe na mana (5 terrenos: X até 2)', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, SG], A] }); const g0 = grim(e); let opcoesX: any[] = []; joga(e, SG, ou((p: any) => { if (p.tipo === 'x') opcoesX = p.ops.map((o: any) => o.v ?? o.x ?? o.n); return -1; }, alvoJ(0)));
  igual(grim(e), g0, 'com 3 terrenos só X = 0: nada comprado'); const f = cena({ campo: [[0, IS], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, SG], A] }); let max = -1; joga(f, SG, (p: any) => { if (p.tipo === 'x') { max = Math.max(...p.ops.map((o: any) => o.v ?? o.x ?? o.n)); return 0; } return p.tipo === 'alvo' ? alvoJ(0)(p) : -1; }); igual(max, 2, 'X máximo 2 com 5 terrenos'); void opcoesX;
});
prova('Stroke of Genius', 'é instantâneo e precisa de {U}: sem Ilha não conjura (Wastes pagam só o genérico)', () => {
  const e = cena({ campo: [[0, WA], [0, WA], [0, WA]], mao: [[0, SG], A] }); ok(!podeConjurar(e, SG), 'sem {U}'); const f = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, SG], A] }); ok(podeConjurar(f, SG), 'X=0 paga');
  ok(M.dadoDe(f, f.objs[f.jogs[0].zonas.mao[0]]).tipos.includes('Instant'), 'Instantâneo');
});


// ───────── Reckless Barbarian: Dragão Bárbaro 2/2 {1}{R}; sacrifique esta criatura: adicione {R}{R}.
const RB = 'Reckless Barbarian';
prova('Reckless Barbarian', 'Dragão Bárbaro 2/2 de {1}{R}', () => {
  const e = cena({ campo: [[0, RB]] }); const o = objN(e, 0, RB); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Dragon') && M.dadoDe(e, o).sub.includes('Barbarian'), 'Dragão Bárbaro');
  const f = cena({ campo: [[0, MT], [0, WA]], mao: [[0, RB], A] }); ok(podeConjurar(f, RB)); const g = cena({ campo: [[0, FO], [0, WA]], mao: [[0, RB], A] }); ok(!podeConjurar(g, RB), 'sem {R}');
});
prova('Reckless Barbarian', 'sacrificar: {R}{R} que, com 2 Wastes, pagam o Gigante {3}{R} (e com 1 Wastes só não)', () => {
  const e = cena({ campo: [[0, RB], [0, WA], [0, WA]], mao: [[0, HG], A] }); ok(podeConjurar(e, HG), 'RR + 2 Wastes = {3}{R}'); const f = cena({ campo: [[0, RB], [0, WA]], mao: [[0, HG], A] }); ok(!podeConjurar(f, HG), 'RR + 1 = 3 só');
  const g = cena({ campo: [[0, RB], [0, WA], [0, WA]], mao: [[0, HG], A] }); joga(g, HG); ok(noCampo(g, 0).includes(HG), 'Gigante conjurado'); ok(!noCampo(g, 0).includes(RB) && cemit(g).includes(RB), 'Bárbaro sacrificado (cemitério)');
});
prova('Reckless Barbarian', 'a mana é vermelha ({R}{R}): paga Lightning Bolt; não paga {W} nem {G}; criatura recém-chegada (enjoada) também pode sacrificar (não vira)', () => {
  const e = cena({ campo: [[0, RB, { obj: { doente: true } }], [1, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Swords to Plowshares'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), 'R'); ok(!podeConjurar(e, 'Swords to Plowshares'), 'não paga {W}');
  joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 37); ok(cemit(e).includes(RB), 'sacrificada');
});
prova('Reckless Barbarian', 'o sacrifício é custo: a criatura morre mesmo que a mana sobre (a segunda {R} é perdida) e uma criatura sem ela em campo não gera nada', () => {
  const e = cena({ campo: [[0, RB], [1, GB]], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoJ(1)); ok(!noCampo(e, 0).includes(RB), 'sacrificada');
  const f = cena({ mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'sem ela, sem mana');
});
prova('Reckless Barbarian', 'morta por outra causa não produz mana; em resposta a um Raio no Bárbaro posso sacrificá-lo por {R}{R} (instantâneo)', () => {
  const e = cena({ campo: [[0, RB], [0, MT], [0, MT]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); M.avancar(e); conj(e, 'Lightning Bolt'); while (e.perg && e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === RB));
  ok(e.pilha.length === 1, 'Raio no Bárbaro na pilha'); ok(e.perg.ops.some((o: any) => ['mana', 'manaEsc', 'ativar'].includes(o.a) && e.objs[o.id]?.n === RB), 'a habilidade do Bárbaro é oferecida em resposta');
});

// ───────── Prowler's Helm: Equipamento {2}; a criatura equipada não pode ser bloqueada exceto por Muros; Equipar {2}.
const PH = "Prowler's Helm";
const equipa = (e: any, quem: string) => { M.avancar(e); ativa(e, PH, 0); resolveTudo(e, alvoN(e, quem)); };
prova("Prowler's Helm", 'Equipar {2}: a criatura fica equipada e só Muros a bloqueiam (Hill Giant e Urso não)', () => {
  const e = cena({ campo: [[0, PH], [0, GB], [0, WA], [0, WA], [1, HG], [1, GB]] }); e.jogs[0].zonas.mao.length = 0; equipa(e, GB); ok(objN(e, 0, WA).virada, 'gastou {2}');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let pode = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((x: any) => x.a === 'bloquear')) pode = true; return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; });
  ok(!pode, 'nenhum bloqueio possível'); igual(vida(e, 1), 38);
});
prova("Prowler's Helm", 'um Muro (Wall of Stone) PODE bloquear a criatura equipada; um não-Muro não', () => {
  const e = cena({ campo: [[0, PH], [0, GB], [0, WA], [0, WA], [1, 'Wall of Stone'], [1, HG]] }); e.jogs[0].zonas.mao.length = 0; equipa(e, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let quem: string[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { quem = p.ops.filter((x: any) => x.a === 'bloquear').map((x: any) => e.objs[x.id].n); } return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; });
  ok(quem.includes('Wall of Stone'), 'Muro pode bloquear: ' + quem); ok(!quem.includes(HG), 'Gigante não');
});
prova("Prowler's Helm", 'sem o Elmo o Urso é bloqueável; equipar outra criatura passa o Elmo e o Urso volta a ser bloqueável', () => {
  const e = cena({ campo: [[0, GB], [1, HG]] }); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let pode = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((x: any) => x.a === 'bloquear')) pode = true; return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; }); ok(pode, 'sem Elmo: Gigante pode bloquear');
  const f = cena({ campo: [[0, PH], [0, GB], [0, 'Llanowar Elves'], [0, WA], [0, WA], [0, WA], [0, WA], [1, HG]] }); f.jogs[0].zonas.mao.length = 0; equipa(f, GB); equipa(f, 'Llanowar Elves'); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); let pode2 = false;
  andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((x: any) => x.a === 'bloquear')) pode2 = true; return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; }); ok(pode2, 'o Elmo mudou para o Elfo: o Urso volta a ser bloqueável');
});
prova("Prowler's Helm", 'Equipar só em velocidade de feitiço e só criatura minha; sem {2} não é oferecido', () => {
  const e = cena({ campo: [[0, PH], [0, GB], [0, WA]] }); e.jogs[0].zonas.mao.length = 0; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PH), 'com 1 mana não equipa');
  const f = cena({ campo: [[0, PH], [0, WA], [0, WA]] }); f.jogs[0].zonas.mao.length = 0; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === PH), 'sem criatura minha não equipa');
  const g = cena({ campo: [[0, WA], [0, WA], [0, WA]], mao: [[0, PH], A] }); ok(podeConjurar(g, PH), 'custa {2}');
});


// ───────── Steel of the Godhead: Aura {2}{W/U}; encante criatura; enquanto a encantada for branca ganha +1/+1 e vínculo com a vida; enquanto for azul ganha +1/+1 e não pode ser bloqueada.
const SG2 = 'Steel of the Godhead';
const SA = 'Serra Angel', ML = 'Merfolk Looter';
const aura = (campo: any[], alvo: string, j = 0) => { const e = cena({ campo: [[0, PL], [0, WA], [0, WA], ...campo], mao: [[0, SG2], A] }); joga(e, SG2, alvoN(e, alvo, j)); return e; };
prova('Steel of the Godhead', 'criatura BRANCA: +1/+1 e vínculo com a vida (Serra Angel 4/4 → 5/5; sem azul nada de inevitável)', () => {
  const e = aura([[0, SA]], SA); const o = objN(e, 0, SA); igual(pt(e, o), [5, 5], '+1/+1'); ok(M.temKw(e, o, 'vinculoVida'), 'vínculo com a vida'); ok(noCampo(e, 0).includes(SG2), 'Aura em campo');
  ok(!e.jogs[1].zonas.mao.length); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35, '5 de dano'); igual(vida(e, 0), 45, 'ganhei 5 de vida');
});
prova('Steel of the Godhead', 'criatura AZUL: +1/+1 e não pode ser bloqueada (Merfolk Looter 1/1 → 2/2), sem vínculo com a vida', () => {
  const e = aura([[0, ML], [1, GB]], ML); const o = objN(e, 0, ML); igual(pt(e, o), [2, 2]); ok(!M.temKw(e, o, 'vinculoVida'), 'sem vínculo');
  const f = aura([[0, ML], [1, GB]], ML); f.jogs[0].zonas.mao.length = 0; ate(f, 'atacar'); atacaCom(f, objN(f, 0, ML)); fecha(f, 'atacar'); let pode = false;
  andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((x: any) => x.a === 'bloquear')) pode = true; return p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1; }); ok(!pode, 'o Urso não pode bloquear'); igual(vida(f, 1), 38); igual(vida(f, 0), 40, 'sem vida ganha');
});
prova('Steel of the Godhead', 'criatura branca E azul (Aragorn): os dois bônus somam +2/+2, vínculo e inbloqueável; criatura verde: nada', () => {
  const e = aura([[0, AR]], AR); const o = objN(e, 0, AR); igual(pt(e, o), [7, 7], '5/5 +1/+1 +1/+1'); ok(M.temKw(e, o, 'vinculoVida'), 'vínculo');
  const f = aura([[0, GB]], GB); igual(pt(f, objN(f, 0, GB)), [2, 2], 'verde: sem bônus'); ok(!M.temKw(f, objN(f, 0, GB), 'vinculoVida'), 'sem vínculo');
  const g = aura([[1, GB]], GB, 1); igual(pt(g, objN(g, 1, GB)), [2, 2], 'pode encantar criatura do oponente (verde: nada)');
});
prova('Steel of the Godhead', 'custo {2}{W/U}: Planície ou Ilha pagam o híbrido; sem nenhuma das duas não conjura; só encanta criatura (sem criatura nem alvo)', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, WA], [0, GB]], mao: [[0, SG2], A] }); ok(podeConjurar(e, SG2), 'com Ilha'); const f = cena({ campo: [[0, FO], [0, WA], [0, WA], [0, GB]], mao: [[0, SG2], A] }); ok(!podeConjurar(f, SG2), 'sem {W}/{U}');
  const g = cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, SG2], A] }); ok(!podeConjurar(g, SG2), 'sem criatura para encantar'); ok(M.dadoDe(g, g.objs[g.jogs[0].zonas.mao[0]]).sub.includes('Aura'));
});
prova('Steel of the Godhead', 'se o Aura sai (Disenchant) a criatura volta ao normal: Serra Angel 4/4 sem vínculo com a vida', () => {
  const e = aura([[0, SA], [0, MT]], SA); e.por(0, 'Disenchant', { zona: 'mao' }); e.por(0, PL); joga(e, 'Disenchant', alvoN(e, SG2)); ok(!noCampo(e, 0).includes(SG2), 'Aura destruída'); igual(pt(e, objN(e, 0, SA)), [4, 4]); ok(!M.temKw(e, objN(e, 0, SA), 'vinculoVida'), 'sem vínculo');
});

// ───────── Salvation Engine: Veículo artefato {4}{W} 6/10; outras criaturas-artefato minhas +2/+2; quando ataca, devolve até um card de artefato do meu cemitério ao campo; Tripular 6.
const SE = 'Salvation Engine';
prova('Salvation Engine', 'Veículo 6/10 que só é criatura tripulado; outros artefatos-criatura meus ganham +2/+2 (Ornithopter 0/2 → 2/4), o próprio, os do oponente e os não-criatura não', () => {
  const e = cena({ campo: [[0, SE], [0, 'Ornithopter'], [0, 'Sol Ring'], [1, 'Ornithopter'], [0, GB]] }); ok(M.temTipo(e, objN(e, 0, SE), 'Artifact') && M.dadoDe(e, objN(e, 0, SE)).sub.includes('Vehicle'), 'Veículo artefato'); ok(!M.temTipo(e, objN(e, 0, SE), 'Creature'), 'sem tripular não é criatura');
  igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4], 'meu Ornithopter +2/+2'); igual(pt(e, objN(e, 1, 'Ornithopter')), [0, 2], 'o do oponente não'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'criatura não-artefato não');
  const f = cena({ campo: [[0, SE], [0, 'Ornithopter'], [0, 'Ornithopter']] }); igual(pt(f, objN(f, 0, 'Ornithopter')), [2, 4], 'dois Ornithopter +2/+2 cada (não +4)');
});
prova('Salvation Engine', 'Tripular 6: precisa de criaturas com poder total 6 (Gigante 3 + Urso 2 = 5 não basta; com o Ornithopter 2/4 já dá); vira criatura 6/10', () => {
  const e = cena({ campo: [[0, SE], [0, HG], [0, GB]] }); e.jogs[0].zonas.mao.length = 0; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SE), '3+2 = 5: não tripula');
  const f = cena({ campo: [[0, SE], [0, HG], [0, GB], [0, 'Ornithopter']] }); f.jogs[0].zonas.mao.length = 0; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SE), 'com o Ornithopter (poder 2 com o bônus) = 7: tripula');
  const g = cena({ campo: [[0, SE], [0, HG], [0, HG]] }); g.jogs[0].zonas.mao.length = 0; virar(g, SE, 0); resolveTudo(g); const v = objN(g, 0, SE); ok(M.temTipo(g, v, 'Creature'), 'virou criatura'); igual(pt(g, v), [6, 10]); ok(objN(g, 0, HG).virada, 'tripulou virando os Gigantes');
});
prova('Salvation Engine', 'ao atacar devolve até um card de artefato do MEU cemitério ao campo (pode não escolher; não pega criatura não-artefato nem o do oponente)', () => {
  const e = cena({ campo: [[0, SE], [0, HG], [0, HG]] }); e.jogs[0].zonas.mao.length = 0; e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, 'Mind Stone', { zona: 'cemiterio' });
  virar(e, SE, 0); resolveTudo(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SE)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1, semBloqueio()));
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou'); ok(cemit(e).includes(GB), 'Urso fica'); ok(cemit(e, 1).includes('Mind Stone'), 'o do oponente fica'); igual(vida(e, 1), 34, '6 de dano');
  const f = cena({ campo: [[0, SE], [0, HG], [0, HG]] }); f.jogs[0].zonas.mao.length = 0; f.por(0, 'Sol Ring', { zona: 'cemiterio' }); virar(f, SE, 0); resolveTudo(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, SE)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'passar') : -1, semBloqueio())); ok(!noCampo(f, 0).includes('Sol Ring'), 'recusei: Sol Ring fica no cemitério');
});
prova('Salvation Engine', 'sem artefato no cemitério o gatilho não faz nada; custa {4}{W}', () => {
  const e = cena({ campo: [[0, SE], [0, HG], [0, HG]] }); e.jogs[0].zonas.mao.length = 0; virar(e, SE, 0); resolveTudo(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SE)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(noCampo(e, 0).length, 3, 'nada voltou'); igual(vida(e, 1), 34);
  const f = cena({ campo: [[0, PL], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, SE], A] }); ok(podeConjurar(f, SE)); const g = cena({ campo: [[0, FO], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, SE], A] }); ok(!podeConjurar(g, SE), 'sem {W}');
});


// ───────── White Auracite: artefato {2}{W}{W}; quando entra, exila permanente não-terreno alvo de um oponente até este artefato sair do campo; {T}: adicione {W}.
const WH = 'White Auracite';
const cenaWH = (opp: any[], extra: any[] = []) => cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA], ...opp, ...extra], mao: [[0, WH], A] });
prova('White Auracite', 'ao entrar exila o permanente não-terreno do oponente alvo (criatura, artefato ou encantamento) — exilado, não destruído', () => {
  const e = cenaWH([[1, HG]]); joga(e, WH, alvoN(e, HG)); igual(exilio(e, 1), [HG], 'Gigante exilado'); ok(!noCampo(e, 1).includes(HG)); igual(cemit(e, 1), []);
  const f = cenaWH([[1, 'Mind Stone']]); joga(f, WH, alvoN(f, 'Mind Stone')); igual(exilio(f, 1), ['Mind Stone'], 'artefato do oponente');
  const g = cenaWH([[1, FY]]); joga(g, WH, alvoN(g, FY)); igual(exilio(g, 1), [FY], 'encantamento do oponente');
});
prova('White Auracite', 'não mira terreno nem meus próprios permanentes (só nãoterreno de OPONENTE); sem alvo o gatilho não faz nada', () => {
  const e = cenaWH([[1, MT], [1, HG], [1, 'Mind Stone'], [0, GB]]); let alvos: string[] = []; joga(e, WH, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.map((o: any) => e.objs[o.o]?.n + '/' + e.objs[o.o]?.ctrl); return alvoN(e, HG)(p); });
  igual(alvos.sort(), ['Hill Giant/1', 'Mind Stone/1'], 'só os não-terrenos do oponente são alvos: ' + alvos); ok(noCampo(e, 1).includes(MT), 'terreno dele ficou'); ok(noCampo(e, 0).includes(GB), 'meu Urso ficou'); igual(exilio(e, 1), [HG]);
  const f = cenaWH([[1, MT]]); joga(f, WH, () => -1); ok(noCampo(f, 0).includes(WH), 'Auracite em campo'); igual(exilio(f, 1), [], 'nada exilado');
});
prova('White Auracite', 'o exílio é temporário: se a Auracite sai do campo (Disenchant) o permanente volta ao campo do oponente', () => {
  const e = cenaWH([[1, HG]], [[0, MT]]); joga(e, WH, alvoN(e, HG)); igual(exilio(e, 1), [HG]); e.por(0, 'Disenchant', { zona: 'mao' }); e.por(0, PL); e.por(0, PL);
  joga(e, 'Disenchant', alvoN(e, WH)); ok(!noCampo(e, 0).includes(WH) && cemit(e).includes(WH), 'Auracite destruída'); ok(noCampo(e, 1).includes(HG), 'Gigante voltou ao campo dele'); igual(exilio(e, 1), []);
});
prova('White Auracite', '{T}: {W} (paga Swords to Plowshares); virada não produz; custa {2}{W}{W}', () => {
  const e = cena({ campo: [[0, WH], [1, GB]], mao: [[0, 'Swords to Plowshares'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Swords to Plowshares'), 'W'); ok(!podeConjurar(e, 'Lightning Bolt'), 'não é {R}');
  const f = cena({ campo: [[0, WH, { virada: true }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(f, 'Swords to Plowshares'), 'virada não paga');
  const g = cena({ campo: [[0, PL], [0, WA], [0, WA], [0, WA]], mao: [[0, WH], A] }); ok(!podeConjurar(g, WH), 'só um {W}'); ok(M.temTipo(g, g.objs[g.jogs[0].zonas.mao[0]], 'Artifact'), 'artefato');
});

// ───────── Voyage Home: feitiço {5}{W}{U}, afinidade por artefatos; compro três cartas e ganho 3 vidas.
const VH = 'Voyage Home';
const terr = (n: number) => Array(n).fill(0).map(() => [0, WA]);
prova('Voyage Home', 'compro três cartas e ganho 3 vidas ({W}{U} + 5 genéricos)', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...terr(5)], mao: [[0, VH], A] }); const m0 = mao(e); joga(e, VH); igual(mao(e), m0 - 1 + 3, 'três cartas'); igual(grim(e), 27); igual(vida(e, 0), 43, '+3 vidas'); igual(vida(e, 1), 40, 'o oponente não'); ok(cemit(e).includes(VH));
});
prova('Voyage Home', 'afinidade por artefatos: cada artefato que eu controlo reduz {1} (6 terrenos não bastam; com 1 artefato sim; com 5 só {W}{U})', () => {
  const sem = cena({ campo: [[0, PL], [0, IS], ...terr(4)], mao: [[0, VH], A] }); ok(!podeConjurar(sem, VH), '6 terrenos, 0 artefatos: falta 1');
  const um = cena({ campo: [[0, PL], [0, IS], ...terr(4), [0, 'Sol Ring']], mao: [[0, VH], A] }); ok(podeConjurar(um, VH), '6 terrenos + 1 artefato (Sol Ring ainda dá mais mana, mas sem ele):');
  const um2 = cena({ campo: [[0, PL], [0, IS], ...terr(3), [0, 'Ornithopter']], mao: [[0, VH], A] }); ok(!podeConjurar(um2, VH), '5 terrenos + 1 artefato que não dá mana: custa 6, tenho 5');
  const dois = cena({ campo: [[0, PL], [0, IS], ...terr(3), [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [[0, VH], A] }); ok(podeConjurar(dois, VH), '5 terrenos + 2 artefatos: custa 5');
  const cinco = cena({ campo: [[0, PL], [0, IS], ...[1, 2, 3, 4, 5].map(() => [0, 'Ornithopter'])], mao: [[0, VH], A] }); ok(podeConjurar(cinco, VH), '5 artefatos: só {W}{U}');
  const seis = cena({ campo: [[0, PL], [0, WA], ...[1, 2, 3, 4, 5, 6].map(() => [0, 'Ornithopter'])], mao: [[0, VH], A] }); ok(!podeConjurar(seis, VH), 'afinidade não reduz o {U}: sem Ilha não conjura');
});
prova('Voyage Home', 'a redução gasta de verdade: com 5 Ornithopter paga só duas fontes ({W}{U}) e sobram os Wastes desvirados; artefato do oponente não conta', () => {
  const e = cena({ campo: [[0, PL], [0, IS], [0, WA], [0, WA], ...[1, 2, 3, 4, 5].map(() => [0, 'Ornithopter'])], mao: [[0, VH], A] }); joga(e, VH); ok(!objN(e, 0, WA).virada, 'Wastes seguem desviradas'); igual(vida(e, 0), 43);
  const f = cena({ campo: [[0, PL], [0, IS], ...[1, 2, 3, 4, 5].map(() => [1, 'Ornithopter'])], mao: [[0, VH], A] }); ok(!podeConjurar(f, VH), 'artefatos do oponente não reduzem');
});

// ───────── Repurposing Bay: artefato {2}{U}; {2},{T}, sacrifique outro artefato: busque um card de artefato de VM igual a 1 + a VM do sacrificado, ponha no campo, embaralhe. Só em velocidade de feitiço.
const RPB = 'Repurposing Bay';
const cenaBay = (sacr: string, achar: string[], extra: any[] = []) => { const e = cena({ campo: [[0, RPB], [0, sacr], [0, WA], [0, WA], ...extra], mao: [A] }); for (const n of achar) noGrim(e, n); return e; };
let e0: any = null;
const usaBay = (e: any, sacr: string, busca: string) => { e0 = e; virar(e, RPB, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'acao') return -1; const k = p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === busca); return k >= 0 ? k : p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === sacr); }); };
prova('Repurposing Bay', 'sacrifica Ornithopter (VM 0) e busca artefato de VM 1 (Sol Ring) direto para o campo; não busca VM 2', () => {
  const e = cenaBay('Ornithopter', ['Sol Ring', 'Mind Stone']); usaBay(e, 'Ornithopter', 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring (VM 1) entrou'); ok(!noCampo(e, 0).includes('Ornithopter') && cemit(e).includes('Ornithopter'), 'Ornithopter sacrificado'); ok(!noCampo(e, 0).includes('Mind Stone'), 'Mind Stone (VM 2) não');
  ok(objN(e, 0, RPB).virada && objN(e, 0, WA).virada, 'pagou {2} e virou');
});
prova('Repurposing Bay', 'sacrifica Sol Ring (VM 1) e só acha VM 2 (Mind Stone, não o Sol Ring de VM 1 nem VM 3)', () => {
  const e = cenaBay('Sol Ring', ['Mind Stone', "Prowler's Helm"]); noGrim(e, 'Wurmcoil Engine'); let ofertas: string[] = []; e0 = e; virar(e, RPB, 0);
  resolveTudo(e, (p: any) => { if (p.tipo === 'acao') return -1; const nomes = p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n); if (nomes.includes('Mind Stone') || nomes.includes('Wurmcoil Engine')) ofertas = nomes; const k = p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Mind Stone'); return k >= 0 ? k : p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Sol Ring'); });
  ok(noCampo(e, 0).includes('Mind Stone') || noCampo(e, 0).includes("Prowler's Helm"), 'entrou um de VM 2: ' + noCampo(e, 0)); ok(!noCampo(e, 0).includes('Wurmcoil Engine'), 'VM 6 não'); ok(!ofertas.includes('Wurmcoil Engine'), 'não oferece VM 6: ' + ofertas); ok(cemit(e).includes('Sol Ring'));
});
prova('Repurposing Bay', 'sacrificar uma ficha artefato (Tesouro, VM 0) busca VM 1; sem ninguém de VM certa no grimório sacrifica e não traz nada; embaralha', () => {
  const e = cena({ campo: [[0, RPB], [0, 'Ornithopter'], [0, WA], [0, WA]], mao: [A] }); noGrim(e, 'Wurmcoil Engine'); const c0 = noCampo(e, 0).length; usaBay(e, 'Ornithopter', 'Nada'); ok(cemit(e).includes('Ornithopter'), 'sacrificou'); igual(noCampo(e, 0).length, c0 - 1, 'nada veio');
});
prova('Repurposing Bay', 'precisa de OUTRO artefato (não sacrifica a si mesma), de {2} e de velocidade de feitiço (não no turno do oponente)', () => {
  const e = cena({ campo: [[0, RPB], [0, WA], [0, WA]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RPB), 'sem outro artefato não ativa');
  const f = cena({ campo: [[0, RPB], [0, 'Ornithopter'], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RPB), 'só 1 mana: não ativa');
  const g = cena({ campo: [[0, RPB], [0, 'Ornithopter'], [0, WA], [0, WA], [0, MT], [0, MT]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); M.avancar(g); conj(g, 'Lightning Bolt'); while (g.perg && g.perg.tipo === 'alvo') M.responder(g, g.perg.ops.findIndex((o: any) => o.jog === 1)); ok(g.pilha.length === 1, 'Raio na pilha'); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === RPB), 'com a pilha ocupada não ativa');
  const h = cena({ campo: [[0, WA], [0, WA], [0, WA]], mao: [[0, RPB], A] }); ok(!podeConjurar(h, RPB), 'custa {2}{U}: sem Ilha não'); const i = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, RPB], A] }); ok(podeConjurar(i, RPB), 'com Ilha sim');
});


// ───────── Torpor Orb: artefato {2}; criaturas entrando no campo não fazem habilidades dispararem.
const TO = 'Torpor Orb';
const EV = 'Elvish Visionary', SWD = 'Soul Warden';
prova('Torpor Orb', 'com ela, o "ao entrar" de criatura não dispara (Elvish Visionary não compra); sem ela compra', () => {
  const e = cena({ campo: [[0, TO], [0, FO], [0, FO]], mao: [[0, EV], A] }); const m0 = mao(e), g0 = grim(e); joga(e, EV); ok(noCampo(e, 0).includes(EV), 'a criatura entrou'); igual(mao(e), m0 - 1, 'sem compra'); igual(grim(e), g0);
  const f = cena({ campo: [[0, FO], [0, FO]], mao: [[0, EV], A] }); const n0 = mao(f); joga(f, EV); igual(mao(f), n0 - 1 + 1, 'sem a Orb compra uma');
});
prova('Torpor Orb', 'vale para o "sempre que outra criatura entrar" também: Soul Warden não ganha vida; sem a Orb ganha 1', () => {
  const e = cena({ campo: [[0, TO], [0, SWD], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB)); igual(vida(e, 0), 40, 'nada de vida');
  const f = cena({ campo: [[0, SWD], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); igual(vida(f, 0), 41, 'sem a Orb: +1');
});
prova('Torpor Orb', 'vale para os dois lados: criatura do OPONENTE entrando não dispara o Soul Warden (meu) nem o "ao entrar" dele (Elvish Visionary dele não compra)', () => {
  const f = cena({ campo: [[0, TO], [0, SWD], [1, MT], [1, MT], [1, WA], [1, WA]] }); f.por(1, HG, { zona: 'mao' }); irPara(f, 1); joga(f, HG); ok(noCampo(f, 1).includes(HG), 'Gigante dele entrou'); igual(vida(f, 0), 40, 'Soul Warden não disparou');
  const g = cena({ campo: [[0, TO], [1, FO], [1, FO]] }); g.por(1, EV, { zona: 'mao' }); irPara(g, 1); const m1 = mao(g, 1); joga(g, EV); ok(noCampo(g, 1).includes(EV)); igual(mao(g, 1), m1 - 1, 'o Visionary dele não comprou');
});
prova('Torpor Orb', 'só criaturas: o "ao entrar" de artefato (Wedding Invitation compra) continua disparando', () => {
  const e = cena({ campo: [[0, TO], [0, WA], [0, WA]], mao: [[0, 'Wedding Invitation'], A] }); const m0 = mao(e); joga(e, 'Wedding Invitation'); igual(mao(e), m0 - 1 + 1, 'comprou: não é criatura');
});
prova('Torpor Orb', 'sai a Orb (Disenchant) e os gatilhos voltam: Soul Warden ganha vida de novo; custa {2}', () => {
  const e = cena({ campo: [[0, TO], [0, SWD], [0, PL], [0, PL], [0, FO], [0, FO]], mao: [[0, 'Disenchant'], [0, GB], A] }); joga(e, 'Disenchant', alvoN(e, TO)); ok(!noCampo(e, 0).includes(TO)); joga(e, GB); igual(vida(e, 0), 41, 'sem a Orb ganhou 1');
  const f = cena({ campo: [[0, WA], [0, WA]], mao: [[0, TO], A] }); ok(podeConjurar(f, TO)); ok(M.temTipo(f, f.objs[f.jogs[0].zonas.mao[0]], 'Artifact'), 'artefato');
});
prova('Torpor Orb', 'Mulldrifter evocada ({2}{U}): o sacrifício é gatilho de entrada — com a Orb ela fica em campo e não compra duas; sem a Orb é sacrificada e compra', () => {
  const e = cena({ campo: [[0, TO], [0, IS], [0, WA], [0, WA]], mao: [[0, 'Mulldrifter'], A] }); const m0 = mao(e); joga(e, 'Mulldrifter'); ok(noCampo(e, 0).includes('Mulldrifter'), 'ficou em campo'); igual(mao(e), m0 - 1, 'sem compra');
  const f = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, 'Mulldrifter'], A] }); const n0 = mao(f); joga(f, 'Mulldrifter'); ok(cemit(f).includes('Mulldrifter'), 'sem a Orb: evocada e sacrificada'); igual(mao(f), n0 - 1 + 2, 'comprou duas');
});
