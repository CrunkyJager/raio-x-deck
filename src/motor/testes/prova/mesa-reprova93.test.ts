// src/motor/testes/prova/mesa-reprova93.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas cartas consertadas (3 jogadores,
// gatilho de verdade no turno, alvo do oponente, fim do turno). Esperado: texto Oracle (cards-db.js), não o JSON.
import { prova, cena, M, ok, igual, resolveTudo, naZona, noCampo, conj, podeConjurar, objN, ativa, andaAte, ate, atacaCom, fecha, respE } from './ajuda';

const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const semBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const mais = (e: any, j: number, n: string) => (objN(e, j, n).marc as any)?.['+1/+1'] || 0;
/** do meu turno (principal1) até a minha manutenção seguinte, sem atacar; devolve o ativo de cada manutenção vista */
const ateMinhaManutencao = (e: any) => { const vistos: number[] = []; for (const p of ['final', 'manutencao', 'principal1', 'final', 'manutencao', 'principal1']) { andaAte(e, p, semAtaque); if (p === 'manutencao') vistos.push(e.turno.ativo); if (p === 'principal1' && vistos.length === 1) vistos.push(e.jogs[0].vida); } return vistos; };

// ───────── Basri, Devoted Paladin — "−1: Whenever a creature attacks this turn, put a +1/+1 counter on it." (3 jogadores)
const BD = 'Basri, Devoted Paladin', GB = 'Grizzly Bears', HG = 'Hill Giant';
prova(BD, '3 jogadores: −1 e atacar um oponente com o Urso e o outro com o Gigante — os dois ganham +1/+1 (qualquer criatura que ataca, qualquer alvo)', () => {
  const e: any = cena({ jogs: 3, campo: [[0, BD, { obj: { marc: { loyalty: 4 } } }], [0, GB], [0, HG]], mao: [[0, 'Ornithopter']] });
  e.perg = null; M.avancar(e); ativa(e, BD, 1); resolveTudo(e); igual((objN(e, 0, BD).marc as any).loyalty, 3);
  e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { jog: 1 }); atacaCom(e, objN(e, 0, HG), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq);
  igual([mais(e, 0, GB), mais(e, 0, HG)], [1, 1], 'cada um ganhou um só contador');
});
prova(BD, 'o −1 de um turno não vale para a criatura que entra e ataca no turno seguinte do oponente: nada de contador na criatura do oponente', () => {
  const e: any = cena({ campo: [[0, BD, { obj: { marc: { loyalty: 4 } } }], [1, GB, { doente: false }]] });
  e.perg = null; M.avancar(e); ativa(e, BD, 1); resolveTudo(e);
  for (const p of ['final', 'manutencao', 'principal1']) andaAte(e, p, semAtaque);
  igual(e.turno.ativo, 1, 'turno do oponente'); const u = objN(e, 1, GB); u.doente = false;
  ate(e, 'atacar'); atacaCom(e, u, { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq);
  igual(mais(e, 1, GB), 0, 'o "this turn" já acabou');
});

// ───────── Pick Your Poison — 3 jogadores nos modos encantamento e voar; o meu fica; voar por palavra-chave (Ornithopter é artefato E voa)
const PY = 'Pick Your Poison';
prova(PY, '3 jogadores, modo encantamento: cada um dos dois oponentes sacrifica um encantamento; o meu, os artefatos e as criaturas ficam', () => {
  const e: any = cena({ jogs: 3, campo: [[0, 'Forest'], [0, 'Propaganda'], [1, 'Propaganda'], [1, 'Sol Ring'], [2, 'Propaganda'], [2, HG]], mao: [[0, PY]] }); joga(e, PY, modo(1));
  igual([noCampo(e, 1).includes('Propaganda'), noCampo(e, 2).includes('Propaganda'), noCampo(e, 0).includes('Propaganda')], [false, false, true]);
  ok(noCampo(e, 1).includes('Sol Ring') && noCampo(e, 2).includes(HG), 'o resto fica');
});
prova(PY, '3 jogadores, modo voar: cada oponente sacrifica uma criatura com voar; sem voadora (só Hill Giant) o oponente não perde nada', () => {
  const e: any = cena({ jogs: 3, campo: [[0, 'Forest'], [1, 'Serra Angel'], [1, HG], [2, HG]], mao: [[0, PY]] }); joga(e, PY, modo(2));
  igual([noCampo(e, 1).includes('Serra Angel'), noCampo(e, 1).includes(HG), noCampo(e, 2).includes(HG)], [false, true, true]);
});
prova(PY, 'modo artefato: o Ornithopter (artefato com voar) conta como artefato; modo voar: conta como criatura com voar', () => {
  const e: any = cena({ campo: [[0, 'Forest'], [1, 'Ornithopter'], [1, HG]], mao: [[0, PY]] }); joga(e, PY, modo(0)); ok(!noCampo(e, 1).includes('Ornithopter') && noCampo(e, 1).includes(HG));
  const f: any = cena({ campo: [[0, 'Forest'], [1, 'Ornithopter'], [1, HG]], mao: [[0, PY]] }); joga(f, PY, modo(2)); ok(!noCampo(f, 1).includes('Ornithopter') && noCampo(f, 1).includes(HG));
});

// ───────── Leyline of Mutation — mágica da MÃO também paga {W}{U}{B}{R}{G}; só os cinco terrenos; com quatro não
const LM = 'Leyline of Mutation', SA = 'Serra Angel';
const cinco: any[] = [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Forest']];
prova(LM, 'Serra Angel ({3}{W}{W}) da mão: com a Leyline e os cinco terrenos conjura e vira os cinco; com quatro terrenos não; 3 jogadores: a Leyline do oponente não vale', () => {
  const e: any = cena({ campo: [[0, LM], ...cinco], mao: [[0, SA]] }); ok(podeConjurar(e, SA), 'cinco cores');
  e.perg = null; M.avancar(e); conj(e, SA); resolveTudo(e); ok(noCampo(e, 0).includes(SA));
  igual(cinco.map(([, n]) => objN(e, 0, n).virada).filter(Boolean).length, 5);
  ok(!podeConjurar(cena({ campo: [[0, LM], ...cinco.slice(0, 4)], mao: [[0, SA]] }), SA), 'sem a quinta cor');
  ok(!podeConjurar(cena({ jogs: 3, campo: [[2, LM], ...cinco], mao: [[0, SA]] }), SA), 'a do terceiro jogador não vale para mim');
});

// ───────── Thomil, the Destroyer — o gatilho de VERDADE na minha manutenção (não o fx solto): sem outra criatura, 7 de dano
const TH = 'Thomil, the Destroyer';
const lordDe = (e: any) => { const t = objN(e, 0, TH); t.marc.loyalty = 5; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); resolveTudo(e); };
prova(TH, 'Lord of the Pit sozinho: na MINHA manutenção levo 7 (40 → 33) e ele fica; na manutenção do oponente nada acontece', () => {
  const e: any = cena({ campo: [[0, TH]] }); lordDe(e); ok(noCampo(e, 0).includes('Lord of the Pit'));
  const v0 = e.jogs[0].vida; const vistos = ateMinhaManutencao(e); igual(vistos, [1, v0, 0], 'a manutenção dele não me custou nada; depois a minha');
  igual(e.jogs[0].vida, v0 - 7, 'só a minha manutenção causa dano'); ok(noCampo(e, 0).includes('Lord of the Pit'));
});
prova(TH, 'Lord of the Pit com um Urso: na minha manutenção sacrifica o Urso e não leva dano', () => {
  const e: any = cena({ campo: [[0, TH], [0, GB]] }); lordDe(e); const v0 = e.jogs[0].vida; ateMinhaManutencao(e);
  igual([e.jogs[0].vida, noCampo(e, 0).includes(GB), noCampo(e, 0).includes('Lord of the Pit')], [v0, false, true]);
});

// ───────── Teferi, Timeless Voyager — 3 jogadores: o −8 afeta só o oponente alvo; −3 põe no TOPO do grimório do dono
const TF = 'Teferi, Timeless Voyager';
const zona = (e: any, j: number, n: string) => (Object.values(e.objs).find((o: any) => o.n === n && o.ctrl === j) as any).zona;
prova(TF, '3 jogadores, −8: as criaturas do oponente alvo saem de fase; as do outro oponente e as minhas ficam; Teferi vai embora (lealdade 0)', () => {
  const e: any = cena({ jogs: 3, campo: [[0, TF], [0, GB], [1, HG], [2, 'Serra Angel']] }); e.perg = null; const t = objN(e, 0, TF); t.marc.loyalty = 8;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2);
  e.perg && e.perg.tipo === 'alvo' && respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); resolveTudo(e);
  igual([zona(e, 1, HG), zona(e, 2, 'Serra Angel'), zona(e, 0, GB)], ['faseado', 'campo', 'campo']);
  ok(!noCampo(e, 0).includes(TF), 'lealdade 0: Teferi sai');
});
prova(TF, '−3: a criatura alvo (do oponente) vai para o TOPO do grimório do dono; +1 compra', () => {
  const e: any = cena({ campo: [[0, TF], [1, HG]] }); e.perg = null; const t = objN(e, 0, TF); const m0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 0); resolveTudo(e); igual(e.jogs[0].zonas.mao.length, m0 + 1, '+1 compra');
  const f: any = cena({ campo: [[0, TF], [1, HG]] }); f.perg = null; const t2 = objN(f, 0, TF); const hg = objN(f, 1, HG);
  M.avancar(f); respE(f, (o: any) => o.a === 'ativar' && o.id === t2.id && o.k === 1);
  f.perg && f.perg.tipo === 'alvo' && respE(f, (o: any) => o.a === 'alvo' && o.o === hg.id); resolveTudo(f);
  const g = f.jogs[1].zonas.grimorio; igual([hg.zona, g[g.length - 1] === hg.id || g[0] === hg.id], ['grimorio', true], 'no grimório do dono');
});

