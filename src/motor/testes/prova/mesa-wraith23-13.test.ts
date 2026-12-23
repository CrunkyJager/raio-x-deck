// src/motor/testes/prova/mesa-wraith23-13.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, conj, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-resto.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
};
const talvez = (sn: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sn ? 'sim' : 'nao')) : -1;

// ---------- família: o resto do cavar pode ir ao fundo do grimório (cavar restoOu 'fundo', fx/zonas.ts) ----------
// Lurking Predators: "If it's a creature card, put it onto the battlefield. Otherwise, you may put that card on the bottom of your library."
const LP = 'Lurking Predators';
const espreita = (topo: string, sn: boolean) => {
  const e = cena({ campo: [[0, LP]] }); for (let i = 0; i < 3; i++) e.por(0, 'Forest', { zona: 'grimorio' }); const t = e.por(0, topo, { zona: 'grimorio' }).id;
  oponenteConjura(e, 'Brainstorm'); M.avancar(e); resolveTudo(e, talvez(sn)); return { e, t };
};
prova(LP, 'carta que não é criatura: se quiser, vai para o fundo do grimório', () => {
  const { e, t } = espreita(LB, true); const g = e.jogs[0].zonas.grimorio; igual(e.objs[t].zona, 'grimorio', 'no grimório'); igual(g[0], t, 'no fundo');
});
prova(LP, 'controle: se não quiser, fica no topo; criatura entra sem perguntar', () => {
  const a = espreita(LB, false); const g = a.e.jogs[0].zonas.grimorio; igual(g[g.length - 1], a.t, 'no topo');
  const b = espreita(HG, true); ok(noCampo(b.e, 0).includes(HG), 'o Gigante entrou');
});
prova('regra 401.4', "cavar restoOu 'fundo': só com resto grimório (topo)", () => {
  const s = { op: 'cavar', olha: 1, pega: 1, para: 'campo', resto: 'grimorio', restoOu: 'fundo' } as any;
  ok(M.fxSuportado([s]), 'aceita'); ok(!M.fxSuportado([{ ...s, resto: 'cemiterio' }]), 'resto cemitério não'); ok(!M.fxSuportado([{ ...s, fundo: true }]), 'já ao fundo não');
});

// ---------- família: a mágica anulada vai ao topo/fundo do grimório em vez do cemitério (anular para 'topo'|'fundo', substzona.ts + pilha.ts tirarDaPilha) ----------
// Memory Lapse: "Counter target spell. If that spell is countered this way, put it on top of its owner's library instead of into that player's graveyard."
const ML = 'Memory Lapse';
const lapso = (resp: string) => {
  const e = cena({ campo: [...terrenos(2), [1, 'Island'], [1, 'Island']], mao: [[0, LB]] });
  e.por(1, resp, { zona: 'mao' }); const v = e.jogs[1].vida; M.avancar(e); conj(e, LB);
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === resp); resolveTudo(e);
  const b = Object.values(e.objs).find((o: any) => o.n === LB) as any; return { e, b, dano: v - e.jogs[1].vida };
};
prova(ML, 'a mágica anulada vai para o topo do grimório do dono, não para o cemitério', () => {
  const { e, b, dano } = lapso(ML); igual(dano, 0, 'Bolt anulado'); igual(b.zona, 'grimorio', 'no grimório');
  const g = e.jogs[0].zonas.grimorio; igual(g[g.length - 1], b.id, 'no topo'); ok(!naZona(e, 0, 'cemiterio').includes(LB), 'não no cemitério');
});
prova(ML, 'controle: Counterspell comum põe a anulada no cemitério', () => {
  const { e, dano } = lapso('Counterspell'); igual(dano, 0, 'anulado'); ok(naZona(e, 0, 'cemiterio').includes(LB), 'no cemitério');
});
prova('regra 701.6', "anular para: exílio, topo ou fundo; outra zona não", () => {
  for (const z of ['exilio', 'topo', 'fundo']) ok(M.fxSuportado([{ op: 'anular', em: { alvo: 0 }, para: z } as any]), z);
  ok(!M.fxSuportado([{ op: 'anular', em: { alvo: 0 }, para: 'mao' } as any]), 'mão não');
});

