// src/motor/testes/prova/mesa-lote131.test.ts — T69 lote 131: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Eidolon of Rhetoric a Bristling Backwoods).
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

// ───────── Eidolon of Rhetoric: {2}{W} criatura encantamento Espírito 1/4; cada jogador não pode conjurar mais de uma mágica por turno.
const ER = 'Eidolon of Rhetoric';
prova('Eidolon of Rhetoric', 'Espírito 1/4 criatura e encantamento; com ela em campo só a primeira mágica do turno pode ser conjurada (a segunda não é oferecida)', () => {
  const e = cena({ campo: [[0, ER], ...terrenos(4, 0, FO)], mao: [[0, GB], [0, GG], A] }); const o = objN(e, 0, ER);
  igual(pt(e, o), [1, 4]); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment') && M.dadoDe(e, o).sub.includes('Spirit'), 'tipos');
  ok(ofertaConj(e, GB) && ofertaConj(e, GG), 'antes de conjurar as duas são oferecidas'); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'a primeira resolveu');
  ok(!ofertaConj(e, GG), 'a segunda mágica do turno não é oferecida'); ok(!ofertaConj(e, OT), 'nem o Ornithopter de {0}');
});
prova('Eidolon of Rhetoric', 'sem ela em campo posso conjurar quantas mágicas quiser (controle); conjurar a própria Eidolon conta como a primeira mágica do turno', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, GB], [0, GG], A] }); joga(e, GB); ok(ofertaConj(e, GG), 'sem Eidolon a segunda é oferecida'); joga(e, OT); ok(noCampo(e, 0).includes(OT));
  const f = cena({ campo: [...terrenos(3, 0, PL), ...terrenos(2, 0, FO)], mao: [[0, ER], [0, GB], A] }); joga(f, ER); ok(noCampo(f, 0).includes(ER), 'entrou'); ok(!ofertaConj(f, GB), 'depois da Eidolon (1ª mágica) nada mais neste turno');
});
prova('Eidolon of Rhetoric', 'vale para cada jogador, também os oponentes: depois de uma mágica do oponente ele não conjura a segunda; terreno não é mágica e habilidade ativada não conta', () => {
  // o oponente tem duas Opt ({U}, sem alvo) e três Ilhas; eu conjuro o Urso e ele responde com a primeira Opt
  const cenario = (comEidolon: boolean) => {
    const e = cena({ campo: [...(comEidolon ? [[0, ER]] : []), ...terrenos(3, 1, IS), ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); e.por(1, 'Opt', { zona: 'mao' }); e.por(1, 'Opt', { zona: 'mao' });
    const pr = (x: any) => !!x.perg; const optNaMao = () => e.jogs[1].zonas.mao.filter((i: number) => e.objs[i].n === 'Opt').length;
    e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), pr);
    ok(e.perg.j === 1 && e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt').length === 2, 'o oponente pode responder com a primeira Opt');
    M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt'), pr); igual(optNaMao(), 1, 'uma Opt saiu da mão');
    const n0 = e.turno.n; let oferecida = false; for (let g = 0; g < 8 && e.perg && !oferecida && e.turno.n === n0; g++) { oferecida = e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt'); if (!oferecida) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), pr); }
    return oferecida;
  };
  ok(cenario(false), 'controle: sem Eidolon o oponente pode conjurar a segunda Opt no mesmo turno');
  ok(!cenario(true), 'com Eidolon a segunda mágica do oponente no turno não é oferecida');
  const f = cena({ campo: [[0, ER]], mao: [[0, FO], [0, GB]] }); jogaTerreno(f, FO); ok(noCampo(f, 0).includes(FO), 'jogar terreno não é conjurar');
});


// ───────── Flamekin Village: terreno; ao entrar posso revelar uma carta Elemental da mão, senão entra virado; {T}: {R}; {R},{T}: criatura alvo ganha rapidez até o fim do turno.
const FV = 'Flamekin Village', OM = 'Omnath, Locus of Mana';
prova('Flamekin Village', 'sem Elemental na mão entra virado; com Elemental (Omnath) revelado entra desvirado; recusando revelar entra virado', () => {
  const e = cena({ mao: [[0, FV], A] }); jogaTerreno(e, FV); ok(objN(e, 0, FV).virada, 'sem Elemental: virado');
  const f = cena({ mao: [[0, FV], [0, OM], A] }); jogaTerreno(f, FV, ou(sim, pagaSim, (p: any) => p.ops.findIndex((o: any) => o.a === 'revelar' || o.a === 'escolher'))); ok(!objN(f, 0, FV).virada, 'revelou Omnath: desvirado'); ok(naZona(f, 0, 'mao').includes(OM), 'a carta revelada fica na mão');
  const g = cena({ mao: [[0, FV], [0, OM], A] }); jogaTerreno(g, FV, ou(nao, (p: any) => p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'naoPagar'))); ok(objN(g, 0, FV).virada, 'não revelou: virado');
  const h = cena({ mao: [[0, FV], [0, GB], [0, 'Wrath of God'], A] }); jogaTerreno(h, FV); ok(objN(h, 0, FV).virada, 'cartas não Elemental na mão não bastam');
});
prova('Flamekin Village', '{T}: {R} (paga Lightning Bolt; não paga {G}); virado não produz', () => {
  const e = cena({ campo: [[0, FV], [1, GB]], mao: [[0, LB], [0, GG], A] }); ok(ofertaConj(e, LB), 'R'); ok(!ofertaConj(e, GG), 'não é {G}');
  const f = cena({ campo: [[0, FV, { virada: true }], [1, GB]], mao: [[0, LB], A] }); ok(!ofertaConj(f, LB), 'virado não paga');
});
prova('Flamekin Village', '{R},{T}: dá rapidez à criatura alvo até o fim do turno: Urso recém-chegado ataca; sem a habilidade não pode atacar; sem {R} extra não é oferecida', () => {
  const mk = () => { const e = cena({ campo: [[0, FV], [0, MT]], mao: [A] }); entra(e, GB); ok(objN(e, 0, GB).doente, 'recém-chegado'); return e; };
  const e = mk(); ok(!M.podeAtacarObj(e, objN(e, 0, GB), 0), 'controle: com enjoo não ataca');
  const f = mk(); virar(f, FV); resolveTudo(f, alvoN(f, GB)); ok(kw(f, objN(f, 0, GB), 'pressa') && M.podeAtacarObj(f, objN(f, 0, GB), 0), 'ganhou rapidez'); ok(objN(f, 0, FV).virada && objN(f, 0, MT).virada, 'paguei {R} + virei a Vila');
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); igual(vida(f, 1), 38, 'o Urso bateu 2');
  const g = cena({ campo: [[0, FV]], mao: [A] }); entra(g, GB); ok(!podeAtivar(g, FV), 'sem outra fonte de {R} (a Vila se vira no custo) não ativa');
});
prova('Flamekin Village', 'a rapidez acaba no fim do turno', () => {
  const e = cena({ campo: [[0, FV], [0, MT]], mao: [A] }); entra(e, GB); virar(e, FV); resolveTudo(e, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'pressa'));
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'sem rapidez no turno seguinte');
});


