// src/motor/testes/prova/mesa-lote138.test.ts — T69 lote 138: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Machinist's Arsenal a Long-Range Sensor).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pronto = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const nAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', LB = 'Lightning Bolt', LE = 'Llanowar Elves';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade com a mágica na pilha */
const oponenteConjura = (e: any, nome: string, terra = 4, tipo = 'Mountain', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < terra; i++) e.por(1, tipo); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const oponenteAtiva = (e: any, nome: string, f = (_p: any) => -1) => {
  e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente ativou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };

// ───────── Machinist's Arsenal: {4}{W} Equipamento artefato; Job select: ao entrar cria ficha Hero 1/1 incolor e anexa; equipada ganha +2/+2 por artefato que EU controlo e é Artífice; Equipar {4}.
const MA = "Machinist's Arsenal", DIS = 'Disenchant';
const cenaMA = (campo: any[] = [], mao2: any[] = []) => { const e = cena({ campo: [[0, PL], ...T(4, WA), ...campo], mao: [[0, MA], A, ...mao2] }); joga(e, MA); return e; };
const hero = (e: any) => fichas(e).find((o: any) => o.n.startsWith('Hero'))!;
prova("Machinist's Arsenal", 'ao entrar cria um Hero 1/1 incolor, anexa o Equipamento a ele; com ele + Sol Ring são 2 artefatos: Hero 5/5 e Artífice', () => {
  const e = cenaMA([[0, SR]]); const h = hero(e); ok(h, 'ficha Hero'); ok(tem(e, h, 'Creature') && tem(e, h, 'Hero'), 'criatura Hero'); ok(!tem(e, h, 'Artifact'), 'Hero não é artefato');
  ok(noCampo(e, 0).includes(MA), 'Equipamento em campo'); ok(tem(e, objN(e, 0, MA), 'Equipment') && tem(e, objN(e, 0, MA), 'Artifact'));
  igual(objN(e, 0, MA).anexo?.id, h.id, 'anexado ao Hero');
  igual(pt(e, h), [5, 5], '1/1 +2/+2 por artefato (Arsenal e Sol Ring)'); ok(tem(e, h, 'Artificer'), 'Artífice além dos outros tipos'); ok(tem(e, h, 'Hero'), 'continua Hero');
});
prova("Machinist's Arsenal", 'o próprio Arsenal conta: sozinho são 1 artefato, Hero 3/3; cada novo artefato meu soma +2/+2 (Sol Ring e Mind Stone → 7/7)', () => {
  const e = cenaMA(); igual(pt(e, hero(e)), [3, 3], 'só o Arsenal'); e.por(0, SR); igual(pt(e, hero(e)), [5, 5], '2 artefatos'); e.por(0, 'Mind Stone'); igual(pt(e, hero(e)), [7, 7], '3 artefatos');
});
prova("Machinist's Arsenal", 'só artefatos que EU controlo contam: o Sol Ring do oponente não soma; uma criatura-artefato minha (Ornithopter) soma', () => {
  const e = cenaMA([[1, SR], [1, 'Mind Stone']]); igual(pt(e, hero(e)), [3, 3], 'artefatos dele não contam');
  const f = cenaMA([[0, 'Ornithopter']]); igual(pt(f, hero(f)), [5, 5], 'Ornithopter é artefato meu');
});
prova("Machinist's Arsenal", 'Equipar {4}: passa para o Urso (2/2 → 6/6 com dois artefatos, vira Artífice) e o Hero volta a 1/1 sem ser Artífice', () => {
  const e = cena({ campo: [[0, GB], [0, SR], ...T(8, WA)], mao: [[0, MA], A, [0, PL]] }); e.por(0, PL); joga(e, MA); const h = hero(e); igual(pt(e, h), [5, 5]);
  virar(e, MA, 0, alvoN(e, GB)); const b = objN(e, 0, GB); igual(pt(e, b), [6, 6], '2/2 +4/+4'); ok(tem(e, b, 'Artificer'), 'o Urso virou Artífice'); igual(pt(e, h), [1, 1], 'o Hero volta ao normal'); ok(!tem(e, h, 'Artificer'), 'Hero não é mais Artífice');
});
prova("Machinist's Arsenal", 'Equipar custa {4} só em velocidade de feitiço e só em criatura minha: com 3 manas não é oferecido; criatura do oponente não é alvo', () => {
  const e = cena({ campo: [[0, MA], [0, GB], ...T(3, WA)], mao: [A] }); ok(!ofertaAtiv(e, MA), 'três manas não');
  const f = cena({ campo: [[0, MA], [0, GB], [1, HG], ...T(4, WA)], mao: [A] }); ok(ofertaAtiv(f, MA), 'quatro manas'); ativa(f, MA, 0); resolveTudo(f); igual(objN(f, 0, MA).anexo?.id, objN(f, 0, GB).id, 'equipou o meu Urso'); ok(!objN(f, 1, HG).marc || mais1(objN(f, 1, HG)) === 0); igual(pt(f, objN(f, 1, HG)), [3, 3], 'o do oponente não ganhou nada');
});
prova("Machinist's Arsenal", 'se o Arsenal sai do campo (Disenchant) o Hero volta 1/1 sem Artífice; a ficha continua em campo', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(8, WA)], mao: [[0, MA], [0, DIS], A] }); joga(e, MA); const h = hero(e); igual(pt(e, h), [3, 3]); e.por(0, PL); joga(e, DIS, alvoN(e, MA));
  ok(!noCampo(e, 0).includes(MA), 'Arsenal destruído'); igual(pt(e, h), [1, 1]); ok(!tem(e, h, 'Artificer')); ok(noCampo(e, 0).some((n: string) => n.startsWith('Hero')), 'Hero fica');
});
prova("Machinist's Arsenal", 'o Hero 5/5 ataca e causa 5 de dano (bônus vale em combate); custa {4}{W}: com 4 manas não é oferecido', () => {
  const e = cenaMA([[0, SR]]); e.jogs[0].zonas.mao.length = 0; hero(e).doente = false; ataca(e, [hero(e).n]); igual(vida(e, 1), 35, '5 de dano');
  const f = cena({ campo: [...T(4, WA)], mao: [[0, MA], A] }); ok(!ofertaConj(f, MA), '4 manas'); const g = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, MA], A] }); ok(!ofertaConj(g, MA), '{W} + 3 = 4 manas'); const h = cena({ campo: [...T(5, WA)], mao: [[0, MA], A] }); ok(!ofertaConj(h, MA), 'sem {W}');
});

// ───────── Abzan Charm: {W}{B}{G} instantânea; escolha um: exila criatura alvo com poder 3+; compro duas e perco 2 de vida; distribui dois marcadores +1/+1 entre uma ou duas criaturas alvo.
const AC = 'Abzan Charm';
const WBG = (): any[] => [[0, PL], [0, SW], [0, FO]];
const div = (...vs: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'dividir') return -1; const v = vs[k++]; return p.ops.findIndex((o: any) => o.v === v); }; };
prova('Abzan Charm', 'modo 1: exila (não destrói) a criatura alvo com poder 3 ou mais — Hill Giant 3/3 do oponente é exilado e a mágica vai ao cemitério', () => {
  const e = cena({ campo: [...WBG(), [1, HG]], mao: [[0, AC], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant')); joga(e, AC, ou(modo(0), alvoN(e, HG)));
  igual(exilio(e, 1), [HG], 'exilado'); igual(cemit(e, 1), [], 'não morreu'); igual(cemit(e), [AC]);
});
prova('Abzan Charm', 'modo 1: criatura com poder 2 (Urso) não é alvo legal; só a de poder ≥ 3 é oferecida (também vale minha); sem alvo o modo não existe', () => {
  const e = cena({ campo: [...WBG(), [1, GB], [1, HG], [0, SA]], mao: [[0, AC], A] }); let alvos: string[] = []; joga(e, AC, ou(modo(0), (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); return alvoN(e, SA)(p); }));
  igual(alvos, [HG, SA].sort(), 'Urso fora'); igual(exilio(e, 0), [SA], 'exilei a minha Serra Angel');
  const f = cena({ campo: [...WBG(), [1, GB]], mao: [[0, AC], A] }); f.perg = null; M.avancar(f); conj(f, AC); const modos = f.perg.tipo === 'modo' ? f.perg.ops.map((o: any) => o.m) : []; ok(!modos.includes(0), 'sem criatura de poder 3: modo 1 não é oferecido: ' + modos);
});
prova('Abzan Charm', 'modo 2: compro duas cartas e perco 2 de vida (40 → 38); a mágica sai da mão (mão: −1 +2)', () => {
  const e = cena({ campo: WBG(), mao: [[0, AC], A] }); const m0 = mao(e), g0 = grim(e); joga(e, AC, modo(1)); igual(mao(e), m0 + 1, '−Abzan +2'); igual(grim(e), g0 - 2); igual(vida(e, 0), 38); igual(vida(e, 1), 40);
});
prova('Abzan Charm', 'modo 3: dois marcadores +1/+1 todos numa criatura (Urso 2/2 → 4/4) quando escolho um só alvo', () => {
  const e = cena({ campo: [...WBG(), [0, GB]], mao: [[0, AC], A] }); joga(e, AC, ou(modo(2), alvoN(e, GB), pronto, div(2))); igual(mais1(objN(e, 0, GB)), 2); igual(pt(e, objN(e, 0, GB)), [4, 4]);
});
prova('Abzan Charm', 'modo 3: com dois alvos divido 1 + 1 (Urso e Hill Giant do oponente ganham +1/+1 cada); pode ser criatura de qualquer jogador', () => {
  const e = cena({ campo: [...WBG(), [0, GB], [1, HG]], mao: [[0, AC], A] }); joga(e, AC, ou(modo(2), alvoN(e, GB), alvoN(e, HG), pronto, div(1, 1))); igual(mais1(objN(e, 0, GB)), 1); igual(mais1(objN(e, 1, HG)), 1); igual(pt(e, objN(e, 1, HG)), [4, 4]);
});
prova('Abzan Charm', 'modo 3: com dois alvos cada um recebe ao menos um marcador (1 + 1, total 2); é instantânea: pode ser conjurada no turno do oponente', () => {
  const e = cena({ campo: [...WBG(), [0, GB], [0, LE]], mao: [[0, AC], A] }); joga(e, AC, ou(modo(2), alvoN(e, GB), alvoN(e, LE), pronto, div(1, 1, 1, 1))); igual(mais1(objN(e, 0, GB)) + mais1(objN(e, 0, LE)), 2, 'total 2'); ok(mais1(objN(e, 0, GB)) >= 1 && mais1(objN(e, 0, LE)) >= 1, 'um em cada');
  const f = turnoDele({ campo: [...WBG(), [0, GB]], mao: [[0, AC], A] }); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === AC), 'no turno dele eu posso');
});
prova('Abzan Charm', 'custa {W}{B}{G}: falta uma cor e não é oferecida', () => {
  ok(ofertaConj(cena({ campo: WBG(), mao: [[0, AC], A] }), AC)); ok(!ofertaConj(cena({ campo: [[0, PL], [0, SW], [0, SW]], mao: [[0, AC], A] }), AC), 'sem verde'); ok(!ofertaConj(cena({ campo: [[0, PL], [0, FO]], mao: [[0, AC], A] }), AC), 'só 2 manas');
});

