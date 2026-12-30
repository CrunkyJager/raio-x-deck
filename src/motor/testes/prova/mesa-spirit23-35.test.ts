// src/motor/testes/prova/mesa-spirit23-35.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Parapet Thrasher … Mishra's Factory). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const GB = 'Grizzly Bears', LB = 'Lightning Bolt';
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: any[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const ataco = (e: any, n: string, f = (_p: any) => -1, alvo: any = { jog: 1 }) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n), alvo); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio, f)); };

// ── Parapet Thrasher ──
const PT = 'Parapet Thrasher';
prova(PT, 'Flying; dragão causa dano de combate a um oponente: modo "destroy target artifact that opponent controls" (o Sol Ring dele vai; o do outro fica)', () => {
  const e = cena({ jogs: 3, campo: [[0, PT], [1, 'Sol Ring'], [2, 'Sol Ring']] });
  ok(M.temKw(e, objN(e, 0, PT), 'voar'), 'voa');
  ataco(e, PT, ou(modo(0), miraObj(e, 'Sol Ring', 1)));
  igual(vida(e, 1), 36, '4 de combate'); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'artefato do ferido destruído');
  ok(noCampo(e, 2).includes('Sol Ring'), 'o do outro oponente fica');
});
prova(PT, 'modo "deals 4 damage to each other opponent": o ferido não leva, os outros levam 4', () => {
  const e = cena({ jogs: 3, campo: [[0, PT]] });
  ataco(e, PT, modo(1));
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 36, 36]);
});
prova(PT, 'modo "exile the top card of your library. You may play it this turn": o Bolt do topo vai ao exílio e é conjurado no mesmo turno', () => {
  const e = cena({ campo: [[0, PT], [0, 'Mountain']] }); const topo = e.por(0, LB, { zona: 'grimorio' }); const gr = e.jogs[0].zonas.grimorio; gr.splice(gr.indexOf(topo.id), 1); gr.push(topo.id);
  ataco(e, PT, modo(2)); ok(naZona(e, 0, 'exilio').includes(LB), 'exilado: a permissão dura até o fim do turno'); e.perg = null; conjura(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(LB) && !naZona(e, 0, 'mao').includes(LB), 'o Bolt saiu do exílio conjurado (não veio para a mão)'); igual(vida(e, 1), 33, '4 do combate + 3 do Bolt jogado do exílio');
});
import { escolherModos } from '../../pilha/modos';
prova(PT, 'choose one that hasn\'t been chosen this turn: no segundo disparo do turno só sobram os outros; no outro turno volta tudo', () => {
  const e = cena({ campo: [[0, PT]] }); const o = objN(e, 0, PT);
  const g = M.dadoDe(e, o).gat[0], f = g.fx[0];
  const pede = (pega: number) => { let vistos: number[] = []; escolherModos(e, 0, g as any, f, ((_j: number, _t: string, ops: any[]) => { vistos = ops.map((x: any) => x.m); return ops.find((x: any) => x.m === pega) || ops[0]; }) as any, o.id); return vistos; };
  igual(pede(1), [1, 2], 'fora do combate o modo 0 não tem artefato do oponente ferido'); igual(pede(2), [2], 'sem o 1');
  e.turno.n += 1; igual(pede(2), [1, 2], 'turno novo zera');
});
prova(PT, 'controle: dano de combate de criatura que não é Dragão não dispara', () => {
  const e = cena({ campo: [[0, PT], [0, GB]] }); let pediu = false;
  ataco(e, GB, (p: any) => { if (p.tipo === 'modo') pediu = true; return -1; });
  igual(vida(e, 1), 38); ok(!pediu, 'sem modo');
});

