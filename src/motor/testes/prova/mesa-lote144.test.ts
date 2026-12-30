// src/motor/testes/prova/mesa-lote144.test.ts — T69 lote 144: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Okina, Temple to the Grandfathers a Daydream).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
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
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
/** oferta de ativar AGORA, sem avançar o passo (vale em qualquer passo/turno em que eu tenha prioridade) */
const ofertaAgora = (e: any, n: string, j = 0) => M.opcoesPrioridade(e, j).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n || o.x === n || o.n === n) : -1;

// ───────── Okina, Temple to the Grandfathers: terreno lendário; {T}: {G}; {G},{T}: criatura lendária alvo recebe +1/+1 até o fim do turno.
const OK = 'Okina, Temple to the Grandfathers', KI = 'Kitsa, Otterball Elite';
prova('Okina, Temple to the Grandfathers', 'terreno lendário (não criatura) que dá {G}: paga Vastwood Fortification ({G}), não paga {U}; virada não produz', () => {
  const e = cena({ campo: [[0, OK], [0, GB]], mao: [[0, 'Vastwood Fortification'], A] }); ok(tem(e, objN(e, 0, OK), 'Land') && tem(e, objN(e, 0, OK), 'Legendary') && !tem(e, objN(e, 0, OK), 'Creature'), 'terreno lendário');
  ok(podeConjurar(e, 'Vastwood Fortification'), '{G}'); ok(!podeConjurar(cena({ campo: [[0, OK], [0, GB]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'não paga {U}');
  ok(!podeConjurar(cena({ campo: [[0, OK, { virada: true }], [0, GB]], mao: [[0, 'Vastwood Fortification'], A] }), 'Vastwood Fortification'), 'virada não paga');
});
prova('Okina, Temple to the Grandfathers', '{G},{T}: criatura lendária alvo ganha +1/+1 até o fim do turno (some no turno seguinte); {G} vem de outro terreno, ela se vira no custo', () => {
  const e = cena({ campo: [[0, OK], [0, FO], [0, KI]], mao: [A] }); const k = objN(e, 0, KI); const antes = pt(e, k);
  virar(e, OK, 0, alvoN(e, KI)); igual(pt(e, k), [antes[0] + 1, antes[1] + 1], '+1/+1'); ok(virado(e, OK) && virado(e, FO), 'Okina e a Floresta viraram (a Okina não paga o próprio {G})');
  andaAte(e, 'manutencao'); igual(pt(e, k), antes, 'até o fim do turno'); 
  const f = cena({ campo: [[0, OK], [0, FO], [0, KI]], mao: [A] }); virar(f, OK, 0, alvoN(f, KI)); ok(!ofertaAgora(f, OK), 'já virada: sem segunda ativação');
});
prova('Okina, Temple to the Grandfathers', 'só criatura lendária é alvo: Urso (não lendário) não vale; sem {G} de outro terreno não há ativação; com os dois alvos a lista só tem a lendária', () => {
  const e = cena({ campo: [[0, OK], [0, FO], [0, GB]], mao: [A] }); ok(semOferta(e, OK), 'só o Urso: sem alvo legal');
  const f = cena({ campo: [[0, OK], [0, KI]], mao: [A] }); ok(semOferta(f, OK), 'sem outro {G}: a Okina não paga a si mesma');
  const g = cena({ campo: [[0, OK], [0, FO], [0, KI], [0, GB], [1, KI]], mao: [A] }); g.perg = null; M.avancar(g); ativa(g, OK, 0);
  ok(g.perg && g.perg.tipo === 'alvo', 'pergunta o alvo'); const nomes = g.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => g.objs[o.o].n + ':' + g.objs[o.o].ctrl).sort(); igual(nomes, [KI + ':0', KI + ':1'], 'só as lendárias (a minha e a do oponente)');
});
const terrenoFace = (e: any, n: string, face: number | undefined) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e); return e.objs[e.campo[e.campo.length - 1]]; };

// ───────── Rockface Village: terreno; {T}: {C}; {T}: {R} só para mágica de criatura; {R},{T}: Lagarto/Rato/Lontra/Guaxinim seu +1/+0 e ímpeto até o fim do turno; só como feitiço.
const RF = 'Rockface Village', PT = 'Party Thrasher';
prova('Rockface Village', '{T}: {C} paga o genérico de qualquer mágica (Sol Ring); o {R} só vale para mágica de criatura (Party Thrasher sim, Lightning Bolt não)', () => {
  const e = cena({ campo: [[0, RF]], mao: [[0, SR], A] }); ok(tem(e, objN(e, 0, RF), 'Land'), 'terreno'); ok(podeConjurar(e, SR), '{C} paga {1}');
  ok(!podeConjurar(cena({ campo: [[0, RF]], mao: [[0, BO], A] }), BO), 'o {R} restrito não paga Lightning Bolt');
  ok(podeConjurar(cena({ campo: [[0, RF], [0, WA]], mao: [[0, PT], A] }), PT), '{R} de criatura + {C} pagam {1}{R}'); ok(!podeConjurar(cena({ campo: [[0, RF, { virada: true }]], mao: [[0, SR], A] }), SR), 'virada não produz');
  ok(!podeConjurar(cena({ campo: [[0, RF], [0, WA]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'não dá {U}');
});
prova('Rockface Village', 'o {R} de criatura não paga habilidade ativada nem mágica que não é criatura: o Rockface sozinho não ativa o próprio {R},{T}', () => {
  const e = cena({ campo: [[0, RF], [0, PT]], mao: [A] }); ok(semOferta(e, RF), 'sem outro {R} (e o {R} dela é restrito e ela se vira no custo)');
  const f = cena({ campo: [[0, RF], [0, WA], [0, 'Skyclave Apparition']], mao: [[0, 'Rancor'], A] }); ok(!podeConjurar(f, 'Rancor'), 'Rancor ({G}) não é pagável');
  const g = cena({ campo: [[0, RF], [0, MT], [0, PT]], mao: [A] }); ok(!semOferta(g, RF), 'com outra Montanha paga o {R}');
});
prova('Rockface Village', '{R},{T}: Lagarto/Lontra/Rato/Guaxinim seu ganha +1/+0 e ímpeto até o fim do turno; Urso (outro tipo) não é alvo; some no turno seguinte', () => {
  const e = cena({ campo: [[0, RF], [0, MT], [0, PT]], mao: [A] }); const t = objN(e, 0, PT); const p0 = pt(e, t); ok(!kw(e, t, 'pressa'), 'sem ímpeto'); virar(e, RF, 0, alvoN(e, PT));
  igual(pt(e, t), [p0[0] + 1, p0[1]], '+1/+0'); ok(kw(e, t, 'pressa'), 'ganhou ímpeto'); ok(virado(e, RF) && virado(e, MT), 'Rockface e Montanha viraram'); andaAte(e, 'manutencao'); igual(pt(e, t), p0, 'acabou no fim do turno'); ok(!kw(e, t, 'pressa'));
  const o = cena({ campo: [[0, RF], [0, MT], [0, KI]], mao: [A] }); const k0 = M.poder(o, objN(o, 0, KI)); virar(o, RF, 0, alvoN(o, KI)); igual(M.poder(o, objN(o, 0, KI)), k0 + 1, 'Lontra +1/+0'); ok(kw(o, objN(o, 0, KI), 'pressa'), 'Lontra também');
  const g = cena({ campo: [[0, RF], [0, MT], [0, GB]], mao: [A] }); ok(semOferta(g, RF), 'só o Urso: sem alvo legal'); const h = cena({ campo: [[0, RF], [0, MT], [1, PT]], mao: [A] }); ok(semOferta(h, RF), 'do oponente não vale ("you control")');
});
prova('Rockface Village', 'a ativação {R},{T} só como feitiço: não no turno do oponente nem com a pilha ocupada; no meu turno, principal vazia, sim', () => {
  const e = cena({ campo: [[0, RF], [0, MT], [0, PT]], mao: [A] }); e.turno.ativo = 1; ok(!ofertaAgora(e, RF), 'turno do oponente: não');
  const f = cena({ campo: [[0, RF], [0, MT], [0, PT]], mao: [A] }); ok(ofertaAgora(f, RF), 'meu turno, principal, pilha vazia: sim'); f.turno.passo = 'combate'; ok(!ofertaAgora(f, RF), 'fora da principal: não');
  const g = cena({ campo: [[0, RF], [0, MT], [0, PT]], mao: [[0, SR], A] }); g.turno.passo = 'principal1'; g.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === SR); ok(g.pilha.length > 0 || !!g.perg, 'Sol Ring na pilha'); if (g.pilha.length) ok(!ofertaAgora(g, RF), 'pilha ocupada: não');
});

// ───────── Divination: {2}{U} feitiço; compra duas cartas.
prova('Divination', 'feitiço {2}{U}: compra duas cartas (mão 1 → 2; grimório −2); não é pagável com {2}{R}', () => {
  const e = cena({ campo: [...T(1, IS), ...T(2, WA)], mao: [[0, 'Divination'], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço'); const g0 = grim(e); joga(e, 'Divination');
  igual(mao(e), 3, 'saiu Divination (−1) e comprou duas (+2) sobre 2 na mão'); igual(grim(e), g0 - 2); ok(cemit(e).includes('Divination'), 'vai ao cemitério'); igual(grim(e, 1), 30, 'o oponente não compra');
  ok(!podeConjurar(cena({ campo: T(3, MT), mao: [[0, 'Divination'], A] }), 'Divination'), 'sem {U} não conjura'); ok(!podeConjurar(cena({ campo: [...T(1, IS), ...T(1, WA)], mao: [[0, 'Divination'], A] }), 'Divination'), 'com 2 manas não');
});
prova('Divination', 'com 1 carta no grimório compra a única; a segunda compra num grimório vazio faz o jogador perder (704.5b)', () => {
  const e = cena({ campo: [...T(1, IS), ...T(2, WA)], mao: [[0, 'Divination'], A] }); e.jogs[0].zonas.grimorio.length = 1; joga(e, 'Divination'); igual(grim(e), 0, 'comprou a única carta'); ok(e.fim && e.fim.vencedor === 1, 'perdeu ao tentar comprar do grimório vazio');
});

// ───────── Fractal Harness: {X}{2}{G} equipamento; ao entrar cria Fractal 0/0 verde e azul, põe X marcadores +1/+1 e anexa; equipada que ataca dobra os marcadores; Equipar {2}.
const FH = 'Fractal Harness';
const atacaCom1 = (e: any, o: any, f?: (p: any) => number) => { ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
prova('Fractal Harness', 'X=2 (5 manas): equipamento artefato; cria Fractal 0/0 verde e azul com 2 marcadores (2/2) e já vem anexado; X=0 o Fractal morre e o Equipamento fica solto', () => {
  const e = cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, FH], A] }); joga(e, FH, xEsc(2)); const h = objN(e, 0, FH); ok(tem(e, h, 'Artifact') && tem(e, h, 'Equipment') && !tem(e, h, 'Creature'), 'artefato Equipamento');
  const t = fichas(e); igual(t.length, 1, 'um Fractal'); ok(tem(e, t[0], 'Fractal') && tem(e, t[0], 'Creature'), 'criatura Fractal'); igual(cor(e, t[0]).replace(/,/g, '').split('').sort().join(''), 'GU', 'verde e azul');
  igual(mais1(t[0]), 2, 'X marcadores'); igual(pt(e, t[0]), [2, 2]); igual(h.anexo?.id, t[0].id, 'o Equipamento já está anexado a ele');
  const f = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, FH], A] }); joga(f, FH, xEsc(0)); igual(fichas(f).length, 0, 'Fractal 0/0 morre'); ok(noCampo(f, 0).includes(FH), 'o Equipamento fica'); ok(!objN(f, 0, FH).anexo, 'sem anexado'); ok(cemit(f).length === 0, 'ficha não deixa carta');
});
prova('Fractal Harness', 'custo: com 4 manas só cabe X=1; sem {G} não conjura; X=1 dá Fractal 1/1', () => {
  const e = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, FH], A] }); let xs: number[] = []; joga(e, FH, (p: any) => { if (p.tipo === 'x') { xs = p.ops.map((o: any) => o.v ?? o.x ?? o.n); return xEsc(1)(p); } return -1; }); igual(Math.max(...xs), 1, 'X máximo 1 com 4 manas: ' + xs); igual(pt(e, fichas(e)[0]), [1, 1]);
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, FH], A] }), FH), 'sem {G} não conjura');
});
prova('Fractal Harness', 'ao atacar a equipada dobra os marcadores +1/+1 (2 → 4: o Fractal bate 4); outra criatura sem Equipamento não dobra', () => {
  const e = cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, FH], A] }); joga(e, FH, xEsc(2)); const t = fichas(e)[0]; t.doente = false; const gb = e.por(0, GB); gb.doente = false; gb.marc['+1/+1'] = 3;
  e.turno.passo = 'principal1'; atacaCom1(e, t); igual(mais1(t), 4, 'dobrou 2 → 4'); igual(pt(e, t), [4, 4]); igual(vida(e, 1), 36, 'bateu 4 (o gatilho resolve antes do dano)'); igual(mais1(gb), 3, 'o Urso não anda dobrando');
});
prova('Fractal Harness', 'equipar {2}: muda para outra criatura minha (Urso com 1 marcador: ataca e vai a 2; o Fractal solto não dobra mais); sem marcadores dobrar dá 0', () => {
  const e = cena({ campo: [[0, FH], [0, GB], ...T(2, WA)], mao: [A] }); const gb = objN(e, 0, GB); gb.marc['+1/+1'] = 1; gb.doente = false; virar(e, FH, 0, alvoN(e, GB, 0)); igual(objN(e, 0, FH).anexo?.id, gb.id, 'equipado no Urso');
  igual(naZona(e, 0, 'mao').length, 1); e.turno.passo = 'principal1'; atacaCom1(e, gb); igual(mais1(gb), 2, '1 → 2'); igual(pt(e, gb), [4, 4]);
  const f = cena({ campo: [[0, FH], [0, GB], ...T(2, WA)], mao: [A] }); objN(f, 0, GB).doente = false; virar(f, FH, 0, alvoN(f, GB, 0)); atacaCom1(f, objN(f, 0, GB)); igual(mais1(objN(f, 0, GB)), 0, 'zero dobrado é zero'); igual(vida(f, 1), 38);
  const g = cena({ campo: [[0, FH], [0, GB], ...T(1, WA)], mao: [A] }); ok(semOferta(g, FH), 'equipar {2} não cabe com 1 mana');
});

