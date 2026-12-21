// src/motor/testes/prova/mesa-wraith21-4.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN } from './ajuda';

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

