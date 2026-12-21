// src/motor/testes/prova/mesa-wraith21-4.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN, ate, atacaCom, fecha, andaAte, terrenos } from './ajuda';

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nomeN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ---------- família: animar com habilidade estática por prazo maior que o turno (habil.est com dura sempre) ----------
// "−7: Target artifact you control becomes a 9/9 Construct artifact creature and gains vigilance, indestructible, and
// "This creature can't be blocked.""
prova('Vronos, Masked Inquisitor', '−7: o artefato vira Construto 9/9 que não pode ser bloqueado, também nos próximos turnos', () => {
  const e = cena({ campo: [[0, 'Vronos, Masked Inquisitor'], [0, 'Sol Ring'], [1, 'Grizzly Bears']] });
  objN(e, 0, 'Vronos, Masked Inquisitor').marc.loyalty = 7;
  ativa(e, 'Vronos, Masked Inquisitor', 2); resolveTudo(e, ou(nomeN(e, 'Sol Ring'), sim));
  const s = objN(e, 0, 'Sol Ring'), u = objN(e, 1, 'Grizzly Bears');
  igual([M.poder(e, s), M.temTipo(e, s, 'Creature'), M.temKw(e, s, 'indestrutivel')], [9, true, true]);
  ok(!M.bloqueiaEste(e, u, s), 'não pode ser bloqueada');
  ok(s.anim.every((a: any) => a.fim === null), 'sem prazo de fim de turno (para sempre)');
});
prova('Grizzly Bears', 'controle: criatura comum pode ser bloqueada', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  ok(M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears')), 'bloqueia');
});
prova('regra 613.1f', 'animar: habil.est vale com qualquer prazo; habil.gat só até o fim do turno (o.ganhos sai na limpeza)', () => {
  const est = { est: [{ modo: 'naoPodeSerBloqueada', afeta: 'este' }] }, gat = { gat: [{ ev: 'ataca', quem: { este: true }, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }] };
  const fx = (dura: string, habil: any) => [{ op: 'animar', em: { alvo: 0 }, p: 2, r: 2, tipos: ['Creature'], dura, habil }];
  ok(M.fxSuportado(fx('sempre', est)), 'est para sempre'); ok(M.fxSuportado(fx('fimDoTurno', gat)), 'gat até o fim do turno');
  ok(!M.fxSuportado(fx('sempre', gat)), 'gat para sempre ainda não');
});

// ---------- família: contar os TIPOS de marcador num objeto (conta {de:'este', o:'tiposMarcador'}) ----------
// "{3}, {T}: Target creature can't be blocked this turn. Until end of turn, it also gains "Whenever this creature deals combat
// damage to a player, draw a card for each kind of counter on it.""
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const blitz = (marc: Record<string, number>) => {
  const e = cena({ campo: [[0, 'Blitzball Stadium'], ...terrenos(3, 0, 'Island') as [number, string][], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const u = objN(e, 0, 'Grizzly Bears'); Object.assign(u.marc, marc); const mao0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); ativa(e, 'Blitzball Stadium', 0); resolveTudo(e, nomeN(e, 'Grizzly Bears'));
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  return { e, compradas: e.jogs[0].zonas.mao.length - mao0 };
};
prova('Blitzball Stadium', '{3},{T}: a criatura que causa dano de combate compra uma carta por tipo de marcador nela (+1/+1 e escudo = 2)', () => {
  const { e, compradas } = blitz({ '+1/+1': 2, shield: 1 }); igual(compradas, 2); igual(e.jogs[1].vida, 36, '40 − 4');
});
prova('Blitzball Stadium', 'controle: sem marcador não compra nada', () => { igual(blitz({}).compradas, 0); });
prova('regra 122.1', 'conta tiposMarcador: tipos distintos com pelo menos um marcador, não a soma', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const u = objN(e, 0, 'Grizzly Bears'); Object.assign(u.marc, { '+1/+1': 3, oil: 2, stun: 0 });
  igual(M.qtdDe(e, { conta: { de: 'este', o: 'tiposMarcador' } }, { voce: 0, este: u.id }), 2);
});

// ---------- família: "o controlador do objeto alvo pode" (talvez com decide 'controladorDoAlvo') ----------
// "{T}: Until end of turn, target creature gains "Whenever this creature is dealt damage, you draw that many cards and you lose
// that much life." That creature's controller may have this artifact deal 1 damage to it. Activate only as a sorcery."
const requiem = (alvo: number, resposta: 'sim' | 'nao') => {
  const e = cena({ campo: [[0, 'Requiem Monolith'], [alvo, 'Hill Giant']] }); const perguntados: number[] = [];
  const mao = [0, 1].map(j => e.jogs[j].zonas.mao.length), vida = [0, 1].map(j => e.jogs[j].vida);
  M.avancar(e); ativa(e, 'Requiem Monolith', 0);
  resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') { perguntados.push(p.j); return p.ops.findIndex((o: any) => o.a === resposta); } return nomeN(e, 'Hill Giant')(p); });
  return { e, perguntados, compra: [0, 1].map(j => e.jogs[j].zonas.mao.length - mao[j]), perde: [0, 1].map(j => vida[j] - e.jogs[j].vida) };
};
prova('Requiem Monolith', 'na criatura do oponente: ele decide; aceitando, leva 1, compra 1 e perde 1 (o "you" é o controlador dela)', () => {
  const r = requiem(1, 'sim'); igual(r.perguntados, [1], 'quem decide'); igual([r.compra, r.perde], [[0, 1], [0, 1]]);
  igual(objN(r.e, 1, 'Hill Giant').dano, 1);
});
prova('Requiem Monolith', 'na sua criatura recusando: nada de dano agora, mas o gatilho fica até o fim do turno', () => {
  const r = requiem(0, 'nao'); igual(r.perguntados, [0]); igual([r.compra, r.perde], [[0, 0], [0, 0]]);
  const g = objN(r.e, 0, 'Hill Giant'); M.executar(r.e, { op: 'dano', em: 'este', qtd: 2 } as any, { voce: 1, este: g.id, alvos: [], ilegal: {}, lki: {} } as any, null);
  M.avancar(r.e); resolveTudo(r.e); igual([r.e.jogs[0].zonas.mao.length, 40 - r.e.jogs[0].vida], [2, 2], 'compra 2 e perde 2');
});
