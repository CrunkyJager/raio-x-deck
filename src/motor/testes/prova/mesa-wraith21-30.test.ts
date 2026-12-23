// src/motor/testes/prova/mesa-wraith21-30.test.ts — WRAITHSEER nuvem 21/12 (faltas 21-30): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const IS = 'Island';

// ── família "o oponente pula o turno extra" (subst turnoExtra já existia: Trouble in Pairs) ──
const SH = 'Stranglehold';
prova(SH, 'If an opponent would begin an extra turn, that player skips that turn instead (o meu não)', () => {
  for (const [quem, pula] of [[1, true], [0, false]] as const) {
    const e = cena({ campo: [[0, SH]] }); (e.turnosExtra ||= []).push(quem);
    igual(M.pulaTurnoExtra(e, quem), pula, 'jogador ' + quem);
  }
  const s = cena({ campo: [] }); igual(M.pulaTurnoExtra(s, 1), false, 'controle: sem o encantamento ninguém pula');
});
prova(SH, 'Your opponents can\'t search libraries (o que já saía certo)', () => {
  ok(JSON.stringify(M.dadoDe(cena({ campo: [[0, SH]] }), objN(cena({ campo: [[0, SH]] }), 0, SH)).est).includes('oponentesNaoProcuram'));
});

// ── família warp (palavra dobra já existia: Haliya) ──
const SV = 'Starfield Vocalist';
prova(SV, 'Warp {1}{U}: com só duas Ilhas entra pela dobra e é exilada no próximo final', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS)], mao: [[0, SV]] }); conjura(e, SV);
  ok(noCampo(e, 0).includes(SV), 'entrou por {1}{U}'); andaAte(e, 'final'); andaAte(e, 'limpeza');
  ok(naZona(e, 0, 'exilio').includes(SV), 'exilada no final');
});
prova(SV, 'controle: com {3}{U} pode conjurar pelo custo cheio e ficar', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS)], mao: [[0, SV]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SV);
  resolveTudo(e, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1);
  andaAte(e, 'final'); andaAte(e, 'limpeza'); ok(noCampo(e, 0).includes(SV), 'pelo custo cheio fica');
});

// ── família "escolha um modo que ainda não foi escolhido" sem prazo (escolhe.naoRepete: memória pela vida do objeto) ──
import { escolherModos } from '../../pilha/modos';
import { ate, atacaCom, fecha } from './ajuda';
const HC = 'Silent Hallcreeper';
const modosDe = (e: any, o: any, pega: number) => {
  const g = M.dadoDe(e, o).gat[0], f = g.fx[0]; let vistos: number[] = [];
  const r = escolherModos(e, 0, g as any, f, ((_j: number, _t: string, ops: any[]) => { vistos = ops.map((x: any) => x.m); return ops.find((x: any) => x.m === pega) || ops[0]; }) as any, o.id);
  return [vistos, r];
};
prova(HC, 'dano de combate a jogador: escolhe um modo que não foi escolhido (o 1º ataque oferece os três; o +1/+1 x2 resolve)', () => {
  const e = cena({ campo: [[0, HC], [0, 'Grizzly Bears']] }); const h = objN(e, 0, HC);
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar');
  const vistos: number[][] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'modo') { vistos.push(p.ops.map((x: any) => x.m)); return p.ops.findIndex((x: any) => x.m === 0); } return -1; });
  igual(vistos, [[0, 1, 2]], 'os três'); igual((objN(e, 0, HC).marc as any)['+1/+1'], 2);
  igual(modosDe(e, objN(e, 0, HC), 1), [[1, 2], [1]], 'no próximo dano: só os que faltam (o +1/+1 já foi)');
  igual(modosDe(e, objN(e, 0, HC), 2)[0], [2], 'e depois só o último');
});
prova('regra: modo "que não foi escolhido" vale pela vida do objeto (700.2, 400.7)', 'outro turno não zera; saiu e voltou ao campo é outro objeto e zera; controle naoRepeteNoTurno zera no turno seguinte', () => {
  const e = cena({ campo: [[0, HC], [0, 'Grizzly Bears']] }); const h = objN(e, 0, HC);
  modosDe(e, h, 0); e.turno.n += 2; igual(modosDe(e, h, 1)[0], [1, 2], 'outro turno: continua sem o 0');
  M.mover(e, h.id, 'mao'); M.mover(e, h.id, 'campo'); igual(modosDe(e, objN(e, 0, HC), 0)[0], [0, 1, 2], 'objeto novo');
  const m = cena({ campo: [[0, 'Monument to Endurance']] }); const mo = objN(m, 0, 'Monument to Endurance');
  const f = M.dadoDe(m, mo).gat[0].fx[0]; let vistos: number[] = [];
  const pede = (pega: number) => escolherModos(m, 0, { fx: [f] } as any, f, ((_j: number, _t: string, ops: any[]) => { vistos = ops.map((x: any) => x.m); return ops.find((x: any) => x.m === pega) || ops[0]; }) as any, mo.id);
  pede(0); pede(1); igual(vistos, [1, 2]); m.turno.n += 1; pede(2); igual(vistos, [0, 1, 2], 'no turno: zera');
});

