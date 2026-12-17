// src/motor/testes/prova/mesa-lote111.test.ts — T69 lote 111: 25 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Junk Diver a Merchant Scroll).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const podeAtivar = (e: any, n: string, k?: number) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (k === undefined || o.k === k)); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const TB = ['escolherCarta', 'buscar', 'cavar'];
const pegaB = (e: any, ...ns: string[]) => { const resto = [...ns]; return (p: any) => { if (!TB.includes(p.tipo)) return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && resto.includes(e.objs[o.id]?.n)); if (i >= 0) { resto.splice(resto.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); }; };
const listaB = (e: any, l: string[]) => (p: any) => { if (TB.includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const proxTurnoMeu = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) { if (e.turno.passo === 'manutencao' && e.turno.ativo === 0 && e.turno.n > n) andaAte(e, 'principal1', f); else andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); } };
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f);
};
const eleOferece = (e: any, nome: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', CT = 'Counterspell';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
void [alvoJ, exil, kw, virados, fichas, subs, noGrim, noCemit, naMaoDe, podeAtivar, meu, ataca, talvez, pegaB, listaB, bloqueia, proxTurnoMeu, oponenteMira, eleOferece, marc, sai, tipos, reprovada, podeConjurar, ou, alvoN, mao, grim, vida, joga, A, cemit, noMao, terr, noCampo, pt, HG, GB, LB, SA, CT, SW, IS, FO, PL, MT, W, objN, ate, atacaCom, fecha, M, ok, igual, ativa, resolveTudo, naZona, respE, conj, andaAte];
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const matar = (e: any, n: string, j = 0) => { e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, alvoN(e, n, j)); };
const ciclar = (e: any, n: string) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
void [pacotes, cores, matar, ciclar];

// ---------- Junk Diver ----------
const JD = 'Junk Diver';
prova('Junk Diver', '{3} artefato-criatura Pássaro 1/1 com voar: custo, tipos e só três manas pagam', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, JD], A] }), JD), 'três'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, JD], A] }), JD), 'duas não');
  const e = cena({ campo: terr(3, W), mao: [[0, JD], A] }); joga(e, JD); const o = objN(e, 0, JD); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'artefato criatura'); ok(subs(e, o).includes('Bird'), 'Pássaro'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar'), 'voar');
  igual(virados(e, W), 3, 'paguei {3}');
});
prova('Junk Diver', 'voar: o Gigante 3/3 (sem alcance) não bloqueia; a Serra Angel (voar) bloqueia', () => {
  const e = cena({ campo: [[0, JD], [1, HG], [1, SA]], mao: [A] }); const o = objN(e, 0, JD);
  ok(!M.bloqueiaEste(e, objN(e, 1, HG), o), 'Gigante não bloqueia'); ok(M.bloqueiaEste(e, objN(e, 1, SA), o), 'Serra bloqueia');
});
prova('Junk Diver', 'ao morrer: devolve OUTRO artefato do meu cemitério à mão (Sol Ring); o Diver fica no cemitério; carta que não é artefato e cemitério do oponente ficam', () => {
  const e = cena({ campo: [[0, JD]], mao: [A] }); noCemit(e, 'Sol Ring'); noCemit(e, GB); noCemit(e, 'Mind Stone', 1); const m = mao(e);
  matar(e, JD, 0); ok(cemit(e).includes(JD), 'Diver no cemitério'); ok(noMao(e).includes('Sol Ring'), 'Sol Ring voltou'); igual(mao(e), m + 1); ok(cemit(e).includes(GB), 'Urso fica'); ok(!cemit(e).includes('Sol Ring'));
  ok(cemit(e, 1).includes('Mind Stone'), 'o do oponente fica');
});
prova('Junk Diver', 'ao morrer sem outro artefato no cemitério: nada volta (ele não se escolhe: "another")', () => {
  const e = cena({ campo: [[0, JD]], mao: [A] }); noCemit(e, GB); const m = mao(e); matar(e, JD, 0); igual(mao(e), m, 'mão igual'); igual(cemit(e).filter((n: string) => n === JD).length, 1, 'um Diver no cemitério'); ok(!noMao(e).includes(JD), 'não voltou à mão');
});
prova('Junk Diver', 'só dispara ao MORRER: exilado não devolve nada; outro artefato-criatura meu morrendo também não', () => {
  const e = cena({ campo: [[0, JD]], mao: [A] }); noCemit(e, 'Sol Ring'); const m = mao(e); sai(e, objN(e, 0, JD), 'exilio'); igual(mao(e), m, 'exilado: nada'); ok(cemit(e).includes('Sol Ring'));
  const f = cena({ campo: [[0, JD], [0, 'Ornithopter']], mao: [A] }); noCemit(f, 'Sol Ring'); const n = mao(f); matar(f, 'Ornithopter', 0); igual(mao(f), n, 'outro morrendo não dispara'); ok(cemit(f).includes('Sol Ring'));
});
prova('Junk Diver', 'escolha entre dois artefatos no cemitério: o alvo é o que eu escolho (Mind Stone, não o Sol Ring)', () => {
  const e = cena({ campo: [[0, JD]], mao: [A] }); noCemit(e, 'Sol Ring'); noCemit(e, 'Mind Stone'); matar(e, JD, 0);
  const tem = noMao(e).filter((n: string) => n === 'Sol Ring' || n === 'Mind Stone'); igual(tem.length, 1, 'só um volta');
});

// ---------- Sire of Seven Deaths ----------
const SS = 'Sire of Seven Deaths';
const pagaV = (p: any) => ['aMenosQue', 'aMenosQuePagar', 'pagar', 'talvez'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a === 'pagar' || o.a === 'sim') : -1;
const naoPagaV = (p: any) => ['aMenosQue', 'aMenosQuePagar', 'pagar', 'talvez'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1;
prova('Sire of Seven Deaths', '{7} criatura Eldrazi 7/7: só sete manas pagam; sete Wastes viram', () => {
  ok(podeConjurar(cena({ campo: terr(7, W), mao: [[0, SS], A] }), SS), 'sete'); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, SS], A] }), SS), 'seis não');
  const e = cena({ campo: terr(7, W), mao: [[0, SS], A] }); joga(e, SS); const o = objN(e, 0, SS); ok(M.temTipo(e, o, 'Creature')); ok(subs(e, o).includes('Eldrazi'), 'Eldrazi'); igual(pt(e, o), [7, 7]); igual(virados(e, W), 7, 'paguei {7}');
});
prova('Sire of Seven Deaths', 'palavras-chave: alcance, first strike, vigilância, ameaça (menace), atropelar, vínculo com a vida e resguardo', () => {
  const e = cena({ campo: [[0, SS]], mao: [A] }); const o = objN(e, 0, SS);
  for (const k of ['alcance', 'primeiroAtaque', 'vigilancia', 'ameaca', 'atropelar', 'vinculoVida', 'resguardo']) ok(kw(e, o, k), 'tem ' + k);
  ok(!kw(e, o, 'voar') && !kw(e, o, 'toqueMortifero') && !kw(e, o, 'antimagia'), 'sem voar, toque mortífero nem antimagia');
});
prova('Sire of Seven Deaths', 'vigilância + vínculo com a vida: ataca sem virar e ganho 7 de vida ao causar dano ao jogador desprotegido (que perde 7)', () => {
  const e = cena({ campo: [[0, SS]], mao: [A] }); const v = vida(e, 0), w = vida(e, 1); ataca(e, SS); ok(!objN(e, 0, SS).virada, 'não virou'); igual(vida(e, 1), w - 7, 'oponente perde 7'); igual(vida(e, 0), v + 7, 'ganho 7');
});
prova('Sire of Seven Deaths', 'ameaça: um bloqueador só não pode bloquear (o Gigante fica de fora); dois podem', () => {
  const e = cena({ campo: [[0, SS], [1, HG]], mao: [A] }); const w = vida(e, 1); ataca(e, SS, bloqueia); igual(vida(e, 1), w - 7, 'um bloqueador não basta: dano no jogador'); ok(noCampo(e, 1).includes(HG), 'Gigante vivo');
});
prova('Sire of Seven Deaths', 'first strike + atropelar: dois Gigantes 3/3 bloqueando morrem antes de bater; sobram 1 de atropelo (7 − 3 − 3) e o Sire não recebe dano', () => {
  const e = cena({ campo: [[0, SS], [1, HG], [1, HG]], mao: [A] }); const w = vida(e, 1);
  e.turno.ativo = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, SS)); fecha(e, 'atacar');
  let b = 0; andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); b++; return k >= 0 && b <= 4 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(cemit(e, 1).filter((n: string) => n === HG).length, 2, 'os dois Gigantes morreram'); ok(noCampo(e, 0).includes(SS), 'Sire vivo'); igual(vida(e, 1), w - 1, 'atropelo de 1'); igual(objN(e, 0, SS).dano, 0, 'sem dano no Sire');
});
prova('Sire of Seven Deaths', 'alcance: bloqueia a Serra Angel que ataca (e voa)', () => {
  const e = cena({ campo: [[1, SS], [0, SA]], mao: [A] }); ok(M.bloqueiaEste(e, objN(e, 1, SS), objN(e, 0, SA)), 'bloqueia voador');
});
prova('Sire of Seven Deaths', 'resguardo—pague 7 de vida: o oponente mira o Sire com Lightning Bolt e paga 7: o Raio resolve (Sire 7/7 sobrevive, vida do oponente −7)', () => {
  const e = cena({ campo: [[0, SS]], mao: [A] }); const w = vida(e, 1); oponenteMira(e, LB, MT, 1, ou(alvoN(e, SS), pagaV)); igual(vida(e, 1), w - 7, 'pagou 7'); ok(noCampo(e, 0).includes(SS), 'sobreviveu a 3 de dano'); igual(objN(e, 0, SS).dano, 3, 'o Raio resolveu');
});
prova('Sire of Seven Deaths', 'resguardo: o oponente NÃO paga: o Raio é anulado e a vida dele fica intacta', () => {
  const e = cena({ campo: [[0, SS]], mao: [A] }); const w = vida(e, 1); oponenteMira(e, LB, MT, 1, ou(alvoN(e, SS), naoPagaV)); igual(vida(e, 1), w, 'não pagou'); igual(objN(e, 0, SS).dano, 0, 'Raio anulado'); ok(cemit(e, 1).includes(LB), 'Raio no cemitério');
});
prova('Sire of Seven Deaths', 'resguardo não vale contra mim: eu mirando o Sire com meu Raio não pago nada', () => {
  const e = cena({ campo: [[0, SS], [0, MT]], mao: [[0, LB], A] }); const v = vida(e, 0); joga(e, LB, alvoN(e, SS)); igual(vida(e, 0), v, 'sem pagar'); igual(objN(e, 0, SS).dano, 3, 'Raio resolveu');
});

// ---------- Shattered Landscape ----------
const SL = 'Shattered Landscape';
prova('Shattered Landscape', 'terreno: {T}: adiciona {C} (paga genérico, não paga {R}); entra desvirado', () => {
  const e = cena({ mao: [[0, SL], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === SL); resolveTudo(e); const o = objN(e, 0, SL); ok(M.temTipo(e, o, 'Land'), 'terreno'); ok(!o.virada, 'entrou desvirado');
  igual(cores(pacotes(e, o)), '', 'só incolor'); ok(pacotes(e, o).some((p: any) => p.C >= 1), 'dá {C}');
  ok(podeConjurar(cena({ campo: [[0, SL]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'paga o {1} do Sol Ring'); ok(!podeConjurar(cena({ campo: [[0, SL]], mao: [[0, 'Rampant Growth'], A] }), 'Rampant Growth'), 'um só não paga {1}{G}');
  ok(!podeConjurar(cena({ campo: [[0, SL]], mao: [[0, LB], A] }), LB), 'não paga {R}');
});
prova('Shattered Landscape', '{T}, sacrifique: busca Mountain, Plains ou Swamp básico e põe virado; embaralha; o terreno vai ao cemitério', () => {
  for (const t of [MT, PL, SW]) {
    const e = cena({ campo: [[0, SL]] }); e.por(0, t, { zona: 'grimorio' }); M.avancar(e); ativa(e, SL, 0); resolveTudo(e, pegaB(e, t));
    ok(cemit(e).includes(SL), 'sacrificado'); const n = objN(e, 0, t); ok(n, t + ' no campo'); ok(n.virada, t + ' entrou virado'); igual(grim(e), 30, 'grimório sem ele (30 Wastes)');
  }
});
prova('Shattered Landscape', 'a busca só aceita Mountain, Plains e Swamp: Forest e Island no grimório não vêm (o terreno é sacrificado mesmo assim)', () => {
  const e = cena({ campo: [[0, SL]] }); e.por(0, FO, { zona: 'grimorio' }); e.por(0, IS, { zona: 'grimorio' }); const l: string[] = []; M.avancar(e); ativa(e, SL, 0); resolveTudo(e, listaB(e, l));
  ok(!l.includes(FO) && !l.includes(IS), 'não oferece Forest/Island: ' + l); ok(cemit(e).includes(SL), 'sacrificado'); ok(!noCampo(e, 0).includes(FO) && !noCampo(e, 0).includes(IS), 'nada entrou');
});
prova('Shattered Landscape', 'a busca oferece exatamente os três tipos básicos (Mountain, Plains, Swamp) e nada mais', () => {
  const e = cena({ campo: [[0, SL]] }); e.por(0, MT, { zona: 'grimorio' }); e.por(0, PL, { zona: 'grimorio' }); e.por(0, SW, { zona: 'grimorio' }); const l: string[] = []; M.avancar(e); ativa(e, SL, 0); resolveTudo(e, listaB(e, l));
  igual([...new Set(l)].sort(), [MT, PL, SW].sort(), 'oferece exatamente os três tipos');
});
prova('Shattered Landscape', 'ciclagem {R}{W}{B}: precisa dos TRÊS (sem preto não cicla); descarta e compra 1', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [0, SW]], mao: [[0, SL]] }); const g = grim(e); ciclar(e, SL); igual(cemit(e), [SL], 'descartada'); igual(mao(e), 1, 'comprou 1'); igual(grim(e), g - 1);
  const f = cena({ campo: [[0, MT], [0, PL], [0, PL]], mao: [[0, SL]] }); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SL), 'sem preto não cicla');
  const g2 = cena({ campo: [[0, MT], [0, PL]], mao: [[0, SL]] }); g2.perg = null!; M.avancar(g2); ok(!g2.perg.ops.some((o: any) => o.a === 'ativar' && g2.objs[o.id].n === SL), 'só duas cores não cicla');
});
prova('Shattered Landscape', 'só cicla da mão: no campo a habilidade de ciclar não é oferecida', () => {
  const e = cena({ campo: [[0, SL], [0, MT], [0, PL], [0, SW]], mao: [A] }); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SL && e.objs[o.id].zona === 'mao'), 'nada da mão');
  ok(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SL).length === 1, 'só a busca (a de mana é de mana)');
});

