// src/motor/testes/prova/mesa-lote134.test.ts — T69 lote 134: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Count on Luck a Demonic Junker).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { tipos, prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, resolvePilha, passarAte } from './ajuda';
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
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0) => { e.perg = null; M.avancar(e); ativa(e, nome, k); };
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const podeAtivar = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp', LB = 'Lightning Bolt', GG = 'Giant Growth', OT = 'Ornithopter';
const T = (...ns: string[]) => ns.map(n => [0, n]);
const alvoId = (id: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === id) : -1;

const topo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const ofereceTerrX = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === n); };
const ofertaTerr = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === n); };

// ───────── Count on Luck: {R}{R}{R} encantamento; no início da minha manutenção exilo a carta do topo do grimório; posso jogá-la neste turno.
const CL = 'Count on Luck';
const noExilio = (e: any, n: string, j = 0) => e.jogs[j].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === n);
const ofertaExilio = (e: any, n: string, a: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id].n === n && e.objs[o.id].zona === 'exilio');
/** minha manutenção com `cima` no topo e uma Wastes embaixo (a que compro); para na principal1 */
const manutencaoCom = (cfg: any, cima: string) => { const e = cena({ ...cfg, passo: 'final' }); e.turno.ativo = 1; topo(e, WA); topo(e, cima); andaAte(e, 'principal1'); resolveTudo(e); return e; };
prova('Count on Luck', 'na minha manutenção exila o topo do grimório (não vai para a mão nem para o cemitério) e deixa jogar o terreno exilado, que gasta a jogada de terreno do turno', () => {
  const e = manutencaoCom({ campo: [[0, CL]], mao: [[0, MT], A] }, MT); igual(e.turno.ativo, 0, 'meu turno'); const m = noExilio(e, MT); ok(m, 'Mountain exilada'); ok(!cemit(e).includes(MT), 'não foi ao cemitério'); ok(naZona(e, 0, 'mao').filter(n => n === MT).length === 1, 'a Mountain da mão continua só uma (a exilada não foi para a mão)');
  e.turno.feito = false; e.perg = null; M.avancar(e); ok(ofertaExilio(e, MT, 'terreno'), 'terreno do exílio é oferecido'); respE(e, (o: any) => o.a === 'terreno' && o.id === m.id); resolveTudo(e);
  ok(noCampo(e, 0).includes(MT) && !noExilio(e, MT), 'Mountain entrou no campo'); ok(!ofertaTerr(e, MT), 'a jogada de terreno do turno foi gasta (nem a da mão é oferecida)');
});
prova('Count on Luck', 'a mágica exilada (Lightning Bolt) é conjurada do exílio com meu mana e depois vai ao cemitério; 3 de dano', () => {
  const e = manutencaoCom({ campo: [[0, CL], [0, MT]] }, LB); const b = noExilio(e, LB); ok(b, 'Bolt exilado'); ok(ofertaExilio(e, LB, 'conjurar') || (e.perg = null, M.avancar(e), ofertaExilio(e, LB, 'conjurar')), 'conjurar do exílio');
  respE(e, (o: any) => o.a === 'conjurar' && o.id === b.id); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37, '3 de dano'); ok(cemit(e).includes(LB) && !noExilio(e, LB), 'Bolt no cemitério');
});
prova('Count on Luck', 'só neste turno: se não jogo a carta, ela fica no exílio e no meu turno seguinte não pode mais ser jogada (a nova exilada sim); no turno do oponente nada é exilado', () => {
  const e = manutencaoCom({ campo: [[0, CL], [0, MT]], mao: [A] }, LB); ok(noExilio(e, LB), 'Bolt exilado'); const g0 = grim(e, 0);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'agora é do oponente'); andaAte(e, 'principal1'); igual(grim(e, 0), g0, 'na manutenção do oponente não exilei nada');
  topo(e, MT); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); resolveTudo(e);
  ok(noExilio(e, LB) && noExilio(e, MT), 'as duas no exílio'); e.perg = null; M.avancar(e); const velho = noExilio(e, LB), novo = noExilio(e, MT);
  ok(!e.perg.ops.some((o: any) => o.id === velho.id && (o.a === 'conjurar' || o.a === 'terreno')), 'a do turno passado não é jogável'); ok(e.perg.ops.some((o: any) => o.id === novo.id && o.a === 'terreno'), 'a nova é jogável');
});

// ───────── Genesis Ultimatum: {G}{G}{U}{U}{U}{R}{R} feitiço; olho as 5 de cima; ponho no campo qualquer número de cartas permanentes entre elas e o resto na mão; exilo Genesis Ultimatum.
const GU = 'Genesis Ultimatum';
const cenaGU = (cima: string[]) => { const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(3, 0, IS), ...terrenos(2, 0, MT)], mao: [[0, GU], A] }); for (const n of [...cima].reverse()) topo(e, n); return e; };
/** escolhe (uma a uma) só as cartas com esses nomes; depois "nenhum" */
const escolheNomes = (e: any, nomes: string[]) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && nomes.includes(e.objs[o.id].n)) : -1;
const nenhum = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Genesis Ultimatum', 'olha as 5 de cima: as permanentes escolhidas (criatura e terreno) entram no campo, o resto (Lightning Bolt) vai para a mão, e o feitiço é exilado em vez de ir ao cemitério', () => {
  const e = cenaGU([GB, MT, HG, LB, 'Plains']); const g0 = grim(e); const f = escolheNomes(e, [GB, MT, HG]); joga(e, GU, ou(f, nenhum));
  const c = noCampo(e, 0); ok(c.includes(GB) && c.includes(HG) && c.filter(n => n === MT).length === 3, 'Urso, Gigante e a Mountain entraram: ' + c); ok(!c.includes('Plains'), 'Plains não foi escolhida');
  const m = naZona(e, 0, 'mao'); ok(m.includes(LB) && m.includes('Plains'), 'o resto foi para a mão: ' + m); ok(!m.includes(GB) && !m.includes(HG), 'as escolhidas não foram para a mão');
  igual(exilio(e), [GU], 'Genesis Ultimatum exilada'); ok(!cemit(e).includes(GU), 'não vai ao cemitério'); igual(g0 - grim(e), 5, 'olhou exatamente 5 cartas');
});
prova('Genesis Ultimatum', 'não-permanentes (Lightning Bolt) nunca podem ser postas no campo — nem são oferecidas; posso não pôr nada (tudo vai para a mão); "qualquer número" inclui as 5 permanentes', () => {
  const e = cenaGU([LB, 'Counterspell', 'Divination', 'Shock', 'Opt']); joga(e, GU, nenhum); igual(noCampo(e, 0).length, 7, 'nada entrou (só meus 7 terrenos)'); ok(['Counterspell', 'Divination', 'Shock', 'Opt', LB].every(n => naZona(e, 0, 'mao').includes(n)), 'as 5 não-permanentes vão para a mão');
  const g = cenaGU([GB, LB, HG, 'Plains', MT]); g.perg = null; M.avancar(g); conj(g, GU);
  ok(g.perg.tipo === 'cavar', 'perguntou o que pôr'); const nomes = g.perg.ops.filter((o: any) => o.a === 'cavar').map((o: any) => g.objs[o.id].n).sort(); igual(nomes, [GB, HG, 'Plains', MT].sort(), 'só as permanentes são oferecidas (sem o Bolt)');
  resolveTudo(g, nenhum); igual(noCampo(g, 0).length, 7, 'nada entrou'); ok(naZona(g, 0, 'mao').includes(GB) && naZona(g, 0, 'mao').includes(LB), 'tudo na mão');
  const h = cenaGU([GB, HG, 'Plains', MT, 'Sol Ring']); joga(h, GU, ou(escolheNomes(h, [GB, HG, 'Plains', MT, 'Sol Ring']), nenhum)); ok(['Sol Ring', GB, HG, 'Plains'].every(n => noCampo(h, 0).includes(n)), 'as 5 entraram'); igual(naZona(h, 0, 'mao'), [OT], 'só a âncora sobrou na mão');
});
prova('Genesis Ultimatum', 'pega só entre as 5 de cima (a 6ª fica no grimório) e exige as 7 manas {G}{G}{U}{U}{U}{R}{R} (sem {R} não é oferecida)', () => {
  const e = cenaGU([GB, GB, GB, GB, GB, HG]); joga(e, GU, ou(escolheNomes(e, [GB, HG]), nenhum)); igual(noCampo(e, 0).filter(n => n === GB).length, 5, 'cinco Ursos'); ok(!noCampo(e, 0).includes(HG), 'a 6ª carta não foi vista'); ok(naZona(e, 0, 'grimorio').length > 0);
  const f = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(3, 0, IS), ...terrenos(2, 0, 'Plains')], mao: [[0, GU], A] }); ok(!podeConjurar(f, GU), 'sem {R}');
  const g = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(3, 0, IS), ...terrenos(2, 0, MT)], mao: [[0, GU], A] }); ok(podeConjurar(g, GU), 'com GGUUURR');
});

// ───────── Flow State: {1}{U} feitiço; olho as 3 de cima, ponho uma na mão e o resto no fundo em qualquer ordem; se há um instantâneo E um feitiço no meu cemitério, em vez disso ponho duas na mão.
const FS = 'Flow State';
const cenaFS = (cem: string[]) => { const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, FS], A] }); for (const n of [HG, LB, GB]) topo(e, n); for (const c of cem) e.por(0, c, { zona: 'cemiterio' }); return e; };
const primeiraCavar = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar') : p.tipo === 'ordemFundo' ? 0 : -1;
prova('Flow State', 'sem instantâneo e feitiço no cemitério: olha 3, pega UMA para a mão e as outras duas vão para o fundo do grimório', () => {
  const e = cenaFS([]); const g0 = grim(e); const m0 = mao(e); joga(e, FS, primeiraCavar); igual(mao(e) - m0, 0, 'saiu o Flow State (−1) e entrou 1 carta (+1)'); ok(naZona(e, 0, 'mao').length === 2); igual(g0 - grim(e), 1, 'só 1 carta saiu do grimório, as outras 2 ficaram nele');
  const nm = naZona(e, 0, 'mao'); const escolhida = [GB, LB, HG].filter(n => nm.includes(n)); igual(escolhida.length, 1, 'uma das 3 viu a mão: ' + nm); const fundo = naZona(e, 0, 'grimorio').slice(0, 2); ok(fundo.every(n => [GB, LB, HG].includes(n) && n !== escolhida[0]), 'as outras duas estão no fundo: ' + fundo);
  ok(cemit(e).includes(FS), 'Flow State no cemitério');
});
prova('Flow State', 'com um instantâneo (Lightning Bolt) E um feitiço (Divination) no cemitério: põe DUAS na mão e a terceira no fundo', () => {
  const e = cenaFS([LB, 'Divination']); const g0 = grim(e); joga(e, FS, primeiraCavar); const nm = naZona(e, 0, 'mao'); igual(nm.filter(n => [GB, LB, HG].includes(n)).length, 2, 'duas cartas do topo na mão: ' + nm); igual(g0 - grim(e), 2, 'saíram 2 do grimório'); ok([GB, LB, HG].includes(naZona(e, 0, 'grimorio')[0]), 'a restante no fundo');
});
prova('Flow State', 'só um dos tipos no cemitério não basta, e o próprio Flow State (na pilha) não conta como o feitiço: só instantâneo → 1 carta; só feitiço → 1 carta', () => {
  const e = cenaFS([LB]); const g0 = grim(e); joga(e, FS, primeiraCavar); igual(g0 - grim(e), 1, 'só instantâneo: pega uma (o Flow State não conta como feitiço)');
  const f = cenaFS(['Divination']); const g1 = grim(f); joga(f, FS, primeiraCavar); igual(g1 - grim(f), 1, 'só feitiço: pega uma');
  const g = cenaFS(['Grizzly Bears', 'Hill Giant']); const g2 = grim(g); joga(g, FS, primeiraCavar); igual(g2 - grim(g), 1, 'criaturas no cemitério não contam');
  const i = cenaFS([]); i.por(1, LB, { zona: 'cemiterio' }); i.por(1, 'Divination', { zona: 'cemiterio' }); const g3 = grim(i); joga(i, FS, primeiraCavar); igual(g3 - grim(i), 1, 'cemitério do oponente não conta (só o meu)');
});

