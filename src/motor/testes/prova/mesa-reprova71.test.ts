// src/motor/testes/prova/mesa-reprova71.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas cartas consertadas (R71).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, terrenos, resolveTudo, andaAte, respE, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const URSO = 'Grizzly Bears';
const conjura = (e: any, n: string, f?: (p: any) => number) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

const meuProximoP1 = (e: any, f?: any) => { const n = e.turno.n; for (let g = 0; g < 6 && !(e.turno.n > n && e.turno.ativo === 0 && e.turno.passo === 'principal1'); g++) { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); } igual([e.turno.ativo, e.turno.passo], [0, 'principal1'], 'meu próximo turno'); };

// ── Okaun, Eye of Chaos: "at the beginning of combat ON YOUR TURN" ──
const OK = 'Okaun, Eye of Chaos';
prova(OK, 'no combate do OPONENTE não joga moeda nenhuma e fica 3/3', () => {
  for (let s = 1; s <= 8; s++) {
    const e = cena({ campo: [[0, OK]] }); e.rng = s * 7919; e.cfg.log = true; e.turno.ativo = 1;
    andaAte(e, 'inicioCombate'); if (!e.perg) M.avancar(e); resolveTudo(e);
    ok(!(e.log || []).some((x: string) => x.includes('cara ou coroa')), 'moeda jogada no turno do oponente (semente ' + s + ')');
    const o = objN(e, 0, OK); igual([M.poder(e, o), M.resistencia(e, o)], [3, 3]);
  }
});

// ── Party Thrasher: a jogada de verdade, só com convocar ──
const PT = 'Party Thrasher';
prova(PT, 'jogando de verdade: o gatilho exila o Shock do topo; conjurado do exílio só virando o Thrasher (convocar, vermelho paga {R}), sem terrenos', () => {
  const e = cena({ campo: [[0, PT]], mao: [[0, 'Forest']] }); e.jogs[0].zonas.grimorio = []; for (let i = 0; i < 6; i++) e.por(0, 'Shock', { zona: 'grimorio' });
  const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1; e.perg = null;
  meuProximoP1(e, sim); if (!e.perg) M.avancar(e); resolveTudo(e, sim); ok(naZona(e, 0, 'exilio').includes('Shock'), 'o gatilho exilou');
  M.avancar(e); const op = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Shock'); ok(op >= 0, 'oferece Shock do exílio: ' + JSON.stringify(e.perg.ops).slice(0, 300));
  const v1 = e.jogs[1].vida; M.responder(e, op); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(v1 - e.jogs[1].vida, 2, 'Shock causou 2'); ok(objN(e, 0, PT).virada, 'Thrasher virado para pagar');
});
prova(PT, 'criatura conjurada do exílio não ganha convocar; mágica não-criatura que vem da mão também não', () => {
  const e = cena({ campo: [[0, PT]], mao: [[0, 'Shock']] }); const gi = e.por(0, 'Hill Giant', { zona: 'exilio' });
  ok(!M.convoca(e, 0, gi), 'criatura no exílio'); ok(!M.convoca(e, 0, e.objs[e.jogs[0].zonas.mao[0]]), 'da mão');
});