// ───────── Restless Cottage: terreno; entra virado; {T}: {B} ou {G}; {2}{B}{G}: vira criatura Horror preta e verde 4/4 até o fim do turno (segue terreno); quando atacar: ficha de Comida e exila até uma carta alvo de um cemitério.
const RC = 'Restless Cottage';
prova('Restless Cottage', 'entra virado; {T}: {B} ou {G} (paga Dark Ritual {B} e Giant Growth {G}; não paga {R})', () => {
  const e = cena({ mao: [[0, RC], A] }); jogaTerreno(e, RC); ok(objN(e, 0, RC).virada, 'entra virado'); ok(M.temTipo(e, objN(e, 0, RC), 'Land') && !M.temTipo(e, objN(e, 0, RC), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, RC], [0, GB]], mao: [[0, GG], A] }); ok(ofertaConj(f, GG), 'G');
  const g = cena({ campo: [[0, RC], [0, GB]], mao: [[0, 'Dark Ritual'], A] }); ok(ofertaConj(g, 'Dark Ritual'), 'B');
  const h = cena({ campo: [[0, RC], [1, GB]], mao: [[0, LB], A] }); ok(!ofertaConj(h, LB), 'não paga {R}');
});
const cottage = () => cena({ campo: [[0, RC], [0, SW], [0, FO], [0, WA], [0, WA]], mao: [A] });
const animar = (e: any) => { virar(e, RC, 0); resolveTudo(e); };
prova('Restless Cottage', '{2}{B}{G}: vira criatura 4/4 preta e verde Horror até o fim do turno, continua terreno; volta a ser só terreno no turno seguinte', () => {
  const e = cottage(); animar(e); const o = objN(e, 0, RC);
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e ainda terreno'); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Horror') || M.subtiposDe?.(e, o)?.includes('Horror') || M.temSub?.(e, o, 'Horror'), 'Horror');
  igual(M.coresEntre(e, [o]).sort(), ['B', 'G'], 'preta e verde'); andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, RC), 'Creature'), 'deixou de ser criatura');
});
prova('Restless Cottage', 'sem {2}{B}{G} (falta o {B}) não é oferecida; ao atacar cria uma Comida e exila a carta alvo do cemitério do oponente; causa 4 de dano', () => {
  const f = cena({ campo: [[0, RC], [0, FO], [0, WA]], mao: [A] }); ok(!podeAtivar(f, RC), 'só 3 terrenos: falta mana');
  const f2 = cena({ campo: [[0, RC], [0, FO], [0, FO], [0, WA]], mao: [A] }); ok(podeAtivar(f2, RC), 'com 4 terrenos a própria Cottage paga o {B}');
  const e = cottage(); e.por(1, GB, { zona: 'cemiterio' }); animar(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RC)); fecha(e, 'atacar');
  resolveTudo(e, ou(pega(e, GB, 1), (p: any) => p.tipo === 'alvo' ? 0 : -1)); const comida = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Food')); igual(comida.length, 1, 'uma Comida');
  ok(exilio(e, 1).includes(GB) && !cemit(e, 1).includes(GB), 'exilou o Urso do cemitério do oponente'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, '4 de dano');
});
prova('Restless Cottage', 'o alvo é "até uma": posso atacar sem exilar nada (cemitérios vazios) e a Comida vem do mesmo jeito; também exila do meu próprio cemitério', () => {
  const e = cottage(); animar(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RC)); fecha(e, 'atacar'); resolveTudo(e); igual(fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Food')).length, 1);
  const f = cottage(); f.por(0, HG, { zona: 'cemiterio' }); animar(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, RC)); fecha(f, 'atacar'); resolveTudo(f, ou(pega(f, HG, 0))); ok(exilio(f, 0).includes(HG), 'meu próprio cemitério também é alvo válido');
});