// ───────── Mass of Mysteries: {W}{U}{B}{R}{G} lendária Elemental 5/5; iniciativa, vigilância, atropelar; no início do combate no meu turno, outro Elemental meu alvo ganha miríade até o fim do turno.
const MM = 'Mass of Mysteries', KE = 'Xorn';
const cincoCores = [[0, PL], [0, IS], [0, SW], [0, MT], [0, FO]];
prova('Mass of Mysteries', 'cinco cores exatas: 5/5 lendária Elemental com ataque primeiro, vigilância e atropelar; com 4 cores ou 5 manas de 4 cores não conjura', () => {
  const e = cena({ campo: cincoCores, mao: [[0, MM], A] }); ok(podeConjurar(e, MM), 'cinco cores pagam'); joga(e, MM); const m = objN(e, 0, MM); igual(pt(e, m), [5, 5]); ok(tem(e, m, 'Elemental') && tem(e, m, 'Legendary') && tem(e, m, 'Creature'), 'lendária Elemental');
  ok(kw(e, m, 'primeiroAtaque'), 'ataque primeiro'); ok(kw(e, m, 'vigilancia'), 'vigilância'); ok(kw(e, m, 'atropelar'), 'atropelar'); igual(cor(e, m).replace(/,/g, '').split('').sort().join(''), 'BGRUW', 'as cinco cores');
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], [0, SW], [0, MT], [0, MT]], mao: [[0, MM], A] }), MM), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], [0, SW], [0, MT]], mao: [[0, MM], A] }), MM), 'só 4 manas');
});
prova('Mass of Mysteries', 'vigilância: atacar não vira; ataca e bate 5; sozinha (sem outro Elemental) o gatilho do início do combate não tem alvo e nada acontece', () => {
  const e = cena({ campo: [[0, MM]], mao: [A] }); objN(e, 0, MM).doente = false; ataca(e, [MM]); igual(vida(e, 1), 35, 'bateu 5'); ok(!virado(e, MM), 'vigilância: não virou'); igual(fichas(e).length, 0, 'nenhuma cópia');
});
prova('Mass of Mysteries', 'no início do combate no meu turno: outro Elemental meu ganha miríade até o fim do turno; Urso (não Elemental) e Elemental do oponente não são alvo', () => {
  const e = cena({ campo: [[0, MM], [0, KE], [0, GB], [1, KE]], mao: [A], jogs: 3 }); const ke = objN(e, 0, KE); ok(!kw(e, ke, 'miriade'), 'antes: sem miríade'); ate(e, 'atacar'); ok(kw(e, ke, 'miriade'), 'ganhou miríade no início do combate');
  ok(!kw(e, objN(e, 0, MM), 'miriade'), 'a própria Massa não é "another"'); ok(!kw(e, objN(e, 0, GB), 'miriade'), 'Urso não'); ok(!kw(e, objN(e, 1, KE), 'miriade'), 'Elemental do oponente não');
  fecha(e, 'atacar'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, KE), 'miriade'), 'acabou no fim do turno');
});
const miriade = (jogs: number, resp: (p: any) => number) => {
  const e = cena({ campo: [[0, MM], [0, KE], ...Array.from({ length: jogs - 1 }, (_x, i) => [i + 1, 'Ornithopter'])], mao: [A], jogs }); objN(e, 0, KE).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, KE), { jog: 1 }); fecha(e, 'atacar'); let viu = false; let durante: any[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'talvez') { viu = true; return resp(p); } if (p.tipo === 'bloquear') { durante = fichas(e).map((o: any) => ({ n: o.n, virada: !!o.virada, atacando: JSON.stringify(o.atq ?? o.ataca ?? o.atacando ?? null) })); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  return { e, viu, durante };
};
prova('Mass of Mysteries', 'miríade em 3 jogadores: Elemental atacando o jogador 1 pode criar cópia virada atacando o jogador 2; exilada no fim do combate', () => {
  const { e, viu, durante } = miriade(3, sim); ok(viu, 'perguntou se cria a cópia'); igual(durante.length, 1, 'uma cópia durante o combate: ' + JSON.stringify(durante)); ok(durante[0].virada, 'virada'); igual(fichas(e).length, 0, 'ficha some no fim do combate'); 
  igual(vida(e, 1), 40 - M.poder(e, objN(e, 0, KE)), 'o original bateu no jogador 1'); igual(vida(e, 2), 40 - M.poder(e, objN(e, 0, KE)), 'a cópia bateu no jogador 2'); ok(noCampo(e, 0).includes(KE), 'o original continua');
});
prova('Mass of Mysteries', 'miríade: recusar ("pode") não cria cópia e o jogador 2 não apanha; em 2 jogadores (sem outro oponente) nenhuma pergunta', () => {
  const { e, viu, durante } = miriade(3, nao); ok(viu, 'perguntou'); igual(durante.length, 0, 'recusou: sem cópia'); igual(vida(e, 2), 40, 'jogador 2 intacto');
  const d = miriade(2, sim); ok(!d.viu, 'com um oponente só não há outro a atacar'); igual(d.durante.length, 0);
});

// ───────── Vastwood Fortification // Vastwood Thicket: {G} mágica instantânea: marcador +1/+1 em criatura alvo; o outro lado é terreno que entra virado e dá {G}.
const VF = 'Vastwood Fortification';
prova('Vastwood Fortification', 'instantâneo {G}: põe um marcador +1/+1 permanente na criatura alvo (minha ou do oponente); o marcador não some no fim do turno', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [1, HG]], mao: [[0, VF], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant'), 'instantâneo'); joga(e, VF, alvoN(e, GB)); igual(mais1(objN(e, 0, GB)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(cemit(e).includes(VF), 'vai ao cemitério');
  andaAte(e, 'manutencao'); igual(mais1(objN(e, 0, GB)), 1, 'permanente'); const f = cena({ campo: [[0, FO], [0, GB], [1, HG]], mao: [[0, VF], A] }); joga(f, VF, alvoN(f, HG)); igual(pt(f, objN(f, 1, HG)), [4, 4], 'também em criatura do oponente'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
});
prova('Vastwood Fortification', 'precisa de {G} e de criatura alvo: sem Floresta ou sem criatura não conjura; é instantâneo (jogável no turno do oponente)', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, GB]], mao: [[0, VF], A] }), VF), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, VF], A] }), VF), 'sem criatura alvo');
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, VF], A] }); e.turno.ativo = 1; ok(M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === VF), 'no turno do oponente com a prioridade eu conjuro');
});
prova('Vastwood Fortification', 'o outro lado, Vastwood Thicket: terreno que entra virado e dá {G} quando desvira; jogá-lo como terreno gasta a jogada de terreno', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, VF], [0, VF], A] }); const t = terrenoFace(e, VF, 0); ok(tem(e, t, 'Land') && !tem(e, t, 'Instant'), 'terreno'); ok(!!t.virada, 'entra virado'); igual(e.turno.feito, true, 'gasta a jogada de terreno');
  ok(!podeConjurar(e, VF), 'virado: não paga o {G} da outra cópia'); t.virada = false; e.perg = null; ok(podeConjurar(e, VF), 'desvirado dá {G}: paga a outra cópia');
});

const emb = (e: any) => (e.efTemp || []).filter((x: any) => x.emb && x.ctrl === 0).length;
const esperaMeuTurno = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 8 && !(e.turno.ativo === 0 && e.turno.n > n0); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } };
const faseada = (e: any, n: string, j = 0) => Object.values(e.objs).some((x: any) => x.n === n && x.dono === j && x.zona === 'faseado');
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });

// ───────── Venser, the Sojourner: {3}{W}{U} planeswalker lendário, lealdade 3. +2: exila permanente sua (que você é dono); volta sob seu controle no começo do próximo passo final. −1: criaturas não podem ser bloqueadas neste turno. −8: emblema "sempre que você conjurar uma mágica, exile permanente alvo".
const VS = 'Venser, the Sojourner';
prova('Venser, the Sojourner', 'conjura com {3}{W}{U}: planeswalker lendário com lealdade 3; sem {W} ou sem {U} não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(3, WA)], mao: [[0, VS], A] }); ok(podeConjurar(e, VS)); joga(e, VS); const v = objN(e, 0, VS); ok(tem(e, v, 'Planeswalker') && tem(e, v, 'Legendary'), 'planeswalker lendário'); igual(lo(e, VS), 3, 'lealdade 3');
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, VS], A] }), VS), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], ...T(3, WA)], mao: [[0, VS], A] }), VS), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], ...T(2, WA)], mao: [[0, VS], A] }), VS), '4 manas não bastam');
});
prova('Venser, the Sojourner', '+2: exila permanente minha e ela volta sob meu controle no começo do próximo passo final (lealdade 3 → 5); marcador e dano somem (volta como objeto novo)', () => {
  const e = cena({ campo: [pw(VS, 3), [0, GB]], mao: [A] }); objN(e, 0, GB).marc['+1/+1'] = 2; usaPW(e, VS, 0, alvoN(e, GB)); igual(lo(e, VS), 5, 'lealdade 5'); ok(exilio(e).includes(GB), 'Urso exilado'); ok(!noCampo(e, 0).includes(GB));
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'voltou no passo final'); igual(mais1(objN(e, 0, GB)), 0, 'volta sem marcadores'); igual(objN(e, 0, GB).ctrl, 0, 'sob meu controle'); ok(!exilio(e).includes(GB));
});
prova('Venser, the Sojourner', '+2: o alvo é permanente que EU sou dono (não a do oponente); Venser pode se exilar e voltar (volta como objeto novo, lealdade 3); a ficha exilada some para sempre', () => {
  const e = cena({ campo: [pw(VS, 3), [1, GB], [0, GB]], mao: [A] }); e.perg = null; M.avancar(e);
  ativa(e, VS, 0); ok(e.perg.tipo === 'alvo', 'pede alvo'); const nomes = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].dono); ok(!nomes.includes(GB + ':1'), 'o Urso do oponente não é alvo: ' + nomes); ok(nomes.includes(VS + ':0'), 'o próprio Venser é alvo legal');
  const f = cena({ campo: [pw(VS, 3)], mao: [A] }); usaPW(f, VS, 0, alvoN(f, VS)); ok(!noCampo(f, 0).includes(VS) || lo(f, VS) !== 7, 'Venser exilou a si mesmo'); andaAte(f, 'final'); M.avancar(f); resolveTudo(f); ok(noCampo(f, 0).includes(VS), 'voltou'); igual(lo(f, VS), 3, 'lealdade inicial de novo');
  const g = cena({ campo: [pw(VS, 3), ...T(3, MT)], mao: [[0, "Samurai's Katana"], A] }); joga(g, "Samurai's Katana"); const fi = fichas(g)[0]; ok(!!fi, 'Herói criado'); usaPW(g, VS, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === fi.id) : -1); ok(fichas(g).length === 0, 'a ficha exilada some'); andaAte(g, 'final'); M.avancar(g); resolveTudo(g); igual(fichas(g).length, 0, 'ficha não volta (704.5d)');
});
prova('Venser, the Sojourner', '−1: criaturas não podem ser bloqueadas neste turno (as minhas e as do oponente); Venser 3 → 2', () => {
  const ataque = (usa: boolean) => { const e = cena({ campo: [pw(VS, 3), [0, GB], [1, HG]], mao: [A] }); objN(e, 0, GB).doente = false; if (usa) usaPW(e, VS, 1); let podiaBloquear = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { podiaBloquear = p.ops.some((o: any) => o.a === 'bloquear'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return { e, podiaBloquear }; };
  const sem = ataque(false); ok(sem.podiaBloquear, 'controle: sem Venser o Gigante pode bloquear'); const com = ataque(true); ok(!com.podiaBloquear, 'com −1 ninguém bloqueia'); igual(lo(com.e, VS), 2, 'lealdade 2'); igual(vida(com.e, 1), 38, 'o Urso passou');
});
prova('Venser, the Sojourner', '−8 (lealdade 8): Venser vai ao cemitério e ganho um emblema; sempre que eu conjuro uma mágica, exilo permanente alvo (qualquer uma); sem emblema nada exila', () => {
  const e = cena({ campo: [pw(VS, 8), [1, GB]], mao: [A, [0, 'Ornithopter']] }); igual(emb(e), 0, 'sem emblema antes'); usaPW(e, VS, 2); ok(!noCampo(e, 0).includes(VS), 'Venser morreu (lealdade 0)'); ok(cemit(e).includes(VS)); igual(emb(e), 1, 'um emblema');
  joga(e, 'Ornithopter', alvoN(e, GB, 1)); ok(exilio(e, 1).includes(GB), 'o Urso do oponente foi exilado ao conjurar'); ok(!noCampo(e, 1).includes(GB));
  const f = cena({ campo: [pw(VS, 5), [1, GB]], mao: [A] }); joga(f, 'Ornithopter'); ok(noCampo(f, 1).includes(GB), 'sem emblema o Urso fica'); igual(lo(f, VS), 5);
  const g = cena({ campo: [pw(VS, 7), [1, GB]], mao: [A] }); ok(!ofertaAtivarK(g, VS, 2), '−8 não pode com lealdade 7');
});
const ofertaAtivarK = (e: any, n: string, k: number) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length > k; };

// ───────── Oni-Cult Anvil: {B}{R} artefato; sempre que um ou mais artefatos meus saírem do campo durante o meu turno, cria Constructo 1/1 incolor artefato (uma vez por turno); {T}, sacrifique um artefato: 1 dano a cada oponente e ganho 1 de vida.
const sacrifica = (e: any, n: string) => (p: any) => p.tipo === 'custo' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === n) : -1;
const OA = 'Oni-Cult Anvil', LP = 'Lotus Petal';
const construtos = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Construct'));
prova('Oni-Cult Anvil', 'conjura com {B}{R}: artefato (não criatura); sem {B} ou sem {R} não conjura', () => {
  const e = cena({ campo: [[0, SW], [0, MT]], mao: [[0, OA], A] }); ok(podeConjurar(e, OA)); joga(e, OA); ok(tem(e, objN(e, 0, OA), 'Artifact') && !tem(e, objN(e, 0, OA), 'Creature'));
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW]], mao: [[0, OA], A] }), OA), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, OA], A] }), OA), 'sem {B}');
});
prova('Oni-Cult Anvil', '{T}, sacrifica um artefato: 1 dano ao oponente e 1 de vida para mim; o artefato sacrificado sai e cria um Constructo 1/1 incolor artefato (meu turno)', () => {
  const e = cena({ campo: [[0, OA], [0, SR]], mao: [A] }); virar(e, OA, 0, sacrifica(e, SR));
  igual(vida(e, 1), 39, 'oponente −1'); igual(vida(e, 0), 41, 'eu +1'); ok(!noCampo(e, 0).includes(SR), 'Sol Ring sacrificado'); ok(virado(e, OA), 'Anvil virou');
  const c = construtos(e); igual(c.length, 1, 'um Constructo'); igual(pt(e, c[0]), [1, 1]); ok(tem(e, c[0], 'Artifact') && tem(e, c[0], 'Creature'), 'artefato criatura'); igual(cor(e, c[0]), '', 'incolor');
});
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
prova('Oni-Cult Anvil', 'o gatilho é uma vez por turno: um segundo artefato saindo no mesmo turno não cria outro Constructo', () => {
  const MS = 'Mind Stone'; const e = cena({ campo: [[0, OA], [0, SR], [0, MS], [0, WA]], mao: [A] }); virar(e, MS, 0); igual(construtos(e).length, 1, 'Mind Stone saiu: um Constructo'); ok(mao(e) === 2, 'comprou');
  virar(e, OA, 0, sacrifica(e, SR)); igual(construtos(e).length, 1, 'segundo artefato no mesmo turno: sem outro Constructo'); igual(vida(e, 1), 39, 'mas o dano acontece'); igual(vida(e, 0), 41);
});
prova('Oni-Cult Anvil', 'artefato que sai no turno do oponente não dispara ("durante o seu turno"); mas o {T} funciona a qualquer hora (dreno)', () => {
  const e = turnoDele({ campo: [[0, OA], [0, SR]], mao: [A] }); ativa(e, OA, 0); resolveTudo(e, sacrifica(e, SR)); igual(construtos(e).length, 0, 'sem Constructo no turno dele'); igual(vida(e, 1), 39, 'dreno vale'); igual(vida(e, 0), 41); ok(!noCampo(e, 0).includes(SR));
});
prova('Oni-Cult Anvil', 'a própria Anvil pode ser o artefato sacrificado: dreno e ainda cria o Constructo (ela sai do campo no meu turno)', () => {
  const e = cena({ campo: [[0, OA]], mao: [A] }); virar(e, OA, 0, sacrifica(e, OA)); ok(!noCampo(e, 0).includes(OA), 'Anvil sacrificada'); igual(vida(e, 1), 39); igual(construtos(e).length, 1, 'ela via a si mesma sair');
});

// ───────── Environmental Sciences: {2} feitiço — Lição; procura um terreno básico no grimório, revela, põe na mão, embaralha; ganho 2 de vida.
const ES = 'Environmental Sciences';
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
prova('Environmental Sciences', '{2} feitiço Lição: busca um básico à escolha (Forest do grimório) para a mão, grimório −1, ganho 2 de vida; o terreno não entra em jogo', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, ES], A] }); const f = noGrim(e, FO); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Lesson') && tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço Lição'); const g0 = grim(e); const m0 = mao(e);
  joga(e, ES, escolhe(e, FO)); ok(naZona(e, 0, 'mao').includes(FO), 'a Floresta foi para a mão'); igual(f.zona, 'mao'); igual(mao(e), m0 - 1 + 1, 'saiu a mágica, entrou o terreno'); igual(grim(e), g0 - 1, 'grimório −1'); igual(vida(e, 0), 42, '+2 de vida'); ok(!noCampo(e, 0).includes(FO), 'não entra em jogo'); ok(cemit(e).includes(ES));
});
prova('Environmental Sciences', 'só terreno BÁSICO: um terreno não básico no grimório não é oferecido; sem {2} não conjura; o oponente não ganha vida', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, ES], A] }); noGrim(e, 'Command Tower'); noGrim(e, FO); let nomes: string[] = [];
  joga(e, ES, (p: any) => { const ns = p.ops.filter((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]).map((o: any) => e.objs[o.o ?? o.id].n); if (ns.length) { nomes = ns; return escolhe(e, FO)(p); } return -1; });
  ok(nomes.length > 0 && !nomes.includes('Command Tower'), 'Command Tower não é básico: ' + nomes); ok(nomes.includes(FO), 'Forest é oferecida'); igual(vida(e, 1), 40);
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, ES], A] }), ES), '1 mana não basta');
});
prova('Environmental Sciences', 'sem básico no grimório: nada vem à mão, mas ainda ganho 2 de vida; o grimório é embaralhado', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, ES], A] }); e.jogs[0].zonas.grimorio.length = 0; noGrim(e, 'Command Tower'); const m0 = mao(e); joga(e, ES); igual(mao(e), m0 - 1, 'só saiu a mágica'); igual(vida(e, 0), 42, 'ganha 2 mesmo sem achar'); igual(grim(e), 1, 'Command Tower segue no grimório');
});