// ───────── Arcane Adaptation: {2}{U} encantamento; ao entrar escolho um tipo de criatura; minhas criaturas (campo) e as mágicas de criatura/cartas de criatura minhas fora do campo são do tipo escolhido além dos outros.
const AA = 'Arcane Adaptation';
const escolheTipo = (t: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === t) : -1;
const tc = (e: any, o: any) => M.tiposCriatura(e, o);
const cenaAA = () => { const e = cena({ campo: [...terrenos(3, 0, IS), [0, GB], [0, 'Goblin King'], [1, HG]], mao: [[0, AA], [0, HG], A] }); e.por(0, 'Elvish Mystic', { zona: 'cemiterio' }); e.por(0, LB, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); return e; };
const daZona = (e: any, z: string, j: number, n: string) => e.jogs[j].zonas[z].map((i: number) => e.objs[i]).find((o: any) => o.n === n);
prova('Arcane Adaptation', 'ao entrar pergunta o tipo de criatura; minhas criaturas em campo ganham o tipo ALÉM dos que têm (Urso vira Urso Goblin e recebe o +1/+1 do Goblin King); a do oponente não muda', () => {
  const e = cenaAA(); igual(tc(e, objN(e, 0, GB)), ['Bear'], 'antes só Urso'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(M.temTipo(e, objN(e, 0, 'Goblin King'), 'Creature'));
  joga(e, AA, escolheTipo('Goblin')); ok(noCampo(e, 0).includes(AA), 'encantamento em campo'); ok(M.temTipo(e, objN(e, 0, AA), 'Enchantment') && !M.temTipo(e, objN(e, 0, AA), 'Creature'));
  igual(tc(e, objN(e, 0, GB)), ['Bear', 'Goblin'], 'Urso Goblin (além do tipo original)'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'o Goblin King pumpa o novo Goblin');
  igual(tc(e, objN(e, 1, HG)), ['Giant'], 'Gigante do oponente continua só Gigante'); igual(pt(e, objN(e, 1, HG)), [3, 3]);
});
prova('Arcane Adaptation', 'vale também para cartas de criatura minhas fora do campo (mão e cemitério), mas não para as do oponente nem para mágicas não-criatura (Lightning Bolt)', () => {
  const e = cenaAA(); joga(e, AA, escolheTipo('Goblin'));
  igual(tc(e, daZona(e, 'mao', 0, HG)), ['Giant', 'Goblin'], 'Gigante na minha mão é Goblin'); igual(tc(e, daZona(e, 'cemiterio', 0, 'Elvish Mystic')), ['Elf', 'Druid', 'Goblin'], 'Elfo no meu cemitério');
  igual(tc(e, daZona(e, 'mao', 1, HG)), ['Giant'], 'Gigante na mão do oponente não'); igual(tc(e, daZona(e, 'mao', 0, LB)), [], 'Lightning Bolt não é criatura');
});
prova('Arcane Adaptation', 'criatura que entra depois também vira do tipo escolhido; se o encantamento sai (Disenchant) tudo volta ao normal', () => {
  const e = cena({ campo: [...terrenos(6, 0, IS), [0, 'Goblin King'], [0, 'Plains'], [0, FO]], mao: [[0, AA], [0, GB], [0, 'Disenchant'], A] }); joga(e, AA, escolheTipo('Goblin')); joga(e, GB); igual(tc(e, objN(e, 0, GB)), ['Bear', 'Goblin'], 'Urso recém-conjurado'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
  joga(e, 'Disenchant', alvoN(e, AA)); ok(!noCampo(e, 0).includes(AA), 'Aura destruída'); igual(tc(e, objN(e, 0, GB)), ['Bear'], 'volta a ser só Urso'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});

// ───────── Search for Azcanta: {1}{U} encantamento; na minha manutenção vigio 1 e, se há 7+ cartas no meu cemitério, posso transformá-la em Azcanta, the Sunken Ruin (terreno lendário: {T}: {U}; {2}{U},{T}: olho as 4 de cima e posso revelar uma carta não-criatura e não-terreno para a mão, o resto no fundo em ordem aleatória).
const SA2 = 'Search for Azcanta', AZ = 'Azcanta, the Sunken Ruin';
const vigia = (destino: 'topo' | 'cemiterio') => (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === destino) : -1;
const simTransforma = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const cenaAz = (nCem: number, extra: any[] = []) => { const e = cena({ campo: [[0, SA2], ...extra], passo: 'final' }); e.turno.ativo = 1; for (let i = 0; i < nCem; i++) e.por(0, GB, { zona: 'cemiterio' }); return e; };
const faceAtual = (e: any) => M.dadoDe(e, objN(e, 0, SA2)).n;
const manutencaoAz = (e: any, f: (p: any) => number) => { topo(e, WA); andaAte(e, 'principal1', f); };
prova('Search for Azcanta', 'na manutenção vigia 1 (posso mandar a carta ao cemitério); com 7+ cartas no cemitério e aceitando, vira Azcanta, the Sunken Ruin: terreno lendário, deixa de ser encantamento', () => {
  const e = cenaAz(7); ok(M.temTipo(e, objN(e, 0, SA2), 'Enchantment') && !M.temTipo(e, objN(e, 0, SA2), 'Land'), 'antes: encantamento'); manutencaoAz(e, ou(vigia('cemiterio'), simTransforma));
  igual(cemit(e).length, 8, 'a carta vigiada foi ao cemitério'); igual(faceAtual(e), AZ, 'transformada'); const o = objN(e, 0, SA2); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Enchantment'), 'terreno, não encantamento'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário');
});
prova('Search for Azcanta', 'a checagem das 7 cartas vem DEPOIS de vigiar: com 6 no cemitério, vigiar para o cemitério (7) deixa transformar; vigiar mantendo no topo (6) não oferece a transformação; recusar mantém o encantamento', () => {
  const e = cenaAz(6); manutencaoAz(e, ou(vigia('cemiterio'), simTransforma)); igual(faceAtual(e), AZ, '6 + vigiar = 7: transforma');
  const f = cenaAz(6); let perguntou = false; manutencaoAz(f, p => { if (p.tipo === 'talvez') perguntou = true; return vigia('topo')(p); }); ok(!perguntou, 'com 6 nem pergunta'); igual(faceAtual(f), SA2, 'segue encantamento');
  const g = cenaAz(9); manutencaoAz(g, ou(vigia('topo'), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1)); igual(faceAtual(g), SA2, 'recusou: continua encantamento'); ok(M.temTipo(g, objN(g, 0, SA2), 'Enchantment'));
});
prova('Search for Azcanta', 'só dispara na MINHA manutenção (não na do oponente); sem a carta de cemitério do oponente contando (só o meu cemitério)', () => {
  const e = cena({ campo: [[0, SA2]], passo: 'final' }); e.turno.ativo = 0; for (let i = 0; i < 7; i++) e.por(0, GB, { zona: 'cemiterio' }); let viu = false; andaAte(e, 'principal1', p => { if (p.tipo === 'vigiar') viu = true; return -1; }); ok(e.turno.ativo === 1 && !viu, 'na manutenção do oponente não vigiei');
  const f = cenaAz(0); for (let i = 0; i < 9; i++) f.por(1, GB, { zona: 'cemiterio' }); let t = false; manutencaoAz(f, p => { if (p.tipo === 'talvez') t = true; return vigia('topo')(p); }); ok(!t, 'cemitério do oponente não conta'); igual(faceAtual(f), SA2);
});
prova('Search for Azcanta', 'face de trás: {T}: {U}; {2}{U},{T}: olha as 4 de cima, posso revelar uma NÃO-criatura e NÃO-terreno (Lightning Bolt) para a mão (criatura e terreno não são oferecidos) e o resto vai para o fundo', () => {
  const e = cenaAz(7, terrenos(3, 0, IS)); manutencaoAz(e, ou(vigia('cemiterio'), simTransforma)); igual(faceAtual(e), AZ);
  for (const n of ['Plains', GB, LB, HG, 'Shock']) topo(e, n); topo(e, 'Plains'); topo(e, GB); topo(e, HG); topo(e, LB); const m0 = mao(e), g0 = grim(e);
  e.perg = null; M.avancar(e); ativa(e, SA2, 0); resolveTudo(e, p => { if (p.tipo === 'cavar') { const nomes = p.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n); ok(nomes.length > 0 && nomes.every((n: string) => n !== GB && n !== HG && n !== 'Plains'), 'só não-criatura não-terreno: ' + nomes); return p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === LB); } return -1; });
  igual(mao(e) - m0, 1, 'uma carta na mão'); ok(naZona(e, 0, 'mao').includes(LB), 'Lightning Bolt'); igual(g0 - grim(e), 1, 'só uma saiu do grimório (o resto vai ao fundo)'); ok(objN(e, 0, SA2).virada, 'Azcanta virou (custo)');
  const f = cenaAz(7, terrenos(2, 0, IS)); manutencaoAz(f, ou(vigia('cemiterio'), simTransforma)); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SA2), 'sem {2}{U} extra não é oferecida');
});
prova('Search for Azcanta', 'face de trás produz {U} ({T}: {U}): paga Divination com Azcanta + 2 Ilhas', () => {
  const e = cenaAz(7, terrenos(2, 0, IS)); manutencaoAz(e, ou(vigia('cemiterio'), simTransforma)); igual(faceAtual(e), AZ); e.por(0, 'Divination', { zona: 'mao' }); ok(podeConjurar(e, 'Divination'), 'Azcanta {U} + 2 Ilhas = {2}{U}');
  const g = cena({ campo: [[0, SA2], ...terrenos(2, 0, IS)] }); g.por(0, 'Divination', { zona: 'mao' }); ok(!podeConjurar(g, 'Divination'), 'o encantamento não produz mana (só 2 Ilhas)');
});

// ───────── Lumbering Worldwagon: {2}{G} artefato Veículo */4; poder = número de terrenos que controlo; quando entra ou ataca posso procurar um terreno básico e pô-lo virado no campo; Tripular 4.
const LW = 'Lumbering Worldwagon';
const terrenosMeus = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land')).length;
prova('Lumbering Worldwagon', 'Veículo artefato (não é criatura sem tripular); ao entrar procuro um terreno básico e ele entra VIRADO no campo (recusando, nada entra)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO]], mao: [[0, LW], A] }); joga(e, LW, sim); const w = objN(e, 0, LW); ok(M.temTipo(e, w, 'Artifact') && M.dadoDe(e, w).sub.includes('Vehicle') && !M.temTipo(e, w, 'Creature'), 'Veículo artefato');
  igual(terrenosMeus(e), 4, 'um terreno novo'); const novo = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === WA); igual(novo.length, 1, 'o básico buscado (Wastes)'); ok(novo[0].virada, 'entrou virado');
  const f = cena({ campo: [[0, FO], [0, FO], [0, FO]], mao: [[0, LW], A] }); joga(f, LW, nao); igual(terrenosMeus(f), 3, 'recusei: nenhum terreno'); const g = cena({ campo: terrenos(3, 0, FO), mao: [[0, LW], A] }); const g0 = grim(g); joga(g, LW, sim); igual(g0 - grim(g), 1, 'saiu uma carta do grimório');
});
prova('Lumbering Worldwagon', 'só terreno BÁSICO: sem básico no grimório a busca não acha nada', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, LW], A], grimorio: 0 }); for (const n of ['Hill Giant', 'Sol Ring', 'Command Tower']) topo(e, n); joga(e, LW, sim); igual(terrenosMeus(e), 3, 'Command Tower (não básico) não pode ser buscada');
});
prova('Lumbering Worldwagon', 'tripular 4: Gigante (3) sozinho não basta; Gigante + Urso (3+2) tripulam e viram criatura */4 com poder = número de terrenos que controlo', () => {
  const e = cena({ campo: [[0, LW], [0, HG], ...terrenos(5, 0, FO)] }); e.jogs[0].zonas.mao.length = 0; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LW), 'poder 3 não tripula');
  const f = cena({ campo: [[0, LW], [0, HG], [0, GB], ...terrenos(5, 0, FO)] }); f.jogs[0].zonas.mao.length = 0; virar(f, LW, 0); resolveTudo(f, ou(pega(f, HG, 0), pega(f, GB, 0))); const w = objN(f, 0, LW);
  ok(M.temTipo(f, w, 'Creature'), 'virou criatura'); igual(pt(f, w), [5, 4], '5 terrenos: 5/4'); ok(objN(f, 0, HG).virada, 'tripulou virando o Gigante');
  f.por(0, FO); igual(M.poder(f, objN(f, 0, LW)), 6, 'poder acompanha os terrenos: um a mais = 6'); const o = cena({ campo: [[0, LW], [0, HG], [0, GB], ...terrenos(5, 0, FO), [1, 'Forest'], [1, 'Forest']] }); o.jogs[0].zonas.mao.length = 0; virar(o, LW, 0); resolveTudo(o, ou(pega(o, HG, 0), pega(o, GB, 0))); igual(M.poder(o, objN(o, 0, LW)), 5, 'terrenos do oponente não contam');
});
prova('Lumbering Worldwagon', 'ao atacar procura outro básico virado (e o poder já sobe) e causa dano igual ao poder', () => {
  const e = cena({ campo: [[0, LW], [0, HG], [0, GB], ...terrenos(3, 0, FO)] }); e.jogs[0].zonas.mao.length = 0; virar(e, LW, 0); resolveTudo(e, ou(pega(e, HG, 0), pega(e, GB, 0))); igual(M.poder(e, objN(e, 0, LW)), 3);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, LW)); fecha(e, 'atacar'); resolveTudo(e, sim); igual(terrenosMeus(e), 4, 'o ataque buscou um terreno'); const nv = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === WA && o.ctrl === 0); ok(nv.length === 1 && nv[0].virada, 'virado');
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, 'dano 4 = terrenos no combate (poder subiu)');
  const f = cena({ campo: [[0, LW], [0, HG], [0, GB], ...terrenos(3, 0, FO)] }); f.jogs[0].zonas.mao.length = 0; virar(f, LW, 0); resolveTudo(f, ou(pega(f, HG, 0), pega(f, GB, 0))); ate(f, 'atacar'); atacaCom(f, objN(f, 0, LW)); fecha(f, 'atacar'); resolveTudo(f, nao); igual(terrenosMeus(f), 3, 'recusei na ataque'); andaAte(f, 'principal2', semBloqueio()); igual(vida(f, 1), 37);
});
prova('Lumbering Worldwagon', 'custa {2}{G} (sem {G} não é oferecida)', () => {
  const e = cena({ campo: terrenos(3, 0, WA), mao: [[0, LW], A] }); ok(!podeConjurar(e, LW), 'sem {G}'); const f = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, LW], A] }); ok(podeConjurar(f, LW)); const g = cena({ campo: [[0, FO], [0, WA]], mao: [[0, LW], A] }); ok(!podeConjurar(g, LW), 'só 2 manas');
});