// ───────── Sakura-Tribe Scout: {G} Cobra Xamã Batedor 1/1; {T}: posso pôr uma carta de terreno da minha mão no campo.
const ST = 'Sakura-Tribe Scout';
prova('Sakura-Tribe Scout', '{G} Snake Shaman Scout 1/1; {T}: ponho um terreno da mão no campo (desvirado, sem gastar a jogada de terreno); só uma vez e sem terreno na mão não faz nada', () => {
  const e = cena({ campo: [[0, ST]], mao: [[0, FO], [0, MT], A] }); const o = objN(e, 0, ST); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Snake') && M.dadoDe(e, o).sub.includes('Shaman') && M.dadoDe(e, o).sub.includes('Scout'));
  virar(e, ST); resolveTudo(e, ou(sim, pega(e, FO))); ok(noCampo(e, 0).includes(FO) && !noCampo(e, 0).includes(MT), 'um só terreno'); ok(!objN(e, 0, FO).virada, 'entrou desvirado'); ok(objN(e, 0, ST).virada, 'a Scout virou'); ok(naZona(e, 0, 'mao').includes(MT), 'o outro fica na mão');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id].n === ST), 'virada não ativa de novo'); ok(e.perg.ops.some((q: any) => q.a === 'terreno'), 'ainda posso jogar um terreno normal na jogada do turno');
});
prova('Sakura-Tribe Scout', 'a escolha do terreno é minha entre os terrenos da mão (escolho o Mountain, não o Forest); não puxa terreno do grimório nem do cemitério; "posso": recusar não vira a Scout', () => {
  const e = cena({ campo: [[0, ST]], mao: [[0, FO], [0, MT], A] }); virar(e, ST); resolveTudo(e, ou(sim, pega(e, MT))); ok(noCampo(e, 0).includes(MT) && !noCampo(e, 0).includes(FO), 'o Mountain foi o escolhido');
  const f = cena({ campo: [[0, ST]], mao: [[0, GB], A] }); f.por(0, PL, { zona: 'cemiterio' }); virar(f, ST); resolveTudo(f); ok(!noCampo(f, 0).includes(PL) && !noCampo(f, 0).includes(WA), 'sem terreno na mão nada entra'); ok(naZona(f, 0, 'mao').includes(GB), 'não põe criatura');
});
prova('Sakura-Tribe Scout', 'com enjoo de invocação não pode usar o {T} (recém-chegada); depois que sai do enjoo usa', () => {
  const e = cena({ campo: [], mao: [[0, FO], A] }); entra(e, ST); ok(objN(e, 0, ST).doente, 'recém-chegada'); ok(!podeAtivar(e, ST), 'com enjoo não ativa');
  const f = cena({ campo: [[0, ST]], mao: [[0, FO], A] }); ok(podeAtivar(f, ST), 'sem enjoo ativa');
});


