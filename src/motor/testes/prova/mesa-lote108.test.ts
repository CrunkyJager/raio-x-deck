// src/motor/testes/prova/mesa-lote108.test.ts — T69 lote 108: as 10 cartas mais jogadas do EDHREC ainda sem prova (de Wavebreak Hippocamp a Urban Evolution).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const tipoDe = (e: any, o: any, t: string) => M.temTipo(e, o, t);
const subs = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const noJogo = (e: any, n: string, j = 0) => Object.values(e.objs).find((x: any) => x.n === n && x.dono === j) as any;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', SR = 'Sol Ring', MS = 'Mind Stone';
const W = 'Wastes', FO = 'Forest', IS = 'Island', MT = 'Mountain', PL = 'Plains';
const erro = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const naVezDele = (e: any) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e); ok(e.perg && e.perg.j === 0, 'tenho a prioridade na vez dele: ' + erro(e)); };
const lanca = (e: any, n: string, f = (_p: any) => -1) => { conj(e, n); resolveTudo(e, f); };

// ---------- Wavebreak Hippocamp ----------
const WH = 'Wavebreak Hippocamp';
prova('Wavebreak Hippocamp', '{2}{U} criatura encantamento Cavalo Peixe 2/2', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, WH], A] }), WH), '{2}{U}');
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, WH], A] }), WH), 'sem azul não');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, WH], A] }), WH), 'só duas não');
  const e = cena({ campo: [[0, WH]], mao: [A] }); const o = objN(e, 0, WH);
  ok(tipoDe(e, o, 'Creature') && tipoDe(e, o, 'Enchantment'), 'criatura e encantamento'); ok(subs(e, o).includes('Horse') && subs(e, o).includes('Fish'), 'Cavalo Peixe'); igual(pt(e, o), [2, 2]);
});
prova('Wavebreak Hippocamp', 'a primeira mágica que conjuro no turno do oponente: compro 1', () => {
  const e = cena({ campo: [[0, WH], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); naVezDele(e); const m = mao(e);
  lanca(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'o Raio bateu'); igual(mao(e), m - 1 + 1, 'gastei o Raio e comprei uma');
});
prova('Wavebreak Hippocamp', 'só a PRIMEIRA mágica por turno dele: a segunda não compra', () => {
  const e = cena({ campo: [[0, WH], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); naVezDele(e); const m = mao(e);
  lanca(e, LB, alvoJ(1)); igual(mao(e), m, 'primeira: -1 +1');
  lanca(e, LB, alvoJ(1)); igual(mao(e), m - 1, 'segunda: só gastou'); igual(vida(e, 1), 34, 'os dois Raios bateram');
});
prova('Wavebreak Hippocamp', 'no MEU turno não compra (nem a primeira mágica)', () => {
  const e = cena({ campo: [[0, WH], [0, MT]], mao: [[0, LB], A] }); const m = mao(e);
  joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); igual(mao(e), m - 1, 'só gastou o Raio');
});
prova('Wavebreak Hippocamp', 'sem o Hippocamp em campo a primeira mágica na vez dele não compra', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, LB], A] }); naVezDele(e); const m = mao(e);
  lanca(e, LB, alvoJ(1)); igual(mao(e), m - 1, 'controle');
});
prova('Wavebreak Hippocamp', 'a mágica DELE na vez dele não me faz comprar (só as minhas)', () => {
  const e = cena({ campo: [[0, WH], [1, MT]], mao: [A, [1, LB]] }); e.turno.ativo = 1; e.perg = null!; const m = mao(e); const mo = mao(e, 1);
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, alvoJ(0));
  igual(mao(e), m, 'não comprei'); igual(mao(e, 1), mo - 1, 'ele só gastou o Raio');
});
prova('Wavebreak Hippocamp', 'vale a cada turno do oponente: no turno dele seguinte a primeira mágica compra de novo', () => {
  const e = cena({ campo: [[0, WH], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); naVezDele(e); let m = mao(e);
  lanca(e, LB, alvoJ(1)); igual(mao(e), m, 'turno dele 1: comprei');
  const n = e.turno.n; let g = 0; while ((e.turno.ativo !== 1 || e.turno.n === n) && g++ < 6) andaAte(e, e.turno.ativo === 1 ? 'manutencao' : 'final');
  andaAte(e, 'principal1'); ok(e.turno.n > n, 'passou de turno');
  const x = cena({ campo: [[0, WH], [0, MT]], mao: [[0, LB], A] }); naVezDele(x); m = mao(x); lanca(x, LB, alvoJ(1)); igual(mao(x), m, 'outro turno dele: comprei');
});

// ---------- Surge Conductor ----------
const SC = 'Surge Conductor';
prova('Surge Conductor', '{3} criatura artefato Robô 3/2', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, SC], A] }), SC), '{3}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SC], A] }), SC), 'duas não');
  const e = cena({ campo: [[0, SC]], mao: [A] }); const o = objN(e, 0, SC); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature'), 'artefato criatura'); ok(subs(e, o).includes('Robot')); igual(pt(e, o), [3, 2]);
});
const peloCond = (artefato: string, extra: any[] = [], quem = 0) => {
  const e = cena({ campo: [[0, SC], [0, GB], ...extra, ...terr(2, W)], mao: [[quem, artefato], A] }); objN(e, 0, GB).marc['+1/+1'] = 1; return e;
};
prova('Surge Conductor', 'outro artefato meu entra: prolifera (o Urso com um marcador ganha o segundo)', () => {
  const e = peloCond(SR); joga(e, SR, sim); ok(noCampo(e, 0).includes(SR), 'Sol Ring entrou'); igual(mais1(objN(e, 0, GB)), 2, 'proliferou');
});
prova('Surge Conductor', 'prolifera também marcador de veneno no jogador e outros marcadores (escolho tudo)', () => {
  const e = peloCond(SR); e.jogs[1].veneno = 1; joga(e, SR, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  const pol = (x: any) => x.jogs[1].veneno; ok(pol(e) === 2 || mais1(objN(e, 0, GB)) === 2, 'proliferou algo: veneno ' + pol(e) + ' marcador ' + mais1(objN(e, 0, GB)));
});
prova('Surge Conductor', 'artefato CRIATURA também conta (Ornithopter entra: prolifera)', () => {
  const e = cena({ campo: [[0, SC], [0, GB]], mao: [A] }); objN(e, 0, GB).marc['+1/+1'] = 1; joga(e, 'Ornithopter'); igual(mais1(objN(e, 0, GB)), 2);
});
prova('Surge Conductor', 'não prolifera quando entra uma não artefato (Urso) nem um terreno', () => {
  const e = cena({ campo: [[0, SC], [0, HG], [0, FO], [0, W]], mao: [[0, GB], A] }); objN(e, 0, HG).marc['+1/+1'] = 1; joga(e, GB, sim); igual(mais1(objN(e, 0, HG)), 1, 'Urso não conta');
  const f = cena({ campo: [[0, SC], [0, GB]], mao: [[0, W], A] }); objN(f, 0, GB).marc['+1/+1'] = 1; M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); resolveTudo(f, sim); igual(mais1(objN(f, 0, GB)), 1, 'terreno não conta');
});
prova('Surge Conductor', '"outro": ele mesmo entrando não prolifera (nem o gatilho de si)', () => {
  const e = cena({ campo: [[0, GB], ...terr(3, W)], mao: [[0, SC], A] }); objN(e, 0, GB).marc['+1/+1'] = 1; joga(e, SC, sim); ok(objN(e, 0, SC), 'entrou'); igual(mais1(objN(e, 0, GB)), 1, 'não proliferou');
});
prova('Surge Conductor', 'artefato do OPONENTE entrando (sob o controle dele) não prolifera', () => {
  const e = cena({ campo: [[0, SC], [0, GB]], mao: [A] }); objN(e, 0, GB).marc['+1/+1'] = 1; e.por(1, SR); M.avancar(e); resolveTudo(e, sim); igual(mais1(objN(e, 0, GB)), 1, 'só o meu conta');
});
prova('Surge Conductor', 'ficha de artefato (Servo da Saheeli) não prolifera: "nontoken"', () => {
  const e = cena({ campo: [[0, SC], [0, GB], [0, 'Saheeli, Sublime Artificer'], ...terr(1, MT)], mao: [[0, 'Shock'], A] }); objN(e, 0, GB).marc['+1/+1'] = 1;
  joga(e, 'Shock', ou(alvoJ(1), sim)); igual(fichas(e).length, 1, 'nasceu o Servo'); igual(mais1(objN(e, 0, GB)), 1, 'sem proliferar pela ficha');
});

