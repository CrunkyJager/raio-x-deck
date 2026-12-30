// src/motor/testes/prova/mesa-wraith30-16.test.ts — provas das cartas consertadas no ramo wraith30-16 (WRAITHSEER nuvem 30/12).
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena, M, igual, ativa, resolveTudo, objN, ate, atacaCom, fecha, andaAte } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const A: any = [0, 'Ornithopter'];
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const lealdade = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const habil = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const semBloqueio = () => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// ───────── Chandra, Novice Pyromancer: {3}{R} planeswalker lendário (lealdade 5). +1: Elementals you control get +2/+0 until end of turn.
// −1: Add {R}{R}. −2: 2 de dano a qualquer alvo. O +1 é efeito contínuo de habilidade resolvida: só os Elementais de agora (611.2c).
const CN = 'Chandra, Novice Pyromancer', GB = 'Grizzly Bears';
const chandra = (extra: any[] = []) => cena({ campo: [pw(CN, 5), ...extra], mao: [A] });
const elemental = (e: any, j = 0) => M.criarFicha(e, j, { pt: [2, 2], cores: 'R', tipos: ['Creature'], sub: ['Elemental'] } as any);
prova('Chandra, Novice Pyromancer', '+1 vale só para os Elementais que já existem quando resolve (611.2c): um Elemental que entra depois, no mesmo turno, fica 2/2', () => {
  const e = chandra(); habil(e, CN, 0); const tardio = elemental(e, 0); igual(pt(e, tardio), [2, 2]); igual(lealdade(e, CN), 6);
});
prova('Chandra, Novice Pyromancer', '+1: o Elemental que já estava fica 4/2 e o que entra depois 2/2, no mesmo turno; Urso meu e Elemental do oponente não; no turno seguinte tudo volta', () => {
  const e = chandra([[0, GB]]); const antes = elemental(e, 0), dele = elemental(e, 1); habil(e, CN, 0); const depois = elemental(e, 0);
  igual(pt(e, antes), [4, 2], 'já estava'); igual(pt(e, depois), [2, 2], 'entrou depois'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'não é Elemental'); igual(pt(e, dele), [2, 2], 'do oponente');
  andaAte(e, 'manutencao'); igual(pt(e, antes), [2, 2], 'acabou com o turno');
});
prova('Chandra, Novice Pyromancer', 'controle: +1 de verdade em combate — Elemental 2/2 de antes ataca com +2/+0 e causa 4 (40 → 36)', () => {
  const e = chandra(); const el = elemental(e, 0); el.doente = false; habil(e, CN, 0); ate(e, 'atacar'); atacaCom(e, el); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(e.jogs[1].vida, 36);
});