// ───────── Jagged Barrens / Eroded Canyon: terreno Deserto; entra virado; quando entra causa 1 de dano a um oponente alvo; {T}: adicione uma das duas cores.
// ───────── Jagged Barrens
const mkJagged = (n = 2) => cena({ campo: [[1, GB]], mao: [[0, 'Jagged Barrens'], A], jogs: n });
prova('Jagged Barrens', 'terreno Deserto sem ser criatura; entra virado e causa 1 de dano ao oponente (alvo) ao entrar', () => {
  const e = mkJagged(); jogaTerreno(e, 'Jagged Barrens', alvoJ(1)); const o = objN(e, 0, 'Jagged Barrens'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Desert'), 'terreno Deserto'); ok(o.virada, 'entrou virado'); igual(vida(e, 1), 39, '1 de dano'); igual(vida(e, 0), 40, 'eu não sofro');
});
prova('Jagged Barrens', '{T}: {B} ou {R} (paga Dark Ritual e Lightning Bolt); não produz outra cor (Giant Growth); virado não produz', () => {
  const e = cena({ campo: [[0, 'Jagged Barrens'], [1, GB]], mao: [[0, 'Dark Ritual'], A] }); ok(ofertaConj(e, 'Dark Ritual'), 'B'); const f = cena({ campo: [[0, 'Jagged Barrens'], [1, GB]], mao: [[0, LB], A] }); ok(ofertaConj(f, LB), 'R');
  const g = cena({ campo: [[0, 'Jagged Barrens'], [1, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'não paga Giant Growth'); const h = cena({ campo: [[0, 'Jagged Barrens', { virada: true }], [1, GB]], mao: [[0, 'Dark Ritual'], A] }); ok(!ofertaConj(h, 'Dark Ritual'), 'virado não paga');
});
prova('Jagged Barrens', 'o dano vai só ao jogador alvo: com 3 jogadores escolho o oponente 2 e o 1 não sofre; o gatilho acontece de novo se outro Deserto entrar', () => {
  const e = mkJagged(3); jogaTerreno(e, 'Jagged Barrens', alvoJ(2)); igual(vida(e, 2), 39, 'alvo sofreu'); igual(vida(e, 1), 40, 'o outro oponente não'); const f = mkJagged(); jogaTerreno(f, 'Jagged Barrens', alvoJ(1)); igual(vida(f, 1), 39); f.por(0, 'Jagged Barrens', { zona: 'mao' }); entra(f, 'Jagged Barrens', 0, alvoJ(1)); igual(vida(f, 1), 38, 'cada entrada causa 1');
});

// ───────── Eroded Canyon
const mkEroded = (n = 2) => cena({ campo: [[1, GB]], mao: [[0, 'Eroded Canyon'], A], jogs: n });
prova('Eroded Canyon', 'terreno Deserto sem ser criatura; entra virado e causa 1 de dano ao oponente (alvo) ao entrar', () => {
  const e = mkEroded(); jogaTerreno(e, 'Eroded Canyon', alvoJ(1)); const o = objN(e, 0, 'Eroded Canyon'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Desert'), 'terreno Deserto'); ok(o.virada, 'entrou virado'); igual(vida(e, 1), 39, '1 de dano'); igual(vida(e, 0), 40, 'eu não sofro');
});
prova('Eroded Canyon', '{T}: {U} ou {R} (paga Opt e Lightning Bolt); não produz outra cor (Giant Growth); virado não produz', () => {
  const e = cena({ campo: [[0, 'Eroded Canyon'], [1, GB]], mao: [[0, 'Opt'], A] }); ok(ofertaConj(e, 'Opt'), 'U'); const f = cena({ campo: [[0, 'Eroded Canyon'], [1, GB]], mao: [[0, LB], A] }); ok(ofertaConj(f, LB), 'R');
  const g = cena({ campo: [[0, 'Eroded Canyon'], [1, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'não paga Giant Growth'); const h = cena({ campo: [[0, 'Eroded Canyon', { virada: true }], [1, GB]], mao: [[0, 'Opt'], A] }); ok(!ofertaConj(h, 'Opt'), 'virado não paga');
});
prova('Eroded Canyon', 'o dano vai só ao jogador alvo: com 3 jogadores escolho o oponente 2 e o 1 não sofre; o gatilho acontece de novo se outro Deserto entrar', () => {
  const e = mkEroded(3); jogaTerreno(e, 'Eroded Canyon', alvoJ(2)); igual(vida(e, 2), 39, 'alvo sofreu'); igual(vida(e, 1), 40, 'o outro oponente não'); const f = mkEroded(); jogaTerreno(f, 'Eroded Canyon', alvoJ(1)); igual(vida(f, 1), 39); f.por(0, 'Eroded Canyon', { zona: 'mao' }); entra(f, 'Eroded Canyon', 0, alvoJ(1)); igual(vida(f, 1), 38, 'cada entrada causa 1');
});


// ───────── Hidden Volcano: terreno Caverna; entra virado; {T}: {R}; {4}{R},{T}, sacrifique-o: Descobrir 4 (só como feitiço).
const HV = 'Hidden Volcano';
/** conjura e deixa a mágica na pilha com a prioridade comigo */
const lancaPilha = (e: any, n: string) => { if (!e.perg) M.avancar(e); conj(e, n); const { passo, n: t } = e.turno; for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) M.responder(e, M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
const cenaHV = (cima: string[], mt = 5) => { const e = cena({ campo: [[0, HV], ...terrenos(mt, 0, MT)], mao: [A] }); for (const n of [...cima].reverse()) topo(e, n); return e; };
const lanca = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const paraMao = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'mao') : -1;
prova('Hidden Volcano', 'terreno Caverna: entra virado; {T}: {R} paga Lightning Bolt; não paga {G}', () => {
  const e = cena({ mao: [[0, HV], A] }); jogaTerreno(e, HV); const o = objN(e, 0, HV); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Cave') && o.virada, 'Caverna entrou virada');
  const f = cena({ campo: [[0, HV], [1, GB]], mao: [[0, LB], A] }); ok(ofertaConj(f, LB), '{R}'); const g = cena({ campo: [[0, HV], [1, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'não é {G}');
});
prova('Hidden Volcano', '{4}{R},{T}, sacrificar: Descobrir 4 pula terrenos e cartas de custo maior que 4, conjura de graça a primeira não-terreno de custo ≤4 (Hill Giant) e põe o resto no fundo; o Vulcão vai ao cemitério', () => {
  const e = cenaHV(['Plains', 'Serra Angel', HG]); virar(e, HV, 0); resolveTudo(e, lanca); ok(!noCampo(e, 0).includes(HV) && cemit(e).includes(HV), 'Vulcão sacrificado'); ok(noCampo(e, 0).includes(HG), 'Hill Giant entrou de graça (conjurado)'); igual(noCampo(e, 0).filter(n => n === MT).length, 5, 'as 5 Mountains continuam: paguei {4}{R} e nada mais');
  ok(!naZona(e, 0, 'mao').includes('Serra Angel') && !naZona(e, 0, 'mao').includes('Plains'), 'o que foi pulado não vai à mão'); igual(naZona(e, 0, 'grimorio').slice(0, 2).sort(), ['Plains', 'Serra Angel'], 'Plains e Serra Angel no fundo'); igual(exilio(e), [], 'nada fica exilado');
});
prova('Hidden Volcano', 'posso recusar a conjuração grátis e levar a carta (MV 3, Lightning Bolt não: MV1) à mão; mágica instantânea descoberta conjurada de graça faz o efeito', () => {
  const e = cenaHV(['Plains', HG]); virar(e, HV, 0); resolveTudo(e, paraMao); ok(naZona(e, 0, 'mao').includes(HG) && !noCampo(e, 0).includes(HG), 'Hill Giant na mão'); igual(vida(e, 1), 40);
  const f = cenaHV([LB, HG]); virar(f, HV, 0); resolveTudo(f, ou(lanca, alvoJ(1))); igual(vida(f, 1), 37, 'Bolt conjurado de graça: 3 de dano'); ok(cemit(f).includes(LB)); ok(!noCampo(f, 0).includes(HG), 'parou no primeiro acerto (Hill Giant não foi tocado)');
});
prova('Hidden Volcano', 'custo: com só {3}{R} (4 outras manas) não é oferecida; só como feitiço (com mágica na pilha não aparece)', () => {
  const e = cenaHV([HG], 4); ok(!podeAtivar(e, HV), 'faltou 1 mana'); const f = cenaHV([HG], 5); ok(podeAtivar(f, HV), 'com 5 + o Vulcão');
  const g = cenaHV([HG], 5); g.por(0, LB, { zona: 'mao' }); g.por(0, LB, { zona: 'mao' }); g.perg = null; lancaPilha(g, LB); ok(g.pilha.length === 1 && g.perg && g.perg.tipo === 'acao', 'Bolt na pilha, prioridade comigo'); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === HV), 'com a pilha cheia (só como feitiço) não é oferecida');
  const h = cena({ campo: [[0, HV], ...terrenos(5, 0, 'Plains')], mao: [A] }); ok(!podeAtivar(h, HV), 'sem {R} além do próprio Vulcão (que se vira no custo) não');
});

// ───────── Ramunap Ruins: terreno Deserto; {T}: {C}; {T}, pague 1 de vida: {R}; {2}{R}{R},{T}, sacrifique um Deserto: causa 2 de dano a cada oponente.
const RR = 'Ramunap Ruins', JB = 'Jagged Barrens';
const sacrifica = (e: any, n: string) => (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.a === 'sacrificar' && e.objs[o.id].n === n) : -1;
prova('Ramunap Ruins', 'Deserto sem ser criatura; {T}: {C} (sem custo de vida) paga Sol Ring ({1}); não paga {R}', () => {
  const e = cena({ campo: [[0, RR], [1, GB]], mao: [[0, 'Sol Ring'], A] }); const o = objN(e, 0, RR); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Desert'), 'terreno Deserto'); ok(ofertaConj(e, 'Sol Ring'), '{1} incolor paga Sol Ring');
  const f = cena({ campo: [[0, RR], [1, GB]], mao: [[0, 'Sol Ring'], A] }); respE(f, o2 => o2.a === 'mana' && f.objs[o2.id].n === RR && o2.k === 0); igual(f.jogs[0].vida, 40, '{C} não custa vida');
});
prova('Ramunap Ruins', '{T}, pague 1 de vida: {R}: a vida cai para 39 e o {R} paga Lightning Bolt (o 3 de dano vai ao alvo); virada não produz', () => {
  const e = cena({ campo: [[0, RR], [1, GB]], mao: [[0, LB], A] }); ok(ofertaConj(e, LB), 'oferece o Bolt com {R} pago por vida'); joga(e, LB, alvoJ(1)); igual(vida(e, 0), 39, 'paguei 1 de vida'); igual(vida(e, 1), 37, 'Bolt acertou'); ok(objN(e, 0, RR).virada, 'Ruínas viradas');
  const f = cena({ campo: [[0, RR, { virada: true }], [1, GB]], mao: [[0, LB], A] }); ok(!ofertaConj(f, LB), 'virada não paga');
  const g = cena({ campo: [[0, RR], [1, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'não produz {G}');
});
prova('Ramunap Ruins', '{2}{R}{R},{T}, sacrificar um Deserto: 2 de dano a CADA oponente (3 jogadores: os dois perdem 2, eu não); sacrificando ela mesma vai ao cemitério', () => {
  const e = cena({ campo: [[0, RR], ...terrenos(4, 0, MT)], mao: [A], jogs: 3 }); virar(e, RR, 0); resolveTudo(e, sacrifica(e, RR)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 38, 38], 'cada oponente perde 2 (o custo {R}{R} pago pelas Mountains, não por vida)'); ok(cemit(e).includes(RR) && !noCampo(e, 0).includes(RR), 'Ruínas sacrificadas');
});
prova('Ramunap Ruins', 'posso sacrificar OUTRO Deserto (Jagged Barrens) em vez das Ruínas, que viram para o custo e ficam no campo; o custo exige {R}{R}: com só uma fonte de {R} não é oferecida', () => {
  const e = cena({ campo: [[0, RR], [0, JB], ...terrenos(4, 0, MT)], mao: [A] }); virar(e, RR, 0); resolveTudo(e, sacrifica(e, JB)); igual(vida(e, 1), 38, '2 de dano'); ok(cemit(e).includes(JB) && noCampo(e, 0).includes(RR), 'Barrens sacrificado, Ruínas ficam'); ok(objN(e, 0, RR).virada, 'Ruínas viraram (custo {T})');
  const f = cena({ campo: [[0, RR], ...terrenos(3, 0, MT), [0, 'Wastes']], mao: [A] }); ok(podeAtivar(f, RR), '{R}{R} com 3 Mountains + {2}: dá'); const g = cena({ campo: [[0, RR], [0, MT], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ok(!podeAtivar(g, RR), 'só uma Mountain: falta o segundo {R} (as Ruínas se viram no custo, não pagam mana)');
});

// ───────── Lilypad Village: terreno; {T}: {C}; {T}: {U}, gasto só em mágica de criatura; {U},{T}: vigiar 2 — só se um Pássaro, Sapo, Lontra ou Rato entrou no campo sob meu controle neste turno.
const LV = 'Lilypad Village', BP = 'Birds of Paradise', PR = 'Pack Rat';
const toqueCriatura = 'Merfolk Looter';
/** anda até a principal do meu próximo turno (passando pelo do oponente) */
const proximoTurnoMeu = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 4 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) { andaAte(e, 'final'); andaAte(e, 'principal1'); } ok(e.turno.ativo === 0 && e.turno.n > n0, 'cheguei no meu próximo turno'); };
prova('Lilypad Village', '{T}: {C} sem restrição (paga Sol Ring e feitiço)', () => {
  const e = cena({ campo: [[0, LV], [1, GB]], mao: [[0, 'Sol Ring'], A] }); const o = objN(e, 0, LV); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature')); ok(ofertaConj(e, 'Sol Ring'), '{1}'); joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'));
  const f = cena({ campo: [[0, LV], [1, GB]], mao: [[0, 'Divination'], A] }); ok(!ofertaConj(f, 'Divination'), 'só {C} não paga {2}{U}');
});
prova('Lilypad Village', '{T}: {U} só para mágica de criatura: Merfolk Looter ({1}{U}, Lilypad {U} + Ilha) é oferecida; Opt ({U}) com só Lilypad não; Opt com Ilha sim', () => {
  const e = cena({ campo: [[0, LV], [0, IS], [1, GB]], mao: [[0, toqueCriatura], A] }); ok(ofertaConj(e, toqueCriatura), 'criatura: usa o {U} do Lilypad'); joga(e, toqueCriatura); ok(noCampo(e, 0).includes(toqueCriatura), 'entrou');
  const f = cena({ campo: [[0, LV], [1, GB]], mao: [[0, 'Opt'], A] }); ok(!ofertaConj(f, 'Opt'), 'o {U} restrito não paga instantâneo');
  const g = cena({ campo: [[0, LV], [0, LV], [1, GB]], mao: [[0, toqueCriatura], [0, 'Divination'], A] }); ok(ofertaConj(g, toqueCriatura), 'dois Lilypad: {U}+{C} paga a criatura {1}{U}'); ok(!ofertaConj(g, 'Divination'), 'mas não o feitiço de {2}{U}');
});
prova('Lilypad Village', '{U},{T}: vigiar 2 só se um Pássaro/Sapo/Lontra/Rato entrou sob meu controle neste turno: sem nada que entrou não é oferecida', () => {
  const e = cena({ campo: [[0, LV], [0, IS], [0, BP], [0, PR]], mao: [A] }); proximoTurnoMeu(e); ok(!podeAtivar(e, LV), 'Pássaro e Rato que já estavam em campo (entraram em turno anterior) não contam'); const f = cena({ campo: [[0, LV], [0, IS]], mao: [[0, GB], A] }); entra(f, GB); ok(!podeAtivar(f, LV), 'Urso entrou: não é Pássaro/Sapo/Lontra/Rato');
  const g = cena({ campo: [[0, LV], [0, IS]], mao: [A] }); g.por(1, BP, { zona: 'mao' }); entra(g, BP, 1); ok(!podeAtivar(g, LV), 'Pássaro que entrou sob controle do OPONENTE não conta');
});
prova('Lilypad Village', 'depois que um Pássaro (Birds of Paradise) entra sob meu controle posso vigiar 2: as duas cartas vão ao cemitério; gasta {U} e vira; a condição vale só neste turno (no seguinte não)', () => {
  const e = cena({ campo: [[0, LV], [0, IS]], mao: [[0, BP], A] }); entra(e, BP); ok(podeAtivar(e, LV), 'Pássaro entrou: oferecida'); const g0 = grim(e); virar(e, LV, 0); resolveTudo(e, p => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio') : -1); igual(cemit(e).length, 2, 'duas cartas vigiadas no cemitério'); igual(g0 - grim(e), 2); ok(objN(e, 0, LV).virada && objN(e, 0, IS).virada, 'paguei {U} e virei');
  const f = cena({ campo: [[0, LV], [0, IS]], mao: [[0, BP], A] }); entra(f, BP); virar(f, LV, 0); resolveTudo(f, p => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(cemit(f).length, 0, 'mantive as duas no topo'); igual(grim(f), 30 - 0, 'grimório intacto');
  const h = cena({ campo: [[0, LV], [0, IS]], mao: [[0, BP], A] }); entra(h, BP); proximoTurnoMeu(h); ok(!podeAtivar(h, LV), 'no turno seguinte a condição acabou');
});
prova('Lilypad Village', 'Rato (Pack Rat) entrando também libera a habilidade; a ficha de Rato conta como Rato que entrou', () => {
  const e = cena({ campo: [[0, LV], [0, IS]], mao: [[0, PR], A] }); entra(e, PR); ok(podeAtivar(e, LV), 'Rato entrou');
  const f = cena({ campo: [[0, LV], [0, IS]], mao: [[0, 'Young Pyromancer'], A] }); entra(f, 'Young Pyromancer'); ok(!podeAtivar(f, LV), 'Feiticeiro Humano não conta');
});

// ───────── Boomerang Basics: {U} feitiço Lição; devolve o permanente não-terreno alvo à mão do dono; se eu o controlava, compro uma carta.
const BB = 'Boomerang Basics';
const cenaBB = (campo: any[] = [], mao: any[] = []) => cena({ campo: [[0, IS], ...campo], mao: [[0, BB], ...mao, A] });
prova('Boomerang Basics', 'feitiço Lição de {U}; devolve a criatura do OPONENTE à mão dele e eu NÃO compro', () => {
  const e = cenaBB([[1, HG]]); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery') && M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).sub.includes('Lesson'), 'Lição'); const m0 = mao(e); joga(e, BB, alvoN(e, HG, 1));
  ok(!noCampo(e, 1).includes(HG) && naZona(e, 1, 'mao').includes(HG), 'Gigante voltou à mão do oponente'); igual(mao(e), m0 - 1, 'gastei a carta e não comprei'); ok(cemit(e).includes(BB), 'Lição no cemitério');
});
prova('Boomerang Basics', 'se eu controlava o permanente (meu Urso), ele volta à minha mão e eu compro uma carta', () => {
  const e = cenaBB([[0, GB]]); const m0 = mao(e), g0 = grim(e); joga(e, BB, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB) && naZona(e, 0, 'mao').includes(GB), 'Urso na mão'); igual(mao(e), m0 - 1 + 1 + 1, 'gasta Lição (−1), recebe o Urso (+1) e compra (+1)'); igual(g0 - grim(e), 1, 'comprou do grimório');
});
prova('Boomerang Basics', 'mira qualquer permanente NÃO-terreno (artefato Sol Ring, encantamento Rancor-like); terreno não é alvo válido (Forest não é oferecido); ficha some e eu ainda compro se era minha', () => {
  const e = cenaBB([[1, 'Sol Ring'], [1, FO]]); joga(e, BB); ok(naZona(e, 1, 'mao').includes('Sol Ring'), 'artefato voltou à mão do dono (único alvo legal: os terrenos não são alvos válidos)'); ok(noCampo(e, 1).includes(FO) && noCampo(e, 0).includes(IS), 'nenhum terreno foi devolvido');
  const f = cenaBB([[0, 'Rancor']]); const m0 = mao(f); joga(f, BB, alvoN(f, 'Rancor', 0)); ok(naZona(f, 0, 'mao').includes('Rancor'), 'encantamento meu na mão'); igual(mao(f), m0 + 1, 'e comprei (−Lição +Rancor +compra)');
  const g = cena({ campo: [[0, IS], [0, MT], [0, 'Young Pyromancer']], mao: [[0, BB], A] }); g.por(0, 'Shock', { zona: 'mao' }); joga(g, 'Shock', alvoJ(1)); const fic = fichas(g); ok(fic.length > 0, 'ficha de Elemental criada'); const g0 = mao(g), id0 = fic[0].id; joga(g, BB, alvoId(id0)); ok(!g.campo.includes(id0), 'a ficha deixou de existir (a nova que está lá é a que o Pyromancer criou com a Lição)'); igual(mao(g) - g0, -1 + 1, 'ficha minha: comprei 1 (−Lição +1)');
});
prova('Boomerang Basics', 'devolve ao DONO, não a quem controla: Act of Treason rouba o Gigante do oponente; com ele sob meu controle o Boomerang o manda para a mão do oponente (dono) e eu compro (eu o controlava)', () => {
  const e = cena({ campo: [...terrenos(2, 0, MT), [0, IS], [0, IS], [1, HG]], mao: [[0, 'Act of Treason'], [0, BB], A] }); joga(e, 'Act of Treason', alvoN(e, HG, 1)); ok(noCampo(e, 0).includes(HG), 'roubei o Gigante'); const m0 = mao(e), g0 = grim(e);
  joga(e, BB, alvoN(e, HG)); ok(naZona(e, 1, 'mao').includes(HG), 'voltou à mão do dono (oponente)'); ok(!naZona(e, 0, 'mao').includes(HG), 'não à minha'); igual(g0 - grim(e), 1, 'comprei: eu controlava'); igual(mao(e), m0 - 1 + 1, 'Lição −1, compra +1');
});
prova('Boomerang Basics', 'sem {U} não é oferecida; com só terrenos em campo (nada não-terreno para mirar) não pode ser conjurada', () => {
  const e = cena({ campo: [[0, FO], [1, GB]], mao: [[0, BB], A] }); ok(!podeConjurar(e, BB), 'sem {U}');
  const f = cena({ campo: [[0, IS], [1, FO]], mao: [[0, BB], A] }); ok(!podeConjurar(f, BB), 'só terrenos em campo: sem alvo legal');
  const g = cena({ campo: [[0, IS], [1, GB]], mao: [[0, BB], A] }); ok(podeConjurar(g, BB), 'com {U} e uma criatura alvo');
});

// ───────── Innocent Blood: {B} feitiço; cada jogador sacrifica uma criatura à sua escolha (sem alvo; eu também).
const IB = 'Innocent Blood';
const sacNome = (e: any, n: string) => (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => e.objs[o.id].n === n) : -1;
prova('Innocent Blood', 'cada jogador sacrifica uma criatura: a minha (única) e a do oponente (única) morrem, vão ao cemitério dos donos; terrenos e artefatos não-criatura ficam', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [0, 'Sol Ring'], [1, HG], [1, FO]], mao: [[0, IB], A] }); joga(e, IB); ok(!noCampo(e, 0).includes(GB) && cemit(e, 0).includes(GB), 'meu Urso sacrificado'); ok(!noCampo(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'Gigante do oponente sacrificado');
  ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 1).includes(FO) && noCampo(e, 0).includes(SW), 'não-criaturas ficam'); ok(cemit(e, 0).includes(IB), 'Innocent Blood no cemitério');
});
prova('Innocent Blood', 'cada um escolhe a SUA: com duas criaturas eu escolho qual sacrifico (Urso fica se mando o Gigante); o oponente com duas perde exatamente uma; um terceiro jogador sem criatura não perde nada', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [0, HG], [1, HG], [1, 'Serra Angel']], mao: [[0, IB], A], jogs: 3 }); joga(e, IB, sacNome(e, HG)); ok(noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(HG), 'escolhi sacrificar o Gigante'); igual(noCampo(e, 1).filter(n => n === HG || n === 'Serra Angel').length, 1, 'o oponente 1 perdeu uma só');
  const f = cena({ campo: [[0, SW], [0, GB], [0, HG]], mao: [[0, IB], A] }); joga(f, IB, sacNome(f, GB)); ok(noCampo(f, 0).includes(HG) && !noCampo(f, 0).includes(GB), 'agora sacrifico o Urso');
});
prova('Innocent Blood', 'sem criatura minha só o oponente sacrifica; sem criatura do oponente só eu; sem criaturas nenhum erro; 3 jogadores: cada um sacrifica a sua', () => {
  const e = cena({ campo: [[0, SW], [1, HG]], mao: [[0, IB], A] }); joga(e, IB); ok(!noCampo(e, 1).includes(HG), 'oponente sacrificou'); igual(cemit(e, 0), [IB], 'só o feitiço no meu cemitério');
  const f = cena({ campo: [[0, SW], [0, GB]], mao: [[0, IB], A] }); joga(f, IB); ok(!noCampo(f, 0).includes(GB), 'eu sacrifiquei a minha mesmo sozinho (efeito não é opcional)');
  const g = cena({ campo: [[0, SW]], mao: [[0, IB], A] }); joga(g, IB); ok(cemit(g, 0).includes(IB));
  const h = cena({ campo: [[0, SW], [0, GB], [1, HG], [2, 'Serra Angel']], mao: [[0, IB], A], jogs: 3 }); joga(h, IB); igual([noCampo(h, 0).includes(GB), noCampo(h, 1).includes(HG), noCampo(h, 2).includes('Serra Angel')], [false, false, false], 'os três sacrificaram');
});
prova('Innocent Blood', 'custa só {B}; criatura-ficha pode ser a sacrificada (some) e a outra criatura minha fica', () => {
  const e = cena({ campo: [[0, SW], [1, 'Young Pyromancer']], mao: [[0, IB], A] }); e.por(1, 'Shock', { zona: 'mao' }); ok(podeConjurar(e, IB), 'custa só {B}'); const f = cena({ campo: [[0, MT]], mao: [[0, IB], A] }); ok(!podeConjurar(f, IB), 'sem {B}');
  const g = cena({ campo: [[0, SW], [0, MT], [0, 'Young Pyromancer']], mao: [[0, IB], [0, 'Shock'], A] }); joga(g, 'Shock', alvoJ(1)); const fic = fichas(g).map((o: any) => o.id); ok(fic.length === 1); joga(g, IB, sacNome(g, 'Elemental Token')); ok(!g.campo.includes(fic[0]), 'sacrifiquei a ficha'); ok(noCampo(g, 0).includes('Young Pyromancer'), 'Pyromancer ficou');
});

// ───────── Virus Beetle: {1}{B} criatura artefato Inseto 1/1; quando entra, cada oponente descarta uma carta (à escolha dele).
const VB = 'Virus Beetle';
const mao2 = (e: any, j: number) => naZona(e, j, 'mao');
prova('Virus Beetle', 'Inseto 1/1 criatura artefato de {1}{B}; ao entrar o oponente descarta a única carta da mão (vai ao cemitério dele)', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, VB], A] }); e.por(1, 'Serra Angel', { zona: 'mao' }); joga(e, VB); const o = objN(e, 0, VB); igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Insect'), 'artefato criatura Inseto');
  igual(mao2(e, 1), [], 'mão do oponente vazia'); igual(cemit(e, 1), ['Serra Angel'], 'descartou a Serra Angel'); igual(mao2(e, 0), [OT], 'eu não descartei nada');
});
prova('Virus Beetle', 'o oponente com duas cartas descarta só UMA (ele escolhe); mão vazia não faz nada (sem erro); não descarto eu', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, VB], A] }); e.por(1, 'Serra Angel', { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); joga(e, VB); igual(mao2(e, 1).length, 1, 'sobrou uma'); igual(cemit(e, 1).length, 1, 'uma no cemitério'); ok([...mao2(e, 1), ...cemit(e, 1)].sort().join() === ['Serra Angel', HG].sort().join(), 'as mesmas duas cartas');
  const f = cena({ campo: [[0, SW], [0, SW]], mao: [[0, VB], A] }); joga(f, VB); ok(noCampo(f, 0).includes(VB), 'entrou sem mão do oponente'); igual(cemit(f, 1), []);
});
prova('Virus Beetle', 'com 3 jogadores CADA oponente descarta uma carta; o gatilho é da entrada (a criatura na pilha ainda não descartou) e só dispara uma vez', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, VB], A], jogs: 3 }); e.por(1, 'Serra Angel', { zona: 'mao' }); e.por(2, HG, { zona: 'mao' }); e.por(2, GB, { zona: 'mao' }); joga(e, VB); igual(cemit(e, 1).length, 1, 'oponente 1 descartou'); igual(cemit(e, 2).length, 1, 'oponente 2 descartou uma só'); igual(mao2(e, 2).length, 1);
  const f = cena({ campo: [[0, SW], [0, SW]], mao: [[0, VB], A] }); f.por(1, 'Serra Angel', { zona: 'mao' }); f.por(1, HG, { zona: 'mao' }); f.por(1, GB, { zona: 'mao' }); joga(f, VB); igual(mao2(f, 1).length, 2, 'só uma descartada, não mais');
});
prova('Virus Beetle', 'custa {1}{B} (sem {B} não é oferecido); entrar de outro jeito (reanimar) também dispara o descarte', () => {
  const e = cena({ campo: [[0, FO], [0, FO]], mao: [[0, VB], A] }); ok(!podeConjurar(e, VB), 'sem {B}'); const f = cena({ campo: [[0, SW], [0, FO]], mao: [[0, VB], A] }); ok(podeConjurar(f, VB), '{1}{B}');
  const g = cena({ campo: [[0, SW]], mao: [[0, VB], A] }); g.por(1, 'Serra Angel', { zona: 'mao' }); entra(g, VB); igual(cemit(g, 1), ['Serra Angel'], 'entrou do jeito mágico e o oponente descartou');
});