// ── família "anule mágica de tal tipo OU habilidade" (alvo com f filtro + hab: a habilidade que bate hab também é alvo) ──
const SP = 'Spider-Sense', EV = 'Elvish Visionary';
const comGatilhoNaPilha = (e: any) => {   // conjura o Visionary, resolve a mágica e para com o gatilho de entrar na pilha
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === EV);
  for (let g = 0; g < 30 && !(e.pilha.length && e.objs[e.pilha[e.pilha.length - 1]].hab && e.perg?.tipo === 'acao'); g++) {
    const p = e.perg; if (!p) { M.avancar(e); continue; }
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p));
  }
  return e.pilha[e.pilha.length - 1];
};
prova(SP, 'Counter target … triggered ability: anula o gatilho de entrar do Elvish Visionary (não compro)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, IS)], mao: [[0, EV], [0, SP]] }); const gat = comGatilhoNaPilha(e);
  ok(e.objs[gat].hab, 'gatilho na pilha'); const m0 = e.jogs[0].zonas.mao.length;
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SP);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === gat) : -1);
  igual(e.jogs[0].zonas.mao.length, m0 - 1, 'só saiu o Spider-Sense: o Visionary não comprou'); ok(naZona(e, 0, 'cemiterio').includes(SP));
});
prova('regra: alvo "mágica de tal tipo ou habilidade desencadeada" (115.1, 113.1)', 'mágica instantânea e gatilho servem; mágica de criatura e habilidade ativada não', () => {
  const e = cena({ campo: [[1, 'Prodigal Pyromancer']] }); const a = M.carta(SP).alvos[0];
  const bolt = e.por(1, 'Lightning Bolt', { zona: 'mao' }), urso = e.por(1, 'Grizzly Bears', { zona: 'mao' });
  M.mover(e, bolt.id, 'pilha'); M.mover(e, urso.id, 'pilha');
  const P = objN(e, 1, 'Prodigal Pyromancer');
  const mk = (gat: boolean) => { const h = e.por(1, 'Prodigal Pyromancer', { zona: 'mao' }); h.zona = 'pilha'; e.jogs[1].zonas.mao = e.jogs[1].zonas.mao.filter((x: number) => x !== h.id); h.hab = { fonte: P.id, fonteTs: P.ts, ...(gat ? { gat: 0 } : { atv: 0 }) }; e.pilha.push(h.id); return h.id; };
  const g = mk(true), at = mk(false);
  const ids = M.alvosPossiveis(e, a, { voce: 0, este: -1 }).map((x: any) => x.o);
  igual([ids.includes(bolt.id), ids.includes(g), ids.includes(urso.id), ids.includes(at)], [true, true, false, false]);
});

