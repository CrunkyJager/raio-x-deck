// src/motor/testes/prova/mesa-lote110.test.ts — T69 lote 110: as 25 cartas mais jogadas do EDHREC ainda sem prova (de Bennie Bracks a Teshar).
// O esperado vem do texto Oracle (cards-db.js / Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, mana, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, terrenos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const tipoDe = (e: any, o: any, t: string) => M.temTipo(e, o, t);
const subs = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const so = (ps: any[], ...cs: string[]) => ps.every(p => Object.keys(p).every(k => cs.includes(k) || !p[k]));
const noJogo = (e: any, n: string, j = 0) => Object.values(e.objs).find((x: any) => x.n === n && x.dono === j) as any;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const virada = (e: any, n: string, j = 0) => objN(e, j, n).virada;
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const erro = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && e.perg.tipo === 'acao' && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', SR = 'Sol Ring';
const W = 'Wastes', FO = 'Forest', IS = 'Island', MT = 'Mountain', PL = 'Plains', SW = 'Swamp';

// ---------- Boros Guildgate ----------
const BG = 'Boros Guildgate';
prova('Boros Guildgate', 'terreno Gate; entra virado; {T}: {R} ou {W}, nada além', () => {
  const e = cena({ mao: [[0, BG]] }); jogaTerreno(e, BG); const o = objN(e, 0, BG); ok(o.virada, 'entra virado'); ok(tipoDe(e, o, 'Land') && subs(e, o).includes('Gate'), 'Terreno Gate');
  ok(!tipoDe(e, o, 'Creature'), 'não é criatura'); igual(M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).length, 0, 'virado não produz');
  o.virada = false; const ps = pacotes(e, o); ok(tem(ps, 'R') && tem(ps, 'W'), 'R e W'); ok(so(ps, 'R', 'W'), 'só R ou W: ' + JSON.stringify(ps));
});
prova('Boros Guildgate', 'dá {R} (conjura Raio) e dá {W} (conjura Esper Sentinel); não dá {U} nem {G} nem {B}', () => {
  ok(podeConjurar(cena({ campo: [[0, BG]], mao: [[0, LB], A] }), LB), '{R}'); ok(podeConjurar(cena({ campo: [[0, BG]], mao: [[0, 'Esper Sentinel'], A] }), 'Esper Sentinel'), '{W}');
  ok(!podeConjurar(cena({ campo: [[0, BG]], mao: [[0, 'Counterspell'], A] }), 'Counterspell'), 'sem {U}{U}');
  ok(!podeConjurar(cena({ campo: [[0, BG], [0, BG]], mao: [[0, 'Llanowar Elves'], A] }), 'Llanowar Elves'), 'sem {G}');
});
prova('Boros Guildgate', 'virada ao pagar uma mágica: não paga de novo no mesmo turno', () => {
  const e = cena({ campo: [[0, BG]], mao: [[0, LB], [0, 'Shock'], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); ok(virada(e, BG), 'virou ao pagar');
  ok(!podeConjurar(e, 'Shock'), 'sem outra fonte, não paga a segunda');
});

// ---------- Wooded Ridgeline ----------
const WR = 'Wooded Ridgeline';
prova('Wooded Ridgeline', 'terreno Mountain Forest; entra virado SEM condição (vem sempre virado)', () => {
  const e = cena({ mao: [[0, WR]] }); jogaTerreno(e, WR); const o = objN(e, 0, WR); ok(o.virada, 'entra virado'); ok(subs(e, o).includes('Mountain') && subs(e, o).includes('Forest'), 'tipos Mountain Forest');
  const f = cena({ campo: terr(4, MT), mao: [[0, WR]] }); jogaTerreno(f, WR); ok(virada(f, WR), 'virado mesmo com quatro básicos');
});
prova('Wooded Ridgeline', '{T}: {R} ou {G} (pelos tipos básicos), nada além', () => {
  const e = cena({ campo: [[0, WR]] }); const ps = pacotes(e, objN(e, 0, WR)); ok(tem(ps, 'R') && tem(ps, 'G'), 'R e G'); ok(so(ps, 'R', 'G'), 'só R ou G: ' + JSON.stringify(ps));
});
prova('Wooded Ridgeline', 'conta como Montanha e Floresta para a busca por tipo (Farseek busca Wooded Ridgeline) e é terreno não básico', () => {
  const e = cena({ campo: [[0, MT], [0, FO]], mao: [[0, 'Farseek']] }); noGrim(e, WR); joga(e, 'Farseek', ou(nao, (p: any) => p.tipo === 'escolha' ? 0 : -1));
  ok(noCampo(e, 0).includes(WR), 'Farseek achou o Ridgeline (tem tipo Montanha)'); ok(virada(e, WR), 'vem virado (Farseek)');
  const b = M.dadoDe(e, objN(e, 0, WR)); ok(!(b.super || []).includes('Basic'), 'não é básico');
});

// ---------- Scorched Geyser ----------
const SG = 'Scorched Geyser';
prova('Scorched Geyser', 'Island Mountain; entra virado se eu controlar MENOS de dois básicos: com 0 ou 1 entra virado', () => {
  const e = cena({ mao: [[0, SG]] }); jogaTerreno(e, SG); ok(virada(e, SG), '0 básicos: virado');
  const f = cena({ campo: [[0, MT]], mao: [[0, SG]] }); jogaTerreno(f, SG); ok(virada(f, SG), '1 básico: virado');
});
prova('Scorched Geyser', 'com dois ou mais básicos entra desvirado; terreno não básico não conta como básico', () => {
  const e = cena({ campo: [[0, MT], [0, IS]], mao: [[0, SG]] }); jogaTerreno(e, SG); ok(!virada(e, SG), '2 básicos: desvirado');
  const f = cena({ campo: [[0, MT], [0, BG], [0, WR]], mao: [[0, SG]] }); jogaTerreno(f, SG); ok(virada(f, SG), 'um básico + dois não básicos: virado');
  const g = cena({ campo: [[0, MT], [0, W], [0, BG]], mao: [[0, SG]] }); jogaTerreno(g, SG); ok(!virada(g, SG), 'Wastes é básico: dois básicos, desvirado');
  const h = cena({ campo: terr(4, FO), mao: [[0, SG]] }); jogaTerreno(h, SG); ok(!virada(h, SG), 'quatro básicos: desvirado');
});
prova('Scorched Geyser', 'tipos Island Mountain: {T} dá {U} ou {R}; terrenos do oponente não contam nos básicos', () => {
  const e = cena({ campo: [[0, SG]] }); const o = objN(e, 0, SG); ok(subs(e, o).includes('Island') && subs(e, o).includes('Mountain')); const ps = pacotes(e, o); ok(tem(ps, 'U') && tem(ps, 'R') && so(ps, 'U', 'R'), JSON.stringify(ps));
  const f = cena({ campo: [[1, MT], [1, IS], [0, MT]], mao: [[0, SG]] }); jogaTerreno(f, SG); ok(virada(f, SG), 'só 1 básico MEU: os do oponente não contam');
});

// ---------- Perilous Landscape / Twisted Landscape ----------
const PLS = 'Perilous Landscape', TLS = 'Twisted Landscape';
prova('Perilous Landscape', 'terreno; {T}: {C}; entra desvirado', () => {
  const e = cena({ mao: [[0, PLS]] }); jogaTerreno(e, PLS); const o = objN(e, 0, PLS); ok(!o.virada, 'entra desvirado'); const ps = pacotes(e, o); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps));
});
prova('Perilous Landscape', '{T}, sacrifique: busca Island, Mountain ou Plains BÁSICO e põe virado; Swamp/Forest/não básico não servem', () => {
  const e = cena({ campo: [[0, PLS]] }); for (const n of [SW, FO, 'Hallowed Fountain', 'Boros Guildgate']) noGrim(e, n); noGrim(e, PL); M.avancar(e); ativa(e, PLS); resolveTudo(e, ou(p => p.tipo !== 'acao' && p.ops.length ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === PL)) : -1));
  igual(noCampo(e, 0), [PL], 'só a Planície'); ok(virada(e, PL), 'virada'); ok(cemit(e).includes(PLS), 'Landscape sacrificada');
});
prova('Perilous Landscape', 'os três tipos são oferecidos: Island, Mountain e Plains (só um); depois embaralha', () => {
  for (const t of [IS, MT, PL]) { const e = cena({ campo: [[0, PLS]] }); noGrim(e, t); M.avancar(e); ativa(e, PLS); resolveTudo(e); ok(noCampo(e, 0).includes(t), 'achou ' + t); igual(grim(e), 30, 'grimório sem o básico'); }
  const e = cena({ campo: [[0, PLS]] }); noGrim(e, IS); noGrim(e, MT); M.avancar(e); ativa(e, PLS); resolveTudo(e, (p: any) => p.tipo !== 'acao' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === MT)) : -1); igual(noCampo(e, 0), [MT], 'busca UM só');
});
prova('Perilous Landscape', 'sem básico no grimório: sacrifica mesmo assim e não acha nada; precisa estar desvirado ({T} é custo)', () => {
  const e = cena({ campo: [[0, PLS]] }); M.avancar(e); ativa(e, PLS); resolveTudo(e); igual(noCampo(e, 0), [], 'nada no campo'); ok(cemit(e).includes(PLS), 'sacrificada');
  const f = cena({ campo: [[0, PLS]] }); objN(f, 0, PLS).virada = true; noGrim(f, PL); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === PLS), 'virada não ativa');
});
prova('Perilous Landscape', 'ciclagem {U}{R}{W}: descarta e compra; sem as três cores não cicla', () => {
  const e = cena({ campo: [[0, IS], [0, MT], [0, PL]], mao: [[0, PLS]] }); ciclar(e, PLS); igual(cemit(e), [PLS]); igual(mao(e), 1, 'comprou 1'); igual(grim(e), 29);
  const f = cena({ campo: [[0, IS], [0, MT], [0, SW]], mao: [[0, PLS]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === PLS), 'sem branco não cicla');
});
prova('Twisted Landscape', 'terreno; {T}: {C}; entra desvirado', () => {
  const e = cena({ mao: [[0, TLS]] }); jogaTerreno(e, TLS); const o = objN(e, 0, TLS); ok(!o.virada, 'desvirado'); const ps = pacotes(e, o); ok(tem(ps, 'C') && so(ps, 'C'), 'só C');
});
prova('Twisted Landscape', '{T}, sacrifique: busca Swamp, Mountain ou Forest BÁSICO e põe virado; Island/Plains não servem', () => {
  const e = cena({ campo: [[0, TLS]] }); noGrim(e, IS); noGrim(e, PL); noGrim(e, 'Watery Grave'); noGrim(e, SW); M.avancar(e); ativa(e, TLS); resolveTudo(e);
  igual(noCampo(e, 0), [SW], 'só o Pântano'); ok(virada(e, SW), 'virado'); ok(cemit(e).includes(TLS), 'sacrificada');
});
prova('Twisted Landscape', 'os três tipos: Swamp, Mountain e Forest; um só', () => {
  for (const t of [SW, MT, FO]) { const e = cena({ campo: [[0, TLS]] }); noGrim(e, t); M.avancar(e); ativa(e, TLS); resolveTudo(e); ok(noCampo(e, 0).includes(t), 'achou ' + t); }
  const e = cena({ campo: [[0, TLS]] }); noGrim(e, MT); noGrim(e, FO); M.avancar(e); ativa(e, TLS); resolveTudo(e, (p: any) => p.tipo !== 'acao' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === FO)) : -1); igual(noCampo(e, 0), [FO]);
});
prova('Twisted Landscape', 'ciclagem {B}{R}{G}: descarta e compra; sem as três cores não cicla', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, FO]], mao: [[0, TLS]] }); ciclar(e, TLS); igual(cemit(e), [TLS]); igual(mao(e), 1);
  const f = cena({ campo: [[0, SW], [0, MT], [0, PL]], mao: [[0, TLS]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TLS), 'sem verde não cicla');
});