// ── Likeness Looter: jogada real, X escolhe o alvo ──
const LL = 'Likeness Looter';
const looter = (terr: number) => {
  const e = cena({ campo: [[0, LL], ...terrenos(terr, 0, 'Island')] });
  const u = e.por(0, URSO, { zona: 'cemiterio' }), w = e.por(0, 'Colossal Dreadmaw', { zona: 'cemiterio' }), o = e.por(1, 'Hill Giant', { zona: 'cemiterio' });
  return { e, u, w, o };
};
prova(LL, 'ativando de verdade com X=2: só o Urso (vm 2) do meu cemitério é alvo; vira Urso 2/2 com voar', () => {
  const { e, u, w, o } = looter(2); const vistos: number[] = [];
  M.avancar(e);
  const ops = e.perg.ops.map((x: any, i: number) => [x, i]).filter(([x]: any) => x.a === 'ativar' && e.objs[x.id].n === LL);
  ok(ops.length >= 2, 'ativar oferecido: ' + JSON.stringify(e.perg.ops).slice(0, 200));
  M.responder(e, ops[1][1]);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { for (const x of p.ops) if (x.o !== undefined) vistos.push(x.o); return p.ops.findIndex((x: any) => x.o === u.id); } return p.tipo === 'x' || p.tipo === 'numero' ? p.ops.findIndex((x: any) => x.v === 2 || x.n === 2) : -1; });
  ok(!vistos.includes(w.id) && !vistos.includes(o.id), 'alvos oferecidos: ' + vistos.join());
  const l = objN(e, 0, LL); igual([M.dadoDe(e, l).n, M.poder(e, l), M.resistencia(e, l), M.temKw(e, l, 'voar')], [URSO, 2, 2, true]);
});
prova(LL, 'só o cemitério do OPONENTE tem criatura (Hill Giant vm 4): com X=4 nunca é alvo e o Looter segue sendo o que era', () => {
  const e = cena({ campo: [[0, LL], ...terrenos(4, 0, 'Island')] }); const g = e.por(1, 'Hill Giant', { zona: 'cemiterio' }); const vistos: number[] = [];
  M.avancar(e); const ops = e.perg.ops.map((x: any, i: number) => [x, i]).filter(([x]: any) => x.a === 'ativar' && e.objs[x.id].n === LL);
  if (ops.length >= 2) { M.responder(e, ops[1][1]); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') for (const x of p.ops) if (x.o !== undefined) vistos.push(x.o); return -1; }); }
  ok(!vistos.includes(g.id), 'cemitério do oponente foi oferecido como alvo');
  const l = objN(e, 0, LL); igual([M.dadoDe(e, l).n, M.poder(e, l)], [LL, 1], 'não virou o Hill Giant');
});

// ── Starfield Vocalist: a segunda habilidade e a conjuração posterior do exílio ──
const SV = 'Starfield Vocalist', EV = 'Elvish Visionary';
prova(SV, 'permanente que entra dispara habilidade de permanente MEU uma vez a mais: Elvish Visionary compra 2; sem Vocalist, 1', () => {
  for (const [com, esp] of [[false, 1], [true, 2]] as const) {
    const e = cena({ campo: [...(com ? [[0, SV]] : []), ...terrenos(2, 0, 'Forest')], mao: [[0, EV]] }); const m0 = e.jogs[0].zonas.mao.length;
    conjura(e, EV); igual(e.jogs[0].zonas.mao.length - (m0 - 1), esp, com ? 'com Vocalist' : 'controle sem Vocalist');
  }
});
prova(SV, 'a Visionary do OPONENTE entrando não dobra (a habilidade não é de permanente meu)', () => {
  const e = cena({ campo: [[0, SV], ...terrenos(2, 1, 'Forest')], mao: [[1, EV]] }); e.turno.ativo = 1; const m1 = e.jogs[1].zonas.mao.length;
  conjura(e, EV); igual(e.jogs[1].zonas.mao.length, m1 - 1 + 1);
});
prova(SV, 'depois de exilada pela dobra, pode ser conjurada do exílio no turno seguinte (custo cheio) e fica', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island')], mao: [[0, SV]] }); conjura(e, SV);
  andaAte(e, 'final'); andaAte(e, 'limpeza'); ok(naZona(e, 0, 'exilio').includes(SV), 'exilada');
  for (let i = 0; i < 2; i++) e.por(0, 'Island', { zona: 'campo' });
  meuProximoP1(e); M.avancar(e);
  const ops = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SV); ok(ops.length >= 1, 'oferece conjurar do exílio');
});