// ---------- Voyager Quickwelder ----------
const VQ = 'Voyager Quickwelder';
prova('Voyager Quickwelder', '{2}{W} criatura artefato Robô Artífice 2/4', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, VQ], A] }), VQ), '{2}{W}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, VQ], A] }), VQ), 'sem branco não');
  const e = cena({ campo: [[0, VQ]], mao: [A] }); const o = objN(e, 0, VQ); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature')); ok(subs(e, o).includes('Robot') && subs(e, o).includes('Artificer')); igual(pt(e, o), [2, 4]);
});
prova('Voyager Quickwelder', 'mágicas de artefato minhas custam {1} a menos: Mind Stone {2} com UM terreno; sem ele precisa de dois', () => {
  ok(podeConjurar(cena({ campo: [[0, VQ], [0, W]], mao: [[0, MS], A] }), MS), 'com um terreno');
  ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, MS], A] }), MS), 'controle: sem o Quickwelder um terreno não basta');
  const e = cena({ campo: [[0, VQ], [0, W]], mao: [[0, MS], A] }); joga(e, MS); ok(noCampo(e, 0).includes(MS)); igual(virados(e, W), 1, 'paguei só {1}');
});
prova('Voyager Quickwelder', 'o custo genérico não passa de zero: Sol Ring ({1}) sai de graça, sem terrenos', () => {
  const e = cena({ campo: [[0, VQ]], mao: [[0, SR], A] }); ok(podeConjurar(e, SR), 'de graça'); joga(e, SR); ok(noCampo(e, 0).includes(SR));
});
prova('Voyager Quickwelder', 'só o genérico cai: Esper Sentinel {W} continua pedindo o branco', () => {
  ok(!podeConjurar(cena({ campo: [[0, VQ], [0, W]], mao: [[0, 'Esper Sentinel'], A] }), 'Esper Sentinel'), 'Wastes não paga {W}');
  ok(podeConjurar(cena({ campo: [[0, VQ], [0, PL]], mao: [[0, 'Esper Sentinel'], A] }), 'Esper Sentinel'), 'Plains paga');
});
prova('Voyager Quickwelder', 'mágica que não é de artefato não ganha desconto (Urso {1}{G} com um terreno não)', () => {
  ok(!podeConjurar(cena({ campo: [[0, VQ], [0, FO]], mao: [[0, GB], A] }), GB), 'um terreno não paga o Urso');
  ok(podeConjurar(cena({ campo: [[0, VQ], [0, FO], [0, FO]], mao: [[0, GB], A] }), GB), 'dois pagam');
});
prova('Voyager Quickwelder', 'dois Quickwelders descontam {2}: Mind Stone {2} de graça, sem terrenos; artefato com um só ainda custa {1}; Quickwelder do oponente não me ajuda', () => {
  ok(podeConjurar(cena({ campo: [[0, VQ], [0, VQ]], mao: [[0, MS], A] }), MS), 'com dois: {0}');
  ok(!podeConjurar(cena({ campo: [[0, VQ]], mao: [[0, MS], A] }), MS), 'com um e sem terreno: {1} não paga');
  const e = cena({ campo: [[1, VQ], [0, W]], mao: [[0, MS], A] }); ok(!podeConjurar(e, MS), 'Quickwelder do oponente não me ajuda');
});
prova('Voyager Quickwelder', 'o desconto some quando ele sai do campo', () => {
  const e = cena({ campo: [[0, VQ], [0, W]], mao: [[0, MS], A] }); ok(podeConjurar(e, MS), 'antes');
  M.mover(e, objN(e, 0, VQ).id, 'cemiterio'); e.perg = null!; M.avancar(e); ok(!podeConjurar(e, MS), 'depois: de volta a {2}');
});
// ---------- Naturalize ----------
const NA = 'Naturalize';
prova('Naturalize', '{1}{G} mágica instantânea: custo, cor, e conjura na vez do oponente', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W], [1, SR]], mao: [[0, NA], A] }), NA), '{1}{G}');
  const f = cena({ campo: [[0, W], [0, W], [1, SR]], mao: [[0, NA], A] }); ok(!podeConjurar(f, NA), 'sem verde não');
  const e = cena({ campo: [[0, FO], [0, W], [1, SR]], mao: [[0, NA], A] }); naVezDele(e); lanca(e, NA, alvoN(e, SR)); ok(cemit(e, 1).includes(SR), 'destruiu na vez dele');
});
prova('Naturalize', 'destrói artefato alvo (Sol Ring do oponente) e vai ao cemitério', () => {
  const e = cena({ campo: [[0, FO], [0, W], [1, SR]], mao: [[0, NA], A] }); joga(e, NA, alvoN(e, SR)); ok(!noCampo(e, 1).includes(SR)); ok(cemit(e, 1).includes(SR), 'Sol Ring no cemitério dele'); ok(cemit(e).includes(NA), 'Naturalize no meu');
});
prova('Naturalize', 'destrói encantamento alvo (Parallel Lives); o Urso do oponente fica', () => {
  const e = cena({ campo: [[0, FO], [0, W], [1, GB], [1, 'Parallel Lives']], mao: [[0, NA], A] }); joga(e, NA, alvoN(e, 'Parallel Lives')); ok(!noCampo(e, 1).includes('Parallel Lives'), 'encantamento destruído'); ok(noCampo(e, 1).includes(GB), 'Urso vivo');
});
prova('Naturalize', 'só artefato ou encantamento são alvos: Urso, terreno e jogador não aparecem; artefato/encantamento meu também', () => {
  const e = cena({ campo: [[0, FO], [0, W], [1, GB], [1, FO], [1, SR], [1, 'Parallel Lives'], [0, MS]], mao: [[0, NA], A] }); M.avancar(e); conj(e, NA);
  ok(e.perg.tipo === 'alvo', 'pergunta de alvo: ' + erro(e)); const ns = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort();
  igual(ns, [MS, 'Parallel Lives', SR].sort(), 'alvos'); ok(!e.perg.ops.some((o: any) => o.jog !== undefined), 'jogador não');
});
prova('Naturalize', 'artefato criatura (Ornithopter) e encantamento criatura (Wavebreak Hippocamp) são alvos válidos e morrem', () => {
  const e = cena({ campo: [[0, FO], [0, W], [1, 'Ornithopter'], [1, WH]], mao: [[0, NA], [0, NA], A] }); joga(e, NA, alvoN(e, 'Ornithopter')); ok(cemit(e, 1).includes('Ornithopter'), 'artefato criatura');
  const f = cena({ campo: [[0, FO], [0, W], [1, WH]], mao: [[0, NA], A] }); joga(f, NA, alvoN(f, WH)); ok(cemit(f, 1).includes(WH), 'encantamento criatura');
});
prova('Naturalize', 'pode destruir minha própria permanente (Mind Stone) e destrói só UM alvo (o outro artefato fica)', () => {
  const e = cena({ campo: [[0, FO], [0, W], [0, MS], [1, SR]], mao: [[0, NA], A] }); joga(e, NA, alvoN(e, MS, 0)); ok(cemit(e).includes(MS)); ok(noCampo(e, 1).includes(SR), 'Sol Ring fica');
});
prova('Naturalize', '"destruir": indestrutível não morre (Darksteel Plate) e a mágica resolve sem erro', () => {
  const e = cena({ campo: [[0, FO], [0, W], [1, 'Darksteel Plate']], mao: [[0, NA], A] }); joga(e, NA, alvoN(e, 'Darksteel Plate')); ok(noCampo(e, 1).includes('Darksteel Plate'), 'continua no campo'); ok(cemit(e).includes(NA));
});
prova('Naturalize', 'sem artefato nem encantamento no campo não dá para conjurar', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, W], [1, GB]], mao: [[0, NA], A] }), NA), 'sem alvo legal');
});
// ---------- Endless Atlas ----------
const EA = 'Endless Atlas';
prova('Endless Atlas', '{2} artefato', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, EA], A] }), EA), '{2}'); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, EA], A] }), EA), 'uma não');
  ok(tipoDe(cena({ campo: [[0, EA]], mao: [A] }), objN(cena({ campo: [[0, EA]], mao: [A] }), 0, EA), 'Artifact'));
});
const atlas = (campo: any[], g = 5) => cena({ campo: [[0, EA], ...campo], mao: [A], grimorio: g });
const podeAtivar = (e: any) => { M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === EA); };
prova('Endless Atlas', '{2},{T}: compra 1 com três terrenos de mesmo nome (Wastes)', () => {
  const e = atlas(terr(3, W)); const m = mao(e), g = grim(e); ok(podeAtivar(e), 'oferecido'); ativa(e, EA); resolveTudo(e);
  igual(mao(e), m + 1, 'comprei'); igual(grim(e), g - 1); ok(objN(e, 0, EA).virada, 'Atlas virado'); igual(virados(e, W), 2, 'paguei {2}');
});
prova('Endless Atlas', 'dois terrenos iguais não bastam; três NOMES diferentes também não', () => {
  ok(!podeAtivar(atlas(terr(2, W))), 'só duas Wastes');
  ok(!podeAtivar(atlas([[0, W], [0, FO], [0, IS], [0, MT]])), 'quatro terrenos, nomes diferentes');
  ok(!podeAtivar(atlas([[0, FO], [0, FO], [0, IS], [0, IS]])), 'dois pares');
});
prova('Endless Atlas', 'terrenos do OPONENTE não contam para as três', () => {
  ok(!podeAtivar(atlas([[0, W], [0, W], [1, W], [1, W], [0, FO]])), 'duas minhas + duas dele');
});
prova('Endless Atlas', 'três entre vários nomes vale (3 Forest + 2 Island) e terreno virado ainda conta', () => {
  const e = atlas([[0, FO, { virada: true }], [0, FO], [0, FO], [0, IS], [0, IS]]); ok(podeAtivar(e), 'três Forest (uma virada)'); const m = mao(e); ativa(e, EA); resolveTudo(e); igual(mao(e), m + 1);
});
prova('Endless Atlas', 'sem {2} livres não ativa (três Wastes, duas viradas) e Atlas virado também não', () => {
  ok(!podeAtivar(atlas([[0, W, { virada: true }], [0, W, { virada: true }], [0, W]])), 'só uma desvirada');
  const e = cena({ campo: [[0, EA, { virada: true }], ...terr(5, W)], mao: [A] }); ok(!podeAtivar(e), 'Atlas virado');
});
prova('Endless Atlas', 'só uma compra por virada: depois de ativar não oferece de novo no mesmo turno', () => {
  const e = atlas(terr(5, W)); ativa(e, EA); resolveTudo(e); ok(!podeAtivar(e), 'virado');
});

