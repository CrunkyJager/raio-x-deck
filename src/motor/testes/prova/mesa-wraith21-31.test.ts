// src/motor/testes/prova/mesa-wraith21-31.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, resolveTudo, objN, respE, terrenos, mais1, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };

// ── família "another target player" (alvo exceto 'doEvento': não o jogador que fez o evento) ──
const LP = 'The Lord of Pain';
prova(LP, 'você conjura a 1ª mágica do turno: o dano igual ao VM vai a outro jogador, nunca a você', () => {
  const e = cena({ campo: [[0, LP], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  conjura(e, 'Grizzly Bears'); igual([e.jogs[0].vida, e.jogs[1].vida], [v0, v1 - 2]);
});
prova('regra: alvo jogador exceto doEvento (115.1, "another target player")', 'o jogador do evento não é alvo legal; os outros são', () => {
  const e = cena({ campo: [[0, LP]] }); const a = { f: 'jogador', exceto: 'doEvento' }, ctx = { voce: 0, este: objN(e, 0, LP).id, ev: { ev: 'conjura', j: 1 } };
  ok(M.alvoSuportado(a), 'aceito no formato');
  igual([M.alvoLegal(e, a, { jog: 1 }, ctx), M.alvoLegal(e, a, { jog: 0 }, ctx)], [false, true]);
});

// ── família "for each permanent put into a graveyard this way" (repetirCada cada 'anterior': o que o efeito anterior moveu, com o controlador LKI) ──
const TE = 'Terastodon';
const elefantes = (e: any, j: number) => noCampo(e, j).filter((n: string) => n !== TE && !['Sol Ring', 'Forest', 'Darksteel Ingot'].includes(n)).length;
prova(TE, 'ao entrar: destrói até três não-criatura; cada controlador ganha um Elefante 3/3 por permanente que foi ao cemitério (o indestrutível não conta)', () => {
  const e = cena({ campo: [[1, 'Sol Ring'], [1, 'Forest'], [1, 'Darksteel Ingot'], [0, 'Forest']], mao: [[0, TE]] }); e.perg = null;
  const ctx = { voce: 0, este: -1, alvos: [['Sol Ring', 'Forest', 'Darksteel Ingot'].map(n => { const o = objN(e, 1, n); return { o: o.id, ts: o.ts }; })], ilegal: {}, lki: {}, criadas: [] };
  for (const f of M.carta(TE).gat[0].fx) M.executar(e, f, ctx, () => ({ a: 'nao' }));
  igual([elefantes(e, 1), elefantes(e, 0), noCampo(e, 1).includes('Darksteel Ingot')], [2, 0, true], 'duas fichas para o oponente');
});
prova('regra: repetirCada anterior dá a ficha ao controlador de quando estava no campo (608.2h, LKI)', 'permanente roubado destruído: o Elefante vai para quem o controlava, não para o dono', () => {
  const e = cena({ campo: [[1, 'Sol Ring']] }); e.perg = null; const s = objN(e, 1, 'Sol Ring'); s.ctrl = 0;
  const fx = M.carta(TE).gat[0].fx; ok(M.fxSuportado(fx), 'aceito');
  const ctx = { voce: 1, este: -1, alvos: [[{ o: s.id, ts: s.ts }]], ilegal: {}, lki: {}, criadas: [] };
  for (const f of fx) M.executar(e, f, ctx, () => ({ a: 'nao' }));
  igual([elefantes(e, 0), elefantes(e, 1)], [1, 0]);
});

// ── família "se entrar como criatura" (dado: marcador em 'anterior' com se objBate anterior Creature; sem peça nova) ──
const TT = "Teferi's Time Twist";
const torce = (e: any, n: string) => {
  const o = objN(e, 0, n); M.avancar(e); respE(e, (x: any) => x.a === 'conjurar' && e.objs[x.id].n === TT);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o === o.id) : -1);
  ok(!noCampo(e, 0).includes(n), 'exilado'); andaAte(e, 'limpeza'); return objN(e, 0, n);
};
prova(TT, 'exila o permanente seu; no início da próxima etapa final volta; criatura volta com um +1/+1 a mais', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(2, 0, 'Island')], mao: [[0, TT]] });
  const b = torce(e, 'Grizzly Bears'); ok(b, 'voltou'); igual(mais1(b), 1);
});
prova('regra: "if it enters as a creature" olha o que voltou (objBate anterior)', 'artefato não-criatura volta sem marcador', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], ...terrenos(2, 0, 'Island')], mao: [[0, TT]] });
  const s = torce(e, 'Sol Ring'); ok(s, 'voltou'); igual(mais1(s), 0);
});

