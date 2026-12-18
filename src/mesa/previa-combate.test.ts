// Prévia do combate (plano mesa-amigos, item 1): o combate jogado numa cópia do estado, com a escolha da tela, sem
// mudar a partida real. Cena: Muros 0/2 × Gigantes 3/3 (cartas inventadas, entram pela reserva só com o corpo).
import { it, expect } from 'vitest';
import { novaSessao } from './arena';
import { monta } from './modelo';
import { preverCombate } from './previa-combate';

const LINHAS: Record<string, any[]> = { 'Wastes': ['Wastes', '', 0, 'Basic Land', '', '', '({T}: Add {C}.)', '', 0], 'Mountain': ['Mountain', '', 0, 'Basic Land — Mountain', '', '', '({T}: Add {R}.)', 'R', 0] };
for (let i = 1; i <= 30; i++) {
  LINHAS['Muro ' + i] = ['Muro ' + i, '{0}', 0, 'Artifact Creature — Wall', '0', '2', '', '', 1];
  LINHAS['Gigante ' + i] = ['Gigante ' + i, '{3}{R}', 4, 'Creature — Giant', '3', '3', '', 'R', 1];
}
const deck = (nome: string, cri: string, terra: string) => {
  const l = Array.from({ length: 30 }, (_, i) => ({ q: 1, nome: `${cri} ${i + 1}`, set: '', num: '', cmd: i === 0 }));
  const D = monta([...l, { q: 30, nome: terra, set: '', num: '', cmd: false }], (n: string) => LINHAS[n] || null);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] };
};
const ehBloqueio = (q: any) => q.tipo === 'escolha' && /^Bloqueio/.test(q.x.n);
const foto = (e: any) => JSON.stringify([e.jogs.map((J: any) => [J.vida, J.veneno, !!J.saiu]), e.campo, e.turno.passo, e.turno.n]);

/** joga até `para(q)` dizer true; devolve a sessão parada naquela pergunta */
function ate(Ds: any[], para: (q: any) => boolean) {
  const S = novaSessao(Ds, 11, { log: true, T: 12, vida: 20, nomes: ['Você', 'Oponente'], humano: { k: 0, esc: [], espera: true } });
  const esc: any[] = [];
  for (let i = 0; i < 3000; i++) {
    try { S.rodar(); return null; } catch (x: any) {
      if (!x.raioxPergunta) throw x;
      const q = x.raioxPergunta;
      if (para(q)) return { S, q };
      esc.push(q.tipo === 'mulligan' ? 0 : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: [] } : q.tipo === 'lanca' ? (q.ops.find((o: any) => typeof o.v === 'number') || { v: -1 }).v
        : q.tipo === 'pagar' ? 'auto' : ehBloqueio(q) ? q.ops.find((o: any) => o.n === 'Pronto').v : q.ops && q.ops[0] ? q.ops[0].v : 0);
      S.continua(esc.slice(), q.nq);
    }
  }
  return null;
}

it('bloqueio: cada opção traz a prévia (o Muro que bloqueia morre; sem bloquear, a vida cai)', () => {
  const r = ate([deck('Você', 'Muro', 'Wastes'), deck('Oponente', 'Gigante', 'Mountain')], q => ehBloqueio(q) && q.ops.some((o: any) => /^Bloquear /.test(o.n)));
  expect(r, 'apareceu a pergunta de bloqueio').toBeTruthy();
  const { S, q } = r!;
  const antes = foto(S.estado());
  const pronto = q.ops.find((o: any) => o.pr);
  expect(pronto && pronto.pv, 'o Pronto tem prévia').toBeTruthy();
  expect(pronto.pv.partes.join(' · ')).toMatch(/Você: vida 20 → \d+ \(-\d+\)/);
  const bl = q.ops.find((o: any) => /^Bloquear Gigante .* com Muro/.test(o.n));
  expect(bl && bl.pv, 'o bloqueio tem prévia').toBeTruthy();
  expect(bl.pv.partes[0]).toMatch(/^☠ Morrem: Muro \d+ \(Você\)/);
  expect(bl.pv.mortos.length).toBe(1);
  expect(foto(S.estado()), 'a partida real não mudou').toBe(antes);
}, 120000);

it('ataque: o Worker joga o plano marcado (ninguém bloqueia) e diz a vida e o letal', () => {
  const r = ate([deck('Você', 'Gigante', 'Mountain'), deck('Oponente', 'Muro', 'Wastes')], q => q.tipo === 'ataque' && q.ops.length >= 1);
  expect(r, 'apareceu a pergunta de ataque').toBeTruthy();
  const { S, q } = r!;
  const e: any = S.estado(), antes = foto(e);
  const pv = preverCombate(e, { plano: { alvo: q.alvos[0].v, at: q.ops.map((o: any) => o.v) } })!;
  const dano = 3 * q.ops.length;
  expect(pv.partes.join(' · ')).toContain(`Oponente: vida 20 → ${20 - dano} (-${dano})`);
  expect(pv.letal).toBe(false);
  expect(foto(e), 'a partida real não mudou').toBe(antes);
  // vida baixa: o mesmo ataque é letal
  const c: any = structuredClone(e); c.jogs[q.alvos[0].v].vida = 2;
  const pv2 = preverCombate(c, { plano: { alvo: q.alvos[0].v, at: q.ops.map((o: any) => o.v) } })!;
  expect(pv2.letal).toBe(true);
  expect(pv2.partes.join(' · ')).toContain('LETAL: Oponente sai');
  // ninguém atacando: nada acontece
  expect(preverCombate(e, { plano: { alvo: q.alvos[0].v, at: [] } })!.partes[0]).toMatch(/^Ninguém morre/);
}, 120000);