// ───────── Armageddon: {3}{W} feitiço; destrua todos os terrenos.
const AR = 'Armageddon';
const terrenosEm = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land')).map((o: any) => o.n);
prova('Armageddon', 'destrói TODOS os terrenos de todos os jogadores (os meus, os do oponente e os de um terceiro) e eles vão aos cemitérios dos donos; criaturas e artefatos ficam', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, MT], [0, GB], [0, 'Sol Ring'], ...terrenos(2, 1, FO), [1, HG], [2, IS], [2, 'Opt']], mao: [[0, AR], A], jogs: 3 }); e.jogs[2].zonas.mao.length = 0; joga(e, AR);
  igual(terrenosEm(e, 0), [], 'meus terrenos'); igual(terrenosEm(e, 1), [], 'terrenos do oponente 1'); igual(terrenosEm(e, 2), [], 'terreno do oponente 2'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes('Sol Ring') && noCampo(e, 1).includes(HG), 'criatura e artefato ficam');
  igual(cemit(e, 0).filter(n => n === 'Plains').length, 3, 'Plains no meu cemitério'); ok(cemit(e, 0).includes(MT) && cemit(e, 0).includes(AR), 'Mountain e o próprio Armageddon'); igual(cemit(e, 1).filter(n => n === FO).length, 2, 'Florestas no cemitério do dono'); ok(cemit(e, 2).includes(IS));
});
prova('Armageddon', 'terreno-criatura também é terreno e morre (Dryad Arbor); terreno indestrutível (Darksteel Citadel) sobrevive; terrenos na mão e no cemitério não são afetados', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Dryad Arbor'], [0, 'Darksteel Citadel'], [1, 'Darksteel Citadel']], mao: [[0, AR], [0, FO], A] }); e.por(0, MT, { zona: 'cemiterio' }); joga(e, AR);
  igual(terrenosEm(e, 0), ['Darksteel Citadel'], 'só o indestrutível ficou'); ok(cemit(e, 0).includes('Dryad Arbor'), 'Dryad Arbor (criatura-terreno) destruída'); igual(terrenosEm(e, 1), ['Darksteel Citadel'], 'o do oponente também sobrevive'); ok(naZona(e, 0, 'mao').includes(FO), 'terreno na mão intacto'); ok(cemit(e, 0).includes(MT), 'e o do cemitério fica lá');
});
prova('Armageddon', 'depois dele o mana some: sem terrenos não consigo conjurar mais nada (nem {W}); Armageddon custa {3}{W}: com 3 terrenos não é oferecido, sem {W} também não', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Plains']], mao: [[0, AR], [0, 'Mind Stone'], A] }); e.por(0, 'Plains', { zona: 'campo' }); ok(podeConjurar(e, 'Mind Stone'), 'antes dava'); joga(e, AR); ok(!podeConjurar(e, 'Mind Stone'), 'sem mana'); const f = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, AR], A] }); ok(!podeConjurar(f, AR), 'só 3 terrenos'); const g = cena({ campo: terrenos(4, 0, MT), mao: [[0, AR], A] }); ok(!podeConjurar(g, AR), 'sem {W}'); const h = cena({ campo: [[0, 'Plains'], ...terrenos(3, 0, MT)], mao: [[0, AR], A] }); ok(podeConjurar(h, AR), '{3}{W}');
});