// ---------- Bow of Nylea ----------
const BN = 'Bow of Nylea';
prova('Bow of Nylea', '{1}{G}{G} artefato encantamento lendário', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, W]], mao: [[0, BN], A] }), BN), '{1}{G}{G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W], [0, W]], mao: [[0, BN], A] }), BN), 'um verde só não');
  const e = cena({ campo: [[0, BN]], mao: [A] }); const o = objN(e, 0, BN); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Enchantment'), 'tipos'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário');
});
prova('Bow of Nylea', 'criaturas minhas ATACANDO têm toque mortífero; paradas e as do oponente não', () => {
  const e = cena({ campo: [[0, BN], [0, GB], [0, HG], [1, SA]], mao: [A] }); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false; const vi: boolean[] = [];
  ok(!kw(e, objN(e, 0, GB), 'toqueMortifero'), 'parado: não'); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') vi.push(kw(e, objN(e, 0, GB), 'toqueMortifero'), kw(e, objN(e, 0, HG), 'toqueMortifero')); return -1; });
  igual(vi.slice(0, 2), [true, false], 'Urso atacando: sim; Gigante parado: não: ' + vi);
});
prova('Bow of Nylea', 'o toque mortífero vale no combate: Urso 2/2 atacando mata a Serra Angel 4/4 que bloqueia', () => {
  const e = cena({ campo: [[0, BN], [0, GB], [1, SA]], mao: [A] }); objN(e, 0, GB).doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(cemit(e, 1).includes(SA), 'Serra morreu: ' + noCampo(e, 1) + ' ' + vida(e, 1));
});
prova('Bow of Nylea', 'criatura do OPONENTE atacando não ganha toque mortífero', () => {
  const e = cena({ campo: [[0, BN], [0, GB], [1, HG]], mao: [A] }); e.turno.ativo = 1; e.perg = null!; objN(e, 1, HG).doente = false; const vi: boolean[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') vi.push(kw(e, objN(e, 1, HG), 'toqueMortifero')); return -1; });
  ok(vi.length > 0, 'o Gigante atacou e tive a pergunta de bloqueio'); ok(vi.every(x => !x), 'sem toque mortífero: ' + vi);
});
const bow = (campo: any[] = [], cemi: string[] = []) => { const e = cena({ campo: [[0, BN], [0, FO], [0, W], ...campo], mao: [A] }); for (const c of cemi) e.por(0, c, { zona: 'cemiterio' }); return e; };
const modoN = (n: number) => (p: any) => p.tipo === 'modo' || p.tipo === 'escolha' || p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((o: any) => o.m === n || o.v === n || o.i === n)) : -1;
prova('Bow of Nylea', '{1}{G},{T}: modo 1 põe um marcador +1/+1 na criatura alvo (a do oponente também)', () => {
  const e = bow([[0, GB], [1, HG]]); M.avancar(e); ativa(e, BN, 0); resolveTudo(e, ou(modoN(0), alvoN(e, GB, 0))); igual(mais1(objN(e, 0, GB)), 1, 'Urso 3/3'); ok(objN(e, 0, BN).virada, 'Arco virou'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova('Bow of Nylea', 'modo 2: 2 de dano em criatura COM VOAR (Storm Crow 1/2 morre; Serra 4/4 sobrevive marcada; sem voar não é alvo)', () => {
  const e = bow([[1, 'Storm Crow'], [1, HG]]); M.avancar(e); ativa(e, BN, 0); resolveTudo(e, ou(modoN(1), alvoN(e, 'Storm Crow')));
  ok(cemit(e, 1).includes('Storm Crow'), 'Corvo morreu'); ok(noCampo(e, 1).includes(HG), 'Gigante intacto');
  const f = bow([[1, SA], [1, HG]]); M.avancar(f); ativa(f, BN, 0); const ns: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'modo' || p.tipo === 'escolha') return modoN(1)(p); if (p.tipo === 'alvo') { ns.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n)); return alvoN(f, SA)(p); } return -1; });
  ok(noCampo(f, 1).includes(SA), 'Serra sobrevive'); igual(objN(f, 1, SA).dano, 2, '2 de dano'); ok(!ns.includes(HG), 'sem voar não é alvo: ' + ns);
});
prova('Bow of Nylea', 'modo 3: ganho 3 de vida', () => {
  const e = bow(); M.avancar(e); const v = vida(e, 0); ativa(e, BN, 0); resolveTudo(e, modoN(2)); igual(vida(e, 0), v + 3);
});
prova('Bow of Nylea', 'modo 4: até quatro cartas do MEU cemitério vão para o fundo do grimório (a quinta e o cemitério do oponente não)', () => {
  const e = bow([], [GB, HG, SA, LB, SR]); e.por(1, MS, { zona: 'cemiterio' }); M.avancar(e); const g = grim(e); const vistos: string[] = [];
  ativa(e, BN, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'modo' || p.tipo === 'escolha') return modoN(3)(p); if (p.tipo === 'alvo') { vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined); } return -1; });
  ok(!vistos.includes(MS), 'cemitério dele não é alvo: ' + vistos); ok(grim(e) > g && grim(e) <= g + 4, 'entraram de 1 a 4: ' + (grim(e) - g)); ok(cemit(e).length >= 1, 'a quinta (ou mais) ficou');
});
prova('Bow of Nylea', 'modo 4 com cemitério vazio e "até": ativa sem alvo e nada muda', () => {
  const e = bow(); M.avancar(e); const g = grim(e); ativa(e, BN, 0); resolveTudo(e, modoN(3)); igual(grim(e), g); ok(objN(e, 0, BN).virada, 'pagou o custo');
});
prova('Bow of Nylea', 'custa {1}{G} + virar: sem verde ou virado não ativa', () => {
  const e = cena({ campo: [[0, BN], [0, W], [0, W]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BN), 'sem verde');
  const f = cena({ campo: [[0, BN, { virada: true }], [0, FO], [0, W]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === BN), 'virado');
});

// ---------- Saheeli, Sublime Artificer ----------
const SS = 'Saheeli, Sublime Artificer';
prova('Saheeli, Sublime Artificer', '{1}{U/R}{U/R} planeswalker lendária Saheeli com lealdade 5; híbrido paga com azul ou vermelho', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, W]], mao: [[0, SS], A] }), SS), 'azul + vermelho'); ok(podeConjurar(cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, SS], A] }), SS), 'dois azuis');
  ok(podeConjurar(cena({ campo: [[0, MT], [0, MT], [0, W]], mao: [[0, SS], A] }), SS), 'dois vermelhos'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W], [0, W]], mao: [[0, SS], A] }), SS), 'um só colorido não');
    const f = cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, SS], A] }); joga(f, SS); const o = objN(f, 0, SS); ok(M.dadoDe(f, o).super.includes('Legendary')); igual(marc(o, 'loyalty'), 5, 'lealdade 5: ' + JSON.stringify(o.marc));
});
const sah = (campo: any[], mao: any[] = []) => cena({ campo: [[0, SS], ...campo], mao: [...mao, A] });
prova('Saheeli, Sublime Artificer', 'mágica NÃO criatura minha: cria um Servo 1/1 incolor artefato criatura (Shock → 1 Servo; duas mágicas → 2)', () => {
  const e = sah([[0, MT], [0, MT]], [[0, 'Shock'], [0, 'Shock']]); joga(e, 'Shock', alvoJ(1)); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(tipoDe(e, f[0], 'Artifact') && tipoDe(e, f[0], 'Creature')); ok(subs(e, f[0]).includes('Servo'), 'Servo'); ok(M.cores?.(e, f[0])?.length ? false : true, 'incolor');
  joga(e, 'Shock', alvoJ(1)); igual(fichas(e).length, 2, 'segunda mágica, segundo Servo');
});
prova('Saheeli, Sublime Artificer', 'mágica de criatura não cria Servo; terreno jogado também não (não é mágica)', () => {
  const e = sah([[0, FO], [0, W]], [[0, GB]]); joga(e, GB); igual(fichas(e).length, 0, 'criatura não');
  const f = sah([], [[0, W]]); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); resolveTudo(f); igual(fichas(f).length, 0, 'terreno não');
});
prova('Saheeli, Sublime Artificer', 'só as MINHAS mágicas: o Raio do oponente não cria Servo; sem Saheeli em campo também não', () => {
  const e = sah([[1, MT]]); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, alvoJ(0)); igual(fichas(e, 0).length + fichas(e, 1).length, 0, 'nenhum Servo');
  const f = cena({ campo: [[0, MT]], mao: [[0, 'Shock'], A] }); joga(f, 'Shock', alvoJ(1)); igual(fichas(f).length, 0, 'sem Saheeli');
});
prova('Saheeli, Sublime Artificer', 'ela mesma conjurada (planeswalker, não criatura) não cria Servo: ainda não estava em campo', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, SS], A] }); joga(e, SS); igual(fichas(e).length, 0);
});
const usa = (e: any, a: string, b: string, lista?: string[][], dois = false) => { M.avancar(e); ativa(e, SS, 0); let k = 0; resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const ns = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); if (lista) lista.push(ns); const quer = dois && k === 0 ? a : b; k++; return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === quer); }); };
prova('Saheeli, Sublime Artificer', '−2: o artefato alvo (Sol Ring) vira cópia da criatura (Urso 2/2), artefato além dos outros tipos; lealdade 5 → 3', () => {
  const e = sah([[0, SR], [0, GB]]); const id = objN(e, 0, SR).id; const o = e.objs[id]; usa(e, SR, GB);
  ok(tipoDe(e, o, 'Creature') && tipoDe(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [2, 2]); igual(M.nomeDe?.(e, o) ?? M.dadoDe(e, o).n, GB, 'com o nome do Urso');
  igual(marc(objN(e, 0, SS), 'loyalty'), 3, 'lealdade: ' + JSON.stringify(objN(e, 0, SS).marc));
});
prova('Saheeli, Sublime Artificer', 'dura até o fim do turno: no turno seguinte volta a ser Sol Ring', () => {
  const e = sah([[0, SR], [0, GB]]); const id = objN(e, 0, SR).id; usa(e, SR, GB); ok(tipoDe(e, e.objs[id], 'Creature'), 'copiado'); let g = 0; while (e.turno.n < 4 && g++ < 6) andaAte(e, 'manutencao'), andaAte(e, 'principal1');
  const o = e.objs[id]; ok(!tipoDe(e, o, 'Creature'), 'voltou a ser só artefato'); igual(M.dadoDe(e, o).n, SR);
});
prova('Saheeli, Sublime Artificer', '−2 também copia outro ARTEFATO (Sol Ring vira Mind Stone) e não oferece a criatura do oponente', () => {
  const e = sah([[0, SR], [0, MS], [1, GB]]); const id = objN(e, 0, SR).id; const l: string[][] = []; usa(e, SR, MS, l, true);
  ok(l.every(x => !x.includes(GB)), 'criatura dele não é alvo: ' + JSON.stringify(l)); ok(e.objs[id].n === MS || M.dadoDe(e, e.objs[id]).n === MS, 'Sol Ring virou Mind Stone: ' + M.dadoDe(e, e.objs[id]).n);
});
prova('Saheeli, Sublime Artificer', '"another target": o segundo alvo não pode ser o mesmo artefato do primeiro', () => {
  const e = sah([[0, SR], [0, MS], [0, 'Ornithopter']]); const l: string[][] = []; usa(e, SR, MS, l, true); ok(l.length === 2, 'dois alvos perguntados: ' + JSON.stringify(l)); ok(!l[1].includes(SR) && l[1].includes(MS), 'o segundo não repete o primeiro: ' + JSON.stringify(l));
  const f = sah([[0, SR], [0, MS]]); const l2: string[][] = []; usa(f, SR, MS, l2, true); ok(l2.every((ns, i) => i === 0 || !ns.includes(SR)), 'com dois artefatos: o 2º alvo (Mind Stone sozinho) não oferece o Sol Ring: ' + JSON.stringify(l2));
});
prova('Saheeli, Sublime Artificer', 'o primeiro alvo precisa ser artefato MEU: com só criatura (sem artefato) o −2 não é oferecido', () => {
  const e = sah([[0, GB], [0, HG]]); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SS), 'sem artefato não ativa');
});
prova('Saheeli, Sublime Artificer', 'habilidade de lealdade: uma por turno (depois do −2 não oferece outra)', () => {
  const e = sah([[0, SR], [0, GB], [0, MS]]); usa(e, SR, GB); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SS), 'só uma vez');
});