// ── Pippin, Guard of the Citadel ──
const PG = 'Pippin, Guard of the Citadel';
prova(PG, 'Vigilance, ward {1}', () => {
  const e = cena({ campo: [[0, PG]] }); const p = objN(e, 0, PG);
  ok(M.temKw(e, p, 'vigilancia'), 'vigilância'); ok(M.temKw(e, p, 'resguardo'), 'ward');
});
prova(PG, '{T}: another target creature you control … card type of your choice: vira o Pippin, mira o Urso e pergunta o tipo de carta', () => {
  const e = cena({ campo: [[0, PG], [0, GB]] }); let tipos: string[] = [];
  ativar(e, PG, 0, ou(miraObj(e, GB, 0), (p: any) => { const k = p.ops.findIndex((o: any) => o.a === 'tipoCarta'); if (k >= 0) { tipos = p.ops.map((o: any) => o.v); return p.ops.findIndex((o: any) => o.v === 'Instant'); } return -1; }));
  ok(objN(e, 0, PG).virada, 'Pippin virou'); ok(['Artifact', 'Creature', 'Enchantment', 'Instant', 'Sorcery'].every(t => tipos.includes(t)), 'tipos de carta: ' + tipos);
});
prova(PG, 'controle: o alvo é "another" criatura sua (o próprio Pippin e a do oponente não servem)', () => {
  const e = cena({ campo: [[0, PG], [0, GB], [1, GB]] });
  const ids = M.alvosPossiveis(e, M.carta(PG).atv[0].alvos[0], { voce: 0, este: objN(e, 0, PG).id }).map((x: any) => x.o);
  igual(ids, [objN(e, 0, GB).id]);
});

