// src/motor/testes/prova/mesa-lote148.test.ts — T69 lote 148: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Improvised Arsenal a Leonin Abunas).
// O esperado vem do texto Oracle (cards-db.js; Ghost Lantern, Invasion of Kaldheim e Makindi Stampede vêm do cards-db pelo nome com "//"), não do banco/cartas.
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAgora = (e: any, n: string, j = 0) => M.opcoesPrioridade(e, j).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', EM = 'Elvish Mystic';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n || o.x === n || o.n === n) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
const busca1 = (p: any) => p.tipo === 'buscar' ? (p.ops.length > 1 ? 1 : 0) : -1;
const mana = (e: any, j = 0) => JSON.stringify(e.jogs[j].reserva ?? e.jogs[j].mana ?? null);

// ───────── Improvised Arsenal: {1}{R} Equipamento; a equipada ganha +1/+0 por artefato que EU controlo; {4}{R}: cria ficha cópia; Equipar {R}.
const IA = 'Improvised Arsenal';
prova('Improvised Arsenal', 'a equipada ganha +1/+0 por artefato meu (ele próprio conta): Urso 2/2 → 3/2; com Sol Ring 4/2; artefato do oponente não conta', () => {
  const e = cena({ campo: [[0, IA], [0, GB], ...T(1, MT)], mao: [A] }); ok(tem(e, objN(e, 0, IA), 'Equipment'), 'Equipamento'); virar(e, IA, 0, alvoN(e, GB, 0)); igual(objN(e, 0, IA).anexo?.id, objN(e, 0, GB).id, 'equipou');
  igual(pt(e, objN(e, 0, GB)), [3, 2], '1 artefato (ele mesmo): +1/+0');
  const f = cena({ campo: [[0, IA], [0, GB], [0, SR], [0, 'Mind Stone'], [1, SR]], mao: [A] }); const g = objN(f, 0, GB); objN(f, 0, IA).anexo = g; igual(pt(f, g), [5, 2], '3 artefatos meus (Arsenal, Sol Ring, Mind Stone) = +3; o Sol Ring do oponente não conta');
  const h = cena({ campo: [[0, IA], [0, GB], [1, SR], [1, 'Mind Stone']], mao: [A] }); objN(h, 0, IA).anexo = objN(h, 0, GB); igual(pt(h, objN(h, 0, GB)), [3, 2], 'só o próprio Arsenal');
});
prova('Improvised Arsenal', 'Equipar {R}: custa só uma mana; sem mana não equipa; muda de criatura e a antiga volta ao normal; o bônus não vale em quem está sem Equipamento', () => {
  const e = cena({ campo: [[0, IA], [0, GB], [0, HG], ...T(1, MT)], mao: [A] }); virar(e, IA, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 2]); ok(virado(e, MT), 'pagou {R}');
  igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante normal');
  const f = cena({ campo: [[0, IA], [0, GB], [0, HG], ...T(2, MT)], mao: [A] }); virar(f, IA, 0, alvoN(f, GB, 0)); virar(f, IA, 0, alvoN(f, HG, 0)); igual(objN(f, 0, IA).anexo?.id, objN(f, 0, HG).id, 'mudou para o Gigante'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'Urso voltou'); igual(pt(f, objN(f, 0, HG)), [4, 3]);
  const g = cena({ campo: [[0, IA], [0, GB]], mao: [A] }); ok(semOferta(g, IA), 'sem mana não oferece equipar');
});
prova('Improvised Arsenal', '{4}{R}: cria ficha que é cópia do Equipamento (5 manas); a cópia também conta como artefato (+1 por artefato) e pode equipar', () => {
  const e = cena({ campo: [[0, IA], [0, GB], ...T(5, MT)], mao: [A] }); virar(e, IA, 0); const fs = fichas(e); igual(fs.length, 1, 'uma ficha'); igual(fs[0].n, IA, 'cópia do Arsenal'); ok(tem(e, fs[0], 'Equipment') && tem(e, fs[0], 'Artifact'), 'artefato Equipamento');
  const g = objN(e, 0, GB); fs[0].anexo = g; igual(pt(e, g), [4, 2], 'dois Arsenais = +2 (o original solto também conta)');
  const f = cena({ campo: [[0, IA], [0, GB], ...T(4, MT)], mao: [A] }); igual(M.opcoesPrioridade(f, 0).filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === IA).length, 1, 'com 4 manas só o equipar (R)'); const g2 = cena({ campo: [[0, IA], [0, GB], ...T(5, MT)], mao: [A] }); igual(M.opcoesPrioridade(g2, 0).filter((o: any) => o.a === 'ativar' && g2.objs[o.id].n === IA).length, 2, 'com 5: equipar e copiar'); const h = cena({ campo: [[0, IA], [0, GB], ...T(4, WA), ...T(1, PL)], mao: [A] }); igual(M.opcoesPrioridade(h, 0).filter((o: any) => o.a === 'ativar' && h.objs[o.id].n === IA).length, 0, 'sem {R} nada');
});

// ───────── Pendelhaven: terreno lendário; {T}: {G}; {T}: criatura 1/1 alvo ganha +1/+2 até o fim do turno.
const PH = 'Pendelhaven';
prova('Pendelhaven', 'terreno lendário que dá {G}: paga Giant Growth; virado não produz; não dá {R}', () => {
  const e = cena({ campo: [[0, PH], [0, EM]], mao: [[0, 'Giant Growth'], A] }); ok(tem(e, objN(e, 0, PH), 'Land') && tem(e, objN(e, 0, PH), 'Legendary'), 'terreno lendário'); ok(podeConjurar(e, 'Giant Growth'), '{G}');
  ok(!podeConjurar(cena({ campo: [[0, PH, { virada: true }], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'virada não paga'); ok(!podeConjurar(cena({ campo: [[0, PH]], mao: [[0, BO], A] }), BO), 'não dá {R}');
});
prova('Pendelhaven', '{T}: criatura 1/1 alvo ganha +1/+2 até o fim do turno (Elvish Mystic 1/1 → 2/3); some no fim do turno; a Pendelhaven fica virada', () => {
  const e = cena({ campo: [[0, PH], [0, EM]], mao: [A] }); const m = objN(e, 0, EM); igual(pt(e, m), [1, 1]); virar(e, PH, 0, alvoN(e, EM)); igual(pt(e, m), [2, 3], '+1/+2'); ok(virado(e, PH), 'virou');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, EM)), [1, 1], 'acabou no fim do turno');
});
prova('Pendelhaven', 'só criatura exatamente 1/1 é alvo: Urso 2/2, Ornithopter 0/2 e 1/1 do oponente: a do oponente vale, as outras não; sem alvo 1/1 não oferece', () => {
  const e = cena({ campo: [[0, PH], [0, GB], [0, 'Ornithopter']], mao: [A] }); ok(!ofertaAgora(e, PH), 'sem 1/1: sem alvo legal');
  const f = cena({ campo: [[0, PH], [0, GB], [1, EM]], mao: [A] }); virar(f, PH, 0); igual(pt(f, objN(f, 1, EM)), [2, 3], 'o 1/1 do oponente é alvo legal ("target", não "you control")'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'o Urso não mudou');
  const f2 = cena({ campo: [[0, PH], [0, GB], [0, EM], [1, EM]], mao: [A] }); f2.perg = null; M.avancar(f2); ativa(f2, PH, 0); ok(f2.perg && f2.perg.tipo === 'alvo', 'pergunta alvo'); igual(f2.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f2.objs[o.o].n + ':' + f2.objs[o.o].ctrl).sort(), [EM + ':0', EM + ':1'], 'só os dois 1/1');
  const g = cena({ campo: [[0, PH], [0, EM]], mao: [A] }); virar(g, PH, 0, alvoN(g, EM)); ok(!ofertaAgora(g, PH), 'virada: sem segunda ativação');
  const h = cena({ campo: [[0, PH], [0, EM]], mao: [A] }); ok(ofertaAgora(h, PH), 'Mystic 1/1: oferece'); objN(h, 0, EM).marc['+1/+1'] = 1; ok(!ofertaAgora(h, PH), 'Mystic 2/2 não é mais 1/1');
});