// ───────── Hushbringer: {1}{W} criatura Fada 1/2, voar e vínculo com a vida; criaturas entrando ou morrendo não fazem habilidades dispararem.
const HB = 'Hushbringer', BA = 'Blood Artist', SWD = 'Soul Warden';
prova('Hushbringer', 'Fada 1/2 com voar e vínculo com a vida; ataca voando e eu ganho 1 de vida (lifelink) quando causa 1 de dano', () => {
  const e = cena({ campo: [[0, HB]], mao: [A] }); const o = objN(e, 0, HB); igual(pt(e, o), [1, 2]); ok(M.dadoDe(e, o).sub.includes('Faerie') && M.temTipo(e, o, 'Creature')); ok(kw(e, o, 'voar') && kw(e, o, 'vinculoVida'), 'voar e vínculo');
  ataca(e, [HB]); igual(vida(e, 1), 39, 'dano 1'); igual(vida(e, 0), 41, 'ganhei 1');
});
prova('Hushbringer', 'criatura ENTRANDO não dispara habilidade de entrada (Virus Beetle: oponente não descarta) nem a de quem observa (Soul Warden não dá vida); sem Hushbringer disparam', () => {
  const com = cena({ campo: [[0, HB], [0, SW], [0, SW], [0, SWD]], mao: [[0, VB], A] }); com.por(1, HG, { zona: 'mao' }); joga(com, VB); ok(noCampo(com, 0).includes(VB), 'Beetle entrou'); igual(naZona(com, 1, 'mao'), [HG], 'oponente não descartou'); igual(vida(com, 0), 40, 'Soul Warden não disparou');
  const sem = cena({ campo: [[0, SW], [0, SW], [0, SWD]], mao: [[0, VB], A] }); sem.por(1, HG, { zona: 'mao' }); joga(sem, VB); igual(naZona(sem, 1, 'mao'), [], 'sem Hushbringer o oponente descarta'); ok(vida(sem, 0) > 40, 'Soul Warden disparou: ' + vida(sem, 0));
});
prova('Hushbringer', 'criatura MORRENDO não dispara (Blood Artist não drena nem o oponente perde vida); sem Hushbringer drena', () => {
  const mk = (h: boolean) => { const e = cena({ campo: [...(h ? [[0, HB]] : []), [0, BA], [0, GB], [0, SW], [0, SW]], mao: [[0, IB], A] }); e.por(1, HG, { zona: 'campo' }); joga(e, IB, sacNome(e, GB)); return e; };
  const com = mk(true); ok(cemit(com, 0).includes(GB), 'o Urso morreu'); igual(vida(com, 1), 40, 'sem drenagem'); igual(vida(com, 0), 40);
  const sem = mk(false); ok(vida(sem, 1) < 40, 'sem Hushbringer o oponente perde vida: ' + vida(sem, 1));
});
prova('Hushbringer', 'vale para criaturas de todos os jogadores (a Hushbringer do oponente cala a minha entrada) mas NÃO para terrenos entrando (Jagged Barrens ainda causa 1 de dano)', () => {
  const e = cena({ campo: [[1, HB], [0, SW], [0, SW]], mao: [[0, VB], A] }); e.por(1, HG, { zona: 'mao' }); joga(e, VB); igual(naZona(e, 1, 'mao'), [HG], 'o Hushbringer dele também cala o Beetle');
  const f = cena({ campo: [[0, HB]], mao: [[0, JB], A] }); jogaTerreno(f, JB, alvoJ(1)); igual(vida(f, 1), 39, 'terreno não é criatura: o gatilho dispara');
});
prova('Hushbringer', 'quando a Hushbringer morre (Doom Blade) as habilidades voltam a disparar: o Virus Beetle seguinte faz o oponente descartar', () => {
  const e = cena({ campo: [[0, HB], ...terrenos(4, 0, SW)], mao: [[0, VB], [0, 'Doom Blade'], A] }); e.por(1, HG, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); joga(e, VB); igual(naZona(e, 1, 'mao').length, 2, 'calado');
  joga(e, 'Doom Blade', alvoN(e, HB, 0)); ok(cemit(e, 0).includes(HB), 'Hushbringer morreu'); e.por(0, VB, { zona: 'mao' }); entra(e, VB); igual(naZona(e, 1, 'mao').length, 1, 'agora o Beetle dispara: o oponente descartou uma');
});

// ───────── Devastation Tide: {3}{U}{U} feitiço; devolve todos os permanentes não-terreno às mãos dos donos. Milagre {1}{U}.
const DT = 'Devastation Tide';
const noTerrenos = (e: any, j: number) => terrenosEm(e, j).length;
const naoTerreno = (e: any) => e.campo.filter((i: number) => !M.temTipo(e, e.objs[i], 'Land'));
prova('Devastation Tide', 'conjurada por {3}{U}{U}: todos os permanentes não-terreno (criatura, artefato, encantamento, de todos os jogadores) voltam às mãos dos donos; TERRENOS ficam; o feitiço vai ao cemitério', () => {
  const e = cena({ campo: [...terrenos(5, 0, IS), [0, GB], [0, 'Sol Ring'], [0, 'Rancor'], [1, HG], [1, FO], [2, 'Serra Angel']], mao: [[0, DT], A], jogs: 3 }); joga(e, DT);
  igual(naoTerreno(e).length, 0, 'nada não-terreno sobrou'); igual(noTerrenos(e, 0), 5, 'meus terrenos ficam'); igual(noTerrenos(e, 1), 1, 'o terreno do oponente fica');
  ok(['Sol Ring', 'Rancor', GB].every(n => naZona(e, 0, 'mao').includes(n)), 'minhas três na minha mão'); ok(naZona(e, 1, 'mao').includes(HG) && naZona(e, 2, 'mao').includes('Serra Angel'), 'cada um na mão do dono'); ok(cemit(e, 0).includes(DT), 'Devastation Tide no cemitério');
});
prova('Devastation Tide', 'devolve ao DONO mesmo sob controle alheio (Gigante roubado volta à mão do oponente); ficha não vai à mão (deixa de existir)', () => {
  const f = cena({ campo: [...terrenos(5, 0, IS), [0, 'Young Pyromancer'], [0, MT]], mao: [[0, DT], [0, 'Shock'], A] }); joga(f, 'Shock', alvoJ(1)); ok(fichas(f).length >= 1, 'ficha de Elemental'); joga(f, DT); igual(fichas(f).length, 0, 'fichas sumiram'); ok(!naZona(f, 0, 'mao').some(n => n.includes('Token')), 'ficha não vai à mão'); ok(naZona(f, 0, 'mao').includes('Young Pyromancer'), 'Pyromancer na mão');
  const h = cena({ campo: [...terrenos(5, 0, IS), [0, 'Young Pyromancer'], [1, HG]], mao: [[0, DT], A] }); const hg = objN(h, 1, HG); hg.ctrl = 0; joga(h, DT); ok(naZona(h, 1, 'mao').includes(HG) && !naZona(h, 0, 'mao').includes(HG), 'Gigante roubado volta à mão do DONO (oponente)');
});
prova('Devastation Tide', 'custa {3}{U}{U}: com 4 manas ou só um {U} não é oferecida', () => {
  const e = cena({ campo: terrenos(4, 0, IS), mao: [[0, DT], A] }); ok(!podeConjurar(e, DT), 'só 4'); const f = cena({ campo: [...terrenos(4, 0, MT), [0, IS]], mao: [[0, DT], A] }); ok(!podeConjurar(f, DT), 'só um {U}'); const g = cena({ campo: [...terrenos(3, 0, MT), ...terrenos(2, 0, IS)], mao: [[0, DT], A] }); ok(podeConjurar(g, DT), '{3}{U}{U}');
});
const milagre = (cfg: any, resp: 'sim' | 'nao') => { const e = cena({ ...cfg, passo: 'final' }); e.turno.ativo = 1; topo(e, DT); let perguntou = false; andaAte(e, 'principal1', (p: any) => { if (p.tipo === 'talvez') { perguntou = true; return p.ops.findIndex((o: any) => o.a === resp); } return -1; }); return { e, perguntou }; };
prova('Devastation Tide', 'MILAGRE {1}{U}: ao comprá-la como 1ª carta do turno posso revelá-la e pagar só {1}{U} (2 Ilhas): tudo não-terreno volta às mãos, incluindo o meu Urso', () => {
  const { e, perguntou } = milagre({ campo: [...terrenos(2, 0, IS), [0, GB], [1, HG]], mao: [A] }, 'sim'); ok(perguntou, 'o motor ofereceu o milagre'); igual(naoTerreno(e).length, 0, 'tudo devolvido'); ok(naZona(e, 1, 'mao').includes(HG) && naZona(e, 0, 'mao').includes(GB), 'nas mãos dos donos'); ok(cemit(e, 0).includes(DT), 'a Marés foi ao cemitério'); igual(noTerrenos(e, 0), 2, 'terrenos ficam');
});
prova('Devastation Tide', 'milagre recusado: ela fica na mão e nada é devolvido; sem {1}{U} disponível (1 Ilha só) o milagre nem é oferecido', () => {
  const { e, perguntou } = milagre({ campo: [...terrenos(2, 0, IS), [0, GB], [1, HG]], mao: [A] }, 'nao'); ok(perguntou); ok(naZona(e, 0, 'mao').includes(DT), 'segue na mão'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(HG), 'nada voltou');
  const r = milagre({ campo: [[0, IS], [0, GB], [1, HG]], mao: [A] }, 'sim'); ok(!r.perguntou, 'sem 2 manas não oferece'); ok(naZona(r.e, 0, 'mao').includes(DT) && noCampo(r.e, 0).includes(GB));
});