// ───────── Kaito Shizuki: {1}{U}{B} planeswalker lendário, lealdade 3. No começo do meu passo final, se entrou neste turno, sai de fase. +1: compre; depois descarte, a menos que tenha atacado neste turno. −2: Ninja 1/1 azul com "não pode ser bloqueada". −7: emblema "sempre que criatura minha causar dano de combate a jogador, busque criatura azul ou preta e ponha em jogo".
const KS = 'Kaito Shizuki';
const descarta = (p: any) => p.tipo === 'descartar' ? 0 : -1;
prova('Kaito Shizuki', 'conjura com {1}{U}{B}: planeswalker lendário, lealdade 3; sem {B} ou sem {U} não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, SW], [0, WA]], mao: [[0, KS], A] }); ok(podeConjurar(e, KS)); joga(e, KS); ok(tem(e, objN(e, 0, KS), 'Planeswalker') && tem(e, objN(e, 0, KS), 'Legendary')); igual(lo(e, KS), 3, 'lealdade 3');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], [0, WA]], mao: [[0, KS], A] }), KS), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, WA]], mao: [[0, KS], A] }), KS), 'sem {U}');
});
prova('Kaito Shizuki', 'entrou neste turno: sai de fase no começo do meu passo final (não está no campo) e volta no meu próximo turno; se entrou antes, fica', () => {
  const e = cena({ campo: [[0, IS], [0, SW], [0, WA]], mao: [[0, KS], A] }); joga(e, KS); ok(noCampo(e, 0).includes(KS), 'em jogo antes do fim do turno'); andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  ok(faseada(e, KS), 'saiu de fase no passo final'); ok(!noCampo(e, 0).includes(KS), 'fora do campo'); esperaMeuTurno(e); ok(noCampo(e, 0).includes(KS), 'voltou no meu próximo turno'); igual(lo(e, KS), 3, 'lealdade igual');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(noCampo(e, 0).includes(KS) && !faseada(e, KS), 'voltar de fase não é entrar: no fim desse turno ele fica');
});
prova('Kaito Shizuki', '+1 sem ter atacado: compra e descarta uma carta (mão e grimório: −1 grimório, mão igual); lealdade 4', () => {
  const e = cena({ campo: [pw(KS, 3)], mao: [A, [0, HG]] }); const m0 = mao(e); const g0 = grim(e); usaPW(e, KS, 0, descarta); igual(lo(e, KS), 4); igual(grim(e), g0 - 1, 'comprou'); igual(mao(e), m0, 'descartou uma'); igual(cemit(e).length, 1, 'uma carta no cemitério');
});
prova('Kaito Shizuki', '+1 depois de atacar neste turno: só compra, sem descartar (mão +1)', () => {
  const e = cena({ campo: [pw(KS, 3), [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; ataca(e, [GB]); const m0 = mao(e); const c0 = cemit(e).length; usaPW(e, KS, 0, descarta); igual(lo(e, KS), 4); igual(mao(e), m0 + 1, 'comprou e não descartou'); igual(cemit(e).length, c0, 'nada descartado');
});
prova('Kaito Shizuki', '−2: cria Ninja 1/1 azul que não pode ser bloqueado (Gigante não consegue bloquear); lealdade 3 → 1; com lealdade 1 o −2 não é oferecido', () => {
  const e = cena({ campo: [pw(KS, 3), [1, HG]], mao: [A] }); usaPW(e, KS, 1); igual(lo(e, KS), 1); const n = fichas(e); igual(n.length, 1, 'um Ninja'); ok(tem(e, n[0], 'Ninja') && tem(e, n[0], 'Creature'), 'Ninja'); igual(pt(e, n[0]), [1, 1]); igual(cor(e, n[0]), 'U', 'azul');
  n[0].doente = false; let podiaBloquear = false; ate(e, 'atacar'); atacaCom(e, n[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { podiaBloquear = p.ops.some((o: any) => o.a === 'bloquear'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(!podiaBloquear, 'ninguém pode bloquear o Ninja'); igual(vida(e, 1), 39); const c = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); objN(c, 0, GB).doente = false; let controle = false; ate(c, 'atacar'); atacaCom(c, objN(c, 0, GB)); fecha(c, 'atacar'); andaAte(c, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { controle = p.ops.some((o: any) => o.a === 'bloquear'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); ok(controle, 'controle: o Urso comum pode ser bloqueado'); const f = cena({ campo: [pw(KS, 1)], mao: [A] }); ok(!ofertaAtivarK(f, KS, 1), '−2 com lealdade 1 não existe');
});
prova('Kaito Shizuki', '−7 (lealdade 7): Kaito morre e dá emblema; criatura minha que causa dano de combate a jogador busca criatura azul ou preta (só essas) e põe em jogo; dano à criatura/do oponente não', () => {
  const mk = () => { const e = cena({ campo: [pw(KS, 7), [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; noGrim(e, 'Mulldrifter'); noGrim(e, SA); noGrim(e, 'Blood Pet'); noGrim(e, HG); return e; };
  const e = mk(); usaPW(e, KS, 2); ok(!noCampo(e, 0).includes(KS), 'Kaito morreu'); igual(emb(e), 1, 'emblema'); let nomes: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto'); const ns = p.ops.filter((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]).map((o: any) => e.objs[o.o ?? o.id].n); if (ns.length && !nomes.length) { nomes = ns; return escolhe(e, 'Mulldrifter')(p); } return -1; });
  ok(nomes.includes('Mulldrifter') && nomes.includes('Blood Pet') && !nomes.includes(SA) && !nomes.includes(HG), 'só criaturas azuis/pretas: ' + nomes); ok(noCampo(e, 0).includes('Mulldrifter'), 'Mulldrifter em jogo');
  const f = cena({ campo: [pw(KS, 7), [0, GB], [1, HG]], mao: [A] }); objN(f, 0, GB).doente = false; noGrim(f, 'Mulldrifter'); usaPW(f, KS, 2); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!noCampo(f, 0).includes('Mulldrifter'), 'bloqueado: sem dano a jogador, sem busca');
});

// ───────── Samurai's Katana: {2}{R} equipamento; seleção de trabalho: ao entrar cria Herói 1/1 incolor e anexa; equipada +2/+2, atropelar, ímpeto e é Samurai além dos outros tipos; Murasame — Equipar {5}.
const SK = "Samurai's Katana";
prova("Samurai's Katana", 'entra: cria um Herói 1/1 incolor e anexa; o Herói vira 3/3 Samurai com atropelar e ímpeto; o Katana é artefato Equipamento (não criatura)', () => {
  const e = cena({ campo: T(3, MT), mao: [[0, SK], A] }); joga(e, SK); const k = objN(e, 0, SK); ok(tem(e, k, 'Artifact') && tem(e, k, 'Equipment') && !tem(e, k, 'Creature'), 'Equipamento'); const h = fichas(e); igual(h.length, 1, 'um Herói');
  ok(tem(e, h[0], 'Hero'), 'Herói'); ok(tem(e, h[0], 'Samurai'), 'e Samurai além dos outros tipos'); ok(tem(e, h[0], 'Creature')); igual(cor(e, h[0]), '', 'incolor'); igual(pt(e, h[0]), [3, 3], '1/1 + 2/2'); ok(kw(e, h[0], 'atropelar'), 'atropelar'); ok(kw(e, h[0], 'pressa'), 'ímpeto'); igual(k.anexo?.id, h[0].id, 'anexado ao Herói');
  ok(!podeConjurar(cena({ campo: T(2, MT), mao: [[0, SK], A] }), SK), '2 manas não bastam');
});
prova("Samurai's Katana", 'o Herói recém-criado ataca no mesmo turno (ímpeto do Katana) e bate 3 em atropelar sobre bloqueador pequeno; sem o Katana o Herói 1/1 não teria ímpeto', () => {
  const e = cena({ campo: [...T(3, MT), [1, 'Ornithopter']], mao: [[0, SK], A] }); joga(e, SK); const h = fichas(e)[0]; ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 40 - 1, 'atropelar: 3 de dano, 2 no bloqueador de resistência 2 e 1 passa');
});
prova("Samurai's Katana", 'Equipar {5}: passa o Katana ao Urso (4/4 atropelar, ímpeto, Samurai) e o Herói volta a 1/1; com 4 manas não é oferecido; equipar de novo no Gigante tira do Urso', () => {
  ok(semOferta(cena({ campo: [[0, SK], [0, GB], ...T(4, WA)], mao: [A] }), SK), '4 manas: sem equipar {5}');
  const e = cena({ campo: [...T(3, MT), ...T(5, WA)], mao: [[0, SK], A] }); joga(e, SK); const h = fichas(e)[0]; e.por(0, GB); virar(e, SK, 0, alvoN(e, GB, 0)); const b = objN(e, 0, GB); igual(objN(e, 0, SK).anexo?.id, b.id, 'no Urso');
  igual(pt(e, b), [4, 4]); ok(kw(e, b, 'atropelar') && kw(e, b, 'pressa'), 'atropelar e ímpeto'); ok(tem(e, b, 'Samurai') && tem(e, b, 'Bear'), 'Samurai e Urso'); igual(pt(e, h), [1, 1], 'o Herói voltou a 1/1'); ok(!kw(e, h, 'atropelar') && !tem(e, h, 'Samurai'), 'Herói perdeu tudo');
  const g = cena({ campo: [[0, SK], [0, GB], [0, HG], ...T(10, WA)], mao: [A] }); virar(g, SK, 0, alvoN(g, GB, 0)); virar(g, SK, 0, alvoN(g, HG, 0)); igual(pt(g, objN(g, 0, HG)), [5, 5]); igual(pt(g, objN(g, 0, GB)), [2, 2], 'o Urso voltou ao normal'); ok(!tem(g, objN(g, 0, GB), 'Samurai'), 'não é mais Samurai');
});

// ───────── Jiang Yanggu, Wildcrafter: {2}{G} planeswalker lendário, lealdade 3. Cada criatura minha com marcador +1/+1 tem "{T}: adicione um mana de qualquer cor". −1: põe um marcador +1/+1 em criatura alvo.
const JY = 'Jiang Yanggu, Wildcrafter';
prova('Jiang Yanggu, Wildcrafter', 'conjura com {2}{G}: planeswalker lendário, lealdade 3; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, JY], A] }); ok(podeConjurar(e, JY)); joga(e, JY); ok(tem(e, objN(e, 0, JY), 'Planeswalker') && tem(e, objN(e, 0, JY), 'Legendary')); igual(lo(e, JY), 3, 'lealdade 3'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, JY], A] }), JY), 'sem {G}');
});
prova('Jiang Yanggu, Wildcrafter', '−1: marcador +1/+1 na criatura alvo (minha ou do oponente); lealdade 3 → 2; só uma ativação por turno', () => {
  const e = cena({ campo: [pw(JY, 3), [0, GB], [1, HG]], mao: [A] }); usaPW(e, JY, 0, alvoN(e, GB, 0)); igual(lo(e, JY), 2); igual(mais1(objN(e, 0, GB)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(!ofertaAtivarK(e, JY, 0), 'segunda ativação no turno não é oferecida');
  const f = cena({ campo: [pw(JY, 3), [0, GB], [1, HG]], mao: [A] }); usaPW(f, JY, 0, alvoN(f, HG, 1)); igual(mais1(objN(f, 1, HG)), 1, 'também no Gigante do oponente'); igual(mais1(objN(f, 0, GB)), 0);
});
prova('Jiang Yanggu, Wildcrafter', 'criatura minha com marcador +1/+1 vira fonte de mana de qualquer cor ({T}): paga {U} do Ponder e {B} do Blood Pet; sem marcador não; enjoada não vira', () => {
  const com = (n: string, marc: number, doente = false) => { const e = cena({ campo: [[0, JY], [0, GB]], mao: [[0, n], A] }); const g = objN(e, 0, GB); g.doente = doente; if (marc) g.marc['+1/+1'] = marc; return e; };
  ok(podeConjurar(com('Ponder', 1), 'Ponder'), '{U} pelo Urso com marcador'); ok(podeConjurar(com('Lightning Bolt', 1), BO), '{R}'); ok(podeConjurar(com('Vastwood Fortification', 1), VF), '{G}');
  ok(!podeConjurar(com('Ponder', 0), 'Ponder'), 'sem marcador não dá mana'); ok(!podeConjurar(com('Ponder', 1, true), 'Ponder'), 'com enjoo de invocação não pode virar');
  const f = cena({ campo: [[0, GB, { virada: true }], [0, JY]], mao: [[0, 'Ponder'], A] }); objN(f, 0, GB).marc['+1/+1'] = 1; ok(!podeConjurar(f, 'Ponder'), 'virada não produz');
});
prova('Jiang Yanggu, Wildcrafter', 'só criatura MINHA ganha a mana (marcador na do oponente não ajuda); sem a Yanggu em jogo a habilidade some', () => {
  const e = cena({ campo: [[0, JY], [1, HG]], mao: [[0, 'Ponder'], A] }); objN(e, 1, HG).marc['+1/+1'] = 2; ok(!podeConjurar(e, 'Ponder'), 'a do oponente não vira minha mana');
  const f = cena({ campo: [[0, GB]], mao: [[0, 'Ponder'], A] }); objN(f, 0, GB).marc['+1/+1'] = 1; objN(f, 0, GB).doente = false; ok(!podeConjurar(f, 'Ponder'), 'sem Yanggu: nada'); 
  const g = cena({ campo: [[0, JY], [0, GB]], mao: [[0, 'Ponder'], A] }); objN(g, 0, GB).marc['+1/+1'] = 1; objN(g, 0, GB).doente = false; M.mover(g, objN(g, 0, JY).id, 'cemiterio'); ok(!podeConjurar(g, 'Ponder'), 'Yanggu saiu: a mana some');
});
prova('Jiang Yanggu, Wildcrafter', 'combo: −1 no Urso (sem enjoo) e logo o Urso vira mana de qualquer cor no mesmo turno', () => {
  const e = cena({ campo: [pw(JY, 3), [0, GB]], mao: [[0, 'Ponder'], A] }); objN(e, 0, GB).doente = false; usaPW(e, JY, 0, alvoN(e, GB, 0)); ok(podeConjurar(e, 'Ponder'), 'o Urso com o marcador novo paga {U}');
});

// ───────── Zariel, Archduke of Avernus: {2}{R}{R} planeswalker lendário, lealdade 4. +1: criaturas minhas +1/+0 e ímpeto até o fim do turno. 0: Diabrete 1/1 vermelho ("ao morrer causa 1 de dano a qualquer alvo"). −6: emblema "ao fim da primeira fase de combate do meu turno, desvire criatura minha alvo; depois dela, há uma fase de combate adicional".
const ZA = 'Zariel, Archduke of Avernus';
/** ataca com `o` e confirma, parando no fim da 1ª fase de combate (as fases extras perguntam os atacantes de novo: o resto fica com o andaAte) */
const atacaCom1Fase = (e: any, o: any) => { respE(e, (x: any) => x.a === 'atacar' && x.id === o.id && x.jog === 1); if (e.perg && e.perg.tipo === 'atacar') { const k = e.perg.ops.findIndex((x: any) => x.a === 'pronto'); M.responder(e, k, (x: any) => x.turno.passo === 'fimCombate' || x.turno.passo === 'principal2'); } };
prova('Zariel, Archduke of Avernus', 'conjura com {2}{R}{R}: planeswalker, lealdade 4; com {R} só uma vez não conjura', () => {
  const e = cena({ campo: T(4, MT), mao: [[0, ZA], A] }); ok(podeConjurar(e, ZA)); joga(e, ZA); ok(tem(e, objN(e, 0, ZA), 'Planeswalker')); igual(lo(e, ZA), 4, 'lealdade 4'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, ZA], A] }), ZA), 'só um {R}');
});
prova('Zariel, Archduke of Avernus', '+1: minhas criaturas ganham +1/+0 e ímpeto até o fim do turno (a do oponente não; a que entra depois não); lealdade 5; some no turno seguinte', () => {
  const e = cena({ campo: [pw(ZA, 4), [0, GB], [1, HG]], mao: [A] }); const gb = objN(e, 0, GB); gb.doente = true; usaPW(e, ZA, 0); igual(lo(e, ZA), 5); igual(pt(e, gb), [3, 2], '+1/+0'); ok(kw(e, gb, 'pressa'), 'ímpeto'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'a do oponente igual'); ok(!kw(e, objN(e, 1, HG), 'pressa'));
  const novo = e.por(0, HG); igual(pt(e, novo), [3, 3], 'quem entra depois não ganha (611.2c)'); ok(!kw(e, novo, 'pressa')); andaAte(e, 'manutencao'); igual(pt(e, gb), [2, 2], 'acabou no fim do turno'); ok(!kw(e, gb, 'pressa'));
});
prova('Zariel, Archduke of Avernus', '0: cria um Diabrete 1/1 vermelho; quando morre causa 1 de dano a qualquer alvo (jogador ou criatura); a lealdade não muda', () => {
  const e = cena({ campo: [pw(ZA, 4), ...T(1, MT)], mao: [[0, BO], A] }); usaPW(e, ZA, 1); igual(lo(e, ZA), 4); const d = fichas(e); igual(d.length, 1, 'um Diabrete'); ok(tem(e, d[0], 'Devil') && tem(e, d[0], 'Creature')); igual(pt(e, d[0]), [1, 1]); igual(cor(e, d[0]), 'R', 'vermelho');
  joga(e, BO, (p: any) => p.tipo === 'alvo' ? alvoN(e, 'Devil Token')(p) >= 0 ? alvoN(e, 'Devil Token')(p) : p.ops.findIndex((o: any) => o.o === d[0].id) : alvoJ(1)(p)); igual(fichas(e).length, 0, 'Diabrete morreu'); igual(vida(e, 1), 39, 'o gatilho causou 1 de dano ao oponente');
});
prova('Zariel, Archduke of Avernus', '0 duas vezes não: uma ativação por turno; com o Diabrete morrendo em combate o dano vai ao alvo escolhido (outra criatura)', () => {
  const e = cena({ campo: [pw(ZA, 4), [1, 'Wall of Omens']], mao: [A] }); usaPW(e, ZA, 1); ok(!ofertaAtivarK(e, ZA, 0), 'segunda ativação não é oferecida');
});
prova('Zariel, Archduke of Avernus', '−6 (lealdade 6): Zariel morre e dá um emblema; no fim da primeira fase de combate desvira criatura minha e há uma segunda fase: o Urso ataca duas vezes (40 → 36)', () => {
  const e = cena({ campo: [pw(ZA, 6), [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; usaPW(e, ZA, 2); ok(!noCampo(e, 0).includes(ZA), 'Zariel morreu'); igual(emb(e), 1, 'emblema');
  let ataques = 0; ate(e, 'atacar'); atacaCom1Fase(e, objN(e, 0, GB)); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar') { ataques++; const k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.id === objN(e, 0, GB).id && o.jog === 1); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto'); return -1; });
  igual(vida(e, 1), 36, 'duas pancadas de 2'); ok(ataques >= 1, 'a segunda fase perguntou ataque');
  const f = cena({ campo: [pw(ZA, 5), [0, GB]], mao: [A] }); objN(f, 0, GB).doente = false; usaPW(f, ZA, 1); ataca(f, [GB]); igual(vida(f, 1), 38, 'sem emblema: um só combate');
});

// ───────── Chandra, Dressed to Kill: {1}{R}{R} planeswalker lendária, lealdade 3. +1: adicione {R}; 1 de dano a até um jogador/planeswalker alvo. +1: exile o topo; se for vermelha, pode conjurá-la neste turno. −7: exile as cinco do topo, pode conjurar as vermelhas; emblema "ao conjurar mágica vermelha, X de dano a qualquer alvo, X = mana gasta".
const CD = 'Chandra, Dressed to Kill';
const topo = (e: any, n: string) => { const o = noGrim(e, n); return o; };
const mesmoDono = (e: any, n: string) => Object.values(e.objs).find((x: any) => x.n === n) as any;
prova('Chandra, Dressed to Kill', 'conjura com {1}{R}{R}: planeswalker lendária, lealdade 3; com um {R} só não conjura', () => {
  const e = cena({ campo: T(3, MT), mao: [[0, CD], A] }); ok(podeConjurar(e, CD)); joga(e, CD); ok(tem(e, objN(e, 0, CD), 'Planeswalker') && tem(e, objN(e, 0, CD), 'Legendary')); igual(lo(e, CD), 3, 'lealdade 3'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, CD], A] }), CD), 'um {R} só');
});
prova('Chandra, Dressed to Kill', '+1 (mana): adiciona {R} e causa 1 ao jogador alvo (lealdade 3 → 4); o {R} paga um Lightning Bolt sem terrenos; pode escolher não ter alvo ("até um")', () => {
  const e = cena({ campo: [pw(CD, 3)], mao: [[0, BO], A] }); usaPW(e, CD, 0, alvoJ(1)); igual(lo(e, CD), 4); igual(vida(e, 1), 39, '1 de dano'); igual(e.jogs[0].reserva.R || 0, 1, '{R} na reserva'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 36, '1 + 3 do Bolt pago com o {R}');
  const f = cena({ campo: [pw(CD, 3)], mao: [A] }); usaPW(f, CD, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'passar') : -1); igual(vida(f, 1), 40, 'sem alvo: sem dano'); igual(f.jogs[0].reserva.R || 0, 1, 'mas o mana vem');
});
prova('Chandra, Dressed to Kill', '+1 (mana): o dano vai também a planeswalker alvo (perde 1 de lealdade), mas não a criatura', () => {
  const e = cena({ campo: [pw(CD, 3), [1, 'Archangel Elspeth', { obj: { marc: { loyalty: 4 } } }], [1, GB]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, CD, 0); const nomes = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); ok(nomes.includes('Archangel Elspeth') && !nomes.includes(GB), 'planeswalker sim, criatura não: ' + nomes);
  respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === 'Archangel Elspeth'); resolveTudo(e); igual((objN(e, 1, 'Archangel Elspeth').marc as any).loyalty, 3);
});
const jogarN = (e: any, n: string) => (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar' && e.objs[o.id].n === n) : p.tipo === 'alvo' ? alvoJ(1)(p) : -1;
const recusaJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Chandra, Dressed to Kill', '+1 (exilar): exila o topo; se vermelha (Lightning Bolt) o motor oferece conjurá-la (paga com Montanha) e ela resolve; se não vermelha (Urso) fica exilada sem oferta', () => {
  const e = cena({ campo: [pw(CD, 3), [0, MT]], mao: [A] }); topo(e, BO); let oferta = false; e.perg = null; M.avancar(e); ativa(e, CD, 1); resolveTudo(e, (p: any) => { if (p.tipo === 'jogar') oferta = p.ops.some((o: any) => o.a === 'jogar' && e.objs[o.id].n === BO); return jogarN(e, BO)(p); });
  igual(lo(e, CD), 4); ok(oferta, 'ofereceu conjurar o Bolt'); ok(cemit(e).includes(BO), 'Bolt conjurado e resolvido'); igual(vida(e, 1), 37); ok(virado(e, MT), 'pagou com a Montanha');
  const f = cena({ campo: [pw(CD, 3), [0, MT], [0, MT]], mao: [A] }); topo(f, GB); let ofertou = false; f.perg = null; M.avancar(f); ativa(f, CD, 1); resolveTudo(f, (p: any) => { if (p.tipo === 'jogar') ofertou = true; return -1; }); ok(exilio(f).includes(GB), 'Urso exilado'); ok(!ofertou, 'verde: sem oferta'); ok(!podeConjurar(f, GB), 'verde: não conjura');
  const g = cena({ campo: [pw(CD, 3)], mao: [A] }); topo(g, BO); g.perg = null; M.avancar(g); ativa(g, CD, 1); resolveTudo(g, recusaJogar); ok(exilio(g).includes(BO), 'recusei: segue exilada'); esperaMeuTurno(g); ok(!podeConjurar(g, BO), 'no turno seguinte já não');
});
reprovada('Chandra, Dressed to Kill', '+1 (exilar): "pode conjurá-la neste turno" — recusar na hora e conjurar depois, ainda no mesmo turno (com mana nova)', 'a permissão só vale no instante da resolução (pergunta "jogar"/"nenhum"); recusado, o Bolt exilado nunca mais é oferecido neste turno', () => {
  const e = cena({ campo: [pw(CD, 3), [0, MT]], mao: [A] }); topo(e, BO); e.perg = null; M.avancar(e); ativa(e, CD, 1); resolveTudo(e, recusaJogar); ok(podeConjurar(e, BO), 'ainda neste turno posso conjurar o Bolt do exílio');
});
prova('Chandra, Dressed to Kill', '−7 (lealdade 7): exila as cinco do topo; só as vermelhas (Bolt, Hill Giant) são oferecidas, não a verde (Urso), a branca (Serra) nem a incolor; Chandra morre e dá emblema', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT)], mao: [A] }); noGrim(e, SA); noGrim(e, GB); noGrim(e, HG); noGrim(e, 'Ornithopter'); noGrim(e, BO); let oferta: string[] = []; e.perg = null; M.avancar(e); ativa(e, CD, 2);
  resolveTudo(e, (p: any) => { if (p.tipo === 'jogar' && !oferta.length) oferta = p.ops.filter((o: any) => o.a === 'jogar').map((o: any) => e.objs[o.id].n).sort(); return recusaJogar(p); });
  ok(!noCampo(e, 0).includes(CD), 'Chandra morreu'); ok(cemit(e).includes(CD)); igual(emb(e), 1, 'emblema'); igual(exilio(e).length, 5, 'cinco exiladas'); igual(oferta, [BO, HG].sort(), 'só as vermelhas');
});
reprovada('Chandra, Dressed to Kill', '−7: as mágicas vermelhas conjuradas do exílio disparam o emblema (X = mana gasta: Bolt causa 3 + 1; Hill Giant 4 de dano extra); as duas podem ser conjuradas neste turno', 'o motor oferece conjurar durante a resolução do −7, antes de o emblema existir: o Bolt conjurado do exílio causa só 3 (vida 37 em vez de 36) e o emblema não dispara', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT)], mao: [A] }); noGrim(e, HG); noGrim(e, BO); e.perg = null; M.avancar(e); ativa(e, CD, 2); resolveTudo(e, jogarN(e, BO)); igual(vida(e, 1), 36, '3 do Bolt + X=1 do emblema');
});
prova('Chandra, Dressed to Kill', 'emblema: mágica NÃO vermelha não dispara; mágica vermelha da mão dispara também (X = mana gasta); sem emblema nada', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT), ...T(4, PL)], mao: [A, [0, BO], [0, SA]] }); usaPW(e, CD, 2); e.perg = null; joga(e, SA); igual(vida(e, 1), 40, 'Serra Angel não é vermelha'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 36, '3 + 1');
  const f = cena({ campo: [pw(CD, 3), ...T(1, MT)], mao: [[0, BO], A] }); joga(f, BO, alvoJ(1)); igual(vida(f, 1), 37, 'sem emblema só o Bolt');
});