// ── Gemstone Mine ──
const GM = 'Gemstone Mine';
const manaDe = (e: any, n: string) => { M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === n); };
prova(GM, 'enters with three mining counters; {T}, remove one: add one mana of any color; sem marcadores, sacrifica', () => {
  const e = cena({ campo: [], mao: [[0, GM]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === GM);
  const g = objN(e, 0, GM); igual((g.marc as any).mining, 3, 'três marcadores');
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === g.id).flatMap((x: any) => x.pacotes);
  ok(['W', 'U', 'B', 'R', 'G'].every(c => ps.some((p: any) => p[c] === 1)), 'qualquer cor: ' + JSON.stringify(ps));
  for (let k = 2; k >= 0; k--) {
    g.virada = false; const b = e.por(0, LB, { zona: 'mao' }); conjura(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
    ok(b.zona === 'cemiterio', 'o Bolt foi pago pela Mina'); if (k > 0) igual((objN(e, 0, GM).marc as any).mining, k, 'tirou um');
  }
  igual(vida(e, 1), 31, 'três Bolts'); ok(!noCampo(e, 0).includes(GM) && naZona(e, 0, 'cemiterio').includes(GM), 'sem marcadores: sacrificada');
});

// ── Scytheclaw Raptor ──
const SR = 'Scytheclaw Raptor';
prova(SR, 'Whenever a player casts a spell, if it\'s not their turn, deals 4 damage to them: o oponente conjura Bolt no meu turno e leva 4', () => {
  const e = cena({ campo: [[0, SR], [1, 'Mountain']], mao: [[1, LB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'passar');   // passo a prioridade: o oponente responde no meu turno
  for (let g = 0; g < 40 && naZona(e, 1, 'mao').includes(LB); g++) { const p = e.perg; if (!p) { M.avancar(e); continue; }
    const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  ok(naZona(e, 1, 'cemiterio').includes(LB), 'Bolt conjurado'); igual(vida(e, 1), 36, 'ele leva 4');
});
prova(SR, 'controle: eu conjuro no meu turno (sem dano); ele conjura no turno dele (sem dano); eu conjuro no turno dele (levo 4)', () => {
  const e = cena({ campo: [[0, SR], [0, 'Mountain']], mao: [[0, LB]] }); conjura(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([vida(e, 0), vida(e, 1)], [40, 37], 'só o Bolt');
  const f = cena({ campo: [[0, SR], [1, 'Mountain']], mao: [[1, LB]] }); f.turno.ativo = 1; conjura(f, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  igual([vida(f, 0), vida(f, 1)], [37, 40], 'no turno dele, sem dano');
  const g = cena({ campo: [[0, SR], [0, 'Mountain']], mao: [[0, LB]] }); g.turno.ativo = 1; M.avancar(g);
  for (let k = 0; k < 40 && naZona(g, 0, 'mao').includes(LB); k++) { const p = g.perg; if (!p) { M.avancar(g); continue; }
    const i = p.ops.findIndex((o: any) => o.a === 'conjurar' && g.objs[o.id].n === LB); M.responder(g, i >= 0 ? i : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(g, p)); }
  resolveTudo(g, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([vida(g, 0), vida(g, 1)], [36, 37], 'conjurei fora do meu turno: o meu Raptor me fere');
});

// ── Lulu, Stern Guardian ──
const LU = 'Lulu, Stern Guardian';
prova(LU, 'Whenever an opponent attacks you, put a stun counter on target creature attacking you', () => {
  const e = cena({ campo: [[0, LU], [1, GB]] }); e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, GB), { jog: 0 }); fecha(e, 'atacar');
  andaAte(e, 'bloqueadores', miraObj(e, GB, 1));
  igual((objN(e, 1, GB).marc as any).stun, 1, 'marcador de atordoamento');
});
prova(LU, 'controle: eu atacar não dispara', () => {
  const e = cena({ campo: [[0, LU], [0, GB]] }); ataco(e, GB);
  ok(!(objN(e, 0, GB).marc as any).stun, 'sem stun');
});
prova(LU, '{3}{U}: Proliferate (o +1/+1 do Urso vira 2)', () => {
  const e = cena({ campo: [[0, LU], [0, GB], ...terrenos(4, 0, 'Island')] }); (objN(e, 0, GB).marc as any)['+1/+1'] = 1;
  ativar(e, LU, 0, (p: any) => p.tipo === 'escolherVarios' || p.tipo === 'proliferar' ? -1 : -1);
  igual((objN(e, 0, GB).marc as any)['+1/+1'], 2); igual(pt(e, objN(e, 0, GB)), [4, 4]);
});

// ── Tanglepool Bridge ──
const TB = 'Tanglepool Bridge';
prova(TB, 'enters tapped; indestructible; {T}: Add {G} or {U}; é artefato terreno', () => {
  const e = cena({ campo: [], mao: [[0, TB]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === TB);
  const t = objN(e, 0, TB); ok(t.virada, 'entra virada'); ok(M.temTipo(e, t, 'Artifact') && M.temTipo(e, t, 'Land'), 'artefato terreno');
  ok(M.temKw(e, t, 'indestrutivel'), 'indestrutível'); t.virada = false;
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === t.id).flatMap((x: any) => x.pacotes);
  ok(ps.some((p: any) => p.G === 1) && ps.some((p: any) => p.U === 1) && !ps.some((p: any) => p.R), 'G ou U: ' + JSON.stringify(ps));
  M.executar(e, { op: 'destruir', em: 'este' } as any, { voce: 1, este: t.id, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  ok(noCampo(e, 0).includes(TB), 'destruir não tira');
});

// ── Mjölnir, Storm Hammer ──
const MJ = 'Mjölnir, Storm Hammer', LEG = 'Zetalpa, Primal Dawn';
prova(MJ, 'When Mjölnir enters, attach it to target legendary creature you control (o Urso não serve)', () => {
  const e = cena({ campo: [[0, LEG], [0, GB], ...terrenos(4, 0, 'Wastes')], mao: [[0, MJ]] });
  const ids = M.alvosPossiveis(e, M.carta(MJ).gat[0].alvos[0], { voce: 0, este: 0 }).map((x: any) => x.o);
  igual(ids, [objN(e, 0, LEG).id], 'só a lendária');
  conjura(e, MJ, miraObj(e, LEG, 0)); igual((objN(e, 0, MJ).anexo as any)?.id, objN(e, 0, LEG).id, 'presa na Zetalpa');
});
prova(MJ, 'equipped creature attacks: tap target creature defending player controls + stun; then damage to each opponent = tapped creatures that opponent controls', () => {
  const e = cena({ jogs: 3, campo: [[0, LEG], [0, MJ], [1, GB], [1, GB, { virada: true }], [1, 'Llanowar Elves'], [2, GB, { virada: true }], [2, 'Llanowar Elves']] });
  { const l = objN(e, 0, LEG); (objN(e, 0, MJ) as any).anexo = { id: l.id, ts: l.ts }; }
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, LEG)); fecha(e, 'atacar');
  andaAte(e, 'principal2', miraObj(e, 'Llanowar Elves', 1));
  const el = objN(e, 1, 'Llanowar Elves'); ok(el.virada, 'virou o Elfo'); igual((el.marc as any).stun, 1, 'stun');
  igual([vida(e, 1), vida(e, 2)], [38 - 8, 39], 'jogador 1: o Urso já virado + o Elfo que o Mjölnir virou (e 8 do golpe duplo da Zetalpa); jogador 2: 1 virada');
});
prova(MJ, 'controle: Equip {4}; a criatura de outro jogador que não é o defensor não é alvo', () => {
  const e = cena({ jogs: 3, campo: [[0, LEG], [0, MJ], [1, GB], [2, 'Llanowar Elves']] });
  ok(JSON.stringify(M.atvDe(e, objN(e, 0, MJ))).includes('"g":4'), 'equipar {4}');
  { const l = objN(e, 0, LEG); (objN(e, 0, MJ) as any).anexo = { id: l.id, ts: l.ts }; } const vistos: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, LEG)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') p.ops.forEach((o: any) => o.o !== undefined && vistos.push(e.objs[o.o].n + e.objs[o.o].ctrl)); return -1; });
  ok(objN(e, 1, GB).virada, 'virou a do jogador atacado (alvo único)'); ok(!objN(e, 2, 'Llanowar Elves').virada, 'a do outro oponente fica ');
  ok(vistos.every(v => v.endsWith('1')), 'nenhuma opção de alvo do outro oponente: ' + vistos);
});

// ── Command Bridge ──
const CB = 'Command Bridge';
const jogaTerra = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova(CB, 'enters tapped; sacrifice it unless you tap an untapped permanent you control (viro o Urso e fica); {T}: any color', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, CB]] });
  jogaTerra(e, CB, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1);
  ok(noCampo(e, 0).includes(CB), 'ficou'); ok(objN(e, 0, CB).virada, 'entrou virada'); ok(objN(e, 0, GB).virada, 'virei o Urso');
  const c = objN(e, 0, CB); c.virada = false;
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === c.id).flatMap((x: any) => x.pacotes);
  ok(['W', 'U', 'B', 'R', 'G'].every(k => ps.some((p: any) => p[k] === 1)), 'qualquer cor');
});
prova(CB, 'controle: sem outra permanente desvirada (ou recusando) é sacrificada', () => {
  const e = cena({ campo: [[0, GB, { virada: true }]], mao: [[0, CB]] }); jogaTerra(e, CB);
  ok(!noCampo(e, 0).includes(CB) && naZona(e, 0, 'cemiterio').includes(CB), 'sacrificada');
  const f = cena({ campo: [[0, GB]], mao: [[0, CB]] }); jogaTerra(f, CB, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1);
  ok(naZona(f, 0, 'cemiterio').includes(CB), 'recusei: sacrificada'); ok(!objN(f, 0, GB).virada, 'o Urso não virou');
});

// ── Take the Bait ──
const TK = 'Take the Bait';
const comAtaqueDele = (campo: any[]) => {
  const e = cena({ campo: [...campo, [0, 'Plains'], [0, 'Mountain'], ...terrenos(2, 0, 'Wastes')], mao: [[0, TK]] });
  e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, GB), { jog: 0 }); fecha(e, 'atacar'); return e;
};
prova(TK, 'só em combate no turno de oponente: previne o dano de combate em mim, desvira e incita os atacantes, combate adicional', () => {
  const e = comAtaqueDele([[1, GB]]); const resolveu = (x: any) => naZona(x, 0, 'cemiterio').includes(TK);
  for (let g = 0; g < 60 && !resolveu(e); g++) { const p = e.perg; if (!p) { M.avancar(e, resolveu); continue; }
    const k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TK); M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), resolveu); }
  const u = objN(e, 1, GB);
  ok(naZona(e, 0, 'cemiterio').includes(TK), 'resolveu'); ok(!u.virada, 'desvirou o atacante'); igual(e.turno.ativo, 1, 'no turno dele');
  ok((e.efTemp || []).some((t: any) => t.ids?.some((x: any) => x.id === u.id) && t.est?.some((s: any) => s.modo === 'incitado')), 'incitado');
  let combates = 0, antes = ''; const olha = (x: any) => { if (x.turno.passo === 'fimCombate' && antes !== 'fimCombate') combates++; antes = x.turno.passo; return x.turno.ativo !== 1; };
  for (let g = 0; g < 400 && !olha(e) && !e.fim; g++) { const p = e.perg; if (!p) { M.avancar(e, olha); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : semBloqueio(p) >= 0 ? semBloqueio(p) : M.agenteBasico()(e, p), olha); }
  igual(vida(e, 0), 40, 'dano de combate em mim prevenido no turno todo (dois combates, o incitado ataca de novo)'); igual(combates, 2, 'houve o combate adicional (dois passos de dano no turno dele)');
});
prova(TK, 'controle: não aparece para conjurar no meu turno nem fora do combate', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Mountain'], ...terrenos(2, 0, 'Wastes')], mao: [[0, TK]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar'), 'meu turno: não');
  const f = cena({ campo: [[1, GB], [0, 'Plains'], [0, 'Mountain'], ...terrenos(2, 0, 'Wastes')], mao: [[0, TK]] }); f.turno.ativo = 1; f.turno.passo = 'principal1';
  ok(!M.podeConjurar(f, 0, f.objs[f.jogs[0].zonas.mao[0]]), 'turno dele, fase principal: não');
});