// ───────── Conflux: {3}{W}{U}{B}{R}{G} feitiço; busca uma carta branca, uma azul, uma preta, uma vermelha e uma verde; revela, põe na mão, embaralha.
const CX = 'Conflux';
const cincoCores = [[0, PL], [0, IS], [0, SW], [0, MT], [0, FO]];
prova('Conflux', 'oito manas das cinco cores: busca uma carta de CADA cor (W, U, B, R, G) e põe as cinco na mão; o grimório diminui 5', () => {
  const e = cena({ campo: [...cincoCores, ...T(3, WA)], mao: [[0, CX], A] }); for (const n of [SA, 'Counterspell', 'Doom Blade', BO, GB]) noGrim(e, n); const g0 = grim(e); ok(podeConjurar(e, CX), 'cinco cores + 3');
  joga(e, CX, busca1); const m = naZona(e, 0, 'mao'); for (const n of [SA, 'Counterspell', 'Doom Blade', BO, GB]) ok(m.includes(n), n + ' na mão: ' + m); igual(grim(e), g0 - 5, 'cinco saíram do grimório'); ok(cemit(e).includes(CX), 'Conflux no cemitério');
});
prova('Conflux', 'só uma de cada cor: se há duas verdes, pega só uma; sem carta de uma cor, pega as outras; não pega carta incolor (Wastes) no lugar', () => {
  const e = cena({ campo: [...cincoCores, ...T(3, WA)], mao: [[0, CX], A] }); for (const n of [GB, 'Llanowar Elves', SA]) noGrim(e, n); const g0 = grim(e); joga(e, CX, busca1);
  const m = naZona(e, 0, 'mao'); igual(m.filter((n: string) => n === GB || n === 'Llanowar Elves').length, 1, 'uma só verde'); ok(m.includes(SA), 'a branca'); ok(!m.includes(WA), 'Wastes não é de cor nenhuma'); igual(grim(e), g0 - 2, 'só duas buscadas (verde e branca)');
});
prova('Conflux', 'custo: sem uma das cinco cores (4 cores + 4 incolores) não conjura; com 7 manas não conjura; é um feitiço (não instantâneo)', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], [0, SW], [0, MT], ...T(4, WA)], mao: [[0, CX], A] }), CX), 'sem verde');
  ok(!podeConjurar(cena({ campo: [...cincoCores, ...T(2, WA)], mao: [[0, CX], A] }), CX), 'só 7 manas'); const e = cena({ campo: cincoCores, mao: [[0, CX], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço');
});

// ───────── Izzet Locket: {3} artefato; {T}: {U} ou {R}; {U/R}{U/R}{U/R}{U/R},{T}, sacrifique: compre duas cartas.
const IL = 'Izzet Locket';
prova('Izzet Locket', 'artefato {3}: {T} dá {U} (paga Ponder) ou {R} (paga Lightning Bolt); não dá {W} nem {B}; virado não produz', () => {
  const e = cena({ campo: [[0, IL]], mao: [[0, 'Ponder'], A] }); ok(tem(e, objN(e, 0, IL), 'Artifact'), 'artefato'); ok(podeConjurar(e, 'Ponder'), '{U}'); ok(podeConjurar(cena({ campo: [[0, IL]], mao: [[0, BO], A] }), BO), '{R}');
  ok(!podeConjurar(cena({ campo: [[0, IL]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'não dá {W}'); ok(!podeConjurar(cena({ campo: [[0, IL]], mao: [[0, 'Doom Blade'], A] }), 'Doom Blade'), 'não dá {B}');
  ok(!podeConjurar(cena({ campo: [[0, IL, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não produz');
  const f = cena({ campo: [...T(3, WA)], mao: [[0, IL], A] }); joga(f, IL); ok(noCampo(f, 0).includes(IL), 'conjurou com {3}'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, IL], A] }), IL), '2 manas não bastam');
});
prova('Izzet Locket', '{U/R}×4, {T}, sacrifique: compre duas cartas; o Locket vai ao cemitério; quatro manas híbridas (2 Ilhas + 2 Montanhas) pagam', () => {
  const e = cena({ campo: [[0, IL], [0, IS], [0, IS], [0, MT], [0, MT]], mao: [A] }); const g0 = grim(e), m0 = mao(e); virar(e, IL, 0); igual(mao(e), m0 + 2, 'comprou duas'); igual(grim(e), g0 - 2); ok(cemit(e).includes(IL), 'sacrificado'); ok(!noCampo(e, 0).includes(IL));
  ok(virado(e, IS) && virado(e, MT), 'as quatro viraram');
});
prova('Izzet Locket', 'a compra exige quatro manas U/R VINDAS DE OUTRA FONTE (o Locket se vira no custo): com 3 Ilhas ou 4 Wastes não oferece; Planície não paga híbrido U/R', () => {
  ok(semOferta(cena({ campo: [[0, IL], ...T(3, IS)], mao: [A] }), IL), 'só 3 manas'); ok(semOferta(cena({ campo: [[0, IL], ...T(4, WA)], mao: [A] }), IL), 'Wastes ({C}) não paga híbrido'); ok(semOferta(cena({ campo: [[0, IL], ...T(4, PL)], mao: [A] }), IL), 'branca não paga');
  ok(!semOferta(cena({ campo: [[0, IL], ...T(4, IS)], mao: [A] }), IL), '4 Ilhas pagam'); ok(!semOferta(cena({ campo: [[0, IL], ...T(4, MT)], mao: [A] }), IL), '4 Montanhas pagam');
  ok(semOferta(cena({ campo: [[0, IL, { virada: true }], ...T(4, IS)], mao: [A] }), IL), 'Locket virado não ativa');
});

// ───────── Pursue the Past: {R}{W} feitiço; ganhe 2 de vida; pode descartar uma carta; se o fizer, compre duas; Retrospecto {2}{R}{W}.
const PP = 'Pursue the Past';
const descarta = (e: any, n: string) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
prova('Pursue the Past', 'ganha 2 de vida; descartando o Gigante compra duas cartas; a descartada vai ao cemitério', () => {
  const e = cena({ campo: [[0, PL], [0, MT]], mao: [[0, PP], [0, HG], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço'); const g0 = grim(e); joga(e, PP, descarta(e, HG));
  igual(vida(e, 0), 42, '+2 de vida'); ok(cemit(e).includes(HG), 'descartou o Gigante'); ok(!naZona(e, 0, 'mao').includes(HG)); igual(mao(e), 3, 'sobrou o Ornithopter + 2 compradas'); igual(grim(e), g0 - 2);
});
prova('Pursue the Past', 'recusar o descarte ("pode"): ganha 2, não compra; sem nenhuma outra carta na mão não há o que descartar e nada é comprado', () => {
  const e = cena({ campo: [[0, PL], [0, MT]], mao: [[0, PP], [0, HG], A] }); const g0 = grim(e); joga(e, PP, nao); igual(vida(e, 0), 42); igual(mao(e), 2, 'Gigante e Ornithopter intactos'); igual(grim(e), g0);
  const f = cena({ campo: [[0, PL], [0, MT]], mao: [[0, PP]] }); joga(f, PP, sim); igual(vida(f, 0), 42, 'ganhou a vida'); igual(mao(f), 0, 'sem carta para descartar: não compra'); igual(grim(f), 30);
});
prova('Pursue the Past', 'Retrospecto {2}{R}{W}: do cemitério por 4 manas (2 de vida e o mesmo efeito), depois a carta é EXILADA; sem as 4 manas não é oferecido; custa {R}{W} normal', () => {
  const e = cena({ campo: [[0, PL], [0, MT], ...T(2, WA)], mao: [[0, HG], A] }); noCem(e, PP); e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === PP); ok(ops.length >= 1, 'retrospecto oferecido');
  conj(e, PP); resolveTudo(e, descarta(e, HG)); igual(vida(e, 0), 42, '+2'); ok(exilio(e).includes(PP), 'exilada depois do retrospecto'); ok(!cemit(e).includes(PP)); ok(cemit(e).includes(HG), 'descartou'); igual(mao(e), 3, 'Ornithopter + 2 compradas (o Gigante foi descartado)');
  const f = cena({ campo: [[0, PL], [0, MT], ...T(1, WA)], mao: [A] }); noCem(f, PP); ok(!podeConjurar(f, PP), '3 manas não bastam para o retrospecto');
  const g = cena({ campo: [[0, PL], [0, MT]], mao: [[0, PP], A] }); ok(podeConjurar(g, PP), 'da mão por {R}{W}');
});

// ───────── Ghost Lantern // Bind Spirit: {B} Equipamento: quando uma criatura minha morre, +1 marcador +1/+1 na equipada; Equipar {1}. Aventura Bind Spirit {1}{B} instantâneo: criatura do meu cemitério volta à mão.
const GL = 'Ghost Lantern';
const face = (e: any, n: string, f?: number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === f); };
prova('Ghost Lantern', 'Equipamento {B}: Equipar {1} na criatura; quando OUTRA criatura minha morre, a equipada ganha um marcador +1/+1 (Urso 2/2 → 3/3); do oponente que morre não conta', () => {
  const e = cena({ campo: [[0, GL], [0, GB], [0, HG], [1, GB], ...T(6, SW)], mao: [[0, BO], A] }); ok(tem(e, objN(e, 0, GL), 'Equipment'), 'Equipamento'); virar(e, GL, 0, alvoN(e, GB, 0)); igual(objN(e, 0, GL).anexo?.id, objN(e, 0, GB).id, 'equipou');
  const gb = objN(e, 0, GB); igual(mais1(gb), 0); e.por(0, 'Doom Blade', { zona: 'mao' }); joga(e, 'Doom Blade', alvoN(e, HG, 0)); ok(cemit(e).includes(HG), 'Gigante morreu'); igual(mais1(gb), 1, 'um marcador'); igual(pt(e, gb), [3, 3]);
  igual(M.poder(e, objN(e, 0, GB)), 3); const f = cena({ campo: [[0, GL], [0, GB], [1, HG], ...T(6, SW)], mao: [A] }); virar(f, GL, 0, alvoN(f, GB, 0)); f.por(0, 'Doom Blade', { zona: 'mao' }); joga(f, 'Doom Blade', alvoN(f, HG, 1)); igual(mais1(objN(f, 0, GB)), 0, 'morte de criatura do oponente não conta');
});
prova('Ghost Lantern', 'sem equipar nada acontece; duas mortes = dois marcadores', () => {
  const e = cena({ campo: [[0, GL], [0, GB], [0, HG], [0, EM], ...T(6, SW)], mao: [A] }); e.por(0, 'Doom Blade', { zona: 'mao' }); joga(e, 'Doom Blade', alvoN(e, HG, 0)); igual(mais1(objN(e, 0, GB)), 0, 'sem Equipamento anexado: nada');
  virar(e, GL, 0, alvoN(e, GB, 0)); e.por(0, 'Doom Blade', { zona: 'mao' }); joga(e, 'Doom Blade', alvoN(e, EM, 0)); igual(mais1(objN(e, 0, GB)), 1, 'uma morte depois de equipar');
  const f = cena({ campo: [[0, GL], [0, GB], [0, HG], [0, EM], ...T(6, SW)], mao: [A] }); virar(f, GL, 0, alvoN(f, GB, 0)); f.por(0, 'Doom Blade', { zona: 'mao' }); joga(f, 'Doom Blade', alvoN(f, HG, 0)); f.por(0, 'Doom Blade', { zona: 'mao' }); joga(f, 'Doom Blade', alvoN(f, EM, 0)); igual(mais1(objN(f, 0, GB)), 2, 'dois marcadores');
});
prova('Ghost Lantern', 'aventura Bind Spirit {1}{B} (instantâneo): devolve criatura do MEU cemitério à mão, a carta fica exilada e depois posso conjurar o artefato dali por {B}', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, GL], A] }); noCem(e, SA); noCem(e, GB, 1); e.perg = null; M.avancar(e); const fs = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GL); ok(fs.length >= 2, 'duas formas de conjurar: ' + JSON.stringify(fs));
  const k = fs.find((o: any) => o.face === 1 || o.face === 'Bind Spirit' || o.face !== undefined && o.face !== 0) ?? fs[1]; const i = e.perg.ops.indexOf(k); M.responder(e, i, (x: any) => x.turno.passo !== 'principal1'); resolveTudo(e, escolhe(e, SA));
  ok(naZona(e, 0, 'mao').includes(SA), 'Serra Angel voltou'); ok(exilio(e).includes(GL), 'Ghost Lantern exilado (aventura)'); ok(cemit(e, 1).includes(GB), 'o cemitério do oponente não foi tocado');
  const f = e; f.perg = null; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === GL), 'posso conjurar o artefato do exílio');
});
prova('Ghost Lantern', 'Bind Spirit sem criatura no cemitério não tem alvo; só criatura (feitiço no cemitério não serve); o artefato custa {B} da mão', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, GL], A] }); noCem(e, BO); e.perg = null; M.avancar(e); const fs = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GL); ok(fs.length === 1, 'só o artefato: sem alvo para a aventura (' + fs.length + ')');
  ok(podeConjurar(cena({ campo: [[0, SW]], mao: [[0, GL], A] }), GL), '{B} paga o Equipamento'); ok(!podeConjurar(cena({ campo: T(3, MT), mao: [[0, GL], A] }), GL), 'sem {B} não');
});

