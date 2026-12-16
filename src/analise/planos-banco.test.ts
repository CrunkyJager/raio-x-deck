// T29 (c): o plano pelo banco próprio do comandante (planos-banco.ts + peloBanco em planos.ts), sem regex.
import { describe, test, expect, beforeAll } from 'vitest';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import type { ContextoPlano, Plano } from './planos';
import type { ComandanteBanco } from './planos-banco';
let PLANOS: Plano[], pelosComandantes: (pl: Plano, ctx: ContextoPlano, banco: (ComandanteBanco | null)[]) => unknown, comandanteBanco: (nome: string) => ComandanteBanco | null;
// os dados do site entram no global antes do cálculo (como no index)
beforeAll(async () => {
  const g = globalThis as any, RAIZ = path.resolve(__dirname, '..', '..'); g.window = g;
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js']) vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  ({ PLANOS, pelosComandantes } = await import('./planos')); ({ comandanteBanco } = await import('./planos-banco'));
}, 120000);

const planosDo = (nome: string) => {
  const b = comandanteBanco(nome); expect(b, nome + ' no banco, sem falta').not.toBeNull();
  const ativos = new Set<string>();
  const ctx = { A: { cmds: [{ name: nome, o: '' }] }, o: '', nome, mv: 0, nAnexo: 0, ativos, pb: [] } as unknown as ContextoPlano;
  for (const pl of PLANOS) if (pl.peloBanco && pelosComandantes(pl, ctx, [b])) ativos.add(pl.k);
  return ativos;
};
describe('T29 (c): plano lido do banco', () => {
  const casos: [string, string[], string[]][] = [
    ['Meren of Clan Nel Toth', ['aristo', 'reanimar'], []],
    ['Valgavoth, Harrower of Souls', ['dreno'], []],
    ['Oloro, Ageless Ascetic', ['vida'], ['dreno']],          // perder vida pelo ganho de vida é o plano de vida, não dreno
    ['Nekusar, the Mindrazer', ['mao'], ['hug', 'dreno']],    // compra para todos com castigo é arma, não group hug
    ['Kwain, Itinerant Meddler', ['hug'], []],
    ['Gluntch, the Bestower', ['hug'], []],                // compra e Tesouros para o 2º/3º jogador escolhido (umOutroJogador)
    ['Brago, King Eternal', ['blink'], ['ataque']],           // gatilho de ataque só dele não é deck aggro
    ['Breena, the Demagogue', [], ['ataque']],                // o ataque é dos oponentes
    ['Avacyn, Angel of Hope', ['limpa'], []],
    ['Muldrotha, the Gravetide', ['reanimar', 'cemit'], ['enchant', 'pw']],   // joga do cemitério: não é plano de tipo
    ["Captain N'ghathrod", ['mill'], ['reanimar']],           // pega do cemitério do oponente: roubo, não reanimar
    ['The Wise Mothman', ['mill'], ['ataque']],
  ];
  for (const [nome, sim, nao] of casos) test(nome, () => {
    const ativos = planosDo(nome);
    for (const k of sim) expect(ativos, `${nome} liga ${k}`).toContain(k);
    for (const k of nao) expect(ativos, `${nome} não liga ${k}`).not.toContain(k);
  });
});