// ───────── Invasion of Pyrulea — "When this Siege enters, scry 3, then reveal the top card of your library. If it's a land or double-faced card, draw a card." (entrando de verdade)
const IP = 'Invasion of Pyrulea';
const topo = (e: any, n: string) => { const o = e.por(0, n, { zona: 'grimorio' }); const g = e.jogs[0].zonas.grimorio; g.splice(g.indexOf(o.id), 1); g.push(o.id); return o; };
const entra = (carta: string) => { const e: any = cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [[0, IP]] }); topo(e, carta); const m0 = e.jogs[0].zonas.mao.length; joga(e, IP, (p: any) => p.tipo === 'videncia' || p.tipo === 'scry' ? -1 : -1); return e.jogs[0].zonas.mao.length - m0; };
prova(IP, 'conjurada da mão ({G}{U}): com terreno no topo compra; com carta comum no topo não compra (a mágica sai da mão: −1)', () => {
  const ter = entra('Forest'), com = entra('Grizzly Bears');
  ok(ter === com + 1, `terreno compra, criatura comum não (terreno ${ter}, comum ${com})`);
});

// ───────── Invasion of Kylem — "Whenever this token and at least one other creature token attack" (ficha de OUTRA origem conta; sozinha/com não-ficha não)
const IK = 'Invasion of Kylem';
const roda = (e: any, fxs: any[], este: number) => { for (const fx of fxs) M.executar(e, fx, { voce: 0, este, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, (_j: any, _t: any, ops: any[]) => ops[0]); e.perg = null; };
const guerreiros = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && M.temTipo(e, o, 'Creature') && o.n !== GB);
prova(IK, 'um Guerreiro ataca com uma ficha de OUTRA fonte (Soldado 1/1): ganha +1/+1; o outro Guerreiro que ficou em casa não ganha nada', () => {
  const e: any = cena({}); e.perg = null; roda(e, (M.carta(IK) as any).faces[0].fx, 0); const [a, b] = guerreiros(e); a.doente = false; b.doente = false;
  M.criarFichas(e, 0, { tipos: ['Creature'], sub: ['Soldier'], cores: 'W', pt: [1, 1] }, 1); const s = e.objs[e.campo[e.campo.length - 1]]; s.doente = false;
  ate(e, 'atacar'); atacaCom(e, a); atacaCom(e, s); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq);
  igual([a.marc['+1/+1'] || 0, b.marc['+1/+1'] || 0, s.marc['+1/+1'] || 0], [1, 0, 0], 'só o Guerreiro que atacou com outra ficha');
});
prova(IK, 'um Guerreiro ataca SOZINHO (o outro fica em casa): sem contador', () => {
  const e: any = cena({}); e.perg = null; roda(e, (M.carta(IK) as any).faces[0].fx, 0); const [a, b] = guerreiros(e); a.doente = false; b.doente = false;
  ate(e, 'atacar'); atacaCom(e, a); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq); igual([a.marc['+1/+1'] || 0, b.marc['+1/+1'] || 0], [0, 0]);
});