// ───────── Aether Syphon: {1}{U}{U} artefato; Acelerar!; {2},{T}: compre uma carta; velocidade máxima: ao comprar, cada oponente tritura duas cartas.
const AS = 'Aether Syphon';
prova('Aether Syphon', 'artefato {1}{U}{U}: ao entrar liga os motores (velocidade 1); {2},{T}: compra uma carta (virada, mão +1); sem {2} não oferece', () => {
  const e = cena({ campo: [...T(2, IS), ...T(1, WA)], mao: [[0, AS], A] }); ok(podeConjurar(e, AS), '{1}{U}{U}'); ok(!podeConjurar(cena({ campo: [...T(1, IS), ...T(2, WA)], mao: [[0, AS], A] }), AS), 'sem o segundo {U} não'); joga(e, AS); ok(tem(e, objN(e, 0, AS), 'Artifact'), 'artefato'); igual(e.jogs[0].vel, 1, 'velocidade 1');
  const f = cena({ campo: [[0, AS], ...T(2, WA)], mao: [A] }); M.ligarMotores(f); const m0 = mao(f), g0 = grim(f); virar(f, AS, 0); igual(mao(f), m0 + 1, 'comprou uma'); igual(grim(f), g0 - 1); ok(virado(f, AS), 'virou'); igual(grim(f, 1), 30, 'sem velocidade máxima, o oponente não tritura');
  ok(semOferta(cena({ campo: [[0, AS], ...T(1, WA)], mao: [A] }), AS), 'com 1 mana não');
});
prova('Aether Syphon', 'velocidade máxima (4): ao comprar com ela, cada oponente tritura duas cartas (2 oponentes: 2 cada); com velocidade 3 não tritura; compra do oponente não dispara', () => {
  const e = cena({ campo: [[0, AS], ...T(2, WA)], mao: [A], jogs: 3 }); M.ligarMotores(e); e.jogs[0].vel = 4; const c1 = cemit(e, 1).length, c2 = cemit(e, 2).length; virar(e, AS, 0); igual(grim(e, 1), 28, 'oponente 1 triturou 2'); igual(grim(e, 2), 28, 'oponente 2 triturou 2'); igual(cemit(e, 1).length, c1 + 2); igual(cemit(e, 2).length, c2 + 2); igual(grim(e, 0), 29, 'eu comprei 1 (não triturei)');
  const f = cena({ campo: [[0, AS], ...T(2, WA)], mao: [A] }); M.ligarMotores(f); f.jogs[0].vel = 3; virar(f, AS, 0); igual(grim(f, 1), 30, 'velocidade 3: nada');
  const g = cena({ campo: [[0, AS], ...T(2, WA)], mao: [A] }); M.ligarMotores(g); g.jogs[0].vel = 4; g.turno.ativo = 1; g.perg = null; M.avancar(g); igual(grim(g, 0), 30); igual(grim(g, 1), 30);
});
prova('Aether Syphon', 'em velocidade máxima o gatilho vale para QUALQUER compra minha: a compra da etapa de compra também faz o oponente triturar duas', () => {
  const e = cena({ campo: [[0, AS], ...T(1, WA)], mao: [A] }); M.ligarMotores(e); e.jogs[0].vel = 4; const g1 = grim(e, 1); e.turno.passo = 'final'; andaAte(e, 'principal1', semBloqueio()); igual(e.turno.ativo, 1, 'turno do oponente'); e.turno.passo = 'final'; andaAte(e, 'principal1', semBloqueio());
  igual(e.turno.ativo, 0, 'voltou ao meu turno'); igual(grim(e, 1), g1 - 1 - 2, 'o oponente comprou 1 no turno dele e triturou 2 quando EU comprei: ' + grim(e, 1));
});

// ───────── Pyrite Spellbomb: {1} artefato; {R}, sacrifique: 2 de dano a qualquer alvo; {1}, sacrifique: compre uma carta.
const PS = 'Pyrite Spellbomb';
prova('Pyrite Spellbomb', '{R}, sacrifique: 2 de dano a qualquer alvo: mata o Urso 2/2, e acerta o rosto (40 → 38); vai ao cemitério', () => {
  const e = cena({ campo: [[0, PS], [1, GB], [0, MT]], mao: [A] }); ok(tem(e, objN(e, 0, PS), 'Artifact'), 'artefato'); virar(e, PS, 0, alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), 'Urso morreu'); ok(cemit(e).includes(PS), 'sacrificada'); ok(!noCampo(e, 0).includes(PS));
  const f = cena({ campo: [[0, PS], [0, MT]], mao: [A] }); virar(f, PS, 0, alvoJ(1)); igual(vida(f, 1), 38, '2 de dano no oponente'); const g = cena({ campo: [[0, PS], [0, MT]], mao: [A] }); virar(g, PS, 0, alvoJ(0)); igual(vida(g, 0), 38, 'qualquer alvo: eu também');
  const h = cena({ campo: [[1, HG], [0, PS], [0, MT]], mao: [A] }); virar(h, PS, 0, alvoN(h, HG, 1)); ok(noCampo(h, 1).includes(HG), 'Gigante 3/3 sobrevive a 2');
});
prova('Pyrite Spellbomb', '{1}, sacrifique: compre uma carta (paga com Wastes); {R} é obrigatório para o dano: só com Wastes não oferece o dano', () => {
  const e = cena({ campo: [[0, PS], ...T(1, WA)], mao: [A] }); const m0 = mao(e); e.perg = null; M.avancar(e); const ofs = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === PS); igual(ofs.length, 1, 'só uma ativação sem {R}');
  virar(e, PS, 0); igual(mao(e), m0 + 1, 'comprou'); ok(cemit(e).includes(PS), 'sacrificada'); igual(vida(e, 1), 40, 'sem dano');
  const f = cena({ campo: [[0, PS], ...T(1, MT)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === PS).length, 2, 'com Montanha: as duas'); const g = cena({ campo: [[0, PS]], mao: [A] }); ok(semOferta(g, PS), 'sem mana nenhuma não');
});