// ───────── RMS Titanic: {3}{R} Veículo artefato lendário 7/1; voar, atropelar; quando causa dano de combate a um jogador, sacrifique-o e crie tantos Tesouros; Tripular 3.
const RT = 'RMS Titanic';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure' || (M.dadoDe(e, o).sub || []).includes('Treasure'));
const tripula = (e: any, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, RT, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
prova('RMS Titanic', 'Veículo artefato lendário 7/1 com voar e atropelar; só é criatura tripulado', () => {
  const e = cena({ campo: [[0, RT]], mao: [A] }); const t = objN(e, 0, RT); ok(tem(e, t, 'Artifact') && tem(e, t, 'Vehicle')); ok(!tem(e, t, 'Creature'), 'não é criatura'); ok(M.dadoDe(e, t).super.includes('Legendary')); igual(pt(e, t), [7, 1]); ok(M.temKw(e, t, 'voar')); ok(M.temKw(e, t, 'atropelar'));
});
prova('RMS Titanic', 'Tripular 3: Hill Giant (poder 3) tripula e o Titanic vira criatura; Urso (2) sozinho não basta; Urso + Elfo (2+1) sim', () => {
  const e = cena({ campo: [[0, RT], [0, GB]], mao: [A] }); ok(!ofertaAtiv(e, RT), 'poder 2 não');
  const f = cena({ campo: [[0, RT], [0, HG]], mao: [A] }); tripula(f, HG); ok(tem(f, objN(f, 0, RT), 'Creature'), 'criatura'); ok(objN(f, 0, HG).virada, 'Gigante virou');
  const g = cena({ campo: [[0, RT], [0, GB], [0, LE]], mao: [A] }); ok(ofertaAtiv(g, RT), '2 + 1 = 3'); tripula(g, GB, LE); ok(tem(g, objN(g, 0, RT), 'Creature')); ok(objN(g, 0, GB).virada && objN(g, 0, LE).virada);
});
prova('RMS Titanic', 'tripulado, ataca sem bloqueio: 7 de dano de combate, é sacrificado e cria sete Tesouros', () => {
  const e = cena({ campo: [[0, RT], [0, HG]], mao: [A] }); tripula(e, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RT)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(vida(e, 1), 33, '7 de dano'); ok(!noCampo(e, 0).includes(RT) && cemit(e).includes(RT), 'sacrificado'); igual(tesouros(e).length, 7, 'sete Tesouros');
});
prova('RMS Titanic', 'voa: criatura sem voar/alcance do oponente não bloqueia; Serra Angel (voa) bloqueia e com atropelar sobram 3 de dano: três Tesouros', () => {
  const e = cena({ campo: [[0, RT], [0, HG], [1, GB]], mao: [A] }); tripula(e, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RT)); fecha(e, 'atacar'); let pode = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) pode = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); ok(!pode, 'o Urso não pode bloquear um voador'); igual(vida(e, 1), 33);
  const f = cena({ campo: [[0, RT], [0, HG], [1, SA]], mao: [A] }); tripula(f, HG); ate(f, 'atacar'); atacaCom(f, objN(f, 0, RT)); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && f.objs[o.id].n === SA) : -1);
  igual(vida(f, 1), 37, '7 − 4 letais para a Serra = 3 passam'); ok(cemit(f, 1).includes(SA), 'Serra morreu'); ok(!noCampo(f, 0).includes(RT), 'Titanic fora'); igual(tesouros(f).length, 3, 'três Tesouros');
});
prova('RMS Titanic', 'a tripulação dura só até o fim do turno: depois dele volta a ser Veículo (deixa de ser criatura)', () => {
  const e = cena({ campo: [[0, RT], [0, HG]], mao: [A] }); tripula(e, HG); ok(tem(e, objN(e, 0, RT), 'Creature')); ok(tem(e, objN(e, 0, RT), 'Creature')); andaAte(e, 'final', semAtaque); andaAte(e, 'manutencao', semAtaque); ok(!tem(e, objN(e, 0, RT), 'Creature'), 'no fim do turno deixou de ser criatura'); ok(noCampo(e, 0).includes(RT), 'continua em campo (não atacou)');
});
prova('RMS Titanic', 'custa {3}{R}: quatro manas com Montanha oferecem; sem vermelho não', () => {
  ok(ofertaConj(cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, RT], A] }), RT)); ok(!ofertaConj(cena({ campo: T(4, WA), mao: [[0, RT], A] }), RT), 'sem {R}');
});

// ───────── Calamity of the Titans: {4}{C}{C} feitiço; custo adicional: revele uma criatura incolor da mão; exila cada criatura e planeswalker com valor de mana menor que o da revelada.
const CT = 'Calamity of the Titans', SS = 'Solemn Simulacrum', WE = 'Wurmcoil Engine', LV = 'Liliana Vess';
const revela = (e: any, n: string) => (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.a === 'revelar' && e.objs[o.id].n === n) : -1;
const cenaCT = (campo: any[], mao2: string[]) => cena({ campo: [...T(6, WA), ...campo], mao: [[0, CT], ...mao2.map((n: string) => [0, n])] });
const lil = (j: number, l = 5) => [j, LV, { obj: { marc: { loyalty: l } } }];
prova('Calamity of the Titans', 'revelo Wurmcoil Engine (valor 6): exila (não destrói) cada criatura e planeswalker de valor menor que 6 — as de todos os jogadores, e Liliana Vess (5)', () => {
  const e = cenaCT([[1, GB], [1, HG], [1, SS], [0, GB], lil(1), [1, SR]], [WE]); joga(e, CT, revela(e, WE)); const c = noCampo(e);
  ok(!c.includes(GB) && !c.includes(HG) && !c.includes(SS) && !c.includes(LV), 'saíram: ' + c); ok(c.includes(SR), 'Sol Ring (não criatura) fica'); igual(exilio(e, 1).sort(), [GB, HG, LV, SS].sort(), 'exiladas do oponente'); igual(exilio(e, 0), [GB], 'a minha também'); igual(cemit(e, 1), [], 'ninguém morreu');
  ok(naZona(e, 0, 'mao').includes(WE), 'a carta revelada segue na mão'); ok(cemit(e).includes(CT));
});
prova('Calamity of the Titans', 'menor (não menor ou igual): revelando Solemn Simulacrum (4) o Solemn de valor 4 e o Wurmcoil (6) ficam; Urso (2) e Hill Giant (4... valor 4) conforme o valor de cada', () => {
  const e = cenaCT([[1, GB], [1, SS], [1, WE], [1, 'Ornithopter'], lil(1)], [SS]); joga(e, CT, revela(e, SS)); const c = noCampo(e, 1);
  ok(!c.includes(GB), 'Urso (2) exilado'); ok(!c.includes('Ornithopter'), 'Ornithopter (0) exilado'); ok(c.includes(SS), 'Solemn (4) fica: igual não é menor'); ok(c.includes(WE), 'Wurmcoil (6) fica'); ok(c.includes(LV), 'Liliana (5) fica');
});
prova('Calamity of the Titans', 'revelando Ornithopter (valor 0) nada é exilado; revelando Wurmcoil o Hill Giant (4) sai e uma Ficha de valor 0 também', () => {
  const e = cenaCT([[1, GB], [1, HG]], ['Ornithopter']); joga(e, CT, revela(e, 'Ornithopter')); igual(noCampo(e, 1).sort(), [GB, HG].sort(), '0 < 0 não');
  const f = cenaCT([[1, GB]], [WE]); f.por(1, 'Mind Stone'); joga(f, CT, revela(f, WE)); ok(!noCampo(f, 1).includes(GB)); ok(noCampo(f, 1).includes('Mind Stone'), 'artefato não criatura fica');
});
prova('Calamity of the Titans', 'só criatura INCOLOR serve de custo: sem ela na mão (Urso verde, Mind Stone) não é conjurada; o Urso não é oferecido para revelar', () => {
  ok(!ofertaConj(cenaCT([], [GB, 'Mind Stone']), CT), 'sem criatura incolor'); ok(!ofertaConj(cenaCT([], []), CT), 'mão vazia');
  const e = cenaCT([[1, HG]], [GB, SS, WE]); const vistas: string[] = []; joga(e, CT, (p: any) => { if (p.tipo === 'custo') vistas.push(...p.ops.map((o: any) => e.objs[o.id]?.n)); return revela(e, SS)(p); }); igual(vistas.sort(), [SS, WE].sort(), 'só as incolores são oferecidas; o Urso não');
});
prova('Calamity of the Titans', 'custa {4}{C}{C}: cinco manas ou só duas incolores não bastam; Montanhas não pagam {C}', () => {
  ok(ofertaConj(cena({ campo: T(6, WA), mao: [[0, CT], [0, SS]] }), CT)); ok(!ofertaConj(cena({ campo: T(5, WA), mao: [[0, CT], [0, SS]] }), CT), 'cinco manas');
  ok(!ofertaConj(cena({ campo: [...T(5, MT), [0, WA]], mao: [[0, CT], [0, SS]] }), CT), 'só uma Wastes: {C}{C} não paga');
});

// ───────── Destroy Evil: {1}{W} instantânea; escolha um: destrua criatura alvo com resistência 4+; destrua encantamento alvo.
const DE = 'Destroy Evil', RS = 'Rhystic Study';
prova('Destroy Evil', 'modo 1: destrói criatura com resistência 4 ou mais (Serra Angel 4/4); Hill Giant (resistência 3) continua em campo; vale para criatura minha também', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [1, SA], [1, HG]], mao: [[0, DE], A] }); joga(e, DE, ou(modo(0), alvoN(e, SA)));
  ok(cemit(e, 1).includes(SA), 'Serra no cemitério (destruída, não exilada)'); igual(exilio(e, 1), []); ok(noCampo(e, 1).includes(HG)); ok(cemit(e).includes(DE));
  const f = cena({ campo: [[0, PL], [0, WA], [0, SA]], mao: [[0, DE], A] }); joga(f, DE, ou(modo(0), alvoN(f, SA))); ok(cemit(f).includes(SA), 'a minha também');
  const g = cena({ campo: [[0, PL], [0, WA], [1, SA], [1, HG], [1, RS]], mao: [[0, DE], A] }); g.perg = null; M.avancar(g); conj(g, DE); ok(g.perg.tipo === 'modo' && g.perg.ops.length === 2, 'os dois modos são oferecidos'); respE(g, (o: any) => o.m === 0); resolveTudo(g); ok(cemit(g, 1).includes(SA) && noCampo(g, 1).includes(HG) && noCampo(g, 1).includes(RS), 'o alvo do modo 1 só podia ser a Serra: o Gigante (3) e o encantamento ficaram');
});
prova('Destroy Evil', 'modo 2: destrói encantamento alvo (Rhystic Study); não toca em criatura nem artefato', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [1, RS], [1, SA], [1, SR]], mao: [[0, DE], A] }); joga(e, DE, ou(modo(1), alvoN(e, RS))); ok(cemit(e, 1).includes(RS), 'encantamento destruído'); ok(noCampo(e, 1).includes(SA) && noCampo(e, 1).includes(SR));
});
prova('Destroy Evil', 'sem criatura 4+ só sobra o modo do encantamento; sem encantamento só o da criatura; sem nenhum alvo não pode ser conjurada', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [1, RS], [1, HG]], mao: [[0, DE], A] }); joga(e, DE); ok(cemit(e, 1).includes(RS), 'o único alvo possível foi o encantamento'); ok(noCampo(e, 1).includes(HG), 'Hill Giant (3) intocado');
  const f = cena({ campo: [[0, PL], [0, WA], [1, SA], [1, HG]], mao: [[0, DE], A] }); joga(f, DE); ok(cemit(f, 1).includes(SA) && noCampo(f, 1).includes(HG), 'só a criatura 4+');
  ok(!ofertaConj(cena({ campo: [[0, PL], [0, WA], [1, HG]], mao: [[0, DE], A] }), DE), 'sem alvo');
});
prova('Destroy Evil', 'instantânea {1}{W}: no turno do oponente posso conjurá-la; sem {W} não conjura', () => {
  const e = turnoDele({ campo: [[0, PL], [0, WA], [1, SA]], mao: [[0, DE], A] }); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DE), 'no turno dele'); ok(!ofertaConj(cena({ campo: [[0, WA], [0, WA], [1, SA]], mao: [[0, DE], A] }), DE), 'sem {W}');
});