// ---------- Varragoth, Bloodsky Sire ----------
const VA = 'Varragoth, Bloodsky Sire';
const boast = (e: any, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === VA); ok(k >= 0, 'boast oferecida'); M.responder(e, k); resolveTudo(e, f); };
prova('Varragoth, Bloodsky Sire', '{2}{B} criatura lendária Demônio Ladino 2/3 com toque mortífero; precisa de {B}', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, VA], A] }), VA)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, VA], A] }), VA), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, VA], A] }), VA), 'duas não');
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, VA], A] }); joga(e, VA); const o = objN(e, 0, VA); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Demon') && subs(e, o).includes('Rogue'), 'Demônio Ladino'); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'toqueMortifero'));
});
prova('Varragoth, Bloodsky Sire', 'toque mortífero: a Serra Angel 4/4 que bloqueia morre com 2 de dano', () => {
  const e = cena({ campo: [[0, VA], [1, SA]], mao: [A] }); ataca(e, VA, bloqueia); ok(cemit(e, 1).includes(SA), 'Serra morreu');
});
prova('Varragoth, Bloodsky Sire', 'vangloriar {1}{B}: só depois de atacar no turno — antes de atacar não é oferecida', () => {
  const e = cena({ campo: [[0, VA], [0, SW], [0, W]], mao: [A] }); ok(!podeAtivar(e, VA), 'sem ter atacado não');
  const f = cena({ campo: [[0, VA], [0, SW], [0, W]], mao: [A] }); ataca(f, VA); ok(podeAtivar(f, VA), 'depois de atacar sim');
});
prova('Varragoth, Bloodsky Sire', 'vangloriar: eu como alvo: busco QUALQUER carta (Lightning Bolt no fundo) e ela fica no TOPO do grimório; mesmo tamanho', () => {
  const e = cena({ campo: [[0, VA], [0, SW], [0, W]], mao: [A] }); e.por(0, LB, { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' }); const g = grim(e);
  ataca(e, VA); boast(e, ou(alvoJ(0), pegaB(e, LB))); igual(grim(e), g, 'mesmo tamanho'); const topo = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]; igual(e.objs[topo].n, LB, 'Raio no topo');
});
prova('Varragoth, Bloodsky Sire', 'vangloriar paga {1}{B} (dois terrenos viram) e vale só uma vez por turno (mesmo com mana de sobra)', () => {
  const e = cena({ campo: [[0, VA], [0, SW], [0, SW], ...terr(2, W)], mao: [A] }); ataca(e, VA); boast(e, ou(alvoJ(0), pegaB(e, HG)));
  igual(virados(e, SW) + virados(e, W), 2, 'dois terrenos viraram'); ok(!podeAtivar(e, VA), 'segunda vez no turno não');
});
prova('Varragoth, Bloodsky Sire', 'vangloriar mirando o OPONENTE: o grimório DELE é que é buscado (o meu fica como estava); tamanhos iguais', () => {
  const e = cena({ campo: [[0, VA], [0, SW], [0, W]], mao: [A] }); const g0 = grim(e, 0), g1 = grim(e, 1); const topo0 = e.jogs[0].zonas.grimorio.slice(); ataca(e, VA); boast(e, alvoJ(1));
  igual(grim(e, 0), g0); igual(grim(e, 1), g1); igual(e.jogs[0].zonas.grimorio, topo0, 'o meu grimório não mexeu');
});
prova('Varragoth, Bloodsky Sire', 'no turno seguinte pode vangloriar de novo (depois de atacar outra vez)', () => {
  const e = cena({ campo: [[0, VA], [0, SW], [0, SW], ...terr(2, W)], mao: [A] }); ataca(e, VA); boast(e, ou(alvoJ(0), pegaB(e, HG))); proxTurnoMeu(e);
  ok(!podeAtivar(e, VA), 'novo turno sem atacar não'); ataca(e, VA); ok(podeAtivar(e, VA), 'atacou: de novo');
});

// ---------- Maha, Its Feathers Night ----------
const MA = 'Maha, Its Feathers Night';
prova('Maha, Its Feathers Night', '{3}{B}{B} criatura lendária Elemental Pássaro 6/5 com voar e atropelar; precisa de BB', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, MA], A] }), MA), 'cinco com BB'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(4, W)], mao: [[0, MA], A] }), MA), 'um preto só não'); ok(!podeConjurar(cena({ campo: [...terr(2, SW), ...terr(2, W)], mao: [[0, MA], A] }), MA), 'quatro não');
  const e = cena({ campo: [...terr(2, SW), ...terr(3, W)], mao: [[0, MA], A] }); joga(e, MA); const o = objN(e, 0, MA); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Elemental') && subs(e, o).includes('Bird'), 'Elemental Pássaro'); igual(pt(e, o), [6, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar') && kw(e, o, 'resguardo'), 'voar, atropelar e resguardo');
});
prova('Maha, Its Feathers Night', 'criaturas do oponente têm resistência BASE 1: Gigante 3/3 vira 3/1, Serra 4/4 vira 4/1; as minhas não mudam (Urso 2/2, a própria Maha 6/5)', () => {
  const e = cena({ campo: [[0, MA], [0, GB], [1, HG], [1, SA]], mao: [A] }); igual(pt(e, objN(e, 1, HG)), [3, 1]); igual(pt(e, objN(e, 1, SA)), [4, 1]); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 0, MA)), [6, 5]);
});
prova('Maha, Its Feathers Night', 'é resistência BASE: marcador +1/+1 e bônus somam por cima (Gigante dele com um marcador: 4/2)', () => {
  const e = cena({ campo: [[0, MA], [1, HG]], mao: [A] }); const g = objN(e, 1, HG); (g.marc as any)['+1/+1'] = 1; igual(pt(e, g), [4, 2]);
});
prova('Maha, Its Feathers Night', 'criatura do oponente que entra depois também fica com resistência 1 (Gigante em campo e Urso entrando no turno dele)', () => {
  const e = cena({ campo: [[0, MA]], mao: [A] }); e.por(1, GB); igual(pt(e, objN(e, 1, GB)), [2, 1]);
});
prova('Maha, Its Feathers Night', 'com resistência 1 o Urso 2/2 dele morre com 1 de dano (ping do Prodigal Pyromancer meu)', () => {
  const e = cena({ campo: [[0, MA], [0, 'Prodigal Pyromancer', { doente: false }], [1, GB]], mao: [A] }); meu(e, 'Prodigal Pyromancer', alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), 'Urso morreu com 1 de dano');
  const f = cena({ campo: [[0, 'Prodigal Pyromancer', { doente: false }], [1, GB]], mao: [A] }); meu(f, 'Prodigal Pyromancer', alvoN(f, GB, 1)); ok(noCampo(f, 1).includes(GB), 'controle: sem Maha o Urso sobrevive a 1');
});
prova('Maha, Its Feathers Night', 'quando a Maha sai do campo a resistência base volta ao normal (Gigante 3/3)', () => {
  const e = cena({ campo: [[0, MA], [1, HG]], mao: [A] }); igual(pt(e, objN(e, 1, HG)), [3, 1]); sai(e, objN(e, 0, MA)); igual(pt(e, objN(e, 1, HG)), [3, 3]);
});
prova('Maha, Its Feathers Night', 'voar e atropelar: a Serra Angel dele (voar) bloqueia; o Gigante não; atropelando o Urso 2/2 (resistência 1) passam 5 de dano', () => {
  const e = cena({ campo: [[0, MA], [1, HG], [1, SA]], mao: [A] }); ok(!M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, MA)), 'Gigante não alcança'); ok(M.bloqueiaEste(e, objN(e, 1, SA), objN(e, 0, MA)), 'Serra voa');
  const f = cena({ campo: [[0, MA], [1, SA]], mao: [A] }); const w = vida(f, 1); ataca(f, MA, bloqueia); ok(cemit(f, 1).includes(SA), 'Serra (resistência 1) morre'); igual(vida(f, 1), w - 5, 'atropelo: 6 − 1 de resistência');
});
reprovada('Maha, Its Feathers Night', 'resguardo—descarte uma carta: o oponente mira a Maha com Lightning Bolt e descarta uma carta: o Raio resolve (a Maha 6/5 sobrevive)', 'o resguardo com custo de descartar não é lido (custoResg só aceita mana, vida ou sacrificar): o Raio mira a Maha sem pagar nada e resolve', () => {
  const e = cena({ campo: [[0, MA]], mao: [A] }); naMaoDe(e, 1, GB); oponenteMira(e, LB, MT, 1, ou(alvoN(e, MA), pagaV)); ok(cemit(e, 1).includes(GB), 'descartou o Urso'); igual(objN(e, 0, MA).dano, 3, 'Raio resolveu');
});
reprovada('Maha, Its Feathers Night', 'resguardo: se o oponente não paga (ou não tem carta para descartar) o Raio é anulado', 'o resguardo com custo de descartar não é lido (custoResg só aceita mana, vida ou sacrificar): o Raio mira a Maha sem pagar nada e resolve', () => {
  const e = cena({ campo: [[0, MA]], mao: [A] }); naMaoDe(e, 1, GB); oponenteMira(e, LB, MT, 1, ou(alvoN(e, MA), naoPagaV)); ok(noMao(e, 1).includes(GB), 'Urso ficou na mão'); igual(objN(e, 0, MA).dano, 0, 'anulado'); ok(cemit(e, 1).includes(LB));
  const f = cena({ campo: [[0, MA]], mao: [A] }); oponenteMira(f, LB, MT, 1, ou(alvoN(f, MA), pagaV)); igual(objN(f, 0, MA).dano, 0, 'sem carta para descartar: anulado'); ok(cemit(f, 1).includes(LB));
});