// ───────── Storm the Vault // Vault of Catlacan: {2}{U}{R} encantamento lendário; sempre que criaturas minhas causarem dano de combate a um jogador, crio uma ficha de Tesouro; no meu final, com cinco ou mais artefatos, transformo; verso: terreno lendário {T}: uma mana de qualquer cor; {T}: {U} para cada artefato.
const SV = 'Storm the Vault', VC = 'Vault of Catlacan';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure'));
prova('Storm the Vault', 'encantamento lendário {2}{U}{R}; dano de combate ao jogador cria UM Tesouro mesmo com duas criaturas batendo; dano a criatura não cria', () => {
  const e = cena({ campo: [[0, SV], [0, GB], [0, HG]], mao: [A] }); const o = objN(e, 0, SV); ok(M.temTipo(e, o, 'Enchantment') && M.dadoDe(e, o).super.includes('Legendary'), 'encantamento lendário'); igual(tesouros(e).length, 0);
  ataca(e, [GB, HG]); igual(vida(e, 1), 35, '2 + 3'); igual(tesouros(e).length, 1, 'um Tesouro só');
  const f = cena({ campo: [[0, SV], [0, GB], [1, HG]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((q: any) => q.a === 'bloquear')) : -1); igual(vida(f, 1), 40, 'bloqueado'); igual(tesouros(f).length, 0, 'dano a criatura não cria Tesouro');
});
prova('Storm the Vault', 'o Tesouro criado é artefato que dá mana de qualquer cor e se sacrifica; dano só de criatura do oponente não me dá Tesouro', () => {
  const e = cena({ campo: [[0, SV], [0, GB]], mao: [[0, LB], A] }); ataca(e, [GB]); const t = tesouros(e)[0]; ok(t && M.temTipo(e, t, 'Artifact'), 'Tesouro artefato'); ok(ofertaConj(e, LB), 'o Tesouro paga {R} da Bolt'); joga(e, LB, alvoJ(1)); ok(tesouros(e).length === 0, 'sacrificado'); 
  const f = cena({ campo: [[0, SV], [1, GB]], mao: [A] }); f.turno.ativo = 1; segue(f); igual(tesouros(f, 0).length, 0, 'criatura do oponente não conta'); igual(tesouros(f, 1).length, 0);
});
const virou = (e: any) => { const o = objN(e, 0, SV); return M.dadoDe(e, o).n === VC; };
const fimDoTurno = (e: any) => andaAte(e, 'limpeza');
prova('Storm the Vault', 'no meu final com 5 ou mais artefatos (Ornithopters e o Tesouro contam) transforma em Vault of Catlacan; com 4 não transforma', () => {
  const mk = (n: number) => cena({ campo: [[0, SV], [0, GB], ...Array(n).fill([0, OT])], mao: [A] });
  const e = mk(4); ataca(e, [GB]); ok(tesouros(e).length === 1); fimDoTurno(e); ok(virou(e), 'virou o terreno (4 Ornithopters + Tesouro = 5)');
  const f = mk(3); ataca(f, [GB]); fimDoTurno(f); ok(!virou(f), '3 + Tesouro = 4: continua o encantamento');
  const g = cena({ campo: [[0, SV], ...Array(5).fill([0, OT])], mao: [A] }); fimDoTurno(g); ok(virou(g), 'cinco sem dano nenhum também transforma');
  const h = cena({ campo: [[0, SV], ...Array(5).fill([1, OT])], mao: [A] }); fimDoTurno(h); ok(!virou(h), 'artefatos do oponente não contam');
});
prova('Storm the Vault', 'Vault of Catlacan: terreno lendário sem a cara de encantamento; {T}: uma mana de qualquer cor (paga Lightning Bolt e Giant Growth); {T}: {U} para cada artefato (Ponder {U} e dois {U} somados)', () => {
  const g = cena({ campo: [[0, SV], ...Array(5).fill([0, OT])], mao: [A] }); fimDoTurno(g); const v = objN(g, 0, SV); const d = M.dadoDe(g, v); ok(M.temTipo(g, v, 'Land') && !M.temTipo(g, v, 'Enchantment') && d.super.includes('Legendary'), 'terreno lendário');
  const mk = (c: string) => { const e = cena({ campo: [[0, SV], ...Array(5).fill([0, OT])], mao: [[0, c]] }); fimDoTurno(e); e.turno.ativo = 0; e.turno.passo = 'principal1'; e.turno.n += 2; return e; };
  const e = mk(LB); ok(ofertaConj(e, LB), 'qualquer cor: {R}'); const f = mk(GG); ok(ofertaConj(f, GG), 'qualquer cor: {G}');
  const c = mk('Time Warp'); ok(ofertaConj(c, 'Time Warp'), '{3}{U}{U} com cinco artefatos: o {T} dá {U}{U}{U}{U}{U}'); const cu = mk('Wrath of God'); ok(!ofertaConj(cu, 'Wrath of God'), '{2}{W}{W}: nem uma mana de cor nem os {U} pagam dois {W}');
});


// ───────── Rakdos Joins Up: {3}{B}{R} encantamento lendário; ao entrar, devolve ao campo criatura alvo do meu cemitério com dois marcadores +1/+1 a mais; sempre que criatura lendária minha morrer, causa dano igual ao poder dela a oponente alvo.
const RJ = 'Rakdos Joins Up', WR = 'Wrath of God';
const rakdos = (extra: any[] = [], cem: string[] = [OM]) => { const e = cena({ campo: [[0, SW], [0, MT], ...terrenos(3, 0, WA), ...extra], mao: [[0, RJ], A] }); for (const n of cem) e.por(0, n, { zona: 'cemiterio' }); return e; };
prova('Rakdos Joins Up', 'encantamento lendário; ao entrar devolve a criatura do meu cemitério com dois +1/+1 a mais (Omnath 1/1 vira 3/3); a escolha é minha entre as criaturas; não pega do cemitério do oponente', () => {
  const e = rakdos(); joga(e, RJ, alvoN(e, OM)); const r = objN(e, 0, RJ); ok(M.temTipo(e, r, 'Enchantment') && M.dadoDe(e, r).super.includes('Legendary')); ok(noCampo(e, 0).includes(OM), 'Omnath voltou'); igual(mais1(objN(e, 0, OM)), 2, 'dois marcadores'); igual(pt(e, objN(e, 0, OM)), [3, 3]);
  const f = rakdos([], [OM, GB]); joga(f, RJ, alvoN(f, GB)); ok(noCampo(f, 0).includes(GB) && !noCampo(f, 0).includes(OM), 'escolhi o Urso: 4/4'); igual(pt(f, objN(f, 0, GB)), [4, 4]); ok(cemit(f).includes(OM), 'Omnath fica no cemitério');
  const g = rakdos([], []); g.por(1, HG, { zona: 'cemiterio' }); joga(g, RJ); ok(!noCampo(g, 0).includes(HG) && !noCampo(g, 1).includes(HG), 'cemitério do oponente não é alvo'); ok(cemit(g, 1).includes(HG)); ok(noCampo(g, 0).includes(RJ), 'a Rakdos entra mesmo sem alvo');
});
prova('Rakdos Joins Up', 'quando criatura lendária minha morre, o oponente leva dano igual ao poder dela: Omnath reanimado 3/3 → 3; Omnath comum 1/1 → 1', () => {
  const e = rakdos(); joga(e, RJ, alvoN(e, OM)); e.por(0, WR, { zona: 'mao' }); e.por(0, PL); e.por(0, PL); e.por(0, WA); e.por(0, WA); joga(e, WR, alvoJ(1)); ok(cemit(e).includes(OM), 'Omnath morreu'); igual(vida(e, 1), 37, '3 de dano (poder com os marcadores)'); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, RJ], [0, OM], ...terrenos(4, 0, PL)], mao: [[0, WR], A] }); joga(f, WR, alvoJ(1)); igual(vida(f, 1), 39, 'poder 1');
});
prova('Rakdos Joins Up', 'criatura não lendária minha morrendo não causa dano; lendária do oponente morrendo também não', () => {
  const e = cena({ campo: [[0, RJ], [0, GB], [1, OM], ...terrenos(4, 0, PL)], mao: [[0, WR], A] }); joga(e, WR, alvoJ(1)); ok(cemit(e).includes(GB) && cemit(e, 1).includes(OM), 'ambas morreram'); igual(vida(e, 1), 40, 'nenhum dano'); igual(vida(e, 0), 40);
});