// ───────── Dina's Guidance: {1}{B}{G} instantâneo; procuro uma criatura, revelo, ponho na mão OU no cemitério, embaralho.
const DG = "Dina's Guidance";
const cenaDG = () => { const e = cena({ campo: [[0, SW], [0, FO], [0, WA]], mao: [[0, DG], A] }); for (const n of ['Serra Angel', LB, HG]) topo(e, n); return e; };
const buscaNome = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === n) : -1;
reprovada("Dina's Guidance", 'procura só carta de criatura (Lightning Bolt não é oferecido) e posso pôr a escolhida na mão OU no cemitério', 'o motor não oferece a escolha mão/cemitério: põe sempre na mão (ouCemiterio do banco é ignorado)', () => {
  const e = cenaDG(); e.perg = null; M.avancar(e); conj(e, DG); ok(e.perg.tipo === 'buscar', 'pergunta a busca'); const nomes = e.perg.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n).sort(); igual(nomes, [HG, 'Serra Angel'], 'só criaturas');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === 'Serra Angel')); ok(e.perg && /mao|cemit/.test(JSON.stringify(e.perg)) && e.perg.tipo !== 'acao', 'pergunta mão ou cemitério: ' + tipos(e));
  const f = cenaDG(); joga(f, DG, ou(buscaNome(f, HG), (p: any) => p.ops.findIndex((o: any) => o.a === 'cemiterio'))); ok(cemit(f).includes(HG) && !naZona(f, 0, 'mao').includes(HG), 'Hill Giant foi ao cemitério');
});

// ───────── Vivien, Champion of the Wilds: {2}{G} planeswalker lendário (Vivien), lealdade 4; posso conjurar mágicas de criatura como se tivessem lampejo; +1: até meu próximo turno até uma criatura alvo ganha alcance e vigilância; −2: olho as 3 de cima, exilo uma virada para baixo, o resto no fundo; enquanto exilada posso conjurá-la se for criatura.
const VC = 'Vivien, Champion of the Wilds';
const leal = (o: any) => (o.marc as any).loyalty;
const escolheCarta = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === n) : -1;
const cenaVC = (campo: any[] = [], mao: any[] = []) => cena({ campo: [[0, VC], ...campo], mao: [...mao, A] });
prova('Vivien, Champion of the Wilds', 'planeswalker lendário (Vivien) com lealdade 4 que não é criatura', () => {
  const e = cenaVC(); const o = objN(e, 0, VC); ok(M.temTipo(e, o, 'Planeswalker') && !M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Vivien'), 'tipos'); igual(leal(o), 4);
});
prova('Vivien, Champion of the Wilds', 'estática: mágicas de CRIATURA têm lampejo — com uma mágica na pilha posso conjurar o Urso (sem a Vivien não); mágica que não é de criatura (Divination) continua só como feitiço', () => {
  const mk = (viv: boolean) => { const e = cena({ campo: [...(viv ? [[0, VC]] : []), ...terrenos(3, 0, MT), ...terrenos(3, 0, FO), [0, IS], [0, IS], [0, IS]], mao: [[0, LB], [0, LB], [0, GB], [0, 'Divination'], A] }); lancaPilha(e, LB); return e; };
  const com = mk(true); ok(com.pilha.length === 1 && com.perg.tipo === 'acao', 'Bolt na pilha, prioridade minha'); ok(com.perg.ops.some((o: any) => o.a === 'conjurar' && com.objs[o.id].n === GB), 'com a Vivien o Urso é oferecido em resposta'); ok(!com.perg.ops.some((o: any) => o.a === 'conjurar' && com.objs[o.id].n === 'Divination'), 'o feitiço Divination não');
  const sem = mk(false); ok(!sem.perg || !sem.perg.ops.some((o: any) => o.a === 'conjurar' && sem.objs[o.id].n === GB), 'sem a Vivien o Urso não é oferecido com a pilha cheia');
  const f = mk(true); conj(f, GB); ok(f.pilha.length >= 1, 'conjurei o Urso na resposta'); resolveTudo(f, alvoJ(1)); ok(noCampo(f, 0).includes(GB), 'Urso resolveu');
});
prova('Vivien, Champion of the Wilds', '+1: lealdade 5; a criatura alvo ganha alcance e vigilância até o meu próximo turno (vale no turno do oponente e acaba ao chegar o meu)', () => {
  const e = cenaVC([[0, GB]]); virar(e, VC, 0); resolveTudo(e, alvoN(e, GB, 0)); igual(leal(objN(e, 0, VC)), 5, 'lealdade 5'); const u = objN(e, 0, GB); ok(kw(e, u, 'alcance') && kw(e, u, 'vigilancia'), 'alcance e vigilância');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(kw(e, objN(e, 0, GB), 'alcance') && kw(e, objN(e, 0, GB), 'vigilancia'), 'ainda valem no turno do oponente'); proximoTurnoMeu(e); ok(!kw(e, objN(e, 0, GB), 'alcance') && !kw(e, objN(e, 0, GB), 'vigilancia'), 'acabaram no meu próximo turno');
});
prova('Vivien, Champion of the Wilds', '+1 com "até uma" criatura: posso não escolher alvo (lealdade sobe do mesmo jeito); pode mirar criatura do oponente; só uma habilidade de lealdade por turno', () => {
  const e = cenaVC([[0, GB]]); virar(e, VC, 0); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(leal(objN(e, 0, VC)), 5, 'sem alvo'); ok(!kw(e, objN(e, 0, GB), 'alcance'), 'ninguém ganhou');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === VC), 'uma habilidade de lealdade por turno');
  const f = cenaVC([[1, HG]]); virar(f, VC, 0); resolveTudo(f, alvoN(f, HG, 1)); ok(kw(f, objN(f, 1, HG), 'alcance') && kw(f, objN(f, 1, HG), 'vigilancia'), 'a criatura do oponente também pode ser alvo');
});
prova('Vivien, Champion of the Wilds', '−2: lealdade 2; olha 3, exila uma (Hill Giant) e as outras duas vão ao fundo; enquanto exilada posso conjurar o Gigante (criatura) do exílio e ele entra', () => {
  const e = cena({ campo: [[0, VC], ...terrenos(4, 0, MT)], mao: [A] }); for (const n of ['Serra Angel', LB, HG].reverse()) topo(e, n); virar(e, VC, 1); resolveTudo(e, escolheCarta(e, HG)); igual(leal(objN(e, 0, VC)), 2, 'lealdade 2');
  igual(exilio(e), [HG], 'Gigante exilado'); igual(naZona(e, 0, 'grimorio').slice(0, 2).sort(), ['Serra Angel', LB].sort(), 'outras duas no fundo'); e.perg = null; M.avancar(e); ok(ofertaExilio(e, HG, 'conjurar'), 'conjurar do exílio oferecido'); const h = noExilio(e, HG);
  respE(e, (o: any) => o.a === 'conjurar' && o.id === h.id); resolveTudo(e); ok(noCampo(e, 0).includes(HG), 'Gigante em campo');
});
prova('Vivien, Champion of the Wilds', '−2: se a exilada NÃO é criatura (Lightning Bolt) não posso conjurá-la; com lealdade 1 o −2 não é oferecido', () => {
  const e = cena({ campo: [[0, VC], [0, MT], [1, GB]], mao: [A] }); for (const n of ['Serra Angel', HG, LB].reverse()) topo(e, n); virar(e, VC, 1); resolveTudo(e, escolheCarta(e, LB)); igual(exilio(e), [LB]); e.perg = null; M.avancar(e); ok(!ofertaExilio(e, LB, 'conjurar'), 'Bolt exilado não é oferecido');
  const f = cenaVC(); (objN(f, 0, VC).marc as any).loyalty = 1; f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VC && o.k === 1), 'lealdade 1: sem −2'); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VC && o.k === 0), 'o +1 segue');
});

// ───────── Vivien Reid: {3}{G}{G} planeswalker lendário, lealdade 5; +1: olho as 4 de cima, posso revelar uma criatura ou terreno e pô-la na mão, o resto no fundo em ordem aleatória; −3: destrói artefato, encantamento ou criatura com voar alvo; −8: emblema "criaturas minhas têm +2/+2, vigilância, atropelar e indestrutível".
const VR = 'Vivien Reid';
const cenaVR = (campo: any[] = [], mao: any[] = []) => cena({ campo: [[0, VR], ...campo], mao: [...mao, A] });
const ativaVR = (e: any, k: number, f?: (p: any) => number) => { e.perg = null; M.avancar(e); const o = e.perg.ops.find((x: any) => x.a === 'ativar' && e.objs[x.id].n === VR && x.k === k); ok(o, 'habilidade ' + k + ' oferecida'); const { passo, n } = e.turno; M.responder(e, e.perg.ops.indexOf(o), (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, f); };
prova('Vivien Reid', 'planeswalker lendário (Vivien) lealdade 5; custa {3}{G}{G} (com 4 manas ou sem {G}{G} não é oferecida)', () => {
  const e = cenaVR(); const o = objN(e, 0, VR); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Vivien')); igual(leal(o), 5);
  const f = cena({ campo: [...terrenos(3, 0, MT), [0, FO], [0, FO]], mao: [[0, VR], A] }); ok(podeConjurar(f, VR)); const g = cena({ campo: [...terrenos(4, 0, FO)], mao: [[0, VR], A] }); ok(!podeConjurar(g, VR), 'só 4'); const h = cena({ campo: [...terrenos(4, 0, MT), [0, FO]], mao: [[0, VR], A] }); ok(!podeConjurar(h, VR), 'um só {G}');
  joga(f, VR); igual(leal(objN(f, 0, VR)), 5, 'entra com 5');
});
const escolheCL = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === n) : -1;
prova('Vivien Reid', '+1: lealdade 6; olha as 4 de cima e posso revelar uma CRIATURA ou TERRENO para a mão (feitiço Lightning Bolt não é oferecido); as outras 3 vão ao fundo', () => {
  const e = cenaVR(); for (const n of [LB, 'Divination', HG, FO].reverse()) topo(e, n); const g0 = grim(e), m0 = mao(e); ativaVR(e, 0, p => { if (p.tipo === 'cavar') { const ns = p.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n).sort(); igual(ns, [FO, HG], 'só criatura ou terreno'); return escolheCL(e, HG)(p); } return -1; });
  igual(leal(objN(e, 0, VR)), 6, 'lealdade 6'); ok(naZona(e, 0, 'mao').includes(HG), 'Gigante na mão'); igual(mao(e) - m0, 1); igual(g0 - grim(e), 1, 'só uma saiu do grimório'); ok(!naZona(e, 0, 'mao').includes(LB), 'Bolt não'); igual(grim(e), g0 - 1);
  const f = cenaVR(); for (const n of [FO, GB, LB, 'Shock'].reverse()) topo(f, n); ativaVR(f, 0, escolheCL(f, FO)); ok(naZona(f, 0, 'mao').includes(FO), 'terreno também'); const h = cenaVR(); for (const n of [LB, 'Shock', 'Opt', 'Divination'].reverse()) topo(h, n); const hm = mao(h); ativaVR(h, 0); igual(mao(h), hm, 'sem criatura/terreno nas 4: nada para a mão'); igual(leal(objN(h, 0, VR)), 6);
  const r = cenaVR(); for (const n of [HG, GB, FO, 'Plains'].reverse()) topo(r, n); const rm = mao(r); ativaVR(r, 0, p => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); igual(mao(r), rm, 'recusei: "posso" revelar'); igual(grim(r), 34, 'as quatro voltaram ao fundo (grimório inteiro: 30 + 4)');
});
prova('Vivien Reid', '−3: lealdade 2; destrói artefato (Sol Ring), encantamento (Rancor) ou criatura com VOAR (Serra Angel) alvo; criatura sem voar (Hill Giant) não é alvo válido', () => {
  const e = cenaVR([[1, 'Sol Ring'], [1, HG]]); ativaVR(e, 1, alvoN(e, 'Sol Ring', 1)); ok(cemit(e, 1).includes('Sol Ring'), 'artefato destruído'); igual(leal(objN(e, 0, VR)), 2, '5 − 3'); ok(noCampo(e, 1).includes(HG), 'Gigante intacto');
  const f = cenaVR([[1, 'Serra Angel']]); ativaVR(f, 1, alvoN(f, 'Serra Angel', 1)); ok(cemit(f, 1).includes('Serra Angel'), 'criatura voadora destruída');
  const g = cenaVR([[1, 'Rancor']]); ativaVR(g, 1, alvoN(g, 'Rancor', 1)); ok(cemit(g, 1).includes('Rancor') || naZona(g, 1, 'mao').includes('Rancor'), 'encantamento destruído (Rancor volta à mão pelo gatilho dele)');
  const h = cenaVR([[1, HG], [1, GB]]); h.perg = null; M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === VR && o.k === 1), 'sem alvo válido (só criaturas sem voar) o −3 não é oferecido');
});
prova('Vivien Reid', '−3 pode mirar meus próprios artefatos/encantamentos; com lealdade menor que 3 o −3 não existe; −8 não é oferecido com lealdade 5', () => {
  const e = cenaVR([[0, 'Sol Ring']]); ativaVR(e, 1, alvoN(e, 'Sol Ring', 0)); ok(cemit(e, 0).includes('Sol Ring'), 'destruí o meu Sol Ring');
  const f = cenaVR([[1, 'Sol Ring']]); (objN(f, 0, VR).marc as any).loyalty = 2; f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VR && o.k === 1), 'lealdade 2: sem −3');
  const g = cenaVR(); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === VR && o.k === 2), 'lealdade 5: sem −8');
});
prova('Vivien Reid', '−8 (lealdade 8): emblema — minhas criaturas ganham +2/+2, vigilância, atropelar e indestrutível, as do oponente não; a Vivien vai ao cemitério com lealdade 0', () => {
  const e = cenaVR([[0, GB], [1, HG]]); (objN(e, 0, VR).marc as any).loyalty = 8; ativaVR(e, 2); ok(cemit(e, 0).includes(VR) && !noCampo(e, 0).includes(VR), 'Vivien com 0 de lealdade vai ao cemitério'); const u = objN(e, 0, GB); igual(pt(e, u), [4, 4], 'Urso 4/4'); ok(kw(e, u, 'vigilancia') && kw(e, u, 'atropelar') && kw(e, u, 'indestrutivel'), 'vigilância, atropelar, indestrutível');
  igual(pt(e, objN(e, 1, HG)), [3, 3], 'Gigante do oponente não'); ok(!kw(e, objN(e, 1, HG), 'atropelar'), 'oponente sem atropelar'); e.por(0, 'Serra Angel'); igual(pt(e, objN(e, 0, 'Serra Angel')), [6, 6], 'criatura que entra depois também'); ok(kw(e, objN(e, 0, 'Serra Angel'), 'indestrutivel'));
});