// ---------- Inkmoth Nexus ----------
const IN = 'Inkmoth Nexus';
const veneno = (e: any, j = 1) => e.jogs[j].veneno;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
// paga o {1} com o Wastes (o pagamento automático podia virar a própria Nexus e ela não atacaria)
const animar = (e: any) => { M.avancar(e); mana(e, W); ativa(e, IN, 0); resolveTudo(e); };
prova('Inkmoth Nexus', 'terreno; {T}: {C}; sem a ativação não é criatura', () => {
  const e = cena({ campo: [[0, IN]] }); const o = objN(e, 0, IN); ok(tipoDe(e, o, 'Land') && !tipoDe(e, o, 'Creature'), 'só terreno'); const ps = pacotes(e, o); ok(tem(ps, 'C') && so(ps, 'C'), 'só C');
});
prova('Inkmoth Nexus', '{1}: vira 1/1 criatura artefato Phyrexian Blinkmoth com voar e infectar; continua terreno', () => {
  const e = cena({ campo: [[0, IN], [0, W]] }); animar(e); const o = objN(e, 0, IN);
  ok(tipoDe(e, o, 'Creature') && tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Land'), 'criatura artefato terreno'); igual(pt(e, o), [1, 1]);
  ok(subs(e, o).includes('Phyrexian') && subs(e, o).includes('Blinkmoth'), 'subtipos'); ok(kw(e, o, 'voar'), 'voar'); ok(kw(e, o, 'infectar'), 'infectar'); ok(virada(e, W) && !o.virada, 'paguei {1} com o Wastes');
});
prova('Inkmoth Nexus', 'sem outra fonte de mana, a Nexus paga o {1} com o seu próprio {C} (fica virada)', () => {
  const e = cena({ campo: [[0, IN]] }); M.avancar(e); ativa(e, IN, 0); resolveTudo(e); ok(tipoDe(e, objN(e, 0, IN), 'Creature'), 'virou criatura'); ok(virada(e, IN), 'virada');
});
prova('Inkmoth Nexus', 'dura até o fim do turno: no turno seguinte volta a ser só terreno', () => {
  const e = cena({ campo: [[0, IN], [0, W]] }); animar(e); ok(tipoDe(e, objN(e, 0, IN), 'Creature'));
  andaAte(e, 'manutencao'); ok(!tipoDe(e, objN(e, 0, IN), 'Creature') && tipoDe(e, objN(e, 0, IN), 'Land'), 'voltou a ser só terreno');
});
prova('Inkmoth Nexus', 'ataca: infectar dá VENENO e não tira vida; ninguém bloqueia (voar)', () => {
  const e = cena({ campo: [[0, IN], [0, W], [1, HG]] }); animar(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, IN)); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') ok(!p.ops.some((o: any) => o.a === 'bloquear'), 'Gigante sem voar não bloqueia'); return semBloqueio(p); });
  igual(veneno(e), 1, 'um marcador de veneno'); igual(vida(e, 1), 40, 'a vida do oponente não mudou');
});
prova('Inkmoth Nexus', 'infectar contra criatura: marcador −1/−1 e nenhum dano (bloqueada por Serra Angel, que voa)', () => {
  const e = cena({ campo: [[0, IN], [0, W], [1, SA]] }); animar(e); const s = objN(e, 1, SA); ate(e, 'atacar'); atacaCom(e, objN(e, 0, IN)); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === s.id) : -1);
  igual([s.marc['-1/-1'], s.dano], [1, 0], 'um −1/−1 e sem dano'); ok(!noCampo(e, 0).includes(IN), 'a Nexus 1/1 morreu (terreno vai ao cemitério)'); igual(veneno(e), 0);
});
prova('Inkmoth Nexus', 'terreno que entrou neste turno: animada, tem enjoo de invocação e não ataca', () => {
  const e = cena({ campo: [[0, IN, { doente: true }], [0, W], [0, GB]] }); animar(e); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, GB).id), 'o Urso ataca'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, IN).id), 'com enjoo não ataca');
});
prova('Inkmoth Nexus', 'ativar duas vezes no mesmo turno continua 1/1 (não acumula)', () => {
  const e = cena({ campo: [[0, IN], [0, W], [0, W]] }); animar(e); mana(e, W); ativa(e, IN, 0); resolveTudo(e); igual(pt(e, objN(e, 0, IN)), [1, 1]);
});

// ---------- Spellbook ----------
const SB = 'Spellbook';
prova('Spellbook', '{0} artefato Book; conjura sem pagar nada', () => {
  const e = cena({ mao: [[0, SB], A] }); ok(podeConjurar(e, SB), 'custa {0}'); joga(e, SB); const o = objN(e, 0, SB); ok(tipoDe(e, o, 'Artifact') && subs(e, o).includes('Book'), 'artefato Book'); ok(!tipoDe(e, o, 'Creature'));
});
const cheio = (n: number, extra: any[] = []) => cena({ campo: extra, mao: Array(n).fill([0, HG]) });
prova('Spellbook', 'controle sem ele: no fim do turno descarta até sete cartas', () => {
  const e = cheio(10); andaAte(e, 'manutencao'); igual(mao(e, 0), 7, 'sete na mão'); igual(cemit(e).length, 3, 'três descartadas');
});
prova('Spellbook', 'com ele: sem limite de mão, nada é descartado', () => {
  const e = cheio(10, [[0, SB]]); andaAte(e, 'manutencao'); igual(mao(e, 0), 10, 'dez na mão'); igual(cemit(e).length, 0, 'nada descartado');
});
prova('Spellbook', 'só vale para mim: a mão do oponente continua limitada a sete', () => {
  const e = cena({ campo: [[0, SB]], mao: [A] }); for (let i = 0; i < 10; i++) e.por(1, HG, { zona: 'mao' });
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'vez dele'); andaAte(e, 'final'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'voltou a mim'); ok(mao(e, 1) <= 8, 'ele descartou: ' + mao(e, 1)); igual(mao(e, 1), 7, 'sete na mão dele (comprou 1, descartou 4)');
});
prova('Spellbook', 'o Spellbook do oponente não me ajuda; e se o meu sai, o limite de sete volta', () => {
  const e = cheio(10, [[1, SB]]); andaAte(e, 'manutencao'); igual(mao(e, 0), 7, 'Spellbook dele não vale para mim');
  const f = cheio(10, [[0, SB]]); M.mover(f, objN(f, 0, SB).id, 'cemiterio'); f.perg = null!; andaAte(f, 'manutencao'); igual(mao(f, 0), 7, 'voltou ao limite');
});

// ---------- Refute ----------
const RF = 'Refute';
prova('Refute', '{1}{U}{U} instantânea: precisa de dois azuis; sem mágica na pilha não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, RF]] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RF), 'pilha vazia: não há alvo');
  const f = cena({ campo: [[0, IS], [0, W], [0, W]], mao: [[0, RF]] }); oponenteConjura(f, 'Brainstorm'); ok(!f.pilha.length || !f.perg || !f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === RF), 'com um azul só não paga {U}{U}');
});
prova('Refute', 'anula a mágica alvo, depois compra uma e descarta uma', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, RF], [0, GB]] }); oponenteConjura(e, 'Brainstorm'); const m = mao(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RF); resolveTudo(e); igual([mao(e, 1), cemit(e, 1)], [0, ['Brainstorm']], 'a mágica foi anulada: ele não comprou');
  igual(mao(e), m - 1, 'gastei o Refute, comprei 1 e descartei 1'); ok(cemit(e).includes(RF), 'Refute no cemitério'); igual(cemit(e).length, 2, 'Refute + 1 descartada'); igual(grim(e), 29, 'comprei 1');
});
prova('Refute', 'mão vazia depois de conjurar: compra e descarta a carta comprada', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, RF]] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RF); resolveTudo(e); igual(mao(e), 0, 'comprei e descartei a única'); igual(cemit(e).length, 2, 'Refute + a comprada'); igual(grim(e), 29);
});
prova('Refute', 'anula criatura também (qualquer mágica): Mulldrifter do oponente não entra nem compra', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, W]], mao: [[0, RF], A] }); oponenteConjura(e, 'Mulldrifter', 5); const m1 = mao(e, 1);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RF); resolveTudo(e); ok(!noCampo(e, 1).includes('Mulldrifter'), 'não entrou'); ok(cemit(e, 1).includes('Mulldrifter'), 'foi ao cemitério'); igual(mao(e, 1), m1, 'o gatilho de entrar não aconteceu');
});

// ---------- Crystal Barricade ----------
const CB = 'Crystal Barricade';
const raioDele = (e: any, alvo: (p: any) => number) => { e.por(1, MT); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, alvo); };
prova('Crystal Barricade', '{1}{W} criatura artefato Wall 0/4 com defensor', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, CB], A] }), CB), '{1}{W}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, CB], A] }), CB), 'sem branco não');
  const e = cena({ campo: [[0, CB]] }); const o = objN(e, 0, CB); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature') && subs(e, o).includes('Wall')); igual(pt(e, o), [0, 4]); ok(kw(e, o, 'defensor'), 'defensor');
});
prova('Crystal Barricade', 'defensor: não ataca (a Barricade não aparece entre os atacantes; o Urso sim)', () => {
  const e = cena({ campo: [[0, CB], [0, GB]] }); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, GB).id), 'o Urso ataca'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, CB).id), 'a Barricade não');
});
prova('Crystal Barricade', 'EU tenho antimagia: o oponente não pode me escolher como alvo (o Raio só mira criaturas)', () => {
  const e = cena({ campo: [[0, CB], [0, HG]] }); e.por(1, MT); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); ok(e.perg.tipo === 'alvo', 'pergunta o alvo'); ok(!e.perg.ops.some((o: any) => o.jog === 0), 'eu não sou alvo legal'); ok(e.perg.ops.some((o: any) => o.jog === 1), 'ele mesmo é alvo legal');
});
prova('Crystal Barricade', 'sem a Barricade eu sou alvo legal (controle); e o antimagia é do jogador, não da criatura: a Barricade pode ser alvo', () => {
  const e = cena({ campo: [[0, HG]] }); e.por(1, MT); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); ok(e.perg.ops.some((o: any) => o.jog === 0), 'controle: sem Barricade posso ser alvo');
  const f = cena({ campo: [[0, CB], [0, HG]] }); f.por(1, MT); f.por(1, LB, { zona: 'mao' }); f.turno.ativo = 1; f.perg = null!; M.avancar(f);
  respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB); ok(f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === CB), 'a Barricade é alvo legal (ela mesma não tem antimagia)');
});
prova('Crystal Barricade', 'previne todo dano não de combate às OUTRAS criaturas minhas: o Raio do oponente não fere meu Hill Giant', () => {
  const e = cena({ campo: [[0, CB], [0, HG]] }); raioDele(e, alvoN(e, HG, 0)); igual(objN(e, 0, HG).dano, 0, 'sem dano'); ok(noCampo(e, 0).includes(HG));
  const f = cena({ campo: [[0, HG]] }); raioDele(f, alvoN(f, HG, 0)); ok(!noCampo(f, 0).includes(HG), 'controle: sem a Barricade o Raio (3) mata o Gigante 3/3');
});
prova('Crystal Barricade', 'a própria Barricade NÃO é protegida ("outras"): o Raio dá 3 de dano nela', () => {
  const e = cena({ campo: [[0, CB]] }); raioDele(e, alvoN(e, CB, 0)); igual(objN(e, 0, CB).dano, 3, 'a Barricade leva os 3');
});
prova('Crystal Barricade', 'o dano de COMBATE às outras criaturas minhas não é prevenido: Hill Giant do oponente ataca e mata meu Urso bloqueando', () => {
  const e = cena({ campo: [[0, CB], [0, GB], [1, HG]] }); objN(e, 1, HG).doente = false; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'vez dele');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === GB) : -1);
  ok(!noCampo(e, 0).includes(GB), 'o Urso bloqueou o Gigante e morreu: dano de combate não é prevenido'); igual(objN(e, 1, HG).dano, 2, 'o Urso causou 2');
});