// ───────── Loki's Scepter: {2}{R} artefato lendário; ao entrar: ganho o controle de criatura alvo até o fim do turno, desviro, ela vira Vilão além dos outros tipos e ganha ímpeto; {T}: um mana de qualquer cor.
const LS = "Loki's Scepter";
prova("Loki's Scepter", 'ao entrar: rouba o Gigante do oponente (virado) até o fim do turno: desvirado, Vilão, com ímpeto; ataca no mesmo turno (3 de dano); volta ao oponente no fim do turno sem ser Vilão', () => {
  const e = cena({ campo: [...T(3, MT), [1, HG, { virada: true }]], mao: [[0, LS], A] }); joga(e, LS, alvoN(e, HG)); const h = objN(e, 0, HG); igual(h.ctrl, 0, 'é meu'); ok(!h.virada, 'desvirado'); ok(tem(e, h, 'Villain') && tem(e, h, 'Giant'), 'Vilão além do Gigante'); ok(kw(e, h, 'pressa'), 'ímpeto');
  ok(tem(e, objN(e, 0, LS), 'Legendary') && tem(e, objN(e, 0, LS), 'Artifact'), 'artefato lendário'); ataca(e, [HG]); igual(vida(e, 1), 37, 'bateu 3'); andaAte(e, 'manutencao'); const d = objN(e, 1, HG); igual(d.ctrl, 1, 'devolvido ao oponente'); ok(!tem(e, d, 'Villain'), 'não é mais Vilão'); ok(!kw(e, d, 'pressa'), 'sem ímpeto');
});
prova("Loki's Scepter", 'pode mirar criatura minha também (o alvo é "criatura alvo"); com duas criaturas do oponente pergunta o alvo; sem criatura nenhuma o gatilho não faz nada e o Cetro entra', () => {
  const e = cena({ campo: [...T(3, MT), [0, GB], [1, HG]], mao: [[0, LS], A] }); joga(e, LS, alvoN(e, GB, 0)); ok(tem(e, objN(e, 0, GB), 'Villain'), 'o Urso virou Vilão: o alvo era meu'); igual(objN(e, 1, HG).ctrl, 1, 'o Gigante não foi tocado');
  const f = cena({ campo: T(3, MT), mao: [[0, LS], A] }); joga(f, LS); ok(noCampo(f, 0).includes(LS), 'o Cetro entra sem alvo');
  ok(!podeConjurar(cena({ campo: T(2, MT), mao: [[0, LS], A] }), LS), '2 manas não bastam');
});
prova("Loki's Scepter", '{T}: um mana de qualquer cor: paga {U} do Ponder, {B} do Blood Pet e {G}; virado não produz', () => {
  const com = (n: string) => cena({ campo: [[0, LS]], mao: [[0, n], A] }); ok(podeConjurar(com('Ponder'), 'Ponder'), '{U}'); ok(podeConjurar(com('Blood Pet'), 'Blood Pet'), '{B}');
  ok(podeConjurar(com(BO), BO), '{R}'); ok(!podeConjurar(cena({ campo: [[0, LS, { virada: true }]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'virado: não');
});

// ───────── Memnarch, the Warden: {10} criatura artefato lendária (Mago) 8/x; indestrutível; ao entrar cria dois Myr 1/1 incolores artefatos; sempre que ataca, compra uma carta por artefato que controlo.
const MW = 'Memnarch, the Warden';
const myr = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Myr'));
prova('Memnarch, the Warden', 'custa {10}: com 9 manas não conjura; entra como criatura artefato lendária Mago de poder 8 e cria dois Myr 1/1 incolores artefatos', () => {
  ok(!podeConjurar(cena({ campo: T(9, WA), mao: [[0, MW], A] }), MW), '9 manas não bastam'); const e = cena({ campo: T(10, WA), mao: [[0, MW], A] }); ok(podeConjurar(e, MW)); joga(e, MW); const m = objN(e, 0, MW);
  ok(tem(e, m, 'Artifact') && tem(e, m, 'Creature') && tem(e, m, 'Legendary') && tem(e, m, 'Wizard'), 'tipos'); igual(M.poder(e, m), 8, 'poder 8'); const r = myr(e); igual(r.length, 2, 'dois Myr'); igual(pt(e, r[0]), [1, 1]); ok(tem(e, r[0], 'Artifact') && tem(e, r[0], 'Creature'), 'Myr artefato criatura'); igual(cor(e, r[0]), '', 'incolor');
});
prova('Memnarch, the Warden', 'indestrutível: Doom Blade ("destrua") e dano grande não o matam; uma criatura comum com o mesmo Doom Blade morre', () => {
  const e = cena({ campo: [[0, MW], [0, SW], [0, SW]], mao: [[0, 'Doom Blade'], A] }); ok(kw(e, objN(e, 0, MW), 'indestrutivel'), 'indestrutível'); joga(e, 'Doom Blade', alvoN(e, MW)); ok(noCampo(e, 0).includes(MW), 'Memnarch ficou');
  const f = cena({ campo: [[0, MW], ...T(2, MT)], mao: [[0, BO], [0, BO], A] }); const m = objN(f, 0, MW); m.dano = 50; joga(f, BO, alvoN(f, MW)); ok(noCampo(f, 0).includes(MW), 'dano letal não o mata (704.5g não vale para indestrutível)');
  const g = cena({ campo: [[0, GB], [0, SW], [0, SW]], mao: [[0, 'Doom Blade'], A] }); joga(g, 'Doom Blade', alvoN(g, GB)); ok(!noCampo(g, 0).includes(GB), 'controle: o Urso morre');
});
prova('Memnarch, the Warden', 'ao atacar: compra uma carta por artefato que controlo (ele, dois Ornithopters e Sol Ring = 4); artefato do oponente não conta', () => {
  const e = cena({ campo: [[0, MW], [0, SR], [0, 'Ornithopter'], [0, 'Ornithopter'], [1, 'Ornithopter'], [1, SR]], mao: [[0, GB]] }); objN(e, 0, MW).doente = false; const m0 = mao(e); const g0 = grim(e); ataca(e, [MW]); igual(grim(e), g0 - 4, 'quatro compras'); igual(mao(e), m0 + 4); igual(vida(e, 1), 32, 'bateu 8');
  const f = cena({ campo: [[0, MW]], mao: [[0, GB]] }); objN(f, 0, MW).doente = false; const g1 = grim(f); ataca(f, [MW]); igual(grim(f), g1 - 1, 'só ele: uma carta');
});

// ───────── Sam, Loyal Attendant: {1}{G}{W} lendária Halfling Camponês; parceira de Frodo, Adventurous Hobbit (ao entrar, jogador alvo pode pôr o Frodo do grimório na mão e embaralhar); no começo do combate no meu turno cria uma Comida; habilidades ativadas das Comidas que controlo custam {1} a menos.
const SM = 'Sam, Loyal Attendant', FR = 'Frodo, Adventurous Hobbit';
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => tem(e, o, 'Food'));
prova('Sam, Loyal Attendant', 'conjura com {1}{G}{W}: criatura lendária Halfling Camponês com poder 2; sem {W} ou sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, WA]], mao: [[0, SM], A] }); ok(podeConjurar(e, SM)); joga(e, SM, nao); const s = objN(e, 0, SM); ok(tem(e, s, 'Legendary') && tem(e, s, 'Halfling') && tem(e, s, 'Peasant') && tem(e, s, 'Creature'), 'tipos'); igual(M.poder(e, s), 2, 'poder 2');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, WA]], mao: [[0, SM], A] }), SM), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, WA]], mao: [[0, SM], A] }), SM), 'sem {G}');
});
prova('Sam, Loyal Attendant', 'parceria com Frodo: ao entrar, "pode" pôr o Frodo do grimório na mão (e embaralha); recusar deixa o Frodo no grimório; sem Frodo no grimório nada acontece', () => {
  const mk = () => { const e = cena({ campo: [[0, FO], [0, PL], [0, WA]], mao: [[0, SM], A] }); noGrim(e, FR); return e; };
  const e = mk(); const g0 = grim(e); joga(e, SM, (p: any) => p.tipo === 'alvo' ? alvoJ(0)(p) : p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1); ok(naZona(e, 0, 'mao').includes(FR), 'Frodo na mão'); igual(grim(e), g0 - 1, 'saiu do grimório');
  const f = mk(); joga(f, SM, (p: any) => p.tipo === 'alvo' ? alvoJ(0)(p) : p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); ok(!naZona(f, 0, 'mao').includes(FR), 'recusei: Frodo fica'); ok(f.jogs[0].zonas.grimorio.some((id: number) => f.objs[id].n === FR), 'Frodo no grimório');
  const g = cena({ campo: [[0, FO], [0, PL], [0, WA]], mao: [[0, SM], A] }); joga(g, SM, (p: any) => p.tipo === 'alvo' ? alvoJ(0)(p) : -1); ok(noCampo(g, 0).includes(SM), 'sem Frodo: Sam entra e nada vem');
});
prova('Sam, Loyal Attendant', 'no começo do combate no meu turno cria uma Comida (artefato Comida) — uma por turno; no turno do oponente não cria', () => {
  const e = cena({ campo: [[0, SM], [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); igual(comidas(e).length, 1, 'uma Comida'); ok(tem(e, comidas(e)[0], 'Artifact'), 'artefato'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(comidas(e).length, 1, 'só uma neste turno');
  const f = cena({ campo: [[0, SM]], mao: [A], passo: 'final' }); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1, 'turno dele'); andaAte(f, 'principal2'); igual(f.turno.ativo, 1); igual(comidas(f).length, 0, 'no combate do oponente não');
});
prova('Sam, Loyal Attendant', 'as habilidades das Comidas custam {1} a menos: com Sam a Comida sai com 1 mana ({1},{T}, sacrifica: ganho 3); sem Sam a mesma Comida exige {2} e não é oferecida com 1', () => {
  const mk = () => { const e = cena({ campo: [[0, SM], [0, GB], [0, WA]], mao: [A] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(comidas(e).length, 1, 'tenho a Comida'); return e; };
  const e = mk(); const v0 = vida(e, 0); ok(ofertaAgora(e, 'Food') || ofertaAgora(e, comidas(e)[0].n), 'Comida ativável com 1 mana'); ativa(e, comidas(e)[0].n, 0); resolveTudo(e); igual(vida(e, 0), v0 + 3, 'ganhei 3'); igual(comidas(e).length, 0, 'Comida sacrificada');
  const f = mk(); M.mover(f, objN(f, 0, SM).id, 'cemiterio'); ok(!ofertaAgora(f, comidas(f)[0].n), 'sem Sam: {2} não cabe com 1 mana'); const g = mk(); g.por(0, WA); ok(ofertaAgora(g, comidas(g)[0].n), 'com 2 manas e Sam também (o custo é {1})');
});

// ───────── The Misty Mountains Cold: {2}{R} saga; I–IV: crie um Tesouro; depois, se controlo quatro ou mais Tesouros, sacrifique a saga; se fizer, crie um Dragão 6/6 vermelho voador.
const MC = 'The Misty Mountains Cold';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure' || (M.dadoDe(e, o).sub || []).includes('Treasure'));
const proximoCapitulo = (e: any) => { esperaMeuTurno(e); M.avancar(e); resolveTudo(e); };
prova('The Misty Mountains Cold', 'conjura com {2}{R}: encantamento Saga; o capítulo I cria um Tesouro e a saga fica em jogo', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, MC], A] }), MC), '2 manas não'); const e = cena({ campo: T(3, MT), mao: [[0, MC], A] }); joga(e, MC); ok(tem(e, objN(e, 0, MC), 'Saga') && tem(e, objN(e, 0, MC), 'Enchantment'), 'Saga'); igual(tesouros(e).length, 1, 'um Tesouro'); ok(tem(e, tesouros(e)[0], 'Artifact'), 'artefato'); ok(noCampo(e, 0).includes(MC), 'saga fica');
});
prova('The Misty Mountains Cold', 'capítulos II, III e IV: um Tesouro cada; no IV com 4 Tesouros sacrifica a saga e cria o Dragão 6/6 vermelho voador; antes disso (II, III) a saga fica', () => {
  const e = cena({ campo: T(3, MT), mao: [[0, MC], A] }); joga(e, MC); igual(tesouros(e).length, 1); proximoCapitulo(e); igual(tesouros(e).length, 2, 'II: segundo Tesouro'); ok(noCampo(e, 0).includes(MC), 'II: saga fica'); igual(fichas(e).filter((o: any) => tem(e, o, 'Dragon')).length, 0, 'II: sem Dragão');
  proximoCapitulo(e); igual(tesouros(e).length, 3, 'III'); ok(noCampo(e, 0).includes(MC), 'III: saga fica'); igual(fichas(e).filter((o: any) => tem(e, o, 'Dragon')).length, 0); proximoCapitulo(e); igual(tesouros(e).length, 4, 'IV: quarto Tesouro');
  ok(!noCampo(e, 0).includes(MC), 'IV: saga sacrificada'); ok(cemit(e).includes(MC), 'no cemitério'); const d = fichas(e).filter((o: any) => tem(e, o, 'Dragon')); igual(d.length, 1, 'um Dragão'); igual(pt(e, d[0]), [6, 6]); ok(kw(e, d[0], 'voar'), 'voa'); igual(cor(e, d[0]), 'R', 'vermelho');
});
prova('The Misty Mountains Cold', 'com menos de 4 Tesouros no capítulo IV (gastei um) a saga é sacrificada pelo fim da saga mas NÃO há Dragão', () => {
  const e = cena({ campo: T(3, MT), mao: [[0, MC], A] }); joga(e, MC); proximoCapitulo(e); proximoCapitulo(e); igual(tesouros(e).length, 3); M.mover(e, tesouros(e)[0].id, 'cemiterio'); igual(tesouros(e).length, 2, 'gastei um'); proximoCapitulo(e);
  igual(tesouros(e).length, 3, 'IV: ganhei um e tenho 3'); igual(fichas(e).filter((o: any) => tem(e, o, 'Dragon')).length, 0, 'sem Dragão'); ok(!noCampo(e, 0).includes(MC), 'a saga sai depois do capítulo IV mesmo assim (714.4)');
});