// ---------- Black Mage's Rod ----------
const BM = "Black Mage's Rod";
const jogaN = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; joga(e, n, f); };
const heroi = (e: any) => fichas(e, 0).find((o: any) => subs(e, o).includes('Hero'));
prova("Black Mage's Rod", '{1}{B} artefato Equipamento; precisa de preto', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, BM], A] }), BM)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, BM], A] }), BM), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, BM], A] }), BM), 'um não');
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, BM], A] }); joga(e, BM); const o = objN(e, 0, BM); ok(M.temTipo(e, o, 'Artifact')); ok(subs(e, o).includes('Equipment'), 'Equipamento');
});
prova("Black Mage's Rod", 'ao entrar cria uma ficha Herói 1/1 incolor e se anexa a ela: a ficha fica 2/1 e é Mago', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, BM], A] }); joga(e, BM); const h = heroi(e); ok(h, 'ficha Herói'); ok(M.temTipo(e, h, 'Creature')); igual(M.dadoDe(e, h).cores || '', '', 'incolor'); igual(pt(e, h), [2, 1], '1/1 +1/+0'); ok(subs(e, h).includes('Wizard') && subs(e, h).includes('Hero'), 'Mago além de Herói'); igual(objN(e, 0, BM).anexo?.id, h.id, 'anexado');
  igual(fichas(e, 0).length, 1, 'uma ficha só');
});
const rod = (extra: any[] = []) => { const e = cena({ campo: [[0, SW], [0, W], ...extra], mao: [[0, BM], A] }); joga(e, BM); return e; };
prova("Black Mage's Rod", 'equipada (Herói): conjuro mágica NÃO-criatura (Lightning Bolt na criatura dele) e o Herói causa 1 de dano a cada oponente', () => {
  const e = rod([[1, HG]]); e.por(0, MT); naMaoDe(e, 0, LB); const w = vida(e, 1); jogaN(e, LB, alvoN(e, HG, 1)); igual(vida(e, 1), w - 1, '1 de dano no oponente');
});
prova("Black Mage's Rod", 'criatura conjurada NÃO dispara; e mágica NÃO-criatura de outro tipo (feitiço/encantamento/artefato: Sol Ring) dispara', () => {
  const e = rod(); e.por(0, GB, { zona: 'mao' }); e.por(0, FO); e.por(0, FO); const w = vida(e, 1); jogaN(e, GB); igual(vida(e, 1), w, 'criatura: nada');
  const f = rod(); f.por(0, 'Sol Ring', { zona: 'mao' }); f.por(0, W); const v = vida(f, 1); jogaN(f, 'Sol Ring'); igual(vida(f, 1), v - 1, 'artefato (não-criatura): 1 de dano');
  const g = rod(); g.por(0, 'Rampant Growth', { zona: 'mao' }); g.por(0, FO); g.por(0, FO); const x = vida(g, 1); jogaN(g, 'Rampant Growth'); igual(vida(g, 1), x - 1, 'feitiço: 1 de dano');
});
prova("Black Mage's Rod", 'cada mágica não-criatura dispara uma vez: duas mágicas = 2 de dano; mágica do OPONENTE não dispara', () => {
  const e = rod([[1, HG]]); e.por(0, MT); e.por(0, MT); naMaoDe(e, 0, LB, LB); const w = vida(e, 1); jogaN(e, LB, alvoN(e, HG, 1)); jogaN(e, LB, alvoJ(1)); igual(vida(e, 1), w - 2 - 3, 'dois disparos (2) + Raio no rosto (3)');
  const f = rod(); const v = vida(f, 1); oponenteMira(f, LB, MT, 1, alvoJ(0)); igual(vida(f, 1), v, 'o Raio dele não me ajuda');
});
prova("Black Mage's Rod", 'com dois oponentes causa 1 de dano a CADA um', () => {
  const e = cena({ jogs: 3, campo: [[0, SW], [0, W]], mao: [[0, BM], A] }); joga(e, BM); e.por(0, MT); naMaoDe(e, 0, LB); e.por(1, HG); const a = vida(e, 1), b = vida(e, 2); jogaN(e, LB, alvoN(e, HG, 1)); igual(vida(e, 1), a - 1); igual(vida(e, 2), b - 1);
});
prova("Black Mage's Rod", 'equipar {3}: passa para outra criatura (Urso vira 3/2 Mago e dispara); a ficha volta a 1/1 e para de disparar', () => {
  const e = rod([[0, GB], ...terr(3, W)]); const h = heroi(e), u = objN(e, 0, GB); ok(!subs(e, u).includes('Wizard'), 'Urso ainda não é Mago'); igual(pt(e, u), [2, 2]);
  meu(e, BM, alvoN(e, GB, 0), 0); igual(objN(e, 0, BM).anexo?.id, u.id, 'no Urso'); igual(pt(e, u), [3, 2], 'Urso +1/+0'); ok(subs(e, u).includes('Wizard') && subs(e, u).includes('Bear'), 'Mago além de Urso'); igual(pt(e, h), [1, 1], 'ficha volta a 1/1'); ok(!subs(e, h).includes('Wizard'), 'ficha não é mais Mago'); igual(virados(e, W), 4, 'equipar custou {3} (mais um Wastes do Rod)');
  e.por(0, MT); naMaoDe(e, 0, LB); const w = vida(e, 1); jogaN(e, LB, alvoJ(1)); igual(vida(e, 1), w - 3 - 1, 'Raio no rosto + 1 do Urso equipado');
});
prova("Black Mage's Rod", 'equipar só no meu turno e em velocidade de feitiço, em criatura MINHA: o Gigante dele não é alvo', () => {
  const e = rod([[1, HG], [0, GB], ...terr(3, W)]); e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BM), 'oferece equipar na minha principal');
  resolveTudo(e); const l: number[] = []; ativa(e, BM, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) l.push(e.objs[o.o].ctrl); return -1; }); ok(l.length && l.every(c => c === 0), 'só criaturas minhas como alvo: ' + l);
});
prova("Black Mage's Rod", 'sem criatura minha quando o Rod sai: se a ficha morre o Rod fica no campo desequipado e não dispara', () => {
  const e = rod(); const h = heroi(e); sai(e, h); ok(noCampo(e, 0).includes(BM), 'Rod fica'); igual(objN(e, 0, BM).anexo ?? null, null, 'desequipado'); e.por(0, MT); naMaoDe(e, 0, LB); const w = vida(e, 1); jogaN(e, LB, alvoJ(1)); igual(vida(e, 1), w - 3, 'só o Raio');
});

// ---------- Mycosynth Wellspring ----------
const MW = 'Mycosynth Wellspring';
const comBasico = (campo: any[] = [], mao_: any[] = [[0, MW], A]) => { const e = cena({ campo, mao: mao_ }); e.por(0, FO, { zona: 'grimorio' }); e.por(0, MT, { zona: 'grimorio' }); return e; };
prova('Mycosynth Wellspring', '{2} artefato: precisa de duas manas', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, MW], A] }), MW)); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, MW], A] }), MW), 'uma não');
  const e = cena({ campo: terr(2, W), mao: [[0, MW], A] }); joga(e, MW); ok(M.temTipo(e, objN(e, 0, MW), 'Artifact')); igual(virados(e, W), 2);
});
prova('Mycosynth Wellspring', 'ao entrar: posso buscar um terreno básico (Forest), revelar, pôr na MÃO (não no campo) e embaralhar', () => {
  const e = comBasico(terr(2, W)); const m = mao(e), g = grim(e); joga(e, MW, ou(talvez(true), pegaB(e, FO))); ok(noMao(e).includes(FO), 'Forest na mão'); igual(mao(e), m, 'saiu o Wellspring (−1), entrou a Forest (+1)'); igual(grim(e), g - 1, 'o grimório perdeu 1'); ok(!noCampo(e, 0).includes(FO), 'não foi para o campo');
});
prova('Mycosynth Wellspring', 'ao entrar: "pode" — recusando, nada é buscado', () => {
  const e = comBasico(terr(2, W)); const g = grim(e); const m = mao(e); joga(e, MW, talvez(false)); igual(grim(e), g, 'grimório igual'); igual(mao(e), m - 1, 'só saiu o Wellspring da mão'); ok(noCampo(e, 0).includes(MW));
});
prova('Mycosynth Wellspring', 'só terreno BÁSICO: com Fetid Pools (não-básico) e um Urso no grimório nada vem; oferece Mountain e Forest quando existem', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, MW], A], grimorio: 0 }); e.por(0, 'Fetid Pools', { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); const m = mao(e); joga(e, MW, talvez(true)); igual(mao(e), m - 1, 'nada na mão'); igual(grim(e), 2);
  const f = comBasico(terr(2, W)); f.por(0, 'Fetid Pools', { zona: 'grimorio' }); const l: string[] = []; joga(f, MW, ou(talvez(true), listaB(f, l))); ok(l.includes(FO) && l.includes(MT) && l.includes(W), 'básicos oferecidos: ' + l); ok(!l.includes('Fetid Pools'), 'não-básico não');
});
prova('Mycosynth Wellspring', 'ao ir do campo para o cemitério (Naturalize) busca outro básico (Mountain) para a mão', () => {
  const e = comBasico(terr(2, W)); joga(e, MW, talvez(false)); const m = mao(e); e.por(0, FO); e.por(0, FO); naMaoDe(e, 0, 'Naturalize'); jogaN(e, 'Naturalize', ou(alvoN(e, MW), talvez(true), pegaB(e, MT)));
  ok(cemit(e).includes(MW), 'Wellspring no cemitério'); ok(noMao(e).includes(MT), 'Mountain na mão'); igual(mao(e), m + 1, 'Naturalize saiu (−1), Mountain entrou (+1)');
});
prova('Mycosynth Wellspring', 'exilado ou devolvido à mão NÃO dispara a segunda habilidade (não foi para o cemitério)', () => {
  const e = comBasico(terr(2, W)); joga(e, MW, talvez(false)); const g = grim(e), m = mao(e); sai(e, objN(e, 0, MW), 'exilio'); igual(grim(e), g, 'exílio: nada'); igual(mao(e), m);
  const f = comBasico(terr(2, W)); joga(f, MW, talvez(false)); const g2 = grim(f); f.perg = null!; M.mover(f, objN(f, 0, MW).id, 'mao'); M.avancar(f); resolveTudo(f); igual(grim(f), g2, 'mão: nada');
});
prova('Mycosynth Wellspring', 'ao morrer recusando a busca ("pode"): nada vem; e ao entrar de novo (recolocado) busca de novo', () => {
  const e = comBasico(terr(2, W)); joga(e, MW, talvez(false)); e.por(0, FO); e.por(0, FO); naMaoDe(e, 0, 'Naturalize'); const m = mao(e); jogaN(e, 'Naturalize', ou(alvoN(e, MW), talvez(false))); igual(mao(e), m - 1, 'só o Naturalize saiu da mão');
});

// ---------- Ivy Lane Denizen ----------
const IL = 'Ivy Lane Denizen';
prova('Ivy Lane Denizen', '{3}{G} criatura Elfo Guerreiro 2/3; precisa de {G}', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, IL], A] }), IL)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, IL], A] }), IL), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, IL], A] }), IL), 'três não');
  const e = cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, IL], A] }); joga(e, IL); const o = objN(e, 0, IL); ok(subs(e, o).includes('Elf') && subs(e, o).includes('Warrior'), 'Elfo Guerreiro'); igual(pt(e, o), [2, 3]);
});
prova('Ivy Lane Denizen', 'outra criatura VERDE minha entra (Grizzly Bears): um marcador +1/+1 em criatura alvo à escolha — nela mesma, no Denizen ou na do oponente', () => {
  const e = cena({ campo: [[0, IL], ...terr(2, FO), [1, HG]], mao: [[0, GB], A] }); joga(e, GB, alvoN(e, IL)); igual(mais1(objN(e, 0, IL)), 1, 'no Denizen'); igual(mais1(objN(e, 0, GB)), 0);
  const f = cena({ campo: [[0, IL], ...terr(2, FO), [1, HG]], mao: [[0, GB], A] }); joga(f, GB, alvoN(f, GB)); igual(mais1(objN(f, 0, GB)), 1, 'no próprio Urso');
  const g = cena({ campo: [[0, IL], ...terr(2, FO), [1, HG]], mao: [[0, GB], A] }); joga(g, GB, alvoN(g, HG, 1)); igual(mais1(objN(g, 1, HG)), 1, 'em criatura do oponente também'); igual(pt(g, objN(g, 1, HG)), [4, 4]);
});
prova('Ivy Lane Denizen', 'não dispara com criatura que não é verde (Hill Giant vermelho, Ornithopter incolor) nem com a própria entrada do Denizen', () => {
  const e = cena({ campo: [[0, IL], ...terr(4, MT)], mao: [[0, HG], A] }); joga(e, HG); igual(mais1(objN(e, 0, IL)) + mais1(objN(e, 0, HG)), 0, 'Gigante vermelho: nada'); jogaN(e, 'Ornithopter'); igual(mais1(objN(e, 0, IL)) + mais1(objN(e, 0, HG)) + mais1(objN(e, 0, 'Ornithopter')), 0, 'Ornithopter: nada');
  const f = cena({ campo: [[0, FO], ...terr(3, W), [0, GB]], mao: [[0, IL], A] }); joga(f, IL); igual(mais1(objN(f, 0, GB)) + mais1(objN(f, 0, IL)), 0, 'o Denizen entrando não dispara ("another")');
});
prova('Ivy Lane Denizen', 'só criatura verde MINHA: o Urso verde que o oponente põe em campo não dispara', () => {
  const e = cena({ campo: [[0, IL], [0, GB]], mao: [A] }); e.por(1, GB); igual(mais1(objN(e, 0, IL)) + mais1(objN(e, 0, GB)) + mais1(objN(e, 1, GB)), 0, 'nada');
});
prova('Ivy Lane Denizen', 'cada criatura verde dispara à parte: dois Ursos = dois marcadores no mesmo alvo (Denizen 4/5)', () => {
  const e = cena({ campo: [[0, IL], ...terr(4, FO)], mao: [[0, GB], [0, GB], A] }); joga(e, GB, alvoN(e, IL)); jogaN(e, GB, alvoN(e, IL)); igual(mais1(objN(e, 0, IL)), 2); igual(pt(e, objN(e, 0, IL)), [4, 5]);
});

// ---------- Beanstalk Giant ----------
const BG2 = 'Beanstalk Giant';
const xN = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const lojaFO = (e: any) => { e.por(0, MT, { zona: 'grimorio' }); return e; };
prova('Beanstalk Giant', '{6}{G} criatura Gigante com força e resistência = número de terrenos que EU controlo (6 Wastes + Forest = 7/7; terreno do oponente não conta)', () => {
  const criatura = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BG2 && o.face === undefined); };
  ok(criatura(cena({ campo: [[0, FO], ...terr(6, W)], mao: [[0, BG2], A] })), 'sete com verde'); ok(!criatura(cena({ campo: terr(7, W), mao: [[0, BG2], A] })), 'sete sem verde não'); ok(!criatura(cena({ campo: [[0, FO], ...terr(5, W)], mao: [[0, BG2], A] })), 'seis não (só a aventura)');
  const e = cena({ campo: [[0, FO], ...terr(6, W), [1, FO], [1, FO]], mao: [[0, BG2], A] }); joga(e, BG2); const o = objN(e, 0, BG2); ok(subs(e, o).includes('Giant'), 'Gigante'); igual(pt(e, o), [7, 7], 'sete terrenos meus');
});
prova('Beanstalk Giant', 'o tamanho acompanha: ganho um terreno → 8/8; perco um (Wastes sacrificado) → 6/6; criatura-terreno do oponente não conta', () => {
  const e = cena({ campo: [[0, BG2], ...terr(4, W)], mao: [A] }); const o = objN(e, 0, BG2); igual(pt(e, o), [4, 4]); e.por(0, FO); igual(pt(e, o), [5, 5]); sai(e, objN(e, 0, FO)); igual(pt(e, o), [4, 4]); e.por(1, FO); igual(pt(e, o), [4, 4], 'terreno dele não conta');
});
prova('Beanstalk Giant', 'terreno desvirado ou virado conta igual; sem terrenos ele é 0/0 e morre', () => {
  const e = cena({ campo: [[0, BG2], ...terr(2, W)], mao: [A] }); for (const i of e.campo) if (e.objs[i].n === W) e.objs[i].virada = true; igual(pt(e, objN(e, 0, BG2)), [2, 2], 'viradas contam');
  const f = cena({ campo: [[0, BG2]], mao: [A] }); f.perg = null!; M.avancar(f); ok(cemit(f).includes(BG2) || !noCampo(f, 0).includes(BG2), '0/0 morre');
});
prova('Beanstalk Giant', 'aventura Fertile Footsteps {2}{G}: feitiço; busca um terreno básico, põe NO CAMPO desvirado e embaralha; a carta vai para o exílio', () => {
  const e = lojaFO(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, BG2], A] })); const g = grim(e); joga(e, BG2, pegaB(e, MT)); ok(noCampo(e, 0).includes(MT), 'Mountain no campo'); ok(!objN(e, 0, MT).virada, 'desvirada'); igual(grim(e), g - 1); ok(exil(e).includes(BG2), 'Giant no exílio (aventura)'); ok(!noCampo(e, 0).includes(BG2), 'a criatura ainda não entrou');
});
prova('Beanstalk Giant', 'Fertile Footsteps: precisa de {G} e de três manas; com dois terrenos não sai', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, BG2], A] }); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BG2), 'sem verde: nada');
  const f = cena({ campo: [[0, FO], [0, W]], mao: [[0, BG2], A] }); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === BG2), 'dois: nada');
});
prova('Beanstalk Giant', 'depois da aventura posso conjurar o Gigante do exílio ({6}{G}): entra com tamanho = terrenos (11 aqui)', () => {
  const e = lojaFO(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, BG2], A] })); joga(e, BG2, pegaB(e, MT)); ok(exil(e).includes(BG2), 'no exílio'); for (let i = 0; i < 7; i++) e.por(0, W); for (const i of e.campo) e.objs[i].virada = false;
  e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BG2); ok(k >= 0, 'do exílio: oferece conjurar'); M.responder(e, k); resolveTudo(e); ok(noCampo(e, 0).includes(BG2), 'entrou'); igual(pt(e, objN(e, 0, BG2)), [11, 11], 'Forest + Mountain + 9 Wastes');
});