// ---------- família: a mágica conjurada por uma permissão ganha palavra-chave até o fim do turno (podeJogar kwConj, pilha.ts kwTurno) ----------
// Thundermane Dragon: "If you cast a creature spell this way, it gains haste until end of turn."
const TD = 'Thundermane Dragon', CD = 'Colossal Dreadmaw';
const dragao = (daMao: boolean) => {
  const e = cena({ campo: [[0, TD], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']], mao: daMao ? [[0, CD]] : [] }); if (!daMao) e.por(0, CD, { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CD); resolveTudo(e); return e;
};
prova(TD, 'a criatura conjurada do topo do grimório entra com ímpeto', () => {
  const e = dragao(false); ok(noCampo(e, 0).includes(CD), 'entrou'); ok(M.temKw(e, objN(e, 0, CD), 'pressa'), 'tem ímpeto');
});
prova(TD, 'controle: a mesma criatura conjurada da mão não ganha ímpeto', () => {
  const e = dragao(true); ok(noCampo(e, 0).includes(CD), 'entrou'); ok(!M.temKw(e, objN(e, 0, CD), 'pressa'), 'sem ímpeto');
});

// ---------- família: a substituição de entrada dá subtipo a mais (subst entra muda.sub, efeitos.ts entraComMarcadores) ----------
// Master Biomancer: "Each other creature you control enters with a number of additional +1/+1 counters on it equal to Master Biomancer's power and as a Mutant in addition to its other types."
const MB = 'Master Biomancer';
const bio = (j: number) => { const e = cena({ campo: [[0, MB], ...terrenos(2, j, 'Forest')], mao: [[j, GB]] }); if (j === 1) e.turno.ativo = 1; conjura(e, GB); return { e, u: objN(e, j, GB) }; };
prova(MB, 'a outra criatura entra Mutante além de Urso, com +1/+1 igual ao poder do Biomante', () => {
  const { e, u } = bio(0); const sub = M.dadoDe(e, u).sub || []; ok(sub.includes('Mutant'), 'Mutante'); ok(sub.includes('Bear'), 'continua Urso'); igual(u.marc['+1/+1'], 2, 'dois marcadores');
});
prova(MB, 'controle: o próprio Biomante não vira Mutante; criatura do oponente também não', () => {
  const { e } = bio(1); ok(!(M.dadoDe(e, objN(e, 0, MB)).sub || []).includes('Mutant'), 'o Biomante não'); ok(!(M.dadoDe(e, objN(e, 1, GB)).sub || []).includes('Mutant'), 'a do oponente não');
});
prova('regra 614.1c', 'subst entra muda.sub: lista de subtipos; sozinha ou com marcadores', () => {
  const s = (muda: any) => M.substOk({ ev: 'entra', quem: { tipo: ['Creature'], outro: true, ctrl: 'voce' }, muda } as any);
  ok(s({ sub: ['Zombie'] }), 'só sub'); ok(s({ sub: ['Mutant'], marcadores: { '+1/+1': 1 } }), 'com marcadores'); ok(!s({ sub: [] }), 'vazia não'); ok(!s({ sub: 'Mutant' }), 'texto solto não');
});

// ---------- família: gatilho de atacar o jogador encantado OU um planeswalker dele (atacaJogador defensor 'encantadoOuPw', gatilhos.ts) ----------
// Tenuous Truce: "When you attack enchanted player or a planeswalker they control ... sacrifice this Aura."
const TT = 'Tenuous Truce', PW = 'Jace Reawakened';
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const tregua = (alvoAura: number, atacaPw: boolean) => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, GB, { obj: { doente: false } }], [1, PW], [2, 'Wastes']], mao: [[0, TT]], jogs: 3 });
  conjura(e, TT, alvoJ(alvoAura)); ok(noCampo(e, 0).includes(TT), 'Aura no campo');
  ate(e, 'atacar'); const pw = objN(e, 1, PW); atacaCom(e, objN(e, 0, GB), atacaPw ? { o: pw.id } : { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); return e;
};
prova(TT, 'atacar só um planeswalker do encantado sacrifica a Aura', () => {
  const e = tregua(1, true); ok(naZona(e, 0, 'cemiterio').includes(TT), 'sacrificada');
});
prova(TT, 'controle: atacar outro jogador não sacrifica', () => {
  const e = tregua(1, false); ok(noCampo(e, 0).includes(TT), 'continua');
});
prova('regra 508.1', "atacaJogador defensor 'encantadoOuPw': aceito no gatilho", () => {
  ok(M.gatOk({ ev: 'atacaJogador', jog: 'voce', defensor: 'encantadoOuPw', fx: [{ op: 'sacrificar', em: 'este' }] } as any), 'aceita');
});