// ---------- ajudantes do bloco 3 ----------
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-1)].n;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const vid = (v: 'topo' | 'fundo') => (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((x: any) => x.a === v) : -1;
const pagaOu = (paga: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1;
const semAtq = (p: any) => p.j === 0 && p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao', semAtq); igual(e.turno.ativo, 1, 'vez dele'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const mullds = (n: number, j = 0) => Array(n).fill([j, 'Mulldrifter']);

// ---------- Thassa, God of the Sea ----------
const TH = 'Thassa, God of the Sea';
prova('Thassa, God of the Sea', '{2}{U} lendária encantamento criatura Deus; indestrutível; com devoção menor que cinco NÃO é criatura', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TH], A] }), TH), '{2}{U}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, TH], A] }), TH), 'sem azul não');
  const e = cena({ campo: [[0, TH]], mao: [A] }); const o = objN(e, 0, TH); ok(tipoDe(e, o, 'Enchantment'), 'encantamento'); ok(!subs(e, o).includes('God'), 'sem ser criatura perde o subtipo Deus (205.1b)'); ok(kw(e, o, 'indestrutivel'), 'indestrutível');
  ok(!tipoDe(e, o, 'Creature'), 'devoção 1: não é criatura');
});
prova('Thassa, God of the Sea', 'devoção a azul: quatro (ela + três Mulldrifter) ainda não é criatura; cinco vira criatura 5/5', () => {
  const e = cena({ campo: [[0, TH], ...mullds(3)] }); ok(!tipoDe(e, objN(e, 0, TH), 'Creature'), 'devoção 4');
  const f = cena({ campo: [[0, TH], ...mullds(4)] }); const o = objN(f, 0, TH); ok(tipoDe(f, o, 'Creature') && tipoDe(f, o, 'Enchantment'), 'devoção 5: criatura'); igual(pt(f, o), [5, 5]); ok(subs(f, o).includes('God'), 'criatura Deus');
});
prova('Thassa, God of the Sea', 'só conta os símbolos {U} dos MEUS permanentes: Mulldrifters do oponente não ajudam; permanente que sai tira a criatura', () => {
  const e = cena({ campo: [[0, TH], ...mullds(3), ...mullds(2, 1)] }); ok(!tipoDe(e, objN(e, 0, TH), 'Creature'), 'os dele não contam');
  const f = cena({ campo: [[0, TH], ...mullds(4)] }); ok(tipoDe(f, objN(f, 0, TH), 'Creature')); M.mover(f, objN(f, 0, 'Mulldrifter').id, 'cemiterio'); f.perg = null!; M.avancar(f); ok(!tipoDe(f, objN(f, 0, TH), 'Creature'), 'caiu para 4: deixa de ser criatura');
});
prova('Thassa, God of the Sea', 'indestrutível: sobrevive ao Day of Judgment sendo criatura (as Mulldrifters morrem e ela segue em campo)', () => {
  const e = cena({ campo: [[0, TH], ...mullds(4), ...terr(4, PL)], mao: [[0, 'Day of Judgment']] }); joga(e, 'Day of Judgment');
  ok(noCampo(e, 0).includes(TH), 'Thassa fica'); igual(conta(e, 'Mulldrifter'), 0, 'as Mulldrifters morreram'); ok(!tipoDe(e, objN(e, 0, TH), 'Creature'), 'sem devoção volta a não ser criatura');
});
prova('Thassa, God of the Sea', 'começo da minha manutenção: vidência 1 (mando a carta do topo para o fundo, ou deixo)', () => {
  const e = cena({ campo: [[0, TH]], mao: [A] }); noGrim(e, HG); igual(topo(e), HG); proximoMeu(e, vid('fundo')); ok(topo(e) !== HG, 'foi para o fundo'); ok(!noMao(e).includes(HG), 'não comprei o Gigante');
  const f = cena({ campo: [[0, TH]], mao: [A] }); noGrim(f, HG); proximoMeu(f, vid('topo')); ok(noMao(f).includes(HG), 'deixei no topo: comprei o Gigante');
  const g = cena({ mao: [A] }); noGrim(g, HG); proximoMeu(g, vid('fundo')); ok(noMao(g).includes(HG), 'controle: sem Thassa não há vidência');
});
prova('Thassa, God of the Sea', 'não faz vidência na manutenção do oponente', () => {
  const e = cena({ campo: [[0, TH]], mao: [A] }); let n = 0; doOponente(e, 'compra', (p: any) => { if (p.tipo === 'videncia') n++; return -1; }); igual(n, 0, 'sem vidência na vez dele');
});
prova('Thassa, God of the Sea', '{1}{U}: a criatura alvo minha não pode ser bloqueada neste turno', () => {
  const e = cena({ campo: [[0, TH], [0, IS], [0, W], [0, HG], [1, GB]] }); objN(e, 0, HG).doente = false; M.avancar(e); ativa(e, TH); resolveTudo(e, alvoN(e, HG, 0));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); let bloq = false;
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) bloq = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(!bloq, 'o Urso não pode bloquear'); igual(vida(e, 1), 37, 'o Gigante passou');
  const f = cena({ campo: [[0, HG], [1, GB]] }); objN(f, 0, HG).doente = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); let b2 = false;
  andaAte(f, 'principal2', p => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) { b2 = true; return p.ops.findIndex((o: any) => o.a === 'bloquear'); } return -1; }); ok(b2, 'controle: sem a habilidade o Urso pode bloquear');
});
prova('Thassa, God of the Sea', '{1}{U}: só criatura MINHA é alvo (a do oponente não); Thassa sem ser criatura não é alvo', () => {
  const e = cena({ campo: [[0, TH], [0, IS], [0, W], [0, HG], [0, SA], [1, GB]] }); M.avancar(e); ativa(e, TH); const ns = e.perg ? e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n) : []; igual([...ns].sort(), [HG, SA].sort(), 'só as minhas criaturas: ' + JSON.stringify(ns));
});

// ---------- Temur Sabertooth ----------
const TS = 'Temur Sabertooth';
prova('Temur Sabertooth', '{2}{G}{G} gato 4/3', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, FO], [0, W], [0, W]], mao: [[0, TS], A] }), TS), '{2}{G}{G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, TS], A] }), TS), 'um verde só não');
  const e = cena({ campo: [[0, TS]] }); const o = objN(e, 0, TS); ok(subs(e, o).includes('Cat')); igual(pt(e, o), [4, 3]);
});
prova('Temur Sabertooth', '{1}{G}: devolve outra criatura minha à mão e ganha indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, TS], [0, GB], [0, FO], [0, W]] }); M.avancar(e); ativa(e, TS); resolveTudo(e, ou(sim, pega(e, GB)));
  ok(noMao(e).includes(GB) && !noCampo(e, 0).includes(GB), 'o Urso voltou à mão'); ok(kw(e, objN(e, 0, TS), 'indestrutivel'), 'indestrutível');
  andaAte(e, 'manutencao'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, TS), 'indestrutivel'), 'só até o fim do turno');
});
prova('Temur Sabertooth', 'é "talvez": se eu não devolvo, não ganha indestrutível ("se você fizer")', () => {
  const e = cena({ campo: [[0, TS], [0, GB], [0, FO], [0, W]] }); M.avancar(e); ativa(e, TS); resolveTudo(e, nao); ok(noCampo(e, 0).includes(GB), 'o Urso fica'); ok(!kw(e, objN(e, 0, TS), 'indestrutivel'), 'sem indestrutível');
});
prova('Temur Sabertooth', 'sem outra criatura minha: nada volta (ela mesma não conta como "outra") e não ganha indestrutível; criatura do oponente não pode ser devolvida', () => {
  const e = cena({ campo: [[0, TS], [0, FO], [0, W], [1, GB]] }); M.avancar(e); ativa(e, TS); resolveTudo(e, sim); ok(noCampo(e, 0).includes(TS), 'continua em campo'); ok(noCampo(e, 1).includes(GB), 'a do oponente fica'); ok(!kw(e, objN(e, 0, TS), 'indestrutivel'), 'sem indestrutível');
});
prova('Temur Sabertooth', 'pode ativar mais de uma vez: dois Urso voltam com duas ativações ({1}{G} cada)', () => {
  const e = cena({ campo: [[0, TS], [0, GB], [0, GB], [0, FO], [0, FO], [0, W], [0, W]] }); M.avancar(e); mana(e, FO); mana(e, W); ativa(e, TS); resolveTudo(e, ou(sim, pega(e, GB))); mana(e, FO); mana(e, W); ativa(e, TS); resolveTudo(e, ou(sim, pega(e, GB)));
  igual(naZona(e, 0, 'mao').filter(n => n === GB).length, 2, 'os dois Ursos na mão'); ok(noCampo(e, 0).includes(TS));
});
prova('Temur Sabertooth', 'indestrutível de fato: sobrevive ao Day of Judgment depois de devolver o Urso', () => {
  const e = cena({ campo: [[0, TS], [0, GB], [0, FO], [0, W], ...terr(4, PL)], mao: [[0, 'Day of Judgment']] }); M.avancar(e); ativa(e, TS); resolveTudo(e, ou(sim, pega(e, GB))); joga(e, 'Day of Judgment'); ok(noCampo(e, 0).includes(TS), 'sobreviveu');
});