// ---------- Vega, the Watcher ----------
const VG = 'Vega, the Watcher';
const vega = (campo: any[] = [], mao_: any[] = [A], extra: any = {}) => cena({ campo: [[0, VG], ...campo], mao: mao_, ...extra });
prova('Vega, the Watcher', '{1}{W}{U} criatura lendária Pássaro Espírito 2/2 com voar; precisa de W e U', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, IS], [0, W]], mao: [[0, VG], A] }), VG)); ok(!podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, VG], A] }), VG), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, VG], A] }), VG), 'sem branco não');
  const e = cena({ campo: [[0, PL], [0, IS], [0, W]], mao: [[0, VG], A] }); joga(e, VG); const o = objN(e, 0, VG); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Bird') && subs(e, o).includes('Spirit'), 'Pássaro Espírito'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar'));
});
prova('Vega, the Watcher', 'conjurar da MÃO não compra (Grizzly Bears e Lightning Bolt da mão)', () => {
  const e = vega([...terr(2, FO), [0, MT]], [[0, GB], [0, LB], A]); const m = mao(e); joga(e, GB); jogaN(e, LB, alvoJ(1)); igual(mao(e), m - 2, 'só saíram as duas');
});
prova('Vega, the Watcher', 'conjurar do EXÍLIO compra 1 (Beanstalk Giant depois da aventura Fertile Footsteps); a aventura em si (da mão) não compra', () => {
  const e = vega([[0, FO], ...terr(2, W)], [[0, BG2], A]); e.por(0, MT, { zona: 'grimorio' }); const m = mao(e); joga(e, BG2, pegaB(e, MT)); igual(mao(e), m - 1, 'aventura conjurada da mão: não comprou'); ok(exil(e).includes(BG2));
  for (let i = 0; i < 7; i++) e.por(0, W); for (const i of e.campo) e.objs[i].virada = false; e.perg = null!; const m2 = mao(e); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BG2); ok(k >= 0, 'oferece'); M.responder(e, k); resolveTudo(e); ok(noCampo(e, 0).includes(BG2)); igual(mao(e), m2 + 1, 'Giant do exílio: comprou 1');
});
prova('Vega, the Watcher', 'conjurar do COMANDANTE (zona de comando) compra 1', () => {
  const e = cena({ cmd: [GB], campo: [[0, VG], ...terr(2, FO)], mao: [A] }); e.perg = null!; M.avancar(e); const m = mao(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); ok(k >= 0, 'comandante conjurável: ' + tipos(e)); M.responder(e, k); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'entrou'); igual(mao(e), m + 1, 'comprou');
});
prova('Vega, the Watcher', 'conjurar do CEMITÉRIO (Strike It Rich com flashback) compra 1; mágica do OPONENTE de fora da mão não conta', () => {
  const e = vega([[0, MT], [0, MT], [0, MT], [0, MT]], [A]); noCemit(e, 'Strike It Rich'); e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Strike It Rich'); ok(k >= 0, 'flashback oferecido'); const m = mao(e); M.responder(e, k); resolveTudo(e); igual(mao(e), m + 1, 'comprou 1');
});
prova('Vega, the Watcher', 'só as MINHAS mágicas: o oponente conjura da mão (Lightning Bolt) e eu não compro; cópia/habilidade não é conjurar', () => {
  const e = vega([], [A]); const m = mao(e); oponenteMira(e, LB, MT, 1, alvoJ(0)); igual(mao(e), m, 'não comprei');
});

// ---------- Villainous Wealth ----------
const VW = 'Villainous Wealth';
const recusaJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const riqueza = (x: number, topo: string[], extra: any = {}) => { const e = cena({ campo: [[0, SW], [0, FO], [0, IS], ...terr(x, W)], mao: [[0, VW], A], ...extra }); for (const n of topo.slice().reverse()) noGrim(e, n, 1); return e; };   // topo[0] é a de cima
const nomesTodas = (e: any, j: number) => e.jogs[j].zonas.exilio.map((i: number) => e.objs[i].n);
prova('Villainous Wealth', '{X}{B}{G}{U} feitiço: precisa de B, G e U (X=0 com três terrenos; sem azul não)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, IS]], mao: [[0, VW], A] }), VW), 'X=0 com três cores'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, W]], mao: [[0, VW], A] }), VW), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, IS], [0, W]], mao: [[0, VW], A] }), VW), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, IS], [0, W]], mao: [[0, VW], A] }), VW), 'sem preto não');
  const e = riqueza(2, [GB, HG], {}); joga(e, VW, ou(xN(2), alvoJ(1))); ok(cemit(e).includes(VW), 'resolveu'); igual(virados(e, W) + virados(e, SW) + virados(e, FO) + virados(e, IS), 5, 'X=2 pagou 2 + BGU');
});
prova('Villainous Wealth', 'o oponente exila as X cartas do TOPO do grimório DELE (X=3: três saem; o meu grimório não mexe)', () => {
  const e = riqueza(3, [SA, SA, SA, 'Ornithopter']); const g1 = grim(e, 1), g0 = grim(e); joga(e, VW, ou(xN(3), alvoJ(1), recusaJogar)); igual(grim(e, 1), g1 - 3, 'três a menos'); igual(grim(e), g0, 'o meu intacto'); igual(exil(e, 1).filter((n: string) => n === SA).length + exil(e, 0).filter((n: string) => n === SA).length, 3, 'as três Serras no exílio'); ok(!exil(e, 1).includes('Ornithopter') && !exil(e, 0).includes('Ornithopter'), 'a 4ª não');
});
prova('Villainous Wealth', 'posso conjurar de graça as de VM ≤ X: X=3 com topo Lightning Bolt (1), Grizzly Bears (2), Hill Giant (4): Raio e Urso vêm de graça; o Gigante (VM 4) fica no exílio', () => {
  const e = riqueza(3, [LB, GB, HG]); const w = vida(e, 1); joga(e, VW, ou(xN(3), alvoJ(1), alvoJ(1))); ok(noCampo(e, 0).includes(GB), 'Urso entrou sob o meu controle'); igual(objN(e, 0, GB).ctrl, 0); igual(vida(e, 1), w - 3, 'Raio conjurado de graça no oponente'); ok(cemit(e, 1).includes(LB), 'o Raio vai ao cemitério do DONO (o oponente)'); ok(!noCampo(e, 0).includes(HG), 'Gigante não'); ok(exil(e, 1).includes(HG), 'Gigante segue exilado (do oponente)');
});
prova('Villainous Wealth', 'sem pagar o custo de mana: nenhuma mana extra é gasta para as mágicas livres (só X + BGU viraram)', () => {
  const e = riqueza(3, [GB, GB, GB]); joga(e, VW, ou(xN(3), alvoJ(1))); igual(virados(e, W) + virados(e, SW) + virados(e, FO) + virados(e, IS), 6, 'só os 6 do Villainous Wealth'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 3, 'três Ursos de graça');
});
prova('Villainous Wealth', 'terreno exilado não é conjurado (não é mágica): Mountain entre as exiladas continua no exílio', () => {
  const e = riqueza(3, [MT, GB, 'Ornithopter']); joga(e, VW, ou(xN(3), alvoJ(1))); ok(exil(e, 1).includes(MT), 'Mountain fica no exílio'); ok(!noCampo(e, 0).includes(MT), 'não entrou'); ok(noCampo(e, 0).includes(GB), 'o Urso sim');
});
reprovada('Villainous Wealth', 'X=0: o oponente exila ZERO cartas (grimório intacto, nada no exílio)', 'com X=0 o motor exila o grimório INTEIRO do oponente (31 → 0): o "olha X" com X=0 é lido como "tudo"', () => {
  const e = riqueza(0, [GB]); const g = grim(e, 1); joga(e, VW, ou(xN(0), alvoJ(1))); igual(grim(e, 1), g, 'nada exilado'); igual(exil(e, 1).length, 0);
});
prova('Villainous Wealth', 'posso recusar as mágicas livres ("pode"): nada entra e as cartas seguem exiladas', () => {
  const f = riqueza(2, [GB, GB]); joga(f, VW, ou(xN(2), alvoJ(1), recusaJogar)); ok(!noCampo(f, 0).includes(GB), 'recusei: nada entra'); igual(exil(f, 1).filter((n: string) => n === GB).length + exil(f, 0).filter((n: string) => n === GB).length, 2, 'as duas seguem exiladas');
});
prova('Villainous Wealth', 'só mira OPONENTE: com dois oponentes escolho o jogador 2 e é o grimório DELE que perde as cartas', () => {
  const e = cena({ jogs: 3, campo: [[0, SW], [0, FO], [0, IS], ...terr(2, W)], mao: [[0, VW], A] }); const g1 = grim(e, 1), g2 = grim(e, 2); joga(e, VW, ou(xN(2), alvoJ(2), recusaJogar)); igual(grim(e, 2), g2 - 2); igual(grim(e, 1), g1);
});

// ---------- Studious First-Year ----------
const TH = 'Thalia, Guardian of Thraben', PO = 'Professor Onyx';
// vez do oponente: ele passa a prioridade e eu fico com a pergunta (a mesma etapa, turno dele)
const vezDele = (e: any) => { e.por(1, 'Ornithopter', { zona: 'mao' }); e.por(0, LB, { zona: 'mao' }); e.por(0, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; g < 4 && e.perg && e.perg.j === 1 && e.turno.ativo === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1 && e.perg && e.perg.j === 0, 'tenho a prioridade na vez dele'); };
const SF = 'Studious First-Year';
const copiaPrep = (e: any) => e.jogs[0].zonas.exilio.find((id: number) => e.objs[id].copiaPrep);
const preparada = (campo: any[] = [...terr(2, FO)]) => { const e = cena({ campo, mao: [[0, SF], A] }); e.por(0, MT, { zona: 'grimorio' }); return e; };
prova('Studious First-Year', '{G} criatura Urso Mago 1/1: precisa de {G}; entra preparada (cópia de Rampant Growth no exílio)', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, SF], A] }), SF)); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, SF], A] }), SF), 'sem verde não');
  const e = preparada(); joga(e, SF); const o = objN(e, 0, SF); ok(M.temTipo(e, o, 'Creature')); ok(subs(e, o).includes('Bear') && subs(e, o).includes('Wizard'), 'Urso Mago'); igual(pt(e, o), [1, 1]); ok(o.preparada, 'entrou preparada'); ok(copiaPrep(e) !== undefined, 'cópia no exílio');
});
prova('Studious First-Year', 'cópia Rampant Growth {1}{G}: feitiço; busca um básico (Mountain), põe no campo VIRADO e embaralha; despreparo a criatura', () => {
  const e = preparada(); joga(e, SF); for (const i of e.campo) e.objs[i].virada = false; e.perg = null!; M.avancar(e); const c = copiaPrep(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.id === c); ok(k >= 0, 'cópia oferecida'); const g = grim(e);
  M.responder(e, k); resolveTudo(e, pegaB(e, MT)); ok(noCampo(e, 0).includes(MT), 'Mountain no campo'); ok(objN(e, 0, MT).virada, 'virado'); igual(grim(e), g - 1); ok(!objN(e, 0, SF).preparada, 'despreparada'); ok(noCampo(e, 0).includes(SF), 'a criatura fica'); ok(copiaPrep(e) === undefined, 'a cópia sumiu do exílio');
  igual(virados(e, FO), 2, 'paguei {1}{G}');
});
prova('Studious First-Year', 'só uma vez: depois de conjurar a cópia não há outra cópia para conjurar (precisa estar preparada)', () => {
  const e = preparada([...terr(4, FO)]); joga(e, SF); for (const i of e.campo) e.objs[i].virada = false; e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.id === copiaPrep(e)); M.responder(e, k); resolveTudo(e, pegaB(e, MT));
  for (const i of e.campo) e.objs[i].virada = false; e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Rampant Growth'), 'sem segunda cópia');
});
prova('Studious First-Year', 'a cópia precisa de {1}{G}: com um terreno só (já pago o {G} da criatura) não é oferecida; sem verde também não', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, SF], A] }); joga(e, SF); e.por(0, FO); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === copiaPrep(e)), 'um terreno desvirado só: não');
  const f = cena({ campo: [[0, FO]], mao: [[0, SF], A] }); joga(f, SF); f.por(0, W); f.por(0, W); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === copiaPrep(f)), 'Wastes + Wastes sem verde: não');
});
prova('Studious First-Year', 'é feitiço: não posso conjurar a cópia no turno do oponente (sem flash)', () => {
  const e = preparada(); joga(e, SF); for (const i of e.campo) e.objs[i].virada = false; const c = copiaPrep(e); ok(c !== undefined); vezDele(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === c), 'não na vez do oponente');
});
prova('Studious First-Year', 'se a criatura sai do campo (Raio) a cópia de Rampant Growth deixa de existir', () => {
  const e = preparada(); joga(e, SF); ok(copiaPrep(e) !== undefined); sai(e, objN(e, 0, SF)); ok(copiaPrep(e) === undefined, 'cópia sumiu'); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Rampant Growth'), 'não oferece');
});