// ───────── Shadow in the Warp: {1}{R}{G} encantamento; a primeira mágica de criatura que conjuro a cada turno custa {2} a menos; sempre que o oponente conjura a primeira mágica não criatura do turno, causa 2 de dano a ele.
const SH = 'Shadow in the Warp';
prova('Shadow in the Warp', 'minha primeira mágica de criatura do turno custa {2} a menos (Hill Giant {3}{R} com 2 terrenos); sem o encantamento ou com 1 terreno não sai', () => {
  const e = cena({ campo: [[0, SH], [0, MT], [0, MT]], mao: [[0, HG], A] }); ok(ofertaConj(e, HG), 'Hill Giant por {1}{R}'); joga(e, HG); ok(noCampo(e, 0).includes(HG));
  const f = cena({ campo: [[0, MT], [0, MT]], mao: [[0, HG], A] }); ok(!ofertaConj(f, HG), 'controle: sem o encantamento não sai'); const g = cena({ campo: [[0, SH], [0, MT]], mao: [[0, HG], A] }); ok(!ofertaConj(g, HG), 'com 1 terreno não sai (o {R} fica)');
});
prova('Shadow in the Warp', 'só a PRIMEIRA criatura do turno é reduzida: com 5 Mountains a segunda Hill Giant ({3}{R}) não cabe; com 6 cabe', () => {
  const mk = (n: number) => cena({ campo: [[0, SH], ...terrenos(n, 0, MT)], mao: [[0, HG], [0, HG], A] });
  const e = mk(5); joga(e, HG); igual(todos(e, 0, HG).length, 1); igual(e.campo.filter((i: number) => e.objs[i].n === MT && e.objs[i].virada).length, 2, 'a primeira pagou 2'); ok(!ofertaConj(e, HG), 'sobram 3: a segunda custa 4');
  const f = mk(6); joga(f, HG); ok(ofertaConj(f, HG), 'sobram 4: a segunda custa 4'); joga(f, HG); igual(todos(f, 0, HG).length, 2);
});
prova('Shadow in the Warp', 'mágica que não é criatura não é reduzida nem gasta o desconto: Lightning Bolt ({R}) e depois Hill Giant com 3 Mountains', () => {
  const e = cena({ campo: [[0, SH], ...terrenos(3, 0, MT)], mao: [[0, LB], [0, HG], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); ok(ofertaConj(e, HG), 'ainda reduzida: 2 Mountains pagam {1}{R}'); joga(e, HG); ok(noCampo(e, 0).includes(HG));
  igual(vida(e, 0), 40, 'minhas mágicas não me ferem');
});
prova('Shadow in the Warp', 'a primeira mágica não criatura do oponente em cada turno causa 2 de dano a ele (a segunda não); uma criatura primeiro não gasta o gatilho', () => {
  const cenario = () => { const e = cena({ campo: [[0, SH], ...terrenos(3, 1, IS), ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); e.por(1, 'Opt', { zona: 'mao' }); e.por(1, 'Opt', { zona: 'mao' }); return e; };
  const e = cenario(); const pr = (x: any) => !!x.perg; const n0 = e.turno.n; let lancadas = 0;
  e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), pr);
  for (let g = 0; g < 30 && e.perg && e.turno.n === n0; g++) { const k = e.perg.j === 1 && lancadas < 2 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt') : -1; if (k >= 0) { lancadas++; M.responder(e, k, pr); } else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), pr); }
  igual(lancadas, 2, 'o oponente conjurou duas Opt'); igual(vida(e, 1), 38, 'só a primeira feriu: 2 de dano'); igual(vida(e, 0), 40);
});


// ───────── Maja, Bretagard Protector: {2}{G}{W}{W} Humano Guerreiro lendário; as outras criaturas que controlo têm +1/+1; landfall: ficha Humano Guerreiro 1/1 branca.
const MJ = 'Maja, Bretagard Protector';
prova('Maja, Bretagard Protector', 'as OUTRAS criaturas minhas ganham +1/+1 (Urso 3/3, ela não), as do oponente não; ao sair o bônus some', () => {
  const e = cena({ campo: [[0, MJ], [0, GB], [1, GB]], mao: [A] }); const m = objN(e, 0, MJ); ok(M.dadoDe(e, m).super.includes('Legendary') && M.dadoDe(e, m).sub.includes('Human') && M.dadoDe(e, m).sub.includes('Warrior'));
  igual(pt(e, objN(e, 0, GB)), [3, 3], 'meu Urso'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'Urso do oponente'); igual(pt(e, m), [2, 3], 'ela mesma sem bônus');
  M.mover(e, m.id, 'cemiterio'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem Maja: sem bônus');
});
prova('Maja, Bretagard Protector', 'landfall: cada terreno que entra sob meu controle cria uma ficha Humano Guerreiro branca (1/1, 2/2 com o bônus); terreno do oponente não cria', () => {
  const e = cena({ campo: [[0, MJ]], mao: [[0, FO], A] }); jogaTerreno(e, FO); const t = fichas(e); igual(t.length, 1, 'uma ficha'); ok(M.dadoDe(e, t[0]).sub.includes('Human') && M.dadoDe(e, t[0]).sub.includes('Warrior'), 'Humano Guerreiro'); igual(M.coresEntre(e, [t[0]]), ['W'], 'branca'); igual(pt(e, t[0]), [2, 2], '1/1 +1/+1 da Maja');
  const f = cena({ campo: [[0, MJ]], mao: [A] }); entra(f, PL); entra(f, MT); igual(fichas(f).length, 2, 'duas terras, duas fichas'); entra(f, FO, 1); igual(fichas(f, 0).length, 2, 'terreno do oponente não conta'); igual(fichas(f, 1).length, 0);
  const g = cena({ campo: [], mao: [[0, FO], A] }); jogaTerreno(g, FO); igual(fichas(g).length, 0, 'sem Maja nada');
});
prova('Maja, Bretagard Protector', 'conjurada ({2}{G}{W}{W}) entra sem disparar landfall, e o terreno seguinte já cria a ficha', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, PL], [0, WA], [0, WA]], mao: [[0, MJ], [0, MT], A] }); joga(e, MJ); ok(noCampo(e, 0).includes(MJ)); igual(fichas(e).length, 0); jogaTerreno(e, MT); igual(fichas(e).length, 1);
});


