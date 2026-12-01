// src/motor/testes/portas.test.ts — trava das PORTAS do motor (Felipe 01/12/2026: "os efeitos são lógicos").
// Cada ação que o livro de regras deixa ser substituída/prevenida/observada tem uma porta só, e as substituições
// (614/615), os gatilhos (603) e as camadas são conferidos lá dentro. Assim uma carta como Darksteel Angel vale contra
// qualquer outra, sem teste de par em par. Este teste lê o código e reprova escrita direta no estado fora da porta.
// Linha legítima (a própria porta, desfazer/limpar, custo que a regra exclui) leva o selo `porta-ok` com o motivo.
import { test } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORTAS: [string, RegExp, string][] = [
  ['marcador', /\.marc(\[[^\]]+\]|\.[a-zA-Z]+) *(=[^=]|\+=|-=)/, 'M.porMarcadores / M.marcadorJogador (122.6, 614.1)'],
  ['vida', /\.vida *(=[^=]|\+=|-=)/, 'M.ganharVida / M.perderVida (119)'],
  ['veneno', /\.veneno *(=[^=]|\+=|-=)/, 'M.marcadorJogador (122.1)'],
  ['dano', /\.dano *(=[^=]|\+=|-=)/, 'M.danoEm / M.danoJogador (120)'],
  ['zona', /zonas(\.[a-z]+|\[[^\]]+\])\.(push|splice|unshift)\(/, 'M.mover (400.7, 614, 603.6)'],
  ['controle', /\.ctrl *= /, 'camada 2 (613.1b) / M.mover'],
];
test('portas: nenhuma escrita direta no estado fora da porta', () => {
  const ruins: string[] = [];
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.ts'))) {
    fs.readFileSync(path.join(DIR, f), 'utf8').split('\n').forEach((l, i) => {
      if (/porta-ok/.test(l) || /^\s*\/\//.test(l)) return;
      for (const [nome, re, porta] of PORTAS) if (re.test(l)) ruins.push(`${f}:${i + 1} [${nome}] use ${porta}: ${l.trim().slice(0, 110)}`);
    });
  }
  if (ruins.length) throw new Error(`${ruins.length} escrita(s) fora da porta:\n` + ruins.join('\n'));
});