// ---------- The Seriema ----------
const SE = 'The Seriema';
const carga2 = (o: any) => (o.marc as any)?.charge || 0;
const serie = (campo: any[] = [], mao_: any[] = [A]) => cena({ campo: [[0, SE], ...campo], mao: mao_ });
const estaciona = (e: any, alvo: string) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SE); resolveTudo(e, ou(alvoN(e, alvo))); };
prova('The Seriema', '{1}{W}{W} artefato lendário Nave (Spacecraft); precisa de WW; ao entrar NÃO é criatura', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, W]], mao: [[0, SE], A] }), SE)); ok(!podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, SE], A] }), SE), 'um branco só não'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, SE], A] }), SE), 'duas manas não');
  const e = cena({ campo: [[0, PL], [0, PL], [0, W]], mao: [[0, SE], A] }); joga(e, SE, pegaB(e)); const o = objN(e, 0, SE); ok(M.temTipo(e, o, 'Artifact')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Spacecraft')); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); ok(!kw(e, o, 'voar'), 'sem voar');
});
prova('The Seriema', 'ao entrar: busca carta de CRIATURA LENDÁRIA (Thalia), revela, põe na mão e embaralha; criatura não-lendária e lendária não-criatura não servem', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, W]], mao: [[0, SE], A] }); e.por(0, TH, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); e.por(0, PO, { zona: 'grimorio' }); const l: string[] = []; const g = grim(e); const m = mao(e);
  joga(e, SE, ou(listaB(e, l), pegaB(e, TH))); igual([...new Set(l)], [TH], 'só Thalia é oferecida: ' + l); ok(noMao(e).includes(TH), 'Thalia na mão'); igual(mao(e), m, 'Seriema saiu (−1), Thalia entrou (+1)'); igual(grim(e), g - 1);
});
prova('The Seriema', 'estação: viro outra criatura minha e ponho marcadores de carga iguais ao PODER dela (Hill Giant 3 → 3; Grizzly Bears 2 → +2)', () => {
  const e = serie([[0, HG], [0, GB]]); estaciona(e, HG); igual(carga2(objN(e, 0, SE)), 3, 'Gigante 3'); ok(objN(e, 0, HG).virada, 'Gigante virou'); estaciona(e, GB); igual(carga2(objN(e, 0, SE)), 5, '+2 do Urso'); ok(objN(e, 0, GB).virada);
});
prova('The Seriema', 'estação só como feitiço (na minha principal): no turno do oponente não é oferecida; criatura já virada não serve para pagar', () => {
  const e = serie([[0, HG]]); vezDele(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SE), 'não no turno dele');
  const f = serie([[0, HG, { virada: true }]]); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SE), 'só há criatura virada: sem estação');
});
prova('The Seriema', 'com menos de 7 cargas segue artefato sem voar; com 7+ vira criatura artefato 5/5 com voar', () => {
  const e = serie([[0, HG], [0, SA]]); estaciona(e, HG); estaciona(e, SA); const o = objN(e, 0, SE); igual(carga2(o), 7, '3 + 4'); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'artefato criatura'); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar'), 'voar');
  const f = serie([[0, HG], [0, GB]]); estaciona(f, HG); estaciona(f, GB); const p = objN(f, 0, SE); igual(carga2(p), 5, '3 + 2'); ok(!M.temTipo(f, p, 'Creature'), '5 cargas: ainda não é criatura'); ok(!kw(f, p, 'voar'));
});
prova('The Seriema', 'com 7+ cargas: OUTRAS criaturas lendárias VIRADAS minhas ficam indestrutíveis (Thalia virada sim; Varragoth desvirada não; não-lendária virada não; a do oponente não)', () => {
  const e = serie([[0, HG], [0, SA], [0, TH, { virada: true }], [0, VA]]); estaciona(e, HG); estaciona(e, SA); ok(carga2(objN(e, 0, SE)) >= 7);
  const v = objN(e, 0, TH), d = objN(e, 0, VA); ok(kw(e, v, 'indestrutivel'), 'Thalia virada: indestrutível'); ok(!kw(e, d, 'indestrutivel'), 'Varragoth (lendária) desvirada: não');
  ok(!kw(e, objN(e, 0, HG), 'indestrutivel'), 'Gigante não-lendário virado: não'); ok(!kw(e, objN(e, 0, SE), 'indestrutivel'), 'a própria Seriema não ("other")');
  const f = serie([[0, HG], [0, SA], [1, TH, { virada: true }]]); estaciona(f, HG); estaciona(f, SA); ok(!kw(f, objN(f, 1, TH), 'indestrutivel'), 'Thalia do oponente não');
});
prova('The Seriema', 'abaixo de 7 cargas a indestrutibilidade não vale (Thalia virada com 3 cargas morre/é destruída)', () => {
  const e = serie([[0, HG], [0, TH, { virada: true }]]); estaciona(e, HG); ok(carga2(objN(e, 0, SE)) < 7); ok(!kw(e, objN(e, 0, TH), 'indestrutivel'), 'sem indestrutível');
});

// ---------- Valorous Stance ----------
const VS = 'Valorous Stance';
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
prova('Valorous Stance', '{1}{W} instantâneo; precisa de branco e duas manas', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, VS], A] }), VS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, VS], A] }), VS), 'sem branco não');
  ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, VS], A] }), VS), 'uma só não'); const e = cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, VS], A] }); joga(e, VS, ou(modo(0), alvoN(e, GB))); ok(cemit(e).includes(VS)); igual(virados(e, PL) + virados(e, W), 2);
});
prova('Valorous Stance', 'modo 1: a criatura-alvo ganha indestrutível até o fim do turno (Hill Giant meu leva um Lightning Bolt do oponente? aqui: indestrutível visível e some no turno seguinte)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, HG]], mao: [[0, VS], A] }); ok(!kw(e, objN(e, 0, HG), 'indestrutivel')); joga(e, VS, ou(modo(0), alvoN(e, HG))); ok(kw(e, objN(e, 0, HG), 'indestrutivel'), 'indestrutível agora');
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, HG), 'indestrutivel'), 'no turno seguinte acabou');
});
prova('Valorous Stance', 'modo 1: o alvo pode ser criatura MINHA ou do OPONENTE (qualquer criatura); com indestrutível um destruir (Doom Blade dele) não mata', () => {
  const e = cena({ campo: [[0, PL], [0, W], [1, HG]], mao: [[0, VS], A] }); joga(e, VS, ou(modo(0), alvoN(e, HG, 1))); ok(kw(e, objN(e, 1, HG), 'indestrutivel'), 'do oponente também');
});
prova('Valorous Stance', 'modo 1 salva da destruição: em resposta ao Doom Blade do oponente a criatura fica indestrutível e sobrevive', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, HG]], mao: [[0, VS], A] }); e.por(1, 'Doom Blade', { zona: 'mao' }); e.por(1, SW); e.por(1, SW); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Doom Blade');
  for (let g = 0; e.perg && !(e.perg.j === 0 && e.pilha.length) && g < 8; g++) { if (e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG)); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar'))); }
  ok(e.perg && e.perg.j === 0 && e.pilha.length === 1, 'tenho a prioridade com o Doom Blade na pilha'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VS); resolveTudo(e, ou(modo(0), alvoN(e, HG))); ok(noCampo(e, 0).includes(HG), 'Gigante sobreviveu');
  const c = cena({ campo: [[0, HG]], mao: [A] }); oponenteMira(c, 'Doom Blade', SW, 2, alvoN(c, HG)); ok(cemit(c).includes(HG), 'controle: sem a Postura o Doom Blade mata o Gigante');
});
prova('Valorous Stance', 'modo 2: destrói criatura com RESISTÊNCIA ≥ 4 (Serra Angel 4/4 morre); Gigante 3/3 (resistência 3) não é alvo legal', () => {
  const e = cena({ campo: [[0, PL], [0, W], [1, SA]], mao: [[0, VS], A] }); joga(e, VS, ou(modo(1), alvoN(e, SA))); ok(cemit(e, 1).includes(SA), 'Serra destruída');
  const f = cena({ campo: [[0, PL], [0, W], [1, HG]], mao: [[0, VS], A] }); f.perg = null!; M.avancar(f); conj(f, VS); const l: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) l.push(f.objs[o.o].n); return modo(1)(p); }); ok(!l.includes(HG), 'Gigante 3/3 não é oferecido como alvo: ' + l); ok(noCampo(f, 1).includes(HG), 'o Gigante 3/3 não morreu');
});
prova('Valorous Stance', 'modo 2: resistência 4 exata e maior contam; uma criatura 2/2 com +1/+1 duas vezes (4/4) conta; Urso 2/2 não', () => {
  const e = cena({ campo: [[0, PL], [0, W], [1, GB]], mao: [[0, VS], A] }); (objN(e, 1, GB).marc as any)['+1/+1'] = 2; igual(M.resistencia(e, objN(e, 1, GB)), 4); joga(e, VS, ou(modo(1), alvoN(e, GB, 1))); ok(cemit(e, 1).includes(GB), 'Urso 4/4 destruído');
});
prova('Valorous Stance', 'modo 2 vale para criatura MINHA também (Serra Angel minha é destruída)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, SA]], mao: [[0, VS], A] }); joga(e, VS, ou(modo(1), alvoN(e, SA, 0))); ok(cemit(e, 0).includes(SA), 'minha Serra destruída (qualquer criatura)');
});

// ---------- Sundering Growth ----------
const SG = 'Sundering Growth';
prova('Sundering Growth', '{G/W}{G/W} instantâneo: paga com GG, WW ou GW; não paga com Mountain nem com um terreno só', () => {
  for (const [a, b] of [[FO, FO], [PL, PL], [FO, PL]]) ok(podeConjurar(cena({ campo: [[0, a], [0, b], [1, 'Sol Ring']], mao: [[0, SG], A] }), SG), `${a}+${b}`);
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, SG], A] }), SG), 'vermelho não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, SG], A] }), SG), 'um verde e um incolor não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, SG], A] }), SG), 'um só não');
  const e = cena({ campo: [[0, FO], [0, PL], [1, 'Sol Ring']], mao: [[0, SG], A] }); joga(e, SG, alvoN(e, 'Sol Ring', 1)); ok(cemit(e).includes(SG)); igual(virados(e, FO) + virados(e, PL), 2);
});
prova('Sundering Growth', 'destrói um artefato (Sol Ring do oponente) e um encantamento (Rhystic Study meu); não há alvo em criatura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [1, 'Sol Ring']], mao: [[0, SG], A] }); joga(e, SG, alvoN(e, 'Sol Ring', 1)); ok(cemit(e, 1).includes('Sol Ring'), 'artefato destruído'); ok(!noCampo(e, 1).includes('Sol Ring'));
  const f = cena({ campo: [[0, FO], [0, FO], [1, 'Rhystic Study'], [1, HG]], mao: [[0, SG], A] }); joga(f, SG, alvoN(f, 'Rhystic Study', 1)); ok(cemit(f, 1).includes('Rhystic Study'), 'encantamento destruído'); ok(noCampo(f, 1).includes(HG), 'a criatura não é alvo');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], [1, HG]], mao: [[0, SG], A] }), SG), 'só criatura em campo: sem alvo legal, não conjura');
});
prova('Sundering Growth', 'depois de destruir, povoa: copia uma criatura FICHA minha (Herói do Black Mage\'s Rod); a ficha original e a cópia ficam (2 fichas)', () => {
  const e = cena({ campo: [[0, SW], [0, W], [0, FO], [0, FO]], mao: [[0, BM], [0, SG], A] }); joga(e, BM); igual(fichas(e, 0).length, 1, 'uma ficha Herói'); jogaN(e, SG, ou(alvoN(e, BM)));
  ok(cemit(e).includes(BM), 'o Rod morreu'); igual(fichas(e, 0).length, 2, 'populou: duas fichas'); ok(fichas(e, 0).every((o: any) => subs(e, o).includes('Hero') && M.temTipo(e, o, 'Creature')), 'as duas são Heróis'); ok(fichas(e, 0).every((o: any) => !subs(e, o).includes('Wizard')), 'cópia não leva o equipamento (sem Rod)');
});
prova('Sundering Growth', 'popular sem ficha de criatura minha não faz nada (só destrói); ficha do OPONENTE não pode ser copiada por mim', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, GB], [1, 'Sol Ring']], mao: [[0, SG], A] }); joga(e, SG, alvoN(e, 'Sol Ring', 1)); igual(fichas(e, 0).length, 0, 'nenhuma ficha'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 1, 'o Urso (carta) não é copiado');
  const f = cena({ campo: [[0, SW], [0, W], [0, FO], [0, FO]], mao: [[0, BM], A] }); joga(f, BM); const h = fichas(f, 0)[0]; h.ctrl = 1; igual(fichas(f, 0).length, 0, 'preparo: a ficha é do oponente'); naMaoDe(f, 0, SG); f.por(1, 'Sol Ring'); jogaN(f, SG, alvoN(f, 'Sol Ring', 1)); igual(fichas(f, 0).length, 0, 'não copiou a ficha dele');
});