// ---------- Teshar, Ancestor's Apostle ----------
const TE = "Teshar, Ancestor's Apostle";
const WH = 'Wavebreak Hippocamp';
prova("Teshar, Ancestor's Apostle", '{3}{W} lendária Pássaro Clérigo 2/2 voar', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(3, W)], mao: [[0, TE], A] }), TE), '{3}{W}'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, TE], A] }), TE), 'sem branco não');
  const e = cena({ campo: [[0, TE]] }); const o = objN(e, 0, TE); ok(kw(e, o, 'voar')); igual(pt(e, o), [2, 2]); ok(subs(e, o).includes('Bird') && subs(e, o).includes('Cleric'));
});
prova("Teshar, Ancestor's Apostle", 'conjuro mágica histórica (artefato): devolve criatura de VM 3 ou menos do meu cemitério ao campo', () => {
  const e = cena({ campo: [[0, TE], [0, W]], mao: [[0, SR]] }); noCemit(e, GB); joga(e, SR, pega(e, GB)); ok(noCampo(e, 0).includes(GB), 'o Urso voltou'); ok(noCampo(e, 0).includes(SR), 'o Sol Ring entrou'); ok(!cemit(e).includes(GB));
});
prova("Teshar, Ancestor's Apostle", 'VM 3 conta (Hippocamp) e VM 4 não (Hill Giant não é alvo): só o Hippocamp volta', () => {
  const e = cena({ campo: [[0, TE], [0, W]], mao: [[0, SR]] }); noCemit(e, HG); noCemit(e, WH); joga(e, SR); ok(noCampo(e, 0).includes(WH), 'VM 3 volta'); ok(!noCampo(e, 0).includes(HG) && cemit(e).includes(HG), 'VM 4 fica no cemitério');
});
prova("Teshar, Ancestor's Apostle", 'mágica NÃO histórica não dispara (Raio é vermelho comum); só carta de criatura é alvo (um artefato no cemitério não volta)', () => {
  const e = cena({ campo: [[0, TE], [0, MT]], mao: [[0, LB]] }); noCemit(e, GB); joga(e, LB, alvoJ(1)); ok(!noCampo(e, 0).includes(GB), 'não disparou');
  const f = cena({ campo: [[0, TE], [0, W]], mao: [[0, SR]] }); noCemit(f, 'Mind Stone'); joga(f, SR); ok(!noCampo(f, 0).includes('Mind Stone'), 'não-criatura não volta');
});
prova("Teshar, Ancestor's Apostle", 'a mágica lendária também é histórica: Bitterthorn volta o Urso; só as MINHAS mágicas contam', () => {
  const e = cena({ campo: [[0, TE], ...terr(3, W)], mao: [[0, 'Bitterthorn, Nissa\'s Animus']] }); noCemit(e, GB); joga(e, 'Bitterthorn, Nissa\'s Animus', pega(e, GB)); ok(noCampo(e, 0).includes(GB), 'Urso voltou com a lendária');
  const f = cena({ campo: [[0, TE]] }); noCemit(f, GB); oponenteConjura(f, SR, 1); resolveTudo(f); ok(!noCampo(f, 0).includes(GB), 'o Sol Ring dele não dispara');
});
prova("Teshar, Ancestor's Apostle", 'gatilho de CONJURAR: o Urso volta mesmo que a mágica seja anulada (Counterspell dele); sem Teshar em campo nada volta', () => {
  const e = cena({ campo: [[0, TE], [0, W]], mao: [[0, SR]] }); noCemit(e, GB); e.por(1, 'Counterspell', { zona: 'mao' }); e.por(1, IS); e.por(1, IS); M.avancar(e); conj(e, SR);
  for (let g = 0; g < 12 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); g++) { const p = e.perg; const k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell') : -1;
    const f = pega(e, GB)(p); const i = k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : (f >= 0 ? f : M.agenteBasico()(e, p)); M.responder(e, i, (x: any) => x.turno.passo !== 'principal1'); }
  ok(!noCampo(e, 0).includes(SR) && cemit(e).includes(SR), 'o Sol Ring foi anulado'); ok(noCampo(e, 0).includes(GB), 'o Urso voltou mesmo assim');
  const f = cena({ campo: [[0, W]], mao: [[0, SR]] }); noCemit(f, GB); joga(f, SR); ok(!noCampo(f, 0).includes(GB), 'controle: sem Teshar');
});
prova("Teshar, Ancestor's Apostle", 'cemitério do oponente não vale: só criatura do MEU cemitério', () => {
  const e = cena({ campo: [[0, TE], [0, W]], mao: [[0, SR]] }); noCemit(e, GB, 1); joga(e, SR); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(GB), 'nada volta');
});

// ---------- Patrolling Peacemaker ----------
const PP = 'Patrolling Peacemaker';
prova('Patrolling Peacemaker', '{2}{W} criatura artefato Robô Soldado; entra com dois marcadores +1/+1 (2/2)', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, PP], A] }), PP), '{2}{W}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, PP], A] }), PP), 'sem branco não');
  const e = cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, PP]] }); joga(e, PP); const o = objN(e, 0, PP); igual(mais1(o), 2, 'dois marcadores'); igual(pt(e, o), [2, 2]); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature') && subs(e, o).includes('Robot') && subs(e, o).includes('Soldier'));
});
const crime = (e: any, alvo: (p: any) => number, sel: (p: any) => number = () => -1) => { e.por(1, MT); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, ou(alvo, sel)); };
const prolifPeace = (e: any) => (p: any) => p.tipo === 'proliferar' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === PP && !o.marcado)) >= 0 && p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === PP && !o.marcado) ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === PP && !o.marcado) : p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('Patrolling Peacemaker', 'o oponente mira uma coisa minha (crime): prolifero e o Peacemaker ganha o terceiro marcador', () => {
  const e = cena({ campo: [[0, PP], [0, HG]] }); objN(e, 0, PP).marc['+1/+1'] = 2; crime(e, alvoN(e, HG, 0), prolifPeace(e)); igual(mais1(objN(e, 0, PP)), 3, 'proliferou');
});
prova('Patrolling Peacemaker', 'o oponente mira A MIM (jogador): também é crime', () => {
  const e = cena({ campo: [[0, PP]] }); objN(e, 0, PP).marc['+1/+1'] = 2; crime(e, alvoJ(0), prolifPeace(e)); igual(mais1(objN(e, 0, PP)), 3, 'proliferou'); igual(vida(e, 0), 37, 'o Raio bateu');
});
prova('Patrolling Peacemaker', 'o oponente mira SÓ coisas dele: não é crime, não prolifera', () => {
  const e = cena({ campo: [[0, PP], [1, GB]] }); objN(e, 0, PP).marc['+1/+1'] = 2; crime(e, alvoN(e, GB, 1), prolifPeace(e)); igual(mais1(objN(e, 0, PP)), 2, 'sem proliferar');
  const f = cena({ campo: [[0, PP]] }); objN(f, 0, PP).marc['+1/+1'] = 2; crime(f, alvoJ(1), prolifPeace(f)); igual(mais1(objN(f, 0, PP)), 2, 'ele mirando nele mesmo: nada');
});
prova('Patrolling Peacemaker', 'MEU crime (eu miro o oponente) não prolifera: só crime do oponente', () => {
  const e = cena({ campo: [[0, PP], [0, MT]], mao: [[0, LB]] }); objN(e, 0, PP).marc['+1/+1'] = 2; joga(e, LB, ou(alvoJ(1), prolifPeace(e))); igual(mais1(objN(e, 0, PP)), 2, 'sem proliferar'); igual(vida(e, 1), 37);
});
prova('Patrolling Peacemaker', 'prolifera outros marcadores também: o meu Urso com marcador ganha um segundo (escolho o Urso)', () => {
  const e = cena({ campo: [[0, PP], [0, GB], [0, HG]] }); objN(e, 0, PP).marc['+1/+1'] = 2; objN(e, 0, GB).marc['+1/+1'] = 1; crime(e, alvoN(e, HG, 0), (p: any) => p.tipo === 'proliferar' ? (p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === GB && !o.marcado) ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB && !o.marcado) : p.ops.findIndex((o: any) => o.a === 'pronto')) : -1);
  igual(mais1(objN(e, 0, GB)), 2, 'o Urso ganhou o segundo marcador');
});

// ---------- Bloodline Pretender ----------
const BP = 'Bloodline Pretender';
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => re.test(JSON.stringify(o)))) : -1;
prova('Bloodline Pretender', '{3} criatura artefato Metamorfo 2/2 com changeling', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, BP], A] }), BP), '{3}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, BP], A] }), BP), 'duas não');
  const e = cena({ campo: [[0, BP]] }); const o = objN(e, 0, BP); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature') && subs(e, o).includes('Shapeshifter'), 'artefato criatura Metamorfo'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'metamorfo'), 'changeling');
});
const tapaW = (e: any, n: number, outros: string[] = []) => { for (let i = 0; i < n; i++) mana(e, W); for (const o of outros) mana(e, o); };
const lanca3 = (e: any, n: string, f: (p: any) => number, w: number, outros: string[] = []) => { M.avancar(e); tapaW(e, w, outros); conj(e, n); resolveTudo(e, f); };
prova('Bloodline Pretender', 'ao entrar escolho um tipo: Urso. Outra criatura minha desse tipo que entra dá +1/+1 nele; outro tipo (Gigante) não', () => {
  const e = cena({ campo: [...terr(7, W), [0, FO], [0, MT]], mao: [[0, BP], [0, GB], [0, HG]] }); const tp = tipoEsc(/Bear/);
  lanca3(e, BP, tp, 3); const o = objN(e, 0, BP); igual(mais1(o), 0, 'sem marcadores ao entrar'); lanca3(e, GB, tp, 1, [FO]); igual(mais1(objN(e, 0, BP)), 1, 'Urso entrou: +1'); lanca3(e, HG, tp, 3, [MT]); ok(noCampo(e, 0).includes(HG), 'Gigante entrou'); igual(mais1(objN(e, 0, BP)), 1, 'Gigante não conta'); igual(pt(e, objN(e, 0, BP)), [3, 3]);
});
prova('Bloodline Pretender', 'a escolha vale: escolhendo Gigante, o Gigante conta e o Urso não', () => {
  const e = cena({ campo: [...terr(7, W), [0, FO], [0, MT]], mao: [[0, BP], [0, GB], [0, HG]] }); const tp = tipoEsc(/Giant/);
  lanca3(e, BP, tp, 3); lanca3(e, GB, tp, 1, [FO]); igual(mais1(objN(e, 0, BP)), 0, 'Urso não conta'); lanca3(e, HG, tp, 3, [MT]); igual(mais1(objN(e, 0, BP)), 1, 'Gigante conta');
});
prova('Bloodline Pretender', '"outra": ela mesma não conta; criatura do oponente entrando não conta; e o changeling dela: dois Pretenders do mesmo tipo se contam', () => {
  const e = cena({ campo: [[0, BP]], mao: [A] }); objN(e, 0, BP).escolha = 'Bear' as any; e.por(1, GB); M.avancar(e); igual(mais1(objN(e, 0, BP)), 0, 'nada ainda');
  const f = cena({ campo: terr(6, W), mao: [[0, BP], [0, BP]] }); const tp = tipoEsc(/Shapeshifter/); joga(f, BP, tp); joga(f, BP, tp); igual(f.campo.filter((i: number) => f.objs[i].n === BP).map((i: number) => mais1(f.objs[i])).sort(), [0, 1], 'o primeiro vê o segundo (Metamorfo é o tipo); o segundo não se vê');
});
prova('Bloodline Pretender', 'só conta criaturas MINHAS: Urso do oponente entrando (conjurado por ele) não dá marcador', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, BP]] }); joga(e, BP, tipoEsc(/Bear/)); e.por(1, GB, { zona: 'mao' }); e.por(1, FO); e.por(1, FO); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); resolveTudo(e); ok(noCampo(e, 1).includes(GB), 'o Urso dele entrou'); igual(mais1(objN(e, 0, BP)), 0);
});

// ---------- Multani, Yavimaya's Avatar ----------
const MU = "Multani, Yavimaya's Avatar";
prova("Multani, Yavimaya's Avatar", '{4}{G}{G} lendária Elemental Avatar com alcance e atropelar', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, FO], ...terr(4, W)], mao: [[0, MU], A] }), MU), '{4}{G}{G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(5, W)], mao: [[0, MU], A] }), MU), 'um verde só não');
  const e = cena({ campo: [[0, MU], ...terr(1, W)] }); const o = objN(e, 0, MU); ok(kw(e, o, 'alcance') && kw(e, o, 'atropelar'), 'alcance e atropelar'); ok(subs(e, o).includes('Elemental') && subs(e, o).includes('Avatar'));
});
prova("Multani, Yavimaya's Avatar", '+1/+1 para cada terreno meu em campo e cada card de terreno no meu cemitério (não contam outras cartas nem terrenos do oponente)', () => {
  const e = cena({ campo: [[0, MU], ...terr(3, W)] }); igual(pt(e, objN(e, 0, MU)), [3, 3], 'três terrenos');
  noCemit(e, FO); noCemit(e, FO); igual(pt(e, objN(e, 0, MU)), [5, 5], 'mais dois terrenos no cemitério');
  noCemit(e, LB); noCemit(e, GB); igual(pt(e, objN(e, 0, MU)), [5, 5], 'não terrenos não contam'); e.por(1, FO); e.por(1, FO, { zona: 'cemiterio' }); igual(pt(e, objN(e, 0, MU)), [5, 5], 'terrenos do oponente não contam');
  e.por(0, FO); igual(pt(e, objN(e, 0, MU)), [6, 6], 'um terreno novo: +1');
});
prova("Multani, Yavimaya's Avatar", 'sem terrenos ela é 0/0 e morre', () => {
  const e = cena({ campo: [[0, MU]] }); e.perg = null!; M.avancar(e); ok(!noCampo(e, 0).includes(MU), '0/0 morre'); ok(cemit(e).includes(MU));
});
prova("Multani, Yavimaya's Avatar", '{1}{G}, devolva dois terrenos meus à mão: devolve ELA do cemitério à mão', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, FO], [0, W]] }); noCemit(e, MU); M.avancar(e); ativa(e, MU); resolveTudo(e);
  ok(noMao(e).includes(MU), 'Multani na mão'); ok(!cemit(e).includes(MU)); igual(noMao(e).filter(n => n === FO || n === W).length, 2, 'dois terrenos voltaram à mão'); igual(noCampo(e, 0).length, 2, 'ficaram dois terrenos');
});
prova("Multani, Yavimaya's Avatar", 'a habilidade só existe no cemitério e precisa de dois terrenos: com um só não ativa; em campo não ativa; com dois Forest ela paga {1}{G} virando-os antes de devolvê-los', () => {
  const e = cena({ campo: [[0, FO]] }); noCemit(e, MU); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === MU), 'com um terreno só não');
  const f = cena({ campo: [[0, MU], [0, FO], [0, FO], [0, FO]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === MU), 'em campo não ativa');
  const g = cena({ campo: [[0, FO], [0, FO]] }); noCemit(g, MU); M.avancar(g); ok(g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === MU), 'dois Forest: viro-os para a mana e depois os devolvo (custo)'); ativa(g, MU); resolveTudo(g); ok(noMao(g).includes(MU), 'voltou');
});