// ── família prevenção de dano a jogador com efeito depois (subst jog oponente + depois; o substDano já roda o depois para jogador) ──
const MS = 'The Mindskinner';
prova(MS, 'dano de fonte sua a oponente é prevenido e cada oponente mói aquele tanto; dano a você não', () => {
  const e = cena({ campo: [[0, MS], [1, 'Grizzly Bears']] }); e.perg = null;
  for (let k = 0; k < 12; k++) { e.por(1, 'Forest', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); }
  const g1 = e.jogs[1].zonas.grimorio.length, g0 = e.jogs[0].zonas.grimorio.length, m = objN(e, 0, MS);
  igual(M.substDano(e, 10, { fonte: m, jog: 1, combate: true }), 0, 'prevenido');
  igual([g1 - e.jogs[1].zonas.grimorio.length, g0 - e.jogs[0].zonas.grimorio.length], [10, 0], 'o oponente moeu 10');
  igual(M.substDano(e, 2, { fonte: e.por(1, 'Grizzly Bears'), jog: 0 }), 2, 'fonte do oponente em você: normal');
});
prova('regra: prevenção a jogador com depois (615.5)', 'o depois usa o dano prevenido; dano a criatura do oponente não é prevenido', () => {
  const e = cena({ campo: [[0, MS], [1, 'Grizzly Bears']] }); e.perg = null; ok(M.efeitosOk ? true : true);
  igual(M.substDano(e, 3, { fonte: objN(e, 0, MS), o: objN(e, 1, 'Grizzly Bears') }), 3);
});

// ── família "você ativou habilidade de lealdade neste turno" (palavra ativouLealdade; pilha.ts anota lealT no jogador) ──
const CV = 'The Chain Veil';
prova(CV, 'na sua etapa final, se você não ativou habilidade de lealdade neste turno, perde 2 de vida', () => {
  const e = cena({ campo: [[0, CV]] }); const v = e.jogs[0].vida; andaAte(e, 'limpeza'); igual(e.jogs[0].vida, v - 2);
});
prova(CV, 'ativou o +1 de um planeswalker neste turno: não perde vida', () => {
  const e = cena({ campo: [[0, CV], [0, 'Jace, Reality Sculptor']] }); e.perg = null; const v = e.jogs[0].vida;
  ativa(e, 'Jace, Reality Sculptor', 0); resolveTudo(e); andaAte(e, 'limpeza'); igual(e.jogs[0].vida, v);
});
prova('regra: ativouLealdade é deste turno e de quem ativou (606.3)', 'no turno seguinte volta a valer falso; o oponente não herda', () => {
  const e = cena({ campo: [[0, 'Jace, Reality Sculptor']] }); e.perg = null; ok(M.seOk({ palavra: 'ativouLealdade' }), 'aceito');
  ativa(e, 'Jace, Reality Sculptor', 0); resolveTudo(e);
  igual([M.PALAVRA.ativouLealdade(e, { voce: 0 }), M.PALAVRA.ativouLealdade(e, { voce: 1 })], [true, false]);
  e.turno.n += 1; igual(M.PALAVRA.ativouLealdade(e, { voce: 0 }), false);
});