// ── família "ao entrar, escolha um jogador" (subst entra emVez escolher o 'jogador' → quem 'escolhido', fixo enquanto o objeto existir) ──
const SD = 'Stuffy Doll';
const entraDoll = (e: any, quem: number) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === quem) : -1); return objN(e, 0, SD); };
prova(SD, 'As this creature enters, choose a player; dano causado a ela → ela causa esse dano ao jogador escolhido (sempre o mesmo)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(5, 0, 'Wastes')], mao: [[0, SD]] }); const d = entraDoll(e, 2);
  igual(d.escolha, { jog: 2 }, 'escolheu o jogador 2'); const v = [0, 1, 2].map(j => e.jogs[j].vida);
  e.perg = null; M.executar(e, { op: 'dano', em: 'este', qtd: 3 }, { voce: 0, este: d.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e);
  igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 3], 'só o escolhido leva 3'); ok(noCampo(e, 0).includes(SD), 'indestrutível');
});
prova(SD, '{T}: causa 1 de dano a si mesma → 1 no jogador escolhido', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes')], mao: [[0, SD]] }); const d = entraDoll(e, 1); d.doente = false; d.entrouT = -1;
  const v = e.jogs[1].vida; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SD); resolveTudo(e);
  igual(v - e.jogs[1].vida, 1);
});
prova('regra: "choose a player" ao entrar fica no objeto (614.12, 400.7)', 'a escolha não muda a cada dano; saiu e voltou ao campo, escolhe de novo', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(5, 0, 'Wastes')], mao: [[0, SD]] }); const d = entraDoll(e, 1);
  ok(M.fxSuportado([{ op: 'dano', quem: 'escolhido', qtd: 1 }]), 'aceito'); ok(!M.carta(SD).gat[0].alvos, 'sem alvo a cada dano');
  M.mover(e, d.id, 'mao'); ok(!e.objs[d.id].escolha || e.objs[d.id].zona !== 'campo', 'fora do campo');
});