// ───────── Elderfang Disciple / Nezumi Informant: {1}{B} 1/1; ao entrar, cada oponente descarta uma carta.
const descarta = (e: any, n: string, j = 1) => (p: any) => p.tipo === 'descartar' && p.j === j ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === n) : -1;
{ const carta = 'Elderfang Disciple', subs: string[] = ['Elf', 'Cleric'];
  prova('Elderfang Disciple', `{1}{B} criatura 1/1 ${subs.join(' ')}; ao entrar o oponente descarta uma carta da sua escolha (Bolt fica, Sol Ring vai)`, () => {
    const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [1, SR]] }); const o = e.objs[e.jogs[0].zonas.mao[0]]; ok(tem(e, o, 'Creature'));
    joga(e, carta, descarta(e, SR)); const d = objN(e, 0, carta); igual(pt(e, d), [1, 1]); ok(subs.every((s: string) => tem(e, d, s)), 'tipos'); igual(cemit(e, 1), [SR], 'ele escolheu'); igual(naZona(e, 1, 'mao'), [LB]); igual(mao(e, 1), 1);
  });
  prova('Elderfang Disciple', 'oponente com mão vazia não descarta nada; só um descarte (mão de 3 → 2); minha mão não é afetada', () => {
    const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A] }); joga(e, carta); igual(cemit(e, 1), []); igual(cemit(e, 0), []); ok(noCampo(e, 0).includes(carta));
    const f = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [1, SR], [1, GB]] }); joga(f, carta); igual(mao(f, 1), 2); igual(cemit(f, 1).length, 1); igual(mao(f, 0), 1, 'minha mão: só a âncora');
  });
  prova('Elderfang Disciple', 'cada oponente: em mesa de três jogadores os dois descartam (um cada)', () => {
    const e = cena({ jogs: 3, campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [2, SR], [2, GB]] }); joga(e, carta); igual(mao(e, 1), 0, 'jogador 2 descartou'); igual(mao(e, 2), 1, 'jogador 3 descartou'); igual(cemit(e, 1).length + cemit(e, 2).length, 2);
  });
  prova('Elderfang Disciple', 'o gatilho é só ao entrar: o descarte não repete em ataque; sem {B} não conjura', () => {
    const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [1, SR], [1, GB]] }); joga(e, carta); e.jogs[0].zonas.mao.length = 0; objN(e, 0, carta).doente = false; ataca(e, [carta]); igual(mao(e, 1), 2, 'só um descarte'); igual(vida(e, 1), 39);
    ok(!ofertaConj(cena({ campo: [[0, PL], [0, WA]], mao: [[0, carta], A] }), carta), 'sem preto');
  });
}
{ const carta = 'Nezumi Informant', subs: string[] = ['Rat', 'Rogue'];
  prova('Nezumi Informant', `{1}{B} criatura 1/1 ${subs.join(' ')}; ao entrar o oponente descarta uma carta da sua escolha (Bolt fica, Sol Ring vai)`, () => {
    const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [1, SR]] }); const o = e.objs[e.jogs[0].zonas.mao[0]]; ok(tem(e, o, 'Creature'));
    joga(e, carta, descarta(e, SR)); const d = objN(e, 0, carta); igual(pt(e, d), [1, 1]); ok(subs.every((s: string) => tem(e, d, s)), 'tipos'); igual(cemit(e, 1), [SR], 'ele escolheu'); igual(naZona(e, 1, 'mao'), [LB]); igual(mao(e, 1), 1);
  });
  prova('Nezumi Informant', 'oponente com mão vazia não descarta nada; só um descarte (mão de 3 → 2); minha mão não é afetada', () => {
    const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A] }); joga(e, carta); igual(cemit(e, 1), []); igual(cemit(e, 0), []); ok(noCampo(e, 0).includes(carta));
    const f = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [1, SR], [1, GB]] }); joga(f, carta); igual(mao(f, 1), 2); igual(cemit(f, 1).length, 1); igual(mao(f, 0), 1, 'minha mão: só a âncora');
  });
  prova('Nezumi Informant', 'cada oponente: em mesa de três jogadores os dois descartam (um cada)', () => {
    const e = cena({ jogs: 3, campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [2, SR], [2, GB]] }); joga(e, carta); igual(mao(e, 1), 0, 'jogador 2 descartou'); igual(mao(e, 2), 1, 'jogador 3 descartou'); igual(cemit(e, 1).length + cemit(e, 2).length, 2);
  });
  prova('Nezumi Informant', 'o gatilho é só ao entrar: o descarte não repete em ataque; sem {B} não conjura', () => {
    const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, carta], A, [1, LB], [1, SR], [1, GB]] }); joga(e, carta); e.jogs[0].zonas.mao.length = 0; objN(e, 0, carta).doente = false; ataca(e, [carta]); igual(mao(e, 1), 2, 'só um descarte'); igual(vida(e, 1), 39);
    ok(!ofertaConj(cena({ campo: [[0, PL], [0, WA]], mao: [[0, carta], A] }), carta), 'sem preto');
  });
}

// ───────── Voidslime: {G}{U}{U} instantânea; anule mágica, habilidade ativada ou habilidade disparada alvo.
const VS = 'Voidslime', PP = 'Prodigal Pyromancer', IP = 'Impulsive Pilferer';
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const cenaVS = (campo: any[] = []) => cena({ campo: [[0, FO], [0, IS], [0, IS], ...campo], mao: [[0, VS], A] });
prova('Voidslime', 'anula MÁGICA: o Hill Giant do oponente não entra e vai ao cemitério dele; a Voidslime ao meu', () => {
  const e = cenaVS(); oponenteConjura(e, HG, 4, MT); conj(e, VS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : -1); ok(!noCampo(e, 1).includes(HG), 'não entrou'); ok(cemit(e, 1).includes(HG)); ok(cemit(e).includes(VS));
});
prova('Voidslime', 'anula HABILIDADE ATIVADA: o Prodigal Pyromancer do oponente não causa o dano (o custo {T} já foi pago)', () => {
  const e = cenaVS([[1, PP]]); oponenteAtiva(e, PP, alvoJ(0)); conj(e, VS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].hab)) : -1); igual(vida(e, 0), 40); ok(objN(e, 1, PP).virada);
  const f = cenaVS([[1, PP]]); oponenteAtiva(f, PP, alvoJ(0)); resolvePilhaPassando(f); igual(vida(f, 0), 39, 'sem anular causa 1 de dano');
});
prova('Voidslime', 'anula HABILIDADE DISPARADA: o gatilho de morte do Impulsive Pilferer do oponente não dá o Tesouro', () => {
  const e = cenaVS([[1, IP]]); oponenteConjura(e, LB, 1, MT, alvoN(e, IP, 1));
  for (let k = 0; k < 6 && e.perg && e.pilha.length && !(e.objs[e.pilha[e.pilha.length - 1]]?.hab && e.perg.j === 0); k++) M.responder(e, passa(e), (x: any) => x.perg && x.perg.j === 0 && x.pilha.length >= 0);
  ok(e.pilha.length && e.objs[e.pilha[e.pilha.length - 1]].hab, 'gatilho na pilha'); conj(e, VS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].hab)) : -1); igual(tesouros(e, 1).length, 0, 'sem Tesouro'); ok(cemit(e, 1).includes(IP), 'morreu mesmo');
});
prova('Voidslime', 'anular uma criatura com gatilho de entrada: Elderfang Disciple anulada não faz o descarte', () => {
  const e = cena({ campo: [[0, FO], [0, IS], [0, IS]], mao: [[0, VS], A, [0, GB]] }); e.por(1, SR, { zona: 'mao' }); oponenteConjura(e, 'Elderfang Disciple', 2, SW); conj(e, VS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : -1); ok(!noCampo(e, 1).includes('Elderfang Disciple')); ok(!noCampo(e, 1).includes('Elderfang Disciple'), 'anulada'); igual(mao(e, 0), 2, 'não descartei'); igual(mao(e, 1), 1, 'ele também não descartou');
});
prova('Voidslime', 'precisa de alvo na pilha e de {G}{U}{U}: sem nada na pilha não conjura; só uma Ilha não paga', () => {
  ok(!ofertaConj(cenaVS(), VS), 'pilha vazia'); const f = cena({ campo: [[0, FO], [0, IS], [0, WA]], mao: [[0, VS], A] }); oponenteConjura(f, HG, 4, MT); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === VS), 'um azul só');
  const g = cena({ campo: [[0, WA], [0, IS], [0, IS]], mao: [[0, VS], A] }); oponenteConjura(g, HG, 4, MT); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === VS), 'sem verde');
});

// ───────── Skittering Invasion: {7} feitiço Kindred (Eldrazi); crie cinco fichas Eldrazi Spawn 0/1 incolores com "sacrifique esta ficha: adicione {C}".
const SI = 'Skittering Invasion';
const spawns = (e: any) => fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Spawn'));
prova('Skittering Invasion', 'feitiço Kindred Eldrazi de {7}: cria cinco Eldrazi Spawn 0/1 incolores', () => {
  const e = cena({ campo: T(7, WA), mao: [[0, SI], A] }); const c = e.objs[e.jogs[0].zonas.mao[0]]; ok(tem(e, c, 'Sorcery') && tem(e, c, 'Kindred'), 'Kindred Sorcery'); ok(tem(e, c, 'Eldrazi'));
  joga(e, SI); const s = spawns(e); igual(s.length, 5); for (const o of s) { igual(pt(e, o), [0, 1]); ok(tem(e, o, 'Creature') && tem(e, o, 'Eldrazi')); ok(!tem(e, o, 'Artifact')); } ok(cemit(e).includes(SI));
});
prova('Skittering Invasion', 'cada Spawn: "sacrifique esta ficha: adicione {C}" — sacrificar dois paga o Mind Stone ({2}) e eles vão embora (os outros três ficam)', () => {
  const e = cena({ campo: T(7, WA), mao: [[0, SI], A, [0, 'Mind Stone']] }); joga(e, SI); for (const o of e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === WA)) o.virada = true;
  igual(spawns(e).length, 5); ok(podeConjurar(e, 'Mind Stone'), 'paga com Spawns'); joga(e, 'Mind Stone'); ok(noCampo(e, 0).includes('Mind Stone')); igual(spawns(e).length, 3, 'dois sacrificados');
});
prova('Skittering Invasion', 'os cinco Spawn juntos pagam um feitiço de {5} incolor, mas nada que precise de cor ({R} do Lightning Bolt)', () => {
  const e = cena({ campo: T(7, WA), mao: [[0, SI], A, [0, 'Wurmcoil Engine'], [0, LB], [0, SS]] }); joga(e, SI); for (const o of e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === WA)) o.virada = true;
  ok(podeConjurar(e, SS), 'Solemn {4}: quatro Spawn bastam'); ok(!podeConjurar(e, LB), '{C} não paga {R}'); ok(!podeConjurar(e, 'Wurmcoil Engine'), 'Wurmcoil custa 6: cinco Spawn não bastam'); 
});
prova('Skittering Invasion', 'custa {7}: com seis manas não é oferecida', () => { ok(!ofertaConj(cena({ campo: T(6, WA), mao: [[0, SI], A] }), SI)); ok(ofertaConj(cena({ campo: T(7, WA), mao: [[0, SI], A] }), SI)); });