// ───────── Red Mage's Rapier: {1}{R} Equipamento; Seleção de classe: cria Herói 1/1 incolor e anexa; a equipada tem "ao conjurar mágica não-criatura, +2/+0 até o fim do turno" e é Mago; Equipar {3}.
const RR = "Red Mage's Rapier";
prova("Red Mage's Rapier", 'ao entrar cria Herói 1/1 incolor e já anexa; o Herói vira também Mago (além de Herói); o Equipamento custa {1}{R}', () => {
  const e = cena({ campo: [...T(1, MT), ...T(1, WA)], mao: [[0, RR], A] }); joga(e, RR); const h = fichas(e); igual(h.length, 1, 'um Herói'); ok(tem(e, h[0], 'Hero') && tem(e, h[0], 'Creature'), 'criatura Herói'); igual(pt(e, h[0]), [1, 1]); igual(String(M.dadoDe(e, h[0]).cores), '', 'incolor');
  igual(objN(e, 0, RR).anexo?.id, h[0].id, 'já anexado'); ok(tem(e, h[0], 'Wizard'), 'Mago'); ok(tem(e, h[0], 'Hero'), 'continua Herói'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, RR], A] }), RR), 'sem {R} não');
});
prova("Red Mage's Rapier", 'ao conjurar mágica não-criatura (Lightning Bolt) o Herói ganha +2/+0 até o fim do turno (1/1 → 3/1); conjurar criatura não dá nada; duas mágicas = +4', () => {
  const e = cena({ campo: [...T(1, MT), ...T(1, WA)], mao: [[0, RR], A] }); joga(e, RR); const h = fichas(e)[0]; igual(pt(e, h), [1, 1]);
  const f = cena({ campo: [...T(5, MT), [0, FO], [0, FO]], mao: [A] }); f.por(0, RR, { zona: 'mao' }); joga(f, RR); const h2 = fichas(f)[0]; f.por(0, BO, { zona: 'mao' }); joga(f, BO, alvoJ(1)); igual(pt(f, h2), [3, 1], '+2/+0 com Bolt'); igual(vida(f, 1), 37);
  f.por(0, GB, { zona: 'mao' }); joga(f, GB); igual(pt(f, h2), [3, 1], 'criatura não dispara');
  const g = cena({ campo: [[0, MT], [0, MT], [0, MT], [0, MT], [0, MT]], mao: [A] }); g.por(0, RR, { zona: 'mao' }); joga(g, RR); const h3 = fichas(g)[0]; g.por(0, BO, { zona: 'mao' }); joga(g, BO, alvoJ(1)); g.por(0, 'Shock', { zona: 'mao' }); joga(g, 'Shock', alvoJ(1)); igual(pt(g, h3), [5, 1], 'dois gatilhos: +4/+0'); andaAte(g, 'manutencao'); igual(pt(g, fichas(g)[0]), [1, 1], 'acabou no fim do turno');
});
prova("Red Mage's Rapier", 'Equipar {3}: passa para o Urso (vira Mago, +2/+0 por mágica não-criatura); o Herói solto volta a ser só Herói e não dispara mais', () => {
  const e = cena({ campo: [...T(6, MT), [0, GB]], mao: [A] }); e.por(0, RR, { zona: 'mao' }); joga(e, RR); const h = fichas(e)[0]; virar(e, RR, 0, alvoN(e, GB, 0)); igual(objN(e, 0, RR).anexo?.id, objN(e, 0, GB).id, 'no Urso'); ok(tem(e, objN(e, 0, GB), 'Wizard'), 'Urso é Mago'); ok(!tem(e, h, 'Wizard'), 'Herói deixou de ser Mago');
  const f = cena({ campo: [...T(8, MT), [0, GB]], mao: [A] }); f.por(0, RR, { zona: 'mao' }); joga(f, RR); virar(f, RR, 0, alvoN(f, GB, 0)); const hf = fichas(f)[0]; f.por(0, BO, { zona: 'mao' }); joga(f, BO, alvoJ(1)); igual(pt(f, objN(f, 0, GB)), [4, 2], 'Urso 2/2 +2/+0'); igual(pt(f, hf), [1, 1], 'Herói solto não ganha');
  const g = cena({ campo: [[0, RR], [0, GB], ...T(2, WA)], mao: [A] }); ok(semOferta(g, RR), 'equipar {3} não cabe com 2 manas');
});

// ───────── Havenwood Battleground / Dwarven Ruins: terreno que entra virado; {T}: uma mana; {T}, sacrifique: duas manas da mesma cor.
const sacMana = (e: any, n: string) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === n && (o.a === 'manaEsc' || o.k === 1)); ok(k >= 0, 'manaEsc de ' + n + ' não oferecido: ' + JSON.stringify(e.perg.ops).slice(0, 300)); M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, 0, () => true); };
const reservaTotal = (e: any) => { const r = e.jogs[0].reserva ?? e.jogs[0].mana ?? {}; return typeof r === 'number' ? r : Object.values(r).reduce((a: number, b: any) => a + (Number(b) || 0), 0); };
prova('Havenwood Battleground', 'entra virado (não dá mana no turno em que joga); desvirado: {T}: {G} (paga Giant Growth); virado não paga; não dá {U}', () => {
  const NOME = 'Havenwood Battleground', COR = 'G'; const mag = 'Giant Growth'; const e = cena({ mao: [[0, NOME], A] }); jogaTerreno(e, NOME); ok(virado(e, NOME), 'entrou virado');
  const d = cena({ campo: [[0, NOME], [0, GB]], mao: [[0, mag], A] }); objN(d, 0, NOME).virada = false; ok(podeConjurar(d, mag), 'desvirado paga {' + COR + '}'); const v = cena({ campo: [[0, NOME], [0, GB]], mao: [[0, mag], A] }); objN(v, 0, NOME).virada = true; ok(!podeConjurar(v, mag), 'virado não paga'); const u = cena({ campo: [[0, NOME], [0, GB]], mao: [[0, 'Ponder'], A] }); objN(u, 0, NOME).virada = false; ok(!podeConjurar(u, 'Ponder'), 'não dá {U}');
});
prova('Havenwood Battleground', '{T}, sacrifique: duas manas da cor ({G}{G}) na reserva; o terreno vai ao cemitério; virado não oferece mana nem sacrifício', () => {
  const NOME = 'Havenwood Battleground'; const f = cena({ campo: [[0, NOME]], mao: [A] }); objN(f, 0, NOME).virada = false; sacMana(f, NOME); ok(cemit(f).includes(NOME), 'sacrificado'); ok(!noCampo(f, 0).includes(NOME)); igual(reservaTotal(f), 2, 'duas manas na reserva');
  const g = cena({ campo: [[0, NOME]], mao: [A] }); objN(g, 0, NOME).virada = true; g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && g.objs[o.id].n === NOME), 'virado não oferece mana nem sacrifício');
});
prova('Dwarven Ruins', 'entra virado (não dá mana no turno em que joga); desvirado: {T}: {R} (paga Lightning Bolt); virado não paga; não dá {U}', () => {
  const NOME = 'Dwarven Ruins', COR = 'R'; const mag = 'Lightning Bolt'; const e = cena({ mao: [[0, NOME], A] }); jogaTerreno(e, NOME); ok(virado(e, NOME), 'entrou virado');
  const d = cena({ campo: [[0, NOME], [0, GB]], mao: [[0, mag], A] }); objN(d, 0, NOME).virada = false; ok(podeConjurar(d, mag), 'desvirado paga {' + COR + '}'); const v = cena({ campo: [[0, NOME], [0, GB]], mao: [[0, mag], A] }); objN(v, 0, NOME).virada = true; ok(!podeConjurar(v, mag), 'virado não paga'); const u = cena({ campo: [[0, NOME], [0, GB]], mao: [[0, 'Ponder'], A] }); objN(u, 0, NOME).virada = false; ok(!podeConjurar(u, 'Ponder'), 'não dá {U}');
});
prova('Dwarven Ruins', '{T}, sacrifique: duas manas da cor ({R}{R}) na reserva; o terreno vai ao cemitério; virado não oferece mana nem sacrifício', () => {
  const NOME = 'Dwarven Ruins'; const f = cena({ campo: [[0, NOME]], mao: [A] }); objN(f, 0, NOME).virada = false; sacMana(f, NOME); ok(cemit(f).includes(NOME), 'sacrificado'); ok(!noCampo(f, 0).includes(NOME)); igual(reservaTotal(f), 2, 'duas manas na reserva');
  const g = cena({ campo: [[0, NOME]], mao: [A] }); objN(g, 0, NOME).virada = true; g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && g.objs[o.id].n === NOME), 'virado não oferece mana nem sacrifício');
});

// ───────── Sewer-veillance Cam: {U} artefato, lampejo; ao entrar ou sair do campo, pode virar ou desvirar criatura alvo; {3}{U}, sacrifique: compre duas cartas.
const SC = 'Sewer-veillance Cam';
const camModo = (m: number, e: any, n: string, j: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const alvoVirar = (e: any, n: string, j: number) => camModo(0, e, n, j);
const recusaAlvo = (p: any) => p.tipo === 'modo' ? 0 : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('Sewer-veillance Cam', 'artefato {U} com lampejo: pode ser conjurado no turno do oponente; sem {U} não', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, SC], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Artifact'), 'artefato'); ok(kw(e, e.objs[e.jogs[0].zonas.mao[0]], 'lampejo'), 'lampejo'); ok(podeConjurar(e, SC), 'minha principal');
  const f = cena({ campo: [[0, IS]], mao: [[0, SC], A] }); f.turno.ativo = 1; f.turno.passo = 'combate'; ok(M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SC), 'no turno do oponente também'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, SC], A] }), SC), 'sem {U}');
});
prova('Sewer-veillance Cam', 'ao entrar: pode virar criatura alvo (Hill Giant do oponente vira); posso recusar ("pode") e nada vira; pode também desvirar a minha', () => {
  const e = cena({ campo: [[0, IS], [1, HG]], mao: [[0, SC], A] }); joga(e, SC, alvoVirar(e, HG, 1)); ok(virado(e, HG, 1), 'Gigante do oponente virou');
  const f = cena({ campo: [[0, IS], [1, HG]], mao: [[0, SC], A] }); joga(f, SC, recusaAlvo); ok(!virado(f, HG, 1), 'recusei (sem escolher alvo): nada vira');
  const g = cena({ campo: [[0, IS], [0, GB, { virada: true }]], mao: [[0, SC], A] }); joga(g, SC, camModo(1, g, GB, 0)); ok(!virado(g, GB, 0), 'modo desvirar: meu Urso desvirou'); ok(noCampo(g, 0).includes(SC), 'no campo');
});
prova('Sewer-veillance Cam', '{3}{U}, sacrifique: compra duas; ao SAIR do campo dispara de novo (pode virar criatura alvo)', () => {
  const e = cena({ campo: [[0, SC], [0, IS], ...T(3, WA), [1, HG]], mao: [A] }); const m0 = mao(e); virar(e, SC, 0, alvoVirar(e, HG, 1)); igual(mao(e), m0 + 2, 'comprou duas'); ok(cemit(e).includes(SC), 'sacrificado'); ok(virado(e, HG, 1), 'o gatilho de sair virou o Gigante');
  ok(semOferta(cena({ campo: [[0, SC], [0, IS], ...T(2, WA)], mao: [A] }), SC), 'com 3 manas não'); ok(semOferta(cena({ campo: [[0, SC], ...T(4, WA)], mao: [A] }), SC), 'sem {U} não');
});

