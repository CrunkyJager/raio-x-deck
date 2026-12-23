// src/motor/testes/prova/mesa-wraith23-22.test.ts — WRAITHSEER nuvem 23/12: faltas do Okaun (deck de moedas) consertadas pela CAUSA.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, objN, andaAte, resolveTudo, conj, terrenos, naZona } from './ajuda';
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

// ── família "parceiro com" (702.124j): o gatilho de entrar sai da palavra-chave parceiroCom, não de cada carta ──
const RW = 'Rowan Kenrith', WL = 'Will Kenrith';
const rowan = (dono = 0) => {
  const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, RW]] }); e.por(dono, WL, { zona: 'grimorio' });
  conj(e, RW);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === dono) : -1);
  return e;
};
prova(RW, 'Partner with Will Kenrith: when it enters, target player may search their library for Will, put it into their hand, then shuffle', () => {
  const e = rowan(0);
  ok(e.campo.some((id: number) => e.objs[id].n === RW), 'Rowan entrou');
  ok(naZona(e, 0, 'mao').includes(WL), 'Will foi para a mão');
  ok(!naZona(e, 0, 'grimorio').includes(WL), 'saiu do grimório');
});
prova(RW, 'controle: mirando o oponente, ele busca o Will do grimório DELE', () => {
  const e = rowan(1);
  ok(naZona(e, 1, 'mao').includes(WL), 'o oponente pegou o Will dele');
  ok(!naZona(e, 0, 'mao').includes(WL));
});
prova(OK, 'Partner with Zndrsplt, Eye of Wisdom: o gatilho de entrar procura o Zndrsplt pelo nome', () => {
  const e = cena({ campo: [[0, OK]] }), d = M.dadoDe(e, objN(e, 0, OK));
  const g = M.kwEntraGats(d.kw[0]);
  igual(g.length, 1); igual(g[0].fx[0].f, { nome: 'Zndrsplt, Eye of Wisdom' }); igual(g[0].fx[0].para, 'mao');
});
test('regra: parceiroCom — toda carta do banco com a palavra ganha UM gatilho de entrar (sem cópia escrita à mão)', () => {
  const com = cartas().filter(d => (d.kw || []).some((k: any) => k.k === 'parceiroCom'));
  ok(com.length >= 9, 'nove ou mais no banco');
  for (const d of com) {
    const nome = d.kw.find((k: any) => k.k === 'parceiroCom').de;
    ok(typeof nome === 'string' && nome.length > 2, d.n + ' sem nome do parceiro');
    ok(!JSON.stringify(d.gat || []).includes(JSON.stringify(nome)), d.n + ': gatilho de parceiro escrito à mão dispara duas vezes');
    ok(!(d.falta || []).some((x: string) => /parceiro com/i.test(x)), d.n + ': falta de parceiro com sobrou');
  }
  igual(M.kwEntraGats({ k: 'parceiroCom' }).length, 0, 'sem nome não vira gatilho');
});