// ── Mishra's Factory ──
const MF = "Mishra's Factory";
prova(MF, '{T}: Add {C}; parada não é criatura', () => {
  const e = cena({ campo: [[0, MF]] }); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, MF).id).flatMap((x: any) => x.pacotes);
  ok(ps.some((p: any) => p.C === 1), 'dá {C}'); ok(!M.temTipo(e, objN(e, 0, MF), 'Creature'), 'não é criatura');
});
prova(MF, '{1}: becomes a 2/2 Assembly-Worker artifact creature until end of turn, still a land', () => {
  const e = cena({ campo: [[0, MF], [0, 'Wastes']] }); ativar(e, MF, 1); const f = objN(e, 0, MF);
  ok(M.temTipo(e, f, 'Creature') && M.temTipo(e, f, 'Artifact') && M.temTipo(e, f, 'Land'), 'criatura artefato terreno');
  igual(pt(e, f), [2, 2]); ok((M.dadoDe(e, f).sub || []).includes('Assembly-Worker'), 'Assembly-Worker');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, MF), 'Creature'), 'passou o turno: não é mais criatura');
});
prova(MF, '{T}: target Assembly-Worker creature gets +1/+1 (uma Fábrica dá na outra animada; o Urso não é alvo)', () => {
  const e = cena({ campo: [[0, MF], [0, MF], [0, GB], ...terrenos(1, 0, 'Wastes')] });
  const [f1, f2] = e.campo.filter((i: number) => e.objs[i].n === MF).map((i: number) => e.objs[i]);
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === f2.id && o.k === 1); resolveTudo(e); f1.virada = false; f2.virada = false; e.perg = null;   // quem pagou o {1} pode ter sido uma Fábrica
  const ids = M.alvosPossiveis(e, M.carta(MF).atv[2].alvos[0], { voce: 0, este: f1.id }).map((x: any) => x.o);
  ok(ids.includes(f2.id) && !ids.includes(objN(e, 0, GB).id), 'só Assembly-Worker criatura');
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === f1.id && o.k === 2);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === f2.id) : -1);
  igual(pt(e, f2), [3, 3]); ok(f1.virada, 'f1 virou');
});