// ───────── Kaito, Cunning Infiltrator: {1}{U}{U} planeswalker lendário (Kaito), lealdade 3; sempre que uma criatura minha causa dano de combate a um jogador, ponho um marcador de lealdade nele; +1: até uma criatura minha alvo não pode ser bloqueada neste turno, compro e depois descarto; −2: ficha Ninja azul 2/1; −9: emblema "sempre que um jogador conjura uma mágica, crio um Ninja 2/1 azul".
const KC = 'Kaito, Cunning Infiltrator';
const ativaKC = (e: any, k: number, f?: (p: any) => number) => { e.perg = null; M.avancar(e); const o = e.perg.ops.find((x: any) => x.a === 'ativar' && e.objs[x.id].n === KC && x.k === k); ok(o, 'habilidade ' + k + ' oferecida'); const { passo, n } = e.turno; M.responder(e, e.perg.ops.indexOf(o), (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, f); };
const descartaNome = (e: any, n: string) => (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => e.objs[o.id].n === n) : -1;
const ninjas = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Ninja'));
prova('Kaito, Cunning Infiltrator', 'planeswalker lendário (Kaito) com lealdade 3, não é criatura; custa {1}{U}{U} (sem dois {U} não é oferecido)', () => {
  const e = cena({ campo: [[0, KC]], mao: [A] }); const o = objN(e, 0, KC); ok(M.temTipo(e, o, 'Planeswalker') && !M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Kaito'), 'tipos'); igual(leal(o), 3);
  const f = cena({ campo: [[0, IS], [0, IS], [0, MT]], mao: [[0, KC], A] }); ok(podeConjurar(f, KC)); const g = cena({ campo: [[0, IS], [0, MT], [0, MT]], mao: [[0, KC], A] }); ok(!podeConjurar(g, KC), 'um {U} só'); joga(f, KC); igual(leal(objN(f, 0, KC)), 3, 'entra com 3');
});
prova('Kaito, Cunning Infiltrator', 'sempre que uma criatura minha causa dano de combate a um jogador ganha um marcador de lealdade — um por criatura que causa dano; dano em criatura bloqueadora não conta', () => {
  const e = cena({ campo: [[0, KC], [0, GB], [0, HG]], mao: [A] }); ataca(e, [GB]); igual(vida(e, 1), 38); igual(leal(objN(e, 0, KC)), 4, 'um atacante: +1');
  const f = cena({ campo: [[0, KC], [0, GB], [0, HG]], mao: [A] }); ataca(f, [GB, HG]); igual(vida(f, 1), 35); igual(leal(objN(f, 0, KC)), 5, 'dois atacantes: +2');
  const g = cena({ campo: [[0, KC], [0, GB], [1, HG]], mao: [A] }); ataca(g, [GB], p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && g.objs[o.id].n === HG) >= 0 ? p.ops.findIndex((o: any) => o.a === 'bloquear' && g.objs[o.id].n === HG) : p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(leal(objN(g, 0, KC)), 3, 'bloqueado: nenhum dano a jogador, sem marcador');
});
prova('Kaito, Cunning Infiltrator', 'o gatilho é só de criaturas MINHAS: o ataque do oponente não dá marcador', () => {
  const e = cena({ campo: [[0, KC], [1, GB]], mao: [A] }); const l0 = leal(objN(e, 0, KC)); proximoTurnoMeu(e); igual(vida(e, 0), 38, 'o Urso do oponente me acertou'); igual(leal(objN(e, 0, KC)), l0, 'sem marcador');
});
prova('Kaito, Cunning Infiltrator', '+1: lealdade 4; a criatura alvo minha não pode ser bloqueada neste turno (Hill Giant dele não bloqueia o Urso); compro uma e descarto uma', () => {
  const e = cena({ campo: [[0, KC], [0, GB], [1, HG]], mao: [[0, 'Lightning Bolt'], A] }); ok(M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'antes, bloqueável'); const m0 = mao(e), g0 = grim(e); ativaKC(e, 0, ou(alvoN(e, GB, 0), descartaNome(e, LB)));
  igual(leal(objN(e, 0, KC)), 4, 'lealdade 4'); ok(!M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'depois, não bloqueável'); igual(g0 - grim(e), 1, 'comprei uma'); igual(mao(e), m0, 'comprei e descartei: mesma mão'); ok(cemit(e).includes(LB), 'descartei o Bolt');
  ataca(e, [GB]); igual(vida(e, 1), 38, 'o Urso passou'); igual(leal(objN(e, 0, KC)), 5, 'e deu o marcador do gatilho');
});
prova('Kaito, Cunning Infiltrator', '+1 com "até uma" criatura: posso não escolher alvo e ainda compro/descarto; só afeta o turno (no seguinte o Urso pode ser bloqueado); só uma habilidade por turno', () => {
  const e = cena({ campo: [[0, KC], [0, GB], [1, HG]], mao: [A] }); const m0 = mao(e); ativaKC(e, 0, ou(p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, descartaNome(e, OT))); igual(leal(objN(e, 0, KC)), 4); igual(mao(e), m0, 'looting mesmo sem alvo'); ok(M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'ninguém ficou imbloqueável');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KC), 'uma habilidade por turno');
  const f = cena({ campo: [[0, KC], [0, GB], [1, HG]], mao: [A] }); ativaKC(f, 0, ou(alvoN(f, GB, 0), descartaNome(f, OT))); proximoTurnoMeu(f); ok(M.bloqueiaEste(f, objN(f, 1, HG), objN(f, 0, GB)), 'no turno seguinte volta a poder ser bloqueado');
});
prova('Kaito, Cunning Infiltrator', '−2: lealdade 1 e uma ficha Ninja azul 2/1; com lealdade 1 o −2 não é oferecido', () => {
  const e = cena({ campo: [[0, KC]], mao: [A] }); ativaKC(e, 1); igual(leal(objN(e, 0, KC)), 1, '3 − 2'); const n = ninjas(e); igual(n.length, 1, 'um Ninja'); igual(pt(e, n[0]), [2, 1]); igual(M.coresEntre(e, [n[0]]).sort(), ['U'], 'azul'); ok(M.temTipo(e, n[0], 'Creature'));
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KC), 'já usei neste turno');
  const f = cena({ campo: [[0, KC]], mao: [A] }); (objN(f, 0, KC).marc as any).loyalty = 1; f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === KC && o.k === 1), 'com 1 de lealdade não paga −2');
});
prova('Kaito, Cunning Infiltrator', '−9 (lealdade 9): Kaito com 0 de lealdade vai ao cemitério (o emblema em si está na prova reprovada abaixo)', () => {
  const e = cena({ campo: [[0, KC]], mao: [A] }); (objN(e, 0, KC).marc as any).loyalty = 9; ativaKC(e, 2); ok(cemit(e).includes(KC) && !noCampo(e, 0).includes(KC), 'Kaito com 0 vai ao cemitério');
});
reprovada('Kaito, Cunning Infiltrator', '−9: o emblema faz criar um Ninja 2/1 azul sempre que QUALQUER jogador conjura uma mágica (a minha e a do oponente)', 'o motor acerta (forçando a prova saem os Ninjas), mas a prova() pula sozinha: o emblema de gatilho é consultado no banco como carta "Emblema (Kaito, Cunning Infiltrator)" e o anotador de faltas o marca como carta faltando', () => {
  const e = cena({ campo: [[0, KC], [0, IS], [0, IS]], mao: [[0, 'Opt'], A] }); (objN(e, 0, KC).marc as any).loyalty = 9; ativaKC(e, 2); igual(ninjas(e).length, 0, 'ainda sem Ninja');
  joga(e, 'Opt'); igual(ninjas(e).length, 1, 'minha mágica: um Ninja'); e.por(0, 'Opt', { zona: 'mao' }); joga(e, 'Opt'); igual(ninjas(e).length, 2, 'outra mágica: outro Ninja');
  const f = cena({ campo: [[0, KC], [0, IS]], mao: [A] }); f.por(1, 'Opt', { zona: 'mao' }); f.por(1, IS); (objN(f, 0, KC).marc as any).loyalty = 9; ativaKC(f, 2); const pr = (x: any) => !!x.perg;
  f.perg = null; M.avancar(f); M.responder(f, f.perg.ops.findIndex((o: any) => o.a === 'conjurar' && f.objs[o.id].n === OT), pr); const optN = () => f.jogs[1].zonas.mao.filter((i: number) => f.objs[i].n === 'Opt').length; ok(f.perg.j === 1, 'oponente tem prioridade'); M.responder(f, f.perg.ops.findIndex((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Opt'), pr); igual(optN(), 0, 'ele conjurou Opt'); resolveTudo(f); igual(ninjas(f).length, 2, 'um Ninja pela minha mágica e outro pela do oponente');
});

// ───────── In the Darkness Bind Them: {2}{U}{B}{R} encantamento Saga; I, II, III: ficha Wraith preta 3/3 com ameaça e o Anel me tenta; IV: para cada oponente, ganho o controle de até uma criatura alvo dele até o fim do turno, desvirá-la, ela ganha pressa, o Anel me tenta; sacrifico depois do IV.
const ID = 'In the Darkness Bind Them';
const cenaID = (campo: any[] = [], mao: any[] = [], jogs = 2) => cena({ campo: [[0, IS], [0, SW], [0, MT], [0, WA], [0, WA], ...campo], mao: [[0, ID], ...mao, A], jogs });
const wraiths = (e: any) => fichas(e).filter((o: any) => o.n === 'Wraith Token');
const lore = (e: any) => (objN(e, 0, ID).marc as any).lore;
const portadorDe = (e: any) => { const a = e.jogs[0].anel; return a && a.p ? e.objs[a.p.id] : null; };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const proximoCapitulo = (e: any, f = (_p: any) => -1) => { meuProximo(e, 'principal1', f); segue(e); resolveTudo(e, f); };
const escolhePortador = (e: any, n: string) => (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
prova('In the Darkness Bind Them', 'Saga encantamento de {2}{U}{B}{R}; capítulo I ao entrar (marcador de história 1): ficha Wraith preta 3/3 com ameaça e o Anel me tenta (nível 1, escolho o Portador)', () => {
  const e = cenaID([[0, GB]]); ok(!podeConjurar(cena({ campo: [[0, IS], [0, SW], [0, WA], [0, WA], [0, WA]], mao: [[0, ID], A] }), ID), 'sem {R} não'); joga(e, ID, escolhePortador(e, GB)); const s = objN(e, 0, ID); ok(M.temTipo(e, s, 'Enchantment') && M.dadoDe(e, s).sub.includes('Saga'), 'Saga'); igual(lore(e), 1, 'um marcador de história');
  const w = wraiths(e); igual(w.length, 1, 'uma ficha Wraith'); igual(pt(e, w[0]), [3, 3]); ok(M.dadoDe(e, w[0]).sub.includes('Wraith') && M.temTipo(e, w[0], 'Creature') && kw(e, w[0], 'ameaca'), 'Wraith com ameaça'); igual(M.coresEntre(e, [w[0]]).sort(), ['B'], 'preta');
  igual(e.jogs[0].anel.n, 1, 'Anel nível 1'); ok(portadorDe(e) && portadorDe(e).n === GB, 'Portador: o Urso'); ok(M.ehPortador(e, objN(e, 0, GB)));
});
prova('In the Darkness Bind Them', 'o Portador não pode ser bloqueado por criatura de poder maior: Hill Giant (3) não bloqueia o Urso (2) portador, mas outro Urso (2) bloqueia; a ficha Wraith também pode ser escolhida como Portador', () => {
  const e = cenaID([[0, GB], [1, HG], [1, 'Serra Angel']]); joga(e, ID, escolhePortador(e, GB)); ok(!M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'Gigante (poder 3 > 2) não bloqueia o Portador'); ok(!M.bloqueiaEste(e, objN(e, 1, 'Serra Angel'), objN(e, 0, GB)), 'Serra Angel também não');
  const f = cenaID([[0, GB], [1, GB]]); joga(f, ID, escolhePortador(f, GB)); ok(M.bloqueiaEste(f, f.objs[f.campo.filter((i: number) => f.objs[i].ctrl === 1 && f.objs[i].n === GB)[0]], objN(f, 0, GB)), 'poder igual bloqueia');
  const g = cenaID([[0, GB]]); joga(g, ID, escolhePortador(g, 'Wraith Token')); ok(portadorDe(g) && portadorDe(g).n === 'Wraith Token', 'o Wraith é o Portador'); ok(M.ehPortador(g, wraiths(g)[0]));
});
prova('In the Darkness Bind Them', 'capítulos II e III nos meus turnos seguintes (depois da compra): +1 Wraith 3/3 cada e o Anel sobe (nível 2 e 3); a Saga é sacrificada só depois do IV (no III continua em campo)', () => {
  const e = cenaID([[0, GB]]); joga(e, ID, escolhePortador(e, GB)); igual(wraiths(e).length, 1);
  proximoCapitulo(e); igual(lore(e), 2, 'capítulo II'); igual(wraiths(e).length, 2, 'segundo Wraith'); igual(e.jogs[0].anel.n, 2, 'Anel nível 2');
  proximoCapitulo(e); igual(lore(e), 3, 'capítulo III'); igual(wraiths(e).length, 3, 'terceiro Wraith'); igual(e.jogs[0].anel.n, 3, 'Anel nível 3'); ok(noCampo(e, 0).includes(ID), 'a Saga ainda está em campo depois do III'); for (const w of wraiths(e)) igual(pt(e, w), [3, 3]);
});
prova('In the Darkness Bind Them', 'capítulo IV: ganho o controle de até uma criatura alvo do oponente (Serra Angel virada) até o fim do turno, ela desvira e ganha pressa; o Anel vai ao nível 4; a Saga é sacrificada; no fim do turno o Anjo volta ao oponente', () => {
  const e = cenaID([[0, GB], [1, 'Serra Angel', { virada: true }], [1, HG]]); joga(e, ID, escolhePortador(e, GB)); proximoCapitulo(e); proximoCapitulo(e);
  objN(e, 1, 'Serra Angel').virada = true; objN(e, 1, 'Serra Angel').doente = false; proximoCapitulo(e, ou(alvoN(e, 'Serra Angel', 1), escolhePortador(e, GB)));
  const a = objN(e, 0, 'Serra Angel'); ok(a && a.ctrl === 0, 'controlo a Serra Angel'); ok(!a.virada, 'desvirada'); ok(kw(e, a, 'pressa') && M.podeAtacarObj(e, a, 0), 'com pressa pode atacar'); ok(!noCampo(e, 0).includes(HG), 'o Gigante não foi roubado (só um alvo por oponente)');
  igual(e.jogs[0].anel.n, 4, 'Anel nível 4'); ok(cemit(e).includes(ID) && !noCampo(e, 0).includes(ID), 'Saga sacrificada depois do IV');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(objN(e, 1, 'Serra Angel').ctrl === 1, 'no fim do turno o Anjo volta ao oponente');
});
prova('In the Darkness Bind Them', 'capítulo IV: o alvo é "até uma": posso não escolher nenhuma criatura (nada é roubado) e ainda assim o Anel tenta e a Saga é sacrificada; oponente sem criaturas também funciona', () => {
  const nenhumAlvo = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  const e = cenaID([[0, GB], [1, 'Serra Angel']]); joga(e, ID, escolhePortador(e, GB)); proximoCapitulo(e); proximoCapitulo(e); proximoCapitulo(e, ou(nenhumAlvo, escolhePortador(e, GB)));
  ok(noCampo(e, 1).includes('Serra Angel') && !noCampo(e, 0).includes('Serra Angel'), 'nada roubado'); igual(e.jogs[0].anel.n, 4, 'Anel nível 4'); ok(cemit(e).includes(ID), 'Saga sacrificada');
  const f = cenaID([[0, GB]]); joga(f, ID, escolhePortador(f, GB)); proximoCapitulo(f); proximoCapitulo(f); proximoCapitulo(f, escolhePortador(f, GB)); igual(e.jogs[0].anel.n, f.jogs[0].anel.n, 'mesmo nível sem alvo'); ok(cemit(f).includes(ID));
});

// ───────── Dancer's Chakrams: {3}{W} equipamento artefato; Job select: quando entra cria uma ficha Herói incolor 1/1 e anexa nela; criatura equipada ganha +2/+2, vínculo com a vida e "outros comandantes meus têm +2/+2 e vínculo com a vida", e é Artista além dos outros tipos; Equipar {3}.
const DC = "Dancer's Chakrams";
const equipaDC = (e: any, alvo: string) => { e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === DC); ok(ops.length > 0, 'equipar oferecido'); ativa(e, DC, ops.length - 1); resolveTudo(e, alvoN(e, alvo, 0)); };
const heroi = (e: any) => fichas(e).find((o: any) => o.n === 'Hero Token');
const cenaDC = (campo: any[] = [], plains = 7) => cena({ campo: [...terrenos(plains, 0, 'Plains'), ...campo], mao: [[0, DC], A] });
prova("Dancer's Chakrams", 'artefato Equipamento de {3}{W}; ao entrar (Job select) cria uma ficha Herói incolor e a equipa: 1/1 + 2/+2 = 3/3 com vínculo com a vida e Artista além de Herói', () => {
  const e = cenaDC(); ok(!podeConjurar(cena({ campo: terrenos(4, 0, MT), mao: [[0, DC], A] }), DC), 'sem {W}'); joga(e, DC); const c = objN(e, 0, DC); ok(M.temTipo(e, c, 'Artifact') && M.dadoDe(e, c).sub.includes('Equipment'), 'Equipamento artefato');
  const h = heroi(e); ok(h, 'ficha Herói criada'); ok(M.temTipo(e, h, 'Creature') && M.dadoDe(e, h).sub.includes('Hero') && M.dadoDe(e, h).sub.includes('Performer'), 'Herói Artista'); igual(M.coresEntre(e, [h]), [], 'incolor'); igual(pt(e, h), [3, 3], '1/1 +2/+2'); ok(kw(e, h, 'vinculoVida'), 'vínculo com a vida'); igual(fichas(e).length, 1, 'só uma ficha');
  igual(M.poder(e, h) - 2, 1, 'o Herói base é 1/1'); const ataque = () => { ataca(e, ['Hero Token']); }; (h as any).doente = false; ataque(); igual(vida(e, 1), 37, '3 de dano'); igual(vida(e, 0), 43, 'ganhei 3 de vida');
});
prova("Dancer's Chakrams", 'Equipar {3}: passa para o Urso (4/4 vínculo, Artista, mantém Urso) e o Herói volta a 1/1 sem vínculo; sem {3} sobrando não equipa', () => {
  const e = cenaDC([[0, GB]]); joga(e, DC); equipaDC(e, GB); const u = objN(e, 0, GB); igual(pt(e, u), [4, 4], 'Urso 4/4'); ok(kw(e, u, 'vinculoVida'), 'vínculo'); ok(M.dadoDe(e, u).sub.includes('Performer') && M.dadoDe(e, u).sub.includes('Bear'), 'Artista além de Urso'); const h = heroi(e); igual(pt(e, h), [1, 1], 'Herói 1/1'); ok(!kw(e, h, 'vinculoVida') && !M.dadoDe(e, h).sub.includes('Performer'), 'Herói sem bônus');
  const f = cenaDC([[0, GB]], 4); joga(f, DC); f.perg = null; M.avancar(f); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DC), 'sem 3 manas livres não equipa');
});
prova("Dancer's Chakrams", 'OUTROS comandantes meus ganham +2/+2 e vínculo com a vida (Hill Giant comandante 3/3 → 5/5); criatura que não é comandante, comandante do oponente e o próprio equipado (só +2/+2 uma vez) ficam de fora', () => {
  const e = cenaDC([[0, GB], [0, HG], [1, 'Serra Angel']]); objN(e, 0, HG).cmd = true; objN(e, 1, 'Serra Angel').cmd = true; igual(pt(e, objN(e, 0, HG)), [3, 3], 'antes'); joga(e, DC);
  igual(pt(e, objN(e, 0, HG)), [5, 5], 'comandante meu: +2/+2'); ok(kw(e, objN(e, 0, HG), 'vinculoVida'), 'vínculo'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso (não comandante) não'); ok(!kw(e, objN(e, 0, GB), 'vinculoVida')); igual(pt(e, objN(e, 1, 'Serra Angel')), [4, 4], 'comandante do oponente não'); ok(!kw(e, objN(e, 1, 'Serra Angel'), 'vinculoVida'));
  equipaDC(e, HG); igual(pt(e, objN(e, 0, HG)), [5, 5], 'o equipado que é comandante: +2/+2 do equipamento, sem somar o de "outros" (5/5, não 7/7)'); ok(kw(e, objN(e, 0, HG), 'vinculoVida'));
});
prova("Dancer's Chakrams", 'se o equipamento sai de campo (Disenchant) o Herói volta a 1/1 e os comandantes perdem o bônus', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Plains'), [0, HG]], mao: [[0, DC], [0, 'Disenchant'], A] }); objN(e, 0, HG).cmd = true; joga(e, DC); igual(pt(e, objN(e, 0, HG)), [5, 5]); joga(e, 'Disenchant', alvoN(e, DC, 0)); ok(cemit(e).includes(DC), 'Chakrams destruído'); igual(pt(e, heroi(e)), [1, 1], 'Herói 1/1'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'comandante volta ao normal'); ok(!kw(e, objN(e, 0, HG), 'vinculoVida'));
});

// ───────── Demonic Junker: {6}{B} artefato Veículo 4/3; afinidade por artefatos; quando entra, para cada jogador destruo até uma criatura alvo que ele controla; se uma criatura minha foi destruída assim, ponho dois marcadores +1/+1 no Junker; Tripular 2.
const DJ = 'Demonic Junker';
/** escolhe, nas perguntas de alvo, só as criaturas com estes nomes (uma por jogador); o resto: "pronto" (nenhum) */
const alvosDJ = (e: any, nomes: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const cenaDJ = (campo: any[] = [], swamps = 7, mao: any[] = []) => cena({ campo: [...terrenos(swamps, 0, SW), ...campo], mao: [[0, DJ], ...mao, A] });
prova('Demonic Junker', 'Veículo artefato 4/3 de {6}{B}; sem criaturas em campo o gatilho não destrói nada e não põe marcadores; só vira criatura tripulado (Tripular 2)', () => {
  const e = cenaDJ(); joga(e, DJ); const j = objN(e, 0, DJ); ok(M.temTipo(e, j, 'Artifact') && M.dadoDe(e, j).sub.includes('Vehicle') && !M.temTipo(e, j, 'Creature'), 'Veículo, não criatura'); igual(mais1(j), 0, 'sem marcadores');
  const f = cenaDJ([[0, GB]], 7); joga(f, DJ, alvosDJ(f, [])); f.jogs[0].zonas.mao.length = 0; virar(f, DJ, 0); resolveTudo(f, pega(f, GB, 0)); const v = objN(f, 0, DJ); ok(M.temTipo(f, v, 'Creature'), 'tripulado vira criatura'); igual(pt(f, v), [4, 3], '4/3'); ok(objN(f, 0, GB).virada, 'o Urso (poder 2) tripulou');
  const g = cenaDJ([[0, 'Ornithopter']], 7); joga(g, DJ, alvosDJ(g, [])); g.jogs[0].zonas.mao.length = 0; g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === DJ), 'poder 0 não tripula');
});
reprovada('Demonic Junker', 'ao entrar destrói uma criatura de CADA jogador à minha escolha (a minha Hill Giant e a Serra Angel do oponente) e, como a minha foi destruída, ganha dois marcadores +1/+1 (6/5); as outras criaturas ficam', 'só UM alvo no total: a pergunta de alvo aparece uma vez com as criaturas de todos os jogadores e depois do primeiro escolhido o gatilho resolve (a segunda criatura, de outro jogador, nunca é pedida)', () => {
  const e = cenaDJ([[0, GB], [0, HG], [1, 'Serra Angel'], [1, GB]]); joga(e, DJ, alvosDJ(e, [HG, 'Serra Angel'])); ok(cemit(e, 0).includes(HG) && !noCampo(e, 0).includes(HG), 'minha Hill Giant destruída'); ok(cemit(e, 1).includes('Serra Angel'), 'Serra Angel destruída'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(GB), 'os Ursos ficam (uma por jogador)');
  const j = objN(e, 0, DJ); igual(mais1(j), 2, 'dois marcadores +1/+1'); igual(pt(e, objN(e, 0, DJ)), [4, 3], 'não é criatura: 4/3 base (marcadores contam quando tripulado)'); e.jogs[0].zonas.mao.length = 0; virar(e, DJ, 0); resolveTudo(e, pega(e, GB, 0)); igual(pt(e, objN(e, 0, DJ)), [6, 5], 'tripulado: 4/3 + 2 marcadores = 6/5');
});
prova('Demonic Junker', '"até uma" por jogador: recusando a minha criatura só a do oponente morre e NÃO há marcadores; recusando a do oponente só a minha morre e os marcadores vêm mesmo assim', () => {
  const e = cenaDJ([[0, GB], [1, 'Serra Angel']]); joga(e, DJ, alvosDJ(e, ['Serra Angel'])); ok(cemit(e, 1).includes('Serra Angel'), 'a do oponente morreu'); ok(noCampo(e, 0).includes(GB), 'a minha ficou'); igual(mais1(objN(e, 0, DJ)), 0, 'sem marcadores: nenhuma criatura minha destruída');
  const f = cenaDJ([[0, GB], [1, 'Serra Angel']]); joga(f, DJ, alvosDJ(f, [GB])); ok(cemit(f, 0).includes(GB) && noCampo(f, 1).includes('Serra Angel'), 'só a minha morreu'); igual(mais1(objN(f, 0, DJ)), 2, 'marcadores mesmo assim');
  const g = cenaDJ([[0, GB], [1, 'Serra Angel']]); joga(g, DJ, alvosDJ(g, [])); ok(noCampo(g, 0).includes(GB) && noCampo(g, 1).includes('Serra Angel'), 'recusei os dois'); igual(mais1(objN(g, 0, DJ)), 0);
});
prova('Demonic Junker', 'só criaturas são alvos válidos: o próprio Junker (Veículo não tripulado) e artefatos não-criatura (Sol Ring) não são oferecidos; oponente sem criatura não perde nada', () => {
  const e = cenaDJ([[0, 'Sol Ring'], [1, 'Sol Ring'], [1, GB]]); e.perg = null; M.avancar(e); conj(e, DJ); ok(e.perg.tipo === 'alvo', 'pergunta alvo: ' + tipos(e)); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); ok(alvos.every((n: string) => n === GB) && alvos.length > 0, 'só o Urso do oponente: ' + alvos);
  resolveTudo(e, alvosDJ(e, [GB])); ok(cemit(e, 1).includes(GB) && noCampo(e, 1).includes('Sol Ring') && noCampo(e, 0).includes('Sol Ring'), 'artefatos ficam'); igual(mais1(objN(e, 0, DJ)), 0, 'nenhuma criatura minha destruída');
});
prova('Demonic Junker', 'afinidade por artefatos: cada artefato meu reduz {1}: com Sol Ring e Mind Stone custa {4}{B} (5 manas conjura); sem artefatos 6 manas não bastam; o do oponente não reduz; também precisa de {B}', () => {
  const com = cena({ campo: [...terrenos(5, 0, SW), [0, 'Sol Ring'], [0, 'Mind Stone']], mao: [[0, DJ], A] }); com.jogs[0].zonas.mao.length = 1; ok(podeConjurar(com, DJ), '5 manas + 2 artefatos');
  const sem = cena({ campo: terrenos(6, 0, SW), mao: [[0, DJ], A] }); ok(!podeConjurar(sem, DJ), '6 manas sem artefatos'); const sete = cena({ campo: terrenos(7, 0, SW), mao: [[0, DJ], A] }); ok(podeConjurar(sete, DJ), '7 manas');
  const opp = cena({ campo: [...terrenos(5, 0, SW), [1, 'Sol Ring'], [1, 'Mind Stone']], mao: [[0, DJ], A] }); ok(!podeConjurar(opp, DJ), 'artefatos do oponente não reduzem'); const semB = cena({ campo: [...terrenos(5, 0, MT), [0, 'Sol Ring'], [0, 'Mind Stone']], mao: [[0, DJ], A] }); ok(!podeConjurar(semB, DJ), 'sem {B}');
});