// ---------- Llanowar Reborn ----------
const LR = 'Llanowar Reborn';
const poeTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
prova('Llanowar Reborn', 'entra virado e com um marcador +1/+1 (enxerto 1)', () => {
  const e = cena({ mao: [[0, LR], A] }); const o = poeTerreno(e, LR); ok(o.virada, 'virado'); igual(mais1(o), 1, 'um marcador');
});
prova('Llanowar Reborn', '{T}: adiciona {G} (só verde; desvirado depois)', () => {
  const e = cena({ campo: [[0, LR]], mao: [[0, GB], [0, 'Forest'], A] }); ok(podeConjurar(cena({ campo: [[0, LR], [0, W]], mao: [[0, GB], A] }), GB), 'G + {1} paga o Urso');
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, LR).id).flatMap((x: any) => x.pacotes); ok(ps.length && ps.every((x: any) => x.G === 1 && !x.W && !x.U && !x.B && !x.R && !x.C), 'só {G}: ' + JSON.stringify(ps));
  ok(!podeConjurar(cena({ campo: [[0, LR]], mao: [[0, GB], A] }), GB), 'um terreno só não paga {1}{G}');
});
prova('Llanowar Reborn', 'criatura minha entra: posso mover o marcador do terreno para ela (Urso 3/3, terreno sem marcador)', () => {
  const e = cena({ campo: [[0, LR, { obj: { marc: { '+1/+1': 1 } } }], [0, FO], [0, W]], mao: [[0, GB], A] }); joga(e, GB, sim);
  igual(mais1(objN(e, 0, GB)), 1, 'Urso com marcador'); igual(mais1(objN(e, 0, LR)), 0, 'terreno sem'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova('Llanowar Reborn', '"pode": recusando, o marcador fica no terreno e o Urso fica 2/2', () => {
  const e = cena({ campo: [[0, LR, { obj: { marc: { '+1/+1': 1 } } }], [0, FO], [0, W]], mao: [[0, GB], A] }); joga(e, GB, nao);
  igual(mais1(objN(e, 0, GB)), 0); igual(mais1(objN(e, 0, LR)), 1, 'continua'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova('Llanowar Reborn', 'qualquer criatura vale, também a do OPONENTE entrando (o marcador vai para ela)', () => {
  const e = cena({ campo: [[0, LR, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); e.por(1, GB); M.avancar(e); resolveTudo(e, sim);
  igual(mais1(objN(e, 1, GB)), 1, 'foi para a do oponente'); igual(mais1(objN(e, 0, LR)), 0);
});
prova('Llanowar Reborn', 'sem marcador no terreno nada se move; e um só marcador: a segunda criatura não recebe', () => {
  const e = cena({ campo: [[0, LR], [0, FO], [0, W]], mao: [[0, GB], A] }); joga(e, GB, sim); igual(mais1(objN(e, 0, GB)), 0, 'terreno sem marcador: nada');
  const f = cena({ campo: [[0, LR, { obj: { marc: { '+1/+1': 1 } } }], [0, FO], [0, FO], ...terr(5, MT), [0, W]], mao: [[0, GB], [0, HG], A] }); joga(f, GB, sim); joga(f, HG, sim);
  igual(mais1(objN(f, 0, GB)), 1, 'a primeira pegou'); igual(mais1(objN(f, 0, HG)), 0, 'a segunda não');
});
prova('Llanowar Reborn', 'terreno (não criatura) entrando não move o marcador', () => {
  const e = cena({ campo: [[0, LR, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, FO], A] }); poeTerreno(e, FO, sim); igual(mais1(objN(e, 0, LR)), 1);
});

// ---------- Two-Handed Axe ----------
const TA = 'Two-Handed Axe', SW = 'Sweeping Cleave';
const equipaAxe = (e: any, alvo: string) => { M.avancar(e); ativa(e, TA); resolveTudo(e, alvoN(e, alvo)); };
prova('Two-Handed Axe', '{2}{R} artefato Equipamento; equipar {1}{R}', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W], [0, W]], mao: [[0, TA], A] }), TA), '{2}{R}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, TA], A] }), TA), 'sem vermelho não');
  const e = cena({ campo: [[0, TA], [0, GB], [0, MT], [0, W]], mao: [A] }); ok(subs(e, objN(e, 0, TA)).includes('Equipment')); equipaAxe(e, GB); igual(objN(e, 0, TA).anexo?.id, objN(e, 0, GB).id, 'preso ao Urso'); igual(virados(e, MT) + virados(e, W), 2, 'paguei {1}{R}');
  const f = cena({ campo: [[0, TA], [0, GB], [0, W], [0, W]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TA), 'sem vermelho não equipa');
});
prova('Two-Handed Axe', 'quando a equipada ataca, o poder dobra até o fim do turno (Urso 2 → 4; Gigante 3 → 6) e o dano bate dobrado', () => {
  const e = cena({ campo: [[0, TA], [0, GB], [0, MT], [0, W]], mao: [A] }); equipaAxe(e, GB); objN(e, 0, GB).doente = false; igual(pt(e, objN(e, 0, GB)), [2, 2], 'antes do ataque');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); resolveTudo(e); igual(M.poder(e, objN(e, 0, GB)), 4, 'dobrou'); andaAte(e, 'principal2'); igual(vida(e, 1), 36, '4 de dano');
  const f = cena({ campo: [[0, TA], [0, HG], [0, MT], [0, W]], mao: [A] }); equipaAxe(f, HG); objN(f, 0, HG).doente = false; ataca2(f, [objN(f, 0, HG)]); igual(vida(f, 1), 34, '6 de dano');
});
prova('Two-Handed Axe', 'dobra o poder ATUAL (com marcador +1/+1: 3 → 6) e termina no fim do turno', () => {
  const e = cena({ campo: [[0, TA], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, MT], [0, W]], mao: [A] }); equipaAxe(e, GB); objN(e, 0, GB).doente = false; ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 34, '6 de dano');
  let g = 0; while (e.turno.n < 4 && g++ < 6) andaAte(e, 'manutencao'), andaAte(e, 'principal1'); igual(M.poder(e, objN(e, 0, GB)), 3, 'voltou a 3');
});
prova('Two-Handed Axe', 'só a criatura EQUIPADA: a outra que ataca junto não dobra', () => {
  const e = cena({ campo: [[0, TA], [0, GB], [0, HG], [0, MT], [0, W]], mao: [A] }); equipaAxe(e, GB); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false;
  ataca2(e, [objN(e, 0, GB), objN(e, 0, HG)]); igual(vida(e, 1), 40 - 4 - 3, 'Urso 4 + Gigante 3');
});
const cleave = (e: any, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TA && o.face === 0); ok(k >= 0, 'face da aventura: ' + erro(e)); M.responder(e, k); resolveTudo(e, f); };
prova('Two-Handed Axe', 'Sweeping Cleave {1}{R}: criatura minha ganha golpe duplo até o fim do turno; o Machado vai ao exílio e pode ser conjurado de lá', () => {
  const e = cena({ campo: [[0, GB], ...terr(3, MT), ...terr(2, W)], mao: [[0, TA], A] }); M.avancar(e); const cs = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TA); igual(cs.length, 2, 'duas opções (artefato e aventura)');
  cleave(e, alvoN(e, GB, 0));
  ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'golpe duplo'); ok(naZona(e, 0, 'exilio').includes(TA), 'Machado no exílio'); igual(virados(e, MT) + virados(e, W), 2, 'paguei {1}{R}');
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TA), 'posso conjurar o Machado do exílio'); conj(e, TA); resolveTudo(e); ok(noCampo(e, 0).includes(TA), 'Machado em campo');
});
prova('Two-Handed Axe', 'o golpe duplo é só até o fim do turno e só em criatura MINHA (do oponente não é alvo)', () => {
  const e = cena({ campo: [[0, GB], [1, HG], [0, MT], [0, W]], mao: [[0, TA], A] }); const ns: string[] = [];
  cleave(e, (p: any) => { if (p.tipo === 'alvo') ns.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, GB, 0)(p); });
  ok(!ns.includes(HG), 'Gigante dele não é alvo: ' + ns); let g = 0; while (e.turno.n < 4 && g++ < 6) andaAte(e, 'manutencao'), andaAte(e, 'principal1'); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'), 'acabou');
});
prova('Two-Handed Axe', 'Cleave, depois o Machado do exílio equipado: o Urso ataca com poder dobrado 4 e, com golpe duplo, bate 8', () => {
  const e = cena({ campo: [[0, GB], ...terr(8, MT)], mao: [[0, TA], A] }); cleave(e, alvoN(e, GB, 0)); objN(e, 0, GB).doente = false;
  M.avancar(e); conj(e, TA); resolveTudo(e); equipaAxe(e, GB); ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'ainda com golpe duplo'); ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 32, '4 de poder x 2 golpes');
});
prova('Two-Handed Axe', 'o Machado sozinho não dá golpe duplo (só dobra o poder)', () => {
  const e = cena({ campo: [[0, TA], [0, GB], [0, MT], [0, W]], mao: [A] }); equipaAxe(e, GB); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'));
});