// ---------- Kazuul, Tyrant of the Cliffs ----------
const KZ = 'Kazuul, Tyrant of the Cliffs';
const atacaEle = (e: any, nomes: string[], f = (_p: any) => -1) => { for (const n of nomes) { const o = objN(e, 1, n); o.doente = false; } doOponente(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p)); };
const ogres = (e: any) => fichas(e, 0).filter((o: any) => subs(e, o).includes('Ogre'));
prova('Kazuul, Tyrant of the Cliffs', '{3}{R}{R} lendária Ogro Guerreiro 5/4', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, MT], ...terr(3, W)], mao: [[0, KZ], A] }), KZ), '{3}{R}{R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(4, W)], mao: [[0, KZ], A] }), KZ), 'um vermelho só não');
  const e = cena({ campo: [[0, KZ]] }); const o = objN(e, 0, KZ); igual(pt(e, o), [5, 4]); ok(subs(e, o).includes('Ogre') && subs(e, o).includes('Warrior'));
});
prova('Kazuul, Tyrant of the Cliffs', 'criatura do oponente ataca VOCÊ: ganho uma ficha Ogro 3/3 vermelha, a menos que ele pague {3} (não pagou)', () => {
  const e = cena({ campo: [[0, KZ], [1, SA]] }); atacaEle(e, [SA], pagaOu(false)); const og = ogres(e); igual(og.length, 1, 'um Ogro'); igual(pt(e, og[0]), [3, 3]); ok(M.dadoDe(e, og[0]).cores === 'R' || /R/.test(String(M.dadoDe(e, og[0]).cores)), 'vermelho'); ok(tipoDe(e, og[0], 'Creature'));
});
prova('Kazuul, Tyrant of the Cliffs', 'se o controlador do atacante paga {3}, não há Ogro (e ele gasta o mana)', () => {
  const e = cena({ campo: [[0, KZ], [1, SA], ...terr(3, W).map(([, n]: any) => [1, n])] }); atacaEle(e, [SA], pagaOu(true)); igual(ogres(e).length, 0, 'ele pagou'); igual(e.campo.filter((i: number) => e.objs[i].n === W && e.objs[i].ctrl === 1 && e.objs[i].virada).length, 3, 'três Wastes virados');
  const f = cena({ campo: [[0, KZ], [1, SA], ...terr(3, W).map(([, n]: any) => [1, n])] }); atacaEle(f, [SA], pagaOu(false)); igual(ogres(f).length, 1, 'ele escolheu não pagar: Ogro');
});
prova('Kazuul, Tyrant of the Cliffs', 'cada criatura atacante gera o seu: dois atacantes, dois Ogros', () => {
  const e = cena({ campo: [[0, KZ], [1, SA], [1, 'Mulldrifter']] }); atacaEle(e, [SA, 'Mulldrifter'], pagaOu(false)); igual(ogres(e).length, 2, 'dois Ogros');
});
prova('Kazuul, Tyrant of the Cliffs', 'MEUS atacantes não disparam (só criatura do oponente); sem Kazuul nada acontece', () => {
  const e = cena({ campo: [[0, KZ], [0, GB]] }); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); igual(ogres(e).length, 0, 'meu ataque não dá Ogro');
  const f = cena({ campo: [[1, SA]] }); atacaEle(f, [SA]); igual(ogres(f).length, 0, 'controle: sem Kazuul');
});
prova('Kazuul, Tyrant of the Cliffs', 'o Ogro entra antes do bloqueio e pode bloquear o atacante (Kazuul virada): o Gigante 3/3 e o Ogro 3/3 se matam', () => {
  const e = cena({ campo: [[0, KZ, { virada: true }], [1, HG]] }); let viu = false;
  doOponente(e, 'principal2', p => { if (p.tipo === 'bloquear' && p.j === 0) { const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n.startsWith('Ogre')); viu = k >= 0; return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return pagaOu(false)(p); });
  ok(viu, 'o Ogro apareceu entre os bloqueadores'); ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu bloqueado pelo Ogro'); igual(ogres(e).length, 0, 'o Ogro também morreu (3 de dano)'); igual(vida(e, 0), 40);
});

// ---------- Hostage Taker ----------
const HT = 'Hostage Taker';
const preparaHT = (alvos: any[], terrs = 4) => cena({ campo: [[0, IS], [0, SW], ...terr(terrs - 2, W), ...alvos], mao: [[0, HT]] });
prova('Hostage Taker', '{2}{U}{B} criatura Humano Pirata 2/3', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, SW], ...terr(2, W)], mao: [[0, HT], A] }), HT), '{2}{U}{B}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, HT], A] }), HT), 'sem preto não');
  const e = cena({ campo: [[0, HT]] }); const o = objN(e, 0, HT); igual(pt(e, o), [2, 3]); ok(subs(e, o).includes('Human') && subs(e, o).includes('Pirate'));
});
const jogaHT0 = (e: any, f: (p: any) => number) => { M.avancar(e); conj(e, HT); resolveTudo(e, f); };
prova('Hostage Taker', 'ao entrar exila outra criatura alvo (Hill Giant do oponente); posso conjurá-la gastando qualquer mana (Wastes)', () => {
  const e = preparaHT([[1, HG]]); jogaHT0(e, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG), 'saiu do campo dele'); ok(naZona(e, 1, 'exilio').includes(HG), 'no exílio');
  ok(noCampo(e, 0).includes(HT), 'a Hostage Taker ficou em campo');
});
const jogaHT = (e: any, f: (p: any) => number) => { M.avancar(e); conj(e, HT); resolveTudo(e, f); };
const castExilada = (e: any, n: string) => { for (let k = 0; k < 4; k++) e.por(0, W); e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
prova('Hostage Taker', 'conjuro a carta exilada com mana de qualquer tipo: Hill Giant {3}{R} paga só com Wastes; ela entra sob MEU controle', () => {
  const e = preparaHT([[1, HG]]); jogaHT(e, alvoN(e, HG)); castExilada(e, HG); ok(noCampo(e, 0).includes(HG), 'o Gigante é meu agora'); ok(!noCampo(e, 1).includes(HG)); igual(objN(e, 0, HG).ctrl, 0);
});
prova('Hostage Taker', 'exila também artefato (Sol Ring do oponente); terreno e a própria Hostage Taker não são alvo', () => {
  const e = preparaHT([[1, SR], [1, FO]]); M.avancar(e); conj(e, HT); const ns: string[] = []; resolveTudo(e, p => { if (p.tipo === 'alvo') ns.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, SR)(p); });
  ok(naZona(e, 1, 'exilio').includes(SR), 'Sol Ring exilado'); ok(noCampo(e, 1).includes(FO), 'terreno fica'); ok(!ns.includes(HT) && !ns.includes(FO), 'alvos: ' + ns);
});
prova('Hostage Taker', 'se a Hostage Taker sai ANTES de eu conjurar, a carta volta ao campo (sob o controle do dono)', () => {
  const e = preparaHT([[1, HG]]); joga(e, HT, alvoN(e, HG)); ok(naZona(e, 1, 'exilio').includes(HG)); M.mover(e, objN(e, 0, HT).id, 'cemiterio'); e.perg = null!; M.avancar(e); resolveTudo(e);
  ok(noCampo(e, 1).includes(HG), 'o Gigante voltou ao campo dele'); ok(!naZona(e, 1, 'exilio').includes(HG));
});
prova('Hostage Taker', 'se a Hostage Taker sai DEPOIS de eu ter conjurado o Gigante, ele fica comigo', () => {
  const e = preparaHT([[1, HG]]); jogaHT(e, alvoN(e, HG)); castExilada(e, HG); ok(noCampo(e, 0).includes(HG));
  M.mover(e, objN(e, 0, HT).id, 'cemiterio'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(noCampo(e, 0).includes(HG), 'o Gigante continua meu'); ok(!noCampo(e, 1).includes(HG));
});
prova('Hostage Taker', 'sem outra criatura ou artefato para exilar o gatilho não faz nada (e ela fica em campo)', () => {
  const e = preparaHT([[1, FO]]); joga(e, HT); ok(noCampo(e, 0).includes(HT)); igual(naZona(e, 1, 'exilio').length, 0, 'nada exilado');
});

// ---------- Solitude ----------
const SO = 'Solitude';
prova('Solitude', '{3}{W}{W} Elemental Encarnação 3/2 relâmpago e vínculo com a vida', () => {
  ok(podeConjurar(cena({ campo: terr(5, PL), mao: [[0, SO]] }), SO), '{3}{W}{W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...terr(4, W)], mao: [[0, SO], A] }), SO), 'um branco só não (e sem outra carta branca)');
  const e = cena({ campo: [[0, SO]] }); const o = objN(e, 0, SO); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'lampejo'), 'relâmpago'); ok(kw(e, o, 'vinculoVida'), 'vínculo'); ok(subs(e, o).includes('Elemental') && subs(e, o).includes('Incarnation'));
});
prova('Solitude', 'ao entrar exila até uma outra criatura alvo; o controlador dela ganha vida igual ao poder (Hill Giant 3)', () => {
  const e = cena({ campo: [...terr(5, PL), [1, HG], [0, SA]], mao: [[0, SO]] }); joga(e, SO, alvoN(e, HG)); ok(naZona(e, 1, 'exilio').includes(HG), 'exilado'); igual(vida(e, 1), 43, 'ele ganha 3'); ok(noCampo(e, 0).includes(SO) && noCampo(e, 0).includes(SA), 'Solitude e minha Serra ficam');
});
prova('Solitude', 'posso mirar a minha própria criatura: eu ganho a vida (Serra Angel 4) — e o poder usado é o do momento (com +1/+1 de marcador)', () => {
  const e = cena({ campo: [...terr(5, PL), [0, SA]], mao: [[0, SO]] }); joga(e, SO, alvoN(e, SA)); ok(naZona(e, 0, 'exilio').includes(SA)); igual(vida(e, 0), 44, 'ganhei 4');
  const f = cena({ campo: [...terr(5, PL), [1, GB]], mao: [[0, SO]] }); objN(f, 1, GB).marc['+1/+1'] = 2; joga(f, SO, alvoN(f, GB)); igual(vida(f, 1), 44, 'poder 4 com os marcadores');
});
prova('Solitude', '"até uma": sem alvo ela só entra; ela mesma não pode ser alvo ("outra")', () => {
  const e = cena({ campo: terr(5, PL), mao: [[0, SO]] }); joga(e, SO); ok(noCampo(e, 0).includes(SO), 'entrou'); igual(vida(e, 1), 40);
  const f = cena({ campo: [...terr(5, PL), [1, HG]], mao: [[0, SO]] }); M.avancar(f); conj(f, SO); const ns: string[] = []; resolveTudo(f, p => { if (p.tipo === 'alvo') ns.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n)); return -1; }); ok(!ns.includes(SO), 'ela não é alvo: ' + ns);
});
prova('Solitude', 'relâmpago: posso conjurar no turno do oponente (instantâneo)', () => {
  const e = cena({ campo: terr(5, PL), mao: [[0, SO]] }); e.por(1, GB, { obj: { doente: false } }); doOponente(e, 'compra'); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SO) || podeConjurar(e, SO), 'tenho a opção de conjurar na vez dele');
});
prova('Solitude', 'evocar — exilar uma carta branca da mão: custo alternativo sem mana; entra, exila o alvo e é sacrificada', () => {
  const e = cena({ campo: [[1, HG]], mao: [[0, SO], [0, 'Esper Sentinel']] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SO); resolveTudo(e, ou(alvoN(e, HG), pega(e, 'Esper Sentinel')));
  ok(naZona(e, 1, 'exilio').includes(HG), 'Gigante exilado'); igual(vida(e, 1), 43); ok(cemit(e).includes(SO) && !noCampo(e, 0).includes(SO), 'Solitude sacrificada'); ok(naZona(e, 0, 'exilio').includes('Esper Sentinel'), 'a carta branca foi exilada (custo)');
});
prova('Solitude', 'evocar exige OUTRA carta branca: sozinha na mão, ou com carta não branca, sem mana não conjura', () => {
  ok(!podeConjurar(cena({ mao: [[0, SO]] }), SO), 'só a Solitude'); ok(!podeConjurar(cena({ mao: [[0, SO], [0, HG]] }), SO), 'Hill Giant é vermelho');
});
prova('Solitude', 'conjurada de verdade (cinco Planícies) com uma branca na mão: escolhendo pagar o custo normal ela FICA em campo', () => {
  const e = cena({ campo: [...terr(5, PL), [1, HG]], mao: [[0, SO], [0, 'Esper Sentinel']] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SO); resolveTudo(e, ou(p => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v.alt) : -1, alvoN(e, HG))); ok(noCampo(e, 0).includes(SO), 'ficou'); ok(naZona(e, 0, 'mao').includes('Esper Sentinel'), 'a carta branca não foi exilada');
});
prova('Solitude', 'tendo mana E uma carta branca, a escolha é minha: opção normal ou evocar (a evocada não gasta mana e a carta branca é exilada)', () => {
  const e = cena({ campo: [...terr(5, PL), [1, HG]], mao: [[0, SO], [0, 'Esper Sentinel']] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SO);
  resolveTudo(e, ou(p => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v.alt !== undefined) : -1, alvoN(e, HG), pega(e, 'Esper Sentinel')));
  ok(!noCampo(e, 0).includes(SO) && cemit(e).includes(SO), 'evocada: sacrificada'); igual(e.campo.filter((i: number) => e.objs[i].n === PL && e.objs[i].virada).length, 0, 'nenhuma Planície virada'); ok(naZona(e, 0, 'exilio').includes('Esper Sentinel')); ok(naZona(e, 1, 'exilio').includes(HG));
});
prova('Solitude', 'vínculo com a vida: a Solitude que bate no oponente me dá vida', () => {
  const e = cena({ campo: [[0, SO]] }); objN(e, 0, SO).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, SO)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); igual(vida(e, 1), 37); igual(vida(e, 0), 43, 'ganhei 3');
});

