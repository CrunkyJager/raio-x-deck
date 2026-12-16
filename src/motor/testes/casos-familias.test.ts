// src/motor/testes/casos-familias.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (16/12): cada peça
// nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, conj, resolveTudo, naZona, andaAte, podeConjurar, respE, noCampo } from './prova/ajuda';

const meuProximo = (e: any) => { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); };
const ofertas = (e: any) => { e.perg = null; M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n); };

// 611.2b: "until the end of your next turn" (dura fimProximoTurnoSeu) vale o próximo turno seu INTEIRO e acaba na limpeza
// dele; "until your next turn" (proximoTurnoSeu) acaba no começo
test('611.2b — até o fim do seu próximo turno: Reckless Impulse (jogar do exílio) e Single Combat (proibição)', () => {
  const e = cena({ campo: Array(4).fill([0, 'Mountain']), mao: [[0, 'Reckless Impulse'], [0, 'Ornithopter']] });
  e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); e.por(0, 'Shock', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Reckless Impulse'); resolveTudo(e);
  expect(naZona(e, 0, 'exilio').sort()).toEqual(['Lightning Bolt', 'Shock']);
  meuProximo(e); expect(ofertas(e)).toContain('Shock');   // ainda no meu próximo turno
  meuProximo(e); expect(ofertas(e)).not.toContain('Shock');   // depois do fim dele: acabou
  const s = cena({ campo: [...Array(5).fill([0, 'Plains']), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Single Combat'], [0, 'Grizzly Bears'], [0, 'Ornithopter']] });
  expect(podeConjurar(s, 'Grizzly Bears')).toBe(true); M.avancar(s); conj(s, 'Single Combat'); resolveTudo(s);   // controle
  meuProximo(s); expect(podeConjurar(s, 'Grizzly Bears')).toBe(false);   // no meu próximo turno ainda não
  meuProximo(s); s.perg = null as any; expect(podeConjurar(s, 'Grizzly Bears')).toBe(true);
});

// 702.29 + 107.3: o gatilho "quando você ciclar esta carta" que fala de X usa o X pago no custo de ciclar (evento cicla com xPago)
test('702.29 — ciclar {X}: o gatilho de ciclar usa o X pago (Valor\'s Flagship: X Pilotos)', () => {
  const cicla = (x: number) => {
    const e = cena({ campo: Array(3 + x).fill([0, 'Plains']), mao: [[0, "Valor's Flagship"], [0, 'Ornithopter']] }); M.avancar(e);
    respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === "Valor's Flagship" && e.objs[o.id].zona === 'mao');
    resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x) : -1);
    return noCampo(e, 0).filter(n => n !== 'Plains');
  };
  expect(cicla(2).length).toBe(2); expect(cicla(0).length).toBe(0);
});
