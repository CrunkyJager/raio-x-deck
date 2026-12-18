// 17/12 (reporte de 16/12: "quando perco ou ganho, a partida some sem tela"): a janela de fim diz quem venceu, em que
// turno e como (dano, veneno, comandante). comoSaiu lê o jogador do motor; resumoDoFim monta o texto da janela.
import { it, expect } from 'vitest';
import { comoSaiu, resumoDoFim, textoDesistiu } from './fim';

it('como o jogador saiu', () => {
  expect(comoSaiu({ saiu: false, vida: 3 })).toBe(null);
  expect(comoSaiu({ saiu: 'perdeu', vida: -2, veneno: 0, danoCmd: {} })).toBe('dano (vida -2)');
  expect(comoSaiu({ saiu: 'perdeu', vida: 12, veneno: 10, danoCmd: {} })).toBe('veneno (10 marcadores)');
  expect(comoSaiu({ saiu: 'perdeu', vida: 9, veneno: 0, danoCmd: { 42: 21 } }, id => (id === '42' ? 'Voja' : null))).toBe('dano de comandante (21 de Voja)');
  expect(comoSaiu({ saiu: 'perdeu', vida: 9, veneno: 0, danoCmd: {}, comprouVazio: true })).toBe('comprou com o grimório vazio');
  expect(comoSaiu({ saiu: 'efeito: perde o jogo', vida: 9, veneno: 0, danoCmd: {} })).toMatch(/efeito de carta/);
});

it('janela: quem venceu, turno e como (você primeiro)', () => {
  const r = { venc: 1, fim: 'mesa', turno: 9, P: [{ como: 'veneno (10 marcadores)', saiuT: 8 }, {}, { como: 'dano (vida 0)', saiuT: 6 }] };
  const f = resumoDoFim(r, 0, ['Você', 'Voja', 'Krenko']);
  expect(f.titulo).toBe('☠ Você perdeu');
  expect(f.txt).toBe('Venceu Voja no turno 9.');
  expect(f.como).toEqual(['Você saiu no turno 8: veneno (10 marcadores)', 'Krenko saiu no turno 6: dano (vida 0)']);
  const g = resumoDoFim({ venc: 0, fim: 'mesa', turno: 7, P: [{}, { como: 'dano de comandante (21 de Safana)', saiuT: 7 }] }, 0, ['Você', 'Voja']);
  expect(g.bom).toBe(true); expect(g.titulo).toBe('🏆 Você venceu!'); expect(g.txt).toBe('Você venceu no turno 7.');
  expect(resumoDoFim({ venc: 1, fim: 'tempo', turno: 20, P: [{}, {}] }, 0, ['Você', 'Voja']).txt).toBe('Acabou o tempo no turno 20: Voja estava na frente (mais vida).');
});

it('desistir diz o turno e o que fazer (a mesa não some calada)', () => {
  expect(textoDesistiu(5)).toMatch(/^Você desistiu da partida no turno 5\. .*Jogar você mesmo.*Reportar problema/);
  expect(textoDesistiu(null)).toMatch(/^Você desistiu da partida\. /);
  expect(textoDesistiu(0)).toMatch(/^Você desistiu da partida\. /);   // no mulligan o turno é 0
});