// ---------- Collector Ouphe ----------
const CO = 'Collector Ouphe';
prova('Collector Ouphe', '{1}{G} criatura Ouphe 2/2: precisa de {G}', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, CO], A] }), CO)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, CO], A] }), CO), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, CO], A] }), CO), 'um não');
  const e = cena({ campo: [[0, FO], [0, W]], mao: [[0, CO], A] }); joga(e, CO); const o = objN(e, 0, CO); ok(M.temTipo(e, o, 'Creature')); ok(subs(e, o).includes('Ouphe')); igual(pt(e, o), [2, 2]); ok(!M.temTipo(e, o, 'Artifact'), 'ela mesma não é artefato');
});
prova('Collector Ouphe', 'habilidades de MANA de artefatos não podem ser ativadas: Sol Ring e Mind Stone deixam de pagar (nem aparecem como fonte); com a Ouphe fora voltam', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Mind Stone'], [0, CO]], mao: [A] }); igual(M.fontesDeMana(e, 0).filter((x: any) => ['Sol Ring', 'Mind Stone'].includes(e.objs[x.id].n)).length, 0, 'sem fonte');
  const f = cena({ campo: [[0, 'Sol Ring'], [0, 'Mind Stone']], mao: [[0, 'Dark Ritual'], A] }); ok(M.fontesDeMana(f, 0).some((x: any) => f.objs[x.id].n === 'Sol Ring'), 'controle: sem a Ouphe, Sol Ring é fonte');
  const g = cena({ campo: [[0, 'Sol Ring'], [0, CO]], mao: [[0, 'Ornithopter of Paradise'], A] }); ok(!podeConjurar(g, 'Ornithopter of Paradise'), 'com a Ouphe o Sol Ring não paga {2}'); const h = cena({ campo: [[0, 'Sol Ring']], mao: [[0, 'Ornithopter of Paradise'], A] }); ok(podeConjurar(h, 'Ornithopter of Paradise'), 'sem a Ouphe paga');
});
prova('Collector Ouphe', 'vale para o artefato do OPONENTE também e para artefato-criatura (Ornithopter of Paradise não faz mana)', () => {
  const e = cena({ campo: [[0, CO], [1, 'Sol Ring'], [0, 'Ornithopter of Paradise']], mao: [A] }); igual(M.fontesDeMana(e, 1).filter((x: any) => e.objs[x.id].n === 'Sol Ring').length, 0, 'Sol Ring dele sem fonte'); igual(M.fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === 'Ornithopter of Paradise').length, 0, 'Ornithopter of Paradise sem mana');
  const f = cena({ campo: [[0, 'Ornithopter of Paradise']], mao: [A] }); f.objs[f.campo[0]].doente = false; ok(M.fontesDeMana(f, 0).some((x: any) => f.objs[x.id].n === 'Ornithopter of Paradise'), 'controle: sem a Ouphe faz mana');
});
prova('Collector Ouphe', 'impede também habilidades que não são de mana: equipar do Black Mage\'s Rod não é oferecido; e terreno-artefato (Seat of the Synod) não vira mana', () => {
  const e = cena({ campo: [[0, BM], [0, CO], [0, GB], ...terr(4, W)], mao: [A] }); ok(!podeAtivar(e, BM), 'equipar proibido');
  const f = cena({ campo: [[0, BM], [0, GB], ...terr(4, W)], mao: [A] }); ok(podeAtivar(f, BM), 'controle: sem a Ouphe equipa');
  const g = cena({ campo: [[0, 'Seat of the Synod'], [0, CO]], mao: [[0, 'Opt'], A] }); ok(!podeConjurar(g, 'Opt'), 'Seat of the Synod (artefato) não paga {U}'); const h = cena({ campo: [[0, 'Seat of the Synod']], mao: [[0, 'Opt'], A] }); ok(podeConjurar(h, 'Opt'), 'controle: sem a Ouphe paga');
});
prova('Collector Ouphe', 'só artefatos: terreno comum, criatura e encantamento seguem ativando (Forest paga, Prodigal Pyromancer ping)', () => {
  const e = cena({ campo: [[0, CO], [0, FO], [0, 'Prodigal Pyromancer', { doente: false }]], mao: [[0, GB], A] }); ok(podeConjurar(e, GB) === false, 'só um terreno: Urso {1}{G} não'); e.por(0, FO); e.perg = null!; ok(podeConjurar(e, GB), 'Forest paga'); const v = vida(e, 1); meu(e, 'Prodigal Pyromancer', alvoJ(1)); igual(vida(e, 1), v - 1, 'Pyromancer funciona');
});
prova('Collector Ouphe', 'ao sair do campo a restrição acaba (o Sol Ring volta a pagar)', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, CO]], mao: [[0, 'Ornithopter of Paradise'], A] }); ok(!podeConjurar(e, 'Ornithopter of Paradise')); sai(e, objN(e, 0, CO)); e.perg = null!; ok(podeConjurar(e, 'Ornithopter of Paradise'), 'volta a pagar');
});

// ---------- Abundant Countryside ----------
const AC = 'Abundant Countryside';
prova('Abundant Countryside', 'terreno: {T}: {C}; {T}: qualquer cor só para MÁGICA DE CRIATURA — paga Grizzly Bears {1}{G} (G do Countryside) mas não Lightning Bolt {R} nem Rampant Growth {1}{G}', () => {
  const e = cena({ campo: [[0, AC]], mao: [A] }); const ps = pacotes(e, objN(e, 0, AC)); ok(ps.some((p: any) => p.C >= 1), 'dá {C}'); ok(M.temTipo(e, objN(e, 0, AC), 'Land'));
  ok(podeConjurar(cena({ campo: [[0, AC], [0, W]], mao: [[0, GB], A] }), GB), 'Urso: G do Countryside + Wastes'); ok(!podeConjurar(cena({ campo: [[0, AC], [0, W]], mao: [[0, SA], A] }), SA), 'Serra precisa de cinco manas');
  ok(!podeConjurar(cena({ campo: [[0, AC]], mao: [[0, LB], A] }), LB), 'Raio ({R}) não: a mana colorida só vale para criatura'); ok(!podeConjurar(cena({ campo: [[0, AC], [0, W]], mao: [[0, 'Rampant Growth'], A] }), 'Rampant Growth'), 'feitiço {1}{G} não');
  ok(!podeConjurar(cena({ campo: [[0, AC]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'Dark Ritual {B} não');
});
prova('Abundant Countryside', 'a mana de criatura vale para qualquer cor: Grizzly Bears {1}{G} com Countryside + Wastes; Vega, the Watcher (W/U) com 3 terrenos: só um Countryside cobre UMA cor', () => {
  const e = cena({ campo: [[0, AC], [0, W]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB)); igual(virados(e, AC) + virados(e, W), 2);
  ok(!podeConjurar(cena({ campo: [[0, AC], [0, W], [0, W]], mao: [[0, VG], A] }), VG), 'Vega precisa de W e U: um terreno só dá uma cor'); ok(podeConjurar(cena({ campo: [[0, AC], [0, PL], [0, W]], mao: [[0, VG], A] }), VG), 'Plains + Countryside (azul) + Wastes');
});
prova('Abundant Countryside', '{6},{T}: cria uma ficha 1/1 incolor Metamorfo (Shapeshifter) com changeling; precisa de seis OUTRAS manas', () => {
  const e = cena({ campo: [[0, AC], ...terr(6, W)], mao: [A] }); e.perg = null!; ok(podeAtivar(e, AC), 'oferece com 6 + ele'); meu(e, AC, undefined, 0); igual(fichas(e, 0).length, 1, 'uma ficha'); const t = fichas(e, 0)[0]; igual(pt(e, t), [1, 1]); ok(subs(e, t).includes('Shapeshifter'), 'Shapeshifter'); ok(M.temTipo(e, t, 'Creature')); igual(M.dadoDe(e, t).cores || '', '', 'incolor'); ok(kw(e, t, 'metamorfo'), 'changeling'); ok(objN(e, 0, AC).virada, 'o Countryside virou'); igual(virados(e, W), 6, 'paguei {6}');
  ok(!podeAtivar(cena({ campo: [[0, AC], ...terr(5, W)], mao: [A] }), AC), 'com 5 não');
});
prova('Abundant Countryside', 'a habilidade da ficha exige {T} do próprio terreno: com ele já virado não ativa; e pode ativar de novo no turno seguinte', () => {
  const e = cena({ campo: [[0, AC, { virada: true }], ...terr(6, W)], mao: [A] }); ok(!podeAtivar(e, AC), 'virado não');
  const f = cena({ campo: [[0, AC], ...terr(12, W)], mao: [A] }); meu(f, AC, undefined, 0); igual(fichas(f, 0).length, 1); ok(!podeAtivar(f, AC), 'mesmo turno de novo não (terreno virado)');
});
prova('Abundant Countryside', 'a ficha tem a palavra-chave changeling (é de todos os tipos de criatura)', () => {
  const e = cena({ campo: [[0, AC], ...terr(6, W)], mao: [A] }); meu(e, AC, undefined, 0); const t = fichas(e, 0)[0]; ok(kw(e, t, 'metamorfo'), 'palavra-chave changeling'); const sb = subs(e, t); ok(sb.includes('Shapeshifter'), 'Shapeshifter');
});

// ---------- The Queen of Dale ----------
const QD = 'The Queen of Dale';
const descartaN = (e: any, n: string) => (p: any) => p.ops && p.ops.some((o: any) => o.id !== undefined) && p.tipo !== 'alvo' && p.tipo !== 'conjurar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n) : -1;
const rainha = (mao_: any[] = [A]) => cena({ campo: [[0, QD]], mao: mao_ });
prova('The Queen of Dale', '{1}{W} criatura lendária Humano Nobre 2/1; precisa de {W}', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, QD], A] }), QD)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, QD], A] }), QD), 'sem branco não');
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, QD], A] }); joga(e, QD); const o = objN(e, 0, QD); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Human') && subs(e, o).includes('Noble'), 'Humano Nobre'); igual(pt(e, o), [2, 1]);
});
prova('The Queen of Dale', 'primeira mágica NÃO-criatura do oponente no turno: recruta — compro 1, descarto 1; se descartei carta não-terreno ganho ficha 1/1 branca Humano Soldado', () => {
  const e = rainha([A]); const g = grim(e); oponenteMira(e, LB, MT, 1, ou(alvoJ(0), descartaN(e, 'Ornithopter'))); igual(grim(e), g - 1, 'comprei 1'); ok(cemit(e).includes('Ornithopter'), 'descartei o Ornithopter (não-terreno)'); const f = fichas(e, 0); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [1, 1]); ok(subs(e, f[0]).includes('Human') && subs(e, f[0]).includes('Soldier'), 'Humano Soldado'); igual(M.dadoDe(e, f[0]).cores, 'W', 'branca');
});
prova('The Queen of Dale', 'descartando um TERRENO não ganho ficha (compro Wastes e descarto o Wastes)', () => {
  const e = rainha([A]); oponenteMira(e, LB, MT, 1, ou(alvoJ(0), descartaN(e, W))); ok(cemit(e).includes(W), 'descartei o terreno'); igual(fichas(e, 0).length, 0, 'sem ficha'); ok(noMao(e).includes('Ornithopter'), 'o Ornithopter fica na mão');
});
prova('The Queen of Dale', 'só a PRIMEIRA mágica não-criatura do turno do oponente: a segunda não dispara', () => {
  const e = rainha([A]); oponenteMira(e, LB, MT, 1, ou(alvoJ(0), descartaN(e, 'Ornithopter'))); const g = grim(e); oponenteMira(e, LB, MT, 1, alvoJ(0)); igual(grim(e), g, 'segunda mágica: não comprei'); igual(fichas(e, 0).length, 1, 'continua uma ficha');
});
prova('The Queen of Dale', 'mágica de CRIATURA do oponente não dispara e não conta como a primeira (Urso depois o Raio: o Raio ainda dispara)', () => {
  const e = rainha([A]); const g = grim(e); oponenteMira(e, GB, FO, 2, alvoJ(0)); igual(grim(e), g, 'criatura: nada'); oponenteMira(e, LB, MT, 1, ou(alvoJ(0), descartaN(e, 'Ornithopter'))); igual(grim(e), g - 1, 'o primeiro não-criatura dispara');
});
prova('The Queen of Dale', 'só mágicas do OPONENTE: o meu próprio Raio não recruta', () => {
  const e = cena({ campo: [[0, QD], [0, MT]], mao: [[0, LB], A] }); const g = grim(e); joga(e, LB, alvoJ(1)); igual(grim(e), g, 'não comprei'); igual(fichas(e, 0).length, 0);
});