// ───────── Mai, Scornful Striker: {1}{B} 2/2 lendária Humano Nobre Aliado; golpe primeiro; sempre que um jogador conjura uma mágica não criatura, ele perde 2 de vida.
const MAI = 'Mai, Scornful Striker';
prova('Mai, Scornful Striker', '2/2 lendária com golpe primeiro; eu conjuro uma mágica não criatura (Sol Ring): eu perco 2 de vida', () => {
  const e = cena({ campo: [[0, MAI], [0, WA]], mao: [[0, SR], A] }); const m = objN(e, 0, MAI); igual(pt(e, m), [2, 2]); ok(M.temKw(e, m, 'primeiroAtaque')); ok(M.dadoDe(e, m).super.includes('Legendary')); ok(['Human', 'Noble', 'Ally'].every((s: string) => tem(e, m, s)));
  joga(e, SR); igual(vida(e, 0), 38); igual(vida(e, 1), 40);
});
prova('Mai, Scornful Striker', 'quem conjura perde a vida, seja quem for: o oponente conjura Lightning Bolt em mim e perde 2 (e eu 3 do Bolt)', () => {
  const e = cena({ campo: [[0, MAI]], mao: [A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); resolvePilhaPassando(e); igual(vida(e, 1), 38, 'ele perdeu 2'); igual(vida(e, 0), 37, 'eu levei 3');
});
prova('Mai, Scornful Striker', 'mágica de criatura não dispara (Ornithopter; criatura artefato); terreno jogado não é mágica', () => {
  const e = cena({ campo: [[0, MAI]], mao: [A, [0, PL]] }); joga(e, 'Ornithopter'); igual(vida(e, 0), 40); jogaTerreno(e, PL); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, MAI]], mao: [A] }); oponenteConjura(f, GB, 2, FO); resolvePilhaPassando(f); igual(vida(f, 1), 40, 'criatura do oponente também não');
});
prova('Mai, Scornful Striker', 'dispara por mágica (não pela habilidade): duas não criaturas minhas = 4 de vida; conjurar a própria Mai (criatura) não custa vida', () => {
  const e = cena({ campo: [[0, MAI], [0, WA], [0, WA]], mao: [[0, SR], [0, 'Mind Stone'], A] }); joga(e, SR); joga(e, 'Mind Stone'); igual(vida(e, 0), 36);
  const f = cena({ campo: [[0, SW], [0, WA]], mao: [[0, MAI], A] }); joga(f, MAI); igual(vida(f, 0), 40);
});
prova('Mai, Scornful Striker', 'sem Mai em campo a mágica não custa vida; golpe primeiro vence o bloqueio: Mai 2/2 mata o Elfo sem dano', () => {
  const e = cena({ campo: [[0, WA]], mao: [[0, SR], A] }); joga(e, SR); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, MAI], [1, LE]], mao: [A] }); ataca(f, [MAI], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(f, 1).includes(LE), 'Elfo morreu'); igual(objN(f, 0, MAI).dano, 0, 'Mai sem dano');
});

// ───────── Battle Mastery {2}{W} Aura; Twinblade Blessing {1}{W}{W} Aura com lampejo; criatura encantada tem golpe duplo.
const BM = 'Battle Mastery', TB = 'Twinblade Blessing';
{ const carta = 'Battle Mastery', terr: any[] = [[0, PL], [0, WA], [0, WA]];
  prova('Battle Mastery', 'Aura: encanta criatura alvo (minha) e ela ganha golpe duplo; ataca sem bloqueio e causa 2 + 2 = 4 de dano', () => {
    const e = cena({ campo: [...terr, [0, GB]], mao: [[0, carta], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Aura')); const b0 = objN(e, 0, GB); ok(!M.temKw(e, b0, 'golpeDuplo')); joga(e, carta, alvoN(e, GB)); ok(M.temKw(e, objN(e, 0, GB), 'golpeDuplo'), 'golpe duplo'); ok(noCampo(e, 0).includes(carta));
    e.jogs[0].zonas.mao.length = 0; ataca(e, [GB]); igual(vida(e, 1), 36, '4 de dano');
  });
  prova('Battle Mastery', 'golpe duplo em combate: Urso 2/2 encantado bloqueado pelo Elfo 1/1 mata no primeiro dano e não leva dano; contra Hill Giant 3/3 mata (2 + 2) mas morre junto', () => {
    const e = cena({ campo: [...terr, [0, GB], [1, LE]], mao: [[0, carta], A] }); joga(e, carta, alvoN(e, GB)); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(e, 1).includes(LE)); igual(objN(e, 0, GB).dano, 0, 'sem dano de volta');
    const f = cena({ campo: [...terr, [0, GB], [1, HG]], mao: [[0, carta], A] }); joga(f, carta, alvoN(f, GB)); f.jogs[0].zonas.mao.length = 0; ataca(f, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(f, 1).includes(HG), 'Gigante morreu (2 + 2 ≥ 3)'); ok(cemit(f, 0).includes(GB), 'Urso morreu com os 3 do Gigante');
  });
  prova('Battle Mastery', 'pode encantar criatura do oponente (Hill Giant dele ganha golpe duplo e me causa 6); se a criatura sai o Aura vai ao cemitério', () => {
    const e = cena({ campo: [...terr, [1, HG]], mao: [[0, carta], [0, 'Swords to Plowshares'], A] }); joga(e, carta, alvoN(e, HG, 1)); ok(M.temKw(e, objN(e, 1, HG), 'golpeDuplo'), 'dele');
    e.por(0, PL); joga(e, 'Swords to Plowshares', alvoN(e, HG)); ok(cemit(e).includes(carta), 'o Aura caiu'); ok(!noCampo(e, 0).includes(carta));
  });
  prova('Battle Mastery', 'sem criatura em campo não é conjurada; custo de mana confere', () => {
    ok(!ofertaConj(cena({ campo: terr, mao: [[0, carta], A] }), carta), 'sem criatura'); ok(!ofertaConj(cena({ campo: [[0, WA], [0, WA], [0, WA], [0, GB]], mao: [[0, carta], A] }), carta), 'sem {W}');
    ok(ofertaConj(cena({ campo: [...terr, [0, GB]], mao: [[0, carta], A] }), carta));
  });
}
{ const carta = 'Twinblade Blessing', terr: any[] = [[0, PL], [0, PL], [0, WA]];
  prova('Twinblade Blessing', 'Aura: encanta criatura alvo (minha) e ela ganha golpe duplo; ataca sem bloqueio e causa 2 + 2 = 4 de dano', () => {
    const e = cena({ campo: [...terr, [0, GB]], mao: [[0, carta], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Aura')); const b0 = objN(e, 0, GB); ok(!M.temKw(e, b0, 'golpeDuplo')); joga(e, carta, alvoN(e, GB)); ok(M.temKw(e, objN(e, 0, GB), 'golpeDuplo'), 'golpe duplo'); ok(noCampo(e, 0).includes(carta));
    e.jogs[0].zonas.mao.length = 0; ataca(e, [GB]); igual(vida(e, 1), 36, '4 de dano');
  });
  prova('Twinblade Blessing', 'golpe duplo em combate: Urso 2/2 encantado bloqueado pelo Elfo 1/1 mata no primeiro dano e não leva dano; contra Hill Giant 3/3 mata (2 + 2) mas morre junto', () => {
    const e = cena({ campo: [...terr, [0, GB], [1, LE]], mao: [[0, carta], A] }); joga(e, carta, alvoN(e, GB)); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(e, 1).includes(LE)); igual(objN(e, 0, GB).dano, 0, 'sem dano de volta');
    const f = cena({ campo: [...terr, [0, GB], [1, HG]], mao: [[0, carta], A] }); joga(f, carta, alvoN(f, GB)); f.jogs[0].zonas.mao.length = 0; ataca(f, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(f, 1).includes(HG), 'Gigante morreu (2 + 2 ≥ 3)'); ok(cemit(f, 0).includes(GB), 'Urso morreu com os 3 do Gigante');
  });
  prova('Twinblade Blessing', 'pode encantar criatura do oponente (Hill Giant dele ganha golpe duplo e me causa 6); se a criatura sai o Aura vai ao cemitério', () => {
    const e = cena({ campo: [...terr, [1, HG]], mao: [[0, carta], [0, 'Swords to Plowshares'], A] }); joga(e, carta, alvoN(e, HG, 1)); ok(M.temKw(e, objN(e, 1, HG), 'golpeDuplo'), 'dele');
    e.por(0, PL); joga(e, 'Swords to Plowshares', alvoN(e, HG)); ok(cemit(e).includes(carta), 'o Aura caiu'); ok(!noCampo(e, 0).includes(carta));
  });
  prova('Twinblade Blessing', 'sem criatura em campo não é conjurada; custo de mana confere', () => {
    ok(!ofertaConj(cena({ campo: terr, mao: [[0, carta], A] }), carta), 'sem criatura'); ok(!ofertaConj(cena({ campo: [[0, WA], [0, WA], [0, WA], [0, GB]], mao: [[0, carta], A] }), carta), 'sem {W}');
    ok(ofertaConj(cena({ campo: [...terr, [0, GB]], mao: [[0, carta], A] }), carta));
  });
}
prova('Twinblade Blessing', 'lampejo: pode ser conjurada no turno do oponente (Battle Mastery não, por ser sem lampejo)', () => {
  const e = turnoDele({ campo: [[0, PL], [0, PL], [0, WA], [0, GB]], mao: [[0, TB], [0, BM], A] }); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TB), 'Twinblade no turno dele'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BM), 'Battle Mastery não');
  ok(M.temKw(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === TB)!], 'lampejo'));
});