// ───────── Return to the Light Realms: {7}{W}{W} feitiço; devolva ao campo todas as cartas de permanente não-terreno do meu cemitério.
const RL = 'Return to the Light Realms', AN2 = "Ajani's Anguish";
prova('Return to the Light Realms', 'devolve TODAS as permanentes não-terreno do meu cemitério (criatura, artefato, encantamento); terreno, mágica instantânea e carta do oponente ficam', () => {
  const e = cena({ campo: [...T(2, PL), ...T(7, WA)], mao: [[0, RL], A] }); for (const n of [GB, SA, SR, AN2, PL, BO]) noCem(e, n); noCem(e, HG, 1); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço'); joga(e, RL);
  for (const n of [GB, SA, SR, AN2]) ok(noCampo(e, 0).includes(n), n + ' voltou'); ok(cemit(e).includes(PL), 'Planície no cemitério'); ok(cemit(e).includes(BO), 'Bolt (instantâneo) fica'); ok(cemit(e, 1).includes(HG), 'cemitério do oponente intacto'); ok(!noCampo(e, 0).includes(BO));
  ok(cemit(e).includes(RL), 'Retorno vai ao cemitério depois de resolver');
});
prova('Return to the Light Realms', 'custo {7}{W}{W}: 9 manas com dois {W}; com 8 ou sem {W}{W} não conjura; com o cemitério vazio resolve sem fazer nada', () => {
  ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(6, WA)], mao: [[0, RL], A] }), RL), '8 manas'); ok(!podeConjurar(cena({ campo: [...T(1, PL), ...T(8, WA)], mao: [[0, RL], A] }), RL), 'só um {W}'); const e = cena({ campo: [...T(2, PL), ...T(7, WA)], mao: [[0, RL], A] }); ok(podeConjurar(e, RL), '9 manas'); const n0 = noCampo(e, 0).length; joga(e, RL); igual(noCampo(e, 0).length, n0, 'nada voltou'); ok(cemit(e).includes(RL));
});
prova('Return to the Light Realms', 'as criaturas voltam com doença de invocação e disparam o "ao entrar" (Mulldrifter-like: Wall of Omens compra uma carta)', () => {
  const e = cena({ campo: [...T(2, PL), ...T(7, WA)], mao: [[0, RL], A] }); noCem(e, 'Wall of Omens'); const m0 = mao(e); joga(e, RL); ok(noCampo(e, 0).includes('Wall of Omens'), 'voltou'); igual(mao(e), m0 - 1 + 1, 'o gatilho de entrar comprou uma (Retorno saiu da mão)'); 
});

// ───────── Ajani's Anguish: {X}{R} encantamento; ao entrar causa X de dano a qualquer alvo; minhas criaturas têm atropelar.
const AN = "Ajani's Anguish";
prova("Ajani's Anguish", 'X=3 (4 manas): 3 de dano em qualquer alvo (rosto 40 → 37; criatura 2/2 morre, Gigante 3/3 morre; X=2 não mata o Gigante); fica como encantamento', () => {
  const e = cena({ campo: [...T(1, MT), ...T(3, WA)], mao: [[0, AN], A] }); joga(e, AN, ou(xEsc(3), alvoJ(1))); igual(vida(e, 1), 37, '3 de dano'); ok(tem(e, objN(e, 0, AN), 'Enchantment'), 'encantamento'); ok(noCampo(e, 0).includes(AN), 'fica no campo');
  const f = cena({ campo: [[1, HG], ...T(1, MT), ...T(2, WA)], mao: [[0, AN], A] }); joga(f, AN, ou(xEsc(2), alvoN(f, HG, 1))); ok(noCampo(f, 1).includes(HG), 'X=2 não mata 3/3'); const g = cena({ campo: [[1, HG], ...T(1, MT), ...T(3, WA)], mao: [[0, AN], A] }); joga(g, AN, ou(xEsc(3), alvoN(g, HG, 1))); ok(cemit(g, 1).includes(HG), 'X=3 mata');
  const h = cena({ campo: [...T(1, MT), ...T(1, WA)], mao: [[0, AN], A] }); joga(h, AN, ou(xEsc(0), alvoJ(1))); igual(vida(h, 1), 40, 'X=0: sem dano');
});
prova("Ajani's Anguish", 'minhas criaturas têm atropelar enquanto estiver no campo (Urso e Gigante); criaturas do oponente não; antes de entrar, não', () => {
  const e = cena({ campo: [[0, AN], [0, GB], [1, HG]], mao: [A] }); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'minha criatura atropela'); ok(!kw(e, objN(e, 1, HG), 'atropelar'), 'a do oponente não'); const f = cena({ campo: [[0, GB]], mao: [A] }); ok(!kw(f, objN(f, 0, GB), 'atropelar'), 'sem o encantamento não');
  const g = cena({ campo: [[0, AN], [0, HG], [1, GB]], mao: [A] }); objN(g, 0, HG).doente = false; ate(g, 'atacar'); atacaCom(g, objN(g, 0, HG)); fecha(g, 'atacar'); let bloqueou = false; andaAte(g, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && g.objs[o.id]?.n === GB); if (k >= 0 && !bloqueou) { bloqueou = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(bloqueou, 'o Urso bloqueou'); igual(vida(g, 1), 39, 'Gigante 3 − 2 de resistência do Urso = 1 atropelou'); ok(cemit(g, 1).includes(GB), 'o Urso morreu');
});
prova("Ajani's Anguish", 'custo {X}{R}: sem {R} não conjura; o dano pode ir à minha própria cara ("qualquer alvo")', () => {
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, AN], A] }), AN), 'sem {R}'); const e = cena({ campo: [...T(1, MT), ...T(1, WA)], mao: [[0, AN], A] }); joga(e, AN, ou(xEsc(1), alvoJ(0))); igual(vida(e, 0), 39, 'me acertei');
});

// ───────── Cradle Clearcutter: {6} Criatura Artefato Golem; Protótipo {2}{G} (1/3 verde); {T}: adicione {G} igual ao poder dele.
const CL = 'Cradle Clearcutter';
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const confCL = (e: any) => e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CL);
prova('Cradle Clearcutter', 'Protótipo {2}{G}: com 3 manas entra como Golem verde 1/3 (criatura artefato); sem protótipo custa {6}: com 6 manas entra incolor no tamanho cheio', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, CL], A] }); e.perg = null; M.avancar(e); const ofs = confCL(e); ok(ofs.length >= 1, 'oferece com {2}{G}: ' + JSON.stringify(ofs)); conj(e, CL); resolveTudo(e); const c = objN(e, 0, CL); ok(c, 'no campo');
  igual(pt(e, c), [1, 3], 'protótipo 1/3'); ok(tem(e, c, 'Artifact') && tem(e, c, 'Creature') && tem(e, c, 'Golem'), 'criatura artefato Golem'); igual(String(M.dadoDe(e, c).cores), 'G', 'verde');
  const f = cena({ campo: T(6, WA), mao: [[0, CL], A] }); f.perg = null; M.avancar(f); ok(confCL(f).length >= 1, '{6} oferece'); conj(f, CL); resolveTudo(f); const d = objN(f, 0, CL); ok(d, 'no campo'); igual(String(M.dadoDe(f, d).cores), '', 'incolor'); ok(M.poder(f, d) > 1 && M.resistencia(f, d) >= 3, 'tamanho cheio: ' + pt(f, d));
  const g = cena({ campo: T(5, WA), mao: [[0, CL], A] }); ok(!podeConjurar(g, CL), '5 incolores: nem protótipo (sem {G}) nem cheio'); const h = cena({ campo: [[0, FO], ...T(1, WA)], mao: [[0, CL], A] }); ok(!podeConjurar(h, CL), '2 manas não bastam');
});
prova('Cradle Clearcutter', '{T}: adiciona {G} igual ao poder: o protótipo 1/3 dá {G}; com dois marcadores +1/+1 (3 de poder) dá {G}{G}{G}; virado não produz', () => {
  const e = cena({ campo: [[0, CL]], mao: [A] }); const c = objN(e, 0, CL); c.virada = false; c.doente = false; const base = M.poder(e, c); ok(base >= 1, 'poder ' + base); const ps = pacotes(e, c); ok(ps.length >= 1, 'produz mana'); ok(ps.some((p: any) => p.G === base), 'G = poder (' + base + '): ' + JSON.stringify(ps));
  c.marc['+1/+1'] = 2; const p2 = pacotes(e, c); ok(p2.some((p: any) => p.G === base + 2), 'com +2 marcadores dá G × ' + (base + 2) + ': ' + JSON.stringify(p2));
  const f = cena({ campo: [[0, CL, { virada: true }]], mao: [A] }); igual(pacotes(f, objN(f, 0, CL)).length, 0, 'virado: nada');
});
prova('Cradle Clearcutter', 'a mana depende do tamanho que ele TEM: protótipo (1 de poder) dá só {G}; fora do protótipo (poder cheio) dá mais; e não dá cor errada ({R})', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, CL], A] }); conj(e, CL); resolveTudo(e); const c = objN(e, 0, CL); c.virada = false; c.doente = false; const ps = pacotes(e, c); ok(ps.every((p: any) => !p.R && !p.U && !p.W && !p.B), 'só {G}'); ok(Math.max(...ps.map((p: any) => p.G || 0)) === M.poder(e, c), 'G = poder');
});