// ── Stuffy Doll: dano real ao boneco, 3 jogadores ──
const SD = 'Stuffy Doll';
prova(SD, 'dano de uma criatura do oponente: o Doll leva e causa o MESMO tanto só ao jogador escolhido (outro oponente)', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Hill Giant']], mao: [[0, SD]] }); for (let i = 0; i < 5; i++) e.por(0, 'Wastes', { zona: 'campo' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  const d = objN(e, 0, SD); igual(d.escolha, { jog: 2 }); const v = [0, 1, 2].map(j => e.jogs[j].vida);
  e.perg = null; M.evento(e, { ev: 'dano', fonte: objN(e, 1, 'Hill Giant').id, fctrl: 1, combate: true, q: 4, o: d.id }); M.avancar(e); resolveTudo(e);
  igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 4]); ok(noCampo(e, 0).includes(SD), 'indestrutível');
});
prova(SD, 'pode escolher a si mesmo: o dano volta para o dono', () => {
  const e = cena({ campo: [], mao: [[0, SD]] }); for (let i = 0; i < 5; i++) e.por(0, 'Wastes', { zona: 'campo' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 0) : -1);
  const d = objN(e, 0, SD); igual(d.escolha, { jog: 0 }); const v = e.jogs[0].vida;
  e.perg = null; M.evento(e, { ev: 'dano', fonte: -1, fctrl: 1, q: 2, o: d.id }); M.avancar(e); resolveTudo(e); igual(v - e.jogs[0].vida, 2);
});

// ── Summon: Fenrir: capítulo II ──
const FN = 'Summon: Fenrir';
const cap2 = (e: any) => { const F = objN(e, 0, FN); e.perg = null;
  M.executar(e, M.dadoDe(e, F).gat.find((g: any) => g.ev === 'capitulo' && g.n === 2).fx[0], { voce: 0, este: F.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); };
prova(FN, 'II: mágica NÃO criatura não gasta o "próxima"; a criatura seguinte ainda ganha o marcador', () => {
  const e = cena({ campo: [[0, FN], ...terrenos(4, 0, 'Forest')], mao: [[0, 'Sol Ring'], [0, URSO]] }); cap2(e);
  conjura(e, 'Sol Ring');
  conjura(e, URSO); const u = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === URSO); igual(mais1(u), 1);
});
prova(FN, 'II: expira no fim do turno — no turno seguinte a criatura entra sem marcador', () => {
  const e = cena({ campo: [[0, FN], ...terrenos(2, 0, 'Forest')], mao: [[0, URSO]] }); cap2(e); M.mover(e, objN(e, 0, FN).id, 'cemiterio'); // sem o Saga: o próximo capítulo II não refaz o efeito
  meuProximoP1(e);
  conjura(e, URSO); const u = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n === URSO); igual(mais1(u), 0);
});

// ── Shadrix Silverquill: modos 1º e 3º (sem o do meio) ──
const SX = 'Shadrix Silverquill';
prova(SX, '3 jogadores, modos 1º e 3º: o Inkling vai ao jogador do 1º alvo e o +1/+1 só às criaturas do jogador do 3º alvo (diferentes)', () => {
  const e = cena({ jogs: 3, campo: [[0, SX], [0, URSO], [1, URSO], [2, URSO]] }); const alvosVistos: number[][] = []; let i = 0, modos = 0;
  andaAte(e, 'atacantes', (p: any) => {
    if (p.tipo === 'modo') { const k = p.ops.findIndex((o: any) => (modos === 0 ? o.m === 0 : o.m === 2) && (modos++, true)); return k; }
    if (p.tipo === 'alvo') { alvosVistos.push(p.ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog)); const quero = i++ === 0 ? 1 : 2; return p.ops.findIndex((o: any) => o.jog === quero); }
    if (p.tipo === 'talvez' || p.tipo === 'sim') return p.ops.findIndex((o: any) => o.a === 'sim'); return -1; });
  igual(alvosVistos.length, 2, 'dois alvos: ' + JSON.stringify(alvosVistos));
  ok(!alvosVistos[1].includes(1), 'o 2º alvo não pode ser o 1º jogador: ' + JSON.stringify(alvosVistos));
  const ink = (j: number) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && o.n.startsWith('Inkling')).length;
  const c = (j: number) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && o.n === URSO).map(mais1);
  igual([ink(0), ink(1), ink(2)], [0, 1, 0], 'Inkling só ao jogador 1');
  igual([c(0), c(1), c(2)], [[0], [0], [1]], '+1/+1 só nas do jogador 2');
});