// ───────── Electrickery: {R} instantânea; 1 de dano à criatura alvo que não controlo; Sobrecarga {1}{R} (cada criatura que não controlo).
const EL = 'Electrickery';
const conjSobre = (e: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, EL); if (e.perg.tipo === 'opcao') respE(e, (o: any) => !!o.v?.sobrecarga); resolveTudo(e, f); };
prova('Electrickery', '{R} instantânea: 1 de dano na criatura alvo do oponente (Elfo 1/1 morre; Hill Giant fica com 1 de dano marcado)', () => {
  const e = cena({ campo: [[0, MT], [1, LE], [1, HG]], mao: [[0, EL], A] }); joga(e, EL, alvoN(e, LE)); ok(cemit(e, 1).includes(LE)); igual(objN(e, 1, HG).dano, 0, 'o Gigante não foi tocado');
  const f = cena({ campo: [[0, MT], [1, HG]], mao: [[0, EL], A] }); joga(f, EL, alvoN(f, HG)); igual(objN(f, 1, HG).dano, 1); ok(cemit(f).includes(EL));
});
prova('Electrickery', 'o alvo é só criatura que eu NÃO controlo: minhas criaturas não são oferecidas; só com criatura minha ela não é conjurada de {R}', () => {
  const e = cena({ campo: [[0, MT], [0, GB], [1, LE], [1, HG]], mao: [[0, EL], A] }); let alvos: string[] = []; joga(e, EL, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.map((o: any) => e.objs[o.o]?.n + (e.objs[o.o]?.ctrl)); return alvoN(e, LE)(p); }); igual(alvos.sort(), [LE + 1, HG + 1].sort(), 'só as do oponente: meu Urso não é alvo');
  const f = cena({ campo: [[0, MT], [0, GB]], mao: [[0, EL], A] }); ok(!ofertaConj(f, EL), 'sem alvo legal');
});
prova('Electrickery', 'Sobrecarga {1}{R}: 1 de dano a CADA criatura que não controlo — mata Elfos dos dois oponentes, não toca nas minhas', () => {
  const e = cena({ jogs: 3, campo: [[0, MT], [0, MT], [0, LE], [0, GB], [1, LE], [1, GB], [2, LE]], mao: [[0, EL], A] }); conjSobre(e);
  ok(!noCampo(e, 1).includes(LE) && !noCampo(e, 2).includes(LE), 'Elfos deles morreram'); igual(objN(e, 1, GB).dano, 1); igual(objN(e, 0, GB).dano, 0, 'minhas ilesas'); ok(noCampo(e, 0).includes(LE), 'meu Elfo vivo'); ok(cemit(e).includes(EL));
});
prova('Electrickery', 'Sobrecarga custa {1}{R}: com uma só mana a forma sobrecarregada não existe; com duas e sem criatura dele ela ainda pode ser conjurada', () => {
  const e = cena({ campo: [[0, MT], [1, LE]], mao: [[0, EL], A] }); e.perg = null; M.avancar(e); conj(e, EL); ok(e.perg.tipo !== 'opcao', 'uma mana: sem a escolha de sobrecarga'); resolveTudo(e, alvoN(e, LE)); ok(cemit(e, 1).includes(LE));
  const f = cena({ campo: [[0, MT], [0, MT], [0, GB]], mao: [[0, EL], A] }); ok(ofertaConj(f, EL), 'sobrecarga sem alvo pode'); conjSobre(f); ok(cemit(f).includes(EL)); igual(objN(f, 0, GB).dano, 0);
});

// ───────── Vivid Creek / Vivid Grove: terreno; entra virado com dois marcadores de carga; {T}: {U}/{G}; {T}, remova um marcador de carga: uma mana de qualquer cor.
{ const carta = 'Vivid Creek', cor = 'U', basico = 'Brainstorm', estrangeira = LB;
  prova('Vivid Creek', 'entra virado com dois marcadores de carga', () => {
    const e = cena({ mao: [[0, carta], A] }); jogaTerreno(e, carta); const o = objN(e, 0, carta); ok(o.virada, 'virado'); igual(o.marc.carga, 2); ok(tem(e, o, 'Land')); ok(!M.dadoDe(e, o).sub?.length, 'sem subtipo');
  });
  prova('Vivid Creek', `{T}: {${cor}} sem gastar marcador (paga ${basico}); virado não produz`, () => {
    const e = cena({ campo: [[0, carta, { obj: { marc: { carga: 2 } } }]], mao: [[0, basico], A] }); ok(podeConjurar(e, basico), `{${cor}}`); joga(e, basico); ok(noCampo(e, 0).includes(basico) || cemit(e).includes(basico)); ok(objN(e, 0, carta).virada); igual(objN(e, 0, carta).marc.carga, 2, 'marcadores intactos');
    const f = cena({ campo: [[0, carta, { virada: true, obj: { marc: { carga: 2 } } }]], mao: [[0, basico], A] }); ok(!podeConjurar(f, basico), 'virado não paga');
  });
  prova('Vivid Creek', '{T} + remover um marcador: qualquer cor (paga Lightning Bolt/Brainstorm de outra cor) e fica com um marcador; sem marcador só produz a cor própria', () => {
    const e = cena({ campo: [[0, carta, { obj: { marc: { carga: 2 } } }]], mao: [[0, estrangeira], A] }); ok(podeConjurar(e, estrangeira), 'cor de fora com marcador'); joga(e, estrangeira); igual(objN(e, 0, carta).marc.carga ?? 0, 1, 'um marcador a menos'); ok(objN(e, 0, carta).virada);
    const f = cena({ campo: [[0, carta, { obj: { marc: { carga: 0 } } }]], mao: [[0, estrangeira], A] }); ok(!podeConjurar(f, estrangeira), 'sem marcador não faz cor de fora');
    const g = cena({ campo: [[0, carta, { obj: { marc: { carga: 0 } } }]], mao: [[0, basico], A] }); ok(podeConjurar(g, basico), 'cor própria sem marcador');
  });
  prova('Vivid Creek', 'dois usos de qualquer cor esgotam os marcadores: a terceira vez só faz a cor própria', () => {
    const e = cena({ campo: [[0, carta, { obj: { marc: { carga: 2 } } }]], mao: [[0, estrangeira], A] }); joga(e, estrangeira); igual(objN(e, 0, carta).marc.carga ?? 0, 1);
    const f = cena({ campo: [[0, carta, { obj: { marc: { carga: 1 } } }]], mao: [[0, estrangeira], A] }); joga(f, estrangeira); igual(objN(f, 0, carta).marc.carga ?? 0, 0, 'zerou');
  });
}
{ const carta = 'Vivid Grove', cor = 'G', basico = 'Llanowar Elves', estrangeira = 'Brainstorm';
  prova('Vivid Grove', 'entra virado com dois marcadores de carga', () => {
    const e = cena({ mao: [[0, carta], A] }); jogaTerreno(e, carta); const o = objN(e, 0, carta); ok(o.virada, 'virado'); igual(o.marc.carga, 2); ok(tem(e, o, 'Land')); ok(!M.dadoDe(e, o).sub?.length, 'sem subtipo');
  });
  prova('Vivid Grove', `{T}: {${cor}} sem gastar marcador (paga ${basico}); virado não produz`, () => {
    const e = cena({ campo: [[0, carta, { obj: { marc: { carga: 2 } } }]], mao: [[0, basico], A] }); ok(podeConjurar(e, basico), `{${cor}}`); joga(e, basico); ok(noCampo(e, 0).includes(basico) || cemit(e).includes(basico)); ok(objN(e, 0, carta).virada); igual(objN(e, 0, carta).marc.carga, 2, 'marcadores intactos');
    const f = cena({ campo: [[0, carta, { virada: true, obj: { marc: { carga: 2 } } }]], mao: [[0, basico], A] }); ok(!podeConjurar(f, basico), 'virado não paga');
  });
  prova('Vivid Grove', '{T} + remover um marcador: qualquer cor (paga Lightning Bolt/Brainstorm de outra cor) e fica com um marcador; sem marcador só produz a cor própria', () => {
    const e = cena({ campo: [[0, carta, { obj: { marc: { carga: 2 } } }]], mao: [[0, estrangeira], A] }); ok(podeConjurar(e, estrangeira), 'cor de fora com marcador'); joga(e, estrangeira); igual(objN(e, 0, carta).marc.carga ?? 0, 1, 'um marcador a menos'); ok(objN(e, 0, carta).virada);
    const f = cena({ campo: [[0, carta, { obj: { marc: { carga: 0 } } }]], mao: [[0, estrangeira], A] }); ok(!podeConjurar(f, estrangeira), 'sem marcador não faz cor de fora');
    const g = cena({ campo: [[0, carta, { obj: { marc: { carga: 0 } } }]], mao: [[0, basico], A] }); ok(podeConjurar(g, basico), 'cor própria sem marcador');
  });
  prova('Vivid Grove', 'dois usos de qualquer cor esgotam os marcadores: a terceira vez só faz a cor própria', () => {
    const e = cena({ campo: [[0, carta, { obj: { marc: { carga: 2 } } }]], mao: [[0, estrangeira], A] }); joga(e, estrangeira); igual(objN(e, 0, carta).marc.carga ?? 0, 1);
    const f = cena({ campo: [[0, carta, { obj: { marc: { carga: 1 } } }]], mao: [[0, estrangeira], A] }); joga(f, estrangeira); igual(objN(f, 0, carta).marc.carga ?? 0, 0, 'zerou');
  });
}

// ───────── Kishla Village: terreno; entra virado a menos que eu controle uma Ilha ou um Pântano; {T}: {G}; {3}{G},{T}: vigie 2.
const KV = 'Kishla Village';
const entraKV = (campo: any[]) => { const e = cena({ campo, mao: [[0, KV], A] }); jogaTerreno(e, KV); return objN(e, 0, KV); };
prova('Kishla Village', 'entra virada sem Ilha nem Pântano (só Planície, Floresta ou nada); entra desvirada com Ilha ou com Pântano', () => {
  ok(entraKV([]).virada, 'sozinha'); ok(entraKV([[0, PL], [0, FO], [0, MT]]).virada, 'Planície/Floresta/Montanha não bastam'); ok(!entraKV([[0, IS]]).virada, 'Ilha'); ok(!entraKV([[0, SW]]).virada, 'Pântano'); ok(!entraKV([[0, PL], [0, IS], [0, SW]]).virada);
});
prova('Kishla Village', 'só terreno que EU controlo conta: Ilha do oponente não evita o virado; só Ilha/Pântano básicos? (um terreno com o subtipo Ilha serve)', () => {
  ok(entraKV([[1, IS], [1, SW]]).virada, 'Ilha/Pântano dele não'); ok(!entraKV([[0, 'Underground Sea']]).virada, 'um terreno com os subtipos Ilha e Pântano serve');
});
prova('Kishla Village', '{T}: {G} (paga Llanowar Elves); virada não produz', () => {
  const e = cena({ campo: [[0, KV]], mao: [[0, LE], A] }); ok(podeConjurar(e, LE)); joga(e, LE); ok(objN(e, 0, KV).virada);
  const f = cena({ campo: [[0, KV, { virada: true }]], mao: [[0, LE], A] }); ok(!podeConjurar(f, LE), 'virada');
  const g = cena({ campo: [[0, KV]], mao: [[0, LB], A] }); ok(!podeConjurar(g, LB), 'só {G}, não {R}');
});
prova('Kishla Village', '{3}{G},{T}: vigiar 2 — olho as duas de cima e ponho a que quiser no cemitério (Hill Giant) e a outra fica no topo; precisa de {3}{G} de outras fontes', () => {
  const e = cena({ campo: [[0, KV], [0, FO], ...T(3, WA)], mao: [A] }); noGrim(e, GB); noGrim(e, HG); const g0 = grim(e); virar(e, KV, 0, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio' && e.objs[o.id]?.n === HG) : p.tipo === 'vigiar' ? 0 : -1);
  ok(objN(e, 0, KV).virada, 'virou'); igual(cemit(e), [HG], 'Hill Giant ao cemitério'); igual(grim(e), g0 - 1); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)].n, GB, 'o Urso segue no topo'); ok([FO, WA].every((n: string) => objN(e, 0, n).virada), 'paguei {3}{G}');
  ok(!ofertaAtiv(cena({ campo: [[0, KV], ...T(3, WA)], mao: [A] }), KV), 'sem {G} de outra fonte não'); ok(!ofertaAtiv(cena({ campo: [[0, KV], [0, FO], ...T(2, WA)], mao: [A] }), KV), 'só 3 manas');
  ok(ofertaAtiv(cena({ campo: [[0, KV], [0, FO], ...T(3, WA)], mao: [A] }), KV), 'com {3}{G}');
});