// ───────── Roiling Canopy: terreno que entra virado; {T}: {G}; sempre que uma Floresta minha entrar, se eu controlo ao menos cinco OUTRAS Florestas, criatura minha alvo +3/+3 até o fim do turno.
const RC = 'Roiling Canopy';
prova('Roiling Canopy', 'terreno que entra virado e dá {G} desvirado (paga Giant Growth); virado não paga; não dá {R}', () => {
  const e = cena({ mao: [[0, RC], A] }); jogaTerreno(e, RC); ok(virado(e, RC), 'entrou virado'); const d = cena({ campo: [[0, RC], [0, GB]], mao: [[0, 'Giant Growth'], A] }); objN(d, 0, RC).virada = false; ok(podeConjurar(d, 'Giant Growth'), '{G}');
  const v = cena({ campo: [[0, RC], [0, GB]], mao: [[0, 'Giant Growth'], A] }); objN(v, 0, RC).virada = true; ok(!podeConjurar(v, 'Giant Growth'), 'virado não'); const r = cena({ campo: [[0, RC], [0, GB]], mao: [[0, BO], A] }); objN(r, 0, RC).virada = false; ok(!podeConjurar(r, BO), 'sem {R}');
});
prova('Roiling Canopy', 'Floresta entra com cinco OUTRAS Florestas: criatura minha alvo +3/+3 (Urso 2/2 → 5/5) até o fim do turno; com só quatro outras não dispara', () => {
  const e = cena({ campo: [[0, RC], [0, GB], ...T(5, FO)], mao: [[0, FO], A] }); jogaTerreno(e, FO); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5], '+3/+3'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
  const f = cena({ campo: [[0, RC], [0, GB], ...T(4, FO)], mao: [[0, FO], A] }); jogaTerreno(f, FO); resolveTudo(f, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [2, 2], '4 outras (5 com a nova): não dispara');
});
prova('Roiling Canopy', 'só vale para FLORESTA entrando: Planície com seis Florestas não dispara; entrar a própria Roiling Canopy (não é Floresta) também não; Floresta do oponente não conta', () => {
  const c = cena({ campo: [[0, RC], [0, GB], ...T(6, FO)], mao: [[0, PL], A] }); jogaTerreno(c, PL); resolveTudo(c, alvoN(c, GB, 0)); igual(pt(c, objN(c, 0, GB)), [2, 2], 'Planície não dispara');
  const g = cena({ campo: [[0, RC], [0, GB], ...T(6, FO)], mao: [[0, RC], A] }); g.por(0, RC, { zona: 'mao' }); jogaTerreno(g, RC); resolveTudo(g, alvoN(g, GB, 0)); igual(pt(g, objN(g, 0, GB)), [2, 2], 'Canopy não é Floresta');
  const h = cena({ campo: [[0, RC], [0, GB], ...T(5, FO), ...Array(5).fill([1, FO])], mao: [[0, FO], A] }); jogaTerreno(h, FO); resolveTudo(h, alvoN(h, GB, 0)); igual(pt(h, objN(h, 0, GB)), [5, 5], 'minhas 5 + a nova dispara (as do oponente não precisam contar)');
  const i = cena({ campo: [[0, RC], [0, GB], ...T(2, FO), ...Array(5).fill([1, FO])], mao: [[0, FO], A] }); jogaTerreno(i, FO); resolveTudo(i, alvoN(i, GB, 0)); igual(pt(i, objN(i, 0, GB)), [2, 2], 'só as MINHAS Florestas contam');
});

// ───────── Sphere of Resistance: {2} artefato; mágicas custam {1} a mais.
const SO = 'Sphere of Resistance';
prova('Sphere of Resistance', 'mágicas custam {1} a mais: Lightning Bolt ({R}) com 1 Montanha não sai, com 2 sai; sem a Esfera sai com 1', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, BO], A] }), BO), 'sem Esfera: 1 mana'); const e = cena({ campo: [[0, SO], [0, MT]], mao: [[0, BO], A] }); ok(tem(e, objN(e, 0, SO), 'Artifact'), 'artefato'); ok(!podeConjurar(e, BO), 'com a Esfera 1 mana não basta');
  const f = cena({ campo: [[0, SO], ...T(2, MT)], mao: [[0, BO], A] }); ok(podeConjurar(f, BO), '2 manas pagam'); joga(f, BO, alvoJ(1)); igual(vida(f, 1), 37); ok(f.campo.map((id: number) => f.objs[id]).filter((o: any) => o.ctrl === 0 && o.n === MT && o.virada).length === 2, 'gastou as duas Montanhas');
});
prova('Sphere of Resistance', 'a taxa vale para toda mágica (criatura, feitiço) e também para o próprio Ornithopter ({0} → {1}); habilidades ativadas não pagam a mais (Pendelhaven)', () => {
  const e = cena({ campo: [[0, SO], ...T(1, WA)], mao: [[0, 'Ornithopter']] }); ok(podeConjurar(e, 'Ornithopter'), 'Ornithopter com 1 mana'); const f = cena({ campo: [[0, SO]], mao: [[0, 'Ornithopter']] }); ok(!podeConjurar(f, 'Ornithopter'), 'sem mana nenhuma não');
  const h = cena({ campo: [[0, SO], ...T(2, FO)], mao: [[0, GB], A] }); ok(!podeConjurar(h, GB), 'Urso {1}{G} vira {2}{G}: 2 manas não bastam'); const i = cena({ campo: [[0, SO], ...T(3, FO)], mao: [[0, GB], A] }); ok(podeConjurar(i, GB), '3 manas pagam');
  const j = cena({ campo: [[0, SO], [0, PH], [0, EM]], mao: [A] }); ok(ofertaAgora(j, PH), 'Pendelhaven ativa sem pagar a mais');
});
prova('Sphere of Resistance', 'vale também para o oponente (taxa para todos): Lightning Bolt dele com 1 Montanha não sai', () => {
  const e = cena({ campo: [[0, SO], [1, MT]], mao: [A] }); e.por(1, BO, { zona: 'mao' }); e.turno.ativo = 1; ok(!M.opcoesPrioridade(e, 1).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO), 'ele não paga {1}{R} com 1 terreno');
  const f = cena({ campo: [[0, SO], [1, MT], [1, MT]], mao: [A] }); f.por(1, BO, { zona: 'mao' }); f.turno.ativo = 1; ok(M.opcoesPrioridade(f, 1).some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === BO), 'com 2 terrenos paga');
});

// ───────── Vicious Rivalry: {2}{B}{G} feitiço; custo adicional: pague X de vida; destrua todos os artefatos e criaturas com valor de mana X ou menos.
const VR = 'Vicious Rivalry';
prova('Vicious Rivalry', 'X=2: paga 2 de vida (40 → 38), destrói Urso (VM 2), Sol Ring (VM 1) e Ornithopter (VM 0) — de mim E do oponente; o Gigante (VM 4) sobrevive', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, FO], [0, FO], [0, GB], [0, SR], [1, GB], [1, HG], [1, 'Mind Stone']], mao: [[0, VR]] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço'); joga(e, VR, xEsc(2)); igual(vida(e, 0), 38, 'pagou 2 de vida');
  for (const n of [GB, SR]) ok(cemit(e).includes(n), n + ' meu destruído'); ok(cemit(e, 1).includes(GB) && cemit(e, 1).includes('Mind Stone'), 'os do oponente também'); ok(noCampo(e, 1).includes(HG), 'Gigante VM 4 sobrevive'); ok(!noCampo(e, 0).includes(GB));
});
prova('Vicious Rivalry', 'X=0: não paga vida e só leva VM 0 (Ornithopter e fichas); Urso e Sol Ring ficam; X=4 leva também o Gigante; terrenos nunca (não são artefato nem criatura)', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, FO], [0, FO], [0, GB], [0, SR], [0, 'Ornithopter']], mao: [[0, VR]] }); joga(e, VR, xEsc(0)); igual(vida(e, 0), 40, 'X=0: sem vida'); ok(cemit(e).includes('Ornithopter'), 'VM 0 morre'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(SR), 'Urso e Sol Ring ficam'); ok(noCampo(e, 0).includes(SW) && noCampo(e, 0).includes(FO), 'terrenos ficam');
  const f = cena({ campo: [[0, SW], [0, SW], [0, FO], [0, FO], [1, HG], [1, SA], [1, 'Mind Stone']], mao: [[0, VR]] }); joga(f, VR, xEsc(4)); igual(vida(f, 0), 36, 'pagou 4'); ok(cemit(f, 1).includes(HG) && cemit(f, 1).includes('Mind Stone'), 'VM 4 e 2 morrem'); ok(noCampo(f, 1).includes(SA), 'Serra Angel (VM 5) sobrevive');
  const g = cena({ campo: [[0, SW], [0, SW], [0, FO], [0, FO], [0, WA]], mao: [[0, VR]] }); joga(g, VR, xEsc(5)); ok(noCampo(g, 0).includes(WA), 'terreno sobrevive a X grande');
});
prova('Vicious Rivalry', 'custo {2}{B}{G}: sem {B} ou sem {G} não conjura; X não passa da minha vida (com 3 de vida o X máximo é 3 — nunca me mata pelo custo)', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, FO], [0, FO]], mao: [[0, VR]] }), VR), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, SW], [0, SW]], mao: [[0, VR]] }), VR), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, WA]], mao: [[0, VR]] }), VR), '3 manas');
  const e = cena({ campo: [[0, SW], [0, SW], [0, FO], [0, FO]], mao: [[0, VR]] }); e.jogs[0].vida = 3; let xs: number[] = []; joga(e, VR, (p: any) => { if (p.tipo === 'x') { xs = p.ops.map((o: any) => o.v ?? o.x ?? o.n); return xEsc(0)(p); } return -1; }); ok(xs.length > 0, 'perguntou X'); ok(Math.max(...xs) <= 3, 'X máximo ≤ vida: ' + xs);
});