// ---------- família: filtro do Portador do Anel (filtro portador, estado/filtros.ts) — contar o poder do seu Portador ----------
// One Ring to Rule Them All: "I — The Ring tempts you, then each player mills cards equal to your Ring-bearer's power."
const OR = 'One Ring to Rule Them All';
const anel = (campo: any[]) => {
  const e = cena({ campo: [[0, OR], ...campo] }); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) e.por(j, 'Wastes', { zona: 'grimorio' });
  const o = objN(e, 0, OR); (o.marc as any).lore = 0; M.porHistoria(e, o, 1); M.avancar(e); resolveTudo(e); return e;
};
prova(OR, 'I — o Anel tenta você e cada jogador mói o poder do seu Portador (Gigante 3/3: 3 cartas cada)', () => {
  const e = anel([[0, HG]]); ok(M.ehPortador(e, objN(e, 0, HG)), 'o Gigante é o Portador');
  igual([naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Wastes').length, naZona(e, 1, 'cemiterio').length], [3, 3], 'três cada');
});
prova(OR, 'controle: sem criatura não há Portador, ninguém mói; a criatura do oponente não conta', () => {
  const e = anel([[1, HG]]); igual([naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Wastes').length, naZona(e, 1, 'cemiterio').length], [0, 0], 'nada moído');
});
prova('regra 701.54', 'filtro portador: só o Portador do Anel bate', () => {
  const e = anel([[0, HG], [0, GB]]); const p = M.ehPortador(e, objN(e, 0, HG)) ? HG : GB, q = p === HG ? GB : HG;
  ok(M.bate(e, objN(e, 0, p), { portador: true }, { voce: 0 }), 'o Portador bate'); ok(!M.bate(e, objN(e, 0, q), { portador: true }, { voce: 0 }), 'a outra não');
  ok(M.filtroOk({ portador: true }), 'filtro aceito');
});

// ---------- família: habilidade ativada que não pode ser copiada (atv naoCopiavel, pilha/copia.ts criarCopia) ----------
// Gogo, Master of Mimicry: "{X}{X}, {T}: Copy target activated or triggered ability you control X times ... This ability can't be copied."
const GG = 'Gogo, Master of Mimicry', PP = 'Prodigal Pyromancer';
const gogoNaPilha = () => {
  const e = cena({ campo: [[0, GG, { obj: { doente: false } }], [0, PP, { obj: { doente: false } }], ...terrenos(2, 0, 'Wastes'), [1, 'Plains']] });
  M.avancar(e); ativa(e, PP); for (let k = 0; e.perg && e.perg.tipo === 'alvo' && k < 4; k++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1), (x: any) => !!x.perg && x.perg.tipo === 'acao');
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === GG);
  ok(e.pilha.length === 2, 'as duas habilidades na pilha');
  const hab = (n: string) => e.pilha.map((id: number) => e.objs[id]).find((o: any) => o.hab && o.n === n);
  return { e, g: hab(GG), p: hab(PP) };
};
prova(GG, 'a habilidade do Gogo não pode ser copiada', () => {
  const { e, g } = gogoNaPilha(); ok(g, 'a do Gogo na pilha'); const n = e.pilha.length;
  igual(M.criarCopia(e, g, 0, { alvos: g.pil.alvos, novos: false }), null, 'nenhuma cópia'); igual(e.pilha.length, n, 'pilha igual');
});
prova(GG, 'controle: a habilidade do Pyromancer continua copiável', () => {
  const { e, p } = gogoNaPilha(); ok(p, 'a do Pyromancer na pilha'); const n = e.pilha.length;
  ok(M.criarCopia(e, p, 0, { alvos: p.pil.alvos, novos: false }), 'copiou'); igual(e.pilha.length, n + 1, 'uma a mais');
});