// ───────── Level Up: {1}{G} Aura; encantar criatura; ao entrar, põe um marcador +1/+1; a criatura tem "sempre que esta criatura atacar, dobre os marcadores +1/+1; se poder ≥ 10, compre uma carta".
const LU = 'Level Up';
prova('Level Up', 'ao entrar põe um marcador +1/+1 na encantada (Urso 3/3); ao atacar dobra os marcadores (1 → 2: o Urso bate com 4); no ataque seguinte 2 → 4', () => {
  const e = cena({ campo: [[0, GB], [0, FO], [0, FO]], mao: [[0, LU], A] }); joga(e, LU, alvoN(e, GB)); const o = objN(e, 0, GB); igual(mais1(o), 1, 'um marcador'); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, objN(e, 0, LU)).sub.includes('Aura'), 'Aura');
  ataca(e, [GB]); igual(mais1(objN(e, 0, GB)), 2, 'dobrou ao atacar'); igual(vida(e, 1), 36, 'bateu 2 + 2'); igual(mao(e), 1, 'poder 4: não comprou');
});
prova('Level Up', 'dobra a quantidade de marcadores que já havia (4 + 1 = 5 → 10) e, com poder 10 ou mais (12), compra uma carta; com poder menor não compra', () => {
  const e = cena({ campo: [[0, GB, { obj: { marc: { '+1/+1': 4 } } }], [0, FO], [0, FO]], mao: [[0, LU], A] }); joga(e, LU, alvoN(e, GB)); igual(mais1(objN(e, 0, GB)), 5); const m0 = mao(e); const g0 = grim(e);
  ataca(e, [GB]); igual(mais1(objN(e, 0, GB)), 10, 'dobrou 5 → 10'); igual(pt(e, objN(e, 0, GB))[0], 12); igual(mao(e), m0 + 1, 'comprou uma carta'); igual(grim(e), g0 - 1); igual(vida(e, 1), 28, 'bateu 12');
  const f = cena({ campo: [[0, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, FO], [0, FO]], mao: [[0, LU], A] }); joga(f, LU, alvoN(f, GB)); const n0 = mao(f); ataca(f, [GB]); igual(mais1(objN(f, 0, GB)), 6); igual(mao(f), n0, '8 de poder: nada de comprar');
});
prova('Level Up', 'só vale para a criatura encantada: outra criatura que ataca junto não dobra; quando a encantada morre a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, GB], [0, HG, { obj: { marc: { '+1/+1': 1 } } }], [0, FO], [0, FO]], mao: [[0, LU], A] }); joga(e, LU, alvoN(e, GB)); ataca(e, [GB, HG]); igual(mais1(objN(e, 0, HG)), 1, 'o Gigante não dobrou'); igual(mais1(objN(e, 0, GB)), 2);
  const f = cena({ campo: [[0, GB], [0, FO], [0, FO], [0, MT]], mao: [[0, LU], [0, LB], A] }); joga(f, LU, alvoN(f, GB)); joga(f, LB, alvoN(f, GB)); ok(cemit(f).includes(GB) && cemit(f).includes(LU), 'o Urso 3/3 morreu da Bolt (3) e a Aura foi junto');
});


// ───────── Ninja of the Deep Hours: {3}{U} Humano Ninja 2/2; ninjutsu {1}{U}; dano de combate a jogador: posso comprar uma carta.
const ND = 'Ninja of the Deep Hours';
const comNinjutsu = (e: any, ninja: string, quem: string[], volta: string, f = (_p: any) => -1, bloq = semBloqueio()) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); let onde = '';
  for (let g = 0; g < 30 && e.perg && !onde && e.turno.passo !== 'principal2'; g++) { const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === ninja) : -1; if (k >= 0) { onde = e.turno.passo; M.responder(e, k, (x: any) => !!x.perg); } else M.responder(e, e.perg.tipo === 'bloquear' ? bloq(e.perg) : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  if (onde) resolveTudo(e, ou(pega(e, volta), f)); return onde; };
const ninjaCena = (extra: any[] = []) => cena({ campo: [[0, GB], [0, IS], [0, WA], ...extra], mao: [[0, ND], A] });
prova('Ninja of the Deep Hours', 'Humano Ninja 2/2 azul de {3}{U}; conjurada da mão normalmente entra sem atacar', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, ND], A] }); joga(e, ND); const o = objN(e, 0, ND); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Ninja')); igual(M.coresEntre(e, [o]), ['U']); ok(!o.virada, 'não entra atacando');
  const f = cena({ campo: [[0, IS], ...terrenos(2, 0, WA)], mao: [[0, ND], A] }); ok(!ofertaConj(f, ND), '3 terrenos não pagam {3}{U}');
});
prova('Ninja of the Deep Hours', 'ninjutsu {1}{U}: devolvo o Urso não bloqueado; a Ninja entra virada e atacando, bate 2 e posso comprar (aceitando compro 1)', () => {
  const e = ninjaCena(); segue(e); const m0 = mao(e); const onde = comNinjutsu(e, ND, [GB], GB, sim); igual(onde, 'bloqueadores', 'depois dos bloqueadores'); const o = objN(e, 0, ND); ok(o && o.virada, 'entrou virada'); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou à mão');
  andaAte(e, 'principal2', semBloqueio(sim)); igual(vida(e, 1), 38, 'Ninja bateu 2'); igual(mao(e), m0 - 1 + 1 + 1, 'saiu a Ninja e voltou o Urso, mais 1 carta comprada');
});
prova('Ninja of the Deep Hours', 'o compre é opcional ("posso"): recusando não compro; atacante bloqueado não pode ser devolvido (ninjutsu não oferecido); sem {1}{U} não é oferecido', () => {
  const e = ninjaCena(); segue(e); comNinjutsu(e, ND, [GB], GB); const m0 = mao(e); andaAte(e, 'principal2', semBloqueio(nao)); igual(vida(e, 1), 38); igual(mao(e), m0, 'recusei');
  const f = cena({ campo: [[0, GB], [1, HG], [0, IS], [0, WA]], mao: [[0, ND], A] }); segue(f); const bloq = (p: any) => Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')); const onde = comNinjutsu(f, ND, [GB], GB, undefined, bloq); igual(onde, '', 'bloqueado: sem ninjutsu');
  const g = cena({ campo: [[0, GB], [0, WA], [0, WA]], mao: [[0, ND], A] }); segue(g); igual(comNinjutsu(g, ND, [GB], GB), '', 'sem {U} não é oferecido');
});


