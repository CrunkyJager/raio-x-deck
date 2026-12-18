// Reporte ULPY (16/12, Safana × Voja, turno 7): "eu não bloqueei com o comandante", e o registro dizia "Você bloqueia:
// Safana×Voja, Secret Door×Voja". Cena montada: dois bloqueadores para um atacante. A resposta é a posição da opção e a
// lista encolhe depois da 1ª escolha; um clique a mais (o mesmo número de novo) virava o 2º bloqueador. Com respostaVale
// (src/mesa/resposta.ts) o clique velho não entra e só o bloqueador escolhido bloqueia.
import { it, expect } from 'vitest';
import { novaSessao } from './arena';
import { monta } from './modelo';
import { respostaVale } from './resposta';

// Commander é um de cada: cartas inventadas (fora do banco, entram pela reserva só com o corpo)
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
const bloqueios = (q: any) => q.ops.filter((o: any) => /^Bloquear /.test(o.n));

/** joga até a 1ª pergunta de bloqueio com 2+ bloqueadores; depois responde com `aoBloquear` (as respostas daquela tela) */
function joga(aoBloquear: (q: any) => any[]) {
  const Ds = [deck('Você', 'Muro', 'Wastes'), deck('Oponente', 'Gigante', 'Mountain')];
  const S = novaSessao(Ds, 11, { log: true, T: 12, vida: 20, nomes: ['Você', 'Oponente'], humano: { k: 0, esc: [], espera: true } });
  const esc: any[] = []; let feito = false, fim: any = null;
  for (let i = 0; i < 2000 && !fim; i++) {
    try { fim = S.rodar(); } catch (x: any) {
      if (!x.raioxPergunta) throw x;
      const q = x.raioxPergunta;
      if (!feito && ehBloqueio(q) && bloqueios(q).length >= 2) { feito = true; esc.push(...aoBloquear(q)); }
      else esc.push(q.tipo === 'mulligan' ? 0 : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: [] } : q.tipo === 'lanca' ? (q.ops.find((o: any) => typeof o.v === 'number') || { v: -1 }).v
        : q.tipo === 'pagar' ? 'auto' : ehBloqueio(q) ? q.ops.find((o: any) => o.n === 'Pronto').v : q.ops && q.ops[0] ? q.ops[0].v : 0);
      S.continua(esc.slice(), q.nq);
    }
  }
  expect(feito, 'apareceu a pergunta de bloqueio com dois bloqueadores').toBe(true);
  return (fim ? fim.log : []).map((l: any) => String(l.txt)).find((t: string) => /bloqueia/.test(t)) || '';
}

it('clique a mais no bloqueio: sem a regra vira dois bloqueadores; com respostaVale, só o escolhido', () => {
  // sem a regra: a mesma posição duas vezes (clique duplo e Confirmar)
  const dois = joga(q => { const v = bloqueios(q)[0].v; return [v, v]; });
  expect(dois.split('×').length - 1, dois).toBe(2);
  // com a regra: a mesa fecha a pergunta (G.q = null) ao aceitar a 1ª; o 2º clique da mesma tela é recusado
  const um = joga(q => {
    const G: any = { q }, v = bloqueios(q)[0].v, aceitas: any[] = [];
    for (let k = 0; k < 2; k++) if (respostaVale(G, q.n)) { aceitas.push(v); G.q = null; }
    // a pergunta seguinte (outra tela, n maior) recebe o "Pronto" de verdade
    return [...aceitas, 0];
  });
  expect(um.split('×').length - 1, um).toBe(1);
}, 120000);

it('respostaVale: só a pergunta aberta e a tela dela', () => {
  expect(respostaVale(null)).toBe(false);
  expect(respostaVale({ q: null }, 3)).toBe(false);
  expect(respostaVale({ q: { n: 3 } }, 3)).toBe(true);
  expect(respostaVale({ q: { n: 4 } }, 3)).toBe(false);
  expect(respostaVale({ q: { n: 4 } })).toBe(true);
});

// 16/12 ("quando perco a partida some sem tela"): sem bloquear, você morre no dano; a partida acaba ali (o resto entre as
// IAs corre sem narrar) e o resultado diz quando e como você saiu (a janela de fim lê isto, fim.ts)
it('você perde por dano: o resultado diz o turno e o como', () => {
  const Ds = [deck('Você', 'Muro', 'Wastes'), deck('Oponente', 'Gigante', 'Mountain')];
  const S = novaSessao(Ds, 11, { log: true, T: 20, vida: 20, nomes: ['Você', 'Oponente'], humano: { k: 0, esc: [], espera: true } });
  const esc: any[] = []; let fim: any = null;
  for (let i = 0; i < 4000 && !fim; i++) {
    try { fim = S.rodar(); } catch (x: any) {
      if (!x.raioxPergunta) throw x;
      const q = x.raioxPergunta;
      esc.push(q.tipo === 'mulligan' ? 0 : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: [] } : q.tipo === 'lanca' ? -1 : q.tipo === 'pagar' ? 'auto'
        : ehBloqueio(q) ? q.ops.find((o: any) => o.n === 'Pronto').v : q.ops && q.ops[0] ? q.ops[0].v : 0);
      S.continua(esc.slice(), q.nq);
    }
  }
  expect(fim.venc).toBe(1);
  expect(fim.P[0].como).toMatch(/^dano \(vida -?\d+\)$/);
  expect(fim.P[0].saiuT).toBeGreaterThan(0);
  expect(fim.P[1].como).toBeUndefined();
}, 120000);