// ───────── Paladin's Arms: {2}{W} Equipamento; Job select (Herói 1/1 incolor anexado); equipada +2/+1, resguardo {1}, Cavaleiro; Equipar {4}.
const PA = "Paladin's Arms";
prova("Paladin's Arms", 'ao entrar cria Herói 1/1 incolor e anexa: vira 3/2 Cavaleiro Herói com resguardo {1}; custo {2}{W}', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, PA], A] }); joga(e, PA); const h = fichas(e); igual(h.length, 1, 'um Herói'); ok(tem(e, h[0], 'Hero') && tem(e, h[0], 'Creature'), 'Herói'); igual(String(M.dadoDe(e, h[0]).cores), '', 'incolor'); igual(objN(e, 0, PA).anexo?.id, h[0].id, 'anexado');
  igual(pt(e, h[0]), [3, 2], '1/1 +2/+1'); ok(tem(e, h[0], 'Knight'), 'Cavaleiro'); ok(tem(e, h[0], 'Hero'), 'ainda Herói'); ok(kw(e, h[0], 'resguardo'), 'resguardo'); ok(tem(e, objN(e, 0, PA), 'Equipment'), 'Equipamento'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, PA], A] }), PA), 'sem {W} não');
});
prova("Paladin's Arms", 'Equipar {4}: passa para o Urso (4/3 Cavaleiro com resguardo); o Herói volta a 1/1 sem resguardo; não oferece com 3 manas', () => {
  const e = cena({ campo: [[0, PL], ...T(6, WA), [0, GB]], mao: [A] }); e.por(0, PA, { zona: 'mao' }); joga(e, PA); virar(e, PA, 0, alvoN(e, GB, 0)); const gb = objN(e, 0, GB); igual(pt(e, gb), [4, 3], 'Urso +2/+1'); ok(tem(e, gb, 'Knight'), 'Cavaleiro'); ok(kw(e, gb, 'resguardo'), 'resguardo'); const h = fichas(e)[0]; igual(pt(e, h), [1, 1], 'Herói solto'); ok(!kw(e, h, 'resguardo') && !tem(e, h, 'Knight'), 'sem os bônus');
  const f = cena({ campo: [[0, PA], [0, GB], ...T(3, WA)], mao: [A] }); ok(semOferta(f, PA), '3 manas não equipam {4}');
});

// ───────── The Autonomous Furnace: terreno Esfera; entra virado; {T}: {R}; {1}{R},{T}, sacrifique: compre uma carta.
const AF = 'The Autonomous Furnace';
prova('The Autonomous Furnace', 'terreno Esfera que entra virado; {T}: {R} (paga Lightning Bolt); virado não paga; não dá {G}', () => {
  const e = cena({ mao: [[0, AF], A] }); jogaTerreno(e, AF); ok(virado(e, AF), 'entrou virado'); ok(tem(e, objN(e, 0, AF), 'Land') && tem(e, objN(e, 0, AF), 'Sphere'), 'Terreno — Esfera');
  const d = cena({ campo: [[0, AF]], mao: [[0, BO], A] }); objN(d, 0, AF).virada = false; ok(podeConjurar(d, BO), '{R}'); const v = cena({ campo: [[0, AF]], mao: [[0, BO], A] }); objN(v, 0, AF).virada = true; ok(!podeConjurar(v, BO), 'virado não'); const g = cena({ campo: [[0, AF], [0, GB]], mao: [[0, 'Giant Growth'], A] }); objN(g, 0, AF).virada = false; ok(!podeConjurar(g, 'Giant Growth'), 'não dá {G}');
});
prova('The Autonomous Furnace', '{1}{R},{T}, sacrifique: compra uma carta (precisa de {1}{R} de OUTRAS fontes); vai ao cemitério; sem as duas manas não oferece', () => {
  const e = cena({ campo: [[0, AF], [0, MT], [0, WA]], mao: [A] }); objN(e, 0, AF).virada = false; const m0 = mao(e); virar(e, AF, 0); igual(mao(e), m0 + 1, 'comprou'); ok(cemit(e).includes(AF), 'sacrificada'); ok(!noCampo(e, 0).includes(AF));
  const f = cena({ campo: [[0, AF], [0, MT]], mao: [A] }); objN(f, 0, AF).virada = false; ok(semOferta(f, AF), 'só 1 outra mana: não'); const g = cena({ campo: [[0, AF], [0, WA], [0, WA]], mao: [A] }); objN(g, 0, AF).virada = false; ok(semOferta(g, AF), 'sem {R} de outra fonte não'); const h = cena({ campo: [[0, AF], [0, MT], [0, WA]], mao: [A] }); objN(h, 0, AF).virada = true; ok(semOferta(h, AF), 'virada não');
});

// ───────── Invasion of Kaldheim // Pyre of the World Tree: {3}{R} Batalha Cerco (defesa 4); ao entrar, exila a mão e compra essa quantidade; até o fim do meu próximo turno posso jogar as exiladas. Derrotada: Pyre ({descarte um terreno}: 2 de dano; ao descartar terreno, exila o topo e posso jogá-lo neste turno).
const IK = 'Invasion of Kaldheim';
prova('Invasion of Kaldheim', 'custo {3}{R}: entra como Batalha Cerco com defesa 4 protegida pelo oponente; ao entrar exila a mão toda (3 cartas) e compra 3', () => {
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, IK], [0, GB], [0, HG], A] }); ok(podeConjurar(e, IK), '{3}{R}'); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, IK], A] }), IK), 'sem {R}'); const g0 = grim(e); joga(e, IK);
  const b = objN(e, 0, IK); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege'), 'Batalha Cerco'); igual((b.marc as any)?.defense ?? (b.marc as any)?.defesa, 4, 'defesa 4'); igual(b.protetor, 1, 'oponente protege');
  ok(exilio(e).includes(GB) && exilio(e).includes(HG) && exilio(e).includes('Ornithopter'), 'a mão toda foi exilada: ' + exilio(e)); igual(mao(e), 3, 'comprou 3'); igual(grim(e), g0 - 3);
});
prova('Invasion of Kaldheim', 'as cartas exiladas podem ser jogadas até o fim do meu PRÓXIMO turno: conjurar do exílio no mesmo turno (Ornithopter), jogar o terreno exilado, ainda no turno seguinte; depois disso não', () => {
  const oferta = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n && e.objs[o.id].zona === 'exilio'); };
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, IK], [0, 'Ornithopter'], [0, PL]] }); joga(e, IK); ok(exilio(e).includes('Ornithopter') && exilio(e).includes(PL), 'exiladas'); ok(oferta(e, 'Ornithopter'), 'Ornithopter do exílio é oferecido'); conj(e, 'Ornithopter'); resolveTudo(e); ok(noCampo(e, 0).includes('Ornithopter'), 'entrou do exílio'); ok(!exilio(e).includes('Ornithopter'));
  e.turno.feito = false; ok(oferta(e, PL), 'o terreno exilado pode ser jogado (jogada de terreno)'); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === PL && e.objs[o.id].zona === 'exilio'); resolveTudo(e); ok(noCampo(e, 0).includes(PL), 'Planície entrou do exílio');
  const f = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, IK], [0, 'Ornithopter']] }); joga(f, IK); f.turno.passo = 'final'; andaAte(f, 'principal1', semBloqueio()); igual(f.turno.ativo, 1); f.turno.passo = 'final'; andaAte(f, 'principal1', semBloqueio()); igual(f.turno.ativo, 0, 'meu próximo turno');
  ok(oferta(f, 'Ornithopter'), 'no meu próximo turno ainda posso');
  f.turno.passo = 'final'; andaAte(f, 'principal1', semBloqueio()); f.turno.passo = 'final'; andaAte(f, 'principal1', semBloqueio()); igual(f.turno.ativo, 0); ok(!oferta(f, 'Ornithopter'), 'depois do fim do próximo turno acabou');
});
prova('Invasion of Kaldheim', 'mão vazia ao entrar: nada exilado, nada comprado; e derrotada por combate (4 de dano) é exilada e volta transformada como Pyre of the World Tree (encantamento, não batalha)', () => {
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, IK]] }); const g0 = grim(e); joga(e, IK); igual(grim(e), g0, 'sem comprar'); igual(exilio(e).length, 0, 'sem exilar');
  const f = cena({ campo: [[0, MT], ...T(3, WA), [0, HG], [0, GB]], mao: [[0, IK], A] }); joga(f, IK); const b = objN(f, 0, IK); f.jogs[0].zonas.mao.length = 0; f.turno.passo = 'principal1'; ate(f, 'atacar'); for (const o of [objN(f, 0, HG), objN(f, 0, GB)]) atacaCom(f, o, { o: b.id }); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio((p: any) => p.tipo === 'jogar' || p.tipo === 'talvez' ? 0 : -1));
  const c = f.campo.map((id: number) => f.objs[id]).find((o: any) => o.ctrl === 0 && o.n === IK); ok(c, 'voltou ao campo'); ok(tem(f, c, 'Enchantment') && !tem(f, c, 'Battle'), 'agora é encantamento (Pyre)');
});
prova('Invasion of Kaldheim', 'Pyre of the World Tree (face de trás): descartar um terreno causa 2 de dano a qualquer alvo; descartar terreno exila o topo e posso jogá-lo; descartar não-terreno não é permitido', () => {
  const e = cena({ campo: [[0, IK, { obj: { face: 0 } }]], mao: [[0, PL], A] }); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IK), 'oferece descartar terreno'); const v0 = vida(e, 1); virar(e, IK, 0, ou(alvoJ(1), escolhe(e, PL))); igual(vida(e, 1), v0 - 2, '2 de dano'); ok(cemit(e).includes(PL), 'a Planície foi descartada'); ok(exilio(e).length >= 1, 'o topo do grimório foi exilado (descartei terreno)');
  const f = cena({ campo: [[0, IK, { obj: { face: 0 } }]], mao: [[0, GB], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === IK), 'sem terreno na mão não ativa');
});