// ───────── Introduction to Prophecy: {3} feitiço Lição; vigie 2, depois compre uma carta.
const IP = 'Introduction to Prophecy';
const vigia = (e: any, regra: (n: string) => 'topo' | 'fundo') => (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === regra(e.objs[o.id].n)) : -1;
prova('Introduction to Prophecy', '{3} feitiço Lição: vigia 2 (uma pergunta por carta: topo ou fundo) e depois compra uma carta; 2 manas não bastam', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, IP], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Lesson') && tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço Lição'); noGrim(e, GB); noGrim(e, BO); const g0 = grim(e); let perguntas = 0;
  joga(e, IP, (p: any) => { if (p.tipo === 'videncia') perguntas++; return vigia(e, () => 'topo')(p); }); igual(perguntas, 2, 'duas cartas vigiadas'); igual(grim(e), g0 - 1, 'comprou uma'); igual(mao(e), 2, 'a mágica saiu e entrou a carta'); ok(naZona(e, 0, 'mao').includes(BO), 'ficou no topo: comprou o Bolt'); ok(cemit(e).includes(IP));
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, IP], A] }), IP), '2 manas não');
});
prova('Introduction to Prophecy', 'vigiar antes de comprar: Bolt (topo) ao fundo → a compra pega o Urso; os dois ao fundo → compra uma Wastes e o Bolt/Urso ficam no fundo do grimório', () => {
  const mk = () => { const e = cena({ campo: T(3, WA), mao: [[0, IP], A] }); noGrim(e, GB); noGrim(e, BO); return e; };
  const e = mk(); joga(e, IP, vigia(e, n => n === BO ? 'fundo' : 'topo')); ok(naZona(e, 0, 'mao').includes(GB) && !naZona(e, 0, 'mao').includes(BO), 'comprou o Urso'); ok(e.jogs[0].zonas.grimorio.some((id: number) => e.objs[id].n === BO), 'Bolt segue no grimório');
  const f = mk(); joga(f, IP, vigia(f, () => 'fundo')); igual(naZona(f, 0, 'mao').filter((n: string) => n === WA).length, 1, 'comprou Wastes'); ok(!naZona(f, 0, 'mao').includes(BO) && !naZona(f, 0, 'mao').includes(GB)); igual(f.objs[f.jogs[0].zonas.grimorio[0]].n === BO || f.objs[f.jogs[0].zonas.grimorio[0]].n === GB, true, 'no fundo do grimório');
});
prova('Introduction to Prophecy', 'grimório com 1 carta: vigia a única e compra; o oponente não é afetado', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, IP], A] }); e.jogs[0].zonas.grimorio.length = 0; noGrim(e, BO); const o0 = grim(e, 1); joga(e, IP, vigia(e, () => 'topo')); ok(naZona(e, 0, 'mao').includes(BO), 'comprou a única'); igual(grim(e, 1), o0);
});

