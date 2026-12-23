// src/motor/testes/prova/mesa-wraith23-16.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const joga = (e: any, n: string, face: any, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const A = [0, 'Ornithopter'];
const BANCO = 'banco/cartas/';
const cartas = () => fs.readdirSync(BANCO).map(f => JSON.parse(fs.readFileSync(BANCO + f, 'utf8')));

// ── família presságio (Omen): a face Omen escrita como Aventura ia para o exílio em vez de embaralhar ──
test('regra: toda carta com face Omen tem forma presagio (Omen não é Aventura: a carta é embaralhada no grimório)', () => {
  const erradas = cartas().filter(d => (d.faces || []).some((f: any) => (f.sub || []).includes('Omen')) && d.forma !== 'presagio').map(d => d.n);
  igual(erradas, []);
});
const BR = 'Bloomvine Regent';
prova('Bloomvine Regent // Claim Territory', 'Claim Territory: busca as Florestas e a carta é embaralhada no grimório (não vai ao exílio nem ao cemitério)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest')], mao: [[0, BR], A] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' });
  joga(e, BR, 0);
  ok(naZona(e, 0, 'grimorio').includes(BR), 'embaralhada no grimório');
  ok(!naZona(e, 0, 'exilio').includes(BR) && !naZona(e, 0, 'cemiterio').includes(BR) && !naZona(e, 0, 'mao').includes(BR), 'nem exílio, nem cemitério, nem mão');
  igual(noCampo(e, 0).filter((n: string) => n === 'Forest').length, 4, 'uma Floresta no campo');
});
prova('Bloomvine Regent // Claim Territory', 'controle: conjurado como Dragão, fica no campo', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest')], mao: [[0, BR], A] }); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BR && o.face == null); resolveTudo(e);
  ok(objN(e, 0, BR), 'no campo');
});