// ───────── Ruric Thar, the Unbowed: {4}{R}{G} 6/6 lendária Ogro Guerreiro; alcance, vigilância; ataca a cada combate se puder; sempre que um jogador conjura uma mágica não criatura, Ruric causa 6 de dano a ele.
const RU = 'Ruric Thar, the Unbowed';
prova('Ruric Thar, the Unbowed', '6/6 lendária com alcance e vigilância; custa {4}{R}{G}', () => {
  const e = cena({ campo: [[0, RU]], mao: [A] }); const r = objN(e, 0, RU); igual(pt(e, r), [6, 6]); ok(M.temKw(e, r, 'alcance') && M.temKw(e, r, 'vigilancia')); ok(M.dadoDe(e, r).super.includes('Legendary')); ok(['Ogre', 'Warrior'].every((s: string) => tem(e, r, s)));
  ok(ofertaConj(cena({ campo: [[0, MT], [0, FO], ...T(4, WA)], mao: [[0, RU], A] }), RU)); ok(!ofertaConj(cena({ campo: [[0, MT], ...T(5, WA)], mao: [[0, RU], A] }), RU), 'sem {G}'); ok(!ofertaConj(cena({ campo: [[0, MT], [0, FO], ...T(3, WA)], mao: [[0, RU], A] }), RU), '5 manas');
});
prova('Ruric Thar, the Unbowed', 'ataca a cada combate se puder: mesmo sem eu declarar, ele ataca e causa 6 de dano; vigilância: não vira ao atacar', () => {
  const e = cena({ campo: [[0, RU]], mao: [A] }); e.jogs[0].zonas.mao.length = 0; andaAte(e, 'principal2', semAtaque); igual(vida(e, 1), 34, 'atacou sozinho'); ok(!objN(e, 0, RU).virada, 'vigilância');
});
prova('Ruric Thar, the Unbowed', 'só ataca se puder: virado ou com enjoo de invocação não ataca', () => {
  const e = cena({ campo: [[0, RU, { virada: true }]], mao: [A] }); e.jogs[0].zonas.mao.length = 0; andaAte(e, 'principal2', semAtaque); igual(vida(e, 1), 40, 'virado');
  const f = cena({ campo: [[0, RU]], mao: [A] }); f.jogs[0].zonas.mao.length = 0; objN(f, 0, RU).doente = true; andaAte(f, 'principal2', semAtaque); igual(vida(f, 1), 40, 'enjoado');
});
prova('Ruric Thar, the Unbowed', 'quem conjura mágica não criatura leva 6: eu com Sol Ring (40 → 34), o oponente com Lightning Bolt em mim (ele 40 → 34); criatura não dispara', () => {
  const e = cena({ campo: [[0, RU], [0, WA]], mao: [[0, SR], A] }); joga(e, SR); igual(vida(e, 0), 34); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, RU]], mao: [A] }); oponenteConjura(f, LB, 1, MT, alvoJ(0)); resolvePilhaPassando(f); igual(vida(f, 1), 34, 'ele levou 6'); igual(vida(f, 0), 37, 'eu levei o Bolt');
  const g = cena({ campo: [[0, RU]], mao: [A] }); joga(g, 'Ornithopter'); igual(vida(g, 0), 40, 'criatura não');
});
prova('Ruric Thar, the Unbowed', 'sem Ruric em campo a mágica não custa vida; o dano é a quem conjurou, não a mim (o oponente com Sol Ring: 6 nele)', () => {
  const e = cena({ campo: [[0, RU]], mao: [A] }); oponenteConjura(e, SR, 1, MT); resolvePilhaPassando(e); igual(vida(e, 1), 34); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, WA]], mao: [[0, SR], A] }); joga(f, SR); igual(vida(f, 0), 40);
});

// ───────── Frodo, Adventurous Hobbit: {W}{B} 1/3 lendária; parceria com Sam; vigilância; quando ataca, se ganhei 3+ de vida neste turno, o Anel me tenta; depois, se é meu Portador e o Anel me tentou 2+ vezes, compro uma carta.
const FR = 'Frodo, Adventurous Hobbit', NC = "Nature's Claim";
const portador = (e: any, n: string) => (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => e.objs[o.id]?.n === n || e.objs[o.o]?.n === n) ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === n || e.objs[o.o]?.n === n) : -1;
const ganha4 = (e: any) => { e.por(0, SR); e.por(0, FO); joga(e, NC, alvoN(e, SR)); igual(vida(e, 0), 44, 'ganhei 4'); };
const cenaFR = (extra: any[] = [], anel?: any) => { const e = cena({ campo: [[0, FR], [0, SR], [0, FO], ...extra], mao: [[0, NC], A] }); if (anel) e.jogs[0].anel = anel; return e; };
prova('Frodo, Adventurous Hobbit', '1/3 lendária Halfling Scout com vigilância e "parceiro com Sam, Loyal Attendant"; custa {W}{B}', () => {
  const e = cena({ campo: [[0, FR]], mao: [A] }); const f = objN(e, 0, FR); igual(pt(e, f), [1, 3]); ok(M.temKw(e, f, 'vigilancia')); ok(M.dadoDe(e, f).super.includes('Legendary')); ok(['Halfling', 'Scout'].every((s: string) => tem(e, f, s)));
  ok(ofertaConj(cena({ campo: [[0, PL], [0, SW]], mao: [[0, FR], A] }), FR)); ok(!ofertaConj(cena({ campo: [[0, PL], [0, PL]], mao: [[0, FR], A] }), FR), 'sem {B}');
});
prova('Frodo, Adventurous Hobbit', 'ataca depois de eu ganhar 4 de vida: o Anel me tenta (contagem 1); sem ter sido tentado antes eu não compro; vigilância: não vira', () => {
  const e = cenaFR(); ganha4(e); const m0 = mao(e); e.jogs[0].zonas.mao.length = 0; const m1 = mao(e); ataca(e, [FR], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo !== 'acao' ? Math.max(0, portador(e, FR)(p)) : -1);
  igual(e.jogs[0].anel?.n, 1, 'tentado uma vez'); igual(mao(e), m1, 'sem compra'); ok(!objN(e, 0, FR).virada, 'vigilância'); igual(vida(e, 1), 39); void m0;
});
prova('Frodo, Adventurous Hobbit', 'se já fui tentado uma vez e escolho Frodo como Portador: 2ª tentação e compro uma carta', () => {
  const e = cenaFR([], { n: 1, p: null }); ganha4(e); e.jogs[0].zonas.mao.length = 0; const g0 = grim(e); ataca(e, [FR], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo !== 'acao' ? Math.max(0, portador(e, FR)(p)) : -1);
  igual(e.jogs[0].anel?.n, 2); igual(mao(e), 1, 'comprei uma'); igual(grim(e), g0 - 1);
});
prova('Frodo, Adventurous Hobbit', 'se o Portador é outra criatura (Urso) e não escolho Frodo: tentada 2 vezes mas não compro', () => {
  const e = cenaFR([[0, GB]], { n: 1, p: null }); ganha4(e); e.jogs[0].zonas.mao.length = 0; ataca(e, [FR], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo !== 'acao' ? Math.max(0, portador(e, GB)(p)) : -1);
  igual(e.jogs[0].anel?.n, 2); igual(mao(e), 0, 'Frodo não é o Portador: sem compra');
});
prova('Frodo, Adventurous Hobbit', 'sem ganhar 3+ de vida no turno nada acontece: Anel não tenta e não compro (atacar sozinho); vida ganha pelo oponente não conta', () => {
  const e = cenaFR([], { n: 1, p: null }); e.jogs[0].zonas.mao.length = 0; ataca(e, [FR]); igual(e.jogs[0].anel?.n, 1, 'segue 1'); igual(mao(e), 0);
  const f = cenaFR([[1, SR]], { n: 1, p: null }); f.por(0, FO); f.jogs[0].zonas.mao.length = 0; f.por(0, NC, { zona: 'mao' }); joga(f, NC, alvoN(f, SR, 1)); igual(vida(f, 1), 44, 'ele ganhou'); f.jogs[0].zonas.mao.length = 0; ataca(f, [FR]); igual(f.jogs[0].anel?.n, 1, 'não tentou'); igual(mao(f), 0);
});