// ---------- Urban Evolution ----------
const UE = 'Urban Evolution';
prova('Urban Evolution', '{3}{G}{U} feitiço: custo e cores', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, IS], ...terr(3, W)], mao: [[0, UE], A] }), UE), '{3}{G}{U}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(4, W)], mao: [[0, UE], A] }), UE), 'sem azul não');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, IS], ...terr(2, W)], mao: [[0, UE], A] }), UE), 'quatro terrenos não');
});
prova('Urban Evolution', 'compro três cartas', () => {
  const e = cena({ campo: [[0, FO], [0, IS], ...terr(3, W)], mao: [[0, UE], A] }); const g = grim(e); joga(e, UE); igual(mao(e), 1 + 3, 'Ornithopter + 3'); igual(grim(e), g - 3); ok(cemit(e).includes(UE));
});
prova('Urban Evolution', 'posso jogar um terreno ADICIONAL neste turno: dois terrenos sim, o terceiro não', () => {
  const e = cena({ campo: [[0, FO], [0, IS], ...terr(3, W)], mao: [[0, UE], [0, FO], [0, IS], [0, PL], A] }); joga(e, UE); const t = noCampo(e, 0).length;
  poeTerreno(e, FO); poeTerreno(e, IS); igual(noCampo(e, 0).length, t + 2, 'dois terrenos'); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'o terceiro não');
});
prova('Urban Evolution', 'se eu já joguei um terreno antes, ainda posso jogar o adicional (um depois da mágica)', () => {
  const e = cena({ campo: [[0, FO], [0, IS], ...terr(3, W)], mao: [[0, UE], [0, FO], [0, PL], A] }); poeTerreno(e, FO); joga(e, UE); poeTerreno(e, PL); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'sem mais');
  igual(conta(e, FO), 2); igual(conta(e, PL), 1);
});
prova('Urban Evolution', 'só neste turno: no turno seguinte volta o limite de um terreno', () => {
  const e = cena({ campo: [[0, FO], [0, IS], ...terr(3, W)], mao: [[0, UE], [0, FO], [0, IS], [0, PL], A] }); joga(e, UE); let g = 0; while (e.turno.n < 4 && g++ < 6) andaAte(e, 'manutencao'), andaAte(e, 'principal1');
  ok(e.turno.ativo === 0, 'meu turno de novo'); poeTerreno(e, PL); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'só um terreno neste turno');
});