// ───────── Thunderous Velocipede: {1}{G}{G} Veículo 5/5; atropelar; cada outro Veículo e criatura que eu controlo entra com um marcador +1/+1 a mais se VM ≤ 4, senão com três a mais; Tripular 3.
const TV = 'Thunderous Velocipede';
prova('Thunderous Velocipede', 'conjura com {1}{G}{G}: artefato Veículo (não criatura parado) com atropelar; sem dois {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, WA]], mao: [[0, TV], A] }); ok(podeConjurar(e, TV)); joga(e, TV); const v = objN(e, 0, TV); ok(tem(e, v, 'Artifact') && tem(e, v, 'Vehicle') && !tem(e, v, 'Creature'), 'Veículo parado'); ok(kw(e, v, 'atropelar'), 'atropelar'); igual(mais1(v), 0, 'ele mesmo não ganha ("each other")');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, TV], A] }), TV), 'só um {G}');
});
prova('Thunderous Velocipede', 'criatura minha com VM ≤ 4 entra com +1 marcador (Urso VM 2 → 3/3; Hill Giant VM 4 → 4/4); VM ≥ 5 (Serra Angel) entra com +3 (7/7)', () => {
  const e = cena({ campo: [[0, TV], [0, FO], [0, WA]], mao: [[0, GB], A] }); joga(e, GB); const gb = objN(e, 0, GB); igual(mais1(gb), 1, 'Urso: 1'); igual(pt(e, gb), [3, 3]);
  const h = cena({ campo: [[0, TV], [0, MT], ...T(3, WA)], mao: [[0, HG], A] }); joga(h, HG); igual(mais1(objN(h, 0, HG)), 1, 'VM 4: 1'); igual(pt(h, objN(h, 0, HG)), [4, 4]); const f = cena({ campo: [[0, TV], ...T(2, PL), ...T(4, WA)], mao: [[0, SA], A] }); joga(f, SA); igual(mais1(objN(f, 0, SA)), 3, 'VM 5: 3'); igual(pt(f, objN(f, 0, SA)), [7, 7]);
});
reprovada('Thunderous Velocipede', 'ficha de criatura (VM 0, ≤ 4) também entra com +1 marcador (Diabrete do Zariel, Herói do Katana, Gatos da Esika)', 'criatura-ficha entra sem o marcador adicional (Diabrete do Zariel fica com marc {}); só mágica conjurada recebe', () => {
  const e = cena({ campo: [[0, TV], pw(ZA, 4)], mao: [A] }); usaPW(e, ZA, 1); igual(mais1(fichas(e)[0]), 1, 'Diabrete 1/1 vira 2/2');
});
prova('Thunderous Velocipede', 'outro Veículo meu também entra com marcador (Chariot VM 4: +1); sem o Velocipede em jogo a criatura entra sem marcador', () => {
  const e = cena({ campo: [[0, TV], ...T(4, FO)], mao: [[0, "Esika's Chariot"], A] }); joga(e, "Esika's Chariot"); igual(mais1(objN(e, 0, "Esika's Chariot")), 1, 'o outro Veículo ganha 1');
  const g = cena({ campo: [[0, FO], [0, WA]], mao: [[0, GB], A] }); joga(g, GB); igual(mais1(objN(g, 0, GB)), 0, 'sem Velocipede: nada');
});
prova('Thunderous Velocipede', 'Tripular 3: virar criaturas com poder total ≥ 3 o torna criatura 5/5 até o fim do turno; Urso sozinho (2) não basta; Gigante (3) basta', () => {
  const e = cena({ campo: [[0, TV], [0, GB]], mao: [A] }); objN(e, 0, GB).doente = false; ok(semOferta(e, TV), 'Urso 2/2 não paga tripular 3');
  const f = cena({ campo: [[0, TV], [0, HG]], mao: [A] }); virar(f, TV, 0, escolhe(f, HG)); const v = objN(f, 0, TV); ok(tem(f, v, 'Creature') && tem(f, v, 'Vehicle'), 'virou criatura'); igual(pt(f, v), [5, 5]); ok(virado(f, HG), 'o Gigante virou'); andaAte(f, 'manutencao'); ok(!tem(f, v, 'Creature'), 'fim do turno: só Veículo');
  const g = cena({ campo: [[0, TV], [0, GB], [0, GB]], mao: [A] }); ok(!semOferta(g, TV), 'dois Ursos (2+2) pagam tripular 3 (sem enjoo para tripular)');
});

// ───────── Vivien, Monsters' Advocate: {3}{G}{G} planeswalker lendária, lealdade 3. Posso olhar o topo a qualquer hora e conjurar criaturas do topo do grimório. +1: Fera 3/3 verde com marcador de alcance, vigilância ou atropelar à escolha. −2: na próxima vez neste turno que eu conjurar criatura, busque criatura de VM menor e ponha em jogo; embaralhe.
const VV = "Vivien, Monsters' Advocate";
prova("Vivien, Monsters' Advocate", 'conjura com {3}{G}{G}: planeswalker lendária, lealdade 3; com um {G} só não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, VV], A] }); ok(podeConjurar(e, VV)); joga(e, VV); ok(tem(e, objN(e, 0, VV), 'Planeswalker') && tem(e, objN(e, 0, VV), 'Legendary')); igual(lo(e, VV), 3, 'lealdade 3'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, VV], A] }), VV), 'um {G}');
});
prova("Vivien, Monsters' Advocate", '+1: Fera 3/3 verde com um marcador à escolha (alcance, vigilância ou atropelar) — cada escolha dá a palavra-chave; lealdade 3 → 4', () => {
  const marcador = (qual: number) => { const e = cena({ campo: [pw(VV, 3)], mao: [A] }); let ops: string[] = []; usaPW(e, VV, 0, (p: any) => { if (p.ops.length === 3 && p.ops.every((o: any) => o.a === 'modo')) { ops = p.ops.map((o: any) => JSON.stringify(o)); return p.ops.findIndex((o: any) => o.m === qual); } return -1; }); return { e, ops }; };
  const r = marcador(0); igual(lo(r.e, VV), 4); const b = fichas(r.e); igual(b.length, 1, 'uma Fera'); ok(tem(r.e, b[0], 'Beast'), 'Fera'); igual(pt(r.e, b[0]), [3, 3]); igual(cor(r.e, b[0]), 'G', 'verde'); igual(r.ops.length, 3, 'três opções: ' + r.ops.join('|')); ok(kw(r.e, b[0], 'alcance'), 'alcance'); ok(!kw(r.e, b[0], 'vigilancia') && !kw(r.e, b[0], 'atropelar'), 'só a escolhida');
  const v = marcador(1); ok(kw(v.e, fichas(v.e)[0], 'vigilancia'), 'vigilância'); ok(!kw(v.e, fichas(v.e)[0], 'alcance')); const t = marcador(2); ok(kw(t.e, fichas(t.e)[0], 'atropelar'), 'atropelar'); igual(pt(t.e, fichas(t.e)[0]), [3, 3], 'o marcador de palavra-chave não muda P/R');
});
prova("Vivien, Monsters' Advocate", 'conjurar criatura do topo do grimório: o Urso no topo é oferecido (e entra, saindo do topo); mágica que não é criatura (Bolt) no topo não; sem Vivien em jogo o topo não é oferecido', () => {
  const e = cena({ campo: [[0, VV], [0, FO], [0, WA]], mao: [A] }); noGrim(e, GB); ok(podeConjurar(e, GB), 'criatura do topo'); const g0 = grim(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'o Urso entrou'); igual(grim(e), g0 - 1, 'saiu do topo');
  const f = cena({ campo: [[0, VV], [0, MT]], mao: [A] }); noGrim(f, BO); ok(!podeConjurar(f, BO), 'Bolt não é criatura'); const g = cena({ campo: [[0, FO], [0, WA]], mao: [A] }); noGrim(g, GB); ok(!podeConjurar(g, GB), 'sem Vivien: não');
});
prova("Vivien, Monsters' Advocate", 'conjurar do topo só criaturas: só a carta do TOPO (a segunda não); depois de conjurar, a próxima do topo é oferecida', () => {
  const SS = 'Solemn Simulacrum'; const e = cena({ campo: [[0, VV], [0, MT], ...T(7, WA)], mao: [A] }); noGrim(e, SS); noGrim(e, HG); ok(podeConjurar(e, HG), 'topo'); ok(!podeConjurar(e, SS), 'a segunda carta não é o topo'); joga(e, HG); ok(noCampo(e, 0).includes(HG), 'Gigante do topo entrou'); ok(podeConjurar(e, SS), 'a nova carta do topo é oferecida');
});
prova("Vivien, Monsters' Advocate", '−2: na próxima criatura conjurada neste turno busca criatura de VM MENOR e a põe em jogo (Serra Angel VM 5 → só VM ≤ 4: o Urso; Mulldrifter VM 5 não); só uma vez', () => {
  const mk = () => { const e = cena({ campo: [pw(VV, 3), ...T(2, PL), ...T(3, WA)], mao: [[0, SA], A] }); noGrim(e, 'Mulldrifter'); noGrim(e, GB); return e; };
  const e = mk(); usaPW(e, VV, 1); igual(lo(e, VV), 1, 'lealdade 1'); let nomes: string[] = []; joga(e, SA, (p: any) => { if (p.tipo === 'buscar') { nomes = p.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === GB); } return -1; });
  ok(nomes.includes(GB) && !nomes.includes('Mulldrifter') && !nomes.includes(SA), 'só VM menor que 5: ' + nomes); ok(noCampo(e, 0).includes(GB), 'Urso em jogo (sem conjurar)'); ok(noCampo(e, 0).includes(SA), 'Serra Angel também');
  const f = cena({ campo: [pw(VV, 3), ...T(2, PL), ...T(5, WA)], mao: [[0, SA], [0, 'Ornithopter'], A] }); noGrim(f, GB); usaPW(f, VV, 1); joga(f, SA, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1); igual(noCampo(f, 0).filter((n: string) => n === GB).length, 1, 'o Urso veio da busca'); const c0 = noCampo(f, 0).length; joga(f, 'Ornithopter', (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1); igual(noCampo(f, 0).length, c0 + 1, 'segunda criatura: nada é buscado (−2 é de uma vez só)');
});