// ── Sphinx of the Second Sun: a fase inicial extra inclui manutenção e a etapa final vem depois ──
const SPX = 'Sphinx of the Second Sun';
prova(SPX, 'a fase extra roda UMA vez por turno (não reinicia em loop depois dela): +1 compra e o turno termina', () => {
  const e = cena({ campo: [[0, SPX]] }); e.jogs[0].zonas.grimorio = []; for (let k = 0; k < 10; k++) e.por(0, 'Forest', { zona: 'grimorio' });
  const n = e.turno.n, m0 = e.jogs[0].zonas.mao.length;
  for (let g = 0; e.turno.n === n && g < 600; g++) { if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  igual(e.turno.n, n + 1, 'o turno acabou'); igual(e.jogs[0].zonas.mao.length - m0, 1, 'uma compra extra, não duas');
});

// ── The Lord of Pain: qualquer jogador, 1ª mágica do turno dele ──
const LP = 'The Lord of Pain';
prova(LP, '3 jogadores, mágica do oponente 1: o alvo é outro (eu ou o oponente 2), nunca o conjurador; só a 1ª mágica dele no turno', () => {
  const e = cena({ jogs: 3, campo: [[0, LP], ...terrenos(4, 1, 'Forest')], mao: [[1, URSO], [1, URSO]] }); e.turno.ativo = 1; const vistos: number[][] = [];
  const f = (p: any) => { if (p.tipo === 'alvo') { vistos.push(p.ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog)); return p.ops.findIndex((o: any) => o.jog === 2); } return -1; };
  const conj1 = (n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
  const v = [0, 1, 2].map(j => e.jogs[j].vida); conj1(URSO);
  igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 2], 'o jogador 2 levou 2 (VM do Urso)'); igual(vistos.length, 1, 'um alvo');
  ok(vistos[0].includes(0) && vistos[0].includes(2) && !vistos[0].includes(1), 'alvos legais: ' + JSON.stringify(vistos));
  const v2 = [0, 1, 2].map(j => e.jogs[j].vida); conj1(URSO); igual([0, 1, 2].map(j => v2[j] - e.jogs[j].vida), [0, 0, 0], 'a 2ª mágica não dispara');
});