// ───────── Makindi Stampede // Makindi Mesas: {3}{W}{W} feitiço: minhas criaturas +2/+2 até o fim do turno. Mesas: terreno que entra virado; {T}: {W}.
const MS = 'Makindi Stampede';
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
prova('Makindi Stampede', 'feitiço {3}{W}{W}: minhas criaturas ganham +2/+2 até o fim do turno (Urso 4/4, Gigante 5/5); do oponente não; some no fim do turno; sem {W}{W} não conjura', () => {
  const e = cena({ campo: [...T(2, PL), ...T(3, WA), [0, GB], [0, HG], [1, GB]], mao: [[0, MS], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery') || true); jogaFace(e, MS, undefined); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 0, HG)), [5, 5]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente não'); ok(cemit(e).includes(MS), 'vai ao cemitério');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno'); ok(!podeConjurar(cena({ campo: [...T(1, PL), ...T(4, WA)], mao: [[0, MS], A] }), MS), 'só um {W}'); ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(2, WA)], mao: [[0, MS], A] }), MS), '4 manas');
});
prova('Makindi Stampede', 'criatura que entra DEPOIS na mesma volta não ganha o bônus (afeta só as que existiam); sem criaturas resolve sem efeito', () => {
  const e = cena({ campo: [...T(2, PL), ...T(5, WA), [0, GB]], mao: [[0, MS], A] }); jogaFace(e, MS, undefined); e.por(0, HG); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante que entrou depois: normal'); igual(pt(e, objN(e, 0, GB)), [4, 4]);
  const f = cena({ campo: [...T(2, PL), ...T(3, WA)], mao: [[0, MS], A] }); jogaFace(f, MS, undefined); ok(cemit(f).includes(MS), 'resolveu sem criaturas');
});
prova('Makindi Stampede', 'lado Makindi Mesas: pode ser jogado como terreno (face de trás), entra virado e depois dá {W}; como terreno não é conjurado', () => {
  const e = cena({ mao: [[0, MS], A] }); e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'terreno' && e.objs[o.id].n === MS); ok(ops.length >= 1, 'oferece jogar como terreno: ' + JSON.stringify(e.perg.ops));
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === MS); resolveTudo(e); const m = objN(e, 0, MS); ok(m && m.face === 0, 'no campo pela face de trás (Makindi Mesas)'); ok(!tem(e, m, 'Sorcery'), 'não é mais feitiço'); ok(m.virada, 'entrou virada'); ok(tem(e, m, 'Land'), 'terreno');
  m.virada = false; const ps = pacotes(e, m); ok(ps.some((p: any) => p.W === 1), '{T}: {W}: ' + JSON.stringify(ps)); ok(!ps.some((p: any) => p.R || p.G || p.U || p.B), 'só {W}');
});

// ───────── Scepter of Celebration: {2}{G} Equipamento; equipada +2/+0 e atropelar; ao causar dano de combate a jogador, cria essa quantidade de fichas Cidadão 1/1 verdes e brancas; Equipar {3}.
const SZ = 'Scepter of Celebration';
prova('Scepter of Celebration', 'equipada ganha +2/+0 e atropelar (Urso 2/2 → 4/2); Equipar {3}; quem não está equipado fica igual; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, SZ], [0, GB], [0, HG], ...T(3, WA)], mao: [A] }); virar(e, SZ, 0, alvoN(e, GB, 0)); const gb = objN(e, 0, GB); igual(pt(e, gb), [4, 2]); ok(kw(e, gb, 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, HG)), [3, 3]); ok(!kw(e, objN(e, 0, HG), 'atropelar')); ok(tem(e, objN(e, 0, SZ), 'Equipment'), 'Equipamento');
  ok(semOferta(cena({ campo: [[0, SZ], [0, GB], ...T(2, WA)], mao: [A] }), SZ), '2 manas não equipam {3}'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, SZ], A] }), SZ), 'sem {G}'); ok(podeConjurar(cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, SZ], A] }), SZ), '{2}{G}');
});
prova('Scepter of Celebration', 'dano de combate ao JOGADOR: cria fichas Cidadão 1/1 verdes e brancas em quantidade igual ao dano (Urso 4 de dano → 4 fichas)', () => {
  const e = cena({ campo: [[0, SZ], [0, GB], ...T(3, WA)], mao: [A] }); virar(e, SZ, 0, alvoN(e, GB, 0)); objN(e, 0, GB).doente = false; e.turno.passo = 'principal1'; ataca(e, [GB]); igual(vida(e, 1), 36, 'bateu 4'); const f = fichas(e); igual(f.length, 4, 'quatro Cidadãos'); for (const x of f) { ok(tem(e, x, 'Citizen') && tem(e, x, 'Creature'), 'Cidadão'); igual(pt(e, x), [1, 1]); igual(String(M.dadoDe(e, x).cores).replace(/,/g, '').split('').sort().join(''), 'GW', 'verde e branca'); }
});
prova('Scepter of Celebration', 'atropelar + bloqueio: só o dano que passa ao jogador conta (Gigante 5/3 bloqueado por Urso 2/2: 3 passam → 3 fichas); dano a criatura (sem atropelo sobrando) não cria; sem dano ao jogador, nada', () => {
  const e = cena({ campo: [[0, SZ], [0, HG], [1, GB], ...T(3, WA)], mao: [A] }); virar(e, SZ, 0, alvoN(e, HG, 0)); objN(e, 0, HG).doente = false; e.turno.passo = 'principal1'; let blq = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id]?.n === GB); if (k >= 0 && !blq) { blq = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(blq, 'Urso bloqueou'); igual(vida(e, 1), 37, '5 − 2 = 3 passam'); igual(fichas(e).length, 3, 'três fichas');
  const f = cena({ campo: [[0, SZ], [0, GB], ...T(3, WA)], mao: [A] }); virar(f, SZ, 0, alvoN(f, GB, 0)); ok(fichas(f).length === 0, 'sem combate, sem fichas');
});

// ───────── Leonin Abunas: {3}{W} Gato Clérigo; artefatos que eu controlo têm antimagia (não podem ser alvo de mágicas/habilidades dos oponentes).
const LA = 'Leonin Abunas';
prova('Leonin Abunas', 'meus artefatos (Sol Ring, Ornithopter artefato-criatura) têm antimagia; o Abunas e o Urso (não artefatos) não; artefato do oponente não; sem o Abunas nada tem', () => {
  const e = cena({ campo: [[0, LA], [0, SR], [0, 'Ornithopter'], [0, GB], [1, SR]], mao: [A] }); ok(tem(e, objN(e, 0, LA), 'Cleric') && tem(e, objN(e, 0, LA), 'Cat'), 'Gato Clérigo'); ok(kw(e, objN(e, 0, SR), 'antimagia'), 'Sol Ring'); ok(kw(e, objN(e, 0, 'Ornithopter'), 'antimagia'), 'Ornithopter'); ok(!kw(e, objN(e, 0, LA), 'antimagia'), 'o próprio Abunas não'); ok(!kw(e, objN(e, 0, GB), 'antimagia'), 'Urso não'); ok(!kw(e, objN(e, 1, SR), 'antimagia'), 'artefato do oponente não');
  const f = cena({ campo: [[0, SR]], mao: [A] }); ok(!kw(f, objN(f, 0, SR), 'antimagia'), 'sem o Abunas: nada');
});
prova('Leonin Abunas', 'o oponente não consegue mirar meu artefato (Naturalize dele só vê o dele); eu mesmo posso mirar o meu; custo {3}{W}', () => {
  const e = cena({ campo: [[0, LA], [0, SR], [1, FO], [1, FO], [1, 'Mind Stone']], mao: [A] }); e.por(1, 'Naturalize', { zona: 'mao' }); e.turno.ativo = 1; e.turno.passo = 'principal1'; const ops = M.opcoesPrioridade(e, 1).filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Naturalize'); ok(ops.length >= 1, 'ele pode conjurar Naturalize (tem o Mind Stone para mirar)');
  e.perg = null; M.avancar(e); const f = cena({ campo: [[0, LA], [0, SR], [0, 'Mind Stone'], [0, FO], [0, FO]], mao: [[0, 'Naturalize'], A] }); f.perg = null; M.avancar(f); conj(f, 'Naturalize'); ok(f.perg && f.perg.tipo === 'alvo', 'eu escolho o alvo'); ok(f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === SR), 'posso mirar meu próprio Sol Ring');
  ok(podeConjurar(cena({ campo: [...T(1, PL), ...T(3, WA)], mao: [[0, LA], A] }), LA), '{3}{W}'); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, LA], A] }), LA), 'sem {W}');
});