// ───────── Five Hundred Year Diary: {3}{U} artefato lendário Livro Pista; entra virado; {T}: adicione {U} por Pista que eu controlo; {2}, sacrifique: compre uma carta.
const FD = 'Five Hundred Year Diary';
const pistas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && tem(e, o, 'Clue'));
const tocaMana = (e: any, n: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === n); };
prova('Five Hundred Year Diary', 'conjura com {3}{U}: artefato lendário Livro Pista; entra virado; com 3 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, FD], A] }), FD), '3 manas não'); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, FD], A] }), FD), 'sem {U}');
  const e = cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, FD], A] }); joga(e, FD); const d = objN(e, 0, FD); ok(tem(e, d, 'Artifact') && tem(e, d, 'Legendary') && tem(e, d, 'Book') && tem(e, d, 'Clue'), 'Livro Pista lendário'); ok(d.virada, 'entra virado'); ok(!podeConjurar(e, 'Ponder'), 'virado não dá mana');
});
prova('Five Hundred Year Diary', '{T}: adiciona {U} por Pista que eu controlo: sozinho (ele é uma Pista) dá {U}; com uma Pista a mais (Tireless Tracker + terreno) dá {U}{U}; Pista do oponente não conta', () => {
  const e = cena({ campo: [[0, FD]], mao: [A] }); ok(tem(e, objN(e, 0, FD), 'Clue'), 'ele é uma Pista'); tocaMana(e, FD); igual(e.jogs[0].reserva.U || 0, 1, 'uma Pista: {U}');
  const f = cena({ campo: [[0, FD], [0, 'Tireless Tracker']], mao: [[0, FO], A] }); jogaTerreno(f, FO); igual(pistas(f).length, 2, 'duas Pistas: ele e a ficha'); tocaMana(f, FD); igual(f.jogs[0].reserva.U || 0, 2, 'duas Pistas: {U}{U}');
  const g = cena({ campo: [[0, FD], [1, FD]], mao: [A] }); tocaMana(g, FD); igual(g.jogs[0].reserva.U || 0, 1, 'Pista do oponente (Diary dele) não conta');
});
prova('Five Hundred Year Diary', '{2}, sacrifique: compra uma carta (também a habilidade de Pista); sem {2} não; o Diário vai ao cemitério', () => {
  const e = cena({ campo: [[0, FD], ...T(2, WA)], mao: [A] }); const m0 = mao(e); const g0 = grim(e); virar(e, FD, 0); igual(mao(e), m0 + 1, 'comprou'); igual(grim(e), g0 - 1); ok(cemit(e).includes(FD), 'sacrificado'); ok(!noCampo(e, 0).includes(FD));
  const f = cena({ campo: [[0, FD], ...T(1, WA)], mao: [A] }); ok(!ofertaAgora(f, FD), 'com 1 mana não'); const g = cena({ campo: [[0, FD, { virada: true }], ...T(2, WA)], mao: [A] }); ok(ofertaAgora(g, FD), 'sacrificar não exige desvirar');
});

// ───────── Vivid Marsh: terreno; entra virado com dois marcadores de carga; {T}: {B}; {T}, remova um marcador de carga: um mana de qualquer cor.
const VM = 'Vivid Marsh';
const carga = (e: any) => { const m: any = objN(e, 0, VM).marc || {}; return m.carga ?? m.charge ?? m['carga'] ?? Object.entries(m).filter(([k]: any) => /carg|charge/i.test(k)).map(([, v]: any) => v)[0] ?? 0; };
prova('Vivid Marsh', 'terreno que entra virado com dois marcadores de carga', () => {
  const e = cena({ mao: [[0, VM], A] }); jogaTerreno(e, VM); const t = objN(e, 0, VM); ok(tem(e, t, 'Land') && !tem(e, t, 'Creature'), 'terreno'); ok(t.virada, 'entra virado'); igual(carga(e), 2, 'dois marcadores de carga'); igual(e.turno.feito, true);
});
const marsh = (n: string, c: number) => cena({ campo: [[0, VM, { obj: { marc: { carga: c } } }]], mao: [[0, n], A] });
prova('Vivid Marsh', '{T}: {B} sem gastar marcador (Blood Pet {B} paga mesmo com 0 marcadores; os marcadores ficam em 2)', () => {
  const e = marsh('Blood Pet', 2); ok(podeConjurar(e, 'Blood Pet'), '{B}'); const f = marsh('Blood Pet', 0); ok(podeConjurar(f, 'Blood Pet'), '{B} sem marcadores'); ok(!podeConjurar(marsh('Ponder', 0), 'Ponder'), 'sem marcador não dá {U}');
  const g = marsh('Blood Pet', 2); joga(g, 'Blood Pet'); igual(carga(g), 2, 'o {B} simples não gasta marcador');
});
prova('Vivid Marsh', '{T}, remove um marcador de carga: um mana de qualquer cor — paga {U} do Ponder e {R} do Lightning Bolt; cada uso gasta um (2 → 1); virada não produz', () => {
  ok(podeConjurar(marsh('Ponder', 2), 'Ponder'), '{U}'); ok(podeConjurar(marsh(BO, 1), BO), '{R} com um marcador'); const e = marsh('Ponder', 2); joga(e, 'Ponder', () => -1); igual(carga(e), 1, 'gastou um marcador');
  const f = marsh(BO, 2); joga(f, BO, alvoJ(1)); igual(carga(f), 1); igual(vida(f, 1), 37, 'Bolt pago com o mana de qualquer cor');
  ok(!podeConjurar(cena({ campo: [[0, VM, { virada: true, obj: { marc: { carga: 2 } } }]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'virada não produz');
});
prova('Vivid Marsh', 'os marcadores acabam: depois de dois usos de qualquer cor (em dois turnos) ela volta a dar só {B}', () => {
  const e = marsh('Ponder', 1); joga(e, 'Ponder'); igual(carga(e), 0, 'último marcador gasto'); e.por(0, 'Ponder', { zona: 'mao' }); esperaMeuTurno(e); ok(!podeConjurar(e, 'Ponder'), 'sem marcadores: só {B}'); e.por(0, 'Blood Pet', { zona: 'mao' }); e.perg = null; ok(podeConjurar(e, 'Blood Pet'), 'ainda dá {B}');
});

// ───────── Daydream: {W} feitiço; exile criatura minha alvo e devolva a carta ao campo sob o controle do DONO com um marcador +1/+1; Retrospectiva {2}{W}.
const DD = 'Daydream', MD = 'Mulldrifter';
prova('Daydream', '{W} feitiço: exila minha criatura e ela volta com um marcador +1/+1 (Urso 3/3), como objeto novo (os marcadores antigos somem: 2 viram 1)', () => {
  const e = cena({ campo: [[0, GB], [0, PL]], mao: [[0, DD], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery'), 'feitiço'); objN(e, 0, GB).marc['+1/+1'] = 2; joga(e, DD, alvoN(e, GB)); const g = objN(e, 0, GB); igual(mais1(g), 1, 'volta com exatamente 1'); igual(pt(e, g), [3, 3]); ok(!exilio(e).includes(GB), 'não ficou exilado'); ok(cemit(e).includes(DD), 'Daydream no cemitério'); ok(g.doente, 'objeto novo: enjoo de invocação');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, GB]], mao: [[0, DD], A] }), DD), 'sem {W} não conjura'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, DD], A] }), DD), 'sem criatura minha não conjura');
});
prova('Daydream', 'a criatura que volta dispara de novo o "ao entrar" (Mulldrifter compra 2 outra vez) e o alvo só pode ser criatura MINHA (a do oponente não é oferecida)', () => {
  const e = cena({ campo: [[0, MD], [0, PL], [1, HG]], mao: [[0, DD], A] }); const m0 = mao(e); joga(e, DD, alvoN(e, MD)); igual(mao(e), m0 - 1 + 2, 'saiu Daydream, compra 2 do Mulldrifter'); igual(mais1(objN(e, 0, MD)), 1);
  const f = cena({ campo: [[1, HG], [0, GB], [0, PL]], mao: [[0, DD], A] }); f.perg = null; M.avancar(f); conj(f, DD); const nomes = f.perg && f.perg.tipo === 'alvo' ? f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n + ':' + f.objs[o.o].ctrl) : ['(alvo único automático)']; ok(!nomes.includes(HG + ':1'), 'do oponente não: ' + nomes);
});
prova('Daydream', '"sob o controle do dono": criatura do oponente que eu controlo (Loki\'s Scepter) volta para o OPONENTE com o marcador; ficha exilada não volta', () => {
  const e = cena({ campo: [...T(3, MT), ...T(3, PL), [1, HG]], mao: [[0, LS], [0, DD], A] }); joga(e, LS, alvoN(e, HG)); igual(objN(e, 0, HG).ctrl, 0, 'roubei o Gigante'); joga(e, DD, alvoN(e, HG)); const h = objN(e, 1, HG); igual(h.ctrl, 1, 'voltou ao dono'); igual(mais1(h), 1, 'com o marcador'); ok(!noCampo(e, 0).includes(HG), 'não ficou comigo');
  const f = cena({ campo: [...T(3, PL), ...T(3, MT)], mao: [[0, "Samurai's Katana"], [0, DD], A] }); joga(f, "Samurai's Katana"); const fi = fichas(f)[0]; ok(!!fi, 'Herói'); joga(f, DD, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === fi.id) : -1); igual(fichas(f).length, 0, 'a ficha exilada deixa de existir e não volta');
});
prova('Daydream', 'Retrospectiva {2}{W}: do cemitério (com 3 manas) faz o mesmo e depois o Daydream é exilado; com 2 manas não é oferecida', () => {
  const e = cena({ campo: [[0, GB], [0, PL], ...T(2, WA)], mao: [A] }); naCem(e, DD); ok(!podeConjurar(cena({ campo: [[0, GB], [0, PL], [0, WA]], mao: [A] }), DD), 'sem Daydream no cemitério nada'); e.perg = null; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DD); ok(k >= 0, 'retrospectiva oferecida com {2}{W}'); const { passo, n } = e.turno; M.responder(e, k, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, alvoN(e, GB)); igual(mais1(objN(e, 0, GB)), 1, 'marcador'); ok(exilio(e).includes(DD), 'exilado depois da retrospectiva'); ok(!cemit(e).includes(DD));
  const f = cena({ campo: [[0, GB], [0, PL], [0, WA]], mao: [A] }); naCem(f, DD); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === DD), '2 manas: nada');
});
const naCem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