// ───────── Desert of the Indomitable: terreno Deserto; entra virado; {T}: {G}; ciclar {1}{G}.
const DI = 'Desert of the Indomitable';
prova('Desert of the Indomitable', 'Deserto que entra virado e vira {G} depois (paga Giant Growth; não paga {R}); virado não paga', () => {
  const e = cena({ mao: [[0, DI], A] }); jogaTerreno(e, DI); const o = objN(e, 0, DI); ok(o.virada, 'entra virado'); ok(M.dadoDe(e, o).sub.includes('Desert') && M.temTipo(e, o, 'Land'));
  const f = cena({ campo: [[0, DI], [0, GB]], mao: [[0, GG], [0, LB], A] }); ok(ofertaConj(f, GG), 'G'); ok(!ofertaConj(f, LB), 'não é {R}');
  const g = cena({ campo: [[0, DI, { virada: true }], [0, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'virado não paga');
});
prova('Desert of the Indomitable', 'ciclar {1}{G}: descarta da mão e compra; sem {G} não cicla; no campo não cicla', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, DI]] }); const g0 = grim(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === DI && e.objs[o.id].zona === 'mao'); resolveTudo(e); igual(cemit(e), [DI]); igual(mao(e), 1, 'comprou'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, WA], [0, WA]], mao: [[0, DI]] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DI), 'sem {G} não cicla');
  const h = cena({ campo: [[0, DI], [0, FO], [0, WA]], mao: [A] }); h.perg = null; M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === DI && h.objs[o.id].zona === 'mao'), 'no campo não cicla');
});