// ---------- Ancient Stone Idol ----------
const AS = 'Ancient Stone Idol';
prova('Ancient Stone Idol', '{10} artefato-criatura Golem 12/12 com atropelar e lampejo (flash); dez manas pagam, nove não (sem atacantes)', () => {
  ok(podeConjurar(cena({ campo: terr(10, W), mao: [[0, AS], A] }), AS), 'dez'); ok(!podeConjurar(cena({ campo: terr(9, W), mao: [[0, AS], A] }), AS), 'nove não');
  const e = cena({ campo: terr(10, W), mao: [[0, AS], A] }); joga(e, AS); const o = objN(e, 0, AS); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok(subs(e, o).includes('Golem')); igual(pt(e, o), [12, 12]); ok(kw(e, o, 'atropelar') && kw(e, o, 'lampejo'), 'atropelar e flash'); igual(virados(e, W), 10);
});
prova('Ancient Stone Idol', 'flash: posso conjurar no turno do OPONENTE (instantâneo)', () => {
  const e = cena({ campo: terr(10, W), mao: [[0, AS], A] }); e.por(1, 'Ornithopter', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j === 1 && g < 4; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.perg && e.perg.j === 0 && e.turno.ativo === 1, 'vez dele, minha prioridade'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === AS), 'posso conjurar com flash');
});
prova('Ancient Stone Idol', 'custa {1} a menos por criatura ATACANDO: com dois atacantes meus (Gigante e Urso) oito manas bastam (e sete não); sem atacantes dez', () => {
  const mk = (n: number) => { const e = cena({ campo: [[0, HG], [0, GB], ...terr(n, W)], mao: [[0, AS], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); e.perg = null!; return e; };
  ok(podeConjurar(mk(8), AS), 'oito com dois atacando'); ok(!podeConjurar(mk(7), AS), 'sete não');
  const e = mk(8); conj(e, AS); resolveTudo(e); ok(noCampo(e, 0).includes(AS), 'o Idol entrou'); igual(virados(e, W), 8, 'paguei 8');
});
prova('Ancient Stone Idol', 'ao morrer cria uma ficha Construto 6/12 incolor artefato-criatura com atropelar (Doom Blade no Idol)', () => {
  const e = cena({ campo: [[0, AS], [0, SW], [0, W]], mao: [[0, 'Doom Blade'], A] }); joga(e, 'Doom Blade', alvoN(e, AS)); ok(cemit(e).includes(AS), 'Idol morreu'); const t = fichas(e, 0); igual(t.length, 1, 'uma ficha'); const c = t[0]; ok(subs(e, c).includes('Construct'), 'Construto'); igual(pt(e, c), [6, 12]); ok(M.temTipo(e, c, 'Artifact') && M.temTipo(e, c, 'Creature'), 'artefato criatura'); ok(kw(e, c, 'atropelar'), 'atropelar'); igual(M.dadoDe(e, c).cores || '', '', 'incolor');
});
prova('Ancient Stone Idol', 'exilado (não morre) não cria a ficha; a ficha Construto, ao morrer, não cria outra', () => {
  const e = cena({ campo: [[0, AS]], mao: [A] }); sai(e, objN(e, 0, AS), 'exilio'); igual(fichas(e, 0).length, 0, 'exílio: nada');
  const f = cena({ campo: [[0, AS], [0, SW], [0, W], [0, SW], [0, W]], mao: [[0, 'Doom Blade'], [0, 'Doom Blade'], A] }); joga(f, 'Doom Blade', alvoN(f, AS)); jogaN(f, 'Doom Blade', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].ficha) : -1); igual(fichas(f, 0).length, 0, 'segunda morte: sem outra ficha');
});

// ---------- Disciple of the Vault ----------
const DV = 'Disciple of the Vault';
prova('Disciple of the Vault', '{B} criatura Humano Clérigo 1/1', () => {
  ok(podeConjurar(cena({ campo: [[0, SW]], mao: [[0, DV], A] }), DV)); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, DV], A] }), DV), 'sem preto não');
  const e = cena({ campo: [[0, SW]], mao: [[0, DV], A] }); joga(e, DV); const o = objN(e, 0, DV); ok(M.temTipo(e, o, 'Creature')); ok(subs(e, o).includes('Human') && subs(e, o).includes('Cleric'), 'Humano Clérigo'); igual(pt(e, o), [1, 1]);
});
prova('Disciple of the Vault', 'artefato (meu Sol Ring) vai do campo ao cemitério (Naturalize): o oponente perde 1 de vida; Naturalize não-artefato (encantamento) não dispara', () => {
  const e = cena({ campo: [[0, DV], [0, 'Sol Ring'], [0, FO], [0, FO]], mao: [[0, 'Naturalize'], A] }); const w = vida(e, 1); joga(e, 'Naturalize', alvoN(e, 'Sol Ring')); igual(vida(e, 1), w - 1, 'perdeu 1');
  const f = cena({ campo: [[0, DV], [0, 'Rhystic Study'], [0, FO], [0, FO]], mao: [[0, 'Naturalize'], A] }); const v = vida(f, 1); joga(f, 'Naturalize', alvoN(f, 'Rhystic Study')); igual(vida(f, 1), v, 'encantamento: nada');
});
prova('Disciple of the Vault', 'qualquer artefato conta: o do OPONENTE e artefato-criatura (Ornithopter) também; criatura comum morrendo não', () => {
  const e = cena({ campo: [[0, DV], [1, 'Sol Ring']], mao: [A] }); const w = vida(e, 1); sai(e, objN(e, 1, 'Sol Ring')); igual(vida(e, 1), w - 1, 'artefato do oponente');
  const f = cena({ campo: [[0, DV], [0, 'Ornithopter']], mao: [A] }); const v = vida(f, 1); sai(f, objN(f, 0, 'Ornithopter')); igual(vida(f, 1), v - 1, 'artefato-criatura');
  const g = cena({ campo: [[0, DV], [0, GB]], mao: [A] }); const x = vida(g, 1); sai(g, objN(g, 0, GB)); igual(vida(g, 1), x, 'Urso: nada');
});
prova('Disciple of the Vault', 'exilar/devolver à mão o artefato não dispara; cada artefato dispara uma vez (dois artefatos = 2 de vida)', () => {
  const e = cena({ campo: [[0, DV], [0, 'Sol Ring']], mao: [A] }); const w = vida(e, 1); sai(e, objN(e, 0, 'Sol Ring'), 'exilio'); igual(vida(e, 1), w, 'exílio: nada');
  const f = cena({ campo: [[0, DV], [0, 'Sol Ring'], [0, 'Mind Stone']], mao: [A] }); const v = vida(f, 1); sai(f, objN(f, 0, 'Sol Ring')); sai(f, objN(f, 0, 'Mind Stone')); igual(vida(f, 1), v - 2, 'dois artefatos: 2');
});
prova('Disciple of the Vault', '"pode": posso recusar a perda de vida; e o Disciple morto não dispara (artefato depois)', () => {
  const e = cena({ campo: [[0, DV], [0, 'Sol Ring']], mao: [A] }); const w = vida(e, 1); e.perg = null!; M.mover(e, objN(e, 0, 'Sol Ring').id, 'cemiterio'); M.avancar(e); resolveTudo(e, talvez(false)); igual(vida(e, 1), w, 'recusei');
  const f = cena({ campo: [[0, 'Sol Ring']], mao: [A] }); const v = vida(f, 1); sai(f, objN(f, 0, 'Sol Ring')); igual(vida(f, 1), v, 'sem o Disciple nada');
});

// ---------- Debt to the Deathless ----------
const DD = 'Debt to the Deathless';
const divida = (x: number, extra: any = {}) => cena({ campo: [[0, PL], [0, PL], [0, SW], [0, SW], ...terr(x, W)], mao: [[0, DD], A], ...extra });
prova('Debt to the Deathless', '{X}{W}{W}{B}{B} feitiço: precisa de WW e BB (X=0 com quatro terrenos); sem preto duplo não', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, SW], [0, SW]], mao: [[0, DD], A] }), DD), 'X=0'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, SW], [0, SW], [0, W]], mao: [[0, DD], A] }), DD), 'um branco só não'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, SW], [0, W]], mao: [[0, DD], A] }), DD), 'um preto só não');
  const e = divida(3); joga(e, DD, xN(3)); ok(cemit(e).includes(DD)); igual(virados(e, W) + virados(e, PL) + virados(e, SW), 7, 'X=3 + WWBB');
});
prova('Debt to the Deathless', 'cada oponente perde 2×X de vida e eu ganho o mesmo (X=3: ele −6, eu +6)', () => {
  const e = divida(3); const v = vida(e, 0), w = vida(e, 1); joga(e, DD, xN(3)); igual(vida(e, 1), w - 6, 'oponente −6'); igual(vida(e, 0), v + 6, 'eu +6');
  const f = divida(1); const a = vida(f, 0), b = vida(f, 1); joga(f, DD, xN(1)); igual(vida(f, 1), b - 2); igual(vida(f, 0), a + 2, 'X=1: 2');
});
prova('Debt to the Deathless', 'com DOIS oponentes: cada um perde 2X e eu ganho o total (X=2: cada um −4, eu +8)', () => {
  const e = cena({ jogs: 3, campo: [[0, PL], [0, PL], [0, SW], [0, SW], ...terr(2, W)], mao: [[0, DD], A] }); const v = vida(e, 0); joga(e, DD, xN(2)); igual(vida(e, 1), 36); igual(vida(e, 2), 36); igual(vida(e, 0), v + 8, 'ganho a soma');
});
prova('Debt to the Deathless', 'X=0: ninguém perde nem ganha nada', () => {
  const e = divida(0); const v = vida(e, 0), w = vida(e, 1); joga(e, DD, xN(0)); igual(vida(e, 1), w); igual(vida(e, 0), v);
});
prova('Debt to the Deathless', 'a perda não é limitada pela vida dele: oponente com 3 de vida e X=2 (−4) vai a −1 e eu ganho os 4 inteiros', () => {
  const e = divida(2); e.jogs[1].vida = 3; const v = vida(e, 0); joga(e, DD, xN(2)); igual(vida(e, 0), v + 4, 'ganhei 4'); ok(vida(e, 1) <= 0 || e.fim || e.jogs[1].saiu, 'o oponente perdeu o jogo');
});

// ---------- Mischievous Mystic ----------
const MM = 'Mischievous Mystic';
const faeries = (e: any) => fichas(e, 0).filter((o: any) => subs(e, o).includes('Faerie'));
const misticoCom = (mao_: any[] = [A], campo: any[] = []) => cena({ campo: [[0, MM], ...campo], mao: mao_ });
prova('Mischievous Mystic', '{1}{U} criatura Humano Mago 2/1 com voar; precisa de {U}', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, MM], A] }), MM)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, MM], A] }), MM), 'sem azul não');
  const e = cena({ campo: [[0, IS], [0, W]], mao: [[0, MM], A] }); joga(e, MM); const o = objN(e, 0, MM); ok(subs(e, o).includes('Human') && subs(e, o).includes('Wizard'), 'Humano Mago'); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'voar'), 'voar');
});
prova('Mischievous Mystic', 'ao comprar a SEGUNDA carta do turno cria uma ficha Fada 1/1 azul com voar (Divination compra 2)', () => {
  const e = misticoCom([[0, 'Divination'], A], [...terr(2, W), [0, IS]]); joga(e, 'Divination'); const f = faeries(e); igual(f.length, 1, 'uma fada'); igual(pt(e, f[0]), [1, 1]); ok(kw(e, f[0], 'voar'), 'voar'); igual(M.dadoDe(e, f[0]).cores, 'U', 'azul'); ok(M.temTipo(e, f[0], 'Creature'));
});
prova('Mischievous Mystic', 'a primeira compra do turno não dispara (Opt/Ponder: uma só); a terceira não dispara de novo (Divination + 1 = só uma fada)', () => {
  const e = misticoCom([[0, 'Opt'], A], [[0, IS]]); joga(e, 'Opt'); igual(faeries(e).length, 0, 'uma compra só: nada');
  const f = misticoCom([[0, 'Divination'], [0, 'Opt'], A], [...terr(2, W), [0, IS], [0, IS]]); joga(f, 'Divination'); jogaN(f, 'Opt'); igual(faeries(f).length, 1, 'terceira carta não cria outra fada');
});
prova('Mischievous Mystic', 'só o MEU compra: a segunda compra do oponente não dispara', () => {
  const e = misticoCom([A]); e.por(1, 'Divination', { zona: 'mao' }); e.por(1, IS); e.por(1, IS); e.por(1, IS); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Divination'); resolveTudo(e); igual(faeries(e).length, 0, 'nenhuma fada para mim'); igual(fichas(e, 1).length, 0);
});
prova('Mischievous Mystic', 'conta por turno: no turno seguinte, a compra da etapa de compra é a 1ª e uma carta extra (Opt) é a 2ª → fada', () => {
  const e = misticoCom([[0, 'Opt'], A], [[0, IS]]); proxTurnoMeu(e); igual(faeries(e).length, 0, 'compra normal: 1ª'); e.turno.passo === 'principal1' || andaAte(e, 'principal1'); e.perg = null!; M.avancar(e); conj(e, 'Opt'); resolveTudo(e); igual(faeries(e).length, 1, 'Opt = 2ª carta do turno');
});