// ---------- Starscape Cleric ----------
const SCL = 'Starscape Cleric';
const ganha = (e: any, j: number, q: number) => { M.ganharVida(e, j, q); e.perg = null!; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, semAtq); };
prova('Starscape Cleric', '{1}{B} Morcego Clérigo 2/1 voar; não pode bloquear', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, SCL], A] }), SCL), '{1}{B}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SCL], A] }), SCL), 'sem preto não');
  const e = cena({ campo: [[0, SCL]] }); const o = objN(e, 0, SCL); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'voar')); ok(subs(e, o).includes('Bat') && subs(e, o).includes('Cleric'));
});
prova('Starscape Cleric', 'não pode bloquear: o atacante do oponente não tem o Cleric entre os bloqueadores', () => {
  const e = cena({ campo: [[0, SCL], [0, GB], [1, HG]] }); objN(e, 1, HG).doente = false; let blks: string[] = [];
  doOponente(e, 'principal2', p => { if (p.tipo === 'bloquear') { blks = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(blks.includes(GB), 'o Urso poderia bloquear'); ok(!blks.includes(SCL), 'o Cleric não bloqueia: ' + blks);
});
prova('Starscape Cleric', 'sempre que EU ganho vida, cada oponente perde 1 (cada vez que ganho, não por ponto)', () => {
  const e = cena({ campo: [[0, SCL]] }); ganha(e, 0, 5); igual(vida(e, 0), 45); igual(vida(e, 1), 39, 'perdeu 1 só');
  ganha(e, 0, 1); igual(vida(e, 1), 38, 'mais uma vez');
});
prova('Starscape Cleric', 'a vida do OPONENTE não dispara; sem o Cleric nada acontece', () => {
  const e = cena({ campo: [[0, SCL]] }); ganha(e, 1, 5); igual(vida(e, 1), 45, 'ele ganhou 5 e não perdeu'); igual(vida(e, 0), 40);
  const f = cena({}); ganha(f, 0, 3); igual(vida(f, 1), 40, 'controle');
});
prova('Starscape Cleric', 'vínculo com a vida combina: Solitude entra... cada ganho de vida dispara (Solitude exila a criatura DELE: ele ganha vida, não eu)', () => {
  const e = cena({ campo: [[0, SCL], ...terr(5, PL), [1, HG]], mao: [[0, SO]] }); joga(e, SO, alvoN(e, HG)); igual(vida(e, 1), 43, 'ele ganhou 3 e não perdeu pelo Cleric');
});
prova('Starscape Cleric', 'prole {2}{B}: pagando o extra, entra uma ficha cópia 1/1 (voar, não bloqueia, gatilho de vida)', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, SW], [0, SW], [0, W]], mao: [[0, SCL]] }); joga(e, SCL, sim); const f = fichas(e); igual(f.length, 1, 'ficha cópia'); igual(pt(e, f[0]), [1, 1]); ok(kw(e, f[0], 'voar')); igual(f[0].n, SCL, 'cópia do Cleric');
  ganha(e, 0, 1); igual(vida(e, 1), 38, 'dois gatilhos: o original e a cópia');
});
prova('Starscape Cleric', 'sem pagar o prole (só {1}{B}) não vem cópia; a pergunta de pagar não aparece sem mana', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, SCL]] }); joga(e, SCL, nao); igual(fichas(e).length, 0, 'sem ficha'); ok(noCampo(e, 0).includes(SCL));
});

// ---------- Bennie Bracks, Zoologist ----------
const BB = 'Bennie Bracks, Zoologist';
const ficha = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const ateLimpeza = (e: any) => andaAte(e, 'limpeza', semAtq);
prova('Bennie Bracks, Zoologist', '{3}{W} lendária Elfo Druida, poder 3, com convocar', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(3, W)], mao: [[0, BB], A] }), BB), '{3}{W}'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, BB], A] }), BB), 'sem branco não');
  const e = cena({ campo: [[0, BB]] }); const o = objN(e, 0, BB); ok(kw(e, o, 'convocar'), 'convocar'); igual(M.poder(e, o), 3); ok(subs(e, o).includes('Elf') && subs(e, o).includes('Druid')); ok(M.dadoDe(e, o).super?.includes('Legendary'), 'lendária');
});
prova('Bennie Bracks, Zoologist', 'convocar: duas Planícies + duas criaturas viradas pagam {3}{W} (a criatura branca paga {W}; a incolor paga {1})', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, GB], [0, 'Ornithopter']], mao: [[0, BB]] }); ok(podeConjurar(e, BB), 'duas terras + duas criaturas');
  const f = cena({ campo: [[0, W], [0, W], [0, W], [0, GB]], mao: [[0, BB]] }); ok(!podeConjurar(f, BB), 'sem branco (Urso verde não paga {W}) não');
  const g = cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, BB]] }); ok(!podeConjurar(g, BB), 'só três fontes não');
  const h = cena({ campo: [[0, W], [0, W], [0, W]], mao: [[0, BB]] }); ok(!podeConjurar(h, BB), 'três terrenos sem branco não');
});
prova('Bennie Bracks, Zoologist', 'convocar de fato vira as criaturas', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, GB], [0, 'Ornithopter']], mao: [[0, BB]] }); joga(e, BB, p => p.tipo === 'convocar' || p.tipo === 'pagar' ? M.agenteBasico()(e, p) : -1);
  ok(noCampo(e, 0).includes(BB), 'entrou'); ok(virada(e, GB) && virada(e, 'Ornithopter'), 'as duas criaturas viraram');
});
prova('Bennie Bracks, Zoologist', 'no começo do MEU final: se criei uma ficha neste turno, compro uma carta', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); ficha(e); const m = mao(e); ateLimpeza(e); igual(mao(e), m + 1, 'comprei 1');
});
prova('Bennie Bracks, Zoologist', 'sem ficha criada no turno não compra; só uma carta mesmo com duas fichas', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); const m = mao(e); ateLimpeza(e); igual(mao(e), m, 'sem ficha: nada');
  const f = cena({ campo: [[0, BB]], mao: [A] }); ficha(f); ficha(f); const m2 = mao(f); ateLimpeza(f); igual(mao(f), m2 + 1, 'duas fichas: uma carta (é um gatilho por final)');
});
prova('Bennie Bracks, Zoologist', '"cada final": no final do turno do OPONENTE também, se EU criei uma ficha nesse turno; ficha minha do turno anterior não vale', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); ateLimpeza(e); andaAte(e, 'principal1', semAtq); igual(e.turno.ativo, 1, 'vez dele'); ficha(e); const m = mao(e); andaAte(e, 'limpeza', semAtq); igual(mao(e), m + 1, 'comprei no final dele');
  const f = cena({ campo: [[0, BB]], mao: [A] }); ficha(f); ateLimpeza(f); andaAte(f, 'principal1', semAtq); const m2 = mao(f); andaAte(f, 'limpeza', semAtq); igual(mao(f), m2, 'a ficha do turno passado não conta');
});
prova('Bennie Bracks, Zoologist', 'ficha criada pelo OPONENTE não conta; sem a Bennie em campo nada acontece', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); ficha(e, 1); const m = mao(e); ateLimpeza(e); igual(mao(e), m, 'ficha dele: nada');
  const f = cena({ mao: [A] }); ficha(f); const m2 = mao(f); ateLimpeza(f); igual(mao(f), m2, 'sem Bennie: nada');
});