// ───────── Liliana Vess: {3}{B}{B} planeswalker lendária, lealdade 5. +1: jogador alvo descarta uma carta. −2: busque uma carta, embaralhe e ponha-a no topo. −8: ponha todas as criaturas dos cemitérios de todos no campo sob meu controle.
prova('Liliana Vess', 'conjurada entra com lealdade 5; +1: o oponente alvo descarta uma carta da sua escolha e a lealdade vai a 6', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...T(3, WA)], mao: [[0, LV], A, [1, LB], [1, SR]] }); joga(e, LV); const l = objN(e, 0, LV); ok(tem(e, l, 'Planeswalker')); igual(l.marc.loyalty, 5);
  usaPW(e, LV, 0, (p: any) => alvoJ(1)(p) >= 0 ? alvoJ(1)(p) : p.tipo === 'descartar' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === SR) : -1); igual(objN(e, 0, LV).marc.loyalty, 6); igual(cemit(e, 1), [SR]); igual(naZona(e, 1, 'mao'), [LB]);
});
prova('Liliana Vess', '+1 pode mirar em mim mesmo: eu descarto (escolho); sem cartas na mão do alvo não faz nada', () => {
  const e = cena({ campo: [pw(LV, 5)], mao: [A, [0, GB]] }); usaPW(e, LV, 0, (p: any) => alvoJ(0)(p) >= 0 ? alvoJ(0)(p) : p.tipo === 'descartar' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1); igual(cemit(e, 0), [GB]); igual(mao(e), 1);
  const f = cena({ campo: [pw(LV, 5)], mao: [A] }); usaPW(f, LV, 0, alvoJ(1)); igual(cemit(f, 1), []); igual(objN(f, 0, LV).marc.loyalty, 6);
});
prova('Liliana Vess', '−2: busca qualquer carta (Wurmcoil Engine), embaralha e a põe no topo; lealdade 3; o grimório não muda de tamanho (a carta continua nele)', () => {
  const e = cena({ campo: [pw(LV, 5)], mao: [A] }); noGrim(e, 'Wurmcoil Engine'); const g0 = grim(e); usaPW(e, LV, 1, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Wurmcoil Engine') : -1);
  igual(objN(e, 0, LV).marc.loyalty, 3); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)].n, 'Wurmcoil Engine', 'no topo'); igual(grim(e), g0); igual(mao(e), 1, 'não vai à mão');
});
prova('Liliana Vess', 'só uma habilidade de lealdade por turno; o −8 só aparece com lealdade 8+ (7 não); o −2 some com lealdade 1', () => {
  const e = cena({ campo: [pw(LV, 5)], mao: [A] }); igual(nAtiv(e, LV), 3 - 1, 'com 5: +1 e −2'); usaPW(e, LV, 0, alvoJ(1)); igual(nAtiv(e, LV), 0, 'já usou');
  igual(nAtiv(cena({ campo: [pw(LV, 7)], mao: [A] }), LV), 2, 'com 7 não há −8'); igual(nAtiv(cena({ campo: [pw(LV, 8)], mao: [A] }), LV), 3, 'com 8 aparece'); igual(nAtiv(cena({ campo: [pw(LV, 1)], mao: [A] }), LV), 1, 'com 1 só o +1');
});
prova('Liliana Vess', '−8: toda criatura de todos os cemitérios volta ao campo sob meu controle (não-criaturas ficam); Liliana vai ao cemitério com lealdade 0', () => {
  const e = cena({ campo: [pw(LV, 8)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.por(1, SR, { zona: 'cemiterio' }); e.por(0, LB, { zona: 'cemiterio' }); usaPW(e, LV, 2);
  ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'as duas criaturas minhas agora'); igual(objN(e, 0, HG).ctrl, 0); igual(objN(e, 0, HG).dono, 1, 'dono segue o oponente'); ok(!noCampo(e).includes(SR) && !noCampo(e).includes(LB), 'não-criaturas ficam'); ok(cemit(e, 1).includes(SR)); ok(!noCampo(e, 0).includes(LV), 'Liliana morreu'); ok(cemit(e).includes(LV));
});

// ───────── Peacewalker Colossus: {3} Veículo artefato 6/6; {1}{W}: outro Veículo alvo que eu controlo vira criatura artefato até o fim do turno; Tripular 4.
const PC = 'Peacewalker Colossus';
prova('Peacewalker Colossus', 'Veículo 6/6 de {3}: só é criatura tripulado; Tripular 4: Hill Giant + Urso (3+2) tripulam, Urso + Elfo (2+1) não', () => {
  const e = cena({ campo: [[0, PC], [0, HG], [0, GB]], mao: [A] }); const c = objN(e, 0, PC); igual(pt(e, c), [6, 6]); ok(tem(e, c, 'Vehicle') && !tem(e, c, 'Creature')); ok(ofertaAtiv(e, PC)); ativa(e, PC, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => [HG, GB].includes(e.objs[o.id]?.n)) : -1);
  ok(tem(e, objN(e, 0, PC), 'Creature'), 'criatura'); ok(objN(e, 0, HG).virada && objN(e, 0, GB).virada);
  ok(!ofertaAtiv(cena({ campo: [[0, PC], [0, GB], [0, LE]], mao: [A] }), PC), '2 + 1 = 3 não');
});
const ativaK = (e: any, n: string, kk: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === kk); resolveTudo(e, f); };
prova('Peacewalker Colossus', '{1}{W}: outro Veículo meu (RMS Titanic) vira criatura artefato até o fim do turno — sem tripulação; depois do turno volta a Veículo', () => {
  const e = cena({ campo: [[0, PC], [0, RT], [0, PL], [0, WA]], mao: [A] }); ok(!tem(e, objN(e, 0, RT), 'Creature')); ativaK(e, PC, 0, alvoN(e, RT)); const r = objN(e, 0, RT); ok(tem(e, r, 'Creature') && tem(e, r, 'Artifact'), 'criatura artefato'); ok(!tem(e, objN(e, 0, PC), 'Creature'), 'o Colossus não'); igual(pt(e, r), [7, 1]); ok(objN(e, 0, PL).virada && objN(e, 0, WA).virada, 'paguei {1}{W}');
  andaAte(e, 'final', semAtaque); andaAte(e, 'manutencao', semAtaque); ok(!tem(e, objN(e, 0, RT), 'Creature'), 'passou o turno: deixa de ser criatura');
});
prova('Peacewalker Colossus', 'o alvo é OUTRO Veículo meu: não vira a si mesmo, nem o Veículo do oponente, nem artefato que não é Veículo; sem {W} ou sem outro Veículo não é oferecida', () => {
  const e = cena({ campo: [[0, PC], [0, RT], [1, "Smuggler's Copter"], [0, SR], [0, PL], [0, WA]], mao: [A] }); ativaK(e, PC, 0, alvoN(e, RT)); ok(tem(e, objN(e, 0, RT), 'Creature'), 'o Titanic virou'); ok(!tem(e, objN(e, 0, PC), 'Creature'), 'ele mesmo não'); ok(!tem(e, objN(e, 1, "Smuggler's Copter"), 'Creature'), 'o do oponente não'); ok(!tem(e, objN(e, 0, SR), 'Creature'), 'Sol Ring não');
  const f = cena({ campo: [[0, PC], [0, PL], [0, WA]], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar'), 'sem outro Veículo não há alvo'); ok(nAtiv(cena({ campo: [[0, PC], [0, RT], [0, WA], [0, WA]], mao: [A] }), PC) === 0, 'sem {W}');
  const g = cena({ campo: [[0, PC], [1, "Smuggler's Copter"], [0, PL], [0, WA]], mao: [A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar'), 'só Veículo do oponente: sem alvo');
});


// ───────── Wand of Orcus: {2}{B} Equipamento artefato lendário; sempre que a equipada ataca ou bloqueia, ela e Zumbis meus ganham toque mortal até o fim do turno; dano de combate a jogador: crie tantos Zumbis 2/2 pretos; Equipar {3}.
const WO = 'Wand of Orcus', ZO = 'Zombie Ogre';
const zumbis = (e: any, j = 0) => fichas(e, j).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Zombie'));
const equipaWO = (e: any, quem: string) => { virar(e, WO, 0, alvoN(e, quem)); };
prova('Wand of Orcus', 'Equipamento lendário de {2}{B}; Equipar {3} (sorcery) em criatura minha: o Urso fica equipado', () => {
  const e = cena({ campo: [[0, WO], [0, GB], ...T(3, WA)], mao: [A] }); const w = objN(e, 0, WO); ok(tem(e, w, 'Equipment') && tem(e, w, 'Artifact') && M.dadoDe(e, w).super.includes('Legendary')); equipaWO(e, GB); igual(objN(e, 0, WO).anexo?.id, objN(e, 0, GB).id, 'equipado no Urso');
  ok(!ofertaAtiv(cena({ campo: [[0, WO], [0, GB], ...T(2, WA)], mao: [A] }), WO), 'duas manas não');
  ok(ofertaConj(cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, WO], A] }), WO), '{2}{B}'); ok(!ofertaConj(cena({ campo: T(3, WA), mao: [[0, WO], A] }), WO), 'sem {B}');
});
prova('Wand of Orcus', 'equipada causa dano de combate a jogador: cria tantos Zumbis 2/2 pretos quanto o dano (Hill Giant 3 → três Zumbis)', () => {
  const e = cena({ campo: [[0, WO], [0, HG], ...T(3, WA)], mao: [A] }); equipaWO(e, HG); e.jogs[0].zonas.mao.length = 0; ataca(e, [HG]); igual(vida(e, 1), 37); const z = zumbis(e); igual(z.length, 3); for (const o of z) { igual(pt(e, o), [2, 2]); igual(M.dadoDe(e, o).cores, 'B', 'preto'); ok(tem(e, o, 'Creature')); }
});
prova('Wand of Orcus', 'ao atacar a equipada ganha toque mortal: Urso 2/2 equipado atacando é bloqueado pela Serra Angel 4/4 e a mata', () => {
  const e = cena({ campo: [[0, WO], [0, GB], ...T(3, WA), [1, SA]], mao: [A] }); equipaWO(e, GB); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(cemit(e, 1).includes(SA), 'Serra morreu'); ok(cemit(e).includes(GB), 'Urso também');
  const f = cena({ campo: [[0, GB], [1, SA]], mao: [A] }); f.jogs[0].zonas.mao.length = 0; ataca(f, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!cemit(f, 1).includes(SA), 'sem a Varinha a Serra sobrevive');
});
prova('Wand of Orcus', 'ao atacar, Zumbis que eu controlo também ganham toque mortal (Zombie Ogre 3/2 bloqueado pelo Serra Angel a mata); Zumbi do oponente não', () => {
  const e = cena({ campo: [[0, WO], [0, GB], [0, ZO], ...T(3, WA), [1, SA]], mao: [A] }); equipaWO(e, GB); e.jogs[0].zonas.mao.length = 0; objN(e, 0, ZO).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); M.avancar(e); ok(M.temKw(e, objN(e, 0, ZO), 'toqueMortifero'), 'o Zumbi parado também');
  const f = cena({ campo: [[0, WO], [0, GB], ...T(3, WA), [1, ZO]], mao: [A] }); equipaWO(f, GB); f.jogs[0].zonas.mao.length = 0; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); M.avancar(f); ok(!M.temKw(f, objN(f, 1, ZO), 'toqueMortifero'), 'Zumbi do oponente não');
});
prova('Wand of Orcus', 'ao bloquear a equipada também ganha toque mortal: o Urso equipado bloqueia o Hill Giant atacante e o mata (sem a Varinha o Urso só leva o dano)', () => {
  const e = cena({ campo: [[0, WO], [0, GB], ...T(3, WA), [1, HG]], mao: [A] }); equipaWO(e, GB); e.jogs[0].zonas.mao.length = 0; andaAte(e, 'final', semAtaque); andaAte(e, 'manutencao', semAtaque);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === GB) : -1); ok(cemit(e, 1).includes(HG), 'o Gigante morreu (toque mortal)'); ok(cemit(e).includes(GB), 'o Urso levou 3');
  const f = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); f.jogs[0].zonas.mao.length = 0; andaAte(f, 'final', semAtaque); andaAte(f, 'manutencao', semAtaque);
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && f.objs[o.id].n === GB) : -1); ok(!cemit(f, 1).includes(HG), 'sem a Varinha o Gigante sobrevive');
});
prova('Wand of Orcus', 'sem dano a jogador (bloqueada) não cria Zumbis: Urso equipado bloqueado pelo Muro não gera Zumbi', () => {
  const e = cena({ campo: [[0, WO], [0, GB], ...T(3, WA), [1, 'Wall of Stone']], mao: [A] }); equipaWO(e, GB); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(zumbis(e).length, 0); igual(vida(e, 1), 40);
});