// ── Terastodon: X=0 alvos, ficha do oponente, ficha destruída ──
const TE = 'Terastodon';
prova(TE, 'zero alvos (até três): nada é destruído e nenhuma ficha aparece', () => {
  const e = cena({ campo: [[1, 'Sol Ring']], mao: [[0, TE]] }); for (let i = 0; i < 8; i++) e.por(0, 'Forest', { zona: 'campo' });
  conjura(e, TE, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto') : -1);
  igual(noCampo(e, 0).filter((n: string) => n !== 'Forest'), [TE], 'só o Terastodon'); ok(noCampo(e, 1).includes('Sol Ring'), 'Sol Ring ficou');
});
prova(TE, 'alvos meus e do oponente: destruídos os dois, uma ficha para CADA controlador (não duas para mim)', () => {
  const e = cena({ campo: [[1, 'Sol Ring']], mao: [[0, TE]] }); for (let i = 0; i < 8; i++) e.por(0, 'Forest', { zona: 'campo' }); let n = 0;
  conjura(e, TE, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; if (n === 1) return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring');
    if (n === 2) return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Forest' && e.objs[o.o].ctrl === 0); return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  const el = (j: number) => noCampo(e, j).filter((x: string) => x === 'Elephant Token').length;
  igual([el(0), el(1)], [1, 1], 'uma ficha para cada'); ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); igual(noCampo(e, 0).filter((x: string) => x === 'Forest').length, 7, 'uma Forest minha destruída');
});

// ── Teferi's Time Twist: dono, ficha e fim do turno ──
const TT = "Teferi's Time Twist";
const lança = (e: any, alvoNome: string, quem = 0) => { M.avancar(e); respE(e, (x: any) => x.a === 'conjurar' && e.objs[x.id].n === TT); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o !== undefined && e.objs[x.o].n === alvoNome && e.objs[x.o].ctrl === quem) : -1); };
prova(TT, 'criatura do oponente que eu controlo (roubada): volta sob o controle do DONO, não de quem a exilou', () => {
  const e = cena({ campo: [[0, URSO], ...terrenos(2, 0, 'Island')], mao: [[0, TT]] }); const u = objN(e, 0, URSO); u.dono = 1; u.ctrl = 0;
  lança(e, URSO); ok(!noCampo(e, 0).includes(URSO), 'exilada'); andaAte(e, 'limpeza');
  const v = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === URSO); ok(v, 'voltou'); igual(v.ctrl, 1, 'sob o controle do dono'); igual(mais1(v), 1, 'com o +1/+1');
});
prova(TT, 'conjurada na PRÓPRIA etapa final: volta só no final do turno seguinte, não no mesmo', () => {
  const e = cena({ campo: [[0, URSO], ...terrenos(2, 0, 'Island')], mao: [[0, TT]] }); andaAte(e, 'final');
  lança(e, URSO); ok(!noCampo(e, 0).includes(URSO), 'exilada'); andaAte(e, 'limpeza'); ok(!noCampo(e, 0).includes(URSO), 'ainda exilada no mesmo turno');
  andaAte(e, 'manutencao'); andaAte(e, 'limpeza'); igual(e.turno.ativo, 1, 'turno do oponente');
  const v = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === URSO); ok(v, 'voltou no final do turno seguinte'); igual([v.ctrl, mais1(v)], [0, 1]);
});

// ── The Mindskinner: 3 jogadores e dano de combate de verdade ──
const MS = 'The Mindskinner';
prova(MS, '3 jogadores: dano a um oponente é prevenido e CADA oponente mói aquele tanto; eu não moo', () => {
  const e = cena({ jogs: 3, campo: [[0, MS]] }); e.perg = null;
  for (let j = 0; j < 3; j++) { e.jogs[j].zonas.grimorio = []; for (let k = 0; k < 15; k++) e.por(j, 'Forest', { zona: 'grimorio' }); }
  const g = [0, 1, 2].map(j => e.jogs[j].zonas.grimorio.length), v = [0, 1, 2].map(j => e.jogs[j].vida);
  igual(M.substDano(e, 7, { fonte: objN(e, 0, MS), jog: 1, combate: true }), 0, 'prevenido');
  igual([0, 1, 2].map(j => g[j] - e.jogs[j].zonas.grimorio.length), [0, 7, 7], 'ambos os oponentes moem 7'); igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 0], 'sem perda de vida');
});
prova(MS, 'atacando de verdade (10/1 não bloqueável): o oponente não perde vida e mói 10', () => {
  const e = cena({ campo: [[0, MS]], mao: [] }); e.perg = null; const m = objN(e, 0, MS); m.doente = false; m.entrouT = -1;
  e.jogs[1].zonas.grimorio = []; for (let k = 0; k < 15; k++) e.por(1, 'Forest', { zona: 'grimorio' }); const v = e.jogs[1].vida;
  andaAte(e, 'atacantes', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'atacar' && o.id === m.id) : -1);
  for (let g = 0; g < 40 && e.jogs[1].zonas.grimorio.length === 15 && e.turno.passo !== 'final'; g++) { if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['atacar'].includes(o.a) && o.id === m.id) >= 0 && e.turno.passo === 'atacantes' ? e.perg.ops.findIndex((o: any) => o.a === 'atacar' && o.id === m.id) : e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  igual(e.jogs[1].vida, v, 'vida intacta'); igual(15 - e.jogs[1].zonas.grimorio.length >= 10, true, 'moeu ao menos 10: ' + (15 - e.jogs[1].zonas.grimorio.length));
});