// ---------- Threefold Thunderhulk ----------
const TT = 'Threefold Thunderhulk';
const gnomos = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Gnome'));
prova('Threefold Thunderhulk', '{7} criatura artefato Gnomo; entra com três marcadores +1/+1 (3/3) e cria três Gnomos 1/1 artefato', () => {
  ok(podeConjurar(cena({ campo: terr(7, W), mao: [[0, TT], A] }), TT), '{7}'); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, TT], A] }), TT), 'seis não');
  const e = cena({ campo: terr(7, W), mao: [[0, TT]] }); joga(e, TT); const o = objN(e, 0, TT); igual(mais1(o), 3, 'três marcadores'); igual(pt(e, o), [3, 3]); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature') && subs(e, o).includes('Gnome'));
  const g = gnomos(e); igual(g.length, 3, 'três Gnomos'); for (const t of g) { igual(pt(e, t), [1, 1]); ok(tipoDe(e, t, 'Artifact') && tipoDe(e, t, 'Creature'), 'artefato criatura'); ok(M.dadoDe(e, t).cores === '' || !M.dadoDe(e, t).cores, 'incolor'); }
});
prova('Threefold Thunderhulk', 'ao atacar: cria Gnomos igual ao poder (3 → 3 fichas; os Gnomos entram sem atacar)', () => {
  const e = cena({ campo: [[0, TT]] }); const o = objN(e, 0, TT); o.marc['+1/+1'] = 3; o.doente = false; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(gnomos(e).length, 3, 'três Gnomos'); igual(vida(e, 1), 37, 'só ela bateu (3)');
});
prova('Threefold Thunderhulk', '{2}, sacrifique outro artefato: +1/+1 e o gatilho seguinte cria mais fichas (poder 4 → 4)', () => {
  const e = cena({ campo: [[0, TT], [0, SR], ...terr(2, W)] }); const o = objN(e, 0, TT); o.marc['+1/+1'] = 3; o.doente = false; M.avancar(e); ativa(e, TT); resolveTudo(e, pega(e, SR));
  igual(mais1(objN(e, 0, TT)), 4, 'quatro marcadores'); ok(cemit(e).includes(SR), 'Sol Ring sacrificado'); igual(pt(e, objN(e, 0, TT)), [4, 4]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, TT)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); igual(gnomos(e).length, 4, 'quatro Gnomos');
});
prova('Threefold Thunderhulk', 'pode sacrificar um Gnomo (artefato); não pode sacrificar a si mesma ("outro") e sem outro artefato não ativa', () => {
  const e = cena({ campo: [[0, TT], ...terr(2, W)] }); objN(e, 0, TT).marc['+1/+1'] = 3; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TT), 'sozinha não ativa');
  const f = cena({ campo: [[0, TT], ...terr(2, W)] }); objN(f, 0, TT).marc['+1/+1'] = 3; ficha(f); ficha(f); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TT), 'a ficha de Comida é artefato: ativa');
});

// ---------- Dragon's Rage Channeler ----------
const DR = "Dragon's Rage Channeler";
const vig = (v: 'topo' | 'cemiterio', vistos: string[] = []) => (p: any) => { if (p.tipo === 'vigiar') { vistos.push(p.tipo); return p.ops.findIndex((o: any) => o.a === v); } return -1; };
const delirio = (e: any) => { noCemit(e, GB); noCemit(e, LB); noCemit(e, FO); noCemit(e, SR); };
prova("Dragon's Rage Channeler", '{R} criatura Humano Xamã 1/1; sem delírio é só isso (sem voar, não é forçado a atacar)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, DR], A] }), DR), '{R}'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, DR], A] }), DR), 'sem vermelho não');
  const e = cena({ campo: [[0, DR]] }); const o = objN(e, 0, DR); igual(pt(e, o), [1, 1]); ok(!kw(e, o, 'voar')); ok(subs(e, o).includes('Human') && subs(e, o).includes('Shaman'));
  o.doente = false; ate(e, 'atacar'); ok(e.perg.ops.some((x: any) => x.a === 'pronto'), 'posso não atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); igual(vida(e, 1), 40, 'não atacou');
});
prova("Dragon's Rage Channeler", 'conjuro mágica não criatura (Raio): vigio 1 — a carta do topo pode ir ao cemitério ou ficar', () => {
  const e = cena({ campo: [[0, DR], [0, MT]], mao: [[0, LB]] }); noGrim(e, HG); const vistos: string[] = []; joga(e, LB, ou(alvoJ(1), vig('cemiterio', vistos))); ok(vistos.length >= 1, 'perguntou vigiar'); ok(cemit(e).includes(HG), 'o Gigante foi ao cemitério'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, DR], [0, MT]], mao: [[0, LB]] }); noGrim(f, HG); joga(f, LB, ou(alvoJ(1), vig('topo'))); ok(!cemit(f).includes(HG), 'deixei no topo'); igual(topo(f), HG);
});
prova("Dragon's Rage Channeler", 'criatura conjurada NÃO vigia; mágica do oponente também não; sem o Canalizador nada', () => {
  const e = cena({ campo: [[0, DR], [0, FO], [0, FO]], mao: [[0, GB]] }); const vistos: string[] = []; joga(e, GB, vig('cemiterio', vistos)); igual(vistos.length, 0, 'criatura: sem vigiar');
  const f = cena({ campo: [[0, DR], [0, MT]], mao: [A] }); noGrim(f, HG); f.por(1, MT); f.por(1, LB, { zona: 'mao' }); f.turno.ativo = 1; f.perg = null!; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB); const v2: string[] = []; resolveTudo(f, ou(alvoJ(1), vig('cemiterio', v2))); igual(v2.length, 0, 'mágica dele: não vigio');
});
prova("Dragon's Rage Channeler", 'vigiar com o delírio perto: o que vai ao cemitério conta (Raio, Urso, Floresta + a vigiada Sol Ring = quatro tipos)', () => {
  const e = cena({ campo: [[0, DR], [0, MT]], mao: [[0, LB]] }); noCemit(e, GB); noCemit(e, FO); noGrim(e, SR); joga(e, LB, ou(alvoJ(1), vig('cemiterio'))); ok(cemit(e).includes(SR)); igual(pt(e, objN(e, 0, DR)), [3, 3], 'artefato+criatura+terreno+instantânea = delírio');
});
prova("Dragon's Rage Channeler", 'delírio (4+ tipos de card no MEU cemitério): +2/+2, voar e ataca sempre que puder', () => {
  const e = cena({ campo: [[0, DR]] }); const o = objN(e, 0, DR); noCemit(e, GB); noCemit(e, LB); noCemit(e, FO); igual(pt(e, o), [1, 1], 'três tipos: sem delírio'); ok(!kw(e, o, 'voar'));
  noCemit(e, SR); igual(pt(e, o), [3, 3], 'quatro tipos'); ok(kw(e, o, 'voar'), 'voar');
});
prova("Dragon's Rage Channeler", 'um card com dois tipos conta os dois (Ornithopter artefato criatura + Raio + Floresta = 4)', () => {
  const e = cena({ campo: [[0, DR]] }); noCemit(e, 'Ornithopter'); noCemit(e, LB); igual(pt(e, objN(e, 0, DR)), [1, 1], 'três tipos'); noCemit(e, FO); igual(pt(e, objN(e, 0, DR)), [3, 3], 'quatro tipos');
});
prova("Dragon's Rage Channeler", 'só o MEU cemitério conta; e o delírio some quando um card sai (exilado)', () => {
  const e = cena({ campo: [[0, DR]] }); noCemit(e, GB, 1); noCemit(e, LB, 1); noCemit(e, FO, 1); noCemit(e, SR, 1); igual(pt(e, objN(e, 0, DR)), [1, 1], 'cemitério dele não conta');
  const f = cena({ campo: [[0, DR]] }); delirio(f); igual(pt(f, objN(f, 0, DR)), [3, 3]); M.mover(f, noJogo(f, SR).id, 'exilio'); f.perg = null!; M.avancar(f); igual(pt(f, objN(f, 0, DR)), [1, 1], 'perdeu o delírio');
});
prova("Dragon's Rage Channeler", 'com delírio é obrigado a atacar: declaro SÓ o Urso e o Canalizador ataca junto mesmo assim (3 voando + 2)', () => {
  const f = cena({ campo: [[0, DR], [0, GB]] }); delirio(f); objN(f, 0, DR).doente = false; objN(f, 0, GB).doente = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio); igual(vida(f, 1), 35, 'Urso 2 + Canalizador 3: ele atacou sem eu escolher');
  const e = cena({ campo: [[0, DR]] }); delirio(e); objN(e, 0, DR).doente = false; andaAte(e, 'principal2', semBloqueio); igual(vida(e, 1), 37, 'sozinho: o motor o declara sem eu escolher nada');
  const g = cena({ campo: [[0, DR]] }); g.por(0, GB, { zona: 'cemiterio' }); g.por(0, LB, { zona: 'cemiterio' }); g.por(0, FO, { zona: 'cemiterio' }); objN(g, 0, DR).doente = false; ate(g, 'atacar'); fecha(g, 'atacar'); andaAte(g, 'principal2', semBloqueio); igual(vida(g, 1), 40, 'sem delírio: nada o obriga e eu não ataquei');
});
prova("Dragon's Rage Channeler", 'delírio e voar: criatura sem voar do oponente (Hill Giant) não bloqueia', () => {
  const e = cena({ campo: [[0, DR], [1, HG]] }); delirio(e); objN(e, 0, DR).doente = false; let bloq = false;
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) bloq = true; return semBloqueio(p); }); ok(!bloq, 'não pôde bloquear'); igual(vida(e, 1), 37);
});

// ---------- Sword of Forge and Frontier ----------
const SF = 'Sword of Forge and Frontier';
const equipa = (e: any, n: string) => { M.avancar(e); ativa(e, SF); resolveTudo(e, alvoN(e, n)); };
prova('Sword of Forge and Frontier', '{3} artefato Equipamento; equipar {2}: +2/+2 e proteção contra vermelho e verde', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, SF], A] }), SF), '{3}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SF], A] }), SF), 'duas não');
  const e = cena({ campo: [[0, SF], [0, GB], ...terr(2, W)] }); ok(tipoDe(e, objN(e, 0, SF), 'Artifact') && subs(e, objN(e, 0, SF)).includes('Equipment')); equipa(e, GB); igual(pt(e, objN(e, 0, GB)), [4, 4], '+2/+2');
  igual(e.campo.filter((i: number) => e.objs[i].n === W && e.objs[i].virada).length, 2, 'equipar custou {2}');
  const f = cena({ campo: [[0, SF], [0, GB], [0, W]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SF), 'com {1} só não equipa');
});
prova('Sword of Forge and Frontier', 'proteção contra vermelho: o Raio do oponente não pode mirar a criatura equipada, mas mira a outra', () => {
  const e = cena({ campo: [[0, SF], [0, GB], [0, HG], ...terr(2, W)] }); equipa(e, GB); e.por(1, MT); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); ok(e.perg.tipo === 'alvo'); const ns = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); ok(ns.includes(HG), 'o Gigante é alvo'); ok(!ns.includes(GB), 'o Urso equipado não é: ' + ns);
});
prova('Sword of Forge and Frontier', 'proteção contra verde: criatura verde do oponente não pode bloqueá-la; uma incolor pode', () => {
  const e = cena({ campo: [[0, SF], [0, GB], ...terr(2, W), [1, GB]] }); equipa(e, GB); objN(e, 0, GB).doente = false; const verdeDele = objN(e, 1, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let podeVerde = false;
  andaAte(e, 'principal2', p => { if (p.tipo === 'bloquear') podeVerde = p.ops.some((o: any) => o.a === 'bloquear' && o.id === verdeDele.id); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); ok(!podeVerde, 'o Urso verde não bloqueia');
  const f = cena({ campo: [[0, SF], [0, GB], ...terr(2, W), [1, 'Ornithopter']] }); equipa(f, GB); objN(f, 0, GB).doente = false; const orn = objN(f, 1, 'Ornithopter'); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); let pode = false;
  andaAte(f, 'principal2', p => { if (p.tipo === 'bloquear') pode = p.ops.some((o: any) => o.a === 'bloquear' && o.id === orn.id); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); ok(pode, 'o Ornithopter incolor pode bloquear (controle)');
});
prova('Sword of Forge and Frontier', 'dano de combate a jogador: exilo as duas do topo e posso jogá-las neste turno, com uma terra adicional (duas Florestas)', () => {
  const e = cena({ campo: [[0, SF], [0, GB], ...terr(2, W)] }); equipa(e, GB); objN(e, 0, GB).doente = false; noGrim(e, FO); noGrim(e, FO); const g0 = grim(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); igual(vida(e, 1), 36, '4 de dano'); igual(grim(e), g0 - 2, 'duas cartas saíram do grimório'); igual(naZona(e, 0, 'exilio').filter(n => n === FO).length, 2, 'duas Florestas exiladas');
  if (e.perg && e.perg.tipo !== 'acao') resolveTudo(e); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); igual(conta(e, FO), 2, 'joguei as duas terras (uma é a adicional)');
});
prova('Sword of Forge and Frontier', 'posso jogar as exiladas também como mágicas (Hill Giant com mana); só neste turno: a não jogada fica exilada', () => {
  const e = cena({ campo: [[0, SF], [0, GB], ...terr(2, W), ...terr(4, MT)] }); equipa(e, GB); objN(e, 0, GB).doente = false; noGrim(e, HG); noGrim(e, LB);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); if (!e.perg) M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG), 'posso conjurar o Gigante exilado'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'e o Raio');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG); resolveTudo(e); ok(noCampo(e, 0).includes(HG), 'Gigante entrou'); ok(naZona(e, 0, 'exilio').includes(LB), 'o Raio não jogado fica exilado');
});
prova('Sword of Forge and Frontier', 'sem dano ao jogador não dispara: bloqueada por incolor (Ornithopter) ou o dano vai ao bloqueador', () => {
  const e = cena({ campo: [[0, SF], [0, GB], ...terr(2, W), [1, 'Ornithopter']] }); equipa(e, GB); objN(e, 0, GB).doente = false; const g0 = grim(e); const orn = objN(e, 1, 'Ornithopter');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === orn.id) : -1);
  igual(grim(e), g0, 'grimório intacto'); igual(vida(e, 1), 40);
});
prova('Sword of Forge and Frontier', 'mudar de portador: a segunda criatura recebe o bônus e a primeira o perde', () => {
  const e = cena({ campo: [[0, SF], [0, GB], [0, HG], ...terr(4, W)] }); equipa(e, GB); igual(pt(e, objN(e, 0, GB)), [4, 4]); equipa(e, HG); igual(pt(e, objN(e, 0, HG)), [5, 5]); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso perdeu o bônus');
});

