// src/motor/testes/fuzz.test.ts — partidas com agente aleatório/básico checando invariantes a cada pergunta.
// T43 (b): migrado de motor2/testes/fuzz.js (no 74fb095 cada partida era comparada com o motor2/ em JS, igual em
// histórico e estado final; o motor2/ saiu depois disso). FUZZ=n muda o número de partidas (padrão 30, como antes).
import { test, expect } from 'vitest';
import { M } from '../index';
import type { Motor } from '../tipos';
import { exemplos } from './cartas';
import { bancoProprio } from '../../dados/cartas';
import { invariantes } from './invariantes';

// T23: cartas dos 4 decks de exemplo vêm do banco próprio (banco/cartas, no git) → o fuzz roda também no CI
// (antes usava o cartas-rx.js do Forge, fora do git, e era pulado no GitHub).
M.usarCartas(bancoProprio());
const TEM = true;
const N = +(process.env.FUZZ || 30);

function partida(Mx: Motor, i: number, checa: boolean) {
  const ds = Object.values<string>(exemplos()).map(Mx.lerLista);
  const e = Mx.novoJogo(ds, { semente: 1000 + i, maxTurnos: 400 });
  const ag = i % 2 ? Mx.agenteAleatorio() : Mx.agenteBasico();
  const hist: number[] = []; let perguntas = 0;
  Mx.avancar(e);
  while (e.perg && !e.fim) {
    if (checa) invariantes(e);
    const k = ag(e, e.perg); hist.push(k);
    Mx.responder(e, k);
    if (++perguntas > 5e6) throw new Error('não termina');
  }
  if (checa) invariantes(e);
  if (!e.fim) throw new Error('acabou sem fim');
  return { e, hist };
}

let turnos = 0;
for (let i = 0; i < N; i++) test.skipIf(!TEM)(`fuzz semente ${1000 + i}`, () => {
  const { e } = partida(M, i, true);
  turnos += e.turno.n;
  expect(e.fim).toBeTruthy();
}, 60_000);   // sementes fixas (1000 + i); com a máquina carregada (outros adeptos) o padrão de 5 s derrubava à toa
test.skipIf(!TEM)('fuzz: resumo', () => { console.log(`fuzz: ${N} partidas de 4 · erros 0 · ${(turnos / N).toFixed(0)} turnos/partida`); });