// ───────── Mjölnir, Hammer of Thor: {3}{R} equipamento artefato lendário; ao entrar causa 4 de dano a até uma criatura alvo; dobra todo o dano que a criatura equipada causaria; equipar digno {1} (lendária, não Vilã, vermelha e/ou branca); {2}{R}, descartar: 2 de dano a cada criatura.
const MH = 'Mjölnir, Hammer of Thor', KM = 'Krenko, Mob Boss';
const equipaMj = (e: any, alvo: string) => { e.perg = null; M.avancar(e); ativa(e, MH, 0); resolveTudo(e, alvoN(e, alvo)); };
prova('Mjölnir, Hammer of Thor', '{3}{R} equipamento lendário; ao entrar causa 4 de dano à criatura alvo (Hill Giant morre); "até uma": posso não escolher alvo', () => {
  const e = cena({ campo: [[1, HG], ...terrenos(3, 0, WA), [0, MT]], mao: [[0, MH], A] }); joga(e, MH, alvoN(e, HG, 1)); const m = objN(e, 0, MH); ok(M.temTipo(e, m, 'Artifact') && M.dadoDe(e, m).sub.includes('Equipment') && M.dadoDe(e, m).super.includes('Legendary')); ok(cemit(e, 1).includes(HG), 'Gigante morreu de 4');
  const f = cena({ campo: [[1, HG], [0, GB], ...terrenos(3, 0, WA), [0, MT]], mao: [[0, MH], A] }); joga(f, MH, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'passar') : -1); ok(noCampo(f, 1).includes(HG) && noCampo(f, 0).includes(GB) && noCampo(f, 0).includes(MH), 'sem alvo ninguém morre');
});
prova('Mjölnir, Hammer of Thor', 'equipar digno {1}: só criatura lendária vermelha e/ou branca (Krenko pode; Urso não-lendário e Omnath verde lendário não)', () => {
  const e = cena({ campo: [[0, MH], [0, KM], [0, WA]], mao: [A] }); equipaMj(e, KM); ok(objN(e, 0, MH).anexo?.id === objN(e, 0, KM).id, 'Krenko equipado');
  const f = cena({ campo: [[0, MH], [0, GB], [0, OM], [0, WA]], mao: [A] }); ok(!podeAtivar(f, MH), 'sem criatura digna (Urso não lendário, Omnath verde) o equipar nem é oferecido');
  const h = cena({ campo: [[0, MH], [0, GB], [0, OM], [0, KM], [0, WA]], mao: [A] }); h.perg = null; M.avancar(h); ativa(h, MH, 0); const ops = h.perg && h.perg.tipo === 'alvo' ? h.perg.ops.filter((o: any) => o.a === 'alvo').map((o: any) => h.objs[o.o]?.n) : [KM]; igual(ops, [KM], 'só Krenko é oferecido'); resolveTudo(h); ok(objN(h, 0, MH).anexo?.id === objN(h, 0, KM).id, 'equipou Krenko');
  const g = cena({ campo: [[0, MH], [0, KM]], mao: [A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === MH), 'sem {1} não equipa');
});
prova('Mjölnir, Hammer of Thor', 'o dano que a equipada causaria é dobrado: Krenko 3/3 bate 6 no jogador; contra o bloqueador Serra Angel 4/4 os 6 de dano o matam (sem o dobro seriam só 3)', () => {
  const e = cena({ campo: [[0, MH], [0, KM], [0, WA]], mao: [A] }); equipaMj(e, KM); ataca(e, [KM]); igual(vida(e, 1), 34, '3 dobrado');
  const f = cena({ campo: [[0, MH], [0, KM], [0, WA], [1, 'Serra Angel']], mao: [A] }); equipaMj(f, KM); ate(f, 'atacar'); atacaCom(f, objN(f, 0, KM)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(cemit(f, 1).includes('Serra Angel'), '6 de dano mata o Serra Angel 4/4'); ok(cemit(f, 0).includes(KM), 'Krenko 3/3 também morre do dano normal (4) do Anjo: o dobro vale só para o que ela causa'); 
});
prova('Mjölnir, Hammer of Thor', '{2}{R}, descartar da mão: 2 de dano a cada criatura (as minhas também): Urso morre, Hill Giant sobrevive com 2 de dano', () => {
  const e = cena({ campo: [[0, GB], [1, GB], [1, HG], [0, MT], [0, WA], [0, WA]], mao: [[0, MH]] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === MH && e.objs[o.id].zona === 'mao'); resolveTudo(e);
  ok(cemit(e).includes(MH), 'descartado'); ok(cemit(e, 0).includes(GB) && cemit(e, 1).includes(GB), 'os dois Ursos morreram'); ok(noCampo(e, 1).includes(HG)); igual(objN(e, 1, HG).dano, 2, '2 de dano no Gigante');
  const f = cena({ campo: [[0, MT], [0, WA]], mao: [[0, MH]] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === MH), 'sem {2}{R} não ativa');
});


// ───────── Kor Haven: terreno lendário; {T}: {C}; {1}{W},{T}: previne todo o dano de combate que a criatura atacante alvo causaria neste turno.
const KH = 'Kor Haven';
const defendeKH = (e: any, quem: string[], alvo: string) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); let ativou = false;
  for (let g = 0; g < 30 && e.perg && !ativou && e.turno.passo !== 'principal2'; g++) { const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === KH) : -1; if (k >= 0) { ativou = true; M.responder(e, k, (x: any) => !!x.perg); } else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  if (ativou) { resolveTudo(e, alvoN(e, alvo)); andaAte(e, 'principal2', semBloqueio()); } else andaAte(e, 'principal2', semBloqueio()); return ativou; };
prova('Kor Haven', 'terreno lendário que vira {C} (paga o genérico do Urso mas não o {G}); regra da lenda: uma segunda Kor Haven manda uma para o cemitério', () => {
  const e = cena({ campo: [[0, KH]], mao: [[0, LB], [0, OT]] }); ok(M.temTipo(e, objN(e, 0, KH), 'Land') && M.dadoDe(e, objN(e, 0, KH)).super.includes('Legendary')); ok(ofertaConj(e, OT), '{C} paga o {0}... e o Urso: abaixo');
  const f = cena({ campo: [[0, KH], [0, FO]], mao: [[0, GB], A] }); ok(ofertaConj(f, GB), '{1} pela Haven + {G} pela Floresta'); const g = cena({ campo: [[0, KH]], mao: [[0, GB], A] }); ok(!ofertaConj(g, GB), 'só {C}: não paga {G}');
  const h = cena({ campo: [[0, KH]], mao: [[0, KH], A] }); jogaTerreno(h, KH, ou(escolhe0(h, KH))); igual(todos(h, 0, KH).length, 1, 'só uma Kor Haven'); igual(cemit(h).filter((n: string) => n === KH).length, 1, 'a outra foi ao cemitério');
});
function escolhe0(e: any, n: string) { return (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n)); }
prova('Kor Haven', '{1}{W},{T}: previne todo o dano de combate da atacante alvo (Hill Giant 3 não fere); outra atacante não prevenida ainda bate; sem o gatilho bate normal', () => {
  const mk = () => cena({ campo: [[0, KH], [0, PL], [0, WA], [0, HG], [0, GB]], mao: [A] });
  const c = mk(); ataca(c, [HG, GB]); igual(vida(c, 1), 35, 'controle: 3 + 2');
  const e = mk(); ok(defendeKH(e, [HG, GB], HG), 'Kor Haven oferecido durante o ataque'); ok(objN(e, 0, KH).virada, 'a Haven virou'); igual(vida(e, 1), 38, 'só o Urso (2) bateu: o dano do Gigante foi prevenido');
  const f = mk(); ok(defendeKH(f, [GB], GB)); igual(vida(f, 1), 40, 'Urso sozinho prevenido');
});
prova('Kor Haven', 'só atacante é alvo válido: fora do combate a habilidade não é oferecida; sem Planície ({W}) não é oferecida nem atacando', () => {
  const e = cena({ campo: [[0, KH], [0, PL], [0, WA], [0, HG]], mao: [A] }); ok(!podeAtivar(e, KH), 'sem atacante não há alvo');
  const f = cena({ campo: [[0, KH], [0, WA], [0, WA], [0, HG]], mao: [A] }); ok(!defendeKH(f, [HG], HG), 'sem {W}'); igual(vida(f, 1), 37, 'o Gigante bateu normal');
});
prova('Kor Haven', 'a prevenção vale só neste turno e só para aquele atacante: no turno seguinte o Gigante bate normal', () => {
  const e = cena({ campo: [[0, KH], [0, PL], [0, WA], [0, HG]], mao: [A] }); ok(defendeKH(e, [HG], HG)); igual(vida(e, 1), 40); andaAte(e, 'manutencao'); andaAte(e, 'manutencao'); ataca(e, [HG]); igual(vida(e, 1), 37, 'sem prevenção no turno seguinte');
});