// ---------- Bitterthorn, Nissa's Animus ----------
const BT = "Bitterthorn, Nissa's Animus";
prova("Bitterthorn, Nissa's Animus", '{3} lendária artefato Equipamento; vive como arma: entra com um Germe 0/0 preto Phyrexiano anexado (1/1)', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, BT], A] }), BT), '{3}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, BT], A] }), BT), 'duas não');
  const e = cena({ campo: terr(3, W), mao: [[0, BT]] }); jogaPre(e, BT); const f = fichas(e); igual(f.length, 1, 'um Germe'); const g = f[0]; ok(g.n.includes('Germ'), 'Germe'); ok(subs(e, g).includes('Phyrexian') && subs(e, g).includes('Germ'), 'Phyrexian Germ'); ok(/B/.test(String(M.dadoDe(e, g).cores)), 'preto'); igual(pt(e, g), [1, 1], '0/0 +1/+1');
  ok(M.dadoDe(e, objN(e, 0, BT)).super?.includes('Legendary') && subs(e, objN(e, 0, BT)).includes('Equipment'));
});
prova("Bitterthorn, Nissa's Animus", 'o Germe tem enjoo de invocação (não ataca neste turno)', () => {
  const e = cena({ campo: [...terr(3, W), [0, GB]], mao: [[0, BT]] }); objN(e, 0, GB).doente = false; jogaPre(e, BT); const g = fichas(e)[0]; ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === objN(e, 0, GB).id), 'o Urso ataca'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === g.id), 'o Germe não ataca');
});
const jogaPre = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const equipaBT = (e: any, n: string) => { M.avancar(e); ativa(e, BT); resolveTudo(e, alvoN(e, n)); };
prova("Bitterthorn, Nissa's Animus", 'equipar {3}: +1/+1; ao atacar posso buscar um terreno básico e pô-lo virado; embaralha', () => {
  const e = cena({ campo: [[0, BT], [0, GB], ...terr(3, W)] }); e.por(0, FO, { zona: 'grimorio' }); equipaBT(e, GB); igual(pt(e, objN(e, 0, GB)), [3, 3]); objN(e, 0, GB).doente = false; const t0 = noCampo(e, 0).filter(n => n === FO).length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, pega(e, FO), semBloqueio)); igual(conta(e, FO), t0 + 1, 'Floresta nova'); ok(virada(e, FO), 'virada'); igual(vida(e, 1), 37, '3 de dano');
});
prova("Bitterthorn, Nissa's Animus", '"pode": recuso a busca e nada entra; só ataque da criatura EQUIPADA dispara', () => {
  const e = cena({ campo: [[0, BT], [0, GB], ...terr(3, W)] }); e.por(0, FO, { zona: 'grimorio' }); equipaBT(e, GB); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(nao, semBloqueio)); igual(conta(e, FO), 0, 'recusei');
  const f = cena({ campo: [[0, BT], [0, GB], [0, HG], ...terr(3, W)] }); f.por(0, FO, { zona: 'grimorio' }); equipaBT(f, GB); objN(f, 0, HG).doente = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(sim, pega(f, FO), semBloqueio)); igual(conta(f, FO), 0, 'o Gigante sem equipamento não dispara');
});
prova("Bitterthorn, Nissa's Animus", 'só básicos: terreno não básico no grimório não é achado', () => {
  const e = cena({ campo: [[0, BT], [0, GB], ...terr(3, W)] }); e.por(0, 'Hallowed Fountain', { zona: 'grimorio' }); equipaBT(e, GB); objN(e, 0, GB).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, pega(e, 'Hallowed Fountain'), semBloqueio)); ok(!noCampo(e, 0).includes('Hallowed Fountain'), 'não básico não é achado'); ok(noCampo(e, 0).filter(n => n === W).length === 4, 'só um Wastes (básico) entrou no lugar');
});
prova("Bitterthorn, Nissa's Animus", 'mover o equipamento para outra criatura deixa o Germe 0/0, que morre', () => {
  const e = cena({ campo: terr(3, W).concat([[0, GB]] as any, terr(3, W)), mao: [[0, BT]] }); jogaPre(e, BT); ok(fichas(e).length === 1); M.avancar(e); ativa(e, BT); resolveTudo(e, alvoN(e, GB)); e.perg = null!; M.avancar(e); igual(fichas(e).length, 0, 'o Germe morreu'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});

// ---------- Summon: Titan ----------
const ST = 'Summon: Titan';
const stCena = (extra: any[] = [], cemitLands = 0) => { const e = cena({ campo: [[0, FO], [0, FO], ...terr(3, W), ...extra], mao: [[0, ST]] }); for (let i = 0; i < cemitLands; i++) noCemit(e, FO); return e; };
prova('Summon: Titan', '{3}{G}{G} encantamento criatura Saga Gigante, poder 7, alcance e atropelar', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, FO], ...terr(3, W)], mao: [[0, ST], A] }), ST), '{3}{G}{G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(4, W)], mao: [[0, ST], A] }), ST), 'um verde só não');
  const e = cena({ campo: [[0, ST]] }); const o = objN(e, 0, ST); ok(tipoDe(e, o, 'Enchantment') && tipoDe(e, o, 'Creature') && subs(e, o).includes('Saga') && subs(e, o).includes('Giant')); igual(M.poder(e, o), 7); ok(kw(e, o, 'alcance') && kw(e, o, 'atropelar'));
});
prova('Summon: Titan', 'capítulo I (ao entrar): moo cinco cartas do meu grimório', () => {
  const e = stCena(); const g0 = grim(e), c0 = cemit(e).length; jogaPre(e, ST); ok(noCampo(e, 0).includes(ST)); igual(grim(e), g0 - 5, 'cinco saíram'); igual(cemit(e).length, c0 + 5, 'cinco no cemitério'); igual(grim(e, 1), 30, 'o do oponente não');
});
prova('Summon: Titan', 'capítulo II (próximo turno, depois da compra): TODOS os terrenos do meu cemitério voltam ao campo VIRADOS', () => {
  const e = stCena(); noCemit(e, FO); noCemit(e, LB); jogaPre(e, ST); const antes = e.campo.filter((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land')).length; const nl = cemit(e).filter(n => n === W || n === FO).length; ok(nl >= 6, 'tem terrenos no cemitério: ' + nl);
  proximoMeu(e, semAtq); M.avancar(e); resolveTudo(e, semAtq); const depois = e.campo.filter((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land')); igual(depois.length, antes + nl, 'voltaram todos'); ok(!cemit(e).includes(FO) && !cemit(e).includes(W), 'nenhum terreno sobrou no cemitério'); ok(cemit(e).includes(LB), 'o Raio fica');
  const novos = depois.filter((i: number) => e.objs[i].virada).length; ok(novos === nl, 'exatamente os que voltaram: ' + novos + ' de ' + nl); ok(depois.filter((i: number) => !e.objs[i].virada).length === antes, 'os antigos continuam desvirados'); ok(noCampo(e, 0).includes(ST), 'ainda em campo (capítulo II)');
});
const tit3 = (e: any) => { jogaPre(e, ST); proximoMeu(e, semAtq); M.avancar(e); resolveTudo(e, semAtq); proximoMeu(e, ou(alvoN(e, GB, 0), semAtq)); if (!e.perg) M.avancar(e); resolveTudo(e, ou(alvoN(e, GB, 0), semAtq)); };
const nTerr = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land')).length;
prova('Summon: Titan', 'capítulo III: outra criatura minha ganha atropelar e +X/+X (X = meus terrenos); depois a Saga é sacrificada', () => {
  const e = stCena([[0, GB]]); tit3(e); const x = nTerr(e); ok(x >= 5, 'terrenos: ' + x); igual(pt(e, objN(e, 0, GB)), [2 + x, 2 + x], '+X/+X'); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar'); ok(!noCampo(e, 0).includes(ST) && cemit(e).includes(ST), 'Saga sacrificada depois do III');
});
prova('Summon: Titan', 'o bônus do capítulo III dura só até o fim do turno', () => {
  const e = stCena([[0, GB]]); tit3(e); ok(M.poder(e, objN(e, 0, GB)) > 2, 'com bônus'); andaAte(e, 'manutencao', semAtq); andaAte(e, 'manutencao', semAtq); igual(pt(e, objN(e, 0, GB)), [2, 2], 'voltou ao normal'); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
});
prova('Summon: Titan', 'capítulo III só mira OUTRA criatura minha: sem outra, nada acontece (e ela não mira a si mesma); criatura do oponente não é alvo', () => {
  const e = stCena([[1, GB]]); jogaPre(e, ST); proximoMeu(e, semAtq); M.avancar(e); resolveTudo(e, semAtq); const alvos: string[] = []; proximoMeu(e, p => { if (p.tipo === 'alvo') alvos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return semAtq(p); }); if (!e.perg) M.avancar(e); resolveTudo(e, p => { if (p.tipo === 'alvo') alvos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return semAtq(p); });
  igual(alvos.length, 0, 'nenhum alvo oferecido: ' + alvos); igual(pt(e, objN(e, 1, GB)), [2, 2], 'o Urso dele intacto'); ok(!noCampo(e, 0).includes(ST), 'a Saga ainda é sacrificada depois do III');
});
