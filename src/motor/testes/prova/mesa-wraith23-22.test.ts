// src/motor/testes/prova/mesa-wraith23-22.test.ts — WRAITHSEER nuvem 23/12: faltas do Okaun (deck de moedas) consertadas pela CAUSA.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, objN, andaAte, resolveTudo } from './ajuda';
import { H } from '../../efeitos';
const cena = (cfg?: any): any => cenaBase(cfg);
const BANCO = 'banco/cartas/';
const cartas = () => fs.readdirSync(BANCO).map(f => JSON.parse(fs.readFileSync(BANCO + f, 'utf8')));
const linhas = (e: any): string[] => e.log || [];

// ── família "moedas": jogar até perder (atePerder) e o evento ganhaMoeda ("whenever a player wins a coin flip", 705) ──
const OK = 'Okaun, Eye of Chaos';
const combateOkaun = (rng: number) => {
  const e = cena({ campo: [[0, OK]] }); e.rng = rng; e.cfg.log = true;
  andaAte(e, 'inicioCombate'); if (!e.perg) M.avancar(e); resolveTudo(e);
  const l = linhas(e), ganhou = l.filter((x: string) => x.includes('ganha no cara ou coroa')).length;
  return { e, ganhou, perdeu: l.filter((x: string) => x.includes('perde no cara ou coroa')).length };
};
prova(OK, 'At the beginning of combat on your turn, flip a coin until you lose a flip; each win doubles its power and toughness', () => {
  let viuGanho = false;
  for (let s = 1; s <= 12; s++) {
    const { e, ganhou, perdeu } = combateOkaun(s * 7919);
    igual(perdeu, 1, 'para na primeira moeda perdida (semente ' + s + ')');
    const o = objN(e, 0, OK), x = 3 * 2 ** ganhou;
    igual([M.poder(e, o), M.resistencia(e, o)], [x, x], ganhou + ' ganhas: ' + x + '/' + x);
    if (ganhou) viuGanho = true;
  }
  ok(viuGanho, 'alguma semente ganhou ao menos uma');
});
prova(OK, 'controle: "until end of turn": no turno seguinte volta a 3/3', () => {
  for (let s = 1; s <= 12; s++) {
    const { e, ganhou } = combateOkaun(s * 7919); if (!ganhou) continue;
    andaAte(e, 'final'); andaAte(e, 'manutencao');
    const o = objN(e, 0, OK); igual([M.poder(e, o), M.resistencia(e, o)], [3, 3]); return;
  }
  throw new Error('nenhuma semente ganhou');
});
test('regra: ganhaMoeda — moeda ganha por QUALQUER jogador dispara o "a player"; atePerder só com moeda e sem qtd', () => {
  const e = cena({ campo: [[0, OK]] }); let ganhas = 0;
  for (let s = 1; s <= 40 && !ganhas; s++) {
    e.rng = s * 104729; e.pend = [];
    const ctx: any = { voce: 1, este: -1, alvos: [] };
    H.rolarDado.fx(e, { op: 'rolarDado', lados: 2, moeda: true } as any, ctx);
    ganhas = ctx.resultado;
    if (ganhas) ok(e.pend.some((p: any) => p.fonte === objN(e, 0, OK).id), 'o oponente ganhou: o Okaun dispara');
    else igual(e.pend.length, 0, 'moeda perdida não dispara');
  }
  ok(ganhas, 'alguma semente ganhou');
  ok(!H.rolarDado.ok!({ op: 'rolarDado', lados: 2, atePerder: true } as any), 'atePerder sem moeda não vale');
  ok(!H.rolarDado.ok!({ op: 'rolarDado', lados: 2, moeda: true, atePerder: true, qtd: 3 } as any), 'atePerder com qtd não vale');
  const usam = cartas().filter(d => JSON.stringify(d).includes('"atePerder":true')).map(d => d.n);
  ok(usam.includes(OK), 'o Okaun usa o campo');
});