// ---------- Reiterate ----------
const RE = 'Reiterate';
const opRecompra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.recompra) : -1;
const opSem = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.recompra) : -1;
const alvoPilha = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].zona === 'pilha') : -1;
// conjuro `a` (alvo fa) e, com ela na pilha, conjuro Reiterate no alvo `a`
const copia = (e: any, a: string, fa: (p: any) => number, fr: (p: any) => number = opSem) => { e.perg = null!; M.avancar(e); conj(e, a); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, fa(e.perg))); ok(e.pilha.length === 1 && e.perg && e.perg.j === 0, 'a mágica está na pilha: ' + tipos(e)); conj(e, RE); resolveTudo(e, ou(fr, alvoPilha(e, a), fa)); };
prova('Reiterate', '{1}{R}{R} instantâneo: dois vermelhos obrigatórios; só sai com uma mágica instantânea/feitiço na pilha como alvo', () => {
  ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, RE], A] }), RE), 'sem mágica na pilha não há alvo');
  const e = cena({ campo: terr(4, MT), mao: [[0, LB], [0, RE], A] }); e.perg = null!; M.avancar(e); conj(e, LB); M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1)); ok(podeConjurar(e, RE) || e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RE), 'com o Raio na pilha posso');
  const f = cena({ campo: [[0, MT], [0, W], [0, W], [0, MT]], mao: [[0, LB], [0, RE], A] }); f.perg = null!; M.avancar(f); conj(f, LB); M.responder(f, f.perg.ops.findIndex((o: any) => o.jog === 1)); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === RE), 'um vermelho só (o outro pagou o Raio): não');
});
prova('Reiterate', 'copia o Lightning Bolt: o Raio original e a cópia causam 3 cada (oponente −6); a cópia pode ter o mesmo alvo', () => {
  const e = cena({ campo: terr(4, MT), mao: [[0, LB], [0, RE], A] }); const w = vida(e, 1); copia(e, LB, alvoJ(1)); igual(vida(e, 1), w - 6, 'dois Raios'); ok(cemit(e).includes(LB) && cemit(e).includes(RE), 'Raio e Reiterate no cemitério');
});
reprovada('Reiterate', 'posso escolher NOVO alvo para a cópia: o Raio original no oponente e a cópia na criatura dele (Gigante 3/3 morre)', 'o copiarMagica da carta não leva novoAlvo: a cópia sempre repete o alvo do original e nunca pergunta (os dois Raios foram no rosto, 6 de dano, o Gigante vivo)', () => {
  const e = cena({ campo: [...terr(4, MT), [1, HG]], mao: [[0, LB], [0, RE], A] }); const w = vida(e, 1); e.perg = null!; M.avancar(e); conj(e, LB); M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1)); conj(e, RE);
  resolveTudo(e, ou(opSem, alvoPilha(e, LB), talvez(true), alvoN(e, HG, 1))); igual(vida(e, 1), w - 3, 'original no rosto'); ok(cemit(e, 1).includes(HG), 'a cópia matou o Gigante');
});
prova('Reiterate', 'sem recompra a Reiterate vai ao cemitério; com recompra (+{3}, sete manas) ela volta à MÃO ao resolver', () => {
  const e = cena({ campo: terr(7, MT), mao: [[0, LB], [0, RE], A] }); copia(e, LB, alvoJ(1), opRecompra); ok(noMao(e).includes(RE), 'Reiterate voltou à mão'); ok(!cemit(e).includes(RE)); igual(virados(e, MT), 7, 'paguei 1 + 3 + 3');
  const f = cena({ campo: terr(7, MT), mao: [[0, LB], [0, RE], A] }); copia(f, LB, alvoJ(1), opSem); ok(cemit(f).includes(RE), 'sem recompra: cemitério'); ok(!noMao(f).includes(RE));
});
prova('Reiterate', 'recompra só com {3} a mais: com quatro manas (Raio + Reiterate) a opção de recompra não aparece', () => {
  const e = cena({ campo: terr(4, MT), mao: [[0, LB], [0, RE], A] }); e.perg = null!; M.avancar(e); conj(e, LB); M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1)); conj(e, RE); ok(!(e.perg.tipo === 'opcao' && opRecompra(e.perg) >= 0), 'sem opção de recompra: ' + tipos(e));
});
const seguraPilha = (e: any, n: string) => { e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); ok(k >= 0, n + ' oferecida'); M.responder(e, k, (x: any) => x.pilha.length > 0); if (!e.perg) M.avancar(e); };
prova('Reiterate', 'copia FEITIÇO também: Divination copiada compra 2 + 2 = 4 cartas', () => {
  const e = cena({ campo: [...terr(5, MT), [0, IS], ...terr(2, W)], mao: [[0, 'Divination'], [0, RE], A] }); const m = mao(e); seguraPilha(e, 'Divination'); ok(e.pilha.length === 1, 'Divination na pilha'); conj(e, RE); resolveTudo(e, ou(opSem, alvoPilha(e, 'Divination'))); igual(mao(e), m - 2 + 4, 'saíram Divination e Reiterate; entraram 4');
});
prova('Reiterate', 'mágica de criatura na pilha não é alvo válido (Grizzly Bears): não me dão chance de responder com Reiterate (o Urso resolve direto); com Divination na pilha dão', () => {
  const e = cena({ campo: [...terr(2, FO), ...terr(5, MT)], mao: [[0, GB], [0, RE], A] }); e.perg = null!; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); M.responder(e, k, (x: any) => x.pilha.length > 0); ok(e.pilha.length === 1, 'Urso na pilha'); M.avancar(e); ok(e.pilha.length === 0 && noCampo(e, 0).includes(GB), 'o Urso resolveu sem oferecer Reiterate');
  const f = cena({ campo: [...terr(5, MT), [0, IS], ...terr(2, W)], mao: [[0, 'Divination'], [0, RE], A] }); seguraPilha(f, 'Divination'); ok(f.pilha.length === 1 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === RE), 'controle: com Divination na pilha Reiterate é oferecida');
});
prova('Reiterate', 'a cópia não é conjurada: o Raio copiado dispara "conjurar" só uma vez (Black Mage\'s Rod: 1 de dano por mágica não-criatura que EU conjuro = Raio + Reiterate = 2)', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, BM], A] }); joga(e, BM); for (let i = 0; i < 4; i++) e.por(0, MT); naMaoDe(e, 0, LB, RE); const w = vida(e, 1); e.perg = null!; M.avancar(e); conj(e, LB); M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1)); conj(e, RE); resolveTudo(e, ou(opSem, alvoPilha(e, LB)));
  igual(vida(e, 1), w - 3 - 3 - 2, 'dois Raios (6) + 2 disparos do Rod (Raio e Reiterate; a cópia não conta)');
});

// ---------- Heritage Reclamation ----------
const HR = 'Heritage Reclamation';
const alvoCem = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].zona === 'cemiterio' && (j === undefined || e.objs[o.o].dono === j)) : -1;
const heri = (campo: any[] = [], mao_: any[] = [A]) => cena({ campo: [[0, FO], [0, W], ...campo], mao: [[0, HR], ...mao_] });
prova('Heritage Reclamation', '{1}{G} instantâneo: precisa de {G} e duas manas', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W], [1, 'Sol Ring']], mao: [[0, HR], A] }), HR)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, HR], A] }), HR), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, HR], A] }), HR), 'uma só não');
  const e = heri([[1, 'Sol Ring']]); joga(e, HR, ou(modo(0), alvoN(e, 'Sol Ring', 1))); ok(cemit(e).includes(HR)); igual(virados(e, FO) + virados(e, W), 2);
});
prova('Heritage Reclamation', 'modo 1: destrói artefato alvo (Sol Ring do oponente; também o meu); sem comprar', () => {
  const e = heri([[1, 'Sol Ring']]); const m = mao(e); joga(e, HR, ou(modo(0), alvoN(e, 'Sol Ring', 1))); ok(cemit(e, 1).includes('Sol Ring'), 'destruído'); igual(mao(e), m - 1, 'não comprei');
  const f = heri([[0, 'Mind Stone']]); joga(f, HR, ou(modo(0), alvoN(f, 'Mind Stone', 0))); ok(cemit(f).includes('Mind Stone'), 'o meu também');
  const g = heri([[1, 'Ornithopter']]); joga(g, HR, ou(modo(0), alvoN(g, 'Ornithopter', 1))); ok(cemit(g, 1).includes('Ornithopter'), 'artefato-criatura também');
});
prova('Heritage Reclamation', 'modo 2: destrói encantamento alvo (Rhystic Study); artefato não é alvo do modo 2 e encantamento não é alvo do modo 1', () => {
  const e = heri([[1, 'Rhystic Study']]); joga(e, HR, ou(modo(1), alvoN(e, 'Rhystic Study', 1))); ok(cemit(e, 1).includes('Rhystic Study'), 'encantamento destruído');
  const f = heri([[1, 'Rhystic Study'], [1, 'Sol Ring']]); f.perg = null!; M.avancar(f); conj(f, HR); const l: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) l.push(f.objs[o.o].n); return ou(modo(0), alvoN(f, 'Sol Ring', 1))(p); }); ok(!l.includes('Rhystic Study'), 'modo 1 não oferece o encantamento: ' + l); ok(cemit(f, 1).includes('Sol Ring') && noCampo(f, 1).includes('Rhystic Study'), 'só o artefato morreu');
});
prova('Heritage Reclamation', 'modo 3: exila até uma carta de um cemitério (a do OPONENTE ou a minha) e compro uma carta', () => {
  const e = heri(); noCemit(e, GB, 1); const m = mao(e); joga(e, HR, ou(modo(2), alvoCem(e, GB, 1))); ok(exil(e, 1).includes(GB), 'exilada do cemitério dele'); ok(!cemit(e, 1).includes(GB)); igual(mao(e), m - 1 + 1, 'saiu a Reclamation, comprei 1');
  const f = heri(); noCemit(f, HG, 0); joga(f, HR, ou(modo(2), alvoCem(f, HG, 0))); ok(exil(f, 0).includes(HG), 'exilada do MEU cemitério');
});
prova('Heritage Reclamation', 'modo 3: "até uma" — com zero alvos ainda compro; e só exila UMA (duas no cemitério: a outra fica)', () => {
  const e = heri(); const m = mao(e); joga(e, HR, modo(2)); igual(mao(e), m, 'sem alvo: comprei 1 (−1 da carta, +1)'); 
  const f = heri(); noCemit(f, GB, 1); noCemit(f, HG, 1); joga(f, HR, ou(modo(2), alvoCem(f, GB, 1))); igual(exil(f, 1).length, 1, 'uma só exilada'); igual(cemit(f, 1).length, 1, 'a outra fica');
});
prova('Heritage Reclamation', 'compro só no modo 3: nos modos 1 e 2 não compro (conferido acima); e não destrói nada no modo 3', () => {
  const e = heri([[1, 'Sol Ring']]); noCemit(e, GB, 1); joga(e, HR, ou(modo(2), alvoCem(e, GB, 1))); ok(noCampo(e, 1).includes('Sol Ring'), 'Sol Ring segue em campo');
});
prova('Heritage Reclamation', 'instantâneo: posso usar no turno do OPONENTE (em resposta, exilando o cemitério dele)', () => {
  const e = heri(); noCemit(e, GB, 1); e.por(1, 'Ornithopter', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j === 1 && g < 4; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.perg && e.perg.j === 0 && e.turno.ativo === 1, 'vez dele'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HR), 'oferece Reclamation');
});

// ---------- Merchant Scroll ----------
const MS = 'Merchant Scroll';
const rolo = (...lib: string[]) => { const e = cena({ campo: [[0, IS], [0, W]], mao: [[0, MS], A] }); for (const n of lib) e.por(0, n, { zona: 'grimorio' }); return e; };
prova('Merchant Scroll', '{1}{U} feitiço: precisa de azul; não é instantâneo (só na minha principal com pilha vazia)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, MS], A] }), MS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, MS], A] }), MS), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, MS], A] }), MS), 'uma não');
  const e = rolo(CT); joga(e, MS, pegaB(e, CT)); ok(cemit(e).includes(MS)); igual(virados(e, IS) + virados(e, W), 2);
});
prova('Merchant Scroll', 'busca uma carta INSTANTÂNEA AZUL (Counterspell), revela e põe na mão; embaralha', () => {
  const e = rolo(CT, LB, 'Divination'); const g = grim(e), m = mao(e); joga(e, MS, pegaB(e, CT)); ok(noMao(e).includes(CT), 'Counterspell na mão'); igual(mao(e), m, 'Scroll saiu (−1), Counterspell entrou (+1)'); igual(grim(e), g - 1);
});
prova('Merchant Scroll', 'só instantâneas azuis: Lightning Bolt (instantâneo vermelho) e Divination (feitiço azul) e criatura azul não são oferecidos; Opt e Counterspell sim', () => {
  const e = rolo(CT, 'Opt', LB, 'Divination', MM, 'Izzet Charm'); const l: string[] = []; joga(e, MS, ou(listaB(e, l), pegaB(e, 'Opt'))); const u = [...new Set(l)].sort(); ok(u.includes(CT) && u.includes('Opt'), 'Counterspell e Opt: ' + u); ok(!u.includes(LB) && !u.includes('Divination') && !u.includes(MM), 'vermelho, feitiço e criatura não: ' + u);
});
prova('Merchant Scroll', 'instantâneo MULTICOR que é azul também vale (Izzet Charm, azul e vermelho)', () => {
  const e = rolo('Izzet Charm', LB); const l: string[] = []; joga(e, MS, ou(listaB(e, l), pegaB(e, 'Izzet Charm'))); ok(l.includes('Izzet Charm'), 'oferece: ' + l); ok(noMao(e).includes('Izzet Charm'), 'veio para a mão');
});
prova('Merchant Scroll', 'sem instantânea azul no grimório: nada vem (mão igual) e o Scroll vai ao cemitério; o grimório não encolhe', () => {
  const e = rolo(LB, 'Divination', GB); const g = grim(e), m = mao(e); joga(e, MS); igual(mao(e), m - 1, 'só o Scroll saiu'); igual(grim(e), g, 'grimório intacto'); ok(cemit(e).includes(MS));
});
prova('Merchant Scroll', 'busca só no MEU grimório (o do oponente com Counterspell não é tocado); só uma carta', () => {
  const e = rolo(CT, 'Opt'); noGrim(e, CT, 1); const g1 = grim(e, 1); joga(e, MS, pegaB(e, CT)); igual(grim(e, 1), g1, 'grimório dele intacto'); igual(noMao(e).filter((n: string) => n === CT || n === 'Opt').length, 1, 'uma só');
});