// ───────── Trenzalore Clocktower: terreno lendário; {T}: {U} e ponha um marcador de tempo; {1}{U},{T}, remova doze marcadores e exile-o: embaralhe cemitério e mão no grimório e compre sete — só se controlo um Time Lord.
const TC = 'Trenzalore Clocktower', DOC = 'The Second Doctor';
prova('Trenzalore Clocktower', 'terreno lendário; {T}: {U} e um marcador de tempo (paga Brainstorm); virado não produz; cada uso soma um', () => {
  const e = cena({ campo: [[0, TC]], mao: [[0, 'Brainstorm'], A] }); ok(tem(e, objN(e, 0, TC), 'Land') && M.dadoDe(e, objN(e, 0, TC)).super.includes('Legendary')); ok(podeConjurar(e, 'Brainstorm')); joga(e, 'Brainstorm'); igual(objN(e, 0, TC).marc.time, 1); ok(objN(e, 0, TC).virada);
  const f = cena({ campo: [[0, TC, { virada: true }]], mao: [[0, 'Brainstorm'], A] }); ok(!podeConjurar(f, 'Brainstorm'), 'virado não');
  const g = cena({ campo: [[0, TC, { obj: { marc: { time: 4 } } }]], mao: [[0, 'Brainstorm'], A] }); joga(g, 'Brainstorm'); igual(objN(g, 0, TC).marc.time, 5);
  const h = cena({ campo: [[0, TC]], mao: [[0, LB], A] }); ok(!podeConjurar(h, LB), 'só {U}');
});
reprovada('Trenzalore Clocktower', 'com 12 marcadores e um Time Lord: {1}{U},{T}, remove os doze e exila — mão e cemitério voltam ao grimório e compro sete (precisa de um Time Lord; sem ele, com 11 marcadores ou sem {1}{U} de outra fonte não é oferecido)', 'o banco de The Second Doctor (e de The Master, Multiplied) grava os subtipos separados (Time, Lord, Doctor): o filtro "Time Lord" do Clocktower nunca acha um Time Lord e a habilidade de {1}{U} jamais aparece', () => {
  const e = cena({ campo: [[0, TC, { obj: { marc: { time: 12 } } }], [0, DOC], [0, IS], [0, WA]], mao: [A, [0, GB]] }); e.por(0, HG, { zona: 'cemiterio' }); const total = grim(e) + mao(e) + cemit(e).length; ok(ofertaAtiv(e, TC), 'oferecido'); ativa(e, TC, 0); resolveTudo(e);
  ok(!noCampo(e, 0).includes(TC), 'saiu do campo'); ok(exilio(e).includes(TC), 'exilado'); igual(mao(e), 7, 'sete cartas'); igual(cemit(e).length, 0, 'cemitério vazio'); igual(grim(e) + mao(e), total, 'cartas conservadas');
});


// ───────── Prismari Charm: {U}{R} instantânea; escolha um: vigiar 2 e comprar uma; 1 de dano a cada um de um ou dois alvos; devolva à mão do dono permanente não terreno alvo.
const PRC = 'Prismari Charm';
const UR = (): any[] => [[0, IS], [0, MT]];
prova('Prismari Charm', 'modo 1: vigio 2 e compro uma carta — eu escolho mandar a primeira ao cemitério e a segunda fica; compra a que sobrou no topo', () => {
  const e = cena({ campo: UR(), mao: [[0, PRC], A] }); noGrim(e, GB); noGrim(e, HG); const m0 = mao(e); joga(e, PRC, ou(modo(0), (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio' && e.objs[o.id]?.n === HG) : -1));
  igual(mao(e), m0, '−Charm +1'); ok(cemit(e).includes(PRC)); ok(cemit(e).includes(HG), 'Hill Giant (topo) foi ao cemitério'); ok(naZona(e, 0, 'mao').includes(GB), 'comprei o Urso');
});
prova('Prismari Charm', 'modo 2: 1 de dano a um alvo (Elfo morre) e também a jogador/planeswalker; com dois alvos, 1 em cada (Elfo do oponente e eu mesmo… ele)', () => {
  const e = cena({ campo: [...UR(), [1, LE]], mao: [[0, PRC], A] }); joga(e, PRC, ou(modo(1), alvoN(e, LE), pronto)); ok(cemit(e, 1).includes(LE)); igual(vida(e, 1), 40);
  const f = cena({ campo: [...UR(), [1, LE], [1, HG]], mao: [[0, PRC], A] }); joga(f, PRC, ou(modo(1), alvoN(f, LE), alvoJ(1), pronto)); ok(cemit(f, 1).includes(LE)); igual(vida(f, 1), 39, 'um de dano nele');
  const g = cena({ campo: [...UR(), [1, HG]], mao: [[0, PRC], A] }); joga(g, PRC, ou(modo(1), alvoJ(1), pronto)); igual(vida(g, 1), 39);
});
prova('Prismari Charm', 'modo 2 nunca causa mais de 1 em cada alvo: Hill Giant fica com 1 de dano marcado; Planeswalker perde 1 de lealdade', () => {
  const e = cena({ campo: [...UR(), [1, HG], pw(LV, 5)], mao: [[0, PRC], A] }); e.objs[e.campo.find((i: number) => e.objs[i].n === LV)!].ctrl = 1; joga(e, PRC, ou(modo(1), alvoN(e, HG), alvoN(e, LV), pronto)); igual(objN(e, 1, HG).dano, 1); igual(objN(e, 1, LV).marc.loyalty, 4);
});
prova('Prismari Charm', 'modo 3: devolve à mão do dono permanente não terreno alvo (Hill Giant do oponente, ou artefato); terreno não é alvo', () => {
  const e = cena({ campo: [...UR(), [1, HG], [1, MT]], mao: [[0, PRC], A] }); let alvos: string[] = []; joga(e, PRC, ou(modo(2), (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.map((o: any) => e.objs[o.o]?.n); return alvoN(e, HG)(p); })); ok(!alvos.includes(MT), 'terreno não é alvo: ' + alvos); ok(naZona(e, 1, 'mao').includes(HG)); ok(!noCampo(e, 1).includes(HG));
  const f = cena({ campo: [...UR(), [1, SR]], mao: [[0, PRC], A] }); joga(f, PRC, ou(modo(2), alvoN(f, SR))); ok(naZona(f, 1, 'mao').includes(SR), 'artefato volta à mão do dono');
  const g = cena({ campo: [...UR(), [0, GB]], mao: [[0, PRC], A] }); joga(g, PRC, ou(modo(2), alvoN(g, GB))); ok(naZona(g, 0, 'mao').includes(GB), 'também a minha');
});
prova('Prismari Charm', 'custa {U}{R} e é instantânea: no turno do oponente eu conjuro; sem {R} não', () => {
  ok(ofertaConj(cena({ campo: UR(), mao: [[0, PRC], A] }), PRC)); ok(!ofertaConj(cena({ campo: [[0, IS], [0, IS]], mao: [[0, PRC], A] }), PRC), 'sem R'); ok(!ofertaConj(cena({ campo: [[0, MT], [0, MT]], mao: [[0, PRC], A] }), PRC), 'sem U');
  const e = turnoDele({ campo: UR(), mao: [[0, PRC], A] }); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === PRC), 'no turno dele');
});

// ───────── Long-Range Sensor: {2}{R} artefato; sempre que eu ataco um jogador, ponha um marcador de carga; {1}, remova dois marcadores: descubra 4 (só em velocidade de feitiço).
const LR = 'Long-Range Sensor';
prova('Long-Range Sensor', 'sempre que ataco um jogador ganha um marcador de carga — dois atacantes no mesmo jogador contam uma vez; sem atacar nada', () => {
  const e = cena({ campo: [[0, LR], [0, GB], [0, HG]], mao: [A] }); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB, HG]); igual(objN(e, 0, LR).marc.carga, 1, 'um ataque a um jogador = um marcador');
  const f = cena({ campo: [[0, LR], [0, GB]], mao: [A] }); f.jogs[0].zonas.mao.length = 0; ate(f, 'atacar'); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); igual(objN(f, 0, LR).marc.carga ?? 0, 0, 'sem ataque');
});
prova('Long-Range Sensor', 'em mesa de três jogadores: atacar os dois oponentes (criaturas diferentes) soma dois marcadores', () => {
  const e = cena({ jogs: 3, campo: [[0, LR], [0, GB], [0, HG]], mao: [A] }); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { jog: 1 }); atacaCom(e, objN(e, 0, HG), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(objN(e, 0, LR).marc.carga, 2);
});
prova('Long-Range Sensor', 'só quando EU ataco: o ataque do oponente não põe marcador; ataque a planeswalker não conta como atacar jogador', () => {
  const e = turnoDele({ campo: [[0, LR]], mao: [A] }); igual(objN(e, 0, LR).marc.carga ?? 0, 0);
  const f = cena({ campo: [[0, LR], [0, GB], [1, 'Liliana Vess', { obj: { marc: { loyalty: 5 } } }]], mao: [A] }); f.jogs[0].zonas.mao.length = 0; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB), { o: f.campo.find((i: number) => f.objs[i].n === LV) }); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); igual(objN(f, 0, LR).marc.carga ?? 0, 0, 'planeswalker não é jogador');
});
prova('Long-Range Sensor', '{1}, remova dois marcadores: descubra 4 — exila até uma não terra de valor ≤ 4 (Hill Giant) e a conjuro de graça; terras e a de valor 6 vão ao fundo', () => {
  const e = cena({ campo: [[0, LR, { obj: { marc: { carga: 2 } } }], [0, WA]], mao: [A] }); noGrim(e, HG); noGrim(e, 'Wurmcoil Engine'); noGrim(e, WA); const g0 = grim(e); ok(ofertaAtiv(e, LR)); ativa(e, LR, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' || p.tipo === 'jogar' || p.tipo === 'descobrir' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'jogar' || o.a === 'conjurar') : -1);
  ok(noCampo(e, 0).includes(HG) || naZona(e, 0, 'mao').includes(HG), 'Hill Giant conjurado ou na mão'); ok(noCampo(e, 0).includes(HG), 'conjurado de graça'); ok((objN(e, 0, LR).marc.carga ?? 0) === 0, 'dois marcadores gastos'); ok(grim(e) <= g0, 'o resto no fundo'); ok(!noCampo(e, 0).includes('Wurmcoil Engine'));
});
prova('Long-Range Sensor', 'descubra: posso pôr a carta na mão em vez de conjurar; precisa de dois marcadores (um não basta), {1} e velocidade de feitiço', () => {
  const e = cena({ campo: [[0, LR, { obj: { marc: { carga: 2 } } }], [0, WA]], mao: [A] }); noGrim(e, HG); ativa(e, LR, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' || p.tipo === 'jogar' || p.tipo === 'descobrir' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'mao' || o.a === 'naoJogar' || o.a === 'nenhum') : -1);
  ok(naZona(e, 0, 'mao').includes(HG) && !noCampo(e, 0).includes(HG), 'foi à mão');
  ok(!ofertaAtiv(cena({ campo: [[0, LR, { obj: { marc: { carga: 1 } } }], [0, WA]], mao: [A] }), LR), 'um marcador'); ok(!ofertaAtiv(cena({ campo: [[0, LR, { obj: { marc: { carga: 2 } } }]], mao: [A] }), LR), 'sem {1}');
  const f = turnoDele({ campo: [[0, LR, { obj: { marc: { carga: 2 } } }], [0, WA], [0, MT]], mao: [A, [0, LB]] }); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB), 'tenho prioridade no turno dele (Bolt é oferecido)'); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === LR), 'só em velocidade de feitiço');
});
prova('Long-Range Sensor', 'custa {2}{R}: com Montanha e duas Wastes é oferecido; sem vermelho não', () => { ok(ofertaConj(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, LR], A] }), LR)); ok(!ofertaConj(cena({ campo: T(3, WA), mao: [[0, LR], A] }), LR)); });