// ───────── Naked Singularity — "Cumulative upkeep {3}": gatilho de VERDADE só na MINHA manutenção; 2ª manutenção custa {6}
const NS = 'Naked Singularity';
const paga = (p: any) => { const k = p.ops.findIndex((o: any) => o.a === 'pagar'); return k; };
const nao = (p: any) => p.ops.findIndex((o: any) => o.a === 'naoPagar');
prova(NS, 'na manutenção do OPONENTE nada acontece; na minha: marcador age + paga {3} com 3 terrenos e fica; 2ª manutenção ({6}) sem terrenos suficientes: sacrificada', () => {
  const e: any = cena({ campo: [[0, NS], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']] });
  for (const p of ['final', 'manutencao', 'principal1']) andaAte(e, p, paga);
  igual([e.turno.ativo, (objN(e, 0, NS).marc as any).age || 0], [1, 0], 'manutenção dele: sem marcador');
  for (const p of ['final', 'manutencao', 'principal1']) andaAte(e, p, paga);
  igual(e.turno.ativo, 0); ok(noCampo(e, 0).includes(NS), 'pagou {3}'); igual((objN(e, 0, NS).marc as any).age, 1, 'um marcador age');
  for (const p of ['final', 'manutencao', 'principal1', 'final', 'manutencao', 'principal1']) andaAte(e, p, paga);
  igual(e.turno.ativo, 0); ok(!noCampo(e, 0).includes(NS), '{6} com 3 terrenos: sacrificada');
});
prova(NS, 'recusar pagar a primeira manutenção sacrifica na hora (sem manter por 1 marcador)', () => {
  const e: any = cena({ campo: [[0, NS], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']] });
  for (const p of ['final', 'manutencao', 'principal1', 'final', 'manutencao', 'principal1']) andaAte(e, p, nao);
  ok(!noCampo(e, 0).includes(NS), 'sacrificada');
});