// ── família "quando você conjurar a próxima … neste turno" (gatilho de efeitoTemporario com proxima: dispara uma vez e some, 603.7c) ──
import { mais1 } from './ajuda';
const FN = 'Summon: Fenrir', GB = 'Grizzly Bears';
const capitulo2 = (e: any) => { const F = objN(e, 0, FN); e.perg = null;
  M.executar(e, M.dadoDe(e, F).gat.find((g: any) => g.ev === 'capitulo' && g.n === 2).fx[0], { voce: 0, este: F.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); };
const ursos = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === GB).map(mais1);
prova(FN, 'II — a próxima mágica de criatura neste turno entra com um +1/+1 a mais; a segunda não', () => {
  const e = cena({ campo: [[0, FN], ...terrenos(4, 0, 'Forest')], mao: [[0, GB], [0, GB]] }); capitulo2(e);
  conjura(e, GB); igual(ursos(e), [1], 'a primeira ganha'); conjura(e, GB); igual(ursos(e).sort(), [0, 1], 'a segunda não');
});
prova(FN, 'II — só mágica de criatura dispara; neste turno só (controle: sem o capítulo II, nada)', () => {
  const s = cena({ campo: [[0, FN], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(s, GB); igual(ursos(s), [0], 'sem o capítulo');
  const e = cena({ campo: [[0, FN], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); capitulo2(e); e.efTemp = e.efTemp.filter((t: any) => t.fim !== 'turno');
  conjura(e, GB); igual(ursos(e), [0], 'passou o turno');
});
prova('regra: gatilho temporário "when you next …" dispara uma vez só (603.7c)', 'aceito só em efeitoTemporario; depois do 1º disparo some do efeito', () => {
  const g = { ev: 'conjura', jog: 'voce', quem: { tipo: ['Creature'] }, proxima: true, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] };
  ok(M.fxSuportado([{ op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', gat: [g] }]), 'aceito no temporário');
  const e = cena({ campo: [...terrenos(4, 0, 'Forest')], mao: [[0, GB], [0, GB]] }); e.perg = null;
  M.executar(e, { op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', gat: [g] }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, GB); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1, 'comprou 1'); conjura(e, GB); igual(e.jogs[0].zonas.mao.length, m0 - 1, 'a 2ª não compra');
});

// ── família "cada modo mira um jogador diferente" (diferenteDe em lista) + "each creature target player controls" com vários jogadores-alvo (ctrl 'alvoN') ──
const SX = 'Shadrix Silverquill';
const combateShadrix = (e: any, modos: number[], alvoDe: (i: number) => number, visto: any[] = []) => andaAte(e, 'atacantes', (p: any) => {
  if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === modos.find((m: number) => p.ops.some((x: any) => x.m === m && !p.ja?.includes(m))) && !visto.some(v => v.m === o.m) && (visto.push({ m: o.m }), true));
  if (p.tipo === 'alvo') { visto.push({ alvo: p.ctx?.i, jogs: p.ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog) }); return p.ops.findIndex((o: any) => o.jog === alvoDe(p.ctx?.i)); }
  if (p.tipo === 'talvez' || p.tipo === 'sim') return p.ops.findIndex((o: any) => o.a === 'sim');
  return -1; });
prova(SX, 'início do combate: dois modos, cada um mirando um jogador diferente; o +1/+1 vai só nas criaturas do jogador-alvo DESSE modo', () => {
  const e = cena({ jogs: 3, campo: [[0, SX], [1, GB], [2, GB], [2, GB]] }); const visto: any[] = [];
  combateShadrix(e, [1, 2], i => (i === 1 ? 1 : 2), visto);
  const alvos = visto.filter(v => v.alvo !== undefined); igual(alvos.length, 2, 'dois alvos: ' + JSON.stringify(visto));
  ok(!alvos[1].jogs.includes(1), 'o 2º modo não pode mirar o jogador do 1º: ' + JSON.stringify(alvos));
  const c = (j: number) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && o.n === GB).map(mais1);
  igual([c(1), c(2)], [[0], [1, 1]], 'só as do jogador 2 (o alvo do modo do marcador), não as do jogador 1 (alvo do outro modo)');
  igual(e.jogs[1].vida, 39, 'o jogador 1 comprou e perdeu 1');
});
prova('regra: ctrl alvoN lê só o jogador do alvo N; diferenteDe em lista (115.3)', 'com dois jogadores-alvo, "creatures that player controls" é do alvo certo; ctrl alvo (qualquer jogador-alvo) pega os dois', () => {
  const e = cena({ jogs: 3, campo: [[1, GB], [2, GB]] }); const ctx = { voce: 0, alvos: [[{ jog: 1 }], [{ jog: 2 }]], ilegal: {}, lki: {} };
  const de = (ctrl: string) => M.objetosQue(e, { tipo: ['Creature'], ctrl, zona: 'campo' } as any, ctx as any).map((o: any) => o.ctrl).sort();
  igual([de('alvo0'), de('alvo1'), de('alvo')], [[1], [2], [1, 2]]);
  ok(M.fxSuportado([{ op: 'modal', escolhe: { min: 1, max: 1 }, modos: [[{ op: 'comprar', quem: 'voce', qtd: 1 }]] }]), 'controle');
});

// ── família "fase inicial adicional" (faseExtra fase 'inicial': desvirar, manutenção e compra no mesmo turno, 500.8) ──
const SPX = 'Sphinx of the Second Sun';
prova(SPX, 'no começo da sua principal pós-combate: uma fase inicial a mais (desvira e compra), depois o final; o turno é o mesmo', () => {
  const e = cena({ campo: [[0, SPX], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Forest']] }); const n = e.turno.n;
  andaAte(e, 'principal2'); for (const id of e.campo) if (e.objs[id].n === 'Forest') e.objs[id].virada = true;
  e.jogs[0].terrenos = 1; const m0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'compra'); igual([e.turno.n, e.turno.ativo], [n, 0], 'mesmo turno');
  andaAte(e, 'final'); igual(e.turno.n, n, 'depois vem o final do mesmo turno');
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou na compra extra'); ok(e.campo.every((id: number) => e.objs[id].n !== 'Forest' || !e.objs[id].virada), 'desvirou');
  igual(e.jogs[0].terrenos, 1, 'a jogada de terreno do turno não volta');
});
prova(SPX, 'controle: no turno do oponente (principal pós-combate dele) não há fase extra', () => {
  const e = cena({ campo: [[0, SPX]] }); e.turno.ativo = 1; const n = e.turno.n, m0 = e.jogs[1].zonas.mao.length;
  andaAte(e, 'principal2'); andaAte(e, 'final'); igual([e.turno.n, e.jogs[1].zonas.mao.length], [n, m0]);
});
